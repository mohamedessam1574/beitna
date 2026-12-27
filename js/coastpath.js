// 🎢 مسار قطر الموت الجديد (نسخة 197، طلب محمد): طلوع 35 متر، نزلة شبه عمودية جوه نفق، سرداب القضيب فيه بيقع بيكم،
// زقّة لورا لحد برج واقف، وبعدين نفس الطريق لقدام في الضلمة، ولوبين ولفّة على الراس.
// كل الحركة محسوبة مرة واحدة هنا (جاذبية واحتكاك وفرامل)، وبعدين مكان القطر بيتجاب من الساعة، فالاتنين شايفين نفس اللحظة.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, D2R = Math.PI / 180, DS = .1, UP = V(0, 1, 0);
export const NC = 4, GAP = 2.3, ZC = -38, YA = -5, YB = -11, X_STOP = -6, PLAT = [-15.4, -3.7], HEART = 1.15;

/* ---------- قلم بيرسم المسار حتة حتة ---------- */
class Pen {
  constructor(x, y, z, h, pitch = 0) { this.p = V(x, y, z); this.h = h * D2R; this.a = pitch * D2R; this.P = [this.p.clone()]; this.mark = {}; this.tw = []; }
  dir() { return V(Math.sin(this.h) * Math.cos(this.a), Math.sin(this.a), Math.cos(this.h) * Math.cos(this.a)); }
  step(ds) { this.p.addScaledVector(this.dir(), ds); this.P.push(this.p.clone()); }
  get s() { return (this.P.length - 1) * DS; }
  at(k) { this.mark[k] = this.s; return this; }
  line(L) { for (let i = 0, n = Math.round(L / DS); i < n; i++) this.step(DS); return this; }
  to(ax, v) { const d = this.dir()[ax]; return this.line((v - this.p[ax]) / d); }
  pitch(deg, r) { const e = deg * D2R, n = Math.max(1, Math.round(Math.abs(e - this.a) * r / DS)), k = (e - this.a) / n; for (let i = 0; i < n; i++) { this.a += k / 2; this.step(Math.abs(k) * r); this.a += k / 2; } this.a = e; return this; }
  // لفّة أفقية، وممكن يطلع أو ينزل فيها (dy)
  yaw(deg, r, dy = 0) { const e = deg * D2R, L = Math.abs(e - this.h) * r, n = Math.max(1, Math.round(L / DS)), k = (e - this.h) / n, a0 = this.a; for (let i = 0; i < n; i++) { this.h += k / 2; const u = (i + .5) / n; this.a = a0 + Math.atan(dy / L * 6 * u * (1 - u)); this.step(L / n / Math.cos(this.a)); this.h += k / 2; } this.a = a0; this.h = e; return this; }
  climb(y, slope, r) { const a = Math.abs(slope) * D2R, dy = y - this.p.y, sg = Math.sign(dy); let b = a, arc = 2 * r * (1 - Math.cos(b)); if (arc > Math.abs(dy)) { b = Math.acos(1 - Math.abs(dy) / 2 / r); arc = Math.abs(dy); } this.pitch(sg * b / D2R, r).line((Math.abs(dy) - arc) / Math.sin(b)).pitch(0, r); this.p.y = y; this.P[this.P.length - 1].y = y; return this; }
  // لفّة حوالين نفسك: القضيب بيلف حوالين قلب الراكب
  twist(L, turns = 1) { const n = Math.round(L / DS), s0 = this.s, p0 = this.p.clone(), t = this.dir(), l = V().crossVectors(UP, t).normalize(), up = V().crossVectors(t, l), H = p0.addScaledVector(up, HEART); for (let i = 1; i <= n; i++) { const u = i / n, f = (u - Math.sin(u * 2 * Math.PI) / 2 / Math.PI) * turns * 2 * Math.PI; const nn = up.clone().multiplyScalar(Math.cos(f)).addScaledVector(l, Math.sin(f)); this.p = H.clone().addScaledVector(t, i * DS).addScaledVector(nn, -HEART); this.P.push(this.p.clone()); this.tw.push([s0 + i * DS, nn]); } this.p = H.clone().addScaledVector(t, n * DS).addScaledVector(up, -HEART); return this; }
}
function smoothPts(P, sig) { const w = Math.ceil(sig * 3 / DS), K = []; let S = 0; for (let k = -w; k <= w; k++) { const g = Math.exp(-((k * DS / sig) ** 2) / 2); K.push(g); S += g; } const n = P.length, a = P[0].clone().sub(P[1]), b = P[n - 1].clone().sub(P[n - 2]), get = i => i < 0 ? P[0].clone().addScaledVector(a, -i) : i >= n ? P[n - 1].clone().addScaledVector(b, i - n + 1) : P[i]; return P.map((_, i) => { const q = V(); for (let k = -w; k <= w; k++) q.addScaledVector(get(i + k), K[k + w]); return q.multiplyScalar(1 / S); }); }

/* ---------- المسارين ---------- */
function legA() {
  const p = new Pen(2, .5, -10, 90); p.to('x', 18).at('bend').yaw(180, 10).at('lift0').climb(34.6, 55, 7).at('lift1').yaw(270, 6).to('x', 20.6).at('crest').pitch(-87.5, 4.2).to('y', 8.6).pitch(0, 14.5).at('low'); const zd = p.p.z, r = (ZC - zd) / 2;
  p.to('x', -3).climb(YA, 7, 12).to('x', -20.6).at('u0').yaw(450, r).at('u1').to('x', PLAT[1]); p.zd = zd; return p;
}
function legB() {
  const p = new Pen(0, 0, ZC, 90, -78); // بنحسب بدايته من آخره: الأرضية عند x=-24
  const dx = 15 * Math.sin(78 * D2R), y1 = YB + 15 * (1 - Math.cos(78 * D2R)), top = 27; p.p.set(-24 - dx - (top - y1) / Math.tan(78 * D2R), top, ZC); p.P = [p.p.clone()];
  p.to('y', y1).pitch(0, 15).at('flat').to('x', -1).at('rise').pitch(55, 17).to('y', 3.9).at('loop1'); const z1 = p.p.z, i0 = p.P.length; p.pitch(235, 6).pitch(360, 6.15).at('loop1e'); p.a = 0;
  { const n = p.P.length - i0; for (let i = i0; i < p.P.length; i++) p.P[i].z = z1 + 3.9 * sm((i - i0 + 1) / n); p.p.z = p.P[p.P.length - 1].z; }
  p.line(2.4).at('t1').yaw(-90, 7.5, 4.6).at('t1e').climb(1.35, 34, 9).at('loop2'); const z2 = p.p.z, i1 = p.P.length, r2 = 4.5; p.pitch(360, r2).at('loop2e'); p.a = 0; { const n = p.P.length - i1, x0 = p.p.x; for (let i = i1; i < p.P.length; i++) { p.P[i].z = z2 - 3 * sm((i - i1 + 1) / n); p.P[i].x -= 2.6 * (i - i1 + 1) / n; } p.p.copy(p.P[p.P.length - 1]); }
  p.climb(4.4, 26, 9).at('tw').twist(20).at('twe').line(5).at('u2').yaw(90, (-14 - p.p.z) / 2).at('u2e').line(.5).climb(.5, 11, 14).to('x', -7.5).yaw(90 - 53.13, 5).yaw(90, 5).to('x', 14); return p;
}
function fin(pen, sig) {
  const P = smoothPts(pen.P, sig); // نوزّع النقط بمسافات متساوية بعد التنعيم
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + P[i].distanceTo(P[i - 1])); const L = S[S.length - 1], N = Math.round(L / DS), pos = [], map = s => { let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; S[m] <= s ? a = m : b = m; } return [a, (s - S[a]) / (S[b] - S[a] || 1)]; };
  for (let i = 0; i <= N; i++) { const [a, k] = map(i / N * L); pos.push(P[a].clone().lerp(P[a + 1], k)); } const tan = pos.map((_, i) => pos[Math.min(N, i + 1)].clone().sub(pos[Math.max(0, i - 1)]).normalize());
  const mark = {}; for (const k in pen.mark) mark[k] = S[Math.min(P.length - 1, Math.round(pen.mark[k] / DS))]; const tw = pen.tw.map(([s, n]) => [S[Math.min(P.length - 1, Math.round(s / DS))], n]);
  return { L, N, ds: L / N, pos, tan, mark, tw, nor: null };
}
const _i = (K, s) => { const f = clamp(s / K.ds, 0, K.N), i = Math.min(K.N - 1, Math.floor(f)); return [i, f - i]; };
export function frameOf(K, s, o) { const [i, k] = _i(K, s); o.p.lerpVectors(K.pos[i], K.pos[i + 1], k); o.t.lerpVectors(K.tan[i], K.tan[i + 1], k).normalize(); o.n.lerpVectors(K.nor[i], K.nor[i + 1], k); o.n.addScaledVector(o.t, -o.n.dot(o.t)).normalize(); if (s > K.L) o.p.addScaledVector(o.t, s - K.L); else if (s < 0) o.p.addScaledVector(o.t, s); return o; }
const ty = (K, s) => { const [i, k] = _i(K, s); return K.tan[i].y + (K.tan[i + 1].y - K.tan[i].y) * k; };
// اتجاه القعدة: بيتنقل مع القضيب، وفي اللفّات بيميل لجوه على قد السرعة
function bank(K, vel, free) {
  const n = UP.clone().addScaledVector(K.tan[0], -K.tan[0].y).normalize(), out = [n.clone()], w = Math.round(1.2 / K.ds), tq = V(); let tw = 0;
  for (let i = 1; i <= K.N; i++) {
    const t = K.tan[i], s = i * K.ds; n.addScaledVector(t, -n.dot(t)).normalize(); let set = 0;
    while (tw < K.tw.length && K.tw[tw][0] < s - K.ds) tw++; if (K.tw.length && s > K.tw[0][0] && s < K.tw[K.tw.length - 1][0]) { n.copy(K.tw[Math.min(tw, K.tw.length - 1)][1]).addScaledVector(t, -K.tw[Math.min(tw, K.tw.length - 1)][1].dot(t)).normalize(); set = 1; }
    if (!set && !free(s) && Math.abs(t.y) < .72) { // ميل اللفّة، والنظرة لقدام شوية عشان الميل يبدأ قبلها
      const lat = V(); for (let k = -2; k <= 2; k++) { const j = clamp(i + k * w / 2 | 0, w, K.N - w); tq.copy(K.tan[j + w]).sub(K.tan[j - w]).multiplyScalar(1 / (2 * w * K.ds) * vel(j * K.ds) ** 2 / 5); tq.y = 0; lat.add(tq); } lat.addScaledVector(t, -lat.dot(t)); if (lat.length() > 21) lat.setLength(21);
      const g = V(0, 9.8, 0).add(lat); g.addScaledVector(t, -g.dot(t)).normalize(); n.lerp(g, 1 - Math.exp(-K.ds / 1.5)).normalize();
    }
    out.push(n.clone());
  }
  const W = Math.round(.5 / K.ds); K.nor = out.map((_, i) => { const q = V(); for (let k = -W; k <= W; k++) q.add(out[clamp(i + k, 0, K.N)]); return q.addScaledVector(K.tan[i], -q.dot(K.tan[i])).normalize(); });
}

/* ---------- السرداب: القضيب بيقع ---------- */
export const FALL = { jolt: 1.7, dark: 2.6, scare: 3.5, go: 4.15, land: 0, end: 7.0 }; FALL.land = FALL.go + Math.sqrt(2 * (YA - YB - .22) / 9.8);
export function platY(u) { // نزول الرصيف من أول ما القطر يقف
  if (u < FALL.jolt) return 0; const j = .22 * (1 - Math.exp(-(u - FALL.jolt) * 14) * Math.cos((u - FALL.jolt) * 30)); if (u < FALL.go) return j; const t = u - FALL.go, H = YA - YB; if (u < FALL.land) return .22 + 4.9 * t * t; const q = u - FALL.land; return H - .16 * Math.exp(-q * 5) * Math.abs(Math.sin(q * 11));
}

export function makeTrack() {
  const A = fin(legA(), .8), B = fin(legB(), .8), G = 9.8, dt = 1 / 120;
  const sx = (K, x, lo, hi) => { let b = 0, d = 1e9; for (let i = Math.floor(lo / K.ds); i <= Math.min(K.N, Math.floor(hi / K.ds)); i++) { const e = Math.abs(K.pos[i].x - x); if (e < d) { d = e; b = i; } } return b * K.ds; };
  const START = sx(A, 11, 0, A.mark.bend), STOP = sx(A, X_STOP, A.mark.u1, A.L), DROPB = sx(B, X_STOP, B.mark.flat, B.mark.rise), END = sx(B, 11, B.mark.u2e, B.L), HOLD = A.mark.crest + 4.1, platS = sx(A, PLAT[0], A.mark.u1, A.L);
  const sl = (K, s) => { let a = 0; for (let i = 0; i < NC; i++) a += ty(K, s - i * GAP); return a / NC; }, fric = v => .055 + .0011 * v * v;
  const T = [], vA = new Float32Array(A.N + 2), vB = new Float32Array(B.N + 2), ev = {}, put = (leg, s, v, y = 0) => { T.push(leg, s, v, y); }, now = () => T.length / 4 * dt; let s = START, v = 0, k = 0;
  /* المسار الأول: من المحطة للسرداب */
  const slow = A.mark.lift1 - 2, brk = A.mark.low + 2;
  while (s < HOLD - .003) { const left = HOLD - s; let want = s < A.mark.lift0 ? 3.6 : s < slow ? 5 : 2.8; want = Math.min(want, Math.sqrt(2 * 1.1 * left) + .02); v += clamp(want - v, -2.6 * dt, 1.5 * dt); if (v > want) v = want; s += v * dt; put(0, s, v); vA[Math.floor(s / A.ds)] = v; } ev.hold = now(); s = HOLD;
  for (let i = 0; i < 2.7 / dt; i++) put(0, s, 0); ev.drop = now(); v = .05;
  while (s < STOP - .004) { v += (-G * sl(A, s) - fric(v)) * dt; if (s > brk) { const lim = s < STOP - 5 ? Math.sqrt(2 * 7.6 * (STOP - 5 - s) + 9) : Math.sqrt(2 * .9 * Math.max(0, STOP - s)) + .03; if (v > lim) v = Math.max(lim, v - 11 * dt); } if (v < .03) v = .03; s += v * dt; put(0, s, v); vA[Math.floor(s / A.ds)] = v; } s = STOP; ev.stop = now();
  for (let i = 0; i < FALL.end / dt; i++) put(0, s, 0, platY(i * dt)); ev.back = now();
  /* المسار التاني: زقّة لورا، برج، ورجوع لقدام */
  const TOP = B.pos.findIndex(p => p.y < 17.2) * B.ds, back = tv => { let s = DROPB, v = 0; const L = []; let on = 1; for (let i = 0; i < 9 / dt; i++) { let a = -G * sl(B, s) + fric(v); if (on) a -= 11.5 * sm(i * dt / .35); if (v < -tv) on = 0; v += a * dt; s += v * dt; if (!on && v >= 0) break; L.push([s, v]); if (s < 4) break; } return L; };
  let lo = 15, hi = 34, L = null; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; L = back(m); if (L[L.length - 1][0] < TOP) hi = m; else lo = m; } for (const [a, b] of L) put(1, a, b); s = L[L.length - 1][0]; v = 0; ev.spike = now(); for (let i = 0; i < 1.5 / dt; i++) put(1, s, 0); ev.fwd = now();
  const u2 = B.mark.u2, bz = B.mark.twe, back3 = []; v = .02; let low = 99, st = 0;
  while (s < END - .004) { v += (-G * sl(B, s) - fric(v)) * dt; if (s > bz) { const lim = s < u2 ? Math.sqrt(2 * 7 * Math.max(0, u2 - s) + 6.6 ** 2) : s < B.mark.u2e ? 6.6 : Math.min(Math.sqrt(2 * 2.2 * Math.max(0, END - 15 - s) + 3 ** 2), Math.sqrt(2 * .8 * Math.max(0, END - s)) + .03); if (v > lim) v = Math.max(lim, v - 10 * dt); const mn = Math.min(2.6, Math.sqrt(2 * .8 * Math.max(0, END - s)) + .03); if (v < mn) v = Math.min(mn, v + 2 * dt + (v < .03 ? .03 : 0)); } if (s > B.mark.rise && s < bz) low = Math.min(low, v); if (v < .02) { v = .02; st++; if (st > 4000) break; } s += v * dt; put(1, s, v); vB[Math.floor(s / B.ds)] = v; } put(1, END, 0); ev.end = now();
  for (const [K, W] of [[A, vA], [B, vB]]) { let q = 0; for (let i = 0; i <= K.N; i++) { if (W[i]) q = W[i]; else W[i] = q; } }
  bank(A, s => vA[Math.floor(s / A.ds)], s => s > A.mark.crest - 1 && s < A.mark.low + 2); bank(B, s => vB[Math.floor(s / B.ds)], s => s < B.mark.rise || (s > B.mark.rise && s < B.mark.loop1e + 1) || (s > B.mark.loop2 - 1 && s < B.mark.loop2e + 1));
  const R = Float32Array.from(T), n = R.length / 4, dur = ev.end;
  const at = (t, o = {}) => { const f = clamp(t / dt, 0, n - 1), i = Math.min(n - 2, Math.floor(f)) * 4, k = Math.min(1, f - i / 4), same = R[i] === R[i + 4], q = j => same ? R[i + j] + (R[i + 4 + j] - R[i + j]) * k : R[i + j]; o.leg = R[i]; o.s = q(1); o.v = q(2); o.y = q(3); o.t = clamp(t, 0, dur); return o; };
  const legs = [A, B], car = (st, i, o) => { frameOf(legs[st.leg], st.s - i * GAP, o); if (st.leg === 0) o.p.y -= st.y; return o; };
  return { A, B, legs, at, car, dur, ev, START, STOP, DROPB, END, HOLD, platS, low, vA, vB, L: A.L + B.L };
}
