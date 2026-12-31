// 🌳 شجر ونخل بورق حقيقي (نسخة 154): كل نوع شكل واحد بيتكرر، والورق صورة شفافة متعملة بالكود
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
let _M = null;
function mats() {
  if (_M) return _M;
  const r = rng(5), [c, g] = cv(256, 256);
  // غصن مليان ورق
  for (let i = 0; i < 260; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, l = 15 + r() * 19 | 0; g.save(); g.translate(x, y); g.rotate(r() * 6.28); g.fillStyle = `hsl(${80 + r() * 26},${26 + r() * 16}%,${l}%)`; g.beginPath(); g.ellipse(0, 0, 13 + r() * 6, 5 + r() * 2.5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(210,230,160,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke(); g.restore(); }
  const [p, q] = cv(128, 512);
  // سعفة نخل
  q.strokeStyle = '#7c8a45'; q.lineWidth = 6; q.beginPath(); q.moveTo(64, 0); q.lineTo(64, 512); q.stroke();
  for (let y = 24; y < 506; y += 7) { const L = 60 * Math.pow(Math.sin(Math.PI * Math.min(1, (y + 30) / 560)), .6); for (const s of [-1, 1]) { q.strokeStyle = `hsl(${78 + r() * 18},30%,${20 + r() * 14}%)`; q.lineWidth = 4.2; q.beginPath(); q.moveTo(64, y); q.lineTo(64 + s * L, y + 26); q.stroke(); } }
  const S = o => new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide, ...o });
  const leaf = S({ map: tex(c), alphaTest: .45 }), palm = S({ map: tex(p), alphaTest: .4 });
  // الورق بيتهز مع الهوا هزة خفيفة
  const U = { uT: { value: 0 } };
  for (const m of [leaf, palm]) { m.onBeforeCompile = sh => { sh.uniforms.uT = U.uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .3;\n#else\nfloat ph = 0.;\n#endif\nfloat w = max(0., position.y - 1.6) * .012; transformed.x += sin(uT * 1.3 + ph + position.y) * w; transformed.z += cos(uT * 1.1 + ph + position.x * 2.) * w;`); }; m.customProgramCacheKey = () => 'flora' + (m === leaf); }
  return (_M = { leaf, palm, bark: S({ color: '#6d5642', side: THREE.FrontSide }), pbark: S({ color: '#8a7355', side: THREE.FrontSide }), U });
}
const nz = g => { const h = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(h.attributes)) if (!['position', 'normal', 'uv'].includes(k)) h.deleteAttribute(k); return h; };
const limb = (a, b, r0, r1, s = 6) => { const d = V().subVectors(b, a), g = new THREE.CylinderGeometry(r1, r0, d.length(), s, 1, true); g.translate(0, d.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); return nz(g); };
function treeGeo(kind) {
  const r = rng(kind === 'ficus' ? 11 : 23), wood = [], leaves = [];
  const H = kind === 'ficus' ? 2.3 : 2.9, cr = kind === 'ficus' ? 1.55 : 1.9, cy = H + cr * .75, C = V(0, cy, 0);
  wood.push(limb(V(0, 0, 0), V(.05, H * .55, .03), .17, .13, 9), limb(V(.053, H * .53, .032), V(-.03, H, 0), .131, .10, 9));
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(), e = V(Math.cos(a) * cr * .6, cy - .2 + r() * .7, Math.sin(a) * cr * .6); wood.push(limb(V(-.02, H * (.8 + .2 * r()), 0), e, .06, .02, 5)); }
  const n = kind === 'ficus' ? 64 : 58;
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + .5) / n, rr = Math.sqrt(1 - y * y), a = i * 2.39996, k = .62 + .38 * r(), P = V(Math.cos(a) * rr, y * (kind === 'ficus' ? .82 : .72), Math.sin(a) * rr).multiplyScalar(cr * k), s = .95 + r() * .5;
    const g = new THREE.PlaneGeometry(s, s); g.rotateZ(r() * 6.28); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(P.x + (r() - .5) * .8, P.y + .35 + (r() - .5) * .6, P.z + (r() - .5) * .8).normalize())); g.translate(P.x, cy + P.y, P.z);
    // النورمال من نص الشجرة لبرّه: الضل يبان ناعم زي كتلة واحدة
    const p = g.attributes.position, m = g.attributes.normal, v = V(); for (let j = 0; j < 4; j++) { v.fromBufferAttribute(p, j).sub(C); v.y += .5; v.normalize(); m.setXYZ(j, v.x, v.y, v.z); } leaves.push(nz(g));
  }
  return { wood: mergeGeometries(wood), leaf: mergeGeometries(leaves), wm: 'bark', lm: 'leaf' };
}
function palmGeo() {
  const r = rng(7), wood = [], L = [], H = 6.2; let a = V();
  for (let i = 0; i < 9; i++) { const b = V(.012 * i * i * .6, H * (i + 1) / 9, 0); wood.push(limb(a, b, .20 - i * .006, .165 - i * .006, 8)); a = b; }
  for (let i = 0; i < 17; i++) {
    const an = i * 2.39996, up = .9 - (i / 17) * 1.35 + (r() - .5) * .2, len = 2.5 + r() * .5, g = new THREE.PlaneGeometry(.8, len, 2, 6), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const u = p.getY(k) / len + .5, x = p.getX(k), y = Math.sin(up) * u * len - u * u * 1.5, z = Math.cos(up) * u * len * .95; p.setXYZ(k, x, y - Math.abs(x) * .45, z); }
    g.rotateY(an); g.translate(a.x, a.y + .05, a.z); g.computeVertexNormals(); const m = g.attributes.normal; for (let k = 0; k < m.count; k++) if (m.getY(k) < 0) m.setXYZ(k, -m.getX(k), -m.getY(k), -m.getZ(k)); L.push(nz(g));
  }
  for (let i = 0; i < 3; i++) { const g = new THREE.SphereGeometry(.16, 7, 6); g.scale(1, 1.6, 1); g.translate(a.x + Math.cos(i * 2.1) * .26, a.y - .3, Math.sin(i * 2.1) * .26); wood.push(nz(g)); }
  return { wood: mergeGeometries(wood), leaf: mergeGeometries(L), wm: 'pbark', lm: 'palm' };
}
// شجيرة: كتلة ورق واطية من الأرض
function bushGeo() {
  const r = rng(41), wood = [], L = [], C = V(0, .18, 0);
  for (let i = 0; i < 7; i++) { const a = i * .9 + r(); wood.push(limb(V(Math.cos(a) * .05, 0, Math.sin(a) * .05), V(Math.cos(a) * .3, .36 + r() * .1, Math.sin(a) * .26), .016, .007, 4)); }
  for (let i = 0; i < 46; i++) {
    const y = 1 - 1.05 * (i + .5) / 46, rr = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, k = .8 + .22 * r(), P = V(Math.cos(a) * rr * .56 * k, .08 + y * .46 * k, Math.sin(a) * rr * .44 * k), s = .3 + r() * .14, g = new THREE.PlaneGeometry(s, s);
    g.rotateZ(r() * 6.28); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(P.x + (r() - .5) * .3, P.y + .1 + (r() - .5) * .2, P.z + (r() - .5) * .3).normalize())); g.translate(P.x, Math.max(.1, P.y), P.z);
    const p = g.attributes.position, m = g.attributes.normal, v = V(); for (let j = 0; j < 4; j++) { if (p.getY(j) < .015) p.setY(j, .015); v.fromBufferAttribute(p, j).sub(C); v.y += .22; v.normalize(); m.setXYZ(j, v.x, v.y, v.z); } L.push(nz(g));
  }
  return { wood: mergeGeometries(wood), leaf: mergeGeometries(L), wm: 'bark', lm: 'leaf' };
}
// نخلة زينة صغيرة: سعف طالع من القصرية على طول
function palminGeo() {
  const r = rng(9), wood = [], L = [];
  for (let i = 0; i < 5; i++) { const a = i * 1.3, b = V(Math.cos(a) * .05, .3 + i * .05, Math.sin(a) * .05); wood.push(limb(V(Math.cos(a) * .03, 0, Math.sin(a) * .03), b, .018, .012, 6)); }
  for (let i = 0; i < 13; i++) {
    const an = i * 2.39996, up = 1.25 - (i / 13) * .75, len = .85 + r() * .35, g = new THREE.PlaneGeometry(.26, len, 2, 6), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const u = p.getY(k) / len + .5, x = p.getX(k), y = Math.sin(up) * u * len - u * u * .3, z = Math.cos(up) * u * len * .8; p.setXYZ(k, x, y - Math.abs(x) * .4, z); }
    g.rotateY(an); g.translate(0, .3 + (i % 5) * .05, 0); g.computeVertexNormals(); const m = g.attributes.normal; for (let k = 0; k < m.count; k++) if (m.getY(k) < 0) m.setXYZ(k, -m.getX(k), -m.getY(k), -m.getZ(k)); L.push(nz(g));
  }
  return { wood: mergeGeometries(wood), leaf: mergeGeometries(L), wm: 'bark', lm: 'palm' };
}
// شجرة لوحدها (جنينة البيت): قطعتين، وبتتلف مع الريح زي أي حاجة
export function treeObj(kind, s = 1, h = 1) {
  const M = mats(), G = geo(kind), g = new THREE.Group();
  for (const [ge, m] of [[G.wood, M[G.wm]], [G.leaf, M[G.lm]]]) { const o = new THREE.Mesh(ge, m); o.scale.set(s, s * h, s); o.castShadow = o.receiveShadow = true; g.add(o); }
  return g;
}
const _g = {};
const geo = k => _g[k] || (_g[k] = k === 'palm' ? palmGeo() : k === 'bush' ? bushGeo() : k === 'palmin' ? palminGeo() : treeGeo(k));
// list: [{ kind:'ficus'|'oak'|'palm', x, y, z, s, ry }] → مجموعات خفيفة. بترجّع group
export function plantTrees(list, parent, shadow = true) {
  const M = mats(), grp = new THREE.Group(); parent.add(grp);
  for (const k of ['ficus', 'oak', 'palm', 'bush']) {
    const L = list.filter(t => t.kind === k); if (!L.length) continue; const G = geo(k), a = new THREE.InstancedMesh(G.wood, M[G.wm], L.length), b = new THREE.InstancedMesh(G.leaf, M[G.lm], L.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    L.forEach((t, i) => { m.compose(V(t.x, t.y || 0, t.z), q.setFromAxisAngle(V(0, 1, 0), t.ry || 0), V(t.s || 1, (t.s || 1) * (t.h || 1), t.s || 1)); a.setMatrixAt(i, m); b.setMatrixAt(i, m); const v = .86 + ((i * 37) % 10) / 34; b.setColorAt(i, c.setRGB(v, v * 1.02, v * .92)); });
    a.castShadow = b.castShadow = shadow; b.receiveShadow = true; a.computeBoundingSphere(); b.computeBoundingSphere(); grp.add(a, b);
  }
  return grp;
}
export const floraTick = t => { if (_M) _M.U.uT.value = t; };
