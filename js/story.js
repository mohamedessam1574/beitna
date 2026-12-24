// 💕 قصة حبكم: من التعارف لحد الفرح
import * as THREE from 'three';
import { initWedding, STEP_H, SEAT_H } from './wedding.js?v=175';

export const STAGES = [
  { id: 'meet', name: 'التعارف', ic: '👋', goals: [
    { k: 'chat', t: 'ابعتوا لبعض 10 رسايل في الشات', n: 10, ic: '💬' },
    { k: 'hug', t: 'احضنوا بعض 3 مرات', n: 3, ic: '🤗' },
    { k: 'sofa', t: 'اقعدوا اتفرجوا على التلفزيون سوا', n: 1, ic: '📺' },
  ] },
  { id: 'date', name: 'أول خروجة', ic: '🌹', goals: [
    { k: 'trip', t: 'اخرجوا خروجة بالعربية سوا', n: 1, ic: '🚗' },
    { k: 'game', t: 'العبوا 3 ألعاب ضد بعض', n: 3, ic: '🎮' },
    { k: 'tasks', t: 'خلّصوا 5 مهام يومية', n: 5, ic: '📋' },
  ] },
  { id: 'love', name: 'الحب', ic: '❤️', goals: [
    { k: 'voice', t: 'ابعتوا لبعض رسالة صوتية', n: 1, ic: '🎤' },
    { k: 'dine', t: 'اتعشّوا سوا على السفرة', n: 1, ic: '🍽️' },
    { k: 'lovep', t: 'وصّلوا الحب لـ 40%', n: 40, ic: '💗' },
  ] },
  { id: 'engage', name: 'الخطوبة', ic: '💍', goals: [
    { k: 'ring', t: 'اشتروا الدبلة', n: 1, ic: '💍', buy: 200 },
    { k: 'propose', t: 'اطلب الإيد قدام الكل 😍', n: 1, ic: '💐' },
  ] },
  { id: 'prep', name: 'تجهيز الفرح', ic: '🎀', goals: [
    { k: 'save', t: 'حوّشوا 400 ج في حصّالة الفرح', n: 400, ic: '🐷' },
    { k: 'decor', t: 'جهّزوا عش الزوجية (غيّروا حاجة في تعديل البيت 🏗️)', n: 1, ic: '🏠' },
  ] },
  { id: 'wedding', name: 'الفرح', ic: '👰', goals: [
    { k: 'wed', t: 'اعملوا الفرح 🎉 (انتوا الاتنين لازم تكونوا موجودين)', n: 1, ic: '🎊' },
  ] },
];
const WED_STEPS = [
  { k: 'zaffa', ic: '🥁', t: 'الزفة' }, { k: 'dance', ic: '💃', t: 'الرقصة' },
  { k: 'cake', ic: '🎂', t: 'التورتة' }, { k: 'photo', ic: '📸', t: 'صورة الفرح' },
];

export function initStory(ctx) {
  const { scene, net, $, toast, sfx } = ctx;
  let hidden = [], st = { stage: 0, c: {} }, loaded = false, deco = null, guests = [], fw = [], wedBar = null, seenSteps = {}, extras = [];

  const val = g => g.k === 'lovep' ? Math.round(ctx.eco().love || 0) : (st.c[g.k] || 0);
  const goalDone = g => val(g) >= g.n;
  const cur = () => STAGES[st.stage];
  const married = () => st.stage >= STAGES.length;

  net.on('story', v => {
    const old = st.stage;
    st = { stage: 0, c: {}, ...(v || {}) }; st.c = st.c || {};
    if (loaded && st.stage > old) celebrate(old);
    loaded = true;
    refresh(); check(); syncWedding();
  });

  /* ---------- العدّادات ---------- */
  function count(k, n = 1) {
    const s = cur(); if (!s || !s.goals.some(g => g.k === k) || goalDone(s.goals.find(g => g.k === k))) return;
    net.tx('story/c/' + k, x => (x || 0) + n).then(() => {
      const g = cur()?.goals.find(g => g.k === k);
      if (g && goalDone(g)) { toast(`💕 قصتكم: ${g.ic} ${g.t} ✅`, 3000); sfx('success'); }
    });
  }
  const flag = k => { if (!(st.c[k] >= 1)) count(k); };
  function check() {
    const s = cur(); if (!s || !loaded) return;
    if (s.goals.every(goalDone)) net.tx('story/stage', x => (x || 0) === st.stage ? st.stage + 1 : undefined);
  }

  function celebrate(prev) {
    const done = STAGES[prev], next = STAGES[prev + 1];
    sfx('win'); fireworks(6);
    ctx.reward({ coins: 60 + prev * 40, xp: 80, love: 6 });
    net.tx('album/story_' + done.id, x => x ? undefined : { text: `${done.ic} خلّصنا مرحلة ${done.name}`, t: net.now() });
    ctx.modal(`<div style="text-align:center"><div style="font-size:64px">${done.ic}</div><h3 style="margin:4px 0">خلّصتوا مرحلة «${done.name}»! 🎉</h3>
      <p style="color:var(--muted)">+${60 + prev * 40} ج هدية</p>
      ${next ? `<p style="font-weight:800">المرحلة الجاية: ${next.ic} ${next.name}</p>` : `<p style="font-weight:800">💍 مبروك يا عرسان! انتوا رسمي متجوزين ❤️</p>`}
      <button class="btn primary" id="stGo">يلا نكمّل 💕</button></div>`);
    $('stGo').onclick = () => { $('modal').classList.add('hide'); panel(); };
  }

  /* ---------- الشاشة ---------- */
  function card() {
    if (married()) {
      const d = Math.max(0, Math.floor((net.now() - (st.married || net.now())) / 864e5));
      return `<div class="stcard" data-story><b>💍 متجوزين ${d ? `من ${d} يوم` : 'النهاردة'} ❤️</b><small>شوفوا قصتكم من الأول للآخر</small></div>`;
    }
    const s = cur(), n = s.goals.filter(goalDone).length;
    return `<div class="stcard" data-story><b>💕 قصتكم: ${s.ic} ${s.name}</b><small>المرحلة ${st.stage + 1} من ${STAGES.length} · ${n}/${s.goals.length} خلصانة</small><i class="bar"><i style="width:${(st.stage + n / s.goals.length) / STAGES.length * 100}%"></i></i></div>`;
  }
  function panel() {
    const p = ctx.partner(), pn = p?.data?.name || 'حبيبك';
    const road = `<div class="stroad">${STAGES.map((s, i) => `<span class="${i < st.stage ? 'ok' : i === st.stage ? 'now' : ''}">${s.ic}<small>${s.name}</small></span>`).join('<i></i>')}<i></i><span class="${married() ? 'ok' : ''}">💑<small>متجوزين</small></span></div>`;
    let html = road;
    if (married()) {
      html += `<div style="text-align:center;padding:10px"><div style="font-size:56px">💑</div><h3 style="margin:0">مبروك يا عرسان! ❤️</h3><p style="color:var(--muted)">قصتكم كملت، وكل الذكريات في ألبوم النونة 📸</p></div>`;
    } else {
      const s = cur();
      html += `<h3 style="margin:8px 2px">${s.ic} مرحلة ${s.name}</h3>` + s.goals.map(g => {
        const v = Math.min(val(g), g.n), d = goalDone(g);
        let btn = d ? '✅' : '';
        if (!d && g.k === 'ring') btn = `<button data-st="ring">${g.buy} ج</button>`;
        if (!d && g.k === 'propose') btn = `<button data-st="propose">💍 يلا</button>`;
        if (!d && g.k === 'save') btn = `<button data-st="save">+50 ج</button>`;
        if (!d && g.k === 'decor') btn = `<button data-st="decor">🏗️</button>`;
        if (!d && g.k === 'wed') btn = `<button data-st="wed">🎉 يلا</button>`;
        return `<div class="task ${d ? 'done' : ''}"><span class="ic">${g.ic}</span><span class="tx">${g.k === 'propose' ? (ctx.myG() === 'f' ? `اطلبي إيد ${pn} 😍` : `اطلب إيد ${pn} 😍`) : g.t}${g.n > 1 ? `<small>${v}/${g.n}</small>` : ''}</span>${btn}</div>`;
      }).join('') + `<p style="color:var(--muted);font-size:13px;margin:6px 2px 0">كل مرحلة بتخلصوها بتاخدوا هدية وتتسجل في ألبوم الذكريات 📸</p>`;
    }
    ctx.openPanel('story', '💕 قصتكم', html);
    $('panelBody').querySelectorAll('[data-st]').forEach(b => b.onclick = () => act(b.dataset.st));
  }
  function refresh() { if (!$('panel').classList.contains('hide') && $('panel').dataset.kind === 'story') panel(); ctx.onChange && ctx.onChange(); }

  async function pay(n) {
    const r = await net.tx('eco', c => { c = c || { coins: 0, xp: 0, love: 0 }; if ((c.coins || 0) < n) return undefined; return { ...c, coins: c.coins - n }; });
    if (!r.committed) { toast('الفلوس مش مكفية 😅 خلّصوا مهام عشان تكسبوا'); sfx('fail'); return false; }
    return true;
  }
  async function act(k) {
    sfx('click');
    if (k === 'ring') { if (await pay(200)) { await net.set('story/c/ring', 1); sfx('gift'); toast('اشتريتوا الدبلة 💍✨'); } }
    if (k === 'save') { if (await pay(50)) { count('save', 50); sfx('coin'); toast('+50 ج في حصّالة الفرح 🐷'); } }
    if (k === 'decor') { $('panel').classList.add('hide'); ctx.openBuild(); }
    if (k === 'propose') propose();
    if (k === 'wed') startWedding();
  }

  /* ---------- طلب الإيد ---------- */
  let ringMesh = null;
  function propose() {
    const p = ctx.partnerHere();
    if (!p) { toast(net.offline ? 'محتاج حبيبك يكون أونلاين عشان تطلب إيده 💔' : `لازم ${ctx.partner()?.data?.name || 'حبيبك'} يكون أونلاين وجنبك 💔`); return; }
    $('panel').classList.add('hide');
    const me = ctx.me(), pc = p.char, pp = pc.pose ? { x: pc.pose.backX, z: pc.pose.backZ } : pc.pos;
    const dx = me.pos.x - pp.x, dz = me.pos.z - pp.z, L = Math.hypot(dx, dz) || 1;
    ctx.walkTo(pp.x + dx / L * .9, pp.z + dz / L * .9, () => {
      me.face(pp.x, pp.z); me.act('kneel'); me.tag.emo.textContent = '💍';
      ctx.publish({ act: 'kneel', face: [pp.x, pp.z] });
      showRing(me); sfx('gift');
      ctx.bubble(me, ctx.myG() === 'f' ? 'تتجوزني؟ 💍🥺' : 'تتجوزيني؟ 💍🥺');
      net.event(p.uid, { type: 'propose', name: ctx.myName(), g: ctx.myG() });
      toast('مستني الرد… 🤞', 4000);
    });
  }
  function showRing(ch) {
    if (ringMesh) scene.remove(ringMesh);
    const g = wd.ringBox(); g.visible = false;   // علبة بحجمها الحقيقي في إيده (نسخة 152)
    g.userData.ch = ch; g.userData.t = 0; scene.add(g); ringMesh = g;
    setTimeout(() => { if (ringMesh === g) { scene.remove(g); ringMesh = null; } }, 14000);
  }
  function onEvent(ev) {
    if (ev.type === 'propose') {
      sfx('gift'); const p = ctx.partner(); if (p) showRing(p.char);
      ctx.modal(`<div style="text-align:center"><div style="font-size:64px">💍</div><h3 style="margin:4px 0">${esc(ev.name)} ${ev.g === 'f' ? 'بتطلب' : 'بيطلب'} إيدك! 🥺</h3>
        <p style="color:var(--muted)">${ev.g === 'f' ? 'تتجوزها؟' : 'تتجوزيه؟'} 💕</p>
        <button class="btn primary" id="pYes">😍 موافقة!</button><button class="btn" id="pNo" style="margin-top:8px">🤔 لسه هفكّر</button></div>`);
      $('modalClose').classList.add('hide');
      const p2 = ctx.partner();
      $('pYes').onclick = async () => {
        $('modal').classList.add('hide'); $('modalClose').classList.remove('hide');
        await net.set('story/c/propose', 1);
        if (p2) net.event(p2.uid, { type: 'proposeYes', name: ctx.myName() });
        engaged();
      };
      $('pNo').onclick = () => {
        $('modal').classList.add('hide'); $('modalClose').classList.remove('hide');
        if (p2) net.event(p2.uid, { type: 'proposeNo', name: ctx.myName() });
        ctx.bubble(ctx.me(), 'هفكّر 🤭'); sfx('giggle');
      };
      return true;
    }
    if (ev.type === 'proposeYes') { engaged(); toast(`${esc(ev.name)} وافقت/وافق! 😍💍`, 3500); return true; }
    if (ev.type === 'proposeNo') { ctx.bubble(ctx.me(), '😅💔'); toast(`${ev.name} قال/قالت هفكّر 🤭 حاول تاني بعد شوية`, 3500); sfx('fail'); ctx.me().act('idle'); ctx.publish({ act: null }); return true; }
    return false;
  }
  function engaged() {
    sfx('zaghrouta'); setTimeout(() => sfx('win'), 900); fireworks(8);
    ctx.flyEmoji(ctx.me(), '💍'); setTimeout(() => ctx.flyEmoji(ctx.me(), '❤️'), 500);
    ctx.me().act('idle'); ctx.me().tag.emo.textContent = '💍'; ctx.publish({ act: null });
    net.tx('album/engaged', x => x ? undefined : { text: '💍 اتخطبنا!! أحلى يوم', t: net.now() });
    ctx.reward({ love: 10, xp: 60 });
    toast('💍 مبروووك الخطوبة!! 🎉', 3500);
  }

  /* ---------- الفرح ---------- */
  function startWedding() {
    const p = ctx.partnerHere();
    if (!net.offline && !p) { toast(`الفرح لازم انتوا الاتنين تكونوا موجودين في البيت 💑`); return; }
    if (ctx.place() !== 'home') { toast('الفرح هيبقى في جنينة البيت 🏠 ارجعوا الأول'); return; }
    $('panel').classList.add('hide');
    net.set('story/wed', { t: net.now(), by: net.uid, steps: {} });
  }
  function syncWedding() {
    const w = st.wed, live = w && !married() && ctx.place() === 'home';
    if (live && !deco) buildDeco();
    if (!live && deco && !st.wed) removeDeco();
    if (!live) { wedBar && wedBar.classList.add('hide'); if (married() && deco && !st._keep) setTimeout(removeDeco, 25000), st._keep = 1; return; }
    showBar();
    WED_STEPS.forEach(s => { if (w.steps?.[s.k] && !seenSteps[s.k]) { seenSteps[s.k] = 1; playStep(s.k, Math.abs(net.now() - (w.steps[s.k] || 0)) < 60000); } });
    if (WED_STEPS.every(s => w.steps?.[s.k])) {
      net.tx('story/c/wed', x => x ? undefined : 1);
      net.tx('story/married', x => x ? undefined : net.now());
      setTimeout(() => { fireworks(20); sfx('zaghrouta'); }, 2500);
    }
  }
  function showBar() {
    if (!wedBar) {
      wedBar = document.createElement('div'); wedBar.className = 'wedbar';
      document.body.appendChild(wedBar);
      wedBar.onclick = e => { const b = e.target.closest('[data-w]'); if (!b || b.disabled) return; net.set('story/wed/steps/' + b.dataset.w, net.now()); };
    }
    const w = st.wed || {}; let nextOpen = true;
    wedBar.innerHTML = `<b>🎊 الفرح</b><div>${WED_STEPS.map(s => { const d = w.steps?.[s.k]; const en = !d && nextOpen; if (!d) nextOpen = false; return `<button data-w="${s.k}" class="${d ? 'done' : ''}" ${en ? '' : 'disabled'}>${s.ic}<small>${s.t}</small></button>`; }).join('')}</div>`;
    wedBar.classList.remove('hide');
  }
  const KOSHA = { x: 5, z: 10.2 };
  const wd = initWedding({ ...ctx, sliced: () => sliceCake() });
  // ندوّر على حتة فاضية في الجنينة للفرح
  function findSpot() {
    const gr = ctx.world.grid; let best = null, bd = 1e9;
    if (gr) for (let x = -11; x <= 11; x += .5) for (let z = 8; z <= 11.5; z += .5) {
      if (!gr.rectFree(x, z + 2.6, 5, 7.2, 0, 0)) continue;
      const d = (x - 4) ** 2 + (z - 10) ** 2; if (d < bd) { bd = d; best = { x, z }; }
    }
    if (best) Object.assign(KOSHA, best);
  }
  function buildDeco() {
    findSpot();
    // نشيل أي حاجة صغيرة واقفة في مكان الفرح لحد ما يخلص
    hidden = [];
    ctx.world.root.children.forEach(o => {
      if (!o.visible || o.userData.floor) return;
      const p = o.position;
      if (Math.abs(p.x - KOSHA.x) < 3.4 && p.z > KOSHA.z - 1.6 && p.z < KOSHA.z + 6.4 && p.y < 3) { o.visible = false; hidden.push(o); }
    });
    const { M, box, cyl, sph } = ctx.world;
    const g = new THREE.Group(); deco = g; scene.add(g);
    const red = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 5.2), new THREE.MeshStandardMaterial({ color: '#b3242f', roughness: .9 }));
    red.rotation.x = -Math.PI / 2; red.position.set(KOSHA.x, .04, KOSHA.z + 3.2); g.add(red);
    // الكوشة
    const white = M('#ffffff'), gold = M('#e8c25a', { metalness: .6, roughness: .3 });
    box(g, 4, STEP_H, 1.6, white, KOSHA.x, 0, KOSHA.z - .3, false);
    [-1.7, 1.7].forEach(dx => cyl(g, .07, .07, 2.8, gold, KOSHA.x + dx, 0, KOSHA.z - .8, 10));
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.7, .09, 8, 30, Math.PI), gold); arc.position.set(KOSHA.x, 2.8, KOSHA.z - .8); g.add(arc);
    const fl = ['#ff8fb1', '#ffffff', '#ffd1dc', '#ff5a7a'];
    for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI; sph(g, .13, M(fl[i % 4]), KOSHA.x + Math.cos(a) * 1.7, 2.8 + Math.sin(a) * 1.7 - .13, KOSHA.z - .8); }
    // كراسي العرسان
const seats = new THREE.Group(); g.add(seats);
    [-.5, .5].forEach(dx => { const x = KOSHA.x + dx, z = KOSHA.z - .5, h = SEAT_H - STEP_H; box(seats, .6, h - .08, .5, gold, x, STEP_H, z, false); box(seats, .54, .08, .5, white, x, SEAT_H - .08, z, false); box(seats, .6, .78, .08, white, x, SEAT_H, z - .29, false); box(seats, .66, .06, .1, gold, x, SEAT_H + .78, z - .29, false); });
    // التورتة
    box(g, .9, .75, .6, white, KOSHA.x + 2.6, 0, KOSHA.z + .3, false);
    const cake = new THREE.Group(); cake.position.set(KOSHA.x + 2.6, .75, KOSHA.z + .3); g.add(cake);
    let top = null;
    [[.24, .18], [.18, .16], [.12, .14]].reduce((y, [r, h], i) => { const c = cyl(cake, r, r, h, M('#fff6ec'), 0, y, 0, 24); if (i === 2) top = c || cake.children[cake.children.length - 1]; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; sph(cake, .014, M(k % 2 ? '#ff8fb1' : '#ffffff'), Math.cos(a) * r, y + h, Math.sin(a) * r); } return y + h; }, 0);
    deco.top = top;
    deco.cake = cake;
    // كراسي المعازيم
    for (let r = 0; r < 3; r++) [-1, 1].forEach(sd => { for (let k = 0; k < 2; k++) { const x = KOSHA.x + sd * (1.3 + k * .7), z = KOSHA.z + 2.4 + r * 1.2; box(g, .5, .45, .5, white, x, 0, z, false); box(g, .5, .5, .07, white, x, .45, z + .22, false); } });
    // لمبات
    const cols = ['#ffd24a', '#ff8fe0', '#5ad1ff', '#ffffff'];
    deco.bulbs = [];
    for (let i = 0; i < 30; i++) { const t = i / 29, x = KOSHA.x - 3 + t * 6, y = 2.6 + Math.sin(t * Math.PI) * .5; const b = sph(g, .06, new THREE.MeshStandardMaterial({ color: cols[i % 4], emissive: cols[i % 4], emissiveIntensity: .8 }), x, y, KOSHA.z + 5.5); deco.bulbs.push(b); }
    [-3, 3].forEach(dx => cyl(g, .05, .05, 3.1, M('#555'), KOSHA.x + dx, 0, KOSHA.z + 5.5, 8));
    // المعازيم
    const G = ctx.Character, models = ctx.models;
    if (G) for (let i = 0; i < 6; i++) {
      const gg = i % 2 ? 'f' : 'm', list = models[gg], ch = new G({ g: gg, look: { model: list[(i * 3 + 1) % list.length] } });
      const sd = i < 3 ? -1 : 1, k = i % 3;
      const gx = KOSHA.x + sd * (1.3 + (k % 2) * .7), gz = KOSHA.z + 2.4 + k * 1.2;
      ch.look.outfit = gg === 'f' ? (k ? 'evening' : 'abaya') : (k === 1 ? 'out' : 'suit'); ch.applyOutfit && ch.applyOutfit(true);
      ch.place(gx, gz - .52, Math.PI); ch._gs = Object.defineProperty({ ax: gx, az: gz - .52, px: gx, pz: gz, py: .45, ry: Math.PI }, 'obj', { value: g });
      ch.mode = 'idle'; scene.add(ch.root); guests.push(ch);
    }
    const chairs = []; for (let r = 0; r < 3; r++) [-1, 1].forEach(sd => { for (let k = 0; k < 2; k++) chairs.push([KOSHA.x + sd * (1.3 + k * .7), KOSHA.z + 2.4 + r * 1.2]); });
    wd.open(KOSHA, { seats, cake, guests, chairs });
    ctx.setFocus && ctx.setFocus(KOSHA.x, KOSHA.z + 1.5);
    toast('🎊 الفرح بدأ! دوسوا على الزراير اللي تحت بالترتيب', 4000); sfx('party');
  }
  // التورتة اتقطع منها حتة من الدور اللي فوق
  function sliceCake() {
    if (!deco || !deco.top) return; const r = .12, h = .14, a = .5;
    deco.top.geometry = new THREE.CylinderGeometry(r, r, h, 24, 1, false, a / 2, Math.PI * 2 - a);
    const inn = new THREE.MeshStandardMaterial({ color: '#c98a4b', roughness: .95, side: THREE.DoubleSide });
    [a / 2, -a / 2].forEach(q => { const p = new THREE.Mesh(new THREE.PlaneGeometry(r, h), inn); p.position.set(Math.sin(q) * r / 2, 0, Math.cos(q) * r / 2); p.rotation.y = q - Math.PI / 2; deco.top.add(p); });
    sfx('party'); ctx.flyEmoji(ctx.me(), '🎂'); toast('🎂 قطعتوا التورتة! بالهنا 😋', 3000);
  }
  function removeDeco() {
    if (!deco) return; wd.close(); scene.remove(deco); deco = null; hidden.forEach(o => (o.visible = true)); hidden = [];
    guests.forEach(c => scene.remove(c.root)); guests = []; extras.forEach(e => e.parent && e.parent.remove(e)); extras = [];
    seenSteps = {}; wedBar && wedBar.classList.add('hide');
  }
  function dressUp(ch, g) {
    if (!ch || !ch.head || ch.userData_wed || ch.real) return; ch.userData_wed = 1;
    let o;
    if (g === 'f') {
      o = new THREE.Mesh(new THREE.ConeGeometry(.32, .9, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .75, side: THREE.DoubleSide }));
      o.position.set(0, -.1, -.12); o.rotation.x = .25;
      const crown = new THREE.Mesh(new THREE.TorusGeometry(.16, .025, 8, 20), new THREE.MeshStandardMaterial({ color: '#f2c14e', metalness: .8, roughness: .2 }));
      crown.rotation.x = Math.PI / 2; crown.position.y = .28; o.add(crown);
    } else {
      o = new THREE.Group();
      [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.ConeGeometry(.06, .1, 4), new THREE.MeshStandardMaterial({ color: '#111' })); w.rotation.z = s * Math.PI / 2; w.position.x = s * .05; o.add(w); });
      o.position.set(0, -.2, .14);
    }
    ch.head.add(o); extras.push(o);
  }
  function playStep(k, fresh) {
    const me = ctx.me(), p = ctx.partner(), mg = ctx.myG();
    dressUp(me, mg); if (p) dressUp(p.char, p.data?.g);
    if (!fresh) return;
    if (k === 'zaffa') {
      sfx('zaffa'); setTimeout(() => sfx('zaghrouta'), 2200);
      wd.zaffa();
      toast('🥁 الزفّة! العرسان داخلين 👰🤵', 3000);
    }
    if (k === 'dance') {
      wd.dance();
      sfx('guitar'); toast('💃 الرقصة السلو 🕺❤️', 3000);
      ctx.flyEmoji(me, '💕');
    }
    if (k === 'cake') {
      wd.cut();
    }
    if (k === 'photo') {
      wd.photo(() => { const f = document.createElement('div'); f.className = 'flash'; document.body.appendChild(f); sfx('click'); setTimeout(() => f.remove(), 700); });
      net.tx('album/wedding', x => x ? undefined : { text: '👰🤵 صورة فرحنا ❤️ أحلى يوم في حياتنا', t: net.now() });
      toast('📸 صورة الفرح اتحطت في الألبوم ❤️', 3000);
    }
  }

  /* ---------- ألعاب نارية ---------- */
  const fwGeo = new THREE.SphereGeometry(.07, 6, 4);
  function fireworks(n) {
    const me = ctx.me(); const cx = me ? me.pos.x : 0, cz = me ? me.pos.z : 8;
    for (let i = 0; i < n; i++) setTimeout(() => {
      const col = new THREE.Color().setHSL(Math.random(), 1, .6);
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true });
      const c = new THREE.Vector3(cx + (Math.random() - .5) * 10, 7 + Math.random() * 4, cz - 3 + (Math.random() - .5) * 6);
      const parts = [];
      for (let k = 0; k < 26; k++) { const m = new THREE.Mesh(fwGeo, mat); m.position.copy(c); scene.add(m); const v = new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(3 + Math.random() * 2); parts.push({ m, v }); }
      fw.push({ parts, mat, t: 0 }); sfx('boom');
    }, i * 380);
  }
  function update(dt, t) {
    for (let i = fw.length - 1; i >= 0; i--) {
      const f = fw[i]; f.t += dt;
      f.parts.forEach(p => { p.v.y -= 3 * dt; p.v.multiplyScalar(1 - dt * .8); p.m.position.addScaledVector(p.v, dt); });
      f.mat.opacity = Math.max(0, 1 - f.t / 1.6);
      if (f.t > 1.6) { f.parts.forEach(p => scene.remove(p.m)); f.mat.dispose(); fw.splice(i, 1); }
    }
    if (ringMesh) {
      const ch = ringMesh.userData.ch; ringMesh.userData.t += dt;
      const o = ctx.partner(); if (ch) wd.proposal(ch, ch === ctx.me() ? o && o.char : ctx.me(), ringMesh, dt, t);
    }
    if (deco) {
      deco.bulbs.forEach((b, i) => { b.material.emissiveIntensity = .4 + Math.abs(Math.sin(t * 3 + i)) * .8; });
      guests.forEach(c => c.update(dt));
      wd.update(dt, t);
    }
  }
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  return { busy: () => !!(wd && wd.on), count, flag, check, card, panel, onEvent, update, onPlace: syncWedding, get married() { return married(); } };
}
