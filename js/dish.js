// 🧽 المواعين بجد (نسخة 213): الطبق في إيدك الشمال والإسفنجة في اليمين بتمشي ورا صباعك. الرغوة بتطلع مكان ما دعكت والوساخة بتدوب تحتها،
// وبعدين الحنفية: بتحرّك الطبق تحت المية والرغوة بتجري لتحت، وبيقف على الصفّاية ينقّط.
// الوساخة والرغوة صورة صغيرة لكل طبق (وساخة، رغوة، بلل)، وكل دعكة = حرفين. حبيبك بيوصله الحروف وبيدعك نفس الدعك عنده.
import * as THREE from 'three';
import { V, cl, sm, rng, std, tex, enc1, dec1, GLSL, makeDrops, makeStream, hold } from './chorelib.js?v=226';
import { SINK, SLOT } from './sink.js?v=226';

const N = 128, AX = V(1, 0, 0), UP = V(0, 1, 0), AZ = V(0, 0, 1), rot = (a, k) => new THREE.Quaternion().setFromAxisAngle(a, k), mulq = (...q) => q.reduce((a, b) => a.multiply(b), new THREE.Quaternion());
// r: نص القطر، s: قد إيه اللطخ ناشفة، g: لونين الوساخة
const KIND = {
  p: { n: 'الطبق', ic: '🍽️', r: .115, s: 1, col: '#f5f4ef', ro: .2, g: ['#a8401c', '#7a4a1e'] },
  b: { n: 'السلطانية', ic: '🥣', r: .09, s: 1, col: '#dfe9ee', ro: .22, g: ['#b98a2e', '#7c4a16'] },
  c: { n: 'المج', ic: '☕', r: .041, h: .096, s: .8, col: '#c9584c', ro: .26, g: ['#4a2a14', '#6d4322'] },
  d: { n: 'المج', ic: '☕', r: .041, h: .096, s: .8, col: '#6fb0d2', ro: .26, g: ['#4a2a14', '#6d4322'] },
  t: { n: 'الطاسة', ic: '🍳', r: .12, s: 1.7, col: '#2f3236', ro: .42, me: .35, g: ['#c78a3c', '#8d5a22'] },
};
const SCRUB = V(0, 1.045, .115), RINSE = V(0, 1.04, .012), TS = .74, TR = .56, DOWNZ = .115;
const STARS = ['سبتهم على حالهم 😅', 'لسه فيهم بقايا 😅', 'نضاف 👏', 'بيلمعوا ✨'];

export function initDish(ctx) {
  const { world, sfx, loopOn, loopOff } = ctx, obj = () => world.items.ksink && world.items.ksink.obj, at = () => ({ x: world.items.ksink.x, z: world.items.ksink.z });
  let G = null, sponge, stream, drops, bub, pool, rackG = null, B = null, who = null, rackS = '', M = { sess: null };
  const geo = {}, proto = {}, bubL = [];

  /* ================= الأشكال ================= */
  function geom(k) {
    if (geo[k]) return geo[k]; const D = KIND[k], cup = k === 'c' || k === 'd'; let P;
    if (k === 'p') P = [[0, .004], [.03, .004], [.062, .0045], [.076, .009], [.092, .0155], [.108, .0195], [.115, .0205], [.1155, .0185], [.108, .0155], [.08, .003], [.064, -.003], [.06, -.005], [.056, -.003], [0, -.003]];
    else if (k === 'b') P = [[0, .004], [.026, .005], [.045, .012], [.064, .028], [.079, .048], [.087, .056], [.09, .056], [.089, .053], [.07, .025], [.048, .004], [.043, -.004], [.039, -.004], [.036, 0], [0, 0]];
    else if (k === 't') P = [[0, .003], [.04, .003], [.085, .0035], [.097, .008], [.111, .033], [.1195, .042], [.121, .040], [.114, .031], [.1, .003], [.094, -.002], [0, -.002]];
    if (P) {
      // نقط أكتر في وش الطبق عشان الرغوة تطلع مجسّمة
      const Q = []; for (let i = 0; i < P.length - 1; i++) { const n = Math.max(1, Math.ceil(Math.abs(P[i + 1][0] - P[i][0]) / .011)); for (let j = 0; j < n; j++) Q.push([P[i][0] + (P[i + 1][0] - P[i][0]) * j / n, P[i][1] + (P[i + 1][1] - P[i][1]) * j / n]); } Q.push(P[P.length - 1]);
      const top = P.findIndex(p => p[0] === Math.max(...P.map(q => q[0]))), yt = P[top][1], g = new THREE.LatheGeometry(Q.map(p => new THREE.Vector2(...p)), 56), a = g.attributes.position, u = new Float32Array(a.count * 3), rows = Q.length, cut = Q.findIndex(p => p[0] === P[top][0] && p[1] === yt);
      for (let i = 0; i < a.count; i++) { u[i * 3] = a.getX(i) / D.r * .5 + .5; u[i * 3 + 1] = a.getZ(i) / D.r * .5 + .5; u[i * 3 + 2] = i % rows <= cut ? 1 : 0; } g.setAttribute('aU', new THREE.BufferAttribute(u, 3)); { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (i % rows < cut && n.getY(i) < 0) { for (let j = 0; j < n.count; j++) n.setXYZ(j, -n.getX(j), -n.getY(j), -n.getZ(j)); const I = g.index.array; for (let j = 0; j < I.length; j += 3) { const q = I[j]; I[j] = I[j + 1]; I[j + 1] = q; } break; } }
      return (geo[k] = g);
    }
    // المج نايم على محور x: من القاع (-) للبق (+)
    const r = D.r, h = D.h, Q = [[0, 0], [r * .8, 0], [r * .96, .004]]; for (let i = 0; i <= 12; i++) Q.push([r, .008 + (h - .011) * i / 12]); Q.push([r - .0018, h], [r - .0045, h - .002], [r - .006, .01], [0, .008]);
    const g = new THREE.LatheGeometry(Q.map(p => new THREE.Vector2(...p)), 40), a = g.attributes.position, u = new Float32Array(a.count * 3), rows = Q.length; for (let i = 0; i < a.count; i++) { const j = i % rows; u[i * 3] = Math.floor(i / rows) / 40; u[i * 3 + 1] = a.getY(i) / h; u[i * 3 + 2] = j >= 2 && j <= 15 ? 1 : 0; } g.setAttribute('aU', new THREE.BufferAttribute(u, 3)); return (geo[cup ? 'c' : k] = geo[k] = g);
  }
  // خامة واحدة لكل المواعين: اللون، وفوقه الوساخة، وفوقهم الرغوة ببقاليلها
  function dishMat(k) {
    const D = KIND[k], cup = !!D.h, m = std(D.col, D.ro, D.me || 0, { side: THREE.DoubleSide }), u = { uM: { value: null }, g1: { value: new THREE.Color(D.g[0]) }, g2: { value: new THREE.Color(D.g[1]) }, uS: { value: cup ? new THREE.Vector2(.258, .096) : new THREE.Vector2(D.r * 2, D.r * 2) }, uT: { value: 0 }, uN: { value: 0 }, uH: { value: cup ? 0 : 1 } };
    m.userData.u = u; m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = 'attribute vec3 aU; varying vec3 vU; uniform sampler2D uM; uniform float uH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = aU; float fo = texture2D(uM, aU.xy).g * aU.z; transformed += normal * fo * .0055 * (.55 + .45 * sin(aU.x*61.) * sin(aU.y*53.));');
      s.fragmentShader = `varying vec3 vU; uniform sampler2D uM; uniform vec3 g1, g2; uniform vec2 uS; uniform float uT, uN;\n${GLSL}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
vec4 mk = texture2D(uM, vU.xy) * vU.z; vec2 cp = vU.xy * uS; float n1 = cN(cp*210.+uN), n2 = mk.r > .02 ? cN(cp*620.+uN) : .5, gr = smoothstep(.06, .42, mk.r + (n1-.5)*.22*step(.02,mk.r));
vec3 gc = mix(g1, g2, mk.r > .02 ? cN(cp*70.+uN*3.) : .5) * (.72 + .5*n2);
float bb = 0., b2 = 0.; if (mk.g > .02) { bb = cB(cp*230.); b2 = cB(cp*105.+4.); } float fh = max(bb*.8, b2), fa = smoothstep(.1, .5, mk.g + (n1-.5)*.34 + (fh-.35)*.16);
diffuseColor.rgb = mix(diffuseColor.rgb, gc, gr*.95);
diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.95,.98,1.), mix(vec3(.9,.86,.78), gc, .42), smoothstep(.05,.6,mk.r)) * (.9 + .16*fh), fa*(.80+.17*n1+.1*fh));`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, .62, gr), roughnessFactor*.35, mk.b*(1.-gr)); roughnessFactor = mix(roughnessFactor, .38, fa);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= (1.-max(gr,fa));')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float hh = fa*(.0008 + fh*.0011) + gr*n2*.0005 + mk.b*(1.-fa)*cN(cp*110.+vec2(0.,-uT*.8))*.0005; vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); vec3 R1 = cross(dy, normal), R2 = cross(normal, dx); float dt = dot(dx, R1); vec3 gd = sign(dt)*(dFdx(hh)*R1 + dFdy(hh)*R2); normal = normalize(abs(dt)*normal - clamp(gd, -abs(dt)*1.2, abs(dt)*1.2)); }`);
    }; m.customProgramCacheKey = () => 'dish'; return m;
  }
  const blank = (() => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; })();
  function body(k, mask) {
    const D = KIND[k], g = new THREE.Group(), m = dishMat(k); m.userData.u.uM.value = mask || blank; const b = new THREE.Mesh(geom(k), m); b.castShadow = b.receiveShadow = true; g.add(b); g.userData.m = m;
    if (D.h) { b.rotation.z = -Math.PI / 2; b.position.x = -D.h / 2; const h = new THREE.Mesh(proto.h || (proto.h = new THREE.TorusGeometry(.024, .0052, 8, 18, Math.PI)), std(D.col, D.ro)); h.position.set(0, D.r - .002, 0); h.castShadow = true; g.add(h); }
    if (k === 't') { const h = new THREE.Mesh(proto.p || (proto.p = new THREE.CapsuleGeometry(.0095, .15, 4, 10).rotateZ(Math.PI / 2)), std('#17191b', .5)); h.position.set(-.205, .034, 0); h.rotation.z = -.1; h.scale.set(1, .8, 1.25); h.castShadow = true; g.add(h); }
    g.traverse(o => { o.userData.mv = 1; }); return g;
  }
  function build() {
    if (G) return true; const o = obj(); if (!o) return false; G = new THREE.Group(); G.userData.mv = G.userData.noBatch = 1; G.visible = false; o.add(G);
    sponge = new THREE.Group(); const sg = new THREE.BoxGeometry(.084, .019, .054, 8, 2, 6), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i) / .042, z = sp.getZ(i) / .027, k = 1 - .10 * Math.pow(Math.max(Math.abs(x), Math.abs(z)), 6); sp.setXYZ(i, sp.getX(i) * k, sp.getY(i) + (sp.getY(i) > 0 ? -.002 * (x * x + z * z) : 0), sp.getZ(i) * k); } sg.computeVertexNormals();
    const por = tex(64, 64, (g, w) => { const R = rng(4); g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(120,80,0,${.1 + R() * .25})`; g.beginPath(); g.arc(R() * w, R() * w, .6 + R() * 1.7, 0, 7); g.fill(); } });
    const y = new THREE.Mesh(sg, std('#f4cf3e', .95, 0, { map: por })), gn = new THREE.Mesh(new THREE.BoxGeometry(.080, .0065, .051), std('#2f8b57', 1)); y.position.y = .016; gn.position.y = .0045; y.castShadow = gn.castShadow = true; sponge.add(y, gn); G.add(sponge);
    stream = makeStream(G, .0085); drops = makeDrops(G, 46, '#eaf6fc', .08, { transparent: true, opacity: .72, emissive: '#8fa6b0', emissiveIntensity: .5 });
    bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 7), std('#f4fbff', .06, 0, { transparent: true, opacity: .42, depthWrite: false }), 44); bub.frustumCulled = false; const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < 44; i++) { bub.setMatrixAt(i, z); bubL.push({ t: 0 }); } G.add(bub);
    // مية وصابون في قاع الحوض
    pool = new THREE.Mesh(new THREE.PlaneGeometry(SINK.x * 2 - .01, SINK.z1 - SINK.z0 - .01), std('#c8e3ea', .06, 0, { transparent: true, opacity: 0, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, SINK.bot + .012, (SINK.z0 + SINK.z1) / 2); pool.renderOrder = 1; G.add(pool);
    ctx.prep && ctx.prep(G); return true;
  }
  /* ---------- الصفّاية: اللي اتغسل بيفضل واقف عليها كام ساعة ---------- */
  function onRack(g, k, i, L) { const cup = !!KIND[k].h, n = L.slice(0, i).filter(q => !!KIND[q].h === cup).length; if (cup) { const p = SLOT.cup(n % 2); g.position.set(p[0], p[1] + KIND[k].h / 2, p[2]); g.quaternion.copy(rot(AZ, -Math.PI / 2)).premultiply(rot(UP, n * .8 + .4)); } else { const p = SLOT.plate(n % 6), r = KIND[k].r; g.position.set(p[0], .928 + r - (k === 'b' ? .006 : 0), p[2]); g.quaternion.copy(rot(AZ, -Math.PI / 2 + .1)); if (k === 't') g.quaternion.premultiply(rot(AX, Math.PI * .56)); } }
  function drawRack(s) { const o = obj(); if (!o) return; if (!rackG) { rackG = new THREE.Group(); rackG.userData.mv = 1; o.add(rackG); } rackG.children.slice().forEach(c => { rackG.remove(c); c.userData.m && c.userData.m.dispose(); }); const L = [...(s || '')].filter(k => KIND[k]); L.forEach((k, i) => { const g = body(k); onRack(g, k, i, L); rackG.add(g); }); ctx.prep && L.length && ctx.prep(rackG); }
  function shared(k, v) { if (k !== 'rack') return; const s = v && v.k && ctx.now() - v.t < 5 * 36e5 ? v.k : ''; if (s === rackS || B) { rackS = s; return; } rackS = s; drawRack(s); }

  /* ================= الوساخة ================= */
  function dirt(k, seed) {
    const D = KIND[k], R = rng(seed * 131 + k.charCodeAt(0)), a = new Uint8Array(N * N * 4), G0 = new Float32Array(N * N), F = new Float32Array(N * N), W = new Float32Array(N * N), T = new Float32Array(N * N), cup = !!D.h, L = [], sx = cup ? .258 : D.r * 2, sy = cup ? .096 : D.r * 2;
    if (cup) { for (let i = 0; i < 5; i++) L.push([R(), .55 + R() * .4, .012 + R() * .016, .05 + R() * .03, 0, 1]); for (let i = 0; i < 6; i++) L.push([R(), .15 + R() * .7, .012 + R() * .014, .010 + R() * .012, R() * 3, .8]); }
    else { const c = R() * 6.28; for (let i = 0; i < 9; i++) { const q = c + (R() - .5) * 3.4, r = Math.sqrt(R()) * .33; L.push([.5 + Math.cos(q) * r, .5 + Math.sin(q) * r, .02 + R() * .035, .012 + R() * .022, R() * 3, .95]); } for (let i = 0; i < 26; i++) { const q = R() * 6.28, r = Math.sqrt(R()) * .45; L.push([.5 + Math.cos(q) * r, .5 + Math.sin(q) * r, .003 + R() * .006, .002 + R() * .004, R() * 3, .9]); } }
    let sum = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, u = (x + .5) / N, v = (y + .5) / N; if (!cup && Math.hypot(u - .5, v - .5) > .485) continue; let g = cup ? .10 : .16;   // طبقة دهن خفيفة على الكل
      for (const l of L) { let dx = u - l[0]; if (cup) dx -= Math.round(dx); dx *= sx; const dy = (v - l[1]) * sy, c = Math.cos(l[4]), s = Math.sin(l[4]), p = (dx * c + dy * s) / l[2], q = (-dx * s + dy * c) / l[3], d = p * p + q * q + Math.sin(p * 5 + q * 3) * .18; if (d < 1.15) g = Math.max(g, l[5] * (1 - sm((d - .45) / .7) * .97)); }
      G0[i] = g; T[i] = (.75 + (Math.sin(u * 23 + seed) * Math.sin(v * 19) * .5 + .5) * .5) * D.s; sum += g;
    }
    const t = new THREE.DataTexture(a, N, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; const Q = { k, g: G0, f: F, w: W, h: T, a, t, sum, s0: sum, fs: 0, cup, sx, sy }; flush(Q, 1); return Q;
  }
  function flush(Q, all) { const { a, g, f, w } = Q; for (let i = 0; i < N * N; i++) { a[i * 4] = g[i] * 255; a[i * 4 + 1] = f[i] * 255; a[i * 4 + 2] = w[i] * 255; a[i * 4 + 3] = 255; } Q.t.needsUpdate = true; Q.dirty = 0; }
  // فرشة بمقاسها الحقيقي بالمتر. mode 0: إسفنجة، 1: مية (وبتجري لتحت)
  function brush(Q, u, v, mode) {
    const { g, f, w, h, sx, sy, cup } = Q, rx = mode ? (cup ? .029 : .025) : .031, ry = mode ? .021 : .024, X = Math.ceil(rx * (mode && !cup ? 1.9 : 1) / sx * N) + 1, Y0 = Math.ceil(ry / sy * N) + 1, Y1 = mode && !cup ? N : Y0, cx = u * N, cy = v * N;
    for (let y = Math.max(0, Math.floor(cy - Y0)); y <= Math.min(N - 1, cy + Y1); y++) for (let q = Math.floor(cx - X); q <= cx + X; q++) {
      if (!cup && (q < 0 || q >= N)) continue; const x = (q + N * 4) % N, i = y * N + x; let dx = (q + .5 - cx) / N * sx / rx; let dy = (y + .5 - cy) / N * sy / ry, run = 0; if (mode && dy > 0) { run = Math.min(1, dy * ry / .12); dy = 0; if (!cup) dx /= 1 + run * .9; }
      const d = dx * dx + dy * dy; if (d >= 1) continue; const k = (1 - d) * (1 - run * .55);
      if (mode) { const n = Math.max(0, f[i] - k * .75); Q.fs += n - f[i]; f[i] = n; const gg = Math.max(0, g[i] - k * .012 / h[i]); Q.sum += gg - g[i]; g[i] = gg; w[i] = Math.min(1, w[i] + k * .6); }
      else { if (!g[i] && !cup && (u - .5) ** 2 + (v - .5) ** 2 > .27) continue; const gg = Math.max(0, g[i] - k * .13 / h[i]); Q.sum += gg - g[i]; g[i] = gg; if (!cup && Math.hypot((x + .5) / N - .5, (y + .5) / N - .5) > .49) continue; const n = Math.min(1, f[i] + k * .17); Q.fs += n - f[i]; f[i] = n; w[i] = Math.min(1, w[i] + k * .2); }
    }
    Q.dirty = 1;
  }

  /* ================= اللعب ================= */
  const listOf = n => ['p', 'c', n > 8 ? 'b' : null, 'p', n > 4 ? 't' : null, n > 6 ? 'd' : null].filter(Boolean);
  function begin(L, seed, i) {
    drop(); G.visible = true; B = { L, seed, i, ph: 'get', t: 0, ops: '', all: [], E: [], done: [], cur: null, stack: [], off: V(), offT: V(), ang: 0, angT: 0, sp: V(.2, .93, -.02), spT: V(.2, .93, -.02), press: 0, hit: null, tap: 0, water: 0, lh: V(-.1, .97, .1), Q: [], pt: 0, z: 0 };
    ctx.house && ctx.house(false); if (rackG) drawRack('');
    L.forEach((k, j) => { const g = body(k); G.add(g); B.all.push(g); if (j < i) { onRack(g, k, j, L); B.done.push(k); } else wait(g, k, j); });
    take();
  }
  function wait(g, k, j) { const D = KIND[k]; let n = 0; for (let q = B.L.length - 1; q > j; q--) if (!KIND[B.L[q]].h) n++; g.quaternion.copy(rot(UP, k === 't' ? .6 : j * 1.3)); if (D.h) { g.position.set(j % 2 ? .335 : .345, .912 + D.r, .235 - (j > 2 ? .12 : 0)); g.quaternion.copy(rot(UP, .5 + j)); } else g.position.set(.452, .916 + n * .019, .0); }
  const poseOf = (P, Q, ph) => { const k = B.cur && B.cur.k, cup = k && KIND[k].h, r = ph === 'rinse'; P.copy(r ? RINSE : SCRUB); if (cup) { if (!r) P.y += .02; else P.y = 1.065; if (r) { P.x += B.off.x; P.z = SINK.spout[2]; } Q.copy(rot(AX, B.ang)); return; } const t = r ? TR : TS; if (r) P.add(V(B.off.x, -Math.sin(t) * B.off.y, Math.cos(t) * B.off.y)); Q.copy(rot(AX, t)); };
  function take() {
    B.ops = ''; if (B.i >= B.L.length) { B.ph = 'end'; B.t = 0; return; } const k = B.L[B.i], g = B.all[B.i], Q = dirt(k, B.seed + B.i * 7); g.userData.m.userData.u.uM.value = Q.t; g.userData.m.userData.u.uN.value = (B.seed + B.i) % 17;
    B.cur = { k, g, Q, slip: 0 }; B.ph = 'get'; B.t = 0; B.z = 0; B.off.set(0, 0, 0); B.offT.set(0, 0, 0); B.ang = B.angT = 0; B.from = [g.position.clone(), g.quaternion.clone()]; B.fr = undefined; sfx('scrub', { at: at(), vol: .5 });
  }
  function drop() { if (!B) return; B.all.forEach(g => { G.remove(g); g.userData.m.dispose(); }); if (B.cur) B.cur.Q.t.dispose(); B = null; }
  // حرف/حرفين جم من الصباع أو من حبيبك
  function op(s) {
    B.ops += s; const C = B.cur;
    if (s === '!') { B.ph = 'tap'; B.t = 0; return; }
    if (s === '/') { B.ph = 'put'; B.t = 0; const L = Math.max(0, C.Q.sum / C.Q.s0 - .02) + Math.max(0, C.Q.fs / (N * N * .78) - .1) * .6 + C.slip * .1; B.E.push(cl(L, 0, 1)); B.from = null; return; }
    if (s === '~') { C.slip++; B.z = 1; sfx('scrub', { at: at(), vol: .9, rate: .8 }); sfx('slip', { at: at(), vol: .3 }); if (who) ctx.flyEmoji(who, '😬'); return; }
    if (s === '.') { B.hit = null; return; }
    const u = dec1(s[0]), v = dec1(s[1]), r = B.ph === 'rinse', p = B.hit; let n = 1; if (p) { let du = u - p[0]; if (C.Q.cup) du -= Math.round(du); n = Math.max(1, Math.ceil(Math.hypot(du * C.Q.sx, (v - p[1]) * C.Q.sy) / (r ? .022 : .009))); if (n > 14) n = 14; for (let i = 1; i <= n; i++) brush(C.Q, (p[0] + du * i / n + 1) % 1, p[1] + (v - p[1]) * i / n, r ? 1 : 0); } else brush(C.Q, u, v, r ? 1 : 0);
    B.hit = [u, v]; B.rub = .16; if (r) splash(); else foam(u, v);
  }
  // مكان نقطة من الصورة على الطبق نفسه (في مكان الحوض)
  function surf(u, v, out) { const C = B.cur, D = KIND[C.k], g = C.g; if (D.h) { const a = u * Math.PI * 2; out.set((v - .5) * D.h, Math.cos(a) * D.r, Math.sin(a) * D.r); } else { const x = (u - .5) * 2 * D.r, z = (v - .5) * 2 * D.r, r = Math.hypot(x, z); out.set(x, r < .06 || C.k === 't' ? .004 : C.k === 'b' ? .004 + Math.pow(r / .09, 2) * .05 : .004 + (r - .06) * .3, z); } return out.applyQuaternion(g.quaternion).add(g.position); }
  function foam(u, v) {
    if (Math.random() < .55) { const b = bubL.find(b => b.t <= 0); if (b) { surf(u, v, _a); Object.assign(b, { t: 1.2 + Math.random() * 2.4, x: _a.x + (Math.random() - .5) * .05, y: _a.y + .004, z: _a.z + (Math.random() - .5) * .04, s: .0022 + Math.random() * Math.random() * .0085, up: Math.random() < .12 ? 1 : 0, a: 0 }); } }
    if (Math.random() < .07 && B.cur.Q.fs > 900) drops.add(_a.x, _a.y - .02, _a.z + .03, (Math.random() - .5) * .3, .1, .15, .003, .8, SINK.bot + .01);
    if ((B.snd = (B.snd || 0) - 1) < 0) { B.snd = 9 + Math.random() * 6; sfx(Math.random() < .35 ? 'squeak' : 'wipe', { at: at(), vol: .4, rate: 1.25 + Math.random() * .4 }); }
  }
  const _a = V(), _b = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = V();
  function splash() { if (!B.sy) return; for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28, v = .18 + Math.random() * .5; drops.add(B.sx, B.sy + .006, B.sz, Math.cos(a) * v, .25 + Math.random() * .6, Math.sin(a) * v * .8 + .1, .0014 + Math.random() * .0022, .7, SINK.bot + .012); } }

  function tick(dt, mine) {
    if (!B) return; const C = B.cur; B.t += dt; stream.tick(dt); drops.tick(dt); const wt = C && C.g.userData.m.userData.u.uT; if (wt) wt.value += dt;
    if (!mine && B.Q.length) pump(dt);
    // المية: الحنفية بتتفتح وقت الشطف بس
    const on = B.ph === 'tap' ? B.t > .3 : B.ph === 'rinse', w0 = B.water; B.water += ((on ? 1 : 0) - B.water) * Math.min(1, dt * 9); if (on && !B.won) { B.won = 1; sfx('tapOn', { at: at(), vol: .8 }); loopOn('chDish', 'sink', { at: at(), far: 12, vol: .9 }); } if (!on && B.won) { B.won = 0; loopOff('chDish'); sfx('tapOff', { at: at(), vol: .7 }); }
    const lv = obj().userData.lever; if (lv) lv.rotation.z = -B.water * .9; pool.material.opacity = Math.min(.5, pool.material.opacity + (B.water > .5 ? dt * .12 : -dt * .02)); if (pool.material.opacity < 0) pool.material.opacity = 0;
    if (C && B.ph !== 'end') {
      if (B.ph === 'get') { const k = sm(B.t / .55); poseOf(_a, _q, 'scrub'); C.g.position.lerpVectors(B.from[0], _a, k); C.g.position.y += Math.sin(k * Math.PI) * .07; C.g.quaternion.slerpQuaternions(B.from[1], _q, k); if (B.t >= .55) { B.ph = 'scrub'; B.t = 0; } }
      else if (B.ph === 'put') {
        if (!B.from) B.from = [C.g.position.clone(), C.g.quaternion.clone()]; const k = sm((B.t - .12) / .6), sh = Math.max(0, 1 - B.t / .3) * Math.sin(B.t * 60) * .006; onRack(_g, C.k, B.i, B.L); C.g.position.lerpVectors(B.from[0], _g.position, k); C.g.position.y += Math.sin(k * Math.PI) * .13 + sh; C.g.quaternion.slerpQuaternions(B.from[1], _g.quaternion, k);
        if (C.Q.fs > 20) { const q = C.Q; for (let i = 0; i < N * N; i++) q.f[i] *= .8; q.fs *= .8; q.dirty = 1; } if (B.t < .3 && Math.random() < .7) drops.add(C.g.position.x + (Math.random() - .5) * .14, C.g.position.y - .06 - Math.random() * .05, C.g.position.z + .03 + Math.random() * .06, 0, -.2 - Math.random() * .4, 0, .002, .5, SINK.bot + .012);
        if (B.t > .74) { sfx('scrub', { at: at(), vol: .8, rate: 1.15 }); for (let i = 0; i < 3; i++) drops.add(C.g.position.x, .95, C.g.position.z + (Math.random() - .5) * .1, 0, 0, 0, .0022, .5, .925); B.done.push(C.k); B.i++; B.cur = null; const n = B.i; C.Q.t && setTimeout(() => C.Q.t.dispose(), 4000); take(); if (mine) M.sess.sent(1); if (n >= B.L.length && mine) { B.ph = 'end'; finish(); } }
      } else {
        if (B.ph === 'tap') { B.off.lerp(B.offT, 1); if (B.t > .5) { B.ph = 'rinse'; B.t = 0; B.hit = null; } }
        if (B.ph === 'rinse') { B.off.lerp(B.offT, Math.min(1, dt * 22)); } B.ang += (B.angT - B.ang) * Math.min(1, dt * 20);
        poseOf(_a, _q, B.ph === 'scrub' ? 'scrub' : 'rinse'); const k = Math.min(1, dt * (B.ph === 'tap' ? 9 : 24)); C.g.position.lerp(_a, k); C.g.quaternion.slerp(_q, k);
        if (B.z > 0) { B.z = Math.max(0, B.z - dt * 2.4); C.g.position.y -= Math.sin(B.z * Math.PI) * .012; C.g.position.x += Math.sin(B.z * 26) * B.z * .004; }
        if (mine) own(dt);
      }
      if (C.Q.dirty) flush(C.Q);
    }
    if (ctx.light) { ctx.light.intensity = .85; ctx.light.position.copy(G.localToWorld(_a.set(.1, 1.5, .3))); }
    water(dt); bubbles(dt);
    // الإسفنجة: ورا الصباع، ولو الإيد مرتاحة بتستنى جنب الطبق
    B.rub = Math.max(0, (B.rub || 0) - dt); if (B.ph === 'scrub' && C) { if (B.hit && !B.air) { surf(B.hit[0], B.hit[1], B.spT); norm(_n); B.spT.addScaledVector(_n, .003); } else if (B.air) B.spT.copy(B.air); else { surf(.8, .8, B.spT); norm(_n); B.spT.addScaledVector(_n, .05); } } else B.spT.set(SINK.x - .04, SINK.top + .008, -.115);
    B.sp.lerp(B.spT, Math.min(1, dt * (B.ph === 'scrub' ? 26 : 9))); sponge.position.copy(B.sp); if (B.ph === 'scrub' && C) { norm(_n); _q.setFromUnitVectors(UP, _n).multiply(rot(UP, .5)); } else _q.copy(rot(UP, .3)); sponge.quaternion.slerp(_q, Math.min(1, dt * 14)); sponge.scale.set(1, B.rub > 0 ? .8 : 1, 1);
  }
  const _g = new THREE.Group(), _n = V();
  // اتجاه الوش عند الإسفنجة
  function norm(n) { const C = B.cur; if (!C) return n.set(0, 1, 0); if (KIND[C.k].h) { const p = B.hit && !B.air ? surf(B.hit[0], B.hit[1], n) : n.set(0, 1, .4).add(C.g.position); return n.sub(_b.copy(C.g.position).setX(p.x)).setX(0).normalize(); } return n.set(0, 1, 0).applyQuaternion(C.g.quaternion); }
  // المية بتنزل لحد أول حاجة تحتها: الطبق أو قاع الحوض
  function under() {
    const C = B.cur, [x, y, z] = SINK.spout; if (!C || !['rinse', 'tap'].includes(B.ph)) return null; const D = KIND[C.k], p = C.g.position;
    if (D.h) { const v = (x - p.x) / D.h + .5; if (v < 0 || v > 1 || Math.abs(z - p.z) > D.r) return null; return { u: ((-B.ang / (Math.PI * 2)) % 1 + 1) % 1, v, y: p.y + D.r }; }
    _n.set(0, 1, 0).applyQuaternion(C.g.quaternion); const t = _n.dot(_b.set(p.x - x, p.y - y, p.z - z)) / _n.y, hy = y + t; _b.set(x - p.x, hy - p.y, z - p.z).applyQuaternion(_q.copy(C.g.quaternion).invert()); const u = _b.x / D.r / 2 + .5, v = _b.z / D.r / 2 + .5; if (Math.hypot(u - .5, v - .5) > .5) return null; return { u, v, y: hy + .004 };
  }
  function water(dt) {
    const S = SINK.spout, h = B.water > .05 ? under() : null; B.uw = h; const y = h ? h.y : SINK.bot + .012; B.sx = S[0]; B.sy = y; B.sz = S[2]; stream.set(S[0], S[1], S[2], (S[1] - y) * Math.min(1, B.water * 1.6), .55 + B.water * .45);
    if (B.water > .4 && (B.dr = (B.dr || 0) - dt) < 0) { B.dr = .05; if (h) { const C = B.cur, D = KIND[C.k]; _a.set(C.g.position.x + (h.u - .5) * (D.h ? 0 : D.r * 1.6) + (Math.random() - .5) * .03, C.g.position.y - (D.h ? D.r : D.r * Math.sin(TR)), D.h ? C.g.position.z : C.g.position.z + D.r * Math.cos(TR) * .96); if (C.Q.fs > 300 && Math.random() < .4) drops.add(_a.x, _a.y, _a.z, 0, -.1, .02, .0055, .5, SINK.bot + .014); drops.add(_a.x, _a.y, _a.z, (Math.random() - .5) * .06, -.15, .05, .0028, .5, SINK.bot + .012); } else for (let i = 0; i < 2; i++) drops.add(S[0], y + .004, S[2], (Math.random() - .5) * .7, .3 + Math.random() * .4, (Math.random() - .5) * .6, .002, .35, y); }
  }
  function bubbles(dt) {
    let c = 0; const rin = B.ph === 'rinse'; bubL.forEach((b, i) => { if (b.t <= 0 && !b.k) return; c = 1; b.t -= dt * (rin && !b.up ? 4 : 1); b.a += dt; if (b.up) { b.y += dt * (.05 + b.s * 4); b.x += Math.sin(b.a * 3 + i) * dt * .02; } const k = b.t > 0 ? b.s * Math.min(1, b.a * 6) * (b.t < .08 ? 1.25 : 1) : 0; b.k = k; bub.setMatrixAt(i, _m.makeScale(k, k, k).setPosition(b.x, b.y, b.z)); }); if (c) bub.instanceMatrix.needsUpdate = true;
  }

  /* ---------- حبيبك: الحروف بتتعمل واحدة واحدة على مهلها ---------- */
  function pump(dt) {
    let n = Math.max(1, Math.ceil(B.Q.length * dt / .32)); while (n-- > 0 && B.Q.length) {
      const s = B.Q[0]; if (B.ph === 'end') { B.Q.length = 0; return; }
      if (B.ph === 'get' || B.ph === 'tap' || B.ph === 'put') return; if (s === '!' && B.ph !== 'scrub') { B.Q.shift(); continue; }
      B.Q.shift(); op(s); if (B.ph === 'rinse' && s.length === 2) aim(s); if (s === '!' || s === '/') return;
    }
  }
  function aim(s) { const D = KIND[B.cur.k], u = dec1(s[0]), v = dec1(s[1]); if (D.h) { B.offT.set(-(v - .5) * D.h, 0, 0); let a = -u * Math.PI * 2; a -= Math.round((a - B.angT) / (Math.PI * 2)) * Math.PI * 2; B.angT = a; } else B.offT.set(-(u - .5) * 2 * D.r, offY((v - .5) * 2 * D.r), 0); }
  // المية نازلة عند z ثابتة: عشان النقطة اللي عند v تبقى تحتها الطبق بيتزحلق كده
  const offY = lz => (SINK.spout[2] - RINSE.z) / Math.cos(TR) - lz;
  function follow(c, s) {
    const [h, i, o] = s.split(':'), sd = parseInt(h.slice(0, 3), 36), L = [...h.slice(3)].filter(k => KIND[k]), I = +i || 0; if (!L.length || !build()) return; const T = (o || '').match(/[!\/~.]|[0-9A-Za-z_-]{2}/g) || []; who = c;
    if (!B || B.seed !== sd || I < B.i || I > B.i + 1) { begin(L, sd, I); B.key = I; B.seen = 0; if (T.length > 14) { B.ph = 'scrub'; poseOf(_a, _q, 'scrub'); B.cur.g.position.copy(_a); B.cur.g.quaternion.copy(_q); } }
    if (I > B.key) { if (B.ph !== 'put' && B.i === B.key && B.cur) { B.Q.length = 0; op('/'); } B.key = I; B.seen = 0; } B.Q.push(...T.slice(B.seen)); B.seen = T.length;
  }

  /* ---------- صباعي ---------- */
  let dn = null;
  function own(dt) {
    const C = B.cur, Q = C.Q, g = Q.sum / Q.s0;
    if (B.ph === 'scrub') { if (B.auto) { B.auto.t += dt; const a = B.auto, n = Math.floor(a.t / .03); while (a.n < n && a.n < 11) { a.n++; const q = a.n * 1.1; put(a.u + Math.cos(q) * .02 / Q.sx * (1 + a.n * .12), a.v + Math.sin(q) * .02 / Q.sy * (1 + a.n * .12)); } if (a.n >= 11) { B.auto = null; op('.'); M.sess.sent(); } } if (g < .035 && B.t > .5) go('!'); }
    if (B.ph === 'rinse') { if (Q.cup) B.angT += dt * 1.5; const h = B.uw; if (h && (B.pt -= dt) <= 0) { const s = enc1(h.u) + enc1(h.v); B.pt = .055; op(s); M.sess.sent(); } if (Q.fs < N * N * .07 && B.t > .5) go('/'); }
  }
  function go(s) { dn = null; B.auto = null; B.air = null; op(s); M.sess.sent(1); M.sess.buzz(12); if (s === '/' && B.E[B.E.length - 1] < .05) M.sess.say('✨', 200); }
  function put(u, v) { const C = B.cur; if (C.Q.cup) u = ((u % 1) + 1) % 1; else if (Math.hypot(u - .5, v - .5) > .5) return; const s = enc1(cl(u, 0, 1)) + enc1(cl(v, 0, 1)); if (s === B.ls && B.hit) return; B.ls = s; op(s); M.sess.sent(); }
  // الشعاع بيخبط الطبق أو المج فين
  function cast(p) {
    const C = B.cur, D = KIND[C.k], g = C.g; if (D.h) { const c = g.position, oy = p.o.y - c.y, oz = p.o.z - c.z, a = p.d.y ** 2 + p.d.z ** 2, b = oy * p.d.y + oz * p.d.z, r = D.r + .004, q = b * b - a * (oy * oy + oz * oz - r * r), t = q > 0 ? (-b - Math.sqrt(q)) / a : -b / a, x = p.o.x + p.d.x * t - c.x, y = oy + p.d.y * t, z = oz + p.d.z * t, v = x / D.h + .5; let u = (Math.atan2(z, y) - B.ang) / (Math.PI * 2); u -= Math.floor(u); return { u, v, in: q > -.0002 && v > -.12 && v < 1.12, p: _a.set(p.o.x + p.d.x * t, p.o.y + p.d.y * t, p.o.z + p.d.z * t).clone(), th: Math.atan2(z, y) }; }
    _q.copy(g.quaternion).invert(); const o = _a.copy(p.o).sub(g.position).applyQuaternion(_q), d = _b.copy(p.d).applyQuaternion(_q), t = (.006 - o.y) / d.y, x = o.x + d.x * t, z = o.z + d.z * t; return { u: x / D.r / 2 + .5, v: z / D.r / 2 + .5, in: Math.hypot(x, z) < D.r * 1.04, p: V(p.o.x + p.d.x * t, p.o.y + p.d.y * t, p.o.z + p.d.z * t), x, z };
  }
  const onTap = p => { _b.set(0, 1.12, -.12).sub(p.o); const t = _b.dot(p.d); return _b.addScaledVector(p.d, -t).length() < .085; };
  function down(p) { if (!B || !B.cur) return; dn = { p, k: cast(p), v: 0, tp: onTap(p) }; if (B.ph === 'scrub' && !dn.tp) { B.auto = null; touch(p, dn.k); } }
  function touch(p, h) {
    const Q = B.cur.Q; if (h.in) { B.air = null; put(h.u, cl(h.v, 0, 1)); } else { if (B.hit) op('.'); B.air = h.p.clone(); }
    if (Q.cup && dn.h) { let d = h.th - dn.h.th; B.angT += cl(d * .45 + (Math.abs(h.p.x - dn.h.p.x) / KIND[B.cur.k].r) * .34, -.5, .5); }
    if (dn.h) { const dt = Math.max(6, p.t - dn.pt) / 1000, s = h.p.distanceTo(dn.h.p) / dt; dn.v += (s - dn.v) * .3; if (dn.v > 3.2 && h.in && Q.fs > 1500 && !B.z) { dn.v = 0; op('~'); M.sess.sent(1); M.sess.buzz(40); M.sess.say('زحلقت! بالراحة عليها 🫧'); } } dn.h = h; dn.pt = p.t;
  }
  function move(p) {
    if (!dn || !B || !B.cur) return; if (B.ph === 'scrub') { if (dn.tp && Math.hypot(p.x - dn.p.x, p.y - dn.p.y) < 14) return; dn.tp = 0; touch(p, cast(p)); }
    else if (B.ph === 'rinse') { const a = plane(p), b = dn.q || plane(dn.p), D = KIND[B.cur.k], lx = D.h ? D.h / 2 : D.r; dn.q = a; B.offT.x = cl(B.offT.x + a.x - b.x, -lx, lx); if (D.h) B.angT += (a.z - b.z) / D.r * 1.1; else B.offT.y = cl(B.offT.y + (a.z - b.z) / Math.cos(TR), offY(D.r * .96), offY(-D.r * .96)); }
  }
  const plane = p => { const t = (RINSE.y - p.o.y) / p.d.y; return { x: p.o.x + p.d.x * t, z: p.o.z + p.d.z * t }; };
  function up(p, tap) {
    if (!B || !B.cur) return; const d = dn; dn = null; if (!d) return;
    if (B.ph === 'scrub') { if (B.hit && !tap) { op('.'); M.sess.sent(); } B.air = null; if (tap) { if (d.tp || onTap(p)) { if (B.cur.Q.sum / B.cur.Q.s0 < .55) return go('!'); return M.sess.say('ادعكه الأول 🧽'); } const h = cast(p); if (h.in) B.auto = { u: h.u, v: h.v, t: 0, n: 0 }; } }
    else if (B.ph === 'rinse' && tap) { const h = cast(p), D = KIND[B.cur.k]; if (!h.in) return; if (D.h) { B.offT.x = -(cl(h.v, 0, 1) - .5) * D.h; B.angT += 1.1; } else B.offT.set(-(h.u - .5) * 2 * D.r, offY((h.v - .5) * 2 * D.r), 0); }
  }
  function finish() { const e = B.E.reduce((a, b) => a + b, 0) / (B.E.length || 1), stars = e < .045 ? 3 : e < .16 ? 2 : 1; B.endT = performance.now(); setTimeout(() => M.sess && B && M.sess.done({ stars, head: STARS[stars], text: stars === 3 ? 'ولا نقطة دهن، وعلى الصفّاية ينشفوا' : stars === 2 ? 'في حتة صغيرة فلتت منك' : 'ادعك الحتت الناشفة أكتر واشطف كويس' }), 900); }

  /* ================= الإيدين ================= */
  // الإيد بتروح من مسكة لمسكة بنعومة (ربع ثانية بعد كل نقلة)، وبعدها ماشية مع الحاجة بالظبط
  function pose(c, F, dt, mine) { const T = []; if (B && G) { hands(T, F, dt); hold(c, F.f, T, .42, dt, mine && G.localToWorld(V(0, 1.36, .47))); } }
  function hands(T, F, dt) {
    const { f, l, D, pole } = F, W = (x, y, z) => G.localToWorld(V(x, y, z)), C = B.cur, k = C && C.k, HS = B.hs || (B.hs = {}), rin = B.ph === 'rinse' || (B.ph === 'tap' && B.t >= .42);
    const H = (s, key, P, fi, pa, po, g) => { const h = HS[s] || (HS[s] = { key, k: 1 }); fi.normalize(); pa.normalize(); if (h.key !== key) { h.key = key; h.k = 0; h.f0 = h.f; h.a0 = h.a; h.P0 = h.P; h.g0 = h.g; } h.k = Math.min(1, h.k + dt / .24); if (h.k < 1 && h.P0) { const e = sm(h.k); P = h.P0.clone().lerp(P, e); fi = h.f0.clone().lerp(fi, e); const fl = h.a0.dot(pa) < -.3 ? Math.sin(e * Math.PI) : 0; pa = h.a0.clone().lerp(pa, e); if (fl) pa.addScaledVector(D(s === 'L' ? 1 : -1, 0, 0), fl); g = h.g0 + (g - h.g0) * e; } h.P = P.clone(); h.f = fi.clone(); h.a = pa.clone(); h.g = g; T.push([s, P, fi, pa, po, g]); };
    const rest = s => { const q = s === 'L' ? -1 : 1; H(s, 'rest', W(.2 * q, .955, .19), D(-.3 * q, .8, -.4), V(0, -1, 0), pole(s), .3); };
    // اليمين: الإسفنجة، أو إيد الحنفية، أو ماسكة الطبق معاك
    const get = B.ph === 'get' && C, flat = get && !KIND[k].h && k !== 't';
    if (flat) { /* اليمين هي اللي بتجيب الطبق من الرصّة: تحت */ } else if (get) H('R', 'side', W(.30, .965, .36), D(-.2, .9, -.2), V(0, -1, 0), pole('R'), .3);
    else if (B.ph === 'tap' && B.t < .42) H('R', 'lever', W(SINK.lever[0] + .01, SINK.lever[1] + .055, SINK.lever[2] + .015), D(-.2, .9, -.1), D(-.9, 0, -.3), pole('R'), .5);
    else if (!C || B.ph === 'put' || B.ph === 'end') rest('R');
    else if (!rin) { norm(_n); const n = _n.clone().transformDirection(G.matrixWorld); H('R', 'sp', W(B.sp.x, B.sp.y, B.sp.z).addScaledVector(n, .03).addScaledVector(l, -.012), D(-.55, .75, -.25), n.clone().negate(), pole('R'), .28); }
    if (!C) return rest('L');
    const g = C.g, gq = flat ? new THREE.Quaternion().setFromUnitVectors(UP, V(0, 1, 0).applyQuaternion(g.quaternion)) : g.quaternion, L = (x, y, z) => G.localToWorld(V(x, y, z).applyQuaternion(gq).add(g.position)), R = (x, y, z) => V(x, y, z).applyQuaternion(gq).transformDirection(G.matrixWorld), K = KIND[k], both = q => q ? ['L', 'R'] : ['L'];
    if (K.h) { if (B.ph === 'put') return H('L', 'pm', L(-K.h * .5 - .004, -.008, .016), D(.3, .8, -.4), R(1, 0, 0), pole('L', -.3), .42); for (const s of both(rin)) { const q = s === 'L' ? 1 : -1; H(s, 'mug', W(g.position.x - q * (K.h * .5 + .004), g.position.y - .008, g.position.z + .016), D(.22 * q, .95, -.12), D(q, -.1, .1), pole(s, -.3), .42); } return; }
    if (B.ph === 'put') return k === 't' ? H('L', 'pan', L(-.225, .036, 0), D(.75, .5, -.2), D(.1, .2, 1), pole('L', -.3), .95) : H('L', 'pl', L(-Math.sin(1.1) * K.r * (.92 + .42 * sm(B.t / .3)), -(k === 'b' ? .022 : .016), Math.cos(1.1) * K.r * (.84 + .40 * sm(B.t / .3))), R(.74, k === 'b' ? -.34 : -.2, -.62), R(0, 1, 0), pole('L', -.3), -.1);
    // الكف تحت الطبق والصوابع مفرودة على ضهره، والإبهام على الحرف
    // من الرصّة لحد الحوض: اليمين شايلاه من حرفه القريب، والشمال مستنية كفّها لفوق لحد ما يوصل لها
    const wl = flat && B.t < .36; if (wl) H('L', 'wait', W(-.235, .985, .19), D(.55, .8, 0), V(0, 1, 0), pole('L', -.3), .1);
    for (const s of flat ? (wl ? ['R'] : ['L', 'R']) : both(rin)) { if (k === 't' && s === 'L') { H('L', 'pan', L(-.225, .036, 0), D(.75, .5, -.2), D(.1, .2, 1), pole('L', -.3), .95); continue; } const q = s === 'L' ? -1 : 1, d = (k === 'b' ? .022 : k === 't' ? .012 : .016) + (rin ? .006 : 0); H(s, 'pl', L(q * Math.sin(1.1) * K.r * .92, -d, Math.cos(1.1) * K.r * .84), R(-q * .74, k === 'b' ? -.34 : -.2, -.62), R(0, 1, 0), pole(s, -.3), -.1); }
  }

  /* ================= اللي بره ================= */
  return Object.assign(M, {
    away: () => !!B && !!B.endT && performance.now() - B.endT > 250,
    obj: () => G, lift: 16, down, move, up, tick, pose, follow, shared, warm: build,
    cam: port => { const e = B && B.endT ? sm((performance.now() - B.endT) / 900) : 0, r = B && B.ph === 'rinse' ? 1 : 0; return { t: V((port ? -.42 : -.12) * e, 1.03 + .015 * r - .03 * e, .06 - (port ? .045 : .075) * r), d: .54 + .06 * e, p: (port ? 50 : 52) * Math.PI / 180 - .06 * r, w: .158 + .07 * e, h: .150 + .06 * e }; },
    first: () => { const n = ctx.dirty ? ctx.dirty() : 5; M.L = listOf(n); M.seed = 1296 + Math.floor(Math.random() * 40000); return enc(M.L, M.seed, 0, ''); },
    open(c) { if (!build()) return false; who = c; if (!M.L) M.first(); begin(M.L, M.seed, 0); M.L = null; return true; },
    close(r) { const n = B ? B.done.length : 0, k = B ? B.done.join('') : ''; loopOff('chDish'); drop(); who = null; dn = null; if (G) { G.visible = false; stream.off(); drops.clear(); bubL.forEach(b => { b.t = 0; }); } const lv = obj() && obj().userData.lever; if (lv) lv.rotation.z = 0; ctx.house && ctx.house(true); if (r) { if (n) ctx.setShared('rack', { t: ctx.now(), k }); rackS = n ? k : rackS; } drawRack(rackS); M.sess = null; if (ctx.light) ctx.light.intensity = 0; },
    part: () => B ? B.done.length : 0, enc: () => enc(B.L, B.seed, B.i, B.ops),
    title: () => B && B.cur ? `${KIND[B.cur.k].ic} ${KIND[B.cur.k].n} ${Math.min(B.i + 1, B.L.length)} من ${B.L.length}` : '✨ خلصوا',
    prog: () => { if (!B) return 0; const C = B.cur; let k = 0; if (C) k = B.ph === 'scrub' ? (1 - C.Q.sum / C.Q.s0) * .7 : B.ph === 'rinse' || B.ph === 'tap' ? .7 + .3 * (1 - Math.min(1, C.Q.fs / (C.fs0 ||= C.Q.fs || 1))) : B.ph === 'put' ? 1 : 0; return (B.i + k) / B.L.length; },
    hint: () => !B || !B.cur ? '' : B.ph === 'scrub' ? (B.cur.Q.sum / B.cur.Q.s0 < .3 ? 'قرّب ينضف، ادعك اللي فاضل' : KIND[B.cur.k].h ? 'ادعك المج وهو بيلف في إيدك' : 'ادعكه بصباعك لحد ما الوساخة تروح') : B.ph === 'rinse' ? 'حرّكه تحت المية لحد ما الرغوة تروح' : '',
    _t: { get B() { return B; }, op, begin, norm, KIND, put, go, cast, brush, N, get sponge() { return sponge; } },
  });
}
const enc = (L, s, i, o) => `${s.toString(36).padStart(3, '0').slice(-3)}${L.join('')}:${i}:${o}`;
