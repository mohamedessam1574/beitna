// 🧍 الجسم زي الحقيقة (نسخة 150، طلب محمد): الإيد والدراع ميدخلوش في الجسم ولا في الفخد، الإيدين مرتاحة على الرجل
// أو على السفرة أو مسند الكرسي، والرجلين على الأرض بالظبط، والصوابع بتقفل على الحاجة اللي ماسكاها.
// كل المقاسات بتتقاس من شكل كل شخصية نفسها مرة واحدة، فبتظبط على الولد والبنت وأي موديل.
import * as THREE from 'three';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
const clamp = THREE.MathUtils.clamp;
const PARTS = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'L_Thigh', 'R_Thigh'];
const BINS = 6;

/* ---------- مقاسات الجسم من الموديل ---------- */
// لكل عضمة: مقطع بيضاوي (نص عرض × نص عمق) على طول العضمة، في إحداثيات العضمة نفسها
function measure(c) {
  let mesh = null; c.model.traverse(o => { if (!mesh && o.isSkinnedMesh && /_body$/.test(o.material?.name || o.material?.userData?.n || '')) mesh = o; });
  if (!mesh) return null;
  const geo = mesh.geometry; if (geo.userData.bodyShape) return geo.userData.bodyShape;
  const sk = mesh.skeleton, pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, v = V(), m = new THREE.Matrix4();
  const S = {};
  for (const n of PARTS) {
    const bi = sk.bones.findIndex(b => b.name === 'Bip01_' + n); if (bi < 0) continue;
    m.multiplyMatrices(sk.boneInverses[bi], mesh.bindMatrix);
    const pts = [];
    for (let i = 0; i < pos.count; i++) {
      let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === bi) w += sw.getComponent(i, k);
      if (w < .45) continue;
      v.fromBufferAttribute(pos, i).applyMatrix4(m); pts.push([v.x, v.y, v.z]);
    }
    if (pts.length < 12) continue;
    const xs = pts.map(p => p[0]).sort((a, b) => a - b), x0 = xs[(xs.length * .02) | 0], x1 = xs[(xs.length * .98) | 0], bins = [];
    for (let k = 0; k < BINS; k++) {
      const a = x0 + (x1 - x0) * k / BINS, b = x0 + (x1 - x0) * (k + 1) / BINS, pad = (b - a) * .35;
      const q = pts.filter(p => p[0] >= a - pad && p[0] <= b + pad);
      if (q.length < 5) { bins.push(null); continue; }
      const mm = j => { const s = q.map(p => p[j]).sort((x, y) => x - y); return [s[(s.length * .03) | 0], s[Math.min(s.length - 1, (s.length * .97) | 0)]]; };
      const [ya, yb] = mm(1), [za, zb] = mm(2);
      bins.push({ cy: (ya + yb) / 2, cz: (za + zb) / 2, ry: (yb - ya) / 2, rz: (zb - za) / 2 });
    }
    for (let k = 0; k < BINS; k++) if (!bins[k]) bins[k] = bins.slice(k).find(Boolean) || bins.slice(0, k).reverse().find(Boolean);
    if (bins[0]) S[n] = { x0, x1, bins };
  }
  return (geo.userData.bodyShape = S);
}
const feetCache = {};
// وضع القدم المفرودة على الأرض (من أول لقطة في وقفة الشخصية)
function measureFeet(c) {
  const key = c.modelName; if (feetCache[key]) return feetCache[key];
  const clip = c.clips && c.clips.idle; if (!clip) return null;
  const mix = new THREE.AnimationMixer(c.model), a = mix.clipAction(clip), out = {};
  a.play(); mix.update(0); c.root.updateMatrixWorld(true);
  const rq = c.model.getWorldQuaternion(Q()).invert(), ry = c.model.getWorldPosition(V()).y;
  for (const s of ['L', 'R']) {
    const f = B(c, `${s}_Foot`); if (!f) return null;
    // بنشيل لفة القدم لبرّه عشان نحطها احنا
    const q = f.getWorldQuaternion(Q()).premultiply(rq), toe = B(c, `${s}_Toe0`), d = toe ? toe.getWorldPosition(V()).sub(f.getWorldPosition(V())).applyQuaternion(rq) : V().set(0, 0, 1);
    q.premultiply(Q().setFromAxisAngle(UP, -Math.atan2(d.x, d.z)));
    const at = f.getWorldPosition(V()).sub(c.model.getWorldPosition(V())).applyQuaternion(rq);
    out[s] = { q, h: f.getWorldPosition(V()).y - ry, x: at.x, z: at.z, th: toe ? toe.getWorldPosition(V()).y - ry : .02 };
  }
  mix.stopAllAction(); mix.uncacheRoot(c.model);
  return (feetCache[key] = out);
}
export function B(c, n) {
  if (!c.model) return null;
  if (c._bdM !== c.model) { c._bdM = c.model; c._bd = {}; c._shape = undefined; c._feet = undefined; }
  const k = c._bd; return k[n] !== undefined ? k[n] : (k[n] = c.model.getObjectByName('Bip01_' + n) || null);
}
const shape = c => { B(c, 'Pelvis'); return c._shape !== undefined ? c._shape : (c._shape = measure(c)); };
const feet = c => { B(c, 'Pelvis'); return c._feet !== undefined ? c._feet : (c._feet = measureFeet(c)); };

// الرقبة بتلف والكتاف (والإيدين معاها) ثابتين: عضم الكتف متعلّق في الرقبة، فالإيد كانت بتطلع من على الرجل أو من على الحاجة كل ما الراس تلف (نسخة 250)
const _cM = [new THREE.Matrix4(), new THREE.Matrix4()], _cI = new THREE.Matrix4(), _cS = new THREE.Vector3();
export function neckOnly(c, turn) {
  const nk = B(c, 'Neck'), C = [B(c, 'L_Clavicle'), B(c, 'R_Clavicle')]; if (!nk) return; const on = C[0] && C[1] && C[0].parent === nk;
  if (on) { nk.updateWorldMatrix(true, true); C.forEach((b, i) => _cM[i].copy(b.matrixWorld)); }
  const U = c._undo || (c._undo = []); U.push(nk, nk.quaternion.clone()); turn(nk); nk.updateMatrixWorld(true);
  if (on) { _cI.copy(nk.matrixWorld).invert(); const D = c._undoC || (c._undoC = []); C.forEach((b, i) => { U.push(b, b.quaternion.clone()); D.push(b, b.position.clone()); _cM[i].premultiply(_cI).decompose(b.position, b.quaternion, _cS); b.updateMatrixWorld(true); }); }
}
export const feetOf = c => feet(c);

/* ---------- النقطة دي جوه الجسم؟ ---------- */
const _i = {}, _l = V(), _w = V(), _best = V();
function prep(c) { // معكوس مكان كل عضمة (مرة لكل حساب)
  const S = shape(c); if (!S) return null;
  for (const n of PARTS) { if (!S[n]) continue; const b = B(c, n), e = _i[n] || (_i[n] = { m: new THREE.Matrix4(), s: 1 }); e.b = b; e.m.copy(b.matrixWorld).invert(); e.s = b.matrixWorld.getMaxScaleOnAxis(); }
  return S;
}
const cut = (P, x) => { // المقطع عند x بتدريج ناعم
  if (x !== x) x = P.x0;   // عضمة لسه مكانها مش محسوب (شخصية بتنزل دلوقتي): متوقّفش باقي الرسم (نسخة 259)
  const f = clamp((x - P.x0) / (P.x1 - P.x0) * BINS - .5, 0, BINS - 1), k = Math.min(BINS - 2, Math.floor(f)), t = f - k, a = P.bins[k], b = P.bins[k + 1];
  return { cy: a.cy + (b.cy - a.cy) * t, cz: a.cz + (b.cz - a.cz) * t, ry: a.ry + (b.ry - a.ry) * t, rz: a.rz + (b.rz - a.rz) * t };
};
// بترجع قد إيه النقطة داخلة في الجسم (متر) وبتحط الزقّة المطلوبة في out
function push(S, p, r, out, only) {
  let deep = 0; out.set(0, 0, 0);
  for (const n of PARTS) {
    const P = S[n]; if (!P || (only && !only.includes(n))) continue;
    const e = _i[n], m = r / e.s; _l.copy(p).applyMatrix4(e.m);
    if (_l.x < P.x0 || _l.x > P.x1) continue;
    const q = cut(P, _l.x), ry = q.ry + m, rz = q.rz + m, u = (_l.y - q.cy) / ry, v = (_l.z - q.cz) / rz, d = Math.hypot(u, v);
    if (d >= 1) continue;
    const k = d < .05 ? 0 : 1 / d - 1;
    const dy = d < .05 ? ry : (_l.y - q.cy) * k, dz = d < .05 ? 0 : (_l.z - q.cz) * k;
    const dep = Math.hypot(dy, dz) * e.s;
    if (dep > deep) { deep = dep; _w.set(0, dy, dz).transformDirection(e.b.matrixWorld).multiplyScalar(dep); out.copy(_w); }
  }
  return deep;
}

// نقطة على وش الجسم: عند عضمة part (0..1 على طولها) في اتجاه dir (في الدنيا)، وفوقها up متر
export function surface(c, part, s, dir, out, up = 0) {
  const S = prep(c), P = S && S[part]; if (!P) return null;
  const e = _i[part], q = cut(P, P.x0 + (P.x1 - P.x0) * s), d = _w.copy(dir).transformDirection(e.m);
  const l = Math.hypot(d.y, d.z) || 1, y = d.y / l, z = d.z / l, r = 1 / Math.hypot(y / q.ry, z / q.rz) + up / e.s;
  return out.set(P.x0 + (P.x1 - P.x0) * s, q.cy + y * r, q.cz + z * r).applyMatrix4(e.b.matrixWorld);
}
/* ---------- الدراع بيبعد عن الجسم ---------- */
const _p1 = V(), _p2 = V(), _p3 = V(), _p4 = V(), _o1 = V(), _o2 = V(), _T = V(), _pole = V(), _h1 = V(), _h2 = V();
const EASE = .006;   // لمسة بسيطة مسموحة (الهدوم طرية)
// solve(T, pole) بيحط الدراع. لو الإيد أو الكوع دخلوا في الجسم بنزقّهم لبرّه ونحط الدراع تاني
export function clearArm(c, side, T, pole, solve) {
  const S = prep(c); if (!S) return;
  const pad = c._pad || 0;
  _T.copy(T); _pole.copy(pole);
  for (let it = 0; it < 3; it++) {
    const E = B(c, `${side}_Forearm`).getWorldPosition(_p1), W = B(c, `${side}_Hand`).getWorldPosition(_p2), F = B(c, `${side}_Finger2`)?.getWorldPosition(_p3) || _p3.copy(W);
    let moved = false;
    // الإيد: الرسغ ونص الكف
    const a = push(S, W, .032 + pad, _o1) - EASE; if (a > 0) { _T.addScaledVector(_o1.normalize(), a); moved = true; }
    else { const b = push(S, _p4.lerpVectors(W, F, .75), .024 + pad, _o1) - EASE; if (b > .004) { _T.addScaledVector(_o1.normalize(), b * .8); moved = true; } }
    // الكوع ونص الساعد: بيتزقوا بميل الكوع
    const m = push(S, _p4.lerpVectors(E, W, .5), .036 + pad, _o1) - EASE, e = push(S, E, .03 + pad, _o2, ['Pelvis', 'Spine', 'Spine1', 'Spine2']) - .02;
    if (m > .004 || e > .004) { _o1.normalize().multiplyScalar(Math.max(0, m)); if (e > 0) _o1.addScaledVector(_o2.normalize(), e); _pole.normalize().addScaledVector(_o1.normalize(), .55 + it * .5); moved = true; if (m > .03) _T.addScaledVector(_o1, m * .35); }
    if (!moved) return;
    solve(_T, _pole); prepArmOnly();
  }
}
const prepArmOnly = () => { };   // الجسم نفسه متحركش، فالمقاسات زي ما هي

/* ---------- اتجاه الكف ---------- */
const _q1 = Q(), _q2 = Q(), _q3 = Q(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x = V(), _y = V(), _z = V(), _f1 = V(), _f4 = V(), _hp = V();
// fingers: الصوابع باصة فين، palm: بطن الكف باصص فين، k: قد إيه (0..1)
export function handTo(c, side, fingers, palm, k = 1) {
  const h = B(c, `${side}_Hand`), f2 = B(c, `${side}_Finger2`), f1 = B(c, `${side}_Finger1`), f4 = B(c, `${side}_Finger4`); if (!h || !f2 || !f1 || !f4) return;
  h.updateWorldMatrix(true, true); h.getWorldPosition(_hp);
  _x.subVectors(f2.getWorldPosition(_f1), _hp).normalize();
  _z.subVectors(f1.getWorldPosition(_f1), f4.getWorldPosition(_f4)); _z.addScaledVector(_x, -_z.dot(_x)).normalize();
  _y.crossVectors(_x, _z).multiplyScalar(side === 'L' ? 1 : -1);   // بطن الكف
  basis(_m1, _x, _y);
  _x.copy(fingers).normalize(); _y.copy(palm); basis(_m2, _x, _y);
  _q1.setFromRotationMatrix(_m1); _q2.setFromRotationMatrix(_m2).multiply(_q1.invert());
  if (k < 1) _q2.slerp(_q3.identity(), 1 - k);
  h.parent.getWorldQuaternion(_q3); _q2.premultiply(_q1.copy(_q3).invert()).multiply(_q3);
  h.quaternion.premultiply(_q2); h.updateMatrixWorld(true);
}
const _b1 = V(), _b2 = V();
function basis(m, x, y) { _b1.copy(y).addScaledVector(x, -y.dot(x)); if (_b1.lengthSq() < 1e-6) _b1.set(0, 1, .01); _b1.normalize(); _b2.crossVectors(x, _b1); m.makeBasis(x, _b1, _b2); }

// بعد لفّ الكف: الصوابع متدخلش في الجسم
export function clearHand(c, side) { const S = prep(c); if (S) liftTips(c, S, side); }

/* ---------- الصوابع بتقفل ---------- */
// amt: 0 مفرودة، 1 قبضة. بتشتغل على وضع الصوابع المفرودة (من الوقفة العادية)
const NAMES = ['1', '2', '3', '4'];
export function grip(c, side, amt, thumb = amt * .6) {
  const R = c._grR && c._grM === c.model ? c._grR : (c._grM = c.model, c._grR = {});
  const cur = (n, a, y = 0) => {
    const b = B(c, `${side}_Finger${n}`); if (!b) return;
    const r = R[side + n] || (R[side + n] = b.quaternion.clone());
    b.quaternion.copy(r).multiply(_q1.setFromAxisAngle(_x.set(0, 0, 1), a)); if (y) b.quaternion.multiply(_q1.setFromAxisAngle(_x.set(0, 1, 0), y));
  };
  for (const n of NAMES) { cur(n, amt * 1.15); cur(n + '1', amt * 1.35); cur(n + '2', amt * .9); }
  cur('0', thumb * .15, (side === 'L' ? 1 : -1) * thumb * .7); cur('01', thumb * .5); cur('02', thumb * .7);
}

/* ---------- الرجلين على الأرض وهو قاعد ---------- */
const _H = V(), _K = V(), _A = V(), _fw = V(), _lf = V(), _pl = V();
const dirs = c => { _fw.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _lf.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); };
function flatFoot(c, side, turn, k = 1, tip = 0) {
  const F = feet(c), f = B(c, `${side}_Foot`); if (!F || !f) return;
  _q1.setFromAxisAngle(UP, c.yaw + turn).multiply(F[side].q);
  if (tip) _q1.premultiply(_q2.setFromAxisAngle(_x.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)), tip));
  f.parent.getWorldQuaternion(_q3).invert(); _q3.multiply(_q1);
  k < 1 ? f.quaternion.slerp(_q3, k) : f.quaternion.copy(_q3); f.updateMatrixWorld(true);
}
// دراع شخص في جسم التاني: قد إيه داخل (متر)، والزقّة لبرّه في out (duorig.js)
export function inBody(c, p, r, out) { const S = prep(c); return S ? push(S, p, r, out) : 0; }
export const plantFoot = (c, side, turn, tip = 0) => flatFoot(c, side, turn, 1, tip), footH = (c, side) => { const F = feet(c); return F ? F[side].h : .09; };   // duorig.js
function seatZ(c, s, L1, L2, hy, seat) {
  const z = Math.max(.3, Math.sqrt(Math.max(.01, L1 * L1 - Math.max(0, hy - L2) ** 2)));
  return Math.max(z + (s === 'L' ? .03 : -.03) + Math.sin((c.t || 0) * .11 + (s === 'L' ? 1 : -1)) * .015, (seat.edge || 0) + .1);
}
export function seatFeet(c, seat = {}) {
  const F = feet(c); if (!F || !c.legIK) return;
  c.root.updateMatrixWorld(true); dirs(c);
  const floor = seat.floor || 0, girl = c.g === 'f', t = c.t || 0;
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1, H = B(c, `${s}_Thigh`).getWorldPosition(_H), K = B(c, `${s}_Calf`).getWorldPosition(_K), A = B(c, `${s}_Foot`).getWorldPosition(_A);
    const L1 = H.distanceTo(K), L2 = K.distanceTo(A), hy = H.y - floor - F[s].h;
    // الركبة فوق القدم، وأبعد من حرف الكرسي عشان السمانة متدخلش فيه
    const z = seatZ(c, s, L1, L2, hy, seat);
    const x = girl ? .1 : .16;
    _A.copy(H).addScaledVector(_lf, sg * (x - .096)).addScaledVector(_fw, z); _A.y = floor + F[s].h;
    const far = _A.distanceTo(H) > L1 + L2 - .02;
    _pl.copy(_fw).multiplyScalar(.5).addScaledVector(UP, 1).addScaledVector(_lf, sg * (girl ? .04 : .16));
    c.legIK(s, _A.clone(), _pl.clone().normalize());
    flatFoot(c, s, sg * (girl ? .1 : .2), 1, far ? .35 : 0);
  }
}
/* ---------- القعدة والقومة (نسخة 151) ----------
   بيخطو خطوتين لحد قدام الكرسي وهو واقف، وبعدين ينزل بضهره ورجله ثابتة على الأرض. والقومة بالعكس. */
const S01 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const _ow = V(), _fr = V(), _ft = V();
const stand0 = (c, x, z, yaw, sg, out) => out.set(x + Math.cos(yaw) * sg * .1, 0, z - Math.sin(yaw) * sg * .1);
// بيرجّع إزاحة الجسم في الدنيا، والرجلين بتتظبط بعدها
export function sitDown(c, seat, e, dt) {
  const F = feet(c); if (!F || !c.legIK) return false;
  const P = c.root.position, floor = seat.floor || 0, girl = c.g === 'f', yaw0 = c.yaw + e.dyaw;
  e.k -= dt / e.dur; const u = 1 - Math.max(0, e.k), a = S01(u / .52), b = S01((u - .44) / .56);
  c.root.updateMatrixWorld(true); dirs(c);
  const hp = s => B(c, `${s}_Thigh`).getWorldPosition(V()), HL = hp('L'), HR = hp('R'), K = B(c, 'L_Calf').getWorldPosition(_K), A = B(c, 'L_Foot').getWorldPosition(_A);
  const L1 = HL.distanceTo(K), L2 = K.distanceTo(A), cur = HL.clone().add(HR).multiplyScalar(.5);
  // الحوض هيبقى فين لما يقعد، والقدمين هتبقى فين
  const fy = P.y + e.dy - floor;   // لو جاي من أرض أوطى (الكوشة فوق درجة)
  const end = P.clone(); end.y += girl ? .177 : .162;   // الحوض فوق وش الكرسي (متقاس)
  const T = {}; let zm = 0;
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1, z = seatZ(c, s, L1, L2, end.y - floor - F[s].h, seat); zm += z / 2;
    T[s] = end.clone().addScaledVector(_lf, sg * (girl ? .1 : .16)).addScaledVector(_fw, z).setY(floor + F[s].h);
  }
  const desk = !!seat.desk;   // السفرة: واقف بين الكرسي والترابيزة، وبعدين رجليه تدخل تحتها
  const st = floor + F.L.h + (L1 + L2) * .985, H = _ow.set(P.x + e.dx, st + fy, P.z + e.dz).lerp(V().copy(end).addScaledVector(_fw, desk ? .06 : zm * .92).setY(st), a).lerp(end, b);
  // وهو نازل الجسم بيميل لقدام شوية عشان ميقعش
  H.sub(cur); const c1 = Math.cos(c.yaw), s1 = Math.sin(c.yaw), Bd = c.body, turn = e.dyaw * (1 - a);
  if (e.k <= 0) return false;
  Bd.position.x += H.x * c1 - H.z * s1; Bd.position.z += H.x * s1 + H.z * c1; Bd.position.y += H.y; Bd.rotation.y += turn;
  c.root.updateMatrixWorld(true);
  // اللفة بتبقى حوالين الحوض
  const c2 = hp('L').add(hp('R')).multiplyScalar(.5); H.add(cur).sub(c2); Bd.position.x += H.x * c1 - H.z * s1; Bd.position.z += H.x * s1 + H.z * c1; c.root.updateMatrixWorld(true);
  const bow = Math.sin(Math.PI * Math.max(0, Math.min(1, (u - .44) / .5))); if (bow > .01) c.lean('Bip01_Spine1', _fw, bow * .38);
  const first = e.dx * Math.cos(yaw0) - e.dz * Math.sin(yaw0) < 0 ? 'L' : 'R';   // الرجل اللي ناحية الكرسي بتخطي الأول
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1, w = S01((u - (s === first ? .02 : .24)) / .3);
    stand0(c, P.x + e.dx, P.z + e.dz, yaw0, sg, _ft).setY(floor + F[s].h + fy).lerp(desk ? _H.copy(end).addScaledVector(_lf, sg * .12).addScaledVector(_fw, .06).setY(floor + F[s].h) : T[s], w); if (desk) _ft.lerp(T[s], S01((u - .52) / .42)); _ft.y += Math.sin(w * Math.PI) * .07;
    _pl.copy(_fw).addScaledVector(UP, .35).addScaledVector(_lf, sg * .1).normalize();
    c.legIK(s, _ft.clone(), _pl.clone()); flatFoot(c, s, sg * (girl ? .1 : .2) * w + e.dyaw * (1 - w), 1);
  }
  return true;
}
const ARM = ['UpperArm', 'Forearm', 'Hand'];
const armQ = (c, s) => ARM.map(n => B(c, `${s}_${n}`).quaternion.clone());
const armBack = (c, s, q, k) => { ARM.forEach((n, i) => B(c, `${s}_${n}`).quaternion.slerp(q[i], k)); B(c, `${s}_UpperArm`).updateMatrixWorld(true); };
// أول ما يقوم: بنفتكر الحوض والقدمين كانوا فين
export function risePose(c) {
  const o = {}; c.root.updateMatrixWorld(true);
  for (const s of ['L', 'R']) o[s] = B(c, `${s}_Foot`).getWorldPosition(V());
  o.hip = B(c, 'L_Thigh').getWorldPosition(V()).y; o.aL = armQ(c, 'L'); o.aR = armQ(c, 'R'); return o;
}
export function standUp(c, e, dt) {
  const F = feet(c); if (!F || !c.legIK) return false;
  e.k -= dt / e.dur; const u = 1 - Math.max(0, e.k), walk = c.mode === 'walk', P = c.root.position, floor = P.y || 0;
  const up = S01(u / (walk ? .8 : .6)), a = S01((u - (walk ? 0 : .3)) / (walk ? 1 : .7)), Bd = c.body;
  c.root.updateMatrixWorld(true);
  const T = {}; if (!walk) for (const s of ['L', 'R']) T[s] = B(c, `${s}_Foot`).getWorldPosition(V());
  const hy = B(c, 'L_Thigh').getWorldPosition(_H).y, c1 = Math.cos(c.yaw), s1 = Math.sin(c.yaw);
  const px = walk ? e.dx : e.wx - P.x, pz = walk ? e.dz : e.wz - P.z;
  // الجسم بيميل لقدام فوق القدمين وهو بيقوم
  const mx = (e.from.L.x + e.from.R.x) / 2 - e.wx, mz = (e.from.L.z + e.from.R.z) / 2 - e.wz, m = walk || e.desk ? 0 : up * .9 * (1 - a);
  _ow.set(px * (1 - a) + mx * m, Math.min(0, e.from.hip - hy) * (1 - up), pz * (1 - a) + mz * m);
  Bd.position.x += _ow.x * c1 - _ow.z * s1; Bd.position.z += _ow.x * s1 + _ow.z * c1; Bd.position.y += _ow.y; Bd.rotation.y += e.dyaw * (1 - a);
  c.root.updateMatrixWorld(true); dirs(c);
  { const k = 1 - S01(u / .4); if (k > 0) { armBack(c, 'L', e.from.aL, k); armBack(c, 'R', e.from.aR, k); } }
  if (!walk) c.lean('Bip01_Spine1', _fw, Math.sin(Math.PI * Math.min(1, u / .55)) * .38);
  if (walk) { floorFeet(c, floor); return e.k > 0; }
  const first = (T.L.x + T.R.x - e.from.L.x - e.from.R.x) * _lf.x + (T.L.z + T.R.z - e.from.L.z - e.from.R.z) * _lf.z > 0 ? 'L' : 'R';
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1, w = S01((u - (s === first ? .4 : .66)) / .32);
    _ft.copy(e.from[s]); if (e.desk) _ft.lerp(V().set(e.wx + _lf.x * sg * .12 + _fw.x * .06, 0, e.wz + _lf.z * sg * .12 + _fw.z * .06), S01(u / .38));
    const y0 = e.from[s].y; _ft.lerp(T[s], w); _ft.y = y0 + (floor + F[s].h - y0) * w + Math.sin(w * Math.PI) * .06;
    _pl.copy(_fw).addScaledVector(UP, .35).addScaledVector(_lf, sg * .1).normalize();
    c.legIK(s, _ft.clone(), _pl.clone()); flatFoot(c, s, sg * .12 + e.dyaw * (1 - w), 1);
  }
  return e.k > 0;
}
// القدم متنزلش تحت الأرض (وهو موطي على ركبته): بنرفعها ونفردها
export function floorFeet(c, floor = c.root.position.y) {
  const F = feet(c); if (!F || !c.legIK) return;
  c.root.updateMatrixWorld(true); dirs(c);
  for (const s of ['L', 'R']) {
    const f = B(c, `${s}_Foot`), A = f.getWorldPosition(_A), toe = B(c, `${s}_Toe0`)?.getWorldPosition(_K) || _K.copy(A);
    const low = Math.min(A.y - floor - F[s].h * .85, toe.y - floor);
    if (low > -.02) continue;
    const H = B(c, `${s}_Thigh`).getWorldPosition(_H); _A.y = floor + F[s].h;
    _pl.copy(_fw).addScaledVector(UP, .8).normalize();
    c.legIK(s, _A.clone(), _pl.clone()); flatFoot(c, s, 0);
  }
}

// (نسخة 198) الوقفة العادية: القدم مكانها فين لما يبقى واقف في مكانه. وplantFeet بتثبّت القدمين مهما الجسم اتحرك فوقهم:
// لو الجسم وطي الركب بتتني، ولو علي بيقف على طراطيف صوابعه. T[s] = {x, z, y: رفعة القدم وهي بتخطي}
export function footSpot(c, s, out) { const F = feet(c), p = c.root.position, cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), x = F ? F[s].x : s === 'L' ? .1 : -.1, z = F ? F[s].z : 0; return out.set(p.x + x * cs + z * sn, 0, p.z - x * sn + z * cs); }
export function plantFeet(c, T, floor = 0) {
  const F = feet(c); if (!F || !c.legIK) return; c.root.updateMatrixWorld(true); dirs(c);
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1, H = B(c, `${s}_Thigh`).getWorldPosition(_H), K = B(c, `${s}_Calf`).getWorldPosition(_K), f = B(c, `${s}_Foot`), toe = B(c, `${s}_Toe0`), A = f.getWorldPosition(_A), R = H.distanceTo(K) + K.distanceTo(A) - .003, ft = toe ? Math.max(.1, toe.getWorldPosition(_ft).distanceTo(A)) : .15;
    const x = T[s].x, z = T[s].z, h = Math.hypot(H.x - x, H.z - z), y0 = floor + F[s].h + T[s].y, up = clamp(H.y - Math.sqrt(Math.max(.01, R * R - h * h)) - y0, 0, .12), tip = Math.asin(clamp(up / ft, 0, .8));
    _ft.set(x, y0 + up, z).addScaledVector(_fw, ft * (1 - Math.cos(tip)) * .8);
    _pl.copy(_fw).addScaledVector(UP, .2).addScaledVector(_lf, sg * .1).normalize(); c.legIK(s, _ft.clone(), _pl.clone()); flatFoot(c, s, sg * .1, 1, tip);
    if (toe && tip > .01) { _q1.setFromAxisAngle(_x.copy(_lf), -tip); toe.parent.getWorldQuaternion(_q3); toe.quaternion.premultiply(_q1.premultiply(_q2.copy(_q3).invert()).multiply(_q3)); toe.updateMatrixWorld(true); }
  }
}

/* ---------- الإيدين المرتاحة وهو قاعد ---------- */
const _n = V(), _d = V(), _w1 = V(), _pw = V(), _pm = V(), _fd = V();
const smooth = k => k * k * (3 - 2 * k);
// نقطة على وش الفخد عند s (0 الحوض، 1 الركبة) + المسافة فوقه
function onThigh(c, S, side, s, out, up = .035) {
  const H = B(c, `${side}_Thigh`).getWorldPosition(_H), K = B(c, `${side}_Calf`).getWorldPosition(_K);
  _d.subVectors(K, H).normalize(); _n.copy(UP).addScaledVector(_d, -UP.dot(_d)).normalize();
  const P = S[side + '_Thigh']; let r = .08;
  if (P) { const e = _i[side + '_Thigh']; _l.copy(H).lerp(K, s).applyMatrix4(e.m); const q = cut(P, _l.x); const ny = _w.copy(_n).transformDirection(e.m); r = 1 / Math.hypot(ny.y / q.ry, ny.z / q.rz) * e.s; out.set(_l.x, q.cy, q.cz).applyMatrix4(e.b.matrixWorld); }
  else out.copy(H).lerp(K, s);
  return out.addScaledVector(_n, r + up);
}
export function restHands(c, seat = {}, dt = .016, wt = 1) {   // wt: قد إيه الإيد وصلت (وهو لسه بينزل)
  if (!c.armIK || !c.rb) return;
  const S = prep(c); if (!S || !S.L_Thigh) return;
  c.root.updateMatrixWorld(true); prep(c); dirs(c);
  const fw = _fw.clone(), lf = _lf.clone(), t = c.t || 0, girl = c.g === 'f';
  // بيغيّر قعدته كل شوية: إيدين على الفخدين، أو على بعض في الحجر
  if (c._rsd === undefined) { c._rsd = Math.random() * 50; c._lap = girl ? 1 : 0; }
  const wantLap = seat.desk || seat.rope || seat.noLap ? 0 : (Math.floor((t + c._rsd) / 38) % 3 === (girl ? 2 : 1) ? (girl ? 0 : 1) : (girl ? 1 : 0));
  c._lap += (wantLap - c._lap) * Math.min(1, dt * 1.6);
  const lap = smooth(clamp(c._lap, 0, 1));
  for (const s of ['L', 'R']) {
    const q0 = wt < 1 ? armQ(c, s) : null;
    const sg = s === 'L' ? 1 : -1, sh = B(c, `${s}_UpperArm`).getWorldPosition(_w1).clone();
    const E = B(c, `${s}_Forearm`).getWorldPosition(V()), W = B(c, `${s}_Hand`).getWorldPosition(V()), reach = sh.distanceTo(E) + E.distanceTo(W) - .02;
    const T = V(), fd = V(), pm = V(), pole = V().copy(lf).multiplyScalar(sg * .75).addScaledVector(fw, -.6).addScaledVector(UP, -.35);
    if (seat.rope) {                                             // المرجيحة: ماسك الحبلين
      const r = seat.rope(s); T.copy(r).addScaledVector(lf, sg * -.005).addScaledVector(fw, -.045); fd.copy(fw).addScaledVector(lf, -sg * .5).addScaledVector(UP, .25); pm.copy(lf).multiplyScalar(sg).addScaledVector(fw, .5); pole.copy(lf).multiplyScalar(sg * .5).addScaledVector(UP, -1);
    } else if (seat.desk) {                                      // السفرة: الساعدين على الحرف
      T.copy(seat.desk).addScaledVector(fw, .1 + (s === 'L' ? .02 : 0)).addScaledVector(lf, sg * .15); T.y = seat.desk.y + .04;
      if (T.distanceTo(sh) > reach) { _d.subVectors(T, sh); const hy = _d.y; _d.y = 0; const m = Math.sqrt(Math.max(.01, reach * reach - hy * hy)); _d.setLength(Math.min(_d.length(), m)); T.copy(sh).add(_d); T.y = seat.desk.y + .04; }
      fd.copy(fw).multiplyScalar(.75).addScaledVector(lf, -sg * .7); pm.copy(UP).negate();
      pole.copy(lf).multiplyScalar(sg * .9).addScaledVector(UP, -.55).addScaledVector(fw, -.2);
    } else {
      const arm = seat.arm && seat.arm[s];
      // على الفخد: أبعد حتة ناحية الركبة الدراع يوصلها وهو مرتاح
      let k = seat.crouch ? .8 : .56; for (; k > .2; k -= .04) { onThigh(c, S, s, k, T); if (T.distanceTo(sh) < reach) break; }
      T.addScaledVector(lf, sg * -.012); if (c._skirt) T.y += c._skirt;
      _d.subVectors(B(c, `${s}_Calf`).getWorldPosition(_K), B(c, `${s}_Thigh`).getWorldPosition(_H)).normalize();
      fd.copy(_d).addScaledVector(lf, -sg * .28).addScaledVector(UP, -.1); pm.copy(_n).negate();
      if (arm && c._lap < .5) {                                  // مسند الكرسي
        T.copy(arm); T.y += .035; if (T.distanceTo(sh) > reach) T.sub(sh).setLength(reach).add(sh);
        fd.copy(fw).addScaledVector(UP, -.12); pm.copy(UP).negate(); pole.copy(lf).multiplyScalar(sg * .5).addScaledVector(fw, -1);
      } else if (lap > .001) {                                   // الإيدين على بعض في الحجر
        const a = onThigh(c, S, 'L', .34, V(), .022), b = onThigh(c, S, 'R', .34, V(), .022), m = a.lerp(b, .5);
        m.addScaledVector(lf, sg * .085).addScaledVector(fw, s === 'L' ? .02 : .0); m.y += (s === 'L' ? .034 : 0) + (c._skirt || 0);
        if (m.distanceTo(sh) > reach) m.sub(sh).setLength(reach).add(sh);
        T.lerp(m, lap); fd.lerp(V().copy(lf).multiplyScalar(-sg).addScaledVector(fw, .55).addScaledVector(UP, -.12), lap); pm.lerp(V().copy(UP).negate(), lap);
      }
    }
    c.armIK(s, T, pole.normalize());
    handTo(c, s, fd, pm);
    grip(c, s, seat.rope ? .95 : .16 + (lap * .12));
    if (!seat.rope) liftTips(c, S, s);
    if (q0) armBack(c, s, q0, 1 - wt);
  }
}
// أطراف الصوابع متدخلش في الفخد: بنرفع الكف حبة
function liftTips(c, S, side) {
  const h = B(c, `${side}_Hand`), f = B(c, `${side}_Finger22`) || B(c, `${side}_Finger2`); if (!h || !f) return;
  for (let i = 0; i < 3; i++) {
    const W = h.getWorldPosition(_w1), F = f.getWorldPosition(_pw), d = push(S, F, .014 + (c._pad || 0), _pm); if (d < .004) return;
    _fd.subVectors(F, W); _x.copy(_fd).normalize(); _y.copy(_fd).addScaledVector(_pm.normalize(), d).normalize();
    _q2.setFromUnitVectors(_x, _y); h.parent.getWorldQuaternion(_q3); _q2.premultiply(_q1.copy(_q3).invert()).multiply(_q3);
    h.quaternion.premultiply(_q2); h.updateMatrixWorld(true);
  }
}
// آخر الفريم: أي دراع ماشي بالحركة الجاهزة (مش بـIK) ودخل في الجسم بيتزق لبرّه
export function clearIdleArms(c, sides) {
  const S = prep(c); if (!S) return;
  for (const s of sides) {
    const u = B(c, `${s}_UpperArm`), E = B(c, `${s}_Forearm`).getWorldPosition(V()), W = B(c, `${s}_Hand`).getWorldPosition(V());
    const pad = c._pad || 0;
    if (push(S, W, .02 + pad, _o1) < .012 && push(S, _p4.lerpVectors(E, W, .5), .02 + pad, _o1) < .012 && push(S, _p4.copy(B(c, `${s}_Finger2`).getWorldPosition(_p3)), .01 + pad, _o1) < .012) continue;
    const H = u.getWorldPosition(V()), d = W.clone().sub(H).normalize(), pole = E.clone().sub(H); pole.addScaledVector(d, -pole.dot(d)).normalize();
    c.armIK(s, W, pole);
  }
}

/* ---------- المرجيحة: ماسك الحبلين، والجسم بيميل معاها، والرجلين بتتفرد لقدام وتتني لورا ---------- */
export function swingPose(c, ang, rope, dt) {
  if (!c.rb || !c.model || !c.legIK) return;
  const h = .49, b = c.body;
  b.rotation.set(ang, 0, 0); b.position.set(0, -h * Math.cos(ang), -h * Math.sin(ang));
  c.root.updateMatrixWorld(true); dirs(c);
  const ext = clamp(-ang / .45, -.35, 1), sideAx = V().set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)), tq = Q().setFromAxisAngle(sideAx, ang);
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1, H = B(c, `${s}_Thigh`).getWorldPosition(V());
    const off = V().copy(_fw).multiplyScalar(.42 + .24 * Math.max(0, ext) + .1 * Math.min(0, ext)).addScaledVector(UP, -.4 + .24 * Math.max(0, ext) + (s === 'L' ? .015 : 0)).addScaledVector(_lf, sg * .02).applyQuaternion(tq);
    c.legIK(s, H.add(off), V().copy(_fw).multiplyScalar(.5).add(UP).normalize());
    flatFoot(c, s, sg * .08, 1, .15 - ext * .5);
  }
  c.seat = { rope, noLap: 1 }; restHands(c, c.seat, dt);
}
/* ---------- حاجة ماسكها في الإيد ---------- */
const _g1 = V(), _g2 = V(), _g3 = V(), _g4 = V(), _gm = new THREE.Matrix4();
// نقطة المسك (جوه الكف) واتجاهها: X مع الصوابع، Y برّه من بطن الكف، Z بالعرض ناحية السبابة
export function palmFrame(c, side, pos, quat) {
  const h = B(c, `${side}_Hand`), f2 = B(c, `${side}_Finger2`), f1 = B(c, `${side}_Finger1`), f4 = B(c, `${side}_Finger4`); if (!h || !f2 || !f1 || !f4) return false;
  h.updateWorldMatrix(true, true); h.getWorldPosition(_g1); f2.getWorldPosition(_g2);
  _g3.subVectors(_g2, _g1).normalize(); _g4.subVectors(f1.getWorldPosition(_f1), f4.getWorldPosition(_f4)); _g4.addScaledVector(_g3, -_g4.dot(_g3)).normalize();
  const palm = V().crossVectors(_g3, _g4).multiplyScalar(side === 'L' ? 1 : -1);
  if (quat) { _g4.crossVectors(_g3, palm); quat.setFromRotationMatrix(_gm.makeBasis(_g3, palm, _g4)); }
  pos.lerpVectors(_g1, _g2, .85).addScaledVector(palm, .03);
  return true;
}

/* ---------- الإيد على الحيوان وهو بيدلّعه (نسخة 150) ----------
   الكف بيمشي من راس القطة/الكلب لضهره وبيرجع، والجسم بيميل لو بعيد. r: تخانة الفرو فوق العضمة */
const _ph = V(), _pb = V(), _pf = V(), _ps = V();
export function petHand(c, bones, r) {
  if (!c || !c.rb || !c.model || !c.grab || !c.root.visible) return;
  const back = bones.sp1 || bones.chest || bones.hips; if (!bones.head || !back) return;
  bones.head.getWorldPosition(_ph); back.getWorldPosition(_pb);
  const t = (c.t || 0) * 2.2, k = .5 - .5 * Math.cos(t), up = .5 + .5 * Math.sin(t);     // k المشوار، والرجوع الكف مرفوعة سنة
  if (Math.hypot(_ph.x - c.pos.x, _ph.z - c.pos.z) > 1.35) return;
  _ps.lerpVectors(_ph, _pb, k); _ps.y = Math.max(_ps.y, _pb.y + (_ph.y - _pb.y) * (1 - k)) + r + (up < .5 ? .02 * (1 - up * 2) : 0);
  _pf.set(_ps.x - c.pos.x, 0, _ps.z - c.pos.z); const d = _pf.length() || 1; _pf.divideScalar(d);
  const sh = B(c, 'R_UpperArm'); if (!sh) return;
  const far = sh.getWorldPosition(V()).distanceTo(_ps) - .52; if (far > 0) { c.lean('Bip01_Spine1', _pf, Math.min(.5, far * 1.1)); c.root.updateMatrixWorld(true); }
  const l = V().set(Math.cos(c.yaw), 0, -Math.sin(c.yaw));
  c.grab('R', _ps, V().copy(_pf).add(V().set(0, -.25, 0)), V().set(0, -1, 0), V().copy(l).multiplyScalar(-.6).add(V().set(0, -.6, 0)), .22);
  c.lean('Bip01_Head', V().copy(_pf).add(V().set(0, -.3, 0)), .15);
}

/* ---------- المشي من غير تزحلق (نسخة 150) ----------
   الخطوة بتطول على قد السرعة، فالرجل اللي على الأرض بتفضل مكانها بدل ما تتزحلق لقدام */
const _sP = V(), _sF = V(), _sT = V(), _sQ = Q(), _sf = V();
export function stride(c, s) {
  if (!c.legIK || Math.abs(s - 1) < .01) return; const up = s < 1 ? .4 * (1 - s) : 0;
  const pel = B(c, 'Pelvis'); if (!pel) return;
  c.root.updateMatrixWorld(true); pel.getWorldPosition(_sP); _sf.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
  for (const side of ['L', 'R']) {
    const f = B(c, `${side}_Foot`); if (!f) continue;
    f.getWorldPosition(_sF); f.getWorldQuaternion(_sQ);
    const off = (_sF.x - _sP.x) * _sf.x + (_sF.z - _sP.z) * _sf.z;
    c.legIK(side, _sT.copy(_sF).addScaledVector(_sf, off * (s - 1)).setY(_sF.y - Math.max(0, _sF.y - c.root.position.y - .1) * up * 2), _sf);
    f.parent.getWorldQuaternion(_q3).invert(); f.quaternion.copy(_q3.multiply(_sQ)); f.updateMatrixWorld(true);
  }
}
