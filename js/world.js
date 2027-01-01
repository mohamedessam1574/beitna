import * as THREE from 'three';
import { mkTank, mkFountain } from './wish.js?v=262';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from './textures.js?v=262';
import { sinkTop } from './sink.js?v=262';
import { hobTop, HOB } from './hob.js?v=262';
import { makeLine, foldTable } from './cloth.js?v=262';
import { washerObj } from './wash.js?v=262';
import { flowerBed } from './garden.js?v=262';
import { edgeBox, cushion, leg, panel, turned, shutter } from './soft.js?v=262';
import { treeObj, plantTrees } from './flora.js?v=262';
import { bbqObj } from './bbq.js?v=262';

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
const box = (p, w, h, d, mat, x = 0, y = 0, z = 0, sh = true) => mesh(Array.isArray(mat) ? BG(w, h, d) : edgeBox(w, h, d), mat, p, x, y + h / 2, z, sh);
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
    mesh(edgeBox(1.2, .045, .65, .014), top, g, 0, .4275, 0);
    [-1, 1].forEach(s => { box(g, 1.0, .06, .02, w, 0, .345, s * .27); box(g, .02, .06, .52, w, s * .5, .345, 0); });
    [[-.52, -.26], [.52, -.26], [-.52, .26], [.52, .26]].forEach(([x, z]) => mesh(leg(.055, .036, .405), w, g, x, .2025, z));
    for (let i = 0; i < 5; i++) box(g, 1.04, .018, .085, w, 0, .13, -.2 + i * .1);
    mesh(turned([[0, 0], [.03, 0], [.034, .006], [.045, .095], [.041, .095], [.032, .012], [0, .01]], 20), M('#ffffff', { roughness: .3 }), g, .25, .45, .05);
    const h = mesh(new THREE.TorusGeometry(.026, .006, 6, 14, Math.PI), M('#ffffff', { roughness: .3 }), g, .293, .5, .05); h.rotation.z = -Math.PI / 2;
    box(g, .25, .022, .18, M('#d9534f'), -.25, .45, 0); box(g, .235, .016, .172, M('#f4efe6'), -.247, .453, .003);
    const b2 = box(g, .22, .02, .16, M('#3f6b8a'), -.24, .473, 0); b2.rotation.y = .3;
    return g;
  },
  tvStand(scr) {
    const g = new THREE.Group(), w = M('#2f2a28', { roughness: .5 }), dr = M('#3d3633');
    mesh(edgeBox(1.94, .03, .47, .01), w, g, 0, .485, 0); box(g, 1.88, .37, .44, w, 0, .1, 0);
    [-.86, .86].forEach(x => [-.17, .17].forEach(z => mesh(leg(.045, .028, .1), w, g, x, .05, z)));
    [-.63, 0, .63].forEach(x => { box(g, .605, .335, .02, dr, x, .118, .222); box(g, .14, .012, .018, M('#8c8781', { metalness: .7, roughness: .35 }), x, .42, .238); });
    mesh(edgeBox(.46, .015, .24, .005), M('#111'), g, 0, .5075, 0);
    box(g, .06, .15, .04, M('#111'), 0, .51, -.03);
    box(g, 1.5, .88, .035, M('#0d0d0f', { roughness: .3 }), 0, .66, -.012); box(g, 1.0, .5, .05, M('#15151a', { roughness: .6 }), 0, .8, -.045);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.46, .84), scr);
    s.position.set(0, 1.1, .0065); g.add(s); g.userData.tvKids = g.children.slice(-5);   // التلفزيون نفسه من غير الترابيزة (الحرامي بياخده)
    g.userData.screen = s;
    return g;
  },
  rug(tex, w, d) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(BG(w, .013, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
    m.position.y = .0075; m.receiveShadow = true; g.add(m);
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
    const g = new THREE.Group(); g.userData.kind = 'plant';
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
    // التلاجة ببابين بيتفتحوا بجد، وجوه نور ورفوف وحاجات (نسخة 125، طلب محمد)
    const g = new THREE.Group(), m = M('#dfe3e6', { roughness: .3, metalness: .3 }), metal = M('#888', { metalness: .8, roughness: .3 });
    box(g, .8, 1.9, .64, m, 0, 0, -.03);
    const inner = M('#f4f8fc', { emissive: '#d8ecff', emissiveIntensity: .45, roughness: .6 });
    box(g, .72, 1.1, .01, inner, 0, .05, .292, false); box(g, .72, .6, .01, inner, 0, 1.24, .292, false);
    box(g, .8, .04, .02, m, 0, 1.18, .3, false);
    [.42, .8, 1.5].forEach(y => box(g, .72, .012, .04, M('#cfd8de', { transparent: true, opacity: .7 }), 0, y, .3, false));
    [[-.22, .43, '#e8f4ff', .18], [-.08, .43, '#f2c14e', .12], [.12, .43, '#e74c3c', .09], [.25, .81, '#7fc97f', .1], [-.2, .81, '#ffffff', .14], [0, 1.51, '#9fd3ff', .1]].forEach(([x, y, c, h]) => box(g, .07, h, .03, M(c, { roughness: .4 }), x, y + .012, .302, false));
    const door = (y0, h, mags) => {
      const p = new THREE.Group(); p.userData.mv = 1; p.position.set(-.4, 0, .3); g.add(p);
      box(p, .8, h - .01, .05, m, .4, y0, .025);
      box(p, .04, Math.min(.5, h * .45), .04, metal, .72, y0 + (y0 ? .08 : h - .55), .07);
      if (mags) [[.2, .4, '#e74c3c'], [.4, .3, '#f1c40f'], [.3, .5, '#3498db']].forEach(([x, y, c]) => box(p, .08, .08, .02, M(c), x, y0 + y - .1, .06));
      return p;
    };
    g.userData.doors = [{ p: door(0, 1.19), open: -1.75 }, { p: door(1.2, .7, true), open: -1.75 }];
    return g;
  },
  counter(w = 1.2, kind = 'plain') {
    const g = new THREE.Group();
    if (kind === 'sink') sinkTop(g, w, { box, M, mesh }); else {
      box(g, w, .86, .62, M('#f4efe6'), 0, 0, 0);
      box(g, w, .05, .66, M('#3e3a38', { roughness: .35 }), 0, .86, 0);
    }
    box(g, w, .08, .55, M('#2c2826'), 0, 0, .05);
    const n = Math.max(1, Math.round(w / .6));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + .5) * (w / n);
      mesh(panel(w / n - .012, .68, .02, .06), M('#efe8dc', { roughness: .5 }), g, x, .48, .32);
      box(g, .15, .011, .011, M('#9a9a9a', { metalness: .8, roughness: .3 }), x, .765, .352); [-1, 1].forEach(k => box(g, .01, .01, .025, M('#9a9a9a', { metalness: .8, roughness: .3 }), x + k * .06, .7655, .34));
    }
    if (kind === 'board') { // لوح تقطيع وسكينة
      box(g, .42, .02, .28, M('#c89a62', { roughness: .7 }), 0, .911, .08);
      // السكينة لوحدها عشان تتمسك وانت بتقطّع (نسخة 150): النص عند المقبض، والسلاح ناحية -x
      const k = new THREE.Group(); k.userData.mv = 1; k.position.set(.36, .919, .1); g.add(k); g.userData.knife = k;
      box(k, .19, .034, .005, M('#d5d8db', { metalness: .9, roughness: .2 }), -.145, -.023, 0);
      box(k, .11, .022, .016, M('#2b2b2b'), 0, -.011, 0); k.rotation.x = Math.PI / 2;
    }
    if (kind === 'stove') {
      hobTop(g, w, { box, M, mesh });
      mesh(edgeBox(.58, .62, .02, .005), M('#c9ccd0', { metalness: .6, roughness: .32 }), g, 0, .48, .328); mesh(edgeBox(.5, .36, .01, .003), M('#222', { roughness: .2 }), g, 0, .45, .338); box(g, .46, .018, .018, M('#9a9a9a', { metalness: .8, roughness: .3 }), 0, .695, .362); [-.2, .2].forEach(x => box(g, .014, .014, .03, M('#9a9a9a', { metalness: .8, roughness: .3 }), x, .697, .35));
      const pot = cyl(g, .11, .1, .14, M('#c3c8cc', { metalness: .55, roughness: .24 }), HOB.main[0], HOB.grate, HOB.main[1], 16); pot.userData.mv = pot.userData.noBatch = 1;   // على العين اللي قدام عشان الإيد توصلها من غير ما تتمط
      g.userData.pot = pot;
    }
    return g;
  },
  upperCab(w) {
    const g = new THREE.Group();
    box(g, w, .7, .35, M('#f4efe6'), 0, 0, 0);
    const n = Math.max(1, Math.round(w / .6));
    for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * (w / n); mesh(panel(w / n - .01, .685, .02, .06), M('#efe8dc', { roughness: .5 }), g, x, .35, .182); box(g, .011, .12, .011, M('#9a9a9a', { metalness: .8, roughness: .3 }), x + (i % 2 ? -1 : 1) * (w / n / 2 - .04), .04, .204); }
    mesh(edgeBox(w + .02, .03, .39, .01), M('#efe8dc', { roughness: .5 }), g, 0, .712, .01);
    return g;
  },
  diningTable() {
    const g = new THREE.Group(), w = M('#8b5e3c', { roughness: .45 }), l = M('#5d3d25');
    mesh(edgeBox(1.7, .045, 1.0, .016), w, g, 0, .7575, 0);
    [-1, 1].forEach(s => { box(g, 1.44, .085, .022, l, 0, .65, s * .42); box(g, .022, .085, .78, l, s * .75, .65, 0); });
    [[-.75, -.42], [.75, -.42], [-.75, .42], [.75, .42]].forEach(([x, z]) => mesh(leg(.072, .044, .735), l, g, x, .3675, z));
    mesh(turned([[0, 0], [.055, 0], [.06, .008], [.125, .052], [.12, .055], [.055, .016], [0, .014]], 30), M('#ffffff', { roughness: .3 }), g, 0, .78, 0);
    [[-.08, 0, '#e74c3c'], [.06, .04, '#f39c12'], [0, -.06, '#27ae60']].forEach(([x, z, c]) => { const f = sph(g, .05, M(c, { roughness: .45 }), x, .853, z); f.scale.y = .92; });
    return g;
  },
  chair(col = '#5d3d25') {
    const g = new THREE.Group(), m = M(col);
    [[-.19, .19], [.19, .19]].forEach(([x, z]) => mesh(leg(.04, .028, .45), m, g, x, .225, z));
    [-.19, .19].forEach(x => { mesh(leg(.04, .03, .45), m, g, x, .225, -.19); const p = mesh(edgeBox(.034, .55, .03), m, g, x, .74, -.215); p.rotation.x = -.05; });
    [-1, 1].forEach(s => { box(g, .36, .05, .018, m, 0, .4, s * .19); box(g, .018, .05, .36, m, s * .19, .4, 0); box(g, .016, .02, .36, m, s * .19, .2, 0); });
    mesh(edgeBox(.44, .03, .44, .01), m, g, 0, .47, 0);
    [[.62, .05], [.76, .05], [.93, .09]].forEach(([y, h]) => { const r = mesh(edgeBox(.36, h, .018), m, g, 0, y, -.214 - (y - .74) * .05); r.rotation.x = -.05; });
    mesh(cushion(.41, .055, .41, .024, .012), M('#d9c3a5', { roughness: .9 }), g, 0, .508, .01);
    return g;
  },
  bed(blanket = '#d96a6a') {
    const g = new THREE.Group(), w = M('#6e4a2f', { roughness: .55 }), lt = M(new THREE.Color(blanket).offsetHSL(0, 0, .12).getStyle(), { roughness: .92 }), bl = M(blanket, { roughness: .92 });
    // تحته فاضي بارتفاع حوالي 27 سم: بيتنضّف تحته، وبيتستخبى تحته في الاستغماية (نسخة 256)
    [-1, 1].forEach(s => box(g, .05, .09, 2.12, w, s * .945, .265, .01)); box(g, 1.9, .09, .05, w, 0, .265, 1.055); box(g, 1.84, .03, 2.0, w, 0, .285, 0);
    [[-.92, 1.03], [.92, 1.03], [-.92, -1.0], [.92, -1.0]].forEach(([x, z]) => mesh(leg(.08, .055, .29), w, g, x, .145, z));
    box(g, 2.0, .98, .06, w, 0, 0, -1.09); mesh(edgeBox(2.06, .06, .1, .014), w, g, 0, 1.01, -1.08);
    [-.65, 0, .65].forEach(x => mesh(panel(.62, .62, .035, .06), w, g, x, .66, -1.045));
    mesh(cushion(1.84, .24, 2.04, .055, .006, 3), M('#f7f3ee', { roughness: .95 }), g, 0, .43, .02);
    const b = mesh(cushion(1.96, .125, 1.42, .058, .018, 4), bl, g, 0, .55, .36);
    [-1, 1].forEach(s => { const p = mesh(cushion(.05, .26, 1.4, .022, 0, 4), bl, g, s * .957, .42, .36); p.userData.side = 1; });
    mesh(cushion(1.92, .3, .05, .022, 0, 3), bl, g, 0, .4, 1.045);
    mesh(cushion(1.97, .13, .32, .06, .008, 3), lt, g, 0, .565, -.28);
    [-.45, .45].forEach(x => { const p = mesh(cushion(.72, .15, .44, .07, .035, 4), M('#ffffff', { roughness: .95 }), g, x, .615, -.77); p.rotation.x = -.25; p.userData.pillow = 1; });
    g.userData.blanket = b; g.userData.dyn = 1;   // المخدات بتتشال في حرب المخدات، فمش بندمج السرير
    return g;
  },
  nightstand() {
    const g = new THREE.Group(), w = M('#6e4a2f'), br = M('#d4af37', { metalness: .8, roughness: .35 });
    box(g, .47, .37, .39, w, 0, .1, 0); mesh(edgeBox(.51, .028, .43, .01), w, g, 0, .486, 0);
    [[-.2, -.16], [.2, -.16], [-.2, .16], [.2, .16]].forEach(([x, z]) => mesh(leg(.04, .026, .1), w, g, x, .05, z));
    [.12, .3].forEach(y => { box(g, .43, .16, .016, M('#7d563a'), 0, y - .005, .198); sph(g, .013, br, 0, y + .075, .216); });
    mesh(turned([[0, 0], [.075, 0], [.078, .012], [.03, .03], [.018, .05], [.034, .1], [.045, .14], [.03, .19], [.012, .22], [.01, .27], [0, .27]], 24), M('#e4ded2', { roughness: .35 }), g, 0, .5, 0);
    const shade = mesh(turned([[.15, 0], [.1, .18], [.097, .18], [.147, 0]], 24), M('#f3e6c8', { side: THREE.DoubleSide }), g, 0, .74, 0);
    g.userData.shade = shade;
    return g;
  },
  wardrobe() {
    // الدولاب بضلفتين بيتفتحوا وجوه هدوم متعلقة (نسخة 125، طلب محمد)
    const g = new THREE.Group(), w = M('#8b6544', { roughness: .55 }), gold = M('#d4af37', { metalness: .8, roughness: .3 });
    // فاضي من جوه بجد (نسخة 258): ضهر وجنبين وسقف وأرضية، والهدوم متعلقة على ماسورة بالجنب زي الدولاب الحقيقي، وبتتزق على الجنبين لو حد وقف جوه
    const dk = M('#5c4029', { roughness: .85 }); box(g, 1.5, 2.15, .03, w, 0, 0, -.295); box(g, 1.44, 2.02, .01, dk, 0, .08, -.275, false);
    [-1, 1].forEach(s => { box(g, .035, 2.15, .6, w, s * .7325, 0, -.01); box(g, .008, 2.02, .54, dk, s * .711, .08, -.01, false); }); box(g, 1.5, .08, .6, w, 0, 0, -.01); box(g, 1.44, .006, .55, dk, 0, .08, -.01, false); box(g, 1.5, .06, .6, w, 0, 2.09, -.01);
    const rod = cyl(g, .012, .012, 1.42, M('#c0c0c0', { metalness: .8 }), 0, 1.93, -.03, 8); rod.rotation.z = Math.PI / 2;
    const inner = [-1, 1].map(s => { const q = new THREE.Group(); q.userData.mv = 1; g.add(q); return q; });
    ['#e2574c', '#3b6ea8', '#f2c14e', '#ffffff', '#2f9e6d', '#8e5bb5', '#222831', '#d98fa8'].forEach((c, i) => {
      const h = .85 + (i % 3) * .1, m = M(c, { roughness: .9 }), x = (i - 3.5) * .165, q = inner[i < 4 ? 0 : 1], o = mesh(cushion(.05, h, .4, .02, .006, 3), m, q, x, 1.83 - h / 2, -.03); o.castShadow = false;
      const s = mesh(cushion(.035, .07, .3, .015, .004, 3), m, q, x, 1.85, -.03); s.castShadow = false; box(q, .004, .06, .004, M('#c0c0c0', { metalness: .8 }), x, 1.875, -.03, false);
    });
    const doors = [-1, 1].map(sd => {
      const p = new THREE.Group(); p.userData.mv = 1; p.position.set(sd * .75, 0, .3); g.add(p);
      mesh(panel(.742, .98, .03, .08), w, p, -sd * .3725, .57, .031); mesh(panel(.742, 1.02, .03, .08), w, p, -sd * .3725, 1.57, .031);
      box(p, .018, .3, .022, gold, -sd * .69, 1.0, .06);
      if (sd < 0) box(p, .05, 1.98, .008, w, .748, .09, .01, false);   // شفّة بتقفل على الضلفة التانية، فمفيش فتحة في النص
      return { p, open: sd < 0 ? -1.75 : 1.75 };
    });
    g.userData.doors = doors; g.userData.inner = inner;
    box(g, 1.53, .035, .64, M('#6e4a2f'), 0, 2.15, 0); mesh(edgeBox(1.58, .04, .68, .014), M('#6e4a2f'), g, 0, 2.205, 0); box(g, 1.52, .07, .62, M('#6e4a2f'), 0, 0, 0);
    return g;
  },
  dresser() {
    const g = new THREE.Group(), w = M('#8b6544');
    box(g, 1.1, .8, .45, w, 0, 0, 0);
    for (let i = 0; i < 3; i++) { box(g, 1.03, .23, .018, M('#7d563a'), 0, .055 + i * .245, .23); [-.28, .28].forEach(x => sph(g, .016, M('#d4af37', { metalness: .8, roughness: .35 }), x, .17 + i * .245, .252)); }
    box(g, .7, .8, .03, M('#6e4a2f'), 0, .8, -.2);
    box(g, .6, .7, .01, M('#cfe3ee', { roughness: .05, metalness: .9 }), 0, .85, -.18);
    return g;
  },
  toilet() {
    const g = new THREE.Group(), m = M('#ffffff', { roughness: .2 });
    const base = mesh(turned([[0, 0], [.125, 0], [.13, .02], [.105, .1], [.1, .2], [.15, .31], [.205, .385], [.21, .4], [.17, .4], [.13, .33], [0, .3]], 30), m, g, 0, 0, .06); base.scale.z = 1.28;
    const seat = mesh(new THREE.TorusGeometry(.17, .034, 8, 34), m, g, 0, .418, .06); seat.rotation.x = Math.PI / 2; seat.scale.set(1, 1.28, .5);
    const lid = mesh(cushion(.38, .44, .035, .016, 0, 3), m, g, 0, .64, -.115); lid.rotation.x = -.12;
    mesh(edgeBox(.42, .36, .17, .024), m, g, 0, .6, -.225); mesh(edgeBox(.44, .035, .19, .014), m, g, 0, .795, -.225);
    cyl(g, .024, .024, .008, M('#bbb', { metalness: .8, roughness: .25 }), 0, .812, -.225, 18);
    return g;
  },
  bathSink() {
    const g = new THREE.Group(), m = M('#ffffff', { roughness: .2 }), cr = M('#c0c0c0', { metalness: .9, roughness: .2 });
    mesh(turned([[0, 0], [.12, 0], [.122, .02], [.085, .07], [.07, .3], [.075, .6], [.1, .76], [0, .76]], 26), m, g);
    const b = mesh(turned([[0, .74], [.13, .745], [.22, .79], [.275, .855], [.285, .885], [.272, .892], [.25, .88], [.19, .815], [.08, .785], [0, .783]], 34), m, g); b.scale.z = .75;
    cyl(g, .018, .018, .003, cr, 0, .786, 0, 16);
    cyl(g, .02, .024, .15, cr, 0, .88, -.15, 14); const sp = cyl(g, .011, .011, .11, cr, 0, .965, -.105, 10); sp.rotation.x = Math.PI / 2 - .12; sp.position.y = 1.005; const hd = box(g, .016, .01, .07, cr, 0, 1.03, -.16); hd.rotation.x = -.25;
    mesh(edgeBox(.64, .84, .022, .008), M('#d9d5cc', { roughness: .4 }), g, 0, 1.6, -.284); box(g, .6, .8, .012, M('#cfe3ee', { roughness: .05, metalness: .9 }), 0, 1.2, -.271);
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
    washerObj(g, { M, mesh, box });   // نسخة 213: من جوه وبدرج وزرار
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
    // المعلّقة (نسخة 141، طلب محمد): ماسكة في سور السرير من ورا، عمود طالع وبيلف فوق راس النونة،
    // والكورات والنجمة والسحابة متعلقين بخيوط من دراع بيلف بالراحة (وبموسيقى هادية لو اتشغلت)
    const MX = .12, BZ = -D / 2 - .018, wood = M('#f7f1e6', { roughness: .5 });
    box(g, .07, .09, .045, wood, MX, .9, BZ - .012);                                        // المشبك على السور
    cyl(g, .013, .013, .55, wood, MX, .97, BZ, 10);                                         // العمود
    const arm = new THREE.QuadraticBezierCurve3(new THREE.Vector3(MX, 1.51, BZ), new THREE.Vector3(MX, 1.66, BZ + .12), new THREE.Vector3(MX, 1.6, 0));
    mesh(new THREE.TubeGeometry(arm, 16, .012, 8, false), wood, g);                          // الدراع المقوّس
    cyl(g, .045, .05, .05, M('#ffffff', { roughness: .35 }), MX, 1.55, 0, 18);              // علبة المزيكا
    cyl(g, .012, .012, .03, M('#ffd36b', { roughness: .4, metalness: .3 }), MX, 1.6, 0, 10); // المفتاح
    const spin = new THREE.Group(); spin.position.set(MX, 1.535, 0); g.add(spin);
    cyl(spin, .006, .006, .04, wood, 0, -.04, 0, 6);
    const hub = new THREE.Group(); hub.position.y = -.04; spin.add(hub);
    const toyMats = ['#f6a9bf', '#9fd0f0', '#ffd86b', '#ffffff'];
    const toys = [];
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, R = .17;
      const rod = mesh(new THREE.CylinderGeometry(.005, .005, R, 6), wood, hub, Math.cos(a) * R / 2, -.012, Math.sin(a) * R / 2);
      rod.rotation.set(0, -a, Math.PI / 2 + .14);
      const sw = new THREE.Group(); sw.position.set(Math.cos(a) * R, -.035, Math.sin(a) * R); hub.add(sw);
      const L = .12 + (i % 2) * .05;
      mesh(new THREE.CylinderGeometry(.0018, .0018, L, 4), M('#ffffff'), sw, 0, -L / 2, 0, false);   // الخيط
      const toy = new THREE.Group(); toy.position.y = -L - .045; sw.add(toy);
      if (i === 2) {        // نجمة
        const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const aa = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? .022 : .05; k ? sh.lineTo(Math.cos(aa) * r, Math.sin(aa) * r) : sh.moveTo(Math.cos(aa) * r, Math.sin(aa) * r); }
        const st = mesh(new THREE.ExtrudeGeometry(sh, { depth: .016, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }), M(toyMats[i], { roughness: .45 }), toy, 0, 0, -.008);
      } else if (i === 3) { // سحابة
        [[-.03, 0, .03], [0, .012, .04], [.032, 0, .03], [0, -.012, .032]].forEach(([x, y, r]) => sph(toy, r, M('#ffffff', { roughness: .9 }), x, y, 0));
      } else {              // كورة بخطوط
        sph(toy, .045, M(toyMats[i], { roughness: .55 }), 0, 0, 0);
        const ring = mesh(new THREE.TorusGeometry(.046, .005, 6, 20), M('#ffffff', { roughness: .6 }), toy); ring.rotation.x = Math.PI / 2;
      }
      toys.push({ sw, toy, ph: i * 1.7 });
    }
    g.userData.dyn = true;   // متندمجش مع باقي العفش عشان المعلّقة بتلف
    g.userData.mobile = { spin, toys };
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
    // الكرسي الهزاز: رجلين المِهزّة المقوّسة على الأرض و4 رجول واصلة للقعدة ومساند للإيدين (نسخة 125، طلب محمد: كانت رجليه باينة مكسورة وحتت طايرة)
    const R = 1.0, A = .9;
    [-.25, .25].forEach(x => {
      const rk = new THREE.Group(); rk.position.set(x, 0, 0); rk.rotation.y = Math.PI / 2; g.add(rk);
      const r = mesh(new THREE.TorusGeometry(R, .025, 6, 24, A), w, rk, 0, R + .025, 0); r.rotation.z = -Math.PI / 2 - A / 2;
      [-.2, .2].forEach(z => { const y0 = R + .025 - Math.sqrt(R * R - z * z) + .02; box(g, .04, .4 - y0, .04, w, x, y0, z); });
      box(g, .04, .25, .04, w, x, .43, .2);
      box(g, .05, .04, .42, w, x, .66, -.01);
    });
    box(g, .56, .05, .5, w, 0, .38, 0);
    box(g, .56, .65, .05, w, 0, .4, -.25).rotation.x = -.15;
    mesh(cushion(.5, .07, .45, .03, .014), M('#f6b5c5', { roughness: .92 }), g, 0, .465, 0);
    return g;
  },
  shelf() {
    const g = new THREE.Group(), w = M('#f3d9b1');
    box(g, .8, .9, .35, w, 0, 0, 0);
    const t = F.teddy(); t.position.set(-.15, .9, 0); g.add(t);
    box(g, .12, .2, .12, M('#a8d8f0'), .2, .9, 0);
    return g;
  },
  // نفس الشجر اللي في الخروجات: جذع وفروع وورق حقيقي بيتهز (نسخة 251)
  tree(s = 1) { return treeObj(Math.round(s * 20) % 2 ? 'ficus' : 'oak', s * .92, 1 + .12 / s); },
  palm(s = 1) { return treeObj('palm', s * .72); },
  bush(s = 1) { return treeObj('bush', s); },
  // نخلة الزينة جوه البيت في قصرية
  palmIn() {
    const g = new THREE.Group(); mesh(turned([[0, 0], [.13, 0], [.15, .02], [.2, .3], [.215, .32], [.2, .33], [.18, .3], [0, .29]], 24), M('#e9e4da', { roughness: .5 }), g); cyl(g, .18, .18, .01, M('#3d2a1c', { roughness: 1 }), 0, .29, 0, 18);
    const p = treeObj('palmin', 1); p.position.y = .28; g.add(p); return g;
  },
  flowerBed(w = 3, d = 1.1, seed = 0) { return flowerBed(w, d, seed, { M, box }); },
  guitar() {
    const g = new THREE.Group(), w = M('#c0703a', { roughness: .4 });
    const b1 = sph(g, .2, w, 0, .25, 0); b1.scale.z = .35; const b2 = sph(g, .15, w, 0, .5, 0); b2.scale.z = .35;
    mesh(new THREE.CircleGeometry(.06, 16), M('#3a2010'), g, 0, .4, .075);
    box(g, .06, .55, .04, M('#3a2a20'), 0, .6, 0);
    box(g, .09, .14, .04, M('#3a2a20'), 0, 1.15, 0);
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
    mesh(turned([[0, 0], [.15, 0], [.15, .04], [.11, .07], [.1, .18], [.06, .24], [.045, .3], [.036, 2.5], [0, 2.5]], 14), m, g);
    const bulb = sph(g, .16, M('#fff6d8', { emissive: '#000' }), 0, 2.75, 0);
    mesh(turned([[.2, 0], [.19, .02], [.1, .075], [.03, .1], [.022, .15], [0, .16]], 20), m, g, 0, 2.87, 0); cyl(g, .07, .05, .06, m, 0, 2.58, 0, 12);
    g.userData.shade = bulb;
    return g;
  },
  mailbox() {
    const g = new THREE.Group(), r = M('#c0392b', { roughness: .45, side: THREE.DoubleSide });
    mesh(leg(.085, .085, 1.0), M('#5a3d26'), g, 0, .5, 0);
    box(g, .28, .16, .45, r, 0, 1.0, 0); const top = mesh(new THREE.CylinderGeometry(.14, .14, .45, 20, 1, false, 0, Math.PI), r, g, 0, 1.155, 0); top.rotation.set(Math.PI / 2, 0, Math.PI / 2, 'YXZ'); top.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'XYZ');
    box(g, .012, .1, .05, M('#f2c14e'), .147, 1.12, -.06); box(g, .05, .018, .02, M('#d9d9d9', { metalness: .8, roughness: .3 }), 0, 1.12, .232);
    return g;
  },
  clothesline() {
    const g = new THREE.Group(); makeLine(g, { M, mesh, box });
    return g;
  },
  window(w = 1.2, h = 1.1) {
    const g = new THREE.Group(), f = M('#ffffff');
    box(g, w, .08, .24, f, 0, 0, 0); box(g, w, .08, .24, f, 0, h - .08, 0);
    box(g, .08, h, .24, f, -w / 2 + .04, 0, 0); box(g, .08, h, .24, f, w / 2 - .04, 0, 0);
    box(g, .04, h, .2, f, 0, 0, 0);
    const glass = box(g, w - .1, h - .12, .02, M('#cfe8f2', { roughness: .05, metalness: 0, emissive: '#000', transparent: true, opacity: .16, depthWrite: false }), 0, .06, 0, false);
    g.userData.glass = glass;
    return g;
  },
};

/* ---------------- بناء العالم ---------------- */
export function buildWorld(scene, grid) {
  const world = { grid, walls: [], items: {}, pickables: [], floors: [], lamps: [], glows: [], windows: [], movables: {}, keyPrefix: 'm', keyN: {} };
  const root = new THREE.Group(); scene.add(root);

  // الأرض والجنينة
  // الأرض لحد الأفق (نسخة 143): قبل كده كانت 90 متر بس والضباب بيغطي آخرها
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500, 20, 20), new THREE.MeshStandardMaterial({ map: T.grass(166, 166), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.userData.floor = true;
  root.add(ground); world.floors.push(ground);

  // الشارع والرصيف
  const road = new THREE.Mesh(new THREE.PlaneGeometry(500, 5), new THREE.MeshStandardMaterial({ map: T.asphalt(100, 1), bumpMap: T.asphaltBump(100, 1), bumpScale: 2, roughness: .9 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, .01, 21); road.receiveShadow = true; root.add(road);
  for (let x = -250; x < 250; x += 4) box(root, 2, .01, .15, M('#f2f2f2', { roughness: .6 }), x, .012, 21, false);
  box(root, 500, .12, 2, new THREE.MeshStandardMaterial({ map: T.paving(250, 2), roughness: .85 }), 0, -.09, 17.6, false);   // كانت الرجل بتغطس في الرصيف (نسخة 189)

  // ممر الحجارة
  for (let z = 6.6; z < 16; z += .7) {
    const s = mesh(CG(.32, .34, .05, 10), M('#c9c1b4'), root, -4 + (Math.random() - .5) * .15, -.012, z);
    s.scale.x = 1.3; s.rotation.y = Math.random();
  }
  // سور
  const fenceM = M('#f4f0e8');
  const fence = (x1, z1, x2, z2) => {
    const L = Math.hypot(x2 - x1, z2 - z1), n = Math.ceil(L / 1.5);
    for (let i = 0; i <= n; i++) { const t = i / n; const px = x1 + (x2 - x1) * t, pz = z1 + (z2 - z1) * t; box(root, .1, .98, .1, fenceM, px, 0, pz); const c = mesh(CG(.001, .1, .07, 4), fenceM, root, px, 1.015, pz); c.rotation.y = Math.PI / 4; }
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, ang = Math.atan2(z2 - z1, x2 - x1);
    [.35, .8].forEach(y => { const r = box(root, L, .07, .05, fenceM, cx, y, cz); r.rotation.y = -ang; });
    grid.blockSeg(x1, z1, x2, z2, .3);
  };
  fence(-16, -11, 16, -11); fence(-16, -11, -16, 16.5); fence(16, -11, 16, 16.5);
  fence(-16, 16.5, -4.8, 16.5); fence(-3.2, 16.5, 16, 16.5);
  grid.blockOutside(-15.8, -10.8, 15.8, 16.3);

  // الأوض
  // وش الأرضية على ارتفاع الرجل ورجول العفش. كانت أعلى بـ6 سم، فالجزم والسجاد كانوا غرقانين جواها (نسخة 253)
  const FLOOR = .006;
  const floorRect = (x0, z0, x1, z1, tex) => {
    const w = x1 - x0, d = z1 - z0;
    const t = tex.clone(); t.needsUpdate = true; t.repeat.set(w / 3, d / 3);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, .06, d, Math.round(w), 1, Math.round(d)), new THREE.MeshStandardMaterial({ map: t, roughness: .7 }));   // متقسمة بالمتر: المثلث الكبير كان عمقه بيغلط والكاميرا واطية (نسخة 230)
    m.position.set((x0 + x1) / 2, FLOOR - .03, (z0 + z1) / 2); m.receiveShadow = true; m.userData.floor = true;
    m.userData.rep = [w / 3, d / 3]; m.userData.room = world.floors.length;
    root.add(m); world.floors.push(m);
  };
  const oak = T.wood('#b88552'), tile = T.tiles('#ece7df', '#bdb6aa', 4), bath = T.tiles('#d9ecef', '#9fbcc2', 6),
    carpet = T.noise('#f3dde3', .04), walnut = T.wood('#8f6440');
  floorRect(-8, 0, 0, 6, oak);        // الصالة
  floorRect(0, 0, 8, 6, tile);        // المطبخ
  floorRect(-8, -6, -1, 0, walnut);   // أوضة النوم
  floorRect(-1, -6, 3, 0, bath);      // الحمام
  floorRect(3, -6, 8, 0, carpet);     // أوضة النونة
  box(root, 16.4, .03, 12.4, M('#d8d0c4'), 0, -.027, 0, false); // قاعدة
  // عتبة الباب
  box(root, 1.4, .08, 1.2, M('#cfc6b8'), -4, -.066, 6.7, false);

  // الحيطان
  // الحيطة بخامة الدهان (نسخة 143): حبيبات خفيفة وملمس بدل لون مسطّح
  const plaster = T.plaster();
  const wallInner = new THREE.MeshStandardMaterial({ color: '#f1e7d8', roughness: .82, map: plaster.map, bumpMap: plaster.bump, bumpScale: .6 }), wallTop = M('#8a7f73');
  world.wallPaint = wallInner;
  const wall = (x1, z1, x2, z2, col) => {
    const ax = z1 === z2 ? 'x' : 'z';
    const L = ax === 'x' ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const geo = new THREE.BoxGeometry(ax === 'x' ? L + .15 : .15, H, ax === 'x' ? .15 : L + .15);
    geo.translate(0, H / 2, 0);
    // الخامة بمقاس الحيطة الحقيقي (متر ونص لكل حتة) بدل ما تتمط على طول الحيطة
    { const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, ox = (x1 + x2) / 2, oz = (z1 + z2) / 2;
      for (let i = 0; i < P.count; i++) { const nx = Math.abs(N.getX(i)), nz = Math.abs(N.getZ(i)), px = P.getX(i) + ox, py = P.getY(i), pz = P.getZ(i) + oz;
        U.setXY(i, (nx > .5 ? pz : px) / 1.5, (nx > .5 || nz > .5 ? py : pz) / 1.5); } }
    const m = new THREE.Mesh(geo, wallInner);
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
    // من برّه: جلسة وبرواز بارزين، وشيش خشب مفتوح على الحيطة (نسخة 251)
    { const o = (w.ax === 'x' ? z : x) > 0 ? 1 : -1, pl = M('#e2d6c2', { roughness: .85 }), wd = M('#4d6a5e', { roughness: .7 }), at = w.ax === 'x' ? x : z, lim = w.ax === 'x' ? 7.95 : 5.95;
      mesh(edgeBox(ww + .26, .055, .17, .012), pl, g, 0, -.03, o * .14); mesh(edgeBox(ww + .2, .1, .06, .01), pl, g, 0, hh + .05, o * .1); for (const k of [-1, 1]) mesh(edgeBox(.1, hh, .05, .01), pl, g, k * (ww / 2 + .05), hh / 2, o * .1);
      if (hh > .9) for (const k of [-1, 1]) { const q = k * (w.ax === 'x' ? 1 : -1), sw = ww / 2 - .06; if (Math.abs(at + q * (ww / 2 + .1 + sw)) > lim || (w === wf2 && Math.abs(at + q * (ww / 2 + .4) - 2.8) < .9)) continue; const l = mesh(shutter(sw, hh + .02), wd, g, k * (ww / 2 + .115 + sw / 2), hh / 2, o * .1); l.rotation.y = o > 0 ? k * .05 : Math.PI - k * .05; } }
    const p = w.mesh.position; (w.holes ||= []).push([(w.ax === 'x' ? x - p.x : z - p.z) - ww / 2 + .03, (w.ax === 'x' ? x - p.x : z - p.z) + ww / 2 - .03, y + .03, y + hh - .03]);
  };
  win(wb, 1, -6, 0, 1.4, 1.0, .7); win(wb, 6.4, -6, 0); win(wb, -7, -6, 0);
  win(wl, -8, -4.4, Math.PI / 2); win(wl, -8, 1.3, Math.PI / 2);
  win(wr, 8, -3, Math.PI / 2);
  win(wf1, -6.4, 6, 0); win(wf2, 4.2, 6, 0); win(wf2, 1.4, 6, 0);
  // فتحة حقيقية في الحيطة ورا كل شباك (نسخة 167): كان وراه حيطة فبيبان مسدود، دلوقتي بتشوف الجنينة منه
  world.walls.forEach(w => { w.full = w.mesh.geometry; }); world.walls.forEach(w => { w.open = holed(w, world.walls); });
  // باب البيت الحقيقي بقى في doors.js (نسخة 119). ده مكان فاضي بس عشان الكود القديم (الضيوف والحرامي) ميتكسرش
  const door = new THREE.Object3D();
  door.position.set(-3.45, 1.05, 6.55); door.rotation.y = -Math.PI / 2.3;
  world.door = door; world.frontDoor = door;

  // سقف بلكونة صغيرة فوق الباب
  /* ------------- إضافة حاجة للعالم ------------- */
  const local = (it, dx, dz) => {
    const c = Math.cos(it.ry), s = Math.sin(it.ry);
    return [it.x + dx * c + dz * s, it.z - dx * s + dz * c];
  };
  const add = (obj, x, z, ry = 0, foot = null, def = null, y = 0) => {
    obj.position.set(x, y, z); obj.rotation.y = ry; root.add(obj);
    if (foot) grid.blockRect(x, z, foot[0], foot[1], ry, foot[2] ?? .18);
    let it = null;
    if (def) {
      it = { ...def, obj, x, z, ry };
      calcSpots(it, def);
      world.items[def.id] = it;
      obj.traverse(o => { if (o.isMesh) { o.userData.item = def.id; world.pickables.push(o); } });
    }
    if (foot) {
      const pre = world.keyPrefix, n = world.keyN[pre] = (world.keyN[pre] || 0) + 1, key = pre + n;
      const e = { key, obj, foot, x, z, ry, def, it };
      world.movables[key] = e;
      obj.traverse(o => { if (o.isMesh) o.userData.mov = key; });
    }
    return obj;
  };
  const calcSpots = (it, def) => {
    it.spots = (def.spots || [{}]).map(s => {
      const [ax, az] = local(it, s.ax ?? 0, s.az ?? 0);
      const [px, pz] = local(it, s.px ?? s.ax ?? 0, s.pz ?? s.az ?? 0);
      return Object.defineProperty({ ax, az, px, pz, py: s.py ?? 0, ry: it.ry + (s.ry ?? (s.py == null ? Math.PI : 0)), pose: s.pose }, 'obj', { value: it.obj });
    });
  };
  // تحريك حتة عفش لمكان جديد
  world.canPlace = (e, x, z, ry) => {
    const m = e.foot[2] ?? .18;
    grid.unblockRect(e.x, e.z, e.foot[0], e.foot[1], e.ry, m);
    const ok = x > -15.3 && x < 15.3 && z > -10.4 && z < 16 && grid.rectFree(x, z, e.foot[0], e.foot[1], ry, -.12);
    grid.blockRect(e.x, e.z, e.foot[0], e.foot[1], e.ry, m);
    return ok;
  };
  world.moveItem = (key, x, z, ry) => {
    const e = world.movables[key]; if (!e) return;
    const m = e.foot[2] ?? .18;
    grid.unblockRect(e.x, e.z, e.foot[0], e.foot[1], e.ry, m);
    const ox = e.x, oz = e.z, ory = e.ry;
    e.x = x; e.z = z; e.ry = ry;
    e.obj.position.x = x; e.obj.position.z = z; e.obj.rotation.y = ry;
    grid.blockRect(x, z, e.foot[0], e.foot[1], ry, m);
    if (e.it) { e.it.x = x; e.it.z = z; e.it.ry = ry; calcSpots(e.it, e.def); }
    // النور اللي على الحتة دي يتنقل معاها
    world.lamps.forEach(l => {
      if (!l.mov) { let p = l.shade; while (p && p !== root) { if (p === e.obj) { l.mov = key; break; } p = p.parent; } if (!l.mov) return; const c = Math.cos(-ory), s2 = Math.sin(-ory), dx = l.pos[0] - ox, dz = l.pos[2] - oz; l.off = [dx * c + dz * s2, -dx * s2 + dz * c]; }
      if (l.mov !== key) return;
      const c = Math.cos(ry), s2 = Math.sin(ry);
      l.pos[0] = x + l.off[0] * c + l.off[1] * s2; l.pos[2] = z - l.off[0] * s2 + l.off[1] * c;
    });
  };
  // ألوان الحيطان والأرضيات
  world.FLOORS = {
    oak: () => T.wood('#b88552'), walnut: () => T.wood('#8f6440'), pale: () => T.wood('#d8b98e'),
    tile: () => T.tiles('#ece7df', '#bdb6aa', 4), marble: () => T.tiles('#f4f4f2', '#d9d6cf', 2), dark: () => T.tiles('#5a5f66', '#3d4247', 3),
    blue: () => T.tiles('#d9ecef', '#9fbcc2', 6), pink: () => T.noise('#f3dde3', .04), grey: () => T.noise('#c9ccd1', .05),
  };
  const floorTex = {};
  world.paintWalls = col => { world.wallPaint.color.set(col); };
  world.setFloor = (room, kind) => {
    const f = world.floors[room], mk = world.FLOORS[kind]; if (!f || !mk) return;
    const base = floorTex[kind] || (floorTex[kind] = mk());
    const t = base.clone(); t.needsUpdate = true; t.repeat.set(...f.userData.rep);
    f.material.map = t; f.material.needsUpdate = true;
  };

  const tvScr = T.screen();
  const scrMat = new THREE.MeshBasicMaterial({ color: '#0a0a0a', map: null });
  world.tv = { mat: scrMat, scr: tvScr, on: false };

  /* الصالة */
  add(F.rug(T.rug('#c0694e', '#f3e1c7', '#7a3b2a'), 3.6, 2.6), -5.1, 3.2, Math.PI / 2);
  add(F.tvStand(scrMat), -7.6, 3.2, Math.PI / 2, [1.9, .5], {
    id: 'tv', name: 'التلفزيون 📺', actions: [{ id: 'tvToggle', label: 'شغّل / اقفل التلفزيون' }, { id: 'tvNext', label: 'قلّب القناة 📺' }, { id: 'tvBig', label: 'اتفرج كبير ⛶' }],
    spots: [{ az: 1.2 }],
  });
  add(F.sofa('#5b7fa6'), -2.9, 3.2, -Math.PI / 2, [2.3, .95], {
    id: 'sofa', name: 'الكنبة 🛋️', actions: [{ id: 'sit', label: 'اقعد' }, { id: 'cuddle', c: 1, label: 'اقعدوا لازقين قدام التلفزيون 🥰' }, { id: 'nap', label: 'نام شوية' }],
    spots: [{ ax: -.18, az: .95, px: -.18, pz: .05, py: .42 }, { ax: .45, az: .95, px: .45, pz: .05, py: .42 }, { ax: 0, az: .95, px: 0, pz: -.05, py: .42 }, { ax: -.06, az: .95, px: -.06, pz: .05, py: .42 }, { ax: .37, az: .95, px: .37, pz: .05, py: .42 }],
  });
  add(world.ctable = F.coffeeTable(), -5.0, 3.2, Math.PI / 2, [1.2, .65]);
  add(F.armchair(), -6.7, 5.15, Math.PI * .8, [.95, .9], {
    id: 'armchair', name: 'الفوتيه', actions: [{ id: 'sit', label: 'اقعد' }],
    spots: [{ az: .95, pz: .05, py: .44 }],
  });
  const fl = add(F.floorLamp(), -7.5, .6, 0, [.4, .4]);
  world.lamps.push({ shade: fl.userData.shade, pos: [-7.5, 1.8, .6] });
  add(F.bookshelf(), -2.2, .32, 0, [1.2, .35]);
  add(F.plant(1.2), -.6, .6, 0, [.5, .5], { id: 'plant1', name: 'الزرعة 🪴', actions: [{ id: 'water', label: 'اسقيها' }], spots: [{ az: .7 }] });
  add(F.plant(1), -7.4, 5.5, 0, [.4, .4]);

  /* المطبخ */
  add(F.fridge(), 7.45, .62, -Math.PI / 2, [.8, .7], {
    id: 'fridge', name: 'التلاجة 🧊', actions: [{ id: 'eat', label: 'كُل حاجة' }, { id: 'drink', label: 'اشرب' }],
    spots: [{ ax: .2, az: 1.08 }],   // برّه مشوار الضلفة وهي بتتفتح
  });
  add(F.counter(1.2, 'sink'), 7.6, 1.9, -Math.PI / 2, [1.2, .62], {
    id: 'ksink', name: 'الحوض', actions: [{ id: 'dishes', label: 'اغسل المواعين 🍽️' }], spots: [{ az: .6, pz: .48 }],
  });
  const stove = add(F.counter(1.2, 'stove'), 7.6, 3.1, -Math.PI / 2, [1.2, .62], {
    id: 'stove', name: 'البوتاجاز 🍳', actions: [{ id: 'cook', label: 'اطبخ' }], spots: [{ az: .62 }],
  });
  world.pot = stove.userData.pot;
  add(F.counter(1.2, 'board'), 7.6, 4.3, -Math.PI / 2, [1.2, .62], {
    id: 'kcounter', name: 'الرخامة 🔪', actions: [{ id: 'cook', k: 1, label: 'اطبخ أكلة 🍳' }], spots: [{ az: .62 }],
  });
  add(F.counter(1.0), 7.6, 5.4, -Math.PI / 2, [1.0, .62]);
  add(F.upperCab(4.6), 7.75, 3.6, -Math.PI / 2, null, null, 1.55);
  // الكراسي جزء من السفرة: بتتنقل وتتلف معاها
  const dt = F.diningTable();
  [[-.4, -.72, 0], [.4, -.72, 0], [-.4, .72, Math.PI], [.4, .72, Math.PI]].forEach(([dx, dz, r]) => { const c = F.chair(); c.userData.mv = 1; c.userData.z0 = dz; c.position.set(dx, 0, dz); c.rotation.y = r; dt.add(c); });
  add(dt, 3.6, 3.2, 0, [1.7, 1.9], {   // الكراسي محسوبة: محدش يعدي من وسطها (نسخة 151)
    id: 'table', name: 'السفرة', actions: [{ id: 'sit', label: 'اقعد على السفرة' }, { id: 'dine', label: 'اتغدّى' }],
    spots: [{ ax: -1.15, az: -.85, px: -.4, pz: -.72, py: .48, ry: 0 }, { ax: 1.15, az: .85, px: .4, pz: .72, py: .48, ry: Math.PI }, { ax: -1.15, az: .85, px: -.4, pz: .72, py: .48, ry: Math.PI }],   // بيدخل على الكرسي من الجنب مش من ضهره
  });
  const kl = new THREE.Group(); cyl(kl, .01, .01, 1.0, M('#333'), 0, 1.6, 0, 4);
  const kshade = cyl(kl, .25, .1, .2, M('#2f2f2f'), 0, 1.45, 0, 16);
  const kbulb = sph(kl, .08, M('#fff6d8', { emissive: '#000' }).clone(), 0, 1.45, 0); // خامة لوحدها: كانت مشتركة مع لمبات الجنينة فكانت بتنوّر معاها
  add(kl, 3.6, 3.2); world.lamps.push({ shade: kbulb, pos: [3.6, 1.7, 3.2] });
  add(F.plant(.9), .7, 5.4, 0, [.4, .4]);

  /* أوضة النوم */
  add(F.rug(T.rug('#e8d5c0', '#b07a48', '#ffffff'), 2.6, 1.8), -4.5, -2.6);
  const bed = add(F.bed('#c95b6b'), -4.5, -4.82, 0, [1.95, 2.2], {
    id: 'bed', name: 'السرير 🛏️', actions: [{ id: 'sleep', label: 'نام 😴' }, { id: 'lie', label: 'ريّح شوية' }],
    spots: [{ ax: -1.25, az: .2, px: -.42, pz: .72, py: .55, ry: 0 }, { ax: 1.25, az: .2, px: .42, pz: .72, py: .55, ry: 0 }],
  });
  // أباجورة على كل كومودينو، ولكل واحدة زرار لوحدها (نسخة 128، طلب محمد)
  [-5.85, -3.15].forEach((x, i) => { const n = add(F.nightstand(), x, -5.55, 0, [.5, .42], { id: i ? 'bedlampR' : 'bedlampL', name: 'الأباجورة 🕯️', actions: [], spots: [{ ax: i ? .45 : -.45, az: .45 }] }); n.userData.shade.material = n.userData.shade.material.clone(); world.lamps.push({ shade: n.userData.shade, pos: [x, 1.0, -5.5], small: true, room: 'bed', lk: i ? 'lampR' : 'lampL' }); });
  // نجفة أوضة النوم (بيتحكم فيها مفتاح النور جنب الباب)
  {
    const pl = new THREE.Group(), brass = M('#b8955a', { metalness: .7, roughness: .35 });
    cyl(pl, .06, .06, .03, brass, 0, H - .03, 0, 14);
    cyl(pl, .006, .006, .42, M('#333'), 0, H - .45, 0, 6);
    const shade = cyl(pl, .14, .26, .2, new THREE.MeshStandardMaterial({ color: '#f6ecd8', roughness: .8, side: THREE.DoubleSide }), 0, H - .66, 0, 24);
    shade.castShadow = false; pl.userData.shade = shade;
    add(pl, -4.5, -2.9); world.lamps.push({ shade, pos: [-4.5, 1.9, -2.9], room: 'bed' });
  }
  add(F.wardrobe(), -7.6, -2.4, Math.PI / 2, [1.5, .62], {
    id: 'wardrobe', name: 'الدولاب 👕', actions: [{ id: 'outfit', label: 'غيّر لبسك' }], spots: [{ az: 1.1 }],
  });
  add(F.dresser(), -2.1, -.35, Math.PI, [1.1, .45]);
  add(F.plant(1), -1.5, -5.5, 0, [.4, .4]);

  /* الحمام */
  add(F.shower(), 2.35, -5.35, 0, [1.1, 1.1], {
    id: 'shower', name: 'الدُش 🚿', actions: [{ id: 'shower', label: 'خد شاور 🚿', b: 1 }], spots: [{ az: 1.0, px: .12, pz: -.16, ry: Math.PI }, { az: 1.0, px: .12, pz: .3, ry: Math.PI }],
  });
  add(F.toilet(), -.45, -5.45, 0, [.45, .65], {
    id: 'toilet', name: 'التواليت 🚽', actions: [{ id: 'toilet', label: 'استخدم' }], spots: [{ az: .7, pz: .3, py: .44, ry: 0 }, { az: .48 }, { ax: .2, az: .4 }],
  });
  add(F.bathSink(), .75, -5.65, 0, [.6, .45], {
    id: 'bsink', name: 'الحوض', actions: [{ id: 'wash', label: 'اغسل وشك 💦' }], spots: [{ az: .44 }, { ax: -.29, az: .47 }, { ax: .29, az: .47 }, { ax: .62, az: .24 }],
  });
  add(F.washer(), 2.5, -3.5, -Math.PI / 2, [.62, .6], {
    id: 'washer', name: 'الغسالة 🧺', actions: [{ id: 'laundry', label: 'شغّل الغسيل' }], spots: [{ az: .98 }],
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
  // لمبة أوضة النونة: كانت كورة طايرة في الهوا (نسخة 141، طلب محمد)، بقت معلّقة من السقف بقاعدة وسلك زي باقي اللمبات
  const nl = new THREE.Group();
  cyl(nl, .06, .06, .03, M('#f7f1e6', { roughness: .5 }), 0, H - .03, 0, 14);
  cyl(nl, .006, .006, .28, M('#d9d2c4'), 0, H - .31, 0, 6);
  cyl(nl, .035, .045, .05, M('#f7f1e6', { roughness: .5 }), 0, H - .36, 0, 12);
  const nb = sph(nl, .1, M('#ffe9b3', { emissive: '#000' }), 0, H - .44, 0); nl.traverse(o => { o.castShadow = false; }); add(nl, 5.5, -2.8);   // من غير ضل: كانت بترمي بقعة على الأرض في نص الأوضة
  world.lamps.push({ shade: nb, pos: [5.5, H - .6, -2.8], small: true });

  /* الجنينة */
  // الشجر بيتهز مع الريح وقت المطر (نسخة 114)
  world.trees = [
    add(F.tree(1.1), -11, 9, 0, [.6, .6]),
    add(F.tree(.95, '#5a9a40'), 9, 12.5, 0, [.6, .6]),
    add(F.palm(1), 12, 3, 0, [.6, .6]),
    add(F.tree(1.2, '#467f35'), -12.5, -5, 0, [.6, .6]),
    add(F.palm(.9), 11.5, -7.5, 0, [.6, .6]),
    add(F.tree(.9), -13, 14, 0, [.6, .6]),
  ];
  [[-7, 6.7], [-6, 6.75], [-1.6, 6.7], [5.8, 6.75], [7.2, 6.7]].forEach(([x, z]) => add(F.bush(.9), x, z, Math.random() * 3, [1.1, .75]));
  add(F.flowerBed(3, 1.1), 1.8, 9.2, 0, [3, 1.1], {
    id: 'flowers', name: 'الورد 🌷', actions: [{ id: 'water', label: 'اسقي الورد' }], spots: [{ az: .82 }],
  });
  add(F.flowerBed(2, .9, 4), -8.5, 9.5, 0, [2, .9]);
  add(F.bench(), 5.2, 10.5, Math.PI, [1.6, .55], {
    id: 'bench', name: 'الدكة 🌳', actions: [{ id: 'sit', label: 'اقعد' }],
    spots: [{ ax: -.4, az: .75, px: -.4, pz: -.09, py: .47 }, { ax: .4, az: .75, px: .4, pz: -.09, py: .47 }],
  });
  [[-5, 15.6], [-3, 15.6], [-5.2, 9]].forEach(([x, z]) => { const l = add(F.lampPost(), x, z, 0, [.3, .3]); world.lamps.push({ shade: l.userData.shade, pos: [x, 2.7, z], outdoor: true }); });
  // بطانية على النجيلة: تناموا عليها وتتفرجوا على النجوم بالليل
  {
    const pc = new THREE.Group(), cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const x = cv.getContext('2d'); x.fillStyle = '#3d6fb6'; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 64; i += 16) { x.fillRect(i, 0, 6, 64); x.fillRect(0, i, 64, 6); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 4); t.colorSpace = THREE.SRGBColorSpace;
    box(pc, 1.75, .025, 2.15, new THREE.MeshStandardMaterial({ map: t, roughness: .95 }), 0, 0, 0);
    // مخدات طرية نازلة في النص تحت الراس (مش مكعبات)
    [-.32, .32].forEach(px => { const p = mesh(new THREE.SphereGeometry(.25, 18, 10), M('#f4efe6', { roughness: .9 }), pc, px, .035, -.93); p.scale.set(1, .2, .62); });
    add(pc, -11.5, -7.5, 0, null, { id: 'picnic', name: 'بطانية النجوم 🌌', actions: [{ id: 'lie', label: 'نام واتفرج على السما 🌌' }], spots: [{ ax: -1.15, az: .62, px: -.32, pz: .62, py: .05, ry: 0 }, { ax: 1.15, az: .62, px: .32, pz: .62, py: .05, ry: 0 }] });
  }
  add(F.mailbox(), -2.3, 15.7, 0, [.3, .45], { id: 'mailbox', name: 'صندوق البريد 📬', actions: [], spots: [{ az: -.7, ry: Math.PI }] });
  add(F.clothesline(), 0, -8.6, 0, [3.3, .8], { id: 'clothes', name: 'حبل الغسيل 👕', actions: [{ id: 'gather', label: 'لمّ الغسيل 🧺' }], spots: [{ az: 1.0, ry: Math.PI }] });
  add(foldTable({ M, box }), 2.35, -8.3, 0, [.92, .58], { id: 'ftable', name: 'ترابيزة التطبيق 👕', actions: [{ id: 'fold', label: 'طبّق الغسيل' }], spots: [{ az: .66, pz: .56, ry: Math.PI }] });

  // عداد الكهربا (بيتصلح وقت ما النور يقطع)
  const fuse = new THREE.Group();
  box(fuse, .45, .6, .14, M('#d8d8d8', { metalness: .4, roughness: .5 }), 0, 1.2, 0);
  box(fuse, .3, .2, .02, M('#1d2b3a'), 0, 1.45, .075);
  box(fuse, .06, .06, .02, M('#e2574c', { emissive: '#e2574c', emissiveIntensity: .6 }), .12, 1.32, .075);
  add(fuse, 2.8, 6.17, 0, null, { id: 'fuse', name: 'عداد الكهربا ⚡', actions: [], spots: [{ az: .75, ry: Math.PI }] });
  // هدية على الباب
  const gift = new THREE.Group(); gift.userData.dyn = 1;   // الغطا والشريطة بيتحركوا، فمش بتندمج
  box(gift, .55, .45, .55, M('#e2574c'), 0, 0, 0);
  box(gift, .6, .1, .6, M('#c8443a'), 0, .45, 0);
  box(gift, .1, .56, .62, M('#f2c14e'), 0, 0, 0); box(gift, .62, .56, .1, M('#f2c14e'), 0, 0, 0);
  [-1, 1].forEach(sd => { const b = mesh(new THREE.TorusGeometry(.1, .03, 6, 12), M('#f2c14e'), gift, sd * .09, .62, 0); b.rotation.y = Math.PI / 2; b.rotation.x = sd * .5; });
  add(gift, -2.95, 7.05, .3, null, { id: 'gift', name: 'هدية 🎁', actions: [{ id: 'opengift', label: 'افتح الهدية 🎁' }], spots: [{ az: 1.0, ry: Math.PI }] });
  gift.visible = false;

  // شجر بعيد حوالين البيت وعلى الناحية التانية من الشارع: مش صحرا نجيلة لحد الأفق (نسخة 251)
  { const L = [], put = (kind, x, z, s) => L.push({ kind, x, z, s, ry: x * 1.7 + z }); for (let i = 0; i < 9; i++) put(i % 3 ? 'ficus' : 'oak', -52 + i * 13 + (i % 2) * 3, 27 + (i * 7) % 6, .95 + (i % 4) * .12);
    [[-27, 6], [-31, -7], [-24, -19], [-10, -24], [3, -21], [15, -26], [27, -17], [30, -3], [25, 9]].forEach(([x, z], i) => put(i % 2 ? 'oak' : 'ficus', x, z, 1 + (i % 3) * .16)); [[-19.5, 14.2], [20, 14], [21, -9], [-20, -13.5]].forEach(([x, z], i) => put('palm', x, z, .8 + (i % 2) * .12));
    world.far = plantTrees(L, root, false); }
  world.ground = ground;
  world.local = local;
  world.add = add; world.root = root; world.F = F; world.M = M; world.box = box; world.cyl = cyl; world.sph = sph; world.mesh = mesh;
  world.wallBack = wb;
  world.removeItem = id => {
    const it = world.items[id]; if (!it) return;
    root.remove(it.obj); delete world.items[id];
    world.pickables = world.pickables.filter(o => o.userData.item !== id);
  };
  world.fairy = []; world.tank = world.ftn = null;
  // تخفيف: بندمج الحتت الصغيرة جوه كل حاجة عشان الموبايل يرسم أقل
  world.optimize = () => {
    root.updateMatrixWorld(true);
    const skip = new Set();
    world.walls.forEach(w => { skip.add(w.mesh); skip.add(w.cap); w.kids.forEach(k => skip.add(k)); });
    world.floors.forEach(f => skip.add(f));
    (world.wallFollow || []).forEach(f => skip.add(f.o)); // لمبات الزينة بتتحرك مع الحيطة فمتندمجش
    const pickSet = new Set(world.pickables);
    const mergeInto = (holder, meshes, castOK) => {
      holder.updateMatrixWorld(true);
      const inv = new THREE.Matrix4().copy(holder.matrixWorld).invert(), mm = new THREE.Matrix4();
      const by = new Map();
      for (const o of meshes) {
        if (Array.isArray(o.material) || o.isSkinnedMesh || o.isInstancedMesh) continue;
        let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
        if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
        if (!g.attributes.normal) g.computeVertexNormals();
        g.applyMatrix4(mm.multiplyMatrices(inv, o.matrixWorld));
        const key = o.material.uuid + '|' + (o.userData.item || '') + '|' + (o.userData.mov || '') + '|' + (o.userData.floor ? 1 : 0);
        if (!by.has(key)) by.set(key, { mat: o.material, ud: { ...o.userData }, list: [], cast: false, pick: false });
        const e = by.get(key); e.list.push(g); e.cast = e.cast || o.castShadow; e.pick = e.pick || pickSet.has(o);
        o.parent.remove(o); if (pickSet.has(o)) pickSet.delete(o);
      }
      by.forEach(e => {
        const geo = mergeGeometries(e.list, false); e.list.forEach(x => x.dispose()); if (!geo) return;
        const m = new THREE.Mesh(geo, e.mat); m.userData = e.ud; m.castShadow = castOK && e.cast; m.receiveShadow = true;
        m.matrixAutoUpdate = false; m.updateMatrix();   // الحتة المدموجة مش بتتحرك لوحدها (بتمشي مع اللي شايلها)، فمش لازم نحسبها كل فريم
        holder.add(m); if (e.pick) pickSet.add(m);
      });
    };
    // 1) كل حتة عفش لوحدها
    root.children.slice().forEach(ch => {
      if (skip.has(ch) || !ch.isGroup || ch.userData.shade || ch.userData.screen || ch.userData.pot || ch.userData.glass || ch.userData.dyn) return;
      let dyn = false; ch.traverse(o => { if (o !== ch && (o.userData.shade || o.userData.screen || o.userData.pot || o.isLight || o.isSkinnedMesh)) dyn = true; });
      if (dyn) return;
      // الحتت اللي بتتحرك (ضلف التلاجة والدولاب، باب الغسالة، كراسي السفرة) بتندمج لوحدها جوه نفسها.
      // قبل كده كانت بتندمج مع باقي الحاجة، فالضلفة كانت بتلف فاضية والباب اللي بيبان عمره ما اتفتح (نسخة 150)
      const mv = []; ch.traverse(o => { if (o !== ch && o.userData.mv) mv.push(o); });
      const inMv = o => { for (; o && o !== ch; o = o.parent) if (o.userData.mv) return true; return false; };
      mv.forEach(g => { if (g.userData.noBatch) return; const l = []; g.traverse(o => { if (o.isMesh) l.push(o); }); if (l.length > 1) mergeInto(g, l, true); });
      const meshes = []; ch.traverse(o => { if (o.isMesh && !inMv(o)) meshes.push(o); });
      if (meshes.length > 1) mergeInto(ch, meshes, true);
    });
    // 2) الحاجات الصغيرة الثابتة (السور، حجارة الممر، خطوط الشارع...)
    const loose = root.children.filter(o => o.isMesh && !skip.has(o) && !o.userData.item && !o.userData.mov && !pickSet.has(o));
    if (loose.length > 1) { const holder = new THREE.Group(); root.add(holder); mergeInto(holder, loose, false); holder.matrixAutoUpdate = false; holder.updateMatrix(); }
    world.pickables = [...pickSet];
  };
  return world;
}

/* ---------------- حاجات المحل ---------------- */
export const SHOP = [
  { id: 'palm_in', name: 'نخلة للصالة', icon: '🌴', price: 60, lvl: 1 },
  { id: 'painting', name: 'لوحة لأوضة النوم', icon: '🖼️', price: 100, lvl: 1 },
  { id: 'lights', name: 'زينة وفوانيس', icon: '🏮', price: 150, lvl: 2 },
  { id: 'guitar', name: 'جيتار', icon: '🎸', price: 200, lvl: 2 },
  { id: 'cat', name: 'قطة', icon: '🐱', price: 250, lvl: 2 },
  { id: 'dog', name: 'كلب حراسة', icon: '🐕', price: 400, lvl: 2 },
  { id: 'aquarium', name: 'حوض سمك', icon: '🐠', price: 300, lvl: 3 },
  { id: 'swing', name: 'مرجيحة', icon: '🪢', price: 400, lvl: 3 },
  { id: 'bbq', name: 'شواية', icon: '🍖', price: 450, lvl: 4 },
  { id: 'fountain', name: 'نافورة', icon: '⛲', price: 600, lvl: 5 },
  { id: 'car', name: 'عربية', icon: '🚗', price: 1500, lvl: 6 },
];

export function placeShopItem(world, id) {
  world.keyPrefix = 's_' + id + '_';
  try { placeShopItem0(world, id); } finally { world.keyPrefix = 'm'; }
}
// لمبات الزينة متعلقة على الحيطة اللي قدام: لما الحيطة تتقص عشان الكاميرا، بتنزل معاها وتفضل ماشية على حرف الحيطة اللي فاضل
// (مبتختفيش ومبتفضلش طايرة في الهوا)
function frontKid(world, x, o) {
  const w = world.walls.find(w => w.ax === 'x' && w.pos === 6 && (x < -4 ? w.mesh.position.x < -4 : w.mesh.position.x > -4));
  if (w) (world.wallFollow ||= []).push({ o, w, y0: o.position.y });
}
function placeShopItem0(world, id) {
  const { F, M, box, cyl, sph, mesh, add } = world;
  if (id === 'palm_in') add(F.palmIn(), -.7, 5.3, 0, [.6, .6]);
  if (id === 'painting') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 180; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 180); gr.addColorStop(0, '#ffb36b'); gr.addColorStop(.6, '#f26b5b'); gr.addColorStop(1, '#5b3a6b');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 180);
    g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(128, 110, 38, 0, 7); g.fill();
    g.fillStyle = '#3a2a4a'; g.beginPath(); g.moveTo(0, 180); g.lineTo(0, 130); g.quadraticCurveTo(80, 100, 140, 140); g.quadraticCurveTo(200, 120, 256, 135); g.lineTo(256, 180); g.fill();
    g.font = '40px serif'; g.textAlign = 'center'; g.fillText('❤', 128, 60);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const fr = new THREE.Group();
    box(fr, 1.5, 1.08, .05, M('#c9a24a', { metalness: .5, roughness: .4 }), 0, 0, 0);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.36, .94), new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); pic.position.set(0, .54, .03); fr.add(pic);
    fr.position.set(-4.5, 1.45, -5.88); world.root.add(fr); world.wallBack.kids.push(fr);
  }
  if (id === 'lights') {
    const cols = ['#ff5a5a', '#ffd24a', '#5ad1ff', '#7dff7a', '#ff8fe0'];
    for (let i = 0; i <= 40; i++) {
      const x = -8 + i * .4, y = 2.45 - Math.abs(Math.sin(i * .78)) * .18;
      const b = sph(world.root, .05, (world.fairyM ||= cols.map(c => new THREE.MeshStandardMaterial({ color: c, emissive: '#000' })))[i % 5], x, y, 6.15);
      b.castShadow = false; world.fairy.push(b); frontKid(world, x, b);
    }
    [-5, -3].forEach(x => {
      const f = new THREE.Group();
      cyl(f, .14, .1, .32, new THREE.MeshStandardMaterial({ color: '#f2b84e', emissive: '#000', transparent: true, opacity: .92 }), 0, 0, 0, 8);
      cyl(f, .03, .14, .12, M('#b8862e', { metalness: .6 }), 0, .32, 0, 8);
      f.position.set(x, 1.7, 6.35); world.root.add(f); world.fairy.push(f.children[0]); frontKid(world, x, f);
    });
  }
  if (id === 'guitar') {
    const g = F.guitar();
    g.rotation.x = -.25;
    add(g, -6.7, .35, 0, [.4, .3], { id: 'guitar', name: 'الجيتار 🎸', actions: [{ id: 'guitar', label: 'اعزف 🎶' }], spots: [{ az: .9, pz: .9, ry: 0 }] });
  }
  if (id === 'aquarium') {
    const g = mkTank(world);
    add(g, 2.4, 5.55, Math.PI, [1.3, .5], { id: 'aquarium', name: 'حوض السمك 🐠', actions: [{ id: 'feedfish', label: 'أكّل السمك 🐟' }], spots: [{ az: .58 }] });
  }
  if (id === 'swing') {
    const g = new THREE.Group(), w = M('#8a5a33');
    [-1, 1].forEach(sd => { [-.5, .5].forEach(z => { const p = box(g, .1, 2.5, .1, w, sd * .9, 0, z * .6); p.rotation.x = z * .35; }); });
    const bar = box(g, 2.0, .1, .1, w, 0, 2.35, 0); bar.rotation.z = 0;
    const pivot = new THREE.Group(); pivot.position.set(0, 2.35, 0); g.add(pivot);
    [-.3, .3].forEach(x => cyl(pivot, .012, .012, 1.9, M('#ddd'), x, -1.9, 0, 4));
    box(pivot, .75, .06, .35, M('#e2574c'), 0, -1.93, 0);
    world.swing = { pivot, g };
    add(g, -11, 3, Math.PI / 2, [2.0, 1.2], { id: 'swing', name: 'المرجيحة 🪢', actions: [{ id: 'swing', label: 'اتمرجح' }], spots: [{ ax: 0, az: 1.2, px: 0, pz: 0, py: .45 }] });
  }
  if (id === 'bbq') {
    const g = bbqObj(new THREE.Group(), { M, box });
    add(g, 5, -8.6, 0, [1.34, .5], { id: 'bbq', name: 'الشواية 🍖', actions: [{ id: 'bbq', label: 'اشوي 🔥' }], spots: [{ az: .68, ry: 0 }] });
    world.items.bbq.spots[0].ry = Math.PI; // يبص على الشواية
  }
  if (id === 'fountain') {
    const g = mkFountain(world);
    add(g, 9.5, 8.5, 0, [2.4, 2.4], { id: 'fountain', name: 'النافورة ⛲', actions: [{ id: 'wish', label: 'ارمي عملة واتمنى 🪙' }], spots: [{ az: 1.6, ry: Math.PI }] });
  }
  if (id === 'micro') {
    // ميكروويف على الرخامة اللي جنب الرخامة الكبيرة
    const g = new THREE.Group(), body = M('#e9e9ea', { roughness: .35, metalness: .2 }), dark = M('#1b1d21', { roughness: .2 });
    box(g, .5, .3, .36, body, 0, 0, 0);
    // باب الميكروويف بيتفتح (نسخة 125)
    const dp = new THREE.Group(); dp.position.set(-.23, 0, .181); g.add(dp);
    const door = box(dp, .34, .24, .01, new THREE.MeshStandardMaterial({ color: '#202428', roughness: .1, transparent: true, opacity: .85 }), .17, .03, 0);
    door.castShadow = false; g.userData.doors = [{ p: dp, open: -1.6 }];
    box(g, .1, .24, .01, dark, .19, .03, .181);
    const light = box(g, .3, .2, .3, new THREE.MeshStandardMaterial({ color: '#2a2a24', emissive: '#ffcf70', emissiveIntensity: 0 }), -.06, .05, 0, false);
    const plate = cyl(g, .1, .1, .01, M('#dfe6ea', { roughness: .1 }), -.06, .05, 0, 16); plate.castShadow = false;
    [0, 1, 2].forEach(i => box(g, .05, .015, .005, M('#9fd0ea', { emissive: '#3a8acb', emissiveIntensity: .6 }), .19, .2 - i * .04, .187, false));
    g.userData.light = light; g.userData.plate = plate;
    add(g, 7.62, 5.4, -Math.PI / 2, null, { id: 'micro', name: 'الميكروويف ♨️', actions: [], spots: [{ az: .72 }] }, .94);
  }
  if (id === 'ps') {
    // البلايستيشن تحت التلفزيون ودراعين
    const tv = world.items.tv; if (!tv || world.items.ps) return;
    const g = new THREE.Group(), blk = M('#15161a', { roughness: .35 }), wht = M('#eceef2', { roughness: .3 });
    box(g, .36, .07, .26, wht, 0, 0, 0); box(g, .3, .075, .2, blk, 0, 0, 0);
    box(g, .2, .004, .004, M('#4aa3ff', { emissive: '#2a7aff', emissiveIntensity: 1 }), 0, .072, .131, false);
    [-.13, .13].forEach(x => { const p = new THREE.Group(); box(p, .14, .025, .06, blk, 0, 0, 0); p.position.set(x + .38, 0, .05); p.rotation.y = x * 2; g.add(p); });
    g.position.set(0, .5, .02); tv.obj.add(g);
    // نخلي الضغط عليه ينفع
    world.items.ps = { id: 'ps', name: 'البلايستيشن 🎮', actions: [], spots: tv.spots.map(s => Object.defineProperty({ ...s }, 'obj', { value: tv.obj })), x: tv.x, z: tv.z, ry: tv.ry, obj: g };
    g.traverse(o => { if (o.isMesh) { o.userData.item = 'ps'; world.pickables.push(o); } });
  }
  if (id === 'ac') {
    // تكييف سبليت على حيطة الصالة الشمال
    const wl = world.walls.find(w => w.ax === 'z' && w.pos === -8);
    const g = new THREE.Group(), body = M('#f4f5f6', { roughness: .3 });
    const b = box(g, .95, .3, .22, body, 0, 0, 0);
    box(g, .95, .02, .01, M('#d6d9dc'), 0, .2, .111, false);
    const flap = new THREE.Group(); flap.position.set(0, .03, .1); box(flap, .85, .015, .07, M('#e6e8ea'), 0, 0, .035, false); g.add(flap);
    box(g, .05, .015, .005, M('#7fe07f', { emissive: '#3aff3a', emissiveIntensity: .5 }), .38, .06, .111, false);
    g.userData.flap = flap;
    add(g, -7.86, 4.95, Math.PI / 2, null, { id: 'ac', name: 'التكييف', actions: [], spots: [{ az: 2.4 }] }, 2.05);
    if (wl) wl.kids.push(g);
  }
  if (id === 'tv55') {
    // شاشة أكبر: نكبّر الإطار والشاشة نفسها (القنوات واليوتيوب بيمشوا معاها)
    const tv = world.items.tv; if (!tv) return;
    const scr = tv.obj.userData.screen; if (!scr || scr.userData.big) return;
    scr.userData.big = 1;
    const K = 1.45;
    const bez = tv.obj.children.find(o => o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - 1.5) < .01 && Math.abs(o.geometry.parameters.height - .88) < .01);
    if (bez) { bez.scale.set(K, K, 1); bez.position.y = .62 + .88 * K / 2; bez.material = M('#0b0b0d', { roughness: .25, metalness: .3 }); }
    scr.scale.set(K, K, 1); scr.position.y = .62 + .88 * K / 2 - (.66 + .44 - 1.1) * K;
  }
  if (id === 'car' && world.loadProp) {
    const g = new THREE.Group();
import('./car.js?v=262').then(m => { const c = world.myCar = m.buildCar({ color: '#8f1d22' }); g.add(c.root); world.dressCar && world.dressCar(); world.lookCar && world.lookCar(); c.root.traverse(o => { if (o.isMesh) { o.userData.item = 'car'; world.pickables.push(o); } }); });   // عربيتكم الحقيقية (نسخة 154)
    box(g, 1.7, .02, 3.6, M('#333'), 0, 0, 0, false).visible = false;
    add(g, 12.3, 12.8, Math.PI, [2.1, 4.9], { id: 'car', name: 'العربية 🚗', actions: [{ id: 'drive', label: 'اركب 🚗' }, { id: 'garage', label: 'الجراج' }], spots: [{ ax: 1.4, az: 0, px: .4, pz: -.1, py: .3, ry: 0 }] });
    return;
  }
  if (id === 'car') {
    const g = new THREE.Group(), red = M('#c62f2f', { metalness: .4, roughness: .35 });
    box(g, 1.8, .55, 3.8, red, 0, .3, 0);
    box(g, 1.6, .5, 1.9, red, 0, .85, -.2);
    [[.81, 0], [-.81, 0]].forEach(([x]) => box(g, .02, .38, 1.7, M('#9fd0ea', { roughness: .05, metalness: .3 }), x, .9, -.2));
    box(g, 1.5, .38, .02, M('#9fd0ea', { roughness: .05 }), 0, .9, .76);
    box(g, 1.5, .38, .02, M('#9fd0ea', { roughness: .05 }), 0, .9, -1.16);
    [[-.85, 1.2], [.85, 1.2], [-.85, -1.25], [.85, -1.25]].forEach(([x, z]) => { const w = cyl(g, .34, .34, .25, M('#1a1a1a'), x, .34, z, 16); w.rotation.z = Math.PI / 2; w.position.y = .34; });
    [-.6, .6].forEach(x => box(g, .3, .12, .02, M('#fff6c0', { emissive: '#fff6c0', emissiveIntensity: .4 }), x, .5, 1.91));
    add(g, 12.3, 12.8, Math.PI, [1.9, 3.9], { id: 'car', name: 'العربية 🚗', actions: [{ id: 'drive', label: 'اركب 🚗' }], spots: [{ ax: 1.4, az: 0, px: .4, pz: -.1, py: .3, ry: 0 }] });
  }
}

/* ---------------- قطة ---------------- */
export function makeCat(THREEref = THREE) {
  const g = new THREE.Group(), o = new THREE.MeshStandardMaterial({ color: '#f0a050', roughness: .8 }), w = new THREE.MeshStandardMaterial({ color: '#fff4e6' });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .25, 4, 10), o); body.rotation.x = Math.PI / 2; body.position.y = .2; body.castShadow = true; g.add(body);
  const head = new THREE.Group(); head.position.set(0, .3, .2); g.add(head);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(.1, 14, 10), o); hd.castShadow = true; head.add(hd);
  [-1, 1].forEach(sd => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(.04, .07, 4), o); ear.position.set(sd * .055, .09, 0); head.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.015, 8, 6), new THREE.MeshStandardMaterial({ color: '#2a2a2a' })); eye.position.set(sd * .04, .02, .088); head.add(eye);
  });
  const muz = new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), w); muz.position.set(0, -.03, .08); muz.scale.z = .6; head.add(muz);
  const legs = [[-.06, .14], [.06, .14], [-.06, -.14], [.06, -.14]].map(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .16, 6), o); l.position.set(x, .08, z); g.add(l); return l; });
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.015, .02, .3, 6), o); tail.position.set(0, .3, -.27); tail.rotation.x = -.7; g.add(tail);
  return { root: g, legs, tail, head };
}

// الحيطة متقسمة حتت حوالين الشبابيك، بنفس خامة الدهان ومقاسها
function holed(w, all) {
  const G = w.full, P = G.parameters, ax = w.ax, L = ax === 'x' ? P.width : P.depth, T = ax === 'x' ? P.depth : P.width, o = w.mesh.position, parts = [];
  const add = (a, b, y0, y1) => { if (b - a > .001 && y1 - y0 > .001) parts.push([a - .002, b + .002, y0, y1]); };   // متداخلين سنة، عشان ميبانش خط بين الحتة والتانية
  // حيطة طرفها جوه حيطة تانية بتقف أول ما تدخلها: وش مايل أوي ورا وش تاني بسنة بيطلع خط متقطع على أي موبايل (نسخة 230). وركن البيت من برّه بيتقفل بوش من الحيطة القدامية والورانية
  const c0 = ax === 'x' ? o.x : o.z, me_ = ax === 'x' ? o.z : o.x, OUT = ax === 'x' && Math.abs(o.z) > 5.9, e0 = Math.abs(c0 - L / 2) > 8, e1 = Math.abs(c0 + L / 2) > 8;
  const cut = (end, sg) => { if (OUT) return end; const at = c0 + end; for (const q of all) { if (q.ax === ax) continue; const Q = q.full.parameters, m = q.mesh.position, cx = ax === 'x' ? m.x : m.z, cz = ax === 'x' ? m.z : m.x, ql = (ax === 'x' ? Q.depth : Q.width) / 2, qt = (ax === 'x' ? Q.width : Q.depth) / 2; if (Math.abs(me_ - cz) <= ql + .01 && Math.abs(at - cx) <= qt + .01) return cx - sg * (qt - .005) - c0; } return end; };
  const A0 = cut(-L / 2, -1), B0 = cut(L / 2, 1);
  let u = A0; for (const [a, b, y0, y1] of [...(w.holes || [])].sort((p, q) => p[0] - q[0])) { add(u, a, 0, H); add(a, b, 0, y0); add(a, b, y1, H); u = b; } add(u, B0, 0, H);
  const pos = [], nor = [], uv = [], idx = [];
  // وشوش الأطراف بين الحتة والتانية متترسمش (كانت بتلمع خط رفيع في نص الحيطة)، وبتترسم بس جوه فتحة الشباك. آخر الحيطة من جوه دايمًا جوه حيطة تانية أو ورا حلق باب
  const EN = ax === 'x' ? [0, 1] : [4, 5], put = (a, b, y0, y1, on) => {
    const g = new THREE.BoxGeometry(ax === 'x' ? b - a : T, y1 - y0, ax === 'x' ? T : b - a), m = (a + b) / 2, base = pos.length / 3; g.translate(ax === 'x' ? m : 0, (y0 + y1) / 2, ax === 'x' ? 0 : m);
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = Math.abs(n.getX(i)), nz = Math.abs(n.getZ(i)), px = x + o.x, pz = z + o.z; pos.push(x, y, z); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push((nx > .5 ? pz : px) / 1.5, (nx > .5 || nz > .5 ? y : pz) / 1.5); }
    g.index.array.forEach((k, i) => { if (on((i / 6) | 0)) idx.push(base + k); }); g.dispose();
  };
  for (const [a, b, y0, y1] of parts) put(a, b, y0, y1, f => !EN.includes(f));
  for (const [a, b, y0, y1] of w.holes || []) { put(a - .01, a, y0, y1, f => f === EN[0]); put(b, b + .01, y0, y1, f => f === EN[1]); }
  if (OUT) put(-L / 2, L / 2, 0, H, f => f === EN[0] && e1 || f === EN[1] && e0);
  else if (ax === 'z') put(A0, B0, 0, H, f => f === EN[0] && B0 === L / 2 || f === EN[1] && A0 === -L / 2);   // فتحة الصالة على المطبخ من غير حلق
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.parameters = P; return g;
}

/* قص الحيطان اللي قدام الكاميرا (زي The Sims) */
export function updateWalls(world, cam, dt, inside) {   // inside: الكاميرا جوه الأوضة، فالحيطان كلها واقفة
  const dx = cam.position.x, dz = cam.position.z;
  for (const w of world.walls) {
    let cut;
    if (w.ax === 'x') cut = dz > 0 ? w.pos > -5.9 : w.pos < 5.9;
    else cut = dx > 0 ? w.pos > -7.9 : w.pos < 7.9;
    if (inside || (cut && ((world.wallUp && world.wallUp(w)) || (world.wallUp2 && world.wallUp2(w))))) cut = false;   // حيطة عليها لوحة بصوركم وانت قدامها (pics.js)
    // لو الكاميرا من فوق خالص منقصش
    const target = cut ? CUT / H : 1;
    w.s += (target - w.s) * Math.min(1, dt * 8); if (Math.abs(target - w.s) < .002) w.s = target;
    w.mesh.scale.y = w.s;
    w.cap.position.y = H * w.s + .01;
    const vis = w.s > .7;
    w.kids.forEach(k => (k.visible = vis));
    if (w.open) { const g = w.s === 1 ? w.open : w.full; if (w.mesh.geometry !== g) w.mesh.geometry = g; }
  }
  if (world.wallFollow) for (const f of world.wallFollow) f.o.position.y = f.y0 * f.w.s;
}
