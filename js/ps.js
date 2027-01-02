// 🎮 بلايستيشن بيت الحبايب (نسخة 224): الماتش والسباق بتوع جهاز الألعاب، بيتلعبوا قاعدين على الكنبة والدراع في الإيد، والشاشة شغالة قدام اللي بيتفرج.
//   play = نفس شكل لعب الشلة (js/hub.js)، والكود التقيل بينزل أول ما حد يفتح الجهاز بس (js/pslive.js)
import * as THREE from 'three';
import { UP, S as S1, clamp, fwd, left, at, spine, head, arm, faceSet, faceOff } from './duorig.js?v=264';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wait = ms => new Promise(r => setTimeout(r, ms));
const TV = new Set(['ball', 'ballt', 'race']);
export const psLive = (v, on, now) => !!(v && v.st === 'on' && TV.has(v.type) && now - (v.t || 0) < 30 * 60e3 && Object.keys(v.p || {}).some(on));

let padM = null;
function padMesh() {
  if (!padM) {
    const w = new THREE.MeshStandardMaterial({ color: '#eceef2', roughness: .38 }), k = new THREE.MeshStandardMaterial({ color: '#17181c', roughness: .45 }), l = new THREE.MeshStandardMaterial({ color: '#4aa3ff', emissive: '#2a7aff', emissiveIntensity: 1 }), g = padM = new THREE.Group();
    const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.scale.set(sx, sy, sz); q.castShadow = true; g.add(q); return q; };
    const sph = new THREE.SphereGeometry(1, 18, 12), cap = new THREE.CapsuleGeometry(.017, .045, 6, 14), st = new THREE.CylinderGeometry(.0085, .0075, .012, 14), b = new THREE.CylinderGeometry(.0042, .0042, .004, 10);
    // z+ ناحية التلفزيون، والمقابض راجعة ناحية الجسم
    add(sph, w, 0, 0, 0, 0, 0, 0, .062, .017, .034); add(sph, k, 0, .0035, -.002, 0, 0, 0, .034, .0155, .028); for (const s of [1, -1]) { add(cap, w, s * .063, -.007, -.022, Math.PI / 2 - .25, 0, s * -.32); add(st, k, s * .024, .018, -.016); add(sph, k, s * .024, .025, -.016, 0, 0, 0, .0105, .003, .0105); }
    for (const [x, z] of [[.052, .013], [.052, -.005], [.061, .004], [.043, .004]]) add(b, k, -x, .0165, z); for (const [x, z] of [[.052, .012], [.052, -.004]]) add(new THREE.BoxGeometry(.006, .004, .009), k, x, .0165, z); add(new THREE.BoxGeometry(.03, .002, .003), l, 0, .0165, .018);
    g.traverse(o => (o.userData.noBatch = 1));
  }
  return padM.clone();
}

export function initPS(ctx) {
  const { net, world, toast, scene } = ctx, uid = () => net.uid, now = () => net.now(); let P = null, hub = null, ld = null, cl = 0;
  const on = u => u === uid() || !!ctx.mateBy(u), live = () => psLive(P, on, now()), mineOn = () => live() && !!P.p[uid()];
  const load = () => hub ? Promise.resolve(hub) : ld || (ld = (window.__lazy ? window.__lazy('pslive') : import('./pslive.js?v=264')).then(m => (hub = m.open({ ...ctx, net, world, duo: 1, sitTV, tvIs: () => ctx.tvIs(), onEnd, hs: () => ({ prep() { } }), putConsole() { }, cupSpot: () => V(), oldGames() { } }))).catch(e => { ld = null; throw e; }));
  net.on('play', v => {
    const was = P; P = v || null; if (P && !hub && ctx.place() === 'home' && (P.st === 'lobby' || P.st === 'on') && now() - (P.t || 0) < 30 * 60e3) load().catch(e => console.warn('ps', e));
    if (P && P.st === 'on' && !(was && was.st === 'on' && was.t === P.t) && P.p && P.p[uid()]) ctx.tvOn();
    // خلصنا: التلفزيون بيرجع زي ما كان قبل اللعب
    if (was && was.st === 'on' && !(P && P.st === 'on') && was.tv0 === 0 && was.p && Object.keys(was.p).filter(on).sort()[0] === uid()) setTimeout(() => { if (!live() && !(P && P.st === 'lobby')) ctx.tvOff(); }, 6000);
  });
  async function menu() {
    if (ctx.tvGone()) return toast('التلفزيون اتسرق، هاتوا واحد الأول', 2400); const m = ctx.me(); if (m.carry || m.holdBoth) return toast('إيدك مشغولة، سيب اللي شايله الأول', 2400);
    try { (await load()).menu(1); } catch (e) { console.warn('ps', e); toast('اللعبة منزلتش من ضعف النت، جرّبوا تاني', 2600); }
  }
  const stop = why => { if (live()) net.tx('play', c => c && c.st === 'on' ? { ...c, st: 'end', res: null, off: 1, note: why || 'النور قطع في نص اللعب', te: now() } : undefined); };
  function onEnd({ win, two, host, note, type }) {
    ctx.reward(two ? { coins: win ? 35 : 15, xp: 25, love: 1 } : { coins: win ? 20 : 5, xp: 15 }); ctx.count('game');
    if (two && host) net.tx(`album/ps_${ctx.today()}`, c => c ? undefined : { text: type === 'race' ? 'اتسابقنا على البلايستيشن 🎮🏎️' : `لعبنا ماتش بلايستيشن سوا${note ? `، ${note}` : ''} 🎮⚽`, t: now() });
  }

  /* ---------- القعدة قدام الشاشة ---------- */
  const SEATS = [['sofa', 0], ['sofa', 1], ['armchair', 0]];
  async function sitTV(i) {
    const m = ctx.me(), st = () => ctx.state(), sat = () => (m.mode === 'sit' && m.pose ? SEATS.find(([a, b]) => st().obj === a && (st().sp || 0) === b) : null); ctx.cancelTimed(); if (sat()) { ctx.publish({ hold: 'gp' }); return true; }
    if (m.pose) { ctx.goIdle(); await wait(500); } if (m.carry || m.holdBoth) return false;
    const L = [SEATS[i % 2], ...SEATS.filter((s, k) => k !== i % 2)], ppl = ctx.chars().filter(c => c && c !== m && c.root.visible), busy = ctx.busySeats();
    for (const [a, b] of L) {
      const it = world.items[a], s = it && it.spots[b]; if (!s || busy.has(a + b)) continue; const x = s.px ?? s.ax, z = s.pz ?? s.az; if (ppl.some(c => c.mode !== 'walk' && Math.hypot(c.pos.x - x, c.pos.z - z) < .42)) continue;
      ctx.sitAt(a, b, 'sit'); const t0 = performance.now(); let idle = 0; while (performance.now() - t0 < 14e3) { await wait(100); if (sat()) { ctx.publish({ hold: 'gp' }); await wait(350); return true; } if (m.mode === 'idle' && !(m.path && m.path.length)) { if (++idle > 8) break; } else idle = 0; }
    }
    return false;
  }

  /* ---------- شكل اللي بيلعب: مايل لقدام، الدراع في إيديه الاتنين، وعينه على الشاشة ---------- */
  const T = new Map(), _s = V(), C = new Map();
  // بعد الماتش: الكسبان إيديه في السما، والخسران إيده على دماغه
  function cheer(dt, c, u) {
    const age = P && P.st === 'end' && !P.off && P.res && P.p && P.p[u] ? (now() - P.te) / 1000 : 99, on = age > .2 && age < 5 && c.model && c.root.visible && c.mode === 'sit' && !!c.pose; let w = C.get(c) || 0; if (!on && !w) return; w = clamp(w + (on ? dt / .4 : -dt / .4), 0, 1); if (!w) { C.delete(c); faceOff(c); return; } C.set(c, w); if (c.mode !== 'sit' || !c.model) return;
    const R = P && P.res || {}, top = Math.max(...Object.values(R), 0), mine = R[u] || 0, even = P && P.type !== 'ballt' && Object.keys(P.p || {}).length > 1 && Object.values(R).every(v => v === top), won = !even && mine === top && (mine >= 3 || (P && P.type !== 'ballt' && Object.keys(P.p || {}).length > 1)), W = S1(w), F = fwd(c), l = left(c), t = age; faceSet(c, { smile: won ? 1.3 : even ? .5 : 0, sad: won || even ? 0 : .6, lid: 0, mad: 0, jaw: won ? .55 : 0 });
    if (won) { const up = Math.abs(Math.sin(t * 6)); spine(c, -.05 * W, Math.sin(t * 3) * .05 * W, 0); c.root.updateMatrixWorld(true); head(c, F.clone().addScaledVector(UP, .12).addScaledVector(l, Math.sin(t * 2.2) * .25).normalize(), Math.sin(t * 3) * .1, W); const ch = at(c, 'Spine2'); for (const s of ['L', 'R']) { const q = s === 'L' ? 1 : -1; arm(c, s, ch.clone().addScaledVector(l, q * .30).addScaledVector(F, .10).add(V(0, .50 + .07 * up, 0)), V(0, 1, 0).addScaledVector(l, -q * .15), l.clone().multiplyScalar(-q).addScaledVector(F, .3), l.clone().multiplyScalar(q).addScaledVector(F, .2), .95, W); } }
    else if (!even) { spine(c, .26 * W, 0, 0); c.root.updateMatrixWorld(true); const h0 = at(c, 'Head'); head(c, F.clone().addScaledVector(UP, -.75).normalize(), Math.sin(t * 2.4) * .08, W); const hd = at(c, 'Head'), f2 = F.clone().addScaledVector(UP, -.5).normalize(); arm(c, 'R', hd.clone().addScaledVector(f2, .105).addScaledVector(l, -.015).add(V(0, .055, 0)), l.clone().multiplyScalar(.9).addScaledVector(UP, .45), f2.clone().multiplyScalar(-1), l.clone().multiplyScalar(-.5).addScaledVector(UP, -1), .15, W); }
  }
  function post(dt) {
    for (const { c, u } of ctx.people()) if (c) cheer(dt, c, u);
    const L = ctx.people(); for (const [c, p] of T) if (!L.some(q => q.c === c && q.hold)) { p.w -= dt / .35; p.m.visible = false; if (p.w <= 0) { scene.remove(p.m); faceOff(c); T.delete(c); } }
    for (const { c, hold, u } of L) {
      if (!hold || !c || !c.model || !c.root.visible || c.mode !== 'sit' || !c.pose || c._ease) { const p = T.get(c); if (p && (!c.model || !c.root.visible || c.mode !== 'sit')) { scene.remove(p.m); faceOff(c); T.delete(c); } continue; }
      let p = T.get(c); if (!p) { T.set(c, p = { m: padMesh(), w: 0, t: Math.random() * 9, st: 0, ex: 0 }); scene.add(p.m); } p.w = Math.min(1, p.w + dt / .45); p.t += dt; const W = S1(p.w), F = fwd(c), l = left(c), t = p.t;
      // ميل خفيف مع اللعب، ونطّة حماس كل شوية
      const go = live() && P.p && P.p[u], sw = go ? Math.sin(t * 1.3) * .6 + Math.sin(t * 2.9 + 1) * .4 : 0; p.st += (sw - p.st) * Math.min(1, dt * 5); const hype = go ? Math.pow(Math.max(0, Math.sin(t * .37 + 2)), 8) : 0;
      spine(c, (.24 + .10 * hype) * W, p.st * .07 * W, 0); c.root.updateMatrixWorld(true); const s = world.items.tv && world.items.tv.obj.userData.screen, hd = at(c, 'Head'); if (s) head(c, s.getWorldPosition(_s).sub(hd).normalize(), p.st * .06, W);
      const ch = at(c, 'Spine2'), O = V(ch.x, ch.y - .235 + .02 * hype, ch.z).addScaledVector(F, .30).addScaledVector(l, p.st * .025), til = .55;
      for (const sd of ['L', 'R']) { const q = sd === 'L' ? 1 : -1; arm(c, sd, O.clone().addScaledVector(l, q * .068).addScaledVector(F, -.018).add(V(0, -.012, 0)), F.clone().addScaledVector(UP, .32).addScaledVector(l, -q * .55), l.clone().multiplyScalar(-q).addScaledVector(UP, .25), l.clone().multiplyScalar(q * .55).addScaledVector(UP, -1).addScaledVector(F, -.25), .62, W); thumb(c, sd, go ? Math.sin(t * (sd === 'L' ? 5.1 : 7.7)) : 0); }
      c.root.updateMatrixWorld(true); const a = palmAt(c, 'L'), b = palmAt(c, 'R'), x = a.clone().sub(b).normalize(), z = F.clone().addScaledVector(UP, til).addScaledVector(x, -F.clone().addScaledVector(UP, til).dot(x)).normalize(), y = V().crossVectors(z, x); p.m.quaternion.setFromRotationMatrix(_m.makeBasis(x, y, z)); p.m.position.copy(a).add(b).multiplyScalar(.5).addScaledVector(z, .02).addScaledVector(y, .014); p.m.visible = p.w > .35;
      if (go) faceSet(c, { smile: .25 + .9 * hype, sad: 0, lid: 0, mad: .25 * (1 - hype), jaw: .35 * hype });
    }
  }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), ZA = V(0, 0, 1);
  const palmAt = (c, s) => { const v = V(); if (c.palm && c.palm(s, v)) return v; return at(c, s + '_Hand'); };
  function thumb(c, s, k) { const R = c._grR; if (!R) return; const b = c.model.getObjectByName(`Bip01_${s}_Finger01`), r = R[s + '01']; if (b && r) b.quaternion.copy(r).multiply(_q.setFromAxisAngle(ZA, .30 + .16 * k)); }

  // حد قفل اللعبة وهو بيلعب ومفيش غيره: الجهاز بيتقفل
  function update(dt) { if ((cl -= dt) > 0) return; cl = 3; if (P && P.st === 'on' && ctx.place() === 'home' && !live() && P.p && !P.p[uid()]) net.tx('play', c => c && c.st === 'on' && c.t === P.t ? null : undefined); if (P && P.st === 'lobby' && !on(P.by) && now() - P.t > 8000) net.tx('play', c => c && c.st === 'lobby' && c.id === P.id ? null : undefined); }
  return { menu, stop, live, mineOn, load, update, post, get hub() { return hub; }, get P() { return P; } };
}
