// 👁️ اللي برّه الشاشة مبيترسمش (نسخة 220): الناس كانوا بيترسموا طول الوقت حتى وهم في أوضة تانية مش باينة.
// كل شخص حواليه كورة مركزها وسطه (عضمة الحوض نفسها، فبتمشي معاه قاعد أو نايم أو متشال)، ولو الكورة كلها برّه الشاشة بنعدّيه.
// ضله بيترسم عادي لو الشمس شايفاه، عشان الضل ممكن يبان وهو نفسه مش باين.
import * as THREE from 'three';

const R = 1.75, v = new THREE.Vector3(), done = new WeakSet();
function wrap(m) {
  const B = m.skeleton && m.skeleton.bones; if (!B || !B.length) return;
  const hip = B.find(b => /pelvis|hips/i.test(b.name)) || B[0], s = new THREE.Sphere();
  Object.defineProperty(m, 'boundingSphere', { configurable: true, set() { }, get() {
    s.center.copy(v.setFromMatrixPosition(hip.matrixWorld)).applyMatrix4(m.bindMatrixInverse); s.radius = R / (m.matrixWorld.getMaxScaleOnAxis() || 1); return s;
  } });
  m.frustumCulled = true;
}
export function initCull(scene) {
  let t = 0;
  return dt => { if ((t -= dt) > 0) return; t = .5; scene.traverseVisible(o => { if (o.isSkinnedMesh && !done.has(o) && o.bindMode === THREE.AttachedBindMode) { done.add(o); wrap(o); } }); };
}
