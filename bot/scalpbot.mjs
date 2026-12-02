// ============================================================
//  Algiz korttidsbot (15 min – några timmar). PAPER TRADING som standard.
//  Till skillnad från de andra botarna körs den här som EN process genom hela GitHub-körningen
//  (startas av bot/loop.sh), eftersom var 10:e minut är för glest för affärer på 15 minuter.
//
//  Data:  priser (bid/ask) via Binance websocket (bookTicker), med automatisk återanslutning.
//         Candles (5m/15m/1h) hämtas via REST vid varje stängd 5m-candle, så ett avbrott i
//         websocketen aldrig ger luckor i signaldatan. Gammalt pris (> maxTickAgeSec) = inga nya köp,
//         och exits faller tillbaka på REST-priser.
//  Logik: bot/scalp-core.mjs (samma som backtestet). Exekvering: bot/scalp-exchange.mjs.
//  Läge:  sparas atomiskt i state/scalp.json; loop.sh lägger upp det på grenen bot-state.
//  Inställningar läses om varje minut från bot/config-scalp.json (kan ändras från hemsidan).
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as K from './scalp-core.mjs';
import { makeExecutor } from './scalp-exchange.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_FILE = process.env.SCALP_CONFIG || path.join(HERE, 'config-scalp.json');
const STATE_FILE = process.env.SCALP_STATE || path.join(HERE, '..', 'state', 'scalp.json');
const RUN_SECONDS = +process.env.SCALP_RUN_SECONDS || 5 * 3600;
const REST = ['https://data-api.binance.vision/api/v3', 'https://api.binance.com/api/v3', 'https://api.binance.us/api/v3'];
const WS = ['wss://data-stream.binance.vision/stream', 'wss://stream.binance.com:9443/stream'];

const sleep = ms => new Promise(r => setTimeout(r, ms));
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
const r2 = v => Math.round(v * 100) / 100;
const coin = s => s.replace('USDT', '');

// ---------- REST med fallback och respekt för anropsgränser ----------
let restBase = null, restPauseUntil = 0;
async function rest(q) {
    if (Date.now() < restPauseUntil) await sleep(restPauseUntil - Date.now());
    const order = restBase ? [restBase, ...REST.filter(b => b !== restBase)] : REST;
    let err;
    for (const b of order) {
        try {
            const res = await fetch(b + q, { signal: AbortSignal.timeout(10000) });
            if (res.status === 429 || res.status === 418) { restPauseUntil = Date.now() + 1000 * (+(res.headers.get('retry-after') || 30)); throw new Error('anropsgräns ' + res.status); }
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const j = await res.json(); restBase = b; return j;
        } catch (e) { err = e; }
    }
    throw err || new Error('ingen datakälla svarade');
}
const toCandle = k => ({ t: k[0], o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[5], T: k[6] });
async function klines(symbol, interval, limit) {
    const now = Date.now();
    return (await rest('/klines?symbol=' + symbol + '&interval=' + interval + '&limit=' + limit)).map(toCandle).filter(k => k.T < now);
}
const symParam = syms => encodeURIComponent(JSON.stringify(syms));

// ---------- Läge ----------
function freshState(cfg) {
    return {
        v: 1, kind: 'scalp', balance: cfg.startCapital, cash: cfg.startCapital, positions: [], pending: {}, risk: K.freshRisk(),
        pnl: 0, totalTrades: 0, winningTrades: 0, equity: [], trades: [], log: [], startedAt: new Date().toISOString(),
        baseline: null, buyHoldLabel: 'Buy & hold BTC', lastSeen: null
    };
}
function loadState(cfg) {
    const s = readJSON(STATE_FILE, null);
    if (!s || s.v !== 1 || s.kind !== 'scalp') return freshState(cfg);
    const f = freshState(cfg); for (const k of Object.keys(f)) if (s[k] === undefined) s[k] = f[k];
    s.risk = Object.assign(K.freshRisk(), s.risk || {});
    return s;
}
function saveState(st) {
    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    const tmp = STATE_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(st));
    fs.renameSync(tmp, STATE_FILE);      // atomiskt: loop.sh läser aldrig en halvskriven fil
}

export function createBot(opts = {}) {
    let cfg = K.normalizeConfig(readJSON(CONFIG_FILE, {}));
    const st = opts.state || loadState(cfg);
    const log = (m, k) => { st.log.push({ t: new Date().toISOString(), m, k: k || 'info' }); if (st.log.length > 150) st.log.shift(); console.log('[' + (k || 'info') + '] ' + m); };
    let ex = makeExecutor(cfg, log);
    const book = {};          // symbol -> { bid, ask, t }
    const candles = {};       // symbol -> { c5, c15, c60, t }
    const liquidity = {};     // symbol -> quoteVolume 24h
    const lastSignal = {};    // symbol -> text
    let ws = null, wsBackoff = 1000, wsIdx = 0, wsLastMsg = 0, stopping = false;

    const equity = () => st.cash + st.positions.reduce((a, p) => a + p.qty * markPx(p.symbol, p.entry), 0);
    function markPx(s, d) { const b = book[s]; return b && b.bid ? b.bid : d; }
    const fresh = s => book[s] && (Date.now() - book[s].t) / 1000 <= cfg.maxTickAgeSec;
    const spreadPct = s => { const b = book[s]; return b && b.bid > 0 ? (b.ask - b.bid) / ((b.ask + b.bid) / 2) : Infinity; };

    // ----- Websocket (bookTicker) med återanslutning och exponentiell backoff -----
    function connect() {
        if (stopping) return;
        if (typeof WebSocket === 'undefined') { log('Websocket saknas i den här Node-versionen – använder REST-priser var 3:e sekund.', 'warn'); return; }
        const url = WS[wsIdx % WS.length] + '?streams=' + cfg.symbols.map(s => s.toLowerCase() + '@bookTicker').join('/');
        try { ws = new WebSocket(url); } catch (e) { scheduleReconnect(); return; }
        ws.onopen = () => { wsBackoff = 1000; log('Websocket ansluten (' + new URL(url).host + ')'); };
        ws.onmessage = ev => {
            wsLastMsg = Date.now();
            try {
                const d = JSON.parse(typeof ev.data === 'string' ? ev.data : '').data;
                if (d && d.s) book[d.s] = { bid: +d.b, ask: +d.a, t: Date.now() };
            } catch (e) { /* trasigt meddelande ignoreras */ }
        };
        ws.onclose = () => { ws = null; scheduleReconnect(); };
        ws.onerror = () => { try { ws && ws.close(); } catch (e) { } };
    }
    function scheduleReconnect() {
        if (stopping) return;
        const wait = Math.min(60000, wsBackoff) * (0.8 + Math.random() * 0.4);
        wsBackoff = Math.min(60000, wsBackoff * 2); wsIdx++;
        setTimeout(connect, wait);
    }
    // Om websocketen tystnat: tvinga ny anslutning och hämta priser via REST under tiden.
    async function restBookFallback(force) {
        const stale = cfg.symbols.filter(s => !fresh(s));
        if (!force && !stale.length) return;
        try {
            const arr = await rest('/ticker/bookTicker?symbols=' + symParam(cfg.symbols));
            const now = Date.now();
            for (const d of arr) if (!book[d.symbol] || force || now - book[d.symbol].t > 3000) book[d.symbol] = { bid: +d.bidPrice, ask: +d.askPrice, t: now };
        } catch (e) { /* nästa sekund försöker vi igen */ }
        if (ws && Date.now() - wsLastMsg > 20000) { try { ws.close(); } catch (e) { } }
    }

    async function refreshCandles(s) {
        const [c5, c15, c60] = [await klines(s, '5m', 300), await klines(s, '15m', 200), await klines(s, '1h', 200)];
        candles[s] = { c5, c15, c60, t: Date.now() };
    }
    async function refreshLiquidity() {
        try { for (const d of await rest('/ticker/24hr?symbols=' + symParam(cfg.symbols))) liquidity[d.symbol] = +d.quoteVolume; }
        catch (e) { log('Kunde inte hämta omsättning: ' + e.message, 'warn'); }
    }

    // ----- Köp -----
    async function tryEnter(s, now) {
        const d = candles[s]; if (!d) return;
        if (Date.now() - d.t > 120000) { lastSignal[s] = 'candles för gamla'; return; }
        const ind = K.prepare(d.c5, d.c15, d.c60, cfg);
        const sig = K.signalAt(ind, d.c5.length - 1, d.c15.length - 1, d.c60.length - 1, cfg);
        lastSignal[s] = sig.why;
        if (!sig.ok) return;
        if (!fresh(s)) { lastSignal[s] = 'signal, men priset är inte färskt'; return; }
        if ((liquidity[s] || 0) < cfg.minQuoteVol24h) { lastSignal[s] = 'signal, men för låg omsättning'; return; }
        const sp = spreadPct(s);
        if (sp > cfg.maxSpreadPct) { lastSignal[s] = 'signal, men spread ' + (sp * 100).toFixed(3) + ' % för bred'; return; }
        const gate = K.canEnter(st, s, now, cfg);
        if (!gate.ok) { lastSignal[s] = 'signal, men ' + gate.why; return; }
        const ask = book[s].ask, cost = K.roundTripCostPct(cfg, sp);
        const plan = K.planTrade(ask, sig.atr, cfg, sp);
        if (!plan.ok) { lastSignal[s] = 'signal, men ' + plan.why; return; }
        const sz = K.sizePosition(equity(), st.cash, ask, plan.stop, cost, cfg);
        if (!sz.qty) { lastSignal[s] = 'signal, men ' + sz.why; return; }
        const clientId = ('algz' + coin(s) + d.c5[d.c5.length - 1].t.toString(36)).slice(0, 36);
        st.pending[s] = { clientId, t: now };
        saveState(st);                                   // pending sparas FÖRE ordern: krasch = ingen dubbelorder
        try {
            const quote = sz.qty * K.fillPrice('buy', ask, cfg) * (1 + cfg.fee);
            const f = await ex.buy(s, quote, ask, clientId);
            if (!(f.qty > 0)) { log('Köp ' + coin(s) + ' gick inte igenom (' + f.status + ')', 'warn'); delete st.pending[s]; return; }
            // Stop och mål räknas om från verkligt fyllnadspris; risken i kronor blir då rätt även vid slippage.
            const p2 = K.planTrade(f.avgPx, sig.atr, cfg, sp);
            const pos = { id: clientId, symbol: s, entryT: Date.now(), entry: f.avgPx, entryPx: f.avgPx, qty: f.qty, cost: f.cost, fee: f.fee, stop: p2.stop, tp: p2.tp, R: p2.R, atr: sig.atr, peak: f.avgPx, trailing: false, costPct: cost, why: sig.why, partial: f.status !== 'FILLED' };
            st.cash -= f.cost;
            st.positions.push(pos);
            if (ex.live) {
                try { pos.stopOrder = await ex.placeStop(s, pos.qty, pos.stop, clientId + 's'); }
                catch (e) { log('Kunde inte lägga skyddande stop för ' + coin(s) + ' (' + e.message + ') – säljer direkt.', 'bad'); await exit(pos, 'stop kunde inte läggas'); }
            }
            st.trades.push({ t: new Date().toISOString(), side: 'buy', symbol: s, price: f.avgPx, amount: r2(f.cost), stop: pos.stop, tp: pos.tp });
            log('🟢 Köpte ' + coin(s) + ' för $' + r2(f.cost) + ' @ ' + f.avgPx.toPrecision(6) + ' · stop ' + pos.stop.toPrecision(6) + ' · mål ' + pos.tp.toPrecision(6) + (pos.partial ? ' (delfylld)' : '') + ' · ' + sig.why, 'buy');
        } catch (e) {
            log('Köp ' + coin(s) + ' misslyckades: ' + e.message, 'bad');
            if (e.ambiguous) return;                     // pending ligger kvar: ingen ny order förrän läget klarnat
        }
        delete st.pending[s];
        saveState(st);
    }

    // ----- Sälj -----
    async function exit(pos, reason, refPx) {
        if (pos.exiting) return;
        pos.exiting = true;
        try {
            const s = pos.symbol;
            let f = null;
            if (ex.live && pos.stopOrder) {
                const c = await ex.cancelStop(s, pos.stopOrder.clientId);
                if (c.filled) f = { qty: c.filled.qty, avgPx: c.filled.avgPx, proceeds: c.filled.quote - (c.filled.feeQuote || 0), fee: c.filled.feeQuote || 0, status: 'FILLED' };
            }
            if (!f) {
                const bid = refPx || markPx(s, pos.entry);
                f = await ex.sell(s, pos.qty, bid, (pos.id + 'x' + Date.now().toString(36)).slice(0, 36));
                if (f.status !== 'DUST' && f.remaining > 0 && f.remaining * bid > 10) { pos.qty = f.remaining; pos.exiting = false; log('Delfylld sälj i ' + coin(s) + ', resten säljs nästa sekund', 'warn'); st.cash += f.proceeds; pos.cost -= f.proceeds; return; }
            }
            finish(pos, f.avgPx || refPx || pos.entry, f.proceeds, f.fee, reason);
        } catch (e) {
            pos.exiting = false;
            log('Sälj ' + coin(pos.symbol) + ' misslyckades (' + e.message + '), försöker igen', 'bad');
        }
    }
    function finish(pos, px, proceeds, fee, reason) {
        const pnl = proceeds - pos.cost, now = Date.now();
        st.cash += proceeds;
        st.positions = st.positions.filter(p => p !== pos);
        st.pnl = r2(st.pnl + pnl); st.totalTrades++; if (pnl > 0) st.winningTrades++;
        const holdMin = (now - pos.entryT) / 60000;
        st.trades.push({ t: new Date(now).toISOString(), side: 'sell', symbol: pos.symbol, price: px, amount: r2(proceeds), pnl: r2(pnl), fees: r2(pos.fee + fee), reason, holdMin: Math.round(holdMin), entryT: new Date(pos.entryT).toISOString(), entry: pos.entryPx });
        if (st.trades.length > 500) st.trades.splice(0, st.trades.length - 500);
        K.registerResult(st.risk, pos.symbol, pnl, now, cfg);
        log('🔴 Sålde ' + coin(pos.symbol) + ' · ' + reason + ' · ' + (pnl >= 0 ? '+' : '-') + '$' + Math.abs(r2(pnl)) + ' efter avgifter · ' + Math.round(holdMin) + ' min', 'sell');
        if (st.risk.cooldownUntil > now && st.risk.consecLosses === 0 && pnl < 0) log('Paus i ' + cfg.cooldownMin + ' min efter ' + cfg.maxConsecLosses + ' förluster i rad', 'warn');
        saveState(st);
    }

    // ----- Varje sekund: exits och riskkontroll -----
    let busy = false, lastStopCheck = 0;
    async function tick() {
        if (busy) return; busy = true;
        try {
            await restBookFallback(false);
            const now = Date.now();
            for (const p of st.positions.slice()) {
                const b = book[p.symbol];
                const held = (now - p.entryT) / 60000;
                if (!b || !fresh(p.symbol)) {
                    // Utan färskt pris kan vi inte bedöma stop/mål – men tidsgränsen gäller ALLTID.
                    if (held >= Math.min(cfg.maxHoldMin, K.HARD_MAX_HOLD_MIN)) await exit(p, 'tidsgräns (utan färskt pris)');
                    continue;
                }
                const r = K.evaluateExit(p, { t: now, o: b.bid, h: b.bid, l: b.bid, c: b.bid }, cfg, p.costPct);
                if (r.exit) await exit(p, r.reason, b.bid);
                else if (ex.live && p.stopOrder && p.stop > p.stopOrder.stop + 0.25 * p.atr) {
                    // Släpande stop har flyttats tydligt: flytta även börsens stop (avbryt + lägg ny).
                    try {
                        const c = await ex.cancelStop(p.symbol, p.stopOrder.clientId);
                        if (c.filled) { finish(p, c.filled.avgPx, c.filled.quote - (c.filled.feeQuote || 0), c.filled.feeQuote || 0, 'börsens stop'); continue; }
                        p.stopOrder = await ex.placeStop(p.symbol, p.qty, p.stop, (p.id + 't' + Date.now().toString(36)).slice(0, 36));
                    } catch (e) { log('Kunde inte flytta stop i ' + coin(p.symbol) + ': ' + e.message, 'warn'); }
                }
            }
            if (ex.live && now - lastStopCheck > 10000) {
                lastStopCheck = now;
                for (const p of st.positions.slice()) if (p.stopOrder) {
                    try { const f = await ex.checkStop(p.symbol, p.stopOrder.clientId); if (f) finish(p, f.avgPx, f.quote - (f.feeQuote || 0), f.feeQuote || 0, 'börsens stop'); }
                    catch (e) { /* kollas igen om 10 s */ }
                }
            }
            const eq = equity();
            K.rollDay(st.risk, eq, now);
            const wasHalted = st.risk.haltedDay === st.risk.day;
            if (K.checkDailyLoss(st.risk, eq, cfg) && !wasHalted) log('Dagsgränsen −' + (cfg.dailyLossPct * 100).toFixed(1) + ' % nådd. Inga nya affärer förrän nästa dygn (UTC). Öppna positioner behåller sina stoppar.', 'bad');
        } catch (e) { st.lastError = e.message; }
        finally { busy = false; }
    }

    // ----- Var 5:e minut (strax efter stängd candle): nya signaler -----
    async function onFiveMinutes() {
        const now = Date.now();
        try {
            for (const s of cfg.symbols) {
                try { await refreshCandles(s); await tryEnter(s, now); }
                catch (e) { lastSignal[s] = 'fel: ' + e.message; log('Signal ' + coin(s) + ': ' + e.message, 'warn'); }
            }
            st.lastError = null;
        } catch (e) { st.lastError = e.message; }
        recordEquity();
        saveState(publish());
    }
    function recordEquity() {
        const eq = equity(), btc = book.BTCUSDT && book.BTCUSDT.bid;
        if (btc && !st.baseline) st.baseline = { btc, value: cfg.startCapital };
        const bh = st.baseline && btc ? st.baseline.value * btc / st.baseline.btc : eq;
        st.equity.push([Date.now(), r2(eq), r2(bh)]);
        if (st.equity.length > 3000) st.equity.splice(0, st.equity.length - 3000);
        st.buyHoldValue = r2(bh);
    }

    // Fält som hemsidan läser (samma namn som övriga botar + korttidsspecifika).
    function publish() {
        const now = Date.now(), eq = equity();
        st.balance = r2(eq);
        st.config = Object.assign({}, cfg, { strategy: 'korttid 5m/15m/1h', executor: ex.live ? 'live' : 'paper' });
        st.enabled = cfg.enabled; st.lastRun = new Date().toISOString(); st.lastSeen = now;
        st.openPositions = st.positions.map(p => {
            const px = markPx(p.symbol, p.entry), value = p.qty * px * (1 - cfg.slippage) * (1 - cfg.fee);
            return { symbol: p.symbol, entry: p.entryPx, entryPrice: p.entryPx, price: px, qty: p.qty, cost: p.cost, value: r2(value), unrealized: r2(value - p.cost), stop: p.stop, tp: p.tp, trailing: !!p.trailing, entryT: new Date(p.entryT).toISOString(), minutes: Math.round((now - p.entryT) / 60000), maxMinutes: Math.min(cfg.maxHoldMin, K.HARD_MAX_HOLD_MIN), why: p.why };
        });
        st.marketsView = cfg.symbols.map(s => ({ symbol: s, price: book[s] ? book[s].bid : null, spreadPct: isFinite(spreadPct(s)) ? spreadPct(s) * 100 : null, fresh: !!fresh(s), quoteVol24h: liquidity[s] || null, decision: lastSignal[s] || 'väntar på första 5m-candle' }));
        const closed = st.trades.filter(t => t.side === 'sell').map(t => ({ pnl: t.pnl, fees: t.fees, holdMin: t.holdMin }));
        st.metrics = K.metrics(closed, st.equity.map(q => q[1]), cfg.startCapital);
        st.status = {
            mode: ex.live ? 'live' : 'paper',
            feed: ws && ws.readyState === 1 ? 'websocket' : 'rest',
            haltedToday: st.risk.haltedDay === st.risk.day,
            cooldownUntil: st.risk.cooldownUntil > now ? new Date(st.risk.cooldownUntil).toISOString() : null,
            consecLosses: st.risk.consecLosses,
            dayStartEquity: st.risk.dayStartEquity, dayPnl: st.risk.dayStartEquity ? r2(eq - st.risk.dayStartEquity) : 0
        };
        return st;
    }

    // Efter omstart (paper): spela upp 1m-candles sedan senaste sparning, så att en stop eller ett mål
    // som träffades medan boten var nere räknas på rätt pris i stället för dagens.
    async function replayGap() {
        if (ex.live || !st.positions.length || !st.lastSeen) return;
        for (const p of st.positions.slice()) {
            try {
                const since = Math.max(st.lastSeen, p.entryT);
                const raw = (await rest('/klines?symbol=' + p.symbol + '&interval=1m&limit=500&startTime=' + since)).map(toCandle).filter(k => k.T < Date.now());
                for (const bar of raw) {
                    const r = K.evaluateExit(p, { t: bar.T + 1, o: bar.o, h: bar.h, l: bar.l, c: bar.c }, cfg, p.costPct);
                    if (r.exit) { const f = await ex.sell(p.symbol, p.qty, r.price); finish(p, f.avgPx, f.proceeds, f.fee, r.reason + ' (medan boten var nere)'); break; }
                }
            } catch (e) { log('Kunde inte spela upp avbrottet för ' + coin(p.symbol) + ': ' + e.message, 'warn'); }
        }
    }
    // Live: en order som var på väg vid krasch hanteras försiktigt – ingen ny order i den valutan förrän den
    // har gått ut (30 min), så att vi inte dubbelköper.
    function reviewPending() {
        for (const [s, p] of Object.entries(st.pending || {})) {
            if (!ex.live || Date.now() - p.t > 30 * 60000) delete st.pending[s];
            else log('Order i ' + coin(s) + ' från förra körningen är oklar – inga nya köp där på en stund. Kontrollera börsen.', 'warn');
        }
    }

    function reloadConfig() {
        const next = K.normalizeConfig(readJSON(CONFIG_FILE, {}));
        if (JSON.stringify(next) === JSON.stringify(cfg)) return;
        const symbolsChanged = next.symbols.join() !== cfg.symbols.join(), modeChanged = next.mode !== cfg.mode;
        cfg = next;
        if (modeChanged && !st.positions.length) ex = makeExecutor(cfg, log);
        else if (modeChanged) log('Läget ändrat i config; byts när alla positioner är stängda.', 'warn');
        if (symbolsChanged && ws) { try { ws.close(); } catch (e) { } }
        log('Nya inställningar inlästa');
    }

    async function run() {
        log('Startar korttidsboten (' + (ex.live ? 'LIVE' : 'paper') + '), ' + cfg.symbols.map(coin).join(', '));
        reviewPending();
        await restBookFallback(true);
        await replayGap();
        await refreshLiquidity();
        connect();
        const deadline = Date.now() + RUN_SECONDS * 1000;
        let nextFive = Math.ceil(Date.now() / 300000) * 300000 + 3000;
        let lastSave = 0, lastCfg = Date.now(), lastLiq = Date.now();
        const onSig = () => { stopping = true; };
        process.on('SIGTERM', onSig); process.on('SIGINT', onSig);
        saveState(publish());
        while (!stopping && Date.now() < deadline) {
            // Exits sköts alltid, även när boten är avstängd: öppna positioner ska aldrig lämnas utan stop.
            await tick();
            const now = Date.now();
            if (now >= nextFive) {
                nextFive = Math.ceil(now / 300000) * 300000 + 3000;
                if (cfg.enabled) await onFiveMinutes(); else { recordEquity(); saveState(publish()); }
            }
            if (now - lastSave > 30000) { lastSave = now; saveState(publish()); }
            if (now - lastCfg > 60000) { lastCfg = now; reloadConfig(); }
            if (now - lastLiq > 15 * 60000) { lastLiq = now; await refreshLiquidity(); }
            await sleep(1000);
        }
        stopping = true;
        try { ws && ws.close(); } catch (e) { }
        saveState(publish());
        log('Körningen slut, läget sparat (' + st.positions.length + ' öppna positioner fortsätter nästa körning).');
        saveState(st);
    }

    return { run, tick, tryEnter, exit, finish, publish, st, book, candles, liquidity, get cfg() { return cfg; }, set executor(e) { ex = e; } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    createBot().run().catch(e => { console.error('Korttidsboten kraschade: ' + e.message); process.exit(1); });
}
