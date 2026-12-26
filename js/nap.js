// 🛋️ النوم على الكنبة بجد (نسخة 194): على الجنب ووشه لبرّه وضهره لضهر الكنبة، الركب متنية والرجلين فوق بعض، دراع تحت المخدة والتاني قدامه.
// مكان القعدة وشكلها (مستقيمة أو ملفوفة) بيتقاسوا من الكنبة نفسها، فالجسم بيمشي مع لفتها ومفيش رجل بتطلع برّه.
// والجزمة اللي بتتقلع بشكل جزمة ولون جزمته هو، نفسها جنب الكنبة وجنب السرير.
import * as THREE from 'three';
import { risePose } from './body.js?v=193';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), DOWN = V(0, -1, 0);
const sm = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k, clamp = THREE.MathUtils.clamp;

/* ---------------- الجزمة ---------------- */
const SHOE = { rb_m_1: '#565e65', rb_m_2: '#2d2a25', rb_m_3: '#33332e', rb_m_4: '#b9babb', rb_m_dm: '#2a2725', rb_m_df: '#2a2725', rb_f_1: '#2b2622', rb_f_2: '#26180f', rb_f_3: '#4f4140', rb_f_4: '#17151a', rb_f_5: '#25221d' };
export const shoeColor = c => { const U = c.rbU; return U && U.uK.value > .5 ? '#' + U.uShoe.value.getHexString() : SHOE[c.modelName] || '#2e2f33'; };
let shoeGeo = null;
function shoeParts() {
  if (shoeGeo) return shoeGeo;
  // قطاعات من الكعب لطرف الصباع: عرض، ارتفاع، نص العرض مايل لجوه زي القدم
  const S = [[-.135, .012, .055, 0], [-.128, .034, .084, 0], [-.10, .041, .092, 0], [-.06, .040, .088, .001], [-.02, .038, .082, .003], [.02, .040, .074, .004], [.06, .046, .060, .003], [.095, .046, .050, 0], [.122, .036, .043, -.004], [.137, .016, .032, -.007]], N = 18;
  const loft = (f, flip) => { const p = [], id = []; S.forEach((s, i) => { for (let j = 0; j <= N; j++) p.push(...f(s, j / N, i)); }); for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; flip ? id.push(a, b, a + 1, b, b + 1, a + 1) : id.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g; };
  const up = loft(([z, w, h, x], t) => { const a = Math.PI * t, c = Math.cos(a), s = Math.sin(a); return [x + Math.sign(c) * Math.pow(Math.abs(c), .62) * w, .020 + Math.pow(s, .62) * (h - .020), z]; });
  const sole = loft(([z, w, , x], t) => { const Q = [[-1, .024], [-1, .024], [1.06, .024], [1.06, 0], [-1.06, 0], [-1.06, .024]], k = Math.min(4.999, t * 5), i = k | 0, u = k - i, a = Q[i], b = Q[i + 1]; return [x + mix(a[0], b[0], u) * (w + .003), mix(a[1], b[1], u), z * 1.02]; }, 1);
  const hole = new THREE.SphereGeometry(1, 16, 8); hole.scale(.029, .006, .046); hole.rotateX(.06);
  const rim = new THREE.TorusGeometry(1, .13, 8, 22); rim.rotateX(Math.PI / 2); rim.scale(.030, .045, .048); rim.rotateX(.06);
  const lace = new THREE.CylinderGeometry(.0028, .0028, .040, 6); lace.scale(1, .85, .55); lace.rotateZ(Math.PI / 2);
  return (shoeGeo = { up, sole, hole, rim, lace });
}
// flat: جزمة حريمي من غير رباط
export function makeShoes(col, flat = false) {
  const G = shoeParts(), g = new THREE.Group(), c = new THREE.Color(col), l = c.r + c.g + c.b, std = (k, r = .6) => new THREE.MeshStandardMaterial({ color: k, roughness: r });
  const up = std(col, .62), sole = std(flat ? c.clone().multiplyScalar(.45) : l > 1.9 ? '#b9bcc2' : '#e9e8e4', .75), hole = std(c.clone().multiplyScalar(.12), .95), rim = std(c.clone().multiplyScalar(l > 1.9 ? .82 : 1.5), .8), lace = std(l > 1.9 ? '#8f949c' : '#e4e2dc', .85);
  for (const s of [-1, 1]) {
    const o = new THREE.Group(), add = (q, m, x, y, z) => { const e = new THREE.Mesh(q, m); e.position.set(x, y, z); o.add(e); return e; };
    const u = add(G.up, up, 0, 0, 0); u.castShadow = u.receiveShadow = true; add(G.sole, sole, 0, 0, 0).castShadow = true;
    if (flat) { u.scale.y = .72; const h = add(G.hole, hole, .002, .0605, -.052); h.scale.set(1.08, .5, 1.36); h.rotation.x = .07; }
    else { add(G.hole, hole, .001, .0895, -.074); add(G.rim, rim, .001, .0895, -.074); for (let i = 0; i < 4; i++) { const z = -.012 + i * .019; add(G.lace, lace, .003, .0835 - i * .0066, z).rotation.x = .33; } }
    o.scale.x = s; o.position.set(s * .068, 0, s * .022); o.rotation.y = s * .13; g.add(o);
  }
  g.userData.free = () => [up, sole, hole, rim, lace].forEach(m => m.dispose());
  return g;
}

/* ---------------- شكل القعدة من الكنبة نفسها ---------------- */
const G = .06, NX = 56, NZ = 40, X0 = -NX * G / 2, Z0 = -.95;
function measure(obj, x, z, ry) {
  const H = new Float32Array(NX * NZ), c = Math.cos(ry), s = Math.sin(ry), a = V(), b = V(), d = V(), loc = p => { const X = p.x - x, Z = p.z - z; p.x = X * c - Z * s; p.z = X * s + Z * c; };
  obj.updateMatrixWorld(true);
  (function walk(o) {
    if (!o.visible) return;
    if (o.isMesh && !o.isSkinnedMesh && o.geometry) {
      const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count;
      for (let i = 0; i < n; i += 3) {
        const q = [a, b, d]; for (let k = 0; k < 3; k++) { q[k].fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(o.matrixWorld); loc(q[k]); }
        const D = (b.z - d.z) * (a.x - d.x) + (d.x - b.x) * (a.z - d.z); if (Math.abs(D) < 1e-9) continue;
        const i0 = Math.max(0, Math.ceil((Math.min(a.x, b.x, d.x) - X0) / G)), i1 = Math.min(NX - 1, Math.floor((Math.max(a.x, b.x, d.x) - X0) / G)), j0 = Math.max(0, Math.ceil((Math.min(a.z, b.z, d.z) - Z0) / G)), j1 = Math.min(NZ - 1, Math.floor((Math.max(a.z, b.z, d.z) - Z0) / G));
        for (let u = i0; u <= i1; u++) for (let w = j0; w <= j1; w++) { const X = X0 + u * G, Z = Z0 + w * G, l1 = ((b.z - d.z) * (X - d.x) + (d.x - b.x) * (Z - d.z)) / D, l2 = ((d.z - a.z) * (X - d.x) + (a.x - d.x) * (Z - d.z)) / D; if (l1 < -.001 || l2 < -.001 || l1 + l2 > 1.001) continue; const y = l1 * a.y + l2 * b.y + (1 - l1 - l2) * d.y, k = u * NZ + w; if (y > H[k]) H[k] = y; }
      }
    }
    o.children.forEach(walk);
  })(obj);
  // ارتفاع القعدة: أكتر ارتفاع متكرر
  const hist = {}; for (const h of H) if (h > .28 && h < .68) { const k = Math.round(h / .03); hist[k] = (hist[k] || 0) + 1; }
  const top = Object.entries(hist).sort((p, q) => q[1] - p[1])[0]; if (!top) return null;
  const y = top[0] * .03, C = [];
  for (let u = 0; u < NX; u++) { let best = null, cur = null; for (let w = 0; w <= NZ; w++) { const ok = w < NZ && Math.abs(H[u * NZ + w] - y) < .075; if (ok) (cur ||= [w, w])[1] = w; else if (cur) { if (!best || cur[1] - cur[0] > best[1] - best[0]) best = cur; cur = null; } } C[u] = best && best[1] - best[0] >= 4 ? [Z0 + best[0] * G, Z0 + best[1] * G] : null; }
  let r0 = -1, r1 = -1; for (let u = 0, s0 = -1; u <= NX; u++) { if (u < NX && C[u]) { if (s0 < 0) s0 = u; if (u - s0 >= r1 - r0) { r0 = s0; r1 = u; } } else s0 = -1; }
  if (r1 - r0 < 12) return null;
  const at = X => { const k = clamp((X - X0) / G, r0, r1), i = Math.min(r1 - 1, Math.floor(k)), f = k - i, p = C[i], q = C[i + 1]; return [mix(p[0], q[0], f), mix(p[1], q[1], f)]; };
  const wall = e => { let m = 0; for (let k = 1; k <= 4; k++) { const u = e + (e === r1 ? k : -k); if (u < 0 || u >= NX) break; const [p, q] = C[e]; for (let w = Math.round((p - Z0) / G); w <= Math.round((q - Z0) / G); w++) m = Math.max(m, H[u * NZ + w]); } return m; };
  return { y, x0: X0 + r0 * G, x1: X0 + r1 * G, at, head: wall(r0) > wall(r1) + .06 ? -1 : 1 };
}

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
export function initNap(ctx) {
  const { scene, world } = ctx, st = new Map(), pillowM = new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: .95 });
  let shape = null, shapeKey = '';
  const bone = (c, n) => { if (c._npM !== c.model) { c._npM = c.model; c._npB = {}; } return c._npB[n] === undefined ? (c._npB[n] = c.model.getObjectByName('Bip01_' + n) || null) : c._npB[n]; };
  const wp = (c, n) => { const b = bone(c, n); return b ? b.getWorldPosition(V()) : null; };
  const pillowGeo = (() => { const g = new THREE.SphereGeometry(1, 28, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = v => Math.sign(v) * Math.pow(Math.abs(v), .55); p.setXYZ(i, f(x) * .25, y * .075 * (1 - .35 * Math.pow(Math.abs(x * z), .8)), f(z) * .16); } g.computeVertexNormals(); return g; })();
  function drop(c, n) { scene.remove(n.pillow); scene.remove(n.shoes); n.shoes.userData.free(); c._napSock = false; c.socks && c.socks(false); c._napPose = false; st.delete(c); }
  function lay(c, n, S, I) {
    const ry = I.ry, W = (u, y, z) => V(I.x + u * Math.cos(ry) + z * Math.sin(ry), y, I.z - u * Math.sin(ry) + z * Math.cos(ry)), f = V(Math.sin(ry), 0, Math.cos(ry)), h = S.head;
    const k = sm(n.k), B = c.body, fem = c.g === 'f';
    if (!n.L) { const a = wp(c, 'Head'), b = wp(c, 'Pelvis'), t = wp(c, 'L_Thigh'), q = wp(c, 'L_Calf'), o = wp(c, 'L_Foot'); if (!a || !b || !t || !q || !o) return; n.L = { sp: a.distanceTo(b), th: t.distanceTo(q), sh: q.distanceTo(o) }; }
    const L = n.L, end = h > 0 ? S.x1 : S.x0, tail = h > 0 ? S.x0 : S.x1, len = Math.abs(end - tail);
    // الراس على المخدة عند الطرف اللي ليه ضهر، والحوض لازق في ضهر الكنبة
    const uh = end - h * .25, up = uh - h * Math.min(L.sp * .99, len * .56), zP = S.at(up), zH = S.at(uh);
    const pz = Math.min(zP[0] + (fem ? .20 : .21), (zP[0] + zP[1]) / 2), hz = clamp((zH[0] + zH[1]) / 2 + .02, zH[0] + .14, zH[1] - .12);
    const P1 = W(up, S.y + (fem ? .135 : .150), pz), H1 = W(uh, S.y + .2, hz), hd = V().subVectors(H1, P1).setY(0).normalize();
    // الجسم: محور الراس hd، وشه ناحية f ومايل سنة لفوق
    const th = Math.atan2(-hd.x, -hd.z), side = Math.sign(V(Math.cos(th), 0, -Math.sin(th)).dot(f)) || 1, phi = side * 1.30;
    _q.setFromAxisAngle(UP, th).multiply(_q2.setFromEuler(_e.set(-Math.PI / 2 + .05, 0, 0))).multiply(_q2.setFromAxisAngle(UP, phi));
    if (k < 1) _q.slerp(_q2.setFromAxisAngle(UP, c.root.rotation.y), 1 - k);
    c.root.updateMatrixWorld(true); B.position.set(0, 0, 0); B.rotation.order = 'XYZ'; B.quaternion.copy(c.root.getWorldQuaternion(_q2).invert().multiply(_q)); c.root.updateMatrixWorld(true);
    const T = n.p0 && k < 1 ? n.p0.clone().lerp(P1, k) : P1, D = T.sub(wp(c, 'Pelvis')); B.position.copy(D.applyQuaternion(c.root.getWorldQuaternion(_q2).invert())); c.root.updateMatrixWorld(true);
    const spin = V().subVectors(wp(c, 'Neck'), wp(c, 'Pelvis')).normalize(), dn = spin.clone().negate();
    // الرجلين: القدم جوه القعدة دايمًا، والركبة بتطلع قدام على قد الباقي
    const tl = wp(c, 'L_Thigh'), tr = wp(c, 'R_Thigh'), topL = side > 0 ? tl.y >= tr.y : tl.y > tr.y, reach = L.th + L.sh;
    for (const s of ['L', 'R']) {
      const hi = (s === 'L') === topL, hp = s === 'L' ? tl : tr, uf0 = up - h * reach * (hi ? .80 : .86), uf = h > 0 ? Math.max(uf0, tail + (hi ? .34 : .28)) : Math.min(uf0, tail - (hi ? .34 : .28)), zz = S.at(uf);
      const q = W(uf, S.y + (hi ? (c._skirt ? .15 : .185) : .065), clamp(pz + (hi ? .10 : .03), zz[0] + .10, Math.max(zz[0] + .11, zz[1] - (hi ? .14 : .20))));
      if (n.f0 && k < 1) { const a = sm(clamp(hi ? n.k * 1.25 - .05 : n.k * 1.25 - .2, 0, 1)); q.lerpVectors(n.f0[s], q.clone(), a); q.y += Math.sin(a * Math.PI) * .12; }
      c.legIK(s, q, f.clone().multiplyScalar(1).addScaledVector(UP, mix(.5, hi ? .10 : -.04, k)).addScaledVector(dn, .1).normalize());
    }
    // الراس على المخدة، والدراع اللي تحت جنبها، واللي فوق مرتاح قدامه
    const head = wp(c, 'Head'), chest = wp(c, 'Spine2'), uL = wp(c, 'L_UpperArm'), uR = wp(c, 'R_UpperArm'); if (!head || !chest || !uL || !uR) return;
    const low = topL ? 'R' : 'L', hiA = topL ? 'L' : 'R', w = sm(clamp(n.k * 1.6 - .5, 0, 1)), hand = s => wp(c, s + '_Hand');
    if (w > 0) {
      const zc = S.at((up + uh) / 2), a = head.clone().addScaledVector(f, .10).addScaledVector(spin, .06); a.y = S.y + .035; const b = chest.clone().addScaledVector(f, Math.min(.27, Math.max(.2, zc[1] - (pz + hz) / 2 - .04))).addScaledVector(dn, .10); b.y = S.y + .075;
      c.armIK(low, w < 1 ? hand(low).lerp(a, w) : a, f.clone().addScaledVector(dn, 1.1).normalize()); c.armIK(hiA, w < 1 ? hand(hiA).lerp(b, w) : b, dn.clone().addScaledVector(UP, .55).addScaledVector(f, .2).normalize());
      if (w > .6) { c.handTo(low, spin.clone().addScaledVector(f, -.45).normalize(), UP); c.grip(low, .02); c.handTo(hiA, f.clone().addScaledVector(spin, .55).addScaledVector(DOWN, .12).normalize(), DOWN); c.grip(hiA, .22); }
    }
    const pk = sm(clamp(n.k * 3, 0, 1)); n.pillow.position.copy(W(uh + h * .075, S.y + .062, hz)); n.pillow.rotation.y = ry; n.pillow.scale.setScalar(pk || .001);
    const zu = S.at(up - h * .28); n.shoes.position.copy(W(up - h * .28, c.floorY || 0, zu[1] + .24)); n.shoes.rotation.y = ry + .22; n.shoes.scale.setScalar(sm(clamp(n.k * 2.5 - .2, 0, 1)) || .001);
  }
  return {
    get size() { return st.size; }, makeShoes,
    update(dt, cs) {
      const I = world.items.sofa, on = new Set();
      for (const c of cs) {
        if (c.mode !== 'nap' || !c.model || !c.rb || !I || !I.obj) continue;
        const key = I.obj.uuid + I.obj.children.length + [I.x, I.z, I.ry].map(v => v.toFixed(3)); if (key !== shapeKey) { shapeKey = key; shape = measure(I.obj, I.x, I.z, I.ry); }
        if (!shape) continue;
        c._napPose = true; on.add(c); let n = st.get(c);
        if (c._nap) { const s = c._napSit = { p: wp(c, 'Pelvis'), L: wp(c, 'L_Foot'), R: wp(c, 'R_Foot') }; if (!s.p) c._napSit = null; if (n) drop(c, n), c._napPose = true; continue; }   // لسه بيقعد الأول
        if (!n) {
          const pillow = new THREE.Mesh(pillowGeo, pillowM); pillow.castShadow = pillow.receiveShadow = true; scene.add(pillow); const shoes = makeShoes(shoeColor(c), c.g === 'f'); scene.add(shoes); const s = c._napSit; c._napSit = null;
          st.set(c, n = { pillow, shoes, k: s ? 0 : 1, p0: s && s.p, f0: s && { L: s.L, R: s.R } });
        }
        c._napSock = true; c.socks && c.socks(true);
        n.k = Math.min(1, n.k + dt / 1.5); lay(c, n, shape, I);
      }
      // القومة: بيقعد الأول ورجليه على الأرض، وبعدين يقف
      for (const [c, n] of st) if (!on.has(c)) {
        const walk = c.mode === 'walk';
        if (n.p0 && shape && I && !c.pose && c.model && c.root.visible && (walk || c.mode === 'idle' || c.mode === 'hand') && Math.hypot(c.root.position.x - n.p0.x, c.root.position.z - n.p0.z) < 2.2 && cs.includes(c)) {
          n.k = Math.max(0, n.k - dt / (walk ? .45 : .95)); lay(c, n, shape, I); if (n.k > 0) continue;
          drop(c, n); if (!c._ease) { c.easeFrom(V(n.p0.x, c.root.position.y, n.p0.z), c.yaw, .4); if (c._ease) Object.assign(c._ease, { up: true, desk: false, from: risePose(c), wx: n.p0.x, wz: n.p0.z, dur: .95 }); }
        } else drop(c, n);
      }
      for (const c of cs) if (c._napPose && !on.has(c)) c._napPose = false;
    },
  };
}
