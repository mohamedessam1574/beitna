// 🧮 حسابات الحياة اليومية (نسخة 156): أرقام ومعادلات بس، من غير رسم، عشان تتجرب على أيام كتير لوحدها.
// الوقت حقيقي زي باقي اللعبة. وانت برّه اللعبة شخصيتك بترتاح، فمفيش غياب بيجيب مصيبة.
export const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 100000) / 100000; };
const partsF = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const cairo = ms => { const p = Object.fromEntries(partsF.formatToParts(new Date(ms)).map(x => [x.type, x.value])); return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour + p.minute / 60, day: `${p.year}-${p.month}-${p.day}`, mon: `${p.year}-${p.month}` }; };

/* ===================== ⚡ الطاقة والمرض ===================== */
// كل الأرقام في الساعة. day: صاحي بالنهار، night: سهران من 12 لـ 5 الفجر، work: في الشغل، bed: نايم على السرير، nap: غفوة، off: برّه اللعبة
export const EN = { day: 14, night: 34, work: 6, bed: 600, nap: 330, sit: -6, off: 16, debtNight: 32, debtBed: 260, debtOff: 8, debtDay: 3 };
export const ILL = {
  cold: { n: 'دور برد', ic: '🤧' }, tummy: { n: 'مغص', ic: '🤢' }, tired: { n: 'إرهاق', ic: '😮‍💨' },
};
export const CARE = { med: 26, soup: 24, warm: 8, cover: 7, meal: 8, doc: 45, temp: 2 };
export const MED_GAP = 25 * 60e3, IMMUNE = 3 * 864e5, NEIGHBOR = 72;
export const newHealth = t => ({ e: 88, d: 0, ch: 0, wk: 0, ex: 0, im: 0, t });
export const tiredOf = h => h ? clamp(Math.max((46 - h.e) / 42, (h.d - 12) / 78 * .85), 0, 1) : 0;
// الحرارة اللي بتطلع في الترمومتر: بتعلى مع شدة البرد بس
export const tempOf = h => { const i = h && h.ill; if (!i) return 36.6 + (h ? hash(Math.round(h.t / 36e5)) * .3 : 0); const k = i.sv / 100; return 36.8 + (i.k === 'cold' ? 2.0 * k : i.k === 'tummy' ? .8 * k : .4 * k); };

// o: { ms, on: جوه اللعبة, bed, nap, seated, work, night, hunger, wet: زيادة البلل في الدقيقة, care }
export function stepHealth(h, o) {
  const H = o.ms / 3600e3, M = o.ms / 60e3; if (!(H > 0)) return h;
  const n = { ...h, ill: h.ill ? { ...h.ill } : undefined }; if (!n.ill) delete n.ill;
  if (!o.on) {   // برّه اللعبة: نوم وراحة
    n.e = clamp(n.e + (o.work ? -EN.work : EN.off) * H, o.work ? Math.min(n.e, 25) : 0, 100); n.d = clamp(n.d - EN.debtOff * H); n.ch = n.wk = n.ex = 0;
    if (n.ill) { n.ill.sv -= 5 * H; if (n.ill.sv <= 0) heal(n, o.now); }
    n.t = o.now; return n;
  }
  if (o.bed) { n.e = clamp(n.e + EN.bed * H); n.d = clamp(n.d - EN.debtBed * H); }
  else if (o.nap) { n.e = clamp(n.e + EN.nap * H, 0, Math.max(n.e, 85)); n.d = clamp(n.d - EN.debtBed * .4 * H); }
  else { n.e = clamp(n.e - ((o.night ? EN.night : EN.day) + (o.seated ? EN.sit : 0)) * H); n.d = clamp(n.d + (o.night ? EN.debtNight : -EN.debtDay) * H, 0, 90); }
  const weak = (o.hunger ?? 70) < 15 || tiredOf(n) > .65;
  n.ch = clamp(n.ch + (o.wet > 0 ? o.wet * (weak ? 1.5 : 1) : -12) * M);
  n.wk = clamp(n.wk + ((o.hunger ?? 70) < 8 ? 1 : (o.hunger ?? 70) > 28 ? -4 : 0) * M, 0, 30);
  n.ex = clamp(n.ex + (n.e < 5 && !o.bed && !o.nap ? 1 : -3) * M, 0, 30);
  if (n.ill) {
    const i = n.ill, age = (o.now - i.t0) / 60e3;
    i.sv += (o.bed ? -2.6 : o.nap ? -1.8 : age < 30 && !i.cr ? .9 : -.35) * M;
    if (i.k === 'tired' && (o.bed || o.nap)) i.sv -= 5 * M;
    i.sv = Math.min(82, i.sv);
    if (i.sv <= 0) heal(n, o.now);
  } else if (o.now > (n.im || 0)) {
    if (n.ch >= 100) n.ill = { k: 'cold', sv: 34, t0: o.now, w: 'rain' };
    else if (n.wk >= 22) n.ill = { k: 'cold', sv: 30, t0: o.now, w: 'food' };
    else if (n.ex >= 16) n.ill = { k: 'tired', sv: 36, t0: o.now, w: 'late' };
    if (n.ill) n.ch = n.wk = n.ex = 0;
  }
  n.t = o.now; return n;
}
export function heal(n, now) { delete n.ill; n.im = now + IMMUNE; n.ch = n.wk = n.ex = 0; n.ok = now; return n; }
export function careFor(h, k, now) {
  const n = { ...h, ill: h.ill ? { ...h.ill } : null }; if (!n.ill) return h;
  const i = n.ill;
  if (k === 'med') { if (i.m && now - i.m < MED_GAP) return h; i.m = now; }
  else if (k !== 'doc') { const c = i.c || {}; if (c[k] && now - c[k] < 12 * 60e3) return h; i.c = { ...c, [k]: now }; }
  i.cr = 1; i.sv -= CARE[k] * (k === 'soup' && i.k === 'tummy' ? .8 : 1); if (k === 'doc') i.dr = now;
  if (i.sv <= 0) heal(n, now);
  return n;
}

/* ===================== 🧾 العدادات والفواتير ===================== */
// الأسعار اتحسبت على دخل كابل عادي (مهام + طبخ + شغل = 100 لـ 300 ج في يوم اللعب)، فيوم السكن كله بيقف بحوالي 18 لـ 25 ج.
// العدّ على الأيام اللي فتحتوا فيها اللعبة بس: غياب أسبوع = مفيش فاتورة للأسبوع ده.
export const BILL = { rent: 11, rentMax: 330, elDay: 2, wDay: .5, gDay: .4, warn: 5, cut: 8, grace: 864e5 };
// ج في الساعة من الاستعمال الفعلي
export const USEH = { lamp: .16, tv: .7, ps: .5, ac: 3.2, washer: 4, water: 9, drip: 1.1, gas: 5, heater: 6, fridge: .25 };
export function addUse(cur, u, ms, day, mon) {
  const c = { mon, el: 0, w: 0, g: 0, days: 0, last: '', ...(cur || {}) }, H = Math.min(ms, 180e3) / 3600e3, was = c.last;
  c.el += (u.el || 0) * H; c.w += (u.w || 0) * H; c.g += (u.g || 0) * H; if (u.lk) c.lk = (c.lk || 0) + u.lk * H;
  if (was !== day) { c.last = day; c.days++; c.el += BILL.elDay; c.w += BILL.wDay; c.g += BILL.gDay; }
  for (const k of ['el', 'w', 'g', 'lk']) if (c[k]) c[k] = +c[k].toFixed(4);
  return c;
}
export function makeBill(c, t) {
  const el = Math.round(c.el), w = Math.round(c.w), g = Math.round(c.g), rent = Math.min(BILL.rentMax, c.days * BILL.rent), old = Math.round(c.old || 0);
  return { id: c.mon, el, w, g, rent, old, lk: Math.round(c.lk || 0), days: c.days, sum: el + w + g + rent + old, t };
}
// حالة الفاتورة: 0 عادي، 1 إنذار، 2 النور يقطع. الإنذار لازم يتشاف يوم كامل قبل أي قطع
export const billStage = (b, t) => { if (!b || b.pay) return 0; const d = (t - b.t) / 864e5; return d >= BILL.cut && b.wt && t - b.wt >= BILL.grace ? 2 : d >= BILL.warn ? 1 : 0; };

/* ===================== 🧹 تراب ومواعين وزبالة وأعطال ===================== */
// التراب بيزيد بوجودكم جوه، وكل يوم لعب بيزوّد حبة. الغياب مهما طال بيتحسب يوم واحد بس.
export const HOUSE = {
  hr: { liv: 2.4, kit: 2.4, bed: 1.2, bath: 1.7, baby: .9 }, day: { liv: 4, kit: 4, bed: 3, bath: 3, baby: 2 },
  see: 30, dirty: 62, plates: 10, bin: 5, binMax: 7, gap: 6, fee: 45,
};
export const newHouse = () => ({ r: { liv: 6, kit: 6, bed: 4, bath: 5, baby: 3 }, p: 0, b: 0, last: '', n: 0 });
export function stepHouse(cur, o) {   // o: {ms, day, people, rnd}
  const h = { ...newHouse(), ...(cur || {}) }, H = Math.min(o.ms, 180e3) / 3600e3; h.r = { ...newHouse().r, ...(h.r || {}) };
  const k = o.people > 1 ? 1.25 : 1, nd = h.last !== o.day;
  for (const q in HOUSE.hr) h.r[q] = +clamp(h.r[q] + HOUSE.hr[q] * H * k + (nd && h.last ? HOUSE.day[q] : 0)).toFixed(3);
  if (h.lk) { h.lk = { ...h.lk, sv: +Math.min(1, (h.lk.sv || 0) + H * .4).toFixed(3) }; h.r[h.lk.at === 'ksink' ? 'kit' : 'bath'] = +clamp(h.r[h.lk.at === 'ksink' ? 'kit' : 'bath'] + H * 6).toFixed(3); }
  if (nd) {
    h.last = o.day; h.n = (h.n || 0) + 1;
    // عطل واحد بس في المرة، ومش قبل كام يوم من اللي قبله
    if (!h.lk && !h.fr && h.n > HOUSE.gap) { if (o.rnd < .09) h.lk = { at: 'ksink', sv: 0, t: o.t }; else if (o.rnd < .14) h.lk = { at: 'bsink', sv: 0, t: o.t }; else if (o.rnd < .18 && h.n > 9) h.fr = { t: o.t }; if (h.lk || h.fr) h.n = 0; }
  }
  return h;
}
export const didHouse = (cur, k, v = 1) => {
  const h = { ...newHouse(), ...(cur || {}) }; h.r = { ...newHouse().r, ...(h.r || {}) };
  if (k === 'plate') h.p = clamp(h.p + v, 0, 12); else if (k === 'wash') h.p = clamp(h.p - v, 0, 12); else if (k === 'bin') h.b = +clamp(h.b + v, 0, HOUSE.binMax).toFixed(2); else if (k === 'empty') h.b = 0;
  else if (k in h.r) h.r[k] = +clamp(h.r[k] + v).toFixed(3);
  return h;
};
// حالة البيت من 0 (زبالة) لـ 1 (بيلمع)
export const tidyOf = h => { if (!h || !h.r) return 1; const r = { ...newHouse().r, ...h.r }, d = (r.liv * 1.4 + r.kit * 1.3 + r.bed + r.bath + r.baby * .5) / 5.2; return clamp(1 - d / 110 - (h.p || 0) * .02 - Math.max(0, (h.b || 0) - 4) * .05 - (h.lk ? .06 : 0), 0, 1); };

/* ===================== 💛 المود والزعل ===================== */
// المود من -100 لـ 100، وبيتحرّك من اللي حصل فعلًا بس. نفس الحاجة لو اتكررت في وقت قريب بتفرّح أقل.
export const MOOD = {
  up: { hug: 6, kiss: 6, hand: 3, cuddle: 7, slow: 9, feed: 9, drink: 6, gift: 14, rose: 9, care: 9, cover: 6, chore: 5, dry: 5, push: 4, prank: 3, trip: 10, ate: 2, sleep: 5, win: 8, done: 3 },
  care: { rose: 24, gift: 28, feed: 24, drink: 20, care: 24, chore: 18, cover: 16, cuddle: 14, dry: 12, push: 10, slow: 14, hug: 8, kiss: 8, hand: 6 },
  hurt: { pranks: 44, woke: 40, sick: 46, alone: 36, load: 34 }, again: 40 * 60e3, ok: 11, gap: 3 * 3600e3, day: 2,
};
export const newMood = t => ({ v: 20, t, log: {} });
// d: كام مرة اتكررت في آخر 40 دقيقة
const rep = (m, k, now) => { const L = m.log && m.log[k]; return L && now - L.t < MOOD.again ? L.n : 0; };
const note = (m, k, now) => { const log = { ...(m.log || {}) }, n = rep(m, k, now) + 1; log[k] = { t: now, n }; for (const q in log) if (now - log[q].t > 6 * 3600e3) delete log[q]; return log; };
export function feel(m, k, now, by) {
  const a = MOOD.up[k]; if (!a) return m; const n = rep(m, k, now);
  return { ...m, v: clamp(m.v + a * Math.pow(.5, n), -100, 100), log: note(m, k, now), last: { k, t: now, ...(by ? { by } : {}) } };
}
export function stepMood(m, o) {   // o: {ms, target, on, now}
  const H = o.ms / 3600e3, k = 1 - Math.exp(-H / (o.on ? .75 : 6)), n = { ...m, t: o.now, v: clamp(m.v + (o.target - m.v) * k, -100, 100) };
  if (n.z) { n.z = { ...n.z, sv: +(n.z.sv - H * (o.on ? 9 : 5)).toFixed(2) }; if (n.z.sv <= MOOD.ok) delete n.z; }
  return n;
}
// زعل: لازم سبب حصل، ومش أكتر من مرتين في اليوم، وبينهم كام ساعة. الزعل الخفيف بيروح لوحده كمان.
export function upset(m, k, by, now, day) {
  const s = MOOD.hurt[k]; if (!s || m.z) return m; const c = m.zc && m.zc.d === day ? m.zc : { d: day, n: 0, t: 0 };
  if (c.n >= MOOD.day || now - (m.zc ? m.zc.t || 0 : 0) < MOOD.gap) return m;
  return { ...m, v: clamp(m.v - 16, -100, 100), z: { k, by, sv: s, t: now }, zc: { d: day, n: c.n + 1, t: now } };
}
// الاعتذار بيفتح الباب، والاهتمام هو اللي بيصالح: من غير اعتذار الاهتمام بيعمل نص شغله
export function sooth(m, how, now) {
  const z = m.z; if (!z) return { m, ok: false }; const d = { ...(z.c || {}) }, n = d[how] || 0; let a = 0, x = {};
  if (how === 'sorry') { a = z.s ? 0 : 20; x = { s: 1 }; } else if (how === 'excuse') a = n ? 0 : 4; else if (how === 'ask') a = n ? 0 : 6;
  else a = (MOOD.care[how] || 0) * (z.s ? 1 : .45) * Math.pow(.4, n) * (z.w === how ? 1.4 : 1);
  d[how] = n + 1; const q = { ...z, ...x, c: d, sv: +(z.sv - a).toFixed(2) };
  if (q.sv <= MOOD.ok && (q.s || q.sv <= 0)) { const o = { ...m, v: clamp(m.v + 26, -100, 100) }; delete o.z; return { m: o, ok: true, a }; }
  q.sv = Math.max(MOOD.ok + 1, q.sv); return { m: { ...m, z: q }, ok: false, a };
}
export const moodTarget = o => { let t = 18, w = []; const a = (x, k) => { t += x; if (x < -4) w.push([k, x]); }; a((clamp(o.tidy, 0, 1) - .75) * 44, 'tidy'); if (o.tired > .5) a(-(o.tired - .4) * 34, 'tired'); if (o.ill) a(-20, 'ill'); if (o.hunger < 28) a(-(28 - o.hunger) * .9, 'food'); if (o.cut) a(-16, 'cut'); if (o.mate) a(8, ''); return { t: clamp(t, -60, 45), w: w.sort((p, q) => p[1] - q[1]).map(p => p[0]) }; };
