// 🎯 النيشان في الملاهي (نسخة 227): بندقية فل في إيدك بجد، وبط وعلب ماشيين على الرفوف. حرّك صباعك تنشّن، وسيبه تضرب.
// اللي يوقّع 9 من 12 بياخد دبدوب يمشي بيه في الملاهي، ويقدر يدّيه لحبيبه.
//   kb = 'g|x|y|رقم الطلقة|وقتها|وقّع إيه'      fairteddy/{uid} = t
import * as THREE from 'three';
import { Kit, SOLID } from './venue.js?v=235';
import { ckUI, ckCam } from './ckui.js?v=235';
import { UP, S as S1, clamp, fwd, left, at, spine, head, arm, faceSet, faceOff } from './duorig.js?v=235';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), N = 12, WIN = 9, FLY = .16, AREA = 1e7, SPAN = 3.0, DZ = -1.06;
// [ارتفاع الرف، السرعة، المسافة، العدد، نص الطول، دايرة الضربة]
const ROW = [[1.605, .34, .60, 5, .105, .125], [1.20, -.46, .75, 4, .085, .10]];

export function initGallery(ctx, d, SHT, G) {
  const { net } = ctx, now = () => net.now(), me = () => ctx.me(), ry = SHT[2], W = (a, y, b, o = V()) => o.set(SHT[0] + Math.cos(ry) * a + Math.sin(ry) * b, y, SHT[1] - Math.sin(ry) * a + Math.cos(ry) * b), yaw = ry + Math.PI;
  let S = null, ui = null, sent = '', ted = {}, down = new Map(), seen = {}, gun = null, un = []; const camera0 = ckCam(62, 46);

  /* ---------- البط والعلب والبندقية والدبدوب ---------- */
  const mat = SOLID({ roughness: .5 }), duck = new Kit(), can = new Kit(), Y = '#f2c14e';
  duck.box(.17, .02, .07, 0, 0, 0, '#8a5a3a').sph(.075, 0, .085, 0, Y, 1.25, .85, .62).sph(.045, .075, .165, 0, Y).g(new THREE.ConeGeometry(.018, .05, 8).rotateZ(-1.57).translate(.135, .163, 0), '#e2574c').sph(.008, .09, .178, .040, '#1c1c1c').sph(.04, -.09, .115, 0, '#e0a93a', 1.1, .7, .5).sph(.045, -.01, .092, .038, '#fff3d0', 1, .7, .35);
  can.cyl(.062, .062, .17, 0, 0, 0, '#c8322b', 18).cyl(.063, .063, .05, 0, .06, 0, '#f4ead6', 18).cyl(.064, .064, .008, 0, 0, 0, '#d8dade', 18).cyl(.064, .058, .008, 0, .166, 0, '#d8dade', 18);
  const I = [duck, can].map((k, r) => { const m = new THREE.InstancedMesh(k.geo(), mat, ROW[r][3]); m.frustumCulled = false; m.castShadow = true; m.userData.noBatch = 1; m.userData.item = 'f_shoot'; G.add(m); return m; });
  { const k = new Kit(); k.box(3.0, .05, .28, 0, 1.15, -1.1, '#8a5a3a').box(3.0, .06, .02, 0, 1.13, -.955, '#6d4128').box(3.0, .06, .02, 0, 1.53, -.945, '#6d4128'); const m = k.mesh(SOLID({ roughness: .7 })); const o = new THREE.Group(); o.add(m); o.position.set(SHT[0], 0, SHT[1]); o.rotation.y = ry; G.add(o); }
  function mkGun() { const k = new Kit(), w = '#6b4025'; k.rb(.042, .115, .30, .014, 0, -.088, -.03, w, 0, .14).rb(.036, .055, .22, .014, 0, -.045, .24, w).rb(.044, .05, .26, .014, 0, -.045, .47, w).cyl(.014, .014, .52, 0, .012, .60, '#2b2d33', 14, Math.PI / 2).cyl(.017, .017, .03, 0, .012, .85, '#1c1d21', 14, Math.PI / 2).box(.008, .018, .008, 0, .024, .84, '#e8e2d2').box(.024, .012, .01, 0, .026, .36, '#2b2d33').g(new THREE.TorusGeometry(.026, .004, 6, 16).rotateY(Math.PI / 2).translate(0, -.055, .215), '#2b2d33'); const g = new THREE.Group(), m = k.mesh(SOLID({ roughness: .42, metalness: .15 })); g.add(m); g.traverse(o => { o.userData.noBatch = 1; }); G.add(g); return g; }
  gun = mkGun(); W(-.30, 1.072, .10, gun.position); gun.rotation.set(0, ry + Math.PI / 2 + .12, Math.PI / 2, 'YXZ');
  const guns = new Map(), gunOf = c => { let g = guns.get(c); if (!g) { g = { g: mkGun(), cork: new THREE.Mesh(new THREE.CylinderGeometry(.009, .011, .026, 10).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c89a63', roughness: .9 })), k: 0 }; g.cork.userData.noBatch = 1; g.cork.visible = false; G.add(g.cork); guns.set(c, g); } return g; };
  const bears = new Map(); function bear(c) { let b = bears.get(c); if (b) return b; const k = new Kit(), a = '#a8744a', l = '#ecd0a4', e = '#241812'; k.sph(.095, 0, .02, 0, a, 1, 1.12, .85).sph(.062, 0, .015, .042, l, 1, 1.1, .6).sph(.080, 0, .165, .008, a).sph(.030, .058, .232, 0, a).sph(.030, -.058, .232, 0, a).sph(.017, .058, .233, .020, l).sph(.017, -.058, .233, .020, l).sph(.034, 0, .148, .068, l, 1.1, .85, .8).sph(.011, 0, .160, .097, e).sph(.009, .030, .184, .073, e).sph(.009, -.030, .184, .073, e).sph(.036, .088, .055, .035, a, .8, 1.5, .8).sph(.036, -.088, .055, .035, a, .8, 1.5, .8).sph(.043, .055, -.085, .045, a, .9, .9, 1.35).sph(.043, -.055, -.085, .045, a, .9, .9, 1.35).sph(.026, .056, -.085, .098, l, 1, 1, .3).sph(.026, -.056, -.085, .098, l, 1, 1, .3).box(.07, .022, .014, 0, .088, .066, '#d13a54'); b = k.mesh(SOLID({ roughness: .95 })); b.matrixAutoUpdate = true; b.userData.noBatch = 1; G.add(b); bears.set(c, b); return b; }
  const ring = new THREE.Mesh(new THREE.RingGeometry(.026, .034, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .9, depthTest: false })); ring.renderOrder = 9; ring.visible = false; ring.userData.noBatch = 1; G.add(ring);

  /* ---------- مكان كل هدف من الساعة المشتركة ---------- */
  const xOf = (r, i, T) => { const [, v, s] = ROW[r], L = ROW[r][3] * s, q = ((T * v + i * s) % L + L) % L; return q - L / 2; }, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), SC = V();
  function targets(T) {
    for (let r = 0; r < 2; r++) { const [y, v, , n] = ROW[r]; for (let i = 0; i < n; i++) { const x = xOf(r, i, T), k = r + ':' + i, h = down.get(k), t = h ? T - h : -1; if (h && t > 2.6) down.delete(k); const f = t < 0 ? 0 : t < .28 ? S1(t / .28) : t < 2.2 ? 1 : 1 - S1((t - 2.2) / .4), ed = S1((1.42 - Math.abs(x)) / .10); Q.setFromEuler(E.set(-1.45 * f, ry + (v < 0 && !r ? Math.PI : 0), 0, 'YXZ')); I[r].setMatrixAt(i, M4.compose(W(x, y + (r ? 0 : Math.abs(Math.sin(T * 5 + i)) * .008), DZ - f * .05), Q, SC.setScalar(Math.max(.001, ed)))); } I[r].instanceMatrix.needsUpdate = true; }
  }
  const T0 = () => now() % AREA / 1000;
  function hitAt(x, y, T) { let b = null; for (let r = 0; r < 2; r++) for (let i = 0; i < ROW[r][3]; i++) { const k = r + ':' + i; if (down.has(k)) continue; const px = xOf(r, i, T); if (Math.abs(px) > 1.40) continue; const q = Math.hypot(px - x, ROW[r][0] + ROW[r][4] - y); if (q < ROW[r][5] && (!b || q < b.q)) b = { k, q }; } return b && b.k; }

  /* ---------- جسم اللي بينشّن ---------- */
  const st = c => { if (c === me()) return S; const u = ctx.uidOf(c), p = u && ctx.dataOf(u)?.kb; if (!p || !String(p).startsWith('g|')) return null; const a = p.split('|'), o = (seen[u] ||= { x: 0, y: 1.7, n: 0, f: 0 }); o.tx = +a[1]; o.ty = +a[2]; o.x += (o.tx - o.x) * .2; o.y += (o.ty - o.y) * .2; if (+a[3] !== o.n) { o.n = +a[3]; o.f = +a[4] / 1000; const k = a[5]; if (k) setTimeout(() => { down.set(k, T0()); ctx.sfx('latch', { vol: .4 }); }, FLY * 1000); ctx.sfx('pop', { vol: .4 }); } return o; };
  function post(dt) {
    const T = T0(); targets(T); ring.visible = !!S && !S.end; let used = 0;
    for (const c of ctx.chars()) {
      const o = st(c), g = guns.get(c); if (!o || c.mode !== 'idle') { if (g) { g.g.visible = false; g.cork.visible = false; g.k = 0; } if (c._gal) { faceOff(c); c._gal = 0; } teddy(c); continue; } used = 1; const q = gunOf(c); c._gal = 1; q.k = Math.min(1, q.k + dt / .45); const K = S1(q.k), F = fwd(c), l = left(c), aim = W(o.x, o.y, DZ), rc = o.f ? Math.max(0, 1 - (T - o.f) / .22) : 0;
      spine(c, .06 * K, 0, -.35 * K); c.root.updateMatrixWorld(true); const hd = at(c, 'Head'), base = hd.clone().addScaledVector(l, -.115).addScaledVector(F, .02); base.y -= .085; const D = aim.clone().sub(base).normalize(); head(c, aim.clone().sub(hd).normalize(), -.16, K); base.copy(at(c, 'Head')).addScaledVector(l, -.095).addScaledVector(F, .015); base.y -= .088; base.addScaledVector(D, -.035 * rc * rc); D.copy(aim).sub(base).normalize(); D.y += .05 * rc; D.normalize();
      q.g.visible = K > .15; q.g.position.copy(base); q.g.up.copy(UP); q.g.lookAt(base.clone().add(D)); q.g.updateMatrixWorld(true); const R = V().crossVectors(D, UP).normalize(), P = z => q.g.localToWorld(V(0, -.035, z));
      arm(c, 'R', P(.20).addScaledVector(R, .012).addScaledVector(UP, -.02), D.clone().addScaledVector(UP, .25).addScaledVector(R, -.35), R.clone().multiplyScalar(-1), R.clone().multiplyScalar(.75).addScaledVector(UP, -.65), .85, K); arm(c, 'L', P(.50).addScaledVector(UP, -.028), D.clone().addScaledVector(R, .55), UP.clone(), R.clone().multiplyScalar(-.45).addScaledVector(UP, -.9), .7, K); faceSet(c, { smile: .35, sad: 0, lid: .12, mad: 0, jaw: 0 });
      const u = o.f ? (T - o.f) / FLY : 9; q.cork.visible = u < 1; if (u < 1) { const m = q.g.localToWorld(V(0, .012, .88)); q.cork.position.copy(m).lerp(aim, u); q.cork.lookAt(aim); }
      if (c === me()) { ring.position.copy(W(o.x, o.y, DZ + .13)); ring.rotation.y = ry; ring.material.color.set(o.hot > 0 ? '#ffd24a' : '#ffffff'); ring.scale.setScalar(1 + .5 * rc); }
    }
    for (const [c, g] of guns) if (!ctx.chars().includes(c)) { g.g.visible = g.cork.visible = false; } for (const [c, b] of bears) if (!ctx.chars().includes(c)) b.visible = false;
    if (gun) gun.visible = !used;
  }
  // الدبدوب في حضنه على الشمال
  function teddy(c) {
    const u = c === me() ? net.uid : ctx.uidOf(c), has = !!ted[u], b = bears.get(c); if (!has || !['idle', 'walk'].includes(c.mode) || c.pose || c.treat) { if (b) b.visible = false; return; } const o = bear(c), F = fwd(c), l = left(c); o.visible = true; c.root.updateMatrixWorld(true); const ch = at(c, 'Spine2').addScaledVector(F, .20).addScaledVector(l, .10); ch.y -= .06; o.position.copy(ch); o.rotation.set(-.12, c.yaw + .25, 0, 'YXZ'); arm(c, 'L', ch.clone().addScaledVector(F, .085).addScaledVector(l, -.015).addScaledVector(UP, -.015), l.clone().multiplyScalar(-1).addScaledVector(F, .15), F.clone().multiplyScalar(-1), l.clone().multiplyScalar(.8).addScaledVector(UP, -.7), .45, 1);
  }

  /* ---------- اللعب ---------- */
  function start() { const s = d.items.f_shoot.spots[0]; if (S) return; const p = ctx.partnerHere(), side = p && Math.hypot(p.char.pos.x - s.ax, p.char.pos.z - s.az) < .55 ? .8 : 0, a = W(side, 0, 1.0); ctx.walkTo(a.x, a.z, begin); }
  function begin() {
    const m = me(); if (m.mode !== 'idle') return; const c = W(0, 0, -1); m.yaw = m.targetYaw = yaw; S = { x: 0, y: 1.75, n: 0, hits: 0, f: 0, end: 0, t: 0, px: 0, py: 0, hot: 0 }; ctx.busy(true); ctx.publish({ act: null, face: [+c.x.toFixed(2), +c.z.toFixed(2)], kb: code() });
    ui = ckUI({ title: 'النيشان', onX: () => { ctx.sfx('click'); stop(); }, down: (x, y) => { S.px = x; S.py = y; S.on = 1; }, move: (x, y) => { if (!S.on || S.end) return; const k = 3.0 / Math.min(innerHeight, innerWidth * 1.7); S.x = clamp(S.x + (x - S.px) * k, -1.45, 1.45); S.y = clamp(S.y - (y - S.py) * k, 1.1, 2.4); S.px = x; S.py = y; }, up: (x, y, no) => { if (S.on && !no) fire(); S.on = 0; } });
  }
  const code = () => `g|${S.x.toFixed(2)}|${S.y.toFixed(2)}|${S.n}|${Math.round(S.f * 1000)}|${S.k || ''}`;
  function fire() {
    const T = T0(); if (S.end || S.n >= N || (S.f && T - S.f < .42)) return; S.n++; S.f = T; const k = hitAt(S.x, S.y, T + FLY); S.k = k || ''; ctx.sfx('pop', { vol: .6 }); try { navigator.vibrate && navigator.vibrate(14); } catch { } ctx.publish({ kb: (sent = code()) });
    const my = S; setTimeout(() => { if (S !== my) return; if (k) { down.set(k, T0()); S.hits++; S.hot = .3; ctx.sfx('latch', { vol: .7 }); } ui.say(k ? (S.hits === WIN ? 'الدبدوب بقى ليك!' : ['صح!', 'في النص!', 'وقعت!'][S.hits % 3]) : ''); if (S.n >= N) S.end = 1.1; }, FLY * 1000);
  }
  function over() { const h = S.hits, w = h >= WIN, s = h >= WIN ? 3 : h >= 6 ? 2 : h >= 3 ? 1 : 0; ui.end(`<div class="mg-stars">${'⭐'.repeat(s) || '🎯'}</div><p>وقّعت ${h} من ${N}</p><small>${w ? 'كسبت دبدوب!' : `${WIN} يكسبوا الدبدوب`}</small><button class="btn primary" data-b="ok">${w ? 'هات الدبدوب 🧸' : 'تمام'}</button><button class="btn" data-b="re">العب تاني</button>`, b => { pay(h, s, w); if (b === 're') { Object.assign(S, { n: 0, hits: 0, f: 0, k: '', end: 0, over: 0 }); } else stop(); }); }
  function pay(h, s, w) { ctx.reward({ coins: 5 + s * 10, xp: 15 + s * 5 }, w ? '🧸 الدبدوب في حضنك' : `🎯 وقّعت ${h}`); if (w) { net.set('fairteddy/' + net.uid, now()); net.tx('album/teddy', cur => cur ? undefined : { text: 'كسبنا دبدوب من النيشان 🧸🎯', t: now() }); } }
  function stop() { S = null; ui && ui.close(); ui = null; sent = ''; ctx.busy(false); ctx.publish({ kb: null, face: null }); faceOff(me()); }
  // يدّيه لحبيبه
  function give() { const p = ctx.partnerHere(); if (!p || !ted[net.uid]) return; const q = p.char.pos, a = p.char.yaw, x = q.x + Math.sin(a) * .8, z = q.z + Math.cos(a) * .8; ctx.walkTo(x, z, () => { const o = ctx.partnerHere(); if (!o) return; me().face(o.char.pos.x, o.char.pos.z); setTimeout(() => { net.set('fairteddy/' + net.uid, null); net.set('fairteddy/' + o.uid, now()); ctx.reward({ xp: 10, love: 3 }, `اديت الدبدوب لـ${o.data.name} 🧸`); ctx.event(o.uid, { type: 'teddy', n: ctx.myName(), g: ctx.myG() }); }, 500); }); }
  const acts = () => { const p = ctx.partnerHere(); return [{ id: 'vn', do: 'gal', label: 'العب نيشان 🎯' }, ...(ted[net.uid] && p && !ted[p.uid] ? [{ id: 'vn', do: 'bear', label: `ادّي الدبدوب لـ${p.data.name} 🧸` }] : [])]; };
  let lit = 0;
  function tick(dt) {
    const li = ctx.fill && ctx.fill(); if (li && (lit > 0 || S)) { lit = clamp(lit + (S ? dt : -dt) * 1.6, 0, 1); li.intensity = lit * 2.2; li.distance = 5; W(0, 2.25, -.15, li.position); }
    if (!S) return; S.t += dt; if (S.hot > 0) S.hot -= dt; if (me().mode !== 'idle') return stop(); ui.bar((N - S.n) / N); ui.hint(S.end || S.over || S.n > 1 ? '' : 'حرّك صباعك للتنشين، وسيبه تضرب'); if (S.end && !S.over && (S.end -= dt) <= 0) { S.end = 9e9; S.over = 1; over(); } if ((S.s = (S.s || 0) + dt) > .15) { S.s = 0; const e = code(); if (e !== sent) { sent = e; ctx.publish({ kb: e }); } } }
  return { start, give, acts, post, tick, get on() { return !!S; }, onEvent: ev => { if (ev.type !== 'teddy') return false; ctx.toast(`${ev.n} ${ev.g === 'f' ? 'ادتك' : 'ادّاك'} الدبدوب 🧸`, 3200); return true; },
    camera: (main, dt) => camera0(main, dt, !!S, land => { const sx = me().pos, a = (sx.x - SHT[0]) * Math.cos(ry) - (sx.z - SHT[1]) * Math.sin(ry); return [W(a + (land ? .40 : .37), 1.72, land ? 1.42 : 1.36), W(S ? S.x * .74 + a * .2 : 0, 1.66 + (S ? (S.y - 1.7) * .3 : 0), DZ)]; }, 6),
    enter() { un.push(net.on('fairteddy', v => { ted = v || {}; })); }, leave() { if (S) stop(); un.forEach(f => f && f()); un = []; net.set('fairteddy/' + net.uid, null); ted = {}; for (const g of guns.values()) g.g.visible = g.cork.visible = false; for (const b of bears.values()) b.visible = false; }, _t: { get S() { return S; }, xOf, ROW, T0, fire, FLY, hitAt } };
}
