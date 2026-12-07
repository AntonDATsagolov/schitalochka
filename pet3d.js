/* Pet3D: a small cartoon (toon-shaded, outlined) 3D baby dragon drawn with plain WebGL.
   Everything is made of ellipsoids, so there are no model files to load and it works offline.
   Pet3D.create(canvas, {interactive, onTap}) -> view with:
     view.set({stage, charms})   stage 0 = egg, 1.. = grows; charms = ['bow','scarf','hat','star']
     view.burst()                jump with a spin (used when the pet gets power)
     view.v                      live parameters: timeScale, glow, dist, yaw, pitch, auto
     view.destroy()                                                                        */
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
  /* inverse-transpose of the upper 3x3: turns normals of scaled parts the right way */
  function nmat(m) {
    const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
    const C = [[e * i - h * f, -(b * i - h * c), b * f - e * c], [-(d * i - g * f), a * i - g * c, -(a * f - d * c)], [d * h - g * e, -(a * h - g * b), a * e - d * b]];
    const det = a * C[0][0] + d * C[0][1] + g * C[0][2] || 1, n = new Float32Array(9);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) n[k * 3 + r] = C[r][k] / det;
    return n;
  }
  const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const C = {
    body: hex('#8fe3bd'), body2: hex('#b6f0d4'), belly: hex('#fff3cf'), horn: hex('#ffd36b'), wing: hex('#c4a9ff'),
    dark: hex('#2b2340'), white: hex('#ffffff'), pink: hex('#ff9fbe'), pink2: hex('#ff5c8a'), spike: hex('#67c79a'),
    egg: hex('#fff6e2'), red: hex('#ff6b6b'), gold: hex('#ffc93c'), blue: hex('#6fb6ff'), line: hex('#3a2a55')
  };

  const VS = `attribute vec3 p;attribute vec3 n;uniform mat4 M,VP;uniform mat3 NM;uniform float ow;varying vec3 vn,vw,vo;
  void main(){vo=p;vec4 w=M*vec4(p,1.);vn=normalize(NM*n);w.xyz+=vn*ow;vw=w.xyz;gl_Position=VP*w;}`;
  const FS = `precision mediump float;uniform vec3 col,col2,L,eye;uniform vec2 clip;uniform float line,glow,stripe;varying vec3 vn,vw,vo;
  void main(){if(vo.y<clip.x||vo.y>clip.y)discard;if(line>.5){gl_FragColor=vec4(col,1.);return;}
   vec3 base=stripe>0.&&fract(vo.y*stripe)>.5?col2:col;
   vec3 N=normalize(vn),V=normalize(eye-vw),Ld=normalize(L);float d=dot(N,Ld);
   float t=d>.5?1.:(d>0.?.8:.62);
   float rim=step(.62,pow(1.-max(dot(N,V),0.),2.))*.28;
   float sp=step(.965,max(dot(reflect(-Ld,N),V),0.))*.45;
   vec3 c=base*t+rim+sp+glow*vec3(1.,.85,.55)*(.35+.65*pow(1.-max(dot(N,V),0.),1.5));
   gl_FragColor=vec4(c,1.);}`;

  function sphere(LAT, LON) {
    const pos = [], idx = [];
    for (let i = 0; i <= LAT; i++) {
      const th = i * Math.PI / LAT;
      for (let j = 0; j <= LON; j++) { const ph = j * 2 * Math.PI / LON; pos.push(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)); }
    }
    for (let i = 0; i < LAT; i++) for (let j = 0; j < LON; j++) { const a = i * (LON + 1) + j, b = a + LON + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    /* make sure triangles face outwards (counter-clockwise seen from outside) */
    const t0 = (LAT >> 1) * LON * 2,  /* a triangle in the middle row (the poles are degenerate) */ P = k => [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]];
    const i0 = idx[t0 * 3], i1 = idx[t0 * 3 + 1], i2 = idx[t0 * 3 + 2], A = P(i0), B = P(i1), Cc = P(i2);
    const nrm = cross([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2]]);
    if (dot(nrm, A) < 0) for (let k = 0; k < idx.length; k += 3) { const s = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = s; }
    return { pos: new Float32Array(pos), idx: new Uint16Array(idx) };
  }

  /* the dragon: list of {m: matrix, c: colour} for this moment */
  const GIRL = { body: hex('#ffb6d5'), body2: hex('#ffd3e6'), spike: hex('#ff86b8'), wing: hex('#b9a4ff') };
  const BOY = { body: hex('#8fe3bd'), body2: hex('#b6f0d4'), spike: hex('#67c79a'), wing: hex('#c4a9ff') };
  function dragon(v, t) {
    Object.assign(C, v.girl ? GIRL : BOY);
    const P = [], st = v.stage, k = Math.min(st, 9), ch = v.charms || [], wr = v.wear || {};
    const add = (m, c, o) => P.push(Object.assign({ m, c }, o));
    const part = (par, x, y, z, sx, sy, sz, c, rx, ry, rz, o) => {
      let m = M4.mul(par, M4.T(x, y, z));
      if (ry) m = M4.mul(m, M4.Ry(ry)); if (rx) m = M4.mul(m, M4.Rx(rx)); if (rz) m = M4.mul(m, M4.Rz(rz));
      add(M4.mul(m, M4.S(sx, sy, sz)), c, o); return m;
    };
    const W = (slot) => wr[slot] && WEAR[wr[slot].id] ? { d: WEAR[wr[slot].id], tier: wr[slot].tier || 1 } : null;
    const tc = (w, i) => hex(w.d.tiers[Math.min(w.tier, w.d.tiers.length) - 1][i || 0]);
    const j = v.jump > 0 ? Math.sin(v.jump * Math.PI) : 0;
    const size = st === 0 ? 1 : .78 + .045 * k, breath = 1 + Math.sin(t * 2.2) * .02;
    let root = M4.mul(M4.T(0, j * .9, 0), M4.Ry(v.spin + (v.jump > 0 ? v.jumpSpin * v.jump : 0)));
    root = M4.mul(root, M4.S(size, size * breath, size));
    if (st === 0) {
      const w = Math.sin(t * 3) * .09 * Math.max(0, Math.sin(t * .8));
      const egg = M4.mul(root, M4.mul(M4.T(0, .05, 0), M4.Rz(w)));
      part(egg, 0, .75, 0, .6, .78, .6, C.egg);
      [[.35, .95, .42], [-.38, .62, .4], [.05, 1.3, .3], [-.2, .35, -.5], [.48, .45, -.2], [-.3, 1.1, -.35], [.15, .55, .55]].forEach(([x, y, z]) => {
        const d = norm([x / .6, (y - .75) / .78, z / .6]);
        part(egg, d[0] * .6 * .93, .75 + d[1] * .78 * .93, d[2] * .6 * .93, .13, .13, .13, C.body);
      });
      return P;
    }
    const flapSpeed = v.sleep ? 0 : v.power ? 9 : 2.6, flap = v.sleep ? -.25 : Math.sin(t * flapSpeed) * .35;
    /* tail */
    for (let i = 0; i < 5; i++) {
      const wag = Math.sin(t * 3 - i * .5) * .35 * (i / 4);
      part(root, Math.sin(wag) * .2 * i, .3 + .05 * i * i * .2, -.42 - .15 * i, .2 - .03 * i, .19 - .028 * i, .2 - .03 * i, C.body);
      if (i === 4) part(root, Math.sin(wag) * .2 * i, .4, -1.08, .07, .13, .07, k >= 4 ? C.spike : C.horn, -.6);
    }
    /* wings */
    if (st >= 3) {
      const ws = .55 + .055 * Math.min(k, 9);
      [-1, 1].forEach(s => {
        let m = M4.mul(root, M4.T(.28 * s, 1.0, -.3));
        m = M4.mul(m, M4.Ry(s * (.55 + flap))); m = M4.mul(m, M4.Rz(s * .45));
        add(M4.mul(M4.mul(m, M4.T(.4 * ws * s, 0, 0)), M4.S(.44 * ws, .28 * ws, .035)), C.wing);
        add(M4.mul(M4.mul(m, M4.T(.72 * ws * s, .12 * ws, 0)), M4.S(.16 * ws, .2 * ws, .045)), C.wing);
      });
    }
    /* body */
    part(root, 0, .62, 0, .52, .6, .48, C.body);
    part(root, 0, .58, .2, .37, .45, .31, C.belly);
    [-1, 1].forEach(s => {
      part(root, .26 * s, .1, .12, .17, .1, .22, C.body);
      part(root, .46 * s, .8, .18, .11, .2, .11, C.body, .3 + Math.sin(t * 2 + s) * .15, 0, -.5 * s);
    });
    if (st >= 4) for (let i = 0; i < 4; i++) part(root, 0, 1.05 - .2 * i, -.44 + .03 * i - (i === 0 ? .02 : 0), .05, .1, .1, C.spike, -.7);
    const arms = [-1, 1].map(s => { let m = M4.mul(root, M4.T(.46 * s, .8, .18)); m = M4.mul(m, M4.Rx(.3 + Math.sin(t * 2 + s) * .15)); return M4.mul(m, M4.Rz(-.5 * s)); });
    let w;
    if ((w = W('torso'))) {
      const d = w.d, sh = { clip: [d.lo, .86], st: d.stripe || (w.tier >= 2 && d.stripe2 ? d.stripe2 : 0), c2: hex(d.tiers[Math.min(w.tier, d.tiers.length) - 1][1] || '#ffffff') };
      part(root, 0, .62, .005, .52 * 1.05 * d.fat, .6 * 1.035, .48 * 1.13 * d.fat, tc(w), 0, 0, 0, sh);
      if (d.sleeve) arms.forEach(m => add(M4.mul(m, M4.S(.11 * 1.25, .2 * 1.06, .11 * 1.25)), tc(w), { clip: [d.sleeve, 1.1], st: sh.st, c2: sh.c2 }));
      if (d.collar) part(root, 0, 1.08, .03, .44, .07, .4, tc(w, 1));
      if (d.zip) part(root, 0, .66, .53, .02, .3, .02, hex('#3a2a55'));
      if (w.tier >= 3) part(root, .2, .88, .49, .07, .07, .02, C.gold);
    }
    if ((w = W('legs'))) {
      part(root, 0, .62, .005, .52 * 1.075, .6 * 1.04, .48 * 1.15, tc(w), 0, 0, 0, { clip: [-1.1, -.3] });
      if (w.d.long) [-1, 1].forEach(s => part(root, .26 * s, .13, .12, .19, .12, .24, tc(w), 0, 0, 0, { clip: [.1, 1.1] }));
    }
    if ((w = W('waist'))) { part(root, 0, .62, .005, .52 * 1.1, .6 * 1.04, .48 * 1.17, tc(w), 0, 0, 0, { clip: [-.36, -.24] }); part(root, 0, .44, .565, .07, .045, .02, C.gold); }
    if ((w = W('feet'))) [-1, 1].forEach(s => { part(root, .26 * s, .11, .13, .19, .12, .245, hex('#ffffff')); part(root, .26 * s, .11, .13, .2, .125, .255, tc(w), 0, 0, 0, { clip: [-1.1, -.35] }); if (w.tier >= 2) part(root, .26 * s + .17 * s, .14, .12, .02, .05, .12, tc(w, 1)); });
    if ((w = W('back'))) { part(root, 0, .72, -.5, .36, .42, .2, tc(w)); part(root, 0, .9, -.55, .34, .12, .19, tc(w, 1)); part(root, 0, .6, -.68, .2, .14, .05, tc(w, 1));
      if (wr.charm) part(root, .26, .45, -.66, .06, .06, .06, C.gold); }
    if ((w = W('wrist'))) { add(M4.mul(arms[1], M4.S(.11 * 1.2, .2 * 1.05, .11 * 1.2)), tc(w), { clip: [-.7, -.45] }); add(M4.mul(arms[1], M4.mul(M4.T(0, -.115, .12), M4.S(.06, .05, .02))), C.white); }
    if ((w = W('neck'))) {
      if (w.d.kind === 'scarf') { part(root, 0, 1.08, .02, .5, .1, .46, tc(w), 0, 0, 0, { st: w.tier >= 2 ? 22 : 0, c2: hex('#ffffff') }); part(root, .18, .93, .4, .08, .18, .04, tc(w), .2, 0, .2); }
      if (w.d.kind === 'kerchief') { part(root, 0, 1.08, .02, .47, .06, .44, tc(w)); part(root, 0, .95, .46, .2, .2, .04, tc(w), .25); }
      if (w.d.kind === 'bowtie') { [-1, 1].forEach(s => part(root, .09 * s, 1.03, .47, .09, .06, .04, tc(w), 0, 0, .3 * s)); part(root, 0, 1.03, .49, .035, .035, .035, tc(w, 1)); }
    }
    if (ch.includes('scarf')) { part(root, 0, 1.08, .02, .5, .1, .46, C.red); part(root, .18, .93, .4, .08, .18, .04, C.red, .2, 0, .2); }
    if (ch.includes('star')) part(root, 0, .97, .5, .09, .09, .035, C.gold);
    /* head */
    const hs = 1.12 - .025 * k;
    let h = M4.mul(root, M4.T(0, 1.34, .05));
    h = M4.mul(h, M4.Rz(v.sleep ? .18 : Math.sin(t * 1.3) * .07)); h = M4.mul(h, M4.Rx(v.sleep ? .32 + Math.sin(t * 1.2) * .03 : Math.sin(t * .9) * .05 - (v.power ? .15 : 0)));
    h = M4.mul(h, M4.S(hs, hs, hs));
    part(h, 0, 0, 0, .56, .5, .5, C.body);
    part(h, 0, -.12, .38, .3, .2, .2, C.body2);
    [-1, 1].forEach(s => part(h, .08 * s, -.07, .565, .025, .02, .02, C.dark));
    const blink = v.sleep ? .1 : (t % 3.7) < .13 ? .12 : 1, happy = v.power ? .55 : 1;
    [-1, 1].forEach(s => {
      part(h, .2 * s, .06, .42, .13, .16 * blink * happy, .08, C.white);
      part(h, .2 * s, .04, .47, .085, .11 * blink * happy, .05, C.dark);
      if (!v.sleep) part(h, .17 * s, .1, .515, .03, .035 * blink, .015, C.white);
      part(h, .32 * s, -.09, .39, .08, .05, .03, C.pink);
      if (st >= 2) part(h, .2 * s, .44, -.05, .07, .16 + .015 * k, .07, C.horn, 0, 0, -.3 * s);
      part(h, .5 * s, .05, -.05, .04, .15, .12, C.wing, 0, 0, .6 * s);
    });
    part(h, 0, -.2, .555, v.power ? .09 : .06, v.power ? .04 : .015, .012, C.dark);
    if (v.girl) [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) part(h, (.13 + .06 * i) * s, .2 - .015 * i, .47 - .04 * i, .012, .05, .012, C.dark, 0, 0, (.5 - .45 * i) * s); });
    if ((w = W('head'))) {
      if (w.d.kind === 'cap') { part(h, 0, .01, 0, .59, .53, .53, tc(w), 0, 0, 0, { clip: [.3, 1.1] }); part(h, 0, .2, .45, .3, .03, .22, tc(w, 1), -.12); part(h, 0, .53, 0, .05, .04, .05, tc(w, 1)); }
      if (w.d.kind === 'bandana') { part(h, 0, .01, 0, .585, .525, .525, tc(w), 0, 0, 0, { clip: [.22, .55], st: w.tier >= 2 ? 30 : 0, c2: hex('#ffffff') }); [-1, 1].forEach(s => part(h, .08 * s, .2, -.52, .08, .05, .05, tc(w), 0, 0, .5 * s)); }
      if (w.d.kind === 'beanie') { part(h, 0, .02, 0, .6, .55, .55, tc(w), 0, 0, 0, { clip: [.25, 1.1], st: 14, c2: hex(w.d.tiers[Math.min(w.tier, w.d.tiers.length) - 1][1]) }); part(h, 0, .58, 0, .1, .1, .1, C.white); }
    }
    if ((w = W('eyes'))) [-1, 1].forEach(s => { part(h, .2 * s, .06, .52, .17, .17, .015, tc(w)); part(h, .2 * s, .06, .53, .14, .14, .015, w.d.dark ? hex('#2b2340') : hex('#e8f6ff')); if (s > 0) part(h, 0, .08, .54, .07, .02, .015, tc(w)); });
    if ((w = W('ears'))) { part(h, 0, .02, 0, .62, .58, .07, tc(w), 0, 0, 0, { clip: [.3, 1.1] }); [-1, 1].forEach(s => { part(h, .57 * s, .02, 0, .09, .17, .17, tc(w)); part(h, .62 * s, .02, 0, .04, .12, .12, tc(w, 1)); }); }
    if (ch.includes('bow')) { [-1, 1].forEach(s => part(h, .14 * s, .43, .12, .13, .09, .05, C.pink, 0, 0, .3 * s)); part(h, 0, .43, .15, .05, .05, .05, C.pink2); }
    if (ch.includes('hat')) { for (let i = 0; i < 6; i++) part(h, -.12, .46 + .075 * i, -.02, .2 - .03 * i, .05, .2 - .03 * i, i % 2 ? C.blue : C.gold, 0, 0, .25); part(h, -.24, .9, -.02, .06, .06, .06, C.white); }
    return P;
  }

  /* clothes catalogue (looks only). tiers = colours of upgrades 1..3: [main, accent] */
  const WEAR = {
    sneakers: { slot: 'feet', tiers: [['#ff6b6b', '#ffffff'], ['#3d8bff', '#ffd23f'], ['#2b2340', '#ffc93c']] },
    shorts: { slot: 'legs', tiers: [['#3d8bff'], ['#2fb04a'], ['#6c63ff']] },
    pants: { slot: 'legs', long: true, tiers: [['#4a5fd8'], ['#2b2340'], ['#8a5a36']] },
    tank: { slot: 'torso', lo: -.05, fat: 1, tiers: [['#ffd23f', '#ff8a00'], ['#ff5c8a', '#ffffff'], ['#3fc56b', '#ffffff']], stripe2: 18 },
    tshirt: { slot: 'torso', lo: -.25, fat: 1, sleeve: .1, tiers: [['#ffffff', '#ff5c8a'], ['#ff8a00', '#ffffff'], ['#6c63ff', '#ffd23f']], stripe2: 16 },
    sweater: { slot: 'torso', lo: -.3, fat: 1.02, sleeve: -.6, collar: true, stripe: 14, tiers: [['#ff5c8a', '#ffd3e6'], ['#3d8bff', '#ffffff'], ['#a45cff', '#ffd23f']] },
    jacket: { slot: 'torso', lo: -.32, fat: 1.04, sleeve: -.65, collar: true, zip: true, tiers: [['#e0304a', '#2b2340'], ['#2b2340', '#ff8a00'], ['#19c3c3', '#ffffff']] },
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
    watch: { slot: 'wrist', tiers: [['#2b2340'], ['#3d8bff'], ['#ffc93c']] }
  };
  function create(canvas, o) {
    o = o || {};
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    const sp = sphere(18, 26), vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, sp.pos, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, sp.idx, gl.STATIC_DRAW);
    const aP = gl.getAttribLocation(pr, 'p'), aN = gl.getAttribLocation(pr, 'n');
    gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
    if (aN >= 0) { gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0); }
    const U = {}; ['M', 'VP', 'NM', 'ow', 'col', 'col2', 'L', 'eye', 'line', 'glow', 'clip', 'stripe'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);

    const v = { stage: 0, charms: [], yaw: 0, pitch: .12, dist: 4.3, spin: 0, jump: 0, jumpSpin: 0, timeScale: 1, glow: 0, power: false, auto: !o.interactive, t: 0 };
    let alive = true, last = performance.now(), vy = 0, vp = 0, drag = null;
    if (o.interactive) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener('pointermove', e => {
        if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
        vy = -dx * .012; vp = dy * .008; v.yaw += vy; v.pitch = Math.max(-.5, Math.min(.9, v.pitch + vp));
      });
      const up = () => { if (drag && drag.moved < 8) { view.burst(.6); o.onTap && o.onTap(); } drag = null; };
      canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => drag = null);
    }
    const view = {
      v,
      set(p) { Object.assign(v, p); },
      burst(spin) { v.jump = .0001; v.jumpSpin = spin == null ? Math.PI * 2 : spin; },
      destroy() { alive = false; const ext = gl.getExtension('WEBGL_lose_context'); ext && ext.loseContext(); }
    };
    function frame(now) {
      if (!alive || !canvas.isConnected) { alive = false; return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      v.t += dt * v.timeScale;
      if (v.jump > 0) { v.jump += dt * 1.6 * Math.max(.3, v.timeScale); if (v.jump >= 1) v.jump = 0; }
      if (!drag) { v.yaw += vy; vy *= .94; v.pitch += vp; vp *= .9; v.pitch = Math.max(-.5, Math.min(.9, v.pitch)); }
      if (v.auto) v.spin = Math.sin(v.t * .5) * .5;
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (w && h && !document.hidden) {
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const size = v.stage === 0 ? 1 : .78 + .045 * Math.min(v.stage, 9), tgt = [0, .95 * size, 0];
        const eye = [tgt[0] + v.dist * Math.sin(v.yaw) * Math.cos(v.pitch), tgt[1] + v.dist * Math.sin(v.pitch), tgt[2] + v.dist * Math.cos(v.yaw) * Math.cos(v.pitch)];
        const VP = M4.mul(M4.persp(.62, w / h, .1, 50), M4.look(eye, tgt, [0, 1, 0]));
        gl.uniformMatrix4fv(U.VP, false, VP); gl.uniform3fv(U.eye, eye);
        const ed = norm([eye[0] - tgt[0], eye[1] - tgt[1], eye[2] - tgt[2]]);
        gl.uniform3fv(U.L, norm([ed[0] + .7 * Math.cos(v.yaw) , ed[1] + 1.3, ed[2] - .7 * Math.sin(v.yaw)]));
        gl.uniform1f(U.glow, v.glow);
        const parts = dragon(v, v.t), ow = .022 * (4.3 / Math.max(2, v.dist)) * Math.max(1, 360 / Math.max(h / dpr, 1)) * .55 + .012;
        for (const p of parts) {
          gl.uniformMatrix4fv(U.M, false, p.m); gl.uniformMatrix3fv(U.NM, false, nmat(p.m));
          gl.uniform2fv(U.clip, p.clip || [-2, 2]); gl.uniform1f(U.stripe, p.st || 0); gl.uniform3fv(U.col2, p.c2 || p.c);
          gl.cullFace(gl.FRONT); gl.uniform1f(U.ow, ow); gl.uniform1f(U.line, 1); gl.uniform3fv(U.col, C.line);
          gl.drawElements(gl.TRIANGLES, sp.idx.length, gl.UNSIGNED_SHORT, 0);
          gl.cullFace(gl.BACK); gl.uniform1f(U.ow, 0); gl.uniform1f(U.line, 0); gl.uniform3fv(U.col, p.c);
          gl.drawElements(gl.TRIANGLES, sp.idx.length, gl.UNSIGNED_SHORT, 0);
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return view;
  }
  window.Pet3D = { create, WEAR };
})();
