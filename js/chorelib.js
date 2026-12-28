// 🧰 العدة المشتركة لشغل البيت (chore.js): نقط مية، عمود مية، نويز للشيدر، وتشفير صغير للأماكن
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const std = (c, r = .6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// رقم من 0 لـ 1 في حرف واحد (64 درجة)
const AB = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', IX = Object.fromEntries([...AB].map((c, i) => [c, i]));
export const enc1 = x => AB[Math.round(cl(x, 0, 1) * 63)], dec1 = c => (IX[c] ?? 0) / 63;
// مكان في الفراغ (من -2 لـ 2 متر) في 6 حروف
const e2 = x => { const n = Math.round(cl(x / 4 + .5, 0, 1) * 4095); return AB[n >> 6] + AB[n & 63]; }, d2 = s => ((IX[s[0]] << 6 | IX[s[1]]) / 4095 - .5) * 4;
export const enc3 = v => e2(v.x) + e2(v.y) + e2(v.z), dec3 = (s, o) => o.set(d2(s.slice(0, 2)), d2(s.slice(2, 4)), d2(s.slice(4, 6)));
// نويز صغير للشيدر
export const GLSL = `float cH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float cN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cH(i),cH(i+vec2(1,0)),f.x),mix(cH(i+vec2(0,1)),cH(i+vec2(1,1)),f.x),f.y);}
float cB(vec2 p){vec2 i=floor(p),f=fract(p);float m=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float r=.35+.4*cH(i+g+7.);vec2 d=g+vec2(cH(i+g),cH(i+g+31.))*.8+.1-f;float q=1.-dot(d,d)/(r*r);if(q>0.)m=max(m,sqrt(q)*r);}return m;}`;

// نقط بتطير وتقع (مية، دهن). floor(x, z) بترجع ارتفاع اللي تحتها
export function makeDrops(parent, n, color, r = .15, o = {}) {
  const M = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), std(color, r, 0, o), n), L = Array.from({ length: n }, () => ({ t: 0 })), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V(), p = V(), up = V(0, 1, 0), v = V();
  M.frustumCulled = false; M.userData.mv = M.userData.noBatch = 1; m.makeScale(0, 0, 0); for (let i = 0; i < n; i++) M.setMatrixAt(i, m); parent.add(M); let k = 0, live = 0;
  return {
    mesh: M,
    add(x, y, z, vx, vy, vz, size, life = .8, fl = -9, stay = 0) { Object.assign(L[k++ % n], { t: life, x, y, z, vx, vy, vz, s: size, fl, stay }); live = 1; },
    tick(dt) {
      if (!live) return; live = 0;
      L.forEach((d, i) => {
        if (d.t <= 0) { if (d.s) { d.s = 0; m.makeScale(0, 0, 0); M.setMatrixAt(i, m); live = 1; } return; } live = 1; d.t -= dt; d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
        if (d.y < d.fl) { d.y = d.fl; d.vx = d.vy = d.vz = 0; if (!d.stay) d.t = 0; } const w = Math.hypot(d.vx, d.vy, d.vz), e = 1 + Math.min(2.2, w * .7), k = d.t > 0 ? d.s : 0;
        if (w > .05) q.setFromUnitVectors(up, v.set(d.vx / w, d.vy / w, d.vz / w)); M.setMatrixAt(i, m.compose(p.set(d.x, d.y, d.z), q, s.set(k, k * e, k)));
      }); M.instanceMatrix.needsUpdate = true;
    },
    clear() { L.forEach(d => { d.t = 0; }); },
  };
}
// عمود مية نازل: بيتموّج، وطوله على قد المسافة
export function makeStream(parent, r = .0075) {
  const u = { uT: { value: 0 } }, mt = std('#cfeaf6', .04, 0, { transparent: true, opacity: .62, depthWrite: false }), g = new THREE.CylinderGeometry(1, 1.12, 1, 12, 14, true); g.translate(0, -.5, 0);
  mt.onBeforeCompile = s => { s.uniforms.uT = u.uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
float cw = 1. + .16*sin(position.y*19.+uT*34.) + .1*sin(position.y*41.+uT*52.+position.x*3.); transformed.xz *= cw * (1. + .25*smoothstep(-.12,0.,position.y)); transformed.x += .22*sin(position.y*7.+uT*9.)*(-position.y);`); }; mt.customProgramCacheKey = () => 'stream';
  const m = new THREE.Mesh(g, mt); m.userData.mv = m.userData.noBatch = 1; m.visible = false; m.renderOrder = 3; m.frustumCulled = false; parent.add(m);
  return { mesh: m, set(x, y, z, len, k = 1) { m.visible = k > .02 && len > .004; m.position.set(x, y, z); m.scale.set(r * k, len, r * k); }, off() { m.visible = false; }, tick(dt) { u.uT.value = (u.uT.value + dt) % 60; } };
}

// الإيدين على الحاجة: بيميل بجسمه القد اللي يخلي دراعه يوصل فعلاً (كل واحد وطول دراعه)، وبعدين يمسك. T: [إيد، نقطة، صوابع، كف، كوع، قفلة]
const _s1 = V(), _w1 = V();
// eye: من عينيك انت: كتافك بتقف تحت الكاميرا بالظبط برّه الصورة (EYE.v من chore.js)، والدراع بيطول سنة لو لازم يوصل، ومحدش شايف جسمك غيرك
export const EYE = { v: null };
const armS = (b, s, k) => { const u = b(s + '_UpperArm'), h = b(s + '_Hand'); if (u) u.scale.setScalar(k); if (h) h.scale.setScalar(1 / k); };
export function hold(c, f, T, lean, dt, eye) {
  const b = n => c.model.getObjectByName('Bip01_' + n), st = c._chL && c._chL.m === c.model ? c._chL : (c._chL = { m: c.model, x: 0 }), sp = b('Spine'), p0 = sp.userData.p0 || (sp.userData.p0 = sp.position.clone()); sp.position.copy(p0); c._eye = eye && EYE.v ? 1 : 0;
  if (c._eye) {
    c.root.updateMatrixWorld(true); const sh = b('L_UpperArm').getWorldPosition(_s1).add(b('R_UpperArm').getWorldPosition(_w1)).multiplyScalar(.5), w = sp.getWorldPosition(_w1); w.sub(sh).add(EYE.v); sp.position.copy(sp.parent.worldToLocal(w)); c.root.updateMatrixWorld(true);
    for (const t of T) { const u = b(t[0] + '_UpperArm').getWorldPosition(_s1), L = st[t[0]] || (st[t[0]] = (u.distanceTo(b(t[0] + '_Forearm').getWorldPosition(_w1)) + _w1.distanceTo(b(t[0] + '_Hand').getWorldPosition(V()))) / (b(t[0] + '_UpperArm').scale.x || 1)); t[2].normalize(); t[3].addScaledVector(t[2], -t[3].dot(t[2])).normalize(); const k = cl(u.distanceTo(_w1.copy(t[1]).addScaledVector(t[2], -.085).addScaledVector(t[3], -.03)) / (L * .97), 1, 1.8), q = 'k' + t[0]; st[q] = st[q] ? st[q] + (k - st[q]) * Math.min(1, dt * 20) : k; armS(b, t[0], Math.max(st[q], k)); }
    for (const t of T) c.grab(...t); return;
  }
  else { c.lean('Bip01_Spine', f, lean * .4 + st.x * .5); c.lean('Bip01_Spine1', f, lean * .6 + st.x * .5); }
  c.root.updateMatrixWorld(true); let need = -.2; for (const t of T) {
    const u = b(t[0] + '_UpperArm').getWorldPosition(_s1), L = st[t[0]] || (st[t[0]] = u.distanceTo(b(t[0] + '_Forearm').getWorldPosition(_w1)) + _w1.distanceTo(b(t[0] + '_Hand').getWorldPosition(V())));
    t[2].normalize(); t[3].addScaledVector(t[2], -t[3].dot(t[2])).normalize(); need = Math.max(need, u.distanceTo(_w1.copy(t[1]).addScaledVector(t[2], -.085).addScaledVector(t[3], -.03)) - L + .006);
  }
  st.x = cl(st.x + need * 2.2 * Math.min(1, dt * 9), 0, .5); for (const t of T) c.grab(...t);
}
export const unhold = c => { const sp = c && c.model && c.model.getObjectByName('Bip01_Spine'); if (sp && sp.userData.p0) sp.position.copy(sp.userData.p0); if (c && c.model) { const b = n => c.model.getObjectByName('Bip01_' + n); armS(b, 'L', 1); armS(b, 'R', 1); } if (c) { c._chL = null; c._eye = 0; } };
