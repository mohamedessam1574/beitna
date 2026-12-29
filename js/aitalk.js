// 💬 الكلام مع الشخصيات بالـ AI (نسخة 237، طلب محمد: «تتكلمها شات وترد عليك اي رد… ترد وتتفاعل ب اي حاجه اقولهالها»)
// الملف ده صغير وجوه اللعبة: بيعرف الميزة شغالة ولا لأ، وبيوصّل كلام الشخصية للشاشة. الشاشة نفسها والـ AI في ai.js، وبينزل أول مرة حد يفتح الكلام بس
import { firebaseConfig, aiKey, aiLive } from './config.js?v=236';

// اللي الشخصية بتقوله فوق راسها بيتكتب في شاشة الكلام كمان (id = مين فاتحين معاه)
export const ear = { id: null, f: null };
export const hear = (id, x) => { if (ear.f && ear.id === id && x) ear.f(x); };

export function initAiTalk(ctx) {
  let mod = null, ui = null, upT = 0;
  const fake = () => !!(ctx.params.has('local') && ctx.params.has('aifake'));
  const on = () => ((!!aiKey && (aiLive || ctx.params.has('aitest'))) || fake()) && !ctx.off();
  const load = () => mod || (mod = (window.__lazy ? window.__lazy('ai') : import('./ai.js?v=236')).catch(e => { mod = null; throw e; }));
  return {
    on, get open() { return !!(ui && ui.on); }, id: () => ear.id,
    // زرار القايمة: «اكتبلها أي حاجة»
    label: g => `${ctx.myG() === 'f' ? 'اكتبي' : 'اكتب'}${g === 'f' ? 'لها' : 'له'} أي حاجة ✍️`,
    async talk(ad) {
      if (!on()) return; ctx.sheets();
      try { const m = await load(); ui = ui || m.start({ ...ctx, config: firebaseConfig, key: aiKey, fake: fake(), ear }); ui.show(ad); }
      catch (e) { console.warn('ai', e); ctx.toast('مفتحش من ضعف النت، جرّب تاني', 3000); }
    },
    close: () => ui && ui.close(), update: () => { if (!ui || !ui.on) return; const n = performance.now(); if (n - upT > 600) { upT = n; ui.tick(); } },
  };
}
