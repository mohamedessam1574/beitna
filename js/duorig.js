// 🦴 جسمين بحركة واحدة (نسخة 202): الأدوات اللي الحضن ومسك الإيد والسلو والهزار ماشيين عليها.
// كل حركة بتقول الجسم فين والوزن على أنهي رجل والإيد لامسة إيه، وهنا بتتحوّل لعضم: خطوات بجد مش زحلقة، وضهر بيميل من كذا فقرة، وكف على وش الجسم نفسه.
import * as THREE from 'three';
import { B, plantFoot, footH, inBody } from './body.js?v=259';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
export const UP = V(0, 1, 0);
export const clamp = THREE.MathUtils.clamp, S = x => { x = x <= 0 ? 0 : x >= 1 ? 1 : x; return x * x * (3 - 2 * x); };
export const mix = (a, b, k) => a + (b - a) * k;
// منحنى بنقط: [[وقت، قيمة], ...] بتنعيم بينهم
export function curve(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mix(K[i - 1][1], K[i][1], S((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export const angd = a => Math.atan2(Math.sin(a), Math.cos(a));
export const fwd = (c, o = V()) => o.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
export const left = (c, o = V()) => o.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw));
export const at = (c, n, o = V()) => { const b = B(c, n); return b ? b.getWorldPosition(o) : null; };

const _q = Q(), _q2 = Q(), _q3 = Q(), _pq = Q(), _ax = V(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x = V(), _y = V(), _z = V();
// لفّة عضمة حوالين محور في الدنيا (واللي تحتها بيمشي معاها)
export function turn(c, n, axis, ang) {
  if (Math.abs(ang) < 1e-4) return; const b = B(c, n); if (!b) return;
  b.parent.getWorldQuaternion(_pq); _q.setFromAxisAngle(_ax.copy(axis).normalize(), ang); _q2.copy(_pq).invert().multiply(_q).multiply(_pq); b.quaternion.premultiply(_q2); b.updateMatrixWorld(true);
}
// الضهر: f ميل لقدام، s ميل ناحية شماله، w لفّة. بتتوزّع على الفقرات فالضهر بيتقوّس مش بيتكسر
export function spine(c, f, s, w) {
  const L = left(c), F = fwd(c);
  for (const [n, k] of [['Spine', .26], ['Spine1', .36], ['Spine2', .38]]) { turn(c, n, L, f * k); turn(c, n, F, -s * k); turn(c, n, UP, w * k); }
}
// الحوض بيميل مع الوزن والضهر بيعدّل نفسه فوقه
export function hips(c, roll, w = 0) { const F = fwd(c); turn(c, 'Pelvis', F, -roll); turn(c, 'Spine', F, roll * .75); if (w) { turn(c, 'Pelvis', UP, w); turn(c, 'Spine1', UP, -w * .8); } }
export function shrug(c, side, a) { turn(c, side + '_Clavicle', fwd(c), (side === 'L' ? 1 : -1) * a); }

/* الراس: الوش باصص في اتجاه dir وميله roll ناحية شماله. الرقبة بتاخد جزء */
const FW = V(.15, .99, 0).normalize(), TOP = V(.99, -.15, 0).normalize(), LS = V().crossVectors(TOP, FW).normalize();
const _mb = new THREE.Matrix4().makeBasis(FW, TOP, LS), _mbi = _mb.clone().invert();
export function head(c, dir, roll = 0, k = 1) {
  const h = B(c, 'Head'); if (!h || k <= 0) return; c._hdT = c.t;
  _x.copy(dir).normalize(); _y.copy(UP).addScaledVector(_x, -_x.y).normalize(); _y.applyAxisAngle(_x, -roll); _z.crossVectors(_y, _x).normalize();
  _m.makeBasis(_x, _y, _z).multiply(_mbi); const want = Q().setFromRotationMatrix(_m);
  h.getWorldQuaternion(_q3); const d = want.clone().multiply(_q3.invert()); if (d.w < 0) d.set(-d.x, -d.y, -d.z, -d.w);
  const nk = B(c, 'Neck') || h.parent, p = Q().slerp(d, .42 * k); nk.parent.getWorldQuaternion(_pq); nk.quaternion.premultiply(_pq.clone().invert().multiply(p).multiply(_pq)); nk.updateMatrixWorld(true);
  h.getWorldQuaternion(_q3); if (k < 1) want.copy(_q3.clone().slerp(want, k)); h.parent.getWorldQuaternion(_pq).invert(); h.quaternion.copy(_pq.multiply(want)); h.updateMatrixWorld(true);
}
// اتجاه من راس لراس (بعينيهم)
export function look(c, o, dy = 0) { const a = at(c, 'Head'), b = at(o, 'Head'); return a && b ? b.sub(a).add(V(0, dy, 0)).normalize() : fwd(c); }

/* الدراع بيوصل بتدريج w من وضعه الطبيعي */
const ARM = ['Clavicle', 'UpperArm', 'Forearm', 'Hand'];
export function arm(c, s, P, fingers, palm, pole, g, w = 1) {
  if (w <= .002 || !P) return; const q0 = w < 1 ? ARM.map(n => B(c, `${s}_${n}`).quaternion.clone()) : null;
  c.grab(s, P, fingers, palm, pole, g * S(w)); (c._ikd ||= {})[s] = 1;
  if (q0) { ARM.forEach((n, i) => { const b = B(c, `${s}_${n}`); b.quaternion.copy(q0[i].slerp(b.quaternion, w)); }); B(c, `${s}_Clavicle`).updateMatrixWorld(true); }
}

/* ---------- الخطوات ---------- */
// كل قدم مزروعة مكانها على الأرض لحد ما الجسم يبعد عنها، ساعتها بترفع وتخطي. رجل واحدة في المرة.
export class Steps {
  constructor(c) { this.c = c; this.f = null; this.last = null; this.v = V(); this.quiet = 0; }
  init() {
    const c = this.c, f = {}; for (const s of ['L', 'R']) { const p = at(c, s + '_Foot'), t = at(c, s + '_Toe0') || p; if (!p) return false; f[s] = { p: V(p.x, 0, p.z), y: Math.atan2(t.x - p.x, t.z - p.z), k: 1, h: Math.max(0, p.y - footH(c, s) - c.root.position.y) }; }
    this.f = f; return true;
  }
  // st: عرض الوقفة، ahead: أنهي رجل قدام وقد إيه {L,R}
  update(dt, o = {}) {
    const c = this.c; if (!this.f && !this.init()) return; const f = this.f, P = c.root.position, st = o.stance ?? .095, tn = o.toe ?? .16, F = fwd(c), L = left(c);
    if (this.last && dt > 0) this.v.lerp(V((P.x - this.last.x) / dt, 0, (P.z - this.last.z) / dt), Math.min(1, dt * 9)); this.last = { x: P.x, z: P.z };
    const sp = this.v.length(), dur = o.dur || clamp(.42 - sp * .12, .24, .42), want = {};
    for (const s of ['L', 'R']) { const g = s === 'L' ? 1 : -1; want[s] = V(P.x, 0, P.z).addScaledVector(L, g * (st + (o.wide?.[s] || 0))).addScaledVector(F, (o.ahead?.[s] || 0) - .02).addScaledVector(this.v, dur * .8); want[s].y0 = c.yaw + g * tn; }
    const mv = ['L', 'R'].find(s => f[s].k < 1);
    if (!mv) {
      let best = null, bs = 1; const th = o.th ?? .085; this.quiet += dt;
      for (const s of ['L', 'R']) { const w = want[s], q = f[s], d = Math.hypot(w.x - q.p.x, w.z - q.p.z), a = Math.abs(angd(w.y0 - q.y)); let e = Math.max(d / th, a / .42); if (this.quiet > .7 && d > .035) e = Math.max(e, 1.01); if (this.v.dot(L) * (s === 'L' ? 1 : -1) > .03) e *= 1.35; if (e > bs) { bs = e; best = s; } }
      if (o.force && this._fz !== o.force.n) { best = o.force.s; this._fz = o.force.n; }
      if (best) { const q = f[best]; q.k = 0; q.a = q.p.clone(); q.ya = q.y; q.d = dur; q.up = clamp(Math.hypot(want[best].x - q.p.x, want[best].z - q.p.z) * .35, .018, .075); this.quiet = 0; }
    }
    this.sw = 0;
    for (const s of ['L', 'R']) {
      const q = f[s]; let tip = 0, y = 0;
      if (q.h) q.h = Math.max(0, q.h - dt * .5);
      if (q.k < 1) {
        q.k = Math.min(1, q.k + dt / q.d); const u = S(q.k), w = want[s]; q.p.lerpVectors(q.a, V(w.x, 0, w.z), u); q.y = q.ya + angd(w.y0 - q.ya) * u; y = Math.sin(Math.PI * q.k) * q.up; tip = q.k < .5 ? Math.sin(q.k * 2 * Math.PI) * .42 * (q.up / .07) : -Math.sin((q.k - .5) * 2 * Math.PI) * .14; this.sw = (s === 'L' ? -1 : 1) * Math.sin(Math.PI * q.k);
      }
      q.now = { y: y + q.h, tip };
    }
  }
  // بعد ما الحوض والضهر يتظبطوا
  apply() {
    const c = this.c, f = this.f; if (!f) return; const F = fwd(c), L = left(c);
    for (const s of ['L', 'R']) { const q = f[s], g = s === 'L' ? 1 : -1, T = V(q.p.x, c.root.position.y + footH(c, s) + q.now.y, q.p.z); T.addScaledVector(F, -.02 * Math.max(0, q.now.tip)); T.y += .06 * Math.max(0, q.now.tip); c.legIK(s, T, V().copy(F).addScaledVector(L, g * .12).normalize()); plantFoot(c, s, angd(q.y - c.yaw), q.now.tip); }
  }
}

/* ---------- نحط الجسم مكانه ---------- */
// o: {x, z, yaw, drop نزول الحوض, sway وزن ناحية شماله بالمتر, back الحوض لورا}
export function place(c, o) {
  const P = c.root.position; P.x = o.x; P.z = o.z; c.yaw = c.targetYaw = o.yaw; c.root.rotation.y = o.yaw; c.path = []; c._wp && (c._wp.x = P.x, c._wp.z = P.z);
  if (c.nud) c.nud.x = c.nud.z = c.nud.v = 0; if (c._ap) c._ap = null;
  c.body.position.x += o.sway || 0; c.body.position.z -= o.back || 0; c.body.position.y -= o.drop || 0; c.root.updateMatrixWorld(true);
}
// أبعد نقطة قدام الصدر عن محور الجسم (بتتقاس مرة من شكل الشخصية نفسها)
const FR = {};
export function front(c) { const k = c.modelName + '|' + (c._gar || ''); if (FR[k]) return FR[k]; const F = fwd(c), p = c.surface('Spine2', .45, F, V(), 0), q = c.surface('Spine1', .5, F, V(), 0); if (!p || !q) return .13; const r = c.root.position, d = Math.max((p.x - r.x) * F.x + (p.z - r.z) * F.z, (q.x - r.x) * F.x + (q.z - r.z) * F.z); return (FR[k] = clamp(d, .08, .24)); }
// كف مفرود على جسم التاني. dir: من أنهي ناحية، fingers: الصوابع رايحة فين
export function onBody(o, part, s, dir, up = .004) { return o.surface(part, s, dir, V(), up); }
export function faceSet(c, e) { c._fxe = e; c._fxd = 1; }
export function faceOff(c) { if (c._fxd) { c._fxd = 0; c._fxe = null; } }

// ساعد واحد داخل في جسم التاني قد إيه (من الكوع للرسغ)، واتجاه الزقّة في out
const _a = V(), _b = V(), _o = V(), _c = V();
export function armIn(c, s, o, out = _c) { const E = B(c, s + '_Forearm'), W = B(c, s + '_Hand'); if (!E || !W) return 0; E.getWorldPosition(_a); W.getWorldPosition(_b); let m = 0; for (const k of [.12, .4, .65, .88]) { const d = inBody(o, _x.lerpVectors(_a, _b, k), .034, _o); if (d > m) { m = d; out.copy(_o); } } return m; }
