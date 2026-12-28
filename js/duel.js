// ✊✋✌️ ألعابكم بإيديكم (نسخة 222، طلب محمد): XO بالقلم على ورقة فوق السفرة، وحجرة ورقة مقص وضربة الكف وإنتوا واقفين قصاد بعض.
// سجل واحد في game (زي versus.js القديم)، وكل موبايل بيعمل نفس الحركة على نفس الجسم. اللعب مع الكمبيوتر فاضل في versus.js.
import * as THREE from 'three';
import { sfx } from './audio.js?v=232';
import { ckCss } from './ckcss.js?v=232';
import { UP, clamp, S as S1, mix, angd, fwd, left, at, spine, head, look, arm, faceSet, faceOff } from './duorig.js?v=232';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ZA = V(0, 0, 1), _q = new THREE.Quaternion();
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const xoWin = b => { for (const L of LINES) if (b[L[0]] !== '.' && b[L[0]] === b[L[1]] && b[L[0]] === b[L[2]]) return { w: b[L[0]], L }; return b.includes('.') ? null : { w: 'draw' }; };
const beats = (a, b) => (a === 'r' && b === 's') || (a === 'p' && b === 'r') || (a === 's' && b === 'p');
const NM = { xo: 'XO', rps: 'حجرة ورقة مقص', fast: 'ضربة الكف' }, IC = { xo: '✏️', rps: '✊', fast: '🖐️' }, SH = { r: 'حجرة', p: 'ورقة', s: 'مقص' };
const PUMP = .56, HAND = { r: [1.1, 1.1, 1.1, 1.1, .9], p: [.02, .02, .02, .02, .05], s: [.02, .02, 1.12, 1.12, .95] };
const TX = -.45, TOP = .782;   // الورقة قدام الكرسيين اللي قصاد بعض

export function initDuel(ctx) {
  const { net, scene, world } = ctx, now = () => net.now(), uid = () => net.uid, me = () => ctx.me();
  let g = null, ui = null, bar = null, barSig = '', L = null, cam = null, camW = 0, gone = 0, sig = '';
  const other = () => (g.a === uid() ? g.b : g.a), mate = () => { const p = ctx.partner(); return p && p.data && (p.data.place || 'home') === 'home' ? p : null; };
  const charOf = u => (u === uid() ? me() : mate() && mate().uid === u ? mate().char : null), nm = u => (u === uid() ? 'إنت' : (g && (u === g.a ? g.an : g.bn)) || 'حبيبك');
  const Vf = (gd, m, f) => (gd === 'f' ? f : m), mg = () => mate()?.data?.g;
  const can = () => ctx.place() === 'home' && !!mate() && !ctx.solo();

  /* ================= الدعوة ================= */
  function start(type) {
    const p = mate(); if (!p) return false; sfx('pop'); const g0 = { id: Math.random().toString(36).slice(2, 9), m: 1, type, a: uid(), an: ctx.myName(), ag: ctx.myG(), b: p.uid, bn: p.data.name, status: 'invite', t: now() }; net.set('game', g0); return true;
  }
  function spot() {   // مكان فاضي للاتنين وللكاميرا
    const G = ctx.grid(), a = me().pos, b = charOf(other()).pos, cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, IN = ctx.inside(a.x, a.z); let best = null, bv = -1e9;
    for (let r = 0; r <= 3.4; r += .4) for (let i = 0, N = r ? Math.round(r * 7) : 1; i < N; i++) {
      const x = cx + Math.sin(i / N * 6.283) * r, z = cz + Math.cos(i / N * 6.283) * r; if (ctx.inside(x, z) !== IN || !G.freeAt(x, z)) continue;
      for (let k = 0; k < 4; k++) { const th = k * Math.PI / 4, ax = Math.sin(th), az = Math.cos(th); if (![-.75, -.5, .5, .75].every(d => G.freeAt(x + ax * d, z + az * d))) continue; for (const s of [1, -1]) { let n = 0; for (const d of [.5, .9, 1.3, 1.7]) { if (!G.freeAt(x + az * s * d, z - ax * s * d)) break; n++; } const v = n * .8 - r; if (v > bv && G.find(a.x, a.z, x, z)) { bv = v; best = { x: +x.toFixed(2), z: +z.toFixed(2), th: +th.toFixed(3), s }; } } }
    }
    return best || { x: cx, z: cz, th: 0, s: 1 };
  }
  const fresh = (t, first) => t === 'xo' ? { board: '.........', turn: first, res: null } : t === 'rps' ? { picks: null, go: null, res: null } : { atk: first, ev: null, hr: null, res: null };
  function accept() { const t = g.type; net.update('game', { ...fresh(t, g.a), sc: { [g.a]: 0, [g.b]: 0 }, rd: 0, win: null, ...(t === 'xo' ? {} : { at: spot() }), status: 'play', t: now() }); }
  const quit = () => net.set('game', null);
  function invite() {
    const inv = g && g.m && g.status === 'invite' && now() - g.t < 45e3 ? (g.b === uid() ? 'in' : g.a === uid() ? 'out' : '') : '', s = inv + (inv ? g.id : ''); if (s === barSig) return; barSig = s; if (!inv) { bar && (bar.style.display = 'none'); return; }
    if (!bar) { bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 214px);z-index:26;background:rgba(20,26,36,.92);color:#fff;border-radius:20px;padding:12px 14px;max-width:94vw;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35);font-family:Cairo,system-ui,sans-serif;direction:rtl'; document.body.appendChild(bar); bar.addEventListener('click', e => { const k = e.target.dataset.k; if (!k) return; sfx('click'); if (k === 'y') accept(); else quit(); }); }
    const B = (k, t, y) => `<button data-k="${k}" style="border:0;border-radius:14px;padding:11px 18px;font:800 16px Cairo;${y ? 'background:#f2c14e;color:#2b2320' : 'background:rgba(255,255,255,.16);color:#fff'}">${t}</button>`;
    bar.innerHTML = inv === 'in' ? `<b style="display:block;font-size:16px;margin-bottom:9px"></b><div style="display:flex;gap:8px;justify-content:center">${B('y', 'يلا', 1)}${B('n', 'مش دلوقتي')}</div>` : `<b style="display:block;font-size:16px;margin-bottom:9px"></b>${B('n', 'إلغاء')}`;
    bar.firstChild.textContent = inv === 'in' ? `${g.an} ${Vf(g.ag, 'عايز يلاعبك', 'عايزة تلاعبك')} ${NM[g.type]} ${IC[g.type]}` : `مستني ${g.bn}…`; bar.style.display = ''; if (innerHeight < 520) bar.style.bottom = '10px'; if (inv === 'in') sfx('msgIn');
  }

  /* ================= السجل ================= */
  net.on('game', v => {
    const o = g; g = v && v.m ? v : null; if (!g) { if (o && o.m && !v) { if (o.status === 'invite' && o.a === uid()) ctx.toast(`${o.bn}: مش دلوقتي`, 2200); else if (L && o.status !== 'done') ctx.toast('اللعبة اتقفلت', 1800); } return; }
    if (g.a !== uid() && g.b !== uid()) return; if (g.status === 'play' && now() - g.t > 40 * 60e3) return;
    if (g.status === 'play' || g.status === 'done') { if (!L) { if (now() - g.t < 20e3) enter(); } else changed(o); }
  });
  function enter() {
    const A = charOf(g.a), B = charOf(g.b); if (!A || !B) return; ctx.cancelTimed(); if (me().pose) ctx.goIdle();
    L = { id: g.id, type: g.type, t: 0, st: new Map(), pg: 0, q: [], cur: null, n: 0, tEnd: 0, w: 0 }; const mine = g.a === uid();
    if (g.type === 'xo') { paper(); ctx.sitAt('table', mine ? 0 : 2, 'sit'); } else { const s = g.at, k = mine ? -1 : 1, d = g.type === 'fast' ? .40 : .49, x = s.x + Math.sin(s.th) * d * k, z = s.z + Math.cos(s.th) * d * k; L.to = [x, z, s.x, s.z]; ctx.walkTo(x, z, () => { const m = me(); m.place(x, z, m.yaw); m.act('duel'); m.face(s.x, s.z); m.tag.emo.textContent = ''; ctx.publish({ act: 'duel', obj: null, face: [s.x, s.z] }); }); }
    open(); changed(null);
  }
  function leave(idle = 1) {
    if (!L) return; for (const c of L.st.keys()) { faceOff(c); c.noApart = false; } if (L.cd) L.cd[0].position.copy(L.cd[1]); if (L.paper) { scene.remove(L.paper); L.tex.dispose(); } for (const p of L.pens || []) scene.remove(p); L = null; ui && ui.remove(); ui = null; document.body.classList.remove('cutting'); sig = '';
    const m = me(); if (idle && (m.mode === 'duel' || (m.pose && ctx.state().obj === 'table'))) ctx.goIdle(); ctx.publish({ face: null });
  }
  function changed(o) {
    if (!L || !g) return;
    if (g.type === 'xo') { const b0 = o && o.rd === g.rd ? o.board || '.........' : '.........'; if (o && o.rd !== g.rd) grid(g.rd); for (let i = 0; i < 9; i++) if ((g.board || '')[i] !== '.' && b0[i] === '.') L.q.push({ i, s: g.board[i], rd: g.rd }); if (g.res && !(o && o.res) && g.res.L) L.q.push({ line: g.res.L, by: g.res.w, rd: g.rd }); }
    if (g.type === 'rps' && g.go && !(o && o.go === g.go)) L.said = -1;
    if (g.type === 'fast') { if (g.ev && !(o && o.ev && o.ev.n === g.ev.n)) L.ev = { ...g.ev, t: 0, by: g.atk, dodge: 0 }; if (g.hr && !(o && o.hr && o.hr.n === g.hr.n)) hitResult(); }
    if (g.win && !(o && o.win)) L.tEnd = 0;
  }

  /* ================= XO: الورقة والقلم ================= */
  const CELL = 46, GR = 156;   // بكسل على الورقة
  function paper() {
    const c = document.createElement('canvas'); c.width = 384; c.height = 540; const x = c.getContext('2d'); L.cv = x; page0(); L.tex = new THREE.CanvasTexture(c); L.tex.colorSpace = THREE.SRGBColorSpace; L.tex.anisotropy = 8;
    const it = world.items.table, m = new THREE.Mesh(new THREE.PlaneGeometry(.30, .42), new THREE.MeshStandardMaterial({ map: L.tex, roughness: .95 })); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, (it.ry || 0) + (g.a === uid() ? Math.PI : 0), 0); const [px, pz] = loc(TX, 0); m.position.set(px, TOP + .003, pz); m.receiveShadow = true; m.userData.noBatch = 1; scene.add(m); L.paper = m; m.updateMatrixWorld(true);
    L.pens = ['#1f5fc4', '#d23b3b'].map(col => { const p = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0042, .125, 10), new THREE.MeshStandardMaterial({ color: col, roughness: .35 })), t = new THREE.Mesh(new THREE.ConeGeometry(.0042, .016, 10), new THREE.MeshStandardMaterial({ color: '#e8d3a8' })); a.position.y = .078; t.position.y = .008; t.rotation.x = Math.PI; a.castShadow = true; p.add(a, t); p.traverse(o => (o.userData.noBatch = 1)); scene.add(p); return p; }); grid(g.rd || 0);
    const cd = world.items.candleT && world.items.candleT.obj; if (cd) { const d = Math.hypot(cd.position.x - px, cd.position.z - pz); if (d < .32) { L.cd = [cd, cd.position.clone()]; const [ax, az] = loc(TX - .30, .02); cd.position.set(ax, cd.position.y, az); } }
  }
  const loc = (x, z) => { const it = world.items.table, r = it.ry || 0; return [it.x + x * Math.cos(r) + z * Math.sin(r), it.z - x * Math.sin(r) + z * Math.cos(r)]; };
  function page0() { const x = L.cv; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 384, 540); x.strokeStyle = 'rgba(90,140,200,.22)'; x.lineWidth = 1; for (let y = 40; y < 540; y += 25) { x.beginPath(); x.moveTo(0, y); x.lineTo(384, y); x.stroke(); } x.strokeStyle = 'rgba(220,90,90,.35)'; x.beginPath(); x.moveTo(352, 0); x.lineTo(352, 540); x.stroke(); }
  // أول دور في نص الورقة كبير، وكل دور جديد ورقة جديدة من نفس الكراسة
  const org = () => [192 - GR * 1.05, 270 - GR * 1.05], wob = (i, k) => Math.sin(i * 7.3 + k * 3.1) * 3;
  function grid(rd) { const x = L.cv; page0(); const [ox, oy] = org(), s = GR * .7; x.strokeStyle = '#3a3f4a'; x.lineWidth = 5; x.lineCap = 'round'; for (const k of [1, 2]) { x.beginPath(); x.moveTo(ox + s * k + wob(rd, k), oy + 4); x.quadraticCurveTo(ox + s * k - wob(rd, k + 3), oy + s * 1.5, ox + s * k + wob(rd, k + 1), oy + s * 3 - 4); x.stroke(); x.beginPath(); x.moveTo(ox + 4, oy + s * k + wob(rd, k + 5)); x.quadraticCurveTo(ox + s * 1.5, oy + s * k - wob(rd, k + 2), ox + s * 3 - 4, oy + s * k + wob(rd, k + 7)); x.stroke(); } if (L.tex) L.tex.needsUpdate = true; }
  const cxy = i => { const [ox, oy] = org(), s = GR * .7; return [ox + s * (i % 3 + .5), oy + s * ((i / 3 | 0) + .5)]; };
  function path(j) {   // نقط الخط اللي القلم هيمشي عليها: up يعني القلم مرفوع
    const P = [], A = (x, y, up) => P.push([x, y, up]); if (j.line) { const [a, b] = [cxy(j.line[0]), cxy(j.line[2])], ex = (b[0] - a[0]) * .16, ey = (b[1] - a[1]) * .16; for (let k = 0; k <= 14; k++) A(mix(a[0] - ex, b[0] + ex, k / 14), mix(a[1] - ey, b[1] + ey, k / 14)); return P; }
    const [x, y] = cxy(j.i), r = 30; if (j.s === 'X') { for (let k = 0; k <= 8; k++) A(x - r + r * 2 * k / 8, y - r + r * 2 * k / 8 + wob(j.i, k) * .4); A(x + r, y + r, 1); A(x + r, y - r, 1); for (let k = 0; k <= 8; k++) A(x + r - r * 2 * k / 8, y - r + r * 2 * k / 8 + wob(j.i, k + 3) * .4); } else for (let k = 0; k <= 22; k++) { const a = -1.5 - k / 22 * 6.6; A(x + Math.cos(a) * r * (1 + wob(j.i, k) * .008), y + Math.sin(a) * r * 1.03); } return P;
  }
  const inkOf = j => ((j.line ? j.by : j.s) === 'X' ? '#1f5fc4' : '#d23b3b'), whoOf = j => ((j.line ? j.by : j.s) === 'X' ? g.a : g.b);
  const world2 = (x, y, h = 0) => L.paper.localToWorld(V((x / 384 - .5) * .30, (.5 - y / 540) * .42, h));
  function pen(dt) {
    if (!L.cur && L.q.length) { const j = L.q.shift(); if (j.rd === g.rd) L.cur = { ...j, P: path(j), t: 0, k: 0, who: whoOf(j) }; } const j = L.cur; if (!j) return; j.t += dt; const T0 = .42, T1 = j.line ? .55 : .85, u = clamp((j.t - T0) / T1, 0, 1), n = j.P.length - 1, f = u * n, k = Math.min(n, f | 0);
    if (j.t > T0) { const x = L.cv; x.strokeStyle = inkOf(j); x.lineWidth = j.line ? 6 : 8; x.lineCap = x.lineJoin = 'round'; for (let i = j.k; i < k; i++) if (!j.P[i + 1][2]) { x.beginPath(); x.moveTo(j.P[i][0], j.P[i][1]); x.lineTo(j.P[i + 1][0], j.P[i + 1][1]); x.stroke(); L.tex.needsUpdate = true; } if (!j.snd) { j.snd = 1; sfx('cloth', { vol: .22, at: L.paper.position }); } j.k = k; }
    const a = j.P[k], b = j.P[Math.min(n, k + 1)], w = f - k; j.tip = world2(mix(a[0], b[0], w), mix(a[1], b[1], w), (a[2] || b[2] ? .012 : 0) + .03 * (1 - S1(j.t / T0)) + .03 * S1((j.t - T0 - T1) / .25)); if (j.t > T0 + T1 + .3) { L.cur = null; }
  }

  /* ================= الجسم ================= */
  const of = (c, u) => { let s = L.st.get(c); if (!s) { L.st.set(c, s = { w: 0, u, x: V(), hx: 0, dy: 0 }); } return s; };
  function fingers(c, side, A, k = 1) {
    const R = c._grR; if (!R) return; ['1', '2', '3', '4'].forEach((n, i) => { for (const [j, m] of [['', 1], ['1', 1.18], ['2', .8]]) { const b = c.model.getObjectByName(`Bip01_${side}_Finger${n}${j}`), r = R[side + n + j]; if (b && r) b.quaternion.copy(r).multiply(_q.setFromAxisAngle(ZA, A[i] * m + (A[i] < .1 && j ? .03 : 0))); } });
    const t = (n, x, y) => { const b = c.model.getObjectByName(`Bip01_${side}_Finger${n}`), r = R[side + n]; if (b && r) { b.quaternion.copy(r).multiply(_q.setFromAxisAngle(ZA, x)); if (y) b.quaternion.multiply(_q.setFromAxisAngle(UP, y)); } }; t('0', A[4] * .15, (side === 'L' ? 1 : -1) * A[4] * .8); t('01', A[4] * .6, 0); t('02', A[4] * .8, 0);
  }
  function pose(c, u, o, dt) {
    const s = of(c, u), F = fwd(c), l = left(c), ready = g.type === 'xo' ? c.mode === 'sit' && !!c.pose && !c._ease : c.mode === 'duel'; s.w = clamp(s.w + (ready ? dt / .5 : -dt / .3), 0, 1); s.ready = ready; if (s.w <= 0) return; const W = S1(s.w); c.noApart = g.type !== 'xo' && ready;
    const won = g.win === u, lost = g.win && !won && g.win !== 'draw', ru = !g.win && g.res ? g.res.u || g.res.w : null, rw = ru === u, rl = ru && ru !== 'draw' && !rw;
    faceSet(c, { smile: won ? 1.3 : lost ? -.2 : rw ? 1.1 : .55, sad: lost ? .55 : rl ? .25 : 0, lid: 0, mad: 0, jaw: won ? .3 : 0 });
    if (g.type === 'xo') return posXO(c, u, o, s, F, l, W, won, lost, dt); if (g.type === 'rps') return posRPS(c, u, o, s, F, l, W, won, lost, dt); posHot(c, u, o, s, F, l, W, won, lost, dt);
  }
  function eyes(c, o, dir, k) { const lk = o ? look(c, o, -.02) : fwd(c); head(c, lk.lerp(dir, k).normalize(), 0, 1); }
  function posXO(c, u, o, s, F, l, W, won, lost, dt) {
    const j = L.cur && L.cur.who === u ? L.cur : null, turn = g.turn === u && !g.res, pi = u === g.a ? 0 : 1, P = L.paper.position; s.lean = (s.lean || 0) + ((j ? 1 : turn ? .6 : won || lost ? 0 : .35) - (s.lean || 0)) * Math.min(1, dt * 4); spine(c, .30 * s.lean * W, 0, 0); c.root.updateMatrixWorld(true);
    // الراس الأول: الكتف طالع من الرقبة، فلو لفّت بعد الدراعات الإيدين بتتزحزح
    const dn = P.clone().sub(at(c, 'Head')).normalize(); eyes(c, o, dn, j || turn ? 1 : won || lost ? .1 : .5 + .5 * Math.sin(c.t * .7));
    // القلم في الإيد اليمين: على الورقة وهو بيرسم، ومرفوع جنبها وهو بيفكر
    const rest = P.clone().addScaledVector(F, -.17).addScaledVector(l, -.17).add(V(0, .035 + (turn ? Math.abs(Math.sin(c.t * 3)) * .012 : 0), 0)), tip = j && j.tip ? rest.clone().lerp(j.tip, S1(j.t / .42) * (1 - S1((j.t - (j.line ? .97 : 1.27)) / .3))) : rest; if (!s.tip) s.tip = tip.clone(); s.tip.lerp(tip, Math.min(1, dt * 22));
    // القلم بين الإبهام والسبابة: بنحط الإيد، نشوف الصوابع فين، ونزقّها لحد ما القلم يعدّي من بينهم
    const d = V().copy(F).multiplyScalar(-.50).addScaledVector(l, -.42).addScaledVector(UP, .85).normalize(), G = s.tip.clone().addScaledVector(d, .034), fg = V().copy(F).addScaledVector(l, .55).addScaledVector(UP, -.42), pl = V().copy(l).multiplyScalar(.75).addScaledVector(UP, -.65), po = V().copy(l).multiplyScalar(-.8).addScaledVector(UP, -.6);
    s.of ||= V().copy(F).multiplyScalar(-.05).addScaledVector(UP, .05); const put = w => { arm(c, 'R', G.clone().add(s.of), fg, pl, po, .5, w); fingers(c, 'R', [.62, .80, 1.0, 1.05, .8]); c.root.updateMatrixWorld(true); const a = at(c, 'R_Finger12') || at(c, 'R_Finger11'), b = at(c, 'R_Finger02') || at(c, 'R_Finger01'); return a.lerp(b, .5).addScaledVector(fg.clone().normalize(), .012); };
    const e1 = put(1); s.of.add(G.clone().sub(e1).multiplyScalar(.8)); if (s.of.length() > .22) s.of.setLength(.22); const e2 = W < 1 ? e1 : put(1); const pn = L.pens[pi]; pn.visible = W > .4; pn.position.copy(s.tip); pn.quaternion.setFromUnitVectors(UP, e2.sub(s.tip).addScaledVector(d, .02).normalize());
    arm(c, 'L', P.clone().addScaledVector(F, -.13).addScaledVector(l, .19).add(V(0, .012, 0)), V().copy(F).multiplyScalar(.7).addScaledVector(l, -.7), V(0, -1, 0), V().copy(l).multiplyScalar(.9).addScaledVector(UP, -.5), .12, W);
  }
  // الوقت من أول العدّة: 3 نزلات وبعدين الشكل
  const rt = () => (g.go ? (now() - g.go) / 1000 : -1);
  function posRPS(c, u, o, s, F, l, W, won, lost, dt) {
    const t = rt(), p = g.picks || {}, pumping = t >= 0 && t < PUMP * 3, show = t >= PUMP * 3 - .08 && !!g.go; let y = 0; if (pumping) { const k = (t / PUMP) % 1; y = Math.sin(k * Math.PI) * .17; } else if (!show) y = Math.sin(c.t * 2.2 + (u === g.a ? 0 : 1)) * .008 + (p[u] ? .02 : 0);
    const e = show ? S1((t - PUMP * 3 + .08) / .12) : 0, fin = g.win ? S1((L.tEnd - .8) / .5) : 0; spine(c, (.07 + (pumping ? .05 * (y / .17) : 0)) * W, 0, (.10 + e * .10) * W * (1 - fin)); c.root.updateMatrixWorld(true); const ch = at(c, 'Spine2');
    const P = V(g.at.x, ch.y - .16 + y, g.at.z).addScaledVector(F, -.074).addScaledVector(l, -.02); eyes(c, o, P.clone().sub(at(c, 'Head')).normalize(), g.win ? (lost ? .8 : 0) : pumping || show ? .75 : p[u] ? .15 : .35); const hd = at(c, 'Head');
    if (won) P.lerp(ch.clone().addScaledVector(F, .22).addScaledVector(l, -.26).add(V(0, .50 + Math.abs(Math.sin(L.tEnd * 6)) * .07, 0)), fin); if (lost) P.lerp(hd.clone().addScaledVector(F, .11).addScaledVector(l, -.03).add(V(0, .06, 0)), fin);
    const pk = show ? p[u] || 'r' : 'r', A = HAND.r.map((v, i) => mix(v, HAND[pk][i], e * (1 - fin))), pf = mix(0, 1, pk === 'p' ? e : pk === 's' ? e * .55 : 0) * (1 - fin);
    // القبضة جنبها الكبير لفوق، والورقة بطنها لتحت، والمقص مايل
    const fg = V().copy(F).addScaledVector(UP, won ? 1.6 * fin : lost ? 1.2 * fin : .05).addScaledVector(l, lost ? .6 * fin : .12), pal = V().copy(l).multiplyScalar(1 - pf).addScaledVector(UP, -pf).addScaledVector(F, lost ? -1.4 * fin : 0);
    arm(c, 'R', P, fg, pal, V().copy(l).multiplyScalar(-.55).addScaledVector(UP, -1), .9, W); fingers(c, 'R', lost ? A.map(v => mix(v, .12, fin)) : A);
  }

  /* ================= ضربة الكف ================= */
  const SLAP = .34;   // من أول الحركة لحد اللمس
  function posHot(c, u, o, s, F, l, W, won, lost, dt) {
    const E = L.ev, atk = g.atk === u, t = E ? E.t : 9, C = V(g.at.x, 0, g.at.z), ch0 = at(c, 'Spine2').y, y0 = Math.min(ch0, o ? at(o, 'Spine2').y : ch0) - .20, fin = g.win ? S1((L.tEnd - .5) / .5) : 0; let sw = 0, up = 0, pull = 0, tw = 0;
    if (E && atk && E.by === u) { if (E.k === 'slap') { up = t < SLAP * .62 ? S1(t / (SLAP * .62)) : 1 - S1((t - SLAP * .62) / (SLAP * .38)); sw = S1(t / (SLAP * .5)) * (1 - S1((t - SLAP - .55) / .4)); } else tw = Math.sin(clamp(t / .3, 0, 1) * Math.PI); }
    if (E && !atk && E.dodge) pull = S1((t - E.dodge) / .11) * (1 - S1((t - Math.max(E.dodge, SLAP) - .6) / .4)); const hurt = E && !atk && E.hit ? Math.sin(clamp((t - SLAP) / .45, 0, 1) * Math.PI) : 0;
    spine(c, (.12 - .10 * pull + .05 * sw) * W, 0, 0); c.root.updateMatrixWorld(true);
    eyes(c, o, C.clone().setY(y0).sub(at(c, 'Head')).normalize(), g.win ? 0 : E && t < 1 ? .85 : .45 + .35 * Math.sin(c.t * 1.1));
    for (const sd of ['L', 'R']) {
      const q = sd === 'L' ? 1 : -1, B = C.clone().addScaledVector(l, q * .10); let P, fg = V().copy(F).addScaledVector(l, -q * .12), pal, gr;
      if (atk) { P = B.clone().addScaledVector(F, .012).add(V(0, y0 - .018 + tw * .02, 0)); P.addScaledVector(l, q * .13 * Math.sin(clamp(t / SLAP, 0, 1) * Math.PI) * (sw > 0 ? 1 : 0)).add(V(0, (sw ? .052 * S1(t / .2) * (1 - S1((t - SLAP - .55) / .4)) : 0) + up * .15, 0)); pal = V(0, 1 - 2 * sw, 0).addScaledVector(l, -q * Math.sin(sw * Math.PI) * 1.2); gr = .10; }
      else { P = B.clone().addScaledVector(F, .008).add(V(0, y0 + .024 - hurt * .045, 0)).addScaledVector(F, -.24 * pull).add(V(0, .10 * pull, 0)); pal = V(0, -1, 0); gr = .06 + .25 * pull; }
      if (fin) { const hd = at(c, 'Head'), T = won ? at(c, 'Spine2').addScaledVector(F, .22).addScaledVector(l, q * .28).add(V(0, .46 + Math.abs(Math.sin(L.tEnd * 6)) * .06, 0)) : at(c, 'Spine2').addScaledVector(F, .20).addScaledVector(l, q * .035).add(V(0, -.12, 0)); P.lerp(T, fin); if (won) { fg.lerp(V(0, 1, 0), fin); pal.lerp(V().copy(F), fin); gr = mix(gr, .9, fin); } else { fg.lerp(V().copy(l).multiplyScalar(-q).addScaledVector(F, .4), fin); pal.lerp(V().copy(F).multiplyScalar(-1), fin); } }
      arm(c, sd, P, fg, pal.normalize(), V().copy(l).multiplyScalar(q * .7).addScaledVector(UP, -1), gr, W);
    }
  }
  function hitResult() { const h = g.hr, E = L.ev; if (E && E.n === h.n) E.hit = h.k === 'hit'; if (h.k === 'hit') { sfx('clap', { at: { x: g.at.x, z: g.at.z } }); say('طاخ!'); buzz(g.atk !== uid() ? 40 : 12); } else if (h.k === 'miss') { sfx('pop'); say('فلت!'); } else say('اتخضّ!'.replace('اتخضّ', 'خضّة')); }

  /* ================= الشاشة ================= */
  const q = s => ui && ui.querySelector(s), buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch { } };
  function say(t) { const e = q('.ck-say'); if (!e) return; e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  const put = (e, t) => { if (e && e._v !== t) { e._v = t; e.textContent = t; } };
  function open() {
    ckCss(); ui = document.createElement('div'); ui.className = 'ck'; ui.innerHTML = `<div class="ck-top" style="justify-content:space-between"><b></b><b class="du-sc" style="direction:rtl"></b><button class="ck-x" aria-label="اقفل">✕</button></div><div class="ck-say"></div><div class="ck-hint"></div><div class="du-b" style="position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 20px);display:flex;gap:12px;justify-content:center"></div>`;
    document.body.appendChild(ui); document.body.classList.add('cutting'); put(q('b'), NM[g.type]); q('.ck-x').onclick = () => { sfx('click'); quit(); };
    q('.du-b').onclick = e => { const b = e.target.closest('[data-p]'); if (!b || !g) return; e.stopPropagation(); const k = b.dataset.p; sfx('click'); if (k === 'again') return again(); if (k === 'out') return quit(); if (g.type === 'rps' && !g.go && !(g.picks && g.picks[uid()])) net.set('game/picks/' + uid(), k); };
    let y0 = 0, t0 = 0, x0 = 0; ui.onpointerdown = e => { if (e.target.closest('button') || !g || !L) return; e.preventDefault(); x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); if (g.type === 'fast' && g.atk !== uid()) dodge(); };
    ui.onpointerup = e => { if (e.target.closest('button') || !g || !L || !t0) return; const dy = e.clientY - y0, mv = Math.hypot(e.clientX - x0, dy); t0 = 0; if (g.type === 'xo' && mv < 16) tapXO(e); if (g.type === 'fast' && g.atk === uid()) slap(mv > 40 ? 'feint' : 'slap'); };
  }
  const both = () => { const a = charOf(g.a), b = charOf(g.b), s = c => c && L.st.get(c); return !!(s(a) && s(b) && s(a).w > .95 && s(b).w > .95); };
  const ray = new THREE.Raycaster();
  function tapXO(e) {
    if (g.turn !== uid() || g.res || !both() || L.cur || L.q.length || !cam) return; ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / (ctx.viewH() || innerHeight) * 2 }, cam); const o = L.paper.worldToLocal(ray.ray.origin.clone()), d = L.paper.worldToLocal(ray.ray.origin.clone().add(ray.ray.direction)).sub(o), k = -o.z / d.z, px = ((o.x + d.x * k) / .30 + .5) * 384, py = (.5 - (o.y + d.y * k) / .42) * 540, [ox, oy] = org(), s = GR * .7, c = Math.floor((px - ox) / s), r = Math.floor((py - oy) / s);
    if (c < 0 || c > 2 || r < 0 || r > 2) return; const i = r * 3 + c; if (g.board[i] !== '.') return; const sy = uid() === g.a ? 'X' : 'O', nb = g.board.slice(0, i) + sy + g.board.slice(i + 1), w = xoWin(nb), pt = { board: nb, turn: other() }; sfx('click', { vol: .5 });
    if (w) { const u = w.w === 'draw' ? 'draw' : uid(); pt.res = { w: w.w === 'draw' ? 'draw' : sy, u, L: w.L || null, t: now() + 1500 }; pt.t = now(); if (u !== 'draw') pt['sc/' + u] = ((g.sc || {})[u] || 0) + 1; if (pt['sc/' + u] >= 2) { pt.win = u; pt.status = 'done'; ctx.onResult('xo', u, false); } else pt.nx = now() + 4200; } net.update('game', pt);
  }
  function slap(k) { if (!both() || g.win || (L.ev && L.ev.t < 1.5)) return; net.update('game', { ev: { n: (g.ev?.n || 0) + 1, k, t: now() } }); }
  function dodge() { if (!both() || g.win) return; const E = L.ev; if (E && E.t < SLAP && E.by !== uid()) { if (!E.dodge) { E.dodge = Math.max(.01, E.t); if (E.k === 'feint') judge('flinch'); } } }
  function judge(k) {   // اللي بيدافع هو اللي بيحسبها على موبايله، فالنت البطيء ميظلمش حد
    const E = L.ev; if (!E || E.done) return; E.done = 1; const hit = k !== 'miss', p = { hr: { n: E.n, k } }; if (hit) { const s = ((g.sc || {})[g.atk] || 0) + 1; p['sc/' + g.atk] = s; if (s >= 5) { p.win = g.atk; p.status = 'done'; } } else p.nxA = { t: now() + 900, u: uid() }; net.update('game', p); if (p.win) ctx.onResult('fast', p.win, false);
  }
  function again() { const l = g.win === g.a ? g.b : g.a; net.update('game', { ...fresh(g.type, l), sc: { [g.a]: 0, [g.b]: 0 }, rd: (g.rd || 0) + 1, win: null, nxA: null, ev: null, hr: null, status: 'play', t: now() }); }
  const BT = (k, t, big) => `<button data-p="${k}" style="border:0;font-family:Cairo;${big ? 'width:84px;height:84px;border-radius:50%;font-size:42px;background:rgba(255,255,255,.93);box-shadow:0 6px 20px rgba(0,0,0,.35)' : 'border-radius:16px;padding:12px 22px;font-weight:800;font-size:17px;background:' + (k === 'again' ? '#f2c14e;color:#2b2320' : 'rgba(16,20,28,.72);color:#fff')}">${t}</button>`;
  function screen() {
    if (!ui) return; const s = g.sc || {}, ot = other(), p = g.picks || {}, rdy = both(); put(q('.du-sc'), `إنت ${s[uid()] || 0} : ${s[ot] || 0} ${nm(ot)}`); let h = '', b = '';
    if (g.win) { if (L.tEnd > 1.4) { h = g.win === uid() ? 'إنت كسبت!' : `${nm(g.win)} ${Vf(mg(), 'كسب', 'كسبت')}، والخسران يعمل الشاي`; b = 'end'; } }
    else if (!rdy) h = L.t > 3 ? `مستني ${nm(ot)}…` : ''; else if (g.type === 'xo') h = g.res ? (g.res.w === 'draw' ? 'تعادل، ورقة جديدة' : g.res.u === uid() ? 'الدور ده ليك' : `الدور ده لـ${nm(ot)}`) : g.turn === uid() ? (g.board === '.........' ? `دورك، المس مكان العلامة (إنت ${uid() === g.a ? 'X' : 'O'})` : 'دورك') : `دور ${nm(ot)}`;
    else if (g.type === 'rps') { if (!g.go) { if (!p[uid()]) b = 'pick'; else h = `اخترت ${SH[p[uid()]]}، مستني ${nm(ot)}`; } else if (rt() > PUMP * 3 + .5) h = g.res ? (g.res.w === 'draw' ? 'زي بعض، تاني' : g.res.w === uid() ? 'الجولة ليك' : `الجولة لـ${nm(ot)}`) : ''; }
    else h = g.atk === uid() ? 'المس تضرب، واسحب تمويه' : 'المس بسرعة أول ما يضرب عشان تسحب إيدك'.replace('يضرب', Vf(mg(), 'يضرب', 'تضرب'));
    put(q('.ck-hint'), h); const e = q('.du-b'), k = b; if (e._v !== k) { e._v = k; e.innerHTML = b === 'pick' ? BT('r', '✊', 1) + BT('p', '✋', 1) + BT('s', '✌️', 1) : b === 'end' ? BT('again', 'تاني 🔁') + BT('out', 'خروج') : ''; } q('.ck-hint').style.bottom = b ? 'calc(env(safe-area-inset-bottom) + 118px)' : '';
  }

  /* ================= كل فريم ================= */
  function update(dt) {
    invite(); if (!L) return; if (!g || g.id !== L.id || (g.status !== 'play' && g.status !== 'done')) return leave(); const m = me(), p = mate(), o = p && p.uid === other() ? p.char : null; gone = o ? 0 : gone + dt; if (gone > 5 || ctx.place() !== 'home') { if (gone > 5) quit(); return leave(); }
    L.t += dt; if (g.win) L.tEnd += dt; const mine = L.st.get(m); if (mine && mine.w > .5 && !mine.ready && L.t > 2) { quit(); return leave(0); } if (L.t > 25 && !(mine && mine.ready)) { quit(); return leave(); }
    if (g.type === 'xo') pen(dt); if (L.ev) L.ev.t += dt; const A = charOf(g.a), B = charOf(g.b); if (A && A.model) pose(A, g.a, B, dt); if (B && B.model) pose(B, g.b, A, dt);
    if (g.type === 'rps') {
      const pk = g.picks || {}; if (g.a === uid() && pk[g.a] && pk[g.b] && !g.go && both() && !L.gs) { L.gs = 1; net.update('game', { go: now() + 350 }).then?.(() => { }); setTimeout(() => L && (L.gs = 0), 1500); }
      const t = rt(); if (g.go && t >= 0) { const n = Math.floor(t / PUMP + .5); if (n !== L.said && n >= 1 && n <= 3) { L.said = n; say(['حجرة', 'ورقة', 'مقص!'][n - 1]); sfx(n < 3 ? 'click' : 'pop', { vol: .6 }); buzz(n < 3 ? 8 : 20); } if (t > PUMP * 3 + .35 && !g.res && g.a === uid() && !L.rs) { L.rs = 1; setTimeout(() => L && (L.rs = 0), 1200); const w = pk[g.a] === pk[g.b] ? 'draw' : beats(pk[g.a], pk[g.b]) ? g.a : g.b, q2 = { res: { w } }; if (w !== 'draw') { const s = ((g.sc || {})[w] || 0) + 1; q2['sc/' + w] = s; if (s >= 2) { q2.win = w; q2.status = 'done'; ctx.onResult('rps', w, false); } } net.update('game', q2); } if (t > PUMP * 3 + 2.6 && g.res && !g.win && g.a === uid() && !L.ns) { L.ns = 1; setTimeout(() => L && (L.ns = 0), 1200); net.update('game', { picks: null, go: null, res: null, rd: (g.rd || 0) + 1 }); } }
      if (g.res && L.rk !== g.id + g.rd) { L.rk = g.id + g.rd; sfx(g.res.w === uid() ? 'success' : g.res.w === 'draw' ? 'pop' : 'click'); }
    }
    if (g.type === 'xo' && g.res && !g.win && g.nx && now() > g.nx && g.a === uid() && !L.ns) { L.ns = 1; setTimeout(() => L && (L.ns = 0), 1200); net.update('game', { ...fresh('xo', g.turn), nx: null, rd: (g.rd || 0) + 1 }); }
    if (g.type === 'fast') { const E = L.ev; if (E && E.by !== uid() && !E.done && g.atk !== uid()) { if (E.k === 'slap' && E.t >= SLAP) judge(E.dodge ? 'miss' : 'hit'); else if (E.k === 'feint' && E.t > .9) E.done = 1; } if (g.nxA && now() > g.nxA.t && g.nxA.u === uid() && !g.win) net.update('game', { atk: g.nxA.u, nxA: null }); }
    if (g.win && !L.snd) { L.snd = 1; sfx(g.win === uid() ? 'win' : 'fail'); } if (!g.win) L.snd = 0; screen();
  }
  // من عينيك في XO: دماغك بتستخبى عشان متبقاش قدام الكاميرا
  let hid = null; function myHead(on) { const b = on ? me().model && me().model.getObjectByName('Bip01_Head') : null; if (hid && hid !== b) { hid.scale.setScalar(1); hid = null; } if (b) { b.scale.setScalar(.001); hid = b; } }
  const _cp = V(), _ct = V(), _p = V(), _t = V(), _m = new THREE.Matrix4(); let ck = 0, lit = false; const dark = () => ctx.dark && ctx.dark();
  function camera(main, dt) {
    // نور خفيف ناحية الكاميرا في اللعب واقفين، عشان الإيدين والوشوش تبان في الركن الضلمة
    const li = ctx.light; if (li && (lit || (L && g && g.type !== 'xo'))) { const w = L && g && g.type !== 'xo' && !dark() ? camW : 0; lit = w > .01; li.intensity = w * 1.5; if (L && w) { li.distance = 3.4; li.position.copy(_cp).lerp(_ct, .38); li.position.y += .35; } }
    const on = L && g && L.t > .8 && (g.type !== 'xo' || (L.st.get(me())?.w || 0) > .3); camW = clamp(camW + (on ? dt / .9 : -dt / .6), 0, 1); myHead(L && g && g.type === 'xo' && camW > .55); if (camW <= 0) { ck = 0; return null; } cam ||= new THREE.PerspectiveCamera(50, 1, .05, 220); const a = main.aspect, land = a > 1; let fov = cam.f1 || 50;
    if (on) {
      const m = me(); if (g.type === 'xo') { const F = fwd(m), hd = at(m, 'Head') || m.pos; _p.copy(L.paper.position).addScaledVector(F, land ? .10 : .24).add(V(0, land ? .10 : .17, 0)); if (!ck) _cp.set(0, 0, 0); _t.set(L.paper.position.x, 0, L.paper.position.z).addScaledVector(F, land ? -.50 : -.60).setY(TOP + (land ? .60 : .74)); fov = land ? 54 : 64; }
      else { const zm = g.type === 'fast' ? .8 : g.go && !g.win ? 1 : 0; L.zm = (L.zm || 0) + ((g.win ? 0 : zm) - (L.zm || 0)) * Math.min(1, dt * 3); const s = g.at, ax = V(Math.sin(s.th), 0, Math.cos(s.th)), sd = V(ax.z, 0, -ax.x).multiplyScalar(s.s), d = (land ? 1.55 : 1.95) * (1 - .26 * L.zm); _p.set(s.x, (land ? 1.22 : 1.18) + .03 * L.zm, s.z); _t.copy(_p).addScaledVector(sd, d).addScaledVector(ax, Math.sin(L.t * .25) * .12).setY(1.52 + .10 * L.zm); fov = land ? 42 : 52; }
      if (!ck) { _ct.copy(_p); _cp.copy(_t); ck = 1; } const k = 1 - Math.exp(-dt * 4); _ct.lerp(_p, k); _cp.lerp(_t, k); cam.f1 = fov;
    }
    const w = S1(camW); cam.aspect = a; cam.fov = mix(main.fov, fov, w); cam.position.copy(main.position).lerp(_cp, w); cam.updateProjectionMatrix(); _m.lookAt(cam.position, V(0, 0, -main.position.distanceTo(_ct)).applyQuaternion(main.quaternion).add(main.position).lerp(_ct, Math.min(1, w * 2)), UP); cam.quaternion.setFromRotationMatrix(_m); cam.updateMatrixWorld(true); cam.inside = w > .6; for (const c of L ? L.st.keys() : []) c.root.userData.hideTag = true; return cam;
  }
  return { start, can, update, camera, get on() { return !!L; }, _t: { get g() { return g; }, get L() { return L; }, slap, dodge, accept, tapCell: i => { const [x, y] = cxy(i), w = world2(x, y).project(cam); tapXO({ clientX: (w.x + 1) / 2 * innerWidth, clientY: (1 - w.y) / 2 * (ctx.viewH() || innerHeight) }); } } };
}
