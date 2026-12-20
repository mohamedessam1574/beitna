import * as THREE from 'three';
import * as T from './textures.js?v=5';

const H = 2.6;          // ارتفاع الحيطة
const CUT = 0.34;       // ارتفاع الحيطة لما تتقص
const mats = {};
const M = (color, o = {}) => {
  const k = color + JSON.stringify(o);
  return mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o }));
};
const geoCache = {};
const BG = (w, h, d) => { const k = `b${w},${h},${d}`; return geoCache[k] || (geoCache[k] = new THREE.BoxGeometry(w, h, d)); };
const CG = (rt, rb, h, s = 20) => { const k = `c${rt},${rb},${h},${s}`; return geoCache[k] || (geoCache[k] = new THREE.CylinderGeometry(rt, rb, h, s)); };
const SG = (r, w = 16, h = 12) => { const k = `s${r},${w},${h}`; return geoCache[k] || (geoCache[k] = new THREE.SphereGeometry(r, w, h)); };

function mesh(geo, mat, parent, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  parent && parent.add(m);
  return m;
}
// صندوق مرتكز على القاع
const box = (p, w, h, d, mat, x = 0, y = 0, z = 0, sh = true) => mesh(BG(w, h, d), mat, p, x, y + h / 2, z, sh);
const cyl = (p, rt, rb, h, mat, x = 0, y = 0, z = 0, s = 20) => mesh(CG(rt, rb, h, s), mat, p, x, y + h / 2, z);
const sph = (p, r, mat, x = 0, y = 0, z = 0) => mesh(SG(r), mat, p, x, y, z);

/* ---------------- العفش ---------------- */
const F = {
  sofa(col = '#5b7fa6') {
    const g = new THREE.Group(), m = M(col), c = M(new THREE.Color(col).offsetHSL(0, -0.05, 0.08).getStyle()), leg = M('#3b2a1e');
    [[-1, -.35], [1, -.35], [-1, .35], [1, .35]].forEach(([x, z]) => cyl(g, .04, .03, .12, leg, x, 0, z, 8));
    box(g, 2.3, .3, .95, m, 0, .12, 0);
    box(g, 2.3, .55, .22, m, 0, .4, -.37);
    box(g, .2, .32, .95, m, -1.05, .4, 0); box(g, .2, .32, .95, m, 1.05, .4, 0);
    [-.62, .62].forEach(x => box(g, 1.02, .14, .7, c, x, .42, .08));
    [-.62, .62].forEach(x => { const p = box(g, .9, .42, .14, c, x, .5, -.22); p.rotation.x = -.12; });
    box(g, .38, .3, .12, M('#e9b44c'), -.75, .56, -.1).rotation.z = .2;
    return g;
  },
  armchair(col = '#c0694e') {
    const g = new THREE.Group(), m = M(col), leg = M('#3b2a1e');
    [[-.38, -.33], [.38, -.33], [-.38, .33], [.38, .33]].forEach(([x, z]) => cyl(g, .035, .03, .14, leg, x, 0, z, 8));
    box(g, .95, .3, .9, m, 0, .14, 0);
    box(g, .95, .6, .2, m, 0, .44, -.35);
    box(g, .16, .3, .9, m, -.4, .44, 0); box(g, .16, .3, .9, m, .4, .44, 0);
    box(g, .62, .12, .62, M(new THREE.Color(col).offsetHSL(0, 0, .08).getStyle()), 0, .44, .05);
    return g;
  },
  coffeeTable() {
    const g = new THREE.Group(), w = M('#7a5232'), top = M('#8b5e3c', { roughness: .45 });
    box(g, 1.2, .05, .65, top, 0, .4, 0);
    [[-.52, -.26], [.52, -.26], [-.52, .26], [.52, .26]].forEach(([x, z]) => box(g, .05, .4, .05, w, x, 0, z));
    box(g, 1.1, .03, .55, w, 0, .12, 0);
    cyl(g, .06, .05, .1, M('#ffffff'), .25, .45, .05, 12);
    box(g, .25, .03, .18, M('#d9534f'), -.25, .45, 0);
    return g;
  },
  tvStand(scr) {
    const g = new THREE.Group(), w = M('#2f2a28', { roughness: .5 });
    box(g, 1.9, .5, .45, w, 0, 0, 0);
    box(g, .85, .38, .02, M('#3d3633'), -.45, .06, .23); box(g, .85, .38, .02, M('#3d3633'), .45, .06, .23);
    box(g, .3, .05, .2, M('#111'), 0, .5, 0);
    box(g, .06, .15, .06, M('#111'), 0, .55, -.02);
    box(g, 1.5, .88, .06, M('#0d0d0f', { roughness: .3 }), 0, .66, -.02);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.42, .8), scr);
    s.position.set(0, 1.1, .015); g.add(s);
    g.userData.screen = s;
    return g;
  },
  rug(tex, w, d) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(BG(w, .02, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
    m.position.y = .011; m.receiveShadow = true; g.add(m);
    return g;
  },
  floorLamp() {
    const g = new THREE.Group();
    cyl(g, .18, .2, .04, M('#222'), 0, 0, 0);
    cyl(g, .02, .02, 1.5, M('#222'), 0, .04, 0, 8);
    const shade = cyl(g, .16, .26, .32, M('#f3e6c8', { emissive: '#000' }), 0, 1.45, 0);
    g.userData.shade = shade;
    return g;
  },
  plant(s = 1) {
    const g = new THREE.Group();
    cyl(g, .2 * s, .15 * s, .35 * s, M('#c4683d'), 0, 0, 0, 14);
    cyl(g, .19 * s, .19 * s, .02, M('#4a3020'), 0, .34 * s, 0, 14);
    const lf = M('#3f8a3a', { flatShading: true }), lf2 = M('#57a64a', { flatShading: true });
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05, r = .12 * s;
      const l = mesh(new THREE.IcosahedronGeometry(.17 * s, 0), i % 2 ? lf : lf2, g, Math.cos(a) * r, .55 * s + (i % 3) * .14 * s, Math.sin(a) * r);
      l.scale.y = 1.4;
    }
    return g;
  },
  bookshelf() {
    const g = new THREE.Group(), w = M('#7a5232');
    box(g, 1.2, 1.9, .05, w, 0, 0, -.15);
    box(g, .05, 1.9, .35, w, -.58, 0, 0); box(g, .05, 1.9, .35, w, .58, 0, 0);
    const cols = ['#c0392b', '#2e86c1', '#f1c40f', '#27ae60', '#8e44ad', '#e67e22', '#ecf0f1', '#34495e'];
    for (let s = 0; s < 5; s++) {
      box(g, 1.15, .04, .35, w, 0, s * .45, 0);
      if (s === 4) continue;
      let x = -.52;
      while (x < .45) {
        const bw = .04 + Math.random() * .05, bh = .26 + Math.random() * .12;
        if (Math.random() < .85) box(g, bw, bh, .24, M(cols[(Math.random() * cols.length) | 0]), x + bw / 2, s * .45 + .04, 0);
        x += bw + .006;
      }
    }
    return g;
  },
  fridge() {
    const g = new THREE.Group(), m = M('#dfe3e6', { roughness: .3, metalness: .3 });
    box(g, .8, 1.9, .7, m, 0, 0, 0);
    box(g, .8, .01, .01, M('#999'), 0, 1.2, .355);
    box(g, .04, .5, .04, M('#888', { metalness: .8, roughness: .3 }), .32, 1.35, .37);
    box(g, .04, .4, .04, M('#888', { metalness: .8, roughness: .3 }), .32, .65, .37);
    [[-.2, 1.6, '#e74c3c'], [0, 1.5, '#f1c40f'], [-.1, 1.7, '#3498db']].forEach(([x, y, c]) => box(g, .08, .08, .02, M(c), x, y, .36));
    return g;
  },
  counter(w = 1.2, kind = 'plain') {
    const g = new THREE.Group();
    box(g, w, .86, .62, M('#f4efe6'), 0, 0, 0);
    box(g, w, .05, .66, M('#3e3a38', { roughness: .35 }), 0, .86, 0);
    box(g, w, .08, .55, M('#2c2826'), 0, 0, .05);
    const n = Math.max(1, Math.round(w / .6));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + .5) * (w / n);
      box(g, w / n - .03, .66, .01, M('#efe8dc'), x, .14, .315);
      box(g, .12, .02, .02, M('#9a9a9a', { metalness: .8 }), x, .72, .33);
    }
    if (kind === 'sink') {
      box(g, .6, .02, .42, M('#bfc5c9', { metalness: .7, roughness: .25 }), 0, .9, 0);
      box(g, .54, .02, .36, M('#8b9196', { metalness: .7, roughness: .3 }), 0, .905, 0);
      cyl(g, .02, .02, .3, M('#c0c0c0', { metalness: .9, roughness: .2 }), 0, .91, -.24, 8);
      box(g, .03, .03, .18, M('#c0c0c0', { metalness: .9, roughness: .2 }), 0, 1.2, -.16);
    }
    if (kind === 'stove') {
      box(g, .62, .02, .55, M('#111', { roughness: .2 }), 0, .91, 0);
      [[-.15, -.12], [.15, -.12], [-.15, .13], [.15, .13]].forEach(([x, z]) => cyl(g, .08, .08, .01, M('#444'), x, .93, z, 16));
      box(g, .6, .4, .01, M('#222', { roughness: .2 }), 0, .25, .32);
      const pot = cyl(g, .11, .1, .14, M('#b0b6bb', { metalness: .7, roughness: .3 }), -.15, .94, -.12, 16);
      g.userData.pot = pot;
    }
    return g;
  },
  upperCab(w) {
    const g = new THREE.Group();
    box(g, w, .7, .35, M('#f4efe6'), 0, 0, 0);
    const n = Math.max(1, Math.round(w / .6));
    for (let i = 0; i < n; i++) box(g, w / n - .03, .66, .01, M('#efe8dc'), -w / 2 + (i + .5) * (w / n), .02, .176);
    return g;
  },
  diningTable() {
    const g = new THREE.Group(), w = M('#8b5e3c', { roughness: .45 }), l = M('#5d3d25');
    box(g, 1.7, .06, 1.0, w, 0, .72, 0);
    [[-.75, -.42], [.75, -.42], [-.75, .42], [.75, .42]].forEach(([x, z]) => box(g, .06, .72, .06, l, x, 0, z));
    cyl(g, .12, .1, .05, M('#ffffff'), 0, .78, 0, 16);
    [[-.08, 0, '#e74c3c'], [.06, .04, '#f39c12'], [0, -.06, '#27ae60']].forEach(([x, z, c]) => sph(g, .05, M(c), x, .85, z));
    return g;
  },
  chair(col = '#5d3d25') {
    const g = new THREE.Group(), m = M(col);
    [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]].forEach(([x, z]) => box(g, .04, .45, .04, m, x, 0, z));
    box(g, .46, .05, .46, m, 0, .45, 0);
    box(g, .46, .5, .04, m, 0, .5, -.21);
    box(g, .4, .04, .4, M('#d9c3a5'), 0, .5, .02);
    return g;
  },
  bed(blanket = '#d96a6a') {
    const g = new THREE.Group(), w = M('#6e4a2f', { roughness: .55 });
    box(g, 1.9, .32, 2.15, w, 0, 0, 0);
    box(g, 2.0, 1.05, .12, w, 0, 0, -1.07);
    box(g, 1.8, .22, 2.0, M('#f7f3ee'), 0, .32, .02);
    const b = box(g, 1.86, .1, 1.35, M(blanket), 0, .5, .36);
    box(g, 1.86, .3, .06, M(blanket), 0, .25, 1.04);
    box(g, 1.86, .12, .3, M(new THREE.Color(blanket).offsetHSL(0, 0, .12).getStyle()), 0, .52, -.28);
    [-.45, .45].forEach(x => { const p = box(g, .7, .14, .4, M('#ffffff'), x, .54, -.78); p.rotation.x = -.25; });
    g.userData.blanket = b;
    return g;
  },
  nightstand() {
    const g = new THREE.Group(), w = M('#6e4a2f');
    box(g, .5, .5, .42, w, 0, 0, 0);
    box(g, .44, .18, .01, M('#7d563a'), 0, .27, .21);
    cyl(g, .07, .09, .04, M('#ddd'), 0, .5, 0, 12);
    cyl(g, .015, .015, .25, M('#bbb'), 0, .54, 0, 6);
    const shade = cyl(g, .1, .15, .18, M('#f3e6c8'), 0, .74, 0, 16);
    g.userData.shade = shade;
    return g;
  },
  wardrobe() {
    const g = new THREE.Group(), w = M('#8b6544', { roughness: .55 });
    box(g, 1.5, 2.15, .62, w, 0, 0, 0);
    box(g, .01, 2.0, .01, M('#4a3220'), 0, .08, .315);
    [-.06, .06].forEach(x => box(g, .03, .3, .03, M('#d4af37', { metalness: .8, roughness: .3 }), x, 1.0, .33));
    box(g, 1.55, .06, .66, M('#6e4a2f'), 0, 2.15, 0);
    return g;
  },
  dresser() {
    const g = new THREE.Group(), w = M('#8b6544');
    box(g, 1.1, .8, .45, w, 0, 0, 0);
    for (let i = 0; i < 3; i++) { box(g, 1.0, .22, .01, M('#7d563a'), 0, .06 + i * .25, .23); box(g, .14, .02, .03, M('#d4af37', { metalness: .8 }), 0, .17 + i * .25, .24); }
    box(g, .7, .8, .03, M('#6e4a2f'), 0, .8, -.2);
    box(g, .6, .7, .01, M('#cfe3ee', { roughness: .05, metalness: .9 }), 0, .85, -.18);
    return g;
  },
  toilet() {
    const g = new THREE.Group(), m = M('#ffffff', { roughness: .2 });
    cyl(g, .16, .2, .4, m, 0, 0, .05, 16);
    const bowl = cyl(g, .22, .18, .06, m, 0, .4, .08, 16); bowl.scale.z = 1.25;
    box(g, .42, .4, .18, m, 0, .4, -.22);
    box(g, .1, .03, .04, M('#bbb', { metalness: .8 }), .12, .8, -.12);
    return g;
  },
  bathSink() {
    const g = new THREE.Group(), m = M('#ffffff', { roughness: .2 });
    cyl(g, .08, .11, .75, m, 0, 0, 0, 14);
    const b = cyl(g, .28, .22, .14, m, 0, .75, 0, 18); b.scale.z = .75;
    cyl(g, .02, .02, .15, M('#c0c0c0', { metalness: .9, roughness: .2 }), 0, .88, -.15, 8);
    box(g, .6, .8, .03, M('#cfe3ee', { roughness: .05, metalness: .9 }), 0, 1.2, -.28);
    return g;
  },
  shower() {
    const g = new THREE.Group();
    box(g, 1.1, .1, 1.1, M('#ffffff', { roughness: .2 }), 0, 0, 0);
    const glass = M('#bfe3f2', { transparent: true, opacity: .25, roughness: .05 });
    const gl = box(g, 1.1, 1.9, .02, glass, 0, .1, .55, false); gl.castShadow = false;
    const gs = box(g, .02, 1.9, 1.1, glass, -.55, .1, 0, false); gs.castShadow = false;
    cyl(g, .015, .015, 1.0, M('#c0c0c0', { metalness: .9 }), .4, 1.1, -.48, 8);
    cyl(g, .1, .08, .03, M('#c0c0c0', { metalness: .9 }), .3, 2.05, -.4, 14);
    box(g, .3, .45, .02, M('#9fd3c7'), 0, 1.2, -.53);
    return g;
  },
  washer() {
    const g = new THREE.Group();
    box(g, .62, .85, .6, M('#f3f3f3', { roughness: .3 }), 0, 0, 0);
    const d = mesh(new THREE.TorusGeometry(.18, .03, 8, 24), M('#b0b0b0', { metalness: .6 }), g, 0, .42, .31);
    const gl = mesh(new THREE.CircleGeometry(.17, 24), M('#4b6b80', { roughness: .1 }), g, 0, .42, .305);
    box(g, .5, .08, .01, M('#ddd'), 0, .72, .305);
    g.userData.drum = gl;
    return g;
  },
  crib() {
    const g = new THREE.Group(), w = M('#f3d9b1'), p = M('#ffffff');
    const W = 1.3, D = .7;
    [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]].forEach(([x, z]) => box(g, .06, 1.0, .06, w, x, 0, z));
    box(g, W, .05, D, w, 0, .3, 0);
    box(g, W - .06, .12, D - .06, M('#ffe9f0'), 0, .35, 0);
    for (let i = 0; i <= 12; i++) { const x = -W / 2 + i * (W / 12); box(g, .025, .55, .025, p, x, .4, D / 2); box(g, .025, .55, .025, p, x, .4, -D / 2); }
    [D / 2, -D / 2].forEach(z => box(g, W, .04, .05, w, 0, .95, z));
    cyl(g, .01, .01, .6, M('#ddd'), 0, 1.0, 0, 6);
    ['#f6b5c5', '#a8d8f0', '#ffe08a'].forEach((c, i) => sph(g, .06, M(c), Math.cos(i * 2.1) * .18, 1.5, Math.sin(i * 2.1) * .18));
    return g;
  },
  teddy() {
    const g = new THREE.Group(), m = M('#b07a48');
    sph(g, .13, m, 0, .13, 0); sph(g, .09, m, 0, .3, 0);
    sph(g, .035, m, -.07, .38, 0); sph(g, .035, m, .07, .38, 0);
    sph(g, .03, M('#f2d0b0'), 0, .29, .075);
    return g;
  },
  toyBox() {
    const g = new THREE.Group();
    box(g, .7, .4, .45, M('#6fb7e9'), 0, 0, 0);
    box(g, .72, .05, .47, M('#f6b5c5'), 0, .4, 0);
    [['#e74c3c', -.2], ['#f1c40f', 0], ['#2ecc71', .22]].forEach(([c, x]) => box(g, .14, .14, .14, M(c), x, .45, 0));
    return g;
  },
  rocking() {
    const g = new THREE.Group(), w = M('#a5774f');
    [-.25, .25].forEach(x => { const r = mesh(new THREE.TorusGeometry(.5, .025, 6, 20, 1.4), w, g, x, .52, 0); r.rotation.set(0, Math.PI / 2, Math.PI + 0.87); });
    box(g, .56, .05, .5, w, 0, .38, 0);
    box(g, .56, .65, .05, w, 0, .4, -.25).rotation.x = -.15;
    box(g, .5, .06, .45, M('#f6b5c5'), 0, .43, 0);
    return g;
  },
  shelf() {
    const g = new THREE.Group(), w = M('#f3d9b1');
    box(g, .8, .9, .35, w, 0, 0, 0);
    const t = F.teddy(); t.position.set(-.15, .9, 0); g.add(t);
    box(g, .12, .2, .12, M('#a8d8f0'), .2, .9, 0);
    return g;
  },
  tree(s = 1, col = '#4c8c3a') {
    const g = new THREE.Group();
    cyl(g, .12 * s, .2 * s, 1.6 * s, M('#6b4a2e'), 0, 0, 0, 10);
    const lm = M(col, { flatShading: true }), lm2 = M(new THREE.Color(col).offsetHSL(0, 0, .07).getStyle(), { flatShading: true });
    [[0, 2.2, 0, 1.0], [.5, 1.9, .2, .7], [-.45, 2.0, -.2, .75], [.1, 2.8, -.1, .7], [-.2, 2.5, .45, .6]].forEach(([x, y, z, r], i) =>
      mesh(new THREE.IcosahedronGeometry(r * s, 1), i % 2 ? lm2 : lm, g, x * s, y * s, z * s));
    return g;
  },
  palm(s = 1) {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) { const c = cyl(g, .13 * s, .16 * s, .55 * s, M(i % 2 ? '#8a6a45' : '#7a5c3a'), Math.sin(i * .3) * .08, i * .5 * s, 0, 8); c.rotation.z = .04 * i; }
    const lf = M('#3f8a3a', { side: THREE.DoubleSide, flatShading: true });
    for (let i = 0; i < 7; i++) {
      const l = mesh(new THREE.ConeGeometry(.22 * s, 1.6 * s, 4), lf, g, 0, 3.1 * s, 0);
      l.geometry.translate(0, .8 * s, 0);
      l.rotation.set(1.15, i * (Math.PI * 2 / 7), 0, 'YXZ');
      l.scale.z = .25;
    }
    return g;
  },
  bush(s = 1) {
    const g = new THREE.Group(), m = M('#4f8f3f', { flatShading: true });
    [[0, .3, 0, .4], [.3, .25, .1, .3], [-.3, .25, -.05, .32]].forEach(([x, y, z, r]) => mesh(new THREE.IcosahedronGeometry(r * s, 1), m, g, x * s, y * s, z * s));
    return g;
  },
  flowerBed(w = 3, d = 1.1) {
    const g = new THREE.Group();
    box(g, w, .2, d, M('#9b6b47'), 0, 0, 0);
    box(g, w - .12, .03, d - .12, M('#5b3b26'), 0, .19, 0);
    const cols = ['#e74c3c', '#f1c40f', '#ff79a8', '#ffffff', '#9b59b6', '#ff9f43'];
    const heads = [];
    for (let i = 0; i < 26; i++) {
      const x = (Math.random() - .5) * (w - .3), z = (Math.random() - .5) * (d - .3);
      cyl(g, .01, .01, .25, M('#3e7d32'), x, .2, z, 4);
      heads.push(sph(g, .06, M(cols[i % cols.length]), x, .48, z));
      sph(g, .025, M('#f8d26a'), x, .53, z);
    }
    g.userData.heads = heads;
    return g;
  },
  bench() {
    const g = new THREE.Group(), w = M('#9a6b43'), iron = M('#2d2d2d', { metalness: .6, roughness: .4 });
    [-.7, .7].forEach(x => { box(g, .06, .45, .5, iron, x, 0, 0); box(g, .06, .5, .06, iron, x, .45, -.22); });
    for (let i = 0; i < 4; i++) box(g, 1.6, .04, .1, w, 0, .45, -.18 + i * .12);
    for (let i = 0; i < 3; i++) box(g, 1.6, .08, .03, w, 0, .58 + i * .12, -.24);
    return g;
  },
  lampPost() {
    const g = new THREE.Group(), m = M('#2d2d2d', { metalness: .6, roughness: .4 });
    cyl(g, .1, .14, .2, m, 0, 0, 0, 10);
    cyl(g, .04, .05, 2.4, m, 0, .2, 0, 8);
    const bulb = sph(g, .16, M('#fff6d8', { emissive: '#000' }), 0, 2.75, 0);
    cyl(g, .22, .05, .1, m, 0, 2.88, 0, 10);
    g.userData.shade = bulb;
    return g;
  },
  mailbox() {
    const g = new THREE.Group();
    cyl(g, .04, .04, 1.0, M('#5a3d26'), 0, 0, 0, 8);
    box(g, .3, .3, .45, M('#c0392b'), 0, 1.0, 0);
    box(g, .02, .12, .08, M('#f1c40f'), .16, 1.22, -.1);
    return g;
  },
  clothesline() {
    const g = new THREE.Group(), m = M('#888');
    [-1.6, 1.6].forEach(x => { cyl(g, .04, .04, 1.8, m, x, 0, 0, 8); box(g, .05, .05, .8, m, x, 1.78, 0); });
    [-.3, .3].forEach(z => box(g, 3.2, .01, .01, M('#ddd'), 0, 1.78, z));
    [['#e74c3c', -1], ['#3498db', -.3], ['#f1c40f', .5], ['#ffffff', 1.1]].forEach(([c, x]) => box(g, .45, .55, .02, M(c, { side: THREE.DoubleSide }), x, 1.22, .3));
    return g;
  },
  window(w = 1.2, h = 1.1) {
    const g = new THREE.Group(), f = M('#ffffff');
    box(g, w, .08, .24, f, 0, 0, 0); box(g, w, .08, .24, f, 0, h - .08, 0);
    box(g, .08, h, .24, f, -w / 2 + .04, 0, 0); box(g, .08, h, .24, f, w / 2 - .04, 0, 0);
    box(g, .04, h, .2, f, 0, 0, 0);
    const glass = box(g, w - .1, h - .12, .02, M('#9ccbe0', { roughness: .05, metalness: .2, emissive: '#000' }), 0, .06, 0, false);
    g.userData.glass = glass;
    return g;
  },
};

/* ---------------- بناء العالم ---------------- */
export function buildWorld(scene, grid) {
  const world = { walls: [], items: {}, pickables: [], floors: [], lamps: [], glows: [], windows: [] };
  const root = new THREE.Group(); scene.add(root);

  // الأرض والجنينة
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ map: T.grass(30, 30), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.userData.floor = true;
  root.add(ground); world.floors.push(ground);

  // الشارع والرصيف
  const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 5), new THREE.MeshStandardMaterial({ map: T.asphalt(20, 1), roughness: .95 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, .01, 21); road.receiveShadow = true; root.add(road);
  for (let x = -44; x < 44; x += 4) box(root, 2, .01, .15, M('#f2f2f2'), x, .012, 21, false);
  box(root, 90, .12, 2, M('#b9b3a8'), 0, 0, 17.6, false);

  // ممر الحجارة
  for (let z = 6.6; z < 16; z += .7) {
    const s = mesh(CG(.32, .34, .05, 10), M('#c9c1b4'), root, -4 + (Math.random() - .5) * .15, .025, z);
    s.scale.x = 1.3; s.rotation.y = Math.random();
  }
  // سور
  const fenceM = M('#f4f0e8');
  const fence = (x1, z1, x2, z2) => {
    const L = Math.hypot(x2 - x1, z2 - z1), n = Math.ceil(L / 1.5);
    for (let i = 0; i <= n; i++) { const t = i / n; box(root, .12, 1.0, .12, fenceM, x1 + (x2 - x1) * t, 0, z1 + (z2 - z1) * t); }
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, ang = Math.atan2(z2 - z1, x2 - x1);
    [.35, .8].forEach(y => { const r = box(root, L, .07, .05, fenceM, cx, y, cz); r.rotation.y = -ang; });
    grid.blockSeg(x1, z1, x2, z2, .3);
  };
  fence(-16, -11, 16, -11); fence(-16, -11, -16, 16.5); fence(16, -11, 16, 16.5);
  fence(-16, 16.5, -4.8, 16.5); fence(-3.2, 16.5, 16, 16.5);
  grid.blockOutside(-15.8, -10.8, 15.8, 16.3);

  // الأوض
  const floorRect = (x0, z0, x1, z1, tex) => {
    const w = x1 - x0, d = z1 - z0;
    const t = tex.clone(); t.needsUpdate = true; t.repeat.set(w / 3, d / 3);
    const m = new THREE.Mesh(BG(w, .06, d), new THREE.MeshStandardMaterial({ map: t, roughness: .7 }));
    m.position.set((x0 + x1) / 2, .03, (z0 + z1) / 2); m.receiveShadow = true; m.userData.floor = true;
    root.add(m); world.floors.push(m);
  };
  const oak = T.wood('#b88552'), tile = T.tiles('#ece7df', '#bdb6aa', 4), bath = T.tiles('#d9ecef', '#9fbcc2', 6),
    carpet = T.noise('#f3dde3', .04), walnut = T.wood('#8f6440');
  floorRect(-8, 0, 0, 6, oak);        // الصالة
  floorRect(0, 0, 8, 6, tile);        // المطبخ
  floorRect(-8, -6, -1, 0, walnut);   // أوضة النوم
  floorRect(-1, -6, 3, 0, bath);      // الحمام
  floorRect(3, -6, 8, 0, carpet);     // أوضة النونة
  box(root, 16.4, .05, 12.4, M('#d8d0c4'), 0, 0, 0, false); // قاعدة
  // عتبة الباب
  box(root, 1.4, .08, 1.2, M('#cfc6b8'), -4, 0, 6.7, false);

  // الحيطان
  const wallInner = M('#f1e7d8'), wallTop = M('#8a7f73');
  const wall = (x1, z1, x2, z2, col) => {
    const ax = z1 === z2 ? 'x' : 'z';
    const L = ax === 'x' ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const geo = new THREE.BoxGeometry(ax === 'x' ? L + .15 : .15, H, ax === 'x' ? .15 : L + .15);
    geo.translate(0, H / 2, 0);
    const m = new THREE.Mesh(geo, col ? M(col) : wallInner);
    m.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    m.castShadow = true; m.receiveShadow = true;
    root.add(m);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(ax === 'x' ? L + .16 : .16, .02, ax === 'x' ? .16 : L + .16), wallTop);
    cap.position.copy(m.position); root.add(cap);
    world.walls.push({ mesh: m, cap, ax, pos: ax === 'x' ? z1 : x1, s: 1, kids: [] });
    grid.blockSeg(x1, z1, x2, z2, .3);
    return world.walls[world.walls.length - 1];
  };
  const ext = '#efe3cf';
  const wb = wall(-8, -6, 8, -6, ext);
  const wl = wall(-8, -6, -8, 6, ext);
  const wr = wall(8, -6, 8, 6, ext);
  const wf1 = wall(-8, 6, -4.6, 6, ext), wf2 = wall(-3.4, 6, 8, 6, ext);
  wall(-8, 0, -5.6, 0); wall(-4.4, 0, .4, 0); wall(1.6, 0, 4.9, 0); wall(6.1, 0, 8, 0);
  wall(-1, -6, -1, 0); wall(3, -6, 3, 0);
  wall(0, 0, 0, 1.4); wall(0, 4.6, 0, 6);

  // شبابيك (بتختفي لما الحيطة تتقص)
  const win = (w, x, z, ry, y = .9, ww = 1.2, hh = 1.1) => {
    const g = F.window(ww, hh); g.position.set(x, y, z); g.rotation.y = ry; root.add(g);
    w.kids.push(g); world.windows.push(g.userData.glass);
  };
  win(wb, 1, -6, 0, 1.4, 1.0, .7); win(wb, 6.4, -6, 0); win(wb, -7, -6, 0);
  win(wl, -8, -4.4, Math.PI / 2); win(wl, -8, 1.3, Math.PI / 2);
  win(wr, 8, -3, Math.PI / 2);
  win(wf1, -6.4, 6, 0); win(wf2, 4.2, 6, 0); win(wf2, 1.4, 6, 0);
  // باب البيت مفتوح
  const door = box(root, 1.1, 2.1, .06, M('#7a4b2a', { roughness: .5 }), 0, 0, 0);
  door.position.set(-3.45, 1.05, 6.55); door.rotation.y = -Math.PI / 2.3;
  door.geometry = door.geometry.clone(); door.geometry.translate(.55, 0, 0);
  wf2.kids.push(door);

  // سقف بلكونة صغيرة فوق الباب
  /* ------------- إضافة حاجة للعالم ------------- */
  const local = (it, dx, dz) => {
    const c = Math.cos(it.ry), s = Math.sin(it.ry);
    return [it.x + dx * c + dz * s, it.z - dx * s + dz * c];
  };
  const add = (obj, x, z, ry = 0, foot = null, def = null, y = 0) => {
    obj.position.set(x, y, z); obj.rotation.y = ry; root.add(obj);
    if (foot) grid.blockRect(x, z, foot[0], foot[1], ry, foot[2] ?? .18);
    if (def) {
      const it = { ...def, obj, x, z, ry };
      it.spots = (def.spots || [{}]).map(s => {
        const [ax, az] = local(it, s.ax ?? 0, s.az ?? 0);
        const [px, pz] = local(it, s.px ?? s.ax ?? 0, s.pz ?? s.az ?? 0);
        return { ax, az, px, pz, py: s.py ?? 0, ry: ry + (s.ry ?? 0), pose: s.pose };
      });
      world.items[def.id] = it;
      obj.traverse(o => { if (o.isMesh) { o.userData.item = def.id; world.pickables.push(o); } });
    }
    return obj;
  };

  const tvScr = T.screen();
  const scrMat = new THREE.MeshBasicMaterial({ color: '#0a0a0a', map: null });
  world.tv = { mat: scrMat, scr: tvScr, on: false };

  /* الصالة */
  add(F.rug(T.rug('#c0694e', '#f3e1c7', '#7a3b2a'), 3.6, 2.6), -5.1, 3.2, Math.PI / 2);
  add(F.tvStand(scrMat), -7.6, 3.2, Math.PI / 2, [1.9, .5], {
    id: 'tv', name: 'التلفزيون 📺', actions: [{ id: 'tvToggle', label: 'شغّل / اقفل التلفزيون' }],
    spots: [{ az: 1.2 }],
  });
  add(F.sofa('#5b7fa6'), -2.9, 3.2, -Math.PI / 2, [2.3, .95], {
    id: 'sofa', name: 'الكنبة 🛋️', actions: [{ id: 'sit', label: 'اقعد' }, { id: 'watch', label: 'اقعد اتفرج على التلفزيون' }, { id: 'nap', label: 'نام شوية' }],
    spots: [{ ax: -.55, az: .95, px: -.55, pz: .05, py: .42 }, { ax: .55, az: .95, px: .55, pz: .05, py: .42 }],
  });
  add(F.coffeeTable(), -5.0, 3.2, Math.PI / 2, [1.2, .65]);
  add(F.armchair(), -6.7, 5.15, Math.PI * .8, [.95, .9], {
    id: 'armchair', name: 'الفوتيه', actions: [{ id: 'sit', label: 'اقعد' }],
    spots: [{ az: .95, pz: .05, py: .44 }],
  });
  const fl = add(F.floorLamp(), -7.5, .6, 0, [.4, .4]);
  world.lamps.push({ shade: fl.userData.shade, pos: [-7.5, 1.8, .6] });
  add(F.bookshelf(), -2.2, .32, 0, [1.2, .35]);
  add(F.plant(1.2), -.6, .6, 0, [.4, .4], { id: 'plant1', name: 'الزرعة 🪴', actions: [{ id: 'water', label: 'اسقيها' }], spots: [{ az: .7 }] });
  add(F.plant(1), -7.4, 5.5, 0, [.4, .4]);

  /* المطبخ */
  add(F.fridge(), 7.45, .62, -Math.PI / 2, [.8, .7], {
    id: 'fridge', name: 'التلاجة 🧊', actions: [{ id: 'eat', label: 'كُل حاجة' }, { id: 'drink', label: 'اشرب' }],
    spots: [{ az: 1.0 }],
  });
  add(F.counter(1.2, 'sink'), 7.6, 1.9, -Math.PI / 2, [1.2, .62], {
    id: 'ksink', name: 'الحوض', actions: [{ id: 'dishes', label: 'اغسل المواعين 🍽️' }], spots: [{ az: .85 }],
  });
  const stove = add(F.counter(1.2, 'stove'), 7.6, 3.1, -Math.PI / 2, [1.2, .62], {
    id: 'stove', name: 'البوتاجاز 🍳', actions: [{ id: 'cook', label: 'اطبخ' }], spots: [{ az: .85 }],
  });
  world.pot = stove.userData.pot;
  add(F.counter(1.2), 7.6, 4.3, -Math.PI / 2, [1.2, .62]);
  add(F.counter(1.0), 7.6, 5.4, -Math.PI / 2, [1.0, .62]);
  add(F.upperCab(4.6), 7.75, 3.6, -Math.PI / 2, null, null, 1.55);
  add(F.diningTable(), 3.6, 3.2, 0, [1.7, 1.0], {
    id: 'table', name: 'السفرة', actions: [{ id: 'sit', label: 'اقعد على السفرة' }, { id: 'dine', label: 'اتغدّى' }],
    spots: [{ ax: -.4, az: -1.05, px: -.4, pz: -.72, py: .48, ry: 0 }, { ax: .4, az: 1.05, px: .4, pz: .72, py: .48, ry: Math.PI }],
  });
  [[-.4, -.72, 0], [.4, -.72, 0], [-.4, .72, Math.PI], [.4, .72, Math.PI]].forEach(([dx, dz, r]) => add(F.chair(), 3.6 + dx, 3.2 + dz, r));
  const kl = new THREE.Group(); cyl(kl, .01, .01, 1.0, M('#333'), 0, 1.6, 0, 4);
  const kshade = cyl(kl, .25, .1, .2, M('#2f2f2f'), 0, 1.45, 0, 16);
  const kbulb = sph(kl, .08, M('#fff6d8', { emissive: '#000' }), 0, 1.45, 0);
  add(kl, 3.6, 3.2); world.lamps.push({ shade: kbulb, pos: [3.6, 1.7, 3.2] });
  add(F.plant(.9), .7, 5.4, 0, [.4, .4]);

  /* أوضة النوم */
  add(F.rug(T.rug('#e8d5c0', '#b07a48', '#ffffff'), 2.6, 1.8), -4.5, -2.6);
  const bed = add(F.bed('#c95b6b'), -4.5, -4.82, 0, [1.95, 2.2], {
    id: 'bed', name: 'السرير 🛏️', actions: [{ id: 'sleep', label: 'نام 😴' }, { id: 'lie', label: 'ريّح شوية' }],
    spots: [{ ax: -1.25, az: .2, px: -.42, pz: .95, py: .55, ry: 0 }, { ax: 1.25, az: .2, px: .42, pz: .95, py: .55, ry: 0 }],
  });
  [-5.85, -3.15].forEach(x => { const n = add(F.nightstand(), x, -5.55, 0, [.5, .42]); world.lamps.push({ shade: n.userData.shade, pos: [x, 1.0, -5.5], small: true }); });
  add(F.wardrobe(), -7.6, -2.4, Math.PI / 2, [1.5, .62], {
    id: 'wardrobe', name: 'الدولاب 👕', actions: [{ id: 'outfit', label: 'غيّر لبسك' }], spots: [{ az: .95 }],
  });
  add(F.dresser(), -2.1, -.35, Math.PI, [1.1, .45]);
  add(F.plant(1), -1.5, -5.5, 0, [.4, .4]);

  /* الحمام */
  add(F.shower(), 2.35, -5.35, 0, [1.1, 1.1], {
    id: 'shower', name: 'الدُش 🚿', actions: [{ id: 'shower', label: 'خد شاور' }], spots: [{ az: 1.0, pz: 0, ry: Math.PI }],
  });
  add(F.toilet(), -.45, -5.45, 0, [.45, .65], {
    id: 'toilet', name: 'التواليت 🚽', actions: [{ id: 'toilet', label: 'استخدم' }], spots: [{ az: .7, pz: .3, py: .44, ry: 0 }],
  });
  add(F.bathSink(), .75, -5.65, 0, [.6, .45], {
    id: 'bsink', name: 'الحوض', actions: [{ id: 'wash', label: 'اغسل وشك وسنانك 🪥' }], spots: [{ az: .7 }],
  });
  add(F.washer(), 2.5, -3.5, -Math.PI / 2, [.62, .6], {
    id: 'washer', name: 'الغسالة 🧺', actions: [{ id: 'laundry', label: 'شغّل الغسيل' }], spots: [{ az: .8 }],
  });
  add(F.rug(T.noise('#9fd3c7', .05), 1, .6), .6, -4.7);

  /* أوضة النونة */
  add(F.rug(T.rug('#fbe3ea', '#a8d8f0', '#ffe08a'), 2.2, 1.8), 5.5, -2.8);
  add(F.crib(), 5.5, -5.1, 0, [1.3, .7], {
    id: 'crib', name: 'سرير النونة 👶', actions: [{ id: 'soon', label: 'النونة جاية قريب… ❤️', disabled: true }], spots: [{ az: .9 }],
  });
  add(F.rocking(), 7.2, -2.6, -Math.PI / 2, [.6, .9], {
    id: 'rocking', name: 'الكرسي الهزاز', actions: [{ id: 'sit', label: 'اقعد' }], spots: [{ az: .8, pz: 0, py: .45 }],
  });
  add(F.toyBox(), 3.7, -3.0, Math.PI / 2, [.7, .45]);
  add(F.shelf(), 7.55, -5.35, -Math.PI / 2, [.8, .35]);
  const nl = new THREE.Group(); const nb = sph(nl, .1, M('#ffe9b3', { emissive: '#000' }), 0, 2.3, 0); add(nl, 5.5, -2.8);
  world.lamps.push({ shade: nb, pos: [5.5, 2.2, -2.8], small: true });

  /* الجنينة */
  add(F.tree(1.1), -11, 9, 0, [.6, .6]);
  add(F.tree(.95, '#5a9a40'), 9, 12.5, 0, [.6, .6]);
  add(F.palm(1), 12, 3, 0, [.6, .6]);
  add(F.tree(1.2, '#467f35'), -12.5, -5, 0, [.6, .6]);
  add(F.palm(.9), 11.5, -7.5, 0, [.6, .6]);
  add(F.tree(.9), -13, 14, 0, [.6, .6]);
  [[-7, 6.7], [-6, 6.75], [-1.6, 6.7], [5.8, 6.75], [7.2, 6.7]].forEach(([x, z]) => add(F.bush(.9), x, z, Math.random() * 3, [.8, .5]));
  add(F.flowerBed(3, 1.1), 1.8, 9.2, 0, [3, 1.1], {
    id: 'flowers', name: 'الورد 🌷', actions: [{ id: 'water', label: 'اسقي الورد' }], spots: [{ az: .95 }],
  });
  add(F.flowerBed(2, .9), -8.5, 9.5, 0, [2, .9]);
  add(F.bench(), 5.2, 10.5, Math.PI, [1.6, .55], {
    id: 'bench', name: 'الدكة 🌳', actions: [{ id: 'sit', label: 'اقعد' }],
    spots: [{ ax: -.4, az: .75, px: -.4, pz: -.02, py: .47 }, { ax: .4, az: .75, px: .4, pz: -.02, py: .47 }],
  });
  [[-5, 15.6], [-3, 15.6], [-5.2, 9]].forEach(([x, z]) => { const l = add(F.lampPost(), x, z, 0, [.3, .3]); world.lamps.push({ shade: l.userData.shade, pos: [x, 2.7, z], outdoor: true }); });
  add(F.mailbox(), -2.3, 15.7, 0, [.3, .45], { id: 'mailbox', name: 'صندوق البريد 📬', actions: [{ id: 'soon2', label: 'الجوابات جاية في التحديث الجاي 💌', disabled: true }], spots: [{ az: -.7, ry: Math.PI }] });
  add(F.clothesline(), 0, -8.6, 0, [3.3, .8]);

  world.ground = ground;
  world.local = local;
  return world;
}

/* قص الحيطان اللي قدام الكاميرا (زي The Sims) */
export function updateWalls(world, cam, dt) {
  const dx = cam.position.x, dz = cam.position.z;
  for (const w of world.walls) {
    let cut;
    if (w.ax === 'x') cut = dz > 0 ? w.pos > -5.9 : w.pos < 5.9;
    else cut = dx > 0 ? w.pos > -7.9 : w.pos < 7.9;
    // لو الكاميرا من فوق خالص منقصش
    const target = cut ? CUT / H : 1;
    w.s += (target - w.s) * Math.min(1, dt * 8);
    w.mesh.scale.y = w.s;
    w.cap.position.y = H * w.s + .01;
    const vis = w.s > .7;
    w.kids.forEach(k => (k.visible = vis));
  }
}
