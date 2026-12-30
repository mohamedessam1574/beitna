// 🚦 زحمة حقيقية (نسخة 154): كل عربية ماشية في حارتها، بتقف في الإشارة وورا اللي قدامها وللناس اللي بتعدّي، وبتلف في التقاطعات بإشارة.
// اللي سايق موبايله هو اللي بيحسب الزحمة ويبعتها، فالتاني بيشوف نفس العربيات في نفس الأماكن.
import * as THREE from 'three';
import { VX, HZ, isMain, HW, laneOff, CURB, WALK, signalAt, hasSignal, JAY, LOTS, HOME, BUMPS } from './city.js?v=245';
import { carPool, KIND_LEN, KIND_W, CAR_K } from './car.js?v=245';
import { createCrowd } from './crowd.js?v=245';
import { slide, HL, HW2 } from './carphys.js?v=245';

const MASS = [1, .9, 1.25, 1, 1.45, 1.2, .34, 7];   // وزن كل نوع على وزن عربيتنا

export const KN = ['sedan', 'hatch', 'suv', 'taxi', 'micro', 'pickup', 'tuktuk', 'bus'], WT = [6, 5, 3, 5, 4, 2, 3, 1];
const COLS = ['#e9e9e4', '#b9bdc0', '#6f767c', '#2a2d31', '#7c1f22', '#1f3a5c', '#c9b896', '#3f5a48', '#a8a39a', '#8f2f24'];
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const wV = i => HW(isMain('v', i)), wH = i => HW(isMain('h', i));
const NODE = ax => ax === 'v' ? HZ : VX;
const boxHalf = (ax, k) => ax === 'v' ? wH(k) : wV(k);          // نص عرض التقاطع على طول طريقك
const posOf = (ax, i, d, off, a) => ax === 'v' ? [VX[i] - d * off, a] : [a, HZ[i] + d * off];
const yawOf = (ax, d) => ax === 'v' ? (d > 0 ? 0 : Math.PI) : (d > 0 ? Math.PI / 2 : -Math.PI / 2);
// أول تقاطع قدامك
export function nextNode(ax, a, d) { const N = NODE(ax); let best = -1, bd = 1e9; N.forEach((q, k) => { const x = d * (q - a); if (x > 0 && x < bd) { bd = x; best = k; } }); return { k: best, dist: bd }; }
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function createTraffic({ scene, loadGLB, light }) {
  const pools = KN.map((k, i) => carPool(k, k === 'bus' ? 3 : 14, scene, true));
  let cars = [], crowd = null, dead = false, seed = 1, t0el = 0; const parked = [];
  const names = light ? ['m_1', 'm_2', 'm_4', 'f_2', 'f_5'] : ['m_1', 'm_2', 'm_4', 'f_2', 'f_4', 'f_5'];
  createCrowd({ loadGLB, scene, names, clips: ['idle', 'walk', 'wave'], max: 22 }).then(c => { if (dead) return c.dispose(); crowd = c; if (R) people(); }).catch(e => console.warn('crowd', e));
  let R = null, nid = 1;
  const kindPick = r => { let x = r() * WT.reduce((a, b) => a + b, 0); for (let i = 0; i < WT.length; i++) if ((x -= WT[i]) < 0) return i; return 0; };

  /* ---------- الناس ---------- */
  const SHIRT = ['#e8e4da', '#3a4a63', '#7b2f33', '#4f6b4a', '#c9a96a', '#5b5f66', '#2a2c30', '#8aa0b4', '#b86a4a'], PANT = ['#2b2f3a', '#4a4338', '#3f5570', '#1f2024', '#6d6252'], DRESS = ['#1c1c22', '#4a2f4a', '#23403f', '#6b4a3a', '#2f3b5c', '#7a6a52'];
  const walkers = [], crossers = []; let jay = [], mech = null;
  const SEG = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) SEG.push(['v', i, HZ[j + 1] + wH(j + 1), HZ[j] - wH(j)]); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) SEG.push(['h', j, VX[i] + wV(i), VX[i + 1] - wV(i + 1)]);
  const yAt = (x, z) => { for (const L of Object.values(LOTS)) { const q = L.rect; if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) return 0; } return CURB; };
  function people() {
    walkers.length = crossers.length = 0; crowd.people.length = 0; const r = rng(seed + 5);
    const dress = P => { if (P.model === 'f_5') { P.bottom = P.top = DRESS[(r() * DRESS.length) | 0]; } else if (r() < .75) { P.top = SHIRT[(r() * SHIRT.length) | 0]; P.bottom = PANT[(r() * PANT.length) | 0]; } P.scale = .93 + r() * .1; return P; };
    for (const [ax, i, a, b] of SEG) for (const sd of [-1, 1]) { const n = light ? 2 : 3; for (let k = 0; k < n; k++) { const P = dress(crowd.add({ g: r() < .52 ? 'm' : 'f', clip: 'walk', rnd: r })); walkers.push({ P, ax, i, a: a + 5, b: b - 5, off: sd * (HW(isMain(ax, i)) + 1.7 + r() * 1.5), v: 1.05 + r() * .5, ph: r() * 200, stop: r() < .22 ? r() : 0 }); } }
    // عبور المشاة عند الإشارات
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) if (hasSignal(i, j)) for (const [ax, d] of [['v', -1], ['v', 1], ['h', -1], ['h', 1]]) { const N = NODE(ax), nk = (ax === 'v' ? j : i) + (ax === 'v' ? -d : d); if (nk < 0 || nk >= N.length) continue; for (let k = 0; k < 2; k++) { const P = dress(crowd.add({ g: r() < .5 ? 'm' : 'f', clip: 'idle', rnd: r })); crossers.push({ P, i, j, ax, d, k, h: (r() * 1e6) | 0 }); } }
    if (LOTS.gas.shop) { const S = LOTS.gas.shop; mech = crowd.add({ g: 'm', clip: 'idle', rnd: r }); if (mech) Object.assign(mech, { top: '#2b4a78', bottom: '#223452', scale: 1, x: S.mx, z: S.mz, yaw: S.yaw, w0: 0 }); }
    jay = JAY.map((J, n) => ({ ...J, n, P: dress(crowd.add({ g: n % 3 ? 'm' : 'f', clip: 'idle', rnd: r })), side: n % 2 ? 1 : -1, p: 0, st: 0, t: 0 }));
  }
  const near = (x, z, m) => R && Math.hypot(x - R.x, z - R.z) < m;
  // اللي قدام العربية بينط على جنب: مفيش حد بيتلمس. المكان من مكان العربية، فالاتنين بيشوفوه
  function dodge(P, me, dt) {
    let ox = P.dx || 0, oz = P.dz || 0; if (!me) return; const f = Math.sin(me.yaw), k = Math.cos(me.yaw), v = Math.abs(me.v || 0), x = P.x + ox - me.x, z = P.z + oz - me.z; P.jump = 0;
    if (Math.abs(x) + Math.abs(z) < 26) { const lz = (x * f + z * k) * (me.v < 0 ? -1 : 1), lx = x * k - z * f, s = lx < 0 ? -1 : 1, a = Math.abs(lx);
      if ((v > 1.1 && lz > -HL - .4 && lz < HL + .8 + v * .85 && a < HW2 + .7) || (lz > -HL - .3 && lz < HL + .3 && a < HW2 + .3)) { const in2 = Math.abs(lz) < HL + .3 && a < HW2 + .3, q = in2 ? Math.max(dt * 4.6, HW2 + .3 - a) : Math.min(dt * 4.6, HW2 + .75 - a); ox += k * s * q; oz -= f * s * q; P.jump = 1; P.dyaw = Math.atan2(k * s, -f * s); P.dt = .5; } }
    if (!P.jump && (ox || oz)) { if ((P.dt = (P.dt || 0) - dt) <= 0) { const d = Math.hypot(ox, oz), q = Math.max(0, d - dt * 1.2) / d; if (q * d < .02) ox = oz = 0; else { ox *= q; oz *= q; } } }
    P.dx = ox; P.dz = oz; P.x += ox; P.z += oz; if (P.jump) { P.yaw = P.dyaw; P.clip = 'walk'; P.v = 3.6; }
  }
  const live = [];     // الناس اللي على الأسفلت دلوقتي (العربيات بتقف لهم)
  function peopleTick(dt, t, me, host) {
    if (!crowd) return; live.length = 0;
    for (const w of walkers) { // رايح جاي على الرصيف، والمكان محسوب من الوقت فبيبان زي بعضه على الموبايلين
      const L = w.b - w.a, u = ((t * w.v + w.ph) % (2 * L) + 2 * L) % (2 * L), f = u < L, a = f ? w.a + u : w.b - (u - L), P = w.P, x = w.ax === 'v' ? VX[w.i] + w.off : a, z = w.ax === 'v' ? a : HZ[w.i] + w.off;
      if (!near(x, z, 80)) { P.visible = false; continue; } P.visible = true; P.x = x; P.z = z; P.y = yAt(x, z); P.v = w.v; P.clip = 'walk'; const want = yawOf(w.ax, f ? 1 : -1); P.yaw += wrap(want - P.yaw) * Math.min(1, dt * 5); dodge(P, me, dt); P.y = yAt(P.x, P.z);
    }
    for (const c of crossers) {
      const nx = VX[c.i], nz = HZ[c.j], P = c.P; if (!near(nx, nz, 75)) { P.visible = false; continue; } P.visible = true;
      const h = c.ax === 'v' ? wV(c.i) : wH(c.j), e = (c.ax === 'v' ? wH(c.j) : wV(c.i)) + 2.4, r0 = rng(c.h);
      // دورة الإشارة: الشارع ده أحمر من 14.5 لحد 30
      let k = t + c.i * 4 + c.j * 9; if (c.ax === 'h') k += 15; const cyc = Math.floor(k / 30), ph = k - cyc * 30, rc = rng(c.h + cyc * 101), dir = (cyc + c.k) % 2 ? 1 : -1, st = 15.4 + c.k * .9 + rc() * 1.4, sp = 1.35 + rc() * .3, go = ph - st, W = h + 1.3, along = (c.ax === 'v' ? 1 : -1) * c.d * 0 + (c.k ? .9 : -.7) + (rc() - .5) * .5;
      const u = Math.max(0, Math.min(1, go * sp / (2 * W))), o = -dir * W + dir * 2 * W * u, q = (c.ax === 'v' ? nz : nx) + (c.ax === 'v' ? c.d : c.d) * (e + along); const x = c.ax === 'v' ? nx + o : q, z = c.ax === 'v' ? q : nz + o;
      P.x = x; P.z = z; P.y = Math.abs(o) > h ? CURB : 0; const mv = u > 0 && u < 1; crowd.set(P, mv ? 'walk' : 'idle'); P.v = sp; const yw = c.ax === 'v' ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (dir > 0 ? 0 : Math.PI); P.yaw = u < 1 ? yw : yw + .8; dodge(P, me, dt); if (mv && Math.abs(o) < h + .4) live.push(P);
    }
    if (mech) { const S = LOTS.gas.shop, P = mech, W = api.work; P.visible = near(S.x, S.z, 70); if (P.visible && me) { const tx = W ? W[0] : S.mx, tz = W ? W[1] : S.mz, dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz), c = Math.hypot(me.x - S.x, me.z - S.z); if (d > .12) { const q = Math.min(d, dt * 1.7); P.x += dx / d * q; P.z += dz / d * q; { const f = Math.sin(me.yaw), k = Math.cos(me.yaw), X = P.x - me.x, Z = P.z - me.z, lz = X * f + Z * k, lx = X * k - Z * f, ez = HL + .45 - Math.abs(lz), ex = HW2 + .45 - Math.abs(lx); if (ez > 0 && ex > 0) { if (ex < ez) { const e = ex * Math.sign(lx || 1); P.x += k * e; P.z -= f * e; const w = Math.sign((tx - me.x) * f + (tz - me.z) * k - lz) * q; P.x += f * w; P.z += k * w; } else { const e = ez * Math.sign(lz || 1); P.x += f * e; P.z += k * e; const w = Math.sign((tx - me.x) * k - (tz - me.z) * f - lx) * q; P.x += k * w; P.z -= f * w; } } } P.v = 1.7; crowd.set(P, 'walk'); P.yaw = Math.atan2(dx, dz); } else { crowd.set(P, W ? 'wave' : c < 16 && api.hello ? 'wave' : 'idle'); const w = W || c < 16 ? Math.atan2(me.x - P.x, me.z - P.z) : S.yaw; P.yaw += wrap(w - P.yaw) * Math.min(1, dt * 5); } P.y = 0; } }
    for (const J of jay) {
      const h = HW(isMain(J.ax, J.i)), P = J.P, W = h + 1, c = J.ax === 'v' ? VX[J.i] : HZ[J.i], at = o => J.ax === 'v' ? [c + o, J.at] : [J.at, c + o]; const [jx, jz] = at(0); if (!near(jx, jz, 80)) { P.visible = false; if (host && J.st !== 1) J.st = 0; continue; } P.visible = true;
      if (host && me) { // بيستنى لحد ما العربية تهدى أو تبعد
        J.t += dt; const dist = Math.hypot(me.x - jx, me.z - jz), f = Math.sin(me.yaw), fz = Math.cos(me.yaw), ahead = (jx - me.x) * f + (jz - me.z) * fz, eta = me.v > .5 ? ahead / me.v : 99;
        const others = cars.some(q => Math.hypot(q.x - jx, q.z - jz) < 16 && q.v > 2.5);
        if (J.st === 0 && J.t > 2 && dist < 60 && !others && (ahead < 4 || eta > 5.5 || (me.v < 2.5 && dist < 22))) { J.st = 1; J.p = 0; J.polite = me.v < 2.5 && dist < 22 && ahead > 3; }
        else if (J.st === 1) { const o = -J.side * W + J.side * 2 * W * J.p, [px, pz] = at(o + J.side * .9), danger = Math.hypot(px - me.x - f * 2.2, pz - me.z - fz * 2.2) < 2.6 && Math.abs(me.v) > .8; if (!danger) J.p = Math.min(1, J.p + dt * 1.6 / (2 * W)); J.hold = danger; if (J.p >= 1) { J.st = 2; J.t = 0; J.side *= -1; J.p = 0; } }
        else if (J.st === 2 && J.t > 9) { J.st = 0; J.t = 0; }
      }
      const o = -J.side * W + J.side * 2 * W * (J.st === 1 ? J.p : 0), [x, z] = at(o); P.x = x; P.z = z; P.y = Math.abs(o) > h ? CURB : 0; const mv = J.st === 1 && !J.hold; crowd.set(P, mv ? (J.p > .15 && J.p < .5 && J.polite ? 'walk' : 'walk') : J.st === 0 && near(x, z, 30) ? 'wave' : 'idle'); P.v = 1.6; P.yaw = J.ax === 'v' ? (J.side > 0 ? Math.PI / 2 : -Math.PI / 2) : (J.side > 0 ? 0 : Math.PI); dodge(P, me, dt); if (J.st === 1) live.push(P);
    }
  }
  /* ---------- العربيات ---------- */
  let eye = null; const seen = (x, z) => { if (!eye) return false; const e = eye.matrixWorld.elements, dx = x - e[12], dz = z - e[14], d = Math.hypot(dx, dz) || 1; return (-e[8] * dx - e[10] * dz) / d > .55; };   // الكاميرا شايفة المكان ده؟
  // اتخبطت: بتتزحلق وتقف وتنوّر الانتظار، وبعد شوية بترجع حارتها بالدركسيون
  function hurt(c, dt, me) {
    c.brake = 1; c.ind = 3; c.v = 0; if (c.turn) { const T = c.turn; Object.assign(c, { ax: T.ax, i: T.i, d: T.d, lane: T.lane, turn: null, plan: null }); }
    if (!slide(c, dt)) { c.fbT = 0; for (const o of cars.concat(parked)) { if (o === c) continue; const x = o.x - c.x, z = o.z - c.z, d = Math.hypot(x, z), q = (Math.abs(x * Math.sin(o.yaw) + z * Math.cos(o.yaw)) > Math.abs(x * Math.cos(o.yaw) - z * Math.sin(o.yaw)) ? o.len : o.wd) / 2 + 1.1; if (d < q && d > .01) { const vn = (c.vx * x + c.vz * z) / d; if (vn > 0) { api.loose(o); o.st ||= 0; o.vx += x / d * vn * .5; o.vz += z / d * vn * .5; c.vx -= x / d * vn * .6; c.vz -= z / d * vn * .6; } } } return; } c.fbT = (c.fbT || 0) + dt; if (c.fbT < 2.8) return;
    const M = isMain(c.ax, c.i), off = laneOff(M, c.lane), a = c.ax === 'v' ? c.z : c.x, [x, z] = posOf(c.ax, c.i, c.d, off, a), lat = Math.hypot(c.x - x, c.z - z), dy = wrap(yawOf(c.ax, c.d) - c.yaw), dm = Math.hypot(c.x - me.x, c.z - me.z);
    if ((lat < .25 && Math.abs(dy) < .1) || (dm > 55 && !seen(c.x, c.z))) { c.fb = 0; c.a = a; c.plan = null; if (lat > .5) { c.x = x; c.z = z; } return; }
    if (Math.abs(dy) > 1.3) return; const [tx, tz] = posOf(c.ax, c.i, c.d, off, a + c.d * 7), e = wrap(Math.atan2(tx - c.x, tz - c.z) - c.yaw), fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
    for (const o of [me, ...cars, ...live]) { if (o === c) continue; const x = o.x - c.x, z = o.z - c.z, f = x * fx + z * fz; if (f > 0 && f < 5.6 && Math.abs(x * fz - z * fx) < 2) return; }
    c.brake = 0; c.v = 2.2; c.yaw += 2.2 / 3 * Math.tan(Math.max(-.55, Math.min(.55, e * 1.3))) * dt; c.x += Math.sin(c.yaw) * 2.2 * dt; c.z += Math.cos(c.yaw) * 2.2 * dt; c.roll += 2.2 * dt / .36;
  }
  function spawn(r, me, first) {
    for (let tr = 0; tr < 14; tr++) {
      const [ax, i, a0, b0] = SEG[(r() * SEG.length) | 0], M = isMain(ax, i), d = r() < .5 ? 1 : -1, lane = M ? (r() * 2) | 0 : 0, a = a0 + 8 + r() * (b0 - a0 - 16), off = laneOff(M, lane), [x, z] = posOf(ax, i, d, off, a);
      const dist = me ? Math.hypot(x - me.x, z - me.z) : 99; if (!first && dist < 150 && seen(x, z)) continue; if (dist < (first ? 16 : 95) || dist > (first ? 150 : 165)) continue;
      if (cars.some(c => Math.hypot(c.x - x, c.z - z) < 14)) continue;
      const k = kindPick(r); if (KN[k] === 'bus' && (!M || cars.filter(c => c.k === k).length > 1)) continue; if (KN[k] === 'tuktuk' && M) continue;
      return { id: nid = (nid % 1290) + 1, k, c: KN[k] === 'taxi' || KN[k] === 'micro' ? 0 : (r() * COLS.length) | 0, ax, i, d, lane, a, x, z, yaw: yawOf(ax, d), v: 6, turn: null, plan: null, ind: 0, brake: 0, roll: 0, v0: (M ? 11.5 : 8.5) * (.85 + r() * .3) * (KN[k] === 'tuktuk' ? .75 : KN[k] === 'bus' ? .8 : 1), len: KIND_LEN[KN[k]] * CAR_K, wd: KIND_W[KN[k]] * CAR_K, stuck: 0 };
    }
    return null;
  }
  function planTurn(c, k) { // يكمّل ولا يلف
    const o = [], N = NODE(c.ax), ox = c.ax === 'v' ? 'h' : 'v', ON = NODE(ox), here = c.i; const ahead = k + (c.ax === 'v' ? -c.d : c.d);
    if (ahead >= 0 && ahead < N.length) o.push(['S', 3]); if (KN[c.k] !== 'bus') for (const nd of [1, -1]) { const nx = here + (ox === 'v' ? -nd : nd); if (nx < 0 || nx >= ON.length) continue; const right = c.ax === 'v' ? -c.d : c.d; o.push([nd === right ? 'R' : 'L', 1, nd]); }
    if (!o.length || (KN[c.k] === 'bus' && !o.some(q => q[0] === 'S'))) { for (const nd of [1, -1]) { const nx = here + (ox === 'v' ? -nd : nd); if (nx >= 0 && nx < ON.length) o.push([nd === (c.ax === 'v' ? -c.d : c.d) ? 'R' : 'L', 1, nd]); } }
    let x = R.r() * o.reduce((s, q) => s + q[1], 0); for (const q of o) if ((x -= q[1]) < 0) return { t: q[0], d: q[2], k }; return { t: o[0][0], d: o[0][2], k };
  }
  function step(c, dt, t, me) {
    if (c.fb) return hurt(c, dt, me);
    let gap = 1e3, lead = 0; const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
    const see = (x, z, len, w, v) => { const dx = x - c.x, dz = z - c.z, f = dx * fx + dz * fz; if (f < .2 || f > 34) return; const l = Math.abs(dx * fz - dz * fx); if (l > (c.wd + w) / 2 + (c.turn ? .1 : .25)) return; const g = f - (c.len + len) / 2; if (g < gap) { gap = g; lead = v; } };
    if (me) { see(me.x, me.z, 5, 2.1, Math.max(0, me.v * Math.cos(me.yaw - c.yaw))); for (const s of [1.5, -1.5]) see(me.x + Math.sin(me.yaw) * s, me.z + Math.cos(me.yaw) * s, 1.6, 2, Math.max(0, me.v * Math.cos(me.yaw - c.yaw))); }
    if (!(c.turn && c.stuck > 4)) for (const o of cars) if (o !== c && Math.abs(o.x - c.x) + Math.abs(o.z - c.z) < 44) see(o.x, o.z, o.len, o.wd, Math.max(0, o.v * Math.cos(o.yaw - c.yaw)));
    for (const p of live) see(p.x, p.z, .8, 1.0, 0);
    let v0 = c.v0 * (1 - wet * .22); c.ind = 0;
    if (!c.turn) {
      const n = nextNode(c.ax, c.a, c.d); if (n.k >= 0) {
        if (n.dist < 42 && (!c.plan || c.plan.k !== n.k)) c.plan = planTurn(c, n.k);
        const stop = n.dist - boxHalf(c.ax, n.k) - 5.6 - c.len / 2; if (c.plan && c.plan.t !== 'S') { c.ind = c.plan.t === 'L' ? 1 : 2; if (n.dist < 26) v0 = Math.min(v0, 5.2); }
        const sg = signalAt(c.ax === 'v' ? c.i : n.k, c.ax === 'v' ? n.k : c.i, c.ax, t); let wait = sg === 0 || (sg === 1 && stop > c.v * c.v / 6);
        if (!wait && c.plan && c.plan.t === 'L' && stop < 6) { // اللي بيلف شمال بيستنى اللي جاي قصاده
          const N = NODE(c.ax)[n.k]; for (const o of cars) if (o !== c && !o.turn && o.ax === c.ax && o.i === c.i && o.d === -c.d) { const q = o.d * (N - o.a); if (q > -6 && q < 30 && o.v > 1.5) wait = c.stuck < 6; } }
        const nd = c.ax === 'v' ? c.i * 9 + n.k : n.k * 9 + c.i; if (!wait && c.plan && c.plan.t !== 'S' && stop < 6 && cars.some(o => o !== c && o.turn && o.turn.nd === nd)) wait = c.stuck < 9;   // واحدة بس بتلف في التقاطع في نفس الوقت
        if (wait && stop > -1 && stop < gap) { gap = Math.max(.05, stop); lead = 0; }
        for (const b of BUMPS) if (b.ax === c.ax && b.i === c.i) { const q = c.d * (b.at - c.a); if (q > -3 && q < 14) v0 = Math.min(v0, 3.6); }
        if (n.dist <= boxHalf(c.ax, n.k) + .5 && c.plan && c.plan.t !== 'S') { // دخل التقاطع: قوس
          const ox = c.ax === 'v' ? 'h' : 'v', oi = n.k, od = c.plan.d, M = isMain(ox, oi), ln = M ? (c.plan.t === 'R' ? 1 : 0) : 0, hb = (c.ax === 'v' ? wV(c.i) : wH(c.i)) + .5, P0 = [c.x, c.z], P2 = posOf(ox, oi, od, laneOff(M, ln), (c.ax === 'v' ? VX[c.i] : HZ[c.i]) + od * hb), P1 = c.ax === 'v' ? [c.x, P2[1]] : [P2[0], c.z]; let L = 0, px = P0; for (let q = 1; q <= 10; q++) { const u = q / 10, x = (1 - u) ** 2 * P0[0] + 2 * u * (1 - u) * P1[0] + u * u * P2[0], z = (1 - u) ** 2 * P0[1] + 2 * u * (1 - u) * P1[1] + u * u * P2[1]; L += Math.hypot(x - px[0], z - px[1]); px = [x, z]; }
          c.turn = { P0, P1, P2, L, s: 0, ax: ox, i: oi, d: od, lane: ln, t: c.plan.t, nd }; c.plan = null; }
      }
    }
    if (c.turn) { v0 = Math.min(v0, 5); c.ind = c.turn.t === 'L' ? 1 : 2; }
    const s0 = 1.7, ss = s0 + Math.max(0, c.v * 1.15 + c.v * (c.v - lead) / 5), acc = gap < s0 * .6 ? -7 : 1.9 * (1 - (c.v / v0) ** 4 - (gap < 90 ? (ss / Math.max(.4, gap)) ** 2 : 0));
    const ac = Math.max(-7, acc); c.v = Math.max(0, c.v + ac * dt); c.brake = ac < -.9 || c.v < .15 ? 1 : 0; c.stuck = c.v < .3 ? c.stuck + dt : 0;
    const ds = c.v * dt; c.roll += ds / .36;
    if (c.turn) { const T = c.turn; T.s += ds; const u = Math.min(1, T.s / T.L), x = (1 - u) ** 2 * T.P0[0] + 2 * u * (1 - u) * T.P1[0] + u * u * T.P2[0], z = (1 - u) ** 2 * T.P0[1] + 2 * u * (1 - u) * T.P1[1] + u * u * T.P2[1], tx = 2 * (1 - u) * (T.P1[0] - T.P0[0]) + 2 * u * (T.P2[0] - T.P1[0]), tz = 2 * (1 - u) * (T.P1[1] - T.P0[1]) + 2 * u * (T.P2[1] - T.P1[1]); c.x = x; c.z = z; c.yaw = Math.atan2(tx, tz); if (u >= 1) { c.ax = T.ax; c.i = T.i; c.d = T.d; c.lane = T.lane; c.a = T.ax === 'v' ? z : x; c.turn = null; } }
    else { c.a += c.d * ds; const off = laneOff(isMain(c.ax, c.i), c.lane), [x, z] = posOf(c.ax, c.i, c.d, off, c.a), lat = c.ax === 'v' ? c.x - x : c.z - z, k = Math.min(1, dt * 1.6); if (c.ax === 'v') { c.x += (x - c.x) * k; c.z = z; } else { c.z += (z - c.z) * k; c.x = x; } c.yaw += wrap(yawOf(c.ax, c.d) - c.yaw) * Math.min(1, dt * 5); }
  }
  /* ---------- الراكنين على الجنب وفي الساحات ---------- */
  function park() {
    parked.length = 0; const r = rng(seed + 9);
    for (const [ax, i, a, b] of SEG) { if (isMain(ax, i)) continue; for (const d of [-1, 1]) for (let q = a + 12; q < b - 12; q += 6.2) { if (r() < .42) continue; const [x, z] = posOf(ax, i, d, 5.05, q + .1); if (Object.values(LOTS).some(L => { const e = L.rect; return x > e.x0 - 9 && x < e.x1 + 9 && z > e.z0 - 7 && z < e.z1 + 7; })) continue; if (Math.abs(z - HOME.z) < 3 && x > HOME.x - 9 && x < HOME.x + 30) continue; if (JAY.some(j => j.ax === ax && j.i === i && Math.abs(j.at - q) < 5) || BUMPS.some(j => j.ax === ax && j.i === i && Math.abs(j.at - q) < 4)) continue; const k = [0, 1, 1, 0, 2, 5, 0][(r() * 7) | 0]; parked.push({ k, c: (r() * COLS.length) | 0, x: x + (r() - .5) * .25, z: z + (r() - .5) * .25, yaw: yawOf(ax, d) + (r() - .5) * .05, len: KIND_LEN[KN[k]] * CAR_K, wd: KIND_W[KN[k]] * CAR_K }); } }
    for (const [id, L] of Object.entries(LOTS)) if (id !== 'gas') L.bays.forEach((b, k) => { if (k === L.free || k === L.free - 1 || r() < .2) return; const kk = [0, 1, 2, 0, 1][(r() * 5) | 0]; parked.push({ k: kk, c: (r() * COLS.length) | 0, x: b.x, z: b.z, yaw: b.yaw + (r() < .3 ? Math.PI : 0) + (r() - .5) * .06, len: KIND_LEN[KN[kk]] * CAR_K, wd: KIND_W[KN[kk]] * CAR_K }); });
  }
  /* ---------- اللي سايق بيبعت، واللي جنبه بيستقبل ---------- */
  function pack(me) { // اللي قريبين بس. كل عربية: رقم، نوع، لون، مكان، اتجاه، إشارات
    const L = cars.filter(c => Math.hypot(c.x - me.x, c.z - me.z) < 120).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z)).slice(0, 18), e = n => Math.round(n).toString(36);
    return L.map(c => [e(c.id), c.k, c.c, e((c.x + 300) * 10), e((c.z + 500) * 10), e((wrap(c.yaw) + Math.PI) * 40), (c.brake ? 1 : 0) + c.ind * 2].join('.')).join('_') + '|' + jay.filter(J => J.st === 1 || J.st === 2).map(J => [J.n, J.st, J.side > 0 ? 1 : 0, e(J.p * 200), J.hold ? 1 : 0].join('.')).join('_') + (parked.some(c => c.mvd) ? '|' + parked.map((c, i) => c.mvd ? [e(i), e((c.x + 300) * 10), e((c.z + 500) * 10), e((wrap(c.yaw) + Math.PI) * 40)].join('.') : '').filter(Boolean).slice(-14).join('_') : '');
  }
  const DEL = .42; let hist = new Map(), jrec = [];
  function recv(str, T) {
    const [a, j, pk] = String(str || '').split('|'); if (pk) for (const s of pk.split('_')) { const q = s.split('.'), c = parked[parseInt(q[0], 36)]; if (c && q.length > 3) c.to = [parseInt(q[1], 36) / 10 - 300, parseInt(q[2], 36) / 10 - 500, parseInt(q[3], 36) / 40 - Math.PI]; } const seen = new Set();
    if (a) for (const s of a.split('_')) { const q = s.split('.'); if (q.length < 7) continue; const id = parseInt(q[0], 36); let h = hist.get(id); if (!h) hist.set(id, h = { k: +q[1], c: +q[2], P: [], roll: 0, brake: 0, ind: 0 }); h.P.push({ t: T, x: parseInt(q[3], 36) / 10 - 300, z: parseInt(q[4], 36) / 10 - 500, y: parseInt(q[5], 36) / 40 - Math.PI }); if (h.P.length > 5) h.P.shift(); h.f = +q[6]; seen.add(id); }
    for (const [id] of hist) if (!seen.has(id)) hist.delete(id);
    jrec = j ? j.split('_').map(s => s.split('.')) : [];
    for (const J of jay) { const q = jrec.find(x => +x[0] === J.n); if (q) { J.st = +q[1]; J.side = +q[2] ? 1 : -1; J.p = parseInt(q[3], 36) / 200; J.hold = !!+q[4]; } else J.st = 0; }
  }
  const lampv = [0, 0, 0, 0];
  let night = false, wet = 0;
  function draw(dt, t, me, cam, T) {
    pools.forEach(p => p.begin()); const bl = Math.floor(t * 2.8) % 2;
    const put = (c, br, ind, roll) => { const d = Math.hypot(c.x - cam.x, c.z - cam.z); if (d > 190 || d < api.clear) return; lampv[0] = night ? 2.4 : wet > .4 ? 1.7 : 0; lampv[1] = br ? 2.6 : night || wet > .4 ? .7 : 0; lampv[2] = ind & 1 && bl ? 2.6 : 0; lampv[3] = ind & 2 && bl ? 2.6 : 0; pools[c.k].put(c.x, c.y || 0, c.z, c.yaw, COLS[c.c] || COLS[0], lampv, roll, 0, d > 30); };
    for (const c of parked) { if (c.fb) { if (slide(c, dt)) c.fb = 0; } else if (c.to) { const q = Math.min(1, dt * 9); c.x += (c.to[0] - c.x) * q; c.z += (c.to[1] - c.z) * q; c.yaw += wrap(c.to[2] - c.yaw) * q; } const d = Math.hypot(c.x - me.x, c.z - me.z); if (d < 110 && Math.hypot(c.x - cam.x, c.z - cam.z) > api.clear) { lampv.fill(0); pools[c.k].put(c.x, 0, c.z, c.yaw, COLS[c.c], lampv, 0, 0, d > 24); } }
    if (R.host) for (const c of cars) put(c, c.brake, c.ind, c.roll); else for (const h of hist.values()) { const q = T - DEL, P = h.P; let a = P[0], b = P[P.length - 1]; for (let i = 0; i < P.length - 1; i++) if (q >= P[i].t && q <= P[i + 1].t) { a = P[i]; b = P[i + 1]; } if (q > P[P.length - 1].t) { a = P[Math.max(0, P.length - 2)]; b = P[P.length - 1]; } const k = b.t > a.t ? Math.min(1.8, Math.max(0, (q - a.t) / (b.t - a.t))) : 0, ox = h.x, oz = h.z; h.x = a.x + (b.x - a.x) * k; h.z = a.z + (b.z - a.z) * k; h.yaw = a.y + wrap(b.y - a.y) * Math.min(1.2, k); if (ox !== undefined) h.roll += Math.hypot(h.x - ox, h.z - oz) / .36; put(h, h.f & 1, h.f >> 1, h.roll); }
    pools.forEach(p => p.end());
  }
  const api = {
    clear: 0, work: null, hello: 0, get crowd() { return crowd; }, parked, live, get cars() { return cars; }, KN, get jay() { return jay; },
    begin({ seed: s, host, x, z }) { seed = s | 0; R = { r: rng(seed + 3), host, x, z }; cars = []; hist.clear(); park(); if (crowd) people(); if (host) for (let i = 0; i < (light ? 20 : 28); i++) { const c = spawn(R.r, { x, z }, true); c && cars.push(c); } },
    // me: عربيتنا { x, z, yaw, v }، T: وقت الشبكة بالثواني من بداية المشوار
    update(dt, T, me, cam) {
      if (!R) return; R.x = me.x; R.z = me.z; eye = cam;
      peopleTick(dt, T, me, R.host);
      if (R.host) { for (const c of cars) step(c, dt, T, me); cars = cars.filter(c => Math.hypot(c.x - me.x, c.z - me.z) < 175 && (c.stuck < 45 || seen(c.x, c.z))); if (cars.length < (light ? 20 : 28) && R.r() < dt * 3) { const c = spawn(R.r, me, false); c && cars.push(c); } }
      draw(dt, T, me, cam.position, T); crowd && crowd.update(dt, cam, 68);
    },
    seen: () => [...hist.values()].map(h => { const P = h.P[h.P.length - 1]; return [h.k, P.x, P.z]; }),
    pack, recv, setNight(n) { night = n; }, setWet(k) { wet = k; },
    // العربيات القريبة كأجسام حرة، عشان الخبطة تحرّكهم بجد
    around(x, z, m = 8) { const o = []; for (const c of parked) if (Math.abs(c.x - x) < m && Math.abs(c.z - z) < m) { c.st = 1; o.push(c); } if (R && R.host) for (const c of cars) if (Math.abs(c.x - x) < m + 3 && Math.abs(c.z - z) < m + 3) o.push(c); for (const c of o) if (!c.hl) { c.hl = c.len / 2; c.hw = c.wd / 2; c.m = MASS[c.k]; c.k2 = (c.len * c.len + c.wd * c.wd) / 12; } return o; },
    loose(c) { if (!c.fb) { c.fb = 1; const v = c.st ? 0 : c.v; c.vx = Math.sin(c.yaw) * v; c.vz = Math.cos(c.yaw) * v; c.r = 0; } if (c.st) c.mvd = 1; c.fbT = 0; return c; },
    // بندوّر على خبطة: دايرة عند x,z
    hit(x, z, r) { let best = null; const test = (c, mv) => { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), dx = x - c.x, dz = z - c.z; if (Math.abs(dx) + Math.abs(dz) > 14) return; const f = dx * fx + dz * fz, l = dx * fz - dz * fx, cf = Math.max(-c.len / 2 + .15, Math.min(c.len / 2 - .15, f)), cl = Math.max(-c.wd / 2 + .1, Math.min(c.wd / 2 - .1, l)); let ex = f - cf, el = l - cl, d = Math.hypot(ex, el); if (d > r) return; let p = r - d; if (d < 1e-4) { const a = c.wd / 2 - Math.abs(l); el = Math.sign(l) || 1; ex = 0; d = 1; p = a + r; } if (!best || p > best.p) best = { c, p, nx: (ex * fx + el * fz) / d, nz: (ex * fz - el * fx) / d, mv }; }; for (const c of parked) test(c, false); if (R && R.host) for (const c of cars) test(c, true); else for (const h of hist.values()) if (h.x !== undefined) test({ ...h, len: KIND_LEN[KN[h.k]] * CAR_K, wd: KIND_W[KN[h.k]] * CAR_K }, true); return best; },
    end() { R = null; pools.forEach(p => { p.begin(); p.end(); }); if (crowd) crowd.people.forEach(p => (p.visible = false)), crowd.update(0, null); },
    dispose() { dead = true; pools.forEach(p => p.dispose()); crowd && crowd.dispose(); },
  };
  return api;
}
