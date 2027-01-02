// 👀 مين شايف مين بجد (نسخة 258): بنمد خط من عين اللي بيبص لكل حتة في جسم التاني (راسه، كتافه، إيديه، ركبه، رجليه)،
// والخط بيتقطع لو خبط في حيطة أو باب أو عفش حقيقي. فاللي باين منك بس هو اللي يتشاف.
import * as THREE from 'three';
import { B } from './body.js?v=264';

const V = () => new THREE.Vector3();
export const PARTS = [['Head', .13, 'راسك'], ['Head', .02, 'راسك'], ['L_UpperArm', 0, 'كتفك'], ['R_UpperArm', 0, 'كتفك'], ['Spine1', 0, 'جسمك'], ['Pelvis', 0, 'جسمك'], ['L_Hand', 0, 'إيدك'], ['R_Hand', 0, 'إيدك'], ['L_Calf', 0, 'ركبتك'], ['R_Calf', 0, 'ركبتك'], ['L_Foot', -.02, 'رجلك'], ['R_Foot', -.02, 'رجلك']];

export function initSense(ctx) {
  const { world } = ctx, ray = new THREE.Raycaster(), _e = V(), _d = V(), _p = V(), _c = V(), hits = [];
  let list = [], extra = [];
  const opaque = m => m && !(m.transparent && m.opacity < .7) && m.visible !== false;
  // كل حتة عفش لوحدها وحواليها كورة: الخط بيتحسب على القريب منه بس
  const meshes = o => { const L = []; o.traverse(q => { if (q.isMesh) L.push(q); }); return L; };
  function build(more = []) {
    list = []; extra = more; const box = new THREE.Box3(), seen = new Set();
    const add = (o, live) => { if (!o || seen.has(o)) return; seen.add(o); box.setFromObject(o); if (box.isEmpty()) return; const s = box.getBoundingSphere(new THREE.Sphere()); if (box.max.y < .22 || s.radius > 9) return; list.push({ o, m: meshes(o), s, live, y: box.max.y }); };
    for (const w of world.walls) { if (!w.mesh) continue; const m = new THREE.Mesh(w.open || w.full || w.mesh.geometry, w.mesh.material); m.position.copy(w.mesh.position); m.quaternion.copy(w.mesh.quaternion); m.updateMatrixWorld(true); const s = new THREE.Box3().setFromObject(m).getBoundingSphere(new THREE.Sphere()); list.push({ o: m, m: [m], s, y: 3 }); }
    for (const k in world.movables) add(world.movables[k].obj);
    for (const k in world.items) { const it = world.items[k]; if (it && it.obj && !it.dyn && !k.startsWith('door_')) add(it.obj); }
    for (const o of more) list.push({ o, m: meshes(o), s: new THREE.Sphere(V(), 3), live: 1, y: 2 });
  }
  const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  // الخط من a لـb فاضي؟
  function clear(a, b, gap = .06) {
    _d.subVectors(b, a); const L = _d.length(); if (L < .05) return true; _d.multiplyScalar(1 / L); ray.set(a, _d); ray.far = Math.max(.01, L - gap); ray.near = .02;
    for (const q of list) {
      if (q.live) { q.o.updateWorldMatrix(true, false); q.s.center.setFromMatrixPosition(q.o.matrixWorld); }
      _c.subVectors(q.s.center, a); const t = Math.max(0, Math.min(L, _c.dot(_d))), d2 = _c.lengthSq() - 2 * t * _c.dot(_d) + t * t; if (d2 > q.s.radius * q.s.radius) continue;
      hits.length = 0; for (const o of q.m) ray.intersectObject(o, false, hits);
      for (const h of hits) if (opaque(Array.isArray(h.object.material) ? h.object.material[h.face ? h.face.materialIndex : 0] : h.object.material) && (h.object === q.o && !h.object.parent || shown(h.object))) return false;
    }
    return true;
  }
  const eyeOf = (c, y, out = V()) => out.set(c.pos.x + (c.nud ? c.nud.x : 0), c.root.position.y + (y ?? (c.g === 'f' ? 1.58 : 1.66)), c.pos.z + (c.nud ? c.nud.z : 0));
  // كام حتة من جسم c باينة من النقطة eye. بترجع { n, of, seen: [أسامي] }
  function parts(eye, c, need = 99) {
    const r = { n: 0, seen: [] }; if (!c || !c.model) return r;
    for (const [n, up, nm] of PARTS) { const b = B(c, n); if (!b) continue; _p.setFromMatrixPosition(b.matrixWorld); _p.y += up; if (clear(eye, _p)) { r.n++; if (!r.seen.includes(nm)) r.seen.push(nm); if (r.n >= need) break; } }
    return r;
  }
  // جسم متخيّل في مكان (x,z) موطّي: قد إيه منه باين (للكمبيوتر وهو بيختار مكانه)
  const GH = [[0, .92], [.18, .68], [-.18, .68], [0, .4], [.15, .1], [-.15, .1]];
  function ghost(eye, x, z) { let n = 0; const a = Math.atan2(x - eye.x, z - eye.z), c = Math.cos(a), s = Math.sin(a); for (const [dx, y] of GH) { _p.set(x + dx * c, y, z - dx * s); if (clear(eye, _p)) n++; } return n / GH.length; }
  function sees(from, c, max = 15) { if (!from || !c) return false; const e = eyeOf(from, null, _e); if (Math.hypot(e.x - c.pos.x, e.z - c.pos.z) > max) return false; return parts(e.clone(), c, 1).n > 0; }
  return { build, clear, parts, ghost, sees, eyeOf, get n() { return list.length; } };
}
