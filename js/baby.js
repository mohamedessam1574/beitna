// النونة: الطلب ← الحمل ← الولادة ← الاسم ← الرعاية والكبر
import * as THREE from 'three';
import { sfx, musicBoxNote } from './audio.js?v=265';
import { initLull } from './lull.js?v=265';
import { initKidBath } from './kidbath.js?v=265';
import { initKidSkill } from './kidskill.js?v=265';
import { initKidChore } from './kidchore.js?v=265';
import { initKidBike } from './kidbike.js?v=265';
import { makeBed, BED, STORIES } from './bedtime.js?v=265';
import { addBody } from './bodies.js?v=265';
import { loadGLB, onGLB } from './avatar.js?v=265';
import { KidBody } from './kidmove.js?v=265';
import { genesOf, monthsOf, heightOf, heightCm, teethOf } from './kidmesh.js?v=265';
import { initKidHeart } from './kidheart.js?v=265';
import { initKidPlay } from './kidplay.js?v=265';
import { initKidOut } from './kidout.js?v=265';
import { initKidLife } from './kidlife.js?v=265';
import { initKidGuest } from './kidguest.js?v=265';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NAMES = { f: ['ليلى', 'مريم', 'فريدة', 'حور', 'جنى', 'ملك', 'سلمى', 'كارما'], m: ['ياسين', 'آدم', 'يوسف', 'عمر', 'مالك', 'زين', 'سليم', 'حمزة'] };
// النونة بتكبر بالأيام الحقيقية: رضيع ← بيحبي ← بيمشي ← طفل ← بيروح المدرسة ← كبير
const STAGES = ['infant', 'crawl', 'walk', 'child', 'kid', 'big'];
const STAGE_DAY = { infant: 0, crawl: 2, walk: 4, child: 7, kid: 14, big: 30 };
const STAGE_TXT = {
  f: { infant: 'رضيعة', crawl: 'بتحبي', walk: 'بتمشي', child: 'طفلة', kid: 'بتروح المدرسة', big: 'كبرت' },
  m: { infant: 'رضيع', crawl: 'بيحبي', walk: 'بيمشي', child: 'طفل', kid: 'بيروح المدرسة', big: 'كبر' },
};
const atLeast = (st, min) => STAGES.indexOf(st) >= STAGES.indexOf(min);
// الحاجات اللي النونة بتتعلمها منكم: كل مهارة ليها سن، وبتحتاج كذا مرة تعليم منكم انتوا الاتنين
const SKILLS = [
  { k: 'smile', st: 'infant', ic: '😊', f: 'تضحك لما تشوفكم', m: 'يضحك لما يشوفكم', n: 2 },
  { k: 'grab', st: 'infant', ic: '✋', f: 'تمسك صباعكم', m: 'يمسك صباعكم', n: 2 },
  { k: 'clap', st: 'crawl', ic: '👏', f: 'تسقّف', m: 'يسقّف', n: 3 },
  { k: 'bye', st: 'crawl', ic: '👋', f: 'تعمل باي باي', m: 'يعمل باي باي', n: 3 },
  { k: 'names', st: 'walk', ic: '🗣️', f: 'تنادي بابا وماما بأساميهم', m: 'ينادي بابا وماما بأساميهم', n: 3 },
  { k: 'dance', st: 'walk', ic: '💃', f: 'ترقص', m: 'يرقص', n: 3 },
  { k: 'ball', st: 'walk', ic: '⚽', f: 'تلعب كورة', m: 'يلعب كورة', n: 3 },
  { k: 'love', st: 'child', ic: '❤️', f: 'تقول «بحبكم»', m: 'يقول «بحبكم»', n: 3 },
  { k: 'count', st: 'child', ic: '🔢', f: 'تعد لحد 10', m: 'يعد لحد 10', n: 4 },
  { k: 'colors', st: 'child', ic: '🎨', f: 'تعرف الألوان', m: 'يعرف الألوان', n: 4 },
  { k: 'draw', st: 'child', ic: '🖍️', f: 'ترسم', m: 'يرسم', n: 4 },
  { k: 'read', st: 'kid', ic: '📖', f: 'تقرا', m: 'يقرا', n: 5 },
  { k: 'bike', st: 'kid', ic: '🚲', f: 'تسوق عجلة', m: 'يسوق عجلة', n: 5 },
  { k: 'help', st: 'kid', ic: '🧹', f: 'تساعد في البيت', m: 'يساعد في البيت', n: 5 },
  { k: 'swim', st: 'kid', ic: '🏊', f: 'تعوم', m: 'يعوم', n: 5 },
  { k: 'english', st: 'big', ic: '🔤', f: 'تتكلم إنجليزي', m: 'يتكلم إنجليزي', n: 6 },
  { k: 'cook', st: 'big', ic: '🍳', f: 'تطبخ معاكم', m: 'يطبخ معاكم', n: 6 },
  { k: 'guitar', st: 'big', ic: '🎸', f: 'تعزف جيتار', m: 'يعزف جيتار', n: 6 },
];
let TEACH_GAP = 120000; // دقيقتين بين كل درس والتاني لنفس المهارة

export function initBaby(ctx) {
  const { net, world, scene, grid } = ctx;
  let bed = null;
  const DAY = ctx.params.has('babytest') ? 60000 : 86400000;
  const PREG = DAY / 3; // الحمل بقى 8 ساعات بس (كان 3 أيام، وبعدين 24 ساعة)
  // ميعاد الولادة: الحمل الجديد بعد 8 ساعات من بدايته، والحمل القديم (3 أيام أو 24 ساعة) بيتعدل مرة واحدة يخلص بعد 8 ساعات من دلوقتي
  const dueOf = () => b.due || b.start + 3 * DAY; // حمل قديم من غير ميعاد: لحد ما يتعدل
  let dueFix = false;
  let mobUntil = 0, mobAng = 0, mobSpd = .16, noteI = 0, noteT = 0, mobT = 0;   // المعلّقة
  let b = { stage: 'none' }, album = {}, ent = null, namingOpen = null, lastCry = 0, hostT = 0, wishBusy = false;
  const now = () => net.now();
  const isF = () => b.g === 'f';
  const ageDays = () => (now() - (b.born || now())) / DAY;
  const stageOf = () => { const d = ageDays(); let st = 'infant'; for (const x of STAGES) if (d >= STAGE_DAY[x]) st = x; return st; };
  const stageTxt = st => STAGE_TXT[b.g === 'm' ? 'm' : 'f'][st];
  const big = st => atLeast(st, 'child'); // من سن الطفل وطالع: مبيعيطش ومبيتشالش
  const learned = k => !!(b.learn && b.learn[k] && b.learn[k].done);
  const skTxt = sk => b.g === 'm' ? sk.m : sk.f;
  const dayKey = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
  const them = () => (b.g === 'f' ? 'ها' : 'ه');
  const nm = () => b.name || 'النونة';

  net.on('baby', v => {
    const prev = b; b = v || { stage: 'none' };
    if (prev.stage === 'pregnant' && b.stage === 'baby' && prev !== null) celebrate();
    if (b.stage === 'baby') { ensureEnt(); if (!b.name) openNaming(); else closeNaming(); }
    else if (ent) removeEnt();
    syncCrib(); bellies(); refresh();
  });
  net.on('album', v => { album = v || {}; refresh(); });
  setInterval(tick, 5000); setTimeout(tick, 1500);
  // للتجربة بس (وضع التجربة من غير نت): ?babyseed=عدد الأيام بيعمل نونة جاهزة بالسن ده
  if (ctx.params.has('babytest')) TEACH_GAP = 5000;
  // ?babypreg = حمل قديم (من غير ميعاد ولادة) بدأ من 17 ساعة، عشان نجرب التعديل لـ8 ساعات
  if (net.offline && ctx.params.has('babypreg')) setTimeout(() => net.set('baby', { stage: 'pregnant', start: now() - DAY * 17 / 24 }), 800);
  if (net.offline && ctx.params.has('babyseed')) setTimeout(() => {
    const d = +ctx.params.get('babyseed') || 0, g = ctx.params.get('babyg') === 'm' ? 'm' : 'f';
    net.set('baby', { stage: 'baby', born: now() - d * DAY, g, name: 'تجربة', look: { skin: '#e8c4a0', hair: '#2a1f18', shirt: g === 'f' ? '#ffb3cc' : '#9fd3f2', pants: '#ffffff' }, needs: { h: 80, s: 80, c: 80, f: 80, t: now() }, plays: 0 });
  }, 800);

  /* ---------------- الوقت ---------------- */
  async function tick() {
    if (b.stage === 'pregnant' && !b.p8 && !dueFix && b.start) {
      dueFix = true;
      const r = await net.tx('baby', cur => cur && cur.stage === 'pregnant' && !cur.p8 ? { ...cur, p8: true, due: Math.min(cur.due || cur.start + 3 * DAY, now() + PREG) } : undefined);
      if (r.committed && r.value) b = r.value;
      return; // نستنى الدورة الجاية عشان منولّدش على ميعاد قديم
    }
    if (b.stage === 'pregnant' && now() >= dueOf()) {
      const mine = ctx.me(), p = ctx.partner();
      const looks = [mine?.look, p?.char?.look].filter(Boolean);
      const mix = (k) => { if (looks.length < 2) return looks[0]?.[k]; return '#' + new THREE.Color(looks[0][k]).lerp(new THREE.Color(looks[1][k]), .5).getHexString(); };
      const g = Math.random() < .5 ? 'm' : 'f';
      await net.tx('baby', cur => cur && cur.stage === 'pregnant' ? {
        ...cur, stage: 'baby', born: now(), g, look: { skin: mix('skin'), hair: looks[(Math.random() * looks.length) | 0]?.hair || '#2a1f18', shirt: g === 'f' ? '#ffb3cc' : '#9fd3f2', pants: '#ffffff' },
        needs: { h: 90, s: 90, c: 90, f: 90, t: now() }, holder: null, plays: 0, gen: parentsGen(),
      } : undefined);
    }
    if (b.stage === 'baby') {
      const st = stageOf();
      // ملامحه من الأب والأم: بتتسجل مرة واحدة عشان الموبايلين يشوفوا نفس الوش
      if (!b.gen) { const g = parentsGen(); if (g) net.tx('baby/gen', cur => cur ? undefined : g); }
      if (atLeast(st, 'walk')) first('steps', `${nm()} ${b.g === 'f' ? 'مشيت' : 'مشي'} أول خطوة 👣`);
      // ذكرى لكل مرحلة جديدة
      if (atLeast(st, 'child')) first('st_child', `${nm()} ${b.g === 'f' ? 'بقت طفلة كبيرة' : 'بقى طفل كبير'} 🧒`);
      if (atLeast(st, 'kid')) first('st_kid', `أول يوم مدرسة لـ${nm()} 🎒`);
      if (atLeast(st, 'big')) first('st_big', `${nm()} ${b.g === 'f' ? 'كبرت وبقت صبية' : 'كبر وبقى شاب صغير'} 🌟`);
      // التعب بيحصل بس وإنتو أونلاين، وواحد بس بيحسبه
      const ids = [net.uid, ...ctx.onlineUids()].sort();
      if (ids[0] === net.uid && (hostT -= 5) <= 0) {
        hostT = 20;
        net.tx('baby/needs', cur => {
          if (!cur) return undefined;
          const el = Math.min(25000, now() - (cur.t || now())) / 60000;
          const k = { child: .6, kid: .5, big: .4 }[st] || 1;
          const c = v => Math.max(0, Math.min(100, v));
          return { h: c(cur.h - 2.4 * el * k), s: c(cur.s - 1.7 * el * k), c: c(cur.c - 1.4 * el * k), f: c(cur.f - 2 * el * k), t: now() };
        });
      }
      const n = b.needs || {};
      if (Math.min(n.h ?? 100, n.s ?? 100, n.c ?? 100, n.f ?? 100) < 22 && now() - lastCry > 12000 && !big(st)) lastCry = now();
    }
    bellies(); refresh(true);
  }

  function parentsGen() {
    const a = { g: ctx.myG(), md: ctx.me()?.look?.model }, p = ctx.partner(), q = p && { g: p.data?.g || p.char?.g, md: p.data?.look?.model || p.char?.look?.model }; if (!a.md || !q || !q.md || a.g === q.g) return null;
    const [d, m] = a.g === 'm' ? [a, q] : [q, a]; return { d: d.md, m: m.md, s: 1 + (Math.random() * 9999 | 0) };
  }
  function bellies() {
    const p = b.stage === 'pregnant' ? .25 + Math.min(1, (now() - b.start) / Math.max(1, dueOf() - b.start)) * .75 : 0;
    ctx.allChars().forEach(c => c.g === 'f' && c.setBelly(p));
  }

  async function first(key, text) {
    if (album[key]) return;
    const r = await net.tx('album/' + key, cur => cur ? undefined : { text, t: now() });
    if (r.committed) { sfx('giggle'); ctx.toast('📸 ذكرى جديدة: ' + text, 4000); ctx.reward({ xp: 40, love: 5 }); if (ent) ctx.bubble(ent.char, key === 'word' ? text.match(/"(.+)"/)?.[1] : '😆'); }
  }

  /* ---------------- الاحتفال والاسم ---------------- */
  function celebrate() {
    sfx('party');
    ctx.modal(`<div style="text-align:center"><div style="font-size:64px">🎉👶🎉</div><h3 style="margin:4px 0">النونة جت!</h3><p style="color:var(--muted)">مبروك عليكم ❤️ ${b.g === 'f' ? 'بنوتة' : 'ولد'} زي القمر. يلا اختاروا الاسم!</p></div>`);
    for (let i = 0; i < 4; i++) setTimeout(() => { const m = ctx.me(); m && ctx.flyEmoji(m, ['🎈', '🎉', '💖', '🍼'][i]); }, i * 300);
  }
  function overlay(html) {
    if (!namingOpen) { namingOpen = document.createElement('div'); namingOpen.className = 'vs'; document.body.appendChild(namingOpen); }
    namingOpen.innerHTML = `<div class="vs-card">${html}</div>`;
    return namingOpen;
  }
  function closeNaming() { namingOpen && namingOpen.remove(); namingOpen = null; namingKey = null; }
  let namingKey = null;
  function openNaming() {
    const prop = b.prop;
    const key = JSON.stringify(prop || null) + (ctx.partner() ? 1 : 0);
    if (namingOpen && key === namingKey) return;
    namingKey = key;
    const solo = net.offline || !ctx.partner();
    if (prop && prop.by !== net.uid) {
      const el = overlay(`<h3>👶</h3><p class="vs-sub"><b>${esc(prop.who)}</b> عاوز يسمّي ${b.g === 'f' ? 'البنوتة' : 'الولد'}:</p><div class="codebig" style="letter-spacing:0">${esc(prop.name)}</div>
        <button class="btn primary" data-ok>موافق 💕</button><button class="btn" data-other>اقترح اسم تاني</button>`);
      el.querySelector('[data-ok]').onclick = () => setName(prop.name);
      el.querySelector('[data-other]').onclick = () => nameForm();
      return;
    }
    if (prop && prop.by === net.uid && !solo) {
      const el = overlay(`<h3>⏳</h3><p class="vs-sub">اقترحت <b>${esc(prop.name)}</b>، مستني حبيبك يوافق…</p><div class="spin dark"></div><button class="btn" data-other>غيّر الاسم</button>`);
      el.querySelector('[data-other]').onclick = () => nameForm();
      return;
    }
    nameForm();
  }
  function nameForm() {
    const solo = net.offline || !ctx.partner();
    const el = overlay(`<h3>${b.g === 'f' ? '👧' : '👦'} نسمّي${them()} إيه؟</h3><p class="vs-sub">${solo ? 'اختار اسم' : 'اقترح اسم وحبيبك يوافق'}</p>
      <div class="names">${NAMES[b.g || 'f'].map(n => `<button data-n="${n}">${n}</button>`).join('')}</div>
      <input id="babyName" maxlength="14" placeholder="أو اكتب اسم من عندك">
      <button class="btn primary" data-go>${solo ? 'سمّي' : 'ابعت الاقتراح'} 💕</button>`);
    el.querySelectorAll('[data-n]').forEach(x => x.onclick = () => { el.querySelector('#babyName').value = x.dataset.n; sfx('click'); });
    el.querySelector('[data-go]').onclick = () => {
      const n = el.querySelector('#babyName').value.trim(); if (!n) return;
      if (solo) setName(n); else { net.update('baby', { prop: { by: net.uid, who: ctx.myName(), name: n } }); sfx('pop'); }
    };
  }
  async function setName(n) {
    await net.update('baby', { name: n, prop: null });
    closeNaming(); sfx('win');
    first('born', `${n} نوّر${b.g === 'f' ? 'ت' : ''} الدنيا 🎉`);
    ctx.toast(`أهلاً يا ${n} 👶❤️`, 4000);
  }

  /* ---------------- النونة في البيت ---------------- */
  let shown = true;   // البيبي مبيظهرش في المشاوير
  const genKey = () => b.gen ? b.gen.d + b.gen.m + b.gen.s : 'x';
  function genes() { const G = b.gen || { d: ctx.myG() === 'm' ? ctx.me()?.look?.model : 'rb_m_1', m: ctx.myG() === 'f' ? ctx.me()?.look?.model : 'rb_f_1', s: 7 }; return genesOf(G.d, G.m, G.s); }
  function ensureEnt() {
    if (ent && ent.g === b.g && ent.gk === genKey()) return;
    const old = ent && { ...life.L, post: ent.char.post }; removeEnt();
    const g = b.g === 'm' ? 'm' : 'f', char = new KidBody({ g, genes: genes(), days: ageDays() });
    char.baby = true; char.root.userData.pick = 'baby'; char.stage = stageOf();
    char.root.visible = shown; scene.add(char.root);
    const reg = o => { o.userData.item = 'baby'; if (/^kid_(skin|suit|top|bot|skirt)$/.test(o.name)) if (!world.pickables.includes(o)) world.pickables.push(o); };
    char.onMesh = reg; char.onModel = m => { m.traverse(o => o.isMesh && reg(o)); if (onGLB.show) try { onGLB.show(m); } catch { m.visible = true; } };
    char.onFail = () => setTimeout(() => { if (ent && ent.char === char) { removeEnt(); if (b.stage === 'baby') ensureEnt(); } }, 6000);   // النت قطع والملف بينزل: نجرب تاني
    world.items.baby = { id: 'baby', name: '👶', actions: [], spots: [], x: 0, z: 0, ry: 0 };
    ent = { char, g: b.g, gk: genKey(), tag: ctx.makeTag(''), ageT: 0, trickT: 10 }; char.tag = ent.tag;
    if (old && old.x) { life.put(old.x, old.z, old.yaw); char.post = old.post; } else { const r = world.items.crib, f = grid.nearestFree(r.x - .2, r.z + 2.1, 2) || [r.x, r.z + 1.2]; life.put(f[0], f[1], 0); }
    // النونة كمان محدش يدخل فيها (وهي متشالة أو في سريرها برّه الحساب)
    const e = ent; char.apart = () => (e !== ent || !char.root.visible || char.held || char.inCrib || kg.ctl ? null : { x: life.L.x, z: life.L.z, r: Math.min(.2, .11 + char.h * .05) }); addBody(char);
  }
  const life = initKidLife(ctx, { callDoor: () => heart.callDoor(), name: nm, fem: () => b.g !== 'm', char: () => ent && ent.char, months: () => monthsOf(ageDays()), stage: stageOf, inBed: () => stageOf() === 'infant' || !!b.bed, asleep: () => b.napUntil > now(), practice: () => b.steps || 0,
    crying: () => lowNeed() < 22 && !big(stageOf()), feel: () => b.napUntil > now() ? 'sleep' : lowNeed() < 22 ? (big(stageOf()) || (ent && ent.char.held) ? 'sad' : 'cry') : heart.mood() || (lowNeed() < 35 ? 'sad' : 'ok'),
    fell: cry => { if (cry) sfx('cry', { at: { x: life.L.x, z: life.L.z }, vol: .7 }); }, practised: () => { net.tx('baby/steps', cur => (cur || 0) + 1); ctx.reward({ xp: 12, love: 2 }, `${nm()} ${b.g === 'f' ? 'اتمرّنت' : 'اتمرّن'} على المشي 👣`); first('hand', `أول مشية وإنتوا ماسكين إيد${them()} 🤝`); } });
  const heart = initKidHeart(ctx, { char: () => ent && ent.char, months: () => monthsOf(ageDays()), g: () => b.g, name: nm, needs: () => b.needs || {}, words: () => b.words || {}, held: () => !!b.holder, inBed: () => stageOf() === 'infant' || !!b.bed || out.on, asleep: () => b.napUntil > now(),
    crying: () => lowNeed() < 22 && !big(stageOf()), shown: () => shown || (out.on && ctx.place() !== 'home'), life: () => life, pet: k => world.items[k], first: (k, x) => { if (k === 'baba' || k === 'mama') first('word', `أول كلمة: "${x.replace('!', '')}" 🥹`); } });
  const play = initKidPlay(ctx, { chairActs: () => { const m = monthsOf(ageDays()); return b.seat ? [{ id: 'unseat', label: 'نزّل' + them() + ' من الكرسي 🤲' }, { id: 'feed', label: 'أكّل' + them() + ' 🥣' }] : [{ id: 'feed', label: 'أكّل' + them() + ' هنا 🥣' }]; } });
  const out = initKidOut(ctx, { hold: (c, h, mm) => { const y = h.yaw; c.mode = 'lie'; c.root.position.set(h.pos.x + Math.sin(y) * .3, h.pos.y + 1.05, h.pos.z + Math.cos(y) * .3); if (mm < 6.5) c.cradled = placeCradle(c, h); else c.hip = placeHip(c, h); }, full: () => net.set('baby/needs', { h: 96, s: 92, c: 96, f: 96, t: now() }), ok: () => b.stage === 'baby' && !!ent, stay: () => !!b.stay, nap: () => b.napUntil > now(), life: () => life, feel: () => lowNeed() < 22 && !big(stageOf()) ? 'cry' : heart.mood() || 'ok' });
  // الضيوف بيشيلوها (kidguest.js، نسخة 208)
  const kgB = { b: () => b, char: () => ent && ent.char, months: () => monthsOf(ageDays()), stage: stageOf, big: () => big(stageOf()), name: nm, shown: () => shown && !out.on, floor: (x, z) => life.floor(x, z), life: () => life, low: () => { const n = b.needs || {}; let k = 'h', v = 1e9; for (const x of 'hscf') { const y = n[x] ?? 100; if (y < v) { v = y; k = x; } } return { k, v }; },
    bump: o => bump(o), first: (k, x) => first(k, x), goTo: f => goToBaby(f), cribPos: () => { const h = ent ? ent.char.h : .6, [x, z] = cribAt(h * .10, 0); return [x, .47 + h * .08, z]; }, cribYaw: () => -Math.PI / 2 + (world.items.crib.ry || 0) }; const kg = initKidGuest(ctx, kgB);
  // 🧕 دادة سعاد بتشيلها بنفس حركات الضيوف (نسخة 211): سجلها لوحدها في baby/mgh، والعقل بتاعها في maid.js
  const mdV = () => (ctx.maid && ctx.maid()) || null, mdI = () => { const m = mdV(); return m && m.present() ? { id: 'dada', st: 'in', tIn: 0, g: [{ k: 'maid', n: 'دادة سعاد', g: 'f', X: 'سعاد', M: ctx.myG() === 'm' ? ctx.myName() : ctx.partner()?.data?.name, F: ctx.myG() === 'f' ? ctx.myName() : ctx.partner()?.data?.name }] } : null; };
  const mdG = { info: mdI, ready: () => !!mdI(), char: i => i === 0 && mdV() ? mdV().char() : null, chars: () => [], walkers: () => [], post: (i, x) => mdV().say(x), postMe: x => mdV().meSay(x), seat: () => mdV().seat(), eating: () => mdV().busyHands(), order: (i, o) => mdV().go(o), arrived: () => false, idleFor: () => 0, standing: () => true, seatFree: () => false, freeSeat: () => null, amHost: () => false };
  const mdB = () => ({ ...b, holder: b.holder === 'maid' ? 'guest0' : typeof b.holder === 'string' && b.holder.startsWith('guest') ? 'other' : b.holder, gh: b.mgh || null });
  const mdNet = new Proxy(net, { get: (t, p) => p === 'update' ? (path, o) => { const q = { ...o }; if (path === 'baby') { if (q.holder === 'guest0') q.holder = 'maid'; if ('gh' in q) { q.mgh = q.gh; delete q.gh; } } return t.update(path, q); } : p === 'set' ? (path, v) => path.startsWith('visit/') ? null : t.set(path, v) : p === 'tx' ? (path, f) => path.startsWith('visit/') ? Promise.resolve({ committed: false }) : t.tx(path, f) : typeof t[p] === 'function' ? t[p].bind(t) : t[p] });
  const mg = initKidGuest({ ...ctx, net: mdNet, guests: () => mdG }, { ...kgB, b: mdB, noBrain: 1, feed: () => mdV() && mdV().feeding(), rock: () => mdV() && mdV().rocking(), wants: () => mdV() && mdV().wantsKid() });
  const kd = () => kg.doing() || mg.doing();
  // 🌙 الهدهدة والاستغماية بالإيد (lull.js، نسخة 222)
  // الحمّام في البانيو بالإيد (kidbath.js، نسخة 225)
  const kbath = initKidBath(ctx, { b: () => b || {}, g: () => b.g, name: () => nm(), char: () => ent && ent.char, done: () => { bump({ c: 60, f: 14 }); ctx.reward({ xp: 20, love: 1 }, `${nm()} ${b.g === 'f' ? 'بقت نضيفة وريحتها' : 'بقى نضيف وريحته'} حلوة 🛁`); careWord(); } });
  const kbike = initKidBike({ ...ctx, say: t => heart.speak(t, 'n') }, { b: () => b || {}, g: () => b.g, name: () => nm(), stage: stageOf, char: () => ent && ent.char, get life() { return life; }, skill: () => { const L = (b.learn || {}).bike || {}; return L.done ? 5 : L.n || 0; }, free: () => !!ent && !(b.napUntil > now()) && !b.sk && !b.tub && !kg.isGuest() && !mg.isGuest(), done: (k, t) => kskDone(k, t) });
  const g2 = (m, f) => (b && b.g === 'f' ? f : m);
  const kchore = initKidChore(ctx, life);
  const kskill = initKidSkill(ctx, { b: () => b || {}, g: () => b.g, name: () => nm(), char: () => ent && ent.char, get life() { return life; }, done: (k, t) => kskDone(k, t) });
  function kskDone(k, teach) {
    const sk = SKILLS.find(s => s.k === k), L = (b.learn || {})[k] || {};
    if (k === 'draw') first('art1', `أول رسمة ${nm()} على التلاجة 🖍️`); if (teach && sk && atLeast(stageOf(), sk.st) && !L.done && !(L.t && now() - L.t < TEACH_GAP)) return taught(k);
    bump({ f: 22 }); ctx.reward({ xp: 14, love: 1 }, k === 'draw' ? `الرسمة اتعلقت على التلاجة 🖍️` : `${nm()} ${g2('مبسوط', 'مبسوطة')} ${k === 'bike' ? 'بالعجلة 🚲' : 'بالكورة ⚽'}`);
  }
  const lull = initLull(ctx, { g: () => b.g, name: () => nm(), char: () => ent && ent.char, low: () => (b.needs || {}).h ?? 100, stay: c => { const k = ent && ent.char; if (k && !k.inCrib && !b.holder) life.publish(c ? [{ a: 'idle', d: 60, f: 'smile', yw: +Math.atan2(c.pos.x - k.root.position.x, c.pos.z - k.root.position.z).toFixed(2) }] : [{ a: 'idle', d: 1.5, f: 'smile' }]); }, low1: () => !!(ent && !ent.char.inCrib && !b.holder && !b.seat), mine: () => b.holder === net.uid,
    tale: () => (b.tales || 0) % STORIES.length, told: () => { net.tx('baby/tales', c => (c || 0) + 1); bump({ s: 74, f: 10 }); net.update('baby', { napUntil: now() + 90000 }); ctx.reward({ xp: 25, love: 2 }, `${nm()} نام${b.g === 'f' ? 'ت' : ''} على الحدوتة 😴`); },
    slept: () => { bump({ s: 74 }); net.update('baby', { napUntil: now() + 90000 }); ctx.reward({ xp: 25, love: 1 }, `${nm()} نام${b.g === 'f' ? 'ت' : ''} في حضنك 😴`); careWord(); },
    played: async stars => { bump({ f: 20 + stars * 18 }); const p = await net.tx('baby/plays', cur => (cur || 0) + 1); if ((p.value || 0) >= 3) first('laugh', `${nm()} ضحك${b.g === 'f' ? 'ت' : ''} أول ضحكة 😆`); ctx.reward({ xp: 10 + stars * 5, love: 2 }); careWord(); heart.laugh(); },
    quit: o => { if (o.m === 'rock' && !o.done && o.k > .1) bump({ s: Math.round(o.k * 45) }); else if (o.m === 'peek' && !o.done && o.n) bump({ f: o.n * 6 }); } });
  const chairAge = () => { const m = monthsOf(ageDays()); return m >= 6 && m < 42; };
  const lowNeed = () => { const n = b.needs || {}; return Math.min(n.h ?? 100, n.s ?? 100, n.c ?? 100, n.f ?? 100); };
  // مكان البيبي جوه السرير (بيحترم لو السرير اتحرك أو اتلف)
  const cribAt = (lx, lz) => { const c = world.items.crib, r = c.ry || 0; return [c.x + lx * Math.cos(r) + lz * Math.sin(r), c.z - lx * Math.sin(r) + lz * Math.cos(r)]; };
  function removeEnt() {
    if (!ent) return;
    scene.remove(ent.char.root); ent.char.dispose(); ent.tag.el.remove();
    world.pickables = world.pickables.filter(o => o.userData.item !== 'baby');
    delete world.items.baby; ent = null;
    ctx.allChars().forEach(c => (c.carry = false)); syncBed();
  }
  const V = new THREE.Vector3();
  /* البيبي زي الحقيقة (طلب محمد): متشال في الإيدين ويتحرك معاها لو قعدت أو هزّت،
     بيتهز يمين وشمال وانت بتهدهده، والببرونة في الإيد ومايلة على بقه وانت بترضّعه */
  const _h1 = new THREE.Vector3(), _h2 = new THREE.Vector3(), _hm = new THREE.Vector3(), _bh = new THREE.Vector3(), _bh2 = new THREE.Vector3(), _sh = new THREE.Vector3(), _bq = new THREE.Quaternion(), _Z = new THREE.Vector3(0, 1, 0);
  const hbone = (ch, n) => ch && ch.model ? (ch._bb && ch._bbM === ch.model ? ch._bb : (ch._bbM = ch.model, ch._bb = {}), ch._bb[n] !== undefined ? ch._bb[n] : (ch._bb[n] = ch.model.getObjectByName(n) || null)) : null;
  let bottle = null, rockT = 0, holdRef = null, swayYaw = 0;
  const realDbg = { follow: 0, sway: 0, bottle: false };
  /* الشيلة زي الحقيقة (نسخة 141، طلب محمد): البيبي نايم في حضن اللي شايله قدام صدره، راسه في كوع الإيد الشمال،
     الإيد الشمال تحت ضهره والإيد اليمين تحت قعدته (الدراعين بيتحركوا بـIK)، ومش داخل في جسمه.
     مكانه مربوط بضهر اللي شايله، فلو قعد أو هزّ البيبي بينزل ويتحرك معاه */
  const _c = new THREE.Vector3(), _hT = new THREE.Vector3(), _pl = new THREE.Vector3();
  function placeCradle(c, holder) {
    const sp = hbone(holder, 'Bip01_Spine'); if (!sp || !holder.armIK) return false;
    if (holder._abM !== holder.model) { holder.armBones = null; holder._abM = holder.model; }   // لو الموديل اتغير، عضم الدراع يتحسب من جديد
    holder.root.updateMatrixWorld(true); sp.getWorldPosition(_c);
    const cy = Math.cos(holder.yaw), sy = Math.sin(holder.yaw), h = c.h; let W = (lx, ly, lz, out) => out.set(_c.x + lx * cy + lz * sy, _c.y + ly, _c.z - lx * sy + lz * cy);
    // الوسط ناحية الإيد اليمين والراس على كوع الشمال، وكل ما يكبر بيبعد حاجة بسيطة عن الصدر
    const lu = lull.sw(holder), sx = lu ? lu.x : 0, W0 = W, tl = sx * .13, bx = .10 - h * .26 + sx * .035, bz = .17 + h * .125, by = .15 - Math.abs(sx) * .012; W = (lx, ly, lz, out) => W0(lx, ly - (lx - bx) * tl, lz, out); W(bx, by, bz, c.root.position); c.yaw = c.targetYaw = holder.yaw - Math.PI / 2; c.root.rotation.set(.16 + tl, c.yaw, 0, 'YXZ'); c.heldSide = 1; c.pinned = true;
    const D = (lx, ly, lz) => new THREE.Vector3(lx * cy + lz * sy, ly, -lx * sy + lz * cy), busyR = holder.mode === 'feedb', back = h * .085;
    W(bx + h * .30, by - back + .02, bz + .01, _hT); holder.grab('L', _hT.clone(), D(-.85, 0, .45), D(0, 1, -.3), D(.6, -1, -.2), .3);
    if (!busyR) {   // الإيد اليمين تحتها، ولما يطبطب بتطلع على بطنها وتنزل بالراحة
      W(bx - h * .02, by - back - .03, bz + .01, _hT); const k = lu ? lu.pw : 0; if (k > 0) { const q = W(bx - h * .01, by + h * .135 + lu.pat, bz + h * .03, new THREE.Vector3()); _hT.lerp(q, k); _hT.addScaledVector(D(-.10, 0, .12), Math.sin(k * Math.PI)); }
      holder.grab('R', _hT.clone(), D(.85, 0, .45 - .1 * k), D(0, 1 - 2 * k, -.3 * (1 - k) - .5 * Math.sin(k * Math.PI)), D(-.6, -1, -.2), .3 - .15 * k);
    }
    return true;
  }
  // قاعد على دراع اللي شايله: على جنبه الشمال ووشه ليه، دراع تحته وإيد على ضهره
  function placeHip(c, holder) {
    const sp = hbone(holder, 'Bip01_Spine'); if (!sp || !holder.armIK) return false;
    if (holder._abM !== holder.model) { holder.armBones = null; holder._abM = holder.model; }
    holder.root.updateMatrixWorld(true); sp.getWorldPosition(_c);
    const cy = Math.cos(holder.yaw), sy = Math.sin(holder.yaw), h = c.h, W = (lx, ly, lz, out) => out.set(_c.x + lx * cy + lz * sy, _c.y + ly, _c.z - lx * sy + lz * cy), D = (lx, ly, lz) => new THREE.Vector3(lx * cy + lz * sy, ly, -lx * sy + lz * cy);
    const bx = .15 + h * .03, bz = .145 + h * .075, by = .10; W(bx, by, bz, c.root.position); c.yaw = c.targetYaw = holder.yaw - 2.35; c.root.rotation.set(0, c.yaw, 0, 'YXZ'); c.pinned = true;
    W(bx - .02, by - h * .105 - .01, bz + .06, _hT); holder.grab('L', _hT.clone(), D(-.75, .1, .65), D(0, 1, 0), D(.7, -1, -.3), .35);
    if (holder.mode !== 'feedb' && (holder.mode === 'idle' || holder.mode === 'walk' || holder.mode === 'rock' || holder.mode === 'sing')) { const f = D(.75, 0, .5).normalize(); W(bx - .01 + h * .02, by + h * .20, bz + h * .13 + .01, _hT); holder.grab('R', _hT.clone(), D(.86, .2, -.35), D(-.55, 0, -.85), D(-.8, -.9, .1), .3); }
    return true;
  }
  // الشيلة اتغيرت (من على الدراع لنايمة في الحضن أو العكس): بتتنقل بالراحة بدل ما تنط
  const HE = { k: 1, s: '', h: null, p: new THREE.Vector3(), q: new THREE.Quaternion(), p0: new THREE.Vector3(), q0: new THREE.Quaternion() }, _hq = new THREE.Quaternion(), _hi = new THREE.Quaternion(), _hv = new THREE.Vector3();
  function easeHold(c, h, dt) {
    const s = c.cradled ? 'c' : 'h', R = c.root; _hi.setFromAxisAngle(_Z, h.yaw); R.quaternion.setFromEuler(R.rotation); if (HE.h !== h) { HE.h = h; HE.k = 1; HE.s = s; } if (HE.s !== s) { HE.s = s; HE.k = 0; HE.p0.copy(HE.p); HE.q0.copy(HE.q); }
    if (HE.k < 1) { HE.k = Math.min(1, HE.k + dt / .9); const w = HE.k * HE.k * (3 - 2 * HE.k); _hv.copy(HE.p0).applyQuaternion(_hi).add(h.pos).add(_bh.set(0, Math.sin(w * Math.PI) * .03, 0)); R.position.lerp(_hv, 1 - w); _hq.copy(_hi).multiply(HE.q0); R.quaternion.slerp(_hq, 1 - w); R.rotation.setFromQuaternion(R.quaternion, 'YXZ'); c.yaw = c.targetYaw = R.rotation.y; }
    const iq = _hi.clone().invert(); HE.p.copy(R.position).sub(h.pos).applyQuaternion(iq); HE.q.copy(iq).multiply(R.quaternion);
  }
  // بتطلع السرير وتنزل منه بنفسها: قوس بسيط بدل ما تنط من الأرض للمخدة
  function climb(c, dt) { const q = ent.climb; if (!q) return; q.t += dt / 1.1; if (q.t >= 1) { ent.climb = null; return; } const w = S1(q.t), R = c.root; _hv.copy(R.position); R.position.lerpVectors(q.p, _hv, w); R.position.y = (q.p.y + (_hv.y - q.p.y) * S1(q.t * 1.5)) + Math.sin(q.t * Math.PI) * .07; if (q.t < .55) c.mode = q.dn ? c.mode : 'sit'; }
  const S1 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  function realBaby(c, holder, st, dt) {
    realDbg.follow = 0; realDbg.sway = 0;
    // 1) متشال: البيبي بيتبع الإيدين لو الإيدين اتحركوا عن وقفة الشيل العادية (قعدة، هدهدة...)
    if (holder && holder.rb && !c.cradled && !c.hip) {
      const L = hbone(holder, 'Bip01_L_Hand'), R = hbone(holder, 'Bip01_R_Hand');
      if (L && R) {
        _hm.copy(L.getWorldPosition(_h1)).add(R.getWorldPosition(_h2)).multiplyScalar(.5).sub(holder.pos);
        const cy = Math.cos(holder.yaw), sy = Math.sin(holder.yaw);
        const lx = _hm.x * cy - _hm.z * sy, lz = _hm.x * sy + _hm.z * cy, ly = _hm.y;
        const standing = (holder.mode === 'idle' || holder.mode === 'walk') && holder.carry && !holder.pose;
        if (standing) {
          if (!holdRef) holdRef = { x: lx, y: ly, z: lz };
          else { const k = 1 - Math.pow(.9, (dt || 1 / 60) * 60); holdRef.x += (lx - holdRef.x) * k; holdRef.y += (ly - holdRef.y) * k; holdRef.z += (lz - holdRef.z) * k; }
        } else if (holdRef) {
          let ox = lx - holdRef.x, oy = ly - holdRef.y, oz = lz - holdRef.z;
          const m = Math.hypot(ox, oy, oz); if (m > .7) { ox *= .7 / m; oy *= .7 / m; oz *= .7 / m; }
          // من إحداثيات الشخصية للدنيا
          c.root.position.x += ox * cy + oz * sy; c.root.position.z += -ox * sy + oz * cy; c.root.position.y += oy;
          realDbg.follow = +m.toFixed(2);
        }
      }
    }
    // 2) الهدهدة: لو حد بيهدهد قريب منه، البيبي بيتمرجح يمين وشمال بالراحة
    const all = ctx.allChars();
    const lu = holder && lull.sw(holder), rocker = !lu && all.find(ch => ch.mode === 'rock' && ch.root.visible && Math.hypot(ch.pos.x - c.pos.x, ch.pos.z - c.pos.z) < 1.6);
    if (rocker && (st === 'infant' || st === 'crawl' || holder)) {
      rockT += dt;
      const w = Math.sin(rockT * 2.4);
      swayYaw = w * .16;   // بتتحط بعد ما الشخصية تتحدّث (عشان الحركة متمسحهاش)
      c.root.position.x += Math.cos(c.yaw) * w * .035; c.root.position.z -= Math.sin(c.yaw) * w * .035;
      realDbg.sway = +w.toFixed(2);
    } else { rockT = 0; swayYaw = lu ? lu.x * .05 : 0; }
    // 3) الرضاعة: ببرونة في الإيد اليمين، مايلة على بق البيبي
    const feeder = !c.seated && all.find(ch => ch.mode === 'feedb' && ch.root.visible && Math.hypot(ch.pos.x - c.pos.x, ch.pos.z - c.pos.z) < 1.8);
    if (feeder && feeder.rb && !big(st)) {
      if (!bottle) {
        bottle = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .13, 12), new THREE.MeshStandardMaterial({ color: '#f4f8fb', transparent: true, opacity: .85, roughness: .2 })); bottle.add(body);
        const milk = new THREE.Mesh(new THREE.CylinderGeometry(.027, .027, .08, 12), new THREE.MeshStandardMaterial({ color: '#fffdf5', roughness: .5 })); milk.position.y = -.02; bottle.add(milk);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(.032, .032, .025, 12), new THREE.MeshStandardMaterial({ color: '#7fc4e8', roughness: .5 })); cap.position.y = .075; bottle.add(cap);
        const nip = new THREE.Mesh(new THREE.ConeGeometry(.014, .04, 10), new THREE.MeshStandardMaterial({ color: '#e8b87a', roughness: .6 })); nip.position.y = .105; bottle.add(nip);
        scene.add(bottle);
      }
      c.root.updateMatrixWorld(true);
      c.mouthPos(_bh);
      // الإيد بتروح لقدام بق البيبي من ناحية الكتف
      const sh = hbone(feeder, 'Bip01_R_UpperArm'); sh ? sh.getWorldPosition(_sh) : _sh.copy(feeder.pos).add(_Z);
      const dir = _h1.subVectors(_bh, _sh); const d = dir.length(); dir.normalize();
      const hand = _h2.copy(_sh).addScaledVector(dir, Math.min(.56, Math.max(.2, d - .12)));
      if (feeder.grab) { const cr = new THREE.Vector3().crossVectors(_Z, dir).normalize(); feeder.grab('R', hand.clone(), cr.clone().addScaledVector(dir, .3), new THREE.Vector3(0, .8, 0).addScaledVector(dir, .3), new THREE.Vector3(0, -1, 0).addScaledVector(cr, -.4), .75); if (feeder.palm('R', _bh2)) hand.copy(_bh2); }
      // الببرونة من الإيد للبق، والحلمة ناحية البق
      bottle.position.copy(hand).addScaledVector(dir, .02);
      _bq.setFromUnitVectors(_Z, dir.clone().add(new THREE.Vector3(0, -.35, 0)).normalize());
      bottle.quaternion.copy(_bq);
      bottle.visible = true; realDbg.bottle = true;
    } else if (bottle && bottle.visible) { bottle.visible = false; realDbg.bottle = false; }
  }
  // اللبس بيصغر: size = السن (بالشهور) يوم آخر لبس اتجاب. 0 مقاسه، 1 بقى قصير خالص
  const tight = () => { if (b.size == null) return 0; const h0 = heightOf(b.size), k = (heightOf(monthsOf(ageDays())) - h0) / h0 / .07; return Math.max(0, Math.min(1, k)); };
  // لبسه: بيتغيّر كل يوم، وبيجامة بالليل، ومريلة المدرسة الصبح
  function dressUp(c) {
    const st = stageOf(), f = b.g !== 'm', d = Math.floor((now() + 7200e3) / 864e5), h = new Date(now() + 7200e3).getUTCHours(), night = h >= 20 || h < 7, wd = new Date(now() + 7200e3).getUTCDay(), P = (...a) => a[d % a.length];
    const w = st === 'infant' ? (f ? P('onesie', 'onesieY') : P('onesieB', 'onesieY')) : st === 'crawl' ? (night ? (f ? 'onesie' : 'onesieB') : f ? 'romper' : 'romperB') : night || b.bed ? (f ? 'pjG' : 'pj') : atLeast(st, 'kid') && wd < 5 && h < 15 ? (f ? 'school' : 'schoolB') : f ? P('dress', 'jeans', 'dressY') : 'jeansB';
    c.setWear(w, st === 'infant' || st === 'crawl' || night ? 'bare' : c.months < 20 ? 'bare' : 'sock', tight());
  }
  // الاسم والكلام فوق راسها
  function tagAt(c, st, holder, nap) {
    const n = b.needs || {}, low = lowNeed(), nmT = b.name || '👶';
    if (ent.tag.nm.textContent !== nmT) ent.tag.nm.textContent = nmT;
    const emoT = low < 22 && !big(st) ? '😭' : (n.h ?? 100) < 35 ? '🍼' : (n.s ?? 100) < 35 ? '🥱' : (n.c ?? 100) < 35 ? '🧷' : nap ? '💤' : tight() > .85 ? '👗' : '';
    if (ent.tag.emo.textContent !== emoT) ent.tag.emo.textContent = emoT;
    c.k && c.k.lod(!ctx.camera || c.headPos(V).distanceToSquared(ctx.camera.position) < 42);
    c.headPos(V); V.y += c.h * .13 + .06;
    const s = ctx.project(V);
    const d = c.root.visible && s.vis && (!holder || !ent.tag.bub.classList.contains('hide')) ? '' : 'none', tr = `translate3d(${Math.round(s.x)}px, ${Math.round(s.y)}px, 0) translate(-50%,-100%)`;
    if (ent.tag.el.style.display !== d) ent.tag.el.style.display = d;
    if (s.vis && ent._tr !== tr) { ent._tr = tr; ent.tag.el.style.transform = tr; }
  }
  function update(dt) {
    if (!ent) return; lull.update(dt); kbath.update(dt); kskill.update(dt); kbike.update(dt);
    const st = stageOf(), c = ent.char, m = c.months, nap = b.napUntil > now();
    if ((ent.ageT -= dt) <= 0) { ent.ageT = DAY < 1e6 ? 1 : 20; c.setDays(ageDays()); if (b.size == null && now() - (b.born || 0) > 0) { const m0 = +monthsOf(ageDays()).toFixed(1); b.size = m0; net.tx('baby/size', cur => cur == null ? m0 : undefined); } syncBed(); if (c.stage !== st) { c.stage = st; c.post = null; life.stop(); } dressUp(c); if (chairAge() || b.seat) play.chairOn(); else play.chairOff(); if (c.months > 22 && !ent.clips) { ent.clips = 1; const md = b.gen ? (b.g === 'm' ? b.gen.d : b.gen.m) : ctx.me()?.look?.model; md && loadGLB(md).then(g => c.setClips(g)).catch(() => (ent && (ent.clips = 0))); } }
    // برّه البيت معاكم
    if (out.update(dt, c, m)) { ent.wasOut = 1; play.hide(); try { heart.update(dt); } catch (e) { console.warn('kid heart', e); } c.update(dt); tagAt(c, st, ctx.place() === 'home', b.napUntil > now()); return; }
    if (ent.wasOut) { ent.wasOut = 0; const w = ctx.me(), f = grid.nearestFree(w.pos.x + .6, w.pos.z + .3, 2) || [w.pos.x, w.pos.z]; life.put(f[0], f[1], w.yaw); c.root.visible = shown; c.snap = true; c.post = 'stand'; c.napping = false; c.sleepy = false; c.recline = 0; c.root.rotation.set(0, c.yaw, 0); c.lastP.set(1e9, 0, 0); if (stageOf() === 'crawl') c.post = 'sit'; if (!shown) return; }
    kg.tick(dt); try { kg.gestures(dt); mg.gestures(dt); } catch (e) { console.warn('kid guest', e); }
    const holder = kg.holder() || mg.holder() || (b.holder && (b.holder === net.uid || ctx.onlineUids().includes(b.holder)) ? ctx.charOf(b.holder) : null), gst = ctx.guests && ctx.guests();
    ctx.allChars().forEach(ch => (ch.carry = ch === holder)); if (gst) gst.walkers().forEach(ch => (ch.carry = ch === holder));
    const inTub = !holder && kbath.on(); if (!inTub && c._tb) kbath.off(c); const inSk = !holder && !inTub && !nap && !b.bed && !b.seat && st !== 'infant' && st !== 'crawl' && kskill.on(); if (!inSk && c._sk) kskill.off(c); const inBk = !holder && !inTub && !inSk && !nap && kbike.on(); if (!inBk && c._bk) kbike.off(c);
    const seat = !!(b.seat && !holder && !inTub && play.chair), wasSeat = c.seated; c.seated = seat;
    const wasHeld = c.held, wasCrib = c.inCrib; c.held = !!holder; c.inCrib = !holder && !seat && !inTub && (st === 'infant' || !!b.bed); c.cradled = c.hip = false; c.pinned = false; c.root.rotation.x = 0;
    if (!holder || !nap && !lull.rocking(holder)) c.cradleNap = 0; if (!holder) { c.pelv = null; c.lap = c.lifted = false; c.shy = 0; c.heldSide = 1; } let free = false; if (!holder) try { free = kg.free(c, dt) || mg.free(c, dt); } catch (e) { console.warn('kid guest', e); }
    if (holder) {
      c.mode = nap ? 'sleep' : 'lie'; life.update(dt, c, true); const y = holder.yaw; (c.was ||= new THREE.Vector3()).copy(c.root.position); c.root.position.set(holder.pos.x + Math.sin(y) * .3, holder.pos.y + 1.05, holder.pos.z + Math.cos(y) * .3);
      let gp = false; try { gp = kg.pose(c, holder, m, nap, dt) || mg.pose(c, holder, m, nap, dt); } catch (e) { console.warn('kid guest', e); c.pelv = null; }
      if (gp) { } else if (holder.rb) { lull.body(holder, dt); if (m < 6.5 || (nap && m < 15) || (lull.rocking(holder) && m < 40) || (nap && c.cradleNap)) c.cradled = placeCradle(c, holder); else c.hip = placeHip(c, holder); if (lull.rocking(holder)) c.cradleNap = 1; easeHold(c, holder, dt); } if (!gp && !c.cradled && !c.hip) c.cradled = m < 6.5; realDbg.cradle = c.cradled;
      if (!(kd()?.ph === 'put' && !b.holder)) life.put(holder.pos.x + Math.sin(y) * .5, holder.pos.z + Math.cos(y) * .5, y);
    } else if (inTub) {
      life.update(dt, c, true); kbath.kid(c, dt); const t = world.items.tub, w = grid.nearestFree(t.x + Math.sin(t.ry || 0) * .75, t.z + Math.cos(t.ry || 0) * .75, 1.5); if (w) life.put(w[0], w[1], (t.ry || 0));
    } else if (inSk) {
      if (wasHeld) { c.snap = true; c.post = 'stand'; c.roll = c.flip = 0; c.lastP.set(1e9, 0, 0); } life.update(dt, c, true); play.hide(); c.root.rotation.set(0, c.yaw, 0); kskill.kid(c, dt);
    } else if (inBk) {
      life.update(dt, c, true); play.hide(); kbike.kid(c, dt);
    } else if (free) {
      if (wasHeld) { c.snap = true; c.lastP.set(1e9, 0, 0); } const pl = life.L.plan; life.L.plan = null; if (pl && pl.cry) life.L.plan = null;
    } else if (seat) {
      life.update(dt, c, true); play.seated(c, ctx.allChars().find(ch => ch.mode === 'feedb' && ch.root.visible && ch.rb && Math.hypot(ch.pos.x - c.pos.x, ch.pos.z - c.pos.z) < 1.4), dt); const e = play.chair.e, f = grid.nearestFree(e.x + Math.sin(e.ry) * .2 + Math.cos(e.ry) * .6, e.z + Math.cos(e.ry) * .2 - Math.sin(e.ry) * .6, 1.5); if (f) life.put(f[0], f[1], e.ry);
      if (now() - (b.seatT || 0) > 80000 && net.uid === [net.uid, ...ctx.onlineUids()].sort()[0]) net.update('baby', { seat: null });
    } else {
      if (wasSeat) { c.snap = true; c.post = 'stand'; c.lastP.set(1e9, 0, 0); c.root.rotation.set(0, c.yaw, 0); play.hideDish(); }
      if (wasHeld) { c.snap = true; c.roll = 0; c.flip = 0; c.post = kd()?.ph === 'put' || b.gh?.ph === 'put' && now() - b.gh.t < 4000 || b.mgh?.ph === 'put' && now() - b.mgh.t < 4000 ? (st === 'crawl' ? 'sit' : 'stand') : null; c.lastP.set(1e9, 0, 0); }
      if (bed && wasCrib !== undefined && wasCrib !== c.inCrib && c.root.visible && Math.hypot(c.root.position.x - world.items.crib.x, c.root.position.z - world.items.crib.z) < 1.9) ent.climb = { t: 0, p: c.root.position.clone(), dn: !c.inCrib }; if (wasCrib && !c.inCrib) { const sp = world.items.crib.spots[0], f = grid.nearestFree(sp.ax, sp.az, 1.5) || [sp.ax, sp.az]; life.put(f[0], f[1], Math.PI); c.post = null; c.snap = true; }
      life.update(dt, c, false); { const P = life.L.plan, s = P && P.s[P.i]; play.toy(c, s && s.a === 'sit' && s.toy && c.mode === 'sit' && !c.busy ? s.toy : null, P ? P.st.t || 0 : 0, dt); }
      if (c.inCrib) {
        const crib = world.items.crib, up = c.mode === 'sit'; const [bx, bz] = cribAt(up ? .1 : bed ? Math.min(.13, .87 - .10 - c.h * .53) : c.h * .10, bed ? BED.lz : 0); c.root.position.set(bx, bed ? BED.y + .01 : .47, bz); c.tuck = !!bed && !up; if (bed) bed.G.userData.duvet.visible = bed.G.userData.fold.visible = !!ent.climb; c.yaw = c.targetYaw = -Math.PI / 2 + (crib.ry || 0) + (up ? Math.PI / 2 : 0); c.root.rotation.y = c.yaw; if (bed) climb(c, dt);
        if (b.bed && !nap && !holder) { ent.wake = (ent.wake || 0) + dt; if (ent.wake > 150 && net.uid === [net.uid, ...ctx.onlineUids()].sort()[0]) { ent.wake = 0; net.update('baby', { bed: null }); } } else ent.wake = 0;
      } else { const L = life.L; c.root.position.set(L.x + L.ex + (c.nud ? c.nud.x : 0), life.floor(L.x, L.z), L.z + L.ez + (c.nud ? c.nud.z : 0)); c.tuck = false; if (bed) bed.G.userData.duvet.visible = bed.G.userData.fold.visible = true; if (ent.climb) climb(c, dt); }
      if ((ent.trickT -= dt) <= 0) { ent.trickT = 16 + Math.random() * 24; if (!nap && lowNeed() >= 22 && net.uid === [net.uid, ...ctx.onlineUids()].sort()[0]) doTrick(); }
    }
    ent.x = life.L.x; ent.z = life.L.z; if (c.inCrib) { ent.x = world.items.crib.x; ent.z = world.items.crib.z + .7; }
    try { heart.update(dt); } catch (e) { console.warn('kid heart', e); }
    let who = holder; if (!holder) for (const ch of ctx.allChars()) if (lull.body(ch, dt)) who = ch; if (!inTub && !inSk && !inBk) lull.kid(c, who, dt);
    try { realBaby(c, holder, st, dt); } catch (e) { console.warn('baby real', e); }
    kchore.update(c, dt); c.update(dt);
    if (swayYaw) c.root.rotation.y += swayYaw;
    tagAt(c, st, holder, nap);
    const it = world.items.baby; if (it) { it.x = ent.x; it.z = ent.z; it.name = (b.name || 'النونة') + ' 👶'; it.actions = actionsList(); }
  }

  /* ---------------- الرعاية ---------------- */
  function actionsList() {
    const st = stageOf(), held = b.holder === net.uid;
    const a = []; const gt = kg.isGuest() || mg.isGuest();
    if (gt) a.push({ id: 'gback', label: `هات${them()} من ${kg.title() || mg.title() || 'الضيف'} 🤱` }); else
    if (b.seat) a.push({ id: 'unseat', label: 'نزّل' + them() + ' من الكرسي 🤲' }); else if (!big(st)) a.push(held ? { id: 'putdown', label: st === 'infant' || b.napUntil > now() ? 'حطّ' + them() + ' في السرير 🛏️' : 'نزّل' + them() + ' 🤲' } : { id: 'hold', label: 'شيل' + them() + ' 🤱' });
    if (monthsOf(ageDays()) >= 9 && monthsOf(ageDays()) < 80 && !gt && !b.bed && !(b.napUntil > now())) a.push(life.hand === net.uid ? { id: 'handoff', label: 'سيب إيد' + them() + ' ✋' } : { id: 'hand', label: 'امسك إيد' + them() + ' ومشّي' + them() + ' 🤝' });
    if (b.bk) return kbike.acts();
    if (ctx.ai && ctx.ai() && ctx.ai().on() && !(b.napUntil > now())) a.push({ id: 'ai', label: ctx.ai().label(b.g) });
    a.push({ id: 'teach', label: 'علّم' + them() + ' حاجة جديدة 📚' });
    if (SKILLS.some(sk => learned(sk.k))) a.push({ id: 'show', label: 'خلّي' + them() + (b.g === 'f' ? ' توريكم اتعلّمت' : ' يوريكم اتعلّم') + ' إيه ⭐' });
    a.push({ id: 'feed', label: st === 'infant' ? 'رضّع' + them() + ' 🍼' : atLeast(st, 'kid') ? 'اعمل' + them() + ' أكلة حلوة 🍝' : 'أكّل' + them() + ' 🥣' });
    a.push({ id: 'rock', label: big(st) ? 'نيّم' + them() + ' بحدوتة 📖' : 'هدهد' + them() + (b.g === 'f' ? ' عشان تنام' : ' عشان ينام') + ' 💤' });
    const peek = { id: 'play', label: 'العب مع' + them() + ' 🙈' }, sing = { id: 'sing', label: 'غنّيل' + them() + ' 🎵' };
    if (atLeast(st, 'walk') && !gt && !(b.napUntil > now()) && !b.sk && !b.tub && ctx.subMenu) {   // اللعب كله في قايمة واحدة
      const F = [{ id: 'sk:ball', label: 'كورة ⚽' }, { id: 'sk:draw', label: atLeast(st, 'child') ? 'رسم بالألوان 🖍️' : 'شخبطة بالألوان 🖍️' }, ...(atLeast(st, 'kid') ? kbike.acts() : []), { id: 'play', label: 'لعبة بخ 🙈' }, sing].map(q => ({ ...q, run: () => act(q.id) }));
      a.push({ id: 'fun', label: 'العبوا سوا 🎈', run: () => ctx.subMenu(`العبوا مع ${nm()} 🎈`, F) });
    } else a.push(peek);
    a.push({ id: 'bathe', label: st === 'big' ? 'خلّي' + them() + (b.g === 'f' ? ' تاخد' : ' ياخد') + ' شاور 🚿' : 'حمّي' + them() + ' 🛁' });
    if (st === 'infant' || st === 'crawl') a.push({ id: 'change', label: 'غيّرل' + them() + ' 🧷' });
    if (tight() > .5 && !(b.napUntil > now())) a.push({ id: 'cloth', label: `لبس جديد مقاس${b.g === 'f' ? 'ها' : 'ه'} 👗` });
    if (!a.some(q => q.id === 'fun')) a.push(sing);
    return a;
  }
  // شاشة الكلام (ai.js): كلامها على قد سنها، والصغيرة أوي بتناغي بس من غير AI
  function aiAd() {
    const M = () => monthsOf(ageDays()), fem = b.g === 'f', free = () => !b.holder && !b.bed && !b.seat && !b.tub && !b.sk && !b.bk && !(b.napUntil > now()) && life.hand == null && !['infant', 'crawl'].includes(stageOf()) && !kg.isGuest() && !mg.isGuest(), mode = (m, d) => life.publish([{ a: 'do', m, d, f: 'laugh' }]);
    return {
      id: 'kid', at: () => ent, ch: () => ent && ent.char, kind: 'kid', name: nm(), g: b.g, get who() { return { months: M(), kf: fem }; }, shy: [g2('مش فاهم، نلعب؟', 'مش فاهمة، نلعب؟'), g2('أنا عايز ألعب!', 'أنا عايزة ألعب!')],
      hint: `(كلّم${them()}|كلّمي${them()}) عن أي حاجة: اللعب، الأكل، أو (قول|قولي) ل${them()} (ترقص|ترقص)`.replace('(ترقص|ترقص)', fem ? 'ترقص' : 'يرقص'),
      here: () => !ent || b.stage !== 'baby' || !shown || out.on ? `${nm()} مش هنا دلوقتي` : b.napUntil > now() ? `${nm()} نايم${fem ? 'ة' : ''} 😴` : '',
      babble: () => M() < 18,
      facts: () => { const n = b.needs || {}, L = []; if ((n.h ?? 100) < 45) L.push('جعان' + (fem ? 'ة' : '')); if ((n.s ?? 100) < 40) L.push('نعسان' + (fem ? 'ة' : '')); if ((n.f ?? 100) < 45) L.push(fem ? 'زهقانة وعايزة تلعب' : 'زهقان وعايز يلعب'); if (b.holder === net.uid) L.push('اللاعب شايلك على دراعه'); if (b.seat) L.push('قاعد على كرسي الأكل'); const k = SKILLS.filter(s => learned(s.k)).map(s => fem ? s.f : s.m); if (k.length) L.push((fem ? 'اتعلمت ' : 'اتعلم ') + k.slice(-5).join('، ')); if (!L.length) L.push('مبسوط وبتلعب'); return L; },
      acts: () => !free() ? {} : { come: 'تجري على اللاعب وترفع إيدك', dance: 'ترقص', clap: 'تسقف وتضحك', jump: 'تتنطط', ...(M() >= 20 ? { ball: 'تلعب بالكورة', book: 'تقعد تتفرج في كتاب' } : {}) },
      run: k => { if (!free()) return; if (k === 'come') return life.toPerson(ctx.me(), { run: 1 }); if (k === 'ball' || k === 'book') return life.publish([{ a: 'sit', d: 10, arms: 'play', toy: k, f: 'smile' }]); mode(k === 'dance' ? 'dance' : k === 'jump' ? 'jump' : 'clap', 4.5); },
      say: x => heart.speak(x, 'n'), me: x => { ctx.bubble(ctx.me(), x); net.set('kidme', { u: net.uid, x, t: now() }); },
      feel: f => { if (f === 'glad' || f === 'touch' || f === 'forgive') { heart.laugh(); if (now() - (aiAd.t || 0) > 60e3) { aiAd.t = now(); bump({ f: 6 }); } } else if (f === 'hurt' && free()) life.publish([{ a: 'idle', d: 4, f: 'sad' }]); },
      local: () => heart.say(), hold: (ms, end) => { if (!end && free()) life.publish([{ a: 'idle', d: Math.min(10, ms / 1000), f: 'smile' }]); },
    };
  }
  ctx.ai && ctx.ai() && ctx.ai().reg('kid', () => ent && b.stage === 'baby' && shown && !out.on ? [aiAd()] : []);
  net.on('kidme', v => { if (v && v.u !== net.uid && Math.abs(now() - (v.t || 0)) < 8000) { const c = ctx.charOf(v.u); c && ctx.bubble(c, v.x); } });
  function goToBaby(then, far = .55) {
    if (!ent) return;
    if (b.holder === net.uid) return then();
    if (kg.on()) return kg.take(then); if (mg.on()) return mg.take(then);   // مع ضيف: ناخدها منه الأول
    const m = ctx.me();
    let x = ent.x, z = ent.z;
    if ((stageOf() === 'infant' || b.bed) && !b.holder) { const sp = world.items.crib.spots[0]; x = sp.ax; z = sp.az; }
    else { if (!b.holder && !(b.napUntil > now()) && lowNeed() >= 22 && life.hand == null) life.publish([{ a: 'idle', d: 6, f: 'smile' }]);   // بتقف تستناك وانت رايحلها
      const dx = m.pos.x - x, dz = m.pos.z - z, L = Math.hypot(dx, dz) || 1; x += dx / L * far; z += dz / L * far; }
    ctx.walkTo(x, z, () => { m.face(ent.char.root.position.x, ent.char.root.position.z); then(); });
  }
  const bump = (patch) => net.tx('baby/needs', cur => { cur = cur || { h: 50, s: 50, c: 50, f: 50, t: now() }; const o = { ...cur }; for (const k in patch) o[k] = Math.max(0, Math.min(100, (o[k] || 0) + patch[k])); return o; });
  function busyAct(kind, secs, done) {
    const m = ctx.me(), cp = ent && ent.char && b.holder !== net.uid ? ent.char.root.position : null, face = cp && Math.hypot(cp.x - m.pos.x, cp.z - m.pos.z) < 2.2 ? [+cp.x.toFixed(2), +cp.z.toFixed(2)] : null;   // عشان الموبايل التاني يشوفك باصصلها
    if (kind === 'teach') { const st = stageOf(); kind = !big(st) ? 'rock' : st === 'big' ? 'hand' : 'kneel'; m.act(kind); m.tag.emo.textContent = '📚'; ctx.publish({ act: kind, obj: null, face }); setTimeout(() => { m.mode = 'idle'; m.tag.emo.textContent = ''; ctx.publish({ act: null, face: null }); done && done(); }, secs * 1000); return; }
    m.act(kind); m.tag.emo.textContent = { feedb: '🍼', rock: '💤', bathe: '🛁', change: '🧷', sing: '🎵', teach: '📚' }[kind] || '';
    ctx.publish({ act: kind, obj: null, face });
    setTimeout(() => { m.mode = 'idle'; m.tag.emo.textContent = ''; ctx.publish({ act: null, face: null }); done && done(); }, secs * 1000);
  }
  async function act(id) {
    if (!ent && !['wish', 'prep', 'pamper'].includes(id)) return;
    const m = ctx.me();
    sfx('pop');
    if (id === 'ai') return ctx.ai().talk(aiAd());   // من مكانه (نسخة 259)
    if (id.startsWith('bk:')) return kbike.act(id);
    if (id.startsWith('sk:')) return goToBaby(() => kskill.start(id.slice(3), true));
    if (id === 'teach') return teachPanel();
    if (id === 'show') return goToBaby(() => { if (!doTrick(true)) ctx.toast('لسه متعلّم' + (b.g === 'f' ? 'تش' : 'ش') + ' حاجة، علّم' + them() + ' 📚'); });
    if (id.startsWith('teach:')) return teach(id.slice(6));
    if (id === 'gback') return mg.on() ? mg.take() : kg.take();
    if (id === 'hold') return goToBaby(() => { net.update('baby', { holder: net.uid, bed: null, seat: null }); sfx('giggle'); ctx.toast(`شايل ${nm()} 🤱 تقدر تمشي بي${them()}`); });
    if (id === 'hand') return goToBaby(() => { if (b.holder) net.update('baby', { holder: null }); life.takeHand(); ctx.toast(`ماسك إيد ${nm()} 🤝 امشي بالراحة ${b.g === 'f' ? 'وهي هتمشي' : 'وهو هيمشي'} جنبك`, 3500); });
    if (id === 'handoff') return life.dropHand();
    if (id === 'putdown') {
      if (b.holder !== net.uid) return;
      const bed = stageOf() === 'infant' || b.napUntil > now(), drop = o => { m.carry = false; return net.update('baby', { holder: null, ...o }); };
      if (bed) { const sp = world.items.crib.spots[0]; return ctx.walkTo(sp.ax, sp.az, () => { m.face(world.items.crib.x, world.items.crib.z); drop({ bed: stageOf() === 'infant' ? null : true }); }); }
      const f = grid.nearestFree(m.pos.x + Math.sin(m.yaw) * .55, m.pos.z + Math.cos(m.yaw) * .55, 2) || [m.pos.x, m.pos.z]; await drop({ bed: null }); if (ent) { ent.char.held = false; ent.char.snap = true; ent.char.post = null; ent.char.lastP.set(1e9, 0, 0); } life.put(f[0], f[1], m.yaw + Math.PI); life.publish([{ a: 'idle', d: 2.5 }]); return;
    }
    if (id === 'unseat') { const e = play.chair && play.chair.e; if (!e) return net.update('baby', { seat: null }); return ctx.walkTo(world.items.highchair.spots[0].ax, world.items.highchair.spots[0].az, () => { m.face(e.x, e.z); net.update('baby', { holder: net.uid, bed: null, seat: null }); }); }
    // الأكل على كرسي الأكل: يشيلها، يقعّدها، ويأكّلها بالمعلقة
    if (id === 'feed' && chairAge() && play.chair) {
      const sp = world.items.highchair.spots, eat = () => { const e = play.chair && play.chair.e; if (!e) return; m.face(e.x, e.z); net.update('baby', { holder: null, bed: null, seat: 1, seatT: now() }); setTimeout(() => busyAct('feedb', 8, () => { bump({ h: 50, f: 6 }); net.set('baby/seatT', now()); ctx.reward({ xp: 14, love: 1 }, `${nm()} خلّص${b.g === 'f' ? 'ت' : ''} طبق${them()} 😋`); careWord(); heart.laugh(); }), 500); };
      const go = () => { const d = s => Math.hypot(s.ax - m.pos.x, s.az - m.pos.z), s = [...sp].filter(s => grid.nearestFree(s.ax, s.az, .5)).sort((x, y) => d(x) - d(y))[0] || sp[0]; ctx.walkTo(s.ax, s.az, eat); };
      if (b.seat) return go(); return goToBaby(() => { net.update('baby', { holder: net.uid, bed: null, seat: null }); setTimeout(go, 350); });
    }
    if (id === 'feed') return goToBaby(() => {
      if (!big(stageOf())) net.update('baby', { holder: net.uid, bed: null, seat: null });
      const bottle = !!(ctx.hasBottle && ctx.hasBottle());   // ببرونة دافية من المطبخ بتشبّع أكتر
      busyAct('feedb', 5, () => { if (bottle) ctx.useBottle(); bump({ h: bottle ? 70 : 45, f: bottle ? 8 : 0 }); ctx.reward({ xp: bottle ? 16 : 12, love: bottle ? 2 : 1 }, `${nm()} شبع${b.g === 'f' ? 'ت' : ''} 😋${bottle ? '🍼' : ''}`); careWord(); });
    });
    if (id === 'change') return goToBaby(() => busyAct('change', 4, () => { bump({ c: 35 }); ctx.reward({ xp: 10 }, 'نضيف ومبسوط ✨'); careWord(); }));
    if (id === 'cloth') return goToBaby(() => busyAct('change', 3, () => { net.set('baby/size', +(monthsOf(ageDays()) + .1).toFixed(1)); if (ent) ent.ageT = 0; bump({ c: 10, f: 10 }); ctx.reward({ xp: 10, love: 1 }, `${nm()} ${b.g === 'f' ? 'كبرت ولبست' : 'كبر ولبس'} مقاس أكبر 👗`); }));
    if (id === 'bathe' && stageOf() !== 'big' && world.items.tub) return goToBaby(() => { if (b.napUntil > now()) return ctx.toast(`${nm()} نايم${b.g === 'f' ? 'ة' : ''} دلوقتي 😴`); kbath.start(); });
    if (id === 'bathe') return goToBaby(() => { sfx('splash'); busyAct('bathe', 5, () => { bump({ c: 55, f: 5 }); sfx('giggle'); ctx.reward({ xp: 12, love: 1 }, 'حمّام دافي 🛁'); careWord(); }); });
    if (id === 'sing') return goToBaby(() => { sfx('lullaby'); busyAct('sing', 4, () => { bump({ s: 10, f: 12 }); ctx.reward({ xp: 8, love: 1 }); careWord(); }); });
    if (id === 'rock' && big(stageOf())) return bedStory();
    if (id === 'rock') return goToBaby(() => { if (b.napUntil > now()) return ctx.toast(`${nm()} نايم${b.g === 'f' ? 'ة' : ''} خلاص 😴`); if (!big(stageOf())) net.update('baby', { holder: net.uid, bed: null, seat: null }); lull.start('rock'); });
    if (id === 'play') return goToBaby(() => { if (b.napUntil > now()) return ctx.toast(`${nm()} نايم${b.g === 'f' ? 'ة' : ''}، سيب${them()} لما ${b.g === 'f' ? 'تصحى' : 'يصحى'} 😴`); if (b.holder === net.uid && stageOf() !== 'infant') { net.update('baby', { holder: null, bed: null }); m.carry = false; } else if (b.holder === net.uid) return ctx.toast('حطّها في السرير الأول، عشان إيديك تبقى فاضية'.replace('حطّها', b.g === 'f' ? 'حطّها' : 'حطّه')); setTimeout(() => lull.start('peek'), 250); }, 1.06);
  }
  /* ---------------- سرير كبير وحدوتة (نسخة 222) ---------------- */
  // من سن الطفل سرير القضبان بيتبدل بسرير بمخدة ولحاف، في نفس المكان اللي إنتوا حاطينه فيه
  function syncBed() {
    const it = world.items.crib; if (!it || !it.obj) return; const want = b.stage === 'baby' && !!ent && big(stageOf()); if (want === !!bed && (!bed || bed.g === b.g)) return;
    const e = Object.values(world.movables).find(e => e.it === it); if (!e) return;
    if (bed) { it.obj.remove(bed.G); world.pickables = world.pickables.filter(o => !bed.M.includes(o)); for (const o of bed.old) it.obj.add(o); bed = null; }
    if (want) { const G = makeBed(b.g), M = [], old = [...it.obj.children]; for (const o of old) it.obj.remove(o); G.traverse(o => { if (o.isMesh) { M.push(o); o.userData.item = 'crib'; o.userData.mov = e.key; world.pickables.push(o); } }); it.obj.add(G); bed = { G, M, old, g: b.g }; }
    e.def.spots = bed ? [{ az: .9 }, { ax: -.34, az: .92, px: -.34, pz: .20, py: .47, ry: .62 }] : [{ az: .9 }]; it.name = bed ? `سرير ${nm()} 🛏️` : 'سرير النونة 👶'; world.moveItem(e.key, e.x, e.z, e.ry); syncCrib();
  }
  let flowB = 0;
  function bedStory() {
    if (!ent || !bed) return; const m = ctx.me(), it = world.items.crib, tok = ++flowB, L = (lx, lz) => { const [x, z] = cribAt(lx, lz); return grid.nearestFree(x, z, .8) || [x, z]; };
    if (b.napUntil > now()) return ctx.toast(`${nm()} نايم${b.g === 'f' ? 'ة' : ''} خلاص 😴`); const K = L(.42, .86); if (!b.bed) { life.publish([{ a: 'go', x: +K[0].toFixed(2), z: +K[1].toFixed(2), run: 1 }, { a: 'idle', d: 8, f: 'smile' }]); ctx.bubble(ent.char, 'احكيلي حدوتة 📖'); }
    const W = L(-.34, 1.25); let t = 0, ar = 0; ctx.walkTo(W[0], W[1], () => { ar = 1; m.face(it.x, it.z); });
    const iv = setInterval(() => {
      t += .2; if (tok !== flowB || !ent || ctx.place() !== 'home' || t > 32 || (ar && m.path && m.path.length)) return clearInterval(iv); if (!ar) return;
      const d = Math.hypot(life.L.x - K[0], life.L.z - K[1]); if (!b.bed && (d < .45 || t > 15)) net.update('baby', { bed: true, seat: null }); if (!b.bed || !ent.char.inCrib || ent.climb) return;
      clearInterval(iv); life.publish([{ a: 'lie', r: 0, d: 150 }]); ctx.sitAt('crib', 1, 'sit'); let n = 0; const iv2 = setInterval(() => { if (tok !== flowB || ++n > 60) return clearInterval(iv2); if (m.pose && m.mode === 'sit' && ctx.state().obj === 'crib') { clearInterval(iv2); setTimeout(() => m.pose && lull.start('story'), 700); } }, 150);
    }, 200);
  }
  /* ---------------- التعليم والمهارات ---------------- */
  const lockTxt = st => {
    const f = b.g === 'f';
    return { crawl: f ? 'لما تبدأ تحبي' : 'لما يبدأ يحبي', walk: f ? 'لما تبدأ تمشي' : 'لما يبدأ يمشي', child: f ? 'لما تكمّل 7 أيام' : 'لما يكمّل 7 أيام', kid: f ? 'لما تروح المدرسة (14 يوم)' : 'لما يروح المدرسة (14 يوم)', big: f ? 'لما تكبر (30 يوم)' : 'لما يكبر (30 يوم)' }[st] + ' 🔒';
  };
  function teachPanel() {
    panelOpen = true;
    const st = stageOf();
    const rows = SKILLS.map(sk => {
      const L = (b.learn || {})[sk.k] || {}, done = !!L.done, can = atLeast(st, sk.st);
      const wait = !done && L.t && now() - L.t < TEACH_GAP;
      const dots = Array.from({ length: sk.n }, (_, i) => i < (L.n || 0) || done ? '●' : '○').join('');
      const sub = done ? 'اتعلّم' + (b.g === 'f' ? 'ت' : '') + 'ها ✅' : !can ? lockTxt(sk.st) : wait ? 'استنى دقيقتين وعلّم' + them() + ' تاني ⏳' : dots + ' · كل واحد فيكم يقدر يعلّم';
      return `<div class="task${done ? ' sk-ok' : ''}" style="${can || done ? '' : 'opacity:.5'}"><span class="ic">${sk.ic}</span><span class="tx">${esc(skTxt(sk))}<small>${sub}</small></span>${!done && can ? `<button data-t="${sk.k}" ${wait ? 'disabled' : ''}>علّم</button>` : ''}</div>`;
    }).join('');
    ctx.openPanel('babyteach', '📚 علّم ' + esc(nm()), `<p style="margin:0 0 8px;color:var(--muted)">كل ما تعلّموا ${esc(nm())} حاجة ${b.g === 'f' ? 'هتعملها' : 'هيعملها'} لوحد${them()} في البيت. وكل ما ${b.g === 'f' ? 'تكبر' : 'يكبر'} في حاجات جديدة بتفتح.</p>${rows}`);
    document.getElementById('panelBody').onclick = e => { const x = e.target.closest('[data-t]'); if (!x || x.disabled) return; document.getElementById('panel').classList.add('hide'); panelOpen = false; teach(x.dataset.t); };
  }
  function teach(k) {
    const sk = SKILLS.find(s => s.k === k); if (!sk || !ent) return;
    if (!atLeast(stageOf(), sk.st) || learned(k)) return;
    const L = (b.learn || {})[k] || {};
    if (L.t && now() - L.t < TEACH_GAP) return ctx.toast(`${nm()} محتاج${b.g === 'f' ? 'ة' : ''} يرتاح شوية، علّم${them()} تاني بعد دقيقتين ⏳`);
    if (k === 'bike') return kbike.act('bk:on');
    if (k === 'ball' || k === 'draw') return goToBaby(() => kskill.start(k, true));
    goToBaby(() => {
      if (!big(stageOf())) net.update('baby', { holder: net.uid, bed: null, seat: null });
      busyAct('teach', 5, () => taught(k));
    });
  }
  async function taught(k) {
        const sk = SKILLS.find(s => s.k === k);
        const r = await net.tx('baby/learn/' + k, cur => {
          cur = cur || { n: 0 };
          if (cur.done || (cur.t && now() - cur.t < TEACH_GAP)) return undefined;
          const n = (cur.n || 0) + 1;
          return n >= sk.n ? { n, t: now(), done: now() } : { n, t: now() };
        });
        if (!r.committed) return ctx.toast('حبيبك لسه معلّم' + them() + ' دلوقتي، استنى شوية ⏳');
        bump({ f: 12 });
        if (r.value.done) {
          sfx('win');
          first('sk_' + k, `${nm()} اتعلّم${b.g === 'f' ? 'ت' : ''}: ${skTxt(sk)} ${sk.ic}`);
          ctx.reward({ xp: 30, love: 3, coins: 15 }, `${nm()} اتعلّم${b.g === 'f' ? 'ت' : ''} ${sk.ic}`);
          setTimeout(() => doTrick(true, k), 900);
        } else {
          sfx('giggle');
          ctx.reward({ xp: 10, love: 1 }, `${sk.ic} قرّب${b.g === 'f' ? 'ت' : ''} ${b.g === 'f' ? 'تتعلمها' : 'يتعلمها'}… ${r.value.n}/${sk.n}`);
        }
        careWord();
  }
  const parentNames = () => {
    const me = ctx.myName(), p = ctx.partner()?.data?.name;
    const mine = ctx.myG() === 'm' ? { dad: me, mom: p } : { mom: me, dad: p };
    return { dad: mine.dad || 'بابا', mom: mine.mom || 'ماما' };
  };
  // النونة بتعمل لوحدها حاجة من اللي اتعلمتها (كل جهاز بيشوفها بتعمل حاجات، مش لازم نفس اللحظة)
  function doTrick(force, only) {
    if (!ent) return false;
    const st = stageOf(), c = ent.char;
    const list = SKILLS.filter(sk => learned(sk.k) && (!only || sk.k === only)).map(sk => sk.k);
    if (learned('word') || album.word) list.push('word');
    if (!list.length) return false;
    if (!force && Math.random() < .35) return false;
    const k = list[(Math.random() * list.length) | 0];
    const say = t => heart.speak(t, 'n'), fly = e => ctx.flyEmoji(c, e);
    const free = !b.holder && st !== 'infant';
    const pose = (k, secs) => { if (free && !b.bed && (force || net.uid === [net.uid, ...ctx.onlineUids()].sort()[0]) && life.hand == null) life.publish([k.startsWith('toy:') ? { a: 'sit', d: secs, arms: 'play', toy: k.slice(4), f: 'smile' } : k === 'sitread' ? { a: 'sit', d: secs, arms: 'play' } : { a: 'do', m: k, d: secs, f: k === 'laugh' || k === 'dance' ? 'laugh' : 'smile' }]); };
    const chore = (k, d) => { if (!free || b.bed || b.seat || life.hand != null) return false; if (!(force || net.uid === [net.uid, ...ctx.onlineUids()].sort()[0])) return true; const s = kchore.plan(k, d); if (s) life.publish(s); return !!s; };
    const P = parentNames();
    switch (k) {
      case 'smile': say('😊'); fly('💕'); sfx('giggle'); break;
      case 'grab': say('✋🥹'); break;
      case 'word': say(Math.random() < .5 ? 'بابا!' : 'ماما!'); break;
      case 'clap': fly('👏'); pose('laugh', 2); sfx('giggle'); break;
      case 'bye': say('باي باي 👋'); pose('wave', 2); break;
      case 'names': say(Math.random() < .5 ? `يا ${P.dad}! 🗣️` : `يا ${P.mom}! 🗣️`); break;
      case 'dance': fly('🎵'); pose('dance', 4); break;
      case 'ball': pose('toy:ball', 9); say('مين يلعب معايا كورة؟'); break;
      case 'love': say('بحبكم أوي ❤️'); fly('❤️'); break;
      case 'count': say(['1، 2، 3… 🔢', '4، 5، 6، 7… 🔢', '8، 9، 10! 🎉'][(Math.random() * 3) | 0]); break;
      case 'colors': say(['ده أحمر! 🔴', 'ده أزرق! 🔵', 'ده أخضر! 🟢', 'ده أصفر! 🟡'][(Math.random() * 4) | 0]); break;
      case 'draw': say(kskill.arts() ? 'شفتوا رسمتي اللي على التلاجة؟' : g2('عايز ارسم معاكم', 'عايزة ارسم معاكم')); pose('laugh', 2); break;
      case 'read': say('كان يا ما كان… 📖'); pose('toy:book', 11); break;
      case 'bike': say(g2('عايز اركب العجلة', 'عايزة اركب العجلة')); break;
      case 'help': say(chore('wipe', 12) ? 'أنا بمسح الترابيزة' : 'أنا بساعدكم 🧹'); break;
      case 'swim': say('عايز' + (b.g === 'f' ? 'ة' : '') + ' أروح البحر أعوم 🏊'); break;
      case 'english': say(['Hello! 👋', 'I love you ❤️', 'Good morning ☀️'][(Math.random() * 3) | 0]); break;
      case 'cook': say(chore('stir', 16) ? 'أنا بعملكم كيكة' : 'أنا هعملكم الأكل النهاردة 🍳'); break;
      case 'guitar': fly('🎸'); pose('dance', 3); break;
    }
    return true;
  }
  function careWord() { if (stageOf() !== 'infant') first('word', ctx.myG() === 'm' ? 'أول كلمة: "بابا" 🥹' : 'أول كلمة: "ماما" 🥹'); }

  /* ---------------- سرير النونة ---------------- */
  function syncCrib() {
    const crib = world.items.crib; if (!crib) return;
    if (b.stage === 'pregnant') crib.actions = [{ id: 'prep', label: 'جهّزوا أوضة النونة 🧸' }];
    else if (b.stage === 'baby') crib.actions = [...(bed ? [{ id: 'story', label: `احكيل${them()} حدوتة ونيّم${them()} 📖` }] : []), { id: 'babymenu', label: bed ? `شوف ${nm()} 👧` : 'شوف النونة 👶' }];
    else crib.actions = [{ id: 'soon', label: 'النونة لسه مجتش… افتح 👶 من الزراير', disabled: true }];
    if (!bed) crib.actions = [...crib.actions, mobUntil > now() ? { id: 'mobile', label: 'وقّف مزيكا المعلّقة 🔇' } : { id: 'mobile', label: 'شغّل مزيكا المعلّقة 🎶' }];
  }
  /* ---------------- المعلّقة (نسخة 141، طلب محمد) ----------------
     بتلف بالراحة على طول، ولما حد يشغّلها بتلف أسرع وبتطلع مزيكا علبة موسيقى هادية لمدة 4 دقايق،
     وفي الآخر بتهدى بالراحة زي الحقيقية. التشغيل متزامن بين الاتنين */
  net.on('nursery/mobile', v => { mobUntil = +v || 0; syncCrib(); });
  // تهويدة برامز (Wiegenlied، 1868، ملكية عامة) بنغمة علبة موسيقى
  const NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, Bb4: 466.16, C5: 523.25 };
  const MELODY = [['E4', .5], ['E4', .5], ['G4', 2], ['E4', .5], ['E4', .5], ['G4', 2], ['E4', .5], ['G4', .5], ['C5', 1], ['B4', 1.5], ['A4', .5], ['A4', 1], ['G4', 1],
    ['D4', .5], ['E4', .5], ['F4', 1], ['D4', 1], ['D4', .5], ['E4', .5], ['F4', 2], ['D4', .5], ['F4', .5], ['B4', .5], ['A4', .5], ['G4', 1], ['B4', 1], ['C5', 2],
    ['C4', .5], ['C4', .5], ['C5', 2], ['A4', .5], ['F4', .5], ['G4', 2], ['E4', .5], ['C4', .5], ['F4', 1], ['G4', 1], ['A4', 1], ['G4', 2],
    ['C4', .5], ['C4', .5], ['C5', 2], ['A4', .5], ['F4', .5], ['G4', 2], ['E4', .5], ['C4', .5], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 3], [null, 2]];
  const _tq = new THREE.Quaternion(), _ta = new THREE.Vector3();
  function updateMobile(dt) {
    const crib = world.items.crib, M = crib && crib.obj && crib.obj.userData.mobile; if (!M) return;
    mobT += dt;
    const left = mobUntil - now(), on = left > 0, wind = on ? Math.min(1, left / 15000) : 0;
    const want = on ? .16 + .3 * Math.max(.2, wind) : .16;
    mobSpd += (want - mobSpd) * (1 - Math.exp(-dt * 1.2));
    mobAng += mobSpd * dt; M.spin.rotation.y = mobAng;
    // كل لعبة بتتمرجح على خيطها وبتطلع لبره شوية كل ما المعلّقة تلف أسرع
    M.toys.forEach(t => {
      _ta.set(-t.sw.position.z, 0, t.sw.position.x).normalize();
      _tq.setFromAxisAngle(_ta, .04 + mobSpd * .35 + Math.sin(mobT * 1.9 + t.ph) * .045);
      t.sw.quaternion.copy(_tq);
      t.toy.rotation.y = Math.sin(mobT * .7 + t.ph) * .9;
    });
    if (on && shown) {
      noteT -= dt * (.55 + .45 * wind);   // في الآخر المزيكا بتبطّأ مع اللف
      let guard = 0;
      while (noteT <= 0 && guard++ < 4) {
        const [n, beats] = MELODY[noteI % MELODY.length];
        if (n) musicBoxNote(NOTE[n] * 2, { at: { x: crib.x, z: crib.z }, vol: .85 });
        noteT += beats * .42; noteI++;
      }
    } else { noteI = 0; noteT = .1; }
    if (!on && mobUntil && left > -1500 && left < 0) syncCrib();
  }
  function toggleMobile() {
    const it = world.items.crib, on = mobUntil > now();
    const go = () => { const m = ctx.me(); m && m.face(it.x, it.z); sfx('click'); net.set('nursery/mobile', on ? 0 : now() + 4 * 60000); mobUntil = on ? 0 : now() + 4 * 60000; syncCrib(); if (!on) ctx.toast('المعلّقة شغالة 🎶'); };
    const sp = it.spots && it.spots[0];
    return sp ? ctx.walkTo(sp.ax, sp.az, go) : go();
  }
  async function pregTask(key, label, reward) {
    const r = await net.tx(`baby/pdone/${dayKey()}/${key}`, cur => cur ? undefined : net.uid);
    if (r.committed) { sfx('success'); ctx.reward(reward, label); } else ctx.toast('عملتوها النهاردة خلاص، بكرة تاني 😉');
  }
  function crib(actionId) {
    const it = world.items.crib;
    if (actionId === 'story') return bedStory();
    if (actionId === 'babymenu') return ctx.openBabyPanel();
    if (actionId === 'mobile') return toggleMobile();
    if (actionId === 'prep') return ctx.walkTo(it.spots[0].ax, it.spots[0].az, () => { const m = ctx.me(); m.face(it.x, it.z); m.act('clean'); m.tag.emo.textContent = '🧸'; setTimeout(() => { m.mode = 'idle'; m.tag.emo.textContent = ''; pregTask('prep', 'أوضة النونة بقت تحفة 🧸 +5 ❤️', { coins: 20, xp: 25, love: 5 }); }, 3000); });
  }

  /* ---------------- لوحة النونة ---------------- */
  function bars() {
    const n = b.needs || {};
    const row = (ic, label, v, col) => `<div class="need"><span>${ic}</span><span><span style="font-size:12px;color:var(--muted)">${label}</span><span class="nb"><i style="width:${Math.round(v ?? 0)}%;background:${(v ?? 0) < 25 ? '#e2574c' : col}"></i></span></span><span>${Math.round(v ?? 0)}%</span></div>`;
    return `<div class="needs">${row('🍼', 'شبعان', n.h, '#f2c14e')}${row('😴', 'نوم', n.s, '#8e5bd6')}${row('🛁', 'نضافة', n.c, '#3b7be0')}${row('🧸', 'مبسوط', n.f, '#2f9e6a')}</div>`;
  }
  function albumHtml() {
    const list = Object.values(album).sort((a, c) => a.t - c.t);
    return list.length ? `<b>📸 ألبوم الذكريات</b><div class="album">${list.map(a => `<div>${esc(a.text)}<small>${new Date(a.t).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}</small></div>`).join('')}</div>` : '';
  }
  function fmtLeft(ms) {
    if (ms <= 0) return 'خلاص على وصول! 🎉';
    const d = Math.floor(ms / DAY), h = Math.floor((ms % DAY) / (DAY / 24)), mi = Math.floor((ms % (DAY / 24)) / (DAY / 1440));
    return [d ? d + ' يوم' : '', h ? h + ' ساعة' : '', !d && mi ? mi + ' دقيقة' : ''].filter(Boolean).join(' و ') || 'دقايق';
  }
  let panelOpen = false;
  const teethTxt = m => { const n = teethOf(m); return m > 72 ? '' : n < 1 ? '' : ` · 🦷 ${n === 1 ? 'سنّة' : n === 2 ? 'سنّتين' : n < 11 ? n + ' سنان' : n + ' سنّة'}`; };
  function panel(soft) {
    panelOpen = true;
    const eco = ctx.eco(), L = ctx.levelOf(eco.xp).l;
    let html = '';
    if (b.stage === 'none' || !b.stage) {
      const ok = (eco.love || 0) >= 100 && L >= 5;
      const wish = b.wish || {};
      const iWish = wish[net.uid], n = Object.keys(wish).length;
      html = `<div class="preg"><div class="big">👶</div><b>عاوزين نونة؟</b><p style="margin:6px 0 0;color:var(--muted)">النونة بتيجي لما تكونوا قريبين من بعض أوي وبيتكم جاهز</p></div>
        <div class="req"><div><span>❤️ عداد الحب</span><span>${Math.round(eco.love || 0)}/100 ${eco.love >= 100 ? '✅' : ''}</span></div><div><span>⭐ لفل البيت</span><span>${L}/5 ${L >= 5 ? '✅' : ''}</span></div></div>
        ${ok ? (iWish ? `<p style="text-align:center;font-weight:800">إنت وافقت ✅ ${net.offline || n >= 2 ? '' : 'مستني حبيبك يوافق هو كمان 💕'}</p>` : `<button class="btn primary" data-wish>عاوزين نونة 👶💕</button>`)
          : `<p style="color:var(--muted);text-align:center">كمّلوا مهام وألعاب مع بعض عشان الحب يزيد والبيت يكبر 💪</p>`}`;
    } else if (b.stage === 'pregnant') {
      const left = dueOf() - now();
      html = `<div class="preg"><div class="big">🤰</div><b>النونة جاية كمان</b><div style="font-size:22px;font-weight:800;color:var(--pri);margin-top:4px">${fmtLeft(left)}</div>
        <div class="nb" style="height:12px;border-radius:9px;background:#f3d3dd;margin-top:10px;overflow:hidden"><i style="display:block;height:100%;background:#e2574c;width:${Math.min(100, (now() - b.start) / Math.max(1, dueOf() - b.start) * 100)}%"></i></div></div>
        <div class="task"><span class="ic">🧸</span><span class="tx">جهّزوا أوضة النونة<small>مرة كل يوم · +5 ❤️</small></span><button data-a="prep">يلا</button></div>
        <div class="task"><span class="ic">💐</span><span class="tx">دلّعوا بعض<small>حضن أو بوسة مرة كل يوم · +5 ❤️</small></span><button data-a="pamper">يلا</button></div>`;
    } else {
      const st = stageOf(), age = ageDays(), i = STAGES.indexOf(st), nx = STAGES[i + 1];
      const grow = nx ? Math.min(100, (age - STAGE_DAY[st]) / (STAGE_DAY[nx] - STAGE_DAY[st]) * 100) : 100;
      const nSk = SKILLS.filter(sk => learned(sk.k)).length;
      html = `<div class="preg"><div class="big">${b.g === 'f' ? '👧' : '👦'}</div><b style="font-size:20px">${esc(nm())}</b><div style="color:var(--muted);font-weight:700">${stageTxt(st)} · عند${them()} ${age < 1 ? 'أقل من يوم' : Math.floor(age) + ' يوم'}</div>
        ${nx ? `<div style="font-size:12px;color:var(--muted);margin-top:6px">${b.g === 'f' ? 'هتبقى' : 'هيبقى'} «${stageTxt(nx)}» بعد ${fmtLeft(b.born + STAGE_DAY[nx] * DAY - now())}</div><div class="nb" style="height:8px;border-radius:9px;background:#f3d3dd;margin-top:4px;overflow:hidden"><i style="display:block;height:100%;background:#2f9e6a;width:${grow}%"></i></div>` : ''}
        <div style="font-size:13px;font-weight:700;margin-top:6px">📏 طول${b.g === 'f' ? 'ها' : 'ه'} ${heightCm(monthsOf(age)).toFixed(1)} سم${teethTxt(monthsOf(age))}</div>${tight() > .5 ? `<div style="font-size:12px;color:var(--muted);margin-top:4px">👗 ${b.g === 'f' ? 'كبرت، ولبسها بقى قصير عليها' : 'كبر، ولبسه بقى قصير عليه'}</div>` : ''}
        <div style="font-size:13px;font-weight:700;margin-top:6px">📚 اتعلّم${b.g === 'f' ? 'ت' : ''} ${nSk} من ${SKILLS.length} حاجة${heart.wordCount() ? ` · 🗣️ ${(n => n === 1 ? 'كلمة' : n === 2 ? 'كلمتين' : n < 11 ? n + ' كلمات' : n + ' كلمة')(heart.wordCount())}` : ''}</div></div>
        ${heart.why() ? `<div style="text-align:center;font-weight:800;margin:6px 0;color:#c2413a">${esc(nm())} ${heart.why()}</div>` : ''}${bars()}<div class="bacts">${actionsList().map(a => `<button data-a="${a.id}"><span>${a.label.match(/\p{Extended_Pictographic}/u)?.[0] || '👶'}</span>${esc(a.label.replace(/\s*\p{Extended_Pictographic}.*/u, ''))}</button>`).join('')}</div>`;
    }
    html += albumHtml();
    const body = document.getElementById('panelBody'), P = document.getElementById('panel');
    // التحديث كل شوية بيغيّر بس الجزء اللي اتغير، فالزراير متتشالش من تحت صباعك
    if (soft && !P.classList.contains('hide') && P.dataset.kind === 'baby') {
      const tmp = document.createElement('div'); tmp.innerHTML = html;
      const olds = [...body.children], news = [...tmp.children];
      if (olds.length === news.length) { news.forEach((n, i) => { if (olds[i].outerHTML !== n.outerHTML) olds[i].replaceWith(n); }); return; }
    }
    ctx.openPanel('baby', '👶 النونة', html);
    body.onclick = e => {
      if (e.target.closest('[data-wish]')) return wishBaby();
      const x = e.target.closest('[data-a]'); if (!x) return;
      const a = x.dataset.a; P.classList.add('hide'); panelOpen = false;
      if (a === 'prep') return crib('prep');
      if (a === 'pamper') { ctx.emote('hug'); return pregTask('pamper', 'دلّعتوا بعض 💐 +5 ❤️', { xp: 20, love: 5 }); }
      act(a);
    };
  }
  function refresh(soft) {
    const p = document.getElementById('panel');
    if (p.classList.contains('hide') || p.dataset.kind !== 'baby') return;
    if (soft && document.activeElement && p.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
    panel(true);
  }
  async function wishBaby() {
    if (wishBusy) return; wishBusy = true;
    await net.set('baby/wish/' + net.uid, true);
    sfx('pop');
    const r = await net.tx('baby', cur => {
      cur = cur || { stage: 'none' };
      if (cur.stage && cur.stage !== 'none') return undefined;
      const n = Object.keys(cur.wish || {}).length;
      if (n >= 2 || net.offline) return { stage: 'pregnant', start: now(), due: now() + PREG, p8: true, wish: cur.wish };
      return undefined;
    });
    wishBusy = false;
    if (r.committed) { sfx('party'); ctx.modal(`<div style="text-align:center"><div style="font-size:64px">🤰💕</div><h3 style="margin:4px 0">مبروك! في نونة جاية</h3><p style="color:var(--muted)">النونة هتيجي بعد 8 ساعات. جهّزوا أوضتها ودلّعوا بعض لحد ما تيجي ❤️</p></div>`); }
    else ctx.toast('وافقت ✅ مستني حبيبك يوافق هو كمان 💕');
  }
  // لو التاني وافق والأولاني كان وافق قبل كده
  net.on('baby/wish', w => {
    if (!w || b.stage !== 'none' && b.stage) return;
    if (Object.keys(w).length >= 2) net.tx('baby', cur => { cur = cur || {}; if (cur.stage && cur.stage !== 'none') return undefined; return { stage: 'pregnant', start: now(), due: now() + PREG, p8: true, wish: w }; })
      .then(r => { if (r.committed) sfx('party'); });
  });

  function setVisible(v) { if (v && !shown && !out.on) [net.uid, ...ctx.onlineUids()].forEach(u => u !== 'maid' && heart.arrived(u)); shown = v; if (ent) { ent.char.root.visible = v; ent.tag.el.classList.toggle('hide', !v && !out.on); } }
  // 🧹 الخدامة بتشيل النونة وتأكّلها (نسخة 142)
  const maid = {
    maidCan: () => !!(ent && b.stage === 'baby' && shown && !out.on && !big(stageOf()) && monthsOf(ageDays()) < 60 && (!b.holder || b.holder === 'maid') && !b.seat && !life.hand),
    maidAsleep: () => !!(ent && b.stage === 'baby' && b.napUntil > now()), maidHas: () => b.holder === 'maid', maidKid: () => !!(ent && b.stage === 'baby' && shown && !out.on && !big(stageOf()) && monthsOf(ageDays()) < 60),
    // محتاجة إيه: الجوع والنوم والغيار والملل، ومحدش شايلها
    maidNeed: () => { const n = b.needs || {}; let k = 'h', v = 1e9; for (const x of 'hscf') { const y = n[x] ?? 100; if (y < v) { v = y; k = x; } } return { k, v }; },
    maidNeeded: () => !!(ent && b.stage === 'baby' && shown && !out.on && !big(stageOf()) && monthsOf(ageDays()) < 60 && !b.holder && !b.seat && !life.hand && !(b.napUntil > now()) && lowNeed() < 42),
    pos: () => ent ? { x: ent.char.root.position.x, z: ent.char.root.position.z } : null, maidMonths: () => monthsOf(ageDays()), maidH: () => ent ? ent.char.h : .6, maidCrib: () => stageOf() === 'infant' || !!b.bed, maidName: () => nm(), maidG: () => b.g,
    maidStay: () => life.publish([{ a: stageOf() === 'crawl' ? 'sit' : 'do', m: 'up', d: 14, arms: 'up', f: 'smile' }]), maidYaw: () => ent ? ent.char.yaw : 0,
    maidRec: (ph, x = {}) => ({ v: 'dada', i: 0, ph, t: now() + 120, by: net.uid, r: (() => { const n = (b.know && b.know['maid_سعاد']?.n) || 0, m = monthsOf(ageDays()); return m < 6.5 || n >= 2 ? 'love' : n === 1 ? 'warm' : m < 24 ? 'cry' : 'shy'; })(), ...x }),
    maidUpd: o => net.update('baby', o), maidFeed: () => bump({ h: 65, f: 6 }), maidBump: o => bump(o), maidNap: () => net.update('baby', { napUntil: now() + 90000 }),
    maidLearn: () => { const d = new Date(now()).toISOString().slice(0, 10); net.tx('baby/know/maid_سعاد', cur => cur && cur.v === d ? undefined : { n: Math.min(9, (cur?.n || 0) + 1), v: d }); }, mg,
  };
  return { ...maid, lull, kbath, kskill, kchore, trick: k => doTrick(true, k), kbPost: dt => { kbath.post(dt); kskill.post(dt); kbike.post(dt); }, kbike, kidMonths: () => monthsOf(ageDays()), outWith: () => out.on && !out.gm(), atGran: () => (out.gm() ? out.gm().w : null), toGran: w => out.stayAt(w), fromGran: () => out.take(), granBack: () => out.back(), granTill: () => out.gm()?.until, realDbg: () => realDbg, life, get ent() { return ent; }, update: dt => { try { updateMobile(dt); } catch (e) { console.warn('mobile', e); } (shown || (out.on || (ent && ent.wasOut))) && update(dt); }, guest: kg, goOut: alone => { if (kg.isGuest() && !(alone && ctx.onlineUids().length)) kg.drop(); if (b.holder === 'maid') net.update('baby', { holder: null }); out.leave(alone); if (ent) ent.tag.el.classList.toggle('hide', !shown && !out.on); }, outRow: () => b.stage === 'baby' && ent ? `<label style="display:flex;align-items:center;gap:8px;margin:0 2px 10px;font-weight:800"><input type="checkbox" id="tripKid" ${b.stay ? '' : 'checked'} style="width:20px;height:20px"> ${esc(nm())} ${b.g === 'f' ? 'جاية' : 'جاي'} معاكم ${monthsOf(ageDays()) < 30 ? 'بعربيته' + (b.g === 'f' ? 'ا' : '') : ''} 👶</label>` : '', outSet: v => net.set('baby/stay', v ? null : 1), out, act, crib, panel, setVisible, get stage() { return b.stage; }, get info() { return b.stage === 'baby' && ent ? { name: nm(), g: b.g, st: stageOf() } : null; } };
}
