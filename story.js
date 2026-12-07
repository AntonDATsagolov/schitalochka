/* Страна знаний: the 100-day story "How the cat brought the light back to the village".
   Every day has six pictures (tale/frames.json, built from design/narrative/frames.txt).
   Behind the map the day's first picture plays quietly; when the story is told, the
   pictures change with the voice (Story.show(day, i)). The texts are in tale/<lang>.json. */
(function () {
  'use strict';
  const OL = '#3a2a55';
  const BI = {
    home: { sky: ['#7fc9ff', '#c9ecff', '#eafaff'], g: ['#9ad96f', '#78c357'], far: 'hills', fc: ['#c2ecaa', '#a5de8a'], tree: 'round', sun: 1 },
    meadow: { sky: ['#7fc9ff', '#c9ecff', '#eafaff'], g: ['#9ad96f', '#78c357'], far: 'hills', fc: ['#c2ecaa', '#a5de8a'], tree: 'round', wx: 'petals', sun: 1 },
    forest: { sky: ['#8fd0ff', '#cdeeff', '#e8fbff'], g: ['#6fbf5a', '#56a747'], far: 'pines', fc: ['#8fcfa5', '#6fb98a'], tree: 'pine', wx: 'leaves', sun: 1 },
    snow: { sky: ['#9db7ec', '#d4e3ff', '#f3f7ff'], g: ['#f6faff', '#dfe9fb'], far: 'peaks', fc: ['#c6d5f4', '#aabfe9'], tree: 'snowpine', wx: 'snow', sun: 1 },
    blizzard: { sky: ['#8a9cc4', '#b9c7e2', '#dfe7f5'], g: ['#eef3fc', '#d4def2'], far: 'peaks', fc: ['#b3c1de', '#9aaacd'], tree: 'snowpine', wx: 'blizzard' },
    beach: { sky: ['#6fc8ff', '#bfeaff', '#eafaff'], g: ['#ffe2a6', '#f5cf88'], far: 'sea', fc: ['#3fb1e8', '#2f9bd6'], tree: 'palm', sun: 1 },
    sea: { sky: ['#6fc8ff', '#bfeaff', '#eafaff'], g: ['#3fb1e8', '#2f9bd6'], far: 'sea', fc: ['#5cc0ee', '#3fb1e8'], water: 1, sun: 1 },
    seastorm: { sky: ['#4f5a78', '#7f8aa8', '#aab4cc'], g: ['#2f7fb0', '#26699a'], far: 'sea', fc: ['#3d86b5', '#2f78a8'], water: 1, wx: 'rain', bolt: 1 },
    island: { sky: ['#5cc6ff', '#b5e8ff', '#f0fbff'], g: ['#ffe2a6', '#f5cf88'], far: 'sea', fc: ['#3fb1e8', '#2f9bd6'], tree: 'palm', sun: 1 },
    rain: { sky: ['#66708e', '#97a1bb', '#c3cada'], g: ['#7cb46a', '#64a056'], far: 'hills', fc: ['#8aa58f', '#77957e'], tree: 'round', wx: 'rain', bolt: 1 },
    jungle: { sky: ['#79d7c4', '#bdf0e2', '#e9fff7'], g: ['#4fae5a', '#3f9a4c'], far: 'jungle', fc: ['#5bb487', '#43a06f'], tree: 'jungle', wx: 'leaves', sun: 1 },
    ruins: { sky: ['#79d7c4', '#bdf0e2', '#e9fff7'], g: ['#8fb86a', '#77a356'], far: 'temple', fc: ['#a9b494', '#8e9c78'], tree: 'jungle', sun: 1 },
    desert: { sky: ['#ffb36b', '#ffd9a0', '#fff1d0'], g: ['#f6cc7f', '#e9b866'], far: 'dunes', fc: ['#f0c27a', '#e3ad62'], tree: 'cactus', sun: 1 },
    sandstorm: { sky: ['#d9a35e', '#e9c48a', '#f3dcb0'], g: ['#e9b866', '#d9a552'], far: 'dunes', fc: ['#dcae6e', '#cc9b5a'], tree: 'cactus', wx: 'sand' },
    city: { sky: ['#4a4aa8', '#8a7fe0', '#ffb0d8'], g: ['#a3abd0', '#8890b8'], far: 'city', fc: ['#5a5aa8', '#4a4a96'], wx: 'sparks' },
    space: { sky: ['#0d0b2e', '#2a1f63', '#4a3a8f'], g: null, far: 'planet', wx: 'stars' },
    muddle: { sky: ['#4b3a6e', '#7a5f98', '#b59ac4'], g: ['#9a8fb6', '#857aa2'], far: 'castle', fc: ['#5d4f7e', '#4c4070'], wx: 'swirl', tree: 'dead' }
  };
  const DIG = ['#ff5c8a', '#3d8bff', '#3fc56b', '#ff8a00', '#a45cff', '#ffd23f', '#18b5c9'];

  /* ---------- state ---------- */
  const KEY = 'schitalochka_story';
  let st = { d: 1, last: '' };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  let forced = (() => { try { const m = /[?&]day=(\d+)/.exec(location.search); return m ? Math.max(1, Math.min(100, +m[1])) : 0; } catch (e) { return 0; } })();
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  /* a new story day for every calendar day the child plays: nothing is missed */
  function advance() {
    if (forced) return false;
    const t = today(); if (st.last === t) return false;
    if (st.last) st.d = st.d % 100 + 1;
    st.last = t; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    return true;
  }
  const day = () => forced || st.d;

  let cv = null, c = null, W = 0, H = 0, u = 1, GY = 0, raf = 0, on = false, dim = false, last = 0;
  let catImg = null, catGirl = false, parts = [], partKind = '';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;

  function mount(canvas) {
    cv = canvas; c = cv.getContext('2d');
    addEventListener('resize', size); size();
    document.addEventListener('visibilitychange', () => { if (!document.hidden && on) loop(); });
  }
  function size() {
    if (!cv) return;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); u = Math.min(W, H) / 100; GY = H * .84; parts = []; partKind = '';
  }
  /* cut the empty margins off a picture so it stands on the ground at its real size */
  function trim(im) {
    const w = im.width, h = im.height, k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return im; const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(k, -x0, -y0); return o;
  }
  function setCat(url, girl) { catGirl = !!girl; if (!url) return; const im = new Image(); im.onload = () => { catImg = trim(im); }; im.src = url; }
  function run(v, d) { on = v; dim = !!d; if (cv) cv.style.opacity = v ? (d ? .45 : 1) : 0; if (v) loop(); }
  function loop() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  function frame(now) {
    if (!on || document.hidden) return;
    raf = requestAnimationFrame(frame);
    if (now - last < (dim ? 66 : 33)) return; /* 30 fps on the map, 15 behind a game */
    last = now; draw(now / 1000);
  }

  /* ---------- small drawing helpers ---------- */
  function line(w, col) { c.lineWidth = w; c.strokeStyle = col || OL; c.lineJoin = c.lineCap = 'round'; }
  function blob(x, y, rx, ry, fill, w) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, 7); c.fillStyle = fill; c.fill(); if (w) { line(w); c.stroke(); } }
  function glow(x, y, r, col, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalAlpha = a == null ? 1 : a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
  }
  function star(x, y, r, fill, w) {
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = fill; c.fill(); if (w) { line(w); c.stroke(); }
  }
  function digit(n, x, y, s, col, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.font = `900 ${s}px "Arial Rounded MT Bold",Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    line(s * .16); c.strokeText(n, 0, 0); c.fillStyle = col; c.fillText(n, 0, 0); c.restore();
  }
  function sparkles(x, y, r, t, n) { for (let i = 0; i < (n || 6); i++) { const a = i * 2.4 + t * 1.5, d = r * (.6 + .4 * Math.sin(t * 3 + i)); star(x + Math.cos(a) * d, y + Math.sin(a) * d, u * (1 + .6 * Math.sin(t * 6 + i)), '#fff6b0'); } }

  /* ---------- sky, far layer, ground ---------- */
  function sky(b, night, t) {
    const g = c.createLinearGradient(0, 0, 0, GY);
    const s = night ? ['#1c1a4a', '#3b3378', '#6a5aa8'] : b.sky;
    g.addColorStop(0, s[0]); g.addColorStop(.6, s[1]); g.addColorStop(1, s[2]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (night || b === BI.space) for (let i = 0; i < 60; i++) {
      const x = (i * 137.5 % 100) / 100 * W, y = (i * 61.7 % 70) / 100 * H, tw = .5 + .5 * Math.sin(t * 2 + i);
      c.globalAlpha = .4 + .6 * tw; star(x, y, u * (.35 + .35 * (i % 3)), '#fff8d6'); c.globalAlpha = 1;
    }
    if (night && b !== BI.space) { blob(W * .82, H * .16, u * 6, u * 6, '#fff6c8'); blob(W * .82 + u * 2.5, H * .16 - u * 1.5, u * 5.4, u * 5.4, s[0]); }
    else if (b.sun) { glow(W * .84, H * .15, u * 18, 'rgba(255,240,170,.9)'); blob(W * .84, H * .15, u * 6, u * 6, '#ffe066'); }
  }
  function far(b, f, t) {
    const y0 = GY - u * 2, [c1, c2] = b.fc || ['#000', '#000'];
    c.save();
    switch (b.far) {
      case 'hills':
        for (let k = 0; k < 2; k++) { c.fillStyle = k ? c2 : c1; c.beginPath(); c.moveTo(0, H);
          for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, y0 - u * (k ? 8 : 14) - Math.sin(x / W * 6 + k * 2) * u * (k ? 4 : 6)); c.lineTo(W, H); c.fill(); }
        break;
      case 'pines':
        for (let k = 0; k < 2; k++) { c.fillStyle = k ? c2 : c1; for (let x = -20; x < W + 40; x += u * (k ? 7 : 9)) { const h = u * (k ? 16 : 22) * (.8 + .3 * Math.sin(x * 7.1)); c.beginPath(); c.moveTo(x, y0 - h); c.lineTo(x + u * 5, y0 + 2); c.lineTo(x - u * 5, y0 + 2); c.fill(); } }
        break;
      case 'peaks':
        for (let k = 0; k < 2; k++) { c.fillStyle = k ? c2 : c1; c.beginPath(); c.moveTo(-10, y0);
          const n = k ? 7 : 5; for (let i = 0; i <= n; i++) { const x = i / n * W * 1.1 - W * .05 + (k ? W * .07 : 0), h = u * (k ? 22 : 34) * (.75 + .35 * Math.sin(i * 2.3 + k)); c.lineTo(x - W / n / 2, y0); c.lineTo(x, y0 - h); }
          c.lineTo(W + 10, y0); c.fill();
          if (!k) { c.fillStyle = '#ffffff'; for (let i = 0; i <= n; i++) { const x = i / n * W * 1.1 - W * .05, h = u * 34 * (.75 + .35 * Math.sin(i * 2.3)); c.beginPath(); c.moveTo(x, y0 - h); c.lineTo(x + h * .22, y0 - h * .72); c.lineTo(x - h * .22, y0 - h * .72); c.fill(); } } }
        break;
      case 'sea': {
        c.fillStyle = c1; c.fillRect(0, y0 - u * 10, W, u * 12);
        c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = u * .5;
        for (let i = 0; i < 12; i++) { const x = (i * 97 % 100) / 100 * W + Math.sin(t + i) * u * 2, y = y0 - u * (2 + (i % 4) * 2); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + u * 2, y - u, x + u * 4, y); c.stroke(); }
        break; }
      case 'jungle':
        for (let k = 0; k < 2; k++) { c.fillStyle = k ? c2 : c1; for (let x = -20; x < W + 40; x += u * 8) { const h = u * (k ? 18 : 26) * (.8 + .3 * Math.sin(x * 3.3 + k)); blob(x, y0 - h, u * 7, u * 6, c.fillStyle); c.fillRect(x - u * .8, y0 - h, u * 1.6, h); } }
        break;
      case 'temple':
        far({ far: 'jungle', fc: ['#5bb487', '#43a06f'] }, f, t);
        c.fillStyle = c1; for (let i = 0; i < 4; i++) c.fillRect(W * .55 + i * u * 3, y0 - u * (24 - i * 6), W * .3 - i * u * 6, u * 6);
        c.fillStyle = c2; c.fillRect(W * .55 + W * .15 - u * 2, y0 - u * 6, u * 4, u * 6);
        break;
      case 'dunes':
        for (let k = 0; k < 2; k++) { c.fillStyle = k ? c2 : c1; c.beginPath(); c.moveTo(0, H);
          for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, y0 - u * (k ? 5 : 10) - Math.sin(x / W * 4 + k * 1.7) * u * (k ? 3 : 6)); c.lineTo(W, H); c.fill(); }
        break;
      case 'city':
        for (let k = 0; k < 2; k++) { for (let x = -10, i = 0; x < W + 20; x += u * (k ? 8 : 10), i++) {
          const h = u * (k ? 14 : 26) * (.6 + .5 * Math.abs(Math.sin(i * 1.7 + k))); c.fillStyle = k ? c2 : c1; c.fillRect(x, y0 - h, u * (k ? 7 : 8.5), h + 4);
          c.fillStyle = '#ffe98a'; for (let wy = y0 - h + u * 2; wy < y0 - u * 2; wy += u * 3) for (let wx = x + u; wx < x + u * (k ? 6 : 7.5); wx += u * 2.4) if (Math.sin(wx * 3.1 + wy * 1.7 + Math.floor(t * .5 + i)) > .2) c.fillRect(wx, wy, u, u * 1.3); } }
        break;
      case 'planet':
        blob(W * .7, H * 1.05, W * .55, H * .45, '#5fa8ff'); blob(W * .55, H * .9, W * .1, H * .06, '#8fd46a'); blob(W * .82, H * .8, W * .08, H * .05, '#8fd46a');
        glow(W * .7, H * 1.05, W * .62, 'rgba(140,200,255,.25)');
        break;
      case 'castle': {
        c.fillStyle = c1; const cx = W * .72;
        c.fillRect(cx - u * 18, y0 - u * 22, u * 36, u * 24);
        for (const dx of [-18, -6, 6, 18]) { c.fillRect(cx + dx * u - u * 4, y0 - u * (dx === -6 || dx === 6 ? 36 : 30), u * 8, u * 40); c.beginPath(); c.moveTo(cx + dx * u - u * 5, y0 - u * (dx === -6 || dx === 6 ? 36 : 30)); c.lineTo(cx + dx * u, y0 - u * (dx === -6 || dx === 6 ? 44 : 37)); c.lineTo(cx + dx * u + u * 5, y0 - u * (dx === -6 || dx === 6 ? 36 : 30)); c.fill(); }
        c.fillStyle = '#ffd36b'; for (const dx of [-18, -6, 6, 18]) c.fillRect(cx + dx * u - u, y0 - u * 26, u * 2, u * 3);
        break; }
    }
    c.restore();
  }
  function extras(b, d, t, p) {
    const f = d.fl;
    if (f.includes('rainbow')) { c.save(); c.globalAlpha = .7; ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].forEach((col, i) => { c.beginPath(); c.arc(W * .5, GY, W * .42 - i * u * 2.2, Math.PI, 0); c.strokeStyle = col; c.lineWidth = u * 2.3; c.stroke(); }); c.restore(); }
    if (f.includes('aurora')) { for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha = .35; c.fillStyle = ['#6fffd2', '#8ab4ff', '#d28aff'][i]; c.beginPath(); c.moveTo(0, H * .2 + i * u * 4);
      for (let x = 0; x <= W; x += 20) c.lineTo(x, H * (.18 + .05 * Math.sin(x / W * 5 + t * .6 + i)) + i * u * 4); for (let x = W; x >= 0; x -= 20) c.lineTo(x, H * (.3 + .04 * Math.sin(x / W * 4 + t * .5 + i)) + i * u * 4); c.fill(); c.restore(); } }
    if (f.includes('pyramids')) { [[.62, 30], [.84, 22]].forEach(([x, h]) => { c.beginPath(); c.moveTo(W * x - u * h * .9, GY - u * 2); c.lineTo(W * x, GY - u * h); c.lineTo(W * x + u * h * .9, GY - u * 2); c.closePath(); c.fillStyle = '#e8b25e'; c.fill(); line(u * .6); c.stroke();
      c.beginPath(); c.moveTo(W * x, GY - u * h); c.lineTo(W * x + u * h * .9, GY - u * 2); c.lineTo(W * x + u * h * .25, GY - u * 2); c.closePath(); c.fillStyle = 'rgba(0,0,0,.12)'; c.fill(); }); }
    if (f.includes('oasis')) { blob(W * .68, GY + u * 3, u * 16, u * 3.5, '#4dc3f0', u * .6); palm(W * .6, GY + u, 1, t); palm(W * .78, GY + u, -1, t); }
    if (f.includes('waterfall')) { c.fillStyle = '#7fd8ff'; c.fillRect(W * .62, GY - u * 40, u * 12, u * 40); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = u * .6;
      for (let i = 0; i < 6; i++) { const yy = (t * 40 + i * 30) % (u * 40); c.beginPath(); c.moveTo(W * .62 + i * u * 2, GY - u * 40 + yy); c.lineTo(W * .62 + i * u * 2, GY - u * 36 + yy); c.stroke(); } blob(W * .62 + u * 6, GY, u * 12, u * 2.5, '#bff0ff'); }
    if (f.includes('temple')) { c.fillStyle = '#a9b494'; for (let i = 0; i < 4; i++) c.fillRect(W * .62 + i * u * 2.5, GY - u * (22 - i * 5), u * 26 - i * u * 5, u * 5); }
    if (f.includes('cave')) { c.save(); c.fillStyle = '#9fb3dd'; c.beginPath(); c.ellipse(W * .66, GY, u * 20, u * 22, 0, Math.PI, 0); c.fill(); c.fillStyle = '#5b6a9a'; c.beginPath(); c.ellipse(W * .66, GY, u * 13, u * 15, 0, Math.PI, 0); c.fill(); c.restore(); }
    if (f.includes('tower')) { c.fillStyle = '#5d4f7e'; c.fillRect(W * .5, GY - u * 50, u * 14, u * 50); for (let i = 0; i < 5; i++) { c.fillStyle = '#ffd36b'; c.fillRect(W * .5 + u * 5, GY - u * (44 - i * 9), u * 4, u * 4); } }
  }
  function ground(b, t) {
    if (!b.g) return;
    const g = c.createLinearGradient(0, GY, 0, H); g.addColorStop(0, b.g[0]); g.addColorStop(1, b.g[1]);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, H); c.lineTo(0, GY);
    for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, GY + Math.sin(x / W * 3) * u * (b.water ? Math.sin(t * 2 + x / 50) * .8 : 1)); c.lineTo(W, H); c.fill();
    if (b.water) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = u * .5; for (let i = 0; i < 14; i++) { const x = ((i * 89 % 100) / 100 * W + t * u * 4) % (W + u * 6) - u * 3, y = GY + u * (3 + (i % 5) * 3); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + u * 2, y - u, x + u * 4, y); c.stroke(); } }
  }
  function palm(x, y, dir, t) {
    c.save(); line(u * 2.4, '#a8693f'); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dir * u * 4, y - u * 12, x + dir * u * 2, y - u * 22); c.stroke();
    const tx = x + dir * u * 2, ty = y - u * 22; c.fillStyle = '#3fae5c';
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .7 + Math.sin(t + i) * .05; c.beginPath(); c.ellipse(tx + Math.cos(a) * u * 6, ty + Math.sin(a) * u * 4 + u * 2, u * 7, u * 1.8, a, 0, 7); c.fill(); }
    blob(tx, ty + u, u * 1.4, u * 1.4, '#8a5a3c'); blob(tx + u * 1.8, ty + u * 1.2, u * 1.4, u * 1.4, '#8a5a3c'); c.restore();
  }
  function trees(b, t) {
    const ty = b.tree; if (!ty) return;
    const spots = [W * .04, W * .96];
    spots.forEach((x, i) => {
      const y = GY + u * 2, dir = i ? -1 : 1;
      if (ty === 'palm') return palm(x, y, dir, t);
      c.save();
      if (ty === 'round') { line(u * 2.4, '#8a5a3c'); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - u * 14); c.stroke(); blob(x, y - u * 20, u * 9, u * 8, '#5cbf5a', u * .6); blob(x - u * 3, y - u * 22, u * 3, u * 2.5, '#7fd67a'); }
      if (ty === 'pine' || ty === 'snowpine') { line(u * 2, '#8a5a3c'); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - u * 8); c.stroke();
        for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x, y - u * (30 - k * 7)); c.lineTo(x + u * (6 + k * 2), y - u * (14 - k * 4)); c.lineTo(x - u * (6 + k * 2), y - u * (14 - k * 4)); c.closePath(); c.fillStyle = '#3f9e5a'; c.fill(); line(u * .5); c.stroke();
          if (ty === 'snowpine') { c.beginPath(); c.moveTo(x, y - u * (30 - k * 7)); c.lineTo(x + u * 3, y - u * (25 - k * 7)); c.lineTo(x - u * 3, y - u * (25 - k * 7)); c.fillStyle = '#fff'; c.fill(); } } }
      if (ty === 'jungle') { for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * .6; c.fillStyle = k % 2 ? '#2f8a4a' : '#43a65c'; c.beginPath(); c.ellipse(x + Math.cos(a) * u * 6 * dir, y - u * 12 + Math.sin(a) * u * 6, u * 9, u * 3, a, 0, 7); c.fill(); } }
      if (ty === 'cactus') { c.fillStyle = '#5bb36a'; line(u * .5); const r = (xx, yy, w, h) => { c.beginPath(); c.roundRect(xx, yy, w, h, w / 2); c.fill(); c.stroke(); };
        r(x - u * 2, y - u * 16, u * 4, u * 16); r(x + dir * u * 2 - (dir < 0 ? u * 3 : 0), y - u * 11, u * 3, u * 6); r(x + dir * u * 4 - u * 1.5, y - u * 15, u * 3, u * 6); }
      if (ty === 'dead') { line(u * 1.6, '#4a3d63'); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - u * 16); c.moveTo(x, y - u * 10); c.lineTo(x + dir * u * 5, y - u * 16); c.moveTo(x, y - u * 13); c.lineTo(x - dir * u * 4, y - u * 19); c.stroke(); }
      c.restore();
    });
  }

  /* ---------- weather ---------- */
  function weather(kind, t, dt) {
    if (!kind) return;
    if (partKind !== kind) { partKind = kind; parts = []; }
    const max = { snow: 60, blizzard: 140, rain: 120, sand: 110, leaves: 14, petals: 16, sparks: 24, stars: 0, swirl: 18, fireflies: 20 }[kind] || 0;
    while (parts.length < max) parts.push({ x: rnd(0, W), y: rnd(-H, H), v: rnd(.6, 1.4), r: rnd(0, 6.28), k: parts.length });
    c.save();
    parts.forEach(q => {
      if (kind === 'snow') { q.y += dt * u * 6 * q.v; q.x += Math.sin(t + q.k) * dt * u * 2; blob(q.x, q.y, u * .5 * q.v, u * .5 * q.v, '#fff'); }
      if (kind === 'blizzard') { q.y += dt * u * 12 * q.v; q.x -= dt * u * 30 * q.v; c.globalAlpha = .85; blob(q.x, q.y, u * .45 * q.v, u * .45 * q.v, '#fff'); }
      if (kind === 'rain') { q.y += dt * u * 70 * q.v; q.x -= dt * u * 10; line(u * .25, 'rgba(220,235,255,.75)'); c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + u * .5, q.y - u * 3); c.stroke(); }
      if (kind === 'sand') { q.x += dt * u * 40 * q.v; q.y += Math.sin(t * 2 + q.k) * dt * u * 3; c.globalAlpha = .6; blob(q.x, q.y, u * .35, u * .25, '#c98a3a'); }
      if (kind === 'leaves' || kind === 'petals') { q.y += dt * u * 4 * q.v; q.x += Math.sin(t * .8 + q.k) * dt * u * 6; q.r += dt;
        c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = kind === 'leaves' ? (q.k % 2 ? '#6fcf5a' : '#f0b03f') : (q.k % 2 ? '#ffb3d1' : '#fff'); c.beginPath(); c.ellipse(0, 0, u * .9, u * .45, 0, 0, 7); c.fill(); c.restore(); }
      if (kind === 'sparks' || kind === 'fireflies') { q.y -= dt * u * 2 * q.v; q.x += Math.sin(t + q.k) * dt * u * 3; c.globalAlpha = .5 + .5 * Math.sin(t * 4 + q.k); blob(q.x, q.y, u * .45, u * .45, kind === 'sparks' ? '#9ff3ff' : '#fff59a'); }
      if (kind === 'swirl') { q.r += dt * .6; const x = W * .72 + Math.cos(q.r + q.k) * u * (22 + q.k % 5 * 5), y = H * .3 + Math.sin(q.r * 1.3 + q.k) * u * 10; c.globalAlpha = .55; digit(String(q.k % 9 + 1), x, y, u * 3.4, DIG[q.k % DIG.length], q.r * 2); }
      c.globalAlpha = 1;
      if (q.y > H + 10) { q.y = -10; q.x = rnd(0, W); } if (q.y < -H - 10) q.y = H; if (q.x < -20) q.x = W + 10; if (q.x > W + 20) q.x = -10;
    });
    c.restore();
  }

  /* ---------- the cat and the friends ---------- */
  function cat(x, y, h, o) {
    o = o || {};
    if (!catImg) { blob(x, y - h * .45, h * .35, h * .45, catGirl ? '#fff6ea' : '#ffa552', u * .6); return; }
    const w = h * catImg.width / catImg.height;
    c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); if (o.rot) c.rotate(o.rot);
    c.scale(1 + (o.sq || 0), 1 - (o.sq || 0));
    c.globalAlpha = o.a == null ? 1 : o.a;
    c.drawImage(catImg, -w / 2, -h, w, h); c.restore();
  }
  function shadow(x, y, r) { c.save(); c.globalAlpha = .18; blob(x, y, r, r * .25, '#000'); c.restore(); }
  function hedgehog(x, y, s, t, k) {
    c.save(); c.translate(x, y); c.scale(s * u, s * u); line(.7);
    c.fillStyle = '#6b4430'; c.beginPath();
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.05 + i * .09), r = i % 2 ? 7.5 : 10.5; c.lineTo(-1 + Math.cos(a) * r * 1.05, -5 + Math.sin(a) * r * .95); }
    c.lineTo(4, -1); c.closePath(); c.fill(); c.stroke();
    blob(0, -4.5, 8, 5.2, '#a8714c', .7);
    blob(6.5, -5, 4.2, 3.8, '#f3d2a6', .7); blob(10.6, -4.6, 1.2, 1.1, '#2b2340'); blob(7.6, -6.4, .9, 1.1, '#2b2340');
    blob(5.4, -3.4, 1.2, .7, '#ff9fbe'); blob(-4, -.2, 1.8, 1, '#5a3a28'); blob(3, -.2, 1.8, 1, '#5a3a28');
    if (k === 'wave') { c.save(); c.translate(7, -9); c.rotate(-.6 + Math.sin(t * 8) * .4); blob(0, -2.5, 1.2, 2.8, '#f3d2a6', .6); c.restore(); }
    c.restore();
  }
  function bird(x, y, s, t) {
    c.save(); c.translate(x, y - (14 + Math.sin(t * 3) * 2) * s * u); c.scale(s * u, s * u); line(.6);
    c.fillStyle = '#4dabf7'; c.beginPath(); c.moveTo(-4, 0); c.lineTo(-8, -2); c.lineTo(-8, 2); c.closePath(); c.fill(); c.stroke();
    blob(0, 0, 4.5, 4, '#ffd23f', .6); blob(1, 1.4, 2.8, 2.2, '#fff3c0');
    c.save(); c.scale(1, .3 + .7 * Math.abs(Math.sin(t * 12))); blob(-1, -3, 3.2, 2.2, '#4dabf7', .6); c.restore();
    c.fillStyle = '#ff8a00'; c.beginPath(); c.moveTo(4, -.6); c.lineTo(6.6, .2); c.lineTo(4, 1); c.closePath(); c.fill(); c.stroke();
    blob(2.2, -1.2, .7, .8, '#2b2340'); c.restore();
  }
  function turtle(x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s * u, s * u); line(.7);
    blob(-6, -1, 2, 1.4, '#9fd47e', .6); blob(5, -1, 2, 1.4, '#9fd47e', .6);
    const hy = -4 + Math.sin(t * 1.5) * .5; blob(10, hy, 3.2, 2.8, '#9fd47e', .7);
    blob(11, hy - .8, .7, .8, '#2b2340'); line(.4); c.beginPath(); c.arc(11, hy - .8, 1.3, 0, 7); c.stroke(); c.beginPath(); c.arc(8.6, hy - .8, 1.2, 0, 7); c.stroke();
    line(.7); c.beginPath(); c.ellipse(0, -1, 9, 7.5, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#4fae6a'; c.fill(); c.stroke();
    c.fillStyle = '#7fcf8a'; [[-4, -3.5], [0, -5.5], [4, -3.5]].forEach(([a, b2]) => { c.beginPath(); for (let i = 0; i < 6; i++) { const ang = i * Math.PI / 3; c.lineTo(a + Math.cos(ang) * 2.1, b2 + Math.sin(ang) * 1.8); } c.closePath(); c.fill(); });
    c.restore();
  }
  function robot(x, y, s, t) {
    c.save(); c.translate(x, y - Math.abs(Math.sin(t * 4)) * .6 * s * u); c.scale(s * u, s * u); line(.7);
    c.fillStyle = '#7d86b8'; c.beginPath(); c.roundRect(-5, -2.4, 10, 2.6, 1.3); c.fill(); c.stroke();
    c.fillStyle = '#c9d6ee'; c.beginPath(); c.roundRect(-4, -10, 8, 8, 2); c.fill(); c.stroke();
    c.fillStyle = '#e3ebfb'; c.beginPath(); c.roundRect(-5.5, -19, 11, 9, 3); c.fill(); c.stroke();
    c.fillStyle = '#2b2f55'; c.beginPath(); c.roundRect(-4, -17.5, 8, 6, 2); c.fill();
    const bl = Math.sin(t * 3) > .95 ? .2 : 1; c.fillStyle = '#5ff3ff'; c.beginPath(); c.ellipse(-1.8, -14.5, .9, 1.2 * bl, 0, 0, 7); c.ellipse(1.8, -14.5, .9, 1.2 * bl, 0, 0, 7); c.fill();
    line(.5); c.beginPath(); c.moveTo(0, -19); c.lineTo(0, -21.5); c.stroke(); blob(0, -22.3, 1, 1, Math.sin(t * 5) > 0 ? '#ff5c8a' : '#ffd23f', .5);
    c.save(); c.translate(-4.5, -8); c.rotate(.3 + Math.sin(t * 2) * .2); c.fillStyle = '#c9d6ee'; c.beginPath(); c.roundRect(-1, 0, 2, 5, 1); c.fill(); c.stroke(); c.restore();
    c.save(); c.translate(4.5, -8); c.rotate(-.3 - Math.sin(t * 2) * .2); c.fillStyle = '#c9d6ee'; c.beginPath(); c.roundRect(-1, 0, 2, 5, 1); c.fill(); c.stroke(); c.restore();
    c.restore();
  }
  const FR = { h: hedgehog, b: bird, t: turtle, r: robot };
  /* friends stand in a little crowd behind the cat */
  function team(f, cx, t, o) {
    o = o || {};
    [...f].forEach((k, i) => {
      const x = cx - u * (13 + i * 11) * (o.dir || 1), j = o.jump ? Math.abs(Math.sin(t * 6 + i)) * u * 3 : 0;
      if (k !== 'b') shadow(x, GY + u * .5, u * 5);
      FR[k](x, GY - j, k === 'r' ? .95 : 1, t + i, o.wave && i === 0 ? 'wave' : '');
    });
  }

  /* ---------- props: things that block the way ---------- */
  function obstacle(kind, x, r, t, b) {
    c.save(); const y = GY;
    if (kind === 'water') {
      blob(x, y + u * 3, u * 16, u * 3.6, b.water ? '#3fb1e8' : '#4dc3f0', u * .6);
      for (let i = 0; i < 5; i++) { const q = sm(i * .16, i * .16 + .2, r); if (q <= 0) continue; const sx = x - u * 12 + i * u * 6;
        c.globalAlpha = q; blob(sx, y + u * 2.4 - (1 - q) * u * 4, u * 2.6, u * 1.4, '#c9c3d6', u * .5); digit(String(i + 1), sx, y + u * 2.1 - (1 - q) * u * 4, u * 2.2, DIG[i]); c.globalAlpha = 1; }
    }
    if (kind === 'log') { c.translate(x + r * u * 30, 0); c.globalAlpha = 1 - sm(.6, 1, r);
      c.fillStyle = '#a8693f'; line(u * .6); c.beginPath(); c.roundRect(-u * 12, y - u * 6, u * 24, u * 6, u * 3); c.fill(); c.stroke(); blob(u * 12, y - u * 3, u * 2, u * 3, '#e3b07a', u * .5); }
    if (kind === 'rock' || kind === 'dune') { const s = 1 - .7 * sm(0, 1, r);
      c.translate(x + r * u * 20, 0); c.rotate(r * 2); blob(0, y - u * 7 * s, u * 11 * s, u * 8 * s, kind === 'dune' ? '#e3ad62' : '#9a98b0', u * .6);
      blob(-u * 3 * s, y - u * 10 * s, u * 3 * s, u * 2 * s, 'rgba(255,255,255,.35)'); }
    if (kind === 'ice') { const h = u * 30 * (1 - sm(0, 1, r));
      c.fillStyle = '#bfe6ff'; line(u * .6); c.beginPath(); c.roundRect(x - u * 8, y - h, u * 16, h + 1, u * 2); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(x - u * 4, y - h + u * 3); c.lineTo(x - u * 1, y - h * .6); c.lineTo(x - u * 3, y - h * .3); c.stroke();
      for (let i = 0; i < 4; i++) { const dy = ((t * 30 + i * 13) % 20) * u * .3; blob(x - u * 6 + i * u * 4, y - h + dy, u * .5, u * .8, '#8fd0ff'); } }
    if (kind === 'gate') { const op = sm(0, 1, r) * u * 9, col = b === BI.city ? '#9aa6c8' : b === BI.muddle ? '#6a5a92' : b === BI.desert ? '#d9a35e' : '#9ca38a';
      c.fillStyle = '#3a2a55'; c.fillRect(x - u * 9, y - u * 26, u * 18, u * 26);
      glow(x, y - u * 12, u * 14, 'rgba(255,240,170,' + .9 * sm(0, 1, r) + ')');
      line(u * .6); c.fillStyle = col; c.fillRect(x - u * 9 - op, y - u * 26, u * 9, u * 26); c.strokeRect(x - u * 9 - op, y - u * 26, u * 9, u * 26);
      c.fillRect(x + op, y - u * 26, u * 9, u * 26); c.strokeRect(x + op, y - u * 26, u * 9, u * 26);
      c.fillStyle = col; c.fillRect(x - u * 12, y - u * 30, u * 24, u * 4); c.strokeRect(x - u * 12, y - u * 30, u * 24, u * 4);
      if (r < .5) [3, 7, 1].forEach((n, i) => digit(String(n), x - u * 4 + i * u * 4, y - u * 15, u * 3, DIG[i])); }
    if (kind === 'tornado') { const s = 1 - .85 * sm(0, 1, r);
      for (let i = 0; i < 9; i++) { const k = i / 8, w = u * (3 + 13 * k) * s, yy = y - u * 34 * s * k, ox = Math.sin(t * 4 + i * .8) * u * 2 * s;
        c.globalAlpha = .75; c.beginPath(); c.ellipse(x + ox, yy, w, w * .28, 0, 0, 7); c.fillStyle = i % 2 ? '#a9b2c8' : '#c3cada'; c.fill(); line(u * .4, '#6d7690'); c.stroke(); }
      c.globalAlpha = 1; }
    if (kind === 'vines') { const q = sm(0, 1, r);
      for (let i = 0; i < 6; i++) { const x0 = x - u * 12 + i * u * 4.8; line(u * 1.2, '#2f8a4a'); c.beginPath(); c.moveTo(x0, -10);
        for (let k = 1; k <= 8; k++) c.lineTo(x0 + (1 - q) * Math.sin(k * 1.3 + i * 2 + t) * u * 5, lerp(GY * .1, GY - u * 2, k / 8) - q * (k / 8) * GY * .55); c.stroke();
        blob(x0, lerp(GY - u * 2, GY * .45, q), u * 1.6, u * 1, '#5cbf5a'); } }
    if (kind === 'order') { for (let i = 0; i < 5; i++) { const q = sm(.1 + i * .05, .6 + i * .05, r),
        mx = x + Math.sin(i * 7.3) * u * 12, my = y - u * (14 + Math.cos(i * 4.1) * 7), ox = x - u * 12 + i * u * 6, oy = y - u * 12;
        digit(String(i + 1), lerp(mx, ox, q), lerp(my, oy, q) + (q < 1 ? Math.sin(t * 3 + i) * u : 0), u * 4.4, DIG[i], (1 - q) * Math.sin(i * 3) * .9); }
      if (r > .7) sparkles(x, y - u * 12, u * 16, t, 5); }
    c.restore();
  }
  /* ---------- things to find ---------- */
  function item(kind, x, y, t, s) {
    c.save(); c.translate(x, y); c.scale(s || 1, s || 1); line(u * .5);
    glow(0, 0, u * 11, 'rgba(255,248,190,.9)', .8 + .2 * Math.sin(t * 4));
    if (kind === 'crystal' || kind === 'crystals') {
      const one = (dx, col) => { c.beginPath(); c.moveTo(dx, -u * 6); c.lineTo(dx + u * 3.5, -u * 1.5); c.lineTo(dx, u * 5); c.lineTo(dx - u * 3.5, -u * 1.5); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); c.beginPath(); c.moveTo(dx, -u * 6); c.lineTo(dx, u * 5); c.moveTo(dx - u * 3.5, -u * 1.5); c.lineTo(dx + u * 3.5, -u * 1.5); c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke(); line(u * .5); };
      if (kind === 'crystals') ['#ff8ad8', '#8ad8ff', '#a8ff9a', '#ffe28a', '#c29aff'].forEach((col, i) => one((i - 2) * u * 6.5, col)); else one(0, '#7fe3ff');
    }
    if (kind === 'book') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-u * 6, u * 3); c.lineTo(-u * 6, -u * 3); c.quadraticCurveTo(-u * 3, -u * 4.5, 0, -u * 3); c.quadraticCurveTo(u * 3, -u * 4.5, u * 6, -u * 3); c.lineTo(u * 6, u * 3); c.quadraticCurveTo(u * 3, u * 1.5, 0, u * 3); c.quadraticCurveTo(-u * 3, u * 1.5, -u * 6, u * 3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -u * 3); c.lineTo(0, u * 3); c.stroke(); }
    if (kind === 'abacus') { c.strokeRect(-u * 6, -u * 5, u * 12, u * 10); c.fillStyle = '#a8693f'; c.fillRect(-u * 6, -u * 5, u * 12, u * 1.2); c.fillRect(-u * 6, u * 3.8, u * 12, u * 1.2);
      for (let r = 0; r < 3; r++) { c.beginPath(); c.moveTo(-u * 6, -u * 2 + r * u * 2.4); c.lineTo(u * 6, -u * 2 + r * u * 2.4); c.stroke(); for (let k = 0; k < 4; k++) blob(-u * 4 + k * u * 1.6 + (k > 1 ? u * 3 : 0), -u * 2 + r * u * 2.4, u * .8, u * .8, DIG[r + k]); } }
    if (kind === 'scroll') { c.fillStyle = '#ffe9b8'; c.fillRect(-u * 5, -u * 4, u * 10, u * 8); c.strokeRect(-u * 5, -u * 4, u * 10, u * 8); blob(-u * 5, 0, u * 1.2, u * 4.4, '#d9a35e', u * .5); blob(u * 5, 0, u * 1.2, u * 4.4, '#d9a35e', u * .5);
      line(u * .3, '#a07a4a'); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-u * 3, -u * 2 + i * u * 2); c.lineTo(u * 3, -u * 2 + i * u * 2); c.stroke(); } }
    if (kind === 'bottle') { c.rotate(-.5); c.fillStyle = 'rgba(160,230,200,.85)'; c.beginPath(); c.roundRect(-u * 3, -u * 3, u * 8, u * 6, u * 2.5); c.fill(); c.stroke(); c.fillStyle = '#a8693f'; c.fillRect(-u * 6, -u * 1.2, u * 3, u * 2.4); c.fillStyle = '#fff6d6'; c.fillRect(-u * 1, -u * 1.5, u * 4, u * 3); }
    if (kind === 'tablet') { c.fillStyle = '#b8b2a0'; c.beginPath(); c.roundRect(-u * 5, -u * 6, u * 10, u * 12, u * 2); c.fill(); c.stroke(); line(u * .35, '#6d6655'); for (let i = 0; i < 3; i++) { c.beginPath(); for (let k = 0; k <= i; k++) c.rect(-u * 3 + k * u * 2, -u * 3.5 + i * u * 3, u * .6, u * 1.6); c.stroke(); } }
    if (kind === 'chip') { c.fillStyle = '#2b2f55'; c.fillRect(-u * 5, -u * 4, u * 10, u * 8); c.strokeRect(-u * 5, -u * 4, u * 10, u * 8); c.fillStyle = '#5ff3ff'; c.font = `900 ${u * 3}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1+2', 0, 0);
      line(u * .4, '#ffd23f'); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-u * 3.5 + i * u * 2.3, -u * 4); c.lineTo(-u * 3.5 + i * u * 2.3, -u * 6); c.moveTo(-u * 3.5 + i * u * 2.3, u * 4); c.lineTo(-u * 3.5 + i * u * 2.3, u * 6); c.stroke(); } }
    if (kind === 'panel') { c.rotate(-.25); c.fillStyle = '#2f5fbf'; c.fillRect(-u * 7, -u * 4, u * 14, u * 8); c.strokeRect(-u * 7, -u * 4, u * 14, u * 8); line(u * .3, '#9fc2ff'); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-u * 7 + i * u * 3.5, -u * 4); c.lineTo(-u * 7 + i * u * 3.5, u * 4); c.stroke(); } c.beginPath(); c.moveTo(-u * 7, 0); c.lineTo(u * 7, 0); c.stroke(); }
    if (kind === 'star') { c.rotate(Math.sin(t) * .15); star(0, 0, u * 7, '#ffe066', u * .6); blob(-u * 1.6, -u * .6, u * .8, u * 1, '#2b2340'); blob(u * 1.6, -u * .6, u * .8, u * 1, '#2b2340'); c.beginPath(); c.arc(0, u * .6, u * 1.4, .2, Math.PI - .2); line(u * .4); c.stroke(); }
    c.restore();
  }
  function muddle(x, y, s, t, mood) {
    c.save(); c.translate(x + Math.sin(t * 1.3) * u * 2, y + Math.sin(t * 2) * u); c.scale(s, s);
    const puffs = [[-14, 2, 10], [-5, -6, 12], [7, -5, 11], [15, 3, 9], [0, 5, 12]];
    puffs.forEach(([a, b2, r]) => blob(a * u, b2 * u, r * u, r * u * .9, '#3a2a55'));
    puffs.forEach(([a, b2, r]) => blob(a * u, b2 * u, (r - .8) * u, (r - .8) * u * .9, '#8c84a8'));
    blob(-6 * u, -9 * u, 5 * u, 3 * u, 'rgba(255,255,255,.2)');
    if (mood !== 'gone') {
      blob(-5 * u, -1 * u, 3.2 * u, 3.6 * u, '#fff', u * .5); blob(5 * u, -1 * u, 3.2 * u, 3.6 * u, '#fff', u * .5);
      const lx = Math.sin(t * 2) * u; blob(-5 * u + lx, 0, 1.5 * u, 1.8 * u, '#2b2340'); blob(5 * u + lx, 0, 1.5 * u, 1.8 * u, '#2b2340');
      line(u * .8); c.beginPath(); c.moveTo(-9 * u, -6 * u); c.lineTo(-2 * u, -4 * u); c.moveTo(9 * u, -6 * u); c.lineTo(2 * u, -4 * u); c.stroke();
      c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(-5 * u + i * 1.25 * u, 6 * u + (i % 2 ? -1 : 1) * u * .8); c.stroke();
    }
    c.restore();
  }
  function bolt(x, y, t) { if (Math.sin(t * 1.7) < .985) return false; c.save(); line(u * .8, '#3a2a55'); c.fillStyle = '#ffe066'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - u * 3, y + u * 9); c.lineTo(x + u, y + u * 9); c.lineTo(x - u * 2, y + u * 18); c.lineTo(x + u * 5, y + u * 6); c.lineTo(x + u, y + u * 6); c.lineTo(x + u * 3, y); c.closePath(); c.fill(); c.stroke(); c.restore(); return true; }
  /* digits of knowledge flying from the cat to what it solves */
  function beam(x1, y1, x2, y2, q, n) {
    for (let k = 0; k < (n || 6); k++) { const s = clamp(q * 1.6 - k * .12, 0, 1); if (s <= 0 || s >= 1) continue;
      const x = lerp(x1, x2, s), y = lerp(y1, y2, s) - Math.sin(s * Math.PI) * u * 10;
      glow(x, y, u * 4, 'rgba(255,250,200,.9)'); digit(String(k % 9 + 1), x, y, u * 3.6, DIG[k % DIG.length], s * 6); }
  }
  function house(x, y, t, inWin) {
    c.save(); line(u * .7);
    c.fillStyle = '#ffb27a'; c.fillRect(x - u * 15, y - u * 22, u * 30, u * 22); c.strokeRect(x - u * 15, y - u * 22, u * 30, u * 22);
    c.fillStyle = '#e85d5d'; c.beginPath(); c.moveTo(x - u * 19, y - u * 21); c.lineTo(x, y - u * 36); c.lineTo(x + u * 19, y - u * 21); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffe9a8'; c.beginPath(); c.roundRect(x - u * 8, y - u * 19, u * 16, u * 13, [u * 8, u * 8, 0, 0]); c.fill(); c.stroke();
    if (inWin) { c.save(); c.beginPath(); c.roundRect(x - u * 8, y - u * 19, u * 16, u * 13, [u * 8, u * 8, 0, 0]); c.clip(); cat(x, y - u * 1 + Math.sin(t * 2) * u * .5, u * 20, {}); c.restore(); line(u * .7); c.beginPath(); c.roundRect(x - u * 8, y - u * 19, u * 16, u * 13, [u * 8, u * 8, 0, 0]); c.stroke(); }
    c.fillStyle = '#a8693f'; c.fillRect(x - u * 10, y - u * 7, u * 20, u * 2.4); c.strokeRect(x - u * 10, y - u * 7, u * 20, u * 2.4);
    c.restore();
  }


  /* ---------- the story's pictures ----------
     A picture is a line of words: a place, then who is there, then things and moods, e.g.
       "village dusk cat mom push 🥧" or "oak cat hold crystal:nature cloud:happy".
     Emoji stand for animals and things; "🦉@.8,.3*1.4" puts one at 80% across, 30% down, 1.4 times bigger. */
  const EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  BI.sky = { sky: ['#7fc9ff', '#c9ecff', '#f4fbff'], g: null, sun: 1 };
  const PL = {
    village: { b: 'home', lm: 'village' }, house: { b: 'home', lm: 'house' }, tower: { b: 'home', lm: 'tower' }, room: { in: 'room' },
    field: { b: 'meadow' }, stream: { b: 'meadow', lm: 'stream' }, mill: { b: 'meadow', lm: 'mill' }, millin: { in: 'mill' },
    forest: { b: 'forest' }, oak: { b: 'forest', lm: 'oak' }, mountain: { b: 'snow' }, snow: { b: 'snow' }, blizzard: { b: 'blizzard' },
    cave: { in: 'cave' }, icecave: { in: 'ice' }, peak: { b: 'snow', lm: 'peak' }, cliff: { b: 'snow', lm: 'cliff' },
    beach: { b: 'beach' }, sea: { b: 'sea' }, seastorm: { b: 'seastorm' }, island: { b: 'island' }, reef: { in: 'reef' },
    rainland: { b: 'rain' }, river: { b: 'rain', lm: 'stream' }, jungle: { b: 'jungle' }, temple: { b: 'ruins' }, templein: { in: 'temple' },
    waterfall: { b: 'jungle', lm: 'waterfall' }, desert: { b: 'desert' }, sandstorm: { b: 'sandstorm' }, oasis: { b: 'desert', lm: 'oasis' },
    pyramid: { b: 'desert', lm: 'pyramid' }, pyrin: { in: 'pyramid' }, city: { b: 'city' }, clocktower: { in: 'clock' }, lab: { in: 'lab' },
    roof: { b: 'city', lm: 'rocket' }, space: { b: 'space' }, castle: { b: 'muddle', lm: 'castle' }, castlein: { in: 'castle' }, sky: { b: 'sky' }
  };
  const WX = { rain: 1, snow: 1, blizzard: 1, sand: 1, fireflies: 1, leaves: 1, petals: 1, sparks: 1, swirl: 1 };
  const ACT = { cat: 1, mom: 1, dad: 1, gran: 1, push: 1, h: 1, hs: 1, b: 1, t: 1, r: 1 };
  /* emoji that live in the air unless told otherwise */
  const FLY = new Set([...'🦉🐦🦋⭐🌟☀🌙🐝🕊🎈🪁🌈💫✨🦅🐞🌠🛸🪐🎆💡🔔🎵🎶💧❄🍃🍂']);
  const KIND = { nature: ['#7be36e', '#3f9e4a'], seasons: ['#ffffff', '#9ee37d', '#ffd23f', '#ff9a3c'], animals: ['#5cb8ff', '#2f7fd0'],
    colors: ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'], sound: ['#e8edf7', '#9aa6c0'], shapes: ['#ffb14d', '#e07b1a'],
    time: ['#ffd23f', '#d9a300'], numbers: ['#ffffff', '#c9d3ea'], friend: ['#ff8fb1', '#ff4f86'] };
  const ORDER = ['nature', 'seasons', 'animals', 'colors', 'sound', 'shapes', 'time', 'numbers', 'friend'];
  const FOUND = [19, 28, 39, 49, 59, 69, 78, 89, 97];
  /* how light the cloud is on a day of the story: grey at first, white at the end */
  const CL = [[8, .04], [17, .08], [19, .12], [25, .15], [28, .22], [38, .25], [39, .32], [47, .35], [49, .44], [58, .48], [59, .54], [69, .62], [78, .7], [89, .76], [93, .82], [94, .87], [95, .92], [96, .95], [97, 1]];
  const cloudL = d => CL.reduce((a, [k, v]) => d >= k ? v : a, 0);

  let FRAMES = null, fam = {}, scene = null, sceneAt = 0, snap = null, snapAt = -9;
  const now = () => performance.now() / 1000;
  function setFamily(m) { for (const k in m) { if (!m[k]) continue; const im = new Image(); im.onload = () => { fam[k] = trim(im); }; im.src = m[k]; } }
  function loadFrames() { if (FRAMES) return Promise.resolve(FRAMES); return fetch('tale/frames.json').then(r => r.ok ? r.json() : null).then(j => { if (j) { FRAMES = j; if (!scene) idle(); } return FRAMES; }).catch(() => null); }

  function parse(spec, d) {
    const S = { d, place: 'village', P: PL.village, mods: new Set(), acts: [], emo: [], props: [] };
    String(spec || '').trim().split(/\s+/).forEach((w, i) => {
      if (!w) return;
      const m = /^(.*?)(?:@([\d.]+)(?:,([\d.]+))?)?(?:\*([\d.]+))?$/u.exec(w), k = m[1], at = m[2] ? [+m[2], m[3] ? +m[3] : null] : null, sc = m[4] ? +m[4] : 1;
      if (i === 0 && PL[k]) { S.place = k; S.P = PL[k]; return; }
      const base = k.split(':')[0];
      if (ACT[k]) S.acts.push({ k, at, sc });
      else if (base === 'cloud' || base === 'crystal' || base === 'crystals' || base === 'mapwin' || base === 'fire' || base === 'raft' || base === 'rocket' || base === 'tornado'
        || base === 'ice' || base === 'log' || base === 'gate' || base === 'vines' || base === 'stones' || base === 'digits' || base === 'house' || base === 'tower' || base === 'sled')
        S.props.push({ k: base, v: k.split(':')[1] || '', at, sc });
      else if (/^[a-z]+$/.test(k)) S.mods.add(k);
      else S.emo.push({ ch: k, at, sc });
    });
    return S;
  }

  /* ---------- places ---------- */
  function smallHouse(x, s, roof, wall) {
    const y = GY + u; c.save(); line(u * .5);
    c.fillStyle = wall || '#ffd9a8'; c.fillRect(x - u * 7 * s, y - u * 10 * s, u * 14 * s, u * 10 * s); c.strokeRect(x - u * 7 * s, y - u * 10 * s, u * 14 * s, u * 10 * s);
    c.fillStyle = roof || '#e85d5d'; c.beginPath(); c.moveTo(x - u * 9 * s, y - u * 9.5 * s); c.lineTo(x, y - u * 17 * s); c.lineTo(x + u * 9 * s, y - u * 9.5 * s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffe9a8'; c.fillRect(x - u * 2.5 * s, y - u * 7 * s, u * 5 * s, u * 4 * s); c.strokeRect(x - u * 2.5 * s, y - u * 7 * s, u * 5 * s, u * 4 * s);
    c.restore();
  }
  function lamp(x, y, s, on, t) {
    if (on) glow(x, y, u * 26 * s, 'rgba(255,214,110,.95)', .8 + .15 * Math.sin(t * 2));
    c.save(); line(u * .6);
    c.fillStyle = '#8a6a3c'; c.fillRect(x - u * 4 * s, y + u * 3 * s, u * 8 * s, u * 2 * s); c.strokeRect(x - u * 4 * s, y + u * 3 * s, u * 8 * s, u * 2 * s);
    c.beginPath(); c.ellipse(x, y, u * 4 * s, u * 4.6 * s, 0, 0, 7); c.fillStyle = on ? '#ffe680' : '#8f8aa3'; c.fill(); c.stroke();
    if (on) { blob(x - u * 1.2 * s, y - u * 1.5 * s, u * 1.2 * s, u * 1.6 * s, 'rgba(255,255,255,.8)'); sparkles(x, y, u * 9 * s, t, 5); }
    c.beginPath(); c.moveTo(x - u * 3 * s, y - u * 4 * s); c.lineTo(x, y - u * 7 * s); c.lineTo(x + u * 3 * s, y - u * 4 * s); c.fillStyle = '#8a6a3c'; c.fill(); c.stroke();
    c.restore();
  }
  function towerAt(x, s, on, t) {
    const top = GY - u * 46 * s; c.save(); line(u * .6);
    c.fillStyle = '#c9b8e6'; c.beginPath(); c.moveTo(x - u * 7 * s, GY + u); c.lineTo(x - u * 5 * s, top); c.lineTo(x + u * 5 * s, top); c.lineTo(x + u * 7 * s, GY + u); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(58,42,85,.25)'; for (let i = 1; i < 6; i++) { const yy = GY - i * u * 8 * s; c.beginPath(); c.moveTo(x - u * 6 * s, yy); c.lineTo(x + u * 6 * s, yy); c.stroke(); }
    line(u * .6); c.fillStyle = '#ffe9a8'; c.beginPath(); c.roundRect(x - u * 1.8 * s, GY - u * 24 * s, u * 3.6 * s, u * 6 * s, [u * 1.8 * s, u * 1.8 * s, 0, 0]); c.fill(); c.stroke();
    c.fillStyle = '#a593cc'; c.fillRect(x - u * 7 * s, top - u * 2 * s, u * 14 * s, u * 2.5 * s); c.strokeRect(x - u * 7 * s, top - u * 2 * s, u * 14 * s, u * 2.5 * s);
    c.restore(); lamp(x, top - u * 7 * s, s, on, t);
  }
  function mill(x, t, s) {
    c.save(); line(u * .6); s = s || 1;
    c.fillStyle = '#e9d2a8'; c.beginPath(); c.moveTo(x - u * 9 * s, GY + u); c.lineTo(x - u * 6 * s, GY - u * 30 * s); c.lineTo(x + u * 6 * s, GY - u * 30 * s); c.lineTo(x + u * 9 * s, GY + u); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#b5653d'; c.beginPath(); c.moveTo(x - u * 8 * s, GY - u * 29 * s); c.lineTo(x, GY - u * 38 * s); c.lineTo(x + u * 8 * s, GY - u * 29 * s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#8a5a3c'; c.fillRect(x - u * 2.5 * s, GY - u * 7 * s, u * 5 * s, u * 8 * s);
    c.translate(x, GY - u * 30 * s); c.rotate(t * .8);
    for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = '#fff6e0'; c.fillRect(-u * 1.6 * s, -u * 22 * s, u * 3.2 * s, u * 18 * s); c.strokeRect(-u * 1.6 * s, -u * 22 * s, u * 3.2 * s, u * 18 * s); }
    blob(0, 0, u * 1.6 * s, u * 1.6 * s, '#8a5a3c', u * .5); c.restore();
  }
  function oak(x, t, glowing) {
    c.save(); line(u * .7);
    c.fillStyle = '#8a5a3c'; c.beginPath(); c.moveTo(x - u * 9, GY + u); c.quadraticCurveTo(x - u * 5, GY - u * 18, x - u * 6, GY - u * 32); c.lineTo(x + u * 6, GY - u * 32); c.quadraticCurveTo(x + u * 5, GY - u * 18, x + u * 9, GY + u); c.closePath(); c.fill(); c.stroke();
    [[-14, -40, 14], [0, -48, 17], [14, -40, 14], [-6, -33, 12], [8, -32, 12]].forEach(([dx, dy, r]) => blob(x + dx * u, GY + dy * u, r * u, r * u * .8, '#4caf50', u * .6));
    [[-8, -46, 5], [6, -50, 6]].forEach(([dx, dy, r]) => blob(x + dx * u, GY + dy * u, r * u, r * u * .7, '#74cf6a'));
    blob(x, GY - u * 16, u * 3, u * 4.2, '#3a2a35', u * .5);
    if (glowing) { glow(x, GY - u * 16, u * 10, 'rgba(140,255,150,.9)'); }
    blob(x - u * 4, GY + u * .5, u * 3, u * 1.5, '#5a3a28');
    c.restore();
  }
  function stream() {
    c.save(); c.fillStyle = '#4dc3f0'; c.beginPath(); c.moveTo(0, GY + u * 5); for (let x = 0; x <= W + 10; x += 20) c.lineTo(x, GY + u * 5 + Math.sin(x / 60) * u); for (let x = W; x >= 0; x -= 20) c.lineTo(x, GY + u * 12 + Math.sin(x / 70) * u); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = u * .4; for (let i = 0; i < 10; i++) { const x = (i * 97 % 100) / 100 * W, y = GY + u * (7 + i % 3 * 1.5); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + u * 2, y - u * .6, x + u * 4, y); c.stroke(); }
    c.restore();
  }
  function peak() {
    c.save(); c.fillStyle = '#e8efff'; line(u * .6); c.beginPath(); c.moveTo(W * .3, GY + u); c.lineTo(W * .68, GY - u * 52); c.lineTo(W * 1.1, GY + u); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c6d5f4'; c.beginPath(); c.moveTo(W * .68, GY - u * 52); c.lineTo(W * 1.1, GY + u); c.lineTo(W * .78, GY + u); c.closePath(); c.fill(); c.restore();
  }
  function cliff() {
    c.save(); c.fillStyle = '#26214a'; c.beginPath(); c.moveTo(W * .42, GY - u); c.lineTo(W * .45, H); c.lineTo(W * .58, H); c.lineTo(W * .6, GY - u); c.closePath(); c.fill(); c.restore();
  }
  function castleBig() {
    c.save(); c.fillStyle = '#5d4f7e'; line(u * .6); const x = W * .68;
    c.fillRect(x - u * 20, GY - u * 26, u * 40, u * 27); for (const dx of [-20, 0, 20]) { const h = dx ? 38 : 52; c.fillRect(x + dx * u - u * 5, GY - u * h, u * 10, u * h); c.beginPath(); c.moveTo(x + dx * u - u * 6.5, GY - u * h); c.lineTo(x + dx * u, GY - u * (h + 10)); c.lineTo(x + dx * u + u * 6.5, GY - u * h); c.fill(); }
    c.fillStyle = '#ffd36b'; [[-20, 30], [0, 44], [20, 30], [0, 14]].forEach(([dx, h]) => c.fillRect(x + dx * u - u * 1.2, GY - u * h, u * 2.4, u * 3.4));
    c.restore();
  }
  function rocketAt(x, y, s, t, fire) {
    c.save(); c.translate(x, y); c.scale(s, s); line(u * .7);
    if (fire) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-u * 3 + i * u * 3, u * 10); c.lineTo(-u * 1.5 + i * u * 1.5, u * (15 + 4 * Math.abs(Math.sin(t * 20 + i)))); c.lineTo(u * i * 1.5, u * 10); c.fillStyle = i === 1 ? '#ffd23f' : '#ff8a00'; c.fill(); }
    c.fillStyle = '#ff5c5c'; c.beginPath(); c.moveTo(-u * 5, u * 4); c.lineTo(-u * 9, u * 11); c.lineTo(-u * 5, u * 10); c.fill(); c.stroke(); c.beginPath(); c.moveTo(u * 5, u * 4); c.lineTo(u * 9, u * 11); c.lineTo(u * 5, u * 10); c.fill(); c.stroke();
    c.fillStyle = '#eef2ff'; c.beginPath(); c.moveTo(0, -u * 16); c.quadraticCurveTo(u * 7, -u * 6, u * 5, u * 10); c.lineTo(-u * 5, u * 10); c.quadraticCurveTo(-u * 7, -u * 6, 0, -u * 16); c.fill(); c.stroke();
    c.fillStyle = '#ff5c5c'; c.beginPath(); c.moveTo(0, -u * 16); c.quadraticCurveTo(u * 4, -u * 12, u * 5.6, -u * 9); c.lineTo(-u * 5.6, -u * 9); c.quadraticCurveTo(-u * 4, -u * 12, 0, -u * 16); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -u * 2, u * 3.4, 0, 7); c.fillStyle = '#bfe6ff'; c.fill(); c.stroke(); c.restore();
  }
  function cloudFloor(t) {
    for (let i = 0; i < 9; i++) { const x = ((i * 131 + t * 6) % 120) / 100 * W - W * .1, y = GY + u * (2 + i % 3 * 4); blob(x, y, u * 16, u * 6, 'rgba(255,255,255,.9)'); }
  }
  /* rooms and caves: a wall, a floor and a few things that tell where we are */
  function interior(kind, t) {
    const WALL = { room: ['#ffe3c2', '#f5cfa4'], mill: ['#d9b98c', '#c9a374'], cave: ['#5b6a9a', '#3f4a75'], ice: ['#cfeaff', '#9fd0f5'], reef: ['#3fb1e8', '#1f6fae'],
      temple: ['#a9b494', '#7f8a6a'], pyramid: ['#c99a5a', '#9a6f3c'], clock: ['#5a4a8a', '#3a2f63'], lab: ['#c9d6ee', '#9aa9cc'], castle: ['#8c84a8', '#6a6290'] }[kind];
    const g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, WALL[0]); g.addColorStop(1, WALL[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const fl = { room: '#c98a55', mill: '#a8784a', cave: '#4a4f72', ice: '#e8f6ff', reef: '#f5dca0', temple: '#8e9c78', pyramid: '#b88a50', clock: '#4a3d73', lab: '#8890b8', castle: '#6f6890' }[kind];
    c.fillStyle = fl; c.fillRect(0, GY, W, H - GY);
    c.save(); line(u * .5, 'rgba(0,0,0,.12)');
    if (kind === 'room') {
      c.fillStyle = '#9fdcff'; c.beginPath(); c.arc(W * .78, H * .32, u * 11, 0, 7); c.fill(); line(u * 1.2, '#a8693f'); c.stroke(); c.beginPath(); c.moveTo(W * .78 - u * 11, H * .32); c.lineTo(W * .78 + u * 11, H * .32); c.moveTo(W * .78, H * .32 - u * 11); c.lineTo(W * .78, H * .32 + u * 11); c.stroke();
      c.fillStyle = '#a8693f'; c.fillRect(W * .42, GY - u * 12, u * 28, u * 2.4); c.fillRect(W * .42 + u * 2, GY - u * 10, u * 2, u * 10); c.fillRect(W * .42 + u * 24, GY - u * 10, u * 2, u * 10);
    }
    if (kind === 'mill') for (let i = 0; i < 3; i++) blob(W * (.7 + i * .08), GY - u * 4, u * 5, u * 5, '#f3e6c8', u * .5);
    if (kind === 'cave' || kind === 'ice') for (let i = 0; i < 9; i++) { const x = (i * 113 % 100) / 100 * W; c.fillStyle = kind === 'ice' ? '#ffffff' : '#3a4366'; c.beginPath(); c.moveTo(x - u * 2.5, 0); c.lineTo(x, u * (8 + i % 3 * 4)); c.lineTo(x + u * 2.5, 0); c.fill(); }
    if (kind === 'reef') { for (let i = 0; i < 7; i++) { const x = (i * 89 % 100) / 100 * W; c.fillStyle = ['#ff7aa8', '#ffb14d', '#b47aff'][i % 3]; for (let k = 0; k < 4; k++) blob(x + Math.sin(k * 2 + t) * u, GY - k * u * 3, u * (3 - k * .5), u * 2, c.fillStyle); }
      for (let i = 0; i < 12; i++) { const y = H - ((t * 30 + i * 47) % H); blob((i * 71 % 100) / 100 * W + Math.sin(t + i) * u * 2, y, u * .7, u * .7, 'rgba(255,255,255,.6)'); } }
    if (kind === 'temple' || kind === 'pyramid' || kind === 'castle') { c.strokeStyle = 'rgba(0,0,0,.12)'; for (let y = u * 6; y < GY; y += u * 6) for (let x = (y / u / 6 % 2) * u * 6; x < W; x += u * 12) c.strokeRect(x, y, u * 12, u * 6);
      if (kind !== 'castle') glow(W * .15, GY - u * 30, u * 20, 'rgba(255,190,90,.6)'); else { c.fillStyle = '#bfd8ff'; c.fillRect(W * .74, H * .18, u * 10, u * 16); } }
    if (kind === 'clock') { c.save(); c.translate(W * .62, H * .38); for (let i = 0; i < 3; i++) { c.save(); c.translate((i - 1) * u * 16, i % 2 * u * 12); c.rotate(t * (i % 2 ? -.4 : .4)); c.fillStyle = '#c9a74a';
        c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? u * 7 : u * 9; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); blob(0, 0, u * 2, u * 2, '#5a4a8a'); c.restore(); } c.restore(); }
    if (kind === 'lab') { c.fillStyle = '#2b2f55'; c.fillRect(W * .5, H * .12, W * .38, H * .4); c.fillStyle = '#5ff3ff'; c.font = `900 ${u * 3}px monospace`; c.textAlign = 'left';
      for (let r = 0; r < 6; r++) { let s = ''; for (let k = 0; k < 14; k++) s += (Math.sin(r * 9 + k * 3 + Math.floor(t * 4)) > 0) ? '1' : '0'; c.fillText(s, W * .52, H * .17 + r * u * 4); } }
    c.restore();
  }

  /* ---------- characters ---------- */
  function pic(img, x, y, h, o) {
    o = o || {}; const w = h * img.width / img.height;
    c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); if (o.rot) c.rotate(o.rot); c.globalAlpha = o.a == null ? 1 : o.a; c.drawImage(img, -w / 2, -h, w, h); c.restore();
  }
  const FAMC = { mom: ['#cfd3e3', 26], dad: ['#9b6b4a', 27], gran: ['#efe6d8', 23], push: ['#c9c9d6', 15] };
  function relative(k, x, y, s) {
    const [col, hh] = FAMC[k], h = u * hh * s;
    if (fam[k]) return pic(fam[k], x, y, h, {});
    blob(x, y - h * .4, h * .3, h * .4, col, u * .6); blob(x, y - h * .85, h * .26, h * .22, col, u * .6);
  }
  function cloud(x, y, s, t, L, mood) {
    c.save(); c.translate(x + Math.sin(t * 1.3) * u * 2, y + Math.sin(t * 2) * u); c.scale(s, s);
    const mix = (a, b) => { const p = h => parseInt(h, 16); const A = [1, 3, 5].map(i => p(a.substr(i, 2))), B = [1, 3, 5].map(i => p(b.substr(i, 2))); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * L)).join(',') + ')'; };
    const puffs = [[-14, 2, 10], [-5, -6, 12], [7, -5, 11], [15, 3, 9], [0, 5, 12]];
    puffs.forEach(([a, b2, r]) => blob(a * u, b2 * u, r * u, r * u * .9, mix('#3a2a55', '#9fb4d8')));
    puffs.forEach(([a, b2, r]) => blob(a * u, b2 * u, (r - .8) * u, (r - .8) * u * .9, mix('#8c84a8', '#ffffff')));
    blob(-6 * u, -9 * u, 5 * u, 3 * u, 'rgba(255,255,255,.3)');
    const happy = mood === 'happy' || (!mood && L >= .99);
    blob(-5 * u, 0, 2.6 * u, 3 * u, '#fff', u * .4); blob(5 * u, 0, 2.6 * u, 3 * u, '#fff', u * .4);
    blob(-5 * u, u * .6, 1.4 * u, 1.7 * u, '#2b2340'); blob(5 * u, u * .6, 1.4 * u, 1.7 * u, '#2b2340');
    line(u * .7);
    if (!happy) { c.beginPath(); c.moveTo(-8 * u, -4.6 * u); c.lineTo(-3 * u, -5.6 * u); c.moveTo(8 * u, -4.6 * u); c.lineTo(3 * u, -5.6 * u); c.stroke(); }
    c.beginPath(); if (happy) c.arc(0, 4.5 * u, 3 * u, .2, Math.PI - .2); else c.arc(0, 8.5 * u, 2.6 * u, Math.PI + .5, -.5); c.stroke();
    if (happy) { blob(-9 * u, 4 * u, 1.6 * u, 1 * u, 'rgba(255,140,170,.6)'); blob(9 * u, 4 * u, 1.6 * u, 1 * u, 'rgba(255,140,170,.6)'); }
    if (mood === 'cry') for (let i = 0; i < 6; i++) { const q = ((t * .9 + i / 6) % 1); blob((i - 2.5) * 4 * u, 10 * u + q * 30 * u, .8 * u, 1.3 * u, 'rgba(120,170,230,' + (1 - q) + ')'); }
    c.restore();
  }
  function crystal(kind, x, y, t, s) {
    const K = KIND[kind] || KIND.nature; s = s || 1;
    glow(x, y, u * 13 * s, 'rgba(255,248,200,.9)', .7 + .2 * Math.sin(t * 3));
    c.save(); c.translate(x, y + Math.sin(t * 2) * u * .8); c.scale(s, s); line(u * .5);
    if (kind === 'friend') { c.beginPath(); c.moveTo(0, u * 5); c.bezierCurveTo(-u * 9, -u * 1, -u * 4, -u * 8, 0, -u * 3.5); c.bezierCurveTo(u * 4, -u * 8, u * 9, -u * 1, 0, u * 5); c.fillStyle = K[0]; c.fill(); c.stroke(); }
    else {
      const path = () => { c.beginPath(); c.moveTo(0, -u * 7); c.lineTo(u * 4.2, -u * 1.8); c.lineTo(0, u * 6); c.lineTo(-u * 4.2, -u * 1.8); c.closePath(); };
      if (K.length > 2) { const g = c.createLinearGradient(-u * 4, -u * 7, u * 4, u * 6); K.forEach((col, i) => g.addColorStop(i / (K.length - 1), col)); c.fillStyle = g; } else c.fillStyle = K[0];
      path(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, -u * 7); c.lineTo(0, u * 6); c.moveTo(-u * 4.2, -u * 1.8); c.lineTo(u * 4.2, -u * 1.8); c.strokeStyle = 'rgba(255,255,255,.65)'; c.stroke();
      if (kind === 'numbers') digit('7', 0, -u * .5, u * 3, '#3d8bff'); if (kind === 'time') { line(u * .4); c.beginPath(); c.moveTo(0, -u * .5); c.lineTo(0, -u * 3); c.moveTo(0, -u * .5); c.lineTo(u * 2, -u * .5); c.stroke(); }
    }
    c.restore(); sparkles(x, y, u * 9 * s, t, 4);
  }
  function mapwin(t, S) {
    const w = Math.min(W * .62, u * 120), h = w * .62, x = W * .56 - w / 2, y = H * .42 - h / 2;
    c.save(); line(u * .7); c.fillStyle = '#f6e3b4'; c.beginPath(); c.roundRect(x, y, w, h, u * 2); c.fill(); c.stroke();
    line(u * .4, '#b08a55'); c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(x + w * (.1 + i * .08), y + h * .8); c.lineTo(x + w * (.14 + i * .08), y + h * .62); c.lineTo(x + w * (.18 + i * .08), y + h * .8); } c.stroke();
    c.setLineDash([u, u]); c.beginPath(); c.moveTo(x + w * .08, y + h * .3); c.bezierCurveTo(x + w * .3, y + h * .1, x + w * .4, y + h * .6, x + w * .55, y + h * .45); c.stroke(); c.setLineDash([]);
    const cx = x + w * .74, cy = y + h * .48, r = h * .4;
    glow(cx, cy, r * 1.5, 'rgba(255,240,170,.9)', .6 + .2 * Math.sin(t * 3));
    c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip(); c.fillStyle = '#ffe3c2'; c.fillRect(cx - r, cy - r, r * 2, r * 2);
    const who = S.acts.filter(a => FAMC[a.k]); who.forEach((a, i) => relative(a.k, cx + (i - (who.length - 1) / 2) * r * .48, cy + r * .9, r / u / 26 * 1.15)); c.restore();
    line(u * 1.2, '#a8693f'); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); c.restore();
  }
  function emo(e, x, y, t, k) {
    const s = u * 14 * e.sc, fly = FLY.has([...e.ch][0]);
    let px = e.at ? W * e.at[0] : x, py = e.at && e.at[1] != null ? H * e.at[1] : (fly ? H * .28 : GY + u * 1.5);
    if (fly) py += Math.sin(t * 2 + k) * u;
    c.save(); c.font = `${s}px ${EMO}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(e.ch, px, py); c.restore();
  }

  /* ---------- one picture ---------- */
  let prevT = 0;
  function drawScene(S, t, dt) {
    const P = S.P, b = BI[P.b] || BI.home, M = S.mods, night = M.has('night'), age = t - sceneAt;
    const lampOn = M.has('lampon') || (!M.has('lampoff') && (S.d === 1 || S.d >= 99));
    /* who stands where */
    const A = S.acts, n = A.length, cx0 = W * .4;
    A.forEach((a, i) => { a.x = a.at ? W * a.at[0] : n === 1 ? W * .38 : W * (.4 - Math.min(.56, .15 * (n - 1)) / 2 + i * Math.min(.56, .15 * (n - 1)) / (n - 1)); a.y = a.at && a.at[1] != null ? H * a.at[1] : GY; });
    const hero = A.find(a => a.k === 'cat');
    let fx = hero ? hero.x : cx0, fy = GY - u * 14, z = M.has('close') ? 1.4 : 1.02;
    z += .05 * Math.min(1, age / 14);
    c.save(); c.translate(fx, fy); c.scale(z, z); c.translate(-fx, -fy);
    if (P.in) interior(P.in, t);
    else {
      sky(b, night, t);
      if (S.place === 'sky') cloudFloor(t); else far(b, {}, t);
      if (M.has('rainbow') || M.has('greybow')) { c.save(); c.globalAlpha = .75; ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#3d5af1', '#9775fa'].forEach((col, i) => { c.beginPath(); c.arc(W * .55, GY, W * .42 - i * u * 2, Math.PI, 0); c.strokeStyle = M.has('greybow') ? ['#bbb', '#aaa', '#999', '#aaa', '#bbb', '#999', '#aaa'][i] : col; c.lineWidth = u * 2.1; c.stroke(); }); c.restore(); }
      if (M.has('aurora')) extras(b, { fl: ['aurora'] }, t);
      if (S.place !== 'sky') ground(b, t);
      const lm = P.lm;
      if (lm === 'village') { smallHouse(W * .1, .9); smallHouse(W * .26, 1.05, '#ff8a5c'); towerAt(W * .52, 1, lampOn, t); smallHouse(W * .78, 1.1); smallHouse(W * .94, .85, '#ff8a5c'); }
      if (lm === 'house') house(W * .7, GY + u, t, M.has('window'));
      if (lm === 'tower') towerAt(W * .62, 1.25, lampOn, t);
      if (lm === 'stream') stream();
      if (lm === 'mill') mill(W * .72, t);
      if (lm === 'oak') oak(W * .7, t, S.props.some(p => p.k === 'crystal') && !hero);
      if (lm === 'peak') peak();
      if (lm === 'cliff') cliff();
      if (lm === 'castle') castleBig();
      if (lm === 'waterfall' || lm === 'oasis') extras(b, { fl: [lm] }, t);
      if (lm === 'pyramid') extras(b, { fl: ['pyramids'] }, t);
      if (lm === 'rocket') rocketAt(W * .68, GY - u * 10, 1.4, t, M.has('launch'));
      if (S.place !== 'sky' && !P.in) trees(b, t);
    }
    /* the cloud and things in the air */
    S.props.filter(p => p.k === 'cloud').forEach(p => cloud(p.at ? W * p.at[0] : W * .72, p.at && p.at[1] != null ? H * p.at[1] : H * .26, (p.sc || 1) * (p.v === 'big' ? 1.6 : 1), t, cloudL(S.d), p.v));
    S.emo.forEach((e, i) => { if (FLY.has([...e.ch][0]) || (e.at && e.at[1] != null && e.at[1] < .6)) emo(e, W * (.55 + i * .1), 0, t, i); });
    if (S.props.some(p => p.k === 'mapwin')) mapwin(t, S);
    /* the things on the ground */
    let ex = W * .6;
    S.props.forEach(p => {
      const x = p.at ? W * p.at[0] : ex, y = p.at && p.at[1] != null ? H * p.at[1] : GY - u * 16; ex = Math.min(W * .9, ex + W * .12);
      if (p.k === 'fire') { glow(x, GY - u * 4, u * 26, 'rgba(255,170,80,.5)'); for (let i = 0; i < 3; i++) { const f = 1 + .15 * Math.sin(t * 9 + i * 2); c.beginPath(); c.moveTo(x - u * 5 + i * u * 3, GY); c.quadraticCurveTo(x - u * 3 + i * u * 3, GY - u * 9 * f, x - u + i * u * 3, GY); c.fillStyle = ['#ff8a00', '#ffd23f', '#ff5c5c'][i]; c.fill(); } }
      if (p.k === 'raft') { c.save(); c.translate(x, GY + u * 2 + Math.sin(t * 2) * u); c.rotate(Math.sin(t * 1.6) * (S.place === 'seastorm' ? .12 : .04)); line(u * .6); c.fillStyle = '#a8693f';
        for (let i = 0; i < 5; i++) { c.beginPath(); c.roundRect(-u * 15 + i * u * 6, -u * 2, u * 6, u * 4, u * 2); c.fill(); c.stroke(); }
        line(u); c.beginPath(); c.moveTo(u * 8, -u * 2); c.lineTo(u * 8, -u * 28); c.stroke(); line(u * .6); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(u * 8.5, -u * 27); c.quadraticCurveTo(u * 19, -u * 17, u * 8.5, -u * 6); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      if (p.k === 'rocket') rocketAt(x, p.at ? y : H * .45, 1.2, t, true);
      if (p.k === 'tornado') obstacle('tornado', x, 0, t, b);
      if (p.k === 'ice') obstacle('ice', x, 0, t, b);
      if (p.k === 'log') obstacle('log', x, 0, t, b);
      if (p.k === 'gate') obstacle('gate', x, p.v === 'open' ? 1 : 0, t, b);
      if (p.k === 'vines') obstacle('vines', x, p.v === 'open' ? 1 : 0, t, b);
      if (p.k === 'stones') obstacle('water', x, 1, t, b);
      if (p.k === 'digits') obstacle('order', x, p.v === 'mixed' ? 0 : 1, t, b);
      if (p.k === 'house') house(x, GY + u, t, false);
      if (p.k === 'tower') towerAt(x, .8, lampOn, t);
      if (p.k === 'sled') { c.save(); line(u * .6); c.fillStyle = '#ff6b6b'; c.fillRect(x - u * 9, GY - u * 3, u * 18, u * 2); c.strokeRect(x - u * 9, GY - u * 3, u * 18, u * 2); c.restore(); }
    });
    S.emo.forEach((e, i) => { if (!(FLY.has([...e.ch][0]) || (e.at && e.at[1] != null && e.at[1] < .6))) emo(e, W * (.58 + (i % 4) * .1), 0, t, i); });
    /* the cat, the family and the friends */
    const jump = M.has('jump'), walk = M.has('walk');
    A.forEach((a, i) => {
      let x = a.x, j = jump ? Math.abs(Math.sin(t * 6 + i)) * u * 3 : 0;
      if (S.props.some(p => p.k === 'mapwin') && FAMC[a.k]) return;
      if (a.k === 'cat') {
        if (walk) { x += (Math.min(1, age / 14) - .5) * W * .3; j = Math.abs(Math.sin(t * 8)) * u * 1.4; }
        const h = u * 24 * a.sc * (M.has('sleep') ? .9 : 1);
        if (S.props.some(p => p.k === 'raft')) { const r = S.props.find(p => p.k === 'raft'), rx = r.at ? W * r.at[0] : W * .6; x = rx - u * 3; }
        if (M.has('glow')) glow(x, GY - h * .5, u * 22, 'rgba(255,230,150,.85)');
        if (a.y === GY) shadow(x, GY + u * .5, u * 7);
        if (catImg) pic(catImg, x, a.y + u * .5 - j, h, {}); else blob(x, GY - h * .45, h * .35, h * .45, catGirl ? '#fff6ea' : '#ffa552', u * .6);
        if (M.has('sleep')) for (let k = 0; k < 3; k++) { const q = (t * .4 + k / 3) % 1; c.globalAlpha = 1 - q; digit('z', x + u * 6 + q * u * 8, GY - h - q * u * 10, u * (2 + q * 2), '#cfe3ff'); c.globalAlpha = 1; }
        if (M.has('hold')) { const cr = S.props.find(p => p.k === 'crystal'); if (cr) crystal(cr.v, x, GY - h - u * 8, t, .9); }
        return;
      }
      if (FAMC[a.k]) { if (a.y === GY) shadow(x, GY + u * .5, u * 6 * a.sc); return relative(a.k, x, a.y + u * .5 - j, a.sc); }
      if (a.k === 'hs') { hedgehog(x, GY - j, 1.2, t, ''); for (let k = 0; k < 3; k++) hedgehog(x + u * (16 + k * 9), GY - Math.abs(Math.sin(t * 7 + k)) * u * 2, .6, t + k, ''); return; }
      if (a.k !== 'b' && a.y === GY) shadow(x, GY + u * .5, u * 5);
      FR[a.k](x, a.y - j, (a.k === 'r' ? .95 : 1) * a.sc, t + i, M.has('wave') && i === 1 ? 'wave' : '');
    });
    /* crystals: one on the ground (or in a paw), or the row found so far */
    S.props.filter(p => p.k === 'crystal' && !M.has('hold')).forEach(p => {
      const inOak = P.lm === 'oak' && !hero; crystal(p.v || 'nature', p.at ? W * p.at[0] : inOak ? W * .7 : W * .62, p.at && p.at[1] != null ? H * p.at[1] : GY - u * 16, t, p.sc); });
    S.props.filter(p => p.k === 'crystals').forEach(p => { const k = +p.v || FOUND.filter(f => S.d >= f).length; for (let i = 0; i < k; i++) crystal(ORDER[i], W * .5 + (i - (k - 1) / 2) * u * 9, H * .3 + Math.sin(i) * u * 2, t + i, .6); });
    if (M.has('hearts')) for (let i = 0; i < 4; i++) { const hy = GY - u * (30 + ((t * 10 + i * 7) % 24)); c.globalAlpha = .9; digit('❤', fx + (i - 1.5) * u * 8, hy, u * 4, '#ff5c8a'); c.globalAlpha = 1; }
    if (M.has('confetti')) for (let i = 0; i < 14; i++) { const y = ((t * 30 + i * 37) % (H * .9)); c.save(); c.translate((i * 113 % 100) / 100 * W, y); c.rotate(t * 3 + i); c.fillStyle = DIG[i % DIG.length]; c.fillRect(-u, -u * .5, u * 2, u); c.restore(); }
    /* weather and light */
    let wx = [...M].find(m => WX[m]) || (M.has('clear') || P.in ? '' : b.wx || '');
    if (M.has('fireflies')) wx = 'fireflies';
    weather(wx, t, dt);
    if (M.has('bolt') && bolt(W * .75, H * .06, t)) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, W, H); }
    c.restore();
    if (M.has('grey')) { c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = .9; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); }
    if (night) { c.fillStyle = 'rgba(20,16,60,.22)'; c.fillRect(0, 0, W, H); }
    if (M.has('dusk')) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,120,90,.28)'); g.addColorStop(1, 'rgba(255,190,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    if (M.has('dawn')) { c.fillStyle = 'rgba(255,200,170,.18)'; c.fillRect(0, 0, W, H); }
    if (M.has('dark')) { c.fillStyle = 'rgba(10,8,30,.45)'; c.fillRect(0, 0, W, H); if (hero) glow(hero.x + u * 8, GY - u * 14, u * 30, 'rgba(255,240,170,.8)'); }
  }
  function draw(t) {
    const dt = clamp(t - prevT, 0, .1); prevT = t; t = now();
    c.clearRect(0, 0, W, H);
    if (!scene) { sky(BI.home, false, t); far(BI.home, {}, t); ground(BI.home, t); return; }
    drawScene(scene, t, dt);
    if (snap && t - snapAt < .8) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - (t - snapAt) / .8; c.drawImage(snap, 0, 0); c.restore(); }
  }
  /* show picture i (0..5) of day d; cut: no cross-fade */
  function show(d, i, cut) {
    if (!FRAMES) return;
    if (!cut && cv && scene && cv.width) { snap = snap || document.createElement('canvas'); snap.width = cv.width; snap.height = cv.height; snap.getContext('2d').drawImage(cv, 0, 0); snapAt = now(); }
    scene = parse((FRAMES[d - 1] || [])[i] || FRAMES[0][0], d); sceneAt = now(); parts = []; partKind = '';
  }
  function idle() { if (FRAMES) { scene = parse(FRAMES[day() - 1][0], day()); sceneAt = now(); } }

  window.Story = { peek: n => { forced = n; idle(); }, mount: cvs => { mount(cvs); loadFrames(); }, run, setCat, setFamily, advance, day, show, idle, load: loadFrames, DAYS: 100 };
})();
