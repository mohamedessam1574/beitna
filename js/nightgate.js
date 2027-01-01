// 🌑 بوابة ليلة الرعب: الدعوة والموافقة، وتحميل الليلة وقت ما تتطلب بس، والرجوع للبيت زي ما كان.
// الليلة نفسها في night*.js، وبتتحمّل لوحدها عشان اللعبة العادية متتقلش بيها.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function initNight(ctx) {
  const { $, toast, sfx, modal } = ctx, net = () => ctx.net;
  let M = null, run = null, busy = false, mod = null, save = null, opt = {}, asked = 0, waitT = 0, seen = '', un = [];
  const uid = () => net().uid || 'me', g = (m, f) => ctx.myG() === 'f' ? f : m, close = () => $('modal').classList.add('hide');
  const load = () => mod || (mod = (window.__lazy ? window.__lazy('night') : import('./night.js?v=261')).catch(e => { mod = null; throw e; }));
  const mate = () => { const p = ctx.partner(); return p && p.data?.on ? p : null; };
  const chN = ['', 'الفصل الأول: ساعة وراجع', 'الفصل التاني: الجوابات', 'الفصل التالت: العشا'];
  const best = () => Math.max(1, Math.min(3, (save && save.ch) || 1));

  /* ---------- نعمة تسمعك: المايك بدوستك إنت، والليلة دي بس ---------- */
  const canMic = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); let mic = !!ctx.store.get('ntMic', 0), micGo = 0;
  const micRow = () => canMic() ? `<button type="button" class="ntsw${mic ? ' on' : ''}" id="ntMic"><span>نعمة تسمعك بجد<small>لو ${g('اتكلمت أو شهقت', 'اتكلمتي أو شهقتي')} هتعرف مكانك. الموبايل بيقيس علو الصوت بس: مبيتسجلش ومبيخرجش من عندك.</small></span><i></i></button>` : '';
  const micWire = () => { const b = $('ntMic'); if (b) b.onclick = async () => { sfx('click'); if (mic) { mic = false; } else { try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach(t => t.stop()); mic = true; } catch (e) { toast(e && e.name === 'NotAllowedError' ? 'المايك مقفول للعبة. افتحه من إعدادات المتصفح لو حابب' : 'مش لاقي مايك على الموبايل ده', 3200); } } ctx.store.set('ntMic', mic ? 1 : 0); b.classList.toggle('on', mic); }; };
  /* ---------- تيجي من غير ميعاد: بموافقة الاتنين مرة واحدة، وأي حد يقفلها في أي وقت ---------- */
  const mateU = () => { const p = ctx.partner(); return p ? p.uid : Object.keys(opt).find(k => k !== uid() && opt[k] === 1) || null; }, both = () => { const u = mateU(); return !!(opt[uid()] && u && opt[u]); };
  const surTxt = () => !opt[uid()] ? (mateU() && opt[mateU()] ? `${esc(ctx.partner()?.data?.name || 'حبيبك')} ${ctx.partner()?.data?.g === 'f' ? 'موافقة ومستنياك' : 'موافق ومستنيك'}` : 'مقفولة') : both() ? 'شغالة. محدش هيقولكم إمتى' : 'مستنية موافقة التاني';
  const surRow = () => `<button type="button" class="ntsw${opt[uid()] ? ' on' : ''}" id="ntSur"><span>تيجي من غير ميعاد<small>لو وافقتوا إنتو الاتنين، ممكن تبدأ لوحدها في أي ليلة عادية وإنتو في البيت سوا. واقفلها من هنا أو من الإعدادات وقت ما تحب.</small><em id="ntSurT">${surTxt()}</em></span><i></i></button>`;
  const surPaint = () => { const b = $('ntSur'); if (b) { b.classList.toggle('on', !!opt[uid()]); $('ntSurT').innerHTML = surTxt(); } const s = $('btnNight'); if (s) { s.classList.toggle('on', !!opt[uid()]); s.querySelector('small').innerHTML = surTxt(); } };
  const surSet = () => { sfx('click'); if (opt[uid()]) net().set('nightOpt/' + uid(), null); else { net().set('nightOpt/' + uid(), 1); if (mateU() && opt[mateU()]) net().set('nightOpt/next', nextT(1, 4)); } };
  const surWire = () => { const b = $('ntSur'); if (b) b.onclick = surSet; };
  const nextT = (a, b) => net().now() + (a + Math.random() * (b - a)) * 864e5;
  function options() { modal(`<div class="ntm"><h3 style="margin:2px 0 6px">🌑 ليلة الرعب</h3>${surRow()}</div>`); surWire(); }
  // صاحب الدور بيشوف الوقت جه ولا لسه: بالليل، والاتنين في البيت سوا من شوية وفاضيين، ومحدش فيهم قافلها
  let tog = 0, last = 0; setInterval(() => {
    const n = Date.now(), d = Math.min(20, (n - last) / 1000); last = n; if (!ctx.inGame() || run || busy || (M && M.st === 'on') || !both() || document.hidden) { tog = 0; return; } const p = mate(); if (!p || (p.data.place || 'home') !== 'home' || ctx.why()) { if (!p) tog = 0; return; }
    tog += d; const h = ctx.hour(); if (uid() > p.uid || tog < (ctx.test ? 5 : 420) || !(h >= 20 || h < 3)) return; if (!opt.next) { net().set('nightOpt/next', nextT(1, 4)); return; } if (net().now() < opt.next || !$('modal').classList.contains('hide')) return;
    tog = 0; net().set('nightOpt/next', nextT(.02, .06)); net().set('night/m', { st: 'sur', by: uid(), t: net().now() });
  }, 5000);
  // النور بيرعش في البيت العادي، ويقطع، وبعدها هي الليلة
  async function prelude() {
    const w = ms => new Promise(r => setTimeout(r, ms)); load().catch(() => { }); close(); ctx.dark(true); sfx('power', { vol: .5 }); await w(900); ctx.dark(false); await w(2300); ctx.dark(true); await w(1200); ctx.dark(false); await w(1700); sfx('thunder', { vol: .9 }); sfx('power'); ctx.dark(true); await w(5200);
  }
  /* ---------- تاني يوم: أثر في البيت، والدفتر اللي بيتكتب لوحده ---------- */
  let tr = null, trB = 0; const trOff = () => { if (tr) { tr.stop(); tr = null; } };
  const dayT = t => { const d = new Date(t); d.setHours(5, 0, 0, 0); if (d.getTime() <= t) d.setDate(d.getDate() + 1); return d.getTime(); };   // أول صبح بعد الليلة
  const trSet = () => { const t = net().now(), n = (save && save.n) || 1; net().set('nightSave/tr', { k: ['feet', 'plate', 'tally', 'hand'][(n + 3) % 4], t, n, a: dayT(t) }); };
  setInterval(async () => {
    const v = save && save.tr, n = net() && net().now && net().now(), on = v && v.a && n > v.a && n < v.a + 864e5 && ctx.inGame() && !run && !busy; if (!on || (tr && tr.t.t !== v.t)) { trOff(); if (!on) return; }
    if (tr || trB) return; trB = 1; try { const L = await load(); if (!run && !busy && save && save.tr && save.tr.t === v.t) tr = L.trace(ctx, { ...v, s: v.t % 1e9 | 0 }); } catch { } trB = 0;
  }, 2500);
  function tapTrace() { if (!tr) return; sfx('cloth', { vol: .5 }); modal(`<div style="text-align:center"><p style="font-size:19px;line-height:1.9;margin:14px 6px">${tr.text}</p><button class="btn" id="ntWipe">${tr.t.k === 'plate' ? g('شيلهم', 'شيليهم') : g('امسحه', 'امسحيه')}</button></div>`); $('ntWipe').onclick = () => { close(); sfx('cloth'); net().set('nightSave/tr', null); }; }
  async function book() { sfx('click'); const L = await load().catch(() => null); if (!L) return toast('الدفتر مفتحش من ضعف النت', 2500); const n = Math.min(L.SEC.length, (save && save.sec) || 0); modal(`<div class="ntm"><h3 style="margin:2px 0 6px">الدفتر</h3><div class="ntbk">${L.SEC.slice(0, n).map((x, i) => `<p><small>${i + 1}</small>${x}</p>`).join('')}${n < L.SEC.length ? '<p class="e">الصفحة اللي بعدها لسه فاضية</p>' : ''}</div></div>`); }
  function menu() {
    const why = ctx.why(); if (why) { toast(why, 3200); sfx('fail'); return; }
    if (M && M.st === 'on' && fresh(M)) { return modal(`<div style="text-align:center"><h3 style="margin:4px 0">ليلة الرعب شغالة</h3><p style="color:var(--muted)">${esc(mate()?.data?.name || 'حبيبك')} جوه دلوقتي. تدخل${g('', 'ي')} معاه؟</p><button class="btn primary" id="ntJoin">${g('ادخل', 'ادخلي')}</button></div>`), ($('ntJoin').onclick = () => { close(); if (!M || M.st !== 'on') return toast('الليلة خلصت'); net().set(`night/m/pl/${uid()}`, 1); enter(M); }), 0; }
    const p = mate(), c = best(), ends = (save && save.ends) || {}, n = Object.keys(ends).length;
    modal(`<div class="ntm"><h3 style="margin:2px 0 6px">🌑 ليلة الرعب: الست نعمة</h3>
      <p>دي لعبة <b>مرعبة جدًا</b>: ضلمة، وأصوات، وحد بيجري وراكم، وخضّات. مش مناسبة للأطفال ولا للي قلبه تعبان.</p>
      <p style="color:var(--muted);font-size:14px">أحسن حاجة بسماعات 🎧 وفي أوضة ضلمة. زرار «اخرج» موجود طول الوقت وبيرجّع البيت زي ما كان في ثانية. ${ctx.baby() ? `${esc(ctx.baby().name)} عند تيتا الليلة دي و${ctx.baby().g === 'f' ? 'مالهاش' : 'مالوش'} دعوة بحاجة.` : ''}</p>
      ${c > 1 ? `<div class="ntc">${[1, 2, 3].filter(i => i <= c).map(i => `<button class="btn${i === c ? ' on' : ''}" data-c="${i}">${chN[i]}</button>`).join('')}</div>` : ''}
      ${micRow()}${p || opt[uid()] ? surRow() : ''}
      ${n ? `<p style="font-size:14px">النهايات اللي شفتوها: ${n} من 4</p>` : ''}${save && save.sec ? '<button class="btn" id="ntBook">افتح الدفتر 📓</button>' : ''}
      ${p ? `<button class="btn primary" id="ntGo">العبوها إنتو الاتنين 👥</button><button class="btn" id="ntSolo">${g('العبها لوحدك', 'العبيها لوحدك')}</button>` : `<button class="btn primary" id="ntSolo">${g('ادخل لوحدك', 'ادخلي لوحدك')}</button><p style="color:var(--muted);font-size:14px">أحلى وإنتو الاتنين. لو حبيبك فتح اللعبة ابعتله دعوة من هنا.</p>`}</div>`);
    let ch = c; const box = $('modalBody'); box.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { ch = +b.dataset.c; sfx('click'); box.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); }; });
    load().catch(() => { }); micWire(); surWire(); $('ntBook') && ($('ntBook').onclick = book);
    $('ntSolo') && ($('ntSolo').onclick = () => { close(); micGo = mic; begin(ch, false); });
    $('ntGo') && ($('ntGo').onclick = () => { const q = mate(); if (!q) return toast('حبيبك قفل اللعبة دلوقتي'); close(); micGo = mic; asked = net().now(); net().set('night/m', { st: 'ask', by: uid(), name: ctx.myName(), g: ctx.myG(), t: asked, ch }); wait(q); });
  }
  function wait(q) { modal(`<div style="text-align:center"><h3 style="margin:4px 0">مستني ${esc(q.data.name || 'حبيبك')}…</h3><p style="color:var(--muted)">بعتنا دعوة على ${q.data.g === 'f' ? 'موبايلها' : 'موبايله'}</p><button class="btn" id="ntCan">الغي</button></div>`); $('modalClose').classList.add('hide'); $('ntCan').onclick = () => { close(); drop(); }; clearTimeout(waitT); waitT = setTimeout(() => { if (M && M.st === 'ask' && M.by === uid()) { drop(); close(); toast('مردّش على الدعوة'); } }, 60000); }
  const drop = () => { if (M && M.st === 'ask') net().set('night/m', null); };
  function begin(ch, two, sur) { if (sur) net().set('nightOpt/next', nextT(4, 11)); const id = Math.random().toString(36).slice(2, 9), pl = { [uid()]: 1 }; if (two) pl[two] = 1; const n = (save && save.n) || 0; net().set('nightSave/n', n + 1); net().set('night', { m: { st: 'on', id, ch, n, t: net().now(), by: uid(), pl, two: two ? 1 : 0, ...(sur ? { sur: 1 } : {}) } }); }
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
      modal(`<div style="text-align:center"><h3 style="margin:4px 0">🌑 ${esc(v.name)} ${v.g === 'f' ? 'عايزاك' : 'عايزك'} في ليلة الرعب</h3><p>قصة الست اللي كانت ساكنة هنا قبلكم. لعبة <b>مرعبة جدًا</b>، والأحسن بسماعات 🎧 وتقدر${g('', 'ي')} ${g('تخرج', 'تخرجي')} في أي لحظة.</p>${micRow()}<button class="btn primary" id="ntYes">${g('أنا داخل', 'أنا داخلة')}</button><button class="btn" id="ntNo">مش دلوقتي</button></div>`);
      $('modalClose').classList.add('hide'); micWire(); $('ntYes').onclick = () => { close(); micGo = mic; if (!M || M.st !== 'ask' || M.t !== v.t) return toast('الدعوة اتلغت'); const w2 = ctx.why(); if (w2) { toast(w2); no(); return; } begin(v.ch || 1, v.by); }; $('ntNo').onclick = no;
    } else if (v.st === 'sur') { if (v.by === uid() || net().now() - v.t > 20000) return; if (!both() || ctx.why() || document.hidden) { net().set('night/m', null); return; } begin(1, v.by, 1);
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
      if (m.sur) await prelude(); if (run !== R) { ctx.dark(false); return; } await ctx.cover(true, m.sur ? '' : 'الدنيا بتضلم…', m.sur); ctx.dark(false); const L = await load(); if (run !== R) { ctx.cover(false); return; }
      if (!M || M.st !== 'on' || M.id !== m.id) throw new Error('gone');
      const api = await L.start(ctx, { m: { ...m, mic: micGo }, save, over: r => finish(r) }); if (run !== R) { api.stop(); ctx.home(); ctx.cover(false); return; }
      R.api = api; await ctx.settle(); if (run !== R) return; await ctx.cover(false); if (run === R) api.go();
    } catch (e) { console.warn('night', e); if (run === R) run = null; try { R.api && R.api.stop(); } catch { } ctx.home(); ctx.cover(false); if (String(e.message) !== 'gone') toast('الليلة مفتحتش من ضعف النت، جرّب تاني', 3500); if (M && M.st === 'on' && M.id === m.id && !m.two) net().set('night', null); }
    finally { busy = false; }
  }
  // خلصت أو حد خرج: عند الاتنين البيت بيرجع زي ما كان
  function finish(r) { const m = M; if (m && m.st === 'on' && run && m.id === run.id && (r === 'done' || net().now() - m.t > 240000)) trSet(); if (m && m.st === 'on' && run && m.id === run.id) net().set('night', { m: { st: 'end', by: uid(), name: ctx.myName(), g: ctx.myG(), t: net().now(), why: r || 'exit' } }); else leave(null); }
  async function leave(w) {
    const r = run; if (!r) return; if (!r.api) { run = null; return; }   // لسه بتتحمّل: enter() هتلاقيها اتلغت وترجّع كل حاجة
    run = null; micGo = 0; await ctx.cover(true, ''); try { r.api.stop(); } catch (e) { console.warn('night stop', e); } ctx.home(); await ctx.cover(false);
    if (w && w.why === 'exit') toast(`${w.name || 'حبيبك'} ${w.g === 'f' ? 'خرجت' : 'خرج'} من ليلة الرعب، والبيت رجع زي ما كان`, 3500);
  }
  return {
    menu, options, tapTrace, _tr: () => tr, _opt: () => opt, get on() { return !!run; }, get api() { return run && run.api; }, _m: () => M, _save: () => save,
    listen() { un.forEach(f => f && f()); un = [net().on('night/m', onM), net().on('nightSave', v => { save = v; }), net().on('nightOpt', v => { opt = v || {}; surPaint(); })]; const s = $('btnNight'); if (s) { s.classList.remove('hide'); s.onclick = () => { if (opt[uid()]) surSet(); else { sfx('click'); options(); } }; } },
  };
}
