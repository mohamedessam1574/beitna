// 🔪 التقطيع بجد: لوح وسكينة على رخامة المطبخ، والكاميرا من عينيك على إيديك. السكينة بتقطع في المكان اللي نزلت فيه بالظبط،
// والقطع بتقع وتفضل على اللوح، وبعدين تنزل الطبق ومنه للحلة. حبيبك بيشوف نفس الخضار بتتقطع نفس القطع: بنبعت أماكن القطع بس، وكل موبايل بيقطّعها عنده.
import * as THREE from 'three';
import { VEG, solid, slice, toGeo, vegMat, rng, BOARD_Y } from './cutgeo.js?v=204';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
const UP = V(0, 1, 0), AX = V(1, 0, 0), AZ = V(0, 0, 1), QI = new THREE.Quaternion(), rot = (a, k) => new THREE.Quaternion().setFromAxisAngle(a, k);
const DICE = [['slice', .0135], ['cross', .016], ['turn', .016]];
// كل أكلة بخضارها هي. الرقم: تخانة القطعة المظبوطة بالمتر، و'z' يعني الخضار بالطول قدامك
export const PLAN = {
  fries: [{ v: 'potato', s: [['peel'], ['slice', .0125, 'z'], ['cross', .0125]] }],
  pasta: [{ v: 'tomato', s: DICE }, { v: 'onion', s: [['slice', .0125], ['cross', .0145]] }],
  molokhia: [{ v: 'garlic', k: 2, s: [['slice', .0046], ['cross', .0055]] }, { v: 'leaf', s: [['mince']] }],
  soup: [{ v: 'potato', s: [['peel'], ['slice', .0195], ['cross', .0195], ['turn', .0195]] }, { v: 'onion', s: [['slice', .0125], ['cross', .0145]] }],
  koshary: [{ v: 'onion', s: [['slice', .0088]] }, { v: 'tomato', s: DICE }],
};
const NAME = { ...Object.fromEntries(Object.entries(VEG).map(([k, v]) => [k, v.n])), leaf: 'الملوخية' };
const ICON = { potato: '🥔', tomato: '🍅', onion: '🧅', garlic: '🧄', leaf: '🌿' };
const STRIPS = 6, DONE = 1.55, BOWL = V(.085, 0, -.232);
const STARS = ['قطّعتهم على قدّك 😅', 'مش بطال 😅', 'حلو أوي 👏', 'تسلم إيدك 🔥'];

const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

export function initChop(ctx) {
  const { world, sfx } = ctx;
  const obj = () => world.items.kcounter && world.items.kcounter.obj;
  let G = null, M = {}, kn = null, peeler = null, bowl = null, juice = null, drops = null, leaf = null, blob = [];
  let who = null, B = null;          // who: اللي بيقطّع (شخصية)، B: اللوح دلوقتي
  let sess = null;                   // لو أنا اللي بقطّع: الشاشة والصباع
  const std = (c, r = .6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });

  /* =================== اللوح والعدة (بتتعمل مرة واحدة) =================== */
  function build() {
    if (G) return; const o = obj(); if (!o) return;
    G = new THREE.Group(); G.userData.mv = 1; G.userData.noBatch = 1; G.position.set(0, BOARD_Y, .08); G.visible = false; o.add(G);
    for (const k in VEG) M[k] = vegMat(k);
    const wood = tex(512, 340, (g, w, h) => {
      const R = rng(7); g.fillStyle = '#c99a63'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) { const y = i * h / 5; g.fillStyle = `hsl(${30 + R() * 6},${44 + R() * 8}%,${56 + R() * 9}%)`; g.fillRect(0, y, w, h / 5 + 1); }
      for (let i = 0; i < 260; i++) { const y = R() * h, a = .04 + R() * .1; g.strokeStyle = R() < .6 ? `rgba(96,58,24,${a})` : `rgba(255,232,190,${a})`; g.lineWidth = .6 + R() * 1.8; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .012 + i) * 2.4 + (R() - .5)); g.stroke(); }
      for (let i = 1; i < 5; i++) { g.fillStyle = 'rgba(70,40,16,.35)'; g.fillRect(0, i * h / 5 - .7, w, 1.4); }
      for (let i = 0; i < 120; i++) { const x = w * (.2 + R() * .6), y = h * (.12 + R() * .4), l = 20 + R() * 90; g.strokeStyle = `rgba(${R() < .5 ? '80,48,20' : '250,226,186'},${.1 + R() * .16})`; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 16, y + l); g.stroke(); }   // أثر سكاكين قديمة
      g.strokeStyle = 'rgba(74,42,16,.42)'; g.lineWidth = 5; g.strokeRect(17, 17, w - 34, h - 34); g.strokeStyle = 'rgba(255,232,196,.3)'; g.lineWidth = 1.4; g.strokeRect(20.5, 20.5, w - 41, h - 41);
    });
    const top = new THREE.Mesh(new THREE.PlaneGeometry(.419, .279), new THREE.MeshStandardMaterial({ map: wood, roughness: .62 })); top.rotation.x = -Math.PI / 2; top.position.y = .0006; top.receiveShadow = true; G.add(top);
    // ضل ناعم تحت الخضار
    const sh = tex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 31); r.addColorStop(0, 'rgba(30,14,4,.62)'); r.addColorStop(.55, 'rgba(30,14,4,.34)'); r.addColorStop(1, 'rgba(30,14,4,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    const sm2 = new THREE.MeshBasicMaterial({ map: sh, transparent: true, depthWrite: false });
    for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sm2); b.rotation.x = -Math.PI / 2; b.position.y = .0012 + i * .0001; b.visible = false; b.renderOrder = 1; G.add(b); blob.push(b); }
    // السكينة: النقطة صفر على حد السلاح في نصّه، والسلاح ناحية -z، والمقبض ناحيتك
    kn = new THREE.Group(); G.add(kn);
    const bl = new THREE.Shape(); bl.moveTo(-.112, .004); bl.quadraticCurveTo(-.085, -.0002, -.03, 0); bl.lineTo(.098, 0); bl.lineTo(.100, .043); bl.lineTo(-.02, .043); bl.quadraticCurveTo(-.085, .036, -.112, .004);
    const bg = new THREE.ExtrudeGeometry(bl, { depth: .0024, bevelEnabled: false, curveSegments: 10 }); bg.translate(0, 0, -.0012);
    { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * cl(p.getY(i) / .022, .08, 1)); bg.computeVertexNormals(); }
    const blade = new THREE.Mesh(bg, std('#e3e7ea', .3, .55)); blade.rotation.y = -Math.PI / 2; kn.add(blade);
    const hs = new THREE.Shape(); hs.moveTo(0, .016); hs.lineTo(.108, .012); hs.quadraticCurveTo(.120, .018, .114, .035); hs.quadraticCurveTo(.06, .043, 0, .041); hs.closePath();
    const hg = new THREE.ExtrudeGeometry(hs, { depth: .010, bevelEnabled: true, bevelSize: .002, bevelThickness: .003, bevelSegments: 2, curveSegments: 6 }); hg.translate(.1, 0, -.005);
    const hand = new THREE.Mesh(hg, std('#3a2417', .5)); hand.rotation.y = -Math.PI / 2; kn.add(hand);
    const rv = new THREE.CylinderGeometry(.0032, .0032, .0174, 10).rotateZ(Math.PI / 2), rm = std('#cfd4d8', .3, .6); for (const z of [.125, .158, .191]) { const r = new THREE.Mesh(rv, rm); r.position.set(0, .027, z); kn.add(r); }
    // القشّارة
    peeler = new THREE.Group(); G.add(peeler);
    const ph = new THREE.Mesh(new THREE.CapsuleGeometry(.0085, .075, 5, 12).rotateX(Math.PI / 2), std('#c43d31', .4)); ph.position.set(0, .012, .085); const fr = new THREE.Mesh(new THREE.TorusGeometry(.021, .0028, 6, 16, Math.PI * 1.2).rotateX(-Math.PI / 2).rotateY(-.31), rm); fr.position.set(0, .010, .017); const pb = new THREE.Mesh(new THREE.BoxGeometry(.0075, .0016, .040).rotateY(Math.PI / 2), std('#eef1f3', .22, .6)); pb.position.set(0, .001, 0); peeler.add(ph, fr, pb);
    // الطبق اللي القطع بتنزل فيه
    const pr = [[0, .004], [.036, .004], [.062, .017], [.082, .046], [.088, .062], [.091, .062], [.086, .046], [.066, .014], [.04, 0], [0, 0]].map(p => new THREE.Vector2(p[0], p[1]));
    bowl = new THREE.Mesh(new THREE.LatheGeometry(pr, 32), std('#eee9df', .32, 0, { side: THREE.DoubleSide })); bowl.position.copy(BOWL).setY(-.02); G.add(bowl);
    // عصير وبلل على اللوح، ونقط بتطير
    const soft = tex(64, 64, (g, w) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); const r = g.createRadialGradient(32, 32, 6, 32, 32, 30); r.addColorStop(0, '#fff'); r.addColorStop(.72, '#ddd'); r.addColorStop(1, '#000'); g.fillStyle = r; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); }); soft.colorSpace = THREE.NoColorSpace;
    juice = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshStandardMaterial({ alphaMap: soft, transparent: true, opacity: 0, roughness: .08, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .0016 + i * .00006; m.visible = false; m.renderOrder = 2; G.add(m); return m; });
    drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), std('#ffffff', .12), 26); drops.frustumCulled = false; drops.L = Array.from({ length: 26 }, () => ({ t: 0 })); drops.setColorAt(0, new THREE.Color('#fff')); G.add(drops); hideInst(drops);
    // ورق الملوخية
    const lg = new THREE.PlaneGeometry(1, 1, 4, 2); { const p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, y = p.getY(i) * 2; p.setXYZ(i, p.getX(i), .16 * (1 - x * x) - .12 * Math.abs(y), p.getY(i) * (1 - x * x * .82)); } lg.computeVertexNormals(); }
    leaf = new THREE.InstancedMesh(lg, std('#ffffff', .62, 0, { side: THREE.DoubleSide }), 520); leaf.frustumCulled = false; leaf.castShadow = true; leaf.receiveShadow = true; leaf.setColorAt(0, new THREE.Color('#fff')); G.add(leaf); hideInst(leaf); leaf.visible = false;
    for (const x of [blade, hand, bowl]) { x.castShadow = true; x.receiveShadow = true; }
    // الألوان بتتجهّز وإنت رايح للرخامة، فمفيش وقفة أول ما اللوح يفتح
    const warmV = new THREE.Mesh(toGeo(solid('garlic')), M.potato); warmV.castShadow = warmV.receiveShadow = true; warmV.visible = false; G.add(warmV); ctx.prep && ctx.prep(G);
  }
  const _m = new THREE.Matrix4(), _p = V(), _q = new THREE.Quaternion(), _s = V(), _c = new THREE.Color();
  const hideInst = I => { _m.makeScale(0, 0, 0); for (let i = 0; i < I.count; i++) I.setMatrixAt(i, _m); I.instanceMatrix.needsUpdate = true; };

  /* =================== القطع =================== */
  function piece(T, p, q) {
    const m = new THREE.Mesh(toGeo(T), M[B.v]); m.castShadow = B.st <= 0 || cur()[0] === 'slice'; m.receiveShadow = true; G.add(m);
    const P = { T, m, p: p.clone(), q: q.clone(), a: null }; m.position.copy(p); m.quaternion.copy(q); B.P.push(P); return P;
  }
  const drop = P => { G.remove(P.m); P.m.geometry.dispose(); };
  // حدود القطعة على اللوح في مكانها الأخير
  function box(P, q = P.q, p = P.p) {
    const e = q.elements || (_m.makeRotationFromQuaternion(q), _m.elements), b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], T = P.T;
    for (let i = 0; i < T.length; i += 7) { const x = T[i], y = T[i + 1], z = T[i + 2]; for (let k = 0; k < 3; k++) { const v = e[k] * x + e[4 + k] * y + e[8 + k] * z + p.getComponent(k); if (v < b[k]) b[k] = v; if (v > b[3 + k]) b[3 + k] = v; } }
    return b;
  }
  // القطعة تروح لمكان جديد بالراحة (arc: بتعدّي من فوق)
  function go(P, p, q, dur = .3, wait = 0, arc = 0) { P.a = { p0: P.m.position.clone(), q0: P.m.quaternion.clone(), t: -wait, d: dur, arc }; P.p.copy(p); P.q.copy(q); }
  // نحط القطعة بحيث نصّها يبقى في (cx, cz) وقاعدتها على y، بلفّة q
  function sit(P, q, cx, y, cz, ...a) { const b = box(P, q, V()); go(P, V(cx - (b[0] + b[3]) / 2, y - b[1], cz - (b[2] + b[5]) / 2), q, ...a); return b; }

  /* =================== الخطوات (نفس الحساب بالظبط عند الاتنين) =================== */
  function begin(dish, i) {
    build(); if (!G) return;
    const keep = B && B.dish === dish ? B.bowl : null; if (B) { B.P.forEach(drop); if (!keep) B.bowl.forEach(drop); B.wait.forEach(m => { G.remove(m); m.geometry.dispose(); }); }
    const L = PLAN[dish] || PLAN.soup, D = L[i];
    B = { dish, i, L, D, v: D.v, P: [], bowl: keep || [], wait: [], ops: [], st: -1, R: rng(dish.length * 97 + i * 31 + 5), lock: .45, chunks: [], e: [], tear: 0, n: 0, kx: .08, kd: 0, ky: .06, fx: -.05, hx: -.09, hy: .04, spin: 0, spinT: 0, strip: 0, sweep: 0 };
    juice.forEach(j => { j.visible = false; j.material.opacity = 0; }); hideInst(leaf); leaf.visible = D.v === 'leaf'; hideInst(drops);
    if (D.v === 'leaf') leaves();
    else {
      const u = M[D.v].userData.u.uPeel.value; u.fill(D.s[0][0] === 'peel' ? 0 : 1);
      const n = D.k || 1, T = []; for (let k = 0; k < n; k++) { const P = piece(solid(D.v, 3 + i * 7 + k * 5 + dish.length), V(), QI); P.main = 1; P.row = k; T.push(P); }
      const w = VEG[D.v].R[2] * 2.25; T.forEach((P, k) => { const b = box(P, QI, V()); P.p.set(0, -b[1], (k - (n - 1) / 2) * w); P.m.position.copy(P.p).add(V(-.16, .05, 0)); go(P, P.p.clone(), QI, .4); });
    }
    // اللي لسه مستني دوره جنب اللوح
    for (let k = i + 1, x = 0; k < L.length; k++) if (L[k].v !== 'leaf') { const m = new THREE.Mesh(toGeo(solid(L[k].v, 3 + k * 7 + dish.length)), M[L[k].v]); const R = VEG[L[k].v].R; m.position.set(-.255, R[1] - .02, -.09 + x++ * .08); m.rotation.y = .7; m.castShadow = true; G.add(m); B.wait.push(m); }
    G.visible = true; stage(0);
  }
  const cur = () => B.D.s[B.st];
  function stage(k) {
    B.st = k; const s = B.D.s[k]; B.cuts = 0; B.w = [];
    if (!s) { B.sweep = .0001; B.lock = 1.25; return; }
    const kind = s[0], t = s[1];
    if (k) B.lock = .62;
    if (kind === 'peel') { const P = B.P[0], b = box(P); P.p.x = -(b[0] + b[3]) / 2; go(P, P.p.clone(), P.q.clone(), .4); B.top = b[4]; B.chunks = [[b[0], b[3]]]; B.hx = b[0]; return; }
    if (kind === 'mince') { B.top = .03; B.chunks = [[-.085, .085]]; return; }
    if (kind === 'slice') {
      const q = s[2] === 'z' ? rot(UP, Math.PI / 2) : QI; let l = 1e9, r = -1e9, top = 0, h = 0;
      for (const P of B.P) { const qq = q.clone(), b0 = box(P, qq, V()), z = P.p.z, L = b0[3] - b0[0], x0 = -.035 - L * .52; go(P, V(x0 - b0[0], -b0[1], z - (P.row === undefined || !B.D.k ? (b0[2] + b0[5]) / 2 : 0)), qq, .4); l = Math.min(l, x0); r = Math.max(r, x0 + L); top = Math.max(top, b0[4] - b0[1]); h = top; }
      B.top = top; B.chunks = [[l, r]]; B.pile = B.P.map(() => 0); const n = Math.round((r - l) / t); B.ps = Math.min(h * .5, .125 / n); B.pr = Math.min(.163, r + .016 + n * B.ps); B.last = B.P.map(() => t); return;
    }
    // نرصّ القطع نايمة فوق بعض، أو نلفّهم ربع لفّة
    if (kind === 'cross') {
      const L = B.P.slice().sort((a, b) => a.row - b.row || a.ord - b.ord), dome = L.filter(P => P.end), flat = L.filter(P => !P.end), rows = 2, H = Array(rows).fill(0), Z = [], all = [...flat, ...dome];
      const w = Math.max(...all.map(P => { const b = box(P, lay(P), V()); return b[5] - b[2]; }));
      all.forEach((P, j) => { const r = H[0] <= H[1] + 1e-6 ? 0 : 1, q = rot(UP, (B.R() - .5) * .08).multiply(lay(P)), b = box(P, q, V()); sit(P, q, (B.R() - .5) * .0018, H[r], (r - .5) * (w + .003), .42, j * .02, .02); H[r] += (b[4] - b[1]) * .985; });
    } else {
      const b = span(), cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2, q = rot(UP, Math.PI / 2);
      for (const P of B.P) go(P, P.p.clone().sub(V(cx, 0, cz)).applyQuaternion(q), q.clone().multiply(P.q), .5);
      B.ang = 1;
    }
    for (const P of B.P) P.m.castShadow = false;   // الحتت الصغيرة ضلها من تحتها كفاية، والموبايل ميرسمهاش مرتين
    const b = span(), off = -.012 - (b[0] + b[3]) / 2; for (const P of B.P) P.p.x += off;
    B.top = b[4]; B.chunks = [[b[0] + off, b[3] + off]];
  }
  const span = () => { const r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const P of B.P) { const b = box(P); for (let k = 0; k < 3; k++) { r[k] = Math.min(r[k], b[k]); r[k + 3] = Math.max(r[k + 3], b[k + 3]); } } return r; };
  const lay = P => rot(AZ, P.end === 1 ? Math.PI / 2 : -Math.PI / 2).multiply(P.up || QI);   // وش القطع لتحت (الطرف المدوّر) أو لفوق
  // المقطوعة تقع على اليمين وتسند على اللي قبلها
  function fall(P, end) {
    const b = box(P), t = b[3] - b[0], h = b[4] - b[1], r = P.row || 0, i = B.pile[r]++, s = B.ps, f = i ? Math.asin(cl(B.last[r] / s, 0, .82)) : 0;
    P.main = 0; P.ord = i; P.end = end; P.up = P.q.clone(); const q = rot(AZ, -(Math.PI / 2 - f)).multiply(P.q), c = V((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2).sub(P.p).applyQuaternion(P.q.clone().invert());
    const at = V(B.pr - i * s, h / 2 * Math.sin(f) + t / 2 * Math.cos(f) + .0004, (b[2] + b[5]) / 2 + (B.R() - .5) * .006); B.last[r] = t;
    q.premultiply(rot(UP, (B.R() - .5) * .16)); go(P, at.sub(c.applyQuaternion(q)), q, .34, 0, h * .12);
  }
  const _n = V();
  function cutAll(c, L) {
    const out = [];
    for (const P of L) {
      const b = box(P); if (c <= b[0] + 2e-4 || c >= b[3] - 2e-4) continue;
      _n.set(1, 0, 0).applyQuaternion(_q.copy(P.q).invert()); const [A, C] = slice(P.T, _n.x, _n.y, _n.z, c - P.p.x); if (!A || !C) continue;
      const N = piece(C, P.p, P.q); N.row = P.row; N.ord = P.ord; N.end = P.end; N.up = P.up; N.main = P.main; if (P.a) { P.a = null; P.m.position.copy(P.p); P.m.quaternion.copy(P.q); }
      P.T = A; P.m.geometry.dispose(); P.m.geometry = toGeo(A); out.push([P, N]);
    }
    return out;
  }
  // المكان اللي المفروض تقطع فيه الجاي
  function next() {
    const s = cur(); if (!s || !s[1]) return null; const t = s[1], L = B.chunks;
    for (let i = L.length - 1; i >= 0; i--) { const [a, b] = L[i], w = b - a; if (w > t * DONE) return { x: b - w / Math.max(2, Math.round(w / t)), a, b, t }; }
    return null;
  }
  // قطعة واحدة (op): مكان السكينة بعُشر المللي، أو شريط قشر
  function op(v, quiet) {
    const s = cur(); if (!s) return false; const kind = s[0]; B.ops.push(v); B.n++;
    if (kind === 'peel') {
      M[B.v].userData.u.uPeel.value[B.strip % STRIPS] = 1; B.strip++; quiet || curl();
      if (B.strip >= STRIPS) { B.P[0].q.identity(); stage(B.st + 1); } else { B.spin = B.strip; if (quiet) settle(); B.lock = Math.max(B.lock, .16); }
      return true;
    }
    const c = v / 1e4; let hit = false; B.cuts++;
    if (kind === 'mince') { hit = mince(c); quiet || noise(1, c); const f = fine(); if ((B.cuts >= 13 && f.m < .34) || B.cuts >= 34) { B.e.push(cl(f.sd * .42, 0, 1)); stage(B.st + 1); } return hit; }
    const j = B.chunks.findIndex(k => c > k[0] + 3e-4 && c < k[1] - 3e-4);
    if (j >= 0) {
      const [a, b] = B.chunks[j]; hit = true;
      if (kind === 'slice') {
        const first = !B.w.length; for (const [, N] of cutAll(c, B.P.filter(P => P.main))) fall(N, first ? 1 : 0);
        B.w.push(b - c); B.chunks = [[a, c]];
        if (c - a <= s[1] * DONE) { B.w.push(c - a); B.P.filter(P => P.main).forEach(P => fall(P, 2)); score(); stage(B.st + 1); }
      } else {
        cutAll(c, B.P); const g = .0011;
        for (const P of B.P) { const x = box(P), m = (x[0] + x[3]) / 2; if (m > c) { P.p.x += g; if (P.a) continue; go(P, P.p.clone().add(V((B.R() - .5) * .0006, 0, (B.R() - .5) * .0008)), rot(UP, (B.R() - .5) * .03).multiply(P.q), .14); } }
        B.chunks = B.chunks.flatMap((k, i) => i === j ? [[a, c], [c + g, b + g]] : i > j ? [[k[0] + g, k[1] + g]] : [k]);
        if (!next()) { B.w = B.chunks.map(k => k[1] - k[0]); score(); stage(B.st + 1); }
      }
      if (B.v === 'onion' && kind !== 'peel') { B.tear++; if (B.tear === 4 && !quiet && who) ctx.flyEmoji(who, '🥲'); }
      wet(c, quiet);
    }
    quiet || noise(hit, c);
    return hit;
  }
  // قد إيه القطع مش زي بعض (0 = متساوية)
  function score() { const w = B.w, m = w.reduce((a, b) => a + b, 0) / w.length, t = B.D.s[B.st][1]; B.e.push(cl(w.reduce((a, x) => a + Math.abs(x - m), 0) / w.length / m + Math.max(0, Math.abs(m / t - 1) - .3) * .3, 0, 1)); }

  /* ---------- الملوخية ---------- */
  function leaves() { const R = B.R; B.lv = []; for (let i = 0; i < 74; i++) { const a = R() * 6.283, r = Math.sqrt(R()); const s = .036 + R() * .018; B.lv.push({ x: Math.cos(a) * r * .078, z: Math.sin(a) * r * .052, h: R(), a: R() * 6.283, tx: (R() - .5) * .7, tz: (R() - .5) * .7, sx: s, sz: s * .5, c: R(), k: 1 }); } B.dirty = 1; }
  function mince(c) {
    const R = B.R, N = []; let hit = false;
    for (const l of B.lv) {
      const ca = Math.abs(Math.cos(l.a)), sa = Math.abs(Math.sin(l.a)), ex = (ca * l.sx + sa * l.sz) / 2;
      if (Math.abs(l.x - c) < ex * .9 && Math.max(l.sx, l.sz) > .0042) {
        hit = true; const lng = ca * l.sx > sa * l.sz, d = ex * .5, o = { ...l, x: l.x + d + .0008, a: l.a + (R() - .5) * .7, h: R(), k: l.k * .5 }; l.x -= d; l.k *= .5; l.a += (R() - .5) * .5; l.h = R();
        if (lng) l.sx = o.sx = l.sx * .54; else l.sz = o.sz = l.sz * .54; if (B.lv.length + N.length < leaf.count) N.push(o);
      }
      l.x *= .992; l.z *= .985;
    }
    B.lv.push(...N); B.dirty = 1; return hit;
  }
  const fine = () => { const L = B.lv, s = L.map(l => Math.sqrt(l.sx * l.sz)), m = s.reduce((a, b) => a + b, 0) / s.length; return { m: m / .0318, sd: Math.sqrt(s.reduce((a, x) => a + (x - m) ** 2, 0) / s.length) / m }; };
  function drawLeaves() {
    B.dirty = 0; let i = 0; const k = B.sweep ? 1 : 0;
    for (const l of B.lv) {
      const r = Math.min(1, Math.hypot(l.x / .085, l.z / .06)), y = .002 + l.h * .026 * (1 - r * r) * (B.lv.length > 200 ? .8 : 1); let x = l.x, z = l.z, yy = y;
      if (k) { const f = sm((B.sweep - .1 - (.09 - l.x) * 1.6) / .45); const a = l.a * 3, q = Math.sqrt(l.h) * .055; x += (BOWL.x + Math.cos(a) * q - x) * f; z += (BOWL.z + Math.sin(a) * q - z) * f; yy += (-.012 + Math.pow(q / .08, 2.2) * .05 + l.c * .016 - yy) * f + Math.sin(f * Math.PI) * .07; }
      _q.setFromAxisAngle(UP, l.a).multiply(rot(AX, l.tx)).multiply(rot(AZ, l.tz)); leaf.setMatrixAt(i, _m.compose(_p.set(x, yy, z), _q, _s.set(l.sx, Math.max(l.sx, l.sz), l.sz)));
      leaf.setColorAt(i++, _c.setHSL(.27 + l.c * .035, .52 + l.c * .12, .17 + l.c * .10)); if (i >= leaf.count) break;
    }
    _m.makeScale(0, 0, 0); for (; i < leaf.count; i++) leaf.setMatrixAt(i, _m);
    leaf.instanceMatrix.needsUpdate = true; leaf.instanceColor.needsUpdate = true;
  }

  /* ---------- العصير والقشر والصوت ---------- */
  let jn = 0, dn = 0;
  function wet(c, quiet) {
    const D = VEG[B.v]; if (!D) return; const j = juice[jn++ % juice.length], big = D.soft; j.visible = true; j.material.color.set(D.wet); j.position.x = c + .006; j.position.z = (Math.random() - .5) * .03; j.o = big ? .5 : .16; j.g = big ? .012 + Math.random() * .014 : .012; j.t = quiet ? 9 : 0; j.k = .7 + Math.random() * .7;
    if (!quiet) for (let i = 0; i < (big ? 7 : B.v === 'onion' ? 3 : 1); i++) spray(c, D.crumb, big ? .0016 : .0009);
  }
  function spray(c, col, s) { const d = drops.L[dn % 26]; drops.setColorAt(dn % 26, _c.set(col)); drops.instanceColor.needsUpdate = true; dn++; Object.assign(d, { t: .7, x: c + .002, y: B.top * .5, z: (Math.random() - .5) * .04, vx: .05 + Math.random() * .22, vy: .15 + Math.random() * .35, vz: (Math.random() - .5) * .25, s: s * (.6 + Math.random() * .8) }); }
  const curls = []; let curlM = null;
  function curl() {   // شريط قشر بيلف ويقع ورا
    if (!curlM) curlM = std('#ffffff', .7, 0, { vertexColors: true, side: THREE.DoubleSide });
    const n = 14, g = new THREE.PlaneGeometry(.1, .021, n, 2), p = g.attributes.position, c = new Float32Array(p.count * 3), R = Math.random;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / .1 + .5, w = p.getY(i), a = (u - .5) * 3.4, r = .024 + u * .006; p.setXYZ(i, Math.sin(a) * r, r - Math.cos(a) * r, w + (u - .5) * .02); const k = Math.abs(w) > .009 ? 0 : 1, m = .85 + R() * .2; c[i * 3] = (.62 - .30 * k) * m; c[i * 3 + 1] = (.47 - .31 * k) * m; c[i * 3 + 2] = (.22 - .16 * k) * m; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, curlM); m.castShadow = true; G.add(m);
    const i = curls.length % STRIPS; curls.push({ m, t: 0, x: -.13 + i * .05 + R() * .02, z: -.105 + (i % 2) * .018, r: R() * 6.28 });
  }
  const at = () => { const it = world.items.kcounter; return it ? { x: it.x, z: it.z } : null; };
  // كل خضار بصوته: نفس تسجيلات التقطيع بطبقة مختلفة، ومعاها اللي يناسبه
  function noise(hit, c) {
    const a = at(), mine = sess ? 1 : .8; if (!hit) return sfx('chop', { at: a, vol: .4 * mine, rate: .8 });
    const v = B.v;
    if (v === 'potato') { sfx('chop', { at: a, vol: .95 * mine, rate: .86 }); }
    else if (v === 'tomato') { sfx('chop', { at: a, vol: .45 * mine, rate: .74 }); sfx('squash', { at: a, vol: .16 * mine, rate: 1.7 }); }
    else if (v === 'onion') { sfx('chop', { at: a, vol: .75 * mine, rate: 1.12 }); sfx('crunch', { at: a, vol: .2 * mine, rate: 1.75 }); }
    else if (v === 'garlic') { sfx('chop', { at: a, vol: .5 * mine, rate: 1.42 }); }
    else if (v === 'leaf') { sfx('chop', { at: a, vol: .5 * mine, rate: 1.02 }); sfx('stGrass', { at: a, vol: .75 * mine, rate: 1.7 }); }
  }
  // كل حاجة في مكانها من غير حركة (لما نلحق اللي فاتنا)
  function settle() { for (const P of B.P) { P.a = null; P.m.position.copy(P.p); P.m.quaternion.copy(P.q); } B.spinT = B.spin; if (B.st === 0 && B.D.s[0][0] === 'peel') spinQ(); }
  const spinQ = () => { const P = B.P[0]; if (P) { P.q.setFromAxisAngle(AX, .42 - B.spinT * Math.PI * 2 / STRIPS); P.m.quaternion.copy(P.q); } };

  /* =================== كل فريم =================== */
  // K: اللي ماسك السكينة (الصباع عندي، أو قايمة القطع اللي وصلت من حبيبي)
  const Q = []; let auto = null;      // auto: ضربة سكينة شغالة
  const topAt = () => B.top || .03;
  function strike(v) { auto = { v, t: 0, x: v / 1e4, x0: B.kx, cut: 0 }; }
  function tick(dt) {
    if (!B) return; const s = cur(), kind = s && s[0]; B.lock = Math.max(0, B.lock - dt);
    // حركة القطع
    for (const L of [B.P, B.bowl]) for (const P of L) if (P.a) { const a = P.a; a.t += dt; const k = sm(a.t / a.d); P.m.position.lerpVectors(a.p0, P.p, k); if (a.arc) P.m.position.y += Math.sin(k * Math.PI) * a.arc; P.m.quaternion.slerpQuaternions(a.q0, P.q, k); if (a.t >= a.d) { P.a = null; if (P.hid) { drop(P); P.gone = B.gone = 1; } } }
    if (B.gone) { B.gone = 0; B.bowl = B.bowl.filter(P => !P.gone); }
    if (B.dirty || (B.lv && B.sweep)) drawLeaves();
    // حبيبك بيقطّع: السكينة بتروح لكل قطعة وصلت
    if (!sess && !auto && Q.length && !B.lock) { const v = Q.shift(); if (kind === 'peel') { auto = { peel: 1, t: 0, fast: Q.length > 2 }; } else if (s) strike(v); }
    if (auto) {
      auto.t += dt * (auto.fast || Q.length > 3 ? 2.2 : 1);
      if (auto.peel) { B.pp = cl(auto.t / .42, 0, 1); if (auto.t > .42) { auto = null; B.pp = 0; op(0); sess && sess.sent(); } else if (!B.snd) { B.snd = 1; sfx('wipe', { at: at(), vol: .5, rate: 1.5 }); setTimeout(() => { if (B) B.snd = 0; }, 260); } }
      else {
        const mv = sess ? .035 : .13, q = kind === 'mince' ? .7 : 1, dn2 = .085 * q, up = .13 * q; B.kx += (auto.x - B.kx) * Math.min(1, dt * 40); const t = auto.t - mv;
        if (t < 0) B.kd = 0; else if (t < dn2) B.kd = t / dn2; else { if (!auto.cut) { auto.cut = 1; B.kx = auto.x; op(auto.v); sess && sess.sent(); } B.kd = Math.max(0, 1 - (t - dn2) / up); if (t > dn2 + up) auto = null; }
      }
    }
    if (B.lock > 0 && !auto && s && s[1] && B.chunks.length) { const x = B.chunks[B.chunks.length - 1][1] + .012; B.kx += (x - B.kx) * Math.min(1, dt * 7); B.tx = undefined; B.kd = 0; }   // السكينة بتستنى على اليمين وإحنا بنرصّ
    // التقشير
    if (kind === 'peel') { B.spinT += (B.spin - B.spinT) * Math.min(1, dt * 14); if (Math.abs(B.spin - B.spinT) < .002) B.spinT = B.spin; if (!B.P[0].a) spinQ(); M[B.v].userData.u.uPeel.value[B.strip % STRIPS] = B.pp || 0; }
    const g = kind && kind !== 'mince' && kind !== 'peel' ? next() : null;
    if (g) { const l = B.chunks[0][0]; B.fx = Math.max(l - .011, g.x - Math.max(g.t * .95, .0125)); } else if (kind === 'mince') B.fx = -.115; else if (kind === 'peel') B.fx = B.chunks[0][0] + .018;
    // الإيد والسكينة بيرتاحوا وقت النقل
    const tp = topAt(); B.hx += (B.fx - B.hx) * Math.min(1, dt * 11); const flinch = B.fl = Math.max(0, (B.fl || 0) - dt * 2.2);
    B.hy += ((kind === 'mince' ? .034 : tp) + flinch * .03 - B.hy) * Math.min(1, dt * 11); if (flinch) B.hx -= flinch * dt * .18;
    // الطماطم بتفعّص شوية قبل ما السكينة تعدّي منها
    if (kind === 'slice' && VEG[B.v]) { const pr = cl((B.kd - .3) / .25, 0, 1) * (1 - cl((B.kd - .6) / .2, 0, 1)) * (VEG[B.v].soft ? .09 : .012), hit = B.chunks[0] && B.kx > B.chunks[0][0] && B.kx < B.chunks[0][1]; for (const P of B.P) if (P.main && !P.a) { const y = 1 - (hit ? pr : 0); P.m.scale.set(1, y, 2 - y); if (!P.y0) P.y0 = 0; P.m.position.y = P.p.y * y; } }
    if (B.sweep) { B.sweep += dt; if (!B.swept) { B.swept = 1; sweepAll(); } if (B.sweep > 1.2 && !B.over) { B.over = 1; ended(); } }
    // ضل، عصير، نقط
    const ch = B.chunks, main = s && ch.length && !(kind === 'mince' && B.sweep) ? ch : null;
    { const b = blob[0], on = !!main && !B.sweep; b.visible = on; if (on) { const l = ch[0][0], r = ch[ch.length - 1][1], d = B.D.v === 'leaf' ? .13 : B.zw || .08; b.position.set((l + r) / 2, b.position.y, .004); b.scale.set((r - l) * 1.35 + .01, d * 1.45, 1); } }
    { const b = blob[1], on = kind === 'slice' && B.pile && B.pile[0] > 0; b.visible = !!on; if (on) { const l = B.pr - (B.pile[0] - 1) * B.ps; b.position.set((l + B.pr) / 2, b.position.y, .004); b.scale.set(B.pr - l + B.top * 1.6, (B.zw || .07) * 1.4, 1); } }
    for (const j of juice) if (j.visible) { j.t += dt; const k = 1 - Math.exp(-j.t * 5); j.scale.set(j.g * k * j.k, j.g * k * 1.4, 1); j.material.opacity = j.o * k; }
    let ch2 = 0; drops.L.forEach((d, i) => { if (d.t <= 0) return; ch2 = 1; d.t -= dt; d.vy -= 3.4 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y < .001) { d.y = .001; d.vx = d.vz = d.vy = 0; } const k = d.t > 0 ? d.s : 0; drops.setMatrixAt(i, _m.makeScale(k, k, k).setPosition(d.x, d.y, d.z)); }); if (ch2) drops.instanceMatrix.needsUpdate = true;
    for (let i = curls.length - 1; i >= 0; i--) { const c = curls[i]; c.t += dt; const k = sm(c.t / .4); c.m.position.set(c.x * k + .03 * (1 - k), .05 * (1 - k) + .002, c.z * k); c.m.rotation.y = c.r * k; const out = kind !== 'peel' ? 1 : 0; if (out) { c.o = (c.o || 0) + dt; const f = sm(c.o / .5); c.m.position.x -= f * .2; c.m.position.y += Math.sin(f * 3.14) * .03; if (f >= 1) { G.remove(c.m); c.m.geometry.dispose(); curls.splice(i, 1); } } }
    placeTools(kind, tp, dt);
  }
  function sweepAll() {
    const R = Math.random, L = B.P; B.P = []; const n = B.bowl.length, cap = Math.floor(66 / B.L.length); let i = 0, j = 0; if (L.length || B.lv) sfx('wipe', { at: at(), vol: .5, rate: .8 });
    for (const P of L) { const a = R() * 6.28, r = Math.sqrt(R()) * .05, b = box(P), x = (b[0] + b[3]) / 2; P.hid = L.length > cap && Math.floor(j * cap / L.length) === Math.floor((j - 1) * cap / L.length); j++;   // الطبق مليان: الباقي بينزل معاهم وبيبقى تحت
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6, R() * 6, R() * 6)); sit(P, q, BOWL.x + Math.cos(a) * r, -.015 + Math.pow(r / .08, 2.2) * .05 + (n + i) * .00045, BOWL.z + Math.sin(a) * r, .42, .08 + cl(.12 - x, 0, .3) * 1.5, .085); P.m.castShadow = false; B.bowl.push(P); if (!P.hid) i++; }
  }
  // السكينة والقشّارة في مكانهم
  function placeTools(kind, tp, dt) {
    const pl = kind === 'peel'; peeler.visible = pl; kn.visible = !pl;
    if (pl) { const [l, r] = B.chunks[0], p = B.pp || 0, k = B.pr2 ? 1 - p : p, u = l + (r - l) * k, w = Math.sqrt(Math.max(0, 1 - ((k * 2 - 1) * .97) ** 2)); B.kx = u; peeler.position.set(u, tp * (.52 + .48 * w) + (B.pp ? .0005 : .012), 0); peeler.rotation.set(-.18, 0, (k * 2 - 1) * -.55); kn.position.set(.18, .0, .05); return; }
    const lift = kind === 'mince' ? .02 : .034, d = B.kd, blocked = B.block, y = blocked ? Math.max(tp + .006, (1 - d) * (tp + lift)) : (1 - d) * (tp + lift);
    B.ky += (y - B.ky) * Math.min(1, dt * 60);
    if (B.sweep) { const k = sm(B.sweep / .55), o = sm((B.sweep - .7) / .4); kn.position.set(-.1 + k * .24 - o * .08, .002 + o * .05, 0); kn.rotation.set(0, .12, -.55 * (1 - o)); B.kx = kn.position.x; B.ky = .05; return; }
    const r = kind === 'mince' ? .22 : .10; kn.position.set(B.kx, B.ky, .018); kn.rotation.set((1 - d) * -r, 0, 0);   // طرف السلاح أوطى، وبيتفرد وهو نازل
  }

  /* ---------- الإيدين على العدة ---------- */
  const W = (x, y, z) => G.localToWorld(V(x, y, z)), _f = V(), _l = V();
  function pose(c) {
    if (c !== who || !B || !G || !c.grab) return false;
    _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw));
    const pole = (s, u = -.35) => V().copy(_l).multiplyScalar(s === 'L' ? .75 : -.75).addScaledVector(_f, -.3).add(V(0, u, 0)).normalize(), D = (r, f, u) => V().copy(_l).multiplyScalar(-r).addScaledVector(_f, f).add(V(0, u, 0));
    const kind = cur() && cur()[0], T = kind === 'peel' ? peeler : kn, h = T.localToWorld(kind === 'peel' ? V(.012, -.004, .125) : V(.008, .020, .172));
    c.grab('R', h, D(-.62, .72, -.28), D(-.55, -.25, -.8), pole('R'), .92);
    const sw = B.sweep ? sm(B.sweep / .3) : 0, y = B.hy;
    if (kind === 'mince') c.grab('L', kn.localToWorld(V(-.006, .046, -.052)), D(.8, .45, -.12), V(0, -1, 0), pole('L', -.15), .12);   // الكف على ضهر السكينة زي المخرطة
    else c.grab('L', W(B.hx - .027 - sw * .06, y + .012 + sw * .03, .012 + sw * .05), D(.86, .34, -.5), D(-.25, .1, -1), pole('L', -.15), .62);
    c.lean && c.lean('Bip01_Head', V().copy(_f).multiplyScalar(.6).add(V(0, -.5, 0)), .2);
    return true;
  }

  /* =================== حبيبك: بنتابع اللي بيبعته =================== */
  const enc = () => `${B.dish}:${B.i}:${B.ops.join(',')}`;
  function follow(str) {
    const [dish, i, o] = str.split(':'), L = o ? o.split(',').map(Number) : [];
    if (!PLAN[dish] || !PLAN[dish][+i]) return;
    const have = B ? [...B.ops, ...(auto && !auto.cut ? [auto.v ?? 0] : []), ...Q] : null, same = B && B.dish === dish && B.i === +i && have.every((v, k) => v === L[k]) && L.length >= have.length;
    if (same) { Q.push(...L.slice(have.length)); return; }
    Q.length = 0; auto = null; begin(dish, +i);
    const quick = L.length > 3 ? L.length : 0; for (let k = 0; k < quick; k++) op(L[k], 1); if (quick) settle(); else Q.push(...L);
  }
  function hide() { if (!G || !B) return; B.P.forEach(drop); B.bowl.forEach(drop); B.wait.forEach(m => { G.remove(m); m.geometry.dispose(); }); curls.splice(0).forEach(c => { G.remove(c.m); c.m.geometry.dispose(); }); B = null; who = null; Q.length = 0; auto = null; G.visible = false; if (ctx.light) ctx.light.intensity = 0; const k = homeKnife(); if (k) k.visible = true; }
  // الكاميرا مكان عينيك، فراسك إنت مبتترسمش عندك وانت بتقطّع
  function head(k) { const m = ctx.me(), b = m && m.model && m.model.getObjectByName('Bip01_Head'); if (b) b.scale.setScalar(k); }
  const homeKnife = () => obj() && obj().userData.knife;
  function ended() { if (sess) return sess.veg(); }

  // chars: [{c, data}] اللي في البيت. بيرجع مين بيتعرضله اللوح
  let lastS = '';
  function update(dt, others) {
    if (sess) who = ctx.me();
    else {
      const o = others.find(o => o.char.mode === 'chop' && o.char.pose && o.cut);
      if (!o) { if (B) hide(); lastS = ''; return; }
      if (who !== o.char) { if (B) hide(); lastS = ''; who = o.char; }
      if (o.cut !== lastS) { lastS = o.cut; follow(o.cut); }
    }
    if (!B) return; const k = homeKnife(); if (k) k.visible = false;
    if (ctx.light) { ctx.light.intensity = .7; ctx.light.position.copy(W(.05, .55, .16)); }
    tick(dt); if (sess) { head(.001); sess.frame(dt); }
  }

  /* =================== شاشتي أنا =================== */
  const cam = new THREE.PerspectiveCamera(50, 1, .14, 60); let zoom = 1;
  function camera() {
    if (!sess || !G) return null; const vh = ctx.viewH(), w = innerWidth, a = w / vh, port = a < 1;
    const D = .74, z = zoom, need = port ? .158 * z / a : Math.max(.158 * z, .30 * z / a);   // نص اللي باين من اللوح بالطول
    cam.aspect = a; cam.fov = 2 * Math.atan(Math.min(.95, need / D)) * 180 / Math.PI; const p = (port ? 53 : 56) * Math.PI / 180, z0 = port ? -.045 * z : -.005, T = W(.012, .012, z0);
    cam.position.copy(W(.012, .012 + Math.sin(p) * D, z0 + Math.cos(p) * D)); cam.up.set(0, 1, 0); cam.lookAt(T); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return cam;
  }
  function start(dish) {
    build(); if (!G) return Promise.resolve({ stars: 2 });
    return new Promise(res => {
      css(); Q.length = 0; auto = null; if (B) hide(); const E = [], first = !ctx.store.get('cutSeen', 0); let total = 0, tearK = 0, pubT = 0, dirty = false, warnT = 0, over = false, guideN = 0;
      const el = document.createElement('div'); el.className = 'ck';
      el.innerHTML = `<div class="ck-top"><b></b><span class="ck-bar"><i></i></span><button class="ck-x" aria-label="اقفل">✕</button></div><div class="ck-tear"></div><i class="ck-line"></i><div class="ck-say"></div><div class="ck-hint"></div>`;
      document.body.appendChild(el); document.body.classList.add('cutting'); const $ = q => el.querySelector(q), title = $('b'), bar = $('.ck-bar i'), hint = $('.ck-hint'), line = $('.ck-line'), tear = $('.ck-tear'), say = $('.ck-say');
      const put = (n, v) => { if (n._v !== v) { n._v = v; n.textContent = v; } };
      const send = now => { dirty = true; if (now) pubT = 0; };
      const close = r => { if (over === 2) return; over = 2; el.remove(); document.body.classList.remove('cutting'); sess = null; head(1); removeEventListener('keydown', key); hide(); ctx.publish({ cut: null }); res(r); };
      const HINT = { peel: 'اسحب صباعك بالعرض على البطاطس عشان تقشّرها', slice: 'حط صباعك مكان القطعة وانزل بيه لتحت', cross: 'رصّيناهم، قطّعهم تاني بالطول', turn: 'لفّيناهم، آخر تقطيع عشان يبقوا مكعبات', mince: 'اسحب يمين وشمال وانت دايس عشان تخرّطها' };
      const veg = i => { begin(dish, i); send(1); };
      const expect = () => { const n = B.L.length; let d = B.st; const k = B.D.s.length, s = cur(); if (!s) return (B.i + 1) / n; const f = s[0] === 'peel' ? (B.strip + (B.pp || 0)) / STRIPS : s[0] === 'mince' ? Math.min(1, B.cuts / 15) : (() => { const c = B.chunks, w = c.filter(x => x[1] - x[0] > s[1] * DONE).reduce((a, x) => a + x[1] - x[0], 0); B.w0 = B.w0 && B.wk === B.st ? B.w0 : (B.wk = B.st, w); return 1 - w / B.w0; })(); return (B.i + (d + f) / k) / n; };
      /* ---------- الصباع ---------- */
      let dn = null, ndc = V(), ray = new THREE.Raycaster();
      const boardX = e => { const c = camera(); if (!c) return 0; const vh = ctx.viewH(); ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 0 }, c); const o = G.worldToLocal(ray.ray.origin.clone()), d = G.worldToLocal(ray.ray.origin.clone().add(ray.ray.direction)).sub(o), y = topAt() * .5, k = (y - o.y) / d.y; return cl(o.x + d.x * k, -.15, .16); };
      const busy = () => !B || !cur() || B.lock > 0 || over;
      const guard = x => { const k = cur()[0]; if (k === 'mince' || x > B.fx + .0022) return false; if (performance.now() - warnT > 700) { warnT = performance.now(); B.fl = 1; put(say, '✋ حاسب إيدك!'); say.classList.remove('on'); void say.offsetWidth; say.classList.add('on'); sfx('fail', { vol: .35 }); try { navigator.vibrate && navigator.vibrate(60); } catch { } } return true; };
      const hitAt = x => { if (busy() || auto) return false; if (guard(x)) { B.block = 1; B.kd = .6; setTimeout(() => { if (B) { B.block = 0; if (!dn) B.kd = 0; } }, 160); return false; } strike(Math.round(x * 1e4)); try { navigator.vibrate && navigator.vibrate(7); } catch { } return true; };
      let want = null;
      el.onpointerdown = e => { if (e.target.closest('button') || over) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { } const x = boardX(e); dn = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x, lx: e.clientX, t: performance.now(), mv: 0, cut: 0, last: x }; if (!busy() && cur()[0] !== 'peel' && !auto) B.tx = x; };
      el.onpointermove = e => {
        if (!dn || e.pointerId !== dn.id) return; const x = boardX(e), dx = e.clientX - dn.lx; dn.lx = e.clientX; dn.mv = Math.max(dn.mv, Math.hypot(e.clientX - dn.x0, e.clientY - dn.y0)); if (busy()) { dn.y0 = e.clientY; dn.last = x; return; }
        const k = cur()[0];
        if (k === 'peel') { if (auto || Math.abs(B.spin - B.spinT) > .5) return; if (!B.pp) B.pr2 = dx < 0 ? 1 : 0; const w = innerWidth * .52, s = (B.pr2 ? -dx : dx) / Math.min(w, 300); if (s > 0 && !B.snd) { B.snd = 1; sfx('wipe', { vol: .5, rate: 1.4 + Math.random() * .3 }); setTimeout(() => { if (B) B.snd = 0; }, 240); } B.pp = cl((B.pp || 0) + s, 0, 1); if (B.pp >= 1) { B.pp = 0; op(0); sess.sent(); } return; }
        if (k === 'mince') { B.tx = x; if (Math.abs(x - dn.last) > .0105 && !auto) { dn.last = x; dn.cut = 1; strike(Math.round(x * 1e4)); } return; }
        const dy = e.clientY - dn.y0; if (dn.cut) { if (dy < dn.low - 26) { dn.cut = 0; dn.y0 = e.clientY; B.kd = 0; } else dn.low = Math.max(dn.low, dy); B.kd = auto ? B.kd : dn.cut ? cl(1 - (dn.low - dy) / 40, 0, 1) : 0; if (!dn.cut) B.tx = x; return; }
        const d = cl((dy - 8) / 74, 0, 1); if (d < .3) { B.tx = x; dn.x = x; if (dy < -4) dn.y0 = e.clientY + 4; } if (auto) return;
        const bx = B.tx ?? B.kx; if (d > .3 && guard(bx)) { B.block = 1; B.kd = d; return; } B.block = 0; B.kd = d;
        if (d >= 1) { dn.cut = 1; dn.low = dy; B.kx = bx; op(Math.round(bx * 1e4)); try { navigator.vibrate && navigator.vibrate(9); } catch { } sess.sent(); }
      };
      const up = e => { if (!dn || e.pointerId !== dn.id) return; const d = dn; dn = null; if (!B) return; B.block = 0; if (busy()) return; const k = cur()[0];
        if (d.mv < 13 && performance.now() - d.t < 420) { if (k === 'peel') { if (!auto && !B.pp) { B.pr2 = 0; auto = { peel: 1, t: 0, fast: 1 }; } } else { if (auto) want = d.x; else hitAt(d.x); } }
        else if (!auto && k !== 'peel') B.kd = d.cut ? B.kd : 0; };
      el.onpointerup = el.onpointercancel = up; $('.ck-x').onclick = () => { sfx('click'); close({ stars: 0, quit: true }); };
      const key = e => { if (over || !B || !cur()) return; const g = next(); if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (cur()[0] === 'peel') { if (!auto) auto = { peel: 1, t: 0, fast: 1 }; } else hitAt(B.tx ?? B.kx); } if (e.key === 'ArrowLeft') B.tx = cl((B.tx ?? B.kx) - .002, -.15, .16); if (e.key === 'ArrowRight') B.tx = cl((B.tx ?? B.kx) + .002, -.15, .16); };
      addEventListener('keydown', key);
      sess = {
        sent() { total++; send(); guideN++; },
        veg() { E.push(...B.e); if (B.i + 1 < B.L.length) return veg(B.i + 1); finish(); },
        frame(dt) {
          if (!B) return; if (ctx.me().mode !== 'chop') return close({ stars: 0, quit: true }); const s = cur(), k = s && s[0];
          if (!auto && !dn && k !== 'peel') { B.kd *= Math.exp(-dt * 16); } if (dn && dn.cut && !auto) { }
          if (B.tx !== undefined && !auto && B.kd < .3) B.kx += (B.tx - B.kx) * Math.min(1, dt * 26);
          if (want !== null && !auto && !busy()) { const x = want; want = null; hitAt(x); } else if (busy()) want = null;
          put(title, `${ICON[B.v]} ${NAME[B.v]}`); const f = Math.round(expect() * 100); if (bar._v !== f) { bar._v = f; bar.style.transform = `scaleX(${f / 100})`; }
          put(hint, over ? '' : !s ? 'تمام، على الطبق 🥣' : B.lock > .3 && B.st ? 'ثانية نرصّهم…' : HINT[k]);
          // الخط اللي بيوريك تقطع فين: أول مرة بس
          const g = first && k && !B.lock ? next() : null; if (g) { const c = camera(), P = z => { const v = W(g.x, topAt(), z).project(c); return [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * ctx.viewH()]; }, a = P(-.05), b = P(.05); line.style.opacity = .95; line.style.transform = `translate(${a[0]}px,${a[1]}px) rotate(${Math.atan2(b[1] - a[1], b[0] - a[0])}rad)`; line.style.width = Math.hypot(b[0] - a[0], b[1] - a[1]) + 'px'; } else line.style.opacity = 0;
          tearK += ((B.v === 'onion' && s ? cl((B.tear - 2) / 4, 0, 1) : 0) - tearK) * Math.min(1, dt * .9); const o = Math.round(tearK * (.8 + .2 * Math.sin(performance.now() / 420)) * 100) / 100; if (tear._v !== o) { tear._v = o; tear.style.opacity = o; }
          const z = B.v === 'garlic' ? .72 : B.v === 'leaf' ? .95 : 1; zoom += (z - zoom) * Math.min(1, dt * 3.5);
          if ((pubT -= dt) <= 0 && dirty) { dirty = false; pubT = .28; ctx.publish({ cut: enc() }); }
        },
      };
      function finish() {
        over = 1; const e = E.reduce((a, b) => a + b, 0) / (E.length || 1), stars = e < .19 ? 3 : e < .34 ? 2 : 1; ctx.store.set('cutSeen', 1); sfx('win');
        const n = B.bowl.length || (B.lv ? 0 : 0), d = document.createElement('div'); d.className = 'ck-end'; d.innerHTML = `<div class="mg-stars">${'⭐'.repeat(stars)}${'<i>☆</i>'.repeat(3 - stars)}</div><p>${STARS[stars]}</p><small>${stars === 3 ? 'القطع متساوية وهتستوي كلها مع بعض' : stars === 2 ? 'القطع قريبة من بعض' : 'في حتت كبيرة وحتت صغيرة، قطّعها قد بعض المرة الجاية'}</small><button class="btn primary">تمام</button>`; el.appendChild(d);
        d.querySelector('button').onclick = () => { sfx('click'); close({ stars, e, n: total }); };
      }
      zoom = 1; veg(0);
    });
  }
  let styled = 0;
  function css() {
    if (styled) return; styled = 1; const s = document.createElement('style');
    s.textContent = `body.cutting>:not(canvas):not(.ck):not(#toast):not(.trfade):not(#tvbox):not(#loading):not(.netbar):not(.linkwait):not(#fpsN):not(script):not(style){visibility:hidden!important}body.cutting>:not(canvas):not(.ck):not(#toast):not(.trfade):not(#tvbox):not(#loading):not(.netbar):not(.linkwait):not(#fpsN):not(script):not(style) *{visibility:hidden!important}
.ck{position:fixed;inset:0;z-index:70;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font-family:Cairo,system-ui,sans-serif;overflow:hidden;direction:rtl}
.ck-top{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top) + 10px) calc(env(safe-area-inset-right) + 14px) 14px calc(env(safe-area-inset-left) + 14px);color:#fff;background:linear-gradient(rgba(16,20,28,.72),rgba(16,20,28,0));font-size:18px;text-shadow:0 1px 4px rgba(0,0,0,.5)}
.ck-bar{flex:1;height:8px;border-radius:9px;background:rgba(255,255,255,.28);overflow:hidden}.ck-bar i{display:block;height:100%;border-radius:9px;background:#f2c14e;transform:scaleX(0);transform-origin:100% 50%;transition:transform .2s}
.ck-x{border:0;background:rgba(16,20,28,.55);color:#fff;border-radius:50%;width:44px;height:44px;font-size:17px}
.ck-hint{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 22px);text-align:center;color:#fff;font-weight:800;font-size:16px;padding:0 18px;text-shadow:0 1px 6px rgba(0,0,0,.85);pointer-events:none}
.ck-say{position:absolute;left:0;right:0;top:24%;text-align:center;color:#fff;font-weight:900;font-size:26px;text-shadow:0 2px 12px rgba(0,0,0,.8);opacity:0;pointer-events:none}.ck-say.on{animation:ckSay .9s ease-out}@keyframes ckSay{0%{opacity:0;transform:scale(.8)}15%{opacity:1;transform:scale(1.06)}70%{opacity:1}100%{opacity:0}}
.ck-line{position:absolute;left:0;top:0;height:0;border-top:3px dashed #fff;filter:drop-shadow(0 0 3px rgba(0,0,0,.7));transform-origin:0 0;opacity:0;pointer-events:none}
.ck-tear{position:absolute;inset:0;opacity:0;pointer-events:none;background:radial-gradient(ellipse 60% 26% at 22% 101%,rgba(214,232,244,.85),rgba(214,232,244,0)),radial-gradient(ellipse 60% 26% at 78% 101%,rgba(214,232,244,.85),rgba(214,232,244,0)),radial-gradient(ellipse at 50% 45%,rgba(222,236,246,0) 30%,rgba(222,236,246,.5) 100%)}
.ck-end{position:absolute;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 18px);max-width:420px;margin:0 auto;background:var(--card,#fffaf3);color:var(--ink,#2b2320);border-radius:22px;padding:16px 18px;display:grid;justify-items:center;gap:6px;text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.4)}.ck-end p{margin:0;font-weight:900;font-size:20px}.ck-end small{color:var(--muted,#7a6d62);font-size:14px;font-weight:700}.ck-end .mg-stars{font-size:40px;line-height:1.15}.ck-end .btn{width:100%;margin-top:6px;min-height:46px}
@media (orientation:landscape) and (max-height:520px){.ck-hint{bottom:calc(env(safe-area-inset-bottom) + 10px);font-size:14px}.ck-end{padding:10px 16px;gap:2px;bottom:calc(env(safe-area-inset-bottom) + 8px)}.ck-end .mg-stars{font-size:30px}.ck-top{padding-bottom:8px}}`;
    document.head.appendChild(s);
  }
  // شكل القطع في الطبق اللي في إيدك وفي الحلة: نفس اللي قطّعته
  const mini = {};
  function pieces(dish, q = 3, n = 16) {
    const L = PLAN[dish]; if (!L) return null; const g = new THREE.Group(), R = rng(dish.length * 13 + q), un = [.5, .5, .28, .08][q] ?? .2;
    const mt = (k, c) => mini[k] || (mini[k] = std(c, .5)), geo = (k, f) => mini[k] || (mini[k] = f());
    for (let i = 0; i < n; i++) {
      const D = L[i % L.length], v = D.v, last = D.s[D.s.length - 1], k = 1 + (R() - .5) * 2 * un; let m;
      const col = { potato: '#f1df9c', tomato: '#d23f28', onion: '#efeddc', garlic: '#f1e9cf', leaf: '#3f6f24' }[v];
      if (v === 'leaf') { m = new THREE.Mesh(geo('g_l', () => new THREE.BoxGeometry(.011, .002, .007)), mt('m_' + v, col)); }
      else if (last[0] === 'slice') m = new THREE.Mesh(geo('g_r' + v, () => new THREE.CylinderGeometry(VEG[v].R[1] * .8, VEG[v].R[1] * .8, last[1] * .7, 16)), mt('m_' + v, col));
      else if (last[0] === 'cross' && dish === 'fries') m = new THREE.Mesh(geo('g_f', () => new THREE.BoxGeometry(.012, .012, .075)), mt('m_' + v, col));
      else m = new THREE.Mesh(geo('g_c' + v, () => new THREE.BoxGeometry(last[1] * .9, last[1] * .8, last[0] === 'cross' ? last[1] * 1.7 : last[1] * .9)), mt('m_' + v, col));
      m.scale.set(k, k, 1 + (R() - .5) * un); const a = R() * 6.28, r = Math.sqrt(R()); m.userData.k = [Math.cos(a) * r, i / n, Math.sin(a) * r]; m.rotation.set(R() * 3, R() * 6, R() * 3); g.add(m);
    }
    return g;
  }
  return { start, update, pose, camera, pieces, has: d => !!PLAN[d], on: () => !!sess, owner: () => B && who, warm: () => { build(); return G; }, busyBy: L => L.find(o => o.char.mode === 'chop' && o.char.pose), _t: { get B() { return B; }, begin, op, strike, next, get G() { return G; }, settle, enc, Q, tick, get auto() { return auto; } } };
}
