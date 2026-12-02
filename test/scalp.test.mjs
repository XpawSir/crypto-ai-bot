// Tester för korttidsboten. Kör:  node --test test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as K from '../bot/scalp-core.mjs';
import { simulate } from '../bot/scalp-backtest.mjs';
import { paperExecutor, binanceExecutor, makeExecutor } from '../bot/scalp-exchange.mjs';

const cfg = K.normalizeConfig({});
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), a + ' ≈ ' + b);
const pos = (o = {}) => Object.assign({ entryT: 0, entry: 100, qty: 1, stop: 98, tp: 104, R: 2, atr: 1, peak: 100, trailing: false }, o);
const bar = (t, o, h, l, c) => ({ t: t * 60000, o, h, l, c });

// ---------- Avgifter och slippage ----------
test('rundturskostnad = 2x avgift + 2x slippage + spread', () => {
    close(K.roundTripCostPct({ fee: 0.001, slippage: 0.0003 }, 0.0002), 0.0028);
    close(K.roundTripCostPct({ fee: 0.001, slippage: 0 }, -1), 0.002);   // negativ spread räknas som 0
});
test('fyllnadspris och resultat räknar slippage och avgift på båda sidor', () => {
    const c = { fee: 0.001, slippage: 0.001 };
    const o = K.openCost(2, 100, c);
    close(o.px, 100.1); close(o.fee, 2 * 100.1 * 0.001); close(o.cost, 200.2 * 1.001);
    const r = K.closePnl({ qty: 2, cost: o.cost }, 100, c);
    close(r.px, 99.9); close(r.proceeds, 199.8 * 0.999);
    assert.ok(r.pnl < 0, 'oförändrat pris ska ge förlust efter kostnader');
    close(r.pnl, 199.8 * 0.999 - 200.2 * 1.001);
});
test('paper-exekvering använder samma kostnadsmodell', async () => {
    const ex = paperExecutor(cfg);
    const b = await ex.buy('BTCUSDT', 1000, 100);
    close(b.cost, 1000, 1e-9);
    const s = await ex.sell('BTCUSDT', b.qty, 100);
    assert.ok(s.proceeds < 1000);
    close(s.proceeds, b.qty * 100 * (1 - cfg.slippage) * (1 - cfg.fee));
});

// ---------- Kostnadsfilter ----------
test('affär hoppas över när vinstmålet inte klarar kostnaderna', () => {
    const p = K.planTrade(100, 0.05, cfg, 0.0002);    // mål 0,15 % < 3x kostnad 0,28 %
    assert.equal(p.ok, false); assert.match(p.why, /kostnaden/);
});
test('affär godkänns när målet klarar kostnaderna, med rätt stop och mål', () => {
    const p = K.planTrade(100, 1, cfg, 0.0002);
    assert.equal(p.ok, true);
    close(p.stop, 100 - cfg.slAtr * 1); close(p.tp, 100 + cfg.tpAtr * 1);
    assert.ok(p.rr >= cfg.minNetRR);
});
test('för låg belöning/risk efter kostnader avvisas', () => {
    const c = K.normalizeConfig({ slAtr: 3, tpAtr: 3, minEdgeCostMult: 1 });
    const p = K.planTrade(100, 0.5, c, 0);
    assert.equal(p.ok, false); assert.match(p.why, /belöning\/risk/);
});

// ---------- Positionsstorlek ----------
test('förlust vid stop inkl. kostnader = riskPct av kapitalet', () => {
    const s = K.sizePosition(10000, 10000, 100, 97, 0.003, cfg);
    close(s.qty * ((100 - 97) + 100 * 0.003), 10000 * cfg.riskPct);
    assert.equal(s.why, 'risk');
});
test('positionen begränsas av maxPositionPct och kontanter', () => {
    const s = K.sizePosition(10000, 10000, 100, 99.99, 0.003, cfg);
    assert.equal(s.why, 'tak'); close(s.notional, 10000 * cfg.maxPositionPct);
    const s2 = K.sizePosition(10000, 500, 100, 99.99, 0.003, cfg);
    assert.ok(s2.notional * (1 + cfg.fee) <= 500);
    assert.equal(K.sizePosition(10000, 5, 100, 99, 0.003, cfg).qty, 0);   // under minsta ordervärde
    assert.equal(K.sizePosition(10000, 10000, 100, 101, 0.003, cfg).qty, 0); // stop över entry
});

// ---------- Exits ----------
test('stop-loss löser ut på stoppriset', () => {
    const r = K.evaluateExit(pos(), bar(1, 99.5, 99.6, 97.9, 98.5), cfg, 0);
    assert.deepEqual([r.exit, r.price, r.reason], [true, 98, 'stop-loss']);
});
test('gap under stoppen fylls på öppningskursen, inte stoppen', () => {
    const r = K.evaluateExit(pos(), bar(1, 96, 97, 95, 96.5), cfg, 0);
    assert.equal(r.price, 96);
});
test('vinstmål löser ut på målpriset', () => {
    const r = K.evaluateExit(pos(), bar(1, 103, 104.5, 102.5, 104), cfg, 0);
    assert.deepEqual([r.exit, r.price, r.reason], [true, 104, 'vinstmål']);
});
test('träffas både stop och mål i samma candle antas stop (konservativt)', () => {
    const r = K.evaluateExit(pos(), bar(1, 100, 105, 97, 101), cfg, 0);
    assert.equal(r.reason, 'stop-loss');
});
test('hård tidsgräns stänger positionen', () => {
    const c = K.normalizeConfig({ maxHoldMin: 120, staleMin: 300 });
    assert.equal(K.evaluateExit(pos({ peak: 101.5 }), bar(119, 101, 101.2, 100.8, 101), c, 0).exit, false);
    const r = K.evaluateExit(pos({ peak: 101.5 }), bar(120, 101, 101.2, 100.8, 101), c, 0);
    assert.equal(r.exit, true); assert.match(r.reason, /tidsgräns/); assert.equal(r.price, 101);
});
test('tidsgränsen kan aldrig bli längre än 6 h, inte ens med felaktig config', () => {
    assert.equal(K.normalizeConfig({ maxHoldMin: 5000 }).maxHoldMin, K.HARD_MAX_HOLD_MIN);
    const raw = Object.assign({}, cfg, { maxHoldMin: 5000, staleMin: 99999 });   // förbi normalizeConfig
    const r = K.evaluateExit(pos({ peak: 101.5 }), bar(K.HARD_MAX_HOLD_MIN, 101, 101, 101, 101), raw, 0);
    assert.equal(r.exit, true);
});
test('stillastående affär stängs efter staleMin om den inte nått +0,5R', () => {
    const c = K.normalizeConfig({ staleMin: 60 });
    const r = K.evaluateExit(pos(), bar(60, 100.3, 100.5, 100.1, 100.2), c, 0);
    assert.equal(r.reason, 'står still');
    assert.equal(K.evaluateExit(pos({ peak: 101.2 }), bar(60, 100.3, 100.5, 100.1, 100.2), c, 0).exit, false);
});
test('släpande stop startar vid +1R, flyttas bara uppåt och aldrig under break-even', () => {
    const c = K.normalizeConfig({ trailStartR: 1, trailAtr: 1.2 });
    const p = pos();
    K.evaluateExit(p, bar(1, 100, 101.9, 99.5, 101.8), c, 0.003);
    assert.equal(p.trailing, false); assert.equal(p.stop, 98);
    K.evaluateExit(p, bar(2, 101.8, 102.5, 101.5, 102.2), c, 0.003);   // peak 102.5 >= 100 + 2
    assert.equal(p.trailing, true); close(p.stop, 102.5 - 1.2);
    const before = p.stop;
    K.evaluateExit(p, bar(3, 102, 102.1, 101.4, 101.6), c, 0.003);
    assert.equal(p.stop, before, 'stoppen får inte flyttas nedåt');
    const q = pos({ atr: 5 });                                           // brett släp → golv vid break-even
    K.evaluateExit(q, bar(1, 100, 102.2, 100, 102), c, 0.003);
    close(q.stop, 100 * 1.003);
    const r = K.evaluateExit(q, bar(2, 100.5, 100.6, 100.2, 100.4), c, 0.003);
    assert.deepEqual([r.exit, r.reason], [true, 'släpande stop']);
});

// ---------- Riskgränser ----------
const st = () => ({ positions: [], pending: {}, risk: K.freshRisk() });
test('dagsgräns stoppar nya affärer och släpper nästa UTC-dygn', () => {
    const s = st(), day1 = Date.UTC(2026, 0, 5, 10), day2 = Date.UTC(2026, 0, 6, 0, 1);
    K.rollDay(s.risk, 10000, day1);
    assert.equal(K.checkDailyLoss(s.risk, 9850, cfg), false);
    assert.equal(K.checkDailyLoss(s.risk, 9800, cfg), true);          // −2 %
    assert.equal(K.canEnter(s, 'BTCUSDT', day1, cfg).ok, false);
    assert.equal(K.checkDailyLoss(s.risk, 9990, cfg), true, 'återhämtning samma dag släpper inte stoppet');
    K.rollDay(s.risk, 9800, day2);
    assert.equal(K.canEnter(s, 'BTCUSDT', day2, cfg).ok, true);
    assert.equal(s.risk.dayStartEquity, 9800);
});
test('max antal samtidiga positioner, en per valuta och ingen vid pågående order', () => {
    const s = st(), now = Date.now();
    s.positions = [{ symbol: 'BTCUSDT' }];
    assert.match(K.canEnter(s, 'BTCUSDT', now, cfg).why, /redan/);
    s.pending.ETHUSDT = { clientId: 'x' };
    assert.match(K.canEnter(s, 'ETHUSDT', now, cfg).why, /order pågår/);
    s.positions.push({ symbol: 'SOLUSDT' });
    assert.match(K.canEnter(s, 'XRPUSDT', now, cfg).why, /max antal/);
});
test('paus efter förluster i rad, nollställs av vinst, väntetid per valuta', () => {
    const s = st(), t0 = Date.UTC(2026, 0, 5, 10);
    K.registerResult(s.risk, 'BTCUSDT', -10, t0, cfg);
    K.registerResult(s.risk, 'ETHUSDT', 5, t0, cfg);
    assert.equal(s.risk.consecLosses, 0);
    for (let i = 0; i < cfg.maxConsecLosses; i++) K.registerResult(s.risk, 'ETHUSDT', -10, t0, cfg);
    assert.equal(K.canEnter(s, 'SOLUSDT', t0 + 60000, cfg).ok, false);
    assert.equal(K.canEnter(s, 'SOLUSDT', t0 + cfg.cooldownMin * 60000 + 1, cfg).ok, true);
    assert.match(K.canEnter(st(), 'BTCUSDT', t0, cfg).why, /ok/);
    const s2 = st(); K.registerResult(s2.risk, 'BTCUSDT', 3, t0, cfg);
    assert.match(K.canEnter(s2, 'BTCUSDT', t0 + 60000, cfg).why, /väntetid/);
});

// ---------- Config och data ----------
test('config från hemsidan valideras och klampas', () => {
    const c = K.normalizeConfig({ riskPct: 0.5, maxConcurrent: 99, mode: 'yolo', symbols: ['BTCUSDT', 'FAKECOIN', 'BTCUSDT'], dailyLossPct: -1, fee: 'x' });
    assert.equal(c.riskPct, 0.02); assert.equal(c.maxConcurrent, 5); assert.equal(c.mode, 'paper');
    assert.deepEqual(c.symbols, ['BTCUSDT']); assert.equal(c.dailyLossPct, 0.002); assert.equal(c.fee, K.DEFAULTS.fee);
});
test('aggregate bygger bara hela candles, linjerade mot UTC', () => {
    const c1 = [];
    for (let i = 2; i < 13; i++) c1.push({ t: i * 60000, o: i, h: i + 1, l: i - 1, c: i + 0.5, v: 1, T: i * 60000 + 59999 });
    const c5 = K.aggregate(c1, 5);
    assert.equal(c5.length, 1);                    // 2-4 ofullständig, 5-9 hel, 10-12 ofullständig
    assert.deepEqual([c5[0].t, c5[0].o, c5[0].h, c5[0].l, c5[0].c, c5[0].v], [300000, 5, 10, 4, 9.5, 5]);
});

// ---------- Backtest från början till slut på syntetisk data ----------
function synth(seed, n, start = 100) {
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const out = []; let p = start; const t0 = Date.UTC(2026, 0, 1);
    for (let i = 0; i < n; i++) {
        const regime = Math.floor(i / 2000) % 3;                   // upp, sidled, ned
        const drift = regime === 0 ? 0.00012 : regime === 2 ? -0.0001 : 0;
        const spike = rnd() < 0.01;
        const r = drift + (rnd() - 0.5) * 0.007 + (spike ? 0.008 : 0);
        const o = p; p = p * (1 + r);
        const h = Math.max(o, p) * (1 + rnd() * 0.0008), l = Math.min(o, p) * (1 - rnd() * 0.0008);
        out.push({ t: t0 + i * 60000, o, h, l, c: p, v: (spike ? 8 : 1) * (50000 + rnd() * 20000), T: t0 + i * 60000 + 59999 });
    }
    return out;
}
test('backtest: affärer sker, alla stängs inom tidsgränsen och resultatet går ihop', () => {
    const res = simulate({ BTCUSDT: synth(7, 12000), ETHUSDT: synth(11, 12000, 50) }, { minQuoteVol24h: 0, symbols: ['BTCUSDT', 'ETHUSDT'] });
    assert.ok(res.trades.length > 0, 'syntetisk data ska ge minst en affär');
    for (const t of res.trades) assert.ok(t.holdMin <= res.cfg.maxHoldMin + 1, 'innehav ' + t.holdMin + ' min');
    const sum = res.trades.reduce((a, t) => a + t.pnl, 0);
    close(res.cfg.startCapital + sum, res.curve[res.curve.length - 1], 1e-6);
    assert.ok(res.metrics.feesPaid > 0);
    const m = res.metrics;
    assert.ok(m.winRate >= 0 && m.winRate <= 1 && m.maxDrawdown <= 0);
});
test('backtest: max samtidiga positioner respekteras', () => {
    const res = simulate({ BTCUSDT: synth(3, 9000), ETHUSDT: synth(5, 9000), SOLUSDT: synth(9, 9000) }, { minQuoteVol24h: 0, maxConcurrent: 1, symbols: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'] });
    const iv = res.trades.map(t => [t.entryT, t.exitT]).sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < iv.length; i++) assert.ok(iv[i][0] >= iv[i - 1][1] - 60000, 'två positioner samtidigt');
});

// ---------- Live-exekvering (mot en låtsasbörs, inget nätverk) ----------
const env = { BINANCE_API_KEY: 'KEY_SHOULD_NOT_LEAK', BINANCE_API_SECRET: 'SECRET_SHOULD_NOT_LEAK', BINANCE_BASE: 'https://example.test/api/v3' };
const exInfo = { symbols: [{ baseAsset: 'BTC', filters: [{ filterType: 'LOT_SIZE', stepSize: '0.00001', minQty: '0.00001' }, { filterType: 'PRICE_FILTER', tickSize: '0.01' }, { filterType: 'NOTIONAL', minNotional: '5' }] }] };
const json = (status, body) => ({ status, ok: status < 400, headers: { get: () => null }, json: async () => body });
function fakeExchange(onOrder) {
    const calls = [];
    const f = async (url, opts) => {
        const u = new URL(url); calls.push({ method: opts.method, path: u.pathname, q: u.searchParams });
        if (u.pathname.endsWith('/exchangeInfo')) return json(200, exInfo);
        return onOrder(opts.method, u, calls);
    };
    return { f, calls };
}
test('osäkert orderutfall: frågar efter ordern i stället för att skicka igen (inget dubbelköp)', async () => {
    let posts = 0;
    const { f, calls } = fakeExchange(async (m, u) => {
        if (m === 'POST') { posts++; throw new Error('socket hang up ' + u.toString()); }
        return json(200, { status: 'FILLED', executedQty: '0.01', cummulativeQuoteQty: '1000', fills: [{ commission: '0.00001', commissionAsset: 'BTC' }] });
    });
    const ex = binanceExecutor(cfg, env, f);
    const r = await ex.buy('BTCUSDT', 1000, 100000, 'algzBTCabc');
    assert.equal(posts, 1, 'ordern får bara skickas en gång');
    close(r.qty, 0.01 - 0.00001); close(r.avgPx, 100000);
    assert.ok(calls.some(c => c.method === 'GET' && c.q.get('origClientOrderId') === 'algzBTCabc'));
});
test('order som inte finns hos börsen räknas som ej lagd', async () => {
    const { f } = fakeExchange(async m => m === 'POST' ? Promise.reject(new Error('timeout')) : json(400, { code: -2013, msg: 'Order does not exist.' }));
    const r = await binanceExecutor(cfg, env, f).buy('BTCUSDT', 1000, 100000, 'id1');
    assert.equal(r.qty, 0); assert.equal(r.status, 'NOT_PLACED');
});
test('delfylld sälj rapporterar kvarvarande mängd', async () => {
    const { f } = fakeExchange(async () => json(200, { status: 'EXPIRED', executedQty: '0.004', cummulativeQuoteQty: '400', fills: [{ commission: '0.4', commissionAsset: 'USDT' }] }));
    const r = await binanceExecutor(cfg, env, f).sell('BTCUSDT', 0.01, 100000, 'id2');
    close(r.qty, 0.004); close(r.remaining, 0.006); close(r.proceeds, 399.6);
});
test('fel från börsen läcker aldrig nycklar eller signatur', async () => {
    const { f } = fakeExchange(async (m, u) => { if (m === 'POST') throw new Error('fail ' + u.toString()); return json(500, { code: -1, msg: 'internal' }); });
    const ex = binanceExecutor(cfg, env, f);
    await assert.rejects(ex.buy('BTCUSDT', 1000, 1, 'id3'), e => {
        assert.ok(!/SHOULD_NOT_LEAK|signature/i.test(e.message), e.message); return true;
    });
});
test('anropsgräns 429: pausar och markerar POST som osäker', async () => {
    const { f } = fakeExchange(async () => ({ status: 429, ok: false, headers: { get: h => h === 'retry-after' ? '0' : null }, json: async () => ({}) }));
    const ex = binanceExecutor(cfg, env, f);
    await assert.rejects(ex.checkStop('BTCUSDT', 'x'), /anropsgräns/);
});
test('live kräver ALGIZ_LIVE=yes, annars paper', () => {
    const logs = [];
    assert.equal(makeExecutor(K.normalizeConfig({ mode: 'live' }), m => logs.push(m), { BINANCE_API_KEY: 'a', BINANCE_API_SECRET: 'b' }).live, false);
    assert.equal(makeExecutor(K.normalizeConfig({ mode: 'live' }), m => logs.push(m), Object.assign({ ALGIZ_LIVE: 'yes' }, env)).live, true);
    assert.equal(makeExecutor(K.normalizeConfig({ mode: 'live' }), m => logs.push(m), { ALGIZ_LIVE: 'yes' }).live, false);
    assert.ok(logs.every(m => !/SHOULD_NOT_LEAK/.test(m)));
});

// ---------- Den körande boten: exits och riskstopp via tick() ----------
test('boten: stop, tidsgräns utan färskt pris och dagsgräns', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scalp-'));
    process.env.SCALP_STATE = path.join(dir, 'scalp.json');
    process.env.SCALP_CONFIG = path.join(dir, 'config.json');
    fs.writeFileSync(process.env.SCALP_CONFIG, JSON.stringify({ maxHoldMin: 60 }));
    const { createBot } = await import('../bot/scalpbot.mjs?t=' + Date.now());
    const bot = createBot();
    const now = Date.now();
    const mk = (symbol, o) => Object.assign({ id: symbol, symbol, entryT: now - 5 * 60000, entry: 100, entryPx: 100, qty: 10, cost: 1003, fee: 1, stop: 98, tp: 104, R: 2, atr: 1, peak: 100, costPct: 0.003 }, o);
    bot.st.cash = 10000 - 2006;
    bot.st.positions.push(mk('BTCUSDT'), mk('ETHUSDT', { entryT: now - 61 * 60000 }));
    bot.book.BTCUSDT = { bid: 97.5, ask: 97.6, t: Date.now() };          // under stoppen
    bot.book.ETHUSDT = { bid: 101, ask: 101.1, t: Date.now() - 600000 };   // gammalt pris, men tiden är ute
    // ETH:s gamla pris får inte trigga REST: markera alla andra valutor som färska
    for (const s of bot.cfg.symbols) if (!bot.book[s]) bot.book[s] = { bid: 1, ask: 1.0001, t: Date.now() + 3600000 };
    bot.book.ETHUSDT.t = Date.now() - 600000;
    const origFetch = globalThis.fetch; globalThis.fetch = async () => { throw new Error('inget nätverk i test'); };
    try { await bot.tick(); } finally { globalThis.fetch = origFetch; }
    assert.equal(bot.st.positions.length, 0, 'båda positionerna ska vara stängda');
    const sells = bot.st.trades.filter(t => t.side === 'sell');
    assert.deepEqual(sells.map(t => t.reason).sort(), ['stop-loss', 'tidsgräns (utan färskt pris)']);
    assert.equal(bot.st.totalTrades, 2);
    // dagsgräns: tappa 3 % mot dagens start
    bot.st.risk.day = new Date().toISOString().slice(0, 10); bot.st.risk.dayStartEquity = bot.st.cash / 0.97;
    globalThis.fetch = async () => { throw new Error('inget nätverk'); };
    try { await bot.tick(); } finally { globalThis.fetch = origFetch; }
    assert.equal(bot.st.risk.haltedDay, bot.st.risk.day);
    assert.equal(K.canEnter(bot.st, 'SOLUSDT', Date.now(), bot.cfg).ok, false);
    const pub = bot.publish();
    assert.equal(pub.status.haltedToday, true);
    assert.ok(fs.existsSync(process.env.SCALP_STATE));
});
