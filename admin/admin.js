// 🎛️ لوحة تحكم بيتنا (طلب محمد). صفحة لوحدها، بتدخلها بحساب جوجل، والسيرفر مبيقبلش غير حساب واحد مكتوب في القواعد (database.rules.json، مكان ADMIN_UID).
// اللوحة مبتقراش البيوت نفسها (الشات والصور والصوت): بتقرا reg و day بس، وبتكتب ctl و stop و door و gift. اللعبة بتسمعهم من js/gate.js
import { app as A, auth as U, db as D } from '../js/fb.js';
import { firebaseConfig } from '../js/config.js';

const $ = s => document.querySelector(s), root = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAY = 864e5, FOREVER = 4102444800000, LOC = 'ar-EG-u-nu-latn', CODE = /^[A-Z0-9]{6}$/;
// اسم لوحده ('panel'): لو استخدمنا نفس اسم اللعبة، دخولك هنا كان هيبدّل شخصيتك في اللعبة على نفس المتصفح
const fire = A.initializeApp(firebaseConfig, 'panel');
const auth = U.initializeAuth(fire, { persistence: [U.indexedDBLocalPersistence, U.browserLocalPersistence], popupRedirectResolver: U.browserPopupRedirectResolver });
const db = D.getDatabase(fire), ref = p => D.ref(db, p);
let skew = 0, linked = false, me = null, un = [], S = {}, tab = 'home', find = '', only = 'all', dayOn = null, sheet = null, rulesText = '', busyT = 0;
D.onValue(ref('.info/serverTimeOffset'), s => (skew = s.val() || 0)); D.onValue(ref('.info/connected'), s => { linked = s.val() === true; });
const now = () => Date.now() + skew, denied = e => /denied/i.test(String(e && (e.code || e.message)));
const cairoDay = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t));
const at = (t, o = { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }) => new Date(t).toLocaleString(LOC, o);
const num = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;
function ago(t) {
  const d = now() - t; if (!t) return 'لسه مدخلش'; if (d < 6e4) return 'من شوية'; if (d < 36e5) return 'من ' + num(Math.floor(d / 6e4), 'دقيقة', 'دقيقتين', 'دقايق', 'دقيقة');
  const hm = at(t, { hour: 'numeric', minute: '2-digit' }), a = cairoDay(t); return a === cairoDay(now()) ? 'النهارده ' + hm : a === cairoDay(now() - DAY) ? 'امبارح ' + hm : at(t);
}
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); }
const I = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const OPEN = I('<path d="M4 20h16M6 20V5.500a1.500 1.500 0 0 1 1.500-1.500H14v16M14 5l4 1.500V20M11 12v.01"/>'), SHUT = I('<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>');

/* ================= الدخول ================= */
const ERR = {
  'auth/operation-not-allowed': 'الدخول بجوجل لسه مقفول في Firebase. افتح Authentication ثم Sign-in method، شغّل Google واحفظ، وبعدها جرّب هنا.',
  'auth/unauthorized-domain': 'Firebase لسه ميعرفش الموقع ده. افتح Authentication ثم Settings ثم Authorized domains، وزوّد: ' + location.hostname,
  'auth/popup-blocked': 'المتصفح منع شباك جوجل. اسمح بالنوافذ المنبثقة للصفحة دي ودوس تاني.', 'auth/popup-closed-by-user': 'الشباك اتقفل قبل ما تكمّل. دوس تاني.', 'auth/cancelled-popup-request': '',
  'auth/network-request-failed': 'النت مش واصل. جرّب تاني.', 'auth/web-storage-unsupported': 'المتصفح ده مانع الدخول. افتح الصفحة من Safari أو Chrome نفسه.',
};
function login(err = '') {
  root.innerHTML = `<div class="door"><div><h1>لوحة تحكم بيتنا</h1><p>لصاحب اللعبة بس. ادخل بحساب جوجل بتاعك.</p>${err ? `<p class="err">${esc(err)}</p>` : ''}<button class="b p" id="in" type="button">ادخل بحساب جوجل</button></div></div>`;
  $('#in').onclick = () => {   // من غير await قبلها: سفاري بيمنع الشباك لو اتفتح بعد انتظار
    const g = new U.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' });
    U.signInWithPopup(auth, g).catch(e => { const c = e && e.code; console.warn('login', c, e && e.message); login(c in ERR ? ERR[c] : `الدخول منفعش (${c || 'سبب مش معروف'}). جرّب تاني.`); });
  };
}
const leave = () => U.signOut(auth);
const who = () => me && (me.email || me.uid);

/* ================= أول مرة: القواعد ================= */
async function setup(note = '', again = false) {
  try { rulesText = (await (await fetch('../database.rules.json', { cache: 'no-cache' })).text()).replaceAll('ADMIN_UID', me.uid); JSON.parse(rulesText); } catch { rulesText = ''; }
  root.innerHTML = `<div class="door"><div><h1>${again ? 'فيه قواعد جديدة' : 'فاضل خطوة واحدة'}</h1><p>${again ? 'انسخها وانشرها في Firebase مكان القديمة. هي اللي بتخلّي السيرفر يرفض مسح أي بيت من غير موافقة كل اللي فيه.' : `انسخ القواعد دي وانشرها في Firebase. هي اللي بتخلّي الحساب ده لوحده يتحكم في اللعبة: <bdi>${esc(who())}</bdi>`}</p>
    ${note ? `<p class="err">${esc(note)}</p>` : ''}<ol><li>انسخ القواعد كلها.<button class="b g" id="cp" type="button">انسخ القواعد</button><textarea readonly aria-label="القواعد" id="rt"></textarea></li>
    <li>في Firebase افتح مشروع beitna، ثم Realtime Database، ثم Rules.</li><li>امسح كل اللي هناك، والصق، ودوس Publish.</li><li>ارجع هنا ودوس «نشرتها».<button class="b p" id="ok" type="button">نشرتها</button></li></ol><button class="b t" id="out" type="button">${again ? 'مش دلوقتي' : 'اخرج من الحساب ده'}</button></div></div>`;
  $('#rt').value = rulesText || 'مقدرناش نجيب القواعد، افتح الصفحة تاني';
  $('#cp').disabled = !rulesText; $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(rulesText); } catch { const t = $('#rt'); t.focus(); t.select(); t.setSelectionRange(0, 1e6); try { document.execCommand('copy'); } catch { return toast('حدد الكلام وانسخه بإيدك'); } } toast('اتنسخت'); };
  $('#ok').onclick = () => { root.innerHTML = '<p class="boot">بنتأكد…</p>'; open(again ? 'new' : true); }; $('#out').onclick = again ? () => open() : leave;
}
function stranger() {
  root.innerHTML = `<div class="door"><div><h1>الحساب ده مش صاحب اللعبة</h1><p>داخل بـ <bdi>${esc(who())}</bdi>، واللوحة بتفتح بحساب صاحب اللعبة بس.</p><button class="b p" id="out" type="button">ادخل بحساب تاني</button></div></div>`; $('#out').onclick = leave;
}

/* ================= البيانات ================= */
const once = p => D.get(ref(p)).then(s => s.val());
async function open(again) {
  stop();
  try { await once('ctl'); } catch (e) { return denied(e) ? setup(again ? 'القواعد الجديدة لسه مش واصلة. اتأكد إنك دوست Publish، واستنى نص دقيقة وجرّب.' : '') : off(e); }
  try { await once('stop'); } catch (e) { return denied(e) ? stranger() : off(e); }
  // القواعد اللي منشورة فيها مسح البيت (نسخة 237)؟ لو لأ بنقول في أول صفحة
  oldRules = false; try { await once('houses/AAAAAA/meta/created'); } catch (e) { oldRules = denied(e); } if (oldRules && again === 'new') return setup('القواعد الجديدة لسه مش واصلة. اتأكد إنك دوست Publish، واستنى نص دقيقة وجرّب.', true);
  S = { ctl: {}, stop: {}, door: {}, gift: {}, reg: {}, day: {} }; const from = cairoDay(now() - 13 * DAY);
  const on = (k, q) => un.push(D.onValue(q || ref(k), s => { S[k] = s.val() || {}; paint(); }, e => { console.warn(k, e && e.code); toast('الوصلة وقفت، افتح الصفحة تاني'); }));
  shell(); on('ctl'); on('stop'); on('door'); on('gift'); on('reg'); on('day', D.query(ref('day'), D.orderByKey(), D.startAt(from)));
  setTimeout(sweep, 4000); un.push((t => () => clearInterval(t))(setInterval(() => { if (!sheet && !document.hidden) paint(); }, 30000)));
}
function off(e) { console.warn(e); root.innerHTML = '<div class="door"><div><h1>النت مش واصل</h1><p>اتأكد من النت وجرّب تاني.</p><button class="b p" id="re" type="button">جرّب تاني</button></div></div>'; $('#re').onclick = () => open(); }
const stop = () => { un.forEach(f => f()); un = []; clearInterval(busyT); };
// كل كتابة: يا إما اتنفذت على السيرفر، يا إما بنقول إنها متنفذتش
async function save(w, ok) {
  if (!linked) { toast('النت مش واصل، ومفيش حاجة اتغيرت'); return false; }
  try { await Promise.race([D.update(ref('/'), w), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 12000))]); toast(ok); return true; }
  catch (e) { console.warn(e); toast(denied(e) ? 'السيرفر رفض. الحساب ده مش صاحب اللعبة' : 'النت بطيء ومش متأكدين إنها اتنفذت. بص على الحالة وجرّب تاني'); return false; }
}
const live = s => !!(s && typeof s.until === 'number' && s.until > now()), till = s => s.until >= 4e12 ? 'لحد ما ترجّعه' : 'لحد ' + at(s.until);
const isOn = r => r.on === true && now() - (r.t || 0) < 5 * 6e4;
// البيت: ناسه حسب الشخصية (u). نفس الشخصية من موبايلين = واحد
function houses() {
  const out = [];
  for (const [code, rs] of Object.entries(S.reg)) {
    const by = {};
    for (const [aid, r] of Object.entries(rs || {})) { if (!r || !r.u) continue; const p = by[r.u] ||= { u: r.u, code, aids: [], t: 0, on: false, name: '', g: 'm' }; p.aids.push(aid); if ((r.t || 0) >= p.t) { p.t = r.t || 0; p.name = r.n || 'لاعب'; p.g = r.g; } if (isOn(r)) p.on = true; }
    const ppl = Object.values(by).sort((a, b) => b.on - a.on || b.t - a.t); if (!ppl.length) continue;
    ppl.forEach(p => { p.stop = p.aids.map(a => (S.stop.u || {})[a]).find(live) || null; });
    out.push({ code, ppl, t: Math.max(...ppl.map(p => p.t)), on: ppl.some(p => p.on), fr: Object.values(rs).some(r => r && r.k), stop: live((S.stop.h || {})[code]) ? S.stop.h[code] : null, door: S.door[code] === true });
  }
  return out.sort((a, b) => b.on - a.on || b.t - a.t);
}
const title = h => { const n = h.ppl.map(p => p.name); return n.length > 2 ? `بيت ${n[0]} و${n.length - 1} كمان` : 'بيت ' + n.join(' و'); }, tail = c => '…' + String(c).slice(-2);
// كام شخص: نفس الموبايل في كذا بيت، أو نفس الشخصية من كذا موبايل، بيتحسبوا واحد
function people() {
  const up = {}, f = x => { while ((up[x] ??= x) !== x) x = up[x]; return x; }, j = (a, b) => { up[f(a)] = f(b); };
  for (const rs of Object.values(S.reg)) for (const [aid, r] of Object.entries(rs || {})) if (r && r.u) j(aid, r.u);
  const count = l => new Set(l.map(f)).size, all = Object.values(S.reg).flatMap(rs => Object.entries(rs || {}));
  return { all: count(all.map(x => x[0])), on: count(all.filter(x => x[1] && isOn(x[1])).map(x => x[0])), day: d => typeof S.day[d] === 'number' ? S.day[d] : 0 };
}

/* ================= الشاشة ================= */
const TABS = [['home', 'اللعبة'], ['who', 'اللاعبين'], ['say', 'إعلان']];
function shell() {
  root.innerHTML = `<header><div class="wrap"><h1>لوحة بيتنا</h1><nav>${TABS.map(([k, t]) => `<button type="button" data-t="${k}">${t}</button>`).join('')}</nav></div></header><main><div class="wrap" id="v"></div></main>`;
  root.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.t; view(); scrollTo(0, 0); }; view();
}
// بيت اتمسح والموبايل اللي مسحه قفل قبل ما يشيل اللي متسجل عنه هنا
let oldRules = false; const swept = new Set();
async function sweep() {
  if (oldRules) return; for (const c of new Set([...Object.keys(S.reg), ...Object.keys(S.gift), ...Object.keys(S.door)])) { if (swept.has(c) || !CODE.test(c)) continue; swept.add(c); try { if (await once(`houses/${c}/meta/created`) === null) await D.update(ref('/'), { ['reg/' + c]: null, ['gift/' + c]: null, ['door/' + c]: null }); } catch (e) { swept.delete(c); return; } }
}
let last = '';
function view() { last = ''; root.querySelectorAll('nav button').forEach(b => { const on = b.dataset.t === tab; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); }); $('#v').innerHTML = tab === 'home' ? '<div id="live"></div>' : tab === 'who' ? whoHead() : sayForm(); if (tab === 'who') { const q = $('#q'); q.value = find; q.oninput = () => { find = q.value; paint(); }; $('#only').onclick = e => { const b = e.target.closest('button'); if (b) { only = b.dataset.o; paint(); } }; } if (tab === 'say') bindSay(); paint(); }
function paint() {   // بنرسم اللي اتغير بس، عشان الكتابة والدوس ميتقطعوش
  const v = $('#live'); if (!v) return; const h = tab === 'home' ? home() : tab === 'who' ? list() : said();
  if (tab === 'who') $('#only').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.o === only); b.setAttribute('aria-pressed', b.dataset.o === only); });
  if (h === last) return; last = h; const f = document.activeElement && v.contains(document.activeElement) ? document.activeElement.dataset.k : null; v.innerHTML = h; if (f) v.querySelector(`[data-k="${CSS.escape(f)}"]`)?.focus({ preventScroll: true });
}
const FEAT = [['night', 'ليلة الرعب', 'اللي بدأوها يكمّلوا'], ['tv', 'التلفزيون', 'بيتقفل في كل البيوت على طول'], ['trip', 'الخروجات', 'اللي خرجوا يكمّلوا'], ['game', 'الألعاب والبلايستيشن', 'اللي بدأوا يكمّلوا'], ['ai', 'كلام الشخصيات بالذكاء الاصطناعي', 'بيتقفل للكل، والكلام الجاهز شغال'], ['mic', 'المايك المباشر', 'الرسايل الصوتية بتفضل شغالة'], ['new', 'عمل بيوت جديدة', 'البيوت الموجودة بتفضل تفتح']];
function home() {
  const g = S.ctl.game || {}, shut = g.off === true, P = people(), today = cairoDay(now()), ds = [...Array(14)].map((_, i) => cairoDay(now() - (13 - i) * DAY)), ns = ds.map(P.day), top = Math.max(...ns, 1), pick = dayOn && ds.includes(dayOn) ? dayOn : today, of = S.ctl.off || {};
  const dn = d => d === today ? 'النهارده' : new Date(d + 'T12:00:00Z').toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  return `<div class="cards">${oldRules ? '<section class="c full"><h2>فيه قواعد جديدة لازم تنشرها</h2><p class="sub">عشان السيرفر نفسه يرفض مسح أي بيت من غير موافقة كل اللي فيه.</p><button type="button" class="b p" data-k="rules" data-a="rules">هات القواعد</button></section>' : ''}<section class="c full"><div class="state"><span class="lamp ${shut ? 'off' : 'on'}">${shut ? SHUT : OPEN}</span><div><h2>${shut ? 'اللعبة مقفولة' : 'اللعبة فاتحة'}</h2><p class="sub">${shut ? `من ${esc(ago(g.t))}. محدش يقدر يدخل ولا يغيّر حاجة.` : 'أي حد معاه بيت يقدر يلعب.'}</p></div>
      <button type="button" class="b ${shut ? 'g' : 'p'}" data-k="game" data-a="${shut ? 'open' : 'shut'}">${shut ? 'افتح اللعبة' : 'اقفل اللعبة'}</button></div>${shut && g.msg ? `<p class="said">${esc(g.msg)}</p>` : ''}</section>
    <section class="c full nums"><div><b>${P.on}</b><span>فاتحين دلوقتي</span></div><div><b>${P.day(today)}</b><span>موبايلات النهارده</span></div><div><b>${P.all}</b><span>كل اللاعبين</span></div><div><b>${Object.keys(S.reg).length}</b><span>بيوت</span></div></section>
    <section class="c"><h2>كام موبايل فتح اللعبة</h2><p class="dsay">${esc(dn(pick))}: ${esc(P.day(pick) ? num(P.day(pick), 'موبايل واحد', 'موبايلين', 'موبايلات', 'موبايل') : 'ولا موبايل')}</p>
      <div class="days">${ds.map((d, i) => `<button type="button" data-k="d${d}" data-a="day" data-d="${d}" class="${d === pick ? 'on' : ''}" aria-label="${esc(dn(d))}: ${ns[i]}">${ns[i] && (d === pick || ns[i] === top && ns.indexOf(top) === i) ? `<u>${ns[i]}</u>` : ''}<i data-h="${Math.round(ns[i] / top * 100)}"></i></button>`).join('')}</div><div class="dl"><span>من أسبوعين</span><span>النهارده</span></div></section>
    <section class="c"><h2>المميزات</h2>${FEAT.map(([k, t, s]) => `<button type="button" class="sw" role="switch" aria-checked="${of[k] !== true}" data-k="f${k}" data-a="feat" data-f="${k}"><span>${t}<small>${of[k] === true ? 'مقفولة دلوقتي' : s}</small></span><i></i></button>`).join('')}</section></div>
    <p class="foot">داخل بـ <bdi>${esc(who())}</bdi> <button type="button" data-k="out" data-a="out">اخرج</button></p>`;
}
const whoHead = () => `<div class="find"><input type="search" id="q" placeholder="دوّر بالاسم أو بكود البيت" aria-label="دوّر بالاسم أو بكود البيت" autocomplete="off"><div class="pick" id="only"><button type="button" data-o="all">الكل</button><button type="button" data-o="on">فاتحين دلوقتي</button><button type="button" data-o="stop">واقفين</button></div></div><div id="live"></div>`;
let shown = [];
function list() {
  const all = houses(), q = find.trim().toLowerCase(), Q = q.toUpperCase();
  shown = all.filter(h => (only === 'all' || (only === 'on' ? h.on : h.stop || h.ppl.some(p => p.stop))) && (!q || h.code === Q || h.ppl.some(p => p.name.toLowerCase().includes(q))));
  if (!shown.length) {
    if (CODE.test(Q) && !all.some(h => h.code === Q)) { shown = [{ code: Q, ppl: [], bare: 1, stop: live((S.stop.h || {})[Q]) ? S.stop.h[Q] : null, door: S.door[Q] === true }]; return `<div class="list"><div class="h"><button type="button" data-k="h0" data-a="house" data-i="0"><b>البيت اللي كوده ${esc(Q)}</b><i class="go"></i></button><p class="none">البيت ده محدش فتحه من ساعة ما اللوحة اشتغلت، بس تقدر تتحكم فيه بالكود.</p></div></div>`; }
    return `<p class="c none">${q ? 'مفيش حد بالاسم أو الكود ده.' : only === 'on' ? 'محدش فاتح اللعبة دلوقتي.' : only === 'stop' ? 'مفيش حد واقف.' : 'لسه محدش ظهر هنا. كل واحد هيظهر أول ما يفتح اللعبة بعد التحديث.'}</p>`;
  }
  return `<div class="list">${shown.map((h, i) => `<div class="h"><button type="button" data-k="h${esc(h.code)}" data-a="house" data-i="${i}"><b>${esc(title(h))}</b>${h.stop ? '<span class="tag">واقف</span>' : ''}${h.door ? '<span class="tag k">الباب مقفول</span>' : ''}<span class="sub" dir="ltr">${esc(tail(h.code))}</span><i class="go"></i></button>
    ${h.ppl.map((p, j) => `<button type="button" class="pl" data-k="p${esc(h.code + p.u)}" data-a="player" data-i="${i}" data-j="${j}"><span class="av ${p.g === 'f' ? 'f' : ''} ${p.on ? 'now' : ''}">${esc([...p.name][0] || '؟')}</span><span><b>${esc(p.name)}</b><small class="${p.on ? 'now' : ''}">${p.on ? `${p.g === 'f' ? 'فاتحة' : 'فاتح'} اللعبة دلوقتي` : 'آخر مرة: ' + esc(ago(p.t))}</small></span>${p.stop ? '<span class="tag">واقف</span>' : ''}<i class="go"></i></button>`).join('')}</div>`).join('')}</div>`;
}
root.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'out') return leave(); if (a === 'day') { dayOn = b.dataset.d; return paint(); }
  if (a === 'rules') { stop(); return setup('', true); } if (a === 'shut') return shutSheet(); if (a === 'house') return houseSheet(shown[+b.dataset.i]); if (a === 'player') return playerSheet(shown[+b.dataset.i], shown[+b.dataset.i].ppl[+b.dataset.j]);
  if (a === 'open') { b.disabled = true; await save({ 'ctl/game': null }, 'اللعبة فتحت للكل'); b.disabled = false; return; }
  if (a === 'feat') { const k = b.dataset.f, was = (S.ctl.off || {})[k] === true, t = FEAT.find(f => f[0] === k)[1]; b.disabled = true; await save({ ['ctl/off/' + k]: was ? null : true }, was ? `${t}: رجعت` : `${t}: اتقفلت للكل`); b.disabled = false; return; }
  if (a === 'unsay') { if (await save({ 'ctl/ann': null }, 'الإعلان اتشال')) view(); }
});
// أطوال العواميد من غير style جوه الـ HTML (الصفحة بتمنعه)
new MutationObserver(() => root.querySelectorAll('i[data-h]').forEach(i => { const h = +i.dataset.h; i.style.height = h ? `calc((100% - 22px) * ${h / 100})` : '0'; i.removeAttribute('data-h'); })).observe(root, { childList: true, subtree: true });

/* ================= الورق اللي بيطلع من تحت ================= */
function up(h, html) {
  shutUp(); const from = document.activeElement, k = from && from.dataset && from.dataset.k; sheet = document.createElement('div'); sheet.className = 'shade';
  sheet.innerHTML = `<div class="sheet" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(h)}"><div class="top"><h2>${esc(h)}</h2><button type="button" class="x" aria-label="اقفل">✕</button></div>${html}</div>`;
  sheet.back = () => k && root.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  sheet.onclick = e => { if (e.target === sheet || e.target.closest('.x')) shutUp(); }; document.body.appendChild(sheet); document.body.style.overflow = 'hidden'; sheet.querySelector('.sheet').focus({ preventScroll: true });
  sheet.addEventListener('click', e => { const b = e.target.closest('.pick button'); if (b) b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); const w = e.target.closest('.sw'); if (w && !w.dataset.now) w.setAttribute('aria-checked', w.getAttribute('aria-checked') !== 'true'); });
  return s => sheet.querySelector(s);
}
function shutUp() { if (!sheet) return; const s = sheet; sheet = null; s.remove(); document.body.style.overflow = ''; paint(); s.back && s.back(); }
addEventListener('keydown', e => { if (e.key === 'Escape') shutUp(); });
const pick = (id, L, on = 0) => `<div class="pick" id="${id}">${L.map(([v, t], i) => `<button type="button" data-v="${v}" class="${i === on ? 'on' : ''}" aria-pressed="${i === on}">${t}</button>`).join('')}</div>`;
const val = q => q.querySelector('.on').dataset.v;
const act = (b, f) => { b.onclick = async () => { b.disabled = true; let r; try { r = await f(); } finally { b.disabled = false; } if (r) shutUp(); }; };

function shutSheet() {
  const L = ['بنزوّد حاجات جديدة وراجعين على طول', 'بنصلّح مشكلة صغيرة، شوية ونفتح'];
  const q = up('اقفل اللعبة', `<p class="sub">اللي بيلعبوا دلوقتي هتطلعلهم الرسالة ويقف اللعب. البيوت والفلوس بيفضلوا زي ما هم.</p><label for="m">الرسالة اللي هتظهرلهم</label><textarea class="w" id="m" maxlength="300">${L[0]}</textarea><div class="pick" id="pre"><button type="button" data-m="0" class="on">${L[0]}</button><button type="button" data-m="1">${L[1]}</button></div><button type="button" class="b p" id="go">اقفل اللعبة للكل</button>`);
  q('#pre').addEventListener('click', e => { const b = e.target.closest('button'); if (b) q('#m').value = L[+b.dataset.m]; });
  act(q('#go'), () => save({ 'ctl/game': { off: true, msg: q('#m').value.trim().slice(0, 300), t: D.serverTimestamp() } }, 'اللعبة اتقفلت'));
}
const SPAN = [['3600000', 'ساعة'], [String(DAY), 'يوم'], [String(7 * DAY), 'أسبوع'], ['0', 'لحد ما أرجّعه']];
const stopForm = (txt, btn) => `<p class="lb">لمدة قد إيه؟</p>${pick('len', SPAN, 1)}<label for="m">رسالة تظهر${txt} (اختياري)</label><input type="text" id="m" maxlength="200" autocomplete="off">`;
const until = q => { const v = +val(q('#len')); return v ? Math.round(now() + v) : FOREVER; };

function playerSheet(h, p) {
  const f = p.g === 'f', info = `<p class="sub">${esc(title(h))} <span dir="ltr">${esc(tail(h.code))}</span> · ${p.on ? `${f ? 'فاتحة' : 'فاتح'} دلوقتي` : 'آخر مرة ' + esc(ago(p.t))}${p.aids.length > 1 ? ` · ${num(p.aids.length, '', 'من موبايلين', 'أجهزة', 'جهاز')}` : ''}</p>`;
  if (p.stop) {
    const q = up(p.name, `${info}<p class="said">${f ? 'واقفة' : 'واقف'} ${esc(till(p.stop))}${p.stop.msg ? '\n' + esc(p.stop.msg) : ''}</p><button type="button" class="b g" id="go">${f ? 'رجّعها' : 'رجّعه'} دلوقتي</button>`);
    return act(q('#go'), () => save(Object.fromEntries(p.aids.map(a => ['stop/u/' + a, null])), `${p.name}: ${f ? 'رجعت' : 'رجع'} يلعب`));
  }
  const q = up(p.name, `${info}<h3>${f ? 'وقّفها' : 'وقّفه'} عن اللعب</h3><p class="sub">في كل البيوت، والباقيين في البيت يكمّلوا عادي.</p>${stopForm(f ? 'لها' : 'له')}
    <button type="button" class="sw" role="switch" id="dr" aria-checked="true"><span>اقفل باب البيت كمان<small>عشان ${f ? 'متدخلش' : 'ميدخلش'} بالكود من موبايل تاني أو كلاعب جديد</small></span><i></i></button><button type="button" class="b p" id="go">${f ? 'وقّفها' : 'وقّفه'}</button>`);
  act(q('#go'), () => { const t = until(q), msg = q('#m').value.trim().slice(0, 200), w = {}; p.aids.forEach(a => { w['stop/u/' + a] = { until: t, msg, t: D.serverTimestamp() }; }); if (q('#dr').getAttribute('aria-checked') === 'true') w['door/' + h.code] = true; return save(w, `${p.name}: ${f ? 'وقفت' : 'وقف'}`); });
}
function houseSheet(h) {
  const name = h.bare ? 'بيت ' + h.code : title(h), G = Object.values(S.gift[h.code] || {}).filter(g => g && g.c).sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 5);
  const q = up(name, `<p class="sub">${h.bare ? 'البيت ده لسه مظهرش في اللوحة.' : `آخر مرة حد لعب فيه: ${h.on ? 'دلوقتي' : esc(ago(h.t))}`}</p>
    <h3>هدية فلوس للبيت</h3><p class="sub">بتتضاف لفلوس البيت أول ما حد منهم يفتح.</p><p class="lb">كام جنيه؟</p>${pick('amt', [['100', '100'], ['500', '500'], ['1000', '1000'], ['5000', '5000']], 1)}<label for="gm">كلمة مع الهدية (اختياري)</label><input type="text" id="gm" maxlength="200" autocomplete="off"><button type="button" class="b g" id="gv">ابعت الهدية</button>
    ${G.length ? `<ul class="gl">${G.map(g => `<li><span>${esc(Math.round(g.c))} ج، ${esc(ago(g.t))}</span><b>${g.got ? 'وصلت' : 'لسه محدش فتح'}</b></li>`).join('')}</ul>` : ''}
    <h3>باب البيت</h3><button type="button" class="sw" role="switch" data-now="1" id="dr" aria-checked="${!h.door}"><span>ناس جديدة تقدر تدخل بالكود<small>لو قفلته، اللي ساكنين فيه بس اللي يدخلوا</small></span><i></i></button>
    <h3>${h.stop ? 'البيت واقف' : 'وقّف البيت كله'}</h3>${h.stop ? `<p class="said">${esc(till(h.stop))}${h.stop.msg ? '\n' + esc(h.stop.msg) : ''}</p><button type="button" class="b g" id="go">رجّع البيت دلوقتي</button>` : `<p class="sub">محدش فيه يقدر يدخله، ومفيش حاجة بتتمسح.</p>${stopForm('لهم')}<button type="button" class="b p" id="go">وقّف البيت</button>`}`);
  act(q('#gv'), () => { const id = D.push(ref('gift/' + h.code)).key; return save({ [`gift/${h.code}/${id}`]: { c: +val(q('#amt')), m: q('#gm').value.trim().slice(0, 200), t: D.serverTimestamp() } }, 'الهدية اتبعتت'); });
  q('#dr').onclick = async () => { const b = q('#dr'), op = b.getAttribute('aria-checked') === 'true'; b.disabled = true; if (await save({ ['door/' + h.code]: op ? true : null }, op ? 'الباب اتقفل على اللي فيه' : 'الباب اتفتح')) b.setAttribute('aria-checked', !op); b.disabled = false; };
  act(q('#go'), () => h.stop ? save({ ['stop/h/' + h.code]: null }, 'البيت رجع يفتح') : save({ ['stop/h/' + h.code]: { until: until(q), msg: q('#m').value.trim().slice(0, 200), t: D.serverTimestamp() } }, 'البيت وقف'));
}

/* ================= الإعلان ================= */
const sayForm = () => `<div class="cards"><section class="c"><h2>إعلان جديد</h2><p class="sub">بيظهر مرة واحدة لكل لاعب، في كارت صغير مبيوقفش اللعب.</p><label for="at">الكلام</label><textarea class="w" id="at" maxlength="300" placeholder="مثلًا: نزّلنا الطبخ الجديد، جرّبوه"></textarea><p class="lb">يفضل قد إيه؟</p>${pick('al', [[String(DAY), 'يوم'], [String(3 * DAY), '3 أيام'], [String(7 * DAY), 'أسبوع']], 1)}<button type="button" class="b p" id="as">انشر الإعلان للكل</button></section><section class="c" id="live"></section></div>`;
const said = () => { const a = S.ctl.ann, on = a && a.text && (!a.until || a.until > now()); return `<h2>الإعلان اللي ظاهر</h2>${on ? `<p class="said n">${esc(a.text)}</p><p class="sub">من ${esc(ago(a.t))} لحد ${esc(at(a.until))}</p><button type="button" class="b" data-k="un" data-a="unsay">شيل الإعلان</button>` : '<p class="sub">مفيش إعلان دلوقتي.</p>'}`; };
function bindSay() {
  const v = $('#v'); v.querySelector('#al').onclick = e => { const b = e.target.closest('button'); if (b) v.querySelectorAll('#al button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); };
  $('#as').onclick = async () => { const t = $('#at').value.trim().slice(0, 300); if (!t) { toast('اكتب الكلام الأول'); return $('#at').focus(); } $('#as').disabled = true; const ok = await save({ 'ctl/ann': { id: D.push(ref('ctl')).key, text: t, t: D.serverTimestamp(), until: Math.round(now() + +val($('#al'))) } }, 'الإعلان اتنشر'); $('#as').disabled = false; if (ok) $('#at').value = ''; };
}

U.onAuthStateChanged(auth, u => { stop(); shutUp(); me = u; if (!u) return login(); root.innerHTML = '<p class="boot">بنفتح اللوحة…</p>'; open(); });
