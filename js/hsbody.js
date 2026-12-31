// 🐾 جسم اللي بيلعب استغماية (نسخة 258): بيوطّي ويتسحّب، بيتلم على نفسه تحت السفرة، بيفتح بإيديه، وبيمسك ويتمسك.
// كله بيتحسب فوق الحركة العادية بعد ما الشخصية تتحدّث، فالقدم بتفضل على الأرض والركب بتتني لوحدها.
import * as THREE from 'three';
import { B, plantFoot, footH, restHands } from './body.js?v=258';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
export const sm = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const _f = V(), _l = V(), _p = V(), _h = V(), _t = V(), A = { L: V(), R: V() }, FQ = { L: Q(), R: Q() }, _q = Q(), SD = ['L', 'R'];
const axes = c => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); _f.set(s, 0, k); _l.set(k, 0, -s); };   // _l: ناحية شمال الشخصية

/* k: 0 واقف، 1 موطّي وبيتسحّب، 2 ملموم على نفسه (تحت السفرة).
   o: { bow: يميل زيادة لقدام (بيبص تحت حاجة), one: رجل قدام ورجل ورا, dt } */
export function lowPose(c, k, o = {}) {
  if (!c || !c.model || !c.rb || !c.legIK || !c.root.visible || k < .01) return;
  const a = sm(Math.min(1, k)), b = sm(Math.max(0, k - 1)), walk = c.mode === 'walk', bow = o.bow || 0; c.root.updateMatrixWorld(true); axes(c);
  const y0 = c.root.position.y, pel = B(c, 'Pelvis').getWorldPosition(_p), hip = pel.y - y0;
  for (const s of SD) { const f = B(c, s + '_Foot'); f.getWorldPosition(A[s]); f.getWorldQuaternion(FQ[s]); }
  // الوسط بينزل ويرجع لورا سنة، والضهر بيميل لقدام، والراس بتفضل باصة قدامها
  const drop = Math.max(0, lerp(a * .42, hip - .13, b)), back = .1 * a + .16 * b; c.body.position.y -= drop; c.body.position.z -= back; c.body.updateMatrixWorld(true);
  const ln = .5 * a + .42 * b + bow; c.lean('Bip01_Spine', _f, ln * .5); c.lean('Bip01_Spine1', _f, ln * .75); c.lean('Bip01_Head', _f, lerp(-.1 * a, .5, b) - bow * .3);
  for (const s of SD) {
    const sg = s === 'L' ? 1 : -1, T = _t.copy(A[s]);
    if (!walk) { const z = b > 0 ? lerp(s === 'L' ? .12 : -.12, .17, b) : (s === 'L' ? .12 : -.12) * a; T.addScaledVector(_f, z).addScaledVector(_l, sg * .045 * a * (1 - b * .4)); T.y = lerp(T.y, y0 + footH(c, s) + (s === 'R' ? .05 * a * (1 - b) : 0), a); }
    c.legIK(s, T.clone(), _h.copy(_f).addScaledVector(UP, .35 + b * 1.4).addScaledVector(_l, sg * (.28 - b * .16)).normalize().clone());
    if (walk) { const f = B(c, s + '_Foot'); f.parent.getWorldQuaternion(_q).invert(); f.quaternion.copy(_q.multiply(FQ[s])); f.updateMatrixWorld(true); } else plantFoot(c, s, sg * .12, s === 'R' ? .35 * a * (1 - b) : 0);
  }
  if (walk || o.arms === false) return;
  if (b < .5) restHands(c, { noLap: 1, crouch: 1 }, o.dt || .016);
  else for (const s of SD) {   // حاضن رجليه
    const sg = s === 'L' ? 1 : -1, K = B(c, 'L_Calf').getWorldPosition(V()).add(B(c, 'R_Calf').getWorldPosition(_h)).multiplyScalar(.5), F = B(c, 'L_Foot').getWorldPosition(V()).add(B(c, 'R_Foot').getWorldPosition(_h)).multiplyScalar(.5);
    const P = K.lerp(F, s === 'L' ? .42 : .55).addScaledVector(_f, .085).addScaledVector(_l, -sg * .03); c.grab(s, P, _l.clone().multiplyScalar(-sg).addScaledVector(UP, -.1), _f.clone().negate(), _l.clone().multiplyScalar(sg).addScaledVector(UP, -.35), .3);
  }
}

// إيد بتمسك نقطة: k من 0 لـ1 (بتروح وترجع بالراحة من مكانها)
export function hold(c, s, P, k, o = {}) {
  if (!c || !c.model || !c.grab || k <= 0) return; axes(c); c.root.updateMatrixWorld(true); const sg = s === 'L' ? 1 : -1, H = B(c, s + '_Hand').getWorldPosition(V()).lerp(P, sm(k));
  const fg = o.fing || V().copy(UP).multiplyScalar(.75).addScaledVector(_f, .55).addScaledVector(_l, -sg * .2), pm = o.palm || _f.clone().addScaledVector(_l, -sg * .15);
  c.grab(s, H, fg, pm, V().copy(_l).multiplyScalar(sg * .55).addScaledVector(UP, -1).addScaledVector(_f, -.25), (o.g ?? .55) * k);
}

// كتف الشخصية أو دراعها من فوق: المكان اللي الإيد بتمسكه
export function armPoint(c, from, out) {
  const L = B(c, 'L_UpperArm'), R = B(c, 'R_UpperArm'); if (!L || !R) return null; const a = L.getWorldPosition(V()), b = R.getWorldPosition(V()); const n = a.distanceToSquared(from) < b.distanceToSquared(from) ? ['L', a] : ['R', b];
  const e = B(c, n[0] + '_Forearm').getWorldPosition(V()); return out.copy(n[1]).lerp(e, .38);
}
export const headY = (c, k) => { const st = c.g === 'f' ? 1.62 : 1.7; return k <= 1 ? lerp(st, st - .56, sm(k)) : lerp(st - .56, .56, sm(k - 1)); };
