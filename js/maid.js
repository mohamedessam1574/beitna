// 🧹 الخدامة (نسخة 142): تأجّروها من المحل (خدمات) باليوم أو بالشهر. بتيجي الصبح من باب البيت وبتمشي بالليل.
// بتكنس الصالة بمقشة في إيدها (والتراب بيطير، والريش اللي على الأرض بيتلم)، وتمسح المطبخ بالمساحة والجردل
// (والأرض بتلمع مبلولة وتنشف بالراحة)، وتغسل المواعين على الحوض، وتشغّل الغسالة وتنشر الغسيل، وتطبخ الغدا
// من اللي في التلاجة وتحطه على السفرة. ساعات بتتأخر الصبح أو يقع منها طبق ويتكسر (وبتلمّه). بتكلموها بالعامية،
// ولو النونة جعانة وانتو مش فاضيين بتشيلها وتأكّلها بالببرونة.
// اللي بيحرّكها جهاز واحد بس (أول واحد فيكم في البيت) وبيبعت خطوتها في 'maidai'، والتاني بيمشّيها نفس المشوار.
import * as THREE from 'three';

const NAME = 'دادة سعاد';
const DAY_PRICE = 80, MONTH_PRICE = 1500;
const START_H = 9, END_H = 20;
const STREET = [-2.2, 17.2], PORCH = [-3.95, 7.7], INSIDE = [-4, 5.1];
const SWEEP = [[-5.6, 1.6], [-3.4, 3.6], [-1.6, 1.4], [-5.2, 4.6], [-2.6, 5]];
const MOP = [[5.2, 1.6], [4.2, 3.6], [5.6, 4.8], [3.2, 2.2]];
const fmtH = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }), fmtD = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' });
const cairoH = ms => { const p = fmtH.formatToParts(new Date(ms)); return +p.find(x => x.type === 'hour').value + +p.find(x => x.type === 'minute').value / 60; };
const cairoD = ms => fmtD.format(new Date(ms));
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
const clock = h => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')} ${hh >= 12 ? 'م' : 'ص'}`; };

export function initMaid(ctx) {
  const { net, toast, sfx, scene, world } = ctx;
  const uid = () => net.uid || 'me';
  const now = () => (window.__maidNow ? window.__maidNow() : net.now());
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const vf = (g, m, f) => g === 'f' ? f : m;
  let M = null, AI = null, char = null, seen = -1, busy = false, flow = 0, reqs = [], lastDay = '', said = {};
  const done = {};   // شغلانات النهارده (عند الجهاز اللي بيحرّكها)
  net.on('maid', v => { M = v || null; });
  net.on('maidai', v => { AI = v || null; });
  net.on('maidreq', v => { if (v && v.t && now() - v.t < 30000 && isHost()) { reqs.push(v.k); net.set('maidreq', null); } });

  /* ---------------- مواعيدها ---------------- */
  // التأخير: يوم من كل 4 تقريباً بتيجي متأخرة من ربع ساعة لساعة ونص (ثابت لنفس اليوم عند الاتنين)
  const lateOf = d => { const r = hash(d + (M?.id || '')); return r < .27 ? .25 + r / .27 * 1.25 : (r - .5) * .25; };
  const arriveH = d => START_H + lateOf(d);
  const hired = () => !!(M && M.until > now());
  // الساعة بتاعة القاهرة حسابها تقيل: مرة كل ثانية كفاية بدل كام مرة كل لقطة (نسخة 175)
  let dueT = 0, dueM = null, dueV = false;
  function due() { const n = now(); if (n - dueT < 0 || n - dueT > 1000 || dueM !== M) { dueT = n; dueM = M; dueV = due0(); } return dueV; }
  function due0() {
    if (!hired()) return false;
    const h = cairoH(now()), d = cairoD(now());
    if (M.off === d) return false;
    return h >= arriveH(d) && h < END_H;
  }
  const atHome = () => ctx.place() === 'home';
  const onlineHome = () => [uid(), ...[...ctx.others().entries()].filter(([, o]) => o.data?.on && (o.data.place || 'home') === 'home').map(([u]) => u)].sort();
  const isHost = () => atHome() && onlineHome()[0] === uid();

  /* ---------------- الشخصية ---------------- */
  function ensureChar() {
    if (char) return char;
    char = new ctx.Character({ g: 'f', look: { model: 'rb_f_4', outfit: 'maid', hair: '#2a2420' }, name: NAME });
    char.root.userData.pick = 'maid';
    char.onModel = () => char.root.traverse(o => { if (o.isMesh) { o.userData.item = 'maid'; if (!world.pickables.includes(o)) world.pickables.push(o); } });
    char.place(STREET[0], STREET[1], Math.PI); char.root.visible = false;
    scene.add(char.root);
    char.tag = ctx.makeTag(NAME + ' 🧹');
    world.items.maid = { id: 'maid', dyn: true, name: NAME + ' 🧹', actions: [], spots: [], x: 0, z: 0, ry: 0 };
    return char;
  }
  function talkActions() {
    const A = (id, label) => ({ id, label, lf: 'maid' });
    const a = [A('m:hi', 'صباح الخير يا دادة سعاد 👋'), A('m:how', 'عاملة إيه النهارده؟'), A('m:cook', 'اعمليلنا الغدا 🍳'), A('m:clean', 'نضّفي المطبخ 🧽'), A('m:wash', 'اغسلي الهدوم وانشريها 🧺')];
    if (ctx.baby() ) a.push(A('m:baby', 'شيلي النونة وأكّليها 🍼'));
    a.push(A('m:rest', 'اقعدي ارتاحي شوية ☕'), A('m:bye', 'روّحي بدري النهارده 🏠'));
    return a;
  }

  /* ---------------- خدمات المحل ---------------- */
  function shopItems() {
    const c = ctx.eco().coins, h = hired();
    const left = h ? Math.ceil((M.until - now()) / 864e5) : 0;
    const card = (id, ic, name, d, price) => `<div class="item"><span class="ic">${ic}</span><b>${name}</b><small>${d}</small><button data-svc="${id}" ${c < price ? 'disabled' : ''}>${price} ج</button></div>`;
    return [
      card('maid1', '🧹', 'خدامة يوم', `${NAME} تيجي من ${clock(START_H)} لـ ${clock(END_H)}`, DAY_PRICE),
      card('maid30', '🗓️', 'خدامة بالشهر', h ? `فاضل ${left} يوم، والشهر بيتضاف عليهم` : 'كل يوم لمدة 30 يوم، أوفر من اليوم', MONTH_PRICE),
    ];
  }
  async function buy(id) {
    const days = id === 'maid30' ? 30 : 1, price = id === 'maid30' ? MONTH_PRICE : DAY_PRICE;
    const r = await net.tx('eco', cur => { cur = cur || { coins: 0 }; if ((cur.coins || 0) < price) return undefined; return { ...cur, coins: cur.coins - price }; });
    if (!r.committed) { toast('الفلوس مش مكفية 😅'); sfx('fail'); return; }
    ctx.payAnim(price); sfx('cash');
    // اليوم: لحد آخر النهارده لو لسه قبل 8 بالليل، وإلا بكرة كله. الشهر: 30 يوم زيادة على اللي فاضل
    const t = net.now(), eod = t + (24 - cairoH(t)) * 3600e3 - 60e3;
    const base = M && M.until > t ? M.until : (cairoH(t) >= END_H - .5 ? eod : t);
    const until = days === 1 ? (M && M.until > t ? M.until + 864e5 : (cairoH(t) >= END_H - .5 ? eod + 864e5 : eod)) : Math.max(base, eod) + 30 * 864e5;
    await net.set('maid', { ...(M || {}), id: M?.id || Math.random().toString(36).slice(2, 7), until, plan: days === 1 ? 'day' : 'month', by: ctx.myName(), off: null });
    document.getElementById('panel')?.classList.add('hide');
    const now0 = cairoH(net.now());
    toast(now0 < END_H - .5 ? `${NAME} جاية 🧹 ${now0 < START_H ? `الساعة ${clock(START_H)} الصبح` : 'دلوقتي'}` : `${NAME} هتيجي بكرة الصبح الساعة ${clock(START_H)} 🧹`, 4000);
  }

  /* ---------------- الكلام ---------------- */
  const replies = {
    hi: ['صباح الفل يا حبيبي، ربنا يخليكم 🌸', 'صباح النور، البيت نوّر بيكم 😊', 'صباح الخير يا ست الكل، تؤمريني بحاجة؟'],
    how: ['الحمد لله يا بني، رجلي بس تعباني شوية من السلم 😅', 'بخير والله، الواد سيد ابني جاب درجات حلوة امبارح 🥰', 'نحمده، المواصلات النهارده كانت زحمة موت 🚌'],
    cook: ['من عينيا، هعملكم أحلى غدا 🍳', 'حاضر، هشوف اللي في التلاجة وأعملكم أكلة حلوة'],
    clean: ['حاضر يا ست هانم، المطبخ هيلمع 🧽✨', 'من عينيا، هخلّيه يبرق'],
    wash: ['حاضر، هشغّل الغسالة وأنشر 🧺', 'ماشي، والشمس حلوة النهارده هتنشف بسرعة ☀️'],
    baby: ['هاتيه يا حبيبتي، ده عسل 🥰', 'تعالى يا قمر، دادة سعاد هتأكّلك 🍼'],
    rest: ['ربنا يكرمكم، كوباية شاي وأكمّل ☕', 'شكراً يا حبيبي، دقيقتين وراجعة'],
    bye: ['ربنا يخليكم، تصبحوا على خير، هاجي بكرة إن شاء الله 🌙', 'متشكرة أوي، أشوفكم بكرة الصبح 👋'],
  };
  const pickR = k => replies[k][(Math.random() * replies[k].length) | 0];
  async function talk(id) {
    const k = id.slice(2), c = ensureChar();
    if (!present()) return toast(`${NAME} مش هنا دلوقتي`);
    const m = ctx.me(), d = Math.hypot(m.pos.x - c.pos.x, m.pos.z - c.pos.z);
    const go = () => {
      m.face(c.pos.x, c.pos.z);
      ctx.bubble(m, ({ hi: 'صباح الخير يا دادة سعاد 👋', how: 'عاملة إيه النهارده؟', cook: 'اعمليلنا الغدا لو سمحتي', clean: 'نضّفي المطبخ لو سمحتي', wash: 'اغسلي الهدوم وانشريها', baby: 'شيلي النونة وأكّليها', rest: 'اقعدي ارتاحي شوية', bye: 'روّحي بدري النهارده' })[k]);
      setTimeout(() => { ctx.bubble(c, pickR(k)); }, 1300);
      if (['cook', 'clean', 'wash', 'baby', 'rest', 'bye'].includes(k)) {
        if (isHost()) reqs.push(k); else net.set('maidreq', { k, t: now(), by: uid() });
      }
    };
    if (d > 3) { const f = ctx.grid().nearestFree(c.pos.x, c.pos.z, 1.5); if (f && ctx.walkTo(f[0], f[1], go)) return; }
    go();
  }

  /* ---------------- الأدوات في إيدها ---------------- */
  const wood = new THREE.MeshStandardMaterial({ color: '#a7774a', roughness: .7 });
  const straw = new THREE.MeshStandardMaterial({ color: '#d7b45e', roughness: .95 });
  const mopM = new THREE.MeshStandardMaterial({ color: '#e7e2d6', roughness: 1 });
  const blueP = new THREE.MeshStandardMaterial({ color: '#3d7fc2', roughness: .45 });
  const potM = new THREE.MeshStandardMaterial({ color: '#b9bec4', roughness: .3, metalness: .8 });
  const tool = {
    broom: (() => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, 1.15, 8), wood); s.position.y = .575; g.add(s); const b = new THREE.Mesh(new THREE.ConeGeometry(.13, .28, 14, 1, true), straw); b.position.y = .1; b.scale.z = .45; g.add(b); const t = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .05, 8), new THREE.MeshStandardMaterial({ color: '#b0332b' })); t.position.y = .24; g.add(t); return g; })(),
    mop: (() => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, 1.25, 8), blueP); s.position.y = .64; g.add(s); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, st = new THREE.Mesh(new THREE.CylinderGeometry(.012, .018, .2, 5), mopM); st.position.set(Math.cos(a) * .05, .07, Math.sin(a) * .05); st.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); g.add(st); } return g; })(),
    bucket: (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.17, .14, .3, 18, 1, true), blueP); b.position.y = .15; g.add(b); const bt = new THREE.Mesh(new THREE.CircleGeometry(.14, 16), blueP); bt.rotation.x = -Math.PI / 2; bt.position.y = .01; g.add(bt); const w = new THREE.Mesh(new THREE.CircleGeometry(.155, 18), new THREE.MeshStandardMaterial({ color: '#8fb8c9', roughness: .1, transparent: true, opacity: .8 })); w.rotation.x = -Math.PI / 2; w.position.y = .22; g.add(w); return g; })(),
    pot: (() => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(.13, .12, .14, 20, 1, true), potM); g.add(p); const f = new THREE.Mesh(new THREE.CircleGeometry(.125, 18), new THREE.MeshStandardMaterial({ color: '#c0592a', roughness: .8 })); f.rotation.x = -Math.PI / 2; f.position.y = .04; g.add(f); return g; })(),
    cloth: (() => { const g = new THREE.Group(), geo = new THREE.PlaneGeometry(.4, .44, 8, 6), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * .014 * (1 - p.getY(i) * 1.6)); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#8fb7d9', roughness: .95, side: THREE.DoubleSide }))); return g; })(),
    spoon: (() => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .32, 6), wood); s.position.y = .16; g.add(s); const h = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), wood); h.scale.set(1, .4, 1.4); g.add(h); return g; })(),
    basket: (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.24, .2, .22, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#c9a46a', roughness: .9, side: THREE.DoubleSide })); g.add(b); const c = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e9a3b8', roughness: 1 })); c.position.y = -.02; c.scale.y = .5; g.add(c); return g; })(),
    bottle: (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .14, 10), new THREE.MeshStandardMaterial({ color: '#f4f4f4', transparent: true, opacity: .85 })); g.add(b); const n = new THREE.Mesh(new THREE.ConeGeometry(.022, .05, 10), new THREE.MeshStandardMaterial({ color: '#e7b98a' })); n.position.y = .09; g.add(n); return g; })(),
  };
  Object.values(tool).forEach(g => { g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.visible = false; scene.add(g); });
  // تراب المقشة وأرض المسح المبلولة وحتت الطبق المكسور
  const dustM = new THREE.MeshBasicMaterial({ color: '#cbb99b', transparent: true, opacity: .5, depthWrite: false });
  const dust = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.025, 6, 4), dustM.clone()); m.visible = false; scene.add(m); return { m, t: 9 }; });
  const wetM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .05, metalness: .2, transparent: true, opacity: 0, depthWrite: false });
  const wet = new THREE.Mesh(new THREE.CircleGeometry(1.4, 28), wetM); wet.rotation.x = -Math.PI / 2; wet.position.y = .025; wet.renderOrder = 3; scene.add(wet);
  let wetK = 0;
  const shardM = new THREE.MeshStandardMaterial({ color: '#f5f3ee', roughness: .3, side: THREE.DoubleSide });
  const shards = new THREE.Group(); scene.add(shards);
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(.035 + Math.random() * .03, 3), shardM); s.rotation.set(-Math.PI / 2, 0, Math.random() * 6); s.position.set((Math.random() - .5) * .5, .03, (Math.random() - .5) * .5); shards.add(s); }
  shards.visible = false;

  /* ---------------- الخطوات (عند اللي بيحرّكها) ---------------- */
  let seq = 0;
  async function step(s) {
    // s: { path?, act?, face?, tool?, say?, x?, z?, vis?, dur? }
    seq++;
    const rec = { ...s, n: seq, t: now(), id: M?.id };
    await net.set('maidai', rec);
    if (net.offline) AI = rec;
  }
  const c = () => ensureChar();
  function walkTo(x, z) {
    return new Promise(res => {
      const ch = c(), g = ctx.grid();
      const to = g.freeAt(x, z) ? [x, z] : g.nearestFree(x, z, 1.2);
      if (!to) return res(false);
      const path = g.find(ch.pos.x, ch.pos.z, to[0], to[1]);
      if (!path) return res(false);
      step({ path, act: null, tool: AI?.tool && ['basket', 'bottle'].includes(AI.tool) ? AI.tool : null, vis: 1 });
      let len = 0; for (let i = 1; i < path.length; i++) len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      const tk = flow, t0 = performance.now(), lim = Math.max(30000, len / 2.1 * 4000);
      const chk = () => { if (tk !== flow) return res(false); const e = c(); if (e.mode !== 'walk' || performance.now() - t0 > lim) return res(true); setTimeout(chk, 200); };
      setTimeout(chk, 300);
    });
  }
  const doFor = async (act, sec, extra = {}) => { await step({ act, x: c().pos.x, z: c().pos.z, ry: c().yaw, vis: 1, ...extra }); await wait(sec * 1000); };
  const hold = (tl) => step({ act: null, tool: tl, x: c().pos.x, z: c().pos.z, ry: c().yaw, vis: 1 });
  const sayIt = (text) => step({ ...(AI || {}), say: text, sayN: Math.random(), path: null, x: c().pos.x, z: c().pos.z, ry: c().yaw });

  const I = id => world.items[id];
  async function goItem(id) { const it = I(id); if (!it) return false; const sp = it.spots[0]; const ok = await walkTo(sp.ax, sp.az); if (ok) { c().place(sp.ax, sp.az); c().face(it.x, it.z); } return ok; }

  async function arrive() {
    const ch = c(), d = cairoD(now()), late = lateOf(d);
    ch.place(STREET[0], STREET[1], Math.PI);
    await step({ path: null, x: STREET[0], z: STREET[1], vis: 1, act: null, tool: null });
    ctx.frontOpen(12000);
    await walkTo(PORCH[0], PORCH[1]);
    await walkTo(INSIDE[0], INSIDE[1]);
    await sayIt(late > .2 ? 'معلش اتأخرت عليكم، المواصلات كانت واقفة 😥 هبدأ على طول' : 'صباح الخير يا حبايبي 👋 أبدأ بإيه؟');
    sfx('doorClose', { at: { x: -4, z: 6 }, vol: .5 });
    await wait(2500);
  }
  async function leave(early) {
    await hold(null);
    await sayIt(early ? pickR('bye') : 'خلّصت كل حاجة، تصبحوا على خير 🌙 هاجي بكرة الصبح');
    await wait(2000);
    ctx.frontOpen(12000);
    await walkTo(INSIDE[0], INSIDE[1]); await walkTo(PORCH[0], PORCH[1]); await walkTo(STREET[0], STREET[1]);
    await step({ vis: 0, x: STREET[0], z: STREET[1], act: null, tool: null });
  }
  async function sweep() {
    await walkTo(SWEEP[0][0], SWEEP[0][1]);
    await hold('broom');
    for (const p of SWEEP.slice(0, 4)) { await walkTo(p[0], p[1]); await doFor('sweep', 5.5, { tool: 'broom' }); }
    if (ctx.feathers && ctx.feathers() > 0) { ctx.sweepFeathers && ctx.sweepFeathers(); await sayIt('لمّيت الريش اللي كان على الأرض 🪶'); }
    await hold(null);
    done.sweep = 1; ctx.did && ctx.did('m:sweep');
  }
  async function mop() {
    await walkTo(MOP[0][0], MOP[0][1]);
    await step({ act: null, tool: 'mop', bucket: [MOP[0][0] + .5, MOP[0][1] + .3], x: c().pos.x, z: c().pos.z, vis: 1 });
    for (const p of MOP) { await walkTo(p[0], p[1]); await doFor('mop', 5, { tool: 'mop', bucket: [MOP[0][0] + .5, MOP[0][1] + .3], wet: [5, 3.2] }); }
    await step({ act: null, tool: null, bucket: null, wet: [5, 3.2], x: c().pos.x, z: c().pos.z, vis: 1 });
    done.mop = 1; ctx.did && ctx.did('m:mop');
  }
  async function dishes() {
    if (!await goItem('ksink')) { done.dishes = 1; return; }
    await doFor('dishes', 7);
    // ساعات بيقع منها طبق (مرة في اليوم بالكتير، ثابتة عند الاتنين)
    const d = cairoD(now());
    if (!done.broke && (hash('plate' + d + (M?.id || '')) < .22 || window.__maidBreak)) {
      done.broke = 1;
      const sx = c().pos.x - .5, sz = c().pos.z;
      await step({ act: 'scared', x: c().pos.x, z: c().pos.z, ry: c().yaw, vis: 1, crash: [sx, sz], crashN: Math.random() });
      await wait(900);
      await sayIt('يا خبر أبيض! الطبق وقع مني… معلش يا ست هانم، هلمّه حالاً 😥');
      await wait(1800);
      await walkTo(sx + .5, sz);
      await doFor('clean', 3, { crash: [sx, sz], tool: 'broom' });
      await step({ act: null, tool: null, crash: null, x: c().pos.x, z: c().pos.z, vis: 1 });
    } else await doFor('dishes', 5);
    done.dishes = 1; ctx.did && ctx.did('m:dishes');
  }
  async function laundry() {
    if (!await goItem('washer')) { done.laundry = 1; return; }
    await doFor('laundry', 6);
    await step({ act: null, tool: 'basket', x: c().pos.x, z: c().pos.z, ry: c().yaw, vis: 1 });
    const cl = I('clothes');
    if (cl) { const sp = cl.spots[0]; await walkTo(sp.ax, sp.az); c().face(cl.x, cl.z); await doFor('hang', 7, { tool: 'basket' }); ctx.setClothes && ctx.setClothes(true); }
    await hold(null);
    done.laundry = 1;
  }
  async function cook() {
    const dish = ctx.pickDish ? ctx.pickDish() : null;
    if (!dish) { await sayIt('التلاجة فاضية يا ست هانم، محتاجين نطلب من السوبرماركت 🛒'); done.cook = 1; return; }
    if (ctx.tableBusy && ctx.tableBusy()) { done.cook = 1; return; }
    if (!await goItem('stove')) { done.cook = 1; return; }
    await doFor('stir', 12, { tool: 'pot' });
    await sayIt('ريحة حلوة صح؟ 😋');
    await doFor('stir', 10, { tool: 'pot' });
    const ok = ctx.serveDish ? await ctx.serveDish(dish, NAME) : false;
    await hold(null);
    if (ok) { const tb = I('table'); if (tb) { await walkTo(tb.spots[0].ax, tb.spots[0].az); c().face(tb.x, tb.z); await doFor('give', 1.4); } await sayIt(`الغدا جاهز على السفرة 🍽️ ${ok}`); }
    done.cook = 1;
  }
  async function baby() {
    const B = ctx.babyApi && ctx.babyApi();
    if (!B || !B.maidCan || !B.maidCan()) return false;
    const pos = B.pos(); if (!pos) return false;
    await walkTo(pos.x + .5, pos.z + .3);
    c().face(pos.x, pos.z);
    await sayIt('تعالى يا عسل 🥰');
    await B.maidHold(true);
    await doFor('feedb', 8, { tool: null });
    await B.maidFeed();
    await sayIt('شبع الحمد لله 🍼 هحطّه يرتاح');
    await wait(1500);
    await B.maidHold(false);
    await step({ act: null, x: c().pos.x, z: c().pos.z, vis: 1 });
    return true;
  }
  async function rest() {
    const tb = I('table'); if (!tb) return;
    const sp = tb.spots[tb.spots.length - 1];
    await walkTo(sp.ax, sp.az);
    await step({ act: 'sit', obj: 'table', sp: tb.spots.length - 1, x: sp.px, z: sp.pz, vis: 1 });
    await wait(15000);
    await step({ act: null, x: sp.ax, z: sp.az, vis: 1 });
  }

  async function loop() {
    if (busy) return; busy = true;
    const tk = ++flow;
    try {
      const d = cairoD(now());
      if (lastDay !== d) { lastDay = d; for (const k in done) delete done[k]; }
      if (!AI || AI.vis !== 1 || AI.id !== M?.id || cairoD(AI.t || 0) !== d) await arrive();
      while (tk === flow && due() && isHost()) {
        await wait(250);   // مهم جدًا: لو شغلانة رجعت في ساعتها (الطريق لها مقفول) اللفة دي كانت بتلف من غير ما تسيب المتصفح يعمل حاجة، فاللعبة كلها بتقف (نسخة 174)
        if (tk !== flow) break;
        const r = reqs.shift();
        if (r === 'bye') { await net.update('maid', { off: d }); await leave(true); break; }
        if (r === 'cook') { await cook(); continue; }
        if (r === 'clean') { await mop(); await dishes(); continue; }
        if (r === 'wash') { await laundry(); continue; }
        if (r === 'baby') { if (!await baby()) await sayIt('النونة نايمة ومبسوطة، مش محتاجة حاجة دلوقتي 😊'); continue; }
        if (r === 'rest') { await rest(); continue; }
        const B = ctx.babyApi && ctx.babyApi();
        if (B && B.maidNeeded && B.maidNeeded()) { await baby(); continue; }
        const h = cairoH(now());
        if (!done.sweep) { await sweep(); continue; }
        if (!done.dishes) { await dishes(); continue; }
        if (!done.cook && h >= 12.5) { await cook(); continue; }
        if (!done.mop) { await mop(); continue; }
        if (!done.laundry) { await laundry(); continue; }
        // خلّصت شغلها: ترتّب وتقعد شوية وترجع تكنس تاني بعد الضهر
        if (!done.rest2) { done.rest2 = 1; await rest(); continue; }
        if (h > 16 && !done.sweep2) { done.sweep2 = 1; await sweep(); continue; }
        await wait(4000);
      }
      if (tk === flow && !due() && AI && AI.vis === 1 && isHost()) await leave(false);
    } catch (e) { console.warn('maid', e); }
    busy = false;
  }

  /* ---------------- الرسم عند الكل ---------------- */
  const present = () => !!(char && char.root.visible);
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _f = new THREE.Vector3(), _l = new THREE.Vector3(), _pl = new THREE.Vector3();
  const bone = (ch, n) => { if (!ch.model) return null; if (ch._mbM !== ch.model) { ch._mbM = ch.model; ch._mb = {}; } return ch._mb[n] !== undefined ? ch._mb[n] : (ch._mb[n] = ch.model.getObjectByName(n) || null); };
  function applyAI() {
    if (!AI || AI.n === seen) return;
    const ch = ensureChar(); seen = AI.n;
    ch.root.visible = AI.vis === 1 && atHome();
    if (AI.path && AI.path.length > 1) {
      if (Math.hypot(ch.pos.x - AI.path[0][0], ch.pos.z - AI.path[0][1]) > 1.2) ch.place(AI.path[0][0], AI.path[0][1]);
      ch.walk(AI.path);
    } else {
      ch.path = []; ch.clearPose();
      if (AI.x !== undefined && Math.hypot(ch.pos.x - AI.x, ch.pos.z - AI.z) > .3) ch.place(AI.x, AI.z, AI.ry ?? ch.yaw);
      if (AI.ry !== undefined) ch.targetYaw = AI.ry;
      if (AI.act === 'sit' && AI.obj && world.items[AI.obj]) ch.setPose('sit', world.items[AI.obj].spots[AI.sp || 0]);
      else if (AI.act) ch.act(AI.act === 'sweep' || AI.act === 'mop' || AI.act === 'stir' || AI.act === 'hang' || AI.act === 'clean' ? 'idle' : AI.act); else ch.mode = 'idle';
    }
    if (AI.say && AI.sayN !== said.n) { said.n = AI.sayN; ctx.bubble(ch, AI.say); }
    if (AI.crash && AI.crashN && AI.crashN !== said.crash) { said.crash = AI.crashN; shards.position.set(AI.crash[0], 0, AI.crash[1]); shards.visible = true; sfx('crash', { at: { x: AI.crash[0], z: AI.crash[1] } }); }
    if (!AI.crash) shards.visible = false;
    if (AI.wet) { wet.position.x = AI.wet[0]; wet.position.z = AI.wet[1]; if (AI.act === 'mop') wetK = 1; }
  }
  let potHid = 0;
  function draw(dt, t) {
    const ch = char; if (!ch) return;
    if (potHid) { potHid = 0; if (world.pot) world.pot.visible = true; }
    Object.values(tool).forEach(g => (g.visible = false));
    wetK = Math.max(0, wetK - dt / 90); wetM.opacity = wetK * .35; wet.visible = wetK > .01;
    dust.forEach(d => { if (d.t < 1.6) { d.t += dt; d.m.visible = true; d.m.position.addScaledVector(d.v, dt); d.v.y -= dt * .05; d.m.material.opacity = .45 * (1 - d.t / 1.6); d.m.scale.setScalar(1 + d.t * 2); } else d.m.visible = false; });
    if (!ch.root.visible || !ch.model || !AI) return;
    const tl = AI.tool, act = AI.act, cy = Math.cos(ch.yaw), sy = Math.sin(ch.yaw);
    _f.set(sy, 0, cy); _l.set(cy, 0, -sy);
    const P = ch.pos, front = (o, fw, sd, y) => o.set(P.x + _f.x * fw + _l.x * sd, y, P.z + _f.z * fw + _l.z * sd);
    if (AI.bucket) { tool.bucket.visible = true; tool.bucket.position.set(AI.bucket[0], 0, AI.bucket[1]); }
    if (ch.mode === 'walk' && !['basket', 'bottle'].includes(tl)) { if (tl === 'broom' || tl === 'mop') { const g = tool[tl], h = bone(ch, 'Bip01_R_Hand'); if (h) {
      // ماشية والعصاية في إيدها اليمين، والإيد مرفوعة شوية وقافلة عليها
      ch.grab('R', front(_a, .16, -.24, .98), _f.clone().add(new THREE.Vector3(0, -.15, 0)), _l.clone(), _l.clone().negate().multiplyScalar(.3).addScaledVector(_f, -1).normalize(), .85);
      if (!(ch.palm && ch.palm('R', _a))) h.getWorldPosition(_a); g.visible = true; g.position.set(_a.x, .06, _a.z); g.rotation.set(0, ch.yaw, 0); } } return; }
    if ((tl === 'broom' && (act === 'sweep' || act === 'clean')) || (tl === 'mop' && act === 'mop')) {
      // المقشة/المساحة: الإيدين على العصاية، والطرف رايح جاي على الأرض قدامها
      const sw = Math.sin(t * (tl === 'broom' ? 5 : 3.2)), g = tool[tl];
      front(_b, .55 + (tl === 'mop' ? .1 : 0), sw * .28, 0);
      g.visible = true; g.position.copy(_b);
      const top = front(_a, .12, .1, 1.05);
      const dir = _pl.subVectors(top, _b).normalize();
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      ch.lean('Bip01_Spine1', _f, .2);
      const _N = () => new THREE.Vector3(), dr = dir.clone();
      // الإيدين قافلين على العصاية: اليمين تحت والشمال فوق (_l هنا شمال الشخصية)
      ch.grab('R', _N().copy(_b).addScaledVector(dr, .78), _N().copy(_f).multiplyScalar(.5).addScaledVector(_l, .85), _N().copy(_f).multiplyScalar(.7).add(_N().set(0, -.3, 0)).addScaledVector(_l, .3), _N().copy(_l).multiplyScalar(-1).add(_N().set(0, -1, 0)).normalize(), .9);
      ch.grab('L', _N().copy(_b).addScaledVector(dr, 1.04), _N().copy(_f).multiplyScalar(.5).addScaledVector(_l, -.85), _N().copy(_f).multiplyScalar(-.6).add(_N().set(0, -.3, 0)).addScaledVector(_l, -.3), _N().copy(_l).add(_N().set(0, -1, 0)).normalize(), .9);
      if (tl === 'broom' && Math.random() < dt * 6) { const d = dust.find(x => x.t >= 1.6); if (d) { d.t = 0; d.m.position.copy(_b).add(_a.set((Math.random() - .5) * .2, .03, (Math.random() - .5) * .2)); d.v = new THREE.Vector3(_l.x * sw * .3 + (Math.random() - .5) * .2, .15 + Math.random() * .15, _l.z * sw * .3 + (Math.random() - .5) * .2); } }
      if (Math.random() < dt * 1.2) sfx(tl === 'broom' ? 'wipe' : 'scrub', { at: P, vol: .35 });
      return;
    }
    if (act === 'stir' && tl === 'pot') {
      // الحلة على النار والمعلقة في إيدها اليمين بتقلّب، والشمال على إيد الحلة
      const st = world.items.stove; if (!st) return;
      // حلتها هي نفس حلة البوتاجاز على نفس العين (كانت بتطلع حلتين والإيد جوه التانية)
      tool.pot.visible = true; if (world.pot) { world.pot.getWorldPosition(tool.pot.position); tool.pot.position.y += .01; world.pot.visible = false; potHid = 1; } else tool.pot.position.copy(P).addScaledVector(_f, .5).setY(.98);
      const sp = tool.spoon; sp.visible = true;
      const cx = tool.pot.position.x + Math.cos(t * 3) * .05, cz = tool.pot.position.z + Math.sin(t * 3) * .05;
      sp.position.set(cx, 1.0, cz); sp.rotation.set(Math.sin(t * 3) * .3, 0, Math.cos(t * 3) * .3);
      ch.grab('R', _a.set(cx, 1.29, cz), _f.clone().addScaledVector(_l, .6), new THREE.Vector3(0, -.7, 0).addScaledVector(_l, .7), _pl.set(-_l.x, -1, -_l.z).normalize(), .85);
      ch.grab('L', _b.copy(tool.pot.position).addScaledVector(_l, .15).setY(1.02), _f.clone().addScaledVector(_l, -.3), new THREE.Vector3(0, -.5, 0).addScaledVector(_l, -.8), _pl.set(_l.x, -1, _l.z).normalize(), .5);
      if (Math.random() < dt * .5) sfx('fry', { at: P, vol: .4 });
      return;
    }
    if (tl === 'basket') {
      const b = tool.basket; b.visible = true;
      if (act === 'hang') {
        // بتنشر: السبت على الأرض وإيديها فوق على الحبل
        b.position.copy(front(_a, .35, -.35, .11));
        const up = Math.sin(t * 2.2) * .5 + .5;
        ch.grab('R', front(_a, .5, -.1 - up * .1, 1.35 + up * .3), _f.clone().add(new THREE.Vector3(0, .8, 0)), _l.clone().addScaledVector(_f, .5), _pl.set(-_l.x, -1, -_l.z).normalize(), .75);
        ch.grab('L', front(_b, .5, .15, 1.45 + up * .25), _f.clone().add(new THREE.Vector3(0, .8, 0)), _l.clone().negate().addScaledVector(_f, .5), _pl.set(_l.x, -1, _l.z).normalize(), .75);
        // قطعة الغسيل بين إيديها
        const cl = tool.cloth; cl.visible = true; ch.palm('R', _a); ch.palm('L', _b); cl.position.addVectors(_a, _b).multiplyScalar(.5); cl.position.y -= .2; cl.scale.x = Math.max(.2, Math.hypot(_a.x - _b.x, _a.z - _b.z)) / .36; cl.rotation.set(0, Math.atan2(_a.z - _b.z, _b.x - _a.x), Math.sin(t * 2.2) * .04);
        if (Math.random() < dt * .8) sfx('cloth', { at: P, vol: .4 });
      } else {
        // شايلة السبت قدامها بالإيدين
        front(b.position, .4, 0, 1.0); b.rotation.y = ch.yaw;
        for (const [s, k] of [['R', -1], ['L', 1]]) ch.grab(s, front(_a, .39, k * .222, .99), _f.clone().addScaledVector(_l, -k * .3).add(new THREE.Vector3(0, -.15, 0)), _l.clone().multiplyScalar(-k).add(new THREE.Vector3(0, .4, 0)), _pl.set(_l.x * k, -1, _l.z * k).normalize(), .3);
      }
      return;
    }
    if (act === 'feedb') {
      const B = ctx.babyApi && ctx.babyApi(); const hb = bone(ch, 'Bip01_R_Hand');
      if (hb) { const g = tool.bottle; g.visible = true; if (!(ch.palm && ch.palm('R', g.position))) hb.getWorldPosition(g.position); ch.grip && ch.grip('R', .6); g.rotation.set(0, ch.yaw, 1.9); }
    }
  }
  function update(dt, t) {
    applyAI();
    const ch = char;
    if (ch) {
      ch.root.visible = !!(AI && AI.vis === 1 && AI.id === M?.id && hired() && atHome());
      if (ch.root.visible) {
        ch.update(dt);
        try { draw(dt, t); } catch (e) { console.warn('maid draw', e); }
      } else { Object.values(tool).forEach(g => (g.visible = false)); shards.visible = false; }
      if (ch.tag) {
        ch.tag.el.classList.toggle('hide', !ch.root.visible);
        if (ch.root.visible && ctx.screenOf) { const sc = ctx.screenOf(ch); ch.tag.el.style.display = sc.vis ? '' : 'none'; if (sc.vis) ch.tag.el.style.transform = `translate3d(${Math.round(sc.x)}px, ${Math.round(sc.y)}px, 0) translate(-50%,-100%)`; }
      }
      const it = world.items.maid; if (it) { it.x = ch.pos.x; it.z = ch.pos.z; it.actions = ch.root.visible ? talkActions() : []; }
    }
    // اللي بيحرّكها
    if (isHost() && due() && !busy && ctx.inGame()) loop();
    if (isHost() && !due() && !busy && AI && AI.vis === 1 && hired() === false) step({ vis: 0, x: STREET[0], z: STREET[1] });
  }
  return {
    update, talk, act: id => talk(id), shopItems, buy, char: () => char, present, hired, dbg: () => ({ M, AI, done: { ...done }, host: isHost(), due: due(), busy, reqs: [...reqs], late: M && lateOf(cairoD(now())) }),
    walkers: () => (char && char.root.visible ? [char] : []),
  };
}
