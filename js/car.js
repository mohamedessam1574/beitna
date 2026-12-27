// 🚗 عربيات بشكل حقيقي متعملة بالكود (نسخة 154، طلب محمد): جسم ملفوف بمنحنيات زي الصاج الحقيقي، إزاز شفاف، صالون كامل من جوه،
// أبواب بتتفتح، جنوط، فوانيس وإشارات ونمر مصري. نفس الدالة بتطلع عربيتكم بالتفاصيل كلها، ونسخة خفيفة للزحمة.
// المقاسات بالمتر الحقيقي، وبعدين العربية كلها بتتكبّر CAR_K عشان الشخصيات في اللعبة أطول شوية من الحقيقة.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const CAR_K = 1.12;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = t => { t = clamp(t); return t * t * (3 - 2 * t); };
/* ---------- أدوات الرسم ---------- */
// منحنى ناعم (monotone-ish) من نقط [x, y]
function spl(p) {
  p = p.slice().sort((a, b) => a[0] - b[0]); const n = p.length, m = [];
  for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; m.push((b[1] - a[1]) / ((b[0] - a[0]) || 1)); }
  for (let i = 0; i < n - 1; i++) { const s = (p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]); if (Math.abs(s) < 1e-6) { m[i] = m[i + 1] = 0; } else { const a = m[i] / s, b = m[i + 1] / s; if (a < 0) m[i] = 0; if (b < 0) m[i + 1] = 0; const h = Math.hypot(a, b); if (h > 3) { m[i] = 3 * a / h * s; m[i + 1] = 3 * b / h * s; } } }
  return x => {
    if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1];
    let i = 0; while (x > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return p[i][1] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + p[i + 1][1] * (-2 * t3 + 3 * t2) + m[i + 1] * h * (t3 - t2);
  };
}
// منحنى في الفراغ من نقط، بيتمشى عليه بـ t من 0 لـ 1
function path3(pts) { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'); return t => c.getPoint(clamp(t)); }
// شبكة من دالة (u, v) -> Vector3. flip بيقلب الوش
export function patch(nu, nv, fn, flip = false) {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3), uv = new Float32Array((nu + 1) * (nv + 1) * 2), idx = [];
  for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) { const p = fn(i / nu, j / nv); pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z; uv[k * 2] = i / nu; uv[k * 2 + 1] = j / nv; }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function mirrorX(g) {
  const m = g.clone(); if (!m.index) m.setIndex([...Array(m.attributes.position.count).keys()]);
  const p = m.attributes.position, n = m.attributes.normal, ix = m.index.array;
  for (let i = 0; i < p.count; i++) { p.setX(i, -p.getX(i)); n.setX(i, -n.getX(i)); }
  for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; }
  return m;
}
const pair = g => [g, mirrorX(g)];
// سطح بين أربع منحنيات (Coons): a تحت، b فوق، l شمال، r يمين
function coons(a, b, l, r, bump) {
  const P00 = a(0), P10 = a(1), P01 = b(0), P11 = b(1), o = V();
  return (u, v) => {
    const A = a(u), B = b(u), L = l(v), R = r(v); o.set(0, 0, 0);
    o.addScaledVector(A, 1 - v).addScaledVector(B, v).addScaledVector(L, 1 - u).addScaledVector(R, u);
    o.addScaledVector(P00, -(1 - u) * (1 - v)).addScaledVector(P10, -u * (1 - v)).addScaledVector(P01, -(1 - u) * v).addScaledVector(P11, -u * v);
    if (bump) bump(o, u, v); return o.clone();
  };
}
const place = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')); m.setPosition(x, y, z); return g.applyMatrix4(m); };
const bx = (w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => place(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
// صندوق حوافه مدوّرة شوية
let LOD = 1;   // 1 قريبة، 2 بعيدة
export function rbx(w, h, d, r = .02, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 3) {
  if (LOD === 2) return bx(w, h, d, x, y, z, rx, ry, rz); if (LOD === 1.5) s = 1;
  const g = new THREE.BoxGeometry(w, h, d, s, s, s), p = g.attributes.position, n = g.attributes.normal, a = w / 2 - r, b = h / 2 - r, c = d / 2 - r, v = V(), q = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const sx = [-w / 2, -a, a, w / 2], pick = (val, H, I) => { const t = Math.round((val + H) / (2 * H) * s); return t === 0 ? -H : t === s ? H : t === 1 ? -I : I; };
    if (s === 3) v.set(pick(v.x, w / 2, a), pick(v.y, h / 2, b), pick(v.z, d / 2, c));
    q.set(clamp(v.x, -a, a), clamp(v.y, -b, b), clamp(v.z, -c, c)); v.sub(q); if (v.lengthSq() > 1e-12) v.normalize(); else v.fromBufferAttribute(n, i);
    n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(q); p.setXYZ(i, v.x, v.y, v.z);
  }
  return place(g, x, y, z, rx, ry, rz);
}
const cylG = (r1, r2, h, s, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => place(new THREE.CylinderGeometry(r1, r2, h, s), x, y, z, rx, ry, rz);
// أنبوبة على منحنى بمقطع مستطيل: للإطارات والسيور
function strip(curve, n, w, t, side) {
  return curve.map ? null : (() => {
    const pts = [], T = V(), S = V(), N = V();
    for (let i = 0; i <= n; i++) { const p = curve(i / n), a = curve(Math.max(0, i / n - .01)), b = curve(Math.min(1, i / n + .01)); T.subVectors(b, a).normalize(); S.copy(side(i / n)); S.addScaledVector(T, -S.dot(T)).normalize(); N.crossVectors(T, S).normalize(); pts.push([p, S.clone(), N.clone()]); }
    const C = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]];
    const g = patch(4, n, (u, v) => { const [p, s, k] = pts[Math.round(v * n)], c = C[Math.round(u * 4)]; return V().copy(p).addScaledVector(s, c[0] * w / 2).addScaledVector(k, c[1] * t / 2); });
    const h = g.toNonIndexed(); h.computeVertexNormals(); return h;
  })();
}
export function norm(list) { // توحيد الخواص قبل الدمج
  return list.filter(Boolean).map(g => { const h = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(h.attributes)) if (!['position', 'normal', 'uv'].includes(k)) h.deleteAttribute(k); if (!h.attributes.uv) h.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(h.attributes.position.count * 2), 2)); if (!h.attributes.normal) h.computeVertexNormals(); return h; });
}
export const join = list => mergeGeometries(norm(list), false);

/* ---------- أشكال العربيات ---------- */
const BASE = {
  clr: .19, wr: .315, ww: .205, zf: 1.36, zr: -1.31, arch: .375, jf: 1.80, jr: -1.76,
  belt: [[2.25, .70], [1.9, .775], [1.4, .862], [.95, .925], [.2, .935], [-.6, .955], [-1.3, .985], [-1.76, 1.0], [-2.25, .98]],
  half: [[2.25, .78], [1.8, .862], [1.36, .89], [.5, .895], [-.6, .895], [-1.31, .895], [-1.8, .868], [-2.25, .80]],
  nose: [[.19, 2.08], [.28, 2.19], [.42, 2.245], [.56, 2.235], [.68, 2.19], [.76, 2.10]],
  tail: [[.19, -2.06], [.3, -2.18], [.46, -2.24], [.58, -2.215], [.66, -2.17], [.8, -2.165], [.93, -2.19], [1.0, -2.17]],
  hoodY: .745, deckY: .995,
  rail: [[.795, .932, 1.0], [.755, 1.075, .74], [.70, 1.245, .42], [.648, 1.372, .13], [.622, 1.418, -.16], [.612, 1.425, -.55], [.618, 1.378, -.98], [.665, 1.235, -1.32], [.755, 1.03, -1.70]],
  roofA: .335, roofB: .765, crown: .032,      // فين الرَيل بيبدأ السقف وفين بيخلص (من طول المنحنى)
  doors: [.80, -.23, -1.12], quarter: -1.12, deck: true, plate: true,
};
export const STYLES = {
  sedan: BASE,
  hatch: { ...BASE, jr: -1.62, zr: -1.20, half: [[2.2, .76], [1.8, .845], [1.36, .865], [.5, .87], [-.6, .87], [-1.2, .872], [-1.6, .85], [-2, .77]],
    belt: [[2.25, .71], [1.9, .79], [1.4, .885], [.95, .95], [.2, .965], [-.6, .985], [-1.2, 1.02], [-1.62, 1.04], [-2, 1.02]],
    tail: [[.19, -1.80], [.3, -1.90], [.46, -1.95], [.6, -1.92], [.8, -1.89], [.95, -1.87], [1.04, -1.85]], deckY: 1.035,
    rail: [[.775, .955, 1.02], [.738, 1.10, .76], [.69, 1.275, .43], [.645, 1.405, .13], [.622, 1.462, -.16], [.612, 1.475, -.55], [.618, 1.455, -1.05], [.655, 1.33, -1.45], [.735, 1.09, -1.80]], roofB: .80, doors: [.80, -.22, -1.02], quarter: -1.02, deck: false },
  suv: { ...BASE, clr: .27, wr: .36, ww: .23, arch: .43, jr: -1.72, zr: -1.33, half: [[2.25, .82], [1.8, .905], [1.36, .935], [.5, .94], [-.6, .94], [-1.33, .94], [-1.75, .915], [-2.15, .84]],
    belt: [[2.25, .90], [1.9, .99], [1.4, 1.055], [.95, 1.09], [.2, 1.10], [-.6, 1.115], [-1.3, 1.14], [-1.72, 1.16], [-2.2, 1.15]],
    nose: [[.27, 2.06], [.38, 2.17], [.55, 2.24], [.72, 2.24], [.88, 2.19], [.97, 2.10]], hoodY: .955,
    tail: [[.27, -2.02], [.4, -2.13], [.6, -2.18], [.8, -2.15], [1.0, -2.12], [1.15, -2.08]], deckY: 1.155,
    rail: [[.835, 1.10, 1.0], [.80, 1.235, .76], [.755, 1.40, .45], [.71, 1.545, .16], [.69, 1.62, -.14], [.682, 1.642, -.55], [.688, 1.63, -1.15], [.715, 1.525, -1.62], [.785, 1.22, -2.0]], roofB: .80, doors: [.80, -.24, -1.12], quarter: -1.12, deck: false },
};

STYLES.micro = { clr: .22, wr: .325, ww: .20, zf: 1.36, zr: -1.24, arch: .385, jf: 1.84, jr: -1.98,
  belt: [[2.3, 1.02], [1.84, 1.09], [1.0, 1.10], [-1, 1.11], [-2.3, 1.11]], half: [[2.3, .74], [1.84, .82], [1.2, .85], [-1.5, .85], [-1.98, .83], [-2.3, .78]],
  nose: [[.22, 2.12], [.32, 2.21], [.5, 2.25], [.75, 2.22], [.95, 2.12], [1.05, 2.03]], hoodY: 1.03, tail: [[.22, -2.16], [.35, -2.24], [.6, -2.27], [.9, -2.26], [1.12, -2.25]], deckY: 1.105,
  rail: [[.775, 1.105, 1.94], [.752, 1.36, 1.83], [.73, 1.62, 1.70], [.712, 1.84, 1.55], [.70, 1.95, 1.32], [.695, 1.98, .3], [.695, 1.975, -1.5], [.705, 1.90, -2.02], [.735, 1.52, -2.15], [.775, 1.125, -2.22]],
  roofA: .42, roofB: .80, crown: .05, doors: [1.70, .72, -.42], quarter: -.42, deck: false, plate: true, win3: [-.42, -1.95] };
STYLES.pickup = { ...BASE, clr: .24, wr: .34, arch: .40, zr: -1.42, jr: -1.95, belt: [[2.25, .82], [1.9, .90], [1.4, .97], [.95, 1.01], [-.6, 1.02], [-2.3, 1.02]], nose: [[.24, 2.06], [.36, 2.17], [.5, 2.23], [.68, 2.22], [.8, 2.17], [.88, 2.08]], hoodY: .87,
  tail: [[.24, -2.16], [.4, -2.25], [.7, -2.27], [1.02, -2.26]], deckY: 1.015, rail: [[.80, 1.02, 1.02], [.765, 1.17, .78], [.72, 1.34, .50], [.68, 1.47, .22], [.665, 1.525, -.05], [.662, 1.53, -.25], [.67, 1.49, -.42], [.70, 1.28, -.52], [.755, 1.04, -.60]], doors: [.82, -.20, -.42], quarter: -.42, deck: true, tarp: true };

/* ---------- الصور المشتركة (نمر، فوانيس، كاوتش) ---------- */
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const ctex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const AR = '٠١٢٣٤٥٦٧٨٩', LET = 'ابجدرسصطعفقلمنهوى';
export function plateTex(seed = 1, kind = 'private') {
  const [c, g] = cv(256, 128); let s = (seed * 9301 + 49297) | 0; const r = n => { s = (Math.imul(s, 1103515245) + 12345) | 0; return ((s >>> 8) % n); };
  g.fillStyle = '#f3f4f2'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = kind === 'taxi' ? '#e8812c' : kind === 'truck' ? '#c33a2c' : '#4aa3d8'; g.fillRect(0, 0, 256, 38);
  g.fillStyle = '#10131a'; g.font = '700 27px Arial,sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('EGYPT', 14, 20); g.textAlign = 'right'; g.fillText('مصر', 242, 19);
  g.fillRect(126, 40, 3, 86); g.font = '800 46px Cairo,Arial,sans-serif'; g.textAlign = 'center';
  let n = ''; for (let i = 0; i < 3 + r(2); i++) n += AR[1 + r(9)]; g.fillText(n, 64, 86);
  let l = []; for (let i = 0; i < 3; i++) l.push(LET[r(LET.length)]); g.fillText(l.join(' '), 191, 82);
  g.strokeStyle = '#22262c'; g.lineWidth = 5; g.strokeRect(2, 2, 252, 124);
  return ctex(c);
}
let _lamp = null;
function lampTex() {
  if (_lamp) return _lamp;
  const [c, g] = cv(256, 128), [e, h] = cv(256, 128);
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#4d555c'); gr.addColorStop(.5, '#1c2126'); gr.addColorStop(1, '#6d757c'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  h.fillStyle = '#000'; h.fillRect(0, 0, 256, 128);
  for (const [x, r] of [[86, 40], [168, 34]]) {
    let q = g.createRadialGradient(x - 8, 58, 2, x, 66, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.25, '#c9d6de'); q.addColorStop(.6, '#56626b'); q.addColorStop(.85, '#dfe7ec'); q.addColorStop(1, '#23292e'); g.fillStyle = q; g.beginPath(); g.arc(x, 66, r, 0, 7); g.fill();
    q = h.createRadialGradient(x, 66, 2, x, 66, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.5, '#e9efff'); q.addColorStop(1, '#000'); h.fillStyle = q; h.beginPath(); h.arc(x, 66, r, 0, 7); h.fill();
  }
  g.strokeStyle = '#f7fbff'; g.lineWidth = 9; g.beginPath(); g.moveTo(22, 112); g.lineTo(210, 116); g.lineTo(240, 80); g.stroke();
  h.strokeStyle = '#aebcd6'; h.lineWidth = 9; h.beginPath(); h.moveTo(22, 112); h.lineTo(210, 116); h.lineTo(240, 80); h.stroke();
  return (_lamp = { map: ctex(c), em: ctex(e) });
}
let _tail = null;
function tailTex() {
  if (_tail) return _tail;
  const [c, g] = cv(256, 128), [e, h] = cv(256, 128); g.fillStyle = '#5e0c10'; g.fillRect(0, 0, 256, 128); h.fillStyle = '#000'; h.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 8) for (let x = 0; x < 256; x += 8) { g.fillStyle = (x + y) % 16 ? '#8c1318' : '#a81a1f'; g.fillRect(x, y, 7, 7); }
  g.fillStyle = '#d6d9da'; g.fillRect(150, 70, 92, 40); g.fillStyle = '#c9772c'; g.fillRect(150, 14, 92, 40);
  h.fillStyle = '#fff'; h.fillRect(12, 14, 126, 96); g.strokeStyle = '#ff5a52'; g.lineWidth = 6; g.strokeRect(14, 16, 120, 92);
  return (_tail = { map: ctex(c), em: ctex(e) });
}
/* ---------- العجلة ---------- */
let _wheelC = {};
// جنوط الجراج: 1 نجمة عريضة، 2 عشر شُعب، 3 شبكة، 4 توربين
const _rimC = {};
export function rimGeo(R, W, st = 0) {
  if (!st) return wheelGeo(R, W).rim; const key = R + ',' + W + ',' + st; if (_rimC[key]) return _rimC[key];
  const r = R * .68, h = W / 2, lathe = pts => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 40); g.rotateZ(-Math.PI / 2); return g; };
  const parts = [lathe([[r * .93, -h * .8], [r, -h * .84], [r * 1.01, -h * .7], [r * .9, -h * .4], [r * .88, h * .3], [r * .95, h * .72], [r * 1.01, h * .86], [r * .985, h * .9], [r * .94, h * .78], [r * .9, h * .55]].reverse())];
  const spoke = (a, tw, w0, w1, th = .03, x0 = .5, x1 = .22, r0 = .08, r1 = .94) => { const g = new THREE.BoxGeometry(th, 1, 1, 1, 6, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k) + .5, q = r * (r0 + (r1 - r0) * y), b = tw * y, z = p.getZ(k) * (w0 + (w1 - w0) * y); p.setXYZ(k, p.getX(k) + h * (x0 + x1 * y * y), Math.cos(b) * q - Math.sin(b) * z, Math.sin(b) * q + Math.cos(b) * z); } g.rotateX(a); g.computeVertexNormals(); parts.push(g); };
  const T = Math.PI * 2; if (st === 1) for (let i = 0; i < 5; i++) spoke(i / 5 * T, 0, .13, .075, .036); else if (st === 2) for (let i = 0; i < 10; i++) spoke(i / 10 * T, 0, .03, .024, .026); else if (st === 3) for (let i = 0; i < 12; i++) { spoke(i / 12 * T, .42, .016, .014, .02); spoke(i / 12 * T, -.42, .016, .014, .02, .47); } else for (let i = 0; i < 9; i++) spoke(i / 9 * T, .55, .04, .085, .016, .42, .3);
  parts.push(cylG(r * .2, r * .24, .05, 20, h * .56, 0, 0, 0, 0, -Math.PI / 2)); for (let i = 0; i < 5; i++) parts.push(cylG(.008, .008, .03, 6, h * .56, Math.cos(i * 1.2566 + .3) * r * .16, Math.sin(i * 1.2566 + .3) * r * .16, 0, 0, -Math.PI / 2));
  return (_rimC[key] = join(parts));
}
export function wheelGeo(R, W, lod = 0) {
  const key = R + ',' + W + ',' + lod; if (_wheelC[key]) return _wheelC[key];
  const seg = lod === 2 ? 10 : lod ? 18 : 40, r = R * .68, h = W / 2;
  const lathe = (pts, s = seg) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s); g.rotateZ(-Math.PI / 2); return g; };
  const tire = lathe([[r, -h * .84], [r + .02, -h * .97], [R - .035, -h], [R - .008, -h * .8], [R, -h * .55], [R, 0], [R, h * .55], [R - .008, h * .8], [R - .035, h], [r + .02, h * .97], [r, h * .84]]);
  if (lod === 2) return (_wheelC[key] = { tire: join([lathe([[r * .9, -h * .8], [R, -h * .7], [R, h * .7], [r * .9, h * .8]], 12)]), rim: join([cylG(r * .92, r * .92, .02, 10, h * .55, 0, 0, 0, 0, -Math.PI / 2), cylG(r * .92, r * .92, .02, 10, -h * .55, 0, 0, 0, 0, -Math.PI / 2)]), disc: null });
  const parts = [lathe([[r * .93, -h * .8], [r, -h * .84], [r * 1.01, -h * .7], [r * .9, -h * .4], [r * .88, h * .3], [r * .95, h * .72], [r * 1.01, h * .86], [r * .985, h * .9], [r * .94, h * .78], [r * .9, h * .55]].reverse())];
  // خمس شُعب مزدوجة، والوش لبرّه (+x)
  const n = 5; for (let i = 0; i < n; i++) for (const d of lod ? [0] : [-.13, .13]) {
    const a = i / n * Math.PI * 2 + d, L = r * .88, w = lod ? .075 : .034;
    const g = new THREE.BoxGeometry(.03, L, w, 1, 4, 1), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const y = p.getY(k) / L + .5; p.setZ(k, p.getZ(k) * (1.25 - .45 * y) + (lod ? 0 : -d * r * .32 * (1 - y))); p.setX(k, p.getX(k) + h * (.50 + .22 * y * y)); p.setY(k, r * .1 + y * r * .86); }
    g.rotateX(a); g.computeVertexNormals(); parts.push(g);
  }
  parts.push(cylG(r * .2, r * .24, .05, lod ? 10 : 20, h * .56, 0, 0, 0, 0, -Math.PI / 2));
  if (!lod) for (let i = 0; i < 5; i++) parts.push(cylG(.008, .008, .03, 6, h * .56, Math.cos(i * 1.2566 + .3) * r * .16, Math.sin(i * 1.2566 + .3) * r * .16, 0, 0, -Math.PI / 2));
  const disc = join([cylG(r * .72, r * .72, .02, lod ? 14 : 28, 0, 0, 0, 0, 0, -Math.PI / 2)]);
  return (_wheelC[key] = { tire: join([tire]), rim: join(parts), disc });
}

/* ---------- الجسم كله كأجزاء ---------- */
// بيرجّع قايمة { k: نوع الخامة, g: الشكل, door?: 'fl'|'fr'|'rl'|'rr' }
export function bodyParts(P, lod = 0) {
  const out = [], q = n => Math.max(2, Math.round(lod === 2 ? n * .16 : lod ? n * .32 : n)), add = (k, g, extra) => { if (Array.isArray(g)) g.forEach(x => add(k, x, extra)); else out.push({ k, g, ...extra }); };
  const belt = spl(P.belt), half = spl(P.half), nose = spl(P.nose), tail = spl(P.tail);
  const prof = spl([[0, .895], [.06, .93], [.16, .965], [.34, .985], [.56, .998], [.74, 1.0], [.82, .985], [.92, .972], [1, .948]]);
  const X = (z, y) => half(z) * prof((y - P.clr) / (belt(z) - P.clr));
  const side = (z, y, o = 0) => V(X(z, y) + o, y, z);
  const rail = path3(P.rail);
  // نقطة الريل عند z معينة (بحث)
  const tz = []; for (let i = 0; i <= 200; i++) tz.push(rail(i / 200)); const railAt = z => { let i = 0; while (i < 199 && tz[i + 1].z > z) i++; const a = tz[i], b = tz[i + 1], t = clamp((z - a.z) / ((b.z - a.z) || 1)); return V().lerpVectors(a, b, t); };
  const archB = (z, base) => { let y = base; for (const c of [P.zf, P.zr]) { const d = Math.abs(z - c); if (d < P.arch) y = Math.max(y, P.wr + Math.sqrt(P.arch * P.arch - d * d)); } return y; };
  const G = .0035;  // نص الفاصل بين الألواح
  // لوح جنب من z0 لـ z1 (z0 الأكبر)، بيراعي قوس العجلة
  const sidePanel = (z0, z1, n, o = 0, yTop = 0, yBot = 0) => {
    const zs = []; const N = q(n); for (let i = 0; i <= N; i++) zs.push(lerp(z0, z1, i / N));
    for (const c of [P.zf, P.zr]) for (let a = 0; a <= (lod === 2 ? 4 : lod ? 7 : 20); a++) { const z = c + Math.cos(a / (lod === 2 ? 4 : lod ? 7 : 20) * Math.PI) * P.arch * .9999; if (z < z0 - .004 && z > z1 + .004) zs.push(z); }
    zs.sort((a, b) => b - a); const Z = zs.filter((z, i) => !i || zs[i - 1] - z > .003);
    return patch(Z.length - 1, q(16), (u, v) => { const z = Z[Math.round(u * (Z.length - 1))], b = archB(z, P.clr + yBot), t = belt(z) - yTop; return side(z, lerp(b, t, Math.pow(v, .9)), o); });
  };
  const [d0, d1, d2] = P.doors;
  add('paint', pair(sidePanel(P.jf, d0 + G, 14)));                       // الرفرف
  add('paint', pair(sidePanel(P.quarter - G, P.jr, 10)));                // الربع الوراني
  [['f', d0 - G, d1 + G], ['r', d1 - G, d2 + G]].forEach(([n, a, b]) => { const g = sidePanel(a, b, 10, 0, 0, .075), m = mirrorX(g); add('paint', g, { door: n + 'l' }); add('paint', m, { door: n + 'r' }); });
  add('paint', pair(patch(q(20), 2, (u, v) => side(lerp(P.zf - P.arch - .0, P.zr + P.arch, u), lerp(P.clr, P.clr + .07, v)))));   // عتبة الباب
  // حافة قوس العجلة وجوّاه
  for (const c of [P.zf, P.zr]) {
    const ar = (o, r) => (u, v) => { const a = lerp(-.14, Math.PI + .14, u), z = c + Math.cos(a) * (P.arch - r * v), y = Math.max(P.clr, P.wr + Math.sin(a) * (P.arch - r * v)); return V(X(clamp(z, P.jr - .3, P.jf + .3), Math.max(P.clr + .01, y)) + (v < .5 ? .004 : o), y, z); };
    add('paint', pair(patch(q(26), 1, ar(-.03, .018), true)));
    add('black', pair(patch(q(20), 1, (u, v) => { const a = lerp(-.12, Math.PI + .12, u); return V(lerp(X(c, P.wr + P.arch * .8) - .02, .48, v), Math.max(P.clr, P.wr + Math.sin(a) * (P.arch - .012)), c + Math.cos(a) * (P.arch - .012)); }, true)));
    add('black', pair(patch(1, 1, (u, v) => V(.48, lerp(P.clr, P.wr + P.arch, v), c + lerp(-P.arch, P.arch, u)))));
  }
  /* الوش والضهر: سطح ملفوف. u من -1 لـ 1 */
  const wrap = (zj, zn, yy) => {
    const n = 2 / 3.1, A = X(zj, .45), B = Math.abs(zn(.45) - zj), tb = [0]; let px = 0, pz = B; for (let i = 1; i <= 160; i++) { const a = i / 160 * Math.PI / 2, x = A * Math.pow(Math.sin(a), n), z = B * Math.pow(Math.max(0, Math.cos(a)), n); tb.push(tb[i - 1] + Math.hypot(x - px, z - pz)); px = x; pz = z; }
    const T = tb[160], ang = u => { const s = u * T; let i = 0; while (i < 159 && tb[i + 1] < s) i++; return (i + (s - tb[i]) / (tb[i + 1] - tb[i])) / 160 * Math.PI / 2; };
    return (u, y, o = 0) => { const a = ang(Math.min(1, Math.abs(u))), sg = Math.sign(u) || 1, x = X(zj, clamp(y, P.clr, belt(zj))) * Math.pow(Math.sin(a), n), z = zj + (zn(y) - zj) * Math.pow(Math.max(0, Math.cos(a)), n); const k = Math.sign(zn(.45)); return V(sg * (x + o * Math.sin(a)), y, z + k * o * Math.cos(a)); };
  };
  const FF = wrap(P.jf, nose), FR = wrap(P.jr, tail);
  const yF = u => lerp(P.hoodY, belt(P.jf), Math.pow(Math.abs(u), 5)), yR = u => lerp(P.deckY, belt(P.jr), Math.pow(Math.abs(u), 5));
  const zone = (F, u0, u1, y0, y1, o, nu, nv, flip) => patch(q(nu), q(nv), (a, b) => { const u = lerp(u0, u1, a); return F(u, lerp(typeof y0 === 'function' ? y0(u) : y0, typeof y1 === 'function' ? y1(u) : y1, b), typeof o === 'function' ? o(a, b) : o); }, flip);
  add('paint', zone(FF, -1, 1, P.clr, yF, 0, 46, 20)); add('paint', zone(FR, -1, 1, P.clr, yR, 0, 46, 20, true));
  const S = P.hoodY - .745;  // إزاحة الارتفاع للعربيات العالية
  // الفوانيس: بتضيق ناحية النص
  const hl = s => zone(FF, .56 * s, .985 * s, u => lerp(.615, .60, (Math.abs(u) - .56) / .42) + S, u => lerp(.668, .728, (Math.abs(u) - .56) / .42) + S, (a, b) => .004 + .012 * Math.sin(Math.PI * b), 14, 8, s < 0);
  add('head', hl(1), { lamp: 'hl' }); add('head', hl(-1), { lamp: 'hr' });
  add('chrome', [1, -1].map(s => zone(FF, .555 * s, .99 * s, u => lerp(.605, .588, (Math.abs(u) - .555) / .43) + S, u => lerp(.615, .602, (Math.abs(u) - .555) / .43) + S, .006, 14, 2, s < 0)));
  add('grille', zone(FF, -.5, .5, u => .505 + S + .03 * Math.pow(Math.abs(u) * 2, 2), u => .665 + S - .02 * Math.pow(Math.abs(u) * 2, 3), .004, 16, 6));
  add('chrome', [zone(FF, -.51, .51, u => .663 + S - .02 * Math.pow(Math.abs(u) * 2, 3), u => .679 + S - .02 * Math.pow(Math.abs(u) * 2, 3), .012, 16, 2), rbx(.11, .05, .012, .005, 0, .60 + S, FF(0, .6 + S).z + .012)]);
  add('grille', zone(FF, -.62, .62, P.clr + .045, u => P.clr + .155 + .015 * Math.cos(u * 3), .004, 18, 4));
  add('black', zone(FF, -1, 1, P.clr - .012, P.clr + .035, .006, 30, 2));
  add('fog', [1, -1].map(s => { const p = FF(.70 * s, .335 + S * .7, -.004), k = FF(.74 * s, .335 + S * .7), j = FF(.66 * s, .335 + S * .7), a = Math.atan2(Math.abs(j.z - k.z), Math.abs(k.x - j.x)); return cylG(.04, .04, .016, 18, p.x, p.y, p.z, Math.PI / 2, 0, 0).applyMatrix4(new THREE.Matrix4().makeTranslation(p.x, p.y, p.z).multiply(new THREE.Matrix4().makeRotationY(s * a)).multiply(new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z))); }));
  add('ind', zone(FF, .93, .985, .53 + S, .56 + S, .008, 4, 2), { lamp: 'il' }); add('ind', zone(FF, -.93, -.985, .53 + S, .56 + S, .008, 4, 2, true), { lamp: 'ir' });
  // الفوانيس الورانية
  const T0 = P.deckY - .235, tl = s => zone(FR, .5 * s, .985 * s, u => T0 + .03 * (1 - (Math.abs(u) - .5) / .48), u => T0 + .165 - .02 * (1 - (Math.abs(u) - .5) / .48), (a, b) => .004 + .012 * Math.sin(Math.PI * b), 12, 6, s > 0);
  add('tail', tl(1), { lamp: 'tl' }); add('tail', tl(-1), { lamp: 'tr' });
  add('ind', zone(FR, .80, .975, T0 - .035, T0 - .004, .010, 5, 2, true), { lamp: 'il' }); add('ind', zone(FR, -.80, -.975, T0 - .035, T0 - .004, .010, 5, 2), { lamp: 'ir' });
  add('black', zone(FR, -1, 1, P.clr - .012, P.clr + .12, .006, 30, 3, true));
  add('chrome', [rbx(.62, .018, .02, .006, 0, T0 + .06, FR(0, T0 + .06).z - .006), cylG(.032, .032, .09, 14, .5, P.clr + .02, FR(.6, P.clr + .05).z + .03, Math.PI / 2, 0, 0)]);
  if (!lod) { // تفاصيل الضهر: فواصل الشنطة والاكصدام، عواكس حمرا، وواقي أسود تحت
    const L = T0 - .175; add('black', zone(FR, -.99, .99, L, L + .0065, .0025, 30, 1, true));
    for (const s of [1, -1]) { add('black', zone(FR, .487 * s, .494 * s, L, u => yR(u) - .004, .0022, 1, 10, s > 0)); add('refl', zone(FR, .60 * s, .84 * s, L - .115, L - .085, .006, 6, 1, s > 0)); }
    add('black', zone(FR, -.62, .62, P.clr + .1, u => P.clr + .185 - .05 * Math.pow(Math.abs(u) / .62, 6), .0055, 18, 3, true));
    add('refl', rbx(.24, .016, .012, .004, 0, P.deckY + .012, FR(0, P.deckY).z + .10));
  }
  if (P.plate) { const pz = FF(0, .40 + S * .6).z + .012, rz = FR(0, T0 - .08).z - .012; add('plateF', place(new THREE.PlaneGeometry(.36, .17), 0, .40 + S * .6, pz + .004, 0, 0, 0)); add('plateR', place(new THREE.PlaneGeometry(.36, .17), 0, T0 - .075, rz - .004, 0, Math.PI, 0)); add('black', [bx(.38, .19, .012, 0, .40 + S * .6, pz - .004), bx(.38, .19, .012, 0, T0 - .075, rz + .004)]); }
  // الكبوت
  const zc = P.rail[0][2], bL = s => v => { const z = lerp(P.jf, zc - .02, v); return V(s * X(z, belt(z)), belt(z), z); };
  const front = s => FF(lerp(-1, 1, s), yF(lerp(-1, 1, s))), cowl = u => { const x = lerp(-1, 1, u), w = X(zc - .02, belt(zc - .02)); return V(x * w, belt(zc) + .028 * (1 - x * x), zc - .02 + .10 * (1 - x * x)); };
  add('paint', patch(q(30), q(16), coons(front, cowl, bL(-1), bL(1), (o, u, v) => { const x = Math.abs(u * 2 - 1); o.y += .03 * (1 - x * x) * Math.sin(Math.PI * Math.min(1, v * .9 + .1)) + .012 * Math.exp(-(((x - .58) / .1) ** 2)) * Math.sin(Math.PI * v); })));
  // الإزاز الأمامي: من الكبوت للسقف بين القايمين
  const rA = P.roofA, rB = P.roofB, up = V(0, 1, 0), RL = s => t => { const p = rail(t); return V(s * p.x, p.y, p.z); };
  const wsB = u => { const x = lerp(-1, 1, u), p = rail(.0); return V(x * (p.x - .015), p.y + .012 + .02 * (1 - x * x), p.z - .012 + .085 * (1 - x * x)); };
  const wsT = u => { const x = lerp(-1, 1, u), p = rail(rA); return V(x * (p.x - .03), p.y + .022 * (1 - x * x) + .002, p.z + .035 * (1 - x * x)); };
  const wsS = s => v => { const p = rail(lerp(.0, rA, v)); return V(s * (p.x - .015 - .015 * v), p.y + .012 - .01 * v, p.z - .012 + .012 * v); };
  add('glass', patch(q(18), q(12), coons(wsB, wsT, wsS(-1), wsS(1))), { win: 'front' });
  add('black', patch(q(18), 1, (u, v) => cowl(u).lerp(wsB(u), v)));
  // السقف
  const rfT = u => { const x = lerp(-1, 1, u), p = rail(rB); return V(x * (p.x - .02), p.y + P.crown * .7 * (1 - x * x), p.z - .03 * (1 - x * x)); };
  const rfA = u => wsT(u).add(V(0, .002, 0));
  const rfS = s => v => { const p = rail(lerp(rA, rB, v)); return V(s * (p.x - lerp(.03, .02, v)), p.y + .003, p.z); };
  add('paint', patch(q(18), q(18), coons(rfA, rfT, rfS(-1), rfS(1), (o, u, v) => { const x = u * 2 - 1; o.y += (P.crown + .004) * (1 - x * x) * Math.sin(Math.PI * v); })));
  add('liner', patch(q(8), q(8), (u, v) => { const f = coons(rfA, rfT, rfS(-1), rfS(1), (o, a, b) => { const x = a * 2 - 1; o.y += P.crown * (1 - x * x) * Math.sin(Math.PI * b); })(u, v); f.y -= .03; f.x *= .97; return f; }, true));
  // الإزاز الوراني + الشنطة أو الباب الخامس
  const rE = P.rail.length - 1, last = rail(1), rgB = u => { const x = lerp(-1, 1, u); return V(x * (last.x - .02), last.y + .012 + .015 * (1 - x * x), last.z - .05 * (1 - x * x)); };
  const rgS = s => v => { const p = rail(lerp(rB, 1, v)); return V(s * (p.x - .02), p.y + .003 + .009 * v, p.z); };
  add('glass', patch(q(16), q(10), coons(rfT, rgB, rgS(-1), rgS(1))), { win: 'rear' });
  if (P.deck) {
    const back = u => FR(lerp(-1, 1, u), yR(lerp(-1, 1, u))), dS = s => v => { const z = lerp(last.z, P.jr, v); return V(s * lerp(last.x - .02, X(P.jr, belt(P.jr)), sm(v)), lerp(last.y + .012, belt(P.jr), v), z); };
    add('paint', patch(q(22), q(10), coons(rgB, back, dS(-1), dS(1), (o, u, v) => { const x = Math.abs(u * 2 - 1); o.y += .012 * (1 - x ** 4) * Math.sin(Math.PI * v); })));
    add('paint', pair(patch(q(8), q(4), (u, v) => { const t = lerp(.80, 1, u), p = rail(t), z = p.z, b = side(z, belt(z)); return b.lerp(V(p.x - .02, p.y + .004, p.z), v); })));   // كتف الشنطة
  } else {
    const back = u => FR(lerp(-1, 1, u), yR(lerp(-1, 1, u)));
    add('paint', patch(q(22), 3, (u, v) => rgB(u).lerp(back(u), v)));
    add('paint', patch(q(18), 3, (u, v) => { const p = rfT(u); p.z -= v * .13; p.y += .012 - v * .012; return p; })); add('black', patch(q(18), 2, (u, v) => { const p = rfT(u); p.z -= .13 * (1 - v); p.y += lerp(0, -.02, v); return p; }));
  }
  // القوايم والجناب: من خط الشباك للريل
  const winTop = z => railAt(z), WI = .018;
  const wallPt = (z, v, o = 0) => { const b = side(z, belt(z)), t = winTop(z), p = V().lerpVectors(b, t, v); const k = Math.sin(Math.PI * v) * .016 + o; p.x += k; return p; };
  const railStrip = (t0, t1, w, k, n = 24) => pair(strip(t => rail(lerp(t0, t1, t)), q(n), w, .022, t => V(.55, .85, 0)));
  add('paint', railStrip(0, rA + .02, .055, 0, 12)); add('paint', railStrip(rA, 1, .05, 0));
  const zGlassR = d2 + .10;    // آخر إزاز الباب الوراني
  if (P.win3) { // شباك تالت (ميكروباص)
    const [a, b] = P.win3; add('glass', pair(patch(q(12), q(6), (u, v) => wallPt(lerp(zGlassR - .02, b, u), lerp(.03, .93, v), -.006))));
    for (const z of [zGlassR - .02, (a + b) / 2, b]) add('black', pair(strip(t => wallPt(z, t, .003), q(6), .075, .02, () => V(0, 0, 1))));
    add('paint', pair(patch(3, q(6), (u, v) => wallPt(lerp(b, last.z + .04, u), v, .004)))); add('paint', pair(strip(t => wallPt(lerp(zGlassR, b, t), .97, .002), q(10), .05, .02, () => V(.4, 1, 0))));
  } else add('paint', pair(patch(q(10), q(6), (u, v) => { const z = lerp(zGlassR - .012, last.z + .02, u); return wallPt(z, v, .004); })));   // القايم الوراني
  // إزاز الأبواب + الإطار الأسود
  const zA = Math.min(P.rail[0][2] - .14, d0 - .02), glassP = (za, zb) => patch(q(10), q(8), (u, v) => { const z = lerp(za, zb, u); return wallPt(z, v * .965 + .005, -.012); });
  [['f', zA, d1 + .035], ['r', d1 - .035, zGlassR + .02]].forEach(([n, a, b]) => {
    const g = glassP(a, b); add('glass', g, { door: n + 'l', win: 'side' }); add('glass', mirrorX(g), { door: n + 'r', win: 'side' });
    const fr = join([strip(t => wallPt(lerp(a, b, t), .97, -.004), q(14), .035, .014, () => V(.4, 1, 0)), strip(t => wallPt(lerp(a, b, t), .012, .004), q(10), .022, .012, () => V(0, 1, 0)), strip(t => wallPt(b, t, 0), q(6), .05, .016, () => V(0, 0, 1)), n === 'r' ? strip(t => wallPt(a, t, 0), q(6), .05, .016, () => V(0, 0, 1)) : null].filter(Boolean));
    fr.setIndex([...Array(fr.attributes.position.count).keys()]); add('black', fr, { door: n + 'l' }); add('black', mirrorX(fr), { door: n + 'r' });
  });
  // الأُكَر والمرايات
  const hY = z => belt(z) - .105, hd = (z, n) => { const p = side(z, hY(z), .018), g = rbx(.018, .026, .16, .008, p.x, p.y, p.z), c = rbx(.012, .05, .12, .005, p.x - .022, p.y - .002, p.z); [['l', x => x], ['r', mirrorX]].forEach(([s, f]) => { add('paint', f(g), { door: n + s }); add('black', f(c), { door: n + s }); }); };
  hd(d1 + .14, 'f'); hd(d2 + .17, 'r');
  { const p = side(d0 - .10, belt(d0 - .1)), mz = d0 - .16, cap = rbx(.20, .125, .09, .035, p.x + .13, p.y + .055, mz), arm = bx(.07, .03, .05, p.x + .02, p.y + .015, mz), gl = place(new THREE.PlaneGeometry(.165, .095), p.x + .13, p.y + .055, mz - .046, 0, Math.PI, 0);
    [['l', x => x], ['r', mirrorX]].forEach(([s, f]) => { add('paint', f(cap), { door: 'f' + s }); add('black', f(arm), { door: 'f' + s }); add('mirror', f(gl), { door: 'f' + s, mir: s }); }); }
  // البطن
  add('black', bx(1.5, .03, (P.zf - P.zr) - P.arch * 2 + .3, 0, P.clr + .005, (P.zf + P.zr) / 2)); add('black', bx(1.0, .03, 4.0, 0, P.clr + .012, 0));
  return { list: out, X, belt, side, rail, railAt, wallPt, FF, FR, T0, S, doors: P.doors, zc };
}

/* ---------- الصالون ---------- */
const SEAT = { x: .365, y: .455, z: -.07 };     // نقطة القعدة (سنتر الكرسي) بالمقاس الحقيقي
export const seatOf = P => ({ x: SEAT.x, y: SEAT.y + (P.clr - .19) * 1.15, z: SEAT.z });
function seatGeo(back = true) {
  const L = [];
  // المرتبة: لوح منجّد بجوانب مرفوعة
  L.push(patch(12, 10, (u, v) => { const x = (u - .5) * .52, z = lerp(-.22, .30, v), e = Math.abs(u - .5) * 2, y = .035 * Math.pow(e, 4) - .05 * Math.pow(Math.max(0, v - .82) / .18, 2) - .012 * Math.cos(x * 40) * (1 - e); return V(x, y, z); }, true));
  L.push(rbx(.5, .13, .5, .04, 0, -.085, .04));
  if (back) {
    const t = -.30; const B = (x, y, z) => V(x, y, z).applyAxisAngle(V(1, 0, 0), t);
    L.push(patch(12, 14, (u, v) => { const w = lerp(.50, .43, v), x = (u - .5) * w, e = Math.abs(u - .5) * 2, z = .06 + .05 * Math.pow(e, 4) - .05 * Math.pow(Math.max(0, v - .86) / .14, 2) + .015 * Math.sin(v * 3) - .008 * Math.cos(x * 40) * (1 - e); return B(x, lerp(-.02, .60, v), z).add(V(0, 0, -.25)); }));
    const k = rbx(.47, .62, .10, .045, 0, 0, 0); place(k, 0, .30, 0); place(k, 0, 0, 0, t); place(k, 0, 0, -.25); L.push(k);
    const h = rbx(.27, .17, .10, .045); place(h, 0, .74, .02); place(h, 0, 0, 0, t); place(h, 0, 0, -.25); L.push(h);
    for (const x of [-.06, .06]) { const p = cylG(.006, .006, .12, 8, x, .64, 0); place(p, 0, 0, 0, t); place(p, 0, 0, -.25); L.push(p); }
  }
  return join(L);
}
function interior(P, B, lod = 0) {
  const out = [], add = (k, g) => (Array.isArray(g) ? g : [g]).forEach(x => out.push({ k, g: x })), S = P.clr - .19, st = seatOf(P), q = n => Math.max(2, Math.round(lod ? n * .4 : n));
  // الأرضية والتابلوه
  add('carpet', patch(q(6), q(12), (u, v) => V(lerp(-.78, .78, u), P.clr + .07 + .1 * Math.exp(-(((u - .5) * 14) ** 2)) + .16 * sm((v - .84) / .16) * 0, lerp(1.05, -1.5, v)), false));
  add('plastic', patch(q(4), 2, (u, v) => V(lerp(-.74, .74, u), P.clr + .07 + v * .62, 1.0 - .1 * v)));   // الحاجز القدامي
  const dTop = .835 + S * 1.05, zc = P.rail[0][2];
  const hood = x => .035 * Math.exp(-(((x - st.x) / .17) ** 4));
  add('dash', patch(q(30), q(14), (u, v) => { const x = lerp(-.77, .77, u), e = Math.pow(Math.abs(x) / .77, 4); // سطح التابلوه نازل ناحيتنا
    const cur = [[zc - .02, dTop + .06], [zc - .20, dTop + .055], [zc - .36, dTop + .03 + hood(x)], [zc - .43, dTop - .01 + hood(x)], [zc - .41, dTop - .07], [zc - .37, dTop - .17], [zc - .27, dTop - .27]]; const t = v * (cur.length - 1), i = Math.min(cur.length - 2, Math.floor(t)), f = t - i;
    return V(x, lerp(cur[i][1], cur[i + 1][1], f) - .02 * e, lerp(cur[i][0], cur[i + 1][0], f) + .05 * e); }));
  add('trimA', patch(q(20), 2, (u, v) => { const x = lerp(-.73, .73, u); return V(x, dTop - .075 - v * .03, zc - .418 + .012 * v + .05 * Math.pow(Math.abs(x) / .77, 4)); }));
  // فتحات التكييف
  for (const x of [-.66, -.13, .13, .66]) { add('plastic', rbx(.13, .07, .03, .012, x, dTop - .035, zc - .418)); if (!lod) for (let i = -1; i <= 1; i++) add('trimA', bx(.11, .005, .012, x, dTop - .035 + i * .018, zc - .436, .3)); }
  // الكونسول والفتيس وفرامل الإيد
  add('plastic', rbx(.22, .24, .95, .03, 0, P.clr + .19, .08)); add('plastic', rbx(.23, .36, .20, .03, 0, dTop - .30, zc - .36, -.25)); add('seatM', rbx(.2, .07, .30, .03, 0, P.clr + .345, -.28));
  add('trimA', rbx(.10, .012, .16, .005, 0, P.clr + .312, .20)); add('plastic', cylG(.012, .016, .12, 10, 0, P.clr + .36, .20, .15)); add('plastic', rbx(.045, .06, .055, .02, 0, P.clr + .43, .21, .15)); add('trimA', cylG(.026, .026, .012, 16, 0, P.clr + .315, .05)); add('plastic', cylG(.034, .03, .05, 16, 0, P.clr + .32, -.02));
  add('plastic', rbx(.03, .03, .22, .012, -.075, P.clr + .345, -.02, -.22));
  // الكراسي
  const s0 = seatGeo(true); for (const x of [st.x, -st.x]) add('seat', place(s0.clone(), x, st.y, st.z));
  const rb = P.deck === false ? -.98 : -.90; add('seat', patch(q(14), q(8), (u, v) => V(lerp(-.64, .64, u), st.y - .01 + .02 * Math.cos(u * 18.8) * .4 - .05 * Math.pow(v, 6), lerp(rb - .2, rb + .28, v)), true)); add('seat', rbx(1.28, .16, .5, .04, 0, st.y - .10, rb + .03));
  add('seat', rbx(1.26, .58, .13, .05, 0, st.y + .28, rb - .30, -.30)); for (const x of [-.42, 0, .42]) add('seat', rbx(.24, .14, .09, .04, x, st.y + .63, rb - .42, -.30));
  add('plastic', patch(q(8), 2, (u, v) => V(lerp(-.66, .66, u), st.y + .52 + .02 * v, lerp(rb - .42, rb - .72, v)), true));
  // الدواسات
  if (!lod) for (const [x, w] of [[.47 - .09, .06], [.25, .05]]) add('trimA', rbx(w, .11, .014, .005, x, P.clr + .19, .92, -.6));
  return out;
}
/* ---------- الخامات ---------- */
let _mats = null;
export function carMats() {
  if (_mats) return _mats;
  const S = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .7, metalness: 0, ...o }), L = lampTex(), T = tailTex();
  const [gc, g] = cv(128, 128); g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#2b2f33'; for (let y = 0; y < 128; y += 16) g.fillRect(0, y, 128, 5); for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 4, 128); const gt = ctex(gc);
  const [fc, f] = cv(128, 128); f.fillStyle = '#8a8d92'; f.fillRect(0, 0, 128, 128); for (let i = 0; i < 9000; i++) { const v = 118 + Math.random() * 40 | 0; f.fillStyle = `rgb(${v},${v},${v + 3})`; f.fillRect(Math.random() * 128, Math.random() * 128, 1, 2); } f.fillStyle = 'rgba(30,32,36,.55)'; for (const x of [30, 97]) f.fillRect(x, 0, 1.5, 128); const ft = ctex(fc); ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
  return (_mats = {
    refl: S('#a3141a', { roughness: .18, emissive: '#4a0508', emissiveIntensity: .35, side: THREE.DoubleSide }), black: S('#15171a', { roughness: .62, side: THREE.DoubleSide }), grille: S('#ffffff', { map: gt, roughness: .45, metalness: .4 }), chrome: S('#e6e9ec', { roughness: .12, metalness: 1 }), tire: S('#1b1c1e', { roughness: .92 }), rim: S('#c9ced4', { roughness: .32, metalness: .55 }), disc: S('#6d7176', { roughness: .4, metalness: .9 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#1f2d2c', roughness: .04, metalness: 0, transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.5 }),
    fog: S('#dfe8ee', { roughness: .1, metalness: .3 }), plastic: S('#3a3d42', { envMapIntensity: 1.4, roughness: .75, side: THREE.DoubleSide }), dash: S('#4a4d52', { envMapIntensity: 1.4, roughness: .82, side: THREE.DoubleSide }), trimA: S('#aab0b6', { roughness: .32, metalness: .85, side: THREE.DoubleSide }), carpet: S('#2c2c2e', { envMapIntensity: 1.4, roughness: 1, side: THREE.DoubleSide }), seat: S('#b5a893', { envMapIntensity: 1.5, map: ft, roughness: .95, side: THREE.DoubleSide }), seatM: S('#3a3d42', { roughness: .8 }), liner: S('#cfc8ba', { envMapIntensity: 1.6, roughness: 1, side: THREE.DoubleSide }), card: S('#6d675e', { envMapIntensity: 1.5, roughness: .8, side: THREE.DoubleSide }), belt: S('#17181b', { roughness: .8, side: THREE.DoubleSide }),
    headBase: () => new THREE.MeshPhysicalMaterial({ map: L.map, emissiveMap: L.em, emissive: '#fff6e0', emissiveIntensity: 0, roughness: .08, metalness: .2, clearcoat: 1 }),
    tailBase: () => new THREE.MeshPhysicalMaterial({ map: T.map, emissiveMap: T.em, emissive: '#ff1a12', emissiveIntensity: 0, roughness: .12, clearcoat: 1 }),
    indBase: () => S('#c96a1c', { emissive: '#ff8a1a', emissiveIntensity: 0, roughness: .2 }),
  });
}
// نور خفيف جوه الصالون: الشمس مش بتدخل، بس النور المرتدّ من الشارع بيبان على الفرش
export function cabinGlow(k) { const M = carMats(); for (const n of ['plastic', 'dash', 'carpet', 'seat', 'seatM', 'liner', 'card']) { const m = M[n]; if (!m.userData.cg) { m.userData.cg = 1; m.emissive.copy(m.color); if (m.map) { m.emissiveMap = m.map; m.needsUpdate = true; } } m.emissiveIntensity = k; } }
const paintMat = color => new THREE.MeshPhysicalMaterial({ color, roughness: .3, metalness: .38, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.5, side: THREE.DoubleSide });
const orient = (g, cz = 0) => { // الوش لبرّه دايماً
  const p = g.attributes.position, n = g.attributes.normal; let s = 0; for (let i = 0; i < p.count; i += 3) { const z = p.getZ(i); s += n.getX(i) * p.getX(i) + n.getY(i) * (p.getY(i) - .55) + n.getZ(i) * (z - clamp(z, -1.4, 1.2)); }
  if (s < 0) { const ix = g.index ? g.index.array : null; if (ix) for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
  return g;
};

/* ---------- عربيتكم: بكل التفاصيل ---------- */
export function buildCar({ style = 'sedan', color = '#8f1d22', plate = 7, detail = true } = {}) {
  const P = STYLES[style], B = bodyParts(P, detail ? 0 : 1), M = carMats(), root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.scale.setScalar(CAR_K);
  const paint = paintMat(color), mats = { ...M, paint, mirror: new THREE.MeshStandardMaterial({ color: '#9fb0bc', roughness: .03, metalness: 1 }) };
  const lamps = { hl: M.headBase(), tl: M.tailBase(), il: M.indBase(), ir: M.indBase() }; lamps.hr = detail ? lamps.hl.clone() : lamps.hl; lamps.tr = detail ? lamps.tl.clone() : lamps.tl;   // كل فانوس لوحده عشان لو واحد اتكسر
  const pt = plateTex(plate); mats.plateF = mats.plateR = new THREE.MeshStandardMaterial({ map: pt, roughness: .35 });
  // الأبواب: كل باب مجموعة لوحدها ومفصلتها عند حرفها القدامي
  const doors = {}, [d0, d1, d2] = P.doors;
  for (const [n, z] of [['f', d0], ['r', d1]]) for (const s of ['l', 'r']) { const g = new THREE.Group(), sg = s === 'l' ? 1 : -1, px = sg * (B.X(z, .6) - .05); g.position.set(px, 0, z - .01); body.add(g); doors[n + s] = { g, off: V(px, 0, z - .01), sg, k: 0, to: 0 }; }
  const buckets = new Map(), put = (key, g, mat, parent, extra = {}) => { let b = buckets.get(key); if (!b) buckets.set(key, b = { list: [], mat, parent, extra }); b.list.push(g); };
  for (const x of B.list) {
    const mat = x.lamp ? lamps[x.lamp] : mats[x.k]; let g = x.g; if (['paint', 'glass', 'head', 'tail', 'ind', 'grille'].includes(x.k)) orient(g);
    const D = x.door && doors[x.door]; if (D) { g = g.clone(); g.translate(-D.off.x, -D.off.y, -D.off.z); }
    put((x.door || 'b') + '|' + (x.lamp ? 'L' + (x.lamp[0] === 'i' || detail ? x.lamp : x.lamp[0]) : x.k === 'mirror' ? 'mir' + x.mir : x.k) + (x.win ? '|' + x.win : ''), g, mat, D ? D.g : body, { k: x.k, win: x.win, mir: x.mir });
  }
  // كسوة الأبواب من جوه
  for (const [n, a, b] of [['f', d0 - .01, d1 + .01], ['r', d1 - .01, d2 + .01]]) for (const s of ['l', 'r']) {
    const D = doors[n + s], f = s === 'l' ? g => g : mirrorX, loc = g => { g = f(g).clone(); g.translate(-D.off.x, 0, -D.off.z); return g; };
    const inner = z => B.belt(z) - .005, card = patch(8, 8, (u, v) => { const z = lerp(a, b, u), y = lerp(P.clr + .085, inner(z), v), p = B.side(z, y, -.075 - .02 * Math.exp(-(((v - .55) / .16) ** 2))); return p; });
    put(n + s + '|card', loc(card), M.card, D.g); put(n + s + '|card', loc(patch(8, 1, (u, v) => { const z = lerp(a, b, u); return B.side(z, inner(z), lerp(-.075, -.012, v)); })), M.card, D.g);
    put(n + s + '|card', loc(patch(1, 8, (u, v) => { const y = lerp(P.clr + .085, inner(b), v); return B.side(b, y, lerp(-.085, -.004, u)); })), M.card, D.g); put(n + s + '|card', loc(patch(1, 8, (u, v) => { const y = lerp(P.clr + .085, inner(a), v); return B.side(a, y, lerp(-.085, -.004, u)); })), M.card, D.g);
    const m = (a + b) / 2, ay = inner(m) - .23; put(n + s + '|card', loc(rbx(.075, .055, .42, .02, B.X(m, ay) - .13, ay, m - .04)), M.card, D.g); put(n + s + '|trimA', loc(rbx(.012, .02, .09, .005, B.X(m, ay) - .105, ay + .14, m + .16)), M.trimA, D.g); put(n + s + '|trimA', loc(rbx(.03, .008, .07, .003, B.X(m, ay) - .14, ay + .03, m + .10)), M.trimA, D.g);
    put(n + s + '|black', loc(place(new THREE.CylinderGeometry(.07, .07, .01, 20), B.X(m, P.clr + .2) - .085, P.clr + .23, m + .2, 0, 0, Math.PI / 2)), M.black, D.g);
  }
  if (detail) for (const x of interior(P, B)) put('b|i' + x.k, x.g, M[x.k], body);
  const meshes = {}; buckets.forEach((b, key) => { const m = new THREE.Mesh(join(b.list), b.mat); m.name = key; const op = b.extra.k !== 'glass'; m.castShadow = op && !/\|i|liner|card/.test(key); m.receiveShadow = op; if (!op) m.renderOrder = 5; b.parent.add(m); meshes[key] = m; });
  // العجل
  const W = wheelGeo(P.wr, P.ww), wheels = [];
  for (const [z, st] of [[P.zf, 1], [P.zr, 0]]) for (const s of [1, -1]) { const h = new THREE.Group(), sp = new THREE.Group(); h.position.set(s * (B.X(z, P.wr) - P.ww / 2 - .012), P.wr, z); const flip = new THREE.Group(); flip.rotation.y = s > 0 ? 0 : Math.PI; flip.add(sp); for (const [k, m] of [['tire', M.tire], ['rim', M.rim]]) { const w = new THREE.Mesh(W[k], m); w.castShadow = k === 'tire'; w.receiveShadow = true; sp.add(w); } const d = new THREE.Mesh(W.disc, M.disc); flip.add(d); h.add(flip); body.add(h); wheels.push({ h, sp, st, s, rim: sp.children[1] }); }
  const car = { root, body, P, B, doors, meshes, wheels, lamps, paint, R: P.wr * CAR_K, seat: seatOf(P), K: CAR_K, spin: 0 };
  if (detail) cabin(car, M);
  /* تحريك العربية */
  car.setLights = ({ head = 0, brake = 0, park = 0, left = 0, right = 0, rev = 0 } = {}) => { const B = car.broke | 0, h = head ? 2.6 : park ? .5 : 0, t = brake ? 3.2 : head || park ? .8 : 0; lamps.tl.emissiveIntensity = B & 4 ? 0 : t; lamps.tr.emissiveIntensity = B & 8 ? 0 : t; lamps.hl.emissiveIntensity = B & 1 ? 0 : h; lamps.hr.emissiveIntensity = B & 2 ? 0 : h; lamps.il.emissiveIntensity = left ? 3 : 0; lamps.ir.emissiveIntensity = right ? 3 : 0; };
  car.roll = (dist, steer = 0) => { car.spin += dist / car.R; for (const w of wheels) { w.sp.rotation.x = w.s * car.spin; if (w.st) w.h.rotation.y = steer; } };
  car.door = (id, open) => { doors[id].to = open; };
  car.tick = dt => { for (const d of Object.values(doors)) if (d.k !== d.to) { const v = dt * 1.9; d.k += clamp(d.to - d.k, -v, v); d.g.rotation.y = -d.sg * sm(d.k) * 1.12; } };
  car.doorAt = id => doors[id].k;
  car.setColor = c => paint.color.set(c);
  return car;
}
/* الدركسيون والعدادات والمراية والراديو */
function cabin(car, M) {
  const P = car.P, S = P.clr - .19, st = car.seat, body = car.body, dTop = .835 + S * 1.05, zc = P.rail[0][2];
  const col = new THREE.Group(); col.position.set(st.x, dTop - .055, zc - .60); col.rotation.x = .40; body.add(col);   // عمود الدركسيون مايل
  const wheel = new THREE.Group(); col.add(wheel);
  const R = .182, rim = new THREE.Mesh(new THREE.TorusGeometry(R, .0155, 12, 48), new THREE.MeshStandardMaterial({ color: '#1a1b1e', roughness: .55 })); rim.castShadow = true; wheel.add(rim);
  const pad = new THREE.Mesh(join([rbx(.15, .11, .045, .03, 0, -.005, .015), ...[[0, .10], [Math.PI, .10], [-Math.PI / 2, .115]].map(([a, l]) => { const g = rbx(l, .035, .018, .008, R - l / 2 - .004, 0, .012); return place(g, 0, -.012, 0, 0, 0, a); })]), M.plastic); wheel.add(pad);
  const badge = new THREE.Mesh(new THREE.TorusGeometry(.017, .0035, 8, 20), M.chrome); badge.position.z = -.008; wheel.add(badge); pad.scale.z = -1;
  const colm = new THREE.Mesh(join([cylG(.035, .045, .22, 16, 0, 0, .12, Math.PI / 2), rbx(.10, .09, .10, .03, 0, -.01, .10)]), M.plastic); col.add(colm);
  const stalkL = new THREE.Mesh(rbx(.13, .016, .016, .006, .11, .01, .075, 0, 0, .12), M.plastic), stalkR = new THREE.Mesh(rbx(.13, .016, .016, .006, -.11, .01, .075, 0, 0, -.12), M.plastic); col.add(stalkL, stalkR);
  // العدادات
  const [gc, g] = cv(512, 200), gt = ctex(gc), gm = new THREE.Mesh(new THREE.PlaneGeometry(.30, .117), new THREE.MeshBasicMaterial({ map: gt, toneMapped: false })); gm.position.set(st.x, dTop + .012, zc - .395); gm.rotation.set(-.35, Math.PI, 0, 'YXZ'); body.add(gm);
  // الشاشة
  const [sc, s] = cv(512, 300), stx = ctex(sc), scr = new THREE.Mesh(new THREE.PlaneGeometry(.235, .138), new THREE.MeshBasicMaterial({ map: stx, toneMapped: false })), bez = new THREE.Mesh(rbx(.255, .158, .02, .01), M.plastic);
  const scg = new THREE.Group(); scg.position.set(0, dTop + .03, zc - .435); scg.rotation.set(-.12, Math.PI, 0, 'YXZ'); scr.position.z = .0115; scg.add(bez, scr); body.add(scg);
  // المراية الوسطانية
  const mg = new THREE.Group(), p = car.B.rail(P.roofA); mg.position.set(0, p.y - .075, p.z + .06); mg.rotation.set(.10, Math.PI + .16, 0, 'YXZ'); const mback = new THREE.Mesh(rbx(.245, .066, .025, .012), M.plastic), mface = new THREE.Mesh(new THREE.PlaneGeometry(.23, .053), new THREE.MeshBasicMaterial({ color: '#8fa3b0', toneMapped: false })); mface.position.z = .0135; mg.add(mback, mface); const marm = new THREE.Mesh(cylG(.007, .007, .09, 8, 0, .06, -.02, .4), M.plastic); mg.add(marm); body.add(mg);
  // الشماسات
  for (const sg of [1, -1]) { const v = new THREE.Mesh(rbx(.36, .012, .13, .005, sg * .32, p.y - .005, p.z - .045, -.12), M.liner); body.add(v); }
  Object.assign(car, { steerW: wheel, col, wheelR: R, gauge: { c: gc, g, t: gt, key: '' }, screen: { c: sc, g: s, t: stx, key: '' }, mirror: mface, mirrorG: mg, stalkL });
}

/* ---------- عربيات الزحمة: شكل واحد لكل نوع بيترسم مرة واحدة لكل العربيات اللي منه (Instancing) ---------- */
// الخواص: color لون الخامة، aM = (دهان؟، معدن، خشونة، رقم اللمبة)، aW = (مركز العجلة y، z، عجلة؟)
const PAL = { paint: ['#ffffff', 1, .45, .32], black: ['#17191c', 0, 0, .6], grille: ['#16181b', 0, .3, .45], chrome: ['#cfd4d8', 0, 1, .18], tire: ['#1b1c1e', 0, 0, .9], rim: ['#aeb4ba', 0, .9, .32], head: ['#dfe6ec', 0, .3, .12, 1], tail: ['#8c1318', 0, .1, .2, 2], indl: ['#c9772c', 0, .1, .2, 3], indr: ['#c9772c', 0, .1, .2, 4], fog: ['#cfd8de', 0, .3, .15], plate: ['#e9ecec', 0, 0, .4], plateB: ['#4aa3d8', 0, 0, .4], mirror: ['#9fb0bc', 0, 1, .06], seat: ['#3f4247', 0, 0, .95], skin: ['#b98660', 0, 0, .8], hair: ['#17130f', 0, 0, .9], shirt: ['#6f8296', 0, 0, .9], tarp: ['#3f6a5b', 0, 0, .95], yellow: ['#e6b422', 0, .1, .5], white: ['#eceeed', 0, .2, .4], check: ['#101113', 0, .1, .5], red: ['#b8232b', 0, .3, .35], wood: ['#8a6a45', 0, 0, .9] };
function stamp(L) { // [{k, g, w?:[y,z]}] -> شكل واحد
  const G = L.map(({ k, g, w }) => {
    const [h] = norm([g]), n = h.attributes.position.count, c = new THREE.Color(PAL[k][0]), C = new Float32Array(n * 3), A = new Float32Array(n * 4), W = new Float32Array(n * 3); h.deleteAttribute('uv');
    for (let i = 0; i < n; i++) { C.set([c.r, c.g, c.b], i * 3); A.set([PAL[k][1], PAL[k][2], PAL[k][3], PAL[k][4] || 0], i * 4); if (w) W.set([w[0], w[1], 1], i * 3); }
    h.setAttribute('color', new THREE.BufferAttribute(C, 3)); h.setAttribute('aM', new THREE.BufferAttribute(A, 4)); h.setAttribute('aW', new THREE.BufferAttribute(W, 3)); return h;
  });
  return mergeGeometries(G, false);
}
const wheelsOf = (L, R, W, pos) => { const w = wheelGeo(R, W, LOD); for (const [x, z] of pos) { const f = g => { g = g.clone(); if (x < 0) g.rotateY(Math.PI); return g.translate(x, R, z); }; L.push({ k: 'tire', g: f(w.tire), w: [R, z] }, { k: 'rim', g: f(w.rim), w: [R, z] }); } };
const dude = (L, x, y, z, shirt = 'shirt') => { L.push({ k: shirt, g: rbx(.40, .50, .22, .09, x, y + .30, z - .06, -.12) }, { k: 'skin', g: place(new THREE.SphereGeometry(.105, LOD === 2 ? 6 : 10, LOD === 2 ? 4 : 8).scale(.88, 1.1, 1), x, y + .72, z - .06) }, { k: 'hair', g: place(new THREE.SphereGeometry(.112, LOD === 2 ? 6 : 10, LOD === 2 ? 3 : 6, 0, 7, 0, 1.7).scale(.9, 1.05, 1.02), x, y + .735, z - .075) }, { k: shirt, g: rbx(.09, .09, .40, .03, x + .2, y + .32, z + .15, .25) }, { k: shirt, g: rbx(.09, .09, .40, .03, x - .2, y + .32, z + .15, .25) }); };
const platesOf = (L, y0, z0, y1, z1) => { L.push({ k: 'plate', g: bx(.36, .17, .012, 0, y0, z0) }, { k: 'plateB', g: bx(.36, .055, .016, 0, y0 + .055, z0) }, { k: 'plate', g: bx(.36, .17, .012, 0, y1, z1) }, { k: 'plateB', g: bx(.36, .055, .016, 0, y1 + .055, z1) }); };
function fromStyle(name, extra) {
  const P = STYLES[name], B = bodyParts({ ...P, plate: false }, LOD), L = [], gl = [];
  for (const x of B.list) { let g = x.g; if (x.k === 'liner' || (LOD === 2 && ['chrome', 'fog', 'mirror'].includes(x.k))) continue; if (['paint', 'glass', 'head', 'tail', 'ind', 'grille'].includes(x.k)) orient(g); if (x.k === 'glass') { gl.push(g); continue; } L.push({ k: x.k === 'ind' ? (x.lamp === 'il' ? 'indl' : 'indr') : x.k, g }); }
  wheelsOf(L, P.wr, P.ww, [[1, P.zf], [-1, P.zf], [1, P.zr], [-1, P.zr]].map(([s, z]) => [s * (B.X(z, P.wr) - P.ww / 2 - .012), z]));
  const sy = seatOf(P).y, sz = name === 'micro' ? 1.0 : -.07, top = P.rail[0][1];
  for (const s of [1, -1]) L.push({ k: 'seat', g: rbx(.48, .62, .12, .04, s * .365, sy + .30, sz - .33, -.28) }, { k: 'seat', g: rbx(.25, .16, .09, .03, s * .365, sy + .74, sz - .47, -.28) }, { k: 'seat', g: rbx(.48, .14, .48, .04, s * .365, sy - .05, sz) });
  L.push({ k: 'seat', g: bx(1.45, .20, .5, 0, top - .16, P.rail[0][2] - .27) }, { k: 'black', g: place(new THREE.TorusGeometry(.18, .015, 5, 14), .365, top - .10, sz + .47, .4) });
  if (!P.tarp) L.push({ k: 'seat', g: rbx(1.25, .6, .14, .04, 0, sy + .28, name === 'micro' ? .05 : -1.15, -.3) }); if (name === 'micro') for (const z of [-.75, -1.5]) L.push({ k: 'seat', g: rbx(1.3, .7, .14, .04, 0, sy + .30, z, -.15) });
  dude(L, .365, sy, sz); if (name === 'micro') { dude(L, -.365, sy, sz, 'white'); dude(L, .35, sy, .32, 'red'); dude(L, -.3, sy, -.45, 'tarp'); dude(L, .3, sy, -1.2, 'white'); }
  const S = P.hoodY - .745; platesOf(L, .40 + S * .6, B.FF(0, .40 + S * .6).z + .012, B.T0 - .075, B.FR(0, B.T0 - .08).z - .012);
  if (P.tarp) { L.push({ k: 'tarp', g: patch(10, 8, (u, v) => { const a = lerp(-1, 1, u); return V(a * .80, 1.0 + .78 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 5)), .5) + .015 * Math.cos(v * 25), lerp(-.72, -2.2, v)); }) }, { k: 'tarp', g: patch(8, 4, (u, v) => { const a = lerp(-1, 1, u); return V(a * .80, lerp(1.0, 1.0 + .78 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 5)), .5), v), -2.2); }, true) }); orient(L.at(-2).g); orient(L.at(-1).g); }
  extra && extra(L, B, P);
  return { L, gl };
}
const KINDS = {
  sedan: () => fromStyle('sedan'), hatch: () => fromStyle('hatch'), suv: () => fromStyle('suv'), micro: () => fromStyle('micro', (L, B) => { L.push({ k: 'chrome', g: rbx(1.15, .03, .03, .01, 0, 2.03, .5) }, { k: 'chrome', g: rbx(1.15, .03, .03, .01, 0, 2.03, -1.2) }); }), pickup: () => fromStyle('pickup'),
  // تاكسي القاهرة: أبيض وشريط مربعات أسود، ولوحة فوق
  taxi: () => fromStyle('sedan', (L, B, P) => { for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { const z0 = .78 - i * .073, z1 = z0 - .073; for (const f of [g => g, mirrorX]) L.push({ k: 'check', g: f(patch(1, 1, (u, v) => B.side(lerp(z0, z1, u), .70 + j * .05 + v * .05, .006))) }); } L.push({ k: 'yellow', g: rbx(.42, .13, .15, .03, 0, 1.52, -.2) }, { k: 'black', g: rbx(.46, .02, .19, .005, 0, 1.455, -.2) }); }),
  tuktuk: () => {
    const L = [], gl = []; const Y = 'yellow', K = 'black';
    L.push({ k: K, g: rbx(1.18, .10, 1.55, .04, 0, .42, -.42) }, { k: Y, g: rbx(1.20, .34, .95, .08, 0, .60, -.72) }, { k: K, g: rbx(1.08, .46, .12, .05, 0, .86, -1.12, -.15) }, { k: 'seat', g: rbx(1.0, .14, .45, .05, 0, .72, -.80) }, { k: 'seat', g: rbx(.42, .13, .40, .05, 0, .72, .12) });
    L.push({ k: Y, g: rbx(.62, .62, .16, .08, 0, .72, .82, .25) }, { k: Y, g: rbx(.34, .20, .40, .07, 0, .52, .98) }, { k: K, g: rbx(1.26, .07, 1.95, .035, 0, 1.70, -.18) }, { k: K, g: rbx(1.24, .55, .05, .02, 0, 1.42, -1.14) });
    for (const s of [1, -1]) { L.push({ k: K, g: cylG(.018, .018, 1.05, 6, s * .54, 1.20, .60, -.2) }, { k: K, g: cylG(.018, .018, 1.0, 6, s * .57, 1.2, -1.1) }, { k: K, g: cylG(.016, .016, .75, 6, s * .58, 1.32, -.30) }, { k: 'indl', g: rbx(.07, .07, .04, .02, s * .36, .72, .92) }, { k: 'tail', g: rbx(.10, .08, .03, .01, s * .46, .62, -1.21) }, { k: 'chrome', g: cylG(.012, .012, .3, 6, s * .17, 1.02, .62, 0, 0, Math.PI / 2) }); }
    L.push({ k: 'head', g: cylG(.09, .07, .08, 14, 0, .84, .93, Math.PI / 2) }, { k: 'plate', g: bx(.3, .14, .01, 0, .46, -1.215) }, { k: 'red', g: rbx(1.0, .05, .02, .01, 0, 1.60, .82) });
    gl.push(patch(4, 2, (u, v) => V(lerp(-.52, .52, u), lerp(1.02, 1.62, v), lerp(.84, .66, v)))); wheelsOf(L, .22, .10, [[.52, -.80], [-.52, -.80]]); { const w = wheelGeo(.22, .10, LOD); L.push({ k: 'tire', g: w.tire.clone().translate(0, .22, 1.02), w: [.22, 1.02] }, { k: 'rim', g: w.rim.clone().translate(0, .22, 1.02), w: [.22, 1.02] }); }
    dude(L, 0, .76, .12, 'white'); dude(L, .25, .76, -.84, 'red'); return { L, gl };
  },
  bus: () => {
    const L = [], gl = [], W = 2.42, H = 2.95, ln = 9.6, hw = W / 2;
    L.push({ k: 'red', g: rbx(W, .85, ln, .12, 0, .85, 0) }, { k: 'white', g: rbx(W, .42, ln, .14, 0, 2.62, 0) }, { k: 'black', g: bx(W - .3, .3, ln - .6, 0, .42, 0) }, { k: 'white', g: rbx(W + .01, .09, ln + .01, .03, 0, 1.27, 0) });
    for (let i = 0; i <= 7; i++) for (const s of [1, -1]) L.push({ k: 'black', g: bx(.06, 1.2, .09, s * (hw - .05), 1.9, ln / 2 - .25 - i * (ln - .5) / 7) });
    for (const s of [1, -1]) { gl.push(patch(1, 1, (u, v) => V(s * (hw - .03), lerp(1.3, 2.45, v), lerp(ln / 2 - .2, -ln / 2 + .2, u)))); L.push({ k: 'head', g: rbx(.34, .20, .04, .03, s * .82, .80, ln / 2 + .005) }, { k: 'tail', g: rbx(.22, .4, .04, .02, s * 1.0, 1.0, -ln / 2 - .005) }, { k: s > 0 ? 'indl' : 'indr', g: rbx(.12, .14, .04, .02, s * 1.08, .82, ln / 2 + .006) }, { k: 'black', g: rbx(.10, .34, .16, .03, s * 1.36, 2.0, ln / 2 + .10) }); }
    gl.push(patch(4, 1, (u, v) => V(lerp(-hw + .08, hw - .08, u), lerp(1.32, 2.45, v), ln / 2 - .02))); gl.push(patch(2, 1, (u, v) => V(lerp(-hw + .12, hw - .12, u), lerp(1.5, 2.4, v), -ln / 2 + .02)));
    L.push({ k: 'yellow', g: rbx(1.3, .22, .04, .02, 0, 2.62, ln / 2 + .005) }); for (let i = 0; i < 8; i++) for (const s of [1, -1]) L.push({ k: 'seat', g: rbx(.85, .6, .10, .04, s * .65, 1.42, 2.9 - i * .95) }); [[.65, 2.6], [-.65, 1.6], [.65, -.2], [-.5, -1.2], [-.7, -3.1]].forEach(([x, z], i) => dude(L, x, 1.05, z + .3, ['shirt', 'white', 'red', 'tarp', 'shirt'][i])); dude(L, .7, 1.0, 4.0, 'white');
    wheelsOf(L, .46, .26, [[1.05, 3.05], [-1.05, 3.05], [1.05, -2.6], [-1.05, -2.6]]); platesOf(L, .55, ln / 2 + .02, .62, -ln / 2 - .02); return { L, gl };
  },
};
export const KIND_LEN = { sedan: 4.5, hatch: 4.2, suv: 4.45, micro: 4.55, pickup: 4.55, taxi: 4.5, tuktuk: 2.4, bus: 9.7 }, KIND_W = { sedan: 1.8, hatch: 1.75, suv: 1.9, micro: 1.72, pickup: 1.8, taxi: 1.8, tuktuk: 1.25, bus: 2.45 };
let _tm = null;
export function trafficMats() {
  if (_tm) return _tm;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 1 });
  const vHead = `attribute vec4 aM; attribute vec3 aW; attribute vec3 iCol; attribute vec4 iL; attribute float iRoll; varying vec4 vM; varying float vLampE; varying vec3 vPaint;
`;
  const roll = `if (aW.z > .5) { float ca = cos(iRoll), sa = sin(iRoll); vec2 q = transformed.yz - aW.xy; transformed.yz = aW.xy + vec2(q.x * ca - q.y * sa, q.x * sa + q.y * ca); }`;
  m.onBeforeCompile = sh => {
    sh.vertexShader = vHead + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
${roll}
vM = aM; vPaint = iCol; vLampE = aM.w < .5 ? 0. : aM.w < 1.5 ? iL.x : aM.w < 2.5 ? iL.y : aM.w < 3.5 ? iL.z : iL.w;`);
    sh.fragmentShader = 'varying vec4 vM; varying float vLampE; varying vec3 vPaint;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(vec3(1.), vPaint, vM.x);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vM.z;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vM.y;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vLampE * (vM.w < 1.5 ? vec3(1.,.95,.82) : vM.w < 2.5 ? vec3(1.,.06,.04) : vec3(1.,.5,.08));');
  };
  m.customProgramCacheKey = () => 'traffic153';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  const glass = new THREE.MeshStandardMaterial({ color: '#16211f', roughness: .05, metalness: .1, transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4 });
  return (_tm = { m, glass, depth });
}
const _tg = {};
export function trafficGeo(kind, lod = 1) { const id = kind + lod; if (_tg[id]) return _tg[id]; LOD = lod; const { L, gl } = KINDS[kind](); LOD = 1; const k = new THREE.Matrix4().makeScale(CAR_K, CAR_K, CAR_K), body = mergeVertices(stamp(L), 2e-3).applyMatrix4(k), glass = join(gl).applyMatrix4(k); const W = body.attributes.aW; for (let i = 0; i < W.count; i++) { W.setX(i, W.getX(i) * CAR_K); W.setY(i, W.getY(i) * CAR_K); } return (_tg[id] = { body, glass }); }
// مجموعة عربيات من نفس النوع: القريب بتفاصيل، والبعيد شكل أخف
export function carPool(kind, max, scene, shadow = true) {
  const M = trafficMats(), c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(), s = V(1, 1, 1), e = new THREE.Euler(0, 0, 0, 'YXZ');
  const mk = lod => {
    const { body, glass } = trafficGeo(kind, lod), g = body.clone(), col = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3), L = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), R = new THREE.InstancedBufferAttribute(new Float32Array(max), 1);
    [col, L, R].forEach(a => a.setUsage(THREE.DynamicDrawUsage)); g.setAttribute('iCol', col); g.setAttribute('iL', L); g.setAttribute('iRoll', R);
    const a = new THREE.InstancedMesh(g, M.m, max), b = new THREE.InstancedMesh(glass, M.glass, max); b.instanceMatrix = a.instanceMatrix; a.castShadow = shadow && lod === 1; a.receiveShadow = lod === 1; b.renderOrder = 4; a.frustumCulled = b.frustumCulled = false; a.count = b.count = 0; a.visible = b.visible = false; scene.add(a, b);
    return { a, b, g, col, L, R, n: 0 };
  };
  const S = [mk(1), mk(2)];
  return {
    kind, begin() { S[0].n = S[1].n = 0; },
    put(x, y, z, yaw, color, lamp, roll = 0, pitch = 0, far = false) { const o = S[far ? 1 : 0], n = o.n; if (n >= max) return; m.compose(p.set(x, y, z), q.setFromEuler(e.set(pitch, yaw, 0)), s); o.a.setMatrixAt(n, m); c.set(color); o.col.setXYZ(n, c.r, c.g, c.b); o.L.setXYZW(n, lamp[0], lamp[1], lamp[2], lamp[3]); o.R.setX(n, roll); o.n++; },
    end() { for (const o of S) { o.a.count = o.b.count = o.n; o.a.visible = o.b.visible = o.n > 0; if (o.n) o.a.instanceMatrix.needsUpdate = o.col.needsUpdate = o.L.needsUpdate = o.R.needsUpdate = true; } },
    dispose() { for (const o of S) { scene.remove(o.a, o.b); o.g.dispose(); o.a.dispose(); o.b.dispose(); } },
  };
}
