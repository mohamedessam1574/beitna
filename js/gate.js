// 🚪 بوابة اللعبة (طلب محمد: «برنامج خارجي اشوف مين اللي دخل اللعبه… واقدر اقفلها مؤقتا»). اللوحة نفسها في admin/، وده اللي بيخلّي اللعبة تسمع كلامها:
//   ctl/game {off, msg} اللعبة مقفولة · ctl/off/{ميزة} ميزة مقفولة · ctl/ann إعلان · stop/u و stop/h لاعب أو بيت واقف · door باب بيت مقفول على اللي فيه · gift هدية فلوس
//   وبيكتب reg/{كود}/{جهاز} (الاسم، وفاتح دلوقتي ولا لأ، وآخر مرة) و day/{يوم} = عدد بس، من غير أسامي. السياسة فيها «آخر مرة فتحت فيها» بس، فممنوع نسجّل هنا أيام لعب حد
// المنع الحقيقي في database.rules.json على السيرفر، والشاشات هنا عشان اللاعب يفهم. لو المكان ده مش موجود أو القواعد قديمة، اللعبة بتفتح عادي كأنه مش موجود
const FOREVER = 4e12;
export const SVG = `<svg viewBox="0 0 180 112" aria-hidden="true"><g fill="#fff"><circle cx="22" cy="24" r="1.4"/><circle cx="46" cy="10" r="1"/><circle cx="132" cy="8" r="1.2"/><circle cx="168" cy="40" r="1.1"/></g><path d="M152 12a11 11 0 1 0 9 17 9 9 0 0 1-9-17z" fill="#ffe2ae"/><path d="M0 106q28-9 56-5t70 0 54 4v7H0z" fill="#16222e"/><path d="M52 55h76v49H52z" fill="#fffaf3"/><path d="M44 58 90 21l46 37-5 5-41-33-41 33z" fill="#e2574c"/><g class="gw"><rect x="60" y="67" width="18" height="17" rx="2"/><rect x="102" y="67" width="18" height="17" rx="2"/></g><path d="M69 67v17M60 75.500h18M111 67v17M102 75.500h18" stroke="#8a97a3" stroke-width="1.6"/><path d="M82 104V80a8 8 0 0 1 16 0v24z" fill="#7b4f2f"/><circle cx="94.500" cy="93" r="1.300" fill="#ffd79a"/></svg>`;
const CSS = `.gate{position:fixed;inset:0;z-index:96;display:grid;place-items:safe center;overflow-y:auto;box-sizing:border-box;padding:calc(env(safe-area-inset-top) + 20px) calc(env(safe-area-inset-right) + 20px) calc(env(safe-area-inset-bottom) + 20px) calc(env(safe-area-inset-left) + 20px);direction:rtl;text-align:center;color:#fff;font-family:Cairo,system-ui,sans-serif;background:radial-gradient(120% 90% at 50% 0,#33506a,#1d2b3a 55%,#141c26)}
.gate.hide{display:none}.gate-c{width:100%;max-width:380px}.gate svg{display:block;width:180px;height:auto;margin:0 auto 14px}.gate .gw{fill:#5b6b7a;transition:fill .6s}.gate.open .gw{fill:#ffb84d}
.gate h2{margin:0;font-size:25px;font-weight:800;line-height:1.45}.gate p{margin:10px 0 0;font-size:16.5px;line-height:1.75;color:#dfe7ee}.gate .gm{padding:12px 16px;border-radius:16px;background:rgba(255,255,255,.1);color:#fff;font-weight:700;white-space:pre-wrap;overflow-wrap:anywhere}.gate .gs{font-size:14.5px}
.gate button{display:block;width:100%;min-height:52px;margin-top:20px;border:0;border-radius:16px;background:#e2574c;color:#fff;font:800 17px Cairo,system-ui,sans-serif}.gate button:active{background:#c8443a}.gate .hide{display:none}.gate button:focus-visible,.gnote button:focus-visible{outline:3px solid #ffb84d;outline-offset:2px}
@media (min-aspect-ratio:13/10) and (max-height:520px){.gate-c{max-width:680px;display:grid;grid-template-columns:190px 1fr;gap:0 26px;align-items:center;text-align:right}.gate svg{margin:0}.gate button{margin-top:14px}.gate p{margin-top:7px}}
.gnote{position:fixed;z-index:66;top:calc(env(safe-area-inset-top) + 62px);left:50%;transform:translateX(-50%);width:min(360px,calc(100% - 28px - env(safe-area-inset-left) - env(safe-area-inset-right)));box-sizing:border-box;max-height:calc(100% - 90px);overflow-y:auto;padding:14px 16px;border-radius:20px;background:#fffaf3;color:#2a2420;box-shadow:0 12px 34px rgba(0,0,0,.38);direction:rtl;font-family:Cairo,system-ui,sans-serif;animation:gnIn .25s ease-out}
@keyframes gnIn{from{opacity:0;margin-top:-14px}}.gnote b{display:block;font-size:16px;font-weight:800}.gnote p{margin:4px 0 0;font-size:15px;line-height:1.7;font-weight:600;white-space:pre-wrap;overflow-wrap:anywhere}.gnote button{display:block;width:100%;min-height:46px;margin-top:12px;border:0;border-radius:14px;background:#e2574c;color:#fff;font:800 16px Cairo,system-ui,sans-serif}`;
export const FEAT = { night: 'ليلة الرعب مقفولة', tv: 'التلفزيون مقفول', trip: 'الخروجات مقفولة', game: 'الألعاب مقفولة', mic: 'الكلام المباشر مقفول', new: 'البيوت الجديدة مقفولة', ai: 'كلام الشخصيات مقفول' };
const when = t => new Date(t).toLocaleString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
const cairoDay = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t));

export function initGate({ store, toast, sfx, profile, inGame, quiet, reload, join, coinFly, onOff }) {
  let net = null, ctl = {}, mine = null, mineIn = false, home = null, code = null, answered = false, going = false, shown = null, offT = 0;
  let ok; const first = new Promise(r => (ok = r));
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('section'); el.className = 'gate hide'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="gate-c">${SVG}<div><h2></h2><p class="gm hide"></p><p class="gb"></p><p class="gs"></p><button type="button" class="hide"></button></div></div>`; document.body.appendChild(el);
  const q = s => el.querySelector(s), put = (s, t) => { const e = q(s); e.textContent = t || ''; e.classList.toggle('hide', !t); };
  const now = () => net && net.now ? net.now() : Date.now(), live = s => !!(s && typeof s.until === 'number' && s.until > now());

  /* ---------- الشاشة ---------- */
  // w = { k: 'game' اللعبة مقفولة | 'me' اللاعب واقف | 'home' البيت واقف | 'open' فتحت تاني, msg, until }
  function show(w) {
    shown = w; const k = w && w.k; el.classList.toggle('hide', !w); el.classList.toggle('open', k === 'open'); if (!w) return;
    const temp = w.until && w.until < FOREVER, b = q('button');
    put('h2', k === 'open' ? (w.me ? 'تقدر تدخل دلوقتي' : 'بيتنا فتحت تاني') : k === 'game' ? 'بيتنا مقفولة شوية' : k === 'me' ? (temp ? 'دخولك واقف لفترة' : 'دخولك للعبة موقوف') : temp ? 'البيت ده واقف لفترة' : 'البيت ده موقوف');
    put('.gm', k === 'open' ? '' : typeof w.msg === 'string' ? w.msg.slice(0, 300) : '');
    put('.gb', k === 'open' ? 'كل حاجة زي ما سبتوها.' : k === 'game' ? 'هتفتح لوحدها هنا أول ما نخلص.' : temp ? `هيرجع يفتح ${when(w.until)}.` : '');
    put('.gs', k === 'open' ? '' : k === 'home' ? 'مفيش حاجة من البيت اتمسحت.' : 'بيتكم وفلوسكم وكل حاجتكم محفوظة زي ما هي.');
    b.textContent = k === 'open' ? 'ادخل' : 'رجوع لبيوتي'; b.classList.toggle('hide', k !== 'open' && k !== 'home');
  }
  q('button').onclick = () => { sfx('click'); const w = shown; show(null); store.set('gate', null); if (w && w.k === 'open' && w.code) join(w.code); };
  const why = () => ctl.game && ctl.game.off === true ? { k: 'game', msg: ctl.game.msg } : live(mine) ? { k: 'me', msg: mine.msg, until: mine.until } : code && live(home) ? { k: 'home', msg: home.msg, until: home.until } : null;
  function check() {
    clearTimeout(offT); const w = why(), t = w && w.until; if (t && t < FOREVER) offT = setTimeout(check, Math.min(2e9, Math.max(500, t - now() + 1500)));
    if (going) return;
    if (inGame()) {   // وهو بيلعب: الشاشة بتطلع، وبنفتح الصفحة من جديد عشان المايك والأصوات وكل اللي شغال يقف
      if (!w) return; going = true; const c = code; show(w); store.set('gate', { ...w, code: c, t: Date.now() });
      try { net.leave && net.leave().catch(() => { }); } catch { } setTimeout(() => reload(false), 1200); return;
    }
    if (w) return show({ ...w, code: shown && shown.code });
    if (!shown || !answered || shown.k === 'home' || shown.k === 'open') return;   // شاشة البيت الواقف بتتقفل بزرارها
    if (shown.k === 'me' && !mineIn) return;
    store.set('gate', null); sfx('success'); show({ k: 'open', code: shown.code, me: shown.k === 'me' });
  }
  // لسه داخلين بعد ما الشاشة قفلت علينا: بتفضل ظاهرة لحد ما السيرفر يرد. لو مردش اللعبة بتفتح عادي
  { const g = store.get('gate', null); if (g && g.k && Date.now() - g.t < 6 * 36e5) { show(g); setTimeout(() => { if (!answered && shown) { store.set('gate', null); show(null); } }, 15000); } }

  /* ---------- المميزات ---------- */
  const off = k => !!(ctl.off && ctl.off[k] === true);
  const no = k => { if (!off(k)) return false; toast(FEAT[k] + ' دلوقتي، وهترجع قريب', 2800); sfx('fail'); return true; };

  /* ---------- الإعلان والهدية: كارت صغير مبيوقفش اللعب ---------- */
  const line = []; let card = null;
  function note(t, p, done) { line.push([t, p, done]); next(); }
  function next() {
    if (card || !line.length) return; if (quiet()) { setTimeout(next, 4000); return; }
    const [t, p, done] = line.shift(); card = document.createElement('div'); card.className = 'gnote'; card.setAttribute('role', 'status');
    const b = document.createElement('b'), x = document.createElement('p'), ok = document.createElement('button'); b.textContent = t; x.textContent = p; ok.type = 'button'; ok.textContent = 'تمام';
    ok.onclick = () => { sfx('click'); card.remove(); card = null; done && done(); setTimeout(next, 400); }; card.append(b); if (p) card.append(x); card.append(ok); document.body.appendChild(card); sfx('msgIn');
  }
  let annId = '';
  function ann() {
    const a = ctl.ann; if (!a || !a.id || typeof a.text !== 'string' || !a.text || (a.until && a.until < now()) || a.id === annId || store.get('annSeen', '') === a.id || why()) return;
    annId = a.id; note('📢 إعلان من بيتنا', a.text.slice(0, 300), () => store.set('annSeen', a.id));
  }
  // الهدية بتتضاف مرة واحدة مهما كان كام حد جوه: أول موبايل بيحجزها (by = رقم عشوائي، مش اسم حد)، والفلوس بعلامة ثابتة (net.tx op) فلو قطع في النص بيكمّل من غير تكرار
  const busy = new Set();
  async function gifts(v) {
    const seen = store.get('giftSeen', []) || [];
    for (const [id, g] of Object.entries(v || {})) {
      if (!g || !(g.c > 0)) continue;
      if (g.got) { if (!seen.includes(id) && !busy.has('n' + id) && now() - (g.t || 0) < 7 * 864e5) { busy.add('n' + id); note(`🎁 هدية لبيتكم: ${Math.round(g.c)} ج`, typeof g.m === 'string' && g.m ? g.m.slice(0, 200) : 'مبروك عليكم', () => store.set('giftSeen', [...(store.get('giftSeen', []) || []), id].slice(-40))); } continue; }
      if (busy.has(id)) continue; busy.add(id);
      try {
        const c = code, keys = store.get('giftKeys', {}) || {}, me = keys[id] || (keys[id] = Math.random().toString(36).slice(2, 12)); store.set('giftKeys', keys); if (!g.by && !(await net.topTx(`gift/${c}/${id}/by`, x => x ? undefined : me)).committed) continue; if (g.by && g.by !== me) continue;
        const r = await net.tx('eco', e => ({ ...(e || { xp: 0, love: 0 }), coins: ((e && e.coins) || 0) + Math.round(g.c) }), 'g' + id); if (!r.committed) { busy.delete(id); continue; }
        await net.topSet(`gift/${c}/${id}/got`, true); delete keys[id]; store.set('giftKeys', keys); coinFly(g.c);
      } catch (e) { busy.delete(id); console.warn('gift', e && (e.code || e.message)); }
    }
  }

  /* ---------- مين جوه: الاسم، وفاتح دلوقتي ولا لأ، وآخر مرة بس ---------- */
  function presence(kind) {
    const me = net.aid || net.uid, p = `reg/${code}/${me}`, uid = net.uid, stay = on => net.left ? 0 : net.topUpdate(p, { on, t: net.stamp() }).catch(() => { });
    const here = () => { if (document.hidden || going || net.out || net.left) return; net.topUpdate(p, { n: String(profile().name || 'لاعب').slice(0, 24), g: profile().g === 'f' ? 'f' : 'm', u: uid, k: kind || '', on: true, t: net.stamp() }).catch(() => { }); const d = cairoDay(now()); if (store.get('day', '') !== d) { store.set('day', d); net.topSet(`day/${d}`, net.plus1()).catch(() => { }); } };
    net.onLink(up => { if (up && !net.left) { try { net.topBye(p, { on: false, t: net.stamp() }); } catch { } here(); } });
    setInterval(here, 120000); document.addEventListener('visibilitychange', () => { if (document.hidden) stay(false); else here(); });
  }

  return {
    off, no, first, get shown() { return shown; }, dbg: () => ({ ctl, mine, home, answered }),
    start(n) {
      net = n; if (net.offline || !net.top) { answered = true; if (net.offline && !net.top) { show(null); } ok(); return; }
      const got = v => { const was = JSON.stringify(ctl.off || {}); ctl = v && typeof v === 'object' ? v : {}; answered = true; ok(); check(); ann(); if (JSON.stringify(ctl.off || {}) !== was) onOff(); };
      net.top('ctl', got, () => got(null)); net.top('stop/u/' + (net.aid || net.uid), v => { mine = v; mineIn = true; check(); }, () => { mineIn = true; check(); });
      setInterval(ann, 60000);
    },
    // الدخول اترفض: مقفول ولا الكود غلط؟ بترجع كلام لشاشة البداية، أو '' لو مفيش سبب من هنا
    async denied(c) {
      if (!net || !net.top) return ''; const look = p => Promise.race([new Promise(r => { const u = net.top(p, v => { r(v); setTimeout(() => u && u()); }, () => r(null)); }), new Promise(r => setTimeout(r, 5000, null))]);
      await Promise.race([first, new Promise(r => setTimeout(r, 4000))]); if (why()) { check(); if (shown) shown.code = c; return ' '; }
      const [h, d] = await Promise.all([look('stop/h/' + c), look('door/' + c)]);
      if (live(h)) { show({ k: 'home', msg: h.msg, until: h.until }); return ' '; }
      return d === true ? 'باب البيت ده مقفول على اللي ساكنين فيه بس 🔒' : '';
    },
    enter(c, kind) {
      if (!net || net.offline || !net.top) return; code = c;
      net.top('stop/h/' + c, v => { home = v; check(); }, () => { }); net.top('gift/' + c, gifts, () => { });
      presence(kind); check();
    },
  };
}
