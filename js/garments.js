// 👔 لبس بجد فوق الجسم (نسخة 142): بدلة شغل بجاكيت وكرافتة، جاكيت جلد، ترينج بخطوط، جلابية، فستان سهرة،
// فستان خروج، عباية. كل قطعة متفصّلة على جسم الشخصية نفسها (نفس العضم) فبتتحرك معاها في المشي والقعدة،
// والجيبة الطويلة نازلة لحد الرجلين وبتمشي مع متوسط الرجلين عشان متتقطعش زي البنطلون.
import * as THREE from 'three';
import { bodyOf, infoOf, rigid } from './wear.js?v=253';
import { neckGeo, neckFade } from './neck.js?v=253';
import { REAL, SKIN, fit } from './outfit.js?v=253';

const _v = new THREE.Vector3(), _c = new THREE.Color(), _o = new THREE.Vector3();
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rnd = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };

/* ---------- قماش ---------- */
let weaveT = null, flowerT = null;
const weave = () => weaveT || (weaveT = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 64; i += 2) { x.fillStyle = `rgba(0,0,0,${.03 + (i % 4 ? .02 : 0)})`; x.fillRect(0, i, 64, 1); x.fillRect(i, 0, 1, 64); }
  for (let i = 0; i < 300; i++) { const v = 225 + Math.floor(Math.random() * 30); x.fillStyle = `rgba(${v},${v},${v},.5)`; x.fillRect(Math.random() * 64, Math.random() * 64, 1, 1); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); t.colorSpace = THREE.SRGBColorSpace; return t;
})());
// ورد صغير على فستان الخروج
const flowers = () => flowerT || (flowerT = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  x.fillStyle = '#8fbcdc'; x.fillRect(0, 0, 128, 128);
  const fl = (cx, cy, r, col) => { x.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; x.beginPath(); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * .75, 0, 7); x.fill(); } x.fillStyle = '#f6d36b'; x.beginPath(); x.arc(cx, cy, r * .55, 0, 7); x.fill(); };
  const pts = [[16, 20], [70, 12], [110, 40], [40, 60], [90, 80], [20, 104], [64, 112], [118, 108]];
  pts.forEach(([a, b], i) => fl(a, b, 4 + (i % 3), i % 2 ? '#f7f2ee' : '#f2b8c6'));
  x.fillStyle = 'rgba(90,140,90,.55)'; pts.forEach(([a, b]) => { x.beginPath(); x.ellipse(a + 9, b + 4, 4, 2, .6, 0, 7); x.fill(); });
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
})());
const mats = {};
const MAT = {
  cloth: () => mats.cloth || (mats.cloth = new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, map: weave(), roughness: .88, side: THREE.DoubleSide })),
  wool: () => mats.wool || (mats.wool = new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, map: weave(), roughness: .78, side: THREE.DoubleSide })),
  leather: () => mats.leather || (mats.leather = new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, roughness: .38, metalness: .05, side: THREE.DoubleSide })),
  satin: () => mats.satin || (mats.satin = new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, roughness: .66, metalness: 0, side: THREE.DoubleSide })),
  flower: () => mats.flower || (mats.flower = new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, map: flowers(), roughness: .85, side: THREE.DoubleSide })),
  plain: () => mats.plain || (mats.plain = new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, roughness: .6, side: THREE.DoubleSide })),
  metal: () => mats.metal || (mats.metal = new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, roughness: .25, metalness: .85 })),
};

/* ---------- طبقة على الجسم نفسه (منفوخة شوية) ---------- */
// pick(i, v) بترجع null (مش متغطي) أو { pf: النفخة, col: لون }
function shell(mesh, I, pick) {
  const geo = mesh.geometry, pos = geo.attributes.position, nor = geo.attributes.normal, n = I.n;
  const keep = new Uint8Array(n), P2 = new Float32Array(n * 3), CL = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    // أول الإيد عند الرسغ (كُم القميص الأحمر بتاع الموديل كان بيبان تحت الكُم): بنعامله كأنه آخر الدراع
    if (I.CAT[i] === 5 && I.U[i] === 0) { _v.fromBufferAttribute(pos, i); const L = I.LAT[i] < 0; const u = _v.sub(L ? I.LU : I.RU).dot(L ? I.aL : I.aR) / (L ? I.aL2 : I.aR2); I.U[i] = u; }
    if (I.CAT[i] === 5 && I.U[i] > 1.035) continue;
    const r = I.CAT[i] === 5 ? (I.CAT[i] = 1, (() => { const x = pick(i); I.CAT[i] = 5; return x; })()) : pick(i);
    if (!r) continue;
    keep[i] = 1;
    const nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i), nl = Math.hypot(nx, ny, nz) || 1, d = r.pf * I.H / nl;
    P2[i * 3] = pos.getX(i) + nx * d; P2[i * 3 + 1] = pos.getY(i) + ny * d; P2[i * 3 + 2] = pos.getZ(i) + nz * d;
    _c.set(r.col).multiplyScalar(r.sh ?? (.96 + rnd(i) * .05)); CL[i * 3] = _c.r; CL[i * 3 + 1] = _c.g; CL[i * 3 + 2] = _c.b;
  }
  const idx = geo.index, out = [];
  for (let q = 0; q < idx.count; q += 3) { const a = idx.getX(q), b = idx.getX(q + 1), c = idx.getX(q + 2); if (keep[a] && keep[b] && keep[c]) out.push(a, b, c); }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(P2, 3));
  sg.setAttribute('normal', nor);
  if (geo.attributes.uv) sg.setAttribute('uv', geo.attributes.uv);
  sg.setAttribute('skinIndex', geo.attributes.skinIndex); sg.setAttribute('skinWeight', geo.attributes.skinWeight);
  sg.setAttribute('color', new THREE.BufferAttribute(CL, 3));
  sg.setIndex(out);
  return sg;
}
// اتجاه النقطة حوالين الدراع (عشان خطوط الترينج تبقى فوق الكُم)
function armUp(I, i, pos) {
  const L = I.LAT[i] < 0, A = L ? I.LU : I.RU, a = L ? I.aL : I.aR, u = I.U[i];
  _v.fromBufferAttribute(pos, i); _o.copy(A).addScaledVector(a, u); _v.sub(_o);
  _v.addScaledVector(a, -_v.dot(a) / (L ? I.aL2 : I.aR2));
  const l = _v.length() || 1; return _v.dot(I.up) / l;
}

/* ---------- جيبة / ديل (من فوق ماشية مع الحوض، ومن تحت مع الرجلين) ---------- */
// o: { t0, t1, flare, pf, col(h, th) , split: قد إيه كل ناحية بتمشي مع رجلها (0 = متوسط الرجلين), legW, open }
function skirt(I, bix, o) {
  const NR = o.rows || 16, NS = 40, rows = [];
  const hip = I.slice(-.08) || { cl: 0, cf: 0, a: .25, b: .18 };
  let pa = 0, pb = 0;
  for (let r = 0; r < NR; r++) {
    const h = r / (NR - 1), t = o.t0 + (o.t1 - o.t0) * h;
    const s = t < -.08 ? hip : (I.slice(t) || hip);
    let a = Math.max(s.a, s.b * 1.1), b = Math.max(s.b, s.a * .62);
    if (t < 0 && r) { a = Math.max(a, pa); b = Math.max(b, pb); }
    pa = a; pb = b;
    const fl = o.flare * Math.pow(h, o.fpow || 1.2);
    const pf = (o.pf ?? .035) + fl;
    rows.push({ t, h, cl: t < -.08 ? hip.cl : s.cl, cf: t < -.08 ? hip.cf : s.cf, a: a + pf, b: b + pf * .92 });
  }
  const V = NR * (NS + 1), P = new Float32Array(V * 3), GA = new Float32Array(V * 3), CL = new Float32Array(V * 3), UV = new Float32Array(V * 2), SI = new Uint16Array(V * 4), SW = new Float32Array(V * 4), ind = [];
  const p = new THREE.Vector3(), split = o.split ?? .45, legMax = o.legW ?? .85;
  for (let r = 0; r < NR; r++) {
    const R = rows[r];
    for (let s = 0; s <= NS; s++) {
      const th = s / NS * Math.PI * 2, sn = Math.sin(th), cs = Math.cos(th), k = r * (NS + 1) + s;
      // كسرات القماش الطويل: تموج خفيف بيزيد تحت
      const wv = 1 + (o.folds || 0) * R.h * Math.sin(th * 9 + rnd(s) * .6);
      p.copy(I.P).addScaledVector(I.up, R.t * I.H).addScaledVector(I.side, (R.cl + R.a * wv * sn) * I.H).addScaledVector(I.fwd, (R.cf + R.b * wv * cs) * I.H);
      P.set([p.x, p.y, p.z], k * 3);
      // نفس القماش ملموم على الرجلين: لما تكون متشالة (lift.js)
      const dn = Math.max(0, Math.min(1, -R.t / Math.max(.2, -I.tFoot))), a1 = hip.a * (1 - .12 * dn) + .05 + .04 * (1 - dn), b1 = hip.b * (1 - .3 * dn * dn) + .045 + .05 * (1 - dn), gk = sstep(.1, .6, -R.t / Math.max(.2, -I.tFoot));
      p.copy(I.P).addScaledVector(I.up, R.t * I.H).addScaledVector(I.side, (R.cl + (R.a + (Math.min(R.a, a1) - R.a) * gk) * wv * sn) * I.H).addScaledVector(I.fwd, (R.cf + (R.b + (Math.min(R.b, b1) - R.b) * gk) * wv * cs) * I.H);
      GA.set([p.x, p.y, p.z], k * 3);
      UV.set([s / NS * (o.uvx || 4), R.h * (o.uvy || 3)], k * 2);
      _c.set(o.col(R.h, th, R.t)).multiplyScalar(.95 + rnd(k) * .05 - (o.folds ? .05 * Math.max(0, Math.sin(th * 9)) * R.h : 0)); CL.set([_c.r, _c.g, _c.b], k * 3);
      const legK = legMax - .35 * Math.max(0, -cs), wLeg = sstep(.04, .3, -R.t) * legK;   // القماش بيمشي مع الفخد من أول الورك، زي الجلد اللي تحته (نسخة 151)
      const side = Math.max(0, Math.min(1, .5 + sn * .9)), sideK = .5 + (side - .5) * split * 2;
      const wR = wLeg * sideK, wL = wLeg - wR;
      const wS = Math.max(0, Math.min(1, (R.t - .08) / .3)) * (1 - wLeg) * .7, wP = 1 - wLeg - wS;
      // تحت الركبة القماش ماشي مع السمانة (وهو قاعد بينزل من الركبة لتحت بدل ما يطلع لقدام زي اللوح)
      const below = bix.LC >= 0 && R.t < I.tKnee + .02;
      SI.set([bix.S, bix.P, below ? bix.LC : bix.L, below ? bix.RC : bix.R], k * 4); SW.set([wS, wP, wL, wR], k * 4);
      if (r < NR - 1 && s < NS) { const a = k, b = k + 1, c = k + NS + 1, d = k + NS + 2; ind.push(a, c, b, b, c, d); }
    }
  }
  const sg = new THREE.BufferGeometry(); sg.userData.hem = o.t1; sg.userData.gather = GA;
  sg.setAttribute('position', new THREE.BufferAttribute(P, 3));
  sg.setAttribute('uv', new THREE.BufferAttribute(UV, 2));
  sg.setAttribute('color', new THREE.BufferAttribute(CL, 3));
  sg.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); sg.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));
  sg.setIndex(ind); sg.computeVertexNormals();
  return sg;
}

/* ---------- أشكال اللبس ---------- */
// الياقة V: عرض الفتحة عند ارتفاع t
const vNeck = (t, t0, w) => t > t0 ? (t - t0) / (.95 - t0) * w : -1;
const torso = c => c === 0;
const SPECS = {
  // 👔 بدلة الشغل: جاكيت بياقة وزراير، قميص أبيض، كرافتة، بنطلون من نفس القماش وجزمة سودا
  suit: (I, body, bix) => {
    const J = '#262a35', LAP = '#1b1e27', tie = '#7a1f2b';
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
      if (c === 1) return I.U[i] < 1.005 ? { pf: .03 + .006 * sstep(.85, .95, I.U[i]), col: J } : null;
      // ديل الجاكيت: نازل على أول الفخد وماشي مع الرجل
      if (c === 2) return t > -.24 ? { pf: .034, col: J, sh: t < -.2 ? .9 : undefined } : null;
      if (!torso(c) || t > 1.0) return null;
      const e = vNeck(t, .34, .13);
      if (fw > 0 && e > 0 && Math.abs(lat) < e) return null;
      const lap = fw > 0 && e > 0 && Math.abs(lat) < e + .035;
      return { pf: .032 + (lap ? .006 : 0) + (t < .05 ? .006 : 0), col: lap ? LAP : J, sh: lap ? .9 : undefined };
    }), mat: MAT.wool() }];
    // الكرافتة والزراير على الصدر
    const front = t => (I.slice(t) || { front: .2 }).front;
    const bits = [];
    for (let k = 0; k < 7; k++) { const t = .86 - k * .085; bits.push({ geo: new THREE.BoxGeometry(.05 + k * .004, .09, .012), t, lat: 0, fw: front(t) + .038, col: tie }); }
    bits.push({ geo: new THREE.BoxGeometry(.045, .03, .018), t: .9, lat: 0, fw: front(.9) + .04, col: tie });
    bits.push({ geo: new THREE.CylinderGeometry(.012, .012, .006, 10), t: .26, lat: .005, fw: front(.26) + .045, rx: Math.PI / 2, col: '#11131a' });
    bits.push({ geo: new THREE.CylinderGeometry(.012, .012, .006, 10), t: .14, lat: .005, fw: front(.14) + .045, rx: Math.PI / 2, col: '#11131a' });
    parts.push({ geo: rigid(I, bits, bix.S2 >= 0 ? bix.S2 : bix.S), mat: MAT.plain() });
    return { parts, under: ['#f2f2ef', J, '#141414'] };
  },
  // 🧥 جاكيت جلد بسوستة وياقة واقفة، تيشيرت غامق، جينز وبوت
  leather: (I, body, bix) => {
    const L = '#3a2318', T = '#2b2b2e';
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
      if (c === 1) return I.U[i] < 1.005 ? { pf: .036 + .008 * sstep(.88, .96, I.U[i]), col: L, sh: .9 + .15 * Math.max(0, armUp(I, i, body.geometry.attributes.position)) } : null;
      if (!torso(c) || t < -.07 || t > 1.02) return null;
      const e = vNeck(t, .84, .05);
      if (fw > 0 && e > 0 && Math.abs(lat) < e) return null;
      return { pf: .036 + (t > .92 ? .01 : 0) + (t < -.02 ? .006 : 0), col: L, sh: .88 + .16 * rnd(i >> 3) };
    }), mat: MAT.leather() }];
    const front = t => (I.slice(t) || { front: .2 }).front;
    const z = []; for (let k = 0; k < 9; k++) { const t = .8 - k * .1; z.push({ geo: new THREE.BoxGeometry(.012, .1, .01), t, lat: .02, fw: front(t) + .043, col: '#b9b4a8' }); }
    parts.push({ geo: rigid(I, z, bix.S2 >= 0 ? bix.S2 : bix.S), mat: MAT.metal() });
    return { parts, under: [T, '#3c5a80', '#5a3a22'] };
  },
  // 🏃 ترينج جيم: جاكيت وبنطلون كحلي بخطين أبيض على الكُم والجنب، وكوتشي أبيض
  track: (I, body, bix) => {
    const N = '#1f2b4d', W = '#f1f1f1', pos = body.geometry.attributes.position;
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
      if (c === 1) { if (I.U[i] > 1.005) return null; return { pf: .03 + (I.U[i] > .93 ? .008 : 0), col: N }; }
      if (c === 2 || c === 3) { if (t < I.tFoot + .12) return null; return { pf: .03 + (t < I.tFoot + .2 ? .008 : 0), col: N }; }
      if (!torso(c) || t > 1.0) return null;
      return { pf: .032 + (t > .93 ? .008 : 0), col: t > .95 ? W : N };
    }), mat: MAT.cloth() }];
    const front = t => (I.slice(t) || { front: .2 }).front;
    const z = []; for (let k = 0; k < 14; k++) { const t = .88 - k * .065; z.push({ geo: new THREE.BoxGeometry(.016, .08, .01), t, lat: 0, fw: front(t) + .046, col: W }); }
    parts.push({ geo: rigid(I, z, bix.S2 >= 0 ? bix.S2 : bix.S), mat: MAT.plain() });
    return { parts, under: [N, N, '#f4f4f4'] };
  },
  // 🕌 جلابية واسعة لحد الكعب بكُم واسع وفتحة صغيرة عند الرقبة
  galab: (I, body, bix) => {
    const G = '#e8e1d0';
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
      if (c === 1) return I.U[i] < 1.005 ? { pf: .04 + .03 * sstep(.4, .95, I.U[i]), col: G } : null;
      if (!torso(c) || t < -.06 || t > 1.0) return null;
      const e = vNeck(t, .8, .035);
      if (fw > 0 && e > 0 && Math.abs(lat) < e) return null;
      return { pf: .045 - .02 * sstep(.09, 0, t) + (fw > 0 && Math.abs(lat) < e + .02 ? .004 : 0), col: G };
    }), mat: MAT.cloth() }];
    parts.push({ geo: skirt(I, bix, { t0: .04, t1: I.tFoot + .1, flare: .16, pf: .05, split: .2, legW: .97, folds: .05, col: () => G }), mat: MAT.cloth() });
    return { parts, under: [G, G, '#6b4a2e'] };
  },
  // 🏠 جلابية البيت بتاعة حماك: مقلّمة بالطول، وياقة القميص اللي تحتها باينة
  galabh: (I, body, bix) => {
    const G = '#b9c3c9';
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
      if (c === 1) return I.U[i] < 1.005 ? { pf: .036 + .026 * sstep(.4, .95, I.U[i]), col: G } : null;
      if (!torso(c) || t < -.06 || t > 1.0 || (t > .87 && Math.abs(lat) < .135)) return null;
      return { pf: .042 - .02 * sstep(.09, 0, t), col: G };
    }), mat: MAT.cloth() }];
    parts.push({ geo: skirt(I, bix, { t0: .04, t1: I.tFoot + .1, flare: .15, pf: .048, split: .2, legW: .97, folds: .05, col: () => G }), mat: MAT.cloth() });
    return { parts, under: [G, G, '#5a3f2a'] };
  },
  // 👗 فستان سهرة ستان طويل لحد الأرض بكُم طويل وحزام دهبي
  evening: (I, body, bix) => {
    const D = '#6d1830', GOLD = '#c9a24a';
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
      if (c === 1) return I.U[i] < 1.005 ? { pf: .024, col: D } : null;
      if (!torso(c) || t < -.04 || t > .98) return null;
      if (fw > 0 && t > .86 && Math.abs(lat) < (t - .86) * .6) return null;
      return { pf: .026, col: D, sh: .9 + .14 * Math.max(0, I.FW[i] * 3) };
    }), mat: MAT.satin() }];
    parts.push({ geo: skirt(I, bix, { t0: I.tWaist - .04, t1: I.tFoot + .02, flare: .2, fpow: 1.5, pf: .03, split: .25, legW: .97, folds: .06, col: () => D }), mat: MAT.satin() });
    const sl = I.slice(I.tWaist) || { front: .2 };
    parts.push({ geo: rigid(I, [{ geo: new THREE.TorusGeometry(.085, .012, 6, 28).scale(1, 1, .7), t: I.tWaist - .02, lat: 0, fw: sl.cf ?? 0, rx: Math.PI / 2, col: GOLD }], bix.S), mat: MAT.metal() });
    return { parts, under: [D, D, GOLD] };
  },
  // 👰 فستان الفرح: ستان أبيض ضيق من فوق ومنفوش لحد الأرض بحزام فضي
  bride: (I, body, bix) => {
    const D = '#fbf8f4', S = '#dfe3ea';
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
      if (c === 1) return I.U[i] < 1.005 ? { pf: .022, col: D } : null;
      if (!torso(c) || t < -.04 || t > .98) return null;
      if (fw > 0 && t > .84 && Math.abs(lat) < (t - .84) * .75) return null;
      return { pf: .026, col: D };
    }), mat: MAT.satin() }];
    parts.push({ geo: skirt(I, bix, { t0: I.tWaist - .04, t1: I.tFoot + .02, flare: .42, fpow: 1.05, pf: .035, split: .25, legW: .85, folds: .07, col: () => D }), mat: MAT.satin() });
    const sl = I.slice(I.tWaist) || { front: .2 };
    parts.push({ geo: rigid(I, [{ geo: new THREE.TorusGeometry(.086, .011, 6, 28).scale(1, 1, .7), t: I.tWaist - .02, lat: 0, fw: sl.cf ?? 0, rx: Math.PI / 2, col: S }], bix.S), mat: MAT.metal() });
    return { parts, under: [D, D, S] };
  },
  // 👗 فستان خروج بورد صغير لحد نص السمانة وكُم تلت أرباع
  dress: (I, body, bix, c) => {
    const B = '#ffffff';
    const parts = [{ geo: shell(body, I, i => {
      const cc = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
      if (cc === 1) return I.U[i] < .72 ? { pf: .026 + (I.U[i] > .68 ? .006 : 0), col: B } : null;
      if (!torso(cc) || t < -.04 || t > .98) return null;
      if (fw > 0 && t > .84 && Math.abs(lat) < (t - .84) * .7) return null;
      return { pf: .028, col: B };
    }), mat: MAT.flower() }];
    const mid = I.tKnee + (I.tFoot - I.tKnee) * .5;
    parts.push({ geo: skirt(I, bix, { t0: I.tWaist - .04, t1: mid, flare: .13, pf: .03, split: .55, legW: .97, folds: .04, uvx: 1, uvy: 1, col: () => B }), mat: MAT.flower() });
    return { parts, under: ['#8fbcdc', 'skin', '#efe8df'] };
  },
  // 🧕 عباية سودا واسعة لحد الأرض، والكُم واسع بطرف دهبي
  abaya: (I, body, bix) => {
    const A = '#17171a', GOLD = '#a8854a';
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
      if (c === 1) { if (I.U[i] > 1.005) return null; return { pf: .038 + .05 * sstep(.45, .95, I.U[i]), col: I.U[i] > .93 ? GOLD : A }; }
      if (!torso(c) || t < -.06 || t > 1.0) return null;
      if (fw > 0 && t > .88 && Math.abs(lat) < (t - .88) * .5) return null;
      return { pf: .042 - .02 * sstep(.11, .02, t), col: A };
    }), mat: MAT.cloth() }];
    parts.push({ geo: skirt(I, bix, { t0: .06, t1: I.tFoot + .02, flare: .2, pf: .05, split: .2, legW: .97, folds: .05, col: h => h > .955 ? GOLD : A }), mat: MAT.cloth() });
    return { parts, under: [A, A, '#121212'] };
  },
  // 🩺 بالطو الدكتور: بالطو أبيض مفتوح لحد نص الفخد، قميص لبني وكرافتة، وسماعة حوالين الرقبة (نسخة 154)
  doctor: (I, body, bix) => {
    const W = '#f3f5f4', LAP = '#e3e7e7', K = '#1f2226', T0 = .56;
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
      if (c === 1) return I.U[i] < 1.0 ? { pf: .026 + .008 * sstep(.8, .95, I.U[i]), col: W } : null;
      if (!torso(c) || t < -.05 || t > .99) return null;
      const e = vNeck(t, T0, .115);
      if (fw > 0 && e > 0 && Math.abs(lat) < e) return null;
      const lap = fw > 0 && e > 0 && Math.abs(lat) < e + .045;
      return { pf: .028 + (lap ? .007 : 0), col: lap ? LAP : W, sh: lap ? .95 : undefined };
    }), mat: MAT.plain() }];
    parts.push({ geo: skirt(I, bix, { t0: I.tWaist - .02, t1: I.tKnee + .1, flare: .05, pf: .034, split: .8, legW: .92, folds: .012, col: (h, th) => Math.abs(th < Math.PI ? th : th - Math.PI * 2) < .05 ? '#cfd4d4' : W }), mat: MAT.plain() });
    const front = t => (I.slice(t) || { front: .2 }).front, bits = [];
    for (let k = 0; k < 5; k++) { const t = .9 - k * .07; bits.push({ geo: new THREE.BoxGeometry(.042 + k * .004, .075, .01), t, lat: 0, fw: front(t) + .03, col: '#27456b' }); }
    for (const t of [.48, .32, .16]) bits.push({ geo: new THREE.CylinderGeometry(.011, .011, .006, 10), t, lat: .012, fw: front(t) + .04, rx: Math.PI / 2, col: '#d5d9d9' });
    // السماعة: نازلة على الصدر من الناحيتين
    for (const s of [-1, 1]) for (let k = 0; k < 15; k++) { const t = .97 - k * .03; bits.push({ geo: new THREE.SphereGeometry(.0105, 7, 5).scale(1, 1.9, 1), t, lat: s * (.088 + .03 * Math.sin(k / 14 * Math.PI)), fw: front(t) + .046, col: K }); }
    bits.push({ geo: new THREE.CylinderGeometry(.026, .026, .012, 16), t: .53, lat: -.088, fw: front(.53) + .05, rx: Math.PI / 2, col: '#b9bec4' });
    bits.push({ geo: new THREE.BoxGeometry(.075, .012, .008), t: .55, lat: .13, fw: front(.55) + .034, col: LAP });
    parts.push({ geo: rigid(I, bits, bix.S2 >= 0 ? bix.S2 : bix.S), mat: MAT.plain() });
    return { parts, under: ['#bcd3e6', '#39404d', '#1d1a18'] };
  },
  // 🚒 بدلة المطافي: جاكيت وبنطلون تقيل بشرايط فسفوري عاكسة، وحزام أنبوبة الهوا على الكتاف (نسخة 152)
  fireman: (I, body) => {
    const N = '#23262f', Y = '#d8e24a', K = '#0c0c0e', near = (x, a, w) => Math.abs(x - a) < w;
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i], u = I.U[i];
      if (c === 1) return u < 1.005 ? { pf: .036 + (u > .86 ? .006 : 0), col: near(u, .82, .05) ? Y : N } : null;
      if (c === 2 || c === 3) { if (t < I.tFoot + .1) return null; const top = t > -.24; return { pf: (top ? .044 : .034) + (t < I.tFoot + .2 ? .012 : 0), col: near(t, I.tKnee - .28, .06) ? Y : N }; }
      if (!torso(c) || t > 1.02) return null;
      const strap = t > .3 && near(Math.abs(lat), .17, .035);
      return { pf: .04 + (strap ? .012 : 0) + (t > .93 ? .008 : 0), col: strap ? K : near(t, .12, .05) ? K : near(t, .45, .055) ? Y : N };
    }), mat: MAT.wool() }];
    return { parts, under: [N, N, '#101012'] };
  },
  // 🍽️ لبس الجرسون: قميص أبيض بكُم طويل وببيونة، ومريلة سودا
  waiter: (I, body, bix) => {
    const B = '#1d1c20', W = '#efeae0';
    const front = t => (I.slice(t) || { front: .2 }).front;
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i];
      if (c === 1) return I.U[i] < 1.0 ? { pf: .02 + (I.U[i] > .92 ? .006 : 0), col: W } : null;
      if (!torso(c) || t < -.03 || t > .985) return null;
      return { pf: .022, col: W };
    }), mat: MAT.cloth() }];
    const bits = [], y = .885;
    for (const s of [1, -1]) bits.push({ geo: new THREE.ConeGeometry(.024, .05, 4).rotateZ(s * Math.PI / 2), t: y, lat: s * .02, fw: front(y) + .034, col: '#5a1a1c' });
    bits.push({ geo: new THREE.BoxGeometry(.016, .02, .02), t: y, lat: 0, fw: front(y) + .038, col: '#48130f' });
    for (let k = 0; k < 4; k++) bits.push({ geo: new THREE.CylinderGeometry(.006, .006, .004, 8), t: .76 - k * .13, lat: 0, fw: front(.76 - k * .13) + .027, rx: Math.PI / 2, col: '#d8d2c4' });
    parts.push({ geo: rigid(I, bits, bix.S2 >= 0 ? bix.S2 : bix.S), mat: MAT.plain() });
    parts.push({ geo: skirt(I, bix, { t0: I.tWaist + .02, t1: I.tKnee - .10, flare: .04, pf: .036, split: .6, legW: .95, folds: .012, col: h => h < .07 ? '#34313a' : B }), mat: MAT.cloth() });
    return { parts, under: [W, '#17171b', '#141416'] };
  },
  // 🏖️ لبس البحر (نسخة 160): هو تيشيرت بحر بكُم لحد الكوع وشورت لحد الركبة، وهي بوركيني بكُم طويل وتونيك
  swimm: (I, body) => {
    const N = '#16324f', S = '#25a5a8', O = '#d8573a', W = '#f1ece0';
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], u = I.U[i];
      if (c === 1) return u < .5 ? { pf: .016 + .006 * sstep(.4, .5, u), col: u > .43 ? S : N } : null;
      if (c === 2 || c === 3) { if (t < I.tKnee + .02) return null; const k = sstep(-.1, I.tKnee, t); return { pf: .034 + .03 * k, col: t < I.tKnee + .06 ? '#b8432c' : O }; }
      if (!torso(c) || t > 1.0) return null;
      if (t < .06) return { pf: .034, col: O };
      return { pf: .018, col: t > .955 ? S : Math.abs(lat) > .175 ? S : N };
    }), mat: MAT.plain() }];
    return { parts, under: [N, '#1a2b40', '#20262e'] };   // ليجن بحر تحت الشورت وجزمة مية
  },
  swimf: (I, body, bix) => {
    const T = '#0e5f6b', K = '#0a3440', C = '#e58a6b';
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i], u = I.U[i];
      if (c === 1) return u < 1.0 ? { pf: .015, col: u > .93 ? C : T } : null;
      if (c === 2 || c === 3) { if (t < I.tFoot + .1) return null; return { pf: .016, col: K }; }
      if (!torso(c) || t > 1.0) return null;
      return { pf: .02, col: T };
    }), mat: MAT.plain() }];
    parts.push({ geo: skirt(I, bix, { t0: .10, t1: I.tKnee + .16, flare: .07, pf: .03, split: .75, legW: .95, folds: .035, col: h => h > .93 ? C : T }), mat: MAT.plain() });
    return { parts, under: [T, K, '#20262e'] };
  },
  // 🧹 لبس الخدامة: جلابية كحلي لحد نص السمانة بمريلة بيضا قدام، وكُم طويل بأساور بيضا
  maidu: (I, body, bix) => {
    const N = '#2e3d5c', W = '#f2efe6';
    const parts = [{ geo: shell(body, I, i => {
      const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
      if (c === 1) return I.U[i] < 1.0 ? { pf: .03 - .008 * sstep(.6, .95, I.U[i]) + (I.U[i] > .95 ? .006 : 0), col: I.U[i] > .95 ? W : N } : null;
      if (!torso(c) || t < -.04 || t > .99) return null;
      if (fw > 0 && t > .88 && Math.abs(lat) < (t - .88) * .6) return null;
      const bib = fw > .02 && t < .62 && t > I.tWaist - .08 && Math.abs(lat) < .1;
      return { pf: .03 + (bib ? .006 : 0), col: bib ? W : N };
    }), mat: MAT.cloth() }];
    const mid = I.tKnee + (I.tFoot - I.tKnee) * .55;
    parts.push({ geo: skirt(I, bix, { t0: I.tWaist - .06, t1: mid, flare: .12, pf: .036, split: .55, legW: .97, folds: .03, col: (h, th) => Math.cos(th) > .55 && h < .85 ? W : N }), mat: MAT.cloth() });
    return { parts, under: [N, '#3a3030', '#2b2420'] };
  },
  // جيبة الفساتين الطويلة فوق فستان القماش الحقيقي (outfit.js)
  r_evening: (I, body, bix) => ({ parts: [{ geo: skirt(I, bix, { t0: I.tWaist - .1, t1: I.tFoot + .02, flare: .2, fpow: 1.4, pf: .012, split: .25, legW: .97, folds: .07, rows: 22, col: () => '#6d1830' }), mat: MAT.satin() }], under: [] }),
  r_dress: (I, body, bix) => ({ parts: [{ geo: skirt(I, bix, { t0: I.tWaist - .1, t1: I.tKnee + (I.tFoot - I.tKnee) * .5, flare: .13, pf: .012, split: .55, legW: .97, folds: .05, rows: 20, uvx: 1, uvy: 1, col: () => '#ffffff' }), mat: MAT.flower() }], under: [] }),
  r_bride: (I, body, bix) => ({ parts: [{ geo: skirt(I, bix, { t0: I.tWaist - .1, t1: I.tFoot + .02, flare: .42, fpow: 1.05, pf: .012, split: .25, legW: .85, folds: .08, rows: 22, col: () => '#f3eee8' }), mat: MAT.satin() }], under: [] }),
};

// ليلة الرعب بتضيف قطعها هنا وقت ما تتحمّل (nightlady.js)
export const NIGHT_GAR = { SPECS, shell, skirt, rigid, MAT, sstep, rnd };

// الرجل اللي تحت الجيبة مبتترسمش (محدش شايفها)، فالركبة مبتخرقش القماش وانت ماشي أو قاعد (نسخة 151)
function underSkirt(body, I, hem) {
  const g = body.geometry, ix = g.index; if (!ix) return null;
  const top = -.16, bot = hem + .2, hid = i => (I.CAT[i] === 2 || I.CAT[i] === 3) && I.T[i] < top && I.T[i] > bot;
  const keep = [], out = new THREE.BufferGeometry();
  for (let q = 0; q < ix.count; q += 3) { const a = ix.getX(q), b = ix.getX(q + 1), c = ix.getX(q + 2); if (!(hid(a) && hid(b) && hid(c))) keep.push(a, b, c); }
  for (const k in g.attributes) out.setAttribute(k, g.attributes[k]);
  if (g.morphAttributes) out.morphAttributes = g.morphAttributes; out.morphTargetsRelative = g.morphTargetsRelative;
  out.userData = g.userData; out.boundingBox = g.boundingBox; out.boundingSphere = g.boundingSphere;
  if (g.groups.length) return null;   // جسم بكذا خامة: نسيبه زي ما هو
  out.setIndex(keep); return out;
}

function build(c, body, key) {
  const I = infoOf(body); if (!I || !SPECS[key]) return null;
  const bix = { P: I.bi('Bip01_Pelvis'), S: Math.max(0, I.bi('Bip01_Spine')), L: I.bi('Bip01_L_Thigh'), R: I.bi('Bip01_R_Thigh'), S2: I.bi('Bip01_Spine2'), LC: I.bi('Bip01_L_Calf'), RC: I.bi('Bip01_R_Calf') };
  const geoCache = body.geometry.userData.gar || (body.geometry.userData.gar = {});
  const spec = geoCache[key] || (geoCache[key] = SPECS[key](I, body, bix, c));
  const objs = spec.parts.map(({ geo, mat }) => {
    const o = new THREE.SkinnedMesh(geo, mat); o.bind(body.skeleton, body.bindMatrix);
    o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; o.userData.wear = 1;
    if (body.userData.item) o.userData.item = body.userData.item;
    body.add(o); return o;
  });
  const hem = spec.parts.map(p => p.geo.userData.hem).find(h => h !== undefined);
  if (hem !== undefined && !('bare' in spec)) spec.bare = underSkirt(body, I, hem);
  return { objs, bare: spec.bare || null, under: spec.under.map(x => x === 'skin' ? (SKIN[c.modelName] || '#d4a18a') : x) };
}

// key: اسم القطعة أو null. بترجع ألوان اللي تحت [فوق، تحت، جزمة] أو null
export function dressGar(c, key) {
  const G = c._gar || (c._gar = { model: null, sets: {}, on: null, tok: 0, fits: {} });
  if (G.model !== c.model) { G.model = c.model; G.sets = {}; G.fits = {}; G.on = null; G.real = null; G.org = null; G.body = bodyOf(c.model); G.full = null; }
  G.off = () => undress(G); const tok = ++G.tok;
  const rk = key === 'abaya' && c.modelName === 'rb_f_5' ? 'abayas' : key, R = key && G.body && c.rb && REAL[rk];
  if (R && !R.bad && R.g === (c.g === 'f' ? 'f' : 'm')) {
    if (G.real === rk) return R.under;
    const F = G.fits[rk];
    if (F && F.mt) { put(c, G, rk, F); return R.under; }
    // لسه بينزل: اللي لابسه دلوقتي بيفضل، وأول ما يجهز بيلبسه لو لسه عايزه
    const P = F || (G.fits[rk] = fit(c, rk, G.body)), model = c.model;
    P.then(f => { if (c.model !== model) return; G.fits[rk] = f; if (G.tok === tok) { c._outfitOn = null; c.applyOutfit(true); } }).catch(e => { console.warn('outfit', rk, e && e.message); G.fits[rk] = null; R.bad = 1; setTimeout(() => { R.bad = 0; }, 60000); if (c.model === model && G.tok === tok) { c._outfitOn = null; c.applyOutfit(true); } });
    return G.real ? REAL[G.real].under : G.on ? G.sets[G.on].under : null;
  }
  undress(G);
  const want = key && G.body && c.rb ? key : null;
  for (const k in G.sets) G.sets[k] && G.sets[k].objs.forEach(o => (o.visible = k === want));
  if (want && !(want in G.sets)) {
    try { G.sets[want] = build(c, G.body, want); } catch (e) { console.warn('garment', e); G.sets[want] = null; }
  }
  G.on = want && G.sets[want] ? want : null;
  const S = G.on && G.sets[G.on]; if (G.body) { if (!G.full) G.full = G.body.geometry; G.body.geometry = S && S.bare ? S.bare : G.full; }
  return G.on ? G.sets[G.on].under : null;
}
// الجسم كله بيتبدّل بالطقم الحقيقي (نفس المجسم في الكود، فاللي بيقيس على الجسم بيقيس على اللبس الجديد)
function put(c, G, key, F) {
  undress(G); const b = G.body, R = REAL[key];
  for (const k in G.sets) G.sets[k] && G.sets[k].objs.forEach(o => (o.visible = false));
  G.on = null; if (G.full) b.geometry = G.full; G.org = { geo: b.geometry, mt: b.material, sk: b.skeleton };
  b.geometry = F.geo; b.material = F.mt; b.skeleton = F.sk; F.more.forEach(o => b.parent.add(o)); G.real = key; G.more = F.more;
  bridge(c, b, key, F);
  if (R.skirt) { if (!(R.skirt in G.sets)) try { G.sets[R.skirt] = build(c, b, R.skirt); } catch (e) { console.warn('gown', e); G.sets[R.skirt] = null; } const S = G.sets[R.skirt]; if (S) { S.objs.forEach(o => (o.visible = true)); if (S.bare) b.geometry = S.bare; } }
}
// جلد الرقبة لحد جوه ياقة الطقم (neck.js)
function bridge(c, b, key, F) {
  if (F.neck === undefined) try {
    let h = null; c.model.traverse(o => { if (o.isSkinnedMesh && /_head$/.test(o.material.name || '')) h = o; }); const g = h && neckGeo(h, b, c.modelName + '|' + key); F.neck = null;
    if (g) { const m = F.neck = new THREE.SkinnedMesh(g, h.material); m.bind(h.skeleton, h.bindMatrix); m.frustumCulled = false; m.receiveShadow = true; m.userData.wear = 1; m.userData.of = h; if (b.userData.item) m.userData.item = b.userData.item;  }
  } catch (e) { console.warn('neck', e); F.neck = null; }
  if (F.neck) { neckFade(F.neck.userData.of, SKIN[c.modelName] || '#c8957b', REAL[key].f === 'gown' ? 1 : .5); F.neck.material = F.neck.userData.of.material; F.neck.userData.of.parent.add(F.neck); }
}
function undress(G) {
  if (!G.real) return; const b = G.body, R = REAL[G.real]; b.geometry = G.org.geo; b.material = G.org.mt; b.skeleton = G.org.sk; G.more.forEach(o => o.removeFromParent()); { const f = G.fits[G.real]; if (f && f.neck) { f.neck.removeFromParent(); neckFade(f.neck.userData.of, null, 0); } } G.more = null;
  if (R.skirt && G.sets[R.skirt]) G.sets[R.skirt].objs.forEach(o => (o.visible = false)); G.real = null; G.org = null;
}
export const garDbg = c => c._gar ? { on: c._gar.real || c._gar.on, keys: Object.keys(c._gar.sets) } : null;
