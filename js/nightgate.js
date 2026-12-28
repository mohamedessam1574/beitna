// 🌑 بوابة ليلة الرعب: الدعوة والموافقة، وتحميل الليلة وقت ما تتطلب بس، والرجوع للبيت زي ما كان.
// الليلة نفسها في night*.js، وبتتحمّل لوحدها عشان اللعبة العادية متتقلش بيها.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function initNight(ctx) {
  const { $, toast, sfx, modal } = ctx, net = () => ctx.net;
  let M = null, run = null, busy = false, mod = null, save = null, asked = 0, waitT = 0, seen = '', un = [];
  const uid = () => net().uid || 'me', g = (m, f) => ctx.myG() === 'f' ? f : m, close = () => $('modal').classList.add('hide');
  const load = () => mod || (mod = (window.__lazy ? window.__lazy('night') : import('./night.js?v=221')).catch(e => { mod = null; throw e; }));
  const mate = () => { const p = ctx.partner(); return p && p.data?.on ? p : null; };
  const chN = ['', 'الفصل الأول: ساعة وراجع', 'الفصل التاني: الجوابات', 'الفصل التالت: العشا'];
  const best = () => Math.max(1, Math.min(3, (save && save.ch) || 1));

  function menu() {
    const why = ctx.why(); if (why) { toast(why, 3200); sfx('fail'); return; }
    if (M && M.st === 'on' && fresh(M)) { return modal(`<div style="text-align:center"><h3 style="margin:4px 0">ليلة الرعب شغالة</h3><p style="color:var(--muted)">${esc(mate()?.data?.name || 'حبيبك')} جوه دلوقتي. تدخل${g('', 'ي')} معاه؟</p><button class="btn primary" id="ntJoin">${g('ادخل', 'ادخلي')}</button></div>`), ($('ntJoin').onclick = () => { close(); if (!M || M.st !== 'on') return toast('الليلة خلصت'); net().set(`night/m/pl/${uid()}`, 1); enter(M); }), 0; }
    const p = mate(), c = best(), ends = (save && save.ends) || {}, n = Object.keys(ends).length;
    modal(`<div class="ntm"><h3 style="margin:2px 0 6px">🌑 ليلة الرعب: الست نعمة</h3>
      <p>دي لعبة <b>مرعبة جدًا</b>: ضلمة، وأصوات، وحد بيجري وراكم، وخضّات. مش مناسبة للأطفال ولا للي قلبه تعبان.</p>
      <p style="color:var(--muted);font-size:14px">أحسن حاجة بسماعات 🎧 وفي أوضة ضلمة. زرار «اخرج» موجود طول الوقت وبيرجّع البيت زي ما كان في ثانية. ${ctx.baby() ? `${esc(ctx.baby().name)} عند تيتا الليلة دي و${ctx.baby().g === 'f' ? 'مالهاش' : 'مالوش'} دعوة بحاجة.` : ''}</p>
      ${c > 1 ? `<div class="ntc">${[1, 2, 3].filter(i => i <= c).map(i => `<button class="btn${i === c ? ' on' : ''}" data-c="${i}">${chN[i]}</button>`).join('')}</div>` : ''}
      ${n ? `<p style="font-size:14px">النهايات اللي شفتوها: ${n} من 3</p>` : ''}
      ${p ? `<button class="btn primary" id="ntGo">العبوها إنتو الاتنين 👥</button><button class="btn" id="ntSolo">${g('العبها لوحدك', 'العبيها لوحدك')}</button>` : `<button class="btn primary" id="ntSolo">${g('ادخل لوحدك', 'ادخلي لوحدك')}</button><p style="color:var(--muted);font-size:14px">أحلى وإنتو الاتنين. لو حبيبك فتح اللعبة ابعتله دعوة من هنا.</p>`}</div>`);
    let ch = c; const box = $('modalBody'); box.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { ch = +b.dataset.c; sfx('click'); box.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); }; });
    load().catch(() => { });
    $('ntSolo') && ($('ntSolo').onclick = () => { close(); begin(ch, false); });
    $('ntGo') && ($('ntGo').onclick = () => { const q = mate(); if (!q) return toast('حبيبك قفل اللعبة دلوقتي'); close(); asked = net().now(); net().set('night/m', { st: 'ask', by: uid(), name: ctx.myName(), g: ctx.myG(), t: asked, ch }); wait(q); });
  }
  function wait(q) { modal(`<div style="text-align:center"><h3 style="margin:4px 0">مستني ${esc(q.data.name || 'حبيبك')}…</h3><p style="color:var(--muted)">بعتنا دعوة على ${q.data.g === 'f' ? 'موبايلها' : 'موبايله'}</p><button class="btn" id="ntCan">الغي</button></div>`); $('modalClose').classList.add('hide'); $('ntCan').onclick = () => { close(); drop(); }; clearTimeout(waitT); waitT = setTimeout(() => { if (M && M.st === 'ask' && M.by === uid()) { drop(); close(); toast('مردّش على الدعوة'); } }, 60000); }
  const drop = () => { if (M && M.st === 'ask') net().set('night/m', null); };
  function begin(ch, two) { const id = Math.random().toString(36).slice(2, 9), pl = { [uid()]: 1 }; if (two) pl[two] = 1; net().set('night', { m: { st: 'on', id, ch, t: net().now(), by: uid(), pl, two: two ? 1 : 0 } }); }
  const fresh = m => net().now() - (m.hb || m.t || 0) < 40000;

  function onM(v) {
    const was = M; M = v;
    if (run && (!v || v.st !== 'on' || v.id !== run.id)) { const w = v && v.st === 'end' ? v : null; leave(w && w.by !== uid() ? w : null); return; }
    if (!v || !ctx.inGame()) return;
    if (v.st === 'ask') {
      if (v.by === uid()) return; const k = 'a' + v.t; if (seen === k || net().now() - v.t > 60000) return; seen = k;
      const no = () => { close(); net().set('night/m', { st: 'no', by: uid(), name: ctx.myName(), t: net().now(), why: null }); }, why = ctx.why();
      if (why) { net().set('night/m', { st: 'no', by: uid(), name: ctx.myName(), t: net().now(), why }); toast('ليلة الرعب: ' + why, 3500); return; }
      sfx('msgIn'); load().catch(() => { });
      modal(`<div style="text-align:center"><h3 style="margin:4px 0">🌑 ${esc(v.name)} ${v.g === 'f' ? 'عايزاك' : 'عايزك'} في ليلة الرعب</h3><p>قصة الست اللي كانت ساكنة هنا قبلكم. لعبة <b>مرعبة جدًا</b>، والأحسن بسماعات 🎧 وتقدر${g('', 'ي')} ${g('تخرج', 'تخرجي')} في أي لحظة.</p><button class="btn primary" id="ntYes">${g('أنا داخل', 'أنا داخلة')}</button><button class="btn" id="ntNo">مش دلوقتي</button></div>`);
      $('modalClose').classList.add('hide'); $('ntYes').onclick = () => { close(); if (!M || M.st !== 'ask' || M.t !== v.t) return toast('الدعوة اتلغت'); const w2 = ctx.why(); if (w2) { toast(w2); no(); return; } begin(v.ch || 1, v.by); }; $('ntNo').onclick = no;
    } else if (v.st === 'no' && was && was.st === 'ask' && was.by === uid()) { clearTimeout(waitT); close(); toast(v.why ? `${v.name}: ${v.why}` : `${v.name} مش دلوقتي`, 3500); }
    else if (v.st === 'on' && !run && v.pl && v.pl[uid()] && seen !== 'x' + v.id) {
      clearTimeout(waitT); if (net().now() - v.t < 45000) { close(); enter(v); }
      else if (fresh(v)) { seen = 'x' + v.id; back(v); }
    }
  }
  // قفلت اللعبة في نص الليلة ورجعت: تكمّل من مكانك
  function back(v) { modal(`<div style="text-align:center"><h3 style="margin:4px 0">🌑 الليلة لسه شغالة</h3><p>ترجع${g('', 'ي')} تكمّل${g('', 'ي')}؟</p><button class="btn primary" id="ntBk">${g('ارجع', 'ارجعي')}</button><button class="btn" id="ntNb">لأ</button></div>`); $('modalClose').classList.add('hide'); $('ntBk').onclick = () => { close(); if (M && M.st === 'on' && M.id === v.id) enter(M); else toast('الليلة خلصت'); }; $('ntNb').onclick = () => close(); }

  async function enter(m) {
    if (run || busy) return; busy = true; const why = ctx.why(); if (why) { toast(why, 3500); busy = false; net().set(`night/m/pl/${uid()}`, null); return; }
    const R = run = { id: m.id, api: null, end: null };
    try {
      await ctx.cover(true, 'الدنيا بتضلم…'); const L = await load(); if (run !== R) { ctx.cover(false); return; }
      if (!M || M.st !== 'on' || M.id !== m.id) throw new Error('gone');
      const api = await L.start(ctx, { m, save, over: r => finish(r) }); if (run !== R) { api.stop(); ctx.home(); ctx.cover(false); return; }
      R.api = api; await ctx.settle(); if (run !== R) return; await ctx.cover(false); if (run === R) api.go();
    } catch (e) { console.warn('night', e); if (run === R) run = null; try { R.api && R.api.stop(); } catch { } ctx.home(); ctx.cover(false); if (String(e.message) !== 'gone') toast('الليلة مفتحتش من ضعف النت، جرّب تاني', 3500); if (M && M.st === 'on' && M.id === m.id && !m.two) net().set('night', null); }
    finally { busy = false; }
  }
  // خلصت أو حد خرج: عند الاتنين البيت بيرجع زي ما كان
  function finish(r) { const m = M; if (m && m.st === 'on' && run && m.id === run.id) net().set('night', { m: { st: 'end', by: uid(), name: ctx.myName(), g: ctx.myG(), t: net().now(), why: r || 'exit' } }); else leave(null); }
  async function leave(w) {
    const r = run; if (!r) return; if (!r.api) { run = null; return; }   // لسه بتتحمّل: enter() هتلاقيها اتلغت وترجّع كل حاجة
    run = null; await ctx.cover(true, ''); try { r.api.stop(); } catch (e) { console.warn('night stop', e); } ctx.home(); await ctx.cover(false);
    if (w && w.why === 'exit') toast(`${w.name || 'حبيبك'} ${w.g === 'f' ? 'خرجت' : 'خرج'} من ليلة الرعب، والبيت رجع زي ما كان`, 3500);
  }
  return {
    menu, get on() { return !!run; }, get api() { return run && run.api; }, _m: () => M, _save: () => save,
    listen() { un.forEach(f => f && f()); un = [net().on('night/m', onM), net().on('nightSave', v => { save = v; })]; },
  };
}
