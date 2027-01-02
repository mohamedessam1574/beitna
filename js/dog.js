// 🐕 كلب الحراسة (نسخة 140): جيرمن شيبرد حقيقي من dogmodel.js وعقل بيقرر.
// بيته الخشب في الجنينة وجنبه طبق أكل ومية. بالليل بيلف حوالين البيت، ولو الحرامي قرّب ينبح ويجري عليه:
// ساعات الحرامي يهرب على طول، وساعات الكلب يمسكه من هدومه لحد ما تيجوا. لو الحرامي دخل وانتو نايمين النباح بيصحّيكم.
// بيجوع ولو جعان أوي بيحرس أضعف. فسحة بالسلسلة، يجيب الكورة، يتعلم «اقعد» و«هات إيدك» بالتدريج،
// بيجري عليكم لما تيجوا، بينبح على الضيوف والديليفري لحد ما تقوله «خلاص»، وبيجري ورا القطة لحد ما يتعودوا على بعض.
import * as THREE from 'three';
import { addBody } from './bodies.js?v=265';
import { buildDog, loadDog } from './dogmodel.js?v=265';
import { petHand } from './body.js?v=265';

const HOUSE = { x: 10.3, z: 2.0, yaw: -Math.PI / 2 };       // بيت الكلب وبابه ناحية البيت
const DOORPT = [9.25, 2.0];                                   // قدام باب بيته
const BOWL = { x: 9.5, z: 3.05 }, WATER = { x: 9.5, z: 3.4 };
const FRONT = [-4.0, 7.35];                                   // قدام باب البيت من برّه
const PATROL = [[-9.3, 7.4], [-1, 8.0], [9.3, 7.4], [9.3, -7.0], [0, -7.4], [-9.3, -7.0]];
const MEAL = 3 * 3600e3, DRINK = 80 * 60e3, WALK_EVERY = 20 * 3600e3;
const FY = .006;
const NAMES = ['ريكس', 'ماكس', 'روي'];

export function initDog(ctx) {
  const { scene, net, world, sfx, toast } = ctx;
  const now = () => net.now();
  const uid = () => net.uid || 'me';
  const grid = () => ctx.grid();
  const mobile = !!ctx.mobile;
  let D = null, S = {}, plan = null, planId = 0, lastNet = null, brainT = 0, reqSeen = 0;
  let walkBy = null, quietUntil = 0, present = new Set(), lastBarkT = 0;
  const _v = new THREE.Vector3();
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
  const props = new THREE.Group(); props.visible = false; (world.root || scene).add(props);
  const reg = (obj, id) => obj.traverse(o => { if (o.isMesh) { o.userData.item = id; if (!world.pickables.includes(o)) world.pickables.push(o); } });
  const unreg = id => { world.pickables = world.pickables.filter(o => o.userData.item !== id); };

  /* ===================== بيت الكلب والطبق ===================== */
  const kennel = new THREE.Group();
  {
    const wood = M('#9a6a3e', { roughness: .85 }), dark = M('#6e4526', { roughness: .9 }), roofM = M('#a63c2e', { roughness: .8 });
    const W = 1.0, Dp = 1.15, Hh = .72;
    const side = (x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.04, Hh, Dp), wood); m.position.set(x, Hh / 2, 0); m.castShadow = true; kennel.add(m); };
    side(-W / 2); side(W / 2);
    const back = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, .04), wood); back.position.set(0, Hh / 2, -Dp / 2); kennel.add(back);
    // الواجهة فيها باب مقوّس
    const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, Hh); sh.lineTo(0, Hh + .38); sh.lineTo(-W / 2, Hh); sh.lineTo(-W / 2, 0);
    const hole = new THREE.Path(); hole.moveTo(-.22, 0); hole.lineTo(-.22, .34); hole.absarc(0, .34, .22, Math.PI, 0, true); hole.lineTo(.22, 0); hole.lineTo(-.22, 0); sh.holes.push(hole);
    const front = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: false }), wood); front.position.z = Dp / 2 - .04; front.castShadow = true; kennel.add(front);
    const bsh = new THREE.Shape(); bsh.moveTo(-W / 2, Hh); bsh.lineTo(0, Hh + .38); bsh.lineTo(W / 2, Hh); bsh.lineTo(-W / 2, Hh);
    const backTop = new THREE.Mesh(new THREE.ExtrudeGeometry(bsh, { depth: .04, bevelEnabled: false }), wood); backTop.position.z = -Dp / 2 - .02; kennel.add(backTop);
    const roofL = Math.hypot(W / 2 + .08, .38 + .05);
    [-1, 1].forEach(s => { const r = new THREE.Mesh(new THREE.BoxGeometry(roofL, .04, Dp + .16), roofM); r.position.set(s * W / 4, Hh + .2, 0); r.rotation.z = -s * Math.atan2(.38, W / 2); r.castShadow = true; kennel.add(r); });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(W, .05, Dp), dark); floor.position.y = .025; kennel.add(floor);
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(W - .08, Dp - .08), M('#2a1a10')); inner.position.set(0, .06, 0); inner.rotation.x = -Math.PI / 2; kennel.add(inner);
    // اسم الكلب فوق الباب
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(.34, .1), new THREE.MeshBasicMaterial({ color: '#fff' })); sign.position.set(0, Hh + .12, Dp / 2 + .005); kennel.add(sign); kennel.userData.sign = sign;
    // بطانية جوه
    const mat = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .04, 20), M('#3f6aa0', { roughness: 1 })); mat.scale.z = 1.3; mat.position.set(0, .07, -.05); kennel.add(mat);
  }
  kennel.position.set(HOUSE.x, 0, HOUSE.z); kennel.rotation.y = HOUSE.yaw; props.add(kennel);
  const setSign = name => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 76; const g = c.getContext('2d');
    g.fillStyle = '#f4e4c4'; g.fillRect(0, 0, 256, 76); g.strokeStyle = '#6e4526'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 70);
    g.fillStyle = '#4a2c16'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(name || 'الكلب', 128, 40);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; kennel.userData.sign.material.map = t; kennel.userData.sign.material.needsUpdate = true;
  };
  function bowl(col) {
    const g = new THREE.Group();
    const pts = [[0, 0], [.1, 0], [.12, .012], [.135, .07], [.125, .072], [.095, .015], [0, .015]].map(([x, y]) => new THREE.Vector2(x, y));
    const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), M(col, { roughness: .3, metalness: .6 })); b.castShadow = true; g.add(b);
    const fill = new THREE.Mesh(new THREE.CircleGeometry(.095, 20), M('#000')); fill.rotation.x = -Math.PI / 2; g.add(fill); g.userData.fill = fill; return g;
  }
  const foodBowl = bowl('#b8bcc2'), waterBowl = bowl('#b8bcc2');
  foodBowl.position.set(BOWL.x, 0, BOWL.z); waterBowl.position.set(WATER.x, 0, WATER.z);
  foodBowl.userData.fill.material = M('#6b3d1e', { roughness: .95 });
  waterBowl.userData.fill.material = new THREE.MeshPhysicalMaterial({ color: '#9fc8e8', roughness: .05, transparent: true, opacity: .75 });
  props.add(foodBowl, waterBowl);
  world.items.dogbowl = { id: 'dogbowl', name: 'طبق الكلب 🍖', get actions() { return bowlActs(); }, spots: [{ ax: BOWL.x - .55, az: BOWL.z + .15 }], x: BOWL.x, z: BOWL.z + .15, ry: 0, dyn: true, obj: foodBowl };
  reg(foodBowl, 'dogbowl'); reg(waterBowl, 'dogbowl');
  world.items.kennel = { id: 'kennel', name: 'بيت الكلب 🏠', get actions() { return D ? dogActs() : []; }, spots: [{ ax: DOORPT[0] - .4, az: DOORPT[1] }], x: HOUSE.x, z: HOUSE.z, ry: 0, dyn: true, obj: kennel };
  reg(kennel, 'kennel');
  let blocked = false;

  // الكورة والسلسلة
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.035, 14, 10), M('#c8e03a', { roughness: .9 })); ball.castShadow = true; ball.visible = false; props.add(ball);
  const ballS = { x: 0, z: 0, fx: 0, fz: 0, tx: 0, tz: 0, t: 1, d: 1, inMouth: false };
  const leashG = new THREE.BufferGeometry(); const LN = 12; leashG.setAttribute('position', new THREE.Float32BufferAttribute(new Array((LN + 1) * 3).fill(0), 3));
  const leash = new THREE.Line(leashG, new THREE.LineBasicMaterial({ color: '#7a1c1c' })); leash.visible = false; leash.frustumCulled = false; scene.add(leash);

  /* ===================== الحالة المشتركة ===================== */
  net.on('dog', v => { S = v || {}; applyState(); });
  net.on('dogai', v => { if (!v || !D || v.by === uid()) return; if (lastNet && v.id === lastNet.id) return; lastNet = v; if (now() - (v.t || 0) > 60e3) return; runNet(v.steps, v.p, v.id); });
  net.on('dogreq', v => { if (!v || !v.t || v.t <= reqSeen) return; reqSeen = v.t; if (amHost() && now() - v.t < 15e3) onReq(v); });
  net.on('dogwalk', v => { walkBy = v && v.by && now() - (v.t || 0) < 15 * 60e3 ? v.by : null; });
  const setS = o => net.update('dog', o);
  function applyState() {
    const food = Math.max(0, Math.min(1, S.food ?? 0)), water = Math.max(0, Math.min(1, S.water ?? 0));
    foodBowl.userData.fill.visible = food > .02; foodBowl.userData.fill.position.y = .015 + food * .045;
    waterBowl.userData.fill.visible = water > .02; waterBowl.userData.fill.position.y = .015 + water * .045;
    setSign(S.name);
    if (D && world.items.dog) world.items.dog.name = (S.name || 'الكلب') + ' 🐕';
  }

  function onlineUids() { return [uid(), ...ctx.onlineOthers()].sort(); }
  function amHost() { return !window.__dogPeer && onlineUids()[0] === uid(); }
  function charOf(u) { return u === uid() ? ctx.me() : ctx.charOf(u); }
  function chars() { return onlineUids().map(u => [u, charOf(u)]).filter(([, c]) => c && c.root && c.root.visible); }
  const since = k => S[k] ? now() - S[k] : 1e12;
  const hungry = () => since('ate') > MEAL;
  const starving = () => since('ate') > MEAL * 2.5 && !(S.food > .05);
  const bored = () => since('walked') > WALK_EVERY;
  function mood() { let m = 1; if (hungry() && !(S.food > .05)) m -= .35; if (since('drank') > DRINK && !(S.water > .05)) m -= .2; if (bored()) m -= .25; if (since('pet') > 3600e3) m -= .1; return Math.max(0, m); }

  /* ===================== الظهور ===================== */
  let coming = false;
  function spawn() {
    if (D || coming) return; coming = true;
    loadDog().then(() => { coming = false; spawnNow(); }).catch(() => setTimeout(() => { coming = false; spawn(); }, 8000)); // النت وقع: هيتجرّب تاني
  }
  function spawnNow() {
    if (D) return;
    const m = buildDog({ shells: mobile ? 6 : 10, seg: mobile ? 16 : 20 });
    m.meshes.forEach((x, i) => { if (i) x.raycast = () => { }; });
    D = { m, x: DOORPT[0] - .6, z: DOORPT[1], y: 0, yaw: -Math.PI / 2 };
    m.root.position.set(D.x, 0, D.z); (world.root || scene).add(m.root);
    m.setPose('sit'); m.snap();
    m.apart = () => { const pet = ctx.here() && onlineUids().some(u => { const c = u === uid() ? ctx.me() : ctx.charOf(u); return c && c.mode === 'pet' && Math.hypot(c.pos.x - D.x, c.pos.z - D.z) < 1.3; }), k = plan && plan.steps[plan.i] && plan.steps[plan.i].k; return !D || D.m !== m || !m.root.visible || !ctx.here() || D.y > .12 || pet || ['hold', 'chase', 'thief'].includes(k) ? null : { x: D.x, z: D.z, r: .2 }; }; addBody(m);
    world.items.dog = { id: 'dog', name: (S.name || 'الكلب') + ' 🐕', get actions() { return dogActs(); }, spots: [], x: D.x, z: D.z, ry: 0, dyn: true, obj: m.root };
    reg(m.meshes[0], 'dog');
    props.visible = true;
    if (!blocked) { blocked = true; grid().blockRect(HOUSE.x, HOUSE.z, 1.15, 1.0, 0, .15); }
    net.tx('dog', cur => cur && cur.name ? undefined : { ...(cur || {}), name: NAMES[(Math.random() * NAMES.length) | 0], ate: now(), drank: now(), walked: now(), pet: now(), food: .75, water: 1, sit: 0, paw: 0, friend: 0 })
      .then(r => { if (r.committed) { net.tx('shop/pantry', cur => ({ ...(cur || {}), dogfood: (cur && cur.dogfood || 0) + 4 })); toast('الكلب وصل 🐕 وبيته في الجنينة على اليمين، ومعاه شنطة أكل في التلاجة'); } });
    applyState();
  }
  function setVisible(on) { if (D) D.m.root.visible = on; props.visible = on && !!D; if (!on) { leash.visible = false; ball.visible = false; } }

  /* ===================== المنيو ===================== */
  function dogActs() {
    if (!D) return [];
    const a = [];
    if (plan && ['bark', 'guard'].includes(plan.kind)) a.push({ id: 'quiet', label: 'خلاص! 🤚' });
    a.push({ id: 'pet', label: 'دلّعه 🥰' }, { id: 'fetch', label: 'ارميله الكورة 🎾' }, { id: 'sit', label: `اقعد! 🐕${S.sit >= 5 ? '' : ' (بيتعلم)'}` }, { id: 'paw', label: `هات إيدك 🐾${S.paw >= 5 ? '' : ' (بيتعلم)'}` });
    a.push(walkBy === uid() ? { id: 'walkend', label: 'رجّعه البيت 🏠' } : { id: 'walk', label: 'خده فسحة 🦮', disabled: !!walkBy });
    a.push({ id: 'status', label: 'هو عامل إيه؟ 📋' }, { id: 'name', label: 'سمّيه ✏️' });
    return a;
  }
  function bowlActs() {
    return [
      { id: 'dogfood', dg: 1, label: (S.food || 0) > .9 ? 'الطبق مليان ✅' : 'حط أكل في الطبق 🍖', disabled: (S.food || 0) > .9 },
      { id: 'dogwater', dg: 1, label: (S.water || 0) > .9 ? 'المية مليانة ✅' : 'املا المية 💧', disabled: (S.water || 0) > .9 },
    ];
  }

  /* ===================== أفعال اللاعب ===================== */
  function req(a, extra = {}) { const r = { a, by: uid(), t: now(), ...extra }; net.set('dogreq', r); if (amHost()) { reqSeen = r.t; onReq(r); } }
  function goNear(x, z, d, then) {
    const me = ctx.me(); const dx = me.pos.x - x, dz = me.pos.z - z, L = Math.hypot(dx, dz) || 1;
    if (L < d + .3) { then(); return; }
    const tx = x + dx / L * d, tz = z + dz / L * d, f = grid().freeAt(tx, tz) ? [tx, tz] : (grid().nearestFree(tx, tz, 2) || [tx, tz]);
    ctx.walkTo(f[0], f[1], then);
  }
  function useDog(action) {
    if (!D) return;
    const me = ctx.me(), id = action.id;
    if (id === 'status') return showStatus();
    if (id === 'name') { const n = (prompt('اسم الكلب إيه؟ 🐕', S.name || '') || '').trim().slice(0, 12); if (n) { setS({ name: n }); toast(`اسمه بقى ${n} 🐕`); } return; }
    if (id === 'quiet') { req('quiet'); ctx.emote && ctx.emote('wave'); toast('سكت 🤫'); return; }
    if (id === 'walk') { net.set('dogwalk', { by: uid(), t: now() }); walkBy = uid(); req('walk'); toast('ماسك السلسلة 🦮 امشي بالجويستيك وهو جنبك'); return; }
    if (id === 'walkend') { net.set('dogwalk', null); walkBy = null; req('walkend'); return; }
    if (id === 'pet') {
      req('hold');
      goNear(D.x, D.z, .95, () => { me.face(D.x, D.z); me.act('pet'); me.tag.emo.textContent = '🥰'; ctx.publish({ act: 'pet', face: [D.x, D.z] }); req('pet'); ctx.reward({ love: 1, xp: 3 }); setTimeout(() => { if (me.mode === 'pet') ctx.goIdle(); }, 4500); });
      return;
    }
    if (id === 'sit' || id === 'paw') {
      req('hold');
      goNear(D.x, D.z, 1.0, () => { me.face(D.x, D.z); me.act('wave'); ctx.publish({ act: 'wave', face: [D.x, D.z] }); setTimeout(() => { if (me.mode === 'wave') ctx.goIdle(); }, 1400); req(id); });
      return;
    }
    if (id === 'fetch') {
      if (ctx.inside(me.pos.x, me.pos.z) !== ctx.inside(D.x, D.z)) { toast(ctx.inside(me.pos.x, me.pos.z) ? 'الكلب برّه في الجنينة 🐕 اطلعله وارميله الكورة' : 'الكلب جوه البيت 🐕 ادخله الأول'); return; }
      const yaw = me.yaw || 0, d = 4 + Math.random() * 3;
      let tx = me.pos.x + Math.sin(yaw) * d, tz = me.pos.z + Math.cos(yaw) * d;
      const f = grid().nearestFree(tx, tz, 3); if (f) { tx = f[0]; tz = f[1]; }
      me.act('wave'); ctx.publish({ act: 'wave' }); setTimeout(() => { if (me.mode === 'wave') ctx.goIdle(); }, 1500);
      req('fetch', { fx: +me.pos.x.toFixed(2), fz: +me.pos.z.toFixed(2), x: +tx.toFixed(2), z: +tz.toFixed(2) });
    }
  }
  async function act(id) {
    const me = ctx.me();
    if (id === 'dogfood') {
      const shop = ctx.shop();
      if (shop && (shop.pantry().dogfood || 0) < 1) { toast('مفيش أكل كلاب 🍖 اطلبوه من السوبرماركت 🛒'); sfx('fail'); return; }
      ctx.walkTo(BOWL.x - .5, BOWL.z, async () => {
        me.face(BOWL.x, BOWL.z); me.act('feed'); ctx.publish({ act: 'feed', face: [BOWL.x, BOWL.z] });
        const ok = shop ? await shop.use('dogfood') : true;
        if (!ok) { toast('مفيش أكل كلاب 🍖 اطلبوه من السوبرماركت 🛒'); ctx.goIdle(); return; }
        sfx('pour', { at: BOWL }); setS({ food: 1 }); setTimeout(() => ctx.goIdle(), 2200); ctx.reward({ xp: 5 }); req('dinner');
      });
      return;
    }
    if (id === 'dogwater') ctx.walkTo(WATER.x - .5, WATER.z, () => { me.face(WATER.x, WATER.z); me.act('feed'); ctx.publish({ act: 'feed', face: [WATER.x, WATER.z] }); sfx('pour', { at: WATER }); setS({ water: 1 }); setTimeout(() => ctx.goIdle(), 2000); ctx.reward({ xp: 3 }); });
  }
  function showStatus() {
    const lv = n => n >= 5 ? 'اتعلمها ✅' : `${n}/5`;
    toast([`${S.name || 'الكلب'} 🐕`, `🍖 ${hungry() ? (S.food > .05 ? 'جعان وهياكل' : starving() ? 'جعان أوي! وبيحرس أضعف' : 'جعان والطبق فاضي') : 'شبعان'}`, `🦮 ${bored() ? 'زهقان، عايز فسحة' : 'خرج فسحة قريب'}`, `🐾 اقعد ${lv(S.sit || 0)} · هات إيدك ${lv(S.paw || 0)}`, `🐱 مع القطة: ${(S.friend || 0) > .7 ? 'أصحاب' : (S.friend || 0) > .3 ? 'بيتعودوا' : 'لسه بيجري وراها'}`].join(' · '), 5500);
  }

  /* ===================== الطلبات ===================== */
  function onReq(r) {
    if (!D) return;
    if (r.a === 'hold') return runPlan([{ k: 'pose', p: 'sit', d: 6, face: r.by, wag: .8 }], 'hold');
    if (r.a === 'pet') { setS({ pet: now() }); return runPlan([{ k: 'pose', p: 'sit', d: 4.5, face: r.by, wag: 1, lid: .6, pant: 1 }, { k: 'pose', p: 'bow', d: 1.2, face: r.by, wag: 1 }, { k: 'pose', p: 'stand', d: 1.5, face: r.by, wag: .9 }], 'petted'); }
    if (r.a === 'quiet') { quietUntil = now() + 90e3; return runPlan([{ k: 'pose', p: 'sit', d: 3, face: r.by, wag: .5, ears: .4 }, { k: 'fx', e: 'whine' }, { k: 'go', x: DOORPT[0] - .3, z: DOORPT[1] }, { k: 'pose', p: 'lie', d: 20, yaw: -Math.PI / 2 }], 'quiet'); }
    if (r.a === 'aside') return runPlan([{ k: 'go', x: r.x, z: r.z }, { k: 'pose', p: 'lie', d: 50, face: r.by, wag: .4, pant: 1 }], 'aside');   // بيوسّع السكة وانتوا بتلعبوا
    if (r.a === 'dinner' && hungry()) return planEat();
    if (r.a === 'walk') return runPlan([{ k: 'walk', uid: r.by, d: 900 }], 'walk');
    if (r.a === 'walkend') { setS({ walked: now() }); return runPlan([{ k: 'pose', p: 'sit', d: 2, wag: 1 }, { k: 'go', x: DOORPT[0] - .3, z: DOORPT[1] }, { k: 'pose', p: 'lie', d: 15, yaw: -Math.PI / 2, pant: 1 }], 'home'); }
    if (r.a === 'sit' || r.a === 'paw') {
      const lv = S[r.a] || 0, ok = lv >= 5 || Math.random() < .25 + lv * .15;
      if (ok) {
        if (lv < 5) setS({ [r.a]: lv + 1 });
        const steps = r.a === 'sit' ? [{ k: 'pose', p: 'sit', d: 3, face: r.by, wag: 1 }] : [{ k: 'pose', p: 'sit', d: .8, face: r.by }, { k: 'pose', p: 'paw', d: 2.5, face: r.by, wag: 1 }, { k: 'pose', p: 'sit', d: 1.5, face: r.by, wag: 1 }];
        steps.push({ k: 'fx', e: 'learn', lv: Math.min(5, lv + 1), what: r.a, by: r.by });
        return runPlan(steps, 'trick');
      }
      // لسه مش فاهم: يميل راسه أو يعمل دعوة للعب
      return runPlan([{ k: 'pose', p: 'stand', d: 1.4, face: r.by, tilt: 1, wag: .6 }, { k: 'pose', p: Math.random() < .5 ? 'bow' : 'stand', d: 1.4, face: r.by, wag: 1 }, { k: 'fx', e: 'learnfail', by: r.by }], 'trick');
    }
    if (r.a === 'fetch') {
      setS({ played: now() });
      return runPlan([
        { k: 'fx', e: 'ball', from: [r.fx, r.fz], to: [r.x, r.z] }, { k: 'pose', p: 'bow', d: .5, faceAt: [r.x, r.z], wag: 1 }, { k: 'go', x: r.x, z: r.z, run: 1, stop: .25 },
        { k: 'pose', p: 'sniff', d: .5, faceAt: [r.x, r.z] }, { k: 'fx', e: 'pick' }, { k: 'goto', uid: r.by, run: 1, stop: .7 }, { k: 'pose', p: 'sit', d: 1, face: r.by, wag: 1 }, { k: 'fx', e: 'drop', by: r.by }, { k: 'pose', p: 'sit', d: 4, face: r.by, wag: 1, pant: 1 },
      ], 'fetch');
    }
  }

  /* ===================== الخطط ===================== */
  function pathOk(x0, z0, x1, z1) {
    const p = grid().find(x0, z0, x1, z1); if (!p) return false;
    const d = ctx.doors && ctx.doors(); if (d && d.shutAt) for (const [x, z] of p) if (d.shutAt(x, z)) return false;
    return true;
  }
  function freeNear(x, z, r = 2) { const f = grid().nearestFree(x, z, r); return f ? { x: +f[0].toFixed(2), z: +f[1].toFixed(2) } : { x, z }; }
  function runPlan(steps, kind) {
    if (!D) return;
    plan = { steps, i: 0, t: 0, kind, st: {}, id: ++planId };
    net.set('dogai', { id: plan.id + '_' + now(), steps, p: { x: +D.x.toFixed(2), z: +D.z.toFixed(2), yaw: +D.yaw.toFixed(2) }, t: now(), by: uid() });
    if (kind !== 'fetch') { ballS.inMouth = false; }
  }
  function runNet(steps, p, id) { plan = { steps, i: 0, t: 0, kind: 'net', st: {}, id }; if (p && Math.hypot(p.x - D.x, p.z - D.z) > 1) { D.x = p.x; D.z = p.z; D.yaw = p.yaw; } }
  const night = () => { const h = ctx.hour(); return h >= 21 || h < 6; };
  function thiefInfo() {
    const t = ctx.thief && ctx.thief(); if (!t || !t.active()) return null;
    const d = t.dbg && t.dbg(); if (!d || ['caught', 'police', 'end', 'out', 'vault', 'dogheld'].includes(d.ph) || !d.vis) return null;
    return d;
  }
  function think() {
    if (!D) return;
    const r = Math.random();
    const th = thiefInfo();
    if (th) return planThief(th);
    if (walkBy) return runPlan([{ k: 'walk', uid: walkBy, d: 900 }], 'walk');
    if (hungry() && S.food > .05) return planEat();
    if (since('drank') > DRINK && S.water > .05) return planDrink();
    const visitor = visitorNear();
    if (visitor && now() > quietUntil) return planBarkAt(visitor);
    const cat = catNear();
    if (cat && r < .5) return planCat(cat);
    const newcomer = greetCandidate();
    if (newcomer) return planGreet(newcomer);
    if (night()) return r < .65 ? planPatrol() : planSleep();
    if (hungry() && !(S.food > .05)) return runPlan([{ k: 'go', x: BOWL.x - .45, z: BOWL.z }, { k: 'pose', p: 'sit', d: 8, yaw: Math.PI / 2, fx: 'whine' }], 'beg');
    const n = nearestChar();
    if (n && n.d < 8 && mood() > .4 && r < .35) return runPlan([{ k: 'goto', uid: n.u, stop: 1.1 }, { k: 'pose', p: r < .15 ? 'bow' : 'sit', d: 5, face: n.u, wag: 1, pant: 1 }], 'social');
    if (bored() && n && r < .5) return runPlan([{ k: 'goto', uid: n.u, stop: 1.2 }, { k: 'pose', p: 'sit', d: 4, face: n.u, fx: 'whine', wag: .4 }], 'bored');
    const opts = [[planSniff, 1.5], [planSleep, 1], [planLie, 1.2], [planPatrol, .5]];
    let tot = opts.reduce((a, b) => a + b[1], 0), k = Math.random() * tot;
    for (const [f, w] of opts) if ((k -= w) <= 0) return f();
    planSniff();
  }
  function nearestChar() { let b = null; const di = ctx.inside(D.x, D.z); for (const [u, c] of chars()) { const d = Math.hypot(c.pos.x - D.x, c.pos.z - D.z) + (ctx.inside(c.pos.x, c.pos.z) !== di ? 6 : 0); if (!b || d < b.d) b = { u, c, d }; } return b; }
  function visitorNear() {
    const list = [...(ctx.guests() || []), ctx.guy()].filter(c => c && c.root && c.root.visible && !ctx.inside(c.pos.x, c.pos.z));
    return list.find(c => Math.hypot(c.pos.x - D.x, c.pos.z - D.z) < 14) || null;
  }
  function catNear() {
    const c = ctx.cat && ctx.cat(); if (!c || !c.owned) return null;
    if (ctx.inside(c.x, c.z) !== ctx.inside(D.x, D.z)) return null;
    return Math.hypot(c.x - D.x, c.z - D.z) < 7 ? c : null;
  }
  function greetCandidate() {
    const cur = new Set(chars().map(([u]) => u)); let found = null;
    for (const u of cur) if (!present.has(u)) found = u;
    present = cur; return found;
  }
  function planEat() { runPlan([{ k: 'go', x: BOWL.x - .42, z: BOWL.z }, { k: 'pose', p: 'eat', d: 7, yaw: Math.PI / 2, fx: 'eat' }, { k: 'fx', e: 'ate' }, { k: 'pose', p: 'sit', d: 3, pant: 1 }], 'eat'); }
  function planDrink() { runPlan([{ k: 'go', x: WATER.x - .42, z: WATER.z }, { k: 'pose', p: 'eat', d: 5, yaw: Math.PI / 2, fx: 'drink' }, { k: 'fx', e: 'drank' }, { k: 'pose', p: 'stand', d: 1.5 }], 'drink'); }
  function planSleep() { runPlan([{ k: 'go', x: DOORPT[0] - .2, z: DOORPT[1] }, { k: 'crawl', x: HOUSE.x + .05, z: HOUSE.z, yaw: -Math.PI / 2 }, { k: 'pose', p: 'liesleep', d: 70 + Math.random() * 80, yaw: -Math.PI / 2 }, { k: 'crawl', x: DOORPT[0] - .3, z: DOORPT[1], yaw: -Math.PI / 2 }, { k: 'pose', p: 'stand', d: 1.5 }], 'sleep'); }
  function planLie() { const p = freeNear(DOORPT[0] - 1 - Math.random() * 3, DOORPT[1] + (Math.random() - .5) * 4); runPlan([{ k: 'go', ...p }, { k: 'pose', p: 'lie', d: 25 + Math.random() * 25, yaw: -Math.PI / 2 }, { k: 'pose', p: Math.random() < .4 ? 'side' : 'liesleep', d: 30 }], 'lie'); }
  function planSniff() {
    const s = [];
    for (let i = 0; i < 3; i++) { const p = freeNear(D.x + (Math.random() - .5) * 8, D.z + (Math.random() - .5) * 8); if (!ctx.inside(p.x, p.z)) s.push({ k: 'go', ...p, sniff: 1 }, { k: 'pose', p: 'sniff', d: 2 + Math.random() * 2 }); }
    s.push({ k: 'pose', p: 'sit', d: 5 });
    runPlan(s, 'sniff');
  }
  function planPatrol() {
    const s = [], start = (Math.random() * PATROL.length) | 0;
    for (let i = 0; i < PATROL.length; i++) { const p = PATROL[(start + i) % PATROL.length]; s.push({ k: 'go', x: p[0], z: p[1], alert: 1 }, { k: 'pose', p: 'alert', d: 2.5, look: 1 }); }
    s.push({ k: 'go', x: FRONT[0] + .8, z: FRONT[1] + .5 }, { k: 'pose', p: 'lie', d: 30, yaw: Math.PI });
    runPlan(s, 'patrol');
  }
  function planBarkAt(c) {
    const tx = c.pos.x + (D.x - c.pos.x) / Math.max(1, Math.hypot(D.x - c.pos.x, D.z - c.pos.z)) * 1.6, tz = c.pos.z + (D.z - c.pos.z) / Math.max(1, Math.hypot(D.x - c.pos.x, D.z - c.pos.z)) * 1.6;
    const p = freeNear(tx, tz);
    runPlan([{ k: 'pose', p: 'alert', d: .6, faceAt: [c.pos.x, c.pos.z] }, { k: 'go', ...p, run: 1 }, { k: 'pose', p: 'alert', d: 12, faceAt: [c.pos.x, c.pos.z], bark: 1, wag: .3 }], 'bark');
  }
  function planGreet(u) {
    const c = charOf(u); if (!c) return;
    if (ctx.inside(c.pos.x, c.pos.z)) return runPlan([{ k: 'go', x: FRONT[0] + .6, z: FRONT[1] + .3, run: 1 }, { k: 'pose', p: 'sit', d: 8, yaw: Math.PI, wag: 1, fx: 'whine' }], 'greet');
    runPlan([{ k: 'goto', uid: u, run: 1, stop: .8 }, { k: 'pose', p: 'bow', d: 1, face: u, wag: 1 }, { k: 'fx', e: 'bark' }, { k: 'circle', uid: u, d: 4 }, { k: 'pose', p: 'sit', d: 3, face: u, wag: 1, pant: 1 }], 'greet');
  }
  function planCat(c) {
    const fr = S.friend || 0;
    if (fr > .7) return runPlan([{ k: 'go', ...freeNear(c.x + .7, c.z + .3), sniff: 1 }, { k: 'pose', p: 'sniff', d: 2, faceAt: [c.x, c.z] }, { k: 'fx', e: 'catfriend' }, { k: 'pose', p: 'lie', d: 30, faceAt: [c.x, c.z] }], 'catfriend');
    runPlan([{ k: 'pose', p: 'alert', d: .7, faceAt: [c.x, c.z] }, { k: 'fx', e: 'catscare' }, { k: 'chase', d: 5 }, { k: 'pose', p: 'sit', d: 3, wag: .7, pant: 1 }, { k: 'fx', e: 'catdone' }], 'cat');
  }
  function planThief(th) {
    const hold = window.__dogHold ?? Math.random() < (starving() ? .25 : .5);
    runPlan([{ k: 'pose', p: 'alert', d: .8, faceAt: [th.x, th.z], fx: 'growl' }, { k: 'fx', e: 'bark' }, { k: 'thief', hold: hold ? 1 : 0, d: 70 }], 'guard');
  }

  /* ===================== تنفيذ الخطوات ===================== */
  function faceTo(yaw, dt, k = 6) { let d = yaw - D.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; D.yaw += d * Math.min(1, dt * k); return Math.abs(d); }
  function lookAt(x, z, dt) { const a = Math.atan2(x - D.x, z - D.z); let d = a - D.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; if (Math.abs(d) > 1) faceTo(a, dt, 3); D.m.state.look = { yaw: d, pitch: 0 }; }
  function bark(n = 1) { for (let i = 0; i < n; i++) setTimeout(() => { if (!D) return; D.m.bark(); if (ctx.here()) sfx('bark', { at: { x: D.x, z: D.z } }); }, i * (430 + Math.random() * 120)); lastBarkT = now(); }
  function doFx(e, s) {
    const host = amHost() && plan && plan.kind !== 'net', here = ctx.here();
    if (e === 'bark') bark(2);
    if (e === 'whine' && here) sfx('whine', { at: { x: D.x, z: D.z } });
    if (e === 'growl' && here) sfx('growl', { at: { x: D.x, z: D.z }, vol: .8 });
    if (e === 'ate' && host) setS({ ate: now(), food: Math.max(0, (S.food || 0) - .34) });
    if (e === 'drank' && host) setS({ drank: now(), water: Math.max(0, (S.water || 0) - .25) });
    if (e === 'ball') { ball.visible = true; ballS.inMouth = false; ballS.fx = s.from[0]; ballS.fz = s.from[1]; ballS.tx = s.to[0]; ballS.tz = s.to[1]; ballS.t = 0; ballS.d = Math.max(.6, Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]) / 5); }
    if (e === 'pick') { ballS.inMouth = true; ball.visible = true; }
    if (e === 'drop') { ballS.inMouth = false; const c = charOf(s.by); const bx = D.x + Math.sin(D.yaw) * .35, bz = D.z + Math.cos(D.yaw) * .35; ballS.fx = ballS.tx = bx; ballS.fz = ballS.tz = bz; ballS.t = 1; if (host) ctx.reward({ xp: 4, love: 1 }); if (c && c === ctx.me()) toast('جاب الكورة 🎾 ارميهاله تاني'); }
    if (e === 'learn') { if (s.by === uid()) toast(s.lv >= 5 ? `${S.name || 'الكلب'} اتعلم «${s.what === 'sit' ? 'اقعد' : 'هات إيدك'}» خلاص 🎓🐕` : `شاطر 👏 ${s.lv}/5`); if (host) ctx.reward({ xp: 6 }); }
    if (e === 'learnfail') { if (s.by === uid()) toast('لسه مش فاهم 🤔 جرّب تاني'); }
    if (e === 'catscare' && host) { const c = ctx.catApi && ctx.catApi(); c && c.scared && c.scared(D.x, D.z); }
    if (e === 'catdone' && host) setS({ friend: Math.min(1, (S.friend || 0) + .12) });
    if (e === 'catfriend' && host) { const c = ctx.catApi && ctx.catApi(); c && c.friend && c.friend(D.x, D.z); }
  }

  function stepUpdate(dt) {
    if (!plan) return;
    const s = plan.steps[plan.i];
    if (!s) { plan = null; if (amHost()) brainT = .6 + Math.random() * 1.5; return; }
    const st = plan.st, m = D.m, ms = m.state;
    if (plan.t === 0) {
      ms.earsBack = s.ears ?? 0; ms.lidOverride = s.lid ?? 0; ms.pant = s.pant ? 1 : 0; ms.tug = 0; ms.look = null;
      if (s.k === 'fx') { doFx(s.e, s); next(); return; }
    }
    plan.t += dt;
    switch (s.k) {
      case 'go': case 'goto': case 'crawl': {
        let tx = s.x, tz = s.z;
        if (s.k === 'goto') { const c = charOf(s.uid); if (!c) { next(); break; } tx = c.pos.x; tz = c.pos.z; }
        const stop = s.stop || 0;
        if (s.k === 'crawl') st.path = [[tx, tz]];
        else if (!st.path || (s.k === 'goto' && (st.rp = (st.rp || 0) - dt) <= 0)) { const p = grid().find(D.x, D.z, tx, tz); st.path = p ? p.slice(1) : [[tx, tz]]; if (st.path.length) st.path[st.path.length - 1] = [tx, tz]; st.rp = .7; }
        const run = !!s.run, sp = s.k === 'crawl' ? .35 : run ? 4.2 : s.sniff ? .6 : s.alert ? 1.0 : .95;
        m.setPose(s.k === 'crawl' ? 'lie' : s.sniff ? 'sniff' : s.alert ? 'alert' : 'stand');
        ms.speed = s.k === 'crawl' ? 0 : sp; ms.wag = run ? .2 : .35; ms.pant = run ? 1 : ms.pant;
        const tg = st.path[0]; if (!tg) { next(); break; }
        const dx = tg[0] - D.x, dz = tg[1] - D.z, d = Math.hypot(dx, dz), last = st.path.length === 1;
        if ((last && Math.hypot(tx - D.x, tz - D.z) <= stop + .05) || d <= sp * dt || plan.t > 60) {
          if (!(last && stop)) { D.x = tg[0]; D.z = tg[1]; }
          st.path.shift();
          if (!st.path.length || (last && stop)) { if (s.yaw != null) D.yaw = s.yaw; next(); }
          break;
        }
        const turn = faceTo(Math.atan2(dx, dz), dt, run ? 9 : 6), k = turn > 1.2 ? .35 : 1;
        const nx = D.x + dx / d * sp * dt * k, nz = D.z + dz / d * sp * dt * k;
        // الباب: اللي لسه بيتقفل بيزقه، والمقفول بيخربش عليه ويستنى
        const dr = ctx.doors && ctx.doors(), pd = dr && dr.petDoor ? dr.petDoor(D.x, D.z, dx / d, dz / d, .5, 'للكلب 🐾', st.path) : null;
        if (pd) { plan.t -= dt; if (pd.shut) doorWait(pd, st, dt); else { ms.speed = 0; m.setPose('alert'); } break; } st.dw = 0;
        D.x = nx; D.z = nz;
        if (s.k === 'crawl' && s.yaw != null) D.yaw = s.yaw;
        break;
      }
      case 'pose': {
        ms.speed = 0; m.setPose(s.p);
        if (s.yaw != null) faceTo(s.yaw, dt, 4);
        if (s.face) { const c = charOf(s.face); if (c) { lookAt(c.pos.x, c.pos.z, dt);
          const ex = D.x - c.pos.x, ez = D.z - c.pos.z, e = Math.hypot(ex, ez) || 1, bx = D.x + ex / e * .55 * dt, bz = D.z + ez / e * .55 * dt;   // لازق فيك: يرجع خطوة عشان وشه ميدخلش فيك
          if (e < .9 && plan.t < 3 && grid().freeAt(bx, bz) && !doorBlocks(bx, bz)) { D.x = bx; D.z = bz; m.setPose('stand'); } } }
        else if (s.faceAt) lookAt(s.faceAt[0], s.faceAt[1], dt);
        else if (s.look) ms.look = { yaw: Math.sin(plan.t * .9) * .9, pitch: .1 };
        else ms.look = null;
        if (s.tilt) m.bones.head.rotation.z = Math.sin(Math.min(1, plan.t * 2) * Math.PI / 2) * .35;
        ms.wag = s.wag ?? (s.p === 'liesleep' || s.p === 'side' ? .04 : .2);
        if (s.fx === 'eat' && Math.floor(plan.t * 1.8) !== st.e) { st.e = Math.floor(plan.t * 1.8); if (ctx.here()) sfx('crunch', { at: { x: D.x, z: D.z }, vol: .35 }); }
        if (s.fx === 'drink' && Math.floor(plan.t * 3) !== st.e) { st.e = Math.floor(plan.t * 3); if (ctx.here()) sfx('drip', { at: { x: D.x, z: D.z }, vol: .4 }); }
        if (s.fx === 'whine' && plan.t >= (st.wt ?? 1)) { st.wt = plan.t + 3 + Math.random() * 2; doFx('whine'); }
        if (s.fx === 'growl' && !st.g) { st.g = 1; doFx('growl'); }
        if (s.bark && plan.t >= (st.bt ?? .2)) { st.bt = plan.t + 1.2 + Math.random() * .8; bark(2); }
        if (s.bark && amHost() && (now() < quietUntil || !visitorNear())) { next(); break; }
        if (plan.t >= s.d) next();
        break;
      }
      case 'circle': { // بيلف حواليك فرحان
        const c = charOf(s.uid); if (!c || plan.t > s.d) { next(); break; }
        const a = plan.t * 2.2, tx = c.pos.x + Math.sin(a) * .8, tz = c.pos.z + Math.cos(a) * .8, dx = tx - D.x, dz = tz - D.z, d = Math.hypot(dx, dz);
        m.setPose('stand'); ms.wag = 1; ms.pant = 1;
        if (d > .02) { const sp = Math.min(2.2, d * 5); ms.speed = sp; faceTo(Math.atan2(dx, dz), dt, 8); D.x += dx / d * sp * dt; D.z += dz / d * sp * dt; }
        break;
      }
      case 'walk': { // فسحة بالسلسلة: جنبك على الشمال
        const c = charOf(s.uid);
        if (!c || !walkBy) { leash.visible = false; next(); break; }
        const yaw = c.yaw || 0, tx = c.pos.x + Math.cos(yaw) * .55 + Math.sin(yaw) * .25, tz = c.pos.z - Math.sin(yaw) * .55 + Math.cos(yaw) * .25;
        const dx = tx - D.x, dz = tz - D.z, d = Math.hypot(dx, dz);
        if (d > 1.2) {   // بعيد: يمشي بالطريق (مش من جوه الحيطان)
          st.rp = (st.rp || 0) - dt; if (!st.path || st.rp <= 0) { const p = grid().find(D.x, D.z, tx, tz); st.path = p ? p.slice(1) : [[tx, tz]]; st.rp = .5; }
          const tg = st.path[0] || [tx, tz], gx = tg[0] - D.x, gz = tg[1] - D.z, gd = Math.hypot(gx, gz) || 1; if (gd < .15 && st.path.length > 1) st.path.shift();
          const sp = Math.min(3.8, d * 1.6 + .5), nx = D.x + gx / gd * sp * dt, nz = D.z + gz / gd * sp * dt;
          if (ctx.doors && ctx.doors() && ctx.doors().blocks(nx, nz)) { if (d > 2.4) { D.x = tx; D.z = tz; } }   // السلسلة بتسحبه معاك من الباب
          else { D.x = nx; D.z = nz; }
          m.setPose('stand'); ms.speed = sp; faceTo(Math.atan2(gx, gz), dt, 7); st.dist = (st.dist || 0) + sp * dt;
        } else if (d > .12) { const sp = Math.min(3.5, d * 2.2 + .3); m.setPose(st.sn > 0 ? 'sniff' : 'stand'); ms.speed = sp; faceTo(Math.atan2(dx, dz), dt, 7); D.x += dx / d * sp * dt; D.z += dz / d * sp * dt; st.dist = (st.dist || 0) + sp * dt; }
        else { ms.speed = 0; faceTo(yaw, dt, 3); m.setPose(c.mode === 'walk' ? 'stand' : (st.idle = (st.idle || 0) + dt) > 3 ? 'sit' : 'stand'); if (c.mode === 'walk') st.idle = 0; }
        st.sn = (st.sn || 0) - dt; if (Math.random() < dt * .08) st.sn = 1.5;
        ms.wag = .6; ms.pant = st.dist > 30 ? 1 : 0;
        if (amHost() && st.dist > 40 && !st.saved) { st.saved = 1; setS({ walked: now() }); }
        leashLine(c);
        break;
      }
      case 'chase': { // بيجري ورا القطة
        const c = ctx.cat && ctx.cat(); if (!c || plan.t > s.d) { next(); break; }
        const dx = c.x - D.x, dz = c.z - D.z, d = Math.hypot(dx, dz);
        m.setPose('stand'); ms.wag = .8;
        if (d > 1.1) { const sp = 3.2; ms.speed = sp; faceTo(Math.atan2(dx, dz), dt, 8); const nx = D.x + dx / d * sp * dt, nz = D.z + dz / d * sp * dt; if (grid().freeAt(nx, nz) && !doorBlocks(nx, nz)) { D.x = nx; D.z = nz; } else { ms.speed = 0; m.setPose('alert'); } }
        else { ms.speed = 0; m.setPose('alert'); lookAt(c.x, c.z, dt); if (plan.t - (st.bt || -9) > 1.4) { st.bt = plan.t; bark(1); } }
        break;
      }
      case 'thief': {
        const t = ctx.thief && ctx.thief(), th = t && t.dbg && t.dbg();
        if (!th || !t.active() || ['caught', 'police', 'end', 'out', 'vault'].includes(th.ph) || plan.t > s.d) { ms.tug = 0; next(); break; }
        const host = amHost() && plan.kind !== 'net';
        // لو جوه البيت: يقف تحت الشباك/الباب وينبح عشان يصحّيكم
        if (th.inside) {
          const p = st.out || (st.out = freeNear(th.x < 0 ? -8.7 : 8.7, Math.max(-6.5, Math.min(6.5, th.z)) + (th.z > 5.5 ? 1.6 : 0)));
          const dx = p.x - D.x, dz = p.z - D.z, d = Math.hypot(dx, dz);
          if (d > .3) { m.setPose('stand'); ms.speed = 4; faceTo(Math.atan2(dx, dz), dt, 8); D.x += dx / d * 4 * dt; D.z += dz / d * 4 * dt; }
          else { ms.speed = 0; m.setPose('alert'); lookAt(th.x, th.z, dt); }
          if (plan.t - (st.bt || -9) > 1.1) { st.bt = plan.t; bark(3); if (host && t.dog) t.dog('bark', D.x, D.z); }
          break;
        }
        if (th.ph === 'dogheld') { // ماسكه من هدومه لحد ما تيجوا
          m.setPose('hold'); ms.speed = 0; ms.tug = 1; ms.wag = .2;
          const a = Math.atan2(th.x - D.x, th.z - D.z); faceTo(a, dt, 6);
          const want = { x: th.x - Math.sin(a) * .62, z: th.z - Math.cos(a) * .62 }; D.x += (want.x - D.x) * Math.min(1, dt * 4); D.z += (want.z - D.z) * Math.min(1, dt * 4);
          if (plan.t - (st.gt || -9) > 2.2) { st.gt = plan.t; if (ctx.here()) sfx('growl', { at: { x: D.x, z: D.z }, vol: .9 }); }
          break;
        }
        const dx = th.x - D.x, dz = th.z - D.z, d = Math.hypot(dx, dz);
        if (plan.t - (st.bt || -9) > 1.0) { st.bt = plan.t; bark(2); }
        if (d > 1.0) {
          const sp = 4.6; m.setPose('stand'); ms.speed = sp; ms.pant = 1; ms.earsBack = .3; faceTo(Math.atan2(dx, dz), dt, 9);
          st.rp = (st.rp || 0) - dt; if (!st.path || st.rp <= 0) { const p = grid().find(D.x, D.z, th.x, th.z); st.path = p ? p.slice(1) : [[th.x, th.z]]; st.rp = .5; }
          const tg = st.path[0] || [th.x, th.z], gx = tg[0] - D.x, gz = tg[1] - D.z, gd = Math.hypot(gx, gz) || 1; if (gd < .15 && st.path.length > 1) st.path.shift();
          D.x += gx / gd * sp * dt; D.z += gz / gd * sp * dt;
        } else if (host && !st.did && t.dog) {
          st.did = 1;
          t.dog(s.hold ? 'hold' : 'scare', D.x, D.z, S.name || 'الكلب');
          if (!s.hold) { st.scare = 1; }
        } else { ms.speed = 0; m.setPose('alert'); lookAt(th.x, th.z, dt); }
        break;
      }
      default: next();
    }
    function next() { plan.i++; plan.t = 0; plan.st = {}; }
  }
  // قدام باب مقفول: بيخربش عليه بإيده، وبعدين يقعد يبص لفوق ويعيّط، لحد ما حد يفتحله
  function doorWait(pd, st, dt) {
    const m = D.m, ms = m.state, t = st.dw = (st.dw || 0) + dt, side = D.z > pd.z ? 1 : -1, q = t % 7.5, k = Math.min(1, dt * 4);
    ms.speed = 0; D.x += (pd.x - D.x) * k; D.z += (pd.z + side * .74 - D.z) * k; faceTo(side > 0 ? Math.PI : 0, dt, 6);
    if (q < 3) { m.setPose('scratch'); ms.look = null; ms.wag = .25; const n = Math.floor(t / .42); if (q > .5 && n !== st.sc) { st.sc = n; if (ctx.here()) sfx('scratch', { at: { x: pd.x, z: pd.z }, vol: .55 }); } }
    else { m.setPose('sitalert'); ms.look = { yaw: Math.sin(t * .7) * .25, pitch: -.2 }; ms.wag = .5; const n = Math.floor((t + 4.1) / 3.75); if (n !== st.wn) { st.wn = n; doFx('whine'); } }
    if (t > 1.5 && ctx.here() && now() - (doorWait.t || 0) > 60e3) { doorWait.t = now(); toast(`${S.name || 'الكلب'} مستني قدام ${pd.name.replace(' 🚪', '')} 🐾 افتحله يعدّي`, 3200); }
    if (t > 26 && amHost()) { plan = null; brainT = 9 + Math.random() * 8; m.setPose('lie'); }
  }
  function doorBlocks(x, z) { const d = ctx.doors && ctx.doors(); return !!(d && d.shutAt && d.shutAt(x, z)); }
  function leashLine(c) {
    try { const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw); c.grab && c.grab('L', new THREE.Vector3(c.pos.x + sy * .3 + cy * .26, .92, c.pos.z + cy * .3 - sy * .26), new THREE.Vector3(sy, -.25, cy), new THREE.Vector3(-cy, 0, sy), new THREE.Vector3(cy, -.5, -sy), .85); } catch { }
    const pv = new THREE.Vector3(), hand = c.model && c.model.getObjectByName('Bip01_L_Hand');
    const a = c.palm && c.palm('L', pv) ? pv : hand ? hand.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(c.pos.x, .9, c.pos.z);
    const b = D.m.collar.userData.leashAt.getWorldPosition(new THREE.Vector3());
    const pa = leashG.attributes.position, sag = Math.max(0, .5 - a.distanceTo(b) * .3);
    for (let i = 0; i <= LN; i++) { const k = i / LN; pa.setXYZ(i, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * sag, a.z + (b.z - a.z) * k); }
    pa.needsUpdate = true; leash.visible = ctx.here();
  }

  /* ===================== كل فريم ===================== */
  function update(dt) {
    if (!D) return;
    dt *= window.__dogK || 1;
    if (amHost()) {
      if (!plan) { brainT -= dt; if (brainT <= 0) { brainT = 1; think(); } }
      // الحرامي ظهر: نسيب أي حاجة
      if (plan && !['guard', 'net'].includes(plan.kind) && thiefInfo()) think();
      // ضيف أو ديليفري على الباب
      if (plan && ['lie', 'sniff', 'sleep', 'social', 'patrol'].includes(plan.kind) && now() > quietUntil && visitorNear() && Math.random() < dt * .5) think();
      // حد طلب فسحة وهو مش في الفسحة
      if (walkBy && plan && plan.kind !== 'walk' && plan.kind !== 'net' && plan.kind !== 'guard') runPlan([{ k: 'walk', uid: walkBy, d: 900 }], 'walk');
    }
    stepUpdate(dt);
    if (!(plan && plan.steps[plan.i] && plan.steps[plan.i].k === 'walk')) leash.visible = false;
    // الكورة
    if (ball.visible) {
      if (ballS.inMouth) { const j = D.m.bones.jaw.getWorldPosition(_v); const f = D.yaw; ball.position.set(j.x + Math.sin(f) * .135, j.y - .012, j.z + Math.cos(f) * .135); }
      else {
        ballS.t = Math.min(1, ballS.t + dt / ballS.d); const k = 1 - Math.pow(1 - ballS.t, 2);
        const x = ballS.fx + (ballS.tx - ballS.fx) * k, z = ballS.fz + (ballS.tz - ballS.fz) * k, hop = ballS.t < .5 ? Math.sin(ballS.t / .5 * Math.PI) * 1.0 : Math.abs(Math.sin((ballS.t - .5) * 12)) * .12 * (1 - ballS.t);
        ball.position.set(x, .035 + hop + (ctx.inside(x, z) ? FY : 0), z);
      }
    }
    const ms = D.m.state; ms.night = !!ctx.dark();
    D.m.update(dt);
    D.m.root.position.set(D.x + (D.m.nud ? D.m.nud.x : 0), Math.max(D.y, ctx.inside(D.x, D.z) ? FY : 0), D.z + (D.m.nud ? D.m.nud.z : 0)); D.m.root.rotation.y = D.yaw;
    if (ctx.here()) for (const u of onlineUids()) { const c = u === uid() ? ctx.me() : ctx.charOf(u); if (c && c.mode === 'pet' && Math.hypot(c.pos.x - D.x, c.pos.z - D.z) < 1.3) { D.m.root.updateMatrixWorld(true); petHand(c, D.m.bones, .1); } }
    if (world.items.dog) { world.items.dog.x = D.x; world.items.dog.z = D.z; }
  }
  function marks(want) {
    if (!D || !ctx.here()) return;
    if (hungry() && !(S.food > .05)) want.set('dogbowl', '🍖');
    else if (since('drank') > DRINK && !(S.water > .05)) want.set('dogbowl', '💧');
  }
  return {
    spawn, update, useDog, act, marks, setVisible,
    get dog() { return D; },
    pos: () => D && { x: D.x, z: D.z },
    dbg: () => D && { x: +D.x.toFixed(2), z: +D.z.toFixed(2), yaw: +D.yaw.toFixed(2), plan: plan && plan.kind, step: plan && plan.steps[plan.i] && plan.steps[plan.i].k, i: plan && plan.i, pose: D.m.state.pose, S: { ...S }, host: amHost(), mood: +mood().toFixed(2), walkBy },
    force: (k, ...a) => ({ eat: planEat, sleep: planSleep, lie: planLie, sniff: planSniff, patrol: planPatrol, greet: planGreet, cat: () => { const c = catNear(); c && planCat(c); }, bark: () => { const v = visitorNear(); v && planBarkAt(v); } })[k]?.(...a),
    setS, req, think,
  };
}
