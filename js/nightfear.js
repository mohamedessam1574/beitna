// 😨 مدير الرعب: بيختار الخضّة ووقتها ومين يشوفها. هدوء، وبعدين صوت، وبعدين حاجة تتحرك، والخضّات الكبيرة قليلة ومش في نفس المكان.
// صاحب الليلة بيختار ويبعت حدث «sc»، وكل جهاز بينفّذ اللي يخصه. حاجات (الصور، المراية، المانيكانات) كل جهاز بيعملها لوحده.
import * as THREE from 'three';
import * as TX from './nightsay.js?v=261';

const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rn = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];

export function makeFear(N) {
  const { ctx, map, view, prop, lady, snd, hud } = N, me = ctx.me(), I = map.I, S = () => N.S || {};
  const F = { stop: false }; let dead = 0; N.after(2500, () => lady.ghostOf());
  /* ---------- شايف؟ ---------- */
  const seeP = (p, x, z, a = .75) => map.clear(p.x, p.z, x, z) && Math.abs(wrap(Math.atan2(x - p.x, z - p.z) - p.yw)) < a;
  const inView = (x, z, a = .85) => view.angTo(x, 1.3, z) < a && map.clear(me.pos.x, me.pos.z, x, z);
  const busy = () => !!(N.cap || N.stuck || hud.pg || F.stop || S().end);

  /* ---------- النور يموت لحظة ---------- */
  function blink(ms, s) { dead = Math.max(dead, ms / 1000); if (s) { snd.my('nFlick', .8); snd.hush(ms / 1000 + 1.2); } else snd.my('nBuzz', .7); }

  /* ---------- الشبح: بيبان لواحد بس ---------- */
  let G = null;   // {m,x,z,ry,t,...}
  function ghost(o) {
    const c = lady.ghostOf(); if (!c.model) return false; if (G) hide(); G = { t: 0, sp: 0, ...o }; const L = G.mir ? 5 : 0; c.root.traverse(q => q.layers.set(L)); c.root.visible = true; c.place(G.x, G.z, G.ry); c._ps = null; c.nb.reset(); lady.pose(c, 3, { tilt: G.tilt ?? .4, reach: G.reach || 0, hunch: G.hunch ?? .25 }); c.mode = 'idle'; return true;
  }
  function hide() { const c = lady.ghostOf(); c.root.visible = false; if (N.ghLight) { N.ghLight = null; view.release(); } G = null; }
  function ghostTick(dt) {
    if (!G) return; const c = lady.ghostOf(), p = c.root.position; G.t += dt;
    if (G.to) { const dx = G.to[0] - p.x, dz = G.to[1] - p.z, d = Math.hypot(dx, dz); if (d < .1) { hide(); return; } p.x += dx / d * G.sp * dt; p.z += dz / d * G.sp * dt; c.yaw = c.targetYaw = Math.atan2(dx, dz); c.mode = 'walk'; }
    if (G.follow) { G.follow(p, c); }
    c.noApart = true; c.update(dt); lady.pose(c, dt, { tilt: G.tilt ?? .4, reach: G.reach || 0, hunch: G.hunch ?? .25, turn: G.look ? clamp(wrap(Math.atan2(me.pos.x - p.x, me.pos.z - p.z) - c.yaw), -1.3, 1.3) : 0, turnV: 3, down: .08, fast: G.fast, limp: G.to ? .8 : 0, eye: ctx.camera.position, jaw: G.jaw ? 1 : 0 });
    if (G.each) G.each(dt, p); if (G && G.dur && G.t > G.dur) { const f = G.end; hide(); f && f(); }
  }

  /* ---------- حبيبك المزيّف: شمعته لهبها أزرق، ومبيتنفسش ---------- */
  let K = null;
  function fake(x, z, ry) {
    const m = N.mate(); if (!m || K) return; const c = new ctx.Character({ g: m.g, look: m.data.look || {}, name: '' }); c.root.userData.hideTag = true; c.noApart = true; map.grp.add(c.root); const cn = view.candle(true); map.grp.add(cn); cn.visible = false; c.place(x, z, ry); K = { c, cn, t: 0, seen: 0, near: 0 };
  }
  function fakeOff(scare) {
    if (!K) return; const { c, cn } = K, x = c.root.position.x, z = c.root.position.z; map.grp.remove(c.root, cn); c.dispose(); K = null;
    if (scare) { blink(1500, 1); const m = N.mate(); N.after(500, () => { snd.ear('nWh', Math.random() < .5 ? -1 : 1, 1); }); N.after(1700, () => { if (N.dead) return; const real = m && map.room(m.char.pos.x, m.char.pos.z); hud.say(m ? `${ctx.esc(m.name)} ${m.g === 'f' ? 'لسه في' : 'لسه في'} ${{ liv: 'الصالة', kit: 'المطبخ', bed: 'أوضة النوم', bath: 'الحمام', sew: 'أوضة الخياطة', cor: 'الطرقة', hus: 'أوضة المكتب' }[real] || 'البيت'}. <em>دي مكانتش هي.</em>`.replace('دي مكانتش هي', m.g === 'f' ? 'دي مكانتش هي' : 'ده مكانش هو') : '', 4200); }); if (N.host()) lady.noise(x, z, 6, null); }
  }
  function fakeTick(dt) {
    if (!K) return; const { c, cn } = K, p = c.root.position; K.t += dt; if (!N.mate() || busy() || K.t > 55) { fakeOff(0); return; }
    if (c.model) { c.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); c.update(dt * .25); const f = V3(Math.sin(c.yaw), 0, Math.cos(c.yaw)), r = V3(-f.z, 0, f.x), a = V3(p.x, view.eyeH(c) - .31, p.z).addScaledVector(f, .42).addScaledVector(r, -.15), o = V3(); c.root.updateMatrixWorld(true); if (c.grab('L', a, f.clone().addScaledVector(r, .5), V3(0, 1, 0), V3(0, -1, 0).addScaledVector(r, -.5), .38) && c.palm('L', o, null)) { cn.position.copy(o).y += .015; cn.visible = true; } }
    const d = Math.hypot(me.pos.x - p.x, me.pos.z - p.z); if (inView(p.x, p.z)) K.seen += dt; if (d < 2.6 && K.seen > .4) { c.yaw = c.targetYaw = wrap(c.yaw + clamp(wrap(Math.atan2(me.pos.x - p.x, me.pos.z - p.z) - c.yaw), -dt * 1.6, dt * 1.6)); K.near += dt; } if (d < 1.35 || K.near > 2.2) fakeOff(1); else if (K.seen > .5 && !inView(p.x, p.z, 1.2) && K.t > 14) fakeOff(0);
  }

  /* ---------- المراية ---------- */
  let mirC = 0, mirL = -1e9; function mirrorTick(dt) {
    const b = I.bsink; if (!b || !S().dark || busy() || N.hide || G || mirC >= 2 || N.t - mirL < 150) return; const lx = map.local(b, 0, .7), d = Math.hypot(me.pos.x - lx[0], me.pos.z - lx[1]); if (d > 1.1 || view.angTo(b.x, 1.6, b.z) > .5) { mirT = 0; return; } if ((mirT += dt) < 1.6 || N.ladyD < 3) return;
    mirC++; mirL = N.t; mirT = 0; const f = map.local(b, .42, 2.0), fr = map.near(f[0], f[1], 1); snd.hush(3.2); let done = 0;
    N.after(900, () => { ghost({ mir: 1, x: me.pos.x + Math.sin(b.ry) * .85 + Math.cos(b.ry) * .34, z: me.pos.z + Math.cos(b.ry) * .85 - Math.sin(b.ry) * .34, ry: b.ry + PI, tilt: .5, dur: 5.5, each: (dt2, p) => { if (!done && G.t > .7) { done = 1; snd.my('nRiser', .7); snd.ear('nBreath', Math.random() < .5 ? -1 : 1, .9); } if (view.angTo(b.x, 1.6, b.z) > .95) { hide(); snd.my('nSting', .45); } } }); });
  } let mirT = 0;

  /* ---------- الصور بتتغير وإنت مش باصص ---------- */
  const PV = [['w0', 'w1', 'w3', 'w4'], ['f0', 's0', 'w4'], ['h0', 'w2', 'h0'], ['s0', 'f0', 'w1'], ['w0', 'w2', 'w4']], ph = [prop.wed, ...(prop.walls || [])].filter(Boolean).map((g, i) => ({ g, i, k: 0, t: rn(6, 20), w: g.getWorldPosition(V3()) }));
  function photoTick(dt) { if (!N.wingOpen()) return; const a = N.anger(); for (const p of ph) { const v = view.angTo(p.w.x, p.w.y, p.w.z) < 1.0 && Math.hypot(me.pos.x - p.w.x, me.pos.z - p.w.z) < 6; if (v) { p.s = 1; p.t = rn(5, 14); } else if (p.s && (p.t -= dt) <= 0) { p.s = 0; const L = PV[p.i % PV.length], n = Math.min(L.length - 1, Math.round(a * (L.length - 1) + rn(-.4, .7))); if (n !== p.k) { p.k = Math.max(0, n); p.g.userData.set(L[p.k]); } } } }
  /* ---------- المانيكانات بتلف ---------- */
  function formTick(dt) { if (!N.wingOpen() || !prop.forms) return; const near = map.room(me.pos.x, me.pos.z) === 'sew'; for (const f of prop.forms) { const fk = N.formK ? N.formK() : -1; if (fk >= 0 && prop.forms[fk] !== f) continue; const x = 0 + f.getWorldPosition(_v).x, z = _v.z; if (near && view.angTo(x, 1.2, z) > 1.05) { const to = Math.atan2(me.pos.x - x, me.pos.z - z); f.rotation.y = f.rotation.y + wrap(to - f.rotation.y) * Math.min(1, dt * 1.2); f.userData.mv = 1; } } } const _v = V3();

  /* ---------- اللي في الدرج ---------- */
  let jc = 0; F.jump = it => { if (jc >= 1 || Math.random() > .3 || busy() || (N.ladyD < 5)) return false; jc++; snd.hush(1.4); const c = map.near(me.pos.x - Math.sin(view.yaw) * 1.1, me.pos.z - Math.cos(view.yaw) * 1.1, 1); if (!map.clear(me.pos.x, me.pos.z, c[0], c[1])) return false; hud.say('فاضي…', 900); behind(c[0], c[1]); return true; };
  // واقفة وراك لما تلف
  function behind(x, z) {
    if (!ghost({ x, z, ry: Math.atan2(me.pos.x - x, me.pos.z - z), tilt: .5, look: 1, dur: 14, end: null, each(dt, p) { const d = Math.hypot(me.pos.x - p.x, me.pos.z - p.z); if (d > 2.6 || busy()) { if (!inView(p.x, p.z)) hide(); return; } if (!G.hit && view.angTo(p.x, 1.5, p.z) < .62) { G.hit = 1; G.t = 0; G.dur = .7; G.fast = 1; G.reach = .25; G.jaw = 1; snd.my('nSting', 1); view.shake = 1; try { navigator.vibrate && navigator.vibrate(160); } catch { } G.end = () => { N.ghLight = null; view.release(); blink(900); }; }
      if (G.hit) { const yw = Math.atan2(p.x - view.eye.x, p.z - view.eye.z); p.x = view.eye.x + Math.sin(yw) * .56; p.z = view.eye.z + Math.cos(yw) * .56; const c = lady.ghostOf(); c.yaw = c.targetYaw = c.root.rotation.y = yw + PI; const h = lady.bone(c, 'Head'), q = h ? h.getWorldPosition(V3()) : p; view.turn(q.x, (q.y || 1.5) + .05, q.z, 20); N.ghLight = { x: view.eye.x + Math.sin(yw) * .17, y: 1.18, z: view.eye.z + Math.cos(yw) * .17, i: .55, d: 2.4, c: '#dfe6e0', st: 1 }; } } })) return; N.after(700, () => snd.ear('nBreath', 0, .55));
  }

  /* ---------- الأحداث ---------- */
  const DO = {
    up(v) { let i = 0; const f = () => { if (i++ > 6 || F.stop) return; const k = i / 7; snd.at('nUp', { x: v.x + (v.x2 - v.x) * k, z: v.z + (v.z2 - v.z) * k }, 1, 13); if (i === 1) return N.after(5200, () => 0); }; f(); N.after(5600, () => { if (v.th) { snd.at('nThump', { x: v.x2, z: v.z2 }, .9, 13); view.shake = Math.max(view.shake, .15); } }); },
    ear(v) { snd.hush(4.2); const s = Math.random() < .5 ? -1 : 1; N.after(2400, () => { snd.ear('nBreath', s, 1); }); if (v.w) N.after(4300, () => { snd.ear('nWh', -s, .9); line(); }); },
    bolt() { view.bolt = 1; N.after(rn(500, 1400), () => snd.my('thunder', rn(.7, 1))); },
    flash1(v) { const g = ghost({ x: v.x, z: v.z, ry: v.ry, tilt: .5, look: 1, dur: .95 }); if (!g) return; view.bolt = 1.25; N.after(260, () => { snd.my('nSting', .8); snd.my('thunder', 1); }); },
    cross(v) { if (ghost({ x: v.x, z: v.z, ry: 0, to: [v.x2, v.z2], sp: 2.7, reach: .2, hunch: .6, tilt: .1, dur: 4 })) snd.at('nStepRun', v, 1, 14), N.after(330, () => snd.at('nStepRun', { x: (v.x + v.x2) / 2, z: (v.z + v.z2) / 2 }, 1, 14)); },
    behind(v) { behind(v.x, v.z); }, fake(v) { fake(v.x, v.z, v.ry); }, blink(v) { blink(v.ms, 1); if (v.br) N.after(v.ms * .55, () => snd.ear('nBreath', 0, 1)); },
    chair(v) { snd.at(v.pl ? 'nPlates' : 'nDrag', v, .95, 15); }, chime() { snd.at('nChime', { x: 7.5, z: -3 }, .9, 20); }, sew() { N.sewOn = 1; ctx.loopOn('nt_sw2', 'n_sew', { at: { x: 3.4, z: -3.3 }, far: 13, vol: 1 }); N.after(rn(4200, 7000), () => { N.sewOn = 0; ctx.loopOff('nt_sw2', .08); snd.hush(2); }); },
    sob(v) { snd.at('nSob', v, 1, 13); }, wh(v) { snd.at('nWh', v, 1, 12); line(); }, neck() { snd.hush(5); N.after(900, () => snd.ear('nBreath', 0, .8)); }, tap(v) { let i = 0; const f = () => { if (i++ < 3) { snd.at('knock', v, .5, 9); N.after(620, f); } }; f(); },
  };
  let li = -1; const line = () => { if (N.voiced && N.t - N.voiced < 9 && !hud.pg) { N.voiced = 0; hud.say('«سامعاك…»', 2400); return; } const c = S().ch || 1, L = c === 1 ? TX.NAAMA.first : TX.NAAMA[S().coat === N.uid ? 'hus' : 'str'].near; let i; do i = Math.random() * L.length | 0; while (i === li && L.length > 1); li = i; if (!hud.pg) hud.say(L[i], 2600); };

  /* ---------- المدير (صاحب الليلة) ---------- */
  let T = rn(9, 14), big = 0, bigT = 60, used = {}, chW = 0, lkT = 60;
  const PT = [[-4.4, 1.2], [-1.2, 5.1], [2, 5.1], [5.6, 1.4], [5.9, 5], [1, 1], [-5, -1.2], [-2.2, -3], [1, -2.2]];
  const pts = () => [...PT, ...(N.wingOpen() ? [[5.5, -1], [5.5, -5], [4.1, -3.6], [7, -2.2]] : [])].map(p => map.near(p[0], p[1]));
  const send = (k, u, d = {}) => N.ev('sc', { s: k, u: u || null, ...d });
  function direct(dt) {
    const s = S(), c = s.ch || 1, st = s.st || 0; if (chW !== c) { chW = c; big = 0; T = rn(10, 16); } if (F.stop || s.end || !s.dark || (c === 3 && st === 2)) return; bigT -= dt; lkT -= dt; if (['chase', 'act'].includes(lady.W.m)) { T = Math.max(T, 5); return; } if ((T -= dt) > 0) return;
    const P = N.players().filter(p => !p.cap), a = N.anger(), two = P.length > 1; if (!P.length) { T = 5; return; } const p = pick(P), q = P.find(o => o !== p), Q = pts(), off = Q.filter(o => !map.clear(p.x, p.z, o[0], o[1])), LW = lady.W, on = LW.m !== 'off' && LW.m !== 'away', lad = o => !on || Math.hypot(o[0] - LW.x, o[1] - LW.z) > 4;
    const L = [], add = (k, w, f) => { if (w > 0) L.push({ k, w: w / (1 + (used[k] || 0) * 1.3), f }); };
    add('up', 1.4, () => { const o = pick(Q); send('up', null, { x: p.x, z: p.z, x2: o[0], z2: o[1], th: Math.random() < .4 }); });
    add('ear', p.hid ? 1.5 : 1.3, () => send('ear', p.uid, { w: Math.random() < .3 + a * .4 }));
    add('bolt', .9, () => send('bolt'));
    if (off.length) { add('chair', 1.2, () => { const o = pick(off), t = I.table; const pl = s.tset && t && !map.clear(p.x, p.z, t.x, t.z) && Math.random() < .5; send('chair', null, pl ? { x: t.x, z: t.z, pl: 1 } : { x: o[0], z: o[1] }); }); add('sob', c > 1 ? .6 : .15, () => { const o = pick(off); send('sob', null, { x: o[0], z: o[1] }); }); }
    const D = Object.values(map.doors).filter(d => !d.hard && d.id !== 'front' && (N.wingOpen() || !['baby', 'sew', 'hus'].includes(d.id)) && P.every(o => Math.hypot(o.x - d.x, o.z - d.z) > 1.4));
    { const cl = D.filter(d => !d.want && Math.hypot(d.x - p.x, d.z - p.z) < 6.5); if (cl.length) add('door', .7, () => { const d = pick(cl); N.door(d.id, 1, { creak: 1, sp: .33, side: Math.random() < .5 ? 1 : -1 }); }); const o = D.filter(d => d.want); if (o.length) add('slam', .8, () => N.door(pick(o).id, 0, { sp: 5 })); }
    if (on === false || a > .2) add('wh', .8 + a, () => { const o = map.near(p.x - Math.sin(p.yw) * 1.4, p.z - Math.cos(p.yw) * 1.4, 1); send('wh', p.uid, { x: o[0], z: o[1] }); });
    if (p.lit || (q && q.lit)) add('blink', .5 + a * .9, () => N.ev('blink', { ms: rn(1300, 2300 + a * 2200) | 0, s: 1, br: Math.random() < .5 ? 1 : 0 }));
    if (N.wingOpen()) { if (map.room(p.x, p.z) !== 'sew') add('sew', .8, () => send('sew')); add('chime', c > 1 ? .4 : 0, () => send('chime')); }
    if (I.window || 1) add('tap', .5, () => { const o = pick(off.length ? off : Q); send('tap', null, { x: o[0], z: o[1] }); });
    // بيفرّقوا بينكم: باب بيتقفل ويتزنق
    if (two && q && lkT <= 0) { const d = D.find(d2 => d2.want && map.cross(p.x, p.z, q.x, q.z, d2.seg)) || D.find(d2 => map.room(p.x, p.z) !== map.room(q.x, q.z) && d2.want && (map.room(p.x, p.z) === R[d2.id] || map.room(q.x, q.z) === R[d2.id])); if (d) add('split', 3.2, () => { lkT = rn(110, 170); N.door(d.id, 0, { sp: 5 }); N.after(700, () => { N.set('lk/' + d.id, 1); }); N.after(2600, () => send('ear', p.uid, { w: 1 })); }); }
    // الكبار
    const cap = [0, 1, 3, 3][c]; if (big < cap && bigT <= 0) {
      const bk = map.near(p.x - Math.sin(p.yw) * 1.15, p.z - Math.cos(p.yw) * 1.15, 1), B = f => () => { big++; bigT = rn(70, 130); f(); };
      if (!p.hid && lad(bk) && map.clear(p.x, p.z, bk[0], bk[1]) && Math.hypot(bk[0] - p.x, bk[1] - p.z) < 1.7 && !seeP(p, bk[0], bk[1], 1.3) && (!q || !seeP(q, bk[0], bk[1]))) add('behind', 1.3, B(() => send('behind', p.uid, { x: +bk[0].toFixed(2), z: +bk[1].toFixed(2) })));
      const far = Q.filter(o => seeP(p, o[0], o[1], .55) && Math.hypot(o[0] - p.x, o[1] - p.z) > 2.6 && lad(o)); if (far.length && !p.hid) add('flash1', 1.1, B(() => { const o = pick(far); send('flash1', p.uid, { x: o[0], z: o[1], ry: +Math.atan2(p.x - o[0], p.z - o[1]).toFixed(2) }); }));
      if (!p.hid) for (const o of Q) { if (!lad(o) || map.clear(p.x, p.z, o[0], o[1])) continue; const r = Q.find(z => z !== o && map.clear(o[0], o[1], z[0], z[1]) && !map.clear(p.x, p.z, z[0], z[1]) && [.35, .5, .65].some(k => seeP(p, o[0] + (z[0] - o[0]) * k, o[1] + (z[1] - o[1]) * k, .6))); if (r && straight(o, r)) { add('cross', 1.4, B(() => send('cross', p.uid, { x: o[0], z: o[1], x2: r[0], z2: r[1] }))); break; } }
      if (two && q && Math.hypot(p.x - q.x, p.z - q.z) > 4 && !map.clear(p.x, p.z, q.x, q.z) && !p.hid) { const o = off.filter(o2 => Math.hypot(o2[0] - q.x, o2[1] - q.z) > 3.5 && Math.hypot(o2[0] - p.x, o2[1] - p.z) < 8 && lad(o2))[0]; if (o) add('fake', 2.2, B(() => send('fake', p.uid, { x: o[0], z: o[1], ry: +(Math.atan2(o[0] - p.x, o[1] - p.z)).toFixed(2) }))); }
      if (!on && !p.hid) add('peek', .9, B(() => F.peek(p)));
    }
    let w = Math.random() * L.reduce((x, o) => x + o.w, 0), o = L[0]; for (const e of L) { if ((w -= e.w) <= 0) { o = e; break; } } if (!o) { T = 6; return; } for (const k in used) used[k] *= .72; used[o.k] = (used[o.k] || 0) + 1.6; F.last = o.k; o.f(); T = rn(13, 30) * (1.25 - a * .55);
  }
  const R = { bed: 'bed', bath: 'bath', baby: 'cor', sew: 'sew', hus: 'hus' };
  const straight = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .2); for (let i = 1; i < n; i++) if (!map.grid.freeAt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  // مستخبية ورا حرف الباب ومطلّعة راسها بس
  function doorPeek(p, P) {
    const L = []; for (const k in map.doors) { const d = map.doors[k]; if (d.hard || d.a < .75 || k === 'front') continue; const ax = d.ax === 'x', sd = ax ? Math.sign(d.z - p.z) || 1 : Math.sign(d.x - p.x) || 1, D = Math.hypot(d.x - p.x, d.z - p.z); if (D < 2.6 || D > 8 || (ax ? p.x > d.x + .5 : p.z > d.z + .5) || !map.clear(p.x, p.z, d.x - (ax ? 0 : sd * .3), d.z - (ax ? sd * .3 : 0))) continue;
      for (const t of [1]) { const o = t * (d.len / 2 + .10), x = d.x + (ax ? o : sd * .42), z = d.z + (ax ? sd * .42 : o), ix = d.x + (ax ? o * .6 : sd * .62), iz = d.z + (ax ? sd * .62 : o * .6); if (!map.grid.freeAt(ix, iz) || P.some(q => Math.hypot(q.x - x, q.z - z) < 2.4)) continue; const ry = Math.atan2(p.x - x, p.z - z), r = [-Math.cos(ry), Math.sin(ry)], w = ax ? -t * r[0] : -t * r[1]; L.push({ x, z, ry, lean: .62 * (Math.sign(w) || 1), s: seeP(p, d.x, d.z, .6) ? 0 : 1 }); } }
    return L.sort((a, b) => a.s - b.s)[0] || null;
  }
  // واقفة في آخر المكان، والنور يرعش… وتختفي
  let pk = 0; F.peek = p => { if (!N.host() || lady.W.m !== 'off') return; const P = N.players(); p = p || P[0]; const c = pts().filter(o => Math.hypot(o[0] - p.x, o[1] - p.z) > 3.4 && map.clear(p.x, p.z, o[0], o[1]) && P.every(q => Math.hypot(o[0] - q.x, o[1] - q.z) > 3)).sort((a, b) => (seeP(p, a[0], a[1], .5) ? 1 : 0) - (seeP(p, b[0], b[1], .5) ? 1 : 0)); const o = c[0]; const dp = Math.random() < .65 && doorPeek(p, P); if (!o && !dp) return; if (dp) lady.put(dp.x, dp.z, dp.ry, 'act', { raw: 1, lean: dp.lean }); else lady.put(o[0], o[1], Math.atan2(p.x - o[0], p.z - o[1]), 'act'); snd.hush(2); pk = 12; };
  function peekTick(dt) { if (pk <= 0) return; pk -= dt; const W = lady.W; if (W.m !== 'act') { pk = 0; return; } const P = N.players(), s = P.some(p => seeP(p, W.x, W.z, .5)); if (s && pk > 1.6) pk = 1.6; if (P.some(p => Math.hypot(p.x - W.x, p.z - W.z) < 2.6) && pk > .3) pk = .3; if (pk <= .3 && !W.pb) { W.pb = 1; N.ev('blink', { ms: 1300, s: 1 }); } if (pk <= 0) N.after(500, () => { W.pb = 0; if (W.m === 'act') lady.off(); }); }

  // صوت نفَس معاك جوه الدولاب، والرعد
  let hidT = 0, bo = rn(20, 40), won = 0, wT = rn(25, 45); const wasH = {};
  F.onEv = v => { if (v.k === 'blink') { blink(v.ms, v.s); if (v.br) N.after(v.ms * .5, () => snd.ear('nBreath', 0, .9)); } if (v.k === 'sc' && DO[v.s] && (!v.u || v.u === N.uid) && !F.stop) { if (['behind', 'fake', 'flash1', 'cross', 'neck'].includes(v.s) && busy()) return; DO[v.s](v); } if (v.k === 'catch' || v.k === 'fin') { if (G) hide(); if (K) fakeOff(0); } };
  F.tick = dt => {
    if (dead > 0) dead -= dt; N.fdead = dead > 0; if (F.stop && dead <= 0 && N.keepDark) N.fdead = true; if (N.host()) { direct(dt); peekTick(dt); } ghostTick(dt); fakeTick(dt); mirrorTick(dt); photoTick(dt); formTick(dt);
    if (S().dark && !F.stop && (bo -= dt) <= 0) { bo = rn(38, 90); DO.bolt(); }
    if (N.hide) { hidT += dt; if (hidT > 9 && N.ladyD > 5 && !N._ins && Math.random() < dt * .05) { N._ins = 1; snd.hush(3); N.after(1700, () => { if (N.hide) { snd.ear('nBreath', 1, .9); N.after(1900, () => N.hide && hud.say('إنت مش لوحدك جوه…', 2400)); } }); } } else hidT = 0;
    // وهي قريبة وبتدوّر: كلامها بيتسمع
    if (lady.W.m === 'walk' || lady.W.m === 'search') { if (N.ladyD < 5.5 && (wT -= dt) <= 0) { wT = rn(16, 34); snd.at('nWh', lady.C.root.position, .9, 9); line(); } }
  };
  // ضلها في الصورة بس: الكاميرا القديمة بتشوفه وعينك لأ
  F.shadow = o => { if (o) ghost({ mir: 1, hunch: .3, tilt: .35, dur: 4, ...o }); else if (G && G.mir) hide(); };
  F.dispose = () => { ctx.loopOff('nt_sw2', .1); if (K) fakeOff(0); G = null; };
  F.dbg = { DO, get G() { return G; }, get K() { return K; }, set T(v) { T = v; }, get T() { return T; }, used, blink };
  return F;
}
