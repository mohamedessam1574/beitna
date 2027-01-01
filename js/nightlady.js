// 👵 الست نعمة: شكلها ومشيتها، وعقلها (بتمشي وتسمع وتشوف وتدوّر وتجري وبتتعلم أماكن الاستخباء). جهاز واحد بيحرّكها والتاني بيتفرج.
import * as THREE from 'three';
import { nightBody, preload, dropMaps } from './nightbody.js?v=261';
import { pose, boneOf } from './nightmove.js?v=261';

const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), D2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const _e = V3();

export function makeLady(N) {
  const { ctx } = N, map = N.map, G = map.grid;
  preload().catch(() => { });
  const make = () => { const c = new ctx.Character({ g: 'f', look: { model: 'rb_f_2', outfit: 'home' }, name: '' }); c.root.userData.hideTag = true; c.speed = 1; c.root.scale.setScalar(1.05); c.nb = nightBody(c); c.root.visible = false; map.grp.add(c.root); return c; };
  const C = make(), all = [C]; let ghost = null;
  const ghostOf = () => ghost || (all.push(ghost = make()), ghost);
  const ready = () => new Promise(r => { const t0 = performance.now(), f = () => (C.model && C.nb.on) || performance.now() - t0 > 15000 ? r() : setTimeout(f, 60); f(); });

  const bone = boneOf;

  /* ---------- العقل (عند صاحب الليلة بس) ---------- */
  const W = { m: 'off', x: 0, z: -3, ry: 0, sp: 0, tg: null, t: 0, ph: 0 };   // الحالة اللي بتتبعت
  let wind = 0; let path = null, goalK = '', repT = 0, seeT = {}, lost = 0, mem = {}, list = [], heard = null, waitT = 0, doorW = 0, lastSeen = null, pubT = 0, hum = 0, stillT = 0, cool = 0, stuck = 0, lp = { x: 0, z: 0 };
  const lvl = () => N.anger();   // 0..1
  const PTS = () => [[-4.4, 1.2], [-1.2, 5.1], [2, 5.1], [5.6, 1.4], [5.9, 5], [1, 1], [-5, -1.2], [-2.2, -3], [1, -2.2], ...(N.wingOpen() ? [[5.5, -1], [5.5, -5], [4.1, -3.6], [7, -2.2]] : [])].map(p => map.near(p[0], p[1]));
  let pts = null, ptI = 0;
  // الأبواب المقفولة مش بتوقّفها، بس بتاخد وقت فيها: شبكتها هي مفتوحة، والباب نفسه بيوقفها لحد ما تفتحه
  const G0 = Object.create(Object.getPrototypeOf(G)); G0.min = G.min; G0.cell = G.cell; G0.n = G.n;
  function sync() { G0.block = new Uint8Array(G.block); for (const k in map.doors) { const d = map.doors[k]; if (d.bl && !d.hard) { const w = d.ax === 'x' ? d.len : .3, h = d.ax === 'x' ? .3 : d.len; G0.unblockRect(d.x, d.z, w, h, 0, .05); } } }
  const find = (x, z) => { sync(); const p = G0.find(W.x, W.z, x, z); path = p && p.length > 1 ? p.slice(1) : null; return !!path; };
  function step(dt, sp0) {
    // مشي مش منتظم: خطوة بسرعة، وبعدها الرجل التانية بتتجر
    const q = (W.ph * (W.m === 'chase' ? 1.7 : .82)) % 1, sp = sp0 * (W.m === 'chase' ? 1 + .22 * Math.sin(q * PI * 2) : q < .42 ? 1.55 : .6);
    W.sp = 0; if (!path || !path.length) return true;
    const [tx, tz] = path[0], dx = tx - W.x, dz = tz - W.z, d = Math.hypot(dx, dz);
    // باب مقفول في السكة: بتقف قدامه، تهز الأكرة، وتفتحه بالراحة
    for (const k in map.doors) {
      const o = map.doors[k]; if (o.a > .75 || o.hard || Math.hypot(W.x - o.x, W.z - o.z) > 1.05) continue;
      let ax = W.x, az = W.z, hit = false; for (let i = 0; i < Math.min(3, path.length); i++) { if (map.cross(ax, az, path[i][0], path[i][1], o.seg)) hit = true; [ax, az] = path[i]; } if (!hit) continue;
      const a = Math.atan2(o.x - W.x, o.z - W.z); W.ry = wrap(W.ry + clamp(wrap(a - W.ry), -6 * dt, 6 * dt));
      if (!o.want) { if (!doorW) N.ev('rattle', { d: k }); doorW += dt; if (doorW > (W.m === 'chase' ? 1.5 - lvl() * .5 : 2.2) * (o.lk ? 2.2 : 1)) { doorW = 0; if (o.lk) N.set('lk/' + k, null); N.door(k, 1, { from: { x: W.x, z: W.z }, creak: 1, sp: W.m === 'chase' ? 2.6 : 1 }); } }
      return false;
    }
    const s = sp * dt; if (d <= s) { W.x = tx; W.z = tz; path.shift(); W.sp = sp; return !path.length; }
    // لفّة بالراحة ومشي في اتجاه وشها
    const ty = Math.atan2(dx, dz), dy = wrap(ty - W.ry), tr = W.m === 'chase' ? 9 : 4.2; W.ry = wrap(W.ry + clamp(dy, -tr * dt, tr * dt)); const f = Math.max(.12, Math.cos(clamp(dy, -PI / 2, PI / 2))); W.x += dx / d * s * f; W.z += dz / d * s * f; W.sp = sp * f; return false;
  }
  // تشوف؟ على قد نوره وبعده واتجاه وشها
  function sees(p) {
    if (p.hid || p.cap || (N.safeU && N.safeU() === p.uid)) return 0; const dx = p.x - W.x, dz = p.z - W.z, d = Math.hypot(dx, dz), a = Math.abs(wrap(Math.atan2(dx, dz) - W.ry)); const R = p.lit ? 8.5 : p.cn ? 5.6 : 3.1; if (d > R || (a > 1.05 && d > 1.1)) return 0; if (!map.clear(W.x, W.z, p.x, p.z)) return 0; return d < 1.3 ? 9 : clamp(1.5 - d / R, .3, 1.4) * (1 + lvl());
  }
  const go = (m, o = {}) => { W.m = m; W.t = 0; W.lean = 0; path = null; repT = 0; doorW = 0; Object.assign(W, o); };
  // حد عمل صوت: (مكان، بُعد السمع)
  function noise(x, z, R, who) { if (!N.host() || ['off', 'act', 'creep'].includes(W.m)) return; if (W.m === 'away') { if (R > 4) { awayT = Math.min(awayT, 1.4); pend = { x, z, who, d: 3 }; } return; } const d = Math.hypot(x - W.x, z - W.z) * (map.clear(W.x, W.z, x, z) ? 1 : 1.35); if (d > R * (1 + lvl() * .35)) return; if (W.m === 'chase') { if (W.tg === who) lastSeen = { x, z }; return; } heard = { x, z, who, d }; }
  function learn(id) { mem[id] = (mem[id] || 0) + 1; N.set('mem/' + id, mem[id]); }
  function startChase(p) { const again = W.m === 'chase'; go('chase', { tg: p.uid }); lost = 0; lastSeen = { x: p.x, z: p.z }; if (!again) { N.ev('spot', { u: p.uid }); cool = 0; wind = 1.25 - lvl() * .35; } }
  const spotsNear = q => N.spots().map(s => ({ s, d: Math.hypot(s.x - q.x, s.z - q.z) - (mem[s.id] || 0) * 2.6 * (.5 + lvl()) })).filter(o => o.d < 4.5).sort((a, b) => a.d - b.d).map(o => o.s);
  let chk = null;
  /* بتقرّب من غير ما تحس: مبتتحركش وإنت باصص، وكل ما تبص بعيد أو النور يرعش تلاقيها أقرب. من غير دندنة ولا خطوة */
  const watch = (p, x, z, a = .82) => !p.hid && map.clear(p.x, p.z, x, z) && (Math.hypot(x - p.x, z - p.z) < .5 || Math.abs(wrap(Math.atan2(x - p.x, z - p.z) - p.yw)) < a);
  let cr = null, crT = 24;
  /* بتتسمع ومتتشافش: وهي بتلف في البيت، لو حد هيشوفها بتبقى مش هناك. الخطوة بتقف، وترجع تتسمع من مكان تاني */
  let chT = -999, pend = null, sawT = -60, swT = 0, awayT = 0; const gap = () => [0, 100, 75, 45][N.S.ch || 1] * (1.2 - lvl() * .5);
  const open = (P, x, z) => P.some(p => !p.hid && !p.cap && map.clear(p.x, p.z, x, z) && Math.hypot(p.x - x, p.z - z) < 11);
  function slip(sec) { awayT = sec; go('away', { sp: 0 }); pub(0, 1); }
  function back(P) { const t = P[Math.random() * P.length | 0]; const L = PTS().filter(q => !open(P, q[0], q[1]) && P.every(p => Math.hypot(q[0] - p.x, q[1] - p.z) > 2.6)); if (!L.length || !t) return false; const w = q => Math.abs(Math.hypot(q[0] - t.x, q[1] - t.z) - 5) + Math.random() * 3.5; const q = L.sort((a, b) => w(a) - w(b))[0]; W.x = q[0]; W.z = q[1]; W.ry = Math.random() * 6; pts = null; go('walk'); if (pend) { heard = pend; pend = null; } pub(0, 1); return true; }
  function creepAt(P) {
    const f = P.filter(p => !p.hid && !p.cap), p = f[Math.random() * f.length | 0]; if (!p || P.some(q => watch(q, W.x, W.z, 1.1))) return false;
    const L = PTS().filter(q => { const d = Math.hypot(q[0] - p.x, q[1] - p.z); return d > 3.6 && d < 9 && !P.some(o => watch(o, q[0], q[1], 1.05) || Math.hypot(q[0] - o.x, q[1] - o.z) < 3.4) && map.clear(p.x, p.z, q[0], q[1]); }), q = L[Math.random() * L.length | 0]; if (!q) return false;
    go('creep', { tg: p.uid, x: q[0], z: q[1], ry: Math.atan2(p.x - q[0], p.z - q[1]), sp: 0 }); cr = { u: 0, s: 0, n: 0, f: 0, w: 1 + Math.random() * 1.5 }; pub(0, 1); return true;
  }
  function closer(p, P, m, blind) { if (!find(p.x, p.z)) return false; let l = m, x = W.x, z = W.z, ok = null; for (const [px, pz] of path) { while (l > 0) { const d = Math.hypot(px - x, pz - z); if (d < .02) break; const s = Math.min(d, l, .3); x += (px - x) / d * s; z += (pz - z) / d * s; l -= s; if (Math.hypot(x - p.x, z - p.z) < 1.85) { l = 0; break; } if (blind || !P.some(o => watch(o, x, z, 1.0))) ok = [x, z]; } if (l <= 0) break; } path = null; if (!ok) return false; W.x = ok[0]; W.z = ok[1]; W.ry = Math.atan2(p.x - W.x, p.z - W.z); pub(0, 1); return true; }
  function creep(dt, P) {
    const p = P.find(q => q.uid === W.tg); W.sp = 0; if (!cr) cr = { u: 0, s: 0, n: 0, f: 0, w: 1 }; if (!p || p.cap) { go('walk'); return; } if (p.hid) { go('hear', { hx: p.x, hz: p.z }); return; }
    const d = D2(p, W), see = P.some(q => watch(q, W.x, W.z)); if (see) { cr.s += dt; cr.u = 0; } else { cr.u += dt; cr.s = 0; W.ry = Math.atan2(p.x - W.x, p.z - W.z); }
    if (d < 1.55 && see && cr.s > .35) { startChase(p); return; }
    if (d < 2.45) {   // وصلت وراك
      if (!cr.e) { cr.e = .01; N.ev('sc', { s: 'neck', u: p.uid }); } cr.e += dt; if (cr.s > .75) { if (Math.random() < .4 + lvl() * .45) startChase(p); else N.vanish(12); return; } if (cr.e > 8) { N.vanish(10); } return;
    }
    if (!see) { if (cr.u > cr.w) { cr.w = .8 + Math.random() * 1.4; cr.u = 0; if (closer(p, P, 1.1 + Math.random() * .8)) cr.n++; } }
    else if (cr.s > 2.3 + Math.random() * 2 && cr.f < 3) { cr.f++; cr.s = 0; N.ev('blink', { ms: 520, s: 0 }); N.after(230, () => W.m === 'creep' && closer(p, P, 1.5 + Math.random() * .7, 1)); }
    else if (cr.s > 4.5) { if (Math.random() < .3 + lvl() * .5) startChase(p); else N.vanish(10); return; }
    if (W.t > 55) N.vanish(8);
  }
  function think(dt) {
    const P = N.players(); W.t += dt; W.ph += dt; if (W.m !== 'off' && W.m !== 'away' && P.some(q => watch(q, W.x, W.z, .6))) sawT = N.t; if (W.m === 'off' || W.m === 'act') return; if (W.m === 'away') { if ((awayT -= dt) <= 0 && !back(P)) awayT = 2; return; } if (W.m === 'creep') { creep(dt, P); return; }
    // شايفة حد؟
    let best = null, bs = 0; for (const p of P) { const s = sees(p); seeT[p.uid] = clamp((seeT[p.uid] || 0) + (s ? s * dt * 1.7 : -dt * .8), 0, 1.2); if (s && seeT[p.uid] > bs) { bs = seeT[p.uid]; best = p; } }
    if (W.m === 'chase') chT = N.t; else if (best && bs > .85 && cool <= 0) {
      // مش كل مرة بتجري: ساعات تلمحها على الباب وبس، وبعدها مش هناك
      if (N.t - chT > [0, 110, 80, 45][N.S.ch || 1] * (1.2 - lvl() * .5) || best.vc || D2(best, W) < 1.6) { startChase(best); return; } cool = 6; W.sp = 0; path = null; go('act'); N.after(700, () => { if (W.m !== 'act') return; N.ev('blink', { ms: 900, s: 1 }); N.after(330, () => W.m === 'act' && slip(12 + Math.random() * 14)); }); return;
    }
    cool = Math.max(0, cool - dt);
    if (heard && W.m !== 'chase') { const h = heard; heard = null; const f = W.m === 'hear'; go('hear', { hx: h.x, hz: h.z }); if (N.t - (N._he || -99) > 9) { N._he = N.t; N.ev('hear', {}); } if (f) { waitT = .15; return; } waitT = .9; }
    if (W.m === 'walk' || W.m === 'still') {
      const o = open(P, W.x, W.z); if (o && !P.some(q => watch(q, W.x, W.z, 1.0))) { slip(3 + Math.random() * 7); return; }
      if (o) { if ((swT += dt) > 1.3) { swT = 0; N.ev('blink', { ms: 900, s: 1 }); N.after(330, () => { if (W.m === 'walk' || W.m === 'still') slip(9 + Math.random() * 12); }); } } else swT = 0;
    }
    if (W.m === 'still') { W.sp = 0; if (W.t > (W.dur || 14)) go('walk'); return; }
    if (W.m === 'walk') {
      if ((crT -= dt) <= 0) { crT = 3; if (N.t - sawT > gap() && creepAt(P)) { crT = 34 + Math.random() * 30 - lvl() * 14; return; } }
      if (!pts || !pts.length) { pts = PTS(); }
      if (!path) { const near = P.filter(p => !p.cap), t = near[Math.random() * near.length | 0], c = pts.map(q => ({ q, w: Math.random() * 6 + (t && Math.random() < .35 + lvl() * .4 ? Math.hypot(q[0] - t.x, q[1] - t.z) * .8 : 0) - Math.min(3, Math.hypot(q[0] - W.x, q[1] - W.z)) * .8 })).sort((a, b) => a.w - b.w); if (!find(...c[0].q)) { pts = PTS(); return; } if (Math.random() < .3 && W.t > 8) { go('still', { dur: 5 + Math.random() * 9 }); return; } }
      if (step(dt, .72 + lvl() * .38)) path = null;
    } else if (W.m === 'hear') {
      if ((waitT -= dt) > 0) { W.sp = 0; const a = Math.atan2(W.hx - W.x, W.hz - W.z); W.ry = wrap(W.ry + clamp(wrap(a - W.ry), -3 * dt, 3 * dt)); return; }
      if (!path && !find(W.hx, W.hz)) { go('walk'); return; } if (step(dt, 1.05 + lvl() * .5)) { list = Math.random() < .45 + lvl() * .4 ? spotsNear({ x: W.hx, z: W.hz }).slice(0, 1 + (Math.random() * 2 | 0)) : []; chk = null; go('search'); }
    } else if (W.m === 'search') {
      // بتدوّر في أماكن الاستخباء، واللي اتكرر بتبدأ بيه
      if (!chk) { if (W.t < 1.4) { W.sp = 0; W.ry = wrap(W.ry + Math.sin(W.t * 2.2) * dt * 1.6); return; } chk = list.shift(); if (!chk) { go('walk'); return; } if (!find(chk.ox, chk.oz)) { chk = null; return; } }
      if (path && path.length) { step(dt, 1.0 + lvl() * .35); waitT = 0; return; }
      W.sp = 0; const a = Math.atan2(chk.x - W.x, chk.z - W.z); W.ry = wrap(W.ry + clamp(wrap(a - W.ry), -3 * dt, 3 * dt)); waitT += dt; if (waitT < 1.8) { if (waitT - dt <= 0) N.ev('sniff', { s: chk.id }); return; }
      const who = P.find(p => p.hid === chk.id); const n = mem[chk.id] || 0; learn(chk.id);
      if (who && (!who.br || who.vc || n >= 2 || Math.random() < n * .3)) { N.catchP(who.uid); } else if (who) N.ev('pass', { s: chk.id }); else if (Math.random() < .5) N.ev('open', { s: chk.id });
      chk = null; W.t = 0;
    } else if (W.m === 'chase') {
      const p = P.find(q => q.uid === W.tg); if (!p || p.cap) { go('walk'); return; }
      // بتقف وتصرخ لحظة قبل ما تجري: دي فرصتك
      if (wind > 0) { wind -= dt; W.sp = 0; W.ry = wrap(W.ry + clamp(wrap(Math.atan2(p.x - W.x, p.z - W.z) - W.ry), -6 * dt, 6 * dt)); lastSeen = { x: p.x, z: p.z }; return; }
      const s = sees(p) || (D2(p, W) < 1.6 && !p.hid && map.clear(W.x, W.z, p.x, p.z)); if (s) { lost = 0; lastSeen = { x: p.x, z: p.z }; } else lost += dt;
      if (p.hid && lost < .7) { const h = N.spots().find(q => q.id === p.hid); if (h) { list = [h]; mem[h.id] = Math.max(mem[h.id] || 0, 2); go('search'); W.t = 1.2; return; } }   // شافتك وإنت بتدخل
      if (D2(p, W) < .78 && !p.hid && map.clear(W.x, W.z, p.x, p.z)) { N.catchP(p.uid); return; }
      if (lost > 5.5 - (p.hid ? 2.5 : 0)) { list = spotsNear(lastSeen).slice(0, 2 + (lvl() > .6 ? 1 : 0)); chk = null; cool = 3; go('search'); N.ev('lost', {}); return; }
      if ((repT -= dt) <= 0) { repT = .32; find(lastSeen.x, lastSeen.z); }
      if (step(dt, 2.2 + lvl() * .38) && lost > 1.2) lost += 2;
    }
    // اتزنقت؟
    if (W.sp > .2) { stuck = Math.hypot(W.x - lp.x, W.z - lp.z) < W.sp * dt * .2 ? stuck + dt : 0; if (stuck > 1.5) { path = null; stuck = 0; const q = G0.block ? G.nearestFree(W.x, W.z, 3) : null; if (q) { W.x = q[0]; W.z = q[1]; } } } lp = { x: W.x, z: W.z };
    if (W.m !== 'chase' && cool <= 0) for (const p of P) if (!p.hid && !p.cap && !(N.safeU && N.safeU() === p.uid) && D2(p, W) < .7 && map.clear(W.x, W.z, p.x, p.z)) { N.catchP(p.uid); return; }
  }
  const rd = v => +v.toFixed(2);
  let last = '', net = null, netT = 0;
  function pub(dt, force) { if ((pubT -= dt) > 0 && !force) return; pubT = .13; const o = { x: rd(W.x), z: rd(W.z), ry: rd(W.ry), m: W.m, sp: rd(W.sp), tg: W.tg || null, ps: W.ps || null, ln: rd(W.lean || 0) }, j = JSON.stringify(o); if (j === last) return; last = j; N.put('w', o); }
  /* ---------- اللي بيبان ---------- */
  function draw(dt) {
    if (!C.model) return; const vis = W.m !== 'off' && W.m !== 'away' && !W.gone; if (C.root.visible !== vis) { C.root.visible = vis; if (vis) C.place(W.x, W.z, W.ry); }
    if (!vis) return; const p = C.root.position;
    if (N.host()) { p.x = W.x; p.z = W.z; C.targetYaw = C.yaw = W.ry; }
    else if (net) { const a = Math.min(.3, (performance.now() - netT) / 1000), tx = net.x + Math.sin(net.ry) * net.sp * a, tz = net.z + Math.cos(net.ry) * net.sp * a, d = Math.hypot(tx - p.x, tz - p.z); if (d > 2 || W.m === 'creep' || W.m === 'act') { p.x = tx; p.z = tz; } else { const k = 1 - Math.exp(-dt * 10); p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; } C.yaw = wrap(C.yaw + wrap(net.ry - C.yaw) * Math.min(1, dt * 9)); C.targetYaw = C.yaw; W.x = p.x; W.z = p.z; W.ry = C.yaw; }
    const sit = W.ps && W.ps.k === 'sit'; if (sit && !C.pose) { const s = N.seat(1); C.noApart = true; C.root.position.x = s.ax; C.root.position.z = s.az; C.setPose('sit', s); } else if (!sit && C.pose) { C.clearPose(); C.noApart = false; }
    if (!sit) C.mode = W.sp > .08 ? 'walk' : 'idle'; C.update(dt); if (!sit) { p.x = N.host() ? W.x : p.x; }
    const me = ctx.me(), d = Math.hypot(me.pos.x - p.x, me.pos.z - p.z), ch = W.m === 'chase', st = W.m === 'still' || W.m === 'hear', a = wrap(Math.atan2(me.pos.x - p.x, me.pos.z - p.z) - C.yaw);
    // واقفة: صنم من غير نَفَس، وبعد شوية راسها بس بتلف ناحيتك بالراحة. بتجري: راسها ثابتة عليك وجسمها بيتلوّح
    C.nb.far = d > 4.2; const cat = N.stuck && N.cap, act = W.m === 'act' || W.m === 'creep', fz = (st || act) && !sit && W.sp < .08; if (C.mixer) C.mixer.timeScale = fz ? .02 : 1; C._fzT = fz ? (C._fzT || 0) + dt : 0; const see = Math.abs(a) < 1.9 && !W.end6, lk = see && (sit || C._fzT > (st ? .4 : 1.6));
    if (lk && !C._lk && d < 5 && !sit) N.snd.at('nNeck', p, .9, 9); C._lk = lk; _e.copy(ctx.camera.position); const scr = ch && W.sp < .1;
    pose(C, dt, { tilt: ch ? .22 : W.lean ? W.lean * .5 : fz ? (lk ? .44 : .16) * (W.x > 3 ? -1 : 1) : .30 + Math.sin(N.t * .7) * .12, lean: W.lean || 0, limp: ch ? .8 : 1, limb: sit ? 0 : 1, reach: ch && d < 2.3 && !scr ? 1 : W.ps && W.ps.k === 'reach' ? .8 : 0, hunch: sit ? .25 : ch ? (scr ? .5 : 1.35) : fz ? .3 : .42, turn: lk ? clamp(a, -1.5, 1.5) : 0, turnV: sit ? .5 : st ? .8 : .42, down: ch ? (scr ? -.1 : .42) : lk ? .10 : sit ? .02 : .5, fast: ch, eye: lk || ch || (see && d < 3) ? _e : null, jaw: scr ? 1 : 0, ...(cat ? { tilt: .3 + Math.sin(N.t * 1.3) * .1, lean: 0, hunch: .3, turn: 0, down: .06, reach: 0, fast: 1, eye: _e } : 0) });
    // خطوتها حافية وبتجرّ، والدندنة. لما الدندنة تقف يبقى سمعت حاجة
    if (!C.onStep) C.onStep = q => { if (W.sp < .1) return; const c2 = W.m === 'chase'; N.snd.at(c2 ? 'nStepRun' : q === 'L' ? 'nStep' : 'nDragF', C.root.position, c2 ? 1 : .85, c2 ? 15 : 11); };
    const hu = (N.now() / 1000 + (N.hs || 0)) % 53; if (W.m === 'walk' && hu < 11) ctx.loopOn('nt_hum', 'n_hum', { at: { x: p.x, z: p.z }, near: 1.2, far: 12, vol: .8 }); else ctx.loopOff('nt_hum', W.m === 'walk' ? 1.2 : .15);
    if (ch) ctx.loopOn('nt_ch', 'n_rasp', { at: { x: p.x, z: p.z }, near: 1, far: 14, vol: 1 }); else ctx.loopOff('nt_ch', .4);
    // عينيها فيها لمعة لما الكشاف ييجي عليها من بعيد
    if (C.nb.on) { const e = C.nb.mats.eyes, on = N.view.lit && N.view.dir ? clamp(1 - N.view.beam(p) / .5, 0, 1) * clamp((d - 1.4) / 2.5, 0, 1) : 0; e.emissive.set('#c8d6c4'); e.emissiveIntensity = .55 * on; }
    N.nearK = (W.m === 'creep' && N.view.angTo(p.x, 1.3, p.z) > .8 ? 0 : 1) * clamp(1 - (d - 1.2) / 5.2, 0, 1) * (map.clear(me.pos.x, me.pos.z, p.x, p.z) ? 1 : .45); N.ladyD = d;
  }
  return {
    C, W, all, make, ghostOf, pose, ready, noise, sees, bone, get mem() { return mem; }, setMem: m => { mem = { ...(m || {}) }; },
    route(ax, az, bx, bz) { sync(); const a = map.near(ax, az), b = map.near(bx, bz); return G0.find(a[0], a[1], b[0], b[1]); },
    chase: p => startChase(p), go, find, step, get path() { return path; }, set path(v) { path = v; }, freshPts: () => { pts = null; }, calm: t => { cool = t; seeT = {}; heard = null; },
    // تظهر في مكان
    put(x, z, ry, m = 'still', o = {}) { const q = o.raw ? [x, z] : map.near(x, z); W.x = q[0]; W.z = q[1]; W.ry = ry; W.ps = null; C._ps = null; C.nb.reset(); go(m, o); if (C.pose) C.clearPose(); C.place(W.x, W.z, ry); pub(0, 1); },
    off() { W.ps = null; go('off'); pub(0, 1); },
    onNet(v) { if (!v || N.host()) return; if (net === null && !v) return; net = v; netT = performance.now(); W.m = v.m; W.sp = v.sp || 0; W.tg = v.tg || null; W.ps = v.ps || null; W.lean = v.ln || 0; },
    adopt() { path = null; if (net) { W.x = net.x; W.z = net.z; W.ry = net.ry; } },   // صاحب الليلة خرج: الجهاز ده بقى بيحرّكها
    tick(dt) { if (N.host()) { think(dt); pub(dt); } draw(dt); if (W.m === 'off' || W.m === 'away') { N.nearK = 0; N.ladyD = 99; ctx.loopOff('nt_hum', .3); ctx.loopOff('nt_ch', .3); } },
    dispose() { ctx.loopOff('nt_hum', .2); ctx.loopOff('nt_ch', .2); all.forEach(c => { map.grp.remove(c.root); c.noApart = true; c.nb.dispose(); c.dispose(); }); setTimeout(dropMaps, 4200); },
  };
}
