// 🧹 دادة سعاد (نسخة 142، واتعملت من أول وجديد في 211 بطلب محمد: «عايزها تكون واقعية أكتر»): تأجّروها من المحل (خدمات) باليوم أو بالشهر.
// ست كبيرة بطرحة وجلابية، بتيجي الصبح بالشال وشنطتها، تعلّقهم وتلبس المريلة، وتبص البيت محتاج إيه وتبدأ بيه: التراب الحقيقي بتاع الأرض
// (house.js) بيروح مكان ما بتكنس، والمواعين بتقل طبق طبق، والزبالة بتطلع لصندوق الشارع، وتكوي وتنفّض. بالليل تلبس شالها وتروّح.
// لو حد نايم بتشتغل على طراطيف صوابعها وبعيد عنه، ولو حد تعبان بتعمله شوربة وتوديهاله، ولو زعلانين بتصلّح بينكم.
// اللي بيحرّكها جهاز واحد بس وبيبعت خطوتها في 'maidai' (كل حركة من وقت بدايتها)، والتاني بيمشّيها نفس المشوار. ولو قفل، التاني بيكمّل:
// شغل النهارده متسجل في maid2/day فمحدش بيعيده. الحركات في maidact.js والكلام في maidtalk.js.
import * as THREE from 'three';
import { didHouse, HOUSE } from './sim.js?v=263';
import { face } from './face.js?v=263';
import { voiceLevel } from './audio.js?v=263';
import { DISHES } from './kitchen.js?v=263';
import { initMaidAct, HOOK } from './maidact.js?v=263';
import { initMaidTalk } from './maidtalk.js?v=263';
import { hear } from './aitalk.js?v=263';
import * as CH from './maidchore.js?v=263';

const NAME = 'دادة سعاد';
const DAY_PRICE = 80, MONTH_PRICE = 1500;
const START_H = 9, END_H = 20;
const STREET = [-2.2, 17.2], PORCH = [-3.95, 7.7], INSIDE = [-4, 5.1];
const ACT_CLIP = { dishes: 'dishes', laundry: 'laundry', take: 'take', give: 'give', scared: 'scared', open: 'take' };   // حركات جاهزة، والباقي بيترسم في maidact
const SLEEP = new Set(['sleep', 'nap']), STAY = new Set(['pray', 'rug', 'rug0', 'iron', 'setup', 'pack', 'don', 'doff', 'stir', 'dishes', 'wipe', 'hang', 'dip', 'panin', 'offer', 'laundry', 'cdish', 'cwash', 'cline', 'ctake']);
const fmtH = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }), fmtD = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' });
const cairoH = ms => { const p = fmtH.formatToParts(new Date(ms)); return +p.find(x => x.type === 'hour').value + +p.find(x => x.type === 'minute').value / 60; };
const cairoD = ms => fmtD.format(new Date(ms));
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
const clock = h => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')} ${hh >= 12 ? 'م' : 'ص'}`; };
const r2 = v => +(+v).toFixed(2), pick = a => a[Math.random() * a.length | 0], clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export function initMaid(ctx) {
  const { net, toast, sfx, scene, world } = ctx;
  const uid = () => net.uid || 'me';
  const now = () => (window.__maidNow ? window.__maidNow() : net.now());
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let M = null, AI = null, H = null, table = null, char = null, seen = -1, busy = false, flow = 0, reqs = [], attn = null, saidN = null, dayN = {};
  net.on('maid', v => { M = v || null; });
  net.on('maidai', v => { AI = v || null; });
  net.on('daily/house', v => { H = v || null; });
  net.on('kitchen/table', v => { table = v || null; });
  net.on('maidreq', v => { if (v && v.t && now() - v.t < 30000 && driving()) { take(v); net.set('maidreq', null); } });
  const take = v => { if (v.k === 'talk') { attn = { u: v.by, till: v.end ? now() + (v.ms || 0) : Math.max(attn && attn.u === v.by ? attn.till : 0, now() + (v.ms || 3000)), g: v.g || null, n: Math.random() }; } else { if (v.now) { hurry = true; reqs.unshift(v); } else reqs.push(v); } };
  const house = () => { const d = ctx.daily && ctx.daily(); return d && d.house && d.house.maid; };
  const ACT = initMaidAct({ ...ctx, toolOf: (c, k) => { const h = house(); return h ? h.prop(c, k) : null; } });

  /* ---------------- مواعيدها ---------------- */
  // التأخير: يوم من كل 4 تقريباً بتيجي متأخرة من ربع ساعة لساعة ونص (ثابت لنفس اليوم عند الاتنين)
  const lateOf = d => { const r = hash(d + (M?.id || '')); return r < .27 ? .25 + r / .27 * 1.25 : (r - .5) * .25; };
  const arriveH = d => START_H + lateOf(d);
  const hired = () => !!(M && M.until > now());
  // الساعة بتاعة القاهرة حسابها تقيل: مرة كل ثانية كفاية بدل كام مرة كل لقطة (نسخة 175)
  let dueT = 0, dueM = null, dueV = false, hourV = 12, dayV = '';
  function due() { const n = now(); if (n - dueT < 0 || n - dueT > 1000 || dueM !== M) { dueT = n; dueM = M; hourV = cairoH(n); dayV = cairoD(n); dueV = hired() && M.off !== dayV && hourV >= arriveH(dayV) && hourV < END_H; } return dueV; }
  const hour = () => (due(), hourV), today = () => (due(), dayV);
  const atHome = () => ctx.place() === 'home';
  const people = () => [[uid(), ctx.me(), ctx.state()], ...[...ctx.others().entries()].filter(([, o]) => o.data?.on && (o.data.place || 'home') === 'home' && o.char && o.char.root.visible).map(([u, o]) => [u, o.char, o.data])].filter(p => p[1]);
  const onlineHome = () => [uid(), ...[...ctx.others().entries()].filter(([, o]) => o.data?.on && (o.data.place || 'home') === 'home').map(([u]) => u)].sort();
  // مين بيحرّكها: اللي بدأ بيكمّل طول ما هو في البيت وخطواته جاية، وغير كده أول واحد فيكم
  function driving() {
    if (!atHome()) return false; const L = onlineHome(), i = L.indexOf(uid()), by = AI && AI.vis === 1 && AI.id === M?.id ? AI.by : null; if (by === uid()) return true;
    const fresh = AI && now() - AI.t < 95e3 + i * 4000 + (AI.dur || 0) * 1000; if (by && fresh && L.includes(by)) return false; return i === 0 || !!(AI && AI.vis === 1 && !fresh);
  }

  /* ---------------- الشخصية ---------------- */
  function ensureChar() {
    if (char) return char;
    char = new ctx.Character({ g: 'f', look: { model: 'rb_f_ma', hair: '#2a2420' }, name: NAME });
    char.root.userData.pick = 'maid'; char._skirt = .03; char.strideMul = .7;
    char.onModel = () => char.root.traverse(o => { if (o.isMesh) { o.userData.item = 'maid'; if (!world.pickables.includes(o)) world.pickables.push(o); } });
    char.place(STREET[0], STREET[1], Math.PI); char.root.visible = false;
    scene.add(char.root);
    char.tag = ctx.makeTag(NAME + ' 🧕');
    world.items.maid = { id: 'maid', dyn: true, name: NAME + ' 🧕', actions: [], spots: [], x: 0, z: 0, ry: 0 };
    return char;
  }

  /* ---------------- خدمات المحل ---------------- */
  function shopItems() {
    const c = ctx.eco().coins, h = hired();
    const left = h ? Math.ceil((M.until - now()) / 864e5) : 0;
    const card = (id, ic, name, d, price) => `<div class="item"><span class="ic">${ic}</span><b>${name}</b><small>${d}</small><button data-svc="${id}" ${c < price ? 'disabled' : ''}>${price} ج</button></div>`;
    return [
      card('maid1', '🧹', 'دادة يوم', `${NAME} تيجي من ${clock(START_H)} لـ ${clock(END_H)}`, DAY_PRICE),
      card('maid30', '🗓️', 'دادة بالشهر', h ? `فاضل ${left} يوم، والشهر بيتضاف عليهم` : 'كل يوم لمدة 30 يوم، أوفر من اليوم', MONTH_PRICE),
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
  const present = () => !!(char && char.root.visible), kid = () => { const b = ctx.baby && ctx.baby(); return b && b.stage === 'baby' ? b.name || 'النونة' : null; };
  const near = r => { const m = ctx.me(); return !!(m && char && present() && Math.hypot(m.pos.x - char.pos.x, m.pos.z - char.pos.z) < r); };
  const post = (x, u) => { const v = { x, n: Math.random().toString(36).slice(2, 8), t: now(), ...(u ? { u } : {}) }; heard(v); net.set('maid2/say', v); };
  function heard(v) { if (!v || v.n === saidN) return; saidN = v.n; if (Math.abs(now() - v.t) > 9000 || !atHome()) return; const c = v.u ? (v.u === uid() ? ctx.me() : ctx.others().get(v.u)?.char) : char; if (!c || (!v.u && !present())) return; ctx.bubble(c, !v.u && quiet() ? '🤫 ' + v.x : v.x); if (!v.u) hear('maid', v.x); if (!v.u) c._sayT = performance.now() + Math.min(3400, 700 + v.x.length * 55); }
  const TK = initMaidTalk(ctx, { aiLabel: () => ctx.ai && ctx.ai() && ctx.ai().on() ? ctx.ai().label('f') : '',
    kidActs: () => { const B = BB(); return B && B.mg && B.maidKid && B.maidKid() ? B.mg.acts(0).filter(a => !a.disabled && a.id !== 'khug').map(a => ({ id: 'm:' + a.id, label: a.label, lf: 'maid' })) : []; }, now, day: today, hour, near, kid, present, toast, praying: () => !!(AI && AI.act === 'pray' && present()),
    say: x => post(x), meSay: x => post(x, uid()), req: r => { const v = { ...r, t: now(), by: uid() }; if (driving()) take(v); else net.set('maidreq', v); },
    menu: (name, actions) => { if (!ctx.showMenu || !actions.length) return; const sc = ctx.screenOf ? ctx.screenOf(char) : null; ctx.showMenu({ id: 'maidm', name, actions }, sc && sc.vis ? sc.x : innerWidth / 2, sc && sc.vis ? sc.y + 60 : innerHeight / 2); },
  });
  net.on('maid2', v => { TK.set(v); dayN = v && v.day && v.day.d === today() && v.day.id === M?.id ? v.day : {}; heard(v && v.say); });
  const mark = o => { dayN = { ...dayN, ...o, d: today(), id: M?.id }; return net.update('maid2/day', { ...o, d: today(), id: M?.id }); };
  function talk(id) {
    const k = id.slice(2), c = ensureChar(); if (k === 'x') return; if (k === 'kgive' || k === 'kback') { const v = { k: 'talk', ms: 16000, g: 'kid', t: now(), by: uid() }; if (driving()) take(v); else net.set('maidreq', v); return BB().mg.act(k, 0); } if (!present()) return toast(`${NAME} مش هنا دلوقتي`); if (AI && AI.act === 'pray') return toast(`${NAME} بتصلّي، دقايق وتخلّص 🤲`);
    if (k === 'work' || k === 'more') { const sc = ctx.screenOf ? ctx.screenOf(c) : { x: innerWidth / 2, y: innerHeight / 2 }; return ctx.showMenu({ ...world.items.maid, actions: TK.sub(k) }, sc.x, sc.y + 60); }
    if (k === 'ai') return ctx.ai().talk(aiAd);   // من مكانه، من غير ما يقوم أو يمشي (نسخة 259)
    const m = ctx.me(), go = () => { m.face(c.pos.x, c.pos.z); TK.act(k); };
    if (!near(3)) { const f = ctx.grid().nearestFree(c.pos.x, c.pos.z, 1.5); if (f && ctx.walkTo(f[0], f[1], go)) return; }
    go();
  }

  // شاشة الكلام (ai.js): حالها دلوقتي، واللي تقدر تعمله بجد من شغلاناتها
  const send = v => { v = { ...v, t: now(), by: uid() }; if (driving()) take(v); else net.set('maidreq', v); };
  const DOING = { sweep: 'بتكنسي', mop: 'بتمسحي الأرض', iron: 'بتكوي', wipe: 'بتلمّعي التراب', cook: 'واقفة على البوتاجاز', sit: 'قاعدة ترتاحي', offer: 'بتقدّمي شاي', cdish: 'بتغسلي المواعين', cwash: 'بتشغّلي الغسالة', cline: 'بتنشري الغسيل' };
  let felt = 0, doing = '';
  const aiAd = {
    id: 'maid', at: () => char && char.pos, ch: () => char, kind: 'maid', name: NAME, g: 'f', get who() { return { ch: (TK.data().sd || {}).ch || 0 }; },
    hint: '(قوللها|قوليلها) أي حاجة: (تحكيلها|تحكيلها) يومك، (تهزر|تهزري) معاها، أو (تطلب|تطلبي) شاي أو أكل',
    here: () => !present() || !atHome() ? `${NAME} مش هنا دلوقتي` : AI && AI.act === 'pray' ? `${NAME} بتصلّي، دقايق وتخلّص 🤲` : '',
    facts: () => { const L = [], p = (H && H.p) || 0, b = (H && H.b) || 0, m = TK.mem(uid()); L.push('انتي في بيتهم بتشتغلي' + (doing ? `، وكنتي ${doing}` : '')); if (p > 0) L.push('في مواعين مش مغسولة'); if (b >= 2) L.push('الزبالة عايزة تتشال'); if (table) L.push('في أكل جاهز على السفرة'); if (TK.sad()) L.push('انتي زعلانة من حد زعّق فيكي قبل كده ولسه متصالحتيش'); else if (TK.glad()) L.push('مبسوطة النهارده عشان شكروكي'); if (quiet()) L.push('في حد نايم في البيت، فبتوطّي صوتك'); if (tired >= 2) L.push('تعبانة من الشغل شوية'); if (m.tea !== undefined) L.push(`شايه ${TK.TEA[m.tea]}`); if (m.note && !m.note.done) L.push(`طلب منك تفتكري: ${m.note.x}`); return L; },
    acts: () => { const B = BB(), o = { tea: 'تعملي شاي وتجيبيهوله', cook: 'تطبخي أكلة للبيت', sweep: 'تكنسي الأرض', clean: 'تنضّفي المطبخ وتغسلي المواعين', wash: 'تغسلي الهدوم وتنشريها', iron: 'تكوي الهدوم', rest: 'تقعدي ترتاحي شوية', bye: 'تروّحي بيتك دلوقتي وتخلّصي يومك (بس لو قالك روّحي)' }; if (B && B.maidKid && B.maidKid()) o.baby = `تروحي تاخدي بالك من ${kid() || 'النونة'}`; return o; },
    run: k => send({ k, u: uid(), now: 1 }), say: x => post(x), me: x => post(x, uid()), local: t => TK.local(uid(), t, 1),
    feel: f => { if (f === 'forgive') { if (TK.mood() < -.3) TK.bump(1.8, 'ai'); return; } if (now() - felt < (f === 'hurt' ? 6e3 : 20e3)) return; felt = now(); TK.bump(f === 'hurt' ? -1.3 : f === 'touch' ? .7 : .35, 'ai'); },
    hold: (ms, end, f) => { if (!end && AI && DOING[AI.act]) doing = DOING[AI.act]; send({ k: 'talk', ms, ...(end ? { end: 1 } : {}), g: f === 'hurt' ? 'cry' : f === 'touch' || f === 'forgive' ? 'heart' : null }); },
  };
  ctx.ai && ctx.ai() && ctx.ai().reg('maid', () => present() && atHome() ? [aiAd] : []);

  /* ---------------- البيت دلوقتي ---------------- */
  const sleepers = () => people().filter(([, c, d]) => SLEEP.has(c.mode) || (d && SLEEP.has(d.act)));
  let quT = 0, quV = false; const quiet = () => { const n = performance.now(); if (n - quT > 700) { quT = n; quV = sleepers().length > 0; } return quV; };
  // جنب حد من غير ما تدخل فيه: على بُعد إيد، قدامه لو قاعد، ومن ناحيتها لو واقف
  const headP = ch => { const h = SLEEP.has(ch.mode) && ch.model && ch.model.getObjectByName('Bip01_Head'); return h ? h.getWorldPosition(new THREE.Vector3()) : ch.pos; };
  const beside = ch => { const P = headP(ch), g = ctx.grid(), R = roomOf(P.x, P.z), M0 = c().pos; let b = null; for (const d of [.88, 1.05, 1.3, 1.6]) { for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, x = r2(P.x + Math.sin(a) * d), z = r2(P.z + Math.cos(a) * d); if (!g.freeAt(x, z) || roomOf(x, z) !== R) continue; const v = SLEEP.has(ch.mode) ? Math.hypot(x - P.x, z - P.z) : ch.pose ? 1 - Math.cos(a - ch.yaw) : Math.hypot(x - M0.x, z - M0.z); if (!b || v < b.v) b = { v, x, z }; } if (b) return [b.x, b.z]; } return g.nearestFree(P.x, P.z, 1.8); };
  // توصل لحد عنده، ولو اتحرك تروحله تاني
  const reach = async u => { for (let i = 0; i < 3; i++) { const p = people().find(q => q[0] === u); if (!p) return null; const D = () => { const P = headP(p[1]); return Math.hypot(P.x - c().pos.x, P.z - c().pos.z); }; if (D() > .74 && D() < (p[1].pose ? 1.7 : 1.15) && c().mode !== 'walk') return p; const f = beside(p[1]); if (!f || !await walkTo(f[0], f[1])) return null; if (D() < (p[1].pose ? 2.4 : 1.35)) return p; } return null; };
  const roomOf = (x, z) => Math.abs(x) > 8 || Math.abs(z) > 6 ? 'out' : z >= 0 ? (x < 0 ? 'liv' : 'kit') : x < -1 ? 'bed' : x < 3 ? 'bath' : 'baby';
  const using = id => people().some(([, , d]) => d && d.obj === id);
  // الأوضة مشغولة: حد في الحمام أو في أوضة النوم بيبقى لوحده، واللي نايم محدش يكنس جنبه، والنونة النايمة كمان
  function roomBusy(r) { const P = people(); if (r === 'bath' || r === 'bed') return P.some(([, c]) => roomOf(c.pos.x, c.pos.z) === r); if (r === 'baby') { const B = ctx.babyApi && ctx.babyApi(); return P.some(([, c]) => SLEEP.has(c.mode) && roomOf(c.pos.x, c.pos.z) === r) || !!(B && B.maidAsleep && B.maidAsleep()); } return sleepers().some(([, c]) => (roomOf(c.pos.x, c.pos.z) === 'liv' || roomOf(c.pos.x, c.pos.z) === 'kit')); }
  const tx = (k, v) => net.tx('daily/house', c => didHouse(c, k, v)), dirt = r => (H && H.r && H.r[r]) || 0;
  const ill = u => { const d = ctx.daily && ctx.daily(); return d && d.health && d.health.illOf(u); }, zOf = u => { const d = ctx.daily && ctx.daily(); return d && d.mood && d.mood.zOf ? d.mood.zOf(u) : null; };

  /* ---------------- الخطوات (عند اللي بيحرّكها) ---------------- */
  let seq = 0; const c = () => ensureChar(), STOP = 'stop';
  // طلب اتكتبلها في شاشة الكلام (hurry): بتسيب الكنس أو القعدة وتقوم تعمله، بس مش وفي إيدها حاجة أو في نص صلاة أو طلب تاني
  let hurry = false, onReq = false; const brk = () => { if (has() && !kidJob) throw KID; if (hurry && !onReq && !kidJob && !has() && AI && !BUSYH.has(AI.hold) && !BUSYA.has(AI.act)) { hurry = false; throw KID; } };
  const chk = tk => { if (tk !== flow || !driving() || !ctx.inGame()) throw STOP; };
  async function step(s) {
    seq = Math.max(seq, AI?.n || 0) + 1;
    const rec = { vis: 1, x: r2(c().pos.x), z: r2(c().pos.z), ry: r2(c().yaw), act: null, hold: AI?.hold || null, w: AI?.w || null, ...s, n: seq, t: s.t || now(), id: M?.id, by: uid() };
    if (rec.w) { rec.w = { ...rec.w }; for (const k in rec.w) if (rec.w[k] === null || rec.w[k] === undefined) delete rec.w[k]; }
    for (const k in rec) if (rec[k] === null || rec[k] === undefined) delete rec[k];
    AI = rec; apply(); await net.set('maidai', rec);
  }
  const W = o => ({ ...(AI?.w || {}), ...o });
  // حد بيكلمها: بتقف، تلف عليه، وتسمعه. وبعدين تكمّل من مكان ما وقفت
  async function attend(tk) {
    let n = null; while (attn && now() < attn.till) { chk(tk); brk(); if (n !== attn.n) { n = attn.n; const p = people().find(q => q[0] === attn.u), ry = p ? Math.atan2(p[1].pos.x - c().pos.x, p[1].pos.z - c().pos.z) : c().yaw; await step({ act: 'talk', g: attn.g, ry: r2(ry), dur: Math.max(1.5, r2((attn.till - now()) / 1000)), ...(attn.g === 'kid' ? { hold: null } : {}) }); } await wait(150); }
    attn = null;
  }
  const FIXED = new Set(['don', 'doff', 'offer', 'tip', 'pray', 'scared', 'sit', 'setup', 'cline', 'ctake']);
  async function hold(sec) {
    const tk = flow; let end = now() + sec * 1000; for (;;) {
      await wait(150); chk(tk); brk(); const t = now(); if (t >= end) return;
      if (attn && t < attn.till && AI && !FIXED.has(AI.act)) { const back = { ...AI }, el = t - back.t; delete back.path; await attend(tk); const left = end - t; await step({ ...back, t: now() - el }); end = now() + left; }
    }
  }
  const doFor = async (act, sec, x = {}) => { await step({ act, dur: sec, ...x }); await hold(sec); };
  // حد واقف في السكة: بتلف حواليه لو في مكان
  const lenOf = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
  function findWay(P, to) {
    const g = ctx.grid(), p0 = g.find(P.x, P.z, to[0], to[1]); if (!p0) return p0;
    const L = people().map(q => q[1]).filter(ch => ch.mode !== 'walk' && Math.hypot(ch.pos.x - P.x, ch.pos.z - P.z) > .5 && Math.hypot(ch.pos.x - to[0], ch.pos.z - to[1]) > .5 && Math.hypot(ch.pos.x - P.x, ch.pos.z - P.z) < 14).map(ch => [ch.pos.x + (ch.nud ? ch.nud.x : 0), ch.pos.z + (ch.nud ? ch.nud.z : 0)]); if (!L.length) return p0;
    for (const m of [.30, .18]) { let p = null; for (const q of L) g.blockRect(q[0], q[1], .3, .3, 0, m); try { p = g.find(P.x, P.z, to[0], to[1]); } finally { for (const q of L) g.unblockRect(q[0], q[1], .3, .3, 0, m); } if (p && p.length && Math.hypot(p[p.length - 1][0] - to[0], p[p.length - 1][1] - to[1]) < .3 && lenOf(p) < lenOf(p0) * 1.6 + 2) return p; }
    return p0;
  }
  async function walkTo(x, z) {
    const tk = flow; for (let tries = 0; tries < 6; tries++) {
      const ch = c(), g = ctx.grid(), to = g.freeAt(x, z) ? [x, z] : g.nearestFree(x, z, 1.2); if (!to) return false;
      if (Math.hypot(ch.pos.x - to[0], ch.pos.z - to[1]) < .12) return true; const path = findWay(ch.pos, to); if (!path) return false;
      await step({ path: path.map(q => [r2(q[0]), r2(q[1])]) }); let len = 0; for (let i = 1; i < path.length; i++) len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      const t0 = performance.now(), lim = Math.max(15000, len / .9 * 1700); let cut = false;
      for (;;) { await wait(120); chk(tk); brk(); if (c().mode !== 'walk') break; if (performance.now() - t0 > lim) break; if (attn && now() < attn.till) { cut = true; break; } }
      if (!cut) return Math.hypot(c().pos.x - to[0], c().pos.z - to[1]) < .6; await attend(tk);
    } return true;
  }
  const say = (x, u) => post(TK.fx(x, u || uid()));
  const I = id => world.items[id], faceTo = (x, z) => r2(Math.atan2(x - c().pos.x, z - c().pos.z));
  // النور بالليل: بتولّعه وهي داخلة الأوضة وتطفيه لو مفيش حد فيها
  const SW = { liv: 'sw_liv', kit: 'sw_kit', bed: 'bswitch', bath: 'sw_bath', baby: 'sw_baby' }, onBy = new Set(); async function light(r, on = 1) {
    const R = ctx.rooms && ctx.rooms(), it = I(SW[r]); if (!R || !it || !ctx.isNight() || !!R.get(r) === !!on || (on && roomBusy(r) && r === 'bed')) return; if (!on && (!onBy.has(r) || people().some(p => roomOf(p[1].pos.x, p[1].pos.z) === r))) return;
    const s = it.spots[0]; if (!await walkTo(s.ax, s.az)) return; await step({ act: 'take', dur: .8, ry: faceTo(it.x, it.z) }); await hold(.6); net.setShared('lights/' + r, on ? 1 : 0); sfx(on ? 'lswitchOn' : 'lswitchOff', { at: c().pos, vol: .5 }); on ? onBy.add(r) : onBy.delete(r); await hold(.4);
  }
  async function goItem(id, sp = 0) { const it = I(id); if (!it || !it.spots[sp] || using(id)) return false; const s = it.spots[sp]; if (roomOf(s.ax, s.az) !== 'out') await light(roomOf(s.ax, s.az)); if (!await walkTo(s.ax, s.az)) return false; await step({ ry: faceTo(it.x, it.z) }); await hold(.35); return true; }

  /* ---------------- ييجي ويروّح ---------------- */
  const hookSpot = [HOOK[0], .82];
  async function arrive() {
    const d = today(), late = lateOf(d); c().place(STREET[0], STREET[1], Math.PI);
    await step({ x: STREET[0], z: STREET[1], ry: 3.14, hold: 'bag', w: { out: 1 } }); if (dayN.d !== d) { dayN = {}; await net.set('maid2/day', { d, id: M?.id }); }
    await walkTo(PORCH[0], PORCH[1]); ctx.frontOpen(9000); await walkTo(INSIDE[0], INSIDE[1]); sfx('doorClose', { at: { x: -4, z: 6 }, vol: quiet() ? .15 : .5 });
    if (!quiet()) { const p = people().find(q => Math.abs(q[1].pos.x) < 8 && Math.abs(q[1].pos.z) < 6 && Math.hypot(q[1].pos.x - c().pos.x, q[1].pos.z - c().pos.z) < 6); say(late > .2 ? 'معلش اتأخرت عليكم، المواصلات كانت واقفة 😥 هبدأ على طول' : hour() < 12 ? 'صباح الخير يا ولاد 👋 أغيّر وأبدأ على طول' : 'السلام عليكم يا ولاد 👋'); await doFor('talk', 2.6, { ry: p ? faceTo(p[1].pos.x, p[1].pos.z) : c().yaw }); }
    if (await walkTo(hookSpot[0], hookSpot[1])) { await step({ act: 'don', dur: 8.6, x: hookSpot[0], z: hookSpot[1], ry: 3.14, hold: null }); await hold(8.6); }
    await step({ hold: null, w: {} });
  }
  async function leave(early) {
    if (has()) await kj(() => putKid(BB().maidMonths() < 12))();
    if (await walkTo(hookSpot[0], hookSpot[1])) { await step({ act: 'doff', dur: 7, x: hookSpot[0], z: hookSpot[1], ry: 3.14, hold: null, w: {} }); await hold(7); }
    await step({ hold: 'bag', w: { out: 1 } }); await walkTo(INSIDE[0], INSIDE[1]);
    if (!quiet()) { const p = people()[0]; say(early ? 'متشكرة يا ولاد، أشوفكم بكرة إن شاء الله 🌙' : TK.sad() ? 'سلام عليكم…' : TK.glad() ? 'النهارده كان يوم حلو معاكم، تصبحوا على خير 🌙❤️' : 'خلّصت يا ولاد، تصبحوا على خير 🌙'); await doFor('talk', 2.6, { ry: p ? faceTo(p[1].pos.x, p[1].pos.z) : c().yaw }); }
    ctx.frontOpen(12000); await walkTo(PORCH[0], PORCH[1]); await walkTo(STREET[0], STREET[1]);
    await step({ vis: 0, x: STREET[0], z: STREET[1], hold: null, w: null });
  }

  /* ---------------- شغل البيت ---------------- */
  // ناحية الكنسة: الحتة الفاضية قدامها، والمقشة متدخلش في حيطة ولا كنبة
  function aimAt(x, z, tx0, tz0) { const g = ctx.grid(), a0 = Math.atan2(tx0 - x, tz0 - z); let best = a0, bs = -9; for (let i = 0; i < 12; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .52, s = Math.sin(a), k = Math.cos(a); let n = -i * .16; for (const d of [.35, .6, .9, 1.2]) for (const q of [-.28, 0, .28]) n += g.freeAt(x + s * d + k * q, z + k * d - s * q) ? 1 : d < 1 ? -1.6 : -.3; if (n > bs) { bs = n; best = a; } } return best; }
  function lineAt(x, z, ry) { const g = ctx.grid(), L = [[r2(x), r2(z)]]; for (const d of [.34, .68]) { const a = x + Math.sin(ry) * d, b = z + Math.cos(ry) * d; if (!g.freeAt(a, b) || !g.freeAt(a + Math.sin(ry) * .5, b + Math.cos(ry) * .5)) break; L.push([r2(a), r2(b)]); } return L; }
  async function corner(tool) { if (!await goItem('cleanup')) return false; await doFor('take', 1); sfx('latch', { at: c().pos, vol: quiet() ? .15 : .5 }); await step({ hold: tool }); return true; }
  async function clean(r) {
    const h = house(), R = h && h.ROOMS[r]; if (!R) return false; const mop = R.t === 'mop', v0 = dirt(r), tool = mop ? 'mop' : 'broom'; if (!await corner(tool)) return false;
    await step({ w: W(mop ? { bucket: 1 } : { pan: 1 }) }); await light(r); let any = 0; const L = R.p; let last = null;
    for (let i = 0; i < L.length; i++) {
      if (roomBusy(r) && i) break; if (!await walkTo(L[i][0], L[i][1])) continue; any++; const nx = L[i + 1] || [(R.b[0] + R.b[2]) / 2, (R.b[1] + R.b[3]) / 2], ry = aimAt(c().pos.x, c().pos.z, nx[0], nx[1]), ln = lineAt(c().pos.x, c().pos.z, ry), sec = ln.length * 2.7 + .4;
      if (mop) { const bx = c().pos.x + Math.sin(ry) * .16 + Math.cos(ry) * .46, bz = c().pos.z + Math.cos(ry) * .16 - Math.sin(ry) * .46, ok = ctx.grid().freeAt(bx, bz); const b = ok ? [r2(bx), r2(bz)] : [r2(c().pos.x + Math.sin(ry) * .16 - Math.cos(ry) * .46), r2(c().pos.z + Math.cos(ry) * .16 + Math.sin(ry) * .46)]; await step({ ry: r2(ry), w: W({ bucket: b }) }); await hold(.4); await doFor('dip', 4.2, { ry: faceTo(b[0], b[1]) }); await doFor('mop', sec, { ry: r2(ry), line: ln }); await tx(r, -(v0 / L.length + 2)); await walkTo(ln[0][0], ln[0][1]); await step({ w: W({ bucket: 1 }) }); }
      else { const sx = c().pos.x - Math.sin(ry) * .1 + Math.cos(ry) * .5, sz = c().pos.z - Math.cos(ry) * .1 - Math.sin(ry) * .5; await step({ ry: r2(ry), w: W({ pan: [r2(sx), r2(sz)] }) }); await hold(.3); await doFor('sweep', sec, { ry: r2(ry), line: ln, pk: i === L.length - 1 ? 1 : null }); await tx(r, -(v0 / L.length + 2)); last = [c().pos.x, c().pos.z, ry]; await step({ w: W({ pan: 1, pile: i === L.length - 1 ? [r2(last[0] + Math.sin(ry) * .62), r2(last[1] + Math.cos(ry) * .62), 1] : null }) }); }
    }
    if (!mop && last) { if (r === 'liv' && ctx.feathers && ctx.feathers() > 0) { ctx.sweepFeathers && ctx.sweepFeathers(); say('لمّيت الريش اللي كان على الأرض 🪶'); } if (!AI.w || !AI.w.pile) await step({ w: W({ pile: [r2(last[0] + Math.sin(last[2]) * .62), r2(last[1] + Math.cos(last[2]) * .62), 1] }) }); await doFor('panin', 5.4, { ry: r2(last[2]) }); await step({ w: W({ pile: null }) }); if (await goItem('kbin')) { await doFor('tip', 2.6); await tx('bin', .3); } }
    await light(r, 0); if (await goItem('cleanup')) await doFor('take', .9); await step({ hold: null, w: W({ bucket: null, pan: null, pile: null }) }); if (any) { await tx(r, -v0); await mark({ ['sw_' + r]: now() }); } tired += 1; return any > 0;
  }
  // شغلانة من بتاعة إيديكم (chore.js): بنبعت بدايتها بس، والموبايلين بيرسموها. لو حد فيكم سبقها على نفس المكان بتسيبهوله
  const chores = () => (ctx.chores && ctx.chores()) || null, share = (k, v) => net.setShared(k, v);
  async function chore(act, sec, x = {}) {
    const id = CH.ITEM[act], sp = I(id).spots[0]; if (using(id)) return false; await step({ act, dur: sec, hold: null, ry: sp.ry ?? faceTo(I(id).x, I(id).z), ...x });
    for (let t = 0; t < sec; t += .5) { await hold(Math.min(.5, sec - t)); if (using(id)) { await step({}); return false; } } return true;
  }
  // المواعين: طبق طبق بالإسفنجة والرغوة، ويقف على الصفّاية
  async function dishes() {
    if (!chores() || !await goItem('ksink')) return false; const n = Math.max(1, Math.round((H && H.p) || 0)), L = CH.listOf(n).join(''), sd = 1296 + Math.floor(Math.random() * 40000); let brk = !dayN.broke && (hash('plate' + today() + (M?.id || '')) < .18 || window.__maidBreak);
    for (let i = 0; i < L.length; i++) {
      if (!await chore('cdish', CH.dishDur(L[i]), { L, sd, i })) return i > 0; const k = Math.round((i + 1) * n / L.length) - Math.round(i * n / L.length); if (k) await tx('wash', k); share('rack', { t: net.now(), k: L.slice(0, i + 1) });
      if (brk) { brk = false; await mark({ broke: 1 }); const sx = r2(c().pos.x - .55), sz = r2(c().pos.z); await step({ act: 'scared', w: W({ crash: [sx, sz] }) }); await hold(1); say('يا خبر أبيض! الطبق وقع مني… هلمّه حالًا 😥'); await hold(1.8); await step({ hold: null, w: W({ pan: 1 }) }); if (await corner('broom')) { await walkTo(sx - .2, sz + .3); const ry = faceTo(sx, sz); await step({ ry, w: W({ pan: 1, pile: [sx, sz, .7] }) }); await doFor('panin', 5, { ry }); await step({ w: W({ pile: null, crash: null }) }); if (await goItem('kbin')) { await doFor('tip', 2.6); await tx('bin', .4); } if (await goItem('cleanup')) await doFor('take', .9); } await step({ hold: null, w: W({ pan: null, crash: null, pile: null }) }); if (!await goItem('ksink')) return true; }
    }
    await step({}); await mark({ dish: now() }); return true;
  }
  async function trash() {
    if (!await goItem('kbin')) return false; await doFor('take', 1.3); sfx('cloth', { at: c().pos, vol: .6 }); await tx('empty'); await step({ hold: 'trash' }); ctx.frontOpen(14000);
    const h = house(), ok = await goItem('streetbin'); if (ok) { h && h.lid(); await step({ act: 'take', w: W({ lid: now() }) }); await hold(1.3); sfx('stWood', { at: c().pos, vol: .8, rate: .6 }); } await step({ hold: null, w: W({ lid: null }) }); ctx.frontOpen(14000); await walkTo(INSIDE[0], INSIDE[1]); await mark({ bin: now() }); return ok;
  }
  // التنفيض: بتدوّر على سطح الحاجة نفسها وبتقف جنبه
  const _rc = new THREE.Raycaster(), _bx = new THREE.Box3();
  function dustAt(id) {
    const it = I(id), g = ctx.grid(), P = c().pos; if (!it || !it.obj || using(id)) return null; it.obj.updateMatrixWorld(true); _bx.setFromObject(it.obj); const b = _bx; if (id === 'tv') { const w = b.max.x - b.min.x, l = b.max.z - b.min.z; if (l > w) b.min.z = b.max.z - .5; else b.min.x = b.max.x - .5; } const mx = (b.min.x + b.max.x) / 2, mz = (b.min.z + b.max.z) / 2; let best = null;
    for (const [x, z, sx, sz] of [[b.min.x, mz, -1, 0], [b.max.x, mz, 1, 0], [mx, b.min.z, 0, -1], [mx, b.max.z, 0, 1]]) for (const o of [.30, .42, .55]) { const ax = x + sx * o, az = z + sz * o; if (!g.freeAt(ax, az) || roomOf(ax, az) !== roomOf(mx, mz)) continue; let q = null; for (let d = .05; d < .62 && !q; d += .05) { _rc.set(new THREE.Vector3(x - sx * d, 1.7, z - sz * d), new THREE.Vector3(0, -1, 0)); _rc.far = 1.6; const e = _rc.intersectObject(it.obj, true).find(e => e.object.visible && !e.object.isSkinnedMesh); if (e && e.point.y > .38 && e.point.y < 1.3 && !(id === 'table' && e.point.y < .6) && Math.hypot(e.point.x - ax, e.point.z - az) > .2) { const k = .03; q = { x: e.point.x - sx * k, y: e.point.y, z: e.point.z - sz * k }; } } if (!q || Math.hypot(q.x - ax, q.z - az) > .72) continue; const dd = Math.hypot(ax - P.x, az - P.z); if (!best || dd < best.d) best = { d: dd, x: ax, z: az, p: [r2(q.x), +q.y.toFixed(3), r2(q.z)] }; break; }
    return best;
  }
  const DUST = ['tv', 'table', 'kcounter', 'bedlampL', 'bedlampR'];
  async function dust() {
    let n = 0; if (!await goItem('cleanup')) return false; await doFor('take', .9); await step({ hold: 'cloth' });
    for (const id of DUST) { const it = I(id); if (!it || roomBusy(roomOf(it.x, it.z)) && roomOf(it.x, it.z) === 'bed') continue; const s = dustAt(id); if (!s || !await walkTo(s.x, s.z)) continue; n++; await doFor('wipe', 6.5, { ry: faceTo(s.p[0], s.p[2]), p: s.p, lean: s.p[1] < .7 ? 1 : 0 }); }
    if (await goItem('cleanup')) await doFor('take', .9); await step({ hold: null }); await mark({ dust: now() }); return n > 0;
  }
  // الترابيزة بتتفرد في حتة فاضية مش في سكة حد
  function boardSpot() { const g = ctx.grid(), P = people(); for (const [x, z, ry, side] of [[-.62, 4.35, 0, -1], [-.62, 3.3, 0, -1], [-5.4, 1.05, Math.PI / 2, 1], [1.0, 1.4, 0, 1], [5.6, -1.4, Math.PI / 2, 1]]) { const sx = x + Math.cos(ry) * .44 * side, sz = z - Math.sin(ry) * .44 * side; if (g.rectFree(x, z, .36, 1.2, ry, .02) && g.freeAt(sx, sz) && !P.some(q => Math.hypot(q[1].pos.x - x, q[1].pos.z - z) < 1.3) && !(quiet() && roomBusy('liv'))) return { b: [x, z, r2(ry)], x: sx, z: sz }; } return null; }
  async function iron() {
    const w = I('wardrobe'), bed = !roomBusy('bed'), s = boardSpot(); if (!s) return false; if (bed && w ? !await goItem('wardrobe') : !await goItem('washer')) return false; await doFor('take', 1.2); sfx('drawer', { at: c().pos, vol: quiet() ? .1 : .4 }); await step({ hold: 'fboard' });
    if (!await walkTo(s.x, s.z)) { await step({ hold: null }); return false; } const ry = faceTo(s.b[0], s.b[1]), bk = [r2(s.x - Math.cos(ry) * -.72), r2(s.z - Math.sin(ry) * .72)]; let n = 3; await step({ act: 'setup', dur: 1.6, ry, hold: null, w: W({ board: s.b, bk, left: n, done: 0 }) }); await hold(1.7);
    for (let i = 0; i < 3; i++) { await doFor('iron', 11.5, { ry, w: W({ left: n - i - 1, done: i }) }); await step({ ry, w: W({ done: i + 1 }) }); if (i === 1 && !quiet()) await doFor('back', 3.4, { ry }); }
    await doFor('pack', 1.4, { ry }); await step({ hold: 'fboard2', w: W({ board: null, bk: null, left: null, done: null }) }); if (!roomBusy('bed') && await goItem('wardrobe')) { await doFor('take', 1.3); sfx('drawer', { at: c().pos, vol: quiet() ? .1 : .4 }); } await step({ hold: null }); await mark({ iron: now() }); return true;
  }
  // الغسيل: ترمي الهدوم في الغسالة وتشغّلها، وتكمّل شغلها، ولما تخلص تطلّع السبت وتنشر على الحبل بالمشابك
  const washS = () => chores() ? chores().wash() : 'x', carrying = () => people().some(p => p[2] && p[2].hold === 'lbasket');
  const ODD = { m: 'لقيت موبايل وسط الهدوم! الحمد لله إني بصّيت الأول 📱', r: 'ريموت التلفزيون كان مستخبي في الهدوم 😄', w: 'في محفظة كانت منسية في البنطلون، حطيتها فوق الغسالة 👛' };
  async function laundry(ask) {
    const s = washS(); if (s === 'x') return false; if (s === 'done' || s === 'out') return hangUp(); if (s === 'run') { if (ask) say('الغسالة لسه بتلف، أول ما تخلص هنشره على الحبل 👕'); await hold(.3); return true; }
    if (!await goItem('washer')) return false; const sd = 40 + Math.floor(Math.random() * 1200); if (washS() !== '' || !await chore('cwash', CH.WASH, { sd })) return false;
    if (washS() === '') { share('wash', { s: 'run', t: net.now(), f: 0, p: 0, m: 1 }); if (Math.random() < .5 && !quiet()) say(ODD[CH.oddOf(sd)]); else if (ask) say('شغّلتها، ولما تخلص هطلع أنشره 🧺'); } await step({}); await mark({ wash: now() }); return true;
  }
  async function hangUp() {
    let mine = false; const back = () => { if (mine && washS() === 'out') share('wash', { s: 'out', t: net.now(), m: 1 }); };   // سابته في النص: السبت بيفضل جنب الحبل
    try {
      if (!['done', 'out'].includes(washS()) || carrying() || using('clothes')) return false; const cl = I('clothes'), sp = cl.spots[0];
      if (washS() === 'done') { if (!await goItem('washer')) return false; await doFor('take', 1.2); if (washS() !== 'done') return false; mine = true; share('wash', { s: 'out', t: net.now(), c: 1, m: 1 }); sfx('cloth2', { at: c().pos, vol: .5 }); await step({ hold: 'lbasket' }); }
      ctx.frontOpen(15000); if (!await walkTo(sp.ax, sp.az) || washS() !== 'out' || using('clothes') || (carrying() && !mine)) return false; mine = true;
      if (ctx.clothesUp && ctx.clothesUp()) {   // الناشف الأول: بتلمّه على ترابيزة التطبيق
        if (!await chore('ctake', CH.TAKET)) return false; ctx.setClothes(false); share('fold', { t: net.now() }); const ft = I('ftable'); await step({ hold: 'lbasket' }); if (ft && await walkTo(ft.spots[0].ax, ft.spots[0].az)) { await doFor('take', 1, { ry: faceTo(ft.x, ft.z) }); await step({ hold: null }); } if (!await walkTo(sp.ax, sp.az)) return false;
      }
      if (!await chore('cline', CH.LINET)) return false; ctx.setClothes(true); share('wash', { s: '', t: net.now() }); mine = false; await step({ hold: null }); await mark({ hang: now() }); ctx.frontOpen(15000); await walkTo(INSIDE[0], INSIDE[1]); return true;
    } finally { back(); }
  }
  const favs = () => people().map(p => TK.mem(p[0]).fav).filter(Boolean);
  async function cook(r) {
    if (table) { if (r) say('في أكل على السفرة لسه، كلوه الأول 😄'); return false; } const d = ctx.daily && ctx.daily(); if (d && d.fridgeOff && d.fridgeOff()) { if (r) say('التلاجة واقفة، لازم حد يصلّحها الأول 🧊'); return false; }
    const f = favs(), dish = ctx.pickDish ? ctx.pickDish(f.length ? f[new Date(now()).getDate() % f.length] : null) : null; if (!dish) { if (r || !dayN.nofood) say('التلاجة فاضية، محتاجين نطلب من السوبرماركت 🛒'); await mark({ nofood: 1, cook: now() }); return false; }
    if ((ctx.potOn && ctx.potOn()) || !await goItem('stove')) { if (r) say('البوتاجاز مشغول، أول ما يفضى هعملها'); return false; }
    await doFor('stir', 13); if (!quiet()) say(pick(['ريحة حلوة صح؟ 😋', 'محتاجة رشة ملح كمان', 'سيد بيحبها من إيدي أوي'])); await doFor('stir', 11, { t: now() - 13000 });
    const ok = ctx.serveDish && !table ? await ctx.serveDish(dish, NAME) : false; await step({ hold: ok ? null : null }); await mark({ cook: now() }); if (!ok) return true; const tb = I('table'); if (tb) { await step({ hold: 'dish' }); await walkTo(tb.spots[0].ax, tb.spots[0].az); await doFor('offer', 2.4, { ry: faceTo(tb.x, tb.z), low: 1 }); await step({ hold: null }); }
    say(quiet() ? `الأكل على السفرة لما تصحوا ${ok}` : `الأكل جاهز على السفرة، بالهنا والشفا ${ok}`); return true;
  }

  /* ---------------- بتحس بيكم ---------------- */
  // شوربة للتعبان: بتعملها بخضار من عندها وتوديهاله لحد مكانه
  async function soup(u) {
    const p0 = people().find(q => q[0] === u); if (!p0 || !await goItem('stove')) return false; say('سلامتك(|) يا {n}، هعملك(|) شوربة تدفّي صدرك(|) 🍲', u); await doFor('stir', 15); await step({ hold: 'tray' });
    if (!await reach(u)) { await step({ hold: null }); return false; }
    const q = people().find(e => e[0] === u); if (!q || Math.hypot(q[1].pos.x - c().pos.x, q[1].pos.z - c().pos.z) > 2.6) { await step({ hold: null }); return false; } const slp = SLEEP.has(q[1].mode), hp = headP(q[1]); await step({ act: 'offer', dur: 6.5, ry: faceTo(hp.x, hp.z), low: q[1].pose ? 1 : 0, u }); await hold(2.4);
    say(slp ? 'اصح(ى|ي) يا {n}، اشرب(|ي) دي وهي سخنة وكمّل(|ي) نومك(|)' : 'اشرب(|ي) دي وهي سخنة، بالشفا يا {n} ❤️', u); const ev = { type: 'dl', k: 'care', w: 'soup', name: NAME, g: 'f' }; if (u === uid()) { const d = ctx.daily && ctx.daily(); d && d.onEvent(ev); } else net.event(u, ev); await hold(4.1);
    await net.set('maid2/day/soup/' + u, now()); dayN = { ...dayN, soup: { ...(dayN.soup || {}), [u]: now() } }; if (await goItem('ksink')) { await doFor('take', .9); await tx('plate', 1); } await step({ hold: null }); return true;
  }
  const WISH = { rose: 'وردة من الجنينة', drink: 'كوباية شاي من إيدك(|)', feed: 'لقمة حلوة تعملها(|ي) بنفسك(|)', chore: 'تساعد(|ي) في ترتيب البيت' };
  // زعلانين من بعض: بتطبطب على الزعلان وبعدين تهمس للتاني
  async function peace(u) {
    const goTo = async v => { const p = people().find(q => q[0] === v); if (!p || SLEEP.has(p[1].mode)) return false; const q = await reach(v); return !!q && Math.hypot(q[1].pos.x - c().pos.x, q[1].pos.z - c().pos.z) < 2.8 && (await step({ ry: faceTo(q[1].pos.x, q[1].pos.z) }), true); };
    const z = zOf(u), by = z && z.by, wish = z && WISH[z.w]; await mark({ peace: now() }); if (!await goTo(u)) return false; say('مالك(|) يا {n}؟ الزعل بيكسّر البيت يا (ابني|بنتي)…', u); await doFor('talk', 3.4, { g: 'heart', ry: c().yaw }); say('ده بيحبك(|)، وأنا شايفة بعيني. فك(|ي) كده عشان خاطري ❤️'.replace('ده بيحبك', people().find(q => q[0] === by)?.[2]?.g === 'f' || (by === uid() && ctx.myG() === 'f') ? 'دي بتحبك' : 'ده بيحبك'), u); await doFor('talk', 3.8, { ry: c().yaw });
    const ev = { type: 'dl', k: 'mcalm' }; if (u === uid()) { const d = ctx.daily && ctx.daily(); d && d.onEvent(ev); } else net.event(u, ev); if (!by || !await goTo(by)) return true;
    say('بقولك(|) إيه يا {n}… روح(|ي) صالح(|ي) (ها|ه) دلوقتي قبل ما الزعل يكبر'.replace(' (ها|ه)', people().find(q => q[0] === u)?.[2]?.g === 'f' || (u === uid() && ctx.myG() === 'f') ? 'ها' : 'ه'), by); await doFor('talk', 3.6, { ry: c().yaw }); if (wish) { say(`وفي سرّك(|): ${wish} هيفرق أوي 😉`, by); await doFor('talk', 3.4, { ry: c().yaw }); } return true;
  }
  /* ---------------- النونة: بتشيلها حسب سنها، تأكّلها وتلاعبها وتنيّمها ---------------- */
  const BB = () => ctx.babyApi && ctx.babyApi(), has = () => { const B = BB(); return !!(B && B.maidHas && B.maidHas()); }, KID = 'kid';
  const gx = s => { const f = BB().maidG() === 'f'; return s.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, a, m) => (f ? a : m)).replace(/\{K\}/g, BB().maidName()); };
  async function lift() {
    const B = BB(); if (has()) return true; if (!B || !B.maidCan()) return false; const tk = flow;
    if (B.maidCrib()) { const it = I('crib'), s = it && it.spots[0]; if (!s || !await walkTo(s.ax, s.az)) return false; await step({ ry: faceTo(it.x, it.z), hold: null }); say(gx(pick(['[تعالي|تعالى] يا قمر دادة 🥰', 'مين اللي [صحيت|صحي]؟ 😍']))); await hold(.5); if (!B.maidCan()) return false; await B.maidUpd({ holder: 'maid', bed: null, seat: null, mgh: B.maidRec('lift', { crib: 1 }) }); await hold(3.1); return has(); }
    say(gx(pick(['[تعالي|تعالى] يا {K}، [تعالي|تعالى] لدادة 🤗', 'يا روح قلب دادة 🥰']))); 
    for (let n = 0; n < 6; n++) { B.maidStay(); await wait(250); chk(tk); const p = B.pos(), D = .50 + B.maidH() * .09, a = Math.atan2(c().pos.x - p.x, c().pos.z - p.z); let q = null; for (const e of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const x = p.x + Math.sin(a + e) * D, z = p.z + Math.cos(a + e) * D; if (ctx.grid().freeAt(x, z)) { q = [x, z]; break; } } if (!q || !await walkTo(q[0], q[1])) return false; if (!B.maidCan()) return false; const p2 = B.pos(); if (Math.hypot(p2.x - p.x, p2.z - p.z) > .3 || Math.hypot(p2.x - c().pos.x, p2.z - c().pos.z) > .85) continue; await step({ ry: faceTo(p2.x, p2.z), hold: null }); await hold(.4); if (!B.maidCan() || B.maidCrib()) return false; await B.maidUpd({ holder: 'maid', bed: null, seat: null, mgh: B.maidRec('lift', { x: +p2.x.toFixed(3), z: +p2.z.toFixed(3), yw: r2(Math.atan2(Math.sin(B.maidYaw()), Math.cos(B.maidYaw()))) }) }); await hold(3.1); return has(); } return false;
  }
  async function putKid(crib) {
    const B = BB(); if (!has()) return true; if (crib) { const it = I('crib'), s = it && it.spots[0]; if (s && await walkTo(s.ax, s.az)) { await step({ ry: faceTo(it.x, it.z), act: null }); await hold(.4); if (!has()) return true; const inf = B.maidMonths() < 3.5; await B.maidUpd({ holder: null, bed: inf ? null : true, mgh: B.maidRec('put', { crib: 1 }) }); await hold(2.3); return true; } }
    if (c().pose) { await step({}); await hold(1.2); } const g = ctx.grid(), a = c().yaw; let p = null; for (const e of [.4, -.4, 0, .9, -.9, 1.5, -1.5]) { const x = c().pos.x + Math.sin(a + e) * .52, z = c().pos.z + Math.cos(a + e) * .52; if (g.freeAt(x, z)) { p = [r2(x), r2(z)]; break; } } if (!p) p = g.nearestFree(c().pos.x, c().pos.z + .5, 1.5) || [c().pos.x, c().pos.z + .5]; if (!has()) return true;
    await B.maidUpd({ holder: null, bed: null, mgh: B.maidRec('put', { x: r2(p[0]), z: r2(p[1]), yw: r2(faceTo(p[0], p[1])) }) }); await hold(2.3); return true;
  }
  // وهي معاها: على حسب اللي محتاجاه، وبعدين تنزّلها أو تحطها في سريرها
  async function withKid(sec = 40) {
    const B = BB(), until = now() + sec * 1000; let n0 = 0; const sitDown = async () => { if (c().pose) return true; for (const [id, k] of [['rocking', 0], ['armchair', 0], ['sofa', 0], ['sofa', 1]]) { const it = I(id), s = it && it.spots[k]; if (!s || using(id) || people().some(q => Math.hypot(q[1].pos.x - s.px, q[1].pos.z - s.pz) < .6)) continue; if (!await walkTo(s.ax, s.az)) continue; await step({ act: 'sit', obj: id, sp: k }); await hold(1.4); return true; } return false; };
    for (;;) {
      if (!has()) { await step({}); return true; } if (reqs.length && reqs[0].k === 'go') return true; const n = B.maidNeed(), asleep = B.maidAsleep(), rec = B.maidRec('x');
      if (asleep) { await hold(3); await putKid(true); return true; }
      if (rec.r === 'cry' && !withKid.c) { withKid.c = 1; say(gx('لأ لأ، [متعيطيش|متعيطش] يا قلبي، دي دادة 🥺')); await step({ rk: 1 }); await hold(11); const b0 = ctx.baby(); await B.maidUpd({ 'mgh/r': 'warm' }); say(gx('أيوه كده يا [حلوة|حلو] 😊')); await step({}); B.maidLearn(); continue; }
      if (n.k === 'h' && n.v < 70 && n0 < 3) { n0++; if (B.maidMonths() < 30) { await sitDown(); say(gx(pick(['[جعانة|جعان] يا قلبي؟ الببرونة أهي 🍼', 'بالراحة، محدش هياخدها منك 😄']))); const sit = c().pose; await step({ act: sit ? 'sit' : null, obj: sit ? AI.obj : null, sp: sit ? AI.sp : null, fd: 1 }); await hold(12); await step({ act: sit ? 'sit' : null, obj: sit ? AI.obj : null, sp: sit ? AI.sp : null }); } else { say(gx('[كلي|كل] لقمة من إيد دادة 🍌')); await hold(6); } await B.maidFeed(); say(pick(['شبعنا الحمد لله 😊', 'بالهنا والشفا يا روحي'])); await hold(3); continue; }
      if (n.k === 'c' && n.v < 45 && B.maidMonths() < 12 && n0 < 4) { n0++; say(gx('[محتاجة تتغيّر|محتاج يتغيّر]، ثواني ونبقى زي الفل ✨')); await putKid(true); if (!B.maidAsleep()) { await doFor('take', 5, { ry: c().yaw }); await B.maidBump({ c: 45 }); } if (!await lift()) return true; continue; }
      if (n.k === 's' && n.v < 45 || (hour() > 13 && hour() < 14.5 && n.v < 60 && n.k === 's')) { const inf = B.maidMonths() < 6.5; if (inf || !await sitDown()) { if (c().pose) { await step({}); await hold(1.2); } } const sit = c().pose; say(pick(['نام نام… وأجيبلك جوز حمام 🎵', 'هوه هوه… 🎵'])); sfx('lullaby', { at: c().pos, vol: .35 }); await step({ act: sit ? 'sit' : null, obj: sit ? AI.obj : null, sp: sit ? AI.sp : null, rk: 1 }); await hold(14); await B.maidNap(); await B.maidBump({ s: 55 }); await hold(4); if (c().pose) { await step({}); await hold(1.2); } await putKid(true); say('🤫 ' + gx('[نامت|نام] زي الملاك')); return true; }
      if (now() > until && !quiet()) { await B.maidBump({ f: 22 }); B.maidLearn(); await putKid(false); say(gx(pick(['[العبي|العب] يا حبيب[ة|] دادة، وأنا أكمّل شغلي 😘', 'روح[ي|] لماما بقى 😄']))); await step({}); return true; }
      if (now() > until) { await putKid(B.maidMonths() < 12); await step({}); return true; }
      if (Math.random() < .35) say(gx(pick(['مين قمر دادة؟ 🥰', 'سقّف[ي|] يا {K}! 👏', 'ضحكتك دي بالدنيا 😍', 'بخ! 🙈', 'سيد وهو قدّك كان شقي كده بالظبط 😄']))); await hold(6);
    }
  }
  async function baby() { const B = BB(); if (!B || !B.maidCan || !B.maidCan()) return false; if (B.maidNeed().k === 'h' && !has() && B.maidMonths() < 30 && await goItem('stove')) { await doFor('take', 2.6); } withKid.c = 0; if (!await lift()) return false; return withKid(30); }
  // الأهل طالبينها: تقف لحد ما ياخدوها أو يدّوهالها
  async function meetUp(r) { if (c().pose) { await step({}); await hold(1.2); } if (r.x !== undefined) await walkTo(r.x, r.z); if (r.fx !== undefined) await step({ ry: faceTo(r.fx, r.fz) }); const h0 = has(); for (let i = 0; i < 40; i++) { await hold(.25); if (has() !== h0) { await hold(2.4); break; } } return true; }
  let tired = 0, lock = false, kidJob = false;
  const kj = f => async (...a) => { kidJob = true; try { return await f(...a); } finally { kidJob = false; } };
  async function sit(sec) {
    const L = [['table', 1], ['table', 0], ['armchair', 0]].filter(([id, k]) => I(id) && I(id).spots[k] && !using(id)); for (const [id, k] of L) { const s = I(id).spots[k]; if (!await walkTo(s.ax, s.az)) continue; await step({ act: 'sit', obj: id, sp: k }); for (let t = 0; t < sec; t++) { await hold(1); if (reqs.length || urgent()) break; } await step({ x: r2(s.ax), z: r2(s.az) }); await hold(1.2); tired = 0; return true; } return false;
  }
  // تقعد تشرب شاي أو تتغدى
  async function sitEat(what) {
    if (what === 'lunch' ? !await goItem('stove') : !await goItem('stove')) return false; await doFor('take', 3); await step({ hold: what === 'lunch' ? 'dish' : 'tray2' });
    for (const [id, k] of [['table', 1], ['table', 0], ['armchair', 0]]) { const s = I(id) && I(id).spots[k]; if (!s || using(id) || (what === 'lunch' && table && id === 'table' && k === 0) || !await walkTo(s.ax, s.az)) continue; await step({ act: 'sit', obj: id, sp: k, hold: null }); await hold(1.3); await step({ act: 'sit', obj: id, sp: k, eat: what }); if (!quiet() && people().some(p => Math.hypot(p[1].pos.x - c().pos.x, p[1].pos.z - c().pos.z) < 5)) say(what === 'lunch' ? pick(['بسم الله. اتفضلوا معايا يا ولاد', 'لقمة كده ونكمّل، اتفضلوا']) : pick(['كوباية الشاي دي بتردّ الروح ☕', 'شاي العصاري… الحمد لله ☕'])); for (let t = 0; t < (what === 'lunch' ? 46 : 42); t++) { await hold(1); if ((reqs.length && t > 8) || urgent()) break; } await step({ act: 'sit', obj: id, sp: k }); await step({}); await hold(1.2); tired = 0; if (what === 'lunch') { await step({ hold: 'dish' }); if (await goItem('ksink')) await tx('plate', 1); await step({ hold: null }); } return true; }
    await step({ hold: null }); return false;
  }
  // مواقيت الصلاة في القاهرة من مكان الشمس (الهيئة المصرية: العصر ظل المثل، العشا 17.5 درجة)
  let ptD = '', ptV = null; function prayers() {
    const d = today(); if (ptD === d) return ptV; ptD = d; const [y, m, da] = d.split('-').map(Number), n = Math.floor((Date.UTC(y, m - 1, da, 12) - Date.UTC(2000, 0, 1, 12)) / 864e5), R = Math.PI / 180, g = (357.529 + .98560028 * n) * R, q = 280.459 + .98564736 * n, l = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = (23.439 - 3.6e-7 * n) * R, dec = Math.asin(Math.sin(e) * Math.sin(l)); let ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / R / 15; ra = ((ra % 24) + 24) % 24; let eq = ((q / 15) % 24) - ra; eq = ((eq + 36) % 24) - 12;
    const lat = 30.05 * R, off = (() => { const t = Date.UTC(y, m - 1, da, 12); return ((cairoH(t) - 12) + 36) % 24 - 12; })(), noon = 12 + off - 31.24 / 15 - eq, ha = a => Math.acos(clamp((Math.sin(a) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec)), -1, 1)) / R / 15;
    return ptV = { dhuhr: noon + .03, asr: noon + ha(Math.atan(1 / (1 + Math.tan(Math.abs(lat - dec))))), maghrib: noon + ha(-.833 * R), isha: noon + ha(-17.5 * R) };
  }
  const PR = { dhuhr: 4, asr: 4, maghrib: 3, isha: 4 }, QIB = -.768;   // القبلة من القاهرة: جنوب شرق
  const prayDue = () => { const p = prayers(), h = hour(), D = (dayN.pr || {}); for (const k of ['isha', 'maghrib', 'asr', 'dhuhr']) if (h >= p[k] + .05) return D[k] || (k === 'dhuhr' && h > p.asr) || (k === 'asr' && h > p.maghrib) || (k === 'maghrib' && h > p.isha) ? null : k; return null; };
  function rugSpot() { const g = ctx.grid(), P = people(); let best = null; for (const [r, x0, x1, z0, z1, w] of [['baby', 3.7, 7.3, -3.4, -.7, 3], ['bed', -6.6, -2, -3.2, -1.1, 2.4], ['liv', -7, -1, .9, 5.2, 1], ['kit', .8, 6, 1, 5.2, 0]]) { if (roomBusy(r) && r === 'bed') continue; for (let x = x0; x <= x1; x += .35) for (let z = z0; z <= z1; z += .35) { if (!g.rectFree(x, z, .72, 1.28, QIB, .04) || !g.freeAt(x - Math.sin(QIB) * .85, z - Math.cos(QIB) * .85)) continue; let near = 9; for (const q of P) near = Math.min(near, Math.hypot(q[1].pos.x - x, q[1].pos.z - z)); for (const d of [[-5, 0], [1, 0], [5.5, 0], [-4, 6], [0, 2.5]]) near = Math.min(near, Math.hypot(d[0] - x, d[1] - z) + .1); if (near < 1.15) continue; const s = w + Math.min(2.5, near) * .5 - Math.hypot(x - c().pos.x, z - c().pos.z) * .05; if (!best || s > best.s) best = { s, x: r2(x), z: r2(z) }; } } return best; }
  async function pray(k) {
    const s = rugSpot(); if (!s) return false; if (await goItem('bsink')) { sfx('tapOn', { at: c().pos, vol: .2 }); await doFor('dishes', 7); sfx('tapOff', { at: c().pos, vol: .2 }); await step({}); }   // وضوء
    const bx = r2(s.x - Math.sin(QIB) * .42), bz = r2(s.z - Math.cos(QIB) * .42); if (!await walkTo(bx, bz)) return false; if (people().some(q => Math.hypot(q[1].pos.x - s.x, q[1].pos.z - s.z) < .9)) return false;
    await step({ ry: QIB }); await hold(.5); await step({ act: 'rug', dur: 2, ry: QIB, x: bx, z: bz, w: W({ rug: [s.x, s.z, QIB] }) }); await hold(2.1); const n = PR[k]; await step({ act: 'pray', n4: n, ry: QIB, x: bx, z: bz, dur: ACT.prayLen(n) }); await hold(ACT.prayLen(n)); await net.set('maid2/day/pr/' + k, 1); dayN = { ...dayN, pr: { ...(dayN.pr || {}), [k]: 1 } }; attn = null; await step({ act: 'rug0', dur: 1.6, ry: QIB }); await hold(1.7); await step({ w: W({ rug: null }) }); return true;
  }
  // شاي في إيدها لحد اللي طلبه، بالسكر اللي هي حافظاه
  async function tea(u) { if (!await goItem('stove')) return false; await doFor('take', 3.5); await step({ hold: 'tray2' }); const q = await reach(u); if (!q) { await step({ hold: null }); return false; } if (q) { await step({ act: 'offer', dur: 4.6, ry: faceTo(q[1].pos.x, q[1].pos.z), low: q[1].pose ? 1 : 0 }); await hold(1.8); say(`اتفضل(|ي)، ${TK.TEA[TK.mem(u).tea ?? 1]} زي ما بتحب(|ي) ☕`, u); await hold(2.8); const d = ctx.daily && ctx.daily(); if (u === uid()) d && d.drank && d.drank('tea', NAME); } if (await goItem('ksink')) await doFor('take', .9); await step({ hold: null }); return true; }

  /* ---------------- هي بتقرر تعمل إيه: الأهم الأول ---------------- */
  const skip = {}; const can = k => !skip[k] || now() > skip[k];
  function plan() {
    const L = [], h = hour(), q = quiet(), add = (k, s, f) => { if (can(k) && s > 0) L.push([s, k, f]); }, P = people(), hate = new Set(P.map(p => TK.mem(p[0]).hate).filter(Boolean)), D = dayN;
    const B = ctx.babyApi && ctx.babyApi(); if (B && B.maidNeeded && B.maidNeeded()) add('baby', 200, kj(baby)); if (has()) add('kid', 400, kj(() => withKid(45)));
    for (const [u, , d] of P) { const i = ill(u); if (i && i.sv > 12 && now() - ((D.soup && D.soup[u]) || 0) > 2.5 * 3600e3) add('soup', 120, () => soup(u)); }
    const z = P.find(([u, ch]) => { const e = zOf(u); return e && e.sv > 14 && !SLEEP.has(ch.mode); }); if (z && P.length > 1 && now() - (D.peace || 0) > 2 * 3600e3) add('peace', 110, () => peace(z[0]));
    for (const r of ['liv', 'kit', 'bed', 'bath', 'baby']) { if (roomBusy(r) || (r === 'bed' && q)) continue; const v = dirt(r), k = 'sw_' + r, mop = r === 'kit' || r === 'bath'; let s = v > 16 ? 26 + v * .8 : !D[k] ? 24 - ['liv', 'kit', 'bath', 'bed', 'baby'].indexOf(r) : 0; if (s && !D[k] && hate.has(mop ? 'mop' : 'dust')) s += 45; if (q && !mop) s *= .5; add('c_' + r, s, () => clean(r)); }
    const p = (H && H.p) || 0, b = (H && H.b) || 0; if (p > 0) add('dish', (q ? 12 : 30) + p * 6 + (hate.has('dish') ? 45 : 0), dishes); if (b >= 1) add('trash', 20 + b * 7 + (b >= HOUSE.bin - .5 ? 40 : 0) + (hate.has('bin') ? 45 : 0), trash);
    if (!D.cook && h >= 12.6 && !table) add('cook', 85, () => cook()); { const w = washS(), r = ctx.shared && ctx.shared('wash'); if (w === '') { if (!D.wash && h >= 10.3 && h < 18) add('wash', 34, laundry); } else if ((w === 'done' || w === 'out') && h < 19.2 && !(ctx.raining && ctx.raining()) && !carrying() && !using('clothes') && r && (r.m || net.now() - r.t > 3 * 60e3)) add('hang', q ? 40 : 68, hangUp); } if (!D.iron && (D.wash || h > 11.5)) add('iron', 33 + (q ? 25 : 0), iron); if (!D.dust) add('dust', 28 + (q ? 30 : 0), dust);
    if (B && B.maidKid && B.maidKid() && B.maidCan() && !B.maidAsleep() && !q && now() - (D.kid || 0) > 45 * 60e3 && L.length < 3) add('play', 32, kj(async () => { await mark({ kid: now() }); return baby(); }));
    const pk = prayDue(); if (pk) add('pray_' + pk, 130, () => pray(pk)); if (h > 10.9 && !D.tea1) add('tea1', 58, async () => { await mark({ tea1: 1 }); return sitEat('tea'); }); if (h > 13.4 && !D.lunch) add('lunch', 62, async () => { await mark({ lunch: 1 }); return sitEat('lunch'); }); if (h > 16.2 && !D.tea2) add('tea2', 50, async () => { await mark({ tea2: 1 }); return sitEat('tea'); });
    if (tired >= 3) add('rest', 60, () => sit(40)); return L.sort((a, x) => x[0] - a[0])[0] || null;
  }
  const urgent = () => { const p = plan(); return !!(p && p[0] >= 105); };   // حد تعبان أو زعلان أو النونة: بتقوم على طول
  const JOB = { cook: () => cook(1), clean: async () => { const a = roomBusy('kit') ? false : await clean('kit'); if (H && H.p > 0) await dishes(); return a; }, sweep: () => clean(['liv', 'bed', 'baby'].filter(r => !roomBusy(r)).sort((a, b) => dirt(b) - dirt(a))[0] || 'liv'), wash: () => laundry(1), iron, go: kj(meetUp), baby: kj(async () => { const B = BB(); if (B && B.maidAsleep && B.maidAsleep()) say('نايمة زي الملاك، خليها 😴'); else if (!await baby()) say('مش عارفة أشيلها دلوقتي'); return true; }), rest: () => sit(35), tea: r => tea(r.u) };

  async function loop() {
    if (busy) return; busy = true; const tk = ++flow; attn = null;
    try {
      const d = today(); if (!AI || AI.vis !== 1 || AI.id !== M?.id || cairoD(AI.t || 0) !== d) await arrive();
      else await step({ hold: AI.w && AI.w.out ? 'bag' : null, w: AI.w && AI.w.out ? { out: 1 } : {} });   // بيكمّل من بعد اللي قفل: اللي في إيدها بيترجع مكانه
      if (AI.w && AI.w.out && await walkTo(hookSpot[0], hookSpot[1])) { await step({ act: 'don', dur: 8.6, x: hookSpot[0], z: hookSpot[1], ry: 3.14, hold: null }); await hold(8.6); await step({ hold: null, w: {} }); }
      while (due()) {
        await wait(250); chk(tk);   // مهم جدًا: لو شغلانة رجعت في ساعتها (الطريق لها مقفول) اللفة دي كانت بتلف من غير ما تسيب المتصفح يعمل حاجة، فاللعبة كلها بتقف (نسخة 174)
        if (attn && now() < attn.till) { await attend(tk); await step({}); continue; }
        const r = reqs.shift(); if (r) { hurry = false; if (r.k === 'bye') { await net.update('maid', { off: today() }); await leave(true); return; } if (JOB[r.k]) { onReq = true; let ok; try { ok = await JOB[r.k](r); } finally { onReq = false; } if (!ok && r.k !== 'cook') say('مش عارفة أعملها دلوقتي، أول ما يفضى المكان هعملها'); } continue; }
        const j = plan(); if (j) { const ok = await j[2](); if (!ok) { skip[j[1]] = now() + 4 * 60e3; if (AI && (AI.act || AI.hold)) await step({ hold: null }); } if (tired >= 2 && !quiet()) await doFor('back', 3.6); continue; }
        if (Math.random() < .3) { if (!await sit(45)) await hold(6); } else await hold(5);
      }
      if (AI && AI.vis === 1) await leave(false);
    } catch (e) { if (e === KID) { try { await step({ hold: null, w: {} }); } catch { } } else if (e !== STOP) console.warn('maid', e); } finally { busy = false; }
  }

  /* ---------------- الرسم عند الكل ---------------- */
  let blk = null;   // الترابيزة أو السجادة وهي مفرودة: محدش بيعدّي منها
  function blocks(S) { const g = ctx.grid(), w = S && S.w, want = w && w.board ? [w.board[0], w.board[1], .34, 1.2, w.board[2]] : w && w.rug ? [w.rug[0], w.rug[1], .75, 1.35, w.rug[2]] : null, k = want ? want.join() : ''; if (blk && (blk.k !== k || !atHome())) { blk.g.unblockRect(...blk.a, .06); blk = null; } if (want && !blk && atHome()) { g.blockRect(...want, .06); blk = { g, a: want, k }; } }
  function apply() {
    if (!AI || AI.n === seen) return; const ch = ensureChar(), first = seen === -1; seen = AI.n; ch._mline = -1;
    ch.root.visible = AI.vis === 1 && atHome(); if (AI.vis !== 1) { ch.path = []; ch.clearPose(); ch.mode = 'idle'; return; }
    const tgt = AI.path ? AI.path[AI.path.length - 1] : [AI.x, AI.z];
    if (AI.path && AI.path.length > 1 && !(first && now() - AI.t > 20000)) { const a = AI.path[0], d = Math.hypot(ch.pos.x - a[0], ch.pos.z - a[1]); if (d > 1.6 || first) ch.place(a[0], a[1]); if (ch.pose) ch.clearPose(); ch.walk(d > .2 && d <= 1.6 && !first ? [[ch.pos.x, ch.pos.z], ...AI.path.slice(1)] : AI.path); }
    else { const d = Math.hypot(ch.pos.x - tgt[0], ch.pos.z - tgt[1]); if (AI.act !== 'sit' && ch.pose && ch.pose.kind !== CH.MODE[AI.act]) ch.clearPose(); if (d > 2.2 || first) { ch.path = []; ch.mode = 'idle'; ch.place(tgt[0], tgt[1], AI.ry ?? ch.yaw); } else if (d > .22 && AI.act !== 'sit') { const p = ctx.grid().find(ch.pos.x, ch.pos.z, tgt[0], tgt[1]); if (p) ch.walk(p); else ch.place(tgt[0], tgt[1], AI.ry ?? ch.yaw); } else { ch.path = []; if (ch.mode === 'walk') ch.mode = 'idle'; } }
    if (AI.w && AI.w.lid) { const h = house(); h && h.lid(); }
  }
  // حتت الطبق المكسور
  const shards = new THREE.Group(), shM = new THREE.MeshStandardMaterial({ color: '#f5f3ee', roughness: .3, side: THREE.DoubleSide }); let crash = '';
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(.03 + (i % 4) * .009, 3 + i % 2), shM); s.rotation.set(-Math.PI / 2, 0, i * 2.1); s.position.set(Math.cos(i * 2.4) * (.05 + i * .02), .012, Math.sin(i * 2.4) * (.05 + i * .02)); shards.add(s); } shards.visible = false; scene.add(shards);
  const _d = new THREE.Vector3();
  function update(dt, t) {
    apply(); const ch = char, home = atHome(), vis = !!(ch && AI && AI.vis === 1 && AI.id === M?.id && hired() && home), h = house(); blocks(vis ? AI : null);
    if (hired() || (AI && AI.vis === 1)) { if (!vis) ACT.idle(home && hired(), home); else ACT.idle(true, true); } else ACT.idle(false, home); ACT.fx(dt, home);
    if (ch) {
      ch.root.visible = vis;
      if (vis) {
        const S = AI, el = Math.max(0, (now() - S.t) / 1000), q = ch._quiet = quiet(), work = S.act === 'sweep' || S.act === 'mop';
        ch.speed = work ? .62 : q ? 1.05 : S.hold && S.hold !== 'cloth' && S.hold !== 'broom' ? 1.18 : TK.sad() ? 1.12 : 1.32;
        // كنس ومسح: خطوة صغيرة لقدام كل كام ضربة
        if (work && S.line) { const k = Math.min(S.line.length - 1, Math.floor(el / 2.7)); if (k !== ch._mline) { ch._mline = k; const p = S.line[k]; if (Math.hypot(p[0] - ch.pos.x, p[1] - ch.pos.z) > .1) ch.walk([[ch.pos.x, ch.pos.z], p]); } }
        if (ch.mode !== 'walk') { if (S.act === 'sit') { const it = world.items[S.obj], sp = it && it.spots[S.sp || 0]; if (sp && !ch.pose) ch.setPose('sit', sp); } else if (CH.MODE[S.act]) { const m = CH.MODE[S.act], it = world.items[CH.ITEM[S.act]]; if (it && el < (S.dur || 9) + 3) { if (!ch.pose || ch.pose.kind !== m) ch.setPose(m, CH.spotOf(S.act, it.spots[0])); } else if (ch.pose) { ch.clearPose(); ch.mode = 'idle'; } } else if (!ch.touch) { if (S.ry !== undefined && !S.path) ch.targetYaw = S.ry; const m = ACT_CLIP[S.act] || 'idle'; if (ch.mode !== m && (el < (S.dur || 9) + 2 || m === 'idle')) m === 'idle' ? (ch.mode = 'idle') : ch.act(m); } }
        ch.apFix = ch.mode !== 'walk' && STAY.has(S.act); ch.update(dt); const still = ch.mode !== 'walk';
        if (ch.model && !ch.pose && !ch.touch) {   // ضهرها محني سنة، وبتتمايل وهي ماشية زي الستات الكبيرة
          _d.set(Math.sin(ch.yaw), 0, Math.cos(ch.yaw)); const st = still ? .035 : S.hold === 'trash' || S.hold === 'bucket' ? .11 : .075; ch.lean('Bip01_Spine1', _d, st + (TK.sad() ? .05 : 0)); if (!still) { const s = Math.sin((ch.actions && ch.actions.walk ? ch.actions.walk.time / ch.clips.walk.duration : t) * Math.PI * 2); ch.lean('Bip01_Spine', _d.set(Math.cos(ch.yaw), 0, -Math.sin(ch.yaw)), s * .035); } }
        const act = still || work ? S.act : null, vl = voiceLevel('maid'), talkS = vl !== null || performance.now() < (ch._sayT || 0);
        if (h) { const tl = ['broom', 'mop', 'trash'].includes(S.hold) ? S.hold : null; h.hold(tl === 'trash' ? null : tl); if (tl && !['sweep', 'mop', 'dip', 'panin'].includes(act)) h.draw(ch, dt, tl, act === 'tip' ? 'idle' : ch.mode); }
        try { ACT.draw(ch, S, el, dt); } catch (e) { if (!ch._mw) { ch._mw = 1; console.warn('maid draw', e); } }
        ch.ironing = S.act === 'iron'; face(ch, { smile: TK.sad() ? 0 : talkS ? .35 : TK.glad() ? .55 : .2, sad: TK.sad() || S.g === 'cry' ? .8 : 0, lid: S.act === 'iron' || S.act === 'wipe' ? .18 : 0, tired: .12, jaw: vl !== null ? .02 + vl * .32 : talkS && Math.sin((ch.t || 0) * 12) > .05 ? .15 : 0 }, dt);
        const cr = S.w && S.w.crash; shards.visible = !!cr; if (cr && cr.join() !== crash) { crash = cr.join(); shards.position.set(cr[0], 0, cr[1]); sfx('crash', { at: { x: cr[0], z: cr[1] } }); } if (!cr) crash = '';
      } else { ACT.hide(); shards.visible = false; h && h.hold(null); }
      if (ch.tag) {
        ch.tag.el.classList.toggle('hide', !vis);
        if (vis && ctx.screenOf) { const sc = ctx.screenOf(ch); ch.tag.el.style.display = sc.vis ? '' : 'none'; if (sc.vis) ch.tag.el.style.transform = `translate3d(${Math.round(sc.x)}px, ${Math.round(sc.y)}px, 0) translate(-50%,-100%)`; }
      }
      const it = world.items.maid; if (it) { it.x = ch.pos.x; it.z = ch.pos.z; if (vis) { if ((it._t = (it._t || 0) - dt) < 0) { it._t = .4; it.actions = TK.actions(); } } else it.actions = []; }
    }
    // اللي بيحرّكها
    if (!busy && !lock && ctx.inGame() && home) { if (due() && driving()) loop(); else if (AI && AI.vis === 1 && driving() && (!hired() || !due())) { if (hired() && AI.id === M?.id && cairoD(AI.t) === today() && M.off !== today()) { busy = true; flow++; leave(false).catch(() => {}).finally(() => { busy = false; }); } else step({ vis: 0, x: STREET[0], z: STREET[1], hold: null, w: null }); } }
  }
  const BUSYH = new Set(['trash', 'tray', 'tray2', 'dish', 'basket', 'lbasket', 'fboard', 'fboard2', 'bag']), BUSYA = new Set(['don', 'doff', 'offer', 'pray', 'setup', 'pack', 'cdish', 'cwash', 'cline', 'ctake']);
  const fdP = { w: 0, put: (mp, out) => ACT.bottle(mp, out) };
  // اللي chore.js بيرسمه بإيديها دلوقتي، بنفس شكل اللي بييجي من حبيبك
  const chrNow = () => { const S = AI, ch = char; if (!S || !ch || !ch.root.visible || !ch.pose || ch.pose.kind !== CH.MODE[S.act] || ch.mode !== ch.pose.kind) return null; return { char: ch, chr: CH.chrOf(S, (now() - S.t) / 1000), name: NAME, npc: 1 }; };
  const kid2 = {
    present, char: () => char, say: x => post(x), meSay: x => post(x, uid()), busyHands: () => !!(AI && (BUSYH.has(AI.hold) || BUSYA.has(AI.act))),
    seat: () => { const S = AI, it = S && S.act === 'sit' && world.items[S.obj], p = it && it.spots[S.sp || 0]; return p && char && char.pose ? { ax: p.ax, az: p.az, ry: p.ry } : null; },
    go: o => { const v = { k: 'go', x: o.x, z: o.z, fx: o.fx, fz: o.fz, t: now(), by: uid() }; if (driving()) take(v); else net.set('maidreq', v); },
    feeding: () => { if (!AI || !AI.fd) return null; const t = (now() - AI.t) / 1000; fdP.w = ACT.io(t, .2, 11.8, .8); return fdP; }, rocking: () => !!(AI && AI.rk), wantsKid: () => !!(AI && AI.g === 'kid'),
  };
  return {
    kid: kid2, update, talk, act: id => talk(id), chat: (u, t) => TK.chat(u, t), shopItems, buy, char: () => char, present, hired, chore: chrNow,
    dbg: () => ({ M, AI, day: { ...dayN }, host: driving(), due: due(), busy, reqs: [...reqs], attn, tired, quiet: quiet(), plan: (plan() || []).slice(0, 2), late: M && lateOf(today()) }),
    _t: { prayers, rugSpot, step, req: r => take({ ...r, t: now(), by: r.by || uid() }), stop: () => { flow++; }, W, TK, ACT, dustAt, boardSpot, run: (k, ...a) => { flow++; lock = true; return new Promise(r => setTimeout(async () => { try { await ({ walkTo, arrive, leave, clean, dishes, trash, dust, iron, laundry, hangUp, chore, cook, soup, peace, sit, tea, baby, sitEat, pray }[k])(...a); } catch (e) { console.warn('maid run', k, e); } r(1); }, 500)); }, lock: v => { lock = v ?? true; if (lock) flow++; } },
    walkers: () => (char && char.root.visible ? [char] : []),
  };
}
