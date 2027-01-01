// 🎥 كاميرا من ورا الكتف (نسخة 230، طلب محمد: «عاوز زاوية الكاميرا تتظبط تلقائي أصل بتتعبني»).
// ماشية ورا اللاعب وبتلف ورا ضهره لوحدها وهو ماشي، والصباع اليمين يلفها، وصباعين يقرّبوا ويبعّدوا.
// بتحسب كل لقطة مكانها من الأول (مفيش تراكم)، وبتقرّب قبل ما حيطة أو دولاب ييجوا بينها وبين اللاعب، فمبتعدّيش من حيطة.
// الكاميرا اللي من فوق وكل كاميرات اللقطات القريبة زي ما هي: main.js بيشغّل دي بس لما محدش تاني ماسك الكاميرا.
import * as THREE from 'three';
import { makeBoxes } from './cambox.js?v=260';

const PI = Math.PI, H = 2.6, DH = 2.04, R = .2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = (r, dt) => 1 - Math.exp(-r * dt);
const smooth = k => k * k * (3 - 2 * k);
const LIE = new Set(['sleep', 'lie', 'nap']), SIT = new Set(['sit', 'watch', 'dine', 'toilet', 'guitar', 'swing', 'soak']), PAIR = new Set(['hug', 'slow', 'hand', 'dance', 'give', 'feedp', 'comfort', 'sit', 'watch']);
export const FARS = [[.72, 'قريبة'], [1, 'عادية'], [1.3, 'بعيدة']];
export const SPEEDS = [['calm', 'هادية', .6], ['mid', 'عادية', 1], ['fast', 'سريعة', 1.55]];
// حاجات مفتوحة بتبص من خلالها، أو بتقف جواها: مش بتزقّ الكاميرا
const OPEN = new Set(['clothes', 'swing', 'shower', 'picnic', 'crib', 'tub', 'bed', 'tent', 'arch', 'hammock']);

/* ================= العوايق: الحيطان وفوق الأبواب والضلف والعفش العالي ================= */
// كل عايق صندوق ممكن يبقى ملفوف: {x, z, a, b نص الطول والعرض، c, s اتجاهه، y0, y1}
// list: صناديق خروجة (cambox.js)، بناخد القريب من اللاعب بس كل ما يتحرك متر
function solids(world, doors, list) {
  let st = []; const src = [], hub = { x: 1e9, z: 0, n: 0 }; let mv = [], sig = '', t = 0; const B = new THREE.Box3(), seen = new WeakMap(), v = new THREE.Vector3();
  const box = (x, z, a, b, ry, y0, y1, o) => ({ x, z, a, b, c: Math.cos(ry), s: Math.sin(ry), y0, y1, ...o });
  const leaves = [];
  if (!list) {
  for (const w of world.walls) { const P = (w.full || w.mesh.geometry).parameters, p = w.mesh.position; st.push(box(p.x, p.z, P.width / 2, P.depth / 2, 0, 0, H, { wall: 1 })); }
  for (const id of ['bed', 'bath', 'baby', 'front']) { const d = doors.door(id); if (!d) continue; st.push(box(d.cx, d.z, d.w / 2, .09, 0, DH, H, { wall: 1 })); leaves.push([d, box(0, 0, d.w / 2 - .03, .035, 0, 0, DH, { leaf: 1 })]); }
  // دواليب المطبخ اللي فوق
  st.push(box(7.76, 3.6, .17, 2.3, 0, 1.55, 2.25, {})); }
  function scan() {
    let k = 0; const L = [];
    for (const key in world.movables) {
      const e = world.movables[key]; if (!e.obj.visible || OPEN.has(e.it && e.it.id)) continue;
      let h = seen.get(e.obj); if (!h || h.n !== e.obj.children.length) { B.setFromObject(e.obj); h = { n: e.obj.children.length, y: B.max.y }; seen.set(e.obj, h); }
      if (h.y < 1.4 || h.y > 2.9 || Math.max(e.foot[0], e.foot[1]) < .5) continue;   // الشجر والعواميد رفيعة: مش مستاهلة الكاميرا تنط عشانها
      L.push(box(e.x, e.z, e.foot[0] / 2, e.foot[1] / 2, e.ry, 0, h.y, { low: h.y < 1.8 })); k++;
    }
    mv = L; return k;
  }
  function around(x, z) {
    if (src.length === list.length && Math.hypot(x - hub.x, z - hub.z) < 1) return; while (src.length < list.length) { const q = list[src.length]; src.push(box(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7])); }
    hub.x = x; hub.z = z; st = src.filter(b => Math.abs(b.x - x) < b.a + 7 && Math.abs(b.z - z) < b.b + 7);
  }
  function tick(dt, x, z) {
    if (list) { around(x, z); return; }
    if (!list && (t -= dt) <= 0) { t = 1.5; scan(); }
    for (const [d, b] of leaves) { d.pivot.updateWorldMatrix(true, false); v.set(d.w / 2 - .03, 0, 0).applyMatrix4(d.pivot.matrixWorld); b.x = v.x; b.z = v.z; const e = d.pivot.matrixWorld.elements; b.c = e[0]; b.s = -e[2]; }
  }
  // أول خبطة على الخط من A في اتجاه D (طوله 1): المسافة، أو max لو السكة فاضية
  function cast(A, D, max, r = R, lv = false) {
    let best = max;
    const one = b => {
      if (b.on && !b.on()) return;   // باب بيتقفل ويتفتح
      const dx = A.x - b.x, dz = A.z - b.z, px = dx * b.c - dz * b.s, pz = dx * b.s + dz * b.c, vx = D.x * b.c - D.z * b.s, vz = D.x * b.s + D.z * b.c;
      // اللاعب نفسه لازق في الحاجة: بنصغّر الهامش عشان الكاميرا متتحبسش عنده
      const gx = Math.max(0, Math.abs(px) - b.a), gz = Math.max(0, Math.abs(pz) - b.b), gy = Math.max(0, b.y0 - A.y, A.y - b.y1), g = Math.max(gx, gz, gy); if (!g) return; const q = Math.min(r, g * .85);   // أكبر فرق في محور واحد: كده النقطة نفسها عمرها ما تبقى جوه الهامش وتقفل على اللاعب فجأة
     
      let t0 = 0, t1 = best; const X = b.a + q, Z = b.b + q, y0 = b.y0 - (b.y0 > 1 ? Math.min(.05, q) : q), y1 = b.y1 + q * .5;
      for (const [p, d, lo, hi] of [[px, vx, -X, X], [pz, vz, -Z, Z], [A.y, D.y, y0, y1]]) {
        if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return; continue; }
        let a = (lo - p) / d, c = (hi - p) / d; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return;
      }
      if (t0 < best) best = t0;
    };
    st.forEach(one); for (const b of mv) if (lv || !b.low) one(b); if (lv)   // الواطي (التلفزيون، الأرفف) الكاميرا بتبص من فوقه، فبيقرّبها بالراحة بس
      for (const l of leaves) if (l[0].a < .5) one(l[1]); return best;
  }
  // ضلفة باب بين الكاميرا واللاعب: بتشفّ لحد ما تعدّي
  const glass = new WeakMap(), see = m => { let g = glass.get(m); if (!g) { g = m.clone(); g.onBeforeCompile = m.onBeforeCompile; g.transparent = true; g.opacity = .16; g.depthWrite = false; glass.set(m, g); } return g; };
  function fade(A, C) {
    for (const l of leaves) {
      const d = l[0], b = l[1], ax = A.x - b.x, az = A.z - b.z, cx = C.x - b.x, cz = C.z - b.z, pa = ax * b.s + az * b.c, pc = cx * b.s + cz * b.c, q = pa / (pa - pc || 1e-6), u = (ax + (cx - ax) * q) * b.c - (az + (cz - az) * q) * b.s;
      const near = Math.abs(pc) < .3 && Math.abs(cx * b.c - cz * b.s) < b.a + .25, on = near || (q > 0 && q < 1 && Math.abs(u) < b.a + .22); if (on === !!l.on) continue; l.on = on;
      d.pivot.traverse(o => { if (!o.isMesh) return; if (on) { if (!o.userData.sol) { o.userData.sol = o.material; o.material = see(o.material); } } else if (o.userData.sol) { o.material = o.userData.sol; delete o.userData.sol; } });
    }
  }
  function solid() { for (const l of leaves) if (l.on) { l.on = false; l[0].pivot.traverse(o => { if (o.isMesh && o.userData.sol) { o.material = o.userData.sol; delete o.userData.sol; } }); } }
  return { tick, cast, fade, solid, get all() { return [...st, ...mv, ...leaves.map(l => l[1])]; } };
}

/* ================= السقف: بيبان بس والكاميرا تحته ================= */
function makeRoof(world, scene) {
  const G = new THREE.Group(), std = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, ...o });
  const white = std('#fbf8f2', { emissive: '#fff8ec', emissiveIntensity: .16 }), ext = std('#efe3cf'), top = std('#b9b0a2');
  const add = (w, h, d, m, x, y, z, cast) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = !!cast; o.receiveShadow = true; o.raycast = () => { }; G.add(o); return o; };
  add(16.1, .06, 12.1, white, 0, H + .021, 0, true); add(16.3, .12, 12.3, top, 0, H + .08, 0);
  for (const [w, d, x, z] of [[16.5, .18, 0, 6.1], [16.5, .18, 0, -6.1], [.18, 12.4, 8.16, 0], [.18, 12.4, -8.16, 0]]) { add(w, .62, d, ext, x, H + .015, z); add(w + .06, .05, d + .06, top, x, H + .635, z); }
  // كرنيش بين الحيطة والسقف في كل أوضة
  const cor = [], room = (x0, z0, x1, z1) => cor.push([x1 - x0, .06, (x0 + x1) / 2, z0 + .105], [x1 - x0, .06, (x0 + x1) / 2, z1 - .105], [.06, z1 - z0, x0 + .105, (z0 + z1) / 2], [.06, z1 - z0, x1 - .105, (z0 + z1) / 2]);
  room(-8, -6, -1, 0); room(-1, -6, 3, 0); room(3, -6, 8, 0); room(-8, 0, 8, 6);
  for (const [w, d, x, z] of cor) add(w, .07, d, white, x, H - .055, z);
  G.visible = false; world.root.add(G); return { G, white };
}

/* ================= الكاميرا ================= */
// ctx: scene, camera, canvas, world, store, me, others(), place, joy, doors, viewH, partner, carry, busy, speedK
export function initCam3(ctx) {
  const { camera, canvas, world, store } = ctx, S0 = solids(world, ctx.doors()), roof = makeRoof(world, ctx.scene);
  // كل مكان له عوايقه وسقفه: البيت محسوب هنا، والخروجات بتقول عن نفسها في d.tp (نسخة 231)
  const home = { S: S0, room: (x, z) => Math.abs(x) < 8.1 && Math.abs(z) < 6.1, ceil: () => H }, zones = { home }, OUTZ = { S: solids(world, null, []), room: () => false, ceil: () => 99 };
  let Z = home, S = S0;
  function zone() { const p = ctx.place(); let q = zones[p]; if (!q) { const d = ctx.dest(p); if (!d || !d.grid) return OUTZ; const B = makeBoxes(d.group, d.grid, d.camSkip || [], d.camLow || 0, d.camHoles || []); B.boxes.push(...(d.camAdd || [])); let cx = 1e9, cz = 0, h = 99; const ceil = (x, z) => { if (Math.hypot(x - cx, z - cz) > .3) { cx = x; cz = z; h = B.ceil(x, z); } return h; }; q = zones[p] = { S: solids(world, null, B.boxes), B, room: (x, z) => B.done && ceil(x, z) < 90, ceil }; } return q; }
  let pref = store.get('cam', 'back') === 'top' ? 'top' : 'back', spd = SPEEDS.find(s => s[0] === store.get('camSpd', 'mid')) || SPEEDS[1], zoom = clamp(+store.get('camZoom', 1) || 1, .62, 1.5);
  let yaw = 0, pitch = .2, av = 0, D = 2.7, side = 0, lift = 0, wide_ = 0, py = 1.42, driving = false, held = 0, pose = '', aim = null, lost = 1, hidMe = false, squeeze = 0;
  const P = new THREE.Vector3(), base = new THREE.Vector3(), prev = new THREE.Vector3(), vel = new THREE.Vector3(), dir = new THREE.Vector3(), rt = new THREE.Vector3(), piv = new THREE.Vector3(), t = new THREE.Vector3(), hid = new Set();
  const land = () => innerWidth > ctx.viewH(), fov = () => land() ? 47 : 60;

  /* ---- الصباع ---- */
  const pts = new Map(); let pinch = 0, drag = 0;
  const eyeOn = () => ctx.eye ? ctx.eye() : null, live = () => driving && (!ctx.busy() || !!E1);
  canvas.addEventListener('pointerdown', e => { if (!live()) return; pts.set(e.pointerId, [e.clientX, e.clientY]); drag = 0; try { canvas.setPointerCapture(e.pointerId); } catch { } });
  canvas.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (!live()) return;
    if (pts.size === 1) {
      drag += Math.hypot(dx, dy); if (drag < 7) return;   // دوسة على حاجة مش لفة
      const k = 3.3 / Math.min(innerWidth, 520) * spd[2] ** .7; yaw = wrap(yaw - dx * k); pitch = clamp(pitch + dy * k * .7, E1 ? -1.1 : -.5, 1.12); held = 2.4; av = 0; aim = null;
    } else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch > 20 && d > 20) { zoom = clamp(zoom * pinch / d, .62, 1.5); store.set('camZoom', +zoom.toFixed(2)); held = 1; } pinch = d; }
  });
  const end = e => { pts.delete(e.pointerId); pinch = 0; };
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(k, end);
  canvas.addEventListener('wheel', e => { if (!live()) return; e.preventDefault(); zoom = clamp(zoom * Math.exp(e.deltaY * .001), .62, 1.5); store.set('camZoom', +zoom.toFixed(2)); }, { passive: false });

  /* ---- الزاوية المناسبة لكل وضع ---- */
  const heading = a => t.set(Math.sin(a), 0, Math.cos(a));
  // قد إيه فاضي ورا الاتجاه a (الكاميرا بتبص ناحية a)
  const free = (a, p, d, lv) => { const c = Math.cos(p); return S.cast(piv, dir.set(-Math.sin(a) * c, Math.sin(p), -Math.cos(a) * c), d, R, lv); };
  function pick(want, p, d) {   // want: الزوايا المفضلة بالترتيب
    let best = want[0], bs = -9; const L = want.map((a, i) => [a, -i * .12]); for (let i = 0; i < 16; i++) L.push([want[0] + i / 16 * PI * 2, -.75 - .1 * Math.abs(wrap(i / 16 * PI * 2))]);
    for (const [a, w] of L) { const s = free(a, p, d) / d * 2 + w - Math.abs(wrap(a - yaw)) * .05; if (s > bs) { bs = s; best = a; } } return wrap(best);
  }
  // الوضع الجديد: الكاميرا بتختار أحسن زاوية ليه مرة واحدة، وبعدها الصباع حر
  function frame(me, mate) {
    const m = me.mode, y = me.yaw; if (mate && !SIT.has(m) && (m === 'hand' || m === 'dance')) return { p: .2, d: 3, y: [y, y + .5, y - .5] }; if (mate && !SIT.has(m)) { const a = Math.atan2(mate.pos.x - me.pos.x, mate.pos.z - me.pos.z), l = wrap(a + PI / 2), r = wrap(a - PI / 2), n = Math.abs(wrap(l - yaw)) < Math.abs(wrap(r - yaw)); return { p: .17, d: 2.5, y: n ? [l, r] : [r, l] }; }
    if (LIE.has(m)) return { p: .62, d: 3, y: [y + PI * .75, y - PI * .75, y + PI / 2, y - PI / 2, y] };
    if (m === 'sit' || m === 'watch') return { p: .24, d: mate ? 3.2 : 3, y: [y, y + .45, y - .45, y + 2.4, y - 2.4] };
    if (m === 'swing') return { p: .16, d: 3.2, y: [y + 2.3, y - 2.3, y] };
    if (SIT.has(m)) return { p: .3, d: 2.3, y: [y + 2.2, y - 2.2, y + .7, y - .7] };
    return { p: .3, d: 2.1, y: [y + .75, y - .75, y + 1.5, y - 1.5, y] };   // شغل بالإيد: من فوق الكتف بالجنب عشان الإيدين تبان
  }

  function snap() { lost = 1; }
  function wants() { return pref === 'back' || !!(ctx.back && ctx.back()); }
  function release() { if (!driving) return; driving = false; pts.clear(); eyeOff(); show(); S.solid(); camera.fov = innerWidth < ctx.viewH() ? 50 : 38; camera.updateProjectionMatrix(); }
  function show() { for (const c of hid) if (c.model && !c.model._off) c.model.visible = true; hid.clear(); }

  /* ---- 👁️ عينيه هو (الاستغماية، نسخة 258): اللي بيدوّر بيشوف اللي راسه شايفاه بس، واللي مستخبي جوه حاجة بيبص من جواها ---- */
  let E1 = null, near0 = 0, bob = 0, heads = [], hm = null, bodyOff = false, back = 0; const ep = new THREE.Vector3();
  // لما يبص لتحت: العين بتطلع لقدام صدره والجسم بيرجع سنة، عشان يشوف جسمه كامل مش من جوه الهدوم (زي ليلة الرعب، نسخة 257)
  const setBack = b => { if (b === back) return; back = b; const me = ctx.me(); if (me && me.model) me.model.position.z = (me.model.userData._z0 ?? (me.model.userData._z0 = me.model.position.z)) - b / (me.root.scale.z || 1); };
  const showHead = on => heads.forEach(([, , m]) => { m.colorWrite = m.depthWrite = on; });
  function ownHead(me) { if (!me.model || hm === me.model) return; dropHead(); hm = me.model; hm.traverse(o => { if (o.isMesh && o.material && /_(head|opacity)$/.test(o.material.name || '')) { const m0 = o.material, m = m0.clone(); m.onBeforeCompile = m0.onBeforeCompile; m.customProgramCacheKey = m0.customProgramCacheKey; o.material = m; heads.push([o, m0, m]); } }); showHead(false); }
  function dropHead() { heads.forEach(([o, m0, m]) => { if (o.material === m) o.material = m0; m.dispose(); }); heads = []; hm = null; }
  function eyeOff() { if (!E1) return; E1 = null; setBack(0); dropHead(); const me = ctx.me(); if (bodyOff && me && me.model && !me.model._off) me.model.visible = true; bodyOff = false; camera.near = near0; camera.updateProjectionMatrix(); lost = 1; }
  function eyeCam(dt, me, e) {
    const root = me.root.position, was = E1; E1 = e; if (!was) { near0 = camera.near; camera.near = .05; show(); S.solid(); aim = null; ep.copy(camera.position); if (e.turn === null) yaw = me.yaw; pitch = .13; bob = 0; } ownHead(me);
    if (e.turn !== null) { const d = wrap(e.turn - yaw); if (!was || Math.abs(d) < .03) { yaw = wrap(e.turn); e.turn = null; } else if (pts.size) e.turn = null; else yaw = wrap(yaw + d * ease(9, dt)); }
    if (e.pitch !== null) { pitch += (e.pitch - pitch) * ease(9, dt); if (Math.abs(e.pitch - pitch) < .02 || pts.size) e.pitch = null; }
    if (e.at) { const d = wrap(yaw - e.yaw); if (Math.abs(d) > e.cl && e.turn === null) yaw = wrap(e.yaw + clamp(d, -e.cl, e.cl)); pitch = clamp(pitch, -.6, .7); }
    const off = !!e.at && e.hideBody; if (off !== bodyOff) { bodyOff = off; if (me.model && !me.model._off) me.model.visible = !off; }
    const sp = me.mode === 'walk' ? Math.min(1, (me._v || 0) / 2.4) : 0; bob += dt * (3 + 4.4 * sp); const nx = me.nud ? me.nud.x : 0, nz = me.nud ? me.nud.z : 0;
    const w = smooth(clamp(pitch / 1.2, 0, 1)), wf = .13 + .09 * w; setBack(e.at ? 0 : .09 * w);
    if (e.at) t.set(...e.at); else t.set(root.x + nx + Math.sin(yaw) * wf, e.y - .05 * w + Math.sin(bob * 2) * .02 * sp, root.z + nz + Math.cos(yaw) * wf);
    if (!was || e.at || (e.settle = Math.max(0, (e.settle || 0) - dt)) > 0) { ep.lerp(t, !was ? .6 : ease(9, dt)); if (e.at) e.settle = .45; } else ep.copy(t);
    camera.position.copy(ep); camera.up.set(0, 1, 0); dir.set(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)); camera.lookAt(t.copy(ep).add(dir)); if (sp > .02) camera.rotateZ(Math.sin(bob) * .006 * sp);
    camera.fov = land() ? 62 : 78; camera.aspect = innerWidth / ctx.viewH(); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); base.copy(root); prev.copy(root); D = .4; held = 1;
  }

  function update(dt) {
    const me = ctx.me(); if (!me) return; { const q = zone(); if (q !== Z) { S.solid(); Z = q; S = q.S; lost = 1; } } if (Z.B && !Z.B.done) Z.B.step(5); S.tick(dt, me.root.position.x, me.root.position.z); driving = true; { const e = eyeOn(); if (e) { eyeCam(dt, me, e); return; } eyeOff(); }
    const root = me.root.position, inside = Z.room(root.x, root.z), HC = inside ? Z.ceil(root.x, root.z) : 99, m = me.mode, wide = land();
    /* ---- النقطة اللي بنبص عليها ---- */
    const carried = ctx.carry() && ctx.carry().role === 'b', mate = PAIR.has(m) && !me.path?.length ? ctx.partner() : null, near = mate && (!me.pose || mate.pose && SIT.has(mate.mode) || !SIT.has(m)) && Math.hypot(mate.pos.x - me.pos.x, mate.pos.z - me.pos.z) < 1.5 ? mate : null;
    if (m === 'swing') t.set(me.pos.x, 0, me.pos.z); else t.set(root.x, root.y, root.z);
    let hy = 1.42 - .44 * clamp(ctx.low ? ctx.low() : 0, 0, 1.7); const hb = me._hb, posed = !!me.pose && m !== 'walk';
    if (posed && hb && hb.matrixWorld) { const e = hb.matrixWorld.elements; hy = clamp(e[13] - root.y - (LIE.has(m) ? 0 : .22), .3, 1.42); if (LIE.has(m)) { t.x += (e[12] - t.x) * .5; t.z += (e[14] - t.z) * .5; } }
    if (near) { t.x = (t.x + near.root.position.x) / 2; t.z = (t.z + near.root.position.z) / 2; }
    if (!isFinite(t.x + t.z)) return;
    if (base.distanceToSquared(t) > 20) lost = 1;
    if (lost) { base.copy(t); prev.copy(t); vel.set(0, 0, 0); py = hy; yaw = wrap(me.targetYaw ?? me.yaw); pitch = .2; av = 0; held = 0; aim = null; side = 0; pose = ''; }
    const k = ease(posed ? 5 : 13, dt); base.x += (t.x - base.x) * k; base.z += (t.z - base.z) * k; base.y += (t.y - base.y) * ease(8, dt); py += (hy - py) * ease(4, dt);
    // السرعة الحقيقية (مش اتجاه الوش): لو خابط في حيطة وواقف، الكاميرا متلفش
    if (dt > .001) { rt.set((root.x - prev.x) / dt, 0, (root.z - prev.z) / dt); if (rt.lengthSq() > 30) rt.set(0, 0, 0); vel.lerp(rt, ease(9, dt)); } prev.copy(root);
    const sp = Math.hypot(vel.x, vel.z), moving = (m === 'walk' || carried) && sp > .35;

    /* ---- الزاوية ---- */
    if (pts.size) held = Math.max(held, 1.2); else held -= dt;
    const key = moving ? '' : m + (me.pose ? '|' + me.pose.x?.toFixed?.(1) + me.pos.x.toFixed(1) + me.pos.z.toFixed(1) : '') + (near ? 'p' : '');
    piv.set(base.x, base.y + py, base.z);
    if (key !== pose) { const was = pose; pose = key; aim = null; if ((posed || near) && was !== undefined && m !== 'idle') { const f = frame(me, near); f.y0 = pick(f.y, f.p, f.d * zoom); aim = f; } else if (m === 'idle' && was && was.includes('|')) aim = { p: .2, d: D0(inside, wide), y0: yaw, up: 1 }; }
    // قام من قعدة أو نومة: الكاميرا بترجع ورا ضهره لوحدها
    if (aim && aim.up) { aim.y0 = me.yaw; }
    let want = D0(inside, wide), wp = null;
    if (moving) {
      const h = Math.atan2(vel.x, vel.z), df = wrap(h - yaw), joy = ctx.joy(); let w = 0;
      if (held <= 0) {
        // بالجويستيك: كل ما تمشي على جنب بتلف أكتر، ولو راجع ناحية الكاميرا بتستناك (sin بيبقى صفر). ماشي لوحده لحاجة: بتلف وراه على طول
        w = joy > .15 ? Math.sin(df) * 1.3 * clamp(sp / 2.2, .3, 1.15) : clamp(df * 1.7, -1.5, 1.5);
        // محشور عند حيطة: بتميل ناحية الجنب الفاضي
        if (squeeze > .15) w += clamp(free(yaw + .6, pitch, want) - free(yaw - .6, pitch, want), -1, 1) * .8 * squeeze;
        wp = .2;
      }
      av += (w * spd[2] - av) * ease(5, dt);
    } else if (aim && held <= 0) { const df = wrap(aim.y0 - yaw); av += (clamp(df * 2.6, -2.4, 2.4) * spd[2] ** .5 - av) * ease(6, dt); wp = aim.p; if (Math.abs(df) < .01) av = 0; } else { av += (0 - av) * ease(7, dt); }
    if (held <= 0) yaw = wrap(yaw + av * dt);
    if (aim && !moving) want = aim.d;
    if (wp !== null) pitch += (wp - pitch) * ease(1.6, dt);
    want *= zoom * (carried || (ctx.carry() && ctx.carry().on) ? 1.12 : 1);

    /* ---- المسافة: الحيطان والعفش ---- */
    // الكتف: النقطة بتتزق على جنب شوية، ولو الجنب ده فيه حيطة بتقرّب من الراس
    const sh = (posed || near ? 0 : wide ? .5 : .3); rt.set(-Math.cos(yaw), 0, Math.sin(yaw));
    // وبتبص قدامه خطوتين: لو داخل على باب، بتقرّب من نص ضهره قبل ما يعدّي، فالكاميرا متخبطش في حلق الباب
    let sf = sh; if (sh) { const fw = S.cast(piv, dir.set(Math.sin(yaw), 0, Math.cos(yaw)), .8, .05); for (const a of [0, .4, .8]) if (fw >= a) { t.copy(piv).addScaledVector(dir.set(Math.sin(yaw), 0, Math.cos(yaw)), a); sf = Math.min(sf, Math.max(0, S.cast(t, rt, sh + .12) - .12)); } } side += (sf - side) * ease(sf < side ? 14 : 3, dt); if (side > sf + .12) side = sf + .12; piv.addScaledVector(rt, side);
    // بنبص على الجنبين قدام شوية: لو حيطة جاية، بتقرّب بالراحة قبل ما توصلها مش مرة واحدة
    const feel = (p, lv) => { let g = free(yaw, p, want, lv), o = g; for (const [a, w] of FEEL) for (const s of [1, -1]) { g = free(yaw + a * s, p, want, lv); o = Math.min(o, g + (want - g) * w); } return o; };
    // المكان ضيق ورا اللاعب: بتطلع فوق راسه وتبص لتحت بدل ما تلزق في ضهره
    const f0 = free(yaw, pitch, want), up = Math.max(0, S.cast(piv, UP, .95, .05) - .16) * (posed ? .45 : 1), rise = Math.min(up, inside ? HC - .32 - piv.y : 9);
    let sq = clamp((1.65 - f0) / 1.1, 0, 1); if (sq > 0) { const y0 = piv.y; piv.y += rise; if (free(yaw, pitch, want) < f0 * .8) sq = -1; piv.y = y0; }   // فوقه عتبة باب: تفضل واطية
    if (squeeze > .02) { const y0 = piv.y; piv.y += rise * smooth(squeeze); if (free(yaw, pitch, want) < f0 * .6) sq = -1; piv.y = y0; }   // العتبة قربت وهي فوق: تنزل تحتها بسرعة
    squeeze += (Math.max(0, sq) - squeeze) * ease(sq < 0 ? 16 : sq > squeeze ? 7 : 2.2, dt); piv.y += rise * smooth(squeeze);
    // السقف بيحدد ميل دراع الكاميرا، والبصّة نفسها بتميل لتحت أكتر لما تبقى فوق راسه
    let pb = clamp(pitch, -.04, 1.12); if (inside) pb = Math.min(pb, Math.asin(clamp((HC - .16 - piv.y) / Math.max(D, .35), -1, 1)));
    // التلفزيون والأرفف الواطية ورا اللاعب: الدراع بيترفع فوقهم شوية بدل ما الكاميرا تلزق في راسه
    let lf = 0; { const hard = free(yaw, pb, want); for (const a of [0, .12, .24, .36]) { lf = a; if (free(yaw, pb + a, want, true) >= Math.min(hard, 1.7)) break; } if (inside) lf = Math.min(lf, Math.max(0, Math.asin(clamp((HC - .16 - piv.y) / Math.max(D, .35), -1, 1)) - pb)); } lift += (lf - lift) * ease(lf > lift ? 6 : 2, dt); pb += lift;
    const p = clamp(pb + Math.min(0, pitch + .04) + squeeze * .62, -.55, 1.15), cp = Math.cos(pb), spn = Math.sin(pb); let f = free(yaw, pb, want), soft = Math.min(f, feel(pb), Math.max(1.3, feel(pb, true)));
    if (spn < -.02) { const g = (piv.y - .28) / -spn; f = Math.min(f, g); soft = Math.min(soft, g); }
    f = Math.max(.12, f - .02); soft = Math.max(.12, soft - .02);
    if (lost) D = f; D += (soft - D) * ease(soft < D ? 7 : 2, dt); if (D > f) D = f;
    const first = lost; lost = 0;

    /* ---- الكاميرا نفسها ---- */
    dir.set(Math.sin(yaw) * cp, -spn, Math.cos(yaw) * cp); camera.position.copy(piv).addScaledVector(dir, -D); camera.up.set(0, 1, 0); dir.set(Math.sin(yaw) * Math.cos(p), -Math.sin(p), Math.cos(yaw) * Math.cos(p)); camera.lookAt(t.copy(camera.position).add(dir));
    // أوضة ضيقة: العدسة بتوسع شوية بدل ما ضهره يملا الشاشة
    const wf = posed || near ? 0 : smooth(clamp((3 - D) / 1.7, 0, 1)); wide_ = first ? wf : wide_ + (wf - wide_) * ease(3.2, dt); const F = fov() + wide_ * (wide ? 15 : 17); if (Math.abs(camera.fov - F) > .01) { camera.fov = F; } camera.aspect = innerWidth / ctx.viewH(); camera.updateProjectionMatrix(); camera.updateMatrixWorld();

    S.fade(piv, camera.position);
    /* ---- اللي قدام العدسة بالظبط بيستخبى ---- */
    const C = camera.position; for (const c of ctx.chars()) { if (!c || !c.model) continue; const q = c.root.position, d = Math.hypot(q.x - C.x, q.z - C.z), lim = c === me ? .42 : .5, in_ = d < (hid.has(c) ? lim + .1 : lim) && C.y < q.y + 2.05 && !LIE.has(c.mode); if (in_) { if (c.model.visible) { c.model.visible = false; hid.add(c); } } else if (hid.has(c)) { hid.delete(c); if (!c.model._off) c.model.visible = true; } }
  }
  const UP = new THREE.Vector3(0, 1, 0), FEEL = [[.22, .4], [.5, .62], [.85, .84]];
  const D0 = (inside, wide) => inside ? wide ? 3.7 : 3.9 : wide ? 4.4 : 4.6;   // أبعد (نسخة 231): محمد عايز الأوضة اللي قدامه تبان

  /* ---- السقف والحيطان ---- */
  // الحيطان كاملة لو الكاميرا تحت السقف ومفيش حيطة بينها وبين اللي بتبص عليه
  const _a = new THREE.Vector3(), _d = new THREE.Vector3();
  function full(cam, at) { const C = cam.position, out = !!at && (Math.abs(at.x) > 8.1 || Math.abs(at.z) > 6.1) && (Math.abs(C.x) > 8.3 || Math.abs(C.z) > 6.3); if (!wants() || C.y > H - .1 && !out) return false; if (!at) return true; _a.copy(at); _d.copy(cam.position).sub(at); const L = _d.length() || 1; _d.multiplyScalar(1 / L); return S.cast(_a, _d, L, .02) >= L - .05; }
  const sees = (x, y, z) => { if (Z !== home) return true; _a.copy(camera.position); _d.set(x, y, z).sub(_a); const L = _d.length() || 1; _d.multiplyScalar(1 / L); return S.cast(_a, _d, L, .02) >= L - .5; };
  function setRoof(on, day) { if (roof.G.visible !== on) { roof.G.visible = on; ctx.shadow(); } if (on) roof.white.emissiveIntensity = .02 + .2 * day; }
  // دوسة: أقرب حيطة على الخط، عشان محدش يدوس على حاجة ورا حيطة
  const hits = []; const wallHit = ray => { hits.length = 0; for (const w of world.walls) if (w.s > .9) w.mesh.raycast(ray, hits); let d = Infinity; for (const h of hits) if (h.distance < d) d = h.distance; return d + .1; };

  return {
    update, wants, release, snap, full, sees, setRoof, wallHit, get driving() { return driving; }, get roofOn() { return roof.G.visible; }, get dragging() { return pts.size > 0 && drag > 7; }, get pref() { return pref; }, get speed() { return spd; },
    set(v) { pref = v; store.set('cam', v); if (v === 'back') lost = 1; else release(); },
    // البُعد: من الإعدادات، والصباعين بيغيّروه برضه
    get far() { return FARS.reduce((a, b) => Math.abs(b[0] - zoom) < Math.abs(a[0] - zoom) ? b : a); },
    nextFar() { const i = FARS.indexOf(this.far); zoom = FARS[(i + 1) % FARS.length][0]; store.set('camZoom', zoom); return this.far[1]; },
    nextSpeed() { spd = SPEEDS[(SPEEDS.indexOf(spd) + 1) % SPEEDS.length]; store.set('camSpd', spd[0]); return spd[1]; },
    look(x, z) { const me = ctx.me(); if (!me) return; aim = { y0: Math.atan2(x - me.pos.x, z - me.pos.z), p: .16, d: 2.7 }; held = 0; },
    // اتنين بيتكلموا: الكاميرا من جنب شوية، عشان ضهره ميغطيش اللي بيكلمه
    two(x, z, soft) { const me = ctx.me(); if (!me || (soft && held > 0)) return; const y = Math.atan2(x - me.pos.x, z - me.pos.z), land = innerWidth > ctx.viewH() * 1.2, o = Math.asin(clamp((land ? 1.05 : .72) / Math.max(.8, Math.hypot(x - me.pos.x, z - me.pos.z)), .18, .6)), s = land ? -1 : wrap(yaw - y) < 0 ? -1 : 1, a = !land && free(y + o * s, .2, 2.9) + .4 < free(y - o * s, .2, 2.9) ? -s : s; aim = { y0: y + o * a, p: .2, d: land ? 3.3 : 2.9 }; held = 0; },
    _t: { get S() { return S; }, get Z() { return Z; }, roof, get s() { return { yaw, pitch, D, side, av, squeeze, held, pose, aim, hid: hid.size, py }; }, set yaw(v) { yaw = v; }, set pitch(v) { pitch = v; } },
  };
}
