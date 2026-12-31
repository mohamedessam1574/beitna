// 🐱 قطة حقيقية مبنية بالكود: جسم ناعم بعضم (هيكل) بيتحرك، وفرو طبقات فوق بعض، وعينين بتلمع بالليل، وديل بيتلوى.
// مفيش موديل جاهز: كل حتة (الجسم، الرجلين، الراس، الودان، الديل) معمولة من حلقات ورا بعض ملفوف عليها جلد بيتحرك مع العضم.
// الحركات كلها (مشي، جري، قعدة، نوم كورة، تمطيع، لحس، أكل، خضة) بتتحسب كل فريم من زوايا العضم.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

/* ---------------- ألوان الفرو ---------------- */
export const COATS = {
  orange: { base: '#d4823a', dark: '#9c531d', light: '#efc08a', white: '#f3ebdf', eye: ['#c9d84a', '#7fae2e'], nose: '#d98680', stripes: 1, white_amt: .55 },
  grey: { base: '#8d8b88', dark: '#4b4946', light: '#bdb9b2', white: '#efece6', eye: ['#e2c24a', '#b08a22'], nose: '#c98b8b', stripes: 1, white_amt: .35 },
  tux: { base: '#262422', dark: '#151413', light: '#3a3734', white: '#f2efea', eye: ['#d8c040', '#9aa22a'], nose: '#3a2a2a', stripes: 0, white_amt: 1 },
};

/* ---------------- العضم ---------------- */
// [اسم، الأب، مكانه بالنسبة للأب]
const BONES = [
  ['hips', null, [0, .205, -.115]],
  ['sp1', 'hips', [0, .004, .085]],
  ['sp2', 'sp1', [0, .006, .085]],
  ['chest', 'sp2', [0, .004, .075]],
  ['neck', 'chest', [0, .03, .055]],
  ['head', 'neck', [0, .062, .03]],
  ['shL', 'chest', [.04, -.035, .005]], ['elL', 'shL', [0, -.085, -.014]], ['wrL', 'elL', [0, -.07, .006]], ['pwL', 'wrL', [0, -.016, .012]],
  ['shR', 'chest', [-.04, -.035, .005]], ['elR', 'shR', [0, -.085, -.014]], ['wrR', 'elR', [0, -.07, .006]], ['pwR', 'wrR', [0, -.016, .012]],
  ['thL', 'hips', [.046, -.012, -.005]], ['knL', 'thL', [0, -.078, .038]], ['hkL', 'knL', [0, -.068, -.046]], ['hpL', 'hkL', [0, -.045, .018]],
  ['thR', 'hips', [-.046, -.012, -.005]], ['knR', 'thR', [0, -.078, .038]], ['hkR', 'knR', [0, -.068, -.046]], ['hpR', 'hkR', [0, -.045, .018]],
  ['t0', 'hips', [0, .018, -.085]],
];
for (let i = 1; i < 11; i++) BONES.push(['t' + i, 't' + (i - 1), [0, 0, -.031]]);

export function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

/* ---------------- قوام الشعر (شعرات صغيرة) ---------------- */
let furTexCache = null;
function furTex() {
  if (furTexCache) return furTexCache;
  const S = 128, cell = 4, d = new Uint8Array(S * S * 4);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let cy = 0; cy < S / cell; cy++) for (let cx = 0; cx < S / cell; cx++) {
    for (let k = 0; k < 2; k++) {
      const px = cx * cell + rnd() * cell, py = cy * cell + rnd() * cell, h = .35 + rnd() * .65, r = 1.2 + rnd() * .9;
      for (let y = Math.floor(py - r - 1); y <= py + r + 1; y++) for (let x = Math.floor(px - r - 1); x <= px + r + 1; x++) {
        const xx = (x + S) % S, yy = (y + S) % S, dd = Math.hypot(x + .5 - px, y + .5 - py) / r;
        if (dd > 1) continue;
        const i = (yy * S + xx) * 4;
        if (h * 255 > d[i]) { d[i] = h * 255; d[i + 1] = dd * 255; }
      }
    }
  }
  for (let i = 0; i < S * S; i++) d[i * 4 + 3] = 255;
  const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipMapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return (furTexCache = t);
}
const REP = 34; // كام مرة القوام بيتكرر في المتر

/* ---------------- بناء حتة من حلقات ورا بعض ---------------- */
// rings: [{ c: مركز الحلقة, rx, rt (فوق), rb (تحت), up?, w: [[عضمة، وزن]...] , fur?, p? (تربيع الشكل) }]
export function loft(rings, seg, color, opts = {}) {
  const pos = [], nor = [], uv = [], col = [], fur = [], si = [], sw = [], idx = [];
  const n = rings.length, T = [], S = [], U = [];
  for (let i = 0; i < n; i++) {
    const a = rings[Math.max(0, i - 1)].c, b = rings[Math.min(n - 1, i + 1)].c;
    const t = b.clone().sub(a).normalize();
    const up = (rings[i].up || opts.up || V(0, 1, 0)).clone();
    const s = up.clone().cross(t).normalize();
    if (s.lengthSq() < .5) s.set(1, 0, 0);
    const u = t.clone().cross(s).normalize();
    T.push(t); S.push(s); U.push(u);
  }
  let vlen = 0;
  const circ = r => Math.max(1, Math.round(Math.PI * (r.rx + (r.rt + r.rb) / 2) * REP));
  const uRep = circ(rings[Math.floor(n / 2)]);
  for (let i = 0; i < n; i++) {
    const r = rings[i]; if (i) vlen += r.c.distanceTo(rings[i - 1].c);
    const p = r.p || 2.2;
    for (let j = 0; j <= seg; j++) {
      const a = j / seg * TAU, ca = Math.cos(a), sa = Math.sin(a);
      const cx = Math.sign(ca) * Math.pow(Math.abs(ca), 2 / p), cy = Math.sign(sa) * Math.pow(Math.abs(sa), 2 / p);
      const ry = sa > 0 ? r.rt : r.rb;
      const v = r.c.clone().addScaledVector(S[i], cx * r.rx).addScaledVector(U[i], cy * ry);
      if (r.dent) r.dent(v, a);
      pos.push(v.x, v.y, v.z);
      uv.push(j / seg * uRep, vlen * REP);
      const c = color(v, a, i / (n - 1), r);
      col.push(c.r, c.g, c.b);
      fur.push(typeof r.fur === 'function' ? r.fur(v, a) : (r.fur ?? 1));
      const w = r.wf ? r.wf(v) : r.w;
      for (let k = 0; k < 4; k++) { si.push(w[k] ? w[k][0] : 0); sw.push(w[k] ? w[k][1] : 0); }
    }
  }
  const row = seg + 1;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
    const A = i * row + j, B = A + 1, C = A + row, D = C + 1;
    idx.push(A, B, C, B, D, C);
  }
  // قفل الطرفين
  const cap = (i, flip) => {
    const r = rings[i], ci = pos.length / 3, c = r.c.clone().addScaledVector(T[i], (flip ? 1 : -1) * Math.min(r.rx, r.rt) * .35);
    pos.push(c.x, c.y, c.z); uv.push(0, vlen * REP * (i ? 1 : 0)); const cc = color(c, 0, i / (n - 1), r); col.push(cc.r, cc.g, cc.b); fur.push(typeof r.fur === 'function' ? r.fur(c, 0) : r.fur ?? 1);
    const w = r.wf ? r.wf(c) : r.w; for (let k = 0; k < 4; k++) { si.push(w[k] ? w[k][0] : 0); sw.push(w[k] ? w[k][1] : 0); }
    for (let j = 0; j < seg; j++) { const A = i * row + j, B = A + 1; flip ? idx.push(A, B, ci) : idx.push(B, A, ci); }   // الوش لبرّه: كان في خرم ورا الراس (نسخة 251)
  };
  if (opts.capStart !== false) cap(0, false);
  if (opts.capEnd !== false) cap(n - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aFur', new THREE.Float32BufferAttribute(fur, 1));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// وزن نقطة على سلسلة عضم (كل عضمة مسؤولة عن الحتة اللي بعدها، وعند المفصل بيتقسم الوزن)
export function chainW(p, chain, blend = .28) {
  let best = 0, bt = 0, bd = 1e9;
  for (let j = 0; j < chain.length - 1; j++) {
    const a = chain[j].p, b = chain[j + 1].p, ab = b.clone().sub(a), L2 = ab.lengthSq();
    const t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / L2));
    const d = a.clone().addScaledVector(ab, t).distanceTo(p) + (t <= 0 || t >= 1 ? .002 : 0);
    if (d < bd) { bd = d; best = j; bt = p.clone().sub(a).dot(ab) / L2; }
  }
  const j = best, t = bt, out = [];
  if (t > 1 - blend && j + 1 < chain.length) {
    const k = smooth(1 - blend, 1 + blend, t) * (j + 1 < chain.length - 1 || chain[j + 1].own ? 1 : .5);
    out.push([chain[j].i, 1 - k * .5 - (t > 1 ? k * .5 : 0)], [chain[j + 1].i, k * .5 + (t > 1 ? k * .5 : 0)]);
  } else if (t < blend && j > 0) {
    const k = smooth(blend, -blend, t);
    out.push([chain[j].i, 1 - k * .5], [chain[j - 1].i, k * .5]);
  } else out.push([chain[j].i, 1]);
  const s = out.reduce((a, b) => a + b[1], 0); out.forEach(o => (o[1] /= s));
  return out;
}

export function addAttrs(g, colF, wF, furF) {
  const p = g.attributes.position, n = p.count, col = [], si = [], sw = [], fu = [];
  for (let i = 0; i < n; i++) {
    const v = V(p.getX(i), p.getY(i), p.getZ(i)), c = colF(v); col.push(c.r, c.g, c.b);
    const w = wF(v); for (let k = 0; k < 4; k++) { si.push(w[k] ? w[k][0] : 0); sw.push(w[k] ? w[k][1] : 0); }
    fu.push(furF(v));
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setAttribute('aFur', new THREE.Float32BufferAttribute(fu, 1));
  // uv بالمتر عشان الشعر يبقى بنفس الكثافة
  const uv = g.attributes.uv; for (let i = 0; i < n; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 2);
}

/* ---------------- مادة الفرو (طبقات) ---------------- */
// (نسخة 220) كل الطبقات بتترسم في رسمة واحدة: رقم النسخة هو رقم الطبقة. وأول طبقة (الجسم نفسه) هي بس اللي بيقع عليها ضل، زي الأول
export function furMaterial(shells, len, opts = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, side: opts.side || THREE.FrontSide });
  const U = { uShells: { value: shells }, uLen: { value: len }, uFur: { value: furTex() }, uPuff: { value: 1 }, uGrav: { value: .35 } };
  m.userData.u = U;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aFur; uniform float uShells; flat varying float vL; uniform float uLen; uniform float uPuff; uniform float uGrav; varying vec2 vFurUv; varying float vFurK;')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n  float uLayer = float(gl_InstanceID) / uShells; vL = uLayer;\n  float fl = uLayer * uLen * aFur * uPuff;\n  transformed += normalize(objectNormal) * fl;\n  transformed.y -= uLayer * fl * uGrav;\n  vFurUv = uv; vFurK = aFur;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nflat varying float vL; uniform sampler2D uFur; varying vec2 vFurUv; varying float vFurK;\n#define uLayer vL')
      .replace('#include <lights_fragment_begin>', '#define receiveShadow ( rcvS && vL == 0.0 )\n#include <lights_fragment_begin>\n#undef receiveShadow').replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>').replace('void main() {', 'void main() {\n  bool rcvS = receiveShadow;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (uLayer > 0.0) { if (vFurK < 0.02) discard; vec4 fz = texture2D(uFur, vFurUv); if (fz.r * mix(.62, 1.12, texture2D(uFur, vFurUv * vec2(.42, .085)).r) < uLayer || fz.g > 1.0 - uLayer * 0.75) discard; }')
      .replace('#include <color_fragment>', '#include <color_fragment>\n  { float fs = texture2D(uFur, vFurUv * vec2(.42, .085)).r, fc = texture2D(uFur, vFurUv * vec2(.13, .05) + .37).r, fk = min(1.0, vFurK * 1.4);\n  diffuseColor.rgb *= mix(0.62, 1.1, uLayer) * mix(1.0, (.70 + .46 * fs) * (.84 + .28 * fc), fk); }');
  };
  m.customProgramCacheKey = () => 'catfur3' + (opts.side || 0);
  return m;
}

export function furMesh(geo, skel, shells, len) {
  const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.instanceCount = shells + 1;
  const m = new THREE.SkinnedMesh(g, furMaterial(shells, len)); m.bind(skel); m.castShadow = m.receiveShadow = true;
  m.onBeforeShadow = () => { g.instanceCount = 1; }; m.onAfterShadow = () => { g.instanceCount = shells + 1; };   // الفرو مبيرميش ضل، الجسم بس
  // برّه الشاشة مبيترسمش. الكورة أوسع من الحيوان في أي وضع (متمدد، بينط، واقف على رجليه)
  m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .3, 0), 1.6);
  return m;
}

/* ---------------- بناء القطة ---------------- */
export function buildCat(opts = {}) {
  const coat = COATS[opts.coat] || COATS.orange;
  const SHELLS = opts.shells ?? 10, LEN = opts.len ?? .013;
  const cBase = new THREE.Color(coat.base), cDark = new THREE.Color(coat.dark), cLight = new THREE.Color(coat.light), cWhite = new THREE.Color(coat.white);

  // العضم
  const bones = {}, list = [];
  for (const [n, par, p] of BONES) { const b = new THREE.Bone(); b.name = 'cat_' + n; b.position.set(...p); bones[n] = b; list.push(b); if (par) bones[par].add(b); }
  const root = new THREE.Group(); root.name = 'cat';
  const body = new THREE.Group(); root.add(body); // body: للتمايل (لفة الجسم كله) من غير ما نلعب في مكان القطة
  body.add(bones.hips);
  body.updateMatrixWorld(true);
  const bi = n => list.indexOf(bones[n]);
  const wp = n => bones[n].getWorldPosition(new THREE.Vector3());
  const ch = names => names.map((n, k) => ({ i: bi(n), p: wp(n), own: k === names.length - 1 }));

  // دالة لون الفرو: خطوط تابي + بطن وصدر ورجلين بيضا
  const noise = (x, y, z) => Math.sin(x * 61 + Math.sin(z * 37) * 2) * Math.sin(y * 53 + x * 13) * .5 + Math.sin(z * 29 + y * 17) * .5;
  const coatAt = (v, part, k = 0) => {
    const c = cBase.clone();
    const shade = noise(v.x, v.y, v.z) * .06;
    let stripe = 0;
    if (coat.stripes) {
      if (part === 'body') stripe = smooth(.25, .7, Math.sin((v.z * 46) + Math.sin(v.y * 40) * .9 + noise(v.x, v.y, v.z) * .8)) * smooth(.15, .21, v.y + Math.abs(v.x) * -.25);
      if (part === 'leg') stripe = smooth(.35, .75, Math.sin(v.y * 70 + v.x * 20)) * .8;
      if (part === 'tail') stripe = smooth(.2, .65, Math.sin(k * 26)) * 1.1;
      if (part === 'head') stripe = smooth(.45, .8, Math.sin(v.x * 150) * smooth(.02, .05, v.y - .33 + (v.z - .23) * .2)) * .9;
      if (part === 'body') stripe = Math.max(stripe, smooth(.035, .01, Math.abs(v.x)) * smooth(.24, .27, v.y) * .8); // خط على الضهر
    }
    c.lerp(cDark, Math.min(1, stripe) * .85);
    c.lerp(cLight, Math.max(0, shade));
    let wht = 0;
    if (part === 'body') wht = smooth(.17, .145, v.y - Math.max(0, v.z - .04) * .6) * coat.white_amt + smooth(.13, .18, v.z) * smooth(.235, .2, v.y) * smooth(.05, .02, Math.abs(v.x)) * coat.white_amt;
    if (part === 'leg') wht = smooth(.04, .015, v.y) * Math.min(1, coat.white_amt * 1.6) + (k ? smooth(.14, .09, v.y) * smooth(.0, .02, v.z - .1) * coat.white_amt * .5 : 0);
    if (part === 'head') wht = smooth(.3, .28, v.y) * smooth(.24, .27, v.z) * Math.min(1, coat.white_amt * 1.5) + smooth(.025, .0, Math.abs(v.x) - .006) * smooth(.255, .275, v.z) * smooth(.36, .33, v.y) * coat.white_amt;
    if (part === 'tail') wht = coat === COATS.tux ? smooth(.9, 1, k) : 0;
    c.lerp(cWhite, Math.min(1, wht));
    c.multiplyScalar(1 + shade * .5);
    return c;
  };

  const SEG = opts.seg ?? 18, parts = [];

  // الجسم + الرقبة
  {
    const prof = [ // z, cy, rx, rt, rb
      [-.212, .213, .012, .012, .012], [-.205, .214, .034, .036, .038], [-.19, .212, .052, .052, .058], [-.165, .21, .063, .06, .07], [-.13, .208, .067, .06, .075],
      [-.085, .21, .062, .058, .066], [-.04, .212, .06, .058, .068], [.01, .214, .063, .06, .078], [.06, .216, .066, .06, .086], [.1, .219, .066, .058, .088],
      [.135, .226, .06, .056, .082], [.16, .238, .05, .05, .068], [.18, .256, .043, .045, .054], [.196, .278, .038, .04, .045], [.206, .3, .035, .036, .038], [.212, .318, .032, .032, .032],
    ];
    const chain = ch(['hips', 'sp1', 'sp2', 'chest', 'neck', 'head']);
    chain[0].p.z -= .12; // كل اللي ورا الحوض تبع الحوض
    const rings = prof.map(([z, cy, rx, rt, rb], i) => ({ c: V(0, cy, z), rx, rt, rb, wf: v => chainW(V(0, v.y * .3 + cy * .7, z), chain), fur: v => 1 - smooth(.3, .32, v.y) * .3, up: i > 11 ? V(0, .3, -1).normalize().lerp(V(0, 1, 0), 0).normalize() : null }));
    rings.forEach((r, i) => { if (i > 11) { const t = rings[Math.min(prof.length - 1, i + 1)].c.clone().sub(rings[i - 1].c).normalize(); r.up = V(0, 1, 0).sub(t.clone().multiplyScalar(t.y)).normalize(); if (r.up.lengthSq() < .1) r.up = V(0, 0, -1); } });
    parts.push(loft(rings, SEG + 6, v => coatAt(v, 'body')));
  }

  // الرجلين
  const leg = (side, front) => {
    const s = side === 'L' ? 1 : -1;
    const names = front ? ['sh', 'el', 'wr', 'pw'].map(n => n + side) : ['th', 'kn', 'hk', 'hp'].map(n => n + side);
    const chain = ch(names);
    const P = chain.map(c => c.p);
    // نقط على طول الرجل من فوق لتحت
    const radii = front ? [[.034, .042], [.026, .032], [.019, .021], [.015, .016], [.013, .014]] : [[.044, .057], [.036, .048], [.024, .028], [.018, .02], [.014, .016], [.012, .013], [.012, .012]];
    const top = P[0].clone().add(V(-s * .014, .025, front ? .004 : -.01));
    const pts = front ? [top, P[0].clone().lerp(P[1], .45), P[1], P[1].clone().lerp(P[2], .5), P[2]] : [top, P[0].clone().lerp(P[1], .5), P[1], P[1].clone().lerp(P[2], .5), P[2], P[2].clone().lerp(P[3], .5), P[3].clone().add(V(0, .006, 0))];
    const rings = pts.map((c, i) => ({ c, rx: radii[i][0], rt: radii[i][1], rb: radii[i][1], up: V(0, 0, 1), wf: v => chainW(c, chain, .3), fur: front ? 1 - i * .12 : 1 - i * .08 }));
    // قبة مدورة فوق (عشان أول الرجل ميبانش مقطوع لما تقعد)
    const base = bi(front ? 'chest' : 'hips'), rootW = d => [[chain[0].i, 1 - (.35 + d * .5)], [base, .35 + d * .5]];   // أول الرجل نصه ماشي مع الجسم (نسخة 251)
    const dir = pts[0].clone().sub(pts[1]).normalize();
    [[.6, .9], [.85, .62], [1, .25]].reverse().forEach(([d, k]) => rings.unshift({ c: pts[0].clone().addScaledVector(dir, d * (front ? .02 : .03)), rx: rings[0].rx * k, rt: rings[0].rt * k, rb: rings[0].rb * k, up: V(0, 0, 1), wf: v => rootW(d), fur: 1 }));
    rings[3].wf = () => rootW(.25);
    parts.push(loft(rings, SEG, v => coatAt(v, 'leg', front ? 1 : 0), { capStart: true }));
    // الكف (رجل صغيرة مدورة)
    const pc = P[3].clone().add(V(0, .006, .004));
    const paw = new THREE.SphereGeometry(1, 12, 8).toNonIndexed ? new THREE.SphereGeometry(1, 12, 8) : null;
    paw.scale(.017, .011, .022); paw.translate(pc.x, pc.y + .001, pc.z + .004);
    addAttrs(paw, v => coatAt(v, 'leg', 1), () => [[chain[3].i, 1]], () => .45);
    parts.push(paw);
  };
  leg('L', true); leg('R', true); leg('L', false); leg('R', false);

  // الديل
  {
    const names = []; for (let i = 0; i <= 10; i++) names.push('t' + i);
    const chain = ch(names);
    const rings = [];
    const N = 22;
    for (let i = 0; i <= N; i++) {
      const k = i / N, a = chain[0].p, b = chain[10].p.clone().add(V(0, 0, -.026));
      const c = a.clone().lerp(b, k).add(V(0, 0, i === 0 ? .03 : 0));
      const r = i === 0 ? .016 : .0165 - k * .005 + (k > .92 ? -(k - .92) * .1 : 0);
      rings.push({ c, rx: r, rt: r, rb: r, w: chainW(c, chain, .4), fur: 1.2 + k * .5, p: 2 });
    }
    parts.push(loft(rings, 12, (v, a, k) => coatAt(v, 'tail', k)));
  }

  // الراس
  const headOrigin = wp('head');
  {
    const hw = [[bi('head'), 1]];
    const prof = [ // z(بالنسبة لعضمة الراس), cy, rx, rt, rb, p
      [-.056, .006, .012, .012, .012], [-.05, .006, .032, .033, .028], [-.036, .007, .047, .046, .038], [-.016, .004, .054, .049, .046],
      [.004, .0, .057, .045, .05], [.02, -.005, .05, .036, .047], [.032, -.011, .038, .027, .036], [.043, -.015, .03, .02, .029],
      [.052, -.017, .024, .015, .021], [.058, -.017, .018, .011, .015], [.062, -.017, .01, .007, .009],
    ];
    const eyes = [-1, 1].map(s => V(s * .023, .006, .043));
    const rings = prof.map(([z, cy, rx, rt, rb], i) => ({
      c: V(headOrigin.x, headOrigin.y + cy, headOrigin.z + z), rx, rt, rb, w: hw, p: i > 5 ? 2.4 : 2.1,
      dent: v => { // تجويف العينين
        for (const e of eyes) { const ew = V(headOrigin.x + e.x, headOrigin.y + e.y, headOrigin.z + e.z), d = v.distanceTo(ew); if (d < .02) v.lerp(ew, (1 - d / .02) * .25); }
      },
      fur: v => { let f = .55; for (const e of eyes) { const d = v.distanceTo(V(headOrigin.x + e.x, headOrigin.y + e.y, headOrigin.z + e.z)); f = Math.min(f, smooth(.012, .022, d) * .55); } return f * (1 - smooth(.05, .065, v.z - headOrigin.z) * .7); },
    }));
    parts.push(loft(rings, SEG + 4, v => coatAt(v, 'head')));
    // خدود الشنب والدقن
    [[.012, -.021, .05, .0135], [-.012, -.021, .05, .0135], [0, -.036, .041, .012]].forEach(([x, y, z, r]) => {
      const g = new THREE.SphereGeometry(r, 10, 8); g.scale(1, .85, .9); g.translate(headOrigin.x + x, headOrigin.y + y, headOrigin.z + z);
      addAttrs(g, v => coatAt(v, 'head'), () => hw, () => .3); parts.push(g);
    });
  }

  const geo = mergeGeometries(parts.map(g => { g.deleteAttribute('normal'); g.computeVertexNormals(); return g; }));
  const skel = new THREE.Skeleton(list);
  const meshes = [furMesh(geo, skel, SHELLS, LEN)]; body.add(meshes[0]);

  /* --------- حاجات مربوطة بالراس: عينين، جفون، ودان، مناخير، شنب، لسان --------- */
  const head = bones.head;
  const furCol = cBase.clone();
  const lidMat = new THREE.MeshStandardMaterial({ color: coat === COATS.tux ? cBase : cBase.clone().lerp(cDark, .3), roughness: .9 });
  // قوام العين: قزحية بلونين وحتة سودا في النص (البؤبؤ لوحده)
  const ic = document.createElement('canvas'); ic.width = 64; ic.height = 64;
  { const g = ic.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, coat.eye[1]); gr.addColorStop(.55, coat.eye[0]); gr.addColorStop(.9, coat.eye[1]); gr.addColorStop(1, '#2b2a1a'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 50; i++) { const a = Math.random() * TAU, r1 = 8 + Math.random() * 6, r2 = 20 + Math.random() * 10; g.strokeStyle = `rgba(60,70,10,${Math.random() * .25})`; g.beginPath(); g.moveTo(32 + Math.cos(a) * r1, 32 + Math.sin(a) * r1); g.lineTo(32 + Math.cos(a) * r2, 32 + Math.sin(a) * r2); g.stroke(); } }
  const irisTex = new THREE.CanvasTexture(ic); irisTex.colorSpace = THREE.SRGBColorSpace;
  const eyeMat = new THREE.MeshPhysicalMaterial({ map: irisTex, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, emissive: new THREE.Color(coat.eye[0]).lerp(new THREE.Color('#9fff70'), .5), emissiveIntensity: 0, emissiveMap: irisTex });
  const pupMat = new THREE.MeshPhysicalMaterial({ color: '#050505', roughness: .1, clearcoat: 1, emissive: '#62ff9a', emissiveIntensity: 0 });
  const eyes = [], lids = [], pupils = [];
  const ER = .0098;
  [-1, 1].forEach(s => {
    const piv = new THREE.Group(); piv.position.set(s * .022, .007, .039); piv.rotation.y = s * .34; piv.rotation.x = -.05; head.add(piv);
    const eg = new THREE.SphereGeometry(ER, 18, 14); eg.rotateY(-Math.PI / 2); // المنتصف للقدام
    const e = new THREE.Mesh(eg, eyeMat); e.scale.set(1, 1, .82); piv.add(e); eyes.push(e);
    const pp = new THREE.Mesh(new THREE.SphereGeometry(ER, 12, 10), pupMat); pp.scale.set(.18, .78, .1); pp.position.z = ER * .8; piv.add(pp); pupils.push(pp);
    // جفن فوق (نص كورة بتنزل تغطي العين)
    const lg = new THREE.SphereGeometry(ER * 1.18, 16, 8, 0, TAU, 0, Math.PI / 2);
    const lid = new THREE.Mesh(lg, lidMat); lid.rotation.x = -1.05; piv.add(lid); lids.push(lid);
    // خط غامق حوالين العين (الكحلة)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(ER * .97, ER * .07, 6, 20), new THREE.MeshStandardMaterial({ color: '#1d1611', roughness: .6 })); rim.position.z = ER * .45; rim.scale.set(1.08, .82, 1); piv.add(rim);
  });
  // الودان: نص قمع مفتوح من قدام، برا بلون الفرو وجوه بمبي
  const ears = [];
  const earOut = new THREE.MeshStandardMaterial({ color: furCol.clone().multiplyScalar(.95), roughness: .9, side: THREE.DoubleSide });
  const earIn = new THREE.MeshStandardMaterial({ color: '#e7b3a8', roughness: .8, side: THREE.DoubleSide });
  [-1, 1].forEach(s => {
    const piv = new THREE.Group(); piv.position.set(s * .028, .036, -.006); head.add(piv);
    piv.rotation.set(-.15, s * .25, -s * .32);
    const og = new THREE.ConeGeometry(.024, .05, 12, 1, true, Math.PI * .5, Math.PI); og.translate(0, .022, 0);
    const o = new THREE.Mesh(og, earOut); piv.add(o);
    const ig = new THREE.ConeGeometry(.02, .042, 12, 1, true, Math.PI * .55, Math.PI * .9); ig.translate(0, .019, .003);
    const inn = new THREE.Mesh(ig, earIn); piv.add(inn);
    // شعر خفيف جوه الودن
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(.008, .02, 5), new THREE.MeshStandardMaterial({ color: cLight.clone().lerp(cWhite, .6), roughness: 1 })); tuft.position.set(0, .01, .008); tuft.rotation.x = .35; piv.add(tuft);
    o.castShadow = true;
    ears.push(piv);
  });
  // المناخير
  const noseG = new THREE.SphereGeometry(.006, 10, 8); noseG.scale(1.2, .62, .6);
  const nose = new THREE.Mesh(noseG, new THREE.MeshPhysicalMaterial({ color: coat.nose, roughness: .35, clearcoat: .6 })); nose.position.set(0, -.009, .062); head.add(nose);
  // البق (بيتفتح لما تنونو)
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(.009, 10, 6), new THREE.MeshStandardMaterial({ color: '#4a1f22', roughness: .7 })); mouth.scale.set(1, .01, .5); mouth.position.set(0, -.028, .056); head.add(mouth);
  // اللسان
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(.007, 10, 6), new THREE.MeshStandardMaterial({ color: '#e07a86', roughness: .5 })); tongue.scale.set(1, .35, 1.5); tongue.position.set(0, -.03, .062); tongue.visible = false; head.add(tongue);
  // الشنب
  {
    const pts = [];
    [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) { const y = -.018 - i * .0035, a = -.25 + i * .14; pts.push(s * .014, y, .056, s * (.014 + Math.cos(a) * .046), y + Math.sin(-a) * .015 - .004, .056 + .008 - i * .004); } });
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const wh = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: '#f6f2ea', transparent: true, opacity: .75 }));
    head.add(wh);
  }

  /* ---------------- الحركة ---------------- */
  const names = Object.keys(bones), ZERO = [0, 0, 0];
  const cur = {}; names.forEach(n => (cur[n] = [0, 0, 0]));
  const st = { hipsY: .205, hipsZ: -.115, roll: 0, lid: 0, ears: 0, pupil: .2, puff: 1, mouth: 0, glow: 0, tongue: false };
  const tmp = {};
  const z3 = () => [0, 0, 0];
  const POSES = {
    stand: { hipsY: .205, b: { hips: [0, 0, 0], neck: [-.25, 0, 0], head: [.25, 0, 0], t0: [-.6, 0, 0], tail: [.07, 0, 0], shL: [0, 0, 0], shR: [0, 0, 0] } },
    sit: {
      hipsY: .085, hipsZ: -.09, b: {
        hips: [-.78, 0, 0], sp1: [-.08, 0, 0], sp2: [-.04, 0, 0], chest: [.05, 0, 0], neck: [.35, 0, 0], head: [.5, 0, 0],
        shL: [.82, 0, -.04], shR: [.82, 0, .04], elL: [-.05, 0, 0], elR: [-.05, 0, 0], wrL: [.05, 0, 0], wrR: [.05, 0, 0],
        thL: [-.55, 0, -.12], thR: [-.55, 0, .12], knL: [2.05, 0, 0], knR: [2.05, 0, 0], hkL: [-2.15, 0, 0], hkR: [-2.15, 0, 0], hpL: [1.45, 0, 0], hpR: [1.45, 0, 0],
        t0: [.62, .85, 0], tail: [0, .24, 0],
      },
    },
    loaf: {
      hipsY: .088, b: {
        hips: [.03, 0, 0], sp1: [0, 0, 0], neck: [-.35, 0, 0], head: [.38, 0, 0],
        shL: [1.0, 0, -.05], shR: [1.0, 0, .05], elL: [-2.5, 0, 0], elR: [-2.5, 0, 0], wrL: [.15, 0, 0], wrR: [.15, 0, 0],
        thL: [-1.25, 0, -.15], thR: [-1.25, 0, .15], knL: [2.3, 0, 0], knR: [2.3, 0, 0], hkL: [-1.0, 0, 0], hkR: [-1.0, 0, 0], hpL: [-.2, 0, 0], hpR: [-.2, 0, 0],
        t0: [-.15, .55, 0], tail: [0, .2, 0],
      },
    },
    curl: {
      hipsY: .07, roll: 1.3, b: {
        hips: [.45, 0, 0], sp1: [.55, 0, 0], sp2: [.55, 0, 0], chest: [.5, 0, 0], neck: [.75, 0, .15], head: [.55, 0, .35],
        shL: [-.9, 0, 0], shR: [-1.0, 0, 0], elL: [1.6, 0, 0], elR: [1.7, 0, 0], wrL: [-.4, 0, 0], wrR: [-.4, 0, 0],
        thL: [-1.1, 0, 0], thR: [-1.2, 0, 0], knL: [2.0, 0, 0], knR: [2.0, 0, 0], hkL: [-.9, 0, 0], hkR: [-.9, 0, 0],
        t0: [-.9, 0, 0], tail: [-.42, 0, 0],
      }, lid: 1, ears: .2,
    },
    side: { // نايمة على جنبها ممددة
      hipsY: .06, roll: 1.35, b: {
        hips: [0, .1, 0], sp1: [0, .05, 0], neck: [.1, .1, 0], head: [.1, .05, .2],
        shL: [-.6, 0, 0], shR: [-.4, 0, 0], elL: [.3, 0, 0], elR: [.4, 0, 0], thL: [-.4, 0, 0], thR: [-.2, 0, 0], knL: [.6, 0, 0], knR: [.5, 0, 0], hkL: [-.4, 0, 0], hkR: [-.4, 0, 0],
        t0: [-.1, .2, 0], tail: [0, .08, 0],
      }, lid: 1,
    },
    stretch: {
      hipsY: .225, b: {
        hips: [.42, 0, 0], sp1: [.05, 0, 0], sp2: [.05, 0, 0], chest: [.05, 0, 0], neck: [-.95, 0, 0], head: [.45, 0, 0],
        shL: [-1.45, 0, 0], shR: [-1.4, 0, 0], elL: [.25, 0, 0], elR: [.2, 0, 0], wrL: [.6, 0, 0], wrR: [.6, 0, 0],
        thL: [-.42, 0, 0], thR: [-.42, 0, 0], knL: [.15, 0, 0], knR: [.15, 0, 0], hkL: [.2, 0, 0], hkR: [.2, 0, 0],
        t0: [1.1, 0, 0], tail: [-.05, 0, 0],
      }, lid: .55,
    },
    arch: { // تقويس الضهر (تمطيع لفوق / خضة)
      hipsY: .225, b: {
        hips: [-.25, 0, 0], sp1: [-.25, 0, 0], sp2: [-.05, 0, 0], chest: [.3, 0, 0], neck: [.2, 0, 0], head: [.3, 0, 0],
        shL: [-.3, 0, 0], shR: [-.3, 0, 0], thL: [.3, 0, 0], thR: [.3, 0, 0],
        t0: [1.25, 0, 0], tail: [.0, 0, 0],
      },
    },
    eat: { hipsY: .19, b: { hips: [.12, 0, 0], neck: [.75, 0, 0], head: [.55, 0, 0], shL: [-.15, 0, 0], shR: [-.15, 0, 0], elL: [.35, 0, 0], elR: [.35, 0, 0], wrL: [-.2, 0, 0], wrR: [-.2, 0, 0], thL: [-.1, 0, 0], thR: [-.1, 0, 0], knL: [.15, 0, 0], knR: [.15, 0, 0], t0: [-.5, .15, 0], tail: [.06, .05, 0] } },
    crouch: {
      hipsY: .12, b: {
        hips: [.06, 0, 0], neck: [-.15, 0, 0], head: [.15, 0, 0],
        shL: [-.55, 0, 0], shR: [-.55, 0, 0], elL: [1.25, 0, 0], elR: [1.25, 0, 0], wrL: [-.7, 0, 0], wrR: [-.7, 0, 0],
        thL: [-.95, 0, 0], thR: [-.95, 0, 0], knL: [1.65, 0, 0], knR: [1.65, 0, 0], hkL: [-.75, 0, 0], hkR: [-.75, 0, 0],
        t0: [-1.0, 0, 0], tail: [.02, 0, 0],
      }, ears: 1,
    },
  };
  // لحس: قعدة + إيد شمال لفوق للبق
  POSES.groom = { ...POSES.sit, b: { ...POSES.sit.b, shL: [-.6, 0, .22], elL: [2.5, 0, 0], wrL: [.9, 0, 0], neck: [.55, -.15, -.1], head: [.65, -.35, -.25] }, lid: .55 };
  POSES.loafsleep = { ...POSES.loaf, b: { ...POSES.loaf.b, neck: [-.05, 0, 0], head: [.35, 0, 0] }, lid: 1 };
  POSES.liftpaw = { ...POSES.sit, b: { ...POSES.sit.b, shR: [-.5, 0, -.1], elR: [.9, 0, 0], wrR: [.5, 0, 0], neck: [.1, 0, 0], head: [.15, 0, 0] } };
  POSES.sitlook = { ...POSES.sit, b: { ...POSES.sit.b, neck: [-.05, 0, 0], head: [.15, 0, 0] } };
  POSES.scratch = { ...POSES.stand, hipsY: .21, b: { ...POSES.stretch.b, hips: [-.95, 0, 0], sp1: [-.1, 0, 0], neck: [.4, 0, 0], head: [.3, 0, 0], shL: [-2.1, 0, -.1], shR: [-2.1, 0, .1], elL: [.4, 0, 0], elR: [.4, 0, 0], thL: [.65, 0, 0], thR: [.65, 0, 0], knL: [.5, 0, 0], knR: [.5, 0, 0], hkL: [-.6, 0, 0], hkR: [-.6, 0, 0], hpL: [.4, 0, 0], hpR: [.4, 0, 0], t0: [-.2, 0, 0], tail: [.04, 0, 0] } };
  POSES.pounce = POSES.crouch;

  const state = { pose: 'stand', gait: 0, speed: 0, phase: 0, t: 0, tailUp: 0, tailWag: .3, look: null, wiggle: 0, purr: 0, meowT: 0, lick: 0 };

  function target(name) {
    const P = POSES[state.pose] || POSES.stand;
    if (name === 'tail') return null;
    const b = P.b[name];
    if (b) return b;
    if (name[0] === 't' && name !== 'thL' && name !== 'thR') return P.b.tail || [.05, 0, 0];
    return null;
  }

  function update(dt) {
    state.t += dt;
    const P = POSES[state.pose] || POSES.stand;
    const k = 1 - Math.exp(-dt * (state.fast ? 14 : 7));
    // القيم الأساسية
    for (let j = 0; j < names.length; j++) {
      const tg = target(names[j]) || ZERO;
      const c = cur[names[j]];
      for (let i = 0; i < 3; i++) c[i] += (tg[i] - c[i]) * k;
    }
    st.hipsY += ((P.hipsY ?? .205) - st.hipsY) * k;
    st.hipsZ += ((P.hipsZ ?? -.115) - st.hipsZ) * k;
    st.roll += ((P.roll ?? 0) - st.roll) * k;
    st.lid += (Math.max(P.lid ?? 0, state.lidOverride ?? 0) - st.lid) * Math.min(1, dt * 9);
    st.ears += (Math.max(P.ears ?? 0, state.earsBack ?? 0) - st.ears) * k;
    st.puff += ((state.puff ?? 1) - st.puff) * Math.min(1, dt * 5);
    // نسخ للعضم
    for (let j = 0; j < names.length; j++) { const b = bones[names[j]], c = cur[names[j]]; b.rotation.set(c[0], c[1], c[2]); }
    bones.hips.position.y = st.hipsY; bones.hips.position.z = st.hipsZ;
    body.rotation.z = st.roll; body.position.y = Math.abs(Math.sin(st.roll)) * .052;
    body.position.x = Math.sin(st.roll) * .1;

    // مشي / جري
    const g = state.gait; // 0 واقفة، 1 مشي، 2 جري
    if (state.speed > .01 && (state.pose === 'stand' || state.pose === 'crouch' || state.pose === 'eat')) {
      const run = state.speed > 1.4;
      state.phase += dt * (run ? 2.6 + state.speed * .55 : 1.4 + state.speed * 1.5);
      const A = run ? .75 : .42 * Math.min(1, state.speed / .5 + .3);
      const legs = run ? [['thL', 0], ['thR', .08], ['shL', .5], ['shR', .58]] : [['thL', 0], ['shL', .25], ['thR', .5], ['shR', .75]];
      for (const [n, off] of legs) {
        const ph = (state.phase + off) * TAU, s = Math.sin(ph), cs = Math.cos(ph);
        const front = n[0] === 's', side = n.slice(-1);
        const sw = Math.max(0, cs); // جزء الرفع
        if (front) {
          bones[n].rotation.x += -s * A;
          bones['el' + side].rotation.x += sw * A * 1.4;
          bones['wr' + side].rotation.x += -sw * A * 1.1;
        } else {
          bones[n].rotation.x += -s * A * .9;
          bones['kn' + side].rotation.x += sw * A * 1.3;
          bones['hk' + side].rotation.x += -sw * A * 1.1 + s * A * .3;
          bones['hp' + side].rotation.x += sw * A * .5;
        }
      }
      if (run) {
        const fl = Math.sin(state.phase * TAU - .6);
        bones.sp1.rotation.x += fl * .18; bones.sp2.rotation.x += fl * .12; bones.chest.rotation.x -= fl * .1;
        bones.hips.position.y += Math.abs(Math.sin(state.phase * TAU)) * .025;
        bones.neck.rotation.x += .25; bones.head.rotation.x -= .2;
      } else {
        bones.hips.rotation.y += Math.sin(state.phase * TAU) * .05;
        bones.chest.rotation.y -= Math.sin(state.phase * TAU) * .05;
        bones.hips.rotation.z += Math.sin(state.phase * TAU) * .03;
        bones.hips.position.y += Math.abs(Math.sin(state.phase * TAU * 2)) * .004;
        bones.head.rotation.y += Math.sin(state.phase * TAU) * .04;
      }
    }

    // الديل: مرفوع لما تكون مبسوطة، بيتلوى على طول
    const tu = state.tailUp; // 0 عادي، 1 مرفوع زي علامة استفهام
    const wagA = state.tailWag;
    for (let i = 0; i <= 10; i++) {
      const b = bones['t' + i], ph = state.t * (1.6 + wagA * 2) - i * .45;
      b.rotation.y += Math.sin(ph) * wagA * (.05 + i * .025);
      if (tu > 0 && (state.pose === 'stand' || state.pose === 'eat')) {
        if (i === 0) b.rotation.x += tu * 1.9;
        else b.rotation.x += tu * (i > 7 ? .22 : -.03);
      }
    }
    // راس بتبص على حاجة
    if (state.look) {
      const L = state.look; // { yaw, pitch } بالنسبة لجسم القطة
      const y = Math.max(-1.1, Math.min(1.1, L.yaw)), p = Math.max(-.6, Math.min(.5, L.pitch || 0));
      bones.neck.rotation.y += y * .45; bones.head.rotation.y += y * .55; bones.head.rotation.x += p * .6;
    }
    // تهزيز الطيز قبل النطة
    if (state.wiggle > 0) { bones.hips.rotation.y += Math.sin(state.t * 22) * .12 * state.wiggle; bones.t0.rotation.y += Math.sin(state.t * 22) * .3 * state.wiggle; }
    // نَفَس
    const br = Math.sin(state.t * (st.lid > .8 ? 2.2 : 3.4));
    bones.sp2.scale.set(1 + br * .012, 1 + br * .02, 1);
    // خرخرة: رعشة خفيفة
    if (state.purr > 0) { bones.chest.rotation.z += Math.sin(state.t * 70) * .006 * state.purr; }
    // لحس
    if (state.pose === 'groom') {
      const l = Math.sin(state.t * 7);
      bones.head.rotation.x += l * .12; bones.neck.rotation.x += l * .05;
      tongue.visible = l > .2;
    } else tongue.visible = state.pose === 'eat' && Math.sin(state.t * 9) > .4;
    // الودان
    ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.set(-.15 - st.ears * .55, s * (.25 - st.ears * .5), -s * (.32 + st.ears * .55)); });
    // الجفون: رمش كل شوية
    const blink = ((state.t * .37) % 1) > .975 ? 1 : 0;
    const lid = Math.max(st.lid, blink);
    lids.forEach(l => (l.rotation.x = -1.05 + lid * 2.3));
    // البؤبؤ: بيوسع بالليل
    st.pupil += ((state.night ? .62 : .18) + (state.scared ? .4 : 0) - st.pupil) * Math.min(1, dt * 3);
    pupils.forEach(p => (p.scale.x = Math.min(.8, st.pupil)));
    // لمعة العين في الضلمة
    st.glow += ((state.night ? 1 : 0) - st.glow) * Math.min(1, dt * 2);
    eyeMat.emissiveIntensity = st.glow * .9 * (1 - lid * .9); pupMat.emissiveIntensity = st.glow * .55 * (1 - lid * .9);
    // البق
    state.meowT = Math.max(0, state.meowT - dt);
    const mo = state.meowT > 0 ? Math.sin(Math.min(1, (0.7 - state.meowT) / .7) * Math.PI) : 0;
    mouth.scale.y = .01 + mo * .55; mouth.position.y = -.028 - mo * .003;
    if (mo > 0) bones.head.rotation.x -= mo * .25;
    // نفشة الفرو (لما تتخض)
    meshes.forEach(m => (m.material.userData.u.uPuff.value = st.puff));
  }

  // كام فريم الأولانيين بتتظبط على طول من غير تنعيم
  function snap() { state.fast = true; for (let i = 0; i < 30; i++) update(1 / 30); state.fast = false; }

  return {
    root, body, bones, state, update, snap, meshes, eyes, ears, tongue, POSES,
    setPose(p) { if (POSES[p]) state.pose = p; },
    meow(d = .7) { state.meowT = d; },
    dispose() { geo.dispose(); meshes.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); },
  };
}
