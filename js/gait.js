// 👣 القدم على الأرض (نسخة 250): الرجل اللي نازلة بتثبت مكانها بالظبط وهو ماشي أو بيلف أو بيقف، ومبتتزحلقش.
// واقف وبيلف: الجسم بيلف والرجل ثابتة، وبعدين ياخد خطوة صغيرة. والجسم بيميل مع البداية والوقفة واللفة، والراس بتسبق.
// بيشتغل فوق الحركة الجاهزة نفسها، فشكل المشية زي ما هو.
import * as THREE from 'three';
import { B, feetOf, neckOnly } from './body.js?v=261';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, UP = new THREE.Vector3(0, 1, 0);
const P = V(), H = V(), K = V(), fw = V(), T = V(), q1 = Q(), q2 = Q(), q3 = Q(), A = { L: V(), R: V() }, TO = { L: V(), R: V() }, OUT = { L: V(), R: V() }, FQ = { L: Q(), R: Q() };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), sm = k => k * k * (3 - 2 * k), SD = ['L', 'R'];
const foot = () => ({ s: 'free', ox: 0, oz: 0, tw: 0, ax: 0, az: 0, ly: 0, an: '', px: 0, pz: 0, t: 0, d: .3, fx: 0, fz: 0, ft: 0, h: 0, y: 0, u: 0, up: 0 });
const fresh = c => ({ m: c.model, L: foot(), R: foot(), x: c.root.position.x, z: c.root.position.z, yaw: c.yaw, vx: 0, vz: 0, af: 0, yr: 0, dr: 0, lf: 0, ls: 0, hy: 0, n: 0, q: 0 });

function turnBone(b, a) { if (!b || Math.abs(a) < .004) return; b.parent.getWorldQuaternion(q3); q1.setFromAxisAngle(UP, a); q2.copy(q3).invert().multiply(q1).multiply(q3); b.quaternion.premultiply(q2); b.updateMatrixWorld(true); }

// str: طول الخطوة على قد السرعة (stride القديمة، بقت هنا عشان الرجل تتظبط مرة واحدة)
export function gait(c, dt, str) {
  const F = feetOf(c); if (!F || !(dt > 0)) return; let G = c._gt; if (!G || G.m !== c.model) G = c._gt = fresh(c);
  const p = c.root.position, dx = p.x - G.x, dz = p.z - G.z, walk = c.mode === 'walk' && !c._halt, far = c._far || 0;
  if (Math.hypot(dx, dz) > .5 || dt > .2) { c._gt = fresh(c); return; }
  G.n++; const yr = wrap(c.yaw - G.yaw) / dt, vx = dx / dt, vz = dz / dt, k8 = Math.min(1, dt * 12), sn = Math.sin(c.yaw), cs = Math.cos(c.yaw);
  const ax = (vx - G.vx) * 12, az = (vz - G.vz) * 12; G.vx += (vx - G.vx) * k8; G.vz += (vz - G.vz) * k8; G.x = p.x; G.z = p.z; G.yaw = c.yaw; G.yr += (yr - G.yr) * k8;
  const v = Math.hypot(G.vx, G.vz), af = ax * sn + az * cs; G.af += (af - G.af) * k8;
  // ميل الجسم: لقدام وهو بيبدأ، لورا حبة وهو بيقف، ولجوه اللفة
  const s7 = Math.min(1, dt * 9); G.lf += (clamp(G.af * .011, -.055, .1) + Math.min(1, v / 2.6) * .035 - G.lf) * s7; G.ls += (clamp(v * G.yr * .014, -.085, .085) - G.ls) * s7;
  const D = c.body; D.rotation.x += G.lf; D.rotation.z -= G.ls; D.position.y -= G.dr;
  fw.set(sn, 0, cs);
  const pel = B(c, 'Pelvis').getWorldPosition(P), y0 = p.y; let need = 0;
  for (const s of SD) {
    const f = B(c, `${s}_Foot`), t = B(c, `${s}_Toe0`), a = f.getWorldPosition(A[s]), o = t.getWorldPosition(TO[s]); f.getWorldQuaternion(FQ[s]);
    if (str && str !== 1) { const e = ((a.x - pel.x) * sn + (a.z - pel.z) * cs) * (str - 1); a.x += sn * e; a.z += cs * e; o.x += sn * e; o.z += cs * e; if (str < 1) { const u = Math.max(0, a.y - y0 - .1) * .8 * (1 - str); a.y -= u; o.y -= u; } }
  }
  const other = { L: G.R, R: G.L };
  for (const s of SD) {
    const g = G[s], a = A[s], o = TO[s], hA = a.y - y0 - F[s].h, hT = o.y - y0 - F[s].th, on = Math.min(hA, hT), an = hT <= hA + .012 ? 'T' : 'A', q = an === 'T' ? o : a;
    const sp = G.n > 1 ? Math.hypot(q.x + 0 - (an === 'T' ? g.tx : g.px), q.z - (an === 'T' ? g.tz : g.pz)) / dt : 0; g.px = a.x; g.pz = a.z; g.tx = o.x; g.tz = o.z;
    const hold = () => { g.s = 'lock'; g.an = an; g.ax = q.x + g.ox; g.az = q.z + g.oz; g.ly = c.yaw + g.tw; };
    if (g.s === 'step') {
      g.t += dt; const u = Math.min(1, g.t / g.d), e = 1 - sm(u); g.ox = g.fx * e; g.oz = g.fz * e; g.tw = g.ft * e; g.y = Math.sin(Math.PI * u) * g.h; if (u >= 1) { g.y = 0; hold(); } else if (walk && on > .05) g.s = 'free';
    } else if (g.s === 'lock') {
      if (g.an !== an) hold();
      g.ox = g.ax - q.x; g.oz = g.az - q.z; g.tw = wrap(g.ly - c.yaw); const e = Math.hypot(g.ox, g.oz);
      if (walk) { if (on > .045) g.s = 'free'; else if ((e > .24 || Math.abs(g.tw) > .8) && other[s].s === 'lock' || e > .42 || Math.abs(g.tw) > 1.35) { g.s = 'step'; g.t = 0; g.fx = g.ox; g.fz = g.oz; g.ft = g.tw; g.d = .17; g.h = .055; } }
      else {
        const ot = other[s], w = e + Math.abs(g.tw) * .22;
        // الرجل البعيدة عن مكانها بتخطي الأول، والتانية بتستناها
        if ((e > .075 || Math.abs(g.tw) > .5) && ot.s !== 'step' && w >= Math.hypot(ot.ox, ot.oz) + Math.abs(ot.tw) * .22 - .02 || e > .5 || Math.abs(g.tw) > 1.5) { g.s = 'step'; g.t = 0; g.fx = g.ox; g.fz = g.oz; g.ft = g.tw; g.d = .24 + Math.min(.16, e * .35); g.h = .035 + Math.min(.06, e * .16); }
      }
    } else {
      const e = Math.exp(-dt * (walk ? 13 : 9)); g.ox *= e; g.oz *= e; g.tw *= e;
      if (walk ? on < .024 && sp < 1.1 + Math.min(2.4, Math.abs(G.yr) * .5) : on < .03) hold();
    }
    if (g.s !== 'step' && g.y) g.y *= Math.exp(-dt * 14);
    const T0 = OUT[s].set(a.x + g.ox, a.y + g.y + Math.max(0, -on), a.z + g.oz);
    const Hh = B(c, `${s}_Thigh`).getWorldPosition(H), R = Hh.distanceTo(B(c, `${s}_Calf`).getWorldPosition(K)), L2 = K.distanceTo(B(c, `${s}_Foot`).getWorldPosition(T)), L = R + L2 - .006, h = Math.hypot(Hh.x - T0.x, Hh.z - T0.z);
    g.up = 0; if (g.s !== 'free' || on < .05) { const nd = G.dr + Hh.y - T0.y - Math.sqrt(Math.max(.01, L * L - h * h)); need = Math.max(need, Math.min(nd, .035)); if (nd > .035) g.up = Math.min(nd - .035, .1); }
  }
  G.dr += (clamp(need, 0, .04) - G.dr) * Math.min(1, dt * (need > G.dr ? 22 : 8)); if (G.dr < .0005) G.dr = 0;
  for (const s of SD) {
    const g = G[s], a = A[s]; g.u += (g.up - g.u) * Math.min(1, dt * 26); if (g.u < .001) g.u = 0;
    const th = g.u ? Math.asin(Math.min(.8, g.u / .14)) : 0; if (th) { const v = K.subVectors(a, TO[s]); q2.setFromAxisAngle(T.set(cs, 0, -sn), th); OUT[s].sub(v).add(v.applyQuaternion(q2)); }   // الرجل اللي ورا بترفع كعبها وتزق بصوابعها بدل ما الوسط ينزل
    if (Math.abs(g.ox) + Math.abs(g.oz) + Math.abs(g.tw) < .003 && OUT[s].y === a.y && (!str || str === 1) && !G.dr) continue;
    T.copy(fw); if (g.tw) T.applyAxisAngle(UP, g.tw * .5); c._ikFast = 1; c.legIK(s, OUT[s], T); c._ikFast = 0;
    const f = B(c, `${s}_Foot`); q1.setFromAxisAngle(UP, g.tw).multiply(FQ[s]); if (th) { q2.setFromAxisAngle(K.set(cs, 0, -sn), th); q1.premultiply(q2); } f.parent.getWorldQuaternion(q3).invert(); f.quaternion.copy(q3.multiply(q1)); f.updateMatrixWorld(true);
  }
  // الراس بتبص ناحية ما هيلف قبل الجسم
  G.hy += (clamp(wrap(c.targetYaw - c.yaw), -1.1, 1.1) * .55 - G.hy) * Math.min(1, dt * 10);
  if (c.mode === 'walk' && Math.abs(G.hy) > .01) { neckOnly(c, b => turnBone(b, G.hy * .5)); turnBone(B(c, 'Head'), G.hy * .5); }
}

// الجويستيك: السرعة بتزيد وتقل في لحظة بدل ما تبقى مفتاح، ولو ضهره للطريق بيلف الأول
export function joyStep(c, tx, tz, dt) {
  const J = c._jv || (c._jv = { x: 0, z: 0 }), m = Math.hypot(tx, tz);
  if (m > .05) { const d = wrap(Math.atan2(tx, tz) - c.yaw), k = .3 + .7 * Math.max(0, Math.cos(d)); tx *= k; tz *= k; }
  const e = 1 - Math.exp(-dt * (m > .05 ? 11 : 14)); J.x += (tx - J.x) * e; J.z += (tz - J.z) * e; return J;
}
