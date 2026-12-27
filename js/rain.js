// 🌧️ المطر في المشاوير والسباق (نسخة 202، طلب محمد): نقط بتقع حوالين الكاميرا، وأسفلت مبلول بيعكس السما والنور، وبِرَك،
// ونقط على الإزاز والمسّاحات بتمسحها. كله محسوب على كارت الشاشة، ومفيش حاجة منه بتترسم والجو صحو.
import * as THREE from 'three';
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const RT = { uT: { value: 0 }, uWet: { value: 0 }, uRain: { value: 0 }, uSky: { value: new THREE.Color('#8e99a4') } };
export const MU = [1, .86, .72, .62];           // ماسكة الأسفلت: ناشف، رذاذ، مطر، عاصفة
export const muAt = (lv, wet, v) => { const m = 1 + (MU[lv ? lv : 1] - 1) * wet; return m - (lv >= 2 ? cl((Math.abs(v) - 19) * .012, 0, .14) * wet : 0); };   // على السرعة العالية العجل بيعوم

/* أسفلت مبلول: أغمق وأنعم، وبيعكس السما على الزاوية القليلة، وبِرَك فيها دواير النقط */
export function wetRoad(m) {
  if (m.userData.wet) return; m.userData.wet = 1; const old = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    old && old.call(m, sh, r); Object.assign(sh.uniforms, RT); if (!/vW;/.test(sh.vertexShader)) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position.xz;');
    const own = /varying vec2 vW;/.test(sh.fragmentShader);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${own ? '' : 'varying vec2 vW;'} uniform float uT, uWet, uRain; uniform vec3 uSky; float pud = 0.;
      float wh(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); } float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(wh(i), wh(i+vec2(1,0)), f.x), mix(wh(i+vec2(0,1)), wh(i+vec2(1,1)), f.x), f.y); }
      float ring(vec2 p, float o){ vec2 c = floor(p); float h = wh(c + o), a = fract(uT * (1.1 + h * .5) + h * 7.); vec2 q = fract(p) - .5 - (vec2(wh(c + 3.1), wh(c + 5.7)) - .5) * .5; float d = length(q) - a * .34; return smoothstep(.045, .0, abs(d)) * (1. - a) * step(h, uRain); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (uWet > .01) { pud = smoothstep(.60, .70, wn(vW * .16) * .8 + wn(vW * .9) * .2) * uWet; diffuseColor.rgb *= mix(1., .58, uWet) * mix(1., .72, pud); roughnessFactor = mix(roughnessFactor, mix(.42, .10, pud), uWet); }')
      .replace('#include <opaque_fragment>', `if (uWet > .01) { vec3 E = vec3(cameraPosition.x - vW.x, cameraPosition.y, cameraPosition.z - vW.y); float D = length(E), F = pow(1. - clamp(E.y / D, 0., 1.), 5.), n = wn(vW * vec2(2.3, 1.7)); float k = uWet * mix(.10 + .42 * F * (.55 + .45 * n), .30 + .55 * F, pud); outgoingLight = mix(outgoingLight, uSky, k);
        if (uRain > .01 && D < 30.) { float q = ring(vW * 2.6, 0.) + ring(vW * 3.7 + 9., 2.) ; outgoingLight += uSky * q * (1. - D / 30.) * mix(.22, .5, pud) * uWet; } }\n#include <opaque_fragment>`);
  };
  const ck = m.customProgramCacheKey; m.customProgramCacheKey = () => 'wet' + (old ? old.toString().length : 0) + (ck && ck !== THREE.Material.prototype.customProgramCacheKey ? ck.call(m) : ''); m.needsUpdate = true;
}

/* إزاز العربية: نقط بتنزل عليه، والمسّاحة بتمسح مكانها */
const PX = [.44, -.18], R1 = .62, A0 = .06, SW = 1.62, PER = [0, 4.2, 1.9, 1.05], SWP = [1, 1.25, 1.15, .95];   // مكان كل مسّاحة، وطولها، وزاوية البداية، واللفة، وكل قد إيه حسب الجو
function glass(car) {
  car.root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(car.body.matrixWorld).invert(), pos = [], uv = [], kd = [], ix = [], v = V(), M = new THREE.Matrix4();
  let wsh = null; for (const [k, m] of Object.entries(car.meshes)) {
    if (!/glass\|(front|rear|side)/.test(k)) continue; const p = m.geometry.attributes.position, n = m.geometry.attributes.normal, b = pos.length / 3, type = /front/.test(k) ? 0 : /rear/.test(k) ? 1 : 2; M.multiplyMatrices(inv, m.matrixWorld); const N3 = new THREE.Matrix3().getNormalMatrix(M), nn = V(); if (!type) wsh = [];
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); nn.fromBufferAttribute(n, i).applyMatrix3(N3).normalize(); if ((type === 0 && nn.z < 0) || (type === 1 && nn.z > 0) || (type === 2 && nn.x * v.x < 0)) nn.negate(); if (!type) wsh.push([v.x, v.y, v.z, nn.x, nn.y, nn.z]); v.addScaledVector(nn, .004); pos.push(v.x, v.y, v.z); uv.push(type === 2 ? v.z : v.x, v.y); kd.push(type); }
    const I = m.geometry.index; if (I) for (let i = 0; i < I.count; i++) ix.push(I.getX(i) + b); else for (let i = 0; i < p.count; i++) ix.push(i + b);
  }
  if (!wsh) return null;
  // طول الميل بتاع الإزاز الأمامي، عشان المسّاحة تلف دايرة مظبوطة عليه
  let y0 = 9, y1 = -9, zt = 0, zb = 0; for (const q of wsh) if (Math.abs(q[0]) < .12) { if (q[1] < y0) { y0 = q[1]; zb = q[2]; } if (q[1] > y1) { y1 = q[1]; zt = q[2]; } } const slant = Math.hypot(y1 - y0, zt - zb) / (y1 - y0), H = slant * (y1 - y0);
  for (let i = 0; i < kd.length; i++) uv[i * 2 + 1] = (uv[i * 2 + 1] - (kd[i] ? 0 : y0)) * (kd[i] ? 1.1 : slant);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aK', new THREE.Float32BufferAttribute(kd, 1)); g.setIndex(ix);
  const U = { ...RT, uA: { value: 0 }, uC: { value: 0 }, uP: { value: 2 }, uS: { value: 1 }, uOff: { value: 99 }, uV: { value: 0 }, uLt: { value: 1 } };
  const mt = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute float aK; varying vec2 vU; varying float vK, vD; void main(){ vU = uv; vK = aK; vec4 q = modelViewMatrix * vec4(position, 1.); vD = -q.z; gl_Position = projectionMatrix * q; }',
    fragmentShader: `uniform float uT, uA, uC, uP, uS, uOff, uV, uLt; uniform vec3 uSky; varying vec2 vU; varying float vK, vD; float h(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float gone(vec2 q, float px){ vec2 d = q - vec2(px, -.03); float r = length(d); if (r > ${R1.toFixed(2)} || r < .10) return 99.; float a = (atan(d.y, -d.x) - ${A0.toFixed(2)}) / ${SW.toFixed(2)}; if (a < 0. || a > 1.) return 99.; float s = acos(1. - 2. * a) / 6.28318; return min(mod(uC - s * uS, uP), mod(uC - (1. - s) * uS, uP)); }
      vec2 drops(vec2 p, float S, float since, float o, float run){ p.y += run; vec2 c = floor(p / S); float a = h(c + o), b = h(c + o + 7.7); vec2 q = (fract(p / S) - .5) - (vec2(h(c + o + 1.3), h(c + o + 4.1)) - .5) * .55; q.y *= mix(1., .7, b); float R = mix(.12, .34, b * b), d = length(q), on = smoothstep(a * 5., a * 5. + .25, since); float m = smoothstep(R, R * .72, d) * on * step(a, .82); return vec2(m, m * (q.y / R)); }
      void main(){ float since = 30.; if (vK < .5) since = min(min(gone(vU, ${PX[0].toFixed(2)}), gone(vU, ${PX[1].toFixed(2)})) , 30.); if (uOff > 0.) since = min(30., since + uOff); since *= .55 + uA * .9;
        float run = vK > .5 ? 0. : 0.; vec2 a = drops(vU, .022, since, 0., run), b = drops(vU + 3.3, .041, since * .55, 5., run); float lane = floor(vU.x / .06), sp = h(vec2(lane, 2.)) * .10 + .05, t = uT * sp + h(vec2(lane, 9.)) * 3., y = fract(vU.y * .9 + t), wob = sin(vU.y * 40. + lane * 9.) * .006; float tr = since > 2.5 ? smoothstep(.008, .003, abs(fract(vU.x / .06) * .06 - .03 + wob)) * smoothstep(.35, .0, y) * step(h(vec2(lane, 4.)), .5) : 0.;
        float m = max(max(a.x, b.x), tr * .7); if (m * uA < .01) discard; float l = (a.x > b.x ? a.y : b.y); vec3 c = mix(vec3(.20, .17, .13), uSky * 1.05, uLt) * (.62 - l * .8 + tr * .4) + .03; gl_FragColor = vec4(c, m * .6 * min(1., uA * 1.6) * smoothstep(.30, .75, vD) * smoothstep(16., 8., vD));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const drop = new THREE.Mesh(g, mt); drop.renderOrder = 7; drop.visible = false; car.body.add(drop);
  // سطح الإزاز: من (عرض، طول) لنقطة عليه
  const near = (x, y, o, on) => { const Y = y0 + y / slant; let W = 0, X = 0, Yy = 0, Z = 0, a = 0, b = 0, c = 0; for (const q of wsh) { const d = (q[0] - x) ** 2 + (q[1] - Y) ** 2, w = 1 / (d * d + 2e-7); W += w; X += q[0] * w; Yy += q[1] * w; Z += q[2] * w; a += q[3] * w; b += q[4] * w; c += q[5] * w; } o.set(x, Y, Z / W); on.set(a, b, c).normalize(); return o; };
  // المسّاحة: ذراع وكاوتش بيمشوا على لفّة الإزاز
  const NS = 7, wp = new Float32Array(2 * (NS + 1) * 2 * 4 * 3), wi = []; const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(wp, 3).setUsage(THREE.DynamicDrawUsage));
  for (let s = 0; s < 4; s++) for (let i = 0; i < NS; i++) for (let k = 0; k < 4; k++) { const a = (s * (NS + 1) + i) * 4 + k, b = (s * (NS + 1) + i) * 4 + (k + 1) % 4; wi.push(a, a + 4, b, b, a + 4, b + 4); } wg.setIndex(wi);
  const wm = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ color: '#101113', side: THREE.DoubleSide })); wm.frustumCulled = false; car.body.add(wm); const cache = new Map(), o = V(), n = V(), sd = V(), p2 = V();
  const pt = (w, ang, r) => { const K = w + ':' + Math.round(ang * 40) + ':' + r; let q = cache.get(K); if (!q) { near(PX[w] - Math.cos(ang) * r, -.03 + Math.sin(ang) * r, o, n); cache.set(K, q = [o.x, o.y, o.z, n.x, n.y, n.z]); } return q; };
  let lastA = -1; const arm = a => { if (Math.abs(a - lastA) < 1e-3) return; lastA = a; let j = 0; const g0 = Math.floor(a * 40) / 40, fr = (a - g0) * 40; for (let w = 0; w < 2; w++) for (const bl of [0, 1]) for (let i = 0; i <= NS; i++) { const r = bl ? .14 + i / NS * (R1 - .14) : i / NS * .40, A = pt(w, g0, r), B = pt(w, g0 + .025, r), q = i => A[i] + (B[i] - A[i]) * fr; o.set(q(0), q(1), q(2)); n.set(q(3), q(4), q(5)); const up = bl ? .006 : .012 + .030 * Math.sin(Math.PI * Math.min(1, i / NS * .9 + .05)), wd = bl ? .0055 : .011 - .005 * i / NS, th = bl ? .016 : .007; sd.set(Math.sin(a), Math.cos(a) / slant, 0).cross(n).cross(n).normalize(); for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p2.copy(o).addScaledVector(n, up + y * th).addScaledVector(sd, x * wd); wp[j++] = p2.x; wp[j++] = p2.y; wp[j++] = p2.z; } } wg.attributes.position.needsUpdate = true; };
  arm(A0); let c = 0, run = 0;
  return { drop, wipers: wm, H, get c() { return c; },
    // mode 0 مقفولة، 1 على مهلها، 2 عادي، 3 سريع. بيرجّع 1 ساعة ما المسّاحة بتعكس
    step(dt, amt, mode, light) {
      U.uA.value = amt; drop.visible = amt > .02; U.uLt.value = light; let hit = 0; const S = SWP[mode || 1], P = mode ? PER[mode] : 9e3; if (mode || (run && c < S)) { const c0 = c; c += dt; run = 1; if (c0 < S / 2 && c >= S / 2) hit = 1; if (mode && c >= P) { c -= P; hit = 1; } if (!mode && c >= S) { c = S; run = 0; } } if (mode) U.uOff.value = 0; else U.uOff.value = Math.min(30, U.uOff.value + dt); U.uC.value = c; U.uP.value = mode ? P : 1e3; U.uS.value = S; const u = c < S ? .5 - .5 * Math.cos(c / S * 6.28318) : 0; arm(A0 + u * SW); return hit;
    } };
}

/* انعكاس اللمض والإشارات على الأسفلت المبلول: شريط نور ممدود ناحية الكاميرا، والحساب كله في الكارت */
export function streaks(P, H, color, size = 1) {
  const g = new THREE.InstancedBufferGeometry(), n = P.length; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 3); P.forEach((p, i) => a.set([p[0], p[2] ?? H, p[1]], i * 3)); g.setAttribute('aL', new THREE.InstancedBufferAttribute(a, 3)); if (color.isInstancedBufferAttribute) { g.setAttribute('aC', color); const d = new Float32Array(n * 2); P.forEach((p, i) => d.set([p[3], p[4]], i * 2)); g.setAttribute('aD', new THREE.InstancedBufferAttribute(d, 2)); } g.instanceCount = n;
  const own = !color.isInstancedBufferAttribute, m = new THREE.ShaderMaterial({ uniforms: { uWet: RT.uWet, uS: { value: size }, uC: { value: own ? new THREE.Color(color) : new THREE.Color() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: `attribute vec3 aL; ${own ? 'uniform vec3 uC;' : 'attribute vec3 aC; attribute vec2 aD;'} uniform float uWet, uS; varying vec2 vQ; varying vec3 vC; void main(){ vec2 C = cameraPosition.xz, D = aL.xz - C; float d = length(D), t = cameraPosition.y / (cameraPosition.y + aL.y), e = d * t; vec2 f = D / max(d, .01), s = vec2(-f.y, f.x); float L = (1.2 + e * .38) * uS, W = (.16 + e * .014) * uS; vec2 p = C + f * (e + (position.y - .62) * L) + s * position.x * W; vQ = vec2(position.x, position.y); vC = ${own ? 'uC' : 'aC * step(.45, max(aC.r, max(aC.g, aC.b))) * smoothstep(.1, .4, -dot(aD, f))'} * uWet * smoothstep(75., 30., d) * smoothstep(3., 8., d); gl_Position = dot(vC, vec3(1.)) < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(p.x, .03, p.y, 1.); }`,
    fragmentShader: 'varying vec2 vQ; varying vec3 vC; void main(){ float a = (1. - vQ.x * vQ.x); a *= a * smoothstep(0., .45, vQ.y) * smoothstep(1., .6, vQ.y); gl_FragColor = vec4(vC * a * .55, 1.);\n#include <colorspace_fragment>\n}' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 3; return o;
}

export function initRain(scene, { light } = {}) {
  /* النقط: شرايط رفيعة حوالين الكاميرا، بتتحرك في الكارت */
  const N = light ? 520 : 800, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) a[i] = Math.random(); g.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = N;
  const U = { uO: { value: V() }, uC: { value: V() }, uR: { value: V(0, -1, 0) }, uCar: { value: new THREE.Vector4() }, uL: { value: new THREE.Color('#c9d6e2') }, uA: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aP; uniform vec3 uO, uC, uR; uniform vec4 uCar; uniform float uA; varying float vA; varying float vY; const vec3 B = vec3(26., 15., 26.);
      void main(){ vec3 p = mod(aP.xyz * B + uO - uC, B) - B * .5 + uC; vec3 q = p + uR * (position.y - .5) * (.75 + aP.w * .5); vec3 e = q - uC; float d = length(e); vec3 s = normalize(cross(uR, e)); q += s * position.x * max(.0045, d * .00125);
        float c = cos(uCar.w), n = sin(uCar.w); vec2 r = p.xz - uCar.xz; vec2 l = vec2(r.x * c - r.y * n, r.x * n + r.y * c); float in_ = step(abs(l.x), 1.15) * step(abs(l.y), 2.6) * step(p.y, uCar.y + 1.75);
        vA = uA * (1. - in_) * smoothstep(.8, 2.2, d) * smoothstep(13., 8., d) * step(0., q.y); vY = position.y; gl_Position = vA < .004 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: 'uniform vec3 uL; varying float vA, vY; void main(){ gl_FragColor = vec4(uL, vA * smoothstep(0., .4, vY) * smoothstep(1., .75, vY));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const fall = new THREE.Mesh(g, m); fall.frustumCulled = false; fall.visible = false; fall.renderOrder = 8; scene.add(fall);
  const cam0 = V(), vel = V(), cv = V(), O = U.uO.value; let has = 0, k = 0, wet = 0, flash = 0, seenT = 0;
  return {
    fall, glass, get wet() { return wet; }, get k() { return k; }, get flash() { return flash; }, set(lv, w) { wet = w; k = [0, .4, .75, 1][lv]; }, get on() { return wet > .01 || k > .01; },
    reset(lv) { k = lv ? [0, .4, .75, 1][lv] : 0; wet = lv ? 1 : 0; has = 0; flash = 0; },
    // T وقت المشوار: الرعد في نفس اللحظة على الموبايلين
    step(dt, T, lv, cam, car, night, sky) {
      const to = [0, .4, .75, 1][lv]; k += cl(to - k, -dt / 5, dt / 5); wet += cl((lv ? 1 : 0) - wet, -dt / 45, dt / 14); RT.uT.value = T % 600; RT.uWet.value = wet; RT.uRain.value = k; RT.uSky.value.copy(sky);
      let boom = 0; if (lv === 3) { const n = Math.floor(T / 9), h = Math.abs(Math.sin(n * 127.1) * 43758.5) % 1, at = n * 9 + h * 7; if (h > .35 && T >= at && T < at + .5 && seenT !== n) { seenT = n; flash = 1; boom = 1; } } flash = Math.max(0, flash - dt * 3.2);
      fall.visible = k > .02; if (fall.visible) {
        const w = 1.2 + 4 * k; vel.set(w * .8, -(8 + 3.5 * k), w * .45); if (has && dt > 0) { cv.copy(cam.position).sub(cam0).divideScalar(dt); if (cv.length() > 60) cv.set(0, 0, 0); } else cv.set(0, 0, 0); has = 1; cam0.copy(cam.position);
        O.addScaledVector(vel, dt); O.x %= 26; O.y %= 15; O.z %= 26; const R = U.uR.value, q = V().copy(vel).sub(cv).multiplyScalar(-1); const L = cl(q.length() * .040, .3, 1.05); R.lerp(q.normalize().multiplyScalar(L), .35);
        U.uC.value.copy(cam.position); U.uCar.value.set(car.x, 0, car.z, car.yaw); U.uA.value = (night ? .42 : .62) * Math.min(1, .35 + k * .8); U.uL.value.set(night ? '#a9aeb4' : '#dfe8f0'); g.instanceCount = Math.max(40, Math.round(N * k));
      }
      return boom;
    },
    off() { k = wet = 0; RT.uWet.value = RT.uRain.value = 0; fall.visible = false; },
  };
}
