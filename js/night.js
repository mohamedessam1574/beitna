// 🌑 ليلة الرعب: الست نعمة. قصة في تلات فصول لاتنين (أو لواحد)، في البيت نفسه، بعينيك إنت.
// كل اللي بيحصل متسجّل في night/s (أعلام القصة)، ومكان نعمة في night/w من جهاز واحد (صاحب الليلة: أصغر uid موجود)، وحالة كل لاعب في night/pl.
import * as THREE from 'three';
import { makeMap, rnd } from './nightmap.js?v=264';
import { makeHud, makeView } from './nightview.js?v=264';
import { makeLady } from './nightlady.js?v=264';
import { makeProps } from './nightprops.js?v=264';
import { makePlay } from './nightplay.js?v=264';
import { makeFear } from './nightfear.js?v=264';
import { makeGuide } from './nightguide.js?v=264';
import { makeOdd } from './nightodd.js?v=264';
import { makeDuo } from './nightduo.js?v=264';
import { makeEars } from './nightears.js?v=264';
import { makeHouse } from './nighthouse.js?v=264';

export { SEC } from './nightsay.js?v=264';
export { trace, KINDS } from './nighttrace.js?v=264';

const PI = Math.PI, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SND = {
  nBreath: { f: ['n_breath1', 'n_breath2'], v: .9, long: 1 }, nWh: { f: ['n_wh1', 'n_wh2', 'n_wh3'], v: .8, r: .05, long: 1 }, nStep: { f: ['n_step1', 'n_step2', 'n_step3'], v: .6, r: .06 }, nDragF: { f: ['n_dragf1', 'n_dragf2'], v: .5, r: .07, long: 1 }, nNeck: { f: ['n_neck'], v: .5, r: .1 }, nStepRun: { f: ['n_run1', 'n_run2'], v: .85, r: .06 }, nUp: { f: ['n_up'], v: .9, long: 1 },
  nCreak: { f: ['n_creak1', 'n_creak2'], v: .55, r: .05, long: 1 }, nScream: { f: ['n_scream'], v: 1, long: 1 }, nSting: { f: ['n_sting1', 'n_sting2'], v: .95, long: 1 }, nRiser: { f: ['n_riser'], v: .6, long: 1 }, nRattle: { f: ['n_rattle'], v: .8, long: 1 }, nDrag: { f: ['n_drag'], v: .7, long: 1 },
  nPlates: { f: ['n_plates'], v: .7, long: 1 }, nFlick: { f: ['n_flick'], v: .6 }, nDial: { f: ['n_dial'], v: .5, r: .05 }, nUnlock: { f: ['n_unlock'], v: .8 }, nMatch: { f: ['n_match'], v: .7 }, nPaper: { f: ['n_paper'], v: .6 }, nChime: { f: ['n_chime'], v: .7, long: 1 }, nThump: { f: ['n_thump'], v: 1, r: .03 }, nBuzz: { f: ['n_buzz'], v: .3, long: 1 }, nSob: { f: ['n_sob'], v: .5, long: 1 }, nHold: { f: ['n_hold'], v: .4 }, nRing: { f: ['n_ring'], v: 1, long: 1 }, nHook: { f: ['n_hook'], v: .7 }, nLine: { f: ['n_line'], v: .85, long: 1 }, nFlash: { f: ['n_flash'], v: .8, long: 1 }, nPuff: { f: ['n_puff'], v: .6 }, nGasp: { f: ['n_gasp'], v: .5 },
};
const LP = { n_hum: .7, n_rasp: .8, n_drone: .55, n_tense: .6, n_tick: .5, n_sew: .6, n_wind: .35 }, LN = { n_hum: 14, n_rasp: 5.16, n_drone: 12, n_tense: 4.96, n_tick: 4, n_sew: 3, n_wind: 10 };

export async function start(ctx, { m, save, over }) {
  const net = ctx.net, uid = net.uid || 'me', now = () => net.now(), me = ctx.me(), un = [], timers = new Set();
  ctx.addSounds(SND, LP, LN); ctx.preSounds(['n_breath1', 'n_scream', 'n_sting1', 'n_step1', 'n_step2', 'n_step3', 'n_run1', 'n_run2', 'n_thump', 'n_dragf1', 'n_dragf2', 'n_neck', 'n_creak1', 'n_flick', 'n_paper', 'n_up']);
  const N = { ctx, m, uid, save, S: {}, pl: {}, t: 0, now, VLight: ctx.VLight, flash: ctx.makeFlash(ctx.sun), nearK: 0, ladyD: 99, hide: null, cap: null, stuck: false, spd: 0, drawerOpen: 0, lidOpen: 0, owOpen: 0, sewOn: 0, auxLight: null, R: rnd(parseInt(m.id, 36) % 1e9 | 0), dead: false };
  N.f = ctx.myG() === 'f'; N.g = (a, b) => N.f ? b : a;
  /* ---------- الشبكة ---------- */
  const clean = o => { for (const k in o) if (o[k] === undefined) delete o[k]; return o; };
  N.set = (k, v) => { if (N.dead) return; const p = k.split('/'); let o = N.S || (N.S = {}); while (p.length > 1) { const q = p.shift(); if (typeof o[q] !== 'object' || !o[q]) o[q] = {}; o = o[q]; } if (v === null) delete o[p[0]]; else o[p[0]] = v; net.set('night/s/' + k, v && typeof v === 'object' ? clean({ ...v }) : v); };
  N.put = (k, v) => { if (!N.dead) net.set('night/' + k, v); };
  N.ev = (k, d = {}) => { if (!N.dead) net.set('night/ev', { k, ...d, by: uid, t: now(), n: Math.random().toString(36).slice(2, 8) }); };
  N.after = (ms, f) => { const t = setTimeout(() => { timers.delete(t); if (!N.dead) try { f(); } catch (e) { console.error("night", e); } }, ms * (window.__fast || 1)); timers.add(t); return t; };
  /* ---------- مين معايا ---------- */
  N.mate = () => { const p = ctx.partner(); if (!p || !p.data?.on || p.data.place !== 'night') return null; const nt = N.pl[p.uid]; if (!nt || now() - (nt.hb || 0) > 9000) return null; return { char: p.char, uid: p.uid, data: p.data, nt, name: p.data.name || 'حبيبك', g: p.data.g }; };
  let hostU = uid; N.host = () => hostU === uid;
  N.two = () => !!N.mate(); N.side = u => { const p = N.mate(); return !p ? 'ab' : ((u || uid) < p.uid) === (!u || u === uid) ? 'a' : 'b'; };
  N.sideOf = u => { const p = N.mate(), o = p ? [uid, p.uid].sort() : [uid]; return o[0] === u ? 'a' : 'b'; };
  N.players = () => { const L = [], S = N.S || {}, F = S.fl, add = (u, c, q) => { const x = c.pos.x, z = c.pos.z; L.push({ uid: u, x, z, hid: q.hd || null, cap: !!(S.cap && S.cap[u]), br: !!q.br, vc: !!q.vc, lit: !!(F && F.by === u && F.on && !N.fdead && N.batt() > 0), cn: N.hasCandle(u) && N.candleLit(u), yw: q.yw ?? c.yaw, pt: q.pt || 0, sit: !!(S.sit && S.sit[u]) }); }; add(uid, me, my); const p = N.mate(); if (p) add(p.uid, p.char, p.nt); return L; };
  /* ---------- الكشاف والشمع ---------- */
  let bat = 1, batP = 0; N.batt = () => { const F = N.S && N.S.fl; return F && F.by === uid ? bat : (N.S && N.S.bat) ?? 1; };
  N.setBat = v => { bat = v; N.set('bat', +v.toFixed(3)); };
  N.hasFl = () => !!(N.S.fl && N.S.fl.by === uid); N.hasCandle = u => !!(N.S && N.S.cb && (!N.S.one || N.S.one === u) && !(N.S.fl && N.S.fl.by === u) && !(N.S.wc && N.S.wc === u)); N.candleLit = u => !(N.S.co && N.S.co[u]);
  /* ---------- الصوت ---------- */
  const amb = { k: 1, hush: 0 };
  // الصوت بيتسمع من مكانه، وورا الحيطة بيبقى مكتوم
  ctx.set3D((at, d) => { if (!N.map) return null; const c = d < .6 || N.map.clear(me.pos.x, me.pos.z, at.x, at.z); return c ? { g: 1, hz: 18000 } : { g: .72, hz: Math.max(420, 1500 - d * 90) }; }); un.push(() => ctx.set3D(null));
  N.snd = { at: (n, p, vol = 1, far = 15, o = {}) => ctx.sfx(n, { at: { x: p.x, z: p.z }, vol, far, near: 1.4, ...o }), my: (n, vol = 1, o = {}) => ctx.sfx(n, { vol, ...o }), ear: (n, s, vol = 1) => ctx.sfx(n, { vol, pan: s }), hush: s => { amb.hush = Math.max(amb.hush, s); } };
  function ambience(dt) {
    amb.hush = Math.max(0, amb.hush - dt); amb.k += ((amb.hush > 0 ? 0 : 1) - amb.k) * Math.min(1, dt * (amb.hush > 0 ? 5 : .8)); const ch = N.lady.W.m === 'chase', S = N.S;
    ctx.loopOn('nt_rain', 'rain', { vol: .42 * amb.k }); ctx.loopOn('nt_wind', 'n_wind', { vol: .8 * amb.k }); if (S.dark) ctx.loopOn('nt_dr', 'n_drone', { vol: (.75 + N.nearK * .5) * amb.k }); else ctx.loopOff('nt_dr');
    ch ? ctx.loopOn('nt_te', 'n_tense', { vol: 1 }) : ctx.loopOff('nt_te', 1.4); const h = Math.max(N.nearK, ch ? .7 : 0, N.hide ? .35 : 0); h > .12 ? ctx.loopOn('nt_he', 'co_heart', { vol: h * 1.1, rate: .85 + h * .75 }) : ctx.loopOff('nt_he', .8);
  }

  /* ---------- الجسم: حالتي عند التاني ---------- */
  const my = { yw: me.yaw, pt: 0, hd: null, br: 0, h: null }; N.my = my; let pubT = 0, hbT = 0, lastJ = '', noiseT = 0, wasP = { x: 0, z: 0 };
  function presence(dt) {
    my.yw = +N.view.yaw.toFixed(2); my.pt = +N.view.pitch.toFixed(2); my.hd = N.hide ? N.hide.id : null; if ((pubT -= dt) > 0) return; pubT = .16; const j = JSON.stringify(my), t = performance.now(); if (j === lastJ && t - hbT < 2500) return; lastJ = j; hbT = t; net.update('night/pl/' + uid, { ...my, hb: now() });
  }

  /* ---------- نبني ---------- */
  N.map = makeMap(N); N.hud = makeHud(N); N.view = makeView(N); N.prop = makeProps(N); N.lady = makeLady(N); N.fear = makeFear(N); N.house = makeHouse(N); N.play = makePlay(N); N.duo = makeDuo(N); N.odd = makeOdd(N); N.guide = makeGuide(N); N.ears = makeEars(N);
  N.flash.start(); N.hud.fade(1, 0);
  const st0 = [[-4.6, 1.5, 0], [-3.4, 1.5, 0]], order = Object.keys(m.pl || {}).sort(), ix = Math.max(0, order.indexOf(uid)) % 2, sp = N.map.near(...st0[ix]);
  const D = {
    group: new THREE.Group(), grid: N.map.grid, items: {}, pickables: [], floors: [], spawn: [sp[0], sp[1], 0], indoor: true, sky: () => N.view.sky(), step: () => 'stWood',
    shadow: n => N.view.lit && (!ctx.slow() || n % 2 === 0), slow: () => N.play.speed(),
    pre: dt => tick(dt), cam: dt => N.view.cam(dt), anims: [dt => late(dt)],
  };
  ctx.into(D); N.view.yaw = 0; N.view.lamps = 1;
  let first = null; const got = new Promise(r => { first = r; });
  let evN = null, raw = false;
  un.push(net.on('night/s', v => { const was = N.S; N.S = v || {}; if (!raw) { raw = true; first(); } if (N.play) N.play.onS(was || {}); }));
  un.push(net.on('night/pl', v => { N.pl = v || {}; }));
  un.push(net.on('night/w', v => { N.lady.onNet(v); }));
  un.push(net.on('night/ev', v => { if (!v) return; if (evN === null) { evN = v.n; if (now() - v.t > 4000) return; } else if (evN === v.n) return; evN = v.n; if (now() - v.t > 8000) return; try { N.play.onEv(v); N.fear.onEv(v); N.duo.onEv(v); N.odd.onEv(v); } catch (e) { console.error('night ev', e); } }));
  evN = evN || ''; net.bye && net.bye('night/pl/' + uid); net.update('night/pl/' + uid, { ...my, hb: now() });
  await Promise.race([Promise.all([got, N.lady.ready()]), new Promise(r => setTimeout(r, 16000))]);
  // كل حاجة هتظهر بعدين بتتجهّز دلوقتي والشاشة ضلمة، عشان متظهرش متأخرة أو تعلّق اللعبة وقتها
  { const L = N.lady.C; L.root.visible = true; L.place(me.pos.x, me.pos.z + 2.2, PI); if (N.prop.table) N.prop.setTable(true); N.S.fl = N.S.fl || { by: uid, on: 1 }; N.warm = 1; }
  // صاحب الليلة: أصغر uid نبضه شغال
  let hostT = 0; function pickHost(dt) { if ((hostT -= dt) > 0) return; hostT = .5; const p = N.mate(), w = hostU; hostU = p && p.uid < uid ? p.uid : uid; if (w !== hostU && hostU === uid && N.went) { N.lady.adopt(); N.play.adopt(); } if (hostU === uid && N.went && performance.now() - (N._hbm || 0) > 9000) { N._hbm = performance.now(); net.set('night/m/hb', now()); } }
  { const p = Object.keys(m.pl || {}).sort()[0]; hostU = p && m.two && p < uid ? p : uid; }

  /* ---------- كل لقطة ---------- */
  function tick(dt) {
    N.t += dt; if (!N.went) return; pickHost(dt); const p = me.root.position;
    // السرعة الفعلية والصوت اللي بتعمله رجليك
    const v = Math.hypot(p.x - wasP.x, p.z - wasP.z) / Math.max(dt, .001); N.spd += ((v < 6 ? v : 0) - N.spd) * Math.min(1, dt * 6); wasP = { x: p.x, z: p.z };
    if (N.spd > .35 && me.mode === 'walk' && (noiseT -= dt) <= 0) { noiseT = .3; const R = N.spd < 1.05 ? 1 : N.spd < 1.75 ? 2.9 : 6.4; if (N.host()) N.lady.noise(p.x, p.z, R, uid); else if (R > 2) my.ld = R; } else if (N.spd < .35) my.ld = 0;
    const mt = N.mate(); if (N.host() && mt && mt.nt.ld && (N._mn = (N._mn || 0) - dt) <= 0) { N._mn = .35; N.lady.noise(mt.char.pos.x, mt.char.pos.z, mt.nt.ld, mt.uid); }
    const mv = me.mode === 'walk', dy = Math.abs(wrap(N.view.yaw - me.yaw)); if (!N.cap && !N.hide && !me.pose && (mv || dy > .7 || N._tr)) { me.targetYaw = N.view.yaw; N._tr = !mv && dy > .08; }
    // جسم حبيبك بيبص مكان ما بيبص بجد
    if (mt && !mt.char.pose && mt.nt.yw != null && !mt.nt.hd) { const c = mt.char, d = Math.abs(wrap(mt.nt.yw - c.yaw)); if (c.mode === 'walk' || d > .7 || c._tr) { c.targetYaw = mt.nt.yw; c._tr = c.mode !== 'walk' && d > .08; } }
    if (mt) mt.char.root.userData.hideTag = true;
    const bs = [me.pos]; if (mt) bs.push(mt.char.pos); if (!['off', 'away'].includes(N.lady.W.m)) bs.push(N.lady.W); N.map.stepDoors(dt, bs);
    // البطارية
    const F = N.S.fl; if (F && F.by === uid) { if (F.on && !N.fdead) bat = Math.max(0, bat - dt / 520); if ((batP -= dt) <= 0) { batP = 5; if (Math.abs((N.S.bat ?? 1) - bat) > .004) N.set('bat', +bat.toFixed(3)); } } else if (N.S.bat != null) bat = N.S.bat;
    N.play.tick(dt); N.house.tick(dt); N.duo.tick(dt); N.odd.tick(dt); N.guide.tick(dt); N.ears.tick(dt); presence(dt);
  }
  function late(dt) { if (!N.went) { N.hud.tick(dt); return; } N.lady.tick(dt); N.fear.tick(dt); N.prop.tick(dt, N.S); N.play.late(dt); ambience(dt); N.hud.tick(dt); }

  N.over = why => { if (N.dead) return; over(why); };
  if (location.search.includes('local') || window.__g) window.__N = N;
  return {
    N,
    go() { N.went = true; N.warm = 0; N.lady.C.root.visible = false; if (N.prop.table) N.prop.setTable(!!N.S.tset); if (!N.S.ch) delete N.S.fl; wasP = { x: me.pos.x, z: me.pos.z }; N.play.begin(); if (m.mic) N.ears.open(); },
    stop() {
      if (N.dead) return; N.dead = true; un.forEach(f => f && f()); timers.forEach(clearTimeout); ['nt_rain', 'nt_wind', 'nt_dr', 'nt_te', 'nt_he', 'nt_ck', 'nt_sw', 'nt_gd'].forEach(k => ctx.loopOff(k, .4)); const p = ctx.partner(); if (p) p.char.root.userData.hideTag = false;
      net.set('night/pl/' + uid, null); for (const k of ['ears', 'odd', 'guide', 'house', 'play', 'fear', 'lady', 'prop', 'view', 'hud', 'map']) try { N[k].dispose && N[k].dispose(); } catch (e) { console.warn('night', k, e); } if (me.pose) me.clearPose(); if (N.won) setTimeout(() => ctx.reward({ coins: 60, xp: 50, love: 6 }, 'عدّيتوا ليلة الست نعمة'), 2600);
    },
  };
}
