// 🙈 استغماية في البيت + 👻 ليلة رعب
import * as THREE from 'three';

const SPOTS = [
  ['sofa', 'ورا الكنبة 🛋️'], ['wardrobe', 'في الدولاب 👕'], ['bed', 'جنب السرير 🛏️'], ['shower', 'في الدُش 🚿'],
  ['fridge', 'جنب التلاجة 🧊'], ['washer', 'ورا الغسالة 🧺'], ['crib', 'في أوضة النونة 👶'], ['bench', 'في الجنينة 🌳'],
  ['clothes', 'ورا حبل الغسيل 👕'], ['armchair', 'ورا الفوتيه 🪑'], ['table', 'تحت السفرة 🍽️'], ['toilet', 'في الحمام 🚽'],
];
const HIDE_T = 25, SEEK_T = 75, HORROR_T = 100, GHOSTS = 16;
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function initFun(ctx) {
  const { scene, net, $, toast, sfx, world } = ctx;
  const uid = () => net.uid || 'me';
  let hs = null, hsBot = false, beatT = 0, lastHint = '', ended = {};
  let hr = null, ghosts = [], scared = 0, caughtLocal = {}, horrorEnded = {};

  /* ---------- شاشة صغيرة فوق ---------- */
  const bar = document.createElement('div'); bar.className = 'funbar hide'; document.body.appendChild(bar);
  const blind = document.createElement('div'); blind.className = 'blind hide'; document.body.appendChild(blind);
  const scare = document.createElement('div'); scare.className = 'jumpscare hide'; scare.innerHTML = '<div>👻</div>'; document.body.appendChild(scare);

  const spotPos = id => { const it = world.items[id]; if (!it) return null; const s = it.spots?.[0]; return s ? { x: s.ax, z: s.az } : { x: it.x, z: it.z }; };
  const left = (t0, d) => Math.max(0, d - (net.now() - t0) / 1000);

  /* =================== 🙈 الاستغماية =================== */
  function hsMenu() {
    if (ctx.place() !== 'home') { toast('الاستغماية في البيت بس 🏠'); return; }
    const p = ctx.partnerHere();
    if (!p) {
      ctx.modal(`<div style="text-align:center"><div style="font-size:54px">🙈</div><h3 style="margin:4px 0">استغماية مع الكمبيوتر</h3><p style="color:var(--muted)">حبيبك مش أونلاين، فالكمبيوتر هيستخبى في حتة في البيت وإنت تدوّر عليه</p><button class="btn primary" id="hsGo">يلا 🔍</button></div>`);
      $('hsGo').onclick = () => { $('modal').classList.add('hide'); hsBot = true; const r = Math.random(); const sp = SPOTS[(r * SPOTS.length) | 0][0]; setHs({ id: Date.now(), seeker: uid(), hider: 'bot', phase: 'seek', t0: net.now(), spot: sp }); };
      return;
    }
    ctx.modal(`<div style="text-align:center"><div style="font-size:54px">🙈</div><h3 style="margin:4px 0">استغماية مع ${esc(p.data.name)}</h3><p style="color:var(--muted)">واحد يستخبى في حتة في البيت، والتاني يغمّض ${HIDE_T} ثانية وبعدين يدوّر عليه</p>
      <button class="btn primary" id="hsHide">أنا هستخبى 🫣</button><button class="btn" id="hsSeek" style="margin-top:8px">أنا هدوّر 🔍</button></div>`);
    const go = iHide => { $('modal').classList.add('hide'); hsBot = false; net.set('hs', { id: Date.now(), seeker: iHide ? p.uid : uid(), hider: iHide ? uid() : p.uid, phase: 'hide', t0: net.now(), spot: null }); };
    $('hsHide').onclick = () => go(true); $('hsSeek').onclick = () => go(false);
  }
  function setHs(v) { if (hsBot) onHs(v); else net.set('hs', v); }
  function updHs(v) { if (hsBot) onHs({ ...hs, ...v }); else net.update('hs', v); }

  function onHs(v) {
    const prev = hs; hs = v || null;
    if (!hs) { bar.classList.add('hide'); blind.classList.add('hide'); unhide(); return; }
    if (hs.seeker !== uid() && hs.hider !== uid()) { hs = null; return; }
    if (!prev || prev.id !== hs.id) {
      sfx('pop');
      if (hs.hider === uid()) { toast('🫣 استخبى بسرعة! اختار مكان', 3000); hideMenu(); }
      else if (hs.phase === 'hide') toast('🙈 غمّض عينك…', 2500);
      else toast('🔍 دوّر عليه! كل ما تقرّب قلبك هيدق أسرع 💓', 3500);
    }
    if (hs.phase === 'end' && !ended[hs.id]) { ended[hs.id] = 1; endHs(); }
  }
  function hideMenu() {
    ctx.openPanel('hs', '🫣 استخبى فين؟', `<p style="color:var(--muted);margin:0 2px 8px">اختار مكان وشخصيتك هتجري تستخبى فيه. ${esc(ctx.partner()?.data?.name || '')} مش شايفك دلوقتي 😉</p><div class="hsgrid">${SPOTS.filter(([id]) => world.items[id]).map(([id, n]) => `<button data-sp="${id}">${n}</button>`).join('')}</div>`);
    $('panelBody').querySelectorAll('[data-sp]').forEach(b => b.onclick = () => {
      const id = b.dataset.sp, p = spotPos(id); $('panel').classList.add('hide');
      ctx.walkTo(p.x, p.z, () => { ctx.me().act('idle'); ctx.publish({ act: 'hide', obj: null }); updHs({ spot: id }); toast(`استخبيت ${SPOTS.find(s => s[0] === id)[1]} 🤫 متتحركش!`, 3000); sfx('pop'); });
    });
  }
  function endHs() {
    const iWon = hs.winner === uid(), bot = hs.hider === 'bot';
    if (iWon) { sfx('win'); ctx.reward({ coins: 40, xp: 30, love: 3 }); } else sfx('fail');
    const sp = SPOTS.find(s => s[0] === hs.spot)?.[1] || '';
    ctx.modal(`<div style="text-align:center"><div style="font-size:60px">${hs.found ? '😂' : '🫣'}</div><h3 style="margin:4px 0">${hs.found ? (hs.seeker === uid() ? 'لقيته!! 🎉' : 'اتمسكت 😅') : (hs.hider === uid() ? 'محدش لقاك! 😎' : 'ملقيتهوش 😭')}</h3>
      <p style="color:var(--muted)">كان مستخبي ${sp}</p><p style="font-weight:800">${iWon ? '+40 ج ليك 🏆' : bot ? 'المرة الجاية 💪' : ''}</p>
      <button class="btn primary" id="hsAgain">${bot ? 'العب تاني 🔁' : 'نبدّل الأدوار 🔁'}</button></div>`);
    const again = () => {
      $('modal').classList.add('hide');
      if (bot) { hsBot = true; onHs(null); setHs({ id: Date.now(), seeker: uid(), hider: 'bot', phase: 'seek', t0: net.now(), spot: SPOTS[(Math.random() * SPOTS.length) | 0][0] }); return; }
      const p = ctx.partner(); if (!p) return;
      net.set('hs', { id: Date.now(), seeker: hs.hider, hider: hs.seeker, phase: 'hide', t0: net.now(), spot: null });
    };
    $('hsAgain').onclick = again;
    setTimeout(() => { if (hs && hs.phase === 'end') { if (hsBot) onHs(null); else if (hs.seeker === uid()) net.set('hs', null); } }, 9000);
    unhide();
  }
  function unhide() {
    const p = ctx.partner(); if (p && p.char) { p.char.root.visible = true; p.char.root.userData.hideTag = false; }
  }
  function hsTick(dt) {
    if (!hs) return;
    const iSeek = hs.seeker === uid(), me = ctx.me();
    if (hs.phase === 'hide') {
      const l = left(hs.t0, HIDE_T);
      bar.classList.remove('hide');
      bar.innerHTML = iSeek ? `🙈 غمّض… ${Math.ceil(l)}` : `🫣 استخبى! ${Math.ceil(l)}`;
      blind.classList.toggle('hide', !iSeek);
      if (iSeek) blind.innerHTML = `<div><div style="font-size:70px">🙈</div><b>${Math.ceil(l)}</b><span>غمّض عينك… ${esc(ctx.partner()?.data?.name || '')} بيستخبى</span></div>`;
      if (l <= 0 && (hs.hider === uid() || (iSeek && l <= -3))) {
        let spot = hs.spot;
        if (!spot) { spot = SPOTS[(Math.random() * SPOTS.length) | 0][0]; if (hs.hider === uid()) { const p = spotPos(spot); me.place(p.x, p.z, me.yaw); ctx.publish({ act: 'hide' }); $('panel').classList.add('hide'); } }
        updHs({ phase: 'seek', t0: net.now(), spot });
      }
      return;
    }
    blind.classList.add('hide');
    if (hs.phase !== 'seek') return;
    const l = left(hs.t0, SEEK_T);
    // الشخص المستخبي ميبانش عند اللي بيدوّر
    if (iSeek && hs.hider !== 'bot') { const p = ctx.partner(); if (p && p.char) { p.char.root.visible = false; p.char.root.userData.hideTag = true; } }
    if (iSeek) {
      const sp = spotPos(hs.spot), d = sp ? Math.hypot(me.pos.x - sp.x, me.pos.z - sp.z) : 99;
      const hint = d < 2.5 ? '🔥🔥 سخن نار!' : d < 5 ? '🔥 سخن' : d < 9 ? '😐 دافي' : '🧊 بارد';
      bar.classList.remove('hide'); bar.innerHTML = `🔍 دوّر! ${Math.ceil(l)} ثانية · ${hint}`;
      if (hint !== lastHint && d < 5) sfx('tick'); lastHint = hint;
      if ((beatT -= dt) <= 0) { beatT = Math.max(.25, Math.min(1.6, d / 5)); if (d < 9) { sfx('tick'); if (navigator.vibrate && d < 2.5) try { navigator.vibrate(30); } catch { } } }
      if (d < 1.4) { sfx('scream'); updHs({ phase: 'end', found: true, winner: uid() }); }
      else if (l <= 0) updHs({ phase: 'end', found: false, winner: hs.hider });
    } else {
      const p = ctx.partner(), sp = spotPos(hs.spot);
      const d = p && sp ? Math.hypot(p.char.pos.x - sp.x, p.char.pos.z - sp.z) : 99;
      bar.classList.remove('hide'); bar.innerHTML = `🤫 متتحركش! ${Math.ceil(l)} ثانية${d < 4 ? ' · قرّب منك 😱' : ''}`;
    }
  }

  /* =================== 👻 ليلة الرعب =================== */
  const flash = new THREE.SpotLight('#fff4d6', 0, 16, .55, .45, 1.2); scene.add(flash, flash.target);
  const gGeo = (() => {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: '#f4f6ff', emissive: '#9fb4ff', emissiveIntensity: .55, transparent: true, opacity: .88, roughness: .6 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(.38, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat); head.position.y = 1.2; g.add(head);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.38, .5, 1, 16, 1, true), mat); body.position.y = .7; g.add(body);
    const eye = new THREE.MeshBasicMaterial({ color: '#111' });
    [-.12, .12].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), eye); e.scale.y = 1.6; e.position.set(x, 1.32, .33); g.add(e); });
    const mo = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), eye); mo.scale.set(1, 1.5, .5); mo.position.set(0, 1.1, .36); g.add(mo);
    return g;
  })();
  function ghostPlan(seed, i) {
    const r = rnd(seed * 13 + i * 101);
    const a = r() * Math.PI * 2, sx = Math.cos(a) * 15, sz = 3 + Math.sin(a) * 13;
    const pts = [[sx, sz]]; for (let k = 0; k < 4; k++) pts.push([-7 + r() * 14, -5 + r() * 11 + (r() < .3 ? 6 : 0)]);
    return { born: 4 + i * (HORROR_T - 20) / GHOSTS + r() * 2, life: 22, pts, sp: 1.1 + r() * .7 };
  }
  function ghostPos(gp, t) {
    let d = (t - gp.born) * gp.sp;
    for (let k = 0; k < gp.pts.length - 1; k++) {
      const [x0, z0] = gp.pts[k], [x1, z1] = gp.pts[k + 1], L = Math.hypot(x1 - x0, z1 - z0);
      if (d <= L) return [x0 + (x1 - x0) * d / L, z0 + (z1 - z0) * d / L, Math.atan2(x1 - x0, z1 - z0)];
      d -= L;
    }
    const [x, z] = gp.pts[gp.pts.length - 1]; return [x, z, 0];
  }
  function horrorMenu() {
    if (ctx.place() !== 'home') { toast('ليلة الرعب في البيت بس 🏠'); return; }
    ctx.modal(`<div style="text-align:center"><div style="font-size:60px">👻</div><h3 style="margin:4px 0">ليلة الرعب</h3>
      <p style="color:var(--muted)">النور هيقطع وأشباح هتدخل البيت 😱 معاكم كشافات، دوسوا على أي شبح قريب منكم عشان تصطادوه قبل ما يوصلكم. صيدوا ${Math.round(GHOSTS * .7)} شبح عشان تكسبوا!</p>
      <button class="btn primary" id="hrGo">لو قلبك جامد يلا 😈</button></div>`);
    $('hrGo').onclick = () => { $('modal').classList.add('hide'); net.set('horror', { t0: net.now(), seed: (Math.random() * 1e6) | 0, by: uid(), caught: {} }); };
  }
  function onHorror(v) {
    const was = !!hr; hr = v || null;
    if (hr && !was) startHorror();
    if (!hr && was) stopHorror();
  }
  function startHorror() {
    ghosts.forEach(g => scene.remove(g.obj)); ghosts = [];
    for (let i = 0; i < GHOSTS; i++) { const o = gGeo.clone(); o.visible = false; scene.add(o); o.traverse(m => { if (m.isMesh) m.userData.ghost = i; }); ghosts.push({ obj: o, plan: ghostPlan(hr.seed, i), i }); }
    scared = 0; caughtLocal = {};
    ctx.setDark(true); flash.intensity = 30; sfx('thunder'); setTimeout(() => sfx('boo'), 900);
    toast('👻 النور قطع… الأشباح جاية! دوس على أي شبح قريب منك', 4000);
  }
  function stopHorror() {
    ghosts.forEach(g => scene.remove(g.obj)); ghosts = [];
    ctx.setDark(false); flash.intensity = 0; bar.classList.add('hide');
  }
  function caughtCount() { return Object.keys(hr?.caught || {}).length + Object.keys(caughtLocal).filter(k => !(hr?.caught || {})[k]).length; }
  function tapGhost(obj) {
    const i = obj.userData.ghost; if (i == null || !hr) return false;
    const g = ghosts[i], me = ctx.me();
    if (!g || !g.obj.visible) return false;
    const d = Math.hypot(g.obj.position.x - me.pos.x, g.obj.position.z - me.pos.z);
    if (d > 7) { toast('الشبح بعيد 🔦 قرّب منه الأول'); return true; }
    caughtLocal[i] = 1; sfx('squash'); sfx('pop'); ctx.flyEmoji(me, '👻');
    net.update('horror/caught', { [i]: uid() });
    toast(['صدته! 🔦👻', 'هههه هرب منك… لأ صدته 😎', 'شبح كمان 💪'][i % 3], 1200);
    return true;
  }
  function horrorTick(dt, t) {
    if (!hr) return;
    const el = (net.now() - hr.t0) / 1000, me = ctx.me();
    const L = Math.max(0, HORROR_T - el), n = caughtCount(), need = Math.round(GHOSTS * .7);
    bar.classList.remove('hide'); bar.innerHTML = `👻 ${n}/${need} · ⏱️ ${Math.ceil(L)} · 💔 ${scared}`;
    // الكشاف
    if (me) {
      const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw);
      flash.position.set(me.pos.x, 1.4, me.pos.z); flash.target.position.set(me.pos.x + fx * 6, .3, me.pos.z + fz * 6);
      flash.intensity = 30 + Math.sin(t * 23) * (Math.random() < .02 ? 20 : 1);
    }
    ghosts.forEach(g => {
      const gp = g.plan, alive = el > gp.born && el < gp.born + gp.life && !(hr.caught || {})[g.i] && !caughtLocal[g.i];
      g.obj.visible = alive; if (!alive) return;
      const [x, z, yaw] = ghostPos(gp, el);
      g.obj.position.set(x, .2 + Math.sin(t * 2 + g.i) * .15, z); g.obj.rotation.y = yaw;
      if (!g.seen) { g.seen = 1; if (me && Math.hypot(x - me.pos.x, z - me.pos.z) < 12) sfx('boo'); }
      // لو وصلك
      if (me && Math.hypot(x - me.pos.x, z - me.pos.z) < .9 && !g.hit) { g.hit = 1; caughtLocal[g.i] = 1; jump(); }
    });
    if (L <= 0 && !horrorEnded[hr.t0]) {
      horrorEnded[hr.t0] = 1;
      const win = n >= need;
      if (win) { sfx('win'); ctx.reward({ coins: 80, xp: 60, love: 5 }); } else sfx('fail');
      ctx.modal(`<div style="text-align:center"><div style="font-size:60px">${win ? '🏆' : '😱'}</div><h3 style="margin:4px 0">${win ? 'نجيتوا من ليلة الرعب!' : 'الأشباح كسبت 👻'}</h3><p style="color:var(--muted)">صدتوا ${n} شبح · اتخضّيت ${scared} مرة</p>${win ? '<p style="font-weight:800">+80 ج لكل واحد</p>' : ''}</div>`);
      if (hr.by === uid() || net.offline) setTimeout(() => net.set('horror', null), 1500);
      else setTimeout(() => { if (hr) onHorror(null); }, 4000);
    }
  }
  function jump() {
    scared++; sfx('scream'); scare.classList.remove('hide'); scare.classList.remove('go'); void scare.offsetWidth; scare.classList.add('go');
    if (navigator.vibrate) try { navigator.vibrate([100, 50, 200]); } catch { }
    ctx.me().act('scared'); ctx.publish({ act: 'scared' });
    setTimeout(() => { scare.classList.add('hide'); ctx.me().act('idle'); ctx.publish({ act: null }); }, 1200);
  }

  function listen() { net.on('hs', v => { if (!hsBot) onHs(v); }); net.on('horror', onHorror); }
  function update(dt, t) { hsTick(dt); horrorTick(dt, t); }
  const ghostMeshes = () => { const a = []; ghosts.forEach(g => g.obj.visible && g.obj.traverse(m => m.isMesh && a.push(m))); return a; };
  return { listen, update, hsMenu, horrorMenu, tapGhost, ghostMeshes, get horror() { return !!hr; }, get busy() { return !!hs || !!hr; } };
}
