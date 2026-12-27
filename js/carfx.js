// 💨 غيارات الموتور ودخان الكاوتش وأثره على الأسفلت (نسخة 200، طلب محمد). رسمتين بس، ومبيترسموش غير وهم باينين.
import * as THREE from 'three';
const cl = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- الفتيس ---------- */
const RATIO = [0, 3.55, 2.05, 1.42, 1.08, .84], FIN = 6.1, RAD = .353, IDLE = 820, RED = 6400;
export const newBox = () => ({ n: 1, rpm: IDLE, cut: 0, kick: 0, man: 0 });
const at = (n, v) => Math.abs(v) / RAD * RATIO[n] * FIN * 9.55;
// st: سرعة العربية والدواسة. بيرجّع قوة الموتور على الغيار ده (1 عادي)، وkick ساعة النقلة
export function shift(B, v, thr, gear, dt, man = 0) {
  B.kick = 0; if (B.cut > 0) B.cut -= dt; B.hold = Math.max(0, (B.hold || 0) - dt); let want = B.n; const r = at(B.n, v);
  if (gear !== 1) want = 1; else if (man) { if (r > RED * 1.04 && B.n > 5) want = B.n; } else if (!B.hold) { const up = 2350 + thr * 3500, dn = 1250 + thr * 1500; if (r > up && B.n < 5) want = B.n + 1; else if (B.n > 1 && r < dn && at(B.n - 1, v) < up * .92) want = B.n - 1; }
  if (want !== B.n) { B.kick = want > B.n ? 1 : -1; B.n = want; B.cut = .26; B.hold = .7; }
  const free = IDLE + thr * (gear === 0 ? 3600 : 900), t = Math.max(free, at(B.n, v)); B.rpm += (cl(t, IDLE, RED + 150) - B.rpm) * Math.min(1, dt * (B.cut > 0 ? 9 : 14));
  if (B.cut > 0) return .12; if (!man) return 1;
  // يدوي: العزم على قد اللفات، وعلى الأحمر الموتور بيقطع
  const x = at(B.n, v); if (x > RED) return 0; const lug = B.n > 1 ? cl((x - 500) / 1500, .22, 1) : 1; return lug * [0, 1.12, 1, .82, .66, .54][B.n] * (x > 5600 ? .8 : 1);
}
export function manual(B, d, v) { const n = cl(B.n + d, 1, 5); if (n === B.n) return 0; if (d < 0 && at(n, v) > RED * 1.05) return -1; B.n = n; B.cut = .22; B.kick = d; return 1; }
export const rev = B => cl((B.rpm - IDLE) / (RED - IDLE), 0, 1);

/* ---------- الدخان والأثر ---------- */
const N = 70, MK = 420;
export function carFx(scene) {
  const c = document.createElement('canvas'); c.width = c.height = 64; { const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.45, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 8 + (i * 7) % 18; const w = g.createRadialGradient(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, 0, 32 + Math.cos(a) * r, 32 + Math.sin(a) * r, 7); w.addColorStop(0, 'rgba(0,0,0,.35)'); w.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = w; g.fillRect(0, 0, 64, 64); } }
  const g = new THREE.BufferGeometry(), P = new Float32Array(N * 3), A = new Float32Array(N * 4); g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aS', new THREE.BufferAttribute(A, 4).setUsage(THREE.DynamicDrawUsage));
  const U = { map: { value: new THREE.CanvasTexture(c) }, uH: { value: 800 }, uC: { value: new THREE.Color('#d9d9d6') } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 aS; varying vec4 vS; uniform float uH; void main(){ vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; vS = aS; gl_PointSize = min(420., aS.x * uH * projectionMatrix[1][1] * .5 / max(.3, -q.z)); }', fragmentShader: 'uniform sampler2D map; uniform vec3 uC; varying vec4 vS; void main(){ vec2 p = gl_PointCoord - .5; float c = cos(vS.z), s = sin(vS.z); float a = texture2D(map, mat2(c, -s, s, c) * p + .5).a * vS.y; if (a < .004) discard; gl_FragColor = vec4(uC * vS.w, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 6; scene.add(pts);
  const L = Array.from({ length: N }, () => ({ l: 0 })); let k = 0, live = 0;
  // أثر الكاوتش: شريط ورا كل عجلة بتزحلق
  const mg = new THREE.BufferGeometry(), mp = new Float32Array(MK * 12), ma = new Float32Array(MK * 4), ix = new Uint16Array(MK * 6); for (let i = 0; i < MK; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2], i * 6);
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3).setUsage(THREE.DynamicDrawUsage)); mg.setAttribute('aA', new THREE.BufferAttribute(ma, 1).setUsage(THREE.DynamicDrawUsage)); mg.setIndex(new THREE.BufferAttribute(ix, 1));
  const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'attribute float aA; varying float vA; void main(){ vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float vA; void main(){ gl_FragColor = vec4(.02, .02, .022, vA); }' }), mk = new THREE.Mesh(mg, mm); mk.frustumCulled = false; mk.visible = false; mk.renderOrder = 1; scene.add(mk);
  let mi = 0, mn = 0; const last = {};
  return {
    puff(x, y, z, vx, vy, vz, size, a, life, shade = 1) { const o = L[k = (k + 1) % N]; Object.assign(o, { x, y, z, vx, vy, vz, s: size, a, l: life, L: life, r: Math.random() * 6.28, w: (Math.random() - .5) * 1.4, h: shade }); },
    // w رقم العجلة، on بتزحلق ولا لأ
    mark(w, on, x, y, z, yaw, a) {
      const o = last[w]; if (!on) { last[w] = null; return; } const nx = Math.cos(yaw) * .095, nz = -Math.sin(yaw) * .095, cur = { x0: x - nx, z0: z - nz, x1: x + nx, z1: z + nz, x, z, y: y + .016, a };
      if (!o) { last[w] = cur; return; } const d = Math.hypot(x - o.x, z - o.z); if (d < .22) return; if (d > 2.2) { last[w] = cur; return; }
      // على حسب اتجاه الحركة، عشان الشريط يبقى عرضه ثابت وهي ماشية بجنبها
      const tx = (x - o.x) / d, tz = (z - o.z) / d; cur.x0 = x - tz * .095; cur.z0 = z + tx * .095; cur.x1 = x + tz * .095; cur.z1 = z - tx * .095; if (!o.ok) { o.x0 = o.x - tz * .095; o.z0 = o.z + tx * .095; o.x1 = o.x + tz * .095; o.z1 = o.z - tx * .095; } cur.ok = 1;
      const i = mi++ % MK; mn = Math.min(MK, mn + 1); mp.set([o.x0, o.y, o.z0, o.x1, o.y, o.z1, cur.x0, cur.y, cur.z0, cur.x1, cur.y, cur.z1], i * 12); ma.set([o.a, o.a, cur.a, cur.a], i * 4); mg.attributes.position.addUpdateRange(i * 12, 12); mg.attributes.position.needsUpdate = true; mg.attributes.aA.addUpdateRange(i * 4, 4); mg.attributes.aA.needsUpdate = true; mg.setDrawRange(0, mn * 6); mk.visible = true; last[w] = cur;
    },
    tick(dt, night, H) {
      live = 0; U.uH.value = H; U.uC.value.set(night ? '#6f675c' : '#d9d9d6');
      for (let i = 0; i < N; i++) { const o = L[i], j = i * 4; if (o.l <= 0) { A[j + 1] = 0; P[i * 3 + 1] = -99; continue; } live++; o.l -= dt; const u = 1 - Math.max(0, o.l) / o.L, q = Math.exp(-dt * 1.7); o.vx *= q; o.vz *= q; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.r += o.w * dt; P[i * 3] = o.x; P[i * 3 + 1] = o.y; P[i * 3 + 2] = o.z; A[j] = o.s * (1 + u * 2.6); A[j + 1] = o.a * Math.min(1, u * 9) * (1 - u) ** 1.4; A[j + 2] = o.r; A[j + 3] = o.h; }
      pts.visible = live > 0; if (live) { g.attributes.position.needsUpdate = g.attributes.aS.needsUpdate = true; }
    },
    clear() { L.forEach(o => (o.l = 0)); pts.visible = mk.visible = false; mi = mn = 0; for (const k in last) last[k] = null; },
  };
}
