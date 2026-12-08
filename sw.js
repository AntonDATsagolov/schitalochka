/* Keeps the game working without internet.
   - The game itself (page, phrase list, icons): fresh from the network when online,
     from the saved copy when offline. So updates arrive on their own.
   - Voice recordings: file names never change for the same phrase, so a saved copy
     is always right. The page asks to save all recordings of the chosen language. */
const SHELL = 'shell-v10', VOICE = 'voice-2', META = 'meta'; /* voice-2: recordings without the silence around them */
const SHELL_FILES = ['./', 'index.html', 'audio/phrases.js', 'pet3d.js', 'story.js', 'tale/frames.json', 'tale/ru.json', 'tale/kk.json', 'tale/en.json', 'tale/zh.json', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/icon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== SHELL && k !== VOICE && k !== META).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* Safari plays audio with Range requests and refuses a whole-file answer from the
   saved copy, so cut out the requested part. */
async function ranged(req, res) {
  const range = req.headers.get('range');
  if (!range || !res || res.status !== 200) return res;
  const buf = await res.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const start = m[1] ? +m[1] : 0, end = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), {
    status: 206, headers: {
      'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

async function voiceFile(req) {
  const url = req.url.split('?')[0], cache = await caches.open(VOICE);
  let res = await cache.match(url);
  if (!res) {
    res = await fetch(url);
    if (res.ok) await cache.put(url, res.clone());
  }
  return ranged(req, res);
}

async function fresh(req) {
  const cache = await caches.open(SHELL), key = req.mode === 'navigate' ? './' : req.url.split('?')[0];
  try {
    const res = await Promise.race([fetch(req, { cache: 'no-cache' }),
      new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);
    if (res.ok) cache.put(key, res.clone());
    return res;
  } catch (err) {
    return (await cache.match(key)) || (await cache.match(req, { ignoreSearch: true })) || Response.error();
  }
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (/\/audio\/[a-z]+\/[^/]+\.mp3$/.test(url.pathname)) e.respondWith(voiceFile(req));
  else e.respondWith(fresh(req));
});

/* The page sends {save: [files of one language], keep: [all files in use]}.
   Download what is missing, report progress, drop recordings no longer used. */
self.addEventListener('message', e => {
  const d = e.data || {};
  if (!d.save) return;
  e.waitUntil((async () => {
    const cache = await caches.open(VOICE), base = new URL('./', self.registration.scope).href;
    const keep = new Set(d.keep.map(f => base + 'audio/' + f));
    for (const r of await cache.keys()) if (!keep.has(r.url)) await cache.delete(r);
    const have = new Set((await cache.keys()).map(r => r.url));
    const todo = d.save.map(f => base + 'audio/' + f).filter(u => !have.has(u));
    let done = d.save.length - todo.length;
    const report = async () => {
      for (const c of await self.clients.matchAll()) c.postMessage({ lang: d.lang, done, total: d.save.length });
    };
    await report();
    let next = 0, last = 0;
    const worker = async () => {
      while (next < todo.length) {
        const u = todo[next++];
        try { const res = await fetch(u); if (res.ok) { await cache.put(u, res); done++; } } catch (err) { /* offline: try next time */ }
        if (done - last >= 25) { last = done; await report(); }
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    await report();
  })());
});

/* "the hearts are back": the server sends an empty push at the right time,
   the text (in the child's language) was saved by the page */
self.addEventListener('push', e => {
  e.waitUntil(caches.open(META).then(c => c.match('note')).then(r => r ? r.json() : null).catch(() => null).then(n =>
    self.registration.showNotification((n && n.title) || 'Считалочка', { body: (n && n.body) || '❤️', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'hearts' })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const w = list.find(c => 'focus' in c); return w ? w.focus() : self.clients.openWindow('./');
  }));
});
