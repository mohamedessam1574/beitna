// 🧼 دادة سعاد على المواعين والغسالة والحبل الجداد (نسخة 214). الشغلانات دي (dish.js و wash.js و line.js) بترسم إيد أي حد من سطر قصير بيوصف اللي بيعمله دلوقتي،
// فهنا بنطلّع السطر ده من الوقت بس: الموبايلين بيحسبوا نفس الحركة من غير ما يتبعت حاجة غير بداية الشغلانة.
import { V, enc1, enc3, sm, cl, rng } from './chorelib.js?v=218';
import { WEAR, LINE } from './cloth.js?v=218';

const lerp = (a, b, k) => a + (b - a) * k, io2 = (t, a, b) => sm((t - a) / (b - a));
export const MODE = { cdish: 'dishes', cwash: 'laundry', cline: 'hang', ctake: 'gather' }, KEY = { cdish: 'dishes', cwash: 'wash', cline: 'line', ctake: 'line' }, ITEM = { cdish: 'ksink', cwash: 'washer', cline: 'clothes', ctake: 'clothes' };

// هي أقصر منكم سنة، فبتقف أقرب للحبل عشان إيدها توصل للمشبك
export const spotOf = (a, s) => a === 'cline' || a === 'ctake' ? { ...s, pz: (s.pz ?? s.az) - NEAR } : s; const NEAR = .24;

/* ---------------- المواعين ---------------- */
// نفس اختيار dish.js: المواعين اللي على الحوض حسب عددها
export const listOf = n => ['p', 'c', n > 8 ? 'b' : null, 'p', n > 4 ? 't' : null, n > 6 ? 'd' : null].filter(Boolean);
const GET = .6, TAP = .52, PUT = 1.0, RIN = 1.9, scrubT = k => k === 't' ? 6 : k === 'c' || k === 'd' ? 3 : 4.6;
export const dishDur = k => GET + scrubT(k) + TAP + RIN + PUT;
const memo = {};
function dishOps(k, seed) {
  const key = k + seed; if (memo[key]) return memo[key]; const L = [], R = rng(seed * 31 + 7), cup = k === 'c' || k === 'd', S = scrubT(k), add = (t, u, v) => L.push([t, enc1(cl(u, 0, 1)) + enc1(cl(v, 0, 1))]), dt = .034;
  if (cup) { const n = Math.floor(S / dt); for (let i = 0; i < n; i++) { const p = i / n * 9, r = p % 1, row = Math.floor(p) % 4; add(GET + i * dt, .02 + .30 * (Math.floor(p) % 2 ? 1 - r : r), .14 + row * .24 + Math.sin(i * .9) * .03); } }
  else {   // دواير من النص للحرف وترجع، والإيد مش ماشية بالمسطرة
    const RAD = [.06, .16, .26, .36, .445], ang = []; let a = R() * 6; const pass = k === 't' ? 3 : 2.3, seq = []; for (let p = 0; p < pass; p++) for (const r of p % 2 ? [...RAD].reverse() : RAD) if (seq.length < RAD.length * pass) seq.push(r);
    const len = seq.map(r => r + .05), tot = len.reduce((x, y) => x + y, 0), n = Math.floor(S / dt); let j = 0, left = len[0] / tot * n; const L0 = left; let turn = 0; for (let i = 0; i < n; i++) { if (left-- <= 0 && j < seq.length - 1) { j++; left = len[j] / tot * n; } const seg = Math.max(1, len[j] / tot * n); a += 6.6 / seg; const w = 1 + Math.sin(i * .7 + seed) * .05, rr = Math.min(.455, seq[j] * w); add(GET + i * dt, .5 + Math.cos(a) * rr, .5 + Math.sin(a) * rr); }
  }
  L.push([GET + S, '!']); const t1 = GET + S + TAP, m = Math.floor(RIN / .05); for (let i = 0; i < m; i++) { const p = i / m, row = Math.min(2, Math.floor(p * 3)), r = p * 3 % 1, x = row % 2 ? 1 - r : r; if (cup) add(t1 + i * .05, (p * 1.6) % 1, .15 + .7 * (.5 + .5 * Math.sin(p * 12))); else { const v = [.16, .42, .72][row], h = [.26, .44, .36][row]; add(t1 + i * .05, .5 - h + 2 * h * x, v); } }
  L.push([t1 + RIN, '/']); return (memo[key] = L);
}
function dish(S, t) { const k = S.L[S.i], q = Math.floor(t / .1) * .1; let o = ''; for (const [a, s] of dishOps(k, S.sd % 97 + S.i)) { if (a > q) break; o += s; } return `${S.sd.toString(36).padStart(3, '0').slice(-3)}${S.L}:${S.i}:${o}`; }

/* ---------------- الغسالة: أربع هدمات، وتلاقي حاجة منسية وسطهم وتطلّعها ---------------- */
const IT = 1.55, W1 = IT * 5, W2 = W1 + 1, W3 = W2 + 3.0, W4 = W3 + 1.1; export const WASH = W4 + .9;
export const oddOf = sd => 'mrw'[Math.floor(rng(sd * 77 + 3)() * 3)];
function wash(S, t) {
  const st = [0, 0, 0, 0, 0], hp = V(.36, .46, .58); let ph = 0, c = '-', fl = 0, pw = 0, lv = 0;
  if (t < W1) { const n = Math.floor(t / IT), u = t - n * IT; for (let i = 0; i < n; i++) st[i] = i === 4 ? 2 : 1; const x0 = .40, y0 = .28; if (u > .34 && u < 1.2) { c = n; const k = io2(u, .36, 1.18), x1 = n === 4 ? .18 : .02, y1 = n === 4 ? .93 : .42; hp.x = lerp(x0, x1, k); hp.y = lerp(y0, y1, k) + Math.sin(k * 3.14) * (n === 4 ? .02 : .14); hp.z = n === 4 ? lerp(.52, .30, k) : .36 + .42 * hp.x; } else { const k = u < .5 ? io2(u, 0, .34) : 1 - io2(u, 1.2, IT); hp.set(lerp(.34, x0, k), lerp(.44, y0, k), .56); if (u >= 1.2) st[n] = n === 4 ? 2 : 1; } }
  else { st.fill(1); st[4] = 2; if (t < W2) ph = 1; else if (t < W3) { ph = 2; const u = t - W2; fl = u > .6 && u < 2.05 ? 1 : 0; lv = cl(.42 * (u - .72), 0, .60); pw = u > 2.35 && u < 2.75 ? 1 : 0; } else if (t < W4) { ph = 3; lv = .6; } else { ph = 4; lv = .6; } }
  return `${S.sd.toString(36)}:${ph}${c}${fl}${pw}${st.join('')}:${enc3(hp)}${enc1(lv / 1.2)}`;
}

/* ---------------- الحبل: تطلّع الهدمة من السبت وترفعها، ومشبك في كل ناحية ---------------- */
const Y = LINE.y - .012, HM = [.06, 1.17, .54], G1 = .75, U1 = 2.0, P1 = 3.35, P2 = 4.75, GT = 5.5; export const LINET = GT * 4 + .35;
const slot = i => LINE.slot[i], zAt = y => LINE.z + .01 + (Y - y) * (HM[2] - LINE.z - .01) / (Y - HM[1]), d1 = u => u === null ? '.' : enc1(u * .5 + .5);
function line(S, t) {
  const n = Math.min(4, Math.floor(t / GT)), u = t - n * GT, hp = V(...HM); let ph = 5, c = 0; const P = WEAR.map((w, i) => { const e = w.e * .97; if (i < n) return `1W${d1(-e)}${d1(e)}`; if (i > n) return '0W..'; return `${u >= U1 ? 1 : 0}W${d1(u >= P1 ? -e : null)}${d1(u >= P2 ? e : null)}`; });
  if (n < 4) { const cx = slot(n) * .95; hp.set(cx + HM[0], HM[1], HM[2]); if (u < G1) ph = 0; else if (u < U1) { ph = 1; c = 1; const k = io2(u, G1, U1 - .06); hp.x = lerp(cx + HM[0], slot(n), k); hp.y = lerp(HM[1], Y, k); hp.z = zAt(hp.y); } else ph = u < P2 ? 2 : 3; }
  return `h${n}${ph}${c}00${enc3(hp)}${P.join('')}`;
}
const TK1 = 1.5; export const TAKET = TK1 * 4 + .35;
function take(S, t) {
  const n = Math.min(3, Math.floor(t / TK1)), u = t - n * TK1, all = t >= TK1 * 4, c = !all && u > .12 && u < 1.05, P = WEAR.map((w, i) => (i < n || all || (i === n && u >= 1.05) ? '2W..' : `1W${d1(-w.e)}${d1(w.e)}`));
  return `t${n}${all ? 5 : 4}${c ? 1 : 0}0${enc1(c ? io2(u, .6, 1.02) : 0)}${enc3(V(...HM))}${P.join('')}`;
}
const F = { cdish: dish, cwash: wash, cline: line, ctake: take };
export const chrOf = (S, t) => F[S.act] ? KEY[S.act] + '|' + F[S.act](S, Math.max(0, t)) : null;
