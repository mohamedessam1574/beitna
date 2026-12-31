// 👵 جسم الست نعمة (ليلة الرعب): ست كبيرة هزيلة بوش وجلد وإيدين ورجلين حقيقيين، وقميص قماش نازل على العضم، وشعر مبلول بيتحرك لوحده.
// الجسم متفصّل على هيكل rb_f_2 نفسه فكل الحركات الجاهزة ماشية معاه. الملف models/nt_lady.bin، والوصف في README.
import * as THREE from 'three';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let binP = null, binD = null; const bin = () => binP || (binP = fetch('models/nt_lady.bin?v=1').then(r => { if (!r.ok) throw new Error('lady ' + r.status); return r.arrayBuffer(); }).then(b => { const n = new DataView(b).getUint32(0, true); return binD = { h: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, o: 4 + n }; }).catch(e => { binP = null; throw e; }));

/* ---------- الشعر المبلول: خصل بتقع بالجاذبية وبتخبط في الراس والكتاف ---------- */
const NN = 10; // نقط الخصلة
// الجمجمة والوش بيضاويتين بمساحة الموديل نفسه: [نص، أقطار]
const SK = [[V3(0, .0145, .9066), V3(.0855, .1115, .0885)], [V3(0, -.022, .835), V3(.066, .088, .098)]];
const out = (q, pad = 0) => { let h = 0; for (const [C, R] of SK) { const x = (q.x - C.x) / (R.x + pad), y = (q.y - C.y) / (R.y + pad), z = (q.z - C.z) / (R.z + pad), e = x * x + y * y + z * z; if (e < 1 && e > 1e-6) { const m = 1 / Math.sqrt(e); q.set(C.x + (q.x - C.x) * m, C.y + (q.y - C.y) * m, C.z + (q.z - C.z) * m); h = 1; } } return h; };
function wetHair(H, mat, rand) {
  const S = [], n = H.r.length / 3; for (let i = 0; i < n; i++) {
    const r = V3(H.r[i * 3], H.r[i * 3 + 1], H.r[i * 3 + 2]), nn = V3(H.n[i * 3], H.n[i * 3 + 1], H.n[i * 3 + 2]).normalize(), top = r.z > .95, front = r.y < -.028, pad = .002 + rand(i + 21) * .007;
    if (front && r.x > .004 && r.x < .052 && rand(i) < .86) continue;   // فتحة بين الخصل: عين واحدة باينة
    const L = front ? .38 + rand(i + 3) * .28 : .50 + rand(i + 3) * .30, seg = L / (NN - 1), rest = [r.clone()], q = r.clone(), d = V3(), g = V3();
    // فرق في النص، والخصلة بتنام على الراس وبتنزل معاها
    const fall = front && rand(i + 31) < .62, C0 = SK[0][0], R0 = SK[0][1], snap = () => { if (q.z < C0.z - .012) { out(q, pad); return; } const x = (q.x - C0.x) / (R0.x + pad), y = (q.y - C0.y) / (R0.y + pad), z = (q.z - C0.z) / (R0.z + pad), m = 1 / Math.sqrt(x * x + y * y + z * z); q.set(C0.x + (q.x - C0.x) * m, C0.y + (q.y - C0.y) * m, C0.z + (q.z - C0.z) * m); };
    snap(); const sd = Math.sign(r.x || rand(i) - .5); let len = 0, j = 1;
    for (let u = 0; u < 60 && j < 5; u++) { const hi = clamp((q.z - .93) / .05, 0, 1); g.set(sd * (fall ? .10 + .25 * hi : .06 + 1.1 * hi), (fall ? -1.1 : front ? -.25 : r.y > .04 ? .6 : 0) * hi, -1 + .75 * hi).normalize(); d.copy(q); q.addScaledVector(g, seg / 6); snap(); len += q.distanceTo(d); if (len >= seg) { len = 0; rest.push(q.clone()); j++; } }
    while (rest.length < 5) rest.push(rest[rest.length - 1].clone().add(V3(0, 0, -seg)));
    S.push({ r, nn, front, pad, w: front ? .0055 + rand(i + 7) * .006 : .009 + rand(i + 7) * .010, L, fall, u: (rand(i + 5) * 4 | 0) / 4, k: rand(i + 9), rest });
  }
  const N = S.length, P = new Float32Array(N * NN * 3), O = new Float32Array(N * NN * 3), g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(N * NN * 6), 3), nor = new THREE.BufferAttribute(new Float32Array(N * NN * 6), 3), uv = [], ix = [];
  S.forEach((s, i) => { for (let j = 0; j < NN; j++) { const v = 1 - j / (NN - 1), k = (i * NN + j) * 2; uv.push(s.u + .006, v, s.u + .244, v); if (j < NN - 1) ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } });
  pos.setUsage(THREE.DynamicDrawUsage); nor.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(V3(0, 1, 0), 3);
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
  const _r = V3(), _n = V3(), hc = V3(), ha = V3(), hi = new THREE.Matrix4(), hm = new THREE.Matrix4(), rm = new THREE.Matrix4(), q = V3(), sa = V3(), sb = V3(), ch = V3(), up = V3(), fw = V3(), T = V3(), W = V3(), X = V3(); let ready = 0, acc = 0, s0 = 1; const lh = V3(), pm = new THREE.Matrix4(), dm = new THREE.Matrix4();
  const C = SK[0][0];
  function step(h, grav, drag) {
    for (let i = 0; i < N; i++) {
      const s = S[i], b = i * NN * 3, seg = s.L * s0 / (NN - 1); _r.copy(s.r).applyMatrix4(hm); P[b] = O[b] = _r.x; P[b + 1] = O[b + 1] = _r.y; P[b + 2] = O[b + 2] = _r.z;
      for (let j = 1; j < NN; j++) {
        const k = b + j * 3; let x = P[k], y = P[k + 1], z = P[k + 2], vx = (x - O[k]) * drag, vy = (y - O[k + 1]) * drag, vz = (z - O[k + 2]) * drag; O[k] = x; O[k + 1] = y; O[k + 2] = z; x += vx; y += vy - grav * h * h; z += vz;
        // أول الخصلة نايم على الراس
        if (j < 5) { _n.copy(s.rest[j]).applyMatrix4(hm); const a = j === 1 ? .6 : .34 / j; x += (_n.x - x) * a; y += (_n.y - y) * a; z += (_n.z - z) * a; }
        let hit = 0;
        q.set(x, y, z).applyMatrix4(hi); if (out(q, s.pad)) { q.applyMatrix4(hm); x = q.x; y = q.y; z = q.z; hit = 1; }
        // الكتاف والصدر
        for (let c = 0; c < 2; c++) { const A = c ? ch : sa, B = c ? up : sb, rr = (c ? .145 : .098) * s0; const ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, t = clamp(((x - A.x) * ax + (y - A.y) * ay + (z - A.z) * az) / (ax * ax + ay * ay + az * az), 0, 1), dx = x - A.x - ax * t, dy = y - A.y - ay * t, dz = z - A.z - az * t, d = Math.hypot(dx, dy, dz); if (d < rr && d > 1e-5) { const m = rr / d; x = A.x + ax * t + dx * m; y = A.y + ay * t + dy * m; z = A.z + az * t + dz * m; hit = 1; } }
        // طول العقلة ثابت
        const px = P[k - 3], py = P[k - 2], pz = P[k - 1], lx = x - px, ly = y - py, lz = z - pz, l = Math.hypot(lx, ly, lz) || 1, m = seg / l; P[k] = px + lx * m; P[k + 1] = py + ly * m; P[k + 2] = pz + lz * m;
        { let ax = P[k] - O[k], ay = P[k + 1] - O[k + 1], az = P[k + 2] - O[k + 2]; const v = Math.hypot(ax, ay, az), mx = .05; if (hit) { O[k] += ax * .22; O[k + 1] += ay * .1; O[k + 2] += az * .22; } else if (v > mx) { const e2 = 1 - mx / v; O[k] += ax * e2; O[k + 1] += ay * e2; O[k + 2] += az * e2; } }
        if (j > 1) { const f = .55; O[k - 3] += (x - P[k]) * -f * .5; O[k - 2] += (y - P[k + 1]) * -f * .5; O[k - 1] += (z - P[k + 2]) * -f * .5; }
      }
    }
  }
  function ribbon(inv) {
    const A = pos.array, B = nor.array; ha.copy(C).applyMatrix4(hm);
    for (let i = 0; i < N; i++) { const s = S[i]; for (let j = 0; j < NN; j++) {
      const k = (i * NN + j) * 3, a = j ? k - 3 : k, c = j < NN - 1 ? k + 3 : k; T.set(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]).normalize(); X.set(P[k] - ha.x, (P[k + 1] - ha.y) * (j < 4 ? .8 : .1), P[k + 2] - ha.z).normalize(); W.crossVectors(T, X).normalize(); X.crossVectors(W, T);
      const w = s.w * s0 * (1 - .45 * (j / NN) ** 2), v = k * 2; q.set(P[k], P[k + 1], P[k + 2]); _r.copy(q).addScaledVector(W, -w).applyMatrix4(inv); A[v] = _r.x; A[v + 1] = _r.y; A[v + 2] = _r.z; _r.copy(q).addScaledVector(W, w).applyMatrix4(inv); A[v + 3] = _r.x; A[v + 4] = _r.y; A[v + 5] = _r.z;
      const t = .6, u = (s.k - .5) * 1.5; for (let z = 0; z < 2; z++) { _n.copy(X).addScaledVector(W, (z ? t : -t) + u).transformDirection(inv); B[v + z * 3] = _n.x; B[v + z * 3 + 1] = _n.y; B[v + z * 3 + 2] = _n.z; }
    } } pos.needsUpdate = nor.needsUpdate = true;
  }
  return { mesh, N, reset() { ready = 0; }, tick(dt, B, headInv, root) {
    hm.multiplyMatrices(B.head.matrixWorld, headInv); hi.copy(hm).invert(); s0 = _r.setFromMatrixColumn(hm, 0).length(); sa.setFromMatrixPosition(B.la.matrixWorld); sb.setFromMatrixPosition(B.ra.matrixWorld); ch.setFromMatrixPosition(B.sp.matrixWorld); up.setFromMatrixPosition(B.nk.matrixWorld); fw.set(0, -1, 0).transformDirection(hm); hc.copy(C).applyMatrix4(hm);
    const jump = lh.distanceToSquared(hc) > .6; lh.copy(hc); rm.copy(root.matrixWorld).invert();
    if (!ready || jump) { ready = 1; for (let i = 0; i < N; i++) { const s = S[i], b = i * NN * 3; for (let j = 0; j < NN; j++) { const k = b + j * 3; if (j < 5) _r.copy(s.rest[j]).applyMatrix4(hm); else _r.y -= s.L * s0 / (NN - 1); P[k] = O[k] = _r.x; P[k + 1] = O[k + 1] = _r.y; P[k + 2] = O[k + 2] = _r.z; } } for (let i = 0; i < 70; i++) step(1 / 50, 9, .55); acc = 0; pm.copy(hm); }
    // الشعر المبلول بيمشي مع الراس أغلب الحركة ويتأخر شوية: من غير كده بيطير مع أي لفة سريعة
    { dm.copy(pm).invert().premultiply(hm); const e = dm.elements; for (let i = 0; i < N; i++) for (let j = 1; j < NN; j++) { const k = (i * NN + j) * 3, f = .84 - .62 * j / NN, x = P[k], y = P[k + 1], z = P[k + 2], X2 = (e[0] * x + e[4] * y + e[8] * z + e[12] - x) * f, Y2 = (e[1] * x + e[5] * y + e[9] * z + e[13] - y) * f, Z2 = (e[2] * x + e[6] * y + e[10] * z + e[14] - z) * f; P[k] += X2; P[k + 1] += Y2; P[k + 2] += Z2; O[k] += X2; O[k + 1] += Y2; O[k + 2] += Z2; } }
    pm.copy(hm);
    acc = Math.min(acc + dt, .1); let n2 = 0; while (acc >= 1 / 62 && n2 < 6) { step(1 / 60, 9.4, .93); acc -= 1 / 60; n2++; } if (acc < 0) acc = 0; ribbon(rm);
  }, dispose() { g.dispose(); } };
}

/* ---------- اللبس على الشخصية ---------- */
const GEO = {};   // نفس الأرقام للست وللشبح: بتترفع على كارت الشاشة مرة واحدة
function geo(D, p, map) {
  if (GEO[p.name] && !map) return GEO[p.name]; const o = D.o, g = new THREE.BufferGeometry(), P = new Uint16Array(D.b.slice(o + p.o.p, o + p.o.p + p.nv * 6)), U = new Uint16Array(D.b.slice(o + p.o.u, o + p.o.u + p.nv * 4)), F = new Float32Array(p.nv * 3), G = new Float32Array(p.nv * 2); for (let i = 0; i < p.nv * 3; i++) F[i] = p.lo[i % 3] + P[i] / 65535 * (p.hi[i % 3] - p.lo[i % 3]); for (let i = 0; i < p.nv * 2; i++) G[i] = p.ulo[i & 1] + U[i] / 65535 * (p.uhi[i & 1] - p.ulo[i & 1]);
  let SI = new Uint8Array(D.b.slice(o + p.o.b, o + p.o.b + p.nv * 4)); if (map) SI = SI.map(v => Math.max(0, map[v]));
  g.setAttribute('position', new THREE.BufferAttribute(F, 3)); g.setAttribute('uv', new THREE.BufferAttribute(G, 2)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(D.b.slice(o + p.o.n, o + p.o.n + p.nv * 4)), 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(D.b.slice(o + p.o.w, o + p.o.w + p.nv * 4)), 4, true));
  if (p.o.c !== undefined) g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(D.b.slice(o + p.o.c, o + p.o.c + p.nv * 4)), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(D.b.slice(o + p.o.i, o + p.o.i + p.ni * 2)), 1)); g.boundingSphere = new THREE.Sphere(V3(0, 0, 0), 2); return map ? g : GEO[p.name] = g;
}
const TX = {}; let users = 0;
function maps(tex) { if (!TX.ok) { const tl = new THREE.TextureLoader(), L = (k, c, w) => { const t = TX[k] = tl.load(`textures/nt_${k}.webp?v=1`); if (c) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (w) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } tex && tex(t); return t; }; L('face', 1); L('face_n'); L('skin', 1); L('eye', 1); L('hair', 1); L('cloth_n', 0, 1); TX.ok = 1; } return TX; }
export const preload = () => { users++; maps(); return bin(); };
export function nightBody(c) {
  const X = { on: false, k: 0 }; let parts = [], hair = null, B = null, hInv = null, gone = false; const mats = {}, _hm = new THREE.Matrix4();
  const wear = async m => {
    const D = binD || await bin(); if (gone || c.model !== m) return; let src = null; m.traverse(o => { if (!src && o.isSkinnedMesh && o.skeleton.bones.length >= 70 && o.skeleton.bones.some(b => b.name === 'Bip01_Head')) src = o; }); if (!src) return;
    const T = maps(), H = D.h, sk = src.skeleton, map = H.bones.map(n => sk.bones.findIndex(b => b.name === n)), same = map.every((v, i) => v === i);
    // الموديل القديم بيفضل للعضم والحركة بس، ومبيترسمش مهما اللبس اتغيّر
    m.traverse(o => { if (o.isMesh) { o.visible = false; Object.defineProperty(o, 'visible', { get: () => false, set() { }, configurable: true }); o.castShadow = false; } });
    const M = (k, o) => mats[k] || (mats[k] = new THREE.MeshStandardMaterial(o));
    M('face', { map: T.face, normalMap: T.face_n, color: '#ccd4d2', roughness: .44, envMapIntensity: .5 }); mats.face.normalScale.set(1.1, 1.1); M('skin', { map: T.skin, color: '#ccd4d2', roughness: .48, envMapIntensity: .5 }); M('eyes', { map: T.eye, roughness: .06, envMapIntensity: 1 }); mats.teeth = mats.skin;
    M('dress', { vertexColors: true, normalMap: T.cloth_n, roughness: .62, side: THREE.DoubleSide, envMapIntensity: .4 }); mats.dress.normalScale.set(.75, .75); M('hair', { map: T.hair, color: '#a19a96', alphaTest: .36, roughness: .42, side: THREE.DoubleSide, envMapIntensity: .6 });
    for (const p of H.parts) {
      const g = geo(D, p, same ? null : map), s = new THREE.SkinnedMesh(g, mats[p.name]); s.position.copy(src.position); s.quaternion.copy(src.quaternion); s.scale.copy(src.scale); src.parent.add(s); s.bind(sk, src.bindMatrix); s.frustumCulled = false; s.castShadow = p.name !== 'eyes' && p.name !== 'teeth'; s.receiveShadow = true; s.name = 'nt_' + p.name; parts.push(s);
    }
    const b = n => sk.bones[sk.bones.findIndex(q => q.name === 'Bip01_' + n)]; B = { head: b('Head'), la: b('L_UpperArm'), ra: b('R_UpperArm'), sp: b('Spine1'), nk: b('Neck') }; hInv = new THREE.Matrix4().multiplyMatrices(sk.boneInverses[sk.bones.indexOf(B.head)], src.bindMatrix);
    // صوابع أطول من الطبيعي شوية
    for (const s of ['L', 'R']) for (let f = 1; f < 5; f++) for (const q of ['1', '2']) { const k = b(`${s}_Finger${f}${q}`); if (k) k.position.multiplyScalar(1.16); }
    const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }; hair = wetHair(H.hair, mats.hair, rnd); c.root.add(hair.mesh); X.on = true; X.mats = mats; X.parts = parts; if (X.layer) X.setLayer(X.layer);
  };
  const free = () => { parts.forEach(s => { s.removeFromParent(); }); parts = []; if (hair) { hair.mesh.removeFromParent(); hair.dispose(); hair = null; } B = null; X.on = false; };
  const old = c.onModel; c.onModel = m => { free(); old && old(m); X.p = wear(m).catch(e => console.warn('lady', e)); }; if (c.model) c.onModel(c.model);
  X.setLayer = L => { X.layer = L; c.root.traverse(o => o.layers.set(L)); };
  // بعد ما الوضعية تخلص خالص
  let hd = 0, hn = 0; X.tick = dt => { if (!hair || !B || !c.root.visible) return; hd += dt; if (X.far && ++hn % 2) return; hair.tick(hd, B, hInv, c.root); hd = 0; };   // بعيدة: الشعر بيتحسب فريم وفريم
  // اتجاه الوش بعد كل حاجة
  X.fwd = v => { if (!B) return v.set(0, 0, 1); return v.set(0, -1, 0).transformDirection(_hm.multiplyMatrices(B.head.matrixWorld, hInv)); };
  X.reset = () => hair && hair.reset(); X.dispose = () => { gone = true; free(); new Set(Object.values(mats)).forEach(m => m.dispose()); };
  return X;
}
export const dropMaps = () => { if (--users > 0) return; for (const k in GEO) { GEO[k].dispose(); delete GEO[k]; } for (const k in TX) { if (TX[k] && TX[k].dispose) TX[k].dispose(); delete TX[k]; } };
