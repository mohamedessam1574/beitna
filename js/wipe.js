// 🗑️ مسح البيت نهائي (طلب محمد: «اقدر امسح البيت نهائي بس دا لو انا لوحدي اللي فيه لو مع حد تاني لازم التاني يوافق برضو»)
//   houses/{كود}/del = { u الشخصية اللي طلبت, by جهازها, n اسمها, t, d/{جهاز}: شخصيته, ok/{شخصية}: true, go: true }
//   الترتيب: طلب، بعدها كل واحد بيوافق من عنده (ok)، وآخر واحد يوافق موبايله بيكتب go ويشيل اللاعبين في خطوة واحدة، وبعدها البيت كله بيتمسح.
//   المنع الحقيقي في database.rules.json: go مبيتكتبش وفيه لاعب لسه موافقش، والبيت مبيتمسحش من غير go. ومع القواعد القديمة الشاشات دي بس اللي بتمنع
//   delno = آخر رفض، عشان اللي طلب يعرف حتى لو كان قافل اللعبة
// الشخص = الشخصية (players/{u})، مش الموبايل. فلو غيّرت موبايلك وكمّلت بنفس شخصيتك مفيش حد بيستناك. ولو ليك شخصية قديمة بنفس الاسم
// مفتحتش من 3 أيام، بنسألك «ده إنت؟» وبتوافق عنها (who/{u} = أول اسم اتسجل، فمحدش يغيّر اسمه ويوافق عن حد تاني)
import { SVG } from './gate.js?v=261';
const OLD = 3 * 864e5;
const CSS = `.wp{text-align:center}.wp .big{font-size:46px;line-height:1.2}.wp h3{margin:4px 0 6px;font-size:20px;line-height:1.5}.wp p{margin:8px 0;font-size:15.5px;line-height:1.75;color:var(--muted)}.wp p b{color:var(--ink)}
.wp .lost{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:12px 0}.wp .lost span{padding:5px 12px;border-radius:999px;background:#f5ede4;font-size:14px;font-weight:700;color:var(--ink)}
.wp .btn.bad{background:#fde6e3;color:#a92c20}.wp .btn.sure{background:#b3261e;color:#fff}.wp .btn:disabled{opacity:.6}.wp .later{display:block;width:100%;min-height:46px;margin-top:6px;border:0;background:none;color:var(--muted);font:700 15px Cairo,sans-serif}
.wp ul{list-style:none;margin:12px 0;padding:0;display:grid;gap:7px}.wp li{display:flex;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:14px;background:#f5ede4;font-weight:700;font-size:15px}.wp li em{font-style:normal;color:var(--muted)}.wp li.ok em{color:#23774a}
#btnWipe{color:#a92c20}#btnWipe.ask{background:#fde6e3}
@media (min-aspect-ratio:13/10) and (max-height:520px){.wp .big{display:none}.wp h3{font-size:18px}.wp p{margin:5px 0;font-size:14.5px;line-height:1.6}.wp .lost{margin:7px 0}.wp .btns{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}.wp .btns .later{grid-column:1/3}.wp ul{grid-template-columns:1fr 1fr;margin:8px 0}}`;
const nap = ms => new Promise(r => setTimeout(r, ms)), denied = e => /denied/i.test(String(e && (e.code || e.message)));
const within = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);

export function initWipe({ $, store, esc, modal, toast, sfx, profile, quiet, reload, forget, open }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const btn = $('btnWipe'), small = btn.querySelector('small'); let home = null, wait = 0;   // home = البيت اللي إحنا جواه
  // كل بيت له متابعة لوحده. far = بيت من القايمة وإحنا مش جواه (من كارت البيت): نفس الخطوات والموافقة، بس من غير فتح الصفحة من جديد
  function flow(net, code, far) {
  let del = null, seen = false, all = {}, card = '', later = '', mineOff = false, ended = false, busy = false, un = null;
  const f = d => !!d && d.g === 'f', me = () => net.uid, dev = () => net.aid || net.uid;
  const say = (d, m, w) => f(d) ? w : m, iam = (m, w) => profile().g === 'f' ? w : m;
  const key = d => d.g + '|' + d.name, and = l => l.join(' و'), now = () => net.now();
  const LOST = ['الشات', 'الصور', 'الصوت', 'الفلوس', 'العفش'], lost = () => `<div class="lost">${LOST.map(x => `<span>${x}</span>`).join('')}</div>`;

  /* ---------- الناس ---------- */
  const load = async () => (all = await within(net.once('players'), 12000) || {});
  // الباقيين غيري، كل واحد مرة واحدة حتى لو له شخصيتين قدام بنفس الاسم
  function others(ok = {}) {
    const by = {}; for (const [u, d] of Object.entries(all)) { if (!d || !d.name || u === me() || ok[u] === true) continue; const p = by[key(d)] ||= { ...d, us: [], t: 0 }; p.us.push(u); if ((d.t || 0) >= p.t) Object.assign(p, { name: d.name, g: d.g, t: d.t || 0 }); }
    return Object.values(by).sort((a, b) => b.t - a.t);
  }
  const twins = () => { const m = all[me()]; return m && m.name ? Object.entries(all).filter(([u, d]) => u !== me() && d && d.name && key(d) === key(m)) : []; };
  const stale = d => typeof d.t === 'number' && d.t < now() - OLD - 6e4;
  const day = t => new Date(t).toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });

  /* ---------- الكروت ---------- */
  function sheet(k, html, on) {
    card = k; modal(`<div class="wp">${html}</div>`); $('modalClose').classList.add('hide'); const b = $('modalBody');
    b.querySelectorAll('[data-w]').forEach(x => { x.onclick = () => { sfx('click'); on[x.dataset.w](x); }; });
  }
  const mineOpen = () => !!$('modalBody').querySelector('.wp') && !$('modal').classList.contains('hide');
  const shut = () => { card = ''; if (un) { un(); un = null; } $('modal').classList.add('hide'); $('modalClose').classList.remove('hide'); };
  const bad = () => { shut(); sfx('fail'); toast('النت مش واصل كويس، ومفيش حاجة اتمسحت. جرّب تاني', 3600); };
  // شخصية قديمة بنفس اسمي: أنا ولا حد تاني؟ بترجع اللي قال عليهم «ده أنا»
  function askTwins() {
    const L = twins().filter(([, d]) => stale(d)); if (!L.length) return Promise.resolve([]);
    return new Promise(done => sheet('twin', `<div class="big">🤔</div><h3>في البيت «${esc(L[0][1].name)}» تاني</h3><p>آخر مرة فتح ${esc(day(Math.max(...L.map(([, d]) => d.t))))}. ده إنت من موبايل قديم؟</p>
      <div class="btns"><button class="btn primary" data-w="y">أيوه، ده أنا</button><button class="btn" data-w="n">لأ، ده حد تاني</button></div>`, { y: () => done(L.map(([u]) => u)), n: () => done([]) }));
  }
  const loading = () => sheet('load', '<div class="big">🏠</div><h3>ثانية واحدة…</h3>', {});
  // من كارت البيت: بنعرف مين فيه وأنا مين، وفيه طلب قديم ولا رد عليه. بترجع false لو الكلام خلص هنا
  async function meet() {
    loading(); let no = null;
    try { await load(); if (!Object.keys(all).length && await over()) return false; del = await within(net.once('del'), 12000); if (!del || !del.by) del = null; no = await within(net.once('delno'), 12000); }
    catch (e) { if (denied(e)) { if (!await over()) stranger(); } else bad(); return false; }
    if (card !== 'load') return false; if (!all[me()] || !all[me()].name) { stranger(); return false; }
    try { await within(net.link(), 12000); } catch (e) { await failed(e); return false; }
    if (del && del.u === me() && !(del.ok && del.ok[me()])) { try { await within(net.set('del', null), 12000); del = null; } catch { bad(); return false; } }   // طلب مني اتقطع في نصه
    if (no && no.to === me() && !del) { refused(no); return false; }
    un = net.on('del', heard, () => { over(); }); return true;
  }
  // الموبايل ده لسه متعرّفش عليه في البيت (قايمة رجعت من موبايل تاني): يدخل الأول ويختار هو مين، وكارت المسح بيفتح لوحده
  const stranger = () => sheet('in', `<div class="big">🚪</div><h3>${iam('ادخل', 'ادخلي')} البيت الأول</h3><p>عشان نعرف إنت مين فيه من الموبايل ده. وأول ما ${iam('تدخل', 'تدخلي')}، كارت المسح هيفتح لوحده.</p><div class="btns"><button class="btn primary" data-w="y">ادخل البيت</button><button class="btn" data-w="n">رجوع</button></div>`, { n: shut, y: () => { shut(); store.set('wipeIn', { code, t: Date.now() }); open(code); } });
  function refused(v) { net.set('delno', null).catch(() => { }); sheet('no', `<div class="big">🏠</div><h3>${esc(v.n || '')} مش ${v.g === 'f' ? 'موافقة' : 'موافق'} على المسح</h3><p>البيت وكل اللي فيه زي ما هم.</p><button class="btn primary" data-w="k">تمام</button>`, { k: shut }); }
  async function press() {
    if (net.down) { if (far) toast('النت مش واصل، جرّب تاني بعد شوية', 3000); else net.no(); return; }
    if (far && !await meet()) return;
    if (del && !(del.ok && del.ok[me()])) return ask(true);
    if (!far) { loading(); try { await load(); } catch { return bad(); } if (card !== 'load') return; }
    if (del) { const ok = del.ok || {}; if (!twins().some(([u, d]) => stale(d) && !ok[u])) return waiting(); const tw = await askTwins(); return tw.length ? agree(tw) : waiting(); }
    const tw = await askTwins(), cover = Object.fromEntries(tw.map(u => [u, true])), L = others(cover);
    if (!L.length) return sheet('solo', `<div class="big">🗑️</div><h3>${iam('تمسح', 'تمسحي')} البيت نهائي؟</h3><p>إنت لوحدك في البيت، فهيتمسح على طول وكل اللي فيه معاه.</p>${lost()}<p><b>اللي بيتمسح مبيرجعش.</b></p><div class="btns"><button class="btn primary" data-w="n">لأ، سيب البيت</button><button class="btn bad" data-w="y">امسح البيت</button></div>`, { n: shut, y: () => sure(() => begin(tw, true)) });
    const n = L.map(x => x.name), one = L.length === 1, who = and(n);
    sheet('others', `<div class="big">🗑️</div><h3>${one ? `لازم ${esc(who)} ${say(L[0], 'يوافق', 'توافق')} الأول` : 'لازم الكل يوافق الأول'}</h3><p>هنبعت طلب لـ ${esc(who)}، والبيت زي ما هو لحد ما ${one ? say(L[0], 'يرد', 'ترد') : 'يردوا كلهم'}. ولو ${one ? say(L[0], 'وافق', 'وافقت') : 'وافقوا'}، كل ده بيتمسح ومبيرجعش:</p>${lost()}
      ${twins().some(([u]) => !cover[u]) ? '<p>لو الاسم ده إنت من موبايل تاني، افتح اللعبة هناك ووافق منها.</p>' : ''}<div class="btns"><button class="btn primary" data-w="n">لأ، سيب البيت</button><button class="btn bad" data-w="y">ابعت الطلب</button></div>`, { n: shut, y: () => begin(tw, false) });
  }
  // آخر سؤال: الزرار بيشتغل بعد 3 ثواني عشان محدش يدوسه بالغلط
  function sure(go, mine) {
    sheet('sure', `<div class="big">⚠️</div><h3>${iam('متأكد', 'متأكدة')}؟ دي آخر خطوة</h3><p>${mine ? 'البيت هيتمسح أول ما الكل يوافق، ومفيش رجوع.' : 'البيت هيتمسح دلوقتي ومفيش رجوع.'}</p><div class="btns"><button class="btn primary" data-w="n">رجوع</button><button class="btn sure" data-w="y" disabled>امسح نهائي (3)</button></div>`, { n: shut, y: b => { b.disabled = true; go(); } });
    const b = $('modalBody').querySelector('[data-w=y]'); let s = 3; const t = setInterval(() => { if (!b.isConnected) return clearInterval(t); s--; b.textContent = s ? `امسح نهائي (${s})` : 'امسح نهائي'; if (!s) { b.disabled = false; clearInterval(t); } }, 1000);
  }
  function waiting() {
    load().then(() => { if (card === 'wait') draw(); }).catch(() => { });
    const draw = () => { const ok = (del && del.ok) || {}, L = others(), rows = L.map(p => { const y = p.us.every(u => ok[u]); return `<li class="${y ? 'ok' : ''}"><span>${esc(p.name)}</span><em>${y ? say(p, 'وافق ✓', 'وافقت ✓') : 'لسه مردّ' + say(p, 'ش', 'تش')}</em></li>`; }).join('');
      sheet('wait', `<div class="big">⏳</div><h3>طلب المسح مستني الرد</h3><p>البيت زي ما هو لحد ما الكل يوافق.</p><ul>${rows}</ul><div class="btns"><button class="btn primary" data-w="k">تمام</button><button class="btn" data-w="x">الغي طلب المسح</button></div>`, { k: shut, x: cancel }); };
    draw();
  }
  async function ask(force) {   // اللي وصله الطلب
    const d = del; if (!d || d.u === me()) return; if (!force && (later === d.t || card || quiet())) return; const who = d.n || 'حد في البيت', w = all[d.u] || {};
    sheet('ask', `<div class="big">🗑️</div><h3>${esc(who)} ${say(w, 'عايز يمسح', 'عايزة تمسح')} البيت نهائي</h3><p>البيت زي ما هو لحد ما ${iam('توافق', 'توافقي')}. ولو ${iam('وافقت', 'وافقتي')}، كل ده بيتمسح ومبيرجعش:</p>${lost()}
      <div class="btns"><button class="btn primary" data-w="n">لأ، سيبوا البيت</button><button class="btn bad" data-w="y">موافق${iam('', 'ة')} على المسح</button><button class="later" data-w="l">هرد بعدين</button></div>`, {
      n: refuse, l: () => { later = d.t; shut(); label(); }, y: () => sure(async () => { try { await load(); } catch { return bad(); } const tw = await askTwins(); agree(tw); }, true) });
  }

  /* ---------- الكتابة ---------- */
  const okays = tw => { const w = del && del.d && del.d[dev()] === me() ? {} : { ['d/' + dev()]: me() }; for (const u of [me(), ...tw]) w['ok/' + u] = true; return w; };
  // الشخصية القديمة: السيرفر ممكن يرفضها (اسمها غير اسمي أول مرة)، فساعتها بنوافق عن نفسي بس وبيفضل فاضل موافقتها
  async function yes(tw) { try { await within(net.update('del', okays(tw)), 12000); } catch (e) { if (!tw.length || !denied(e)) throw e; await within(net.update('del', okays([])), 12000); } }
  const failed = async e => { console.warn('wipe', e && (e.code || e.message)); if (!denied(e)) return bad(); if (await over()) return; shut(); sfx('fail'); toast('السيرفر رفض. كل واحد لازم يوافق من موبايله هو، والبيت زي ما هو', 4200); };
  const working = () => sheet('work', '<div class="big">⏳</div><h3>لحظة…</h3>', {});
  async function begin(tw, solo) {
    if (busy) return; busy = true; working(); const p = all[me()] || {};
    try {
      await within(net.wipeWho(p), 8000).catch(() => { });
      await within(net.set('delno', null), 12000); await within(net.set('del', { u: me(), by: dev(), n: String(profile().name || '').slice(0, 24), t: net.stamp() }), 12000);
      await yes(tw); busy = false;
      if (solo) return finish(); shut(); sfx('success'); toast('الطلب اتبعت، والبيت زي ما هو لحد ما يوافقوا', 3600); label();
    } catch (e) { busy = false; await failed(e); }
  }
  async function agree(tw) {
    if (busy) return; if (!del) { shut(); return toast('الطلب اتلغى، والبيت زي ما هو'); } busy = true; working();
    try { await within(net.wipeWho(all[me()] || {}), 8000).catch(() => { }); await yes(tw); busy = false; await finish(); }
    catch (e) { busy = false; await failed(e); }
  }
  async function refuse() {
    const d = del; shut(); if (!d) return; mineOff = true;
    try { await within(net.update('', { del: null, delno: { n: String(profile().name || '').slice(0, 24), g: iam('m', 'f'), to: d.u, t: net.stamp() } }), 12000); toast('البيت زي ما هو 🏠', 3000); } catch (e) { mineOff = false; if (!denied(e) || !await over()) bad(); }
  }
  async function cancel() { shut(); mineOff = true; try { await within(net.set('del', null), 12000); toast('الطلب اتلغى، والبيت زي ما هو', 3000); } catch (e) { mineOff = false; if (!denied(e) || !await over()) bad(); } }
  // كلهم وافقوا؟ امسح. غير كده بنقول مين لسه
  async function finish() {
    if (busy || ended) return; busy = true;
    try {
      for (let i = 0; i < 5 && !ended; i++) {
        const [P, d] = [await load(), await within(net.once('del'), 12000)]; if (!d) { busy = false; shut(); return; }
        if (d.go) break; const ok = d.ok || {}, left = Object.entries(P).filter(([u, x]) => x && x.name && ok[u] !== true);
        if (left.length) {
          busy = false; label(); const L = others(ok), tw = left.find(([u]) => twins().some(([v]) => v === u));
          sheet('left', `<div class="big">⏳</div><h3>${iam('موافقتك وصلت', 'موافقتِك وصلت')}</h3><p>${tw && L.length === 1 ? `فاضل موافقة من موبايل تاني داخل بنفس اسمك. افتح اللعبة هناك ووافق، أو جرّب هنا تاني بعد ${esc(day(tw[1].t + OLD))}.` : `فاضل ${esc(and(L.map(x => x.name)))}. البيت زي ما هو لحد ما الكل يوافق.`}</p><button class="btn primary" data-w="k">تمام</button>`, { k: shut }); return;
        }
        try { await within(net.wipeGo(Object.keys(P)), 12000); break; } catch (e) { if (!denied(e)) throw e; await nap(300 + 300 * i); }   // حد اتحرك أو دخل في نفس اللحظة: بنبص تاني
        if (i === 4) throw new Error('go');
      }
      busy = false; await end();
    } catch (e) { busy = false; console.warn('wipe', e && (e.code || e.message)); if (await over()) return; bad(); }
  }
  // البيت راح: كل موبايل جوه بيساعد في المسح، وبينضّف اللي عنده، وبيرجع لأول شاشة من صفحة نضيفة
  async function end() {
    if (ended) return; ended = true; shut(); show(); const c = code;
    if (far) { try { await within(net.wipeKill(c), 15000); } catch (e) { console.warn('wipe', e && e.message); } forget(c); await nap(700); return show(true); }
    net.left = true; store.set('wiped', { t: Date.now() }); store.set('live', null); forget(c);
    try { await within(net.wipeKill(c), 15000); } catch (e) { console.warn('wipe', e && e.message); } await nap(1200); reload(false);
  }
  const over = async () => { try { if (await within(net.gone(code), 8000)) { end(); return true; } } catch { } return false; };
  // الطلب اتغيّر عند أي حد
  function heard(v) {
    const was = del; del = v && v.by ? v : null; if (v && v.go) return end();
    if (was && !del) { if (!mineOff && !busy && ['ask', 'wait', 'left', 'sure', 'twin'].includes(card) && mineOpen()) { shut(); } if (!mineOff && was.u !== me()) toast('طلب مسح البيت اتلغى', 3000); }
    mineOff = false; seen = true; label();
    if (del && del.ok && !busy) { const ok = del.ok; if (card === 'wait' && mineOpen()) waiting(); if (ok[me()]) net.once('players').then(P => { all = P || {}; if (del && Object.entries(all).every(([u, d]) => !d || !d.name || (del.ok || {})[u] === true)) setTimeout(() => { if (del && !busy && !ended) finish(); }, 2500); }).catch(() => { }); }
  }
  function label() { if (far) return; const need = del && !(del.ok && del.ok[me()]); small.textContent = !del ? 'بموافقة كل اللي ساكنين فيه' : need ? `${del.n || 'حد في البيت'} مستني ردك` : 'الطلب مستني الرد'; btn.classList.toggle('ask', !!del); }
  // البيت اللي إحنا جواه: بنسمع الطلبات والردود طول ما اللعبة فاتحة
  function live() {
    setTimeout(() => net.once('players').then(p => { all = p || {}; return net.wipeWho(all[me()] || {}); }).catch(() => { }), 9000);
    net.on('del', heard, () => { over(); });
    net.on('delno', v => { if (!v || v.to !== me() || typeof v.t !== 'number') return; const tell = () => { if (ended) return; if (quiet()) return setTimeout(tell, 3000); refused(v); }; tell(); }, () => { });
    setInterval(() => { if (!mineOpen()) card = ''; if (del && seen && !ended && !busy && !(del.ok && del.ok[me()]) && later !== del.t) { if (del.u === me()) { if (del.by === dev()) net.set('del', null).catch(() => { }); return; } if (!all[del.u]) return load().catch(() => { }); ask(false); } }, 1500);
    label();
  }
  return { code, press, live, dbg: () => ({ del, card, all, ended }) };
  }

  /* ---------- الشاشة بعد المسح ---------- */
  let el = null;
  function show(btnOn) {
    if (!el) { el = document.createElement('section'); el.className = 'gate wiped'; el.setAttribute('role', 'alertdialog'); el.innerHTML = `<div class="gate-c">${SVG}<div><h2>البيت اتمسح نهائي</h2><p>كل اللي كان فيه اتمسح.</p><button type="button">رجوع لأول شاشة</button></div></div>`; document.body.appendChild(el); el.querySelector('button').onclick = () => { sfx('click'); el.remove(); el = null; }; }
    const b = el.querySelector('button'); b.classList.toggle('hide', !btnOn); b.textContent = home && btnOn ? 'تمام' : 'رجوع لأول شاشة';   // بيت تاني اتمسح وإحنا جوه بيت: بنكمّل لعب
  }
  { const w = store.get('wiped', null); if (w) { store.set('wiped', null); if (Date.now() - w.t < 6e5) show(true); } }

  btn.onclick = () => { sfx('click'); home && home.press(); };

  return {
    dbg: () => home && home.dbg(),
    enter(n, c) {
      if (n.offline || !n.gone) return btn.classList.add('hide'); home = flow(n, c, false); home.live();
      const w = store.get('wipeIn', null); store.set('wipeIn', null); if (!w || w.code !== c || Date.now() - w.t > 5 * 6e4) return;   // داخل مخصوص عشان يمسحه
      clearInterval(wait); wait = setInterval(() => { if (quiet()) return; clearInterval(wait); home.press(); }, 1000);
    },
    // زرار المسح في كارت البيت (من أول شاشة، أو من «بيوتنا» جوه اللعبة)
    from(n, c) { if (home && home.code === c) return home.press(); if (n && n.at && !n.offline) return flow(n.at(c), c, true).press(); },
    // الدخول اترفض: البيت اتمسح ولا سبب تاني؟ (بترجع true لو السيرفر قال صراحة إنه مش موجود)
    async was(n, c) { if (!n || !n.gone) return false; try { if (!await within(n.gone(c), 8000)) return false; forget(c); return true; } catch { return false; } },
  };
}
