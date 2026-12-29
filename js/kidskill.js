// ⚽🖍️ إيلين بتلعب وبتتعلم بجد (نسخة 226): الكورة بتروح وتيجي بينكم على الأرض، وترسموا سوا بالألوان على ورقة وبتتعلق على التلاجة.
//   baby/sk = { k: 'ball'|'draw', by, t, x, z, yaw, D }   والأب أو الأم بيبعتوا kb = 's|رمية|وقتها|ناحية'
//   kidart/now = خطوط الرسمة وهي بتترسم، kidart/w/{0..2} = آخر 3 رسومات على التلاجة { s, t, n }
import * as THREE from 'three';
import { ckCss } from './ckcss.js?v=244';
import { sfx } from './audio.js?v=244';
import { TOYS } from './kidplay.js?v=244';
import { UP, S as S1, clamp, fwd, left, at, spine, head, arm, faceSet, faceOff } from './duorig.js?v=244';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, R = .075, PASS = 6, PW = .32, PH = .225;
const COL = ['#e5402f', '#f2a01f', '#3aa655', '#2f7fd6', '#8b4fc0', '#5a3a24'], AREA = 1e7;
const CSS = `.ks-b{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 14px);display:flex;gap:9px;justify-content:center;align-items:center;flex-wrap:wrap;padding:0 12px}.ks-b i{width:38px;height:38px;border-radius:50%;border:3px solid rgba(255,255,255,.35);box-sizing:border-box}.ks-b i.on{border-color:#fff;transform:scale(1.16)}.ks-b button{border:0;border-radius:22px;min-height:44px;padding:0 20px;font:800 15px Cairo,system-ui,sans-serif;background:#fff;color:#2b2320}.ks-d .ck-hint{bottom:calc(env(safe-area-inset-bottom) + 72px)}`;

export function initKidSkill(ctx, B) {
  const { net, world, scene, grid } = ctx, me = () => ctx.me(), g = (m, f) => (B.g() === 'f' ? f : m), now = () => net.now(), floor = (x, z) => B.life.floor(x, z), sk = () => B.b().sk || null;
  let S = null, ui = null, cam = null, camW = 0, ck = 0, X = null, K = null, lit = false, sent = '', wall = {}, nowS = '';
  net.on('kidart/w', v => { wall = v || {}; hung = ''; }); net.on('kidart/now', v => { nowS = v || ''; });
  const dirs = s => ({ f: V(Math.sin(s.yaw), 0, Math.cos(s.yaw)), l: V(Math.cos(s.yaw), 0, -Math.sin(s.yaw)) }), par = s => { const d = dirs(s); return s.k === 'ball' ? V(s.x, 0, s.z).addScaledVector(d.f, s.D) : V(s.x, 0, s.z).addScaledVector(d.l, .60).addScaledVector(d.f, .06); };
  const paperC = s => { const d = dirs(s); return V(s.x, 0, s.z).addScaledVector(d.f, B.char().h * .43 + .165).setY(floor(s.x, s.z) + .006); };

  /* ---------- الرسمة ---------- */
  function artCanvas(w = 512) { const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.round(w * PH / PW); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { cv, t, n: 0 }; }
  const parse = s => String(s || '').split(';').filter(Boolean).map(q => ({ c: +q[0] || 0, p: (q.slice(1).match(/../g) || []).map(z => parseInt(z, 36) / 1295) })), enc = L => L.map(q => q.c + q.p.map(v => Math.round(clamp(v, 0, 1) * 1295).toString(36).padStart(2, '0')).join('')).join(';');
  function paint(A, L) {
    const x = A.cv.getContext('2d'), W = A.cv.width, H = A.cv.height; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round';
    for (const q of L) { x.strokeStyle = COL[q.c] || COL[0]; for (const [o, w, a] of [[0, .021, .82], [.0022, .010, .5], [-.0025, .007, .5]]) { x.globalAlpha = a; x.lineWidth = W * w; x.beginPath(); for (let i = 0; i < q.p.length; i += 2) { const px = (q.p[i] + o) * W, py = (q.p[i + 1] + o) * H; i ? x.lineTo(px, py) : x.moveTo(px, py); } if (q.p.length < 3) x.lineTo(q.p[0] * W + 1, q.p[1] * H); x.stroke(); } } x.globalAlpha = 1; A.t.needsUpdate = true;
  }
  const fit = L => { let n = L.length; while (n > 1 && enc(L.slice(0, n)).length > 9000) n--; return enc(L.slice(0, n)); };
  const crayon = c => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .55 }), G = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(.0062, .0062, .062, 10).translate(0, .043, 0), m), b = new THREE.Mesh(new THREE.ConeGeometry(.0062, .012, 10).rotateX(Math.PI).translate(0, .006, 0), m); a.castShadow = true; G.add(a, b); return G; };
  function build() {
    if (X) return X; X = { G: new THREE.Group() }; X.ball = TOYS.ball()[0]; X.art = artCanvas(); X.paper = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: X.art.t, roughness: .95 })); X.paper.receiveShadow = true; X.cr = COL.map(crayon); X.G.add(X.ball, X.paper, ...X.cr); X.G.traverse(o => { o.userData.noBatch = 1; }); X.G.visible = false; X.sig = null; scene.add(X.G); return X;
  }
  // على باب التلاجة
  let hung = '', hang = [], hT = 0;
  function fridge(dt) {
    if ((hT -= dt) > 0) return; hT = 2; const it = world.items.fridge, p = it && it.obj && it.obj.userData.doors && it.obj.userData.doors[0].p, L = [0, 1, 2].map(i => wall[i]).filter(Boolean).sort((a, b) => b.t - a.t), sig = (it && it.obj ? it.obj.id : 0) + '|' + L.map(a => a.t).join(); if (sig === hung) return; hung = sig; hang.forEach(m => { m.parent && m.parent.remove(m); m.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map && o.material.map.dispose(); } }); }); hang = []; if (!p) return;
    L.forEach((a, i) => { const G = new THREE.Group(), A = artCanvas(256); paint(A, parse(a.s)); const m = new THREE.Mesh(new THREE.PlaneGeometry(.25, .25 * PH / PW), new THREE.MeshStandardMaterial({ map: A.t, roughness: .95 })); const x = A.cv.getContext('2d'), R1 = 13; x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.arc(130, 20, R1 + 1, 0, 7); x.fill(); x.fillStyle = COL[(i * 2 + 1) % 6]; x.beginPath(); x.arc(128, 17, R1, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(124, 13, 4, 0, 7); x.fill(); A.t.needsUpdate = true; G.add(m); G.position.set([.34, .42, .30][i], [.98, .74, .50][i], .0535); G.rotation.z = [.05, -.07, .04][i]; G.traverse(o => { o.userData.noBatch = 1; o.userData.item = 'fridge'; if (o.isMesh) world.pickables.push(o); }); p.add(G); hang.push(G); });
    world.pickables = world.pickables.filter(o => { let q = o; while (q.parent) q = q.parent; return q !== o || !o.isMesh || o.parent; });
  }

  /* ---------- رمية الكورة: كلها محسوبة من وقتها، فالموبايلين بيشوفوا نفس الحاجة ---------- */
  function shot() { if (S) return S; const s = sk(), p = ctx.partner(); if (!s || !p || p.uid !== s.by || !String(p.data && p.data.kb || '').startsWith('s|')) return null; const a = p.data.kb.split('|'); return { n: +a[1], T0: +a[2], aim: +a[3], pen: a[4] ? [+a[4], +a[5], +a[6]] : null }; }
  const slow = n => n % 4 === 2;   // مرة كل شوية بتوقّفها الأول وبعدين تشوطها
  function flight(o, s) {
    const d = dirs(s), D = s.D, T = o.T0 ? ((now() % AREA) - o.T0 + AREA) % AREA / 1000 : 99, w = slow(o.n) ? .9 : 0, tk = 1.45 + w, end = tk + 1.15, a = o.aim * .32, z0 = D - .50, z1 = .17; let z = z0, x = 0;
    if (T < 1.25) { const k = 1 - Math.pow(1 - clamp(T / 1.25, 0, 1), 1.7); z = mix(z0, z1, k); x = a * k; } else if (T < tk) { z = z1; x = a; } else if (T < end) { const k = 1 - Math.pow(1 - clamp((T - tk) / 1.15, 0, 1), 1.6); z = mix(z1, z0, k); x = a * (1 - k); }
    return { T, tk, end, x, z, rest: T >= end, p: V(s.x, 0, s.z).addScaledVector(d.f, z).addScaledVector(d.l, x).setY(floor(s.x, s.z) + R), side: a };
  }

  /* ---------- هي ---------- */
  const on = () => !!sk();
  function kid(c, dt) {
    const s = sk(), L = B.life.L; if (!K || K.t !== s.t) K = { t: s.t, x: L.x, z: L.z, p: null, ok: 0, w: 0, sx: 0 }; const d = dirs(s), h = c.h; c.pinned = false; c._sk = s.k; c.legO = null;
    if (!K.ok) {   // ماشية لمكانها
      if (!K.p) K.p = (grid.find(K.x, K.z, s.x, s.z) || [[s.x, s.z]]).slice(1).concat([[s.x, s.z]]); const [tx, tz] = K.p[0], dx = tx - K.x, dz = tz - K.z, q = Math.hypot(dx, dz), v = h * .85 * dt; c.mode = 'idle'; if (q <= v) { K.x = tx; K.z = tz; K.p.shift(); if (!K.p.length) K.ok = 1; } else { K.x += dx / q * v; K.z += dz / q * v; c.targetYaw = Math.atan2(dx, dz); }
      if ((K.w += dt) > 14) { K.x = s.x; K.z = s.z; K.ok = 1; }
    } else {
      c.targetYaw = s.yaw; K.w += dt;
      if (s.k === 'ball') {
        const o = shot(), b = o && flight(o, s), t = b ? b.T : 99; c.mode = 'idle'; const want = b && t > .25 && t < b.tk + .3 ? b.side : 0; K.sx += (want - K.sx) * Math.min(1, dt * 4.5); K.x = s.x + d.l.x * (K.sx + .045); K.z = s.z + d.l.z * (K.sx + .045);
        if (b && !b.rest) { c.look = c._ls || (c._ls = V()); c.look.copy(b.p); const u = t - b.tk; if (u > -.35 && u < .45) { const back = S1((u + .35) / .27) * (1 - S1((u + .08) / .10)), out = S1((u + .08) / .12) * (1 - S1((u - .12) / .3)); c.legO = [null, V(.01, .05 * back * h + .10 * out * h, (-.20 * back + .26 * out) * h)]; } c.feel = t > b.tk ? 'laugh' : 'smile'; c.arms = u > .05 && u < 1.2 ? 'clap' : t > .3 && u < -.3 ? 'guard' : null; } else { c.feel = 'smile'; c.look = null; if (o && o.won) c.arms = 'clap'; }
      } else {   // نايمة على بطنها وبترسم
        c.mode = K.w < .9 ? 'sit' : 'lie'; c.flip = Math.PI; c.roll = Math.PI; c.rl = null; c.feel = 'smile'; const o = shot(), P = pen(o, s); if (K.w > 1.6) { const hp = P.clone().addScaledVector(d.f, -.040).addScaledVector(d.l, -.022); hp.y += .030; c.hold[1] = hp; } c.look = c._ls || (c._ls = V()); c.look.copy(P); if (o && o.won) c.look.copy(me().pos).setY(1);
      }
    }
    c.root.position.set(K.x, floor(K.x, K.z), K.z); L.x = K.x; L.z = K.z; L.yaw = c.yaw;
  }
  function off(c) { const k = c._sk; c._sk = null; c.legO = null; if (K) B.life.put(K.x, K.z, c.yaw); c.post = k === 'draw' ? 'sit' : 'stand'; c.flip = 0; c.roll = 0; c.rl = null; c.mode = k === 'draw' ? 'sit' : 'idle'; K = null; }
  const pen = (o, s) => { const d = dirs(s), C = paperC(s), t = now() / 1000, q = o && o.pen ? o.pen : [.62 + .05 * Math.sin(t * 1.1), .72 + .04 * Math.cos(t * 1.4), 0]; return C.addScaledVector(d.l, -(q[0] - .5) * PW).addScaledVector(d.f, (.5 - q[1]) * PH); };

  /* ---------- الكورة والورقة وجسم الأب أو الأم ---------- */
  function post(dt) {
    fridge(dt); const s = sk(), c = B.char(), act = s && c && c._sk && ctx.place() === 'home'; if (!act) { if (X) X.G.visible = false; if (post.w) { faceOff(post.w); post.w = null; } return; }
    build(); X.G.visible = true; const o = shot() || { n: 0, T0: 0, aim: 0 }, d = dirs(s), w = s.by === net.uid ? me() : ctx.charOf(s.by), ball = s.k === 'ball', fl = floor(s.x, s.z); X.ball.visible = ball; X.paper.visible = !ball; X.cr.forEach(q => (q.visible = !ball));
    const kn = w && w.model && w.root.visible && w.mode === 'kneel' && Math.hypot(w.pos.x - s.x, w.pos.z - s.z) < 3; if (kn) post.w = w; const Wk = kn ? S1(w._ksW = Math.min(1, (w._ksW || 0) + dt / .5)) : 0; if (w && !kn) w._ksW = 0;
    if (ball) {
      const b = flight(o, s); X.ball.position.copy(b.p); if (X.lp) { const mv = b.p.clone().sub(X.lp); mv.y = 0; const q = mv.length(); if (q > 1e-5 && q < .5) X.ball.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(V().crossVectors(UP, mv).normalize(), q / R)); } X.lp = b.p.clone();
      if (kn) { const F = fwd(w), l = left(w), hold = b.rest ? 1 : b.T < .28 ? 1 : b.T > b.end - .25 ? S1((b.T - b.end + .25) / .25) : 0; spine(w, .42 * Wk, 0, 0); w.root.updateMatrixWorld(true); head(w, (b.rest ? c.headPos(V()) : b.p.clone()).sub(at(w, 'Head')).normalize(), 0, Wk); faceSet(w, { smile: b.T > b.tk && !b.rest ? .95 : .6, sad: 0, lid: 0, mad: 0, jaw: b.T > b.tk && b.T < b.end ? .15 : 0 }); const st = V(s.x, 0, s.z).addScaledVector(d.f, s.D - .50).setY(fl + R), P = (hold > .5 && b.T < .28 ? b.p.clone() : st.clone()).addScaledVector(F, -.02); P.y += mix(.20, .072, hold); if (hold < 1) P.addScaledVector(F, -.10 * (1 - hold)); arm(w, 'R', P, F.clone().addScaledVector(l, .15).addScaledVector(UP, -.35), V(0, -1, 0).addScaledVector(F, .1), l.clone().multiplyScalar(-.7).addScaledVector(F, -.3).addScaledVector(UP, .2), .22, Wk); }
      return;
    }
    const L = S ? S.L : parse(nowS), sg = S ? 'm' + S.v : nowS; if (sg !== X.sig) { X.sig = sg; paint(X.art, L); }
    const C = paperC(s); X.paper.position.copy(C); X.paper.rotation.y = s.yaw + Math.PI; const P = pen(o, s), hand = c.handPos(1, V()), cc = o.pen ? o.pen[2] : 0;
    X.cr.forEach((q, i) => { if (i === cc) { q.position.copy(P); q.position.y += .001; const up = hand.clone().addScaledVector(d.f, .022).setY(hand.y + .034).sub(P); if (up.lengthSq() < 1e-6 || up.y < .01) up.set(0, 1, 0); q.quaternion.setFromUnitVectors(UP, up.normalize()); } else { q.position.copy(C).addScaledVector(d.l, -(PW / 2 + .045 + (i % 2) * .022)).addScaledVector(d.f, .085 - i * .032); q.position.y = fl + .0065; q.quaternion.setFromUnitVectors(UP, V().copy(d.l).multiplyScalar(-1).addScaledVector(d.f, .25 * Math.sin(i * 2.3)).normalize()); } });
    if (kn) { spine(w, .16 * Wk, 0, 0); w.root.updateMatrixWorld(true); head(w, (Math.sin(now() / 2600) > .45 ? c.headPos(V()) : C.clone()).sub(at(w, 'Head')).normalize(), 0, Wk); faceSet(w, { smile: .7, sad: 0, lid: 0, mad: 0, jaw: 0 }); }
  }

  /* ---------- الدور بتاعك ---------- */
  // مكان فاضي قريب منها يكفّيكم
  function spot(k) {
    const L = B.life.L, W = k === 'ball' ? 1.0 : 1.5, DD = k === 'ball' ? [1.75, 1.5] : [0]; let best = null;
    for (const D of DD) { for (let r = 0; r < 3.4; r += .45) for (let i = 0; i < (r ? 10 : 1); i++) { const x = L.x + Math.cos(i * .628) * r, z = L.z + Math.sin(i * .628) * r; for (let a = 0; a < 8; a++) { const y = a * Math.PI / 4, f = [Math.sin(y), Math.cos(y)], len = k === 'ball' ? D + .9 : 1.7, m = k === 'ball' ? D / 2 : .1; if (ctx.inside(x, z) !== ctx.inside(x + f[0] * (D || .7), z + f[1] * (D || .7)) || !grid.rectFree(x + f[0] * m, z + f[1] * m, W, len, y, 0) || !grid.find(L.x, L.z, x, z)) continue; const w = me().pos, cr = ctx.allChars().some(o => o !== me() && o.root.visible && [0, .5, 1].some(q => Math.hypot(o.pos.x - x - f[0] * (D || .5) * q, o.pos.z - z - f[1] * (D || .5) * q) < .65)) ? 4 : 0, cost = cr + r + (k === 'ball' ? Math.hypot(x + f[0] * D - w.x, z + f[1] * D - w.z) * .4 : 0) - (f[1] < -.5 ? .15 : 0); if (!best || cost < best.c) best = { x: +x.toFixed(2), z: +z.toFixed(2), yaw: +y.toFixed(3), D, c: cost }; } } if (best) break; }
    return best;
  }
  // الكلب أو القطة لو قاعدين في نص اللعب بيقوموا يقعدوا على جنب
  function pets(s) {
    const d = dirs(s), n = s.k === 'ball' ? s.D : .9, near = (x, z) => { const q = clamp((x - s.x) * d.f.x + (z - s.z) * d.f.z, -.3, n + .5); return Math.hypot(x - s.x - d.f.x * q, z - s.z - d.f.z * q); };
    for (const p of ctx.pets ? ctx.pets() : []) { if (near(p.p.x, p.p.z) > 1.05) continue; let b = null; for (let i = 0; i < 16; i++) for (const r of [2.1, 2.7, 3.3]) { const x = s.x + Math.cos(i * .393) * r, z = s.z + Math.sin(i * .393) * r, q = near(x, z); if (q < 1.35 || !grid.rectFree(x, z, .6, .6, 0, 0) || ctx.inside(x, z) !== ctx.inside(s.x, s.z) || !grid.find(p.p.x, p.p.z, x, z)) continue; const c = Math.hypot(x - p.p.x, z - p.p.z) + (((x - s.x) * d.l.x + (z - s.z) * d.l.z) > 0 ? 1.2 : 0); if (!b || c < b.c) b = { x, z, c }; } if (b) p.away(+b.x.toFixed(2), +b.z.toFixed(2)); }
  }
  function start(k, teach) {
    if (S || sk()) return; if (me().carry || B.b().holder === net.uid) B.life.put(me().pos.x + Math.sin(me().yaw) * .5, me().pos.z + Math.cos(me().yaw) * .5, me().yaw); const q = spot(k); if (!q) return ctx.toast('المكان هنا زحمة، روحوا في حتة أوسع شوية', 2600); const s = { k, by: net.uid, t: now(), x: q.x, z: q.z, yaw: q.yaw, D: q.D }; if (k === 'draw') net.set('kidart/now', ''); net.update('baby', { holder: null, bed: null, seat: null, sk: s }); pets(s); const a = par(s);
    ctx.walkTo(a.x, a.z, async () => { const m = me(), T = now(); m.face(s.x, s.z); while (!(K && K.t === s.t && K.ok) && now() - T < 14000) { if (m.mode === 'walk' || (m.path && m.path.length)) return net.update('baby', { sk: null }); await new Promise(r => setTimeout(r, 120)); } if (!sk() || sk().t !== s.t || Math.hypot(m.pos.x - a.x, m.pos.z - a.z) > .6) return net.update('baby', { sk: null }); begin(s, a, teach); });
  }
  function begin(s, a, teach) {
    const m = me(), T = s.k === 'ball' ? V(s.x, 0, s.z) : paperC(s); m.place(a.x, a.z, Math.atan2(T.x - a.x, T.z - a.z)); m.path = []; m.act('kneel'); m.tag.emo.textContent = ''; S = { k: s.k, s, teach, n: 0, T0: 0, aim: 0, L: [], v: 0, pen: null, c: 0, t: 0, end: 0, won: 0, q: 0 }; ctx.publish({ act: 'kneel', obj: null, face: [+T.x.toFixed(2), +T.z.toFixed(2)], kb: code() }); open(); ctx.setBusy(true);
  }
  const code = () => `s|${S.n}|${Math.round(S.T0)}|${S.aim.toFixed(2)}` + (S.pen ? `|${S.pen[0].toFixed(2)}|${S.pen[1].toFixed(2)}|${S.pen[2]}` : '');
  function finish(ok) {
    if (!S) return; const o = S; S = null; ui && ui.remove(); ui = null; document.body.classList.remove('cutting'); ctx.setBusy(false); const m = me(); faceOff(m); if (m.mode === 'kneel') ctx.goIdle(); ctx.publish({ kb: null, face: null }); net.update('baby', { sk: null }); sent = '';
    if (o.k === 'draw') { if (o.L.length) { let i = 0, t = Infinity; for (let k = 0; k < 3; k++) { const a = wall[k]; if (!a) { i = k; break; } if (a.t < t) { t = a.t; i = k; } } net.set('kidart/w/' + i, { s: fit(o.L), t: now(), n: ctx.myName() }); ok = true; } else ok = false; net.set('kidart/now', null); }
    if (ok) B.done(o.k, o.teach);
  }
  function open() {
    ckCss(); if (!document.getElementById('ksCss')) { const e = document.createElement('style'); e.id = 'ksCss'; e.textContent = CSS; document.head.appendChild(e); }
    const dr = S.k === 'draw'; ui = document.createElement('div'); ui.className = 'ck' + (dr ? ' ks-d' : ''); ui.innerHTML = `<div class="ck-top"><b></b><span class="ck-bar"${dr ? ' style="visibility:hidden"' : ''}><i></i></span><button class="ck-x" aria-label="اقفل">✕</button></div><div class="ck-say"></div><div class="ck-hint"></div>${dr ? `<div class="ks-b">${COL.map((c, i) => `<i data-c="${i}" class="${i ? '' : 'on'}" style="background:${c}"></i>`).join('')}<button data-ok>خلصنا</button></div>` : ''}`; ui.querySelector('b').textContent = dr ? `${B.name()} بترسم`.replace('بترسم', g('بيرسم', 'بترسم')) : `كورة مع ${B.name()}`; document.body.appendChild(ui); document.body.classList.add('cutting'); let id = null, x0 = 0;
    ui.onpointerdown = e => {
      if (!S || S.end || id !== null || e.target.closest('button')) return; const c = e.target.closest('[data-c]'); if (c) { S.c = +c.dataset.c; if (S.pen) S.pen[2] = S.c; else S.pen = [.6, .7, S.c]; ui.querySelectorAll('[data-c]').forEach(q => q.classList.toggle('on', q === c)); sfx('click', { vol: .4 }); return; }
      e.preventDefault(); try { ui.setPointerCapture(e.pointerId); } catch { } id = e.pointerId; x0 = e.clientX; if (dr) { const u = uv(e); if (u && S.L.length < 90) { S.L.push({ c: S.c, p: [...u] }); S.pen = [...u, S.c]; S.v++; S.dr = 1; } }
    };
    ui.onpointermove = e => { if (!S || e.pointerId !== id || !S.dr) return; const u = uv(e), q = S.L[S.L.length - 1]; if (!u) return; S.pen = [...u, S.c]; const n = q.p.length; if (Math.hypot(u[0] - q.p[n - 2], (u[1] - q.p[n - 1]) * .7) > .012 && n < 400) { q.p.push(...u); S.v++; if ((S.q += 1) % 14 === 0) sfx('squash', { vol: .10, at: me().pos }); } };
    ui.onpointerup = ui.onpointercancel = e => { if (e.pointerId !== id) return; id = null; if (!S) return; if (dr) { if (S.dr) net.set('kidart/now', fit(S.L)); S.dr = 0; return; } roll(clamp((e.clientX - x0) / (Math.min(innerWidth, innerHeight) * .28), -1, 1)); };
    ui.querySelector('.ck-x').onclick = () => { sfx('click'); finish(false); }; const ok = ui.querySelector('[data-ok]'); if (ok) ok.onclick = () => { sfx('pop'); if (!S.L.length) return say('ارسموا أي حاجة الأول'); if (S.end) return; S.end = 1.6; S.won = 1; say(g('الله يا فنان!', 'الله يا فنانة!')); sfx('giggle', { at: me().pos }); };
  }
  // ناحية صباعك: على شاشتك يمين يعني يمينك إنت، وهي وشها ليك
  function roll(a) { const f = flight(S, S.s); if (!f.rest) return; S.n++; S.T0 = now() % AREA; S.aim = a; S.hit = S.back = 0; sfx('squash', { vol: .3, at: me().pos }); buzz(10); }
  const ray = new THREE.Raycaster(), pl = new THREE.Plane(UP, 0);
  function uv(e) { if (!cam) return null; const C = paperC(S.s), d = dirs(S.s), p = V(); ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); pl.constant = -C.y; if (!ray.ray.intersectPlane(pl, p)) return null; p.sub(C); const u = .5 - p.dot(d.l) / PW, v = .5 - p.dot(d.f) / PH; return u < -.08 || u > 1.08 || v < -.1 || v > 1.1 ? null : [clamp(u, .015, .985), clamp(v, .02, .98)]; }
  const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch { } }, q = s => ui && ui.querySelector(s), hint = t => { const e = q('.ck-hint'); if (e && e._v !== t) { e._v = t; e.textContent = t; } }, bar = v => { const e = q('.ck-bar i'), n = Math.round(v * 100); if (e && e._v !== n) { e._v = n; e.style.transform = `scaleX(${n / 100})`; } };
  function say(t) { const e = q('.ck-say'); if (!e) return; e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  function tick(dt) {
    const o = S; o.t += dt; if (o.end && (o.end -= dt) <= 0) return finish(true);
    if (o.k === 'draw') return hint(o.end ? '' : !o.L.length ? `${g('امسك إيده', 'امسك إيدها')} وارسموا بصباعك على الورقة` : '');
    const f = flight(o, o.s); if (o.n && f.T > f.tk && !o.hit) { o.hit = 1; sfx('squash', { vol: .45, at: B.char().pos }); if (o.n % 3 === 1) sfx('giggle', { at: B.char().pos, vol: .7 }); if (o.n === 3) say(g('شوطة جامدة!', 'شوطة جامدة!')); }
    bar((o.n - (f.rest ? 0 : 1)) / PASS); hint(o.end || !f.rest ? '' : o.n ? '' : `دحرج الكورة ل${B.name()}: المس، أو زق صباعك يمين وشمال`); if (o.n >= PASS && f.rest && !o.end) { o.end = 1.7; o.won = 1; say('جووون!'); sfx('giggle', { at: B.char().pos }); }
  }
  function update(dt) {
    if (S) { const m = me(); if (m.mode !== 'kneel' || (m.path && m.path.length) || ctx.place() !== 'home' || (S.t > 2 && (!on() || B.b().holder))) return finish(false); tick(dt); if (!S) return; if ((S.sT = (S.sT || 0) + dt) > .12) { S.sT = 0; const e = code(); if (e !== sent) { sent = e; ctx.publish({ kb: e }); } } return; }
    const s = sk(); if (s && (s.by === net.uid ? now() - s.t > 32000 : now() - s.t > 8000 && !ctx.onlineUids().includes(s.by)) && net.uid === [net.uid, ...ctx.onlineUids()].sort()[0]) net.update('baby', { sk: null }); else if (s && s.by === net.uid && now() - s.t > 32000) net.update('baby', { sk: null });
  }
  const _cp = V(), _ct = V(), _m = new THREE.Matrix4();
  function camera(main, dt) {
    const li = ctx.light; if (li && (lit || S)) { const w = S && !(ctx.dark && ctx.dark()) ? camW : 0; lit = w > .01 || !!S; li.intensity = w * .9; if (S) { li.distance = 4; li.position.copy(_cp).lerp(_ct, .35); li.position.y += .5; } }
    camW = clamp(camW + (S ? dt / .9 : -dt / .7), 0, 1); if (camW <= 0) { ck = 0; return null; } const c = B.char(); if (!c) return null; cam ||= new THREE.PerspectiveCamera(44, 1, .05, 220); const a = main.aspect, land = a > 1;
    if (S) { const s = S.s, d = dirs(s), fl = floor(s.x, s.z), A = par(s); let T, P; if (s.k === 'ball') { T = V(s.x, 0, s.z).addScaledVector(d.l, land ? .05 : 0).addScaledVector(d.f, s.D * (land ? .46 : .33)).setY(fl + (land ? .60 : .40)); P = A.clone().addScaledVector(d.f, land ? .5 : .62).addScaledVector(d.l, land ? 1.0 : .95).setY(fl + (land ? 1.05 : 1.12)); } else { T = paperC(s).addScaledVector(d.f, land ? -.03 : -.03).addScaledVector(d.l, land ? 0 : -.01); P = T.clone().addScaledVector(d.f, -.05).setY(fl + (land ? .55 : .71)); } const k = ck ? 1 - Math.exp(-dt * 3.4) : 1; _ct.lerp(T, k); _cp.lerp(P, k); ck = 1; }
    const w = S1(camW); cam.aspect = a; cam.fov = mix(main.fov, land ? S && S.s.k === 'ball' ? 60 : 45 : 58, w); cam.position.copy(main.position).lerp(_cp, w); cam.updateProjectionMatrix(); _m.lookAt(cam.position, V(0, 0, -main.position.distanceTo(_ct)).applyQuaternion(main.quaternion).add(main.position).lerp(_ct, Math.min(1, w * 2)), UP); cam.quaternion.setFromRotationMatrix(_m); cam.updateMatrixWorld(true); cam.inside = w > .6; me().root.userData.hideTag = true; return cam;
  }
  return { start, on, kid, off, post, update, camera, finish, get busy() { return !!S; }, arts: () => Object.values(wall || {}).filter(Boolean).length, _t: { get S() { return S; }, roll, spot, flight } };
}
