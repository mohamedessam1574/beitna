// 🧍 ناس حقيقيين في الشارع والخروجات (نسخة 154): نسخ خفيفة من شخصيات اللعبة، كل شكل بيترسم مرة واحدة لكل الناس اللي منه.
// حركة العضم بتتحسب مرة واحدة في الأول وتتخزّن في صورة، فالموبايل بيحرّك عشرات الناس من غير تعب.
import * as THREE from 'three';
import { CROWDS } from './bodies.js?v=260';

const V = () => new THREE.Vector3();
const AN = {};
async function gunzip(buf) { const s = new Response(buf).body.pipeThrough(new DecompressionStream('gzip')); return new Response(s).arrayBuffer(); }
function anims(g) {   // حركات الولاد أو البنات
  return AN[g] || (AN[g] = fetch(`models/crowd_${g}.anim?v=1`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(gunzip).then(b => {
    const [jl, n] = new Uint32Array(b.slice(0, 8)), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, jl))), by = new Uint8Array(b, 8 + jl), q = new Float32Array(n); let k = 0;
    for (const a of Object.values(J.clips)) for (let bo = 0; bo < J.bones.length; bo++) for (let c = 0; c < 4; c++) { let p = 0; for (let i = 0; i < a.n; i++, k++) { const z = by[k] | by[n + k] << 8; p += (z >>> 1) ^ -(z & 1); q[a.off + (bo * a.n + i) * 4 + c] = p * 16 / 32767; } }
    J.q = q; return J;
  }).catch(e => { delete AN[g]; throw e; }));
}
export const CROWD = { m: ['m_1', 'm_2', 'm_3', 'm_4'], f: ['f_1', 'f_2', 'f_3', 'f_4', 'f_5'] };
const BAKED = {};   // شكل + حركات → صورة الحركة
/* حركة وإيديه ماسكة حاجة (نسخة 191): { k: الاسم, from: الحركة الأصلية, L/R: مكان مسكة كل إيد من مكان القعدة, up: اتجاه الصوابع } */
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
function turn(b, from, to) {   // لفّ العضمة في الدنيا من اتجاه لاتجاه
  _q.setFromUnitVectors(_d.copy(from).normalize(), _e.copy(to).normalize()); b.getWorldQuaternion(_q2); _q2.premultiply(_q); b.parent.getWorldQuaternion(_q); b.quaternion.copy(_q.invert().multiply(_q2)); b.updateMatrixWorld(true);
}
function holdArm(by, s, T, fing, palm, sc) {
  const g = s === 'L' ? 1 : -1, N = n => by['Bip01_' + s + '_' + n], U = N('UpperArm'), F = N('Forearm'), H = N('Hand'), K = N('Finger2') || N('Finger1'); if (!U || !F || !H || !K) return;
  const tip = V(), S = U.getWorldPosition(V()), E = F.getWorldPosition(V()), W = H.getWorldPosition(V()), a = S.distanceTo(E), b = E.distanceTo(W), kn = K.getWorldPosition(V()).distanceTo(W), P = V().fromArray(T).divideScalar(sc), f = V().fromArray(fing).setX(fing[0] * g).normalize();
  const pm = V().fromArray(palm).setX(palm[0] * g); pm.addScaledVector(f, -pm.dot(f)).normalize(); P.addScaledVector(f, -kn * 1.02).addScaledVector(pm, -.028 / sc);   // الرسغ ورا المسكة بطول الكف، والمسكة في بطن الكف
  const d = _a.subVectors(P, S), D = Math.min(d.length(), (a + b) * .985); d.normalize(); const ca = (a * a + D * D - b * b) / (2 * a * D), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), pole = _b.set(g * .75, -.8, -.25); pole.addScaledVector(d, -pole.dot(d)).normalize();
  const E2 = V().copy(S).addScaledVector(d, a * ca).addScaledVector(pole, a * sa), W2 = V().copy(S).addScaledVector(d, D);
  turn(U, _c.subVectors(E, S), E2.clone().sub(S)); F.getWorldPosition(E); H.getWorldPosition(W); turn(F, _c.subVectors(W, E), W2.clone().sub(E)); H.getWorldPosition(W); K.getWorldPosition(tip); turn(H, _c.subVectors(tip, W), f);
  // الكف ناحية المسكة، والصوابع مقفولة عليها
  const I1 = N('Finger1'), I4 = N('Finger4'); if (I1 && I4) { const w = I4.getWorldPosition(V()).sub(I1.getWorldPosition(V())), n = V().crossVectors(f, w).multiplyScalar(-g); turn(H, n, pm); }
  const ax = V().crossVectors(f, pm).normalize(); for (const i of ['1', '2', '3', '4']) for (const [j, an] of [['', .7], ['1', 1.0], ['2', .7]]) { const b2 = N('Finger' + i + j); if (!b2) continue; b2.getWorldQuaternion(_q2); _q.setFromAxisAngle(ax, an); _q2.premultiply(_q); b2.parent.getWorldQuaternion(_q); b2.quaternion.copy(_q.invert().multiply(_q2)); b2.updateMatrixWorld(true); }
}
// الراس لقدام: حركة القعدة عند البنات باصّة في الأرض، ومحدش بيسوق كده
const pitch = by => { const h = by.Bip01_Head, l = by.Bip01_LEye, r = by.Bip01_REye; if (!h || !l || !r) return null; const o = h.getWorldPosition(_a), e = l.getWorldPosition(_b).add(r.getWorldPosition(_c)).multiplyScalar(.5).sub(o); return Math.atan2(e.y, Math.hypot(e.x, e.z)); };
function headUp(by, p0) { const p = pitch(by), h = by.Bip01_Head; if (p === null || p0 === null) return; const n = by.Bip01_Neck || h; for (const [b, k] of [[n, .45], [h, .5]]) { b.getWorldQuaternion(_q2); _q.setFromAxisAngle(_a.set(1, 0, 0), -(p0 - p) * k); _q2.premultiply(_q); b.parent.getWorldQuaternion(_q); b.quaternion.copy(_q.invert().multiply(_q2)); b.updateMatrixWorld(true); } }
let BQ = Promise.resolve();   // شخصية شخصية وبين كل شوية لقطات نفس، عشان الشاشة متقفش أول ما تدخلوا المكان
async function bake(loadGLB, name, clips) {
  const key = name + ':' + clips.map(c => c.k || c).join(); if (BAKED[key]) return BAKED[key];
  return (BAKED[key] = (async () => {
    const [g, J] = await Promise.all([loadGLB('crowd_' + name), anims(name[0])]);
    let free; const mine = BQ; BQ = new Promise(r => { free = r; }); await mine; let T0 = performance.now(); const rest1 = async () => { if (performance.now() - T0 > 7) { await new Promise(r => setTimeout(r)); T0 = performance.now(); } };
    try { await rest1();
    let mesh = null; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isSkinnedMesh) mesh = o; });
    const geo = mesh.geometry, sk = mesh.skeleton, N = geo.attributes.position.count, pos = geo.attributes.position, nor = geo.attributes.normal, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    // الأسامي: اللودر بيشيل المسافات من أسماء العضم
    const san = s => THREE.PropertyBinding.sanitizeNodeName(s), by = {}; g.scene.traverse(o => { by[o.name] = o; });
    const nodes = J.bones.map(b => by[san(b)] || null), rest = nodes.map(b => b && b.quaternion.clone()), restP = nodes.map(b => b && b.position.clone());
    const p0 = pitch(by), allRest = sk.bones.map(b => [b, b.quaternion.clone()]);
    const C = {}; let H = 0; for (const c of clips) { const a = J.clips[c.from || c]; C[c.k || c] = { row: H, n: a.n, d: a.d }; H += a.n; }
    const m = new THREE.Matrix4(), v = V(), w = V(), o = V();
    // المقاس: نفس طول شخصيات اللعبة
    const k = name[0] === 'f' ? 1.9 : 2.0; let sc = 0;
    const BM = sk.bones.map(() => new THREE.Matrix4()), nb = sk.bones.length;
    const base = new Float32Array(N * 3), bn = new Float32Array(N * 3), SI = new Float32Array(N * 4), SW = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(mesh.bindMatrix); base.set([v.x, v.y, v.z], i * 3); v.fromBufferAttribute(nor, i).transformDirection(mesh.bindMatrix); bn.set([v.x, v.y, v.z], i * 3); let t = 0; for (let j = 0; j < 4; j++) { SI[i * 4 + j] = si.getComponent(i, j); t += SW[i * 4 + j] = sw.getComponent(i, j); } }
    if (!sc) { let y0 = 1e9, y1 = -1e9; sk.bones.forEach((b, i) => BM[i].multiplyMatrices(b.matrixWorld, sk.boneInverses[i])); for (let i = 0; i < N; i++) { v.set(0, 0, 0); for (let j = 0; j < 4; j++) { const W = SW[i * 4 + j]; if (W) v.addScaledVector(w.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]).applyMatrix4(BM[SI[i * 4 + j]]), W); } y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } sc = k / (y1 - y0); }
    // مصفوفات العضم بس هي اللي بتتخزن (نسخة 164)، والنقط بتتحرك على كارت الشاشة. قبل كده كانت كل نقطة بتتحسب وتتخزن لكل لقطة:
    // ثواني تعليق أول ما تدخلوا المكان، وعشرات الميجا في الذاكرة لكل خروجة
    const W = nb * 3, D = new Float32Array(W * H * 4); let row = 0;
    for (const c of clips) {
      const a = J.clips[c.from || c];
      for (let f = 0; f < a.n; f++, row++) { if (!(f & 3)) await rest1();
        nodes.forEach((b, bi) => { if (!b) return; if (a.skip.includes(bi)) b.quaternion.copy(rest[bi]); else { const z = a.off + (bi * a.n + f) * 4; b.quaternion.set(J.q[z], J.q[z + 1], J.q[z + 2], J.q[z + 3]).normalize(); } const t = a.tr && a.tr[J.bones[bi]]; if (t) b.position.set(t[f * 3], t[f * 3 + 1], t[f * 3 + 2]); else b.position.copy(restP[bi]); });
        g.scene.updateMatrixWorld(true);
        if (c.from) { allRest.forEach(([b, q]) => { if (/Finger/.test(b.name)) b.quaternion.copy(q); }); g.scene.updateMatrixWorld(true); headUp(by, p0); for (const s of ['L', 'R']) holdArm(by, s, c[s], c.up || [0, .5, .8], c.palm || [0, -.6, .7], sc); g.scene.updateMatrixWorld(true); }
        for (let i = 0; i < nb; i++) { const e = BM[i].multiplyMatrices(sk.bones[i].matrixWorld, sk.boneInverses[i]).elements; let u = (row * W + i * 3) * 4; for (let r = 0; r < 3; r++) { D[u++] = e[r] * sc; D[u++] = e[4 + r] * sc; D[u++] = e[8 + r] * sc; D[u++] = e[12 + r] * sc; } }
      }
    }
    nodes.forEach((b, i) => { if (b) { b.quaternion.copy(rest[i]); b.position.copy(restP[i]); } }); allRest.forEach(([b, q]) => b.quaternion.copy(q)); g.scene.updateMatrixWorld(true);
    const tp = new THREE.DataTexture(D, W, H, THREE.RGBAFormat, THREE.FloatType); tp.needsUpdate = true;
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(base, 3)); G.setAttribute('normal', new THREE.BufferAttribute(bn, 3)); G.setAttribute('uv', geo.attributes.uv); G.setAttribute('aC', geo.attributes.color); G.setAttribute('aSI', new THREE.BufferAttribute(SI, 4)); G.setAttribute('aSW', new THREE.BufferAttribute(SW, 4)); G.setIndex(geo.index);
    return { G, tp, C, map: mesh.material.map }; } finally { free(); }
  })());
}
const VS = `uniform sampler2D uP; attribute vec4 iF; attribute vec4 iT; attribute vec4 iB; attribute vec4 aC; attribute vec4 aSI; attribute vec4 aSW; varying vec3 vCm; varying vec4 vT, vB;
void cSkin(out vec4 a, out vec4 b, out vec4 c){ a = b = c = vec4(0.); ivec2 r = ivec2(int(iF.x), int(iF.y));
  for (int j = 0; j < 4; j++) { float w = aSW[j]; if (w <= 0.) continue; int k = int(aSI[j] + .5) * 3;
    a += w * mix(texelFetch(uP, ivec2(k, r.x), 0), texelFetch(uP, ivec2(k, r.y), 0), iF.z);
    b += w * mix(texelFetch(uP, ivec2(k + 1, r.x), 0), texelFetch(uP, ivec2(k + 1, r.y), 0), iF.z);
    c += w * mix(texelFetch(uP, ivec2(k + 2, r.x), 0), texelFetch(uP, ivec2(k + 2, r.y), 0), iF.z); } }\n`;
const SKN = 'vec4 sA, sB, sC; cSkin(sA, sB, sC); ', SKP = 'vec4 p4 = vec4(position, 1.); vec3 transformed = vec3(dot(sA, p4), dot(sB, p4), dot(sC, p4));';
function mats(b, face) {
  const U = { uP: { value: b.tp } }; if (face) U.uFace = { value: face };
  const m = new THREE.MeshStandardMaterial({ map: b.map, roughness: .85, metalness: 0 });
  // iF: لقطتين ونسبة الخلط بينهم، iT/iB: لون الفوقاني والبنطلون (والرابع قوة اللون)
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = VS + sh.vertexShader.replace('#include <beginnormal_vertex>', SKN + 'vec3 objectNormal = normalize(vec3(dot(sA.xyz, normal), dot(sB.xyz, normal), dot(sC.xyz, normal)));').replace('#include <begin_vertex>', SKP + ' vCm = aC.rgb; vT = iT; vB = iB;');
    sh.fragmentShader = (face ? 'uniform sampler2D uFace;\n' : '') + 'varying vec3 vCm; varying vec4 vT, vB;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      ${face ? `{ vec2 h = vec2(vMapUv.x * 2. - 1., vMapUv.y), gx = dFdx(h), gy = dFdy(h), a = (h - vec2(.28, .15)) / vec2(.44, .40), e = (h - vec2(.165, .835)) / vec2(.185, .165);
        vec2 k = smoothstep(vec2(0.), vec2(.05), a) * smoothstep(vec2(0.), vec2(.05), 1. - a); float w = k.x * k.y; vec2 s = vec2(.703125 / .44, 1. / .40);
        if (w > 0.) diffuseColor.rgb = mix(diffuseColor.rgb, textureGrad(uFace, a * vec2(.703125, 1.), gx * s, gy * s).rgb, w);
        k = step(vec2(.02), e) * step(vec2(.02), 1. - e); s = vec2(.296875 / .185, .408654 / .165); if (k.x * k.y > 0.) diffuseColor.rgb = textureGrad(uFace, vec2(.703125, 0.) + e * vec2(.296875, .408654), gx * s, gy * s).rgb; }` : ''}
      { float lum = dot(diffuseColor.rgb, vec3(.299,.587,.114)); float s = clamp(lum / .32, .45, 1.4);
        diffuseColor.rgb = mix(diffuseColor.rgb, vT.rgb * s, smoothstep(.10, .34, vCm.r) * vT.a); diffuseColor.rgb = mix(diffuseColor.rgb, vB.rgb * s, smoothstep(.10, .34, vCm.g) * vB.a); }`);
  };
  // نور السما على الناس اللي في الضل: وشوشهم كانت بتبان بني غامق
  { const f = m.onBeforeCompile; m.onBeforeCompile = sh => { f(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectDiffuse *= 2.1;'); }; }
  m.customProgramCacheKey = () => 'crowd191' + (face ? 'f' : '');
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = VS.replace('varying vec3 vCm; varying vec4 vT, vB;', '') + sh.vertexShader.replace('#include <begin_vertex>', SKN + SKP); };
  d.customProgramCacheKey = () => 'crowdD164';
  return { m, d };
}
/* ---------- مجموعة ناس ---------- */
// وش بدقة الصورة الأصلية للأماكن اللي الناس فيها قريبة: قبل كده كان واخد 130 نقطة بس من صورة الشخصية كلها (نسخة 191)
const FACE = {}, faceOf = n => FACE[n] || (FACE[n] = (async () => {
  const u = `models/crowd_${n}_face.webp?v=1`; let t;
  try { const b = await createImageBitmap(await (await fetch(u)).blob()); t = new THREE.Texture(b); t.needsUpdate = true; } catch { t = await new THREE.TextureLoader().loadAsync(u); }   // الصورة بتتفك بعيد عن الرسم
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t;
})().catch(() => { delete FACE[n]; return null; }));
export async function createCrowd({ loadGLB, scene, names, clips = ['idle', 'walk'], max = 24, shadow = true, faces = false }) {
  const [list, fl] = await Promise.all([Promise.all(names.map(n => bake(loadGLB, n, clips).catch(e => { console.warn('crowd', n, e); return null; }))), Promise.all(names.map(n => faces ? faceOf(n) : null))]);
  const T = {}, people = [], grp = new THREE.Group(); scene.add(grp);
  names.forEach((n, i) => {
    const b = list[i]; if (!b) return; const { m, d } = mats(b, fl[i]), g = b.G.clone(); g.setIndex(b.G.index);
    const at = k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(THREE.DynamicDrawUsage); return a; };
    const F = at(4), A = at(4), B = at(4); g.setAttribute('iF', F); g.setAttribute('iT', A); g.setAttribute('iB', B);
    const im = new THREE.InstancedMesh(g, m, max); im.customDepthMaterial = d; im.frustumCulled = false; im.castShadow = shadow; im.receiveShadow = true; im.count = 0; im.visible = false; grp.add(im);
    T[n] = { im, F, A, B, b, n: 0 };
  });
  const have = names.filter(n => T[n]), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(), s = V(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), cf = V();
  const pickG = g => { const l = have.filter(n => n[0] === g); return l.length ? l : have; };
  const api = {
    grp, people, T, have,
    // o: { model | g, x, y, z, yaw, clip, top, bottom, scale, rate }
    add(o = {}) {
      const g = o.g || (Math.random() < .5 ? 'm' : 'f'), l = pickG(g), r = o.rnd ? o.rnd() : Math.random(), model = T[o.model] ? o.model : l[(r * l.length) | 0]; if (!model) return null;
      const P = { y: 0, yaw: 0, scale: 1, rate: 1, visible: true, t: (o.rnd ? o.rnd() : Math.random()) * 5, ...o, model, g: model[0], clip: o.clip || 'idle', prev: null, mix: 1, v: 0 }; people.push(P); return P;
    },
    remove(P) { const i = people.indexOf(P); if (i >= 0) people.splice(i, 1); },
    set(P, clip) { if (P.clip === clip) return; P.prev = P.clip; P.pt = P.t; P.clip = clip; P.mix = 0; if (clip !== 'walk') P.t = P.hold0 ? 0 : P.t; else P.t = 0; },
    update(dt, cam, far = 70) {
      for (const n of have) T[n].n = 0;
      if (cam) cam.getWorldDirection(cf);
      for (const P of people) {
        P.t += dt * P.rate; if (P.mix < 1) P.mix = Math.min(1, P.mix + dt * 5);
        if (!P.visible) continue; const o = T[P.model]; if (!o || o.n >= max) continue;
        if (cam) { const dx = P.x - cam.position.x, dz = P.z - cam.position.z, dy = P.y - cam.position.y, d = Math.hypot(dx, dy, dz); if (d > far || Math.hypot(dx, dz) < .75 && dy > -2.2 && dy < .3 || (d > 6 && dx * cf.x + dy * cf.y + dz * cf.z < -3)) continue; }
        const C = o.b.C[P.clip] || o.b.C.idle, fr = clip => { const K = o.b.C[clip] || C; return K; };
        // المشي: طول الخطوة على قد السرعة
        const rate = P.clip === 'walk' ? (P.v || 1.2) / (P.g === 'f' ? 1.31 : 1.13) / P.scale : 1;
        if (P.clip === 'walk') P.w = (P.w || 0) + dt * rate; const tt = P.clip === 'walk' ? P.w : P.t, x = P.once ? Math.min(C.n - 1.001, tt / C.d * (C.n - 1)) : (() => { const u = tt / C.d * (C.n - 1); if (P.clip === 'walk') return u % (C.n - 1); const L = C.n - 1, k = u % (2 * L); return k < L ? k : 2 * L - k - .001; })();
        let a = C.row + Math.floor(x), b = Math.min(C.row + C.n - 1, a + 1), m = x - Math.floor(x);
        if (P.mix < 1 && P.prev) { const K = fr(P.prev); a = K.row + (Math.floor((P.prev === 'walk' ? (P.w || 0) : P.pt) / K.d * (K.n - 1)) % (K.n - 1)); b = C.row + Math.round(x) % C.n; m = P.mix; }
        const i = o.n++; mt.compose(p.set(P.x + (P.nud ? P.nud.x : 0), P.y, P.z + (P.nud ? P.nud.z : 0)), P.q ? P.q : q.setFromAxisAngle(up, P.yaw), s.setScalar(P.scale)); o.im.setMatrixAt(i, mt); o.F.setXYZW(i, a, b, m, 0);
        if (P.top) { c.set(P.top); o.A.setXYZW(i, c.r, c.g, c.b, 1); } else o.A.setXYZW(i, 0, 0, 0, 0); if (P.bottom) { c.set(P.bottom); o.B.setXYZW(i, c.r, c.g, c.b, 1); } else o.B.setXYZW(i, 0, 0, 0, 0);
      }
      for (const n of have) { const o = T[n]; o.im.count = o.n; o.im.visible = o.n > 0; if (o.n) o.im.instanceMatrix.needsUpdate = o.F.needsUpdate = o.A.needsUpdate = o.B.needsUpdate = true; }
    },
    dispose() { CROWDS.delete(api); scene.remove(grp); for (const n of have) { T[n].im.geometry.dispose(); T[n].im.material.dispose(); T[n].im.dispose(); } if (faces) for (const t of fl) t && t.dispose(); },
  };
  CROWDS.add(api); return api;
}
