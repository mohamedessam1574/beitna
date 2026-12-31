// 👵 حركة الست نعمة: وقفة ميتة من غير نَفَس، راس بتلف لوحدها بالراحة، دراعات سايبة زي الحبل، ورجل بتتجر.
// بيتحسب فوق حركة المشي العادية بعد ما الشخصية تتحدّث، وقبل ما الشعر يتحسب.
import * as THREE from 'three';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), UP = V3(0, 1, 0);
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _a = V3(), _b = V3(), _f = V3(), _r = V3(), _p = V3(), _d = V3(), _c = V3(), _w = V3();
export function turnBone(b, axis, ang) { if (!b || !ang) return; b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_q2); _q.setFromAxisAngle(axis, ang).premultiply(_q2.clone().invert()).multiply(_q2); b.quaternion.premultiply(_q); b.updateMatrixWorld(true); }
export function boneOf(c, n) { const k = c._nb0 && c._nb0.m === c.model ? c._nb0 : (c._nb0 = { m: c.model }); return k[n] !== undefined ? k[n] : (k[n] = c.model.getObjectByName('Bip01_' + n) || null); }
// يوجّه عضمة ناحية اتجاه
function aim(b, ch, dir, k) { if (!b || !ch || k <= 0) return; _a.setFromMatrixPosition(b.matrixWorld); _b.setFromMatrixPosition(ch.matrixWorld).sub(_a).normalize(); _c.crossVectors(_b, dir); const s = _c.length(), a = Math.atan2(s, _b.dot(dir)); if (s < 1e-5) return; turnBone(b, _c.multiplyScalar(1 / s).clone(), a * k); }
const K0 = { tilt: 0, reach: 0, hunch: 0, lean: 0, turn: 0, down: 0, limp: 0, limb: 1, nod: 0 };
// o: tilt ميل الراس، turn لفة الراس لوحدها (لحد 1.9)، down باصة في الأرض، hunch مقوّسة، reach الإيدين لقدام، limp العرج، limb دراعات ميتة، fast
export function pose(c, dt, o = {}) {
  if (!c.model || !c.root.visible) return; const P = c._ps || (c._ps = { ...K0, x: [0, 0], z: [0, 0], vx: [0, 0], vz: [0, 0], lx: 0, lz: 0, sx: 0, sz: 0, tw: 0, twT: 2, twV: 0 });
  for (const q in K0) { const t = o[q] === undefined ? K0[q] : o[q]; if (q === 'turn') { const v = o.turnV || .55, d = t - P[q]; P[q] += clamp(d, -v * dt, v * dt); } else P[q] += (t - P[q]) * Math.min(1, dt * (o.fast ? 9 : 2.2)); }
  c._hdT = c.t; c.root.updateMatrixWorld(true); _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _r.set(-_f.z, 0, _f.x); const B = n => boneOf(c, n), T = turnBone, k1 = c.root.scale.y;
  // العرج: الجسم كله بيقع على رجل واحدة والراس بتتمرجح وراه
  let s = 0; if (P.limp > .02 && c.mode === 'walk') { const L = B('L_Foot'), R = B('R_Foot'); s = _a.setFromMatrixPosition(L.matrixWorld).sub(_b.setFromMatrixPosition(R.matrixWorld)).dot(_f); s = clamp(s / .55, -1, 1); }
  P.sm = (P.sm || 0) + (s - (P.sm || 0)) * Math.min(1, dt * 6); const w = P.limp * (P.sm + .35);
  // لحظة نزول الرجل: الصوت بيطلع معاها بالظبط
  { const v = P.sm - (P.s1 || 0); if (Math.abs(v) > 1e-4) { const g = v > 0 ? 1 : -1; if (P.g && g !== P.g && Math.abs(P.sm) > .16 && c.onStep) c.onStep(P.sm > 0 ? 'L' : 'R'); P.g = g; } P.s1 = P.sm; }
  // نفضة صغيرة كل فين وفين
  P.twT -= dt; if (P.twT <= 0) { P.twT = o.fast ? .5 + Math.random() * .9 : 3.5 + Math.random() * 7; P.twV = (Math.random() < .5 ? -1 : 1) * (.10 + Math.random() * .16); } P.tw += (P.twV - P.tw) * Math.min(1, dt * 26); P.twV *= Math.exp(-dt * 7);
  T(B('Spine'), _f, w * .10 + P.lean * .6); T(B('Spine1'), _f, P.lean * .5); T(B('Spine'), _r, -P.hunch * .16); T(B('Spine1'), _r, -P.hunch * .34); T(B('Spine1'), UP, w * .10); T(B('Spine2') || B('Spine1'), _r, -P.hunch * .22);
  // الراس: اللف بيتوزع على الرقبة والراس، والميل من الرقبة عشان تبان مكسورة
  T(B('Neck'), UP, P.turn * .42); T(B('Head'), UP, P.turn * .58); _d.copy(_f).applyAxisAngle(UP, P.turn); _w.set(-_d.z, 0, _d.x);
  T(B('Neck'), _d, P.tilt * .55 - w * .10); T(B('Head'), _d, P.tilt * .5 + P.tw - w * .07); T(B('Neck'), _w, P.hunch * .30 - P.down * .35); T(B('Head'), _w, P.hunch * .42 - P.down * .65 + P.nod);
  // العين: من غير رمش، ومثبتة عليك حتى لو وشها ناحية تانية
  if (c._fc) { c._fc.blinkT = 9; c._fc.blink = 0; }
  if (o.eye && c.nb && c.nb.on) { c.nb.fwd(_w); _a.setFromMatrixPosition(B('Head').matrixWorld); _b.copy(o.eye).sub(_a); _b.y -= .09 * k1; _b.normalize(); _c.crossVectors(_w, _b); const l = _c.length(), a = Math.atan2(l, _w.dot(_b)); if (l > .01) { _c.multiplyScalar(1 / l); const e = Math.min(a, .62), v = V3().copy(_c); T(B('LEye'), v, e); T(B('REye'), v, e); } }
  if (o.jaw) { P.jaw = (P.jaw || 0) + (o.jaw - (P.jaw || 0)) * Math.min(1, dt * 14); } else if (P.jaw) P.jaw = P.jaw < .01 ? 0 : P.jaw * Math.exp(-dt * 5); if (P.jaw) T(B('MJaw'), _w.set(-_d.z, 0, _d.x), -.62 * P.jaw);
  // دراعات سايبة: بندول بيتأخر عن الجسم
  const p = c.root.position, vx = dt ? (p.x - P.lx) / dt : 0, vz = dt ? (p.z - P.lz) / dt : 0; P.lx = p.x; P.lz = p.z; const ax = clamp((vx - P.sx) / Math.max(dt, .008), -9, 9), az = clamp((vz - P.sz) / Math.max(dt, .008), -9, 9); P.sx += (vx - P.sx) * Math.min(1, dt * 8); P.sz += (vz - P.sz) * Math.min(1, dt * 8);
  const sd = Math.min(dt, .03);
  const dead = P.limb * (1 - P.reach); ['L', 'R'].forEach((q, i) => {
    const sg = i ? 1 : -1; P.vx[i] += (-ax * .5 - P.x[i] * 21 - P.vx[i] * 2.2) * sd; P.vz[i] += (-az * .5 - P.z[i] * 21 - P.vz[i] * 2.2) * sd; P.x[i] = clamp(P.x[i] + P.vx[i] * sd, -.5, .5); P.z[i] = clamp(P.z[i] + P.vz[i] * sd, -.5, .5);
    if (dead > .02) { const v = Math.min(1.4, Math.hypot(P.sx, P.sz)); _d.set(0, -1, 0).addScaledVector(_r, sg * .13 + w * .12).addScaledVector(_f, .10 + P.hunch * .10 - v * .10); _d.x += P.x[i]; _d.z += P.z[i]; _d.normalize(); aim(B(q + '_UpperArm'), B(q + '_Forearm'), _d, dead * .92); _d.set(0, -1, 0).addScaledVector(_f, .16 - v * .10).addScaledVector(_r, sg * .02 + w * .1); _d.x += P.x[i] * 1.5; _d.z += P.z[i] * 1.5; _d.normalize(); aim(B(q + '_Forearm'), B(q + '_Hand'), _d, dead * .9); _d.set(0, -1, 0).addScaledVector(_f, .10).addScaledVector(_r, -sg * .06).normalize(); aim(B(q + '_Hand'), B(q + '_Finger2'), _d, dead * .8); }
    if (P.reach > .03 && c.grab) { const y = (1.02 + P.reach * (.42 + sg * .05 + Math.sin(c.t * 3 + sg) * .02)) * k1; _p.copy(p).setY(p.y + y).addScaledVector(_f, .16 + .50 * P.reach).addScaledVector(_r, sg * .2); c.grab(q, _p, _f.clone().addScaledVector(UP, .25), V3(0, -1, 0).addScaledVector(_f, .2), V3(0, -1, 0).addScaledVector(_r, sg * .7), .18); }
  });
  if (c.nb) c.nb.tick(dt);
}
// للتجارب بره اللعبة
export const studio = c => (dt, o) => pose(c, dt, o);
