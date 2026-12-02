// Sparar korttidsbotens inställningar från hemsidan (Vercel serverless).
// Flöde: hemsidan skickar Firebase-inloggningens ID-token + nya inställningar → vi verifierar token mot
// Googles publika nycklar, kontrollerar att e-posten är tillåten, validerar inställningarna med samma
// kod som boten (bot/scalp-core.mjs) och skriver bot/config-scalp.json till GitHub. Boten läser filen
// inom ca 10 minuter.
//
// Miljövariabler i Vercel (Settings → Environment Variables), skrivs aldrig ut:
//   GITHUB_CONFIG_TOKEN   fine-grained token med "Contents: Read and write" på bara det här repot
//   ALGIZ_ADMIN_EMAILS    kommaseparerade e-postadresser som får ändra (krävs; tomt = ingen får ändra)
//   GITHUB_REPO           valfritt, standard XpawSir/crypto-ai-bot
// Live-läge kan INTE slås på härifrån: "mode" behålls alltid från filen som redan ligger i repot.
const crypto = require('crypto');

const PROJECT_ID = 'cryptoai-a74a4';
const CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const FILE = 'bot/config-scalp.json';
let certCache = { at: 0, certs: null };

const b64url = s => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');

async function verifyFirebaseToken(token) {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) throw new Error('ogiltig inloggning');
    const header = JSON.parse(b64url(parts[0]).toString('utf8'));
    const payload = JSON.parse(b64url(parts[1]).toString('utf8'));
    if (header.alg !== 'RS256' || !header.kid) throw new Error('ogiltig inloggning');
    if (!certCache.certs || Date.now() - certCache.at > 3600000) {
        const r = await fetch(CERTS_URL);
        if (!r.ok) throw new Error('kunde inte hämta Googles nycklar');
        certCache = { at: Date.now(), certs: await r.json() };
    }
    const cert = certCache.certs[header.kid];
    if (!cert) throw new Error('ogiltig inloggning');
    const ok = crypto.verify('RSA-SHA256', Buffer.from(parts[0] + '.' + parts[1]), cert, b64url(parts[2]));
    const now = Math.floor(Date.now() / 1000);
    if (!ok || payload.aud !== PROJECT_ID || payload.iss !== 'https://securetoken.google.com/' + PROJECT_ID
        || !(payload.exp > now) || !(payload.iat <= now + 60) || !payload.sub) throw new Error('ogiltig eller utgången inloggning');
    return payload;
}

async function gh(path, opts, token) {
    const r = await fetch('https://api.github.com' + path, Object.assign({}, opts, {
        headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'User-Agent': 'algiz-config', 'Content-Type': 'application/json' }
    }));
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error('GitHub svarade ' + r.status);     // aldrig token eller headers i felet
    return body;
}

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Endast POST' });
    const ghToken = process.env.GITHUB_CONFIG_TOKEN;
    const admins = (process.env.ALGIZ_ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const repo = process.env.GITHUB_REPO || 'XpawSir/crypto-ai-bot';
    if (!ghToken || !admins.length) return res.status(500).json({ error: 'GITHUB_CONFIG_TOKEN eller ALGIZ_ADMIN_EMAILS saknas i Vercel' });

    let user;
    try { user = await verifyFirebaseToken((req.headers.authorization || '').replace(/^Bearer\s+/i, '')); }
    catch (e) { return res.status(401).json({ error: e.message }); }
    if (!user.email || user.email_verified === false || !admins.includes(String(user.email).toLowerCase())) return res.status(403).json({ error: 'Kontot får inte ändra inställningar' });

    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const K = await import('../bot/scalp-core.mjs');
        const cur = await gh('/repos/' + repo + '/contents/' + FILE + '?ref=main', { method: 'GET' }, ghToken);
        const existing = JSON.parse(Buffer.from(cur.content || '', 'base64').toString('utf8') || '{}');
        const next = K.normalizeConfig(Object.assign({}, existing, body.config || {}, { mode: existing.mode === 'live' ? 'live' : 'paper' }));
        await gh('/repos/' + repo + '/contents/' + FILE, {
            method: 'PUT',
            body: JSON.stringify({ message: 'Korttidsbot: inställningar ändrade från hemsidan', content: Buffer.from(JSON.stringify(next, null, 2) + '\n').toString('base64'), sha: cur.sha, branch: 'main' })
        }, ghToken);
        return res.status(200).json({ ok: true, config: next });
    } catch (e) {
        console.error('scalp-config:', e.message);
        return res.status(500).json({ error: e.message });
    }
}
