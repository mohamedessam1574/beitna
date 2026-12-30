// 📦 تجميع الرسم (نسخة 165): البيت فيه مئات الحتت الصغيرة، وكل حتة كانت بتترسم لوحدها كل فريم (ومرة تانية للضل)، وده أكتر حاجة بتتقّل الموبايل.
// هنا أي حتة واقفة في مكانها بقالها شوية بتتحط مع اللي زيها في قطعة واحدة بتترسم مرة واحدة، من غير ما الحتة نفسها تتلمس:
// لسه في مكانها، بتتداس، وأي كود بيحركها أو يخفيها أو يغيّر لونها شغال زي ما هو، وساعتها بتطلع من التجميع لوحدها في نفس الفريم.
import * as THREE from 'three';

const HID = 2;   // الطبقة اللي الكاميرا مش بتشوفها: الحتة المتجمعة بتتنقل لها
{ // الدوس والقياس بيشوفوا الحتت المتجمعة عادي، والنسخة من حتة متجمعة بتطلع باينة
  const R = THREE.Raycaster.prototype;
  for (const k of ['intersectObject', 'intersectObjects']) { const f = R[k]; R[k] = function (...a) { if (this.layers.mask & 1) this.layers.mask |= HID; return f.apply(this, a); }; }
  const cp = THREE.Object3D.prototype.copy;
  THREE.Object3D.prototype.copy = function (s, r) { cp.call(this, s, r); if (this.layers.mask === HID) this.layers.mask = 1; if (this.userData && this.userData.batched) delete this.userData.batched; return this; };
}
const noComp = THREE.Material.prototype.onBeforeCompile, noRender = THREE.Object3D.prototype.onBeforeRender;
const MAPS = ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'aoMap', 'lightMap', 'displacementMap', 'envMap'];

const SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };   // الوش اللي بيترسم في خريطة الضل (زي three.js)

const HOT = { on: false };
for (const C of [THREE.BufferAttribute, THREE.InterleavedBuffer]) Object.defineProperty(C.prototype, 'needsUpdate', { configurable: true, set(v) { if (v === true) { this.version++; if (this._bw) HOT.on = true; } } });
export function initBatch({ scene, renderer, shown, ready = () => true }) {
  const group = new THREE.Group(); group.matrixAutoUpdate = false; group.userData.batch = 1; scene.add(group);
  const items = new Map();      // mesh -> {سجل الحتة}
  const active = [];            // الحتت المتجمعة دلوقتي
  const batches = new Map();    // المفتاح -> [قطع]
  const mats = new Map(), ML = [];   // الخامة -> آخر شكل ليها (وقايمة بيهم عشان اللف كل لقطة ميسيبش زبالة في الذاكرة)
  const nm = new THREE.Matrix3(), v = new THREE.Vector3(), mI = new THREE.Matrix4();
  let scanT = 0, idN = 0, on = true;
  const ids = new WeakMap(), idOf = o => { let i = ids.get(o); if (!i) ids.set(o, i = ++idN); return i; };

  /* ---------- الخامات ---------- */
  // (نسخة 251) شاشة التلفزيون والسينما خرم شفاف (blending مختلف) والفيديو وراه: لو اتجمعت بتتقفل بلون أسود والصوت بس اللي بيطلع
  function matInfo(m) {
    let s = mats.get(m); if (s) return s;
    const std = m.type === 'MeshStandardMaterial';
    const ok = (std || m.type === 'MeshLambertMaterial' || m.type === 'MeshBasicMaterial' || (m.type === 'MeshPhysicalMaterial' && !m.transmission)) && m.visible && !m.transparent && m.blending === THREE.NormalBlending && m.colorWrite && m.depthWrite && m.depthTest && !m.wireframe && !(m.alphaTest && !m.map) && !m.alphaHash && !m.polygonOffset && !m.displacementMap && !m.clippingPlanes;
    const flat = ok && !m.alphaTest && m.onBeforeCompile === noComp && !m.vertexColors && !MAPS.some(k => m[k] && !(k === 'envMap' && std && m[k] === scene.environment && scene.userData.shineK)) && m.color.r <= 1 && m.color.g <= 1 && m.color.b <= 1;
    // plain: خامة سادة. glow: سادة وبتنوّر من نفسها (لمبات الزينة والأباجورات). dull: لون بس من غير نور (نسخة 220)
    const dull = flat && m.type === 'MeshBasicMaterial', plain = dull || flat && std, glow = plain && !dull && emi(m) > 0;
    s = { m, ok, plain, glow, n: 0, key: '', r: 0, g: 0, b: 0, ro: 0, me: 0, e: 0, env: null, v: 0, tr: false }; snapMat(s);
    s.key = plain ? (dull ? 'd' + (m.toneMapped ? 1 : 0) : glow ? 'g' : 'c') + m.side + (m.flatShading ? 1 : 0) + (m.fog ? 1 : 0) : 'm' + idOf(m);
    mats.set(m, s); ML.push(s); return s;
  }
  const emi = m => m.emissive ? (m.emissive.r + m.emissive.g + m.emissive.b) * m.emissiveIntensity : 0;
  function snapMat(s) { const m = s.m; s.v = m.version; s.tr = m.transparent || !m.visible; if (m.color) { s.r = m.color.r; s.g = m.color.g; s.b = m.color.b; } s.ro = m.roughness; s.me = m.metalness; s.sd = m.side; s.ss = m.shadowSide; s.e = emi(m); if (s.glow) { s.er = m.emissive.r; s.eg = m.emissive.g; s.eb = m.emissive.b; } s.env = m.envMap; s.map = m.map; s.sh = m.envMap ? m.envMapIntensity / (scene.userData.shineK || 1) : 0; }
  function matChanged(s) {
    const m = s.m; if ((m.transparent || !m.visible) !== s.tr) return true;
    if (m.side !== s.sd || m.shadowSide !== s.ss) return true;
    if (!s.plain) return false;   // الخامة نفسها بترسم القطعة، فأي تغيير فيها بيبان لوحده
    return m.color.r !== s.r || m.color.g !== s.g || m.color.b !== s.b || m.roughness !== s.ro || m.metalness !== s.me || m.envMap !== s.env || m.map !== s.map || emi(m) !== s.e || (s.glow && (m.emissive.r !== s.er || m.emissive.g !== s.eg || m.emissive.b !== s.eb)) || (s.env && Math.abs(m.envMapIntensity / (scene.userData.shineK || 1) - s.sh) > .001);
  }

  /* ---------- القطع ---------- */
  // خامة واحدة لكل الحتت السادة: اللون واللمعة والمعدن مكتوبين على النقط نفسها، فمئات الحتت بتترسم مرة واحدة بنفس الشكل بالظبط
  const shared = {}, uShine = { value: 1 };
  function plainMat(m, key) {
    if (shared[key]) return shared[key];
    if (key[0] === 'd') { const x = shared[key] = new THREE.MeshBasicMaterial({ vertexColors: true, side: m.side, fog: m.fog, toneMapped: m.toneMapped }); return x; }
    const glow = key[0] === 'g', x = shared[key] = new THREE.MeshStandardMaterial({ vertexColors: true, side: m.side, flatShading: m.flatShading, fog: m.fog });
    x.userData.ownEnv = 1;
    x.onBeforeCompile = sh => {
      sh.uniforms.uShine = uShine;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aM; varying vec3 vAM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAM = aM;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAM; uniform float uShine;')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vAM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vAM.y;')
        .replace('#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replace(/envMapIntensity/g, '( vAM.z > 0. ? vAM.z * uShine : envMapIntensity )'));
      if (glow) { sh.vertexShader = sh.vertexShader.replace('attribute vec3 aM;', 'attribute vec3 aM, aE; varying vec3 vAE;').replace('vAM = aM;', 'vAM = aM; vAE = aE;'); sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vAM;', 'varying vec3 vAM, vAE;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vAE;'); }
    };
    x.customProgramCacheKey = () => glow ? 'batchE' : 'batch'; return x;
  }
  function newBatch(key, info, r, nv, ni) {
    const g = new THREE.BufferGeometry(), uv = !info.plain, col = info.plain || info.m.vertexColors;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int16Array(nv * 4), 4, true));
    if (info.plain && info.key[0] !== 'd') g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    if (info.glow) g.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    if (uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2));
    if (col) g.setAttribute('color', new THREE.BufferAttribute(new Uint16Array(nv * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(ni), 1)); g.setDrawRange(0, 0);
    for (const k in g.attributes) g.attributes[k].setUsage(THREE.DynamicDrawUsage);
    const mesh = new THREE.Mesh(g, info.plain ? plainMat(info.m, info.key) : info.m);
    mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; mesh.castShadow = r.cast && !!info.m.alphaTest; mesh.receiveShadow = r.recv; mesh.userData.batch = 1; mesh.raycast = () => { };
    group.add(mesh);
    const b = { key, mesh, g, nv, ni, v: 0, i: 0, live: 0 }; let l = batches.get(key); if (!l) batches.set(key, l = []); l.push(b); return b;
  }
  const up = (a, s, n) => { a.addUpdateRange(s * a.itemSize, n * a.itemSize); a.needsUpdate = true; };
  function write(b, r) {
    const o = r.o, g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, C = g.attributes.color, A = b.g.attributes, n = P.count, M = o.matrixWorld, s = r.vs;
    nm.getNormalMatrix(M); const p = A.position.array, q = A.normal.array;
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M); p[(s + i) * 3] = v.x; p[(s + i) * 3 + 1] = v.y; p[(s + i) * 3 + 2] = v.z;
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); q[(s + i) * 4] = v.x * 32767; q[(s + i) * 4 + 1] = v.y * 32767; q[(s + i) * 4 + 2] = v.z * 32767;
    }
    up(A.position, s, n); up(A.normal, s, n);
    if (A.aM) { const a = A.aM.array, m = o.material, sh = r.mi.sh; for (let i = 0; i < n; i++) { const w = (s + i) * 3; a[w] = m.roughness; a[w + 1] = m.metalness; a[w + 2] = sh; } up(A.aM, s, n); }
    if (A.aE) { const a = A.aE.array, m = o.material, k = m.emissiveIntensity, e = m.emissive; for (let i = 0; i < n; i++) { const w = (s + i) * 3; a[w] = e.r * k; a[w + 1] = e.g * k; a[w + 2] = e.b * k; } up(A.aE, s, n); }
    if (A.uv) { const u = A.uv.array; if (U) for (let i = 0; i < n; i++) { u[(s + i) * 2] = U.getX(i); u[(s + i) * 2 + 1] = U.getY(i); } up(A.uv, s, n); }
    if (A.color) { const c = A.color.array, k = o.material.color, pl = r.mi.plain; for (let i = 0; i < n; i++) { const w = (s + i) * 4; c[w] = (pl ? k.r : C ? C.getX(i) : 1) * 65535; c[w + 1] = (pl ? k.g : C ? C.getY(i) : 1) * 65535; c[w + 2] = (pl ? k.b : C ? C.getZ(i) : 1) * 65535; c[w + 3] = 65535; } up(A.color, s, n); }
    index(b, r, true); cast(b, r);
  }
  function index(b, r, live) {
    const I = b.g.index.array, g = r.g, S = g.index, dr = g.drawRange, n = r.ni, e = r.is;
    if (!live) I.fill(0, e, e + n);
    else { const flip = r.o.matrixWorld.determinant() < 0; for (let i = 0; i < n; i += 3) { const a = S ? S.getX(i) : i, x = S ? S.getX(i + 1) : i + 1, y = S ? S.getX(i + 2) : i + 2; I[e + i] = r.vs + a; I[e + i + 1] = r.vs + (flip ? y : x); I[e + i + 2] = r.vs + (flip ? x : y); } }
    up(b.g.index, e, n);
  }

  /* ---------- الضل (نسخة 220) ---------- */
  // خريطة الضل مش محتاجة لون، فكل الحتت الواقفة اللي بترمي ضل بتترسم فيها مرة واحدة بدل ما كل خامة تترسم لوحدها.
  // القطعة دي مبتبانش للكاميرا خالص: بتشتغل وقت رسم خريطة الضل بس
  const casters = new Map(); let inShadow = false;
  if (renderer && renderer.shadowMap.render) { const f = renderer.shadowMap.render; renderer.shadowMap.render = function (...a) { inShadow = true; try { return f.apply(this, a); } finally { inShadow = false; } }; }
  const sideOf = m => m.shadowSide !== null ? m.shadowSide : SIDE[m.side];
  function caster(side, nv, ni) {
    let l = casters.get(side); if (!l) casters.set(side, l = []);
    let c = l.find(c => c.nv - c.v >= nv && c.ni - c.i >= ni); if (c) return c;
    const NV = Math.max(24000, nv), NI = Math.max(90000, ni), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NV * 3), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(NI), 1)); g.setDrawRange(0, 0);
    g.attributes.position.setUsage(THREE.DynamicDrawUsage); g.index.setUsage(THREE.DynamicDrawUsage);
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side, shadowSide: side })); mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; mesh.castShadow = true; mesh.userData.batch = mesh.userData.caster = 1; mesh.raycast = () => { };
    mesh.layers.test = () => inShadow; group.add(mesh); c = { side, mesh, g, nv: NV, ni: NI, v: 0, i: 0, live: 0, dead: 0 }; l.push(c); return c;
  }
  function cast(b, r) {
    if (!r.cast || r.o.material.alphaTest) return;
    const side = sideOf(r.o.material); if (r.c && r.c.side !== side) uncast(r);
    if (!r.c) { r.c = caster(side, r.nv, r.ni); r.cv = r.c.v; r.ci = r.c.i; r.c.v += r.nv; r.c.i += r.ni; r.c.g.setDrawRange(0, r.c.i); }
    const c = r.c, p = c.g.attributes.position; p.array.set(b.g.attributes.position.array.subarray(r.vs * 3, (r.vs + r.nv) * 3), r.cv * 3); up(p, r.cv, r.nv);
    const I = c.g.index.array, S = b.g.index.array, d = r.cv - r.vs; for (let i = 0; i < r.ni; i++) I[r.ci + i] = S[r.is + i] + d; up(c.g.index, r.ci, r.ni); c.live++; r.lit = true;
  }
  function dim(r) { if (!r.lit) return; r.lit = false; const c = r.c; c.g.index.array.fill(0, r.ci, r.ci + r.ni); up(c.g.index, r.ci, r.ni); c.live--; }
  function uncast(r) { if (!r.c) return; dim(r); r.c.dead += r.nv; r.c = null; }
  // الحتة مبقاش ليها مكان محجوز (شكلها أو خامتها اتغيّرت)
  function lose(r) { if (r.b) { r.b.dead = (r.b.dead || 0) + r.nv; r.b = null; } uncast(r); }

  /* ---------- دخول وخروج ---------- */
  function leave(r, why) {
    if (!r.b) return; index(r.b, r, false); dim(r); r.b.live--; r.on = false; r.o.layers.mask = 1;
    const i = active.indexOf(r); active[i] = active[active.length - 1]; active.pop();
    if (why === 'move') { r.moves++; r.wait = Math.min(120, 1.5 * 2 ** Math.max(0, r.moves - 6)); }
    r.still = 0;
  }
  // (نسخة 175) القطعة الجديدة مبتاخدش مكان الحتت الأصلية غير لما لونها يجهز على كارت الشاشة، والكتابة مقسومة على كذا مرة بدل ما تتعمل كلها في لقطة
  let more = false;
  function join(list) {
    const need = new Map(); let left = 14000; more = false;
    for (const r of list) {
      if (left <= 0) { more = true; continue; }
      if (r.b && r.b.key === r.key && r.vs >= 0 && r.g === r.o.geometry) { r.on = true; r.b.live++; write(r.b, r); left -= r.nv; active.push(r); r.o.layers.mask = HID; keep(r); continue; }   // رجعت مكانها
      lose(r);
      let l = need.get(r.key); if (!l) need.set(r.key, l = []); l.push(r);
    }
    need.forEach((l, key) => {
      let nv = 0, ni = 0; l.forEach(r => { nv += r.nv; ni += r.ni; });
      let b = (batches.get(key) || []).find(b => b.nv - b.v >= nv && b.ni - b.i >= ni);
      if (!b) { const L = batches.get(key) || [], z = L.findIndex(b => !b.ok && !b.v); if (z >= 0) { group.remove(L[z].mesh); L[z].g.dispose(); L.splice(z, 1); } b = newBatch(key, l[0].mi, l[0], Math.ceil(nv * 1.15) + 200, Math.ceil(ni * 1.15) + 600); }
      if (!b.ok && !(b.ok = ready(b.mesh))) return;
      for (const r of l) { if (left <= 0) { more = true; break; } left -= r.nv; r.b = b; r.vs = b.v; r.is = b.i; b.v += r.nv; b.i += r.ni; b.live++; r.on = true; write(b, r); active.push(r); r.o.layers.mask = HID; keep(r); }
      b.g.setDrawRange(0, b.i);
    });
  }
  // شكل الحتة نفسه بيتغير (اللحاف فوق النايم، الستارة): كانت بتفضل مرسومة بشكلها القديم والرجلين بتطلع منها (نسخة 167)
  // (نسخة 220) موديلات الكنبة والزرع والكرسي نقطها متشابكة ورقم نسختها في مكان تاني، فكانت بتطلع «مش رقم» والحتة عمرها ما بتتجمع
  const ver = a => a ? a.data ? a.data.version : a.version : 0;
  const gVer = g => { const a = g.attributes; return ver(a.position) + ver(a.normal) + ver(a.uv) + ver(a.color) + ver(g.index); };
  const mwEq = (a, b) => a[12] === b[12] && a[14] === b[14] && a[13] === b[13] && a[0] === b[0] && a[5] === b[5] && a[10] === b[10] && a[1] === b[1] && a[2] === b[2] && a[4] === b[4] && a[6] === b[6] && a[8] === b[8] && a[9] === b[9];
  function keep(r) { r.mw.set(r.o.matrixWorld.elements); r.m = r.o.material; r.gv = gVer(r.o.geometry); watch(r.o.geometry); }
  // (نسخة 220) من غير ما نلف على نقط كل حتة كل لقطة: اللي نقطها بتتغير هي اللي بتقول
  const watch = g => { if (g._bw) return; g._bw = true; const a = g.attributes; for (const x of [a.position, a.normal, a.uv, a.color, g.index]) if (x) (x.data || x)._bw = true; };
  const seen = o => { for (; o; o = o.parent) { if (!o.visible) return false; if (o === scene) return true; } return false; };
  let turn = 0;   // الأب بيتشاف مرة واحدة في اللقطة مهما كان عدد ولاده
  const vup = o => { if (o === scene) return o.visible; if (o === null) return false; if (o._sf !== turn) { o._sv = o.visible && vup(o.parent); o._sf = turn; } return o._sv; };

  function eligible(o) {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh || o.userData.batch || o.userData.noBatch || o.renderOrder || o.layers.mask !== 1 || Array.isArray(o.material) || !o.material || o.onBeforeRender !== noRender || o.customDepthMaterial || o.morphTargetInfluences) return false;
    const g = o.geometry, p = g.attributes.position; if (!p || !g.attributes.normal || g.attributes.tangent || g.attributes.uv1 || g.drawRange.start || g.drawRange.count !== Infinity || p.count > 20000 || g.attributes.skinIndex) return false;
    return matInfo(o.material).ok;
  }
  function scan(dt) {
    const still = [];
    const walk = o => {
      if (!o.visible || o.userData.batch || o.userData.noBatch) return;
      if (o.isMesh && eligible(o)) {
        let r = items.get(o); if (!r) items.set(o, r = { o, b: null, on: false, mw: new Float64Array(16), still: 0, moves: 0, wait: 1.5, vs: -1, is: -1 });
        if (mwEq(r.mw, o.matrixWorld.elements) && r.m === o.material && r.gv === gVer(o.geometry)) r.still += dt; else { r.still = 0; keep(r); }
        if (r.still >= r.wait) {
          const g = o.geometry, mi = matInfo(o.material), key = mi.key + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0);
          if (!r.b || r.g !== g || r.key !== key) { lose(r); r.g = g; r.key = key; r.nv = g.attributes.position.count; r.ni = g.index ? g.index.count : r.nv; r.ni -= r.ni % 3; }
          r.mi = mi; r.cast = o.castShadow; r.recv = o.receiveShadow; still.push(r);
        }
      }
      for (const c of o.children) walk(c);
    };
    walk(scene);
    more = false; if (still.length) join(still);
    // نضافة: حتت اتشالت من اللعبة، وقطع فضيت
    if (items.size) for (const [o, r] of items) if (!r.on && !o.parent) { lose(r); items.delete(o); }
    batches.forEach((l, k) => { for (let i = l.length - 1; i >= 0; i--) { const b = l[i]; if (!b.live && (b.dead || 0) > b.v * .5) { group.remove(b.mesh); b.g.dispose(); l.splice(i, 1); items.forEach(r => { if (r.b === b) { r.b = null; r.vs = -1; uncast(r); } }); } } if (!l.length) batches.delete(k); });
    casters.forEach((l, k) => { for (let i = l.length - 1; i >= 0; i--) { const c = l[i]; if (!c.live && c.dead > c.v * .5) { group.remove(c.mesh); c.g.dispose(); l.splice(i, 1); items.forEach(r => { if (r.c === c) { r.c = null; r.lit = false; } }); } } if (!l.length) casters.delete(k); });
  }

  // خامة اتغيرت: كل الحتت بتاعتها بتطلع من التجميع وترجع بالشكل الجديد. لو بتتغير كتير بتترسم لوحدها بخامتها
  function remake(s) {
    for (let i = active.length - 1; i >= 0; i--) if (active[i] && active[i].m === s.m) leave(active[i], 'mat');
    mats.delete(s.m); ML.splice(ML.indexOf(s), 1); const t = matInfo(s.m); t.n = s.n + 1; if (t.n > 3 && t.plain) { t.plain = false; t.key = 'm' + idOf(s.m); }
  }

  return {
    _dbg: { batches, items, active, mats },
    group, stats: () => ({ active: active.length, batches: group.children.length, items: items.size }),
    // قبل الرسم على طول، وبعد ما كل الأماكن اتحسبت
    update(dt) {
      const vis = on && shown(); group.visible = vis; if (!vis) return;
      uShine.value = scene.userData.shineK || 1;
      for (let i = ML.length - 1; i >= 0; i--) if (matChanged(ML[i])) remake(ML[i]);
      const all = HOT.on || turn % 16 === 0; HOT.on = false; turn++;
      for (let i = active.length - 1; i >= 0; i--) {
        const r = active[i], o = r.o;
        if (!mwEq(r.mw, o.matrixWorld.elements) || all && r.gv !== gVer(o.geometry)) { leave(r, 'move'); continue; }
        if (o.material !== r.m || o.geometry !== r.g || o.castShadow !== r.cast || o.receiveShadow !== r.recv) leave(r, 'mat');
        else if (!o.visible || !vup(o.parent)) leave(r, 'hide');
      }
      if ((scanT += dt) > (more ? .08 : .5)) { scan(scanT); scanT = 0; }
    },
    off() { on = false; group.visible = false; while (active.length) leave(active[0], 'off'); },
    on() { on = true; },
  };
}
