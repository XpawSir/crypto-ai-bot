// ============================================================
//  Backtest för korttidsboten. Hämtar 1m-candles från Binance (publik data), bygger 5m/15m/1h av dem
//  och kör EXAKT samma kärnlogik som den riktiga boten (bot/scalp-core.mjs), minut för minut:
//   - signal bara på stängd 5m-candle, köp på nästa minuts öppning (aldrig på samma pris som signalen)
//   - avgift, slippage och halva spreaden på varje sida
//   - stop kontrolleras före mål inom samma minut (konservativt), gap fylls på öppningskursen
//   - delad kassa, max samtidiga positioner, dagsgräns, paus efter förlustsvit
//  Kör:  node bot/scalp-backtest.mjs [dagar]      (standard 60 dagar, config från bot/config-scalp.json)
//  Rapport: research-out/REPORT-SCALP.md och research-out/scalp-backtest.json
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as K from './scalp-core.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

// Simulerar en portfölj över flera valutor. c1BySym: { SYMBOL: [ {t,o,h,l,c,v,T}, ... ] } (1m, stigande tid).
export function simulate(c1BySym, rawCfg) {
    const cfg = K.normalizeConfig(rawCfg);
    const syms = Object.keys(c1BySym).filter(s => c1BySym[s].length);
    const data = {};
    for (const s of syms) {
        const c1 = c1BySym[s];
        const c5 = K.aggregate(c1, 5), c15 = K.aggregate(c1, 15), c60 = K.aggregate(c1, 60);
        const idx5 = new Map(c5.map((k, i) => [k.T, i]));
        data[s] = { c1, byT: new Map(c1.map(k => [k.t, k])), c5, c15, c60, idx5, ind: K.prepare(c5, c15, c60, cfg), qv: 0, qvQ: [] };
    }
    const times = [...new Set(syms.flatMap(s => c1BySym[s].map(k => k.t)))].sort((a, b) => a - b);
    const spread = cfg.backtestSpreadPct, cost = K.roundTripCostPct(cfg, spread);
    const st = { cash: cfg.startCapital, positions: [], pending: {}, risk: K.freshRisk() };
    const scheduled = [], trades = [], curve = [], curveT = [], skipped = { kostnad: 0, likviditet: 0, risk: 0, storlek: 0 };
    let signals = 0;
    const last = {};

    const equityNow = () => st.cash + st.positions.reduce((a, p) => a + p.qty * (last[p.symbol] || p.entry), 0);
    const close = (p, refPx, t, reason) => {
        const r = K.closePnl(p, refPx * (1 - spread / 2), cfg);
        st.cash += r.proceeds;
        st.positions = st.positions.filter(q => q !== p);
        trades.push({ symbol: p.symbol, entryT: p.entryT, exitT: t, entry: p.entryPx, exit: r.px, qty: p.qty, pnl: r.pnl, fees: p.fee + r.fee, reason, holdMin: (t - p.entryT) / 60000 });
        K.registerResult(st.risk, p.symbol, r.pnl, t, cfg);
    };

    for (const t of times) {
        // 1) Fyll schemalagda köp på denna minuts öppning
        for (let i = scheduled.length - 1; i >= 0; i--) {
            const o = scheduled[i], bar = data[o.symbol].byT.get(t);
            if (!bar) continue;
            scheduled.splice(i, 1); delete st.pending[o.symbol];
            const ref = bar.o * (1 + spread / 2);
            const plan = K.planTrade(ref, o.atr, cfg, spread);
            if (!plan.ok) { skipped.kostnad++; continue; }
            const eq = equityNow();
            const sz = K.sizePosition(eq, st.cash, ref, plan.stop, cost, cfg);
            if (!sz.qty) { skipped.storlek++; continue; }
            const oc = K.openCost(sz.qty, ref, cfg);
            if (oc.cost > st.cash) { skipped.storlek++; continue; }
            st.cash -= oc.cost;
            st.positions.push({ symbol: o.symbol, entryT: t, entry: ref, entryPx: oc.px, qty: sz.qty, cost: oc.cost, fee: oc.fee, stop: plan.stop, tp: plan.tp, R: plan.R, atr: o.atr, peak: ref, trailing: false });
        }
        // 2) Hantera öppna positioner med denna minuts candle
        for (const p of st.positions.slice()) {
            const bar = data[p.symbol].byT.get(t);
            if (!bar) continue;
            const ex = K.evaluateExit(p, bar, cfg, cost);
            if (ex.exit) close(p, ex.price, t + 60000, ex.reason);
        }
        for (const s of syms) {
            const bar = data[s].byT.get(t);
            if (!bar) continue;
            last[s] = bar.c;
            const d = data[s]; const q = bar.v * bar.c; d.qv += q; d.qvQ.push(q); if (d.qvQ.length > 1440) d.qv -= d.qvQ.shift();
        }
        const now = t + 60000, eq = equityNow();
        K.rollDay(st.risk, eq, now);
        K.checkDailyLoss(st.risk, eq, cfg);
        // 3) Ny 5m-candle stängd? Leta signaler.
        if (now % 300000 === 0) {
            curve.push(eq); curveT.push(now);
            for (const s of syms) {
                const d = data[s], i5 = d.idx5.get(now - 1);
                if (i5 === undefined) continue;
                const i15 = K.lastClosedIndex(d.c15, now), i60 = K.lastClosedIndex(d.c60, now);
                const sig = K.signalAt(d.ind, i5, i15, i60, cfg);
                if (!sig.ok) continue;
                signals++;
                if (d.qvQ.length >= 1440 && d.qv < cfg.minQuoteVol24h) { skipped.likviditet++; continue; }
                const g = K.canEnter(st, s, now, cfg);
                if (!g.ok) { skipped.risk++; continue; }
                if (!K.planTrade(sig.price, sig.atr, cfg, spread).ok) { skipped.kostnad++; continue; }
                st.pending[s] = true;
                scheduled.push({ symbol: s, atr: sig.atr });
            }
        }
    }
    // Stäng det som är öppet i slutet på sista kursen (räknas som affär)
    const endT = times.length ? times[times.length - 1] + 60000 : 0;
    for (const p of st.positions.slice()) close(p, last[p.symbol], endT, 'backtestets slut');
    if (curve.length) curve[curve.length - 1] = st.cash; else curve.push(st.cash);
    const m = K.metrics(trades, curve, cfg.startCapital);
    return { cfg, metrics: m, trades, curve, curveT, signals, skipped };
}

// ---------- Hämtning ----------
const SOURCES = ['https://data-api.binance.vision/api/v3', 'https://api.binance.com/api/v3', 'https://api.binance.us/api/v3'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJSON(q) {
    let lastErr;
    for (let attempt = 0; attempt < 4; attempt++) {
        for (const base of SOURCES) {
            try {
                const res = await fetch(base + q, { signal: AbortSignal.timeout(20000) });
                if (res.status === 429 || res.status === 418) { await sleep(1000 * (+res.headers.get('retry-after') || 5)); continue; }
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return await res.json();
            } catch (e) { lastErr = e; }
        }
        await sleep(2000 * (attempt + 1));
    }
    throw lastErr || new Error('ingen datakälla svarade');
}
export async function fetch1m(symbol, days) {
    const end = Date.now() - 60000, start = end - days * 86400000, out = [];
    let from = start;
    while (from < end) {
        const raw = await getJSON('/klines?symbol=' + symbol + '&interval=1m&limit=1000&startTime=' + from);
        if (!raw.length) break;
        for (const k of raw) if (k[6] < end) out.push({ t: k[0], o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[5], T: k[6] });
        from = raw[raw.length - 1][0] + 60000;
        await sleep(120);   // snällt mot gränsen för anrop
    }
    return out;
}

function report(res, days) {
    const m = res.metrics, P = v => (v * 100).toFixed(2) + ' %', $ = v => (v < 0 ? '-$' : '$') + Math.abs(v).toFixed(2);
    const byReason = {};
    for (const t of res.trades) byReason[t.reason] = (byReason[t.reason] || 0) + 1;
    return [
        '# Backtest korttidsbot (' + days + ' dagar, ' + res.cfg.symbols.join(', ') + ')',
        '', 'Skapad ' + new Date().toISOString() + '. Avgift ' + P(res.cfg.fee) + '/sida, slippage ' + P(res.cfg.slippage) + '/sida, spread ' + P(res.cfg.backtestSpreadPct) + '.',
        '', '| Mått | Värde |', '|---|---|',
        '| Nettoavkastning efter avgifter | ' + P(m.netReturn) + ' |',
        '| Affärer | ' + m.trades + ' |',
        '| Vinstandel | ' + P(m.winRate) + ' |',
        '| Snittvinst / snittförlust | ' + $(m.avgWin) + ' / ' + $(m.avgLoss) + ' |',
        '| Profit factor | ' + (isFinite(m.profitFactor) ? m.profitFactor.toFixed(2) : '∞') + ' |',
        '| Förväntat per affär | ' + $(m.expectancy) + ' |',
        '| Största nedgång | ' + P(m.maxDrawdown) + ' |',
        '| Betalda avgifter | ' + $(m.feesPaid) + ' |',
        '| Snittid i affär | ' + m.avgHoldMin.toFixed(0) + ' min |',
        '', 'Signaler: ' + res.signals + '. Överhoppade: ' + Object.entries(res.skipped).map(([k, v]) => k + ' ' + v).join(', ') + '.',
        'Exit-orsaker: ' + Object.entries(byReason).map(([k, v]) => k + ' ' + v).join(', ') + '.',
        '', 'Ett backtest på en period säger lite. Profit factor under ca 1,2 efter avgifter är inte en kant värd att handla. Historik garanterar inget.'
    ].join('\n');
}

async function main() {
    const days = Math.min(365, Math.max(3, +process.argv[2] || 60));
    const raw = JSON.parse(fs.readFileSync(process.env.SCALP_CONFIG || path.join(HERE, 'config-scalp.json'), 'utf8'));
    const cfg = K.normalizeConfig(raw);
    const c1 = {};
    for (const s of cfg.symbols) { console.log('Hämtar ' + s + ' (' + days + ' dagar 1m)…'); c1[s] = await fetch1m(s, days); }
    const res = simulate(c1, cfg);
    const md = report(res, days);
    fs.mkdirSync('research-out', { recursive: true });
    fs.writeFileSync('research-out/REPORT-SCALP.md', md + '\n');
    fs.writeFileSync('research-out/scalp-backtest.json', JSON.stringify({ created: new Date().toISOString(), days, metrics: res.metrics, signals: res.signals, skipped: res.skipped, trades: res.trades.slice(-300) }));
    console.log(md);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main().catch(e => { console.error('Backtest misslyckades: ' + e.message); process.exit(1); });
}
