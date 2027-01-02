import * as THREE from 'three';
import { shadowTarget } from './lean.js?v=265';
import { initCull } from './cull.js?v=265';
import { makeFlash } from './flash.js?v=265';
import { initNight } from './nightgate.js?v=265';
import { VLight as NVLight } from './lights.js?v=265';
import { makeMirror as nvMirror, screenTarget, screenMat } from './mirror.js?v=265';
import { NIGHT_GAR } from './garments.js?v=265';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { roomEnv } from './env.js?v=265';
import { initWarm } from './warm.js?v=265';
import { Grid } from './path.js?v=265';
import { buildWorld, updateWalls, SHOP, placeShopItem } from './world.js?v=265';
import { initCam3 } from './cam3.js?v=265';
import { initCat } from './cat.js?v=265';
import { initDog } from './dog.js?v=265';
import { SKIN, HAIR, SHIRT, PANTS, setGate } from './character.js?v=265';
import { Avatar as Character, OUTFITS, MODELS, thumbOf, loadProp, loadGLB, onGLB, SLEEP, FACE } from './avatar.js?v=265';
import { skinFace } from './face.js?v=265';
import { joyStep } from './gait.js?v=265';
import { hooks as fitHooks } from './outfit.js?v=265';
import { createNet, online, LocalNet } from './net.js?v=265';
import { initDoors } from './doors.js?v=265';
import { initReal } from './real.js?v=265';
import { initReal2 } from './real2.js?v=265';
import { initOuting } from './outing.js?v=265';
import { initGarage, applyLook } from './garage.js?v=265';
import { initWeather } from './weather.js?v=265';
import { sfx, isMusic, setMusic, isSfx, setSfx, setOcclusion, setListener, loopOn, loopOff, loopSet, tickAudio, addSounds, set3D, setHear, liveMode, audioCtx, audioDbg, preload as preSounds, duck, duckNow, voiceMode } from './audio.js?v=265';
import { initVoice } from './voice.js?v=265';
import { initLive, liveKit } from './live.js?v=265';
import { playMini } from './minigames.js?v=265';
import { initChores } from './chore.js?v=265';
import { initHunger } from './hunger.js?v=265';
import { initDaily } from './daily.js?v=265';
import { initVersus } from './versus.js?v=265';
import { initDuel } from './duel.js?v=265';
import { initWish } from './wish.js?v=265';
import { initPS } from './ps.js?v=265';
import { initBaby } from './baby.js?v=265';
import { initInhome } from './inhome.js?v=265';
import { buildDests, PLACES, MYG } from './dest.js?v=265';
import { initDrive } from './drive.js?v=265';
import { initPrank } from './prank.js?v=265';
import { initBuild } from './build.js?v=265';
import { initFun } from './fun.js?v=265';
import { initStory } from './story.js?v=265';
import { initKitchen } from './kitchen.js?v=265';
import { initCouple } from './couple.js?v=265';
import { initLift } from './lift.js?v=265';
import { initPillow } from './pillow.js?v=265';
import { initGuests } from './guests.js?v=265';
import { initAiTalk } from './aitalk.js?v=265';
import { dockTop } from './doorstack.js?v=265';
import { initTV } from './tv.js?v=265';
import { initBath } from './bath.js?v=265';
import { initRooms } from './rooms.js?v=265';
import { initThief } from './thief.js?v=265';
import { initFire } from './fire.js?v=265';
import { initApart } from './apart.js?v=265';
import { initGaze } from './gaze.js?v=265';
import { initSleep } from './sleep.js?v=265';
import { K, CAP, NAMES as HOUSE_N, readKind, saveKind, kindOf, fits, kt } from './kind.js?v=265';
import { initShop } from './shop.js?v=265';
import { initPics } from './pics.js?v=265';
import { initPulse } from './pulse.js?v=265';
import { initSpeed } from './speed.js?v=265';
import { initFps } from './fps.js?v=265';
import { initLife as initLife142 } from './life.js?v=265';
import { initGfx } from './gfx.js?v=265';
import { initToilet } from './toilet.js?v=265';
import { VLight, initLights } from './lights.js?v=265';
import { initBatch } from './batch.js?v=265';
import { initHomes } from './homes.js?v=265';
import { initLink } from './link.js?v=265';
import { initPolicy } from './policy.js?v=265';
import { initGate } from './gate.js?v=265';
import { initWipe } from './wipe.js?v=265';

const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('beitna_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('beitna_' + k, JSON.stringify(v)); } catch { } },
};
const params = new URLSearchParams(location.search);
const selfTest = params.has('selftest') && params.has('local'); // تجربة أوتوماتيك على الجهاز بس
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const seeded = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hashStr = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/* ============ المشهد ============ */
const canvas = $('view');
// مقاس الشاشة محفوظ: سؤال المتصفح عنه كل فريم كان بيخليه يعيد ترتيب الصفحة كلها (نسخة 164)
let VW = innerWidth, rawH = innerHeight;
const isMobile = matchMedia('(pointer:coarse)').matches;
// الكيبورد مفتوح (الشات أو أي خانة كتابة): على أندرويد طول الشاشة بيصغر، وبيتغير تاني مع شريط الاقتراحات، فكانت الكاميرا بتقرّب وتبعد لوحدها وإنت بتكتب.
// من نسخة 191 البيت بيفضل مرسوم على طول الشاشة الكامل والكاميرا ثابتة، والكيبورد بيطلع فوقه بس
const KB = { on: false, full: innerHeight, w: innerWidth, t: -1e9 };
const writing = () => { const a = document.activeElement; return !!a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !/^(range|checkbox|radio|button|file|color)$/.test(a.type))); };
function fullH() {
  const w = innerWidth, h = innerHeight, now = performance.now(); if (writing()) KB.t = now;
  if (isMobile && now - KB.t < 1200) {
    if (w !== KB.w && KB.on) { KB.full = Math.max(h, KB.w); KB.w = w; }   // لف الموبايل والكيبورد مفتوح
    if (w === KB.w && h < KB.full - 1) { KB.on = true; return KB.full; }
  }
  KB.on = false; KB.w = w; KB.full = h; return h;
}
const inApp = /BeitnaApp/.test(navigator.userAgent);   // جوه تطبيق بيتنا (IPA / APK)
let renderer;
// alpha: الشاشة بتتخرم والفيديو الحقيقي (يوتيوب) بيبان من وراها
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: params.has('shot') }); }
catch (e) {
  if (params.has('nogl')) renderer = { setPixelRatio() { }, setSize() { }, render() { }, shadowMap: {}, domElement: canvas }; // للاختبار بس
  else { window.__fail('الجهاز أو المتصفح ده مش بيدعم الـ 3D (WebGL). جرّب Chrome أو Safari محدّث.'); throw e; }
}
// جودة بتتظبط لوحدها حسب سرعة الموبايل
// لو اللعبة قفلت فجأة مرتين ورا بعض (الموبايل قفلها عشان الذاكرة)، بنشغّلها أخف شوية لمدة يوم
const lite = store.get('liteUntil', 0) > Date.now();
try { localStorage.removeItem('beitna_lite'); } catch { }
// على الموبايل الدقة لحد 1.5 بس: أكتر من كده بياكل ذاكرة كارت الشاشة والآيفون بيقفل الصفحة
// (نسخة 143) في الجودة العالية الدقة لحد 2 (أوضح بكتير على شاشة الآيفون)، والعادية لحد 1.5 زي الأول
let DPR_MAX = Math.min(devicePixelRatio, isMobile ? 1.5 : 2);
let dpr = lite ? 1 : DPR_MAX;
renderer.setPixelRatio(dpr);
// اللي بنفس برنامج كارت الشاشة ورا بعض: كل نقلة من برنامج لبرنامج بتبعت النور والكاميرا من الأول (نسخة 220). الحاجات دي مش شفافة فالترتيب مبيبانش
if (renderer.setOpaqueSort) renderer.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (a.material._pid | 0) - (b.material._pid | 0) || a.material.id - b.material.id || a.z - b.z || a.id - b.id);
if (renderer.debug) renderer.debug.checkShaderErrors = params.has('local') && !params.has('noerr');   // سؤال كارت الشاشة عن الأخطاء بيوقف اللعبة لحد ما كل لون يجهز
renderer.shadowMap.enabled = true;
// على الموبايل الضل بيتحسب كل فريم والتاني بس (نص الشغل وفرق مش باين)
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;   // ثابت على طول: تغييره بيعيد تجهيز كل الألوان (نسخة 183)
// (نسخة 143) Neutral بيحافظ على الألوان زي ما هي بدل ما يغسلها زي ACES
renderer.toneMapping = params.get('tm') === 'aces' ? THREE.ACESFilmicToneMapping : THREE.NeutralToneMapping;
renderer.toneMappingExposure = params.get('tm') === 'aces' ? 1.05 : .92;

const scene = new THREE.Scene();
// إضاءة واقعية: انعكاسات من بيئة أوضة
try { scene.environment = roomEnv(renderer); scene.environmentIntensity = .4; } catch (e) { console.warn('env', e); }
// (نسخة 175) من هنا: لون لسه بيتجهّز مبيوقفش الشاشة، الحاجة دي بس بتستنى كام لقطة (التعديل في vendor/three.module.js)
renderer.asyncPrograms = !params.has('syncgl');
// الضباب بعيد (نسخة 143): الأفق يبان والبيت مايبقاش باهت
const FOG_NEAR = 70, FOG_FAR = 235;
scene.fog = new THREE.Fog('#9cc9e8', FOG_NEAR, FOG_FAR);
const camera = new THREE.PerspectiveCamera(38, 1, .1, 200);
camera.position.set(7, 17, 21);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0, 1.5);
controls.enableDamping = true; controls.dampingFactor = .08;
controls.minDistance = 4.5; controls.maxDistance = 40;
controls.minPolarAngle = .3; controls.maxPolarAngle = 1.22;
controls.screenSpacePanning = false;
controls.autoRotate = true; controls.autoRotateSpeed = .6;
// باللمس: صباع واحد يلف، وصباعين يقرّبوا ويلفّوا (من غير ما الكاميرا تتزحلق بالغلط)
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };
if (isMobile) { controls.rotateSpeed = .75; controls.zoomSpeed = 1.2; }

const hemi = new THREE.HemisphereLight('#cfe8ff', '#6b5a45', 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff2dd', 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);
const moon = new THREE.DirectionalLight('#8fa8ff', 0); moon.position.set(-15, 25, -10); scene.add(moon);
// النور الأبيض اللي من قدام البيت: كان جاي بالغلط من جوه موديل الكنبة وبيظهر بعد ما تحمّل ويلف لو لفّيتوها؛ دلوقتي ثابت بنفس الشكل (نسخة 164)
const front = new THREE.DirectionalLight('#ffffff', 0); front.position.set(-.5806, 0, .8142); scene.add(front);

const homeGrid = new Grid();
let grid = homeGrid;
const world = buildWorld(scene, homeGrid);
world.loadProp = loadProp;
// لما حتة عفش تتنقل أو تتلف، اللي قاعد أو نايم عليها يتنقل معاها
const _moveItem = world.moveItem;
world.moveItem = (key, x, z, ry) => {
  _moveItem(key, x, z, ry);
  const e = world.movables[key]; if (!e || !e.it) return;
  const id = e.it.id;
  try {
    if (me && me.pose && state.obj === id && place === 'home') { const sp = e.it.spots[state.sp || 0]; if (sp) me.setPose(me.mode, sp); }
    others.forEach(o => { const d = o.data || {}; if (d.obj === id && o.char.pose && (d.place || 'home') === 'home') { const sp = e.it.spots[d.sp || 0]; if (sp) o.char.setPose(o.char.mode, sp); } });
  } catch { }
};
const dests = buildDests(scene, world, loadProp);
let place = 'home', viewH = innerHeight;
const curItems = () => place === 'home' ? world.items : (dests[place]?.items || {});
const itemsOf = pl => !pl || pl === 'home' ? world.items : (dests[pl]?.items || {});

// عدد ثابت من النور بيتنقل لأقرب أباجورات للكاميرا (أخف كتير على الموبايل)
const lampLights = world.lamps.map(l => ({ ...l }));
/* ============ البيت الواقعي ============ */
const TL = new THREE.TextureLoader();
// الصورة بتتحط على الأرضية بعد ما تخلص تحميل بس (نسخة 133): قبل كده الأرض كانت بتبان سودا لحد ما الصورة توصل، ولو النت بطيء أو التحميل وقع كانت بتفضل سودا
const rtex = (m, slot, f, srgb, rep, then) => TL.load('textures/' + f + '?v=1', t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = isMobile ? 4 : 8; if (rep) t.repeat.set(...rep); m[slot] = t; then && then(m); m.needsUpdate = true; }, undefined, () => { });
function realFloors() {
  const wood = (f, tint) => {
    const [rx, ry] = f.userData.rep || [1, 1], m = f.material, rp = [rx * 1.5, ry * 1.5];
    rtex(m, 'map', 'wood_d.jpg', true, rp, m => m.color.set(tint)); rtex(m, 'bumpMap', 'wood_b.jpg', false, rp, m => { m.bumpScale = 1.2; }); rtex(m, 'roughnessMap', 'wood_r.jpg', false, rp, m => { m.roughness = 1; });
    f.userData.realWood = true;
  };
  wood(world.floors[1], '#c9a17c'); wood(world.floors[3], '#9a7358');
  // النجيلة: لونها أخضر لحد ما الصورة توصل
  const g = world.floors[0].material; if (!g.map) g.color.set('#5f8a45');
  // الأرض بقت 400 متر (نسخة 143)، فالصورة بتتكرر أكتر بنفس المقاس، ومعاها ملمس للعشب
  rtex(g, 'map', 'grass.jpg', true, [144, 144], g => g.color.set('#a2b884'));
  rtex(g, 'bumpMap', 'grass.jpg', false, [144, 144], g => { g.bumpScale = 1.5; });
}
const _inv = new THREE.Matrix4(), _mm = new THREE.Matrix4();
async function upgradeObj(obj, model, { k = 1, rot = 0, dy = 0, shadow = true, fabric = null } = {}) {
  let gl; try { gl = await loadGLB(model); } catch { return; }
  obj.updateMatrixWorld(true); _inv.copy(obj.matrixWorld).invert();
  const ob = new THREE.Box3(), meta = {};
  obj.traverse(o => { if (o.isMesh && !o.userData.up) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); ob.union(o.geometry.boundingBox.clone().applyMatrix4(_mm.multiplyMatrices(_inv, o.matrixWorld))); if (o.userData.item) meta.item = o.userData.item; if (o.userData.mov) meta.mov = o.userData.mov; } });
  const m = gl.scene.clone(true); m.rotation.y = rot;
  const w = new THREE.Group(); w.add(m); w.updateMatrixWorld(true);
  const nb = new THREE.Box3().setFromObject(w), ns = nb.getSize(new THREE.Vector3()), os = ob.getSize(new THREE.Vector3());
  const sc = Math.min(os.x / ns.x, os.z / ns.z) * k; w.scale.setScalar(sc); w.updateMatrixWorld(true);
  const nb2 = new THREE.Box3().setFromObject(w), c1 = ob.getCenter(new THREE.Vector3()), c2 = nb2.getCenter(new THREE.Vector3());
  w.position.set(c1.x - c2.x, ob.min.y - nb2.min.y + dy, c1.z - c2.z);
  obj.children.forEach(c => { if (!c.userData.up) c.visible = false; });
  w.userData.up = 1;
  w.traverse(o => { o.userData.up = 1; if (o.isMesh && fabric && /fabric/i.test(o.name + (o.material?.name || ''))) { o.material = o.material.clone(); o.material.color.set(fabric); o.material.roughness = .95; } if (o.isMesh) { o.castShadow = shadow; o.receiveShadow = !isMobile || gfxHigh(); if (meta.item) { o.userData.item = meta.item; world.pickables.push(o); } if (meta.mov) o.userData.mov = meta.mov; } });
  obj.add(w);
}
function gfxHigh() { try { return gfx.isHigh(); } catch { return false; } }
const warm = initWarm({ renderer, scene, camera });
onGLB.f = g => warm.later(g.scene); onGLB.show = m => warm.reveal(m); fitHooks.ready = m => { const p = renderer.properties.get(m).currentProgram; return !!(p && p._used); };
function realHouse() {
  try { world.optimize(); } catch (e) { console.warn('optimize', e); }
  realFloors();
  if (world.items.sofa) upgradeObj(world.items.sofa.obj, 'sofa_velvet', { fabric: '#3b4f8c', k: 1.02, rot: 0 });
  if (world.items.armchair) upgradeObj(world.items.armchair.obj, 'chair_sheen', { k: 1.05 });
  Object.values(world.movables).forEach(e => { if (e.obj.userData.kind === 'plant') upgradeObj(e.obj, 'plant_pot', { k: 1.6, shadow: false }); });
}
realHouse();
const gfx = initGfx({ renderer, scene, camera, world, isMobile, store, lite, params });
const lights = initLights({ scene, lamps: lite ? 2 : isMobile ? 4 : 6 });
let lampOnNow = 0, poolT = 0, nearLamps = [];
const setLamp = (p, l) => { p.position.set(l.pos[0], l.pos[1], l.pos[2]); p.distance = l.small ? 4 : 8; p.color.set(l.outdoor ? '#ffd9a0' : '#ffcf8a'); p.intensity = lampOnNow * (l.outdoor ? 10 : l.small ? 3 : 7); };
function updateLightPool(dt) {
  if ((poolT -= dt) <= 0) {
    poolT = .4;
    const tx = controls.target.x, tz = controls.target.z, d2 = l => (l.pos[0] - tx) ** 2 + (l.pos[2] - tz) ** 2;
    nearLamps = lampOnNow > .02 ? lampLights.filter(l => !rooms || rooms.lit(l)).sort((a, b) => d2(a) - d2(b)).slice(0, lights.lamps) : [];
  }
  front.intensity = world.root.visible && place !== 'night' ? 3 : 0;
  lights.update(nearLamps, setLamp);
  // نور اللمبة بيرتد من الحيطان والسقف: اللي واقف وضهره للمبة كان وشه وجسمه أسود خالص (نسخة 190)
  const T = controls.target, L = nearLamps.find(l => !l.outdoor), want = L && place === 'home' && insideHouse(T.x, T.z) ? lampOnNow * Math.max(0, Math.min(1, 2 - Math.hypot(L.pos[0] - T.x, L.pos[2] - T.z) / 4)) * (L.small ? .5 : 1) : 0;
  if (Math.abs(want - bounce) > .004) { bounce += (want - bounce) * Math.min(1, dt * 4); setBounce(); }
}
let bounce = 0; const hemi0 = { i: 0, c: new THREE.Color() }, hemiW = new THREE.Color('#ffdcb4');
const setBounce = () => { if (place !== 'home') return; hemi.intensity = hemi0.i + bounce * .42; hemi.color.copy(hemi0.c).lerp(hemiW, bounce * .75); };
function applyGfx(q, soft) {
  gfx.apply(q, { sun, soft, setDprMax: m => { if (params.get('dpr') && params.has('local')) m = +params.get('dpr'); DPR_MAX = m; if (!lite && Math.abs(dpr - m) > .01) { dpr = m; renderer.setPixelRatio(dpr); typeof resize === 'function' && resize(); } } });
  if (renderer.getContext) shadowTarget(renderer, sun);   // خريطة الضل موجودة دايمًا (lean.js)
  const b = document.getElementById('btnGfx'); if (b) b.querySelector('em').textContent = gfx.isHigh() ? 'عالية' : 'عادية';
}
applyGfx(gfx.q);
const fireLight = lights.point(new VLight('#ff7a1a', 0, 6)); scene.add(fireLight);
const tvLight = lights.point(new VLight('#8fc4ff', 0, 5)); tvLight.position.set(-6.8, 1.2, 3.2); scene.add(tvLight);
const cutLight = lights.point(new VLight('#fff0de', 0, 2.4)); scene.add(cutLight);   // نور تحت الدولاب فوق لوح التقطيع

const stars = (() => {
  const g = new THREE.BufferGeometry(), n = 500, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = Math.random() * Math.PI * 2, ph = Math.random() * 1.2;
    a.set([Math.cos(th) * Math.sin(ph) * 80, Math.cos(ph) * 60 + 10, Math.sin(th) * Math.sin(ph) * 80], i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff', size: .35, transparent: true, opacity: 0, fog: false }));
  scene.add(p); return p;
})();

/* ============ الوقت (ساعة مصر) ============ */
const fmtH = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
const fmtShow = new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit' });
const fmtDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' });
const today = () => fmtDay.format(new Date());
let skyOv = null;   // غروب البحر: ساعة السما وهي بتجري (نسخة 160)
function cairoHour() {
  if (skyOv !== null) return skyOv;
  if (params.has('hour')) return +params.get('hour');
  const [h, m] = fmtH.format(new Date()).split(':').map(Number);
  return h + m / 60;
}
const C = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let isNight = false, powerOut = false, billCut = false, brkCut = false, skyDay = 1;   // billCut: النور مقطوع عشان الفاتورة (نسخة 157)
let wetK = 0, wetS = 0, tripWet = null;   // tripWet: جو المشوار (نسخة 202)
const sunDir = new THREE.Vector3(0, 1, 0);   // اتجاه الشمس، عشان الضل يمشي مع العربية في المشوار
// ضلمة نفق قطر الموت (نسخة 197): k من 0 (برّه) لـ 1 (تحت الأرض). نور السما بيقلّ بالراحة ويرجع زي ما كان
let dimK = 0, dimB = null, dimO = null; const dimC = new THREE.Color('#040406'), dimF = new THREE.Color();
function dim(k, force) {
  if (k === dimK && !force) return; const F = scene.fog; if (force && dimO) { F.near = dimO.near; F.far = dimO.far; } dimB = dimB || { sun: sun.intensity, hemi: hemi.intensity, moon: moon.intensity, env: scene.environmentIntensity, near: F.near, far: F.far, c: F.color.clone(), bg: scene.background }; const B = dimB, m = (a, b) => a + (b - a) * k; dimK = k;
  sun.intensity = B.sun * (1 - k); moon.intensity = B.moon * (1 - k); hemi.intensity = m(B.hemi, .05); scene.environmentIntensity = m(B.env, .035); F.near = m(B.near, 2); F.far = m(B.far, 34); F.color.copy(B.c).lerp(dimC, k); scene.background = k ? dimF.copy(B.c).lerp(dimC, k) : B.bg; if (!k) dimB = null;
}
function updateSky() {
  const h = cairoHour();
  const a = (h - 6) / 12 * Math.PI, el = Math.sin(a);
  const day = place === 'night' ? 0 : sstep(-.12, .3, el);   // ليلة الرعب بليل حتى لو لعبتوها الضهر
  const dusk = place === 'night' ? 0 : Math.max(0, 1 - Math.abs(el) / .3) * (el > -.15 ? 1 : 0);
  const sky = C('#0b1424', '#8fc7ec', day).lerp(new THREE.Color('#f29a6b'), dusk * .55);
  // السحاب: السما بتغمّق وتبقى رمادي، والشمس بتضعف
  const cw = tripWet !== null ? tripWet : Math.max(weather ? weather.get().cloud || 0 : 0, place === 'home' ? wetK : 0); wetS = wetK;   // عاصفة الغسيل كانت بتمطر والسما زرقا (نسخة 189)
  if (cw) sky.lerp(C('#23282f', '#8e99a4', day), cw * .75);
  if (forceDark) sky.set('#05070d');
  const hor = gfx.setSky(sky, day, cw, forceDark);
  scene.background = hor; scene.fog.color.copy(hor);
  scene.environmentIntensity = forceDark ? .03 : .08 + day * .2;
  gfx.setShine(forceDark ? .05 : .25 + day * .75); skyDay = forceDark ? 0 : day;
  hemi.intensity = forceDark ? .07 : .62 * (.28 + day * .8) * (powerOut && day < .5 ? .5 : 1);
  hemi.color.copy(C('#5c6f9e', '#d6ecff', day));
  hemi0.i = hemi.intensity; hemi0.c.copy(hemi.color); if (bounce > .004 && !forceDark && !powerOut) setBounce();
  sun.intensity = forceDark ? 0 : day * 2.6 * (1 - cw * .7);
  sun.color.copy(C('#ff9a5a', '#fff2dd', sstep(0, .5, el)));
  sun.position.set(-Math.cos(a) * 22, Math.max(el, .15) * 26 + 2, 12); sunDir.copy(sun.position).normalize();
  moon.intensity = forceDark ? .12 : (1 - day) * .7; // القمر أقوى شوية (نسخة 133): الجنينة بالليل تبان باهتة مش سودا
  stars.material.opacity = (1 - day) * .9 * (1 - Math.min(1, cw));
  isNight = day < .5;
  const lampOn = powerOut || forceDark || place !== 'home' ? 0 : sstep(.6, .25, day);
  lampOnNow = lampOn; poolT = 0;
  // اللمبة المنوّرة بتبان منوّرة بالنهار كمان (أخف)، والنور الحقيقي حواليها بالليل بس (نسخة 127)
  const pw = powerOut || forceDark || place !== 'home' ? 0 : 1, glow = pw * (.3 + .7 * sstep(.6, .25, day));
  lampLights.forEach(l => {
    const k = glow * (rooms ? rooms.lit(l) : 1); l.k = k;
    l.shade.material.emissive.set(k > .02 ? '#ffd28a' : '#000');
    l.shade.material.emissiveIntensity = k * 1.2;
  });
  world.windows.forEach(g => { const k = lampOn * (rooms ? rooms.winLit(g) : 1); g.material.emissive.set(k > .05 ? '#ffc870' : '#000'); g.material.emissiveIntensity = k * .6; });
  const fk = glow * (rooms ? rooms.get('fairy') : 1);
  world.fairy.forEach(b => { b.material.emissive.copy(fk > .02 ? b.material.color : new THREE.Color('#000')); b.material.emissiveIntensity = fk * 1.5; });
  if (dimK) { dimO = dimB; dimB = null; dim(dimK, 1); dimO = null; }
  if (dests[place]?.sky) dests[place].sky();
  $('clock').textContent = (weather ? weather.icon(day <= .5) : day > .5 ? '☀️' : '🌙') + ' ' + fmtShow.format(new Date());
}

/* ============ الحالة ============ */
let net = null;
let profile = store.get('profile', { name: '', g: 'm', look: { skin: SKIN[0], hair: HAIR[0], shirt: SHIRT[0], pants: PANTS[0] } });
// الشخصيات الواقعية بقت هي الأساس
if (!store.get('realV1', false)) { profile.look = profile.look || {}; if (!profile.look.model || /^mini_/.test(profile.look.model)) profile.look.model = profile.g === 'f' ? 'real_f_a' : 'real_m_a'; store.set('profile', profile); store.set('realV1', true); }
if (!store.get('rbV1', false)) { if (profile.look && (!profile.look.model || /^(mini_|real_)/.test(profile.look.model))) { profile.look.model = profile.g === 'f' ? 'rb_f_1' : 'rb_m_1'; store.set('profile', profile); } store.set('rbV1', true); }
if (!store.get('realV2', false)) { if (profile.look && (!profile.look.skin || profile.look.skin === SKIN[1])) { profile.look.skin = SKIN[0]; store.set('profile', profile); } store.set('realV2', true); }
let me = null;
const others = new Map();   // uid -> {char, data, seq, tag}
let state = { act: null, obj: null, sp: 0, seq: 0, face: null, fx: null };
let lifeApi = null, toiletApi = null, dailyApi = null;   // الشغل والخدامة وخناقة الهزار (نسخة 142)، toiletApi: استخدام التواليت بجد (نسخة 149)
let shared = { tv: false };
let followHand = false, followTimer = 0, actTimer = null, inGame = false, busy = false;
let sleepApi = null, shop = null, pics = null, homes = null;
let kitchen = null, lift = null, couple = null, tvApi = null, bath = null, rooms = null, pillow = null, guests = null, thief = null, fireApi = null, hungerApi = null, shakeT = 0, shakeD = 1, shakeA = 0;
let outing = null, real = null, real2 = null, chores = null, doors = null, weather = null, rainEv = 0, versus = null, duel = null, wishes = null, ps = null, babyApi = null, prank = null, wetT = null, build = null, story = null, fun = null, forceDark = false;

/* ============ شاشة البداية ============ */
function swatches(id, list, key) {
  const el = $(id);
  el.innerHTML = list.map(c => `<button style="background:${c}" data-c="${c}" aria-label="${c}"></button>`).join('');
  const mark = () => el.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === profile.look[key]));
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; profile.look[key] = b.dataset.c; mark(); previewLook(); sfx('click'); };
  mark();
}
function modelPicker(el, onPick) {
  const list = MODELS[profile.g];
  if (!list.includes(profile.look.model)) profile.look.model = list[0];
  el.innerHTML = list.map(n => `<button data-m="${n}" class="${profile.look.model === n ? 'on' : ''}"><img src="${thumbOf(n).replace(/\.png$/, '.webp')}" onerror="this.onerror=null;this.src='${thumbOf(n)}'" alt=""></button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; profile.look.model = b.dataset.m; el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); sfx('click'); onPick && onPick(); };
}
/* ============ صورة الوش ============ */
let faces = {};
function pickFace(done) {
  document.getElementById('faceInput')?.remove();
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.id = 'faceInput';
  inp.style.cssText = 'position:fixed;left:-1000px;top:0;opacity:0;width:1px;height:1px';
  document.body.appendChild(inp);
  inp.onchange = () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    toast('بنجهّز الصورة… 📸', 1500);
    const img = new Image();
    img.onload = () => cropFace(shrink(img), done);
    img.onerror = () => toast('مقدرتش أفتح الصورة دي 😕 جرّب صورة تانية أو سكرين شوت ليها');
    img.src = URL.createObjectURL(f);
  };
  inp.click();
}
// نصغّر الصور الكبيرة بجودة عالية قبل القص
function shrink(img) {
  let src = img, w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  while (Math.max(w, h) > 1400) {
    w = Math.round(w / 2); h = Math.round(h / 2);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, w, h); src = c;
  }
  return src;
}
// نلاقي الوش لوحده (لو الموبايل بيدعم) وإلا نخمّن مكانه
async function findFace(img) {
  try {
    if ('FaceDetector' in window) {
      const f = await new FaceDetector({ fastMode: true, maxDetectedFaces: 1 }).detect(img);
      if (f && f[0]) { const b = f[0].boundingBox; return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width }; }
    }
  } catch (e) {}
  const W = img.width, H = img.height;
  return { x: W / 2, y: H * (H > W * 1.1 ? .36 : .42), w: Math.min(W, H) * .42 };
}
function cropFace(img, done) {
  modal(`<div class="cropwrap"><div class="crop"><canvas id="cropC" width="560" height="560"></canvas></div>
    <div class="cropside"><h3 style="margin:0">📸 ظبّط وشّك في الدايرة</h3>
    <p style="color:var(--muted);font-size:13px;margin:4px 0">ظبطتها لوحدي 👌 ولو عايز تعدّل اسحبها بصباعك أو كبّر وصغّر</p>
    <label class="lbl" for="cropZ">كبّر وصغّر</label><input id="cropZ" type="range" min="1" max="8" step=".01" value="1.4">
    <button class="btn primary" id="cropOk">تمام ✅</button></div></div>`);
  $('modalClose').classList.add('hide');
  const c = $('cropC'), g = c.getContext('2d'), Z = $('cropZ');
  const base = 280 / Math.min(img.width, img.height);
  let ox = 0, oy = 0, drag = null;
  const draw = (ctx, S, out) => {
    const z = +Z.value, w = img.width * base * z * S / 280, h = img.height * base * z * S / 280;
    ctx.clearRect(0, 0, S, S);
    ctx.save(); ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2, 0, 7); ctx.clip();
    ctx.drawImage(img, S / 2 - w / 2 + ox * S / 280, S / 2 - h / 2 + oy * S / 280, w, h);
    ctx.restore();
    if (!out) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2 - 2, 0, 7); ctx.stroke(); }
  };
  g.imageSmoothingQuality = 'high';
  const redraw = () => draw(g, 560);
  findFace(img).then(f => {
    const z = Math.max(1, Math.min(8, 160 / (f.w * base)));
    Z.value = z; ox = img.width * base * z / 2 - f.x * base * z; oy = img.height * base * z / 2 - f.y * base * z; redraw();
  });
  c.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, ox, oy }; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (!drag) return; const k = 280 / c.getBoundingClientRect().width; ox = drag.ox + (e.clientX - drag.x) * k; oy = drag.oy + (e.clientY - drag.y) * k; redraw(); };
  c.onpointerup = () => { drag = null; };
  Z.oninput = redraw; redraw();
  $('cropOk').onclick = () => {
    const o = document.createElement('canvas'); o.width = o.height = 320;
    const og = o.getContext('2d'); og.imageSmoothingQuality = 'high'; og.fillStyle = '#f1c2a4'; og.fillRect(0, 0, 320, 320); draw(og, 320, true);
    const url = o.toDataURL('image/jpeg', .9);
    store.set('face', url); $('modal').classList.add('hide'); $('modalClose').classList.remove('hide'); sfx('success'); toast('اتحطت صورتك ✅😄');
    done && done(url);
  };
}
function applyMyFace(url) {
  if (me) me.setFace(url);
  if (preview) preview.setFace(url);
  if (net && net.uid && inGame) net.set('faces/' + net.uid, url || null);
  $('faceBtn') && ($('faceBtn').innerHTML = url ? `<img src="${url}" alt="">تغيير صورة وشّك` : '📸 حط صورة وشّك (اختياري)');
  $('faceDel') && $('faceDel').classList.toggle('hide', !url);
}
let preview = null;
function previewLook() {
  if (preview && preview.g !== profile.g) { scene.remove(preview.root); preview = null; }
  if (!preview) { preview = new Character({ g: profile.g, look: profile.look }); preview.place(-4, 8.6, 0); scene.add(preview.root); }
  preview.setLook(profile.look); preview.mode = 'wave';
  const fu = store.get('face', null); if (fu) preview.setFace(fu);
}
// داخل بيت من جهاز أو تطبيق جديد: لو البيت فيه شخصيات قبل كده نسأله هو مين فيهم، فيكمّل بنفس الشخصية بدل ما يبقى حد تالت
async function whoAmI(typed) {
  if (!net.playAs || net.offline) return;
  // النت البطيء بنستناه (link.js). قبل كده كان بعد 8 ثواني بيدخّلك من غير ما يسألك، فتبقى حد تالت في بيتك (نسخة 179)
  const wait = p => link.wait(p, { back: true });
  const all = await wait(net.once('players')) || {};
  const redo = typed && (net.uid !== net.aid || store.get('whoNew', null) === net.code);   // كتب الكود تاني بإيده بعد ما اختار: يقدر يغيّر اختياره
  if (!redo && (all[net.aid] || all[net.uid])) return;   // الجهاز ده له شخصية هنا خلاص
  const by = {};   // نفس الاسم من كذا جهاز: آخر واحد فيهم
  for (const [u, d] of Object.entries(all)) { if (!d || !d.name) continue; const k = d.g + '|' + d.name; if (!by[k] || (d.t || 0) > (by[k].d.t || 0)) by[k] = { u, d }; }
  const list = Object.values(by).sort((a, b) => (b.d.t || 0) - (a.d.t || 0)).slice(0, K.fr ? 8 : 4);
  // واحد بس في البيت واسمه غير اسمك: يبقى إنت حبيبه وداخل لأول مرة
  if (!list.length || (list.length === 1 && list[0].d.name !== profile.name)) return net.playAs(null);
  await new Promise(done => {
    modal(`<h3 style="margin:0">إنت مين في البيت ده؟ 🏠</h3><p style="margin:0;color:var(--muted)">اختار شخصيتك عشان تكمّل بيها من هنا</p>
      ${K.fr ? `<button class="btn primary who" data-i="-1">أنا ${esc(profile.name)}، أول مرة أدخل هنا 👋</button>` : ''}
      ${list.map((x, i) => `<button class="btn ${K.fr ? '' : 'primary '}who" data-i="${i}">${x.d.g === 'f' ? '👧' : '👦'} أنا ${esc(x.d.name)}</button>`).join('')}
      ${K.fr ? '' : '<button class="btn who" data-i="-1">حد جديد</button>'}<p id="whoMsg" class="msg"></p>`);
    $('modalClose').classList.add('hide');
    const end = () => { $('modal').classList.add('hide'); $('modalClose').classList.remove('hide'); done(); };
    $('modalBody').querySelectorAll('.who').forEach(b => b.onclick = async () => {
      sfx('click'); const x = list[+b.dataset.i];
      if (!x) { net.playAs(null); store.set('whoNew', net.code); return end(); }
      let d = x.d; try { d = await wait(net.once('players/' + x.u)) || d; } catch { return; }
      if (d.on) { $('whoMsg').textContent = `${d.name} جوه البيت دلوقتي. لو ده إنت، اقفل اللعبة من المكان التاني واستنى ثواني ودوس تاني.`; return; }
      net.playAs(x.u); store.set('whoNew', null);
      profile.name = d.name; profile.g = d.g || profile.g; if (d.look && d.look.model) profile.look = d.look;
      store.set('profile', profile);
      if (!store.get('face', null)) try { const f = await Promise.race([net.once('faces/' + x.u), new Promise(r => setTimeout(r, 6000))]); if (f) store.set('face', f); } catch { }
      end();
    });
  });
}
// بيت جديد: لحبايب ولا لصحاب؟ (نسخة 178)
function askKind() {
  if (params.has('local') && !params.has('askkind')) return Promise.resolve(params.get('kind') || '');   // للتجربة بس
  return new Promise(done => {
    const f = profile.g === 'f', end = v => { $('modal').classList.add('hide'); $('modalClose').textContent = 'تمام'; $('modalClose').removeEventListener('click', bye); done(v); }, bye = () => end(null);
    const page = (h, list) => {
      modal(`<h3 style="margin:0">${h}</h3><div class="kinds">${list.map(([k, i, t, d]) => `<button class="kind" data-k="${k}"><span>${i}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>`);
      $('modalClose').textContent = 'رجوع'; $('modalBody').querySelectorAll('.kind').forEach(b => b.onclick = () => { sfx('click'); const k = b.dataset.k; k === 'f' ? two() : end(k); });
    };
    const two = () => page('مين هيعيش في البيت؟ 🏠', [f ? ['g', '👭', 'بنات بس', 'ولاد مش هيعرفوا يدخلوا'] : ['b', '👬', 'ولاد بس', 'بنات مش هيعرفوا يدخلوا'], ['x', '👫', 'بنات وولاد', 'كل نوع في أوضة لوحده']]);
    $('modalClose').addEventListener('click', bye);
    page('البيت ده لمين؟ 🏠', [['', '💑', 'بيت حبايب', f ? 'ليكي إنتي وحبيبك' : 'ليك إنت وحبيبتك'], ['f', '🙌', 'بيت صحاب', `${CAP > 2 ? `لحد ${CAP} صحاب` : f ? 'ليكي إنتي وصاحبتك' : 'ليك إنت وصاحبك'}، ولكل واحد سرير ودولاب`]]);
  });
}
// بيت الصحاب: كوده بينزل دلوقتي، والأوضتين بيتظبطوا قبل ما ندخل
async function setKind(kind) {
  K.fr = !!kind; K.t = kind || ''; if (!kind) return;
  $('lobbyMsg').textContent = 'بنرتّب الأوض… 🛏️';
  const G = await (window.__lazy ? window.__lazy('group') : import('./group.js?v=265'));
  K.api = await G.open({ net, world, kind, profile, $ });
}
// بيت بنات بس وإنت ولد؟ أو البيت كامل؟
async function noRoom(kind) {
  if (!fits(kind, profile.g)) return kind === 'g' ? 'ده بيت بنات بس، اختار شخصية بنت الأول 👧' : 'ده بيت ولاد بس، اختار شخصية ولد الأول 👦';
  if (net.offline) return null;
  const all = await link.wait(net.once('players'), { back: true }) || {}; if (all[net.uid]) return null;
  return Object.values(all).filter(d => d && d.name).length >= CAP ? 'البيت ده كامل 😅' : null;
}
function initLobby() {
  $('pName').value = profile.name || '';
  const gb = $('pGender').querySelectorAll('button');
  const markG = () => gb.forEach(b => b.classList.toggle('on', b.dataset.g === profile.g));
  const buildSw = () => modelPicker($('pickModel'), () => previewLook());
  gb.forEach(b => b.onclick = () => {
    profile.g = b.dataset.g;
    if (!MODELS[profile.g].includes(profile.look.model)) profile.look.model = MODELS[profile.g][0];
    buildSw();
    markG(); previewLook(); sfx('pop');
  });
  markG(); buildSw();
  if (params.get('h')) $('joinCode').value = params.get('h').toUpperCase().slice(0, 6);
  if (!online) $('offlineNote').classList.remove('hide');
  $('faceBtn').onclick = () => pickFace(applyMyFace); applyMyFace(store.get('face', null));
  $('faceDel').onclick = () => { store.set('face', null); applyMyFace(null); sfx('click'); toast('اتشالت الصورة ✅'); };
  previewLook();

  const ready = () => {
    profile.name = $('pName').value.trim();
    if (!profile.name) { $('lobbyMsg').textContent = 'اكتب اسمك الأول ✍️'; $('whoBox').open = true; $('pName').focus(); return false; }
    store.set('profile', profile); $('lobbyMsg').textContent = ''; return true;
  };
  const lock = on => document.querySelectorAll('#lobby .btn').forEach(b => b.disabled = on);
  const create = async () => {
    const kind = params.has('auto') ? '' : await askKind(); if (kind === null) return;
    lock(true); $('lobbyMsg').textContent = 'بنبني البيت… 🏗️';
    try { const code = await link.wait(net.create(profile, kind), { back: true, title: 'بنبني البيت…' }); saveKind(code, kind); await setKind(kind); enter(code, true); }
    catch (e) { if (!e.cancel) console.error(e); $('lobbyMsg').textContent = e.cancel ? '' : 'حصلت مشكلة في الاتصال، جرّب تاني'; }
    lock(false);
  };
  $('btnCreate').onclick = () => { if (gate.no('new')) return; if (ready()) homes && !params.has('auto') ? homes.beforeNew(create) : create(); };
  let joining = false;   // دوستين ورا بعض (أو دوسة مع الرجوع لوحده) كانوا بيدخّلوا البيت مرتين فوق بعض
  const doJoin = async (code, typed) => { if (joining || inGame) return; joining = true; try { await doJoin1(code, typed); } finally { joining = false; } };
  const doJoin1 = async (code, typed) => {
    if (!ready()) return;
    code = (code || '').trim().toUpperCase();
    if (code.length !== 6) { $('lobbyMsg').textContent = 'الكود 6 حروف'; return; }
    lock(true); $('lobbyMsg').textContent = 'بندخل البيت…';
    let ok; try { ok = await link.wait(net.join(code, profile), { back: true }); if (ok === null) return; }
    catch (e) { net.jn = (net.jn || 0) + 1; lock(false); $('lobbyMsg').textContent = e.cancel ? '' : 'النت بطيء شوية، جرّب تاني'; return; }
    if (ok) {
      try {
        const kind = await link.wait(readKind(net, code), { back: true }); K.fr = !!kind; K.t = kind;
        await whoAmI(typed);
        const no = kind && await noRoom(kind); if (no) { K.fr = false; K.t = ''; lock(false); $('lobbyMsg').textContent = no; return; }
        await setKind(kind);
      } catch (e) { if (!e.cancel) console.error(e); K.fr = false; K.t = ''; lock(false); $('lobbyMsg').textContent = e.cancel ? '' : 'النت بطيء شوية، جرّب تاني'; return; }
    }
    lock(false); if (inGame || trial) return;   // بدأ التجربة والدخول لسه في السكة
    if (ok) return enter(code);
    const had = homes && homes.has(code), why = await gate.denied(code); $('lobbyMsg').textContent = why || (await wipe.was(net, code) && had ? 'البيت ده اتمسح نهائي، وشلناه من بيوتك' : 'الكود ده غلط أو البيت مش موجود 🤔');
  };
  lobbyJoin = c => doJoin(c);
  $('btnJoin').onclick = () => doJoin($('joinCode').value, true);
  $('btnRejoin').onclick = () => doJoin(store.get('house'));
  $('btnTrial').onclick = () => { profile.name = $('pName').value.trim() || profile.name; sfx('click'); link.askTrial(); };
  // بيوتنا (نسخة 177): كارت لكل بيت، والتبديل بينهم، والرجوع من موبايل جديد
  homes = initHomes({ wipe: c => wipe.from(net, c), $, store, esc, modal, toast, sfx, showCode, net: () => net, inGame: () => inGame, away: () => place !== 'home', join: doJoin, profile: () => profile,
    setProfile: p => { profile.name = p.name; profile.g = p.g || profile.g; if (p.look && p.look.model) profile.look = p.look; store.set('profile', profile); $('pName').value = profile.name; markG(); buildSw(); previewLook(); } });
  return homes.lobby();
}

/* ============ النت البطيء والتجربة (نسخة 179، الشاشات في link.js) ============ */
let trial = false, trialAsked = false;
// فتح الصفحة من جديد، ولو home بندخل البيت على طول
function reopen(home) {
  store.set('live', null); if (home && store.get('house', null)) store.set('go', { code: store.get('house'), t: Date.now() });
  window.__reloading = true; const q = new URLSearchParams(location.search); ['h', 'auto', 'r', 'old'].forEach(k => q.delete(k));
  location.replace(location.pathname + (String(q) ? '?' + q : ''));
}
// التجربة: بيت فاضي محفوظ على الموبايل لوحده. مبتلمسش بيتكم ولا كوده ولا القايمة
async function startTrial() {
  if (!homes) { trialAsked = true; return; }
  if (trial || inGame) return; trial = true; if (!net || !net.offline) net = new LocalNet();
  profile.name ||= 'لاعب'; K.fr = false; K.t = ''; enter(await net.create(profile, ''), true);
}
const link = initLink({ $, sfx, reload: reopen, startTrial, gender: () => profile.g,
  kick: hard => { if (net && net.kick) (hard || (net.linked && !net.meRef)) && net.kick(); else if (hard && window.__netKick) window.__netKick(); } });

// لوحة التحكم (js/gate.js): اللعبة مقفولة، أو لاعب أو بيت واقف، أو ميزة مقفولة، أو إعلان، أو هدية
let lobbyJoin = null;
const gate = initGate({ store, toast, sfx, coinFly, reload: reopen, profile: () => profile, inGame: () => inGame && !trial, join: c => lobbyJoin && lobbyJoin(c),
  quiet: () => place === 'night' || !$('loading').classList.contains('hide') || !$('modal').classList.contains('hide') || drive.active || (inGame && !ecoLoaded),
  onOff: () => { if (!inGame) return; const on = tvRaw && !gate.off('tv'); if (!!shared.tv !== on) { shared.tv = on; setTV(on); } if (gate.off('mic') && liveApi && liveApi.close) liveApi.close(); } });
// مسح البيت نهائي بموافقة كل اللي فيه (js/wipe.js)
const wipe = initWipe({ $, store, esc, modal, toast, sfx, reload: reopen, open: c => homes && homes.open(c), profile: () => profile,
  quiet: () => place === 'night' || !$('loading').classList.contains('hide') || !$('modal').classList.contains('hide') || drive.active || !ecoLoaded,
  forget: code => { homes && homes.drop(code); if (store.get('house', null) === code) store.set('house', null); try { localStorage.removeItem('beitna_pos_' + code); for (const k of ['beitna_as', 'beitna_kinds']) { const m = JSON.parse(localStorage.getItem(k) || '{}') || {}; if (code in m) { delete m[code]; localStorage.setItem(k, JSON.stringify(m)); } } } catch { } } });
let tvRaw = false;   // التلفزيون زي ما هو عند البيت، حتى لو مقفول من لوحة التحكم

/* ============ لو اللعبة قفلت لوحدها ترجع تاني على طول ============ */
// وإنت جوه البيت بنكتب "لسه شغال" كل كام ثانية. لو الصفحة اتقفلت فجأة (الموبايل قفلها) وفتحتها تاني بسرعة، بندخّلك البيت على طول
function beat() { if (inGame && !trial && !document.hidden) store.set('live', { code: store.get('house'), t: Date.now() }); }
addEventListener('pagehide', () => { if (window.__reloading) return; const l = store.get('live', null); if (l) store.set('live', { ...l, clean: true }); });
// تاب تاني مفتوح وشغال؟ يبقى دي مش قفلة، ومينفعش ندخل لوحدنا ونوقّفه (نسخة 179)
let tabs = null; try { tabs = new BroadcastChannel('beitna_tabs'); tabs.onmessage = e => { if (e.data === 'who' && inGame && !trial && !(net && net.out)) tabs.postMessage('me'); }; } catch { }
const otherTab = () => new Promise(r => { if (!tabs) return r(false); const f = e => { if (e.data === 'me') { tabs.removeEventListener('message', f); r(true); } }; tabs.addEventListener('message', f); tabs.postMessage('who'); setTimeout(() => { tabs.removeEventListener('message', f); r(false); }, 300); });
async function resumeIfCrashed() {
  const l = store.get('live', null); if (!l || await otherTab()) return; store.set('live', null);
  if (inGame || l.clean || !l.code || l.code !== store.get('house') || Date.now() - l.t > 3 * 60e3 || !profile.name || params.has('local')) return;
  const n = store.get('crashes', []).filter(t => Date.now() - t < 15 * 60e3); n.push(Date.now()); store.set('crashes', n);
  if (n.length >= 2 && !lite) store.set('liteUntil', Date.now() + 24 * 3600e3);
  if (n.length >= 4) return;   // لو بتقفل كتير ورا بعض نسيبك تدخل بنفسك
  $('lobbyMsg').textContent = 'اللعبة قفلت فجأة، بنرجّعك البيت… 🏠';
  $('btnRejoin').click();
}
// لو كارت الشاشة وقع (بيحصل على الموبايل) ومرجعش لوحده، بنعيد تحميل الصفحة وبترجع البيت على طول
let glLostT = 0;
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); clearTimeout(glLostT); glLostT = setTimeout(() => { beat(); window.__reloading = true; location.reload(); }, 5000); });
canvas.addEventListener('webglcontextrestored', () => { clearTimeout(glLostT); renderer.shadowMap.needsUpdate = true; });

/* ============ دخول البيت ============ */
// ملو الشاشة على أندرويد. مفيش قفل على الطول من نسخة 193: اللعبة شغالة بالطول وبالعرض
async function goFull() {
  if (!isMobile || inApp) return;
  try { if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { }
  if (!goFull.free) { goFull.free = 1; try { await screen.orientation.lock('any'); } catch { try { screen.orientation.unlock(); } catch { } } }   // اللي مسطّبها من زمان كانت مقفولة على الطول
}
document.addEventListener('click', () => { if (inGame) goFull(); }, { once: false, passive: true });
// دخول البيت كله ورا شاشة قصيرة لحد ما حاجات بيتكم توصل وتجهز، بدل ما تدخل والشاشة تقف كذا مرة (نسخة 175)
async function coverEnter() {
  const t0 = performance.now(), past = () => performance.now() - t0, nap = ms => new Promise(r => setTimeout(r, ms));
  black(true);
  while (past() < 5000 && !(me && (me.model || me.fallback) && ecoLoaded && past() > 900)) await nap(50);
  // بيتكم لسه موصلش (نت بطيء): بنستناه، بدل ما تدخل على بيت شكله فاضي وفلوسه صفر (نسخة 179)
  if (!net.offline) await link.wait(net.homeIn, { after: 800, back: () => reopen(false), title: 'بنوصّل بيتكم…' }).catch(() => { });
  await nap(250); await settle(4500); black(false);
  nyAuto();
}
// احتفال راس السنة 2027 (نسخة 262، js/newyear.js): أول مرة كل واحد يدخل بيته من 1 لحد 7 يناير، وتاني من الإعدادات لحد آخر يناير. مش في بيت الصحاب
let nyApi = null;
const NY = [Date.UTC(2026, 11, 31, 22), Date.UTC(2027, 0, 7, 22), Date.UTC(2027, 0, 31, 22)];
function nyLoad() {
  if (nyApi) return Promise.resolve(nyApi);
  return (window.__lazy ? window.__lazy('newyear') : import('./newyear.js?v=265')).then(m => nyApi || (nyApi = m.initNewYear({
    ac: audioCtx, duck, duckNow, voiceMode, store, toast, code: () => store.get('house', '') || '', myName: () => profile.name || '', myG: () => profile.g,
    mateName: () => { for (const o of others.values()) if (o.data && o.data.name && o.data.g && o.data.g !== profile.g) return o.data.name; return ''; },
    hold: on => { holdDraw = Math.max(0, holdDraw + (on ? 1 : -1)); },
  })));
}
function nyAuto() {
  const t = Date.now(); if (trial || K.fr || (!params.has('nytest') && (t < NY[0] || t >= NY[1]))) return;
  if (!params.has('nytest') && store.get('ny2027_' + (store.get('house', '') || ''), 0)) return;
  nyLoad().then(a => params.has('nytest') ? a.replay() : a.auto()).catch(e => console.warn('ny', e));
}
function enter(code, isNew) {
  window.__tIn = performance.now();
  goFull();
  if (!trial) store.set('house', code);
  if (!net.offline) net.homeIn = Promise.all([net.once('players'), net.once('eco')]);
  beat(); setInterval(beat, 4000);
  if (preview) { scene.remove(preview.root); preview.dispose(); preview = null; }
  coverEnter();
  $('lobby').classList.add('hide'); $('hud').classList.remove('hide');
  $('hudCode').textContent = code;
  controls.autoRotate = false;
  me = new Character({ g: profile.g, look: profile.look, name: profile.name });
  if (trial) { ['btnCode', 'btnHomes'].forEach(k => $(k).classList.add('hide')); link.trial(!!store.get('house', null)); }
  if (net.onState) { net.onRefuse = refuse; net.onOut = () => { holdDraw = 1e6; link.out(); }; net.onState((up, weak) => { netUp = up; showPartner(); link.state(up, weak); }); }
  const spawn = store.get('pos_' + code, null);
  if (spawn && grid.freeAt(spawn[0], spawn[1])) me.place(spawn[0], spawn[1], Math.PI); else me.place(-4 + (profile.g === 'f' ? .6 : -.6), 8, Math.PI);
  scene.add(me.root);
  me.tag = makeTag(profile.name);
  inGame = true;
  net.start && net.start();
  publish({});
  net.onPlayers(onPlayers);
  net.onChat(onChat);
  net.onEvent(onEvent);
  try { startLive(); } catch (e) { console.warn('live', e); }
  if (!trial) gate.enter(code, K.t); wipe.enter(net, code);
  net.onShared((k, v) => { if (k === 'tv') { tvRaw = !!v; v = !!v && !gate.off('tv'); } shared[k] = v; if (k === 'tv') { setTV(v); checkTogether(); } if (k === 'clothes') showClothes(v !== false); chores && chores.shared(k, v); tvApi && tvApi.onShared(k, v); });
  controls.target.set(me.pos.x, 0, me.pos.z);
  if (isMobile) camera.position.set(me.pos.x + 4.5, 10, me.pos.z + 10); else camera.position.set(me.pos.x + 6, 13, me.pos.z + 13);
  if (K.fr) { delete TASKS.hug; TASKS.hi5 = { t: 'اضربوا كفّك مع بعض', ic: '🙌', r: { coins: 20, xp: 20, love: 6 } }; Object.assign(EVT.mom, { t: 'ماما جاية زيارة! نضّفوا البيت بسرعة' }); ROOM_N.baby = 'الأوضة التانية'; }
  initLife();
  net.on('outing', onOuting);
  const myFace = store.get('face', null); if (myFace) { me.setFace(myFace); net.set('faces/' + net.uid, myFace); }
  net.on('typing', v => { typing = v || {}; updateTyping(); });
  aiTalk.hook(net);
  net.on('faces', v => { faces = v || {}; others.forEach((o, uid) => o.char.setFace(faces[uid] || null)); });
  if (!K.fr && !duel) duel = initDuel({
    net, scene, world, toast, walkTo, publish, goIdle, cancelTimed, sitAt, grid: () => grid, me: () => me, state: () => state, partner, place: () => place, solo: () => !inGame || busy, myName: () => profile.name, myG: () => profile.g,
    inside: (x, z) => insideHouse(x, z), viewH: () => viewH, onResult: onVersusResult, light: cutLight, dark: () => powerOut || forceDark,
  });
  if (!K.fr && !wishes) wishes = initWish({
    net, scene, world, sfx, toast, walkTo, publish, goIdle, reward, me: () => me, partner, place: () => place, setBusy: x => (busy = x), light: cutLight, dark: () => powerOut || forceDark, far: (x, z) => Math.hypot(camera.position.x - x, camera.position.z - z) > 22,
  });
  if (!K.fr && !ps) ps = initPS({
    scene, camera, controls, renderer, net, world, toast, sfx, reward, modal, openPanel, loopOn, loopOff, store, today, publish, goIdle, cancelTimed, sitAt, $, me: () => me, state: () => state, mates: matesHere, mateBy, place: () => place,
    myName: () => profile.name, myG: () => profile.g, setBusy: x => (busy = x), cap30: () => fps.cap === 30, input: () => venueCtx.input(), look: () => profile.look,
    lazy: k => window.__lazy ? window.__lazy(k) : import('./console.js?v=265'), tvIs: () => !!shared.tv, tvOn: () => { if (!shared.tv) { net.setShared('tv', true); if (net.offline) setTV(true); } }, tvOff: () => { net.setShared('tv', false); if (net.offline) setTV(false); }, tvGone: () => !!(thief && thief.tvGone()),
    chars: () => [me, ...[...others.values()].map(o => o.char), ...(guests && guests.walkers ? guests.walkers() : []), ...(lifeApi ? lifeApi.walkers() : []), ...(dailyApi ? dailyApi.walkers() : [])], busySeats: () => new Set([...others.values()].filter(o => o.data?.on && (o.data.place || 'home') === place && o.data.obj).map(o => o.data.obj + (o.data.sp || 0))),
    people: () => [{ c: me, u: net.uid, hold: state.hold === 'gp' }, ...[...others.entries()].map(([u, o]) => ({ c: o.char, u, hold: !!o.data?.on && o.data.hold === 'gp' }))], count: k => story && story.count && story.count(k), resync: u => { const o = others.get(u); if (o && o.data?.on) { o.warp = 1; applyRemote(o, o.data); } },
  });
  versus = initVersus({ duel: () => duel,
    extras: [
      { icon: '🙈', name: 'استغماية', fn: () => fun && fun.hsMenu() },
      { icon: '🏎️', name: 'سباق عربيات', fn: () => startRace() },
      { icon: K.fr ? '👻' : '🌑', name: 'ليلة رعب', fn: () => gate.no('night') ? 0 : K.fr ? fun && fun.horrorMenu() : night && night.menu() },
    ],
    net, myName: () => profile.name,
    partner: u => { const p = u ? mateBy(u) : partner(); return p ? { uid: p.uid, name: p.data.name } : null; },
    toast, onResult: onVersusResult,
  });
  if (!K.fr) babyApi = initBaby({ ai: () => aiTalk,
    net, world, scene, grid, params, pets: () => [dogApi && dogApi.dog && { p: dogApi.pos(), away: (x, z) => dogApi.req('aside', { x, z }) }, catApi && catApi.obj() && { p: catApi.obj(), away: (x, z) => catApi.req('aside', { x, z }) }].filter(q => q && q.p), subMenu: (name, actions) => showMenu({ id: 'babyfun', name, actions }, ...menuXY),
    me: () => me, partner, myName: () => profile.name, myG: () => profile.g,
    onlineUids: () => [...[...others.entries()].filter(([, o]) => o.data?.on).map(([u]) => u), ...(lifeApi && lifeApi.maidHere() ? ['maid'] : [])],
    allChars: () => [me, ...[...others.values()].map(o => o.char), lifeApi && lifeApi.maidHere() ? lifeApi.maidChar() : null].filter(Boolean),
    charOf: uid => uid === net.uid ? me : uid === 'maid' ? lifeApi && lifeApi.maidChar() : others.get(uid)?.char,
    toast, reward, walkTo, publish, modal, openPanel, flyEmoji, makeTag, bubble, emote,
    doors: () => doors, inside: (x, z) => insideHouse(x, z), camera,
    place: () => place, venue: () => dests[place], placeChars: () => venueCtx.chars(), tripCar: () => trip && trip.active && trip.car ? { body: trip.car.body, seat: trip.car.seat, P: trip.car.P } : null,
    project: v => { v3.copy(v).project(camera); return { x: (v3.x * .5 + .5) * VW, y: (-v3.y * .5 + .5) * viewH, vis: v3.z < 1 }; },
    eco: () => eco, levelOf, setBusy: x => (busy = x), openBabyPanel: () => babyApi.panel(),
    light: cutLight, dark: () => powerOut || forceDark,
    busyTub: () => [me, ...[...others.values()].map(o => o.char)].some(c => c && c.root.visible && c.mode === 'soak'),
    hasBottle: () => !!(kitchen && kitchen.hasBottle()), useBottle: () => !!(kitchen && kitchen.useBottle()),
    maid: () => lifeApi && lifeApi.maid && lifeApi.maid.kid, guests: () => guests, sitAt, goIdle, state: () => state, held: () => !!state.hold, paired: () => !!(lift && lift.on) || !!(couple && couple.kiss && couple.kiss.on),
  });
  if (!K.fr) couple = initCouple({ inside: (x, z) => insideHouse(x, z),
    cold: () => dailyApi && dailyApi.cold(),
    scene, net, world, toast, sfx, esc, walkTo, publish, goIdle, cancelTimed, flyEmoji, bubble, reward, today,
    me: () => me, state: () => state, partnerHere, mates: matesHere, mateBy, myName: () => profile.name, myG: () => profile.g, place: () => place, grid: () => grid,
    joying: () => joyWas, isNight: () => isNight, isBusy: () => busy, sitAt, tvOn: () => { if (!shared.tv) { net.setShared('tv', true); if (net.offline) setTV(true); } },
    hugStarted: () => { startTimed('hug'); completeTask('hug'); story && story.count('hug'); },
    camera, carry: () => lift && lift.on ? lift : null, charOf: u => others.get(u)?.char || null, cold: () => !!(dailyApi && dailyApi.cold()), kissed: n => dailyApi && dailyApi.mood && dailyApi.mood.good('kiss', n), mem: (key, text) => net.tx('album/' + key, cur => cur ? undefined : { text, t: net.now() }),
  });
  // يشيل حبيبته في البيت (نسخة 199)
  if (!K.fr) lift = initLift({
    kiss: () => couple && couple.kiss.held(), kissing: () => !!(couple && couple.kiss.on), askKiss: () => couple && couple.kiss.ask(),
    net, world, toast, sfx, walkTo, publish, cancelTimed, reward, today, showMenu, hideMenus: () => { hideMenu(); $('emotes').classList.add('hide'); },
    me: () => me, state: () => state, partnerHere, myName: () => profile.name, myG: () => profile.g, place: () => place, grid: () => grid,
    busy: () => busy || !!(build && build.active) || !!(pics && pics.camHold()), letGo: () => { followHand = false; couple && couple.letGo(true); pillow && pillow.letGo(); },
    hunger: u => kitchen ? kitchen.hungerOf(u) : 100, tired: () => dailyApi ? dailyApi.health.tired(net.uid) || 0 : 0, cold: () => !!(dailyApi && dailyApi.cold()),
    mem: (key, text) => net.tx('album/' + key, cur => cur ? undefined : { text, t: net.now() }),
  });
  if (params.has('sleeptest') && params.has('local')) setTimeout(() => import('./sleeptest.js?v=265').then(m => m.run({ sleep: sleepApi, setOutfit: o => { profile.look.outfit = o; delete profile.look.prev; me.setLook(profile.look); }, world, me: () => me, state: () => state, useItem, others, Character, makeTag, scene, goIdle })), 2500);
  if (params.has('weartest') && params.has('local')) setTimeout(() => import('./weartest.js?v=265').then(m => m.run({ THREE, world, me: () => me, state: () => state, useItem, others, Character, makeTag, scene, walkTo, now: () => net.now(), bathDbg: () => bath.dbg() })), 2500);
  if (params.has('fixtest') && params.has('local')) setTimeout(() => import('./fixtest.js?v=265').then(m => m.run({ THREE, world, bath, me: () => me, state: () => state, useItem, others, scene, walkTo, now: () => net.now(), bathDbg: () => bath.dbg() })), 2500);
  if (params.has('bathtest') && params.has('local')) setTimeout(() => import('./bathtest.js?v=265').then(m => m.run({ bath, rooms, world, me: () => me, state: () => state, useItem, others, Character, makeTag, scene, params, walkTo, now: () => net.now(), bathDbg: () => bath.dbg() })), 2500);
  if (selfTest) setTimeout(() => import('./selftest.js?v=265').then(m => m.run({ kitchen, couple, world, me: () => me, state: () => state, useItem, $, others, Character, makeTag, scene, emote, partner })), 1500);
  kitchen = initKitchen({
    scene, net, world, $, toast, sfx, loopOn, loopOff, esc, reward, completeTask, completeByAct, walkTo, publish, goIdle, cancelTimed, flyEmoji, bubble, openPanel, today,
    playMini: selfTest ? async () => ({ stars: 2 }) : playMini, fast: selfTest, store, viewH: () => viewH, cutLight, prep: o => warm.later(o),
    me: () => me, state: () => state, partnerHere, mates: matesHere, mateBy, others: () => others, allChars: () => [me, ...[...others.values()].map(o => o.char)].filter(Boolean),
    myName: () => profile.name, myG: () => profile.g, place: () => place, inGame: () => inGame, grid: () => grid, mobile: isMobile,
    burning: () => !!(fireApi && fireApi.on()), chores: () => chores, mateChores: () => choreMates(), setBusy: x => (busy = x), emo: actEmoji, panelKind: () => $('panel').classList.contains('hide') ? null : $('panel').dataset.kind,
    baby: () => babyApi && babyApi.info, mateExtra: p => [...(lift ? lift.mateActions(p) : []), ...(dailyApi ? dailyApi.mateActions(p) : []), ...(lifeApi ? lifeApi.mateActions(p) : []), ...(couple ? couple.mateActions(p) : []), ...(bath ? bath.mateActions(p) : []), ...(sleepApi ? sleepApi.mateActions(p) : []), ...(shop ? shop.mateActions(p) : [])], shop: () => shop, extraProp: h => shop && shop.extraProp(h), ownProp: t => !!(dailyApi && dailyApi.ownProp(t)), ate: (d, o) => dailyApi && dailyApi.ate(d, o), did: k => dailyApi && dailyApi.did(k), drank: (k, by) => dailyApi && dailyApi.drank(k, by), covered: by => dailyApi && dailyApi.covered(by), babyAct: id => babyApi && babyApi.act(id), get story() { return story; },
  });
  // الجوع بيبان على الشخصية (نسخة 127)
  if (!hungerApi) hungerApi = initHunger({
    me: () => me, others: () => others, uid: () => net.uid || 'me', myG: () => profile.g, hungerOf: u => kitchen ? kitchen.hungerOf(u) : 70,
    sfx, publish, goIdle, toast, inGame: () => inGame, busy: () => busy,
    loveDrop: n => net.tx('eco', cur => cur ? { ...cur, love: Math.max(0, (cur.love || 0) - n) } : undefined),
  });
  if (params.has('hungertest') && params.has('local')) setTimeout(() => import('./hungertest.js?v=265').then(m => m.run({ hunger: hungerApi, kitchen, net, me: () => me, emote, useItem, world, $ })), 2500);
  bath = initBath({
    scene, net, world, $, toast, sfx, loopOn, loopOff, esc, reward, completeByAct, walkTo, publish, goIdle, flyEmoji, bubble, today,
    me: () => me, state: () => state, partnerHere, mates: matesHere, mateBy, others: () => others, allChars: () => [me, ...[...others.values()].map(o => o.char)].filter(Boolean),
    myName: () => profile.name, myG: () => profile.g, place: () => place, inGame: () => inGame, mobile: isMobile, emo: actEmoji, washed: w => dailyApi && dailyApi.washed(w), kidIn: () => babyApi && babyApi.kbath && babyApi.kbath.on() ? (babyApi.info && babyApi.info.name) || 'النونو' : '',
  });
  if (!tvApi) tvApi = initTV({
    scene, camera, world, canvas, sfx, toast, net: () => net,
    me: () => me, others: () => others, home: () => place === 'home' && inGame && !(drive.active) && !(shop && shop.psOn()), powerOut: () => powerOut || !!(thief && thief.tvGone()),
    inside: (x, z) => insideHouse(x, z), sfxOn: () => isSfx(), night: () => isNight,
    muffle: (x, z, tx, tz) => doors ? doors.muffle(x, z, tx, tz) * (doors.roomOf(x, z) !== doors.roomOf(tx, tz) ? .7 : 1) : 1,
    uiBusy: () => !$('setSheet').classList.contains('hide') || !$('chat').classList.contains('hide') || !$('panel').classList.contains('hide') || !$('modal').classList.contains('hide'),
    setOn: on => { net.setShared('tv', on); if (net.offline) setTV(on); },
  });
  if (params.has('seatprobe') && params.has('local')) import('./seatprobe.js?v=265').then(m => m.run({ world, me: () => me, useItem, goIdle }));
  if (params.has('perftest') && params.has('local')) setTimeout(() => import('./perftest.js?v=' + Date.now()).then(m => m.run({ me: () => me, net, tv: () => tvApi, ver: VER })), 500);
  if (params.has('tvtest') && params.has('local')) setTimeout(() => import('./tvtest.js?v=265').then(m => m.run({ tv: tvApi, world, me: () => me, useItem, goIdle, shared, evNow: () => evNow, evData: () => evData, $ })), 2500);
  rooms = initRooms({ spot: lights.spot,
    scene, net, world, toast, sfx, walkTo, publish, goIdle, me: () => me, place: () => place, isNight: () => isNight, inGame: () => inGame,
    onLight: () => { poolT = 0; updateSky(); }, hasOutfit: k => !!(shop && shop.hasOutfit(k)), power: () => powerOut || forceDark ? 0 : 1,
  });
  rooms.newLamps.forEach(l => lampLights.push(l));
  const setOutfit = o => { profile.look.outfit = o; store.set('profile', profile); bath && bath.dress(); me.setLook(profile.look); publish({}); };
  const sleepCtx = {
    scene, world, net, sfx, toast, walkTo, publish, completeByAct, emo: actEmoji, me: () => me, state: () => state, partnerHere, mates: matesHere, mateBy, place: () => place, myG: () => profile.g, myName: () => profile.name,
    allChars: () => [me, ...[...others.values()].map(o => o.char)].filter(Boolean),
    look: () => profile.look, saveLook: () => { store.set('profile', profile); me.setLook(profile.look); publish({}); },
    setOutfit, mateSpot, lostSpot,
  };
  if (K.fr) {
    K.api.start({ sleepCtx, initSleep, toast, sfx, walkTo, publish, goIdle, cancelTimed, startTimed, completeTask, flyEmoji, me: () => me, partnerHere, mates: matesHere, mateBy, grid: () => grid,
      scene, camera, controls, reward, modal, openPanel, bubble, loopOn, loopOff, store, esc, black: on => black(on), setBusy: x => (busy = x), setDark: on => { forceDark = on; updateSky(); }, place: () => place, myName: () => profile.name, myG: () => profile.g, hs: () => fun.hs, roomOf: (x, z) => doors.roomOf(x, z),
      oldGames: () => versus && versus.open(), cap30: () => fps.cap === 30, putConsole: () => { placeShopItem(world, 'ps'); const p = world.items.ps; if (p) { p.name = 'جهاز الألعاب 🎮'; p.actions = [{ id: 'ps', label: 'العبوا ⚽🏎️' }]; } }, lazy: k => window.__lazy ? window.__lazy(k) : k === 'console' ? import('./console.js?v=265') : k === 'style' ? import('./style.js?v=265') : k === 'party' ? import('./party.js?v=265') : import('./games.js?v=265'), renderer, input: () => venueCtx.input(), skinFace, OUTFITS, look: () => profile.look, saveSty: s => { if (s) profile.look.sty = s; else delete profile.look.sty; store.set('profile', profile); publish({}); },
      sit: (id, sp) => { const it = world.items[id], s = it && it.spots[sp]; if (!s) return false; cancelTimed(); me.clearPose(); me.path = []; me.onArrive = null; me.place(s.ax, s.az, me.yaw); me.setPose('sit', s); publish({ act: 'sit', obj: id, sp, face: null, hold: 'pad' }); return true; }, resync: u => { const o = others.get(u); if (o && o.data?.on) { o.warp = 1; applyRemote(o, o.data); } } });
    sleepApi = K.api.sleep;
  } else sleepApi = initSleep(sleepCtx);


  const people = () => [{ uid: net.uid || 'me', name: profile.name, g: profile.g, model: profile.look?.model }, ...[...others.entries()].map(([u, o]) => ({ uid: u, name: o.data?.name, g: o.data?.g, model: o.data?.look?.model }))].filter(p => p.name);
  pillow = initPillow({
    beds: world.beds, scene, net, world, toast, sfx, esc, walkTo, publish, goIdle, cancelTimed, flyEmoji, bubble, reward, today,
    me: () => me, state: () => state, partnerHere, mates: matesHere, mateBy, others: () => others, allChars: () => [me, ...[...others.values()].map(o => o.char)].filter(Boolean),
    myName: () => profile.name, myG: () => profile.g, place: () => place, grid: () => grid, mobile: isMobile,
    guestChars: () => guests ? guests.chars() : [], onGuestHit: gi => guests && guests.onGuestHit(gi), guestHitFx: (gi, f) => guests && guests.guestHitFx(gi, f),
  });
  if (!K.fr) guests = initGuests({ ai: () => aiTalk,
    scene, net, world, toast, sfx, esc, walkTo, publish, goIdle, cancelTimed, flyEmoji, bubble, reward, today, makeTag, screenOf, params, Character, people,
    me: () => me, state: () => state, partnerHere, mates: matesHere, mateBy, others: () => others, myName: () => profile.name, myG: () => profile.g, place: () => place, inGame: () => inGame, grid: () => grid,
    frontOpen: ms => doors && doors.hold('front', ms),
    evType: () => evNow && !evData.done ? evNow.type : null, holdProp: (c, h) => kitchen && kitchen.holdProp(c, h), momOut: w => !!(inhome && inhome.out(w)), momRate: (w, dl) => inhome && inhome.rate(w, dl), ringing: () => !!(shop && shop.ringing()), mess: () => ({ ...(pillow ? pillow.mess() : { feathers: 0, pillows: 0 }), tidy: dailyApi ? dailyApi.tidy() : 1 }), baby: () => babyApi && babyApi.info, kid: () => babyApi && babyApi.guest,
  });
  // 📞 بيوت الأهل: علبة أكل على الباب ومكالمة عتاب (نسخة 187)
  if (!K.fr && !inhome) inhome = initInhome({
    get net() { return net; }, quiet: () => !playing() && $('modal').classList.contains('hide'), world, toast, sfx, esc, modal, reward, walkTo, publish, goIdle, bubble, today, params, me: () => me, myG: () => profile.g, place: () => place, inGame: () => inGame, hour: () => cairoHour(), local: params.has('local'),
    fed: n => kitchen && kitchen.ateSnack(n), nameOf: u => others.get(u)?.data?.name, host: () => ![...others].some(([u, o]) => o.data?.on && u < net.uid),
    people: () => [{ uid: net.uid, name: profile.name, g: profile.g, on: 1 }, ...[...others.entries()].map(([u, o]) => ({ uid: u, name: o.data?.name, g: o.data?.g, on: o.data?.on && (o.data.place || 'home') === 'home' }))].filter(p => p.name),
  });
  if (!shop) shop = initShop({
    scene, net, world, toast, sfx, esc, params, walkTo, publish, goIdle, cancelTimed, sitAt, flyEmoji, bubble, reward, today, makeTag, screenOf, Character, modal, openPanel, $, loopOn, loopOff, payAnim, levelOf,
    me: () => me, state: () => state, partnerHere, mates: matesHere, mateBy, others: () => others, myName: () => profile.name, myG: () => profile.g, place: () => place, inGame: () => inGame, grid: () => grid,
    inside: (x, z) => insideHouse(x, z), mobile: isMobile, holdProp: (c, h) => kitchen && kitchen.holdProp(c, h), eco: () => eco, owned: () => owned, house: () => store.get('house'), noPower: () => powerOut, ps: () => ps,
    frontOpen: ms => doors && doors.hold('front', ms), tvGone: () => !!(thief && thief.tvGone()), buyTV: back => thief && thief.buyTV(back),
    nameOf: u => others.get(u)?.data?.name, panelKind: () => $('panel').classList.contains('hide') ? null : $('panel').dataset.kind, get story() { return story; },
    tvOn: () => { if (!shared.tv) { net.setShared('tv', true); if (net.offline) setTV(true); } },
    focus: id => { const it = world.items[id]; if (it) lookAtSpot(it.x, it.z); },
  });
  if (params.has('shoptest') && params.has('local')) setTimeout(() => import('./shoptest.js?v=' + Date.now()).then(m => m.run({ shop, kitchen, world, me: () => me, state: () => state, useItem, others, Character, makeTag, scene, net, $, eco: () => eco, owned: () => owned, emote })), 2500);
  if (params.has('tagtest') && params.has('local')) setTimeout(() => import('./tagtest.js?v=' + Date.now()).then(m => m.run({ me: () => me, camera, controls, world, net, headUp: () => headUp, gift: { tooSoon: giftTooSoon } })), 2500);
  if (params.has('rig') && params.has('local')) window.__g = { K, get night() { return night; }, apart, garage, get chores() { return chores; }, get wishes() { return wishes; }, get live() { return liveApi; }, get trip() { return trip; }, startRace, get race() { return raceD; }, lift, THREE, scene, camera, controls, renderer, world, net, others, payAnim, Character, makeTag, useItem, walkTo, sitAt, goIdle, emote, onEvent, onPlayers, applyRemote, startTrip, dests, me: () => me, state: () => state, grid: () => grid, enterPlace: p => enterPlace(p), setFollow: v => { follow = v; }, get cam3() { return cam3; }, setCam: v => setCam(v), tap: (x, y) => tap(x, y, true), joy, startRain: () => startRain(), profile, setTV, get batch() { return batch; }, get api() { return { duel, ps, versus, real, real2, kitchen, couple, bath, baby: babyApi, sleep: sleepApi, toilet: toiletApi, rooms, life: lifeApi, fun, prank, story, thief, guests, shop, pillow, doors, fire: fireApi, hunger: hungerApi, cat: catA, dog: dogA, tv: tvApi, drive: () => drive, ensureDrive: () => ensureDrive(), daily: dailyApi }; } };   // تجربة الحركات (rig) على الجهاز بس
  if (params.has('cattest') && params.has('local')) window.__t = { life: () => lifeApi, onPlayers, grid: () => grid, setPlace: p => setWorkPlace(p), state: () => state, onEvent: ev => onEvent(ev), cat: () => catA(), dog: () => dogA(), guests: () => guests, me: () => me, world, net, useItem, walkTo, others, Character, makeTag, scene, camera, controls, shop: () => shop, thief: () => thief, THREE, setFollow: v => { follow = v; } };
  if (params.has('errtest') && params.has('local')) setTimeout(() => import('./errtest.js?v=' + Date.now()).then(m => m.run({ me: () => me, camera: () => camera, target: () => controls.target, headUp: () => headUp, tagOver: () => tagOver, setHeadUp: v => { headUp = v; }, cat: () => catApi && catApi.obj(), THREE, useCat: id => useCat({ id }), catApi: () => catApi })), 1500);
  if (params.has('lighttest') && params.has('local')) setTimeout(() => import('./lighttest.js?v=' + Date.now()).then(m => m.run({
    me: () => me, world, rooms, night: () => isNight, lamps: () => lampLights, keyOf: l => l.outdoor ? 'out' : l.lk ? l.lk : doors.roomOf(l.pos[0], l.pos[2]) === 'main' ? (l.pos[0] < 0 ? 'liv' : 'kit') : doors.roomOf(l.pos[0], l.pos[2]),
    shade: k => scene.children.filter(o => o.isMesh && o.renderOrder === 5 && o.material.color && o.material.color.getHexString() === '05070e').find(o => doors.roomOf(o.position.x, o.position.z) === k || (k === 'liv' && o.position.x < 0 && o.position.z > 0) || (k === 'kit' && o.position.x > 0 && o.position.z > 0))?.material.opacity ?? -1,
    emis: k => Math.max(0, ...lampLights.filter(l => !l.outdoor && !l.lk && (k === 'liv' ? l.pos[0] < 0 && l.pos[2] > 0 : k === 'kit' ? l.pos[0] > 0 && l.pos[2] > 0 : doors.roomOf(l.pos[0], l.pos[2]) === k)).map(l => l.shade.material.emissiveIntensity)),
    shared: () => net._get ? net._get('houses') : null,
    swY: () => ['sw_liv', 'bswitch', 'sw_kit'].map(id => +world.items[id].obj.position.y.toFixed(2)),
    pool: () => lights.pool.map(p => [+p.intensity.toFixed(1), p.position.toArray().map(v => +v.toFixed(1))]),
  })), 3000);
  if (params.has('realtest2') && params.has('local')) setTimeout(() => import('./realtest2.js?v=' + Date.now()).then(m => m.run({ me: () => me, others, Character, makeTag, scene, world, real2: () => real2, stepName, baby: () => babyApi, startRain: () => { if (!rain) startRain(); }, stopRain, onChat, net })), 3000);
  if (params.has('realtest') && params.has('local')) setTimeout(() => import('./realtest.js?v=' + Date.now()).then(m => m.run({ me: () => me, world, real: () => real, pulse: (id, s) => real.pulse(id, s) })), 3000);
  if (params.has('doorstest') && params.has('local')) setTimeout(() => import('./doorstest.js?v=' + Date.now()).then(m => m.run({ me: () => me, world, net, doors, fun })), 2500);
  if (params.has('raintest') && params.has('local')) setTimeout(() => import('./raintest.js?v=' + Date.now()).then(m => m.run({ rain: () => rain, startRain, camera })), 2500);
  if (params.has('wxtest') && params.has('local')) setTimeout(() => import('./wxtest.js?v=' + Date.now()).then(m => m.run({ weather: () => weather, rain: () => rain, evNow: () => evNow, world, clock: () => $('clock').textContent, clothesUp: () => clothesUp(), eventTick })), 2500);
  if (params.has('hstest') && params.has('local')) setTimeout(() => import('./hstest.js?v=' + Date.now()).then(m => m.run({ fun, me: () => me, world, net, $, scene, tap, camera })), 2500);
  if (params.has('hugtest') && params.has('local')) setTimeout(() => import('./hugtest.js?v=' + Date.now()).then(m => m.run({ me: () => me, others, Character, makeTag, scene, net, world, sleep: sleepApi, goIdle })), 2500);
  if (params.has('typtest') && params.has('local')) setTimeout(() => import('./typtest.js?v=' + Date.now()).then(m => m.run({ me: () => me, others, Character, makeTag, scene, net, onChat, showName, typing: () => typing })), 2500);
  if (params.has('audit') && params.has('local')) setTimeout(() => import('./audittest.js?v=' + Date.now()).then(m => m.run({ shop, kitchen, world, me: () => me, state: () => state, useItem, others, Character, makeTag, scene, net, showMenu })), 2500);
  if (params.has('gtest') && params.has('local')) setTimeout(() => import('./guesttest.js?v=' + Date.now()).then(m => m.run({ guests, pillow, kitchen, world, me: () => me, state: () => state, useItem, others, Character, makeTag, scene, net })), 2500);
  if (!doors) {
    doors = initDoors({ world, net, sfx, toast, walkTo, me: () => me, partner, myName: () => profile.name, myG: () => profile.g,
      atDoor: () => !!((guests && guests.info && guests.info()?.st === 'ring') || (shop && shop.ringing())),
      chars: () => [me, ...[...others.values()].map(o => o.char), fun && fun.hs.dbg().bot, thief && thief.char && thief.char(), ...(guests && guests.walkers ? guests.walkers() : []), shop && shop.guyChar && shop.guyChar(), ...(fireApi ? fireApi.walkers() : []), ...(lifeApi ? lifeApi.walkers() : []), ...(dailyApi ? dailyApi.walkers() : [])],   // إيلين بتفتح بإيدها أو بتنادي، الباب مبيتفتحلهاش لوحده (نسخة 265)
      thiefLock: () => !!(thief && thief.active() && thief.dbg() && thief.dbg().door), peek: () => peekDoor(), onKnock: k => toiletApi && toiletApi.onKnock(k), wcBusy: () => !!(toiletApi && toiletApi.busy()),
      stepAside: (x, z) => { if (!me || me.pose || me.mode !== 'idle' || joyWas || busy || (me.path && me.path.length)) return false; return walkTo(x, z); } });
    doors.listen();
    cam3 = initCam3({ scene, camera, canvas, world, store, me: () => me, place: () => place, dest: p => dests[p], doors: () => doors, viewH: () => viewH, busy: () => !!busy, joy: () => joyMag, carry: () => lift && lift.on ? lift : null, eye: () => place === 'home' && fun ? fun.hs.eye() : null, back: () => !!(fun && fun.hs.active), low: () => fun ? fun.hs.low() : 0, partner: () => { const p = partnerHere(); return p && p.char.root.visible ? p.char : null; }, shadow: () => { renderer.shadowMap.needsUpdate = true; },
      chars: () => [me, ...[...others.values()].map(o => o.char), ...(guests && guests.walkers ? guests.walkers() : []), ...(lifeApi ? lifeApi.walkers() : [])] }); camUI();
    real = initReal({ world, scene, sfx, skip: c => !!(chores && chores.owns(c)), chars: () => [me, ...[...others.values()].map(o => o.char), ...(guests && guests.walkers ? guests.walkers() : []), ...(lifeApi ? lifeApi.walkers() : []), ...(dailyApi ? dailyApi.walkers() : [])], hsOn: () => !!(fun && fun.hs && fun.hs.dbg().propsOn) });
    outing = initOuting({ scene, me: () => me, place: () => place, dests: () => dests, chars: () => [{ c: me, obj: state.obj }, ...[...others.values()].filter(o => o.data?.on && (o.data.place || 'home') === place).map(o => ({ c: o.char, obj: o.data.obj }))] });
    chores = initChores({ clothesUp: () => clothesUp(), setClothes: v => setClothes(v), world, sfx, light: cutLight, loopOn, loopOff, store, toast, viewH: () => viewH, prep: o => warm.later(o), me: () => me, publish, flyEmoji, mobile: isMobile, pets: () => [dogApi && dogApi.dog && { p: dogApi.pos(), away: (x, z) => dogApi.req('aside', { x, z }) }, catApi && catApi.obj() && { p: catApi.obj(), away: (x, z) => catApi.req('aside', { x, z }) }].filter(q => q && q.p), saved: S => kitchen && kitchen.potSaved(S), burning: () => !!(fireApi && fireApi.on()), now: () => net.now(), setShared: (k, v) => { net.setShared(k, v); }, house: on => dailyApi && dailyApi.sinkShow && dailyApi.sinkShow(on), dirty: () => dailyApi && dailyApi.sinkCount ? dailyApi.sinkCount() : 5 });
    for (const k in shared) chores.shared(k, shared[k]);
    real2 = initReal2({ world, scene, mobile: isMobile, chars: () => [me, ...[...others.values()].map(o => o.char), ...(guests && guests.walkers ? guests.walkers() : []), ...(lifeApi ? lifeApi.walkers() : []), ...(dailyApi ? dailyApi.walkers() : [])], doors: () => doors, cupOf: c => kitchen && kitchen.cupOf ? kitchen.cupOf(c) : null, raining: () => (place === 'home' && !!rain) || !!window.__forceRain, inside: (x, z) => insideHouse(x, z), night: () => (window.__curtNight ?? isNight) });
    setGate((x, z, p) => place === 'home' && (doors.blocks(x, z) || doors.hits(x, z, p, true)));
    weather = initWeather({ net, toast, house: () => store.get('house') || '', clothesUp: () => clothesUp(), trees: () => world.trees || [] });
    weather.listen();
    net.on('rainEv', v => { rainEv = +v || 0; });
    setOcclusion(at => (place === 'home' || place === 'night') && me ? doors.muffle(me.pos.x, me.pos.z, at.x, at.z) : 1);
  }
  if (!thief) thief = initThief({
    scene, net, world, sfx, toast, Character, makeTag, loadProp, walkTo, publish, goIdle, cancelTimed, today,
    doorShut: (x, z) => !!(doors && doors.shutRoom(x, z)), outLight: () => !!(rooms && rooms.outOn() && !powerOut && !forceDark),
    me: () => me, others: () => others, place: () => place, grid: () => grid, isNight: () => isNight, inside: (x, z) => insideHouse(x, z),
    evData: () => evData, finishEvent, failEvent: (m, l) => failEvent(m, l), myName: () => profile.name, myG: () => profile.g,
    shake: (a, d) => { shakeA = a; shakeD = shakeT = d; }, tvOn: () => !!shared.tv, setTV: on => { net.setShared('tv', on); if (net.offline) setTV(on); },
    project: v => { v.project(camera); return { x: (v.x * .5 + .5) * VW, y: (-v.y * .5 + .5) * viewH, vis: v.z < 1 }; },
  });
  if (evNow && evNow.type === 'thief' && !evData.done && thief && !thief.active()) thief.start(evNow.slot, seeded(evNow.slot * 131 + 7));
  if (!fireApi) fireApi = initFire({
    scene, net, world, sfx, toast, walkTo, publish, goIdle, reward, finishEvent, fireLight, Character,
    me: () => me, others: () => others, place: () => place, evData: () => evData, grid: () => grid,
    frontOpen: ms => doors && doors.hold('front', ms), tvOn: () => !!shared.tv, setTV: on => { net.setShared('tv', on); if (net.offline) setTV(on); }, power: () => dailyApi.power, fast: params.has('firefast') && params.has('local'),
  });
  // للتجربة بس: ?local&evt=fire&fz=bed بتولّع حريقة في المكان ده على طول
  if (params.get('evt') === 'fire' && params.has('local')) setTimeout(() => fireApi._test.ignite(params.get('fz') || 'kitchen', 'test', null, params.has('oil')), 2500);
  if (params.has('firetest') && params.has('local')) setTimeout(() => import('./firetest.js?v=265').then(m => m.run({ fire: fireApi, me: () => me, net, evData: () => evData, evNow: () => evNow, world, $ })), 2500);
  if (params.has('firetest2') && params.has('local')) setTimeout(() => import('./firetest2.js?v=265').then(m => m.run({ fire: fireApi, me: () => me, net, evData: () => evData, evNow: () => evNow, world, $ })), 2500);
  if (params.has('firetest3') && params.has('local')) setTimeout(() => import('./firetest3.js?v=265').then(m => m.run({ fire: fireApi, me: () => me, net, world, $ })), 2500);
  if (params.has('thieftest') && params.has('local')) setTimeout(() => import('./thieftest.js?v=265').then(m => m.run({ thief, me: () => me, net, evData: () => evData, evNow: () => evNow, world, $, params, banner: () => $('banner').textContent })), 2500);
  if (build && build.active) build.exit();
  build = initBuild({ scene, camera, controls, world, net, $, toast, sfx, canvas, onPlaced: () => story && story.flag('decor') });
  build.listen();
  fun = initFun({ spot: lights.spot,
    scene, net, $, toast, sfx, world, reward, modal, openPanel, flyEmoji, walkTo, publish, Character, doorOcc: () => doors ? doors.occ() : [],
    me: () => me, partner, partnerHere, mates: matesHere, mateBy, place: () => place,
    setDark: on => { forceDark = on; updateSky(); },
    setBusy: x => (busy = x), input: () => ({ x: joy.x || (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), y: joy.y || (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) }),
    camYaw: () => { camera.getWorldDirection(fwd); return Math.atan2(fwd.x, fwd.z); }, two: (x, z) => cam3 && cam3.two(x, z), roomOf: (x, z) => doors ? doors.roomOf(x, z) : 'main', muffle: (...a) => doors ? doors.muffle(...a) : 1,
    freeBath: () => { if (doors && doors.lockOf('bath')) doors.hold('bath', 10); }, doorTap: id => { const it = world.items[id], a = it && it.actions && it.actions[0]; if (a && doors) doors.act(a.id, it); },
    set3D, setHear, addSounds, preSounds, stepName,
  });
  fun.listen();
  if (!K.fr) {
    if (!night) night = initNight(nightCtx());
    night.listen();
  }
  if (!toiletApi) toiletApi = initToilet({
    scene, net, world, toast, sfx, loopOn, loopOff, walkTo, publish, goIdle, bubble, reward, completeByAct, camera, controls,
    me: () => me, state: () => state, others: () => others, partnerHere, mates: matesHere, mateBy, myName: () => profile.name, myG: () => profile.g, place: () => place, inGame: () => inGame,
    allChars: () => [me, ...[...others.values()].map(o => o.char)].filter(Boolean), doors: () => doors, shop: () => shop,
  });
  if (params.has('wctest') && params.has('local')) setTimeout(() => import('./wctest.js?v=' + Date.now()).then(m => m.run({ wc: toiletApi, world, me: () => me, useItem, goIdle, doors: () => doors, shop: () => shop, net, state: () => state, others, camera, controls, kitchen: () => kitchen, setFollow: v => { follow = v; } })), 2500);
  if (!lifeApi) lifeApi = initLife142({ ai: () => aiTalk,
    did: k => dailyApi && dailyApi.did(k),
    scene, net, world, toast, sfx, esc, walkTo, publish, goIdle, cancelTimed, flyEmoji, bubble, reward, modal, makeTag, payAnim, Character, screenOf,
    me: () => me, state: () => state, others: () => others, partner, partnerHere, mates: matesHere, mateBy, myName: () => profile.name, myG: () => profile.g, place: () => place, inGame: () => inGame, grid: () => grid,
    allChars: () => [me, ...[...others.values()].map(o => o.char)].filter(Boolean),
    eco: () => eco, shop: () => shop, couple: () => couple, baby: () => babyApi && babyApi.info, babyApi: () => babyApi,
    babyHeld: () => !!(babyApi && me && me.carry),
    look: () => profile.look, setOutfit: o => { profile.look.outfit = o; store.set('profile', profile); bath && bath.dress(); me.setLook(profile.look); publish({}); },
    daily: () => dailyApi, rooms: () => rooms, isNight: () => isNight, showMenu, camera, hungerOf: u => kitchen ? kitchen.hungerOf(u) : 70, tableDish: () => !!(kitchen && kitchen.onTable && kitchen.onTable()), potOn: () => !!(kitchen && kitchen.potOn()), doorsApi: () => doors,
    pulseWardrobe: () => real && real.pulse('wardrobe', 5),
    frontOpen: ms => doors && doors.hold('front', ms),
    setLife: patch => { const l = { ...(state.life || {}), ...patch }; for (const k in l) if (!l[k]) delete l[k]; publish({ life: Object.keys(l).length ? l : null }); },
    setPlace: p => setWorkPlace(p), sleepAway: (o, u) => sleepAway(o, u),
    setClothes: on => setClothes(on), clothesUp: () => clothesUp(), chores: () => chores, shared: k => shared[k], raining: () => !!rain,
    feathers: () => pillow ? pillow.mess().feathers : 0, sweepFeathers: () => pillow && pillow.tidy && pillow.tidy(),
    mem: (key, text) => net.tx('album/' + key, cur => cur ? undefined : { text, t: net.now() }),
  });
  // 🏡 الحياة اليومية: الطاقة والمرض… (daily.js، نسخة 154)
  if (!dailyApi) dailyApi = initDaily({
    refuse: () => couple && couple.refuse(),
    mem: (key, text) => net.tx('album/' + key, cur => cur ? undefined : { text, t: net.now() }),
    scene, net, world, camera, toast, sfx, esc, walkTo, publish, goIdle, cancelTimed, flyEmoji, bubble, reward, makeTag, payAnim, Character, screenOf, modal,
    me: () => me, state: () => state, others: () => others, partnerHere, mates: matesHere, mateBy, myName: () => profile.name, myG: () => profile.g, place: () => place, inGame: () => inGame, grid: () => grid,
    allChars: () => [me, ...[...others.values()].map(o => o.char)].filter(Boolean), inside: (x, z) => insideHouse(x, z), eco: () => eco, shop: () => shop,
    hunger: () => kitchen ? kitchen.hungerOf(net.uid || 'me') : 70, weather: () => weather && weather.get(), raining: () => !!rain, acOn: () => !!(shop && shop.acOn && shop.acOn()),
    atWork: () => !!(lifeApi && lifeApi.atWork()), frontOpen: ms => doors && doors.hold('front', ms),
    rooms: () => rooms, tvOn: () => !!shared.tv, night: () => isNight, sh: () => shared, lights, house: () => store.get('house') || '', powerOut: () => powerOut, setOut: v => setPower('brk', v), burning: () => !!(fireApi && fireApi.on()), blink: v => { const o = powerOut; powerOut = v || billCut || brkCut; if (o !== powerOut) updateSky(); }, setTV: on => { net.setShared('tv', on); if (net.offline) setTV(on); }, maidChar: () => lifeApi && lifeApi.maid && lifeApi.maid.present && lifeApi.maid.present() ? lifeApi.maid.char() : null, potOn: () => !!(kitchen && kitchen.potOn()), setCut: setBillCut, frontMesh: () => doors && doors.dbg().D.front.pivot,
  });
  // 🖼️ لوحات بصوركم على الحيطان (pics.js، نسخة 169)
  if (!pics) {
    pics = initPics({
      scene, camera, controls, canvas, world, net, toast, sfx, esc, modal, openPanel, $, walkTo, publish, goIdle,
      me: () => me, others: () => others, partnerHere, mates: matesHere, mateBy, myName: () => profile.name, myG: () => profile.g, place: () => place, inGame: () => inGame, grid: () => grid, shop: () => shop, viewH: () => viewH,
      chars: () => [me, ...[...others.values()].map(o => o.char), catApi && catApi.obj && catApi.obj(), ...(guests && guests.walkers ? guests.walkers() : []), ...(lifeApi ? lifeApi.walkers() : [])],
      roomOf: (x, z) => doors ? doors.roomOf(x, z) : 'main', panelKind: () => $('panel').classList.contains('hide') ? null : $('panel').dataset.kind,
      calm: () => !(evNow && !evData.done && ['thief', 'fire', 'mess'].includes(evNow.type)) && !(fun && (fun.horror || (fun.hs && fun.hs.dbg().propsOn))),
      mem: (key, text) => net.tx('album/' + key, cur => cur ? undefined : { text, t: net.now() }), onPlaced: () => story && story.flag('decor'),
    });
    if (shop) shop.ext.pic = pics.shopApi;
    if (params.has('rig') && params.has('local')) window.__pics = pics;
  }
  net.on('evlog', v => { evLog = v || {}; });
  net.on('giftAt', v => { giftAt = +v || 0; giftIn = true; });
  net.on('race', onRace); net.on('car/gar', v => { const a = garage.look, b = v || {}, k = garSeen && ['c', 'r', 'e'].find(q => b[q] && b[q] !== a[q]); garSeen = 1; garage.set(v, k); }); net.on('car/dmg', v => { carDmg = v || ''; world.dressCar(); });
  if (!K.fr) story = initStory({
    scene, net, $, toast, sfx, world, reward, modal, openPanel, flyEmoji, bubble, walkTo, publish, goIdle, grid: () => grid, uid: () => net.uid, slow: at => couple && couple.slow(at),
    me: () => me, partner, partnerHere, mates: matesHere, mateBy, myName: () => profile.name, myG: () => profile.g, eco: () => eco, place: () => place,
    Character, models: MODELS, openBuild: () => $('btnBuild').click(),
    setFocus: (x, z) => lookAtSpot(x, z),
    onChange: () => { if (!$('panel').classList.contains('hide') && $('panel').dataset.kind === 'tasks') openTasks(); },
  });
  prank = initPrank({
    scene, net, sfx, toast, bubble, flyEmoji, walkTo, publish, reward, openPanel,
    me: () => me, partner, partnerHere, mates: matesHere, mateBy, myName: () => profile.name, cancel: cancelTimed,
    addPick: obj => { const W = place === 'home' ? world : dests[place]; if (!W) return; obj.traverse(o => { if (o.isMesh) W.pickables.push(o); }); },
    removePick: id => { world.pickables = world.pickables.filter(o => o.userData.item !== id); Object.values(dests).forEach(d => (d.pickables = d.pickables.filter(o => o.userData.item !== id))); },
    setWet: secs => { me.tag.emo.textContent = '💧'; clearTimeout(wetT); wetT = setTimeout(() => { if (me.tag.emo.textContent === '💧') me.tag.emo.textContent = ''; }, secs * 1000); },
  });
  sfx('door');
  homes && (homes.entered(code), homes.kind(code, K.fr ? 'f' : ''));
  if (isNew && !net.offline) setTimeout(showCode, 600);
  if (!standalone && !store.get('installed', false) && !store.get('installAsked', false) && isMobile) setTimeout(() => { if (!$('modal').classList.contains('hide')) return; store.set('installAsked', true); install(); }, 25000);
  if (net.offline) setPartner(false, 'لوحدك (تجربة)');
  toast(isMobile ? 'حرّك الدايرة اللي تحت عشان تمشي، ودوس على أي حاجة تتفاعل معاها 👆' : 'امشي بـ WASD أو بالدايرة اللي تحت، ودوس على أي حاجة تتفاعل معاها 👆', 5000);
}

// أخف على النت: بنبعت اللي اتغير بس من آخر مرة (المكان والاتجاه وانت ماشي مثلاً)، وكل 15 ثانية بنبعت كله تاني للأمان
// اللي عند حبيبك بيوصله نفس الشكل بالظبط لأن Firebase بيدمج التغيير مع اللي متسجل
let pubLast = null, pubFullT = 0, pubNet = null;
function pubDiff(data) {
  const now = Date.now();
  if (!pubLast || pubNet !== net || now - pubFullT > 15000) { pubLast = data; pubFullT = now; pubNet = net; return data; }
  const out = {};
  for (const k in data) if (JSON.stringify(data[k]) !== JSON.stringify(pubLast[k])) out[k] = data[k];
  pubLast = data;
  return out;
}
function publish(extra) {
  Object.assign(state, extra);
  state.seq++;
  const p = me.pose ? { x: me.pose.backX, z: me.pose.backZ } : { x: me.pos.x, z: me.pos.z };
  // لو بنبعت حاجة وإحنا ماشيين (زي طبق في الإيد) نبعت باقي الطريق كمان عشان حبيبك يشوفنا مكمّلين
  if (!extra.path && !extra.joy && me.mode === 'walk' && me.path && me.path.length) extra = { ...extra, path: [[me.pos.x, me.pos.z], ...me.path.map(v => [v.x, v.y])] };
  if (!extra.path && !extra.joy && typeof joyWas !== 'undefined' && joyWas) extra = { ...extra, joy: true };
  const data = {
    name: profile.name, g: profile.g, look: profile.look,
    x: +p.x.toFixed(2), z: +p.z.toFixed(2), ry: +me.yaw.toFixed(2),
    act: state.act || null, obj: state.obj || null, sp: state.sp || 0, seq: state.seq,
    path: extra.path ? extra.path.map(q => [+q[0].toFixed(2), +q[1].toFixed(2)]) : null,
    joy: !!extra.joy, jv: extra.joy ? jvNow : null, sh: me.pose && me.pose.sh ? me.pose.sh.map(v => +v.toFixed(2)) : null, face: state.face || null, fx: state.fx || null, place,
    hold: state.hold || null, cov: state.cov || null, hand: state.hand || null, bath: state.bath || null,
    life: state.life || null, wc: state.wc || null, cut: state.cut || null, chr: state.chr || null, dn: state.dn || null, lull: state.lull || null, kb: state.kb || null, pw: state.pw || null, tl: state.tl || null, hd: state.hd || null,
  };
  net.me(pubDiff(data));
  if (!extra.path && !extra.joy) store.set('pos_' + (trial ? 'TAJRBA' : store.get('house')), [data.x, data.z]);
  checkTogether();
}

/* ============ اللاعب التاني ============ */
let focusU = null;   // بيت الصحاب: آخر صاحب دوست عليه، وإلا أقرب واحد ليك
function partner() {
  if (!K.fr) return partner0();
  let best = null, bs = 1e9;
  for (const [uid, o] of others) {
    if (!o.data?.on) continue;
    const here = (o.data.place || 'home') === place, s = (here ? 0 : 500) + (me ? Math.hypot(o.char.pos.x - me.pos.x, o.char.pos.z - me.pos.z) : 0) - (uid === focusU ? 6 : uid === partner.last ? .8 : 0);
    if (s < bs) { bs = s; best = { uid, ...o }; }
  }
  partner.last = best && best.uid; return best;
}
// كل اللي معاك في نفس المكان
const mateBy = u => { const o = u && others.get(u); return o && o.data?.on ? { uid: u, ...o } : null; };
const playing = () => !!((fun && fun.hs.active) || (ps && (ps.live() || HUB()?.on)) || (duel && duel.on) || (wishes && wishes.on) || (babyApi && babyApi.lull && (babyApi.lull.on || babyApi.kbath.busy || babyApi.kskill.busy)) || (dailyApi && dailyApi.letters.on));   // في نص لعبة: محدش يرن ولا حدث يقطعها
const HUB = () => K.fr ? K.api?.hub : ps && ps.hub;   // لعب الشلة، أو بلايستيشن بيت الحبايب
const matesHere = () => { if (!K.fr) { const p = partnerHere(); return p ? [p] : []; } const l = []; for (const [uid, o] of others) if (o.data?.on && (o.data.place || 'home') === place) l.push({ uid, ...o }); return l; };
function partner0() { for (const [uid, o] of others) if (o.data?.on) return { uid, ...o }; return null; }
const partnerHere = () => { const p = partner(); return p && (p.data.place || 'home') === place ? p : null; };
function setPartner(on, text) {
  $('partner').querySelector('.dot').classList.toggle('on', on);
  $('partner').querySelector('span').textContent = text;
}
// «رارا مش أونلاين» غير «النت عندك إنت قاطع» (نسخة 179)
let netUp = true, mateLine = [false, 'مستني حبيبك…'];
function showPartner() {
  if (net.offline) return;
  $('partner').querySelector('.dot').classList.toggle('cut', !netUp);
  netUp ? setPartner(...mateLine) : setPartner(false, 'النت عندك قاطع');
}
function onPlayers(all) {
  let anyOn = false, label = 'مستني حبيبك…';
  // اللي مش أونلاين: نعرض أحدث واحد بس (عشان لو حد دخل من موبايل تاني ميفضلش شبح نايم)
  const ents = Object.entries(all).filter(([u]) => u !== net.uid);
  const onNames = new Set(ents.filter(([, d]) => d.on).map(([, d]) => d.name).concat(profile.name));
  const offN = K.fr ? Math.max(0, 3 - ents.filter(([, d]) => d.on).length) : 1;   // بيت الصحاب: النايمين بيبانوا في سرايرهم لحد 4 أشخاص في البيت
  const offKeep = new Set(ents.filter(([, d]) => !d.on && d.name && !onNames.has(d.name)).sort((a, b) => (b[1].t || 0) - (a[1].t || 0)).slice(0, offN).map(([u]) => u));
  if (K.fr) K.api.players(all);
  for (const [uid, o] of others) {
    const d = all[uid];
    if (!d || (!d.on && !offKeep.has(uid))) { unregMate(o.char); scene.remove(o.char.root); o.char.dispose(); o.tag.el.remove(); others.delete(uid); }
  }
  for (const [uid, d] of ents) {
    if (!d.on && !offKeep.has(uid)) continue;
    let o = others.get(uid);
    if (o && o.char.g !== d.g) { unregMate(o.char); scene.remove(o.char.root); o.char.dispose(); o.tag.el.remove(); others.delete(uid); o = null; }
    if (!o) {
      const char = new Character({ g: d.g, look: d.look, name: d.name });
      regMate(char);
      char.place(d.x ?? -4, d.z ?? 8, d.ry ?? 0); scene.add(char.root);
      o = { char, data: d, seq: -1, tag: makeTag(d.name), fxn: null, wasOn: null };
      if (faces[uid]) char.setFace(faces[uid]);
      others.set(uid, o);
    }
    o.data = d;
    o.char.setLook(d.look || {});
    o.tag.nm.textContent = d.name || '…';
    if (d.on) { anyOn = true; label = `${d.name} هنا ❤️`; }
    if (o.wasOn !== d.on) {
      if (o.wasOn === false && d.on) { toast(`${d.name} دخل البيت 🏠`); sfx('door'); }
      o.wasOn = !!d.on; o.seq = -1;
      if (!d.on) { sleepAway(o, uid); continue; }
    }
    if (!d.on) continue;
    o.slp = null;
    const here = (d.place || 'home') === place && (place !== 'road' || onRoad(uid));
    o.char.root.visible = here; o.tag.el.classList.toggle('hide', !here);
    if (o.plWas !== undefined && o.plWas !== (d.place || 'home')) { o.warp = 1; o.seq = -1; }   // رجع من مشوار: يظهر في مكانه، مش يقوم من على الكنبة اللي كان عليها قبل ما يخرج
    o.plWas = d.place || 'home';
    if (!here) { if (d.seq !== o.seq) o.seq = -1; continue; }
    if (d.seq !== o.seq) { o.fresh = o.seq === -1; o.seq = d.seq; applyRemote(o, d); o.fresh = false; }
    if (d.fx && d.fx.n !== o.fxn) { if (o.fxn !== null) { flyEmoji(o.char, d.fx.e); sfx(d.fx.e === '😘' ? 'kiss' : 'pop'); } o.fxn = d.fx.n; }
  }
  if (K.fr) { const l = ents.filter(([, d]) => d.on && d.name).map(([, d]) => d.name); if (l.length) label = l.length > 1 ? `${l.length} معاك: ${l.join('، ')}` : `${l[0]} هنا 👋`; }
  const off1 = [...others.values()].map(o => o.data?.name).filter(Boolean);
  mateLine = [anyOn, anyOn ? label : (others.size ? (off1.length === 1 ? off1[0] + ' ' : K.fr ? 'صحابك ' : '') + 'مش أونلاين 💤' : 'ابعت الكود 🔑')]; showPartner();
  checkTogether();
}
// حبيبك نفسه ينفع تدوس عليه (تأكّله، تديله شاي، تغطيه)
function regMate(char) {
  char.root.userData.pick = 'mate';
  char.onModel = () => char.root.traverse(o => { if (o.isMesh) { o.userData.item = 'mate'; if (!world.pickables.includes(o)) world.pickables.push(o); } });
}
function unregMate(char) { const s = new Set(); char.root.traverse(o => { if (o.isMesh) s.add(o); }); world.pickables = world.pickables.filter(o => !s.has(o)); }
function sleepAway(o, uid) {
  // في الشغل (نسخة 142): مش في البيت خالص، مش نايم في السرير
  if (lifeApi && uid && lifeApi.atWorkOf(uid)) { o.char.root.visible = false; o.tag.el.classList.add('hide'); o._atWork = true; return; }
  o._atWork = false; o.char.root.visible = true;
  // كان نايم على جنب وقفل اللعبة: يفضل على نفس الجنب. ولو إنت على الجنب ده بينام على التاني (كنتوا بتبقوا في بعض)
  let n = K.fr ? 0 : o.slp ?? (o.data.obj === 'bed' && (o.data.act === 'sleep' || o.data.act === 'lie') ? o.data.sp || 0 : o.data.g === 'f' ? 1 : 0);
  if (!K.fr && state.obj === 'bed' && (state.sp || 0) === n) n = n ? 0 : 1;
  const bed = K.fr ? K.api.bedOf(uid) : world.items.bed, sp = bed.spots[n]; o.slp = n;
  o.char.path = []; o.char.place(sp.ax, sp.az); o.char.setPose('sleep', sp);
  o.tag.emo.textContent = '💤';
}
// حبيبك ماشي بالجويستيك: مكانه بيوصل كام مرة في الثانية بس. قبل كده كان بيمشي لحد آخر مكان ويقف ويستنى اللي بعده، فكان بيبان بيقطّع.
// دلوقتي بنكمّل بنفس سرعته واتجاهه لحد ما المكان الجديد يوصل، وبيقف لما يقف هو بجد (نسخة 166)
function joyRemote(o, d) {
  const c = o.char, now = performance.now(), j = o.jr;
  if (!j) { c.clearPose(); c.path = []; c.onArrive = null; o.tag.emo.textContent = ''; }
  if (o.warp || Math.hypot(c.pos.x - d.x, c.pos.z - d.z) > 4) { o.warp = 0; c.place(d.x, d.z, d.ry); }
  if (d.jv) { o.jr = { x: d.x, z: d.z, vx: +d.jv[0] || 0, vz: +d.jv[1] || 0, t: now }; return; }
  // نسخة قديمة عند حبيبك مش بتبعت السرعة: بنحسبها
  const T = j ? Math.max(.12, Math.min(.5, (now - j.t) / 1000)) : .2, px = j ? j.x : c.pos.x, pz = j ? j.z : c.pos.z;
  let vx = (d.x - px) / T, vz = (d.z - pz) / T; const v = Math.hypot(vx, vz), mx = 2.9; if (v > mx) { vx *= mx / v; vz *= mx / v; }
  if (j) { vx = j.vx * .35 + vx * .65; vz = j.vz * .35 + vz * .65; }
  o.jr = { x: d.x, z: d.z, vx, vz, t: now };
}
function joyRemoteTick(o, dt) {
  const j = o.jr, c = o.char; if (!j) return;
  const a = (performance.now() - j.t) / 1000;
  if (a > .7) { o.jr = null; if (c.mode === 'walk' && !c.path.length) c.mode = 'idle'; return; }   // النت وقف: يقف مكانه
  const e = Math.min(a, .32); let x = j.x + j.vx * e, z = j.z + j.vz * e; if (!grid.freeAt(x, z)) { x = j.x; z = j.z; }
  const k = 1 - Math.exp(-dt * 9), p = c.root.position; p.x += (x - p.x) * k; p.z += (z - p.z) * k;
  if (Math.hypot(j.vx, j.vz) > .25) { c.mode = 'walk'; c.targetYaw = Math.atan2(j.vx, j.vz); } else if (c.mode === 'walk') c.mode = 'idle';
}
const SATE = new Set(['sit', 'watch', 'dine']);
function applyRemote(o, d) {
  if (HUB()?.puppet(o)) return;   // جوه لعبة جماعية: مكانه بيتحسب من اللعبة نفسها
  const c = o.char;
  const finish = () => {
    const its = itemsOf(d.place);
    if (d.act && d.obj && its[d.obj] && d.obj !== 'cat' && !its[d.obj].dyn) {
      const sp = its[d.obj].spots[d.sp || 0] || its[d.obj].spots[0];
      c.shift = d.sh ? { x: sp.px, z: sp.pz, nx: sp.px + d.sh[0], nz: sp.pz + d.sh[1] } : null;
      c.setPose(d.act, sp);
    } else if (d.act) { c.act(d.act); if (d.face) c.face(d.face[0], d.face[1]); }
    else { c.clearPose(); c.mode = 'idle'; }
    o.tag.emo.textContent = actEmoji(d.act);
  };
  if (d.joy) { o.poseK = ''; return joyRemote(o, d); }
  // قاعد زي ما هو وغيّر حاجة في إيده بس (لقمة من الطبق، كوباية): ميقومش ويقعد تاني مع كل لقمة (نسخة 232)
  const pk = `${d.act}|${d.obj}|${d.sp || 0}|${d.sh || ''}|${d.place || 'home'}`; if (d.obj && SATE.has(d.act) && o.poseK === pk && c.pose && c.mode === d.act && !(d.path && d.path.length > 1) && !o.warp && !o.fresh) { o.jr = null; o.tag.emo.textContent = actEmoji(d.act); return; } o.poseK = pk;
  const jr = o.jr; o.jr = null;
  c.clearPose();
  if (o.warp) { o.warp = 0; if (d.x != null) { c.path = []; c.place(d.x, d.z, d.ry); } }
  // أول مرة أشوفه (فتحت اللعبة أو رجعت البيت): مشيته القديمة خلصت من زمان، يبان واقف في آخرها مش بيعيدها من الأول (نسخة 166)
  if (o.fresh && d.path && d.path.length > 1) { const e = d.path[d.path.length - 1]; c.path = []; c.onArrive = null; c.place(e[0], e[1], Math.atan2(e[0] - d.path[d.path.length - 2][0], e[1] - d.path[d.path.length - 2][1])); finish(); return; }
  if (d.path && d.path.length > 1) {
    const s = d.path[0];
    if (Math.hypot(c.pos.x - s[0], c.pos.z - s[1]) > 1.2) c.place(s[0], s[1]);
    c.walk([[c.pos.x, c.pos.z], ...d.path.slice(1)], finish);
    o.tag.emo.textContent = '';
  } else if (Math.hypot(c.pos.x - d.x, c.pos.z - d.z) > .25) {
    const p = grid.find(c.pos.x, c.pos.z, d.x, d.z);
    if (p && Math.hypot(c.pos.x - d.x, c.pos.z - d.z) < 25) c.walk(p, finish); else { c.place(d.x, d.z, d.ry); finish(); }
  } else {
    // فرق صغير: كان بيفضل واقف بعيد عن مكانه الحقيقي لحد ربع متر، فالإيدين والحضن بيبانوا مش راكبين
    if (d.x != null && Math.hypot(c.pos.x - d.x, c.pos.z - d.z) > .02) { const q = c.root.position.clone(); c.root.position.x = d.x; c.root.position.z = d.z; c.easeFrom && c.easeFrom(q, c.yaw, .3); }
    c.path = []; c.onArrive = null;   // آخر خطوة من مشيته القديمة كانت بتكمّل بعد ما ينام فيبان واقف جنب السرير
    finish(); if (jr && !d.act && d.ry != null) c.targetYaw = d.ry;
  }
}

/* ============ أفعال ============ */
const EMO = { sprinkle: '🐟', count: '🙈', feedb: '🍼', rock: '💤', bathe: '🛁', change: '🧷', sing: '🎵', watch: '', nap: '💤', sleep: '💤', lie: '😌', dine: '🍽️', eat: '😋', drink: '🥤', cook: '🍳', dishes: '🧽', wash: '🪥', laundry: '🧺', hang: '👕', gather: '🧺', fold: '👚', water: '💧', shower: '🚿', toilet: '🚽', wcstand: '🚽', wcbolt: '🔒', handwash: '🧼', handdry: '🧺', dance: '🎶', hug: '🤗', hand: '🤝', laugh: '😂', wave: '👋', wish: '🪙', guitar: '🎶', swing: '🥰', bbq: '🔥', fix: '🔧', clean: '🧹', pet: '🥰', feed: '🐟', open: '🎁', drive: '🚗', take: '🧊', chop: '🔪', brew: '🍵', feedp: '🥄', give: '🤲', slow: '', push: '🪢', shampoo: '🧴', rinse: '🚿', selfscrub: '🧽', scrub: '🧽', hairwash: '🧴', soak: '🛁', fill: '🚰', brush: '🪥', dry: '💨', towdry: '🧺', dryp: '💨', towp: '🧺', robe: '🧥', switch: '💡' };
const actEmoji = a => EMO[a] || '';
const TIMED = { sprinkle: 3, eat: 5, drink: 4, wash: 5, shower: 7, toilet: 5, hi5: 1.8, clap: 3, wave: 2.5, laugh: 3, hug: 13.8, guitar: 7, fix: 3, clean: 1.6, pet: 3, feed: 3, open: 1.5, wish: 2.4, kick: .85 };
const SAY = { eat: 'يا سلام على الأكل 😋', shower: 'آآه انتعشت 🚿', guitar: 'عزفتلك أحلى لحن 🎶', pet: 'بتخرخر 😻' };
const HUNGRY_NO = a => !a.k && (['dishes', 'water', 'laundry', 'fix', 'gather', 'guitar', 'bbq'].includes(a.id) || String(a.id).startsWith('clean'));
const MINI = { cook: 'chop', dishes: 'scrub', water: 'water', laundry: 'socks', bbq: 'chop' };
const EMO2 = { ride: '🎡', castle: '' };

function cancelTimed() { if (actTimer) { clearTimeout(actTimer); actTimer = null; } }
function goIdle(pub = true) { cancelTimed(); if (lift && lift.on) return; me.clearPose(); me.mode = 'idle'; me.tag.emo.textContent = ''; if (pub) publish({ act: null, obj: null, face: null }); }
function startTimed(kind, then) {
  cancelTimed();
  if (TIMED[kind]) actTimer = setTimeout(() => { actTimer = null; if (SAY[kind]) bubble(me, SAY[kind]); then && then(); goIdle(); }, TIMED[kind] * 1000);
}

// اقعد/نام على حاجة معيّنة في مكان معيّن (زي الكنبة لازقين)
function sitAt(itemId, sp, pose) {
  const it = world.items[itemId]; if (!it || !it.spots[sp]) return;
  const spot = it.spots[sp];
  walkTo(spot.ax, spot.az, () => { me.setPose(pose, spot); me.tag.emo.textContent = actEmoji(pose); publish({ act: pose, obj: itemId, sp }); checkTogether(); }, { act: pose, obj: itemId, sp });
}
// مكان فاضي جنب حبيبك لو هو واقف (أو رايح يقف) في نفس النقطة اللي إنت رايحها (نسخة 166)
function besideMate(x, z, from, it) {
  for (const { char: c } of matesHere()) {
    if (!c.root.visible) continue;
    const e = c.path && c.path.length ? c.path[c.path.length - 1] : null, qx = e ? e.x : c.pos.x, qz = e ? e.y : c.pos.z;
    if (Math.hypot(qx - x, qz - z) <= .28) return sideSpot(x, z, from, it);
  }
  return null;
}
function sideSpot(x, z, from, it) {
  const f = it && it.x !== undefined ? Math.atan2(it.x - x, it.z - z) : null; let best = null, bs = 1e9;
  for (const r of [.58, .74]) for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, nx = x + Math.sin(a) * r, nz = z + Math.cos(a) * r;
    if (!grid.freeAt(nx, nz) || !grid.freeAt(x + Math.sin(a) * r * .5, z + Math.cos(a) * r * .5) || (K.fr && matesHere().some(m => m.char.root.visible && Math.hypot(m.char.pos.x - nx, m.char.pos.z - nz) < .5))) continue;
    const s = r + Math.hypot(nx - from[0], nz - from[1]) * .06 + (f === null ? 0 : Math.abs(Math.cos(a - f)) * .9);
    if (s < bs) { bs = s; best = [nx, nz]; }
  }
  return best;
}
// واقفين في بعض بعد ما وصلنا في نفس اللحظة: واحد بس فيكم بياخد خطوة على جنب
let nearT = 0; const STANDACT = new Set(['eat', 'drink', 'take', 'give', 'brew', 'water', 'clean', 'brush', 'wash', 'wave', 'laugh', 'dishes', 'open']);
function spaceClash(dt) {
  const st = me && inGame && !joyWas && !followHand && !me._fxd && !(me.path && me.path.length) && me.root.visible && (me.pose ? standing(me) : me.mode === 'idle'), p = st ? (K.fr ? matesHere().sort((a, b) => o0(a.char) - o0(b.char))[0] : partnerHere()) : null, c = p && p.char;
  if (!c || !c.root.visible || c.mode === 'walk' || o0(c) > .27 || Math.abs(c.pos.y - me.pos.y) > .25 || !(c.pose ? standing(c) : c.mode === 'idle' || STANDACT.has(c.mode))) { nearT = 0; return; }
  if ((nearT += dt) < (net.uid > p.uid ? .35 : 2.2)) return;
  nearT = 0;
  const x = me.pos.x, z = me.pos.z, it = state.obj && curItems()[state.obj], to = sideSpot(x, z, [x, z], it); if (!to) return;
  if (me.pose) {
    const y = me.yaw, q0 = me.root.position.clone(), sp0 = it && it.spots && it.spots[state.sp || 0], base = sp0 && Math.hypot(sp0.px - x, sp0.pz - z) < .3 ? [sp0.px, sp0.pz] : [x, z];
    me.root.position.x = me.pose.backX = to[0]; me.root.position.z = me.pose.backZ = to[1]; me.pose.sh = [to[0] - base[0], to[1] - base[1]];
    me.easeFrom && me.easeFrom(q0, y, .45); publish({});
  } else { const y = me.targetYaw ?? me.yaw; me.walk([[x, z], to], () => { me.targetYaw = y; me.mode = 'idle'; publish({}); }); publish({ path: [[x, z], to] }); }
}
// محدش يدخل في حد: أي اتنين في المكان (apart.js). اللمس المقصود بينك وبين حبيبك مستثنى
const APLAIN = new Set(['idle', 'walk', 'eat', 'drink', 'take', 'open', 'clean', 'cook', 'chop', 'brew', 'dishes', 'water', 'wash', 'brush', 'laundry', 'hang', 'gather', 'fold', 'switch', 'wave', 'laugh', 'dance', 'sprinkle', 'bbq', 'fix', 'fill', 'robe', 'scared', 'wet', 'sit', 'watch', 'dine', 'guitar', 'toilet', 'feedb', 'rock', 'sing', 'count', 'wish', 'kick', 'crawl']);
const gaze = initGaze({ place: () => place, camDist: c => camera.position.distanceTo(c.root.position), skip: () => preview, tv: () => place === 'home' && shared.tv && world.items.tv && !(thief && thief.tvGone()) ? (gzTv.x = world.items.tv.x, gzTv.z = world.items.tv.z, gzTv) : null }), gzTv = { x: 0, y: 1.15, z: 0 };
const apart = initApart({
  me: () => me, skip: () => preview, place: () => place, grid: () => grid, on: () => inGame && place !== 'road' && !drive.active,
  rank: c => { if (K.fr) { const u = c === me ? net.uid : [...others].find(([, o]) => o.char === c)?.[0]; if (!u) return 1; let n = u < net.uid ? 1 : 0; for (const v of others.keys()) if (v > u) n++; return 2 + .5 * n / (others.size + 1); } if (c === me) return 2 + (partner() && net.uid > partner().uid ? 0 : .5); for (const [u, o] of others) if (o.char === c) return 2 + (u > net.uid ? 0 : .5); return 1; },
  touch: (a, b) => {
    if (a.touch || b.touch || (a._lft && b._lft)) return true;
    const p = a === me || b === me ? partner() : null; if (!p || (p.char !== a && p.char !== b)) return false;
    if (K.fr) return !!(lifeApi && lifeApi.fight && lifeApi.fight.live()) || (a.mode === 'hi5' && b.mode === 'hi5');
    return followHand || !!(couple && couple.holding) || !!(lifeApi && lifeApi.fight && lifeApi.fight.live()) || !!(story && story.busy && story.busy()) || !APLAIN.has(a.mode) || !APLAIN.has(b.mode);
  },
  free: c => !c.pose && c.mode === 'idle' && !joyWas && !(c.path && c.path.length) && !busy,
  commit: () => publish({}),
  leaves: () => place === 'home' && doors ? real && real.leaves ? [...doors.leaves(), ...real.leaves()] : doors.leaves() : null,
});
const o0 = c => Math.hypot(c.pos.x - me.pos.x, c.pos.z - me.pos.z);
const standing = c => c.root.position.y - (c.floorY || 0) < .06 && !LOWPOSE.has(c.pose.kind), LOWPOSE = new Set(['sit', 'lie', 'sleep', 'nap', 'watch', 'dine', 'toilet', 'swing', 'shower', 'bath', 'tub', 'soak', 'hide']);
function walkTo(x, z, then, extra = {}) {
  if (lift && !lift.ok(extra)) return false;
  cancelTimed();
  const start = me.pose ? [me.pose.backX, me.pose.backZ] : [me.pos.x, me.pos.z];
  me.clearPose();
  me.shift = null;
  const side = besideMate(x, z, start, extra.obj && curItems()[extra.obj]); if (side) { me.shift = { x, z, nx: side[0], nz: side[1] }; [x, z] = side; }
  let path = grid.find(start[0], start[1], x, z);
  if (!path && place === 'home' && doors && doors.freeMe()) path = grid.find(start[0], start[1], x, z);   // قافل على نفسك الحمام: الترباس بيتفتح وإنت خارج (كنت بتتحبس جوه)
  if (!path) { toast(doors && place === 'home' && doors.frontLocked() && insideHouse(start[0], start[1]) !== insideHouse(x, z) ? 'باب البيت مقفول بالمفتاح 🔑 افتحه الأول' : 'مش عارف أوصل هناك 🤷'); return false; }
  me.tag.emo.textContent = '';
  me.walk(path, then);
  publish({ path, act: null, obj: null, face: null, ...extra });
  return true;
}

function canDo(item, a) {
  if (a.disabled) return false;
  return true;
}

// لو دستوا انتو الاتنين في نفس اللحظة وطلعتوا في نفس المكان بالظبط: واحد بس فيكم بينقل على المكان اللي جنبه (نسخة 164)
const SEATED = new Set(['watch', 'dine', 'sit', 'lie', 'sleep']); let clashT = 0;
// كرسي بيشيل واحد بس وحبيبك عليه، أو حد فيكم متمدد على الكنبة كلها
function seatTaken(it, sp, p) {
  const a = p.data.act, s = it.spots[sp], q = p.data.sp || 0; if (!a || !s || !(LOWPOSE.has(a) || (s.py || 0) > .06)) return false;
  return q === sp || (it.spots[2] && it.id === 'sofa' && (sp === 2 || (q === 2 && a === 'nap')));
}
// حبيبك (أو صورته وهو نايم واللعبة مقفولة عنده) على أنهي مكان في الحاجة دي
const ghostOn = id => { if (K.fr || id !== 'bed' || place !== 'home') return null; for (const o of others.values()) if (o.data && !o.data.on && o.slp != null && o.char.root.visible) return o; return null; };
const mateSpot = id => { const p = partnerHere(); if (p && p.data.obj === id) return p.data.sp || 0; const g = ghostOn(id); return g ? g.slp : null; };
// وصلت لمكاني: حد سبقني عليه؟ ولو وصلتوا في نفس اللحظة واحد بس فيكم بيسيبه
function lostSpot(it, sp) {
  const g = ghostOn(it.id); if (g) return g.slp === sp;
  const p = partnerHere(), s = it.spots[sp]; if (!p || !s || p.data.obj !== it.id) return false;
  if (p.char.pose) return seatTaken(it, sp, p);
  return (p.data.sp || 0) === sp && net.uid > p.uid && Math.hypot(p.char.pos.x - s.ax, p.char.pos.z - s.az) < .9;
}
function seatClash(dt) {
  const ONE = place === 'home' && state.obj && ['sofa', 'armchair', 'rocking', 'swing', 'shower', 'toilet'].includes(state.obj), p = me && me.pose && state.obj && (SEATED.has(state.act) || ONE) ? (K.fr ? matesHere().find(m => m.data.obj === state.obj && (m.data.sp || 0) === (state.sp || 0) && m.char.pose) : partnerHere()) : null, sp = state.sp || 0;
  if (!p || !p.char.pose || p.data.obj !== state.obj || (p.data.sp || 0) !== sp || !(SEATED.has(p.data.act) || ONE) || o0(p.char) > .3) { clashT = 0; return; }
  if ((clashT += dt) < (net.uid > p.uid ? .4 : 3)) return;
  clashT = 0; const it = itemsOf(place)[state.obj]; let to = sp === 0 ? 1 : 0; if (!it) return;
  if (K.fr) { const ms = matesHere().filter(m => m.data.obj === state.obj); to = seatsOf(it, state.act).find(i => i !== sp && !ms.some(m => seatTaken(it, i, m))) ?? -1; }
  if (!it.spots[to] || (sp === 2 && (!K.fr || state.act === 'nap')) || state.obj === 'toilet') { goIdle(); return; }   // مكان واحد بس: واحد فيكم بيقوم (والخطوة على جنب بعدها لوحدها)
  me.setPose(state.act, it.spots[to]); publish({ act: state.act, obj: state.obj, sp: to });
}

// مين من الضيوف قاعد على المكان ده، أو إيلين قاعدة جنبه
const sitterAt = (id, i) => { const g = guests && guests.sitter && guests.sitter(id, i); if (g) return g.n; const k = babyApi && babyApi.guest && babyApi.guest.besideAt(); return k && k[0] === id && k[1] === i ? babyApi.info?.name || 'النونة' : null; };
// بيت الصحاب: الأماكن اللي ينفع حد يقعد فيها (3 و 4 على الكنبة كانوا للحضن)
const seatsOf = (it, a) => it.id === 'sofa' ? (a === 'nap' ? [2] : it.spots.map((_, i) => i).filter(i => i < 2 || i > 4)) : it.id === 'toilet' ? [0] : it.spots.map((_, i) => i);
const ms1 = (it, m) => it.spots.length > 1 ? 'مفيش مكان فاضي هنا دلوقتي 😅' : `${m.data.name || 'حد'} ${m.data.g === 'f' ? 'قاعدة' : 'قاعد'} هنا دلوقتي 😅`;
function useItem(item, action, again = 0) {
  if (lift && (action.lft || lift.on)) return action.lft && lift.act();   // شايلها أو متشالة: مفيش أي حاجة تانية
  if (action.id === 'buytv') { sfx('pop'); return thief && thief.buyTV(); }   // شرا، مش محتاج نور ولا شبع
  if (item.id === 'ps' && (gate.no('game') || gate.no('tv'))) return;
  if (K.fr && item.id === 'ps' && !K.api.hub?.on) return K.api.hub && K.api.hub.menu(1);
  if (HUB()?.on) return;   // في نص لعبة جماعية: مشي بس
  if (K.fr) {
    item = K.api.mine(item);
    const busyBy = ['shower', 'tub'].includes(item.id) && matesHere().find(m => m.data.obj === item.id); if (busyBy) { toast(`${busyBy.data.name} في الحمام دلوقتي 🚿 استنى دورك`); return; }
  }
  if (hungerApi && HUNGRY_NO(action) && hungerApi.block()) return;   // ميت من الجوع: مفيش شغل بيت ولا لعب
  if (dailyApi && dailyApi.block(item, action)) return;   // النور مقطوع أو الحاجة عطلانة (نسخة 157)
  if (fireApi && fireApi.blocked(item, action)) return;   // اتحرق في الحريقة: لازم يتصلح الأول (نسخة 138)
  followHand = false;
  sfx('pop');
  if (action.dl) return dailyApi && dailyApi.act(action, item);
  if (action.do) return dests[place]?.act && dests[place].act(action, item);
  if (action.lf) return lifeApi && lifeApi.act(action, item);
  if (action.pc) return pics && pics.act(action.id, item);
  if (action.sh) return shop && shop.act(action.id, item);
  if (action.c && item.id === 'sofa' && place === 'home' && [0, 1].some(i => sitterAt('sofa', i))) return toast(`${sitterAt('sofa', 0) || sitterAt('sofa', 1)} على الكنبة دلوقتي 😅`);
  if (action.c) return couple && couple.act(action.id, item);
  if (action.k) return kitchen && kitchen.act(action.id, item);
  if (action.pf) return pillow && pillow.act(action.id, item);
  if (pillow && !action.lt && place === 'home') pillow.letGo();   // المخدة بتتساب قبل ما تستحمى أو تطبخ أو تقعد، مش بتفضل في الإيد (نسخة 189)
  if (action.il) return inhome && inhome.act(action.id, item);
  if (action.gs) return guests && guests.act(action.id, item);
  if (action.dr) return doors && doors.act(action.id, item);
  if (action.b) return bath && bath.act(action.id, item);
  if (action.z) return sleepApi && sleepApi.act(action.id, item);
  if ((item.id === 'bed' || (K.fr && item.slot !== undefined)) && action.id === 'sleep' && sleepApi) { kitchen && kitchen.cancel(); return sleepApi.goSleep(item); }
  if (action.r) return rooms && rooms.act(action.id, item);
  if (item.id === 'toilet' && toiletApi) { kitchen && kitchen.cancel(); return toiletApi.act(action.id, item); }
  kitchen && kitchen.cancel();
  if (item.id === 'cat') return useCat(action);
  if (action.ct) return catA().act(action.id, item);
  if (item.id === 'dog' || item.id === 'kennel') return dogA().useDog(action);
  if (action.dg) return dogA().act(action.id, item);
  if (DEST_ACTS[action.id]) return DEST_ACTS[action.id](item, action);
  if (action.fx) return fireApi && fireApi.act(action.id, item);
  if (action.th) return thief && thief.act(action.id, item);
  if (action.id === 'garage') { garage && garage.open(); return; }
  if (action.id === 'gather') { if (evNow && evNow.type === 'rain' && !evData.done) return gatherClothes(true); if (!clothesUp()) return toast('الغسيل متلمّ خلاص 🧺 اغسلوا في الغسالة وانشروه تاني'); if (!chores) return gatherClothes(false); }
  if (chores && place === 'home') {
    if (action.id === 'laundry' && item.id === 'washer') { const s = chores.wash(); if (s === 'run') return toast(`الغسالة لسه بتلف 🧺 فاضل ${chores.washLeft()} ثانية`); if (s === 'done') return washOut(item); if (s === 'out') return toast('الغسيل المبلول في السبت، انشره على الحبل الأول 👕'); }
    if (action.id === 'water' && !chores.wetReady(item.id)) return toast(item.id === 'flowers' ? 'الورد لسه شارب والأرض مبلولة 💧 كمان شوية' : 'الزرعة لسه شاربة 💧 كمان شوية');
    if (action.id === 'fold' && !chores.foldReady()) return toast('مفيش هدوم على الترابيزة، لمّ الغسيل من على الحبل الأول 🧺');
  }
  if (item.id === 'baby' || item.id === 'kbike') return babyApi.act(action.id);
  if (item.id === 'crib') return babyApi.crib(action.id);
  if (action.id === 'tvToggle') {
    if (gate.no('tv')) return;
    walkTo(item.spots[0].ax, item.spots[0].az, () => { me.face(item.x, item.z); net.setShared('tv', !shared.tv); if (net.offline) setTV(!shared.tv); sfx('tvOn', { at: { x: item.x, z: item.z } }); publish({}); });
    return;
  }
  if (action.id === 'tvBig') return tvApi && tvApi.openBig();
  if (action.id === 'tvNext') {
    walkTo(item.spots[0].ax, item.spots[0].az, () => { me.face(item.x, item.z); tvApi && tvApi.press(1); publish({}); });
    return;
  }
  if (action.id === 'outfit') {
    walkTo(item.spots[0].ax, item.spots[0].az, () => { me.face(item.x, item.z); real && real.pulse(item.id, 5); openWardrobe(); publish({}); });
    return;
  }
  const p = partner();
  let sp = 0, full = null;
  if (K.fr) {
    const ms = matesHere().filter(m => m.data.obj === item.id), n = seatsOf(item, action.id), free = n.filter(i => !ms.some(m => seatTaken(item, i, m)));
    if (!free.length) full = ms[0];
    else { const alone = free.filter(i => !ms.some(m => (m.data.sp || 0) === i)), d = i => Math.hypot(item.spots[i].ax - me.pos.x, item.spots[i].az - me.pos.z); sp = (alone.length ? alone : free).sort((a, b) => d(a) - d(b))[0]; }
  } else if (item.spots.length > 1 && mateSpot(item.id) !== null) sp = mateSpot(item.id) === 0 ? 1 : 0;
  else if (item.spots.length > 1) {
    const d = item.spots.map(s => Math.hypot(s.ax - me.pos.x, s.az - me.pos.z));
    sp = d[1] < d[0] ? 1 : 0;
  }
  if (!K.fr && action.id === 'nap' && item.spots[2]) sp = 2; // النوم على الكنبة بالطول في النص
  if (!K.fr && place === 'home' && ['sofa', 'armchair', 'table'].includes(item.id)) {   // ضيف قاعد هنا (أو إيلين جنبه): المكان اللي جنبه، ولو مفيش بنقول (نسخة 204)
    const n = sp === 2 && item.id === 'sofa' ? [0, 1] : [sp]; if (n.some(i => sitterAt(item.id, i))) {
      const o = sp === 2 && item.id === 'sofa' ? -1 : (item.id === 'sofa' ? [0, 1] : item.spots.map((_, i) => i)).find(i => !sitterAt(item.id, i) && !(p && partnerHere() && p.data.obj === item.id && seatTaken(item, i, p))) ?? -1;
      if (o < 0) { toast(`${n.map(i => sitterAt(item.id, i)).find(Boolean)} هنا دلوقتي 😅`); return; } sp = o;
    }
  }
  const spot = item.spots[sp];
  if (full) { toast(ms1(item, full)); return; }
  if (!K.fr && partnerHere() && p.data.obj === item.id && seatTaken(item, sp, p)) { toast(`${p.data.name || 'حبيبك'} ${p.data.g === 'f' ? 'قاعدة' : 'قاعد'} هنا دلوقتي 😅 استنى لما ${p.data.g === 'f' ? 'تقوم' : 'يقوم'}`); return; }
  let kind = action.id;
  const special = { opengift: 'open', feedfish: 'sprinkle', wish: 'wish' }; // أكل السمك واقف بيرش (نسخة 125)
  const pose = special[kind] || kind;
  if (kind === 'watch' && !shared.tv && place === 'home') { net.setShared('tv', true); if (net.offline) setTV(true); }
  if (chores && !selfTest && place === 'home' && chores.keyOf(kind, item.id) && state.hold && state.hold !== 'lbasket') return toast('إيدك مشغولة، سيب اللي معاك الأول ✋');
  { const k = chores && !selfTest && place === 'home' && chores.keyOf(kind, item.id), by = k && chores.busyBy(k, choreMates()); if (by) { const f = by.char.g === 'f'; toast(`${by.name || 'حبيبك'} ${f ? 'بتعملها' : 'بيعملها'} دلوقتي 😊 استنى لما ${f ? 'تخلص' : 'يخلص'}`); return; } }
  walkTo(spot.ax, spot.az, async () => {
    { const k = chores && !selfTest && place === 'home' && chores.keyOf(kind, item.id), by = k && chores.busyBy(k, choreMates()); if (by && by.npc) { goIdle(); return toast(`${by.name} سبقتك عليها 😊 استنى لما تخلص`); } }
    if (K.fr && again < 3 && (spot.py || 0) > .06 && matesHere().some(m => m.data.obj === item.id && m.char.pose && seatTaken(item, sp, m))) return useItem(item, action, again + 1);   // حد سبقني على الكرسي وأنا رايح
    if (!K.fr && again < 3 && (LOWPOSE.has(pose) || (spot.py || 0) > .06) && lostSpot(item, sp)) { goIdle(); return useItem(item, action, again + 1); }
    me.setPose(pose, spot);
    me.tag.emo.textContent = actEmoji(pose);
    if (kind === 'hang' && state.hold === 'lbasket') publish({ hold: null });
    const chore = chores && !selfTest && place === 'home' ? chores.keyOf(kind, item.id) : null;
    publish({ act: pose, obj: item.id, sp, ...(chore ? { chr: chores.first(chore, kind, item.id) } : {}) });
    if (kind === 'laundry' && fireApi && fireApi.used) fireApi.used(item, { id: 'laundry' });   // الغسالة القديمة بتسخن مع كتر الغسيل (نسخة 146)
    if (chore) { const r = await runMini(kind, item.id, chore); if (me.mode === pose) goIdle(); if (kind === 'gather' && r && !r.quit && chores.foldReady()) useItem(world.items.ftable, { id: 'fold' }); return; }
    if (MINI[kind]) { await runMini(kind, item.id); goIdle(); if (kind === 'laundry') setClothes(true); return; }
    if (kind === 'opengift') return startTimed('open', openGift);
    if ((kind === 'feedfish' || kind === 'wish') && wishes && !selfTest) { goIdle(); wishes.start(kind, item, spot); return; }   // بإيدك بجد (نسخة 228)
    if (kind.startsWith('clean')) return;
    if (pose === 'dine' && item.id === 'table') kitchen && kitchen.onDine();
    startTimed(pose, () => { if (pose === 'eat' && item.id === 'fridge') kitchen && (kitchen.ateSnack(), dailyApi && dailyApi.did('snack')); completeByAct(pose, item.id); });
    if (!TIMED[pose]) completeByAct(pose, item.id);
  }, { act: pose, obj: item.id, sp });
}

const choreMates = () => { const L = []; others.forEach(o => { if (o.data?.on && (o.data.place || 'home') === 'home' && o.char.root.visible) L.push({ char: o.char, chr: o.data.chr, name: o.data.name }); }); const n = lifeApi && lifeApi.maid && lifeApi.maid.chore && lifeApi.maid.chore(); if (n) L.push(n); return L; };   // ودادة سعاد معاكم على نفس الحوض والحبل (نسخة 214)
async function runMini(kind, itemId, chore) {
  busy = true;
  const r = await (chore ? chores.start(chore) : playMini(MINI[kind]));
  busy = false;
  if (r.quit) { if (r.part && kind === 'dishes') completeByAct('dish1', itemId); return r; }
  const s = r.stars;
  if (kind === 'laundry' && chore) { reward({ xp: 5 }); return r; }   // المكافأة لما يتنشر
  if (kind === 'gather') { reward({ xp: 5 }); return r; }
  if (kind === 'hang') { kind = 'laundry'; itemId = 'washer'; }
  if (kind === 'dishes' && s > 0 && dailyApi) dailyApi.did('dishes');
  const done = await completeByAct(kind, itemId, s > 0);
  reward({ coins: 5 + s * 8, xp: 8 + s * 6 }, s ? `${'⭐'.repeat(s)} +${5 + s * 8} ج` : null);
  if (!done && s === 0) toast('المرة الجاية هتعملها أحسن 💪');
  if (kind === 'bbq' && chore && s > 0 && !state.hold) publish({ hold: `plate:grill:${s}:0` });   // طبق المشويات في إيدك (نسخة 213)
  return r;
}

function emote(e) {
  $('emotes').classList.add('hide');
  const p = partner();
  if (lift && lift.on && e !== 'heart' && e !== 'kiss') { toast(lift.role === 'a' ? 'نزّلها الأول 💪' : 'إنتي متشالة 😄'); return; }
  if (e === 'lift') return lift && lift.act();
  if (e === 'stop') { followHand = false; couple && couple.letGo(true); goIdle(); return; }
  if (e === 'prank') return prank && prank.menu();
  if (K.fr && K.api?.emote(e)) return;
  if ((e === 'dance' || e === 'slow') && hungerApi && hungerApi.block()) return;
  if (couple && (e === 'hug' || e === 'hand' || e === 'slow')) return couple[e === 'hand' ? 'toggleHand' : e]();
  if (e === 'kiss' && couple && couple.kiss.ask()) return;   // حبيبك هنا: بوسة بجد وبموافقته. مش هنا: بوسة في الهوا زي الأول
  if (e === 'heart' || e === 'kiss') {
    const em = e === 'heart' ? '❤️' : '😘';
    flyEmoji(me, em); sfx(e === 'kiss' ? 'kiss' : 'pop'); publish({ fx: { e: em, n: Math.random() } });
    return;
  }
  if (e === 'dance' || e === 'wave' || e === 'laugh') {
    followHand = false; cancelTimed(); me.clearPose();
    if (e === 'dance') {
      if (me.mode === 'dance') me.danceClip = null; // دوسة تانية = رقصة جديدة
      const ph = partnerHere(), pc = ph?.char;
      if (pc && Math.hypot(pc.pos.x - me.pos.x, pc.pos.z - me.pos.z) < 3) { me.face(pc.pos.x, pc.pos.z); if (pc.mode === 'dance') toast('💃🕺 بترقصوا مع بعض!', 2000); }
      me._lm = null;
    }
    me.act(e); me.tag.emo.textContent = actEmoji(e);
    publish({ act: e, obj: null }); startTimed(e); return;
  }
  if (!p) { toast(net.offline ? 'محتاج حبيبك يكون أونلاين 💔' : 'حبيبك مش أونلاين دلوقتي 💔'); return; }
  const pc = p.char;
  const ppos = pc.pose ? { x: pc.pose.backX, z: pc.pose.backZ } : pc.pos;
  if ((e === 'hug' || e === 'hand') && dailyApi && dailyApi.cold()) return;   // لسه زعلان: الكلمة الحلوة الأول (mood.js)
  if (e === 'hug') {
    followHand = false;
    const dx = me.pos.x - ppos.x, dz = me.pos.z - ppos.z, L = Math.hypot(dx, dz) || 1;
    walkTo(ppos.x + dx / L * .5, ppos.z + dz / L * .5, () => {
      me.face(ppos.x, ppos.z); me.act('hug'); me.tag.emo.textContent = '🤗'; sfx('hug');
      publish({ act: 'hug', face: [ppos.x, ppos.z] });
      net.event(p.uid, { type: 'hug', x: me.pos.x, z: me.pos.z, name: profile.name });
      startTimed('hug'); completeTask('hug'); story && story.count('hug');
    });
  }
  if (e === 'hand') {
    followHand = !followHand;
    if (followHand) { net.event(p.uid, { type: 'hand', name: profile.name }); toast('ماسك إيده 🤝 امشوا مع بعض'); followTimer = 0; }
    else goIdle();
  }
}

function onEvent(ev) {
  if (lift && lift.onEvent(ev)) return;
  if (K.fr && (K.api.onEvent(ev) || ['hug', 'hand'].includes(ev.type))) return;
  if (dests[place]?.onEvent && dests[place].onEvent(ev)) return;
  if (dailyApi && dailyApi.onEvent(ev)) return;
  if (lifeApi && lifeApi.onEvent(ev)) return;
  if (toiletApi && toiletApi.onEvent(ev)) return;
  if (shop && shop.onEvent(ev)) return;
  if (kitchen && kitchen.onEvent(ev)) return;
  if (couple && couple.onEvent(ev)) return;
  if (bath && bath.onEvent(ev)) return;
  if (story && story.onEvent(ev)) return;
  if (ev.type === 'prank' || ev.type === 'prankEnd') return prank && prank.onPrank(ev);
  if (ev.type === 'hug') {
    cancelTimed(); me.clearPose(); me.path = [];
    me.face(ev.x, ev.z); me.act('hug'); me.tag.emo.textContent = '🤗'; sfx('hug');
    publish({ act: 'hug', obj: null, face: [ev.x, ev.z] });
    startTimed('hug');
    toast(`${ev.name} حضنك 🤗`);
  }
  if (ev.type === 'hand') { toast(`${ev.name} مسك إيدك 🤝`); sfx('pop'); }
}

function updateFollow(dt) {
  if (!followHand) return;
  const p = partner(); if (!p) { followHand = false; return; }
  followTimer -= dt; if (followTimer > 0) return; followTimer = .5;
  const pc = p.char, y = pc.yaw;
  const sx = pc.pos.x + Math.cos(y) * -.5, sz = pc.pos.z - Math.sin(y) * -.5;
  const d = Math.hypot(me.pos.x - sx, me.pos.z - sz);
  if (d > .45 && grid.freeAt(sx, sz)) {
    const path = grid.find(me.pos.x, me.pos.z, sx, sz);
    if (path) { me.clearPose(); me.walk(path, () => { me.act('hand'); me.targetYaw = pc.yaw; }); publish({ path, act: 'hand', obj: null }); }
  } else if (me.mode === 'idle' || me.mode === 'hand') { me.mode = 'hand'; me.targetYaw = pc.yaw; }
}

/* ============ الفلوس والمهام واللفلات ============ */
const TASKS = {
  cook: { t: 'اطبخوا الأكل', ic: '🍳', item: 'stove', act: 'cook', r: { coins: 35, xp: 30 } },
  dishes: { t: 'اغسلوا المواعين', ic: '🍽️', item: 'ksink', act: 'dishes', r: { coins: 30, xp: 25 } },
  flowers: { t: 'اسقوا الورد اللي في الجنينة', ic: '🌷', item: 'flowers', act: 'water', r: { coins: 25, xp: 20 } },
  plant: { t: 'اسقوا زرعة الصالة', ic: '🪴', item: 'plant1', act: 'water', r: { coins: 20, xp: 15 } },
  laundry: { t: 'رتّبوا الغسيل', ic: '🧺', item: 'washer', act: 'laundry', r: { coins: 30, xp: 25 } },
  shower: { t: 'خدوا شاور', ic: '🚿', item: 'shower', act: 'shower', r: { coins: 15, xp: 15 } },
  sleep: { t: 'ريّحوا على السرير شوية', ic: '😴', item: 'bed', act: ['sleep', 'lie'], r: { coins: 15, xp: 15 } },
  dine: { t: 'اتغدوا سوا على السفرة', ic: '🥘', item: 'table', act: 'dine', together: true, r: { coins: 40, xp: 35, love: 5 } },
  tv: { t: 'اتفرجوا على التلفزيون سوا', ic: '📺', item: 'sofa', act: 'watch', together: true, r: { coins: 35, xp: 30, love: 5 } },
  dance: { t: 'ارقصوا مع بعض', ic: '💃', act: 'dance', together: true, r: { coins: 30, xp: 30, love: 5 } },
  hug: { t: 'احضنوا بعض', ic: '🤗', r: { coins: 20, xp: 20, love: 6 } },
  play: { t: 'العبوا لعبة مع بعض', ic: '🎮', r: { coins: 30, xp: 30, love: 4 } },
};
let eco = { coins: 0, xp: 0, love: 0 }, ecoLoaded = false, owned = {}, placed = {}, dayKey = null, todays = [], doneMap = {}, unDone = null;

function levelOf(xp) { let l = 1, need = 100; xp = xp || 0; while (xp >= need) { xp -= need; l++; need = 100 * l; } return { l, cur: xp, need }; }
function pickTasks(day) {
  const rnd = seeded(hashStr(day + store.get('house'))), keys = Object.keys(TASKS);
  const out = [];
  while (out.length < 5) { const k = keys[(rnd() * keys.length) | 0]; if (!out.includes(k)) out.push(k); }
  return out;
}
function initLife() {
  net.on('eco', v => {
    const before = levelOf(eco.xp).l;
    eco = { coins: 0, xp: 0, love: 0, ...(v || {}) };
    const after = levelOf(eco.xp).l;
    updateStats(); story && story.check();
    if (ecoLoaded && after > before) levelUp(after);
    ecoLoaded = true;
  });
  net.on('owned', v => {
    owned = v || {}; ownedIn = true; evCheck();
    for (const id of Object.keys(owned)) if (!placed[id]) { placed[id] = true; if (id === 'cat') spawnCat(true); else if (id === 'dog') dogA().spawn(); else placeShopItem(world, id); }
    build && build.applyLayout();
    updateSky();
    if (!$('panel').classList.contains('hide') && $('panel').dataset.kind === 'shop') openShop();
  });
  setDay();
  setInterval(() => { if (today() !== dayKey) setDay(); }, 30000);
  setInterval(eventTick, 5000); eventTick();
}
function setDay() {
  dayKey = today(); todays = pickTasks(dayKey);
  unDone && unDone();
  unDone = net.on('done/' + dayKey, v => { doneMap = v || {}; updateTasksUI(); });
}
function updateStats() {
  const L = levelOf(eco.xp);
  $('stCoins').querySelector('b').textContent = eco.coins;
  $('stLevel').querySelector('b').textContent = L.l;
  $('stLevel').querySelector('.bar i').style.width = (L.cur / L.need * 100) + '%';
  $('stLove').querySelector('b').textContent = Math.round(eco.love || 0) + '%'; $('stLove').querySelector('.bar i').style.width = Math.min(100, eco.love || 0) + '%';
}
function levelUp(l) {
  sfx('level');
  const unlocked = SHOP.filter(s => s.lvl === l);
  modal(`<div style="text-align:center"><div style="font-size:60px">🎉</div><h3 style="margin:0">لفل ${l}!</h3>
    <p style="color:var(--muted)">${unlocked.length ? 'فتحتوا في المحل: ' + unlocked.map(s => s.icon + ' ' + s.name).join('، ') : 'بيتكم بيكبر ❤️'}</p></div>`);
}
async function reward(r, msg) {
  const res = await net.tx('eco', cur => {
    cur = cur || { coins: 0, xp: 0, love: 0 };
    return { coins: (cur.coins || 0) + (r.coins || 0), xp: (cur.xp || 0) + (r.xp || 0), love: Math.min(100, (cur.love || 0) + (r.love || 0)) };
  });
  if (!res.committed) return;
  if (r.coins) coinFly(r.coins);
  if (r.love) flyEmoji(me, '❤️');
  if (msg) toast(msg);
}
// فلوس ورق بتطير للمحفظة مع صوت عد الفلوس (نسخة 96)
function coinFly(n) {
  const target = $('stCoins').getBoundingClientRect();
  const k = Math.min(6, Math.max(1, Math.ceil(n / 8)));
  for (let i = 0; i < k; i++) setTimeout(() => sfx('wipe', { vol: .3 }), 120 + i * 90);
  setTimeout(() => { sfx('cash', { vol: .7 }); const p = $('stCoins'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }, 120 + k * 90 + 120);
  for (let i = 0; i < k; i++) setTimeout(() => {
    const el = document.createElement('div'); el.className = 'coinfly'; el.innerHTML = '<i class="egp big"></i>'; el.style.rotate = ((Math.random() - .5) * 50).toFixed(0) + 'deg';
    el.style.left = innerWidth / 2 + 'px'; el.style.top = innerHeight / 2 + 'px';
    document.body.appendChild(el);
    requestAnimationFrame(() => { el.style.transform = `translate(${target.left - innerWidth / 2}px, ${target.top - innerHeight / 2}px) scale(.6)`; el.style.opacity = '.3'; });
    setTimeout(() => el.remove(), 850);
  }, i * 90);
}
async function completeTask(id) {
  const T = TASKS[id];
  if (!T || !todays.includes(id) || doneMap[id]) return false;
  const res = await net.tx(`done/${dayKey}/${id}`, cur => cur ? undefined : (net.uid || 'me'));
  if (!res.committed) return false;
  sfx('success'); story && story.count('tasks');
  await reward(T.r, `✅ ${T.t} +${T.r.coins} ج`);
  const all = todays.every(k => k === id || doneMap[k]);
  if (all) setTimeout(() => { reward({ coins: 100, xp: 80, love: 10 }); modal(`<div style="text-align:center"><div style="font-size:60px">🏆</div><h3 style="margin:0">خلصتوا كل مهام النهاردة!</h3><p style="color:var(--muted)">+100 ج و +10 ❤️ هدية. بكرة في مهام جديدة 😉</p></div>`); sfx('win'); }, 1400);
  return true;
}
async function completeByAct(act, itemId, ok = true) {
  if (!ok) return false;
  if ((act === 'dishes' || act === 'dish1') && dailyApi) dailyApi.did('dish1');
  if (K.fr && /^fb\d$/.test(itemId)) itemId = 'bed';
  for (const id of todays) {
    const T = TASKS[id];
    if (T.together || !T.item || T.item !== itemId) continue;
    const acts = [].concat(T.act);
    if (acts.includes(act) || (MINI[act] && acts.includes(act))) { return completeTask(id); }
  }
  return false;
}
function checkTogether() {
  if (!me || !dayKey) return;
  const p = partner(), solo = net.offline;
  const both = K.fr ? (a, obj) => me.mode !== 'walk' && state.act === a && (!obj || state.obj === obj) && (solo || matesHere().some(m => m.data.act === a && (!obj || m.data.obj === obj))) : (a, obj) => me.mode !== 'walk' && state.act === a && (!obj || state.obj === obj) && (solo || (p && p.data.act === a && (!obj || p.data.obj === obj)));
  // الفرجة سوا: قاعدين انتو الاتنين قدام التلفزيون وهو شغال، من «اقعد» العادية (نسخة 194، «اقعد اتفرج» اتشالت). نسخة قديمة عند حبيبك بتبعت watch وبتتحسب برضه
  const tvSeat = d => (d.act === 'sit' || d.act === 'watch') && (d.obj === 'sofa' || (K.fr && /^bean\d$/.test(d.obj || '')));
  if (shared.tv && me.mode !== 'walk' && tvSeat(state) && (solo || (K.fr ? matesHere().some(m => tvSeat(m.data)) : !!p && partnerHere() && tvSeat(p.data)))) { completeTask('tv'); story && story.flag('sofa'); }
  if (both('dine', 'table')) { completeTask('dine'); story && story.flag('dine'); }
  if (both('dance')) completeTask('dance');
}
function onVersusResult(type, winner, bot) {
  if (!bot || net.offline) story && story.count('game');
  if (!bot) { reward({ coins: winner === 'draw' ? 20 : 35, xp: 30, love: 3 }); completeTask('play'); }
  else { reward(winner === net.uid ? { coins: 15, xp: 15 } : { coins: 5, xp: 5 }); if (net.offline) completeTask('play'); }
}

function updateTasksUI() {
  const left = todays.filter(k => !doneMap[k]).length;
  $('tasksBadge').textContent = left; $('tasksBadge').classList.toggle('hide', !left);
  $('usBadge').textContent = left; $('usBadge').classList.toggle('hide', !left);
  $('moreBadge').textContent = left; $('moreBadge').classList.toggle('hide', !left);
  if (!$('panel').classList.contains('hide') && $('panel').dataset.kind === 'tasks') openTasks();
}
function openPanel(kind, title, html) {
  $('panel').dataset.kind = kind; $('panelTitle').textContent = title; $('panelBody').onclick = null; $('panelBody').innerHTML = html;
  sheets(); $('panel').classList.remove('hide');
}
$('panelClose').onclick = () => { $('panel').classList.add('hide'); sfx('click'); };
function openTasks() {
  const L = levelOf(eco.xp);
  const html = (story ? story.card() : '') + `<div class="lvlbox"><b>⭐ لفل ${L.l}</b> · ${L.cur}/${L.need} XP<i class="bar"><i style="width:${L.cur / L.need * 100}%"></i></i></div>` +
    todays.map(k => { const T = TASKS[k], d = doneMap[k];
      return `<div class="task ${d ? 'done' : ''}"><span class="ic">${T.ic}</span><span class="tx">${T.t}<small>+${T.r.coins} ج${T.r.love ? ` · +${T.r.love} ❤️` : ''}${T.together ? ' · مع بعض 💑' : ''}</small></span>${d ? '✅' : `<button data-go="${k}">يلا</button>`}</div>`; }).join('') +
    `<p style="color:var(--muted);font-size:13px;margin:6px 2px 0">المهام بتتجدد كل يوم الساعة 12 بالليل 🌙</p>`;
  openPanel('tasks', '📋 مهام النهاردة', html);
  $('panelBody').querySelectorAll('[data-go]').forEach(b => b.onclick = () => goTask(b.dataset.go));
  $('panelBody').querySelector('[data-story]')?.addEventListener('click', () => { sfx('click'); story.panel(); });
}
function goTask(k) {
  $('panel').classList.add('hide');
  const T = TASKS[k];
  if (T.together && !partner() && !net.offline) toast('المهمة دي لازم تعملوها مع بعض، فحبيبك لازم يكون أونلاين ❤️', 3500);
  if (k === 'play') return gate.no('game') ? null : hungerApi && hungerApi.block() ? null : versus.open();
  if (k === 'hug' || k === 'hi5') return emote(k);
  if (k === 'dance') return emote('dance');
  const it = T.item === 'bed' && K.fr ? world.myBed() : world.items[T.item]; if (!it) return;
  const act = it.actions.find(a => [].concat(T.act).includes(a.id)) || it.actions[0];
  if (k === 'tv' && !shared.tv) toast('اقعدوا انتو الاتنين والتلفزيون شغال 📺', 3200);
  useItem(it, act);
}
function openShop() {
  if (shop) return shop.open();
  const L = levelOf(eco.xp);
  const html = `<p style="margin:0 2px 8px;color:var(--muted);font-weight:700">معاكم ${eco.coins} ج · لفل ${L.l}</p><div class="shop">` +
    SHOP.map(s => {
      const own = owned[s.id], locked = L.l < s.lvl, poor = eco.coins < s.price;
      return `<div class="item ${own ? 'own' : ''}"><span class="ic">${s.icon}</span><b>${s.name}</b>
        <button data-buy="${s.id}" ${own || locked || poor ? 'disabled' : ''}>${own ? 'عندكم ✅' : locked ? `🔒 لفل ${s.lvl}` : `${s.price} ج`}</button></div>`;
    }).join('') + '</div>';
  openPanel('shop', '🛍️ المحل', html);
  $('panelBody').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => buy(b.dataset.buy));
}
async function buy(id) {
  const s = SHOP.find(x => x.id === id); if (!s || owned[id]) return;
  const res = await net.tx('eco', cur => { cur = cur || { coins: 0, xp: 0, love: 0 }; if ((cur.coins || 0) < s.price) return undefined; return { ...cur, coins: cur.coins - s.price }; });
  if (!res.committed) { toast('الفلوس مش مكفية 😅'); sfx('fail'); return; }
  await net.set('owned/' + id, true);
  sfx('cash'); payAnim(s.price); toast(`اشتريتوا ${s.icon} ${s.name}! 🎉`);
  $('panel').classList.add('hide');
  const it = world.items[id];
  if (it) lookAtSpot(it.x, it.z);
}

/* ============ الدفع: الشخصية بتطلع فلوس من جيبها (نسخة 96) ============ */
let payFx = null; const _pv = new THREE.Vector3(), _pq = new THREE.Vector3(), _pn = new THREE.Vector3();
const noteMat = new THREE.MeshBasicMaterial({ color: '#8fb565', side: THREE.DoubleSide });
function payAnim(price) {
  if (!me || !me.root.visible) return;
  if (!payFx) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(.15, .075), noteMat); m.rotation.x = -Math.PI / 2; g.add(m); const m2 = m.clone(); m2.position.set(.01, .004, .008); m2.rotation.z = .2; g.add(m2); payFx = { g, t0: 0 }; }
  payFx.t0 = performance.now(); payFx.g.visible = false; scene.add(payFx.g);
  // ورق طاير من المحفظة لحد الشخصية
  const from = $('stCoins').getBoundingClientRect(), to = screenOf(me);
  const k = Math.min(4, Math.max(1, Math.ceil((price || 10) / 40)));
  for (let i = 0; i < k; i++) setTimeout(() => {
    const el = document.createElement('div'); el.className = 'coinfly'; el.innerHTML = '<i class="egp big"></i>'; el.style.rotate = ((Math.random() - .5) * 50).toFixed(0) + 'deg';
    el.style.left = from.left + 'px'; el.style.top = from.top + 'px'; document.body.appendChild(el);
    requestAnimationFrame(() => { el.style.transform = `translate(${to.x - from.left}px, ${to.y + 60 - from.top}px) scale(.5)`; el.style.opacity = '0'; });
    setTimeout(() => el.remove(), 850);
  }, i * 110);
}
function payPost() {
  if (!payFx || !payFx.t0) return;
  const t = (performance.now() - payFx.t0) / 1000, c = me;
  if (t > 1.6 || !c || !c.model || !c.armIK) { payFx.t0 = 0; payFx.g.visible = false; scene.remove(payFx.g); return; }
  const yaw = c.yaw || 0, fx = Math.sin(yaw), fz = Math.cos(yaw), lx = Math.cos(yaw), lz = -Math.sin(yaw);
  const pel = c.model.getObjectByName('Bip01_Pelvis'), neck = c.model.getObjectByName('Bip01_Neck');
  if (!pel || !neck) return;
  pel.getWorldPosition(_pq); neck.getWorldPosition(_pn);
  // الجيب: جنب الوسط على اليمين، وبعدين الإيد بتطلع لقدام بالفلوس
  const pocket = _pv.set(_pq.x - lx * .2 + fx * .02, _pq.y - .05, _pq.z - lz * .2 + fz * .02);
  const front = new THREE.Vector3(_pn.x + fx * .36 - lx * .1, _pn.y - .3, _pn.z + fz * .36 - lz * .1);
  const e = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const a = t < .45 ? e(t / .45) : t < 1.2 ? 1 : 1 - e((t - 1.2) / .4);
  const b = e((t - .55) / .45);
  const T = pocket.clone().lerp(front, b);
  if (a < 1) { const rest = new THREE.Vector3(_pq.x - lx * .26, _pq.y - .25, _pq.z - lz * .26); T.copy(rest.lerp(T, a)); }
  try { c.grab('R', T, new THREE.Vector3(fx, b * .3 - .5 * (1 - b), fz), new THREE.Vector3(lx, .1 - b * .3, lz), new THREE.Vector3(-lx * .7, -.5, -lz * .7).normalize(), .35 + .3 * b); } catch { }
  const hand = c.model.getObjectByName('Bip01_R_Hand');
  payFx.g.visible = t > .5 && t < 1.35;
  if (hand && payFx.g.visible) { if (!(c.palm && c.palm('R', payFx.g.position))) hand.getWorldPosition(payFx.g.position); payFx.g.position.add(_pv.set(fx * .04, .03, fz * .04)); payFx.g.rotation.set(-.3, yaw, 0, 'YXZ'); }
}

/* ============ القطة (نسخة 139: قطة حقيقية بفرو وعقل، في js/cat.js) ============ */
let catApi = null;
function catA() {
  if (!catApi) catApi = initCat({
    scene, net, world, sfx, toast, loopOn, loopOff, walkTo, publish, goIdle, reward, bubble, emote, finishEvent, mobile: isMobile,
    grid: () => grid, me: () => me, charOf: u => others.get(u)?.char, onlineOthers: () => [...others].filter(([, o]) => o.data?.on).map(([u]) => u),
    inside: (x, z) => insideHouse(x, z), doors: () => doors, thief: () => thief, shop: () => shop, evType: () => evNow && evNow.type,
    hour: cairoHour, here: () => inGame && place === 'home', dark: () => isNight || powerOut || forceDark,
  });
  return catApi;
}
function spawnCat(isOwned) { catA().spawn(isOwned); }
/* ============ كلب الحراسة (نسخة 140، في js/dog.js) ============ */
let dogApi = null;
function dogA() {
  if (!dogApi) dogApi = initDog({
    scene, net, world, sfx, toast, walkTo, publish, goIdle, reward, emote, mobile: isMobile,
    grid: () => grid, me: () => me, charOf: u => others.get(u)?.char, onlineOthers: () => [...others].filter(([, o]) => o.data?.on).map(([u]) => u),
    inside: (x, z) => insideHouse(x, z), doors: () => doors, thief: () => thief, shop: () => shop,
    hour: cairoHour, here: () => inGame && place === 'home', dark: () => isNight || powerOut || forceDark,
    guests: () => guests && guests.walkers ? guests.walkers() : [], guy: () => shop && shop.guyChar && shop.guyChar(),
    cat: () => catApi && catApi.obj(), catApi: () => catApi,
  });
  return dogApi;
}
function useCat(action) { catA().useCat(action); }
function updateCat(dt) { if (catApi) catApi.update(dt); if (dogApi) dogApi.update(dt); }
const SLOT = 4 * 60 * 1000;
// الأحداث مبقتش قرعة كل 4 دقايق (نسخة 221، بلاغ محمد): كل واحد ليه سبب ومدة بينه وبين اللي قبله، متسجلة للبيت كله في evlog
//   الحرامي: بالليل، ومرة كل 5 أيام بالكتير، ولو الباب مفتوح أو الدنيا ضلمة الاحتمال أعلى، والكلب بيخوّفه. الحماة: بالنهار، كل 3 أيام بالكتير، ولما البيت يكون محتاج ترويق
const EVGAP = { thief: 5 * 864e5, mom: 3 * 864e5, cat: 2 * 864e5 };
let evLog = null;
function pickEvent(start, r) {
  if (!evLog) return null;
  for (const k in EVGAP) if (evLog[k] === start) return k;   // الموبايل التاني سجّله للفترة دي خلاص
  const now = net.now(), free = k => !(evLog[k] && now - evLog[k] < EVGAP[k]), h = +new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hour: 'numeric', hourCycle: 'h23' }).format(new Date(now)), a = r(), b = r();
  const open = !!(doors && doors.frontOpen && doors.frontOpen()), dog = !!owned.dog;
  const L = [['thief', isNight && (h >= 22 || h < 5) && free('thief') ? (open ? .12 : powerOut ? .05 : .025) * (dog ? .6 : 1) : 0], ['mom', h >= 11 && h < 21 && free('mom') && dailyApi && dailyApi.tidy() < .72 ? .15 : 0], ['cat', !owned.cat && free('cat') ? .05 : 0], ['gift', .3]];
  let k = null, s = 0; for (const [t, p] of L) { s += p; if (a < s) { k = t; break; } }
  if (k && EVGAP[k] && !evClash(k)) net.tx('evlog/' + k, cur => cur && cur >= start - 1000 ? undefined : start);
  return k;
}
const GIFT_EVERY = 24 * 3600 * 1000;
let giftAt = 0, giftIn = false, ownedIn = false;
// فيه هدية اتسجّلت في آخر 24 ساعة، في فترة قبل الفترة دي
const giftTooSoon = start => giftAt > 0 && giftAt < start && net.now() - giftAt < GIFT_EVERY;
const DEAD = { mom: 150, fire: 150, thief: 185, rain: 90 };
const DIRT = [[-6, 2], [-3.5, 4.8], [-1.5, 2.2], [2, 1.5], [5.5, 4.6], [6, 2.5], [-6.5, -1.8], [-2.5, -3], [1.5, -2], [4.5, -1.6], [-5.5, 4.2], [3, 4.6]];
let evNow = null, evSlot = null, evUnsub = null, evData = {}, evTimer = null;
// الحدث بيناقض اللي في البيت فعلًا؟ (نسخة 172، بلاغ محمد: «قطة على الباب» والقطة بتاعتهم جوه)
const evClash = t => t === 'cat' ? !!owned.cat : t === 'mom' ? !!((guests && guests.momIn && guests.momIn()) || (inhome && inhome.out())) : false;
function evCheck() { if (evNow && !evData.done && !params.get('evt') && evClash(evNow.type)) { endEventVisuals(); evNow = null; renderBanner(); } }
function eventTick() {
  if (!inGame || place !== 'home') return;
  // بيانات البيت لسه منزلتش (نت بطيء): نستنى، عشان منقولش قطة على الباب وإنتوا عندكم قطة
  if (!ownedIn || !giftIn) return;
  evCheck();
  const now = net.now(), slot = Math.floor(now / SLOT);
  if (slot === evSlot) return renderBanner();
  // في نص لعبة جماعية: الحرامي والهدية بيستنوا لما تخلص (نسخة 190)
  if (!K.fr && playing() && !params.get('evt')) return;
  if (HUB()?.P?.st === 'on' && now - (HUB().P.t || 0) < 15 * 60e3 && !params.get('evt')) return;
  endEventVisuals();
  evSlot = slot;
  const r = seeded(slot * 7919 + hashStr(store.get('house') || ''));
  let type = null;
  const force = params.get('evt');
  if (force) type = force === 'mouse' ? null : force; // الفار اتشال خالص (نسخة 105، طلب محمد)
  // الحريقة اتشالت من هنا خالص (نسخة 146، طلب محمد): بتولّع بس من سبب حقيقي اتساب (js/fire.js)
  else type = pickEvent(slot * SLOT, r);
  if (type === 'fire') type = null;
  if (type === 'power') { evNow = null; renderBanner(); return dailyApi && dailyApi.power.force('trip'); }   // ?evt=power للتجربة بس
  if (type === 'cat' && (owned.cat || (catApi && catApi.cat && catApi.owned()))) type = 'gift';
  if (type === 'mom' && !force && evClash(type)) type = null;
  // العاصفة بقت بتيجي من الجو بس (نسخة 114، طلب محمد): أول ما تمطر بجد (مطر أو عاصفة) والغسيل منشور، مرة واحدة لكل مطرة
  { const w = weather && weather.get(); if (!force && w && w.lv >= 2 && w.ep && rainEv !== w.ep && clothesUp()) type = 'rain'; }
  // الهدية مرة واحدة بس كل 24 ساعة للبيت كله (نسخة 110، طلب محمد)
  if (type === 'gift' && !force && giftTooSoon(slot * SLOT)) type = null;
  if (!type) { evNow = null; renderBanner(); return; }
  evNow = { type, slot, start: slot * SLOT, end: slot * SLOT + (DEAD[type] ? DEAD[type] * 1000 : SLOT - 5000), r };
  evUnsub && evUnsub();
  let first = true;
  evUnsub = net.on('evt/' + slot, v => {
    evData = v || {};
    if (evData.done) { if (evNow && evNow.type === 'rain') setClothes(false); endEventVisuals(); evNow = null; renderBanner(); return; }
    if (first) { first = false; startEventVisuals(); }
    else updateEventVisuals();
  });
}
const EVT = {
  mom: { ic: '🧹', t: 'الحماة جاية زيارة! نضّفوا البيت بسرعة' },
  gift: { ic: '🎁', t: 'في هدية مستنياكم على الباب!' },
  cat: { ic: '🐱', t: 'قطة صغيرة جت على الباب، أكّلوها!' },
  fire: { ic: '🔥', t: 'حريقة في المطبخ!! هاتوا الطفاية من على الحيطة 🧯 أو اقفلوا محبس الغاز' },
  thief: { ic: '🦹', t: 'في حرامي في الجنينة! امسكوه قبل ما يدخل البيت' },
  rain: { ic: '⛈️', t: 'عاصفة جاية! لمّوا الغسيل اللي ورا البيت بسرعة' },
};
const FAIL = {
  mom: ['الحماة وصلت والبيت مكركب 😤 المرة الجاية أسرع!', 0],
  fire: ['المطبخ اتحرق شوية 😱 تصليحه كلّفكم 30 ج', 30],
  thief: ['الحرامي هرب ومعاه 40 ج 😭', 40],
  rain: ['الغسيل اتبل كله 💦', 0],
};
function startEventVisuals() {
  if (!evNow) return;
  const e = evNow;
  if (e.type === 'gift' && !params.get('evt')) {
    if (giftTooSoon(e.start)) { evNow = null; renderBanner(); return; }
    // أول واحد يشوف هدية النهارده بيسجّلها، والتاني بيشوف نفس الهدية (نفس الفترة)
    net.tx('giftAt', cur => (cur && cur >= e.start) || (cur && net.now() - cur < GIFT_EVERY) ? undefined : net.now());
  }
  if (DEAD[e.type]) {
    // العدّاد بيبدأ من أول ما حد يشوف الحدث، ولو مفيش وقت كفاية في الفترة دي نستنى اللي بعدها
    const now = net.now(), slotEnd = e.start + SLOT;
    let st = evData.st;
    if (!st) { if (slotEnd - now < DEAD[e.type] * 1000 + 5000 && !params.get('evt')) { evNow = null; return; } st = now; net.tx('evt/' + e.slot + '/st', cur => cur ? undefined : now); }
    e.end = st + DEAD[e.type] * 1000;
    if (now > e.end) { evNow = null; return; }
  } else if (net.now() > e.end) { evNow = null; return; }
  // الحرامي مش بيعلن عن نفسه: بيتسحّب في الضلمة وانتوا بتسمعوه
  if (e.type !== 'thief') {
    sfx({ cat: 'meow', fire: 'smokeAlarm', rain: 'thunder' }[e.type] || 'doorbell');
    toast(`${EVT[e.type].ic} ${EVT[e.type].t}`, 4500);
  }
  if (e.type === 'mom') {
    const r = seeded(e.slot * 31), pool = [...DIRT], pick = [];
    while (pick.length < 6) pick.push(pool.splice((r() * pool.length) | 0, 1)[0]);
    e.dirt = pick;
    pick.forEach(([x, z], i) => {
      if (evData.c && evData.c[i]) return;
      const g = new THREE.Group();
      [[0, 0, .32], [.2, .12, .18], [-.18, -.1, .2]].forEach(([dx, dz, rr]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(rr, 14), new THREE.MeshStandardMaterial({ color: '#6b4a2a', roughness: 1, transparent: true, opacity: .85 })); m.rotation.x = -Math.PI / 2; m.position.set(dx, .014, dz); g.add(m); });
      const crumbs = world.mesh(new THREE.DodecahedronGeometry(.06), world.M('#4a3020'), g, .1, .1, -.05);
      world.add(g, x, z, r() * 6, null, { id: 'dirt' + i, name: 'وساخة 🧹', actions: [{ id: 'clean' + i, label: 'نضّف 🧹' }], spots: [{ az: .55, ry: Math.PI }] });
    });
  }
  if (e.type === 'gift') world.items.gift.obj.visible = true;
  if (e.type === 'cat') spawnCat(false);
  if (e.type === 'thief') thief && thief.start(e.slot, seeded(e.slot * 131 + 7));
  if (e.type === 'rain') { startRain(); setClothes(true); const w = weather && weather.get(); if (w && w.ep && !params.get('evt')) net.set('rainEv', w.ep); }
  renderBanner();
}
function updateEventVisuals() {
  if (!evNow || evNow.type !== 'mom' || !evNow.dirt) return;
  evNow.dirt.forEach((_, i) => { if (evData.c && evData.c[i]) world.removeItem('dirt' + i); });
  renderBanner();
}
function endEventVisuals() {
  for (let i = 0; i < 6; i++) world.removeItem('dirt' + i);
  if (world.items.gift) world.items.gift.obj.visible = false;
  if (catApi && catApi.cat && !catApi.owned()) catApi.despawn();
  thief && thief.stop(); stopRain();
  evData = {};
}
async function finishEvent(rew, msg) {
  if (!evNow) return;
  const res = await net.tx('evt/' + evNow.slot + '/done', cur => cur ? undefined : (net.uid || 'me'));
  if (res.committed && rew) { sfx('win'); reward(rew, msg); }
}
// نسخة 146 (طلب محمد): كارت الحدث بقى شريط رفيع غامق فوق تحت «مش أونلاين» زي شريط الباب، مش كارت كبير في نص الشاشة.
// فيه الأيقونة وكلمتين والعداد (وخط بيتملى للتنضيف)، ولو دوست عليه يفتح سطر بالتفاصيل ويقفل لوحده بعد شوية
const EVS = { mom: 'الحماة جاية', gift: 'هدية على الباب', cat: 'قطة على الباب', fire: 'حريقة في المطبخ', thief: 'حرامي في الجنينة', rain: 'عاصفة جاية' };
const ROOM_N = { bed: 'أوضة النوم', bath: 'الحمام', baby: 'أوضة النونة', out: 'برّه' };
let evOpenUntil = 0, evSig = '', evCloseT = 0;
function dirtLeft() {
  const e = evNow || {}, c = evData.c || {}, m = new Map();
  (e.dirt || []).forEach(([x, z], i) => {
    if (c[i]) return;
    const r = doors && doors.roomOf ? doors.roomOf(x, z) : 'main';
    const n = r === 'main' ? (x < 0 ? 'الصالة' : 'المطبخ') : ROOM_N[r] || 'برّه';
    m.set(n, (m.get(n) || 0) + 1);
  });
  return [...m].map(([n, k]) => k > 1 ? `${n} (${k})` : n).join('، ');
}
function renderBanner() {
  const b = $('banner');
  if (b.parentNode && b.parentNode.id !== 'doorstack') { b.className = 'evbar hide'; dockTop(b); b.onclick = () => { sfx('click', { vol: .4 }); evOpenUntil = b.classList.contains('open') ? 0 : performance.now() + 6000; clearTimeout(evCloseT); evCloseT = setTimeout(renderBanner, 6100); renderBanner(); }; }
  if (!evNow || evData.done) { b.classList.add('hide'); b.classList.remove('open'); evOpenUntil = 0; return; }
  const e = evNow, left = Math.max(0, Math.round((e.end - net.now()) / 1000));
  let ic = EVT[e.type].ic, title = EVS[e.type] || EVT[e.type].t, more = EVT[e.type].t, timer = '', prog = -1;
  if (DEAD[e.type]) {
    timer = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (e.type === 'fire' && fireApi && fireApi.note()) more += ` · ${fireApi.note()}`;
    // الحريقة: لو المطافي اتكلمت هي اللي بتخلّصها، مفيش "اتحرق" لوحده (نسخة 138)
    if (left <= 0 && e.type !== 'thief' && !(e.type === 'fire' && fireApi && fireApi.called())) { failEvent(); if (evNow !== e) return; }   // الحدث خلص خلاص
  }
  if (e.type === 'mom' && e.dirt) {
    const n = Object.keys(evData.c || {}).length; prog = n;
    const dl = dirtLeft();
    more = dl ? `لسه محتاج يتنضف: ${dl}` : 'البيت نضيف ✨';
  }
  if (e.type === 'thief') {
    const tb = thief && thief.banner(); if (!tb) { b.classList.add('hide'); return; }
    const m = tb.match(/^(\S+)\s+(.*)$/) || [0, '🦹', tb];
    ic = m[1]; const t = m[2], cut = t.search(/[!،]/);
    title = cut > 0 ? t.slice(0, cut) : t; more = cut > 0 ? t.slice(cut + 1).trim() || t : t;
  }
  const sig = [e.type, ic, title, more, prog, !!timer].join('|');
  if (sig !== evSig) {
    evSig = sig;
    b.innerHTML = `<div class="evrow"><span class="evic">${ic}</span><b>${esc(title)}</b>${prog >= 0 ? `<span class="evn">${prog}/6</span>` : ''}${timer ? '<span class="evtime"></span>' : ''}<span class="evchev">▾</span></div>`
      + (prog >= 0 ? `<i class="evprog"><i style="width:${Math.round(prog / 6 * 100)}%"></i></i>` : '')
      + `<div class="evmore">${esc(more)}</div>`;
  }
  const tm = b.querySelector('.evtime');
  if (tm) { if (tm.textContent !== timer) tm.textContent = timer; tm.classList.toggle('late', left <= 30); }
  b.dataset.pri = DEAD[e.type] ? (e.type === 'thief' ? 90 : e.type === 'fire' ? 100 : 60) : 35;
  b.classList.toggle('open', performance.now() < evOpenUntil);
  b.classList.remove('hide');
}
async function failEvent(msgO, lossO) {
  if (!evNow) return;
  const e = evNow;
  const r = await net.tx('evt/' + e.slot + '/done', cur => cur ? undefined : 'late');
  const [msg, loss] = msgO ? [msgO, lossO || 0] : FAIL[e.type] || ['فاتت 😅', 0];
  toast(msg, 4500); sfx('fail');
  if (r.committed && loss) net.tx('eco', cur => cur ? { ...cur, coins: Math.max(0, (cur.coins || 0) - loss) } : undefined);
}
// العدّاد بيتحدّث كل ثانية وقت الخطر
setInterval(() => { if (evNow && DEAD[evNow.type] && !evData.done && place === 'home') renderBanner(); }, 1000);

/* 🔥 الحريقة: في js/fire.js (نار ودخان بجد، وطفاية بتشيلها وترش بيها) */
let fireFx = null;
// الحريقة بقت مستقلة عن الأحداث (نسخة 146): fireFx بيتحدّث كل فريم من fireApi.on()

/* 🦹 الحرامي: في js/thief.js */
let chasing = false;

/* ⛈️ العاصفة */
let rain = null;
function startRain() {
  const n = 1500, g = new THREE.BufferGeometry(), a = new Float32Array(n * 6);
  // المطر برّه البيت بس (نسخة 113، طلب محمد): مفيش نقط فوق الأرضية والأوض
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = (Math.random() - .5) * 50, z = (Math.random() - .5) * 50;   // اللي فوق البيت بيستخبّى في animRain (في الخروجات المطر في كل حتة برّه)
    const y = Math.random() * 25; p.set([x, y, z], i * 3); a.set([x, y, z, x + .05, y - .5, z], i * 6);
  }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#a8c8ff', transparent: true, opacity: .5 }));
  scene.add(lines);
  const cl = world.items.clothes;
  rain = { lines, a, p, n, flash: 0, next: 2 };
}
function stopRain() { if (!rain) return; scene.remove(rain.lines); rain = null; if (dimB) { dimB.near = FOG_NEAR; dimB.far = FOG_FAR; dim(dimK, 1); return; } scene.fog.near = FOG_NEAR; scene.fog.far = FOG_FAR; }
// المطر حسب الجو: رذاذ (نقط قليلة)، مطر، عاصفة (رعد وريح)، وكمان وقت حدث «لمّوا الغسيل»
function syncRain() {
  const w = weather.get(), ev = evNow && evNow.type === 'rain' && !evData.done;
  const lv = Math.max(w.lv || 0, ev ? (w.lv >= 2 ? w.lv : 3) : 0);
  if (lv && !rain) startRain();
  if (!lv && rain) stopRain();
  if (rain) { rain.lv = lv; rain.wind = w.wind || 0; }
}
function animRain(dt) {
  if (!rain) return;
  const a = rain.a;
  // النقطة اللي بتبان من الكاميرا فوق أرضية البيت (حتى لو هي برّه وعالية) بنخبيها، عشان البيت معمول من غير سقف
  const p = rain.p, C = camera.position, dry = place !== 'home' && dests[place] && dests[place].dry, IN = (x, z) => Math.abs(x) < 8.4 && Math.abs(z) < 6.4;
  const lv = rain.lv || 3, show = Math.floor(rain.n * (lv === 1 ? .3 : lv === 2 ? .7 : 1)), slant = .05 + Math.min(.5, (rain.wind || 0) / 90);
  for (let i = 0; i < rain.n; i++) {
    let y = p[i * 3 + 1] - (lv === 1 ? 12 : 22) * dt; if (y < 0) y += 25; p[i * 3 + 1] = y;
    const x = p[i * 3], z = p[i * 3 + 2];
    let hide = false;
    if (place === 'home' && cam3 && cam3.driving) hide = i >= show || IN(x, z);   // فيه سقف: المطر برّه بس، وبيبان من الشبابيك
    else if (dry) hide = i >= show || (x > dry[0] && z > dry[1] && x < dry[2] && z < dry[3]);   // السينما والمطعم وبيت الأهل: المطر برّه بس
    else if (place === 'home') {
      if (i >= show || y >= C.y - .2 || IN(x, z)) hide = true;
      else { const t = C.y / (C.y - y), gx = C.x + (x - C.x) * t, gz = C.z + (z - C.z) * t; hide = IN(gx, gz); }
    }
    const k = i * 6;
    if (hide) { a[k] = a[k + 3] = x; a[k + 2] = a[k + 5] = z; a[k + 1] = a[k + 4] = -60; }
    else { a[k] = x; a[k + 1] = y; a[k + 2] = z; a[k + 3] = x + slant; a[k + 4] = y - (lv === 1 ? .3 : .5); a[k + 5] = z; }
  }
  rain.lines.geometry.attributes.position.needsUpdate = true;
  if (place !== 'home') return;
  // الرعد والبرق في العاصفة بس
  if (lv === 3 && (rain.next -= dt) <= 0) { rain.next = 4 + Math.random() * 7; rain.flash = 1; sfx('thunder'); }
  if (rain.flash > 0) { rain.flash -= dt * 4; if (!dimK) hemi.intensity = 1.2 + rain.flash * 2; }   /* البرق مبينوّرش النفق تحت الأرض */ else if (lv >= 2) hemi.intensity = Math.min(hemi.intensity, .55);
  scene.fog.near = 12; scene.fog.far = lv === 1 ? 70 : 45;
}

// لمّ الغسيل: كان بيفضل واقف للأبد لأن 'laundry' ملهاش وقت (اتصلّح في نسخة 91)
const clothesWear = () => world.items.clothes?.obj?.userData.wear || [];
const clothesUp = () => clothesWear().some(m => m.visible);
function showClothes(on) { if (chores) return chores.showClothes(on); clothesWear().forEach(m => (m.visible = on)); }
function setClothes(on) { showClothes(on); net && net.setShared('clothes', on); }
// الغسالة خلصت: بيطلّع السبت وياخده بإيده للحبل وينشر (نسخة 213)
function washOut(item) {
  if (state.hold) return toast('إيدك مشغولة، خلّص اللي معاك الأول ✋');
  const s = item.spots[0]; walkTo(s.ax, s.az, () => {
    me.setPose('take', s); publish({ act: 'take', obj: 'washer' }); sfx('drawer', { at: { x: item.x, z: item.z } }); setTimeout(() => {
      if (me.mode !== 'take') return; if (chores.wash() !== 'done') return goIdle(); net.setShared('wash', { s: 'out', t: net.now(), c: 1 }); sfx('cloth2'); goIdle(); publish({ hold: 'lbasket' }); useItem(world.items.clothes, { id: 'hang' });
    }, 1100);
  }, { act: 'take', obj: 'washer' });
}
function gatherClothes(storm) {
  const it = world.items.clothes, s = it.spots[0];
  walkTo(s.ax, s.az, () => {
    me.setPose('laundry', s); me.tag.emo.textContent = '🧺'; publish({ act: 'laundry', obj: 'clothes' });
    cancelTimed();
    const w = clothesWear();
    // بنشيل الهدوم من على الحبل واحدة واحدة
    w.forEach((m, i) => setTimeout(() => { if (me.mode === 'laundry') { m.visible = false; sfx('blanket', { at: { x: it.x, z: it.z }, vol: .5 }); } }, 600 + i * 650));
    actTimer = setTimeout(() => {
      actTimer = null;
      if (me.mode !== 'laundry') return;
      setClothes(false);
      goIdle();
      if (storm) finishEvent({ coins: 35, xp: 30 }, 'لمّيتوا الغسيل قبل ما يتبل 🧺✅');
      else { reward({ xp: 5 }, 'لمّيت الغسيل الناشف 🧺✅'); }
    }, 600 + w.length * 650 + 300);
  });
}

// بيتنده من useItem للتنضيف
async function cleanDirt(i) {
  if (!evNow || evNow.type !== 'mom') return;
  await net.set(`evt/${evNow.slot}/c/${i}`, true);
  sfx('success'); world.removeItem('dirt' + i);
  const n = Object.keys({ ...(evData.c || {}), [i]: true }).length;
  if (n >= 6) finishEvent({ coins: 80, xp: 60, love: 4 }, 'الحماة مبسوطة منكم 😍 +80 ج');
}
function setPower(k, on) { if (k === 'bill') billCut = !!on; else brkCut = !!on; powerOut = billCut || brkCut; updateSky(); }   // الفاتورة، أو القاطع والعاصفة (power.js)
const setBillCut = on => setPower('bill', on);
function openGift() {
  const amt = 30 + Math.floor((evNow ? evNow.r() : Math.random()) * 70);
  sfx('gift'); flyEmoji(me, '🎁');
  finishEvent({ coins: amt, xp: 20, love: 2 }, `فتحتوا الهدية: ${amt} ج 🎉`);
}

/* ============ الخروجات ============ */
let tripUI = null, ballEnt = null, inhome = null;
function openTrips() {
  if (gate.no('trip')) return;
  MYG.g = profile.g;
  warmTrip();
  const p = partner();
  const html = (place !== 'home' ? `<button class="btn primary" id="tripHome">🏠 نروّح البيت</button><p></p>` : '') +
    `<p style="margin:0 2px 8px;color:var(--muted);font-weight:700">${owned.car ? 'بعربيتكم، ببلاش' : 'بعربية إيجار، لحد ما تشتروا عربيتكم'} · ${p ? `هتاخد ${esc(p.data.name)} معاك ❤️` : 'هتروح لوحدك'}</p>${babyApi ? (babyApi.atGran() ? `<div class="item" style="margin-bottom:10px"><span class="ic">👧</span><b>إيلين عند تيتة لحد ${new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit' }).format(new Date(babyApi.granTill()))}</b><button id="granBack">هاتوها</button></div>` : babyApi.outRow()) : ''}<div class="shop">` +
    Object.entries(PLACES).filter(([, v]) => !(K.fr && v.inl)).map(([k, v]) => `<div class="item"><span class="ic">${v.icon}</span><b>${v.name}</b><button data-go="${k}" ${place === k ? 'disabled' : ''}>${place === k ? 'إنتو هنا 📍' : owned.car ? 'يلا 🚗' : `${v.cost} ج`}</button></div>`).join('') + '</div>';
  openPanel('trip', '🚗 خروجة', html);
  $('tripKid')?.addEventListener('change', e => babyApi.outSet(e.target.checked));
  $('granBack')?.addEventListener('click', () => { babyApi.granBack(); openTrips(); });
  $('tripHome')?.addEventListener('click', () => { $('panel').classList.add('hide'); goHome(); });
  $('panelBody').querySelectorAll('[data-go]').forEach(b => b.onclick = () => askTrip(b.dataset.go));
}
// 🎁 تاخدوا إيه معاكم وانتو رايحين بيت الأهل؟
let tripGift = null;
const GIFTS = [['sweet', '🍰', 'كيلو بسبوسة وكنافة', 40], ['fruit', '🍊', 'طبق فاكهة', 25], ['choc', '🍫', 'علبة شوكولاتة', 60], ['', '🤲', 'نروح إيدينا فاضية', 0]];
function askGift(dest) {
  return new Promise(res => {
    tripOverlay(`<h3>${PLACES[dest].icon} ${PLACES[dest].name}</h3><p class="vs-sub">تاخدوا إيه معاكم؟ دي الأصول</p><div class="shop">${GIFTS.map(([k, ic, n, c], i) => `<div class="item"><span class="ic">${ic}</span><b>${n}</b><button data-gf="${i}">${c ? c + ' ج' : 'كده'}</button></div>`).join('')}</div><button class="btn" data-no style="margin-top:10px">إلغاء</button>`);
    tripUI.querySelector('[data-no]').onclick = () => { closeTripUI(); res(false); };
    tripUI.querySelectorAll('[data-gf]').forEach(b => b.onclick = async () => { const [k, , , c] = GIFTS[+b.dataset.gf]; sfx('click'); if (c && !await buyTreat(c)) return; tripGift = k || null; closeTripUI(); res(true); });
  });
}
async function payTrip(dest) {
  if (owned.car) return true;
  const c = PLACES[dest].cost;
  const r = await net.tx('eco', cur => { cur = cur || { coins: 0, xp: 0, love: 0 }; if ((cur.coins || 0) < c) return undefined; return { ...cur, coins: cur.coins - c }; });
  if (!r.committed) { toast(`محتاجين ${c} ج لإيجار العربية`); sfx('fail'); return false; }
  sfx('cash', { vol: .6 }); payAnim(c);
  return true;
}
// بيت الصحاب: الدعوة بتروح للكل، واللي يوافق بيركب (أربعة مع السواق، والسادس بيمشي وراهم بعربية تانية)
let outBy = null;
async function askTripF(dest) {
  const id = Math.random().toString(36).slice(2); outBy = id;
  net.set('outing', { id, dest, by: net.uid, byName: profile.name, bg: profile.g, g: 1, status: 'invite', t: net.now() });
  tripOverlay(`<h3>${PLACES[dest].icon}</h3><p class="vs-sub">مين جاي ${PLACES[dest].name}؟</p><div class="tr-who"></div><button class="btn primary" data-go disabled>يلا نتحرك</button><button class="btn" data-solo>${profile.g === 'f' ? 'روحي' : 'روح'} لوحدك</button><button class="btn" data-no>إلغاء</button>`);
  const q = k => tripUI.querySelector(k);
  q('[data-go]').onclick = () => goTripF(id); q('[data-solo]').onclick = async () => { outBy = null; net.set('outing', null); closeTripUI(); if (await payTrip(dest)) startTrip(dest); };
  q('[data-no]').onclick = () => { outBy = null; net.set('outing', null); closeTripUI(); };
  whoTrip({ by: net.uid, id });
}
function whoTrip(o) {
  const w = tripUI && tripUI.querySelector('.tr-who'); if (!w) return;
  const on = [...others].filter(([, m]) => m.data?.on), R = { ...(o.r || {}), [o.by]: 9 }, N = o.no || {}, n = on.filter(([u]) => R[u]).length;
  w.innerHTML = on.map(([u, m]) => `<div class="${R[u] ? 'y' : N[u] ? 'n' : ''}"><b>${esc(m.data.name)}</b><span>${R[u] ? (m.data.g === 'f' ? 'جاية' : 'جاي') : N[u] ? 'مش دلوقتي' : 'مستنيين الرد…'}</span></div>`).join('');
  const b = tripUI.querySelector('[data-go]'); if (b) b.disabled = !n;
  if (o.by !== net.uid || !on.length || !on.every(([u]) => R[u] || N[u])) return;
  if (n) setTimeout(() => goTripF(o.id), 900); else if (outBy === o.id) { outBy = null; net.set('outing', null); closeTripUI(); toast('محدش فاضي دلوقتي 😅', 2600); }
}
async function goTripF(id) {
  if (outBy !== id) return; outBy = null; let o = null; if (!await payTrip(lastOuting.dest)) { net.set('outing', null); return closeTripUI(); }   // الفلوس بتتدفع وقت ما تتحركوا بس
  const r = await net.tx('outing', c => { if (!c || c.id !== id || c.status !== 'invite') return undefined; o = { ...c, status: 'go' }; return o; });
  closeTripUI(); if (!r.committed || !o) return;
  startTrip(o.dest, true, { rs: Object.fromEntries(Object.entries(o.r || {}).filter(([, i]) => i < 5)) }); setTimeout(() => net.set('outing', null), 5000);
}
function onOutingF(o, prev) {
  if (o.status === 'invite') {
    if (o.by === net.uid) return whoTrip(o);
    if (net.now() - o.t > 90000) return;
    if (prev?.id !== o.id) {
      if (drive.active || rideInfo) return;
      warmTrip(); sfx('ding');
      tripOverlay(`<h3>${PLACES[o.dest].icon}</h3><p class="vs-sub"><b>${esc(o.byName)}</b> ${o.bg === 'f' ? 'رايحة' : 'رايح'} ${PLACES[o.dest].name}، تيجي؟ 🚗</p><div class="tr-who"></div><button class="btn primary" data-ok>يلا بينا 🔥</button><button class="btn" data-no>مش دلوقتي</button>`);
      const q = k => tripUI.querySelector(k), say = async yes => {
        const r = await net.tx('outing', c => { if (!c || c.id !== o.id || c.status !== 'invite') return undefined; const R = { ...(c.r || {}) }; if (yes) { if (!R[net.uid]) { const used = Object.values(R); R[net.uid] = [1, 2, 3, 4, 5].find(i => !used.includes(i)) || 6; } return { ...c, r: R }; } return { ...c, no: { ...(c.no || {}), [net.uid]: 1 } }; });
        if (!yes) return closeTripUI(); if (!r.committed) { closeTripUI(); return toast('مشيوا خلاص، ابعتلهم في الشات 😅', 2600); }
        ['[data-ok]', '[data-no]'].forEach(k => q(k) && q(k).remove());
      };
      q('[data-ok]').onclick = () => say(true); q('[data-no]').onclick = () => say(false);
    }
    whoTrip(o); return;
  }
  if (o.status === 'go' && prev?.id === o.id && prev.status === 'invite' && o.by !== net.uid) {
    closeTripUI(); const i = (o.r || {})[net.uid]; if (!i) return;
    if (i < 5) { waitRide(o.dest); setTimeout(() => { if (!drive.active && !rideInfo && place === 'home') waitRide(o.dest); }, 24000); } else { toast('العربية كملت، ماشي وراهم بعربية تانية 🚗', 3000); startTrip(o.dest, true, { rp: 'ride2' }); }
  }
}
async function askTrip(dest) {
  if (gate.no('trip')) return;
  $('panel').classList.add('hide');
  const p = partner();
  if (K.fr && p && !net.offline) return askTripF(dest);
  if (PLACES[dest].inl && place === dest) return;
  if (PLACES[dest].inl && guests && guests.momIn(PLACES[dest].inl === 'm' ? 'momM' : 'momF')) return toast('هي عندكم في البيت دلوقتي، اقعدوا معاها الأول', 3000);
  if (PLACES[dest].inl) { if (tripGift) toast("الهدية اللي جبتوها لسه معاكم", 2600); else if (!await askGift(dest)) return; }
  if (!await payTrip(dest)) return;
  if (p && !net.offline) {
    net.set('outing', { id: Math.random().toString(36).slice(2), dest, by: net.uid, byName: profile.name, to: p.uid, status: 'invite', t: net.now() });
    tripOverlay(`<h3>${PLACES[dest].icon}</h3><p class="vs-sub">مستني ${esc(p.data.name)} يوافق ييجي ${PLACES[dest].name}…</p><div class="spin dark"></div><button class="btn" data-solo>روح لوحدي</button><button class="btn" data-no>إلغاء</button>`);
    tripUI.querySelector('[data-solo]').onclick = () => { net.set('outing', null); closeTripUI(); startTrip(dest); };
    tripUI.querySelector('[data-no]').onclick = () => { net.set('outing', null); closeTripUI(); };
  } else startTrip(dest);
}
function tripOverlay(html) {
  if (!tripUI) { tripUI = document.createElement('div'); tripUI.className = 'vs'; document.body.appendChild(tripUI); }
  tripUI.innerHTML = `<div class="vs-card">${html}</div>`;
}
function closeTripUI() { tripUI && tripUI.remove(); tripUI = null; }
let lastOuting = null;
function onOuting(o) {
  MYG.g = profile.g;
  if (!o) { if (tripUI && lastOuting?.status === 'invite' && (lastOuting.to === net.uid || (lastOuting.g && lastOuting.by !== net.uid))) closeTripUI(); lastOuting = null; return; }
  const prev = lastOuting; lastOuting = o;
  if (o.g) return onOutingF(o, prev);
  if (o.status === 'invite' && o.to === net.uid && prev?.id !== o.id) {
    warmTrip();
    sfx('ding');
    tripOverlay(`<h3>${PLACES[o.dest].icon}</h3><p class="vs-sub"><b>${esc(o.byName)}</b> عاوز ياخدك ${PLACES[o.dest].name} 🚗💕</p><button class="btn primary" data-ok>يلا بينا 🔥</button><button class="btn" data-no>مش دلوقتي</button>`);
    tripUI.querySelector('[data-ok]').onclick = () => { net.update('outing', { status: 'go' }); closeTripUI(); waitRide(o.dest); };
    tripUI.querySelector('[data-no]').onclick = () => { net.set('outing', null); closeTripUI(); };
  }
  if (o.status === 'go' && o.by === net.uid && prev?.status !== 'go') { closeTripUI(); startTrip(o.dest, true, { two: 1 }); setTimeout(() => net.set('outing', null), 4000); }
}
// 🚗 المشوار العادي في js/trip.js (بيتحمّل أول ما تحتاجوه بس)، والسباق في js/drive.js
let raceD = null, trip = null, tripP = null;
const drive = { get active() { return !!(raceD?.active || trip?.active); }, update(dt, t) { (trip?.active ? trip : raceD).update(dt, t); }, get trip() { return trip; }, get race() { return raceD; } };
const rideChars = () => {
  const r = rideInfo; if (!r) return [me];
  if (K.fr) { const l = [r.driver === net.uid ? me : others.get(r.driver)?.char, null, null, null, null]; for (const [u, i] of Object.entries(r.rs || {})) if (i > 0 && i < 5) { const o = others.get(u); l[i] = u === net.uid ? me : o?.data?.on && o.data.place === 'road' ? o.char : null; } while (l.length > 2 && !l[l.length - 1]) l.pop(); return l; }
  const drv = r.driver === net.uid ? me : others.get(r.driver)?.char;
  const p = partner(); const pass = r.driver === net.uid ? (p && p.data.place === 'road' ? p.char : null) : me;
  return [drv, pass];
};
const blackEl = document.createElement('div'); blackEl.className = 'trfade'; document.body.appendChild(blackEl);
blackEl.innerHTML = '<i class="trspin"></i><b>لحظة واحدة…</b>';   // لو التجهيز طوّل بيبان إنها شغالة مش معلّقة (نسخة 164)
let blackT = 0;
const black = on => { if (!on && settling) { settling.then(() => black(false)); return Promise.resolve(); } blackEl.style.opacity = on ? 1 : 0; clearTimeout(blackT); if (on) blackT = setTimeout(() => blackEl.classList.add('slow'), 500); else blackEl.classList.remove('slow'); return new Promise(r => setTimeout(r, on ? 460 : 60)); };
// مين راكب معايا على الطريق (اللي في عربية تانية مبيبانش)
const onRoad = u => !K.fr || (raceInfo ? raceInfo.a === u || raceInfo.b === u : !!rideInfo && (rideInfo.driver === u || !!(rideInfo.rs || {})[u]));
function ensureTrip() { return tripMod().then(t => { t.build(); return t; }); }
// أول ما تفتحوا قايمة الخروجات بنجهّز العربيات واحدة واحدة، فالمشوار يبدأ أسرع (نسخة 164)
// قبل ما مكان جديد يبان: الموبايل بيجهّز ألوانه من غير ما اللعبة تقف (كانت بتتجهّز كلها في أول فريم فالشاشة تتجمّد)، والشاشة السودا بتستناه (نسخة 164)
var settling = null, holdDraw = 0;
function settle(max = 7000) {
  if (settling) return settling;
  holdDraw++;
  return settling = new Promise(done => {
    let over = false, held = true; const end = () => { if (over) return; over = true; settling = null; warm.cover(false); warm.wide(false); if (held) holdDraw = Math.max(0, holdDraw - 1); held = false; done(); };
    setTimeout(end, max);
    warm.cover(true); warm.ready({ max }).then(() => { if (held) holdDraw = Math.max(0, holdDraw - 1); held = false; if (over) return; warm.wide(true); return drawn(); })   /* خلص وقته؟ منسيبش كل البيت بيترسم على طول (نسخة 230) */.catch(() => { }).then(end);
  });
}
let warmed = false;
function warmTrip() { if (warmed) return; warmed = true; tripMod().then(() => trip.warm && trip.warm()).catch(() => { warmed = false; }); }
function tripMod() {
  return tripP ||= import('./trip.js?v=265').then(m => {
    trip = m.initTrip({ spot: lights.spot,
      scene, camera, controls, net, renderer, sfx, loopOn, loopOff, toast, engine: carEngine, loadGLB, sun, hemi, moon, resize, isMobile,
      isNight: () => isNight, sunDir: () => sunDir, me: () => me, seatChars: rideChars, gfxHigh: () => gfx.isHigh(), pay: buyTreat,
      withPartner: () => !net.offline && !!partner(), rain: () => (weather ? weather.get().lv || 0 : 0), dry: () => stopRain(), FOG: [FOG_NEAR, FOG_FAR], wetSky: (v, now) => { if (v !== tripWet || now) { tripWet = v; updateSky(); } }, fade: async f => { await black(true); f(); black(false); }, onArrive: tripDone,
    });
    return trip;
  }).catch(e => { console.warn('trip', e); tripP = null; throw e; });
}
// وصلتوا: لو فيه مخالفات بتتخصم من مكافأة المشوار، ومفيش أي فلوس بتتاخد منكم
function tripDone(res) {
  const own = !res.rental; rideInfo = null; document.body.classList.remove('intrip');
  if (res.fuel != null && own && (res.driver ?? true)) net.set('car/fuel', Math.round(res.fuel));
  if (res.quit) { enterPlace('home'); return; }
  enterPlace(res.dest); if (!res.driver) return;
  if (res.skipped) { reward({ xp: 10 }); return; }
  const got = Math.max(5, 25 - res.crashes * 4 - res.viol * 3);
  reward({ coins: got, xp: 30 });
  if (!res.crashes && !res.viol) { toast(res.clean ? `سواقة نضيفة وركنة مظبوطة +${got} ج` : `سواقة نضيفة من غير ولا غلطة +${got} ج`, 3500); return; }
  const L = [['كسر إشارة', res.red, 3], ['سرعة زيادة', res.speed, 3], ['عكس الاتجاه', res.wrong, 3], ['ماخدتش بالك من حد بيعدّي', res.ped, 3], ['مشيت على الرصيف', res.walk, 3], ['خبطات', res.crashes, 4]].filter(a => a[1]);
  setTimeout(() => modal(`<h3 style="margin:0 0 10px">المشوار خلص</h3><div class="ticket">${L.map(([n, k, c]) => `<div><span>${n} × ${k}</span><span>- ${k * c} ج</span></div>`).join('')}<div style="border:0;padding-top:8px"><b>مكافأة السواقة</b><b>${got} ج</b></div></div><button class="btn primary" style="margin-top:12px" onclick="document.getElementById('modal').classList.add('hide')">تمام</button>`), 900);
}
function ensureDrive() {
  if (raceD) return raceD;
  raceD = initDrive({
    scene, camera, controls, net, world, loadProp, toast, sfx, loopOn, loopOff, engine: carEngine, trip: () => trip, isMobile, rain: () => (weather ? weather.get().lv || 0 : 0), dry: () => stopRain(), FOG: [FOG_NEAR, FOG_FAR], hemi, wetSky: v => { if (v !== tripWet) { tripWet = v; updateSky(); } }, px: () => renderer.domElement.height,
    rivalChar: () => { const p = raceInfo && raceInfo.b !== 'bot' && (K.fr ? mateBy(raceInfo.a === net.uid ? raceInfo.b : raceInfo.a) : partner()); return p && p.data.place === 'road' ? p.char : null; },
    seatChars: rideChars,
    onArrive: res => {
      rideInfo = null;
      if (res.race) { raceInfo = null; enterPlace('home'); raceResult(res); return; }
      enterPlace('home');
    },
  });
  return raceD;
}
let rideInfo = null, raceInfo = null;
// خبطات العربية بتبان عليها وهي راكنة في البيت كمان
let garSeen = 0; const garage = initGarage({ camera, controls, sfx, car: () => world.myCar, coins: () => eco.coins, pay: c => buyTreat(c), near: () => place === 'home', light: v => { if (!v) updateSky(); else if (hemi.intensity < 1) hemi.intensity = 1; }, save: (o, k) => { net.set('car/gar', o); if (net.offline) garage.set(o); sfx(k === 'c' ? 'spray' : k === 'r' ? 'latch' : 'engine'); } }); world.lookCar = () => applyLook(world.myCar, garage.look);
let carDmg = ''; world.dressCar = () => { const c = world.myCar; if (!c || (!c.kit && !carDmg)) return; import('./cardmg.js?v=265').then(m => { c.kit ||= m.dressCar(c); c.kit.set(m.parse(carDmg)); }).catch(() => { }); };
/* ============ 🏎️ سباق العربيات ============ */
function startRace() {
  if (place !== 'home') { toast('ارجع البيت الأول 🏠'); return; }
  const p = partnerHere();
  if (!p) { goRace({ id: Date.now(), a: net.uid || 'me', b: 'bot', go: net.now() + 4500, seed: (Math.random() * 1e6) | 0 }); return; }
  net.set('race', { id: Date.now(), a: net.uid, an: profile.name, b: p.uid, status: 'invite', seed: (Math.random() * 1e6) | 0, t: net.now() });
  net.set('race/win', null);
  toast(`مستني ${p.data.name} يقبل التحدي… 🏎️`, 3000);
}
function onRace(v) {
  if (!v || raceInfo) return;
  if (v.status === 'invite' && v.b === net.uid && net.now() - v.t < 30000) {
    modal(`<div style="text-align:center"><div style="font-size:60px">🏎️</div><h3 style="margin:4px 0">${esc(v.an)} بيتحداك في سباق عربيات!</h3><p style="color:var(--muted)">اللي يوصل خط النهاية الأول يكسب 🏁</p><button class="btn primary" id="rcYes">يلا نتسابق 😈</button><button class="btn" id="rcNo" style="margin-top:8px">مش دلوقتي</button></div>`);
    $('rcYes').onclick = () => { $('modal').classList.add('hide'); net.update('race', { status: 'go', go: net.now() + 5000 }); };
    $('rcNo').onclick = () => { $('modal').classList.add('hide'); net.set('race', null); };
  }
  if (v.status === 'go' && (v.a === net.uid || v.b === net.uid) && net.now() < v.go + 3000) goRace(v);
}
async function goRace(v) {
  if (raceInfo || drive.active) return;
  raceInfo = v; try { await tripMod(); } catch { raceInfo = null; return; } cancelTimed(); followHand = false; me.clearPose(); me.mode = 'idle'; me.path = [];
  lift && lift.abort(); leavePlace(); place = 'road';
  world.root.visible = false; Object.values(dests).forEach(d => (d.group.visible = false));
  if (catApi) catApi.setVisible(false); if (dogApi) dogApi.setVisible(false);
  babyApi && babyApi.setVisible && babyApi.setVisible(false);
  $('hud').classList.add('hide'); $('banner').classList.add('hide'); $('modal').classList.add('hide');
  updateSky(); publish({ act: null, obj: null });
  const iA = v.a === (net.uid || 'me');
  ensureDrive().start({ dest: 'race', name: 'خط النهاية', icon: '🏁', driver: true, seed: v.seed, t0: v.go, look: garage.look, race: { rival: v.b === 'bot' ? 'bot' : (iA ? v.b : v.a), lane: iA ? 0 : 1, go: v.go } });
  raceD.setNight(isNight);
}
function raceResult(res) {
  const won = res.winner === (net.uid || 'me');
  if (won) { sfx('win'); reward({ coins: 60, xp: 40, love: 2 }); } else sfx('fail');
  modal(`<div style="text-align:center"><div style="font-size:64px">${won ? '🏆' : '🥈'}</div><h3 style="margin:4px 0">${won ? 'كسبت السباق!! 🏁' : 'المرة دي خسرت 😅'}</h3>${won ? '<p style="font-weight:800">+60 ج</p>' : '<p style="color:var(--muted)">اطلب ثأر 😈</p>'}<button class="btn primary" id="rcAgain">سباق تاني 🔁</button></div>`);
  $('rcAgain').onclick = () => { $('modal').classList.add('hide'); startRace(); };
  if (raceInfo?.a === net.uid) setTimeout(() => net.set('race', null), 2000);
}
async function startTrip(dest, isDriver = true, opt = {}) {
  if (rideInfo || drive.active) return;
  cancelTimed(); followHand = false; me.clearPose(); me.mode = 'idle'; me.path = [];
  await black(true); ensureVenue(dest).catch(() => { });
  try { await ensureTrip(); } catch { black(false); toast('مقدرناش نجهّز العربية، جرّب تاني'); return; }
  const fuel = await new Promise(r => { let u = null, d = 0; u = net.on('car/fuel', v => { if (d) return; d = 1; r(v); setTimeout(() => u && u(), 0); }); setTimeout(() => { if (!d) { d = 1; r(null); u && u(); } }, 1500); });
  rideInfo = { driver: net.uid, dest, seed: (Math.random() * 1e6) | 0, t0: net.now(), fuel: opt.rp ? 80 : fuel ?? 80, rental: !owned.car || !!opt.rp, ...(opt.rs ? { rs: opt.rs } : {}) };
  await net.set(opt.rp || 'ride', { ...rideInfo, arrived: false }); if (opt.rp) rideInfo.rp = opt.rp;
  babyApi && babyApi.goOut(!opt.two);
  beginDrive();
}
function beginDrive() {
  const r = rideInfo; if (!r) return;
  lift && lift.abort(); leavePlace(); place = 'road';
  world.root.visible = false; Object.values(dests).forEach(d => (d.group.visible = false));
  if (catApi) catApi.setVisible(false); if (dogApi) dogApi.setVisible(false);
  babyApi && babyApi.setVisible && babyApi.setVisible(false);
  $('hud').classList.add('hide'); $('banner').classList.add('hide');
  updateSky();
  publish({ act: null, obj: null });
  const P = PLACES[r.dest]; document.body.classList.add('intrip'); me.root.visible = true;
  trip.start({ dest: r.dest, name: P.name, driver: r.driver === net.uid, seed: r.seed, t0: r.t0, fuel: r.fuel, rental: r.rental, rp: r.rp, color: r.rental ? '#c9ccd0' : '#8f1d22', look: r.rental ? null : garage.look });
  settle();
  black(false);
}
async function waitRide(dest) {
  await black(true); ensureVenue(dest).catch(() => { }); try { await ensureTrip(); } catch (e) { console.warn("waitRide", e); black(false); return; }
  let un = null; setTimeout(() => { if (!drive.active) { black(false); un && un(); } }, 20000);
  un = net.on('ride', v => {
    if (!v || v.dest !== dest || v.arrived || net.now() - v.t0 > 120000 || rideInfo) return;
    rideInfo = { driver: v.driver, dest: v.dest, seed: v.seed, t0: v.t0, fuel: v.fuel, rental: v.rental, rs: v.rs || null };
    if (K.fr && !(v.rs || {})[net.uid]) { rideInfo = null; return; }
    setTimeout(() => un && un(), 0);
    beginDrive();
  });
}
// 🎟️ أماكن الخروجات الجديدة (نسخة 156): كل مكان بيتحمّل لوحده وانتو في الطريق
const VENUES = { cinema: () => import('./cinema.js?v=265'), fair: () => import('./fair.js?v=265'), beach: () => import('./beach.js?v=265'), food: () => import('./rest.js?v=265'), inm: () => import('./inlaw.js?v=265'), inf: () => import('./inlawf.js?v=265') }, venueP = {};
function ensureVenue(p) {
  if (!VENUES[p] || dests[p]) return Promise.resolve();
  return venueP[p] ||= VENUES[p]().then(m => { dests[p] = m.build(venueCtx); }).catch(e => { console.warn('venue', e); venueP[p] = null; throw e; });
}
const venueCtx = { ai: () => aiTalk,
  tp: () => !!cam3 && cam3.wants(), look: (x, z) => lookAtSpot(x, z),   // كاميرا الكتف شغالة
  scene, camera, controls, canvas, isMobile, loadGLB, toast, sfx, modal, reward, resize: () => { venRest = true; resize(); }, renderer, dim: k => dim(k), shoot: cam => { freshBones(); scene.matrixWorldAutoUpdate = true; if (batch) { scene.updateMatrixWorld(true); batch.update(0); } renderer.render(scene, cam); }, settling: () => !!settling, pool: lights.pool.slice(0, lights.lamps), get net() { return net; }, me: () => me, partnerHere: () => partnerHere(),
  withPartner: () => !net.offline && !!partner(), walkTo: (...a) => walkTo(...a), publish: o => publish(o), goIdle: () => goIdle(), pay: c => buyTreat(c), sfxOn: () => isSfx(),
  mates: () => matesHere(), mateBy, fr: () => K.fr, myName: () => profile.name,
  freeSpot: id => { if (K.fr) { const it = itemsOf(place)[id], T = new Set(matesHere().filter(m => m.data.obj === id).map(m => m.data.sp || 0)), n = it ? it.spots.length : 2; for (let i = 0; i < n; i++) if (!T.has(i)) return i; return -1; } const p = partnerHere(); return p && p.data.obj === id ? ((p.data.sp || 0) === 0 ? 1 : 0) : profile.g === 'f' ? 1 : 0; },
  chars: () => [me, ...[...others.values()].filter(o => o.data?.on && o.data.place === place).map(o => o.char)].filter(c => c && c.model), uidOf: c => [...others.entries()].find(([, o]) => o.char === c)?.[0],
  input: () => { let x = joy.x, y = joy.y; if (keys.KeyW || keys.ArrowUp) y = -1; if (keys.KeyS || keys.ArrowDown) y = 1; if (keys.KeyA || keys.ArrowLeft) x = -1; if (keys.KeyD || keys.ArrowRight) x = 1; return { x, y }; },
  busy: v => { busy = v; }, fill: () => cutLight, black: on => black(on), dataOf: u => others.get(u)?.data, isNight: () => isNight, loopOn, loopOff,
  cloud: () => (weather ? weather.get().cloud || 0 : 0), sky: h => { if (skyOv === h) return; skyOv = h; updateSky(); }, hour: () => cairoHour(), sun, treat: (it, c, l, t) => treatAt(it, '', c, l, t), event: (u, e) => net.event(u, e),
  myObj: () => state.obj, mySp: () => state.sp || 0, fed: n => kitchen && kitchen.ateSnack(n), coins: () => eco?.coins || 0, Character, meal: (c, i, o) => outing && outing.order(c, i, o),
  // بيوت الأهل (نسخة 187)
  myG: () => profile.g, people: () => [{ uid: net.uid, name: profile.name, g: profile.g }, ...[...others.entries()].map(([u, o]) => ({ uid: u, name: o.data?.name, g: o.data?.g }))].filter(p => p.name), esc, makeTag, screenOf, bubble: (c, x) => bubble(c, x), holdProp: (c, h) => kitchen && kitchen.holdProp(c, h), home: () => goHome(),
  kidBig: () => !!(babyApi && babyApi.kidMonths() >= 40), kid: () => !!(babyApi && babyApi.outWith()), kidStay: () => babyApi ? babyApi.atGran() : null, kidLeave: w => babyApi && babyApi.toGran(w), kidTake: () => babyApi && babyApi.fromGran(), takeGift: () => { const g = tripGift; tripGift = null; return g; },
  resync: () => others.forEach(o => { if (o.data?.on && o.data.place === place) applyRemote(o, o.data); }),
  light: o => { sun.intensity = o.sun || 0; if (o.sunP) { sun.position.set(...o.sunP); sun.color.set(o.sunC); } moon.intensity = 0; hemi.intensity = o.hemi; hemi.color.set(o.hemiC); hemi.groundColor.set(o.ground); scene.environmentIntensity = o.env; scene.background = venueBg.set(o.bg); scene.fog.color.copy(venueBg); },
};
const venueBg = new THREE.Color(), hemiG0 = hemi.groundColor.clone();
let placeY = 0;
// لما تسيبوا مكان (روّح، أو ركبتوا العربية منه على مكان تاني): المكان لازم يقفل وراكم، وإلا لبس البحر يفضل عليكم في الملاهي (نسخة 164)
function leavePlace() { if (!dests[place]?.leave) return; dests[place].leave(); dim(0); hemi.groundColor.copy(hemiG0); placeY = 0; [me, ...[...others.values()].map(o => o.char)].forEach(c => { if (c) { c.floorY = 0; } }); }
function enterPlace(p) {
  if (VENUES[p] && !dests[p]) { black(true); ensureVenue(p).then(() => { enterPlace(p); black(false); }, () => { black(false); toast('المكان مفتحش من ضعف النت، جرّب تاني', 3500); enterPlace('home'); }); return; }
  lift && lift.abort(); leavePlace(); place = p;
  $('hud').classList.remove('hide'); sheets('chat');
  world.root.visible = p === 'home'; if (world.aoGroup) world.aoGroup.visible = p === 'home';
  Object.entries(dests).forEach(([k, d]) => (d.group.visible = k === p));
  grid = p === 'home' ? homeGrid : dests[p].grid;
  const sp = p === 'home' ? [-4, 13.5] : dests[p].spawn;
  me.clearPose(); me.path = []; { const i = K.fr ? K.api.slotOf(net.uid) : 0, q = K.fr ? [(i % 2 ? 1 : -1) * (.5 + (i >> 1) * .85), (i >> 1) * .35] : [profile.g === 'f' ? .6 : -.6, 0]; let x = sp[0] + q[0], z = sp[1] + q[1]; if (K.fr && !grid.freeAt(x, z)) [x, z] = grid.nearestFree(x, z, 2) || sp; me.place(x, z, Math.PI); } me.mode = 'idle'; me.tag.emo.textContent = '';
  if (catApi) catApi.setVisible(p === 'home'); if (dogApi) dogApi.setVisible(p === 'home');
  babyApi && babyApi.setVisible && babyApi.setVisible(p === 'home');
  $('btnHome').classList.toggle('hide', p === 'home'); if (cam3) { camUI(); cam3.snap(); }
  $('banner').classList.add('hide');
  controls.target.set(me.pos.x, 0, me.pos.z); camera.position.set(me.pos.x + 4, 9, me.pos.z + 9); if (dests[p]?.enter) camera.position.set(me.pos.x + .8, dests[p].ent ? dests[p].ent[0] : dests[p].indoor ? 3.5 : 2.3, me.pos.z + (dests[p].ent ? dests[p].ent[1] : dests[p].indoor ? 6.2 : 7.2));
  updateSky(); gfx.sky.visible = !dests[p]?.indoor; stars.visible = !dests[p]?.indoor; dests[p]?.enter && dests[p].enter();
  if (p !== 'home') { black(true); settle().then(() => black(false)); }
  others.forEach(o => { o.seq = -1; o.warp = 1; });   // حبيبك بيظهر في مكانه في المكان الجديد، مش ماشي له من مكانه القديم (نسخة 165)
  publish({ act: null, obj: null });
  if (p !== 'home') {
    sfx('party');
    const with2 = partnerHere();
    toast(`${PLACES[p].icon} وصلتوا ${PLACES[p].name}!`, 3000);
    reward({ xp: 30, love: 4 });
    if (with2 || net.offline) story && story.flag('trip');
    net.tx('album/trip_' + p, cur => cur ? undefined : { text: `أول خروجة ${PLACES[p].name} ${PLACES[p].icon}`, t: net.now() }).then(r => r.committed && toast('📸 اتضافت للألبوم', 2500));
  } else { toast('🏠 رجعتوا البيت', 2000); freePlaces(); }
  story && story.onPlace();
}
function goHome() { enterPlace('home'); }
// 🌑 ليلة الرعب (نسخة 210): نفس البيت بس مكان تاني في الحسابات، فكل حاجة في البيت (الضيوف، دادة سعاد، القطة، الأحداث) بتستنى زي ما بتستنى وانتو في خروجة
let night = null, nightPos = null;
function nightIn(D) {
  lift && lift.abort(); cancelTimed(); hideMenu(); followHand = false; chasing = false; goIdle(false); me.path = []; me.onArrive = null;
  nightPos = [me.pos.x, me.pos.z, me.yaw]; dests.night = D; place = 'night'; grid = D.grid; document.body.classList.add('night'); sheets(); $('banner').classList.add('hide'); $('toast').classList.add('hide'); $('modal').classList.add('hide');
  if (catApi) catApi.setVisible(false); if (dogApi) dogApi.setVisible(false); babyApi && babyApi.setVisible && babyApi.setVisible(false); if (world.aoGroup) world.aoGroup.visible = false;
  nightTV = world.tv.on; if (nightTV) setTV(false); if (rain) stopRain();
  others.forEach(o => { o.seq = -1; o.warp = 1; o.char.root.visible = false; o.tag.el.classList.add('hide'); }); me.place(D.spawn[0], D.spawn[1], D.spawn[2]);
  freeWalls(true); updateSky(); publish({ act: null, obj: null, face: null, hand: null });
}
let nightTV = false;
const freeWalls = on => { for (let i = 0; i < 40; i++) updateWalls(world, camera, .2, on); };
function nightOut() {
  if (place !== 'night') return; place = 'home'; grid = homeGrid; document.body.classList.remove('night'); delete dests.night;
  if (catApi) catApi.setVisible(true); if (dogApi) dogApi.setVisible(true); babyApi && babyApi.setVisible && babyApi.setVisible(true); if (world.aoGroup) world.aoGroup.visible = true;
  if (nightTV && shared.tv) setTV(true); const q = nightPos || [-4, 3, 0], f = homeGrid.freeAt(q[0], q[1]) ? q : homeGrid.nearestFree(q[0], q[1]) || [-4, 3];
  me.clearPose(); me.path = []; me.mode = 'idle'; me.root.visible = true; me.place(f[0], f[1], q[2] || 0); busy = false;
  others.forEach(o => { o.seq = -1; o.warp = 1; o.plWas = undefined; }); sun.shadow.map && (renderer.shadowMap.needsUpdate = true); hemi.groundColor.copy(hemiG0); updateSky(); skyT = 0; resize();
  publish({ act: null, obj: null, face: null }); others.forEach((o, u) => { const d = o.data, here = d?.on && (d.place || 'home') === 'home'; o.char.root.visible = !!here; o.tag.el.classList.toggle('hide', !here); if (here) { o.seq = d.seq; applyRemote(o, d); } else if (d && !d.on) sleepAway(o, u); });
}
function nightCtx() {
  return {
    THREE, scene, camera, controls, canvas, renderer, sun, hemi, moon, world, lights, isMobile, Character, OUTFITS, GAR: NIGHT_GAR, makeMirror: nvMirror, screenTarget, screenMat, baby: () => babyApi && babyApi.info, hungerMul: () => (hungerApi ? hungerApi.mul() : 1), VLight: NVLight, makeFlash, store, $, toast, sfx, modal, loopOn, loopOff, loopSet, set3D, addSounds, preSounds, reward, loadGLB, resize, voice: () => voiceApi,
    ears: { audioCtx, dbg: audioDbg, liveMode, live: () => liveApi },
    get net() { return net; }, me: () => me, partner: () => partner(), others: () => others, inGame: () => inGame, place: () => place, myName: () => profile.name, myG: () => profile.g, doors: () => doors, input: () => venueCtx.input(), keys: () => keys,
    busy: v => { busy = v; }, publish: o => publish(o), goIdle: () => goIdle(), setShine: k => gfx.setShine(k), slow: () => lag30 || shadowOff, esc, unread: () => unread, openChat: () => $('btnChat').click(),
    cover: (on, t, q) => { if (on) blackEl.classList.toggle('mute', !!q); return black(on); }, dark: on => { forceDark = on; updateSky(); }, hour: cairoHour, test: params.has('local'), settle: () => settle(), into: D => nightIn(D), home: () => nightOut(),
    // ينفع نبدأ دلوقتي؟ لو لأ بترجع السبب
    why: () => {
      const f = profile.g === 'f', ev = evNow && !evData.done && evNow.type;
      if (gate.off('night')) return 'ليلة الرعب مقفولة دلوقتي، وهترجع قريب';
      if (!inGame || drive.active || place !== 'home') return place === 'night' ? 'إنت جوه الليلة فعلًا' : 'ليلة الرعب في البيت بس، ارجعوا البيت الأول 🏠';
      if (fireApi && fireApi.on()) return 'في حريقة! اطفوها الأول'; if ((thief && thief.active()) || ev === 'thief') return 'في حرامي في البيت! خلصوا منه الأول';
      if (guests && guests.info() && ['ring', 'in', 'leave'].includes(guests.info().st)) return 'عندكم ضيوف، استنوا لما يمشوا'; if (fun && (fun.horror || (fun.hs && fun.hs.busy))) return 'في لعبة شغالة، خلصوها الأول';
      if (kitchen && kitchen.potOn()) return 'في حلة على النار، خلصوا الطبخ الأول'; if (lift && lift.on) return f ? 'انزلي الأول' : 'نزّلها الأول';
      if (me.carry || (babyApi && babyApi.info && babyApi.info.holder === net.uid)) return `${f ? 'حطي' : 'حط'} ${esc((babyApi && babyApi.info && babyApi.info.name) || 'النونة')} في السرير الأول`; if (lifeApi && lifeApi.atWorkOf && lifeApi.atWorkOf(net.uid)) return 'إنت في الشغل دلوقتي';
      if (build && build.active) return 'اقفلوا تعديل البيت الأول'; if (me._bathDr || state.bath || (toiletApi && toiletApi.busy())) return `${f ? 'خلصي' : 'خلص'} الحمام الأول`; if (busy || garage.on || (story && story.busy && story.busy())) return `${f ? 'خلصي' : 'خلص'} اللي في إيدك الأول`;
      return '';
    },
  };
}
// رجعتوا البيت: صور وأشكال الخروجة والشوارع بتتشال من ذاكرة كارت الشاشة (بترجع لوحدها لو روحتوا تاني)، عشان الآيفون ميقفلش الصفحة (نسخة 164)
let freeT = 0;
function freePlaces() {
  clearTimeout(freeT);
  freeT = setTimeout(() => {
    if (place !== 'home' || drive.active) return;
    const keep = new Set(), T = new Set(), G = new Set();
    const each = (root, f) => root.traverse(o => { if (o.geometry) f(o.geometry); [].concat(o.material || []).forEach(m => { for (const k in m) { const t = m[k]; if (t && t.isTexture) f(t); } }); });
    scene.children.forEach(c => { if (c.visible) each(c, x => keep.add(x)); }); each(world.root, x => keep.add(x)); [me, ...[...others.values()].map(o => o.char)].forEach(c => c && c.root && each(c.root, x => keep.add(x)));
    const roots = [...Object.values(dests).map(d => d.group), ...(trip && trip.groups ? trip.groups() : [])];
    roots.forEach(r => r && !r.visible && each(r, x => (x.isTexture ? T : G).add(x)));
    [...T, ...G].forEach(x => { if (!keep.has(x)) x.dispose(); });
  }, 4000);
}
// الشغل (نسخة 142): وهو في الشغل مش في البيت. الشاشة بيغطيها كارت الشغل (work.js)
function setWorkPlace(p) {
  lift && lift.abort();
  leavePlace();
  place = p === 'work' ? 'work' : 'home';
  me.root.visible = place !== 'work'; me.tag.el.classList.toggle('hide', place === 'work');
  $('joy').classList.toggle('hide', place === 'work');
  if (place === 'work') { cancelTimed(); me.clearPose(); me.path = []; me.mode = 'idle'; }
  others.forEach(o => { const vis = place !== 'work' && (!o.data?.on ? !o._atWork : (o.data.place || 'home') === place); o.char.root.visible = vis; o.tag.el.classList.toggle('hide', !vis); o.seq = -1; });
  publish({ act: null, obj: null, face: null });
}
async function buyTreat(cost) {
  const r = await net.tx('eco', cur => { cur = cur || { coins: 0, xp: 0, love: 0 }; if ((cur.coins || 0) < cost) return undefined; return { ...cur, coins: cur.coins - cost }; });
  if (!r.committed) { toast('الفلوس مش مكفية 😅'); sfx('fail'); } else payAnim(cost);
  return r.committed;
}
function treatAt(item, emoji, cost, love, txt) {
  if (dests[place]?.enter) emoji = '';   // الأماكن الجديدة من غير إيموجي طاير
  const s = item.spots[0];
  walkTo(s.ax, s.az, async () => {
    if (!await buyTreat(cost)) return;
    me.setPose('eat', s); me.tag.emo.textContent = emoji; publish({ act: 'eat', obj: item.id });
    sfx('cash', { vol: .6 }); emoji && flyEmoji(me, emoji);
    startTimed('eat', () => reward({ xp: 10, love }, txt || (emoji ? `${emoji} يمّي!` : 'بالهنا والشفا')));
  });
}
const DEST_ACTS = {
  icecream: it => treatAt(it, '🍦', 10, 2),
  popcorn: it => treatAt(it, '🍿', 10, 2),
  candy: it => treatAt(it, '🍭', 10, 2),
  photo: it => {
    const s = it.spots[0];
    walkTo(s.ax, s.az, () => {
      me.face(it.x, it.z + 3); me.act('wave'); publish({ act: 'wave' });
      const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:80;transition:opacity .6s'; document.body.appendChild(f);
      sfx('click'); requestAnimationFrame(() => { f.style.opacity = '0'; }); setTimeout(() => f.remove(), 700);
      const key = `photo_${place}_${today()}`;
      net.tx('album/' + key, cur => cur ? undefined : { text: `صورة حلوة في ${PLACES[place].name} 📸${partnerHere() ? ' مع بعض 💕' : ''}`, t: net.now() })
        .then(r => { if (r.committed) { reward({ xp: 15, love: 3 }, '📸 اتحفظت في الألبوم'); } else toast('📸 اتصورتوا! (صورة النهاردة متسجلة)'); });
      startTimed('wave');
    });
  },
  kick: it => {
    const b = dests.beach.ball;
    const dx = me.pos.x - b.x, dz = me.pos.z - b.z, L = Math.hypot(dx, dz) || 1;
    walkTo(b.x + dx / L * .6, b.z + dz / L * .6, () => {
      me.face(b.x, b.z);
      const kx = (b.x - me.pos.x), kz = (b.z - me.pos.z), K = Math.hypot(kx, kz) || 1;
      b.vx = kx / K * 7; b.vz = kz / K * 7; b.vy = 4; sfx('pop'); me.act('kick'); publish({ act: 'kick', obj: null, face: [b.x, b.z] }); startTimed('kick');
      reward({ xp: 3 });
    });
  },
};
function updateTrip(dt, t) {
  if (place === 'beach') {
    const b = dests.beach.ball;
    b.vy -= 12 * dt; b.y += b.vy * dt; if (b.y < .25) { b.y = .25; b.vy = Math.abs(b.vy) > 1 ? -b.vy * .5 : 0; }
    const nx = b.x + b.vx * dt, nz = b.z + b.vz * dt;
    if (nx < -12 || nx > 12) b.vx *= -.7; else b.x = nx;
    if (nz < .8 || nz > 10.5) b.vz *= -.7; else b.z = nz;
    const fr = b.y <= .26 ? 2.5 : .3; b.vx -= b.vx * fr * dt; b.vz -= b.vz * fr * dt;
    b.m.position.set(b.x, b.y, b.z); b.m.rotation.x += b.vz * dt * 2; b.m.rotation.z -= b.vx * dt * 2;
    const it = dests.beach.items.b_ball; it.x = b.x; it.z = b.z;
  }
}

/* ============ التلفزيون ============ */
let tvT = 0;
function setTV(on) {
  if (gate.off('tv')) on = false;
  if (on && thief && thief.tvGone()) { on = false; toast('التلفزيون اتسرق 😢 اشتروا واحد جديد من مكانه أو من المحل'); }
  const was = world.tv.on;
  world.tv.on = on;
  if (tvApi && was !== !!on) tvApi.onOff(!!on);
  const m = world.tv.mat;
  if (on) { m.map = world.tv.scr.texture; m.color.set('#ffffff'); } else { m.map = null; m.color.set('#0a0a0a'); }
  m.needsUpdate = true;
}
function drawTV(t) {
  if (ps && ps.live()) return;   // الشاشة بيرسمها الماتش نفسه (hub.js)
  if (tvApi && tvApi.draw(t, world.tv.scr)) return;
  const { ctx: g, canvas: c, texture } = world.tv.scr, W = c.width, Hh = c.height;
  const sc = Math.floor(t / 6) % 3;
  if (sc === 0) {
    const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#5ec8ff'); gr.addColorStop(1, '#c9f0ff'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(200, 34, 20, 0, 7); g.fill();
    g.fillStyle = '#4caf50'; g.fillRect(0, 110, W, 34);
    const x = (t * 60) % (W + 60) - 30; g.fillStyle = '#e2574c'; g.fillRect(x, 86, 40, 24); g.fillStyle = '#222'; g.beginPath(); g.arc(x + 9, 112, 6, 0, 7); g.arc(x + 31, 112, 6, 0, 7); g.fill();
  } else if (sc === 1) {
    g.fillStyle = '#2e8b3a'; g.fillRect(0, 0, W, Hh);
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(8, 8, W - 16, Hh - 16); g.beginPath(); g.moveTo(W / 2, 8); g.lineTo(W / 2, Hh - 8); g.stroke(); g.beginPath(); g.arc(W / 2, Hh / 2, 18, 0, 7); g.stroke();
    const bx = W / 2 + Math.sin(t * 1.3) * 90, by = Hh / 2 + Math.cos(t * 1.9) * 40;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 4, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(8, 8, 60, 16); g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.fillText('1 - 0', 20, 20);
  } else {
    g.fillStyle = '#1b1030'; g.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 16; i++) { const h = (Math.sin(t * 5 + i * .7) + 1) * 30 + 6; g.fillStyle = `hsl(${(i * 22 + t * 40) % 360},80%,60%)`; g.fillRect(10 + i * 15, Hh - 12 - h, 10, h); }
  }
  texture.needsUpdate = true;
}

/* ============ الملابس ============ */
function openWardrobe() {
  modal(`<h3 style="margin:0 0 6px">👕 غيّر شكلك</h3><div class="pick" id="wardPick"></div>
    <button class="btn" id="wardFace">📸 ${store.get('face', null) ? 'غيّر صورة وشّك' : 'حط صورة وشّك'}</button>
    ${store.get('face', null) ? '<button class="btn" id="wardNoFace">شيل الصورة</button>' : ''}`);
  $('wardFace').onclick = () => pickFace(applyMyFace);
  $('wardNoFace')?.addEventListener('click', () => { store.set('face', null); applyMyFace(null); $('modal').classList.add('hide'); });
  modelPicker($('wardPick'), () => { me.setLook(profile.look); store.set('profile', profile); publish({}); });
  if (rooms) {
    $('wardPick').insertAdjacentHTML('afterend', rooms.outfitHTML(profile.look.outfit || 'home', profile.g));
    $('modal').querySelector('.outfits').onclick = e => {
      const b = e.target.closest('button[data-o]'); if (!b) return;
      sfx('click'); $('modal').classList.add('hide');
      if ((profile.look.outfit || 'home') === b.dataset.o) return;
      profile.look.outfit = b.dataset.o; store.set('profile', profile);
      bath && bath.dress();
      me.setLook(profile.look); publish({});
    };
  }
}

/* ============ الشات ============ */
let unread = 0;
function onChat(m) {
  const mine = m.uid === net.uid;
  const el = document.createElement('div');
  el.className = 'm' + (mine ? ' me' : '');
  const fimg = faces[m.uid] || (mine ? store.get('face', null) : null);
  el.innerHTML = `<small>${fimg && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(fimg) ? `<img class="cface" src="${fimg}" alt="">` : ''}${esc(m.name)}</small>`;
  let vm = null;
  if (m.voice && /^[\w-]+$/.test(m.voice)) vm = voiceApi.voiceEl(el, m); else el.appendChild(document.createTextNode(m.text));
  const log = $('chatLog'); log.appendChild(el); log.scrollTop = log.scrollHeight;
  const fresh = !m.t || Math.abs(net.now() - m.t) < 15000;
  if (!fresh) return;
  const ch = mine ? me : others.get(m.uid)?.char;
  if (!mine && typing[m.uid]) { delete typing[m.uid]; updateTyping(); }
  if (ch) { ch._talkT = performance.now(); bubble(ch, vm ? '🎤 …' : m.text, true); }
  hungerApi && hungerApi.onChat(m.uid); if (!vm && lifeApi) lifeApi.chat(m.uid, m.text);
  if (vm && !mine && isSfx()) setTimeout(() => vm.play(ch, true), 400);
  if (!mine) sfx('msgIn');
  if (!mine && $('chat').classList.contains('hide')) { unread++; $('chatBadge').textContent = unread; $('chatBadge').classList.remove('hide'); }
}
/* ============ الرسايل الصوتية (js/voice.js) ============ */
const voiceApi = initVoice({
  $, toast, store, net: () => net, name: () => profile.name,
  charOf: uid => uid === net.uid ? me : others.get(uid)?.char,
  sent: () => { if (story) { story.count('voice'); story.count('chat'); } }, live: () => liveApi,
});
// المايك اللايف (js/live.js): بيبدأ بعد ما تدخل البيت، والمايك نفسه بيفتح بالزرار بس
let liveApi = null;
const startLive = () => { liveApi = (K.fr ? K.api.glive : initLive)({ kit: liveKit, mates: () => { const l = []; for (const [uid, o] of others) if (o.data?.on) l.push({ uid, name: o.data.name, g: o.data.g }); return l; }, net: () => net, toast, store, blocked: () => gate.no('mic'), me: () => me, recBusy: () => voiceApi.busy(), charOf: uid => uid === net.uid ? me : others.get(uid)?.char, tagOf: uid => uid === net.uid ? me?.tag : others.get(uid)?.tag,
  partner: () => { const p = partner(); return p ? { uid: p.uid, name: p.data.name, g: p.data.g } : null; } }); };
$('micBtn').onclick = () => voiceApi.startRec();
$('recSend').onclick = () => voiceApi.stopRec(true);
$('recCancel').onclick = () => voiceApi.stopRec(false);
$('chatForm').onsubmit = e => {
  e.preventDefault();
  const t = $('chatInput').value.trim(); if (!t) return;
  net.chat(t.slice(0, 300), profile.name); $('chatInput').value = ''; sendTyping(false); sfx('msgOut'); story && story.count('chat');
};
$('btnChat').onclick = () => {
  sheets('chat'); $('chat').classList.toggle('hide'); sfx('click'); hideMenu(); aiTalk.row($('chatWho'));
  unread = 0; $('chatBadge').classList.add('hide');
  if (!$('chat').classList.contains('hide')) { const l = $('chatLog'); l.scrollTop = l.scrollHeight; if (!isMobile) $('chatInput').focus(); }
};
new MutationObserver(() => document.body.classList.toggle('chat-on', !$('chat').classList.contains('hide'))).observe($('chat'), { attributes: true, attributeFilter: ['class'] });   // بالعرض: تنبيهات الباب بتروح جنب الشات مش فوقه
$('chatClose').onclick = () => { $('chat').classList.add('hide'); sfx('click'); };
// قفل الشات: دوسة برّه الشات أو سحبه لتحت (نسخة 94)
document.addEventListener('pointerdown', e => {
  const c = $('chat'); if (c.classList.contains('hide')) return;
  if (c.contains(e.target) || e.target.closest('#btnChat') || e.target.closest('#recBar')) return;
  c.classList.add('hide');
}, true);
(() => {
  let y0 = null;
  const h = $('chatHead');
  h.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  h.addEventListener('touchmove', e => { if (y0 == null) return; const dy = e.touches[0].clientY - y0; $('chat').style.transform = dy > 0 ? `translateY(${dy}px)` : ''; }, { passive: true });
  h.addEventListener('touchend', e => { const dy = (e.changedTouches[0]?.clientY || 0) - (y0 ?? 0); y0 = null; $('chat').style.transform = ''; if (dy > 70) { $('chat').classList.add('hide'); sfx('click'); } });
})();
// زرار «قوم» اتشال (نسخة 144، طلب محمد): بتقوم بالجويستيك بس. الدوس على الشاشة مبيقوّمش (نسخة 192).
// أول كام مرة تقعد أو تنام بيطلعلك سطر صغير يفكّرك إزاي تقوم
const STANDY = m => SITS.includes(m) || LYING_M.has(m) || m === 'cuddle';
let standWas = false;
function updateStandBtn() {
  const on = !!(me && inGame && !busy && !(drive.active) && STANDY(me.mode));
  if (on === standWas) return; standWas = on;
  if (!on) return;
  const n = store.get('standHint', 0);
  if (n < 3) { store.set('standHint', n + 1); setTimeout(() => { if (me && STANDY(me.mode)) toast('عشان تقوم: حرّك الجويستيك 🕹️', 3200); }, 1200); }
}
// اللي بيتلغي لما تقوم أو تبطّل رقص (زي اللي كان الزرار بيعمله)
function leavePose(was) {
  if (STANDY(was)) kitchen && kitchen.cancel && kitchen.cancel();
  if (was === 'slow') couple && couple.endSlow && couple.endSlow();
}
// نسخة 198: مفيش غير حاجة واحدة مفتوحة على الشاشة في نفس الوقت
// 💬 كلام الشخصيات بالـ AI (aitalk.js و ai.js، نسخة 238)
const aiNear = (p, r) => !!me && Math.hypot(p.x - me.pos.x, p.z - me.pos.z) < r && (place !== 'home' || !doors || doors.roomOf(me.pos.x, me.pos.z) === doors.roomOf(p.x, p.z));
const aiTalk = initAiTalk({
  look: (p, soft) => { if (p && cam3 && cam3.wants() && aiNear(p, 4.5)) cam3.two(p.x, p.z, soft); },
  // واقف وفاضي وهي قدامه: يبصلها بس. قاعد أو نايم أو بعيد: يفضل زي ما هو
  turn: p => { if (p && me && !me.pose && me.mode === 'idle' && aiNear(p, 4.5)) me.face(p.x, p.z); },
  seen: ch => { if (!ch || !me) return false; const s = screen0(ch, 2.15); return s.vis && s.x > 20 && s.x < innerWidth - 20 && s.y > 0 && s.y < innerHeight && aiNear(ch.pos, 7); },
  params, store, esc, sfx, toast, mobile: isMobile, off: () => K.fr || gate.off('ai') || !!(net && net.offline && !params.has('local')), sheets: () => { sheets(); hideMenu(); },
  place: () => place, mate: () => partnerHere(), myG: () => profile.g, myName: () => profile.name || '', mateName: () => { const p = partner(); return (p && p.data && p.data.name) || ''; }, kidName: () => (babyApi && babyApi.info && babyApi.info.stage === 'baby' && babyApi.info.name) || '', code: () => (net && net.code) || '',
  // الجو والوقت ومين في البيت: كلام عام بيساعد الشخصية ترد صح
  facts: () => { const h = cairoHour(), p = partnerHere(); return [`الوقت: ${h < 5 ? 'نص الليل' : h < 12 ? 'الصبح' : h < 16 ? 'الضهر' : h < 19 ? 'العصر والمغرب' : 'بالليل'}، الساعة حوالي ${Math.floor(h) % 12 || 12}`, `الجو: ${rain ? 'بتمطر' : 'عادي'}`, ...(powerOut ? ['النور مقطوع في البيت'] : []), p ? `${p.data.name || 'التاني'} موجود معاكم في المكان` : `${profile.g === 'f' ? 'جوزها' : 'مراته'} مش موجود${profile.g === 'f' ? '' : 'ة'} دلوقتي`]; },
});
function sheets(but) { aiTalk.close(); for (const id of ['moreSheet', 'emotes', 'chat', 'panel', 'setSheet', 'statSheet']) if (id !== but) $(id).classList.add('hide'); }
// 💞: أكتر 4 حركات بتستخدموها على الموبايل ده، والباقي ورا «المزيد». وإنت بترقص أو ماسك إيده «بطّل» بيبقى واحد منهم
const EMO0 = ['hug', 'hand', 'dance', 'kiss', 'hi5', 'wave', 'laugh'];
function emoShort() {
  const box = $('emotes'); let m = box.querySelector('[data-more]');
  if (!m) { m = document.createElement('button'); m.type = 'button'; m.dataset.more = 1; m.innerHTML = '➕<span>المزيد</span>'; box.appendChild(m); }
  box.querySelector('[data-e=lift]').classList.toggle('hide', !(lift && lift.can()));
  const n = store.get('emo', {}) || {}, w = e => { const i = EMO0.indexOf(e); return (n[e] || 0) * 100 - (i < 0 ? 20 : i); };
  const L = [...box.querySelectorAll('[data-e]:not(.hide)')], on = followHand || (me && ['dance', 'slow', 'clap', 'laugh'].includes(me.mode));
  const top = L.map(b => b.dataset.e).filter(e => e !== 'stop').sort((a, b) => w(b) - w(a)).slice(0, on ? 3 : 4); if (on) top.push('stop');
  L.forEach(b => b.classList.toggle('xt', !top.includes(b.dataset.e))); box.classList.remove('all');
}
$('btnEmotes').onclick = () => { sheets('emotes'); emoShort(); $('emotes').classList.toggle('hide'); sfx('click'); };
$('emotes').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.more) { sfx('click'); $('emotes').classList.add('all'); return; }
  const k = b.dataset.e; if (k !== 'stop') { const n = store.get('emo', {}) || {}; n[k] = (n[k] || 0) + 1; if (n[k] > 60) for (const q in n) n[q] = Math.round(n[q] / 2); store.set('emo', n); }
  emote(k);
};
let follow = true, headUp = 0, tagOver = -999;
// 🎥 كاميرا من ورا الكتف (نسخة 230): الأساسية في البيت، واللي من فوق بزرار
let cam3 = null, camSrc = '', camMix = null, orbOff = null;
const camLast = { p: new THREE.Vector3(), q: new THREE.Quaternion(), f: 50 }, camKeep = { p: new THREE.Vector3(), q: new THREE.Quaternion(), f: 50, on: false };
// ناس تانية ماسكة الكاميرا: تعديل البيت، تعليق اللوح، الجراج، الحمام، والألعاب اللي ليها كاميرتها
const camOwned = () => (build && build.active) || (pics && pics.camHold()) || garage.on || (toiletApi && toiletApi.camHold()) || (HUB()?.on && HUB().camOn);
const cam3On = () => !!cam3 && cam3.wants() && !!me && inGame && !drive.active && !camOwned() && (place === 'home' || !!dests[place] && place !== 'night' && !venOwn);
let venOwn = false, venRest = false;   // الخروجة ماسكة الكاميرا (لعبة أو كرسي)، ولما تسيبها بنرجع ورا الكتف من غير نطة (نسخة 231)
const venQ = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
function venueCam(d, dt) {
  const C = camera; venQ.p.copy(C.position); venQ.q.copy(C.quaternion); venRest = false; d.cam(dt); venOwn = !C.position.equals(venQ.p) || !C.quaternion.equals(venQ.q);
  if (venRest && cam3 && cam3.wants()) { venOwn = false; C.position.copy(venQ.p); C.quaternion.copy(venQ.q); }
}
// «وريني الحاجة دي»: اللي من فوق بتروح عندها، واللي من ورا الكتف بتلف ناحيتها
function lookAtSpot(x, z) { if (cam3 && cam3.wants()) return cam3.look(x, z); controls.target.set(x, 0, z); follow = false; $('btnFollow').classList.remove('on'); }
{ let en = true; Object.defineProperty(controls, 'enabled', { get: () => en && !(cam3 && cam3.driving), set: v => { en = v; } }); }   // وهي ماشية ورا الكتف، لفّة الكاميرا القديمة واقفة
function camUI() {
  const top = !cam3 || !cam3.wants(), b = $('btnCam'), r = $('btnCamMode'), s = $('btnCamSpd');
  b.classList.toggle('hide', place === 'night'); b.classList.toggle('top', top); b.title = top ? 'الكاميرا من ورا الكتف' : 'الكاميرا من فوق';
  r.querySelector('em').textContent = top ? 'من فوق' : 'من ورا الكتف'; $('btnFollow').classList.toggle('hide', !top); s.classList.toggle('hide', top); if (cam3) s.querySelector('em').textContent = cam3.speed[1]; const f = $('btnCamFar'); f.classList.toggle('hide', top); if (cam3) f.querySelector('em').textContent = cam3.far[1];
}
function setCam(v) { cam3.set(v); if (v === 'top') { follow = true; $('btnFollow').classList.add('on'); topView(); } camUI(); }
// الكاميرا اللي من فوق بتبدأ من مكانها المعتاد حوالين اللاعب
function topView() { const a = me.yaw || 0; controls.target.set(me.pos.x, 0, me.pos.z); camera.position.set(me.pos.x + 4.5, 10, me.pos.z + 10); controls.update(); }
$('btnCam').onclick = () => { if (!cam3) return; sfx('click'); hideMenu(); setCam(cam3.wants() ? 'top' : 'back'); };
$('btnCamMode').onclick = () => { if (!cam3) return; sfx('click'); setCam(cam3.wants() ? 'top' : 'back'); };
$('btnCamSpd').onclick = () => { if (!cam3) return; sfx('click'); cam3.nextSpeed(); camUI(); };
$('btnCamFar').onclick = () => { if (!cam3) return; sfx('click'); cam3.nextFar(); camUI(); };
$('btnFollow').onclick = () => { follow = !follow; $('btnFollow').classList.toggle('on', follow); toast(follow ? 'الكاميرا بتمشي وراك 🎯' : 'الكاميرا حرة، حرّكها بصباعك'); sfx('click'); };
$('btnCode').onclick = () => { showCode(); sfx('click'); };
$('btnHomes').onclick = () => { sfx('click'); homes && homes.panel(); };
$('btnTasks').onclick = () => { sfx('click'); $('panel').classList.contains('hide') || $('panel').dataset.kind !== 'tasks' ? openTasks() : $('panel').classList.add('hide'); };
$('btnShop').onclick = () => { sfx('click'); $('panel').classList.contains('hide') || $('panel').dataset.kind !== 'shop' ? openShop() : $('panel').classList.add('hide'); };
$('btnAlbum').onclick = () => { sfx('click'); kitchen && ($('panel').classList.contains('hide') || $('panel').dataset.kind !== 'album' ? kitchen.albumPanel() : $('panel').classList.add('hide')); };
$('btnBaby').onclick = () => { sfx('click'); $('panel').classList.contains('hide') || $('panel').dataset.kind !== 'baby' ? babyApi?.panel() : $('panel').classList.add('hide'); };
// ✨: الأقسام الأربعة الأول، ودوسة على القسم تفتح اللي جواه في نفس المكان
const moreSec = k => { const M = $('moreSheet'); M.dataset.sec = k || ''; M.querySelectorAll('.mitems').forEach(x => x.classList.toggle('on', x.dataset.of === k)); M.querySelector('.mhead b').textContent = k ? M.querySelector(`button[data-sec="${k}"] b`).textContent : ''; };
$('btnMore').onclick = () => {
  sfx('click'); sheets('moreSheet'); moreSec('');
  $('moreSheet').querySelectorAll('[data-sec]').forEach(b => { b.querySelector('small').textContent = [...$('moreSheet').querySelectorAll(`[data-of="${b.dataset.sec}"] button:not(.hide) span`)].map(x => x.textContent).join('، '); });
  $('moreSheet').classList.toggle('hide');
};
$('moreSheet').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.sec || b.id === 'moreBack') { e.stopPropagation(); sfx('click'); moreSec(b.dataset.sec || ''); return; }
  $('moreSheet').classList.add('hide');
}, true);
{ const L = ['moreSheet', 'emotes', 'setSheet', 'panel'].map($), O = new MutationObserver(() => { document.body.classList.toggle('menu-on', L.some(e => !e.classList.contains('hide'))); document.body.classList.toggle('stat-on', !$('statSheet').classList.contains('hide')); }); [...L, $('statSheet')].forEach(e => O.observe(e, { attributes: true, attributeFilter: ['class'] })); }   // الريموت وشرايط اللي في إيدك بيستنوا لحد ما القايمة تتقفل
$('btnSettings').onclick = () => { sfx('click'); sheets(); $('btnNY').classList.toggle('hide', !!K.fr || Date.now() < NY[0] || Date.now() >= NY[2]); $('setSheet').classList.remove('hide'); };
$('btnNY').onclick = () => { sfx('click'); $('setSheet').classList.add('hide'); nyLoad().then(a => a.replay()).catch(() => toast('مقدرتش أفتح الاحتفال، جرّب تاني')); };
$('setClose').onclick = () => { sfx('click'); $('setSheet').classList.add('hide'); };
$('setVer').textContent = 'نسخة ' + (window.__VER || '');
initPolicy({ sfx, buttons: [$('btnPolicy'), $('btnPolicy2')] });   // 📜 سياسة اللعبة (js/policy.js)
$('btnFace').onclick = () => {
  sfx('click'); const has = store.get('face', null);
  modal(`<div style="text-align:center"><div style="font-size:50px">📸</div><h3 style="margin:4px 0">صورة وشّك</h3>
    <button class="btn primary" id="fcNew">${has ? 'غيّر الصورة' : 'حط صورة وشّك'}</button>
    ${has ? '<button class="btn" id="fcDel" style="margin-top:8px">🗑️ شيل الصورة</button>' : ''}</div>`);
  $('fcNew').onclick = () => { $('modal').classList.add('hide'); pickFace(applyMyFace); };
  $('fcDel')?.addEventListener('click', () => { store.set('face', null); applyMyFace(null); $('modal').classList.add('hide'); toast('اتشالت الصورة ✅'); });
};
$('btnStory').onclick = () => { sfx('click'); if (!story) return; $('panel').classList.contains('hide') || $('panel').dataset.kind !== 'story' ? story.panel() : $('panel').classList.add('hide'); };
$('btnBuild').onclick = () => {
  sfx('click'); sheets();
  if (place !== 'home') { toast('ارجع البيت الأول عشان تعدّل فيه 🏠'); return; }
  build && (build.active ? build.exit() : build.enter());
};
$('btnPics').onclick = () => { sfx('click'); if (!pics) return; $('panel').classList.contains('hide') || $('panel').dataset.kind !== 'pics' ? pics.panel() : $('panel').classList.add('hide'); };
$('btnTrip').onclick = () => { sfx('click'); $('panel').classList.contains('hide') || $('panel').dataset.kind !== 'trip' ? openTrips() : $('panel').classList.add('hide'); };
// صف الأرقام بينزل تحت الأزرار دايمًا، حتى لو الأزرار اتقسمت صفين على شاشة ضيقة (نسخة 164)
{ const T = document.querySelector('#hud .top'), f = () => { if (T.offsetHeight) document.documentElement.style.setProperty('--topH', T.offsetHeight + 'px'); }; if (window.ResizeObserver) new ResizeObserver(f).observe(T); addEventListener('resize', f); f(); }
$('btnHome').onclick = () => { sfx('door'); goHome(); };
$('btnGames').onclick = () => { sfx('pop'); $('panel').classList.add('hide'); if (gate.no('game')) return; if (hungerApi && hungerApi.block()) return; if (K.fr && K.api?.hub) return K.api.hub.menu(); versus && versus.open(); };
const soundIcon = () => { $('btnSound').firstChild.data = isSfx() ? '🔊 ' : '🔇 '; $('btnSound').classList.toggle('on', isSfx()); };
$('btnSound').onclick = () => {
  if (isSfx()) { setSfx(false); toast('الصوت اتقفل 🔇'); }
  else { setSfx(true); toast('الصوت رجع 🔊'); sfx('pop'); }
  soundIcon();
};
soundIcon();
// جودة الصورة: عالية (أحلى) أو عادية (أخف على الموبايل والبطارية)، ومتسجلة على الجهاز ده
function setGfxQ(nq) {
  store.set('gfx', nq); store.set('gfxAuto', null); gfxLowN = 0;
  applyGfx(nq); speed.gfx(nq);
  toast(nq === 'high' ? 'الجودة بقت عالية 🖼️ الصورة أوضح، بس الموبايل ممكن يسخن شوية ويصرف بطارية أكتر' : 'الجودة بقت عادية 🖼️ أخف على الموبايل والبطارية', 3500);
}
$('btnGfx').onclick = () => {
  sfx('click');
  const hi = gfx.isHigh();
  modal(`<h3 style="margin:0">جودة الصورة</h3>
    <button class="btn ${hi ? 'primary' : ''}" id="gqH">عالية: صورة أوضح</button><button class="btn ${hi ? '' : 'primary'}" id="gqN">عادية: أخف على الموبايل والبطارية</button>
    ${fps.html()}`);
  fps.bind($('modal'), () => { sfx('click'); fpsN = fpsT = lowN = 0; lag30 = false; });
  $('gqH').onclick = () => { sfx('click'); $('modal').classList.add('hide'); if (!gfx.isHigh()) setGfxQ('high'); };
  $('gqN').onclick = () => { sfx('click'); $('modal').classList.add('hide'); if (gfx.isHigh()) setGfxQ('normal'); };
};
$('btnSpeed').onclick = async () => { sfx('click'); modal(await speed.html(p => p === 'home' ? 'البيت' : p === 'trip' ? 'العربية' : PLACES[p]?.name || p)); };
applyGfx(gfx.q);

/* ============ الأسماء والفقاعات فوق الراس ============ */
function makeTag(name) {
  const el = document.createElement('div'); el.className = 'tag';
  el.innerHTML = `<div class="bub hide"></div><div class="typ hide"></div><div class="emo"></div><div class="nm"></div>`;
  $('labels').appendChild(el);
  const t = { el, bub: el.querySelector('.bub'), typ: el.querySelector('.typ'), emo: el.querySelector('.emo'), nm: el.querySelector('.nm'), timer: 0, nmT: 0 };
  t.nm.textContent = name;
  return t;
}
// الاسم بيستخبى وقت فقاعة الكلام أو «بيكتب...» عشان الكلام يبان لوحده، وبيرجع لما يخلصوا أو لما تدوس على الشخصية (نسخة 102)
function syncNm(t) {
  const busy = !t.bub.classList.contains('hide') || !t.typ.classList.contains('hide');
  t.nm.classList.toggle('hide', busy && !(t.nmT > performance.now()));
}
function showName(ch) {
  const t = ch === me ? me?.tag : [...others.values()].find(o => o.char === ch)?.tag; if (!t) return;
  t.nmT = performance.now() + 3000; syncNm(t); setTimeout(() => syncNm(t), 3100);
}
function bubble(ch, text, chat) {
  if (!chat) text = kt(text);
  const t = ch === me ? me.tag : [...others.values()].find(o => o.char === ch)?.tag || ch.tag; if (!t) return;   // ch.tag: الخدامة (نسخة 142)
  t.bub.textContent = text; t.bub.classList.remove('hide'); t.nmT = 0; syncNm(t);
  clearTimeout(t.timer); t.timer = setTimeout(() => { t.bub.classList.add('hide'); syncNm(t); }, 6000);
}
/* ============ «بيكتب...» وانتو في الشات ============ */
let typing = {}, typSent = 0;
const typHTML = g => `${g === 'f' ? 'بتكتب' : 'بيكتب'}<i></i><i></i><i></i>`;
function sendTyping(on) {
  if (!net || !net.uid) return;
  const n = performance.now();
  if (on) { if (n - typSent < 2500) return; typSent = n; net.set('typing/' + net.uid, net.now()); }
  else if (typSent) { typSent = 0; net.set('typing/' + net.uid, null); }
}
function updateTyping() {
  let rows = [];
  others.forEach((o, uid) => {
    const ts = typing[uid], on = !!(ts && o.data?.on && Math.abs(net.now() - ts) < 6000);
    if (o.char) o.char.typing = on;
    if (on) rows.push(`${esc(o.data.name || '')} ${typHTML(o.data.g)}`);
    const t = o.tag; if (!t) return;
    if (on && t.typ.classList.contains('hide')) { t.typ.innerHTML = typHTML(o.data.g); t.typ.classList.remove('hide'); syncNm(t); }
    else if (!on && !t.typ.classList.contains('hide')) { t.typ.classList.add('hide'); syncNm(t); }
  });
  const box = $('chatTyping'); if (!box) return;
  const html = rows.join('<br>');
  if (box.dataset.h !== html) { box.dataset.h = html; box.innerHTML = html; box.classList.toggle('hide', !html); if (html) { const l = $('chatLog'); l.scrollTop = l.scrollHeight; } }
}
setInterval(() => { if (inGame) updateTyping(); if (me) { const ci = $('chatInput'); me.typing = !!(ci && ci.value.trim() && document.activeElement === ci); } }, 400);
$('chatInput').addEventListener('input', () => sendTyping(!!$('chatInput').value.trim()));
$('chatInput').addEventListener('blur', () => sendTyping(false));
const v3 = new THREE.Vector3(), _tagP = new THREE.Vector3();
const SITS = ['sit', 'watch', 'dine', 'toilet', 'swing'];
// الأسامي فوق بعض (نسخة 167): لو اسمين هيغطوا بعض على الشاشة، اللي ورا بيطلع فوق التاني
const tagSeen = new Map();
function screenOf(ch, y = 2.15) {
  const s = screen0(ch, y); if (y !== 2.15) return s;
  let r = tagSeen.get(ch); if (!r) tagSeen.set(ch, r = { up: 0, want: 0, h: 26, w: 80, t: 0 });
  r.x = s.x; r.y = s.y; r.vis = s.vis && ch.root.visible; r.at = tagN; s.y -= r.up; return s;
}
let tagN = 0;
function spreadTags(dt) {
  tagN++; const l = [];
  for (const [c, r] of tagSeen) { if (r.at < tagN - 3) { tagSeen.delete(c); continue; } if (!r.vis || c.root.userData.hideTag) { r.want = r.up = 0; continue; }
    if (--r.t <= 0) { r.t = 40; const el = c.tag && c.tag.el; r.h = el && el.offsetHeight || 26; r.w = el && el.offsetWidth || 24 + 8 * (c.name || '....').length; } l.push(r); }
  l.sort((a, b) => b.y - a.y);
  for (let i = 0; i < l.length; i++) { const a = l[i]; a.want = 0; for (let k = 0; k < i; k++) { const b = l[k], top = b.y - b.want - b.h; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y - a.want > top - 2 && a.y - a.want - a.h < b.y - b.want) a.want = Math.min(90, a.y - top + 2); } a.up += (a.want - a.up) * Math.min(1, dt * 10); }
  // اسم حد تاني طالع فوق زرار أو رقم على الشاشة بيستخبى لحد ما يبعد عنه (نسخة 176)
  if ((hudRT -= 1) <= 0) { hudRT = 45; hudR = $('hud').classList.contains('hide') ? [] : [...document.querySelectorAll('#hud .top>*, #hud .stats>*, #hud .side>*, #doorstack>*')].map(e => e.getBoundingClientRect()).filter(r => r.width > 4 && r.height > 4); }
  for (const [c, r] of tagSeen) { const el = c.tag && c.tag.el; if (!el || c === me) continue; const y1 = r.y - r.up, y0 = y1 - 24, w = r.w / 2, on = r.vis && hudR.some(q => r.x + w > q.left && r.x - w < q.right && y1 > q.top - 2 && y0 < q.bottom + 2); if (r.un !== on) { r.un = on; el.classList.toggle('under', on); } }
}
let hudRT = 0, hudR = [];
function screen0(ch, y) {
  const lying = ['sleep', 'lie', 'nap'].includes(ch.mode);
  // الاسم فوق الراس بالظبط (من عضمة الراس) عشان ميطلعش فوق خالص لما الكاميرا قريبة (نسخة 95)
  // ونايم كمان: الاسم فوق راسه على المخدة، مش في نص السرير (نسخة 101)
  const hb = ch.model && ch.root.visible && (ch._hbM === ch.model ? ch._hb : (ch._hbM = ch.model, ch._hb = ch.model.getObjectByName('Bip01_Head') || null));
  if (hb) {
    hb.getWorldPosition(v3);
    // نايم: الاسم بعد راسه على المخدة (على امتداد الجسم)، عشان ميغطيش وشه من فوق (نسخة 125، طلب محمد)
    const pv = lying && ch.model.getObjectByName('Bip01_Pelvis');
    if (pv) { const hx = v3.x, hz = v3.z; pv.getWorldPosition(_tagP); const dx = hx - _tagP.x, dz = hz - _tagP.z, L = Math.hypot(dx, dz) || 1; v3.x += dx / L * .32; v3.z += dz / L * .32; v3.y += .12; }
    else v3.y += lying ? .22 : .3;
    v3.project(camera);
    return { x: (v3.x * .5 + .5) * VW, y: (-v3.y * .5 + .5) * viewH, vis: v3.z < 1 };
  }
  const k = ch.g === 'f' ? .95 : 1;
  v3.set(ch.pos.x, lying ? ch.pos.y + .7 : SITS.includes(ch.mode) && ch.rb ? ch.pos.y + 1.35 * k : ch.pos.y + y * k - (SITS.includes(ch.mode) || ch.mode === 'drive' ? .5 : ['pet', 'feed', 'clean'].includes(ch.mode) ? .3 : 0), ch.pos.z);
  v3.project(camera);
  return { x: (v3.x * .5 + .5) * VW, y: (-v3.y * .5 + .5) * viewH, vis: v3.z < 1 };
}
const marks = new Map();
// بنحرّك العلامة بس لو اتحركت فعلاً (كتابة الصفحة كل فريم بتتقّل الموبايل)
function setPos(el, vis, x, y) {
  const d = vis ? '' : 'none';
  if (el._d !== d) { el._d = d; el.style.display = d; }
  if (!vis) return;
  x = Math.round(x); y = Math.round(y);
  if (el._x === x && el._y === y) return;
  el._x = x; el._y = y;
  el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%,-100%)`;
}
const LYING_M = new Set(['sleep', 'lie', 'nap']);
let hudT = 0, hudBottom = 0;
// دوسة على أي رقم فوق تشرح معناه (نسخة 96)
const STAT_HELP = { stCoins: '💵 فلوسكم بالجنيه (جوه اللعبة بس): بتكسبوها من المهام والألعاب والشغل وبتشتروا بيها من المحل', stLevel: '⭐ اللفل: بيعلى بالخبرة من أي حاجة بتعملوها، وكل لفل بيفتح حاجات جديدة', stLove: '❤️ الحب بينكم: بيعلى لما تعملوا حاجات مع بعض', ssFood: '🍽️ الشبع: كلوا واشربوا عشان ميقلّش', ssClean: '🧼 النضافة: بتقل مع الوقت والشغل، خدوا شاور أو حمام عشان تعلى', stFood: '🍽️ الشبع: كلوا واشربوا عشان ميقلّش', stClean: '🧼 النضافة: بتقل مع الوقت والشغل، خدوا شاور أو حمام عشان تعلى', partner: '🟢 حبيبك أونلاين ولا لأ دلوقتي' };
document.querySelector('#hud .stats')?.addEventListener('click', e => { const p = e.target.closest('.st'); if (p && p.id === 'partner' && !others.size && place === 'home') { sfx('click'); return showCode(); } if (p && p.id !== 'stCoins' && STAT_HELP[p.id]) { toast(STAT_HELP[p.id], 3200); hudT = 0; } });
// دوسة على الفلوس: باقي الأرقام (اللفل والحب والشبع والنضافة)، ودوسة على أي سطر تشرحه (نسخة 198)
function statSync() { for (const [a, b] of [['ssFood', 'stFood'], ['ssClean', 'stClean']]) { const s = $(b), n = s ? s.querySelector('b').textContent : '', r = $(a); r.classList.toggle('hide', !s); r.querySelector('b').textContent = n; r.querySelector('.bar i').style.width = n + '%'; r.classList.toggle('low', !!s && s.classList.contains('low')); } }
$('stCoins').onclick = () => { sfx('click'); sheets('statSheet'); statSync(); $('stHelp').textContent = STAT_HELP.stCoins; $('statSheet').classList.toggle('hide'); };
$('statSheet').onclick = e => { const p = e.target.closest('.srow'); if (p) { sfx('click'); $('stHelp').textContent = STAT_HELP[p.id]; } };
setInterval(() => { if (!$('statSheet').classList.contains('hide')) statSync(); }, 1000);
// القعدة على الكنبة والفوتيه: الضهر بيرجع لورا على المسند بدل ما يبقى قاعد على الطرف (نسخة 95)
const _sl = new THREE.Vector3(), _sd = new THREE.Vector3(), _sf = new THREE.Vector3(), _slr = new THREE.Raycaster();
function seatLean(c) {
  if (!c || !c.model || !c.lean || !c.root.visible || !(c.mode === 'sit' || c.mode === 'watch') || c._ease) { if (c) c._lk = null; return; }   // لسه بينزل على الكنبة
  const p = c.root.position, key = c.mode + p.x.toFixed(2) + p.z.toFixed(2);
  const bx = -Math.sin(c.yaw), bz = -Math.cos(c.yaw);
  if (c._lk !== key) {
    c._lk = key; c._la = 0; c._lt = c.t;
    const it = ['sofa', 'armchair', 'bench', 'rocking'].map(id => world.items[id]).find(i => i && Math.hypot(i.x - p.x, i.z - p.z) < 1.7);
    const sp = it && c.model.getObjectByName('Bip01_Spine2');
    if (sp) {
      const meshes = []; it.obj.traverse(o => { if (o.isMesh && o.visible) meshes.push(o); });
      sp.getWorldPosition(_sl); _slr.set(_sl, _sd.set(bx, 0, bz)); _slr.far = 1;
      const h = _slr.intersectObjects(meshes, false)[0];
      c._la = h ? THREE.MathUtils.clamp(Math.atan2(h.distance - .13, .34), 0, .3) : .2;
    }
  }
  const la = c._la * Math.min(1, (c.t - (c._lt || 0)) / .5) ** 2;   // الضهر بيرجع بالراحة
  if (la > .01) { c.lean('Bip01_Spine', _sd.set(bx, 0, bz), la); c.lean('Bip01_Head', _sf.set(-bx, 0, -bz), la * .8); c._hdT = -9; c.restSeat && c.restSeat(0); }
}
// 👁️ العين السحرية في باب البيت (نسخة 119، طلب محمد): بتشوف مين برّه قبل ما تفتح
const peekCam = new THREE.PerspectiveCamera(110, 1, .05, 120);
let peekUntil = 0, peekEl = null;
function peekDoor() {
  if (!peekEl) {
    const css = document.createElement('style');
    css.textContent = '#peek{position:fixed;inset:0;z-index:60;pointer-events:auto;background:radial-gradient(circle at 50% 46%,transparent 0,transparent 31vmin,rgba(0,0,0,.75) 33vmin,#000 35vmin);display:flex;align-items:flex-end;justify-content:center;padding-bottom:9vh}#peek.hide{display:none}#peek b{background:#000c;color:#fff;padding:8px 14px;border-radius:14px;font-size:15px;max-width:86vw;text-align:center}body.peeking .tag{visibility:hidden}';
    document.head.appendChild(css);
    peekEl = document.createElement('div'); peekEl.id = 'peek'; peekEl.className = 'hide'; peekEl.innerHTML = '<b></b>';
    peekEl.onclick = () => { peekUntil = 0; };
    document.body.appendChild(peekEl);
  }
  const who = [], v = guests && guests.info && guests.info();
  if (v && v.st === 'ring') who.push(...v.g.map(d => d.n));
  if (shop && shop.ringing()) who.push('الطيار 🛵 بالطلب');
  for (const o of others.values()) { const c = o.char; if (c && c.root.visible && !insideHouse(c.pos.x, c.pos.z) && Math.hypot(c.pos.x + 4, c.pos.z - 7.5) < 4) who.push(o.data?.name || 'حبيبك'); }
  peekCam.position.set(-4, 1.55, 6.14); peekCam.lookAt(-4, 1.25, 10);
  peekEl.querySelector('b').textContent = who.length ? `👁️ ${who.join(' و')} على الباب` : '👁️ مفيش حد على الباب';
  peekUntil = performance.now() + 4200;
  sfx('click', { vol: .4 });
}
function peekFrame() {
  const on = performance.now() < peekUntil;
  if (peekEl) { peekEl.classList.toggle('hide', !on); document.body.classList.toggle('peeking', on); }
  if (!on) return camera;
  peekCam.aspect = innerWidth / viewH; peekCam.updateProjectionMatrix();
  return peekCam;
}
function updateTags() {
  updateStandBtn();
  const list = me ? [[me, me.tag], ...[...others.values()].map(o => [o.char, o.tag])] : [];
  // الاسم ميطلعش فوق أزرار ونقط الشاشة اللي فوق
  if ((hudT -= 1) <= 0) { hudT = 60; const st = document.querySelector('#hud .stats'); hudBottom = st && !$('hud').classList.contains('hide') ? st.getBoundingClientRect().bottom + 6 : 0; }
  let over = -999, myS = null;
  for (const [ch, t] of list) {
    const s = screenOf(ch);
    // اسم حبيبك ميلزقش جنب اسمك: لو هو في أوضة تانية واسمه طالع على اسمك في الشاشة (زي وهو نايم ورا حيطة الحمام) بنخفيه
    if (ch === me) myS = { x: s.x, y: s.y };
    else if (myS && s.vis && doors && doors.roomOf && doors.roomOf(ch.pos.x, ch.pos.z) !== doors.roomOf(me.pos.x, me.pos.z) && Math.abs(s.x - myS.x) < 140 && Math.abs(s.y - myS.y) < 46) s.vis = false;
    // الاسم والإيموجي دايمًا فوق الراس بالظبط (مبقاش بيتزق لتحت على الصدر لما يقرّب من أزرار فوق)،
    // والكاميرا هي اللي بتنزّل الشخصية شوية لحد ما يبقى فيه مكان للاسم (نسخة 110، طلب محمد)
    if (hudBottom && s.vis && ch.root.visible && !ch.root.userData.hideTag) { if (!t.hT || (t.hN = (t.hN || 0) + 1) % 30 === 0) t.hT = (t.el.offsetHeight || 40) - (t.typ.offsetHeight || 0); over = Math.max(over, hudBottom - (s.y - t.hT)); }
    setPos(t.el, s.vis && !ch.root.userData.hideTag, s.x, s.y);
    // من غير إيموجي واحنا نايمين (سرير، كنبة، بطانية الجنينة) — طلب محمد
    const lying = LYING_M.has(ch.mode);
    if (t.lying !== lying) { t.lying = lying; t.emo.style.display = lying ? 'none' : ''; }
  }
  tagOver = over;
  // علامات المهام فوق الحاجات
  const want = new Map();
  if (inGame && place === 'home') {
    // علامة 📺 بتاعة مهمة التلفزيون اتشالت (نسخة 141، طلب محمد)، المهمة نفسها لسه في قايمة المهام
    todays.forEach(k => { const T = TASKS[k]; if (k !== 'tv' && !doneMap[k] && T.item && world.items[T.item]) want.set(T.item, T.ic); });
    kitchen && kitchen.marks(want);
    guests && guests.marks(want);
    shop && shop.marks(want);
    bath && bath.marks(want);
    catApi && catApi.marks(want);
    dogApi && dogApi.marks(want);
    fireApi && fireApi.marks(want);
    if (evNow && !evData.done) {
      if (evNow.type === 'gift') want.set('gift', '🎁');
      if (evNow.type === 'mom' && evNow.dirt) evNow.dirt.forEach((_, i) => world.items['dirt' + i] && want.set('dirt' + i, '🧹'));
      if (evNow.type === 'cat' && catApi && catApi.cat) want.set('cat', '🐱');
      if (evNow.type === 'rain' && world.items.clothes) want.set('clothes', '🧺');
      if (evNow.type === 'thief' && thief) thief.marks(want);
    }
    if (thief && thief.tvGone()) want.set('tv', '🛒');   // مكان التلفزيون المسروق: دوس هنا تشتري واحد (نسخة 185)
  }
  for (const [id, el] of marks) if (!want.has(id)) { el.remove(); marks.delete(id); }
  for (const [id, ic] of want) {
    let el = marks.get(id);
    if (!el) { el = document.createElement('div'); el.className = 'mark'; $('labels').appendChild(el); marks.set(id, el); }
    if (el._ic !== ic) { el._ic = ic; el.textContent = ic; }
    el.classList.toggle('ringmk', id === 'frontdoor' || id === 'door_front');
    const it = world.items[id];
    if (!it) { setPos(el, false, 0, 0); continue; }   // الحاجة اتشالت من البيت: كانت بتوقّع اللقطة وكل حاجة تترسم مرتين (نسخة 183)
    const x = it.x, z = it.z;
    v3.set(x, id.startsWith('dirt') ? .8 : id === 'cat' ? .9 : id === 'dog' ? 1.3 : ['catbowl', 'litter', 'dogbowl'].includes(id) ? .7 : 2.0, z).project(camera);
    setPos(el, v3.z < 1, (v3.x * .5 + .5) * VW, (-v3.y * .5 + .5) * viewH);
    if (cam3 && cam3.driving) { if (!((el._wn = (el._wn || 0) + 1) % 24)) el.classList.toggle('behind', !cam3.sees(x, 1.5, z)); } else if (el._wn) { el._wn = 0; el.classList.remove('behind'); }   // ورا حيطة: باهتة
  }
}
function flyEmoji(ch, e) {
  for (let i = 0; i < 6; i++) setTimeout(() => {
    const s = screenOf(ch, 1.8);
    const el = document.createElement('div'); el.className = 'fly'; el.textContent = e;
    el.style.left = (s.x - 13 + (Math.random() - .5) * 40) + 'px'; el.style.top = s.y + 'px';
    el.style.setProperty('--dx', ((Math.random() - .5) * 60) + 'px');
    $('labels').appendChild(el); setTimeout(() => el.remove(), 2000);
  }, i * 150);
}

/* ============ الضغط على الشاشة ============ */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; hideMenu(); $('moreSheet').classList.add('hide'); $('statSheet').classList.add('hide'); });
canvas.addEventListener('pointerup', e => {
  if (!down || !inGame) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t;
  down = null;
  if (moved > (e.pointerType === 'touch' ? 16 : 10) || dt > 550) return;
  tap(e.clientX, e.clientY, e.pointerType === 'touch');
});
const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
// لو الصباع نزل جنب حاجة صغيرة (كوباية، قطة، لمبة) بنعتبره داس عليها
// التلفزيون المسروق مش باين، بس مكانه الفاضي لازم يرد على الدوسة (نسخة 185)
const tvSpot = o => o.userData.item === 'tv' && !!thief && thief.tvGone() && !!o.parent && shown(o.parent);
const wallDist = r => place !== 'home' ? Infinity : cam3 && cam3.driving ? cam3.wallHit(r) : pics ? pics.wallHit(r) : Infinity;   // اللي ورا حيطة ميتداسش عليه
function nearItem(x, y, W) {
  const R = 18;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    ndc.set((x + Math.cos(a) * R) / innerWidth * 2 - 1, -((y + Math.sin(a) * R) / viewH) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects([...W.pickables, ...W.floors], false).find(h => (shown(h.object) || tvSpot(h.object)) && h.distance < wallDist(ray));
    const id = h && h.object.userData.item;
    if (id && curItems()[id] && !id.startsWith('dirt') && id !== 'roach') return id;
  }
  return null;
}
function tap(x, y, touch) {
  $('emotes').classList.add('hide');
  if (HUB()?.on && busy) return;
  if (build && build.active) { build.tap(x, y); return; }
  if (pics && pics.camHold()) return;   // بيعلّق لوحة: الصباع بيحرّكها هي
  if (fun && fun.horror) {
    ndc.set(x / innerWidth * 2 - 1, -(y / viewH) * 2 + 1); ray.setFromCamera(ndc, camera);
    const gh = ray.intersectObjects(fun.ghostMeshes(), false)[0];
    if (gh && fun.tapGhost(gh.object)) return;
  }
  ndc.set(x / innerWidth * 2 - 1, -(y / viewH) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const W = place === 'home' ? world : dests[place];
  if (!W) return; // وإنت بتسوق مفيش حاجة تتداس عليها
  const hits = ray.intersectObjects([...W.pickables, ...W.floors], false);
  if (place === 'home' && fun && fun.hsTap(ray, hits)) return; // الاستغماية: الدوسة بتفتح المكان أو بتمسك المستخبي
  const wallD = wallDist(ray);
  for (const h of hits) {
    if (h.distance > wallD) return;
    if (!shown(h.object) && !tvSpot(h.object)) continue;
    const id = h.object.userData.item;
    if (lift && lift.on) { if (id) lift.tap(id, x, y); return; }
    if (id === 'ntTr') { night && night.tapTrace(); return; }
    if (id === 'roach') { prank && prank.squash(); return; }
    if (id === 'mate') { if (K.fr) { let r = h.object; while (r && r.userData.pick !== 'mate') r = r.parent; for (const [u, o] of others) if (o.char.root === r && u !== focusU) { focusU = u; kitchen && kitchen.refresh(); } } const pm = partnerHere(); if (pm) showName(pm.char); const it = place === 'home' && world.items.mate; if (it && it.actions.length) { showMenu(it, x, y); return; } continue; }
    if (id && curItems()[id]) {
      if (id.startsWith('dirt')) { if (hungerApi && hungerApi.block()) return; const i = +id.slice(4), it = world.items[id]; const go = () => { leavePose(me.mode); sfx('pop'); walkTo(it.spots[0].ax, it.spots[0].az, () => { me.setPose('clean', it.spots[0]); me.tag.emo.textContent = '🧹'; publish({ act: 'clean', obj: id }); startTimed('clean', () => cleanDirt(i)); }); };
        if (me.mode === 'idle' || me.mode === 'walk') go(); else showMenu({ ...it, actions: [{ ...it.actions[0], run: go }] }, x, y); return; }   // مشغول أو قاعد: مش هيقوم غير لو اختار «نضّف»
      showMenu(curItems()[id], x, y); return;
    }
    if (h.object.userData.floor) {
      const nid = touch && nearItem(x, y, W);
      if (nid && nid !== 'mate') { showMenu(curItems()[nid], x, y); return; }
      // الدوس على أرضية فاضية مبيعملش حاجة، ولا بيقوّمك من مكانك (نسخة 192، طلب محمد): القيام والمشي بالجويستيك بس، أو باختيار حاجة من قايمة
      return;
    }
  }
}
let menuXY = [0, 0];
function showMenu(item, x, y) {
  menuXY = [x, y];
  sfx('pop');
  try { navigator.vibrate && navigator.vibrate(10); } catch { }
  if (chores && place === 'home') chores.menu(item);
  const m = $('menu');
  const acts = item.actions[0]?.id === 'buytv' ? item.actions : [...(fireApi ? fireApi.menu(item) : item.actions), ...(dailyApi && place === 'home' ? dailyApi.menu(item) : []), ...(lifeApi && place === 'home' ? lifeApi.menu(item) : [])];   // اللي اتحرق ليه تصليح، والحوض بيملا جردل وقت الحريقة (نسخة 138)
  m.innerHTML = `<h4>${esc(item.name)}</h4>` + acts.map((a, i) => `<button data-i="${i}" ${canDo(item, a) ? '' : 'disabled'}>${esc(a.label)}</button>`).join('');
  m.classList.remove('hide'); m.scrollTop = 0; m.classList.toggle('two', innerHeight < 521 && innerWidth > innerHeight && acts.length > 4);
  const w = m.offsetWidth, h = m.offsetHeight;
  const T = document.querySelector('#hud .top').getBoundingClientRect(), mt = Math.max(10, Math.min(60, (innerHeight - h) / 2)), mb = Math.max(10, Math.min(90, (innerHeight - h) / 2));   // بعيد عن النوتش، ولو القايمة طويلة على الشاشة بتاخدها كلها
  const cx = Math.min(Math.max(x, w / 2 + Math.max(8, T.left - 4)), Math.min(innerWidth - 8, T.right + 4) - w / 2), cy = Math.min(Math.max(y, h / 2 + mt), innerHeight - h / 2 - mb);
  m.style.left = (cx - w / 2) + 'px'; m.style.top = (cy - h / 2) + 'px';
  // على أندرويد الكليك اللي بيطلع بعد ما الصباع يتشال بيقع على القايمة اللي لسه ظاهرة تحت الصباع فبيقفلها على طول،
  // فبنتجاهل أي دوسة على القايمة في أول لحظة بعد ما تظهر
  menuAt = performance.now(); m.style.pointerEvents = 'none';
  clearTimeout(menuPE); menuPE = setTimeout(() => { m.style.pointerEvents = ''; }, 380);
  m.onclick = e => { if (performance.now() - menuAt < 380) return; const b = e.target.closest('button[data-i]'); if (!b) return; hideMenu(); const a = acts[+b.dataset.i]; a.run ? a.run() : useItem(item, a); };
}
let menuAt = 0, menuPE = 0;
function hideMenu() { $('menu').classList.add('hide'); }
const ringM = new THREE.Mesh(new THREE.RingGeometry(.18, .26, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
ringM.rotation.x = -Math.PI / 2; scene.add(ringM);
let ringT = 0;
function ripple(p) { ringM.position.set(p.x, .03, p.z); ringT = 1; }

/* ============ الجويستيك والكيبورد ============ */
const joy = { x: 0, y: 0, active: false, id: null };
(() => {
  // جويستيك عايم: تلمس في أي حتة جنبه فيجي تحت صباعك، ولو صباعك خرج برّه بيمشي معاه
  const base = $('joy'), knob = base.querySelector('.knob');
  let home = null, ox = 0, oy = 0;
  const setK = (dx, dy) => { knob.style.transform = `translate3d(${dx}px, ${dy}px, 0)`; };
  const setB = () => { base.style.transform = ox || oy ? `translate3d(${ox}px, ${oy}px, 0)` : ''; };
  const move = e => {
    const R = home.width / 2, cx = home.left + R + ox, cy = home.top + R + oy;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const L = Math.hypot(dx, dy), M = R * .8;
    if (L > M * 1.35) { const k = (L - M * 1.35) / L; ox += dx * k; oy += dy * k; dx -= dx * k; dy -= dy * k; setB(); }
    const L2 = Math.hypot(dx, dy); if (L2 > M) { dx = dx / L2 * M; dy = dy / L2 * M; }
    setK(dx, dy); joy.x = dx / M; joy.y = dy / M;
  };
  base.addEventListener('pointerdown', e => {
    e.preventDefault();
    base.style.transform = ''; home = base.getBoundingClientRect();
    const R = home.width / 2;
    ox = e.clientX - (home.left + R); oy = e.clientY - (home.top + R);
    if (Math.hypot(ox, oy) < R * .5) ox = oy = 0; // لو لمست الجويستيك نفسه يفضل مكانه
    setB(); base.classList.add('on');
    joy.active = true; joy.id = e.pointerId; base.setPointerCapture(e.pointerId); move(e); hideMenu();
    try { navigator.vibrate && navigator.vibrate(8); } catch { }
  });
  base.addEventListener('pointermove', e => { if (joy.active && e.pointerId === joy.id) move(e); });
  const up = e => { if (e.pointerId !== joy.id) return; joy.active = false; joy.x = joy.y = 0; setK(0, 0); ox = oy = 0; setB(); base.classList.remove('on'); };
  base.addEventListener('pointerup', up); base.addEventListener('pointercancel', up); base.addEventListener('lostpointercapture', up);
})();
const keys = {};
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; keys[e.code] = true; });
addEventListener('keyup', e => { keys[e.code] = false; });
let joyWas = false, joyPub = 0, stepT = 0, jvNow = null;   // jvNow: سرعتي واتجاهي بالجويستيك، عشان حبيبك يشوف مشيتي ناعمة
const fwd = new THREE.Vector3();
let joyMag = 0;
function updateJoy(dt) {
  joyMag = 0;
  if (!me || !inGame || busy || (drive.active)) return;
  let jx = joy.x, jy = joy.y;
  if (keys.KeyW || keys.ArrowUp) jy = -1; if (keys.KeyS || keys.ArrowDown) jy = 1;
  if (keys.KeyA || keys.ArrowLeft) jx = -1; if (keys.KeyD || keys.ArrowRight) jx = 1;
  const mag = joyMag = Math.min(1, Math.hypot(jx, jy));
  let lk = 1; if (lift && lift.on) { lk = lift.joy(mag > .15 ? mag : 0); if (!lk) { if (joyWas) { joyWas = false; jvNow = null; if (lift.role === 'a') { me.mode = 'idle'; publish({}); } } return; } }   // شايلها: أبطأ. متشالة: العصاية بترفّس بس
  if (mag > (!joyWas && joy.active && STANDY(me.mode) ? .4 : .15)) {   // لمسة خفيفة جنب الجويستيك وإنت قاعد متقوّمكش
    if (!joyWas) { leavePose(me.mode); cancelTimed(); followHand = false; chasing = false; me.clearPose(); me.path = []; me.onArrive = null; me.tag.emo.textContent = ''; state.act = null; state.obj = null; }
    joyWas = true;
    camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
    const rx = -fwd.z, rz = fwd.x;
    let dx = fwd.x * -jy + rx * jx, dz = fwd.z * -jy + rz * jx;
    const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    joyMove(dx, dz, mag, lk, dt);
    if ((joyPub -= dt) <= 0) { joyPub = .2; publish({ joy: true }); }
  } else if (joyWas) {
    // بيقف في خطوة مش زي المفتاح. ولو بدأ حاجة تانية بنسيبها
    if (me.path.length || me.mode !== 'walk') { joyWas = false; jvNow = null; me._jv = null; return; }
    if (lk === 1 && me._jv && Math.hypot(me._jv.x, me._jv.z) > .5) { joyMove(0, 0, 0, lk, dt); return; }
    joyWas = false; jvNow = null; me._jv = null; me.mode = 'idle'; publish({});
  }
}
function joyMove(dx, dz, mag, lk, dt) {
    const hv = fun ? fun.hs.speed(mag) : null, sp = (hv ?? 2.6 * mag) * lk * (babyApi && babyApi.kbike ? babyApi.kbike.slow : 1) * (hungerApi ? hungerApi.mul() : 1) * (me._dlSpd || 1) * (dests[place]?.slow ? dests[place].slow(me) : 1), p = me.pos;   // جعان أوي = بيمشي أبطأ
    const J = joyStep(me, dx * sp, dz * sp, dt), mx = J.x * dt, mz = J.z * dt;
    // الحيطان والعفش والأبواب المقفولة بتوقفك (الباب بيتفتح الأول لما تقرّب، والترباس لازم يتفتح)
    const free = (x, z) => grid.freeAt(x, z) && !(place === 'home' && doors && (doors.blocks(x, z) || doors.hits(x + me.nud.x, z + me.nud.z, { x: p.x + me.nud.x, z: p.z + me.nud.z })));
    const okx = free(p.x + mx, p.z) && (lk === 1 || lift.free(p.x + mx, p.z, dx, 0)), okz = free(p.x, p.z + mz) && (lk === 1 || lift.free(p.x, p.z + mz, 0, dz));
    if (okx) p.x += mx;
    if (okz) p.z += mz;
    if (!okx) J.x *= .5; if (!okz) J.z *= .5;
    const jvo = jvNow; jvNow = [okx ? +J.x.toFixed(2) : 0, okz ? +J.z.toFixed(2) : 0];
    if (jvo && joyPub > .02 && joyPub < .14 && Math.hypot(jvo[0] - jvNow[0], jvo[1] - jvNow[1]) > .9) joyPub = .02;   // لفّيت أو خبطت في حيطة: ابعت بدري شوية
    if (!okx && !okz && mag > .6 && thief) thief.bump();   // خبطت في حاجة: الحرامي ممكن يسمعك
    if (!mag) return;
    if (lk === 1) me.targetYaw = Math.atan2(dx, dz); else if ((okx && Math.abs(dx) > .1) || (okz && Math.abs(dz) > .1)) me.targetYaw = Math.atan2(okx ? dx : 0, okz ? dz : 0);
    me.mode = 'walk';
}

/* ============ رسائل ============ */
let toastT = 0, refuseT = -1e4;
// دفع والنت قاطع: السبب الحقيقي يبان بدل «الفلوس مش مكفية» اللي بتيجي بعده على طول
function refuse() { refuseT = -1e4; toast('النت قاطع عندك 📡 الشرا واقف لحد ما يرجع، ومفيش فلوس اتخصمت', 3500); refuseT = performance.now(); }
function toast(t, ms = 2600) { if (performance.now() - refuseT < 700) return; const el = $('toast'); el.textContent = t; el.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.add('hide'), ms); }
function modal(html) { $('modalBody').innerHTML = html; $('modalClose').classList.remove('hide'); $('modal').classList.remove('hide'); }
$('modalClose').onclick = () => { $('modal').classList.add('hide'); sfx('click'); };
// الدوسة المطوّلة كانت بتحدد الشاشة كلها بالأزرق على الآيفون، وبتفتح قايمة وتهز على أندرويد (نسخة 192). خانات الكتابة وكود البيت شغالين زي ما هم
const canSelect = t => { const e = t && (t.nodeType === 1 ? t : t.parentElement); return !!(e && e.closest && e.closest('input, textarea, .codebig')); };
for (const ev of ['selectstart', 'contextmenu', 'dragstart']) document.addEventListener(ev, e => { if (isMobile && !canSelect(e.target)) e.preventDefault(); });
function showCode(of) {
  const code = of || store.get('house');
  const kt0 = kindOf(code) || '', fr = !!kt0;
  const link = location.origin + location.pathname + '?h=' + code;
  modal(`<h3 style="margin:0">🔑 كود بيتكم</h3><div class="codebig">${esc(code)}</div>
    <p style="margin:0;color:var(--muted)">${fr ? CAP > 2 ? `ابعت الكود ده لصحابك (لحد ${CAP} في البيت)، كل واحد يفتح اللعبة ويكتبه` : `ابعت الكود ده ل${kt0 === 'g' ? 'صاحبتك، تفتح اللعبة وتكتبه' : 'صاحبك، يفتح اللعبة ويكتبه'}` : 'ابعت الكود ده للي هيعيش معاك، يفتح اللعبة ويكتبه'} في "كود البيت". محدش يقدر يدخل بيتكم من غير الكود ده.</p>
    <button class="btn primary" id="shareBtn">ابعت اللينك 📤</button><button class="btn" id="copyBtn">انسخ الكود</button>${of || !homes ? '' : '<button class="btn" id="codeHomes">🏘️ بيوتنا كلها</button>'}`);
  $('codeHomes') && ($('codeHomes').onclick = () => { sfx('click'); homes.panel(); });
  $('copyBtn').onclick = async () => { try { await navigator.clipboard.writeText(code); toast('اتنسخ ✅'); } catch { toast(code); } };
  $('shareBtn').onclick = async () => {
    const text = fr ? `${kt0 === 'g' ? 'تعالي' : 'تعالى'} نلعب مع بعض في ${HOUSE_N[kt0]} 🏠🙌 الكود: ${code}` : `تعالى نلعب في بيتنا 🏠❤️ الكود: ${code}`;
    if (navigator.share) { try { await navigator.share({ title: 'بيتنا', text, url: link }); } catch { } }
    else { try { await navigator.clipboard.writeText(text + '\n' + link); toast('اتنسخ اللينك ✅'); } catch { toast(link, 5000); } }
  };
}

/* ============ كاميرا ذكية ============ */
// بتقرّب وتبعد وتلف لوحدها على حسب الوضع، ولو حرّكتها بإيدك بتسيبك شوية
// بين كاميرا والتانية: بتنزلق بالراحة من آخر صورة اتشافت، مش بتنط. الصورة بس اللي بتتغير، ومكان الكاميرا الحقيقي بيرجع بعد الرسم
function camBlend(dt, src, cut) {
  const c = cut || camera; if (cut) c.updateMatrixWorld();
  if (cam3 && src !== camSrc) { if (camSrc && src !== 'cut' && (src === 'tp' || cam3.wants() || camSrc === 'tp')) { const d = camLast.p.distanceTo(camera.position); if (d > .25 && d < 30) camMix = { p: camLast.p.clone(), q: camLast.q.clone(), f: camLast.f, t: 0, n: Math.min(.95, .4 + d * .05) }; } camSrc = src; }
  if (camMix && (cut || (camMix.t += dt) >= camMix.n)) camMix = null;
  if (camMix) {
    const k = camMix.t / camMix.n, e = k * k * k * (k * (k * 6 - 15) + 10); camKeep.on = true; camKeep.p.copy(camera.position); camKeep.q.copy(camera.quaternion); camKeep.f = camera.fov;
    camera.position.lerpVectors(camMix.p, camKeep.p, e); camera.quaternion.slerpQuaternions(camMix.q, camKeep.q, e); camera.fov = camMix.f + (camKeep.f - camMix.f) * e; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  camLast.p.copy(c.position); camLast.q.copy(c.quaternion); camLast.f = c.fov;
}
const _cAt = new THREE.Vector3(), camAt = () => _cAt.set(me.pos.x, 1.3, me.pos.z); let roofOn = false, cutT = 0; let camHint = store.get('camHint', 0);
// 💡 تحت السقف (نسخة 230): الشمس بقت تدخل من الشبابيك بس، ونور النهار بيرتد من الحيطان. العين بتاخد عليه بالراحة وإنت داخل أو خارج
let inK = 0; const rl = { i: 0, f: 0, e: 0, c: new THREE.Color(), g: new THREE.Color() }, rlC = new THREE.Color('#fff3e2'), rlG = new THREE.Color('#d9c6ab');
function roomLight(dt) {
  const C = camera.position, on = place === 'home' && !!cam3 && cam3.roofOn && Math.abs(C.x) < 8.1 && Math.abs(C.z) < 6.1; inK += ((on ? 1 : 0) - inK) * Math.min(1, dt * 2.2); if (place !== 'home') inK = 0; const k = inK * skyDay, o = cam3 && cam3.driving ? (1 - inK) * skyDay * .4 : 0; if (k + o < .01) return false;   // o: برّه، ضهر البيت اللي في الضل كان بيبان أسود من قريب
  rl.i = hemi.intensity; rl.f = front.intensity; rl.e = scene.environmentIntensity; rl.c.copy(hemi.color); rl.g.copy(hemi.groundColor);
  hemi.intensity += k * 1.75 + o; hemi.color.lerp(rlC, k * .8); hemi.groundColor.lerp(rlG, k); front.intensity *= 1 - k * .6; scene.environmentIntensity += k * .12; return true;
}
function roomLightOff() { hemi.intensity = rl.i; front.intensity = rl.f; scene.environmentIntensity = rl.e; hemi.color.copy(rl.c); hemi.groundColor.copy(rl.g); }
let userCamT = 0;
controls.addEventListener('start', () => { userCamT = 7; });
const CLOSE = new Set(['sprinkle', 'slow', 'push', 'take', 'chop', 'brew', 'feedp', 'give', 'sit', 'watch', 'dine', 'sleep', 'lie', 'nap', 'toilet', 'guitar', 'cook', 'dishes', 'wash', 'laundry', 'hang', 'gather', 'fold', 'eat', 'drink', 'water', 'shower', 'feedb', 'rock', 'clean', 'pet', 'feed', 'bathe', 'change', 'sing', 'hug', 'fix', 'open', 'swing', 'drive', 'wet', 'slip', 'scared', 'shampoo', 'rinse', 'selfscrub', 'scrub', 'hairwash', 'soak', 'brush', 'dry', 'towdry', 'dryp', 'towp', 'fill', 'robe']);
const camOff = new THREE.Vector3(), camWant = new THREE.Vector3(), tgtWant = new THREE.Vector3();
function autoCam(dt) {
  userCamT -= dt;
  let tx = me.pos.x, tz = me.pos.z, ty = .8;
  const inside = place === 'home' && Math.abs(me.pos.x) < 8.2 && Math.abs(me.pos.z) < 6.2;
  let dist = place === 'home' ? (inside ? 9.5 : 13) : ({ beach: 11, cinema: 10, food: 8.5, fair: 14 }[place] || 11);
  let pitch = null, yawDir = null;
  if (CLOSE.has(me.mode)) dist = ['sleep', 'lie', 'nap'].includes(me.mode) ? 6 : 6.8;
  if (me.mode === 'ride') { tx = 0; tz = -6; ty = 5.6; dist = 20; pitch = .25; }
  if (place === 'fair' && me.mode !== 'ride') ty = 1.5;
  // لو حبيبك جنبك الكاميرا تجيبكم إنتو الاتنين
  const p = partnerHere();
  if (p && p.char.root.visible && me.mode !== 'ride') {
    const px = p.char.pos.x, pz = p.char.pos.z, d = Math.hypot(px - me.pos.x, pz - me.pos.z);
    if (d < 9) { tx = (tx + px) / 2; tz = (tz + pz) / 2; dist = Math.max(dist, d * 1.15 + 4.5); }
  }
  // الهدف
  lastT.copy(controls.target);
  tgtWant.set(tx, ty, tz);
  controls.target.lerp(tgtWant, Math.min(1, dt * 7));
  camera.position.add(camOff.copy(controls.target).sub(lastT));
  if (userCamT > 0) return;
  // المسافة والزاوية
  camOff.copy(camera.position).sub(controls.target);
  const len = camOff.length() || 1;
  camOff.multiplyScalar(1 / len);
  if (yawDir) { camOff.x += (yawDir[0] - camOff.x) * Math.min(1, dt * 2); camOff.z += (yawDir[1] - camOff.z) * Math.min(1, dt * 2); }
  const moving = me.mode === 'walk';
  if (moving && !pitch) { camera.position.copy(controls.target).addScaledVector(camOff, len + (dist - len) * Math.min(1, dt * 4)); return; }
  const wantPitch = pitch ?? (CLOSE.has(me.mode) ? .5 : inside ? .75 : .62);
  const curPitch = Math.asin(Math.max(-1, Math.min(1, camOff.y)));
  const np = curPitch + (wantPitch - curPitch) * Math.min(1, dt * 4);
  const hz = Math.hypot(camOff.x, camOff.z) || 1;
  camOff.set(camOff.x / hz * Math.cos(np), Math.sin(np), camOff.z / hz * Math.cos(np));
  const nl = len + (dist - len) * Math.min(1, dt * 4);
  camera.position.copy(controls.target).addScaledVector(camOff, nl);
}

/* ============ اللوب ============ */
const VER = window.__VER || new URL(import.meta.url).searchParams.get('v') || '?';
document.getElementById('ver') && (document.getElementById('ver').textContent = 'نسخة ' + VER);
addEventListener('focusout', () => { if (!isMobile) return; for (const t of [350, 1300]) setTimeout(() => { if (writing()) return; if (scrollY > 0 || scrollX > 0) scrollTo(0, 0); resize(); }, t); });
function resize() {
  VW = innerWidth; rawH = innerHeight; const H = fullH();
  // الآيفون (من أيقونة الشاشة الرئيسية) بيقول إن الشاشة أقصر من الحقيقة بطول شريط الساعة، فكان بيفضل شريط غامق تحت (نسخة 164)
  const gap = navigator.standalone === true && H > innerWidth ? screen.height - H : 0;
  viewH = H + (gap > 0 && gap <= 100 ? gap : 0); window.__vh = viewH; canvas.style.height = viewH > innerHeight ? viewH + 'px' : '';
  renderer.setSize(innerWidth, viewH, false);
  camera.aspect = innerWidth / viewH;
  camera.fov = innerWidth < viewH ? 50 : 38;
  camera.updateProjectionMatrix();
}
if (navigator.standalone === true) document.documentElement.classList.add('sa');
// لف الموبايل وإنت بتلعب: الشاشة بتترتب من جديد، والقايمة اللي كانت مفتوحة على حاجة بتتقفل عشان مكانها اتغير (نسخة 191)
let wideWas = null;
function onResize() { resize(); const w = innerWidth > innerHeight; if (wideWas !== null && w !== wideWas) { hideMenu(); hudT = hudRT = 0; } wideWas = w; }
addEventListener('resize', onResize); onResize(); addEventListener('orientationchange', () => { for (const t of [60, 300, 700]) setTimeout(onResize, t); });
setInterval(() => { if (VW !== innerWidth || rawH !== innerHeight) onResize(); }, 1000);

const clock = new THREE.Clock();
let skyT = 0;
const seatV = new THREE.Vector3(), lastT = new THREE.Vector3();
let fpsN = 0, fpsT = 0, lowN = 0, slowN = 0, shadowN = 0;
let gpuName = '';
try { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); gpuName = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).slice(0, 60); } catch { }
window.__netMs = (k, ms) => speed.net(k, ms);
const worstAt = () => { try { return `${me ? me.mode + ' ' + me.pos.x.toFixed(1) + ',' + me.pos.z.toFixed(1) : 'lobby'}${state.obj ? ' ' + state.obj : ''}${lifeApi && lifeApi.maidHere() ? ' maid:' + lifeApi.maidChar().mode : ''}${others.size ? ' +' + others.size : ''} ${gfx.q} dpr${dpr}`; } catch { return ''; } };
const speed = initSpeed({ store, cap: () => fps.cap, ver: window.__VER || '175', info: full => ({ pl: drive.active ? 'trip' : place, cov: !!settling || holdDraw > 0, gl: { prog: renderer.info.programs?.length || 0, fd: renderer.firstDraws || 0, tex: renderer.info.memory.textures, geo: renderer.info.memory.geometries }, at: worstAt(), gpu: gpuName, d: full && `${innerWidth}x${innerHeight}@${devicePixelRatio} dpr${dpr} ${gfx.q} cap${fps.cap || 'max'} hz${fps.hz}${fps.best ? '/' + fps.best : ''} prog${renderer.info.programs?.length || 0}${renderer.extensions && renderer.extensions.has('KHR_parallel_shader_compile') ? ' par' : ''} calls${renderer.info.render.calls}` }) });
const fps = initFps({ store });   // 30 أو 60 أو أعلى حاجة، باختياره (نسخة 193)
let quietT = Infinity;
let hitchN = 0, goodN = 0;
function adaptQuality(rawDt) {
  if (rawDt > .25 && hitchN < 2) { hitchN++; return; }   // وقفة لوحدها مش معناها إن الموبايل ضعيف: كانت بتخلّي الصورة مغبّشة طول اللعب (نسخة 183)
  fpsN++; fpsT += rawDt;
  if (fpsT < 2) return;
  // اللي اختار 30: بنقيس على 30 مش على 60، عشان السقف ميتحسبش بطء
  const rate = fpsN / fpsT, slow = fps.aim === 30; fpsN = 0; fpsT = 0; hitchN = 0;
  const good = rate > (slow ? 28 : 56);
  if (good) { if (++goodN >= 15) { goodN = 0; lowN = Math.max(0, lowN - 1); } } else goodN = 0;   // نص دقيقة سريعة: نجرّب نرجّع الدقة
  if (document.hidden || rawDt > .5 || settling || performance.now() < quietT) return;   // وقت التجهيز مش مقياس (نسخة 175)
  if (lite || params.has('fixdpr')) return;
  let nd = dpr;
  if (slow && rate < 26) lag30 = true;
  if (rate < (slow ? 25 : 40)) { nd = Math.max(1, dpr - .25); lowN++; }
  else if (good && lowN < 3) nd = Math.min(DPR_MAX, dpr + .25);
  if (rate < (slow ? 20 : 26) && sun.shadow.mapSize.x > 512) { sun.shadow.mapSize.set(512, 512); sun.shadow.map?.dispose(); sun.shadow.map = null; shadowTarget(renderer, sun); }
  else if (rate < (slow ? 18 : 24) && !shadowOff && dpr <= 1.25) shadowOff = 1; // آخر حل: من غير ضل (نسخة 164: من غير ما نجهّز الألوان من الأول)
  if (nd !== dpr) { dpr = nd; renderer.setPixelRatio(dpr); resize(); }
  // لو الموبايل مش مستحمل العالية (بطيئة أوي حتى بعد ما الدقة نزلت)، بنرجّعها عادية لوحدها مرة واحدة، إلا لو انت اللي اخترتها
  if (gfx.isHigh() && !store.get('gfx', null) && !params.get('gfx') && inGame) {
    if (rate < (slow ? 18 : 24) && dpr <= 1.25) gfxLowN++; else gfxLowN = 0;
    if (gfxLowN >= 3) { gfxLowN = 0; store.set('gfxAuto', 'normal'); applyGfx('normal', true); speed.gfx('auto'); toast('خلّيت جودة الصورة عادية عشان اللعبة تفضل سريعة على موبايلك 🖼️ تقدر ترجّعها عالية من الإعدادات', 4500); }
  }
}
let gfxLowN = 0, lag30 = false;
// الضل بيترسم من الأول بس وهو باين: بالليل وفي الضلمة مفيش شمس، فكان بيتحسب على الفاضي (نسخة 164)
let shadowOff = lite ? 1 : 0;
function needShadow() {
  if (place === 'night') { sun.shadow.intensity = 1; return dests.night.shadow(++shadowN); }   // ضل الكشاف (flash.js)
  sun.shadow.intensity = shadowOff ? 0 : 1;
  if (shadowOff || dests[place]?.noShadow || sun.intensity < .02) return false;
  return (++shadowN % (isMobile && (fps.cap !== 30 || lag30) ? 2 : 1)) === 0;   // على 30 الضل كل لقطة: نفس الشغل في الثانية، ومن غير ما يتأخر عن الجسم. إلا لو الموبايل مش ملاحق الـ30 نفسها
}
/* ============ الأصوات الحقيقية حسب اللي بيحصل ============ */
// كل شخصية (إنت وحبيبك) ليها صوت حسب اللي بتعمله وفين، وكل ما تبعد الصوت يوطى
const sndState = new Map();
let sndN = 0, envT = 0, alarmT = 0;
const camRight = new THREE.Vector3();
const insideHouse = (x, z) => Math.abs(x) < 8.2 && Math.abs(z) < 6.2;
function charInfo(c) {
  if (c === me) return { obj: state.obj, g: profile.g, mine: true };
  for (const o of others.values()) if (o.char === c) return { obj: o.data?.obj, g: o.data?.g || c.g, mine: false };
  return { obj: null, g: c.g, mine: false };
}
function stepName(x, z) {
  if (place === 'home') {
    // صوت الخطوة حسب الأرضية: بلاط في المطبخ والحمام، سجادة في أوضة النونة، خشب في الصالة وأوضة النوم، وزرع برّه (والعتبة رخام)
    if (!insideHouse(x, z)) return Math.abs(x + 4) < .8 && z > 5.9 && z < 7.4 ? 'stHard' : 'stGrass';
    if (z >= 0) return x >= 0 ? 'stTile' : 'stWood';
    return x < -1 ? 'stWood' : x < 3 ? 'stTile' : 'stCarpet';
  }
  if (dests[place]?.step) return dests[place].step(x, z);
  if (place === 'beach') return dests.beach?.inWater && dests.beach.inWater(x, z) ? 'splash' : 'stSand';
  return 'stHard';
}
const SOFT_SEATS = ['sofa', 'armchair', 'b_towel'];
function poseStart(c, s, m, at, info) {
  const obj = info.obj || '', o = { at };
  const later = (ms, n, x) => setTimeout(() => { if (s.mode === m) sfx(n, { at: { x: c.pos.x, z: c.pos.z }, ...x }); }, ms);
  switch (m) {
    case 'sit': case 'watch':
      if (place === 'cinema' || place === 'beach' || SOFT_SEATS.includes(obj)) sfx('sitSoft', o); else sfx('creak', o);
      break;
    case 'lie': case 'sleep': case 'nap': sfx('blanket', o); if (m !== 'lie' && s.seen) later(1300, 'yawn'); break;
    case 'eat': if (obj === 'fridge') sfx('latch', o); later(650, 'crunch'); break;
    case 'drink': if (obj === 'fridge') sfx('latch', o); later(700, 'drink'); break;
    case 'dine': sfx('cutlery', o); break;
    case 'take': if (obj === 'fridge') sfx('latch', o); break;
    case 'brew': sfx('switch', { at, vol: .5 }); loopOn(s.key, 'bubbles', { at, far: 8, vol: .9 }); break;
    case 'cook': sfx('tick', o); loopOn(s.key, 'fry', { at, far: 12 }); break;
    case 'bbq': loopOn(s.key, 'fry', { at, far: 14 }); loopOn(s.key + 'b', 'fire', { at, far: 12, vol: .6 }); break;
    case 'dishes': sfx('tapOn', o); loopOn(s.key, 'sink', { at, far: 12 }); break;
    case 'wash': sfx('tapOn', o); loopOn(s.key, 'faucet', { at, far: 11 }); break;
    case 'laundry': if (obj === 'clothes') break; sfx('switch', o); loopOn(s.key, 'washer', { at, far: 13 }); break;
    case 'water': sfx('pour', o); break;
    case 'feed': if (obj !== 'aquarium') { sfx('bubble', o); later(350, 'splash', { vol: .5 }); } break; // حوض السمك من غير صوت
    case 'guitar': sfx('guitar', { at, far: 18 }); break;
    case 'pet': sfx('meow', o); loopOn(s.key, 'purr', { at, far: 8 }); break;
    case 'laugh': sfx('laugh', { at, g: info.g }); break;
    case 'clean': sfx('wipe', o); break;
  }
}
function poseEnd(c, s, info) {
  loopOff(s.key); loopOff(s.key + 'b');
  const at = { x: c.pos.x, z: c.pos.z };
  if (s.t < .3) return;
  if (['dishes', 'wash'].includes(s.mode)) sfx('tapOff', { at });
  if (['lie', 'sleep', 'nap'].includes(s.mode)) sfx('cloth', { at, vol: .7 });
}
function poseTick(c, s, m, at, info, dt) {
  if (m === 'walk') {
    if (fun && fun.hs.owns(c)) return;   // خطوات الاستغماية ليها صوت على قد السرعة
    if ((s.st -= dt) <= 0) { s.st = Math.max(.2, Math.min(.5, .72 / (c.speed || 2.1))); sfx(stepName(at.x, at.z), { at, vol: info.mine ? 1 : .85, far: 13 }); }
    return;
  }
  s.k = (s.k || 0) - dt;
  if (s.k > 0) return;
  const o = { at };
  switch (m) {
    case 'swing': s.k = 1.43; sfx('creak', { at, vol: .55 }); break;
    case 'sit': if (info.obj === 'rocking') { s.k = 1.7; sfx('creak', { at, vol: .35 }); } else s.k = 99; break;
    case 'clean': s.k = .9; sfx('wipe', { at, vol: .8 }); break;
    case 'dishes': s.k = 1.1 + Math.random(); sfx('scrub', o); break;
    case 'eat': s.k = 1.9; if (s.t > 1) sfx('crunch', { at, vol: .8 }); break;
    case 'dine': s.k = 2.3; if (s.t > 1) sfx(s.n++ % 2 ? 'crunch' : 'cutlery', { at, vol: .7 }); break;
    case 'drink': s.k = 2.2; if (s.t > 1.5) sfx('gulp', o); break;
    case 'cook': case 'bbq': case 'chop': s.k = .45 + Math.random() * .3; if (!info.mine && !(m === 'chop' && kitchen && kitchen.cut.owner() === c)) sfx('chop', { at, vol: .7 }); break;
    case 'feedp': s.k = 2; if (!info.mine && s.t > .8) sfx('cutlery', { at, vol: .7 }); break;
    default: s.k = 99;
  }
  if (s.key) loopSet(s.key, { at }), loopSet(s.key + 'b', { at });
}
function poseAudio(c, dt) {
  let s = sndState.get(c);
  if (!s) { s = { mode: null, key: 'p' + (++sndN), t: 0, st: 0, n: 0, seen: false }; sndState.set(c, s); }
  const m = c.root.visible ? c.mode : 'idle';
  const at = { x: c.pos.x, z: c.pos.z }, info = charInfo(c);
  if (m !== s.mode) {
    if (s.mode) poseEnd(c, s, info);
    const first = s.mode === null;
    s.mode = m; s.t = 0; s.k = 0; s.n = 0; s.st = .05;
    if (!first && !(chores && chores.owns(c))) poseStart(c, s, m, at, info);
    s.seen = true;
  }
  s.t += dt;
  if (!(chores && chores.owns(c))) poseTick(c, s, m, at, info, dt);
}
// الأصوات اللي حواليك: التلفزيون، التلاجة، حوض السمك، النافورة، المطر، العصافير بالنهار والصراصير بالليل…
function envAudio(dt) {
  if ((envT += dt) < .25) return; envT = 0;
  const driving = drive.active;
  const home = place === 'home' && !driving && inGame;
  const lx = me ? me.pos.x : controls.target.x, lz = me ? me.pos.z : controls.target.z;
  const inside = home && insideHouse(lx, lz);
  const em = (key, on, name, it, o = {}) => on && it ? loopOn(key, name, { at: { x: it.x, z: it.z }, ...o }) : loopOff(key, .6);
  const I = world.items;
  em('em_tv', home && world.tv.on && !powerOut && !(tvApi && !tvApi.fake()), 'tv', I.tv, { far: 13 }); // المزيكا القديمة بس لو يوتيوب مش متاح
  em('em_fridge', home && !powerOut && !(dailyApi && dailyApi.fridgeOff()), 'fridge_hum', I.fridge, { far: 6, near: 1 });
  loopOff('em_fish', .3); // حوض السمك من غير صوت خالص (طلب محمد)
  em('em_fountain', home, 'fountain', I.fountain, { near: 1, far: 10, vol: inside ? .3 : 1 });
  em('em_fire', home && !!fireFx, 'fire', I.fire, { far: 16, vol: 1.2 });
  if (home && fireFx && (alarmT -= .25) <= 0) { alarmT = 3.5; sfx('smokeAlarm', { at: { x: I.fire.x, z: I.fire.z }, far: 18 }); }
  if (home && rain) loopOn('em_rain', 'rain', { vol: (inside ? .45 + .3 * (doors ? doors.frontOpen() : 0) : 1) * (rain.lv === 1 ? .4 : rain.lv === 2 ? .75 : 1) }); else loopOff('em_rain', 1);
  // جو المكان
  let amb = null, ambV = 1, amb2 = null, amb2V = 1;
  if (!inGame || driving) amb = null;
  else if (place === 'home') { amb = isNight ? 'amb_night' : 'amb_day'; ambV = (inside ? .4 + .35 * (doors ? doors.frontOpen() : 0) : 1) * (rain ? .3 : 1); } // صوت الشارع بيعلى وباب البيت مفتوح
  else if (place === 'beach') { amb = 'amb_sea'; amb2 = isNight ? 'amb_night' : 'amb_day'; amb2V = .5; }
  else if (place === 'food') { amb = 'amb_crowd'; ambV = .85; }
  else if (place === 'cinema') { amb = 'amb_crowd'; ambV = me.pos.z < 4.5 ? .05 : .45; }
  else if (place === 'fair') { amb = 'amb_crowd'; ambV = 1.1; amb2 = isNight ? 'amb_night' : 'amb_day'; amb2V = .4; }
  amb ? loopOn('amb1', amb, { vol: ambV }) : loopOff('amb1', 1.2);
  amb2 ? loopOn('amb2', amb2, { vol: amb2V }) : loopOff('amb2', 1.2);
  if (!driving) { loopOff('eng_lo', .4); loopOff('eng_hi', .4); }
}
// صوت موتور العربية بيعلى ويتقل مع السرعة
let engT = 0;
function carEngine(r, l = .6) {
  const now = performance.now(); if (now - engT < 90) return; engT = now; // 10 مرات في الثانية كفاية
  r = Math.max(0, Math.min(1, r || 0));
  loopOn('eng_lo', 'eng_lo', { vol: (1 - r * .75) * (.75 + l * .25), rate: .8 + r * .9 });
  loopOn('eng_hi', 'eng_hi', { vol: Math.pow(r, .9) * .95 * (.55 + l * .45), rate: .75 + r * .55 });
}
function soundUpdate(dt) {
  if (me) {
    camera.updateMatrixWorld(); camRight.setFromMatrixColumn(camera.matrixWorld, 0);
    const lx = drive.active ? camera.position.x : me.pos.x, lz = drive.active ? camera.position.z : me.pos.z;
    setListener(lx, lz, camRight.x, camRight.z);
    if (!(drive.active)) {
      poseAudio(me, dt);
      others.forEach(o => { if (o.data?.on) poseAudio(o.char, dt); });
    }
  }
  envAudio(dt);
  tickAudio(dt);
}

// لو حصلت غلطة في فريم، اللعبة تكمّل عادي بدل ما تقف
let frameErrN = 0;
// three.js مبيحدّثش عضم الشخصيات في الفريم اللي بعد رسم الضل (الضل على الموبايل فريم وفريم)، فالجسم كان بيتأخر فريم وهو بيتحرك (نسخة 159)
const freshBones = () => { if (renderer.info) renderer.info.render.frame++; };
// الرسم: الأماكن بتتحسب مرة، وبعدين حتت البيت الواقفة بتتجمع (batch.js)، وبعدين نرسم
const batch = params.has('nobatch') ? null : initBatch({ scene, renderer, shown: () => world.root.visible, ready: m => { if (!renderer.asyncPrograms) return true; const p = renderer.properties.get(m.material).currentProgram; return !!(p && p._used); } });
const cullPeople = initCull(scene);
// كام رسمة ورا الشاشة المغطية لحد ما مفيش حاجة ناقصة (نسخة 175)
let drawN = 0;
const nextF = () => new Promise(r => { let d = 0; const f = () => { if (!d) { d = 1; r(); } }; requestAnimationFrame(f); setTimeout(f, 120); });
// كارت الشاشة خلّص كل اللي اتبعتله فعلًا (أول رسمة لكل لون بتاخد وقت عنده لوحده)
async function gpuDone(max = 4000) {
  const gl = renderer.getContext(); if (!gl.fenceSync) return; const t0 = performance.now(), f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
  while (f && performance.now() - t0 < max) { await nextF(); const s = gl.clientWaitSync(f, 0, 0); if (s !== gl.TIMEOUT_EXPIRED) break; }
  f && gl.deleteSync(f);
}
async function drawn(max = 40) { for (let n = drawN, i = 0; i < 90; i++) { await nextF(); if (drawN >= n + 2 && (!renderer.skipped || drawN > n + max)) break; } await gpuDone(); await nextF(); await gpuDone(1500); }
function draw(cam, dt) { const t0 = performance.now(); draw0(cam, dt); speed.draw(performance.now() - t0); }
function draw0(cam, dt) {
  if (holdDraw) return;
  warm.tick(dt * 1000); drawN++;
  const hb = HUB(); if (hb) { const s = hb.screen(cam); if (s) { renderer.render(s.scene, s.cam); return; } }   // جهاز ألعاب الصالة: ملو الشاشة أو على التلفزيون
  freshBones(); scene.matrixWorldAutoUpdate = true; cullPeople(dt);
  if (batch) { scene.updateMatrixWorld(); batch.update(dt); scene.matrixWorldAutoUpdate = false; }
  renderer.render(scene, cam); scene.matrixWorldAutoUpdate = true;
  if (hb) hb.after();
}
const PERF = params.has('perftest') && params.has('local') ? (window.__fms = []) : null;   // قياس السرعة بس
function frame(ts) {
  if (ts && !fps.gate(ts)) { requestAnimationFrame(frame); return; }   // سقف الفريمات
  const p0 = performance.now(), d0 = drawN;
  try { frame0(ts); }
  catch (e) {
    if (frameErrN++ < 5) { console.error(e); try { const a = store.get('errs', []); a.push([Date.now(), 'frame: ' + String(e && e.message || e).slice(0, 200)]); store.set('errs', a.slice(-20)); } catch { } }
    // حتى لو حاجة وقعت في الفريم، الصورة تترسم (عشان الشاشة متقفش على صورة قديمة نص محمّلة)
    try { scene.matrixWorldAutoUpdate = true; if (drawN === d0 && !holdDraw) renderer.render(scene, camera); } catch { }   // اترسمت خلاص؟ منرسمهاش تاني (نسخة 183)
    requestAnimationFrame(frame);
  }
  speed.js(performance.now() - p0);
  if (PERF) PERF.push(performance.now() - p0);
}
// كل جزء في اللعبة لوحده (نسخة 174): غلطة في جزء واحد بتوقّف الجزء ده في اللقطة دي بس، واللعبة كلها تكمّل. وسببها بيتسجّل في «errs»
const partErr = new Map();
let curPart = '';
function part(name, f) {
  curPart = name; const t0 = performance.now(); try { f(); } catch (e) {
    const n = (partErr.get(name) || 0) + 1; partErr.set(name, n);
    if (n === 1) { console.error(name, e); try { const a = store.get('errs', []); a.push([Date.now(), name + ': ' + String(e && e.message || e).slice(0, 120) + ' @ ' + String(e && e.stack || '').split('\n').slice(0, 3).join(' < ').slice(0, 220)]); store.set('errs', a.slice(-20)); } catch { } }
  }
  speed.part(name, performance.now() - t0);
}
// بيت الصحاب: اللي مش باين في الشاشة أو في مكان تاني مبيترسمش ومبيتحسبش عضمه (نسخة 179)
const cullF = new THREE.Frustum(), cullM = new THREE.Matrix4(), cullS = new THREE.Sphere(), NOOP = () => { };
function cullMates() {
  if (!K.fr) return;
  cullF.setFromProjectionMatrix(cullM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  others.forEach(o => {
    const c = o.char, m = c.model; if (!m) return; const p = c.root.position;
    cullS.center.set(p.x, p.y + .9, p.z); cullS.radius = 2.1;
    const off = place !== 'road' && (o.data?.on && (o.data.place || 'home') !== place || (me && Math.hypot(p.x - me.pos.x, p.z - me.pos.z) > 1.7 && !cullF.intersectsSphere(cullS)));
    if (off === !!m._off) return; m._off = off; m.visible = !off;
    if (off) m.updateMatrixWorld = NOOP; else { delete m.updateMatrixWorld; m.updateMatrixWorld(true); }
  });
}
function frame0(ts) {
  if (needShadow()) renderer.shadowMap.needsUpdate = true;
  const rawDt = clock.getDelta(), dt = Math.min(rawDt, window.__dtMax || .1), t = clock.elapsedTime;   // __dtMax: للتجربة بس على جهاز بطيء
  adaptQuality(rawDt); speed.tick(); fps.count();
  wetK += ((rain ? .6 + .12 * (rain.lv || 1) : 0) - wetK) * Math.min(1, dt * .6); if (Math.abs(wetK - wetS) > .05) skyT = 0;
  if ((skyT -= dt) <= 0) { updateSky(); skyT = 5; }
  part('joy', () => { updateJoy(dt); });
  if (HUB()) part('hub', () => { HUB().tick(dt, t); }); if (ps) ps.update(dt);
  part('apart', () => { apart.update(dt); });
  if (dests[place]?.pre) dests[place].pre(dt);   // راكب لعبة: الجسم بيتعدل قبل ما يتحرك (الملاهي)
  part('kiss0', () => { couple && couple.kiss.pre(); });
  part('lift', () => { lift && lift.pre(dt); });
  part('me', () => { if (me) me.update(dt); });
  if (preview) preview.update(dt);
  part('cull', cullMates);
  others.forEach(o => part('other', () => { if (K.fr && o.data?.on && (o.data.place || 'home') !== place && o.char.model?._off) return; if (o.jr) joyRemoteTick(o, dt); o.char.update(dt); }));
  // أماكن فيها درجات ومستويات (صالة السينما): الرجل على مستوى الأرض اللي واقف عليها
  const ven = dests[place]?.height ? dests[place] : null; if (ven) venueCtx.chars().forEach(c => { c.floorY = ven.height(c.pose ? c.pose.backX : c.pos.x, c.pose ? c.pose.backZ : c.pos.z); if (!c.pose) c.root.position.y = c.floorY; });
  // الضهر بيسند الأول، وبعدين الإيدين بتتظبط على مكانها الجديد، وبعدين الحاجات اللي بين الاتنين (نسخة 150)
  if (place === 'home') { seatLean(me); others.forEach(o => seatLean(o.char)); }
  part('couple', () => { couple && couple.post(dt, t); K.api && K.api.post(dt, t); });
  part('hunger', () => { hungerApi && hungerApi.update(dt); });
  part('pay', () => { payPost(); });
  part('kitchen', () => { kitchen && kitchen.update(dt, t); });
  part('pillow', () => { pillow && pillow.update(dt, t); });
  part('guests', () => { guests && guests.update(dt, t); }); aiTalk.update();
  part('inhome', () => { inhome && inhome.tick(dt); });
  part('shop', () => { shop && shop.update(dt, t); });
  part('bath', () => { bath && bath.update(dt, t); });
  part('sleep', () => { sleepApi && sleepApi.update(dt, t); });
  part('life', () => { lifeApi && lifeApi.update(dt, t); });
  part('toilet', () => { toiletApi && toiletApi.update(dt, t); });
  part('daily', () => { dailyApi && dailyApi.update(dt, t); });
  part('real', () => { if (place === 'home') real && real.update(dt, t); });
  part('real2', () => { if (place === 'home') real2 && real2.update(dt, t); else real2 && real2.away && real2.away(); });
  part('chores', () => { if (chores) chores.update(dt, place === 'home' ? choreMates() : []); });
  part('live', () => { liveApi && liveApi.frame(dt); });
  part('rooms', () => { rooms && rooms.update(dt); });
  part('follow', () => { updateFollow(dt); });
  part('pets', () => { updateCat(dt); });
  part('gfx', () => { gfx.tick(dt); gfx.lampsUpdate(lampLights, place === 'home', 1 - skyDay); });
  part('baby', () => { babyApi && babyApi.update(dt); });
  part('kiss', () => { couple && couple.kiss.post(dt); });   // بعد كل حاجة بتميّل الجسم، عشان الشفايف تتقابل بالظبط
  part('lift2', () => { lift && lift.post(dt, t); });
  part('cover', () => { kitchen && kitchen.late(dt); });   // بعد ما النايم ياخد وضعه (sleep.js وnap.js)
  part('duel', () => { duel && duel.update(dt); }); part('wish2', () => { if (wishes) { wishes.tick(dt); wishes.post(dt); } });
  if (ps) part('ps', () => { ps.post(dt); }); if (babyApi && babyApi.kbPost) part('kbath', () => { babyApi.kbPost(dt); }); if (place !== 'home' && dests[place]?.post) part('vpost', () => dests[place].post(dt));
  part('gaze', () => { gaze.update(dt, t); });
  if (HUB()?.on) part('hubpose', () => HUB().pose());
  // خطوات
  part('sound', () => { soundUpdate(dt); });
  // المرجيحة
  if (world.swing) {
    const swingers = [me, ...[...others.values()].map(o => o.char)].filter(c => c && c.mode === 'swing');
    // كل ما حبيبك يزقّك المرجيحة بتعلى، وبتهدى لوحدها بالراحة
    // نفس لحظة المرجيحة عند الاتنين (وقت السيرفر)، عشان إيد اللي بيزق تلمسها في وقتها
    const amp = .22 + (couple ? couple.swingAmp() : .35) * .55, ph0 = net.now() * .0022, target = swingers.length ? Math.sin(ph0) * amp : 0;
    world.swing.pivot.rotation.x += (target - world.swing.pivot.rotation.x) * Math.min(1, dt * 6);
    swingers.forEach(c => { seatV.set(0, -1.9, 0); world.swing.pivot.localToWorld(seatV); c.root.position.set(seatV.x, seatV.y + .035, seatV.z);
      c.swingPose && c.swingPose(world.swing.pivot.rotation.x, sd => world.swing.pivot.localToWorld(new THREE.Vector3(sd === 'L' ? .3 : -.3, -1.2, 0)), dt); });
    if (kitchen && couple) { const b = swingers[0], P = b && [me, ...[...others.values()].map(o => o.char)].find(c => c && c.mode === 'push' && !(c.path && c.path.length)), sp = P && couple.pushSpot();
      part('swing', () => { if (sp) { const L = Math.hypot(sp.x - sp.sx, sp.z - sp.sz) || 1; P._care = 'push'; kitchen.care.swing(dt, { push: P, sit: b, ph: Math.atan2(Math.sin(ph0 - .3), Math.cos(ph0 - .3)), ph0: ph0 - .3, A: amp, spot: { x: sp.sx, z: sp.sz }, dir: { x: (sp.x - sp.sx) / L, z: (sp.z - sp.sz) / L }, fresh: couple.swingFresh(), free: (x, z) => grid.freeAt(x, z) }); } else kitchen.care.swing(dt, {}); }); }
  }
  // الجيتار: بيتشال في الإيد وانت بتعزف، وبيرجع مكانه بعدها
  if (world.items.guitar) {
    let playing = false;
    [me, ...[...others.values()].map(o => o.char)].forEach(c => {
      if (!c) return;
      const on = c.mode === 'guitar' && c.root.visible;
      if (on) playing = true;
      if (on && !c.heldGuitar) { const g = world.F.guitar(); g.position.set(-.3, c.g === 'f' ? .86 : .88, .2); g.rotation.set(0, 0, -1.0); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); c.root.add(g); c.heldGuitar = g; }
      else if (!on && c.heldGuitar) { c.root.remove(c.heldGuitar); c.heldGuitar = null; }
    });
    world.items.guitar.obj.visible = !playing;
  }
  [me, ...[...others.values()].map(o => o.char)].forEach(c => c && c.settle && c.settle());
  if (drive.active) {
    drive.update(dt, t);
    tvApi && tvApi.update(dt, t, tvLight); updateLightPool(dt);
    draw(camera, dt); part('tags', updateTags); requestAnimationFrame(frame); return;
  }
  // الكاميرا
  const tpc = cam3On(); if (!tpc && cam3 && cam3.driving) { const own = camOwned(); cam3.release(); if (build && build.active) topView(); else if (own) controls.target.set(me.pos.x, 0, me.pos.z); }   // تعديل البيت دايمًا من فوق
  if (tpc) { cam3.update(dt); controls.target.set(me.pos.x, 0, me.pos.z); }
  if (tpc && !camHint && !(fun && fun.hs.active) && drawN > 400 && $('modal').classList.contains('hide') && $('panel').classList.contains('hide')) { camHint = 1; store.set('camHint', 1); toast('لفّ الكاميرا بصباعك في أي حتة فاضية، وهي بترجع ورا ضهرك لوحدها وإنت ماشي', 5200); }
  if (!tpc && follow && me && inGame && !(build && build.active) && !(pics && pics.camHold()) && !garage.on && !(toiletApi && toiletApi.camHold())) {
    lastT.copy(controls.target);
    // بنتبع الشخصية يمين وشمال وقدام وورا بس، من غير ما نلمس الارتفاع (نسخة 135): قبل كده الهدف كان بينزل لتحت كل فريم
    // والكاميرا تنزل معاه، فلما مكان الاسم يرفع الهدف (headUp) الكاميرا كانت بتغطس وتقرّب لوحدها لحد ما تبقى ورا الشخصية على طول
    controls.target.lerp(v3.set(me.pos.x, controls.target.y, me.pos.z), Math.min(1, dt * 3));
    camera.position.add(lastT.sub(controls.target).negate());
  }
  // حدود الكاميرا: الكاميرا بتتحرك مع الهدف لما يتحبس على الحد (نسخة 133). قبل كده الهدف كان بيقف على الحد والكاميرا تكمّل ماشية،
  // فكانت بتقرّب لوحدها وتعدّي الشخصية
  if (!tpc) { const cx = Math.max(-16, Math.min(16, controls.target.x)), cz = Math.max(dests[place]?.camZ ?? -11, Math.min(17, controls.target.z));
    camera.position.x += cx - controls.target.x; camera.position.z += cz - controls.target.z; controls.target.x = cx; controls.target.z = cz; }
  // مكان للاسم فوق الراس: لو الاسم هيخبط في الأزرار اللي فوق، بنرفع نقطة الكاميرا (والكاميرا معاها) فالشخصية تنزل شوية
  const hu0 = headUp;
  if (tpc) headUp = 0;
  else if (KB.on || !$('chat').classList.contains('hide')) { }   // وإنت في الشات الكاميرا مبتتحركش: الفقاعة و«بيكتب» فوق الراس كانوا بيرفعوها وينزلوها مع كل رسالة (نسخة 193)
  else if (tagOver > 0) headUp = Math.min(1.6, headUp + dt * (1 + tagOver / 60));
  else if (tagOver < -70) headUp = Math.max(0, headUp - dt * .6);
  if (headUp !== hu0 && !tpc) camera.position.y += headUp - hu0;
  { const y0 = placeY; placeY += ((ven && me ? ven.height(me.pos.x, me.pos.z) : 0) - placeY) * Math.min(1, dt * 6); if (placeY !== y0 && !tpc) camera.position.y += placeY - y0; }
  if (!(cam3 && cam3.wants() && toiletApi && toiletApi.camHold())) controls.target.y = (window.__camY || 0) + headUp + placeY;
  const wcNear = cam3 && cam3.wants() && toiletApi && toiletApi.camHold(); controls.minDistance = wcNear ? .6 : 4.5; controls.maxPolarAngle = wcNear ? 1.5 : 1.22;   // تحت السقف: كاميرا الباب جوه الحمام نفسه
  if (toiletApi && toiletApi.camHold()) toiletApi.cam(dt);
  controls.dampingFactor = 1 - Math.pow(.92, dt * 60); if (!tpc) controls.update(dt); if (dests[place]?.cam) venueCam(dests[place], dt); else venOwn = false; if (HUB()?.on) HUB().cam(dt, t);
  const kissCam = (couple ? couple.kiss.camera(camera) : null) || (place === 'home' && babyApi && babyApi.lull ? babyApi.lull.camera(camera, dt) || babyApi.kbath.camera(camera, dt) || babyApi.kskill.camera(camera, dt) : null) || (place === 'home' && duel ? duel.camera(camera, dt) : null) || (place === 'home' && wishes ? wishes.camera(camera, dt) : null) || (place !== 'home' && dests[place]?.cam2 ? dests[place].cam2(camera, dt) : null), cutCam = kissCam || (place === 'home' && kitchen ? kitchen.cutCam() || (chores && chores.camera()) : null);   // عينيك وانت بتقطّع على اللوح (نسخة 195)
  cutT = cutCam && tpc ? cutT + dt : 0; if (cutT > 1.1) cam3.snap();   // وهي واخدة لقطة قريبة، كاميرا الكتف بترجع ورا ضهره، فلما اللقطة تخلص تلاقيها في مكانها
  if (place === 'home') { pics && pics.update(dt); const dc = cutCam || camera, fw = !!cam3 && cam3.wants() && (tpc || (!(build && build.active) && !garage.on && (cutCam ? kissCam ? kissCam.inside : true : cam3.full(dc, camAt()))));
    updateWalls(world, dc, fw ? 1 : dt, fw || (kissCam ? kissCam.inside : !!cutCam)); roofOn = tpc && !cutCam || fw && (dc.position.y < 2.56 || Math.abs(dc.position.x) > 8.3 || Math.abs(dc.position.z) > 6.3); } else pics && pics.camHold() && pics.stop();
  if (pics && pics.camHold()) pics.cam(dt); if (garage.on) { if (place === 'home') garage.cam(dt); else garage.close(); }
  camBlend(dt, cutCam ? 'cut' : venOwn ? 'ven' : tpc ? 'tp' : 'orb', cutCam); if (cam3) { const C = camera.position; cam3.setRoof(place === 'home' && roofOn && !(camMix && C.y > 2.5 && Math.abs(C.x) < 9 && Math.abs(C.z) < 7), skyDay); }
  updateLightPool(dt);
  part('place', () => { if (place !== 'home' && dests[place]) dests[place].anims.forEach(f => f(dt, t)); });
  part('clash', () => { seatClash(dt); if (!(couple && couple.holding) && !(lift && lift.on)) spaceClash(dt); });
  part('outing', () => { outing && outing.update(dt); });
  part('trip', () => { updateTrip(dt, t); });
  part('prank', () => { prank && prank.update(dt, t); });
  part('story', () => { story && story.update(dt, t); });
  part('fun', () => { fun && fun.update(dt, t); });
  if (place === 'home') { part('fire', () => { if (fireApi) { fireApi.update(dt); fireFx = fireApi.on() || null; } }); part('thief', () => { thief && thief.update(dt); }); part('doors', () => { doors && doors.update(dt); }); part('weather', () => { if (weather) { weather.update(dt, t); syncRain(); } if (rain) rain.lines.visible = true; animRain(dt); }); }
  else if (rain) { rain.lines.visible = !!VENUES[place]; if (rain.lines.visible) animRain(dt); }   // في الخروجات كان المطر واقف في الهوا وجوه السينما والمطعم (نسخة 235)
  if (world.tv.on && (tvT += dt) > .08) { tvT = 0; drawTV(t); }
  if (tvApi) tvApi.update(dt, t, tvLight); else tvLight.intensity = world.tv.on && !powerOut ? 1.5 + Math.sin(t * 7) * .4 : 0;
  // الهدية جنب الباب مش في سكّة اللي داخل، ومحدش بيعدّي من جواها (نسخة 189)
  if (world.items.gift && world.items.gift.obj.visible !== !!world.giftOn) { const g = world.items.gift; world.giftOn = g.obj.visible; homeGrid[world.giftOn ? 'blockRect' : 'unblockRect'](g.x, g.z, .55, .55, g.ry, .18); }
  if (ringT > 0) { ringT -= dt * 1.6; ringM.material.opacity = Math.max(0, ringT); ringM.scale.setScalar(1 + (1 - ringT) * .8); }
  // هزة الكاميرا (لما تصحى مخضوض)
  let shk = null;
  if (shakeT > 0) { shakeT -= dt; const a = shakeA * Math.max(0, shakeT / shakeD); shk = v3.set((Math.random() - .5) * a, (Math.random() - .5) * a, (Math.random() - .5) * a).clone(); camera.position.add(shk); }
  const lit = roomLight(dt); draw(cutCam || (place === 'home' ? peekFrame() : camera), dt); if (lit) roomLightOff();
  if (shk) camera.position.sub(shk);
  part('tags', () => { updateTags(); spreadTags(dt); });
  if (camKeep.on) { camKeep.on = false; camera.position.copy(camKeep.p); camera.quaternion.copy(camKeep.q); camera.fov = camKeep.f; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
  requestAnimationFrame(frame);
}

/* ============ تثبيت على الشاشة الرئيسية ============ */
const standalone = inApp || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ua = navigator.userAgent, isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let installEvt = null;
// sw.js بيتسجّل من index.html بعد ما اللعبة تفتح (نسخة 153)
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; showInstallBtns(); });
addEventListener('appinstalled', () => { installEvt = null; store.set('installed', true); showInstallBtns(); toast('اتحطّت على الشاشة الرئيسية 🎉'); });
function showInstallBtns() {
  const show = !standalone && !store.get('installed', false);
  ['btnInstall', 'btnInstall2'].forEach(id => $(id).classList.toggle('hide', !show));
}
async function install() {
  sfx('pop');
  if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; if (r.outcome === 'accepted') store.set('installed', true); installEvt = null; showInstallBtns(); return; }
  if (isIOS) {
    const safari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    modal(`<h3 style="margin:0">📲 حطّها على الشاشة الرئيسية</h3>
      ${safari ? '' : '<p style="color:var(--pri2);font-weight:700;margin:6px 0 0">الأحسن تفتح اللينك من Safari 🧭</p>'}
      <div class="steps"><div><b>1</b><span style="flex:1">دوس على زرار المشاركة <i>⬆️</i> اللي تحت (أو فوق)</span></div>
      <div><b>2</b><span style="flex:1">انزل واختار <span dir="ltr">"Add to Home Screen"</span> أو "إضافة إلى الشاشة الرئيسية" <i>➕</i></span></div>
      <div><b>3</b><span style="flex:1">دوس <span dir="ltr">"Add"</span> أو "إضافة" فوق على اليمين ✅</span></div></div>
      <p style="color:var(--muted);font-size:14px">هتلاقي أيقونة بيتنا 🏠 جنب تطبيقاتك، وتفتح ملو الشاشة زي أي تطبيق</p>`);
  } else {
    modal(`<h3 style="margin:0">📲 حطّها على الشاشة الرئيسية</h3>
      <div class="steps"><div><b>1</b><span style="flex:1">افتح اللينك من Chrome <i>🌐</i></span></div>
      <div><b>2</b><span style="flex:1">دوس على التلات نقط <i>⋮</i> اللي فوق</span></div>
      <div><b>3</b><span style="flex:1">اختار <span dir="ltr">"Add to Home screen"</span> أو "تثبيت التطبيق" <i>➕</i></span></div></div>
      <p style="color:var(--muted);font-size:14px">هتلاقي أيقونة بيتنا 🏠 جنب تطبيقاتك</p>`);
  }
}
$('btnInstall').onclick = install; $('btnInstall2').onclick = install;
showInstallBtns();

/* ============ تشغيل ============ */
(async () => {
  updateSky();
  // شاشة التحميل بتفضل لحد ما ألوان البيت تجهز، فأول ما تفتح تلاقيها سلسة (نسخة 175)
  const opening = lite && !renderer.asyncPrograms ? Promise.resolve() : settle(9000);
  requestAnimationFrame(frame);
  window.__stage && window.__stage('net');
  // (نسخة 179) النت البطيء بنستناه لحد ما يرد، مهما طوّل. قبل كده كنا بعد 15 ثانية بندخّلك بيت تجربة فاضي شبه بيتكم. التجربة بقت بزرار لوحده
  if (params.has('local')) net = new LocalNet();
  else {
    let real = null; const conn = createNet().then(n => (real = n));
    net = await new Promise(res => { link.wait(conn, { after: 6000, trial: true, onTrial: () => { conn.then(() => link.ready()); res(new LocalNet()); } }).then(res); });
    if (real) $('btnTrial').classList.remove('hide');
  }
  window.__started = true;
  if ($('ldMsg')) $('ldMsg').textContent = 'ثواني والبيت يفتح…';
  opening.then(() => { $('loading').classList.add('hide'); speed.opened(); quietT = performance.now() + 5000; });
  initPulse({ crumb: () => JSON.stringify({ v: window.__VER, pl: place, m: me && me.mode, p: me && [+me.pos.x.toFixed(1), +me.pos.z.toFixed(1)], o: state.obj, a: state.act, maid: lifeApi && lifeApi.maidHere() ? lifeApi.maidChar().mode : 0, part: curPart, ev: evNow && evNow.type, q: gfx.q, d: dpr, prog: renderer.info && renderer.info.programs && renderer.info.programs.length, on: others.size, busy }) });
  const went = initLobby(); gate.start(net);
  if (trialAsked) startTrial(); else if (!went) resumeIfCrashed();
  if (params.has('debug')) window.__g = { K, apart, garage, get me() { return me; }, get live() { return liveApi; }, world, useItem, emote, camera, controls, tap, scene, others, setTV, onPlayers, onChat, onEvent, get net() { return net; }, reward, completeTask, get todays() { return todays; }, openShop, openTasks, get versus() { return versus; }, get baby() { return babyApi; }, get prank() { return prank; }, get story() { return story; }, get fun() { return fun; }, FACE, applyMyFace, startTrip, get drive() { return drive; }, eventTick, get evNow2() { return evNow; }, enterPlace, dests, get place() { return place; }, SLEEP, playMini, get evNow() { return evNow; }, joy, buy, payAnim, get payFx() { return payFx; } };
  if (params.has('auto')) { $('pName').value = params.get('auto'); $('btnCreate').click(); }
})();
