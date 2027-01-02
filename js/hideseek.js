// 🙈 الاستغماية في البيت (نسخة 258: أقرب للحقيقة). واحد بيعدّ بصوته ووشه في الحيطة، والتاني بيستخبى في أي حتة تداريه بجد:
// موطّي ورا أي حاجة، أو جوه الدولاب، أو ورا ستارة الدُش، أو تحت السفرة، أو تحت السرير، أو ورا ضلفة باب مفتوحة.
// اللي بيدوّر بيبص بعينيه هو (hsense.js للحساب وcam3.js للكاميرا)، فاللي باين من التاني بس هو اللي يتشاف.
// الجري بيتسمع من بعيد والتسحّب لأ، والنَفَس بيتسمع من قريب وبيتكتم، وكل صوت بييجي من ناحيته.
// المسكة لمسة إيد بجد، واللي مستخبي بيفلت لو لمس حيطة العدّ الأول.
import * as THREE from 'three';
import { initSense } from './hsense.js?v=263';
import { initHsUI, ar } from './hsui.js?v=263';
import { lowPose, hold, armPoint, headY, sm } from './hsbody.js?v=263';
import { B } from './body.js?v=263';

const HIDE_T = 25, BOT_HIDE_T = 13, SEEK_T = 120, BASE_D = .72, REACH = 1.5, SCENE = 2700;
const PI = Math.PI, V = () => new THREE.Vector3(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SND = {
  hsBr: { f: ['h_br1', 'h_br2'], v: .55, r: .05, long: 1 }, hsPant: { f: ['h_pant1', 'h_pant2'], v: .8, r: .05, long: 1 }, hsGasp: { f: ['n_gasp'], v: .6, r: .04, long: 1 }, hsHold: { f: ['n_hold'], v: .3 },
};
for (const g of ['m', 'f']) for (let i = 1; i < 10; i++) SND['hc' + g + i] = { f: [`hc_${g}${i}`], v: .75, long: 1 };
const ICON = { hsBr: '💨', hsPant: '💨', hsGasp: '💨', hsHold: '💨', doorOpen: '🚪', doorClose: '🚪', latch: '🚪', stWood: '👣', stTile: '👣', stGrass: '👣', stHard: '👣', stCarpet: '👣', cloth: '〰️', creak: '〰️', squeak: '〰️', blanket: '〰️' };
// كل أوضة بيتبص عليها منين: من بابها ومن نصها. دي النقط اللي بنقول للمستخبي باين منها ولا لأ
const VIEW = { main: [[-1.6, 5.3], [-4, 1.6], [.9, 3], [5.2, 1.2]], bed: [[-5, -.8], [-3.2, -2.4]], bath: [[1, -.8], [.7, -3]], baby: [[5.5, -.8], [4.8, -2.4]] };

export function initHS(ctx) {
  const { scene, net, $, toast, sfx, world } = ctx, ui = initHsUI(), sense = initSense({ world });
  const uid = () => net.uid || 'me', now = () => net.now(), left = (t0, d) => Math.max(0, d - (now() - t0) / 1000), dist = (a, b) => Math.hypot(a.x - b[0], a.z - b[1]);
  const m_ = () => ctx.me(), g_ = (m, f) => m_() && m_().g === 'f' ? f : m, roomOf = (x, z) => ctx.roomOf ? ctx.roomOf(x, z) : 'main';
  let hs = null, hsBot = false, ended = {}, bot = null, AI = null, cntN = 0, vis = false, visT = 0, lostT = 0, scene_ = null;
  // حالتي أنا: i جوه إيه، k موطّي قد إيه، b كاتم نفسه، g/r عدّاد الشهقة والحركة، a إيده في إيه، y باصص فين
  const my = { i: null, k: 0, b: 0, g: 0, r: 0, a: null, y: 0 }; let sent = '', sentT = 0, busyMe = false;
  let S = null, air = 1, ex = 0, still = 0, numb = 0, heartT = 0, stun = 0, lunge = 0, outK = 0, cov = { i: 0, r: {}, t: 0 }, A = null, away = 0;
  const eye = { y: 1.65, at: null, yaw: 0, cl: 0, turn: null, hideBody: false, pitch: null };

  /* ================= الأماكن اللي بتتدخل ================= */
  const local = (it, dx, dz) => { const c = Math.cos(it.ry), s = Math.sin(it.ry); return [it.x + dx * c + dz * s, it.z - dx * s + dz * c]; };
  const freeNear = p => world.grid.freeAt(p[0], p[1]) ? p : null;
  const KIND = {
    ward: { n: 'الدولاب', at: [0, -.04], y: .086, yaw: 0, k: .2, doors: [[0, 1.02]], veil: 'wd', ey: 1.5, ex: .33, inn: ['ادخل الدولاب', 'ادخلي الدولاب'], out: ['افتح الدولاب', 'افتحي الدولاب'], snd: 'doorOpen', w: 'جوه الدولاب' },
    shower: { n: 'الدُش', at: [.1, -.08], y: .1, yaw: 0, k: 0, doors: [[0, 1.0]], veil: 'cu', ey: 1.6, ex: .56, inn: ['استخبى ورا الستارة', 'استخبي ورا الستارة'], out: ['شدّ الستارة', 'شدّي الستارة'], snd: 'cloth', w: 'ورا ستارة الدُش' },
    table: { n: 'السفرة', at: [-.12, 0], y: 0, yaw: PI / 2, k: 2, doors: [[0, 1.12], [0, -1.12], [1.32, 0], [-1.32, 0]], veil: 'cl', ey: .5, inn: ['انزل تحت السفرة', 'انزلي تحت السفرة'], out: ['ارفع المفرش', 'ارفعي المفرش'], snd: 'cloth', w: 'تحت السفرة' },
    bed: { n: 'السرير', at: [0, .82], y: 0, yaw: 0, k: 0, lie: 1, doors: [[1.32, .2], [-1.32, .2], [0, 1.42]], veil: 'bd', ey: .15, inn: ['انزل تحت السرير', 'انزلي تحت السرير'], out: ['بص تحت السرير', 'بصي تحت السرير'], snd: 'blanket', w: 'تحت السرير' },
  };
  function spots() {
    const L = [], I = world.items, add = (it, k) => { if (it && it.obj && it.obj.visible) L.push({ id: it.id, it, d: KIND[k], kind: k }); };
    (world.wards || [I.wardrobe]).forEach(w => add(w, 'ward')); add(I.shower, 'shower'); add(I.table, 'table'); (world.beds || [I.bed]).forEach(b => add(b, 'bed')); return L;
  }
  const spot = id => id ? spots().find(s => s.id === id) : null;
  const pos = s => local(s.it, s.d.at[0], s.d.at[1]), gates = s => s.d.doors.map(([a, b]) => freeNear(local(s.it, a, b))).filter(Boolean);
  const gateOf = (s, p) => gates(s).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z))[0] || world.grid.nearestFree(s.it.x, s.it.z, 3);
  function nearSpot(c, yaw) {   // أقرب مكان بيتدخل قدامي وفي طول إيدي
    let best = null, bd = 9; for (const s of spots()) { const g = gateOf(s, c.pos); if (!g) continue; const d = Math.hypot(g[0] - c.pos.x, g[1] - c.pos.z); if (d > .95 || d >= bd) continue; if (yaw !== undefined && Math.abs(wrap(Math.atan2(s.it.x - c.pos.x, s.it.z - c.pos.z) - yaw)) > 1.25) continue; bd = d; best = s; } return best;
  }
  // الحيطة اللي بنعدّ عندها: جوه البيت جنب الباب، ووشك في الحيطة
  function basePos() {
    for (const [x, z] of [[-1.6, 5.55], [-2.2, 5.55], [-1, 5.5], [1.6, 5.5]]) if (world.grid.freeAt(x, z)) return { x, z, fx: x, fz: 6.5 };
    const q = world.grid.nearestFree(-1.6, 5.5, 3) || [-1.6, 5.2]; return { x: q[0], z: q[1], fx: q[0], fz: 6.5 };
  }

  /* ================= حاجات بتتحط وقت اللعبة: ستارة الدُش من ناحيتين، ومفرش طويل للسفرة ================= */
  const props = {}; let propsOn = false;
  const fabric = c => new THREE.MeshStandardMaterial({ color: c, roughness: .92, side: THREE.DoubleSide });
  const folds = (w, h, n, amp, seg = 32) => { const g = new THREE.PlaneGeometry(w, h, seg, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * n) * amp * (amp > .02 ? 1 : 1 - p.getY(i) / h)); g.computeVertexNormals(); return g; };
  function buildProps() {
    const Sh = world.items.shower, T = world.items.table;
    if (Sh && !props.cur) {
      const g = new THREE.Group(), rm = new THREE.MeshStandardMaterial({ color: '#c0c0c0', metalness: .9, roughness: .3 }), m = fabric('#efeadf');
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1.1, 8), rm); rod.rotation.z = PI / 2; rod.position.set(0, 1.97, .5); g.add(rod); const rod2 = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1.1, 8), rm); rod2.rotation.x = PI / 2; rod2.position.set(-.51, 1.97, -.02); g.add(rod2);
      const geo = folds(1.06, 1.82, 34, .024); geo.translate(.53, 0, 0); const c = new THREE.Mesh(geo, m); c.position.set(-.53, 1.05, .5); g.add(c);
      const side = new THREE.Mesh(folds(1.02, 1.82, 34, .024), m); side.rotation.y = PI / 2; side.position.set(-.51, 1.05, -.02); g.add(side); [c, side].forEach(o => { o.castShadow = o.receiveShadow = true; });
      props.cur = { g, c, k: 1, it: 'shower', gl: Sh.obj.children.filter(o => o.isMesh && o.visible && o.material.transparent && o.material.opacity > .1 && o.material.opacity < .5) }; Sh.obj.add(g);
    }
    if (T && !props.cloth) {
      const g = new THREE.Group(), m = fabric('#f3e6cf'), y = .79; const top = new THREE.Mesh(new THREE.BoxGeometry(1.84, .008, 1.14), m); top.position.y = y; top.receiveShadow = true; g.add(top);
      const sk = [[0, .57, 1.84, 0], [0, -.57, 1.84, PI], [.92, 0, 1.14, PI / 2], [-.92, 0, 1.14, -PI / 2]].map(([x, z, w, r]) => { const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.y = r; const geo = folds(w, y - .03, 22, .016, 24); geo.translate(0, -(y - .03) / 2, 0); const s = new THREE.Mesh(geo, m); s.castShadow = s.receiveShadow = true; h.add(s); g.add(h); return h; });
      T.obj.add(g); props.cloth = { g, sk, k: 0, sd: 0, it: 'table', chairs: T.obj.children.filter(o => o.isGroup && Math.abs(Math.abs(o.position.z) - .72) < .01).map(o => ({ o, z: o.position.z })) };
    }
    for (const w of world.wards || [world.items.wardrobe]) if (w && w.obj.userData.doors && !props['w' + w.id]) props['w' + w.id] = { doors: w.obj.userData.doors, inner: w.obj.userData.inner || [], k: 0, it: w.id, w };
  }
  function setProps(on) {
    if (on) buildProps(); propsOn = on; const pk = [];
    for (const p of Object.values(props)) { if (!p.g) continue; if (!on) p.k = p.c ? 1 : 0; p.g.visible = on; p.g.traverse(o => { if (o.isMesh) { o.userData.item = p.it; pk.push(o); } }); }
    if (props.cur) { props.cur.gl.forEach(o => { o.visible = !on; }); world.items.shower.obj.userData.hs = on; }   // الستارة مكان الإزاز
    if (props.cloth) props.cloth.chairs.forEach(c => c.o.position.z = on ? c.z * 1.42 : c.z);   // الكراسي بتتسحب لبرّه عشان المفرش ينزل للأرض
    world.pickables = world.pickables.filter(o => !pk.includes(o)); if (on) world.pickables.push(...pk);
  }
  const ent = {};   // حد داخل أو خارج من المكان ده دلوقتي: الضلفة بتتفتحله لحظة
  const openOf = id => { const o = hs && hs.op && hs.op[id]; if (!o) return 0; const t = now() - o.t; if (t < 0) return 0; if (o.stay && scene_ && scene_.in) return 1; if (t < 2600) return 1; const s = spot(id), c = seekerChar(); if (!s || !c) return 0; if (o.shut) return 0; if (Math.hypot(c.pos.x - s.it.x, c.pos.z - s.it.z) < 2.3) return 1; o.shut = 1; return 0; };
  function animProps(dt) {
    for (const p of Object.values(props)) {
      const want = propsOn ? Math.max(openOf(p.it), performance.now() < (ent[p.it] || 0) ? .75 : 0) : p.c ? 1 : 0, was = p.k; p.k += clamp(want - p.k, -dt * 1.9, dt * 1.35);
      if (p.doors && (propsOn || was > 0)) { p.doors.forEach(d => { d.p.rotation.y = d.open * sm(p.k); }); const inn = someoneIn(p.it) ? 1 : 0; p.sp = (p.sp || 0) + clamp(inn - (p.sp || 0), -dt * 3, dt * 3); p.inner.forEach((q, i) => { q.position.x = (i ? 1 : -1) * .17 * sm(p.sp); q.scale.x = 1 - .42 * sm(p.sp); q.position.x += (i ? 1 : -1) * .13 * sm(p.sp); }); }
      if (p.c) p.c.scale.x = 1 - sm(p.k) * .84;
      if (p.sk) { const o = hs && hs.op && hs.op.table; if (o) p.sd = o.s || 0; p.sk.forEach((h, i) => { h.rotation.x = i === p.sd ? -sm(p.k) * 1.45 : 0; }); }
      if (propsOn && was > .2 && p.k <= .2 && want < .2) sfx(p.doors ? 'doorClose' : 'cloth', { at: at(p.it), vol: .5 });
    }
  }
  const at = id => { const s = spot(id) || { it: world.items[id] }; return s.it ? { x: s.it.x, z: s.it.z } : null; };
  const someoneIn = id => my.i === id || !!(mateHd() && mateHd().i === id) || !!(bot && bot._in === id);

  /* ================= مين مع مين ================= */
  const P = () => { const o = hs && [hs.seeker, hs.hider].find(u => u && u !== uid() && u !== 'bot'); return o && ctx.mateBy ? ctx.mateBy(o) : ctx.partner(); };
  const mateHd = () => { const p = hs && !hsBot && P(); return p && p.data ? p.data.hd || null : null; };
  const hiderChar = () => hs && (hs.hider === 'bot' ? bot : hs.hider === uid() ? m_() : P()?.char), seekerChar = () => hs && (hs.seeker === uid() ? m_() : P()?.char);
  const iSeek = () => !!hs && hs.seeker === uid(), iHide = () => !!hs && hs.hider === uid();
  const nameOf = u => u === 'bot' ? 'الكمبيوتر' : u === uid() ? '' : P()?.data?.name || 'حبيبك';
  function send(force) {
    const y = Math.round(my.y * 20) / 20, o = {}; if (my.i) o.i = my.i; if (my.k) o.k = my.k; if (my.b) o.b = 1; if (my.g) o.g = my.g; if (my.r) o.r = my.r; if (my.a) o.a = my.a; o.y = y;
    const s = JSON.stringify(o); if (s === sent) return; const { y: _, ...r } = o, k = JSON.stringify(r), t = performance.now(); if (!force && k === send.k && t - sentT < 330) return; send.k = k; sent = s; sentT = t; ctx.publish({ hd: o });
  }
  const setBusy = v => { if (busyMe !== v) { busyMe = v; ctx.setBusy(v); } };

  /* ================= القايمة ================= */
  function hsMenu() {
    if (ctx.place() !== 'home') { toast('الاستغماية في البيت بس 🏠'); return; }
    const p = ctx.partnerHere(), how = `<p style="color:var(--muted);line-height:1.8">استخبوا في أي حتة تداريكم بجد. الجري بيتسمع، والتسحّب لأ. ولو اللي مستخبي لمس حيطة العدّ قبل ما يتمسك يكسب.</p>`;
    if (!p) {
      ctx.modal(`<div style="text-align:center"><div style="font-size:54px">🙈</div><h3 style="margin:4px 0">استغماية مع الكمبيوتر</h3>${how}<button class="btn primary" id="hsGo">${g_('عدّ ودوّر عليه', 'عدّي ودوّري عليه')} 🔍</button></div>`);
      $('hsGo').onclick = () => { $('modal').classList.add('hide'); startBot(); }; return;
    }
    ctx.modal(`<div style="text-align:center"><div style="font-size:54px">🙈</div><h3 style="margin:4px 0">استغماية مع ${esc(p.data.name)}</h3>${how}<button class="btn primary" id="hsHide">أنا هستخبى 🫣</button><button class="btn" id="hsSeek" style="margin-top:8px">أنا هعدّ وأدوّر 🔍</button></div>`);
    const go = h => { $('modal').classList.add('hide'); hsBot = false; net.set('hs', { id: Date.now(), seeker: h ? p.uid : uid(), hider: h ? uid() : p.uid, phase: 'hide', t0: now(), base: basePos(), v: 2 }); };
    $('hsHide').onclick = () => go(true); $('hsSeek').onclick = () => go(false);
  }
  const setHs = v => { if (hsBot) onHs(v); else net.set('hs', v); }, updHs = v => { if (!hs) return; if (hsBot) onHs({ ...hs, ...v }); else net.update('hs', v); };
  const quit = () => { if (hsBot) onHs(null); else net.set('hs', null); };

  /* ================= الحالة ================= */
  function onHs(v) {
    const prev = hs; hs = v || null;
    if (!hs) { if (prev) cleanup(); return; }
    if (hs.seeker !== uid() && hs.hider !== uid()) { hs = null; if (prev) cleanup(); return; }
    if (!prev || prev.id !== hs.id) { begin(); }
    if (hs.op) for (const k in hs.op) { const o = hs.op[k], was = prev && prev.id === hs.id && prev.op && prev.op[k]; if (was && was.t === o.t) { o.shut = was.shut; continue; } const s = spot(k); if (s && now() - o.t < 3000) { sfx(s.d.snd, { at: at(k), vol: 1.1, far: 15 }); if (my.i === k) { try { navigator.vibrate && navigator.vibrate(60); } catch { } sfx('heart', { vol: 1 }); } } }
    if (hs.phase === 'seek' && prev && prev.phase === 'hide' && prev.id === hs.id) seekOn();
    if (hs.phase === 'end' && !ended[hs.id]) { ended[hs.id] = 1; endHs(); }
  }
  function begin() {
    sfx('pop'); reset(); setProps(true); sense.build(ctx.doorOcc ? ctx.doorOcc() : []); ctx.freeBath && ctx.freeBath(); cntN = 0; vis = false; lostT = 0; scene_ = null; cov = { i: 0, r: {}, t: 0 }; $('panel') && $('panel').classList.add('hide'); $('modal') && $('modal').classList.add('hide');
    ctx.addSounds && ctx.addSounds(SND, {}, {}); ctx.preSounds && ctx.preSounds(['h_br1', 'h_pant1', 'n_gasp', 'n_hold', 'heart', ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `hc_${gSeek()}${i}`)]);
    ctx.set3D && ctx.set3D(hearing); ctx.setHear && ctx.setHear(heard);
    ui.open({ act: () => A && A.run(), low: toggleLow, x: () => { toast('خلصتوا الاستغماية', 1600); quit(); }, br: holdBreath });
    if (hs.hider === 'bot') { spawnBot(); botPlan(); }
    if (iSeek()) startCount(); else toast(`${esc(nameOf(hs.seeker))} ${gSeek() === 'f' ? 'بتعدّ' : 'بيعدّ'}. ${g_('استخبى', 'استخبي')} في أي حتة تداري${g_('ك', 'كي')}`, 3200);
  }
  const gSeek = () => (iSeek() ? m_().g : P()?.data?.g) === 'f' ? 'f' : 'm';
  function startCount() {
    const b = hs.base, me = m_(); me.clearPose && me.pose && me.clearPose();
    const atBase = () => { if (!hs || hs.phase !== 'hide') return; me.path = []; me.place(b.x, b.z, Math.atan2(b.fx - b.x, b.fz - b.z)); me.act('count'); setBusy(true); ctx.publish({ act: 'count', obj: null, face: [b.fx, b.fz] }); };
    if (dist(me.pos, [b.x, b.z]) < .4 || !ctx.walkTo(b.x, b.z, atBase)) atBase();
  }
  function seekOn() {
    sfx('whistle', { vol: .5 }); if (hs.hider === 'bot' && bot) botSettle();
    if (iSeek()) { const me = m_(); setBusy(false); me.path = []; if (me.mode === 'count' || dist(me.pos, [hs.base.x, hs.base.z]) > .8) { if (dist(me.pos, [hs.base.x, hs.base.z]) > .8) me.place(hs.base.x, hs.base.z, me.yaw); me.act('idle'); ctx.publish({ act: null, face: null }); } eye.turn = Math.atan2(hs.base.x - hs.base.fx, hs.base.z - hs.base.fz) + .5; toast(`${g_('لفّ', 'لفّي')} بصباعك عشان ${g_('تبص', 'تبصي')} حواليك، و${g_('اسمع', 'اسمعي')} كويس`, 3200); }
    else toast(`خلاص بدأ التدوير. ${g_('خليك', 'خليكي')} ساكت${g_('', 'ة')}، ولو لقيت${g_('', 'ي')} فرصة ${g_('اجري المس', 'اجري المسي')} حيطة العدّ`, 3600);
  }
  function endHs() {
    const te = performance.now(), how = hs.how || (hs.found ? 'catch' : hs.base && hs.base.hit ? 'base' : 'time'), id = hs.id; scene_ = { t: te, how, laugh: 0, in: null }; my.b = 0; if (!(S && S.peek)) my.a = null; ui.veil(null); ui.act(null); ui.low(null); ui.breath(false); ui.cover(null);
    const me = m_(), hc = hiderChar(), sc = seekerChar();
    // اتمسك وهو جوه المكان: المسكة بتحصل وهو جوه، وبعدين بيطلع
    if (how === 'catch' && hc && my_in(hc)) { scene_.in = my_in(hc); if (iSeek() && eye.at && spot(scene_.in)?.d.lie) eye.hideBody = true; if (sc && sc !== me) { const q = spot(scene_.in), d = q && sc.root.position; if (d && Math.hypot(d.x - q.it.x, d.z - q.it.z) > 2.2) { const g = gateOf(q, sc.pos); sc.path = []; sc.place(g[0], g[1], Math.atan2(q.it.x - g[0], q.it.z - g[1])); } } if (iHide()) { const q = spot(scene_.in), p = q && pos(q), o = sc ? Math.atan2(sc.root.position.x - p[0], sc.root.position.z - p[1]) : eye.yaw; eye.hideBody = true; eye.cl = 1.2; if (q && !q.d.lie) { const d = q.kind === 'table' ? .2 : -.02; eye.at = [p[0] + Math.sin(o) * d, q.kind === 'table' ? .62 : headY(me, 0) - .02 + q.d.y, p[1] + Math.cos(o) * d]; eye.pitch = -.12; } eye.yaw = o; eye.turn = o; } } else { eye.at = null; S = null; my.k = 0; my.a = null; if (iHide() && my.i) leave(null, how !== 'time'); botOut(how === 'time'); }
    if (me.mode === 'count') { me.act('idle'); ctx.publish({ act: null, face: null }); } if (!scene_.in) setBusy(false); if (bot) { bot.path = []; bot.mode = 'idle'; if (!scene_.in) AI.st.k = 0; }
    if (how === 'catch' && hc && sc) { const o = me === hc ? sc : hc; me.path = []; me.face(o.pos.x, o.pos.z); if (hc === me) { me.act('scared'); ctx.publish({ act: 'scared', obj: null, face: [o.pos.x, o.pos.z] }); } if (hc === bot) { bot.face(me.pos.x, me.pos.z); bot.act('scared'); } sfx('scream', { g: hc.g, at: { x: hc.pos.x, z: hc.pos.z }, vol: .55 }); if (hs.op && hs.op[scene_.in]) hs.op[scene_.in].stay = 1; try { navigator.vibrate && navigator.vibrate([40, 40, 70]); } catch { } if (!scene_.in) ctx.two && ctx.two(o.pos.x, o.pos.z); }
    if (how === 'base' && hc) { sfx('knock', { at: { x: hs.base.fx, z: 6 }, vol: 1 }); if (hc === me) { me.path = []; me.face(hs.base.fx, hs.base.fz); ctx.publish({ act: null, obj: null, face: [hs.base.fx, hs.base.fz] }); } }
    if (how === 'time') sfx('timer', { vol: .6 });
    send(true); setTimeout(() => { if (hs && hs.id === id && hs.phase === 'end') { sceneOut(); result(how); } }, how === 'time' ? 1200 : SCENE);
    setTimeout(() => { if (hs && hs.id === id && hs.phase === 'end') { if (hsBot) onHs(null); else if (iSeek()) net.set('hs', null); } }, 14000);
  }
  // خلصت المسكة: اللي كان جوه بيطلع في حتة فاضية جنبه، واللي كان موطّي بيقوم
  function sceneOut() { if (!scene_ || !scene_.in) return; scene_.in = null; if (scene_.at && iSeek()) { const me = m_(); me.pos.x = scene_.at[0]; me.pos.z = scene_.at[1]; } S = null; my.k = 0; my.a = null; eye.at = null; if (iHide() && my.i) leave(null, true); botOut(); setBusy(false); const me = m_(); if (['scared', 'laugh'].includes(me.mode)) { me.act('idle'); ctx.publish({ act: null, face: null }); } send(true); }
  function botOut(loud) { if (!bot || !bot._in) return null; const s = spot(bot._in), g = s && clearOf(gateOf(s, bot.pos), m_()); bot._in = null; AI.st.i = null; AI.st.k = 0; bot._hin = 0; bot.noApart = false; bot.body.scale.set(1, 1, 1); if (bot.blob) bot.blob.visible = true; if (g) bot.place(g[0], g[1], bot.yaw); if (loud) { ent[s.id] = performance.now() + 700; sfx(s.d.snd, { at: at(s.id), vol: .9, far: 13 }); } return g; }
  // حد واقف في المكان اللي هطلع فيه: أقرب حتة فاضية جنبه
  function clearOf(g, o) { if (!g || !o || Math.hypot(g[0] - o.pos.x, g[1] - o.pos.z) > .72) return g; let b = null, bs = 9; for (let i = 0; i < 16; i++) for (const r of [.8, 1.05, 1.3]) { const x = g[0] + Math.sin(i * PI / 8) * r, z = g[1] + Math.cos(i * PI / 8) * r, d = Math.hypot(x - o.pos.x, z - o.pos.z); if (d < .76 || !world.grid.freeAt(x, z) || roomOf(x, z) !== roomOf(g[0], g[1])) continue; if (r + d * .1 < bs) { bs = r + d * .1; b = [x, z]; } } return b || g; }
  function result(how) {
    const win = hs.winner === uid(), sk = iSeek(), b = hs.hider === 'bot'; if (win) { sfx('win'); ctx.reward({ coins: 40, xp: 30, love: 3 }); } else sfx('fail');
    const nm = esc(nameOf(sk ? hs.hider : hs.seeker)), fem = !b && P()?.data?.g === 'f', t = how === 'catch' ? sk ? `مسكت${g_('', 'ي')}${fem ? 'ها' : 'ه'}` : 'اتمسكت' : how === 'base' ? sk ? `${nm} ${fem ? 'لمست' : 'لمس'} الحيطة قبلك` : 'لمست الحيطة ونجيت' : sk ? `الوقت خلص و${nm} لسه ${fem ? 'مستخبية' : 'مستخبي'}` : 'محدش لقاك';
    const w = hs.sp ? KIND[(spot(hs.sp) || {}).kind]?.w : '';
    ctx.modal(`<div style="text-align:center"><div style="font-size:60px">${how === 'catch' ? '😂' : how === 'base' ? '🏃' : '🫣'}</div><h3 style="margin:4px 0">${t}</h3>${w ? `<p style="color:var(--muted)">${sk ? `كان${fem ? 'ت' : ''}` : 'كنت'} ${w}</p>` : ''}<p style="font-weight:800">${win ? '+40 ج ليك 🏆' : ''}</p><button class="btn primary" id="hsAgain">${b ? 'العب تاني 🔁' : 'نبدّل الأدوار 🔁'}</button></div>`);
    $('hsAgain').onclick = () => { $('modal').classList.add('hide'); if (b) { onHs(null); startBot(); return; } if (!P() || !hs) return; net.set('hs', { id: Date.now(), seeker: hs.hider, hider: hs.seeker, phase: 'hide', t0: now(), base: basePos(), v: 2 }); };
    ui.close();
  }
  function reset() { S = null; air = 1; ex = 0; still = numb = stun = lunge = outK = 0; Object.assign(my, { i: null, k: 0, b: 0, g: 0, r: 0, a: null, y: m_() ? m_().yaw : 0 }); sent = ''; eye.at = null; eye.turn = null; eye.pitch = null; away = 0; }
  function free(c) { if (!c) return; c._lowK = 0; c._hin = 0; c._in = null; c.noApart = false; c._low = 0; if (c.body) c.body.scale.set(1, 1, 1); if (c.root) { c.root.visible = true; c.root.userData.hideTag = false; if (!c.pose) c.root.position.y = 0; if (c.blob) c.blob.visible = true; } }
  function cleanup() {
    const me = m_(); if (my.i) leave(null, true); free(me); for (const m of ctx.mates ? ctx.mates() : []) free(m.char); { const p = ctx.partner(); p && free(p.char); }
    setProps(false); animProps(9); killBot(); hsBot = false; scene_ = null; setBusy(false); ui.close(); ctx.set3D && ctx.set3D(null); ctx.setHear && ctx.setHear(null); reset(); if (me && ['count', 'scared', 'laugh'].includes(me.mode)) me.act('idle'); ctx.publish({ hd: null, act: null, face: null });
  }

  /* ================= السمع ================= */
  const muffled = p => { const me = m_(), a = roomOf(me.pos.x, me.pos.z), b = roomOf(p.x, p.z); if (a === b) return 0; const m = ctx.muffle ? ctx.muffle(me.pos.x, me.pos.z, p.x, p.z) : 1; return m > .9 ? 1 : 2; };
  const hearing = (p, d) => { const m = d < .6 ? 0 : muffled(p); return m === 0 ? { g: 1, hz: 18000 } : m === 1 ? { g: .74, hz: Math.max(900, 3000 - d * 130) } : { g: .46, hz: Math.max(360, 950 - d * 40) }; };
  // العلامة على حرف الشاشة: عشان اللي سماعته بتطلّع صوت من ناحية واحدة يعرف الصوت جاي منين برضه
  const ears = {};
  function heard(name, p, vol, near, far) {
    const ic = ICON[name], me = m_(); if (!ic || !hs || hs.phase === 'end' || !me) return; const dx = p.x - me.pos.x, dz = p.z - me.pos.z, d = Math.hypot(dx, dz); if (d < .95) return;
    const s = vol * Math.pow(clamp(1 - (d - near) / (far - near), 0, 1), 1.5) * hearing(p, d).g; if (s < .035) return; const y = ctx.camYaw ? ctx.camYaw() : me.yaw; ears[name] = (ears[name] || 0) + 1; ui.cue(wrap(y - Math.atan2(dx, dz)), clamp(s * 1.9, 0, 1), ic);
  }
  // خطوة: بتعلى مع السرعة. الموطّي بيتسحّب من غير صوت تقريبًا
  function steps(c, dt, mine) {
    const p = c.pos, o = c._hst || (c._hst = { x: p.x, z: p.z, v: 0, t: 0 }), d = Math.hypot(p.x - o.x, p.z - o.z); o.x = p.x; o.z = p.z; if (d > 1 || dt <= 0) return; o.v += (Math.min(5, d / dt) - o.v) * Math.min(1, dt * 9); c._v = o.v;
    if (c.mode !== 'walk' || o.v < .35 || c._hin) { o.t = Math.min(o.t, .12); return; }
    if ((o.t -= dt) > 0) return; const low = (c._lowK || 0) > .45, run = o.v > 2.55; o.t = low ? .62 : clamp(.78 / o.v, .27, .6);
    sfx(ctx.stepName ? ctx.stepName(p.x, p.z) : 'stWood', { at: { x: p.x, z: p.z }, vol: (low ? .13 : run ? 1.5 : o.v > 1.5 ? .85 : .3) * (mine ? .7 : 1), near: 1.2, far: low ? 2.6 : run ? 17 : o.v > 1.5 ? 10 : 4.5 });
  }
  const tired = c => { const v = c._v || 0; c._ex = clamp((c._ex || 0) + (v > 2.55 ? 1 / 5 : c._hin || v < .4 ? -1 / 8 : -1 / 12) * (c._edt || .016), 0, 1); return c._ex; };
  function breathing(c, dt, st, mine, scared) {
    c._edt = dt; const e = tired(c); if (st.g !== c._hg) { if (c._hg !== undefined && st.g) sfx('hsGasp', { at: { x: c.pos.x, z: c.pos.z }, vol: mine ? .7 : 1, near: 1.4, far: 9 }); c._hg = st.g; }
    if (st.r !== c._hr) { if (c._hr !== undefined && st.r) sfx(Math.random() < .5 ? 'cloth' : 'creak', { at: { x: c.pos.x, z: c.pos.z }, vol: .8, near: 1.4, far: 8 }); c._hr = st.r; }
    if (st.b) { c._bt = .5; return; } if ((c._bt = (c._bt || 0) - dt) > 0) return; const hard = e > .32; c._bt = hard ? 1.75 : 3.5; if (mine && !hard && !scared) return;
    sfx(hard ? 'hsPant' : 'hsBr', { at: { x: c.pos.x, z: c.pos.z }, vol: (hard ? .55 + e * .6 : scared ? .75 : .5) * (mine ? .55 : 1), near: .7, far: hard ? 7 : scared ? 3.6 : 2.7 });
  }

  /* ================= المستخبي ================= */
  function toggleLow() { if (!hs || hs.phase === 'end' || my.i) return; my.k = my.k ? 0 : 1; if (my.k) sfx('cloth', { at: { x: m_().pos.x, z: m_().pos.z }, vol: .3, far: 2.5 }); send(true); }
  function holdBreath(v) { if (!hs || !iHide() || hs.phase === 'end') return; if (v) { if (air < .12 || my.b) return; my.b = 1; sfx('hsHold', { vol: .8 }); } else { if (!my.b) return; my.b = 0; if (air < .3) { my.g++; } else sfx('hsBr', { vol: .35 }); } send(true); }
  function enter(s) {
    const me = m_(), p = pos(s); me.path = []; me.clearPose && me.pose && me.clearPose(); me.mode = 'idle'; my.i = s.id; my.k = s.d.k; S = { s, t: 0, gate: gateOf(s, me.pos) }; ent[s.id] = performance.now() + 850; me.noApart = true; me._from = [me.pos.x, me.pos.z, me.yaw]; setBusy(true); still = 0; outK = 0;
    const y = s.it.ry + s.d.yaw; eye.at = [p[0], s.d.ey, p[1]]; eye.yaw = s.d.lie || s.kind === 'table' ? Math.atan2(S.gate[0] - s.it.x, S.gate[1] - s.it.z) : s.it.ry; eye.cl = s.d.lie || s.kind === 'table' ? 1.25 : .95; if (s.d.ex) { const c = local(s.it, 0, s.d.ex); eye.at = [c[0], s.d.ey, c[1]]; } if (s.d.lie || s.kind === 'table') { const l = Math.abs((S.gate[0] - s.it.x) * Math.cos(s.it.ry) - (S.gate[1] - s.it.z) * Math.sin(s.it.ry)), u = s.d.lie ? .66 : l > .7 ? .72 : .55; eye.at = [s.it.x + (S.gate[0] - s.it.x) * u, s.d.ey, s.it.z + (S.gate[1] - s.it.z) * u]; }
    eye.turn = eye.yaw; eye.hideBody = true; ui.veil(s.d.veil); sfx(s.d.snd, { at: at(s.id), vol: .7, far: 11 }); setTimeout(() => { if (my.i === s.id && s.kind === 'ward') sfx('doorClose', { at: at(s.id), vol: .4, far: 9 }); }, 950); updHs({ sp: s.id }); send(true);
  }
  function leave(dir, quiet) {
    const s = S && S.s || spot(my.i), me = m_(); my.i = null; my.k = 0; S = null; eye.at = null; ui.veil(null); me.noApart = false; me._hin = 0; me.body.scale.set(1, 1, 1); if (me.blob) me.blob.visible = true; setBusy(false); outK = 0; if (!s) return;
    let G = gates(s); if (!G.length) G = [world.grid.nearestFree(s.it.x, s.it.z, 3) || [me.pos.x, me.pos.z]]; const sc = seekerChar(), sc_ = g => (dir ? ((g[0] - s.it.x) * dir[0] + (g[1] - s.it.z) * dir[1]) * 1.4 : 0) + (sc && sc !== me ? Math.min(1.2, Math.hypot(g[0] - sc.pos.x, g[1] - sc.pos.z)) : 0); G.sort((a, b) => sc_(b) - sc_(a)); const g = clearOf(G[0], sc !== me ? sc : null);
    me.place(g[0], g[1], Math.atan2(g[0] - s.it.x, g[1] - s.it.z)); me.mode = 'idle'; me._from = null; if (!quiet) { ent[s.id] = performance.now() + 700; sfx(s.d.snd, { at: at(s.id), vol: .8, far: 12 }); } send(true);
  }
  // المستخبي باين منه إيه لحد داخل الأوضة؟ (كل شوية من نقطة)
  function coverTick(dt) {
    if ((cov.t -= dt) > 0) return; cov.t = .13; const me = m_(); if (my.i) { ui.cover('مداري كويس', 'ok'); return; } const r = roomOf(me.pos.x, me.pos.z); let L = VIEW[r];
    if (!L) { L = [0, 1, 2, 3].map(i => [me.pos.x + Math.sin(i * PI / 2) * 4.5, me.pos.z + Math.cos(i * PI / 2) * 4.5]); } if (r !== cov.room) { cov.room = r; cov.r = {}; cov.i = 0; }
    const i = cov.i++ % L.length; if (Math.hypot(L[i][0] - me.pos.x, L[i][1] - me.pos.z) < 1) delete cov.r[i]; else cov.r[i] = sense.parts(V().set(L[i][0], 1.62, L[i][1]), me);
    const R = Object.values(cov.r); if (cov.i < L.length) return; const all = new Set(); let full = 0; for (const q of R) { q.seen.forEach(x => all.add(x)); if (q.n > 6) full++; }
    if (!all.size) ui.cover(`${g_('مداري', 'مدارية')} كويس`, 'ok'); else if (full) ui.cover(`${g_('باين', 'باينة')} لأي حد داخل`, 'bad'); else ui.cover(`باين من${g_('ك', 'ك')} ${[...all].slice(0, 2).join(' و')}`, 'mid');
  }

  /* ================= اللي بيدوّر ================= */
  function openSpot(s) {
    const me = m_(), g = gateOf(s, me.pos), l = [g[0] - s.it.x, g[1] - s.it.z], c = Math.cos(s.it.ry), n = Math.sin(s.it.ry), dx = l[0] * c - l[1] * n, dz = l[0] * n + l[1] * c, side = s.kind === 'table' ? Math.abs(dz) / .57 >= Math.abs(dx) / .92 ? dz > 0 ? 0 : 1 : dx > 0 ? 2 : 3 : 0;
    me.path = []; me.mode = 'idle'; me._from = [me.pos.x, me.pos.z, me.yaw]; S = { s, t: 0, gate: g, side, peek: s.kind === 'bed' || s.kind === 'table' }; my.a = s.id; setBusy(true); eye.hideBody = false; eye.turn = Math.atan2(s.it.x - g[0], s.it.z - g[1]); me.targetYaw = eye.turn;
    if (S.peek) { const k = s.kind === 'bed' ? .32 : .3; eye.at = [g[0] + (s.it.x - g[0]) * k * .5, s.kind === 'bed' ? .17 : .5, g[1] + (s.it.z - g[1]) * k * .5]; eye.yaw = eye.turn; eye.cl = 1.2; my.k = s.kind === 'bed' ? 1.35 : 1; }
    updHs({ op: { ...(hs.op || {}), [s.id]: { t: now(), s: side } } }); send(true);
  }
  function unpeek() { if (!S) return; S = null; my.a = null; my.k = 0; eye.at = null; setBusy(false); send(true); }
  // المكان اتفتح وأنا قدامه: اللي جواه باين وفي طول إيدي
  const bare = h => { if (S && S.s.id === h) return S.t > .75; const s = spot(h), me = m_(); if (!s || s.kind === 'bed' || s.kind === 'table' || !openOf(h)) return false; const p = pos(s); return Math.hypot(p[0] - me.pos.x, p[1] - me.pos.z) < 1.75; };
  const inReach = () => { const me = m_(), c = hiderChar(); if (!c) return false; const h = my_in(c); if (h) return bare(h); return Math.hypot(me.pos.x + me.nud.x - c.pos.x - c.nud.x, me.pos.z + me.nud.z - c.pos.z - c.nud.z) < 2.1 && vis; };
  const my_in = c => c === bot ? bot._in : c === m_() ? my.i : mateHd()?.i || null;
  function grab() {
    if (!hs || hs.phase !== 'seek' || lunge > 0 || stun > 0) return; const c = hiderChar(); if (!c) return; if (my_in(c)) { caught(); return; }
    const me = m_(); lunge = .42; me._reach = performance.now(); me.face(c.pos.x, c.pos.z); try { navigator.vibrate && navigator.vibrate(15); } catch { } sfx('cloth', { vol: .5 });
  }
  function caught() { if (!hs || hs.phase !== 'seek') return; updHs({ phase: 'end', found: true, how: 'catch', winner: hs.seeker }); }
  function seekTick(dt) {
    const me = m_(), c = hiderChar(); if (!c) return;
    if ((visT -= dt) <= 0) { visT = .1; const h = my_in(c); vis = h ? bare(h) : sense.parts(sense.eyeOf(me, eye.at ? eye.at[1] : null), c, 1).n > 0; }
    if (stun > 0) stun -= dt; const d = Math.hypot(me.pos.x + me.nud.x - c.pos.x - c.nud.x, me.pos.z + me.nud.z - c.pos.z - c.nud.z);
    if (lunge > 0) { lunge -= dt; if (d > .55) { const q = dt * 2.6, nx = me.pos.x + (c.pos.x - me.pos.x) / d * q, nz = me.pos.z + (c.pos.z - me.pos.z) / d * q; if (world.grid.freeAt(nx, nz)) { me.pos.x = nx; me.pos.z = nz; } } if (lunge <= .2 && d < REACH * .78 && vis && !my_in(c)) { caught(); return; } if (lunge <= 0) { stun = .75; toast('فلت منك', 1100); } }
    else if (!my_in(c) && vis && d < .62) { caught(); return; }
    if (S) {
      S.t += dt; const I = ctx.input ? ctx.input() : { x: 0, y: 0 }; if (S.t > 1 && !S.peek) { S = null; my.a = null; setBusy(false); send(true); } else if (S.peek && S.t > .8 && Math.hypot(I.x, I.y) > .45) { unpeek(); }
    }
    let q = null; if (inReach()) q = [g_('امسك', 'امسكي'), 'r', grab]; else if (S && S.peek) q = [g_('قوم', 'قومي'), '', () => S && S.t > .6 && unpeek()]; else if (!S) { const s = nearSpot(me, ctx.camYaw ? ctx.camYaw() : me.yaw); if (s && !(hs.op && hs.op[s.id] && openOf(s.id) && s.kind !== 'bed' && s.kind !== 'table')) q = [s.d.out[me.g === 'f' ? 1 : 0], '', () => openSpot(s)]; }
    A = q ? { run: q[2] } : null; ui.act(q && q[0], q && q[1]);
    const l = left(hs.t0, SEEK_T); ui.time(`${g_('دوّر', 'دوّري')} <b>${clock(l)}</b>`); if (l <= 0) updHs({ phase: 'end', found: false, how: 'time', winner: hs.hider });
  }
  const clock = s => { s = Math.ceil(s); return ar(`${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`); };
  function hideTick(dt) {
    const me = m_(), sc = seekerChar(), seek = hs.phase === 'seek', I = ctx.input ? ctx.input() : { x: 0, y: 0 }, mag = Math.hypot(I.x, I.y), ds = seek && sc ? Math.hypot(sc.pos.x - me.pos.x, sc.pos.z - me.pos.z) : 99;
    // النَفَس: كاتمه بيخلص، ولو جري الأول بيخلص أسرع
    if (my.b) { air -= dt / (9 - 4.5 * (me._ex || 0)); if (air <= 0) { air = 0; my.b = 0; my.g++; send(true); toast('نفسك خلص وطلع بصوت', 1500); } } else air = Math.min(1, air + dt / 5);
    if (my.i && S) {
      S.t += dt; if (S.t > .7 && mag > .55) { if ((outK += dt) > .16) { const y = ctx.camYaw ? ctx.camYaw() : 0, a = y + Math.atan2(-I.x, -I.y); leave([Math.sin(a), Math.cos(a)]); if (seek) toast(`${g_('اجري', 'اجري')} على الحيطة`, 1300); } } else outK = 0;
    }
    // قاعد متني كتير في نفس الحتة: رجله بتنمّل وبتتحرك غصب عنه
    if (seek && (my.i || my.k) && (me._v || 0) < .3) { still += dt; if (still > 45 && (numb -= dt) <= 0) { numb = 15 + Math.random() * 9; if (still > 46) { my.r++; send(true); toast('رجلك نمّلت واتحركت غصب عنك', 1800); } } } else if ((me._v || 0) > .5) { still = 0; numb = 0; }
    if (ds < 4.2 && (heartT -= dt) <= 0) { heartT = clamp(ds / 3.4, .36, 1.2); sfx('heart', { vol: clamp(1.15 - ds / 4.4, .1, 1) }); }
    const b = hs.base, db = dist(me.pos, [b.x, b.z]); if (seek && db > 2.2) away = 1;
    if (seek && !my.i && db < BASE_D && (away || (now() - hs.t0) > 4000)) { updHs({ phase: 'end', found: false, how: 'base', winner: uid(), base: { ...b, hit: 1 } }); return; }
    let q = null; if (my.i) { if (S && S.t > .7) q = [g_('اطلع', 'اطلعي'), '', () => leave(null)]; } else { const s = nearSpot(me); if (s && !(sc && my_in(sc))) q = [s.d.inn[me.g === 'f' ? 1 : 0], 'g', () => enter(s)]; }
    A = q ? { run: q[2] } : null; ui.act(q && q[0], q && q[1]); ui.low(my.i ? null : my.k ? g_('قوم', 'قومي') : g_('وطّي', 'وطّي'), !!my.k); ui.breath(seek && !(mag > .2 && !my.k && !my.i), air, ds < 4.5 && !my.b); coverTick(dt);
    ui.time(seek ? `${away && !my.i && (me._v || 0) > 2.5 ? g_('المس الحيطة', 'المسي الحيطة') : `${g_('مستخبي', 'مستخبية')}`} <b>${clock(left(hs.t0, SEEK_T))}</b>` : `${g_('استخبى', 'استخبي')} <b>${ar(Math.ceil(left(hs.t0, HIDE_T)))}</b>`);
  }

  /* ================= الجسم على حاله عند الاتنين ================= */
  function posture(c, st, dt, mine) {
    if (!c || !c.model) return; c.root.userData.hideTag = true; c._low = 1; const s = st.i ? spot(st.i) : null;
    // موطّي وواقف مكانه: بيتلم على نفسه وينزل أكتر عشان يداري راسه، وأول ما يتحرك بيرجع للتسحّب
    const sit = st.k === 1 && !st.a && !s && c.mode !== 'walk' && !c.path.length && c !== seekerChar(); c._sqT = sit ? (c._sqT || 0) + dt : 0; const kT = scene_ && !scene_.in ? 0 : c._sqT > .45 ? 1.62 : st.k || 0;
    c._lowK = (c._lowK || 0) + clamp(kT - (c._lowK || 0), -dt * 3.6, dt * 3.6);
    if (s) {
      const p = pos(s), y = s.it.ry + s.d.yaw; if (!c._hin) { c._hin = .001; if (!mine || !c._from) c._from = [c.pos.x, c.pos.z, c.yaw]; if (!mine) { ent[s.id] = performance.now() + 850; sfx(s.d.snd, { at: at(s.id), vol: .7, far: 11 }); } }
      c._hin = Math.min(1, c._hin + dt / .75); c.noApart = true; c.path = []; if (c.mode === 'walk') c.mode = 'idle'; if (c.pose) c.clearPose(); const k = sm(c._hin), f = c._from; c.pos.x = f[0] + (p[0] - f[0]) * k; c.pos.z = f[1] + (p[1] - f[1]) * k; c.root.position.y = s.d.y * k; c.targetYaw = y; c.yaw = f[2] + wrap(y - f[2]) * k; c.root.rotation.y = c.yaw;
      if (s.d.lie) { if (c.blob) c.blob.visible = k < .5; const b = c.body; if (k < .5) lowPose(c, k * 3, { dt }); else { const u = sm((k - .5) * 2); b.rotation.order = 'YXZ'; b.rotation.set(-PI / 2 * u, 0, 0); b.position.set(0, .125 * u, 0); b.scale.set(1, 1, 1 - .1 * u); b.updateMatrixWorld(true); const h = B(c, 'Head'); if (h) { const a = wrap(Math.atan2(c._from[0] - p[0], c._from[1] - p[1]) - y) > 0 ? -1 : 1; spin(h, V().set(Math.sin(y), 0, Math.cos(y)), a * .95 * u); } } return; }
    } else if (c._hin) { c._hin = 0; if (!mine) { c.noApart = false; c.body.scale.set(1, 1, 1); if (c.blob) c.blob.visible = true; const g = c._from; c.root.position.y = 0; const sp = c._lastIn && spot(c._lastIn); if (sp) { ent[sp.id] = performance.now() + 700; sfx(sp.d.snd, { at: at(sp.id), vol: .8, far: 12 }); } } else c.root.position.y = 0; }
    c._lastIn = st.i || c._lastIn;
    if (!st.i && !mine && c.mode === 'idle' && !c.path.length && !c.pose && st.y !== undefined && hs.phase !== 'end') c.targetYaw = st.y;
    lowPose(c, c._lowK, { dt, bow: st.a && spot(st.a)?.kind === 'bed' ? .55 : 0, arms: !st.a && c.mode !== 'scared' && c.mode !== 'laugh' });
    if (st.a) hands(c, spot(st.a), dt);
    if (c._reach && performance.now() - c._reach < 480) { const o = c === m_() ? hiderChar() : m_(), u = (performance.now() - c._reach) / 480; const q = o && armPoint(o, c.root.position, V()); if (q) hold(c, 'R', q, Math.sin(u * PI), { palm: V().set(0, -.3, 0).add(fwd(c)), g: .3 }); }
  }
  const fwd = c => V().set(Math.sin(c.yaw), 0, Math.cos(c.yaw)), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
  function spin(b, ax, a) { b.parent.getWorldQuaternion(_q2); _q1.setFromAxisAngle(ax, a).premultiply(_q2.clone().invert()).multiply(_q2); b.quaternion.premultiply(_q1); b.updateMatrixWorld(true); }
  // إيديه وهي بتفتح: على مقابض الضلفتين، أو طرف الستارة، أو طرف المفرش، أو على الأرض وهو بيبص تحت السرير
  function hands(c, s, dt) {
    if (!s) return; if (c._ha !== s.id) { c._ha = s.id; c._ht = 0; } c._ht += dt; const t = c._ht, k = Math.min(1, t / .28), o = s.it.obj, W = (x, y, z, p) => (p || o).localToWorld(V().set(x, y, z)); o.updateWorldMatrix(true, true);
    if (s.kind === 'ward') { const u = k * clamp((1.15 - t) / .3, 0, 1), d = o.userData.doors; if (!d || u <= 0) return; d.forEach((q, i) => { const sd = i ? 1 : -1, P = W(-sd * .69, 1.14, .1, q.p), l = P.clone().sub(c.root.position).applyAxisAngle(V().set(0, 1, 0), -c.yaw).x > 0 ? 'L' : 'R'; hold(c, l, P, u, { g: .7 }); }); }
    else if (s.kind === 'shower') { const u = k * clamp((1.2 - t) / .3, 0, 1), p = props.cur; if (p && u > 0) hold(c, 'R', W(-.53 + 1.06 * p.c.scale.x - .02, 1.32, .53), u, { g: .8 }); }
    else if (s.kind === 'table') { const p = props.cloth; if (!p) return; const h = p.sk[p.sd], P = W(-.12, -.6, .02, h); hold(c, 'R', P, k * (hs.phase === 'end' ? 0 : 1), { g: .85 }); }
    else { const f = fwd(c), l = V().set(f.z, 0, -f.x); for (const [sd, sg] of [['L', 1], ['R', -1]]) hold(c, sd, V().copy(c.root.position).setY(.05).addScaledVector(f, .42).addScaledVector(l, sg * .2), k, { fing: f.clone(), palm: V().set(0, -1, 0), g: .05 }); }
  }
  function coverEyes(c) {
    if (!c || !c.model || !c.armIK || !c.root.visible) return; const h = B(c, 'Head'); if (!h) return; const a = h.getWorldPosition(V()), f = fwd(c), r = V().set(-f.z, 0, f.x); a.addScaledVector(f, .125).add(V().set(0, .055, 0));
    for (const [sd, sg] of [['L', -1], ['R', 1]]) c.grab(sd, a.clone().addScaledVector(r, .042 * sg), V().set(0, 1, 0).addScaledVector(r, -.45 * sg).addScaledVector(f, -.15), f.clone().negate(), r.clone().multiplyScalar(sg).add(V().set(0, -.6, 0)), .12);
  }
  // المسكة: إيد على كتفه، خضّة، وبعدين الاتنين بيضحكوا. ولمس الحيطة: كفّه عليها
  function sceneTick() {
    if (!scene_ || !hs) return; const t = (performance.now() - scene_.t) / 1000, me = m_(), hc = hiderChar(), sc = seekerChar(); if (!hc) return;
    if (scene_.how === 'catch' && sc) {
      const inn = scene_.in, ik = inn && spot(inn)?.kind; if (inn && sc === me && (ik === 'ward' || ik === 'shower')) { const f = scene_.at || (scene_.at = [me.pos.x, me.pos.z]), dx = hc.pos.x - f[0], dz = hc.pos.z - f[1], d = Math.hypot(dx, dz) || 1, q = clamp(d - .74, 0, .28) * sm(t / .3); me.pos.x = f[0] + dx / d * q; me.pos.z = f[1] + dz / d * q; }
      if (sc === me && t < 1.6 && !inn) { const dx = hc.pos.x - me.pos.x, dz = hc.pos.z - me.pos.z, d = Math.hypot(dx, dz); if (d > .74 && d < 2.6) { const q = Math.min(d - .74, .03 + (d - .74) * .14), x = me.pos.x + dx / d * q, z = me.pos.z + dz / d * q; if (world.grid.freeAt(x, z)) { me.pos.x = x; me.pos.z = z; } } }   // خطوة لقدام لحد ما إيده توصل
      const u = sm(t / .22) * (1 - sm((t - 1.9) / .5)), P = armPoint(hc, sc.root.position, V()); if (P && eye.at && sc === me && P.distanceTo(V().set(...eye.at)) > .55) { const e = V().set(...eye.at); P.sub(e).setLength(.55).add(e); } if (P && ik !== 'bed' && P.distanceTo(sc.root.position) < 2.6) hold(sc, 'R', P.setY(P.y + .02), u, { fing: fwd(sc).add(V().set(0, -.1, 0)), palm: V().set(fwd(sc).z, -.25, -fwd(sc).x).multiplyScalar(1), g: .5 });
      if (t > 1.05 && !scene_.laugh) { scene_.laugh = 1; if (!me.path.length) { me.act('laugh'); ctx.publish({ act: 'laugh', obj: null, face: null }); } if (bot) bot.act('laugh'); sfx('laugh', { g: me.g, vol: .6 }); const o = me === hc ? sc : hc; setTimeout(() => sfx('laugh', { g: o.g, at: { x: o.pos.x, z: o.pos.z }, vol: .7 }), 260); }
    }
    if (scene_.how === 'base') { const b = hs.base; { const k = .16; hc.pos.x += (b.x - hc.pos.x) * k; hc.pos.z += (b.z + .03 - hc.pos.z) * k; hc.targetYaw = Math.atan2(b.fx - b.x, b.fz - b.z); } const u = sm(t / .16) * (1 - sm((t - 1.7) / .5)), y = hc.g === 'f' ? 1.32 : 1.42; hold(hc, 'R', V().set(hc.pos.x - .1, y, 5.915), u, { fing: V().set(0, 1, 0), palm: V().set(0, 0, 1), g: .05 }); if (hc === bot) bot.targetYaw = 0; if (t > 1.2 && !scene_.laugh) { scene_.laugh = 1; if (me === hc) { me.act('laugh'); ctx.publish({ act: 'laugh', obj: null, face: null }); } sfx('laugh', { g: hc.g, at: { x: hc.pos.x, z: hc.pos.z }, vol: .7 }); } }
    if (t > SCENE / 1000 && scene_.laugh === 1) { scene_.laugh = 2; if (me.mode === 'laugh') { me.act('idle'); ctx.publish({ act: null, face: null }); } if (bot && bot.mode === 'laugh') bot.act('idle'); }
  }

  /* ================= الكمبيوتر ================= */
  function startBot() { hsBot = true; setHs({ id: Date.now(), seeker: uid(), hider: 'bot', phase: 'hide', t0: now(), base: basePos(), v: 2 }); }
  function spawnBot() {
    if (bot || !ctx.Character) return; const g = m_().g === 'f' ? 'm' : 'f'; bot = new ctx.Character({ g, look: { model: g === 'f' ? 'rb_f_2' : 'rb_m_3' }, name: 'الكمبيوتر' }); scene.add(bot.root);
    const b = hs.base, q = world.grid.nearestFree(b.x + 1.2, b.z - .8, 2) || [b.x, b.z]; bot.place(q[0], q[1], 0); AI = { st: { i: null, k: 0, b: 0, g: 0, r: 0 }, k: 0, L: [], n: 0, to: null, moved: 0, wait: 0, fear: 0, air: 1, still: 0, numb: 0 };
  }
  function killBot() { if (!bot) return; scene.remove(bot.root); try { bot.dispose && bot.dispose(); } catch { } bot = null; AI = null; }
  // أماكن كتير عشوائية جنب العفش، وبنقيس كل واحد باين قد إيه من باب الأوضة ونصها (حبة كل لقطة)
  function botPlan(avoid) {
    AI.L = []; AI.best = null; AI.n = 0; const H = [], g = world.grid; for (const k in world.movables) { const e = world.movables[k]; if (!e.obj.visible || Math.max(e.foot[0], e.foot[1]) < .5 || Math.abs(e.x) > 8 || Math.abs(e.z) > 6) continue; for (let i = 0; i < 5; i++) { const a = Math.random() * PI * 2, r = Math.max(e.foot[0], e.foot[1]) / 2 + .1 + Math.random() * .6, q = [e.x + Math.sin(a) * r, e.z + Math.cos(a) * r]; if (g.freeAt(q[0], q[1]) && Math.abs(q[0]) < 7.8 && Math.abs(q[1]) < 5.8) H.push(q); } }
    H.sort(() => Math.random() - .5); AI.L = H.slice(0, 60).map(p => ({ p })); if (Math.random() < .55 || !AI.L.length) for (const s of spots()) if (Math.random() < .6 || !AI.L.length) AI.L.push({ s, p: gateOf(s, bot.pos) }); if (avoid) AI.L = AI.L.filter(q => q.p && Math.hypot(q.p[0] - avoid.x, q.p[1] - avoid.z) > 4.5); AI.picking = 1;
  }
  function botThink() {
    for (let i = 0; i < 2 && AI.n < AI.L.length; i++) { const q = AI.L[AI.n++]; if (!q.p) continue; let e; if (q.s) e = .06 + Math.random() * .3; else { const r = roomOf(q.p[0], q.p[1]), W = VIEW[r]; if (!W) continue; { e = 0; for (const w of W) e += sense.ghost(V().set(w[0], 1.62, w[1]), q.p[0], q.p[1]); e = e / W.length + Math.random() * .16; } } if (!AI.best || e < AI.best.e) AI.best = { ...q, e }; }
    if (AI.n >= AI.L.length || (AI.n > 16 && hs.phase === 'seek')) { AI.picking = 0; botGo(AI.best || AI.L[0]); }
  }
  function botGo(q) { if (!q || !q.p) return; botOut(true); AI.to = q; const path = world.grid.find(bot.pos.x, bot.pos.z, q.p[0], q.p[1]); if (!path) { bot.place(q.p[0], q.p[1], bot.yaw); botIn(q); return; } bot.speed = hs.phase === 'hide' ? 2.8 : 1.05; AI.st.k = hs.phase === 'hide' ? 0 : 1; bot.walk(path, () => botIn(q)); }
  function botIn(q) { bot.path = []; bot.mode = 'idle'; AI.to = null; AI.still = 0; AI.st.a = null; if (q.s) { bot._in = q.s.id; AI.st.i = q.s.id; AI.st.k = q.s.d.k; bot._from = [bot.pos.x, bot.pos.z, bot.yaw]; } else { AI.st.k = 1; const e = Object.values(world.movables).sort((a, b) => Math.hypot(a.x - bot.pos.x, a.z - bot.pos.z) - Math.hypot(b.x - bot.pos.x, b.z - bot.pos.z))[0]; if (e) bot.face(e.x, e.z); } updHs({ sp: q.s ? q.s.id : null }); }
  function botSettle() { if (AI.to || AI.picking) { const q = AI.to || AI.best; if (q && q.p) { bot.path = []; bot.place(q.p[0], q.p[1], bot.yaw); AI.picking = 0; botIn(q); } } }
  function botTick(dt) {
    if (!bot || !hs) return; bot.update(dt); if (hs.phase === 'end') return; if (AI.picking) botThink(); if (hs.phase !== 'seek') return;
    const me = m_(), d = Math.hypot(me.pos.x - bot.pos.x, me.pos.z - bot.pos.z), el = (now() - hs.t0) / 1000, b = hs.base, db = dist(bot.pos, [b.x, b.z]), dm = dist(me.pos, [b.x, b.z]); if (AI.dash) { bot.speed = 3; if (db < BASE_D) updHs({ phase: 'end', found: false, how: 'base', winner: 'bot', base: { ...b, hit: 1 } }); if (AI.dash === 1 && !bot.path.length && db >= BASE_D) AI.dash = 0; return; }
    const near = d < 3.4, st = AI.st; if (near && !st.b && AI.air > .5 && Math.random() < dt * 1.6) st.b = 1; if (st.b) { AI.air -= dt / 8; if (AI.air <= 0 || !near && Math.random() < dt) { if (AI.air < .12) st.g++; st.b = 0; } } else AI.air = Math.min(1, AI.air + dt / 5);
    AI.still += dt; if (AI.still > 38 && (AI.numb -= dt) <= 0) { AI.numb = 12 + Math.random() * 8; st.r++; }
    const run = () => { const p = world.grid.find(bot.pos.x, bot.pos.z, b.x, b.z); if (!p) return false; botOut(true); AI.to = null; AI.picking = 0; st.k = 0; bot.speed = 3; const q = world.grid.find(bot.pos.x, bot.pos.z, b.x, b.z); if (!q) return false; AI.dash = 1; bot.walk(q); return true; };
    // شافني وأنا شايفه وقريب: بيتخض لحظة وبيجري على الحيطة
    if (vis && d < 3.6 && !bot._in && Math.abs(wrap(Math.atan2(bot.pos.x - me.pos.x, bot.pos.z - me.pos.z) - (ctx.camYaw ? ctx.camYaw() : me.yaw))) < .8) { if ((AI.fear += dt) > .55) run(); return; } AI.fear = Math.max(0, AI.fear - dt); if (AI.to || AI.picking) return;
    if (el > 12 && dm > 7.5 && dm > db * .9 + 1.5 && d > 5 && Math.random() < dt * (AI.force ? 9 : .05)) { run(); return; }
    if (el > 22 && AI.moved < 2 && d > 5.5 && !vis && Math.random() < dt * .035) { AI.moved++; botPlan(me.pos); }
  }

  /* ================= الدوسة على الشاشة ================= */
  // وقت اللعبة الدوسة مبتفتحش قوايم، غير الأبواب (تسيبها مفتوحة وتداري وراها، أو تقفلها)
  function hsTap(r, hits) {
    if (!hs || hs.phase === 'end') return false; const c = hiderChar(); if (iSeek() && hs.phase === 'seek' && c && inReach() && r.intersectObject(c.root, true).length) { grab(); return true; }
    for (const h of hits) { const id = h.object.userData.item; if (id && String(id).startsWith('door_')) { const d = world.items[id], me = m_(); if (d && Math.hypot(d.x - me.pos.x, d.z - me.pos.z) < 2.6 && !my.i && !S && !(iSeek() && hs.phase === 'hide')) ctx.doorTap && ctx.doorTap(id); return true; } if (id || h.object.userData.floor) break; } return true;
  }

  /* ================= كل فريم ================= */
  function hsTick(dt) {
    animProps(dt); botTick(dt); const me = m_(); [me, P()?.char, ...(ctx.mates ? ctx.mates().map(m => m.char) : [])].forEach((c, i, a) => c && c.mode === 'count' && a.indexOf(c) === i && coverEyes(c)); if (!hs || !me) return;
    if (ctx.place() !== 'home') { quit(); return; }
    const p = hsBot ? null : P(); if (!hsBot) { if (!p || (p.data.place || 'home') !== 'home') { if ((lostT += dt) > 7) { toast('الاستغماية وقفت عشان التاني خرج', 2400); quit(); return; } } else lostT = 0; }
    const C = p && p.char, st = mateHd() || { k: 0 };
    if (hs.phase === 'hide') {
      const T = hs.hider === 'bot' ? BOT_HIDE_T : HIDE_T, l = left(hs.t0, T), el = T - l, gap = (T - 2.6) / 10, n = clamp(Math.floor((el - .9) / gap) + 1, 0, 10);
      if (n > cntN) { cntN = n; if (n < 10) sfx('hc' + gSeek() + n, { at: iSeek() ? undefined : { x: hs.base.x, z: hs.base.z }, vol: iSeek() ? .8 : 1.15, near: 2.2, far: 22 }); }
      if (iSeek()) { ui.eyes(ar(Math.max(1, n)), `${g_('غمّض', 'غمّضي')} و${g_('عدّ', 'عدّي')}. ${g_('اسمع', 'اسمعي')} الخطوات رايحة فين`); ui.time(null); }
      if (l <= 0 && (iHide() || (iSeek() && (hs.hider === 'bot' || left(hs.t0, T + 3) <= 0)))) updHs({ phase: 'seek', t0: now() });
    } else ui.eyes(null);
    if (hs.phase !== 'end') { if (iHide()) hideTick(dt); else if (hs.phase === 'seek') seekTick(dt); }
    if (!hs) return; my.y = ctx.camYaw && iSeek() ? ctx.camYaw() : me.yaw; if (iSeek() && me.mode === 'idle' && !me.path.length && hs.phase === 'seek' && !S) me.targetYaw = my.y; if (hs.phase !== 'end') send();
    eye.y = headY(me, me._lowK || 0) + me.root.position.y;
    posture(me, my, dt, true); if (C) posture(C, st, dt, false); if (bot) { bot._hinSt = AI.st.i; posture(bot, AI.st, dt, false); }
    if (hs.phase !== 'end') { steps(me, dt, true); if (C) steps(C, dt); if (bot) steps(bot, dt); const h = hiderChar(), sc = seekerChar(), nr = sc && h && Math.hypot(sc.pos.x - h.pos.x, sc.pos.z - h.pos.z) < 4; if (h) breathing(h, dt, h === me ? my : h === bot ? AI.st : { g: 0, r: 0, ...st }, h === me, nr && hs.phase === 'seek'); if (sc && sc === me) { me._edt = dt; tired(me); } }
    sceneTick();
  }

  /* ================= مع باقي اللعبة ================= */
  const speed = mag => { if (!hs || hs.phase === 'end') return null; if (stun > 0) return .7 * mag; if (my.k) return 1.1 * mag; return mag < .5 ? 2.3 * mag : mag < .93 ? 2.1 * Math.min(1, mag + .12) : iHide() ? 3.15 : 3.05; };
  const eyeNow = () => { if (!hs) return null; if (hs.phase === 'end') return scene_ && scene_.in ? eye : null; if (iSeek() ? hs.phase === 'seek' || hs.phase === 'hide' : !!eye.at) return eye; return null; };
  const dbg = () => ({ ears, hs, vis, bot, AI, props, propsOn, my, S, eye, sense, cov, spots, pos, gateOf, enter, leave, openSpot, unpeek, grab, caught, inReach, botIn, botPlan, spot, scene: scene_, air: () => air, force: () => { if (AI) AI.force = 1; }, A: () => A });
  return { sees: (a, b) => { if (!sense.n) sense.build(ctx.doorOcc ? ctx.doorOcc() : []); return sense.sees(a, b); }, basePos, prep: () => sense.build(ctx.doorOcc ? ctx.doorOcc() : []), hsMenu, onHs, hsTap, hsTick, startBot, dbg, speed, eye: eyeNow, owns: c => !!hs && hs.phase !== 'end' && !!c && (c === m_() || c === bot || c === P()?.char), low: () => hs ? Math.max(0, (m_()?._lowK || 0)) : 0, listen: () => net.on('hs', v => { if (!hsBot) onHs(v); }), get busy() { return !!hs; }, get active() { return hs; } };
}
