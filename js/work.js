// 💼 الشغل (نسخة 142): الصبح تلبس بدلة الشغل من الدولاب، تمسك شنطتك، تبوس مراتك وتخرج من باب البيت.
// وانت برّه شخصيتك مش في البيت، وهي بتشوف «جوزك في الشغل» والساعة اللي راجع فيها.
// بعد الوردية بترجع من الباب تعبان (ماشي أبطأ وضهرك محني شوية) ومعاك المرتب. المرتب بيزيد بالترقيات،
// وكل يوم شغل (من الأحد للخميس) تغيبه بيتخصم من المرتب اللي بعده. الوقت حقيقي: الوردية بتكمل حتى لو قفلت اللعبة.
import { K } from './kind.js?v=187';
import * as THREE from 'three';

const RANKS = ['موظف جديد', 'موظف', 'موظف أول', 'مشرف', 'مدير قسم', 'مدير'];
const RANKS_F = ['موظفة جديدة', 'موظفة', 'موظفة أولى', 'مشرفة', 'مديرة قسم', 'مديرة'];
const RATE = 30;            // جنيه في الساعة للموظف الجديد
const SHIFTS = [2, 4, 8];   // ساعات الوردية
const PER_RANK = 5;         // كل 5 ورديات ترقية
const PORCH = [-3.95, 7.7], STREET = [-2.2, 17.2], INSIDE = [-4, 5.1];
const TIRED = 4 * 60e3;     // التعب بيفضل 4 دقايق بعد ما ترجع

const fD = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }), cairo = ms => fD.format(new Date(ms));
const fW = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Africa/Cairo' }), wday = ms => fW.format(new Date(ms));
const workday = ms => !['Fri', 'Sat'].includes(wday(ms));
const clock = ms => new Date(ms).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Cairo' });

export function initWork(ctx) {
  const { net, toast, sfx, scene } = ctx;
  const uid = () => net.uid || 'me';
  const me = () => ctx.me();
  const now = () => net.now();
  const vf = (g, m, f) => g === 'f' ? f : m;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let W = {}, J = {}, flow = 0, atWork = false, homeT = 0, ovT = 0, coming = false, leaving = false;
  net.on('work', v => { W = v || {}; });
  net.on('jobs', v => { J = v || {}; });
  const mine = () => W[uid()] || null;
  const job = u => J[u || uid()] || { shifts: 0 };
  const rankOf = u => Math.min(RANKS.length - 1, Math.floor((job(u).shifts || 0) / PER_RANK));
  const title = (u, g) => (g === 'f' ? RANKS_F : RANKS)[rankOf(u)];
  const rate = u => Math.round(RATE * (1 + .12 * rankOf(u)));
  const outfitFor = g => g === 'f' ? 'dress' : 'suit';

  // الأيام اللي فاتت من غير شغل (من الأحد للخميس) من بعد آخر يوم شغل، لحد امبارح
  function missedDays(u) {
    const j = job(u); if (!j.last) return 0;
    let n = 0, d = Date.parse(j.last + 'T12:00:00+02:00') + 864e5;
    const today = cairo(now());
    for (let k = 0; k < 30 && cairo(d) < today; k++, d += 864e5) if (workday(d)) n++;
    return Math.min(4, n);
  }

  /* ---------------- الشنطة في الإيد ---------------- */
  const bagMat = new THREE.MeshStandardMaterial({ color: '#2a1b12', roughness: .5 });
  const metal = new THREE.MeshStandardMaterial({ color: '#c8b27a', roughness: .3, metalness: .8 });
  function makeBag() {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(.36, .27, .09), bagMat); b.position.y = -.2; g.add(b);
    const h = new THREE.Mesh(new THREE.TorusGeometry(.045, .011, 6, 14, Math.PI), bagMat); h.position.y = -.065; g.add(h);
    [-.11, .11].forEach(x => { const c = new THREE.Mesh(new THREE.BoxGeometry(.03, .02, .095), metal); c.position.set(x, -.08, 0); g.add(c); });
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  const bags = new Map();
  const _h = new THREE.Vector3();
  function updateBags() {
    for (const c of ctx.allChars()) {
      const want = !!(c.root.visible && c._lfBag && c.model);
      let b = bags.get(c);
      if (want && !b) { b = makeBag(); scene.add(b); bags.set(c, b); }
      if (!b) continue;
      b.visible = want;
      if (!want) continue;
      const hb = c.model.getObjectByName('Bip01_R_Hand');
      if (!hb) { b.visible = false; continue; }
      // اليد جوه قبضة الإيد (نسخة 151)
      if (c.palm && c.palm('R', _h)) { c.grip && c.grip('R', .95); b.position.copy(_h); b.position.y += .035; }
      else { hb.getWorldPosition(_h); b.position.copy(_h); b.position.y += .02; }
      b.rotation.set(0, c.yaw + Math.PI / 2, 0);
    }
    for (const [c, b] of bags) if (!ctx.allChars().includes(c)) { scene.remove(b); bags.delete(c); }
  }

  /* ---------------- الخروج للشغل ---------------- */
  function menu() {
    const g = ctx.myG(), u = uid(), j = job(u), miss = missedDays(u);
    const rows = SHIFTS.map(h => `<button class="btn${h === 4 ? ' primary' : ''}" data-h="${h}">وردية ${h} ساعات · ${h * rate(u)} ج</button>`).join('');
    ctx.modal(`<div style="text-align:center"><div style="font-size:52px">💼</div><h3 style="margin:2px 0">روح الشغل</h3>
      <p style="margin:4px 0;color:var(--muted)">${title(u, g)} · ${rate(u)} ج في الساعة${j.shifts ? ` · اشتغلت ${j.shifts} وردية` : ''}</p>
      ${miss ? `<p style="margin:4px 0;color:#e07a5f">غبت ${miss} ${miss === 1 ? 'يوم' : 'أيام'} شغل، هيتخصم ${miss * 10}% من المرتب الجاي</p>` : ''}
      <p style="margin:4px 0 8px;font-size:13px;color:var(--muted)">هتلبس بدلة الشغل من الدولاب، ${K.fr ? 'وتسلّم وتخرج' : `وتسلّم على ${vf(g, 'مراتك', 'جوزك')} وتخرج`}. الوقت حقيقي، وبترجع لوحدك بعد الوردية حتى لو قفلت اللعبة.</p>
      <div class="shifts" style="display:grid;gap:6px">${rows}</div></div>`);
    document.querySelector('#modal .shifts').onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; document.getElementById('modal').classList.add('hide'); go(+b.dataset.h); };
  }
  async function go(hrs) {
    if (atWork || leaving) return;
    if (ctx.place() !== 'home') return toast('ارجع البيت الأول 🏠');
    if (ctx.state().hold) return toast('إيدك مشغولة، خلّص اللي معاك الأول ✋');
    if (ctx.babyHeld && ctx.babyHeld()) return toast('حط البيبي الأول 👶');
    const tok = ++flow, m = me(), g = ctx.myG();
    leaving = true;
    const ok = (fn) => new Promise(res => { if (!ctx.walkTo(fn[0], fn[1], () => res(true))) res(false); });
    // 1) الدولاب: يلبس بدلة الشغل ورا البرافان
    const wd = ctx.world.myWard ? ctx.world.myWard() : ctx.world.items.wardrobe;
    if (wd && (ctx.look().outfit || 'home') !== outfitFor(g)) {
      const sp = wd.spots[0];
      if (!await ok([sp.ax, sp.az]) || tok !== flow) return (leaving = false);
      m.face(wd.x, wd.z); ctx.pulseWardrobe && ctx.pulseWardrobe();
      await wait(600); ctx.setOutfit(outfitFor(g)); await wait(2300); if (tok !== flow) return (leaving = false);
    }
    // 2) الشنطة
    m._lfBag = true; ctx.setLife({ bag: 1 }); sfx('cloth', { vol: .5 });
    // 3) بوسة قبل ما يخرج (لو هي في البيت وصاحية)
    const p = ctx.partnerHere();
    if (K.fr) { ctx.bubble(m, vf(g, 'سلام يا جماعة، رايح الشغل 👋', 'سلام يا بنات، رايحة الشغل 👋')); await wait(900); if (tok !== flow) return (leaving = false); }
    else if (p && p.char.root.visible && !['sleep', 'nap'].includes(p.char.mode)) {
      const pc = p.char, pp = pc.pose ? { x: pc.pose.backX, z: pc.pose.backZ } : { x: pc.pos.x, z: pc.pos.z };
      const dx = m.pos.x - pp.x, dz = m.pos.z - pp.z, L = Math.hypot(dx, dz) || 1;
      let tx = pp.x + dx / L * .48, tz = pp.z + dz / L * .48;
      const f = ctx.grid().freeAt(tx, tz) ? [tx, tz] : ctx.grid().nearestFree(tx, tz, 1.2);
      if (f && await ok(f) && tok === flow) {
        m.face(pp.x, pp.z); ctx.kiss(pc, 1.8);
        ctx.publish({ act: null, face: [pp.x, pp.z] });
        net.event(p.uid, { type: 'lf', k: 'kiss', x: m.pos.x, z: m.pos.z, name: ctx.myName(), g, msg: vf(g, 'باسك وهو خارج للشغل', 'باستك وهي خارجة للشغل') });
        ctx.bubble(m, vf(g, 'سلام يا حبيبتي، مش هتأخر ❤️', 'سلام يا حبيبي، مش هتأخر ❤️'));
        await wait(2200); if (tok !== flow) return (leaving = false);
      }
    } else ctx.bubble(m, 'يلا ع الشغل 💼');
    // 4) الباب والشارع
    ctx.frontOpen(9000);
    if (!await ok(PORCH) || tok !== flow) { m._lfBag = false; ctx.setLife({ bag: 0 }); return (leaving = false); }
    if (!await ok(STREET) || tok !== flow) { m._lfBag = false; ctx.setLife({ bag: 0 }); return (leaving = false); }
    const t0 = now();
    await net.set('work/' + uid(), { from: t0, until: t0 + hrs * 3600e3, hrs, name: ctx.myName(), g, rate: rate(uid()) });
    if (p) net.event(p.uid, { type: 'lf', k: 'left', name: ctx.myName(), g, until: t0 + hrs * 3600e3 });
    leaving = false;
    enterWork();
  }

  /* ---------------- وهو في الشغل ---------------- */
  let ov = null;
  function overlay() {
    if (ov) return ov;
    ov = document.createElement('div'); ov.id = 'workOv';
    ov.innerHTML = `<div class="wo-card"><div class="wo-desk">🏢</div><h3 class="wo-t"></h3><p class="wo-s"></p>
      <div class="wo-bar"><i></i></div><p class="wo-m"></p><p class="wo-pay"></p>
      <button class="btn" id="woChat">💬 كلّم البيت</button><button class="btn" id="woBack">🏠 ارجع البيت بدري</button></div>`;
    document.body.appendChild(ov);
    ov.querySelector('#woChat').onclick = () => document.getElementById('btnChat')?.click();
    ov.querySelector('#woBack').onclick = () => {
      const w = mine(); if (!w) return;
      const done = Math.max(0, now() - w.from) / 3600e3;
      ctx.modal(`<div style="text-align:center"><h3 style="margin:4px 0">ترجع بدري؟</h3><p style="color:var(--muted)">هتاخد مرتب ${done.toFixed(1)} ساعة بس، ومخصوم منه 10% عشان مشيت قبل ميعادك.</p><button class="btn primary" id="woYes">أيوه، روّح</button><button class="btn" id="woNo" style="margin-top:6px">لا، هكمّل</button></div>`);
      document.getElementById('woYes').onclick = () => { document.getElementById('modal').classList.add('hide'); comeHome(true); };
      document.getElementById('woNo').onclick = () => document.getElementById('modal').classList.add('hide');
    };
    return ov;
  }
  function drawOverlay() {
    const w = mine(); if (!w || !ov) return;
    const g = ctx.myG(), u = uid(), k = Math.min(1, (now() - w.from) / (w.until - w.from));
    ov.querySelector('.wo-t').textContent = vf(g, 'انت في الشغل 💼', 'انتي في الشغل 💼');
    ov.querySelector('.wo-s').textContent = `${title(u, g)} · وردية ${w.hrs} ساعات`;
    ov.querySelector('.wo-bar i').style.width = (k * 100).toFixed(1) + '%';
    const mins = Math.ceil(Math.max(0, w.until - now()) / 60e3), hh = Math.floor(mins / 60), mm = mins % 60;
    ov.querySelector('.wo-m').textContent = `${vf(g, 'راجع', 'راجعة')} البيت الساعة ${clock(w.until)} · فاضل ${hh ? hh + ' ساعة' + (mm ? ' و' : '') : ''}${mm || !hh ? mm + ' دقيقة' : ''}`;
    ov.querySelector('.wo-pay').textContent = `المرتب لحد دلوقتي: ${Math.floor(k * w.hrs * (w.rate || rate(u)))} ج`;
  }
  function enterWork() {
    atWork = true;
    const m = me(); m._lfBag = false; ctx.setLife({ bag: 0, work: 1 });
    ctx.setPlace('work');
    overlay().classList.remove('hide'); drawOverlay();
    toast('وصلت الشغل 💼 هترجع لوحدك آخر الوردية', 3000);
  }

  /* ---------------- الرجوع ---------------- */
  async function comeHome(early) {
    if (coming) return; coming = true;
    const u = uid(), g = ctx.myG();
    let w = null;
    const r = await net.tx('work/' + u, cur => { if (!cur) return undefined; w = cur; return null; });
    if (!r.committed || !w) { coming = false; if (atWork) { atWork = false; ov && ov.classList.add('hide'); ctx.setPlace('home'); } return; }
    const end = early ? Math.min(now(), w.until) : w.until;
    const hrs = Math.max(0, (end - w.from) / 3600e3);
    const miss = missedDays(u), base = Math.round(hrs * (w.rate || rate(u)));
    const early10 = early && end < w.until ? Math.round(base * .1) : 0;
    const dock = Math.round((base - early10) * Math.min(.4, miss * .1));
    const pay = Math.max(0, base - early10 - dock);
    const before = rankOf(u);
    await net.tx('jobs/' + u, cur => { cur = cur || { shifts: 0 }; return { ...cur, shifts: (cur.shifts || 0) + (hrs >= 1.5 ? 1 : 0), last: cairo(end), earned: (cur.earned || 0) + pay }; });
    const promoted = rankOf(u) > before;
    atWork = false; ov && ov.classList.add('hide');
    ctx.setPlace('home');
    // راجع من الشارع للباب، تعبان والشنطة في إيده
    const m = me(); m.place(STREET[0], STREET[1], Math.PI); m._lfBag = true; m._lfSpd = .75;
    const tired = now() + TIRED;
    ctx.setLife({ bag: 1, work: 0, tired });
    ctx.frontOpen(14000);
    const p = ctx.partner();
    if (p) net.event(p.uid, { type: 'lf', k: 'back', name: ctx.myName(), g, pay });
    const arrive = () => {
      m._lfBag = false; ctx.setLife({ bag: 0, tired });
      ctx.bubble(m, vf(g, 'آه يا ضهري… يوم طويل 😮‍💨', 'آه يا رجلي… يوم طويل 😮‍💨'));
      sfx('door', { vol: .4 });
      ctx.reward({ coins: pay, xp: Math.round(hrs * 6) });
      ctx.modal(`<div style="text-align:center"><div style="font-size:50px">💵</div><h3 style="margin:2px 0">${vf(g, 'رجعت', 'رجعتي')} من الشغل</h3>
        <table class="slip"><tr><td>${hrs.toFixed(1)} ساعة × ${w.rate || rate(u)} ج</td><td>${base} ج</td></tr>
        ${early10 ? `<tr><td>مشيت بدري</td><td>-${early10} ج</td></tr>` : ''}
        ${dock ? `<tr><td>خصم غياب ${miss} ${miss === 1 ? 'يوم' : 'أيام'}</td><td>-${dock} ج</td></tr>` : ''}
        <tr class="tot"><td>المرتب</td><td>${pay} ج</td></tr></table>
        ${promoted ? `<p style="font-weight:800;color:#3a9d5d">🎉 اترقّيت! بقيت ${title(u, g)} والمرتب زاد لـ ${rate(u)} ج في الساعة</p>` : `<p style="color:var(--muted)">${title(u, g)} · الترقية الجاية بعد ${PER_RANK - (job(u).shifts || 0) % PER_RANK} وردية</p>`}
</div>`);
      coming = false;
    };
    homeT = 0;
    if (!ctx.walkTo(INSIDE[0], INSIDE[1], arrive)) { m.place(INSIDE[0], INSIDE[1], Math.PI); arrive(); }
  }

  /* ---------------- عند حبيبك ---------------- */
  let pill = null;
  function partnerPill() {
    const p = ctx.partner(), pw = p && W[p.uid];
    if (!pill) { pill = document.createElement('div'); pill.id = 'workPill'; document.getElementById('hud')?.appendChild(pill); }
    const on = !!(pw && pw.until > now() && !atWork);
    pill.classList.toggle('hide', !on);
    if (on) pill.textContent = `💼 ${K.fr ? pw.name || 'حد' : vf(pw.g, 'جوزك', 'مراتك')} في الشغل · ${vf(pw.g, 'راجع', 'راجعة')} الساعة ${clock(pw.until)}`;
  }
  function onEvent(ev) {
    if (ev.type !== 'lf') return false;
    const m = me();
    if (ev.k === 'kiss') {
      const p = ctx.partnerHere();
      if (p && !m.pose) { m.face(ev.x, ev.z); ctx.kiss(p.char, 1.8); }
      sfx('kiss'); ctx.flyEmoji(m, '❤️'); toast(`${ev.name} ${ev.msg} 😘`, 3000);
      return true;
    }
    if (ev.k === 'left') { toast(`${ev.name} ${vf(ev.g, 'راح', 'راحت')} الشغل 💼 ${vf(ev.g, 'راجع', 'راجعة')} الساعة ${clock(ev.until)}`, 3500); return true; }
    if (ev.k === 'back') { sfx('door'); toast(`${ev.name} ${vf(ev.g, 'رجع', 'رجعت')} من الشغل ${vf(ev.g, 'تعبان', 'تعبانة')} 😮‍💨 ومعا${vf(ev.g, 'ه', 'ها')} المرتب ${ev.pay} ج. ${K.fr ? '👏' : `${vf(ev.g, 'استقبليه', 'استقبلها')} بحضن 🤗`}`, 5000); return true; }
    return false;
  }

  /* ---------------- كل فريم ---------------- */
  const _d = new THREE.Vector3();
  function update(dt) {
    updateBags();
    const w = mine();
    if (atWork) {
      if ((ovT -= dt) <= 0) { ovT = 1; drawOverlay(); }
      if (!w) { atWork = false; ov && ov.classList.add('hide'); ctx.setPlace('home'); }
      else if (now() >= w.until) comeHome(false);
    } else if (w && !leaving && !coming && ctx.inGame()) {
      // فتحت اللعبة وانت في الشغل (أو الوردية خلصت وانت قافل)
      if (now() < w.until) enterWork(); else comeHome(false);
    }
    if ((homeT -= dt) <= 0) {
      homeT = 1; partnerPill();
      // حبيبك مش أونلاين: وهو في الشغل مش باين في البيت، ولما الوردية تخلص يرجع مكانه (نايم في السرير زي أي حد مش أونلاين)
      for (const [u, o] of ctx.others()) if (!o.data?.on && !!o._atWork !== atWorkOf(u)) ctx.sleepAway && ctx.sleepAway(o, u);
    }
    // التعب: الضهر محني شوية والمشي أبطأ، عندك وعند حبيبك
    for (const c of ctx.allChars()) {
      const L = c === me() ? ctx.state().life : ctx.lifeOf(c);
      const t = L && L.tired && L.tired > now();
      if (!c._lfRun) c._lfSpd = t ? .75 : 1;
      if (c !== me()) c._lfBag = !!(L && L.bag);
      if (t && c.rb && !c.pose && c.lean) { _d.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); c.lean('Bip01_Spine1', _d, .14); c.lean('Bip01_Head', _d, .12); }
    }
  }
  const atWorkOf = u => { const w = W[u]; return !!(w && w.until > now()); };
  return { menu, go, update, onEvent, atWork: () => atWork, atWorkOf, dbg: () => ({ W, J, atWork, leaving, coming, miss: missedDays(uid()), p: ctx.partner()?.uid, now: now() }), comeHome, missedDays };
}
