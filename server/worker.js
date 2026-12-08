/* Считалочка API: Cloudflare Worker + D1.
   - POST /reg    {name,age}  -> a new player: {id, token, code, nick, name, age}
   - POST /me     {look,xp,day,lang,name?,age?}  saves what friends see (auth: Bearer token)
   The name is shown only to friends (both typed each other's code); the age is never shown to anyone.
   - GET  /friends            -> {friends:[...], waiting:[codes I typed, not answered yet], asks:[nicks who typed mine]}
   - POST /friend {code}      -> type a friend's code (a friendship appears when both typed each other's code)
   - POST /unfriend {code}
   - POST /push   {sub, at}   -> remind at time `at` (ms) that the hearts are back; at=null cancels
   The reminder is a push with no content: the game's service worker writes the text itself. */

const json = (o, s, h) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json', ...h } });
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const rndHex = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const today = () => new Date().toISOString().slice(0, 10);
const MAX_FRIENDS = 30, MAX_TRIES = 20;
/* nickname parts: indexes only, the game has the words (the lists must be at least this long) */
const NICK_ADJ = 24, NICK_ANIMAL = 24;

function cors(req, env) {
  const o = req.headers.get('origin') || '', ok = (env.ORIGINS || '').split(',').map(s => s.trim()).includes(o);
  return ok ? { 'access-control-allow-origin': o, 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'authorization,content-type', 'access-control-max-age': '86400', vary: 'origin' } : {};
}
async function auth(req, env) {
  const m = /^Bearer ([0-9a-f]{64})\.([0-9a-f]{32})$/.exec(req.headers.get('authorization') || '');
  if (!m) return null;
  const u = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(m[2]).first();
  if (!u || u.token_hash !== await sha(m[1])) return null;
  return u;
}
async function body(req) { try { const t = await req.text(); return t.length > 8000 ? {} : JSON.parse(t || '{}'); } catch (e) { return {}; } }
/* a first name typed by the parent: letters, spaces and hyphens, at most 20 characters */
const cleanName = s => String(s || '').normalize('NFC').replace(/[^\p{L}\p{M} -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20);
const cleanAge = a => { const n = a | 0; return n >= 3 && n <= 14 ? n : null; };
const card = u => ({ code: u.code, nick: u.nick, name: u.name || '', look: JSON.parse(u.look || '{}'), xp: u.xp, day: u.day });

async function register(env, b) {
  const name = cleanName(b.name), age = cleanAge(b.age);
  for (let i = 0; i < 8; i++) {
    const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    if (await env.DB.prepare('SELECT 1 FROM users WHERE code=?').bind(code).first()) continue;
    const id = rndHex(16), token = rndHex(32), r = crypto.getRandomValues(new Uint32Array(3));
    const nick = `${r[0] % NICK_ADJ}.${r[1] % NICK_ANIMAL}.${10 + r[2] % 90}`, now = Date.now();
    await env.DB.prepare('INSERT INTO users(id,token_hash,code,nick,name,age,created,seen) VALUES(?,?,?,?,?,?,?,?)').bind(id, await sha(token), code, nick, name, age, now, now).run();
    return { id, token: token + '.' + id, code, nick, name, age };
  }
  throw new Error('no free code');
}

async function friends(env, me) {
  const out = await env.DB.prepare('SELECT b FROM links WHERE a=?').bind(me.id).all();
  const inn = await env.DB.prepare('SELECT a FROM links WHERE b=?').bind(me.id).all();
  const mine = new Set(out.results.map(r => r.b)), theirs = new Set(inn.results.map(r => r.a));
  const both = [...mine].filter(x => theirs.has(x)), wait = [...mine].filter(x => !theirs.has(x)), asks = [...theirs].filter(x => !mine.has(x));
  const get = async ids => ids.length ? (await env.DB.prepare(`SELECT * FROM users WHERE id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all()).results : [];
  return {
    friends: (await get(both)).map(card),
    waiting: (await get(wait)).map(u => u.code),
    asks: (await get(asks)).map(u => ({ nick: u.nick }))
  };
}

/* ---------- Web Push with VAPID (RFC 8292), no payload ---------- */
async function vapidKey(env) {
  const pub = unb64u(env.VAPID_PUBLIC); /* 65 bytes: 0x04 | x | y */
  return crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', d: env.VAPID_PRIVATE, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), ext: true }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
}
async function sendPush(env, key, sub) {
  const url = new URL(sub.endpoint);
  const head = b64u(new TextEncoder().encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64u(new TextEncoder().encode(JSON.stringify({ aud: url.origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.VAPID_SUBJECT })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(head + '.' + claims));
  const r = await fetch(sub.endpoint, { method: 'POST', headers: { authorization: `vapid t=${head}.${claims}.${b64u(sig)}, k=${env.VAPID_PUBLIC}`, ttl: '86400', urgency: 'normal', 'content-length': '0' } });
  return r.status;
}
async function remind(env) {
  if (!env.VAPID_PRIVATE) return;
  const due = await env.DB.prepare('SELECT id,push FROM users WHERE push_at IS NOT NULL AND push_at<=? LIMIT 200').bind(Date.now()).all();
  if (!due.results.length) return;
  const key = await vapidKey(env);
  for (const u of due.results) {
    let gone = false;
    try { const s = await sendPush(env, key, JSON.parse(u.push)); gone = s === 404 || s === 410; } catch (e) {}
    await env.DB.prepare(gone ? 'UPDATE users SET push_at=NULL,push=NULL WHERE id=?' : 'UPDATE users SET push_at=NULL WHERE id=?').bind(u.id).run();
  }
}

export default {
  async fetch(req, env) {
    const h = cors(req, env), url = new URL(req.url), p = url.pathname.replace(/\/+$/, '');
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    try {
      if (p === '/reg' && req.method === 'POST') return json(await register(env, await body(req)), 200, h);
      const me = await auth(req, env);
      if (!me) return json({ error: 'auth' }, 401, h);
      await env.DB.prepare('UPDATE users SET seen=? WHERE id=?').bind(Date.now(), me.id).run();
      if (p === '/me' && req.method === 'POST') {
        const b = await body(req), look = JSON.stringify(b.look || {});
        await env.DB.prepare('UPDATE users SET look=?,xp=?,day=?,lang=? WHERE id=?')
          .bind(look.length < 3000 ? look : '{}', Math.max(0, Math.min(1e7, b.xp | 0)), Math.max(1, Math.min(100, b.day | 0)), ['ru', 'kk', 'en', 'zh'].includes(b.lang) ? b.lang : 'ru', me.id).run();
        if ('name' in b) await env.DB.prepare('UPDATE users SET name=?,age=? WHERE id=?').bind(cleanName(b.name), cleanAge(b.age), me.id).run();
        const u = 'name' in b ? { name: cleanName(b.name), age: cleanAge(b.age) } : { name: me.name || '', age: me.age };
        return json({ ok: true, code: me.code, nick: me.nick, ...u }, 200, h);
      }
      if (p === '/friends' && req.method === 'GET') return json(await friends(env, me), 200, h);
      if (p === '/friend' && req.method === 'POST') {
        const code = String((await body(req)).code || '').replace(/\D/g, '');
        const t = today(), tries = me.tries_day === t ? me.tries : 0;
        if (tries >= MAX_TRIES) return json({ error: 'tries' }, 429, h);
        await env.DB.prepare('UPDATE users SET tries=?,tries_day=? WHERE id=?').bind(tries + 1, t, me.id).run();
        const f = code.length === 6 && code !== me.code ? await env.DB.prepare('SELECT * FROM users WHERE code=?').bind(code).first() : null;
        if (!f) return json({ error: 'nocode' }, 404, h);
        const n = await env.DB.prepare('SELECT count(*) n FROM links WHERE a=?').bind(me.id).first();
        if (n.n >= MAX_FRIENDS) return json({ error: 'full' }, 409, h);
        await env.DB.prepare('INSERT OR IGNORE INTO links(a,b,at) VALUES(?,?,?)').bind(me.id, f.id, Date.now()).run();
        const back = await env.DB.prepare('SELECT 1 FROM links WHERE a=? AND b=?').bind(f.id, me.id).first();
        return json(back ? { ok: true, friend: card(f) } : { ok: true, waiting: true }, 200, h);
      }
      if (p === '/unfriend' && req.method === 'POST') {
        const code = String((await body(req)).code || '');
        const f = await env.DB.prepare('SELECT id FROM users WHERE code=?').bind(code).first();
        if (f) await env.DB.prepare('DELETE FROM links WHERE (a=? AND b=?) OR (a=? AND b=?)').bind(me.id, f.id, f.id, me.id).run();
        return json({ ok: true }, 200, h);
      }
      if (p === '/push' && req.method === 'POST') {
        const b = await body(req), sub = b.sub && /^https:\/\//.test(b.sub.endpoint || '') ? JSON.stringify({ endpoint: b.sub.endpoint }) : null;
        const at = b.at ? Math.max(Date.now(), Math.min(Date.now() + 864e5, +b.at)) : null;
        if (sub) await env.DB.prepare('UPDATE users SET push=?,push_at=? WHERE id=?').bind(sub, at, me.id).run();
        else await env.DB.prepare('UPDATE users SET push_at=? WHERE id=?').bind(at, me.id).run();
        return json({ ok: true }, 200, h);
      }
      return json({ error: 'not found' }, 404, h);
    } catch (e) {
      return json({ error: 'server' }, 500, h);
    }
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(remind(env)); }
};
