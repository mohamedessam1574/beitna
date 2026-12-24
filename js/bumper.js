// 🚗 عربيات التصادم (نسخة 167): عربية ليها وزن، بتلف وبتزحلق، والخبطة بترد حسب قوتها ومكانها
// كل موبايل بيسوق عربيته من غير أي تأخير، وبيتوقع عربية التاني لحد اللحظة دي بنفس الحسبة، والخبطات بتتسجل في كشف واحد على النت
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const RAD = .80, OFF = .17, VMAX = 3.7, INER = .30, STEP = 1 / 60;
export const mkCar = i => ({ i, x: 0, z: 0, y: 0, vx: 0, vz: 0, w: 0, st: 0, is: 0, ig: 0, slip: 0, slide: 0, ex: 0, ez: 0, ey: 0, jx: 0, jz: 0, jvx: 0, jvz: 0, jw: 0, mode: 'off', tx: 0, tz: 0, tt: 0, stuck: 0 });
export const put = (c, x, z, y) => Object.assign(c, { x, z, y, vx: 0, vz: 0, w: 0, st: 0, is: 0, ig: 0, slip: 0, slide: 0, ex: 0, ez: 0, ey: 0 });

// الموتور والدركسيون والكاوتش: الجنب بيمسك لحد حد معيّن وبعده بيزحلق، وبعد الخبطة المسكة بتقل ثواني
export function drive(c, dt) {
  const s = Math.sin(c.y), k = Math.cos(c.y); let vf = c.vx * s + c.vz * k, vs = c.vx * k - c.vz * s; const gas = c.ig, grip = 1 - .75 * c.slip;
  c.st += (c.is - c.st) * Math.min(1, dt * 9);
  let a; if (Math.abs(gas) > .06) { const want = gas * VMAX * (gas < 0 ? .62 : 1), lim = gas * vf < 0 ? 7.5 : 4.4; a = cl((want - vf) * 5, -lim, lim) * (.35 + .65 * grip); } else a = -vf * .55 - Math.sign(vf) * Math.min(.45, Math.abs(vf) / dt * .5);
  vf += a * dt;
  const turn = -c.st * (cl(vf / 1.12, -2.5, 2.5) + (Math.abs(gas) > .1 ? Math.sign(gas) * .9 * (1 - Math.min(1, Math.abs(vf))) : 0)); c.w += (turn - c.w) * (1 - Math.exp(-dt * 7.5 * grip));
  c.slide = Math.abs(vs); vs -= cl(vs * 9 * dt, -6 * grip * dt, 6 * grip * dt); c.slip = Math.max(0, c.slip - dt / .75);
  c.vx = s * vf + k * vs; c.vz = k * vf - s * vs; c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.w * dt;
}
const kick = (c, jx, jz, rx, rz) => { c.vx += jx; c.vz += jz; c.w = cl(c.w + (rz * jx - rx * jz) / INER, -6, 6); };
export function jolt(c, dx, dz) { const s = Math.sin(c.y), k = Math.cos(c.y); c.jvx -= (dx * k - dz * s) * .62; c.jvz -= (dx * s + dz * k) * .62; const m = Math.hypot(c.jvx, c.jvz); if (m > 2.4) { c.jvx *= 2.4 / m; c.jvz *= 2.4 / m; } }
export function springs(c, dt) { for (const [p, v] of [['jx', 'jvx'], ['jz', 'jvz']]) { c[v] += (-95 * c[p] - 10.5 * c[v]) * dt; c[p] = cl(c[p] + c[v] * dt, -.22, .22); } c.ex *= Math.exp(-dt * 9); c.ez *= Math.exp(-dt * 9); c.ey *= Math.exp(-dt * 9); }
// خبطة عند نقطة: ارتداد + احتكاك الكاوتش، فالخبطة اللي مش في النص بتلف العربية
function impulse(a, b, nx, nz, px, pz, e, mu, wa = 1, wb = 1) {
  const ax = px - a.x, az = pz - a.z, bx = b ? px - b.x : 0, bz = b ? pz - b.z : 0, vx = a.vx + a.w * az - (b ? b.vx + b.w * bz : 0), vz = a.vz - a.w * ax - (b ? b.vz - b.w * bx : 0), vn = vx * nx + vz * nz; if (vn <= 0) return 0;
  const ma = Math.max(wa, .0001), mb = b ? wb : 0, can = az * nx - ax * nz, cbn = bz * nx - bx * nz, K = ma + mb + (ma * can * can + mb * cbn * cbn) / INER, j = (1 + e) * vn / K, tx = -nz, tz = nx, vt = vx * tx + vz * tz, cat = az * tx - ax * tz, cbt = bz * tx - bx * tz, Kt = ma + mb + (ma * cat * cat + mb * cbt * cbt) / INER, jt = cl(vt / Kt, -mu * j, mu * j), X = nx * j + tx * jt, Z = nz * j + tz * jt;
  if (wa) kick(a, -X * wa, -Z * wa, ax, az); if (b && wb) kick(b, X * wb, Z * wb, bx, bz); return vn;
}
export function walls(c, A) {
  let f = 0; const s = Math.sin(c.y), k = Math.cos(c.y); for (const o of [OFF, -OFF]) for (const [nx, nz, lim] of [[1, 0, A.w], [-1, 0, A.w], [0, 1, A.d], [0, -1, A.d]]) {
    const ox = c.x + s * o, oz = c.z + k * o, pen = (ox - A.x) * nx + (oz - A.z) * nz + RAD - lim; if (pen <= 0) continue; c.x -= nx * pen; c.z -= nz * pen; const vx = c.vx, vz = c.vz, v = impulse(c, null, nx, nz, ox - nx * pen + nx * RAD, oz - nz * pen + nz * RAD, .42, .22); if (v > .5) { jolt(c, c.vx - vx, c.vz - vz); c.slip = Math.max(c.slip, Math.min(.7, v * .22)); } f = Math.max(f, v);
  } return f;
}
export function collide(a, b, wa = 1, wb = 1) {
  if (Math.hypot(a.x - b.x, a.z - b.z) > 2 * (RAD + OFF)) return null; let bst = null; const sa = Math.sin(a.y), ka = Math.cos(a.y), sb = Math.sin(b.y), kb = Math.cos(b.y);
  for (const o of [OFF, -OFF]) for (const q of [OFF, -OFF]) { const ax = a.x + sa * o, az = a.z + ka * o, dx = b.x + sb * q - ax, dz = b.z + kb * q - az, L = Math.hypot(dx, dz) || .001, p = 2 * RAD - L; if (p > 0 && (!bst || p > bst.p)) bst = { p, nx: dx / L, nz: dz / L, px: ax + dx / 2, pz: az + dz / 2 }; } if (!bst) return null;
  const { p, nx, nz, px, pz } = bst, W = wa + wb || 1, ca = a.vx * nx + a.vz * nz, cb = -(b.vx * nx + b.vz * nz), A0 = [a.vx, a.vz, a.w], B0 = [b.vx, b.vz, b.w]; a.x -= nx * p * wa / W; a.z -= nz * p * wa / W; b.x += nx * p * wb / W; b.z += nz * p * wb / W;
  const v0 = ca + cb, f = impulse(a, b, nx, nz, px, pz, v0 > .6 ? .62 : .1, .30, wa, wb); if (f < .3) return { f: 0 };
  for (const [c, o, w] of [[a, A0, wa], [b, B0, wb]]) if (w) { jolt(c, c.vx - o[0], c.vz - o[1]); c.slip = Math.max(c.slip, Math.min(1, f * .26)); }
  // مين اللي خبط: اللي كان داخل على التاني أسرع. والاتنين لو داخلين على بعض
  const by = ca > cb * 1.4 + .15 ? 'a' : cb > ca * 1.4 + .15 ? 'b' : 'ab', y = by === 'a' ? b.y : a.y, d = by === 'a' ? [-nx, -nz] : [nx, nz], h = d[0] * Math.sin(y) + d[1] * Math.cos(y), side = by === 'ab' ? 'f' : h > .6 ? 'f' : h < -.6 ? 'r' : 's';
  return { f, nx, nz, px, pz, by, side, da: [a.vx - A0[0], a.vz - A0[1], a.w - A0[2]], db: [b.vx - B0[0], b.vz - B0[1], b.w - B0[2]] };
}
export const pack = c => [c.x, c.z, c.y, c.vx, c.vz, c.w, c.st, c.is, c.ig].map(v => +v.toFixed(3));

/* اللعبة نفسها: me = رقم عربيتي، ومين فين بييجي من برّه. now() بالمللي من أول اللفة، واحد عند الاتنين */
export const SAME = 450;   // لو الموبايلين حسّوا بخبطة في نفس نص الثانية تبقى نفس الخبطة
export function makeSim({ A, n, now, onHit, onWall, sendHit }) {
  const cars = [...Array(n)].map((_, i) => mkCar(i)); let acc = 0, last = -1e9; const S = { cars, me: -1, mate: -1, get last() { return last; } };
  // آخر أخبار عربية التاني: نكمّلها لحد دلوقتي بنفس الحسبة، والفرق بيدوب بنعومة
  S.recv = p => {
    const c = cars[S.mate]; if (!c || !p || !p.p) return; const T = now(); if (p.k === c.pk) return; c.pk = p.k; if (c.fresh && (p.h ?? -1e9) < last - SAME && T - last < 700) return;   // خبر قديم من قبل الخبطة
    const rx = c.x + c.ex, rz = c.z + c.ez, ry = c.y + c.ey, [x, z, y, vx, vz, w, st, is, ig] = p.p; Object.assign(c, { x, z, y, vx, vz, w, st, is, ig }); c.heard = T; let age = cl((T - p.k) / 1000, 0, .45); for (; age > 0; age -= STEP) { drive(c, Math.min(STEP, age)); walls(c, A); }
    if (!c.fresh || Math.hypot(rx - c.x, rz - c.z) > 2.6) { c.ex = c.ez = c.ey = 0; c.fresh = 1; } else { c.ex = rx - c.x; c.ez = rz - c.z; c.ey = wrap(ry - c.y); }
  };
  // خبطة التاني حسّ بيها وأنا لأ: توصلني برضه
  S.take = e => { const c = cars[S.me]; if (!c || Math.abs(e.t - last) < SAME || now() - e.t > 1500) return false; last = Math.max(last, e.t); c.vx += e.v[0]; c.vz += e.v[1]; c.w = cl(c.w + e.v[2], -6, 6); jolt(c, e.v[0], e.v[1]); c.slip = Math.max(c.slip, Math.min(1, e.f * .26)); onHit && onHit({ f: e.f, far: 1, px: c.x, pz: c.z, mine: 1 }); return true; };
  S.packet = () => ({ k: Math.round(now()), h: Math.round(last), p: pack(cars[S.me]) });
  S.step = (dt, live) => {
    acc = Math.min(acc + dt, STEP * 7); while (acc >= STEP) {
      acc -= STEP; const T = now(); for (const c of cars) { if (c.mode === 'off') continue; if (c.mode === 'ghost' && T - (c.heard ?? T) > 900) c.ig = 0; if (c.mode === 'far') continue; if (!live) { c.is = c.ig = 0; } drive(c, STEP); const f = walls(c, A); if (f > .7) onWall && onWall(c, f); springs(c, STEP); }
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = cars[i], b = cars[j]; if (a.mode === 'off' || b.mode === 'off' || (a.mode !== 'own' && b.mode !== 'own')) continue; const pair = (i === S.me && j === S.mate) || (j === S.me && i === S.mate); const h = collide(a, b, a.mode === 'far' ? 0 : 1, b.mode === 'far' ? 0 : 1); if (!h || h.f < .55) continue;
        if (pair) { if (T - last < SAME * .6) continue; last = T; const mineA = i === S.me, by = h.by === 'ab' ? 'ab' : (h.by === 'a') === mineA ? 'me' : 'mate'; onHit && onHit({ ...h, by, pair: 1, mine: 1 }); if (h.f > .9) sendHit && sendHit({ t: Math.round(T), f: +h.f.toFixed(2), by, side: h.side, v: (mineA ? h.db : h.da).map(v => +v.toFixed(2)) }); }
        else onHit && onHit({ ...h, mine: i === S.me || j === S.me });
      }
    }
  };
  return S;
}
// زباين الحلبة: بيلفوا ويدوروا على حد يخبطوه
export function bot(c, cars, A, dt) {
  const T = cars.filter(o => o !== c && o.mode !== 'off'); if ((c.tt -= dt) <= 0 || Math.hypot(c.tx - c.x, c.tz - c.z) < .9) { c.tt = 2 + Math.random() * 3; const t = Math.random() < .5 && T.length ? T[Math.random() * T.length | 0] : null; c.tx = t ? t.x : A.x + (Math.random() - .5) * (A.w - 1) * 2; c.tz = t ? t.z : A.z + (Math.random() - .5) * (A.d - 1) * 2; }
  const q = wrap(Math.atan2(c.tx - c.x, c.tz - c.z) - c.y), v = Math.hypot(c.vx, c.vz); c.stuck = v < .35 ? c.stuck + dt : Math.max(0, c.stuck - dt * 1.5); if (c.stuck > .9) { c.back = .9; c.stuck = 0; } c.back = Math.max(0, (c.back || 0) - dt); c.is = cl(-q * 1.3, -1, 1) * (c.back ? -1 : 1); c.ig = c.back ? -.8 : .66;
}
