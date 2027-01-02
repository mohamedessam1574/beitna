// 🛁 حمّام النونة في البانيو (نسخة 225): قاعدة وسط الرغوة لحد رقبتها، وإنت راكع جنبها: تدعك الشامبو في شعرها بصباعك،
// وتصب عليها بالكوباية وهي مغمضة، وبعدين تلعبوا بالمية. الموبايل التاني بيشوف نفس الإيد ونفس الرغوة.
//   baby/tub = { t, by }   والأب أو الأم بيبعتوا kb = 'مرحلة|رغوة الشعر|x|y|صب|طرطشة'
import * as THREE from 'three';
import { ckCss } from './ckcss.js?v=265';
import { sfx, loopOn, loopOff } from './audio.js?v=265';
import { UP, S as S1, clamp, fwd, left, at, spine, head, arm, faceSet, faceOff } from './duorig.js?v=265';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, FULL = 14000;

export function initKidBath(ctx, B) {
  const { net, world, scene } = ctx, me = () => ctx.me(), f = (m, w) => (B.g() === 'f' ? w : m), now = () => net.now(), tub = () => world.items.tub; let S = null, ui = null, cam = null, camW = 0, ck = 0, bt = null, X = null, sent = 0, ly = 0;
  net.on('bath/tub', v => { bt = v || null; });
  const lvl = () => !bt ? 0 : bt.dr ? 0 : clamp((now() - bt.t0) / FULL, 0, 1);
  // نقط البانيو: x بطوله، z ناحية اللي واقف برّه
  const loc = (x, z, o = V()) => { const t = tub(), r = t.ry || 0; return o.set(t.x + x * Math.cos(r) + z * Math.sin(r), 0, t.z - x * Math.sin(r) + z * Math.cos(r)); }, KX = -.12, KZ = .08, AZ = .70, yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  const wy = () => .05 + .1 + Math.max(.01, lvl()) * .32;

  /* ---------- الرغوة والكوباية والمية ---------- */
  function build() {
    if (X) return X; const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .6, emissive: '#ffffff', emissiveIntensity: .07 }), sp = new THREE.SphereGeometry(1, 16, 11), G = new THREE.Group(); X = { G };
    const N = 172, r = (a, b) => a + Math.random() * (b - a); X.foam = new THREE.InstancedMesh(sp, m, N); X.fp = Array.from({ length: N }, (_, i) => { const near = i < 66, a = near ? i / 22 * 6.283 + r(-.1, .1) : 0, d = near ? (i < 22 ? r(.55, .75) : i < 44 ? r(.85, 1.1) : r(1.2, 1.7)) : 0; return near ? { a, d, r: i < 22 ? r(.026, .038) : r(.030, .050), ph: r(0, 7), n: 1 } : { x: r(-.68, .68), z: r(-.27, .27), r: r(.026, .052), ph: r(0, 7) }; });
    X.hair = new THREE.InstancedMesh(sp, m, 34); X.hp = Array.from({ length: 34 }, (_, i) => { const y = 1 - i / 33 * .82, q = Math.sqrt(1 - y * y), a = i * 2.39996; return { d: V(Math.cos(a) * q, y, Math.sin(a) * q - .16).normalize(), r: r(.25, .38), o: i / 34 }; });
    const cupM = new THREE.MeshStandardMaterial({ color: '#4fa3d9', roughness: .35, side: THREE.DoubleSide }); X.cup = new THREE.Group(); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(.045, .036, .09, 20, 1, true), cupM), c2 = new THREE.Mesh(new THREE.CircleGeometry(.036, 20).rotateX(-Math.PI / 2), cupM), hd = new THREE.Mesh(new THREE.TorusGeometry(.024, .006, 8, 16), cupM), w = new THREE.Mesh(new THREE.CircleGeometry(.042, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#bfe3f0', roughness: .05, transparent: true, opacity: .8 })); c2.position.y = -.045; hd.position.x = .055; w.position.y = .03; X.cw = w; X.cup.add(c1, c2, hd, w);
    const wm = new THREE.MeshStandardMaterial({ color: '#cfeaf5', transparent: true, opacity: .62, roughness: .05, depthWrite: false }); X.st = new THREE.Mesh(new THREE.CylinderGeometry(.007, .012, 1, 10).translate(0, -.5, 0), wm); X.dr = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 6), wm, 40); X.dp = Array.from({ length: 40 }, () => ({ l: 0, p: V(), v: V() }));
    for (const o of [X.foam, X.hair, X.dr]) o.frustumCulled = false; G.add(X.foam, X.hair, X.cup, X.st, X.dr); G.traverse(o => { o.userData.noBatch = 1; }); X.cup.traverse(o => { o.castShadow = true; }); scene.add(G); return X;
  }
  const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), P0 = V(), S0 = V();
  const splash = (p, n, v) => { let k = 0; for (const d of X.dp) if (d.l <= 0 && k < n) { k++; d.l = .55 + Math.random() * .25; d.p.copy(p).add(V((Math.random() - .5) * .08, 0, (Math.random() - .5) * .08)); d.v.set((Math.random() - .5) * 1.3 * v, (1 + Math.random() * .8) * v, (Math.random() - .5) * 1.3 * v); } };

  /* ---------- الحالة ---------- */
  const on = () => !!(B.b().tub && tub()), by = () => B.b().tub?.by;
  function rd(dt) {   // عند اللي بيحمّيها من صباعه، وعند التاني من الكلمة
    if (S) return S; const p = ctx.partner(), s = p && p.data && p.uid === by() ? p.data.kb : null; if (!s) return null; const a = String(s).split('|').map(Number), o = (rd.o ||= { ph: 0, k: 0, x: 0, y: 0, pr: 0, w: 0, sp: 0, a: 0 }); o.ph = a[0]; o.k += (a[1] - o.k) * Math.min(1, dt * 4); o.x1 = a[2]; o.y1 = a[3]; o.x += (o.x1 - o.x) * Math.min(1, dt * 7); o.y += (o.y1 - o.y) * Math.min(1, dt * 7); o.pr += (a[4] - o.pr) * Math.min(1, dt * 6); if (a[5] !== o.sn) { if (o.sn !== undefined && a[5] > o.sn) o.spl = 1; o.sn = a[5]; } return o;
  }

  /* ---------- هي في المية ---------- */
  // بنرفعها لحد ما رقبتها تبقى فوق الرغوة، أياً كان طولها
  function kid(c, dt) {
    build(); const p = loc(KX, KZ), o = rd(dt), y = yawTo(loc(KX, KZ), loc(KX + 1, KZ + .55)); c.mode = 'seat'; c.recline = c.months < 8 ? .55 : .06; c.pinned = true; c.yaw = c.targetYaw = y; c.root.rotation.set(0, y, 0); if (!c._tb) { c._tb = 1; ly = 0; c.snap = true; c.lastP.set(1e9, 0, 0); }
    const h = c.h, hy = c.headPos(V()).y - c.root.position.y, want = wy() + .028 + h * .118 - hy; ly = ly ? ly + (want - ly) * Math.min(1, dt * 5) : want; c.root.position.set(p.x, clamp(ly, -.25, .5), p.z);
    const pour = o && o.pr > .4, sp = o && o.spl > 0; c.arms = sp ? 'clap' : pour ? 'lap' : o && o.ph === 2 ? 'up' : 'play'; c.lidK = pour ? 1 : o && o.ph === 0 && o.k > .15 ? .35 + .2 * Math.sin(c.t * 1.3) : 0; c.lf = sp ? 'laugh' : o && o.wow > 0 ? 'wow' : pour ? 'calm' : o && (o.ph === 2 || Math.sin(c.t * .6) > .2) ? 'smile' : null; if (o) o.spl = Math.max(0, (o.spl || 0) - dt * .9);
    const w = who(); if (w && w.model && !pour) { const H = at(w, 'Head'); if (H) c.look = H; } else c.look = null;
  }
  const who = () => { const u = by(); return !u ? null : u === net.uid ? me() : ctx.charOf(u); };
  function off(c) { c._tb = 0; c.recline = 0; c.lidK = 0; c.lf = null; c.arms = null; c.look = null; c.snap = true; c.lastP.set(1e9, 0, 0); if (X) X.G.visible = false; }

  /* ---------- كل فريم بعد ما الأجسام تاخد وضعها ---------- */
  function post(dt) {
    const c = B.char(), act = on() && c && c._tb; if (!act) { if (X && X.G.visible) X.G.visible = false; loopOff('kb_pour', .2); const w = post.w; if (w) { faceOff(w); post.w = null; } return; }
    build(); X.G.visible = true; const o = rd(dt) || { ph: 0, k: 0, x: 0, y: 0, pr: 0 }, w = who(), H = c.headPos(V()), h = c.h, hr = h * .118, t = c.t; const top = H.clone().add(V(0, hr * .55, 0)), L = loc(KX, KZ);
    // رغوة المية حواليها لحد الرقبة، وماليّة وش البانيو
    const Y = wy(); X.fp.forEach((q, i) => { let x, z, y = Y + Math.sin(t * 1.6 + q.ph) * .004, r = q.r; if (q.n) { x = L.x + Math.cos(q.a) * q.d * (.095 + h * .085); z = L.z + Math.sin(q.a) * q.d * (.095 + h * .085); y += i < 22 ? .038 + h * .030 : .014; r *= .8 + h * .35; } else { loc(q.x, q.z, P0); x = P0.x; z = P0.z; } r *= .6 + .4 * lvl(); X.foam.setMatrixAt(i, M4.compose(P0.set(x, y, z), Q0, S0.set(r, r * .72, r))); }); X.foam.instanceMatrix.needsUpdate = true;
    // رغوة الشعر على شكل الراس
    const k = clamp(o.k, 0, 1), hc = H.clone().add(V(0, hr * .30, 0)); X.hp.forEach((q, i) => { const g = S1((k * 1.35 - q.o * .35) * 1.1), r = hr * q.r * g * (1 + .06 * Math.sin(t * 2 + i)); X.hair.setMatrixAt(i, M4.compose(P0.copy(q.d).multiplyScalar(hr * (.98 + .10 * g)).add(hc), Q0, S0.setScalar(Math.max(.0001, r)))); }); X.hair.instanceMatrix.needsUpdate = true; X.hair.visible = k > .02;
    // نقط المية
    X.dp.forEach((d, i) => { if (d.l > 0) { d.l -= dt; d.v.y -= 9.8 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < Y) d.l = 0; } const r = d.l > 0 ? .006 + .004 * (i % 3) : .0001; X.dr.setMatrixAt(i, M4.compose(d.p, Q0, S0.setScalar(r))); }); X.dr.instanceMatrix.needsUpdate = true;
    if (o.spl > .95 && !o.sd) { o.sd = 1; splash(loc(KX + .22, KZ + .02).setY(Y + .02), 26, 1); } if (!(o.spl > .3)) o.sd = 0;
    const kn = w && w.model && w.root.visible && w.mode === 'kneel' && Math.hypot(w.pos.x - L.x, w.pos.z - L.z) < 1.3; X.cup.visible = !!kn && (o.ph === 1 || o.pr > .05); X.st.visible = false; if (!kn) { loopOff('kb_pour', .2); return; } post.w = w;
    const W = w._kbW = Math.min(1, (w._kbW || 0) + dt / .5), F = fwd(w), l = left(w), Wk = S1(W); spine(w, .30 * Wk, 0, 0); w.root.updateMatrixWorld(true); head(w, H.clone().sub(at(w, 'Head')).normalize(), 0, Wk); faceSet(w, { smile: .7, sad: 0, lid: 0, mad: 0, jaw: 0 });
    // الشمال ورا ضهرها بيسندها، واليمين في شعرها أو ماسك الكوباية
    const kf = fwd(c), back = H.clone().addScaledVector(kf, -hr * 1.15).add(V(0, -h * .10, 0)), pr = clamp(o.pr, 0, 1), shield = H.clone().addScaledVector(kf, hr * .95).add(V(0, hr * .62, 0)), LP = back.lerp(shield, o.ph === 1 ? S1(pr * 1.3) : 0);
    arm(w, 'L', LP, F.clone().addScaledVector(l, -.35).addScaledVector(UP, .1), o.ph === 1 && pr > .3 ? V(0, -1, 0).addScaledVector(kf, -.3) : kf.clone().addScaledVector(UP, .15), l.clone().multiplyScalar(.7).addScaledVector(UP, -.7), .22, Wk);
    if (o.ph !== 1) { const wig = o.ph === 0 ? 1 : 0, px = o.x * hr * .85, py = o.y * hr * .75, P = o.ph === 0 ? top.clone().addScaledVector(l, px).addScaledVector(F, -.01 + py).add(V(0, hr * (.55 - .32 * (o.x * o.x + o.y * o.y)) + .012, 0)) : loc(KX + .24, KZ + .20).setY(Y + .11 + .07 * Math.max(0, Math.sin((o.spl || 0) * 9))); arm(w, 'R', P, F.clone().addScaledVector(l, .25).addScaledVector(UP, -.25), V(0, -1, 0).addScaledVector(l, o.x * -.5).addScaledVector(F, -.15), l.clone().multiplyScalar(-.8).addScaledVector(UP, o.ph === 0 ? -.4 : .55), .20 + .10 * wig * Math.sin(t * 9), Wk); loopOff('kb_pour', .2); }
    else {
      const C = top.clone().add(V(0, hr * .75 + .14, 0)).addScaledVector(l, -.055), dip = loc(KX + .30, KZ + .16).setY(Y + .05), ti = S1((pr - .25) / .6), G = dip.lerp(C, S1(pr / .55)); arm(w, 'R', G.clone().addScaledVector(l, -.055), F.clone().addScaledVector(UP, .1), l.clone(), l.clone().multiplyScalar(-.8).addScaledVector(UP, -.5), .55, Wk);
      const pp = V(); if (!w.palm || !w.palm('R', pp)) pp.copy(at(w, 'R_Hand')); X.cup.position.copy(pp).addScaledVector(l, .040); const side = l.clone(); X.cup.quaternion.setFromAxisAngle(F, 0).setFromUnitVectors(UP, UP.clone().lerp(side, ti * 1.25).addScaledVector(UP, -.35 * ti).normalize()); X.cw.visible = pr < .9;
      if (ti > .55) { const lip = X.cup.localToWorld(V(-.04, .045, 0)), a2 = X.cup.localToWorld(V(.04, .045, 0)); if (a2.y < lip.y) lip.copy(a2); const e = hc.clone().addScaledVector(V(lip.x - hc.x, 0, lip.z - hc.z), .25).add(V(0, hr * .95, 0)), len = Math.max(.03, lip.y - e.y); X.st.visible = true; X.st.position.copy(lip); X.st.scale.set(1 + .15 * Math.sin(t * 31), len, 1 + .15 * Math.cos(t * 27)); X.st.quaternion.setFromUnitVectors(V(0, -1, 0), e.clone().sub(lip).normalize()); if (Math.random() < dt * 60) splash(e, 2, .35); loopOn('kb_pour', 'tubfill', { at: L, far: 7, vol: .35 }); } else loopOff('kb_pour', .2);
    }
  }

  /* ---------- الدور بتاعك ---------- */
  async function start() {
    const t = tub(); if (!t || S) return; if (bt && !bt.dr && ctx.busyTub && ctx.busyTub()) return ctx.toast('البانيو فيه حد، استنى يطلع', 2200); const m = me(), b = B.b();
    if (!bt || bt.dr || !bt.bub) net.set('bath/tub', { t0: now() - (bt && !bt.dr ? FULL * .7 : 0), temp: .7, bub: true, by: net.uid, duck: true });
    if (b.holder !== net.uid) net.update('baby', { holder: net.uid, bed: null, seat: null, tub: null }); if (lvl() < .9) ctx.toast(`المية بتتملا، ${f('هاته', 'هاتها')} على البانيو`, 2200);
    const a = loc(KX, AZ), g = ctx.grid.nearestFree(a.x, a.z, 1) || [a.x, a.z];
    ctx.walkTo(g[0], g[1], async () => { const T = now(); m.face(t.x, t.z); while (lvl() < .55 && now() - T < 12000) { if (m.mode === 'walk' || (m.path && m.path.length)) return; await new Promise(r => setTimeout(r, 150)); } if (B.b().holder !== net.uid) return; begin(a); });
  }
  function begin(a) {
    const m = me(); m.place(a.x, a.z, yawTo(a, loc(KX, KZ))); m.path = []; m.act('kneel'); m.tag.emo.textContent = ''; S = { ph: 0, k: 0, x: 0, y: 0, pr: 0, dn: 0, t: 0, pt: 0, w: 0, wow: 0, spl: 0, sn: 0, lx: 0, ly: 0, end: 0 }; m._kbW = 0; net.update('baby', { holder: null, bed: null, seat: null, tub: { t: now(), by: net.uid } }); ctx.publish({ act: 'kneel', obj: null, face: [+loc(KX, KZ).x.toFixed(2), +loc(KX, KZ).z.toFixed(2)], kb: enc() }); sfx('splash', { at: m.pos }); open(); ctx.setBusy(true);
  }
  const enc = () => [S.ph, S.k.toFixed(2), S.x.toFixed(1), S.y.toFixed(1), S.pr > .5 ? 1 : 0, S.sn].join('|');
  function tick(dt) {
    const o = S, m = me(); o.t += dt; if (o.wow > 0) o.wow -= dt;
    if (o.ph === 0) { bar(o.k); hint(o.t < 7 || o.k < .15 ? `ادعك الشامبو في ${f('شعره', 'شعرها')} بصباعك` : o.k > .75 ? 'كمان شوية' : ''); if (o.k >= 1) { o.ph = 1; o.k = 1; say('رغوة حلوة!'); buzz(15); o.t = 0; o.dn = 0; } }
    else if (o.ph === 1) {
      const pour = o.dn && !(o.stop > 0); o.pr += ((pour ? 1 : 0) - o.pr) * Math.min(1, dt * 3.4); if (o.stop > 0) o.stop -= dt; if (o.pr > .75) { o.pt += dt; o.k = Math.max(0, o.k - dt / 5); } else if (!o.dn) o.pt = 0;
      if (o.pt > 2.8) { o.pt = 0; o.stop = 1.1; o.wow = 1.3; say(f('خد نفسه', 'خليها تاخد نفسها')); sfx('babyCoo', { at: m.pos }); }
      bar(1 - o.k); hint(o.dn ? (o.stop > 0 ? 'سيب شوية وصب تاني' : '') : o.k > .98 ? `دوس وفضّل دايس تصب المية، ${f('هو مغمّض', 'هي مغمّضة')}` : 'كمّل صب لحد ما الرغوة تروح'); if (o.k <= .01) { o.k = 0; o.ph = 2; o.t = 0; o.dn = 0; o.pr = 0; say('نضيف' + f('', 'ة') + '!'); sfx('giggle', { at: m.pos }); }
    } else { o.pr = 0; bar(o.sn / 3); hint(o.end ? '' : 'المس المية وطرطشوا سوا'); if (o.sn >= 3 && !o.end) o.end = 2.2; if (o.end && (o.end -= dt) <= 0) { o.end = 0; return finish(true); } if (o.t > 25) return finish(true); }
  }
  function finish(done) {
    if (!S) return; const ok = done || S.ph === 2; S = null; ui && ui.remove(); ui = null; document.body.classList.remove('cutting'); ctx.setBusy(false); const m = me(); faceOff(m); if (m.mode === 'kneel') ctx.goIdle(); ctx.publish({ kb: null, face: null }); loopOff('kb_pour', .2); net.update('baby', { tub: null, holder: net.uid }); if (bt && !bt.dr) net.set('bath/tub', { ...bt, dr: now(), by: net.uid }); sfx('splash', { at: m.pos, vol: .5 }); if (ok) B.done();
  }
  function open() {
    ckCss(); ui = document.createElement('div'); ui.className = 'ck'; ui.innerHTML = '<div class="ck-top"><b></b><span class="ck-bar"><i></i></span><button class="ck-x" aria-label="اقفل">✕</button></div><div class="ck-say"></div><div class="ck-hint"></div>'; ui.querySelector('b').textContent = `حمّام ${B.name()}`; document.body.appendChild(ui); document.body.classList.add('cutting'); let id = null;
    ui.onpointerdown = e => { if (!S || id !== null || e.target.closest('button')) return; e.preventDefault(); try { ui.setPointerCapture(e.pointerId); } catch { } id = e.pointerId; S.dn = 1; S.lx = e.clientX; S.ly = e.clientY; if (S.ph === 2 && !S.end && S.spl < .35) { S.sn++; S.spl = 1; sfx('splash', { at: me().pos }); sfx('giggle', { at: me().pos, vol: .7 }); buzz(12); sent = 9; } };
    ui.onpointermove = e => { if (!S || e.pointerId !== id || S.ph !== 0) return; const R = Math.min(innerWidth, innerHeight) * .16, dx = (e.clientX - S.lx) / R, dy = (e.clientY - S.ly) / R, d = Math.hypot(dx, dy); S.lx = e.clientX; S.ly = e.clientY; S.x = clamp(S.x + dx * .8, -1, 1); S.y = clamp(S.y - dy * .8, -1, 1); S.k = Math.min(1, S.k + Math.min(d, .6) * .030); S.w += d; if (S.w > 1.6) { S.w = 0; sfx('squash', { vol: .22, at: me().pos }); } };
    ui.onpointerup = ui.onpointercancel = e => { if (e.pointerId !== id) return; id = null; if (S) S.dn = 0; }; ui.querySelector('.ck-x').onclick = () => { sfx('click'); finish(false); };
  }
  const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch { } }, q = s => ui && ui.querySelector(s), hint = t => { const e = q('.ck-hint'); if (e && e._v !== t) { e._v = t; e.textContent = t; } }, bar = v => { const e = q('.ck-bar i'), n = Math.round(v * 100); if (e && e._v !== n) { e._v = n; e.style.transform = `scaleX(${n / 100})`; } };
  function say(t) { const e = q('.ck-say'); if (!e) return; e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  function update(dt) {
    if (S) { const m = me(); if (m.mode !== 'kneel' || (m.path && m.path.length) || ctx.place() !== 'home' || (S.t > 2 && !on())) return finish(false); tick(dt); if (!S) return; if ((sent += dt) > .35) { sent = 0; const e = enc(); if (e !== S.e) { S.e = e; ctx.publish({ kb: e }); } } return; }
    // اللي كان بيحمّيها قفل: أول واحد في البيت بيطلّعها
    const b = B.b(); if (b.tub && (b.tub.by === net.uid ? now() - b.tub.t > 4000 : now() - b.tub.t > 6000 && !ctx.onlineUids().includes(b.tub.by)) && net.uid === [net.uid, ...ctx.onlineUids()].sort()[0]) net.update('baby', { tub: null });
  }
  // الكاميرا عند آخر البانيو: وشها قدامك وإنت راكع جنبها
  const _cp = V(), _ct = V(), _m = new THREE.Matrix4();
  let lit = false;
  function camera(main, dt) {
    const li = ctx.light; if (li && (lit || S)) { const w = S && !(ctx.dark && ctx.dark()) ? camW : 0; lit = w > .01 || !!S; li.intensity = w * 1.3; if (S) { li.distance = 3; li.position.copy(_cp).lerp(_ct, .3); li.position.y += .45; } }
    camW = clamp(camW + (S ? dt / .9 : -dt / .7), 0, 1); if (camW <= 0) { ck = 0; return null; } const c = B.char(); if (!c) return null; cam ||= new THREE.PerspectiveCamera(44, 1, .05, 220); const a = main.aspect, land = a > 1;
    if (S) { const H = c.headPos(V()), T = H.clone().lerp(loc(KX, AZ).setY(H.y + .26), land ? .38 : .36), P = loc(KX + (land ? .86 : .98), KZ - (land ? .20 : .16)).setY(H.y + (land ? .34 : .42)); const k = ck ? 1 - Math.exp(-dt * 3) : 1; _ct.lerp(T, k); _cp.lerp(P, k); ck = 1; }
    const w = S1(camW); cam.aspect = a; cam.fov = mix(main.fov, land ? 45 : 60, w); cam.position.copy(main.position).lerp(_cp, w); cam.updateProjectionMatrix(); _m.lookAt(cam.position, V(0, 0, -main.position.distanceTo(_ct)).applyQuaternion(main.quaternion).add(main.position).lerp(_ct, Math.min(1, w * 2)), UP); cam.quaternion.setFromRotationMatrix(_m); cam.updateMatrixWorld(true); cam.inside = w > .6; me().root.userData.hideTag = true; return cam;
  }
  return { start, on, kid, off, post, update, camera, finish, get busy() { return !!S; }, _t: { get S() { return S; } } };
}
