// 🧍 ناس حقيقيين في الشارع والخروجات (نسخة 154): نسخ خفيفة من شخصيات اللعبة، كل شكل بيترسم مرة واحدة لكل الناس اللي منه.
// حركة العضم بتتحسب مرة واحدة في الأول وتتخزّن في صورة، فالموبايل بيحرّك عشرات الناس من غير تعب.
import * as THREE from 'three';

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
async function bake(loadGLB, name, clips) {
  const key = name + ':' + clips.join(); if (BAKED[key]) return BAKED[key];
  return (BAKED[key] = (async () => {
    const [g, J] = await Promise.all([loadGLB('crowd_' + name), anims(name[0])]);
    let mesh = null; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isSkinnedMesh) mesh = o; });
    const geo = mesh.geometry, sk = mesh.skeleton, N = geo.attributes.position.count, pos = geo.attributes.position, nor = geo.attributes.normal, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    // الأسامي: اللودر بيشيل المسافات من أسماء العضم
    const san = s => THREE.PropertyBinding.sanitizeNodeName(s), by = {}; g.scene.traverse(o => { by[o.name] = o; });
    const nodes = J.bones.map(b => by[san(b)] || null), rest = nodes.map(b => b && b.quaternion.clone()), restP = nodes.map(b => b && b.position.clone());
    const C = {}; let H = 0; for (const c of clips) { const a = J.clips[c]; C[c] = { row: H, n: a.n, d: a.d }; H += a.n; }
    const P = new Uint16Array(N * H * 4), R = new Uint8Array(N * H * 4), half = THREE.DataUtils.toHalfFloat, m = new THREE.Matrix4(), v = V(), w = V(), o = V(), q = V();
    // المقاس: نفس طول شخصيات اللعبة
    const k = name[0] === 'f' ? 1.9 : 2.0; let sc = 0;
    const BM = sk.bones.map(() => new THREE.Matrix4());
    const base = new Float32Array(N * 3), bn = new Float32Array(N * 3), SI = new Uint8Array(N * 4), SW = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(mesh.bindMatrix); base.set([v.x, v.y, v.z], i * 3); v.fromBufferAttribute(nor, i).transformDirection(mesh.bindMatrix); bn.set([v.x, v.y, v.z], i * 3); for (let j = 0; j < 4; j++) { SI[i * 4 + j] = si.getComponent(i, j); SW[i * 4 + j] = sw.getComponent(i, j); } }
    if (!sc) { let y0 = 1e9, y1 = -1e9; sk.bones.forEach((b, i) => BM[i].multiplyMatrices(b.matrixWorld, sk.boneInverses[i])); for (let i = 0; i < N; i++) { v.set(0, 0, 0); for (let j = 0; j < 4; j++) { const W = SW[i * 4 + j]; if (W) v.addScaledVector(w.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]).applyMatrix4(BM[SI[i * 4 + j]]), W); } y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } sc = k / (y1 - y0); }
    let row = 0;
    for (const c of clips) {
      const a = J.clips[c];
      for (let f = 0; f < a.n; f++, row++) {
        nodes.forEach((b, bi) => { if (!b) return; if (a.skip.includes(bi)) b.quaternion.copy(rest[bi]); else { const z = a.off + (bi * a.n + f) * 4; b.quaternion.set(J.q[z], J.q[z + 1], J.q[z + 2], J.q[z + 3]).normalize(); } const t = a.tr && a.tr[J.bones[bi]]; if (t) b.position.set(t[f * 3], t[f * 3 + 1], t[f * 3 + 2]); else b.position.copy(restP[bi]); });
        g.scene.updateMatrixWorld(true); sk.bones.forEach((b, i) => BM[i].multiplyMatrices(b.matrixWorld, sk.boneInverses[i]));
        for (let i = 0; i < N; i++) {
          v.set(0, 0, 0); o.set(0, 0, 0); const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], nx = bn[i * 3], ny = bn[i * 3 + 1], nz = bn[i * 3 + 2];
          for (let j = 0; j < 4; j++) { const W = SW[i * 4 + j]; if (!W) continue; const e = BM[SI[i * 4 + j]].elements; v.x += W * (e[0] * x + e[4] * y + e[8] * z + e[12]); v.y += W * (e[1] * x + e[5] * y + e[9] * z + e[13]); v.z += W * (e[2] * x + e[6] * y + e[10] * z + e[14]); o.x += W * (e[0] * nx + e[4] * ny + e[8] * nz); o.y += W * (e[1] * nx + e[5] * ny + e[9] * nz); o.z += W * (e[2] * nx + e[6] * ny + e[10] * nz); }
          o.normalize(); const u = (row * N + i) * 4; P[u] = half(v.x * sc); P[u + 1] = half(v.y * sc); P[u + 2] = half(v.z * sc); P[u + 3] = half(1); R[u] = (o.x * .5 + .5) * 255; R[u + 1] = (o.y * .5 + .5) * 255; R[u + 2] = (o.z * .5 + .5) * 255; R[u + 3] = 255;
        }
      }
    }
    nodes.forEach((b, i) => { if (b) { b.quaternion.copy(rest[i]); b.position.copy(restP[i]); } }); g.scene.updateMatrixWorld(true);
    const tp = new THREE.DataTexture(P, N, H, THREE.RGBAFormat, THREE.HalfFloatType), tn = new THREE.DataTexture(R, N, H, THREE.RGBAFormat, THREE.UnsignedByteType); tp.needsUpdate = tn.needsUpdate = true;
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); G.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3).fill(1), 3)); G.setAttribute('uv', geo.attributes.uv); G.setAttribute('aC', geo.attributes.color); G.setIndex(geo.index);
    return { G, tp, tn, C, map: mesh.material.map };
  })());
}
const VS = `uniform sampler2D uP, uN; attribute vec4 iF; attribute vec4 iT; attribute vec4 iB; attribute vec4 aC; varying vec3 vCm; varying vec4 vT, vB;
vec3 cP(float r){ return texelFetch(uP, ivec2(gl_VertexID, int(r)), 0).xyz; } vec3 cN(float r){ return texelFetch(uN, ivec2(gl_VertexID, int(r)), 0).xyz * 2. - 1.; }\n`;
function mats(b) {
  const U = { uP: { value: b.tp }, uN: { value: b.tn } };
  const m = new THREE.MeshStandardMaterial({ map: b.map, roughness: .85, metalness: 0 });
  // iF: لقطتين ونسبة الخلط بينهم، iT/iB: لون الفوقاني والبنطلون (والرابع قوة اللون)
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = VS + sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(mix(cN(iF.x), cN(iF.y), iF.z));').replace('#include <begin_vertex>', 'vec3 transformed = mix(cP(iF.x), cP(iF.y), iF.z); vCm = aC.rgb; vT = iT; vB = iB;');
    sh.fragmentShader = 'varying vec3 vCm; varying vec4 vT, vB;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { float lum = dot(diffuseColor.rgb, vec3(.299,.587,.114)); float s = clamp(lum / .32, .45, 1.4);
        diffuseColor.rgb = mix(diffuseColor.rgb, vT.rgb * s, vCm.r * vT.a); diffuseColor.rgb = mix(diffuseColor.rgb, vB.rgb * s, vCm.g * vB.a); }`);
  };
  m.customProgramCacheKey = () => 'crowd153';
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = VS.replace('varying vec3 vCm; varying vec4 vT, vB;', '') + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = mix(cP(iF.x), cP(iF.y), iF.z);'); };
  d.customProgramCacheKey = () => 'crowdD153';
  return { m, d };
}
/* ---------- مجموعة ناس ---------- */
export async function createCrowd({ loadGLB, scene, names, clips = ['idle', 'walk'], max = 24, shadow = true }) {
  const list = await Promise.all(names.map(n => bake(loadGLB, n, clips).catch(e => { console.warn('crowd', n, e); return null; })));
  const T = {}, people = [], grp = new THREE.Group(); scene.add(grp);
  names.forEach((n, i) => {
    const b = list[i]; if (!b) return; const { m, d } = mats(b), g = b.G.clone(); g.setIndex(b.G.index);
    const at = k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(THREE.DynamicDrawUsage); return a; };
    const F = at(4), A = at(4), B = at(4); g.setAttribute('iF', F); g.setAttribute('iT', A); g.setAttribute('iB', B);
    const im = new THREE.InstancedMesh(g, m, max); im.customDepthMaterial = d; im.frustumCulled = false; im.castShadow = shadow; im.receiveShadow = true; im.count = 0; im.visible = false; grp.add(im);
    T[n] = { im, F, A, B, b, n: 0 };
  });
  const have = names.filter(n => T[n]), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(), s = V(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), cf = V();
  const pickG = g => { const l = have.filter(n => n[0] === g); return l.length ? l : have; };
  return {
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
        if (cam) { const dx = P.x - cam.position.x, dz = P.z - cam.position.z, dy = P.y - cam.position.y, d = Math.hypot(dx, dy, dz); if (d > far || (d > 6 && dx * cf.x + dy * cf.y + dz * cf.z < -3)) continue; }
        const C = o.b.C[P.clip] || o.b.C.idle, fr = clip => { const K = o.b.C[clip] || C; return K; };
        // المشي: طول الخطوة على قد السرعة
        const rate = P.clip === 'walk' ? (P.v || 1.2) / (P.g === 'f' ? 1.31 : 1.13) / P.scale : 1;
        if (P.clip === 'walk') P.w = (P.w || 0) + dt * rate; const tt = P.clip === 'walk' ? P.w : P.t, x = P.once ? Math.min(C.n - 1.001, tt / C.d * (C.n - 1)) : (() => { const u = tt / C.d * (C.n - 1); if (P.clip === 'walk') return u % (C.n - 1); const L = C.n - 1, k = u % (2 * L); return k < L ? k : 2 * L - k - .001; })();
        let a = C.row + Math.floor(x), b = Math.min(C.row + C.n - 1, a + 1), m = x - Math.floor(x);
        if (P.mix < 1 && P.prev) { const K = fr(P.prev); a = K.row + (Math.floor((P.prev === 'walk' ? (P.w || 0) : P.pt) / K.d * (K.n - 1)) % (K.n - 1)); b = C.row + Math.round(x) % C.n; m = P.mix; }
        const i = o.n++; mt.compose(p.set(P.x, P.y, P.z), P.q ? P.q : q.setFromAxisAngle(up, P.yaw), s.setScalar(P.scale)); o.im.setMatrixAt(i, mt); o.F.setXYZW(i, a, b, m, 0);
        if (P.top) { c.set(P.top); o.A.setXYZW(i, c.r, c.g, c.b, 1); } else o.A.setXYZW(i, 0, 0, 0, 0); if (P.bottom) { c.set(P.bottom); o.B.setXYZW(i, c.r, c.g, c.b, 1); } else o.B.setXYZW(i, 0, 0, 0, 0);
      }
      for (const n of have) { const o = T[n]; o.im.count = o.n; o.im.visible = o.n > 0; if (o.n) o.im.instanceMatrix.needsUpdate = o.F.needsUpdate = o.A.needsUpdate = o.B.needsUpdate = true; }
    },
    dispose() { scene.remove(grp); for (const n of have) { T[n].im.geometry.dispose(); T[n].im.material.dispose(); T[n].im.dispose(); } },
  };
}
