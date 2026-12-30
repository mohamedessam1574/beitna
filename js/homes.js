// بيوتنا (نسخة 177): كل بيت دخلته أو عملته بيتحفظ في قايمة على الموبايل، وتدخله بدوسة من غير كود.
// القايمة: beitna_houses = { كود: { n: اسم انت كاتبه, i: أيقونة, w: [[اسم, m/f]…] مين فيه, l: آخر دخول, a: اتضاف إمتى, h: مخفي, e: آخر تعديل, k: نوع البيت, x: اتمسح نهائي } }
// x بتفضل في القايمة من غير أسامي ومبتظهرش، عشان النسخة المتشفرة أو موبايل تاني ميرجّعوش بيت اتمسح (والنسخ القديمة بتشوفه مخفي)
// k = 'f' يعني بيت صحاب (بيتحدد بـ homes.kind(code, 'f'))، ومن غيرها بيت لاتنين. الكارت بيستحمل لحد 6 أسامي
// الرجوع من موبايل جديد: نسخة متشفرة من القايمة على Firebase، مكانها ومفتاحها بيطلعوا من رقم وكلمة انت اللي مختارهم.
// الرقم والكلمة والمفتاح مبيخرجوش من الموبايل، واللي على السيرفر من غيرهم حروف ملهاش معنى.
const ICONS = ['🏠', '🏡', '🏰', '🏖️', '🌳', '💖', '👑', '🌙'];
const CODE = /^[A-Z0-9]{6}$/, TRY = 'TAJRBA', DAY = 864e5, TOP = 3;
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const within = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
// نفس الكلمة تتقبل لو اتكتبت بهمزة أو من غير، وبأرقام عربي أو إنجليزي، وبحرف كبير أو صغير
const plain = s => String(s || '').normalize('NFKC').replace(/[\u064b-\u0652\u0670\u0640\u200b-\u200f]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6f0).toLowerCase().replace(/\s+/g, ' ').trim();
const phoneOf = s => { const t = plain(s).replace(/[\s\-().]/g, ''); return t.replace(/^(\+|00)?20(?=1\d{9}$)/, '0'); };

export async function vaultKey(who, word) {
  const base = await crypto.subtle.importKey('raw', enc.encode(plain(word)), 'PBKDF2', false, ['deriveBits']);
  const all = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('beitna-homes-1|' + phoneOf(who)), iterations: 600000 }, base, 384));
  return { id: 'v_' + [...all.slice(0, 16)].map(x => x.toString(16).padStart(2, '0')).join(''), key: b64(all.slice(16)) };
}
const aes = (key, use) => crypto.subtle.importKey('raw', unb64(key), 'AES-GCM', false, [use]);
export async function seal(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(key, 'encrypt'), enc.encode(JSON.stringify(obj))));
  return b64(iv) + '.' + b64(c);
}
export async function unseal(key, s) {
  const [iv, c] = s.split('.').map(unb64);
  return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await aes(key, 'decrypt'), c)));
}
// الاسم والأيقونة والإخفاء: الأحدث تعديل يكسب. ومين فيه وآخر دخول: الأحدث دخول يكسب
export function merge(a, b) {
  const out = {};
  for (const c of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) {
    if (!CODE.test(c)) continue;
    const x = (a || {})[c], y = (b || {})[c]; if ((x && x.x) || (y && y.x)) { out[c] = { x: 1, h: 1, e: Math.max((x && x.e) || 0, (y && y.e) || 0) }; continue; }
    if (!x || !y) { out[c] = { ...(x || y) }; continue; }
    const ed = (y.e || 0) > (x.e || 0) ? y : x, vis = (y.l || 0) > (x.l || 0) ? y : x, o = { a: Math.min(x.a || Infinity, y.a || Infinity), l: vis.l || 0 };
    if (x.k || y.k) o.k = x.k || y.k;
    const w = (vis.w && vis.w.length ? vis : vis === x ? y : x).w; if (w) o.w = w;
    if (!isFinite(o.a)) delete o.a;
    for (const k of ['n', 'i', 'h', 'e']) if (ed[k]) o[k] = ed[k];
    out[c] = o;
  }
  return out;
}
const canon = l => JSON.stringify(Object.keys(l).sort().map(c => { const x = l[c]; return [c, x.n || '', x.i || '', x.h ? 1 : 0, x.e || 0, x.l || 0, x.a || 0, x.w || [], x.k || '', x.x ? 1 : 0]; }));
function weak(who, word) {
  const w = plain(word).replace(/\s/g, ''), p = phoneOf(who);
  if (w.length < 8) return 'الكلمة قصيرة، خليها 8 حروف أو أرقام على الأقل';
  if (new Set(w).size < 4 || '01234567890123456789 98765432109876543210 qwertyuiopasdfghjkl'.includes(w) || w === p || (p.length > 6 && p.includes(w)) || /^(password|qwerty)/.test(w)) return 'الكلمة دي سهلة أوي وأي حد يخمّنها، اختار غيرها';
  return '';
}

export function initHomes({ $, store, esc, modal, toast, sfx, net, profile, setProfile, join, away, inGame, showCode, wipe }) {
  let list = {}, online = {}, all = false, showHidden = false, syncT = 0, syncing = null, sync = '';
  const put = () => store.set('houses', list);
  const now = () => net() && net().now ? net().now() : Date.now();
  const real = () => net() && !net().offline && net().peek;

  // أول مرة: بيتكم الحالي، وكل بيت دخلته قبل كده من الموبايل ده (اللعبة كانت بتحفظ مكان وقوفك في كل بيت)
  function load() {
    list = store.get('houses', {}) || {};
    const old = [store.get('house', null)];
    try { old.push(...Object.keys(JSON.parse(localStorage.getItem('beitna_as') || '{}') || {})); for (let i = 0; i < localStorage.length; i++) { const m = /^beitna_pos_(.+)$/.exec(localStorage.key(i)); if (m) old.push(m[1]); } } catch { }
    let n = 0;
    for (const c of old) if (c && CODE.test(c) && c !== TRY && !list[c]) { list[c] = { a: Date.now(), l: 0 }; n++; }
    if (n) put();
  }
  const shown = () => Object.keys(list).filter(c => !list[c].x);
  const byLast = () => shown().sort((a, b) => (list[b].l || 0) - (list[a].l || 0) || (b === store.get('house', null)) - (a === store.get('house', null)));
  const names = w => { const n = (w || []).map(x => x[0]); return n.length > 4 ? n.slice(0, 3).join(' و') + ` و${n.length - 3} كمان` : n.join(' و'); };
  const auto = x => { const w = x.w || []; return x.k === 'f' || w.length > 2 ? (w.length > 1 ? `بيت ${w[0][0]} وصحابه` : 'بيت الصحاب') : w.length > 1 ? 'بيت ' + names(w) : 'بيتنا'; };
  function title(code) {
    const own = c => { const x = list[c]; return x.n || auto(x); };
    const t = own(code); if (list[code].n) return t;
    const same = shown().filter(c => own(c) === t).sort((a, b) => (list[a].a || 0) - (list[b].a || 0) || (a < b ? -1 : 1));
    return same.length > 1 ? `${t} (${same.indexOf(code) + 1})` : t;
  }
  function when(t) {
    if (!t) return '';
    const d = now() - t; if (d < 9e4) return 'دلوقتي'; if (d < 36e5) return 'من ' + Math.round(d / 6e4) + ' دقيقة';
    const x = new Date(t), y = new Date(), mid = new Date(y.getFullYear(), y.getMonth(), y.getDate()).getTime();
    const hm = x.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
    return t >= mid ? 'النهاردة ' + hm : t >= mid - DAY ? 'امبارح ' + hm : x.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
  }
  function card(code) {
    const x = list[code], here = inGame() && code === store.get('house', null), on = online[code] || [];
    const sub = here ? 'إنت هنا دلوقتي' : on.length ? `<b class="hmon"><i class="dot on"></i>${esc(on.join(' و'))} جوه دلوقتي</b>` : x.l ? 'آخر مرة: ' + when(x.l) : '';
    return `<div class="hm${here ? ' here' : ''}${x.h ? ' off' : ''}"><button type="button" class="hmgo" data-go="${code}"${here ? ' disabled' : ''}><i>${esc(x.i || ICONS[0])}</i><span><span class="hmt"><b>${esc(title(code))}</b>${x.k === 'f' ? '<em>صحاب</em>' : ''}</span>${x.w && x.w.length ? `<small>${esc(names(x.w))}</small>` : ''}<small>${sub}</small></span></button><button type="button" class="hmset" data-set="${code}" aria-label="تعديل ${esc(title(code))}">⋯</button></div>`;
  }
  function cards(max) {
    const ks = byLast(), vis = ks.filter(c => !list[c].h), hid = ks.filter(c => list[c].h), few = !all && vis.length > max;
    return (few ? vis.slice(0, max) : vis).map(card).join('')
      + (few ? `<button type="button" class="hmlink" data-all="1">باقي البيوت (${vis.length - max})</button>` : '')
      + (hid.length ? `<button type="button" class="hmlink" data-hid="1">${showHidden ? 'اقفل المخفية' : `البيوت المخفية (${hid.length})`}</button>` + (showHidden ? hid.map(card).join('') : '') : '');
  }
  const safeBtn = () => real() ? `<button type="button" class="hmsafe${store.get('vault', null) && sync !== 'lost' ? ' ok' : ''}" data-safe="1">${sync === 'lost' ? '⚠️ حفظ البيوت وقف، دوس هنا' : store.get('vault', null) ? '☁️ بيوتك هترجعلك على أي موبايل ✓' : '☁️ خلّي بيوتك ترجعلك لو الموبايل اتغير'}</button>` : '';
  let box = null;   // المكان اللي القايمة مرسومة فيه في اللعبة
  function draw() {
    const el = $('homes'), any = shown().length > 0;
    if (el && !inGame()) {
      el.innerHTML = any ? `<div class="lbl hmlbl">بيوتنا<small>دوس على البيت وادخل</small></div>${cards(TOP)}${safeBtn()}` : real() ? '<button type="button" class="hmsafe" data-back="1">↩️ رجّع بيوتي القديمة</button>' : '';
      el.classList.toggle('hide', !el.innerHTML); $('btnCreate').classList.toggle('primary', !any);
    }
    if (box && box.isConnected) box.innerHTML = cards(6);
  }

  /* ---- مين جوه كل بيت دلوقتي ---- */
  function people(v) {
    const by = {};
    for (const [u, d] of Object.entries(v || {})) if (d && d.name) { const k = d.g + '|' + d.name; if (!by[k] || (d.t || 0) > (by[k].t || 0)) by[k] = { ...d, u }; }
    return Object.values(by).sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 6);
  }
  function learn(code, v) {
    const x = list[code]; if (!x) return false;
    const p = people(v), was = JSON.stringify([x.w, x.l]); if (!p.length) return false;
    const meN = profile().name;
    x.w = p.sort((a, b) => (b.name === meN) - (a.name === meN)).map(d => [String(d.name).slice(0, 16), d.g === 'f' ? 'f' : 'm']);
    const mine = p.find(d => d.name === meN); if (!x.l && mine && typeof mine.t === 'number') x.l = mine.t;
    online[code] = p.filter(d => d.on && d.name !== meN && now() - (d.t || 0) < 6 * 36e5).map(d => d.name);
    return was !== JSON.stringify([x.w, x.l]);
  }
  // السيرفر قال صراحة إن البيت مش موجود (مش النت، ولا مقفول من لوحة التحكم)
  const isGone = async c => { try { return !!net().gone && await within(net().gone(c), 8000); } catch { return false; } };
  function drop(c) { list[c] = { x: 1, h: 1, e: now() }; delete online[c]; put(); later(); draw(); }
  async function look() {
    if (!real()) return;
    let ch = false;
    await Promise.all(byLast().filter(c => !list[c].h).slice(0, 8).map(async c => { let no = false; try { const v = await within(net().peek(c, 'players'), 8000); no = !v; ch = learn(c, v) || ch; } catch (e) { no = /denied/i.test(String(e && (e.code || e.message))); }
      if (no && await isGone(c)) { drop(c); toast('بيت من بيوتك اتمسح نهائي، فشلناه من القايمة', 3600); } }));
    if (ch) { put(); later(); } draw();
  }

  /* ---- النسخة المتشفرة ---- */
  function later() { if (!store.get('vault', null) || !real()) return; clearTimeout(syncT); syncT = setTimeout(doSync, 1500); }
  function doSync() { return syncing || (syncing = run().finally(() => { syncing = null; })); }
  async function run() {
    const v = store.get('vault', null); if (!v || !real()) return;
    const read = async () => within(net().vaultGet(v.id), 12000);
    try {
      for (let i = 0; i < 4; i++) {
        let r; try { r = await read(); } catch (e) { if (!/denied/i.test(String(e && (e.code || e.message))) || !await within(net().vaultOpen(v.id), 12000)) throw e; r = await read(); }
        if (!r || !r.d) { sync = 'lost'; break; }
        const far = await unseal(v.key, r.d), mix = merge(list, far.l), ch = canon(mix) !== canon(list);
        if (ch) { list = mix; put(); }
        const p = profile();
        if (canon(mix) === canon(far.l || {}) && (!p.name || (far.p || {}).name === p.name)) { sync = 'ok'; break; }
        if (await within(net().vaultPut(v.id, r.r || 0, await seal(v.key, { l: mix, p: { name: p.name, g: p.g, look: p.look } })), 12000)) { sync = 'ok'; break; }
      }
    } catch (e) { if (/denied/i.test(String(e && (e.code || e.message)))) sync = 'lost'; console.warn('homes', e && (e.code || e.message)); }
    draw();
  }
  // مفيش نسخة بالرقم والكلمة دول: بترجع null
  async function openVault(k) {
    if (!await within(net().vaultOpen(k.id), 12000)) return null;
    const r = await within(net().vaultGet(k.id), 12000); return r && r.d ? unseal(k.key, r.d) : null;
  }
  function take(k, far, who) {
    const p = phoneOf(who); store.set('vault', { ...k, hint: p.slice(-2) }); sync = 'ok';
    const n = Object.keys(far.l || {}).filter(c => !list[c] && !far.l[c].x).length;
    list = merge(list, far.l); put();
    if (!profile().name && far.p && far.p.name) setProfile(far.p);
    draw(); doSync().then(look); return n;
  }
  function vaultForm(back) {
    const on = store.get('vault', null) && sync !== 'lost';
    modal(`<div class="hmx"><h3>${back ? '↩️ رجّع بيوتي' : on ? '☁️ غيّر الكلمة' : '☁️ بيوتك ترجعلك على أي موبايل'}</h3>
      <p>${back ? 'اكتب نفس الرقم والكلمة اللي حفظت بيهم بيوتك.' : 'اختار رقم وكلمة تفتكرهم. على أي موبايل جديد تكتبهم وبيوتك كلها ترجع.'}</p>
      <label class="lbl" for="hmWho">رقم موبايلك</label><input id="hmWho" dir="ltr" inputmode="tel" maxlength="40" autocomplete="off" placeholder="01xxxxxxxxx">
      <label class="lbl" for="hmWord">كلمة سر البيوت</label><input id="hmWord" dir="rtl" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="على الأقل 8 حروف أو أرقام">
      <p id="hmMsg" class="msg"></p><button class="btn primary" id="hmOk">${back ? 'رجّع بيوتي' : 'احفظ بيوتي'}</button><button class="btn" id="hmNo">رجوع</button>
      <p class="hmtip">${back ? 'مش فاكرهم؟ أي حد ساكن معاك يفتح البيت من عنده ويدوس 🔑 فوق ويبعتلك الكود.' : `الرقم والكلمة مش بيتبعتوا لحد ومحدش يقدر يطلّعهم، فاختار كلمة مش هتنساها. وكل واحد يعمل رقمه وكلمته لوحده.`}</p></div>`);
    $('modalClose').classList.add('hide');
    const say = t => { if ($('hmMsg')) $('hmMsg').textContent = t; };
    $('hmNo').onclick = () => { sfx('click'); $('modal').classList.add('hide'); };
    $('hmOk').onclick = async () => {
      const who = $('hmWho').value, word = $('hmWord').value;
      if (phoneOf(who).length < 6) return say('اكتب رقم موبايلك الأول');
      if (!plain(word)) return say('اكتب الكلمة'); if (!back) { const w = weak(who, word); if (w) return say(w); }
      sfx('click'); const b = $('hmOk'); b.disabled = true; say(back ? 'بندوّر على بيوتك…' : 'بنحفظ بيوتك…');
      try {
        await new Promise(r => setTimeout(r, 30));
        const k = await vaultKey(who, word), old = store.get('vault', null); let far = await openVault(k), n = 0;
        if (!far && back) { b.disabled = false; return say('مفيش بيوت محفوظة بالرقم والكلمة دول. راجعهم وجرّب تاني.'); }
        if (!far) {
          const p = profile(); if (!await within(net().vaultMake(k.id), 12000)) throw new Error('make');
          if (!await within(net().vaultPut(k.id, 0, await seal(k.key, { l: list, p: { name: p.name, g: p.g, look: p.look } })), 12000)) throw new Error('put');
          far = await openVault(k); if (!far) throw new Error('check');   // بنقراها تاني قبل ما نقول إنها اتحفظت
        }
        n = take(k, far, who);
        if (!back && old && old.id !== k.id) net().vaultDrop(old.id).catch(() => { });
        sfx('success'); $('modal').classList.add('hide');
        toast(n ? `رجع ${n === 1 ? 'بيت' : n === 2 ? 'بيتين' : n + ' بيوت'} ✅ دوس على البيت وادخل` : 'بيوتك اتحفظت ✅', 4500);
      } catch (e) { console.warn('homes', e); b.disabled = false; say('النت مش مظبوط دلوقتي، جرّب تاني بعد شوية'); }
    };
  }
  function vaultInfo() {
    const v = store.get('vault', null); if (!v || sync === 'lost') return vaultForm(false);
    modal(`<div class="hmx"><h3>☁️ بيوتك محفوظة ✓</h3><p>على موبايل جديد أو لو مسحت التطبيق: افتح اللعبة، دوس «رجّع بيوتي القديمة»، واكتب رقمك اللي آخره <b dir="ltr">${esc(v.hint || '')}</b> والكلمة اللي اخترتها.</p>
      <p>أي بيت جديد بيتحفظ معاهم لوحده.</p><button class="btn" id="hmCh">نسيت الكلمة أو عايز أغيّرها</button></div>`);
    $('hmCh').onclick = () => { sfx('click'); vaultForm(false); };
  }

  /* ---- تعديل بيت ---- */
  function edit(code) {
    const x = list[code]; if (!x) return; let ic = x.i || ICONS[0];
    modal(`<div class="hmx hmed"><h3>${esc(title(code))}</h3><label class="lbl" for="hmName">اسم البيت</label><input id="hmName" maxlength="24" autocomplete="off" value="${esc(x.n || '')}" placeholder="${esc(title(code))}">
      <div class="hmic">${ICONS.map(i => `<button type="button" data-i="${i}" class="${i === ic ? 'on' : ''}">${i}</button>`).join('')}</div>
      <div class="hmbs"><button class="btn primary" id="hmSave">احفظ</button><button class="btn" id="hmCode">🔑 كود البيت</button><button class="btn" id="hmHide">${x.h ? 'رجّعه للقايمة' : 'شيله من القايمة'}</button>${real() && net().at ? '<button class="btn hmbad" id="hmWipe">🗑️ امسح البيت نهائي</button>' : ''}<button class="btn" id="hmNo">رجوع</button></div>
      <p class="hmtip">${x.h ? '' : 'لو شلته من القايمة، البيت نفسه وكل اللي فيه بيفضلوا زي ما هم، وتقدر ترجّعه من «البيوت المخفية». '}المسح النهائي بيمسحه من عند الكل ومبيرجعش، ولو معاك حد لازم يوافق الأول.</p></div>`);
    $('modalClose').classList.add('hide');
    const done = () => { put(); later(); draw(); if (inGame()) panel(); else $('modal').classList.add('hide'); };
    $('modalBody').querySelector('.hmic').onclick = e => { const b = e.target.closest('button'); if (!b) return; ic = b.dataset.i; sfx('pop'); $('modalBody').querySelectorAll('.hmic button').forEach(y => y.classList.toggle('on', y === b)); };
    $('hmSave').onclick = () => { sfx('success'); const n = $('hmName').value.trim(); if (n) x.n = n; else delete x.n; x.i = ic; x.e = now(); done(); };
    $('hmCode').onclick = () => { sfx('click'); showCode(code); };
    $('hmHide').onclick = () => { sfx('click'); if (x.h) delete x.h; else x.h = 1; x.e = now(); if (!x.h) showHidden = false; done(); toast(x.h ? 'اتشال من القايمة، والبيت نفسه محفوظ ✅' : 'رجع للقايمة ✅'); };
    if ($('hmWipe')) $('hmWipe').onclick = () => { sfx('click'); wipe(code); };
    $('hmNo').onclick = () => { sfx('click'); if (inGame()) panel(); else $('modal').classList.add('hide'); };
  }

  /* ---- التبديل من جوه اللعبة ---- */
  // فتح نضيف للصفحة: كل اللي كان شغال للبيت الأول (المايك، الأصوات، المتابعة) بيقف معاها، والملفات محفوظة على الموبايل فبتفتح بسرعة
  async function go(code) {
    store.set('go', { code: code || null, t: Date.now() }); store.set('live', null);
    const n = net(); try { if (inGame() && n.leave) await within(n.leave(), 700); } catch { }
    window.__reloading = true; store.set('live', null);
    const q = new URLSearchParams(location.search); ['h', 'auto', 'r', 'old'].forEach(k => q.delete(k));
    location.replace(location.pathname + (String(q) ? '?' + q : ''));
  }
  function tapHouse(code) {
    sfx('click'); if (!inGame()) return join(code);
    const sure = () => { modal(`<div class="hmx" style="text-align:center"><div style="font-size:44px">${esc((list[code] || {}).i || ICONS[0])}</div><h3>بنروح ${esc(title(code))}…</h3></div>`); $('modalClose').classList.add('hide'); go(code); };
    if (!away()) return sure();
    modal(`<div class="hmx"><h3>تسيب الخروجة وتروح ${esc(title(code))}؟</h3><button class="btn primary" id="hmYes">يلا بينا</button><button class="btn" id="hmNo">لأ، أكمّل</button></div>`);
    $('modalClose').classList.add('hide'); $('hmYes').onclick = sure; $('hmNo').onclick = () => { sfx('click'); $('modal').classList.add('hide'); };
  }
  function panel() {
    modal(`<div class="hmx"><h3>🏘️ بيوتنا</h3><div id="hmBox"></div>${safeBtn()}<button class="btn" id="hmNew">✨ بيت جديد أو كود تاني</button></div>`);
    box = $('hmBox'); draw(); look();
    $('hmNew').onclick = () => { sfx('click'); go(null); };
  }
  const click = e => {
    const b = e.target.closest('button'); if (!b || !b.closest('.homes, .hmx')) return; const d = b.dataset;
    if (d.go) tapHouse(d.go); else if (d.set) { sfx('click'); edit(d.set); }
    else if (d.all) { sfx('click'); all = true; draw(); } else if (d.hid) { sfx('click'); showHidden = !showHidden; draw(); }
    else if (d.safe) { sfx('click'); vaultInfo(); } else if (d.back) { sfx('click'); vaultForm(true); }
  };
  $('homes').addEventListener('click', click); $('modalBody').addEventListener('click', click);

  return {
    panel, open: tapHouse, drop(c) { if (list[c]) drop(c); }, has: c => !!(list[c] && !list[c].x), kind(code, k) { const x = list[code]; if (!x || (x.k || '') === (k || '')) return; if (k) x.k = k; else delete x.k; put(); later(); draw(); },
    dbg: () => ({ list, online, sync }), sync: doSync,
    // شاشة البداية. بترجع true لو كنا بنبدّل بيت فبندخله على طول
    lobby() {
      load(); draw(); $('whoBox').open = !(profile().name && shown().length); setTimeout(() => { look(); doSync(); }, 400);
      const g = store.get('go', null); store.set('go', null);
      if (!g || Date.now() - g.t > 5 * 6e4) return false;
      store.set('live', null); if (g.code && profile().name) setTimeout(() => join(g.code), 50);
      return true;
    },
    // عمل بيت جديد وعنده بيوت: نطمّنه الأول إن القديم مش هيروح
    beforeNew(go2) {
      if (!shown().length) return go2();
      modal(`<div class="hmx"><h3>✨ بيت جديد</h3><p>بيبدأ من الأول بفلوس وعفش جداد. بيوتك التانية بتفضل زي ما هي في القايمة وترجعلها بدوسة.</p><button class="btn primary" id="hmYes">اعمل البيت</button><button class="btn" id="hmNo">رجوع</button></div>`);
      $('modalClose').classList.add('hide'); $('hmYes').onclick = () => { $('modal').classList.add('hide'); go2(); }; $('hmNo').onclick = () => { sfx('click'); $('modal').classList.add('hide'); };
    },
    entered(code) {
      if (!real() || !CODE.test(code) || code === TRY) return;
      if (list[code] && list[code].x) delete list[code]; const x = list[code] ||= { a: now() }; x.l = now(); if (x.h) { delete x.h; x.e = now(); }
      if (!x.w) x.w = [[profile().name, profile().g === 'f' ? 'f' : 'm']];
      put(); later();
      const tick = async () => { if (document.hidden || net().left || (list[code] && list[code].x)) return; try { const v = await within(net().once('players'), 8000), y = list[code] ||= { a: now() }; learn(code, v); y.l = now(); put(); } catch { } };
      setTimeout(() => tick().then(later), 8000); setInterval(tick, 3 * 6e4);
    },
  };
}
