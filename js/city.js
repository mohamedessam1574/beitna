// 🏙️ مدينة صغيرة بشوارع مصرية (نسخة 154، طلب محمد): 3 شوارع بالطول و4 بالعرض وكورنيش، بإشارات ومطبات وعبور مشاة وعمارات ومحلات.
// كل حتة مدموجة في قطع قليلة عشان الموبايل، واللي بعيد في الضباب مبيترسمش.
import * as THREE from 'three';
import { facadeAtlas, shopAtlas, roadTex, paveTex, signTex } from './citytex.js?v=231';
import { plantTrees } from './flora.js?v=231';

export const VX = [-130, 0, 130], HZ = [0, -130, -260, -390];
export const isMain = (ax, i) => ax === 'v' ? i === 1 : i === 3;
export const HW = m => m ? 7.9 : 6.4;
export const laneOff = (m, l = 0) => m ? (l ? 5.75 : 2.25) : 1.9;
export const WALK = 3.7, CURB = .16;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const wV = i => HW(isMain('v', i)), wH = i => HW(isMain('h', i));

/* ---------- الأماكن ---------- */
// lot: ساحة الركن (مستطيل)، in: ناحية المدخل من الشارع، bay: مكان الركنة الفاضي، face: اتجاه مقدمة العربية وهي راكنة
export const LOTS = {
  cinema: { ax: 'v', i: 2, side: 1, a: -222, b: -186, depth: 27, name: 'السينما' },
  food: { ax: 'v', i: 2, side: 1, a: -352, b: -318, depth: 25, name: 'المطعم' },
  fair: { ax: 'v', i: 0, side: -1, a: -345, b: -309, depth: 27, name: 'الملاهي' },
  beach: { ax: 'h', i: 3, side: -1, a: -80, b: -44, depth: 21, name: 'البحر' },
  inm: { ax: 'v', i: 2, side: 1, a: -112, b: -80, depth: 22, name: 'بيت الأهل' },
  inf: { ax: 'v', i: 0, side: -1, a: -217, b: -185, depth: 22, name: 'بيت الأهل' },
  gas: { ax: 'v', i: 1, side: 1, a: -86, b: -50, depth: 23, name: 'البنزينة' },
};
export const HOME = { x: -95, z: 4.95, yaw: Math.PI / 2 };
for (const L of Object.values(LOTS)) {
  const c = L.ax === 'v' ? VX[L.i] : HZ[L.i], w = L.ax === 'v' ? wV(L.i) : wH(L.i), e = c + L.side * w, f = e + L.side * L.depth;
  L.rect = L.ax === 'v' ? { x0: Math.min(e, f), x1: Math.max(e, f), z0: L.a, z1: L.b } : { x0: L.a, x1: L.b, z0: Math.min(e, f), z1: Math.max(e, f) };
  // الأماكن: صف في آخر الساحة، ومقدمة العربية لجوه
  L.edge = e; L.bays = []; const d = e + L.side * (L.depth - 4.6), n = Math.floor((L.b - L.a - 4) / 3.3);
  for (let k = 0; k < n; k++) { const q = L.a + 2 + (L.b - L.a - 4 - n * 3.3) / 2 + 3.3 * (k + .5); L.bays.push(L.ax === 'v' ? { x: d, z: q, yaw: L.side * Math.PI / 2 } : { x: q, z: d, yaw: L.side > 0 ? 0 : Math.PI }); }
  L.free = Math.floor(n / 2) + 1; L.gate = L.ax === 'v' ? { x: e, z: (L.a + L.b) / 2 } : { x: (L.a + L.b) / 2, z: e };
}
/* ---------- البلوكات (الرصيف) ---------- */
const OUT = 46;
export const BLOCKS = [];
(() => {
  const push = (x0, x1, z0, z1, o = {}) => BLOCKS.push({ x0, x1, z0, z1, r: 4, ...o });
  const cut = (x0, x1, z0, z1, o) => { // لو فيه ساحة على الحرف بنقسّم البلوك حواليها
    for (const L of Object.values(LOTS)) {
      const q = L.rect; if (q.x0 < x0 - .1 || q.x1 > x1 + .1 || q.z0 < z0 - .1 || q.z1 > z1 + .1) continue;
      if (L.ax === 'v') { const far = L.side > 0 ? [q.x1, x1] : [x0, q.x0]; cut(x0, x1, z0, q.z0, { ...o, lotZ1: 1 }); cut(x0, x1, q.z1, z1, { ...o, lotZ0: 1 }); push(far[0], far[1], q.z0, q.z1, { ...o, r: 0, back: L }); return; }
      const far = L.side > 0 ? [q.z1, z1] : [z0, q.z0]; cut(x0, q.x0, z0, z1, o); cut(q.x1, x1, z0, z1, o); push(q.x0, q.x1, far[0], far[1], { ...o, r: 0, back: L }); return;
    }
    push(x0, x1, z0, z1, o);
  };
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) cut(VX[i] + wV(i), VX[i + 1] - wV(i + 1), HZ[j + 1] + wH(j + 1), HZ[j] - wH(j), { i, j });
  cut(VX[0] - wV(0) - OUT, VX[0] - wV(0), HZ[3] - wH(3), HZ[0] + wH(0), { out: 'w' });
  cut(VX[2] + wV(2), VX[2] + wV(2) + OUT, HZ[3] - wH(3), HZ[0] + wH(0), { out: 'e' });
  push(VX[0] - wV(0) - OUT, VX[2] + wV(2) + OUT, HZ[0] + wH(0), HZ[0] + wH(0) + OUT, { out: 's' });
  cut(VX[0] - wV(0) - OUT, VX[2] + wV(2) + OUT, HZ[3] - wH(3) - 21, HZ[3] - wH(3), { out: 'n' });
})();
// الجزيرة اللي في نص الشارع الواسع
export const MEDIANS = [];
for (let j = 0; j < 3; j++) MEDIANS.push({ x0: -.5, x1: .5, z0: HZ[j + 1] + wH(j + 1) + 5.4, z1: HZ[j] - wH(j) - 5.4 });
for (let i = 0; i < 2; i++) MEDIANS.push({ x0: VX[i] + wV(i) + 5.4, x1: VX[i + 1] - wV(i + 1) - 5.4, z0: HZ[3] - .5, z1: HZ[3] + .5 });
// المطبات: قبل عبور المشاة في الشوارع الجانبية وقدام الأماكن
export const BUMPS = [{ ax: 'h', i: 0, at: -48 }, { ax: 'h', i: 1, at: 66 }, { ax: 'h', i: 2, at: 62 }, { ax: 'h', i: 2, at: -64 }, { ax: 'v', i: 2, at: -165 }, { ax: 'v', i: 2, at: -300 }, { ax: 'v', i: 0, at: -280 }, { ax: 'v', i: 0, at: -100 }];
// أماكن عبور في نص الشارع (ناس بتعدّي من غير إشارة)
export const JAY = [{ ax: 'v', i: 1, at: -100 }, { ax: 'v', i: 1, at: -215 }, { ax: 'v', i: 1, at: -330 }, { ax: 'h', i: 0, at: -25 }, { ax: 'h', i: 1, at: 95 }, { ax: 'h', i: 2, at: 40 }, { ax: 'h', i: 2, at: -40 }, { ax: 'v', i: 2, at: -300 }, { ax: 'h', i: 3, at: -30 }];

/* ---------- الإشارات ---------- */
export const CYCLE = 30;   // 12 أخضر + 2.5 أصفر + .5 أحمر للكل، وبعدين الناحية التانية
const cornerNode = (i, j) => (i === 0 || i === 2) && (j === 0 || j === 3);
export const hasSignal = (i, j) => i >= 0 && !cornerNode(i, j);
// ax: الشارع اللي انت ماشي فيه ('v' بالطول أو 'h' بالعرض). بيرجع 0 أحمر، 1 أصفر، 2 أخضر
export function signalAt(i, j, ax, t) {
  if (!hasSignal(i, j)) return 2;
  let k = ((t + i * 4 + j * 9) % CYCLE + CYCLE) % CYCLE; if (ax === 'h') k = (k + CYCLE / 2) % CYCLE;
  return k < 12 ? 2 : k < 14.5 ? 1 : 0;
}
/* ---------- المسافة عن الحواجز ---------- */
// بيرجّع قد إيه دايرة نص قطرها rad داخلة في الرصيف واتجاه الزقّة
export function pushOut(x, z, rad, out) {
  let best = 0;
  const test = (b, r) => { const cx = Math.max(b.x0 + r, Math.min(b.x1 - r, x)), cz = Math.max(b.z0 + r, Math.min(b.z1 - r, z)); let dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); const inside = d < 1e-6;
    if (inside) { const e = [[x - b.x0, -1, 0], [b.x1 - x, 1, 0], [z - b.z0, 0, -1], [b.z1 - z, 0, 1]].sort((a, c) => a[0] - c[0])[0]; const p = e[0] + rad; if (p > best) { best = p; out.x = e[1]; out.z = e[2]; } return; }
    const p = rad + r - d; if (p > best) { best = p; out.x = dx / d; out.z = dz / d; } };
  for (const b of BLOCKS) if (x > b.x0 - rad && x < b.x1 + rad && z > b.z0 - rad && z < b.z1 + rad) test(b, b.r);
  for (const b of MEDIANS) if (x > b.x0 - rad && x < b.x1 + rad && z > b.z0 - rad && z < b.z1 + rad) test(b, .3);
  return best;
}
/* ---------- الأرض والحواجز بجد (نسخة 198) ---------- */
// ارتفاع الأرض تحت عجلة نص قطرها WR: الرصيف بيترفع تحتها تدريجي زي ما العجلة بتطلعه، وميل الطلعة بيزق العربية لورا
const STOPS = [], WR2 = .353, GO = { h: 0, gx: 0, gz: 0 };
export function groundAt(x, z, wheel = true) {
  GO.h = GO.gx = GO.gz = 0;
  const step = (b, r, H) => { const R = wheel ? WR2 : 1e-4, m = wheel ? Math.sqrt(R * R - (R - H) ** 2) : 0; if (x < b.x0 - m || x > b.x1 + m || z < b.z0 - m || z > b.z1 + m) return;
    const qx = Math.max(b.x0 + r, Math.min(b.x1 - r, x)), qz = Math.max(b.z0 + r, Math.min(b.z1 - r, z)), dx = x - qx, dz = z - qz, L = Math.hypot(dx, dz), d = L - r; let y = 0; if (d <= 0) y = H; else if (d < m) y = H - R + Math.sqrt(R * R - d * d); if (y <= GO.h) return; GO.h = y; if (d > 0) { const k = -d / Math.sqrt(R * R - d * d) / L; GO.gx = dx * k; GO.gz = dz * k; } else GO.gx = GO.gz = 0; };
  for (const b of BLOCKS) step(b, b.r, CURB); for (const b of MEDIANS) step(b, .05, .2); for (const b of STOPS) step(b, .01, .12);
  for (const b of BUMPS) { const q = b.ax === 'v' ? VX[b.i] : HZ[b.i], o = (b.ax === 'v' ? x : z) - q, d = (b.ax === 'v' ? z : x) - b.at; if (Math.abs(o) > HW(isMain(b.ax, b.i)) || Math.abs(d) > .9) continue; const y = .085 * (1 - (d / .9) ** 2); if (y > GO.h) { GO.h = y; GO.gx = GO.gz = 0; GO[b.ax === 'v' ? 'gz' : 'gx'] = -.17 * d / .81; } }
  return GO;
}
// الحواجز: مستطيلات (عمارات وأسوار) ودواير (شجر وعواميد). المستطيل {x,z,hl(على z),hw(على x),yaw:0}
export const RECTS = [], POSTS = [];
const rectS = (x0, x1, z0, z1, k = 'wall') => RECTS.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hl: (z1 - z0) / 2, yaw: 0, x0, x1, z0, z1, k });
const post = (x, z, rad, k) => POSTS.push({ x, z, rad, k });
(() => {
  const w = WALK, far = 40;
  for (const b of BLOCKS) {
    if (b.back) { const far = b.out ? 40 : 0; rectS(b.x0 - (b.back.ax === 'v' && b.back.side < 0 ? far : 0), b.x1 + (b.back.ax === 'v' && b.back.side > 0 ? far : 0), b.z0 - (b.back.ax === 'h' ? far : 0), b.z1); continue; }
    if (b.out === 'n') { rectS(b.x0, b.x1, b.z0 - far, HZ[3] - wH(3) - 20.5, 'rail'); continue; }
    if (b.out === 's') { rectS(b.x0 - far, b.x1 + far, b.z0 + w, b.z1 + far); continue; }
    const z0 = b.z0 + (b.lotZ0 ? w + 1 : b.out ? w + 4 : w), z1 = b.z1 - (b.lotZ1 ? w + 1 : b.out ? w + 4 : w); if (b.out === 'w') rectS(b.x0 - far, b.x1 - w, z0 - 4, z1 + 4); else if (b.out === 'e') rectS(b.x0 + w, b.x1 + far, z0 - 4, z1 + 4); else rectS(b.x0 + w, b.x1 - w, z0, z1);
  }
  for (const s of [-1, 1]) rectS(s > 0 ? 176 : -196, s > 0 ? 196 : -176, HZ[3] - wH(3) - 30, HZ[3] - wH(3) + 8, 'end');   // آخر الكورنيش
  { const L = LOTS.gas, q = L.rect, m = (L.a + L.b) / 2, S = L.side; rectS(Math.min(L.edge + S * (L.depth - 6.4), L.edge + S * L.depth), Math.max(L.edge + S * (L.depth - 6.4), L.edge + S * L.depth), m - 13, m + 13); for (const k of [-7.5, 7.5]) rectS(L.edge + S * 9.5 - .55, L.edge + S * 9.5 + .55, m + k - 2.1, m + k + 2.1, 'pump'); }
  for (const L of Object.values(LOTS)) if (L !== LOTS.gas) L.bays.forEach(b => { const s = Math.sin(b.yaw), c = Math.cos(b.yaw), x = b.x + s * 3.1, z = b.z + c * 3.1; const v = Math.abs(c) > .5; STOPS.push({ x0: x - (v ? .95 : .08), x1: x + (v ? .95 : .08), z0: z - (v ? .08 : .95), z1: z + (v ? .08 : .95) }); });
})();
export const inLot = (id, x, z, m = 0) => { const q = LOTS[id].rect; return x > q.x0 + m && x < q.x1 - m && z > q.z0 + m && z < q.z1 - m; };

/* ---------- كاتب الأشكال: بيجمع كل حاجة في مصفوفات ---------- */
class B3 {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.l = []; this.ix = []; this.k = 0; }
  quad(a, b, c, d, n, uv, col, lit = 0) { const P = this.p, i = this.k; P.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, d.x, d.y, d.z); for (let q = 0; q < 4; q++) { this.n.push(n.x, n.y, n.z); this.c.push(col.r, col.g, col.b); this.l.push(lit); } this.u.push(...(uv || [0, 0, 1, 0, 1, 1, 0, 1])); this.ix.push(i, i + 1, i + 2, i, i + 2, i + 3); this.k += 4; }
  // صندوق: مركز القاعدة
  box(x, y, z, w, h, d, ry, col, bottom = false) {
    const c = Math.cos(ry), s = Math.sin(ry), P = (a, b, e) => V(x + a * c + e * s, y + b, z - a * s + e * c), W = w / 2, D = d / 2, nx = V(c, 0, -s), nz = V(s, 0, c);
    this.quad(P(-W, 0, D), P(W, 0, D), P(W, h, D), P(-W, h, D), nz, null, col); this.quad(P(W, 0, -D), P(-W, 0, -D), P(-W, h, -D), P(W, h, -D), nz.clone().negate(), null, col);
    this.quad(P(W, 0, D), P(W, 0, -D), P(W, h, -D), P(W, h, D), nx, null, col); this.quad(P(-W, 0, -D), P(-W, 0, D), P(-W, h, D), P(-W, h, -D), nx.clone().negate(), null, col);
    this.quad(P(-W, h, D), P(W, h, D), P(W, h, -D), P(-W, h, -D), V(0, 1, 0), null, col); if (bottom) this.quad(P(-W, 0, -D), P(W, 0, -D), P(W, 0, D), P(-W, 0, D), V(0, -1, 0), null, col);
  }
  cyl(x, y, z, r0, r1, h, s, col, cap = true) { for (let i = 0; i < s; i++) { const a = i / s * 6.2832, b = (i + 1) / s * 6.2832, A = V(Math.cos(a), 0, Math.sin(a)), Q = V(Math.cos(b), 0, Math.sin(b)), k = this.k; const v = [[A, r0, 0], [Q, r0, 0], [Q, r1, h], [A, r1, h]]; for (const [d, r, yy] of v) { this.p.push(x + d.x * r, y + yy, z + d.z * r); this.n.push(d.x, 0, d.z); this.u.push(0, 0); this.c.push(col.r, col.g, col.b); this.l.push(0); } this.ix.push(k, k + 2, k + 1, k, k + 3, k + 2); this.k += 4; if (cap) { const q = this.k; for (const [vx, vz] of [[0, 0], [Q.x * r1, Q.z * r1], [A.x * r1, A.z * r1]]) { this.p.push(x + vx, y + h, z + vz); this.n.push(0, 1, 0); this.u.push(0, 0); this.c.push(col.r, col.g, col.b); this.l.push(0); } this.ix.push(q, q + 1, q + 2); this.k += 3; } } }
  mesh(mat, cast = true) { if (!this.k) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aLit', new THREE.Float32BufferAttribute(this.l, 1)); g.setIndex(this.k > 65535 ? new THREE.Uint32BufferAttribute(this.ix, 1) : new THREE.Uint16BufferAttribute(this.ix, 1)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; return m; }
}
export { B3 };
const COL = {}; export const col = c => COL[c] || (COL[c] = new THREE.Color(c));

/* ---------- البناء ---------- */
let CITY = null;
export function litMat(o, U) { // الشبابيك بتنوّر بالليل: كل شباك ليه رقم لوحده
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, emissive: '#ffffff', ...o });
  m.onBeforeCompile = sh => { sh.uniforms.uNight = U; sh.vertexShader = 'attribute float aLit; varying float vLit;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = aLit;'); sh.fragmentShader = 'varying float vLit; uniform float uNight;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vLit * uNight;'); };
  m.customProgramCacheKey = () => 'lit153'; return m;
}
export function buildCity(scene, { loadGLB } = {}) {
  if (CITY) return CITY;
  const g = new THREE.Group(); g.visible = false; scene.add(g); const r = rng(2024), U = { value: 0 };
  const FA = facadeAtlas(), SA = shopAtlas(), RT = roadTex(), PT = paveTex();
  const mF = litMat({ map: FA.map, emissiveMap: FA.em }, U), mS = litMat({ map: SA.map, emissiveMap: SA.em, roughness: .55 }, U), mC = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), mG = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .5 });
  const W1 = col('#ffffff');
  const add = m => { if (m) g.add(m); return m; };
  /* الأرض */
  { const a = [VX[0] - wV(0) - 60, VX[2] + wV(2) + 60, HZ[3] - wH(3) - 24, HZ[0] + wH(0) + 60], b = new B3(), S = 13; b.quad(V(a[0], 0, a[3]), V(a[1], 0, a[3]), V(a[1], 0, a[2]), V(a[0], 0, a[2]), V(0, 1, 0), [a[0] / S, a[3] / S, a[1] / S, a[3] / S, a[1] / S, a[2] / S, a[0] / S, a[2] / S], W1);
    // تغيير بسيط في اللون على مساحات كبيرة عشان التكرار ميبانش، ومسار العجل أغمق
    const m = new THREE.MeshStandardMaterial({ map: RT.map, bumpMap: RT.bump, bumpScale: 1.1, roughness: .93 }); m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position.xz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW; float rh(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1))) * 43758.5); } float rn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(rh(i),rh(i+vec2(1,0)),f.x), mix(rh(i+vec2(0,1)),rh(i+vec2(1,1)),f.x), f.y); }').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= .80 + .32 * rn(vW * .11) + .10 * rn(vW * .9);'); };
    const k = b.mesh(m, false); add(k); CITYROAD.mat = m; }
  const mk = new B3(), mkM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const rect = (x0, z0, x1, z1, c = '#e9e8e0', y = .012) => mk.quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), V(0, 1, 0), null, col(c));
  // خط على شارع: at على طول الشارع، off بالعرض
  const line = (ax, i, a0, a1, o0, o1, c, y) => { const q = ax === 'v' ? VX[i] : HZ[i]; if (a0 > a1) [a0, a1] = [a1, a0]; if (o0 > o1) [o0, o1] = [o1, o0]; ax === 'v' ? rect(q + o0, a0, q + o1, a1, c, y) : rect(a0, q + o0, a1, q + o1, c, y); };
  const segs = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) segs.push({ ax: 'v', i, a: HZ[j + 1] + wH(j + 1), b: HZ[j] - wH(j), n0: [i, j + 1], n1: [i, j] }); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) segs.push({ ax: 'h', i: j, a: VX[i] + wV(i), b: VX[i + 1] - wV(i + 1), n0: [i, j], n1: [i + 1, j] });
  for (const s of segs) {
    const M = isMain(s.ax, s.i), h = HW(M);
    for (const [e, d, n] of [[s.a, 1, s.n0], [s.b, -1, s.n1]]) { const sg = hasSignal(...n);
      if (sg) { for (let o = -h + .5; o < h - .4; o += 1.05) line(s.ax, s.i, e + d * .9, e + d * 3.9, o, o + .55, '#e6e5dd'); // عبور مشاة
        // خط الوقوف: على الناحية اليمين لحد اللي جاي على التقاطع
        const right = s.ax === 'v' ? (d > 0 ? 1 : -1) : (d > 0 ? -1 : 1); line(s.ax, s.i, e + d * 5, e + d * 5.45, right * (M ? .6 : .1), right * (h - .2), '#efeee6'); } }
    for (let q = s.a + 7; q < s.b - 8; q += 6.5) { if (M) for (const k of [-1, 1]) line(s.ax, s.i, q, q + 3, k * 4 - .07, k * 4 + .07, '#e2e1d8'); else line(s.ax, s.i, q, q + 3, -.07, .07, '#e2e1d8'); }
    if (M) for (const k of [-1, 1]) line(s.ax, s.i, s.a + 6, s.b - 6, k * (h - .42), k * (h - .28), '#d9c25a'); else for (const k of [-1, 1]) { line(s.ax, s.i, s.a + 7, s.b - 7, k * 3.72, k * 3.82, '#d5d4cb'); for (let q = s.a + 9; q < s.b - 9; q += 6.2) line(s.ax, s.i, q, q + .1, k * 3.8, k * 6.2, '#cfcec6'); }
  }
  // المطبات
  const bp = new B3(); for (const b of BUMPS) { const q = b.ax === 'v' ? VX[b.i] : HZ[b.i], h = HW(isMain(b.ax, b.i)); for (let k = -h + .1, n = 0; k < h - .1; k += .8, n++) { const c = col(n % 2 ? '#e8b923' : '#1d1d1f'), P = (o, d, y) => b.ax === 'v' ? V(q + o, y, b.at + d) : V(b.at + d, y, q + o), w = Math.min(.8, h - .1 - k); const S = [[-.9, 0], [-.45, .062], [0, .085], [.45, .062], [.9, 0]]; for (let e = 0; e < 4; e++) { const a = P(k, S[e][0], S[e][1] + .008), c2 = P(k + w, S[e][0], S[e][1] + .008), d2 = P(k + w, S[e + 1][0], S[e + 1][1] + .008), f = P(k, S[e + 1][0], S[e + 1][1] + .008), n2 = V().crossVectors(V().subVectors(c2, a), V().subVectors(f, a)).normalize(); const up = n2.y > 0; up ? bp.quad(a, c2, d2, f, n2, null, c) : bp.quad(a, f, d2, c2, n2.negate(), null, c); } } } add(bp.mesh(mC, false));
  /* الأرصفة */
  const mP = new THREE.MeshStandardMaterial({ map: PT, roughness: .9 });
  const slab = (b, tex = true) => {
    const s = new THREE.Shape(), R = b.r || .01, { x0, x1, z0, z1 } = b; s.moveTo(x0 + R, -z0); s.lineTo(x1 - R, -z0); s.quadraticCurveTo(x1, -z0, x1, -z0 - R); s.lineTo(x1, -z1 + R); s.quadraticCurveTo(x1, -z1, x1 - R, -z1); s.lineTo(x0 + R, -z1); s.quadraticCurveTo(x0, -z1, x0, -z1 + R); s.lineTo(x0, -z0 - R); s.quadraticCurveTo(x0, -z0, x0 + R, -z0);
    const t = new THREE.ShapeGeometry(s, 5); t.rotateX(-Math.PI / 2); t.translate(0, CURB, 0); const p = t.attributes.position, u = t.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 4, p.getZ(i) / 4); const m = new THREE.Mesh(t, mP); m.receiveShadow = true; m.matrixAutoUpdate = false; g.add(m);
    const pts = s.getSpacedPoints(Math.round(2 * (x1 - x0 + z1 - z0) / 1.0)), cb = new B3(); for (let i = 0; i < pts.length - 1; i++) { const A = pts[i], Q = pts[i + 1], a = V(A.x, 0, -A.y), q = V(Q.x, 0, -Q.y), n = V(-(q.z - a.z), 0, q.x - a.x).normalize(), c = col(i % 2 ? '#d8d6cc' : (b.main ? '#c9a21f' : '#4a4a4a')); const mid = V().addVectors(a, q).multiplyScalar(.5), o = V((x0 + x1) / 2, 0, (z0 + z1) / 2); if (n.dot(V().subVectors(mid, o)) < 0) n.negate(); const up = p => V(p.x, CURB + .004, p.z), inn = p => V(p.x - n.x * .16, CURB + .004, p.z - n.z * .16); const front = V().crossVectors(V().subVectors(q, a), V(0, 1, 0)).dot(n) > 0; front ? cb.quad(a, q, up(q), up(a), n, null, c) : cb.quad(q, a, up(a), up(q), n, null, c); front ? cb.quad(up(a), up(q), inn(q), inn(a), V(0, 1, 0), null, c) : cb.quad(up(q), up(a), inn(a), inn(q), V(0, 1, 0), null, c); } add(cb.mesh(mC, false));
  };
  BLOCKS.forEach(b => slab(b));
  // الجزيرة: بردورة وزرع
  const md = new B3(); for (const b of MEDIANS) { const lx = b.x1 - b.x0, lz = b.z1 - b.z0, n = Math.round(Math.max(lx, lz)); for (let k = 0; k < n; k++) { const c = col(k % 2 ? '#e3dfd2' : '#c9a21f'); lz > lx ? md.box(0, 0, b.z0 + (k + .5) * lz / n, 1, .2, lz / n, 0, c) : md.box(b.x0 + (k + .5) * lx / n, 0, HZ[3], lx / n, .2, 1, 0, c); } lz > lx ? md.box(0, .2, (b.z0 + b.z1) / 2, .74, .035, lz - .3, 0, col('#5c6e38')) : md.box((b.x0 + b.x1) / 2, .2, HZ[3], lx - .3, .035, .74, 0, col('#5c6e38')); } add(md.mesh(mC));

  /* العمارات */
  const TINT = ['#efe0c0', '#e6cfa6', '#d8c6a8', '#f2eadb', '#e2bfa0', '#cdbb9d', '#e9d7b9', '#d9cfc3', '#c9b08c', '#f0dcc4'];
  const fUV = (cell, m) => { const q = 1 / FA.n, e = .0015, u = (cell % FA.n) * q, v = 1 - Math.floor(cell / FA.n) * q; return m ? [u + q - e, v - q + e, u + e, v - q + e, u + e, v - e, u + q - e, v - e] : [u + e, v - q + e, u + q - e, v - q + e, u + q - e, v - e, u + e, v - e]; };
  const FH = 3.3, SH = 4.3;
  // واجهة: من نقطة a في اتجاه dir طولها len، والوش ناحية n
  function face(F, S, C, a, dir, len, n, floors, st, front, seed) {
    const q = rng(seed), bays = Math.max(1, Math.round(len / 3.3)), bw = len / bays, P = (k, y, o = 0) => V(a.x + dir.x * k + n.x * o, y, a.z + dir.z * k + n.z * o), ry = Math.atan2(n.x, n.z);
    const colB = Array.from({ length: bays }, (_, i) => { if (!front) return q() < .45 ? 15 : q() < .5 ? 6 : 1; return st.cells[(q() * st.cells.length) | 0]; }); if (front && bays > 3) colB[bays >> 1] = st.brick ? 8 : 13;
    for (let b = 0; b < bays; b++) {
      const k0 = b * bw, k1 = k0 + bw, balc = front && colB[b] !== 13 && (colB[b] === 3 || colB[b] === 9 || q() < st.balc);
      if (front) { const c = st.shops[(b + (seed % 5)) % st.shops.length], u = (c % 4) / 4, v = 1 - Math.floor(c / 4) / 4, e = .002; S.quad(P(k0, CURB, .02), P(k1, CURB, .02), P(k1, SH, .02), P(k0, SH, .02), n, [u + e, v - .25 + e, u + .25 - e, v - .25 + e, u + .25 - e, v - e, u + e, v - e], W1, q() < .82 ? 1 : 0);
        if (c !== 14) { const aw = col(['#a8332b', '#2f6e4d', '#2f5f9e', '#c98a25', '#e8e2d2'][(q() * 5) | 0]); if (q() < .5) { const y0 = SH - 1.12, d0 = .05, d1 = 1.25, y1 = y0 - .42; C.quad(P(k0 + .1, y1, d1), P(k1 - .1, y1, d1), P(k1 - .1, y0, d0), P(k0 + .1, y0, d0), V(n.x * .33, .94, n.z * .33), null, aw); C.quad(P(k0 + .1, y1 - .2, d1), P(k1 - .1, y1 - .2, d1), P(k1 - .1, y1, d1), P(k0 + .1, y1, d1), n, null, aw); } } }
      else F.quad(P(k0, CURB), P(k1, CURB), P(k1, SH), P(k0, SH), n, fUV(st.brick ? 7 : 4), st.tint);
      for (let f = 0; f < floors; f++) {
        let c = colB[b]; if (front && c !== 13 && c !== 10) { if (balc) c = st.brick ? 9 : 3; else if (q() < .28) c = st.cells[(q() * st.cells.length) | 0]; if (!balc && (c === 3 || c === 9)) c = st.brick ? 8 : 1; } else if (!front && st.brick) c = c === 15 ? 7 : 8;
        const y0 = SH + f * FH, y1 = y0 + FH; F.quad(P(k0, y0), P(k1, y0), P(k1, y1), P(k0, y1), n, fUV(c, q() < .5), st.tint, q() < .42 ? .5 + q() * .6 : 0);
        if (balc && Math.abs(k1 - k0) > 2) { const m = (k0 + k1) / 2, w = bw - .35, p = P(m, y0 - .1, .6), t = st.par || st.tint; C.box(p.x, p.y, p.z, w, .16, 1.2, ry, st.tint, true); const fr = P(m, y0 + .06, 1.16); C.box(fr.x, fr.y, fr.z, w, st.rail ? .12 : .82, .08, ry, t); for (const s of [-1, 1]) { const e = P(m + s * (w / 2 - .04), y0 + .06, .6); C.box(e.x, e.y, e.z, .08, st.rail ? .12 : .82, 1.12, ry, t); } if (st.rail) { const rc = col('#33363a'); for (const yy of [.42, .66, .9]) { const e = P(m, y0 + yy, 1.16); C.box(e.x, e.y, e.z, w, .035, .035, ry, rc); } for (let z = 0; z <= 6; z++) { const e = P(m - w / 2 + z * w / 6, y0 + .1, 1.16); C.box(e.x, e.y, e.z, .035, .82, .035, ry, rc); } }
          if (q() < .3) for (let z = 0; z < 4; z++) { const cc = col(['#c9503f', '#3f6fa8', '#efe9dc', '#d9a441', '#6a8f5a', '#8a5a86'][(q() * 6) | 0]), kk = m - w / 2 + .25 + z * .6, h0 = y0 + .84; C.quad(P(kk, h0 - .75, 1.27), P(kk + .5, h0 - .75, 1.27), P(kk + .5, h0, 1.25), P(kk, h0, 1.25), n, null, cc); }
          if (q() < .16) { const top = P(m, y1 - .5, .62); C.box(top.x, top.y, top.z, w, .05, 1.2, ry, col(q() < .5 ? '#7a8f6a' : '#a8563f')); } }
      }
    }
    // كرانيش فوق المحلات وفوق خالص
    if (front) { const p = P(len / 2, SH - .06, .12); C.box(p.x, p.y, p.z, len, .16, .24, ry, st.tint); }
  }
  function building(ch, x, z, w, d, ry, floors, seed) { // x,z نص الواجهة، والواجهة ناحية ry
    const q = rng(seed), n = V(Math.sin(ry), 0, Math.cos(ry)), t = V(Math.cos(ry), 0, -Math.sin(ry)), brick = q() < .22, off = !brick && floors < 8 && q() < .10;
    const st = { brick, tint: brick ? col('#ffffff') : col(TINT[(q() * TINT.length) | 0]), cells: off ? [10] : brick ? [7, 8, 8, 9] : [[0, 0, 11, 3], [1, 2, 1, 3], [5, 2, 5, 3], [12, 12, 0, 3], [14, 1, 2, 3]][(q() * 5) | 0], balc: off ? 0 : .22 + q() * .2, rail: q() < .5, shops: Array.from({ length: 5 }, () => (q() * 16) | 0), par: q() < .4 ? col(['#c9b08c', '#a8765a', '#e8e0d0', '#8f9a86'][(q() * 4) | 0]) : null };
    const L = V(x - t.x * w / 2, 0, z - t.z * w / 2), top = SH + floors * FH, bk = p => V(p.x - n.x * d, 0, p.z - n.z * d), Rr = V(x + t.x * w / 2, 0, z + t.z * w / 2);
    face(ch.F, ch.S, ch.C, L, t, w, n, floors, st, true, seed + 1); face(ch.F, ch.S, ch.C, Rr, n.clone().negate(), d, t, floors, st, false, seed + 2); face(ch.F, ch.S, ch.C, bk(L), n, d, t.clone().negate(), floors, st, false, seed + 3);
    const c = V(x - n.x * d / 2, 0, z - n.z * d / 2), P = (a, b) => [c.x + t.x * a + n.x * b, c.z + t.z * a + n.z * b], C = ch.C; C.quad(V(...[P(-w / 2, d / 2)[0], top, P(-w / 2, d / 2)[1]]), V(P(w / 2, d / 2)[0], top, P(w / 2, d / 2)[1]), V(P(w / 2, -d / 2)[0], top, P(w / 2, -d / 2)[1]), V(P(-w / 2, -d / 2)[0], top, P(-w / 2, -d / 2)[1]), V(0, 1, 0), null, col('#8f8778'));
    for (const [a, b, ww, dd] of [[0, d / 2 - .1, w, .2], [0, -d / 2 + .1, w, .2], [-w / 2 + .1, 0, .2, d], [w / 2 - .1, 0, .2, d]]) { const [px, pz] = P(a, b); C.box(px, top, pz, ww, .85, dd, ry, st.tint); }
    { const [px, pz] = P(w * .2 * (q() < .5 ? 1 : -1), -d * .15); C.box(px, top, pz, 3.2, 2.5, 3.4, ry, st.tint); const [tx, tz] = P(-w * .25, d * .1); C.cyl(tx, top + .5, tz, .62, .62, 1.3, 10, col('#dfe3e4')); C.box(tx, top, tz, 1, .5, 1, ry, col('#6d6a64')); }
    for (let i = 0; i < 2 + q() * 4; i++) { const [px, pz] = P((q() - .5) * (w - 2), d / 2 - .7 - q() * 2), a = q() * 6; C.cyl(px, top, pz, .03, .03, .9 + q() * .5, 5, col('#777'), false); C.cyl(px + Math.cos(a) * .12, top + .95, pz + Math.sin(a) * .12, .1, .46, .14, 9, col('#c9ccce'), false); }
  }
  // صف عمارات على حرف بلوك
  let bseed = 100; const chunkOf = () => ({ F: new B3(), S: new B3(), C: new B3() }), flush = ch => { add(ch.F.mesh(mF, false)); add(ch.S.mesh(mS, false)); add(ch.C.mesh(mC, false)); };
  function row(ax, fixed, a0, a1, ry, d, opt = {}) { let a = a0, ch = chunkOf(), cnt = 0; while (a < a1 - 7) { let w = 11 + r() * 9; if (a1 - a - w < 9) w = a1 - a; const m = a + w / 2, fl = opt.low ? 1 + (r() * 2 | 0) : 3 + (Math.pow(r(), 1.3) * 8 | 0); building(ch, ax === 'h' ? m : fixed, ax === 'h' ? fixed : m, w - .02, d, ry, fl, bseed += 17); a += w; if (++cnt % 3 === 0) { flush(ch); ch = chunkOf(); } } flush(ch); }
  const DP = 12, wk = WALK;
  for (const b of BLOCKS) {
    if (b.back) continue; const X0 = b.x0 + wk, X1 = b.x1 - wk, Z0 = b.z0 + wk, Z1 = b.z1 - wk;
    if (b.out === 'n') continue;
    if (b.out === 's') { row('h', Z0, b.x0 + 20, HOME.x - 13, Math.PI, DP); row('h', Z0, HOME.x + 13, b.x1 - 20, Math.PI, DP); continue; }
    if (b.out === 'w') { row('v', X1, b.z0 + (b.lotZ0 ? 1 : 4), b.z1 - (b.lotZ1 ? 1 : 4), Math.PI / 2, DP); continue; }
    if (b.out === 'e') { row('v', X0, b.z0 + (b.lotZ0 ? 1 : 4), b.z1 - (b.lotZ1 ? 1 : 4), -Math.PI / 2, DP); continue; }
    // بلوك جوّاني: أربع نواحي (لو البلوك متقسّم بسبب البنزينة بيتظبط لوحده)
    const long = b.z1 - b.z0 > 34; if (!b.lotZ1) row('h', Z0, X0, X1, Math.PI, DP); if (!b.lotZ0) row('h', Z1, X0, X1, 0, DP); if (long) { row('v', X0, Z0 + (b.lotZ1 ? 1 : DP), Z1 - (b.lotZ0 ? 1 : DP), -Math.PI / 2, DP); row('v', X1, Z0 + DP, Z1 - (b.lotZ0 || b.lotZ1 ? 1 : DP), Math.PI / 2, DP); }
  }
  { const L = LOTS.gas.rect, z0 = L.z0, z1 = L.z1; row('v', VX[2] - wV(2) - wk, z0, z1, Math.PI / 2, DP); }

  /* البحر والكورنيش */
  { const z = HZ[3] - wH(3) - 21, sb = new B3(); sb.quad(V(-400, -1.1, z), V(400, -1.1, z), V(400, -1.7, z - 26), V(-400, -1.7, z - 26), V(0, 1, 0), null, col('#e3cf9c')); add(sb.mesh(mC, false));
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 260), new THREE.MeshStandardMaterial({ color: '#1f7fa3', roughness: .18, metalness: .1 })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -1.62, z - 145); sea.receiveShadow = false; g.add(sea); CITYROAD.sea = sea;
    const rl = new B3(), wh = col('#f1f0ea'), bl = col('#3d7ea6'); for (let x = -178; x < 178; x += 2.2) { if (x > LOTS.beach.a - 2 && x < LOTS.beach.b + 2) continue; rl.box(x, CURB, z + .4, .22, .95, .22, 0, wh); rl.box(x + 1.1, CURB + .78, z + .4, 2.2, .1, .14, 0, wh); rl.box(x + 1.1, CURB + .4, z + .4, 2.2, .06, .06, 0, bl); } for (const s of [-1, 1]) for (let k = 0; k < 10; k++) { const zz = HZ[3] - wH(3) - .9 - k * 2.1; rl.box(s * 175.8, CURB, zz, .34, .85, 2, 0, k % 2 ? wh : col('#c43f3a')); rl.box(s * 175.8, CURB, zz, .7, .22, 2, 0, col('#cfcbc0')); } add(rl.mesh(mC)); }

  /* بيتكم (أول المشوار) */
  { const ch = chunkOf(), C = ch.C, x = HOME.x, z = HZ[0] + wH(0) + wk, cr = col('#f0e4cf'), br = col('#9a5b3c'); C.box(x, CURB, z + 9.5, 13, 3.4, 9, 0, cr); C.box(x, CURB + 3.4, z + 9.5, 14, .22, 10, 0, col('#e8d9bd')); C.box(x - 1.5, CURB + 3.62, z + 10, 9, 3, 8, 0, cr); C.box(x - 1.5, CURB + 6.62, z + 10, 10, .25, 9, 0, br);
    const st = { tint: cr }; const W = (cx, y, w, h, c = 1) => { const n = V(0, 0, -1), zz = z + 4.98; ch.F.quad(V(cx + w / 2, y, zz), V(cx - w / 2, y, zz), V(cx - w / 2, y + h, zz), V(cx + w / 2, y + h, zz), n, fUV(c), cr, 1); }; W(x - 4, .5, 3.2, 3.2); W(x + 4, .5, 3.2, 3.2); W(x, .2, 2.6, 3.2, 3); { const zz = z + 5.98, n = V(0, 0, -1); for (const cx of [x - 4, x, x + 1.4]) ch.F.quad(V(cx + 1.4, 3.8, zz), V(cx - 1.4, 3.8, zz), V(cx - 1.4, 6.6, zz), V(cx + 1.4, 6.6, zz), n, fUV(1), cr, 1); }
    for (const [a, b] of [[-12.4, -1.6], [1.6, 12.4]]) { C.box(x + (a + b) / 2, CURB, z + .1, b - a, 1.15, .22, 0, cr); C.box(x + (a + b) / 2, CURB + 1.15, z + .1, b - a + .1, .1, .34, 0, br); } for (const s of [-1.6, 1.6]) C.box(x + s, CURB, z + .1, .4, 1.75, .4, 0, br); flush(ch); }

  /* الساحات */
  const lotFx = {}; for (const [id, L] of Object.entries(LOTS)) lot(id, L);
  function lot(id, L) {
    const q = L.rect, ch = chunkOf(), C = ch.C, S = L.side, v = L.ax === 'v', at = (d, a) => v ? [L.edge + S * d, a] : [a, L.edge + S * d], ry = v ? -S * Math.PI / 2 : (S > 0 ? Math.PI : 0), m = (L.a + L.b) / 2;
    // خطوط الركن
    if (id !== 'gas') { L.bays.forEach((b, k) => { const a = v ? b.z : b.x; for (const s of k ? [1.65] : [-1.65, 1.65]) { const [x0, z0] = at(L.depth - 7.4, a + s - .05), [x1, z1] = at(L.depth - 1.6, a + s + .05); rect(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), '#e9e8e0'); } const [bx, bz] = at(L.depth - 1.5, a); C.box(bx, 0, bz, v ? .16 : 1.9, .12, v ? 1.9 : .16, 0, col('#d8b52c')); }); }
    // الرصيف قدام الساحة: مدخل ومخرج بلون مختلف
    { const [x0, z0] = at(0, L.a + 1), [x1, z1] = at(WALK, L.b - 1); rect(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), '#8b8478', .008); }
    const wall = (d0, a0, d1, a1, h, c, t = .25) => { const [x0, z0] = at(d0, a0), [x1, z1] = at(d1, a1), l = Math.hypot(x1 - x0, z1 - z0); C.box((x0 + x1) / 2, 0, (z0 + z1) / 2, l, h, t, Math.atan2(-(z1 - z0), x1 - x0), c); };
    const facadeOn = (cell, a, w, y, h, d, n = 1) => { const [x0, z0] = at(d, a - w / 2), [x1, z1] = at(d, a + w / 2), N = v ? V(-S, 0, 0) : V(0, 0, -S), A = V(x0, y, z0), Q = V(x1, y, z1), cr = V().crossVectors(V().subVectors(Q, A), V(0, 1, 0)).dot(N) > 0, [p, t] = cr ? [A, Q] : [Q, A]; for (let i = 0; i < n; i++) { const e = (k, yy) => V(p.x + (t.x - p.x) * k, yy, p.z + (t.z - p.z) * k); ch.F.quad(e(i / n, y), e((i + 1) / n, y), e((i + 1) / n, y + h), e(i / n, y + h), N, fUV(cell), W1, .9); } };
    const sign = (txt, a, d, y, w, h, o) => { const t = signTex(txt, { w: 1024, h: Math.round(1024 * h / w), ...o }), mt = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0, roughness: .5 }), M = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt), [x, z] = at(d, a); M.position.set(x, y, z); M.rotation.y = ry; g.add(M); signs.push(mt); };
    const D = L.depth;
    if (id === 'cinema') { const [bx, bz] = at(D + 7, m), c = col('#c9bfae'); C.box(bx, 0, bz, v ? 14 : 34, 11, v ? 34 : 14, 0, c); for (let i = -2; i <= 2; i++) { const [cx, cz] = at(D - .25, m + i * 7); C.box(cx, 0, cz, .8, 11.2, .8, 0, col('#8a2a2f')); } facadeOn(10, m, 26, .3, 3.6, D - .06, 8); const [ax, az] = at(D - 1.1, m); C.box(ax, 4.2, az, v ? 2.4 : 24, .9, v ? 24 : 2.4, 0, col('#7a1f26'), true); sign(['سينما النجمة'], m, D - 1.2, 7.4, 13, 2.6, { bg: '#7a1f26', fg: '#ffe2a0' }); for (const k of [-11, 11]) sign(['يعرض الآن'], m + k, D - .08, 7.4, 4.2, 5.2, { bg: '#1d2a44', fg: '#f2e6c8' }); }
    if (id === 'food') { const [bx, bz] = at(D + 6, m), c = col('#d9c19a'); C.box(bx, 0, bz, v ? 12 : 30, 5.4, v ? 30 : 12, 0, c); facadeOn(12, m, 28, .5, 3.6, D - .06, 8); const [ax, az] = at(D - 1, m); C.box(ax, 4.3, az, v ? 2 : 30, .18, v ? 30 : 2, 0, col('#8a4b2f'), true); sign(['مطعم لمّة العيلة'], m, D - .1, 5.9, 12, 1.8, { bg: '#5b2f1c', fg: '#ffe8bf' }); }
    if (id === 'fair') { wall(D, L.a, D, m - 5, 2.6, col('#3f7f9e')); wall(D, m + 5, D, L.b, 2.6, col('#3f7f9e')); for (const k of [-5.6, 5.6]) { const [x, z] = at(D, m + k); C.box(x, 0, z, 1.6, 8, 1.6, 0, col('#e0b13a')); C.cyl(x, 8, z, 1.1, .1, 1.6, 8, col('#c43f3a')); } { const [gx, gz] = at(D + .05, m); for (let i = 0; i < 9; i++) C.box(gx, .82, gz - 4.2 + i * 1.05, .1, .12, 1.05, 0, col(i % 2 ? '#f2f2ee' : '#c43f3a')); for (const k of [-4.5, 4.5]) C.box(gx, 0, gz + k, .3, 1.05, .3, 0, col('#2b2f33')); }   // حاجز المدخل
      sign(['مدينة ملاهي الفرحة'], m, D - .9, 6.6, 9.8, 1.9, { bg: '#b8332f', fg: '#fff0b8' }); // عجلة باينة من بعيد
      const wg = new B3(), [wx, wz] = at(D + 16, m + 9); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, q0 = V(wx, 12 + Math.sin(a) * 9.5, wz + Math.cos(a) * 9.5); wg.box(q0.x, q0.y - .7, q0.z, 1.3, 1.3, 1.3, 0, col(['#3b7be0', '#d9412e', '#f2c14e', '#2f9e6a'][i % 4])); } add(wg.mesh(mC)); const ring = new THREE.Mesh(new THREE.TorusGeometry(9.5, .13, 6, 40), new THREE.MeshStandardMaterial({ color: '#e9e6dc', roughness: .5 })); ring.rotation.y = Math.PI / 2; ring.position.set(wx, 12, wz); g.add(ring); const sp = new B3(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI, d = V(0, Math.sin(a), Math.cos(a)).multiplyScalar(9.5), n = V(1, 0, 0), t = V().crossVectors(d, n).normalize().multiplyScalar(.09), c0 = V(wx, 12, wz); sp.quad(c0.clone().sub(d).sub(t), c0.clone().add(d).sub(t), c0.clone().add(d).add(t), c0.clone().sub(d).add(t), n, null, col('#e9e6dc')); sp.quad(c0.clone().sub(d).add(t), c0.clone().add(d).add(t), c0.clone().add(d).sub(t), c0.clone().sub(d).sub(t), n.clone().negate(), null, col('#e9e6dc')); } sp.box(wx, 0, wz - 3.4, .5, 12.6, .5, 0, col('#d8d4c8')); sp.box(wx, 0, wz + 3.4, .5, 12.6, .5, 0, col('#d8d4c8')); add(sp.mesh(mC)); }
    if (id === 'beach') { const [x0, z0] = at(D, m); C.box(x0, 0, z0 - .2, L.b - L.a, .5, .3, 0, col('#efe9da')); for (const k of [-15, -9, 9, 15]) { const [x, z] = at(D + 5 + (k % 2) * 2, m + k); C.cyl(x, -1.5, z, .05, .05, 2.7, 6, col('#eee')); C.cyl(x, 1.0, z, 1.7, .05, .7, 12, col(['#d9412e', '#3b7be0', '#f2c14e', '#2f9e6a'][(k + 15) % 4])); } sign(['شاطئ النورس'], m, D - .4, 4.2, 7.5, 1.5, { bg: '#1c6f96', fg: '#ffffff' }); for (const k of [-3.9, 3.9]) { const [x, z] = at(D - .3, m + k); C.box(x, 0, z, .22, 4.9, .22, 0, col('#f1f0ea')); } }
    // بيت الأهل (نسخة 187): عمارة سكنية بمدخل ومحل وساحة صغيرة قدامها
    if (id === 'inm' || id === 'inf') { const [bx, bz] = at(D + .1, m); building(ch, bx, bz, L.b - L.a - 1, 12, ry, id === 'inm' ? 6 : 7, id === 'inm' ? 4117 : 5231); const [ax, az] = at(D - .9, m); C.box(ax, 3.4, az, v ? 1.8 : 4.4, .16, v ? 4.4 : 1.8, 0, col('#e8dcc0'), true); for (const k of [-1.9, 1.9]) { const [x, z] = at(D - .25, m + k); C.box(x, 0, z, .34, 3.5, .34, 0, col('#d8c49a')); } sign([id === 'inm' ? 'عمارة الياسمين' : 'عمارة الفل'], m, D - 1.82, 3.62, 4.2, .72, { bg: '#2f4a3f', fg: '#ffe8bf' }); }
    if (id === 'gas') { // البنزينة: مظلة وطلمبات ومحل
      const [cx, cz] = at(9.5, m); C.box(cx, 5, cz, v ? 11 : 24, .7, v ? 24 : 11, 0, col('#e9ebec'), true); C.box(cx, 5.12, cz, v ? 11.1 : 24.1, .28, v ? 24.1 : 11.1, 0, col('#1f7a4a')); for (const k of [-7.5, 7.5]) { const [x, z] = at(9.5, m + k); C.box(x, 0, z, .45, 5, .45, 0, col('#dfe2e3')); C.box(x, 0, z, 1.2, .18, v ? 4.2 : 1.2, 0, col('#c9c6bc')); for (const s of [-1.1, 1.1]) { const px = v ? x : x + s, pz = v ? z + s : z; C.box(px, .18, pz, .62, 1.75, .82, 0, col('#1f7a4a')); C.box(px, 1.2, pz, .66, .5, .6, 0, col('#dfe6e8')); C.box(px, .5, pz, .7, .2, .2, 0, col('#22262a')); } }
      const [sx, sz] = at(D - 3.2, m); C.box(sx, 0, sz, v ? 6 : 26, 3.8, v ? 26 : 6, 0, col('#e6dfd0')); facadeOn(10, m, 22, .3, 2.7, D - 6.25, 7); sign(['بنزينة الطريق'], m, 3.85, 5.36, 9, .62, { bg: '#1f7a4a', fg: '#ffffff', border: false }); { // ورشة سمكرة ودوكو في طرف المحل (نسخة 200)
        const wa = m + 9.2, d0 = D - 6.46, q = (d, a, y, w, h, t, c) => { const [x, z] = at(d, a); C.box(x, y, z, v ? t : w, h, v ? w : t, 0, col(c)); }; q(d0, wa, 0, 4.4, 2.75, .06, '#1a1c20'); for (const k of [-2.3, 2.3]) q(d0 - .06, wa + k, 0, .24, 2.9, .24, '#c98a25'); q(d0 - .06, wa, 2.75, 4.9, .3, .3, '#c98a25'); q(d0 - .1, wa, 2.52, 4.4, .26, .12, '#8d9298');
        for (let i = 0; i < 3; i++) { q(d0 - .05, wa - 1.2, .75 + i * .55, 1.7, .05, .1, '#8a6a44'); for (let k = 0; k < 5; k++) q(d0 - .08, wa - 1.9 + k * .33, .8 + i * .55, .16, .16 + ((i * 5 + k * 3) % 4) * .06, .1, ['#a8332b', '#2f5f9e', '#c98a25', '#dfe3e4', '#3f7f4e'][(i * 2 + k) % 5]); } q(d0 - .08, wa + 1.1, .3, .9, 1.0, .1, '#a8332b'); for (let k = 0; k < 4; k++) q(d0 - .15, wa + 1.1, .36 + k * .23, .8, .03, .04, '#dfe3e4');
        for (const [a, n] of [[2.95, 4], [3.6, 3]]) { const [x, z] = at(d0 - .5, wa + a); for (let i = 0; i < n; i++) C.cyl(x, i * .21, z, .32, .32, .19, 14, col(i % 2 ? '#232427' : '#1b1c1e')); }
        sign(['ورشة الأسطى حمادة · سمكرة ودوكو'], wa, d0 - .28, 3.32, 4.9, .55, { bg: '#1d3f6e', fg: '#ffe08a', border: false }); const [sx, sz] = at(d0 - 3.6, wa), [mx, mz] = at(d0 - .9, wa - 3); L.shop = { x: sx, z: sz, mx, mz, yaw: v ? -S * Math.PI / 2 : 0 }; } L.pumps = [-7.5, 7.5].map(k => { const [x, z] = at(9.5, m + k); return { x, z }; }); }
    flush(ch);
  }
  add(mk.mesh(mkM, false));

  /* أعمدة النور والشجر والحاجات اللي في الشارع */
  const lamps = [], trees = [], fur = new B3();
  for (const s of segs) { const M = isMain(s.ax, s.i), h = HW(M), P = (a, o) => s.ax === 'v' ? [VX[s.i] + o, a] : [a, HZ[s.i] + o], clear = (a, o) => { const [x, z] = P(a, o); return !Object.keys(LOTS).some(id => { const q = LOTS[id].rect; return x > q.x0 - 1 && x < q.x1 + 1 && z > q.z0 - 1 && z < q.z1 + 1; }) && !(s.ax === 'h' && s.i === 0 && o > 0 && Math.abs(a - HOME.x) < 8); };
    if (M) for (let a = s.a + 14, k = 0; a < s.b - 10; a += 13, k++) { const [x, z] = P(a, 0); if (k % 2) trees.push({ kind: 'palm', x, y: .2, z, s: .85 + r() * .2, ry: r() * 6 }); else lamps.push({ x, z, y: .2, ry: s.ax === 'v' ? 0 : Math.PI / 2, dbl: 1 }); post(x, z, k % 2 ? .24 : .17, k % 2 ? 'tree' : 'pole'); }
    for (const sd of [-1, 1]) { let k = 0; for (let a = s.a + 8 + (sd > 0 ? 6 : 0); a < s.b - 7; a += 12.5, k++) { if (!clear(a, sd * (h + .8))) continue; const [x, z] = P(a, sd * (h + .75)); if (!M && k % 2 === 0) lamps.push({ x, z, y: CURB, ry: s.ax === 'v' ? (sd > 0 ? -Math.PI / 2 : Math.PI / 2) : (sd > 0 ? Math.PI : 0) }); else trees.push({ kind: r() < .7 ? 'ficus' : 'oak', x, y: CURB, z, s: .95 + r() * .35, ry: r() * 6 }); post(x, z, !M && k % 2 === 0 ? .15 : .2, !M && k % 2 === 0 ? 'pole' : 'tree'); if (r() < .3) { const [bx, bz] = P(a + 3, sd * (h + .8)); fur.cyl(bx, CURB, bz, .2, .24, .8, 10, col('#3f5f46')); post(bx, bz, .23, 'bin'); } if (r() < .22) { const [bx, bz] = P(a + 5.5, sd * (h + 1)), ry = s.ax === 'v' ? Math.PI / 2 : 0; { const v = s.ax === 'v'; rectS(bx - (v ? .2 : .75), bx + (v ? .2 : .75), bz - (v ? .75 : .2), bz + (v ? .75 : .2), 'bench'); } fur.box(bx, CURB + .38, bz, 1.5, .06, .42, ry, col('#7a5334')); for (const q of [-.6, .6]) fur.box(bx + (s.ax === 'v' ? 0 : q), CURB, bz + (s.ax === 'v' ? q : 0), .07, .38, .36, ry, col('#2d2f33')); } } } }
  // كشك
  for (const [x, z, ry] of [[-13, -140.5, 0], [12.4, -270, Math.PI / 2], [-60, -10, 0]]) { fur.box(x, CURB, z, 2.6, 2.3, 1.9, ry, col('#2f6f9e')); { const a = ry ? .95 : 1.3, b = ry ? 1.3 : .95; rectS(x - a, x + a, z - b, z + b, 'kiosk'); } fur.box(x, CURB + 2.3, z, 3.4, .1, 2.7, ry, col('#e8e2d2')); }
  add(fur.mesh(mC)); plantTrees(trees, g);
  // عمود النور
  const lp = new B3(), dk = col('#5a6066'), lg = new B3(); lp.cyl(0, 0, 0, .11, .06, 7.4, 8, dk); lp.box(0, 0, 0, .34, .5, .34, 0, dk); lp.box(0, 7.3, .85, .07, .07, 1.8, 0, dk); lp.box(0, 7.22, 1.8, .24, .12, .7, 0, dk); lg.box(0, 7.18, 1.8, .2, .04, .6, 0, W1, true);
  const lpM = lp.mesh(mG).geometry, lgM = lg.mesh(mG).geometry, all = lamps.flatMap(l => l.dbl ? [{ ...l, ry: l.ry + Math.PI / 2 }, { ...l, ry: l.ry - Math.PI / 2 }] : [l]), Im = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); g.add(m); return m; };
  const headM = new THREE.MeshStandardMaterial({ color: '#f4efe2', emissive: '#ffd9a0', emissiveIntensity: 0 }), A = Im(lpM, mG, all.length), Bm = Im(lgM, headM, all.length); A.castShadow = true;
  const pc = document.createElement('canvas'); pc.width = pc.height = 128; { const x = pc.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,206,140,1)'); q.addColorStop(.5, 'rgba(255,186,110,.42)'); q.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }
  const poolM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .3, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), pools = Im(new THREE.PlaneGeometry(15, 15).rotateX(-Math.PI / 2), poolM, all.length); pools.visible = false; pools.renderOrder = 3;
  all.forEach((l, i) => { const m = new THREE.Matrix4().makeRotationY(l.ry); m.setPosition(l.x, l.y, l.z); A.setMatrixAt(i, m); Bm.setMatrixAt(i, m); pools.setMatrixAt(i, new THREE.Matrix4().makeTranslation(l.x + Math.sin(l.ry) * 1.8, .03, l.z + Math.cos(l.ry) * 1.8)); }); [A, Bm, pools].forEach(m => m.computeBoundingSphere());

  /* الإشارات الضوئية: عمود بعد التقاطع وذراع فوق الحارة */
  const sp = new B3(), heads = []; const blk = col('#1b1d20');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) if (hasSignal(i, j)) for (const [dx, dz] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) {
    const ax = dx ? 'h' : 'v'; const ni = i - dx, nj = j + dz * 1; if (ax === 'v' ? (nj < 0 || nj > 3) : (ni < 0 || ni > 2)) continue;    // فيه شارع جاي من الناحية دي
    const hc = ax === 'v' ? wH(j) : wV(i), h = ax === 'v' ? wV(i) : wH(j), rx = -dz, rz = dx, fx = VX[i] + dx * (hc + .9), fz = HZ[j] + dz * (hc + .9);
    // لو مفيش شارع بعد التقاطع العمود بيبقى على الرصيف اللي قدام
    const px = fx + rx * (h + .7), pz = fz + rz * (h + .7), arm = isMain(ax, ax === 'v' ? i : j) ? 5.2 : 4.6, hx = px - rx * arm, hz = pz - rz * arm, ry = Math.atan2(-dx, -dz);
    sp.cyl(px, CURB, pz, .1, .08, 5.9, 8, dk); post(px, pz, .13, 'pole'); sp.box((px + hx) / 2, 5.7, (pz + hz) / 2, arm, .1, .1, ax === 'v' ? 0 : Math.PI / 2, dk);
    for (const [cx, cy, cz] of [[hx, 5.05, hz], [px, 2.7, pz]]) { sp.box(cx - dx * .05, cy, cz - dz * .05, .42, 1.2, .3, ry, blk); for (let q = 0; q < 3; q++) heads.push({ x: cx - dx * .22, y: cy + .98 - q * .38, z: cz - dz * .22, i, j, ax, q, ry }); }
  }
  add(sp.mesh(mC)); const HM = Im(new THREE.CircleGeometry(.145, 16), new THREE.MeshBasicMaterial({ toneMapped: false }), heads.length); HM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(heads.length * 3), 3); heads.forEach((h, k) => { const m = new THREE.Matrix4().makeRotationY(h.ry); m.setPosition(h.x, h.y, h.z); HM.setMatrixAt(k, m); }); HM.computeBoundingSphere();
  const ON = [col('#ff2a1f'), col('#ffb31f'), col('#27e07a')], OFF = [col('#3a0f0d'), col('#3a2a0c'), col('#0c3320')]; let sigKey = '';
  function signals(t) { const key = heads.map(h => h.q ? '' : signalAt(h.i, h.j, h.ax, t)).join(''); if (key === sigKey) return; sigKey = key; heads.forEach((h, k) => { const s = signalAt(h.i, h.j, h.ax, t), on = (h.q === 0 && s === 0) || (h.q === 1 && s === 1) || (h.q === 2 && s === 2); HM.setColorAt(k, on ? ON[h.q] : OFF[h.q]); }); HM.instanceColor.needsUpdate = true; }

  // يافطات أسامي الشوارع
  const NAMES = { v: ['شارع الورد', 'شارع التحرير', 'شارع الجامعة'], h: ['شارع بيتنا', 'شارع السوق', 'شارع النيل', 'كورنيش البحر'] };
  function night(n) { U.value = n ? 1 : 0; headM.emissiveIntensity = n ? 3 : 0; pools.visible = !!n; signs.forEach(m => { m.emissiveIntensity = n ? .85 : 0; }); }
  return (CITY = { g, night, signals, lampsAt: all.map(l => [l.x + Math.sin(l.ry) * 1.8, l.z + Math.cos(l.ry) * 1.8]), sigsAt: heads.map(h => [h.x, h.z, h.y, Math.sin(h.ry), Math.cos(h.ry)]), sigC: HM.instanceColor, mP, mkM, NAMES, segs, mats: { mF, mS, mC, road: CITYROAD.mat, sea: CITYROAD.sea } });
}
const CITYROAD = {}, signs = [];
