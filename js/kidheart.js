// ❤️ إحساس الطفل (نسخة 186): بيعيط لسبب، بيضحكلكم، بيجري عليكم لما تدخلوا، وبيتكلم كلمة كلمة.
// موبايل واحد بيقرر (نفس اللي بيحرّكه في kidlife.js)، والكلام بيوصل للاتنين في نفس اللحظة
import { sfx } from './audio.js?v=265';
import { hear } from './aitalk.js?v=265';

// الكلام على حسب السن بالشهور. أول ما يوصل للسن بيقولها لأول مرة وبتتسجل، وبعد كده بيستعملها في مكانها
const WORDS = [
  ['goo', 2.5, 'آغووو', 'آغووو', 'any'], ['aah', 4.5, 'آآآه', 'آآآه', 'any'], ['bab', 6.5, 'بابابا…', 'بابابا…', 'any'], ['mam', 7.5, 'ماماما…', 'ماماما…', 'any'],
  ['baba', 9, 'بابا!', 'بابا!', 'dad'], ['mama', 10, 'ماما!', 'ماما!', 'mom'], ['la', 11.5, 'لأ!', 'لأ!', 'any'], ['mayya', 12.5, 'ميّه', 'ميّه', 'h'], ['mam2', 13.5, 'مَم', 'مَم', 'h'], ['nono', 14.5, 'نونو 🙈', 'نونو 🙈', 'any'],
  ['otta', 15.5, 'أوطّة! 🐱', 'أوطّة! 🐱', 'cat'], ['haw', 16.5, 'هَوهَو! 🐶', 'هَوهَو! 🐶', 'dog'], ['tooh', 17.5, 'توته توته', 'توته توته', 'any'], ['taala', 18.5, 'تعالى', 'تعالى', 'any'], ['di', 19.5, 'إيه ده؟', 'إيه ده؟', 'any'], ['kora', 20.5, 'كوورة ⚽', 'كوورة ⚽', 'any'],
  ['mine', 21.5, 'بتاعتي!', 'بتاعي!', 'any'], ['wmaya', 23, 'عايزة ميّه', 'عايز ميّه', 'h'], ['sleepy', 24, 'أنا نعسانة', 'أنا نعسان', 's'], ['bcome', 26, 'بابا تعالى هنا', 'بابا تعالى هنا', 'dad'], ['mcome', 27, 'ماما تعالي هنا', 'ماما تعالي هنا', 'mom'],
  ['big', 30, 'أنا كبيرة خلاص', 'أنا كبير خلاص', 'any'], ['why', 33, 'ليه؟ وليه؟ وليه؟', 'ليه؟ وليه؟ وليه؟', 'any'], ['play', 36, 'يلا نلعب مع بعض', 'يلا نلعب مع بعض', 'f'], ['hun', 38, 'أنا جعانة، في إيه ناكله؟', 'أنا جعان، في إيه ناكله؟', 'h'],
  ['story', 44, 'احكولي حدوتة', 'احكولي حدوتة', 's'], ['lovd', 48, 'بابا أقوى واحد في الدنيا', 'بابا أقوى واحد في الدنيا', 'dad'], ['lovm', 49, 'ماما أحلى واحدة في الدنيا', 'ماما أحلى واحدة في الدنيا', 'mom'], ['draw', 56, 'بصّوا رسمت إيه!', 'بصّوا رسمت إيه!', 'any'],
  ['fri', 74, 'عندي صاحبة جديدة في المدرسة', 'عندي صاحب جديد في المدرسة', 'any'], ['hw', 80, 'خلّصت الواجب لوحدي', 'خلّصت الواجب لوحدي', 'any'], ['bk', 96, 'لما كنت صغيرة كنت بعمل إيه؟', 'لما كنت صغير كنت بعمل إيه؟', 'any'], ['plan', 120, 'أنا هبقى دكتورة لما أكبر', 'أنا هبقى دكتور لما أكبر', 'any'],
];
// أسباب العياط
const WHY = { h: ['جعانة', 'جعان'], s: ['نعسانة', 'نعسان'], c: ['محتاجة تتغيّر', 'محتاج يتغيّر'], f: ['زهقانة وعايزاكم', 'زهقان وعايزكم'] };
const SAY = { h: ['أنا جعانة 🍽️', 'أنا جعان 🍽️'], s: ['أنا نعسانة 🥱', 'أنا نعسان 🥱'], c: ['عايزة أستحمى 🛁', 'عايز أستحمى 🛁'], f: ['زهقانة، العبوا معايا', 'زهقان، العبوا معايا'] };
const pick = a => a[Math.random() * a.length | 0];

export function initKidHeart(ctx, B) {
  const { net } = ctx, now = () => net.now(), M = () => B.months(), fem = () => B.g() !== 'm';
  let said = null, seen = new Set(), t = 0, cryT = 0, fussT = 8, talkT = 14, laughT = 20, wordT = 25, born = 0, greeted = {}, wait = [], laughing = 0, saidT = -99;
  const host = () => [net.uid, ...ctx.onlineUids().filter(u => u !== 'maid')].sort()[0] === net.uid;
  const low = () => { const n = B.needs(); let k = null, v = 1e9; for (const x of 'hscf') { const y = n[x] ?? 100; if (y < v) { v = y; k = x; } } return { k, v }; };
  const at = () => { const p = B.char().root.position; return { x: p.x, z: p.z }; };
  const rate = () => 1.12 - Math.min(.2, M() * .004);
  /* ---- الكلام: بيتبعت للاتنين ---- */
  net.on('kidsay', v => { if (!v || v.id === said) return; said = v.id; if (now() - (v.t || 0) < 9000) show(v); });
  function speak(x, k = 'b') { const v = { id: Math.random().toString(36).slice(2, 8), x, k, t: now() }; said = v.id; show(v); net.set('kidsay', v); }
  function show(v) {
    const c = B.char(); if (!c || !B.shown()) return; if (v.x) { ctx.bubble(c, v.x); hear('kid', v.x); } saidT = c.t;
    if (v.k === 'l') { laughing = 2.6; if (M() < 10) sfx('giggle', { at: at() }); else sfx('kidLaugh', { at: at(), rate: rate() }); }
    else if (v.k === 'b' && M() < 30) sfx('babble', { at: at(), rate: rate(), vol: M() < 5 ? .6 : .9 });
  }
  const parentOf = ch => ch && (ch.g === 'm' ? 'dad' : 'mom');
  const near = () => { const c = B.char(); let b = null, d = 1e9; for (const p of ctx.allChars()) { if (!p.root.visible) continue; const e = Math.hypot(p.pos.x - c.pos.x, p.pos.z - c.pos.z); if (e < d) { d = e; b = p; } } return { p: b, d }; };
  const petNear = k => { const p = B.pet && B.pet(k); if (!p) return false; const c = B.char(); return Math.hypot(p.x - c.pos.x, p.z - c.pos.z) < 2.2; };
  const txt = w => fem() ? w[2] : w[3];
  function say() {   // كلمة من اللي بيعرفهم، في مكانها
    const m = M(), W = B.words(), n = near(), nd = B.needs(), par = n.d < 3 ? parentOf(n.p) : null;
    const L = WORDS.filter(w => W[w[0]] && m - w[1] < Math.max(10, w[1] * .8)), ok = w => w[4] === 'any' ? 1 : w[4] === 'dad' || w[4] === 'mom' ? (par === w[4] ? 3 : 0) : w[4] === 'cat' || w[4] === 'dog' ? (petNear(w[4]) ? 4 : 0) : (nd[w[4]] ?? 100) < 55 ? 3 : 0;
    const O = L.flatMap(w => Array(ok(w)).fill(w)); if (O.length) speak(txt(pick(O)));
  }
  function newWord() {
    const m = M(), W = B.words(), w = WORDS.find(w => m >= w[1] && !W[w[0]]); if (!w) return false;
    // بيت قديم وهي كبيرة أصلًا: الكلام اللي فات سنه بيتحسب إنها عارفاه من غير ما تقوله واحدة واحدة
    if (WORDS.some(x => x[1] > w[1] && m >= x[1] + 2)) { const o = {}; for (const x of WORDS) if (m >= x[1] + 1 && !W[x[0]]) o[x[0]] = now(); net.update('baby/words', o); return true; }
    const n = near(); if (n.d > 4) return false;
    net.set('baby/words/' + w[0], now()); speak(txt(w)); if (w[1] >= 9) setTimeout(() => { ctx.toast(`🗣️ ${B.name()} ${fem() ? 'قالت' : 'قال'} كلمة جديدة: «${txt(w).replace(/[^\u0600-\u06ff ؟،]/g, '').trim()}»`, 4000); B.first(w[0], txt(w)); }, 400);
    return true;
  }
  /* ---- دخلتوا البيت: بيجري عليكم ---- */
  function arrived(uid) { if (greeted[uid] && now() - greeted[uid] < 150000) return; if (!wait.some(w => w.u === uid)) wait.push({ u: uid, d: 2.2, n: 0 }); }
  function greet(w) {
    const p = w.u === net.uid ? ctx.me() : ctx.charOf(w.u), c = B.char(), m = M(); if (!p || !p.root.visible || !p.model) return ++w.n > 12;
    greeted[w.u] = now(); if (B.held() || B.asleep() || !B.shown()) return true;
    const who = p.g === 'm' ? 'بابا' : 'ماما', W = B.words(), call = m >= 9 && (W[p.g === 'm' ? 'baba' : 'mama'] || m >= 11);
    if (m < 2.5) return true;
    speak(call ? (m > 30 ? pick([`${who} ${p.g === 'm' ? 'جه' : 'جت'}! 🥰`, `${who}! وحشتني${p.g === 'm' ? '' : 'ي'}`]) : who + '!!') : '', 'l');
    if (B.inBed() || B.crying()) return true;
    B.life().toPerson(p, { run: 1 }); return true;
  }
  let prev = null;
  function update(dt) {
    const c = B.char(); if (!c || !B.shown()) return; t += dt; laughing = Math.max(0, laughing - dt); const m = M(), L = low(), asleep = B.asleep(), cry = B.crying();
    // مين دخل
    const on = new Set(ctx.onlineUids().filter(u => u !== 'maid')); if (!prev) { prev = on; if (c.k) arrived(net.uid); } for (const u of on) if (!prev.has(u)) arrived(u); prev = on;
    // العياط والزنّ: كل موبايل بيسمعهم من مكانها، وبتهدى لما تتشال
    if (cry && !asleep) { if ((cryT -= dt) <= 0) { const h = B.held(); cryT = h ? 7 : 5.2; sfx(h ? 'fuss' : m < 5 ? pick(['cry', 'fuss']) : 'cry', { at: at(), rate: rate(), vol: h ? .45 : .9 }); if (host() && Math.random() < .5) speak(m > 20 ? SAY[L.k][fem() ? 0 : 1] : '😭', 'n'); } } else cryT = Math.min(cryT, 1);
    if (!host()) return;
    for (let i = wait.length - 1; i >= 0; i--) { const w = wait[i]; if ((w.d -= dt) <= 0) { w.d = 1; if (greet(w)) wait.splice(i, 1); } }
    if (asleep || cry) return;
    // قرّب يحتاج حاجة: يزنّ ويجيلكم ويرفع إيديه
    if (L.v < 38 && (fussT -= dt) <= 0) { fussT = 16 + Math.random() * 14; const n = near(); if (m < 24) { sfx('fuss', { at: at(), rate: rate(), vol: .7 }); } else speak(SAY[L.k][fem() ? 0 : 1], 'n'); if (!B.held() && !B.inBed() && n.p && n.d > .9 && n.d < 9) B.life().toPerson(n.p, { up: 1, f: 'sad' }); return; }
    if ((wordT -= dt) <= 0) { wordT = newWord() ? 70 : 20; talkT = Math.max(talkT, 14); return; }
    if ((talkT -= dt) <= 0) { talkT = (m < 18 ? 22 : 30) + Math.random() * 30; if (near().d < 5) say(); }
    // ضحكة لما حد يبقى قريب وبيلاعبها أو بيبصلها
    if ((laughT -= dt) <= 0) { const n = near(), fun = n.p && ['dance', 'clap', 'wave', 'hug', 'laugh', 'jump'].includes(n.p.mode); laughT = 4; if (n.d < (fun ? 4 : 1.4) && m > 2 && L.v > 45) { const face = Math.abs(Math.atan2(Math.sin(Math.atan2(c.pos.x - n.p.pos.x, c.pos.z - n.p.pos.z) - n.p.yaw), Math.cos(Math.atan2(c.pos.x - n.p.pos.x, c.pos.z - n.p.pos.z) - n.p.yaw))) < .9; if (fun || face || B.held()) { laughT = 24 + Math.random() * 34; speak('', 'l'); if (!B.held() && !B.inBed() && B.life().hand == null && !B.life().L.plan?.s.some(s => s.a === 'pull')) B.life().publish([{ a: 'do', m: pick(['clap', 'laugh']), d: 2.4, f: 'laugh' }]); } } }
  }
  // وشها دلوقتي
  function mood() { if (laughing > 0) return 'laugh'; const c = B.char(), n = c && near(); if (c && c.t - saidT < 1.2 && c.t > saidT) return 'talk'; return n && n.d < 1.5 ? 'smile' : null; }
  const why = () => { const L = low(); return L.v < 38 ? WHY[L.k][fem() ? 0 : 1] : null; };
  // واقفة قدام باب مقفول ومش طايلة الأكرة: بتنادي على أقرب حد
  function callDoor() {
    const m = M(), n = near(), m2 = n.p && n.p.g === 'm', who = m2 ? 'بابا' : 'ماما';
    speak(m < 11 ? '' : m < 20 ? pick([`${who}!`, `${who}.. باب!`]) : pick([`${who}! ${m2 ? 'افتحلي' : 'افتحيلي'} الباب`, `${who}، عايز${fem() ? 'ة' : ''} أدخل!`, `مش طايل${fem() ? 'ة' : ''} الباب 🥺`]), m < 20 ? 'b' : 'n');
  }
  return { update, callDoor, speak, say, mood, why, laugh: () => speak('', 'l'), arrived, wordCount: () => { const W = B.words(); return WORDS.filter(w => w[1] >= 9 && W[w[0]]).length; } };
}
