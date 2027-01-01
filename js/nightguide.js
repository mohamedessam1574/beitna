// 👣 البيت هو اللي بيدلّ: مفيش مهمة مكتوبة على الشاشة. المكان المطلوب بيطلع منه صوت، وبعد شوية نور، ولو تهت آثار رجل مبلولة بتوصّلك، وآخر حاجة ورقة على الأرض.
// كل جهاز بيعمل ده لنفسه: اللي تايه بس هو اللي بيشوف، والتاني ممكن ميشوفش حاجة خالص.
import * as THREE from 'three';
import * as TX from './nightsay.js?v=262';

const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rn = (a, b) => a + Math.random() * (b - a);

export function makeGuide(N) {
  const { ctx, map, view, prop, lady, snd, hud } = N, me = ctx.me(), S = () => N.S || {}, MAX = 46;
  let key = '', t = 0, cueT = 6, lightT = 0, lit = null, near0 = 9, stage = 0, walkT = 0, aim = null, noteT = 0;

  /* ---------- آثار الرجل المبلولة ---------- */
  const foot = map.tex(map.cvs(64, 128, (g, w, h) => { g.fillStyle = '#fff'; const e = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }; e(31, 98, 14, 17); e(27, 70, 9, 22, .06); e(31, 42, 17, 18, -.15); [[17, 17, 7, 8], [29, 13, 5, 6], [38, 15, 4.5, 5.5], [46, 20, 4, 5], [52, 27, 3.6, 4.4]].forEach(q => e(...q)); for (let i = 0; i < 26; i++) { g.globalAlpha = .5; e(8 + Math.random() * 50, 8 + Math.random() * 112, .8 + Math.random() * 1.6, .8 + Math.random() * 1.6); } }));
  const fm = new THREE.MeshStandardMaterial({ color: '#0b0d0e', alphaMap: foot, transparent: true, opacity: 0, roughness: .04, metalness: .1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); map.own.push(fm);
  const fg = new THREE.PlaneGeometry(.105, .235).rotateX(-PI / 2), feet = new THREE.InstancedMesh(fg, fm, MAX); feet.count = 0; feet.frustumCulled = false; feet.receiveShadow = true; feet.renderOrder = 1; map.grp.add(feet);
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0); let trail = [], tT = 0, tA = 0;
  function walkTo(p) {
    const r = lady.route(me.pos.x, me.pos.z, p[0], p[2]); if (!r || r.length < 2) return false; trail = []; let d0 = -1.0, i = 0, side = 1;
    for (let k = 1; k < r.length && trail.length < MAX; k++) { const [ax, az] = r[k - 1], [bx, bz] = r[k], L = Math.hypot(bx - ax, bz - az) || 1e-6, ry = Math.atan2(bx - ax, bz - az); let u = 0; while (u < L) { const s = Math.min(L - u, .05); u += s; d0 += s; if (d0 >= .36) { d0 = 0; const x = ax + (bx - ax) * u / L, z = az + (bz - az) * u / L; trail.push({ x: x + Math.cos(ry) * .085 * side, z: z - Math.sin(ry) * .085 * side, ry: ry + PI + side * .07, m: side > 0 }); side = -side; if (trail.length >= MAX) break; } } i++; }
    if (trail.length < 3) return false; feet.count = 0; tT = 0; tA = 1; return true;
  }
  function trailTick(dt) {
    if (!tA) return; tT += dt; const n = Math.min(trail.length, 1 + (tT / .34 | 0)); while (feet.count < n) { const f = trail[feet.count]; _q.setFromAxisAngle(_y, f.ry); _s.set(f.m ? -1 : 1, 1, 1); _m.compose(_p.set(f.x, f.y || .073, f.z), _q, _s.multiplyScalar(1)); feet.setMatrixAt(feet.count, _m); feet.count++; feet.instanceMatrix.needsUpdate = true; if (feet.count % 2 && feet.count < 9) snd.at('nStep', f, .34, 6); }
    fm.side = THREE.DoubleSide; fm.opacity = .82 * clamp(tT / 1.2, 0, 1) * clamp((62 - tT) / 9, 0, 1); if (tT > 62) { tA = 0; feet.count = 0; }
  }

  /* ---------- الورقة اللي بتلاقيها على الأرض ---------- */
  let nt = null; const slip = prop.sheet(.14, .18); slip.visible = false; slip.rotation.set(-PI / 2, 0, .4); map.grp.add(slip);
  function dropNote(k) { const T = TX.HELP[k]; if (!T) return; const p = map.near(me.pos.x + Math.sin(view.yaw) * 1.1, me.pos.z + Math.cos(view.yaw) * 1.1, 1); if (!map.clear(me.pos.x, me.pos.z, p[0], p[1])) return; nt = { k, p: [p[0], .075, p[1]] }; slip.position.set(p[0], .075, p[1]); slip.visible = true; snd.at('nPaper', { x: p[0], z: p[1] }, .7, 6); }
  const offNote = () => { nt = null; slip.visible = false; };

  const busy = () => !!(N.cap || N.stuck || N.hide || hud.pg || S().end || ['chase', 'search'].includes(lady.W.m));
  function pickAim() { const L = N.play.aims(); if (!L || !L.length) return null; const d = a => Math.hypot(a.p[0] - me.pos.x, a.p[2] - me.pos.z); L.sort((a, b) => d(a) - d(b)); return L[N.two() && L.length > 1 && !L[0].any ? (N.sideOf(N.uid) === 'a' ? 0 : 1) : 0]; }
  function cue(a, v = 1) { const at = { x: a.p[0], z: a.p[2] }; (a.s || [['nThump', 0]]).forEach(([n, ms, q]) => N.after(ms, () => snd.at(n, at, (q || 1) * v, 26))); a.f && a.f(); }
  function tick(dt) {
    trailTick(dt); if (lit) { lit.t -= dt; const k = clamp(lit.t / 1.2, 0, 1) * clamp((lit.T - lit.t) / .8, 0, 1) * (.75 + .25 * Math.sin(N.t * 5.3) * Math.sin(N.t * 3.1)); if (lit.t <= 0 || N.faceLight || N.ghLight) { lit = null; N.leadLight = null; } else N.leadLight = { x: lit.p[0], y: lit.p[1] + .35, z: lit.p[2], i: 2.6 * k, d: 3.8, c: lit.c || '#ffb35e', st: 1, room: 1 }; }
    if (!S().dark && !(S().ch === 1 && S().st === 1)) return; const k = N.play.mark(); if (k !== key) { key = k; t = 0; stage = 0; cueT = rn(5, 8); walkT = 78; noteT = 135; aim = null; tT = Math.max(tT, 54); offNote(); }
    if (busy()) return; t += dt; cueT -= dt; walkT -= dt; noteT -= dt;
    if (cueT <= 0) { aim = pickAim(); if (!aim) { cueT = 8; return; } const d = Math.hypot(aim.p[0] - me.pos.x, aim.p[2] - me.pos.z), here = d < 2.2 && map.clear(me.pos.x, me.pos.z, aim.p[0], aim.p[2]); cue(aim, t < 30 ? .75 : 1); if (t > 34 && !aim.dark) { lit = { p: aim.p, t: 6.5, T: 6.5, c: aim.c }; } cueT = t < 30 ? rn(15, 21) : here ? rn(16, 22) : rn(10, 14); }
    if (walkT <= 0) { walkT = 70; const a = pickAim(); if (a && Math.hypot(a.p[0] - me.pos.x, a.p[2] - me.pos.z) > 2.4 && walkTo(a.p)) snd.hush(2); else walkT = 12; }
    if (noteT <= 0) { noteT = 100; if (!nt) dropNote(N.play.helpKey()); }
  }
  { _m.makeTranslation(0, -.3, 0); feet.setMatrixAt(0, _m); feet.count = 1; N.after(1500, () => { if (!tA) feet.count = 0; }); }   // تتجهّز والشاشة لسه سودا
  return {
    tick, nudge() { cueT = Math.min(cueT, 1.2); t = Math.max(t, 34); }, get note() { return nt; }, read() { const k = nt && nt.k; offNote(); return k; },
    dispose() { fg.dispose(); feet.dispose && feet.dispose(); N.leadLight = null; }, dbg: { walkTo, cue, pickAim, dropNote, get t() { return t; }, set t(v) { t = v; }, force(c, w, n) { cueT = c ?? cueT; walkT = w ?? walkT; noteT = n ?? noteT; }, feet, get trail() { return trail; }, get aim() { return aim; } },
  };
}
