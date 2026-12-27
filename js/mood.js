// 💛 المود والزعل والصلح (نسخة 162): المود بييجي من اللي حصل بينكم فعلًا في اللعبة، وبيبان على الوش وفي الوقفة وفي الكلام.
// الزعل ليه سبب حقيقي بس (مقالب كتير ورا بعض، صحّاك من النوم بمقلب، تعبان ومحدش جنبك وهو موجود، شايل البيت لوحدك)،
// والصلح بيبدأ باعتذار ليه معنى وبعده حاجة حلوة منك: وردة من الجنينة، حاجة سخنة، أكلة، أو تشيل عنه شغل البيت.
// كل موبايل بيحسب مود صاحبه بس (daily/m/<uid>)، والغياب عمره ما بيزعّل حد.
import * as THREE from 'three';
import { MOOD, newMood, feel, stepMood, upset, sooth, moodTarget, cairo, clamp, hash } from './sim.js?v=212';

const wait = ms => new Promise(r => setTimeout(r, ms));
const FREE = new Set(['idle', 'walk', 'hand']), LYING = new Set(['sleep', 'lie', 'nap']), STAND = new Set(['idle']);
const COLD = new Set(['hug', 'hand', 'slow', 'cuddle', 'kiss', 'f:tap', 'f:push', 'f:hair', 'f:spin', 'f:tickle']);
const pick = a => a[Math.random() * a.length | 0];

export function initMood(ctx) {
  const { net, scene, world, toast, sfx, notes } = ctx;
  const now = () => net.now(), uid = () => net.uid || 'me', me = () => ctx.me(), st = () => ctx.state(), vf = (g, m, f) => g === 'f' ? f : m, pron = g => g === 'f' ? 'ها' : 'ه';
  let R = {}, mine = null, loaded = false, tk = 0, dirty = 0, saved = '', flow = 0, pk = [], lone = 0, load = 0, act0 = 0, lastPos = null, sayT = 0, said = {}, why = [], peaceT = 0;
  net.on('daily/m', v => { R = v || {}; if (!mine) mine = R[uid()] && R[uid()].t ? R[uid()] : newMood(now()); loaded = true; });
  const mate = () => ctx.partnerHere(), of = u => u === uid() ? mine : R[u] || null;
  const zOf = u => { const m = of(u); return m && m.z || null; };
  const cold = () => { const p = mate(), z = p && zOf(p.uid); return !!(z && z.by === uid() && z.sv > 26); };
  function save(force) {
    if (!mine) return; const r = JSON.parse(JSON.stringify({ ...mine, v: Math.round(mine.v) })); if (r.z) r.z.sv = +r.z.sv.toFixed(1);
    const s = JSON.stringify([Math.round(r.v / 9), r.z ? [r.z.k, Math.round(r.z.sv / 6), r.z.s] : 0, r.say && r.say.t]); if (!force && s === saved) return; saved = s; dirty = 45; net.set('daily/m/' + uid(), r);
  }
  addEventListener('pagehide', () => save(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) save(true); });
  // كلمة بتطلع من شخصيته، والتاني بيشوفها كمان
  function speak(x, ms = 0) { setTimeout(() => { if (!mine) return; mine.say = { x, t: now() }; ctx.bubble(me(), x); save(true); }, ms); }

  /* ================= الأسباب ================= */
  const CAUSE = {   // g = جنس اللي زعلان، n = اسم التاني، q = جنسه
    pranks: (n, q) => `${n} ${vf(q, 'زوّدها', 'زوّدتها')} في المقالب`, woke: (n, q) => `${n} ${vf(q, 'صحّاك', 'صحّتك')} من النوم بمقلب`, sick: (n, q) => `${n} ${vf(q, 'عمل', 'عملت')} فيك مقلب وانت تعبان`,
    alone: n => `كنت تعبان و${n} في البيت ومعدّاش عليك`, load: n => `شايل تنضيف البيت لوحدك`,
  };
  // الكلام بيتوجّه لبنت: صحّاك > صحّاكي، فيك > فيكي…
  const fem = (x, g) => g !== 'f' ? x : x.replace('صحّاك ', 'صحّاكي ').replace('فيك ', 'فيكي ').replace('وانت ', 'وانتي ').replace('عليك', 'عليكي').replace('تعبان', 'تعبانة').replace('شايل', 'شايلة').replace('كنت ', 'كنتي ');
  const WHY2 = { pranks: 'زوّدتها في المقالب', woke: 'المقلب صحّى من النوم', sick: 'عملت مقلب في وقت تعب', alone: 'كان في تعب ومعدّيتش تطمّن', load: 'شغل البيت كله كان على طرف واحد' };
  const SORRY = { pranks: 'حقك عليا، زوّدتها في المقالب', woke: 'آسف إني صحّيتك كده، مكنش وقتها', sick: 'حقك عليا، مكنش وقت هزار وانت تعبان', alone: 'كان لازم أعدّي عليك وأطمّن. حقك عليا', load: 'شِلت البيت لوحدك، وده مش عدل. حقك عليا' };
  const SORRYF = { sick: 'حقك عليا، مكنش وقت هزار وانتي تعبانة', load: 'شِلتي البيت لوحدك، وده مش عدل. حقك عليا', alone: 'كان لازم أعدّي عليكي وأطمّن. حقك عليا' };
  const sorryText = (k, g, my) => { let s = g === 'f' && SORRYF[k] || SORRY[k]; if (my === 'f') s = s.replace('آسف إني', 'آسفة إني'); return g === 'f' ? s.replace('صحّيتك كده', 'صحّيتك كده') : s; };
  const WISH = { rose: 'وردة من الجنينة ممكن تفرق معايا', drink: 'كوباية شاي من إيدك ونبقى حلوين', feed: 'اعملّي لقمة حلوة كده ونتفاهم', chore: 'رتّب البيت معايا وأنا هضحك لوحدي' };
  const HAPPY = {
    feed: ['لسه طعم الأكل في بقي', 'أكلة من إيدك بتظبّط اليوم'], drink: ['الكوباية دي جت في وقتها'], gift: ['لسه مبسوط بالهدية'], rose: ['الوردة ريحتها حلوة أوي'], care: ['ربنا يخليك ليا، اهتمامك فرق'], hug: ['الحضن ده كان واحشني'], cuddle: ['القعدة دي أحلى حاجة في اليوم'], slow: ['لسه الأغنية في دماغي'], chore: ['البيت نضيف وريحته حلوة، تسلم إيدك'], cover: ['دفيت، شكرًا'],
  };
  const F2 = { 'لسه مبسوط بالهدية': 'لسه مبسوطة بالهدية', 'ربنا يخليك ليا، اهتمامك فرق': 'ربنا يخليك ليا، اهتمامك فرق' };
  const LOW = { tidy: 'البيت مكركب ومضايقني', tired: vf2 => vf2 === 'f' ? 'تعبانة ومش طايقة حاجة' : 'تعبان ومش طايق حاجة', ill: 'مش قادر، جسمي مكسّر', food: 'أنا جعان ومزاجي مش رايق', cut: 'الضلمة دي بتخنقني' };
  const FIXL = { tidy: 'ترتيب البيت', tired: 'نوم كويس', ill: 'دوا وراحة', food: 'أكلة', cut: 'دفع الفاتورة' };

  function good(k, by) { if (!mine || !MOOD.up[k]) return; mine = feel(mine, k, now(), by); heal(k); save(true); }
  function heal(how) {
    if (!mine.z) return; const k = mine.z.k, by = mine.z.by, r = sooth(mine, how, now()); mine = r.m;
    if (r.ok) return peace(by); save(true);
    if (r.a > 0 && MOOD.care[how] && !mine.z.s) speak('ماشي، شكرًا… بس لسه مستني كلمة', 900); else if (r.a > 0 && MOOD.care[how]) speak('شكرًا… دي فرقت', 900);
  }
  function peace(by) {
    peaceT = performance.now(); save(true); sfx('success', { vol: .5 }); speak(vf(ctx.myG(), 'خلاص، أنا مش زعلان. صافي يا لبن', 'خلاص، أنا مش زعلانة. صافي يا لبن'), 700);
    const p = mate(); if (p && (!by || by === p.uid)) { net.event(p.uid, { type: 'dl', k: 'peace', name: ctx.myName(), g: ctx.myG() }); ctx.reward({ love: 3, xp: 10 }); ctx.mem && ctx.mem('peace_' + cairo(now()).day, `اتصالحوا ${ctx.myName()} و${p.data.name} 💛`); }
  }
  function hurt(k) {
    const p = mate(); if (!mine || mine.z || !p) return; const m = upset(mine, k, p.uid, now(), cairo(now()).day); if (m === mine) return;
    const w = Object.keys(WISH).filter(q => q !== 'chore' || ctx.tidy() < .75); m.z.w = k === 'load' ? 'chore' : w[Math.floor(hash('w' + now()) * w.length)]; mine = m; save(true);
    const g = ctx.myG(), n = p.data.name; toast(fem(CAUSE[k](n, p.data.g), g), 3500);
    speak({ pranks: 'كفاية بقى، مش بضحك', woke: 'كنت نايم! حرام عليك', sick: 'مش وقته خالص، أنا تعبان', alone: 'محدش سأل عليا', load: 'هو البيت ده بتاعي لوحدي؟' }[k].replace('نايم', vf(g, 'نايم', 'نايمة')).replace('أنا تعبان', vf(g, 'أنا تعبان', 'أنا تعبانة')).replace('حرام عليك', vf(p.data.g, 'حرام عليك', 'حرام عليكي')), 500);
    net.event(p.uid, { type: 'dl', k: 'upset', w: k, name: ctx.myName(), g });
  }

  /* ================= اللي بيحصل ================= */
  // بنشوف كل حاجة بتوصل من التاني من غير ما نمنعها
  function watch(ev) {
    if (!mine) return; act0 = now(); const by = ev.name; const T = { hug: 'hug', hand: 'hand', cuddle: 'cuddle', slow: 'slow', feedme: 'feed', drink: 'drink', gift: 'gift', cover: 'cover', pushed: 'push', bdryp: 'dry', bbrush: 'dry' };
    if (ev.type === 'dl' && (ev.k === 'care' || ev.k === 'rose' || ev.k === 'chore')) { lone = 0; if (ev.k === 'chore') load = Math.max(0, load - 2); if (ev.k === 'care' && !ev.name) return; return good(ev.k === 'care' ? (ev.w === 'cover' ? 'cover' : 'care') : ev.k, by); }
    if (ev.type === 'lf' && ev.k === 'kiss') return good('kiss', by);
    if (T[ev.type]) { if (['feedme', 'drink', 'cover', 'cuddle'].includes(ev.type)) lone = 0; if ((ev.type === 'hug' || ev.type === 'hand') && mine.z && mine.z.sv > 26) return; return good(T[ev.type], by); }
    if (ev.type === 'prank') {
      const t = now(), m = me(); pk = pk.filter(x => t - x < 15 * 60e3); pk.push(t); const i = ctx.illOf(uid());
      if (LYING.has(m.mode) && m.mode === 'sleep') return hurt('woke'); if (i && i.sv > 30) return hurt('sick'); if (pk.length >= 3) { pk = []; return hurt('pranks'); } if (!mine.z) good('prank', by);
    }
  }
  function onEvent(ev) {
    try { watch(ev); } catch (e) { console.warn('mood', e); }
    if (ev.type === 'hug' && mine && mine.z && mine.z.sv > 26) { const m = me(); if (FREE.has(m.mode)) { m.path = []; m.mode = 'idle'; } speak(pick(['لسه… مش دلوقتي', 'كلّمني الأول وبعدين نحضن'])); return true; }
    if (ev.type !== 'dl') return false; const g = ev.g, n = ev.name;
    if (ev.k === 'upset') { toast(`${n} ${vf(g, 'زعل', 'زعلت')} منك: ${WHY2[ev.w] || ''}. دوس علي${pron(g)} واعتذر`, 5000); return true; }
    if (ev.k === 'mcalm') { if (mine && mine.z) { mine = { ...mine, z: { ...mine.z, sv: Math.max(8, mine.z.sv * .72) } }; save(true); } return true; }   // دادة سعاد هدّته شوية (نسخة 211)
    if (ev.k === 'peace') { peaceT = performance.now(); toast(`${n} ${vf(g, 'صفي', 'صفيت')} لك 💛`, 3000); if (mine) { mine = { ...mine, v: clamp(mine.v + 14, -100, 100) }; save(true); } return true; }
    if (ev.k === 'sorry') {
      const m = me(); if (FREE.has(m.mode)) { m.path = []; m.mode = 'idle'; if (!mine || !mine.z) { m.face(ev.x, ev.z); ctx.publish({ act: null, face: [ev.x, ev.z] }); } } if (!mine || !mine.z) return true;
      const z = mine.z, was = z.s, n0 = (z.c || {})[ev.w] || 0; heal(ev.w); if (!mine.z) return true;
      if (ev.w === 'sorry') speak(was ? 'سمعتك… وريني بقى' : pick(['ماشي… بس متتكررش', 'طيب. الكلام ده فرق معايا']), 2600); else if (ev.w === 'excuse') speak(n0 ? 'برضه!' : 'ده اعتذار ده؟', 2400); else speak(WISH[z.w] ? (z.w === 'chore' && mateG() === 'f' ? 'رتّبي البيت معايا وأنا هضحك لوحدي' : WISH[z.w]) : 'فكّر شوية', 2400);
      return true;
    }
    if (ev.k === 'rose') { toast(`${n} ${vf(g, 'جابلك', 'جابتلك')} وردة من الجنينة 🌹`, 3000); setTimeout(() => { if (!st().hold) { ctx.publish({ hold: 'rose' }); setTimeout(() => st().hold === 'rose' && ctx.publish({ hold: null }), 40000); } }, 900); return true; }
    return false;
  }
  const mateG = () => { const p = mate(); return p ? p.data.g : 'm'; };
  // شغل البيت: بيتعدّ بس وانتو الاتنين موجودين
  function chore() { const p = mate(); good('done'); if (!p) return; load++; if (load >= 5) { load = 0; if (ctx.mateActive()) hurt('load'); } }

  /* ================= الاعتذار والوردة ================= */
  const A = (id, label, x = {}) => ({ id, label, dl: 'm', ...x });
  const ZK = ['sorry', 'ask', 'excuse'];
  function mateActions(p) {
    const z = zOf(p.uid), g = p.data.g, a = [];
    if (st().hold === 'rose') a.push(A('m:give', `اد${vf(g, 'يله', 'يها')} الوردة 🌹`));
    if (z && z.by === uid()) {
      const c = z.c || {}; if (!z.s) a.push(A('m:sorry', `«${sorryText(z.k, g, ctx.myG())}»`)); if (!c.ask) a.push(A('m:ask', `«أعمل إيه عشان ${vf(g, 'تضحك', 'تضحكي')}؟»`)); if (!c.excuse && !z.s) a.push(A('m:excuse', vf(g, '«يا عم متكبّرش الموضوع»', '«يا ستي متكبّريش الموضوع»')));
      if (st().hold !== 'rose' && !(c.rose > 0) && !st().hold) a.push(A('m:pick', `هات${vf(g, 'له', 'لها')} وردة من الجنينة 🌹`));
    }
    return a;
  }
  function frontOf(pc, d) { const G = ctx.grid(), y = pc.yaw, bx = pc.pose ? pc.pose.backX : pc.pos.x, bz = pc.pose ? pc.pose.backZ : pc.pos.z; for (const a of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, 3.1]) { const x = bx + Math.sin(y + a) * d, z = bz + Math.cos(y + a) * d; if (G.freeAt(x, z)) return [x, z]; } return G.nearestFree(bx, bz, 2) || [bx, bz]; }
  const goMate = d => new Promise(r => { const p = mate(); if (!p) return toast('حبيبك مش هنا دلوقتي 💔'); const f = frontOf(p.char, d); ctx.walkTo(f[0], f[1], () => { const q = mate(); if (!q) return; me().face(q.char.pos.x, q.char.pos.z); r(q); }); });
  async function act(a) {
    const id = a.id, tok = ++flow;
    if (id === 'm:let') { if (!mine.z) return; mine = { ...mine, z: { ...mine.z, s: 1, sv: 0 } }; const by = mine.z.by; const o = { ...mine, v: clamp(mine.v + 16, -100, 100) }; delete o.z; mine = o; return peace(by); }
    if (id === 'm:pick') {
      if (st().hold) return toast('إيدك مشغولة ✋'); const it = world.items.flowers, s = it && it.spots[0]; if (!it) return; await new Promise(r => ctx.walkTo(s.ax, s.az, r)); if (tok !== flow) return; const m = me(); m.face(it.x, it.z); m.act('pet'); ctx.publish({ act: 'pet', obj: null, face: [it.x, it.z] }); await wait(1700); if (tok !== flow || m.mode !== 'pet') return; ctx.goIdle(); sfx('cloth', { vol: .5 }); ctx.publish({ hold: 'rose' }); return toast('وردة طازة 🌹 ودّيها لحبيبك', 2200);
    }
    if (id === 'm:drop') return ctx.publish({ hold: null });
    if (id === 'm:give') { const p = await goMate(.75); if (tok !== flow || st().hold !== 'rose') return; const m = me(); m.act('dlrose'); ctx.publish({ act: 'dlrose', obj: null, face: [p.char.pos.x, p.char.pos.z] }); await wait(1700); if (tok !== flow || m.mode !== 'dlrose') return; ctx.publish({ hold: null }); net.event(p.uid, { type: 'dl', k: 'rose', name: ctx.myName(), g: ctx.myG() }); ctx.goIdle(); ctx.flyEmoji(p.char, '❤️'); return ctx.reward({ love: 2, xp: 8 }); }
    const w = id.slice(2); if (!ZK.includes(w)) return; const p0 = mate(), z = p0 && zOf(p0.uid); if (!z) return;
    const p = await goMate(.95); if (tok !== flow) return; const m = me(), line = a.label.replace(/[«»]/g, ''); m.act('dlsorry'); ctx.publish({ act: 'dlsorry', obj: null, face: [p.char.pos.x, p.char.pos.z] }); speak(line, 500);
    net.event(p.uid, { type: 'dl', k: 'sorry', w, x: m.pos.x, z: m.pos.z, name: ctx.myName(), g: ctx.myG() }); await wait(w === 'sorry' ? 4200 : 2600); if (tok === flow && m.mode === 'dlsorry') ctx.goIdle();
    if (w === 'sorry') toast('الاعتذار وصل. حاجة حلوة منك دلوقتي هتصفّيها: وردة، كوباية سخنة، أو أكلة', 4200);
  }
  function menu(item) { return item.id === 'flowers' && !st().hold ? [A('m:pick', 'اقطف وردة 🌹')] : []; }
  function block(it, a) { if (!it || it.id !== 'mate' || !COLD.has(a.id) || !cold()) return false; const p = mate(), g = p.data.g; toast(`${p.data.name} لسه ${vf(g, 'زعلان', 'زعلانة')}. ابدأ بكلمة حلوة الأول`, 2800); if (a.id !== 'cuddle' && ctx.refuse) ctx.refuse(); return true; }

  /* ================= الشكل ================= */
  const V3 = () => new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), _f = V3(), _l = V3(), _p = V3(), _q = V3(), ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const frame = c => { _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); };
  const bone = (c, n, o) => { const b = c.model && c.model.getObjectByName('Bip01_' + n); return b ? b.getWorldPosition(o) : null; };
  const pole = (s, k = 1) => V3().copy(_l).multiplyScalar(s === 'L' ? k : -k).addScaledVector(UP, -1).normalize();
  const roses = new Map();
  function roseG() {
    const g = new THREE.Group(), G = new THREE.MeshStandardMaterial({ color: '#3d7a36', roughness: .7, side: THREE.DoubleSide }), P = new THREE.MeshStandardMaterial({ color: '#c21f3a', roughness: .55, side: THREE.DoubleSide });
    const s = new THREE.Mesh(new THREE.CylinderGeometry(.0028, .0034, .3, 7), G); s.position.y = .06; g.add(s);
    for (const [y, r] of [[.09, .6], [.03, 3.4]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(.026, 8, 5), G); l.scale.set(1, .12, .5); l.position.set(Math.cos(r) * .025, y, Math.sin(r) * .025); l.rotation.set(.3, -r, .5); g.add(l); }
    for (let i = 0; i < 11; i++) { const k = i < 3 ? .5 : i < 7 ? .78 : 1, a = i * 2.4, q = new THREE.Mesh(new THREE.SphereGeometry(.021 * (.7 + k * .5), 9, 6, 0, Math.PI, 0, Math.PI * .62), P); q.position.set(Math.cos(a) * .011 * k, .215 + (1 - k) * .008, Math.sin(a) * .011 * k); q.rotation.set(.2 * k, -a + Math.PI / 2, 0); g.add(q); }
    const b = new THREE.Mesh(new THREE.ConeGeometry(.012, .022, 8), G); b.rotation.x = Math.PI; b.position.y = .2; g.add(b); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
  }
  const holdOf = c => c === me() ? st().hold : (() => { for (const o of ctx.others().values()) if (o.char === c) return o.data && o.data.hold; return null; })();
  function pose(c, z, dt) {
    if (!c.model || !c.grab) return; const h = holdOf(c), t = c._mdT = c._mdM === c.mode ? (c._mdT || 0) + dt : 0; c._mdM = c.mode;
    let ro = roses.get(c); if (ro) ro.visible = false;
    c._dlAway = !!(z && z.sv > 24);
    const sorry = c.mode === 'dlsorry', give = c.mode === 'dlrose', fold = z && z.sv > 24 && !c._umb && STAND.has(c.mode) && !h && !c.typing && !(c._ikd && (c._ikd.L || c._ikd.R)) && !(performance.now() - (c._talkT || 0) < 1500);
    c._umbL = sorry || give || h === 'rose';
    c._fold = (c._fold || 0) + ((fold ? 1 : 0) - (c._fold || 0)) * Math.min(1, dt * 3.2);
    if (!sorry && !give && h !== 'rose' && c._fold < .03) return; frame(c); c.root.updateMatrixWorld(true);
    if (sorry) {   // راسه نازلة وإيده على صدره
      const e = ease(t / .7); c.lean('Bip01_Spine1', _f, .1 * e); c.lean('Bip01_Head', _f, .24 * e); c.root.updateMatrixWorld(true);
      bone(c, 'Spine2', _p).addScaledVector(_f, c.g === 'f' ? .15 : .135).addScaledVector(_l, .035).addScaledVector(UP, .06); const w = bone(c, 'R_Hand', V3()).lerp(_p, e);
      c.grab('R', w, V3().copy(_l).addScaledVector(UP, .35), V3().copy(_f).negate(), pole('R', .8), .15); return;
    }
    if (give || h === 'rose') {
      const e = give ? ease(t / .8) : 0; if (LYING.has(c.mode) || (!give && !FREE.has(c.mode) && !['sit', 'watch'].includes(c.mode))) return;
      bone(c, 'Neck', _p).addScaledVector(_f, .27 + .24 * e).addScaledVector(_l, -.13 + .1 * e).addScaledVector(UP, -.3 + .07 * e); c.grab('R', _p, V3().copy(_f).addScaledVector(_l, .5), V3().copy(_l), pole('R', .7), .85);
      if (c.palm('R', _q)) { if (!ro) { ro = roseG(); scene.add(ro); roses.set(c, ro); } ro.visible = true; ro.position.copy(_q).addScaledVector(UP, .03); ro.rotation.set(.22, c.yaw, -.08, 'YXZ'); ro.rotation.order = 'YXZ'; } return;
    }
    // الإيدين مربّعة على الصدر
    const e = ease(c._fold), fw = c.g === 'f' ? .205 : .205; c.lean('Bip01_Spine1', _f, -.03 * e); const C = bone(c, 'Spine1', V3()).addScaledVector(UP, c.g === 'f' ? .035 : .06);
    for (const [s, k, dy, df] of [['L', 1, .015, 0], ['R', -1, -.035, .045]]) {
      const to = V3().copy(C).addScaledVector(_f, fw + df).addScaledVector(_l, -k * .1).addScaledVector(UP, dy), w = bone(c, s + '_Hand', V3()).lerp(to, e);
      c.grab(s, w, V3().copy(_l).multiplyScalar(-k).addScaledVector(_f, -.25), V3().copy(_f).negate().addScaledVector(UP, -.15), V3().copy(_l).multiplyScalar(k * .75).addScaledVector(UP, -.8).addScaledVector(_f, .25).normalize(), .35);
    }
  }
  // الوش: بيتجمع مع التعب والمرض في health.js
  function faceOf(c, u) {
    const m = u && of(u), o = {}; if (!m) return o; const v = m.v || 0, z = m.z;
    if (c.mode === 'dlsorry') return { sad: 1.1, lid: .2 };
    if (z) { const k = clamp(z.sv / 45, .3, 1); o.sad = 1 * k; o.mad = .85 * k; o.lid = .08; if (performance.now() - peaceT < 1) o.mad = 0; return o; }
    if (performance.now() - peaceT < 9000) o.smile = 1.5; else if (v > 24) o.smile = clamp((v - 24) / 60, 0, 1) * 1.15 + .25; else if (v < -8) o.sad = clamp((-8 - v) / 50, 0, 1) * .9 + .1;
    return o;
  }

  /* ================= كل شوية ================= */
  function tick(sec) {
    if (!loaded || !mine || !ctx.inGame()) return; const t = now(), gap = t - (mine.t || t), i = ctx.illOf(uid()), p = mate(), day = cairo(t).day;
    const T = moodTarget({ tidy: ctx.tidy(), tired: ctx.tiredOf(uid()), ill: !!i, hunger: ctx.hunger(), cut: ctx.cutOff(), mate: !!p }); why = T.w; const had = mine.z;
    if (gap < 0) mine.t = t; else mine = stepMood(mine, { ms: gap, target: T.t, on: gap < 150e3, now: t }); if (had && !mine.z) { save(true); if (gap < 150e3) speak(vf(ctx.myG(), 'خلاص هديت', 'خلاص هديت')); }
    if (!p && mine.z) { /* مفيش حد يصالح: بيبرد لوحده */ }
    // تعبان بجد والتاني قاعد في البيت وبيتحرّك ومعدّاش
    if (p) { const q = p.char.pos; if (!lastPos || Math.hypot(q.x - lastPos[0], q.z - lastPos[1]) > .5) { lastPos = [q.x, q.z]; act0 = t; } if (i && i.sv > 45 && ctx.place() === 'home' && ctx.mateActive()) { lone += sec; if (lone > 14 * 60) { lone = 0; hurt('alone'); } } } else lone = 0;
    if (!i) lone = 0;
    const g = ctx.myG(), n = p ? p.data.name : 'حبيبك', z = mine.z, zp = p && zOf(p.uid);
    notes.set('zme', z ? { ic: '😔', t: vf(g, `زعلان من ${n}`, `زعلانة من ${n}`), prog: 1 - z.sv / 46, more: `${fem(CAUSE[z.k](n, p ? p.data.g : 'm'), g)}. لو عدّت من جواك، عدّيها.`, btns: [['خلاص، عدّيتها', () => act({ id: 'm:let' })]], pri: 45 } : null);
    notes.set('zhim', zp && zp.by === uid() ? { ic: '😔', t: `${n} ${vf(p.data.g, 'زعلان', 'زعلانة')} منك`, prog: 1 - zp.sv / 46, more: `${WHY2[zp.k]}. ${zp.s ? `الاعتذار وصل، ${zp.w && (zp.c || {}).ask ? `و${vf(p.data.g, 'قالّك', 'قالتلك')} نفس${pron(p.data.g)} في إيه` : 'فاضل حاجة حلوة منك'}` : `دوس علي${pron(p.data.g)} واعتذر بهدوء`}.`, pri: 55 } : null);
    notes.set('low', !z && mine.v < -14 && why.length ? { ic: '😕', t: 'مزاجك مش رايق', more: `هيتحسّن مع ${why.slice(0, 2).map(k => FIXL[k]).filter(Boolean).join(' و')}.`, pri: 8 } : null);
    // كلمة على مزاجه، كل ربع ساعة بالكتير، ومن حاجة حصلت بجد
    if (sayT === 0) sayT = t + 4 * 60e3; if (t > sayT && FREE.has(me().mode) && ctx.place() === 'home' && !st().hold) {
      const L = mine.last && t - mine.last.t < 40 * 60e3 && mine.v > 22 && HAPPY[mine.last.k] && mine.last.t !== said.h; let x = null;
      if (z && p && Math.hypot(p.char.pos.x - me().pos.x, p.char.pos.z - me().pos.z) < 2.5) x = pick([vf(g, 'أنا مش زعلان. خالص.', 'أنا مش زعلانة. خالص.'), 'هممم']); else if (L) { said.h = mine.last.t; x = pick(HAPPY[mine.last.k]); if (g === 'f' && F2[x]) x = F2[x]; } else if (!z && mine.v < -14 && why[0] && said.l !== why[0]) { said.l = why[0]; x = typeof LOW[why[0]] === 'function' ? LOW[why[0]](g) : LOW[why[0]]; if (g === 'f') x = x.replace('مش قادر،', 'مش قادرة،').replace('أنا جعان', 'أنا جعانة'); }
      sayT = t + (x ? 15 : 3) * 60e3; if (x) speak(x);
    }
    drawBar();
  }
  const heard = {};
  function others() { for (const [u, o] of ctx.others()) { const s = R[u] && R[u].say; if (s && heard[u] !== s.t) { if (heard[u] !== undefined || now() - s.t < 6000) { if (now() - s.t < 15000 && o.char && o.char.root.visible) ctx.bubble(o.char, s.x); } heard[u] = s.t; } } }
  const bar = document.createElement('div'); bar.className = 'holdbar hide'; bar.id = 'mdbar'; document.body.appendChild(bar); let sig = '';
  bar.addEventListener('click', e => { const b = e.target.closest('button[data-h]'); if (b) { sfx('click'); act({ id: b.dataset.h, label: '' }); } });
  function drawBar() { const p = mate(), on = st().hold === 'rose' && ctx.place() === 'home' && ctx.inGame() && FREE.has(me().mode), s = on + '|' + (p ? p.data.name : ''); if (s === sig) return; sig = s; bar.classList.toggle('hide', !on); if (on) bar.innerHTML = `<b>🌹 وردة</b><div>${p ? `<button data-h="m:give">اد${vf(p.data.g, 'يله', 'يها')} الوردة</button>` : ''}<button data-h="m:drop">سيبها</button></div>`; }
  function update(dt) {
    if ((tk += dt) > 3) { const s = tk; tk = 0; tick(s); others(); } if ((dirty -= dt) <= 0) { dirty = 45; save(); }
    for (const c of ctx.allChars()) { if (!c.root.visible) { const r = roses.get(c); if (r) r.visible = false; continue; } const u = ctx.uidOf(c); pose(c, u && zOf(u), dt); }
  }
  return {
    zOf, wish: u => { const z = zOf(u); return z && z.w || null; },
    act, menu, mateActions, onEvent, block, update, cold: () => { if (!cold()) return false; block({ id: 'mate' }, { id: 'hug' }); return true; }, face: faceOf, chore, good, ownProp: t => t === 'rose',
    _t: { get: () => mine, set: o => { mine = { ...mine, ...o }; for (const k in o) if (o[k] === null) delete mine[k]; save(true); }, setP: (u, o) => { R[u] = { ...newMood(now()), ...o }; }, hurt, tick, watch, cold, why: () => why, load: () => load },
  };
}
