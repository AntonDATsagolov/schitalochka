// Makes the key pair for push reminders. The private part goes only into
// server/.vapid.json (not in git); this prints just the public key.
// Then: put the public key into server/wrangler.toml (VAPID_PUBLIC) and index.html (PUSH_KEY),
// and send the private one to Cloudflare without showing it:
//   node -e "process.stdout.write(require('./server/.vapid.json').private)" | npx wrangler secret put VAPID_PRIVATE --config server/wrangler.toml
import fs from 'node:fs';
const f = new URL('../server/.vapid.json', import.meta.url);
if (!fs.existsSync(f)) {
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  const jwk = await crypto.subtle.exportKey('jwk', k.privateKey);
  const raw = Buffer.from(await crypto.subtle.exportKey('raw', k.publicKey)).toString('base64url');
  fs.writeFileSync(f, JSON.stringify({ public: raw, private: jwk.d }), { mode: 0o600 });
}
process.stdout.write(JSON.parse(fs.readFileSync(f, 'utf8')).public + '\n');
