// 🐕 كلب حراسة حقيقي (جيرمن شيبرد). من نسخة @@ الجسم متنحت حتة واحدة على تشريح الكلب الحقيقي ومتخزّن في models/dog.bin
// (ضهر وصدر وأكتاف وفخاد، رجل ورانية بكوع لورا، كفوف بصوابع، بوز وخدود ولبدة رقبة)، وفوقه فرو طبقات.
// الرجلين بتتحسب من مكان الكف على الأرض: الكف اللي على الأرض ثابت مكانه والجسم بيعدي فوقه، فمفيش زحلقة.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { furMesh } from './catmodel.js?v=265';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

const BONES = [
  ['hips', null, [0, .55, -.28]], ['sp1', 'hips', [0, .012, .18]], ['sp2', 'sp1', [0, .012, .18]], ['chest', 'sp2', [0, .006, .16]],
  ['neck', 'chest', [0, .065, .085]], ['head', 'neck', [0, .12, .11]], ['jaw', 'head', [0, -.03, 0]],
  ['shL', 'chest', [.08, -.1, .03]], ['elL', 'shL', [0, -.165, -.085]], ['wrL', 'elL', [-.004, -.203, .015]], ['pwL', 'wrL', [-.002, -.067, .024]],
  ['shR', 'chest', [-.08, -.1, .03]], ['elR', 'shR', [0, -.165, -.085]], ['wrR', 'elR', [.004, -.203, .015]], ['pwR', 'wrR', [.002, -.067, .024]],
  ['thL', 'hips', [.085, -.04, -.02]], ['knL', 'thL', [.007, -.165, .095]], ['hkL', 'knL', [-.008, -.183, -.153]], ['hpL', 'hkL', [0, -.117, .023]],
  ['thR', 'hips', [-.085, -.04, -.02]], ['knR', 'thR', [-.007, -.165, .095]], ['hkR', 'knR', [.008, -.183, -.153]], ['hpR', 'hkR', [0, -.117, .023]],
  ['t0', 'hips', [0, .003, -.15]],
];
for (let i = 1; i < 9; i++) BONES.push(['t' + i, 't' + (i - 1), [0, 0, -.05]]);
BONES.push(['erL', 'head', [.036, .05, -.03]], ['erR', 'head', [-.036, .05, -.03]]);

let BIN = null, binP = null;
export function loadDog() {
  return binP || (binP = fetch('models/dog.bin?v=1').then(r => { if (!r.ok) throw new Error('dog ' + r.status); return r.arrayBuffer(); }).then(b => {
    const hl = new Uint32Array(b, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))), n = h.n;
    let o = 4 + hl; const take = (T, k) => { const a = new T(b, o, k); o += Math.ceil(a.byteLength / 4) * 4; return a; };
    const q = take(Uint16Array, n * 3), idx = take(Uint16Array, h.i), uv = take(Int16Array, n * 2), nr = take(Int8Array, n * 3), cl = take(Uint8Array, n * 3), fu = take(Uint8Array, n), si = take(Uint8Array, n * 4), sw = take(Uint8Array, n * 4);
    const pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { const k = i % 3; pos[i] = h.lo[k] + q[i] / 65535 * (h.hi[k] - h.lo[k]); }
    const col = new Float32Array(n * 3), c = new THREE.Color(); for (let i = 0; i < n; i++) { c.setRGB(cl[i * 3] / 255, cl[i * 3 + 1] / 255, cl[i * 3 + 2] / 255, THREE.SRGBColorSpace); c.toArray(col, i * 3); }
    BIN = { h, idx, pos, nr, col, si, sw, uv: Float32Array.from(uv, x => x / 4000 * 34), fu: Float32Array.from(fu, x => x / 100) };
    return BIN;
  }).catch(e => { binP = null; throw e; }));
}

// لازم loadDog() يكون خلص الأول
export function buildDog(opts = {}) {
  const SHELLS = opts.shells ?? 10, LEN = opts.len ?? .025, B = BIN;
  const bones = {}, list = [];
  for (const [n, par, p] of BONES) { const b = new THREE.Bone(); b.name = 'dog_' + n; b.position.set(...p); bones[n] = b; list.push(b); if (par) bones[par].add(b); }
  const root = new THREE.Group(); root.name = 'dog';
  const body = new THREE.Group(); root.add(body); body.add(bones.hips); body.updateMatrixWorld(true);
  const geo = new THREE.BufferGeometry(), map = B.h.bones.map(n => list.indexOf(bones[n])), A = (k, a, n, norm) => geo.setAttribute(k, new THREE.BufferAttribute(a, n, norm));
  A('position', B.pos, 3); A('normal', B.nr, 3, true); A('color', B.col, 3); A('uv', B.uv, 2); A('aFur', B.fu, 1); A('skinIndex', Uint8Array.from(B.si, x => map[x]), 4); A('skinWeight', B.sw, 4, true); geo.setIndex(new THREE.BufferAttribute(B.idx, 1));
  const skel = new THREE.Skeleton(list);
  const meshes = [furMesh(geo, skel, SHELLS, LEN)]; meshes[0].material.userData.u.uGrav.value = .5; body.add(meshes[0]);

  // عينين، مناخير، بق ولسان وسنان
  const head = bones.head, jaw = bones.jaw, M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o }), P = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, ...o });
  const extra = [], add = (par, g, m, p) => { const x = new THREE.Mesh(g, m); if (p) x.position.set(...p); par.add(x); extra.push(x); return x; };
  const eyeMat = P('#5a3012', { emissive: '#7fd8ff', emissiveIntensity: 0 }), ballMat = P('#120c09'), pupMat = P('#020202'), lidMat = M('#1b1512', { roughness: .9 });
  const lids = [], ER = .0135;
  [-1, 1].forEach(s => {
    const piv = new THREE.Group(); piv.position.set(s * (B.h.eye[0] - .0035), B.h.eye[1] - .765 - .001, B.h.eye[2] - .435 - .0045); piv.rotation.set(-.1, s * .62, 0); head.add(piv);
    add(piv, new THREE.SphereGeometry(ER, 16, 12), ballMat);
    const cap = (r, a, m) => { const g = new THREE.SphereGeometry(r, 18, 5, 0, TAU, 0, a); g.rotateX(Math.PI / 2); return add(piv, g, m); };
    cap(ER * 1.012, .72, eyeMat); cap(ER * 1.024, .40, pupMat);
    const lid = add(piv, new THREE.SphereGeometry(ER * 1.09, 14, 7, 0, TAU, 0, Math.PI / 2), lidMat); lid.rotation.x = -1.2; lids.push(lid);
  });
  const noseMat = P('#0d0b0b', { roughness: .42, clearcoat: .55, clearcoatRoughness: .3 });
  {
    const g = new THREE.SphereGeometry(1, 20, 14), p = g.attributes.position, v = V();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const w = 1 - Math.max(0, -v.y) * .38; v.set(v.x * .0205 * w, v.y * .0150, v.z * .0125); for (const s of [-1, 1]) { const d = Math.hypot(v.x - s * .0095, v.y + .001, v.z - .011); if (d < .0062) v.z -= (.0062 - d) * .9; } if (Math.abs(v.x) < .0016 && v.y < .004 && v.z > 0) v.z -= .0014; p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); add(head, g, noseMat, [0, .002, .1668]);
  }
  const mouthMat = M('#3a1216', { roughness: .55 });
  add(head, new THREE.SphereGeometry(.03, 12, 8), mouthMat, [0, -.028, .075]).scale.set(.78, .36, 2.35);
  const tooth = M('#efe6d2', { roughness: .35 });
  const up = new THREE.ConeGeometry(.0034, .017, 7); up.rotateX(Math.PI); up.translate(0, -.006, 0); const dn = new THREE.ConeGeometry(.003, .013, 7); dn.translate(0, .006, 0);
  const two = (g, x, y, z) => mergeGeometries([-1, 1].map(s => g.clone().translate(s * x, y, z)));
  add(head, two(up, .0135, -.024, .138), tooth); add(jaw, two(dn, .0095, -.002, .135), tooth);
  // لسان طويل بيتدلى من قدام
  const tg = new THREE.PlaneGeometry(.03, .11, 6, 14), tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), k = .5 - tp.getY(i) / .11, w = k > .75 ? Math.sqrt(Math.max(.04, 1 - ((k - .75) / .25) ** 2)) : 1; tp.setXYZ(i, x * w * (1 - k * .1), (x / .015) ** 2 * .003 - Math.max(0, k - .62) ** 2 * .22, k * .11); }
  tg.computeVertexNormals(); const tongue = add(jaw, tg, M('#d4626f', { roughness: .38, side: THREE.DoubleSide }), [0, -.0005, .045]);
  // طوق جلد بلوحة، لافف على الرقبة فوق الفرو
  const rimG = y => { const g = new THREE.TorusGeometry(1, .02, 5, 36); g.rotateX(Math.PI / 2); g.translate(0, y, 0); return g; };
  const collar = new THREE.Mesh(mergeGeometries([new THREE.CylinderGeometry(1, 1, .02, 36, 1, true), rimG(.01), rimG(-.01)]), M('#8b1e1e', { roughness: .6, side: THREE.DoubleSide }));
  const COL = opts.collar || { p: [0, .032, .032], r: [.082, .107, 0], a: .72 };
  const cw = new THREE.Group(); cw.position.set(...COL.p); cw.rotation.x = COL.a; bones.neck.add(cw); collar.scale.set(COL.r[0], 1, COL.r[1]); cw.add(collar);
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, .003, 16), M('#d8b04a', { metalness: .8, roughness: .3 })); tag.rotation.x = Math.PI / 2 - .2; tag.position.set(0, -.026, COL.r[1] + .017); cw.add(tag);
  collar.userData.leashAt = tag;

  /* ---------------- الحركات ---------------- */
  const names = Object.keys(bones).filter(n => n[0] !== 'e' || n[1] === 'l');
  const cur = {}; names.forEach(n => (cur[n] = [0, 0, 0]));
  // مكان كل كف: [z, y, ميل المشط]. F قدام (المشط واقف 0)، H ورا. لو الوضع من غير كفوف (نايم على جنبه) العضم بياخد زوايا
  const F0 = [.224, .045, 0], H0 = [-.335, .045, 0], FLAT = 1.35;
  const st = { hipsY: .55, hipsZ: -.28, roll: 0, lid: 0, ears: 0, jaw: 0, puff: 1, ik: 1, v: 0, yr: 0, go: 0, lx: null, ly: 0, lz: 0, run: 0, trot: 0 };
  const feet = { shL: [...F0], shR: [...F0], thL: [...H0], thR: [...H0] };
  const LEGS = { shL: ['elL', 'wrL', 'pwL'], shR: ['elR', 'wrR', 'pwR'], thL: ['knL', 'hkL', 'hpL'], thR: ['knR', 'hkR', 'hpR'] };
  const POSES = {
    stand: { b: { neck: [.02, 0, 0], head: [.1, 0, 0], t0: [-.5, 0, 0], t1: [-.36, 0, 0], t2: [-.2, 0, 0], tail: [.07, 0, 0] } },
    alert: { b: { neck: [-.22, 0, 0], head: [.2, 0, 0], t0: [-.4, 0, 0], t1: [-.25, 0, 0], tail: [.05, 0, 0] }, ears: -.15 },
    sit: {
      hipsY: .165, hipsZ: -.2, F: [.125, .045, 0], H: [-.06, .03, -1.18],
      b: { hips: [-.86, 0, 0], sp1: [.02, 0, 0], sp2: [.03, 0, 0], chest: [.06, 0, 0], neck: [.3, 0, 0], head: [.42, 0, 0], thL: [0, 0, .12], thR: [0, 0, -.12], t0: [.72, .5, 0], tail: [.015, .14, 0] },
    },
    lie: {
      hipsY: .225, hipsZ: -.28, F: [.47, .03, -1.15], H: [-.14, .03, -1.18],
      b: { hips: [.02, 0, 0], sp2: [-.06, 0, 0], chest: [-.06, 0, 0], neck: [-.05, 0, 0], head: [.2, 0, 0], thL: [0, 0, .22], thR: [0, 0, -.22], t0: [-.5, .3, 0], t1: [-.3, .2, 0], t2: [0, .15, 0], tail: [.09, .14, 0] },
    },
    side: {
      hipsY: .12, roll: 1.42, ik: 0, b: {
        hips: [0, .1, 0], neck: [.25, .1, 0], head: [.15, .05, 0],
        shL: [-.5, 0, 0], shR: [-.25, 0, 0], elL: [-.35, 0, 0], elR: [-.3, 0, 0], wrL: [.5, 0, 0], wrR: [.4, 0, 0], thL: [-.35, 0, 0], thR: [-.15, 0, 0], knL: [.35, 0, 0], knR: [.25, 0, 0], hkL: [-.3, 0, 0], hkR: [-.3, 0, 0],
        t0: [-.5, .2, 0], tail: [.03, .05, 0],
      }, lid: 1,
    },
    bow: { // دعوة للعب: الصدر على الأرض والحوض فوق
      hipsY: .53, F: [.52, .03, -1.15],
      b: { hips: [.42, 0, 0], sp1: [.08, 0, 0], sp2: [.02, 0, 0], neck: [-.55, 0, 0], head: [-.05, 0, 0], t0: [.45, 0, 0], tail: [.05, 0, 0] },
    },
    eat: { hipsY: .52, F: [.2, .045, 0], b: { hips: [.16, 0, 0], sp1: [.05, 0, 0], sp2: [.12, 0, 0], chest: [.24, 0, 0], neck: [1.45, 0, 0], head: [-.25, 0, 0], t0: [-.5, 0, 0], t1: [-.36, 0, 0], t2: [-.2, 0, 0], tail: [.07, 0, 0] } },
    sniff: { hipsY: .53, b: { hips: [.14, 0, 0], sp1: [.04, 0, 0], sp2: [.1, 0, 0], chest: [.22, 0, 0], neck: [1.35, 0, 0], head: [-.4, 0, 0], t0: [-.5, 0, 0], t1: [-.3, 0, 0], tail: [.06, 0, 0] } },
    hold: { // ماسك هدوم الحرامي وبيشد لورا
      hipsY: .47, hipsZ: -.33, F: [.36, .045, -.2], H: [-.27, .045, 0], b: { hips: [.04, 0, 0], neck: [-.05, 0, 0], head: [.05, 0, 0], t0: [-.5, 0, 0], tail: [.04, 0, 0] }, ears: .6,
    },
  };
  POSES.paw = { ...POSES.sit, b: { ...POSES.sit.b, head: [.35, .15, -.12] }, R: [.42, .34, .5] };
  POSES.scratch = { ...POSES.alert, b: { ...POSES.alert.b, head: [.05, 0, 0] }, R: [.56, .5, .75], dig: 1 };   // بيخربش على الباب
  POSES.sitalert = { ...POSES.sit, b: { ...POSES.sit.b, neck: [.12, 0, 0], head: [.5, 0, 0] }, ears: -.15 };
  POSES.liesleep = { ...POSES.lie, b: { ...POSES.lie.b, neck: [.62, 0, 0], head: [.05, 0, 0] }, lid: 1 };

  const state = { pose: 'stand', speed: 0, phase: 0, t: 0, wag: .3, tailUp: 0, look: null, bark: 0, pant: 0, earsBack: 0, lidOverride: 0, tug: 0 };
  // كف على نقطة معينة: بنحل الكوع والكتف من طول العضم
  const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _t = V();
  const LEN2 = {}; for (const n in LEGS) { const [a, b, c] = LEGS[n], A = bones[a].position, Bp = bones[b].position, C = bones[c].position; LEN2[n] = { l1: Math.hypot(A.y, A.z), f1: Math.atan2(A.z, A.y), l2: Math.hypot(Bp.y, Bp.z), f2: Math.atan2(Bp.z, Bp.y), l3: Math.hypot(C.y, C.z), f3: Math.atan2(C.z, C.y) }; }
  function leg(n, z, y, a, toe, w, bInv, front) {
    const [b1, b2, b3] = LEGS[n], j = bones[n], par = j.parent, L = LEN2[n];
    const wy = y - Math.cos(L.f3 + a) * L.l3, wz = z - Math.sin(L.f3 + a) * L.l3;     // الرسغ / العرقوب
    _m2.multiplyMatrices(bInv, par.matrixWorld); const e = _m2.elements, pitch = Math.atan2(e[6], e[5]);
    _t.set(0, wy, wz).applyMatrix4(_m2.clone().invert()); const ty = _t.y - j.position.y, tz = _t.z - j.position.z;
    let d = Math.hypot(ty, tz); const mx = (L.l1 + L.l2) * .998, mn = Math.abs(L.l1 - L.l2) * 1.05; d = Math.max(mn, Math.min(mx, d));
    const dir = Math.atan2(tz, ty), k1 = Math.acos(Math.max(-1, Math.min(1, (L.l1 * L.l1 + d * d - L.l2 * L.l2) / (2 * L.l1 * d)))), s = front ? 1 : -1;
    let u = dir + s * k1 - L.f1; const ey = Math.cos(u + L.f1) * L.l1, ez = Math.sin(u + L.f1) * L.l1; let r2 = Math.atan2(Math.sin(dir) * d - ez, Math.cos(dir) * d - ey) - L.f2 - u;
    const wrap = x => { x %= TAU; return x > Math.PI ? x - TAU : x < -Math.PI ? x + TAU : x; }; u = wrap(u); r2 = wrap(r2); const r3 = wrap(a - pitch - u - r2), r4 = wrap(toe - a);
    const B1 = bones[b1].rotation, B2 = bones[b2].rotation, B3 = bones[b3].rotation;
    j.rotation.x += (u - j.rotation.x) * w; B1.x += (r2 - B1.x) * w; B2.x += (r3 - B2.x) * w; B3.x += (r4 - B3.x) * w;
  }
  function target(n) {
    const P = POSES[state.pose] || POSES.stand;
    const b = P.b[n]; if (b) return b;
    if (n[0] === 't' && n[1] !== 'h') return P.b.tail || [.06, 0, 0];
    return null;
  }
  function update(dt) {
    state.t += dt;
    const P = POSES[state.pose] || POSES.stand;
    const k = 1 - Math.exp(-dt * (state.fast ? 14 : 7));
    for (const n of names) { const tg = target(n) || [0, 0, 0], c = cur[n]; for (let i = 0; i < 3; i++) c[i] += (tg[i] - c[i]) * k; }
    st.hipsY += ((P.hipsY ?? .55) - st.hipsY) * k; st.hipsZ += ((P.hipsZ ?? -.28) - st.hipsZ) * k; st.roll += ((P.roll ?? 0) - st.roll) * k;
    st.lid += (Math.max(P.lid ?? 0, state.lidOverride) - st.lid) * Math.min(1, dt * 8);
    st.ears += (((P.ears ?? 0) + state.earsBack) - st.ears) * k;
    for (const n of names) { const c = cur[n]; bones[n].rotation.set(c[0], c[1], c[2]); }
    bones.hips.position.y = st.hipsY; bones.hips.position.z = st.hipsZ;
    body.rotation.z = st.roll; body.position.y = Math.abs(Math.sin(st.roll)) * .128; body.position.x = Math.sin(st.roll) * .18;
    // مشي وهرولة وجري: السرعة الحقيقية من مكان الكلب نفسه، عشان الكف يمسك الأرض
    {
      const rp = root.position; if (st.lx != null && dt > 1e-4 && dt < .2) { const v = Math.min(6, Math.hypot(rp.x - st.lx, rp.z - st.lz) / dt); let dy = root.rotation.y - st.ly; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU; st.v += (v - st.v) * Math.min(1, dt * 12); st.yr += (Math.min(6, Math.abs(dy / dt)) - st.yr) * Math.min(1, dt * 10); }
      st.lx = rp.x; st.lz = rp.z; st.ly = root.rotation.y;
      if (state.v != null) st.v = state.v; // للصور والتجارب
    }
    const up = !P.R && (P.H || P.F) === undefined && P.ik !== 0, v = st.v, mv = up && (v > .06 || st.yr > .5);
    st.go += ((mv ? 1 : 0) - st.go) * Math.min(1, dt * (mv ? 10 : 7));
    st.trot += ((v > 1.45 ? 1 : 0) - st.trot) * Math.min(1, dt * 6); st.run += ((v > 2.9 ? 1 : 0) - st.run) * Math.min(1, dt * 6);
    const mix3 = (a, b, c) => { const q = a + (b - a) * st.trot; return q + (c - q) * st.run; };
    const freq = Math.max(.9, v < 1.45 ? .95 + v * .62 : v < 2.9 ? 1.5 + v * .38 : 1.9 + v * .24), duty = mix3(.64, .46, .3);
    if (st.go > .01) state.phase += dt * freq;
    const OFF = { thL: mix3(0, 0, 0), shL: mix3(.25, .5, .5), thR: mix3(.5, .5, .12), shR: mix3(.75, 1, .62) };
    const ph = state.phase * TAU, tr = st.trot * (1 - st.run), wk = 1 - st.trot;
    st.ik += ((P.ik ?? 1) - st.ik) * k;
    if (st.go > .01) {
      const g = st.go; bones.hips.position.y += g * (wk * Math.cos(ph * 2) * .006 + tr * (Math.cos(ph * 2 - .5) * .016 - .008) + st.run * (Math.sin(ph - 1.2) * .04 - .03));
      bones.hips.rotation.z += g * (wk * .035 + tr * .02) * Math.sin(ph); bones.chest.rotation.z -= g * wk * .03 * Math.sin(ph + 1);
      bones.hips.rotation.x += g * st.run * Math.sin(ph - .2) * .13; bones.sp1.rotation.x += g * st.run * (Math.cos(ph + .4) * .2 + .05); bones.sp2.rotation.x += g * st.run * Math.cos(ph + .2) * .12; bones.chest.rotation.x -= g * st.run * Math.cos(ph) * .1;
      bones.neck.rotation.x += g * (wk * Math.sin(ph * 2 + .6) * .035 + tr * .1 + st.run * (.32 + Math.sin(ph) * .1)); bones.head.rotation.x -= g * (wk * Math.sin(ph * 2 + .6) * .02 + tr * .06 + st.run * .22);
      bones.t0.rotation.x += g * (tr * .25 + st.run * .75);
    }
    // الرجلين
    body.updateMatrixWorld(true); const bInv = _m.copy(body.matrixWorld).invert();
    for (const n in LEGS) {
      const front = n[0] === 's', T = feet[n], R0 = front ? F0 : H0, tg = (n === 'shR' && P.R) || (front ? P.F : P.H) || R0; for (let i = 0; i < 3; i++) T[i] += (tg[i] - T[i]) * k;
      let z = T[0], y = T[1], a = T[2], toe = 0;
      if (P.dig && n === 'shR') { const g = state.t * 15; z += Math.cos(g) * .025; y += Math.sin(g) * .075; a += Math.sin(g) * .35; }
      if (st.go > .01) {
        const q = (((state.phase + OFF[n]) % 1) + 1) % 1, S = Math.min(front ? .5 : .52, v * duty / freq), lift = mix3(.055, .085, .12) * Math.min(1, .45 + v), c = front ? -.005 : mix3(.0, -.01, .03); let dz, dy = 0, da = 0;
        if (q < duty) { const p = q / duty; dz = S * (.5 - p); const e = Math.max(0, p - .68) / .32; da = e * e * (front ? .34 : .5); dy = e * e * .012; toe = e * e * .55; }
        else { const p = (q - duty) / (1 - duty), e = p * p * (3 - 2 * p), h = Math.sin(Math.PI * Math.min(1, p * 1.05)) ; dz = S * (e - .5); dy = Math.max(0, h) * lift + (1 - p) ** 3 * .012; da = (1 - e) * (front ? .34 : .5) + Math.sin(Math.PI * Math.min(1, p * 1.15)) * (front ? 1.15 : .35) * Math.min(1, .5 + v * .5) * (p < .87 ? 1 : 0); toe = (1 - p) * .55 * (1 - p) + h * .5; }
        z += (dz + c) * st.go; y += dy * st.go; a += da * st.go; toe *= st.go;
      }
      leg(n, z, y, a, toe, st.ik, bInv, front);
    }
    // الديل: بيتهز يمين وشمال، أسرع لما يكون مبسوط
    const w = state.wag;
    for (let i = 0; i <= 8; i++) {
      const b = bones['t' + i];
      b.rotation.y += Math.sin(state.t * (3 + w * 11) - i * .25) * w * (.1 + i * .03);
      if (state.tailUp && i === 0 && ['stand', 'alert', 'sniff', 'eat'].includes(state.pose)) b.rotation.x += state.tailUp * .9;
    }
    if (state.look) { const y = Math.max(-1.1, Math.min(1.1, state.look.yaw)); bones.neck.rotation.y += y * .45; bones.head.rotation.y += y * .5; bones.head.rotation.x += (state.look.pitch || 0) * .5; }
    // نباح: الراس بتتنطر لفوق والبق بيتفتح
    state.bark = Math.max(0, state.bark - dt);
    const bk = state.bark > 0 ? Math.sin(Math.min(1, (0.35 - state.bark) / .35) * Math.PI) : 0;
    // نهجان: البق مفتوح واللسان بره
    const pantJ = state.pant ? .23 + Math.sin(state.t * 14) * .05 : 0;
    st.jaw += (Math.max(bk * .55, pantJ, state.tug ? .12 : 0) - st.jaw) * Math.min(1, dt * 16);
    bones.jaw.rotation.x = st.jaw;
    if (bk) { bones.head.rotation.x -= bk * .25; bones.chest.rotation.x -= bk * .05; }
    tongue.position.z = -.014 + (state.pant ? .092 : 0); tongue.rotation.x = state.pant ? .1 : 0;
    if (state.pant) bones.chest.scale.set(1, 1 + Math.sin(state.t * 14) * .02, 1); else bones.chest.scale.set(1, 1, 1);
    // شد (ماسك الحرامي)
    if (state.tug) { const tg = Math.sin(state.t * 9); bones.neck.rotation.y += tg * .25; bones.head.rotation.y += tg * .2; bones.hips.position.z -= Math.max(0, tg) * .03; }
    for (const s of [-1, 1]) bones[s > 0 ? 'erL' : 'erR'].rotation.set(-st.ears * .9, s * st.ears * 1.1, -s * st.ears * .35);
    const blink = ((state.t * .29) % 1) > .975 ? 1 : 0;
    lids.forEach(l => (l.rotation.x = -1.2 + Math.max(st.lid, blink) * 2.3));
    const glow = state.night ? 1 : 0;
    eyeMat.emissiveIntensity += (glow * .5 * (1 - st.lid) - eyeMat.emissiveIntensity) * Math.min(1, dt * 2);
  }
  function snap() { state.fast = true; for (let i = 0; i < 30; i++) update(1 / 30); state.fast = false; }
  return { root, body, bones, state, update, snap, meshes, collar, POSES, setPose(p) { if (POSES[p]) state.pose = p; }, bark() { state.bark = .35; }, dispose() { geo.dispose(); [...meshes, ...extra, collar, tag].forEach(m => { m.geometry.dispose(); m.material.dispose(); }); } };
}
