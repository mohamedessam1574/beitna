// 💬 الكلام مع الشخصيات بالـ AI (نسخة 238، طلب محمد: «تتكلمها شات وترد عليك اي رد… ترد وتتفاعل ب اي حاجه اقولهالها»)
// الملف ده صغير وجوه اللعبة: بيعرف الميزة شغالة ولا لأ، وبيوصّل كلام الشخصية للشاشة. الشاشة نفسها والـ AI في ai.js، وبينزل أول مرة حد يفتح الكلام بس
import { firebaseConfig, aiKey, aiLive } from './config.js?v=262';

import { voiceOut, voiceClip, voiceStop } from './audio.js?v=262';

// اللي الشخصية بتقوله فوق راسها بيتكتب في شاشة الكلام كمان (id = مين فاتحين معاه)
export const ear = { id: null, f: null };
export const hear = (id, x) => { if (ear.f && ear.id === id && x) ear.f(x); };

export function initAiTalk(ctx) {
  let mod = null, ui = null, upT = 0;
  // شرط جوجل: المجاني ممنوع يتقدّم لناس جوه أوروبا، فالميزة بتستخبى هناك
  let eu = false; try { eu = /^(Europe\/(?!Istanbul|Moscow|Kiev|Kyiv|Minsk|Belgrade|Sarajevo|Skopje|Tirane|Podgorica|Chisinau)|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Asia\/(Nicosia|Famagusta))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e) { }
  const fake = () => !!(ctx.params.has('local') && ctx.params.has('aifake'));
  const on = () => ((!!aiKey && (aiLive || ctx.params.has('aitest')) && !eu) || fake()) && !ctx.off();
  const load = () => mod || (mod = (window.__lazy ? window.__lazy('ai') : import('./ai.js?v=262')).then(m => { m.wire({ voiceOut, voiceClip, voiceStop }); return m; }).catch(e => { mod = null; throw e; }));
  // صوت الشخصية بيوصل للي معاك في نفس المكان: التسجيل نفسه في aivo، وبيتمسح بعد ثواني
  let net = null, mine = ''; const far = () => { if (!net || !ctx.mate || !ctx.mate()) return null; return v => { const id = mine = Math.random().toString(36).slice(2, 9), n = net; n.set('aivo', { ...v, id, u: n.uid, p: ctx.place(), t: n.now() }); setTimeout(() => { if (mine === id) n.set('aivo', null); }, 9000); }; };
  const hook = n => { net = n; let last = null; n.on('aivo', v => { if (!v || v.id === last || v.u === n.uid) return; last = v.id; if (Math.abs(n.now() - (v.t || 0)) > 8000 || v.p !== ctx.place() || !on() || ctx.store.get('aiVo', 1) === 0) return; load().then(m => m.hearFar(v)).catch(() => { }); }); };
  // مين ينفع يتكلم معاه من مكانه: كل ملف بيقول شخصياته الموجودة (نسخة 259، طلب محمد: «عاوز اكتبلها وانا ف مكاني»)
  const regs = new Map(), who = () => { if (!on()) return []; const L = []; for (const f of regs.values()) try { L.push(...f()); } catch (e) { console.warn('ai who', e); } return L; };
  const ICON = { maid: '🧕', momM: '👵', momF: '👵', dadM: '👴', dadF: '👴', friendM: '🧢', friendF: '💅', neighbor: '🧕', uncle: '👴' };
  const api = {
    hook, on, reg: (k, f) => regs.set(k, f), who,
    // صف في أول الشات: دوسة على اسم أي حد موجود تفتح الكلام معاه، واللاعب مبيتحركش
    row(el) { const L = who(); el.classList.toggle('hide', !L.length); el.innerHTML = L.length ? `<span>${ctx.myG() === 'f' ? 'كلّمي' : 'كلّم'}</span>` + L.map((a, i) => `<button type="button" data-w="${i}">${a.kind === 'kid' ? (a.who.kf ? '👧' : '👦') : ICON[a.kind] || '🙂'} ${ctx.esc(a.name)}</button>`).join('') : ''; el.onclick = e => { const b = e.target.closest('[data-w]'), a = b && L[+b.dataset.w]; if (a) { ctx.sfx('click'); api.talk(a); } }; }, get open() { return !!(ui && ui.on); }, id: () => ear.id,
    // زرار القايمة: «اكتبلها أي حاجة»
    label: g => `${ctx.myG() === 'f' ? 'اكتبي' : 'اكتب'}${g === 'f' ? 'لها' : 'له'} أي حاجة ✍️`,
    async talk(ad) {
      if (!on()) return; ctx.sheets(); ctx.turn && ctx.turn(ad.at ? ad.at() : ad.pos && ad.pos());
      try { const m = await load(); ui = ui || m.start({ ...ctx, config: firebaseConfig, key: aiKey, fake: fake(), ear, far }); ui.show(ad); }
      catch (e) { console.warn('ai', e); ctx.toast('مفتحش من ضعف النت، جرّب تاني', 3000); }
    },
    close: () => ui && ui.close(), update: () => { if (!ui || !ui.on) return; const n = performance.now(); if (n - upT > 600) { upT = n; ui.tick(); } },
  };
  // تجربة بس (?local&aitest=maid أو momM أو kid…): بيفتح الكلام مع أي شخصية على طول من غير بيت حقيقي، عشان نجرّب الردود
  const tk = !aiLive && ctx.params.has('local') && ctx.params.get('aitest');
  if (tk && /^[a-z]/i.test(tk)) setTimeout(() => load().then(m => api.talk(m.sample(tk.split(',')[0], { ...ctx, ear }))).catch(e => console.warn('ai', e)), 7000);
  return api;
}
