// 🧺 الغسالة بجد (نسخة 213): بتحدف الهدوم في الحلة بإيدك (وفي حاجة مستخبية وسطهم لازم تطلعها)، وتقفل الباب، وتصب المسحوق لحد الخط، وتدوس تشغيل.
// بعدها بتلف نص دقيقة عندكم انتو الاتنين، ولما تخلص بتطلّع السبت وتنشر (line.js)
import * as THREE from 'three';
import { V, cl, sm, rng, std, enc1, dec1, enc3, dec3, hold, makeDrops } from './chorelib.js?v=250';
import { WEAR, basket, lump } from './cloth.js?v=250';

const D = { y: .42, r: .172, z: .3 }, DR = { x: -.2, y: .775 }, BT = { x: .235, y: .775 }, RUN = 34;
export function washerObj(g, { M, mesh, box }) {
  const wh = M('#f1f2f1', { roughness: .32 }), gr = M('#cfd5d9', { metalness: .55, roughness: .3 }), dk = M('#2b3136', { roughness: .4 });
  box(g, .02, .85, .6, wh, -.30, 0, 0); box(g, .02, .85, .6, wh, .30, 0, 0); box(g, .58, .85, .02, wh, 0, 0, -.29); box(g, .62, .025, .61, wh, 0, .835, 0); box(g, .58, .05, .58, dk, 0, 0, 0);
  const s = new THREE.Shape([[-.309, .0], [.309, .0], [.309, .706], [-.309, .706]].map(p => new THREE.Vector2(...p))), h = new THREE.Path(); h.absarc(0, D.y, D.r + .004, 0, Math.PI * 2, true); s.holes.push(h); mesh(new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false, curveSegments: 28 }), wh, g, 0, 0, D.z - .012);
  mesh(new THREE.CylinderGeometry(D.r + .004, D.r + .004, .05, 32, 1, true).rotateX(Math.PI / 2), M('#8f979c', { roughness: .8, side: THREE.BackSide }), g, 0, D.y, D.z - .03).castShadow = false;
  box(g, .618, .131, .012, M("#e4e7e8", { roughness: .35 }), 0, .705, D.z - .005);   // لوحة الزراير
  mesh(new THREE.CylinderGeometry(.034, .038, .022, 28).rotateX(Math.PI / 2), gr, g, .02, .772, D.z + .012); box(g, .004, .03, .004, dk, .02, .772, D.z + .024);
  const sc = mesh(new THREE.PlaneGeometry(.09, .042), new THREE.MeshStandardMaterial({ color: '#0c1418', roughness: .2, emissive: '#1b3f3a', emissiveIntensity: .8 }), g, .125, .775, D.z + .008, false);
  const P = (x, y, z) => { const p = new THREE.Group(); p.userData.mv = p.userData.noBatch = 1; p.position.set(x, y, z); g.add(p); return p; };
  const btn = P(BT.x, BT.y, D.z + .006); mesh(new THREE.CylinderGeometry(.021, .022, .016, 24).rotateX(Math.PI / 2), M('#3fae6a', { roughness: .35, emissive: '#1b6b3a', emissiveIntensity: .35 }), btn, 0, 0, .005);
  const dr = P(DR.x, DR.y, D.z); box(dr, .17, .082, .016, wh, 0, -.041, .002); box(dr, .09, .014, .014, gr, 0, -.026, .014); box(dr, .15, .006, .16, M('#dfe6e8'), 0, -.036, -.09); for (const x of [-.075, 0, .075]) box(dr, .005, .055, .16, M('#dfe6e8'), x, -.036, -.09);
  // الحلة من جوه بتلف
  const dm = P(0, D.y, .07), st = M('#aab3b8', { metalness: .6, roughness: .34, side: THREE.BackSide }); mesh(new THREE.CylinderGeometry(.225, .225, .36, 36, 1, true).rotateX(Math.PI / 2), st, dm).castShadow = false; mesh(new THREE.CircleGeometry(.225, 36), M('#98a2a8', { metalness: .6, roughness: .4 }), dm, 0, 0, -.178, false);
  for (let i = 0; i < 3; i++) { const a = i * 2.094, r = mesh(new THREE.CylinderGeometry(.024, .04, .34, 3).rotateX(Math.PI / 2), M('#b8c0c4', { metalness: .4, roughness: .4 }), dm, Math.cos(a) * .205, Math.sin(a) * .205, 0); r.rotation.z = a; }
  { const n = 90, im = new THREE.InstancedMesh(new THREE.CircleGeometry(.0055, 6), M('#3a4248'), n), m = new THREE.Matrix4(), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = (i % 18) / 18 * 6.283, z = -.13 + Math.floor(i / 18) * .065; o.position.set(Math.cos(a) * .2235, Math.sin(a) * .2235, z); o.lookAt(0, 0, z); im.setMatrixAt(i, (o.updateMatrix(), o.matrix)); } im.userData.mv = im.userData.noBatch = 1; dm.add(im); }
  // الباب: حلقة وإزاز محدّب، ومفصلته على الشمال
  const dp = P(-.2, 0, .31); mesh(new THREE.TorusGeometry(.175, .024, 10, 36), gr, dp, .2, D.y, .004); const gl = mesh(new THREE.SphereGeometry(.17, 24, 10, 0, 6.283, 0, 1.2).rotateX(Math.PI / 2).scale(1, 1, .32), new THREE.MeshStandardMaterial({ color: '#8fb4c6', roughness: .06, transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false }), dp, .2, D.y, -.022, false); gl.renderOrder = 2; box(dp, .022, .075, .024, gr, .372, D.y - .037, .016);
  g.userData.drum = gl; g.userData.doors = [{ p: dp, open: -1.75 }]; g.userData.wash = { btn, dr, dm, sc, dp };
}

const ODD = { m: ['الموبايل', '📱'], r: ['ريموت التلفزيون', '📺'], w: ['المحفظة', '👛'] };
export function initWash(ctx) {
  const { world, sfx, loopOn, loopOff } = ctx, item = () => world.items.washer, obj = () => item() && item().obj, at = () => ({ x: item().x, z: item().z });
  let G = null, bk, cup, liq, bot, stream, drops, B = null, who = null, dn = null, M = { sess: null, clip: 'crouch' }, run = null, inD = [], suds;
  const lamp = {}, _a = V(), _b = V();

  function build() {
    if (G) return true; const o = obj(); if (!o) return false; G = new THREE.Group(); G.userData.mv = G.userData.noBatch = 1; G.visible = false; o.add(G); bk = basket(0); bk.position.set(.40, 0, .60); G.add(bk);
    WEAR.forEach(w => { lamp[w.k] = lump(w.k); G.add(lamp[w.k]); });
    const ph = new THREE.Group(), bx = (w, h, d, c, r = .3, o = {}) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(c, r, 0, o)); { const b = bx(.074, .010, .15, '#20242a', .3), s = bx(.066, .001, .138, '#0e2a3a', .1, { emissive: '#1d5f86', emissiveIntensity: .7 }); s.position.y = .0056; ph.add(b, s); } lamp.m = ph;
    const rm = new THREE.Group(); { const b = bx(.045, .018, .17, '#2c2f33', .5); rm.add(b); for (let i = 0; i < 8; i++) { const q = bx(.011, .004, .011, i ? '#c9ced2' : '#d8412f', .5); q.position.set((i % 2 - .5) * .02, .0105, -.06 + Math.floor(i / 2) * .035); rm.add(q); } } lamp.r = rm;
    const wl = new THREE.Group(); { const b = bx(.115, .022, .092, '#7a4a2a', .75), c = bx(.117, .006, .094, '#5d361c', .8), n = bx(.10, .003, .02, '#7fae7a', .9); n.position.set(0, .0, -.045); wl.add(b, c, n); } lamp.w = wl; for (const k of ['m', 'r', 'w']) { lamp[k].traverse(o => { o.castShadow = true; o.userData.mv = 1; }); G.add(lamp[k]); }
    cup = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(.036, .030, .085, 22, 1, true), std('#cfe6f2', .12, 0, { transparent: true, opacity: .34, side: THREE.DoubleSide, depthWrite: false })), l = new THREE.Mesh(new THREE.TorusGeometry(.0352, .0014, 6, 30).rotateX(Math.PI / 2), std('#e2473a', .5)), b = new THREE.Mesh(new THREE.CircleGeometry(.030, 20).rotateX(-Math.PI / 2), std('#cfe6f2', .2, 0, { transparent: true, opacity: .5 })); c.position.y = .0425; c.renderOrder = 3; l.position.y = .055; b.position.y = .001; cup.add(c, l, b); liq = new THREE.Mesh(new THREE.CylinderGeometry(.0332, .0282, .08, 22), std('#3f7fd8', .15)); liq.position.y = .001; liq.geometry.translate(0, .04, 0); cup.add(liq); } G.add(cup);
    bot = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.042, .11, 6, 18), std('#2f63c4', .3)), l = new THREE.Mesh(new THREE.CylinderGeometry(.0428, .0428, .07, 20, 1, true), std('#fdfdfa', .5)), n = new THREE.Mesh(new THREE.CylinderGeometry(.017, .02, .035, 14), std('#f2a53a', .4)); b.scale.z = l.scale.z = .72; n.position.y = .108; bot.add(b, l, n); bot.traverse(o => { o.castShadow = true; }); } G.add(bot);
    stream = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0032, 1, 8).translate(0, -.5, 0), std('#3f7fd8', .15)); G.add(stream); drops = makeDrops(G, 14, '#3f7fd8', .2); G.traverse(o => { o.userData.mv = 1; }); ctx.prep && ctx.prep(G); return true;
  }
  /* ---------- الغسالة شغالة: بتلف عند الاتنين بنفس الوقت ---------- */
  const W = () => obj().userData.wash, left = () => run && run.s === 'run' ? RUN - ((run.p || ctx.now()) - run.t) / 1000 : 0, state = () => !run ? '' : run.s === 'out' ? 'out' : left() > 0 ? 'run' : 'done';
  function fillDrum(ks) { inD.forEach(m => m.removeFromParent()); inD = []; const dm = W().dm; [...ks].forEach((k, i) => { const m = lump(k); m.position.set(Math.cos(i * 1.7) * .075, -.11 + (i % 2) * .05, .02 + (i - 1.5) * .05); m.rotation.set(i, i * 2, 0); m.scale.setScalar(.92); dm.add(m); inD.push(m); }); if (!suds) { suds = new THREE.Mesh(new THREE.CircleGeometry(.17, 30), std('#f4fbff', .4, 0, { transparent: true, opacity: 0, depthWrite: false, alphaMap: null })); suds.userData.mv = suds.userData.noBatch = 1; suds.position.set(0, D.y, .262); suds.renderOrder = 1; obj().add(suds); } }
  const LK = 'chWash'; let lp = 0, spin = 0, told = 0, led = '';
  function shared(k, v) { if (k !== 'wash') return; run = v && v.s && ctx.now() - v.t < 36e5 * 20 ? v : null; if (run && run.t !== told && state() !== 'run') told = run.t; if (!obj() || !obj().userData.wash) return; if (!run || run.s === 'out') { if (!B) fillDrum(''); } else if (!B && !inD.length) fillDrum(WEAR.map(w => w.k)); }
  function machine(dt) {
    if (!obj()) return; const w = W(), s = state(), on = s === 'run' && !run.p; if (on !== !!lp) { lp = on; on ? loopOn(LK, 'washer', { at: at(), far: 13 }) : loopOff(LK); if (!on) { obj().rotation.z = 0; if (suds) suds.material.opacity = 0; if (s === 'done' && told !== run.t) { told = run.t; sfx('ding', { at: at(), vol: .9 }); ctx.toast('الغسيل خلص 🧺 دوس على الغسالة عشان تطلّعه وتنشره', 3200); } } }
    const t = s + (run && run.p ? 'p' : '') + (on ? Math.ceil(left()) : ''); if (t !== led) { led = t; const m = w.sc.material; m.emissive.set(on ? '#2fae8a' : s === 'done' ? '#e0a020' : '#1b3f3a'); }
    if (!on) return; const e = RUN - left(), fast = e > RUN - 9 ? 1 : 0, dir = Math.sin(e * .55) > 0 ? 1 : -1, tgt = fast ? 17 : dir * 4.2; spin += (tgt - spin) * Math.min(1, dt * 1.6); w.dm.rotation.z += spin * dt; const T = performance.now() / 1000; obj().rotation.z = Math.sin(T * (fast ? 62 : 24)) * (fast ? .0045 : .0016);
    inD.forEach((m, i) => { const a = -w.dm.rotation.z - 1.57 + (fast ? w.dm.rotation.z + 1.57 + i * 1.57 : Math.sin(T * 2.3 + i * 1.6) * 1.1), r = fast ? .15 : .115 + Math.sin(T * 3 + i) * .03; m.position.set(Math.cos(a) * r, Math.sin(a) * r, .02 + (i - 1.5) * .045); m.rotation.x += dt * (fast ? 0 : 2); }); if (suds) suds.material.opacity = fast ? 0 : (run.f ? .72 : .38) + Math.sin(T * 3) * .05;
  }

  /* ================= اللعب ================= */
  function begin(seed) {
    const R = rng(seed * 77 + 3), odd = 'mrw'[Math.floor(R() * 3)]; G.visible = true; const o = WEAR.map(w => w.k), pos = [[-.07, .20, .06], [.08, .215, .03], [-.02, .24, -.05], [.03, .27, .05]].sort(() => R() - .5); fillDrum('');
    B = { seed, ph: 'load', t: 0, odd, it: [...o.map((k, i) => ({ k, st: 0, h: V(.40 + pos[i][0], pos[i][1], .60 + pos[i][2]) })), { k: odd, st: 0, h: V(.40 + (R() - .5) * .1, .165, .60) }], c: -1, hp: V(.3, .5, .62), hs: V(.3, .5, .62), lv: 0, fl: 0, door: 1, dr: 0, bt: 0 };
    for (const k in lamp) lamp[k].visible = false; B.it.forEach(q => { const m = lamp[q.k]; m.visible = true; m.position.copy(q.h); m.quaternion.identity(); m.rotation.set(R() * .5, R() * 6, R() * .5); q.p = q.h.clone(); }); cup.visible = bot.visible = stream.visible = false; bk.visible = true;
  }
  const cam = (port, a) => { const e = B && B.ph !== 'load' && B.ph !== 'shut' ? 1 : 0; return e ? { t: V(-.02, .80, .40), d: .62, p: .30, w: .27, h: .22 } : { t: V(.13, .42, .40), d: .92, p: .52, w: .40, h: .40 }; };
  // مستوى مايل بين السبت وفتحة الغسالة عشان الهدمة تمشي مع الصباع
  const plane = (p, out) => { const k = .42, t = (.36 + k * p.o.x - p.o.z) / (p.d.z - k * p.d.x); return out.copy(p.d).multiplyScalar(t).add(p.o); };
  const away = (p, q) => _b.copy(q).sub(p.o).cross(p.d).length();
  function down(p) {
    if (!B) return; dn = p; if (B.ph === 'load') { let b = -1, bd = .13; B.it.forEach((q, i) => { if (q.st) return; const d = away(p, q.p) + (i === 4 ? -.03 * !B.it.slice(0, 4).some(z => !z.st && z.h.y > .2) : -q.h.y * .15); if (d < bd) { bd = d; b = i; } }); if (b >= 0) { B.c = b; plane(p, B.hp); sfx('cloth', { at: at(), vol: .5 }); M.sess.sent(1); if (b === 4 && !B.seen) { B.seen = 1; M.sess.say(`لقيت ${ODD[B.odd][0]} ${ODD[B.odd][1]} طلّعه بره!`, 0); } } }
    else if (B.ph === 'pour') { if (B.pw) return; B.fl = 1; M.sess.sent(1); }
  }
  function move(p) { if (!B || !dn) return; if (B.c >= 0) { plane(p, B.hp); B.hp.y = Math.max(.12, B.hp.y); M.sess.sent(); } }
  function up(p, tap) {
    if (!B || !dn) return; const d = dn; dn = null;
    if (B.c >= 0) { const q = B.it[B.c], inn = Math.hypot(B.hp.x, B.hp.y - D.y) < .20, far = Math.hypot(B.hp.x - .40, B.hp.y - .22) > .2; if (inn) drop(B.c, 1); else if (B.c === 4 && far) drop(4, 2); else if (tap && B.c < 4) drop(B.c, 1); else if (tap) drop(4, 2); B.c = -1; if (!q.st) sfx('cloth2', { at: at(), vol: .3 }); M.sess.sent(1); return; }
    if (B.ph === 'shut') { if (tap || away(p, V(0, D.y, .33)) < .2) shut(); return; }
    if (B.ph === 'pour') { B.fl = 0; if (B.lv > .28) { B.pw = 1; B.t = 0; } M.sess.sent(1); return; }
    if (B.ph === 'btn' && away(p, V(BT.x, BT.y, D.z)) < .12) press();
  }
  function drop(i, st) { const q = B.it[i]; q.st = st; q.t = 0; q.f = lamp[q.k].position.clone(); sfx(i < 4 ? 'blanket' : 'clack', { at: at(), vol: .5 }); if (st === 1 && i === 4) { B.wet = 1; who && ctx.flyEmoji(who, '😱'); } if (B.it.slice(0, 4).every(q => q.st)) { const o = B.it[4]; if (!o.st) { o.st = 2; o.t = 0; o.f = lamp[o.k].position.clone(); } B.ph = 'shut'; B.t = 0; } }
  function shut() { B.ph = 'pour'; B.t = 0; B.door = 0; sfx('drawer', { at: at(), vol: .5 }); setTimeout(() => sfx('latch', { at: at(), vol: .7 }), 420); M.sess.sent(1); }
  function press() { B.ph = 'end'; B.t = 0; B.bt = 1; sfx('switch', { at: at() }); M.sess.buzz(14); M.sess.sent(1); const over = B.lv > .93 ? 1 : 0, bad = Math.abs(B.lv - .64), stars = cl(3 - (B.wet ? 1 : 0) - (over || bad > .22 ? 1 : 0), 1, 3); fillDrum(WEAR.map(w => w.k)); ctx.setShared('wash', { s: 'run', t: ctx.now(), f: over, p: B.wet || 0 }); if (B.wet) setTimeout(() => sfx('clack', { at: at() }), 900);
    setTimeout(() => M.sess && B && M.sess.done({ stars, head: stars === 3 ? 'اشتغلت ✨' : stars === 2 ? 'اشتغلت 👍' : 'اشتغلت 😅', text: B.wet ? `${ODD[B.odd][0]} اتغسل معاهم 😱` : over ? 'المسحوق كتير، الرغوة هتزيد 🫧' : bad > .22 ? 'المسحوق مش مظبوط على الخط' : 'نص دقيقة وتخلص، وبعدها تنشرها' }), 1700); }

  function tick(dt, mine) {
    if (!B) return; B.t += dt; const w = W(), dm = w.dm; B.hs.lerp(B.hp, Math.min(1, dt * (mine ? 30 : 9))); drops.tick(dt);
    B.it.forEach((q, i) => { const m = lamp[q.k]; if (!m.visible) return;
      if (B.c === i) { q.p.copy(B.hs); q.p.y += .01; m.position.lerp(q.p, Math.min(1, dt * 22)); const s = 1 + Math.sin(performance.now() / 130) * .02; if (i < 4) m.scale.set(.92, 1.15 * s, .92); else m.rotation.x += (.9 - m.rotation.x) * Math.min(1, dt * 6); }
      else if (!q.st) { q.p.lerp(q.h, Math.min(1, dt * 9)); m.position.copy(q.p); m.scale.setScalar(1); }
      else { q.t = Math.min(1, (q.t || 0) + dt * (q.st === 1 ? 2.6 : 2)); const k = sm(q.t), to = q.st === 1 ? _a.set(Math.cos(i * 1.7) * .07, D.y - .11 + (i % 2) * .05, .10 + (i - 1.5) * .045) : _a.set(.16, .872, .12); if (!q.f) q.f = m.position.clone(); m.position.lerpVectors(q.f, to, k); m.position.y += Math.sin(k * Math.PI) * (q.st === 1 ? .03 : .16); if (q.st === 1) m.position.z = q.t < .45 ? Math.max(m.position.z, .3) : m.position.z; else m.rotation.set(0, .4, 0); m.scale.setScalar(1 - (q.st === 1 && i < 4 ? .08 * k : 0)); if (q.st === 1 && B.ph === 'end') m.visible = false; } });
    if (ctx.light) { ctx.light.intensity = .9; ctx.light.position.copy(G.localToWorld(_a.set(.1, 1.5, 1.1))); }
    obj().userData.doorF = B.door; w.dr.position.z += ((D.z + (B.ph === 'pour' || (B.ph === 'btn' && B.t < .5) ? .13 : 0)) - w.dr.position.z) * Math.min(1, dt * 9); w.btn.position.z = D.z + .006 - (B.ph === 'end' && B.t < .25 ? .008 : 0);
    const pr = B.ph === 'pour'; cup.visible = bot.visible = pr; stream.visible = false; if (!pr) return;
    const arr = sm(B.pw ? 1 : B.t / .5), dump = B.pw ? sm((B.t - .35) / .4) : 0; cup.position.set(-.075 - .10 * dump, .80 + .03 * dump, .53 - .07 * dump).lerp(_a.set(-.2, .6, .7), 1 - arr); cup.rotation.set(0, 0, dump * 1.5);
    B.ti = (B.ti || 0) + ((B.fl ? 1 : 0) - (B.ti || 0)) * Math.min(1, dt * 12); const gone = B.pw ? sm(B.t / .4) : 0; bot.position.set(.075 + gone * .25, .995 - gone * .3, .53).lerp(_a.set(.25, .6, .7), 1 - arr); bot.rotation.set(0, 0, .75 + B.ti * 1.05 - gone * .7);
    if (B.fl && B.ti > .7) { B.lv = Math.min(1.12, B.lv + dt * .42); bot.localToWorld(_b.set(0, .128, 0)); G.worldToLocal(_b); const y = cup.position.y + .002 + .08 * Math.min(1, B.lv); stream.visible = true; stream.position.copy(_b); stream.scale.set(1, Math.max(.01, _b.y - y), 1); if ((B.gs = (B.gs || 0) - dt) < 0) { B.gs = .5; sfx('pour', { at: at(), vol: .35 }); } if (B.lv > 1 && Math.random() < .5) drops.add(cup.position.x + .036, cup.position.y + .08, cup.position.z, .1, .1, .1, .004, .6, .0); if (mine && Math.random() < .3) M.sess.sent(); }
    liq.scale.y = Math.max(.001, Math.min(1.04, B.lv) * (1 - dump)); liq.visible = B.lv > .01 && dump < .98; if (B.pw && B.t > .85) { B.pw = 0; if (B.ph === 'pour') { B.ph = 'btn'; B.t = 0; if (mine) { M.sess.sent(1); sfx('drawer', { at: at(), vol: .4 }); } } }
  }

  /* ================= الإيدين ================= */
  function pose(c, F, dt, mine) {
    if (!B || !G) return; const { f, D: Q, pole } = F, L = (x, y, z) => G.localToWorld(V(x, y, z)), T = []; c.clipAs = M.clip = ['load', 'shut'].includes(B.ph) ? 'crouch' : 'idle';   // بيقعد للسبت والباب، وبيقف للمسحوق والزرار: وهو قاعد الإزازة كانت بتدخل في راسه
    const rest = s => T.push([s, L(s === 'L' ? -.17 : .24, .40, .66), Q(s === 'L' ? .3 : -.3, .9, -.2), V(0, -1, 0), pole(s, -.2), .3]);
    if (B.ph === 'pour') { const cp = cup.position, qb = G.getWorldQuaternion(new THREE.Quaternion()).multiply(bot.quaternion);   // الإيد لافّة حوالين الإزازة نفسها، فبتميل معاها والصوابع بتفضل على وشها
      T.push(['L', L(cp.x - .024, cp.y + .032, cp.z - .004), Q(.25, 1, .12), Q(1, 0, .3), pole('L', -.3), .42]); T.push(['R', G.localToWorld(V(.022, -.012, -.004).applyQuaternion(bot.quaternion).add(bot.position)), V(-.3, 0, -1).applyQuaternion(qb), V(-1, 0, 0).applyQuaternion(qb), pole('R', -.2), .5]); }
    else if (B.ph === 'btn' || B.ph === 'end') { rest('L'); const k = B.ph === 'end' && B.t < .5 ? 0 : .10; T.push(['R', L(BT.x + .01, BT.y - .015, D.z + .115 + k), Q(-.05, 1, .05), V(0, -1, 0), pole('R', -.3), .62]); }
    else if (B.ph === 'shut') { rest('L'); T.push(['R', L(.17, .50, .56), Q(-.4, .9, .1), Q(-.8, -.2, 0), pole('R', -.3), .35]); }
    else { const p = B.hs, k = B.c >= 0; T.push(['R', k ? L(p.x + .035, p.y + .055, p.z + .02) : L(.33, .42, .70), Q(-.35, .75, -.55), Q(-.35, -.3, -.85).add(V(0, -.5, 0)), pole('R', -.1), k ? .62 : .3]); if (k && B.c < 4) T.push(['L', L(p.x - .075, p.y + .03, p.z + .035), Q(.5, .7, -.45), Q(.6, -.6, 0), pole('L', -.1), .5]); else rest('L'); }
    hold(c, f, T, .1, dt, mine && L(.05, .98, .98));
  }
  const PH = ['load', 'shut', 'pour', 'btn', 'end'];
  const enc = () => `${B.seed.toString(36)}:${PH.indexOf(B.ph)}${B.c < 0 ? '-' : B.c}${B.fl ? 1 : 0}${B.pw ? 1 : 0}${B.it.map(q => q.st).join('')}:${enc3(B.hp)}${enc1(B.lv / 1.2)}`;
  return Object.assign(M, {
    enc, obj: () => G || (build(), G), down, move, up, tick, pose, cam, warm: build, shared, machine, state, left: () => Math.max(1, Math.ceil(left())), run: () => run, held: () => !!(run && run.p),
    first: () => { M.seed = 40 + Math.floor(Math.random() * 1200); return M.seed.toString(36) + ':0-000000:' + enc3(V(.3, .5, .62)) + '0'; },
    open(c) { if (!build()) return false; who = c; if (!M.seed) M.first(); begin(M.seed); M.seed = 0; return true; },
    follow(c, s) { who = c; if (!build()) return; const [sd, a, h] = s.split(':'), seed = parseInt(sd, 36); if (!B || B.seed !== seed) begin(seed); const ph = PH[+a[0]]; if (ph !== B.ph) { if (ph === 'end') { B.bt = 1; fillDrum(WEAR.map(w => w.k)); } B.ph = ph; B.t = ph === 'pour' ? .3 : 0; B.door = PH.indexOf(ph) < 2 ? 1 : 0; } B.c = a[1] === '-' ? -1 : +a[1]; B.fl = +a[2]; if (+a[3] && !B.pw) { B.pw = 1; B.t = 0; } [...a.slice(4)].forEach((v, i) => { const q = B.it[i]; if (+v !== q.st) { q.st = +v; q.t = 0; q.f = lamp[q.k].position.clone(); } }); dec3(h, B.hp); B.lv = Math.max(B.lv, dec1(h[6]) * 1.2); },
    close() { if (B) { B = null; for (const k in lamp) lamp[k].visible = false; } who = null; dn = null; if (G) G.visible = false; if (obj()) { obj().userData.doorF = undefined; W().dr.position.z = D.z; } M.sess = null; if (ctx.light) ctx.light.intensity = 0; if (!run) fillDrum(''); },
    title: () => '🧺 الغسيل', prog: () => !B ? 0 : B.ph === 'load' ? B.it.slice(0, 4).filter(q => q.st).length * .14 : { shut: .56, pour: .66, btn: .86, end: 1 }[B.ph],
    hint: () => !B ? '' : { load: 'اسحب الهدوم من السبت وارميها جوه الغسالة', shut: 'اقفل الباب', pour: 'دوس واستمر عشان تصب لحد الخط الأحمر', btn: 'دوس على زرار التشغيل الأخضر', end: '' }[B.ph],
    _t: { get B() { return B; }, D, BT, get run() { return run; } },
  });
}
