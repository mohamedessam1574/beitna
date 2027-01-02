// 🐠⛲ حوض السمك ونافورة الأمنيات (نسخة 228): السمك بيعوم بجد وبيجري على الأكل اللي بترشّه بصباعك،
// والعملة بترميها بنقرة صباعك: قوية تطير، ضعيفة تقع على الحرف، والمظبوطة تنزل المية وتفضل في القاع.
//   kb = 'f|مكان الإيد|بيرش'   أو   'w|زاوية الوقفة|رقم|وقتها|قوة|ميل|شدّة'      aqua = { t }      ftn = 'x,z;x,z;…'
import * as THREE from 'three';
import { Kit, SOLID } from './venue.js?v=262';
import { ckUI, ckCam } from './ckui.js?v=262';
import { UP, S as S1, clamp, mix, fwd, left, at, spine, head, arm, faceSet, faceOff } from './duorig.js?v=262';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), AREA = 1e7;
const M4 = new THREE.Matrix4(), QQ = new THREE.Quaternion(), EE = new THREE.Euler(0, 0, 0, 'YZX'), PP = V(), SC = V(1, 1, 1), HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
const live = m => { m.userData.noBatch = 1; m.frustumCulled = false; m.castShadow = false; return m; };

/* ================= الأشكال ================= */
const TOP = 1.295, BED = .815, FISH = ['#ff8a3d', '#ffd23f', '#ff5a8a', '#5ad1ff'], FL = 44;
export function mkTank(world) {
  const g = new THREE.Group(), k = new Kit(), w = '#3a2f2a', w2 = '#4a3c35';
  k.box(1.3, .06, .46, 0, 0, 0, '#211b18').box(1.3, .66, .5, 0, .06, 0, w).box(1.34, .035, .54, 0, .72, 0, w2); for (const s of [-1, 1]) k.rb(.62, .58, .018, .008, s * .318, .10, .252, w2).cyl(.008, .008, .10, s * .05, .36, .272, '#c9b28a', 8);
  k.box(1.24, .05, .44, 0, .757, 0, '#e2cc98'); let r = 7; const R = () => (r = (r * 73 + 41) % 997) / 997; for (let i = 0; i < 26; i++) k.sph(.012 + R() * .014, -.58 + R() * 1.16, BED - .004, -.18 + R() * .36, ['#d9c08a', '#b9a27a', '#f2e6c8', '#8f8272', '#cfa98a'][i % 5], 1.2, .6, 1, 7);
  k.sph(.10, .36, .84, -.09, '#7f7a72', 1.2, .8, .8, 10).sph(.075, .47, .84, -.05, '#6d6860', 1, 1.1, .9, 10).sph(.06, .27, .83, -.04, '#8d877d', 1, .8, 1, 10);
  for (const [x, z, n, h, c] of [[-.46, -.11, 6, .34, '#3f8a3a'], [-.34, -.15, 4, .24, '#5aa94c'], [.12, -.15, 5, .29, '#2f7a4a'], [.54, -.14, 4, .36, '#4c9a42']]) for (let i = 0; i < n; i++) { const a = i * 2.4 + x * 9, q = .02 + .012 * i; k.tube([[x + Math.cos(a) * q * .5, BED - .01, z + Math.sin(a) * q * .3], [x + Math.cos(a) * q, BED + h * .5, z + Math.sin(a) * q * .5], [x + Math.cos(a) * q * 2.1, BED + h * (.8 + .05 * i), z + Math.sin(a) * q * .8]], .006, c, 4); }
  for (const x of [-.632, .632]) for (const z of [-.232, .232]) k.box(.012, .60, .012, x, .755, z, '#1c1e20'); for (const z of [-.232, .232]) k.box(1.27, .014, .012, 0, 1.345, z, '#1c1e20'); for (const x of [-.632, .632]) k.box(.012, .014, .47, x, 1.345, 0, '#1c1e20'); k.box(1.27, .035, .10, 0, 1.352, -.19, '#1c1e20');
  g.add(k.mesh(SOLID({ roughness: .6 }))); const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, .008, .05).translate(0, 1.348, -.19), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#eaf6ff', emissiveIntensity: 1.2 })); lamp.castShadow = false; g.add(lamp);
  const water = new THREE.Mesh(new THREE.BoxGeometry(1.25, TOP - .80, .45).translate(0, (TOP + .80) / 2, 0), new THREE.MeshStandardMaterial({ color: '#58c2f2', transparent: true, opacity: .26, roughness: .05, depthWrite: false })); water.castShadow = false; water.renderOrder = 2; water.userData.noBatch = 1; g.add(water);
  const b = new Kit(); b.sph(.05, 0, 0, 0, '#ffffff', 1.55, .92, .5, 16).g(new THREE.ConeGeometry(.026, .055, 4).scale(1.5, 1, .18).rotateZ(.55).translate(-.012, .052, 0), '#e8e8e8').g(new THREE.ConeGeometry(.016, .034, 4).scale(1.2, 1, .2).rotateZ(2.6).translate(.004, -.047, 0), '#e8e8e8'); for (const s of [-1, 1]) b.sph(.0105, .048, .010, s * .0165, '#ffffff', 1, 1, .6, 9).sph(.0062, .052, .011, s * .0205, '#101014', 1, 1, .6, 8).g(new THREE.CircleGeometry(.017, 8).scale(1.3, .7, 1).rotateY(s > 0 ? .5 : 2.64).translate(.008, -.012, s * .027), '#f4f4f4');
  const tl = new Kit(); { const s = new THREE.Shape(); s.moveTo(.012, .010); s.quadraticCurveTo(-.03, .022, -.066, .046); s.quadraticCurveTo(-.050, .012, -.047, 0); s.quadraticCurveTo(-.050, -.012, -.066, -.046); s.quadraticCurveTo(-.03, -.022, .012, -.010); tl.g(new THREE.ShapeGeometry(s, 5), '#f2f2f2'); }
  const fm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, side: THREE.DoubleSide }), bodies = live(new THREE.InstancedMesh(b.geo(), fm, 4)), tails = live(new THREE.InstancedMesh(tl.geo(), fm, 4)), C = new THREE.Color(); FISH.forEach((c, i) => { bodies.setColorAt(i, C.set(c)); tails.setColorAt(i, C.set(c)); });
  const flakes = live(new THREE.InstancedMesh(new THREE.CylinderGeometry(.0085, .0085, .0025, 6), new THREE.MeshStandardMaterial({ roughness: .8 }), FL)); for (let i = 0; i < FL; i++) { flakes.setColorAt(i, C.set(['#d9632a', '#c9882e', '#a8452a'][i % 3])); flakes.setMatrixAt(i, HIDE); } g.add(bodies, tails, flakes);
  world.tank = { g, bodies, tails, flakes, F: FISH.map((_, i) => ({ p: V(-.4 + i * .27, .95 + i * .07, rnd(-.08, .08)), v: V(), ry: i % 2 ? Math.PI : 0, rz: 0, to: null, w: 0, ph: i * 1.7, sc: .82 + .1 * i, ate: 0, gulp: 0 })), L: [] }; return g;
}
const RIM = .96, WY = .275, BWL = 1.165, BR = .47, CO = 42, DN = 54;
export function mkFountain(world) {
  const g = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: '#d9d2c5', roughness: .85 }), lt = (p, s = 40) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), s);
  const add = (geo, m, sh = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; };
  add(lt([[RIM - .03, .05], [RIM, .10], [RIM, .33], [RIM + .03, .365], [1.20, .365], [1.23, .33], [1.23, .29], [1.17, .27], [1.17, .09], [1.24, .05], [1.24, 0]].reverse()), st);
  { const k = new Kit(), q = ['#7fb7c4', '#8ec3cd', '#74adbc']; for (let r = 0; r < 4; r++) { const n = 8 + r * 7; for (let i = 0; i < n; i++) { const a = Math.PI * 2 / n; k.g(new THREE.RingGeometry(r * RIM / 4 + .004, (r + 1) * RIM / 4 - .004, 3, 1, i * a + .006, a - .012).rotateX(-Math.PI / 2).translate(0, .066, 0), q[(i * 5 + r) % 3]); } } k.cyl(RIM, RIM, .06, 0, 0, 0, '#5c8f9c', 40); const o = k.mesh(SOLID({ roughness: .5 }), false); g.add(o); }
  add(lt([[.20, .06], [.21, .12], [.13, .20], [.095, .42], [.11, .62], [.085, .80], [.10, .98], [.17, 1.03], [.34, 1.07], [.49, 1.16], [.515, 1.20], [.50, 1.215], [BR, 1.20], [.40, 1.14], [.30, 1.12], [0, 1.115]], 32), st); add(lt([[0, 1.10], [.07, 1.115], [.045, 1.20], [.032, 1.30], [.045, 1.345], [.02, 1.36], [0, 1.355]], 14), st);
  const wm = new THREE.MeshStandardMaterial({ color: '#6fc6e6', roughness: .06, transparent: true, opacity: .42, depthWrite: false }); for (const [r, y] of [[RIM, WY], [BR - .012, BWL]]) { const o = add(new THREE.CircleGeometry(r, 36).rotateX(-Math.PI / 2).translate(0, y, 0), wm, false); o.renderOrder = 2; o.userData.noBatch = 1; }
  const drops = live(new THREE.InstancedMesh(new THREE.SphereGeometry(.014, 6, 5).scale(1, 1.5, 1), new THREE.MeshStandardMaterial({ color: '#cfefff', roughness: .1, transparent: true, opacity: .85 }), DN)), coins = live(new THREE.InstancedMesh(new THREE.CylinderGeometry(.026, .026, .0045, 18), new THREE.MeshStandardMaterial({ color: '#eec24a', metalness: .4, roughness: .3, emissive: '#7a5510' }), CO)); drops.renderOrder = 3; for (let i = 0; i < CO; i++) coins.setMatrixAt(i, HIDE); for (let i = 0; i < DN; i++) drops.setMatrixAt(i, HIDE);
  const rip = [0, 1, 2, 3].map(() => { const o = live(new THREE.Mesh(new THREE.RingGeometry(.86, 1, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e9fbff', transparent: true, opacity: 0, depthWrite: false }))); o.visible = false; o.renderOrder = 4; g.add(o); return { o, t: 9 }; });
  g.add(drops, coins); world.ftn = { g, drops, coins, rip, sig: null }; return g;
}

/* ================= اللعب ================= */
export function initWish(ctx) {
  const { net, world, scene, sfx } = ctx, now = () => net.now(), me = () => ctx.me(), buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch { } };
  let S = null, ui = null, sent = '', aq = null, cs = '', fly = new Map(); const camF = ckCam(56, 44), camW = ckCam(60, 48), seen = {};
  net.on('aqua', v => { aq = v || null; }); net.on('ftn', v => { cs = typeof v === 'string' ? v : ''; if (world.ftn) world.ftn.sig = null; });
  const home = () => ctx.place() === 'home', ppl = () => { const p = ctx.partner(); return [[me(), S && (S.k === 'f' ? `f|${S.x.toFixed(2)}|${S.on ? 1 : 0}` : code()), net.uid], ...(p && p.data && (p.data.place || 'home') === 'home' ? [[p.char, p.data.kb, p.uid]] : [])]; };
  const W = (it, a, y, b, o = V()) => { const r = it.ry || 0; return o.set(it.x + Math.cos(r) * a + Math.sin(r) * b, y, it.z - Math.sin(r) * a + Math.cos(r) * b); };
  const code = () => `w|${S.a.toFixed(2)}|${S.n}|${Math.round(S.T0)}|${S.u.toFixed(2)}|${S.s.toFixed(2)}|${S.pull.toFixed(2)}`;
  const FY = () => (world.ftn ? world.ftn.g.position.y : 0);

  /* ---------- السمك ---------- */
  const hungry = () => !aq || now() - aq.t > 3 * 36e5, starving = () => aq && now() - aq.t > 36 * 36e5;
  function sprinkle(X, x, dt) { X.sp = (X.sp || 0) - dt; if (X.sp > 0) return; X.sp = .11; if (X.L.length >= FL) X.L.shift(); X.L.push({ p: V(clamp(x + rnd(-.05, .05), -.58, .58), 1.47, rnd(-.03, .10)), v: 0, t: 0, st: 0, fl: rnd(.6, 2.2), a: rnd(0, 6), s: rnd(.8, 1.25) }); }
  function tank(dt) {
    const X = world.tank; if (!X || !X.g.parent) return; const t = now() / 1000 % 1e5, L = X.L;
    for (const q of L) { q.t += dt; if (q.st === 0) { q.v = Math.min(.7, q.v + 2.2 * dt); q.p.y -= q.v * dt; if (q.p.y < TOP) { q.p.y = TOP; q.st = 1; q.t = 0; } } else if (q.st === 1) { q.p.x += Math.sin(q.a + t) * .006 * dt; if (q.t > q.fl) q.st = 2; } else if (q.st === 2) { q.p.y -= .042 * dt; q.p.x += Math.sin(t * 2.1 + q.a) * .018 * dt; if (q.p.y < BED + .012) { q.st = 3; q.t = 0; if (S && S.k === 'f') S.waste = (S.waste || 0) + 1; } } }
    X.L = L.filter(q => !(q.st === 3 && q.t > 7) && !q.eat); const low = starving();
    X.F.forEach((f, i) => {
      let tg = null, bd = 9; if (f.ate < 6) for (const q of X.L) { if (q.st < 1) continue; const o = X.F.reduce((n, e) => n + (e !== f && e.q === q ? 1 : 0), 0), d = q.p.distanceTo(f.p) + o * .35; if (d < bd) { bd = d; tg = q; } } f.q = tg;
      if (!tg && ((f.w -= dt) <= 0 || !f.to || f.to.distanceTo(f.p) < .05)) { f.w = rnd(2.5, 6); f.to = V(rnd(-.5, .5), low ? rnd(BED + .06, BED + .14) : rnd(BED + .09, TOP - .07), rnd(-.10, .13)); }
      const to = tg ? PP.copy(tg.p).setY(Math.min(tg.p.y, TOP - .028)) : f.to, D = to.clone().sub(f.p), mx = f.p.clone().add(V(Math.cos(f.ry) * .075 * f.sc, 0, -Math.sin(f.ry) * .075 * f.sc)); if (tg) D.copy(to).sub(mx); const d = D.length(), sp = tg ? .30 : low ? .035 : .085 + .02 * Math.sin(t * .7 + f.ph);
      if (tg && d < .028) { tg.eat = 1; f.ate++; f.gulp = .35; f.w = 0; if (S && S.k === 'f') ate(); }
      D.normalize().multiplyScalar(sp * Math.min(1, d / .10)); for (const e of X.F) if (e !== f) { const q = f.p.clone().sub(e.p), z = q.length(); if (z < .15 && z > 1e-4) D.addScaledVector(q, (.15 - z) * (z < .10 ? 11 : 4)); } f.v.lerp(D, Math.min(1, dt * (tg ? 5 : 2.2)));
      f.p.addScaledVector(f.v, dt); f.p.x = clamp(f.p.x, -.53, .53); f.p.y = clamp(f.p.y, BED + .055, TOP - .026); f.p.z = clamp(f.p.z, -.10, .16);
      const h = Math.hypot(f.v.x, f.v.z); if (h > .012 || tg) { const a = tg ? Math.atan2(-(to.z - f.p.z), to.x - f.p.x) : Math.atan2(-f.v.z * .8, f.v.x), e = Math.atan2(Math.sin(a - f.ry), Math.cos(a - f.ry)); f.ry += clamp(e, -dt * 5.5, dt * 5.5); } f.rz += (clamp(Math.atan2(tg ? to.y - f.p.y : f.v.y, tg ? .10 : .10), -.7, .7) - f.rz) * Math.min(1, dt * 4); f.ph += dt * (3 + 46 * h); if (f.gulp > 0) f.gulp -= dt;
      const wg = Math.sin(f.ph) * (.22 + Math.min(.35, h * 1.6)), s = f.sc * (1 + (f.gulp > 0 ? .10 * Math.sin(f.gulp * 18) : 0)); EE.set(0, f.ry + wg * .18, f.rz); QQ.setFromEuler(EE); X.bodies.setMatrixAt(i, M4.compose(f.p, QQ, SC.set(s, s, s))); PP.set(-.068 * s, 0, 0).applyQuaternion(QQ).add(f.p); EE.set(0, f.ry - wg, f.rz); QQ.setFromEuler(EE); X.tails.setMatrixAt(i, M4.compose(PP, QQ, SC.set(s, s, s)));
    });
    X.bodies.instanceMatrix.needsUpdate = X.tails.instanceMatrix.needsUpdate = true; if (X.L.length || X.had) { for (let i = 0; i < FL; i++) { const q = X.L[i]; if (!q) { X.flakes.setMatrixAt(i, HIDE); continue; } EE.set(q.st === 1 || q.st === 3 ? .1 : Math.sin(q.a + q.t * 3) * .8, q.a, q.st === 1 || q.st === 3 ? .1 : Math.cos(q.a + q.t * 2.6) * .8); X.flakes.setMatrixAt(i, M4.compose(q.p, QQ.setFromEuler(EE), SC.setScalar(q.s))); } X.flakes.instanceMatrix.needsUpdate = true; X.had = X.L.length; }
  }
  function ate() { S.eaten++; if (S.eaten % 3 === 1) sfx('bubble', { vol: .35 }); if (S.eaten === S.need && !S.end) { S.end = 1.8; S.on = 0; S.won = 1; ui.say('السمك شبع!'); buzz(12); } }

  // واقف على شمال الحوض وبيمد إيده، عشان السمك يبان
  function feed(it, sp) { const a = W(it, -.40, 0, .60), p = ctx.partner(); if (p && p.data && Math.hypot(p.char.pos.x - a.x, p.char.pos.z - a.z) < .5) return feed1(it, sp); if (Math.hypot(me().pos.x - a.x, me().pos.z - a.z) < .06) return feed1(it, a); ctx.walkTo(a.x, a.z, () => feed1(it, Math.hypot(me().pos.x - a.x, me().pos.z - a.z) < .3 ? a : me().pos)); }
  function feed1(it, sp) {
    const m = me(), A = W(it, .12, 0, 0), X = sp.ax ?? sp.x, Z = sp.az ?? sp.z; m.place(X, Z, Math.atan2(A.x - X, A.z - Z)); m.path = []; m.act('sprinkle'); m.tag.emo.textContent = ''; const h = hungry(); S = { k: 'f', it, x: .08, tx: .08, on: 0, t: 0, end: 0, eaten: 0, need: h ? 20 : 6, h, px: 0 }; world.tank && world.tank.F.forEach(f => (f.ate = h ? 0 : 4)); ctx.publish({ act: 'sprinkle', obj: it.id, face: null, kb: 'f|0|0' }); ctx.setBusy(true);
    ui = ckUI({ title: 'أكل السمك', onX: () => { sfx('click'); stop(); }, down: x => { S.px = x; S.on = 1; S.used = 1; }, move: x => { const k = 1.5 / Math.min(innerWidth, 520); S.tx = clamp(S.tx + (x - S.px) * k, -.22, .42); S.px = x; }, up: () => { S.on = 0; } });
  }

  /* ---------- العملة ---------- */
  const DIST = 1.62, H0 = 1.30, F0 = .42;
  // مكان العملة بعد t ثانية من وقت الرمية: z المسافة قدام اللي بيرمي، x ناحية يمينه
  function path(u, s) {
    const v = 1.62 + 2.75 * u, vx = v * .57, vy = v * .82, g = 9.8, T = y => (vy + Math.sqrt(vy * vy + 2 * g * (H0 - y))) / g, R = t => [s * vx * t, F0 + vx * t], rr = t => { const [x, z] = R(t); return Math.hypot(x, DIST - z); }; let t = T(BWL + .02), k = null; if (rr(t) < BR - .03) k = 'top'; else { t = T(.38); const r = rr(t); if (r > RIM - .02 && r < 1.24) k = 'rim'; else { t = T(WY); k = rr(t) < RIM ? 'in' : (t = T(.075), 'out'); } } const [x, z] = R(t);
    return { k, t, x, z, vx, vy, at: q => { const [a, b] = R(q); return [a, H0 + vy * q - 4.9 * q * q, b]; } };
  }
  const spotW = (it, a) => { const r = a + (it.ry || 0); return { x: it.x + Math.sin(r) * DIST, z: it.z + Math.cos(r) * DIST, yaw: r + Math.PI }; };
  const wor = (it, a, p, o = V()) => { const q = spotW(it, a), F = [Math.sin(q.yaw), Math.cos(q.yaw)]; return o.set(q.x + F[0] * p[2] - F[1] * p[0], p[1] + FY(it), q.z + F[1] * p[2] + F[0] * p[0]); };
  function wish(it) {
    const p = ctx.partner(), pk = p && p.data && String(p.data.kb || ''), a = pk && pk.startsWith('w|') ? (+pk.split('|')[1] > .1 ? 0 : 1.2) : 0, q = spotW(it, a), m = me(); if (Math.hypot(m.pos.x - q.x, m.pos.z - q.z) > .12) return ctx.walkTo(q.x, q.z, () => go(it, a)); go(it, a);
  }
  function go(it, a) {
    const q = spotW(it, a), m = me(); m.place(q.x, q.z, q.yaw); m.path = []; m.act('idle'); S = { k: 'w', it, a, n: 0, T0: 0, u: 0, s: 0, pull: 0, t: 0, end: 0, H: [], left: 3, best: 0 }; ctx.publish({ act: null, obj: it.id, face: [+it.x.toFixed(2), +it.z.toFixed(2)], kb: code() }); ctx.setBusy(true);
    ui = ckUI({ title: 'نافورة الأمنيات', onX: () => { sfx('click'); stop(); }, down: (x, y) => { S.H = [[x, y, performance.now()]]; S.dn = y; }, move: (x, y) => { if (!S.H.length) return; S.H.push([x, y, performance.now()]); if (S.H.length > 24) S.H.shift(); S.pull = clamp((y - S.dn) / (innerHeight * .25), 0, 1); }, up: (x, y) => flick(x, y) });
  }
  function flick(x, y) {
    const T = performance.now(), H = S.H.filter(h => T - h[2] < 140); S.H = []; const pl = S.pull; S.pull = 0; if (!H.length || S.left <= 0 || S.end || flying()) return; const h = H[0], dt = Math.max(16, T - h[2]) / 1000, m = Math.min(innerWidth, innerHeight), vy = (h[1] - y) / dt / m, vx = (x - h[0]) / dt / m; if (vy < .35) { if (S.n === 0) S.bad = 2.4; return; }
    toss(clamp((vy - .35) / 7 + pl * .08, 0, 1), clamp(vx / Math.max(1.2, vy) * .45, -.42, .42));
  }
  function toss(u, s) { S.n++; S.left--; S.u = u; S.s = s; S.T0 = now() % AREA; S.done = 0; sfx('coin', { vol: .5 }); buzz(10); send(1); }
  const flying = () => { if (!S || !S.n) return false; const p = path(S.u, S.s); return (now() % AREA - S.T0) / 1000 < THROW + p.t + .9; }, THROW = .17;
  // رسم العملات: اللي في القاع من السجل، واللي في الهوا من آخر رمية لكل واحد
  function fountain(dt, P) {
    const X = world.ftn; if (!X || !X.g.parent) return; const it = world.items.fountain, t = now() / 1000 % 1e4;
    if (!ctx.far || !ctx.far(it.x, it.z)) { for (let i = 0; i < DN; i++) { const jet = i < 20, a = i * 2.4, ph = i / (jet ? 20 : 34), q = ((jet ? t * 1.15 : t * 1.35) + ph * 7.3) % 1; let r, y; if (jet) { r = q * .34; y = 1.34 + q * .95 - q * q * 1.12; } else { r = .50 + q * .16; y = 1.20 - q * q * .93; } X.drops.setMatrixAt(i, M4.compose(PP.set(Math.cos(a) * r, y, Math.sin(a) * r), QQ.identity(), SC.setScalar(jet ? .75 : 1))); } X.drops.instanceMatrix.needsUpdate = true; }
    for (const r of X.rip) if (r.o.visible) { r.t += dt; const k = r.t / 1.1; if (k >= 1) r.o.visible = false; else { r.o.scale.setScalar(.03 + k * r.m); r.o.material.opacity = .75 * (1 - k); } }
    const C = cs.split(';').filter(Boolean).slice(-(CO - 2)), sg = cs; if (X.sig !== sg) { X.sig = sg; for (let i = 0; i < CO - 2; i++) { const q = C[i] && C[i].split(',').map(Number); X.coins.setMatrixAt(i, q ? M4.compose(PP.set(q[0], q[2] ? BWL - .035 : .072 + (i % 5) * .0011, q[1]), QQ.setFromEuler(EE.set((i % 3 - 1) * .05, i, (i % 4 - 1.5) * .04)), SC.setScalar(1)) : HIDE); } X.coins.instanceMatrix.needsUpdate = true; }
    P.forEach(([c, kb, u], n) => {
      const i = CO - 2 + n, a = kb && String(kb).startsWith('w|') ? kb.split('|') : null; if (n > 1) return; let on = false;
      if (a && +a[2] > 0) {
        const f = fly.get(u) || {}, T = ((now() % AREA) - +a[3] + AREA) % AREA / 1000 - THROW, p = path(+a[4], +a[5]); if (f.n !== +a[2]) fly.set(u, Object.assign(f, { n: +a[2], hit: 0 })); if (T >= 0 && T < p.t + 1.3) {
          on = true; let q; if (T < p.t) q = p.at(T); else { const e = T - p.t; if (!f.hit) { f.hit = 1; land(p, it, +a[1], u, X); } if (p.k === 'in') { const k = Math.min(1, e / .75); q = [p.x + Math.sin(e * 9) * .025 * (1 - k), mix(WY, .075, k), p.z]; } else if (p.k === 'top') q = [p.x, mix(BWL, BWL - .035, Math.min(1, e / .3)), p.z]; else { const y0 = p.k === 'rim' ? .38 : .01, vy = p.k === 'rim' ? 1.1 : .8, b = Math.hypot(p.x, DIST - p.z) || 1, ou = p.k === 'rim' ? 1 : 0, y = Math.max(.01, y0 + vy * e - 4.9 * e * e), g = Math.min(e, .75); q = [p.x + (p.x / b) * .55 * g * ou, y, p.z + ((p.z - DIST) / b * .55 * ou + (ou ? 0 : .35)) * g]; } }
          wor(it, +a[1], q, PP); X.g.worldToLocal(PP); EE.set(T < p.t ? T * 24 : p.k === 'in' ? Math.sin((T - p.t) * 7) * .6 * Math.max(0, 1 - (T - p.t) / .75) : 0, 0, 0); X.coins.setMatrixAt(i, M4.compose(PP, QQ.setFromEuler(EE), SC.setScalar(p.k !== 'in' && p.k !== 'top' ? clamp((p.t + 1.3 - T) / .25, 0, 1) : f.kept && T > p.t + .8 ? 0 : 1)));
        }
      }
      if (!on) { const h = a && c._cn; if (h) { PP.copy(h); X.g.worldToLocal(PP); X.coins.setMatrixAt(i, M4.compose(PP, QQ.setFromEuler(EE.set(.25, 0, .2)), SC.setScalar(1))); on = true; } else X.coins.setMatrixAt(i, HIDE); } if (on || X['o' + n]) X.coins.instanceMatrix.needsUpdate = true; X['o' + n] = on;
    });
  }
  function ripple(X, l, y, m) { X.rip.sort((a, b) => b.t - a.t); X.rip.slice(0, 2).forEach((r, i) => { r.t = -i * .18; r.m = m; r.o.visible = true; r.o.position.set(l.x, y, l.z); }); }
  function land(p, it, a, u, X) {
    const w = wor(it, a, [p.x, 0, p.z]), l = X.g.worldToLocal(w.clone()), wet = p.k === 'in' || p.k === 'top', pos = { x: w.x, z: w.z }; if (wet) { ripple(X, l, p.k === 'top' ? BWL + .004 : WY + .004, p.k === 'top' ? .30 : .42); sfx('splash', { vol: .45, at: pos }); } else sfx('coin', { vol: .35, at: pos });
    if (u !== net.uid || !S || S.k !== 'w') return; const top = p.k === 'top'; if (wet) { S.best = Math.max(S.best, top ? 2 : 1); S.in = (S.in || 0) + 1; const r = Math.hypot(l.x, l.z), k = !top && r < .26 ? .26 / Math.max(.02, r) : 1, e = `${(l.x * k).toFixed(2)},${(l.z * k).toFixed(2)}${top ? ',1' : ''}`; net.tx('ftn', cur => (typeof cur === 'string' && cur ? cur.split(';').slice(-(CO - 3)).join(';') + ';' : '') + e); buzz(18); }
    const o = ppl()[1], oa = o && String(o[1] || '').startsWith('w|') ? o[1].split('|') : null, both = wet && oa && +oa[2] > 0 && Math.abs(((now() % AREA) - +oa[3]) / 1000) < 6 && ['in', 'top'].includes(path(+oa[4], +oa[5]).k); if (both) S.both = 1;
    ui.say(both ? 'اتمنيتوا سوا!' : top ? 'في الطبق اللي فوق!' : wet ? ['وصلت!', 'أمنيتك في المية', 'حلوة!'][S.n % 3] : p.k === 'rim' ? 'خبطت في الحرف' : p.z > DIST ? 'قوية شوية' : 'زقّها أقوى');
    if (S.left <= 0) S.end = 1.9;
  }

  /* ---------- الأجسام ---------- */
  function post(dt) {
    if (!home()) { if (S) stop(); return; } const P = ppl();
    for (const [c, kb, u] of P) {
      const a = kb && c.model && c.root.visible ? String(kb).split('|') : null, F = a && a[0] === 'f' && c.mode === 'sprinkle', w = a && a[0] === 'w' && c.mode === 'idle' && !(c.path && c.path.length);
      if (F) { const o = (seen[u] ||= { x: 0 }); o.x += (+a[1] - o.x) * Math.min(1, dt * 12); c._aq = { x: o.x, on: +a[2] }; if (+a[2] && world.tank) sprinkle(world.tank, o.x, dt); const T = W(world.items.aquarium, o.x * .7, 1.08, 0); head(c, T.sub(at(c, 'Head')).normalize(), 0, .85); faceSet(c, { smile: .55, sad: 0, lid: 0, mad: 0, jaw: 0 }); c._wt = 1; continue; } c._aq = null;
      if (w && world.items.fountain) {
        const k = c._wk = Math.min(1, (c._wk || 0) + dt / .4), K = S1(k), T = +a[2] > 0 ? ((now() % AREA) - +a[3] + AREA) % AREA / 1000 : 9, th = T < THROW ? S1(T / THROW) : T < .55 ? 1 : 1 - S1((T - .55) / .5), more = u === net.uid ? S.left > 0 : +a[2] < 3, o = (seen[u + 'w'] ||= { p: 0 }); o.p += ((+a[6] || 0) - o.p) * Math.min(1, dt * 14);
        const f = fwd(c), l = left(c), it = world.items.fountain, tp = V(it.x, .9, it.z); spine(c, .05 * K + .10 * th - .05 * o.p, 0, .10 * th); c.root.updateMatrixWorld(true); const f0 = fly.get(u), q = T < 1.4 && +a[2] > 0 ? path(+a[4], +a[5]) : null; if (q && T > THROW) wor(it, +a[1], q.at(Math.min(T - THROW, q.t)), tp); head(c, tp.sub(at(c, 'Head')).normalize(), 0, K);
        const B = c.pos, R = V(B.x, 0, B.z).addScaledVector(f, mix(.34 - .10 * o.p, .50, th)).addScaledVector(l, -mix(.13, .05, th)).setY((B.y || 0) + (c.g === 'f' ? -.03 : 0) + mix(1.16 - .10 * o.p, 1.38, th)); arm(c, 'R', R, f.clone().addScaledVector(UP, .15 + .9 * th).normalize(), UP.clone().addScaledVector(l, .25).addScaledVector(f, .5 * th), l.clone().multiplyScalar(-.6).addScaledVector(UP, -.9), th > .3 ? .12 : .42, K);
        const b = at(c, 'R_Hand'), fg = at(c, 'R_Finger1') || b; c._cn = more && T > .75 && k > .6 ? fg.clone().lerp(b, .25).addScaledVector(UP, .026).addScaledVector(f, .01) : null; const cl = u === net.uid && S && S.n === 0 && S.t > .5 && S.t < 2.4; faceSet(c, { smile: T > .6 && T < 2.5 ? .9 : .5, sad: 0, lid: cl ? S1((S.t - .5) / .4) * (1 - S1((S.t - 2) / .4)) : 0, mad: 0, jaw: 0 }); c._wt = 1; continue;
      }
      c._cn = null; c._wk = 0; if (c._wt) { c._wt = 0; faceOff(c); }
    }
    tank(dt); fountain(dt, P);
  }
  function send(f) { const e = S.k === 'f' ? `f|${S.x.toFixed(2)}|${S.on ? 1 : 0}` : code(); if (e !== sent && (f || (S.sT = (S.sT || 0) + 1) > 5)) { S.sT = 0; sent = e; ctx.publish({ kb: e }); } }
  function tick(dt) {
    if (!S) return; const m = me(); S.t += dt; if (m.mode !== (S.k === 'f' ? 'sprinkle' : 'idle') || (m.path && m.path.length)) return stop(); send();
    if (S.k === 'f') { S.x += (S.tx - S.x) * Math.min(1, dt * 12); ui.bar(S.eaten / S.need); ui.hint(S.end || S.eaten > 2 ? '' : S.waste > 9 ? 'كفاية كدا، المية هتتعكّر' : S.used ? 'استنى السمك يطلع ياكل' : S.h ? 'دوس ورش الأكل، وحرّك صباعك يمين وشمال' : 'واكلين من شوية، رشّ حاجة بسيطة'); if (S.waste > 16 && !S.end) { S.end = 1.4; ui.say('كفاية كدا'); } }
    else { if (S.bad > 0) S.bad -= dt; ui.bar(S.left / 3); ui.hint(S.end || flying() ? '' : S.n === 0 ? 'اتمنى في سرك، وارمي العملة: زق صباعك لفوق بسرعة' : S.left ? `فاضل ${S.left === 1 ? 'عملة' : 'عملتين'}` : ''); }
    if (S.end && (S.end -= dt) <= 0) stop(true);
  }
  function stop(ok) {
    const o = S; if (!o) return; S = null; sent = ''; ui && ui.close(); ui = null; ctx.setBusy(false); const m = me(); m._cn = null; m._aq = null; faceOff(m); if (o.k === 'f' && m.mode === 'sprinkle') ctx.goIdle(); ctx.publish({ kb: null, face: null, ...(o.k === 'w' ? { obj: null } : {}) });
    if (o.k === 'f') { if (o.eaten) net.set('aqua', { t: now() }); if (o.won) ctx.reward(o.h ? { coins: 3, xp: 5 } : { xp: 2 }, 'السمك فرحان 🐠'); }
    else if (o.best) ctx.reward({ love: o.both ? 2 : 1, xp: 5 }, o.both ? 'اتمنيتوا أمنية سوا 💫' : o.best > 1 ? 'أمنيتك في الطبق اللي فوق 💫' : 'اتمنيت أمنية حلوة 💫');
  }
  function start(kind, item, spot) { if (S) return true; if (kind === 'feedfish' && world.tank) { feed(item, spot); return true; } if (kind === 'wish' && world.ftn) { wish(item); return true; } return false; }
  function camera(main, dt) {
    const li = ctx.light; if (li && S && !(ctx.dark && ctx.dark())) { li.intensity = clamp(S.t, 0, 1) * (S.k === 'f' ? 1.5 : 1.0); li.distance = 4.5; const p = W(S.it, S.k === 'f' ? .35 : .3, S.k === 'f' ? 1.55 : 2.3, S.k === 'f' ? 1.15 : 1.1); li.position.copy(p); S.lit = lit = 1; } else if (li && lit && !S) { li.intensity = 0; lit = 0; }
    return camF(main, dt, !!S && S.k === 'f', land => { const it = S.it; return [W(it, land ? .34 : .34, land ? 1.27 : 1.34, land ? 1.12 : 1.5), W(it, land ? .08 : .13, land ? 1.10 : 1.05, 0)]; }) || camW(main, dt, !!S && S.k === 'w', land => { const it = S.it, q = spotW(it, S.a), F = V(Math.sin(q.yaw), 0, Math.cos(q.yaw)), r = V(-F.z, 0, F.x); return [V(q.x, 0, q.z).addScaledVector(F, land ? -.42 : -.62).addScaledVector(r, land ? .92 : .86).setY(land ? 1.84 : 1.95), V(it.x, 0, it.z).addScaledVector(F, land ? -.25 : -.30).addScaledVector(r, land ? 0 : .06).setY(land ? .80 : .74)]; });
  }
  let lit = 0;
  return { start, tick, post, camera, stop, get on() { return !!S; }, _t: { get S() { return S; }, toss, path } };
}
