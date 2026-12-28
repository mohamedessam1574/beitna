// 🔥 الحريقة بجد: نار ودخان طالعين من البوتاجاز، بيكبروا ويمسكوا في الحاجات اللي جنبهم والمطبخ يتملي دخان.
// تجري تجيب الطفاية من على الحيطة وتشيلها، وتدوس مطوّل على زرار الرش وانت قريب ومصوّب على النار، فتطلع بودرة بيضا.
// النار بتصغر بالراحة، ولو بطلت بدري (والجمر لسه سخن) بترجع تولّع. حبيبتك تجيب الطفاية التانية أو تقفل محبس الغاز.
// لو الطفايات خلصت (نسخة 137، طلب محمد): جردل مية من حنفية المطبخ أو الحمام، تملا الطفاية أو تشتري واحدة من المحل،
// أو تكلّم المطافي 180 فتيجي العربية بالسارينة وراجل المطافي يدخل بالخرطوم ويطفيها (بغرامة صغيرة).
// النار مبتستناش: لو محدش طفاها بتكبر بالراحة وتمسك في الميكروويف والتلاجة، واللي اتحرق بيفضل محروق لحد ما تصلحه أو تشتري غيره.
// وبعدها يفضل سواد ودخان خفيف وبودرة ومية على الأرض لازم تنضّفوهم. كل ده متزامن: جهاز واحد بيحسب النار والتاني بيتفرج.
// نسخة 146 (طلب محمد: «عاوز الحريق يبقى محاكاه حقيقيه مش يحصل ف الفاضي»): الحريقة مبقتش بتيجي لوحدها خالص.
// بتولّع بس من سبب حقيقي اتساب: أكل اتحرق على البوتاجاز ومحدش شاله، زيت قلي سخن زيادة، شمعة والعة ومحدش جنبها
// (أو جنب الستارة وانتوا نايمين)، المشترك عليه أحمال كتير (التلفزيون والتكييف والبلايستيشن)، أو الغسالة القديمة بتسخن.
// وقبل ما تولّع في الأول تحذير: ريحة شياط ودخان خفيف وكاشف الدخان بيصفّر وشرارة، وقدامكم وقت تلحقوها.
// لو مفيش حاجة متسابة مفيش حريقة. ولكل حريقة مكانها: المطبخ، السفرة، أوضة النوم، الصالة، الحمام.
// زيت مولّع + مية = النار بتكبر (غطّي الحلة)، وحريقة الكهربا المية مبتطفيهاش غير لما تقفل السكينة.
import * as THREE from 'three';
import { roomOf } from './doors.js?v=226';
import { dockTop } from './doorstack.js?v=226';

// أماكن النار: البوتاجاز، الدولاب اللي فوقه، الرخامة، الحوض، ركنة الميكروويف، التلاجة
const SPOTS = [
  { x: 7.5, y: 1.0, z: 3.1, r: .5, nb: [1, 2, 3], it: 'stove' },
  { x: 7.62, y: 1.95, z: 3.3, r: .55, nb: [0, 2, 3] },
  { x: 7.5, y: 1.0, z: 4.3, r: .45, nb: [0, 1, 4], it: 'kcounter' },
  { x: 7.5, y: 1.0, z: 1.9, r: .45, nb: [0, 1, 5], it: 'ksink' },
  { x: 7.5, y: 1.0, z: 5.4, r: .42, nb: [2], it: 'micro', nm: 'ركنة الميكروويف' },
  { x: 7.4, y: 1.1, z: .62, r: .45, nb: [3], it: 'fridge', nm: 'التلاجة' },
  // السفرة: الشمعة وقعت على المفرش
  { x: 3.6, y: .82, z: 3.2, r: .5, nb: [7, 8], it: 'table', zn: 'table' },
  { x: 3.0, y: .55, z: 2.5, r: .35, nb: [6], nm: 'الكراسي', zn: 'table' },
  { x: 4.2, y: .55, z: 3.9, r: .35, nb: [6], zn: 'table' },
  // أوضة النوم: الشمعة اللي على الشباك مسكت في الستارة ونزلت على السرير
  { x: -7.85, y: 1.25, z: -4.1, r: .4, nb: [10, 11], nm: 'الستارة', zn: 'bed', w: 1 },
  { x: -7.85, y: 2.0, z: -4.4, r: .45, nb: [9, 11], zn: 'bed', w: 1 },
  { x: -5.6, y: .7, z: -4.6, r: .6, nb: [9, 10], it: 'bed', nm: 'السرير', zn: 'bed' },
  // الصالة: المشترك سخن ومسك في التلفزيون والستارة
  { x: -7.4, y: .2, z: 2.25, r: .35, nb: [13, 14], it: 'strip', el: 1, nm: 'المشترك', zn: 'living' },
  { x: -7.6, y: 1.0, z: 3.2, r: .5, nb: [12, 14], it: 'tv', el: 1, nm: 'التلفزيون', zn: 'living', w: 1 },
  { x: -7.85, y: 1.5, z: 1.3, r: .45, nb: [12, 13], nm: 'ستارة الصالة', zn: 'living', w: 1 },
  // الحمام: الغسالة القديمة سخنت
  { x: 2.5, y: .75, z: -3.5, r: .45, nb: [16], it: 'washer', el: 1, zn: 'bath', w: 1 },
  { x: 2.75, y: 1.6, z: -3.5, r: .4, nb: [15], nm: 'الرف اللي فوق الغسالة', zn: 'bath', w: 1 },
];
SPOTS.forEach(S => { S.zn = S.zn || 'kitchen'; });
// كل مكان: اسمه، تقف فين وانت بتطفي، راجل المطافي يقف فين، ونص المكان، والحيطة اللي هتسود
const ZONES = {
  kitchen: { n: 'المطبخ', ap: [6.3, 3.1], fm: [6.25, 3.1], c: [7.2, 1.6, 3.2], wall: [7.91, 3.2, -1] },
  table: { n: 'السفرة', ap: [2.2, 3.2], fm: [2.0, 3.2], c: [3.6, 1.2, 3.2] },
  bed: { n: 'أوضة النوم', ap: [-6.6, -4.3], fm: [-6.5, -4.0], c: [-6.8, 1.4, -4.4], wall: [-7.91, -4.3, 1] },
  living: { n: 'الصالة', ap: [-6.2, 2.4], fm: [-6.0, 2.6], c: [-7.3, 1.2, 2.3], wall: [-7.91, 2.3, 1] },
  bath: { n: 'الحمام', ap: [1.7, -3.5], fm: [1.6, -3.4], c: [2.4, 1.2, -3.5], wall: [2.92, -3.5, -1] },
};
const zIdx = zn => SPOTS.map((S, i) => S.zn === zn ? i : -1).filter(i => i >= 0);
// الطفايتين على حيطة المطبخ (ناحية الصالة)
const EXT = [
  { x: .13, z: 5.32, ry: Math.PI / 2, sx: .85, sz: 5.05 },
  { x: .13, z: .9, ry: Math.PI / 2, sx: .85, sz: .9 },
];
const VALVE = { x: 7.9, z: 2.55, sx: 7.0, sz: 2.55 };
const REACH = 3.3, CAP = 20, RATE = .13, GROW = .016, SPREAD = .12, THROW = 2.7;
// الفلوس: ملي الطفاية، طفاية جديدة من المحل، غرامة المطافي (لو انتوا كلمتوها / لو الجيران هما اللي كلموها)
const REFILL = 20, NEWEXT = 40, FINE = 20, FINE_AUTO = 40, STRIP_NEW = 60, WASH_FIX = 35;
// المطافي: بتوصل بعد كام ثانية من المكالمة، والجيران بيكلموها لوحدهم قبل آخر الوقت بكام ثانية
const ARR = 20, ARR_AUTO = 10, AUTO_AT = 110, END_AT = 150;
const TRUCK_Z = 19.4, FM_START = [-2.6, 17.9];
// الأسباب: بعد كام ثانية من التحذير بتولّع
const POT_FIRE = 50, OIL_FIRE = 25, WASH_FIRE = 70, STRIP_WARN = 180, STRIP_FIRE = 240, WASH_OLD = 6, CAND_LIFE = 15 * 60;
const CANDLES = { candleT: { x: 3.02, y: .78, z: 3.24, warn: 150, fire: 180, zn: 'table', sp: 6, nm: 'شمعة السفرة', room: 'main' }, candleB: { x: -7.78, y: .98, z: -4.0, warn: 80, fire: 110, zn: 'bed', sp: 9, nm: 'الشمعة اللي على الشباك', room: 'bed' } };
const STRIP = { x: -7.4, z: 2.25 };
const OIL = ['eggs', 'fries'];
// اللي ممكن يتحرق، وتصليحه بكام (الجديد بالضعف)
const FIX = { stove: ['البوتاجاز', 30], kcounter: ['الرخامة', 15, 1], ksink: ['الحوض', 15], micro: ['الميكروويف', 40], fridge: ['التلاجة', 50, 1], table: ['السفرة', 40, 1], bed: ['السرير', 60], tv: ['التلفزيون', 80], washer: ['الغسالة', 70, 1], strip: ['المشترك', 30] };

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
    const g = extMesh(); g.position.set(e.x, .72, e.z); g.rotation.y = e.ry; (world.root || scene).add(g);
    const br = new THREE.Mesh(new THREE.BoxGeometry(.18, .06, .05), M('#555', { metalness: .6 })); br.position.set(e.x - .03, 1.08, e.z); br.rotation.y = e.ry; (world.root || scene).add(br);
    const id = 'ext' + i;
    world.items[id] = { id, name: 'طفاية الحريق 🧯', actions: [], spots: [{ ax: e.sx, az: e.sz }], x: e.x, z: e.z, ry: 0, dyn: true, obj: g };
    g.traverse(o => { if (o.isMesh) { o.userData.item = id; world.pickables.push(o); } });
    return { g, id };
  });
  const valve = new THREE.Group();
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .5, 8), M('#c9a227', { metalness: .7, roughness: .3 })); pipe.position.y = .3; valve.add(pipe);
  const knob = new THREE.Mesh(new THREE.BoxGeometry(.16, .03, .03), M('#e2b100', { metalness: .5 })); knob.position.set(0, .35, -.05); valve.add(knob);
  valve.position.set(VALVE.x, .2, VALVE.z); (world.root || scene).add(valve);
  world.items.gasvalve = { id: 'gasvalve', name: 'محبس الغاز 🔧', actions: [], spots: [{ ax: VALVE.sx, az: VALVE.sz }], x: VALVE.x, z: VALVE.z, ry: 0, dyn: true };
  valve.traverse(o => { if (o.isMesh) { o.userData.item = 'gasvalve'; world.pickables.push(o); } });

  /* ---------------- السواد والدخان والبودرة والمية واللي اتحرق بعد الحريقة ---------------- */
  let mess = {}, msgSeen = 0;
  const soot = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshStandardMaterial({ map: sootTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  soot.position.set(7.91, 1.55, 3.2); soot.rotation.y = -Math.PI / 2; soot.visible = false; (world.root || scene).add(soot);
  const powder = new THREE.Group(); (world.root || scene).add(powder);
  const powderMat = new THREE.MeshStandardMaterial({ map: softTex, color: '#f3f1ec', transparent: true, depthWrite: false, roughness: 1, opacity: .9 });
  const waterMat = new THREE.MeshStandardMaterial({ map: softTex, color: '#8fbfe6', transparent: true, depthWrite: false, roughness: .05, metalness: .2, opacity: .7 });
  const spotSootMat = new THREE.MeshStandardMaterial({ map: sootTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, opacity: .85 });
  const linger = new THREE.Group(); (world.root || scene).add(linger); // دخان خفيف فاضل في المطبخ لحد ما تنضفوا
  for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: '#4a4440', transparent: true, depthWrite: false, opacity: .16 })); s.position.set(2.2 + (i % 3) * 2.2, 2.3 + (i % 2) * .15, 1.2 + Math.floor(i / 3) * 2.6); s.scale.setScalar(3.2); s.userData.ph = i; linger.add(s); }
  linger.visible = false;
  net.on('firemess', v => { mess = v || {}; showMess(); });
  function showMess() {
    const Z = ZONES[mess.z] || ZONES.kitchen;
    // السواد على الحيطة اللي ورا النار، ولو مفيش حيطة قريبة (السفرة) بيبقى أثر محروق على الأرض
    if (Z.wall) { soot.position.set(Z.wall[0], 1.55, Z.wall[1]); soot.rotation.set(0, Z.wall[2] * Math.PI / 2, 0); }
    else { soot.position.set(Z.c[0], .032, Z.c[2]); soot.rotation.set(-Math.PI / 2, 0, 0); }
    soot.visible = !!mess.soot; soot.material.opacity = Math.min(1, .45 + (mess.soot || 0) * .5);
    linger.visible = !!mess.soot && !!mess.sm;
    linger.children.forEach((sp, i) => sp.position.set(Z.c[0] + ((i % 3) - 1) * 1.8, 2.3 + (i % 2) * .15, Z.c[2] + (Math.floor(i / 3) - .5) * 2.0));
    powder.clear();
    (mess.pw || []).forEach(([x, z, y = .03, s = 1]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.55 * s, 20), powderMat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.userData.item = 'powder'; powder.add(m); });
    (mess.wt || []).forEach(([x, z, s = 1]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.6 * s, 22), waterMat); m.rotation.x = -Math.PI / 2; m.position.set(x, .028, z); m.userData.item = 'fxwater'; powder.add(m); });
    if (mess.soot) (mess.sp || []).forEach(i => {
      const S = SPOTS[i]; if (!S || i === 0 || i === 1) return;
      const W = (ZONES[S.zn] || {}).wall;
      if (S.zn === 'kitchen' || (S.w && W)) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), spotSootMat); m.position.set(S.zn === 'kitchen' ? 7.92 : W[0] + W[2] * -.01, S.y + .45, S.z); m.rotation.y = (S.zn === 'kitchen' ? -1 : W[2]) * Math.PI / 2; m.userData.item = 'soot'; powder.add(m); }
      else { const m = new THREE.Mesh(new THREE.CircleGeometry(.5, 20), spotSootMat); m.rotation.x = -Math.PI / 2; m.position.set(S.x, .033, S.z); m.userData.item = 'soot'; powder.add(m); }
    });
    if (mess.soot) world.items.soot = { id: 'soot', name: 'سواد الحريقة', actions: [{ id: 'clsoot', fx: 1, label: mess.sm ? `امسح السواد وهوّي ${Z.n} 🧽` : 'امسح السواد 🧽' }], spots: [{ ax: Z.ap[0], az: Z.ap[1] }], x: Z.wall ? Z.wall[0] : Z.c[0], z: Z.wall ? Z.wall[1] : Z.c[2], ry: 0 };
    else delete world.items.soot;
    if ((mess.pw || []).length) world.items.powder = { id: 'powder', name: 'بودرة الطفاية على الأرض', actions: [{ id: 'clpow', fx: 1, label: 'كنّس البودرة 🧹' }], spots: [{ ax: Z.ap[0] + .3, az: Z.ap[1] }], x: mess.pw[0][0], z: mess.pw[0][1], ry: 0 };
    else delete world.items.powder;
    if ((mess.wt || []).length) { const [x, z] = mess.wt[0]; world.items.fxwater = { id: 'fxwater', name: 'مية على الأرض 💧', actions: [{ id: 'clwat', fx: 1, label: 'امسح المية 🧽' }], spots: [{ ax: Z.ap[0], az: Z.ap[1] }], x, z, ry: 0 }; }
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
  let run = null;         // بيانات الحريقة المشتركة (fire/run/id): مين ماسك طفاية، الرش، المية، المطافي…
  let holding = -1;       // الطفاية اللي في إيدي
  let bucket = 0;         // الجردل اللي في إيدي: 0 مفيش، 1 فاضي، 2 مليان
  let spraying = false, sprayT = 0, sprayStart = 0, used = [0, 0], sprayK = -1;
  let rfSeen = {}, busy = 0; // busy: بملا الجردل / بملا الطفاية / بشتري
  const held = new Map(); // شخصية -> { g, key } اللي في إيدها
  const parts = [];       // دخان وبودرة ومية طايرين

  let runUnsub = null;
  function start(cur) {
    stop();
    const sp0 = cur.sp || 0, Z = ZONES[cur.zone] || ZONES.kitchen;
    F = { id: cur.id, zn: cur.zone || 'kitchen', cause: cur.cause, oil: !!cur.oil, el: !!SPOTS[sp0].el, Z, zi: zIdx(cur.zone || 'kitchen'), s: SPOTS.map((_, i) => ({ I: i === sp0 ? .35 : 0, C: i === sp0 ? 1 : 0 })), pubT: 0, host: false, maxI: .35, sprayed: {}, rk: {}, rn: {}, out: {}, burnT: SPOTS.map(() => 0), bt: {}, mx: SPOTS.map((_, i) => i === sp0 ? .35 : 0), lastSpray: SPOTS.map(() => 0), wSeen: {}, wet: [], threw: {}, win: false, said: 0, caught: { [sp0]: 1 }, t0: cur.t0 || now(), fx: SPOTS.map(() => null) };
    run = null; runUnsub = net.on(`fire/run/${cur.id}`, v => { run = v || {}; });
    const g = new THREE.Group(); scene.add(g); F.g = g;
    F.fx = SPOTS.map((sp, si) => {
      if (sp.zn !== F.zn) return null;
      const fl = [], em = [];
      for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(flameMat.clone()); s.userData.ph = Math.random() * 10; s.userData.ox = (Math.random() - .5) * sp.r * 1.6; s.userData.oz = (Math.random() - .5) * sp.r; s.renderOrder = 5; s.visible = false; g.add(s); fl.push(s); }
      for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(emberMat.clone()); s.userData.ph = Math.random() * 10; s.visible = false; g.add(s); em.push(s); }
      return { fl, em, smokeT: 0 };
    });
    // دخان فوق في سقف المطبخ بيتقل مع النار
    F.haze = [];
    for (let i = 0; i < 9; i++) { const m = new THREE.SpriteMaterial({ map: softTex, color: '#2b2622', transparent: true, depthWrite: false, opacity: 0 }); const s = new THREE.Sprite(m); s.position.set(Z.c[0] + ((i % 3) - 1) * 2.0 + Math.random() * .6, 2.35 + Math.random() * .2, Z.c[2] + (Math.floor(i / 3) - 1) * 1.6 + Math.random() * .6); s.scale.setScalar(2.8 + Math.random()); g.add(s); F.haze.push(s); }
    world.items.fire = { id: 'fire', name: `الحريقة 🔥 (${Z.n})`, actions: [], spots: [{ ax: Z.ap[0], az: Z.ap[1] }], x: SPOTS[sp0].x, z: SPOTS[sp0].z, ry: 0 };
    // مكان الدوس على النار: علبة حوالين كل حتة ممكن تولّع في المكان ده
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; F.zi.forEach(i => { const S = SPOTS[i]; x0 = Math.min(x0, S.x - S.r); x1 = Math.max(x1, S.x + S.r); z0 = Math.min(z0, S.z - S.r); z1 = Math.max(z1, S.z + S.r); });
    F.hit = new THREE.Mesh(new THREE.BoxGeometry(Math.max(.6, x1 - x0), 1.8, Math.max(.6, z1 - z0)), new THREE.MeshBasicMaterial({ visible: false })); F.hit.position.set((x0 + x1) / 2, 1.1, (z0 + z1) / 2); F.hit.userData.item = 'fire'; scene.add(F.hit); world.pickables.push(F.hit);
    if (navigator.vibrate) try { navigator.vibrate([200, 100, 200]); } catch { }
    sfx('smokeAlarm');
    const why = { pot: 'الأكل اللي اتساب على البوتاجاز ولّع', oil: 'زيت القلي سخن زيادة وولّع', candle: SPOTS[sp0].zn === 'bed' ? 'الشمعة مسكت في الستارة' : 'الشمعة وقعت على مفرش السفرة', strip: 'المشترك سخن من كتر الأحمال وولّع', washer: 'الغسالة القديمة سخنت وولّعت', test: 'حريقة' }[cur.cause] || 'حريقة';
    toast(`🔥 حريقة في ${Z.n}! ${why}. ${F.oil ? 'متحطوش مية على الزيت! غطّوا الحلة أو هاتوا الطفاية 🧯' : F.el ? 'اقفلوا سكينة الكهربا الأول وهاتوا الطفاية 🧯' : 'هاتوا الطفاية من على الحيطة 🧯'}`, 5500);
    used = [0, 0]; rfSeen = {}; busy = 0; acts();
  }
  function stop() {
    runUnsub && runUnsub(); runUnsub = null; run = null;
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
  const fe = () => (run || {}).fe || {};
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
    const gasOff = !!fe().gas, kit = F && F.zn === 'kitchen';
    world.items.gasvalve.actions = kit ? [{ id: 'gasoff', fx: 1, label: gasOff ? 'الغاز مقفول ✅' : 'اقفل محبس الغاز 🔧', disabled: gasOff }] : [{ id: 'gasx', fx: 1, label: 'الغاز مفتوح', disabled: true }];
    const it = world.items.fire; if (!it) return;
    const call = { id: 'call180', fx: 1, label: called() ? 'المطافي جاية 🚒' : 'كلّم المطافي 180 🚒', disabled: called() };
    // زيت مولّع: الغطا بيخنقها. كهربا: اقفل السكينة الأول
    const extra = [];
    if (F.oil && !fe().lid && F.s[0].I > 0) extra.push({ id: 'lid', fx: 1, label: 'غطّي الحلة بالغطا 🍳 (متحطش مية!)' });
    if (F.el && !fe().pw) extra.push({ id: 'cutpw', fx: 1, label: 'اقفل سكينة الكهربا ⚡' });
    if (holding >= 0 && extEmpty(holding)) it.actions = [{ id: 'extrefill', fx: 1, label: `الطفاية خلصت، املاها (${REFILL} ج) 🔄` }, { id: 'extbuy', fx: 1, label: `اشتري طفاية جديدة من المحل (${NEWEXT} ج) 🏪` }, ...extra, { id: 'bkfill', fx: 1, label: 'هات جردل مية من الحوض 🪣' }, call];
    else if (holding >= 0) it.actions = [{ id: 'aim', fx: 1, label: 'قرّب وصوّب عليها 🧯' }, ...extra, call];
    else if (bucket === 2) it.actions = [{ id: 'bkthrow', fx: 1, label: 'ارمي المية على النار 🪣' }, ...extra, call];
    else if (bucket === 1) it.actions = [{ id: 'bkfill', fx: 1, label: 'املا الجردل تاني من الحوض 🪣' }, ...extra, call];
    else {
      const anyFull = EXT.some((_, i) => !extEmpty(i) && !Object.values(h).includes(i + 1));
      it.actions = [{ id: 'goext', fx: 1, label: anyFull ? 'هات الطفاية بسرعة 🧯' : `الطفايات فاضية 😬 املا واحدة (${REFILL} ج)` }, ...extra, { id: 'bkfill', fx: 1, label: 'املا جردل مية من الحوض 🪣' }, call];
      if (kit) it.actions.push({ id: 'gasoff', fx: 1, label: 'اقفل محبس الغاز 🔧', disabled: gasOff });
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
    // الغسالة القديمة: بتسخن وتطلّع شرار بعد غسلات كتير لحد ما تتصلّح
    if (item.id === 'washer') {
      const W = wear.washer || {}, out = [];
      if (W.sp && !W.off) out.push({ id: 'washunplug', fx: 1, label: 'افصل فيشة الغسالة فورًا 🔌' });
      if (W.off || (W.n || 0) >= WASH_OLD - 1) out.push({ id: 'washfix', fx: 1, label: `${W.off ? 'الغسالة مفصولة، صلّحها' : 'الغسالة قديمة وبتسخن، صلّحها'} (${WASH_FIX} ج) 🔧` });
      if (out.length) return [...out, ...item.actions.map(a => (W.off ? { ...a, disabled: true } : a))];
    }
    return item.actions;
  }
  function blocked(item, action) {
    if (item && item.id === 'washer' && !(action && action.fx) && !burnt('washer') && (wear.washer || {}).off) { toast('الغسالة مفصولة عشان كانت بتسخن 🔌 صلّحها الأول 🔧', 2400); return true; }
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
    if (hazAct(id, item)) return;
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
    if (id === 'lid') {
      const Z = ZONES.kitchen;
      return ctx.walkTo(Z.ap[0], Z.ap[1], () => {
        if (!F) return; m.face(SPOTS[0].x, SPOTS[0].z); m.act('switch'); m._tch = { x: SPOTS[0].x, y: 1.12, z: SPOTS[0].z }; sfx('latch', { at: SPOTS[0] }); setTimeout(() => { if (m.mode === 'switch' && !spraying) ctx.goIdle(); }, 900);
        net.set(`fire/run/${F.id}/fe/lid`, now()); toast('غطّيت الحلة 🍳 النار اتخنقت من غير هوا', 2500); ctx.publish({});
      });
    }
    if (id === 'cutpw') {
      // من لوحة الكهربا اللي برّه بإيده (نسخة 221): البيت كله بيضلّم بجد، والقاطع بيترفع بعد ما النار تطفي
      return ctx.power().cut(() => {
        if (!F) return; net.set(`fire/run/${F.id}/fe/pw`, true);
        toast('قفلت سكينة الكهربا ⚡ دلوقتي الطفاية والمية يطفّوها من غير خطر', 3000);
      });
    }
    if (id === 'gasoff') {
      ctx.walkTo(VALVE.sx, VALVE.sz, () => { m.face(VALVE.x, VALVE.z); m.mode = 'fix'; sfx('latch', { at: VALVE }); setTimeout(() => { if (m.mode === 'fix') ctx.goIdle(); }, 1200); net.set(`fire/run/${F.id}/fe/gas`, true); toast('قفلت محبس الغاز 🔧 النار مش هتكبر بسرعة', 2500); ctx.publish({}); });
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
      net.set(`fire/run/${F.id}/fe/h/${uid()}`, i + 1);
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
    if (F) net.set(`fire/run/${F.id}/fe/h/${uid()}`, null);
    holding = -1; acts();
  }
  function markFull(i) {
    used[i] = 0; net.set(`fire/run/${F.id}/fe/u/${i}`, 0); const t = now(); rfSeen[i] = t; net.set(`fire/run/${F.id}/fe/rf/${i}`, t);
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
        if (holding !== i) { if (holding >= 0) drop(false); holding = i; net.set(`fire/run/${F.id}/fe/h/${uid()}`, i + 1); }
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
      holding = i; net.set(`fire/run/${F.id}/fe/h/${uid()}`, i + 1);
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
  function pubBucket() { if (F) net.set(`fire/run/${F.id}/fe/b/${uid()}`, bucket || null); acts(); }
  function dropBucket(quiet) { bucket = 0; if (F) net.set(`fire/run/${F.id}/fe/b/${uid()}`, null); if (!quiet) toast('سبت الجردل 🪣', 1200); acts(); }
  function throwWater() {
    if (!F || bucket !== 2 || busy) return;
    const m = ctx.me(), k = aimSpot(m, THROW);
    if (k < 0) return toast('قرّب من النار أكتر عشان المية توصل 🪣', 1800);
    const S = SPOTS[k];
    if (S.el && !fe().pw) { toast('مية على كهربا! ⚡ ممكن تتكهرب. اقفل السكينة الأول أو استخدم الطفاية', 3200); sfx('fail'); return; }
    if (k === 0 && F.oil && !fe().lid && F.s[0].I > 0) toast('😱 المية على الزيت المولّع فرقعت النار وكبّرتها! غطّي الحلة بالغطا أو استخدم الطفاية', 3500);
    m.face(S.x, S.z); m.mode = 'hand';
    setTimeout(() => { if (m.mode === 'hand' && !spraying) ctx.goIdle(); }, 700);
    sfx('splash', { at: { x: S.x, z: S.z }, vol: 1.2 });
    net.set(`fire/run/${F.id}/fe/w/${uid()}`, { k, t: now() });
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
    const r = await net.tx(`fire/run/${F.id}/fe/call`, cur => cur ? undefined : { t, by: uid(), auto: auto ? 1 : 0 });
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
    const c = new ctx.Character({ g: 'm', look: { model: 'rb_m_4', outfit: 'fireman' } });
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
    B = { t: call.t, auto: !!call.auto, arr: call.auto ? ARR_AUTO : ARR, ph: 'drive', c, helm, noz, tank, truck, hose: null, hoseM, trail: [], hoseT: 0, sirenT: 0, x: -45, waterT: 0 };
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
    const c = B.c, rx = -Math.cos(c.yaw), rz = Math.sin(c.yaw), bx = -Math.sin(c.yaw), bz = -Math.cos(c.yaw);
    // الخرطوم ماشي على الأرض جنبه اليمين، وطالع تحت دراعه للفوهة (مش من بين رجليه)
    const at = (r, b, y) => new THREE.Vector3(c.pos.x + rx * r + bx * b, y, c.pos.z + rz * r + bz * b);
    while (pts.length > 1 && Math.hypot(pts[pts.length - 1].x - c.pos.x, pts[pts.length - 1].z - c.pos.z) < .75) pts.pop();
    if (B.ph === 'spray' && B.noz.visible && B.tail) { pts.push(at(.4, .55, .06), at(.38, .25, .45), at(.36, .02, .86)); pts.push(B.tail.clone()); }
    else pts.push(at(.36, .45, .06), at(.34, .2, .5), at(.3, .02, .82));
    if (pts.length < 2) return;
    const curve = new THREE.CatmullRomCurve3(pts);
    const gp = curve.getPoint.bind(curve); curve.getPoint = (t, o) => { const p = gp(t, o); if (p.y < .045) p.y = .045; return p; };   // ميغطسش تحت الأرض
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
        const FMS = (F ? F.Z : ZONES.kitchen).fm; B.fm = FMS;
        const p = fmPath(FM_START[0], FM_START[1], FMS[0], FMS[1]) || [[FM_START[0], FM_START[1]], [-4, 7.6], [-4, 5.2], [0, 3.6], FMS];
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
      if (B.ph === 'walk' && (now() - B.wt > 25000 || (c.mode !== 'walk' && !c.path.length))) { c.path = []; c.place(B.fm[0], B.fm[1], Math.PI / 2); B.ph = 'spray'; B.st = now(); }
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
          const F = new THREE.Vector3(Math.sin(c.yaw), 0, Math.cos(c.yaw)), dn = new THREE.Vector3(0, -1, 0);
          c.grab('R', c.root.localToWorld(_p.set(-.02, 1.07, .3)), new THREE.Vector3().copy(F).multiplyScalar(.4).addScaledVector(r, -.9), dn, _s.copy(r).add(_v.set(0, -1, 0)), .85);
          c.grab('L', c.root.localToWorld(_p.set(.0, 1.04, .5)), new THREE.Vector3().copy(F).multiplyScalar(.4).addScaledVector(r, .9), new THREE.Vector3(0, 1, 0), _s.copy(r).negate().add(_v.set(0, -1, 0)), .85);
          // الفوهة جوه الكفّين نفسهم، والمية بتطلع من طرفها (نسخة 152)
          const A = new THREE.Vector3(), Z = new THREE.Vector3(), q = new THREE.Quaternion();
          if (c.palm && c.palm('R', A, q) && c.palm('L', Z, q)) {
            const d = Z.clone().sub(A).normalize(), mid = A.clone().add(Z).multiplyScalar(.5).addScaledVector(d, .05);
            B.noz.position.copy(c.root.worldToLocal(mid.clone())); B.noz.quaternion.copy(c.root.getWorldQuaternion(q).invert()).multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d));
            B.tip = mid.clone().addScaledVector(d, .2); B.tail = mid.clone().addScaledVector(d, -.2);
          }
        }
        // أنبوبة الهوا لازقة في ضهره وبتميل معاه
        const sp = c._bp && c.model && c.rb ? [c._bp('Spine2'), c._bp('Spine')] : null;
        if (sp && sp[0]) {
          const u = sp[0].clone().sub(sp[1]).normalize(), bk = new THREE.Vector3(-Math.sin(c.yaw), 0, -Math.cos(c.yaw)); bk.addScaledVector(u, -bk.dot(u)).normalize();
          const q = new THREE.Quaternion();
          B.tank.position.copy(c.root.worldToLocal(sp[0].clone().addScaledVector(u, -.06).addScaledVector(bk, .235))); B.tank.quaternion.copy(c.root.getWorldQuaternion(q).invert()).multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), u));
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
    const ox = B.tip ? B.tip.x : c.pos.x + fw.x * .6, oz = B.tip ? B.tip.z : c.pos.z + fw.z * .6, oy = B.tip ? B.tip.y : 1.02;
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
    const done = () => { net.set('firemess/bt/' + id, null); if (id === 'washer') net.set('fire/wear/washer', null); if (id === 'strip' && fresh) net.set('fire/strip/safe', true); ctx.reward({ xp: 10 }, fresh ? (f ? `${nm} الجديدة اتركّبت ✨` : `${nm} الجديد اتركّب ✨`) : (f ? `${nm} اتصلّحت وبقت زي الفل 🔧✨` : `${nm} اتصلّح وبقى زي الفل 🔧✨`)); };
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
    if (F) net.set(`fire/run/${F.id}/fe/sp/${uid()}`, v ? { k: sprayK, t: now() } : null);
    if (!v && holding >= 0 && F) net.set(`fire/run/${F.id}/fe/u/${holding}`, +used[holding].toFixed(1));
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
      if (S.el && !f.pw) return;
      if (w.k === 0 && F.oil && !f.lid && s.I > 0) { s.I = Math.min(1.2, s.I + .35); F.flare = t; SPOTS[0].nb.forEach(j => { const n = F.s[j]; if (n.I === 0) { n.I = .2; n.C = 1; } }); return; }
      if (s.I > 0) { s.I = Math.max(0, s.I - .5); if (s.I === 0) s.C = Math.max(0, s.C - .3); } else s.C = Math.max(0, s.C - .75);
      S.nb.forEach(j => { const n = F.s[j]; if (n.I > 0) n.I = Math.max(0, n.I - .12); });
      F.lastSpray[w.k] = t; F.threw[u] = 1; F.sprayed[u] = 1;
      if (F.wet.length < 5) F.wet.push([+((F.zn === 'kitchen' ? 6.75 : (S.x + F.Z.ap[0]) / 2) + (Math.random() - .5) * .4).toFixed(2), +((F.zn === 'kitchen' ? S.z : (S.z + F.Z.ap[1]) / 2) + (Math.random() - .5) * .4).toFixed(2), +(.8 + Math.random() * .4).toFixed(2)]);
    });
    // راجل المطافي بالخرطوم: بيطفي بسرعة ومفيش جمر بيرجع يولّع
    if (fm) {
      const k = strongest();
      F.s.forEach((s, i) => {
        const r = (i === k ? .75 : .3) * dt;
        if (s.I > 0) s.I = Math.max(0, s.I - r); else s.C = Math.max(0, s.C - r * 1.8);
        F.lastSpray[i] = t;
      });
      if (!F.fmWet) { F.fmWet = 1; const [ax, az] = F.Z.ap, [cx, , cz] = F.Z.c; F.wet.push([+((ax + cx) / 2).toFixed(2), +((az + cz) / 2).toFixed(2), 1.4], [+(ax + .3).toFixed(2), +(az - 1.2).toFixed(2), 1.0], [+(ax + .3).toFixed(2), +(az + 1.2).toFixed(2), 1.0]); }
    }
    // الغطا خنق نار الحلة: بتطفى ومبترجعش
    if (f.lid && F.oil) { const s0 = F.s[0]; if (s0.I > 0 || s0.C > 0) { s0.I = 0; s0.C = 0; F.out[0] = t; F.rn[0] = 9; } }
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
        const g0 = F.zn === 'kitchen' ? (gas ? .35 : 1) * (i === 0 && gas && !F.oil ? 0 : 1) : SPOTS[i].el && f.pw ? .4 : 1;
        s.I = Math.min(1.2, s.I + GROW * dt * g0);
        if (s.I > .8) SPOTS[i].nb.forEach(j => { const n = F.s[j]; if (n.I === 0 && n.C === 0 && t - (F.out[j] || 0) > 30000 && Math.random() < dt * SPREAD) { n.I = .18; n.C = 1; } });
      } else if (s.C > 0 && s.I === 0) {
        // الجمر لسه سخن: بيبرد لوحده بالراحة، ولو محدش رش عليه شوية ممكن يولّع تاني (مرتين بالكتير)
        s.C = Math.max(0, s.C - dt * (gas || (SPOTS[i].el && f.pw) ? .08 : .035));
        if (!fm && s.C > .05 && t - F.lastSpray[i] > 2600 && (F.rn[i] || 0) < 2) { s.I = .32; F.rk[i] = t; F.rn[i] = (F.rn[i] || 0) + 1; }
      }
      if (was && s.I === 0 && s.C === 0) F.out[i] = t;
      if (s.I > .6) F.burnT[i] += dt;
      if (SPOTS[i].it && F.burnT[i] > 6 && world.items[SPOTS[i].it]) F.bt[SPOTS[i].it] = 1;
      F.mx[i] = Math.max(F.mx[i], s.I);
    });
    F.maxI = Math.max(F.maxI, total());
    // الجيران بيكلموا المطافي لو النار لسه والوقت قرب يخلص، ولو الوقت خلص والمطافي هنا بتخلّصها على طول
    // الجيران بيشوفوا الدخان ويكلّموا المطافي لو النار لسه بعد دقيقتين تقريبًا، ولو المطافي اتأخرت أوي بتخلّصها
    const end = F.t0 + END_AT * 1000;
    if (!f.call && t > F.t0 + AUTO_AT * 1000 && burning() && !F.autoAsk) { F.autoAsk = 1; call180(true); }
    const late = !!(f.call && t > end + 40000);
    if (late && burning()) F.s.forEach(s => { s.I = 0; s.C = 0; });
    if (!burning() && !F.win) win(fm || late);
  }
  function win(byFm) {
    F.win = true;
    const two = Object.keys(F.sprayed).length > 1;
    // سواد على الحيطة وبودرة على الأرض والرخامة، ومية مكان الجرادل والخرطوم، واللي اتحرق
    const usedExt = used.some(u => u > .5) || Object.keys(fe().u || {}).length > 0;
    const kit = F.zn === 'kitchen', [ax, az] = F.Z.ap, [cx, , cz] = F.Z.c;
    const base = kit ? [[6.9, 3.1], [7.0, 4.2], [7.0, 2.0], [6.4, 3.6]] : [[(ax + cx) / 2, (az + cz) / 2], [ax + .2, az + .7], [ax + .2, az - .7], [(ax + cx * 2) / 3, (az + cz * 2) / 3]];
    const pw = !usedExt ? [] : base.map(([x, z]) => [+(x + (Math.random() - .5) * .3).toFixed(2), +(z + (Math.random() - .5) * .3).toFixed(2), .03, +(.8 + Math.random() * .5).toFixed(2)]);
    if (usedExt && kit) pw.push([7.5, 3.1, 1.0, .55]);
    const old = mess || {};
    const bt = { ...(old.bt || {}), ...F.bt };
    const sp = SPOTS.map((_, i) => i).filter(i => F.mx[i] > .4);
    const auto = !!(fe().call && fe().call.auto), fine = auto ? FINE_AUTO : FINE;
    const res = { soot: +Math.min(1, Math.max(.35, F.maxI / 2)).toFixed(2), sm: 1, pw, wt: F.wet.slice(0, 6), sp, bt, z: F.zn };
    const lostK = Object.keys(F.bt), lost = lostK.map(k => FIX[k][0]).join(' و'), many = lostK.length > 1;
    if (byFm) {
      res.msg = { t: now(), txt: `🚒 المطافي طفت الحريقة. دفعتوا غرامة ${fine} ج${auto ? ' (الجيران هما اللي كلّموهم)' : ''}${lost ? '، و' + lost + (many ? ' اتحرقوا ومحتاجين تصليح 🔧' : FIX[lostK[0]][2] ? ' اتحرقت ومحتاجة تصليح 🔧' : ' اتحرق ومحتاج تصليح 🔧') : ''}` };
      net.set('firemess', res);
      finish(null, null, () => net.tx('eco', cur => cur ? { ...cur, coins: Math.max(0, (cur.coins || 0) - fine) } : undefined));
      return;
    }
    if (lost) res.msg = { t: now() + 1, txt: many ? `${lost} اتحرقوا 😬 دوس على كل واحد وصلّحه أو اشتري غيره 🔧` : FIX[lostK[0]][2] ? `${lost} اتحرقت 😬 دوس عليها وصلّحها أو اشتري غيرها 🔧` : `${lost} اتحرق 😬 دوس عليه وصلّحه أو اشتري غيره 🔧` };
    net.set('firemess', res);
    finish({ coins: 50 + (two ? 20 : 0), xp: 50, love: two ? 4 : 2 }, two ? `طفيتوا الحريقة مع بعض 🧯🪣 +70 ج بس ${F.Z.n} عايز تنضيف` : `طفيت الحريقة 🧯 +50 ج بس ${F.Z.n} عايز تنضيف`);
  }
  // الحريقة خلصت: واحد بس يسجّلها، والكل بيقفلها
  async function finish(rew, msg, then) {
    if (!F) return;
    const id = F.id;
    const r = await net.tx(`fire/run/${id}/done`, cur => cur ? undefined : uid());
    if (!r.committed) return;
    then && then();
    if (rew) { sfx('win'); ctx.reward(rew, msg); }
    net.tx('fire/cur', cur => cur && cur.id === id ? null : undefined);
  }

  /* ---------------- كل فريم ---------------- */
  function update(dt) {
    animParts(dt);
    brigade(dt);
    hazUpdate(dt);
    if (!F) { if (holding >= 0) drop(true); if (bucket) dropBucket(true); btn.style.display = putBtn.style.display = throwBtn.style.display = callBtn.style.display = 'none'; heldProps(); return; }
    const host = amHost(), f = fe();
    if (host) {
      if (F.net && !F.host) { F.s = F.net.map(([I, C]) => ({ I, C })); }
      F.host = true;
      hostTick(dt);
      if (F && (F.pubT -= dt) <= 0) { F.pubT = .2; net.set(`fire/run/${F.id}/fi`, { s: F.s.map(s => [+s.I.toFixed(3), +s.C.toFixed(3)]), rk: F.rk }); }
      if (!F) return;
    } else {
      F.host = false;
      const fi = (run || {}).fi;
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
        if (tgt !== sprayK) { sprayK = tgt; net.set(`fire/run/${F.id}/fe/sp/${uid()}`, { k: sprayK, t: now() }); }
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
    const sig = JSON.stringify([f.h, f.gas, holding, bucket, !!F, used.map((_, i) => extEmpty(i)), !!f.call, !!f.pw, !!f.lid]);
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
      const S = SPOTS[i], fx = F.fx[i], I = s.I; if (!fx) return; tot += I;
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
    ctx.fireLight.position.set(F.Z.c[0], F.Z.c[1], F.Z.c[2]);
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
          // اليمين قافلة على مسكة الطفاية، والشمال ماسكة الخرطوم
          const F = new THREE.Vector3(Math.sin(c.yaw), 0, Math.cos(c.yaw));
          c.grab('R', g.localToWorld(_p.set(0, .565, .02)), new THREE.Vector3().copy(F).multiplyScalar(.7).addScaledVector(r, -.7), new THREE.Vector3(0, -1, 0), _s.copy(r).add(_v.set(0, -1, 0)), .85);
          c.grab('L', g.localToWorld(_p.set(.1, .32, .12)), new THREE.Vector3().copy(F).multiplyScalar(.5).addScaledVector(r, .85), new THREE.Vector3(0, -.5, 0).addScaledVector(F, -.6), _s.copy(r).negate().add(_v.set(0, -1, 0)), .8);
        }
      } else {
        // الجردل قدامه بإيديه الاتنين، ولما يرمي بيتقلب لقدام
        const thr = c.mode === 'hand';
        g.position.set(0, thr ? .95 : .62, thr ? .5 : .36); g.rotation.set(thr ? -1.1 : 0, 0, 0);
        if (!thr && c.grab && c.rb && c.model) {
          // شايله من الإيد بتاعته جنبه، وتقيل فجسمه مايل الناحية التانية (نسخة 151)
          const full = key === 'b2', r = new THREE.Vector3(-Math.cos(c.yaw), 0, Math.sin(c.yaw)), F = new THREE.Vector3(Math.sin(c.yaw), 0, Math.cos(c.yaw)), wk = c.mode === 'walk' ? Math.sin((c.t || 0) * 7) : 0;
          if (full) { c.lean('Bip01_Spine1', r.clone().negate(), .1); c.root.updateMatrixWorld(true); }
          const P = c.model.getObjectByName('Bip01_R_UpperArm').getWorldPosition(new THREE.Vector3()).addScaledVector(r, .12).addScaledVector(F, .03 + wk * .05); P.y -= c.g === 'f' ? .53 : .57;
          c.grab('R', P, new THREE.Vector3(0, -1, 0), r.clone().negate(), r.clone().multiplyScalar(.6).addScaledVector(F, -.8), .95);
          const q = new THREE.Vector3(); if (!c.palm('R', q)) q.copy(P); c.root.worldToLocal(q);
          g.position.set(q.x, q.y - .43, q.z); g.rotation.set(wk * .08, Math.PI / 2, 0);
        } else if (c.armIK && c.model) {
          const r = _w.set(-Math.cos(c.yaw), 0, Math.sin(c.yaw)), y = thr ? 1.25 : .95, z = thr ? .55 : .36;
          // الكفين على جناب الجردل نفسه
          const F = new THREE.Vector3(Math.sin(c.yaw), 0, Math.cos(c.yaw)); g.updateMatrixWorld(true);
          for (const [sd, sg] of [['R', -1], ['L', 1]]) c.grab(sd, g.localToWorld(_p.set(sg * .142, .2, 0)), new THREE.Vector3().copy(F).add(_v.set(0, thr ? .5 : -.1, 0)), new THREE.Vector3().copy(r).multiplyScalar(sg), _s.copy(r).multiplyScalar(-sg).add(_v.set(0, -1, 0)), .2);
        }
      }
    });
  }

  // سطر صغير تحت شريط الحريقة: المطافي فين، وإيه الحل
  function note() {
    if (!F || F.win) return '';
    if (called()) return B && B.ph === 'spray' ? '🚒 المطافي بتطفي النار' : B && B.ph === 'walk' ? '🚒 راجل المطافي داخل بالخرطوم' : '🚒 المطافي في السكة';
    if (F.el && !fe().pw) return '⚡ حريقة كهربا: اقفلوا السكينة الأول، المية مش هتطفيها';
    if (F.oil && !fe().lid && F.s[0].I > 0) return '🍳 زيت مولّع: غطّوا الحلة أو استخدموا الطفاية، المية بتكبّرها';
    if (EXT.every((_, i) => extEmpty(i))) return 'الطفايات خلصت؟ 🪣 جردل مية من الحوض أو 🚒 كلّموا المطافي 180';
    if (now() - F.t0 > (AUTO_AT - 35) * 1000) return 'لو النار مطفتش الجيران هيكلموا المطافي 🚒';
    return '';
  }

  /* ================= الأسباب الحقيقية (نسخة 146) =================
     مفيش حريقة لوحدها. جهاز واحد (أول واحد في البيت) بيراقب الحاجات المتسابة:
     الحلة المحروقة، الشمعة اللي محدش جنبها، المشترك اللي عليه أحمال، والغسالة القديمة.
     كل واحدة بتدّي تحذير الأول (fire/warn)، ولو محدش لحقها بتولّع (fire/cur). */
  const FAST = ctx.fast ? .1 : 1;
  let pot = null, cand = {}, strip = {}, wear = {}, warns = {}, ps = null, ac = null;
  const asleep = c => !c || ['sleep', 'nap', 'lie'].includes(c.mode);

  // 🕯️ الشمعتين: واحدة على السفرة وواحدة على شباك أوضة النوم جنب الستارة
  const candles = {};
  Object.entries(CANDLES).forEach(([id, C]) => {
    const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .015, 16), M('#c9a227', { metalness: .7, roughness: .3 })); plate.position.y = .008; g.add(plate);
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(.03, .032, .13, 14), M('#fff4dc', { roughness: .7 })); wax.position.y = .08; g.add(wax);
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .02, 4), M('#222')); wick.position.y = .155; g.add(wick);
    const fl = new THREE.Sprite(flameMat.clone()); fl.position.y = .19; fl.scale.set(.045, .08, 1); fl.renderOrder = 5; g.add(fl);
    const glow = new THREE.Sprite(emberMat.clone()); glow.material.color.set('#ffb347'); glow.material.opacity = .35; glow.position.y = .19; glow.scale.setScalar(.22); g.add(glow);
    g.position.set(C.x, C.y, C.z); (world.root || scene).add(g);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.item = id; world.pickables.push(o); } });
    const ap = id === 'candleT' ? [2.45, 3.24] : [-7.05, -4.0];
    world.items[id] = { id, name: `${C.nm} 🕯️`, actions: [], spots: [{ ax: ap[0], az: ap[1] }], x: C.x, z: C.z, ry: 0, dyn: true, obj: g };
    candles[id] = { g, fl, glow, ap };
  });
  function candLook() {
    Object.entries(candles).forEach(([id, c]) => {
      const on = !!(cand[id] && cand[id].on);
      c.fl.visible = c.glow.visible = on;
      world.items[id].actions = on ? [{ id: 'candoff', fx: 1, label: 'اطفي الشمعة 💨' }] : [{ id: 'candon', fx: 1, label: id === 'candleB' ? 'ولّع الشمعة 🕯️ (متسيبهاش جنب الستارة)' : 'ولّع الشمعة 🕯️' }];
    });
  }

  // 🔌 المشترك اللي ورا التلفزيون: التلفزيون والبلايستيشن والتكييف متوصّلين فيه
  const stripG = new THREE.Group();
  { const body = new THREE.Mesh(new THREE.BoxGeometry(.34, .05, .08), M('#f2f2ee', { roughness: .5 })); body.position.y = .025; stripG.add(body);
    for (let i = 0; i < 4; i++) { const h = new THREE.Mesh(new THREE.BoxGeometry(.04, .006, .03), M('#333')); h.position.set(-.12 + i * .07, .052, 0); stripG.add(h); }
    const sw = new THREE.Mesh(new THREE.BoxGeometry(.03, .02, .04), new THREE.MeshStandardMaterial({ color: '#e33', emissive: '#a00', emissiveIntensity: .6 })); sw.position.set(.155, .055, 0); stripG.add(sw);
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .55, 6), M('#ddd')); cab.rotation.z = Math.PI / 2; cab.position.set(-.45, .01, 0); stripG.add(cab); }
  stripG.position.set(STRIP.x, 0, STRIP.z); (world.root || scene).add(stripG);
  stripG.traverse(o => { if (o.isMesh) { o.userData.item = 'strip'; world.pickables.push(o); } });
  world.items.strip = { id: 'strip', name: 'المشترك 🔌', actions: [], spots: [{ ax: -6.85, az: 2.25 }], x: STRIP.x, z: STRIP.z, ry: 0, dyn: true, obj: stripG };
  const tvOn = () => !!(ctx.tvOn && ctx.tvOn());
  const acOnStrip = () => !!(ac && ac.on && world.items.ac && now() - (ac.t0 || 0) < 2 * 3600e3) && !strip.acWall;
  const psOn = () => !!(ps && ps.on);
  const stripLoad = () => (tvOn() ? 1 : 0) + (psOn() ? 1 : 0) + (acOnStrip() ? 1 : 0);
  const overloaded = () => !strip.safe && (stripLoad() >= 3 || (acOnStrip() && stripLoad() >= 2));
  let stripSig = '';
  function stripLook() {
    const on = [tvOn() && 'التلفزيون', psOn() && 'البلايستيشن', acOnStrip() && 'التكييف'].filter(Boolean);
    const sig = JSON.stringify([on, strip, !!world.items.ac]); if (sig === stripSig) return; stripSig = sig;
    const a = [{ id: 'stripx', fx: 1, label: on.length ? `متوصّل فيه: ${on.join(' و')}${overloaded() ? ' ⚠️ حمل زيادة' : ''}` : 'مفيش حاجة شغالة عليه', disabled: true }];
    if (world.items.ac && !strip.acWall) a.push({ id: 'acwall', fx: 1, label: 'وصّل التكييف في فيشة الحيطة لوحده 🔌' });
    if (tvOn() && overloaded()) a.push({ id: 'tvoff', fx: 1, label: 'اطفي التلفزيون 📺' });
    a.push(strip.safe ? { id: 'stripx', fx: 1, label: 'مشترك بفيوز وحماية ✅', disabled: true } : { id: 'stripnew', fx: 1, label: `اشتري مشترك بفيوز وحماية (${STRIP_NEW} ج) 🛒` });
    world.items.strip.actions = a;
  }

  // 🔔 كاشفات الدخان في السقف: لمبة حمرا بترمش وبتصفّر لما فيه دخان
  // البيت معمول من غير سقف، فكانت بتبان أقراص بيضا طايرة في الهوا: بقت على الحيطة من فوق (نسخة 167)
  const DET = [[7.9, 1.2, 'z', 8, -1], [-7.9, 4.3, 'z', -8, 1], [-2.4, -5.9, 'x', -6, 1], [-.45, -5.9, 'x', -6, 1]];
  const ledMat = new THREE.MeshBasicMaterial({ color: '#3a0b0b' });
  DET.forEach(([x, z, ax, at, dir]) => {
    const g = new THREE.Group();
    const d = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, .035, 18), M('#f4f4f0', { roughness: .6 })); g.add(d);
    const led = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), ledMat); led.position.set(.05, -.02, 0); g.add(led);
    g.position.set(x, 2.32, z); if (ax === 'x') g.rotation.x = -dir * Math.PI / 2; else g.rotation.z = dir * Math.PI / 2; (world.root || scene).add(g);
    const w = world.walls.find(w => w.ax === ax && w.pos === at); if (w) w.kids.push(g);   // بتختفي مع الحيطة لما تتقص
  });

  // التحذير: كل الأجهزة بتشوفه (توست + دخان خفيف أو شرار في مكانه + الكاشف بيصفّر)
  const WARN_AT = {
    pot: { x: 7.5, y: 1.05, z: 3.1, sm: 1 }, candleT: { x: CANDLES.candleT.x, y: .95, z: CANDLES.candleT.z, sm: 1 }, candleB: { x: CANDLES.candleB.x, y: 1.15, z: CANDLES.candleB.z, sm: 1 },
    strip: { x: STRIP.x, y: .1, z: STRIP.z, sp: 1 }, washer: { x: 2.5, y: .9, z: -3.5, sp: 1, sm: 1 },
  };
  const warnSeen = {};
  let beepT = 0, wfxT = 0;
  function showWarns() {
    Object.entries(warns).forEach(([k, w]) => {
      if (!w || !(w.t > (warnSeen[k] || 0))) return;
      warnSeen[k] = w.t;
      if (now() - w.t < 30000 && ctx.place() === 'home') { toast(w.txt, 6000); sfx(WARN_AT[k] && WARN_AT[k].sp ? 'power' : 'smokeAlarm', { at: WARN_AT[k], vol: .8 }); if (navigator.vibrate) try { navigator.vibrate(120); } catch { } }
    });
  }
  async function warn(k, txt) { await net.set(`fire/warn/${k}`, { t: now(), txt }); }
  function unwarn(k) { net.set(`fire/warn/${k}`, null); }

  let igniting = 0;
  async function ignite(zone, cause, sp, oil, then) {
    if (igniting || F) return;
    igniting = 1;
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const r = await net.tx('fire/cur', c => c ? undefined : { id, zone, cause, sp, oil: oil ? 1 : 0, t0: now() });
    igniting = 0;
    if (!r.committed) return;
    net.set('fire/warn', null); over = 0; Object.keys(ua).forEach(k => (ua[k] = 0));
    then && then();
  }

  // المراقبة (جهاز واحد بس، كل ثانية، ولما مفيش حريقة)
  let hazT = performance.now(), over = 0;
  const ua = {}; // الشمعة بقالها قد إيه محدش صاحي جنبها
  function hazTick(step) {
    const t = now(), P = players(); if (!P.length) return;
    const near = (x, z, r, room) => P.some(p => !asleep(p.c) && Math.hypot(p.c.pos.x - x, p.c.pos.z - z) < r && (!room || roomOf(p.c.pos.x, p.c.pos.z) === room));
    // 1) الأكل اتحرق على البوتاجاز ومحدش شاله
    if (pot && t >= pot.burn) {
      const oil = OIL.includes(pot.dish), w = warns.pot;
      if (!w) warn('pot', oil ? '💨 ريحة زيت محروق ودخان من المطبخ! الطاسة لسه على النار من بدري، الحقوها (ارموها) قبل ما الزيت يولّع' : '💨 ريحة شياط ودخان من المطبخ! الأكل اتحرق على البوتاجاز، الحقوه (ارموه) قبل ما يولّع');
      else if (t - w.t > (oil ? OIL_FIRE : POT_FIRE) * 1000 * FAST) return ignite('kitchen', oil ? 'oil' : 'pot', 0, oil, () => net.set('kitchen/pot', null));
    } else if (warns.pot) unwarn('pot');
    // 2) الشمعة: والعة ومحدش صاحي في نفس الأوضة جنبها
    for (const [id, C] of Object.entries(CANDLES)) {
      const c = cand[id];
      if (!c || !c.on) { ua[id] = 0; if (warns[id]) unwarn(id); continue; }
      if (t - (c.t || t) > CAND_LIFE * 1000 * FAST) { ua[id] = 0; net.set(`fire/cand/${id}`, null); if (warns[id]) unwarn(id); continue; } // خلصت لوحدها
      if (near(C.x, C.z, 5, C.room)) { ua[id] = 0; if (warns[id]) unwarn(id); continue; }
      ua[id] = (ua[id] || 0) + step;
      if (ua[id] > C.warn * FAST && !warns[id]) warn(id, id === 'candleB' ? '💨 ريحة قماش بيسخن في أوضة النوم! الشمعة اللي على الشباك والعة جنب الستارة ومحدش جنبها، اطفوها' : '🕯️ شمعة السفرة والعة ومحدش جنبها والشمع بينقط على المفرش! اطفوها');
      if (ua[id] > C.fire * FAST) return ignite(C.zn, 'candle', C.sp, false, () => net.set(`fire/cand/${id}`, null));
    }
    // 3) المشترك عليه أحمال كتير (التكييف مع التلفزيون أو البلايستيشن)
    if (overloaded()) {
      over += step;
      if (over > STRIP_WARN * FAST && !warns.strip) warn('strip', '⚡ المشترك اللي ورا التلفزيون سخن وبيطلّع شرار وريحة بلاستيك! عليه أحمال كتير، اطفوا حاجة أو وصّلوا التكييف في الحيطة');
      if (over > STRIP_FIRE * FAST) return ignite('living', 'strip', 12, false, () => { over = 0; if (tvOn()) ctx.setTV && ctx.setTV(false); });
    } else { over = Math.max(0, over - step * 2); if (warns.strip && over < STRIP_WARN * FAST * .5) unwarn('strip'); }
    // 4) الغسالة القديمة بتسخن وتطلّع شرار
    const W = wear.washer || {};
    if (W.sp && !W.off) {
      if (!warns.washer) warn('washer', '⚡ ريحة بلاستيك محروق وشرار من الغسالة في الحمام! الغسالة قديمة وبتسخن، افصلوا الفيشة بسرعة');
      else if (t - warns.washer.t > WASH_FIRE * 1000 * FAST) return ignite('bath', 'washer', 15, false, () => net.set('fire/wear/washer', { n: W.n || 0, off: 1 }));
    } else if (warns.washer) unwarn('washer');
  }
  // كل فريم عند الكل: دخان التحذير والشرار والكاشف، والمراقبة عند جهاز واحد
  function hazUpdate(dt) {
    // بالوقت الحقيقي (مش بالفريمات، عشان الموبايل البطيء ميأخرش الشمعة)
    const pn = performance.now();
    if (pn - hazT >= 1000) { const step = Math.min(5, (pn - hazT) / 1000); hazT = pn; if (ctx.place() === 'home' && !F && amHost()) hazTick(step); }
    // الحريقة خلصت بس محدش قفلها (الجهاز اللي خلّصها قفل مثلًا)
    if (F && run && run.done && amHost()) net.tx('fire/cur', c => c && c.id === F.id ? null : undefined);
    stripLook();
    const ks = Object.keys(warns).filter(k => warns[k]);
    const smoky = ks.some(k => WARN_AT[k] && WARN_AT[k].sm) || (F && burning());
    ledMat.color.set(smoky && Math.floor(performance.now() / 300) % 2 ? '#ff2020' : '#3a0b0b');
    if (!ks.length || ctx.place() !== 'home') return;
    if ((wfxT -= dt) <= 0) {
      wfxT = .45;
      ks.forEach(k => {
        const A = WARN_AT[k]; if (!A) return;
        if (A.sm) puff(A.x + (Math.random() - .5) * .2, A.y + .2, A.z + (Math.random() - .5) * .2, '#9a948c', .32, .45);
        if (A.sp && Math.random() < .7) for (let n = 0; n < 4; n++) sparkPuff(A.x, A.y + .05, A.z);
      });
    }
    if (smoky && !F && (beepT -= dt) <= 0) {
      beepT = 4;
      const A = WARN_AT[ks.find(k => WARN_AT[k] && WARN_AT[k].sm)] || WARN_AT[ks[0]];
      if (A) sfx('smokeAlarm', { at: A, vol: .55, far: 16 });
    }
  }
  function sparkPuff(x, y, z) {
    if (parts.length > 220) return;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: '#ffd24a', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 1 }));
    s.position.set(x, y, z); s.scale.setScalar(.04); scene.add(s);
    parts.push({ s, vx: (Math.random() - .5) * 1.6, vy: 1 + Math.random() * 1.4, vz: (Math.random() - .5) * 1.6, life: 0, max: .35, op: 1, grow: .05, kind: 'water' });
  }

  // أزرار الحاجات دي (الشمعة، المشترك، الغسالة)
  function hazAct(id, item) {
    const m = ctx.me();
    if (id === 'candon' || id === 'candoff') {
      const cid = item && candles[item.id] ? item.id : null; if (!cid) return true;
      const c = candles[cid];
      ctx.walkTo(c.ap[0], c.ap[1], () => {
        const C = CANDLES[cid]; m.face(C.x, C.z); m.act('switch'); setTimeout(() => { if (m.mode === 'switch') ctx.goIdle(); }, 1100);   // الإيد بتوصل للشمعة (نسخة 151)
        if (id === 'candon') { sfx('click', { at: C }); net.set(`fire/cand/${cid}`, { on: 1, t: now(), by: uid() }); toast(cid === 'candleB' ? 'ولّعت الشمعة 🕯️ متسيبهاش والعة جنب الستارة وانتوا نايمين' : 'ولّعت الشمعة 🕯️ جو رومانسي، بس متسيبهاش لوحدها', 2600); }
        else { sfx('wipe', { at: C, vol: .5 }); net.set(`fire/cand/${cid}`, null); toast('طفيت الشمعة 💨', 1500); }
        ctx.publish({ act: 'switch', obj: null, face: [C.x, C.z] });
      });
      return true;
    }
    const S = world.items.strip;
    if (id === 'acwall' || id === 'tvoff') {
      ctx.walkTo(S.spots[0].ax, S.spots[0].az, () => {
        m.face(STRIP.x, STRIP.z); m.mode = 'fix'; sfx('latch', { at: STRIP }); setTimeout(() => { if (m.mode === 'fix') ctx.goIdle(); }, 1300);
        if (id === 'acwall') { net.set('fire/strip/acWall', true); toast('وصّلت التكييف في فيشة الحيطة لوحده 🔌 كده المشترك مش هيسخن تاني', 2800); }
        else { ctx.setTV && ctx.setTV(false); toast('طفيت التلفزيون 📺 الحمل على المشترك خف', 2200); }
        ctx.publish({});
      });
      return true;
    }
    if (id === 'stripnew') {
      pay(STRIP_NEW).then(ok => { if (!ok) return; sfx('doorbell'); toast('اتطلب مشترك بفيوز وحماية 🛒 الطيار جاي…', 2500); setTimeout(() => { net.set('fire/strip/safe', true); ctx.reward({ xp: 10 }, 'المشترك الجديد اتركّب ✅ بيفصل لوحده لو الحمل زاد'); }, 3500); });
      return true;
    }
    if (id === 'washunplug' || id === 'washfix') {
      const it = world.items.washer; if (!it) return true;
      const go = async () => {
        if (id === 'washfix' && !(await pay(WASH_FIX))) return;
        ctx.walkTo(1.8, -3.5, () => {
          m.face(it.x, it.z); m.mode = 'fix'; sfx('latch', { at: it });
          if (id === 'washunplug') { setTimeout(() => { if (m.mode === 'fix') ctx.goIdle(); }, 1200); net.tx('fire/wear/washer', c => ({ ...(c || {}), sp: null, off: 1 })); toast('فصلت فيشة الغسالة 🔌 الشرار وقف. صلّحوها قبل ما تغسلوا تاني', 3000); }
          else { setTimeout(() => { if (m.mode === 'fix') ctx.goIdle(); net.set('fire/wear/washer', null); ctx.reward({ xp: 10 }, 'الغسالة اتصلّحت 🔧✨ مش هتسخن تاني'); }, 3500); }
          ctx.publish({});
        });
      };
      go(); return true;
    }
    return false;
  }
  // بيتنادى لما حد يستخدم حاجة (الغسيل بيستهلك الغسالة)
  function onUse(item, action) {
    if (!item || !action || item.id !== 'washer' || action.id !== 'laundry') return;
    if (burnt('washer') || (wear.washer || {}).off) return;
    net.tx('fire/wear/washer', c => { c = c || {}; if (c.off) return undefined; const n = (c.n || 0) + 1; return { ...c, n, sp: n > WASH_OLD ? now() : null }; });
  }

  // شريط الحريقة: شريط رفيع فوق زي شريط الأحداث (مستقل عنه)، والنصيحة بتفتح تحته لوحدها شوية لما تتغير
  const fb = document.createElement('div');
  fb.id = 'fireBanner'; fb.className = 'evbar hide';
  dockTop(fb);
  let fbT = 0, fbSig = '', fbOpen = 0, fbMore = '';
  fb.addEventListener('click', () => { sfx('click', { vol: .4 }); fbOpen = fb.classList.contains('open') ? 0 : performance.now() + 6000; fbT = 0; });
  const WTITLE = { pot: ['💨', 'ريحة شياط من المطبخ'], candleT: ['🕯️', 'شمعة السفرة والعة لوحدها'], candleB: ['🕯️', 'الشمعة جنب الستارة والعة'], strip: ['⚡', 'المشترك سخن وبيطلّع شرار'], washer: ['⚡', 'الغسالة بتطلّع شرار'] };
  function renderFB(dt) {
    const pn = performance.now(); if (pn < fbT) return; fbT = pn + 350;
    const home = ctx.place() === 'home';
    let ic = '', title = '', more = '';
    if (home && F && burning() && !F.win) { ic = '🔥'; title = `حريقة في ${F.Z.n}!`; more = note() || 'هاتوا الطفاية من على الحيطة 🧯 أو جردل مية من الحوض 🪣'; }
    else if (home && !F) { const k = Object.keys(warns).find(x => warns[x]); if (k && WTITLE[k]) { [ic, title] = WTITLE[k]; more = warns[k].txt.replace(/^\S+\s*/, '') + ' — الحقوها قبل ما تولّع'; } }
    if (!title) { fb.classList.add('hide'); fb.classList.remove('open'); fbSig = ''; return; }
    if (more !== fbMore) { fbMore = more; fbOpen = performance.now() + 6000; }
    const sig = ic + title + more;
    if (sig !== fbSig) { fbSig = sig; fb.innerHTML = `<div class="evrow"><span class="evic">${ic}</span><b>${title}</b><span class="evchev">▾</span></div><div class="evmore">${more}</div>`; }
    fb.style.borderColor = ic === '🔥' ? 'rgba(255,90,60,.8)' : '';
    fb.dataset.pri = ic === '🔥' ? 100 : 85;
    fb.classList.toggle('open', performance.now() < fbOpen);
    fb.classList.remove('hide');
  }
  // علامات فوق الحاجات
  function marks(want) {
    if (F && burning() && !F.win) { if (holding >= 0 || bucket) want.set('fire', '🔥'); else if (world.items.ext0) want.set('ext0', '🧯'); return; }
    if (warns.pot) want.set('stove', '💨');
    if (warns.candleT) want.set('candleT', '🕯️');
    if (warns.candleB) want.set('candleB', '🕯️');
    if (warns.strip) want.set('strip', '⚡');
    if (warns.washer) want.set('washer', '⚡');
  }

  net.on('kitchen/pot', v => { pot = v || null; });
  net.on('fire/cand', v => { cand = v || {}; candLook(); });
  net.on('fire/strip', v => { strip = v || {}; stripSig = ''; });
  net.on('fire/wear', v => { wear = v || {}; });
  net.on('play', v => { ps = v && v.st === 'on' && ['ball', 'ballt', 'race'].includes(v.type) && net.now() - (v.t || 0) < 30 * 60e3 ? { on: 1 } : null; });
  net.on('shop/ac', v => { ac = v || null; });
  net.on('fire/warn', v => { warns = v || {}; showWarns(); });
  candLook();
  // الحريقة نفسها: لما حد يولّعها بتبدأ عند الكل، ولما تخلص بتتقفل عند الكل
  net.on('fire/cur', v => {
    const cur = v || null;
    if (cur && (!F || F.id !== cur.id)) start(cur);
    else if (!cur && F) stop();
  });
  const upd0 = update;
  function updateAll(dt) { upd0(dt); renderFB(dt); }

  const dbg = () => ({ F: F && F.s.map(s => [+s.I.toFixed(2), +s.C.toFixed(2)]), id: F && F.id, zn: F && F.zn, cause: F && F.cause, holding, bucket, busy, spraying, used: used.map(u => +u.toFixed(1)), sprayK, win: F && F.win, mess, btn: btn.style.display, put: putBtn.style.display, thr: throwBtn.style.display, call: callBtn.style.display, light: +ctx.fireLight.intensity.toFixed(1), B: B && { ph: B.ph, x: +B.x.toFixed(1), fm: [+B.c.pos.x.toFixed(1), +B.c.pos.z.toFixed(1)], vis: B.c.root.visible, trail: B.trail.length, hose: !!B.hose }, rn: F && F.rn, bt: F && F.bt, warns: Object.keys(warns).filter(k => warns[k]), ua: { ...ua }, over, load: stripLoad(), ovl: overloaded(), wear, cand, fb: fb.classList.contains('hide') ? '' : fb.textContent, run });
  return {
    dbg, setSpray, start, stop, update: updateAll, act, menu, blocked, note, marks, used: onUse,
    called: () => called() || !!(B && B.ph !== 'leave'),
    walkers: () => (B && B.c.root.visible ? [B.c] : []),
    on: () => !!(F && burning()), holding: () => holding >= 0 || bucket > 0,
    _test: {
      setUsed: (i, v) => { used[i] = v; }, CAP, grow: v => { if (F) F.s.forEach((s, i) => { if (v[i] != null) { s.I = v[i]; s.C = v[i] > 0 ? 1 : s.C; } }); },
      ignite: (zone = 'kitchen', cause = 'test', sp, oil) => ignite(zone, cause, sp != null ? sp : zIdx(zone)[0], oil),
      SPOTS, ZONES, douse: () => { if (F) F.s.forEach(s => { s.I = 0; s.C = 0; }); },
    },
  };
}
