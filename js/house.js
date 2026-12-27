// 🧹 البيت بيتوسخ ويتعطل بجد (نسخة 160): التراب بيبان على الأرض بالراحة، والمواعين بتتكوّم في الحوض، والزبالة بتتملي،
// وكل كام يوم حنفية بتنقّط أو التلاجة بتقف. المقشة والمساحة والشنطة في ركن المطبخ، والزبالة بتطلع بإيدك لصندوق الشارع،
// والحنفية بتتصلّح بالمفتاح، أو الأسطى حسن ييجي يشتغل قدامك. الحساب في sim.js والحالة في daily/house.
import * as THREE from 'three';
import { HOUSE, newHouse, stepHouse, didHouse, tidyOf, cairo, clamp, hash } from './sim.js?v=211';
import { initVisitor, inHand } from './visitor.js?v=211';

const wait = ms => new Promise(r => setTimeout(r, ms));
const FIXER = 'الأسطى حسن', CORNER = [3.36, .34], BIN = [4.12, .36], STREET = [-.75, 15.75];
const ROOMS = {
  liv: { n: 'الصالة', b: [-7.9, .1, 0, 5.9], t: 'broom', p: [[-5.6, 1.4], [-4.3, 4.4], [-1.2, 1.6], [-1.4, 4.6]] },
  kit: { n: 'المطبخ', b: [.12, .1, 7.9, 5.9], t: 'mop', p: [[5.4, 1.3], [1.5, 2.8], [6.2, 3.3], [4.4, 5]] },
  bed: { n: 'أوضة النوم', b: [-7.9, -5.9, -1.1, -.1], t: 'broom', p: [[-2.4, -3.9], [-6.3, -1.4], [-4.3, -1.5], [-2.9, -2.3]] },
  bath: { n: 'الحمام', b: [-.9, -5.9, 2.9, -.1], t: 'mop', p: [[.7, -4.3], [.7, -2.9], [1.9, -1.3], [.5, -1.3]] },
  baby: { n: 'أوضة النونة', b: [3.1, -5.9, 7.9, -.1], t: 'broom', p: [[5.4, -4], [4.4, -1.2], [6.5, -1.3], [5.6, -2.7]] },
};
const TOOL = { broom: 'المقشة', mop: 'المساحة', wrench: 'المفتاح', trash: 'كيس الزبالة' };
const MODE = { dlsweep: 'broom', dlmop: 'mop', dlfix: 'wrench', dlbrush: 'brush' };
const LYING = new Set(['sleep', 'lie', 'nap']), FREE = new Set(['idle', 'walk', 'hand']);
const roomAt = (x, z) => { for (const k in ROOMS) { const b = ROOMS[k].b; if (x > b[0] - .1 && x < b[2] + .1 && z > b[1] - .1 && z < b[3] + .1) return k; } return null; };

export function initHouse(ctx) {
  const { net, scene, world, toast, sfx, notes } = ctx;
  const now = () => net.now(), uid = () => net.uid || 'me', me = () => ctx.me(), st = () => ctx.state(), vf = (g, m, f) => g === 'f' ? f : m;
  let H = null, loaded = false, acc = 0, flow = 0, tk = 0, job = null, dripT = 0, built = false;
  const show = {};   // اللي بيبان على الأرض، بيقرب من الحقيقي بالراحة
  net.on('daily/house', v => { H = v; loaded = true; });
  const cur = () => H || newHouse(), fee = () => (ctx.eco().coins || 0) < HOUSE.fee ? 0 : HOUSE.fee;
  const tx = (k, v) => net.tx('daily/house', c => didHouse(c, k, v));

  /* ================= الشكل ================= */
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const cyl = (a, b, h, m, x = 0, y = 0, z = 0, n = 14, open = false) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n, 1, open), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const G3 = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };
  const WOOD = M('#b98a5b'), STEEL = M('#aab1b8', { metalness: .8, roughness: .3 }), RED = M('#b0332b'), STRAW = M('#d9b45c', { roughness: .95, side: THREE.DoubleSide }), BLACK = M('#1b1d20', { roughness: .32 }), BLUE = M('#2b6cb0'), GREY = M('#8f979f', { metalness: .35, roughness: .4 });
  const make = {
    broom: () => G3(cyl(.013, .013, 1.12, WOOD, 0, .8, 0, 8), (() => { const b = cyl(.05, .15, .26, STRAW, 0, .13, 0, 16); b.scale.z = .42; return b; })(), (() => { const b = cyl(.054, .06, .05, RED, 0, .265, 0, 12); b.scale.z = .6; return b; })()),
    mop: () => { const g = G3(cyl(.013, .013, 1.12, BLUE, 0, .8, 0, 8), box(.3, .05, .07, M('#d8dde2'), 0, .2, 0)); const c = M('#e9ecef', { roughness: 1 }); for (let i = 0; i < 9; i++) { const s = cyl(.012, .017, .19, c, -.13 + i * .0325, .09, Math.sin(i * 2.1) * .018, 6); s.rotation.z = (i - 4) * .05; g.add(s); } return g; },
    wrench: () => { const g = G3(box(.018, .17, .01, STEEL, 0, -.05, 0), box(.022, .07, .014, RED, 0, -.1, 0)); const r = new THREE.Mesh(new THREE.TorusGeometry(.024, .008, 6, 14, Math.PI * 1.5), STEEL); r.position.y = .055; r.rotation.z = -Math.PI / 4; r.castShadow = true; g.add(r); return g; },
    trash: () => { const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), BLACK), p = b.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 5 + y * 20) * .05; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); if (y > .1) { const u = 1 - (y - .1) / .07 * .75; p.setX(i, p.getX(i) * u); p.setZ(i, p.getZ(i) * u); p.setY(i, y + (y - .1) * .8); } } b.geometry.computeVertexNormals(); b.position.y = -.24; b.scale.y = 1.15; b.castShadow = true; return G3(b, cyl(.045, .02, .07, BLACK, 0, -.005, 0, 8)); },
    brush: () => G3(box(.03, .02, .15, WOOD, 0, 0, 0), box(.034, .03, .09, M('#3a3d42', { roughness: 1 }), 0, -.024, .05)),
  };
  const V = { corner: {}, sinkDrip: {}, dust: {} };
  function build() {
    if (built || !world.items.ksink || !ctx.grid()) return; built = true;
    const add = (g, x, z, ry, foot, def) => { const pre = world.keyPrefix; world.keyPrefix = 'dl_hs_' + def.id; g.traverse(o => { if (o.isMesh && o.parent !== g) { let q = o; while (q.parent && q.parent !== g) q = q.parent; if (q.userData.mv) o.userData.mv = 1; } }); world.add(g, x, z, ry, foot, def); world.keyPrefix = pre; };
    // ركن النضافة: ماسكة على الحيطة، مقشة ومساحة متعلقين، والشنطة تحتهم
    const c = new THREE.Group(); c.add(box(.62, .06, .03, WOOD, 0, 1.3, -.18), box(.03, .05, .06, STEEL, -.17, 1.3, -.14), box(.03, .05, .06, STEEL, .15, 1.3, -.14));
    for (const [k, x] of [['broom', -.17], ['mop', .15]]) { const o = make[k](); o.position.set(x, .02, -.115); o.userData.mv = 1; c.add(o); V.corner[k] = o; }
    const tb = G3(box(.3, .14, .16, RED, 0, .07, 0), box(.31, .02, .17, M('#7d221c'), 0, .145, 0), box(.13, .02, .02, STEEL, 0, .195, 0), box(.02, .05, .02, STEEL, -.06, .17, 0), box(.02, .05, .02, STEEL, .06, .17, 0), box(.05, .03, .01, STEEL, 0, .13, .084)); tb.position.set(-.02, 0, .1); c.add(tb);
    add(c, CORNER[0], CORNER[1], 0, [.62, .34], { id: 'cleanup', name: 'ركن النضافة 🧹', actions: [], spots: [{ az: .62 }] });
    // صندوق الزبالة: برميل معدن بكيس اسود طالع من فوق، والزبالة بتعلى جوه
    const b = new THREE.Group(); b.add(cyl(.165, .14, .5, GREY, 0, .25, 0, 24, true), cyl(.14, .14, .02, GREY, 0, .01, 0, 24), box(.09, .03, .08, BLACK, 0, .03, .165)); const rim = new THREE.Mesh(new THREE.TorusGeometry(.166, .016, 8, 28), BLACK); rim.rotation.x = Math.PI / 2; rim.position.y = .5; b.add(rim);
    const fill = new THREE.Group(); fill.userData.mv = 1; const TR = [['#f1ece0', .05], ['#c0563c', .045], ['#e2c25a', .05], ['#7fb58d', .042], ['#ffffff', .055], ['#9c6b43', .05], ['#d9dfe4', .048], ['#efe3c8', .052], ['#6fa3cc', .04]];
    fill.add(cyl(.152, .152, .02, BLACK, 0, 0, 0, 20)); TR.forEach(([q, s], i) => { const o = new THREE.Mesh(i % 3 ? new THREE.DodecahedronGeometry(s, 0) : new THREE.BoxGeometry(s * 1.5, s, s * 1.2), M(q, { roughness: .95, flatShading: true })); const a = i * 2.4, r = i ? .035 + (i % 4) * .024 : 0; o.position.set(Math.cos(a) * r, .035 + (i % 2) * .02, Math.sin(a) * r); o.rotation.set(i, i * 2, i * .7); o.castShadow = true; fill.add(o); });
    b.add(fill); V.fill = fill; const ex = make.trash(); ex.position.set(.27, .42, .06); ex.userData.mv = 1; ex.visible = false; b.add(ex); V.extra = ex;
    const pp = G3(...[[-.24, .08, .14, '#f4f0e6'], [-.2, .085, .27, '#c0563c'], [.12, .08, .3, '#ffffff']].map(([x, y, z, q], i) => { const o = new THREE.Mesh(new THREE.DodecahedronGeometry(.028, 0), M(q, { flatShading: true })); o.position.set(x, y, z); o.rotation.set(i, i, i); return o; })); pp.userData.mv = 1; pp.visible = false; b.add(pp); V.fall = pp;
    add(b, BIN[0], BIN[1], 0, [.36, .36], { id: 'kbin', name: 'صندوق الزبالة 🗑️', actions: [], spots: [{ az: .6 }] });
    // صندوق الشارع
    const s = new THREE.Group(), GN = M('#2f6b46', { roughness: .5 }); const body = cyl(.33, .27, .82, GN, 0, .5, 0, 4); body.rotation.y = Math.PI / 4; s.add(body, cyl(.07, .07, .05, BLACK, -.2, .08, -.2, 14), cyl(.07, .07, .05, BLACK, .2, .08, -.2, 14)); s.children[1].rotation.z = s.children[2].rotation.z = Math.PI / 2; const lid = new THREE.Group(); lid.userData.mv = 1; lid.position.set(0, .93, -.24); lid.add(box(.52, .045, .52, GN, 0, 0, .25), box(.2, .03, .04, BLACK, 0, .02, .5)); s.add(lid); V.lid = lid;
    add(s, STREET[0], STREET[1], Math.PI, [.55, .55], { id: 'streetbin', name: 'صندوق الشارع 🗑️', actions: [], spots: [{ az: .68 }] });
    // كومة المواعين جوه الحوض وعلى الرخامة
    const k = world.items.ksink.obj; V.plates = []; const pg = new THREE.CylinderGeometry(.115, .075, .018, 22), wm = M('#f6f7f5', { roughness: .25 }), dm = M('#e9dcc2', { roughness: .5 }), pl = new THREE.Group(); pl.userData.mv = 1;
    for (let i = 0; i < 10; i++) { const o = new THREE.Mesh(pg, i % 3 === 1 ? dm : wm), inS = i < 5; o.position.set(inS ? -.1 + Math.sin(i * 5) * .012 : .452, (inS ? .748 : .987) + (inS ? i : i - 5) * .021, inS ? .02 + Math.cos(i * 3) * .012 : 0); o.rotation.set(Math.sin(i * 7) * .06, i, Math.cos(i * 4) * .06); o.castShadow = o.receiveShadow = true; pl.add(o); V.plates.push(o); }
    const cup = cyl(.036, .03, .08, M('#c9584c', { roughness: .3 }), .1, .778, .06, 16), cup2 = cyl(.036, .03, .08, M('#7fb7d6', { roughness: .3 }), .13, .778, -.07, 16), pan = G3(cyl(.13, .115, .06, M('#3a3d42', { metalness: .5, roughness: .4 }), 0, 0, 0, 22), box(.2, .016, .024, BLACK, .22, .015, 0)); pan.position.set(.452, .944, 0); pan.rotation.y = -1.1; pl.add(cup, cup2, pan); V.dirty = pl; V.cups = [cup, cup2, pan]; k.add(pl);
    pl.traverse(o => { if (o.isMesh) { o.userData.mv = 1; o.userData.item = 'ksink'; world.pickables.push(o); } });
    // نقطة الحنفية والبركة تحتها
    const wt = M('#cfeaff', { transparent: true, opacity: .75, roughness: .04 }), pud = new THREE.MeshStandardMaterial({ color: '#8fb9cf', transparent: true, opacity: .34, roughness: .03, metalness: .25, depthWrite: false });
    const blob = () => { const g = new THREE.CircleGeometry(1, 40), p = g.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), r = .82 + Math.sin(a * 3) * .1 + Math.sin(a * 5 + 1) * .07; p.setXY(i, p.getX(i) * r, p.getY(i) * r); } const o = new THREE.Mesh(g, pud); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; o.visible = false; o.renderOrder = 2; world.root.add(o); return o; };
    for (const [id, sp, end, px, pz] of [['ksink', [0, 1.178, -.03], .745, 6.98, 1.95], ['bsink', [0, .965, -.1], .89, .75, -5.05]]) { const it = world.items[id]; if (!it) continue; const d = new THREE.Mesh(new THREE.SphereGeometry(.011, 10, 8), wt); d.scale.y = 1.35; d.visible = false; d.userData.mv = 1; it.obj.add(d); const pu = blob(); pu.position.set(px, .0665, pz); V.sinkDrip[id] = { d, sp, end, pu }; }
    V.frp = blob(); V.frp.position.set(6.82, .067, .7);
    // التراب: طبقة خفيفة على أرض كل أوضة وفتافيت وكور وبر
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const Q = 512; const x = cv.getContext('2d'); let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { const a = rn() * Q, d = rn() * Q, r = 40 + rn() * 110; for (const ox of [0, Q, -Q]) for (const oy of [0, Q, -Q]) { const g = x.createRadialGradient(a + ox, d + oy, 0, a + ox, d + oy, r); g.addColorStop(0, `rgba(196,184,166,${.06 + rn() * .11})`); g.addColorStop(1, 'rgba(196,184,166,0)'); x.fillStyle = g; x.fillRect(a + ox - r, d + oy - r, r * 2, r * 2); } }
    for (let i = 0; i < 3600; i++) { x.fillStyle = `rgba(${150 + rn() * 80 | 0},${138 + rn() * 74 | 0},${118 + rn() * 70 | 0},${.2 + rn() * .45})`; x.fillRect(rn() * Q, rn() * Q, .5 + rn() * 1.5, .5 + rn() * 1.5); }
    const t0 = new THREE.CanvasTexture(cv); t0.colorSpace = THREE.SRGBColorSpace; t0.wrapS = t0.wrapT = THREE.RepeatWrapping;
    const cg = new THREE.IcosahedronGeometry(.02, 0); cg.scale(1, .45, 1);
    for (const r in ROOMS) {
      const b = ROOMS[r].b, w = b[2] - b[0], d = b[3] - b[1], g = new THREE.PlaneGeometry(w, d), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 2.6, uv.getY(i) * d / 2.6);
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t0, color: { liv: '#ffffff', bed: '#ffffff', kit: '#8d7f6b', bath: '#8d8474', baby: '#a08f86' }[r], transparent: true, opacity: 0, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.rotation.x = -Math.PI / 2; m.position.set((b[0] + b[2]) / 2, .0645, (b[1] + b[3]) / 2); m.receiveShadow = true; m.visible = false; m.renderOrder = 1; world.root.add(m);
      // كل فتفوتة تابعة لأقرب نقطة كنس، والترتيب معكوس: أول مكان بيتكنس فتافيته بتختفي الأول
      const L = [], P = ROOMS[r].p; for (let i = 0; i < 260 && L.length < 34; i++) { const px = b[0] + .15 + rn() * (w - .3), pz = b[1] + .15 + rn() * (d - .3); if (!ctx.grid().freeAt(px, pz)) continue; let k = 0; P.forEach((q, j) => { if (Math.hypot(q[0] - px, q[1] - pz) < Math.hypot(P[k][0] - px, P[k][1] - pz)) k = j; }); L.push([px, pz, k]); }
      L.sort((a, q) => q[2] - a[2]); const im = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), L.length), O = new THREE.Object3D(), C = new THREE.Color();
      L.forEach((q, i) => { O.position.set(q[0], .07, q[1]); O.rotation.set(0, i * 2, 0); const s = .5 + rn() * 1.1; O.scale.set(s * (1 + rn()), s, s); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, C.set(['#8d8272', '#a39a8c', '#6f665a', '#c2b28f', '#ebe4d4'][i % 5])); });
      im.count = 0; im.receiveShadow = true; im.frustumCulled = false; im.visible = false; world.root.add(im); V.dust[r] = { m, im, n: L.length }; show[r] = -1;
    }
    // دبانتين فوق الزبالة لما تفيض
    V.fly = [0, 1, 2].map(() => { const f = new THREE.Mesh(new THREE.SphereGeometry(.007, 6, 5), BLACK); f.visible = false; world.root.add(f); return f; });
    V.puff = Array.from({ length: 10 }, () => { const o = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#b9ab95', transparent: true, opacity: 0, depthWrite: false })); o.visible = false; scene.add(o); return { o, t: 9, v: new THREE.Vector3() }; });
  }
  const V3 = () => new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), _f = V3(), _l = V3(), _p = V3(), _q = V3(), _d = V3(), _qt = new THREE.Quaternion();
  const frame = c => { _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); };
  const front = (c, o, fw, sd, y) => o.set(c.pos.x + _f.x * fw + _l.x * sd, y, c.pos.z + _f.z * fw + _l.z * sd);
  const pole = s => V3().copy(_l).multiplyScalar(s === 'L' ? 1 : -1).add(V3().set(0, -1, 0)).normalize();
  const props = new Map();
  function prop(c, k) { let P = props.get(c); if (!P) props.set(c, P = {}); let o = P[k]; if (!o) { o = P[k] = make[k](); scene.add(o); } o.visible = true; o.userData.on = 1; return o; }
  let mh = null;   // اللي في إيد دادة سعاد دلوقتي (maid.js)
  const holdOf = c => c === me() ? st().hold : (() => { for (const o of ctx.others().values()) if (o.char === c) return o.data && o.data.hold; return null; })();
  function puffs(at) { const p = V.puff && V.puff.find(q => q.t > 1.4); if (!p) return; p.t = 0; p.o.position.copy(at).add(_d.set((Math.random() - .5) * .25, .04, (Math.random() - .5) * .25)); p.v.set((Math.random() - .5) * .35, .12 + Math.random() * .16, (Math.random() - .5) * .35); }
  // المقشة أو المساحة بالإيدين والطرف رايح جاي على الأرض
  function sweepPose(c, k, t, dt) {
    const o = prop(c, k), sw = Math.sin(t * (k === 'broom' ? 4.4 : 2.8)), b = front(c, V3(), .56 + (k === 'mop' ? .06 + Math.cos(t * 2.8) * .06 : 0), sw * .27, .064), top = front(c, V3(), .13, .1, 1.08), d = V3().subVectors(top, b).normalize();
    o.position.copy(b); o.quaternion.setFromUnitVectors(UP, d); _qt.setFromAxisAngle(UP, c.yaw); o.quaternion.multiply(_qt);
    c.lean('Bip01_Spine1', _f, .2); c.lean('Bip01_Head', _f, .16); c.root.updateMatrixWorld(true);
    c.grab('R', V3().copy(b).addScaledVector(d, .8), V3().copy(_f).multiplyScalar(.5).addScaledVector(_l, .85), V3().copy(_f).multiplyScalar(.7).addScaledVector(UP, -.3).addScaledVector(_l, .3), pole('R'), .9);
    c.grab('L', V3().copy(b).addScaledVector(d, 1.06), V3().copy(_f).multiplyScalar(.5).addScaledVector(_l, -.85), V3().copy(_f).multiplyScalar(-.6).addScaledVector(UP, -.3).addScaledVector(_l, -.3), pole('L'), .9);
    if (k === 'broom' && Math.random() < dt * 5) puffs(b);
    if ((c._hsS = (c._hsS || 0) - dt) < 0) { c._hsS = k === 'broom' ? .72 : 1.1; sfx('wipe', { at: { x: c.pos.x, z: c.pos.z }, vol: k === 'broom' ? .45 : .3, rate: k === 'broom' ? 1.1 : .8 }); }
  }
  // المفتاح على الحنفية: الشمال ماسكة الرقبة واليمين بتلف
  function fixPose(c, t) {
    let it = null, bd = 1.5; for (const id of ['ksink', 'bsink']) { const q = world.items[id]; if (!q) continue; const d = Math.hypot(q.x - c.pos.x, q.z - c.pos.z); if (d < bd) { bd = d; it = q; } }
    const o = prop(c, 'wrench'); if (!it) return; const k = it.id === 'ksink', J = it.obj.localToWorld(V3().set(0, k ? 1.22 : 1.0, k ? -.05 : -.14)), a = Math.sin(t * 2.3) * .42 - .1;
    c.lean('Bip01_Spine1', _f, k ? .3 : .22); c.lean('Bip01_Head', _f, .1); c.root.updateMatrixWorld(true);
    const h = V3().copy(_l).multiplyScalar(-Math.cos(a)).addScaledVector(_f, -Math.sin(a) - .35).addScaledVector(UP, -.12).normalize(), g = V3().copy(J).addScaledVector(h, .15);
    c.grab('R', g, V3().copy(h).negate(), V3().copy(UP).negate(), pole('R'), .85);
    c.grab('L', V3().copy(J).addScaledVector(UP, k ? -.13 : -.1).addScaledVector(_l, .03).addScaledVector(_f, -.03), V3().copy(_f).addScaledVector(_l, -.5), V3().copy(_l).negate(), pole('L'), .75);
    if (c.palm('R', _p)) { const d = V3().subVectors(J, _p).normalize(); o.position.copy(J).addScaledVector(d, -.055); o.quaternion.setFromUnitVectors(UP, d); }
    if (Math.floor(t * 2.3 / Math.PI) !== c._hsC) { c._hsC = Math.floor(t * 2.3 / Math.PI); sfx(c._hsC % 3 ? 'latch' : 'squeak', { at: { x: c.pos.x, z: c.pos.z }, vol: .4, rate: 1.1 }); }
  }
  // قاعد قدام التلاجة وبينضف الشبكة اللي تحت بالفرشة
  function brushPose(c, t) {
    const F = world.items.fridge, o = prop(c, 'brush'); if (!F) return; const P = F.obj.localToWorld(V3().set(Math.sin(t * 5) * .16, .16, .36));
    c.lean('Bip01_Head', _f, .15); c.root.updateMatrixWorld(true); c.grab('R', V3().copy(P).addScaledVector(_f, -.05).addScaledVector(UP, .03), V3().copy(_f).addScaledVector(UP, -.35), V3().copy(UP).negate(), pole('R'), .7);
    if (c.palm('R', _p)) { o.position.copy(_p).addScaledVector(_f, .04).addScaledVector(UP, -.015); o.rotation.set(.25, c.yaw, 0, 'YXZ'); o.rotation.order = 'YXZ'; }
    if (Math.random() < .08) puffs(P); if (Math.floor(t * 1.6) !== c._hsC) { c._hsC = Math.floor(t * 1.6); sfx('wipe', { at: { x: c.pos.x, z: c.pos.z }, vol: .35, rate: 1.3 }); }
  }
  function drawChar(c, dt, h, mode) {
    const k = MODE[mode]; if (!k && !TOOL[h]) return; if (!c.model || !c.grab || !c.root.visible) return;
    frame(c); c.root.updateMatrixWorld(true); const t = c._hsT = c._hsM === mode ? (c._hsT || 0) + dt : 0; c._hsM = mode;
    if (k === 'broom' || k === 'mop') return sweepPose(c, k, t, dt); if (k === 'wrench') return fixPose(c, t); if (k === 'brush') return brushPose(c, t);
    if (LYING.has(c.mode) || (c.mode !== 'walk' && !FREE.has(c.mode) && c.mode !== 'take')) return;
    if (h === 'trash') { const o = prop(c, 'trash'); c.lean('Bip01_Spine1', V3().copy(_l), .06); c.root.updateMatrixWorld(true); c.grab('R', front(c, V3(), .1, -.34, c.g === 'f' ? .74 : .78), V3().copy(_f).multiplyScalar(.4).addScaledVector(UP, -.9), V3().copy(_l), pole('R'), .95); if (c.palm('R', _p)) { o.position.copy(_p).addScaledVector(UP, .0); o.rotation.set(Math.sin((c.t || 0) * 5) * (c.mode === 'walk' ? .12 : .02), c.yaw, 0); } return; }
    if (h === 'wrench') { inHand(c, prop(c, 'wrench'), 'R', -.02, 0, .85); return; }
    const o = prop(c, h); c.grab('R', front(c, V3(), .18, -.25, .98), V3().copy(_f).addScaledVector(UP, -.15), V3().copy(_l), V3().copy(_l).multiplyScalar(-.3).addScaledVector(_f, -1).normalize(), .85);
    if (c.palm('R', _p)) { o.position.set(_p.x, .1, _p.z); o.rotation.set(0, c.yaw + Math.PI / 2, 0); }
  }

  /* ================= الأسطى ================= */
  const KIT = () => { const g = G3(box(.3, .15, .15, M('#3b4048', { roughness: .4 }), 0, -.14, 0), box(.31, .02, .16, BLACK, 0, -.06, 0), box(.12, .018, .02, STEEL, 0, 0, 0), box(.016, .05, .016, STEEL, -.055, -.03, 0), box(.016, .05, .016, STEEL, .055, -.03, 0)); return g; };
  let KB = null;
  const W = initVisitor(ctx, {
    key: 'fixer', name: FIXER, g: 'm', look: { model: 'rb_m_4', outfit: 'fixer' }, tool: 'kit', modes: { dlfix: 'idle', talk: 'idle', frfix: 'take' },
    draw(ch, S, dt) {
      if (!KB) { KB = KIT(); scene.add(KB); } KB.visible = false; if (!S) return;
      if (S.kit) { KB.visible = true; KB.position.set(S.kit[0], .285, S.kit[1]); KB.rotation.set(0, ch.yaw, 0); } else if (S.tool === 'kit') inHand(ch, KB, 'R', .0, Math.PI / 2, .95);
      drawChar(ch, dt, null, S.act === 'dlfix' && ch.mode === 'idle' ? 'dlfix' : '');
      if (S.act === 'frfix' && ch.model) { frame(ch); ch.root.updateMatrixWorld(true); const t = ch.t || 0; ch.lean('Bip01_Spine1', _f, .22); ch.root.updateMatrixWorld(true); const o = prop(ch, 'wrench'); front(ch, _q, .5, -.08 + Math.sin(t * 2) * .03, 1.02); ch.grab('R', _q, V3().copy(_f), V3().copy(_l), pole('R'), .8); if (ch.palm('R', _p)) { o.position.copy(_p).addScaledVector(_f, .06); o.quaternion.setFromUnitVectors(UP, _f); } if (Math.random() < dt * 1.4) sfx('latch', { at: { x: ch.pos.x, z: ch.pos.z }, vol: .4 }); }
    },
  });
  const wanted = () => H && H.fx && H.fx.st === 'way';
  async function callFixer() {
    const h = cur(); if (!h.lk && !h.fr) return toast('كل حاجة شغالة الحمد لله 👌'); if (wanted()) return toast(`${FIXER} في السكة 🚶`); if (net.no && net.no()) return;
    const id = Math.random().toString(36).slice(2, 8), f = fee(), w = h.fr ? 'fridge' : h.lk.at;
    const r = await net.tx('daily/house', c => !c || (c.fx && c.fx.st === 'way') || !(c.lk || c.fr) ? undefined : { ...c, fx: { id, w, t: now(), st: 'way', fee: f, by: ctx.myName() } }); if (!r.committed) return;
    if (f) { const e = await net.tx('eco', c => c && (c.coins || 0) >= f ? { ...c, coins: c.coins - f } : undefined); if (e.committed) { ctx.payAnim(f); sfx('cash'); } else net.tx('daily/house/fx/fee', () => 0); }
    const m = me(); if (FREE.has(m.mode)) { m.typing = 1; setTimeout(() => (m.typing = 0), 2600); }
    toast(f ? `📞 ${FIXER} جاي في السكة` : `📞 ${FIXER} جاي، وقال الحساب المرة الجاية`, 3500);
  }
  const script = d => async v => {
    const fr = d.w === 'fridge', it = world.items[d.w]; await v.enter(); await v.say(fr ? 'سلام عليكم. فين التلاجة اللي مزعّلاكم؟' : 'سلام عليكم. سامع النقطة من على الباب!', 2300);
    const s = it.spots[0], S = { x: s.ax, z: s.az }; await v.go(S.x, S.z); const ry = v.face(it.x, it.z), b = v.char(), kit = [+(b.pos.x - Math.cos(ry) * .5 - Math.sin(ry) * .1).toFixed(2), +(b.pos.z + Math.sin(ry) * .5 - Math.cos(ry) * .1).toFixed(2)];
    await v.step({ act: 'talk', ry, tool: null, kit }); await v.wait(700);
    await v.step({ act: fr ? 'frfix' : 'dlfix', ry, tool: null, kit, say: fr ? 'الترموستات واقف، دقيقتين وتلج' : 'الجلدة دايبة، هغيّرها', sn: 'w' + d.id }); await v.wait(9000);
    const r = await net.tx('daily/house', c => c && c.fx && c.fx.id === d.id && c.fx.st === 'way' ? (() => { const o = { ...c, fx: { ...c.fx, st: 'done' } }; if (fr) delete o.fr; else delete o.lk; return o; })() : undefined);
    if (r.committed) { sfx(fr ? 'powerOn' : 'tapOff', { at: { x: it.x, z: it.z } }); toast(fr ? '🧊 التلاجة رجعت تبرّد' : '💧 الحنفية بطّلت تنقيط', 3000); }
    await v.step({ act: 'talk', ry, tool: 'kit', say: fr ? 'سيبوها تبرّد شوية وهي زي الفل. نضّفوا الشبكة اللي تحت كل فترة' : 'تمام كده. لو نقّطت تاني، شدّوها بالمفتاح بالراحة', sn: 'b' + d.id }); await v.wait(3000);
    await v.leave();
  };

  /* ================= الأفعال ================= */
  const A = (id, label, x = {}) => ({ id, label, dl: 'c', ...x });
  const hold = h => ctx.publish({ hold: h || null }), go = (x, z) => new Promise(r => ctx.walkTo(x, z, r));
  const busy = () => { const h = st().hold; return h && !TOOL[h]; };
  const spot = id => { const it = world.items[id], s = it.spots[0]; return go(s.ax, s.az).then(() => { me().face(it.x, it.z); return it; }); };
  const reach = async (it, tok, ms = 900) => { const m = me(); m.act('take'); ctx.publish({ act: 'take', obj: null, face: [it.x, it.z] }); await wait(ms); if (tok !== flow || m.mode !== 'take') return false; ctx.goIdle(); return true; };
  async function take(k, tok) {
    if (st().hold === k) return true; if (busy()) { toast('إيدك مشغولة، خلّص اللي معاك الأول ✋'); return false; }
    const it = await spot('cleanup'); if (tok !== flow || !await reach(it, tok)) return false; sfx(k === 'wrench' ? 'drawer' : 'latch', { at: it, vol: .5 }); hold(k); await wait(250); return tok === flow;
  }
  async function doing(mode, ms, face, tok) { const m = me(); if (face) m.face(face[0], face[1]); m.act(mode); ctx.publish({ act: mode, obj: null, ...(face ? { face } : {}) }); await wait(ms); return tok === flow && m.mode === mode; }
  const chore = (k, txt) => { const p = ctx.partnerHere(); ctx.reward({ xp: 8, ...(p ? { love: 1 } : {}) }, txt); ctx.did2 && ctx.did2(k); if (p) net.event(p.uid, { type: 'dl', k: 'chore', w: k, name: ctx.myName(), g: ctx.myG() }); };
  async function clean(r, tok) {
    const R = ROOMS[r], v0 = cur().r[r]; if (!await take(R.t, tok)) return; job = r;
    for (let i = 0; i < R.p.length; i++) {
      await go(R.p[i][0], R.p[i][1]); if (tok !== flow) return; const c = i + 1 < R.p.length ? R.p[i + 1] : [(R.b[0] + R.b[2]) / 2, (R.b[1] + R.b[3]) / 2];
      if (!await doing(R.t === 'mop' ? 'dlmop' : 'dlsweep', 3600, c, tok)) { if (tok === flow) job = null; return; }
      await tx(r, -(v0 / R.p.length + 1.5)); if (tok !== flow) return;
    }
    ctx.goIdle(); job = null; await tx('bin', .3); sfx('success', { vol: .5 }); chore('clean', `${R.n} بقت نضيفة ✨`);
  }
  async function trashOut(tok) {
    if (busy()) return toast('إيدك مشغولة، خلّص اللي معاك الأول ✋');
    if (st().hold !== 'trash') { if (st().hold) hold(null); const it = await spot('kbin'); if (tok !== flow || !await reach(it, tok, 1200)) return; sfx('cloth', { at: it, vol: .7 }); await tx('empty'); if (tok !== flow) return; hold('trash'); }
    const s = await spot('streetbin'); if (tok !== flow) return; V.lidW = performance.now() + 2200; if (!await reach(s, tok, 1300)) return; hold(null); sfx('stWood', { at: s, vol: .9, rate: .6 }); chore('trash', 'الزبالة طلعت 🗑️');
  }
  async function fixTap(id, tok) {
    if (!await take('wrench', tok)) return; const it = await spot(id); if (tok !== flow) return;
    if (!await doing('dlfix', 9000, [it.x, it.z], tok)) return; ctx.goIdle();
    const again = !!(cur().lk && cur().lk.tr), ok = again || Math.random() < .7;
    const r = await net.tx('daily/house', c => { if (!c || !c.lk || c.lk.at !== id) return undefined; const o = { ...c }; if (ok) delete o.lk; else o.lk = { ...c.lk, tr: 1, sv: +(c.lk.sv * .5).toFixed(3) }; return o; }); if (!r.committed) return;
    if (ok) { sfx('tapOff', { at: it }); chore('fix', 'الحنفية اتصلّحت بإيدك 🔧'); setTimeout(() => st().hold === 'wrench' && act({ id: 'c:back' }), 900); } else { ctx.bubble(me(), 'لسه بتنقّط! أشدّها كمان مرة'); sfx('drip', { at: it }); }
  }
  async function fixFridge(tok) {
    if (busy() || st().hold) return toast('فضّي إيدك الأول ✋'); const it = await spot('fridge'); if (tok !== flow) return;
    if (!await doing('dlbrush', 9000, [it.x, it.z], tok)) return; ctx.goIdle(); const ok = Math.random() < .55;
    const r = await net.tx('daily/house', c => { if (!c || !c.fr) return undefined; const o = { ...c }; if (ok) delete o.fr; else o.fr = { ...c.fr, tr: 1 }; return o; }); if (!r.committed) return;
    if (ok) { sfx('powerOn', { at: it, vol: .5 }); chore('fix', 'كانت مخنوقة تراب، ورجعت تبرّد 🧊'); } else ctx.bubble(me(), 'نضّفتها ولسه واقفة، دي عايزة الأسطى');
  }
  function act(a) {
    const id = a.id; if (id === 'c:x') return; if (id === 'c:call') return callFixer(); const tok = ++flow; job = null;
    if (id.startsWith('c:r:')) return clean(id.slice(4), tok);
    if (id === 'c:trash') return trashOut(tok); if (id.startsWith('c:tap:')) return fixTap(id.slice(6), tok); if (id === 'c:fr') return fixFridge(tok);
    if (id.startsWith('c:t:')) return take(id.slice(4), tok);
    if (id === 'c:back') return (async () => { const it = await spot('cleanup'); if (tok !== flow || !await reach(it, tok)) return; hold(null); sfx('latch', { at: it, vol: .5 }); })();
  }
  const dirtyRooms = () => Object.keys(ROOMS).filter(r => cur().r[r] > HOUSE.see).sort((a, b) => cur().r[b] - cur().r[a]);
  const word = v => v > HOUSE.dirty ? 'متبهدلة' : v > HOUSE.see ? 'فيها تراب' : 'نضيفة', verb = r => ROOMS[r].t === 'mop' ? 'امسح' : 'اكنس';
  const callL = () => `كلّم ${FIXER} ييجي 📞 (${fee() ? fee() + ' ج' : 'على الحساب'})`;
  function menu(item) {
    const h = cur(), hd = st().hold, id = item.id, D = dirtyRooms();
    if (id === 'cleanup') return [...(TOOL[hd] && hd !== 'trash' ? [A('c:back', `رجّع ${TOOL[hd]} مكانها`)] : []), ...(D.length ? D : Object.keys(ROOMS).sort((a, b) => h.r[b] - h.r[a]).slice(0, 1)).slice(0, 4).map(r => A('c:r:' + r, `${verb(r)} ${ROOMS[r].n} (${word(h.r[r])})`)), ...(h.lk ? [A('c:tap:' + h.lk.at, 'هات المفتاح وصلّح الحنفية 🔧')] : [])];
    if (id === 'kbin') return h.b >= 1 ? [A('c:trash', `طلّع الزبالة برّه 🗑️${h.b >= HOUSE.bin ? ' (فايضة)' : ''}`)] : [A('c:x', 'فاضي', { disabled: true })];
    if (id === 'streetbin') return hd === 'trash' ? [A('c:trash', 'ارمي الكيس 🗑️')] : [A('c:x', 'بيتفضى كل يوم الصبح', { disabled: true })];
    if (h.lk && id === h.lk.at) return [A('c:tap:' + id, h.lk.tr ? 'شدّ الحنفية كمان مرة 🔧' : 'صلّح الحنفية بالمفتاح 🔧'), ...(wanted() ? [] : [A('c:call', callL())])];
    if (h.fr && id === 'fridge') return [...(h.fr.tr ? [] : [A('c:fr', 'نضّف الشبكة اللي تحت يمكن ترجع 🧽')]), ...(wanted() ? [] : [A('c:call', callL())])];
    return [];
  }
  function onEvent(ev) {
    if (ev.type !== 'dl' || ev.k !== 'chore') return false; const g = ev.g;
    toast({ clean: `${ev.name} ${vf(g, 'نضّف', 'نضّفت')} البيت ✨`, trash: `${ev.name} ${vf(g, 'طلّع', 'طلّعت')} الزبالة`, fix: `${ev.name} ${vf(g, 'صلّح', 'صلّحت')} العطل 🔧` }[ev.w] || `${ev.name} ${vf(g, 'رتّب', 'رتّبت')} البيت`, 2600); ctx.gotCare && ctx.gotCare('chore', ev.name, g); return true;
  }
  // حاجات بتحصل في باقي اللعبة: طبق اتساب، مواعين اتغسلت، طبخة، الخدامة خلّصت
  function did(k) {
    if (k === 'plate') return tx('plate', 1); if (k === 'dishes' || k === 'dish1') return cur().p > 0 ? tx('wash', k === 'dishes' ? 12 : 3) : null; if (k === 'cook') { tx('bin', .8); return tx('kit', 1); } if (k === 'snack') return tx('bin', .3);
    if (k === 'm:sweep') return net.tx('daily/house', c => { let h = didHouse(c, 'liv', -100); h = didHouse(h, 'bed', -60); return didHouse(h, 'empty'); }); if (k === 'm:mop') return net.tx('daily/house', c => didHouse(didHouse(c, 'kit', -100), 'bath', -70)); if (k === 'm:dishes') return tx('wash', 12);
  }

  /* ================= كل شوية ================= */
  function tick(sec) {
    if (!loaded || !ctx.inGame()) return; const home = ctx.place() === 'home';
    if (home && W.isHost()) {
      acc += sec * 1000; const c = cairo(now());
      if (acc > 110e3 || !H || H.last !== c.day) { const ms = acc; acc = 0; const people = 1 + (ctx.partnerHere() ? 1 : 0), t = now(); net.tx('daily/house', q => stepHouse(q, { ms, day: c.day, people, t, rnd: hash('hs' + c.day + (q && q.n || 0)) })); }
      if (wanted() && !W.running()) { const d = H.fx; if (now() - d.t > 4 * 3600e3) net.tx('daily/house/fx', c => c && c.id === d.id && c.st === 'way' ? { ...c, st: 'done' } : undefined).then(r => r.committed && d.fee && net.tx('eco', c => c ? { ...c, coins: (c.coins || 0) + d.fee } : undefined)); else if (now() - d.t > 3500) W.run(script(d)); }
    }
    const h = cur(), D = dirtyRooms().filter(r => h.r[r] > HOUSE.dirty), hd = st().hold;
    notes.set('fixer', wanted() ? { ic: '🧰', t: W.present() ? `${FIXER} عندكم` : `${FIXER} في السكة`, more: 'هيصلّح ويمشي لوحده.', pri: 40 } : null);
    notes.set('leak', h.lk && !wanted() ? { ic: '💧', t: h.lk.at === 'ksink' ? 'حنفية المطبخ بتنقّط' : 'حنفية الحمام بتنقّط', more: 'العداد بيلف لوحده. صلّحها بالمفتاح من ركن النضافة، أو هات الأسطى.', btns: [[callL(), callFixer]], pri: 35 } : null);
    notes.set('fridge', h.fr && !wanted() ? { ic: '🧊', t: 'التلاجة مش بتبرّد', more: h.fr.tr ? 'محتاجة الأسطى حسن.' : 'نضّف الشبكة اللي تحت، ولو مرجعتش هات الأسطى.', btns: [[callL(), callFixer]], pri: 36 } : null);
    notes.set('dirt', home && (D.length || h.b >= HOUSE.bin + 1 || h.p >= 8) ? { ic: '🧹', t: D.length > 1 ? 'البيت محتاج ترتيب' : D.length ? `${ROOMS[D[0]].n} ${word(h.r[D[0]])}` : h.p >= 8 ? 'المواعين اتكوّمت' : 'الزبالة فايضة', more: [D.length && `${D.map(r => ROOMS[r].n).join(' و')}: من ركن النضافة في المطبخ`, h.b >= HOUSE.bin && 'طلّعوا الزبالة برّه', h.p >= 6 && 'اغسلوا المواعين'].filter(Boolean).join('. ') + '.', pri: 12 } : null);
    drawBar();
  }
  const bar = document.createElement('div'); bar.className = 'holdbar hide'; bar.id = 'hsbar'; document.body.appendChild(bar); let sig = '';
  bar.addEventListener('click', e => { const b = e.target.closest('button[data-h]'); if (b) { sfx('click'); act({ id: b.dataset.h }); } });
  function drawBar() {
    const h = st().hold, m = me(), on = ctx.place() === 'home' && ctx.inGame() && !!TOOL[h] && !MODE[m.mode], r = on ? roomAt(m.pos.x, m.pos.z) : null, s = [on, h, r, cur().lk && cur().lk.at, job].join('|'); if (s === sig) return; sig = s; bar.classList.toggle('hide', !on || !!job); if (!on) return;
    const B = h === 'trash' ? [['c:trash', '🗑️ ارميها برّه']] : [...(h !== 'wrench' && r && ROOMS[r].t === h ? [['c:r:' + r, `${verb(r)} هنا`]] : []), ...(h === 'wrench' && cur().lk ? [['c:tap:' + cur().lk.at, '🔧 صلّح الحنفية']] : []), ['c:back', 'رجّعها مكانها']];
    bar.innerHTML = `<b>${TOOL[h]}</b><div>${B.map(([k, l]) => `<button data-h="${k}">${l}</button>`).join('')}</div>`;
  }
  function look(dt, t) {
    const h = cur(), home = ctx.place() === 'home';
    for (const r in V.dust) { const D = V.dust[r], v = h.r[r]; if (show[r] < 0) show[r] = v; else show[r] += clamp(v - show[r], -dt * 14, dt * 14); const q = show[r], k = clamp((q - 14) / 76, 0, 1); D.m.visible = home && k > .01; if (D.m.visible) D.m.material.opacity = Math.pow(k, .8) * .95; const n = q < 22 ? 0 : Math.round(clamp((q - 22) / 66, 0, 1) * D.n); if (D.im.count !== n) D.im.count = n; D.im.visible = home && n > 0; }
<<<<<<< /tmp/tmp.5uNn8KRY33/me
    V.plates.forEach((o, i) => (o.visible = i < h.p)); V.cups.forEach((o, i) => (o.visible = h.p > [1, 4, 5][i])); const b = h.b; V.fill.position.y = .1 + Math.min(1, b / HOUSE.bin) * .39; V.fill.visible = b > .2; V.extra.visible = b >= 6; V.fall.visible = b >= HOUSE.bin + .5;
    for (const k in V.corner) V.corner[k].visible = ![...ctx.allChars()].some(c => holdOf(c) === k);
=======
    V.plates.forEach((o, i) => (o.visible = i < h.p)); V.cups.forEach((o, i) => (o.visible = h.p > [1, 4, 6][i])); const b = h.b; V.fill.position.y = .1 + Math.min(1, b / HOUSE.bin) * .39; V.fill.visible = b > .2; V.extra.visible = b >= 6; V.fall.visible = b >= HOUSE.bin + .5;
    for (const k in V.corner) V.corner[k].visible = mh !== k && ![...ctx.allChars()].some(c => holdOf(c) === k);
>>>>>>> /tmp/tmp.5uNn8KRY33/th
    const lw = performance.now() < (V.lidW || 0) || [...ctx.others().values()].some(o => o.data && o.data.hold === 'trash' && Math.hypot(o.char.pos.x - STREET[0], o.char.pos.z - STREET[1]) < 1.1); V.lid.rotation.x += ((lw ? -1.5 : 0) - V.lid.rotation.x) * Math.min(1, dt * 6);
    V.fly.forEach((f, i) => { f.visible = home && b >= HOUSE.bin + .5; if (f.visible) { const a = t * (2.6 + i * .7) + i * 2; f.position.set(BIN[0] + Math.cos(a) * (.16 + Math.sin(t * 3.1 + i) * .06), .72 + Math.sin(a * 1.7 + i) * .1, BIN[1] + .08 + Math.sin(a) * .15); } });
    for (const id in V.sinkDrip) {
      const D = V.sinkDrip[id], on = !!(h.lk && h.lk.at === id); D.d.visible = false; const s = on ? .35 + (h.lk.sv || 0) * .75 : 0; D.k = (D.k ?? s) + (s - (D.k ?? s)) * Math.min(1, dt * .5); D.pu.visible = home && D.k > .06; if (D.pu.visible) D.pu.scale.set(D.k * .75, D.k * .5, 1); if (!on) continue;
      const P = 1.5 - (h.lk.sv || 0) * .8, u = (D.t = ((D.t || 0) + dt)) % P; if (D.t > P) { D.t = u; D.s = 0; } D.d.visible = u < P; const g = u < P - .24 ? 0 : (u - P + .24) / .24, y = D.sp[1] - g * g * (D.sp[1] - D.end); D.d.position.set(D.sp[0], y, D.sp[2]); const gr = clamp(u / (P - .24), .15, 1); D.d.scale.set(gr, gr * 1.35, gr); if (g > .92 && !D.s) { D.s = 1; const it = world.items[id]; home && sfx('drip', { at: { x: it.x, z: it.z }, vol: .5, far: 7, near: 1 }); }
    }
    V.fk = (V.fk || 0) + ((h.fr ? .6 : 0) - (V.fk || 0)) * Math.min(1, dt * .4); V.frp.visible = home && V.fk > .05; V.frp.scale.set(V.fk * .55, V.fk * .8, 1);
    for (const p of V.puff) { if (p.t > 1.4) { p.o.visible = false; continue; } p.t += dt; p.o.visible = true; p.o.position.addScaledVector(p.v, dt); p.v.multiplyScalar(1 - dt * 1.5); p.o.material.opacity = .3 * (1 - p.t / 1.4); p.o.scale.setScalar(.6 + p.t * 1.5); }
  }
  function update(dt, t) {
    build(); if ((tk += dt) > 1.5) { const s = tk; tk = 0; tick(s); } if (!built || !loaded) return; look(dt, t);
    for (const c of ctx.allChars()) if (c.root.visible) drawChar(c, dt, holdOf(c), c.mode);
    W.update(dt, t);
    for (const [c, P] of props) for (const k in P) { const o = P[k]; if (!o.userData.on || !c.root.visible) o.visible = false; o.userData.on = 0; }
  }
  return {
<<<<<<< /tmp/tmp.5uNn8KRY33/me
    menu, act, onEvent, update, did, sinkShow: on => { if (V.dirty) V.dirty.visible = on; }, walkers: () => W.walkers(), ownProp: t => !!TOOL[t], leak: () => H && H.lk ? 1 + (H.lk.sv || 0) : 0, tidy: () => tidyOf(H), state: cur,
=======
    maid: { hold: k => { mh = k; }, draw: (c, dt, h, mode) => built && drawChar(c, dt, h, mode), prop: (c, k) => { if (!built) return null; frame(c); return prop(c, k); }, lid: () => { V.lidW = performance.now() + 2600; }, ROOMS, built: () => built },
    menu, act, onEvent, update, did, walkers: () => W.walkers(), ownProp: t => !!TOOL[t], leak: () => H && H.lk ? 1 + (H.lk.sv || 0) : 0, tidy: () => tidyOf(H), state: cur,
>>>>>>> /tmp/tmp.5uNn8KRY33/th
    block: (it, a) => { if (H && H.fr && it && it.id === 'fridge' && (a.id === 'eat' || a.id === 'drink')) { toast('التلاجة مش بتبرّد، الحاجة سخنت 🧊', 2600); return true; } return false; }, fridgeOff: () => !!(H && H.fr),
    fixer: W, _t: { set: o => { H = { ...cur(), ...o }; for (const k in o) if (o[k] === null) delete H[k]; net.set('daily/house', H); }, get: cur, callFixer, ROOMS, clean: r => clean(r, ++flow), tick, show, V },
  };
}
