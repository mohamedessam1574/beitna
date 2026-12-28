// 🛍️ المحل الواقعي: أقسام (أجهزة، أثاث، سوبرماركت، هدايا، لبس)، كل حاجة بتتطلب ديليفري
// الطيار بيرن الجرس وبيسلّمك الكرتونة وتفتحها بإيدك. مكونات الطبخ بتتشترى وبتخلص من التلاجة،
// تكييف بيبرّد أو يدفّي الأوضة، ميكروويف، بلايستيشن بماتش كورة حقيقي، شاشة أكبر، وهدايا تديها لحبيبك بإيدك.
import * as THREE from 'three';
import { SHOP } from './world.js?v=221';
import { OUTFITS } from './avatar.js?v=221';
import { DISHES } from './kitchen.js?v=221';
import { dock } from './doorstack.js?v=221';
import { K } from './kind.js?v=221';

/* ======================= الكتالوج ======================= */
export const CATS = [
  { id: 'dev', n: 'أجهزة', ic: '🔌' },
  { id: 'fur', n: 'أثاث وزينة', ic: '🛋️' },
  { id: 'pic', n: 'لوحات', ic: '🖼️' },
  { id: 'mkt', n: 'سوبرماركت', ic: '🛒' },
  { id: 'gift', n: 'هدايا', ic: '🎁' },
  { id: 'wear', n: 'لبس', ic: '👕' },
  { id: 'svc', n: 'خدمات', ic: '🧹' },
];
const DEV = [
  { id: 'micro', name: 'ميكروويف', icon: '♨️', price: 350, lvl: 2, d: 'بيسخّن البيتزا الفروزن والفشار في ثواني' },
  { id: 'ps', name: 'بلايستيشن', icon: '🎮', price: 700, lvl: 3, d: 'دراعين وماتش كورة على التلفزيون' },
  { id: 'ac', name: 'تكييف سبليت', icon: '❄️', price: 900, lvl: 3, d: 'بيبرّد الصالة في الحر ويدفّيها في البرد' },
  { id: 'tv55', name: 'شاشة 55 بوصة', icon: '📺', price: 1200, lvl: 4, d: 'تلفزيون أكبر بنفس القنوات' },
];
// وحدة كل منتج = كام مرة تطبخ بيه
export const MKT = {
  egg: { name: 'طبق بيض', icon: '🥚', price: 15, u: 6, un: 'بيضة' },
  butter: { name: 'زبدة', icon: '🧈', price: 12, u: 4, un: 'مرة' },
  potato: { name: 'بطاطس كيلو', icon: '🥔', price: 10, u: 3, un: 'مرة' },
  salt: { name: 'ملح', icon: '🧂', price: 3, u: 10, un: 'مرة' },
  pasta: { name: 'كيس مكرونة', icon: '🍝', price: 8, u: 2, un: 'مرة' },
  tomato: { name: 'طماطم كيلو', icon: '🍅', price: 9, u: 3, un: 'مرة' },
  onion: { name: 'بصل كيلو', icon: '🧅', price: 6, u: 4, un: 'مرة' },
  molokhia: { name: 'ملوخية', icon: '🥬', price: 10, u: 2, un: 'مرة' },
  chicken: { name: 'فرخة', icon: '🍗', price: 40, u: 2, un: 'مرة' },
  garlic: { name: 'راس توم', icon: '🧄', price: 5, u: 6, un: 'مرة' },
  rice: { name: 'رز كيلو', icon: '🍚', price: 12, u: 3, un: 'مرة' },
  tea: { name: 'علبة شاي', icon: '🍵', price: 10, u: 10, un: 'كوباية' },
  coffee: { name: 'بن', icon: '☕', price: 15, u: 8, un: 'فنجان' },
  milk: { name: 'لبن أطفال', icon: '🍼', price: 10, u: 4, un: 'ببرونة' },
  fpizza: { name: 'بيتزا فروزن', icon: '🍕', price: 30, u: 2, un: 'بيتزا', micro: 1 },
  corn: { name: 'فشار ميكروويف', icon: '🍿', price: 8, u: 3, un: 'كيس', micro: 1 },
  catfood: { name: 'أكل قطط', icon: '🐟', price: 12, u: 4, un: 'طبق' },
  dogfood: { name: 'أكل كلاب', icon: '🍖', price: 18, u: 4, un: 'طبق' },
  tpaper: { name: 'ورق تواليت', icon: '🧻', price: 15, u: 4, un: 'لفة' },
  med: { name: 'دوا البيت', icon: '💊', price: 25, u: 2, un: 'علبة' },
};
export const USE = {
  eggs: { egg: 2, butter: 1 }, fries: { potato: 1, salt: 1 }, pasta: { pasta: 1, tomato: 1, onion: 1 },
  molokhia: { molokhia: 1, chicken: 1, garlic: 1 }, koshary: { rice: 1, pasta: 1, onion: 1, tomato: 1 },
  tea: { tea: 1 }, coffee: { coffee: 1 }, bottle: { milk: 1 }, pizza: { fpizza: 1 }, popcorn: { corn: 1 }, catfood: { catfood: 1 }, dogfood: { dogfood: 1 }, tpaper: { tpaper: 1 }, med: { med: 1 },
  soup: { potato: 1, onion: 1, salt: 1 },
};
const STARTER = { egg: 6, butter: 3, potato: 2, salt: 6, pasta: 3, tomato: 3, onion: 3, molokhia: 1, chicken: 1, garlic: 3, rice: 2, tea: 8, coffee: 6, milk: 3, med: 2 };
const GIFTS = {
  rose: { name: 'بوكيه ورد', icon: '💐', price: 40, love: 3 },
  choco: { name: 'شوكولاتة', icon: '🍫', price: 30, love: 3 },
  teddy: { name: 'دبدوب', icon: '🧸', price: 120, love: 5 },
  ring: { name: 'خاتم دهب', icon: '💍', price: 800, love: 15, lvl: 3 },
};
// لبس جديد: [فوق، تحت، جزمة] للولد والبنت
const WEAR = {
  gal: { n: 'جلابية وعباية', ic: '🕌', price: 150, m: ['#e9e4d6', '#e9e4d6', '#5a3c26'], f: ['#2c2b3a', '#2c2b3a', '#1a1a1a'] },
  winter: { n: 'لبس شتوي', ic: '🧥', price: 200, m: ['#6b4a35', '#2e3440', '#2a1d14'], f: ['#b5546a', '#3a3f4b', '#3a2418'] },
  jersey: { n: 'تيشيرت كورة', ic: '⚽', price: 180, m: ['#c8102e', '#f4f4f4', '#111111'], f: ['#c8102e', '#1c1c22', '#f4f4f4'] },
  formal: { n: 'بدلة وفستان سهرة', ic: '🤵', price: 350, m: ['#161a24', '#161a24', '#0b0b0b'], f: ['#0f3d5c', '#0f3d5c', '#c9a24a'] },
};
for (const [k, w] of Object.entries(WEAR)) OUTFITS[k] = { n: w.n, ic: w.ic, m: w.m, f: w.f, shop: 1 };
// أكلات الميكروويف بتمشي في نفس نظام الأطباق (تأكّل بيها حبيبك وتقدّمها للضيوف)
DISHES.pizza = DISHES.pizza || { n: 'بيتزا', ic: '🍕', ing: ['🍕'], chop: false, cook: 25, h: 35, food: '#e0a040', bits: ['#c0392b', '#f6e27a'], raw: ['#f0d08a'], micro: 1 };
DISHES.popcorn = DISHES.popcorn || { n: 'فشار', ic: '🍿', ing: ['🍿'], chop: false, cook: 15, h: 12, food: '#f7ecc6', bits: ['#fffaf0', '#f2d36b'], raw: ['#f7ecc6'], micro: 1 };

const PORCH = [-3.75, 7.6], STREET = [-2.2, 17.2], INSIDE = [-4, 5.25];
const RING_S = 150;         // الطيار بيستنى دقيقتين ونص وبعدين يسيب الكرتونة على الباب
const LYING = ['sleep', 'lie', 'nap'];

/* ======================= حرارة القاهرة ======================= */
const HI = [19, 21, 24, 28, 32, 35, 35, 35, 33, 29, 24, 20], LO = [9, 10, 12, 15, 18, 21, 23, 23, 21, 18, 14, 10];
const fmtM = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', month: 'numeric', hour: 'numeric', hourCycle: 'h23' });
function outsideTemp(t) {
  const p = Object.fromEntries(fmtM.formatToParts(new Date(t)).map(x => [x.type, x.value]));
  const m = (+p.month || 1) - 1, h = +p.hour || 12;
  const k = (Math.cos((h - 15) / 24 * Math.PI * 2) + 1) / 2;   // أحر حاجة 3 العصر
  return LO[m] + (HI[m] - LO[m]) * k;
}

export function initShop(ctx) {
  const { scene, net, world, toast, sfx, esc } = ctx;
  const now = () => net.now();
  const uid = () => net.uid || 'me';
  const me = () => ctx.me();
  const st = () => ctx.state();
  const FAST = ctx.params.has('shopfast') && ctx.params.has('local');
  const wait = ms => new Promise(r => setTimeout(r, FAST ? ms * .3 : ms));
  const money = n => `${n} ج`;
  const vf = (g, m, f) => g === 'f' ? f : m;
  const pron = g => g === 'f' ? 'ها' : 'ه';
  const ext = {};
  let orders = {}, pantry = null, inv = {}, wardrobe = {}, ac = null, gifts = {}, tab = 'dev', flow = 0, refreshT = 0, pantryInit = false;

  /* ======================= العروض: كل 3 أيام خصم على حاجة ======================= */
  const allItems = () => [
    ...DEV.filter(s => !K.fr || s.id !== 'ps').map(s => ({ ...s, cat: 'dev' })),
    ...SHOP.map(s => ({ ...s, cat: 'fur' })),
    ...Object.entries(MKT).filter(([id]) => !K.fr || id !== 'milk').map(([id, s]) => ({ id, ...s, lvl: 1, cat: 'mkt' })),
    ...Object.entries(GIFTS).filter(([id]) => !K.fr || id !== 'ring').map(([id, s]) => ({ id, ...s, lvl: s.lvl || 1, cat: 'gift' })),
    ...Object.entries(WEAR).map(([id, s]) => ({ id, name: s.n, icon: s.ic, price: s.price, lvl: 1, cat: 'wear' })),
    ...(ext.pic ? ext.pic.items() : []),   // البراويز (pics.js)
  ];
  const hashStr = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  function deal() {
    const day = Math.floor((now() + 2 * 3600e3) / 864e5), w = Math.floor(day / 3);
    const list = allItems().filter(s => s.price >= 30 && s.cat !== 'pic');
    const h = hashStr(w + ':' + (ctx.house() || ''));
    const s = list[h % list.length], off = [20, 25, 30, 40][(h >>> 8) % 4];
    const ends = (w + 1) * 3 * 864e5 - 2 * 3600e3;
    return { id: s.id, cat: s.cat, off, ends, name: s.name, icon: s.icon };
  }
  const priceOf = s => { const d = deal(); return d.id === s.id ? Math.round(s.price * (100 - d.off) / 100) : s.price; };

  /* ======================= المخزن (التلاجة والدولاب) ======================= */
  const P = () => pantry || {};
  function missing(k) { const u = USE[k]; if (!u) return []; return Object.entries(u).filter(([i, n]) => (P()[i] || 0) < n).map(([i]) => i); }
  async function use(k) {
    const u = USE[k]; if (!u) return true;
    const r = await net.tx('shop/pantry', cur => {
      cur = cur || {};
      for (const [i, n] of Object.entries(u)) if ((cur[i] || 0) < n) return undefined;
      const o = { ...cur }; for (const [i, n] of Object.entries(u)) o[i] = (o[i] || 0) - n; return o;
    });
    if (r.committed) { const low = Object.keys(u).filter(i => (r.value[i] || 0) <= 0); if (low.length) setTimeout(() => toast(`خلص ${low.map(i => MKT[i].icon + ' ' + MKT[i].name).join(' و')} 🛒 اطلبوا من السوبرماركت`, 3500), 2500); }
    return r.committed;
  }
  const missTxt = k => missing(k).map(i => MKT[i].icon).join(' ');

  /* ======================= الشرا ======================= */
  const findItem = (cat, id) => allItems().find(s => s.cat === cat && s.id === id);
  const lvl = () => ctx.levelOf(ctx.eco().xp).l;
  const owns = id => !!ctx.owned()[id];
  const pendingOf = (cat, id) => Object.values(orders).some(o => o && o.st !== 'open' && (o.items || []).some(x => x.c === cat && x.k === id));
  const hasOutfit = k => !OUTFITS[k]?.shop || !!(wardrobe[uid()] && wardrobe[uid()][k]);
  async function buy(cat, id) {
    const s = findItem(cat, id); if (!s) return;
    if (cat === 'dev' || cat === 'fur') { if (owns(id)) return toast('عندكم واحد خلاص ✅'); if (pendingOf(cat, id)) return toast('ده جاي في الطريق 🛵'); }
    if (cat === 'wear' && (hasOutfit(id) || pendingOf(cat, id))) return toast('اللبس ده عندك أو جاي في الطريق 👕');
    if (cat === 'pic' && !ext.pic.can()) return;
    if (lvl() < (s.lvl || 1)) return toast(`محتاجين لفل ${s.lvl} 🔒`);
    const price = priceOf(s);
    const res = await net.tx('eco', cur => { cur = cur || { coins: 0, xp: 0, love: 0 }; if ((cur.coins || 0) < price) return undefined; return { ...cur, coins: cur.coins - price }; });
    if (!res.committed) { toast('الفلوس مش مكفية 😅'); sfx('fail'); return; }
    sfx('cash'); ctx.payAnim(price);
    // لو في طلب لسه في الطريق نضيفه عليه (الطيار بيجيب كله مرة واحدة)
    const t = now(), add = { c: cat, k: id, by: uid() };
    let merged = false, oid = null;
    const way = Object.values(orders).find(o => o && o.st === 'way' && o.eta - t > (FAST ? 3000 : 12000));
    if (way) {
      const r = await net.tx('shop/orders/' + way.id, cur => cur && cur.st === 'way' ? { ...cur, items: [...(cur.items || []), add], eta: Math.min(cur.eta + (FAST ? 800 : 8000), cur.t + (FAST ? 18000 : 120000)) } : undefined);
      merged = r.committed; oid = way.id;
    }
    if (!merged) {
      const id2 = oid = 'o' + t;
      const eta = t + (FAST ? 12000 : (cat === 'mkt' ? 40000 : 55000) + Math.random() * 20000);
      await net.set('shop/orders/' + id2, { id: id2, by: uid(), name: ctx.myName(), items: [add], t, eta, st: 'way' });
    }
    if (cat === 'pic') ext.pic.bought(id, oid);
    toast(merged ? `${s.icon} ${s.name} اتضاف للطلب اللي جاي 🛵` : `اتطلب ${s.icon} ${s.name} 🛵 الطيار جاي في السكة`, 3000);
    open();
  }

  /* ======================= الطلبات والطيار ======================= */
  const isOn = u => u === uid() || !!ctx.others().get(u)?.data?.on;
  const list = () => Object.values(orders).filter(o => o && o.items && o.st !== 'open').sort((a, b) => a.eta - b.eta);
  // الطلب اللي الطيار واقف بيه على الباب دلوقتي
  const ringing = () => ctx.place() === 'home' && list().find(o => o.st === 'way' && now() >= o.eta && now() < o.eta + RING_S * 1000);
  // كرتونة متسابة: الطيار مشي، أو اللي استلمها مش أونلاين
  const leftBox = () => list().find(o => (o.st === 'way' && now() >= o.eta + RING_S * 1000) || (o.st === 'got' && !isOn(o.got)));
  const myBox = () => list().find(o => o.st === 'got' && o.got === uid());
  const boxKind = o => (o.items || []).every(x => x.c === 'mkt') ? 'bag' : 'box';

  let guy = null, guyO = null, bellN = -1;
  function ensureGuy(o) {
    if (!guy) {
      const c = new ctx.Character({ g: 'm', look: { model: 'rb_m_3', outfit: 'jersey' }, name: 'الطيار 🛵' });
      c.speed = 1.7;
      c.root.traverse(o2 => { if (o2.isMesh) { o2.userData.item = 'delivery'; world.pickables.push(o2); } });
      c.onModel = () => c.root.traverse(o2 => { if (o2.isMesh) { o2.userData.item = 'delivery'; if (!world.pickables.includes(o2)) world.pickables.push(o2); } });
      scene.add(c.root);
      guy = { c, tag: ctx.makeTag('الطيار 🛵'), phase: 'gone' };
      guy.scooter = makeScooter(); guy.scooter.position.set(STREET[0] + 1.1, 0, STREET[1] - 1.2); guy.scooter.visible = false; scene.add(guy.scooter);
    }
    if (guyO !== o.id) {
      guyO = o.id; bellN = -1;
      const c = guy.c; c.root.visible = true; guy.scooter.visible = true;
      if (now() - o.eta < 7000) { c.place(STREET[0], STREET[1], Math.PI); guy.phase = 'coming'; walk(c, PORCH[0], PORCH[1], () => { c.face(-4, 5); guy.phase = 'door'; }); }
      else { c.place(PORCH[0], PORCH[1], Math.PI); c.face(-4, 5); guy.phase = 'door'; }
    }
  }
  function guyLeave(say) {
    if (!guy || guy.phase === 'gone' || guy.phase === 'leaving') return;
    guy.phase = 'leaving';
    if (say) ctx.bubble(guy.c, say);
    setTimeout(() => walk(guy.c, STREET[0], STREET[1], () => { guy.c.root.visible = false; guy.phase = 'gone'; setTimeout(() => { if (guy.phase === 'gone') guy.scooter.visible = false; }, 1500); }), 900);
  }
  function walk(c, x, z, then) { const p = ctx.grid().find(c.pos.x, c.pos.z, x, z); if (p) c.walk(p, then); else { c.place(x, z); then && then(); } }
  function makeScooter() {
    const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: '#c62f2f', roughness: .4, metalness: .3 }), blk = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: .6 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(.32, .3, 1.1), red); b.position.y = .45; g.add(b);
    const s = new THREE.Mesh(new THREE.BoxGeometry(.3, .08, .5), blk); s.position.set(0, .64, -.15); g.add(s);
    const bx = new THREE.Mesh(new THREE.BoxGeometry(.45, .4, .45), new THREE.MeshStandardMaterial({ color: '#e8a020', roughness: .6 })); bx.position.set(0, .88, -.4); g.add(bx);
    const st2 = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .7, 6), blk); st2.position.set(0, .8, .5); st2.rotation.x = -.3; g.add(st2);
    [[.55], [-.45]].forEach(([z]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(.2, .07, 8, 16), blk); w.rotation.y = Math.PI / 2; w.position.set(0, .22, z); g.add(w); });
    g.rotation.y = .3; g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  // استلام من الباب
  function receive(o) {
    const tok = ++flow;
    if (st().hold) return toast('إيدك مشغولة، خلّص اللي معاك الأول ✋');
    ctx.walkTo(INSIDE[0], INSIDE[1], async () => {
      const m = me(); m.face(-4, 7); m.act('give'); ctx.publish({ act: 'give', obj: null, face: [-4, 7] });
      sfx('latch', { at: { x: -4, z: 6 } }); ctx.frontOpen && ctx.frontOpen(3500); // باب البيت بيتفتح وانت بتستلم (نسخة 119)
      await wait(900); if (tok !== flow) return;
      // الطيار بيسلّم كل الطلبات اللي وصلت مرة واحدة
      const due = list().filter(x => x.st === 'way' && now() >= x.eta);
      let first = null;
      for (const x of due) { const r = await net.tx('shop/orders/' + x.id, cur => cur && cur.st === 'way' ? { ...cur, st: 'got', got: uid(), tGot: now() } : undefined); if (r.committed && !first) first = r.value; }
      ctx.goIdle();
      if (!first) return toast('حد استلم الطلب قبلك 📦');
      ctx.publish({ hold: boxKind(first) + ':' + first.id });
      sfx('cloth', { at: m.pos });
      if (guy && guy.phase === 'door') guyLeave(['ألف هنا 🙏', 'بالهنا والشفا يا باشا 😄', 'اتفضل، ومتنساش تقيّمنا 5 نجوم 😅'][Math.floor(Math.random() * 3)]);
      toast('استلمت الطلب 📦 افتحه من الزرار اللي تحت', 3000);
    });
  }
  function pickLeft(o) {
    const tok = ++flow;
    if (st().hold) return toast('إيدك مشغولة ✋');
    ctx.frontOpen && ctx.frontOpen(800);
    ctx.walkTo(PORCH[0], PORCH[1] - .4, async () => {
      const m = me(); m.act('take'); ctx.publish({ act: 'take', obj: null });
      await wait(900); if (tok !== flow) return;
      const due = list().filter(x => (x.st === 'way' && now() >= x.eta + RING_S * 1000) || (x.st === 'got' && !isOn(x.got)));
      let first = null;
      for (const x of due) { const r = await net.tx('shop/orders/' + x.id, cur => cur && cur.st !== 'open' && (cur.st === 'way' || !isOn(cur.got)) ? { ...cur, st: 'got', got: uid(), tGot: now() } : undefined); if (r.committed && !first) first = r.value; }
      ctx.goIdle();
      if (!first) return;
      ctx.publish({ hold: boxKind(first) + ':' + first.id });
      toast('شيلت الكرتونة 📦 افتحها من الزرار اللي تحت', 2500);
    });
  }
  // فتح الكرتونة: الحاجات بتتحط في مكانها
  async function openBox() {
    const mine = list().filter(x => x.st === 'got' && x.got === uid()); if (!mine.length) return;
    const tok = ++flow, m = me();
    ctx.cancelTimed(); m.act('open'); ctx.publish({ act: 'open', obj: null });
    sfx('cloth', { at: m.pos }); setTimeout(() => sfx('gift', { at: m.pos }), 700);
    await wait(1600); if (tok !== flow) return;
    const its = [], got = [];
    for (const o of mine) { const r = await net.tx('shop/orders/' + o.id, cur => cur && cur.st === 'got' && cur.got === uid() ? { ...cur, st: 'open', tOpen: now() } : undefined); if (r.committed) its.push(...(r.value.items || [])); }
    ctx.publish({ hold: null }); ctx.goIdle();
    if (!its.length) return;
    const mk = {}, gf = {};
    for (const x of its) {
      if (x.c === 'dev' || x.c === 'fur') { await net.set('owned/' + x.k, true); if (x.k === 'tv55' && ctx.tvGone && ctx.tvGone()) ctx.buyTV(true); const s = findItem(x.c, x.k); got.push(s ? s.icon + ' ' + s.name : x.k); }
      else if (x.c === 'mkt') { const s = MKT[x.k]; if (s) { mk[x.k] = (mk[x.k] || 0) + s.u; got.push(s.icon); } }
      else if (x.c === 'gift') { gf[x.k] = (gf[x.k] || 0) + 1; got.push(GIFTS[x.k]?.icon || '🎁'); }
      else if (x.c === 'wear') { await net.set(`shop/wear/${x.by || uid()}/${x.k}`, true); got.push(WEAR[x.k]?.ic || '👕'); }
      else if (x.c === 'pic') got.push('🖼️');   // البرواز متسجّل من ساعة الشرا، وبيبقى جاهز لما كرتونته تتفتح
    }
    if (Object.keys(mk).length) await net.tx('shop/pantry', cur => { const o2 = { ...(cur || {}) }; for (const [k, n] of Object.entries(mk)) o2[k] = (o2[k] || 0) + n; return o2; });
    if (Object.keys(gf).length) await net.tx('shop/inv/' + uid(), cur => { const o2 = { ...(cur || {}) }; for (const [k, n] of Object.entries(gf)) o2[k] = (o2[k] || 0) + n; return o2; });
    sfx('success');
    const hasM = Object.keys(mk).length, hasG = Object.keys(gf).length, hasW = its.some(x => x.c === 'wear');
    toast(`فتحت الكرتونة: ${got.join(' ')} 🎉${hasM ? ' الحاجة اتحطت في التلاجة 🧊' : ''}${hasG ? ` الهدية معاك، روح لحبيبك ودوس عليه 🎁` : ''}${hasW ? ' اللبس في الدولاب 👕' : ''}`, 4500);
    if (its.some(x => x.c === 'pic') && ext.pic) ext.pic.opened();
    const dv = its.find(x => x.c === 'dev' || x.c === 'fur');
    if (dv) ctx.focus(dv.k);
  }

  /* ======================= الهدايا ======================= */
  const myInv = () => inv[uid()] || {};
  function mateActions(p) {
    const a = [], g = p.data.g;
    for (const [k, n] of Object.entries(myInv())) if (n > 0 && GIFTS[k]) a.push({ id: 'gift:' + k, sh: 1, label: `اد${g === 'f' ? 'يها' : 'يله'} ${GIFTS[k].icon} ${GIFTS[k].name}` });
    return a;
  }
  function frontOf(pc) {
    const y = pc.yaw;
    const cands = [[pc.pos.x + Math.sin(y) * .62, pc.pos.z + Math.cos(y) * .62], [pc.pos.x + Math.cos(y) * .6, pc.pos.z - Math.sin(y) * .6], [pc.pos.x - Math.cos(y) * .6, pc.pos.z + Math.sin(y) * .6]];
    for (const c of cands) if (ctx.grid().freeAt(c[0], c[1])) return { x: c[0], z: c[1] };
    const f = ctx.grid().nearestFree(pc.pos.x, pc.pos.z, 2); return f ? { x: f[0], z: f[1] } : { x: pc.pos.x, z: pc.pos.z };
  }
  function giveGift(k) {
    const p = ctx.partnerHere(), G = GIFTS[k];
    if (!p) return toast('حبيبك مش هنا دلوقتي 💔 الهدية هتفضل معاك');
    if (!(myInv()[k] > 0)) return;
    if (st().hold) return toast('إيدك مشغولة ✋');
    const tok = ++flow, pc = p.char, f = frontOf(pc);
    ctx.publish({ hold: 'gift:' + k });
    ctx.walkTo(f.x, f.z, async () => {
      const m = me(); m.face(pc.pos.x, pc.pos.z); m.act('give'); ctx.publish({ act: 'give', obj: null, face: [pc.pos.x, pc.pos.z], hold: 'gift:' + k });
      await wait(1300); if (tok !== flow) return;
      const r = await net.tx('shop/inv/' + uid() + '/' + k, cur => (cur || 0) > 0 ? cur - 1 : undefined);
      ctx.publish({ hold: null }); ctx.goIdle();
      if (!r.committed) return;
      net.event(p.uid, { type: 'gift', k, name: ctx.myName(), g: ctx.myG(), x: m.pos.x, z: m.pos.z });
      sfx(k === 'ring' ? 'zaffa' : 'kiss', { at: pc.pos, vol: .7 });
      ctx.flyEmoji(pc, '❤️'); setTimeout(() => ctx.flyEmoji(pc, G.icon), 400);
      ctx.reward({ love: G.love, xp: 10 + G.love * 2 }, `${p.data.name} ${vf(p.data.g, 'فرح', 'فرحت')} بال${G.name} ${G.icon}❤️`);
      if (k === 'rose') net.set('shop/gifts/rose', { t: now(), by: uid() });
      if (k === 'teddy') net.tx('shop/gifts/teddy', cur => (cur || 0) + 1);
      if (k === 'ring') { net.set('shop/gifts/ring/' + p.uid, { t: now(), by: uid() }); ringParty(p.data.name, true); }
      const nm = ctx.myName(), g = ctx.myG();
      net.tx(`album/gift_${k}_${ctx.today()}_${uid()}`, cur => cur ? undefined : { text: k === 'ring' ? `${nm} ${vf(g, 'لبّس', 'لبّست')} ${p.data.name} خاتم دهب 💍❤️ أحلى يوم` : `${nm} ${vf(g, 'جاب', 'جابت')} لـ${p.data.name} ${G.name} ${G.icon} ${vf(p.data.g, 'وفرح', 'وفرحت')} بي${k === 'choco' || k === 'ring' ? 'ها' : 'ه'} ❤️`, t: now() })
        .then(x => x && x.committed && toast('📸 اتسجلت في ألبومكم', 2200));
    }, { hold: 'gift:' + k });
  }
  function ringParty(name, giver) {
    ctx.modal(`<div style="text-align:center"><div style="font-size:64px">💍</div><h3 style="margin:0">${giver ? `${esc(name)} لبست الخاتم!` : `${esc(name)} لبّسك خاتم!`}</h3><p style="color:var(--muted)">أحلى لحظة في بيتنا ❤️ الخاتم هيفضل في إيدك</p></div>`);
    sfx('boom'); setTimeout(() => sfx('applause'), 600);
  }
  function onEvent(ev) {
    if (ev.type === 'psInvite') { toast(`${ev.name} ${vf(ev.g, 'عازمك', 'عازماك')} على ماتش بلايستيشن 🎮⚽ دوس على البلايستيشن اللي تحت التلفزيون`, 5000); sfx('pop'); return true; }
    if (ev.type !== 'gift') return false;
    const G = GIFTS[ev.k]; if (!G) return true;
    const m = me();
    if (!LYING.includes(m.mode) && m.mode !== 'walk') { ctx.cancelTimed(); m.clearPose(); m.path = []; m.face(ev.x, ev.z); m.act(ev.k === 'choco' ? 'eat' : 'laugh'); ctx.publish({ act: ev.k === 'choco' ? 'eat' : 'laugh', obj: null, face: [ev.x, ev.z], hold: 'gift:' + ev.k }); setTimeout(() => { ctx.publish({ hold: null }); if (['eat', 'laugh'].includes(m.mode)) ctx.goIdle(); }, 4500); }
    sfx(ctx.myG() === 'f' ? 'laughF' : 'laughM', { at: m.pos, vol: .6 });
    ctx.flyEmoji(m, '😍'); setTimeout(() => ctx.flyEmoji(m, G.icon), 500);
    setTimeout(() => ctx.bubble(m, ev.k === 'ring' ? 'يا حبيبي ده تحفة 😭💍❤️' : ev.k === 'choco' ? 'الله! بموت في الشوكولاتة 🍫😋' : ev.k === 'teddy' ? 'الدبدوب ده هنام في حضنه 🧸🥹' : 'الورد ده يجنن 💐 تسلم إيدك'), 900);
    toast(`${ev.name} ${vf(ev.g, 'جابلك', 'جابتلك')} ${G.name} ${G.icon}❤️`, 3500);
    if (ev.k === 'ring') ringParty(ev.name, false);
    return true;
  }

  /* ======================= شكل الحاجات في الإيد ======================= */
  const MAT = {};
  const mt = (c, o = {}) => MAT[c + JSON.stringify(o)] || (MAT[c + JSON.stringify(o)] = new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o }));
  function extraProp(h) {
    const g = new THREE.Group();
    if (h.t === 'box') {
      const b = new THREE.Mesh(new THREE.BoxGeometry(.36, .26, .3), mt('#c49a6c', { roughness: .9 })); b.position.y = .1; g.add(b);
      const tp = new THREE.Mesh(new THREE.BoxGeometry(.37, .012, .07), mt('#d8c48a', { roughness: .5 })); tp.position.y = .235; g.add(tp);
      const lb = new THREE.Mesh(new THREE.PlaneGeometry(.12, .08), mt('#ffffff')); lb.position.set(.07, .12, .151); g.add(lb);
      return g;
    }
    if (h.t === 'bag') {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, .3, 10), mt('#f2f2ee', { roughness: .8, transparent: true, opacity: .92 })); b.position.y = .08; g.add(b);
      [['#e2432b', -.05], ['#4f8a2e', .05], ['#f0d08a', 0]].forEach(([c, x], i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), mt(c)); s.position.set(x, .25, (i - 1) * .04); g.add(s); });
      const hd = new THREE.Mesh(new THREE.TorusGeometry(.07, .01, 6, 12, Math.PI), mt('#f2f2ee')); hd.position.y = .24; g.add(hd);
      return g;
    }
    if (h.t === 'pad') {
      const b = new THREE.Mesh(new THREE.BoxGeometry(.15, .03, .07), mt('#1c1d22', { roughness: .4 })); g.add(b);
      [-.06, .06].forEach(x => { const s = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), mt('#1c1d22', { roughness: .4 })); s.position.set(x, 0, -.025); s.scale.set(1, .6, 1.3); g.add(s); });
      const l = new THREE.Mesh(new THREE.BoxGeometry(.04, .005, .01), mt('#4aa3ff', { emissive: '#2a7aff', emissiveIntensity: .8 })); l.position.set(0, .017, -.02); g.add(l);
      return g;
    }
    if (h.t === 'gift') {
      if (h.d === 'rose') {
        const w = new THREE.Mesh(new THREE.ConeGeometry(.09, .3, 10, 1, true), mt('#f6e7f0', { side: THREE.DoubleSide })); w.rotation.x = Math.PI; w.position.y = .1; g.add(w);
        for (let i = 0; i < 7; i++) { const a = i * .9, r = i ? .05 : 0; const f = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), mt(i % 3 ? '#d81b45' : '#ff5a7a')); f.position.set(Math.cos(a) * r, .27 + (i % 2) * .02, Math.sin(a) * r); g.add(f); }
      } else if (h.d === 'choco') {
        const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .03, .2), mt('#7a1f2b', { roughness: .4 })); g.add(b);
        const r = new THREE.Mesh(new THREE.BoxGeometry(.21, .032, .03), mt('#d8b04a', { metalness: .6, roughness: .3 })); g.add(r);
      } else if (h.d === 'teddy') g.add(teddy(.6));
      else if (h.d === 'ring') {
        const b = new THREE.Mesh(new THREE.BoxGeometry(.07, .05, .07), mt('#a3122b', { roughness: .5 })); b.position.y = .025; g.add(b);
        const r = new THREE.Mesh(new THREE.TorusGeometry(.018, .004, 6, 16), mt('#f2c84b', { metalness: .9, roughness: .2 })); r.position.y = .07; g.add(r);
      }
      return g;
    }
    return null;
  }
  function teddy(k = 1) {
    const g = new THREE.Group(), b = mt('#b07a48', { roughness: .95 }), l = mt('#e4c49a', { roughness: .95 });
    const s = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); g.add(o); o.castShadow = true; return o; };
    s(.12, b, 0, .12, 0, 1, 1.1, .9); s(.07, l, 0, .11, .07, 1, 1.1, .5);
    s(.09, b, 0, .3, 0); s(.035, l, 0, .28, .075); [-.07, .07].forEach(x => { s(.035, b, x, .38, 0); s(.04, b, x * 1.6, .17, .03, .8, 1.3, .8); s(.045, b, x * 1.1, .02, .06, .9, .8, 1.2); });
    [-.03, .03].forEach(x => s(.012, mt('#111'), x, .32, .08));
    g.scale.setScalar(k); return g;
  }

  /* ======================= الهدايا في البيت ======================= */
  let vase = null, bears = [], rings = new Map();
  function drawGifts() {
    // بوكيه الورد على السفرة 3 أيام
    const rose = gifts.rose && now() - gifts.rose.t < 3 * 864e5, tb = world.items.table;
    if (rose && !vase && tb) {
      vase = new THREE.Group();
      const v = new THREE.Mesh(new THREE.CylinderGeometry(.06, .045, .2, 14), mt('#9fd3e8', { transparent: true, opacity: .55, roughness: .05 })); v.position.y = .1; vase.add(v);
      for (let i = 0; i < 9; i++) { const a = i * .7, r = i ? .06 : 0; const st2 = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .25, 4), mt('#3f7a2a')); st2.position.set(Math.cos(a) * r * .4, .27, Math.sin(a) * r * .4); vase.add(st2); const f = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), mt(i % 3 ? '#d81b45' : '#ff7a9a')); f.position.set(Math.cos(a) * r, .4 + (i % 2) * .03, Math.sin(a) * r); vase.add(f); }
      vase.position.set(0, .79, 0); tb.obj.add(vase);
    } else if (!rose && vase) { vase.parent && vase.parent.remove(vase); vase = null; }
    // الدباديب على السرير
    const n = Math.min(3, gifts.teddy || 0), bed = world.items.bed;
    // بيت الصحاب: الدباديب فوق الدواليب (السرير الفردي مفيهوش مكان)
    while (bears.length < n && world.wards) { const t = teddy(1); t.position.set(0, 2.21, .06); t.scale.x /= .7; world.wards[bears.length].obj.add(t); bears.push(t); }
    while (bears.length < n && bed) { const t = teddy(1); const i = bears.length; t.position.set(-.55 + i * .5, .62, -.75); t.rotation.y = 0; t.userData.bear = i; t.userData.home = t.position.clone(); bed.obj.add(t); bears.push(t); }
  }
  // الخاتم في الإيد الشمال
  function updateRings() {
    const R = gifts.ring || {};
    const chars = [[uid(), me()], ...[...ctx.others().entries()].map(([u, o]) => [u, o.data?.on ? o.char : null])];
    for (const [u, c] of chars) {
      if (!c) continue;
      let r = rings.get(c);
      if (!R[u] || !c.model) { if (r) { r.parent && r.parent.remove(r); rings.delete(c); } continue; }
      const hand = c.model.getObjectByName('Bip01_L_Finger1') || c.model.getObjectByName('Bip01_L_Hand');
      if (!hand) continue;
      if (!r || r.parent !== hand) {
        if (r) r.parent && r.parent.remove(r);
        r = new THREE.Mesh(new THREE.TorusGeometry(.012, .0035, 6, 14), mt('#f2c84b', { metalness: .9, roughness: .2, emissive: '#5a3a00', emissiveIntensity: .3 }));
        const s = 1 / (hand.getWorldScale(new THREE.Vector3()).x || 1); r.scale.setScalar(s); r.rotation.y = Math.PI / 2;
        hand.add(r); rings.set(c, r);
      }
    }
  }

  /* ======================= التكييف ======================= */
  const AC_ON_COST = 0, AC_MAX = 2 * 3600e3, TARGET_C = 23, TARGET_H = 24;
  const acOn = () => !!(ac && ac.on && now() - ac.t0 < AC_MAX && world.items.ac && !(ctx.noPower && ctx.noPower()));
  function roomTemp() {
    const out = outsideTemp(now()), base = out + 2.5;
    if (!acOn()) {
      // بعد ما يتقفل بيرجع لحرارة الجو بالراحة
      if (ac && ac.off && now() - ac.off < 20 * 60000) { const k = Math.exp(-(now() - ac.off) / 300000); return base + ((ac.tOff ?? base) - base) * k; }
      return base;
    }
    const target = base > TARGET_C ? TARGET_C : base < 20 ? TARGET_H : base;
    return target + (base - target) * Math.exp(-(now() - ac.t0) / 60000);
  }
  const acMode = () => outsideTemp(now()) + 2.5 >= 20 ? 'cool' : 'heat';
  async function acToggle() {
    const it = world.items.ac; if (!it) return;
    const tok = ++flow, sp = it.spots[0];
    ctx.walkTo(sp.ax, sp.az, async () => {
      me().face(it.x, it.z); me().act('give'); ctx.publish({ act: 'give', obj: null, face: [it.x, it.z] });
      await wait(700); if (tok !== flow) return;
      ctx.goIdle();
      sfx('click', { at: { x: it.x, z: it.z } }); setTimeout(() => sfx('tick', { at: { x: it.x, z: it.z } }), 200);
      if (acOn()) { await net.set('shop/ac', { on: false, off: now(), tOff: Math.round(roomTemp() * 10) / 10, by: uid() }); toast('قفلت التكييف 🔕'); return; }
      const r = await net.tx('eco', cur => { cur = cur || { coins: 0 }; if ((cur.coins || 0) < AC_ON_COST) return undefined; return { ...cur, coins: cur.coins - AC_ON_COST }; });
      if (!r.committed) return toast(`محتاجين ${money(AC_ON_COST)} للكهربا 😅`);
      await net.set('shop/ac', { on: true, t0: now(), by: uid(), mode: acMode() });
      const m = acMode();
      toast(`${m === 'cool' ? '❄️ التكييف شغال على 23° تبريد' : '🔥 التكييف شغال على 24° تدفية'} · بيتحسب على عداد الكهربا · هيقفل لوحده بعد ساعتين`, 4000);
    });
  }
  // هوا طالع من التكييف
  const airTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const air = Array.from({ length: ctx.mobile ? 8 : 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: airTex, transparent: true, depthWrite: false, opacity: 0, fog: false })); s.visible = false; scene.add(s); return { s, life: 0 }; });
  let airAcc = 0, hotT = 40, flapK = 0;
  const _a = new THREE.Vector3(), _d = new THREE.Vector3();
  function updateAC(dt) {
    const it = world.items.ac, on = acOn() && ctx.place() === 'home';
    if (it && it.obj.userData.flap) { flapK += ((on ? 1 : 0) - flapK) * Math.min(1, dt * 2); it.obj.userData.flap.rotation.x = -flapK * .7; }
    if (on && it) {
      ctx.loopOn('shop_ac', 'fridge_hum', { at: { x: it.x, z: it.z }, far: 9, vol: .35, rate: 1.25 });
      it.obj.localToWorld(_a.set(0, -.12, .16)); _d.set(1, 0, 0).applyQuaternion(it.obj.quaternion);
      _d.set(0, -.35, .9).applyQuaternion(it.obj.quaternion);
      airAcc += dt * 7;
      while (airAcc > 1) { airAcc--; const p = air.find(x => x.life <= 0); if (!p) break; p.life = 1.6; p.s.position.copy(_a).add(_d.clone().multiplyScalar(.05)); p.s.position.x += (Math.random() - .5) * .3 * Math.abs(_d.z); p.s.position.z += (Math.random() - .5) * .3 * Math.abs(_d.x); p.v = _d.clone().multiplyScalar(.9 + Math.random() * .3); p.s.material.color.set(acMode() === 'cool' ? '#cfefff' : '#ffd9b8'); p.s.visible = true; }
    } else { ctx.loopOff('shop_ac', .6); airAcc = 0; }
    for (const p of air) {
      if (p.life <= 0) continue;
      p.life -= dt; if (p.life <= 0) { p.s.visible = false; continue; }
      const k = 1 - p.life / 1.6;
      p.s.position.addScaledVector(p.v, dt); p.v.y -= dt * .15;
      p.s.scale.setScalar(.12 + k * .4); p.s.material.opacity = Math.sin(k * Math.PI) * .32;
    }
    // الحر والبرد بيبان على الشخصية
    const m = me();
    if (m && ctx.place() === 'home' && ctx.inside(m.pos.x, m.pos.z) && !LYING.includes(m.mode) && (hotT -= dt) <= 0) {
      hotT = 120 + Math.random() * 60;
      const T = roomTemp();
      if (T >= 30) { ctx.bubble(m, ['الجو حر أوي 🥵', 'إيه الحر ده 😩 حد يشغّل التكييف', 'أنا سايح 🥵💦'][Math.floor(Math.random() * 3)]); ctx.flyEmoji(m, '💦'); }
      else if (T <= 16) { ctx.bubble(m, ['الدنيا ساقعة 🥶', 'إيدي اتلجت 🥶'][Math.floor(Math.random() * 2)]); }
      else if (acOn() && Math.random() < .4) ctx.bubble(m, acMode() === 'cool' ? 'آآه، هوا ساقع 😌' : 'الجو بقى دافي ولذيذ 😌');
    }
    if (ac && ac.on && now() - ac.t0 >= AC_MAX && ac.by === uid()) net.set('shop/ac', { on: false, off: now(), tOff: TARGET_C, by: uid() });
  }

  /* ======================= الميكروويف ======================= */
  let mw = null;   // {dish, ready, by}
  function microCook(k) {
    const it = world.items.micro; if (!it) return;
    if (st().hold) return toast('إيدك مشغولة ✋');
    if (missing(k).length) return toast(`مفيش ${MKT[k === 'pizza' ? 'fpizza' : 'corn'].name} في التلاجة 🛒 اطلب من السوبرماركت`);
    if (mw && now() < mw.ready + 60000) return toast('في حاجة جوه الميكروويف ⏳');
    const tok = ++flow, sp = it.spots[0], d = DISHES[k];
    ctx.walkTo(sp.ax, sp.az, async () => {
      me().setPose('take', sp); ctx.publish({ act: 'take', obj: 'micro', sp: 0 });
      await wait(1200); if (tok !== flow) return;
      if (!(await use(k))) { ctx.goIdle(); return toast('المكونات خلصت 🛒'); }
      sfx('latch', { at: { x: it.x, z: it.z } }); setTimeout(() => sfx('tick', { at: { x: it.x, z: it.z } }), 300);
      const t = now();
      await net.set('shop/mw', { dish: k, ready: t + d.cook * 1000 * (FAST ? .2 : 1), by: uid(), t });
      ctx.goIdle();
      toast(`${d.ic} ال${d.n} في الميكروويف، ${d.cook} ثانية بس ⚡`, 2500);
    });
  }
  function microTake() {
    const it = world.items.micro; if (!it || !mw) return;
    if (now() < mw.ready) return toast(`لسه ${Math.ceil((mw.ready - now()) / 1000)} ثانية ⏳`);
    if (st().hold) return toast('إيدك مشغولة ✋');
    const tok = ++flow, sp = it.spots[0];
    ctx.walkTo(sp.ax, sp.az, async () => {
      me().setPose('take', sp); ctx.publish({ act: 'take', obj: 'micro', sp: 0 });
      await wait(900); if (tok !== flow) return;
      let got = null;
      const r = await net.tx('shop/mw', cur => { if (!cur || now() < cur.ready) return undefined; got = cur; return null; });
      ctx.goIdle();
      if (!r.committed || !got) return;
      ctx.publish({ hold: `plate:${got.dish}:2:0` });
      sfx('cutlery', { at: { x: it.x, z: it.z } });
      toast(`${DISHES[got.dish].ic} سخن ومولّع! كُله أو أكّل بيه حبيبك ❤️`, 3000);
    });
  }
  let mwDing = 0;
  function updateMicro(dt) {
    const it = world.items.micro; if (!it) return;
    const on = mw && !mw.pz && now() < mw.ready && ctx.place() === 'home';
    const lt = it.obj.userData.light;
    if (lt) { lt.material.emissiveIntensity = on ? 1.2 : 0; if (it.obj.userData.plate) it.obj.userData.plate.rotation.y += on ? dt * 2 : 0; }
    if (on) ctx.loopOn('shop_mw', 'fridge_hum', { at: { x: it.x, z: it.z }, far: 8, vol: .4, rate: 1.6 }); else ctx.loopOff('shop_mw', .2);
    if (mw && now() >= mw.ready && mwDing !== mw.t && ctx.place() === 'home') { mwDing = mw.t; sfx('ding', { at: { x: it.x, z: it.z }, far: 30, vol: 1 }); setTimeout(() => sfx('ding', { at: { x: it.x, z: it.z }, far: 30, vol: 1 }), 450); if (mw.by === uid()) toast('🔔 تيييت! الميكروويف خلص', 2500); }
  }

  /* ======================= البلايستيشن: ماتش كورة ======================= */
  const PW = 200, PH = 120, GOAL = [44, 76], WIN = 3;
  let ps = null, psUI = null, psIn = { x: 0, y: 0, k: 0 }, psLocal = null, psPubT = 0, psInT = 0, psRemote = {}, psPrev = null;
  const psCpu = () => ps && ps.p && ps.p[1] === 'cpu';
  const psHost = () => ps && ps.on && (psCpu() ? ps.p[0] === uid() : [ps.p[0], ps.p[1]].filter(isOn).sort()[0] === uid());
  const psSide = () => !ps || !ps.on ? -1 : ps.p[0] === uid() ? 0 : ps.p[1] === uid() ? 1 : -1;
  function psStart() {
    const it = world.items.ps; if (!it) return;
    if (ps && ps.on && now() - ps.t < 5 * 60000) {
      if (psSide() >= 0) return showPS();
      if (ps.p[1] === 'cpu' || ps.p[1] === null) { net.tx('ps/g', cur => cur && cur.on && (cur.p[1] === 'cpu' || !cur.p[1]) && cur.p[0] !== uid() ? { ...cur, p: [cur.p[0], uid()], n: [cur.n[0], ctx.myName()], sc: [0, 0], t: now() } : undefined).then(r => { if (r.committed) { sitDown(); toast('دخلت الماتش 🎮⚽'); } }); return; }
      return toast('في ماتش شغال 🎮');
    }
    ctx.tvOn && ctx.tvOn();
    const p = ctx.partnerHere();
    const g = { on: true, t: now(), p: [uid(), p ? null : 'cpu'], n: [ctx.myName(), p ? p.data.name : 'الكمبيوتر'], sc: [0, 0] };
    net.set('ps/g', g).then(() => {
      sitDown();
      if (p) { net.event(p.uid, { type: 'psInvite', name: ctx.myName(), g: ctx.myG() }); toast(`عزمت ${p.data.name} على ماتش 🎮 لحد ما ${vf(p.data.g, 'يدخل', 'تدخل')} هتلعب قدام الكمبيوتر`, 3500); setTimeout(() => net.tx('ps/g', cur => cur && cur.on && cur.p[1] === null ? { ...cur, p: [cur.p[0], 'cpu'] } : undefined), 25000); }
    });
  }
  function sitDown() {
    const sofa = world.items.sofa; if (!sofa) return showPS();
    const busy = new Set(); ctx.others().forEach(o => { if (o.data?.on && o.data.obj === 'sofa') busy.add(o.data.sp || 0); });
    const sp = busy.has(0) ? 1 : 0;
    ctx.sitAt('sofa', sp, 'sit');
    setTimeout(() => { ctx.publish({ hold: 'pad' }); showPS(); }, 600);
  }
  function showPS() {
    if (psUI) return;
    psUI = document.createElement('div'); psUI.className = 'psui';
    psUI.innerHTML = `<div class="pshead"><b class="psn0"></b><span class="pssc">0 - 0</span><b class="psn1"></b><button class="psx">✕</button></div><canvas width="400" height="240"></canvas>
      <div class="pspad"><div class="psjoy"><i></i></div><button class="pskick">⚽ شوط</button></div>`;
    document.body.appendChild(psUI);
    const joy = psUI.querySelector('.psjoy'), knob = joy.querySelector('i');
    let jid = null;
    const mv = e => { const r = joy.getBoundingClientRect(), R = r.width / 2; let dx = e.clientX - r.left - R, dy = e.clientY - r.top - R; const L = Math.hypot(dx, dy); if (L > R * .8) { dx *= R * .8 / L; dy *= R * .8 / L; } knob.style.transform = `translate(${dx}px,${dy}px)`; psIn.x = dx / (R * .8); psIn.y = dy / (R * .8); };
    joy.addEventListener('pointerdown', e => { jid = e.pointerId; joy.setPointerCapture(jid); mv(e); });
    joy.addEventListener('pointermove', e => { if (e.pointerId === jid) mv(e); });
    const up = e => { if (e.pointerId !== jid) return; jid = null; psIn.x = psIn.y = 0; knob.style.transform = ''; };
    joy.addEventListener('pointerup', up); joy.addEventListener('pointercancel', up);
    const kick = psUI.querySelector('.pskick');
    kick.addEventListener('pointerdown', e => { e.preventDefault(); psIn.k = now(); try { navigator.vibrate && navigator.vibrate(15); } catch { } });
    psUI.querySelector('.psx').onclick = () => psQuit();
    psKeys = e => { const d = e.type === 'keydown'; const k = e.code; if (k === 'ArrowLeft' || k === 'KeyA') psIn.x = d ? -1 : 0; if (k === 'ArrowRight' || k === 'KeyD') psIn.x = d ? 1 : 0; if (k === 'ArrowUp' || k === 'KeyW') psIn.y = d ? -1 : 0; if (k === 'ArrowDown' || k === 'KeyS') psIn.y = d ? 1 : 0; if (d && k === 'Space') psIn.k = now(); };
    addEventListener('keydown', psKeys); addEventListener('keyup', psKeys);
  }
  let psKeys = null;
  function hidePS() { if (!psUI) return; psUI.remove(); psUI = null; if (psKeys) { removeEventListener('keydown', psKeys); removeEventListener('keyup', psKeys); psKeys = null; } if (st().hold === 'pad') ctx.publish({ hold: null }); }
  async function psQuit() {
    hidePS();
    if (ps && ps.on && psSide() >= 0) await net.tx('ps/g', cur => cur && cur.on ? { ...cur, on: false, end: now(), quit: uid() } : undefined);
    ctx.goIdle();
  }
  const newSim = () => ({ b: [PW / 2, PH / 2, 0, 0], p: [[40, PH / 2, 1, 0], [PW - 40, PH / 2, -1, 0]], sc: [0, 0], kickT: [0, 0], pause: 1.2 });
  function stepSim(S, dt, inA, inB) {
    if (S.pause > 0) { S.pause -= dt; return null; }
    const ins = [inA, inB];
    for (let i = 0; i < 2; i++) {
      const p = S.p[i], I = ins[i] || { x: 0, y: 0 };
      const L = Math.hypot(I.x, I.y);
      if (L > .15) { p[0] += I.x / Math.max(1, L) * 70 * dt; p[1] += I.y / Math.max(1, L) * 70 * dt; p[2] = I.x / L; p[3] = I.y / L; }
      p[0] = Math.max(6, Math.min(PW - 6, p[0])); p[1] = Math.max(6, Math.min(PH - 6, p[1]));
      const b = S.b, dx = b[0] - p[0], dy = b[1] - p[1], d = Math.hypot(dx, dy) || 1;
      if (d < 9) { b[0] = p[0] + dx / d * 9; b[1] = p[1] + dy / d * 9; const v = Math.max(40, Math.hypot(b[2], b[3]) * .6); b[2] = dx / d * v + p[2] * 30; b[3] = dy / d * v + p[3] * 30; }
      if (I.k && I.k !== S.kickT[i] && d < 15) {
        S.kickT[i] = I.k;
        const gx = i === 0 ? PW : 0, gy = PH / 2 + (Math.random() - .5) * 26;
        const ax = gx - b[0], ay = gy - b[1], al = Math.hypot(ax, ay) || 1;
        b[2] = (ax / al * .65 + p[2] * .35) * 190; b[3] = (ay / al * .65 + p[3] * .35) * 190;
        S.kicked = (S.kicked || 0) + 1;
      } else if (I.k) S.kickT[i] = I.k;
    }
    const b = S.b;
    b[0] += b[2] * dt; b[1] += b[3] * dt;
    const fr = Math.pow(.45, dt); b[2] *= fr; b[3] *= fr;
    if (b[1] < 3 || b[1] > PH - 3) { b[3] = -b[3] * .8; b[1] = Math.max(3, Math.min(PH - 3, b[1])); }
    const inGoal = b[1] > GOAL[0] && b[1] < GOAL[1];
    if (b[0] < 3 || b[0] > PW - 3) {
      if (inGoal) { const who = b[0] < 3 ? 1 : 0; S.sc[who]++; S.b = [PW / 2, PH / 2, 0, 0]; S.p[0][0] = 40; S.p[0][1] = PH / 2; S.p[1][0] = PW - 40; S.p[1][1] = PH / 2; S.pause = 1.5; return who; }
      b[2] = -b[2] * .8; b[0] = Math.max(3, Math.min(PW - 3, b[0]));
    }
    return null;
  }
  function cpuIn(S) {
    const p = S.p[1], b = S.b;
    const tx = b[0] + 8, ty = b[1];
    const dx = tx - p[0], dy = ty - p[1], d = Math.hypot(dx, dy) || 1;
    const k = Math.hypot(b[0] - p[0], b[1] - p[1]) < 13 && b[0] < p[0] + 4 && Math.random() < .08 ? now() : 0;
    return { x: dx / d * .82, y: dy / d * .82, k };
  }
  async function goal(who, S) {
    sfx(who === psSide() || (psCpu() && who === 0) ? 'applause' : 'whistle', { vol: .7 });
    const sc = S.sc.slice();
    const done = sc[0] >= WIN || sc[1] >= WIN;
    await net.tx('ps/g', cur => cur && cur.on ? { ...cur, sc, ...(done ? { on: false, end: now(), win: sc[0] > sc[1] ? 0 : 1 } : {}) } : undefined);
  }
  function drawPitch(g, w, h, S) {
    const k = w / PW;
    g.fillStyle = '#2f8f3e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++) if (i % 2) { g.fillStyle = '#2a8538'; g.fillRect(i * w / 10, 0, w / 10, h); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(1, k * 1.2);
    g.strokeRect(2 * k, 2 * k, w - 4 * k, h - 4 * k); g.beginPath(); g.moveTo(w / 2, 2 * k); g.lineTo(w / 2, h - 2 * k); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 16 * k, 0, 7); g.stroke();
    g.strokeRect(2 * k, 34 * k, 22 * k, 52 * k); g.strokeRect(w - 24 * k, 34 * k, 22 * k, 52 * k);
    g.fillStyle = '#ffffff'; g.fillRect(0, GOAL[0] * k, 3 * k, (GOAL[1] - GOAL[0]) * k); g.fillRect(w - 3 * k, GOAL[0] * k, 3 * k, (GOAL[1] - GOAL[0]) * k);
    if (!S) return;
    const cols = ['#2f6fe0', '#e0322f'];
    S.p.forEach((p, i) => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(p[0] * k + 2 * k, p[1] * k + 3 * k, 6 * k, 4 * k, 0, 0, 7); g.fill(); g.fillStyle = cols[i]; g.beginPath(); g.arc(p[0] * k, p[1] * k, 6 * k, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5 * k; g.stroke(); });
    g.fillStyle = '#fff'; g.beginPath(); g.arc(S.b[0] * k, S.b[1] * k, 3.2 * k, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = .8 * k; g.stroke();
    if (S.pause > 0 && ps && ps.on) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h / 2 - 14 * k, w, 28 * k); g.fillStyle = '#fff'; g.font = `bold ${14 * k}px Cairo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(S.sc[0] + S.sc[1] ? 'جووووون! ⚽' : 'يلا بينا ⚽', w / 2, h / 2); }
  }
  function updatePS(dt) {
    if (!ps || !ps.on) { if (psUI) hidePS(); psLocal = null; return; }
    if (now() - ps.t > 6 * 60000) { if (psHost()) net.tx('ps/g', cur => cur && cur.on ? { ...cur, on: false, end: now() } : undefined); return; }
    const side = psSide();
    if (psHost()) {
      if (!psLocal || psLocal.gt !== ps.t) psLocal = { ...newSim(), gt: ps.t, sc: (ps.sc || [0, 0]).slice() };
      const S = psLocal;
      const mine = side === 0 ? psIn : (psRemote[ps.p[0]] || {});
      const other = psCpu() ? cpuIn(S) : side === 1 ? psIn : (psRemote[ps.p[1]] || {});
      const g2 = stepSim(S, dt, side === 1 ? (psRemote[ps.p[0]] || {}) : mine, side === 1 ? psIn : other);
      if (g2 !== null) goal(g2, S);
      if (!psCpu() && (psPubT -= dt) <= 0) { psPubT = .09; net.set('ps/s', { b: S.b.map(v => Math.round(v * 10) / 10), p: S.p.map(p => p.map(v => Math.round(v * 100) / 100)), pa: Math.max(0, Math.round(S.pause * 10) / 10), gt: ps.t }); }
    } else if (side >= 0 && (psInT -= dt) <= 0) { psInT = .08; net.set('ps/in/' + uid(), { x: Math.round(psIn.x * 100) / 100, y: Math.round(psIn.y * 100) / 100, k: psIn.k }); }
    if (side >= 0 && !psUI) showPS();
    if (psUI) {
      const S = psHost() ? psLocal : psView();
      const c = psUI.querySelector('canvas'), g = c.getContext('2d');
      drawPitch(g, c.width, c.height, S);
      const sc = ps.sc || [0, 0];
      psUI.querySelector('.pssc').textContent = `${sc[0]} - ${sc[1]}`;
      psUI.querySelector('.psn0').textContent = (ps.n?.[0] || '') + ' 🔵'; psUI.querySelector('.psn1').textContent = '🔴 ' + (ps.n?.[1] || (ps.p[1] === null ? 'مستني…' : ''));
    }
  }
  let psS = null, psSPrev = null, psST = 0;
  function psView() {
    if (!psS || psS.gt !== ps.t) return { ...newSim(), pause: 0 };
    const k = Math.min(1, (performance.now() - psST) / 90);
    const A = psSPrev && psSPrev.gt === psS.gt ? psSPrev : psS;
    const L = (a, b) => a + (b - a) * k;
    return { b: psS.b.map((v, i) => L(A.b[i], v)), p: psS.p.map((p, i) => p.map((v, j) => L(A.p[i][j], v))), sc: ps.sc || [0, 0], pause: psS.pa || 0 };
  }
  // الشاشة في البيت بتعرض الماتش وهو شغال
  function drawTV(scr) {
    if (!ps || !ps.on || ctx.place() !== 'home') return false;
    const { ctx: g, canvas: c, texture } = scr;
    const S = psHost() ? psLocal : psView();
    drawPitch(g, c.width, c.height, S);
    const sc = ps.sc || [0, 0];
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(c.width / 2 - 40, 4, 80, 20); g.fillStyle = '#fff'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${sc[0]} - ${sc[1]}`, c.width / 2, 14);
    texture.needsUpdate = true; return true;
  }
  function onPS(v) {
    const was = ps; ps = v || null;
    if (was && was.on && ps && !ps.on && ps.end && (was.p[0] === uid() || was.p[1] === uid())) {
      const side = was.p[0] === uid() ? 0 : 1, sc = ps.sc || [0, 0];
      hidePS();
      if (ps.quit) toast('الماتش اتلغى 🎮');
      else {
        const won = ps.win === side, cpu = was.p[1] === 'cpu';
        sfx(won ? 'win' : 'fail');
        ctx.modal(`<div style="text-align:center"><div style="font-size:56px">${won ? '🏆' : '😅'}</div><h3 style="margin:0">${won ? 'كسبت الماتش!' : 'خسرت الماتش'}</h3><p style="color:var(--muted)">${esc(ps.n?.[0] || '')} ${sc[0]} - ${sc[1]} ${esc(ps.n?.[1] || '')}</p></div>`);
        if (side === 0 || !cpu) ctx.reward(cpu ? { coins: won ? 20 : 5, xp: 15 } : { coins: won ? 35 : 15, xp: 25, love: 2 });
        if (!cpu && side === 0) net.tx(`album/ps_${ctx.today()}`, cur => cur ? undefined : { text: `لعبنا ماتش بلايستيشن وخلص ${sc[0]} - ${sc[1]} لـ${ps.win === 0 ? ps.n[0] : ps.n[1]} 🎮⚽`, t: now() });
        ctx.story && ctx.story.count && ctx.story.count('game');
      }
      setTimeout(() => { if (st().act === 'sit') ctx.goIdle(); }, 800);
    }
  }
  net.on('ps/g', onPS);
  net.on('ps/s', v => { if (!v) return; psSPrev = psS; psS = v; psST = performance.now(); });
  net.on('ps/in', v => { psRemote = v || {}; });

  /* ======================= الشاشة الكبيرة ======================= */
  /* (الشكل نفسه في world.js placeShopItem: 'tv55') */

  /* ======================= أفعال على الحاجات ======================= */
  const A = (id, label, x = {}) => ({ id, label, sh: 1, ...x });
  function refresh() {
    const I = world.items;
    if (I.ac) {
      const T = Math.round(roomTemp());
      I.ac.name = `التكييف ${acOn() ? (acMode() === 'cool' ? '❄️' : '🔥') : ''} (الأوضة ${T}°)`;
      I.ac.actions = [A('ac', acOn() ? 'اقفل التكييف 🔕' : `شغّل التكييف (${acMode() === 'cool' ? 'تبريد 23°' : 'تدفية 24°'}) · على عداد الكهربا`)];
    }
    if (I.micro) {
      const a = [];
      if (mw && mw.pz) a.push(A('mwwait', `${DISHES[mw.dish].ic} وقف في نصه، النور كان قاطع`, { disabled: true }));
      else if (mw && now() < mw.ready) a.push(A('mwwait', `${DISHES[mw.dish].ic} بيسخن… ${Math.ceil((mw.ready - now()) / 1000)} ثانية ⏳`, { disabled: true }));
      else if (mw) a.push(A('mwtake', `طلّع ال${DISHES[mw.dish].n} ${DISHES[mw.dish].ic}`));
      else {
        a.push(A('mwpizza', `سخّن بيتزا فروزن 🍕 (عندك ${P().fpizza || 0})`, { disabled: !(P().fpizza > 0) }));
        a.push(A('mwcorn', `اعمل فشار 🍿 (عندك ${P().corn || 0})`, { disabled: !(P().corn > 0) }));
      }
      a.push(A('shopmkt', 'اطلب من السوبرماركت 🛒'));
      I.micro.actions = a;
      I.micro.name = 'الميكروويف ♨️';
    }
    if (I.ps && !K.fr) {
      const live = ps && ps.on;
      I.ps.actions = [A('ps', live ? (psSide() >= 0 ? 'ارجع للماتش 🎮' : ps.p[1] === 'cpu' || !ps.p[1] ? 'ادخل الماتش 🎮⚽' : 'في ماتش شغال 🎮') : 'العب ماتش كورة 🎮⚽')];
    }
    const lb = leftBox();
    if (lb && ctx.place() === 'home') I.parcel = { id: 'parcel', dyn: true, name: 'كرتونة على الباب 📦', actions: [A('pick', 'شيل الكرتونة 📦')], spots: [], x: PORCH[0], z: PORCH[1], ry: 0 };
    else delete I.parcel;
    const rg = ringing();
    if (rg && guy && guy.phase === 'door') I.delivery = { id: 'delivery', dyn: true, name: 'الطيار 🛵', actions: [A('recv', 'استلم الطلب 📦')], spots: [], x: guy.c.pos.x, z: guy.c.pos.z, ry: 0 };
    else delete I.delivery;
  }
  function act(id, item) {
    if (id === 'ac') return acToggle();
    if (id === 'mwpizza') return microCook('pizza');
    if (id === 'mwcorn') return microCook('popcorn');
    if (id === 'mwtake') return microTake();
    if (id === 'shopmkt') { tab = 'mkt'; return open(); }
    if (id === 'ps') return psStart();
    if (id === 'recv') { const o = ringing(); if (o) receive(o); return; }
    if (id === 'pick') { const o = leftBox(); if (o) pickLeft(o); return; }
    if (id === 'fridge') { tab = 'mkt'; return open(true); }
    if (id.startsWith('gift:')) return giveGift(id.slice(5));
  }

  /* ======================= شريط الكرتونة والجرس ======================= */
  const bar = document.createElement('div'); bar.id = 'shopbar'; bar.dataset.pri = 70; bar.className = 'holdbar coupbar hide'; document.body.appendChild(bar);
  bar.addEventListener('click', e => {
    const b = e.target.closest('button[data-s]'); if (!b) return; sfx('click');
    const k = b.dataset.s;
    if (k === 'open') return openBox();
    if (k === 'recv') { const o = ringing(); if (o) receive(o); }
    if (k === 'pick') { const o = leftBox(); if (o) pickLeft(o); }
  });
  let barSig = '';
  function drawBar() {
    const home = ctx.place() === 'home' && ctx.inGame(), h = st().hold || '';
    const mine = myBox(), rg = ringing(), lb = leftBox();
    let sig = '', html = '';
    if (home && mine && /^(box|bag):/.test(h)) { const n = list().filter(x => x.st === 'got' && x.got === uid()).reduce((a, x) => a + (x.items || []).length, 0); sig = 'o' + mine.id + n; html = `<b>📦 طلب من المحل (${n} حاجة)</b><div><button data-s="open">📦 افتح الكرتونة</button></div>`; }
    else if (home && rg && guy && guy.phase === 'door' && !h) { sig = 'r' + rg.id; html = `<b>🛵 الطيار على الباب بالطلب</b><div><button data-s="recv">🚪 استلم</button></div>`; }
    else if (home && lb && !h) { sig = 'l' + lb.id; html = `<b>📦 في كرتونة مستنياك على الباب</b><div><button data-s="pick">📦 هاتها</button></div>`; }
    if (sig === barSig) return; barSig = sig;
    if (!sig) { bar.classList.add('hide'); bar.classList.remove('ring'); dock(bar, false); return; }
    // الطيار على الباب أو كرتونة متسابة برّه: شريط رفيع فوق. كرتونة في إيدك: تحت زي ما هي
    bar.dataset.pri = sig[0] === 'l' ? 30 : 70;
    dock(bar, sig[0] === 'r' || sig[0] === 'l');
    bar.innerHTML = html; bar.classList.toggle('ring', sig[0] === 'r'); bar.classList.remove('hide');
  }

  /* ======================= لوحة المحل ======================= */
  function card(s, cat) {
    const L = lvl(), d = deal(), isDeal = d.id === s.id && d.cat === cat, price = priceOf(s);
    const own = (cat === 'dev' || cat === 'fur') && owns(s.id), wearOwn = cat === 'wear' && hasOutfit(s.id), pend = pendingOf(cat, s.id) && cat !== 'mkt' && cat !== 'gift' && cat !== 'pic';
    const locked = L < (s.lvl || 1), poor = ctx.eco().coins < price;
    let lbl = own || wearOwn ? 'عندكم ✅' : pend ? 'في الطريق 🛵' : locked ? `🔒 لفل ${s.lvl}` : `${money(price)}`;
    const extra = cat === 'mkt' ? `<small>${s.u} ${s.un} · عندكم ${P()[s.id] || 0}</small>` : cat === 'gift' ? `<small>${myInv()[s.id] ? `معاك ${myInv()[s.id]}` : `+${s.love} ❤️`}</small>` : s.d ? `<small>${s.d}</small>` : '';
    return `<div class="item ${own || wearOwn ? 'own' : ''} ${isDeal ? 'deal' : ''}">${isDeal ? `<i class="dealtag">-${d.off}%</i>` : ''}<span class="ic">${s.art || s.icon}</span><b>${esc(s.name)}</b>${extra}
      <button data-buy="${cat}:${s.id}" ${own || wearOwn || pend || locked || poor ? 'disabled' : ''}>${isDeal && !own && !wearOwn && !pend && !locked ? `<s>${s.price}</s> ` : ''}${lbl}</button></div>`;
  }
  function open(fridge) {
    const d = deal(), left = Math.max(0, d.ends - now()), hrs = Math.ceil(left / 3600e3);
    const ol = list();
    const ordHTML = ol.length ? `<div class="orders">${ol.map(o => {
      const t = Math.max(0, Math.ceil((o.eta - now()) / 1000));
      const s2 = o.st === 'got' ? `📦 مع ${o.got === uid() ? 'انت' : esc(ctx.nameOf(o.got) || 'حبيبك')}` : now() < o.eta ? `🛵 جاي بعد ${t} ثانية` : now() < o.eta + RING_S * 1000 ? '🔔 الطيار على الباب' : '📦 على الباب';
      return `<div>${(o.items || []).map(x => findItem(x.c, x.k)?.icon || '📦').join(' ')}<span>${s2}</span></div>`;
    }).join('')}</div>` : '';
    const tabs = `<div class="shtabs">${CATS.map(c => `<button data-tab="${c.id}" class="${tab === c.id ? 'on' : ''}">${c.ic} ${c.n}</button>`).join('')}</div>`;
    const dealHTML = `<div class="dealbar">🔥 عرض: ${d.icon} ${esc(d.name)} بخصم ${d.off}% · فاضل ${hrs > 24 ? Math.ceil(hrs / 24) + ' يوم' : hrs + ' ساعة'}</div>`;
    let items = [];
    if (tab === 'dev') items = [...(ctx.tvGone && ctx.tvGone() ? [`<div class="item deal"><span class="ic">📺</span><b>تلفزيون بدل اللي اتسرق</b><small>بيتركّب في مكانه على طول</small><button data-buy="tv:new" ${ctx.eco().coins < 80 ? 'disabled' : ''}>${money(80)}</button></div>`] : []), ...DEV.filter(s => !K.fr || s.id !== 'ps').map(s => card(s, 'dev'))];
    if (tab === 'fur') items = SHOP.map(s => card(s, 'fur'));
    if (tab === 'pic') items = ext.pic ? ext.pic.items().map(s => card(s, 'pic')) : [];
    if (tab === 'mkt') items = Object.entries(MKT).map(([id, s]) => card({ id, ...s, lvl: 1 }, 'mkt'));
    if (tab === 'gift') items = Object.entries(GIFTS).map(([id, s]) => card({ id, ...s }, 'gift'));
    if (tab === 'wear') items = Object.entries(WEAR).map(([id, s]) => card({ id, name: s.n, icon: s.ic, price: s.price, lvl: 1 }, 'wear'));
    if (tab === 'svc') items = ext.svc ? ext.svc.items() : [];   // خدمات (الخدامة، نسخة 142)
    const note = tab === 'mkt' ? '<p class="shnote">كل أكلة بتاخد مكوناتها من التلاجة، ولما تخلص لازم تطلبوا تاني 🧊</p>' : tab === 'gift' ? '<p class="shnote">الهدية بتيجي ديليفري، وبعدين تدوس على حبيبك وتديهاله بإيدك ❤️</p>' : tab === 'wear' ? '<p class="shnote">اللبس بيوصل لدولابك، وتلبسه من الدولاب في أوضة النوم 👕</p>' : tab === 'pic' && ext.pic ? ext.pic.note() : '';
    const html = `<p style="margin:0 2px 6px;color:var(--muted);font-weight:700">معاكم ${money(ctx.eco().coins)} · لفل ${lvl()} · التوصيل ببلاش 🛵</p>` + dealHTML + ordHTML + tabs + note + `<div class="shop">${items.join('')}</div>`;
    ctx.openPanel('shop', fridge ? '🧊 التلاجة والسوبرماركت' : '🛍️ المحل', html);
    const body = ctx.$('panelBody');
    body.onclick = e => {
      const t = e.target.closest('[data-tab]'); if (t) { sfx('click'); tab = t.dataset.tab; return open(); }
      const sv = e.target.closest('[data-svc]'); if (sv && !sv.disabled && ext.svc) { sfx('click'); return ext.svc.buy(sv.dataset.svc); }
      if (e.target.closest('[data-pics]') && ext.pic) { sfx('click'); return ext.pic.panel(); }
      const b = e.target.closest('[data-buy]'); if (b && !b.disabled) { const [c, id] = b.dataset.buy.split(':'); if (c === 'tv') return Promise.resolve(ctx.buyTV()).then(() => ctx.panelKind() === 'shop' && open()); buy(c, id); }
    };
  }

  /* ======================= كل فريم ======================= */
  function update(dt) {
    if ((refreshT -= dt) <= 0) {
      refreshT = .5; refresh(); drawBar(); drawGifts();
      // بعد ريفرش أو لو رجعت اللعبة: الكرتونة اللي معاك ترجع في إيدك
      const mb = myBox(), h = st().hold;
      if (!mb && /^(box|bag):/.test(h || '')) ctx.publish({ hold: null });
      if (mb && !h && ctx.place() === 'home' && now() - (mb.tGot || 0) > 2500 && me() && me().mode !== 'open') ctx.publish({ hold: boxKind(mb) + ':' + mb.id });
      if (ctx.panelKind() === 'shop' && (list().some(o => o.st === 'way'))) open._t = (open._t || 0) + 1, open._t % 2 === 0 && open();
    }
    // الطيار
    const rg = ringing();
    if (rg) ensureGuy(rg);
    else if (guy && guy.phase !== 'gone' && guy.phase !== 'leaving') guyLeave(list().some(o => o.id === guyO && o.st === 'way') ? 'محدش فتح… هسيب الكرتونة على الباب 📦' : null);
    if (guy && guy.c.root.visible) {
      guy.c.update(dt);
      ctx.holdProp(guy.c, guy.phase === 'leaving' || guy.phase === 'gone' ? null : { t: rg ? boxKind(rg) : 'box', d: '', q: 0, b: 0 });
      const sc = ctx.screenOf(guy.c), on = sc.vis && ctx.place() === 'home';
      guy.tag.el.style.display = on ? '' : 'none';
      if (on) guy.tag.el.style.transform = `translate3d(${Math.round(sc.x)}px, ${Math.round(sc.y)}px, 0) translate(-50%,-100%)`;
      guy.tag.emo.textContent = guy.phase === 'door' ? '🔔' : '🛵';
      guy.c.root.visible = ctx.place() === 'home';
    } else if (guy) { guy.tag.el.style.display = 'none'; ctx.holdProp(guy.c, null); }
    // الجرس
    if (rg && guy && guy.phase === 'door') {
      const n = Math.floor((now() - rg.eta) / 9000);
      if (n !== bellN && n < 16) {
        bellN = n;
        sfx(n % 3 === 2 ? 'knock' : 'doorbell', { at: { x: -4, z: 6.1 }, far: 45, near: 6, vol: 1.1 });
        if (n === 0) { toast('🔔 الجرس! الطيار جه بالطلب 🛵', 3500); try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch { } ctx.bubble(guy.c, 'ديليفري! 🛵 طلب ' + (rg.name || 'البيت')); }
        else if (n === 4) ctx.bubble(guy.c, 'يا أستاذ! الأوردر 😅');
      }
    }
    if (guy && !rg) bellN = -1;
    // الكرتونة على الباب
    const lb = leftBox();
    if (lb && ctx.place() === 'home') {
      if (!lastBoxMesh) { lastBoxMesh = new THREE.Group(); lastBoxMesh.add(extraProp({ t: 'box' })); lastBoxMesh.position.set(PORCH[0], 0, PORCH[1] - .35); lastBoxMesh.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.item = 'parcel'; world.pickables.push(o); } }); scene.add(lastBoxMesh); }
    } else if (lastBoxMesh) { scene.remove(lastBoxMesh); world.pickables = world.pickables.filter(o => o.userData.item !== 'parcel'); lastBoxMesh = null; }
    updateAC(dt); updateMicro(dt); updatePS(dt); updateRings();
  }
  let lastBoxMesh = null;
  function marks(want) {
    if (ctx.place() !== 'home') return;
    if (mw && world.items.micro) want.set('micro', now() < mw.ready ? '⏳' : '🔔');
    if (leftBox() && world.items.parcel) want.set('parcel', '📦');
    // جرس فوق باب البيت والطيار بيرن (لو الضيوف مش حاطين جرس بالفعل)
    if (ringing() && guy && guy.phase === 'door' && !want.has('frontdoor') && world.items.door_front) want.set('door_front', '🔔');
    if (ps && ps.on && world.items.ps) want.set('ps', '⚽');
  }

  /* ======================= السيرفر ======================= */
  net.on('shop/orders', v => { orders = v || {}; ext.pic && ext.pic.relist && ext.pic.relist(); });
  net.on('shop/pantry', v => {
    pantry = v || null;
    // أول مرة: التلاجة فيها شوية حاجات تبدأوا بيها
    if (!pantryInit && v === null) { pantryInit = true; net.tx('shop/pantry', cur => cur ? undefined : { ...STARTER }).then(r => r.committed && setTimeout(() => toast('التلاجة فيها حاجات تكفي كام أكلة 🧊 ولما تخلص اطلبوا من السوبرماركت 🛒', 4500), 6000)); }
    pantryInit = true;
  });
  net.on('shop/inv', v => { inv = v || {}; });
  net.on('shop/wear', v => { wardrobe = v || {}; });
  net.on('shop/ac', v => { ac = v || null; });
  net.on('shop/mw', v => { mw = v || null; });
  net.on('shop/gifts', v => { gifts = v || {}; });

  return {
    acOn, acRaw: () => !!(ac && ac.on && now() - ac.t0 < AC_MAX && world.items.ac), acOff: () => { if (ac && ac.on) return net.set('shop/ac', { on: false, off: now(), tOff: Math.round(roomTemp() * 10) / 10, by: uid() }); },
    microOn: () => !!(mw && !mw.pz && now() < mw.ready), microHeld: () => !!(mw && mw.pz), microPause: () => { if (mw && !mw.pz && now() < mw.ready) net.set('shop/mw', { ...mw, pz: mw.ready - now(), ready: now() + 30 * 864e5 }); }, microGo: () => { if (mw && mw.pz) { const { pz, ...r } = mw; net.set('shop/mw', { ...r, ready: now() + pz, t: now() }); } },
    psStop: () => { if (ps && ps.on) net.tx('ps/g', cur => cur && cur.on ? { ...cur, on: false, end: now(), quit: 'power' } : undefined); }, open: () => open(), ext, openTab: t => { tab = t; open(); }, act, psOn: () => !!(ps && ps.on), update, marks, onEvent, mateActions, extraProp, drawTV, hasOutfit,
    orderSt: id => orders[id] ? orders[id].st : null,
    ringing: () => !!(ringing() && guy && guy.phase === 'door'),
    guyChar: () => guy && guy.c && guy.c.root.visible ? guy.c : null,
    missing, missTxt, use, pantry: P, mkt: MKT,
    fridgeActs: () => [A('fridge', '🧊 شوف اللي في التلاجة')],
    dbg: () => ({ orders, pantry, inv: myInv(), ac, acOn: acOn(), temp: roomTemp(), mw, ps, guy: guy && guy.phase, deal: deal(), ringing: !!ringing(), left: !!leftBox(), mine: !!myBox(), psLocal }),
  };
}
