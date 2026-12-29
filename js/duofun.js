// 😜 الهزار بجسمين (نسخة 203، طلب محمد: «مفيش ولا حركة منهم واقعية»): الزقّة بترجّعها خطوة، والزغزغة بتلوّيها من الضحك، والشدّة بتميّل راسها.
// fight.js بيقرر مين عمل إيه وإمتى، وهنا شكل الحركة نفسها للجسمين من نفس الوقت. كل حركة ليها 3 أشكال (F.k).
import * as THREE from 'three';
import { UP, clamp, S, mix, curve, angd, fwd, left, at, spine, hips, shrug, head, look, arm, armIn, place, front, onBody, faceSet } from './duorig.js?v=237';
import { initDuo } from './duo.js?v=237';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sin = Math.sin, cos = Math.cos;
const mul = (a, k) => V().copy(a).multiplyScalar(k);
export const LEN = { push: [2.7, 2.7, 2.5], tap: [2.3, 2.6, 2.7], hair: [2.8, 2.9, 2.8], spin: [3.4, 4.1, 4.1] };
export const NEAR = { push: .72, tap: .7, hair: .6, spin: .74, tickle: .62 };
const veil = c => /rb_f_5/.test(c.modelName || '');

export function initFunMoves(ctx) {
  const D = initDuo(ctx);
  // وقفة: مكان الجسم وميله، والرجل بتخطي لوحدها. القاعد على الكنبة بيتحرك من وسطه بس
  function stand(c, t, o) {
    const s = D.of(c), sit = !!c.pose;
    if (!sit) {
      const e = S(t / .32), y = S(t / .4);
      place(c, { x: mix(s.p0.x, o.x, e), z: mix(s.p0.z, o.z, e), yaw: s.p0.y + angd(o.yaw - s.p0.y) * y + (o.spin || 0), drop: .006 + (o.drop || 0), sway: o.sway || 0, back: o.back || 0 });
      s.steps.update(o.dt, { stance: o.stance || .1, th: o.th || .07, dur: o.dur || 0, toe: .16, ahead: o.ahead });
      if (o.roll) hips(c, o.roll);
    }
    spine(c, (o.f || 0) * (sit ? .7 : 1), o.s || 0, o.w || 0);
  }
  // اللي قدامه قاعد: بيفضل واقف مكانه (مبيطلعش على الكنبة) وبينزل له بوسطه وركبه
  function bow(A, t, o) { const R = o.R, on = o.on; stand(A, t, { ...o, x: R.x + Math.sin(R.th) * R.L, z: R.z + Math.cos(R.th) * R.L, drop: (o.drop || 0) + .07 * on, back: (o.back || 0) + .02 * on, f: (o.f || 0) + (.36 + .5 * clamp((R.L - .55) / .4, 0, 1)) * on, stance: .13 }); }
  const feet = c => { if (!c.pose) D.of(c).steps.apply(); };
  const n = v => v.normalize();
  // الإيد مرتاحة على الوسط / على البُق / بتدعك دراعها
  function onHip(c, s, w) { const l = left(c), F = fwd(c), g = s === 'L' ? 1 : -1, d = n(mul(l, g).addScaledVector(F, .12)), P = onBody(c, 'Spine', .25, d, .012); if (P) arm(c, s, P, n(V().copy(F).addScaledVector(l, -g * .35).addScaledVector(UP, -.55)), d.clone().negate(), n(mul(l, g).addScaledVector(F, -.75)), .25, w); }
  function onMouth(c, s, w) { const h = at(c, 'Head'), F = fwd(c), l = left(c), g = s === 'L' ? 1 : -1; arm(c, s, h.addScaledVector(F, .125).addScaledVector(UP, -.005), n(mul(l, -g).addScaledVector(UP, .75).addScaledVector(F, -.1)), F.clone().negate(), n(mul(l, g * .5).addScaledVector(UP, -1).addScaledVector(F, .3)), .22, w); }
  function rubArm(c, s, w, t) { const o = s === 'L' ? 'R' : 'L', F = fwd(c), l = left(c), g = s === 'L' ? 1 : -1, a = at(c, o + '_UpperArm'), b = at(c, o + '_Forearm'); arm(c, s, a.lerp(b, .4 + .16 * sin(t * 8)).addScaledVector(F, .05).addScaledVector(l, -g * .03), n(mul(l, -g).addScaledVector(F, -.15).addScaledVector(UP, .15)), n(mul(l, g * .4).addScaledVector(F, -1)), n(mul(l, g * .35).addScaledVector(UP, -1).addScaledVector(F, .4)), .3, w); }
  const giggle = (t, a = 1) => a * (.022 * sin(t * 21) + .014 * sin(t * 13.7));   // رعشة الضحك في الصدر
  const laugh = (t, w) => ({ smile: .7 + 1.1 * w, jaw: w * (.44 + .26 * Math.abs(sin(t * 9))), lid: .4 * w, shut: 0, sad: 0, mad: 0 });

  /* ---------- 🤭 الزقّة ---------- */
  function push(R, v, t, A, B, dt, X) {
    const one = v === 2, H = .5, bd = Math.min(R.bd ?? .42, one ? .26 : .42), imp = curve(t, [[H - .03, 0], [H + .1, 1], [H + .5, .5], [H + .9, 0]]), g1 = R.s || 1, sh1 = one ? g1 : 0;
    const back = curve(t, [[H - .02, 0], [H + .2, bd * .55], [H + .55, bd]]), adv = curve(t, [[.2, -.03], [H, .17], [1.2, .1], [1.8, .06]]), yB = R.th, l0 = V(cos(yB), 0, -sin(yB)), sB = B.pose ? 0 : 1;
    stand(B, t, { dt, x: R.x - X.x * back, z: R.z - X.z * back, yaw: yB - sh1 * .5 * imp, drop: .05 * imp, back: -.05 * imp, f: curve(t, [[H - .03, 0], [H + .05, .07], [H + .2, -.3], [H + .55, .17], [H + .95, .02]]) + (v === 1 ? giggle(t, S((t - 1.3) / .3)) : 0), w: -sh1 * .4 * imp, s: 0, dur: .24, th: .06, stance: .1 + .03 * imp });
    stand(A, t, { dt, x: R.x + X.x * (R.L - adv), z: R.z + X.z * (R.L - adv), yaw: yB + Math.PI, drop: .02 * S(t / .3) * (1 - S((t - 1.2) / .5)), f: curve(t, [[0, 0], [.28, -.1], [H, .17], [H + .25, .1], [H + .8, -.02], [1.7, -.06], [2.4, 0]]) + giggle(t, S((t - 1.1) / .3) * .8), w: one ? g1 * curve(t, [[.1, 0], [.3, -.25], [H, .3], [1, 0]]) : 0, ahead: { L: 0, R: .12 * S((t - .25) / .2) }, dur: .26 });
    feet(A); feet(B);
    // راسها بتتأخر عن جسمها وبعدين ترجع، وعينيها بتوسع
    head(B, n(look(B, A).addScaledVector(UP, curve(t, [[H - .02, 0], [H + .07, -.55], [H + .28, .35], [H + .6, -.18], [H + .95, 0]]))), v === 0 ? .14 * S((t - 1.5) / .3) : 0, S(t / .3)); head(A, look(A, B), v === 0 ? -.12 * S((t - 1.4) / .3) : 0, S(t / .25));
    faceSet(B, t < H ? { smile: .4, lid: 0 } : t < 1.35 ? { jaw: .72 * (1 - S((t - 1) / .35)), smile: .2, sad: .6, lid: 0, wide: 1, mad: 0 } : v === 0 ? { smile: .8, mad: 1, lid: .15 } : laugh(t, 1)); faceSet(A, t < H ? { smile: .85, lid: .15, mad: .25 } : laugh(t, .7));
    // إيديه: مفرودة على كتافها، بتزق وتكمّل معاها لحد ما تبعد
    const F = fwd(A), l = left(A), k = curve(t, [[.26, 0], [H, 1], [H + .16, 1], [H + .42, .25]]), w = curve(t, [[0, 0], [.24, 1], [H + .3, 1], [H + .75, 0]]), sg = S((t - 1.35) / .35) * (1 - S((t - 2.25) / .4));
    for (const s of ['L', 'R']) {
      const g = s === 'L' ? 1 : -1, sh = at(A, s + '_UpperArm'), use = !one || g === g1; if (!use && !sg) continue;
      const os = g > 0 ? 'R' : 'L', q = at(B, os + '_UpperArm').addScaledVector(X, .075).addScaledVector(UP, -.045).addScaledVector(l, -g * .025), rd = sh.clone().addScaledVector(F, .2).addScaledVector(UP, -.13).addScaledVector(l, -g * .03);
      if (use && w > 0) arm(A, s, rd.lerp(q, k), n(V().copy(UP).addScaledVector(F, .28)), n(V().copy(F).addScaledVector(UP, .1)), n(mul(l, g).addScaledVector(UP, -.9)), .12, w);
      // «ماعملتش حاجة»: كفوفه مفتوحة لفوق وكتافه مرفوعة
      if (v === 0 && sg > 0) { shrug(A, s, .22 * sg); arm(A, s, sh.addScaledVector(F, .2).addScaledVector(l, g * .24).addScaledVector(UP, -.27), n(mul(l, g).addScaledVector(F, .75).addScaledVector(UP, .1)), UP.clone(), n(mul(l, g * .3).addScaledVector(UP, -1).addScaledVector(F, -.4)), .2, sg); }
    }
    if (v === 1 && sg > 0) onMouth(A, 'R', sg);
    // هي: دراعاتها بتطير عشان تتوازن، وبعدها إيديها في وسطها أو بتدعك كتفها
    const fl = curve(t, [[H, 0], [H + .16, 1], [H + .5, .85], [H + .85, 0]]), Fb = fwd(B), lb = left(B), en = S((t - 1.4) / .35) * (1 - S((t - (LEN.push[v] - .5)) / .4)) * (0 + 1);
    for (const s of ['L', 'R']) {
      const g = s === 'L' ? 1 : -1, sh = at(B, s + '_UpperArm');
      if (fl > .01 && sB) arm(B, s, sh.addScaledVector(Fb, .24 + .05 * sin(t * 9 + g)).addScaledVector(lb, g * .3).addScaledVector(UP, -.12 + .1 * sin(t * 11 + g * 1.4)), n(V().copy(Fb).addScaledVector(lb, g * .8).addScaledVector(UP, .25)), n(V().copy(UP).negate().addScaledVector(Fb, .5)), n(mul(lb, g * .6).addScaledVector(UP, -1)), .1, fl);
      if (en > 0 && v === 0 && sB) onHip(B, s, en);
    }
    if (en > 0 && v === 1) onMouth(B, 'L', en); if (en > 0 && v === 2) rubArm(B, g1 > 0 ? 'L' : 'R', en, t);
  }

  /* ---------- 👊 خبطة على الكتف ---------- */
  const jab = (t, h) => ({ c: curve(t, [[h - .4, 0], [h - .16, 1], [h - .1, 1], [h, 0]]), p: curve(t, [[h - .14, 0], [h, 1], [h + .07, 1], [h + .34, 0]]), w: curve(t, [[h - .42, 0], [h - .2, 1], [h + .14, 1], [h + .5, 0]]), r: curve(t, [[h - .02, 0], [h + .1, 1], [h + .3, .6], [h + .7, 0]]) });
  function punch(A, B, g, j, l, F) {   // قبضة إيد A (g) في دراع B
    const s = g > 0 ? 'L' : 'R', o = g > 0 ? 'R' : 'L', sh = at(A, s + '_UpperArm'), u = at(B, o + '_UpperArm'), e = at(B, o + '_Forearm'), hit = u.lerp(e, .3).addScaledVector(l, g * .045).addScaledVector(F, -.03), rd = sh.clone().addScaledVector(F, .1 - .1 * j.c).addScaledVector(l, g * (.06 + .05 * j.c)).addScaledVector(UP, -.2 + .03 * j.c);
    arm(A, s, rd.lerp(hit, j.p), n(V().copy(F).addScaledVector(l, -g * .45 * j.p).addScaledVector(UP, .1)), n(mul(l, -g * (1 - j.p * .6)).addScaledVector(UP, -j.p)), n(mul(l, g).addScaledVector(UP, -.55).addScaledVector(F, -.4)), .95, j.w);
  }
  function tap(R, v, t, A, B, dt, X) {
    const g = R.s || 1, T = v === 1 ? [.5, .92] : [.5], C = v === 2 ? 1.35 : 0, J = T.map(h => jab(t, h)), r = Math.max(...J.map(j => j.r)), cj = J.reduce((a, j) => a + j.p - j.c * .8, 0), q = C ? jab(t, C) : null, qr = q ? q.r : 0, qp = q ? q.p - q.c * .8 : 0, y = R.th, lB = V(cos(y), 0, -sin(y)), mv = -g * -1;
    // دراعها اللي اتخبط: لو إيده الشمال (g=1) يبقى دراعها اليمين، فبتتهز ناحية شمالها
    const st = .07 * S((t - .5) / .4);
    stand(B, t, { dt, x: R.x + lB.x * g * st, z: R.z + lB.z * g * st, yaw: y + g * .12 * r, sway: g * .03 * r, drop: .012 * r, f: .05 * r - .03 * qp, s: g * .13 * r, w: g * .26 * r - g * .25 * qp, dur: .28 });
    (B.pose ? bow : stand)(A, t, { dt, R, on: S(t / .45) * (1 - S((t - (LEN.tap[v] - .55)) / .5)), x: R.x + X.x * (R.L - .06 * S(t / .4)), z: R.z + X.z * (R.L - .06 * S(t / .4)), yaw: y + Math.PI, f: .03 + .05 * cj - .05 * qr, w: -g * .24 * cj + g * .2 * qr, s: g * .1 * qr, sway: g * .025 * qr, ahead: { L: 0, R: .05 } });
    feet(A); feet(B); head(A, look(A, B), 0, S(t / .25)); const ow = curve(t, [[.5, 0], [.58, 1], [1.15, .35], [1.5, 0]]);
    head(B, n(look(B, A).lerp(n(at(B, (g > 0 ? 'R' : 'L') + '_UpperArm').sub(at(B, 'Head'))), .5 * ow * (q ? .3 : 1))), g * .12 * r, S(t / .3));
    faceSet(B, t < .48 ? { smile: .4 } : t < 1.2 ? { jaw: .6 * ow, sad: .8 * ow, lid: .5 * ow, smile: .25, mad: 0 } : q ? { smile: .9, mad: .5, lid: .1 } : { smile: .8, mad: .9, lid: .12, jaw: 0 }); faceSet(A, qr > .1 ? { jaw: .6 * qr, smile: 1.2, lid: .45 * qr } : laugh(t, S((t - .7) / .3) * .7));
    const F = fwd(A), l = left(A); for (const j of J) if (j.w > .01) punch(A, B, g, j, l, F);
    const Fb = fwd(B), lb = left(B); if (q && q.w > .01) punch(B, A, -g, q, lb, Fb);
    const last = T[T.length - 1], L = LEN.tap[v]; if (!q) rubArm(B, g > 0 ? 'L' : 'R', curve(t, [[last + .15, 0], [last + .45, 1], [L - .65, 1], [L - .25, 0]]), t); else rubArm(A, g > 0 ? 'R' : 'L', curve(t, [[C + .15, 0], [C + .42, 1], [L - .5, 1], [L - .15, 0]]), t);
  }

  /* ---------- 😝 شد الشعر / الودن / لخبطة الشعر ---------- */
  function hair(R, v, t, A, B, dt, X) {
    const f = B.g === 'f', ruf = v === 1 || veil(B), g = R.s || 1, y = R.th, lB = V(cos(y), 0, -sin(y)), L = LEN.hair[v], reach = curve(t, [[.05, 0], [.55, 1], [1.7, 1], [2.05, 0]]), tug = ruf ? 0 : (v === 2 ? curve(t, [[.6, 0], [.78, 1], [1.5, .85], [1.75, 0]]) : curve(t, [[.6, 0], [.74, 1], [.92, .25], [1.06, 1], [1.45, .6], [1.7, 0]])), rub = ruf ? curve(t, [[.5, 0], [.65, 1], [1.5, 1], [1.75, 0]]) : 0;
    const dA = mix(R.L, ruf ? .43 : R.L - .05, S(t / .4) * (1 - S((t - 1.95) / .5)));
    const sd = -g;   // إيده g بتروح لناحية راسها اللي قصادها (شمال اللي قدامك يمينك)
    const bend = tug * (f ? .16 : .24), k = v === 2 ? 1 : .6;
    stand(B, t, { dt, x: R.x + X.x * .05 * tug + lB.x * sd * .05 * tug, z: R.z + X.z * .05 * tug + lB.z * sd * .05 * tug, yaw: y, drop: .02 * tug + .025 * rub, f: .06 * tug + .15 * rub, s: sd * bend * k, w: 0, sway: sd * .02 * tug });
    (B.pose ? bow : stand)(A, t, { dt, R, on: S(t / .45) * (1 - S((t - (LEN.hair[v] - .75)) / .5)), x: R.x + X.x * dA, z: R.z + X.z * dA, yaw: y + Math.PI, f: (ruf ? .1 : .06) * reach + giggle(t, S((t - 1.1) / .3) * .6), w: -g * .12 * reach, ahead: { L: g > 0 ? .06 : 0, R: g > 0 ? 0 : .06 } });
    feet(A); feet(B); head(A, look(A, B), -g * .06, S(t / .25));
    const osc = sin(t * 15) * rub, h0 = n(look(B, A).addScaledVector(lB, sd * .3 * tug).addScaledVector(UP, -.3 * rub - (f ? -.15 : .1) * tug)); head(B, h0, sd * (.36 * tug) + .13 * osc, S(t / .3)); for (const s of ['L', 'R']) shrug(B, s, .16 * rub + .1 * tug);
    const ow = Math.max(tug, rub); faceSet(B, t < .55 ? { smile: .4 } : t < 1.75 ? (ruf ? { shut: 1, smile: 1.7, jaw: .35 } : { lid: .55 * tug, jaw: .62 * tug, sad: .8 * tug, smile: .3, shut: tug > .9 && !f ? 1 : 0 }) : { smile: .8, mad: 1, lid: .12 }); faceSet(A, laugh(t, S((t - .7) / .3) * .8));
    // إيده
    const F = fwd(A), l = left(A), Fb = fwd(B), lb = left(B), s = g > 0 ? 'L' : 'R', H = at(B, 'Head'), sh = at(A, s + '_UpperArm'); let T, fi, pa, gr;
    if (ruf) { T = H.clone().addScaledVector(UP, veil(B) ? .185 : .175).addScaledVector(lb, .05 * osc).addScaledVector(Fb, .01 + .025 * cos(t * 11) * rub); fi = n(V().copy(F).addScaledVector(UP, -.12).addScaledVector(l, .25 * osc)); pa = UP.clone().negate(); gr = .22 + .14 * osc; }
    else if (f) { T = H.clone().addScaledVector(lb, sd * (.092 + .055 * tug)).addScaledVector(Fb, -.085 + .045 * tug).addScaledVector(UP, .035 - .05 * tug); fi = n(V().copy(F).addScaledVector(l, -g * .25).addScaledVector(UP, .05)); pa = n(mul(lb, -sd).addScaledVector(UP, .1)); gr = mix(.2, .85, S((t - .5) / .1)); }
    else { T = H.clone().addScaledVector(lb, sd * (.092 + .04 * tug)).addScaledVector(Fb, .0).addScaledVector(UP, .015 + .02 * tug); fi = n(V().copy(F).addScaledVector(UP, .35)); pa = n(mul(lb, -sd)); gr = mix(.2, .8, S((t - .5) / .1)); }
    arm(A, s, sh.addScaledVector(F, .22).addScaledVector(l, g * .05).addScaledVector(UP, -.05).lerp(T, S((t - .1) / .42)), fi, pa, n(mul(l, g).addScaledVector(UP, -.55)), gr, reach);
    // إيدها: بتطلع تمسك معصمه وبتزقه لبرّه
    const wr = at(A, s + '_Hand'), bs = sd > 0 ? 'L' : 'R', gb = sd > 0 ? 1 : -1, cg = curve(t, [[.75, 0], [1.1, 1], [1.95, 1], [2.25, 0]]), away = S((t - 1.68) / .3);
    arm(B, bs, wr.clone().addScaledVector(lb, gb * .025).addScaledVector(UP, -.02 * away), n(V().copy(UP).addScaledVector(Fb, .35).addScaledVector(lb, -gb * .5)), n(V().copy(Fb).addScaledVector(lb, -gb * .5)), n(mul(lb, gb).addScaledVector(UP, -.7)), .55, cg);
    if (ruf) { const o = bs === 'L' ? 'R' : 'L', go = -gb, w2 = curve(t, [[1.0, 0], [1.3, 1], [1.75, 1], [2, 0]]), fixH = curve(t, [[2, 0], [2.25, 1], [2.6, 1], [2.85, 0]]);
      if (w2 > 0) arm(B, o, wr.clone().addScaledVector(lb, go * .05).addScaledVector(UP, -.05), n(V().copy(UP).addScaledVector(Fb, .4).addScaledVector(lb, -go * .4)), n(V().copy(Fb).addScaledVector(lb, -go * .4)), n(mul(lb, go).addScaledVector(UP, -.7)), .5, w2);
      // وبتظبّط شعرها (أو طرحتها) بعد ما يسيبها
      if (fixH > 0) { const q = curve(t, [[2.2, 0], [2.6, 1]]); arm(B, o, at(B, 'Head').addScaledVector(lb, go * .1).addScaledVector(UP, .13 - .15 * q).addScaledVector(Fb, .02), n(V().copy(UP).addScaledVector(Fb, -.5)), mul(lb, -go), n(mul(lb, go).addScaledVector(UP, -.4)), .15, fixH); } }
    else { const rubH = curve(t, [[2, 0], [2.25, 1], [L - .35, 1], [L, 0]]); if (rubH > 0) arm(B, bs, at(B, 'Head').addScaledVector(lb, gb * .105).addScaledVector(UP, .03 + .02 * sin(t * 9)).addScaledVector(Fb, f ? -.04 : 0), n(V().copy(UP).addScaledVector(Fb, -.45)), mul(lb, -gb), n(mul(lb, gb).addScaledVector(UP, -.4)), .2, rubH * (cg > .5 ? 0 : 1)); }
  }

  /* ---------- 💫 يمسك إيدها ويلفّها ---------- */
  function spin(R, v, t, A, B, dt, X) {
    const N = v === 1 ? 2 : 1, t0 = .85, t1 = t0 + (N === 2 ? 1.75 : 1.15), k = S((t - t0) / (t1 - t0)), up = curve(t, [[.5, 0], [t0 + .05, 1], [t1 - .12, 1], [t1 + .3, 0]]), L = LEN.spin[v], y = R.th, after = t - t1, pull = v === 2 ? curve(t, [[t1 - .1, 0], [t1 + .5, 1], [L - .7, 1], [L, 0]]) : 0, diz = v === 2 ? 0 : curve(t, [[t1 - .05, 0], [t1 + .2, 1], [L - .5, .35], [L, 0]]);
    const d = mix(mix(R.L, .66, S(t / .6)), front(A) + front(B) + .03, pull), lB = V(cos(y), 0, -sin(y)), wob = diz * (N === 2 ? 1.25 : 1), turning = k > .02 && k < .98;
    stand(A, t, { dt, x: R.x + X.x * R.L, z: R.z + X.z * R.L, yaw: y + Math.PI, f: .04 * pull + giggle(t, diz * .7), w: .08 * up, sway: .015 * sin(t * 2) * pull });
    stand(B, t, { dt, x: R.x + X.x * (R.L - d) + lB.x * (.05 * sin(after * 4.4) * wob - .04 * up), z: R.z + X.z * (R.L - d) + lB.z * (.05 * sin(after * 4.4) * wob - .04 * up), yaw: y, spin: -Math.PI * 2 * N * k, drop: .015 + .02 * sin(k * Math.PI), f: .05 * wob * sin(after * 3.1) + giggle(t, diz), s: .13 * sin(after * 4.4 + .5) * wob, w: 0, dur: turning ? .19 : .3, th: turning ? .06 : .08, stance: turning ? .075 : .1 + .03 * wob, sway: .012 * sin(t * 2) * pull });
    feet(A); const lk = look(B, A), F = fwd(B), l = left(B), b = lk.dot(F);
    head(A, look(A, B), .06 * pull, S(t / .25)); head(B, n(lk.lerp(V().copy(F).addScaledVector(l, .35 * sin(after * 3.7)), .4 * wob)), .22 * sin(after * 4.4 + 1.2) * wob, S(t / .3) * (turning ? clamp((b + .35) / .5, 0, 1) : 1)); feet(B);
    faceSet(A, pull > .5 ? { smile: 1.3, lid: .15 } : laugh(t, .5)); faceSet(B, wob > .3 ? { ...laugh(t, 1), lid: .45 } : { smile: 1.5, jaw: turning ? .45 : .1, lid: .15 });
    // الإيدين الممسوكة: شماله ويمينها
    const Fa = fwd(A), la = left(A), sA = at(A, 'L_UpperArm'), sB = at(B, 'R_UpperArm'), hd = at(B, 'Head'), J = sA.clone().add(sB).multiplyScalar(.5); J.y = Math.min(sA.y, sB.y) - .3; const JU = V(hd.x, hd.y + .29, hd.z).lerp(V(sA.x, hd.y + .29, sA.z), .28); const JP = sA.clone().addScaledVector(Fa, .2).addScaledVector(la, .22).addScaledVector(UP, -.12); J.lerp(JP, pull).lerp(JU, up);
    const wA = S((t - .1) / .4) * (1 - S((t - (L - .4)) / .4)), wB = S((t - .28) / .35) * (1 - S((t - (L - .45)) / .4));
    arm(A, 'L', J.clone().addScaledVector(Fa, -.012), n(mul(Fa, .8).addScaledVector(la, .2).addScaledVector(UP, .25 + .4 * up)), n(mul(UP, .8 - .3 * up).addScaledVector(la, -.5).addScaledVector(Fa, .5 * up)), n(mul(la, .6).addScaledVector(UP, -1)), .5, wA);
    arm(B, 'R', J.clone().addScaledVector(Fa, .012), n(mul(Fa, -.7).addScaledVector(UP, .1 + .7 * up)), n(mul(UP, -.8).addScaledVector(Fa, -.55 * up)), n(mul(l, -.7).addScaledVector(UP, -.8 + .9 * up)), .5, wB);
    // إيده التانية: بتسندها وهي دايخة، أو على ضهرها في الحضن الصغير
    const bk = fwd(B).negate(), hold = Math.max(pull, diz > .05 ? S((t - t1) / .25) * (1 - S((t - (L - .5)) / .4)) : 0);
    if (hold > 0) { const d2 = pull > 0 ? n(V().copy(bk).addScaledVector(la, -.4)) : null, T = pull > 0 ? onBody(B, 'Spine1', .5, d2) : at(B, 'L_UpperArm').lerp(at(B, 'L_Forearm'), .55).addScaledVector(left(B), .05); arm(A, 'R', T, pull > 0 ? n(V().copy(la).addScaledVector(UP, .25).addScaledVector(bk, .2)) : n(V().copy(Fa).addScaledVector(UP, .2)), pull > 0 ? d2.clone().negate() : n(mul(la, 1)), n(mul(la, -1).addScaledVector(UP, -.6)), .25, hold); }
    // إيدها التانية: طايرة على جنبها وهي بتلف، وعلى جبينها لو دايخة، أو على كتفه
    const own = at(B, 'L_UpperArm'), sp = curve(t, [[t0 - .1, 0], [t0 + .25, 1], [t1 - .1, 1], [t1 + .2, 0]]);
    if (sp > 0) arm(B, 'L', own.clone().addScaledVector(l, .3).addScaledVector(F, .1).addScaledVector(UP, -.3), n(mul(l, 1).addScaledVector(UP, -.35)), n(mul(UP, -1).addScaledVector(F, .2)), n(mul(l, .6).addScaledVector(F, -.6).addScaledVector(UP, -.5)), .12, sp);
    if (pull > 0) arm(B, 'L', at(A, 'R_UpperArm').addScaledVector(UP, .062).addScaledVector(Fa, .005), n(mul(Fa, -1).addScaledVector(la, .2)), mul(UP, -1), n(mul(l, 1).addScaledVector(UP, -.7)), .25, pull);
    else if (diz > .05) { const w = S((t - t1 - .15) / .3) * (1 - S((t - (L - .55)) / .35)); arm(B, 'L', at(B, 'Head').addScaledVector(F, .11).addScaledVector(UP, .1).addScaledVector(l, .03), n(mul(l, -1).addScaledVector(UP, .5)), F.clone().negate(), n(mul(l, .8).addScaledVector(UP, -.6)), .2, w); }
  }

  /* ---------- 😂 الزغزغة ---------- */
  function tickle(R, v, t, A, B, dt, X) {
    const bkd = !!R.bk, y = R.th, on = S((t - .35) / .35), out = 1 - S((t - 9.3) / .5), I = on * out * (.72 + .28 * sin(t * 1.45 + 1) * sin(t * .8)), lB = V(cos(y), 0, -sin(y)), m = R.bd ?? .3;
    // بتهرب لورا وعلى الجنب وهو وراها، والرجل بتخطي معاها
    const run = bkd ? -1 : 1, bk = m * (.5 + .5 * sin(t * .55 - 1.2)) * on * run, lt = Math.min(.14, m * .5) * sin(t * .9) * on, x = R.x - X.x * bk + lB.x * lt, z = R.z - X.z * bk + lB.z * lt;
    const yB = bkd ? y + Math.PI : y, sdw = sin(t * 3.3) * .6 + sin(t * 5.1 + 1) * .4, tw = sin(t * 2.4 + .6) * .6 + sin(t * 4.3) * .4, fold = .55 + .45 * sin(t * 1.9 + .4), g0 = bkd ? .22 : .16;
    stand(B, t, { dt, x, z, yaw: yB + .16 * tw * I, drop: (.045 + .05 * fold) * I, sway: .055 * sdw * I, back: bkd ? 0 : .04 * I, f: (g0 + .4 * fold - (bkd ? 0 : .06)) * I + giggle(t, I), s: .32 * sdw * I, w: .34 * tw * I, dur: .22, th: .055, stance: .085, roll: .06 * sdw * I });
    const d = bkd ? front(A) + .1 + .07 : mix(R.L, .56, S(t / .5));
    (B.pose ? bow : stand)(A, t, { dt, R, on: on * out, x: x + X.x * d, z: z + X.z * d, yaw: y + Math.PI, drop: .05 * I + .02 * fold * I, f: (bkd ? .2 : .2) * on + .08 * fold * I + giggle(t, .5 * I), s: (bkd ? .1 : -.07) * sdw * I, w: .08 * tw * I, dur: .24, th: .07 });
    feet(A);
    const Fb = fwd(B), lb = left(B), Fa = fwd(A), la = left(A);
    head(B, n(V().copy(Fb).addScaledVector(UP, (.55 - 1.1 * fold) * I).addScaledVector(lb, .45 * tw * I)), (.26 * sin(t * 3.7) + .1 * sin(t * 6.1)) * I, S(t / .35)); feet(B);
    if (bkd) head(A, n(V().copy(Fa).addScaledVector(la, .3).addScaledVector(UP, -.12)), -.2, on * .9); else head(A, n(look(A, B).addScaledVector(UP, .1)), .08 * sin(t * 2.2), S(t / .3));
    faceSet(B, on < .2 ? { smile: .5 } : { smile: 1.9, jaw: (.5 + .35 * Math.abs(sin(t * 8.3))) * (.5 + .5 * I), shut: sin(t * 1.3) > -.75 ? 1 : 0, lid: .5, sad: .2, mad: 0 }); faceSet(A, laugh(t, .75));
    const W = D.of(A).kk ||= { L: 0, R: 0 };
    for (const s of ['L', 'R']) {
      const g = s === 'L' ? 1 : -1, sh = at(A, s + '_UpperArm'), hop = Math.floor(t * 1.15 + (g > 0 ? .5 : 0)) % 3, hi = v === 2 && !bkd && (hop === 1), wig = sin(t * 23 + g * 1.3), walk = sin(t * 5.3 + g * 2);
      // كل إيد بتنط من مكان لمكان: الوسط، جنب البطن، تحت الدراع
      const side = la.dot(lb) * g > 0 ? 1 : -1, dir = n(mul(lb, side).addScaledVector(Fb, (bkd ? .75 : .32) + .12 * walk)), T = onBody(B, hi ? 'Spine2' : bkd ? 'Spine' : 'Spine1', hi ? .15 : bkd ? clamp(.6 + .3 * walk, .2, .95) : clamp(.35 + .25 * walk, .05, .9), dir, .006 + .008 * wig); if (!T) continue;
      const fi = n(V().copy(Fa).addScaledVector(dir, bkd ? -.2 : -.35).addScaledVector(UP, .12 + .2 * walk).addScaledVector(la, bkd ? -g * .9 : 0)), rd = sh.clone().addScaledVector(Fa, .3).addScaledVector(la, g * .08).addScaledVector(UP, -.18 + .02 * wig);
      arm(A, s, rd.lerp(T, S((t - .15) / .3)), fi, dir.clone().negate(), n(mul(la, g).addScaledVector(UP, -.7)), .34 + .26 * sin(t * 25 + g * 2), S(t / .25) * out);
    }
    // هي: كوعها لازق في جنبها وبتحاول تمسك إيديه وتزقها
    for (const s of ['L', 'R']) {
      const g = s === 'L' ? 1 : -1, as = la.dot(lb) * g > 0 ? 'L' : 'R', wr = at(A, as + '_Hand'), fa = at(A, as + '_Forearm'), P = wr.lerp(fa, .12).addScaledVector(Fb, bkd ? .03 : .015).addScaledVector(lb, -g * .02).addScaledVector(UP, .03 + .02 * sin(t * 6 + g));
      const gone = v === 1 && !bkd && g > 0 ? pulse(t % 4.2, 2.2, 3.4) : 0;
      arm(B, s, P, n(mul(lb, g * .7).addScaledVector(Fb, .3).addScaledVector(UP, -.5)), n(mul(lb, g * .2).addScaledVector(Fb, bkd ? -.6 : .5).addScaledVector(UP, -.8)), n(mul(lb, g * .3).addScaledVector(UP, -1).addScaledVector(Fb, -.25)), .5, S((t - .45 - (g > 0 ? .08 : 0)) / .25) * out * (1 - gone));
      if (gone > 0) onMouth(B, s, gone);
    }
  }
  const pulse = (x, a, b, r = .4) => S((x - a) / r) * (1 - S((x - b) / r));

  /* ---------- 🏳️ استسلمت: بتنهج وإيديها على ركبها، والتاني بيضحك ---------- */
  function yieldUp(R, v, t, A, B, dt) {   // A اللي كسب، B اللي استسلم
    const k = S(t / .35), pant = sin(t * 7.5), F = fwd(B), l = left(B), yA = Math.atan2(B.pos.x - A.pos.x, B.pos.z - A.pos.z), sB = D.of(B), sA = D.of(A);
    stand(B, t, { dt, x: sB.p0.x, z: sB.p0.z, yaw: sB.p0.y, drop: .06 * k, back: .1 * k, f: (.62 + .05 * pant) * k, s: 0, w: 0, stance: .12 }); stand(A, t, { dt, x: sA.p0.x, z: sA.p0.z, yaw: yA, f: -.05 * k + giggle(t, k) });
    feet(A); feet(B); head(B, n(V().copy(F).addScaledVector(UP, -.35)), 0, k); head(A, look(A, B), .08, k); faceSet(B, { smile: 1.5, jaw: .45 + .12 * pant, lid: .4 }); faceSet(A, laugh(t, 1));
    if (!B.pose) for (const s of ['L', 'R']) { const g = s === 'L' ? 1 : -1, kn = at(B, s + '_Calf'), th = at(B, s + '_Thigh'); arm(B, s, kn.lerp(th, .22).addScaledVector(F, .075).addScaledVector(l, g * .01), n(V().copy(F).addScaledVector(UP, -.8).addScaledVector(l, -g * .4)), n(V().copy(F).negate().addScaledVector(UP, -.35)), n(mul(l, g).addScaledVector(F, -.5)), .25, k); }
    onHip(A, 'L', k); onMouth(A, 'R', k * .999);
  }

  const M = { push, tap, hair, spin, tickle, end: yieldUp };
  // بترجع true لو رسمت الحركة
  function draw(F, a, v, t, dt) {
    const f = M[F.st === 'end' ? 'end' : F.mv]; if (!f || t < 0) return false; if (F.L === undefined && F.st !== 'end') return false;
    const id = F.id + '|' + F.n + '|' + F.st; for (const c of [a, v]) if (!D.of(c).on || D.of(c).id !== id) { D.begin(c); D.of(c).id = id; }
    D.save(a); D.save(v); const X = V(sin(F.th || 0), 0, cos(F.th || 0)); f({ ...F, bd: F.bd, s: F.s || 1 }, F.k | 0, t, a, v, dt, X); D.keep(a); D.keep(v); return true;
  }
  // بعد الهزار الابتسامة بتفضل على وشهم شوية، مش بتختفي مرة واحدة
  const GL = { smile: 1.1, lid: .12 }, glow = new Map();
  const end = c => { if (D.of(c).on) { D.end(c); if (!c._fxe) { c._fxe = GL; glow.set(c, 3.2); } } };
  const fade = (c, dt) => { D.fade(c, dt); const g = glow.get(c); if (g === undefined) return; if (c._fxe !== GL) glow.delete(c); else if (g <= dt) { c._fxe = null; glow.delete(c); } else glow.set(c, g - dt); };
  return { draw, end, fade, on: c => D.of(c).on };
}
