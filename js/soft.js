// 🪑 حروف حقيقية للعفش (نسخة 251): مفيش حتة خشب في الدنيا حرفها سكينة. نفس عدد النقط بتاع المكعب بالظبط، بس الحرف مشطوف وناعم
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const C = {}, keep = (k, f) => C[k] || (C[k] = f());
const AX = [['x', 1], ['x', -1], ['y', 1], ['y', -1], ['z', 1], ['z', -1]];
// مكعب حرفه مشطوف: 24 نقطة، وكل نقطة نورمالها من وشها، فالحرف بيبان مدوّر
export function edgeBox(w, h, d, b) {
  const m = Math.min(w, h, d); if (m < .012 || Math.max(w, h, d) > 12) return keep(`p${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
  b = b || Math.min(.012, m * .24);
  return keep(`e${w},${h},${d},${b}`, () => {
    const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2], id = {}, ix = Array.from(g.index.array), key = (sx, sy, sz, a) => `${sx}${sy}${sz}${a}`;
    for (let i = 0; i < 24; i++) {
      const N = [n.getX(i), n.getY(i), n.getZ(i)], a = N.findIndex(v => Math.abs(v) > .5), q = [p.getX(i), p.getY(i), p.getZ(i)], s = q.map(v => v > 0 ? 1 : 0);
      for (let k = 0; k < 3; k++) if (k !== a) q[k] = (s[k] ? 1 : -1) * (H[k] - b);
      p.setXYZ(i, ...q); id[key(...s, a)] = i;
    }
    const tri = (a, c, e, out) => { // الوش لبرّه دايمًا
      const A = new THREE.Vector3().fromBufferAttribute(p, a), B = new THREE.Vector3().fromBufferAttribute(p, c), D = new THREE.Vector3().fromBufferAttribute(p, e); B.sub(A).cross(D.sub(A)).dot(out) > 0 ? ix.push(a, c, e) : ix.push(a, e, c);
    };
    for (let a = 0; a < 3; a++) for (let c = a + 1; c < 3; c++) { // الـ12 حرف
      const o = 3 - a - c; for (const sa of [0, 1]) for (const sc of [0, 1]) {
        const at = (so, ax) => { const s = [0, 0, 0]; s[a] = sa; s[c] = sc; s[o] = so; return id[key(...s, ax)]; }, out = new THREE.Vector3().setComponent(a, sa * 2 - 1).setComponent(c, sc * 2 - 1);
        tri(at(0, a), at(1, a), at(1, c), out); tri(at(0, a), at(1, c), at(0, c), out);
      }
    }
    for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) tri(id[key(x, y, z, 0)], id[key(x, y, z, 1)], id[key(x, y, z, 2)], new THREE.Vector3(x * 2 - 1, y * 2 - 1, z * 2 - 1));
    g.setIndex(ix); g.clearGroups(); return g;
  });
}
// حاجة طرية (مرتبة، مخدة، كرسي منجّد): مدوّرة، و puff بينفخ وشها من النص
export function cushion(w, h, d, r, puff = 0, n = 4) {
  return keep(`c${w},${h},${d},${r},${puff},${n}`, () => {
    r = Math.min(r, h / 2 - .001, w / 2, d / 2); const sx = n * 2 + 2, sz = n * 2 + 2, g = new THREE.BoxGeometry(w, h, d, sx, Math.max(2, n), sz), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const warp = (x, H) => { const u = x / H; return H * Math.sign(u) * Math.pow(Math.abs(u), .62); }; if (Math.abs(v.x) < w / 2 - 1e-5) v.x = warp(v.x, w / 2); if (Math.abs(v.z) < d / 2 - 1e-5) v.z = warp(v.z, d / 2);
      c.set(THREE.MathUtils.clamp(v.x, -w / 2 + r, w / 2 - r), THREE.MathUtils.clamp(v.y, -h / 2 + r, h / 2 - r), THREE.MathUtils.clamp(v.z, -d / 2 + r, d / 2 - r)); v.sub(c); if (v.lengthSq() > 1e-9) v.setLength(r); v.add(c);
      const u = v.x / (w / 2), t = v.z / (d / 2), k = Math.max(0, 1 - u * u) * Math.max(0, 1 - t * t); if (puff) { v.y += Math.sign(v.y) * puff * k * Math.min(1, Math.abs(v.y) / (h / 2)); const pinch = Math.pow(Math.abs(u * t), 3); v.y *= 1 - .45 * pinch; }
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.clearGroups(); g.computeVertexNormals(); weld(g); return g;
  });
}
// النورمال على خط اللحام بين الوشوش بيبقى واحد
function weld(g) { const p = g.attributes.position, n = g.attributes.normal, M = new Map(), k = i => [0, 1, 2].map(a => Math.round(p.array[i * 3 + a] * 2000)).join(); for (let i = 0; i < p.count; i++) { const e = M.get(k(i)) || [0, 0, 0]; e[0] += n.getX(i); e[1] += n.getY(i); e[2] += n.getZ(i); M.set(k(i), e); } for (let i = 0; i < p.count; i++) { const e = M.get(k(i)), l = Math.hypot(...e) || 1; n.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); } }
// رجل خشب مسلوبة: عريضة فوق ورفيعة تحت
export const leg = (t, b, h) => keep(`l${t},${b},${h}`, () => { const g = edgeBox(t, h, t).clone(), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { p.setX(i, p.getX(i) * b / t); p.setZ(i, p.getZ(i) * b / t); } return g; });
// ضلفة ببرواز ووسط غاطس (مطبخ ودولاب): بترجع شكل واحد عرضه w وطوله h وتخنه t، وشّه ناحية z+
export const panel = (w, h, t = .02, f = .055) => keep(`d${w},${h},${t},${f}`, () => {
  const at = (g, x, y, z) => { const c = g.clone(); c.translate(x, y, z); return c; }, a = t * .5;
  return mergeGeometries([at(edgeBox(w - .004, h - .004, a, .001), 0, 0, -t / 2 + a / 2), at(edgeBox(f, h, t, .004), -w / 2 + f / 2, 0, 0), at(edgeBox(f, h, t, .004), w / 2 - f / 2, 0, 0), at(edgeBox(w - f * 2 + .006, f, t, .004), 0, h / 2 - f / 2, 0), at(edgeBox(w - f * 2 + .006, f, t, .004), 0, -h / 2 + f / 2, 0)]);
});
// خزف وحاجات مخروطة: نقط [نص قطر، ارتفاع]
export const turned = (pts, n = 28) => keep('t' + pts.join() + n, () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n));
// بانيو: حلقات مستطيلة مدوّرة من تحت لبرّه لفوق وبعدين جوه. rings: [نص الطول، نص العرض، الارتفاع، نص قطر الركن]
export const shell = (rings, n = 6) => keep('s' + rings.join() + n, () => {
  const P = [], ix = [], N = 4 * (n + 1);
  for (const [a, b, y, r] of rings) for (let q = 0; q < 4; q++) for (let i = 0; i <= n; i++) { const t = (q + i / n) * Math.PI / 2, sx = q === 0 || q === 3 ? 1 : -1, sz = q < 2 ? 1 : -1; P.push(sx * (a - r) + Math.cos(t) * r, y, sz * (b - r) + Math.sin(t) * r); }
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < N; i++) { const a = k * N + i, b = k * N + (i + 1) % N, c = a + N, d = b + N; ix.push(a, c, b, b, c, d); }
  const cap = (k, up) => { const c = P.length / 3; P.push(0, rings[k][2], 0); for (let i = 0; i < N; i++) { const a = k * N + i, b = k * N + (i + 1) % N; up ? ix.push(c, b, a) : ix.push(c, a, b); } }; cap(0, false); cap(rings.length - 1, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
});
// ضلفة شيش: برواز وريش مايلة، قطعة واحدة
export const shutter = (w, h) => keep(`sh${w},${h}`, () => {
  const L = [], put = (g, x, y, z = 0, r = 0) => { const c = g.clone(); if (r) c.rotateX(r); c.translate(x, y, z); L.push(c); }, f = .06, n = Math.round((h - f * 3) / .052);
  for (const s of [-1, 1]) put(edgeBox(f, h, .032, .004), s * (w / 2 - f / 2), 0); for (const y of [-h / 2 + f / 2, 0, h / 2 - f / 2]) put(edgeBox(w - f * 2 + .004, f, .03, .004), 0, y);
  for (let i = 0; i < n; i++) { const y = -h / 2 + f + (i + .5) * (h - f * 2) / n; if (Math.abs(y) > .045) put(new THREE.BoxGeometry(w - f * 2 + .004, .046, .006), 0, y, 0, -.62); }
  return mergeGeometries(L);
});
