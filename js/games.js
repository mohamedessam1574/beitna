// 🎉 ألعاب الشلة (نسخة 180): كراسي موسيقية، استغماية للكل، مين الحرامي، وتحدي طبخ. بتنزل وقت ما تتلعب بس.
// كل حاجة محسوبة من ساعة الشبكة ومن play/s، فكل الموبايلات بتشوف نفس الحركة في نفس اللحظة. مفيش استيراد من ملفات اللعبة، كله في H (js/hub.js).
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const g2 = (g, m, w) => (g === 'f' ? w : m);

// مكان واسع فاضي في الجنينة (صاحب اللعبة بيختاره والكل بيستعمله)
function clearing(grid, R, away = []) {
  let best = null, bs = 1e9;
  for (let x = -12; x <= 11; x += .5) for (let z = 9; z <= 14; z += .5) {
    const s = Math.hypot(x + 3.5, z - 11.5); if (s >= bs || away.some(c => Math.hypot(c.pos.x - x, c.pos.z - z) < R + .5)) continue; let ok = grid.freeAt(x, z);
    for (const r of [R * .4, R * .75, R]) for (let i = 0; ok && i < 16; i++) ok = grid.freeAt(x + Math.sin(i / 16 * TAU) * r, z + Math.cos(i / 16 * TAU) * r);
    if (ok) { bs = s; best = [x, z]; }
  }
  return best;
}
const spotFor = (H, R) => { const g = H.ctx.grid(), O = H.ctx.mates().filter(m => !H.P.p[m.uid]).map(m => m.char); return clearing(g, R, O) || clearing(g, R) || clearing(g, R * .8) || [-3.5, 11.5]; };   // بعيد عن اللي مش بيلعب
function camAt(H, c, dist, h, look = .8) {
  const C = H.ctx.camera, po = innerWidth < (window.__vh || innerHeight), k = po ? 1.45 : 1; let on = 0; const p = V(), q = V(), hid = [];
  // عواميد النور اللي بين الكاميرا والمكان بتستخبى لحد ما اللعبة تخلص
  for (const l of H.ctx.world.lamps) if (l.outdoor && l.shade && l.pos[2] > c[1] + 1.6 && Math.abs(l.pos[0] - c[0]) < 5) { let o = l.shade; while (o.parent && o.parent !== H.ctx.world.root) o = o.parent; if (o.visible) { o.visible = false; hid.push(o); } }
  const f =   (dt, cx = c[0], cz = c[1]) => { const P = V(cx, h * k, cz + dist * k), L = V(cx, look, cz); if (!on) { p.copy(P); q.copy(L); on = 1; } p.lerp(P, Math.min(1, dt * 3)); q.lerp(L, Math.min(1, dt * 3)); C.position.copy(p); C.lookAt(q); };
  f.off = () => hid.forEach(o => { o.visible = true; }); return f;
}
// أول ما اللعبة تبدأ: الكل بيتنقل مكانه ورا شاشة سودا قصيرة
const enter = (H, f) => H.ctx.black(true).then(() => { f(); H.ctx.black(false); });
const sit = (c, k, spot) => { if (c._gk === k) return; c._gk = k; c.path = []; c.onArrive = null; c.setPose('sit', spot); };
const stand = (c, mode, k) => { if (c._gk === k) return; c._gk = k; c.path = []; c.onArrive = null; if (c.pose) c.clearPose(); c.mode = 'idle'; if (mode && mode !== 'idle') c.act(mode); };
const free = c => { if (!c) return; c._gk = null; c.noApart = false; c.path = []; if (c.pose) c.clearPose(); c.mode = 'idle'; };

/* ============================ كراسي موسيقية ============================ */
function chairs(H) {
  const { ctx } = H, G = new THREE.Group(), R = 2.05, CR = .86, W = 1.4 / R; ctx.scene.add(G); let kids = [], cam = null, C = null, early = 0, ro = -1, music = 0, ready = false, stopped = -1, saidOut = 0, lay = false;
  const angC = (k, n) => k / n * TAU, spot = (k, n) => { const a = angC(k, n), x = C[0] + Math.sin(a) * CR, z = C[1] + Math.cos(a) * CR; return { ax: C[0] + Math.sin(a) * (CR + .62), az: C[1] + Math.cos(a) * (CR + .62), px: x, pz: z, py: .48, ry: a, pose: 'sit' }; };
  const angP = (i, n, T) => i / n * TAU + W * Math.max(0, T) / 1000;
  const base = L => (L === 2 ? 'كرسيين' : L === 1 ? 'كرسي واحد' : `${L} كراسي`);
  // بيمشي لمكانه حوالين الدايرة من غير ما يعدّي من فوق الكراسي: يبعد الأول وبعدين يلف
  function glide(c, tx, tz, dt, yaw, via = 0) {
    const p = c.root.position, x = p.x - C[0], z = p.z - C[1], r = Math.hypot(x, z), a = Math.atan2(x, z), R0 = Math.hypot(tx - C[0], tz - C[1]), a1 = Math.atan2(tx - C[0], tz - C[1]), da = Math.atan2(Math.sin(a1 - a), Math.cos(a1 - a)), far = Math.hypot(tx - p.x, tz - p.z), R1 = via && Math.abs(da) > .04 ? via : R0;
    if (c._ease && c._ease.up) return; if (far < .06 || r < .3) { p.set(tx, 0, tz); if (c.mode === 'walk') c.mode = 'idle'; c._gk = 'st'; c.targetYaw = yaw; return; }
    const st = 2.1 * dt, dr = clamp(R1 - r, -st, st), k = Math.abs(R1 - r) > (via ? .12 : .5) ? 0 : clamp(da, -st / r, st / r), nr = r + dr, na = a + k; c.path = []; c.mode = 'walk'; c._gk = 'go'; const nx = C[0] + Math.sin(na) * nr, nz = C[1] + Math.cos(na) * nr; c.targetYaw = Math.atan2(nx - p.x, nz - p.z); p.set(nx, 0, nz);
  }
  function layout(n) { while (kids.length > n) { const k = kids.pop(); G.remove(k); } while (kids.length < n) { const c = ctx.world.F.chair(); c.traverse(o => { if (o.isMesh) o.castShadow = true; }); G.add(c); kids.push(c); } kids.forEach((c, k) => { const a = angC(k, n); c.position.set(C[0] + Math.sin(a) * CR, 0, C[1] + Math.cos(a) * CR); c.rotation.y = a; }); }
  const len = r => 6500 + rng(r * 97 + Number('0x' + (parseInt(H.P.id, 36) % 1e6).toString(16)))() * 8500;
  const begin = () => { const L = H.players().map(p => p.u); H.set('', { c: spotFor(H, 2.7), in: L, out: [], r: 1, t: H.now() + 4200, d: len(1), w: {} }); };
  const L0 = () => Math.max(0, order(H.s).indexOf(H.uid())) / Math.max(1, order(H.s).length) * TAU;
  H.fix(true);
  const order = s => Object.values(s.in || {}), sits = s => Object.entries(s.sit || {}).filter(([, v]) => v && v.u);
  function press() {
    const s = H.s; if (!s.c || !order(s).includes(H.uid())) return; const T = H.now() - s.t;
    if (T < 0) return; if (T < s.d) { if (H.now() - early > 1200) { early = H.now(); H.big('<small>استعجلت! المزيكا لسه شغالة</small>', 900); H.sfx('fail'); } return; }
    if (early > s.t && T < s.d + 800) return;   // اللي داس بدري بيتعطّل لحظة
    if (sits(s).some(([, v]) => v.u === H.uid())) return; const L = order(s), n = L.length - 1, a = angP(L.indexOf(H.uid()), L.length, s.d), me = H.uid(), r = s.r;
    const near = [...Array(n).keys()].sort((x, y) => Math.abs(Math.atan2(Math.sin(angC(x, n) - a), Math.cos(angC(x, n) - a))) - Math.abs(Math.atan2(Math.sin(angC(y, n) - a), Math.cos(angC(y, n) - a))));
    H.tx('sit', c => { c = { ...(c || {}) }; if (c.r !== r) c = { r }; if (Object.values(c).some(v => v && v.u === me)) return undefined; const k = near.find(k => !c['k' + k]); if (k === undefined) return undefined; c['k' + k] = { u: me, t: Math.round(H.now() - s.t - s.d) }; return c; }).then(x => { if (!x.committed) H.sfx('fail'); });
  }
  return {
    host() {
      const s = H.s; if (!s.c) { if (!this.b) { this.b = 1; begin(); } return; } const T = H.now() - s.t, L = order(s).filter(H.here), n = order(s).length, q = sits(s).sort((a, b) => +a[0].slice(1) - +b[0].slice(1)).map(([, v]) => v.u);
      if (s.over) { if (H.now() > s.over) H.finish(this.score()); return; }
      if (T < s.d + 900) return; const full = q.length >= n - 1 || L.filter(u => !q.includes(u)).length === 0, late = T > s.d + 7000; if (!full && !late) return; if (full && T < s.d + 1500 + Math.max(0, ...sits(s).map(([, v]) => v.t))) return; if (this.done === s.r) return; this.done = s.r;
      const lost = order(s).filter(u => !q.includes(u));
      if (n === 2) { const w = { ...(s.w || {}) }; if (q[0]) w[q[0]] = (w[q[0]] || 0) + 1; if (q[0] && w[q[0]] >= 2) { H.set('', { ...s, w, out: [...Object.values(s.out || {}), ...lost], in: q, over: H.now() + 3800 }); return; } H.set('', { ...s, w, r: s.r + 1, sit: null, t: H.now() + 4600, d: len(s.r + 1), last: { l: lost[0] || null } }); return; }
      if (!q.length) { H.set('', { ...s, r: s.r + 1, sit: null, t: H.now() + 4000, d: len(s.r + 1), last: null }); return; }
      const o = [...Object.values(s.out || {}), ...lost], base = { ...s, in: q, out: o, last: { l: lost[0] || null } };
      H.set('', q.length < 2 ? { ...base, over: H.now() + 3800 } : { ...base, r: s.r + 1, sit: null, t: H.now() + 4600, d: len(s.r + 1), w: {} });
    },
    score() { const s = H.s, o = Object.values(s.out || {}), L = [...order(s), ...o.reverse()], r = {}; L.forEach((u, i) => (r[u] = i === 0 ? 3 : i === 1 && L.length > 2 ? 2 : 1)); return r; },
    tick(dt) {
      const s = H.s; if (!s.c) return; if (!C) { C = s.c; cam = camAt(H, C, 5.4, 4.6, .6); layout(order(s).length - (s.over ? 0 : 1)); enter(H, () => { ready = true; ctx.me().place(C[0] + Math.sin(L0()) * R, C[1] + Math.cos(L0()) * R, 0); ctx.publish({ act: 'dance', obj: null, face: C }); }); return; } if (!ready) return;
      const L = order(s), n = L.length, T = H.now() - s.t, me = H.uid(), mine = L.indexOf(me) >= 0, S = sits(s), run = T >= 0 && T < s.d && !s.over;
      if (ro !== s.r) { ro = s.r; early = 0; stopped = -1; lay = !s.over; if (s.last && s.last.l) { const u = s.last.l; H.big(`<small>${H.esc(H.nameOf(u))} ${n === 2 && (s.w && Object.keys(s.w).length) ? g2(H.gOf(u), 'وقف', 'وقفت') : g2(H.gOf(u), 'خرج', 'خرجت')}</small>`, 1600); H.sfx(u === me ? 'fail' : 'success', { vol: .5 }); } }
      if (lay && (s.r === 1 || T > -700 || (T > -3300 && !H.players().some(p => p.c && (p.c.pose || (p.c._ease && p.c._ease.up)))))) { lay = false; layout(n - 1); }
      if (run !== !!music) { music = run ? 1 : 0; if (run) ctx.loopOn('gp_mu', 'radio_shaabi', { vol: 1 }); else { ctx.loopOff('gp_mu', .06); if (T >= s.d && stopped !== s.r) { stopped = s.r; H.sfx('whistle', { vol: .7 }); if (mine) { try { navigator.vibrate && navigator.vibrate(60); } catch { } } } } }
      H.players().forEach(p => {
        const c = p.c; if (!c || !p.on) return; c.noApart = true; const i = L.indexOf(p.u), y = c.root.position;
        if (i < 0) { const o = Object.values(s.out || {}), j = Math.max(0, o.indexOf(p.u)), x = C[0] + [-.8, .8, -1.55, 1.55, -2.3, 2.3][j], z = C[1] - 3.15; if (c.pose) c.clearPose(); if (Math.hypot(x - y.x, z - y.z) > .07) { glide(c, x, z, dt, 0, 2.62); return; } y.set(x, 0, z); c.targetYaw = Math.atan2(C[0] - x, C[1] - z); stand(c, 'clap', 'out' + s.r + (Math.floor(H.now() / 3000) % 2)); return; }
        if (s.over) { const wz = C[1] + CR + 1.1; if (c.pose) c.clearPose(); if (c._gk !== 'win' && Math.hypot(C[0] - y.x, wz - y.z) > .07) { glide(c, C[0], wz, dt, 0); return; } y.set(C[0], 0, wz); c.targetYaw = 0; stand(c, 'dance', 'win'); return; }
        const a = angP(i, n, clamp(T, 0, s.d)), k = S.find(([, v]) => v.u === p.u); let x = C[0] + Math.sin(a) * R, z = C[1] + Math.cos(a) * R;
        if (k && T >= s.d) { // بيجري على الكرسي
          const Q = spot(+k[0].slice(1), n - 1), u = clamp((T - s.d - k[1].t) / 520, 0, 1); if (u >= 1) { sit(c, 'sit' + s.r + k[0], Q); return; } if (c.pose) c.clearPose(); c._gk = 'run'; c.path = []; c.mode = 'walk'; const da = Math.atan2(Math.sin(Q.ry - a), Math.cos(Q.ry - a)), b = a + da * sm(u), r = R + (CR + .62 - R) * sm(u); y.set(C[0] + Math.sin(b) * r, 0, C[1] + Math.cos(b) * r); c.targetYaw = Math.atan2(C[0] + Math.sin(Q.ry) * (CR + .6) - y.x, C[1] + Math.cos(Q.ry) * (CR + .6) - y.z) || c.targetYaw; return;
        }
        if (c.pose) c.clearPose(); if (T < 0 && s.r > 1) { glide(c, x, z, dt, a + Math.PI / 2); return; } y.set(x, 0, z); if (run) { c._gk = 'orb'; c.path = []; c.mode = 'walk'; c.targetYaw = a + Math.PI / 2; } else { if (c.mode === 'walk') c.mode = 'idle'; c._gk = 'st'; c.targetYaw = T < 0 ? a + Math.PI / 2 : a + Math.PI; }
      });
      if (s.over) { H.act(); H.bar('خلصت اللعبة'); return; }
      const w = n === 2 && s.w ? L.map(u => `${H.esc(H.nameOf(u))} ${(s.w[u] || 0)}`).join(' : ') : '';
      H.bar(T < 0 ? `الجولة ${s.r} هتبدأ <b>${Math.ceil(-T / 1000)}</b>` : run ? `المزيكا شغالة، ${n} على ${base(n - 1)}${w ? ' · ' + w : ''}` : `اقعدوا! فاضل <b>${Math.max(0, n - 1 - S.length)}</b>`);
      if (mine) { const down = S.some(([, v]) => v.u === me), go = T >= s.d; H.act(down ? [] : [['sit', go ? 'اقعد!' : 'استنى المزيكا تقف', go ? 'g' : 'off', press]]); } else if (!saidOut) { saidOut = 1; H.act(); }
    },
    cam: dt => cam && ready && cam(dt),
    end() { cam && cam.off(); ctx.loopOff('gp_mu', .3); ctx.scene.remove(G); const me = ctx.me(); H.players().forEach(p => free(p.c)); free(me); if (C) { const i = Math.max(0, H.players().findIndex(p => p.u === H.uid())), a = i / 6 * TAU, f = ctx.grid().freeAt(C[0] + Math.sin(a) * 2, C[1] + Math.cos(a) * 2) ? [C[0] + Math.sin(a) * 2, C[1] + Math.cos(a) * 2] : C; me.place(f[0], f[1], a + Math.PI); } ctx.publish({ act: null, obj: null, face: null }); },
  };
}

/* ============================ استغماية للكل ============================ */
function hide(H) {
  const { ctx } = H, HT = 28, me = () => H.uid(); let vis = {}, losT = 0, heart = 0, ph = '', placed = false, base = null, lastN = -1, inId = null, saw = {};
  const INS = () => { const I = ctx.world.items, L = [...(ctx.world.wards || [])]; if (I.shower) L.push(I.shower); if (I.table) L.push(I.table); return L; }, label = it => it.id === 'shower' ? 'الدُش' : it.id === 'table' ? 'السفرة' : 'الدولاب';
  const near = (it, p, d = 1.5) => { const s = it.spots[0]; return Math.min(Math.hypot(s.ax - p.x, s.az - p.z), Math.hypot(it.x - p.x, it.z - p.z)) < d; }, nearIn = p => INS().filter(it => near(it, p)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
  const hiders = s => H.players().filter(p => p.u !== s.sk), left = s => hiders(s).filter(p => p.on && !(s.f || {})[p.u] && !(s.sf || {})[p.u]), seekT = s => 70 + 15 * hiders(s).length;
  function begin() { const L = H.players().map(p => p.u), last = ctx.store.get('gp_sk', null), o = L.filter(u => u !== last || L.length < 2), sk = o[(Math.random() * o.length) | 0]; ctx.store.set('gp_sk', sk); const b = ctx.hs().basePos(); H.set('', { sk, b: [b.x, b.z, b.yaw ?? b.ry ?? 0], t: H.now() + 1200, ph: 'hide' }); }
  const seeker = s => s.sk === me() || !!(s.f || {})[me()];   // اللي بيتمسك بيدوّر معاه
  function goIn(it) { inId = it.id; const m = ctx.me(); m.path = []; m.place(it.x, it.z, m.yaw); m.root.visible = false; H.set('in/' + me(), it.id); H.sfx(it.ward ? 'doorOpen' : 'cloth', { vol: .5 }); ctx.publish({ act: 'hide', obj: null, face: null }); H.toast(`إنت جوه ${label(it)}، متتحركش`, 2000); }
  function goOut() { const it = INS().find(i => i.id === inId), m = ctx.me(); inId = null; H.set('in/' + me(), null); if (it) m.place(it.spots[0].ax, it.spots[0].az, m.yaw); m.root.visible = true; m.mode = 'idle'; H.sfx('cloth', { vol: .5 }); ctx.publish({ act: null, obj: null, face: null }); }
  const crouch = () => { const m = ctx.me(); m.path = []; if (m.mode === 'hide') { m.act('idle'); ctx.publish({ act: null, obj: null, face: null }); } else { m.act('hide'); ctx.publish({ act: 'hide', obj: null, face: null }); } };
  const grab = u => H.tx('f/' + u, c => c ? undefined : { t: H.now(), by: me() });
  function open() { const it = nearIn(ctx.me().pos), s = H.s; if (!it) return; H.sfx(it.ward ? 'doorOpen' : 'cloth', { vol: .8 }); const L = left(s).filter(p => (s.in || {})[p.u] === it.id); if (!L.length) return H.toast(`${label(it)} فاضي`, 1500); L.forEach(p => grab(p.u)); }
  return {
    host() {
      const s = H.s, T = (H.now() - s.t) / 1000; if (!s.sk) { if (!this.b) { this.b = 1; begin(); } return; } if (s.over) { if (H.now() > s.over) H.finish(this.score(), s.why || ''); return; }
      if (!H.here(s.sk) && s.ph !== 'end') { H.set('', { ...s, over: H.now() + 500, why: 'اللي بيدوّر خرج' }); return; }
      if (s.ph === 'hide' && T > HT) { H.set('ph', 'seek'); H.set('t', H.now()); return; }
      if (s.ph === 'seek' && T > 1.5 && (!left(s).length || T > seekT(s))) H.set('over', H.now() + 2600);
    },
    score() { const s = H.s, r = {}, F = Object.entries(s.f || {}).sort((a, b) => a[1].t - b[1].t), all = hiders(s); if (s.why) { all.forEach(p => (r[p.u] = 1)); return r; } r[s.sk] = F.length + (all.length && F.length === all.length ? 1 : 0); all.forEach(p => { const i = F.findIndex(f => f[0] === p.u); r[p.u] = i < 0 ? 3 : i === F.length - 1 && all.length > 1 ? 1 : 0; }); F.forEach(([, f]) => { if (f.by !== s.sk) r[f.by] = (r[f.by] || 0) + 1; }); return r; },
    tick(dt) {
      const s = H.s; if (!s.sk) return; const m = ctx.me(), iSk = s.sk === me(), T = (H.now() - s.t) / 1000, found = !!(s.f || {})[me()], safe = !!(s.sf || {})[me()]; base = s.b;
      if (!placed) { placed = true; ctx.hs().prep(); if (iSk) { m.path = []; m.place(base[0], base[1], base[2]); m.act('count'); ctx.publish({ act: 'count', obj: null, face: null }); H.fix(true); } if (!iSk) H.big(`<small>${iSk ? '' : `${H.esc(H.nameOf(s.sk))} ${g2(H.gOf(s.sk), 'بيعدّ', 'بتعدّ')}، استخبوا!`}</small>`, 2200); }
      if (s.ph !== ph) { if (s.ph === 'seek') { H.sfx('whistle', { vol: .6 }); H.blind(); if (iSk) { H.fix(false); m.act('idle'); ctx.publish({ act: null, obj: null, face: null }); } H.big(`<small>${iSk ? 'يلا دوّر' : 'بدأ التدوير'}</small>`, 1300); } ph = s.ph; }
      for (const u in s.f || {}) if (!saw[u]) { saw[u] = 1; if (u === me()) { if (inId) goOut(); if (m.mode === 'hide') crouch(); H.big('<small>اتمسكت! دوّر معاه</small>', 1600); H.sfx('fail'); } else { H.toast(`${H.nameOf(u)} ${g2(H.gOf(u), 'اتمسك', 'اتمسكت')}`, 2200); H.sfx('success', { vol: .6 }); } }
      for (const u in s.sf || {}) if (!saw['s' + u]) { saw['s' + u] = 1; H.toast(u === me() ? 'لمست الحيطة ونجيت' : `${H.nameOf(u)} ${g2(H.gOf(u), 'لمس الحيطة ونجا', 'لمست الحيطة ونجت')}`, 2400); H.sfx(u === me() ? 'win' : 'ding', { vol: .7 }); }
      // مين باين لمين
      const sk = seeker(s), P = H.players(); if ((losT -= dt) <= 0) { losT = .16; for (const p of P) if (p.u !== me() && p.c) vis[p.u] = ctx.hs().sees(m, p.c); }
      for (const p of P) { if (!p.c || p.u === me()) continue; const gone = p.u !== s.sk && !(s.f || {})[p.u] && !(s.sf || {})[p.u], inn = (s.in || {})[p.u]; p.c.root.visible = !(gone && (inn || (sk && !vis[p.u]))); p.c.root.userData.hideTag = gone && (sk || !!inn); }
      if (inId) { m.root.visible = false; m.root.userData.hideTag = true; } else { m.root.visible = true; m.root.userData.hideTag = false; }
      if (s.over) { H.act(); H.bar('خلص الوقت'); return; }
      if (s.ph === 'hide') {
        const l = Math.max(0, Math.ceil(HT - T)); if (iSk) { H.blind(`<div style="font-size:64px">🙈</div><b>${l}</b>إنت اللي هتدوّر، استنى الكل يستخبى`); if (l !== lastN) { lastN = l; H.sfx('tick', { vol: .4 }); } return; } H.bar(`استخبى! <b>${l}</b>`);
      } else {
        const l = Math.max(0, Math.ceil(seekT(s) - T)), n = left(s).length;
        if (sk) {
          H.bar(`فاضل ${n} مستخبي · <b>${l}</b>`); const it = nearIn(m.pos); H.act(it ? [['open' + it.id, it.id === 'table' ? 'بص تحت السفرة' : `افتح ${label(it)}`, 'b', open]] : []);
          for (const p of left(s)) if (p.c && vis[p.u] && !(s.in || {})[p.u] && Math.hypot(p.c.pos.x - m.pos.x, p.c.pos.z - m.pos.z) < 1.15 && !(saw['g' + p.u] > H.now() - 1500)) { saw['g' + p.u] = H.now(); grab(p.u); }
          return;
        }
        if (safe) { H.act(); H.bar(`إنت نجيت، فاضل ${n} · <b>${l}</b>`); return; }
        const S = P.filter(p => (p.u === s.sk || (s.f || {})[p.u]) && p.c).map(p => Math.hypot(p.c.pos.x - m.pos.x, p.c.pos.z - m.pos.z)), d = Math.min(99, ...S);
        H.bar(d < 4 ? `قرّبوا منك! <b>${l}</b>` : `اجري المس حيطة العدّ أو خليك مستخبي · <b>${l}</b>`); if (d < 3.4 && (heart -= dt) <= 0) { heart = Math.max(.35, d / 3.2); H.sfx('heart', { vol: 1 - d / 4.5 }); }
        if (!found && T > 4 && !inId && Math.hypot(m.pos.x - base[0], m.pos.z - base[1]) < .95) H.tx('sf/' + me(), c => c ? undefined : H.now());
      }
      const it = nearIn(m.pos), busyIn = it && Object.entries(s.in || {}).some(([u, v]) => v === it.id && u !== me());
      H.act(inId ? [['out', 'اطلع', 'off', goOut]] : [...(it && !busyIn ? [['in' + it.id, it.id === 'table' ? 'انزل تحت السفرة' : `ادخل ${label(it)}`, 'g', () => goIn(it)]] : []), ['cr', m.mode === 'hide' ? 'قوم' : 'وطّي هنا', 'b', crouch]]);
      if (inId) H.fix(true); else if (document.body.classList.contains('gfix')) H.fix(false);
    },
    end() { const m = ctx.me(); if (inId) { const it = INS().find(i => i.id === inId); it && m.place(it.spots[0].ax, it.spots[0].az, 0); inId = null; } for (const p of H.players()) if (p.c) { p.c.root.visible = true; p.c.root.userData.hideTag = false; } m.root.visible = true; m.root.userData.hideTag = false; m.mode = 'idle'; ctx.publish({ act: null, obj: null, face: null }); },
  };
}

/* ============================ مين الحرامي ============================ */
const LOOT = [['الساعة الدهب', '#e8b93c'], ['الفازة الزرقا', '#3b7be0'], ['التمثال الصغير', '#d9d4c8'], ['الكاس الأحمر', '#d5432f'], ['علبة المجوهرات', '#8e5bd6']], ROUNDS = 3;
const PLACES = [[-1.3, 4.9], [2.2, 1.0], [-4.5, -1.3], [5.5, -1.2], [1.1, -2.4], [6.3, 5.3], [-7.1, 1.9]];
function thief(H) {
  const { ctx } = H, G = new THREE.Group(), DARK = 34, TALK = 50, me = () => H.uid(); ctx.scene.add(G); let obj = [], key = '', ph = '', log = [], logT = 0, wit = null, flash = 0, used = -1, blocks = [], dark = false, trail = [];
  const room = p => { const r = ctx.roomOf(p.x, p.z); return r === 'main' ? (p.x < 0 ? 'الصالة' : 'المطبخ') : { bed: 'أوضة النوم', bath: 'الحمام', baby: 'الأوضة التانية', out: 'الجنينة' }[r] || 'البيت'; };
  function make(i) {
    const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: '#efe8dc', roughness: .7 }), m = new THREE.MeshStandardMaterial({ color: LOOT[i][1], roughness: .25, metalness: i < 1 || i === 3 ? .7 : .25, emissive: LOOT[i][1], emissiveIntensity: .32 }), a = (geo, y, x = 0, z = 0, q = m) => { const o = new THREE.Mesh(geo, q); o.position.set(x, y, z); o.castShadow = true; k.add(o); return o; }, k = new THREE.Group();
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.17, .2, .72, 24), w); p.position.y = .36; p.castShadow = p.receiveShadow = true; g.add(p); const t = new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, .04, 24), w); t.position.y = .74; g.add(t);
    if (i === 0) { a(new THREE.CylinderGeometry(.1, .1, .05, 26).rotateX(Math.PI / 2), .90); a(new THREE.CylinderGeometry(.083, .083, .055, 26).rotateX(Math.PI / 2), .90, 0, 0, new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: .5 })); a(new THREE.BoxGeometry(.14, .03, .08), .775); }
    else if (i === 1) a(new THREE.LatheGeometry([[0, 0], [.05, 0], [.09, .07], [.085, .13], [.04, .19], [.055, .23]].map(q => new THREE.Vector2(...q)), 26), .76);
    else if (i === 2) { a(new THREE.CapsuleGeometry(.04, .09, 6, 14), .86); a(new THREE.SphereGeometry(.036, 16, 12), .965); a(new THREE.CylinderGeometry(.06, .07, .03, 18), .775); }
    else if (i === 3) { a(new THREE.LatheGeometry([[0, 0], [.055, 0], [.012, .03], [.012, .10], [.06, .14], [.07, .22], [.06, .22], [.04, .15], [0, .13]].map(q => new THREE.Vector2(...q)), 26), .76); }
    else { a(new THREE.BoxGeometry(.2, .1, .14), .81); a(new THREE.CylinderGeometry(.07, .07, .2, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), .86); a(new THREE.SphereGeometry(.014, 10, 8), .84, 0, .075, new THREE.MeshStandardMaterial({ color: '#ffd76a', metalness: .8, roughness: .2 })); }
    g.add(k); g.loot = k; return g;
  }
  const setup = s => { wipe(); s.it.forEach(([x, z], i) => { const g = make(i); g.position.set(x, 0, z); G.add(g); obj.push(g); ctx.grid().blockRect(x, z, .36, .36, 0, .1); blocks.push([x, z]); }); };
  function wipe() { obj.forEach(o => G.remove(o)); obj = []; blocks.forEach(([x, z]) => ctx.grid().unblockRect(x, z, .36, .36, 0, .1)); blocks = []; }
  const setD = v => { if (dark === v) return; dark = v; ctx.setDark(v); };
  function round(r, pts, prev) {
    const L = H.players().filter(p => p.on).map(p => p.u), o = L.filter(u => u !== prev || L.length < 3), th = o[(Math.random() * o.length) | 0], g = ctx.grid();
    const Q = PLACES.map(a => a).sort(() => Math.random() - .5).map(([x, z]) => g.nearestFree(x, z, 1.5)).filter(Boolean).slice(0, 5).map(a => [+a[0].toFixed(2), +a[1].toFixed(2)]);
    H.set('', { r, th, it: Q, ph: 'dark', t: H.now() + 3500, pts: pts || {} });
  }
  const steal = i => { const T = H.now(), old = trail.find(a => T - a[0] < 6500) || trail[0]; H.tx('got', c => c ? undefined : { i, t: T, f: old ? old[1] : room(ctx.me().pos) }).then(r => { if (r.committed) { H.toast('سرقتها! امشي بعيد قبل ما النور ييجي', 2400); try { navigator.vibrate && navigator.vibrate(40); } catch { } } }); };
  const votes = s => Object.entries(s.v || {}).filter(([, t]) => t);
  function verdict(s) { const n = {}; votes(s).forEach(([, t]) => (n[t] = (n[t] || 0) + 1)); const o = Object.entries(n).sort((a, b) => b[1] - a[1]); return { n, top: o[0] && (!o[1] || o[1][1] < o[0][1]) ? o[0][0] : null }; }
  return {
    host() {
      const s = H.s, T = (H.now() - s.t) / 1000; if (!s.ph) { if (!this.b) { this.b = 1; round(1); } return; }
      if (s.ph === 'dark' && ((s.got && H.now() - s.got.t > 6000) || T > DARK || !H.here(s.th))) { if (!s.got) { const pts = { ...(s.pts || {}) }; H.players().forEach(p => { if (p.u !== s.th) pts[p.u] = (pts[p.u] || 0) + 1; }); H.set('', { ...s, ph: 'show', t: H.now(), pts, none: 1 }); } else H.set('', { ...s, ph: 'talk', t: H.now() }); return; }
      if (s.ph === 'talk') { const L = H.players().filter(p => p.on); if (T < 4 || (votes(s).length < L.length && T < TALK)) return; const { top } = verdict(s), pts = { ...(s.pts || {}) }, ok = top === s.th; if (!ok) pts[s.th] = (pts[s.th] || 0) + 3; votes(s).forEach(([u, t]) => { if (t === s.th && u !== s.th) pts[u] = (pts[u] || 0) + (ok ? 2 : 1); }); H.set('', { ...s, ph: 'show', t: H.now(), pts, ok: ok ? 1 : 0, w: votes(s).filter(([u, t]) => t === s.th && u !== s.th).map(([u]) => u) }); return; }
      if (s.ph === 'show' && T > 7) { if (s.r >= ROUNDS) H.finish(s.pts || {}); else round(s.r + 1, s.pts, s.th); }
    },
    score: () => H.s.pts || {},
    tick(dt) {
      const s = H.s; if (!s.ph) return; const m = ctx.me(), T = (H.now() - s.t) / 1000, iTh = s.th === me(), k = s.r + s.ph;
      if (k !== key) {
        const np = key; key = k; if (s.ph === 'dark') { setup(s); log = []; trail = []; wit = null; used = -1; H.card(); H.big(`<small>الجولة ${s.r} من ${ROUNDS}</small>${iTh ? 'إنت الحرامي' : 'خلي بالك'}`, 3000); H.sfx(iTh ? 'heart' : 'ding'); }
        if (s.ph === 'talk') { H.sfx('ding'); if (obj[s.got.i]) obj[s.got.i].loot.visible = false; }
        if (s.ph === 'show') { const ok = s.ok, tn = H.esc(H.nameOf(s.th)); H.sfx(s.none || (ok ? !iTh : iTh) ? 'win' : 'fail'); const w = Object.values(s.w || {}).map(u => H.esc(H.nameOf(u))); H.card(`<h3>${s.none ? '😴' : ok ? '🚨' : '🏃'}</h3><p class="vs-sub" style="font-size:18px"><b>${tn}</b> ${g2(H.gOf(s.th), 'كان الحرامي', 'كانت الحرامية')}<br>${s.none ? 'ومسرقش حاجة' : ok ? 'واتقفش' : 'وهرب بالحاجة'}</p>${w.length ? `<p class="vs-sub">اللي عرفوه: ${w.join('، ')}</p>` : ''}<p class="vs-sub">${H.players().map(p => `${H.esc(p.n)} ${(s.pts || {})[p.u] || 0}`).join(' · ')}</p>`); }
      }
      setD(s.ph === 'dark' && T > 0); const hid = s.ph === 'dark' && T > 0;
      for (const p of H.players()) if (p.c && p.u !== me()) { const d = Math.hypot(p.c.pos.x - m.pos.x, p.c.pos.z - m.pos.z), fl = flash > H.now(); p.c.root.userData.hideTag = hid && !(fl && d < 5); p.c.root.visible = !hid || d < (fl ? 7 : 3.4); }   // في الضلمة بتشوف اللي جنبك بس، والكشاف بيوريك أبعد وبالاسم
      if (s.got && obj[s.got.i]) obj[s.got.i].loot.visible = false;
      if (s.ph === 'dark') {
        if (T < 0) { H.bar(`النور هيقطع <b>${Math.ceil(-T)}</b>`); return; }
        if ((logT -= dt) <= 0) { logT = .4; const L = H.players().filter(p => p.u !== me() && p.c && Math.hypot(p.c.pos.x - m.pos.x, p.c.pos.z - m.pos.z) < 3.4 && ctx.hs().sees(m, p.c)).map(p => p.u); log.push([H.now(), room(m.pos), L]); if (log.length > 120) log.shift(); trail.push([H.now(), room(m.pos)]); if (trail.length > 40) trail.shift(); }
        if (s.got && !wit && H.now() - s.got.t > 900) { const W = log.filter(l => Math.abs(l[0] - s.got.t) < 1300), S = new Set(W.flatMap(l => l[2])); wit = { r: (W[0] || log[log.length - 1] || [])[1] || room(m.pos), L: [...S] }; }
        const l = Math.max(0, Math.ceil(s.got ? 6 - (H.now() - s.got.t) / 1000 : DARK - T)); H.bar(iTh ? (s.got ? `اهرب! النور جاي <b>${l}</b>` : `اسرق حاجة قبل النور <b>${l}</b>`) : `النور قاطع، راقب اللي حواليك <b>${l}</b>`);
        if (iTh && !s.got) { let b = null, bd = 1.15; s.it.forEach(([x, z], i) => { const d = Math.hypot(x - m.pos.x, z - m.pos.z); if (d < bd) { bd = d; b = i; } }); H.act(b === null ? [] : [['st' + b, `اسرق ${LOOT[b][0]}`, '', () => steal(b)]]); }
        else if (!iTh && used !== s.r) H.act([['fl', 'نوّر الكشاف لحظة', 'b', () => { used = s.r; flash = H.now() + 2600; H.sfx('click'); }]]); else H.act();
        return;
      }
      H.act(); if (s.ph === 'talk') {
        const l = Math.max(0, Math.ceil(TALK - T)), v = (s.v || {})[me()], W = wit || { r: room(m.pos), L: [] }, al = W.L.filter(u => u !== me());
        H.bar(`اتكلموا وصوّتوا <b>${l}</b>`);
        const c = H.card(`<h3>🔎</h3><p class="vs-sub"><b>اتسرق: ${LOOT[s.got.i][0]}</b> من ${room({ x: s.it[s.got.i][0], z: s.it[s.got.i][1] })}<br>الحرامي قبلها كان في ${H.esc(s.got.f || '')}</p><p class="vs-sub">إنت كنت في ${H.esc(W.r)}، ${al.length ? `وجنبك ${al.map(u => H.esc(H.nameOf(u))).join(' و')}` : 'ومكانش حد جنبك'}</p><div class="gp-g">${H.players().filter(p => p.u !== me()).map(p => `<button data-v="${p.u}" ${v ? 'disabled' : ''} style="${v === p.u ? 'outline:3px solid #d5432f;opacity:1' : ''}"><span>${p.g === 'f' ? '👧' : '👦'}</span><div>${H.esc(p.n)}</div></button>`).join('')}</div><p class="vs-sub">${v ? 'مستنيين باقي الأصوات' : 'مين الحرامي؟'}</p>`);
        if (c && !c.hk) { c.hk = 1; c.classList.add('gp-s'); c.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b || b.disabled) return; H.sfx('pop'); H.set('v/' + me(), b.dataset.v); }); }
      } else H.bar(`نتيجة الجولة ${s.r}`);
    },
    end() { setD(false); wipe(); ctx.scene.remove(G); for (const p of H.players()) if (p.c) { p.c.root.userData.hideTag = false; p.c.root.visible = true; } },
  };
}

/* ============================ تحدي طبخ ============================ */
const DISH = [['بيتزا', '#e8b04a', '#c43a28'], ['كشري', '#b98148', '#8a3f22'], ['سلطة', '#7fb24a', '#d5432f'], ['مكرونة', '#e9c46a', '#c8442c'], ['كيكة', '#7a4a2c', '#f7d9e0']], GAR = ['🌿', '🍅', '🧀', '🌶️'];
function cook(H) {
  const { ctx } = H, G = new THREE.Group(), MAX = 95, me = () => H.uid(), R0 = rng(parseInt(H.P.id, 36) % 1e9), D = DISH[(R0() * DISH.length) | 0]; ctx.scene.add(G); let C = null, cam = null, ready = false, ST = [], step = -1, S = {}, sent = -1, tot = 0, ui = null, camp = 0, saidV = 0;
  const parts = [30, 30, 20, 20], NM = ['قطّع على الخط', 'ظبّط النار', 'تبّل', 'زيّن الطبق'];
  const pos = (i, n) => { const row = n > 3 ? (i / 3 | 0) : 0, inR = n > 3 ? (row ? n - 3 : 3) : n, k = n > 3 ? i % 3 : i; return [C[0] + (k - (inR - 1) / 2 + (row && inR % 2 ? .5 : 0)) * 1.55, C[1] + (row ? -1.05 : n > 3 ? .85 : 0)]; };
  function station(i, n) {
    const [x, z] = pos(i, n), g = new THREE.Group(), M = (c, r = .6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), a = (geo, m, px, y, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, y, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    a(new THREE.BoxGeometry(1.15, .82, .5), M(['#c95b6b', '#3d7ea6', '#d99a2b', '#4f9a68', '#8560b0', '#d2703a'][i]), 0, .41, 0); a(new THREE.BoxGeometry(1.25, .05, .62), M('#ece4d6', .35), 0, .845, 0);
    a(new THREE.BoxGeometry(.34, .025, .24), M('#b07a48'), .39, .882, -.05); for (let q = 0; q < 6; q++) a(new THREE.CylinderGeometry(.03, .03, .014, 12), M(q % 2 ? '#d5432f' : '#7fb24a'), .30 + q * .035, .902, -.05 + (q % 3 - 1) * .05);
    a(new THREE.CylinderGeometry(.15, .12, .08, 24), M('#33363c', .4, .5), -.38, .91, -.02); a(new THREE.BoxGeometry(.03, .02, .2), M('#1c1c20'), -.38, .935, -.25); const pan = a(new THREE.CylinderGeometry(.135, .135, .01, 24), M(D[1]), -.38, .9525, -.02);
    // سكينة ومعلقة خشب وملّاحة: بتتمسك في الإيد وقت خطوتها (نسخة 190)
    const T = (L, o) => { const k = new THREE.Group(); L.forEach(([geo, m, z]) => { const e = new THREE.Mesh(geo, m); e.position.z = z; e.castShadow = true; k.add(e); }); k.home = o; g.add(k); return k; };
    const knife = T([[new THREE.BoxGeometry(.022, .026, .11), M('#2a2420'), 0], [new THREE.BoxGeometry(.004, .036, .17), M('#d6dbe0', .25, .8), .14]], [.60, .885, -.12]), spoon = T([[new THREE.CylinderGeometry(.007, .008, .24, 8).rotateX(Math.PI / 2), M('#b98148'), .08], [new THREE.SphereGeometry(.026, 12, 8).scale(1, .4, 1.4), M('#b98148'), .21]], [-.15, .88, -.18]), salt = T([[new THREE.CylinderGeometry(.018, .022, .06, 12).rotateX(Math.PI / 2), M('#f4f1ea', .3), 0], [new THREE.CylinderGeometry(.018, .018, .014, 12).rotateX(Math.PI / 2), M('#9aa3ab', .3, .7), .037]], [-.13, .90, .10]);
    const plate = new THREE.Group(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(.17, .11, .025, 30), M('#fbfaf6', .25)); plate.add(p); const f = new THREE.Mesh(new THREE.SphereGeometry(.125, 24, 12, 0, 7, 0, Math.PI / 2), M(D[1])); f.scale.y = .42; f.position.y = .012; plate.add(f); plate.f = f; plate.b = [...Array(9)].map((_, q) => { const b = new THREE.Mesh(new THREE.SphereGeometry(.02, 10, 8), M(q % 3 === 2 ? '#4f8a35' : D[2])); const an = q * 2.4, r = .03 + (q / 9) * .075; b.position.set(Math.cos(an) * r, .055 - r * .22, Math.sin(an) * r); plate.add(b); return b; }); plate.traverse(o => { o.castShadow = true; }); plate.position.set(0, .885, -.03); plate.visible = false; g.add(plate); }
    g.position.set(x, 0, z); G.add(g); return { g, pan, plate, x, z, knife, spoon, salt, sx: 0 };
  }
  const begin = () => H.set('', { c: spotFor(H, 2.6), t: H.now() + 4500, ph: 'cook', st: {} });
  /* ---------- الخطوات ---------- */
  function sheet(h) { if (!ui) { ui = H.el('gp-ck'); document.body.appendChild(ui); const s = document.createElement('style'); s.textContent = '.gp-ck{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 14px);z-index:42;width:min(420px,94vw);background:var(--card);border-radius:22px;padding:14px 16px 16px;box-shadow:0 14px 40px rgba(0,0,0,.4);text-align:center;touch-action:none;user-select:none;-webkit-user-select:none}.gp-ck h4{margin:0 0 10px;font-size:18px;display:flex;justify-content:space-between}.gp-ck h4 i{font-style:normal;color:#b3541e}.ck-t{position:relative;height:42px;border-radius:14px;background:linear-gradient(90deg,#d5432f,#e8b04a 30%,#4f9a4f 46%,#4f9a4f 54%,#e8b04a 70%,#d5432f);overflow:hidden}.ck-t u{position:absolute;top:-2px;bottom:-2px;width:7px;margin-left:-3.5px;background:#fff;border-radius:4px;box-shadow:0 0 0 2px #2a2420}.ck-v{position:relative;height:42px;border-radius:14px;background:#e6dccf;overflow:hidden}.ck-v em{position:absolute;top:0;bottom:0;background:#4f9a4f;opacity:.75}.ck-v u{position:absolute;top:0;bottom:0;inset-inline-start:auto;left:0;background:#d5432f;width:0}.ck-v s{position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;background:#2a2420}.gp-ck button{margin-top:12px;width:100%;min-height:58px;border:0;border-radius:18px;background:#d5432f;color:#fff;font:800 20px Cairo,system-ui,sans-serif;touch-action:none}.gp-ck button:active{filter:brightness(.88)}.ck-g{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.ck-g button{margin:0;background:#f5ede4;font-size:30px;min-height:62px}.ck-q{font-size:34px;letter-spacing:8px;min-height:46px}'; document.head.appendChild(s); } if (ui.k !== h) { ui.k = h; ui.innerHTML = h; } }
  function nextStep() {
    step++; S = { t: 0, sc: 0, n: 0, x: 0, dir: 1, v: 0 }; if (step > 3) { ui && (ui.remove(), ui = null); H.set('st/' + me(), { k: 4, p: Math.round(tot) }); H.big(`<small>طبقك خد</small>${Math.round(tot)}`, 1700); H.sfx('success'); return; }
    H.set('st/' + me(), { k: step, p: Math.round(tot) }); const hd = `<h4>${NM[step]}<i>${step + 1} من 4</i></h4>`;
    if (step === 0) { sheet(hd + '<div class="ck-t"><u></u></div><button data-b>قطّع</button>'); ui.querySelector('[data-b]').onpointerdown = e => { e.preventDefault(); if (S.lock > S.t) return; S.lock = S.t + .18; const d = Math.abs(S.x - .5), q = d < .045 ? 1 : d < .1 ? .8 : d < .2 ? .45 : .1; S.sc += q / 6; S.n++; H.sfx('chop' , { vol: .7 }); ui.querySelector('i').textContent = q === 1 ? 'مظبوط!' : q > .7 ? 'حلو' : 'بعيد'; if (S.n >= 6) done(); }; }
    if (step === 1) { S.v = .2; S.z = .55; sheet(hd + '<div class="ck-v"><em></em><s></s></div><button data-b>علّي النار، دوس وسيب</button>'); const b = ui.querySelector('[data-b]'); b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } S.hold = 1; }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { S.hold = 0; }; }
    if (step === 2) { S.g = [.35 + R0() * .4, .3 + R0() * .5]; salt(hd); }
    if (step === 3) { S.q = [...Array(5)].map(() => (Math.random() * 4) | 0); sheet(hd + `<div class="ck-q">${S.q.map(i => GAR[i]).join('')}</div><div class="ck-g">${GAR.map((g, i) => `<button data-i="${i}">${g}</button>`).join('')}</div>`); ui.onpointerdown = e => { const b = e.target.closest('[data-i]'); if (!b || step !== 3 || S.t < 2.6) return; e.preventDefault(); const ok = +b.dataset.i === S.q[S.n]; S.sc += ok ? .2 : 0; H.sfx(ok ? 'pop' : 'fail', { vol: .6 }); S.n++; ui.querySelector('.ck-q').textContent = S.q.slice(0, S.n).map((i, k) => GAR[i]).join('') + '▫️'.repeat(5 - S.n); if (S.n >= 5) done(); }; }
  }
  function salt(hd) { S.v = 0; S.hold = 0; sheet(hd + `<div class="ck-v" data-n="${S.n}"><u></u><s style="left:${S.g[S.n] * 100}%"></s></div><button data-b>${S.n ? 'رشّ البهارات' : 'رشّ الملح'}، سيب عند الخط</button>`); const b = ui.querySelector('[data-b]'); b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } if (!S.wait) S.hold = 1; }; const up = () => { if (!S.hold) return; S.hold = 0; const d = Math.abs(S.v - S.g[S.n]), q = clamp(1.08 - d * 5, 0, 1); S.sc += q / 2; H.sfx(q > .6 ? 'success' : 'fail', { vol: .5 }); S.wait = 1; const k = step; setTimeout(() => { if (step !== k) return; S.wait = 0; S.n++; S.n > 1 ? done() : salt(hd); }, 550); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = up; }
  function done() { tot += parts[step] * clamp(S.sc, 0, 1); const k = step; step = k + .5; setTimeout(() => { step = k; nextStep(); }, 450); }
  function play(dt) {
    S.t += dt; if (!ui) return;
    if (step === 0) { const v = .55 + S.n * .13; S.x += S.dir * v * dt * 1.35; if (S.x > 1) { S.x = 1; S.dir = -1; } if (S.x < 0) { S.x = 0; S.dir = 1; } ui.querySelector('u').style.left = S.x * 100 + '%'; }
    if (step === 1) { S.z = .55 + Math.sin(S.t * .9) * .22; S.v = clamp(S.v + (S.hold ? .62 : -.48) * dt, 0, 1); const w = .24, inn = Math.abs(S.v - S.z) < w / 2; if (S.t > 1) S.sc += inn ? dt / 9 : 0; const em = ui.querySelector('em'), l = ui.querySelector('s'); em.style.left = (S.z - w / 2) * 100 + '%'; em.style.width = w * 100 + '%'; l.style.left = S.v * 100 + '%'; ui.querySelector('i').textContent = `${Math.max(0, Math.ceil(10 - S.t))} ثانية`; if (S.t > 10) done(); }
    if (step === 2 && S.hold) { S.v = Math.min(1, S.v + dt * .62); ui.querySelector('u').style.width = S.v * 100 + '%'; }
    if (step === 3 && S.t > 2.6 && !S.shut) { S.shut = 1; ui.querySelector('.ck-q').textContent = '▫️▫️▫️▫️▫️'; ui.querySelector('h4').firstChild.data = 'رتّبهم زي ما شفت'; }
  }
  H.fix(true);
  const stOf = (s, u) => (s.st || {})[u] || { k: -1, p: 0 }, total = (s, u) => stOf(s, u).p + 10 * Object.values(s.v || {}).filter(x => x === u).length;
  return {
    host() {
      const s = H.s; if (!s.c) { if (!this.b) { this.b = 1; begin(); } return; } const T = (H.now() - s.t) / 1000, L = H.players().filter(p => p.on);
      if (s.ph === 'cook' && T > 3 && (L.every(p => stOf(s, p.u).k >= 4) || T > MAX)) { H.set('ph', L.length > 2 ? 'taste' : 'show'); H.set('t', H.now() + 1500); }
      else if (s.ph === 'taste' && T > 2 && (L.every(p => (s.v || {})[p.u]) || T > 25)) { H.set('ph', 'show'); H.set('t', H.now()); }
      else if (s.ph === 'show' && T > 6) H.finish(this.score());
    },
    score() { const s = H.s, L = H.players().map(p => [p.u, total(s, p.u)]).sort((a, b) => b[1] - a[1]), r = {}; L.forEach(([u, v], i) => (r[u] = i && v === L[i - 1][1] ? r[L[i - 1][0]] : i === 0 ? 3 : i === 1 ? 2 : 1)); return r; },
    tick(dt) {
      const s = H.s; if (!s.c) return; const P = H.players(), n = P.length;
      if (!C) { C = s.c; cam = camAt(H, [C[0], C[1]], n > 3 ? 4.9 : 4.2, n > 3 ? 3.3 : 2.6, innerWidth < (window.__vh || innerHeight) ? .3 : .8); ST = P.map((p, i) => station(i, n)); enter(H, () => { ready = true; const q = ST[P.findIndex(p => p.u === me())]; if (q) { ctx.me().place(q.x, q.z - .52, 0); ctx.publish({ act: 'cook', obj: null, face: null }); } }); return; } if (!ready) return;
      const T = (H.now() - s.t) / 1000;
      P.forEach((p, i) => { const c = p.c, q = ST[i], a = stOf(s, p.u); if (!q) return; if (c && p.on) { c.noApart = true; const md = s.ph !== 'cook' || T < 0 ? (s.ph === 'show' && this.score()[p.u] === 3 ? 'dance' : s.ph === 'show' ? 'clap' : 'idle') : ['chop', 'cook', 'give', 'chop'][a.k] || (a.k >= 4 ? 'clap' : 'idle'); stand(c, md, md + (md === 'clap' || md === 'give' ? Math.floor(H.now() / 2900) : '')); { const on = s.ph === 'cook' && T >= 0, w = !on ? 0 : a.k === 0 ? .44 : a.k === 1 || a.k === 2 ? -.24 : 0; q.sx += (w - q.sx) * Math.min(1, dt * 4); c.root.position.set(q.x + q.sx, 0, q.z - .52); c.targetYaw = 0; } }
        q.plate.visible = a.k >= 3 || s.ph !== 'cook'; q.pan.visible = !q.plate.visible; if (q.plate.visible && !q.dec) { q.dec = 1; q.plate.b.forEach(b => { b.visible = false; }); } if (q.plate.visible && (a.k >= 4 || s.ph !== 'cook') && !q.set) { q.set = 1; const v = a.p / 100; q.plate.b.forEach((b, k) => { b.visible = k < Math.round(v * 9); }); if (v < .4) q.plate.f.material.color.set('#3a2a1e'); } });
      if (s.ph === 'cook') {
        if (T < 0) { H.bar(`هنعمل ${D[0]} <b>${Math.ceil(-T)}</b>`); return; } if (step === -1) nextStep(); if (Number.isInteger(step) && step >= 0 && step < 4) play(dt); if (T > MAX - .5 && step < 4 && ui) { ui.remove(); ui = null; step = 9; H.set('st/' + me(), { k: 4, p: Math.round(tot) }); }
        H.bar(step >= 4 ? `استنى الباقي يخلص · <b>${Math.max(0, Math.ceil(MAX - T))}</b>` : `${D[0]} · <b>${Math.max(0, Math.ceil(MAX - T))}</b>`);
      } else if (s.ph === 'taste') {
        if (T < 0) { H.bar('دوقوا الأطباق'); return; } const v = (s.v || {})[me()]; H.bar(`أحلى طبق؟ <b>${Math.max(0, Math.ceil(25 - T))}</b>`);
        const c = H.card(`<h3>👨‍🍳</h3><p class="vs-sub">${v ? 'مستنيين باقي الأصوات' : 'صوّت لأحلى طبق غير طبقك'}</p><div class="gp-g">${P.filter(p => p.u !== me()).map(p => `<button data-v="${p.u}" ${v ? 'disabled' : ''} style="${v === p.u ? 'outline:3px solid #2e8b57;opacity:1' : ''}"><span>🍽️</span><div>طبق ${H.esc(p.n)}<small>خد ${stOf(s, p.u).p} من 100</small></div></button>`).join('')}</div>`);
        if (c && !c.hk) { c.hk = 1; c.classList.add('gp-s'); c.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b || b.disabled) return; H.sfx('pop'); H.set('v/' + me(), b.dataset.v); }); }
      } else { H.card(); H.bar(P.map(p => [p, total(s, p.u)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([p, v]) => `${H.esc(p.n)} ${v}`).join(' · ')); }
    },
    // الإيدين على الشغل: السكينة على اللوح، والمعلقة في الطاسة، والملح فوقها، والتزيين على الطبق
    pose() {
      const s = H.s; if (!C || !ready || !s.c) return; const T = (H.now() - s.t) / 1000, t = H.now() / 1000;
      H.players().forEach((p, i) => {
        const c = p.c, q = ST[i], k = stOf(s, p.u).k; if (!q) return;
        for (const o of [q.knife, q.spoon, q.salt]) { o.position.set(...o.home); o.rotation.set(0, o === q.spoon ? .5 : o === q.knife ? .1 : 0, 0); if (o === q.salt) o.rotation.x = -Math.PI / 2; }
        if (!c || !p.on || !c.grab || !c.rb || !c.model || !c.root.visible || s.ph !== 'cook' || T < 0 || k < 0 || k > 3 || Math.abs(c.root.position.x - q.x) > .6) return;
        const W = (x, y, z) => V(q.x + x, y, q.z + z), tt = t + i * 1.7, hold = (o, to) => { if (c.palm) c.palm('R', o.position); q.g.worldToLocal(o.position); o.lookAt(to); };
        c.lean && c.lean('Bip01_Head', V(0, -.5, .6), .2);
        const pR = V(-.55, -1, -.35), pL = V(.55, -1, -.35);
        if (k === 0) {
          const cut = Math.abs(Math.sin(tt * 5.5)), e = .32 + ((tt * .12) % 1) * .1;
          c.grab('R', W(e + .03, .945 + cut * .05, -.19), V(.85, -.25, .45), V(0, -1, -.2), pR, .85); hold(q.knife, W(e, .895 + cut * .035, -.01));
          c.grab('L', W(e + .13, .935, -.06), V(-.7, -.35, .75), V(0, -1, 0), pL, .5);
        } else if (k === 1) {
          const a = tt * 3.2; c.grab('R', W(-.40 + Math.cos(a) * .035, 1.075, -.13 + Math.sin(a) * .03), V(.75, -.35, .5), V(.2, -.8, .1), pR, .8); hold(q.spoon, W(-.38 + Math.cos(a) * .075, .945, -.0 + Math.sin(a) * .07));
          c.grab('L', W(-.38, .945, -.28), V(-.8, -.1, .5), V(0, -1, 0), pL, .8);
        } else if (k === 2) {
          const j = Math.sin(tt * 13) * .018; c.grab('R', W(-.41, 1.15 + j, -.07), V(.8, -.1, .5), V(.1, -1, .1), pR, .75); hold(q.salt, W(-.36, .9, -.02));
          c.grab('L', W(-.38, .945, -.28), V(-.8, -.1, .5), V(0, -1, 0), pL, .8);
        } else {
          const u = sm(.5 - Math.cos(tt * 2.6) * .5), P = W(.27, .955, -.10).lerp(W(-.02, 1.0, -.06), u); P.y += Math.sin(u * Math.PI) * .07; c.grab('R', P, V(.25, -.8, .55), V(.4, -.5, -.6), pR, .55);
          c.grab('L', W(.19, .93, -.08), V(-.7, -.2, .7), V(-.3, -.9, 0), pL, .35);
          const n = Math.floor(tt * 2.6 / TAU) - (q.n0 ?? (q.n0 = Math.floor(tt * 2.6 / TAU))); if (!q.set) q.plate.b.forEach((b, m) => { b.visible = m < n; });
        }
      });
    },
    cam(dt) { if (!cam || !ready) return; const q = ST[H.players().findIndex(p => p.u === me())]; cam(dt, q && innerWidth < (window.__vh || innerHeight) ? C[0] + (q.x - C[0]) * .55 : C[0]); },
    end() { cam && cam.off(); ui && ui.remove(); ctx.scene.remove(G); H.players().forEach(p => free(p.c)); const m = ctx.me(); free(m); if (C) { const i = Math.max(0, H.players().findIndex(p => p.u === H.uid())); const f = [C[0] - 1.6 + i * .65, C[1] + 1.9]; ctx.grid().freeAt(...f) ? m.place(f[0], f[1], Math.PI) : m.place(C[0], C[1], 0); } ctx.publish({ act: null, obj: null, face: null }); },
  };
}
export function make(type, H) { return { chairs, hide, thief, cook }[type](H); }
