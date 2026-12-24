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

export function initBatch({ scene, shown, ready = () => true }) {
  const group = new THREE.Group(); group.matrixAutoUpdate = false; group.userData.batch = 1; scene.add(group);
  const items = new Map();      // mesh -> {سجل الحتة}
  const active = [];            // الحتت المتجمعة دلوقتي
  const batches = new Map();    // المفتاح -> [قطع]
  const mats = new Map();       // الخامة -> آخر شكل ليها
  const nm = new THREE.Matrix3(), v = new THREE.Vector3(), mI = new THREE.Matrix4();
  let scanT = 0, idN = 0, on = true;
  const ids = new WeakMap(), idOf = o => { let i = ids.get(o); if (!i) ids.set(o, i = ++idN); return i; };

  /* ---------- الخامات ---------- */
  function matInfo(m) {
    let s = mats.get(m); if (s) return s;
    const std = m.type === 'MeshStandardMaterial';
    const ok = (std || m.type === 'MeshLambertMaterial' || m.type === 'MeshBasicMaterial' || (m.type === 'MeshPhysicalMaterial' && !m.transmission)) && m.visible && !m.transparent && m.colorWrite && m.depthWrite && m.depthTest && !m.wireframe && !m.alphaTest && !m.alphaHash && !m.polygonOffset && !m.displacementMap && !m.clippingPlanes;
    const plain = ok && std && m.onBeforeCompile === noComp && !m.vertexColors && !MAPS.some(k => m[k] && !(k === 'envMap' && m[k] === scene.environment && scene.userData.shineK)) && (m.emissive.r + m.emissive.g + m.emissive.b === 0 || m.emissiveIntensity === 0) && m.color.r <= 1 && m.color.g <= 1 && m.color.b <= 1;
    s = { m, ok, plain, n: 0, key: '', r: 0, g: 0, b: 0, ro: 0, me: 0, e: 0, env: null, v: 0, tr: false }; snapMat(s);
    s.key = plain ? 'c' + m.side + (m.flatShading ? 1 : 0) + (m.fog ? 1 : 0) : 'm' + idOf(m);
    mats.set(m, s); return s;
  }
  const emi = m => m.emissive ? (m.emissive.r + m.emissive.g + m.emissive.b) * m.emissiveIntensity : 0;
  function snapMat(s) { const m = s.m; s.v = m.version; s.tr = m.transparent || !m.visible; if (m.color) { s.r = m.color.r; s.g = m.color.g; s.b = m.color.b; } s.ro = m.roughness; s.me = m.metalness; s.e = emi(m); s.env = m.envMap; s.map = m.map; s.sh = m.envMap ? m.envMapIntensity / (scene.userData.shineK || 1) : 0; }
  function matChanged(s) {
    const m = s.m; if ((m.transparent || !m.visible) !== s.tr) return true;
    if (!s.plain) return false;   // الخامة نفسها بترسم القطعة، فأي تغيير فيها بيبان لوحده
    return m.color.r !== s.r || m.color.g !== s.g || m.color.b !== s.b || m.roughness !== s.ro || m.metalness !== s.me || m.envMap !== s.env || m.map !== s.map || emi(m) !== s.e || (s.env && Math.abs(m.envMapIntensity / (scene.userData.shineK || 1) - s.sh) > .001);
  }

  /* ---------- القطع ---------- */
  // خامة واحدة لكل الحتت السادة: اللون واللمعة والمعدن مكتوبين على النقط نفسها، فمئات الحتت بتترسم مرة واحدة بنفس الشكل بالظبط
  const shared = {}, uShine = { value: 1 };
  function plainMat(m, key) {
    if (shared[key]) return shared[key];
    const x = shared[key] = new THREE.MeshStandardMaterial({ vertexColors: true, side: m.side, flatShading: m.flatShading, fog: m.fog });
    x.userData.ownEnv = 1;
    x.onBeforeCompile = sh => {
      sh.uniforms.uShine = uShine;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aM; varying vec3 vAM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAM = aM;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAM; uniform float uShine;')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vAM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vAM.y;')
        .replace('#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replace(/envMapIntensity/g, '( vAM.z > 0. ? vAM.z * uShine : envMapIntensity )'));
    };
    x.customProgramCacheKey = () => 'batch'; return x;
  }
  function newBatch(key, info, r, nv, ni) {
    const g = new THREE.BufferGeometry(), uv = !info.plain, col = info.plain || info.m.vertexColors;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int16Array(nv * 4), 4, true));
    if (info.plain) g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    if (uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2));
    if (col) g.setAttribute('color', new THREE.BufferAttribute(new Uint16Array(nv * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(ni), 1)); g.setDrawRange(0, 0);
    for (const k in g.attributes) g.attributes[k].setUsage(THREE.DynamicDrawUsage);
    const mesh = new THREE.Mesh(g, info.plain ? plainMat(info.m, info.key) : info.m);
    mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; mesh.castShadow = r.cast; mesh.receiveShadow = r.recv; mesh.userData.batch = 1; mesh.raycast = () => { };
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
    if (A.uv) { const u = A.uv.array; if (U) for (let i = 0; i < n; i++) { u[(s + i) * 2] = U.getX(i); u[(s + i) * 2 + 1] = U.getY(i); } up(A.uv, s, n); }
    if (A.color) { const c = A.color.array, k = o.material.color, pl = r.mi.plain; for (let i = 0; i < n; i++) { const w = (s + i) * 4; c[w] = (pl ? k.r : C ? C.getX(i) : 1) * 65535; c[w + 1] = (pl ? k.g : C ? C.getY(i) : 1) * 65535; c[w + 2] = (pl ? k.b : C ? C.getZ(i) : 1) * 65535; c[w + 3] = 65535; } up(A.color, s, n); }
    index(b, r, true);
  }
  function index(b, r, live) {
    const I = b.g.index.array, g = r.g, S = g.index, dr = g.drawRange, n = r.ni, e = r.is;
    if (!live) I.fill(0, e, e + n);
    else { const flip = r.o.matrixWorld.determinant() < 0; for (let i = 0; i < n; i += 3) { const a = S ? S.getX(i) : i, x = S ? S.getX(i + 1) : i + 1, y = S ? S.getX(i + 2) : i + 2; I[e + i] = r.vs + a; I[e + i + 1] = r.vs + (flip ? y : x); I[e + i + 2] = r.vs + (flip ? x : y); } }
    up(b.g.index, e, n);
  }

  /* ---------- دخول وخروج ---------- */
  function leave(r, why) {
    if (!r.b) return; index(r.b, r, false); r.b.live--; r.on = false; r.o.layers.mask = 1;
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
      if (r.b) { r.b.dead = (r.b.dead || 0) + r.nv; r.b = null; }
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
  const gVer = g => g.attributes.position.version + (g.attributes.normal ? g.attributes.normal.version : 0) + (g.attributes.uv ? g.attributes.uv.version : 0) + (g.attributes.color ? g.attributes.color.version : 0) + (g.index ? g.index.version : 0);
  const mwEq = (a, b) => a[12] === b[12] && a[14] === b[14] && a[13] === b[13] && a[0] === b[0] && a[5] === b[5] && a[10] === b[10] && a[1] === b[1] && a[2] === b[2] && a[4] === b[4] && a[6] === b[6] && a[8] === b[8] && a[9] === b[9];
  function keep(r) { r.mw.set(r.o.matrixWorld.elements); r.m = r.o.material; r.gv = gVer(r.o.geometry); }
  const seen = o => { for (; o; o = o.parent) { if (!o.visible) return false; if (o === scene) return true; } return false; };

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
          if (!r.b || r.g !== g || r.key !== key) { if (r.b) { r.b.dead = (r.b.dead || 0) + r.nv; r.b = null; } r.g = g; r.key = key; r.nv = g.attributes.position.count; r.ni = g.index ? g.index.count : r.nv; r.ni -= r.ni % 3; }
          r.mi = mi; r.cast = o.castShadow; r.recv = o.receiveShadow; still.push(r);
        }
      }
      for (const c of o.children) walk(c);
    };
    walk(scene);
    more = false; if (still.length) join(still);
    // نضافة: حتت اتشالت من اللعبة، وقطع فضيت
    if (items.size) for (const [o, r] of items) if (!r.on && !o.parent) { if (r.b) r.b.dead = (r.b.dead || 0) + r.nv; items.delete(o); }
    batches.forEach((l, k) => { for (let i = l.length - 1; i >= 0; i--) { const b = l[i]; if (!b.live && (b.dead || 0) > b.v * .5) { group.remove(b.mesh); b.g.dispose(); l.splice(i, 1); items.forEach(r => { if (r.b === b) { r.b = null; r.vs = -1; } }); } } if (!l.length) batches.delete(k); });
  }

  // خامة اتغيرت: كل الحتت بتاعتها بتطلع من التجميع وترجع بالشكل الجديد. لو بتتغير كتير بتترسم لوحدها بخامتها
  function remake(s) {
    for (let i = active.length - 1; i >= 0; i--) if (active[i] && active[i].m === s.m) leave(active[i], 'mat');
    mats.delete(s.m); const t = matInfo(s.m); t.n = s.n + 1; if (t.n > 3 && t.plain) { t.plain = false; t.key = 'm' + idOf(s.m); }
  }

  return {
    _dbg: { batches, items, active, mats },
    group, stats: () => ({ active: active.length, batches: group.children.length, items: items.size }),
    // قبل الرسم على طول، وبعد ما كل الأماكن اتحسبت
    update(dt) {
      const vis = on && shown(); group.visible = vis; if (!vis) return;
      uShine.value = scene.userData.shineK || 1;
      for (const s of mats.values()) if (matChanged(s)) remake(s);
      for (let i = active.length - 1; i >= 0; i--) {
        const r = active[i], o = r.o;
        if (!mwEq(r.mw, o.matrixWorld.elements) || r.gv !== gVer(o.geometry)) leave(r, 'move');
        else if (o.material !== r.m || o.geometry !== r.g || o.castShadow !== r.cast || o.receiveShadow !== r.recv) leave(r, 'mat');
        else if (!seen(o)) leave(r, 'hide');
      }
      if ((scanT += dt) > (more ? .08 : .5)) { scan(scanT); scanT = 0; }
    },
    off() { on = false; group.visible = false; while (active.length) leave(active[0], 'off'); },
    on() { on = true; },
  };
}
