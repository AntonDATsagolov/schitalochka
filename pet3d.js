/* Pet3D: Giga (a calico girl cat) and Byte (a ginger tabby boy cat) in soft cartoon 3D, drawn with plain WebGL.
   The body is one smooth pear shape (no neck: they are round and chubby), plus small shapes for the face,
   paws, ears and tail. Clothes are stretched copies of the body, so they hug the tummy; the tummy springs
   when the cat jumps, and scarves, backpacks and pompoms swing behind.
   Pet3D.create(canvas, {interactive, onTap, focus}) -> view with:
     view.set({stage, girl, wear, charms, sleep, power, talk, ...})
     view.burst(spin)   jump with a spin;  view.wave()  wave a paw
     view.v             live parameters: timeScale, glow, dist, yaw, pitch, auto, focus ('body' | 'head')
     view.destroy()
   Pet3D.shot(look, w, h) -> a still picture (data URL), for lists of friends; look.fur recolours the cat.                               */
(function () {
  const M4 = {
    id() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
    mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    T(x, y, z) { const m = M4.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
    S(x, y, z) { const m = M4.id(); m[0] = x; m[5] = y; m[10] = z; return m; },
    Rx(a) { const m = M4.id(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
    Ry(a) { const m = M4.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
    Rz(a) { const m = M4.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; },
    persp(f, asp, n, fa) { const t = 1 / Math.tan(f / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (fa + n) / (n - fa); m[11] = -1; m[14] = 2 * fa * n / (n - fa); return m; },
    look(e, c, u) {
      const nz = norm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), nx = norm(cross(u, nz)), ny = cross(nz, nx);
      return new Float32Array([nx[0], ny[0], nz[0], 0, nx[1], ny[1], nz[1], 0, nx[2], ny[2], nz[2], 0,
        -dot(nx, e), -dot(ny, e), -dot(nz, e), 1]);
    }
  };
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function nmat(m) {
    const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
    const C = [[e * i - h * f, -(b * i - h * c), b * f - e * c], [-(d * i - g * f), a * i - g * c, -(a * f - d * c)], [d * h - g * e, -(a * h - g * b), a * e - d * b]];
    const det = a * C[0][0] + d * C[0][1] + g * C[0][2] || 1, n = new Float32Array(9);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) n[k * 3 + r] = C[r][k] / det;
    return n;
  }
  const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

  const VS = `attribute vec3 p;attribute vec3 n;uniform mat4 M,VP;uniform mat3 NM;uniform float ow;varying vec3 vn,vw,vo;
  void main(){vo=p;vec4 w=M*vec4(p,1.);vn=normalize(NM*n);w.xyz+=vn*ow;vw=w.xyz;gl_Position=VP*w;}`;
  /* soft cartoon light: smooth light/shade ramp with cool shadows, sky light from above, glossy highlight, rim */
  const FS = `precision mediump float;uniform vec3 col,col2,L,eye;uniform vec2 clip,clipx;uniform float line,glow,stripe,smask,wav,gloss,sh;varying vec3 vn,vw,vo;
  void main(){
   if(vo.y<clip.x||vo.y>clip.y||vo.x<clipx.x||vo.x>clipx.y)discard;
   if(sh>0.){float r=length(vo.xz);gl_FragColor=vec4(0.,0.,0.,sh*(1.-smoothstep(.15,1.,r)));return;}
   if(line>.5){gl_FragColor=vec4(col,1.);return;}
   vec3 base=col;
   if(stripe>0.&&vo.z<smask){float a=atan(vo.x,vo.z);if(fract(vo.y*stripe+wav*sin(a*3.))>.62)base=col2;}
   vec3 N=normalize(vn),V=normalize(eye-vw),Ld=normalize(L);
   float d=dot(N,Ld)*.5+.5;
   float lit=smoothstep(.36,.66,d);
   vec3 c=mix(base*vec3(.72,.68,.86),base,lit*.8+d*.2);
   c*=.9+.12*(N.y*.5+.5);
   float fr=pow(1.-max(dot(N,V),0.),2.6);
   c+=fr*.22*vec3(1.,.96,1.);
   vec3 H=normalize(Ld+V);c+=pow(max(dot(N,H),0.),gloss)*(gloss>60.?.95:.16);
   c+=glow*vec3(1.,.85,.55)*(.35+.65*fr);
   gl_FragColor=vec4(c,1.);}`;

  /* a smooth solid turned around the y axis: rings = [[y, radius, zShift]] from bottom to top */
  function lathe(rings, LON) {
    const pos = [], idx = [], R = rings.length;
    rings.forEach(([y, r, zs]) => { for (let j = 0; j <= LON; j++) { const ph = j * 2 * Math.PI / LON; pos.push(r * Math.sin(ph), y, r * Math.cos(ph) + (zs || 0)); } });
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < LON; j++) { const a = i * (LON + 1) + j, b = a + LON + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const P = k => [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]];
    const ri = rings.findIndex(r => r[1] > .2), mid = ri * (LON + 1) + 1, A = P(mid), B = P(mid + LON + 1), Cc = P(mid + 1);
    const f = cross([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2]]);
    if (dot(f, [A[0], 0, A[2] - (rings[ri][2] || 0)]) < 0) for (let k = 0; k < idx.length; k += 3) { const s = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = s; }
    const nr = new Float32Array(pos.length);
    for (let k = 0; k < idx.length; k += 3) {
      const a = P(idx[k]), b = P(idx[k + 1]), c = P(idx[k + 2]);
      const fn = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
      for (let q = 0; q < 3; q++) { const v = idx[k + q] * 3; nr[v] += fn[0]; nr[v + 1] += fn[1]; nr[v + 2] += fn[2]; }
    }
    for (let i = 0; i < R; i++) {
      const s = i * (LON + 1), js = rings[i][1] < 1e-4 ? [...Array(LON + 1).keys()] : [0, LON], sum = [0, 0, 0];
      js.forEach(j => { sum[0] += nr[(s + j) * 3]; sum[1] += nr[(s + j) * 3 + 1]; sum[2] += nr[(s + j) * 3 + 2]; });
      js.forEach(j => { nr[(s + j) * 3] = sum[0]; nr[(s + j) * 3 + 1] = sum[1]; nr[(s + j) * 3 + 2] = sum[2]; });
    }
    for (let k = 0; k < nr.length; k += 3) { const n = norm([nr[k], nr[k + 1], nr[k + 2]]); nr[k] = n[0]; nr[k + 1] = n[1]; nr[k + 2] = n[2]; }
    return { pos: new Float32Array(pos), nrm: nr, idx: new Uint16Array(idx) };
  }
  /* the pear: wide bottom, the head on top with no neck between */
  const PEAR = [[0, 0], [.02, .34], [.07, .53], [.16, .65], [.28, .7], [.4, .7], [.52, .665], [.64, .61], [.76, .55], [.88, .5], [1.0, .47],
    [1.12, .46], [1.24, .45], [1.35, .42], [1.45, .36], [1.53, .27], [1.58, .15], [1.6, 0]];
  const pearR = y => { for (let i = 1; i < PEAR.length; i++) if (y <= PEAR[i][0]) { const [y0, r0] = PEAR[i - 1], [y1, r1] = PEAR[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0; };
  const SHAPES = {
    S: () => lathe(Array.from({ length: 19 }, (_, i) => { const th = Math.PI - i * Math.PI / 18; return [Math.cos(th), Math.sin(th)]; }), 28),
    P: () => { const r = []; for (let i = 0; i <= 44; i++) { const y = 1.6 * (1 - Math.cos(i / 44 * Math.PI)) / 2; r.push([y, pearR(y)]); } return lathe(r, 40); },
    K: () => lathe([[-1, 0], [-1, .7], [-.93, .95], [-.8, 1], [-.4, .8], [0, .6], [.4, .38], [.75, .18], [.93, .06], [1, 0]], 18),
    /* a flared skirt around the bottom of the pear (open at both ends) */
    SK: () => lathe([[.17, .76], [.22, .75], [.3, .735], [.38, .72], [.46, .7]], 40),
    /* a flower pot: narrow foot, wide rim, flat top */
    POT: () => lathe([[0, 0], [.001, .34], [.44, .44], [.5, .5], [.56, .5], [.561, 0]], 24),
    H: () => lathe([[-1, 0], [-1, .7], [-.92, .95], [-.75, 1], [-.35, .8], [0, .62], [.35, .44], [.65, .27], [.88, .12], [1, 0]]
      .map(([y, r]) => [y, r, -.8 * Math.pow((y + 1) / 2, 2)]), 16)
  };

  const BYTE = { body: '#ffa552', body2: '#ffcf96', stripe: '#e9792c', white: '#fffaf2', iris: '#b8742a', inner: '#ffb3c2', p1: null, p2: null };
  const GIGA = { body: '#fff6ea', body2: '#ffffff', stripe: '#f08a3c', white: '#fffcf7', iris: '#3f9f60', inner: '#ffb3c8', p1: '#f08a3c', p2: '#5b4943' };
  for (const P of [BYTE, GIGA]) for (const k in P) if (P[k]) P[k] = hex(P[k]);
  const C = {
    dark: hex('#2b2340'), white: hex('#ffffff'), pink: hex('#ff9fbe'), pink2: hex('#ff5c8a'), nose: hex('#ff7d9c'), mouth: hex('#8a2b4a'), tongue: hex('#ff7a9a'),
    yarn: hex('#ff8fb1'), yarn2: hex('#ffc2d4'), red: hex('#ff6b6b'), gold: hex('#ffc93c'), blue: hex('#6fb6ff'), line: hex('#3a2a55'), bean: hex('#ff9bb3')
  };

  /* clothes catalogue (looks only). tiers = colours of upgrades 1..3: [main, accent] */
  const WEAR = {
    sneakers: { slot: 'feet', tiers: [['#ff6b6b', '#ffffff'], ['#3d8bff', '#ffd23f'], ['#2b2340', '#ffc93c']] },
    tank: { slot: 'torso', top: .84, tiers: [['#ffd23f', '#ff8a00'], ['#ff5c8a', '#ffffff'], ['#3fc56b', '#ffffff']], stripe2: 9 },
    tshirt: { slot: 'torso', top: .93, sleeve: .2, tiers: [['#ffffff', '#ff5c8a'], ['#ff8a00', '#ffffff'], ['#6c63ff', '#ffd23f']], stripe2: 8 },
    sweater: { slot: 'torso', top: .96, sleeve: 1.2, collar: true, stripe: 7, rib: true, tiers: [['#ff5c8a', '#ffd3e6'], ['#3d8bff', '#ffffff'], ['#a45cff', '#ffd23f']] },
    jacket: { slot: 'torso', top: .96, sleeve: 1.2, collar: true, open: true, tiers: [['#e0304a', '#2b2340'], ['#2b2340', '#ff8a00'], ['#19c3c3', '#ffffff']] },
    cap: { slot: 'head', kind: 'cap', tiers: [['#3d8bff', '#ffffff'], ['#ff5c8a', '#ffffff'], ['#2b2340', '#ffc93c']] },
    bandana: { slot: 'head', kind: 'bandana', tiers: [['#e0304a'], ['#3d8bff'], ['#2b2340']] },
    beanie: { slot: 'head', kind: 'beanie', tiers: [['#ff8a00', '#ffffff'], ['#3fc56b', '#ffffff'], ['#a45cff', '#ffd23f']] },
    glasses: { slot: 'eyes', tiers: [['#2b2340'], ['#ff5c8a'], ['#ffc93c']] },
    shades: { slot: 'eyes', dark: true, tiers: [['#2b2340'], ['#e0304a'], ['#ffc93c']] },
    headphones: { slot: 'ears', tiers: [['#2b2340', '#ff5c8a'], ['#ffffff', '#3d8bff'], ['#ffc93c', '#2b2340']] },
    scarf2: { slot: 'neck', kind: 'scarf', tiers: [['#ffb020'], ['#3fc56b'], ['#e0304a']] },
    kerchief: { slot: 'neck', kind: 'kerchief', tiers: [['#19c3c3'], ['#ff5c8a'], ['#ffd23f']] },
    bowtie: { slot: 'neck', kind: 'bowtie', tiers: [['#e0304a', '#ffd23f'], ['#2b2340', '#ffffff'], ['#a45cff', '#ffc93c']] },
    backpack: { slot: 'back', tiers: [['#ff8a00', '#ffd23f'], ['#3d8bff', '#ff5c8a'], ['#2b2340', '#ffc93c']] },
    belt: { slot: 'waist', tiers: [['#8a5a36'], ['#2b2340'], ['#e0304a']] },
    watch: { slot: 'wrist', tiers: [['#2b2340'], ['#3d8bff'], ['#ffc93c']] },
    /* Giga's own wardrobe: the same places on the body, in soft pinks, lilacs and mints */
    flats: { slot: 'feet', kind: 'flats', tiers: [['#ff9fc7', '#ffffff'], ['#c9a7ff', '#ff5c8a'], ['#ffd6e7', '#ffc93c']] },
    dress: { slot: 'torso', top: .93, sleeve: .2, collar: true, skirt: true, tiers: [['#ff9fc7', '#ffffff'], ['#c9a7ff', '#ffffff'], ['#7fdcc0', '#ffd6e7']], stripe2: 8 },
    headband: { slot: 'head', kind: 'headband', tiers: [['#ff5c8a', '#ffd6e7'], ['#c9a7ff', '#ff9fc7'], ['#ffc93c', '#ff5c8a']] },
    ribbon: { slot: 'waist', kind: 'ribbon', tiers: [['#ff9fc7'], ['#c9a7ff'], ['#7fdcc0']] },
    hearts: { slot: 'eyes', shape: 'heart', tiers: [['#ff5c8a'], ['#c9a7ff'], ['#ffc93c']] },
    purse: { slot: 'back', kind: 'purse', tiers: [['#ff9fc7', '#ffffff'], ['#c9a7ff', '#ffd6e7'], ['#7fdcc0', '#ffc93c']] },
    wreath: { slot: 'head', kind: 'wreath', tiers: [['#ff9fc7', '#ffffff'], ['#c9a7ff', '#ffd6e7'], ['#ffc93c', '#ff5c8a']] },
    beads: { slot: 'neck', kind: 'beads', tiers: [['#ffffff', '#ff9fc7'], ['#c9a7ff', '#ffffff'], ['#ffc93c', '#7fdcc0']] },
    kittyphones: { slot: 'ears', catEars: true, tiers: [['#ff9fc7', '#ffffff'], ['#ffffff', '#c9a7ff'], ['#c9a7ff', '#ffc93c']] },
    cardigan: { slot: 'torso', top: .96, sleeve: 1.2, collar: true, rib: true, heart: true, tiers: [['#ffd6e7', '#ff5c8a'], ['#c9a7ff', '#ffffff'], ['#7fdcc0', '#ff9fc7']] },
    pomhat: { slot: 'head', kind: 'beanie', bigPom: true, tiers: [['#ff9fc7', '#ffffff'], ['#c9a7ff', '#ffffff'], ['#7fdcc0', '#ffd6e7']] },
    coat: { slot: 'torso', top: .96, sleeve: 1.2, collar: true, skirt: true, buttons: true, tiers: [['#ff7aa8', '#ffffff'], ['#a98bff', '#ffd6e7'], ['#5fc9b0', '#ffc93c']] },
    bracelet: { slot: 'wrist', kind: 'beads', tiers: [['#ff9fc7', '#ffffff'], ['#c9a7ff', '#ffc93c'], ['#7fdcc0', '#ff5c8a']] },
    stars: { slot: 'eyes', shape: 'star', dark: true, tiers: [['#ffc93c'], ['#ff9fc7'], ['#c9a7ff']] },
    neckbow: { slot: 'neck', kind: 'bigbow', tiers: [['#ff5c8a', '#ffd6e7'], ['#c9a7ff', '#ffffff'], ['#ffc93c', '#ff9fc7']] },
    sundress: { slot: 'torso', top: .84, skirt: true, stripe: 9, tiers: [['#ffd6e7', '#ff9fc7'], ['#e5d8ff', '#c9a7ff'], ['#d4f5ea', '#7fdcc0']] },
    fluffy: { slot: 'neck', kind: 'scarf', fluffy: true, tiers: [['#ffd6e7'], ['#e5d8ff'], ['#ffffff']] }
  };

  /* another cat's colours (the story's family): v.fur = {body, body2, stripe, iris, p1, p2} as '#rrggbb' */
  const furs = {};
  function furOf(v) {
    const key = JSON.stringify(v.fur) + v.girl; if (furs[key]) return furs[key];
    const o = Object.assign({}, v.girl ? GIGA : BYTE); for (const k in v.fur) o[k] = hex(v.fur[k]); return furs[key] = o;
  }
  function cat(v, t) {
    const K = v.fur ? furOf(v) : v.girl ? GIGA : BYTE;
    const P = [], st = v.stage, k = Math.min(st, 9), g = k / 9, ch = v.charms || [], wr = v.wear || {};
    const add = (m, c, o) => { P.push(Object.assign({ m, c }, o)); return m; };
    const part = (par, x, y, z, sx, sy, sz, c, rx, ry, rz, o) => {
      let m = M4.mul(par, M4.T(x, y, z));
      if (ry) m = M4.mul(m, M4.Ry(ry)); if (rx) m = M4.mul(m, M4.Rx(rx)); if (rz) m = M4.mul(m, M4.Rz(rz));
      add(M4.mul(m, M4.S(sx, sy, sz)), c, o); return m;
    };
    const frame = (par, a, b) => {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1e-4, y = [d[0] / len, d[1] / len, d[2] / len];
      const hp = Math.abs(y[2]) < .9 ? [0, 0, 1] : [1, 0, 0], x = norm(cross(y, hp)), z = cross(x, y);
      return { m: M4.mul(par, new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 1])), len };
    };
    const seg = (par, a, b, r, c, o, ov) => { const f = frame(par, a, b); add(M4.mul(f.m, M4.S(r, f.len / 2 + r * (ov || .3), r)), c, o); return f; };
    /* a little heart and a little star made of round pieces, facing +z of par */
    const heart = (par, s, c, o) => { [-1, 1].forEach(q => part(par, .45 * s * q, .25 * s, 0, .55 * s, .55 * s, .3 * s, c, 0, 0, 0, o)); part(par, 0, -.18 * s, 0, .62 * s, .62 * s, .3 * s, c, 0, 0, Math.PI / 4, o); };
    const star = (par, s, c, o) => { for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; part(par, -.42 * s * Math.sin(a), .42 * s * Math.cos(a), 0, .22 * s, .5 * s, .28 * s, c, 0, 0, a, o); } part(par, 0, 0, 0, .4 * s, .4 * s, .3 * s, c, 0, 0, 0, o); };
    const bow = (par, s, c, c2) => { [-1, 1].forEach(q => part(par, .7 * s * q, 0, 0, .75 * s, .5 * s, .35 * s, c, 0, 0, .3 * q)); part(par, 0, 0, .1 * s, .3 * s, .3 * s, .3 * s, c2 || c); };
    /* points along the skin from (y0, a0) to (y1, a1): a strap that hugs the round body */
    const strap = (par, y0, a0, y1, a1, r, c) => { let prev = null; for (let i = 0; i <= 6; i++) { const q = i / 6, p = skin(y0 + (y1 - y0) * q, a0 + (a1 - a0) * q, .045); if (prev) seg(par, prev, p, r, c, { ol: .5 }); prev = p; } };
    const W = slot => wr[slot] && WEAR[wr[slot].id] ? { d: WEAR[wr[slot].id], tier: wr[slot].tier || 1 } : null;
    const tc = (w, i) => hex(w.d.tiers[Math.min(w.tier, w.d.tiers.length) - 1][i || 0] || '#ffffff');
    const j = v.jump > 0 ? Math.sin(v.jump * Math.PI) : 0;
    const size = st === 0 ? 1 : .72 + .03 * k;
    let root = M4.mul(M4.T(0, j * .8, 0), M4.Ry(v.spin + (v.jump > 0 ? v.jumpSpin * v.jump : 0)));
    root = M4.mul(root, M4.S(size, size, size));
    const shadow = s => add(M4.mul(M4.T(0, .004 - j * .8 / size, 0), M4.S(s, .001, s * .8)), C.dark, { sh: Math.max(.05, .22 - j * .15), ol: 0 });
    if (st === 0) {
      /* a kitten hiding in a ball of yarn */
      shadow(.6);
      const w = Math.sin(t * 3) * .08 * Math.max(0, Math.sin(t * .8));
      const ball = M4.mul(root, M4.mul(M4.T(0, .55, 0), M4.Rz(w)));
      part(ball, 0, 0, 0, .55, .55, .55, C.yarn, .6, 0, .4, { st: 14, c2: C.yarn2, smask: 9, wav: 0 });
      seg(ball, [.3, -.4, .3], [.7, -.52, .5], .025, C.yarn, { ol: .5 });
      [-1, 1].forEach(s => { part(ball, .2 * s, .5, .05, .1, .14, .07, K.body, 0, 0, -.35 * s, { g: 'K' }); part(ball, .2 * s, .49, .09, .06, .09, .03, K.inner, 0, 0, -.35 * s, { g: 'K', ol: 0 }); });
      const peek = .5 + .5 * Math.sin(t * .9);
      [-1, 1].forEach(s => part(ball, .13 * s, .32 + .03 * peek, .44, .06, (t % 3.4) < .12 ? .01 : .07, .03, C.dark, 0, .3 * s, 0, { ol: 0, gloss: 90 }));
      v._head = [0, .9, 0];
      return P;
    }
    const sleep = v.sleep, power = v.power, talk = v.talk && !sleep ? Math.max(0, Math.sin(t * 13)) * .8 + .2 : 0;
    const fat = .92 + .16 * g, jig = v.jig || 0, sw = v.swing || 0;
    shadow(.95 * fat);
    /* squash and stretch from the ground up */
    const breath = Math.sin(t * 2.2) * .012;
    const body = M4.mul(root, M4.S(fat * (1 + .1 * jig - breath * .5), 1 - .12 * jig + breath, fat * .9 * (1 + .1 * jig)));
    const sx = fat * (1 + .1 * jig), sz = fat * .9 * (1 + .1 * jig);
    /* a point on the skin: height y, angle a (0 = front), out = how far outside */
    const skin = (y, a, out) => { const r = pearR(y) + (out || 0); return [r * Math.sin(a), y, r * Math.cos(a)]; };

    /* ----- tail (behind) ----- */
    const tp = [];
    for (let i = 0; i <= 8; i++) {
      const q = i / 8 * .92, wag = Math.sin(t * 2.1 - i * .5) * .06 * i * (sleep ? .3 : 1);
      tp.push([.25 + .42 * Math.sin(q * 1.6) + wag * .5, .12 + .95 * q * q, -.62 - .25 * Math.sin(q * 2.6) + .1 * q]);
    }
    for (let i = 0; i < 8; i++) {
      const tipC = v.girl ? (i >= 6 ? K.p1 : K.p2) : (i >= 6 ? K.white : K.body);
      seg(root, tp[i], tp[i + 1], (.105 + .015 * g) * (i === 7 ? .9 : 1), tipC, { st: v.girl || i >= 6 ? 0 : 9, c2: K.stripe, smask: 9, wav: 0, ol: .8 }, .95);
    }
    /* ----- feet with toe beans ----- */
    [-1, 1].forEach(s => {
      const fx = .27 * s * fat;
      part(root, fx, .075, .5 * fat, .16, .085, .17, K.white);
      for (let i = -1; i <= 1; i++) part(root, fx + i * .075, .07, .64 * fat, .045, .045, .04, K.white, 0, 0, 0, { ol: .6 });
    });
    /* ----- the body ----- */
    const bodyO = { g: 'P' };
    if (!v.girl) Object.assign(bodyO, { st: 7, c2: K.stripe, smask: -.12, wav: .12 });
    add(body, K.body, bodyO);
    /* white chest and tummy, face mask */
    const hemY = W('torso') && !W('torso').d.open ? .2 + (power ? .12 : 0) + .1 * g + .05 * jig : 9;
    add(M4.mul(body, M4.mul(M4.T(0, .5, .2), M4.S(.52, .46, .51))), K.white, { ol: 0, clip: [-2, (hemY - .5) / .46] });
    add(M4.mul(body, M4.mul(M4.T(0, .86, .2), M4.S(.36, .3, .32))), K.white, { ol: 0, clip: [-2, W('torso') && !W('torso').d.open ? (W('torso').d.top - .86) / .3 : 2] });
    if (v.girl) {
      /* calico patches */
      /* patches on the body hide under clothes: their flat edges would poke through the fabric */
      const covered = W('torso') && !W('torso').d.open;
      const patch = (y, a, sx2, sy2, c) => { if (covered && y < 1) return; const p = skin(y, a, -.095); add(M4.mul(body, M4.mul(M4.T(p[0], p[1], p[2]), M4.mul(M4.Ry(a), M4.S(sx2, sy2, .105)))), c, { ol: 0 }); };
      patch(1.42, -.85, .22, .17, K.p1); patch(1.44, .95, .2, .16, K.p2); patch(.45, 1.5, .32, .3, K.p1); patch(.3, -2.2, .3, .24, K.p2); patch(.75, 2.6, .25, .22, K.p1);
    } else {
      /* cheek stripes */
      [-1, 1].forEach(s => { for (let i = 0; i < 2; i++) { const p = skin(1.1 - .07 * i, 1.15 * s, -.02); add(M4.mul(body, M4.mul(M4.T(p[0], p[1], p[2]), M4.mul(M4.Ry(1.15 * s), M4.S(.1, .018, .05)))), K.stripe, { ol: 0 }); } });
    }

    /* ----- head (the top of the pear) ----- */
    const hy = 1.2;
    let h = M4.mul(body, M4.T(0, 0, 0));
    const tilt = sleep ? .12 : Math.sin(t * 1.3) * .03;
    h = M4.mul(M4.mul(body, M4.T(0, hy, 0)), M4.mul(M4.Rz(tilt), M4.T(0, -hy, 0)));
    v._head = (() => { const m = M4.mul(root, M4.T(0, hy * (1 - .12 * jig), 0)); return [m[12], m[13], m[14]]; })();
    /* ears */
    [-1, 1].forEach(s => {
      const flick = (t % 5.3) < .2 && s > 0 ? .25 : 0;
      const e = M4.mul(h, M4.mul(M4.T(.25 * s, 1.5, -.02), M4.Rz(-.32 * s - flick * s)));
      const ec = v.girl ? (s < 0 ? K.p1 : K.p2) : K.body;
      add(M4.mul(e, M4.S(.17, .24, .09)), ec, { g: 'K' });
      add(M4.mul(e, M4.mul(M4.T(0, -.03, .05), M4.S(.11, .17, .04))), K.inner, { g: 'K', ol: 0 });
      for (let i = 0; i < 3; i++) add(M4.mul(e, M4.mul(M4.T((i - 1) * .03, -.02 + i * .01, .07), M4.mul(M4.Rz((i - 1) * .3), M4.S(.012, .08, .01)))), K.white, { g: 'K', ol: 0 });
      if (k >= 4) add(M4.mul(e, M4.mul(M4.T(0, .2, 0), M4.S(.025, .07, .02))), ec, { g: 'K', ol: .5 });
    });
    if (!v.girl) part(h, 0, 1.58, .02, .05, .1, .05, K.body, 0, Math.PI, 0, { g: 'H' });
    /* eyes: big, glossy */
    const blink = sleep ? .06 : ((t + (v.seed || 0)) % 3.6) < .12 ? .08 : 1, happy = power ? .45 : 1;
    [-1, 1].forEach(s => {
      const p = skin(1.22, .36 * s, -.05);
      let e = M4.mul(h, M4.mul(M4.T(p[0], p[1], p[2]), M4.Ry(.37 * s)));
      e = M4.mul(e, M4.S(1, blink * happy, 1));
      add(M4.mul(e, M4.S(.115, .13, .065)), C.dark, { gloss: 90, ol: .5 });
      if (blink > .5) {
        add(M4.mul(e, M4.mul(M4.T(0, -.05, .035), M4.S(.065, .05, .03))), K.iris, { ol: 0, gloss: 90 });
        add(M4.mul(e, M4.mul(M4.T(.03 * s * 0 + .03, .045, .052), M4.S(.034, .036, .012))), C.white, { ol: 0 });
        add(M4.mul(e, M4.mul(M4.T(-.035, -.045, .05), M4.S(.016, .016, .01))), C.white, { ol: 0 });
      }
      if (v.girl) for (let i = 0; i < 3; i++) add(M4.mul(e, M4.mul(M4.T((.07 + .025 * i) * s, .09 - .02 * i, .02), M4.mul(M4.Rz((-.5 + .45 * i) * s), M4.S(.008, .04, .008)))), C.dark, { ol: 0 });
      /* blush */
      const b = skin(1.1, .62 * s, -.012);
      add(M4.mul(h, M4.mul(M4.T(b[0], b[1], b[2]), M4.mul(M4.Ry(.62 * s), M4.S(.08, .045, .02)))), C.pink, { ol: 0 });
      /* cheek fluff */
      for (let i = 0; i < 2; i++) { const c = skin(1.06 - .06 * i, 1.45 * s, -.02); part(h, c[0], c[1], c[2], .04, .09, .04, K.body, 0, 0, (-1.5 - .3 * i) * s, { g: 'K', ol: .6 }); }
      /* whiskers */
      for (let i = 0; i < 3; i++) {
        const a = skin(1.08 - .035 * i, .55 * s, 0), len = .3 + .08 * g;
        seg(h, a, [a[0] + len * s, a[1] + (.04 - .04 * i) + .015 * Math.sin(t * 2 + i), a[2] - .2], .006, C.dark, { ol: 0 });
      }
    });
    /* muzzle, nose and mouth */
    [-1, 1].forEach(s => { const m = skin(1.08, .14 * s, -.03); part(h, m[0], m[1], m[2], .075, .058, .06, K.white, 0, 0, 0, { ol: 0 }); });
    { const c = skin(1.03, 0, -.03); part(h, c[0], c[1], c[2], .055, .038, .05, K.white, 0, 0, 0, { ol: 0 }); }
    { const n = skin(1.125, 0, .005); part(h, n[0], n[1], n[2], .038, .026, .022, C.nose, -.2, 0, 0, { ol: .5, gloss: 70 }); }
    const open = Math.max(talk, power ? .6 : 0);
    if (open > .05) {
      const m = skin(1.04, 0, .0);
      part(h, m[0], m[1], m[2], .055, .015 + .045 * open, .03, C.mouth, 0, 0, 0, { ol: .6 });
      part(h, m[0], m[1] - .01 - .015 * open, m[2] + .005, .035, .01 + .012 * open, .02, C.tongue, 0, 0, 0, { ol: 0 });
    } else {
      [-1, 1].forEach(s => { const a = skin(1.09, 0, .012), b = skin(1.05, .09 * s, .012), c = skin(1.075, .17 * s, .008); seg(h, a, b, .008, C.dark, { ol: 0 }); seg(h, b, c, .008, C.dark, { ol: 0 }); });
    }

    /* ----- arms: short, paws on the tummy ----- */
    const wave = v.waveT > 0 ? Math.sin(v.waveT * Math.PI) : 0;
    const paws = [-1, 1].map(s => {
      const sh = [.46 * s * fat, .86, .08 * fat];
      let pw;
      if (power) pw = [.62 * s * fat, 1.25, .25];
      else if (sleep) pw = [.24 * s * fat, .62, .66 * fat];
      else if (s > 0 && wave > 0) pw = [.72 * fat, .95 + .4 * wave, .3 + .05 * Math.sin(t * 16)];
      else { const bob = Math.sin(t * 2 + s) * .015 + (talk && s < 0 ? .05 * Math.sin(t * 5) : 0); pw = [.2 * s * fat, .8 + bob, .52 * fat]; }
      return { s, sh, pw };
    });
    const armF = [];
    paws.forEach(A => {
      armF.push(seg(root, A.sh, A.pw, .095, v.girl && A.s > 0 ? K.p1 : K.body));
      const pf = frame(root, A.sh, A.pw), dir = norm([A.pw[0] - A.sh[0], A.pw[1] - A.sh[1], A.pw[2] - A.sh[2]]);
      const pm = M4.mul(root, M4.T(A.pw[0] + dir[0] * .04, A.pw[1] + dir[1] * .04, A.pw[2] + dir[2] * .04));
      add(M4.mul(pm, M4.S(.085, .075, .08)), K.white);
      for (let i = -1; i <= 1; i++) add(M4.mul(pm, M4.mul(M4.T(i * .04, .04, .05), M4.S(.028, .025, .025))), K.white, { ol: .5 });
      A.pm = pm; A.f = pf;
    });

    /* ----- clothes: tight on the round tummy ----- */
    let w;
    const lift = (power ? .12 : 0) + .1 * g + .05 * jig;
    if ((w = W('torso'))) {
      const d = w.d, st2 = d.stripe || (w.tier >= 2 && d.stripe2 ? d.stripe2 : 0), c1 = tc(w), c2 = tc(w, 1), hem = .2 + lift;
      const cloth = M4.mul(body, M4.S(1.04, 1, 1.06));
      const o = { g: 'P', clip: [hem, d.top], st: st2, c2, smask: 9, wav: 0 };
      if (d.open) { const gap = .1 + .12 * g; add(cloth, c1, Object.assign({}, o, { clipx: [-2, -gap] })); add(cloth, c1, Object.assign({}, o, { clipx: [gap, 2] })); }
      else add(cloth, c1, o);
      if (d.rib) add(M4.mul(body, M4.S(1.06, 1, 1.08)), c2, { g: 'P', clip: [hem, hem + .07], st: 60, c2: shade(c2, .85), smask: 9, wav: 0 });
      if (d.collar) add(M4.mul(body, M4.S(1.08, 1, 1.1)), c2, { g: 'P', clip: [d.top - .05, d.top + .02] });
      /* pulled fabric: creases from the sides towards the middle */
      const crease = shade(c1, .72);
      [-1, 1].forEach(s => {
        [[.55, 1.05, .32, .55], [.75, 1.15, .45, .7]].forEach(([y0, a0, y1, a1], i) => {
          if (d.open && i === 0) return;
          seg(body, skin(hem + y0 * .2 + .04, a0 * s, .012 + .035), skin(hem + y1 * .5 + .08, a1 * s * .8, .012 + .035), .008, crease, { ol: 0 });
        });
      });
      if (d.open) [-1, 1].forEach(s => { const gap = .1 + .12 * g; for (let i = 0; i < 3; i++) { const y = .78 - .16 * i; const a = Math.asin(Math.min(.99, (gap + .03) / pearR(y))) * s; const p = skin(y, a, .055); part(body, p[0], p[1], p[2], .03, .03, .015, s < 0 ? C.gold : C.dark, 0, a, 0, { ol: s < 0 ? .5 : 0 }); } });
      if (d.sleeve) armF.forEach(f => add(M4.mul(f.m, M4.S(.11 * 1.3, f.len / 2 + .04, .11 * 1.3)), c1, { clip: [-1.2, d.sleeve - 1], st: st2 * .6, c2, smask: 9, wav: 0 }));
      if (d.skirt) {
        add(body, c1, { g: 'SK', st: st2, c2, smask: 9, wav: 0 });
        if (w.tier >= 2) add(M4.mul(body, M4.S(1.02, 1, 1.02)), c2, { g: 'SK', clip: [.16, .21] });
      }
      if (d.heart) { const p = skin(.68, -.32, .07); heart(M4.mul(body, M4.mul(M4.T(p[0], p[1], p[2]), M4.Ry(-.32))), .09, c2, { ol: .5 }); }
      if (d.buttons) [-1, 1].forEach(q => { for (let i = 0; i < 3; i++) { const a = .17 * q, p = skin(.78 - .17 * i, a, .055); part(body, p[0], p[1], p[2], .032, .032, .016, c2, 0, a, 0, { ol: .5 }); } });
      if (w.tier >= 2 && !d.heart && !d.buttons && !d.skirt) { const p = skin(.72, .38, .06); part(body, p[0], p[1], p[2], .07, .07, .02, c2, 0, .38, 0); part(body, p[0], p[1], p[2] + .008, .035, .035, .015, C.gold, 0, .38, 0, { ol: 0 }); }
    }
    if ((w = W('waist')) && w.d.kind === 'ribbon') {
      add(M4.mul(body, M4.S(1.035, 1, 1.05)), tc(w), { g: 'P', clip: [.27, .33] });
      const b = skin(.3, 0, .05), bm = M4.mul(body, M4.T(b[0], b[1], b[2]));
      bow(bm, .1, tc(w), shade(tc(w), .85));
      [-1, 1].forEach(q => seg(bm, [.02 * q, -.02, 0], [.07 * q, -.16 + .01 * Math.sin(t * 2 + q), .02], .022, tc(w), { ol: .5 }));
    } else if ((w = W('waist'))) {
      add(M4.mul(body, M4.S(1.035, 1, 1.05)), tc(w), { g: 'P', clip: [.26, .34] });
      add(M4.mul(body, M4.S(1.05, 1, 1.07)), K.white, { g: 'P', clip: [.34, .4], clipx: [-.45, .45] });
      const b = skin(.3, 0, .05); part(body, b[0], b[1], b[2], .09, .06, .02, C.gold);
    }
    if ((w = W('feet')) && w.d.kind === 'flats') [-1, 1].forEach(s => {
      const fx = .27 * s * fat;
      part(root, fx, .065, .52 * fat, .178, .07, .2, tc(w), 0, 0, 0, { clip: [-1.2, .55] });
      bow(M4.mul(root, M4.T(fx, .13, .66 * fat)), .045, tc(w, 1), tc(w));
    });
    else if ((w = W('feet'))) [-1, 1].forEach(s => {
      const fx = .27 * s * fat;
      part(root, fx, .08, .52 * fat, .18, .095, .2, tc(w), 0, 0, 0, { clip: [-.4, 1.2] });
      part(root, fx, .075, .52 * fat, .185, .09, .205, C.white, 0, 0, 0, { clip: [-1.2, -.4] });
      part(root, fx, .15, .58 * fat, .07, .02, .07, tc(w, 1), -.3);
    });
    if ((w = W('back')) && w.d.kind === 'purse') {
      strap(body, 1.0, -1.15, .5, 1.25, .022, tc(w, 1));
      const p = skin(.42, 1.35, .14), pm = M4.mul(body, M4.mul(M4.T(p[0], p[1], p[2]), M4.mul(M4.Ry(1.35), M4.Rz(sw * .4))));
      part(pm, 0, 0, 0, .15, .12, .07, tc(w)); part(pm, 0, .06, .03, .15, .06, .05, tc(w, 1), 0, 0, 0, { clip: [-.2, 1.2] });
      heart(M4.mul(pm, M4.T(0, .01, .075)), .03, C.gold, { ol: 0 });
    } else if ((w = W('back'))) {
      const bm = M4.mul(root, M4.mul(M4.T(0, 1.0, -.55 * fat), M4.Rx(sw * .5)));
      part(bm, 0, -.3, -.08, .36, .32, .16, tc(w)); part(bm, 0, -.12, -.2, .34, .11, .12, tc(w, 1)); part(bm, 0, -.42, -.22, .2, .12, .05, tc(w, 1));
      [-1, 1].forEach(s => seg(root, skin(.98, 1.9 * s, .05).map((x, i) => i === 0 ? x * fat : i === 2 ? x * fat * .9 : x), skin(.6, .55 * s, .05).map((x, i) => i === 0 ? x * fat : i === 2 ? x * fat * .9 : x), .028, tc(w, 1), { ol: .6 }));
      if (wr.charm) { const km = M4.mul(bm, M4.mul(M4.T(.25, -.45, -.25), M4.Rz(sw))); part(km, 0, -.08, 0, .012, .06, .012, C.dark, 0, 0, 0, { ol: 0 }); part(km, 0, -.16, 0, .055, .055, .055, C.gold); }
    }
    if ((w = W('wrist')) && w.d.kind === 'beads') { const f = armF[1]; for (let i = 0; i < 9; i++) { const a = i * 2 * Math.PI / 9; part(f.m, .115 * Math.cos(a), f.len * .28, .115 * Math.sin(a), .032, .032, .032, i % 3 ? tc(w) : tc(w, 1), 0, 0, 0, { ol: .4, gloss: 70 }); } }
    else if ((w = W('wrist'))) { const f = armF[1]; add(M4.mul(f.m, M4.S(.11 * 1.25, f.len / 2 + .02, .11 * 1.25)), tc(w), { clip: [.45, .75] }); add(M4.mul(f.m, M4.mul(M4.T(0, f.len * .3, .13), M4.S(.05, .045, .015))), C.white, { ol: .5 }); }
    if ((w = W('neck'))) {
      if (w.d.kind === 'scarf') {
        const f = w.d.fluffy ? 1.04 : 1, sc = w.d.fluffy ? C.pink : C.white;
        add(M4.mul(body, M4.S(1.09 * f, 1, 1.11 * f)), tc(w), { g: 'P', clip: w.d.fluffy ? [.84, 1.0] : [.87, .99], st: w.tier >= 2 ? 40 : 0, c2: sc, smask: 9, wav: 0 });
        const p = skin(.9, .55, .06), sm = M4.mul(body, M4.mul(M4.T(p[0], p[1], p[2]), M4.Rx(-sw * .8)));
        part(sm, 0, -.17, .02, .075 * f, .19, .03 * f * f, tc(w), .1, .5, .1, { st: w.tier >= 2 ? 30 : 0, c2: sc, smask: 9, wav: 0 });
        if (w.d.fluffy) [-1, 0, 1].forEach(q => part(sm, .045 * q + .02, -.38, .02, .045, .045, .045, tc(w), 0, 0, 0, { ol: .5 }));
      }
      if (w.d.kind === 'beads') for (let i = 0; i < 15; i++) { const a = -1.75 + i * 3.5 / 14, p = skin(.9 - .05 * Math.cos(a), a, .045); part(body, p[0], p[1], p[2], .042, .042, .042, i % 2 ? tc(w, 1) : tc(w), 0, 0, 0, { ol: .4, gloss: 80 }); }
      if (w.d.kind === 'bigbow') { const p = skin(.9, 0, .07), bm = M4.mul(body, M4.T(p[0], p[1], p[2])); bow(bm, .13, tc(w), tc(w, 1)); [-1, 1].forEach(q => seg(bm, [.03 * q, -.02, 0], [.09 * q, -.2 + .015 * Math.sin(t * 2 + q), .03], .028, tc(w), { ol: .5 })); }
      if (w.d.kind === 'kerchief') { add(M4.mul(body, M4.S(1.07, 1, 1.09)), tc(w), { g: 'P', clip: [.88, .96] }); const p = skin(.84, 0, .06); part(body, p[0], p[1], p[2], .16, .16, .03, tc(w), -.2, 0, Math.PI / 4, { clip: [-2, .1] }); }
      if (w.d.kind === 'bowtie') { const p = skin(.9, 0, .06); [-1, 1].forEach(s => part(body, p[0] + .08 * s, p[1], p[2], .08, .05, .035, tc(w), 0, 0, .3 * s)); part(body, p[0], p[1], p[2] + .02, .03, .03, .03, tc(w, 1)); }
    }
    if (ch.includes('scarf') && !W('neck')) add(M4.mul(body, M4.S(1.09, 1, 1.11)), C.red, { g: 'P', clip: [.87, .99] });
    if (ch.includes('star')) { const p = skin(.8, -.3, .06); part(body, p[0], p[1], p[2], .08, .08, .03, C.gold, 0, -.3, 0, { gloss: 70 }); }
    if ((w = W('head'))) {
      if (w.d.kind === 'cap') { add(M4.mul(h, M4.S(1.07, 1, 1.07)), tc(w), { g: 'P', clip: [1.38, 2] }); const p = skin(1.39, 0, .02); part(h, p[0], p[1], p[2] + .1, .24, .022, .18, tc(w, 1), -.25); part(h, 0, 1.62, 0, .04, .03, .04, tc(w, 1)); }
      if (w.d.kind === 'bandana') { add(M4.mul(h, M4.S(1.06, 1, 1.06)), tc(w), { g: 'P', clip: [1.27, 1.36], st: w.tier >= 2 ? 60 : 0, c2: C.white, smask: 9, wav: 0 }); const p = skin(1.31, Math.PI, .04); [-1, 1].forEach(s => part(h, p[0] + .05 * s, p[1] - .03, p[2], .06, .035, .03, tc(w), 0, 0, .6 * s)); }
      if (w.d.kind === 'beanie') { add(M4.mul(h, M4.S(1.08, 1, 1.08)), tc(w), { g: 'P', clip: [1.24, 2], st: 30, c2: tc(w, 1), smask: 9, wav: 0 }); const pm = M4.mul(h, M4.mul(M4.T(0, 1.56, 0), M4.Rx(sw * .6))), r = w.d.bigPom ? .14 : .09; part(pm, 0, r * .7, 0, r, r, r, w.d.bigPom ? tc(w, 1) : C.white); if (w.d.bigPom) add(M4.mul(h, M4.S(1.11, 1, 1.11)), tc(w, 1), { g: 'P', clip: [1.24, 1.31] }); }
      if (w.d.kind === 'headband') { add(M4.mul(h, M4.mul(M4.T(0, 0, .1), M4.S(1.09, 1, .3))), tc(w), { g: 'P', clip: [1.3, 2] }); bow(M4.mul(h, M4.mul(M4.T(.25, 1.5, .2), M4.Rz(-.4))), .1, tc(w), tc(w, 1)); }
      if (w.d.kind === 'wreath') for (let i = 0; i < 12; i++) {
        const a = i * 2 * Math.PI / 12, p = skin(1.4, a, .03), fm = M4.mul(h, M4.mul(M4.T(p[0], p[1], p[2]), M4.Ry(a)));
        if (i % 2) part(fm, 0, 0, 0, .06, .03, .09, hex('#6fcf6a'), .3, 0, 0, { ol: .4 });
        else { for (let k2 = 0; k2 < 5; k2++) { const b = k2 * 2 * Math.PI / 5; part(fm, .045 * Math.cos(b), .045 * Math.sin(b), .02, .04, .04, .025, i % 4 ? tc(w) : tc(w, 1), 0, 0, 0, { ol: .3 }); } part(fm, 0, 0, .04, .025, .025, .02, C.gold, 0, 0, 0, { ol: 0 }); }
      }
    }
    if ((w = W('eyes')) && w.d.shape) [-1, 1].forEach(s => {
      const p = skin(1.22, .36 * s, .035), e = M4.mul(h, M4.mul(M4.T(p[0], p[1], p[2]), M4.Ry(.37 * s))), f = w.d.shape === 'heart' ? heart : star;
      f(e, .17, tc(w), { ol: .6 }); f(M4.mul(e, M4.T(0, 0, .03)), .13, w.d.dark ? C.dark : hex('#ffe3ef'), { ol: 0, gloss: 90 });
      if (s > 0) { const b = skin(1.23, 0, .03); part(h, b[0], b[1], b[2], .06, .015, .015, tc(w)); }
    });
    else if ((w = W('eyes'))) [-1, 1].forEach(s => {
      const p = skin(1.22, .36 * s, .035), e = M4.mul(h, M4.mul(M4.T(p[0], p[1], p[2]), M4.Ry(.37 * s)));
      add(M4.mul(e, M4.S(.135, .135, .012)), tc(w)); add(M4.mul(e, M4.mul(M4.T(0, 0, .006), M4.S(.11, .11, .012))), w.d.dark ? C.dark : hex('#e8f6ff'), { ol: 0, gloss: 90 });
      if (s > 0) { const b = skin(1.23, 0, .03); part(h, b[0], b[1], b[2], .06, .015, .015, tc(w)); }
    });
    if ((w = W('ears'))) { add(M4.mul(h, M4.S(1.1, 1, .16)), tc(w), { g: 'P', clip: [1.28, 2] }); [-1, 1].forEach(s => { const p = skin(1.18, 1.57 * s, .02); part(h, p[0], p[1], p[2], .07, .13, .13, tc(w)); part(h, p[0] + .04 * s, p[1], p[2], .03, .09, .09, tc(w, 1)); });
      if (w.d.catEars) [-1, 1].forEach(s => { const e = M4.mul(h, M4.mul(M4.T(.15 * s, 1.68, 0), M4.Rz(-.35 * s))); add(M4.mul(e, M4.S(.09, .12, .05)), tc(w), { g: 'K' }); add(M4.mul(e, M4.mul(M4.T(0, -.015, .03), M4.S(.055, .08, .02))), tc(w, 1), { g: 'K', ol: 0 }); }); }
    if (ch.includes('bow') || v.girl && !W('head') && !W('ears')) { const e = M4.mul(h, M4.T(.22, 1.43, .1)); [-1, 1].forEach(s => part(e, .065 * s, 0, 0, .075, .05, .035, C.pink2, 0, 0, .3 * s)); part(e, 0, 0, .02, .028, .028, .028, C.pink); }
    if (ch.includes('hat')) { const e = M4.mul(h, M4.mul(M4.T(-.05, 1.47, 0), M4.Rz(.2))); for (let i = 0; i < 6; i++) part(e, 0, .04 * i, 0, .13 - .02 * i, .03, .13 - .02 * i, i % 2 ? C.blue : C.gold); part(e, 0, .26, 0, .035, .035, .035, C.white); }
    return P;
  }

  /* the cat's room: rug, bed with a ball, a pot with a plant. It turns with the camera, so it stays put on screen while the cat spins */
  const ROOM = { rug: hex('#6c63ff'), rug2: hex('#8f88ff'), bed: hex('#ff8fae'), bed2: hex('#ffd1dc'), ball: hex('#ffd23f'), pot: hex('#e8875a'), soil: hex('#7a4a2a'), leaf: hex('#3fc56b'), leaf2: hex('#2fa857') };
  function room(P, v, t) {
    const add = (m, c, o) => P.push(Object.assign({ m, c }, o));
    const base = M4.Ry(v.yaw), at = (x, y, z) => M4.mul(base, M4.T(x, y, z));
    const blob = (m, sx, sy, sz, c, o) => add(M4.mul(m, M4.S(sx, sy, sz)), c, o);
    blob(at(0, -.03, 0), 1.45, .03, 1.05, ROOM.rug, { ol: .6 });
    blob(at(0, -.02, 0), 1.2, .03, .86, ROOM.rug2, { ol: 0 });
    /* bed: a round cushion rim with a soft pillow inside, and a ball */
    const bed = at(-1.55, 0, -.75);
    blob(M4.mul(bed, M4.T(0, .002, 0)), .78, .001, .66, C.dark, { sh: .16, ol: 0 });
    blob(M4.mul(bed, M4.T(0, .06, 0)), .5, .07, .42, ROOM.bed2, { ol: .6 });
    for (let i = 0; i < 14; i++) { const a = i * 2 * Math.PI / 14; blob(M4.mul(bed, M4.T(.52 * Math.sin(a), .15, .43 * Math.cos(a))), .2, .16, .2, ROOM.bed, { ol: .6 }); }
    const ball = at(-.95, .13, .55);
    blob(M4.mul(at(-.95, .002, .55), M4.T(0, 0, 0)), .2, .001, .16, C.dark, { sh: .2, ol: 0 });
    add(M4.mul(ball, M4.mul(M4.Rz(t * .2), M4.S(.13, .13, .13))), ROOM.ball, { st: 5, c2: hex('#ff6b6b'), smask: 9, wav: 0, gloss: 60 });
    /* a pot with a plant */
    const pot = at(1.55, 0, -.85);
    blob(M4.mul(pot, M4.T(0, .002, 0)), .5, .001, .4, C.dark, { sh: .18, ol: 0 });
    add(M4.mul(pot, M4.S(.55, .7, .55)), ROOM.pot, { g: 'POT' });
    blob(M4.mul(pot, M4.T(0, .37, 0)), .25, .03, .25, ROOM.soil, { ol: 0 });
    for (let i = 0; i < 7; i++) {
      const a = i * 2 * Math.PI / 7 + .3, lean = .35 + .15 * (i % 2), sway = Math.sin(t * 1.3 + i) * .04;
      const lm = M4.mul(pot, M4.mul(M4.T(0, .38, 0), M4.mul(M4.Ry(a), M4.Rx(lean + sway))));
      add(M4.mul(lm, M4.mul(M4.T(0, .32 + .06 * (i % 3), 0), M4.S(.07, .34 + .06 * (i % 3), .03))), i % 2 ? ROOM.leaf : ROOM.leaf2, { g: 'K', ol: .6 });
    }
  }

  /* the camera, shared by drawing and by view.layout() */
  function camera(v, w, h) {
    const size = v.stage === 0 ? 1 : .72 + .03 * Math.min(v.stage, 9);
    const head = v.focus === 'head' && v._head;
    const tgt = head ? [head[0], head[1] + .02, head[2]] : [0, .82 * size, 0];
    const dist = head ? (v.headDist || 1.7) : v.dist;
    const eye = [tgt[0] + dist * Math.sin(v.yaw) * Math.cos(v.pitch), tgt[1] + dist * Math.sin(v.pitch), tgt[2] + dist * Math.cos(v.yaw) * Math.cos(v.pitch)];
    return { VP: M4.mul(M4.persp(.62, w / h, .1, 50), M4.look(eye, tgt, [0, 1, 0])), eye, tgt, dist, size };
  }

  function renderer(canvas, keep) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false, preserveDrawingBuffer: !!keep });
    if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    const aP = gl.getAttribLocation(pr, 'p'), aN = gl.getAttribLocation(pr, 'n');
    gl.enableVertexAttribArray(aP); if (aN >= 0) gl.enableVertexAttribArray(aN);
    const mesh = {};
    for (const k in SHAPES) {
      const s = SHAPES[k](), b = { n: s.idx.length, p: gl.createBuffer(), q: gl.createBuffer(), i: gl.createBuffer() };
      gl.bindBuffer(gl.ARRAY_BUFFER, b.p); gl.bufferData(gl.ARRAY_BUFFER, s.pos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, b.q); gl.bufferData(gl.ARRAY_BUFFER, s.nrm, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, s.idx, gl.STATIC_DRAW);
      mesh[k] = b;
    }
    const U = {}; ['M', 'VP', 'NM', 'ow', 'col', 'col2', 'L', 'eye', 'line', 'glow', 'clip', 'clipx', 'stripe', 'smask', 'wav', 'gloss', 'sh'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    let bound = null;
    const use = k => {
      if (bound === k) return mesh[k]; bound = k; const b = mesh[k];
      gl.bindBuffer(gl.ARRAY_BUFFER, b.p); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
      if (aN >= 0) { gl.bindBuffer(gl.ARRAY_BUFFER, b.q); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); return b;
    };
    return {
      gl,
      draw(v, w, h, dpr) {
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const parts = cat(v, v.t);
        if (v.room) room(parts, v, v.t);
        const { VP, eye, tgt, dist } = camera(v, w, h);
        gl.uniformMatrix4fv(U.VP, false, VP); gl.uniform3fv(U.eye, eye);
        const ed = norm([eye[0] - tgt[0], eye[1] - tgt[1], eye[2] - tgt[2]]);
        gl.uniform3fv(U.L, norm([ed[0] + .8 * Math.cos(v.yaw), ed[1] + 1.4, ed[2] - .8 * Math.sin(v.yaw)]));
        gl.uniform1f(U.glow, v.glow);
        const ow = (.011 * (4.3 / Math.max(1.2, dist)) * Math.max(1, 360 / Math.max(h / dpr, 1)) * .55 + .006) * (dist / 4.3);
        for (const p of parts) {
          const b = use(p.g || 'S');
          gl.uniformMatrix4fv(U.M, false, p.m); gl.uniformMatrix3fv(U.NM, false, nmat(p.m));
          gl.uniform2fv(U.clip, p.clip || [-9, 9]); gl.uniform2fv(U.clipx, p.clipx || [-9, 9]);
          gl.uniform1f(U.stripe, p.st || 0); gl.uniform3fv(U.col2, p.c2 || p.c); gl.uniform1f(U.smask, p.smask == null ? 9 : p.smask); gl.uniform1f(U.wav, p.wav || 0);
          gl.uniform1f(U.gloss, p.gloss || 22);
          if (p.sh) {
            gl.enable(gl.BLEND); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.uniform1f(U.sh, p.sh); gl.uniform1f(U.ow, 0); gl.uniform1f(U.line, 0);
            gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0);
            gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.uniform1f(U.sh, 0); continue;
          }
          const ol = p.ol == null ? 1 : p.ol;
          if (ol > 0) {
            gl.cullFace(gl.FRONT); gl.uniform1f(U.ow, ow * ol); gl.uniform1f(U.line, 1); gl.uniform3fv(U.col, C.line);
            gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0);
          }
          gl.cullFace(gl.BACK); gl.uniform1f(U.ow, 0); gl.uniform1f(U.line, 0); gl.uniform3fv(U.col, p.c);
          gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0);
        }
      }
    };
  }

  /* heights of the body areas, in the cat's own units */
  const ZONE_Y = { top: 1.62, face: 1.24, neck: .92, body: .62, waist: .3, feet: .06 };
  const fresh = () => ({ stage: 0, charms: [], yaw: 0, pitch: .12, dist: 4.3, spin: 0, jump: 0, jumpSpin: 0, timeScale: 1, glow: 0, power: false, talk: false, waveT: 0, t: 0, jig: 0, jigV: 0, swing: 0, swingV: 0 });
  /* springs: the tummy wobbles after landing, hanging things swing when the cat moves */
  function physics(v, dt, spinVel) {
    v.jigV += (-70 * v.jig - 6 * v.jigV) * dt; v.jig += v.jigV * dt;
    v.swingV += (-30 * v.swing - 3 * v.swingV) * dt - (spinVel - (v._sv || 0)) * .9; v.swing += v.swingV * dt; v._sv = spinVel;
    v.swing = Math.max(-.9, Math.min(.9, v.swing));
  }
  function create(canvas, o) {
    o = o || {};
    const R = renderer(canvas);
    if (!R) return null;
    const v = Object.assign(fresh(), { auto: !o.interactive, focus: o.focus || 'body', seed: Math.random() * 3 });
    let alive = true, last = performance.now(), vy = 0, vp = 0, drag = null, prevSpin = 0, prevJ = 0;
    if (o.interactive) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener('pointermove', e => {
        if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
        vy = -dx * .012; vp = o.yawOnly ? 0 : dy * .008; v.yaw += vy; v.pitch = Math.max(-.5, Math.min(.9, v.pitch + vp));
      });
      const up = () => { if (drag && drag.moved < 8) { const r = Math.random(); r < .4 ? view.burst(.6) : r < .7 ? view.wave() : (v.jigV += 3.5); o.onTap && o.onTap(); } drag = null; };
      canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => drag = null);
    }
    const view = {
      v,
      set(p) { Object.assign(v, p); },
      burst(spin) { v.jump = .0001; v.jumpSpin = spin == null ? Math.PI * 2 : spin; v.jigV -= 2.5; },
      wave() { v.waveT = .0001; },
      /* where things are on screen, in CSS pixels of the canvas: the feet, the floor line where the back wall
         stands, the cat's width, and the height of each body area (for the wardrobe buttons) */
      layout() {
        const w = canvas.clientWidth, hh = canvas.clientHeight; if (!w || !hh) return null;
        const c = camera(v, w, hh), pr = q => { const m = c.VP, x = m[0] * q[0] + m[4] * q[1] + m[8] * q[2] + m[12], y = m[1] * q[0] + m[5] * q[1] + m[9] * q[2] + m[13], ww = m[3] * q[0] + m[7] * q[1] + m[11] * q[2] + m[15]; return [(x / ww * .5 + .5) * w, (.5 - y / ww * .5) * hh]; };
        const g = Math.min(v.stage, 9) / 9, fat = .92 + .16 * g, s = c.size, back = [-2.4 * Math.sin(v.yaw), 0, -2.4 * Math.cos(v.yaw)];
        const zones = {}; for (const [k, y] of Object.entries(ZONE_Y)) zones[k] = pr([0, y * s, 0])[1];
        return { cx: pr([0, 0, 0])[0], feet: pr([0, 0, 0])[1], floor: pr(back)[1], cw: 2 * Math.abs(pr([.72 * fat * s * Math.cos(v.yaw), .4 * s, -.72 * fat * s * Math.sin(v.yaw)])[0] - pr([0, .4 * s, 0])[0]), zones };
      },
      destroy() { alive = false; const ext = R.gl.getExtension('WEBGL_lose_context'); ext && ext.loseContext(); }
    };
    function frame(now) {
      if (!alive || !canvas.isConnected) { alive = false; return; }
      const dt = Math.min(.05, (now - last) / 1000) * v.timeScale; last = now;
      v.t += dt;
      if (v.jump > 0) { v.jump += dt * 1.6 / Math.max(.3, v.timeScale) * Math.max(.3, v.timeScale); if (v.jump >= 1) { v.jump = 0; v.jigV += 4.5; } }
      if (v.waveT > 0) { v.waveT += dt * .6; if (v.waveT >= 1) v.waveT = 0; }
      if (!drag) { v.yaw += vy; vy *= .94; v.pitch += vp; vp *= .9; v.pitch = Math.max(-.5, Math.min(.9, v.pitch)); }
      if (v.auto) v.spin = Math.sin(v.t * .5) * .5;
      const spinNow = v.spin + (v.jump > 0 ? v.jumpSpin * v.jump : 0) - v.yaw, jNow = v.jump > 0 ? Math.sin(v.jump * Math.PI) : 0;
      if (dt > 0) physics(v, dt, (spinNow - prevSpin) / dt * .05 + (jNow - prevJ) / dt * .08);
      prevSpin = spinNow; prevJ = jNow;
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (w && h && !document.hidden) R.draw(v, w, h, dpr);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return view;
  }

  let shotR = null, shotC = null;
  function shot(look, w, h) {
    w = w || 240; h = h || 280;
    if (!shotC) { shotC = document.createElement('canvas'); shotR = renderer(shotC, true); }
    if (!shotR) return '';
    const v = Object.assign(fresh(), { dist: 4.4, pitch: .1, yaw: -.35, t: 1.2 }, look || {});
    shotR.draw(v, w, h, 1);
    return shotC.toDataURL('image/png');
  }
  window.Pet3D = { create, shot, WEAR };
})();
