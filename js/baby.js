// النونة: الطلب ← الحمل ← الولادة ← الاسم ← الرعاية والكبر
import * as THREE from 'three';
import { sfx } from './audio.js?v=83';
import { playMini } from './minigames.js?v=83';
import { Avatar as Character } from './avatar.js?v=83';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NAMES = { f: ['ليلى', 'مريم', 'فريدة', 'حور', 'جنى', 'ملك', 'سلمى', 'كارما'], m: ['ياسين', 'آدم', 'يوسف', 'عمر', 'مالك', 'زين', 'سليم', 'حمزة'] };
const STAGE_TXT = { infant: 'رضيعة', crawl: 'بتحبي', walk: 'بتمشي', child: 'طفلة' };
const SCALE = { infant: .34, crawl: .42, walk: .5, child: .62 };

export function initBaby(ctx) {
  const { net, world, scene, grid } = ctx;
  const DAY = ctx.params.has('babytest') ? 60000 : 86400000;
  const PREG = 3 * DAY;
  let b = { stage: 'none' }, album = {}, ent = null, namingOpen = null, lastCry = 0, hostT = 0, wishBusy = false;
  const now = () => net.now();
  const isF = () => b.g === 'f';
  const stageOf = () => { const d = (now() - (b.born || now())) / DAY; return d < 2 ? 'infant' : d < 4 ? 'crawl' : d < 7 ? 'walk' : 'child'; };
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

  /* ---------------- الوقت ---------------- */
  async function tick() {
    if (b.stage === 'pregnant' && now() >= b.start + PREG) {
      const mine = ctx.me(), p = ctx.partner();
      const looks = [mine?.look, p?.char?.look].filter(Boolean);
      const mix = (k) => { if (looks.length < 2) return looks[0]?.[k]; return '#' + new THREE.Color(looks[0][k]).lerp(new THREE.Color(looks[1][k]), .5).getHexString(); };
      const g = Math.random() < .5 ? 'm' : 'f';
      await net.tx('baby', cur => cur && cur.stage === 'pregnant' ? {
        ...cur, stage: 'baby', born: now(), g, look: { skin: mix('skin'), hair: looks[(Math.random() * looks.length) | 0]?.hair || '#2a1f18', shirt: g === 'f' ? '#ffb3cc' : '#9fd3f2', pants: '#ffffff' },
        needs: { h: 90, s: 90, c: 90, f: 90, t: now() }, holder: null, plays: 0,
      } : undefined);
    }
    if (b.stage === 'baby') {
      const st = stageOf();
      if (st === 'walk' || st === 'child') first('steps', `${nm()} مشي/مشيت أول خطوة 👣`);
      // التعب بيحصل بس وإنتو أونلاين، وواحد بس بيحسبه
      const ids = [net.uid, ...ctx.onlineUids()].sort();
      if (ids[0] === net.uid && (hostT -= 5) <= 0) {
        hostT = 20;
        net.tx('baby/needs', cur => {
          if (!cur) return undefined;
          const el = Math.min(25000, now() - (cur.t || now())) / 60000;
          const k = st === 'child' ? .6 : 1;
          const c = v => Math.max(0, Math.min(100, v));
          return { h: c(cur.h - 2.4 * el * k), s: c(cur.s - 1.7 * el * k), c: c(cur.c - 1.4 * el * k), f: c(cur.f - 2 * el * k), t: now() };
        });
      }
      const n = b.needs || {};
      if (Math.min(n.h ?? 100, n.s ?? 100, n.c ?? 100, n.f ?? 100) < 22 && now() - lastCry > 12000 && st !== 'child') { lastCry = now(); sfx('cry'); }
    }
    bellies(); refresh(true);
  }

  function bellies() {
    const p = b.stage === 'pregnant' ? .25 + Math.min(1, (now() - b.start) / PREG) * .75 : 0;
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
  function ensureEnt() {
    if (ent && ent.g === b.g) { ent.char.setLook(b.look || {}); return; }
    removeEnt();
    const char = new Character({ g: b.g || 'f', look: { ...(b.look || {}), model: b.g === 'm' ? 'mini_male_f' : 'mini_female_b' } });
    char.root.userData.pick = 'baby';
    const crib = world.items.crib;
    char.place(crib.x - .3, crib.z, -Math.PI / 2); scene.add(char.root);
    const reg = () => char.root.traverse(o => { if (o.isMesh) { o.userData.item = 'baby'; if (!world.pickables.includes(o)) world.pickables.push(o); } });
    char.onModel = reg; reg();
    world.items.baby = { id: 'baby', name: '👶', actions: [], spots: [], x: 0, z: 0, ry: 0 };
    ent = { char, g: b.g, tag: ctx.makeTag(''), x: crib.x, z: crib.z, path: [], wait: 3, t: 0 };
  }
  function removeEnt() {
    if (!ent) return;
    scene.remove(ent.char.root); ent.tag.el.remove();
    world.pickables = world.pickables.filter(o => o.userData.item !== 'baby');
    delete world.items.baby; ent = null;
    ctx.allChars().forEach(c => (c.carry = false));
  }
  const V = new THREE.Vector3();
  function update(dt) {
    if (!ent) return;
    const st = stageOf(), c = ent.char;
    c.root.scale.setScalar(SCALE[st]);
    ent.t += dt;
    const holder = b.holder && (b.holder === net.uid || ctx.onlineUids().includes(b.holder)) ? ctx.charOf(b.holder) : null;
    ctx.allChars().forEach(ch => (ch.carry = ch === holder));
    if (holder) {
      const y = holder.yaw;
      c.root.position.set(holder.pos.x + Math.sin(y) * .32, holder.pos.y + (st === 'infant' ? 1.02 : .85), holder.pos.z + Math.cos(y) * .32);
      c.yaw = c.targetYaw = y + Math.PI / 2; c.root.rotation.y = c.yaw;
      c.mode = st === 'infant' || st === 'crawl' ? (b.napUntil > now() ? 'sleep' : 'lie') : 'idle';
      ent.x = holder.pos.x; ent.z = holder.pos.z; ent.path = [];
    } else if (st === 'infant') {
      const crib = world.items.crib;
      c.root.position.set(crib.x - .3, .42, crib.z); c.yaw = c.targetYaw = -Math.PI / 2; c.root.rotation.y = c.yaw;
      c.mode = b.napUntil > now() ? 'sleep' : 'lie';
      ent.x = crib.x; ent.z = crib.z + .7;
    } else {
      // بتتحرك في البيت
      const sp = st === 'crawl' ? .35 : st === 'walk' ? .7 : 1.2;
      if (!ent.path.length) {
        ent.wait -= dt;
        if (ent.wait <= 0) {
          const m = ctx.me();
          let tx, tz;
          if (m && Math.random() < .4) { tx = m.pos.x + (Math.random() - .5) * 1.5; tz = m.pos.z + (Math.random() - .5) * 1.5; }
          else { tx = -7 + Math.random() * 14; tz = -5.3 + Math.random() * (st === 'child' ? 16 : 10.6); }
          const f = grid.nearestFree(tx, tz, 3);
          const p = f && grid.find(ent.x, ent.z, f[0], f[1]);
          if (p && p.length < 40) ent.path = p.slice(1);
          ent.wait = 2 + Math.random() * 5;
        }
      }
      if (ent.path.length) {
        const [tx, tz] = ent.path[0], dx = tx - ent.x, dz = tz - ent.z, d = Math.hypot(dx, dz), step = sp * dt;
        if (d < step) { ent.x = tx; ent.z = tz; ent.path.shift(); } else { ent.x += dx / d * step; ent.z += dz / d * step; c.targetYaw = Math.atan2(dx, dz); }
        c.mode = st === 'crawl' ? 'crawl' : 'walk';
      } else c.mode = st === 'crawl' ? 'crawl' : (b.napUntil > now() ? 'sit' : 'idle');
      c.root.position.set(ent.x, 0, ent.z);
      if (c.mode === 'sit') c.root.position.y = .3;
    }
    c.update(dt);
    // الاسم والحالة فوق راسها
    const n = b.needs || {};
    const low = Math.min(n.h ?? 100, n.s ?? 100, n.c ?? 100, n.f ?? 100);
    ent.tag.nm.textContent = (b.name || '👶');
    ent.tag.emo.textContent = low < 22 && st !== 'child' ? '😭' : (n.h ?? 100) < 35 ? '🍼' : (n.s ?? 100) < 35 ? '🥱' : (n.c ?? 100) < 35 ? '🧷' : b.napUntil > now() ? '💤' : '';
    c.root.getWorldPosition(V); V.y += st === 'infant' ? .45 : 1.15 * SCALE[st] + .25;
    const s = ctx.project(V);
    ent.tag.el.style.display = s.vis ? '' : 'none';
    ent.tag.el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%,-100%)`;
    const it = world.items.baby; if (it) { it.x = ent.x; it.z = ent.z; it.name = (b.name || 'النونة') + ' 👶'; it.actions = actionsList(); }
  }

  /* ---------------- الرعاية ---------------- */
  function actionsList() {
    const st = stageOf(), held = b.holder === net.uid;
    const a = [];
    if (st !== 'child') a.push(held ? { id: 'putdown', label: st === 'infant' ? 'حطّ' + them() + ' في السرير 🛏️' : 'نزّل' + them() + ' 🤲' } : { id: 'hold', label: 'شيل' + them() + ' 🤱' });
    a.push({ id: 'feed', label: st === 'infant' ? 'رضّع' + them() + ' 🍼' : 'أكّل' + them() + ' 🥣' });
    a.push({ id: 'rock', label: st === 'child' ? 'نيّم' + them() + ' بحدوتة 📖' : 'هدهد' + them() + ' عشان ين' + (b.g === 'f' ? 'ا' : 'ا') + 'م 💤' });
    a.push({ id: 'play', label: 'العب مع' + them() + ' 🙈' });
    a.push({ id: 'bathe', label: 'حمّي' + them() + ' 🛁' });
    if (st === 'infant' || st === 'crawl') a.push({ id: 'change', label: 'غيّرل' + them() + ' 🧷' });
    a.push({ id: 'sing', label: 'غنّيل' + them() + ' 🎵' });
    return a;
  }
  function goToBaby(then) {
    if (!ent) return;
    if (b.holder === net.uid) return then();
    const m = ctx.me();
    let x = ent.x, z = ent.z;
    if (stageOf() === 'infant' && !b.holder) { const sp = world.items.crib.spots[0]; x = sp.ax; z = sp.az; }
    else { const dx = m.pos.x - x, dz = m.pos.z - z, L = Math.hypot(dx, dz) || 1; x += dx / L * .55; z += dz / L * .55; }
    ctx.walkTo(x, z, () => { m.face(ent.char.root.position.x, ent.char.root.position.z); then(); });
  }
  const bump = (patch) => net.tx('baby/needs', cur => { cur = cur || { h: 50, s: 50, c: 50, f: 50, t: now() }; const o = { ...cur }; for (const k in patch) o[k] = Math.max(0, Math.min(100, (o[k] || 0) + patch[k])); return o; });
  function busyAct(kind, secs, done) {
    const m = ctx.me(); m.act(kind); m.tag.emo.textContent = { feedb: '🍼', rock: '💤', bathe: '🛁', change: '🧷', sing: '🎵' }[kind] || '';
    ctx.publish({ act: kind, obj: null });
    setTimeout(() => { m.mode = 'idle'; m.tag.emo.textContent = ''; ctx.publish({ act: null }); done && done(); }, secs * 1000);
  }
  async function act(id) {
    if (!ent && !['wish', 'prep', 'pamper'].includes(id)) return;
    const m = ctx.me();
    sfx('pop');
    if (id === 'hold') return goToBaby(() => { net.update('baby', { holder: net.uid }); sfx('giggle'); ctx.toast(`شايل ${nm()} 🤱 تقدر تمشي بي${them()}`); });
    if (id === 'putdown') { await net.update('baby', { holder: null }); m.carry = false; if (stageOf() !== 'infant') { ent.x = m.pos.x + Math.sin(m.yaw) * .5; ent.z = m.pos.z + Math.cos(m.yaw) * .5; const f = grid.nearestFree(ent.x, ent.z, 2); if (f) [ent.x, ent.z] = f; } return; }
    if (id === 'feed') return goToBaby(() => { if (stageOf() !== 'child') net.update('baby', { holder: net.uid }); busyAct('feedb', 5, () => { bump({ h: 45 }); ctx.reward({ xp: 12, love: 1 }, `${nm()} شبع${b.g === 'f' ? 'ت' : ''} 😋`); careWord(); }); });
    if (id === 'change') return goToBaby(() => busyAct('change', 4, () => { bump({ c: 35 }); ctx.reward({ xp: 10 }, 'نضيف ومبسوط ✨'); careWord(); }));
    if (id === 'bathe') return goToBaby(() => { sfx('splash'); busyAct('bathe', 5, () => { bump({ c: 55, f: 5 }); sfx('giggle'); ctx.reward({ xp: 12, love: 1 }, 'حمّام دافي 🛁'); careWord(); }); });
    if (id === 'sing') return goToBaby(() => { sfx('lullaby'); busyAct('sing', 4, () => { bump({ s: 10, f: 12 }); ctx.reward({ xp: 8, love: 1 }); careWord(); }); });
    if (id === 'rock') return goToBaby(async () => {
      if (stageOf() !== 'child') net.update('baby', { holder: net.uid });
      ctx.setBusy(true); const r = await playMini('rock'); ctx.setBusy(false);
      if (r.quit) return;
      bump({ s: 20 + r.stars * 18 });
      if (r.stars) { net.update('baby', { napUntil: now() + 90000 }); ctx.toast(`${nm()} نام${b.g === 'f' ? 'ت' : ''} 😴💤`); }
      ctx.reward({ xp: 10 + r.stars * 5, love: 1 }); careWord();
    });
    if (id === 'play') return goToBaby(async () => {
      ctx.setBusy(true); const r = await playMini('peek'); ctx.setBusy(false);
      if (r.quit) return;
      bump({ f: 20 + r.stars * 18 });
      const plays = await net.tx('baby/plays', cur => (cur || 0) + 1);
      if ((plays.value || 0) >= 3) first('laugh', `${nm()} ضحك${b.g === 'f' ? 'ت' : ''} أول ضحكة 😆`);
      ctx.reward({ xp: 10 + r.stars * 5, love: 2 }); careWord();
    });
  }
  function careWord() { if (stageOf() !== 'infant') first('word', ctx.myG() === 'm' ? 'أول كلمة: "بابا" 🥹' : 'أول كلمة: "ماما" 🥹'); }

  /* ---------------- سرير النونة ---------------- */
  function syncCrib() {
    const crib = world.items.crib; if (!crib) return;
    if (b.stage === 'pregnant') crib.actions = [{ id: 'prep', label: 'جهّزوا أوضة النونة 🧸' }];
    else if (b.stage === 'baby') crib.actions = [{ id: 'babymenu', label: 'شوف النونة 👶' }];
    else crib.actions = [{ id: 'soon', label: 'النونة لسه مجتش… افتح 👶 من الزراير', disabled: true }];
  }
  async function pregTask(key, label, reward) {
    const r = await net.tx(`baby/pdone/${dayKey()}/${key}`, cur => cur ? undefined : net.uid);
    if (r.committed) { sfx('success'); ctx.reward(reward, label); } else ctx.toast('عملتوها النهاردة خلاص، بكرة تاني 😉');
  }
  function crib(actionId) {
    const it = world.items.crib;
    if (actionId === 'babymenu') return ctx.openBabyPanel();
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
  function panel() {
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
      const left = b.start + PREG - now();
      html = `<div class="preg"><div class="big">🤰</div><b>النونة جاية كمان</b><div style="font-size:22px;font-weight:800;color:var(--pri);margin-top:4px">${fmtLeft(left)}</div>
        <div class="nb" style="height:12px;border-radius:9px;background:#f3d3dd;margin-top:10px;overflow:hidden"><i style="display:block;height:100%;background:#e2574c;width:${Math.min(100, (now() - b.start) / PREG * 100)}%"></i></div></div>
        <div class="task"><span class="ic">🧸</span><span class="tx">جهّزوا أوضة النونة<small>مرة كل يوم · +5 ❤️</small></span><button data-a="prep">يلا</button></div>
        <div class="task"><span class="ic">💐</span><span class="tx">دلّعوا بعض<small>حضن أو بوسة مرة كل يوم · +5 ❤️</small></span><button data-a="pamper">يلا</button></div>`;
    } else {
      const st = stageOf(), age = (now() - b.born) / DAY;
      html = `<div class="preg"><div class="big">${b.g === 'f' ? '👧' : '👦'}</div><b style="font-size:20px">${esc(nm())}</b><div style="color:var(--muted);font-weight:700">${STAGE_TXT[st]} · عند${them()} ${age < 1 ? 'أقل من يوم' : Math.floor(age) + ' يوم'}</div></div>
        ${bars()}<div class="bacts">${actionsList().map(a => `<button data-a="${a.id}"><span>${a.label.match(/\p{Extended_Pictographic}/u)?.[0] || '👶'}</span>${esc(a.label.replace(/\s*\p{Extended_Pictographic}.*/u, ''))}</button>`).join('')}</div>`;
    }
    html += albumHtml();
    ctx.openPanel('baby', '👶 النونة', html);
    const body = document.getElementById('panelBody');
    body.querySelector('[data-wish]')?.addEventListener('click', wishBaby);
    body.querySelectorAll('[data-a]').forEach(x => x.onclick = () => {
      const a = x.dataset.a; document.getElementById('panel').classList.add('hide'); panelOpen = false;
      if (a === 'prep') return crib('prep');
      if (a === 'pamper') { ctx.emote('hug'); return pregTask('pamper', 'دلّعتوا بعض 💐 +5 ❤️', { xp: 20, love: 5 }); }
      act(a);
    });
  }
  function refresh(soft) {
    const p = document.getElementById('panel');
    if (p.classList.contains('hide') || p.dataset.kind !== 'baby') return;
    if (soft && document.activeElement && p.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
    panel();
  }
  async function wishBaby() {
    if (wishBusy) return; wishBusy = true;
    await net.set('baby/wish/' + net.uid, true);
    sfx('pop');
    const r = await net.tx('baby', cur => {
      cur = cur || { stage: 'none' };
      if (cur.stage && cur.stage !== 'none') return undefined;
      const n = Object.keys(cur.wish || {}).length;
      if (n >= 2 || net.offline) return { stage: 'pregnant', start: now(), wish: cur.wish };
      return undefined;
    });
    wishBusy = false;
    if (r.committed) { sfx('party'); ctx.modal(`<div style="text-align:center"><div style="font-size:64px">🤰💕</div><h3 style="margin:4px 0">مبروك! في نونة جاية</h3><p style="color:var(--muted)">النونة هتيجي بعد 3 أيام. جهّزوا أوضتها ودلّعوا بعض لحد ما تيجي ❤️</p></div>`); }
    else ctx.toast('وافقت ✅ مستني حبيبك يوافق هو كمان 💕');
  }
  // لو التاني وافق والأولاني كان وافق قبل كده
  net.on('baby/wish', w => {
    if (!w || b.stage !== 'none' && b.stage) return;
    if (Object.keys(w).length >= 2) net.tx('baby', cur => { cur = cur || {}; if (cur.stage && cur.stage !== 'none') return undefined; return { stage: 'pregnant', start: now(), wish: w }; })
      .then(r => { if (r.committed) sfx('party'); });
  });

  let shown = true;
  function setVisible(v) { shown = v; if (ent) { ent.char.root.visible = v; ent.tag.el.classList.toggle('hide', !v); } }
  return { update: dt => shown && update(dt), act, crib, panel, setVisible, get stage() { return b.stage; } };
}
