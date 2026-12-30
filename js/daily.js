// 🏡 الحياة اليومية (نسخة 156): الملف ده بيربط أنظمة الحياة (الطاقة والمرض، وبعدهم المصاريف والبيت والمشاعر) بباقي اللعبة،
// عشان main.js يفضل خفيف. كل نظام في ملفه، وكلهم بيستخدموا شريط واحد رفيع فوق (notes.js).
import { initNotes } from './notes.js?v=251';
import { initBills } from './bills.js?v=251';
import { initLetters } from './letters.js?v=251';
import { initPower } from './power.js?v=251';
import { initHouse } from './house.js?v=251';
import { initMood } from './mood.js?v=251';
import { K } from './kind.js?v=251';
// بيت الصحاب مفيهوش زعل ومصالحة زي الحبايب (نسخة 178)
const NOMOOD = { act() { }, update() { }, cold: () => false, face: () => ({}), chore() { }, good() { } };
import { initHealth } from './health.js?v=251';

export function initDaily(ctx) {
  const X = { ...ctx };
  X.uidOf = c => { if (c === ctx.me()) return ctx.net.uid || 'me'; for (const [u, o] of ctx.others()) if (o.char === c) return u; return null; };
  X.charOf = u => u === (ctx.net.uid || 'me') ? ctx.me() : ctx.others().get(u)?.char || null;
  // التاني قاعد فعلًا وبيتحرّك (مش سايب الموبايل)
  let mv = {}; X.mateActive = () => { const p = ctx.partnerHere(); if (!p) return false; const q = p.char.pos, t = performance.now(); if (!mv.p || mv.u !== p.uid || Math.hypot(q.x - mv.p[0], q.z - mv.p[1]) > .4 || mv.m !== p.char.mode) mv = { u: p.uid, p: [q.x, q.z], m: p.char.mode, t }; return t - mv.t < 180e3 && !['sleep', 'nap'].includes(p.char.mode); };
  X.camDist = c => { const p = ctx.camera.position, dx = p.x - c.pos.x, dy = p.y - 1.4, dz = p.z - c.pos.z; return dx * dx + dy * dy + dz * dz; };
  X.notes = initNotes(X);
  const health = initHealth(X), house = initHouse(X); X.leak = () => house.leak(); const bills = initBills(X), mood = (X.tidy = () => house.tidy(), X.illOf = u => health.illOf(u), X.tiredOf = u => health.tired(u), X.cutOff = () => bills.cut(), K.fr ? NOMOOD : initMood(X)), power = initPower(X), letters = initLetters(X), L = [mood, health, power, letters, bills, house];
  X.moodFace = (c, u) => mood.face(c, u); X.did2 = () => mood.chore();
  const safe = (n, f) => { try { return f(); } catch (e) { const k = 'w' + n; if ((safe[k] = (safe[k] || 0) + 1) < 4) console.warn('daily ' + n, e); } };
  return {
    menu: item => L.flatMap(m => m.menu ? m.menu(item) || [] : []),
    act: (a, item) => a.dl === 'h' ? health.act(a, item) : a.dl === 'p' ? power.act(a, item) : a.dl === 'b' ? bills.act(a, item) : a.dl === 'l' ? letters.act(a, item) : a.dl === 'c' ? house.act(a, item) : a.dl === 'm' ? mood.act(a, item) : undefined,
    mateActions: p => L.flatMap(m => m.mateActions ? safe('mate', () => m.mateActions(p)) || [] : []),
    onEvent: ev => L.some(m => m.onEvent && m.onEvent(ev)),
    update: (dt, t) => L.forEach((m, i) => safe('u' + i, () => m.update(dt, t))),
    walkers: () => L.flatMap(m => m.walkers ? m.walkers() : []),
    ownProp: t => L.some(m => m.ownProp && m.ownProp(t)),
    ate: (d, o) => L.forEach(m => m.ate && m.ate(d, o)), drank: (k, by) => L.forEach(m => m.drank && m.drank(k, by)), washed: w => health.washed(w), covered: by => health.covered(by),
    block: (it, a) => a.dl || (a.lf && a.lf !== 'fight') ? false : L.some(m => m.block && m.block(it, a)),
    did: k => house.did(k), sinkShow: on => house.sinkShow(on), sinkCount: () => house.state().p || 0, fridgeOff: () => house.fridgeOff(), tidy: () => house.tidy(), cold: () => mood.cold(),
    health, bills, house, mood, power, letters, notes: X.notes,
  };
}
