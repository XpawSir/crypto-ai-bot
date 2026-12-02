// ============================================================
//  Exekvering för korttidsboten: paper (standard) och live mot Binance spot.
//  Live används BARA om config "mode" = "live" OCH miljövariabeln ALGIZ_LIVE=yes OCH nycklarna finns.
//  Standardadressen är Binance TESTNET (samma som api/balance.js). Riktiga pengar kräver att
//  BINANCE_BASE sätts till https://api.binance.com/api/v3 som secret – ett medvetet extra steg.
//
//  Nycklar läses från miljön (GitHub-secrets BINANCE_API_KEY / BINANCE_API_SECRET) och skrivs
//  aldrig ut: felmeddelanden innehåller aldrig query-strängar, signaturer eller headers.
//
//  Robusthet:
//   - Rate limits: följer X-MBX-USED-WEIGHT-1M och bromsar vid 80 %; 429/418 → väntar Retry-After.
//   - Osäkert orderutfall (timeout, nätverksfel, 5xx): skickar ALDRIG om blint. Frågar först efter
//     ordern via vårt eget clientOrderId; finns den används dess fyllnad, annars räknas den som ej lagd.
//     Det är så dubbelköp undviks.
//   - Delfyllnad: positionen blir det som faktiskt fylldes (efter avgift i basvalutan).
//   - Skyddande stop ligger på börsen (STOP_LOSS_LIMIT), så positionen är skyddad även om boten dör.
// ============================================================
import crypto from 'node:crypto';
import { fillPrice } from './scalp-core.mjs';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const TESTNET = 'https://testnet.binance.vision/api/v3';

export class ExchangeError extends Error {
    constructor(msg, { code, status, ambiguous } = {}) { super(msg); this.code = code; this.status = status; this.ambiguous = !!ambiguous; }
}

// ---------- Paper ----------
export function paperExecutor(cfg) {
    return {
        live: false,
        async buy(symbol, quoteAmount, ask) {
            const px = fillPrice('buy', ask, cfg), qty = quoteAmount / px / (1 + cfg.fee);
            const gross = qty * px, fee = gross * cfg.fee;
            return { qty, avgPx: px, cost: gross + fee, fee, status: 'FILLED' };
        },
        async sell(symbol, qty, bid) {
            const px = fillPrice('sell', bid, cfg), gross = qty * px, fee = gross * cfg.fee;
            return { qty, avgPx: px, proceeds: gross - fee, fee, status: 'FILLED' };
        },
        async placeStop() { return null; }, async cancelStop() { return { ok: true }; }, async checkStop() { return null; }
    };
}

// ---------- Live (Binance spot) ----------
export function binanceExecutor(cfg, env = process.env, fetchImpl = fetch) {
    const key = env.BINANCE_API_KEY, secret = env.BINANCE_API_SECRET;
    if (!key || !secret) throw new Error('API-nycklar saknas (BINANCE_API_KEY / BINANCE_API_SECRET)');
    const base = (env.BINANCE_BASE || TESTNET).replace(/\/$/, '');
    let weight = 0, pauseUntil = 0;
    const filters = {};

    async function req(method, p, params = {}, signed = true) {
        const now = Date.now();
        if (now < pauseUntil) await sleep(pauseUntil - now);
        if (weight > 4800) await sleep(5000);   // 80 % av 6000/min
        const q = new URLSearchParams(params);
        if (signed) {
            q.set('timestamp', String(Date.now())); q.set('recvWindow', '5000');
            q.set('signature', crypto.createHmac('sha256', secret).update(q.toString()).digest('hex'));
        }
        let res;
        try {
            res = await fetchImpl(base + p + '?' + q.toString(), { method, headers: { 'X-MBX-APIKEY': key }, signal: AbortSignal.timeout(10000) });
        } catch (e) {
            // Namnet på felet räcker; e.message kan i vissa miljöer innehålla URL:en med signaturen.
            throw new ExchangeError('nätverksfel mot börsen (' + (e && e.name || 'okänt') + ')', { ambiguous: true });
        }
        const w = +(res.headers.get('x-mbx-used-weight-1m') || 0); if (w) weight = w;
        if (res.status === 429 || res.status === 418) {
            pauseUntil = Date.now() + 1000 * (+(res.headers.get('retry-after') || 30));
            throw new ExchangeError('börsens anropsgräns nådd, pausar', { status: res.status, ambiguous: method !== 'GET' });
        }
        let body = null; try { body = await res.json(); } catch (e) { /* tomt svar */ }
        if (!res.ok) {
            const code = body && body.code, msg = body && typeof body.msg === 'string' ? body.msg.slice(0, 160) : '';
            throw new ExchangeError('börsen svarade ' + res.status + (code ? ' (kod ' + code + ')' : '') + (msg ? ': ' + msg : ''), { code, status: res.status, ambiguous: res.status >= 500 });
        }
        return body;
    }

    async function loadFilters(symbol) {
        if (filters[symbol]) return filters[symbol];
        const info = await req('GET', '/exchangeInfo', { symbol }, false);
        const s = info.symbols && info.symbols[0];
        if (!s) throw new ExchangeError('okänd valuta ' + symbol);
        const f = t => s.filters.find(x => x.filterType === t) || {};
        filters[symbol] = {
            step: +f('LOT_SIZE').stepSize || 1e-8, minQty: +f('LOT_SIZE').minQty || 0,
            tick: +f('PRICE_FILTER').tickSize || 1e-8,
            minNotional: +(f('NOTIONAL').minNotional || f('MIN_NOTIONAL').minNotional || 5),
            base: s.baseAsset
        };
        return filters[symbol];
    }
    const floorTo = (v, step) => { const d = Math.max(0, Math.round(-Math.log10(step))); return +(Math.floor(v / step + 1e-9) * step).toFixed(d); };

    // Skickar en order; vid osäkert utfall frågar vi efter den i stället för att skicka igen.
    async function placeOrReconcile(symbol, params) {
        try { return await req('POST', '/order', Object.assign({ symbol, newOrderRespType: 'FULL' }, params)); }
        catch (e) {
            if (!e.ambiguous) throw e;
            for (let i = 0; i < 3; i++) {
                await sleep(1500 * (i + 1));
                try { return await req('GET', '/order', { symbol, origClientOrderId: params.newClientOrderId }); }
                catch (q) { if (q.code === -2013) return null; /* ordern finns inte = inte lagd */ }
            }
            throw new ExchangeError('kunde inte avgöra om ordern gick igenom; ny order blockeras tills läget är klart', { ambiguous: true });
        }
    }
    function summarize(o, f) {
        if (!o) return { qty: 0, feeBase: 0, feeQuote: 0, avgPx: 0, quote: 0, status: 'NOT_PLACED' };
        const exQty = +o.executedQty || 0, quote = +o.cummulativeQuoteQty || 0;
        let feeBase = 0, feeQuote = 0;
        for (const x of (o.fills || [])) { if (x.commissionAsset === f.base) feeBase += +x.commission; else if (x.commissionAsset === 'USDT') feeQuote += +x.commission; }
        return { qty: exQty, feeBase, feeQuote, avgPx: exQty > 0 ? quote / exQty : 0, quote, status: o.status };
    }

    return {
        live: true,
        async buy(symbol, quoteAmount, ask, clientId) {
            const f = await loadFilters(symbol);
            if (quoteAmount < f.minNotional) return { qty: 0, status: 'TOO_SMALL' };
            const o = await placeOrReconcile(symbol, { side: 'BUY', type: 'MARKET', quoteOrderQty: quoteAmount.toFixed(2), newClientOrderId: clientId });
            const s = summarize(o, f);
            const net = Math.max(0, s.qty - s.feeBase);                 // avgift i basvaluta minskar innehavet
            const feeUsd = s.feeBase * s.avgPx + s.feeQuote;
            return { qty: net, avgPx: s.avgPx, cost: s.quote + s.feeQuote, fee: feeUsd, status: s.status };
        },
        async sell(symbol, qty, bid, clientId) {
            const f = await loadFilters(symbol);
            const q = floorTo(qty, f.step);
            if (q < f.minQty || q * bid < f.minNotional) return { qty: 0, avgPx: bid, proceeds: 0, fee: 0, status: 'DUST' };
            const o = await placeOrReconcile(symbol, { side: 'SELL', type: 'MARKET', quantity: String(q), newClientOrderId: clientId });
            const s = summarize(o, f);
            const fee = s.feeQuote + s.feeBase * s.avgPx;
            return { qty: s.qty, avgPx: s.avgPx, proceeds: s.quote - s.feeQuote, fee, status: s.status, remaining: Math.max(0, qty - s.qty) };
        },
        // Skyddande stop på börsen. Limit lite under stoppen så den fylls även vid snabba fall.
        async placeStop(symbol, qty, stop, clientId) {
            const f = await loadFilters(symbol);
            const q = floorTo(qty, f.step);
            if (q < f.minQty) return null;
            const sp = floorTo(stop, f.tick), lp = floorTo(stop * 0.995, f.tick);
            const o = await placeOrReconcile(symbol, { side: 'SELL', type: 'STOP_LOSS_LIMIT', timeInForce: 'GTC', quantity: String(q), stopPrice: String(sp), price: String(lp), newClientOrderId: clientId });
            return o ? { clientId, stop: sp } : null;
        },
        // Avbryter stoppen. Om den redan fyllts returneras fyllnaden så att positionen räknas som såld.
        async cancelStop(symbol, clientId) {
            try { await req('DELETE', '/order', { symbol, origClientOrderId: clientId }); return { ok: true }; }
            catch (e) {
                if (e.code === -2011 || e.code === -2013) {
                    const o = await req('GET', '/order', { symbol, origClientOrderId: clientId }).catch(() => null);
                    if (o && +o.executedQty > 0) return { ok: true, filled: summarize(o, await loadFilters(symbol)) };
                    return { ok: true };
                }
                throw e;
            }
        },
        async checkStop(symbol, clientId) {
            const o = await req('GET', '/order', { symbol, origClientOrderId: clientId });
            if (o.status === 'FILLED' || (+o.executedQty > 0 && ['CANCELED', 'EXPIRED'].includes(o.status))) return summarize(o, await loadFilters(symbol));
            return null;
        }
    };
}

export function makeExecutor(cfg, log, env = process.env) {
    if (cfg.mode === 'live') {
        if (env.ALGIZ_LIVE !== 'yes') { log('Live-läge valt i config men ALGIZ_LIVE=yes saknas – kör paper.', 'warn'); return paperExecutor(cfg); }
        try { const ex = binanceExecutor(cfg, env); log('LIVE-läge mot ' + ((env.BINANCE_BASE || TESTNET).includes('testnet') ? 'testnet' : 'RIKTIG börs'), 'warn'); return ex; }
        catch (e) { log('Live-läge kunde inte starta (' + e.message + ') – kör paper.', 'warn'); return paperExecutor(cfg); }
    }
    return paperExecutor(cfg);
}
