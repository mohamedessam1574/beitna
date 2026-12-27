// 🤵👰 شكل الشيلة نفسها (نسخة 200): الولد بيوطّي، إيد تحت ركبها وإيد ورا ضهرها، وهي دراعها حوالين رقبته.
// كل المسافات بتتحسب من وش جسم كل شخصية، فمحدش بيدخل في التاني مهما كان الموديل أو اللبس.
import * as THREE from 'three';
import { B, surface } from './body.js?v=203';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
export const S01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const GAP = .52, BACK = .27, LOW = .42;   // واقف بعيد عنها قد إيه وهو بيوطّي، وناحية ضهرها قد إيه (عشان الدراعين يعدّوا من وراها)
const REC = .45, TL = .18, CV = .13, THIGH = 2.02, SHIN = .5;   // ميل ضهرها لورا، وميلها على صدره (الجسم كله، وكل فقرة)، وفخدها، وساقها وهي متشالة (راديان من الوقفة)

const _pq = Q(), _iq = Q(), _m = new THREE.Matrix4(), _t1 = V(), _t2 = V(), _t3 = V();
// بنلف عضمة بلفة في الدنيا
function rotW(b, q) { if (!b) return; b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_pq); _iq.copy(_pq).invert().multiply(q).multiply(_pq); b.quaternion.premultiply(_iq); b.updateMatrixWorld(true); }
const rotA = (c, n, ax, a) => { if (Math.abs(a) > 1e-4) rotW(B(c, n), Q().setFromAxisAngle(ax, a)); };
const wp = (c, n) => B(c, n).getWorldPosition(V());
const LEGB = ['Thigh', 'Calf', 'Foot'], ARMB = ['UpperArm', 'Forearm', 'Hand'];
const save = (c, s, L) => L.map(n => B(c, `${s}_${n}`).quaternion.clone());
const back = (c, s, L, q, k) => { if (k <= 0) return; L.forEach((n, i) => B(c, `${s}_${n}`).quaternion.slerp(q[i], k)); B(c, `${s}_${L[0]}`).updateMatrixWorld(true); };

/* p: { k: اترفعت قد إيه (0 واقفة، 1 متشالة)، r: إيديه وصلتلها، n: دراعها على رقبته، c: موطّي قد إيه، hs: راسها ناحية يمينه (1) أو شماله (-1)،
   tw: لفة وسطه في الأبواب، x,z,y: مكان وقفتها (أو المكان اللي هتتحط فيه)، flat: مفرودة على السرير، sw: رجليها بتتهز [قدام، جنب]، kick, hit, tired, look, t, lay } */
export function liftPose(a, b, p) {
  if (!a.rb || !a.model || !b.rb || !b.model) return false;
  const k = p.k, hs = p.hs, t = p.t || 0, tired = p.tired || 0;
  /* ---------- الولد: وسطه ورجليه ---------- */
  const f0 = V().set(Math.sin(a.yaw), 0, Math.cos(a.yaw)), l0 = V().set(f0.z, 0, -f0.x);
  const breathe = Math.sin(t * (1.6 + tired * 3.2)) * (.012 + tired * .03);
  // القدمين مكانهم الأصلي من المشية نفسها: الوسط بيلف وبيوطّي وهما ثابتين على الأرض (الفخد متعلق في الضهر في الهيكل ده)
  if (p.off) { const c = Math.cos(a.yaw), s = Math.sin(a.yaw); a.body.position.x += p.off[0] * c - p.off[1] * s; a.body.position.z += p.off[0] * s + p.off[1] * c; }   // ماشي على جنب سنة
  a.root.updateMatrixWorld(true); const feet = ['L', 'R'].map(s => { const f = B(a, `${s}_Foot`); return [s, f, f.getWorldPosition(V()), f.getWorldQuaternion(Q())]; });
  a.body.position.y -= LOW * p.c + tired * .025 * k;
  const hipTw = p.tw * .36, spTw = p.tw * .64; a.body.rotation.y += hipTw; a.root.updateMatrixWorld(true);
  const fH = V().copy(f0).applyAxisAngle(UP, hipTw), axis = V().set(fH.z, 0, -fH.x);   // محور الميل لقدام
  // بيميل لقدام وهو بيوطّي، ولورا سنة وهو شايل عشان يوازن وزنها
  const lean = p.c * .5 + (p.dn || 0) * (p.bend ?? .7) - k * (.09 + tired * .09) * (1 - p.c) * (1 - (p.dn || 0)) + breathe;
  rotA(a, 'Spine', UP, spTw * .34); rotA(a, 'Spine1', UP, spTw * .33); rotA(a, 'Spine2', UP, spTw * .33);
  rotA(a, 'Spine', axis, lean * .4); rotA(a, 'Spine1', axis, lean * .35); rotA(a, 'Spine2', axis, lean * .25);
  legs(p, a, feet, f0, l0);
  a.root.updateMatrixWorld(true);
  /* ---------- اتجاهاتها ---------- */
  const F = V().copy(f0).applyAxisAngle(UP, p.tw), L = V().set(F.z, 0, -F.x), h = V().copy(L).multiplyScalar(-hs);
  const rec = lerp(REC * S01(k), p.recT ?? 1.5, p.flat || 0) + (p.kick ? Math.sin(t * 9) * .02 * p.kick : 0), roll = -.06 * k * (1 - (p.flat || 0));
  const u = V().copy(UP).multiplyScalar(Math.cos(rec)).addScaledVector(h, Math.sin(rec)), n0 = V().copy(UP).multiplyScalar(Math.sin(rec)).addScaledVector(h, -Math.cos(rec));
  const n = V().copy(n0).multiplyScalar(Math.cos(roll)).addScaledVector(F, -Math.sin(roll)), toA = V().copy(L).negate(), hug = S01((k - .35) / .65) * (1 - (p.flat || 0));
  // وزنها نازل على صدره: بتميل عليه مش بعيد عنه
  u.applyAxisAngle(toA, TL * hug); n.applyAxisAngle(toA, TL * hug); const lt = V().crossVectors(u, n);
  // الجسم كله
  b.yaw = b.targetYaw = Math.atan2(-h.x, -h.z); b.root.rotation.y = b.yaw;
  b.body.position.set(0, 0, 0); b.body.quaternion.identity(); b.root.position.set(p.x, p.y || 0, p.z); b.root.updateMatrixWorld(true);
  const pel0 = wp(b, 'Pelvis');
  _m.makeBasis(lt, u, n); const bq = Q().setFromRotationMatrix(_m); b.root.getWorldQuaternion(_pq).invert(); b.body.quaternion.copy(_pq.multiply(bq)); b.root.updateMatrixWorld(true);
  rotA(b, 'Spine1', toA, CV * hug); rotA(b, 'Spine2', toA, CV * hug);
  // قد إيه لقدام: ضهرها وجنبها لازقين في صدره من غير ما يدخلوا
  const o = V().copy(a.root.position); if (a.nud) { o.x += a.nud.x; o.z += a.nud.z; } if (p.off) { o.x += p.off[0]; o.z += p.off[1]; } const dot = v => (v.x - o.x) * F.x + (v.z - o.z) * F.z; let dA = 0, dB = 0; const pel1 = wp(b, 'Pelvis');
  for (const s of ['Spine', 'Spine1', 'Spine2']) for (const e of [.2, .8]) { const q = surface(a, s, e, F, _t1); if (q) dA = Math.max(dA, dot(q)); }
  const mF = V().copy(F).negate(); for (const s of ['Pelvis', 'Spine', 'Spine1', 'Spine2']) for (const e of [.2, .8]) { const q = surface(b, s, e, mF, _t1); if (q) dB = Math.max(dB, dot(pel1) - dot(q)); }
  const near = dA + dB + .006 + (b._skirt || 0) * .5 + (a._skirt || 0) * .5;
  const sp = wp(a, 'Spine'), P1 = V().set(o.x, sp.y + .05 + (p.bob || 0), o.z).addScaledVector(F, near).addScaledVector(h, -.03);
  if (p.lay) P1.lerp(p.lay, p.layK);
  const ek = p.kp ?? S01(k), P = V().lerpVectors(pel0, P1, ek), kF = S01((ek - .3) / .7) - ek; P.addScaledVector(F, k < 1 ? V().subVectors(P1, pel0).dot(F) * kF : 0); P.y += Math.sin(Math.PI * k) * .02;
  _t1.subVectors(P, pel1); _t1.applyQuaternion(b.root.getWorldQuaternion(_pq).invert()); b.body.position.add(_t1); b.root.updateMatrixWorld(true);
  /* ---------- رجليها ---------- */
  const nh = V().copy(h).negate(), sw = p.sw || [0, 0], fl = p.flat || 0, wl = S01(k / .22), dir = an => V().copy(UP).multiplyScalar(-Math.cos(an)).addScaledVector(nh, Math.sin(an));
  const nearS = hs === 1 ? 'L' : 'R', farS = hs === 1 ? 'R' : 'L', thD = {};
  for (const s of ['L', 'R']) {
    const q0 = save(b, s, LEGB), isN = s === nearS, sg = isN ? 1 : -1;
    const H = wp(b, `${s}_Thigh`), K = wp(b, `${s}_Calf`), A = wp(b, `${s}_Foot`), L1 = H.distanceTo(K), L2 = K.distanceTo(A);
    const kq = p.kick ? Math.sin(t * 13 + (isN ? 0 : 2.6)) * p.kick : 0;
    const al = lerp(THIGH * S01(k * 1.05) + sg * .035 * k + kq * .1, 1.56, fl), be = lerp(SHIN * S01(k * 1.1) + sw[0] * k + sg * .07 * k + kq * .5 + (p.kick ? .25 * p.kick : 0), 1.52, fl);
    const td = dir(al).addScaledVector(F, (isN ? -.03 : -.09) * k).normalize(), sd = dir(be).addScaledVector(F, (sw[1] + (isN ? .02 : -.02)) * k).normalize(); thD[s] = td;
    const K2 = V().copy(H).addScaledVector(td, L1), A2 = V().copy(K2).addScaledVector(sd, L2);
    b.legIK(s, A2, V().subVectors(K2, H).addScaledVector(V().subVectors(A2, H).normalize(), -.2 * L1).normalize());
    // القدم مرخية لتحت مش واقفة على أرض
    if (k > .02) rotA(b, `${s}_Foot`, lt, (.55 - .15 * sg * hs) * k * (1 - fl * .3));
    back(b, s, LEGB, q0, 1 - wl);
  }
  /* ---------- الراسين (قبل الدراعات: الكتاف متعلقة في الرقبة في الهيكل ده) ---------- */
  const lay = k * (1 - fl), nod = (p.look || 0);
  const upH = V().crossVectors(h, UP), face = hs * (.12 + .5 * nod) * lay; rotA(b, 'Neck', toA, .2 * lay); rotA(b, 'Head', toA, .2 * lay); const rest = .08 * (1 - nod) * lay; rotA(b, 'Neck', upH, .2 * lay + rest); rotA(b, 'Head', upH, .2 * lay + rest);   // راسها على كتفه
  rotA(b, 'Neck', u, face * .4); rotA(b, 'Head', u, face * .6);   // وبتلف وشها تبص له
  b._hdT = b.t;
  rotA(a, 'Neck', UP, -hs * .36 * nod * k); rotA(a, 'Head', UP, -hs * .5 * nod * k); rotA(a, 'Head', axis, .24 * nod * k - tired * .12); a._hdT = a.t;
  if (p.kiss) p.kiss(a, b, h, F);   // البوسة وهي متشالة (kiss.js): الضهر والراسين، قبل الدراعات عشان الإيدين تلحقهم
  /* ---------- دراعاته ---------- */
  const sB = hs === 1 ? 'R' : 'L', sK = hs === 1 ? 'L' : 'R', r = p.r;
  if (r > .001) {
    // ورا ضهرها: الساعد من تحت والصوابع لافّة على جنبها البعيد
    let q0 = save(a, sB, ARMB);
    const g = S01(k * 1.3), dB1 = V().copy(n).negate().addScaledVector(F, .12).normalize(), PB = surface(b, 'Spine1', .85, dB1, V(), .03 + (b._skirt || 0)), PB0 = surface(b, 'Spine', .6, dB1, V(), .035 + (b._skirt || 0));
    if (PB && PB0) PB.lerp(PB0, 1 - g);
    if (PB) a.grab(sB, PB, V().copy(F).addScaledVector(u, .2).addScaledVector(n, -.12), n, V().copy(UP).multiplyScalar(-.8).addScaledVector(h, .5).addScaledVector(F, -.8).normalize(), .14);
    back(a, sB, ARMB, q0, 1 - r);
    // تحت ركبها: من ورا الفخد لحد الناحية التانية
    q0 = save(a, sK, ARMB);
    const hN = wp(b, `${nearS}_Thigh`), kN = wp(b, `${nearS}_Calf`), hF = wp(b, `${farS}_Thigh`), kF = wp(b, `${farS}_Calf`), at = lerp(.86, .8, g);
    const td = V().subVectors(kN, hN).normalize(), fr = V().crossVectors(td, lt).normalize(), un = V().copy(fr).negate();   // وش الفخد، وتحته
    const P1k = surface(b, `${nearS}_Thigh`, at, un, V(), .015 + (b._skirt || 0)), P2k = surface(b, `${farS}_Thigh`, at, un, V(), .015 + (b._skirt || 0));
    if (P1k && P2k) { const low = Math.max(0, V().subVectors(P1k, P2k).dot(un)); P1k.lerp(P2k, .62 * (1 - .85 * fl)).addScaledVector(un, low * .6).addScaledVector(F, -.07 * fl); a.grab(sK, P1k, V().copy(F).addScaledVector(fr, .22 * g), fr, V().copy(UP).multiplyScalar(-1).addScaledVector(h, -.25).addScaledVector(F, -.6).normalize(), .3); }
    back(a, sK, ARMB, q0, 1 - r);
  }
  /* ---------- دراعاتها ---------- */
  const nk = p.n;
  if (nk > .001) {
    let q0 = save(b, nearS, ARMB); a.root.updateMatrixWorld(true);
    // القريب من فوق كتفه لورا رقبته
    const N = wp(a, 'Neck').addScaledVector(F, -.085).addScaledVector(h, -.035).addScaledVector(UP, -.02);
    b.grab(nearS, N, V().copy(h).negate().addScaledVector(UP, -.25).addScaledVector(F, .1), V().copy(F).addScaledVector(h, -.15), V().copy(h).multiplyScalar(.5).addScaledVector(UP, .9).addScaledVector(F, -.2).normalize(), .3);
    back(b, nearS, ARMB, q0, 1 - nk);
    // البعيد على صدره، وساعة الهزار بيخبط على كتفه
    q0 = save(b, farS, ARMB);
    const dC = V().copy(F).addScaledVector(h, -.3).normalize(), PC = surface(a, 'Spine2', .5, dC, V(), .01) || N, hit = p.hit || 0;
    if (hit > 0) { const w = Math.abs(Math.sin(t * 8.5)); PC.addScaledVector(F, .16 * w * hit).addScaledVector(UP, .12 * w * hit); }
    const wf = nk * S01((k - .4) / .5); if (wf < 1) { const h0 = wp(b, `${farS}_Hand`), a = Math.sin(Math.PI * wf); PC.lerp(h0, 1 - wf).addScaledVector(F, .12 * a).addScaledVector(n, .2 * a); }   // الإيد بتعدّي من فوق جسمها مش من جوّاه
    b.grab(farS, PC, V().copy(h).multiplyScalar(-.9).addScaledVector(UP, .4), V().copy(F).negate().addScaledVector(UP, -hit * .5), V().copy(F).addScaledVector(UP, -.3 + hit * .5).addScaledVector(h, .15).normalize(), .16 + hit * .75);
    back(b, farS, ARMB, q0, 1 - S01(wf * 3.5));
  }
  b.blob.visible = false; if (k > .5) a.blob.scale.setScalar(1.45); else a.blob.scale.setScalar(1);
  return true;
}
// القدم بترجع مكانها، وهو موطّي الركب لبرّه والرجل اللي ورا لورا سنة
function legs(p, a, feet, f, l) {
  a.root.updateMatrixWorld(true);
  for (const [s, ft, A, q] of feet) {
    const sg = s === 'L' ? 1 : -1; A.addScaledVector(l, sg * .07 * p.c).addScaledVector(f, (sg * p.hs > 0 ? .1 : -.1) * p.c);
    a.legIK(s, A, V().copy(f).addScaledVector(l, sg * (.08 + .67 * p.c)).normalize());
    if (p.tw) q.premultiply(Q().setFromAxisAngle(UP, p.tw * .4));
    ft.parent.getWorldQuaternion(_pq).invert(); ft.quaternion.copy(_pq.multiply(q)); ft.updateMatrixWorld(true);
  }
}
