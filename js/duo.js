// 💞 حركاتكم مع بعض من الأول (نسخة 202، طلب محمد: «مفيش ولا حركة منهم واقعية»): الجسمين بيتحركوا كحركة واحدة من سجل واحد
// (couple/duo) فالموبايلين بيشوفوا نفس الحركة في نفس اللحظة. كل حركة ليها كذا شكل، والوش والراس والخطوة بيتحركوا معاها.
import * as THREE from 'three';
import { UP, clamp, S, mix, curve, angd, fwd, left, at, turn, spine, hips, shrug, head, look, arm, Steps, place, front, onBody, armIn, faceSet, faceOff } from './duorig.js?v=236';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const HUG = { come: 1.15, end: 10.2, out: 2.0 };

export function initDuo(ctx) {
  const now = () => (window.__dtime ? window.__dtime() : ctx.net.now());
  const st = new WeakMap();
  const of = c => { let s = st.get(c); if (!s) st.set(c, s = { steps: new Steps(c), w: 0, g: V() }); return s; };
  function begin(c) { const s = of(c); s.steps = new Steps(c); s.p0 = { x: c.root.position.x, z: c.root.position.z, y: c.yaw }; s.sd = Math.random() * 9; s.on = 1; s.t1 = null; s.kk = null; }
  function end(c) { const s = st.get(c); if (s && s.on) { s.on = 0; faceOff(c); s.k = s.q ? 1 : 0; } }
  // آخر وضع للجسم بيتحفظ، ولما الحركة تخلص أو حد يمشي فجأة بيرجع للطبيعي بالراحة مش مرة واحدة
  const KEEP = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', ...['L', 'R'].flatMap(x => ['Clavicle', 'UpperArm', 'Forearm', 'Hand'].map(n => x + '_' + n))];
  function keep(c) { const s = of(c); if (s.m !== c.model) { s.m = c.model; s.b = KEEP.map(n => c.model.getObjectByName('Bip01_' + n)); s.q = s.b.map(b => b ? b.quaternion.clone() : null); } s.b.forEach((b, i) => b && s.q[i].copy(b.quaternion)); }
  // وضع العضم قبل ما نلمسه: بيرجع قبل الفريم الجاي عشان الميل ميتجمعش فوق بعضه
  const LEGS = ['L', 'R'].flatMap(x => ['Thigh', 'Calf', 'Foot'].map(n => x + '_' + n));
  function save(c) { const s = of(c); if (s.lm !== c.model) { s.lm = c.model; s.l = [...KEEP, ...LEGS].map(n => c.model.getObjectByName('Bip01_' + n)).filter(Boolean); } const U = c._undo || (c._undo = []); for (const b of s.l) U.push(b, b.quaternion.clone()); }
  function fade(c, dt) { const s = st.get(c); if (!s || !s.k || s.on) return; s.k -= dt / .45; if (s.k <= 0 || s.m !== c.model) { s.k = 0; return; } const k = S(s.k), U = c._undo || (c._undo = []); s.b.forEach((b, i) => { if (b) { U.push(b, b.quaternion.clone()); b.quaternion.slerp(s.q[i], k); } }); c.root.updateMatrixWorld(true); }

  /* =================== 🤗 الحضن =================== */
  // d: المسافة بين الاتنين، بتقرب لحد ما الصدرين يلمسوا وبتضغط سنة مع كل نفس
  function hugAt(R, t, A, B) {
    const D0 = front(A) + front(B) - .03, T1 = R.te ?? HUG.end, o = t - T1, L = R.L || .8;
    const br = Math.sin(t * 1.9) * .003, sq = curve(t, [[1.2, 0], [1.75, 1], [3.1, .35], [5.6, .35], [6.2, .9], [7.4, .2]]);
    let d = curve(t, [[.12, L], [HUG.come, D0]]) - sq * .012 + br;
    if (o > 0) d = curve(o, [[0, d], [.55, D0 + .1], [1.5, D0 + .3]]);
    return { d, sq, o, hold: S((t - .85) / .5) * (1 - S(o / .9)) };
  }
  function hug(R, t, A, B, dt) {
    const v = R.v | 0, th = R.th, ax = V(Math.sin(th), 0, Math.cos(th)), H = hugAt(R, t, A, B), sd = R.s || 1;   // sd: الراسين على أنهي ناحية
    // بيتمايلوا سوا بالراحة، والوزن بيروح من رجل لرجل
    const rk = H.hold, sway = Math.sin(t * (v === 2 ? 2.3 : 1.25)) * (v === 2 ? .042 : .018) * rk, rot = Math.sin(t * .55 + 1) * (v === 2 ? .16 : .05) * rk, th2 = th + rot, a2 = V(Math.sin(th2), 0, Math.cos(th2)), lat = V(a2.z, 0, -a2.x);
    const C = V(R.x, 0, R.z).addScaledVector(lat, sway * .6);
    for (const [c, o, k] of [[A, B, 1], [B, A, -1]]) {
      const s = of(c), low = c === (R.lo === 'b' ? B : A), e = S(t / .8), side = .05 * sd * S((t - .5) / .6) * (1 - S(H.o / 1.2));
      const yaw = k > 0 ? th2 + Math.PI : th2, l = V(Math.cos(yaw), 0, -Math.sin(yaw)), p = C.clone().addScaledVector(a2, k * H.d / 2).addScaledVector(l, side);
      place(c, { x: mix(s.p0.x, p.x, e), z: mix(s.p0.z, p.z, e), yaw: s.p0.y + angd(yaw - s.p0.y) * S(t / .55), drop: .008 + .012 * H.sq, sway: sway * k * .7, back: .035 * H.hold });
      s.steps.update(dt, { stance: .1, ahead: { L: .05 * k * H.hold, R: -.05 * k * H.hold } });
      hips(c, sway * k * 1.6);
      spine(c, .1 * H.hold + .05 * H.sq + (low ? .02 : v === 1 ? .05 * H.hold : 0), -.085 * sd * H.hold, 0);
    }
    const hw = curve(t, [[.9, 0], [1.5, 1]]) * (1 - S((H.o + .15) / .7));
    for (const [c, o] of [[A, B], [B, A]]) {
      const s = of(c), low = c === (R.lo === 'b' ? B : A), F = fwd(c), l = left(c), lk = look(c, o);
      // قبل ما يوصل: عينيهم في عين بعض. جوه الحضن: الخد على الخد/الكتف
      const nest = low ? V().copy(F).addScaledVector(l, -.55 * sd).addScaledVector(UP, -.35) : V().copy(F).addScaledVector(l, v === 1 ? -.85 * sd : -.5 * sd).addScaledVector(UP, v === 1 ? -.2 : -.05);
      head(c, lk.lerp(nest.normalize(), hw).normalize(), hw * sd * (low ? .2 : v === 1 ? .34 : .16));
      s.steps.apply();
      faceSet(c, { smile: mix(.9, 1.25, hw), lid: .25 * hw, shut: hw > .75 && (t % 7.5 < 6.4) ? 1 : 0, sad: 0, mad: 0 });
    }
    hugArms(R, t, A, B, H, v);
  }
  function hugArms(R, t, A, B, H, v) {
    const op = curve(t, [[.15, 0], [.75, 1]]), wr = curve(t, [[.78, 0], [1.3, 1]]) * (1 - S(H.o / .75)), out = 1 - S((H.o - .55) / .9), rub = Math.sin(t * 1.5) * S((t - 2.4) / .8) * (1 - S(H.o / .4));
    for (const [c, o] of [[A, B], [B, A]]) {
      const low = c === (R.lo === 'b' ? B : A), F = fwd(c), l = left(c), bk = fwd(o).negate(), ol = left(o);
      for (const s of ['L', 'R']) {
        const g = s === 'L' ? 1 : -1, sh = at(c, s + '_UpperArm'); if (!sh) continue; const neckHold = !low && v !== 1, W = of(c).kk ||= { L: .1, R: .1 };
        for (let it = 0; it < 4; it++) { const kk = W[s];
        // مفتوحة: الدراعين لقدام ولبرّه
        const open = sh.clone().addScaledVector(F, .36).addScaledVector(l, g * (neckHold ? .1 : .2)).addScaledVector(UP, neckHold ? .02 : -.2);
        let T, f, p, pl;
        if (neckHold) {   // من فوق كتافه وورا رقبته
          const n = at(o, 'Neck'); T = n.addScaledVector(UP, .02 + (g > 0 ? .012 : -.012)).addScaledVector(l, g * .045).addScaledVector(bk, .085); f = V().copy(l).multiplyScalar(-g).addScaledVector(bk, .5).addScaledVector(UP, -.25); p = bk.clone().negate(); pl = V().copy(l).multiplyScalar(g).addScaledVector(UP, .35);
          if (v === 2 && g < 0) { T = onBody(o, 'Spine2', .75 + .06 * rub, V().copy(bk).addScaledVector(l, .25).normalize()); f = V().copy(l).addScaledVector(UP, -.5).addScaledVector(bk, .2); p = bk.clone().negate(); }
        } else {          // تحت دراعه وعلى ضهره
          const up = low ? g < 0 : g > 0, d = V().copy(bk).addScaledVector(l, g * ((up ? .15 : .3) + kk)).normalize();
          T = onBody(o, up && low ? 'Spine2' : 'Spine1', up ? low ? clamp(.35 + .22 * rub, .1, .8) : .8 + .12 * rub : .15 + .05 * rub, d); f = V().copy(l).multiplyScalar(-g).addScaledVector(UP, up ? .55 : .12).addScaledVector(bk, .25); p = d.negate(); pl = V().copy(l).multiplyScalar(g).addScaledVector(UP, -.75).addScaledVector(F, .05);
          if (low && v === 1 && up) { const hd = at(o, 'Head'); T.lerp(hd.addScaledVector(bk, .095).addScaledVector(UP, .055 + .012 * rub), S((t - 2.6) / .9) * (1 - S(H.o / .5))); f.addScaledVector(UP, .5 * S((t - 2.6) / .9)); }
        }
        if (!T) break;
        // خارجين من الحضن: الكفوف بتنزل على دراعات بعض
        if (H.o > 0) { const m = at(o, (g > 0 ? 'R' : 'L') + '_Forearm').addScaledVector(l, g * .045).addScaledVector(UP, .02); T.lerp(m, S(H.o / .8)); f.lerp(F, S(H.o / .8)); p.lerp(V().copy(l).multiplyScalar(-g), S(H.o / .8)); pl.lerp(V().copy(l).multiplyScalar(g * .6).addScaledVector(UP, -1), S(H.o / .8)); }
        T = open.lerp(T, H.o > 0 ? 1 : wr); f = V().copy(F).addScaledVector(l, -g * .2).lerp(f.normalize(), H.o > 0 ? 1 : wr); p = V().copy(l).multiplyScalar(-g).addScaledVector(UP, .3).lerp(p.normalize(), H.o > 0 ? 1 : wr);
        arm(c, s, T, f, p, pl.normalize(), .16, op * out);
        // الساعد لازم يلف حوالين الجسم مش يعدّي من جواه: لو داخل، الكف بتاخد مكان أقرب لناحيتها
        if (neckHold || wr < .35 || H.o > .3) break; const m = armIn(c, s, o); if (m > .02 && kk < 1.5) W[s] = Math.min(1.5, kk + .14); else { if (m < .008) W[s] = Math.max(0, kk - .002); break; } }
      }
    }
  }

  /* =================== 💃 السلو =================== */
  // خطوة على جنب ولمّة، وخطوة الناحية التانية ولمّة، والاتنين بيلفّوا سوا بالراحة. الرقصة بتتغير لوحدها:
  // دراعاتها حوالين رقبته ← إيد في إيد مفرودة على جنب ← لفّة تحت إيده ← وترجع لحضنه وراسها على كتفه
  const BEAT = .95, CYC = 38;
  function slowAt(t, v) {
    const u = (t + [0, 17, 5][v | 0]) % CYC, n = Math.floor(t / BEAT), f = t / BEAT - n, q = n % 4;
    const B = curve(u, [[15.2, 0], [16.6, 1], [32, 1], [33.4, 0]]), tw = curve(u, [[22.4, 0], [23.2, 1], [26.4, 1], [27.3, 0]]), sp = S((u - 23.1) / 3.1);
    const side = q === 0 ? S(f / .8) * 2 - 1 : q === 1 ? 1 : q === 2 ? 1 - S(f / .8) * 2 : -1;
    return { u, n, q, f, B, tw, sp: u > 23.1 && u < 27.3 ? sp : 0, side, nest: curve(u, [[4.5, 0], [6, 1], [14, 1], [15.2, 0]]) + curve(u, [[33.6, 0], [35, 1], [37.2, 1], [38, 0]]) };
  }
  function slow(R, t, A, B, dt) {
    const s0 = of(A), lt = t - (s0.t1 ??= t), e = S(lt / 1.3), D = slowAt(t, R.v), Ld = R.lo === 'b' ? B : A, Fo = Ld === A ? B : A;
    const D0 = front(A) + front(B), d = mix(mix(D0 + .065 - .06 * D.nest, D0 + .15, D.B), D0 + .27, D.tw), th = R.a0 + t * .1 + Math.sin(t * .23) * .25, ax = V(Math.sin(th), 0, Math.cos(th)), lat = V(ax.z, 0, -ax.x), amp = .07 * e * (1 - D.tw * .6);
    const C = V(R.cx, 0, R.cz).addScaledVector(lat, D.side * amp), rock = D.side * e * (1 - .5 * D.tw);
    for (const [c, k] of [[A, 1], [B, -1]]) {
      const s = of(c), fol = c === Fo, yaw0 = k > 0 ? th + Math.PI : th, l = V(Math.cos(yaw0), 0, -Math.sin(yaw0)), offs = (fol ? 1 : -1) * 0, p = C.clone().addScaledVector(ax, k * d / 2).addScaledVector(l, .035 * D.nest * (1 - D.B) + offs + (fol ? -.05 * D.tw : 0));
      const yaw = yaw0 + (fol ? -Math.PI * 2 * D.sp : 0);
      place(c, { x: mix(s.p0.x, p.x, e), z: mix(s.p0.z, p.z, e), yaw: s.p0.y + angd(yaw0 - s.p0.y) * S(lt / .9) + (yaw - yaw0), drop: .012 + .012 * Math.sin(Math.PI * D.f) * (D.q % 2 ? 0 : 1), sway: rock * k * .022, back: .02 * (1 - D.B) }); c.body.rotation.z = 0;
      // الرجل بتخطي مع النغمة: الأولى بتفتح والتانية بتلمّ
      const first = D.q === 0 || D.q === 3 ? 'L' : 'R', me = k > 0 ? first : first === 'L' ? 'R' : 'L', spin = fol && D.tw > .4;
      s.steps.update(dt, { stance: .085, dur: spin ? .26 : .42, th: spin ? .07 : .12, toe: .14, wide: D.q % 2 ? null : { [me]: .03 }, force: spin ? null : { n: D.n, s: me } });
      hips(c, rock * k * .055); spine(c, .04 * (1 - D.B) * e + .035 * D.nest, rock * k * -.03 - .06 * D.nest * (1 - D.B), (fol ? .06 : -.04) * D.B * (1 - D.tw));
      if (spin) turn(c, 'Spine2', V(Math.sin(c.yaw), 0, Math.cos(c.yaw)), .05 * Math.sin(D.sp * Math.PI));
    }
    for (const [c, o] of [[A, B], [B, A]]) {
      const s = of(c), fol = c === Fo, F = fwd(c), l = left(c), nw = D.nest * (1 - D.B), lk = look(c, o);
      const nest = V().copy(F).addScaledVector(l, fol ? -.75 : -.5).addScaledVector(UP, fol ? -.1 : -.05);
      // وهي بتلف: عينها بتفضل عليه لآخر لحظة وبعدين راسها تلف بسرعة
      const back = lk.dot(F), wk = fol && D.tw > .3 ? clamp((back + .35) / .5, 0, 1) : 1;
      head(c, lk.lerp(nest.normalize(), nw).normalize(), nw * (fol ? .34 : .14), e * wk);
      s.steps.apply(); faceSet(c, { smile: mix(1.05, .8, nw) + .3 * D.tw, lid: .3 * nw, shut: nw > .8 && (t + (fol ? 0 : 2)) % 9 < 7 ? 1 : 0, sad: 0, mad: 0, jaw: .1 * D.tw * (fol ? 1 : .5) });
    }
    const kn = 1 - D.B, FL = fwd(Ld), lL = left(Ld), FF = V(-FL.x, 0, -FL.z), lF = V(-lL.x, 0, -lL.z), rise = S((lt - .3) / .9), W = of(Fo).kk ||= { L: .1, R: .1 };
    // الإيدين الممسوكة: شماله ويمينها. مفرودة على جنب، وبتترفع فوق راسها في اللفّة
    const shA = at(Ld, 'L_UpperArm'), shB = at(Fo, 'R_UpperArm'), hd = at(Fo, 'Head');
    const J = shA.clone().add(shB).multiplyScalar(.5); { const base = C.clone().addScaledVector(lL, .43 + .02 * Math.sin(t * 1.3)); base.y = Math.min(shA.y, shB.y) - .06; const upT = V(hd.x, hd.y + .3, hd.z).addScaledVector(lL, .05).lerp(V(shA.x, hd.y + .3, shA.z), .25); J.copy(base).lerp(upT, D.tw); }
    const G = (c, s, T0, f0, p0, e0, T1, f1, p1, e1, g0, g1, w1 = D.B) => {   // بين مسكتين: الإيد بتلف من برّه مش بتعدي من جوه الجسم
      const l = left(c), g = s === 'L' ? 1 : -1, T = T0.clone().lerp(T1, w1).addScaledVector(l, g * .13 * Math.sin(Math.PI * w1)), n = x => x.clone().normalize(); arm(c, s, T, n(f0).lerp(n(f1), w1), n(p0).lerp(n(p1), w1), n(e0).lerp(n(e1), w1), mix(g0, g1, w1), rise);
    };
    // هو
    for (const s of ['L', 'R']) {
      const g = s === 'L' ? 1 : -1, bk = FL, dir = V().copy(bk).multiplyScalar(.75).addScaledVector(lL, g * .8).normalize(), T0 = onBody(Fo, 'Spine', .6, D.tw > .02 ? dir : dir); if (!T0) continue;
      const f0 = V().copy(bk).addScaledVector(lL, -g * .6).addScaledVector(UP, .15), p0 = dir.clone().negate(), e0 = V().copy(lL).multiplyScalar(g * .8).addScaledVector(UP, -1);
      if (s === 'L') G(Ld, 'L', T0, f0, p0, e0, J.clone().addScaledVector(FL, -.012), V().copy(FL).multiplyScalar(.75).addScaledVector(lL, .35).addScaledVector(UP, .55), V().copy(lL).multiplyScalar(-.6).addScaledVector(FL, .5).addScaledVector(UP, D.tw * .5), V().copy(lL).multiplyScalar(.5).addScaledVector(UP, -1), .16, .5);
      else { const d2 = V().copy(bk).addScaledVector(lL, -.35).normalize(), T1 = onBody(Fo, 'Spine2', .35, d2), idle = at(Ld, 'R_UpperArm').addScaledVector(FL, .25).addScaledVector(lL, -.07).addScaledVector(UP, -.42); T1.lerp(idle, D.tw);
        G(Ld, 'R', T0, f0, p0, e0, T1, V().copy(lL).multiplyScalar(1 - .8 * D.tw).addScaledVector(UP, .35 - .5 * D.tw).addScaledVector(bk, .25 + D.tw), d2.negate().lerp(V().copy(lL).multiplyScalar(.6).addScaledVector(UP, .5), D.tw), V().copy(lL).multiplyScalar(-1).addScaledVector(UP, -.5), .16, .16); }
    }
    // هي
    const lf = left(Fo), ff = fwd(Fo);
    for (const s of ['L', 'R']) {
      const g = s === 'L' ? 1 : -1, bk = FL.clone().negate(), T0 = at(Ld, 'Neck').addScaledVector(UP, .02 + g * .012).addScaledVector(lF, g * .045).addScaledVector(bk, .085), f0 = V().copy(lF).multiplyScalar(-g).addScaledVector(bk, .5).addScaledVector(UP, -.25), p0 = bk.clone().negate(), e0 = V().copy(lF).multiplyScalar(g).addScaledVector(UP, .35);
      if (s === 'R') G(Fo, 'R', T0, f0, p0, e0, J.clone().addScaledVector(FL, .012), V().copy(FL).multiplyScalar(-.6).addScaledVector(lL, .3).addScaledVector(UP, .7), V().copy(lL).multiplyScalar(.3).addScaledVector(FL, -.6).addScaledVector(UP, -.6), V().copy(lL).multiplyScalar(.6).addScaledVector(UP, -.7 + D.tw), .3, .5);
      else { const sh = at(Ld, 'R_UpperArm').addScaledVector(UP, .062).addScaledVector(lL, .015).addScaledVector(FL, .01), own = at(Fo, 'L_UpperArm').addScaledVector(lf, .15).addScaledVector(ff, .13).addScaledVector(UP, -.42);
        G(Fo, 'L', T0, f0, p0, e0, sh.lerp(own, D.tw), V().copy(FF).addScaledVector(lF, -.3).lerp(V().copy(lf).multiplyScalar(.5).addScaledVector(ff, .35).addScaledVector(UP, -.6), D.tw), UP.clone().negate().addScaledVector(lf, -.7 * D.tw), V().copy(lf).addScaledVector(UP, -.7).addScaledVector(ff, -.5 * D.tw), .3, .2); }
    }
  }

  /* =================== 🤝 إيد في إيد =================== */
  // مش سجل بوقت: شغالة طول ما هما ماسكين إيد بعض، واقفين أو ماشيين.
  // v0 الكف في الكف جنب بعض، v1 وش لوش والإيدين الاتنين، v2 ماسكة دراعه
  const HS = { k: 0, t: 0, w: 0, f: 0, sw: 0, arg: null };
  const pulse = (x, a, b, r = .5) => S((x - a) / r) * (1 - S((x - b) / r));
  function hands(m, pc, dt, o) {
    if (o.on) { if (!HS.k) { HS.t = 0; HS.f = 0; } HS.arg = o; HS.k = Math.min(1, HS.k + dt / .3); } else { if (!HS.k) return false; HS.k = Math.max(0, HS.k - dt / .45); if (!HS.k || Math.hypot(m.pos.x - pc.pos.x, m.pos.z - pc.pos.z) > 1.15 || m.pose || pc.pose) { HS.k = 0; for (const c of [m, pc]) faceOff(c); return false; } }
    const O = HS.arg, v = O.v, out = S(HS.k), a = O.first, b = a === m ? pc : m, t = (HS.t += dt), nw = now() / 1000; save(m); save(pc);
    const X = V(b.pos.x - a.pos.x, 0, b.pos.z - a.pos.z).normalize(), Fa = fwd(a), Fb = fwd(b), dot = Fa.dot(Fb), walk = a.mode === 'walk' || b.mode === 'walk';
    HS.w += ((walk ? 1 : 0) - HS.w) * Math.min(1, dt * 5); HS.f += ((dot < -.25 && !walk ? 1 : 0) - HS.f) * Math.min(1, dt * 5); const w = HS.w, wa = S((t - .15) / .55) * out, wb = S((t - .4) / .5) * out, gr = mix(.12, .62, S((t - .8) / .4));
    // الخطوة واحدة: رجليهم الجوّانية بتطلع سوا فالإيدين بتتمرجح مع بعض
    if (a.mode === 'walk' && b.mode === 'walk') { const f = O.fol, l = f === a ? b : a, A = l.actions && l.actions[l.cur], Bk = f.actions && f.actions[f.cur]; if (A && Bk && /^walk/.test(l.cur) && /^walk/.test(f.cur)) { const da = A.getClip().duration, db = Bk.getClip().duration, want = (A.time / da + (l.g === f.g ? .5 : 0)) % 1, df = ((want - Bk.time / db) % 1 + 1.5) % 1 - .5; Bk.time = ((Bk.time + df * db * Math.min(1, dt * 5)) % db + db) % db; } }
    const cyc = nw % 12.5, both = pulse(t, .2, 3) * (t < 4 ? 1 : 0), lone = 1 - pulse(t, -1, 4);
    if (HS.f > .5) {   // وش لوش
      const wf = S((HS.f - .5) * 2), C = V((a.pos.x + b.pos.x) / 2, 0, (a.pos.z + b.pos.z) / 2), sway = Math.sin(t * 1.35);
      for (const [c, k, wt] of [[a, 1, wa], [b, -1, wb]]) { hips(c, sway * k * .03 * wt); spine(c, .035 * wt, sway * k * -.02 * wt, 0); }
      for (const [c, x, wt] of [[a, b, wa], [b, a, wb]]) { const fol = c === O.fol, shy = fol ? pulse(cyc, 5, 6.6) : 0, lk = look(c, x, 0).addScaledVector(UP, -.75 * shy).normalize(); head(c, lk, (fol ? .1 : -.05) * Math.sin(nw * .7), S((t - .05) / .5) * out); faceSet(c, { smile: 1.05 + .2 * shy, lid: .1 + .25 * shy, shut: 0, sad: 0, mad: 0 }); }
      const la = left(a), sy = Math.min(at(a, 'L_UpperArm').y, at(b, 'L_UpperArm').y) - .37;
      for (const g of [1, -1]) {
        const T = C.clone().addScaledVector(la, g * (.15 + .012 * Math.sin(t * 1.1 + g)) + .035 * sway); T.y = sy + .018 * Math.sin(t * 1.35 + g * 1.2);
        arm(a, g > 0 ? 'L' : 'R', T.clone().addScaledVector(UP, -.012), V().copy(X).addScaledVector(la, -g * .25).addScaledVector(UP, .12), V().copy(UP).addScaledVector(la, -g * .35), V().copy(la).multiplyScalar(g * .55).addScaledVector(UP, -1).addScaledVector(X, -.4), .42 * gr / .62, wa * wf);
        arm(b, g > 0 ? 'R' : 'L', T.clone().addScaledVector(UP, .014), V().copy(X).negate().addScaledVector(la, -g * .25).addScaledVector(UP, -.05), V().copy(UP).negate().addScaledVector(la, g * .3), V().copy(la).multiplyScalar(g * .55).addScaledVector(UP, -1).addScaledVector(X, .4), .45 * gr / .62, wb * wf);
      }
      return true;
    }
    const sa = left(a).dot(X) > 0 ? 'L' : 'R', sb = left(b).dot(X) > 0 ? 'R' : 'L', F = Fa.clone().add(Fb); if (F.lengthSq() < .05) F.copy(Fa); F.normalize();
    // النظرات: بيبصّلها وتبصّله، وفي نص الوقت كل واحد باصص قدامه. وهي واقفة جنبه بتسند راسها على كتفه شوية
    const link = v === 2, rest = (link ? pulse(cyc, 5.4, 11.4, .8) : pulse(cyc, 6.2, 10.4, .8) * (1 - w)) * lone;
    for (const [c, x, X1, wt] of [[a, b, X, wa], [b, a, X.clone().negate(), wb]]) {
      const fol = c === O.fol, g = left(c).dot(X1) > 0 ? 1 : -1, r = fol ? rest : 0, near = Math.max(both, fol ? pulse(cyc, 1.5, 3.9) : pulse(cyc, .4, 3.2), fol ? 0 : pulse(cyc, 8, 9.6)) * (1 - r), Fc = fwd(c);
      spine(c, fol && link ? .03 * wt : 0, (.025 * (1 - w) + (fol ? (link ? .05 : 0) + .075 * r : -.012)) * g * wt, g * (link && fol ? .06 : .03) * (1 - .6 * w) * wt);
      const lk = look(c, x), d = V().copy(Fc).lerp(lk, .82 * near).normalize(); if (r > 0) d.lerp(V().copy(Fc).addScaledVector(X1, .18).addScaledVector(UP, -.12).normalize(), r).normalize();
      head(c, d, g * (.07 * near + .5 * r), Math.max(near, r) * out); faceSet(c, { smile: .35 + .75 * Math.max(near, r * .8), lid: .3 * r, shut: r > .85 && !w && cyc % 3 < 2.4 ? 1 : 0, sad: 0, mad: 0 });
    }
    const ua = at(a, sa + '_UpperArm'), ub = at(b, sb + '_UpperArm'), op = sa === 'L' ? 'R' : 'L', fd = at(a, op + '_Foot').sub(at(a, sa + '_Foot')).dot(F); HS.sw += ((walk ? clamp(fd / .55, -1.1, 1.1) : 0) - HS.sw) * Math.min(1, dt * 14);
    a._uhT = b._uhT = performance.now(); a._uh = op; b._uh = sb === 'L' ? 'R' : 'L';   // الإيد الفاضية للشمسية وقت المطر
    if (!link) {
      const idle = Math.sin(nw * 1.15) * .018 * (1 - w), T = ua.clone().add(ub).multiplyScalar(.5); T.y = Math.min(ua.y, ub.y) - .535 + Math.abs(HS.sw) * .022; T.addScaledVector(F, .06 + HS.sw * .13 + idle);
      const el = F.clone().negate().addScaledVector(UP, -.25), sF = .55 + HS.sw * .3;
      arm(a, sa, T.clone().addScaledVector(X, -.004), V().copy(F).multiplyScalar(sF).addScaledVector(UP, -1), V().copy(X).addScaledVector(F, .12), el, gr, wa);
      arm(b, sb, T.clone().addScaledVector(X, .004), V().copy(F).multiplyScalar(sF + .3).addScaledVector(UP, -1), V().copy(X).negate(), el, gr, wb);
      return true;
    }
    const f = O.fol, l = f === a ? b : a, to = f === b ? X.clone() : X.clone().negate(), sl = left(l).dot(to) > 0 ? 'L' : 'R', sf = left(f).dot(to) > 0 ? 'R' : 'L', ff = sf === 'L' ? 'R' : 'L', wl = l === a ? wa : wb, wf = S((t - .55) / .7) * out, Fl = fwd(l);
    l._uh = sl === 'L' ? 'R' : 'L'; f._uh = '';   // متشبّكين: شمسية واحدة للاتنين
    const us = at(l, sl + '_UpperArm'), P = us.clone().addScaledVector(Fl, .31).addScaledVector(to, -.02).addScaledVector(UP, -.25 + .008 * HS.sw);
    arm(l, sl, P, V().copy(Fl).addScaledVector(to, -.75).addScaledVector(UP, .1), V().copy(to).multiplyScalar(-.5).addScaledVector(Fl, -.5).addScaledVector(UP, -.6), V().copy(to).multiplyScalar(.3).addScaledVector(UP, -1).addScaledVector(Fl, -.12), .3, wl);
    const el = at(l, sl + '_Forearm'), wr = at(l, sl + '_Hand'), al = wr.clone().sub(el).normalize();
    // إيدها القريبة داخلة من تحت كوعه ومرتاحة على ساعده، والتانية ماسكة دراعه من فوق
    arm(f, sf, el.clone().lerp(wr, 1).addScaledVector(UP, .032).addScaledVector(al, .05), al, UP.clone().negate(), V().copy(Fl).negate().addScaledVector(UP, -.8), .22, wf);
    arm(f, ff, el.clone().lerp(wr, .6).addScaledVector(UP, .045).addScaledVector(to, .02), V().copy(to).negate().addScaledVector(Fl, .15).addScaledVector(UP, -.1), V().copy(UP).negate().addScaledVector(Fl, -.35), V().copy(UP).multiplyScalar(-.75).addScaledVector(Fl, 1).addScaledVector(to, .5), .34, S((t - 1) / .7) * out);
    return true;
  }

  /* =================== 😤 زعلانة: بتبعد إيده =================== */
  function no(R, t, A, B) {
    const X = V(B.pos.x - A.pos.x, 0, B.pos.z - A.pos.z).normalize(), dirA = Math.atan2(X.x, X.z), sd = R.s || 1; A.targetYaw = A.yaw + angd(dirA - A.yaw); B.targetYaw = B.yaw + angd(dirA + Math.PI + sd * .95 * S((t - .7) / .5) - B.yaw);
    const out = 1 - S((t - 3.4) / .6), rch = curve(t, [[.15, 0], [.75, 1], [1.05, 1], [1.7, 0]]), psh = curve(t, [[.55, 0], [.95, 1], [1.3, 1], [1.75, 0]]), fold = curve(t, [[1.5, 0], [2.1, 1]]) * out, lA = left(A), lB = left(B), fB = fwd(B);
    // هو: بيمد إيده براحة على دراعها، وتتزق لبرّه، ويبص في الأرض
    const hs = sd > 0 ? 'R' : 'L', g = hs === 'L' ? 1 : -1, shB = at(B, (sd > 0 ? 'L' : 'R') + '_UpperArm'), away = V().copy(lA).multiplyScalar(g).addScaledVector(UP, -.35), P = shB.clone().addScaledVector(UP, -.14).addScaledVector(X, -.05).addScaledVector(away, .26 * S((t - .95) / .35));
    spine(A, .05 * rch - .05 * S((t - 1.05) / .3) * out, 0, 0); arm(A, hs, P, V().copy(X).addScaledVector(UP, .25), V().copy(lA).multiplyScalar(-g).addScaledVector(UP, -.3), V().copy(lA).multiplyScalar(g * .5).addScaledVector(UP, -1), .2, rch);
    const dn = S((t - 1.3) / .5) * out; head(A, look(A, B).addScaledVector(UP, -.55 * dn).normalize(), .1 * dn, S(t / .4) * out); faceSet(A, { smile: .5 * (1 - S((t - .9) / .3)) - .3 * dn, sad: .85 * dn, lid: .15 * dn, mad: 0, shut: 0 });
    // هي: بتزق إيده بضهر كفها، وتدّيه كتفها، وتربّع إيديها وتبص الناحية التانية
    const ps = sd > 0 ? 'L' : 'R', pg = ps === 'L' ? 1 : -1, wr = at(A, hs + '_Hand'); spine(B, -.05 * psh, 0, sd * .16 * S((t - .7) / .4) * out);
    if (psh > .01) arm(B, ps, wr.clone().addScaledVector(X, .02), V().copy(X).negate().addScaledVector(UP, .5), V().copy(away).negate().lerp(away, .9), V().copy(lB).multiplyScalar(pg * .6).addScaledVector(UP, -1), .15, psh);
    if (fold > .01) for (const s of ['L', 'R']) { const q = s === 'L' ? 1 : -1, T = onBody(B, 'Spine1', s === 'L' ? .75 : .45, V().copy(fB).addScaledVector(lB, -q * .75).normalize(), .035); if (T) arm(B, s, T, V().copy(lB).multiplyScalar(-q).addScaledVector(UP, .12), V().copy(fB).negate(), V().copy(lB).multiplyScalar(q).addScaledVector(UP, -.8).addScaledVector(fB, .3), .2, fold); }
    const tu = S((t - .95) / .5); head(B, look(B, A).lerp(V().copy(fwd(B)).addScaledVector(lB, sd * .5).addScaledVector(UP, .08).normalize(), tu).normalize(), 0, S(t / .4) * out); faceSet(B, { smile: -.45, mad: .75, sad: .25, lid: .12, shut: tu > .5 && t % 2.3 < .35 ? 1 : 0 });
  }

  const K = { hug, slow, no };
  // بتتنده كل فريم بعد ما الشخصيتين يتحركوا. بترجّع true لو الحركة شغالة
  function play(R, A, B, dt) {
    const f = K[R.k]; if (!f || !A || !B || !A.rb || !B.rb || !A.model || !B.model) return false; const t = (now() - R.t0) / 1000; if (t < 0) return false;
    if (!of(A).on || of(A).id !== R.t0) { begin(A); of(A).id = R.t0; } if (!of(B).on || of(B).id !== R.t0) { begin(B); of(B).id = R.t0; }
    save(A); save(B); f(R, t, A, B, dt); keep(A); keep(B); return true;
  }
  return { play, begin, end, save, keep, fade, of, K, hands };
}
