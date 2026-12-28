// 🚲 عجلة إيلين (نسخة 226): عجلة صغيرة بسنادات واقفة في الجنينة. بتمسكها من الدراع اللي ورا وتمشي بيها فين ما تحب،
// ولما تسيبها بتلف لوحدها شوية وترجعلك.
//   baby/bk = { by, t, solo?: { t, x, z, a, d } }   والعجلة وهي مركونة: baby/bike = { x, z, yaw }
import * as THREE from 'three';
import { sfx } from './audio.js?v=228';
import { UP, S as S1, clamp, fwd, left, at, spine, head, arm, faceSet, faceOff, angd } from './duorig.js?v=228';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), RW = .15, RR = 1.2, SP = 1.1, SOLO = 21, LEN = SP * (SOLO - 1.6);

export function initKidBike(ctx, B) {
  const { net, world, scene, grid } = ctx, me = () => ctx.me(), g = (m, f) => (B.g() === 'f' ? f : m), now = () => net.now(), bk = () => B.b().bk || null, floor = (x, z) => B.life.floor(x, z), can = () => ['kid', 'big'].includes(B.stage()) && ctx.place() === 'home';
  let X = null, R = null, K = null, mine = null, wob = 0;

  /* ---------- العجلة ---------- */
  // كل جزء بيتحرك مجسم واحد بس، عشان العجلة متتقلش على الموبايل
  const PAINT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .12 });
  function bake(g, skip = []) {
    if (g.isMesh) return; g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), P = [], N = [], C = [], kill = [], c = new THREE.Color(); (function walk(o) { for (const k of [...o.children]) { if (skip.includes(k)) continue; if (k.isMesh && k.geometry) { const q = (k.geometry.index ? k.geometry.toNonIndexed() : k.geometry.clone()).applyMatrix4(inv.clone().multiply(k.matrixWorld)); c.copy(k.material.color); P.push(q.attributes.position.array); N.push(q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) C.push(c.r, c.g, c.b); kill.push(k); } walk(k); } })(g);
    if (!P.length) return; const cat = L => { const o = new Float32Array(L.reduce((a, b) => a + b.length, 0)); let i = 0; for (const a of L) { o.set(a, i); i += a.length; } return o; }, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(cat(P), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(cat(N), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3)); kill.forEach(k => { k.parent.remove(k); k.geometry.dispose(); }); g.add(new THREE.Mesh(geo, PAINT));
  }
  function build() {
    const G = new THREE.Group(), M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .42, ...o }), fr = M('#e2517f'), mt = M('#c9ced3', { metalness: .75, roughness: .3 }), ru = M('#26282c', { roughness: .9 }), wh = M('#fff4e8'), tube = (a, b, r, m, to = G) => { const d = V().subVectors(b, a), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(UP, d.normalize()); to.add(o); return o; };
    const wheel = (r, w, m) => { const o = new THREE.Group(), t = new THREE.Mesh(new THREE.TorusGeometry(r - w, w, 12, 36).rotateY(Math.PI / 2), ru), h = new THREE.Mesh(new THREE.CylinderGeometry(w * .9, w * .9, w * 2.4, 12).rotateZ(Math.PI / 2), mt); o.add(t, h); if (m) for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.0028, .0028, (r - w) * 2, 5), mt); s.rotation.x = i * Math.PI / 6; o.add(s); } return o; };
    const rz = -.25, fz = .31, cr = V(0, .19, .0), st = V(0, .40, -.13), hd = V(0, .50, .20);
    const rear = wheel(RW, .019, 1); rear.position.set(0, RW, rz); const fork = new THREE.Group(); fork.position.copy(hd); const front = wheel(RW, .019, 1); front.position.set(0, RW - hd.y, fz - hd.z);
    tube(cr, st, .013, fr); tube(V(0, .345, -.09), V(0, .43, .222), .014, fr); tube(cr, V(0, .40, .234), .015, fr); for (const s of [-1, 1]) { tube(V(s * .026, RW, rz), cr.clone().setX(s * .012), .007, fr); tube(V(s * .026, RW, rz), V(s * .010, .345, -.09), .007, fr); const t = wheel(.052, .011); t.position.set(s * .155, .053, rz - .01); G.add(t); tube(V(s * .03, RW, rz), V(s * .125, RW - .01, rz), .006, mt); tube(V(s * .125, RW - .005, rz), V(s * .14, .053, rz - .01), .006, mt); }
    for (const s of [-1, 1]) tube(V(s * .030, RW - hd.y, fz - hd.z), V(s * .022, -.10, .035), .0075, wh, fork); tube(V(0, -.105, .038), V(0, .115, -.035), .012, wh, fork); tube(V(-.17, .125, -.075), V(.17, .125, -.075), .0085, mt, fork); tube(V(0, .11, -.034), V(0, .125, -.075), .010, mt, fork); for (const s of [-1, 1]) tube(V(s * .115, .125, -.075), V(s * .19, .125, -.080), .0145, fr, fork);
    const sad = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), M('#3b2f35', { roughness: .7 })); sad.scale.set(.062, .022, .098); sad.position.set(0, .415, -.145); G.add(sad);
    const crank = new THREE.Group(); crank.position.copy(cr); const pd = []; for (const s of [-1, 1]) { tube(V(s * .036, 0, 0), V(s * .036, s * .072, 0), .006, mt, crank); const p = new THREE.Mesh(new THREE.BoxGeometry(.062, .014, .05), ru); p.position.set(s * .072, s * .072, 0); crank.add(p); pd.push(p); } const ch = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .008, 20).rotateZ(Math.PI / 2), mt); ch.position.x = -.026; crank.add(ch);
    tube(V(0, RW + .02, rz - .02), V(0, .60, -.40), .011, mt); tube(V(0, .60, -.40), V(0, .90, -.50), .011, mt); tube(V(-.085, .90, -.50), V(.085, .90, -.50), .015, fr);   // دراع الزق
    const bell = new THREE.Mesh(new THREE.SphereGeometry(.017, 14, 8, 0, 6.3, 0, 1.57), mt); bell.position.set(.075, .134, -.075); fork.add(bell); fork.add(front); G.add(rear, fork, crank);
    for (const q of [front, rear, fork, crank, G]) bake(q, [front, rear, fork, crank, ...pd]);
    G.traverse(o => { o.userData.noBatch = 1; if (o.isMesh) { o.castShadow = true; o.userData.item = 'kbike'; world.pickables.push(o); } }); G.visible = false; scene.add(G); X = { G, rear, front, fork, crank, pd, roll: 0, p: V(1e9), yaw: 0, st: 0, s: 1, set: 0 };
    world.items.kbike = { id: 'kbike', name: `عجلة ${B.name()} 🚲`, spots: [], x: 0, z: 0, ry: 0, dyn: true, obj: G }; Object.defineProperty(world.items.kbike, 'actions', { get: acts, configurable: true });
  }
  const home = () => { const s = B.b().bike; if (s) return s; if (!home.d) { let best = [2.4, 7.9], c = 1e9; for (let x = -7; x <= 7; x += .5) for (let z = 7.6; z <= 13; z += .5) { const q = Math.hypot(x - 1.5, z - 8); if (q < c && grid.rectFree(x, z, 2.9, 2.9, 0, 0)) { c = q; best = [x, z]; } } home.d = { x: best[0], z: best[1], yaw: -1.2 }; } return home.d; };
  // بتلف بالعجلة لو قدامها حوض زرع أو شجرة
  const OFS = [0, .3, -.3, .6, -.6, .9, -.9, 1.25, -1.25, 1.6, -1.6];
  function clear(w, L) { const p = w.root.position, y = w.yaw; let o = K.o || 0; const ok = a => { const s = Math.sin(y + a), c = Math.cos(y + a); return grid.freeAt(p.x + s * (L + .42), p.z + c * (L + .42)) && grid.freeAt(p.x + s * L, p.z + c * L); }; const n = OFS.filter(ok).sort((a, b) => Math.abs(a) + Math.abs(a - o) * .5 - Math.abs(b) - Math.abs(b - o) * .5)[0]; return (K.o = n === undefined ? 0 : n); }
  function put(x, z, yaw, dt, lean = 0) {
    const p = X.G.position, dx = x - X.p.x, dz = z - X.p.z, d = Math.hypot(dx, dz), v = d > .8 ? 0 : dx * Math.sin(yaw) + dz * Math.cos(yaw), dy = angd(yaw - X.yaw); X.p.set(x, 0, z); X.v = dt > 0 ? v / dt : 0; X.roll += v; X.st += (clamp(d > .001 && d < .8 ? dy / Math.max(v, .01) * .5 : 0, -.6, .6) - X.st) * Math.min(1, dt * 6); X.yaw = yaw; p.set(x, floor(x, z), z); X.G.rotation.set(0, yaw, lean, 'YXZ'); X.G.scale.setScalar(X.s);
    X.rear.rotation.x = X.front.rotation.x = X.roll / (RW * X.s); X.crank.rotation.x = X.roll / (RW * X.s) / 1.5; X.pd.forEach(q => (q.rotation.x = -X.crank.rotation.x)); X.fork.rotation.y = X.st; world.items.kbike.x = x; world.items.kbike.z = z; X.G.updateMatrixWorld(true);
  }
  const loc = (x, y, z) => X.G.localToWorld(V(x, y, z));

  /* ---------- هي راكبة ---------- */
  const on = () => can() && !!bk() && !!(bk().solo || holder()), holder = () => { const s = bk(); return !s ? null : s.by === net.uid ? me() : ctx.onlineUids().includes(s.by) ? ctx.charOf(s.by) : null; };
  // مكانها وهي سايقة لوحدها: محسوب من الوقت، فالاتنين بيشوفوا نفس اللفة
  function lap(s) { const T = clamp((now() - s.t) / 1000, 0, SOLO), d = T < 1.6 ? SP * T * T / 3.2 : T > SOLO - 1.6 ? LEN - SP * (SOLO - T) ** 2 / 3.2 : SP * (T - .8), r = s.r || RR, a = s.a + s.d * d / r; return { T, x: s.x + Math.sin(a) * r, z: s.z + Math.cos(a) * r, yaw: a + s.d * Math.PI / 2 }; }
  function kid(c, dt) {
    const s = bk(), w = holder(); if (!X) build(); X.s = c.h / 1.18; if (!K || K.t !== s.t) K = { t: s.t, yaw: w ? w.yaw : X.yaw, d: 0 }; let x, z, yaw, lean = 0;
    if (s.solo) { const q = lap(s.solo), n = B.skill(), sh = (1 - clamp(n / 5, 0, 1)) * .05 + .012; x = q.x; z = q.z; yaw = q.yaw + Math.sin(now() / 430) * sh; lean = s.solo.d * -.05 * clamp(Math.abs(X.v || 0), 0, 1) + Math.sin(now() / 390) * sh * .6; c.feel = 'laugh'; }
    else { const L = .30 + .50 * X.s; K.yaw += angd(w.yaw + clear(w, L) - K.yaw) * Math.min(1, dt * 5); yaw = K.yaw; x = w.root.position.x + Math.sin(yaw) * L; z = w.root.position.z + Math.cos(yaw) * L; c.feel = 'smile'; }
    put(x, z, yaw, dt, lean); K.d += Math.abs(X.v * dt) || 0; c._bk = 1; c.mode = 'seat'; c.recline = 0; c.pinned = true; c.yaw = c.targetYaw = yaw; c.root.rotation.set(0, yaw, lean, 'YXZ'); const sp = loc(0, .432, -.135); c.root.position.set(sp.x + Math.sin(yaw) * .06 * c.h, sp.y, sp.z + Math.cos(yaw) * .06 * c.h); c.lastP.copy(c.root.position);
    c.arms = 'reach'; c.pedal = c.pedal || [V(), V()]; const a = X.crank.rotation.x; for (const i of [0, 1]) { const sg = i ? -1 : 1, q = loc(sg * .072, .19 + sg * .072 * Math.cos(a) + .02, sg * .072 * Math.sin(a)).sub(c.root.position).applyAxisAngle(UP, -yaw); c.pedal[i].set(q.x, q.y + .045 * X.s, q.z - .035 * X.s); X.fork.updateMatrixWorld(true); c.hold[i] = X.fork.localToWorld(V(sg * .152, .140, -.085)); }
    const L = B.life.L; L.x = x; L.z = z; L.yaw = yaw;
  }
  function off(c) { c._bk = 0; c.pedal = null; c.pinned = false; c.recline = 0; const q = X ? X.p : c.root.position, y = X ? X.yaw : c.yaw, f = grid.nearestFree(q.x + Math.cos(y) * .5, q.z - Math.sin(y) * .5, 1.5) || [q.x, q.z]; B.life.put(f[0], f[1], y); c.root.rotation.set(0, y, 0); c.post = 'stand'; c.mode = 'idle'; c.lastP.set(1e9, 0, 0); K = null; if (post.w) { faceOff(post.w); post.w = null; } }
  // إيد الأب أو الأم على دراع الزق
  function post(dt) {
    const c = B.char(), s = bk(); if (!can() || !c) { if (X) X.G.visible = false; return; } if (!X) build(); X.G.visible = c.root.visible || !s; if (!s || !c._bk) { const h = home(); X.s = c.h / 1.18; if (X.p.x !== h.x || X.p.z !== h.z) { X.p.set(h.x, 0, h.z); X.roll = 0; put(h.x, h.z, h.yaw, 0); X.fork.rotation.y = .35; X.G.rotation.z = 0; } return; }
    const w = s.solo ? null : holder(); if (!w || !w.model || !w.root.visible || !['idle', 'walk'].includes(w.mode)) return; post.w = w; const F = fwd(w), l = left(w); spine(w, .10, 0, 0); w.root.updateMatrixWorld(true); head(w, c.headPos(V()).sub(at(w, 'Head')).normalize().lerp(F, .35).normalize(), 0, .8); faceSet(w, { smile: .75, sad: 0, lid: 0, mad: 0, jaw: 0 });
    for (const [q, sg] of [['R', -1], ['L', 1]]) arm(w, q, loc(-sg * -.055, .925, -.525), F.clone().addScaledVector(UP, -.35), V(0, -1, 0).addScaledVector(F, .1), l.clone().multiplyScalar(sg * .8).addScaledVector(UP, -.6), .85, 1);
  }

  /* ---------- اللي بيزق ---------- */
  function acts() {
    const s = bk(), n = B.name(), A = (id, label) => ({ id, label }); if (!can()) return []; if (s) return s.by !== net.uid || s.solo ? [] : [A('bk:go', `سيب${g('ه يسوق لوحده', 'ها تسوق لوحدها')} 🙌`), A('bk:stop', `نزّل${g('ه', 'ها')} من العجلة 🤲`)]; return B.free() ? [A('bk:on', B.skill() >= 5 ? `سوّق ${n} العجلة 🚲` : `علّم ${n} ${g('يسوق', 'تسوق')} العجلة 🚲`)] : [];
  }
  function act(id) {
    const s = bk(), m = me(); if (id === 'bk:stop') return stop(); if (id === 'bk:go') return go(); if (id !== 'bk:on' || s) return; if (m.carry) return ctx.toast('إيدك مشغولة ✋', 2000); const h = home(), F = V(Math.sin(h.yaw), 0, Math.cos(h.yaw)), a = [h.x - F.x * .82, h.z - F.z * .82], f = grid.nearestFree(a[0], a[1], 1) || a, T = now(); net.update('baby', { holder: null, bed: null, seat: null });
    B.life.publish([{ a: 'go', x: +(h.x + F.z * .55).toFixed(2), z: +(h.z - F.x * .55).toFixed(2), run: 1 }, { a: 'idle', d: 25, f: 'smile' }]); ctx.toast(`يلا يا ${n0()}، العجلة في الجنينة`, 2400);
    ctx.walkTo(f[0], f[1], async () => { const near = () => Math.hypot(B.life.L.x - h.x, B.life.L.z - h.z) < 1.1; m.face(h.x, h.z); while (!near() && now() - T < 32000) { if (m.mode === 'walk') return; await new Promise(r => setTimeout(r, 150)); } if (!near()) return ctx.toast(`${n0()} ${g('مجاش', 'مجتش')}، نادوا ${g('عليه', 'عليها')} تاني`, 2600); m.yaw = m.targetYaw = h.yaw; mine = { d: 0, x: m.pos.x, z: m.pos.z }; net.update('baby', { bk: { by: net.uid, t: now() } }); sfx('pop'); ctx.toast(`امشي وإنت ${ctx.myG() === 'f' ? 'ماسكة' : 'ماسك'} العجلة، ولما ${g('يتعود سيبه', 'تتعود سيبها')} من قايمة العجلة`, 4200); });
  }
  const n0 = () => B.name();
  function go() {
    const F = X.yaw, r = Math.cos(F), q = -Math.sin(F); let best = null; for (const R1 of [RR, 1, .82]) { for (const d of [1, -1]) { const x = X.p.x + r * R1 * d, z = X.p.z + q * R1 * d; let ok = 0; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, px = x + Math.sin(a) * R1, pz = z + Math.cos(a) * R1; if (grid.freeAt(px, pz) && !ctx.inside(px, pz) && ctx.allChars().every(o => o === me() || !o.root.visible || Math.hypot(o.pos.x - px, o.pos.z - pz) > .45)) ok++; } if (!best || ok > best.ok) best = { d, x, z, ok, r: R1 }; } if (best.ok === 16) break; }
    if (best.ok < 16) return ctx.toast(`${ctx.myG() === 'f' ? 'زقّي' : 'زقّ'} العجلة لحتة أوسع في الجنينة و${ctx.myG() === 'f' ? 'سيبي' : 'سيب'}${g('ه', 'ها')} هناك`, 2600); const a = Math.atan2(X.p.x - best.x, X.p.z - best.z); net.update('baby', { bk: { by: net.uid, t: bk().t, solo: { t: now(), x: +best.x.toFixed(2), z: +best.z.toFixed(2), a: +a.toFixed(3), d: best.d, r: best.r } } }); me()._spk = 1; sfx('giggle', { at: me().pos }); ctx.say(g('بصّوا أنا سايق لوحدي!', 'بصّوا أنا سايقة لوحدي!'));
  }
  function stop() { const s = bk(); if (!s || s.by !== net.uid) return; me()._spk = 1; net.update('baby', { bk: null, bike: { x: +X.p.x.toFixed(2), z: +X.p.z.toFixed(2), yaw: +X.yaw.toFixed(3) } }); if (mine && mine.d > 6) B.done('bike', true); mine = null; }
  let tk = 0;
  function update(dt) {
    const s = bk(); if (!s) return; const m = me();
    if (s.solo && X && m.root.visible && !m.pose && m.mode === 'idle') { const dx = m.pos.x - X.p.x, dz = m.pos.z - X.p.z, d = Math.hypot(dx, dz); if (d < .62 && d > .01) { const k = Math.min(.62 - d, dt * 1.6), x = m.pos.x + dx / d * k, z = m.pos.z + dz / d * k; if (grid.freeAt(x, z)) { m.pos.x = x; m.pos.z = z; } } }   // بتوسّع لها السكة
    if (s.by === net.uid) {
      if (s.solo) { if (now() - s.solo.t > SOLO * 1000 + 300) { if (mine) mine.d = Math.max(mine.d, 7); stop(); } return; }
      if (!mine) return now() - s.t > 5000 ? net.update('baby', { bk: null }) : 0; if (ctx.place() !== 'home' || !['idle', 'walk'].includes(m.mode) || B.b().holder) { if (now() - s.t > 1500) stop(); return; } const mv = Math.hypot(m.pos.x - mine.x, m.pos.z - mine.z); if (mv < 1) mine.d += mv; mine.x = m.pos.x; mine.z = m.pos.z; if (ctx.inside(m.pos.x + Math.sin(m.yaw) * 1.1, m.pos.z + Math.cos(m.yaw) * 1.1)) { ctx.toast('العجلة للجنينة بس', 1800); return stop(); }
      m._spk = .55;
    } else if ((tk += dt) > 2) { tk = 0; if (!ctx.onlineUids().includes(s.by) && now() - s.t > 8000 && net.uid === [net.uid, ...ctx.onlineUids()].sort()[0]) net.update('baby', { bk: null }); }
  }
  return { get slow() { const s = bk(); return s && !s.solo && s.by === net.uid && mine ? .5 : 1; }, on, kid, off, post, update, acts, act, _t: { lap, get X() { return X; } } };
}
