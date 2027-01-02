// 🐱 القطة الحقيقية (نسخة 139): موديل بفرو من catmodel.js + عقل بيقرر هي هتعمل إيه.
// بتاكل وتشرب من طبقها، بتستخدم صندوق الرمل، بتنام كورة على الكنبة أو السرير، بتبص من الشباك على العصافير،
// بتتمطع وتلحس نفسها، بتخربش الكنبة وتوقّع الريموت من على الترابيزة، بتمشي وراك وتتمسح في رجلك وتقعد في حضنك،
// وبتتخض وتستخبى لما الحرامي يدخل. جهاز واحد (الأصغر في الـ uid) هو اللي بيقرر، والتاني بيشوف نفس الخطة بالظبط.
import * as THREE from 'three';
import { addBody } from './bodies.js?v=265';
import { buildCat } from './catmodel.js?v=265';
import { petHand } from './body.js?v=265';

export const CAT_DOOR = [-4.72, 6.88];
const BOWL = { x: 6.0, z: 5.64 }, WATER = { x: 6.32, z: 5.64 };
const BOX = { x: -1.16, z: .46 };
const WIN = { x: -7.58, z: 1.38, out: [-8.75, 1.38] };
const SCR = { x: -2.95, z: 4.64 };
const TABLE = { a: [-5.05, 4.12], top: [-5.08, 3.62, .43] };
const REMOTE = { x: -5.12, z: 3.42, y: .435 }, REMOTE_FLOOR = [-5.5, 3.95];
const HIDE = { a: [2.42, 3.2], in: [3.45, 3.2] };
const RUG = [-5.2, 2.2];
const MEAL = 95 * 60e3, DRINK = 55 * 60e3, POO = 150 * 60e3, BORED = 25 * 60e3;
const FY = .006;   // وش أرضية البيت (نسخة 253)
const NAMES = { orange: 'مشمش', grey: 'سمسم', tux: 'بسبس' };

export function initCat(ctx) {
  const { scene, net, world, sfx, toast } = ctx;
  const now = () => net.now();
  const uid = () => net.uid || 'me';
  const grid = () => ctx.grid();
  const mobile = !!ctx.mobile;
  let C = null;            // { m: الموديل, x, z, y, yaw, owned }
  let S = {};              // الحالة المشتركة (أكل، مية، رمل، اسم…)
  let plan = null, planId = 0, lastPlanNet = null, brainT = 0, reqSeen = 0, actsT = 0;
  const purrAt = { x: 0, z: 0 };
  let purring = false;

  /* ===================== الحاجات اللي حوالين القطة ===================== */
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const props = new THREE.Group(); props.visible = false; (world.root || scene).add(props);
  const reg = (obj, id) => obj.traverse(o => { if (o.isMesh) { o.userData.item = id; if (!world.pickables.includes(o)) world.pickables.push(o); } });
  const unreg = id => { world.pickables = world.pickables.filter(o => o.userData.item !== id); };
  function bowl(col) {
    const g = new THREE.Group();
    const pts = [[0, 0], [.075, 0], [.09, .01], [.1, .05], [.092, .052], [.07, .012], [0, .012]].map(([x, y]) => new THREE.Vector2(x, y));
    const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), M(col, { roughness: .35, metalness: .1 })); b.castShadow = true; b.receiveShadow = true; g.add(b);
    const fill = new THREE.Mesh(new THREE.CircleGeometry(.07, 20), M('#000')); fill.rotation.x = -Math.PI / 2; g.add(fill);
    g.userData.fill = fill; return g;
  }
  const foodBowl = bowl('#d9534f'), waterBowl = bowl('#4a90c8');
  foodBowl.position.set(BOWL.x, FY, BOWL.z); waterBowl.position.set(WATER.x, FY, WATER.z);
  foodBowl.userData.fill.material = M('#8a5230', { roughness: .95 });
  waterBowl.userData.fill.material = new THREE.MeshPhysicalMaterial({ color: '#9fc8e8', roughness: .05, transparent: true, opacity: .75 });
  // حبايات أكل صغيرة فوق الطبق
  const kib = new THREE.InstancedMesh(new THREE.SphereGeometry(.009, 5, 4), M('#7a4524', { roughness: .9 }), 26);
  { const m = new THREE.Matrix4(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * .06; m.makeTranslation(Math.cos(a) * r, 0, Math.sin(a) * r); kib.setMatrixAt(i, m); } }
  foodBowl.add(kib);
  props.add(foodBowl, waterBowl);
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(.62, .34), M('#c9a36b', { roughness: 1 })); mat.rotation.x = -Math.PI / 2; mat.position.set((BOWL.x + WATER.x) / 2, FY + .003, BOWL.z); mat.receiveShadow = true; props.add(mat);
  world.items.catbowl = { id: 'catbowl', name: 'طبق القطة 🐟', get actions() { return bowlActs(); }, spots: [{ ax: BOWL.x + .15, az: BOWL.z - .55 }], x: BOWL.x + .15, z: BOWL.z, ry: 0, dyn: true, obj: foodBowl };
  reg(foodBowl, 'catbowl'); reg(waterBowl, 'catbowl'); reg(mat, 'catbowl');

  // صندوق الرمل
  const box = new THREE.Group(); box.position.set(BOX.x, FY, BOX.z);
  {
    const wall = M('#7fb8a4', { roughness: .5 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(.46, .02, .36), wall); base.position.y = .01; box.add(base);
    [[0, .17, .46, .02], [0, -.17, .46, .02], [.22, 0, .02, .36], [-.22, 0, .02, .36]].forEach(([x, z, w, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .11, d), wall); m.position.set(x, .055, z); m.castShadow = true; box.add(m); });
    const sand = new THREE.Mesh(new THREE.BoxGeometry(.42, .02, .32), M('#d8cba8', { roughness: 1 })); sand.position.y = .07; box.add(sand);
    box.userData.sand = sand;
    const clumps = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 6, 5), M('#8a7a5a', { roughness: 1 }), 6);
    const m = new THREE.Matrix4(); [[.08, .05], [-.1, -.06], [.12, -.08], [-.05, .09], [0, 0], [-.14, .02]].forEach(([x, z], i) => { m.makeTranslation(x, .082, z); clumps.setMatrixAt(i, m); });
    clumps.count = 0; box.add(clumps); box.userData.clumps = clumps;
  }
  props.add(box);
  // ريحة: خطوط خضرا متموجة طالعة لفوق
  const smellTex = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 64; const g = c.getContext('2d'); g.strokeStyle = 'rgba(140,190,60,.9)'; g.lineWidth = 3; g.beginPath(); for (let y = 60; y > 4; y -= 2) g.lineTo(16 + Math.sin(y / 7) * 7, y); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const smells = [0, 1, 2].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smellTex, transparent: true, depthWrite: false, opacity: 0 })); s.scale.set(.12, .24, 1); s.position.set(BOX.x - .1 + i * .1, FY + .25, BOX.z); props.add(s); return s; });
  world.items.litter = { id: 'litter', name: 'صندوق الرمل', get actions() { return [{ id: 'clean', ct: 1, label: S.litter > 0 ? 'نضّف الرمل 🧹' : 'الرمل نضيف ✅', disabled: !(S.litter > 0) }]; }, spots: [{ ax: BOX.x, az: BOX.z + .6 }], x: BOX.x, z: BOX.z, ry: 0, dyn: true, obj: box };
  reg(box, 'litter');

  // الريموت اللي على الترابيزة (القطة بتوقّعه)
  const remote = new THREE.Group();
  { const b = new THREE.Mesh(new THREE.BoxGeometry(.05, .018, .17), M('#1d1d1f', { roughness: .4 })); b.castShadow = true; remote.add(b); for (let i = 0; i < 6; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .006, 6), M(i ? '#555' : '#c33')); k.position.set(((i % 2) - .5) * .02, .011, .05 - Math.floor(i / 2) * .03); remote.add(k); } }
  remote.position.set(REMOTE.x, REMOTE.y, REMOTE.z); remote.rotation.y = .4; props.add(remote);
  let remoteAnim = null;
  world.items.remote = { id: 'remote', name: 'الريموت', get actions() { return S.remote ? [{ id: 'pickremote', ct: 1, label: 'رجّعه على الترابيزة 📺' }] : [{ id: 'none', label: 'الريموت مكانه ✅', disabled: true }]; }, spots: [{ ax: REMOTE_FLOOR[0] - .4, az: REMOTE_FLOOR[1] + .3 }], x: REMOTE.x, z: REMOTE.z, ry: 0, dyn: true, obj: remote };
  reg(remote, 'remote');

  // الكورة والعصاية أم ريشة
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.035, 14, 10), M('#e0476a', { roughness: .85 }));
  { const w = new THREE.Mesh(new THREE.TorusGeometry(.035, .004, 4, 18), M('#f7c1cf')); ball.add(w); const w2 = w.clone(); w2.rotation.x = Math.PI / 2; ball.add(w2); }
  ball.castShadow = true; ball.visible = false; props.add(ball);
  const ballS = { x: 0, z: 0, fx: 0, fz: 0, tx: 0, tz: 0, t: 1, d: 1 };
  const wand = new THREE.Group();
  const wandStick = new THREE.Mesh(new THREE.CylinderGeometry(.005, .007, .5, 6), M('#8a5a32')); wandStick.rotation.x = Math.PI / 2; wandStick.position.z = .25; wand.add(wandStick);
  const feather = new THREE.Group();
  [['#ff4d6d', 0], ['#ffd23f', .7], ['#3ec1d3', -.7]].forEach(([c, r]) => { const f = new THREE.Mesh(new THREE.ConeGeometry(.018, .09, 6), M(c, { roughness: 1 })); f.rotation.z = r; f.position.y = -.04; feather.add(f); });
  const strG = new THREE.BufferGeometry(); strG.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
  const str = new THREE.Line(strG, new THREE.LineBasicMaterial({ color: '#eeeeee' }));
  wand.visible = false; feather.visible = false; str.visible = false;
  scene.add(wand, feather, str);

  // عصافير برا الشباك
  const birds = [0, 1].map(i => {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), M(i ? '#8b6b4a' : '#6b5a48')); b.scale.set(1, .9, 1.4); g.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(.024, 10, 8), M('#5a4a3a')); h.position.set(0, .03, .04); g.add(h);
    const k = new THREE.Mesh(new THREE.ConeGeometry(.006, .02, 5), M('#e0a030')); k.rotation.x = Math.PI / 2; k.position.set(0, .028, .07); g.add(k);
    const t = new THREE.Mesh(new THREE.BoxGeometry(.03, .004, .05), M('#4a3a2a')); t.position.set(0, .015, -.06); t.rotation.x = -.4; g.add(t);
    g.position.set(WIN.out[0] - i * .35, .04, WIN.out[1] + (i ? .45 : -.2)); g.visible = false; g.userData.ph = i * 2;
    props.add(g); return g;
  });

  // خربشة على دراع الكنبة
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.22, .2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.strokeStyle = 'rgba(235,225,200,.85)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = 8 + i * 6 + Math.random() * 3; g.beginPath(); g.moveTo(x, 6 + Math.random() * 8); g.lineTo(x + Math.random() * 4 - 2, 50 + Math.random() * 10); g.stroke(); } return new THREE.CanvasTexture(c); })() }));
  scr.position.set(-2.92, .36, 4.358); scr.rotation.y = 0; scr.material.opacity = 0; props.add(scr);

  /* ===================== الحالة المشتركة ===================== */
  net.on('cat', v => {
    const was = S; S = v || {};
    if (C) applyState(was);
  });
  net.on('catai', v => {
    if (!v || !C || v.by === uid()) return;
    if (lastPlanNet && v.id === lastPlanNet.id && v.by === lastPlanNet.by) return;
    lastPlanNet = v;
    if (now() - (v.t || 0) > 60e3) return;
    runNet(v.steps, v.p, v.id);
  });
  net.on('catreq', v => { if (!v || !v.t || v.t <= reqSeen) return; reqSeen = v.t; if (amHost() && now() - v.t < 15e3) onReq(v); });
  const setS = o => net.update('cat', o);

  function applyState() {
    const food = Math.max(0, Math.min(1, S.food ?? 0)), water = Math.max(0, Math.min(1, S.water ?? 0));
    foodBowl.userData.fill.visible = food > .02; foodBowl.userData.fill.position.y = .012 + food * .028; foodBowl.userData.fill.scale.setScalar(.72 + food * .28);
    kib.visible = food > .02; kib.position.y = .014 + food * .03; kib.count = Math.ceil(26 * food);
    waterBowl.userData.fill.visible = water > .02; waterBowl.userData.fill.position.y = .012 + water * .03; waterBowl.userData.fill.scale.setScalar(.72 + water * .28);
    box.userData.clumps.count = Math.min(6, (S.litter || 0) * 2);
    // الريموت
    if (S.remote && !remoteAnim && remote.position.y > .2) { remote.position.set(REMOTE_FLOOR[0], FY + .009, REMOTE_FLOOR[1]); remote.rotation.set(0, 1.9, 0); }
    if (!S.remote && remote.position.y < .2 && !remoteAnim) { remote.position.set(REMOTE.x, REMOTE.y, REMOTE.z); remote.rotation.set(0, .4, 0); }
    world.items.remote.x = remote.position.x; world.items.remote.z = remote.position.z;
    if (C && C.owned && S.name) world.items.cat && (world.items.cat.name = S.name + ' 🐱');
  }

  /* ===================== مين اللي بيقرر ===================== */
  function onlineUids() { return [uid(), ...ctx.onlineOthers()].sort(); }
  function amHost() { return !window.__catPeer && onlineUids()[0] === uid(); }
  function charOf(u) { return u === uid() ? ctx.me() : ctx.charOf(u); }
  function chars() { return onlineUids().map(u => [u, charOf(u)]).filter(([, c]) => c && c.root && c.root.visible); }

  /* ===================== الاحتياجات ===================== */
  const since = k => S[k] ? now() - S[k] : 1e12;
  const hungry = () => since('ate') > MEAL;
  const thirsty = () => since('drank') > DRINK;
  const needPoo = () => since('poo') > POO && (S.ate || 0) > (S.poo || 0);
  const dirty = () => (S.litter || 0) >= 2;
  const lonely = () => since('pet') > BORED && since('played') > BORED;
  function mood() { // 0 زعلانة … 1 مبسوطة خالص
    let m = 1;
    if (hungry() && !(S.food > .05)) m -= .4;
    if (thirsty() && !(S.water > .05)) m -= .2;
    if (dirty()) m -= .25 + ((S.litter || 0) >= 3 ? .2 : 0);
    if (lonely()) m -= .15;
    return Math.max(0, m);
  }

  /* ===================== الظهور ===================== */
  function spawn(owned) {
    if (C) { if (owned && !C.owned) { C.owned = true; refreshItem(); initStats(); } return; }
    const coat = S.coat || 'orange';
    const m = buildCat({ coat, shells: mobile ? 6 : 10, seg: mobile ? 14 : 18 });
    m.meshes.forEach((x, i) => { if (i) x.raycast = () => { }; });
    const inside = owned ? [RUG[0], RUG[1]] : CAT_DOOR;
    C = { m, x: inside[0], z: inside[1], y: 0, yaw: owned ? 0 : Math.PI + .25, owned, vy: 0 };
    m.root.position.set(C.x, 0, C.z); m.root.rotation.y = C.yaw;
    (world.root || scene).add(m.root);
    m.setPose(owned ? 'loaf' : 'sit'); m.snap();
    // محدش يدخل فيها: بتوسّع للناس، إلا لو بتتمسّح فيك أو على رجلك أو فوق حاجة
    m.apart = () => { const k = plan && plan.steps[plan.i] && plan.steps[plan.i].k; return !C || C.m !== m || !m.root.visible || C.y > .12 || ['rub', 'lap', 'jump', 'crawl', 'play'].includes(k) || chars().some(([, c]) => c.mode === 'pet' && Math.hypot(c.pos.x - C.x, c.pos.z - C.z) < 1.1) ? null : { x: C.x, z: C.z, r: .13 }; }; addBody(m);
    world.items.cat = { id: 'cat', name: owned && S.name ? S.name + ' 🐱' : 'القطة 🐱', get actions() { return catActs(); }, spots: [], x: C.x, z: C.z, ry: 0, dyn: true, obj: m.root };
    reg(m.meshes[0], 'cat');
    props.visible = true;
    applyState();
    if (owned) initStats();
    if (owned && amHost()) setTimeout(() => think(true), 300);
  }
  // قطة جديدة (اتشرت من المحل أو قديمة من قبل النسخة دي): نبدأ بطبق فيه أكل ومية وشنطة أكل صغيرة في التلاجة
  function initStats() {
    net.tx('cat', cur => cur && cur.name ? undefined : { ...(cur || {}), name: NAMES[(cur && cur.coat) || 'orange'], ate: now(), drank: now(), poo: now(), pet: now(), food: .75, water: 1, litter: 0 })
      .then(r => { if (r.committed) net.tx('shop/pantry', cur => ({ ...(cur || {}), catfood: (cur && cur.catfood || 0) + 4 })); });
  }
  function despawn() {
    if (!C) return;
    (world.root || scene).remove(C.m.root); C.m.dispose(); unreg('cat'); delete world.items.cat; C = null; plan = null;
    if (purring) { ctx.loopOff('catpurr'); purring = false; }
    hideToys();
  }
  function refreshItem() { if (world.items.cat) world.items.cat.name = (C.owned && S.name ? S.name : 'القطة') + ' 🐱'; }
  function setVisible(on) { if (C) C.m.root.visible = on; props.visible = on && !!C; if (!on) hideToys(); if (!on && purring) { ctx.loopOff('catpurr'); purring = false; } }

  /* ===================== المنيو ===================== */
  function catActs() {
    if (!C) return [];
    if (!C.owned) return [{ id: 'feedcat', label: 'أكّلها 🐟' }, { id: 'pet', label: 'دلّعها 🥰' }];
    const a = [];
    if (plan && plan.kind === 'scratch') a.push({ id: 'shoo', label: 'بس يا قطة! 🙅' });
    a.push({ id: 'pet', label: 'دلّعها 🥰' }, { id: 'ball', label: 'العب معاها بالكورة ⚽' }, { id: 'wand', label: 'العب معاها بالريشة 🪶' }, { id: 'status', label: 'هي عاملة إيه؟ 📋' }, { id: 'name', label: 'سمّيها ✏️' });
    return a;
  }
  function bowlActs() {
    return [
      { id: 'catfood', ct: 1, label: (S.food || 0) > .9 ? 'الطبق مليان أكل ✅' : 'حط أكل في الطبق 🐟', disabled: (S.food || 0) > .9 },
      { id: 'catwater', ct: 1, label: (S.water || 0) > .9 ? 'المية مليانة ✅' : 'املا المية 💧', disabled: (S.water || 0) > .9 },
    ];
  }

  /* ===================== أفعال اللاعب ===================== */
  function req(a, extra = {}) { const r = { a, by: uid(), t: now(), ...extra }; net.set('catreq', r); if (amHost()) { reqSeen = r.t; onReq(r); } }
  function goNear(x, z, d, then) {
    const me = ctx.me(); const dx = me.pos.x - x, dz = me.pos.z - z, L = Math.hypot(dx, dz) || 1;
    const tx = x + dx / L * d, tz = z + dz / L * d;
    const f = grid().freeAt(tx, tz) ? [tx, tz] : (grid().nearestFree(tx, tz, 2) || [tx, tz]);
    if (L < d + .25) { then(); return; }
    ctx.walkTo(f[0], f[1], then);
  }
  function useCat(action) {
    if (!C) return;
    const me = ctx.me(), id = action.id;
    if (id === 'status') return showStatus();
    if (id === 'name') {
      const n = (prompt('اسم القطة إيه؟ 🐱', S.name || NAMES[S.coat || 'orange']) || '').trim().slice(0, 14);
      if (n) { setS({ name: n }); toast(`اسمها بقى ${n} 🐱❤️`); }
      return;
    }
    if (id === 'shoo') { req('shoo'); ctx.emote && ctx.emote('wave'); return; }
    if (id === 'feedcat' || id === 'pet') {
      const kind = id === 'feedcat' ? 'feed' : 'pet';
      req('hold');
      goNear(C.x, C.z, .5, () => {
        me.face(C.x, C.z); me.act(kind); me.tag.emo.textContent = kind === 'feed' ? '🐟' : '🥰';
        ctx.publish({ act: kind, face: [C.x, C.z] });
        req(kind);
        setTimeout(() => { if (me.mode === kind) ctx.goIdle(); }, kind === 'pet' ? 5000 : 3000);
        if (kind === 'feed' && !C.owned && ctx.evType() === 'cat') adopt();
        else if (kind === 'pet') { ctx.reward({ love: 1, xp: 3 }); ctx.bubble && ctx.bubble(me, 'بتخرخر 😻'); }
      });
      return;
    }
    if (id === 'ball') {
      // بترمي الكورة قدامك والقطة تجري وراها
      const yaw = me.yaw || 0, d = 1.6 + Math.random() * .8;
      let tx = me.pos.x + Math.sin(yaw) * d, tz = me.pos.z + Math.cos(yaw) * d;
      const f = grid().nearestFree(tx, tz, 2); if (f) { tx = f[0]; tz = f[1]; }
      me.act('wave'); ctx.publish({ act: 'wave' }); setTimeout(() => { if (me.mode === 'wave') ctx.goIdle(); }, 1500);
      req('ball', { fx: +me.pos.x.toFixed(2), fz: +me.pos.z.toFixed(2), x: +tx.toFixed(2), z: +tz.toFixed(2) });
      return;
    }
    if (id === 'wand') { goNear(C.x, C.z, .9, () => { me.face(C.x, C.z); req('wand'); }); return; }
  }
  function adopt() {
    C.owned = true;
    ctx.finishEvent && ctx.finishEvent();   // قبل ما تبقى بتاعتهم: الحدث بيتلغي أول ما البيت يبقى عنده قطة
    net.set('owned/cat', true);
    toast('القطة بقت بتاعتكم 🐱❤️ ومعاها شنطة أكل صغيرة');
    ctx.reward({ coins: 20, xp: 20, love: 3 });
    initStats();
    refreshItem();
  }
  async function act(id, item) {
    const me = ctx.me();
    if (id === 'catfood') {
      const shop = ctx.shop();
      if (shop && (shop.pantry().catfood || 0) < 1) { toast('مفيش أكل قطط 🐟 اطلبوه من السوبرماركت 🛒'); sfx('fail'); return; }
      ctx.walkTo(BOWL.x + .1, BOWL.z - .5, async () => {
        me.face(BOWL.x, BOWL.z); me.act('feed'); ctx.publish({ act: 'feed', face: [BOWL.x, BOWL.z] });
        const ok = shop ? await shop.use('catfood') : true;
        if (!ok) { toast('مفيش أكل قطط 🐟 اطلبوه من السوبرماركت 🛒'); ctx.goIdle(); return; }
        sfx('pour', { at: BOWL }); setS({ food: 1 });
        setTimeout(() => ctx.goIdle(), 2200);
        ctx.reward({ xp: 5 });
        req('dinner');
      });
      return;
    }
    if (id === 'catwater') {
      ctx.walkTo(WATER.x - .05, WATER.z - .5, () => { me.face(WATER.x, WATER.z); me.act('feed'); ctx.publish({ act: 'feed', face: [WATER.x, WATER.z] }); sfx('pour', { at: WATER }); setS({ water: 1 }); setTimeout(() => ctx.goIdle(), 2000); ctx.reward({ xp: 3 }); });
      return;
    }
    if (id === 'clean') {
      ctx.walkTo(BOX.x, BOX.z + .6, () => {
        me.face(BOX.x, BOX.z); me.act('clean'); ctx.publish({ act: 'clean', face: [BOX.x, BOX.z] }); sfx('scratch', { at: BOX, vol: .5 });
        setTimeout(() => { setS({ litter: 0 }); ctx.reward({ coins: 5, xp: 8 }); toast('الرمل نضيف 🧹 القطة مبسوطة'); ctx.goIdle(); req('cleanbox'); }, 1600);
      });
      return;
    }
    if (id === 'pickremote') {
      ctx.walkTo(REMOTE_FLOOR[0] - .4, REMOTE_FLOOR[1] + .25, () => { me.face(REMOTE_FLOOR[0], REMOTE_FLOOR[1]); me.act('clean'); ctx.publish({ act: 'clean' }); setTimeout(() => { setS({ remote: null }); ctx.goIdle(); ctx.reward({ coins: 3 }); }, 1200); });
    }
  }
  function showStatus() {
    const h = hungry(), t = thirsty();
    const f = S.food > .05 ? 'في الطبق أكل' : 'الطبق فاضي';
    const lines = [
      `${S.name || 'القطة'} 🐱`,
      `🍗 ${h ? (S.food > .05 ? 'جعانة وهتاكل من الطبق' : 'جعانة! ' + f) : 'شبعانة'}`,
      `💧 ${t && !(S.water > .05) ? 'عطشانة والمية خلصت' : 'شربت'}`,
      `🧹 ${(S.litter || 0) === 0 ? 'الرمل نضيف' : dirty() ? 'الرمل محتاج يتنضف' : 'الرمل لسه كويس'}`,
      `${mood() > .75 ? '😻 مبسوطة' : mood() > .45 ? '🙂 عادي' : '😾 زعلانة'}`,
    ];
    toast(lines.join(' · '), 5000);
  }

  /* ===================== الطلبات (الجهاز اللي بيقرر بس) ===================== */
  function onReq(r) {
    if (!C) return;
    const c = charOf(r.by);
    if (r.a === 'hold') { runPlan([{ k: 'pose', p: C.y > .1 ? 'loaf' : 'sit', d: 6, face: r.by }], 'hold'); return; }
    if (r.a === 'pet' || r.a === 'feed') {
      if (r.a === 'pet') setS({ pet: now() });
      const lying = plan && ['curl', 'side', 'loafsleep'].includes(plan.pose);
      runPlan([{ k: 'pose', p: lying ? plan.pose : C.y > .1 ? 'loaf' : 'sit', d: 5.5, face: r.by, lid: .85, purr: 1, tail: .15 }, { k: 'fx', e: 'trill' }, { k: 'pose', p: 'sit', d: 1.5, tu: 1 }], 'petted');
      return;
    }
    if (!C.owned) return;
    if (r.a === 'aside') { runPlan([{ k: 'go', x: r.x, z: r.z }, { k: 'pose', p: 'sit', d: 45, groom: 0 }], 'aside'); return; }
    if (r.a === 'shoo') { runPlan([{ k: 'pose', p: 'crouch', d: .5, ears: 1 }, { k: 'go', ...farPoint(C.x, C.z, 3), run: 1 }, { k: 'pose', p: 'sit', d: 3, groom: 0 }], 'shoo'); return; }
    if (r.a === 'dinner' && hungry()) { planEat(); return; }
    if (r.a === 'cleanbox') { runPlan([{ k: 'fx', e: 'trill' }, ...(needPoo() ? litterSteps() : [])], 'thanks'); return; }
    if (r.a === 'ball') {
      setS({ played: now() });
      const steps = [{ k: 'fx', e: 'ball', from: [r.fx, r.fz], to: [r.x, r.z] }, { k: 'pose', p: 'crouch', d: .9, wig: 1, faceAt: [r.x, r.z] }, { k: 'go', x: r.x, z: r.z, run: 1, stop: .12 }];
      let bx = r.x, bz = r.z;
      for (let i = 0; i < 3; i++) {
        const nb = farPoint(bx, bz, 1.2 + Math.random(), 2.2);
        steps.push({ k: 'pose', p: 'liftpaw', d: .35, faceAt: [bx, bz] }, { k: 'fx', e: 'ball', from: [bx, bz], to: [nb.x, nb.z] }, { k: 'pose', p: 'crouch', d: .5, wig: 1, faceAt: [nb.x, nb.z] }, { k: 'go', x: nb.x, z: nb.z, run: 1, stop: .12 });
        bx = nb.x; bz = nb.z;
      }
      steps.push({ k: 'pose', p: 'loaf', d: 2, faceAt: [bx, bz] }, { k: 'fx', e: 'ballend' }, { k: 'pose', p: 'groom', d: 4 });
      runPlan(steps, 'ball');
      return;
    }
    if (r.a === 'wand') { setS({ played: now() }); runPlan([{ k: 'wand', uid: r.by, d: 12 }, { k: 'pose', p: 'sit', d: 2, tu: 1 }], 'wand'); return; }
  }

  /* ===================== الخطط ===================== */
  function farPoint(x, z, d, maxD = d + 1) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2, r = d + Math.random() * (maxD - d), tx = x + Math.cos(a) * r, tz = z + Math.sin(a) * r;
      if (ctx.inside(tx, tz) && grid().freeAt(tx, tz) && pathOk(x, z, tx, tz)) return { x: +tx.toFixed(2), z: +tz.toFixed(2) };
    }
    return { x: +x.toFixed(2), z: +z.toFixed(2) };
  }
  function pathOk(x0, z0, x1, z1) {
    const p = grid().find(x0, z0, x1, z1); if (!p) return false;
    const d = ctx.doors && ctx.doors();
    if (d && d.shutAt) for (const [x, z] of p) if (d.shutAt(x, z)) return false;
    return true;
  }
  function runPlan(steps, kind, pub = true, id) {
    if (!C) return;
    plan = { steps, i: 0, t: 0, kind, st: {}, id: id ?? ++planId, pose: null };
    if (pub) {
      const p = { x: +C.x.toFixed(2), z: +C.z.toFixed(2), y: +C.y.toFixed(3), yaw: +C.yaw.toFixed(2) };
      net.set('catai', { id: plan.id + '_' + now(), steps, p, t: now(), by: uid() });
    }
    hideToysFor(kind);
  }
  // خطة جاية من الجهاز التاني: بنبدأ من نفس المكان اللي هي بدأت منه
  function runNet(steps, p, id) { plan = { steps, i: 0, t: 0, kind: 'net', st: {}, id, pose: null }; if (p && Math.hypot(p.x - C.x, p.z - C.z) > .8) { C.x = p.x; C.z = p.z; C.y = p.y || 0; C.yaw = p.yaw; } }
  function think(first) {
    if (!C || !C.owned) return;
    const h = ctx.hour();
    const night = h >= 23 || h < 6;
    const r = Math.random();
    // لسه برّه (قطة الزيارة لسه متبنية): تدخل من الباب
    if (!ctx.inside(C.x, C.z)) return runPlan([{ k: 'go', x: -4.0, z: 5.0 }, { k: 'pose', p: 'sit', d: 2.5, tu: 1 }, { k: 'fx', e: 'trill' }], 'enter');
    // الحرامي
    if (thiefInside()) { planHide(); return; }
    if (hungry() && S.food > .05) return planEat();
    if (thirsty() && S.water > .05) return planDrink();
    if (needPoo()) return (S.litter || 0) >= 3 ? planComplain() : runPlan(litterSteps(), 'litter');
    if (hungry() && !(S.food > .05)) return planBeg();
    // حد قاعد على الكنبة أو الفوتيه؟ نقعد في حضنه
    const lap = lapCandidate();
    if (lap && mood() > .45 && r < .55) return planLap(lap);
    const near = nearestChar();
    if (near && near.d < 1.6 && near.c.mode !== 'walk' && mood() > .5 && r < .35) return runPlan([{ k: 'rub', uid: near.u, d: 6 }, { k: 'pose', p: 'sit', d: 3, face: near.u, tu: 1 }], 'rub');
    if (near && near.c.mode === 'walk' && mood() > .6 && r < .3) return runPlan([{ k: 'follow', uid: near.u, d: 18 + Math.random() * 14 }, { k: 'pose', p: 'sit', d: 3, face: near.u }], 'follow');
    if (dirty() && r < .25) return planComplain();
    if (night || r < .2) return planSleep();
    const opts = [
      [planWindow, 1.2], [planScratch, .7], [planKnock, S.remote ? 0 : .6], [planGroom, 1.2], [planStretch, .8], [planWander, 1.6], [planLoaf, 1], [planSleep, .9],
    ];
    let tot = opts.reduce((a, b) => a + b[1], 0), k = Math.random() * tot;
    for (const [f, w] of opts) { if ((k -= w) <= 0) return f(); }
    planWander();
  }
  function thiefInside() { const t = ctx.thief && ctx.thief(); if (!t || !t.active()) return false; const d = t.dbg && t.dbg(); return !!(d && d.inside && !['caught', 'police', 'end', 'out'].includes(d.ph)); }
  function nearestChar() {
    let best = null;
    for (const [u, c] of chars()) { const d = Math.hypot(c.pos.x - C.x, c.pos.z - C.z); if (ctx.inside(c.pos.x, c.pos.z) && (!best || d < best.d)) best = { u, c, d }; }
    return best;
  }
  function lapCandidate() {
    for (const [u, c] of chars()) {
      const p = c.pose; if (!p || !['sit', 'watch'].includes(p.kind)) continue;
      const lp = lapPoint(c); if (!lp) continue;
      return u;
    }
    return null;
  }
  function lapPoint(c) {
    if (!c || !c.pose || !['sit', 'watch', 'cuddle'].includes(c.pose.kind) || !c.model) return null;
    const pel = c.model.getObjectByName('Bip01_Pelvis'); if (!pel) return null;
    const v = pel.getWorldPosition(new THREE.Vector3()), yaw = c.yaw || 0;
    return { x: v.x + Math.sin(yaw) * .2, z: v.z + Math.cos(yaw) * .2, y: v.y + .06, yaw: yaw + Math.PI / 2, fx: v.x + Math.sin(yaw) * .75, fz: v.z + Math.cos(yaw) * .75 };
  }
  const ang = (x, z) => Math.atan2(x - C.x, z - C.z);
  function planEat() { runPlan([{ k: 'go', x: BOWL.x, z: BOWL.z - .33 }, { k: 'pose', p: 'eat', d: 7, yaw: 0, fx: 'eat' }, { k: 'fx', e: 'ate' }, { k: 'pose', p: 'sit', d: 2, yaw: 0 }, { k: 'pose', p: 'groom', d: 5 }], 'eat'); }
  function planDrink() { runPlan([{ k: 'go', x: WATER.x, z: WATER.z - .33 }, { k: 'pose', p: 'eat', d: 5, yaw: 0, fx: 'drink' }, { k: 'fx', e: 'drank' }, { k: 'pose', p: 'sit', d: 2 }], 'drink'); }
  function litterSteps() { return [{ k: 'go', x: BOX.x, z: BOX.z + .45 }, { k: 'crawl', x: BOX.x, z: BOX.z + .02, y: .135, yaw: Math.PI }, { k: 'pose', p: 'crouch', d: 1.6, fx: 'dig', yaw: Math.PI }, { k: 'pose', p: 'sit', d: 3.5, yaw: Math.PI, lid: .5 }, { k: 'pose', p: 'crouch', d: 1.8, fx: 'dig', yaw: 0 }, { k: 'fx', e: 'poo' }, { k: 'crawl', x: BOX.x, z: BOX.z + .5, y: 0, yaw: 0 }, { k: 'pose', p: 'stand', d: 1, tu: 1 }]; }
  function planComplain() {
    // بتقعد جنب الصندوق ضهرها ليه وتنونو بزعل
    const n = nearestChar();
    runPlan([{ k: 'go', x: BOX.x + .45, z: BOX.z + .55 }, { k: 'pose', p: 'sit', d: 4, yaw: .6, ears: .7, tail: .9, meow: 2.5 }, ...(n ? [{ k: 'go', x: n.c.pos.x + .5, z: n.c.pos.z + .3, stop: .5 }, { k: 'pose', p: 'sit', d: 3, face: n.u, meow: 1.5, ears: .5 }] : [])], 'complain');
  }
  function planBeg() {
    const n = nearestChar();
    const s = [{ k: 'go', x: BOWL.x, z: BOWL.z - .35 }, { k: 'pose', p: 'sit', d: 5, yaw: 0, meow: 2 }];
    if (n && ctx.inside(n.c.pos.x, n.c.pos.z)) s.push({ k: 'go', x: n.c.pos.x, z: n.c.pos.z, stop: .45 }, { k: 'pose', p: 'sit', d: 3, face: n.u, meow: 1.4, tu: 1 }, { k: 'go', x: BOWL.x, z: BOWL.z - .35 }, { k: 'pose', p: 'sit', d: 6, yaw: 0, meow: 3 });
    runPlan(s, 'beg');
  }
  function planHide() {
    runPlan([{ k: 'pose', p: 'arch', d: 1.6, puff: 2.2, ears: 1, fx: 'hiss', scared: 1 }, { k: 'go', x: HIDE.a[0], z: HIDE.a[1], run: 1, puff: 1.8 }, { k: 'crawl', x: HIDE.in[0], z: HIDE.in[1], y: 0, yaw: -Math.PI / 2 }, { k: 'pose', p: 'crouch', d: 600, ears: 1, puff: 1.5, scared: 1, until: 'thief', yaw: -Math.PI / 2 }, { k: 'crawl', x: HIDE.a[0], z: HIDE.a[1], y: 0, yaw: -Math.PI / 2 }, { k: 'pose', p: 'stand', d: 1.5 }], 'hide');
  }
  function planLap(u) {
    runPlan([{ k: 'lap', uid: u, d: 50 + Math.random() * 60 }], 'lap');
  }
  function planWindow() { runPlan([{ k: 'go', x: WIN.x, z: WIN.z }, { k: 'pose', p: 'sitlook', d: 25 + Math.random() * 25, yaw: -Math.PI / 2, birds: 1, tail: .8 }, { k: 'pose', p: 'groom', d: 4 }], 'window'); }
  function planScratch() { runPlan([{ k: 'go', x: SCR.x, z: SCR.z }, { k: 'pose', p: 'scratch', d: 6, yaw: Math.PI, fx: 'scratch' }, { k: 'pose', p: 'stretch', d: 2.5, yaw: Math.PI }], 'scratch'); }
  function planKnock() {
    const n = nearestChar();
    runPlan([{ k: 'go', x: TABLE.a[0], z: TABLE.a[1] }, { k: 'jump', x: TABLE.top[0], y: TABLE.top[2], z: TABLE.top[1] }, { k: 'crawl', x: REMOTE.x + .02, z: REMOTE.z + .2, y: TABLE.top[2], yaw: Math.PI, walk: 1 },
      { k: 'pose', p: 'sit', d: 1.5, ...(n ? { face: n.u } : { yaw: Math.PI }) }, { k: 'pose', p: 'liftpaw', d: .6, yaw: Math.PI * .8 }, { k: 'pose', p: 'sit', d: .8, yaw: Math.PI * .8 }, { k: 'pose', p: 'liftpaw', d: .5, yaw: Math.PI * .8 }, { k: 'fx', e: 'knock' },
      { k: 'pose', p: 'sit', d: 1.5, ...(n ? { face: n.u } : {}) }, { k: 'jump', x: TABLE.a[0], y: 0, z: TABLE.a[1] + .1 }, { k: 'go', ...farPoint(TABLE.a[0], TABLE.a[1], 1.5, 3), run: 1 }, { k: 'pose', p: 'groom', d: 4 }], 'knock');
  }
  function planGroom() { const p = farPoint(C.x, C.z, .6, 2.5); runPlan([{ k: 'go', ...p }, { k: 'pose', p: 'groom', d: 8 + Math.random() * 6 }, { k: 'pose', p: 'loaf', d: 6 }], 'groom'); }
  function planStretch() { runPlan([{ k: 'pose', p: 'stretch', d: 2.5 }, { k: 'pose', p: 'arch', d: 1.5 }, { k: 'go', ...farPoint(C.x, C.z, 1.5, 4) }, { k: 'pose', p: 'sit', d: 5 }], 'stretch'); }
  function planWander() { const p = farPoint(C.x, C.z, 2, 6); runPlan([{ k: 'go', ...p }, { k: 'pose', p: Math.random() < .5 ? 'sit' : 'loaf', d: 5 + Math.random() * 8, tu: Math.random() < .3 ? 1 : 0 }], 'wander'); }
  function planLoaf() { runPlan([{ k: 'go', x: RUG[0] + Math.random() - .5, z: RUG[1] + Math.random() * .6 }, { k: 'pose', p: 'loaf', d: 15 }, { k: 'pose', p: 'loafsleep', d: 25 }], 'loaf'); }
  // مكان تنام فيه فوق الكنبة/السرير: بنقيس السطح الحقيقي بشعاع لتحت (الكنبة الحقيقية مقوّسة ومش زي الصندوق القديم)،
  // ولازم يكون مستوي حوالين جسمها، ومفيش حد قاعد جنبه، ويتوصله من الأرض (نسخة 145، طلب محمد: كانت نايمة في الهوا قدام الكنبة)
  const _rc = new THREE.Raycaster(), _down = new THREE.Vector3(0, -1, 0), _o = new THREE.Vector3(), _n = new THREE.Vector3();
  function visMeshes(obj) { const out = []; obj.traverseVisible(o => { if (o.isMesh) out.push(o); }); return out; }
  function topAt(meshes, x, z) {
    _rc.set(_o.set(x, 1.6, z), _down); _rc.far = 1.6;
    const h = _rc.intersectObjects(meshes, false)[0]; if (!h) return null;
    let flat = true; if (h.face) { _n.copy(h.face.normal).transformDirection(h.object.matrixWorld); flat = _n.y > .8; }
    return { y: h.point.y, flat };
  }
  function restSpot(itemId, cands, apprZ, along) {
    const it = world.items[itemId]; if (!it || !it.obj) return null;
    const o = it.obj; o.updateMatrixWorld(true);
    const meshes = visMeshes(o), people = chars().map(([, c]) => c.pos);
    for (const [lx, lz] of cands) {
      const p = o.localToWorld(new THREE.Vector3(lx, 0, lz));
      if (people.some(q => Math.hypot(q.x - p.x, q.z - p.z) < .6)) continue;
      const t = topAt(meshes, p.x, p.z); if (!t || !t.flat || t.y < .25 || t.y > .85) continue;
      let ok = true;
      for (const [dx, dz] of [[.14, 0], [-.14, 0], [0, .1], [0, -.1]]) { const q = o.localToWorld(new THREE.Vector3(lx + dx, 0, lz + dz)); const u = topAt(meshes, q.x, q.z); if (!u || Math.abs(u.y - t.y) > .06) { ok = false; break; } }
      if (!ok) continue;
      const a = o.localToWorld(new THREE.Vector3(lx, 0, apprZ)), f = grid().nearestFree(a.x, a.z, 1.2);
      if (!f || !pathOk(C.x, C.z, f[0], f[1])) continue;
      const yaw = Math.atan2(p.x - f[0], p.z - f[1]) + (along ? Math.PI / 2 : 0);
      return { x: +p.x.toFixed(2), z: +p.z.toFixed(2), y: +t.y.toFixed(3), ax: +f[0].toFixed(2), az: +f[1].toFixed(2), yaw: +yaw.toFixed(2) };
    }
    return null;
  }
  const sofaSpot = () => restSpot('sofa', [[.7, .1], [-.7, .1], [.55, .05], [-.55, .05], [.7, .18], [-.7, .18], [.35, .08], [-.35, .08], [0, .08]], .95, true);
  const bedSpot = () => restSpot('bed', [[.6, .85], [-.6, .85], [.55, .65], [-.55, .65], [0, .9]], 1.55, false);
  function planSleep() {
    const where = Math.random();
    const d = 60 + Math.random() * 90;
    const up = (sp, kind) => runPlan([{ k: 'go', x: sp.ax, z: sp.az }, { k: 'jump', x: sp.x, y: sp.y, z: sp.z }, { k: 'pose', p: 'loaf', d: 3, yaw: sp.yaw }, { k: 'pose', p: 'curl', d, yaw: sp.yaw }, { k: 'pose', p: 'stretch', d: 2, yaw: sp.yaw }, { k: 'jump', x: sp.ax, y: 0, z: sp.az }], kind);
    const s1 = where < .45 && sofaSpot(), s2 = !s1 && where < .8 && bedSpot();
    if (s1) up(s1, 'sleep');
    else if (s2) up(s2, 'sleep');
    else runPlan([{ k: 'go', x: RUG[0], z: RUG[1] }, { k: 'pose', p: 'loaf', d: 4 }, { k: 'pose', p: 'side', d: d * .6 }, { k: 'pose', p: 'stretch', d: 2 }], 'sleep');
  }

  /* ===================== تنفيذ الخطوات ===================== */
  function hideToys() { ball.visible = false; wand.visible = feather.visible = str.visible = false; birds.forEach(b => (b.visible = false)); }
  function hideToysFor(kind) { if (kind !== 'ball') ball.visible = false; if (kind !== 'wand') wand.visible = feather.visible = str.visible = false; }
  function faceTo(yaw, dt, k = 6) { let d = yaw - C.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; C.yaw += d * Math.min(1, dt * k); return Math.abs(d); }
  function doFx(e, s) {
    const at = { x: C.x, z: C.z }, host = amHost() && plan && plan.kind !== 'net';
    if (e === 'meow') { if (ctx.here()) sfx('meow', { at, vol: .7 }); C.m.meow(); }
    if (e === 'trill') { if (ctx.here()) sfx('trill', { at }); C.m.meow(.35); }
    if (e === 'hiss') { if (ctx.here()) sfx('hiss', { at }); C.m.meow(1.1); }
    if (e === 'ate' && host) setS({ ate: now(), food: Math.max(0, (S.food || 0) - .26) });
    if (e === 'drank' && host) setS({ drank: now(), water: Math.max(0, (S.water || 0) - .2) });
    if (e === 'poo' && host) setS({ poo: now(), litter: (S.litter || 0) + 1 });
    if (e === 'knock') {
      remoteAnim = { t: 0, from: remote.position.clone(), to: new THREE.Vector3(REMOTE_FLOOR[0], FY + .009, REMOTE_FLOOR[1]) };
      if (host) setS({ remote: 1 });
    }
    if (e === 'ball') { ball.visible = true; ballS.fx = s.from[0]; ballS.fz = s.from[1]; ballS.tx = s.to[0]; ballS.tz = s.to[1]; ballS.t = 0; ballS.d = Math.max(.4, Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]) / 2.6); if (ctx.here()) sfx('pop', { at: { x: s.from[0], z: s.from[1] }, vol: .4 }); }
    if (e === 'door') { const d = ctx.doors && ctx.doors(); d && d.hold && d.hold('front', 7000); }
    if (e === 'ballend') setTimeout(() => { if (!plan || plan.kind !== 'ball') ball.visible = false; }, 6000);
  }

  // قدام باب مقفول: بتخربش عليه، وبعدين تقعد تنونو، لحد ما حد يفتحلها
  function doorWait(pd, st, dt) {
    const m = C.m, ms = m.state, t = st.dw = (st.dw || 0) + dt, side = C.z > pd.z ? 1 : -1, q = t % 7.5, k = Math.min(1, dt * 4);
    ms.speed = 0; C.x += (pd.x - C.x) * k; C.z += (pd.z + side * .36 - C.z) * k; faceTo(side > 0 ? Math.PI : 0, dt, 6);
    if (q < 3) { m.setPose('scratch'); ms.look = null; ms.tailUp = .3; const n = Math.floor(t / .42); if (q > .5 && n !== st.sc) { st.sc = n; if (ctx.here()) sfx('scratch', { at: { x: pd.x, z: pd.z }, vol: .55 }); } }
    else { m.setPose('sit'); ms.look = { yaw: Math.sin(t * .7) * .25, pitch: -.2 }; ms.tailUp = 0; ms.tailWag = .5; const n = Math.floor((t + 4.1) / 3.75); if (n !== st.wn) { st.wn = n; doFx('meow'); } }
    if (t > 1.5 && ctx.here() && now() - (doorWait.t || 0) > 60e3) { doorWait.t = now(); toast(`${S.name || 'القطة'} مستنية قدام ${pd.name.replace(' 🚪', '')} 🐾 افتحلها تعدّي`, 3200); }
    if (t > 26 && amHost()) { plan = null; brainT = 9 + Math.random() * 8; m.setPose('loaf'); }
  }
  const _v = new THREE.Vector3();
  function stepUpdate(dt) {
    if (!plan) return;
    const s = plan.steps[plan.i];
    if (!s) { plan = null; if (amHost()) brainT = .5 + Math.random() * 1.5; return; }
    const st = plan.st, m = C.m, ms = m.state;
    if (plan.t === 0) {
      ms.puff = s.puff ?? 1; ms.earsBack = s.ears ?? 0; ms.lidOverride = s.lid ?? 0; ms.scared = !!s.scared; ms.wiggle = 0; ms.purr = 0;
      if (s.k === 'fx') { doFx(s.e, s); next(); return; }
      // لو هي فوق كنبة أو ترابيزة ولازم تمشي: تنط للأرض الأول
      if (s.k === 'go' && C.y > .12) {
        const a = C.yaw, f = grid().nearestFree(C.x + Math.sin(a) * .65, C.z + Math.cos(a) * .65, 2) || [C.x + Math.sin(a) * .65, C.z + Math.cos(a) * .65];
        plan.steps.splice(plan.i, 0, { k: 'jump', x: f[0], y: 0, z: f[1] }); return;
      }
    }
    plan.t += dt;
    const done = () => next();
    switch (s.k) {
      case 'go': case 'crawl': {
        if (!st.path) {
          if (s.k === 'go') {
            const p = C.y > .05 ? null : grid().find(C.x, C.z, s.x, s.z);
            st.path = p ? p.slice(1) : [[s.x, s.z]];
            if (st.path.length) st.path[st.path.length - 1] = [s.x, s.z];
          } else st.path = [[s.x, s.z]];
        }
        const run = !!s.run, sp = s.k === 'crawl' ? (s.walk ? .4 : .3) : run ? 2.3 : .62;
        m.setPose(s.k === 'crawl' && !s.walk ? 'crouch' : 'stand');
        ms.speed = sp; ms.tailUp = run ? 0 : mood() > .7 ? .8 : .2; ms.tailWag = run ? .1 : .25;
        if (s.k === 'crawl' && s.y != null) C.y += (s.y - C.y) * Math.min(1, dt * 5);
        const tgt = st.path[0];
        if (!tgt) { done(); break; }
        const dx = tgt[0] - C.x, dz = tgt[1] - C.z, d = Math.hypot(dx, dz);
        const last = st.path.length === 1, stop = last ? (s.stop || 0) : 0;
        if (d <= stop + sp * dt || plan.t > 40) {
          if (d > stop) { C.x = tgt[0] - (stop ? dx / d * stop : 0); C.z = tgt[1] - (stop ? dz / d * stop : 0); }
          st.path.shift();
          if (!st.path.length) { if (s.yaw != null) C.yaw = s.yaw; done(); }
          break;
        }
        // الباب: اللي لسه بيتقفل بتزقه، والمقفول بتخربش عليه وتستنى
        const dr = s.k === 'go' && C.y < .05 && ctx.doors && ctx.doors(), pd = dr && dr.petDoor ? dr.petDoor(C.x, C.z, dx / d, dz / d, .2, 'للقطة 🐾', st.path) : null;
        if (pd) { plan.t -= dt; if (pd.shut) doorWait(pd, st, dt); else ms.speed = 0; break; } st.dw = 0;
        const turn = faceTo(Math.atan2(dx, dz), dt, run ? 10 : 7);
        const k = turn > 1.2 ? .3 : 1;
        C.x += dx / d * sp * dt * k; C.z += dz / d * sp * dt * k;
        break;
      }
      case 'jump': {
        ms.speed = 0;
        if (!st.j) { st.j = { x0: C.x, z0: C.z, y0: C.y }; }
        const T0 = .35, T1 = .5;
        faceTo(Math.atan2(s.x - st.j.x0, s.z - st.j.z0), dt, 10);
        if (plan.t < T0) { m.setPose('crouch'); }
        else if (plan.t < T0 + T1) {
          const k = (plan.t - T0) / T1;
          m.setPose(k < .5 ? 'stretch' : 'stand');
          C.x = st.j.x0 + (s.x - st.j.x0) * k; C.z = st.j.z0 + (s.z - st.j.z0) * k;
          C.y = st.j.y0 + (s.y - st.j.y0) * k + Math.sin(k * Math.PI) * (.22 + Math.max(0, s.y - st.j.y0) * .4);
          if (!st.snd && k > .9) { st.snd = 1; if (ctx.here()) sfx('stCarpet', { at: { x: C.x, z: C.z }, vol: .4 }); }
        } else { C.x = s.x; C.z = s.z; C.y = s.y; m.setPose('crouch'); if (plan.t > T0 + T1 + .15) done(); }
        break;
      }
      case 'pose': {
        ms.speed = 0; m.setPose(s.p); plan.pose = s.p;
        if (s.yaw != null) faceTo(s.yaw, dt, 4);
        if (s.face) { const c = charOf(s.face); if (c) lookAt(c.pos.x, c.pos.z, dt, s.p === 'curl' || s.p === 'side'); }
        else if (s.faceAt) lookAt(s.faceAt[0], s.faceAt[1], dt, false);
        else ms.look = null;
        ms.tailUp = s.tu ?? 0; ms.tailWag = s.tail ?? (s.p === 'curl' || s.p === 'side' ? .06 : .22);
        ms.wiggle = s.wig ? Math.min(1, plan.t * 2) : 0;
        ms.purr = s.purr ? 1 : 0;
        // جوه الصندوق شوية أعلى
        if (s.fx === 'eat' && Math.floor(plan.t * 1.6) !== st.e) { st.e = Math.floor(plan.t * 1.6); if (ctx.here()) sfx('crunch', { at: { x: C.x, z: C.z }, vol: .25 }); }
        if (s.fx === 'drink' && Math.floor(plan.t * 2.5) !== st.e) { st.e = Math.floor(plan.t * 2.5); if (ctx.here()) sfx('drip', { at: { x: C.x, z: C.z }, vol: .3 }); }
        if (s.fx === 'dig') { const ph = Math.floor(plan.t * 5); if (ph !== st.e) { st.e = ph; m.bones[ph % 2 ? 'shL' : 'shR'].rotation.x -= .9; if (ctx.here() && ph % 2) sfx('scratch', { at: BOX, vol: .3 }); } m.bones[st.e % 2 ? 'shL' : 'shR'].rotation.x -= .6; }
        if (s.fx === 'scratch') { const ph = plan.t * 6; m.bones.shL.rotation.x += Math.sin(ph) * .35; m.bones.shR.rotation.x -= Math.sin(ph) * .35; scr.material.opacity = Math.min(.9, scr.material.opacity + dt * .2); if (Math.floor(ph / 3) !== st.e) { st.e = Math.floor(ph / 3); if (ctx.here()) sfx('scratch', { at: SCR }); } }
        if (s.fx === 'hiss' && !st.h) { st.h = 1; doFx('hiss'); }
        if (s.meow && plan.t >= (st.mt ?? s.meow * .4)) { st.mt = plan.t + s.meow * (.8 + Math.random() * .5); doFx('meow'); }
        if (s.birds) birdsUpdate(dt, !ctx.dark());
        if (s.until === 'thief' && amHost() && !thiefInside() && plan.t > 4) { done(); break; }
        if (plan.t >= s.d) done();
        break;
      }
      case 'follow': {
        const c = charOf(s.uid); if (!c || plan.t > s.d || !ctx.inside(c.pos.x, c.pos.z)) { done(); break; }
        const yaw = c.yaw || 0, tx = c.pos.x - Math.sin(yaw) * .75, tz = c.pos.z - Math.cos(yaw) * .75;
        const d = Math.hypot(tx - C.x, tz - C.z);
        if (d > .35) {
          st.rp = (st.rp || 0) - dt;
          if (!st.path || st.rp <= 0) { const p = grid().find(C.x, C.z, tx, tz); st.path = p ? p.slice(1) : null; st.rp = .6; }
          const tg = st.path && st.path[0] || [tx, tz], dx = tg[0] - C.x, dz = tg[1] - C.z, dd = Math.hypot(dx, dz) || 1;
          const sp = d > 2.2 ? 1.9 : .75, dr = ctx.doors && ctx.doors(), pd = dr && dr.petDoor ? dr.petDoor(C.x, C.z, dx / dd, dz / dd, .2, 'للقطة 🐾', st.path || [[tx, tz]]) : null;
          if (pd) { plan.t -= dt; if (pd.shut) doorWait(pd, st, dt); else ms.speed = 0; break; } st.dw = 0;
          if (dd < .1 && st.path) st.path.shift();
          m.setPose('stand'); ms.speed = sp; ms.tailUp = 1; faceTo(Math.atan2(dx, dz), dt, 8);
          C.x += dx / dd * sp * dt; C.z += dz / dd * sp * dt;
        } else { m.setPose(plan.t % 9 < 5 ? 'stand' : 'sit'); ms.speed = 0; lookAt(c.pos.x, c.pos.z, dt); ms.tailUp = 1; }
        break;
      }
      case 'rub': {
        const c = charOf(s.uid); if (!c || plan.t > s.d) { C.m.body.rotation.z = 0; done(); break; }
        // بتلف حوالين الرجلين على شكل 8 وجسمها مايل عليهم
        const a = plan.t * 1.5, r = .3;
        const tx = c.pos.x + Math.sin(a) * r, tz = c.pos.z + Math.sin(a * 2) * r * .5 + Math.cos(a) * .12;
        const dx = tx - C.x, dz = tz - C.z, d = Math.hypot(dx, dz);
        m.setPose('stand'); ms.tailUp = 1; ms.tailWag = .15; ms.purr = 1; ms.lidOverride = .4;
        if (d > .02) { const sp = Math.min(.7, d * 4); ms.speed = sp; faceTo(Math.atan2(dx, dz), dt, 6); C.x += dx / d * sp * dt; C.z += dz / d * sp * dt; } else ms.speed = 0;
        st.lean = Math.sin(a) * .22;
        if (plan.t - (st.mt || -9) > 3.5) { st.mt = plan.t; doFx('trill'); }
        break;
      }
      case 'lap': {
        const c = charOf(s.uid), lp = lapPoint(c);
        if (!st.ph) st.ph = 'go';
        if (!lp && st.ph !== 'down') { st.ph = C.y > .1 ? 'down' : 'end'; st.j = null; plan.t = 0; }
        if (st.ph === 'go') {
          const tx = lp.fx, tz = lp.fz, dx = tx - C.x, dz = tz - C.z, d = Math.hypot(dx, dz);
          if (!st.path) { const p = grid().find(C.x, C.z, tx, tz); st.path = p ? p.slice(1) : [[tx, tz]]; }
          const tg = st.path[0] || [tx, tz], gx = tg[0] - C.x, gz = tg[1] - C.z, gd = Math.hypot(gx, gz) || 1;
          if (d < .2 || plan.t > 25) { st.ph = 'up'; plan.t = 0; st.j = { x0: C.x, z0: C.z, y0: C.y }; break; }
          if (gd < .1) st.path.shift();
          m.setPose('stand'); ms.speed = .65; ms.tailUp = 1; faceTo(Math.atan2(gx, gz), dt, 8); C.x += gx / gd * .65 * dt; C.z += gz / gd * .65 * dt;
        } else if (st.ph === 'up') {
          ms.speed = 0; const T0 = .35, T1 = .5;
          faceTo(Math.atan2(lp.x - st.j.x0, lp.z - st.j.z0), dt, 10);
          if (plan.t < T0) m.setPose('crouch');
          else if (plan.t < T0 + T1) { const k = (plan.t - T0) / T1; m.setPose('stand'); C.x = st.j.x0 + (lp.x - st.j.x0) * k; C.z = st.j.z0 + (lp.z - st.j.z0) * k; C.y = st.j.y0 + (lp.y - st.j.y0) * k + Math.sin(k * Math.PI) * .3; }
          else { st.ph = 'on'; plan.t = 0; }
        } else if (st.ph === 'on') {
          C.x += (lp.x - C.x) * Math.min(1, dt * 6); C.z += (lp.z - C.z) * Math.min(1, dt * 6); C.y += (lp.y - C.y) * Math.min(1, dt * 6);
          ms.speed = 0; faceTo(lp.yaw, dt, 3);
          // أول شوية بتعجن بإيديها وبعدين تنام في الحضن
          if (plan.t < 4) { m.setPose('loaf'); const ph = plan.t * 5; m.bones.shL.rotation.x += Math.max(0, Math.sin(ph)) * .5; m.bones.shR.rotation.x += Math.max(0, -Math.sin(ph)) * .5; ms.lidOverride = .6; }
          else m.setPose(plan.t > 14 ? 'loafsleep' : 'loaf');
          ms.purr = 1; ms.tailWag = .08;
          if (plan.t > s.d && amHost()) { st.ph = 'down'; plan.t = 0; st.j = null; }
        } else if (st.ph === 'down') {
          const fx = lp ? lp.fx : C.x + Math.sin(C.yaw) * .6, fz = lp ? lp.fz : C.z + Math.cos(C.yaw) * .6;
          if (!st.j) st.j = { x0: C.x, z0: C.z, y0: C.y, tx: fx, tz: fz };
          const k = Math.min(1, plan.t / .5); m.setPose('stand');
          C.x = st.j.x0 + (st.j.tx - st.j.x0) * k; C.z = st.j.z0 + (st.j.tz - st.j.z0) * k; C.y = st.j.y0 * (1 - k) + Math.sin(k * Math.PI) * .1;
          if (k >= 1) { C.y = 0; st.ph = 'end'; }
        } else { done(); }
        break;
      }
      case 'wand': {
        const c = charOf(s.uid); if (!c || plan.t > s.d) { wand.visible = feather.visible = str.visible = false; done(); break; }
        // الريشة بتلف قدام اللي ماسك العصاية والقطة بتنط عليها
        const yaw = c.yaw || 0, fx = Math.sin(yaw), fz = Math.cos(yaw), lx = Math.cos(yaw), lz = -Math.sin(yaw);
        const hand = c.model && c.model.getObjectByName('Bip01_R_Hand');
        const hp = hand ? hand.getWorldPosition(_v.set(0, 0, 0)).clone() : new THREE.Vector3(c.pos.x + fx * .3, 1, c.pos.z + fz * .3);
        try { c.grab && c.grab('R', new THREE.Vector3(c.pos.x + fx * .45 - lx * .15, 1.0, c.pos.z + fz * .45 - lz * .15), new THREE.Vector3(fx * .5 + lx * .8, 0, fz * .5 + lz * .8), new THREE.Vector3(fx * .4, -.8, fz * .4), new THREE.Vector3(-lx, -.5, -lz).normalize(), .85); if (c.palm && c.palm('R', _v)) hp.copy(_v).add(new THREE.Vector3(-fx * .03, .01, -fz * .03)); } catch { }
        const t = plan.t, sw = Math.sin(t * 2.1), up = Math.max(0, Math.sin(t * 1.3));
        const tip = new THREE.Vector3(hp.x + fx * .5, hp.y - .05, hp.z + fz * .5);
        const fpos = new THREE.Vector3(c.pos.x + fx * (1.0 + Math.cos(t * 1.7) * .25) + lx * sw * .45, .05 + up * .45, c.pos.z + fz * (1.0 + Math.cos(t * 1.7) * .25) + lz * sw * .45);
        wand.visible = feather.visible = str.visible = ctx.here();
        wand.position.copy(hp); wand.lookAt(tip); feather.position.copy(fpos); feather.rotation.z = Math.sin(t * 9) * .4;
        const pa = strG.attributes.position; pa.setXYZ(0, tip.x, tip.y, tip.z); pa.setXYZ(1, fpos.x, fpos.y + .02, fpos.z); pa.needsUpdate = true;
        // القطة: تقف قدام الريشة، تهز طيزها، وتنط تمسكها
        const cyc = t % 2.4, dx = fpos.x - C.x, dz = fpos.z - C.z, d = Math.hypot(dx, dz);
        faceTo(Math.atan2(dx, dz), dt, 8);
        if (cyc < 1.2) { m.setPose('crouch'); ms.wiggle = Math.min(1, cyc * 2); ms.speed = 0; if (d > .55) { C.x += dx / d * .5 * dt; C.z += dz / d * .5 * dt; ms.speed = .4; } }
        else if (cyc < 1.7) { const k = (cyc - 1.2) / .5; m.setPose(fpos.y > .25 ? 'scratch' : 'stretch'); ms.wiggle = 0; if (d > .18) { C.x += dx / d * 2.2 * dt; C.z += dz / d * 2.2 * dt; } C.y = Math.sin(k * Math.PI) * (fpos.y > .25 ? .18 : .08); }
        else { C.y = 0; m.setPose('crouch'); ms.speed = 0; }
        ms.earsBack = 0; ms.tailWag = .6;
        break;
      }
      default: done();
    }
    function next() { plan.i++; plan.t = 0; plan.st = {}; }
  }
  function lookAt(x, z, dt, still) {
    const a = Math.atan2(x - C.x, z - C.z);
    let d = a - C.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    if (!still && Math.abs(d) > 1.1) faceTo(a, dt, 2.5);
    C.m.state.look = still ? null : { yaw: d, pitch: -.25 };
  }
  function birdsUpdate(dt, on) {
    birds.forEach((b, i) => {
      b.visible = on; if (!on) return;
      const ph = (b.userData.ph += dt);
      b.children[1].position.y = .03 - Math.max(0, Math.sin(ph * 3 + i)) * .03; // بينقر
      b.position.y = .04 + Math.max(0, Math.sin(ph * .7 + i * 2)) * .06;
      if (Math.random() < dt * .25 && ctx.here()) sfx('chirp', { vol: .35 });
    });
  }

  /* ===================== كل فريم ===================== */
  let marksT = 0, nightK = false;
  function update(dt) {
    if (!C) return;
    dt *= window.__catK || 1;   // للتجربة بس
    const here = ctx.here();
    // الزيارة: قاعدة على الباب لحد ما حد يأكّلها
    if (!C.owned) {
      if (!plan || plan.kind === 'net') { C.x += (CAT_DOOR[0] - C.x) * Math.min(1, dt * 2); C.z += (CAT_DOOR[1] - C.z) * Math.min(1, dt * 2); faceTo(Math.PI + .25, dt, 3); C.m.setPose('sit'); C.m.state.speed = 0; C.m.state.tailWag = .35; }
      else stepUpdate(dt);
      C.meowT = (C.meowT ?? 4) - dt;
      if (C.meowT <= 0) { C.meowT = 9 + Math.random() * 8; if (here) doFx('meow'); }
    } else {
      if (amHost() && !plan) { brainT -= dt; if (brainT <= 0) { brainT = 1; think(); } }
      // الحرامي دخل: نسيب أي حاجة ونستخبى
      if (amHost() && plan && plan.kind !== 'hide' && plan.kind !== 'net' && thiefInside()) planHide();
      // حد قام من الكنبة والقطة في حضنه
      stepUpdate(dt);
      if (!(plan && plan.steps[plan.i] && plan.steps[plan.i].birds)) birds.forEach(b => (b.visible = false));
    }
    // الكورة بتتدحرج
    if (ball.visible) {
      ballS.t = Math.min(1, ballS.t + dt / ballS.d); const k = 1 - Math.pow(1 - ballS.t, 2);
      const x = ballS.fx + (ballS.tx - ballS.fx) * k, z = ballS.fz + (ballS.tz - ballS.fz) * k;
      const hop = ballS.t < .35 ? Math.sin(ballS.t / .35 * Math.PI) * .25 : 0;
      ball.rotation.x += (Math.hypot(x - ball.position.x, z - ball.position.z) / .035) * Math.sign(ballS.tz - ballS.fz || 1);
      ball.position.set(x, .035 + hop + (ctx.inside(x, z) ? FY : 0), z);
    }
    // الريموت بيقع
    if (remoteAnim) {
      remoteAnim.t += dt; const k = Math.min(1, remoteAnim.t / .55);
      remote.position.lerpVectors(remoteAnim.from, remoteAnim.to, k); remote.position.y = remoteAnim.from.y * (1 - k * k) + (FY + .009) * k * k + Math.sin(k * Math.PI) * .08;
      remote.rotation.x += dt * 9; remote.rotation.z += dt * 5;
      if (k >= 1) { remote.rotation.set(0, 1.9, 0); remoteAnim = null; if (here) sfx('crash', { at: { x: remote.position.x, z: remote.position.z }, vol: .35 }); world.items.remote.x = remote.position.x; world.items.remote.z = remote.position.z; }
    }
    // الخربشة بتبهت بالراحة
    if (!(plan && plan.kind === 'scratch')) scr.material.opacity = Math.max(0, scr.material.opacity - dt * .004);
    // ريحة الرمل
    const sm = (S.litter || 0) >= 2 ? Math.min(1, ((S.litter || 0) - 1) * .5) : 0;
    smells.forEach((s, i) => { s.material.opacity = sm * (.45 + Math.sin(performance.now() / 600 + i * 2) * .25); s.position.y = .22 + ((performance.now() / 1500 + i / 3) % 1) * .3; });
    // الموديل
    const ms = C.m.state;
    ms.night = !!ctx.dark();
    C.m.update(dt);
    if (plan && plan.steps[plan.i] && plan.steps[plan.i].k === 'rub') C.m.body.rotation.z = plan.st.lean || 0;
    C.m.root.position.set(C.x + (C.m.nud ? C.m.nud.x : 0), Math.max(C.y, ctx.inside(C.x, C.z) ? FY : 0), C.z + (C.m.nud ? C.m.nud.z : 0)); C.m.root.rotation.y = C.yaw;
    if (here) for (const [, c] of chars()) if (c.mode === 'pet' && Math.hypot(c.pos.x - C.x, c.pos.z - C.z) < 1.1) { C.m.root.updateMatrixWorld(true); petHand(c, C.m.bones, .055); }
    if (world.items.cat) { world.items.cat.x = C.x; world.items.cat.z = C.z; }
    // الخرخرة
    const wantPurr = here && C.m.state.purr > 0;
    if (wantPurr) { purrAt.x = C.x; purrAt.z = C.z; if (!purring) { ctx.loopOn('catpurr', 'purr', { at: purrAt, vol: .6, near: 1, far: 6 }); purring = true; } }
    else if (purring) { ctx.loopOff('catpurr'); purring = false; }
  }

  function marks(want) {
    if (!C || !C.owned || !ctx.here()) return;
    if (hungry() && !(S.food > .05)) want.set('catbowl', '🐟');
    else if (thirsty() && !(S.water > .05)) want.set('catbowl', '💧');
    if (dirty()) want.set('litter', '🧹');
  }

  return {
    spawn, despawn, update, useCat, act, marks, setVisible, req,
    get cat() { return C; },
    obj: () => C && { x: C.x, z: C.z, y: C.y, owned: C.owned, root: C.m.root, mixer: true, model: C.m },
    owned: () => !!(C && C.owned),
    props: () => ({ bowl: foodBowl, water: waterBowl, remote, box, props }),
    dbg: () => C && { x: +C.x.toFixed(2), z: +C.z.toFixed(2), y: +C.y.toFixed(2), yaw: +C.yaw.toFixed(2), plan: plan && plan.kind, pt: plan && +plan.t.toFixed(2), step: plan && plan.steps[plan.i] && plan.steps[plan.i].k, pose: C.m.state.pose, i: plan && plan.i, S: { ...S }, host: amHost(), mood: +mood().toFixed(2), hungry: hungry(), dirty: dirty() },
    force: (k, ...a) => ({ eat: planEat, drink: planDrink, litter: () => runPlan(litterSteps(), 'litter'), beg: planBeg, hide: planHide, lap: planLap, window: planWindow, scratch: planScratch, knock: planKnock, groom: planGroom, stretch: planStretch, wander: planWander, loaf: planLoaf, sleep: planSleep, complain: planComplain })[k]?.(...a),
    // الكلب جري وراها: بتتنفش وتفح وتجري بعيد
    scared(fx, fz) {
      if (!C || !C.owned || !amHost()) return;
      const dx = C.x - fx, dz = C.z - fz, L = Math.hypot(dx, dz) || 1;
      const away = farPoint(C.x + dx / L * 2.5, C.z + dz / L * 2.5, 0, 1.5);
      runPlan([{ k: 'pose', p: 'arch', d: 1.4, puff: 2.3, ears: 1, fx: 'hiss', scared: 1, faceAt: [fx, fz] }, { k: 'go', ...away, run: 1, puff: 1.7 }, { k: 'pose', p: 'crouch', d: 4, ears: .8, puff: 1.4, faceAt: [fx, fz] }, { k: 'pose', p: 'groom', d: 4 }], 'scared');
    },
    // اتعودوا على بعض: بتشمّه وتقعد جنبه
    friend(fx, fz) {
      if (!C || !C.owned || !amHost()) return;
      runPlan([{ k: 'pose', p: 'sit', d: 2, faceAt: [fx, fz] }, { k: 'fx', e: 'trill' }, { k: 'pose', p: 'loaf', d: 25, faceAt: [fx, fz] }], 'friend');
    },
    setS, req, think,
  };
}
