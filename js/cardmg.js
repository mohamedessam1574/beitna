// 🔧 خبطات العربية بتبان عليها (نسخة 200، طلب محمد): الصاج بيتطبق مكان الخبطة والدهان بيتخدش والفانوس بيتكسر، لحد ما الورشة تصلّحها.
// الخبطات متسجلة أرقام قليلة، فالموبايلين بيرسموا نفس الخبطة بالظبط.
import * as THREE from 'three';
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), sm = t => t * t * (3 - 2 * t), MAX = 10;
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s) - .5; };
const nz = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), f = sm(x - a), g = sm(y - b), h = sm(z - c), l = (p, q, t) => p + (q - p) * t; return l(l(l(hash(a, b, c), hash(a + 1, b, c), f), l(hash(a, b + 1, c), hash(a + 1, b + 1, c), f), g), l(l(hash(a, b, c + 1), hash(a + 1, b, c + 1), f), l(hash(a, b + 1, c + 1), hash(a + 1, b + 1, c + 1), f), g), h); };

// D: { d: [[x, y, z, اتجاه, عمق, نص قطر]…], l: فوانيس مكسورة (1 قدام شمال، 2 قدام يمين، 4 ورا شمال، 8 ورا يمين) }  المقاسات بالسنتي
export const parse = s => { const [a, l] = String(s || '').split('|'); return { d: a ? a.split('_').map(q => q.split('.').map(Number)).filter(q => q.length === 6 && q.every(Number.isFinite)).slice(0, MAX) : [], l: +l || 0 }; };
export const pack = D => D.d.length || D.l ? D.d.map(q => q.join('.')).join('_') + '|' + D.l : '';
export const worth = D => D.d.reduce((s, q) => s + q[4], 0) / 16 + [1, 2, 4, 8].filter(b => D.l & b).length * .25;   // 0 سليمة، 1 وفوق متدهورة
export const price = D => Math.max(5, Math.min(60, Math.round(worth(D) * 22 / 5) * 5));

// خبطة جديدة. lx/lz مكان اللمس من نص العربية (لليسار ولقدام)، nx/nz اتجاه الزقّة، j القوة. بيرجّع لو فانوس اتكسر
export function dent(D, lx, lz, nx, nz2, j, thin) {
  if (j < 1.5) return 0; const dep = Math.round(cl((j - 1.2) * 1.7, 1.5, 15)), flat = Math.abs(nz2) > .85 && !thin && Math.abs(lx) < 45, rad = Math.round(thin ? 26 + j : flat ? 62 + j * 2 : 34 + j * 2.2), y = thin ? 52 : 50 + Math.round(((Math.abs(lx * 7 + lz * 3) % 17) - 8) / 1.2), a = Math.round(Math.atan2(nx, nz2) * 100), was = D.l;
  const o = D.d.find(q => Math.hypot(q[0] - lx, q[2] - lz) < 28); if (o) { o[4] = Math.min(19, Math.round(Math.max(o[4], dep) + Math.min(o[4], dep) * .3)); o[5] = Math.max(o[5], rad); o[3] = a; } else { D.d.push([Math.round(lx), y, Math.round(lz), a, dep, rad]); if (D.d.length > MAX) { let k = 0; D.d.forEach((q, i) => { if (q[4] < D.d[k][4]) k = i; }); D.d.splice(k, 1); } }
  if (j > 3 && Math.abs(lz) > 150) { const f = lz > 0 ? 1 : 4; if (lx > (flat ? 18 : 25) || (flat && j > 6.5)) D.l |= f; if (lx < (flat ? -18 : -25) || (flat && j > 6.5)) D.l |= f * 2; }
  return D.l & ~was;
}

// الضل بيترسم لقطة ولقطة على الموبايل، والعربية بتبقى سبقت ضلها فضهرها كان بيلمع ويضلم. فالدهان بياخد ضله من مكان العربية وقت ما الضل اترسم (نسخة 228)
export const carLag = { value: new THREE.Vector3() };
const LAG = s => { s.uniforms.uLag = carLag; s.vertexShader = 'uniform vec3 uLag;\n' + s.vertexShader.replace('#include <shadowmap_vertex>', '#if defined( USE_SHADOWMAP )\n worldPosition.xyz -= uLag;\n#endif\n#include <shadowmap_vertex>'); };
export function lagMat(m) { if (m.userData.lag) return; m.userData.lag = 1; m.onBeforeCompile = LAG; m.customProgramCacheKey = () => 'lag228'; m.needsUpdate = true; }
// بيركّب الخبط على عربية من buildCar
export function dressCar(car) {
  const U = { uD: { value: Array.from({ length: MAX }, () => new THREE.Vector4(0, 0, 0, 1)) }, uS: { value: new Float32Array(MAX) }, uN: { value: 0 } }, M = [];
  const inv = new THREE.Matrix4(); car.body.updateMatrixWorld(true); inv.copy(car.body.matrixWorld).invert();
  for (const [key, m] of Object.entries(car.meshes)) { if (/\|i|card|liner|glass/.test(key)) continue; const D = m.parent !== car.body ? car.doors[key.split('|')[0]] : null, off = D ? D.off : { x: 0, y: 0, z: 0 }, p = m.geometry.attributes.position; M.push({ m, off, p0: p.array.slice(), n0: m.geometry.attributes.normal.array.slice(), on: 0, paint: m.material === car.paint }); if (m.material === car.paint) { const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { a[i * 3] = p.getX(i) + off.x; a[i * 3 + 1] = p.getY(i); a[i * 3 + 2] = p.getZ(i) + off.z; } m.geometry.setAttribute('aP', new THREE.BufferAttribute(a, 3)); } }
  // الدهان: خدوش بالطول وصاج باين وتراب مكان الخبطة
  const pm = car.paint; pm.onBeforeCompile = s => { Object.assign(s.uniforms, U); LAG(s);
    s.vertexShader = 'attribute vec3 aP; varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = aP;');
    s.fragmentShader = `varying vec3 vP; uniform vec4 uD[${MAX}]; uniform float uS[${MAX}]; uniform int uN; float dmgA = 0., dmgB = 0.;
float hd(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hd(i), hd(i + vec2(1, 0)), f.x), mix(hd(i + vec2(0, 1)), hd(i + vec2(1, 1)), f.x), f.y); }\n` + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
if (uN > 0) { float k = 0.; for (int i = 0; i < ${MAX}; i++) { if (i >= uN) break; k = max(k, uS[i] * (1. - smoothstep(.25, 1.15, distance(vP, uD[i].xyz) / uD[i].w))); }
  if (k > .01) { float a = vP.x + vP.z, st = ns(vec2(a * 5., vP.y * 95. + a * 7.)) * .6 + ns(vec2(a * 17., vP.y * 210.)) * .4, bl = ns(vec2(a * 9., vP.y * 13.));
    dmgA = smoothstep(.0, .10, st - (1. - k * .62)); dmgB = smoothstep(.0, .12, bl * .8 + st * .25 - (1.02 - k * .55));
    diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .28 * k * bl), vec3(.60, .59, .57), dmgA * .85); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27, .25, .24), dmgB * .9); } }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .62, max(dmgA, dmgB));').replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= 1. - max(dmgA, dmgB);'); };
  pm.customProgramCacheKey = () => 'paint228'; pm.needsUpdate = true;
  // كل فانوس لوحده عشان يتكسر لوحده
  let cur = null;
  function set(D, k = 1) {
    const L = D.d.map(q => { const a = q[3] / 100; return { x: q[0] / 100, y: q[1] / 100, z: q[2] / 100, dx: Math.sin(a), dz: Math.cos(a), e: q[4] / 100 * k, r: q[5] / 100 }; }).filter(q => q.e > .003); cur = D; car.broke = k > .35 ? D.l : 0;
    U.uN.value = L.length; L.forEach((q, i) => { U.uD.value[i].set(q.x, q.y, q.z, q.r * 1.05); U.uS.value[i] = cl(q.e * 9, .25, 1) * k; });
    for (const o of M) { const p = o.m.geometry.attributes.position, n = o.m.geometry.attributes.normal, P = p.array, N = n.array; if (o.on) { P.set(o.p0); N.set(o.n0); } let hit = 0;
      if (L.length) for (let i = 0; i < P.length; i += 3) { const x = o.p0[i] + o.off.x, y = o.p0[i + 1], z = o.p0[i + 2] + o.off.z; let ax = 0, ay = 0, az = 0, gx = 0, gy = 0, gz = 0;
        for (const q of L) { const X = x - q.x, Y = (y - q.y) * .8, Z = z - q.z, d = Math.sqrt(X * X + Y * Y + Z * Z) / q.r; if (d >= 1) continue; const w = (1 - d * d) ** 2, c = 1 + .75 * nz(x * 7 + 3, y * 8, z * 7), e = q.e * w * c; ax += q.dx * e; az += q.dz * e; ay -= e * .16; const g = -4 * (1 - d * d) / (q.r * q.r) * q.e, t = N[i] * q.dx + N[i + 2] * q.dz; gx += X * g * t; gy += Y * g * t; gz += Z * g * t; }
        if (!ax && !az && !gx) continue; hit = 1; P[i] = o.p0[i] + ax; P[i + 1] = y + ay; P[i + 2] = o.p0[i + 2] + az; let a = o.n0[i] - gx + nz(x * 11, y * 11, z * 11) * Math.min(.5, Math.hypot(ax, az) * 5), b = o.n0[i + 1] - gy, c = o.n0[i + 2] - gz + nz(x * 11 + 9, y * 11, z * 11) * Math.min(.5, Math.hypot(ax, az) * 5); const l = Math.hypot(a, b, c) || 1; N[i] = a / l; N[i + 1] = b / l; N[i + 2] = c / l; }
      if (hit || o.on) { p.needsUpdate = n.needsUpdate = true; } o.on = hit; }
    const B = car.broke, off = (m, b) => { if (!m) return; if (m.userData.c0 === undefined) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0); if (B & b) m.color.multiplyScalar(.16); m.roughness = B & b ? .7 : .1; }; off(car.lamps.hl, 1); off(car.lamps.hr, 2); off(car.lamps.tl, 4); off(car.lamps.tr, 8);
  }
  return { set, get now() { return cur; } };
}
