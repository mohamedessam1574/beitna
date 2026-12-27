// 🛞 فيزيا العربية (نسخة 198، شكوى محمد: «مش محاكاه للحقيقه خالص»): وزن بيتنقل قدام وورا، وكاوتش بيمسك لحد معيّن وبعده بيزحلق،
// والرصيف والمطب طلعة بجد على كل عجلة، والخبطة دفعة بتوقف العربية أو تلفّها حسب مكانها وقوتها.
// موتّرات: u لقدام، w للشمال، r لفّة لليسار، كلها عند مركز الوزن. نفس الملف للمشوار والسباق.
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), sg = Math.sign;
export const G = 9.81, WB = 2.99;
const A = 1.29, B = WB - A;               // الموتور قدام: 57% من الوزن على العجل اللي قدام
export const ZF = 1.523, ZR = ZF - WB, ZG = ZF - A, TW = .86, WR = .353;   // أماكن العجل من نص العربية، ونص قطرها
const K2 = 2.25, HG = .54;                // قصور الدوران على الوزن، وارتفاع مركز الوزن
export const HL = 2.52, HW2 = 1.0;        // نص الطول ونص العرض
const WHEELS = [[ZF, TW], [ZF, -TW], [ZR, TW], [ZR, -TW]];
export const newCar = (x, z, yaw) => ({ x, z, yaw, u: 0, w: 0, r: 0, thr: 0, brk: 0, ax: 0, ay: 0, slip: 0, sf: 0, sr: 0, h: [0, 0, 0, 0], spin: 0, lockR: 0 });

// منحنى الكاوتش: بيمسك أكتر كل ما الزاوية تزيد لحد حوالي 8 درجات، وبعدها بيفلت شوية شوية
const tyre = (al, k) => Math.sin(1.45 * Math.atan(k * al));
// أقصى لفة على السرعة دي: لحد آخر مسكة الكاوتش وشوية، فآخر الدركسيون العربية بتزحلق سنة من غير ما تلف حوالين نفسها
export const lockAt = (sp, mu = 1) => Math.min(.60, Math.atan(WB * 6.9 * mu / Math.max(1, sp * sp)) + .07 * Math.min(1, sp / 12));

/* خطوة. inp: { gas, brk, hand, steer, gear (1، -1، 0), pow, mu, ground(x,z,o) } */
export function stepCar(c, inp, dt) {
  const n = Math.max(1, Math.ceil(dt * 180)), h = dt / n; let sax = 0, say = 0, sl = 0, sf = 0, sr = 0;
  for (let i = 0; i < n; i++) {
    // الدواسة بتاخد وقتها: مش مفتاح نور
    c.thr += cl(+(inp.gas || 0) - c.thr, -h * 7, h * 2.6); c.brk += cl((inp.brk || 0) - c.brk, -h * 9, h * (inp.aeb ? 14 : 3.6));
    const mu = (inp.mu || 1) * .96, V = Math.hypot(c.u, c.w), su = sg(c.u) || (inp.gear || 1), au = Math.abs(c.u), d = inp.steer;
    // الوزن بينتقل: فرامل = وزن على قدام، بنزين = وزن على ورا
    const tr = cl(c.ax * HG / WB, -2.2, 2.2), Nf = G * B / WB - tr, Nr = G * A / WB + tr;
    // موتور وفرامل ومقاومة
    const pw = inp.pow || 1, g = inp.gear || 0; let eng = 0; const tq = inp.trq ?? 1; if (g > 0) eng = c.thr * 4.5 * pw * tq * Math.max(0, 1 - (au / (31 * Math.sqrt(pw))) ** 1.5); else if (g < 0) eng = -c.thr * 2.7 * Math.max(0, 1 - au / 5.4);
    if (g && !inp.dead && au < 1.5 && !inp.brk && !inp.hand && c.thr < .15) eng += g * .8 * (1 - au / 1.5);                            // الأوتوماتيك بيزحف
    if (inp.dead) eng = 0;
    const hold = V < .35 ? 40 : 1, bk = c.brk * 9.4, roll = (.16 + au * .02 + (g ? (c.thr < .1 && au > 1.6 ? .5 : 0) : 0)) * (inp.drag || 1);
    let Ff = eng, Fr = 0; const lim = Math.min(1, au / .12);
    Ff -= su * lim * (bk * .64 + roll * .5); Fr -= su * lim * (bk * .36 + roll * .5 + (inp.hand ? mu * Nr * .95 : 0));
    const Mf = mu * Nf * .97, Mr = mu * Nr * .97; c.spin = Math.abs(eng) > Mf ? 1 : 0; Ff = cl(Ff, -Mf, Mf); Fr = cl(Fr, -Mr, Mr);  // ABS: العجل مبيقفلش
    const ef = Math.sqrt(Math.max(.12, 1 - (Ff / (mu * Nf)) ** 2)), er = Math.sqrt(Math.max(inp.hand ? .10 : .16, 1 - (Fr / (mu * Nr)) ** 2));
    // زاوية انزلاق كل محور
    const vf = c.w + A * c.r, vr = c.w - B * c.r, q = Math.max(au, .6), alf = d * su - Math.atan2(vf, q), alr = -Math.atan2(vr, q);
    const Yf = mu * Nf * ef * tyre(alf, 12), Yr = mu * Nr * er * tyre(alr, 13.5);
    const cd = Math.cos(d), sd = Math.sin(d);
    const s = cl((V - 1.2) / 3.2, 0, 1); let ax = Ff * cd - Yf * sd * s + Fr, ay = Yf * cd + Ff * sd + Yr, m = (A * (Yf * cd + Ff * sd) - B * Yr) / K2;
    // السرعة القليلة: مفيش زحلقة، والعجل بيمشي في اتجاهه
    const rk = c.u * Math.tan(d) / WB, wk = rk * B; ay *= s; m *= s;
    c.u += (ax + c.w * c.r * s) * h; c.w += (ay - c.u * c.r * s) * h; c.r += m * h;
    if (s < 1) { const e = (1 - s), kk = Math.min(1, h * 26); c.w += cl((wk - c.w) * kk, -mu * G * h, mu * G * h) * e; c.r += cl((rk - c.r) * kk, -9 * h, 9 * h) * e; }
    // المساعدة: زي الـ ESC في العربيات الحقيقية، بتهدّي اللفة لو المؤخرة سبقت، ومبتشتغلش مع فرامل الإيد
    if (!inp.hand && V > 3) { const lim2 = mu * G * 1.02 / Math.max(3, au), want = cl(c.u * Math.tan(d) / WB / (1 + .0035 * au * au), -lim2, lim2), over = Math.abs(c.r) > Math.abs(want) || c.r * want < 0; c.r += (want - c.r) * Math.min(1, h * (over ? 3.4 : .9)) * s; const be = Math.atan2(c.w, au); if (Math.abs(be) > .14) c.w -= sg(c.w) * Math.min(Math.abs(c.w), 3.2 * h) * s; }
    if (c.brk > .05 && au < .25 && !eng) c.u *= Math.exp(-h * 14); if (inp.hold && V < .2) { c.u = c.w = c.r = 0; }
    // الأرض تحت كل عجلة: الطلعة بتاخد من السرعة والنزلة بترجّع
    if (inp.ground) { const f = Math.sin(c.yaw), k = Math.cos(c.yaw); let gx = 0, gz = 0, gm = 0; for (let w = 0; w < 4; w++) { const [lz, lx] = WHEELS[w], ox = f * lz + k * lx, oz = k * lz - f * lx, o = inp.ground(c.x + ox, c.z + oz); c.h[w] = o.h; if (o.gx || o.gz) { const N = (w < 2 ? Nf : Nr) / 2, X = -o.gx * N, Z = -o.gz * N; gx += X; gz += Z; const rx = ox - f * ZG, rz = oz - k * ZG; gm += (rz * X - rx * Z) / K2; } }
      if (gx || gz) { const fu = gx * f + gz * k, fl = gx * k - gz * f; if (V < .45 && inp.brk) { } else { c.u += fu * h; c.w += fl * h; c.r += gm * h * .6; } } }
    const f = Math.sin(c.yaw), k = Math.cos(c.yaw), wo = c.w - c.r * ZG; c.x += (f * c.u + k * wo) * h; c.z += (k * c.u - f * wo) * h; c.yaw += c.r * h;
    sax += ax; say += ay; const S1 = Math.abs(alf) * Math.min(1, V / 5), S2 = Math.abs(alr) * Math.min(1, V / 5); sf = Math.max(sf, S1); sr = Math.max(sr, S2); sl = Math.max(sl, S1, S2, inp.hand && V > 2 ? .4 : 0, c.brk > .9 && au > 4 ? .17 : 0, c.spin && c.thr > .5 && au < 4 ? .2 : 0);
  }
  c.yaw = Math.atan2(Math.sin(c.yaw), Math.cos(c.yaw)); const e = Math.min(1, dt * 14); c.ax += (sax / n - c.ax) * e; c.ay += (say / n - c.ay) * e; c.slip = sl; c.rs = -Math.atan2(c.w - B * c.r, Math.max(1.5, Math.abs(c.u))); c.sf = sf; c.sr = sr; return c;
}
export const vel = c => { const f = Math.sin(c.yaw), k = Math.cos(c.yaw); return [f * c.u + k * c.w, k * c.u - f * c.w]; };

/* ---------- الخبط ---------- */
// صندوق عربيتنا قدام صندوق تاني {x,z,yaw,hl,hw} أو دايرة {x,z,rad}. بيرجّع اتجاه الزقّة لينا، وقد إيه، ونقطة اللمس
const o4 = [];
export function touch(c, b) {
  const f = Math.sin(c.yaw), k = Math.cos(c.yaw);
  if (b.rad !== undefined) { const dx = b.x - c.x, dz = b.z - c.z, lz = dx * f + dz * k, lx = dx * k - dz * f, qz = cl(lz, -HL, HL), qx = cl(lx, -HW2, HW2); let ez = qz - lz, ex = qx - lx, d = Math.hypot(ex, ez); if (d > b.rad) return null; let p;
    if (d < 1e-5) { const a = HL - Math.abs(lz), e = HW2 - Math.abs(lx); if (a < e) { ez = -sg(lz || 1); ex = 0; p = a + b.rad; } else { ex = -sg(lx || 1); ez = 0; p = e + b.rad; } } else { ez /= d; ex /= d; p = b.rad - d; }
    return { nx: ez * f + ex * k, nz: ez * k - ex * f, p, px: c.x + qz * f + qx * k, pz: c.z + qz * k - qx * f }; }
  const f2 = Math.sin(b.yaw), k2 = Math.cos(b.yaw), dx = c.x - b.x, dz = c.z - b.z; let bp = 1e9, bx = 0, bz = 0;
  for (const [x, z, own] of [[f, k, HL], [k, -f, HW2], [f2, k2, 0], [k2, -f2, 0]]) { const ra = HL * Math.abs(f * x + k * z) + HW2 * Math.abs(k * x - f * z), rb = b.hl * Math.abs(f2 * x + k2 * z) + b.hw * Math.abs(k2 * x - f2 * z), d = dx * x + dz * z, p = ra + rb - Math.abs(d); if (p <= 0) return null; if (p < bp) { bp = p; const s = d < 0 ? -1 : 1; bx = x * s; bz = z * s; } }
  // نقط اللمس: أركان كل واحدة جوه التانية
  let px = 0, pz = 0, m = 0; const add = (x, z, w = 1) => { px += x * w; pz += z * w; m += w; };
  for (const [a, e] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { let x = c.x + f * HL * a + k * HW2 * e, z = c.z + k * HL * a - f * HW2 * e, qx = x - b.x, qz = z - b.z; if (Math.abs(qx * f2 + qz * k2) <= b.hl + .02 && Math.abs(qx * k2 - qz * f2) <= b.hw + .02) add(x, z); if (b.hl > 9) continue; x = b.x + f2 * b.hl * a + k2 * b.hw * e; z = b.z + k2 * b.hl * a - f2 * b.hw * e; qx = x - c.x; qz = z - c.z; if (Math.abs(qx * f + qz * k) <= HL + .02 && Math.abs(qx * k - qz * f) <= HW2 + .02) add(x, z); }
  if (!m) { // ضلع على ضلع
    const lz = cl(-(dx * f + dz * k), -HL, HL), lx = cl(-(dx * k - dz * f), -HW2, HW2); add(c.x + f * lz + k * lx, c.z + k * lz - f * lx); }
  return { nx: bx, nz: bz, p: bp, px: px / m, pz: pz / m };
}
// الدفعة: o جسم حر {vx,vz,r,m (وزنه بالنسبة لينا),k2} أو ثابت (null). بيرجّع قوة الخبطة (فرق السرعة)
export function bump(c, t, o, bounce = .12) {
  const f = Math.sin(c.yaw), k = Math.cos(c.yaw), gx = c.x + f * ZG, gz = c.z + k * ZG, [vx, vz] = vel(c), rx = t.px - gx, rz = t.pz - gz;
  // سرعة نقطة اللمس (دوران موجب = لف لليسار: v = r × مسافة)
  let ux = vx + c.r * rz, uz = vz - c.r * rx, im = 1, sx = 0, sz = 0; if (o) { sx = t.px - o.x; sz = t.pz - o.z; ux -= o.vx + o.r * sz; uz -= o.vz - o.r * sx; im += 1 / o.m; }
  const vn = ux * t.nx + uz * t.nz; if (vn >= 0) return 0;
  const cr = rz * t.nx - rx * t.nz, cs = o ? sz * t.nx - sx * t.nz : 0, den = im + cr * cr / K2 + (o ? cs * cs / (o.k2 * o.m) : 0), J = -(1 + (vn < -1.5 ? bounce : 0)) * vn / den;
  const tx = -t.nz, tz = t.nx, vt = ux * tx + uz * tz, ct = rz * tx - rx * tz, dt = im + ct * ct / K2, T = cl(-vt / dt, -J * .38, J * .38), ix = t.nx * J + tx * T, iz = t.nz * J + tz * T;
  const nx = vx + ix, nz = vz + iz; c.u = f * nx + k * nz; c.w = k * nx - f * nz; c.r = cl(c.r + (rz * ix - rx * iz) / K2, -5, 5);
  if (o) { o.vx -= ix / o.m; o.vz -= iz / o.m; o.r = cl(o.r - (sz * ix - sx * iz) / (o.k2 * o.m), -5, 5); }
  // للسوستة: الدفعة على طول العربية وعرضها
  c.kf = (c.kf || 0) + (f * ix + k * iz); c.kl = (c.kl || 0) + (k * ix - f * iz); return J * den / Math.max(1, den) + Math.abs(T) * .2;
}
// عربية تانية اتخبطت: بتتزحلق على عجلها لحد ما تقف
export function slide(o, dt) { const v = Math.hypot(o.vx, o.vz); if (v < .05 && Math.abs(o.r) < .03) { o.vx = o.vz = o.r = 0; return true; } const k = Math.max(0, v - 5.6 * dt) / (v || 1); o.vx *= k; o.vz *= k; o.r *= Math.exp(-dt * 2.6); o.r -= sg(o.r) * Math.min(Math.abs(o.r), 1.1 * dt); o.x += o.vx * dt; o.z += o.vz * dt; o.yaw += o.r * dt; return false; }

/* ---------- السوستة ---------- */
// s: { bob, bobV, pit, pitV, rol, rolV }، H: ارتفاع الأرض تحت الأربع عجلات، acc و lat بالمتر/ث²
export function springs(s, H, acc, lat, dt) {
  const [a, b, c, d] = H, by = (a + b + c + d) / 4, tp = ((c + d) - (a + b)) / 2 / WB, tr = ((a + c) - (b + d)) / 2 / (2 * TW), n = Math.max(1, Math.ceil(dt / .01)), h = dt / n;
  const pt = tp - cl(acc || 0, -10, 7) * .0058, rt = tr + cl(lat || 0, -10, 10) * .0078;
  for (let i = 0; i < n; i++) { s.bobV += ((by - s.bob) * 175 - s.bobV * 12) * h; s.bob += s.bobV * h; s.pitV += ((pt - s.pit) * 92 - s.pitV * 8.4) * h; s.pit += s.pitV * h; s.rolV += ((rt - s.rol) * 84 - s.rolV * 8.2) * h; s.rol += s.rolV * h; }
  s.pit = cl(s.pit, -.16, .16); s.rol = cl(s.rol, -.16, .16);
}
// العجل بيفضل على الأرض والجسم هو اللي بيميل
export function plant(car, s, H) { const W = car.wheels, K = car.K; if (!W) return; for (let i = 0; i < 4 && i < W.length; i++) { const w = W[i], p = w.h.position; if (w.y0 === undefined) w.y0 = p.y; const y = s.bob - p.z * K * s.pit + p.x * K * s.rol; p.y = w.y0 + cl((H[i] - y) / K, -.10, .10); } }
