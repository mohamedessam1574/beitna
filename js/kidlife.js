// 👣 حياة الطفل في البيت (نسخة 186): موبايل واحد بيقرر هيعمل إيه، والاتنين بيشوفوا نفس الحاجة في نفس اللحظة.
// خطوات المشي الحقيقية: تقليب، قعدة، حبو، سند على الكنبة، وقعة وقومة، مشي ماسك إيدكم، وبعدين لوحده.
import * as THREE from 'three';
import { toyFor } from './kidplay.js?v=265';

const rnd = (a, b) => a + Math.random() * (b - a), pickW = L => { let s = L.reduce((a, b) => a + b[1], 0), k = Math.random() * s; for (const [v, w] of L) if ((k -= w) <= 0) return v; return L[0][0]; };
const interp = (x, xs, ys) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1]; };
const V = () => new THREE.Vector3(), v1 = V(), v2 = V(), DOWN = new THREE.Vector3(0, -1, 0), ray = new THREE.Raycaster();

export function initKidLife(ctx, B) {
  const { net, world, grid } = ctx, L = { x: 0, z: 0, ex: 0, ez: 0, yaw: 0, plan: null, wait: 1.5, pt: 0 };
  let handBy = null, handT = 0, lastId = null, aiSeen = null, wobble = 0, walked = 0, pend = null;
  const now = () => net.now(), months = () => B.months(), uids = () => [net.uid, ...ctx.onlineUids().filter(u => u !== 'maid')].sort(), host = () => uids()[0] === net.uid;
  // أرضية البيت أعلى من الجنينة بـ 6 سم
  const floor = (x, z) => (ctx.inside && ctx.inside(x, z) ? .006 : 0);
  const speed = run => { const m = months(), h = B.char().h; return m < 12 ? h * .34 : run && m > 16 ? h * interp(m, [16, 30, 72, 132], [.8, 1.25, 1.5, 1.55]) : h * interp(m, [12, 16, 24, 40, 132], [.50, .60, .72, .82, .88]); };
  const route = (x, z) => { const f = grid.nearestFree(x, z, 2.5), p = f && grid.find(L.x, L.z, f[0], f[1]); return p && p.length > 1 ? p.slice(1) : null; };
  // وهي بتقرر تروح فين: مفيش سكة من باب مقفول لو لسه صغيرة عليه (نسخة 189)
  const canGo = (x, z) => { const p = route(x, z), d = ctx.doors && ctx.doors(); return p && (!d || !d.kidPass || d.kidPass(L.x, L.z, p, months() >= 30)) ? p : null; };
  const wk = { mode: 'idle', pos: null, root: null, path: null };
  // للأبواب: هي ماشية رايحة فين
  const walker = () => { const c = B.char(); if (!c || !c.root || !c.root.visible) return null; const s = L.plan && L.plan.s[L.plan.i], p = s && s.a === 'go' && L.plan.st && L.plan.st.p; wk.root = c.root; wk.pos = c.root.position; wk.path = p && p.length ? p : null; wk.mode = wk.path && !c.busy ? 'walk' : 'idle'; return wk; };

  net.on('kidai', v => { aiSeen = v || null; if (v && v.id !== lastId && v.by !== net.uid) take(v); });
  net.on('kidhand', v => { const b = v && v.by && now() - (v.t || 0) < 10 * 60e3 ? v.by : null; if (b !== handBy) { handBy = b; handT = 0; if (b && B.char()) { L.plan = null; } } });
  function take(v) { lastId = v.id; if (now() - (v.t || 0) > 45e3 || !B.char()) { pend = v; return; } run(v.s, v.p, v.t); }
  // فرق بسيط بين الموبايلين بيتقفل بالراحة
  function run(steps, p, t0) { L.t0 = t0 || now(); L.used = 0; if (p) { const ex = L.x + L.ex - p.x, ez = L.z + L.ez - p.z, far = Math.hypot(ex, ez) > 1.2; L.ex = far ? 0 : ex; L.ez = far ? 0 : ez; L.x = p.x; L.z = p.z; if (far) L.yaw = p.yaw; } L.plan = { s: steps, i: 0, t: 0, st: {} }; }
  function publish(steps) { const id = Math.random().toString(36).slice(2, 8), p = { x: +L.x.toFixed(2), z: +L.z.toFixed(2), yaw: +L.yaw.toFixed(2) }; lastId = id; run(steps); net.set('kidai', { id, s: steps, p, t: now(), by: net.uid }); }

  /* ---------------- يقرر (الموبايل المسؤول بس) ---------------- */
  const people = () => ctx.allChars().filter(c => c.root.visible && Math.abs(c.pos.x) < 8 && Math.abs(c.pos.z) < 6.2);
  const nearest = () => { let b = null, d = 1e9; for (const c of people()) { const e = Math.hypot(c.pos.x - L.x, c.pos.z - L.z); if (e < d) { d = e; b = c; } } return b && { c: b, d }; };
  const uidOf = c => c === ctx.me() ? net.uid : ctx.onlineUids().find(u => ctx.charOf(u) === c) || null;
  // حرف حاجة ينفع تسند عليها: كنبة أو سرير أو بوف، مقاسه يناسب طولها
  function edge(h) {
    const L2 = []; for (const id in world.items) { const it = world.items[id]; if (!it || !it.obj || !it.spots || !it.spots.length || ['crib', 'baby', 'toilet', 'swing', 'table'].includes(id) || Math.abs(it.x) > 8 || Math.abs(it.z) > 6 || Math.hypot(it.x - L.x, it.z - L.z) > 7) continue; L2.push(it); }
    for (let n = 0; n < 5 && L2.length; n++) {
      const it = L2.splice(Math.random() * L2.length | 0, 1)[0], sp = it.spots[Math.random() * it.spots.length | 0]; if (sp.px === undefined || sp.ax === undefined) continue; let dx = sp.px - sp.ax, dz = sp.pz - sp.az; const D = Math.hypot(dx, dz); if (D < .2 || D > 1.6) continue; dx /= D; dz /= D;
      const ms = []; it.obj.updateMatrixWorld(true); it.obj.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) ms.push(o); });
      for (let d = 0; d < D + .3; d += .04) { ray.set(v1.set(sp.ax + dx * d, 1.3, sp.az + dz * d), DOWN); ray.far = 1.28; const t = ray.intersectObjects(ms, false)[0]; if (!t || t.point.y < .16) continue; const y = t.point.y; if (y < h * .36 || y > h * .72) break; const off = h * .30, x = sp.ax + dx * (d - off), z = sp.az + dz * (d - off); if (!canGo(x, z)) break; return { x: +x.toFixed(2), z: +z.toFixed(2), yaw: +Math.atan2(dx, dz).toFixed(2), y: +y.toFixed(3), ez: +off.toFixed(3) }; }
    }
    return null;
  }
  const spot = far => { for (let i = 0; i < 8; i++) { const out = months() > 40 && Math.random() < .2, x = out ? rnd(-5, 5) : rnd(-7, 7.2), z = out ? rnd(7.5, 11) : rnd(-5, 5.3), f = grid.nearestFree(x, z, 1.5); if (!f) continue; const d = Math.hypot(f[0] - L.x, f[1] - L.z); if (d < .8 || d > far) continue; if (canGo(f[0], f[1])) return { a: 'go', x: +f[0].toFixed(2), z: +f[1].toFixed(2) }; } return null; };
  const beside = c => { const a = Math.random() * 6.28, f = grid.nearestFree(c.pos.x + Math.sin(c.yaw) * .75 + Math.sin(a) * .15, c.pos.z + Math.cos(c.yaw) * .75 + Math.cos(a) * .15, 1.5); return f && canGo(f[0], f[1]) && { a: 'go', x: +f[0].toFixed(2), z: +f[1].toFixed(2) }; };
  // الوقعات: كتير أول المشي، وبتقل مع السن ومع التدريب وانتوا ماسكين إيده
  const fallP = () => interp(months(), [12, 13.5, 16, 20, 26], [.5, .38, .2, .08, .02]) * Math.max(.35, 1 - .08 * (B.practice() || 0));
  function walkSteps(g) { const o = []; if (months() >= 12 && Math.random() < fallP()) { const p = route(g.x, g.z); if (p) { let d = rnd(.7, 1.6), px = L.x, pz = L.z; for (const [x, z] of p) { const s = Math.hypot(x - px, z - pz); if (s >= d) { o.push({ a: 'go', x: +(px + (x - px) * d / s).toFixed(2), z: +(pz + (z - pz) * d / s).toFixed(2) }); o.push({ a: 'fall', cry: Math.random() < .25 ? 1 : 0 }, { a: 'up' }); break; } d -= s; px = x; pz = z; } } } o.push(g); return o; }
  // تروح لصندوق اللعب الأول وتجيب لعبة، أو تلعب في مكانها
  const play = (d, f) => { const t = world.items.crib && Math.random() < .3 ? grid.nearestFree(4.35, -3.0, .8) : null, o = [{ a: 'sit', d, arms: 'play', f, toy: toyFor(months()) }]; if (t && Math.hypot(t[0] - L.x, t[1] - L.z) > .5 && canGo(t[0], t[1])) o.unshift({ a: 'go', x: +t[0].toFixed(2), z: +t[1].toFixed(2) }); return o; };
  function think() {
    const m = months(), c = B.char(), h = c.h, st = B.stage(), n = nearest();
    if (B.inBed()) { if (m < 3) return [{ a: 'lie', r: 0, d: rnd(12, 20) }]; const r = +(Math.random() < .5 ? 3.14 : -3.14).toFixed(2); return pickW([[[{ a: 'lie', r: 0, d: rnd(9, 16) }], 1], [[{ a: 'lie', r, d: rnd(7, 13) }, { a: 'lie', r: 0, d: rnd(6, 10) }], 1.3], [m > 6 ? [{ a: 'sit', d: rnd(6, 12), arms: 'play' }, { a: 'lie', r: 0, d: 6 }] : [{ a: 'lie', r: 0, d: 8 }], m > 6 ? 1.5 : 0]]); }
    // اللي بتحبه في أوضة تانية وبابها مقفول: تروح عند الباب وتناديه
    if (n && n.d > 1.6 && m >= 8 && Math.random() < .4) { const d = ctx.doors && ctx.doors(), p = route(n.c.pos.x, n.c.pos.z); if (p && d && d.kidPass && !d.kidPass(L.x, L.z, p, false)) { const q = p[p.length - 1]; return [{ a: 'go', x: +q[0].toFixed(2), z: +q[1].toFixed(2) }, st === 'crawl' ? { a: 'sit', d: 3, arms: 'up', f: 'laugh' } : { a: 'do', m: 'up', d: 2.5, f: 'laugh' }]; } }
    if (st === 'crawl') {
      const e = m > 8.3 && Math.random() < .6 ? edge(h) : null, g = n && n.d > 1.1 && Math.random() < .55 ? beside(n.c) : spot(4.5);
      return pickW([[play(rnd(9, 17), 'smile'), 1.6], [[{ a: 'sit', d: rnd(3, 6), arms: 'clap', f: 'laugh' }], .5], [g ? [g, { a: 'sit', d: rnd(3, 7), arms: n && n.d < 2 ? 'up' : 'lap' }] : [{ a: 'sit', d: 5 }], 2.2], [e ? [{ a: 'go', x: e.x, z: e.z }, { a: 'pull', ...e, d: +rnd(5, 9).toFixed(1) }, { a: 'sit', d: 3 }] : [{ a: 'sit', d: 4 }], e ? 2.2 : .1], [[{ a: 'floor', d: rnd(6, 10) }], .5]]);
    }
    if (st === 'walk') {
      const g = n && n.d > 1 && Math.random() < .5 ? beside(n.c) : spot(5), e = Math.random() < .25 ? edge(h) : null, w = n && n.d < 2.2;
      return pickW([[g ? [...walkSteps(g), w ? { a: 'do', m: 'up', d: 2.5, f: 'smile' } : { a: 'idle', d: rnd(1.5, 4) }] : [{ a: 'idle', d: 3 }], 3], [[...play(rnd(11, 20), 'smile'), { a: 'up' }], 1.5], [e ? [{ a: 'go', x: e.x, z: e.z }, { a: 'pull', ...e, up: 1, d: +rnd(4, 7).toFixed(1) }] : [{ a: 'idle', d: 2 }], e ? 1 : .2], [[{ a: 'idle', d: rnd(2, 5) }], .6], [[{ a: 'do', m: 'clap', d: 2.5, f: 'laugh' }], .4]]);
    }
    const g = n && n.d > 1.4 && Math.random() < .4 ? beside(n.c) : spot(m > 40 ? 12 : 7); if (g && Math.random() < .35) g.run = 1;
    return pickW([[g ? [g, { a: 'idle', d: rnd(2, 6) }] : [{ a: 'idle', d: 3 }], 3], [m < 100 ? [...play(rnd(12, 22)), { a: 'up' }] : [{ a: 'sit', d: rnd(8, 14), arms: 'lap' }, { a: 'up' }], m < 100 ? 1.3 : .4], [[{ a: 'do', m: 'dance', d: rnd(4, 7), f: 'smile' }], .5], [[{ a: 'idle', d: rnd(3, 7) }], 1]]);
  }

  /* ---------------- ينفّذ ---------------- */
  // الوضع اللي هو فيه: قاعد، بيحبي، واقف، نايم
  const post = c => c.post || (c.post = B.stage() === 'infant' || B.inBed() ? 'lie' : B.stage() === 'crawl' ? 'sit' : 'stand');
  function toGo(c, st) { if (c.busy) return false; const p = post(c), cr = B.stage() === 'crawl'; if (cr ? p === 'crawl' : p === 'stand') return true; if (cr) { if (p === 'stand') { c.play('sit', { done: () => (c.post = 'sit') }); return false; } c.play('toCrawl', { done: () => (c.post = 'crawl') }); } else c.play('up', { done: () => (c.post = 'stand') }); return false; }
  function toSit(c) { if (c.busy) return false; const p = post(c); if (p === 'sit') return true; c.play(p === 'stand' ? 'sit' : 'toSit', { done: () => (c.post = 'sit') }); return false; }
  function step(c, s, st, dt) {
    if (s.yw !== undefined) L.yaw = c.targetYaw = s.yw;   // بتلفّ وشها للي بيلاعبها
    switch (s.a) {
      case 'go': { if (!st.p) { st.p = route(s.x, s.z); if (!st.p) return true; } if (!st.dr && !toGo(c)) return false; const q = atDoor(c, st, dt); if (q) return q === 2; if (!toGo(c)) return false; c.mode = B.stage() === 'crawl' ? 'crawl' : 'walk'; if (move(c, st.p, speed(s.run), dt)) { L.pt = 0; return true; } return false; }
      case 'sit': if (!toSit(c)) return false; c.mode = 'sit'; c.arms = s.arms || 'lap'; if (s.f) c.feel = s.f; return (st.t += dt) > (s.d || 4);
      case 'idle': if (B.stage() === 'crawl') return step(c, { a: 'sit', d: s.d }, st, dt); if (!toGo(c)) return false; c.mode = 'idle'; return (st.t += dt) > (s.d || 3);
      case 'do': if (B.stage() === 'crawl') return step(c, { a: 'sit', d: s.d, arms: s.m === 'dance' ? 'up' : s.m === 'laugh' ? 'clap' : s.m, f: s.f }, st, dt); if (!toGo(c)) return false; if (s.ch) { const d = Math.hypot(s.px - L.x, s.pz - L.z); L.yaw = c.targetYaw = s.py; if (d > .9) return true; if (d > .02) { c.mode = 'walk'; const k = Math.min(1, speed() * .6 * dt / d); L.x += (s.px - L.x) * k; L.z += (s.pz - L.z) * k; return false; } c.chore = s; } c.mode = s.ch ? 'chore' : s.m; if (s.f) c.feel = s.f; return (st.t += dt) > (s.d || 3);
      case 'fall': if (!st.on) { st.on = 1; c.mode = 'idle'; c.play('fall', { cry: s.cry, wait: s.cry ? 4 : 1.8, done: () => { c.post = 'sit'; st.ok = 1; } }); B.fell && B.fell(!!s.cry); } return !!st.ok;
      case 'up': return toGo(c);
      case 'pull': { const e = { y: s.y - floor(L.x, L.z), z: s.ez }; if (!st.on) { const d = Math.hypot(s.x - L.x, s.z - L.z); if (d > .7) return true; if (d > .015) { if (!toGo(c)) return false; c.mode = B.stage() === 'crawl' ? 'crawl' : 'walk'; const k = Math.min(1, speed() * .7 * dt / d); L.x += (s.x - L.x) * k; L.z += (s.z - L.z) * k; return false; } } L.yaw = c.targetYaw = s.yaw; if (!st.on) { if (Math.abs(Math.atan2(Math.sin(c.yaw - s.yaw), Math.cos(c.yaw - s.yaw))) > .25 || c.busy) { c.mode = B.stage() === 'crawl' ? 'crawl' : 'idle'; return false; } st.on = 1; c.play('pull', { edge: e, stay: s.d, done: () => { c.post = 'sit'; st.ok = 1; } }); } return !!st.ok; }
      case 'lie': { c.mode = 'lie'; c.post = 'lie'; if (!st.on) { st.on = 1; c.flip = 0; if (Math.abs((c.roll || 0) - s.r) > .3) c.rollTo(s.r); } return (st.t += dt) > (s.d || 8); }
      case 'floor': { if (!st.on) { if (!toSit(c)) return false; st.on = 1; c.flip = Math.PI; c.roll = 0; } c.mode = 'lie'; c.post = 'lie'; st.t += dt; if (st.t > 2 && !st.r) { st.r = 1; c.rollTo(Math.PI); } if (st.t > (s.d || 7)) { c.post = 'crawl'; c.roll = 0; return true; } return false; }
    }
    return true;
  }
  // قدام باب مقفول (نسخة 265): الكبيرة بتمسك الأكرة وتفتح، والصغيرة بترفع إيديها وتنادي لحد ما حد يفتحلها. 0 كمّلي، 1 استني، 2 زهقت
  let callT = 0, told = 0;
  function atDoor(c, st, dt) {
    const d = ctx.doors && ctx.doors(), q = st.p[0], k = d && d.kidDoor && q ? d.kidDoor(L.x, L.z, q[0], q[1]) || (st.p[1] ? d.kidDoor(L.x, L.z, st.p[1][0], st.p[1][1]) : null) : null;
    if (!k) { st.dr = 0; st.dt = 0; return 0; }
    if (!st.dr) { st.dr = 1; st.dt = 0; callT = 0; }
    st.dt += dt; const cr = B.stage() === 'crawl', big = months() >= 30 && !k.locked, gz = k.z + k.side * (big ? .42 : .5), gx = k.x + (big ? .12 : 0), e = Math.min(1, dt * 3.5), far = Math.hypot(gx - L.x, gz - L.z);
    L.yaw = c.targetYaw = k.side > 0 ? Math.PI : 0;
    if (!big && st.dt < 1.4 || big) { const s = Math.min(far, speed() * dt); if (far > .02) { L.x += (gx - L.x) / far * s; L.z += (gz - L.z) / far * s; } }
    if (big) {
      c.mode = far > .06 && !c.busy ? 'walk' : 'idle'; const up = Math.max(0, Math.min(1, (st.dt - .35) / .45));
      if (up > 0) { v1.copy(c.pos); v1.y += c.h * .55; const i = k.side > 0 ? 0 : 1, h = c.hold[i] = (c._dk || (c._dk = V())).copy(v1).lerp(k.knob, up), mx = c.pos.y + c.h * 1.16; if (h.y > mx) h.y = mx; }
      if (st.dt > 1) k.open(); return 1;
    }
    if (cr) { if (toSit(c)) { c.mode = 'sit'; c.arms = 'up'; } } else { c.mode = st.dt % 6 < 3.4 ? 'up' : 'idle'; }
    c.feel = 'sad'; k.wait(`لـ${B.name()} 🚪`);
    if ((callT -= dt) <= 0) { callT = 5.5; if (host() && B.callDoor) B.callDoor(); }
    if (st.dt > 1.5 && performance.now() - told > 60e3 && (!ctx.place || ctx.place() === 'home')) { told = performance.now(); ctx.toast(`${B.name()} ${B.fem() ? 'واقفة قدام الباب وبتنادي' : 'واقف قدام الباب وبينادي'} 🚪 ${B.fem() ? 'افتحلها' : 'افتحله'}`, 3200); }
    return st.dt > 24 ? 2 : 1;
  }
  function move(c, P, sp, dt) {
    if (!P.length) return true; const [tx, tz] = P[0], dx = tx - L.x, dz = tz - L.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz), df = Math.abs(Math.atan2(Math.sin(a - c.yaw), Math.cos(a - c.yaw)));
    if (d > .02) L.yaw = c.targetYaw = a; const k = sp * dt * (d > .15 ? Math.max(.12, 1 - df * .8) : 1);
    if (d <= k) { L.x = tx; L.z = tz; P.shift(); } else { L.x += dx / d * k; L.z += dz / d * k; } return !P.length;
  }
  // ماشي وماسك إيد حد: على شماله وقدامه حاجة بسيطة
  function handWalk(c, w, dt) {
    if (c.busy) return; const ps = post(c); if (ps !== 'stand') { if (ps === 'crawl') c.play('toSit', { done: () => (c.post = 'sit') }); else c.play('up', { done: () => (c.post = 'stand') }); return; }
    const y = w.yaw, tx = w.pos.x + Math.cos(y) * .40 + Math.sin(y) * .10, tz = w.pos.z - Math.sin(y) * .40 + Math.cos(y) * .10, dx = tx - L.x, dz = tz - L.z, d = Math.hypot(dx, dz), sp = Math.min(speed(true) * 1.25, d * 4.5);
    if (d > .03) { const k = Math.min(d, sp * dt); L.x += dx / d * k; L.z += dz / d * k; if (d > .12) L.yaw = c.targetYaw = Math.atan2(dx, dz); else L.yaw = c.targetYaw = y; } c.mode = d > .06 ? 'walk' : 'idle'; walked += d > .06 ? dt : 0;
    const h = c.h, p = c.pos, top = p.y + h * .97, wy = Math.min(Math.max(.80, h * .62), top); v1.set((L.x + w.pos.x) / 2 + (L.x - w.pos.x) * .12, wy, (L.z + w.pos.z) / 2 + (L.z - w.pos.z) * .12); c.hold[1] = v2.copy(v1); if (w.grab) { const cy = Math.cos(y), sy = Math.sin(y); w.grab('L', v1.clone(), new THREE.Vector3(cy * .25 + sy * .2, -1, -sy * .25 + cy * .2), new THREE.Vector3(-cy, -.1, sy), new THREE.Vector3(cy * .5 - sy * .6, -.2, -sy * .5 - cy * .6), .75); }
  }
  let mySlow = false;
  function update(dt, c, hold) {
    const me = ctx.me(); c.hold[0] = c.hold[1] = null; { const k = Math.exp(-dt * 3); L.ex *= k; L.ez *= k; } c.feel = B.feel(); c.arms = null; c.legs = null; c.chore = null;
    const w = handBy && (handBy === net.uid || ctx.onlineUids().includes(handBy)) ? ctx.charOf(handBy) : null, lead = !!(w && w.root.visible && !w.pose && (w.mode === 'idle' || w.mode === 'walk'));
    const slow = lead && handBy === net.uid && !hold; if (slow !== mySlow) { mySlow = slow; if (!slow) me._spk = 1; } if (slow) me._spk = Math.min(1, speed(true) * 1.1 / (me.speed || 2.1));
    if (hold || B.stage() === 'infant' || B.inBed()) { if (handBy === net.uid) dropHand(); }
    if (hold) { L.plan = null; c.post = null; c.seq = null; return; }
    if (B.asleep()) { L.plan = null; if (!B.inBed() && post(c) !== 'lie') { if (!toSit(c)) return; c.post = 'lie'; } c.mode = 'sleep'; return; }
    if (lead && !B.inBed()) { L.plan = null; const far = Math.hypot(w.pos.x - L.x, w.pos.z - L.z); if (far > 2.5 && handBy === net.uid) dropHand(); else { handWalk(c, w, dt); c.feel = 'smile'; look(c, dt); return; } }
    if (pend) { const v = pend; pend = null; const g = [...v.s].reverse().find(s => s.a === 'go'); if (now() - v.t > 45e3) { if (!B.inBed()) { L.x = g ? g.x : v.p.x; L.z = g ? g.z : v.p.z; L.yaw = v.p.yaw; } } else run(v.s, v.p, v.t); }
    if (B.crying() && !B.inBed() && !L.plan?.cry) { L.plan = { s: [{ a: B.stage() === 'crawl' ? 'sit' : 'do', m: 'cry', arms: 'eyes', d: 6, f: 'cry' }], i: 0, t: 0, st: {}, cry: 1 }; }
    // الخطة ماشية على الساعة المشتركة: لو الموبايل بطيء أو النت كان قاطع بيلحق بسرعة أعلى شوية لحد ما الاتنين يتطابقوا
    if (L.plan && !L.plan.cry) { const late = (now() - L.t0) / 1000 - L.used; if (late > .3 && late < 60) dt += Math.min(late, dt * .7); L.used += dt; }
    let P = L.plan;
    if (!P) { if (c.post === 'lie' && !B.inBed()) c.post = 'sit'; L.wait -= dt; idle(c); if (L.wait <= 0) { L.wait = 1 + Math.random() * 1.5; if (host()) { const s = think(); if (s) publish(s); } } }
    else { const s = P.s[P.i]; P.st.t = P.st.t || 0; if (!s || step(c, s, P.st, dt)) { P.i++; P.st = {}; if (P.i >= P.s.length) { L.plan = null; L.wait = rnd(.4, 1.6); } } }
    look(c, dt);
  }
  function idle(c) { if (c.busy) return; const p = post(c); c.mode = B.inBed() ? 'lie' : p === 'crawl' ? 'crawl' : p === 'sit' ? 'sit' : p === 'lie' ? 'lie' : 'idle'; if (p === 'crawl') { c.play('toSit', { done: () => (c.post = 'sit') }); } }
  let lookT = 0, lookC = null;
  function look(c, dt) { if ((lookT -= dt) <= 0) { const n = nearest(); lookC = n && n.d < 4.5 && Math.random() < .78 ? n.c : null; lookT = rnd(1.5, 5); } if (lookC && lookC.root.visible) { c.look = c._lk || (c._lk = V()); c.look.copy(lookC.pos); c.look.y += lookC.pose ? 1.05 : 1.62; } else c.look = null; }
  // تروح لحد بعينه: تجري لو بتمشي، تحبي لو لسه، وترفع إيديها
  function toPerson(p, o = {}) {
    if (B.inBed() || B.asleep() || handBy) return; const cr = B.stage() === 'crawl', g = beside(p), s = []; if (g) { if (o.run && !cr && months() > 16) g.run = 1; s.push(g); }
    s.push(cr ? { a: 'sit', d: 4, arms: 'up', f: o.f || 'laugh' } : { a: 'do', m: 'up', d: 3.4, f: o.f || 'laugh' }); if (!cr && o.f !== 'sad') s.push({ a: 'idle', d: 2 }); publish(s);
  }
  function takeHand() { net.set('kidhand', { by: net.uid, t: now() }); handBy = net.uid; walked = 0; L.plan = null; }
  function dropHand() { if (handBy !== net.uid) return; handBy = null; net.set('kidhand', null); const m = ctx.me(); m._spk = 1; mySlow = false; if (walked > 6) B.practised(walked); walked = 0; }
  return { L, walker, floor, toPerson, handWalk, update, takeHand, dropHand, publish, get hand() { return handBy; }, stop() { L.plan = null; }, put(x, z, yaw = 0) { L.x = x; L.z = z; L.ex = L.ez = 0; L.yaw = yaw; L.plan = null; }, edge, think, dbg: () => ({ ...L, plan: L.plan && { i: L.plan.i, s: L.plan.s }, host: host(), handBy }) };
}
