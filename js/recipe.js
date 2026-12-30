// 🧮 حساب الطبخ (نسخة 232): حرارة ومية وزيت وكل صنف مستوي قد إيه. أرقام بس من غير رسم، فالموبايلين والبوتاجاز اللي محدش واقف عليه بيطلعوا نفس النتيجة.
// g: استواء الصنف (0 نيّ، 1 مظبوط، 1.9 فحم)، T: حرارة الحلة (1 = غليان، 2+ = زيت حامي)
import { heatOf } from './hob.js?v=250';
const cl = (x, a, b) => Math.max(a, Math.min(b, x));

// ves: الحلة أو الطاسة. cook: [الصنف، لحد كام]، side: حاجة على العين الصغيرة
export const RECIPE = {
  eggs: { ves: 'pan', steps: [['fire'], ['butter'], ['egg', 2], ['salt'], ['cook', 'egg', 1], ['off'], ['serve', 1]] },
  fries: { ves: 'deep', steps: [['fire'], ['pour', 'oil'], ['hot', 1.55], ['tip', 'potato'], ['cook', 'potato', 1], ['off'], ['serve', 3], ['salt', 1]] },
  pasta: { ves: 'pot', steps: [['fire'], ['pour', 'oil'], ['tip', 'onion'], ['cook', 'onion', .7], ['tip', 'tomato'], ['cook', 'tomato', 1], ['pour', 'wat'], ['tip', 'pasta'], ['salt'], ['cook', 'pasta', 1], ['off'], ['serve', 3]] },
  molokhia: { ves: 'pot', steps: [['fire'], ['pour', 'wat'], ['tip', 'chicken'], ['salt'], ['cook', 'chicken', 1], ['tip', 'leaf'], ['cook', 'leaf', 1], ['side', 'garlic'], ['cookside', 1], ['tasha'], ['off'], ['serve', 3]] },
  soup: { ves: 'pot', steps: [['fire'], ['pour', 'oil'], ['tip', 'onion'], ['cook', 'onion', .5], ['tip', 'potato'], ['pour', 'wat'], ['salt'], ['cook', 'potato', 1], ['off'], ['serve', 3]] },
  koshary: { ves: 'pot', steps: [['fire'], ['pour', 'oil'], ['tip', 'onion'], ['cook', 'onion', 1.2], ['lift', 'onion'], ['side', 'tomato'], ['pour', 'wat'], ['tip', 'rice'], ['salt'], ['cook', 'rice', 1], ['off'], ['serve', 3]] },
};
export const offAt = k => RECIPE[k].steps.findIndex(s => s[0] === 'off');
const WET = { potato: 1 / 30, pasta: 1 / 32, rice: 1 / 32, chicken: 1 / 20, leaf: 1 / 6, onion: 1 / 40, tomato: 1 / 14, garlic: 1 / 40 }, FRY = { potato: 1 / 27, onion: 1 / 13, tomato: 1 / 11, garlic: 1 / 8, egg: 1 / 17, rice: 1 / 20, pasta: 1 / 20, chicken: 1 / 24, leaf: 1 / 9 };
const SOAK = { pasta: .74, rice: .93 };   // بيشربوا المية
export const FAR = 4e9;

export const fresh = (k, q = 2) => ({ k, i: 0, a: 0, T: 0, oil: 0, bu: 0, wat: 0, w0: 0, sa: 0, eg: 0, f: {}, s: null, st: 0, b: 0, v: 0, q, p: 0, sp: 0 });
export const clone = S => ({ ...S, f: Object.fromEntries(Object.entries(S.f).map(([k, v]) => [k, v.slice()])), s: S.s ? S.s.slice() : null });
export const step = S => RECIPE[S.k].steps[S.i] || ['done'];
export const heat = S => heatOf(S.a);
export const wet = S => S.wat > .045;
export const boil = S => wet(S) ? cl((S.T - .88) / .12, 0, 1) * (.3 + .7 * heat(S)) : 0;
export const burnt = S => S.b >= 1;
export const sizzle = S => { const n = Object.values(S.f).some(f => f[1] > .02 && !f[2]) || S.eg; return !wet(S) && (S.oil > .1 || S.bu > .1) && n ? cl((S.T - 1) / .8, 0, 1) : S.bu > 0 && S.bu < 1 && S.T > .6 ? .25 : 0; };
export const smoke = S => cl((S.b - .25) / .6, 0, 1) + (wet(S) ? 0 : cl((S.T - 2.3) / .5, 0, .5));

// الخطوة اللي بتخلص لوحدها (استوى، سخن)
const auto = S => { const s = step(S); if (s[0] === 'cook') return s[1] === 'egg' ? S.f.egg && S.f.egg[0] >= s[2] : S.f[s[1]] && S.f[s[1]][0] >= s[2]; if (s[0] === 'hot') return S.T >= s[1]; if (s[0] === 'cookside') return S.s && S.s[1] >= s[1]; return false; };
export function advance(S, dt, here = false) {
  for (; dt > 1e-4;) {
    const d = Math.min(.1, dt); dt -= d; const h = heat(S), w = wet(S), oily = S.oil > .1 || S.bu > .15;
    const Teq = h <= 0 ? 0 : w ? Math.min(1, .5 + 1.2 * h) : oily ? 1.15 + 1.35 * h : 1 + 2.1 * h, k = h <= 0 ? .045 : w ? (S.T > 1 ? .9 : .20) : S.k === 'fries' && S.f.potato ? .16 : .19; S.T += (Teq - S.T) * k * d * (Teq > S.T || h <= 0 ? 1 : .7);
    if (S.bu > 0 && S.bu < 1) S.bu = Math.min(1, S.bu + d * cl(S.T, 0, 1.6) * .24);
    const bo = boil(S), fT = cl((S.T - 1) / 1, 0, 1.5);
    for (const n in S.f) { const f = S.f[n]; if (f[2]) continue; let r = w ? (WET[n] || 0) * cl((S.T - .7) / .28, 0, 1) : (FRY[n] || 0) * fT; if (w && f[0] >= 1) r *= n === 'leaf' ? .04 : .10; else if (f[0] >= 1) r *= n === 'onion' || n === 'garlic' ? .8 : .42; if (n === 'onion' && S.k !== 'koshary' && f[0] > .85 && !w) r *= .5; f[0] = Math.min(2, f[0] + r * d); }
    if (S.wat > 0) { let abs = 0; for (const n in SOAK) if (S.f[n] && S.f[n][0] < 1.02) abs += SOAK[n] * S.w0 * (WET[n] * cl((S.T - .7) / .28, 0, 1)); S.wat = Math.max(0, S.wat - d * (bo * (S.f.pasta || S.f.rice ? .0042 : .0085) + abs * (S.f.pasta || S.f.rice ? 1 : 0))); }
    if (S.s && S.s[2]) S.s[1] = Math.min(S.s[0] === 'tomato' ? 1 : 1.9, S.s[1] + d / (S.s[0] === 'tomato' ? 12 : 9) * (S.s[1] > 1 ? .5 : 1));
    // بيلزق من غير تقليب، وبيتحرق لو نشف
    const solid = Object.values(S.f).some(f => !f[2]); if (solid && h > 0 && S.T > .9 && S.k !== 'eggs') S.st = cl(S.st + d * h * (w ? .016 : .045), 0, here ? 1 : .7);
    if (S.v < 1) { if (!w && S.T > 1.3 && solid) { const over = Math.max(0, ...Object.values(S.f).filter(f => !f[2]).map(f => f[0])); if (over > 1.25 || (S.w0 && !w && S.k !== 'fries' && S.f.pasta | 0) || (S.w0 && !w)) S.b += d * (S.T - 1.2) * .040 * (S.w0 ? 1.1 : 1); } else if (!solid && h > 0 && S.T > 2.25 && S.oil + S.bu > .1) S.b += d * .012; else if (!solid && !w && h > 0 && S.T > 2.4) S.b += d * .02; for (const n in S.f) if (!S.f[n][2] && S.f[n][0] >= 1.9) S.b = Math.max(S.b, 1); S.b = Math.min(1.6, S.b); }
    while (auto(S)) S.i++;
  }
  return S;
}
// لو محدش لمسها: هتستوي امتى وتتحرق امتى (بالثواني من دلوقتي)
export function forecast(S0) {
  const S = clone(S0), o = offAt(S.k); let r = S.i >= o ? 0 : -1, b = burnt(S) ? 0 : -1;
  if (heat(S) > 0) for (let t = 0; t < 1500 && b < 0; t += .4) { advance(S, .4); if (r < 0 && S.i >= o) r = t; if (burnt(S)) b = t; } else for (let t = 0; t < 40 && r < 0; t += .4) { advance(S, .4); if (S.i >= o) r = t; }
  return { ready: r < 0 ? FAR : r, burn: b < 0 ? FAR : b };
}
// قد إيه طلعت حلوة (0 لـ 3) وليه
export function rate(S) {
  const R = RECIPE[S.k].steps.filter(s => s[0] === 'cook'), L = R.map(([, n, t]) => { const g = S.f[n] ? S.f[n][0] : 0; return n === 'onion' ? cl(Math.max(0, g - Math.max(1.45, t)) * 1.5, 0, 1) : cl(Math.max(0, g - 1.12) * 1.6 + Math.max(0, .9 - g) * 2, 0, 1); }), e = Math.max(0, ...L), sa = S.sa < .3 ? .35 : S.sa > 1.35 ? cl((S.sa - 1.35) * 1.2, .3, .9) : 0, chop = (3 - S.q) * .10, stick = cl(S.p * .06, 0, .5);
  const x = e + sa + chop + stick + cl(S.b, 0, 1) * .8, q = x < .14 ? 3 : x < .42 ? 2 : x < .85 ? 1 : 0;
  return { q, why: S.b > .5 || e > .3 ? 'burn' : sa > .3 && S.sa > 1 ? 'salty' : sa ? 'bland' : stick > .15 ? 'stick' : 'ok' };
}
// نص قصير لقاعدة البيانات ولحبيبك
const n2 = x => +(+x).toFixed(3);
export const pack = S => [S.k, S.i, ...['a', 'T', 'oil', 'bu', 'wat', 'w0', 'sa', 'eg', 'st', 'b', 'v', 'q', 'p', 'sp'].map(k => n2(S[k])), Object.entries(S.f).map(([k, f]) => k + '=' + f.map(n2).join('/')).join(';'), S.s ? S.s[0] + '/' + n2(S.s[1]) + '/' + S.s[2] : ''].join(',');
export function unpack(t) {
  const a = String(t || '').split(','); if (!RECIPE[a[0]]) return null; const S = fresh(a[0]); S.i = +a[1] || 0; ['a', 'T', 'oil', 'bu', 'wat', 'w0', 'sa', 'eg', 'st', 'b', 'v', 'q', 'p', 'sp'].forEach((k, j) => { S[k] = +a[2 + j] || 0; });
  if (a[16]) a[16].split(';').forEach(x => { const [k, v] = x.split('='); S.f[k] = v.split('/').map(Number); }); if (a[17]) { const [k, g, on] = a[17].split('/'); S.s = [k, +g, +on]; } return S;
}
