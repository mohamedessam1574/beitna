// 👣 تاني يوم: حاجة واحدة صغيرة في البيت العادي مكانتش موجودة امبارح. بتتشاف بس، ومبتغيّرش أي حاجة في البيت، وبتروح لوحدها بعد يوم أو لما حد يمسحها.
import * as THREE from 'three';
import { TRACE } from './nightsay.js?v=264';

const PI = Math.PI, H = PI / 2, FZ = 6;
export const KINDS = ['feet', 'plate', 'tally', 'hand'];
export function trace(ctx, t) {
  const W = ctx.world, g = new THREE.Group(), own = [], keep = m => (own.push(m), m), I = W.items, T = TRACE[t.k]; let fade = 0;
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return keep(new THREE.CanvasTexture(c)); };
  const decal = (map, o) => keep(new THREE.MeshStandardMaterial({ alphaMap: map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide, roughness: 1, ...o }));
  const add = (geo, m) => { const o = new THREE.Mesh(keep(geo), m); o.userData.item = 'ntTr'; o.userData.noBatch = 1; o.receiveShadow = true; g.add(o); return o; };
  let s = t.s | 0 || 7; const R = () => { s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0; return ((s ^ s >>> 14) >>> 0) / 4294967296; };

  if (t.k === 'feet') {   // رجلين مبلولين داخلين من باب البيت، وبيقفوا في نص الطرقة. مفيش خطوة راجعة
    const e = (x, a, b, c, d, r = 0) => { x.beginPath(); x.ellipse(a, b, c, d, r, 0, 7); x.fill(); };
    const tx = cv(64, 128, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; e(x, 31, 98, 14, 17); e(x, 27, 70, 9, 22, .06); e(x, 31, 42, 17, 18, -.15); [[17, 17, 7, 8], [29, 13, 5, 6], [38, 15, 4.5, 5.5], [46, 20, 4, 5], [52, 27, 3.6, 4.4]].forEach(q => e(x, ...q)); }), m = decal(tx, { color: '#1b1a18', roughness: .08, opacity: .5 });
    const free = (x, z) => !W.grid || !W.grid.freeAt || W.grid.freeAt(x, z); let x = -4, n = 0; for (let z = 5.62; z > 2.2 && n < 10; z -= .36) { if (!free(x, z)) break; const L = n % 2 ? 1 : -1, o = add(new THREE.PlaneGeometry(.105, .235), m); o.rotation.set(-H, 0, L * .07); o.scale.x = L; o.position.set(x + L * .085, .073, z); n++; }
    if (n > 1) { const a = g.children[n - 1], b = g.children[n - 2], z = Math.min(a.position.z, b.position.z); a.position.z = b.position.z = z; }   // آخر خطوتين جنب بعض: واقفة
  } else if (t.k === 'plate' && I.table) {   // طبق تاني وشمعة خلصانة وورقة متنية
    const q = I.table, tp = new THREE.Group(); tp.position.set(q.x, .786, q.z); tp.rotation.y = q.ry; g.add(tp); const P = (x, z, o) => { tp.add(o); o.position.x = x; o.position.z = z; return o; }, por = keep(new THREE.MeshStandardMaterial({ color: '#d8cfb8', roughness: .3 })), wax = keep(new THREE.MeshStandardMaterial({ color: '#e6d9b4', roughness: .5 })), ink = keep(new THREE.MeshStandardMaterial({ color: '#17130f', roughness: 1 }));
    const L = a => new THREE.LatheGeometry(a.map(v => new THREE.Vector2(...v)), 28); P(.62, .36, add(L([[0, .004], [.066, .004], [.1, .012], [.132, .02], [.134, .024], [.098, .017], [.064, .01], [0, .01]]), por)).castShadow = true;
    const c = P(.30, .30, add(L([[0, 0], [.05, 0], [.046, .004], [.03, .006], [.024, .012], [.0135, .022], [.0125, .034], [0, .03]]), wax)); c.castShadow = true; P(.30, .30, add(new THREE.CylinderGeometry(.0016, .0016, .014, 6), ink)).position.y = .037;
    const pt = cv(96, 128, (x, w, h) => { x.fillStyle = '#d9c9a0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(40,26,40,.8)'; x.lineWidth = 1.5; for (let y = 24; y < 100; y += 15) { x.beginPath(); for (let u = 84; u > 14 + y % 4 * 8; u -= 4) x.lineTo(u, y + Math.sin(u * 1.3 + y) * 2.4); x.stroke(); } }); pt.colorSpace = THREE.SRGBColorSpace; const n = P(.62, .05, add(new THREE.PlaneGeometry(.13, .175), keep(new THREE.MeshStandardMaterial({ map: pt, roughness: .95, side: THREE.DoubleSide })))); n.rotation.set(-H, 0, .35); n.position.y = .003;
  } else if (t.k === 'tally') {   // خدوش على الحيطة جنب الباب: خط لكل ليلة
    const n = Math.max(1, Math.min(25, t.n || 1)), tx = cv(256, 192, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = i / 5 | 0, k = i % 5, ox = 14 + a % 3 * 80, oy = 12 + (a / 3 | 0) * 88; for (let r = 0; r < 3; r++) { x.globalAlpha = .35 + R() * .6; x.lineWidth = .8 + R() * 1.8; x.beginPath(); const d = (R() - .5) * 4; if (k < 4) { x.moveTo(ox + k * 14 + d, oy + R() * 8); x.lineTo(ox + k * 14 + d + (R() - .5) * 6, oy + 62 + R() * 10); } else { x.moveTo(ox - 9, oy + 52 + d); x.lineTo(ox + 54, oy + 12 + d); } x.stroke(); } } });
    const o = add(new THREE.PlaneGeometry(.52, .39), decal(tx, { color: '#3a2a1e', opacity: .85 })); o.rotation.y = PI; o.position.set(-5.15, 1.18, 0);
  } else {   // كف على باب البيت من جوه
    const tx = cv(128, 160, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.strokeStyle = x.fillStyle = '#fff'; x.lineCap = 'round'; const f = (a, b, c, d, l) => { x.lineWidth = l; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }; x.beginPath(); x.ellipse(64, 108, 27, 29, 0, 0, 7); x.fill(); f(44, 84, 32, 36, 12); f(58, 78, 54, 20, 12); f(73, 78, 77, 20, 12); f(86, 86, 99, 38, 11); f(40, 116, 14, 88, 13); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { x.globalAlpha = .25 + R() * .4; x.beginPath(); x.arc(R() * w, R() * h, .6 + R() * 3, 0, 7); x.fill(); } x.globalCompositeOperation = 'destination-over'; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); });
    const o = add(new THREE.PlaneGeometry(.17, .21), decal(tx, { color: '#14110e', opacity: .62 })); o.rotation.set(0, PI, .12); o.position.set(-5.05, 1.38, 0);
  }
  // الحيطة جنب الباب: ناخد مكانها من البيت نفسه عشان العلامة تبقى لازقة عليها
  if (t.k === 'tally' || t.k === 'hand') { const o = g.children[0], ray = new THREE.Raycaster(new THREE.Vector3(o.position.x, o.position.y, 4.9), new THREE.Vector3(0, 0, 1), 0, 2), L = []; W.root.traverse(m => { if (m.isMesh && m.visible && !m.isInstancedMesh && !m.isSkinnedMesh && m.geometry) L.push(m); }); let h = null; try { h = ray.intersectObjects(L, false)[0]; } catch { } o.position.z = (h ? h.point.z : FZ - .09) - .004; }
  const mats = [...new Set(g.children.map(o => o.material).filter(m => m && m.alphaMap))].map(m => [m, m.opacity]); mats.forEach(([m]) => { m.opacity = 0; }); const iv = setInterval(() => { fade = Math.min(1, fade + .1); mats.forEach(([m, o]) => { m.opacity = o * fade; }); if (fade >= 1) clearInterval(iv); }, 60);
  W.root.add(g); g.traverse(o => { if (o.isMesh) W.pickables.push(o); });
  return { t, g, text: T, stop() { clearInterval(iv); g.removeFromParent(); const S = new Set(); g.traverse(o => S.add(o)); W.pickables = W.pickables.filter(o => !S.has(o)); own.forEach(o => o.dispose()); } };
}
