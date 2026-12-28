// 🎟️ أدوات مشتركة لأماكن الخروجات الحقيقية (نسخة 157): كاتب أشكال، ناس، حيطان بتختفي من ورا الكاميرا، ولوحات
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rbx } from './car.js?v=236';
import { createCrowd } from './crowd.js?v=236';
import { Grid } from './path.js?v=236';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// cpu: اللوحة تتحفظ في ذاكرة الجهاز نفسه، عشان الآيفون ساعات كان بيرسم اليافطات سودا فاضية (نسخة 197)
export const cv = (w, h, f, cpu) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f && f(c.getContext('2d', cpu ? { willReadFrequently: true } : undefined), w, h); return c; };
export const tex = (c, rx = 0, ry = 0) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const _c = new THREE.Color();
export const place = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'))); return g.translate(x, y, z); };
// لون لكل شكل، وبعدين كله بيتدمج في قطعة واحدة
export const tint = (g, c) => { if (g.index) g = g.toNonIndexed(); _c.set(c); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k); return g; };
export class Kit { // const k = new Kit(); k.box(...); k.mesh(mat)
  constructor() { this.L = []; }
  g(geo, c) { this.L.push(tint(geo, c)); return this; }
  box(w, h, d, x, y, z, c, ry = 0, rx = 0, rz = 0) { return this.g(place(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, rx, ry, rz), c); }
  rb(w, h, d, r, x, y, z, c, ry = 0, rx = 0, rz = 0) { return this.g(rbx(w, h, d, r, x, y + h / 2, z, rx, ry, rz, 2), c); }
  cyl(r0, r1, h, x, y, z, c, s = 16, rx = 0, rz = 0) { return this.g(place(new THREE.CylinderGeometry(r1, r0, h, s), x, y + (rx || rz ? 0 : h / 2), z, rx, 0, rz), c); }
  sph(r, x, y, z, c, sx = 1, sy = 1, sz = 1, s = 14) { return this.g(new THREE.SphereGeometry(r, s, Math.max(6, s * .7 | 0)).scale(sx, sy, sz).translate(x, y, z), c); }
  tube(pts, r, c, s = 6) { const q = pts.map(p => V(...p)); return this.g(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q, false, 'centripetal'), Math.max(6, q.length * 6), r, s), c); }
  geo() { return mergeGeometries(this.L, false); }
  mesh(mat = SOLID(), cast = true, recv = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = cast; m.receiveShadow = recv; m.matrixAutoUpdate = false; m.updateMatrix(); return m; }
}
const _sol = {}; export const SOLID = (o = {}) => { const k = JSON.stringify(o); return _sol[k] || (_sol[k] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, ...o })); };
// حيطة وشها لجوه بس: الكاميرا من برّه بتشوف المكان من خلالها
export function wall(a, b, y0, y1, map, o = {}) { // من a لـ b (x,z)، والوش على يمينك وانت ماشي من a لـ b
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = new THREE.PlaneGeometry(L, y1 - y0); const u = g.attributes.uv; const sx = o.sx || 2, sy = o.sy || 2; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * L / sx, u.getY(i) * (y1 - y0) / sy);
  const m = new THREE.Mesh(g, map.isMaterial ? map : new THREE.MeshStandardMaterial({ map, roughness: .9 })); m.position.set((a[0] + b[0]) / 2, (y0 + y1) / 2, (a[1] + b[1]) / 2); m.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); if (o.flip) m.rotation.y += Math.PI; m.receiveShadow = true; return m;
}
export function floorQ(x0, z0, x1, z1, y, mat, s = 2) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, (p.getX(i) + (x0 + x1) / 2) / s, (p.getZ(i) + (z0 + z1) / 2) / s); const m = new THREE.Mesh(g, mat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; m.userData.floor = true; return m; }
export function sign(txt, { w = 512, h = 128, bg = '#7a0f18', fg = '#ffe9b0', font = 800, size = 62, sub = '', border = '#e8c15a' } = {}) { return cv(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = 7; g.strokeRect(6, 6, w - 12, h - 12); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${font} ${size}px Cairo,sans-serif`; g.fillText(txt, w / 2, h * (sub ? .38 : .52), w - 40); if (sub) { g.font = `700 ${size * .5}px Cairo,sans-serif`; g.fillText(sub, w / 2, h * .74, w - 40); } }, 1); }
export const panel = (c, w, h, x, y, z, ry = 0, glow = 0) => { const t = c.isTexture ? c : tex(c), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow ? new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: glow, roughness: .5 }) : new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); m.position.set(x, y, z); m.rotation.y = ry; return m; };

/* ---------- ناس ماشية في المكان: نفس المكان عند الاتنين لأنه محسوب من ساعة الشبكة ---------- */
// path: [[x, z, وقفة بالثواني, اتجاه الوقفة, حركة الوقفة]...]
export function loopWalk(P, path, speed, t, h = null) {
  if (!P._seg) { let T = 0; P._seg = path.map((a, i) => { const b = path[(i + 1) % path.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = { a, b, w: a[2] || 0, d: L / speed, t: T, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; T += s.w + s.d; return s; }); P._T = T; }
  let u = ((t % P._T) + P._T) % P._T, s = P._seg[P._seg.length - 1]; for (const q of P._seg) if (u >= q.t && u < q.t + q.w + q.d) { s = q; break; } u -= s.t; let yaw, clip;
  if (u < s.w) { P.x = s.a[0]; P.z = s.a[1]; yaw = s.a[3] ?? s.yaw; clip = s.a[4] || 'idle'; P.v = 0; if (s.w - u < .4) { yaw = s.yaw; } } else { const k = (u - s.w) / s.d; P.x = lerp(s.a[0], s.b[0], k); P.z = lerp(s.a[1], s.b[1], k); yaw = s.yaw; clip = 'walk'; P.v = speed; }
  P.wantYaw = yaw; P._clip = clip; if (h) P.y = h(P.x, P.z);
}
export function walkTick(crowd, P, dt) { let d = P.wantYaw - P.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); P.yaw += d * Math.min(1, dt * 7); if (P.clip !== P._clip) crowd.set(P, P._clip); }

/* ---------- المكان نفسه ---------- */
export function makeVenue(ctx, id, { bounds, spawn, max = 24, clips }) {
  const group = new THREE.Group(); group.visible = false; ctx.scene.add(group);
  const grid = new Grid(); grid.blockOutside(...bounds);
  const d = { id, group, grid, items: {}, pickables: [], floors: [], spawn, anims: [], castle: null, crowd: null };
  d.item = (it, objs) => { it.spots = (it.spots || [{}]).map(s => ({ px: s.ax, pz: s.az, py: 0, ry: 0, ...s })); it.ry = it.ry || 0; d.items[it.id] = it; (Array.isArray(objs) ? objs : [objs]).forEach(o => { if (!o) return; it.obj = it.obj || o; o.traverse(m => { if (m.isMesh) { m.userData.item = it.id; d.pickables.push(m); } }); }); return it; };
  // منطقة شفافة تتداس بدل القطعة المدموجة
  d.hit = (w, h, dp, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dp), HIT); m.position.set(x, y + h / 2, z); m.rotation.y = ry; group.add(m); return m; };
  d.floor = m => { d.floors.push(m); group.add(m); return m; };
  const names = ['m_1', 'm_2', 'm_3', 'm_4', 'f_1', 'f_2', 'f_3', 'f_4', 'f_5'];
  d.people = async () => { if (d.crowd) return d.crowd; d.crowd = await createCrowd({ loadGLB: ctx.loadGLB, scene: group, names: ctx.crowdNames || names, clips: clips || ['idle', 'walk', 'sit', 'emote-yes', 'wave', 'laugh', 'consume', 'holding-both'], max, shadow: !ctx.isMobile, faces: true }); return d.crowd; };
  return d;
}
const HIT = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
// القعدة على كرسي معروف مقاسه: ارتفاع الأرض تحته ومساند الدراعات
export const seatSpot = (x, z, floor, top, ry, o = {}) => ({ ax: o.ax ?? x + Math.sin(ry) * .5, az: o.az ?? z + Math.cos(ry) * .5, px: x, pz: z, py: top, ry, floor, edge: o.edge ?? .3, arm: o.arm || null });
export const bone = (c, n) => { if (c._vbM !== c.model) { c._vbM = c.model; c._vb = {}; } return c._vb[n] !== undefined ? c._vb[n] : (c._vb[n] = c.model.getObjectByName('Bip01_' + n) || null); };
export const bpos = (c, n) => bone(c, n).getWorldPosition(V());
export const dirs = c => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); return { f: V(s, 0, k), l: V(k, 0, -s), up: V(0, 1, 0) }; };
export const mouthOf = c => { const { f } = dirs(c), h = bpos(c, 'Head').addScaledVector(f, .115); h.y += .015; return h; };
