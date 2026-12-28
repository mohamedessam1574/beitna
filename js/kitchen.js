// 🍳 المطبخ بجد: تطبخ بخطوات (التلاجة ← الرخامة ← البوتاجاز)، الأكل يستوي بوقت وممكن يتحرق،
// تغرفه في طبق وتشيله في إيدك، وتأكّل حبيبك بالمعلقة. وكمان شاي وقهوة، غطا لو نام، وببرونة للنونة.
import { basket } from './cloth.js?v=232';
import { phTag, phFill } from './albumph.js?v=232';
import { K } from './kind.js?v=232';
import * as THREE from 'three';
import { initCare, FEED, GIVE, COVER } from './care.js?v=232';
import { initChop } from './chop.js?v=232';
import { grillPlate } from './bbq.js?v=232';
import { fresh, pack, unpack, forecast, step, offAt, burnt } from './recipe.js?v=232';
import { plated, emptyPlate, eatSpoon, rawBowl } from './ware.js?v=232';
import { initDine, NB, PER, SLOT } from './dine.js?v=232';

export const DISHES = {
  eggs: { n: 'بيض مقلي', ic: '🍳', ing: ['🥚', '🧈'], chop: false, cook: 30, h: 30, food: '#f4d25a', bits: ['#ffffff', '#f0a92a'], raw: ['#f3ead8', '#f7e07a'] },
  fries: { n: 'بطاطس محمرة', ic: '🍟', ing: ['🥔', '🧂'], chop: true, cook: 45, h: 32, food: '#e8b444', bits: ['#f3c75a', '#d99a2b'], raw: ['#c9a06a', '#b98a55'] },
  pasta: { n: 'مكرونة بالصلصة', ic: '🍝', ing: ['🍝', '🍅', '🧅'], chop: true, cook: 60, h: 42, food: '#d4502a', bits: ['#f2c46b', '#b83a1e'], raw: ['#f0d08a', '#e2432b', '#e9dcc4'] },
  molokhia: { n: 'ملوخية بالفراخ', ic: '🥬', ing: ['🥬', '🍗', '🧄'], chop: true, cook: 75, h: 48, food: '#3d6b26', bits: ['#c98a4a', '#2e5a1c'], raw: ['#4f8a2e', '#e3b07c', '#f1ece0'] },
  soup: { n: 'شوربة خضار', ic: '🍲', ing: ['🥔', '🧅', '🧂'], chop: true, cook: 50, h: 28, food: '#d9a441', bits: ['#6da544', '#e07b2e'], raw: ['#c9a06a', '#e9dcc4', '#f1ece0'], bowl: 1 },
  grill: { n: 'مشويات', ic: '🍖', micro: 1, ing: ['🥩'], chop: false, cook: 60, h: 55, food: '#7a4326', bits: ['#5a2f18', '#8a5230'], raw: ['#b0463f'] },   // من شواية الجنينة بس (نسخة 213)
  koshary: { n: 'كشري', ic: '🍛', ing: ['🍚', '🍝', '🧅', '🍅'], chop: true, cook: 90, h: 55, food: '#a8662f', bits: ['#7a3e1a', '#d9b98a', '#c0392b'], raw: ['#f1ece0', '#f0d08a', '#e9dcc4', '#e2432b'] },
};
const DRINKS = { tea: { n: 'شاي', ic: '🍵', t: 7, h: 6 }, coffee: { n: 'قهوة', ic: '☕', t: 8, h: 6 } };
const DECAY = 16 * 3600 * 1000;   // من شبعان خالص لجعان خالص في 16 ساعة (كانت 8 فكانت بتوصل صفر بعد نومة الليل)
const GRACE = 60000;             // بعد ما يستوي، قدامك دقيقة قبل ما يتحرق
const BITES = 3;
const LYING = ['sleep', 'lie', 'nap'];
const SEAT = ['sit', 'watch', 'dine', 'toilet', 'swing', 'drive', 'guitar'];

export function initKitchen(ctx) {
  const { scene, net, world, toast, sfx, loopOn, loopOff, esc } = ctx;
  const SP = ctx.fast ? .1 : 1;   // في التجربة الأوتوماتيك بس الوقت أسرع
  const now = () => net.now();
  const uid = () => net.uid || 'me';
  const me = () => ctx.me();
  const st = () => ctx.state();
  let pot = null, table = null, needs = {}, album = {};
  let flow = 0, notified = {}, alarmT = 0, alarmLeft = 0, refreshT = 0, barSig = '', lowWarned = false;


  const board = initChop({ world, sfx, store: ctx.store, viewH: ctx.viewH, light: ctx.cutLight, prep: ctx.prep, me: () => ctx.me(), publish: x => ctx.publish(x), flyEmoji: ctx.flyEmoji });   // التقطيع على اللوح (نسخة 195)

  /* =================== الجوع =================== */
  const hungerOf = u => {
    const n = needs[u]; if (!n) return 70;
    return Math.max(0, Math.min(100, (n.h ?? 70) - (now() - (n.t || now())) / DECAY * 100));
  };
  const addFood = (u, d) => net.tx('needs/' + u, cur => {
    const base = cur ? Math.max(0, (cur.h ?? 70) - (now() - (cur.t || now())) / DECAY * 100) : 70;
    return { h: Math.round(Math.min(100, base + d)), t: now() };
  });
  function updatePill() {
    const el = ctx.$('stFood'); if (!el) return;
    const h = Math.round(hungerOf(uid()));
    const b = el.querySelector('b'); if (b.textContent !== String(h)) b.textContent = h;
    el.classList.toggle('low', h < 30);
    if (h < 25 && !lowWarned && ctx.inGame()) { lowWarned = true; toast('انت جعان 🍽️ اطبخ حاجة أو خلّي حبيبك يأكّلك 😋', 3500); }
    if (h > 40) lowWarned = false;
  }
  setInterval(updatePill, 10000);

  /* =================== حالة الحلة =================== */
  const potState = () => !pot ? null : now() >= pot.burn ? 'burnt' : now() < pot.ready ? 'cooking' : 'ready';
  const cook = () => { const c = ctx.chores && ctx.chores(); return c ? c.cook() : null; };
  const cooker = () => { const c = ctx.chores && ctx.chores(); return c && c.busyBy('cook', ctx.mateChores()); };   // حد واقف على البوتاجاز دلوقتي
  const secsLeft = () => pot ? Math.max(0, Math.ceil((pot.ready - now()) / 1000)) : 0;
  const parse = h => { if (!h) return null; const [t, d, q, b, g] = h.split(':'); return { t, d, q: +q || 0, b: +b || 0, g: g ? +g : 1 }; };
  const hold = () => parse(st().hold);
  const setHold = h => ctx.publish({ hold: h || null });
  const pron = g => g === 'f' ? 'ها' : 'ه';
  const vf = (g, m, f) => g === 'f' ? f : m;   // فعل حسب النوع
  const day = () => ctx.today();
  const mem = (key, text) => net.tx('album/' + key, cur => cur ? undefined : { text, t: now() }).then(r => r && r.committed && toast('📸 اتسجلت في ألبومكم', 2200));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const alive = (tok, act) => tok === flow && (act === undefined || st().act === act);
  const myName = () => ctx.myName(), myG = () => ctx.myG();
  const mate = () => ctx.partnerHere();

  /* =================== قوايم الحاجات =================== */
  const I = world.items;
  const base = {
    fridge: (I.fridge?.actions || []).slice(),
    ksink: (I.ksink?.actions || []).slice(),
    table: (I.table?.actions || []).slice(),
  };
  const A = (id, label, x = {}) => ({ id, label, k: 1, ...x });
  function baby() { const b = ctx.baby(); return b && !['child', 'kid', 'big'].includes(b.st) ? b : null; }
  function refresh() {
    const h = hold(), ps = potState(), drinks = [A('tea', 'اعمل شاي 🍵'), A('coffee', 'اعمل قهوة ☕')];
    if (baby()) drinks.push(A('bottle', 'حضّر ببرونة للنونة 🍼'));
    if (I.fridge) I.fridge.actions = [A('cook', 'طلّع مكونات واطبخ 🥕🍳'), ...(ctx.shop() ? ctx.shop().fridgeActs() : []), ...base.fridge];
    if (I.stove) {
      const a = [];
      if (h && (h.t === 'ingr' || h.t === 'chop')) a.push(A('potput', `حط ال${DISHES[h.d]?.n || 'أكل'} على النار 🔥`));
      if (!ps) a.push(A('cook', 'اطبخ أكلة 🍳'));
      else { const d = DISHES[pot.dish], by = cooker(), nm = `ال${d.n}`; if (by) a.push(A('wait', `${by.name || 'حبيبك'} على البوتاجاز دلوقتي 🍳`, { disabled: true })); else if (ps === 'burnt') a.push(A('trash', 'ارمي الأكل المحروق 🗑️')); else if (ps === 'ready') a.push(A(ctx.fast ? 'plate' : 'stir', `${nm} استوت، اغرفها 🍽️`)); else { const l = pot.ready - now() < 9e5 ? ` · فاضل ${secsLeft()} ث` : ''; a.push(A('stir', l ? `${d.ic} شوف ${nm}${l}` : `كمّل ${nm} ${d.ic}`)); } }
      I.stove.actions = [...a, ...drinks];
    }
    if (I.kcounter) I.kcounter.actions = h && h.t === 'ingr' ? [A('chop', 'قطّع المكونات 🔪')] : [A('cook', 'اطبخ أكلة 🍳')];
    if (I.ksink) I.ksink.actions = h && h.t === 'empty' ? [A('washplate', 'اغسل الطبق 🧽'), ...base.ksink] : base.ksink;
    if (I.table) {
      const a = [];
      if (h && h.t === 'plate') a.push(A('totable', `حط ال${DISHES[h.d]?.n} على السفرة 🍽️`));
      I.table.actions = [...a, ...base.table];
      I.table.name = table ? `السفرة 🍽️ (عليها ${DISHES[table.dish]?.n || 'أكل'})` : 'السفرة';
    }
    // حبيبك نفسه: بيظهرله قايمة لما يكون في حاجة تعملها له
    const p = mate();
    if (p) {
      const a = [], g = p.data.g, nm = p.data.name || 'حبيبك';
      if (h && h.t === 'plate' && !K.fr) a.push(A('feed', `أكّل${pron(g)} ${DISHES[h.d]?.ic || '🥄'} بالمعلقة`));
      if (h && h.t === 'cup') a.push(A('give', `اد${g === 'f' ? 'يها' : 'يله'} ال${DRINKS[h.d]?.n} ${DRINKS[h.d]?.ic}`));
      if (LYING.includes(p.char.mode) && !p.data.cov && !p.char._duvet) a.push(A('cover', `غطّي${pron(g)} 🛏️`));
      a.push(...(ctx.mateExtra ? ctx.mateExtra(p) : []));
      const hh = Math.round(hungerOf(p.uid));
      I.mate = { id: 'mate', dyn: true, name: `${nm} ${hh < 30 ? `· ${vf(g, 'جعان', 'جعانة')} 🍽️` : `· شبع ${hh}%`}`, actions: a, spots: [], x: p.char.pos.x, z: p.char.pos.z, ry: 0 };
    } else delete I.mate;
  }

  /* =================== الأفعال =================== */
  async function act(id, item) {
    const tok = ++flow;
    if (id === 'cook') return openRecipes();
    if (id === 'chop') { const h = hold(); if (h && h.t === 'ingr') return chopStep(h.d, tok); return; }
    if (id === 'potput') { const h = hold(); if (h) return potPut(h.d, h.t === 'chop' ? h.q : 0, tok); return; }
    if (id === 'stir') return stir(tok);
    if (id === 'plate') return plateUp(tok);
    if (id === 'trash') return trash(tok);
    if (id === 'tea' || id === 'coffee') return brew(id, tok);
    if (id === 'bottle') return makeBottle(tok);
    if (id === 'washplate') return washPlate(tok);
    if (id === 'totable') return toTable(tok);
    if (id === 'feed') return feedMate(tok);
    if (id === 'give') return giveDrink(tok);
    if (id === 'cover') return coverMate(tok);
  }
  // نروح لحاجة ونقف قدامها بوضعية
  function goPose(itemId, pose, then) {
    const it = I[itemId]; if (!it) return;
    const sp = it.spots[0];
    ctx.walkTo(sp.ax, sp.az, () => {
      me().setPose(pose, sp); me().tag.emo.textContent = ctx.emo(pose);
      ctx.publish({ act: pose, obj: itemId, sp: 0 });
      then && then(sp);
    }, { act: pose, obj: itemId, sp: 0 });
  }
  // ألوان الأكل والبوتاجاز بتتجهّز في الخلفية أول ما حد يفكر يطبخ، فالطبق ميبانش ناقص أول مرة (نسخة 232)
  let wf = null; const warmFood = () => { if (wf || ctx.fast || !ctx.prep) return; wf = ['eggs', 'molokhia', 'koshary'].map(d => plated(d, {})); wf.push(rawBowl('molokhia', false), rawBowl('eggs', false), eatSpoon('koshary'), eatSpoon('eggs')); wf.forEach(o => ctx.prep(o)); const c = cook(); c && c.warm && c.warm(); };
  const foodNear = () => pot || table || [hold(), ...[...ctx.others().values()].map(o => o.data?.on ? parse(o.data.hold) : null)].some(h => h && ['ingr', 'chop', 'plate'].includes(h.t));
  function openRecipes() {
    warmFood();
    const ps = potState();
    if (ps === 'burnt') return toast('في أكل محروق على النار، ارميه الأول 🗑️');
    if (ps) return toast(`في ${DISHES[pot.dish].n} على النار لسه ${DISHES[pot.dish].ic}`);
    const h = hold();
    if (h && (h.t === 'ingr' || h.t === 'chop')) return toast('معاك مكونات في إيدك، حطّها على النار الأول 🔥');
    if (h) return toast('إيدك مشغولة، خلّص اللي معاك الأول ✋');
    const html = `<p style="margin:0 0 8px;color:var(--muted)">هتطلّع المكونات من التلاجة، تقطّعها على الرخامة، وتطبخها على البوتاجاز. الأكل بياخد وقته، ولو سبته كتير يتحرق 🔥</p>` +
      Object.entries(DISHES).filter(([, d]) => !d.micro).map(([k, d]) => { const ms = ctx.shop() ? ctx.shop().missTxt(k) : ''; return `<div class="task"><span class="ic">${d.ic}</span><span class="tx">${esc(d.n)}<small>${d.ing.join(' ')} · ${d.cook} ثانية · شبع +${d.h}${ms ? ` · <b style="color:#c0392b">ناقص ${ms}</b>` : ''}</small></span><button data-dish="${k}" ${ms ? 'disabled' : ''}>اطبخ</button></div>`; }).join('') +
      (ctx.shop() ? `<button class="btn" data-mkt="1" style="width:100%;margin-top:6px">🛒 اطلب من السوبرماركت</button>` : '');
    ctx.openPanel('recipes', '🍳 هتطبخ إيه؟', html);
    ctx.$('panelBody').onclick = e => { if (e.target.closest('[data-mkt]')) { sfx('click'); return ctx.shop().act('shopmkt'); } const b = e.target.closest('[data-dish]'); if (!b || b.disabled) return; ctx.$('panel').classList.add('hide'); sfx('click'); startDish(b.dataset.dish, ++flow); };
  }
  function startDish(k, tok) {
    const d = DISHES[k]; if (!d) return;
    const S = ctx.shop();
    if (S && S.missing(k).length) return toast(`ناقص ${S.missTxt(k)} في التلاجة 🛒 اطلبوا من السوبرماركت`, 3000);
    goPose('fridge', 'take', async () => {
      await wait(1700); if (!alive(tok, 'take')) return;
      if (S && !(await S.use(k))) { ctx.goIdle(); return toast('المكونات خلصت 🛒'); }
      sfx('drawer', { at: at('fridge'), vol: .6 });
      setHold('ingr:' + k);
      ctx.goIdle();
      toast(d.chop ? `طلّعت ${d.ing.join(' ')} 🔪 يلا على الرخامة نقطّعهم` : `طلّعت ${d.ing.join(' ')} 🔥 يلا على البوتاجاز`, 2600);
      await wait(400); if (tok !== flow) return;
      if (d.chop) chopStep(k, tok); else potPut(k, 2, tok);
    });
  }
  const cutters = () => { const L = []; ctx.others().forEach(o => { if (o.data?.on && (o.data.place || 'home') === 'home' && o.char.root.visible) L.push({ char: o.char, cut: o.data.cut, name: o.data.name }); }); return L; };
  function chopStep(k, tok) {
    const by = board.busyBy(cutters()); if (by) return toast(`${by.name || 'حبيبك'} بيستخدم اللوح دلوقتي 🔪 استنى دورك`, 2500);
    if (!ctx.fast) board.warm();
    goPose('kcounter', 'chop', async () => {
      ctx.setBusy(true);
      const r = ctx.fast ? { stars: 2 } : await board.start(k);
      ctx.setBusy(false);
      if (r.quit || tok !== flow) { ctx.goIdle(); toast('المكونات لسه في إيدك، كمّل وقت ما تحب 🔪', 2500); return; }
      setHold(`chop:${k}:${r.stars}`);
      ctx.goIdle();
      toast(r.stars ? `${'⭐'.repeat(r.stars)} قطّعت حلو! يلا على النار 🔥` : 'قطّعتهم على قدّك 😅 يلا على النار 🔥', 2300);
      await wait(350); if (tok !== flow) return;
      potPut(k, r.stars, tok);
    });
  }
  function potPut(k, q, tok) {
    const d = DISHES[k]; if (!d) return;
    if (ctx.burning && ctx.burning()) return toast('طفّوا الحريقة الأول 🔥');
    if (potState()) { toast('الحلة مشغولة دلوقتي ⏳'); return; }
    if (ctx.fast || !cook()) return potFast(k, q, tok);
    goPose('stove', 'cook', async () => {
      const S = fresh(k, q), t0 = now(), F = 4e9, r = await net.tx('kitchen/pot', cur => cur ? undefined : { dish: k, by: uid(), name: myName(), g: myG(), start: t0, ready: t0 + F, burn: t0 + F, q, st: 0, s: pack(S), t0 });
      if (!alive(tok, 'cook')) return; if (!r.committed) { toast('في حد سبقك وحط حاجة على النار 😅'); ctx.goIdle(); return; }
      setHold(null); ctx.story && ctx.story.count && ctx.story.count('cook'); session(S, tok);
    });
  }
  // الوقفة على البوتاجاز: من أول لفّة المفتاح لحد الغرف
  let lastSave = null;
  const potSaved = S => { if (!pot) return; const t = now(), f = forecast(S), x = { ready: t + Math.round(f.ready * 1000), burn: t + Math.round(f.burn * 1000), s: pack(S), t0: t }; lastSave = x.s; net.update('kitchen/pot', x); };
  async function session(S, tok) {
    const C = ctx.chores(), M = C.cook(); M.arg = { S }; lastSave = ''; ctx.publish({ chr: C.first('cook', 'cook', 'stove') }); ctx.setBusy(true); const r = await C.start('cook'); ctx.setBusy(false); if (me().mode === 'cook') ctx.goIdle(); lastSave = null;
    if (r.served) {
      const k = S.k, d = DISHES[k]; await net.set('kitchen/pot', null); setHold(`plate:${k}:${r.q}:0:${(r.g ?? 1).toFixed(1)}`); if (ctx.did) { ctx.did('plate'); ctx.did('cook'); }
      ctx.reward({ coins: 25 + r.q * 5, xp: 25 }, `${d.ic} ال${d.n} في الطبق! +${25 + r.q * 5} ج`); ctx.completeTask('cook');
      setTimeout(() => toast(K.fr ? 'حطه على السفرة عشان تاكلوا، أو كُله انت 🍽️' : mate() ? 'روح لحبيبك ودوس عليه عشان تأكّله 🥄❤️ أو حطه على السفرة' : 'كُله انت، أو حطه على السفرة 🍽️', 3500), 1800); return;
    }
    const n = r.S || M.state(); if (!n) return;
    if (n.i === 0 && !Object.keys(n.f).length && !n.oil && !n.wat) { await net.set('kitchen/pot', null); setHold(DISHES[n.k].chop ? `chop:${n.k}:${n.q}` : 'ingr:' + n.k); return toast('المكونات في إيدك، كمّل وقت ما تحب 🍳', 2300); }
    lastSave = ''; potSaved(n); lastSave = null; const f = forecast(n);
    if (burnt(n)) toast('الأكل اتحرق 💨 ارميه من على البوتاجاز', 3000); else if (n.a > .5) toast(f.ready < 9e4 && f.ready > 0 ? `سبتها على النار، هتستوي بعد ${Math.ceil(f.ready)} ثانية. متتأخرش عشان متتحرقش 🔥` : 'النار والعة على الأكل، متسيبهاش كتير 🔥', 3500);
  }
  function resume(tok) {
    if (!pot) return; const by = cooker(); if (by) return toast(`${by.name || 'حبيبك'} على البوتاجاز دلوقتي 🍳`);
    goPose('stove', 'cook', async () => { await wait(350); if (!alive(tok, 'cook')) return; if (!pot || potState() === 'burnt' || cooker()) return ctx.goIdle(); const S = cook().state() || unpack(pot.s) || legacy(); session(S, tok); });
  }
  // أكل اتحط من نسخة قديمة: كأنه وصل لآخره
  const legacy = () => { const S = fresh(pot.dish, pot.q || 2); S.i = offAt(S.k); S.a = 1.9; S.T = 1; S.sa = .8; S.oil = 1; RAW(S); return S; }, RAW = S => { const L = { eggs: ['egg'], fries: ['potato'], pasta: ['onion', 'tomato', 'pasta'], molokhia: ['chicken', 'leaf'], soup: ['onion', 'potato'], koshary: ['rice'] }[S.k] || []; L.forEach(k => { S.f[k] = [1, 1, 0]; }); if (S.k === 'eggs') S.eg = 2; if (['molokhia', 'soup'].includes(S.k)) S.wat = S.w0 = .8; if (S.k === 'pasta') { S.w0 = 1; S.wat = .2; } };
  function potFast(k, q, tok) {
    const d = DISHES[k]; if (!d) return;
    if (potState()) { toast('الحلة مشغولة دلوقتي ⏳'); return; }
    goPose('stove', 'cook', async () => {
      sfx('switch', { at: at('stove'), vol: .5 });
      await wait(2200); if (!alive(tok, 'cook')) return;
      const t0 = now();
      const r = await net.tx('kitchen/pot', cur => cur ? undefined : { dish: k, by: uid(), name: myName(), g: myG(), start: t0, ready: t0 + d.cook * 1000 * SP, burn: t0 + (d.cook * 1000 + GRACE) * SP, q, st: 0 });
      if (!r.committed) { toast('في حد سبقك وحط حاجة على النار 😅'); ctx.goIdle(); return; }
      setHold(null);
      ctx.goIdle();
      toast(`${d.ic} ال${d.n} على النار! هيستوي بعد ${d.cook} ثانية، متنساهوش عشان ميتحرقش 🔥`, 3500);
      ctx.story && ctx.story.count && ctx.story.count('cook');
    });
  }
  function stir(tok) {
    if (!pot || potState() === 'burnt') return; if (!ctx.fast && cook()) return resume(tok);
    goPose('stove', 'cook', async () => {
      await wait(2600); if (!alive(tok, 'cook')) return;
      let added = false;
      await net.tx('kitchen/pot', cur => { if (!cur || now() >= cur.burn) return undefined; if ((cur.st || 0) >= 3) return undefined; added = true; return { ...cur, st: (cur.st || 0) + 1, burn: cur.burn + 15000 }; });
      ctx.goIdle();
      toast(added ? 'قلّبت الأكل 🥄 كده يستحمل ربع دقيقة زيادة' : 'الأكل متقلّب كفاية 👌', 2200);
    });
  }
  function plateUp(tok) {
    if (!ctx.fast && cook()) return resume(tok);
    if (potState() !== 'ready') return toast(potState() === 'cooking' ? `لسه ${secsLeft()} ثانية ⏳` : 'مفيش أكل جاهز');
    const h = hold(); if (h) return toast('إيدك مشغولة، خلّص اللي معاك الأول ✋');
    goPose('stove', 'cook', async () => {
      sfx('cutlery', { at: at('stove') });
      await wait(1600); if (!alive(tok, 'cook')) return;
      let got = null;
      const r = await net.tx('kitchen/pot', cur => { if (!cur || now() < cur.ready || now() >= cur.burn) return undefined; got = cur; return null; });
      if (!r.committed || !got) { ctx.goIdle(); toast('الأكل مش جاهز أو حد غرفه 🤷'); return; }
      const d = DISHES[got.dish];
      setHold(`plate:${got.dish}:${got.q || 0}:0`); if (ctx.did) { ctx.did('plate'); ctx.did('cook'); }
      ctx.goIdle();
      sfx('success');
      ctx.reward({ coins: 25 + (got.q || 0) * 5, xp: 25 }, `${d.ic} ال${d.n} في الطبق! +${25 + (got.q || 0) * 5} ج`);
      ctx.completeTask('cook');
      setTimeout(() => toast(K.fr ? 'حطه على السفرة عشان تاكلوا، أو كُله انت 🍽️' : mate() ? `روح لحبيبك ودوس عليه عشان تأكّله 🥄❤️ أو حطه على السفرة` : 'كُله انت، أو حطه على السفرة 🍽️', 3500), 1800);
    });
  }
  function trash(tok) {
    goPose('stove', 'cook', async () => {
      await wait(1500); if (!alive(tok, 'cook')) return;
      await net.tx('kitchen/pot', cur => cur && now() >= cur.burn ? null : undefined); setTimeout(() => !pot && toast('اطفي النار دايماً قبل ما تسيب البوتاجاز 🔥', 2500), 2600);
      sfx('squash', { at: at('stove'), vol: .5 });
      ctx.goIdle(); toast('رميت المحروق 🗑️ المرة الجاية خلّي بالك 😅');
    });
  }
  function brew(k, tok) {
    const dr = DRINKS[k]; if (hold()) return toast('إيدك مشغولة ✋');
    const S = ctx.shop();
    if (S && S.missing(k).length) return toast(`خلص ال${k === 'tea' ? 'شاي' : 'بن'} ${S.missTxt(k)} 🛒 اطلبوا من السوبرماركت`, 3000);
    goPose('stove', 'brew', async () => {
      await wait(dr.t * 1000); if (!alive(tok, 'brew')) return;
      if (S && !(await S.use(k))) { ctx.goIdle(); return toast('خلص 🛒'); }
      sfx('pour', { at: at('stove') });
      await wait(900); if (!alive(tok, 'brew')) return;
      setHold('cup:' + k);
      ctx.goIdle();
      toast(mate() ? `${dr.ic} ال${dr.n} جاهز! دوس على حبيبك عشان تديهوله` : `${dr.ic} ال${dr.n} جاهز!`, 2800);
    });
  }
  function makeBottle(tok) {
    if (hold()) return toast('إيدك مشغولة ✋');
    const S = ctx.shop();
    if (S && S.missing('bottle').length) return toast('خلص اللبن 🍼 اطلبوا لبن أطفال من السوبرماركت 🛒', 3000);
    goPose('stove', 'brew', async () => {
      await wait(5000); if (!alive(tok, 'brew')) return;
      if (S && !(await S.use('bottle'))) { ctx.goIdle(); return toast('خلص اللبن 🛒'); }
      sfx('pour', { at: at('stove') });
      setHold('bottle');
      ctx.goIdle();
      const b = baby();
      toast(`🍼 الببرونة دافية وجاهزة، روح رضّع ${b ? b.name : 'النونة'}`, 2800);
    });
  }
  // الطبق بيتساب في الحوض وبيتكوّم مع اللي قبله (house.js)
  function leavePlate(tok) {
    const it = I.ksink, sp = it.spots[0];
    ctx.walkTo(sp.ax, sp.az, async () => { const m = me(); m.face(it.x, it.z); m.act('take'); ctx.publish({ act: 'take', obj: null, face: [it.x, it.z] }); await wait(900); if (!alive(tok, 'take')) return; setHold(null); ctx.goIdle(); sfx('cutlery', { at: at('ksink') }); ctx.did('plate'); });
  }
  function washPlate(tok) {
    goPose('ksink', 'dishes', async () => {
      await wait(4200); if (!alive(tok, 'dishes')) return;
      setHold(null);
      ctx.goIdle();
      ctx.reward({ xp: 6 }, 'الطبق نضف ✨');
      ctx.completeByAct('dishes', 'ksink');
    });
  }
  function toTable(tok) {
    const h = hold(); if (!h || h.t !== 'plate') return;
    if (table) return toast('في أكل على السفرة أصلاً 🍽️');
    const tb = I.table, sp = tb.spots[0];
    ctx.walkTo(sp.ax, sp.az, async () => {
      me().face(tb.x, tb.z); me().act('give'); ctx.publish({ act: 'give', obj: null, face: [tb.x, tb.z] });
      sfx('cutlery', { at: { x: tb.x, z: tb.z } });
      await wait(1200); if (!alive(tok, 'give')) return;
      const r = await net.tx('kitchen/table', cur => cur ? undefined : { dish: h.d, by: uid(), name: myName(), g: myG(), q: h.q, n: K.fr ? 6 : 2, gr: h.g || 1, t: now() });
      ctx.goIdle();
      if (!r.committed) return toast('السفرة عليها أكل 🍽️');
      setHold(null);
      toast('الأكل على السفرة 🍽️ اقعدوا اتغدّوا سوا!', 3000);
    });
  }
  // لما تقعد على السفرة وعليها أكل: الطبق قدامك وبتاكل منه لقمة لقمة لحد ما يخلص (نسخة 232)
  const setDn = v => ctx.publish({ dn: v || null });
  function onDine() {
    const tok = ++flow, P = ctx.fast ? 260 : PER * 1000, step = ctx.fast ? 300 : 2300;
    setTimeout(async () => {
      if (!alive(tok, 'dine') || !table) return;
      let got = null; const seat = 's' + (st().sp || 0);
      const r = await net.tx('kitchen/table', cur => { if (!cur || !(cur.n > 0)) return undefined; got = cur; return cur.n > 1 ? { ...cur, n: cur.n - 1, ...(K.fr ? { e: { ...(cur.e || {}), [seat]: 1 } } : {}) } : null; });
      if (!r.committed || !got) return;
      const d = DISHES[got.dish], base = `${got.dish}:${got.gr || 1}:${got.q || 0}:`; let b = 0;
      const back = () => {   // قام قبل ما يخلص: لو لسه في الأول الطبق بيفضل على السفرة، وإلا شبع على قد اللي أكله
        if (st().dn) setDn(null); if (b <= 2) return net.tx('kitchen/table', cur => cur ? (cur.dish === got.dish ? { ...cur, n: cur.n + 1, ...(K.fr && cur.e ? { e: Object.fromEntries(Object.entries(cur.e).filter(([k]) => k !== seat)) } : {}) } : undefined) : { ...got, n: 1 });
        addFood(uid(), Math.round((d.h + (got.q || 0) * 3) * (b - 1) / NB));
      };
      if (!alive(tok, 'dine')) return back();
      setDn(base + 0);
      const bite = () => {
        if (!alive(tok, 'dine')) return back();
        b++; setDn(base + b); if (b <= NB) return setTimeout(bite, P);
        addFood(uid(), d.h + (got.q || 0) * 3);
        ctx.ate && ctx.ate(got.dish, { by: got.by === uid() ? null : got.name, old: now() - (got.t || 0) > 8 * 3600e3 });
        ctx.flyEmoji(me(), '😋');
        toast(`يا سلام على ال${d.n} ${d.ic} تسلم إيد ${got.by === uid() ? 'نفسك 😄' : got.name}`, 3000);
        ctx.reward({ xp: 10, love: got.by === uid() ? 0 : 2 });
        const p = mate();
        if (p && p.data.act === 'dine') mem(`table_${day()}_${got.dish}`, `${got.name} ${vf(got.g, 'عمل', 'عملت')} ${d.n} واتغدّينا سوا على السفرة 🍽️❤️`);
      };
      setTimeout(bite, ctx.fast ? 50 : 900);
    }, step);
  }
  function eatSelf() {
    const h = hold(); if (!h || h.t !== 'plate') return;
    const tok = ++flow, d = DISHES[h.d];
    const m = me();
    if (!SEAT.includes(m.mode)) { ctx.cancelTimed(); m.act('eat'); }
    m.tag.emo.textContent = '😋';
    ctx.publish({ act: SEAT.includes(m.mode) ? st().act : 'eat', obj: SEAT.includes(m.mode) ? st().obj : null });
    let b = h.b;
    // كل دورة معلقة ثانيتين (m.t): بتغرف وهي تحت، وبتوصل البُق في النص
    const bite = () => {
      if (tok !== flow) return;
      b += .5; sfx(h.d === 'fries' ? 'stGrass' : 'cutlery', { at: m.pos, vol: .6 }); setTimeout(() => tok === flow && sfx('crunch', { at: m.pos }), 850 * SP);
      if (b < BITES) { setHold(`plate:${h.d}:${h.q}:${b}:${h.g}`); setTimeout(bite, 2000 * SP); return; }
      setHold(`plate:${h.d}:${h.q}:${BITES - .02}:${h.g}`);
      setTimeout(() => { if (tok !== flow) return; setHold('empty:' + h.d);
        addFood(uid(), d.h + h.q * 3); ctx.ate && ctx.ate(h.d, {});
        if (m.mode === 'eat') ctx.goIdle();
        ctx.bubble(m, `يا سلام على ال${d.n} 😋`);
        setTimeout(() => toast('الطبق فاضي، ودّيه الحوض 🧽', 2500), 1500); }, 1100 * SP);
    };
    setTimeout(bite, ctx.fast ? 100 : ((1.75 - (m.t || 0) % 2 + 2) % 2) * 1000);
  }
  function drinkSelf(k, from) {
    const dr = DRINKS[k]; if (!dr) return;
    const tok = ++flow, m = me();
    setHold('cup:' + k);
    const seated = SEAT.includes(m.mode) || LYING.includes(m.mode);
    if (!seated) { ctx.cancelTimed(); m.act('drink'); ctx.publish({ act: 'drink', obj: null }); }
    m.tag.emo.textContent = dr.ic;
    m._sipping = true;
    if (seated) [1500, 4000].forEach(ms => setTimeout(() => tok === flow && sfx('gulp', { at: m.pos }), ms));
    setTimeout(() => {
      if (tok !== flow) return;
      setHold(null); m._sipping = false;
      if (m.mode === 'drink') ctx.goIdle(); else m.tag.emo.textContent = ctx.emo(m.mode);
      addFood(uid(), dr.h); ctx.drank && ctx.drank(k, from);
      ctx.bubble(m, from ? `تسلم إيدك يا ${from} ❤️ أحلى ${dr.n}` : `${dr.n} حلو ${dr.ic}`);
      if (from) ctx.flyEmoji(m, '❤️');
    }, 6500);
  }
  // نقف قدام حبيبك (حتى لو قاعد)
  function frontOf(pc) {
    const y = pc.yaw, bx = pc.pose ? pc.pose.backX : pc.pos.x, bz = pc.pose ? pc.pose.backZ : pc.pos.z;
    // قاعد: أقرب مكان فاضي قدامه، وعلى جنب ركبه سنة
    if (pc.pose && !LYING.includes(pc.mode)) { let b = null, bs = 9; for (const r of [.64, .7, .76, .84, .94]) for (const a of [.42, -.42, .6, -.6, .25, -.25, 0]) { const x = pc.pos.x + Math.sin(y + a) * r, z = pc.pos.z + Math.cos(y + a) * r; if (!ctx.grid().freeAt(x, z)) continue; const s = Math.abs(r - .72) * 3 + Math.abs(Math.abs(a) - .42) + .12 * Math.hypot(x - me().pos.x, z - me().pos.z); if (s < bs) { bs = s; b = { x, z }; } } if (b) return b; }
    const cands = [[pc.pos.x + Math.sin(y) * .62, pc.pos.z + Math.cos(y) * .62], [bx, bz], [pc.pos.x + Math.cos(y) * .6, pc.pos.z - Math.sin(y) * .6], [pc.pos.x - Math.cos(y) * .6, pc.pos.z + Math.sin(y) * .6]];
    for (const c of cands) if (ctx.grid().freeAt(c[0], c[1])) return { x: c[0], z: c[1] };
    const f = ctx.grid().nearestFree(pc.pos.x, pc.pos.z, 2);
    return f ? { x: f[0], z: f[1] } : { x: bx, z: bz };
  }
  function feedMate(tok) {
    const p = mate(), h = hold();
    if (!p) return toast('حبيبك مش هنا دلوقتي 💔');
    if (!h || h.t !== 'plate') return;
    const pc = p.char, d = DISHES[h.d], f = frontOf(pc);
    ctx.walkTo(f.x, f.z, () => {
      const m = me();
      m.face(pc.pos.x, pc.pos.z); m.act('feedp'); m.tag.emo.textContent = '🥄';
      ctx.publish({ act: 'feedp', obj: null, face: [pc.pos.x, pc.pos.z] });
      const cv = window.__careV ?? Math.floor(Math.random() * 3), nb = Math.ceil(BITES - h.b), per = FEED.per(cv) * 1000, t0 = performance.now() + 120;
      net.event(p.uid, { type: 'feedme', dish: h.d, name: myName(), g: myG(), x: m.pos.x, z: m.pos.z, n: nb, v: cv });
      care.start('feed', { a: uid(), b: p.uid, x: m.pos.x, z: m.pos.z, n: nb, h: h.d, v: cv });
      let b = h.b;
      const bite = () => {
        if (!alive(tok, 'feedp')) return;
        if (pc.path && pc.path.length || !SEAT.includes(p.data.act) && ['walk', 'swim'].includes(p.data.act)) { care.stop(); return ctx.goIdle(); }   // مشي وسابك: الباقي في الطبق
        b++; sfx('crunch', { at: pc.pos });
        if (b < BITES) setTimeout(() => alive(tok, 'feedp') && sfx('cutlery', { at: m.pos }), per * .55);
        ctx.flyEmoji(pc, b % 2 ? '❤️' : '😋');
        if (b < BITES) { setHold(`plate:${h.d}:${h.q}:${b}:${h.g}`); setTimeout(bite, per); return; }
        setHold('empty:' + h.d);
        addFood(p.uid, d.h + h.q * 3 + 5);
        setTimeout(() => { if (alive(tok, 'feedp')) ctx.goIdle(); }, Math.max(0, t0 + care.len({ k: 'feed', v: cv, n: nb }) * 1000 - performance.now()));
        ctx.reward({ love: 4, xp: 15 }, `${p.data.name} ${vf(p.data.g, 'شبع', 'شبعت')} من إيدك 🥄❤️`);
        mem(`feed_${day()}_${uid()}_${h.d}`, `${myName()} ${vf(myG(), 'عمل', 'عملت')} ${d.n} لـ${p.data.name} ${vf(myG(), 'وأكّل', 'وأكّلت')}${pron(p.data.g)} بإيد${pron(myG())} 🥄❤️`);
        ctx.story && ctx.story.count && ctx.story.count('feed');
      };
      setTimeout(() => alive(tok, 'feedp') && sfx('cutlery', { at: m.pos }), 500); setTimeout(bite, 120 + (FEED.t0 + FEED.in(cv)) * 1000);
    });
  }
  function giveDrink(tok) {
    const p = mate(), h = hold();
    if (!p) return toast('حبيبك مش هنا دلوقتي 💔');
    if (!h || h.t !== 'cup') return;
    const pc = p.char, dr = DRINKS[h.d], f = frontOf(pc);
    ctx.walkTo(f.x, f.z, async () => {
      const m = me();
      m.face(pc.pos.x, pc.pos.z); m.act('give'); ctx.publish({ act: 'give', obj: null, face: [pc.pos.x, pc.pos.z] });
      care.start('give', { a: uid(), b: p.uid, x: m.pos.x, z: m.pos.z, h: h.d });
      await wait(120 + GIVE.pass * 1000); if (!alive(tok, 'give')) return care.stop();
      setHold(null);
      net.event(p.uid, { type: 'drink', k: h.d, name: myName(), g: myG() });
      setTimeout(() => { if (alive(tok, 'give')) ctx.goIdle(); }, (GIVE.a - GIVE.pass) * 1000);
      ctx.reward({ love: 2, xp: 8 });
      mem(`${h.d}_${day()}_${uid()}`, `${myName()} ${vf(myG(), 'عمل', 'عملت')} ${dr.n} لـ${p.data.name} ${dr.ic}`);
    });
  }
  function coverMate(tok) {
    const p = mate(); if (!p) return;
    const pc = p.char;
    if (!LYING.includes(pc.mode)) return toast(`${p.data.name} مش ${vf(p.data.g, 'نايم', 'نايمة')}`);
    const sp = care.spot(pc, ctx.grid(), me().pos) || { x: pc.pose ? pc.pose.backX : pc.pos.x, z: pc.pose ? pc.pose.backZ : pc.pos.z, mv: 0 };
    ctx.walkTo(sp.x, sp.z, async () => {
      const m = me();
      m.face(pc.pos.x, pc.pos.z); m.act('give'); ctx.publish({ act: 'give', obj: null, face: [pc.pos.x, pc.pos.z] });
      care.start('cover', { a: uid(), b: p.uid, x: m.pos.x, z: m.pos.z, mv: sp.mv || 0 });
      setTimeout(() => alive(tok, 'give') && sfx('blanket', { at: pc.pos }), 750);
      await wait(120 + COVER.on * 1000); if (!alive(tok, 'give')) return care.stop();
      pc._covLocal = performance.now();
      net.event(p.uid, { type: 'cover', name: myName(), g: myG() });
      setTimeout(() => { if (alive(tok, 'give')) ctx.goIdle(); }, (COVER.end - COVER.on) * 1000);
      ctx.flyEmoji(pc, '❤️');
      ctx.reward({ love: 2, xp: 6 });
      mem(`cover_${day()}_${uid()}`, `${myName()} ${vf(myG(), 'غطّى', 'غطّت')} ${p.data.name} وهو${p.data.g === 'f' ? 'ي' : ''} ${vf(p.data.g, 'نايم', 'نايمة')} 🛏️❤️`);
    });
  }
  // الحاجات اللي بتيجي من حبيبك
  function onEvent(ev) {
    const m = me();
    if (ev.type === 'feedme') {
      const d = DISHES[ev.dish]; if (!d) return true;
      const seated = SEAT.includes(m.mode) || LYING.includes(m.mode);
      if (!seated && m.mode !== 'walk') { ctx.cancelTimed(); m.clearPose(); m.path = []; m.face(ev.x, ev.z); m.act('eat'); ctx.publish({ act: 'eat', obj: null, face: [ev.x, ev.z] }); }
      m.tag.emo.textContent = '😋';
      toast(`${ev.name} ${vf(ev.g, 'بيأكّلك', 'بتأكّلك')} ${d.n} بإيد${pron(ev.g)} 🥄❤️`, 3500);
      const nb = ev.n || BITES, cv = ev.v | 0, end = care.len({ k: 'feed', v: cv, n: nb }) * 1000;
      for (let i = 0; i < nb; i++) setTimeout(() => { sfx('crunch', { at: m.pos }); ctx.flyEmoji(m, i % 2 ? '😋' : '❤️'); }, (FEED.t0 + i * FEED.per(cv) + FEED.in(cv)) * 1000);
      setTimeout(() => { if (m.mode === 'eat') ctx.goIdle(); else m.tag.emo.textContent = ctx.emo(m.mode); ctx.bubble(m, `تسلم إيدك يا ${ev.name} 😋❤️`); ctx.ate && ctx.ate(ev.dish, { by: ev.name, uid: ev.from }); }, end);
      return true;
    }
    if (ev.type === 'drink') { toast(`${ev.name} ${vf(ev.g, 'عملّك', 'عملتلك')} ${DRINKS[ev.k]?.n} ${DRINKS[ev.k]?.ic}❤️`, 3000); drinkSelf(ev.k, ev.name); return true; }
    if (ev.type === 'cover') {
      if (!LYING.includes(m.mode)) return true;
      ctx.publish({ cov: 1 }); sfx('blanket', { at: m.pos }); ctx.covered && ctx.covered(ev.name);
      toast(`${ev.name} ${vf(ev.g, 'غطّاك', 'غطّتك')} وانت نايم 🛏️❤️`, 3500);
      return true;
    }
    return false;
  }
  function holdBtn(k) {
    const h = hold(); if (!h) return;
    const tok = ++flow;
    sfx('click');
    if (k === 'next') { if (h.t === 'ingr') { if (DISHES[h.d].chop) chopStep(h.d, tok); else potPut(h.d, 2, tok); } else if (h.t === 'chop') potPut(h.d, h.q, tok); return; }
    if (k === 'back') { setHold(null); sfx('latch', { at: at('fridge'), vol: .5 }); toast('رجّعت المكونات 🧊'); return; }
    if (k === 'feed') return feedMate(tok);
    if (k === 'give') return giveDrink(tok);
    if (k === 'eat') return eatSelf();
    if (k === 'sip') return drinkSelf(h.d);
    if (k === 'table') return toTable(tok);
    if (k === 'sink') return washPlate(tok);
    if (k === 'baby') return ctx.babyAct('feed');
    if (k === 'drop') { if (h && h.t === 'empty' && ctx.did) return leavePlate(tok); setHold(null); toast('سبته 👌'); }
  }
  // الببرونة للنونة (بيناديها baby.js)
  const hasBottle = () => st().hold === 'bottle';
  function useBottle() {
    if (!hasBottle()) return false;
    setHold(null);
    const b = ctx.baby();
    mem(`bottle_${day()}_${uid()}`, `${myName()} ${vf(myG(), 'حضّر', 'حضّرت')} ببرونة دافية لـ${b ? b.name : 'النونة'} 🍼`);
    return true;
  }

  /* =================== شريط اللي في إيدك =================== */
  const bar = document.createElement('div'); bar.id = 'holdbar'; bar.className = 'holdbar hide'; document.body.appendChild(bar);
  bar.addEventListener('click', e => { const b = e.target.closest('button[data-h]'); if (b) holdBtn(b.dataset.h); });
  function drawBar() {
    const h = hold(), p = mate(), b = baby();
    const sig = [st().hold, p && p.data.name, b && b.name, ctx.place(), !!table].join('|');
    if (sig === barSig) return; barSig = sig;
    if (!h || ctx.place() !== 'home') { bar.classList.add('hide'); return; }
    const d = DISHES[h.d], dr = DRINKS[h.d], nm = p ? esc(p.data.name) : '';
    let title = '', btns = [];
    if (h.t === 'ingr') { title = `${d.ing.join('')} مكونات ال${d.n}`; btns = [['next', d.chop ? '🔪 قطّعهم' : '🔥 على النار'], ['back', '↩️ رجّعهم']]; }
    else if (h.t === 'chop') { title = `🔪 ${d.n} متقطّعة`; btns = [['next', '🔥 على النار'], ['back', '↩️ رجّعهم']]; }
    else if (h.t === 'plate') { title = `${d.ic} طبق ${d.n}`; btns = [...(p ? [['feed', `🥄 أكّل ${nm}`]] : []), ['eat', '😋 كُله انت'], ...(table ? [] : [['table', '🍽️ على السفرة']])]; }
    else if (h.t === 'empty') { title = '🍽️ طبق فاضي'; btns = [['sink', '🧽 اغسله'], ['drop', '✋ سيبه في الحوض']]; }
    else if (h.t === 'cup') { title = `${dr.ic} ${dr.n}`; btns = [...(p ? [['give', `${dr.ic} ودّيه لـ${nm}`]] : []), ['sip', '😋 اشربه انت']]; }
    else if (h.t === 'bottle') { title = '🍼 ببرونة دافية'; btns = [...(b ? [['baby', `🍼 رضّع ${esc(b.name)}`]] : []), ['drop', '✋ سيبها']]; }
    else { bar.classList.add('hide'); return; }
    bar.innerHTML = `<b>${title}</b><div>${btns.map(([k, l]) => `<button data-h="${k}">${l}</button>`).join('')}</div>`;
    bar.classList.remove('hide');
  }

  /* =================== الشكل: الحاجات في الإيد =================== */
  const MATS = {};
  const mat = (c, o = {}) => MATS[c + JSON.stringify(o)] || (MATS[c + JSON.stringify(o)] = new THREE.MeshStandardMaterial({ color: c, roughness: .55, ...o }));
  const G = {
    plate: new THREE.CylinderGeometry(.15, .11, .022, 22), mound: new THREE.SphereGeometry(.1, 14, 8), soup: new THREE.CylinderGeometry(.108, .062, .062, 24, 1, true), liq: new THREE.CircleGeometry(.1, 24), bit: new THREE.SphereGeometry(.022, 6, 5),
    bowl: new THREE.CylinderGeometry(.12, .085, .085, 16), cube: new THREE.BoxGeometry(.03, .03, .03),
    glass: new THREE.CylinderGeometry(.032, .025, .1, 12), tea: new THREE.CylinderGeometry(.029, .023, .075, 12),
    cup: new THREE.CylinderGeometry(.042, .032, .065, 14), top: new THREE.CircleGeometry(.038, 14), handle: new THREE.TorusGeometry(.022, .006, 6, 10, Math.PI),
    bottle: new THREE.CylinderGeometry(.034, .034, .13, 12), nip: new THREE.ConeGeometry(.02, .05, 10), ring: new THREE.CylinderGeometry(.037, .037, .022, 12),
    spoonH: new THREE.BoxGeometry(.012, .006, .12), spoonB: new THREE.SphereGeometry(.02, 8, 6), smear: new THREE.CircleGeometry(.07, 12),
  };
  const shad = g => { g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
  const REAL = new Set(['eggs', 'fries', 'pasta', 'molokhia', 'soup', 'koshary']), kill = e => { scene.remove(e.obj); e.obj.userData.dispose && e.obj.userData.dispose(); if (e.spoon) { scene.remove(e.spoon); e.spoon.userData.dispose && e.spoon.userData.dispose(); } };
  function makeProp(h) {
    if (h.t === 'lbasket') return basket(1);   // سبت الغسيل (نسخة 213)
    const g = new THREE.Group(), white = mat('#f7f5f0', { roughness: .3 });
    if (h.t === 'empty') return emptyPlate(h.d || '');
    if ((h.t === 'ingr' || h.t === 'chop') && REAL.has(h.d)) return rawBowl(h.d, h.t === 'chop', board.whole);
    if (h.t === 'plate' && REAL.has(h.d)) { const p = plated(h.d, { g: h.g || 1 }); p.userData.eat = 1; return p; }
    if (h.t === 'plate') {
      g.add(new THREE.Mesh(G.plate, white));
      if (h.d === 'grill') { const k = grillPlate(); k.children[0].userData.keep = 1; g.add(k); g.userData.bits = k.children.slice(1); return shad(g); }
      const d = DISHES[h.d] || DISHES.pasta, mo = new THREE.Mesh(G.mound, mat(d.food, { roughness: .7 })); mo.scale.set(1, .42, 1); mo.position.y = .012; g.add(mo); g.userData.mound = mo;
    } else if (h.t === 'ingr' || h.t === 'chop') {
      const d = DISHES[h.d] || DISHES.pasta;
      g.add(new THREE.Mesh(G.bowl, mat('#d9d3c7', { roughness: .4 })));
      const pc = h.t === 'chop' && board.pieces(h.d, h.q, 22); if (pc) { pc.children.forEach(m => { const [a, u, b] = m.userData.k; m.position.set(a * .068, .036 + u * .03, b * .068); }); g.add(pc); return shad(g); }   // نفس شكل اللي قطّعته
      const n = h.t === 'chop' ? 10 : d.raw.length;
      for (let i = 0; i < n; i++) {
        const c = d.raw[i % d.raw.length], m = new THREE.Mesh(h.t === 'chop' ? G.cube : G.mound, mat(c, { roughness: .6 }));
        const a = i * 2.4;
        if (h.t === 'chop') m.position.set(Math.cos(a) * .05, .05 + (i % 3) * .012, Math.sin(a) * .05);
        else { m.scale.setScalar(.42); m.position.set(Math.cos(a) * .045, .07, Math.sin(a) * .045); }
        m.rotation.set(a, a * .7, 0); g.add(m);
      }
    } else if (h.t === 'cup' && h.d === 'tea') {
      const gl = new THREE.Mesh(G.glass, mat('#ffffff', { transparent: true, opacity: .35, roughness: .05, metalness: .1 })); gl.position.y = .05;
      const tq = new THREE.Mesh(G.tea, mat('#8e330c', { roughness: .2 })); tq.position.y = .043;
      g.add(tq, gl);
    } else if (h.t === 'cup') {
      const c = new THREE.Mesh(G.cup, white); c.position.y = .033;
      const t = new THREE.Mesh(G.top, mat('#3a2213', { roughness: .3 })); t.rotation.x = -Math.PI / 2; t.position.y = .064;
      const hd = new THREE.Mesh(G.handle, white); hd.position.set(.043, .035, 0); hd.rotation.z = -Math.PI / 2;
      g.add(c, t, hd);
    } else if (h.t === 'bottle') {
      const b = new THREE.Mesh(G.bottle, mat('#fbfbf6', { transparent: true, opacity: .9, roughness: .25 })); b.position.y = .065;
      const r = new THREE.Mesh(G.ring, mat('#7fc4ff')); r.position.y = .135;
      const n = new THREE.Mesh(G.nip, mat('#e6b48a', { roughness: .6 })); n.position.y = .17;
      g.add(b, r, n);
    } else if (ctx.extraProp) { const x = ctx.extraProp(h); if (x) g.add(x); }
    return shad(g);
  }
  function makeSpoon(wood) {
    const g = new THREE.Group(), m = wood ? mat('#a8743f', { roughness: .8 }) : mat('#c9ccd0', { metalness: .85, roughness: .25 });
    const hd = new THREE.Mesh(G.spoonH, m); hd.position.z = .06;
    const bw = new THREE.Mesh(G.spoonB, m); bw.scale.set(1, .35, 1.3); bw.position.z = .13;
    if (wood) { hd.scale.set(1.6, 1.6, 2.2); hd.position.z = .1; bw.scale.set(1.3, .4, 1.5); bw.position.z = .22; }
    g.add(hd, bw); return g;
  }
  let armErr = 0;
  const props = new Map();   // char -> {key, obj, spoon}
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion(), _up = new THREE.Vector3(0, 1, 0);
  function bonesOf(c) {
    if (!c.model) return null;
    if (c._kbM === c.model) return c._kb;
    const g = n => c.model.getObjectByName(n);
    c._kbM = c.model;
    c._kb = { L: g('Bip01_L_Hand'), R: g('Bip01_R_Hand'), neck: g('Bip01_Neck'), lf: g('Bip01_L_Foot'), rf: g('Bip01_R_Foot') };
    if (!c._kb.L || !c._kb.R) c._kb = null;
    return c._kb;
  }
  const BOTH = new Set(['plate', 'empty', 'ingr', 'chop', 'box', 'bag']);
  const _n = new THREE.Vector3(), _l = new THREE.Vector3(), _f = new THREE.Vector3(), _t = new THREE.Vector3(), _t2 = new THREE.Vector3(), _pl = new THREE.Vector3(), _pr = new THREE.Vector3();
  const neckOf = c => { const b = c.model && (c._kn !== undefined ? c._kn : (c._kn = c.model.getObjectByName('Bip01_Neck') || null)); return b ? b.getWorldPosition(_n) : null; };
  const mouthOf = (c, out) => { const b = c.model && c.model.getObjectByName('Bip01_Head'); if (!b) return null; b.getWorldPosition(out); return out.add(_t2.set(Math.sin(c.yaw) * .115, .015, Math.cos(c.yaw) * .115)); };
  // نقطة قدام الشخصية: قدام (fw) وشمال (lf) وتحت الرقبة (dn)
  const front = (out, fw, lf, dn) => out.copy(_n).addScaledVector(_f, fw).addScaledVector(_l, lf).add(_t2.set(0, -dn, 0));
  const pole = (side, up = -.5) => new THREE.Vector3().copy(_l).multiplyScalar(side === 'L' ? .7 : -.7).addScaledVector(_f, -.25).add(_t2.set(0, up, 0)).normalize();
  const near = c => { let best = null, bd = 1.3; for (const o of ctx.allChars()) { if (o === c || !o.root.visible) continue; const d = Math.hypot(o.pos.x - c.pos.x, o.pos.z - c.pos.z); if (d < bd) { bd = d; best = o; } } return best; };
  const WORK = new Set(['chop', 'cook', 'brew', 'take']);
  // الإيدين بتمسك الحاجة فعلاً (الحركات الجاهزة مفيهاش شيل، فبنحرّك الدراعين بنفسنا)
  function arms(c, h) {
    { const C = ctx.chores && ctx.chores(); if (C && C.owns(c)) return true; }
    if (!c.armIK || !c.rb || !c.model || !c.root.visible || LYING.includes(c.mode) || c.mode === 'walk' && !h && !c.carry) return false;
    if (!neckOf(c)) return false;
    _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw));
    const t = c.t || 0, m = c.mode;
    if (m === 'chop' && c.pose && chopHands(c, h, t)) return true;
    if (!h) {
      if (c.carry) { c.armIK('L', front(_pl, .3, .1, .47), pole('L')); c.armIK('R', front(_pr, .3, -.12, .44), pole('R')); return true; }
      if (WORK.has(m) && c.pose) {
        const k = m === 'chop' ? Math.max(0, Math.sin(t * 11)) * .06 : 0;
        if (m === 'cook' && world.pot) { world.pot.getWorldPosition(_t); _t.y += .14; _t.x += Math.cos(t * 4) * .05; _t.z += Math.sin(t * 4) * .05; c.armIK('R', _t, pole('R')); if (c.handTo) { c.handTo('R', _t.copy(_f).addScaledVector(_l, .55), _t2.set(0, -.55, 0).addScaledVector(_l, .7)); c.grip('R', .85); } c.armIK('L', front(_pl, .34, .27, .6), pole('L')); return true; }
        if (m === 'take') { c.grab('R', front(_pr, .54, -.12, .35 + Math.sin(t * 2) * .05), V3().copy(_f), V3().copy(_l).add(_t2.set(0, -.5, 0)), pole('R'), .4 + .3 * Math.sin(t * 2)); return true; }
        if (m === 'brew' && kettle && kettle.parent) {   // إيده على مسكة البراد
          const K = kettle.parent.localToWorld(V3().copy(kettle.position).add(_t2.set(0, .2, 0)));
          if (K.distanceTo(_n) < 1.1) { c.grab('R', K, V3().copy(_f).addScaledVector(_l, .5), V3().set(0, -1, 0), pole('R', -.2), .85); return true; }
        }
        c.grab('R', front(_pr, .47, -.1, .6 - k), V3().copy(_f).addScaledVector(_l, .4), V3().copy(_l).add(_t2.set(0, -.8, 0)), pole('R'), .8); c.grab('L', front(_pl, .47, .12, .62), V3().copy(_f).addScaledVector(_l, -.6), _t2.set(0, -1, 0), pole('L'), .45);
        return true;
      }
      if (m === 'push') { const k = (c.pushK || 0) * .18; c.armIK('L', front(_pl, .38 + k, .18, .3), pole('L', -.2)); c.armIK('R', front(_pr, .38 + k, -.18, .3), pole('R', -.2)); return true; }
      return false;
    }
    if (m === 'feedp' || ((m === 'eat' || c._eats) && BOTH.has(h.t))) {
      // الطبق على كف الشمال، والمعلقة رايحة جاية من الطبق للبُق (طرف المعلقة هو اللي بيوصل، مش الإيد)
      const C = front(_c, .3, .1, .5);
      c.grab('L', _pl.copy(C).add(_t2.set(0, -.034, 0)), _d1.copy(_f).multiplyScalar(.8).addScaledVector(_l, -.6), _t2.set(0, 1, 0), pole('L'), .06); h._c = C.clone();
      const who = m === 'feedp' ? near(c) : c, mo = who && mouthOf(who, _t);
      const s = Math.pow(Math.max(0, Math.sin(t * Math.PI)), .7), from = _pr.copy(C).addScaledVector(_l, -.09).addScaledVector(_f, -.02).add(_t2.set(0, .11, 0));
      const dir = _d2.set(0, -.75, 0).addScaledVector(_l, .55).addScaledVector(_f, .3).normalize();   // فوق الطبق المعلقة نازلة
      if (mo) {
        const to = m === 'feedp' ? V3().subVectors(mo, from).setY(0).normalize() : V3().copy(_f).multiplyScalar(-.75).addScaledVector(_l, .65).normalize();
        from.lerp(V3().copy(mo).addScaledVector(to, h.d === 'fries' ? -.085 : -.15).add(_t2.set(0, -.015, 0)), s); dir.lerp(to, s).normalize();
      }
      const fin = V3().copy(_l).multiplyScalar(.75).addScaledVector(_f, .5).addScaledVector(dir, -V3().copy(_l).multiplyScalar(.75).addScaledVector(_f, .5).dot(dir) * .4);
      c.grab('R', from, fin, _t2.set(0, -.6, 0).addScaledVector(_f, -.5), pole('R'), .72); h._dir = dir.clone();
      return true;
    }
    const w = (h.t === 'plate' && DEEP.has(h.d) || h.t === 'ingr' || h.t === 'chop') ? TWO.chop : TWO[h.t] || (h.t === 'gift' && TWO[h.d]);
    if (w) {
      // حاجة بالإيدين: كل كف على جنبها بالظبط، والصوابع تحتها
      const C = front(_c, w.fw + (m === 'give' ? .14 : 0), 0, w.dn - (m === 'give' ? .06 : 0));
      // بينزّل اللي قطّعه في الحلة: الطبق فوقها وبيميل
      if (h.t === 'chop' && m === 'cook' && c.pose && world.pot) { if (c._prP !== c.pose) { c._prP = c.pose; c._pr0 = t; } const k = Math.min(1, (t - c._pr0) / .5); world.pot.getWorldPosition(_t); C.lerp(_t.addScaledVector(_f, -.115).add(_t2.set(0, .2, 0)), k * k * (3 - 2 * k)); h._pour = t - c._pr0; }
      h._c = C.clone();
      for (const [sd, sg] of [['L', 1], ['R', -1]])
        c.grab(sd, V3().copy(C).addScaledVector(_l, sg * w.r).addScaledVector(_f, -.015).add(_t2.set(0, w.y, 0)), V3().copy(_f).addScaledVector(_l, -sg * w.in).add(_t2.set(0, w.up || 0, 0)), V3().copy(_l).multiplyScalar(-sg * w.side).add(_t2.set(0, w.pu, 0)), pole(sd), w.g);
      return true;
    }
    // كوباية أو ببرونة في اليمين، ولو بيشرب بتروح لبُقّه وتميل
    front(_pr, .3, -.12, .44); let k = 0;
    if (m === 'give') front(_pr, .5, -.04, .32);
    const mo = h.t === 'cup' && (m === 'drink' || c._sipping) ? mouthOf(c, _t) : null;
    if (mo) { k = Math.pow(Math.max(0, Math.sin(t * 1.4)), 1.5); _pr.lerp(V3().copy(mo).addScaledVector(_f, .035).addScaledVector(_l, -.012).add(_t2.set(0, -.045, 0)), k); }
    c.grab('R', _pr, V3().copy(_f).multiplyScalar(1 - k * .85).addScaledVector(_l, .25 + k), V3().copy(_l).multiplyScalar(1 - k).addScaledVector(_f, -k * 1.1), pole('R', -.5 - k * .4), .55);
    h._tip = k;
    return true;
  }
  // بيقطّع بجد: السكينة في اليمين طالعة نازلة، والشمال ماسكة الخضار على اللوح، والطبق محطوط على الرخامة جنبه
  let veg = null, knifeHome = null;
  function chopHands(c, h, t) {
    if (board.owner()) return board.pose(c);
    if (c._chP !== c.pose) { c._chP = c.pose; c._ch0 = t; } if (t - c._ch0 < 1.5) return false;   // لحظة لحد ما اللي بيقطّعه يوصل، والشكل القديم لو موبايله لسه على نسخة قديمة
    const it = world.items.kcounter, o = it && it.obj, kn = o && o.userData.knife; if (!kn || !c.grab) return false;
    if (!knifeHome) knifeHome = { p: kn.position.clone(), q: kn.quaternion.clone() };
    if (!veg) {
      veg = new THREE.Group(); o.add(veg);
      const cu = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .13, 12), mat('#5d9a3c', { roughness: .6 })); cu.rotation.z = Math.PI / 2; cu.position.x = -.045; veg.add(cu); veg.userData.cu = cu;
      for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .006, 12), mat(i % 2 ? '#a9cf83' : '#b9da95', { roughness: .6 })); s.position.set(.05 + (i % 3) * .035, -.015, (i % 2 ? .03 : -.02) + i * .004); s.rotation.y = i; veg.add(s); }
      veg.position.set(0, .952, .1); shad(veg);
    }
    veg.visible = true; veg.userData.on = 1;
    const cut = Math.abs(Math.sin(t * 5.5)), sl = ((t * .11) % 1), W = (x, y, z) => o.localToWorld(V3().set(x, y, z));
    veg.userData.cu.scale.y = 1 - sl * .55; veg.userData.cu.position.x = -.045 - sl * .03;
    const edge = .025 - sl * .065;
    // السكينة: السلاح قدّام فوق طرف الخضار، والمقبض ناحيته
    const tip = W(edge, .938 + cut * .035, .02), hd = W(edge + .05, .975 + cut * .05, .19), dir = V3().subVectors(tip, hd).normalize();
    c.grab('R', hd, V3().copy(_l).multiplyScalar(.85).addScaledVector(_f, .45).add(_t2.set(0, -.25, 0)), V3().copy(_f).multiplyScalar(-.2).add(_t2.set(0, -1, 0)), pole('R', -.2), .85);
    c.grab('L', W(-.075, .985, .1), V3().copy(_f).multiplyScalar(.75).addScaledVector(_l, -.7).add(_t2.set(0, -.35, 0)), _t2.set(0, -1, 0), pole('L', -.2), .55);
    if (c.palm && c.palm('R', _d1)) hd.copy(_d1);
    // المقبض في الكف وطرف السلاح على اللوح
    const x = V3().subVectors(tip, hd).normalize().negate(), y = V3().set(0, 1, 0), z = V3().crossVectors(x, y).normalize(); y.crossVectors(z, x);
    _sm.makeBasis(x, y, z); _q.setFromRotationMatrix(_sm); kn.parent.getWorldQuaternion(_kq).invert(); kn.quaternion.copy(_kq.multiply(_q)); kn.position.copy(kn.parent.worldToLocal(hd));
    if (h) { h._c = W(.42, .955, .02); h._put = 1; }
    c.lean && c.lean('Bip01_Head', V3().copy(_f).multiplyScalar(.6).add(_t2.set(0, -.5, 0)), .18);
    return true;
  }
  const _kq = new THREE.Quaternion();
  function chopIdle() { if (veg && !veg.userData.on && veg.visible) { veg.visible = false; const kn = world.items.kcounter?.obj?.userData.knife; if (kn && knifeHome) { kn.position.copy(knifeHome.p); kn.quaternion.copy(knifeHome.q); } } if (veg) veg.userData.on = 0; }
  const V3 = () => new THREE.Vector3(), _d1 = V3(), _d2 = V3();
  // نص عرض الحاجة، ومكانها قدام الجسم، وميل الكف: side ناحية بعض، pu لفوق
  const DEEP = new Set(['molokhia', 'soup']);
  const TWO = {
    plate: { fw: .35, dn: .45, r: .100, y: -.036, in: .30, side: .28, pu: 1, g: .08 }, empty: { fw: .35, dn: .45, r: .100, y: -.036, in: .30, side: .28, pu: 1, g: .08 },
    ingr: { fw: .34, dn: .46, r: .057, y: -.024, in: .30, side: .4, pu: 1, g: .05 }, chop: { fw: .34, dn: .46, r: .057, y: -.024, in: .30, side: .4, pu: 1, g: .05 },
    lbasket: { fw: .37, dn: .50, r: .275, y: .235, in: .15, side: 1, pu: .1, g: .7 }, box: { fw: .38, dn: .52, r: .185, y: .06, in: .05, side: 1, pu: .15, g: .12 }, bag: { fw: .35, dn: .52, r: .15, y: .03, in: .5, side: 1, pu: .3, g: .25 },
    pad: { fw: .32, dn: .5, r: .068, y: 0, in: .35, side: 1, pu: .35, up: .1, g: .5 }, choco: { fw: .34, dn: .46, r: .1, y: 0, in: .2, side: .6, pu: .8, g: .35 }, teddy: { fw: .32, dn: .52, r: .085, y: .1, in: .3, side: 1, pu: .1, g: .25 },
  };
  // معلقة خشب في الإيد اليمين وانت بتقلّب الحلة (بدل ما الإيد تلف فاضية)
  const stirs = new Map(), _sq = new THREE.Quaternion(), _sx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2 - .35);
  function stirSpoon(c, on) {
    let s = stirs.get(c);
    const B = on && bonesOf(c);
    if (!B) { if (s) { scene.remove(s); stirs.delete(c); } return; }
    if (!s) { s = shad(makeSpoon(true)); scene.add(s); stirs.set(c, s); }
    if (!(c.palm && c.palm('R', s.position))) { B.R.getWorldPosition(_b); s.position.copy(_b).add(_a.set(Math.sin(c.yaw) * .05, -.02, Math.cos(c.yaw) * .05)); }
    s.quaternion.setFromAxisAngle(_up, c.yaw).multiply(_sx);
  }
  // القطع بتقع من الطبق للحلة واحدة ورا التانية (نسخة 195)
  function pour(c, e, t, fx, fz) {
    const k = Math.max(0, Math.min(1, (t - .45) / .7)), g = e.obj.children.find(o => o.isGroup); e.obj.quaternion.premultiply(_q.setFromAxisAngle(_a.set(fz, 0, -fx), k * 1.75));
    if (!g) return; e.fly ||= []; e.obj.updateMatrixWorld(true); const pt = world.pot.getWorldPosition(V3());
    g.children.slice().forEach((m, i) => { if (t < .75 + i * .045) return; scene.attach(m); e.fly.push({ m, v: V3().set(pt.x - m.getWorldPosition(_b).x, 0, pt.z - _b.z).multiplyScalar(2.6), t }); });
    for (const f of e.fly) { const dt = Math.min(.05, Math.max(0, t - f.t)); f.t = t; f.v.y -= 9.8 * dt; f.m.position.addScaledVector(f.v, dt); if (f.m.position.y < pt.y + .03) { if (f.m.visible && !e.plop) { e.plop = 1; sfx('bubble', { at: { x: pt.x, z: pt.z }, vol: .7 }); } f.m.visible = false; } }
  }
  const endPour = e => { if (e.fly) e.fly.forEach(f => scene.remove(f.m)); e.fly = null; };
  function placeProp(c, h) {
    c.holdBoth = false;
    if (h && ctx.ownProp && ctx.ownProp(h.t)) h = null;   // ترمومتر ودوا: بيترسموا في daily.js (نسخة 154)
    if (h && board.owner() === c) h = null;   // المكونات على اللوح مش في الإيد
    let e = props.get(c);
    const key = h ? `${h.t}:${h.d || ''}${h.t === 'plate' ? h.g : ''}` : '';
    if (c._care === 'give' || c._care === 'cover') h = null;   // بيترسموا في care.js
    if (c._care) { if (h && c._spoon) { h._c = c._spoon.plate; h._dir = c._spoon.d; } } else try { arms(c, h); } catch (err) { if (!armErr) { armErr = 1; console.error("arms", err); } }
    stirSpoon(c, !h && c.mode === 'cook' && !c._gk && c.root.visible && !!world.pot && !(ctx.chores && ctx.chores() && ctx.chores().owns(c)));
    if (!h || !c.root.visible) {
      if (e) { endPour(e); kill(e); props.delete(c); }
      return;
    }
    if (!e || e.key !== key) {
      if (e) { endPour(e); kill(e); }
      e = { key, obj: makeProp(h), spoon: null }; if (ctx.prep && ['plate', 'ingr', 'chop'].includes(h.t)) ctx.prep(e.obj); scene.add(e.obj); props.set(c, e);
    }
    if (e.obj.userData.eat) e.obj.userData.set(1, 1 - h.b / BITES);
    const bt = e.obj.userData.bits; if (bt) bt.forEach((m, i) => { m.visible = i >= Math.round(h.b * bt.length / BITES); });
    const mo = e.obj.userData.mound; if (mo) { const k = Math.max(.25, 1 - h.b / BITES); mo.scale.set(k, .42 * k, k); }
    const feeding = c.mode === 'feedp' || ((c.mode === 'eat' || c._eats) && BOTH.has(h.t));
    const B = bonesOf(c), yaw = c.yaw;
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    e.obj.quaternion.setFromAxisAngle(_up, yaw);
    if (B && h._c) _c.copy(h._c);
    else if (B && c.palm && c.palm('R', _c)) {
      // جوه الكف: نص الكوباية عند بطن الكف، وبتميل على البُق وهو بيشرب
      const k = h._tip || 0; if (k > .01) e.obj.quaternion.premultiply(_q.setFromAxisAngle(_a.set(Math.cos(yaw), 0, -Math.sin(yaw)), -k * .75));
      _c.add(_a.set(0, h.t === 'bottle' ? -.07 : h.t === 'gift' ? -.04 : -.036, 0).applyQuaternion(e.obj.quaternion));
    } else if (B) { B.R.getWorldPosition(_b); _c.copy(_b).add(_a.set(fx * .06, -.03, fz * .06)); }
    else _c.set(c.pos.x + fx * .35, c.pos.y + 1.0, c.pos.z + fz * .35);
    e.obj.position.copy(_c);
    if (h._pour) pour(c, e, h._pour, fx, fz); else if (e.fly) endPour(e);
    // المعلقة في الإيد اليمين وانت بتأكّل
    if (feeding && B && !e.spoon) { e.spoon = eatSpoon(h.d, h.g); scene.add(e.spoon); }
    if (e.spoon) {
      if (!feeding || !B) { scene.remove(e.spoon); e.spoon.userData.dispose(); e.spoon = null; }
      else {
        if (!(c.palm && c.palm('R', e.spoon.position))) B.R.getWorldPosition(e.spoon.position);
        const sp = c._spoon && c._spoon.rest; if (sp) e.spoon.position.copy(sp);
        const d = sp ? c._spoon.rd : h._dir || _a.set(fx, 0, fz); e.spoon.position.addScaledVector(d, .02);
        _sm.lookAt(d, _sz, Math.abs(d.y) > .95 ? _a.set(fx, 0, fz) : _up); e.spoon.quaternion.setFromRotationMatrix(_sm); const mr = h.t === 'plate' && (c._care && c._spoon ? !!c._spoon.mor : ((c.t || 0) % 2 < .5 || (c.t || 0) % 2 > 1.72)); e.spoon.userData.mor(mr); if (e.spoon.userData.hand) e.spoon.visible = mr;
      }
    }
  }
  const _sm = new THREE.Matrix4(), _sz = new THREE.Vector3();
  // الغطا على اللي نايم
  const plaid = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
    x.fillStyle = '#c94f5d'; x.fillRect(0, 0, 64, 64);
    x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 64; i += 16) { x.fillRect(i, 0, 5, 64); x.fillRect(0, i, 64, 5); }
    x.fillStyle = 'rgba(60,20,30,.25)'; for (let i = 8; i < 64; i += 16) { x.fillRect(i, 0, 2, 64); x.fillRect(0, i, 64, 2); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 4); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const care = initCare({ net, scene, makeProp, plaid, charOf: u => u === uid() ? me() : ctx.others().get(u)?.char || null, allChars: ctx.allChars });

  /* =================== البخار والنار تحت الحلة =================== */
  let kettle = null;
  if (world.pot) {
    // براد الشاي على العين التانية
    const st0 = world.items.stove?.obj;
    if (st0) {
      kettle = new THREE.Group();
      const km = mat('#b8bec4', { metalness: .75, roughness: .3 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(.065, .08, .12, 14), km); body.position.y = .06;
      const lid = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), km); lid.position.y = .12;
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(.01, .016, .1, 8), km); sp.position.set(.085, .08, 0); sp.rotation.z = -.9;
      const hd = new THREE.Mesh(new THREE.TorusGeometry(.045, .008, 6, 12, Math.PI), mat('#222')); hd.position.y = .15;
      kettle.add(body, lid, sp, hd); kettle.name = 'kettle'; kettle.position.set(.145, .966, .06); kettle.visible = false; st0.add(kettle); shad(kettle);
    }
  }
  function updateStove(dt, t) {
    const ps = ctx.place() === 'home' ? potState() : null;
    if (kettle) kettle.visible = ctx.place() === 'home' && ctx.allChars().some(c => c.mode === 'brew' && c.root.visible);
    // الصوت والتنبيهات
    const it = world.items.stove;
    if (pot && ctx.inGame()) {
      const key = pot.start;
      if (ps === 'ready' && !notified['r' + key]) { notified['r' + key] = 1; sfx('ding', { at: { x: it.x, z: it.z }, far: 30, vol: 1.2 }); toast(`ريحة ال${DISHES[pot.dish].n} مالية البيت 😋 الأكل استوى، اغرفه قبل ما يتحرق!`, 4000); }
      if (ps === 'ready' && pot.burn - now() < 15000 && !notified['w' + key]) { notified['w' + key] = 1; toast('🔥 الأكل هيتحرق! الحق اغرفه أو قلّبه', 3500); sfx('timer', { at: { x: it.x, z: it.z }, far: 30 }); }
      if (ps === 'burnt' && !notified['b' + key]) {
        notified['b' + key] = 1; alarmLeft = 12;
        toast(`💨 ال${DISHES[pot.dish].n} اتحرق! 😱 ارميه من على البوتاجاز`, 4000);
        if (pot.by === uid()) mem('burnt_first', `أول أكلة اتحرقت مننا 😂🔥 (${DISHES[pot.dish].n} ${pot.name})`);
      }
    }
    if (alarmLeft > 0 && it) { alarmLeft -= dt; if ((alarmT -= dt) <= 0) { alarmT = 2.6; sfx('smokeAlarm', { at: { x: it.x, z: it.z }, far: 22 }); } }
  }

  /* =================== الأكل على السفرة =================== */
  const dine = initDine({ scene, world, sfx, prep: ctx.prep, busyL: c => !!c._sipping });
  const eaters = () => { const L = []; if (ctx.place() !== 'home') return L; const m = me(); if (m && st().dn && st().obj === 'table') L.push({ c: m, dn: st().dn, sp: st().sp || 0 }); ctx.others().forEach(o => { if (o.data?.on && (o.data.place || 'home') === 'home' && o.data.dn && o.data.obj === 'table' && o.char.root.visible) L.push({ c: o.char, dn: o.data.dn, sp: o.data.sp || 0 }); }); return L; };
  let tablePlates = [], tableSig = '';
  function drawTable(E = eaters()) {
    const tb = world.items.table, busy = new Set(E.map(q => q.sp)), n = table ? Math.max(0, Math.min(K.fr ? 6 : 2, table.n || 0)) : 0, gone = (table && table.e) || {};
    const slots = !tb || !n ? [] : K.fr ? SLOT.map((_, i) => i).filter(i => !gone['s' + i] && !busy.has(i)) : [0, 1, 2].filter(i => !busy.has(i)).slice(0, n), sig = slots.length ? table.dish + (table.gr || 1) + slots : '';
    if (sig === tableSig) return; tableSig = sig; tablePlates.forEach(p => { p.parent && p.parent.remove(p); p.userData.dispose && p.userData.dispose(); }); tablePlates = [];
    slots.forEach(i => { const p = makeProp({ t: 'plate', d: table.dish, b: 0, g: table.gr || 1 }); p.position.set(SLOT[i][0], .795, SLOT[i][1]); p.rotation.y = SLOT[i][1] > 0 ? Math.PI : 0; ctx.prep && ctx.prep(p); tb.obj.add(p); tablePlates.push(p); });
  }

  /* =================== الألبوم =================== */
  function albumPanel() {
    const list = Object.values(album).filter(a => a && a.text).sort((a, b) => b.t - a.t).slice(0, 80);
    const html = list.length ? `<div class="album">${list.map(a => `<div>${phTag(a)}${esc(a.text)}<small>${new Date(a.t).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}</small></div>`).join('')}</div>`
      : '<p style="color:var(--muted)">لسه مفيش ذكريات. اطبخوا لبعض، اعملوا شاي، وروحوا خروجات 💕</p>';
    ctx.openPanel('album', '📸 ألبوم ذكرياتنا', html); phFill(net);
  }

  /* =================== كل فريم =================== */
  function update(dt, t) {
    if ((refreshT -= dt) <= 0) { refreshT = .5; refresh(); drawBar(); if (!wf && foodNear()) warmFood(); }
    // لو خرجت من البيت اللي في إيدك بيفضل في البيت
    if (ctx.place() !== 'home' && st().hold) setHold(null);
    const m = me(); if (!m) return;
    if (st().cov && !LYING.includes(m.mode)) ctx.publish({ cov: null });
    board.update(dt, cutters()); chopIdle(); care.draw(dt);
    placeProp(m, hold());
    ctx.others().forEach(o => {
      const on = o.data?.on && o.char.root.visible;
      placeProp(o.char, on ? parse(o.data.hold) : null);
    });
    { const E = eaters(); dine.tick(dt, E); drawTable(E); if (st().dn && (m.mode !== 'dine' || !m.pose) && !m._ease) setDn(null); }
    updateStove(dt, t);
  }
  // بعد ما النايم يتحط مكانه (sleep.js): التغطية والبطانية
  function late(dt) {
    const m = me(); if (!m) return; care.draw(dt, true); care.blanket(m, !!st().cov, dt);
    ctx.others().forEach(o => care.blanket(o.char, !!(o.data?.on && o.char.root.visible && (o.data.cov || (o.char._covLocal && performance.now() - o.char._covLocal < 6000))), dt));
  }
  // علامات فوق البوتاجاز والسفرة
  function marks(want) {
    if (ctx.place() !== 'home') return;
    const ps = potState();
    if (ps === 'cooking') want.set('stove', '⏳'); else if (ps === 'ready') want.set('stove', '♨️'); else if (ps === 'burnt') want.set('stove', '💨');
    if (table) want.set('table', DISHES[table.dish]?.ic || '🍽️');
  }
  const at = id => { const it = I[id]; return it ? { x: it.x, z: it.z } : null; };
  // لما تاكل حاجة من التلاجة
  const ateSnack = (n = 12) => addFood(uid(), n);

  let needInit = false;
  net.on('kitchen', v => { pot = (v && v.pot) || null; table = (v && v.table) || null; refresh(); drawTable(); showPot(); });
  // اللي على النار بيترسم من نفس الحساب عند الاتنين
  let potSig = null;
  function showPot() { const M = cook(); if (!M) { if (!showPot.t) showPot.t = setInterval(() => { if (cook()) { clearInterval(showPot.t); showPot(); } }, 700); return; } if (pot && !pot.s) return M.pot(pack(legacy()), 0); const k = pot ? pot.s + pot.t0 : ''; if (k === potSig) return; potSig = k; M.pot(pot ? pot.s : null, pot ? (now() - pot.t0) / 1000 : 0); }
  net.on('needs', v => {
    needs = v || {}; updatePill();
    if (!needInit && !needs[uid()]) { needInit = true; net.set('needs/' + uid(), { h: 70, t: now() }); }
  });
  net.on('album', v => { album = v || {}; if (ctx.panelKind() === 'album') albumPanel(); });

  return { potSaved, care, dine, late, refresh: () => refresh(), hungerOf, potOn: () => potState() === 'cooking' || potState() === 'ready', act, onEvent, onDine, update, marks, albumPanel, hasBottle, useBottle, ateSnack, cancel: () => { flow++; }, cutCam: () => board.camera(), cut: board, hunger: () => hungerOf(uid()), hungerOf, holdProp: placeProp, cupOf: c => { const e = props.get(c); return e && e.key.startsWith('cup') ? e.obj : null; } };
}
