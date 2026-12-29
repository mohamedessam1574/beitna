// 🥄☕🛏️🪢 الاهتمام بجسمين (نسخة 206، طلب محمد): بيأكّلها والمعلقة بتوصل لبُقها وهي بتفتحه وتمضغ، والكوباية بتتسلّم من إيد لإيد،
// والبطانية قماش بيتفرد عليها ويتشدّ لحد كتفها، والزقّة على المرجيحة بتمشي مع حركة المرجيحة نفسها.
// السجل couple/care فيه مين ومين وإمتى بدأ، فالموبايلين بيرسموا نفس اللحظة. الأرقام (الشبع والحب) لسه في kitchen.js.
import * as THREE from 'three';
import { UP, clamp, S, mix, curve, angd, fwd, left, at, turn, spine, hips, head, look, arm, place, onBody, faceSet } from './duorig.js?v=243';
import { initDuo } from './duo.js?v=243';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sin = Math.sin, cos = Math.cos, PI = Math.PI;
const mul = (a, k) => V().copy(a).multiplyScalar(k), n = v => v.normalize();
export const FEED = { t0: .35, per: v => v === 2 ? 3.3 : 2.7, in: v => v === 2 ? 1.95 : 1.4, out: 1.7 };
export const GIVE = { pass: 1.5, a: 2.5, end: 8.3 };
export const COVER = { on: 2.3, end: 4.3 };
const feedLen = R => FEED.t0 + R.n * FEED.per(R.v | 0) + FEED.out;
const LIE = new Set(['sleep', 'lie', 'nap']), OKB = new Set(['idle', 'eat', 'drink', 'sit', 'watch', 'dine', 'swing', 'sleep', 'lie', 'nap', 'hand']);

export function initCare(ctx) {
  const { net, scene } = ctx, now = () => (window.__dtime ? window.__dtime() : net.now());
  const D = initDuo({ net });
  let R = null; net.on('couple', v => { R = v && v.care || null; });
  const drawn = new Set(); let cup = null;
  const lenOf = r => r.k === 'feed' ? feedLen(r) : r.k === 'give' ? GIVE.end : COVER.end;
  const mouth = c => at(c, 'Head').addScaledVector(fwd(c), .115).addScaledVector(UP, .015);
  const neck = c => at(c, 'Neck');

  function stand(c, t, o) {
    const s = D.of(c);
    if (!c.pose) {
      const e = S(t / .4);
      place(c, { x: mix(s.p0.x, o.x, e), z: mix(s.p0.z, o.z, e), yaw: s.p0.y + angd(o.yaw - s.p0.y) * e, drop: .006 + (o.drop || 0), sway: o.sway || 0, back: o.back || 0 });
      s.steps.update(o.dt, { stance: o.stance || .1, th: .08, toe: .16, ahead: o.ahead, dur: o.dur || 0 });
    }
    if (o.tilt && !c.pose) turn(c, 'Pelvis', left(c), o.tilt);   // بيوطّي من الحوض مش من ضهره بس
    spine(c, (o.f || 0) * (c.pose ? .7 : 1), o.s || 0, o.w || 0);
  }
  const feet = c => { if (!c.pose) D.of(c).steps.apply(); };
  // اللي قدامه قاعد: بينزل له بوسطه وركبه
  const bow = (B, L) => B.pose ? { f: .26 + .3 * clamp((L - .55) / .45, 0, 1), drop: .06 } : { f: 0, drop: 0 };

  /* ---------- 🥄 بيأكّلها ---------- */
  function feed(r, t, A, B, dt, X, L) {
    const v = r.v | 0, P = FEED.per(v), tin = FEED.in(v), T = t - FEED.t0, i = clamp(Math.floor(T / P), 0, r.n - 1), u = T < 0 ? 0 : T - i * P, last = T >= r.n * P, e = last ? T - r.n * P : 0, uu = last ? 0 : u;
    const c0 = v === 2 ? 1.2 : .62, rc = curve(uu, [[c0, 0], [tin - .18, 1], [tin + .14, 1], [tin + .62, 0]]), plane = v === 1 && i % 2 === 1, BW = bow(B, L), g = S(t / .5) * (last ? 1 - S((e - 1.1) / .5) : 1), y = Math.atan2(X.x, X.z), wipe = last ? curve(e, [[.05, 0], [.4, 1], [1.05, 1], [1.45, 0]]) : 0;
    stand(A, t, { dt, x: r.x, z: r.z, yaw: y + PI, f: (BW.f + .03) * g + .09 * rc + .06 * wipe, drop: BW.drop * g, w: .1 * rc + .1 * wipe });
    stand(B, t, { dt, x: D.of(B).p0.x, z: D.of(B).p0.z, yaw: y, f: .1 * curve(uu, [[tin - .55, 0], [tin - .1, 1], [tin + .1, 1], [tin + .5, 0]]) + .012 * sin(t * 11) * (plane ? rc : 0), s: v === 1 ? .03 * sin(t * 2) : 0 });
    feet(A); feet(B);
    const chewU = last ? P + e : u + (i > 0 && u < .5 ? P : 0), chew = i > 0 || u > tin ? curve(chewU, [[tin + .1, 0], [tin + .3, 1], [P + .35, 1], [P + .6, 0]]) : 0, op = curve(uu, [[tin - .62, 0], [tin - .22, 1], [tin - .02, 1], [tin + .14, 0]]);
    // بُصّتها رايحة مع المعلقة وبعدين ليه
    const F = fwd(A), l = left(A), nA = neck(A), C = nA.clone().addScaledVector(F, .31 + .07 * rc).addScaledVector(l, .1).addScaledVector(UP, -.47 + .09 * rc);
    const yum = curve(chewU, [[tin + .25, 0], [tin + .5, 1], [tin + .95, 1], [tin + 1.2, 0]]);
    const lkB = look(B, A); head(B, n(lkB.lerp(n(C.clone().addScaledVector(UP, .1).sub(at(B, 'Head'))), .3 * (1 - rc) * (last ? 0 : 1) * (uu < c0 ? 1 : 0)).addScaledVector(UP, .05 * op - .12 * yum * Math.abs(sin(t * 5)))), .1 * yum + .16 * wipe, S(t / .35));
    const M = mouth(B), tw = curve(uu, [[0, 1], [c0 - .1, 1], [c0 + .25, 0], [tin + .5, 0], [P, .8]]);
    head(A, n(look(A, B).lerp(n(C.clone().sub(at(A, 'Head'))), .75 * tw * (last ? 0 : 1))), .06 * rc, S(t / .3));
    faceSet(B, wipe > .3 ? { smile: 1.5, lid: .35, jaw: .06, shut: 0 } : { jaw: .68 * op + chew * (.1 + .12 * Math.max(0, sin(t * 10.5))), smile: op > .2 ? .35 : .7 + .7 * yum, lid: .15 + .15 * chew, shut: yum > .6 ? 1 : 0, sad: 0, mad: 0 });
    const blow = v === 2 ? curve(uu, [[.55, 0], [.75, 1], [1.05, 1], [1.3, 0]]) : 0;
    faceSet(A, { smile: 1.15 - .9 * blow, kiss: .85 * blow, jaw: .25 * op * (1 - blow) + .02, lid: .12, sad: 0, mad: 0 });   // اللي بيأكّل بيفتح بُقه معاها من غير ما ياخد باله
    // الطبق على كفه الشمال وبيقرّبه تحت المعلقة عشان متنقطش
    const wa = S(t / .35);
    arm(A, 'L', C.clone().addScaledVector(UP, -.034), n(mul(F, .8).addScaledVector(l, -.6)), UP, n(mul(l, .7).addScaledVector(F, -.25).addScaledVector(UP, -.5)), .06, wa);
    const sc = S(uu / .12) * (1 - S((uu - .42) / .16)), rest = C.clone().addScaledVector(l, -.1).addScaledVector(F, -.02).add(V(0, .115 - .035 * sc * Math.abs(sin(uu * 7)), 0)).addScaledVector(F, .025 * sc * sin(uu * 9));
    const d0 = n(V(0, -.8, 0).addScaledVector(l, .5).addScaledVector(F, .3)), to = n(M.clone().sub(at(A, 'R_UpperArm')).setY(0)).addScaledVector(UP, .02).normalize();
    const h = rest.clone(), d = d0.clone();
    if (blow > 0) { const mA = mouth(A), dd = n(mul(l, .75).addScaledVector(F, .25)); h.lerp(mA.clone().addScaledVector(F, .1).addScaledVector(dd, -.15).addScaledVector(UP, -.035), blow); d.lerp(dd, blow).normalize(); }
    if (rc > 0) { const q = M.clone().addScaledVector(to, r.h === 'fries' ? -.092 : -.158).addScaledVector(UP, -.012 + .02 * curve(uu, [[tin, 0], [tin + .16, 1], [tin + .3, 0]])); if (plane) { const w = sin(rc * PI); q.addScaledVector(l, .07 * w * sin(t * 8)).addScaledVector(UP, .05 * w * cos(t * 6.5)); } h.lerp(q, rc); h.y += .05 * sin(rc * PI); d.lerp(to, rc).normalize(); }
    const fin0 = mul(l, .75).addScaledVector(F, .5), fin = n(fin0.addScaledVector(d, -fin0.dot(d) * .4)), pR = n(mul(l, -.7).addScaledVector(F, -.2).addScaledVector(UP, -.55 + .25 * rc));
    if (wipe > 0) {   // بيمسح جنب بُقها بصباعه، والمعلقة سايبها في الطبق
      const lb = left(B), Fb = fwd(B), sg = lb.dot(l) > 0 ? -1 : 1, W = at(B, 'Head').addScaledVector(Fb, .075).addScaledVector(lb, sg * (.075 + .008 * sin(t * 7))).addScaledVector(UP, -.02);
      arm(A, 'R', h.clone().lerp(W, wipe), n(mul(UP, .8).addScaledVector(F, .45)), n(mul(lb, -sg).addScaledVector(F, .25)), pR, mix(.72, .22, wipe), wa);
    } else arm(A, 'R', h, fin, n(V(0, -.6, 0).addScaledVector(F, -.5)), pR, .72, wa);
    A._spoon = { mor: !last && uu > .34 && uu < tin + .02, d, rest: wipe > .02 ? C.clone().addScaledVector(l, -.045).addScaledVector(UP, .035) : null, rd: n(mul(l, .85).addScaledVector(F, .35).addScaledVector(UP, -.12)), plate: C };
    // إيديها: كف تحت دقنها، أو على معصمه، أو مضمومة قدام صدرها
    const Fb = fwd(B), lb = left(B), nB = neck(B), hs = curve(uu, [[tin - .75, 0], [tin - .3, 1], [tin + .25, 1], [tin + .75, 0]]) * (last ? 0 : 1);
    if (v === 1) { const as = lb.dot(l) > 0 ? 'R' : 'L', g1 = as === 'L' ? 1 : -1, wr = at(A, 'R_Hand').addScaledVector(UP, -.03).addScaledVector(lb, g1 * .02); arm(B, as, wr, n(V().copy(UP).addScaledVector(lb, -g1 * .6).addScaledVector(Fb, .3)), n(V().copy(Fb).addScaledVector(lb, -g1 * .5).addScaledVector(UP, .3)), n(mul(lb, g1).addScaledVector(UP, -.9)), .5, hs); }
    else if (v === 0) arm(B, 'L', M.clone().addScaledVector(UP, -.115).addScaledVector(Fb, .015), n(mul(lb, -1).addScaledVector(Fb, .2).addScaledVector(UP, .1)), UP, n(mul(lb, .6).addScaledVector(UP, -1).addScaledVector(Fb, .2)), .3, hs);
    else { const w = S((t - .3) / .5) * (last ? 1 - S((e - .7) / .5) : 1), P0 = nB.clone().addScaledVector(Fb, .19).addScaledVector(UP, -.27 + .01 * sin(t * 3)); for (const s of ['L', 'R']) { const g1 = s === 'L' ? 1 : -1; arm(B, s, P0.clone().addScaledVector(lb, g1 * .022), n(mul(lb, -g1 * .55).addScaledVector(UP, .8).addScaledVector(Fb, .2)), n(mul(lb, -g1)), n(mul(lb, g1).addScaledVector(UP, -.8)), .55, w); } }
  }

  /* ---------- ☕ الكوباية من إيد لإيد ---------- */
  function give(r, t, A, B, dt, X, L) {
    const v = r.v | 0, y = Math.atan2(X.x, X.z), Tp = GIVE.pass, actA = t < GIVE.a, BW = bow(B, L), o = curve(t, [[.1, 0], [.75, 1], [Tp + .1, 1], [Tp + .75, 0]]), gb = curve(t, [[.6, 0], [1.1, 1]]) * (1 - S((t - (GIVE.end - .5)) / .5)), own = S((t - Tp) / .65);
    if (actA) { stand(A, t, { dt, x: r.x, z: r.z, yaw: y + PI, f: BW.f * o + .07 * o, drop: BW.drop * o, w: .1 * o }); feet(A); }
    stand(B, t, { dt, x: D.of(B).p0.x, z: D.of(B).p0.z, yaw: y, f: .05 * gb * (1 - own) });
    feet(B); const Fb = fwd(B), lb = left(B), nB = neck(B);
    // الشُّرب: نفخة على السخن الأول وبعدين بُقّين على مهل
    const st = t - Tp - .75, blow = curve(st, [[.1, 0], [.45, 1], [1.15, 1], [1.5, 0]]), sipK = st > 1.6 ? Math.pow(Math.max(0, sin((st - 1.6) * 1.55)), 1.3) : 0, thanks = curve(t, [[Tp + .1, 0], [Tp + .45, 1], [Tp + 1.1, 1], [Tp + 1.5, 0]]);
    head(B, n(look(B, A).lerp(V().copy(Fb).addScaledVector(UP, -.45), .55 * Math.max(blow, S((st - 1.5) / .4) * .6) * (1 - sipK)).lerp(n(at(A, 'R_Hand').sub(at(B, 'Head'))), .5 * o * (1 - own)).addScaledVector(UP, .16 * sipK)), v === 1 ? .1 * thanks : 0, S(t / .35) * (1 - S((t - (GIVE.end - .5)) / .5)));
    const MB = mouth(B), low = nB.clone().addScaledVector(Fb, .23).addScaledVector(UP, -.27), up = MB.clone().addScaledVector(Fb, .05).addScaledVector(UP, -.055), hot = MB.clone().addScaledVector(Fb, .11).addScaledVector(UP, -.085);
    const held = low.clone().lerp(hot, blow).lerp(up, sipK);
    const mid = nB.clone().addScaledVector(X, clamp(L * .5, .27, .42)).addScaledVector(UP, B.pose ? -.2 : -.27);
    let cp = held;
    if (actA) {
      const F = fwd(A), l = left(A), nA = neck(A); head(A, n(look(A, B).lerp(n(mid.clone().sub(at(A, 'Head'))), .5 * curve(t, [[.1, 0], [.4, 1], [1.1, 1], [1.5, 0]]))), -.07 * thanks, S(t / .3) * (1 - S((t - (GIVE.a - .35)) / .35)));
      const carry = nA.clone().addScaledVector(F, .29).addScaledVector(l, -.12).addScaledVector(UP, -.43); cp = carry.clone().lerp(mid, o).lerp(held, own); if (t < Tp) cp.y += .03 * sin(o * PI);
      // إيده اليمين شايلاها من تحت، والشمال بتسند كفها في شكل 1
      const rel = S((t - Tp - .08) / .5), hp = carry.clone().lerp(mid, o).addScaledVector(UP, -.052 * o - .05 * rel).addScaledVector(l, -.03 * (1 - o)); const wA = S(t / .3) * (1 - S((t - Tp - .3) / .6));
      arm(A, 'R', hp, n(mul(F, 1).addScaledVector(l, .3 + .3 * o)), n(mul(l, 1 - o).addScaledVector(UP, .1 + o)), n(mul(l, -.7).addScaledVector(F, -.25).addScaledVector(UP, -.6)), mix(.55, .25, o), wA);
      if (v === 1) arm(A, 'L', cp.clone().addScaledVector(l, .075).addScaledVector(UP, -.02), n(mul(F, .9).addScaledVector(UP, .3)), n(mul(l, -1)), n(mul(l, .7).addScaledVector(UP, -.8)), .35, curve(t, [[.7, 0], [1.15, 1], [Tp + .15, 1], [Tp + .6, 0]]));
      faceSet(A, { smile: 1.2, lid: .12, jaw: 0, sad: 0, mad: 0 });
    }
    // إيديها: الاتنين حوالين الكوباية (بتتدفّى بيها)
    for (const s of ['L', 'R']) { const g = s === 'L' ? 1 : -1, solo = v === 2 && s === 'L' ? 1 - S((st - 1.4) / .4) : 1;
      arm(B, s, cp.clone().addScaledVector(lb, g * .047).addScaledVector(Fb, -.004).addScaledVector(UP, s === 'L' ? -.012 : .004), n(mul(Fb, .8 - .2 * sipK).addScaledVector(UP, .35 + .3 * sipK).addScaledVector(lb, -g * .35)), n(mul(lb, -g).addScaledVector(Fb, .1)), n(mul(lb, g * .75).addScaledVector(UP, -.8).addScaledVector(Fb, -.1)), .5, gb * solo); }
    faceSet(B, blow > .3 ? { kiss: .9, smile: 0, lid: .35 } : sipK > .5 ? { kiss: .35, lid: .55, smile: .1, shut: 0 } : { smile: t < .5 ? .5 : 1.35, lid: .15 + .15 * own, jaw: thanks > .4 ? .16 + .14 * Math.max(0, sin(t * 12)) : 0, sad: 0, mad: 0 });
    // الكوباية نفسها
    if (!cup || cup.k !== r.h) { if (cup) scene.remove(cup.o); cup = { k: r.h, o: ctx.makeProp({ t: 'cup', d: r.h }) }; scene.add(cup.o); }
    cup.on = 1; cup.o.position.copy(cp).addScaledVector(UP, -.036); cup.o.quaternion.setFromAxisAngle(UP, y); if (sipK > 0) cup.o.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(lb, -.8 * sipK));
  }

  /* ---------- 🛏️ بيغطّيها ---------- */
  // محور النايمة: من رجليها لرقبتها، وناحية اللي واقف
  function lieAxis(B, P) { const nk = at(B, 'Neck'), a = at(B, 'L_Foot'), b = at(B, 'R_Foot'); if (!nk || !a || !b) return null; const e = a.add(b).multiplyScalar(.5), u = nk.clone().sub(e).setY(0), len = u.length() || 1; u.divideScalar(len); const w = V(u.z, 0, -u.x); if (P && w.dot(V(P.x - e.x, 0, P.z - e.z)) < 0) w.negate(); return { e, nk, u, w, len }; }
  function cover(r, t, A, B, dt, X, L) {
    const v = r.v | 0, ax = lieAxis(B, { x: r.x, z: r.z }); if (!ax) return;
    const p = curve(t, [[1.35, 0], [COVER.on, 1]]), dn = curve(t, [[.45, 0], [1.05, .55], [1.7, 1], [COVER.end - .75, 1], [COVER.end, 0]]), T2 = COVER.on, mv = r.mv ? clamp(r.mv, 0, .5) : 0;
    const hN = at(B, 'Head'), along = V(r.x, 0, r.z).sub(V(ax.e.x, 0, ax.e.z)).dot(ax.u), goal = mix(ax.len * .6, ax.len * .9, p), sh = clamp(goal - along, -mv, mv) * S(t / .8) * (1 - S((t - (COVER.end - .5)) / .5));
    const x = r.x + ax.u.x * sh, z = r.z + ax.u.z * sh, yA = Math.atan2(-ax.w.x, -ax.w.z), hh = clamp(1.05 - (hN.y - A.root.position.y), 0, .9);   // كل ما السرير أوطى بينزل أكتر
    stand(A, t, { dt, x, z, yaw: yA + .25 * p * (V(cos(yA), 0, -sin(yA)).dot(ax.u)), f: .06 + (.35 + .5 * hh) * dn, tilt: (.3 + .75 * hh) * dn, drop: (.07 + .4 * hh) * dn, back: (.1 + .12 * hh) * dn, stance: .13, ahead: { L: .07 * dn, R: -.07 * dn } });
    feet(A); const F = fwd(A), l = left(A), su = l.dot(ax.u) > 0 ? 1 : -1;   // أنهي إيد ناحية راسها
    head(A, n(hN.clone().addScaledVector(ax.u, -.35 * (1 - p)).sub(at(A, 'Head'))), .08 * S((t - T2) / .4), S(t / .4));
    faceSet(A, { smile: 1.05, lid: .22, jaw: 0, sad: 0, mad: 0, kiss: 0 });
    // البطانية: كانت مطبّقة في إيده، بتتفرد على رجليها وبعدين بتتشدّ لحد كتفها
    const C = cloth(B), hold = 1 - S((t - .55) / .5), foot = 1 - curve(t, [[.6, 0], [1.25, 1]]);
    const nA = neck(A), H0 = nA.clone().addScaledVector(F, .32).addScaledVector(UP, -.42);
    C.set = { foot, headK: p, hold, H0, u: ax.u, arc: sin(PI * clamp((t - .6) / .65, 0, 1)) * .22, lift: .12 * S((t - .9) / .4) * (1 - S((t - T2 + .15) / .4)), by: A };
    drape(B, C, ax);
    // إيديه على حرفها طول ما هي بتتشد
    const w = S((t - .1) / .35) * (1 - S((t - T2 - .1) / .35)), q = [C.edge(.05), C.edge(.4)], pull = [];
    for (const s of ['L', 'R']) { const g = s === 'L' ? 1 : -1, near = g * su > 0 ? 0 : 1, sd = mul(l, g), E = q[near], hd = H0.clone().addScaledVector(l, g * .2), T = E.lerp(hd, hold);
      arm(A, s, T, n(mul(F, .75).addScaledVector(UP, -.45).addScaledVector(l, -g * .25)), n(mul(UP, -1).addScaledVector(F, .2)), n(mul(sd, .8).addScaledVector(UP, -.5)), .62, w); if (w > .02 && hold < .6 && A.palm && A.palm(s, q0)) pull.push([near ? .4 : .05, q0.clone().sub(q[near]), w * (1 - hold)]); }
    if (pull.length) C.pull(pull);
    // بعدها: بيمسّد شعرها، أو بيطبطب على كتفها، أو «ششش»
    const s = su > 0 ? 'L' : 'R', g = su, k = curve(t, [[T2 + .15, 0], [T2 + .55, 1], [COVER.end - .75, 1], [COVER.end - .3, 0]]);
    if (k > 0) {
      const sh0 = at(A, s + '_UpperArm'), hair = hN.clone().addScaledVector(UP, .1), near = hair.distanceTo(sh0) < .6;
      if (v === 0 && near) { const st = sin(t * 3.2), P = hN.clone().addScaledVector(ax.u, .06 + .05 * st).addScaledVector(UP, .115 - .02 * Math.abs(st)).addScaledVector(ax.w, .03); arm(A, s, P, n(mul(F, .8).addScaledVector(l, g * .3).addScaledVector(UP, -.15)), mul(UP, -1), n(mul(l, g * .8).addScaledVector(UP, -.4)), .18, k); }
      else if (v < 2) { const wA2 = V(sh0.x - ax.e.x, 0, sh0.z - ax.e.z).dot(ax.u) / ax.len, P = C.top(clamp(wA2 + .08, .5, .93), .12).addScaledVector(UP, .015 + .035 * Math.abs(sin(t * 6))); arm(A, s, P, n(mul(F, .9).addScaledVector(UP, -.1)), mul(UP, -1), n(mul(l, g * .8).addScaledVector(UP, -.4)), .12, k); }
      else { const h = at(A, 'Head'); arm(A, s, h.addScaledVector(F, .135).addScaledVector(UP, -.03), n(mul(UP, 1).addScaledVector(l, -g * .35)), n(mul(l, -g).addScaledVector(F, -.3)), n(mul(l, g * .7).addScaledVector(UP, -.8)), .85, k); faceSet(A, { kiss: .8 * k, smile: .3, lid: .15 }); }
    }
    // هي بتبتسم وهي نايمة
    if (t > 1.6) faceSet(B, { smile: 1.1 * S((t - 1.6) / .6), jaw: 0, ...(B.mode === 'sleep' || B.mode === 'nap' ? { shut: 1 } : { lid: .3 }) });
  }

  /* ---------- القماش ---------- */
  const NX = 18, NZ = 30, cl = new Map(), q0 = V(), q1 = V();
  const plaid = ctx.plaid, matC = new THREE.MeshStandardMaterial({ map: plaid, roughness: .97, side: THREE.DoubleSide });
  function cloth(c) {
    let C = cl.get(c); if (C) return C;
    const G = new THREE.PlaneGeometry(1, 1, NX, NZ), m = new THREE.Mesh(G, matC); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    C = { m, G, P: G.attributes.position.array, T: 0, set: null, H: null }; cl.set(c, C);
    C.edge = w => { const i = clamp(Math.round((w + .5) * NX), 0, NX), k = i * 3; return V(C.P[k], C.P[k + 1], C.P[k + 2]); };
    C.top = (s, w) => { const j = clamp(Math.round((1 - s) * NZ), 0, NZ), i = clamp(Math.round((w + .5) * NX), 0, NX), k = (j * (NX + 1) + i) * 3; return V(C.P[k], C.P[k + 1], C.P[k + 2]); };
    // القماش بيتشد من مكان المسكة: الحرف بيطلع لإيده واللي حواليه بيترفع معاه
    C.pull = L => { for (let j = 0; j <= NZ; j++) { const r = j / NZ, kr = Math.exp(-r * r * 38); if (kr < .01) break; for (let i = 0; i <= NX; i++) { const k = (j * (NX + 1) + i) * 3, wv = i / NX - .5; let sx = 0, sy = 0, sz = 0, sw = 0; for (const [h, d, w] of L) { const g = Math.exp(-((wv - h) ** 2) * 26) * w; sx += d.x * g; sy += d.y * g; sz += d.z * g; sw += g; } const nr = Math.max(1, sw); C.P[k] += sx / nr * kr; C.P[k + 1] += Math.max(sy / nr * kr, -.02); C.P[k + 2] += sz / nr * kr; } } G.attributes.position.needsUpdate = true; G.computeVertexNormals(); };
    return C;
  }
  const drop = c => { const C = cl.get(c); if (C) { scene.remove(C.m); C.G.dispose(); cl.delete(c); } };
  // ارتفاع الجسم عند نقطة: كبسولات على العضم
  const SEG = [['Neck', 'Spine2', .085, .16], ['Spine2', 'Spine', .16, .145], ['Spine', 'Pelvis', .14, .165], ['L_UpperArm', 'L_Forearm', .068, .07], ['R_UpperArm', 'R_Forearm', .068, .07], ['L_Forearm', 'L_Hand', .07, .052], ['R_Forearm', 'R_Hand', .07, .052], ['L_Hand', 'L_Finger2', .055, .06], ['R_Hand', 'R_Finger2', .055, .06], ['L_Thigh', 'L_Calf', .1, .072], ['R_Thigh', 'R_Calf', .1, .072], ['L_Calf', 'L_Foot', .07, .055], ['R_Calf', 'R_Foot', .07, .055], ['L_Foot', 'L_Toe0', .075, .085], ['R_Foot', 'R_Toe0', .075, .085], ['L_UpperArm', 'R_UpperArm', .07, .07]];
  function body(c) { const o = []; let lo = 1e9; for (const [a, b, ra, rb] of SEG) { const p = at(c, a), q = at(c, b); if (!p || !q) continue; o.push([p, q, ra, rb]); lo = Math.min(lo, p.y - ra, q.y - rb); } return { o, lo }; }
  function high(Bd, x, z) { let h = Bd.lo; for (const [a, b, ra, rb] of Bd.o) { const dx = b.x - a.x, dz = b.z - a.z, k = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1e-6), 0, 1), d = Math.hypot(x - a.x - dx * k, z - a.z - dz * k), r = mix(ra, rb, k) + .028, y = mix(a.y, b.y, k); if (d > r + .15) continue; const top = d < r ? y + Math.sqrt(r * r - d * d) : y; const f = d < r ? 1 : 1 - S((d - r) / .15); h = Math.max(h, Bd.lo + (top - Bd.lo) * f); } return h; }
  function drape(c, C, ax) {
    const Bd = body(c), s = C.set, P = C.P, W = .98, len = ax.len + .2, H = new Float32Array((NX + 1) * (NZ + 1));
    const E1 = 1 - .06 / len, sF = s ? s.foot * .5 : 0, sH = s ? mix(.52, E1, s.headK) : E1;
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {   // الصف 0 = حرف الكتف
      const k = j * (NX + 1) + i, r = 1 - j / NZ, a = -.16 + (sF + (sH - sF) * r) * len, wv = (i / NX - .5) * W, x = ax.e.x + ax.u.x * a + ax.w.x * wv, z = ax.e.z + ax.u.z * a + ax.w.z * wv;
      let y = high(Bd, x, z) + .012 + .006 * sin(a * 23 + wv * 17) + .005 * sin(wv * 31 - a * 9);
      let X = x, Z = z;
      if (s) {
        y += s.arc * (1 - r) + s.lift * Math.pow(r, 5); const hk = s.hold; if (hk > 0) { const f = hk * (.35 + .65 * r) + (1 - .65 * (1 - r) - .35 * r) * hk * hk * .35, e = clamp(f, 0, 1), q = s.H0; q0.set(q.x + ax.u.x * (wv * .55) + ax.w.x * -.02, q.y - (1 - r) * .34 + .01 * sin(wv * 20 + r * 9), q.z + ax.u.z * (wv * .55) + ax.w.z * -.02); X = mix(x, q0.x, e); Z = mix(z, q0.z, e); y = mix(y, q0.y, e); }
      }
      P[k * 3] = X; P[k * 3 + 1] = y; P[k * 3 + 2] = Z; H[k] = y;
    }
    // تنعيم مرة واحدة عشان القماش ميبقاش مكسّر
    if (!s || s.hold < .05) for (let j = 1; j < NZ; j++) for (let i = 1; i < NX; i++) { const k = j * (NX + 1) + i; const a = H[k - 1], b = H[k + 1], u = H[k - NX - 1], d = H[k + NX + 1]; P[k * 3 + 1] = Math.max(H[k], Math.max(a, b, u, d) - .022, (H[k] * 2 + a + b + u + d) / 6); }
    C.G.attributes.position.needsUpdate = true; C.G.computeVertexNormals(); C.T = .1;
  }
  // البطانية وهي نايمة: بتتنفّس معاها
  function blanket(c, on, dt) {
    const C0 = cl.get(c), live = C0 && C0.set; if (live) { if (R && now() - R.t0 < COVER.end * 1000 && drawn.has(c)) return; C0.set = null; if (!on) { drop(c); return; } C0.T = 0; }
    if (!on || !c.root.visible || !LIE.has(c.mode) || c._duvet) { if (C0) drop(c); return; }
    if (!c.rb || !c.model) return; const C = cloth(c); if ((C.T -= dt) > 0) return; const ax = lieAxis(c); if (ax) drape(c, C, ax);
  }

  // يقف فين جنب النايمة: أقرب مكان فاضي قدام وسطها، ويقدر يتحرك قد إيه بالطول
  function spot(B, G, from) {
    const ax = lieAxis(B); if (!ax) return null; let best = null, bs = 1e9; const P = (a, w) => [ax.e.x + ax.u.x * a + ax.w.x * w, ax.e.z + ax.u.z * a + ax.w.z * w];
    for (const sg of [1, -1]) for (const w of [.4, .48, .56, .64, .73, .82, .92, 1.02]) for (const a of [.84, .74, .92, .62, .5]) { const [x, z] = P(ax.len * a, sg * w); if (!G.freeAt(x, z)) continue; const s = w * 4 + Math.abs(a - .84) * 2 + .3 * Math.hypot(x - from.x, z - from.z); if (s < bs) { bs = s; best = { x, z, a: ax.len * a, w: sg * w }; } }
    if (!best) return null; let mv = 0; for (const m of [.12, .24, .36]) { const p = P(best.a + m, best.w), q = P(best.a - m, best.w); if (!G.freeAt(...p) || !G.freeAt(...q)) break; mv = m; } return { ...best, mv };
  }

  /* ---------- كل فريم (kitchen.js بيناديها قبل ما يرسم اللي في الإيد) ---------- */
  const M = { feed, give, cover };
  function can(c, r, t) { if (!c || !c.rb || !c.model || !c.root.visible || c._lft || c.path && c.path.length) return false; if (c === ctx.charOf(r.a)) return ['idle', 'feedp', 'give'].includes(c.mode) || r.k === 'give' && t > GIVE.a; return r.k === 'cover' ? LIE.has(c.mode) && !!c.pose : OKB.has(c.mode) && !LIE.has(c.mode); }
  // late: التغطية بتترسم بعد sleep.js عشان النايمة تكون في مكانها على السرير أو الكنبة (قبلها جسمها بيكون لسه واقف، وده اللي كان مطيّر البطانية)
  function draw(dt, late) {
    const r = R, mine = r && (r.k === 'cover') === !!late; if (!late) { if (cup) cup.on = 0; for (const c of ctx.allChars()) { D.fade(c, dt); c._care = 0; c._spoon = null; } }
    if (late && !mine && ![...drawn].some(c => D.of(c).id?.startsWith('cover'))) return; if (!late && r && r.k === 'cover' && [...drawn].some(c => D.of(c).id?.startsWith('cover'))) return;
    const use = new Set();
    if (mine && M[r.k]) {
      const t = (now() - r.t0) / 1000, A = ctx.charOf(r.a), B = ctx.charOf(r.b), LA = r.k === 'give' ? GIVE.a : lenOf(r);
      if (t >= 0 && t < lenOf(r) && can(B, r, t) && (t > LA || can(A, r, t)) && A && A.model && !(r.stop && now() > r.stop)) {
        const X = V(r.x - B.root.position.x, 0, r.z - B.root.position.z), L = X.length(); if (L > .2 && L < 2.2) {
          X.divideScalar(L); const id = r.k + r.t0; for (const c of [A, B]) { if (c === A && t > LA) continue; if (!D.of(c).on || D.of(c).id !== id) { D.begin(c); D.of(c).id = id; } use.add(c); D.save(c); c._care = r.k; }
          M[r.k](r, t, A, B, dt, X, L); for (const c of use) D.keep(c);
        }
      }
    }
    if (r && mine && !use.size && drawn.size && r.a === net.uid && drawn.has(ctx.charOf(r.a)) && now() - r.t0 < lenOf(r) * 1000) { const A = ctx.charOf(r.a); if (!can(A, r, (now() - r.t0) / 1000)) net.set('couple/care', null); }   // مشيت في النص: خلصت
    for (const c of drawn) if (!use.has(c)) { drawn.delete(c); D.end(c); } for (const c of use) drawn.add(c);
    if (cup && !cup.on) { scene.remove(cup.o); cup = null; }
  }

  /* ---------- 🪢 الزقّة: بعد ما المرجيحة نفسها تتحرك (main.js) ---------- */
  const SW = new Set();
  function swing(dt, o) {   // o: {push, sit, th زاوية المرجيحة, ph طورها, amp, spot مكان الكرسي وهو واقف, dir ناحية اللي بيزق, fresh, free}
    const P = o.push, B = o.sit; const live = P && B && P.rb && P.model && P.root.visible; for (const c of [...SW]) if (!live || (c !== P && c !== B)) { SW.delete(c); D.end(c); }
    if (!live) return; const q = angd(o.ph - PI / 2), cyc = Math.floor((o.ph0 + PI / 2) / (2 * PI)), v = ((cyc * 7) % 5 + 5) % 5, on = o.fresh, max = 1.9 * sin(o.A), X = o.dir;
    for (const c of [P, B]) { if (!SW.has(c)) { SW.add(c); D.begin(c); D.of(c).id = 'sw'; D.of(c).tt = 0; } D.save(c); } const s = D.of(P); s.tt += dt; s.on2 = mix(s.on2 ?? 0, on ? 1 : 0, Math.min(1, dt * 3)); const w0 = s.on2;
    let d = Math.max(.72, max + .47); while (d > .72 && o.free && !o.free(o.spot.x + X.x * d, o.spot.z + X.z * d)) d -= .12; s.d = mix(s.d ?? d, d, Math.min(1, dt * 1.6));
    const big = v === 3 ? 1.3 : 1, adv = curve(q, [[-1.1, 0], [-.1, -.05], [.75, .13 * big], [1.7, 0]]) * w0, f = curve(q, [[-1.3, 0], [-.15, -.07], [.55, .2 * big], [1, .22 * big], [1.9, 0]]) * w0;
    stand(P, s.tt, { dt, x: o.spot.x + X.x * (s.d - adv), z: o.spot.z + X.z * (s.d - adv), yaw: Math.atan2(-X.x, -X.z), f: f + .03, drop: .03 * w0 + .02 * S(1 - Math.abs(q) / 1.2) * w0, ahead: { L: .13, R: -.12 }, stance: .12 });
    feet(P); const F = fwd(P), l = left(P), bk = fwd(B).negate(), nP = neck(P), hs = curve(q, [[-1.4, 0], [-.35, 1], [.82, 1], [1.35, 0]]) * w0, tc = curve(q, [[-.5, 0], [-.08, 1], [.8, 1], [1.15, 0]]);
    head(P, look(P, B), 0, S(s.tt / .4)); faceSet(P, { smile: 1.2, jaw: v === 3 && q > 0 && q < 1.6 ? .45 : .05, lid: .1 });
    for (const sd of ['L', 'R']) { const g = sd === 'L' ? 1 : -1, sh = at(P, sd + '_UpperArm'), rd = sh.clone().addScaledVector(F, .27).addScaledVector(l, -g * .05).addScaledVector(UP, -.17), T = onBody(B, 'Spine1', .55, n(V().copy(bk).addScaledVector(l, g * .42)), .006) || rd;
      const reach = T.distanceTo(sh), k = tc * (1 - S((reach - .56) / .08)), fw = sh.clone().addScaledVector(F, .45).addScaledVector(l, -g * .04).addScaledVector(UP, -.12);
      const H = rd.clone().lerp(fw, S((q - .3) / .7) * (1 - S((q - 1.2) / .6))).lerp(T, k);
      arm(P, sd, H, n(mul(UP, 1).addScaledVector(F, .35)), n(mul(F, 1).addScaledVector(UP, .1)), n(mul(l, g).addScaledVector(UP, -.8)), .12, Math.max(.35 * w0, hs) * S(s.tt / .4)); }
    // هي: بتضحك وهي طالعة، وبتبص له من فوق كتفها كل شوية
    const up = clamp((o.A - .3) / .3, 0, 1), lk = v === 1 ? curve(q, [[-1.5, 0], [-.6, 1], [.4, 1], [1.2, 0]]) : 0, Fb = fwd(B), lb = left(B), hd = n(V().copy(Fb).addScaledVector(UP, .12 + .22 * sin(o.ph + 1.2) * up).addScaledVector(lb, lk * 1.5)); if (lk > 0) spine(B, 0, 0, .25 * lk);
    head(B, hd, 0, S(s.tt / .5)); faceSet(B, { smile: 1.2 + .6 * up, jaw: up * (.3 + .3 * Math.max(0, sin(o.ph + 2))), lid: .15 + .2 * up, sad: 0, mad: 0 }); D.keep(P); D.keep(B);
  }

  return { draw, blanket, swing, spot, on: c => !!c._care, get rec() { return R; }, start: (k, o) => net.set('couple/care', { k, v: window.__careV ?? Math.floor(Math.random() * 3), t0: now() + 120, ...o }), stop: () => { if (R) net.set('couple/care', null); }, len: lenOf };
}
