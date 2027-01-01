// 🥘 شكل الأكل بجد (نسخة 232): كل صنف حتت حقيقية لونها بيتغيّر وهي بتستوي، ومية وزيت بيغلوا، وبيض بياضه بيجمد، وبخار. من غير أي صورة من برّه
import * as THREE from 'three';
import { V, cl, sm, rng, std, tex, GLSL } from './chorelib.js?v=261';

const uT = { value: 0 }; export const foodClock = dt => { uT.value = (uT.value + dt) % 900; };
const mv = o => { o.userData.mv = o.userData.noBatch = 1; return o; }, C = c => new THREE.Color(c), _c = new THREE.Color(), _m = new THREE.Matrix4(), _p = V(), _s = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
export const lump = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, k[0], k[1], k[2]); } g.computeVertexNormals(); return g; };
export const lathe = (P, n = 40) => { const g = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(p[0], p[1])), n), w = P.length, I = []; const at = g.index.array, z = i => { if (i >= n * w) i -= n * w; return i; }; for (let t = 0; t < at.length; t += 3) { const a = z(at[t]), b = z(at[t + 1]), c = z(at[t + 2]), ax = i => P[i % w][0] === 0; const A = ax(a) ? a % w : a, B = ax(b) ? b % w : b, D = ax(c) ? c % w : c; if (A !== B && B !== D && A !== D) I.push(A, B, D); } g.setIndex(I); return g; };
const soft = (w, h, d, r = .22, seg = 2) => { const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg); return lump(g, (x, y, z) => { const k = 1 - r * (Math.pow(Math.abs(x) / (w / 2), 3) * Math.pow(Math.abs(y) / (h / 2), 3) + Math.pow(Math.abs(y) / (h / 2), 3) * Math.pow(Math.abs(z) / (d / 2), 3) + Math.pow(Math.abs(x) / (w / 2), 3) * Math.pow(Math.abs(z) / (d / 2), 3)) / 1.6; return [x * k, y * k, z * k]; }); };

/* ================= الأصناف ================= */
// geo، n: كام حتة، r: نص قطرها على الأرض، h: تخانتها، fl: بتعوم قد إيه، ramp: لونها [نيّ، نص، مستوي، زيادة، فحم]، wet: لونها لو مسلوقة
const penne = () => { const L = .036, R = .0058, g = new THREE.CylinderGeometry(R, R, L, 9, 3, true); g.rotateZ(Math.PI / 2); return lump(g, (x, y, z) => { const e = Math.abs(x) > L * .49 ? Math.sign(x) : 0; return [x + (e ? y * .9 : 0), y * 1.0, z]; }); };
// ورك فراخ: لحم مليان ناحية، وبيرفع لحد العضمة اللي طالعة وليها راس
const drum = () => { const P = [[-.0465, 0], [-.0462, .0034], [-.0440, .0058], [-.0415, .0056], [-.0392, .0040], [-.0350, .0036], [-.0262, .0040], [-.0250, .0066], [-.0215, .0092], [-.0120, .0128], [0, .0178], [.0120, .0214], [.0225, .0222], [.0325, .0190], [.0390, .0125], [.0418, .0058], [.0424, 0]], g = lathe(P.map(p => [p[1], p[0]]), 26); g.rotateZ(-Math.PI / 2); return lump(g, (x, y, z) => { const m = x > -.024 ? 1 : 0, n = 1 + m * (.07 * Math.sin(x * 210 + z * 90) * Math.sin(y * 170 + 1) + .05 * Math.sin(z * 130)); return [x + (m ? 0 : (y > 0 ? .0006 : 0)), y * n * (m ? .90 : 1) + x * x * 3 * m, z * n * (m ? 1.06 : .9)]; }); };
const arc = () => { const g = new THREE.CylinderGeometry(.017, .017, .010, 7, 1, false, 0, 1.05); g.translate(-.012, 0, -.008); return g; };
export const SP = {
  onion: { n: 46, geo: () => { const g = soft(.0135, .0048, .0115, .3, 3); return lump(g, (x, y, z) => [x, y + .0022 - x * x * 26, z]); }, r: .0072, h: .0052, fl: .85, wet: ['#efeddc', '#eee6c4', '#ead9a6', '#c99a55', '#1c120c'], ramp: ['#f0eee0', '#ecdfb2', '#d79a45', '#7f4215', '#170f0b'], shine: .32 },
  tomato: { n: 42, geo: () => soft(.0152, .0132, .0152, .24, 4), r: .0085, h: .0125, fl: .6, ramp: ['#d8432a', '#c93a1f', '#b8331a', '#74210f', '#1b0f0c'], shine: .18, melt: .5 },
  potato: { n: 28, geo: () => soft(.0190, .0170, .0190, .17, 4), r: .0108, h: .0165, fl: .45, wet: ['#f1df9c', '#efdc92', '#ead07c', '#b9904f', '#2a1c12'], ramp: ['#f2e0a0', '#f0cd6a', '#dd9a30', '#8d4d1a', '#1d130c'], shine: .42 },
  fries: { n: 38, geo: () => soft(.074, .0112, .0112, .22, 2), r: .013, long: .034, h: .0108, fl: .8, ramp: ['#f3e2a6', '#f2d070', '#e29f31', '#935019', '#1d130c'], shine: .40 },
  pasta: { n: 74, geo: penne, r: .0092, long: .016, h: .0112, fl: .35, grow: 1.24, wet: ['#e3b566', '#ecc98a', '#f0cf96', '#c9925a', '#24160e'], ramp: ['#e3b566', '#e8bf78', '#d59a50', '#7f4418', '#1b110b'], shine: .34, side: 2 },
  rice: { n: 520, geo: () => { const g = new THREE.SphereGeometry(1, 6, 4); g.scale(.0043, .00145, .0015); return g; }, r: .003, h: .0026, fl: .5, grow: 1.35, wet: ['#f3eee0', '#eddfc4', '#dcb888', '#a56c37', '#20140d'], ramp: ['#f3eee0', '#ead6b0', '#c99255', '#7a4317', '#1a100a'], shine: .45, bed: 1 },
  lentil: { n: 110, geo: () => { const g = new THREE.SphereGeometry(1, 8, 5); g.scale(.0031, .0014, .0031); return g; }, r: .003, h: .0026, fl: .5, grow: 1.25, wet: ['#7d5a33', '#6f4c29', '#5f3d20', '#4a2c16', '#17100b'], ramp: ['#7d5a33', '#6f4c29', '#5f3d20', '#4a2c16', '#17100b'], shine: .45, bed: 1 },
  chicken: { n: 4, geo: drum, r: .024, long: .040, h: .040, fl: .92, wet: ['#e8b19c', '#ead2b4', '#e6cda6', '#c79d68', '#2a1a10'], ramp: ['#e8b19c', '#e0b888', '#c98a45', '#7a4117', '#1a100a'], shine: .34 },
  leaf: { n: 150, geo: () => { const g = new THREE.PlaneGeometry(.0085, .0060, 2, 1).rotateX(-Math.PI / 2); return lump(g, (x, y, z) => [x, y + x * x * 40, z]); }, r: .004, h: .001, fl: 1, wet: ['#4c9a2c', '#3a7322', '#2d5a1a', '#24421a', '#10140b'], ramp: ['#4c9a2c', '#3a7322', '#2d5219', '#2b3315', '#10110a'], shine: .3, side: 2 },
  garlic: { n: 44, geo: () => soft(.0056, .0030, .0050, .25, 1), r: .004, h: .003, fl: .9, ramp: ['#f4eccf', '#ecd08a', '#cf8f3a', '#7a4214', '#150e0a'], wet: ['#f4eccf', '#ecd08a', '#cf8f3a', '#7a4214', '#150e0a'], shine: .3 },
};
const RC = {}; const ramp = (id, k) => RC[id + k] || (RC[id + k] = (SP[id][k] || SP[id].ramp).map(C));
const GT = [0, .45, 1, 1.45, 1.9];
export function doneCol(out, id, g, wet) { const R = ramp(id, wet ? 'wet' : 'ramp'); let i = 0; while (i < 3 && g > GT[i + 1]) i++; return out.copy(R[i]).lerp(R[i + 1], cl((g - GT[i]) / (GT[i + 1] - GT[i]), 0, 1)); }
// خامة الأكل: لون كل حتة لوحدها، وفوقه بقع تحمير وحبيبات، ولمعة الزيت
const foodMats = {}, geos = {};
export const geoOf = id => geos[id] || (geos[id] = SP[id].geo());
export function foodMat(id) {
  if (foodMats[id]) return foodMats[id]; const m = std('#ffffff', SP[id].shine + .12, 0, { side: SP[id].side || 0 });
  m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vP; varying float vI;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvP = position;\n#ifdef USE_INSTANCING\nvI = fract(sin(dot(instanceMatrix[3].xz, vec2(1.,1.)) * 0. + float(gl_InstanceID) * 12.9898) * 43758.5453);\n#else\nvI = .37;\n#endif`); s.fragmentShader = `varying vec3 vP; varying float vI;\n${GLSL}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float lum = dot(diffuseColor.rgb, vec3(.3,.6,.1)); float n = cN(vP.xz*190. + vP.y*130. + vI*31.), n2 = cN(vP.xy*620. + vI*17.); float br = smoothstep(.55,.12,lum); vec3 dk = diffuseColor.rgb * vec3(.58,.44,.34); diffuseColor.rgb = mix(diffuseColor.rgb, dk, smoothstep(.46,.86,n)*(.18 + .55*br)); diffuseColor.rgb *= .90 + .20*n2;${id === 'chicken' ? ' float bn = smoothstep(-.0236,-.0258, vP.x + (n2-.5)*.0025); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.78,.64)*mix(.55,1.,smoothstep(.02,.4,lum))*(.9+.1*n2), bn); float sk = smoothstep(.52,.60,cN(vP.xz*70.+vI*9.)); diffuseColor.rgb *= 1. - sk*.10*(1.-bn);' : ''} }`); }; m.customProgramCacheKey = () => id === 'chicken' ? 'foodc' : 'food'; return (foodMats[id] = m);
}

/* ================= حتت صنف جوه الحلة ================= */
export function pieces(id, parent, count) {
  const D = SP[id], n = count || D.n, M = mv(new THREE.InstancedMesh(geoOf(id), foodMat(id), n)); M.frustumCulled = false; M.castShadow = n <= 80; M.receiveShadow = true; M.setColorAt(0, C('#fff')); parent.add(M);
  const R = rng(id.length * 77 + n), L = Array.from({ length: n }, (_, i) => ({ x: 0, y: -1, z: 0, vx: 0, vy: 0, vz: 0, q: new THREE.Quaternion().setFromEuler(_e.set((R() - .5) * (D.bed ? 3 : .7), R() * 6.28, (R() - .5) * (D.bed ? 3 : D.long ? .22 : .7))), w: 0, h: R(), c: .86 + R() * .28, br: (R() - .5), s: .86 + R() * .28, st: 0, t: 0, ph: R() * 6.28 }));   // st: 0 لسه، 1 بتقع، 2 في الحلة، 3 اتغرفت
  let sig = '';
  const O = {
    id, M, L, D, live: 0,
    hide() { M.visible = false; L.forEach(p => { p.st = 0; }); O.live = 0; }, dispose() { parent.remove(M); M.dispose(); },
    // كلهم في مكانهم على طول (لما ندخل نلاقي الحلة شغالة)
    settle(rad) { M.visible = true; L.forEach(p => { const a = R() * 6.28, r = Math.sqrt(R()) * (rad - D.r); p.x = Math.cos(a) * r; p.z = Math.sin(a) * r; p.vx = p.vz = p.vy = 0; p.st = 2; p.y = -1; }); O.live = n; for (let k = 0; k < 6 && !D.bed; k++) O.apart(rad); },
    // بتنزل من حرف الطبق (from) جوه الحلة
    drop(from, rad, dur = .9) { M.visible = true; L.forEach((p, i) => { if (p.st >= 2) return; p.st = 1; p.t = -(i / n) * dur - R() * .1; const a = R() * 6.28, r = Math.sqrt(R()) * (rad - D.r) * .92; p.tx = Math.cos(a) * r; p.tz = Math.sin(a) * r; p.fx = from.x + (R() - .5) * .05; p.fy = from.y + (R() - .5) * .012; p.fz = from.z + (R() - .5) * .05; p.x = p.fx; p.y = p.fy; p.z = p.fz; }); },
    apart(rad) { if (D.bed || n > 90 || D.h < .002) return; const k = D.r * 1.65; for (let i = 0; i < n; i++) { const a = L[i]; if (a.st !== 2) continue; for (let j = i + 1; j < n; j++) { const b = L[j]; if (b.st !== 2 || Math.abs(a.h - b.h) > .34) continue; const dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz; if (d2 > k * k || d2 < 1e-9) continue; const d = Math.sqrt(d2), f = (k - d) / d * .25; a.x -= dx * f; a.z -= dz * f; b.x += dx * f; b.z += dz * f; } const r = Math.hypot(a.x, a.z), m = rad - (D.long ? D.r * .5 : D.r); if (r > m) { a.x *= m / r; a.z *= m / r; } } },
    // P: { rad, floor, lvl: وش المية أو -1، bo: غليان، g: استواء، wet, tint, tk, sp: المعلقة {x,z,vx,vz,on}, W: دوران, pile: ارتفاع الأرضية اللي تحتهم }
    tick(dt, P) {
      if (!M.visible) return 0; let hit = 0; const g = P.g, melt = D.melt && P.br ? 1 - D.melt * P.br : 1, grow = 1 + ((D.grow || 1) - 1) * cl(g, 0, 1), per = Math.max(6, Math.PI * P.rad * P.rad * .72 / (D.r * D.r * (D.long ? D.long / D.r : 1) * 3.6)), live = O.live, layers = Math.max(1, live / per), pile = Math.min(P.max || .06, layers * D.h * .78 * grow), S = P.sp;
      for (let i = 0; i < n; i++) {
        const p = L[i]; if (p.st === 1) {
          p.t += dt; if (p.t > 0) { const T = .26, k = Math.min(1, p.t / T), yl = P.lvl > 0 ? P.lvl : P.floor + D.h; p.x = p.fx + (p.tx - p.fx) * k; p.z = p.fz + (p.tz - p.fz) * k; p.y = p.fy + (yl - p.fy) * k * k; p.q.multiply(_q2.setFromEuler(_e.set(dt * 7, dt * 4, 0))); if (k >= 1) { p.st = 2; O.live++; hit++; p.vy = 0; p.vx = (p.tx - p.fx) * .8; p.vz = (p.tz - p.fz) * .8; } }
        } else if (p.st === 2) {
          // المعلقة بتزق اللي قدامها، والباقي بيلف معاها
          if (S && S.on) { const dx = p.x - S.x, dz = p.z - S.z, R0 = .030 + D.r, d = Math.hypot(dx, dz); if (d < R0) { const f = (1 - d / R0) * .8, sp = Math.hypot(S.vx, S.vz); p.vx += (S.vx * 1.05 + dx / (d + 1e-4) * (.05 + sp * .5)) * f * Math.min(1, dt * 26); p.vz += (S.vz * 1.05 + dz / (d + 1e-4) * (.05 + sp * .5)) * f * Math.min(1, dt * 26); if (sp > .05) { p.w = Math.min(9, p.w + sp * dt * 160 * f); if (Math.random() < dt * sp * 9) p.h = Math.random(); } } }
          const W = P.W || 0; const fr = Math.exp(-dt * (P.lvl > 0 ? 3.2 : 9)); p.vx *= fr; p.vz *= fr; if (S && S.on || Math.abs(W) > .05) { const r2 = Math.hypot(p.x, p.z) / P.rad; if (r2 > .35) { const f = (r2 - .35) * dt * 3.4 / P.rad; p.vx -= p.x * f * .55; p.vz -= p.z * f * .55; } } if (P.bo > .05) { p.vx += (Math.random() - .5) * P.bo * dt * 2.6; p.vz += (Math.random() - .5) * P.bo * dt * 2.6; }
          p.x += (p.vx - W * p.z) * dt; p.z += (p.vz + W * p.x) * dt; const r = Math.hypot(p.x, p.z); let ex = D.r; if (D.long && r > .01) { _p.set(1, 0, 0).applyQuaternion(p.q); ex = Math.abs(_p.x * p.x + _p.z * p.z) / r * D.long * 1.12 * grow + D.h * .6 * grow; } const m = Math.max(.004, P.rad - ex); if (r > m) { p.x *= m / r; p.z *= m / r; }
          const dry = P.floor + D.h * .5 + p.h * Math.max(0, pile - D.h * .4) + (P.base || 0) - (D.bed ? r * r * (P.base > .008 ? .22 * P.base / (P.rad * P.rad) : .9) : 0); let y = dry; if (P.lvl > 0) { const top = P.lvl - D.h * (.5 - .33 * D.fl) * grow + Math.sin(uT.value * (3 + P.bo * 9) + p.ph) * (.0006 + .0026 * P.bo); if (p.h > 1 - D.fl * .8) y = Math.max(dry, top); else y = Math.min(Math.max(dry, P.floor + D.h * .5), Math.max(dry, top)); }
          p.y = p.y < 0 ? y : p.y + (y - p.y) * Math.min(1, dt * 9);
          if (p.w > .02) { p.w *= Math.exp(-dt * 5); p.q.premultiply(_q2.setFromEuler(_e.set(p.w * dt * (p.br > 0 ? 1 : -1), p.w * dt * .8, p.w * dt * .4))); }
          if (D.long && p.st === 2) { _p.set(1, 0, 0).applyQuaternion(p.q); if (Math.abs(_p.y) > .12) { _s.set(_p.x, _p.y * .9, _p.z).normalize(); p.q.premultiply(_q2.setFromUnitVectors(_p, _s)); } }   // الطويلة بتنام، فطرفها ميعدّيش من القاع
        }
        const k = p.st === 0 || p.st === 3 || p.st === 1 && p.t <= 0 ? 0 : p.s * grow * melt; M.setMatrixAt(i, _m.compose(_p.set(p.x, p.y, p.z), p.q, _s.set(k, k, k)));
      }
      M.instanceMatrix.needsUpdate = true; if (!D.bed && live < 80 && (P.fr || 0) % 2 === 0) O.apart(P.rad);
      const sg = `${Math.round(g * 40)}|${P.wet ? 1 : 0}|${Math.round((P.tk || 0) * 20)}`; if (sg !== sig) { sig = sg; for (let i = 0; i < n; i++) { const p = L[i]; doneCol(_c, id, Math.max(0, g + p.br * .34 * Math.min(1, g * 1.4)), P.wet); if (P.tk) _c.lerp(P.tint, P.tk * (.75 + p.br * .4)); _c.multiplyScalar(p.c); M.setColorAt(i, _c); } M.instanceColor.needsUpdate = true; }
      return hit;
    },
    // بيشيل نسبة منهم (الغرف)
    take(k) { let left = Math.round(n * k), out = 0; const Q = L.filter(p => p.st === 2).sort((a, b) => b.h - a.h); while (Q.length > left) { Q.shift().st = 3; out++; } O.live = Q.length; return out; },
  }; O.hide(); return O;
}

/* ================= الرز لما يشرب المية: وش كله حبوب ================= */
export function riceBed(parent) {
  const u = { uR: { value: .1 }, uK: { value: 0 } }, m = std('#cfa876', .55); m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = 'varying vec2 vQ; uniform float uR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position.xz*uR;'); s.fragmentShader = `varying vec2 vQ; uniform float uK; float gH;\n${GLSL}
vec3 gGr(vec2 p, float o){ vec2 i = floor(p), f = fract(p); float b = 0., id = 0.; for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) { vec2 g = vec2(float(x),float(y)); float h = cH(i+g+o), a = h*6.283; vec2 d = g + vec2(cH(i+g+o+7.3), cH(i+g+o+3.1))*.8+.1 - f; float le = h < .13 ? 1. : 0.; d = mat2(cos(a),-sin(a),sin(a),cos(a))*d; d *= mix(vec2(.92,2.5), vec2(1.15,1.15), le); float q = 1. - dot(d,d)*1.25; q *= .75 + .25*cH(i+g+o+5.); if (q > b) { b = q; id = le > .5 ? -1. : cH(i+g+o+11.); } } return vec3(b, id, 0.); }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 a = gGr(vQ*265., 0.), b = gGr(vQ*255. + 31.7, 19.); float t = step(a.x, .22); vec3 g = mix(a, b*vec3(.72,1.,1.), t); gH = sqrt(max(g.x,0.))*.0016 - t*.0006; vec3 c = diffuseColor.rgb; vec3 rc = mix(c*1.12+.05, c*.86, max(g.y,0.)); if (g.y < 0.) rc = vec3(.17,.085,.040); float n = cN(vQ*40.); rc *= .86+.26*n; rc = mix(rc, rc*vec3(.45,.33,.25), uK*smoothstep(.3,.8,n)); diffuseColor.rgb = rc*mix(.40, 1., smoothstep(.0,.55,g.x)); }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); vec3 R1 = cross(dy, normal), R2 = cross(normal, dx); float dt = dot(dx, R1); vec3 gd = sign(dt)*(dFdx(gH)*R1 + dFdy(gH)*R2); normal = normalize(abs(dt)*normal - clamp(gd, -abs(dt)*1.1, abs(dt)*1.1)); }`); }; m.customProgramCacheKey = () => 'ricebed';
  const g = lump(new THREE.RingGeometry(.0001, 1, 44, 12).rotateX(-Math.PI / 2), (x, y, z) => { const r = Math.hypot(x, z); return [x, (1 - r * r * .22) + .10 * Math.sin(x * 5 + 1) * Math.cos(z * 4) + .05 * Math.sin(x * 11 - z * 9), z]; }), o = mv(new THREE.Mesh(g, m)); o.receiveShadow = true; o.visible = false; parent.add(o);
  return { o, m, u, top: (x, z) => o.position.y + o.scale.y * (1 - (x * x + z * z) / (u.uR.value * u.uR.value) * .22), set(r, h) { u.uR.value = r; o.scale.set(r, h, r); } };
}

/* ================= المية والزيت والصلصة ================= */
// قرص بيتعمل عليه كل حاجة: لون، شفافية، بقاليل غليان بتكبر وتفرقع، ورغوة زيت حوالين الحتت
export function liquid(parent) {
  const N = 24, da = new Uint8Array(N * N * 4), dt_ = new THREE.DataTexture(da, N, N); dt_.magFilter = dt_.minFilter = THREE.LinearFilter; dt_.needsUpdate = true;
  const u = { uT, uB: { value: 0 }, uF: { value: 0 }, uE: { value: 1 }, uR: { value: .1 }, uD: { value: dt_ }, uC2: { value: C('#fff') }, uG: { value: 0 }, uW: { value: 0 }, uO: { value: 0 } };   // uB غليان، uF قلي، uE مغطي قد إيه، uG حبيبات، uO بقع زيت على الوش
  const m = std('#ffffff', .07, 0, { transparent: true, opacity: .5, depthWrite: false }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = 'varying vec2 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position.xz;');
    s.fragmentShader = `varying vec2 vQ; uniform float uT, uB, uF, uE, uR, uG, uW, uO; uniform sampler2D uD; uniform vec3 uC2; float gH, gA, gFo;\n${GLSL}
vec2 cBub(vec2 p, float rate){ vec2 i = floor(p), f = fract(p); vec2 b = vec2(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g = vec2(float(x),float(y)); float h = cH(i+g), t = uT*rate*(.7+h*.8) + h*19.; float k = fract(t), c = floor(t); vec2 o = vec2(cH(i+g+c*1.7), cH(i+g+c*2.3+9.))*.7+.15; float r = (.16+.34*cH(i+g+c+3.))*sqrt(k)*step(k,.86); vec2 d = g + o - f; float q = 1. - dot(d,d)/(r*r+1e-5); if (q > 0. && r > .03) { b.x = max(b.x, sqrt(q)*r); b.y = max(b.y, smoothstep(.55,0.,q)*smoothstep(0.,.10,q)); } } return b; }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float r = length(vQ)/uR; float ang = atan(vQ.y, vQ.x); float edge = uE*(1. + .10*sin(ang*3.+1.)+.07*sin(ang*7.+uE*9.)); gA = uE > .97 ? 1. : smoothstep(edge, edge-.07, r); vec2 dn = texture2D(uD, vQ/uR*.5+.5).rg; float den = dn.r;
 float w1 = cN(vQ*95. + vec2(uT*.55, -uT*.4)), w2 = cN(vQ*160. - vec2(uT*.7, uT*.3)); vec2 fl = vQ + vec2(sin(uT*1.3+vQ.y*60.), cos(uT*1.1+vQ.x*60.))*.0016*uB;
 vec2 b1 = uB > .02 ? cBub(fl*(72.-uB*26.), 1.2+uB*1.9) * smoothstep(1.03-uB*.95, 1.10-uB*.9, .35 + .65*cN(fl*34.+floor(uT*.7)*.0) + uB*.3) : vec2(0.); vec2 b2 = uF > .02 ? cBub(vQ*230., 4.5) : vec2(0.); float fz = uF * smoothstep(.10,.55, den + (w1-.5)*.35);
 gH = (w1*.4 + w2*.25)*.0006*(1.+uB*2.+uW*2.) + b1.x*.0042 + b2.x*.0016*fz; gFo = max(b1.y*.55*uB, fz*(.30 + b2.y*.7 + b2.x*.6));
 float gr = cN(vQ*420.), g2 = cN(vQ*130.+3.); diffuseColor.rgb = mix(diffuseColor.rgb, uC2, uG*smoothstep(.42,.75,gr*.6+g2*.4)); vec3 oil = vec3(.95,.62,.16); float bl = smoothstep(.76,.80, cN(vQ*150.+vec2(uT*.05,0.)) )*uO; diffuseColor.rgb = mix(diffuseColor.rgb, oil, bl*.35);
 diffuseColor.rgb *= 1. + (w1-.5)*.10; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*.35 + vec3(.62,.60,.55), gFo); diffuseColor.a = clamp(diffuseColor.a + gFo*.55, 0., 1.) * gA; if (diffuseColor.a < .01) discard; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .30, clamp(gFo + uG*.35, 0., 1.));')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); vec3 R1 = cross(dy, normal), R2 = cross(normal, dx); float dt = dot(dx, R1); vec3 gd = sign(dt)*(dFdx(gH)*R1 + dFdy(gH)*R2); normal = normalize(abs(dt)*normal - clamp(gd, -abs(dt)*1.3, abs(dt)*1.3)); }`);
  }; m.customProgramCacheKey = () => 'liq';
  const o = mv(new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), m)); o.renderOrder = 2; o.receiveShadow = true; o.visible = false; parent.add(o); let acc = 0;
  // الشيدر عايز المكان بالمتر، فبنكبّر النقط نفسها مش الشكل
  const P0 = o.geometry.attributes.position.array.slice(); let rad = 0;
  return {
    o, m, u, size(r) { if (Math.abs(r - rad) < .0004) return; rad = r; const a = o.geometry.attributes.position; for (let i = 0; i < a.array.length; i++) a.array[i] = P0[i] * r; a.needsUpdate = true; u.uR.value = r; },
    // خريطة صغيرة: الأكل فين، عشان الزيت يبقبق حواليه بس
    dens(sets, dt) { if ((acc -= dt) > 0 || u.uF.value < .02) return; acc = .09; for (let i = 0; i < da.length; i++) da[i] *= .55; for (const S of sets) for (const p of S.L) if (p.st === 2) { const ex = S.D.long || 0, dx = ex ? _p.set(1, 0, 0).applyQuaternion(p.q) : null; for (let k = ex ? -1 : 0; k <= (ex ? 1 : 0); k++) { const x = Math.round(((p.x + (dx ? dx.x * k * ex * .8 : 0)) / rad * .5 + .5) * N - .5), z = Math.round(((p.z + (dx ? dx.z * k * ex * .8 : 0)) / rad * .5 + .5) * N - .5); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const X = x + a, Z = z + b; if (X < 0 || Z < 0 || X >= N || Z >= N) continue; const j = (Z * N + X) * 4; da[j] = Math.min(255, da[j] + (a || b ? 34 : 80)); } } } dt_.needsUpdate = true; },
  };
}

/* ================= بخار ودخان: كله رسمة واحدة ================= */
let puffT = null;
export function steam(parent, n = 26) {
  puffT = puffT || tex(64, 64, (c, w) => { const R = rng(9); for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = R() * 15, x = 32 + Math.cos(a) * r, y = 32 + Math.sin(a) * r, k = 7 + R() * 9, g = c.createRadialGradient(x, y, 0, x, y, k); g.addColorStop(0, 'rgba(255,255,255,.17)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); } });
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const A = new Float32Array(n * 4), B = new Float32Array(n * 4), a1 = new THREE.InstancedBufferAttribute(A, 4), b1 = new THREE.InstancedBufferAttribute(B, 4); a1.setUsage(THREE.DynamicDrawUsage); b1.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', a1); g.setAttribute('aQ', b1); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ uniforms: { tP: { value: puffT }, uL: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: `attribute vec4 aP, aQ; varying vec2 vU; varying vec2 vC; void main(){ vU = position.xy*.5+.5; vC = aQ.xy; vec4 c = modelViewMatrix * vec4(aP.xyz, 1.); float s = sin(aQ.z), k = cos(aQ.z); c.xy += mat2(k,s,-s,k) * position.xy * aP.w * vec2(1., aQ.w); gl_Position = projectionMatrix * c; }`, fragmentShader: `uniform sampler2D tP; uniform float uL; varying vec2 vU, vC; void main(){ float a = texture2D(tP, vU).a * vC.x; if (a < .004) discard; gl_FragColor = vec4(mix(vec3(.96), vec3(.10,.095,.09), vC.y)*uL, a); \n#include <colorspace_fragment>\n }` });
  const o = mv(new THREE.Mesh(g, m)); o.frustumCulled = false; o.renderOrder = 6; o.visible = false; parent.add(o); const L = Array.from({ length: n }, () => ({ t: 0 })); let acc = 0, live = 0, ptr = 0;
  return {
    o, m, add(x, y, z, k = .5, dark = 0, sz = .03, up = .22, life = 1.6) { const p = L[ptr++ % n]; Object.assign(p, { t: life, m: life, x, y, z, k, d: dark, s: sz, u: up * (.8 + Math.random() * .4), r: Math.random() * 6.28, vr: (Math.random() - .5) * 1.1, sw: Math.random() * 6.28 }); live = 1; },
    // rate: كام نفخة في الثانية
    flow(dt, x, y, z, rad, rate, k, dark = 0, sz = .03) { acc += dt * rate; while (acc > 1) { acc--; const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * rad; this.add(x + Math.cos(a) * r, y, z + Math.sin(a) * r, k * (.6 + Math.random() * .6), dark, sz * (.8 + Math.random() * .5), dark ? .30 : .20, dark ? 2.1 : 1.7); } },
    tick(dt) { if (!live) { o.visible = false; return; } live = 0; o.visible = true; for (let i = 0; i < n; i++) { const p = L[i]; if (p.t <= 0) { A[i * 4 + 3] = 0; B[i * 4] = 0; continue; } live = 1; p.t = Math.max(0, p.t - dt); const a = 1 - p.t / p.m;   /* تحت الصفر بيطلع رقم فاسد، والآيفون بيرسمه كتلة بيضا */ p.y += p.u * dt * (1 - a * .35); p.x += Math.sin(uT.value * 1.7 + p.sw + a * 3) * .018 * dt * (1 + a * 3); p.z += Math.cos(uT.value * 1.3 + p.sw) * .010 * dt; p.r += p.vr * dt; A[i * 4] = p.x; A[i * 4 + 1] = p.y; A[i * 4 + 2] = p.z; A[i * 4 + 3] = p.s * (1 + a * 3.2); B[i * 4] = p.k * sm(a * 5) * Math.pow(1 - a, 1.3); B[i * 4 + 1] = p.d; B[i * 4 + 2] = p.r; B[i * 4 + 3] = 1.25; } a1.needsUpdate = b1.needsUpdate = true; },
  };
}

/* ================= البيض ================= */
// بياض بيفرش وبيجمد من برّه لجوه، وحرفه بيتحمّر ويكرمش، وصفار لامع
export function eggMesh(seed) {
  const g = mv(new THREE.Group()), u = { uT, uG: { value: 0 }, uS: { value: 0 }, uB: { value: 0 }, uI: { value: seed * 3.7 } }, m = std('#ffffff', .12, 0, { transparent: true });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = `uniform float uG, uS, uB, uI, uT; varying vec2 vQ; varying float vE;\n${GLSL}\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ float a = atan(position.z, position.x), r = length(position.xz); float ed = .82 + .16*sin(a*2.+uI) + .10*sin(a*3.-uI*2.) + .06*sin(a*7.+uI*5.) + .035*sin(a*17.+uI)*uG; vE = r; float R = .056*uS*ed; transformed.xz = normalize(position.xz+1e-5)*r*R; vQ = transformed.xz; float se = clamp(uG*1.6,0.,1.); transformed.y = .0022*(1.-r*r)*1.2 + .0016*se*(1.-r) + (cN(vQ*170.+uI)-.4)*.0030*se*smoothstep(1.,.6,r) + smoothstep(.80,1.,r)*uB*.0034*(.5+.5*sin(a*19.+uI)) + .0004 + exp(-(r-.36)*(r-.36)*25.)*.0022*se; transformed.y += sin(uT*31.+a*9.)*.0005*(1.-se)*smoothstep(.5,1.,r)*step(.01,uG); }`);
    s.fragmentShader = `uniform float uG, uB, uI, uT; varying vec2 vQ; varying float vE;\n${GLSL}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float n = cN(vQ*150.+uI), n2 = cN(vQ*420.+uI); float set = smoothstep(0.,.28, uG*1.55 - (1.-vE)*.72 + (n-.5)*.34 - .06); vec3 raw = vec3(.93,.90,.74), wh = vec3(.985,.975,.945)*(.90+.12*n); diffuseColor.rgb = mix(raw, wh, set); float br = smoothstep(.70,1.02, vE + (n2-.5)*.26 + (n-.5)*.2) * uB; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62,.32,.09), clamp(br*1.25,0.,.95)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.10,.055,.03), smoothstep(1.15,1.8,uG)*(.35+.65*smoothstep(.35,1.,vE+(n-.5)*.5))); float ho = smoothstep(.80,.86,cN(vQ*260.+uI*2.))*set; diffuseColor.rgb *= 1.-ho*.18; diffuseColor.a = mix(.42, 1., set) * smoothstep(1.,.985,vE); }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(.05, .34, clamp(uG*1.2,0.,1.));'); }; m.customProgramCacheKey = () => 'eggw';
  const rg = new THREE.RingGeometry(.0001, 1, 56, 14).rotateX(-Math.PI / 2), w = new THREE.Mesh(rg, m); w.renderOrder = 3; w.receiveShadow = true; g.add(w);
  const ym = std('#f7a51c', .10), y = new THREE.Mesh(lump(new THREE.SphereGeometry(.0165, 26, 14), (a, b, c) => [a, b * (b > 0 ? .62 : .2), c]), ym); y.castShadow = true; g.add(y); const Y0 = C('#f79a12'), Y1 = C('#f6c04a'), Y2 = C('#4a2a12');
  g.userData.set = (S, G) => { u.uS.value = S; u.uG.value = cl(G, 0, 2); u.uB.value = cl((G - .55) * 1.7, 0, 1); y.position.set(Math.sin(seed * 5) * .006, .0045 + .001 * S, Math.cos(seed * 4) * .005); y.scale.set(1, S < .2 ? 1.2 : 1, 1); ym.color.copy(Y0).lerp(Y1, cl((G - .7) / .7, 0, 1)).lerp(Y2, cl((G - 1.4) / .5, 0, 1)); ym.roughness = .10 + .4 * cl(G - .6, 0, 1); };
  g.userData.w = w; g.userData.y = y; g.userData.u = u; g.userData.set(0, 0); return g;
}
