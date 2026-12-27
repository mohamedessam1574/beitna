// 👵 الست نعمة: شكلها ومشيتها، وعقلها (بتمشي وتسمع وتشوف وتدوّر وتجري وبتتعلم أماكن الاستخباء). جهاز واحد بيحرّكها والتاني بيتفرج.
import * as THREE from 'three';

const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), D2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const UP = V3(0, 1, 0);

export function makeLady(N) {
  const { ctx } = N, map = N.map, G = map.grid, tl = new THREE.TextureLoader();
  /* ---------- الشكل ---------- */
  if (!ctx.OUTFITS.naama) {
    ctx.OUTFITS.naama = { n: '', ic: '', g: 'f', gar: 'naama', hide: 1 };
    const { SPECS, shell, skirt, MAT, sstep, rnd } = ctx.GAR, cloth = '#857d6a', c1 = new THREE.Color(), dirt = new THREE.Color('#2b241c'), base = new THREE.Color(cloth), col = (k, i) => '#' + c1.copy(base).lerp(dirt, clamp(k * (.6 + rnd(i) * .6), 0, .92)).getHexString();
    // قميص نوم قديم واسع لحد الأرض، مصفرّ ومتوسّخ من تحت
    SPECS.naama = (I, body, bix) => {
      const parts = [{ geo: shell(body, I, i => {
        const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
        if (c === 1) return I.U[i] < 1.0 ? { pf: .034 + .05 * sstep(.35, .95, I.U[i]), col: col(sstep(.7, 1, I.U[i]) * .6 + .08, i >> 2) } : null;
        if (!(c === 0) || t < -.06 || t > 1.0) return null;
        if (fw > 0 && t > .86 && Math.abs(lat) < (t - .86) * .55) return null;
        return { pf: .042 - .02 * sstep(.11, .02, t), col: col(.06 + .12 * rnd(i >> 4), i >> 3) };
      }), mat: MAT.cloth() }];
      parts.push({ geo: skirt(I, bix, { t0: .06, t1: I.tFoot + .015, flare: .15, pf: .046, split: .3, legW: .97, folds: .075, rows: 22, col: (h, th) => col(.08 + Math.pow(h, 3) * .95 + .1 * Math.sin(th * 5 + h * 9), (h * 40 | 0) * 41 + (th * 7 | 0)) }), mat: MAT.cloth() });
      return { parts, under: [cloth, '#2a251f', '#1d1a17'] };
    };
  }
  const T = {}; for (const k of ['head', 'body']) { const t = T[k] = map.tex(tl.load(`textures/nt_${k}.webp?v=1`)); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }
  function look(c) {
    c.root.userData.hideTag = true; c.speed = 1;
    c.onModel = m => { m.traverse(o => { if (!o.isMesh || !o.material) return; const n = o.material.name || ''; if (/_head$/.test(n)) { const x = o.material = o.material.clone(); x.map = T.head; x.roughness = .5; x.userData.own = 1; } else if (/_body$/.test(n)) o.material.map = T.body; else if (/_opacity$/.test(n)) o.material.color.setScalar(.26); }); c._naama = m; };
    if (c.model) c.onModel(c.model); return c;
  }
  const make = () => { const c = look(new ctx.Character({ g: 'f', look: { model: 'rb_f_2', outfit: 'naama' }, name: '' })); c.root.visible = false; map.grp.add(c.root); return c; };
  const C = make(), all = [C]; let ghost = null;
  const ghostOf = () => ghost || (all.push(ghost = make()), ghost);
  const ready = () => new Promise(r => { const t0 = performance.now(), f = () => C.model || performance.now() - t0 > 15000 ? r() : setTimeout(f, 60); f(); });

  /* ---------- الوضعيات فوق الحركة العادية ---------- */
  const bone = (c, n) => { const k = c._nb0 && c._nb0.m === c.model ? c._nb0 : (c._nb0 = { m: c.model }); return k[n] !== undefined ? k[n] : (k[n] = c.model.getObjectByName('Bip01_' + n) || null); };
  const _f = V3(), _r = V3(), _p = V3();
  // st: tilt ميل الراس، reach الإيدين لقدام 0..1، hunch، turn لفة الراس لوحدها، down باصة في الأرض
  function pose(c, dt, o = {}) {
    if (!c.model || !c.root.visible) return; const P = c._ps || (c._ps = { tilt: 0, reach: 0, hunch: 0, turn: 0, down: 0 }), k = Math.min(1, dt * (o.fast ? 12 : 4)); for (const q in P) P[q] += ((o[q] || 0) - P[q]) * k;
    c._hdT = c.t; c.root.updateMatrixWorld(true); _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _r.set(-_f.z, 0, _f.x); const T = N.view.turnBone;
    T(bone(c, 'Spine1'), _r, -.06 - P.hunch * .32); T(bone(c, 'Head'), _f, P.tilt); T(bone(c, 'Head'), UP, P.turn); T(bone(c, 'Head'), _r, -P.down + P.hunch * .3);
    if (P.reach > .03) for (const s of ['L', 'R']) { const sg = s === 'R' ? 1 : -1, y = 1.02 + P.reach * (.42 + sg * .05 + Math.sin(c.t * 3 + sg) * .02); _p.copy(c.root.position).setY(y).addScaledVector(_f, .16 + .50 * P.reach).addScaledVector(_r, sg * .2); c.grab(s, _p, _f.clone().addScaledVector(UP, .25), V3(0, -1, 0).addScaledVector(_f, .2), V3(0, -1, 0).addScaledVector(_r, sg * .7), .18); }
  }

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
  function step(dt, sp) {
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
    if (p.hid || p.cap) return 0; const dx = p.x - W.x, dz = p.z - W.z, d = Math.hypot(dx, dz), a = Math.abs(wrap(Math.atan2(dx, dz) - W.ry)); const R = p.lit ? 8.5 : p.cn ? 5.6 : 3.1; if (d > R || (a > 1.05 && d > 1.1)) return 0; if (!map.clear(W.x, W.z, p.x, p.z)) return 0; return d < 1.3 ? 9 : clamp(1.5 - d / R, .3, 1.4) * (1 + lvl());
  }
  const go = (m, o = {}) => { W.m = m; W.t = 0; path = null; repT = 0; doorW = 0; Object.assign(W, o); };
  // حد عمل صوت: (مكان، بُعد السمع)
  function noise(x, z, R, who) { if (!N.host() || W.m === 'off' || W.m === 'act') return; const d = Math.hypot(x - W.x, z - W.z) * (map.clear(W.x, W.z, x, z) ? 1 : 1.35); if (d > R * (1 + lvl() * .35)) return; if (W.m === 'chase') { if (W.tg === who) lastSeen = { x, z }; return; } heard = { x, z, who, d }; }
  function learn(id) { mem[id] = (mem[id] || 0) + 1; N.set('mem/' + id, mem[id]); }
  function startChase(p) { const again = W.m === 'chase'; go('chase', { tg: p.uid }); lost = 0; lastSeen = { x: p.x, z: p.z }; if (!again) { N.ev('spot', { u: p.uid }); cool = 0; wind = 1.25 - lvl() * .35; } }
  const spotsNear = q => N.spots().map(s => ({ s, d: Math.hypot(s.x - q.x, s.z - q.z) - (mem[s.id] || 0) * 2.6 * (.5 + lvl()) })).filter(o => o.d < 4.5).sort((a, b) => a.d - b.d).map(o => o.s);
  let chk = null;
  function think(dt) {
    const P = N.players(); W.t += dt; W.ph += dt; if (W.m === 'off' || W.m === 'act') return;
    // شايفة حد؟
    let best = null, bs = 0; for (const p of P) { const s = sees(p); seeT[p.uid] = clamp((seeT[p.uid] || 0) + (s ? s * dt * 1.7 : -dt * .8), 0, 1.2); if (s && seeT[p.uid] > bs) { bs = seeT[p.uid]; best = p; } }
    if (W.m !== 'chase' && best && bs > .85 && cool <= 0) { startChase(best); return; }
    cool = Math.max(0, cool - dt);
    if (heard && W.m !== 'chase') { const h = heard; heard = null; const f = W.m === 'hear'; go('hear', { hx: h.x, hz: h.z }); if (N.t - (N._he || -99) > 9) { N._he = N.t; N.ev('hear', {}); } if (f) { waitT = .15; return; } waitT = .9; }
    if (W.m === 'still') { W.sp = 0; if (W.t > (W.dur || 14)) go('walk'); return; }
    if (W.m === 'walk') {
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
      if (who && (!who.br || n >= 2 || Math.random() < n * .3)) { N.catchP(who.uid); } else if (who) N.ev('pass', { s: chk.id }); else if (Math.random() < .5) N.ev('open', { s: chk.id });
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
    if (W.m !== 'chase' && cool <= 0) for (const p of P) if (!p.hid && !p.cap && D2(p, W) < .7 && map.clear(W.x, W.z, p.x, p.z)) { N.catchP(p.uid); return; }
  }
  const rd = v => +v.toFixed(2);
  let last = '', net = null, netT = 0;
  function pub(dt, force) { if ((pubT -= dt) > 0 && !force) return; pubT = .13; const o = { x: rd(W.x), z: rd(W.z), ry: rd(W.ry), m: W.m, sp: rd(W.sp), tg: W.tg || null, ps: W.ps || null }, j = JSON.stringify(o); if (j === last) return; last = j; N.put('w', o); }
  /* ---------- اللي بيبان ---------- */
  function draw(dt) {
    if (!C.model) return; const vis = W.m !== 'off' && !W.gone; if (C.root.visible !== vis) { C.root.visible = vis; if (vis) C.place(W.x, W.z, W.ry); }
    if (!vis) return; const p = C.root.position;
    if (N.host()) { p.x = W.x; p.z = W.z; C.targetYaw = C.yaw = W.ry; }
    else if (net) { const a = Math.min(.3, (performance.now() - netT) / 1000), tx = net.x + Math.sin(net.ry) * net.sp * a, tz = net.z + Math.cos(net.ry) * net.sp * a, d = Math.hypot(tx - p.x, tz - p.z); if (d > 2) { p.x = tx; p.z = tz; } else { const k = 1 - Math.exp(-dt * 10); p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; } C.yaw = wrap(C.yaw + wrap(net.ry - C.yaw) * Math.min(1, dt * 9)); C.targetYaw = C.yaw; W.x = p.x; W.z = p.z; W.ry = C.yaw; }
    const sit = W.ps && W.ps.k === 'sit'; if (sit && !C.pose) { const s = N.seat(1); C.noApart = true; C.root.position.x = s.ax; C.root.position.z = s.az; C.setPose('sit', s); } else if (!sit && C.pose) { C.clearPose(); C.noApart = false; }
    if (!sit) C.mode = W.sp > .08 ? 'walk' : 'idle'; C.update(dt); if (!sit) { p.x = N.host() ? W.x : p.x; }
    const me = ctx.me(), d = Math.hypot(me.pos.x - p.x, me.pos.z - p.z), ch = W.m === 'chase', st = W.m === 'still' || W.m === 'hear', a = wrap(Math.atan2(me.pos.x - p.x, me.pos.z - p.z) - C.yaw);
    pose(C, dt, { tilt: ch ? .1 : st ? .42 : .2 + Math.sin(N.t * .4) * .06, reach: ch ? 1 : W.ps && W.ps.k === 'reach' ? .8 : 0, hunch: ch ? .7 : .25, turn: (st || sit) && Math.abs(a) < 1.35 ? a * .8 : 0, down: ch ? -.1 : st ? -.12 : sit ? .02 : .26, fast: ch });
    // خطوتها حافية وبتجرّ، والدندنة. لما الدندنة تقف يبقى سمعت حاجة
    if (W.sp > .1) { C._fs = (C._fs || 0) - dt * W.sp; if (C._fs <= 0) { C._fs = ch ? .74 : .52; N.snd.at(ch ? 'nStepRun' : 'nStep', p, ch ? 1 : .8, ch ? 15 : 11); } }
    if (W.m === 'walk') ctx.loopOn('nt_hum', 'n_hum', { at: { x: p.x, z: p.z }, near: 1.2, far: 12, vol: .8 }); else ctx.loopOff('nt_hum', .15);
    if (ch) ctx.loopOn('nt_ch', 'n_rasp', { at: { x: p.x, z: p.z }, near: 1, far: 14, vol: 1 }); else ctx.loopOff('nt_ch', .4);
    N.nearK = clamp(1 - (d - 1.2) / 5.2, 0, 1) * (map.clear(me.pos.x, me.pos.z, p.x, p.z) ? 1 : .45); N.ladyD = d;
  }
  return {
    C, W, all, make, ghostOf, pose, ready, noise, sees, bone, look, get mem() { return mem; }, setMem: m => { mem = { ...(m || {}) }; },
    chase: p => startChase(p), go, find, step, get path() { return path; }, set path(v) { path = v; }, freshPts: () => { pts = null; }, calm: t => { cool = t; seeT = {}; heard = null; },
    // تظهر في مكان
    put(x, z, ry, m = 'still', o = {}) { const q = map.near(x, z); W.x = q[0]; W.z = q[1]; W.ry = ry; W.ps = null; go(m, o); if (C.pose) C.clearPose(); C.place(W.x, W.z, ry); pub(0, 1); },
    off() { W.ps = null; go('off'); pub(0, 1); },
    onNet(v) { if (!v || N.host()) return; if (net === null && !v) return; net = v; netT = performance.now(); W.m = v.m; W.sp = v.sp || 0; W.tg = v.tg || null; W.ps = v.ps || null; },
    adopt() { path = null; if (net) { W.x = net.x; W.z = net.z; W.ry = net.ry; } },   // صاحب الليلة خرج: الجهاز ده بقى بيحرّكها
    tick(dt) { if (N.host()) { think(dt); pub(dt); } draw(dt); if (W.m === 'off') { N.nearK = 0; N.ladyD = 99; ctx.loopOff('nt_hum', .3); ctx.loopOff('nt_ch', .3); } },
    dispose() { ctx.loopOff('nt_hum', .2); ctx.loopOff('nt_ch', .2); all.forEach(c => { map.grp.remove(c.root); c.noApart = true; c.dispose(); }); },
  };
}
