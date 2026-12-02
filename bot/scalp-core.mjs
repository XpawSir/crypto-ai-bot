// ============================================================
//  Algiz korttidsbot – kärnlogik (rena funktioner, ingen nätverkstrafik, inga sidoeffekter).
//  Samma kod används av den körande boten (bot/scalpbot.mjs), backtestet (bot/scalp-backtest.mjs)
//  och testerna (test/scalp.test.mjs). Ändra strategin HÄR, så gäller den överallt.
//
//  Strategi i korthet (endast köp, spot, inga lån):
//   1. Regim, 1h:   kursen över stigande EMA50. Vi handlar bara med den större trenden; korta
//                   motrörelser mot en fallande 1h-trend är där korttidsbotar förlorar mest.
//   2. Inriktning, 15m: EMA20 över EMA50, alltså momentum åt samma håll på mellannivån.
//   3. Utlösare, 5m (stängd candle): stänger över högsta high för de senaste `breakoutBars`
//                   candles (utbrott), med volym klart över normalt (z-poäng) – utbrott utan volym
//                   misslyckas oftare. RSI i ett band: tydligt momentum men inte redan överköpt.
//                   Kursen över rullande VWAP (4 h) så vi köper där köparna har övertaget.
//   4. Volatilitet: ATR(5m) i % av kursen måste ligga i ett band. För låg = målet når inte förbi
//                   avgifterna; för hög = stoppen blir slumpmässiga.
//   5. Kostnader:   affären hoppas över om vinstmålet efter avgifter, slippage och spread inte
//                   ger tillräcklig belöning mot risken (se planTrade).
//  Exits: fast stop-loss (ATR), vinstmål (ATR), släpande stop när affären gått +1R, "stillastående"
//  exit om den inte rört sig efter en tid, och alltid hård tidsgräns (maxHoldMin, högst 6 h).
//  Historik garanterar inget. Kör paper-läge först.
// ============================================================

export const HARD_MAX_HOLD_MIN = 360;   // ingen inställning kan ge längre innehav än 6 h

export const DEFAULTS = Object.freeze({
    label: 'Korttidsbot (15 min – några timmar)',
    enabled: true,
    mode: 'paper',                 // 'paper' (standard) eller 'live'. Live kräver även ALGIZ_LIVE=yes i miljön.
    symbols: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT'],
    startCapital: 10000,
    // Kostnader
    fee: 0.001,                    // per sida (Binance spot taker 0,1 %)
    slippage: 0.0003,              // per sida, utöver halva spreaden
    // Risk
    riskPct: 0.005,                // 0,5 % av kapitalet riskeras per affär (avstånd till stop + kostnader)
    maxPositionPct: 0.25,          // en position får aldrig vara större än 25 % av kapitalet
    maxConcurrent: 2,
    dailyLossPct: 0.02,            // −2 % på dagen (UTC) = handelsstopp till nästa dygn
    maxConsecLosses: 3,
    cooldownMin: 120,              // paus efter maxConsecLosses förluster i rad
    symbolCooldownMin: 15,         // väntetid innan samma valuta handlas igen efter exit
    // Exits
    maxHoldMin: 240,               // hård tidsgräns (klampas till HARD_MAX_HOLD_MIN)
    staleMin: 90,                  // har affären inte nått +0,5R efter så här lång tid stängs den
    slAtr: 1.5,
    tpAtr: 4.0,                    // långt mål; släpande stop tar hem vinsten om rörelsen tar slut tidigare
    trailStartR: 1.0,
    trailAtr: 1.2,
    // Kostnadsfilter
    minNetRR: 1.5,                 // belöning/risk efter kostnader
    minEdgeCostMult: 3,            // vinstmålet måste vara minst 3x totala rundturskostnaden
    // Likviditet
    maxSpreadPct: 0.0005,          // 0,05 %
    minQuoteVol24h: 50e6,          // minst 50 M USDT omsättning senaste dygnet
    // Signal
    breakoutBars: 12,              // 12 x 5m = högsta high senaste timmen
    volZ: 1.5,
    rsiMin: 52,
    rsiMax: 75,
    minAtrPct: 0.003,              // med 0,1 % avgift/sida klarar mindre rörelser sällan kostnaderna
    maxAtrPct: 0.02,
    vwapBars: 48,                  // 48 x 5m = 4 h
    // Data
    maxTickAgeSec: 15,             // äldre pris än så = ingen ny affär
    backtestSpreadPct: 0.0002
});

const ALLOWED_SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'ADAUSDT', 'DOGEUSDT', 'LINKUSDT', 'LTCUSDT', 'AVAXUSDT', 'DOTUSDT', 'TRXUSDT'];

const isNum = v => typeof v === 'number' && isFinite(v);
const clamp = (v, lo, hi, d) => isNum(v) ? Math.min(hi, Math.max(lo, v)) : d;

// Validerar och klampar en config (från fil eller hemsidan). Okända fält ignoreras, felaktiga värden
// ersätts med standard. Gränserna gör att man inte kan ställa in något orimligt från hemsidan.
export function normalizeConfig(raw) {
    const c = raw && typeof raw === 'object' ? raw : {};
    const D = DEFAULTS;
    let symbols = Array.isArray(c.symbols) ? [...new Set(c.symbols.filter(s => ALLOWED_SYMBOLS.includes(s)))] : [];
    if (!symbols.length) symbols = D.symbols.slice();
    return {
        label: typeof c.label === 'string' && c.label.trim() ? c.label.trim().slice(0, 50) : D.label,
        enabled: c.enabled !== false,
        mode: c.mode === 'live' ? 'live' : 'paper',
        symbols: symbols.slice(0, 8),
        startCapital: clamp(c.startCapital, 100, 1e7, D.startCapital),
        fee: clamp(c.fee, 0, 0.005, D.fee),
        slippage: clamp(c.slippage, 0, 0.005, D.slippage),
        riskPct: clamp(c.riskPct, 0.0005, 0.02, D.riskPct),
        maxPositionPct: clamp(c.maxPositionPct, 0.01, 1, D.maxPositionPct),
        maxConcurrent: Math.round(clamp(c.maxConcurrent, 1, 5, D.maxConcurrent)),
        dailyLossPct: clamp(c.dailyLossPct, 0.002, 0.1, D.dailyLossPct),
        maxConsecLosses: Math.round(clamp(c.maxConsecLosses, 1, 10, D.maxConsecLosses)),
        cooldownMin: clamp(c.cooldownMin, 0, 1440, D.cooldownMin),
        symbolCooldownMin: clamp(c.symbolCooldownMin, 0, 240, D.symbolCooldownMin),
        maxHoldMin: clamp(c.maxHoldMin, 15, HARD_MAX_HOLD_MIN, D.maxHoldMin),
        staleMin: clamp(c.staleMin, 10, HARD_MAX_HOLD_MIN, D.staleMin),
        slAtr: clamp(c.slAtr, 0.5, 5, D.slAtr),
        tpAtr: clamp(c.tpAtr, 0.5, 10, D.tpAtr),
        trailStartR: clamp(c.trailStartR, 0.3, 5, D.trailStartR),
        trailAtr: clamp(c.trailAtr, 0.3, 5, D.trailAtr),
        minNetRR: clamp(c.minNetRR, 0.5, 5, D.minNetRR),
        minEdgeCostMult: clamp(c.minEdgeCostMult, 1, 10, D.minEdgeCostMult),
        maxSpreadPct: clamp(c.maxSpreadPct, 0.00005, 0.005, D.maxSpreadPct),
        minQuoteVol24h: clamp(c.minQuoteVol24h, 0, 1e11, D.minQuoteVol24h),
        breakoutBars: Math.round(clamp(c.breakoutBars, 3, 48, D.breakoutBars)),
        volZ: clamp(c.volZ, 0, 5, D.volZ),
        rsiMin: clamp(c.rsiMin, 30, 80, D.rsiMin),
        rsiMax: clamp(c.rsiMax, 40, 95, D.rsiMax),
        minAtrPct: clamp(c.minAtrPct, 0.0002, 0.02, D.minAtrPct),
        maxAtrPct: clamp(c.maxAtrPct, 0.002, 0.1, D.maxAtrPct),
        vwapBars: Math.round(clamp(c.vwapBars, 12, 288, D.vwapBars)),
        maxTickAgeSec: clamp(c.maxTickAgeSec, 2, 120, D.maxTickAgeSec),
        backtestSpreadPct: clamp(c.backtestSpreadPct, 0, 0.005, D.backtestSpreadPct)
    };
}

// ---------- Indikatorer (kausala: värdet på index i bygger bara på data t.o.m. i) ----------
export function ema(v, p) {
    const k = 2 / (p + 1), o = new Array(v.length);
    for (let i = 0; i < v.length; i++) o[i] = i === 0 ? v[0] : v[i] * k + o[i - 1] * (1 - k);
    return o;
}
// Wilder-ATR
export function atr(c, p) {
    const o = new Array(c.length).fill(null);
    if (c.length <= p) return o;
    let s = 0;
    for (let i = 1; i <= p; i++) s += tr(c, i);
    o[p] = s / p;
    for (let i = p + 1; i < c.length; i++) o[i] = (o[i - 1] * (p - 1) + tr(c, i)) / p;
    return o;
}
function tr(c, i) { return Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c)); }
export function rsi(v, p) {
    const o = new Array(v.length).fill(null);
    if (v.length <= p) return o;
    let g = 0, l = 0;
    for (let i = 1; i <= p; i++) { const d = v[i] - v[i - 1]; if (d > 0) g += d; else l -= d; }
    let ag = g / p, al = l / p;
    o[p] = al === 0 ? 100 : 100 - 100 / (1 + ag / al);
    for (let i = p + 1; i < v.length; i++) {
        const d = v[i] - v[i - 1];
        ag = (ag * (p - 1) + Math.max(d, 0)) / p; al = (al * (p - 1) + Math.max(-d, 0)) / p;
        o[i] = al === 0 ? 100 : 100 - 100 / (1 + ag / al);
    }
    return o;
}
// Volymens z-poäng mot de föregående n candles (candlen själv ingår inte i snittet)
export function volZ(c, n) {
    const o = new Array(c.length).fill(null);
    for (let i = n; i < c.length; i++) {
        let s = 0, s2 = 0;
        for (let j = i - n; j < i; j++) { s += c[j].v; s2 += c[j].v * c[j].v; }
        const m = s / n, sd = Math.sqrt(Math.max(0, s2 / n - m * m));
        o[i] = sd > 0 ? (c[i].v - m) / sd : 0;
    }
    return o;
}
// Rullande VWAP över n candles (typiskt pris)
export function vwap(c, n) {
    const o = new Array(c.length).fill(null);
    let pv = 0, vv = 0;
    for (let i = 0; i < c.length; i++) {
        const tp = (c[i].h + c[i].l + c[i].c) / 3;
        pv += tp * c[i].v; vv += c[i].v;
        if (i >= n) { const q = c[i - n], tq = (q.h + q.l + q.c) / 3; pv -= tq * q.v; vv -= q.v; }
        if (i >= n - 1) o[i] = vv > 0 ? pv / vv : c[i].c;
    }
    return o;
}

// Slår ihop 1m-candles till större (5, 15, 60 min), linjerat mot UTC. Bara HELA candles tas med.
export function aggregate(c1, minutes) {
    const ms = minutes * 60000, out = [];
    let cur = null;
    for (const k of c1) {
        const b = Math.floor(k.t / ms) * ms;
        if (!cur || cur.t !== b) {
            if (cur && cur.n === minutes) out.push(strip(cur));
            cur = { t: b, o: k.o, h: k.h, l: k.l, c: k.c, v: k.v, T: b + ms - 1, n: 1 };
        } else { cur.h = Math.max(cur.h, k.h); cur.l = Math.min(cur.l, k.l); cur.c = k.c; cur.v += k.v; cur.n++; }
    }
    if (cur && cur.n === minutes) out.push(strip(cur));
    return out;
}
function strip(x) { return { t: x.t, o: x.o, h: x.h, l: x.l, c: x.c, v: x.v, T: x.T }; }

// Förberäknar alla indikatorer för en tidsserie-uppsättning. Används både i backtest (en gång)
// och live (på ett rullande fönster).
export function prepare(c5, c15, c60, cfg) {
    const cl5 = c5.map(x => x.c), cl15 = c15.map(x => x.c), cl60 = c60.map(x => x.c);
    return {
        c5, c15, c60,
        atr5: atr(c5, 14), rsi5: rsi(cl5, 14), volz5: volZ(c5, 20), vwap5: vwap(c5, cfg.vwapBars),
        ema20_15: ema(cl15, 20), ema50_15: ema(cl15, 50),
        ema50_60: ema(cl60, 50)
    };
}

// Senaste index i serien vars candle är STÄNGD vid tiden now (ms). -1 om ingen.
export function lastClosedIndex(c, now) {
    let lo = 0, hi = c.length - 1, ans = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (c[m].T < now) { ans = m; lo = m + 1; } else hi = m - 1; }
    return ans;
}

// Köpsignal på stängd 5m-candle i5, med 15m-index i15 och 1h-index i60 (alla stängda).
// Returnerar { ok, why, atr, price }. why förklarar varför (eller varför inte) på svenska.
export function signalAt(ind, i5, i15, i60, cfg) {
    const no = why => ({ ok: false, why });
    if (i60 < 53 || i15 < 50 || i5 < Math.max(cfg.vwapBars, 21, cfg.breakoutBars + 1)) return no('för lite historik');
    const c5 = ind.c5, k = c5[i5];
    const e60 = ind.ema50_60;
    if (!(ind.c60[i60].c > e60[i60] && e60[i60] > e60[i60 - 3])) return no('1h-trend inte uppåt');
    if (!(ind.ema20_15[i15] > ind.ema50_15[i15])) return no('15m-momentum inte uppåt');
    let hh = -Infinity;
    for (let j = i5 - cfg.breakoutBars; j < i5; j++) hh = Math.max(hh, c5[j].h);
    if (!(k.c > hh)) return no('inget utbrott');
    const a = ind.atr5[i5];
    if (!isNum(a) || a <= 0) return no('ATR saknas');
    const ap = a / k.c;
    if (ap < cfg.minAtrPct) return no('för låg volatilitet');
    if (ap > cfg.maxAtrPct) return no('för hög volatilitet');
    if (!(ind.volz5[i5] >= cfg.volZ)) return no('för låg volym');
    const r = ind.rsi5[i5];
    if (!(r >= cfg.rsiMin && r <= cfg.rsiMax)) return no('RSI utanför band');
    if (!(k.c > ind.vwap5[i5])) return no('under VWAP');
    return { ok: true, why: 'utbrott över ' + cfg.breakoutBars + ' candles, volym z ' + ind.volz5[i5].toFixed(1) + ', RSI ' + r.toFixed(0), atr: a, price: k.c };
}

// ---------- Kostnader ----------
// Total rundturskostnad i andel av priset: avgift x2, slippage x2 och hela spreaden
// (köp på ask, sälj på bid = en spread).
export function roundTripCostPct(cfg, spreadPct) {
    return 2 * cfg.fee + 2 * cfg.slippage + Math.max(0, spreadPct || 0);
}
// Verkligt fyllnadspris för en sida inklusive slippage (avgiften dras separat).
export function fillPrice(side, refPx, cfg) {
    return side === 'buy' ? refPx * (1 + cfg.slippage) : refPx * (1 - cfg.slippage);
}

// Planerar stop och mål från ATR och avgör om förväntad kant klarar kostnaderna.
export function planTrade(entry, atrVal, cfg, spreadPct) {
    const stop = entry - cfg.slAtr * atrVal, tp = entry + cfg.tpAtr * atrVal;
    const riskPct = (entry - stop) / entry, rewardPct = (tp - entry) / entry;
    const cost = roundTripCostPct(cfg, spreadPct);
    const netReward = rewardPct - cost, netRisk = riskPct + cost;
    const rr = netRisk > 0 ? netReward / netRisk : 0;
    let ok = true, why = 'ok';
    if (!(stop > 0)) { ok = false; why = 'ogiltig stop'; }
    else if (rewardPct < cfg.minEdgeCostMult * cost) { ok = false; why = 'vinstmålet ' + pct(rewardPct) + ' klarar inte ' + cfg.minEdgeCostMult + 'x kostnaden ' + pct(cost); }
    else if (rr < cfg.minNetRR) { ok = false; why = 'belöning/risk efter kostnader ' + rr.toFixed(2) + ' < ' + cfg.minNetRR; }
    return { ok, why, stop, tp, R: entry - stop, cost, rr };
}
const pct = v => (v * 100).toFixed(2) + ' %';

// Positionsstorlek: förlusten om stoppen slår till (inkl. kostnader) = riskPct av kapitalet.
// Begränsas av maxPositionPct och tillgängliga kontanter.
export function sizePosition(equity, cash, entry, stop, costPct, cfg, minNotional = 10) {
    if (!(entry > stop) || !(equity > 0) || !(cash > 0)) return { qty: 0, notional: 0, why: 'ogiltiga värden' };
    const lossPerUnit = (entry - stop) + entry * costPct;
    let qty = (equity * cfg.riskPct) / lossPerUnit;
    const cap = Math.min(equity * cfg.maxPositionPct, (cash * 0.995) / (1 + cfg.fee));
    let why = 'risk';
    if (qty * entry > cap) { qty = cap / entry; why = 'tak'; }
    const notional = qty * entry;
    if (notional < minNotional) return { qty: 0, notional: 0, why: 'under minsta ordervärde' };
    return { qty, notional, why };
}

// ---------- Exit-hantering ----------
// pos: { entryT, entry, qty, stop, tp, R, atr, peak, trailing }
// bar: { t, o, h, l, c } – en 1m-candle i backtest, eller ett pris (o=h=l=c) live.
// Konservativ ordning inom en candle: stop först (om både stop och mål träffas antar vi stop),
// sedan mål, sedan tidsgränser. Släpande stop uppdateras EFTER kontrollen så den gäller nästa candle.
// Returnerar { exit: bool, price, reason } och muterar pos.peak/pos.stop för släpet.
export function evaluateExit(pos, bar, cfg, costPct) {
    if (bar.l <= pos.stop) {
        const px = bar.o < pos.stop ? bar.o : pos.stop;   // gap under stoppen: fyll på öppningskursen
        return { exit: true, price: px, reason: pos.trailing ? 'släpande stop' : 'stop-loss' };
    }
    if (bar.h >= pos.tp) {
        const px = bar.o > pos.tp ? bar.o : pos.tp;
        return { exit: true, price: px, reason: 'vinstmål' };
    }
    const held = (bar.t - pos.entryT) / 60000;
    const maxHold = Math.min(cfg.maxHoldMin, HARD_MAX_HOLD_MIN);
    if (held >= maxHold) return { exit: true, price: bar.c, reason: 'tidsgräns ' + Math.round(maxHold) + ' min' };
    pos.peak = Math.max(pos.peak || pos.entry, bar.h);
    if (held >= cfg.staleMin && pos.peak < pos.entry + 0.5 * pos.R) return { exit: true, price: bar.c, reason: 'står still' };
    if (pos.peak >= pos.entry + cfg.trailStartR * pos.R) {
        const be = pos.entry * (1 + (costPct || 0));      // aldrig sämre än break-even efter kostnader
        const trail = Math.max(pos.peak - cfg.trailAtr * pos.atr, be);
        if (trail > pos.stop) { pos.stop = trail; pos.trailing = true; }
    }
    return { exit: false };
}

// Resultat av en stängd affär. pos.cost = vad köpet kostade inkl. avgift.
export function closePnl(pos, exitRefPx, cfg) {
    const px = fillPrice('sell', exitRefPx, cfg);
    const gross = pos.qty * px, fee = gross * cfg.fee, proceeds = gross - fee;
    return { px, proceeds, fee, pnl: proceeds - pos.cost };
}
export function openCost(qty, entryRefPx, cfg) {
    const px = fillPrice('buy', entryRefPx, cfg);
    const gross = qty * px, fee = gross * cfg.fee;
    return { px, gross, fee, cost: gross + fee };
}

// ---------- Riskgrindar ----------
export const dayKey = t => new Date(t).toISOString().slice(0, 10);

// Ny UTC-dag: nollställ dagens startvärde och ev. dagsstopp.
export function rollDay(risk, equity, now) {
    const d = dayKey(now);
    if (risk.day !== d) { risk.day = d; risk.dayStartEquity = equity; risk.haltedDay = null; }
}
// Kollar dagsförlusten (inkl. orealiserat). Sätter haltedDay om gränsen är nådd.
export function checkDailyLoss(risk, equity, cfg) {
    if (!(risk.dayStartEquity > 0)) return false;
    if (equity <= risk.dayStartEquity * (1 - cfg.dailyLossPct)) { risk.haltedDay = risk.day; return true; }
    return risk.haltedDay === risk.day;
}
export function canEnter(st, symbol, now, cfg) {
    const r = st.risk;
    if (r.haltedDay && r.haltedDay === r.day) return { ok: false, why: 'dagsgräns nådd, pausad till nästa dygn (UTC)' };
    if (r.cooldownUntil && now < r.cooldownUntil) return { ok: false, why: 'paus efter ' + cfg.maxConsecLosses + ' förluster i rad' };
    if (st.positions.some(p => p.symbol === symbol)) return { ok: false, why: 'redan en position i ' + symbol };
    if (st.pending && st.pending[symbol]) return { ok: false, why: 'order pågår redan' };
    const pendingN = st.pending ? Object.keys(st.pending).filter(k => st.pending[k]).length : 0;   // väntande order räknas också
    if (st.positions.length + pendingN >= cfg.maxConcurrent) return { ok: false, why: 'max antal samtidiga positioner' };
    const last = r.lastExit && r.lastExit[symbol];
    if (last && now - last < cfg.symbolCooldownMin * 60000) return { ok: false, why: 'väntetid efter senaste affären' };
    return { ok: true, why: 'ok' };
}
export function registerResult(risk, symbol, pnl, now, cfg) {
    risk.lastExit = risk.lastExit || {};
    risk.lastExit[symbol] = now;
    if (pnl < 0) {
        risk.consecLosses = (risk.consecLosses || 0) + 1;
        if (risk.consecLosses >= cfg.maxConsecLosses) { risk.cooldownUntil = now + cfg.cooldownMin * 60000; risk.consecLosses = 0; }
    } else risk.consecLosses = 0;
}
export function freshRisk() { return { day: null, dayStartEquity: null, haltedDay: null, consecLosses: 0, cooldownUntil: 0, lastExit: {} }; }

// ---------- Mått ----------
export function metrics(trades, equity, start) {
    const pn = trades.map(t => t.pnl);
    const wins = pn.filter(p => p > 0), losses = pn.filter(p => p <= 0);
    const sumW = wins.reduce((a, b) => a + b, 0), sumL = -losses.reduce((a, b) => a + b, 0);
    let pk = start, dd = 0;
    for (const v of equity) { pk = Math.max(pk, v); dd = Math.min(dd, v / pk - 1); }
    const end = equity.length ? equity[equity.length - 1] : start;
    const fees = trades.reduce((a, t) => a + (t.fees || 0), 0);
    const hold = trades.length ? trades.reduce((a, t) => a + (t.holdMin || 0), 0) / trades.length : 0;
    return {
        trades: trades.length,
        winRate: trades.length ? wins.length / trades.length : 0,
        avgWin: wins.length ? sumW / wins.length : 0,
        avgLoss: losses.length ? -sumL / losses.length : 0,
        profitFactor: sumL > 0 ? sumW / sumL : (sumW > 0 ? Infinity : 0),
        expectancy: trades.length ? pn.reduce((a, b) => a + b, 0) / trades.length : 0,
        maxDrawdown: dd,
        netReturn: end / start - 1,
        feesPaid: fees,
        avgHoldMin: hold
    };
}
