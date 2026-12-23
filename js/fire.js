// 🔥 الحريقة بجد: نار ودخان طالعين من البوتاجاز، بيكبروا ويمسكوا في الحاجات اللي جنبهم والمطبخ يتملي دخان.
// تجري تجيب الطفاية من على الحيطة وتشيلها، وتدوس مطوّل على زرار الرش وانت قريب ومصوّب على النار، فتطلع بودرة بيضا.
// النار بتصغر بالراحة، ولو بطلت بدري (والجمر لسه سخن) بترجع تولّع. حبيبتك تجيب الطفاية التانية أو تقفل محبس الغاز.
// لو الطفايات خلصت (نسخة 137، طلب محمد): جردل مية من حنفية المطبخ أو الحمام، تملا الطفاية أو تشتري واحدة من المحل،
// أو تكلّم المطافي 180 فتيجي العربية بالسارينة وراجل المطافي يدخل بالخرطوم ويطفيها (بغرامة صغيرة).
// النار مبتستناش: لو محدش طفاها بتكبر بالراحة وتمسك في الميكروويف والتلاجة، واللي اتحرق بيفضل محروق لحد ما تصلحه أو تشتري غيره.
// وبعدها يفضل سواد ودخان خفيف وبودرة ومية على الأرض لازم تنضّفوهم. كل ده متزامن: جهاز واحد بيحسب النار والتاني بيتفرج.
import * as THREE from 'three';

// أماكن النار: البوتاجاز، الدولاب اللي فوقه، الرخامة، الحوض، ركنة الميكروويف، التلاجة
const SPOTS = [
  { x: 7.5, y: 1.0, z: 3.1, r: .5, nb: [1, 2, 3], it: 'stove' },
  { x: 7.62, y: 1.95, z: 3.3, r: .55, nb: [0, 2, 3] },
  { x: 7.5, y: 1.0, z: 4.3, r: .45, nb: [0, 1, 4], it: 'kcounter' },
  { x: 7.5, y: 1.0, z: 1.9, r: .45, nb: [0, 1, 5], it: 'ksink' },
  { x: 7.5, y: 1.0, z: 5.4, r: .42, nb: [2], it: 'micro', nm: 'ركنة الميكروويف' },
  { x: 7.4, y: 1.1, z: .62, r: .45, nb: [3], it: 'fridge', nm: 'التلاجة' },
];
// الطفايتين على حيطة المطبخ (ناحية الصالة)
const EXT = [
  { x: .13, z: 5.0, ry: Math.PI / 2, sx: .85, sz: 4.6 },
  { x: .13, z: .9, ry: Math.PI / 2, sx: .85, sz: .9 },
];
const VALVE = { x: 7.9, z: 2.55, sx: 7.0, sz: 2.55 };
const REACH = 3.3, CAP = 20, RATE = .13, GROW = .016, SPREAD = .12, THROW = 2.7;
// الفلوس: ملي الطفاية، طفاية جديدة من المحل، غرامة المطافي (لو انتوا كلمتوها / لو الجيران هما اللي كلموها)
const REFILL = 20, NEWEXT = 40, FINE = 20, FINE_AUTO = 40;
// المطافي: بتوصل بعد كام ثانية من المكالمة، والجيران بيكلموها لوحدهم قبل آخر الوقت بكام ثانية
const ARR = 20, ARR_AUTO = 10, AUTO_LEAD = 40;
const TRUCK_Z = 19.4, FM_START = [-2.6, 17.9], FM_SPOT = [6.25, 3.1];
// اللي ممكن يتحرق، وتصليحه بكام (الجديد بالضعف)
const FIX = { stove: ['البوتاجاز', 30], kcounter: ['الرخامة', 15, 1], ksink: ['الحوض', 15], micro: ['الميكروويف', 40], fridge: ['التلاجة', 50, 1] };

export function initFire(ctx) {
  const { scene, net, world, sfx, toast } = ctx;
  const now = () => net.now();
  const uid = () => net.uid || 'me';
  const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _p = new THREE.Vector3(), _s = new THREE.Vector3();

  /* ---------------- قوام النار والدخان والبودرة ---------------- */
  function tex(draw, w = 64, h = 64) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const flameTex = tex((g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * .72, 1, w / 2, h * .62, w * .5);
    gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(.25, 'rgba(255,214,90,.95)'); gr.addColorStop(.55, 'rgba(255,120,20,.7)'); gr.addColorStop(.85, 'rgba(200,40,0,.25)'); gr.addColorStop(1, 'rgba(120,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, 2); g.bezierCurveTo(w * .9, h * .4, w * .95, h * .95, w / 2, h - 2); g.bezierCurveTo(w * .05, h * .95, w * .1, h * .4, w / 2, 2); g.fill();
  }, 64, 96);
  const softTex = tex((g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const sootTex = tex((g, w, h) => { const gr = g.createRadialGradient(w / 2, h * .7, 0, w / 2, h * .6, w * .55); gr.addColorStop(0, 'rgba(10,8,6,.95)'); gr.addColorStop(.6, 'rgba(25,20,15,.6)'); gr.addColorStop(1, 'rgba(30,25,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 128, 128);
  const flameMat = new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const emberMat = new THREE.SpriteMaterial({ map: softTex, color: '#ff4a10', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .8 });

  /* ---------------- الطفايات ومحبس الغاز (موجودين على طول) ---------------- */
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .45, ...o });
  function extMesh() {
    const g = new THREE.Group();
    const red = M('#c8191e', { metalness: .3, roughness: .35 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .42, 16), red); body.position.y = .21; g.add(body);
    const top = new THREE.Mesh(new THREE.SphereGeometry(.075, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), red); top.position.y = .42; g.add(top);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, .07, 10), M('#222', { metalness: .6 })); head.position.y = .5; g.add(head);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(.03, .015, .14), M('#1b1b1b', { metalness: .5 })); handle.position.set(0, .55, .03); handle.rotation.x = -.2; g.add(handle);
    const hose = new THREE.Mesh(new THREE.TorusGeometry(.09, .012, 6, 16, Math.PI * 1.1), M('#151515')); hose.position.set(.05, .4, .05); hose.rotation.set(0, Math.PI / 2, -Math.PI / 2.4); g.add(hose);
    const nozzle = new THREE.Mesh(new THREE.ConeGeometry(.02, .08, 8), M('#151515')); nozzle.position.set(.1, .3, .12); nozzle.rotation.x = Math.PI / 2; g.add(nozzle);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(.09, .12), M('#f4f1ea')); label.position.set(0, .22, .076); g.add(label);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  // جردل المية: بلاستيك أزرق بإيد معدن، ولو مليان بيبان فيه مية
  function bucketMesh(full) {
    const g = new THREE.Group();
    const pl = M('#2f7fc1', { roughness: .5 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.15, .115, .3, 18, 1, true), pl); body.position.y = .15; g.add(body);
    const bot = new THREE.Mesh(new THREE.CircleGeometry(.115, 18), pl); bot.rotation.x = -Math.PI / 2; bot.position.y = .005; g.add(bot);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.15, .012, 6, 20), pl); rim.rotation.x = Math.PI / 2; rim.position.y = .3; g.add(rim);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(.15, .006, 5, 18, Math.PI), M('#9aa0a6', { metalness: .7 })); hd.position.y = .3; g.add(hd);
    const water = new THREE.Mesh(new THREE.CircleGeometry(.14, 18), new THREE.MeshStandardMaterial({ color: '#7fb6e0', roughness: .1, metalness: .1, transparent: true, opacity: .85 }));
    water.rotation.x = -Math.PI / 2; water.position.y = .26; water.visible = !!full; g.add(water); g.userData.water = water;
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.material.side = THREE.DoubleSide; } });
    return g;
  }
  const exts = EXT.map((e, i) => {
    const g = extMesh(); g.position.set(e.x, .72, e.z); g.rotation.y = e.ry; scene.add(g);
    const br = new THREE.Mesh(new THREE.BoxGeometry(.18, .06, .05), M('#555', { metalness: .6 })); br.position.set(e.x - .03, 1.08, e.z); br.rotation.y = e.ry; scene.add(br);
    const id = 'ext' + i;
    world.items[id] = { id, name: 'طفاية الحريق 🧯', actions: [], spots: [{ ax: e.sx, az: e.sz }], x: e.x, z: e.z, ry: 0, dyn: true, obj: g };
    g.traverse(o => { if (o.isMesh) { o.userData.item = id; world.pickables.push(o); } });
    return { g, id };
  });
  const valve = new THREE.Group();
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .5, 8), M('#c9a227', { metalness: .7, roughness: .3 })); pipe.position.y = .3; valve.add(pipe);
  const knob = new THREE.Mesh(new THREE.BoxGeometry(.16, .03, .03), M('#e2b100', { metalness: .5 })); knob.position.set(0, .35, -.05); valve.add(knob);
  valve.position.set(VALVE.x, .2, VALVE.z); scene.add(valve);
  world.items.gasvalve = { id: 'gasvalve', name: 'محبس الغاز 🔧', actions: [], spots: [{ ax: VALVE.sx, az: VALVE.sz }], x: VALVE.x, z: VALVE.z, ry: 0, dyn: true };
  valve.traverse(o => { if (o.isMesh) { o.userData.item = 'gasvalve'; world.pickables.push(o); } });

  /* ---------------- السواد والدخان والبودرة والمية واللي اتحرق بعد الحريقة ---------------- */
  let mess = {}, msgSeen = 0;
  const soot = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshStandardMaterial({ map: sootTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  soot.position.set(7.91, 1.55, 3.2); soot.rotation.y = -Math.PI / 2; soot.visible = false; scene.add(soot);
  const powder = new THREE.Group(); scene.add(powder);
  const powderMat = new THREE.MeshStandardMaterial({ map: softTex, color: '#f3f1ec', transparent: true, depthWrite: false, roughness: 1, opacity: .9 });
  const waterMat = new THREE.MeshStandardMaterial({ map: softTex, color: '#8fbfe6', transparent: true, depthWrite: false, roughness: .05, metalness: .2, opacity: .7 });
  const spotSootMat = new THREE.MeshStandardMaterial({ map: sootTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, opacity: .85 });
  const linger = new THREE.Group(); scene.add(linger); // دخان خفيف فاضل في المطبخ لحد ما تنضفوا
  for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: '#4a4440', transparent: true, depthWrite: false, opacity: .16 })); s.position.set(2.2 + (i % 3) * 2.2, 2.3 + (i % 2) * .15, 1.2 + Math.floor(i / 3) * 2.6); s.scale.setScalar(3.2); s.userData.ph = i; linger.add(s); }
  linger.visible = false;
  net.on('firemess', v => { mess = v || {}; showMess(); });
  function showMess() {
    soot.visible = !!mess.soot; soot.material.opacity = Math.min(1, .45 + (mess.soot || 0) * .5);
    linger.visible = !!mess.soot && !!mess.sm;
    powder.clear();
    (mess.pw || []).forEach(([x, z, y = .03, s = 1]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.55 * s, 20), powderMat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.userData.item = 'powder'; powder.add(m); });
    (mess.wt || []).forEach(([x, z, s = 1]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.6 * s, 22), waterMat); m.rotation.x = -Math.PI / 2; m.position.set(x, .028, z); m.userData.item = 'fxwater'; powder.add(m); });
    if (mess.soot) (mess.sp || []).forEach(i => { const S = SPOTS[i]; if (!S || i === 0 || i === 1) return; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), spotSootMat); m.position.set(7.92, S.y + .45, S.z); m.rotation.y = -Math.PI / 2; m.userData.item = 'soot'; powder.add(m); });
    if (mess.soot) world.items.soot = { id: 'soot', name: 'سواد الحريقة على الحيطة', actions: [{ id: 'clsoot', fx: 1, label: mess.sm ? 'امسح السواد وهوّي المطبخ 🧽' : 'امسح السواد 🧽' }], spots: [{ ax: 6.9, az: 3.2 }], x: 7.85, z: 3.2, ry: 0 };
    else delete world.items.soot;
    if ((mess.pw || []).length) world.items.powder = { id: 'powder', name: 'بودرة الطفاية على الأرض', actions: [{ id: 'clpow', fx: 1, label: 'كنّس البودرة 🧹' }], spots: [{ ax: 6.6, az: 3.1 }], x: 7.0, z: 3.1, ry: 0 };
    else delete world.items.powder;
    if ((mess.wt || []).length) { const [x, z] = mess.wt[0]; world.items.fxwater = { id: 'fxwater', name: 'مية على الأرض 💧', actions: [{ id: 'clwat', fx: 1, label: 'امسح المية 🧽' }], spots: [{ ax: x - .7, az: z }], x, z, ry: 0 }; }
    else delete world.items.fxwater;
    world.pickables = world.pickables.filter(o => o !== soot && !['powder', 'fxwater', 'soot'].includes(o.userData.item));
    if (mess.soot) { soot.userData.item = 'soot'; world.pickables.push(soot); }
    powder.children.forEach(m => world.pickables.push(m));
    burntLook();
    // رسالة لكل اللي في البيت (المطافي طفتها، غرامة...)
    if (mess.msg && mess.msg.t > msgSeen) { msgSeen = mess.msg.t; if (now() - mess.msg.t < 20000) toast(mess.msg.txt, 5000); }
  }
  // اللي اتحرق بيبقى لونه غامق ومش شغال لحد ما يتصلح
  const darkened = new Map(); // mesh -> الخامة الأصلية
  function burntLook() {
    const bt = mess.bt || {};
    Object.keys(FIX).forEach(id => {
      const it = world.items[id]; if (!it || !it.obj) return;
      it.obj.traverse(o => {
        if (!o.isMesh || Array.isArray(o.material)) return;
        if (bt[id] && !darkened.has(o)) {
          const m = o.material.clone(); m.userData = { ...m.userData, burnt: 1 };
          if (m.color) m.color.multiplyScalar(.26).lerp(new THREE.Color('#1a1410'), .25);
          if ('roughness' in m) m.roughness = 1;
          darkened.set(o, o.material); o.material = m;
        } else if (!bt[id] && darkened.has(o)) { o.material.dispose(); o.material = darkened.get(o); darkened.delete(o); }
      });
    });
  }
  const burnt = id => !!(mess.bt && mess.bt[id]);

  /* ---------------- الحالة ---------------- */
  let F = null;           // الحريقة الحالية
  let holding = -1;       // الطفاية اللي في إيدي
  let bucket = 0;         // الجردل اللي في إيدي: 0 مفيش، 1 فاضي، 2 مليان
  let spraying = false, sprayT = 0, sprayStart = 0, used = [0, 0], sprayK = -1;
  let rfSeen = {}, busy = 0; // busy: بملا الجردل / بملا الطفاية / بشتري
  const held = new Map(); // شخصية -> { g, key } اللي في إيدها
  const parts = [];       // دخان وبودرة ومية طايرين

  function start(slot) {
    stop();
    F = { slot, s: SPOTS.map((_, i) => ({ I: i === 0 ? .35 : 0, C: i === 0 ? 1 : 0 })), pubT: 0, host: false, maxI: .35, sprayed: {}, rk: {}, rn: {}, out: {}, burnT: SPOTS.map(() => 0), bt: {}, mx: SPOTS.map((_, i) => i === 0 ? .35 : 0), lastSpray: SPOTS.map(() => 0), wSeen: {}, wet: [], threw: {}, win: false, said: 0, caught: {}, t0: now(), fx: SPOTS.map(() => null) };
    const g = new THREE.Group(); scene.add(g); F.g = g;
    F.fx = SPOTS.map(sp => {
      const fl = [], em = [];
      for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(flameMat.clone()); s.userData.ph = Math.random() * 10; s.userData.ox = (Math.random() - .5) * sp.r * 1.6; s.userData.oz = (Math.random() - .5) * sp.r; s.renderOrder = 5; s.visible = false; g.add(s); fl.push(s); }
      for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(emberMat.clone()); s.userData.ph = Math.random() * 10; s.visible = false; g.add(s); em.push(s); }
      return { fl, em, smokeT: 0 };
    });
    // دخان فوق في سقف المطبخ بيتقل مع النار
    F.haze = [];
    for (let i = 0; i < 9; i++) { const m = new THREE.SpriteMaterial({ map: softTex, color: '#2b2622', transparent: true, depthWrite: false, opacity: 0 }); const s = new THREE.Sprite(m); s.position.set(1.2 + (i % 3) * 2.4 + Math.random(), 2.35 + Math.random() * .2, .8 + Math.floor(i / 3) * 1.9 + Math.random() * .6); s.scale.setScalar(2.8 + Math.random()); g.add(s); F.haze.push(s); }
    world.items.fire = { id: 'fire', name: 'الحريقة 🔥', actions: [], spots: [{ ax: 6.3, az: 3.1 }], x: SPOTS[0].x, z: SPOTS[0].z, ry: 0 };
    F.hit = new THREE.Mesh(new THREE.BoxGeometry(.6, 1.6, 5.6), new THREE.MeshBasicMaterial({ visible: false })); F.hit.position.set(7.5, 1.4, 3.05); F.hit.userData.item = 'fire'; scene.add(F.hit); world.pickables.push(F.hit);
    used = [0, 0]; rfSeen = {}; busy = 0; acts();
  }
  function stop() {
    if (F) { scene.remove(F.g); scene.remove(F.hit); world.pickables = world.pickables.filter(o => o !== F.hit); delete world.items.fire; }
    if (holding >= 0) drop(true);
    if (bucket) dropBucket(true);
    F = null; ctx.fireLight.intensity = 0; busy = 0;
    setSpray(false); btn.style.display = 'none'; putBtn.style.display = 'none'; throwBtn.style.display = 'none'; callBtn.style.display = 'none'; idleT = 0;
    held.forEach(h => { h.g.parent && h.g.parent.remove(h.g); }); held.clear();
    exts.forEach(e => (e.g.visible = true));
    acts();
  }
  const amHost = () => { const p = players(); return p.length && p.map(x => x.uid).sort()[0] === uid(); };
  function players() {
    const out = [];
    const m = ctx.me(); if (m && ctx.place() === 'home') out.push({ uid: uid(), c: m });
    ctx.others().forEach((o, u) => { if (o.data?.on && (o.data.place || 'home') === 'home') out.push({ uid: u, c: o.char }); });
    return out;
  }
  const fe = () => (ctx.evData() || {}).fe || {};
  const total = () => F ? F.s.reduce((a, s) => a + s.I, 0) : 0;
  const burning = () => !!F && F.s.some(s => s.I > 0 || s.C > 0);
  const called = () => !!(F && fe().call);
  const extEmpty = i => i >= 0 && used[i] >= CAP - .05;
  const takenBy = i => Object.entries(fe().h || {}).find(([u, v]) => v === i + 1)?.[0];

  /* ---------------- الفلوس ---------------- */
  async function pay(cost) {
    const r = await net.tx('eco', cur => { cur = cur || { coins: 0, xp: 0, love: 0 }; if ((cur.coins || 0) < cost) return undefined; return { ...cur, coins: cur.coins - cost }; });
    if (!r.committed) { toast(`مش معاكم ${cost} ج 😬 جرّبوا جردل المية أو كلّموا المطافي 180`, 3000); sfx('fail'); return false; }
    sfx('cash'); return true;
  }

  /* ---------------- الأفعال ---------------- */
  function acts() {
    const h = fe().h || {};
    exts.forEach((e, i) => {
      const it = world.items[e.id];
      const taken = Object.values(h).includes(i + 1);
      if (!F) it.actions = [{ id: 'extnone', fx: 1, label: 'مفيش حريقة الحمد لله 🙏', disabled: true }];
      else if (holding === i) it.actions = extEmpty(i) ? [{ id: 'extrefill', fx: 1, label: `املا الطفاية (${REFILL} ج) 🔄` }, { id: 'extput', fx: 1, label: 'رجّع الطفاية مكانها' }] : [{ id: 'extput', fx: 1, label: 'رجّع الطفاية مكانها' }];
      else if (taken) it.actions = [{ id: 'extnone', fx: 1, label: 'الطفاية دي مع حبيبك 🧯', disabled: true }];
      else if (extEmpty(i)) it.actions = [{ id: 'extrefill', fx: 1, label: `الطفاية فاضية، املاها (${REFILL} ج) 🔄` }, { id: 'extbuy', fx: 1, label: `اشتري طفاية جديدة من المحل (${NEWEXT} ج) 🏪` }];
      else it.actions = [{ id: 'exttake', fx: 1, label: holding >= 0 ? 'خد الطفاية دي بدل اللي معاك 🧯' : 'خد الطفاية 🧯' }];
    });
    const gasOff = !!fe().gas;
    world.items.gasvalve.actions = F ? [{ id: 'gasoff', fx: 1, label: gasOff ? 'الغاز مقفول ✅' : 'اقفل محبس الغاز 🔧', disabled: gasOff }] : [{ id: 'gasx', fx: 1, label: 'الغاز مفتوح', disabled: true }];
    const it = world.items.fire; if (!it) return;
    const call = { id: 'call180', fx: 1, label: called() ? 'المطافي جاية 🚒' : 'كلّم المطافي 180 🚒', disabled: called() };
    if (holding >= 0 && extEmpty(holding)) it.actions = [{ id: 'extrefill', fx: 1, label: `الطفاية خلصت، املاها (${REFILL} ج) 🔄` }, { id: 'extbuy', fx: 1, label: `اشتري طفاية جديدة من المحل (${NEWEXT} ج) 🏪` }, { id: 'bkfill', fx: 1, label: 'هات جردل مية من الحوض 🪣' }, call];
    else if (holding >= 0) it.actions = [{ id: 'aim', fx: 1, label: 'قرّب وصوّب عليها 🧯' }, call];
    else if (bucket === 2) it.actions = [{ id: 'bkthrow', fx: 1, label: 'ارمي المية على النار 🪣' }, call];
    else if (bucket === 1) it.actions = [{ id: 'bkfill', fx: 1, label: 'املا الجردل تاني من الحوض 🪣' }, call];
    else {
      const anyFull = EXT.some((_, i) => !extEmpty(i) && !Object.values(h).includes(i + 1));
      it.actions = [{ id: 'goext', fx: 1, label: anyFull ? 'هات الطفاية بسرعة 🧯' : `الطفايات فاضية 😬 املا واحدة (${REFILL} ج)` }, { id: 'bkfill', fx: 1, label: 'املا جردل مية من الحوض 🪣' }, call, { id: 'gasoff', fx: 1, label: 'اقفل محبس الغاز 🔧', disabled: gasOff }];
    }
  }
  // القايمة اللي بتظهر لما تدوس على حاجة: اللي اتحرق ليه تصليح، والحوض بيملا جردل وقت الحريقة
  function menu(item) {
    if (!item) return [];
    if (FIX[item.id] && burnt(item.id)) {
      const [nm, c, f] = FIX[item.id];
      return [{ id: 'fxrep', fx: 1, label: `صلّح ${nm} 🔧 (${c} ج)` }, { id: 'fxnew', fx: 1, label: `اشتري ${nm} ${f ? 'جديدة' : 'جديد'} 🛒 (${c * 2} ج)` }, ...item.actions.map(a => ({ ...a, disabled: true }))];
    }
    if (F && burning() && (item.id === 'ksink' || item.id === 'bsink')) return [{ id: 'bkfill', fx: 1, label: 'املا جردل مية 🪣' }, ...item.actions];
    return item.actions;
  }
  function blocked(item, action) {
    if (!item || (action && action.fx) || !FIX[item.id] || !burnt(item.id)) return false;
    const f = FIX[item.id][2]; toast(`${FIX[item.id][0]} ${f ? 'اتحرقت 😬 صلّحها' : 'اتحرق 😬 صلّحه'} الأول 🔧`, 2200); return true;
  }
  function act(id, item) {
    const m = ctx.me();
    if (id === 'clsoot' || id === 'clpow' || id === 'clwat') {
      const key = { clsoot: 'soot', clpow: 'powder', clwat: 'fxwater' }[id];
      const it = world.items[key]; if (!it) return;
      const mode = id === 'clsoot' ? 'wash' : 'clean', snd = id === 'clwat' ? 'water' : 'wipe';
      ctx.walkTo(it.spots[0].ax, it.spots[0].az, () => {
        m.face(it.x, it.z); m.mode = mode; sfx(snd, { at: { x: it.x, z: it.z } });
        let n = 0; const iv = setInterval(() => { if (++n < 4 && m.mode !== 'idle') { sfx(snd, { at: { x: it.x, z: it.z }, vol: .8 }); return; } clearInterval(iv); });
        setTimeout(() => {
          if (m.mode !== mode) return;
          ctx.goIdle();
          if (id === 'clsoot') { net.set('firemess/soot', null); net.set('firemess/sm', null); net.set('firemess/sp', null); }
          else net.set('firemess/' + (id === 'clpow' ? 'pw' : 'wt'), null);
          ctx.reward({ coins: 8, xp: 10 }, { clsoot: 'الحيطة بقت نضيفة والمطبخ اتهوّى ✨ +8 ج', clpow: 'البودرة اتكنست ✨ +8 ج', clwat: 'الأرض نشفت ✨ +8 ج' }[id]);
        }, 3600);
        ctx.publish({});
      });
      return;
    }
    if (id === 'fxrep' || id === 'fxnew') return repair(item && item.id, id === 'fxnew');
    if (!F) return;
    if (id === 'goext') {
      const h = Object.values(fe().h || {});
      const free = exts.map((e, i) => ({ i, d: Math.hypot(EXT[i].sx - m.pos.x, EXT[i].sz - m.pos.z) })).filter(o => !h.includes(o.i + 1)).sort((a, b) => a.d - b.d);
      const best = free.find(o => !extEmpty(o.i));
      if (!best) { if (free.length) return refill(free[0].i); return toast('الطفايتين مع حد 🧯', 1500); }
      return take(best.i);
    }
    const extOf = () => { const i = exts.findIndex(e => world.items[e.id] === item); return i >= 0 ? i : holding >= 0 ? holding : 0; };
    if (id === 'exttake') return take(extOf());
    if (id === 'extput') return putBack();
    if (id === 'extrefill') return refill(extOf());
    if (id === 'extbuy') return buyExt(extOf());
    if (id === 'aim') return toast('قرّب من النار (3 متر) ودوس مطوّل على زرار 🧯 الرش', 2500);
    if (id === 'bkfill') return fillBucket(item && item.id === 'bsink' ? 'bsink' : 'ksink');
    if (id === 'bkthrow') return throwWater();
    if (id === 'call180') return call180(false);
    if (id === 'gasoff') {
      ctx.walkTo(VALVE.sx, VALVE.sz, () => { m.face(VALVE.x, VALVE.z); m.mode = 'fix'; sfx('latch', { at: VALVE }); setTimeout(() => { if (m.mode === 'fix') ctx.goIdle(); }, 1200); net.set(`evt/${F.slot}/fe/gas`, true); toast('قفلت محبس الغاز 🔧 النار مش هتكبر بسرعة', 2500); ctx.publish({}); });
    }
  }
  function take(i) {
    const e = EXT[i], m = ctx.me();
    ctx.walkTo(e.sx, e.sz, () => {
      if (!F) return;
      if (Object.entries(fe().h || {}).some(([u, v]) => v === i + 1 && u !== uid())) return toast('حبيبك سبقك عليها 😅', 1500);
      if (holding >= 0 && holding !== i) drop(false);
      if (bucket) dropBucket(false);
      m.face(e.x, e.z); holding = i; sfx('latch', { at: { x: e.x, z: e.z } });
      net.set(`evt/${F.slot}/fe/h/${uid()}`, i + 1);
      toast(extEmpty(i) ? 'الطفاية دي فاضية 😬 املاها أو هات التانية' : 'مسكت الطفاية 🧯 روح للنار ودوس مطوّل على زرار الرش', 3000);
      acts(); ctx.publish({});
    });
  }
  function putBack() {
    const i = holding, e = EXT[i]; if (i < 0) return;
    setSpray(false);
    ctx.walkTo(e.sx, e.sz, () => { if (holding !== i) return; ctx.me().face(e.x, e.z); drop(true); sfx('latch', { at: { x: e.x, z: e.z } }); toast('علّقت الطفاية مكانها على الحيطة 🧯', 1800); ctx.publish({}); });
  }
  function drop(home) {
    setSpray(false);
    if (F) net.set(`evt/${F.slot}/fe/h/${uid()}`, null);
    holding = -1; acts();
  }
  function markFull(i) {
    used[i] = 0; net.set(`evt/${F.slot}/fe/u/${i}`, 0); const t = now(); rfSeen[i] = t; net.set(`evt/${F.slot}/fe/rf/${i}`, t);
  }
  // ملي الطفاية: تقف عند الحيطة وتملاها من جديد (بفلوس)
  async function refill(i) {
    if (!F || i < 0 || busy) return;
    const who = takenBy(i); if (who && who !== uid()) return toast('الطفاية دي مع حبيبك 🧯', 1500);
    if (!extEmpty(i)) return holding === i ? toast('الطفاية لسه فيها 🧯', 1200) : take(i);
    const e = EXT[i], m = ctx.me();
    if (!(await pay(REFILL))) return;
    busy = 1; setSpray(false);
    const go = () => {
      if (!F) { busy = 0; return; }
      if (bucket) dropBucket(false);
      m.face(e.x, e.z); m.mode = 'fix'; sfx('spray', { at: { x: e.x, z: e.z }, rate: 1.6, vol: .7 });
      toast('بتملا الطفاية… 🔄', 2500);
      setTimeout(() => {
        busy = 0; if (!F) return;
        if (m.mode === 'fix') ctx.goIdle();
        markFull(i);
        if (holding !== i) { if (holding >= 0) drop(false); holding = i; net.set(`evt/${F.slot}/fe/h/${uid()}`, i + 1); }
        sfx('latch', { at: { x: e.x, z: e.z } });
        toast('الطفاية اتملت تاني 🧯 جري على النار', 2500); acts(); ctx.publish({});
      }, 3200);
      ctx.publish({});
    };
    if (!ctx.walkTo(e.sx, e.sz, go)) go();
  }
  // طفاية جديدة من المحل اللي جنب البيت: تنزل لحد الباب وترجع بيها
  async function buyExt(i) {
    if (!F || busy) return;
    const who = takenBy(i); if (who && who !== uid()) return toast('الطفاية دي مع حبيبك 🧯', 1500);
    if (!(await pay(NEWEXT))) return;
    const m = ctx.me(); busy = 2; setSpray(false);
    if (holding >= 0 && holding !== i) drop(false);
    if (bucket) dropBucket(false);
    toast('نازل المحل اللي جنب البيت 🏪 أجيب طفاية…', 2500);
    const back = () => {
      busy = 0; if (!F) return;
      if (m.mode === 'phone') ctx.goIdle();
      markFull(i);
      holding = i; net.set(`evt/${F.slot}/fe/h/${uid()}`, i + 1);
      sfx('cash'); toast('جبت طفاية جديدة مليانة 🧯 جري على المطبخ!', 2600); acts(); ctx.publish({});
    };
    if (!ctx.walkTo(-4, 7.4, () => { m.face(-4, 12); m.mode = 'phone'; ctx.publish({}); setTimeout(back, 4500); })) setTimeout(back, 6000);
  }

  /* ---------------- جردل المية ---------------- */
  function fillBucket(sinkId) {
    if (!F || busy) return;
    const sk = world.items[sinkId] || world.items.ksink; if (!sk) return;
    const sp = sk.spots && sk.spots[0] ? sk.spots[0] : { ax: sk.x - .7, az: sk.z };
    const m = ctx.me();
    if (holding >= 0) { setSpray(false); drop(true); toast('سبت الطفاية على الحيطة وهتجيب جردل 🪣', 1800); }
    busy = 3;
    const go = () => {
      if (!F) { busy = 0; return; }
      m.face(sk.x, sk.z); m.mode = 'wash';
      if (!bucket) { bucket = 1; pubBucket(); }
      sfx('tapOn', { at: { x: sk.x, z: sk.z } }); sfx('pour', { at: { x: sk.x, z: sk.z }, vol: .9 });
      setTimeout(() => sfx('water', { at: { x: sk.x, z: sk.z } }), 900);
      setTimeout(() => {
        busy = 0; sfx('tapOff', { at: { x: sk.x, z: sk.z } });
        if (!F) return;
        if (m.mode === 'wash') ctx.goIdle();
        bucket = 2; pubBucket();
        toast('الجردل اتملا 🪣 جري ارمي المية على النار', 2200); ctx.publish({});
      }, 2300);
      ctx.publish({});
    };
    if (!ctx.walkTo(sp.ax, sp.az, go)) go();
  }
  function pubBucket() { if (F) net.set(`evt/${F.slot}/fe/b/${uid()}`, bucket || null); acts(); }
  function dropBucket(quiet) { bucket = 0; if (F) net.set(`evt/${F.slot}/fe/b/${uid()}`, null); if (!quiet) toast('سبت الجردل 🪣', 1200); acts(); }
  function throwWater() {
    if (!F || bucket !== 2 || busy) return;
    const m = ctx.me(), k = aimSpot(m, THROW);
    if (k < 0) return toast('قرّب من النار أكتر عشان المية توصل 🪣', 1800);
    const S = SPOTS[k];
    m.face(S.x, S.z); m.mode = 'hand';
    setTimeout(() => { if (m.mode === 'hand' && !spraying) ctx.goIdle(); }, 700);
    sfx('splash', { at: { x: S.x, z: S.z }, vol: 1.2 });
    net.set(`evt/${F.slot}/fe/w/${uid()}`, { k, t: now() });
    splashFx(m, S);
    bucket = 1; pubBucket(); ctx.publish({});
    if (!F.threwOnce) { F.threwOnce = 1; toast('كل جردل بيهدّي النار حتة 💦 املا تاني من الحوض', 2200); }
  }
  function splashFx(c, S) {
    const fw = _v.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
    const ox = c.pos.x + fw.x * .45, oz = c.pos.z + fw.z * .45, oy = .95;
    const dx = S.x - ox, dz = S.z - oz, L = Math.hypot(dx, dz) || 1, T = .55;
    for (let n = 0; n < 26; n++) {
      if (parts.length > 260) break;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: n % 3 ? '#a9d4f5' : '#e8f4ff', transparent: true, depthWrite: false, opacity: .9 }));
      s.position.set(ox, oy, oz); s.scale.setScalar(.14 + Math.random() * .08); s.visible = false; scene.add(s);
      const spd = L / T * (.85 + Math.random() * .3);
      parts.push({ s, vx: dx / L * spd + (Math.random() - .5) * .8, vy: 2.4 + Math.random() * 1.2, vz: dz / L * spd + (Math.random() - .5) * .8, life: -n * .008, max: .75, op: .9, grow: .5, kind: 'water' });
    }
  }

  /* ---------------- المطافي 180 ---------------- */
  async function call180(auto) {
    if (!F || !burning()) return;
    if (called()) return toast('المطافي جاية في السكة 🚒', 1500);
    const t = now();
    const r = await net.tx(`evt/${F.slot}/fe/call`, cur => cur ? undefined : { t, by: uid(), auto: auto ? 1 : 0 });
    if (!r.committed || auto) return;
    const m = ctx.me();
    sfx('click'); if (!busy && m.mode === 'idle') { m.mode = 'phone'; setTimeout(() => { if (m.mode === 'phone' && !busy) ctx.goIdle(); }, 2200); }
    toast(`كلّمت المطافي 180 🚒 جايين في السكة (غرامة ${FINE} ج)`, 3500); ctx.publish({});
  }
  let B = null; // عربية المطافي وراجل المطافي (بيفضلوا لحد ما يمشوا حتى لو الحريقة خلصت)
  function truckMesh() {
    const g = new THREE.Group();
    const red = M('#c4161c', { metalness: .35, roughness: .4 }), dark = M('#1c1c1f'), chrome = M('#c9ccd1', { metalness: .8, roughness: .25 }), glass = M('#26394a', { roughness: .1, metalness: .4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.75, 2.3), red); body.position.set(-.7, 1.35, 0); g.add(body);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.55, 2.3), red); cab.position.set(2.35, 1.25, 0); g.add(cab);
    const ws = new THREE.Mesh(new THREE.BoxGeometry(.05, .7, 2.0), glass); ws.position.set(3.16, 1.55, 0); g.add(ws);
    [1.16, -1.16].forEach(z => { const w = new THREE.Mesh(new THREE.BoxGeometry(.8, .55, .04), glass); w.position.set(2.45, 1.58, z); g.add(w); });
    const bump = new THREE.Mesh(new THREE.BoxGeometry(.2, .3, 2.35), chrome); bump.position.set(3.2, .55, 0); g.add(bump);
    const stripe = M('#f3f3f3'); [1.16, -1.16].forEach(z => { const s = new THREE.Mesh(new THREE.BoxGeometry(6.2, .14, .02), stripe); s.position.set(.1, .82, z); g.add(s); });
    // سلّم فوق السطح
    const lad = new THREE.Group(); lad.position.set(-.6, 2.32, 0); g.add(lad);
    [-.32, .32].forEach(z => { const r = new THREE.Mesh(new THREE.BoxGeometry(4.6, .07, .07), chrome); r.position.z = z; lad.add(r); });
    for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .64), chrome); r.position.x = -2.2 + i * .4; lad.add(r); }
    // بكرة الخرطوم ورا
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .5, 18), M('#8a1d14')); reel.rotation.x = Math.PI / 2; reel.position.set(-3.05, 1.1, 0); g.add(reel);
    // الكاوتش
    [[2.3, 1.05], [2.3, -1.05], [-.4, 1.05], [-.4, -1.05], [-2.1, 1.05], [-2.1, -1.05]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, .32, 16), dark); w.rotation.x = Math.PI / 2; w.position.set(x, .46, z); g.add(w); });
    // كلمة المطافي على الجنبين
    const lbl = tex((c, w, h) => { c.fillStyle = '#c4161c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('المطافي 180', w / 2, h / 2 + 4); }, 512, 96);
    [1.162, -1.162].forEach(z => { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .5), new THREE.MeshStandardMaterial({ map: lbl, roughness: .5 })); p.position.set(-.8, 1.55, z); if (z < 0) p.rotation.y = Math.PI; g.add(p); });
    // كشافات حمرا وزرقا فوق الكابينة
    const bar = new THREE.Group(); bar.position.set(2.4, 2.08, 0); g.add(bar);
    const lr = new THREE.Mesh(new THREE.BoxGeometry(.3, .14, .6), new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); lr.position.z = .4; bar.add(lr);
    const lb = new THREE.Mesh(new THREE.BoxGeometry(.3, .14, .6), new THREE.MeshBasicMaterial({ color: '#2a6bff' })); lb.position.z = -.4; bar.add(lb);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    g.userData = { lr, lb };
    return g;
  }
  function newBrigade(call) {
    clearBrigade();
    const c = new ctx.Character({ g: 'm', look: { model: 'rb_m_4' } });
    c.root.userData.hideTag = true; c.root.visible = false; c.speed = 2.9; scene.add(c.root);
    // الخوذة الصفرا وأنبوبة الأكسجين على ضهره
    const helm = new THREE.Group();
    const yel = M('#f2c21b', { roughness: .35, metalness: .2 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.14, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), yel); helm.add(dome);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(.19, .2, .025, 20), yel); brim.position.set(0, .005, -.03); helm.add(brim);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(.06, .07, .01), M('#c9a227', { metalness: .8 })); badge.position.set(0, .07, .135); helm.add(badge);
    scene.add(helm); helm.visible = false;
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .5, 12), M('#b8bcc2', { metalness: .7, roughness: .3 })); tank.position.set(0, 1.25, -.22); c.root.add(tank);
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(.025, .04, .32, 10), M('#2a2a2a', { metalness: .5 })); noz.rotation.x = Math.PI / 2; noz.position.set(.05, 1.02, .42); noz.visible = false; c.root.add(noz);
    const truck = truckMesh(); truck.visible = false; scene.add(truck);
    const hoseM = new THREE.MeshStandardMaterial({ color: '#7d1a12', roughness: .7 });
    B = { t: call.t, auto: !!call.auto, arr: call.auto ? ARR_AUTO : ARR, ph: 'drive', c, helm, noz, truck, hose: null, hoseM, trail: [], hoseT: 0, sirenT: 0, x: -45, waterT: 0 };
  }
  function clearBrigade() {
    if (!B) return;
    scene.remove(B.truck); scene.remove(B.c.root); scene.remove(B.helm); B.c.dispose && B.c.dispose();
    if (B.hose) { scene.remove(B.hose); B.hose.geometry.dispose(); }
    B = null;
  }
  function headPos(c, out) {
    let hb = c._fmHead;
    if (hb === undefined && c.model) { hb = null; c.model.traverse(o => { if (!hb && o.isBone && /head/i.test(o.name) && !/headtop|end|nub/i.test(o.name)) hb = o; }); c._fmHead = hb; }
    if (hb) { hb.getWorldPosition(out); out.y += .1; return out; }
    return out.set(c.pos.x, 1.66, c.pos.z);
  }
  function fmPath(fx, fz, tx, tz) {
    const g = ctx.grid && ctx.grid();
    const p = g && g.find(fx, fz, tx, tz);
    if (p && p.length && Math.hypot(p[p.length - 1][0] - tx, p[p.length - 1][1] - tz) < 1.3) return p;
    return null;
  }
  function rebuildHose() {
    if (!B) return;
    if (B.hose) { scene.remove(B.hose); B.hose.geometry.dispose(); B.hose = null; }
    if (!B.c.root.visible || B.trail.length < 1) return;
    const pts = B.trail.map(([x, z]) => new THREE.Vector3(x, .05, z));
    const c = B.c; pts.push(new THREE.Vector3(c.pos.x, B.ph === 'spray' ? .95 : .5, c.pos.z));
    if (pts.length < 2) return;
    const curve = new THREE.CatmullRomCurve3(pts);
    B.hose = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.min(200, pts.length * 4), .035, 6, false), B.hoseM);
    B.hose.castShadow = true; scene.add(B.hose);
  }
  function brigade(dt) {
    const call = F ? fe().call : null;
    if (call && F && (!B || B.t !== call.t) && !F.win) newBrigade(call);
    if (!B) return;
    const tc = (now() - B.t) / 1000, c = B.c, out = !F || !burning() || F.win;
    // النار طفت قبل ما يوصلوا: بيرجعوا
    if (B.ph === 'drive' && out) {
      if (tc < B.arr - 6) { toast('النار طفت قبل المطافي ما توصل، كلّمناهم يرجعوا 👍', 3000); clearBrigade(); return; }
      B.ph = 'leave'; B.lt = now(); B.lx0 = B.x;
    }
    // العربية
    const tk = B.truck;
    if (B.ph === 'drive') {
      const k = (tc - (B.arr - 6)) / 6;
      tk.visible = k > 0; B.x = -45 + 41 * (1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 2));
      if (tc >= B.arr - 10 && (B.sirenT -= dt) <= 0) { B.sirenT = 2.1; sfx('siren'); }
      if (tc >= B.arr) {
        B.ph = 'walk'; B.x = -4;
        c.place(FM_START[0], FM_START[1], Math.PI); c.root.visible = true; B.helm.visible = true;
        B.trail = [[-2.9, TRUCK_Z - 1.2], [FM_START[0], FM_START[1]]];
        ctx.frontOpen && ctx.frontOpen(30000);
        const p = fmPath(FM_START[0], FM_START[1], FM_SPOT[0], FM_SPOT[1]) || [[FM_START[0], FM_START[1]], [-4, 7.6], [-4, 5.2], [0, 3.6], FM_SPOT];
        c.walk(p, () => { if (B && B.ph === 'walk') { B.ph = 'spray'; B.st = now(); } });
        B.wt = now();
        sfx('car_door', { at: { x: -3, z: TRUCK_Z } });
        if (F && !F.fmSaid) { F.fmSaid = 1; toast('🚒 المطافي وصلت! راجل المطافي داخل بالخرطوم', 3000); }
      }
    } else if (B.ph === 'leave') {
      const k = Math.max(0, (now() - B.lt) / 1000 - .8) / 5; B.x = (B.lx0 ?? -4) + 49 * k * k;
      if (B.x > 44) { clearBrigade(); return; }
    }
    tk.position.set(B.x, 0, TRUCK_Z);
    const blink = Math.floor(performance.now() / 180) % 2;
    tk.userData.lr.material.color.set(blink ? '#ff2a2a' : '#3a0b0b'); tk.userData.lb.material.color.set(blink ? '#102040' : '#2a6bff');
    // راجل المطافي
    if (B.ph === 'walk' || B.ph === 'spray' || B.ph === 'back') {
      if (B.ph === 'walk' && out) goBack();
      // اتزنق في باب أو الطريق اتقفل: ميفضلش واقف، بيوصل على طول
      if (B.ph === 'walk' && (now() - B.wt > 25000 || (c.mode !== 'walk' && !c.path.length))) { c.path = []; c.place(FM_SPOT[0], FM_SPOT[1], Math.PI / 2); B.ph = 'spray'; B.st = now(); }
      if (B.ph === 'back' && (now() - B.bt > 25000 || (c.mode !== 'walk' && !c.path.length))) { c.path = []; backDone(); return; }
      if (B.ph === 'spray') {
        ctx.frontOpen && ctx.frontOpen(4000);
        if (out) { if (!B.doneT) B.doneT = now(); if (now() - B.doneT > 2200) goBack(); }
        const k = F && !out ? strongest() : -1;
        if (k >= 0) { const S = SPOTS[k]; c.face(S.x, S.z); c.mode = 'hand'; B.noz.visible = true; hoseWater(c, S); if ((B.waterT -= dt) <= 0) { B.waterT = .5; sfx('splash', { at: { x: S.x, z: S.z }, vol: .7 }); } }
        else B.noz.visible = false;
      } else B.noz.visible = false;
      if (B.ph === 'walk') { const L = B.trail[B.trail.length - 1]; if (Math.hypot(L[0] - c.pos.x, L[1] - c.pos.z) > .5) B.trail.push([+c.pos.x.toFixed(2), +c.pos.z.toFixed(2)]); }
      if (B.ph === 'back') { while (B.trail.length > 2 && Math.hypot(B.trail[B.trail.length - 1][0] - c.pos.x, B.trail[B.trail.length - 1][1] - c.pos.z) < .6) B.trail.pop(); }
      if (B.ph !== 'leave' && (B.hoseT -= dt) <= 0) { B.hoseT = .25; rebuildHose(); }
      if (B.ph !== 'leave') {
        c.update(dt);
        if (B.ph === 'spray' && B.noz.visible && c.armIK && c.model) {
          const r = _w.set(-Math.cos(c.yaw), 0, Math.sin(c.yaw));
          c.armIK('R', c.root.localToWorld(_p.set(.03, 1.05, .32)), _s.copy(r).add(_v.set(0, -1, 0)));
          c.armIK('L', c.root.localToWorld(_p.set(.05, 1.0, .5)), _s.copy(r).negate().add(_v.set(0, -1, 0)));
        }
        headPos(c, _p); B.helm.position.copy(_p); B.helm.rotation.y = c.yaw;
      }
    }
  }
  function goBack() {
    if (!B || B.ph === 'back') return;
    const c = B.c; B.ph = 'back'; B.bt = now(); B.noz.visible = false; c.mode = 'idle';
    ctx.frontOpen && ctx.frontOpen(20000);
    const p = fmPath(c.pos.x, c.pos.z, FM_START[0], FM_START[1]) || [[c.pos.x, c.pos.z], [0, 3.6], [-4, 5.2], [-4, 7.6], FM_START];
    c.walk(p, backDone);
  }
  function backDone() {
    if (!B || B.ph === 'leave') return;
    B.c.root.visible = false; B.helm.visible = false; if (B.hose) { scene.remove(B.hose); B.hose.geometry.dispose(); B.hose = null; }
    B.trail = []; B.ph = 'leave'; B.lt = now(); B.lx0 = -4; sfx('car_door', { at: { x: -3, z: TRUCK_Z } });
  }
  function hoseWater(c, S) {
    const fw = _v.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
    const ox = c.pos.x + fw.x * .6, oz = c.pos.z + fw.z * .6, oy = 1.02;
    for (let n = 0; n < 3; n++) {
      if (parts.length > 260) return;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: n ? '#b9dcf7' : '#f0f8ff', transparent: true, depthWrite: false, opacity: .85 }));
      s.position.set(ox, oy, oz); s.scale.setScalar(.1); scene.add(s);
      const dx = S.x - ox, dz = S.z - oz, dy = S.y + .25 - oy, L = Math.hypot(dx, dy, dz) || 1, spd = 7 + Math.random() * 2;
      parts.push({ s, vx: (dx / L + (Math.random() - .5) * .12) * spd, vy: (dy / L + .12 + (Math.random() - .5) * .1) * spd, vz: (dz / L + (Math.random() - .5) * .12) * spd, life: 0, max: .5, op: .85, grow: .9, kind: 'water' });
    }
  }
  function strongest() {
    let best = -1, bv = 0;
    F.s.forEach((s, i) => { const v = s.I * 2 + s.C * .5; if (v > bv) { bv = v; best = i; } });
    return best;
  }

  /* ---------------- تصليح اللي اتحرق ---------------- */
  async function repair(id, fresh) {
    if (!id || !FIX[id] || !burnt(id)) return;
    const [nm, c, f] = FIX[id], cost = fresh ? c * 2 : c, it = world.items[id], m = ctx.me();
    if (!(await pay(cost))) return;
    const sp = it.spots && it.spots[0] ? it.spots[0] : { ax: it.x - .8, az: it.z };
    const done = () => { net.set('firemess/bt/' + id, null); ctx.reward({ xp: 10 }, fresh ? (f ? `${nm} الجديدة اتركّبت ✨` : `${nm} الجديد اتركّب ✨`) : (f ? `${nm} اتصلّحت وبقت زي الفل 🔧✨` : `${nm} اتصلّح وبقى زي الفل 🔧✨`)); };
    if (fresh) { sfx('doorbell'); toast(`اتطلب ${nm} ${f ? 'جديدة' : 'جديد'} 🛒 الطيار جاي يركّبه…`, 2500); setTimeout(done, 3500); return; }
    const go = () => {
      m.face(it.x, it.z); m.mode = 'fix'; sfx('latch', { at: { x: it.x, z: it.z } });
      let n = 0; const iv = setInterval(() => { if (++n < 5 && m.mode === 'fix') { sfx(n % 2 ? 'latch' : 'click', { at: { x: it.x, z: it.z }, vol: .7 }); return; } clearInterval(iv); }, 800);
      setTimeout(() => { if (m.mode === 'fix') ctx.goIdle(); done(); }, 4200);
      ctx.publish({});
    };
    if (!ctx.walkTo(sp.ax, sp.az, go)) go();
  }

  /* ---------------- الزراير ---------------- */
  const btn = document.createElement('button');
  btn.id = 'sprayBtn'; btn.textContent = '🧯 رش';
  btn.style.cssText = 'position:fixed;right:18px;bottom:230px;z-index:40;width:88px;height:88px;border-radius:50%;border:4px solid #fff;background:#c8191e;color:#fff;font:800 18px inherit;box-shadow:0 6px 18px #0006;display:none;touch-action:none;user-select:none;-webkit-user-select:none';
  document.body.appendChild(btn);
  const on = e => { e.preventDefault(); setSpray(true); };
  const off = e => { e && e.preventDefault(); setSpray(false); };
  btn.addEventListener('pointerdown', e => { try { btn.setPointerCapture(e.pointerId); } catch { } on(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => btn.addEventListener(ev, off));
  btn.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (e.code !== 'Space' || !F || e.target.tagName === 'INPUT') return;
    if (holding >= 0) { e.preventDefault(); setSpray(true); } else if (bucket === 2 && !e.repeat) { e.preventDefault(); throwWater(); }
  });
  addEventListener('keyup', e => { if (e.code === 'Space') setSpray(false); });
  // زرار رمي المية (نفس مكان زرار الرش، لأنك مش هتشيل الاتنين مع بعض)
  const throwBtn = document.createElement('button');
  throwBtn.id = 'throwBtn'; throwBtn.textContent = '🪣 ارمي';
  throwBtn.style.cssText = btn.style.cssText.replace('#c8191e', '#1f6fb2').replace('rgb(200, 25, 30)', '#1f6fb2');
  throwBtn.style.background = '#1f6fb2'; throwBtn.style.display = 'none';
  document.body.appendChild(throwBtn);
  throwBtn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); throwWater(); });
  // زرار ترجيع الطفاية (أو سيب الجردل)
  const putBtn = document.createElement('button');
  putBtn.id = 'extPutBtn'; putBtn.textContent = 'رجّعها مكانها 🧯';
  putBtn.style.cssText = 'position:fixed;right:10px;bottom:330px;z-index:40;padding:9px 13px;border-radius:22px;border:2px solid #fff;background:#3a3f4a;color:#fff;font:700 14px inherit;box-shadow:0 4px 12px #0005;display:none;user-select:none;-webkit-user-select:none';
  document.body.appendChild(putBtn);
  putBtn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (holding >= 0) putBack(); else if (bucket) { dropBucket(false); ctx.publish({}); } });
  // زرار المطافي 180
  const callBtn = document.createElement('button');
  callBtn.id = 'callFireBtn'; callBtn.textContent = '🚒 كلّم المطافي 180';
  callBtn.style.cssText = 'position:fixed;right:10px;bottom:385px;z-index:40;padding:9px 13px;border-radius:22px;border:2px solid #fff;background:#a3121a;color:#fff;font:800 14px inherit;box-shadow:0 4px 12px #0005;display:none;user-select:none;-webkit-user-select:none';
  document.body.appendChild(callBtn);
  callBtn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); call180(false); });
  let idleT = 0; // بقالي قد إيه شايلها والنار طافية
  function setSpray(v) {
    if (v && (holding < 0 || !F || busy)) return;
    if (v && extEmpty(holding)) { toast('الطفاية خلصت! 😬 املاها أو هات جردل مية أو كلّم المطافي', 2800); sfx('click'); return; }
    if (v === spraying) return;
    spraying = v; btn.style.transform = v ? 'scale(.92)' : '';
    if (v) sprayStart = performance.now();
    if (F) net.set(`evt/${F.slot}/fe/sp/${uid()}`, v ? { k: sprayK, t: now() } : null);
    if (!v && holding >= 0 && F) net.set(`evt/${F.slot}/fe/u/${holding}`, +used[holding].toFixed(1));
  }

  /* ---------------- الحساب (عند جهاز واحد) ---------------- */
  function hostTick(dt) {
    const f = fe(), sp = f.sp || {}, gas = !!f.gas, t = now();
    const P = players();
    const fm = !!(B && B.ph === 'spray' && f.call && B.t === f.call.t);
    const hits = SPOTS.map(() => 0);
    Object.entries(sp).forEach(([u, s]) => {
      if (!s || s.k == null || s.k < 0) return;
      const p = P.find(x => x.uid === u); if (!p) return;
      const S = SPOTS[s.k]; if (!S || Math.hypot(p.c.pos.x - S.x, p.c.pos.z - S.z) > REACH + .4) return;
      hits[s.k]++; F.sprayed[u] = 1;
    });
    // جرادل المية: كل جردل بيهدّي النار حتة ويطفي الجمر
    Object.entries(f.w || {}).forEach(([u, w]) => {
      if (!w || !(w.t > (F.wSeen[u] || 0))) return;
      F.wSeen[u] = w.t; if (w.t < F.t0 - 1000) return;
      const p = P.find(x => x.uid === u), S = SPOTS[w.k]; if (!S) return;
      if (p && Math.hypot(p.c.pos.x - S.x, p.c.pos.z - S.z) > THROW + .6) return;
      const s = F.s[w.k];
      if (s.I > 0) { s.I = Math.max(0, s.I - .5); if (s.I === 0) s.C = Math.max(0, s.C - .3); } else s.C = Math.max(0, s.C - .75);
      S.nb.forEach(j => { const n = F.s[j]; if (n.I > 0) n.I = Math.max(0, n.I - .12); });
      F.lastSpray[w.k] = t; F.threw[u] = 1; F.sprayed[u] = 1;
      if (F.wet.length < 5) F.wet.push([+(6.75 + (Math.random() - .5) * .4).toFixed(2), +(S.z + (Math.random() - .5) * .4).toFixed(2), +(.8 + Math.random() * .4).toFixed(2)]);
    });
    // راجل المطافي بالخرطوم: بيطفي بسرعة ومفيش جمر بيرجع يولّع
    if (fm) {
      const k = strongest();
      F.s.forEach((s, i) => {
        const r = (i === k ? .75 : .3) * dt;
        if (s.I > 0) s.I = Math.max(0, s.I - r); else s.C = Math.max(0, s.C - r * 1.8);
        F.lastSpray[i] = t;
      });
      if (!F.fmWet) { F.fmWet = 1; F.wet.push([6.6, 3.1, 1.4], [6.8, 1.6, 1.0], [6.8, 4.6, 1.0]); }
    }
    F.s.forEach((s, i) => {
      const was = s.I > 0 || s.C > 0;
      if (hits[i]) {
        F.lastSpray[i] = t;
        const r = RATE * hits[i] * dt * (hits[i] > 1 ? 1.25 : 1);
        if (s.I > 0) s.I = Math.max(0, s.I - r); else s.C = Math.max(0, s.C - r * 1.6);
        // الرش بيوصل للجيران شوية
        SPOTS[i].nb.forEach(j => { const n = F.s[j]; if (n.I > 0) n.I = Math.max(0, n.I - r * .25); });
      } else if (s.I > 0 && !fm) {
        // النار مبتستناش: بتكبر بالراحة، ولو كبرت أوي بتمسك في اللي جنبها
        s.I = Math.min(1.2, s.I + GROW * dt * (gas ? .35 : 1) * (i === 0 && gas ? 0 : 1));
        if (s.I > .8) SPOTS[i].nb.forEach(j => { const n = F.s[j]; if (n.I === 0 && n.C === 0 && t - (F.out[j] || 0) > 30000 && Math.random() < dt * SPREAD) { n.I = .18; n.C = 1; } });
      } else if (s.C > 0 && s.I === 0) {
        // الجمر لسه سخن: بيبرد لوحده بالراحة، ولو محدش رش عليه شوية ممكن يولّع تاني (مرتين بالكتير)
        s.C = Math.max(0, s.C - dt * (gas ? .08 : .035));
        if (!fm && s.C > .05 && t - F.lastSpray[i] > 2600 && (F.rn[i] || 0) < 2) { s.I = .32; F.rk[i] = t; F.rn[i] = (F.rn[i] || 0) + 1; }
      }
      if (was && s.I === 0 && s.C === 0) F.out[i] = t;
      if (s.I > .6) F.burnT[i] += dt;
      if (SPOTS[i].it && F.burnT[i] > 6 && world.items[SPOTS[i].it]) F.bt[SPOTS[i].it] = 1;
      F.mx[i] = Math.max(F.mx[i], s.I);
    });
    F.maxI = Math.max(F.maxI, total());
    // الجيران بيكلموا المطافي لو النار لسه والوقت قرب يخلص، ولو الوقت خلص والمطافي هنا بتخلّصها على طول
    const end = ctx.evEnd && ctx.evEnd();
    if (end && !f.call && t > end - AUTO_LEAD * 1000 && burning() && !F.autoAsk) { F.autoAsk = 1; call180(true); }
    const late = !!(end && f.call && t > end - 2500);
    if (late && burning()) F.s.forEach(s => { s.I = 0; s.C = 0; });
    if (!burning() && !F.win) win(fm || late);
  }
  function win(byFm) {
    F.win = true;
    const two = Object.keys(F.sprayed).length > 1;
    // سواد على الحيطة وبودرة على الأرض والرخامة، ومية مكان الجرادل والخرطوم، واللي اتحرق
    const usedExt = used.some(u => u > .5) || Object.keys(fe().u || {}).length > 0;
    const pw = !usedExt ? [] : [[6.9, 3.1], [7.0, 4.2], [7.0, 2.0], [6.4, 3.6]].map(([x, z]) => [+(x + (Math.random() - .5) * .3).toFixed(2), +(z + (Math.random() - .5) * .3).toFixed(2), .03, +(.8 + Math.random() * .5).toFixed(2)]);
    if (usedExt) pw.push([7.5, 3.1, 1.0, .55]);
    const old = mess || {};
    const bt = { ...(old.bt || {}), ...F.bt };
    const sp = SPOTS.map((_, i) => i).filter(i => F.mx[i] > .4);
    const auto = !!(fe().call && fe().call.auto), fine = auto ? FINE_AUTO : FINE;
    const res = { soot: +Math.min(1, Math.max(.35, F.maxI / 2)).toFixed(2), sm: 1, pw, wt: F.wet.slice(0, 6), sp, bt };
    const lostK = Object.keys(F.bt), lost = lostK.map(k => FIX[k][0]).join(' و'), many = lostK.length > 1;
    if (byFm) {
      res.msg = { t: now(), txt: `🚒 المطافي طفت الحريقة. دفعتوا غرامة ${fine} ج${auto ? ' (الجيران هما اللي كلّموهم)' : ''}${lost ? '، و' + lost + (many ? ' اتحرقوا ومحتاجين تصليح 🔧' : FIX[lostK[0]][2] ? ' اتحرقت ومحتاجة تصليح 🔧' : ' اتحرق ومحتاج تصليح 🔧') : ''}` };
      net.set('firemess', res);
      net.tx('eco', cur => cur ? { ...cur, coins: Math.max(0, (cur.coins || 0) - fine) } : undefined);
      ctx.finishEvent(null);
      return;
    }
    if (lost) res.msg = { t: now() + 1, txt: many ? `${lost} اتحرقوا 😬 دوس على كل واحد وصلّحه أو اشتري غيره 🔧` : FIX[lostK[0]][2] ? `${lost} اتحرقت 😬 دوس عليها وصلّحها أو اشتري غيرها 🔧` : `${lost} اتحرق 😬 دوس عليه وصلّحه أو اشتري غيره 🔧` };
    net.set('firemess', res);
    ctx.finishEvent({ coins: 50 + (two ? 20 : 0), xp: 50, love: two ? 4 : 2 }, two ? 'طفيتوا الحريقة مع بعض 🧯🪣 +70 ج بس المطبخ عايز تنضيف' : 'طفيت الحريقة 🧯 +50 ج بس المطبخ عايز تنضيف');
  }

  /* ---------------- كل فريم ---------------- */
  function update(dt) {
    animParts(dt);
    brigade(dt);
    if (!F) { if (holding >= 0) drop(true); if (bucket) dropBucket(true); btn.style.display = putBtn.style.display = throwBtn.style.display = callBtn.style.display = 'none'; heldProps(); return; }
    const host = amHost(), f = fe();
    if (host) {
      if (F.net && !F.host) { F.s = F.net.map(([I, C]) => ({ I, C })); }
      F.host = true;
      hostTick(dt);
      if (F && (F.pubT -= dt) <= 0) { F.pubT = .2; net.set(`evt/${F.slot}/fi`, { s: F.s.map(s => [+s.I.toFixed(3), +s.C.toFixed(3)]), rk: F.rk }); }
      if (!F) return;
    } else {
      F.host = false;
      const fi = (ctx.evData() || {}).fi;
      if (fi && fi.s) { F.net = fi.s; fi.s.forEach(([I, C], i) => { const s = F.s[i]; if (!s) return; s.I += (I - s.I) * Math.min(1, dt * 6); if (I === 0 && s.I < .02) s.I = 0; s.C = C; }); }
      if (fi && fi.rk) Object.entries(fi.rk).forEach(([i, t]) => { if (t > (F.rkSeen?.[i] || 0)) { (F.rkSeen ||= {})[i] = t; reignited(); } });
    }
    if (host && Object.keys(F.rk).length) Object.entries(F.rk).forEach(([i, t]) => { if (t > (F.rkSeen?.[i] || 0)) { (F.rkSeen ||= {})[i] = t; reignited(); } });
    // النار مسكت في حاجة جديدة (الكل بيشوفها)
    F.s.forEach((s, i) => { if (SPOTS[i].nm && s.I > .05 && !F.caught[i]) { F.caught[i] = 1; toast(`🔥 النار مسكت في ${SPOTS[i].nm}! الحقوا`, 2800); sfx('crash', { at: SPOTS[i], vol: .3, rate: 1.5 }); } });
    // الجيران كلموا المطافي (الكل بيعرف)
    if (f.call && f.call.auto && !F.autoSaid) { F.autoSaid = 1; toast('🚒 الجيران شافوا الدخان وكلّموا المطافي!', 3500); }
    // استهلاك الطفاية (ولو حد ملاها أو جاب جديدة ترجع مليانة عند الكل)
    const m = ctx.me();
    if (f.rf) Object.entries(f.rf).forEach(([i, t]) => { if (t > (rfSeen[i] || 0)) { rfSeen[i] = t; if (!(spraying && holding === +i)) used[+i] = 0; } });
    if (f.u) Object.entries(f.u).forEach(([i, v]) => { if (!(spraying && holding === +i) && !(rfSeen[i] && now() - rfSeen[i] < 1500)) used[+i] = Math.max(used[+i], v || 0); });
    // النار طفت خالص: الطفاية ترجع مكانها لوحدها بعد ثانية ونص (مبتفضلش في إيدك)
    if (holding >= 0 && !burning()) {
      if ((idleT += dt) > 1.5) { const e = EXT[holding]; setSpray(false); drop(true); sfx('latch', { at: { x: e.x, z: e.z } }); toast('النار طفت ✅ رجّعت الطفاية مكانها على الحيطة', 2500); ctx.publish({}); }
    } else idleT = 0;
    putBtn.style.display = holding >= 0 || bucket ? '' : 'none';
    putBtn.textContent = holding >= 0 ? 'رجّعها مكانها 🧯' : 'سيب الجردل 🪣';
    callBtn.style.display = burning() && !called() && !F.win ? '' : 'none';
    throwBtn.style.display = bucket === 2 && burning() ? '' : 'none';
    if (holding >= 0 && m) {
      btn.style.display = burning() ? '' : 'none';
      btn.style.opacity = extEmpty(holding) ? '.45' : '1';
      if (spraying) {
        used[holding] += dt;
        if (extEmpty(holding)) { setSpray(false); toast('الطفاية خلصت! 😬 املاها، أو هات جردل مية، أو كلّم المطافي 180', 3200); acts(); }
        // بيلف ناحية أقرب نار
        const tgt = aimSpot(m);
        if (tgt !== sprayK) { sprayK = tgt; net.set(`evt/${F.slot}/fe/sp/${uid()}`, { k: sprayK, t: now() }); }
        if (tgt >= 0) m.face(SPOTS[tgt].x, SPOTS[tgt].z);
        if ((sprayT -= dt) <= 0) { sprayT = .42; sfx('spray', { at: { x: m.pos.x, z: m.pos.z }, vol: 1.1, rate: .8 }); }
        if (m.mode === 'idle') m.mode = 'hand';
      }
    } else btn.style.display = 'none';
    // الجردل: النار طفت وهو في إيدك → تسيبه
    if (bucket && !burning()) dropBucket(true);
    visuals(dt);
    heldProps();
    acts2();
  }
  let actsSig = '';
  function acts2() {
    const f = fe();
    const sig = JSON.stringify([f.h, f.gas, holding, bucket, !!F, used.map((_, i) => extEmpty(i)), !!f.call]);
    if (sig !== actsSig) { actsSig = sig; acts(); exts.forEach((e, i) => (e.g.visible = !Object.values(f.h || {}).includes(i + 1))); }
  }
  function aimSpot(m, reach = REACH) {
    let best = -1, bd = 1e9;
    F.s.forEach((s, i) => { if (s.I <= 0 && s.C <= 0) return; const S = SPOTS[i], d = Math.hypot(m.pos.x - S.x, m.pos.z - S.z); const w = s.I > 0 ? d : d + 1.5; if (d < reach + .3 && w < bd) { bd = w; best = i; } });
    return best;
  }
  function reignited() { if (performance.now() - (F.said || 0) < 4000) return; F.said = performance.now(); toast('النار رجعت ولّعت! 🔥 كمّلوا رش لحد ما الجمر يبرد خالص', 3000); sfx('crash', { at: SPOTS[0], vol: .35, rate: 1.4 }); }

  function visuals(dt) {
    const t = performance.now() / 1000;
    let tot = 0;
    F.s.forEach((s, i) => {
      const S = SPOTS[i], fx = F.fx[i], I = s.I; tot += I;
      fx.fl.forEach((sp, k) => {
        const on = I > .02 && k < 3 + Math.round(I * 7);
        sp.visible = on; if (!on) return;
        const ph = sp.userData.ph, fl = .75 + Math.sin(t * 11 + ph) * .15 + Math.sin(t * 23 + ph * 2) * .1;
        const h = (.35 + I * .75) * fl * (k % 3 === 0 ? 1.25 : 1);
        sp.scale.set(h * .62, h, 1);
        sp.position.set(S.x + sp.userData.ox * (.5 + I * .6) + Math.sin(t * 3 + ph) * .03, S.y + h * .45 + Math.sin(t * 7 + ph) * .02, S.z + sp.userData.oz * (.6 + I * .7));
        sp.material.opacity = Math.min(1, .55 + I * .4);
      });
      fx.em.forEach((sp, k) => {
        const on = I <= .02 && s.C > .02; sp.visible = on; if (!on) return;
        const p = .5 + Math.sin(t * 5 + sp.userData.ph) * .5;
        sp.position.set(S.x + (k - 1.5) * .15, S.y + .05, S.z + Math.sin(k * 2.3) * .12); sp.scale.setScalar(.18 + p * .1); sp.material.opacity = .35 + p * .5 * s.C;
      });
      // دخان طالع من كل نار
      if ((fx.smokeT -= dt) <= 0 && (I > .02 || s.C > .05)) { fx.smokeT = I > .02 ? .28 - Math.min(.18, I * .15) : .6; puff(S.x + (Math.random() - .5) * .3, S.y + .4 + I * .5, S.z + (Math.random() - .5) * .3, I > .02 ? '#3a3632' : '#d9d6d0', I > .02 ? .55 : .3, .5 + I * .5); }
    });
    F.haze.forEach((s, i) => { s.material.opacity += (Math.min(.6, tot * .32) * (i % 2 ? .85 : 1) - s.material.opacity) * Math.min(1, dt * .8); s.position.x += Math.sin(t * .3 + i) * dt * .05; });
    ctx.fireLight.position.set(7.2, 1.6, 3.2);
    ctx.fireLight.intensity = tot > .02 ? (2 + tot * 4) * (1 + Math.sin(t * 19) * .12 + Math.sin(t * 31) * .08) : 0;
    ctx.fireLight.distance = 5 + tot * 3;
    const it = world.items.fire; if (it) { const k = F.s.findIndex(s => s.I > 0); if (k >= 0) { it.x = SPOTS[k].x; it.z = SPOTS[k].z; } }
    // البودرة الطالعة من كل طفاية بترش
    const sp = fe().sp || {};
    Object.entries(sp).forEach(([u, s]) => {
      if (!s) return;
      const c = u === uid() ? (spraying ? ctx.me() : null) : ctx.others().get(u)?.char;
      if (!c) return;
      for (let n = 0; n < 2; n++) {
        const fw = _v.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
        const tg = s.k >= 0 ? SPOTS[s.k] : null;
        const ox = c.pos.x + fw.x * .55, oz = c.pos.z + fw.z * .55, oy = 1.05;
        const dx = tg ? tg.x - ox : fw.x * 2.5, dz = tg ? tg.z - oz : fw.z * 2.5, dy = tg ? tg.y + .2 - oy : -.2;
        const L = Math.hypot(dx, dy, dz) || 1, spd = 5 + Math.random() * 2;
        powderPuff(ox, oy, oz, (dx / L + (Math.random() - .5) * .25) * spd, (dy / L + (Math.random() - .3) * .2) * spd, (dz / L + (Math.random() - .5) * .25) * spd);
      }
    });
    // مية حبيبك لما يرمي جردل
    Object.entries(fe().w || {}).forEach(([u, w]) => {
      if (u === uid() || !w || !(w.t > ((F.wFx ||= {})[u] || 0))) return;
      F.wFx[u] = w.t; if (now() - w.t > 3000) return;
      const c = ctx.others().get(u)?.char, S = SPOTS[w.k]; if (c && S) { splashFx(c, S); sfx('splash', { at: { x: S.x, z: S.z } }); }
    });
  }
  function puff(x, y, z, col, op, size) {
    if (parts.length > 160) return;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: col, transparent: true, depthWrite: false, opacity: op }));
    s.position.set(x, y, z); s.scale.setScalar(size * .5); scene.add(s);
    parts.push({ s, vx: (Math.random() - .5) * .2, vy: .55 + Math.random() * .3, vz: (Math.random() - .5) * .2, life: 0, max: 2.6, op, grow: size * 1.2, kind: 'smoke' });
  }
  function powderPuff(x, y, z, vx, vy, vz) {
    if (parts.length > 220) return;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: '#fbfaf6', transparent: true, depthWrite: false, opacity: .85 }));
    s.position.set(x, y, z); s.scale.setScalar(.12); scene.add(s);
    parts.push({ s, vx, vy, vz, life: 0, max: .75, op: .85, grow: 1.6, kind: 'pow' });
  }
  function animParts(dt) {
    if (linger.visible) { const t = performance.now() / 1000; linger.children.forEach(s => { s.position.x += Math.sin(t * .25 + s.userData.ph) * dt * .04; s.material.opacity = .13 + Math.sin(t * .4 + s.userData.ph) * .03; }); }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life += dt; if (p.life < 0) { p.s.visible = false; continue; } p.s.visible = true;
      const k = p.life / p.max;
      if (k >= 1) { scene.remove(p.s); p.s.material.dispose(); parts.splice(i, 1); continue; }
      if (p.kind === 'pow') { p.vx *= 1 - dt * 2.2; p.vz *= 1 - dt * 2.2; p.vy = p.vy * (1 - dt * 2.2) - dt * .4; }
      if (p.kind === 'water') { p.vy -= 9.8 * dt; if (p.s.position.y <= .05) { p.vy = Math.max(0, p.vy); p.vx *= .5; p.vz *= .5; } }
      p.s.position.x += p.vx * dt; p.s.position.y = Math.max(.04, Math.min(2.6, p.s.position.y + p.vy * dt)); p.s.position.z += p.vz * dt;
      p.s.scale.setScalar(p.s.scale.x + p.grow * dt);
      p.s.material.opacity = p.op * (1 - k) * (p.kind === 'smoke' ? Math.min(1, k * 4) : 1);
    }
  }
  // الطفاية أو الجردل في إيد اللي شايله (عند الكل)
  function heldProps() {
    const f = (F && fe()) || {}, h = f.h || {}, b = f.b || {};
    const want = new Map();
    const m = ctx.me();
    if (m && holding >= 0) want.set(m, 'e');
    else if (m && bucket) want.set(m, 'b' + bucket);
    Object.entries(h).forEach(([u, v]) => { if (u === uid() || !v) return; const o = ctx.others().get(u); if (o) want.set(o.char, 'e'); });
    Object.entries(b).forEach(([u, v]) => { if (u === uid() || !v) return; const o = ctx.others().get(u); if (o && !want.has(o.char)) want.set(o.char, 'b' + v); });
    held.forEach((e, c) => { if (want.get(c) !== e.key) { e.g.parent && e.g.parent.remove(e.g); held.delete(c); } });
    want.forEach((key, c) => {
      let e = held.get(c);
      if (!e) { const g = key === 'e' ? extMesh() : bucketMesh(key === 'b2'); g.scale.setScalar(.95); c.root.add(g); e = { g, key }; held.set(c, e); }
      const g = e.g;
      if (key === 'e') {
        g.position.set(-.08, .62, .36); g.rotation.set(0, 0, 0);
        if (c.armIK && c.model) {
          const r = _w.set(-Math.cos(c.yaw), 0, Math.sin(c.yaw));
          c.armIK('R', c.root.localToWorld(_p.set(-.02, 1.15, .36)), _s.copy(r).add(_v.set(0, -1, 0)));
          c.armIK('L', c.root.localToWorld(_p.set(.12, .95, .42)), _s.copy(r).negate().add(_v.set(0, -1, 0)));
        }
      } else {
        // الجردل قدامه بإيديه الاتنين، ولما يرمي بيتقلب لقدام
        const thr = c.mode === 'hand';
        g.position.set(0, thr ? .95 : .62, thr ? .5 : .36); g.rotation.set(thr ? -1.1 : 0, 0, 0);
        if (c.armIK && c.model) {
          const r = _w.set(-Math.cos(c.yaw), 0, Math.sin(c.yaw)), y = thr ? 1.25 : .95, z = thr ? .55 : .36;
          c.armIK('R', c.root.localToWorld(_p.set(-.13, y, z)), _s.copy(r).add(_v.set(0, -1, 0)));
          c.armIK('L', c.root.localToWorld(_p.set(.13, y, z)), _s.copy(r).negate().add(_v.set(0, -1, 0)));
        }
      }
    });
  }

  // سطر صغير تحت شريط الحدث: المطافي فين، وإيه الحل لو الطفايات خلصت
  function note() {
    if (!F || F.win) return '';
    if (called()) return B && B.ph === 'spray' ? '🚒 المطافي بتطفي النار' : B && B.ph === 'walk' ? '🚒 راجل المطافي داخل بالخرطوم' : '🚒 المطافي في السكة';
    const end = ctx.evEnd && ctx.evEnd(), left = end ? (end - now()) / 1000 : 999;
    if (EXT.every((_, i) => extEmpty(i))) return 'الطفايات خلصت؟ 🪣 جردل مية من الحوض أو 🚒 كلّموا المطافي 180';
    if (left < AUTO_LEAD + 25) return 'لو النار مطفتش الجيران هيكلموا المطافي 🚒';
    return '';
  }
  const dbg = () => ({ F: F && F.s.map(s => [+s.I.toFixed(2), +s.C.toFixed(2)]), holding, bucket, busy, spraying, used: used.map(u => +u.toFixed(1)), sprayK, win: F && F.win, mess, btn: btn.style.display, put: putBtn.style.display, thr: throwBtn.style.display, call: callBtn.style.display, light: +ctx.fireLight.intensity.toFixed(1), B: B && { ph: B.ph, x: +B.x.toFixed(1), fm: [+B.c.pos.x.toFixed(1), +B.c.pos.z.toFixed(1)], vis: B.c.root.visible, trail: B.trail.length, hose: !!B.hose }, rn: F && F.rn, bt: F && F.bt });
  return {
    dbg, setSpray, start, stop, update, act, menu, blocked, note,
    called: () => called() || !!(B && B.ph !== 'leave'),
    walkers: () => (B && B.c.root.visible ? [B.c] : []),
    on: () => !!(F && burning()), holding: () => holding >= 0 || bucket > 0,
    _test: { setUsed: (i, v) => { used[i] = v; }, CAP, grow: v => { if (F) F.s.forEach((s, i) => { if (v[i] != null) { s.I = v[i]; s.C = v[i] > 0 ? 1 : s.C; } }); } },
  };
}
