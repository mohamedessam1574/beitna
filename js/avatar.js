// شخصيات 3D جاهزة (Kenney Mini Characters - CC0) بحركات حقيقية
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { Character, gateStep } from './character.js?v=257';
import { skinFace } from './face.js?v=257';
import { lookModel } from './looks.js?v=257';
import { dressGar } from './garments.js?v=257';
import { clearArm, clearIdleArms, seatFeet, sitDown, standUp, risePose, floorFeet, restHands, grip, handTo, swingPose, palmFrame, clearHand, surface } from './body.js?v=257';
import { gait } from './gait.js?v=257';

// شخصيات واقعية (Quaternius Universal Base Characters - CC0) + الكرتونية القديمة
export const MODELS = {
  m: ['rb_m_1', 'rb_m_2', 'rb_m_3', 'rb_m_4'],
  f: ['rb_f_1', 'rb_f_2', 'rb_f_3', 'rb_f_4', 'rb_f_5'],
};
// 👵👴 الحموات (نسخة 187): أربع شخصيات كبار في السن، مش بتظهر في اختيار الشخصية. الموديل نفسه من غير حركات، والحركات مستلفة من شخصيات اللعبة (نفس العضم)
export const ELDERS = { rb_f_mm: .945, rb_f_mf: .925, rb_m_dm: .975, rb_m_df: .955, rb_f_ma: .93 };
export const thumbOf = name => 'icons/' + name.replace('mini_male_', 'm_').replace('mini_female_', 'f_') + '.png';
const isReal = n => n && (n.startsWith('real_') || n.startsWith('rb_'));
const isRb = n => n && n.startsWith('rb_');
const texL = new THREE.TextureLoader(), masks = {};
const maskOf = g => masks[g] || (masks[g] = (() => { const t = texL.load(`models/real_${g}_mask.png?v=3`); t.flipY = false; t.colorSpace = THREE.NoColorSpace; return t; })());
const REF_SKIN = new THREE.Color('#e9bf98');
// لبس الشخصية الواقعية: بنلوّن التيشيرت والبنطلون والجزمة فوق الجسم
function dressReal(ch, m) {
  const g = ch.g === 'f' ? 'f' : 'm';
  ch.realU = { uShirt: { value: new THREE.Color() }, uPants: { value: new THREE.Color() }, uShoe: { value: new THREE.Color('#2e2e30') }, uSkin: { value: new THREE.Color(1, 1, 1) }, uHair: { value: new THREE.Color() }, uMask: { value: maskOf(g) } };
  const U = ch.realU;
  m.traverse(o => {
    if (!o.isMesh) return;
    const n = o.material.name || '';
    if (/Superhero/i.test(n)) {
      const mt = o.material.clone();
      mt.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, { uMask: U.uMask, uShirt: U.uShirt, uPants: U.uPants, uShoe: U.uShoe, uSkin: U.uSkin });
        sh.fragmentShader = 'uniform sampler2D uMask; uniform vec3 uShirt; uniform vec3 uPants; uniform vec3 uShoe; uniform vec3 uSkin;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          vec3 mk = texture2D(uMask, vMapUv).rgb;
          float lum = dot(diffuseColor.rgb, vec3(.299, .587, .114));
          float sh2 = mix(1.0, clamp(lum / 0.42, 0.7, 1.2), 0.1);
          float det = clamp(pow(lum / 0.30, 0.85), 0.5, 1.35);
          vec3 hueAdj = clamp((diffuseColor.rgb / max(lum, 1e-3)) / vec3(1.73, .75, .37), vec3(.5), vec3(2.2));
          vec3 base = uSkin * det * mix(vec3(1.0), hueAdj, .35);
          totalEmissiveRadiance += uSkin * 0.1 * (1.0 - clamp(mk.r + mk.g + mk.b, 0.0, 1.0));
          base = mix(base, uShirt * sh2, mk.r);
          base = mix(base, uPants * sh2, mk.g);
          base = mix(base, uShoe * sh2, mk.b);
          diffuseColor.rgb = base;
          float cloth = clamp(mk.r + mk.g + mk.b, 0.0, 1.0);`).replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * (1.0 - 0.92 * cloth);');
      };
      mt.customProgramCacheKey = () => 'realbody';
      o.material = mt;
    } else if (/Hair/i.test(n)) {
      const mt = o.material.clone();
      mt.onBeforeCompile = sh => {
        sh.uniforms.uHair = U.uHair;
        sh.fragmentShader = 'uniform vec3 uHair;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          float hl = dot(diffuseColor.rgb, vec3(.299, .587, .114));
          diffuseColor.rgb = uHair * clamp(hl * 2.6, 0.35, 1.6);`);
      };
      mt.customProgramCacheKey = () => 'realhair';
      o.material = mt;
    }
  });
  applyRealLook(ch);
}
function applyRealLook(ch) {
  const U = ch.realU; if (!U) return;
  const L = ch.look || {};
  U.uShirt.value.set(L.shirt || '#e2574c'); U.uPants.value.set(L.pants || '#2f3e5c'); U.uHair.value.set(L.hair || '#1f1a17');
  U.uSkin.value.set(L.skin || '#f6d7bf');
}

// 👕 لبس الشخصيات: بنلوّن الهدوم بس (الجلد زي ما هو) بماسك متعمل لكل شخصية من الـUV وعضم الجسم
export const OUTFITS = {
  home: { n: 'لبس البيت', ic: '🏠' },
  out: { n: 'لبس خروج', ic: '👔', m: ['#22314f', '#c9b48c', '#4a3426'], f: ['#7d2440', '#1c1c22', '#141414'] },
  pj: { n: 'بيجامة', ic: '🌙', m: ['#86a9d6', '#86a9d6', '#d8d2c8'], f: ['#f0a6c2', '#f0a6c2', '#ece3d9'], pat: 1 },
  sport: { n: 'لبس رياضة', ic: '🏃', m: ['#ececec', '#2a2b31', '#f4f4f4'], f: ['#3fb0b0', '#2a2b31', '#f4f4f4'] },
  // لبس بجد فوق الجسم (garments.js، نسخة 142): لكل واحد لبسه
  suit: { n: 'بدلة الشغل', ic: '👔', g: 'm', gar: 'suit' },
  leather: { n: 'جاكيت جلد', ic: '🧥', g: 'm', gar: 'leather' },
  track: { n: 'ترينج جيم', ic: '🏋️', g: 'm', gar: 'track' },
  galab: { n: 'جلابية', ic: '🕌', g: 'm', gar: 'galab' },
  galabh: { n: 'جلابية بيت', ic: '🏠', g: 'm', gar: 'galabh', hide: 1 },
  evening: { n: 'فستان سهرة', ic: '👗', g: 'f', gar: 'evening' },
  dress: { n: 'فستان خروج', ic: '🌸', g: 'f', gar: 'dress' },
  abaya: { n: 'عباية', ic: '🧕', g: 'f', gar: 'abaya' },
  homeset: { n: 'طقم بيت', ic: '🩷', g: 'f', f: ['#f3b6c8', '#8d8d99', '#f0e6dc'] },
  bride: { n: 'فستان الفرح', ic: '👰', g: 'f', gar: 'bride', hide: 1 },
  doctor: { n: 'بالطو الدكتور', ic: '🩺', g: 'm', gar: 'doctor', hide: 1 },
  maid: { n: 'لبس الخدامة', ic: '🧹', g: 'f', gar: 'maidu', hide: 1 },
  fixer: { n: 'لبس الصنايعي', ic: '🧰', g: 'm', m: ['#35506e', '#2c4058', '#3a2c20'], hide: 1 },
  waiter: { n: 'لبس الجرسون', ic: '🍽️', g: 'm', gar: 'waiter', hide: 1 },
  swim: { n: 'لبس البحر', ic: '🏖️', gar: { m: 'swimm', f: 'swimf' }, hide: 1 },
  fireman: { n: 'بدلة المطافي', ic: '🚒', g: 'm', gar: 'fireman', hide: 1 },
};
const CLOTH_REF = { rb_m_1: [.307, .169, .337], rb_m_2: [.14, .357, .303], rb_m_3: [.329, .345, .327], rb_m_4: [.255, .403, .453], rb_f_1: [.494, .316, .158], rb_f_2: [.486, .279, .141], rb_f_3: [.522, .541, .365], rb_f_4: [.668, .331, .205], rb_f_5: [.368, .321, .214], rb_m_dm: [.217, .3, .157], rb_m_df: [.432, .511, .164] };
// خصل الشعر شرايح مسطّحة: لمبة ورا الراس كانت بتلمع عليها أبيض صرف في الضلمة (نسخة 190). لمعة الشعر خفيفة ومن غير حرف منوّر
// ووش الخصلة دايمًا ناحية الكاميرا، عشان النور اللي ورا ميبانش عليها من قدام
export const hairLit = f => f.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n if (dot(normal, vViewPosition) < 0.) normal = -normal;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor *= .45; material.specularF90 = .05;');
export function matteHair(mt) { if (mt.userData.matte) return mt; mt.userData.matte = 1; const H = mt.userData.sway = { uHr: { value: new THREE.Vector3() }, uHh: { value: new THREE.Vector3() } };   // الشعر الطويل بيتدلّى ويتهز وهي متشالة (lift.js)، وصفر في أي وقت تاني
  mt.onBeforeCompile = sh => { Object.assign(sh.uniforms, H); sh.fragmentShader = hairLit(sh.fragmentShader);
    sh.vertexShader = 'uniform vec3 uHr; uniform vec3 uHh;\n' + sh.vertexShader.replace('#include <skinning_vertex>', `#include <skinning_vertex>
      if (uHr.y != 0.0) { mat3 hM = mat3(modelMatrix); float hw = smoothstep(.15, .42, distance((modelMatrix * vec4(transformed, 1.)).xyz, uHh)); transformed += transpose(hM) * uHr * (hw / dot(hM[0], hM[0])); }`); }; mt.customProgramCacheKey = () => 'hair200'; mt.needsUpdate = true; return mt; }
const clothMasks = {};
const clothMaskOf = n => clothMasks[n] || (clothMasks[n] = (() => { const t = texL.load(`models/${n}_cloth.png?v=2`); t.flipY = false; t.colorSpace = THREE.NoColorSpace; return t; })());
function dressRb(ch, m, name) {
  const ref = CLOTH_REF[name] || [.33, .33, .3];
  const U = ch.rbU = { uCM: { value: clothMaskOf(name) }, uTop: { value: new THREE.Color() }, uBot: { value: new THREE.Color() }, uShoe: { value: new THREE.Color() }, uK: { value: 0 }, uPat: { value: 0 }, uSock: { value: 0 }, uRef: { value: new THREE.Vector3(...ref) } };
  ch.hairMats = [];
  m.traverse(o => {
    if (!o.isMesh || !o.material) return;
    const n = o.material.name || '';
    if (/_opacity$/.test(n)) { o.material = o.material.clone(); o.material.userData = { own: 1 }; ch.hairMats.push(matteHair(o.material)); }
    if (!/_body$/.test(n)) return;
    const mt = o.material.clone();
    mt.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.fragmentShader = 'uniform sampler2D uCM; uniform vec3 uTop; uniform vec3 uBot; uniform vec3 uShoe; uniform float uK; uniform float uPat; uniform float uSock; uniform vec3 uRef;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        if (uK > 0.5) {
          vec3 ck = texture2D(uCM, vMapUv).rgb;
          float lum = dot(diffuseColor.rgb, vec3(.299, .587, .114));
          vec3 tp = uTop, bt = uBot;
          if (uPat > 0.5) {
            tp = mix(tp, vec3(1.0), step(.62, fract(vMapUv.x * 46.0)) * .6);
            float c = step(.5, fract(vMapUv.x * 34.0)) + step(.5, fract(vMapUv.y * 34.0));
            bt = mix(bt, vec3(1.0), (1.0 - abs(c - 1.0)) * .35);
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, tp * clamp(lum / uRef.x, .55, 1.3), ck.r);
          diffuseColor.rgb = mix(diffuseColor.rgb, bt * clamp(lum / uRef.y, .55, 1.3), ck.g);
          diffuseColor.rgb = mix(diffuseColor.rgb, uShoe * clamp(lum / uRef.z, .5, 1.3), ck.b);
        }
        if (uSock > 0.5) { float sk = texture2D(uCM, vMapUv).b; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.20, .22, .27) * (.90 + .10 * step(.5, fract(vMapUv.y * 90.0))), sk); }`);
    };
    mt.customProgramCacheKey = () => 'rbcloth3';
    mt.userData.own = 1;
    o.material = mt;
  });
}

// المشية كانت ناقصة لقطة بين آخرها وأولها، فالرجل بتنط مرة كل خطوتين (نسخة 250)
const LONGG = /galab|abaya|evening/;   // هدوم طويلة: خطوة أقصر
function closed(c) {
  if (c._cl) return c._cl; const f = 1 / 30, d = c.duration + f, n = c.clone(); n.duration = d;
  n.tracks.forEach(t => { const k = t.getValueSize(), N = t.times.length; if (N < 2 || t.times[N - 1] > d - f * .5) return; const T = new Float32Array(N + 1), W = new Float32Array((N + 1) * k); T.set(t.times); T[N] = d; for (let i = 0; i < N * k; i++) W[i] = t.values[i]; for (let i = 0; i < k; i++) W[N * k + i] = t.values[i]; t.times = T; t.values = W; });
  return (c._cl = n);
}

const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const cache = {}, ready = {};
// حركات الكبار: من أي شخصية متحمّلة فعلًا من نفس النوع، وإلا الأولى
const clipsFor = async g => { const L = MODELS[g].filter(n => ready[n]); return (await loadGLB(L[0] || MODELS[g][0])).animations; };
export const onGLB = { f: null, show: null };   // اللي بيجهّز الموديل قبل ما يبان (warm.js)
export const loadGLB = name => cache[name] || (cache[name] = new Promise((res, rej) => loader.load(`models/${name}.glb?v=11`, g => { noLights(g.scene); if (onGLB.f) try { onGLB.f(g); } catch { } ready[name] = 1; res(g); }, undefined, rej)));
// موديلات جاهزة جواها لمبات من بتوع اللي عملها (يراعات جوه الزرعة، وكشاف جوه الكنبة): بنشيلها عشان كانت بتتحسب على كل نقطة في الشاشة (نسخة 164)
function noLights(sc) { const L = []; sc.traverse(o => { if (o.isLight) L.push(o); }); L.forEach(o => o.parent && o.parent.remove(o)); }

const SCALE = 2.55;
const CLIP = {
  idle: 'idle', walk: 'walk', scared: 'jump', slip: 'die', wet: 'emote-no', hand: 'idle', shower: 'idle', wave: 'emote-yes', laugh: 'emote-yes', dance: 'emote-yes',
  sit: 'sit', ride: 'sit', watch: 'sit', dine: 'sit', toilet: 'sit', guitar: 'idle', swing: 'sit', drive: 'drive',
  sleep: 'die', lie: 'die', nap: 'die',
  hug: 'holding-both', rock: 'holding-both', sing: 'holding-both', feedb: 'holding-both',
  wish: 'idle', kick: 'idle', hi5: 'idle', clap: 'idle', cook: 'interact-right', dishes: 'interact-right', wash: 'interact-right', laundry: 'crouch', sprinkle: 'interact-right', bbq: 'interact-right',
  fix: 'interact-right', open: 'pick-up', take: 'interact-right', chop: 'interact-right', brew: 'interact-right', feedp: 'interact-right', give: 'interact-right', eat: 'interact-right', drink: 'interact-right', water: 'interact-left',
  count: 'idle', slow: 'idle', push: 'holding-both', soak: 'sit', fill: 'interact-right', robe: 'interact-right', switch: 'interact-right', kneel: 'crouch', dlbrush: 'crouch', hide: 'crouch', pet: 'crouch', feed: 'crouch', clean: 'crouch', bathe: 'crouch', change: 'crouch', crawl: 'crouch',
};
export const FACE = { r: .13, y: .17, z: .2 };
export const SLEEP = { r: 0, z: 0, y: .08 };
const ONCE = new Set(['die', 'pick-up', 'jump', 'consume']);
const NAP = [-1.6, -1.14, .15, .11];
// القعدة والنوم: بنظبط مكان الشخصية على الحاجة نفسها (حتى لو اتنقلت أو اتلفّت)
const SEATED = new Set(['sit', 'watch', 'dine', 'toilet', 'swing']);
const LYING = new Set(['sleep', 'lie', 'nap']);
const BUTT = .5;   // ارتفاع القعدة في حركة sit
const BACK = .2;   // المسافة من نص الشخصية لضهرها وهي قاعدة
const _rc = new THREE.Raycaster(), _o = new THREE.Vector3(), _dir = new THREE.Vector3(), _ax = new THREE.Vector3(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
const DOWN = new THREE.Vector3(0, -1, 0);
const _pi = new THREE.Quaternion(), _FP = new THREE.Vector3(), _HP = new THREE.Vector3(), _KP = new THREE.Vector3(), _TP = new THREE.Vector3(), _D = new THREE.Vector3(), _N = new THREE.Vector3(), _K2 = new THREE.Vector3(), _u1 = new THREE.Vector3(), _u2 = new THREE.Vector3();
// بنلف عضمة عشان اتجاهها في العالم يبقى from → to
function aim(bone, from, to) {
  _q.setFromUnitVectors(from, to);
  turn(bone, _q);
}
// لفة في العالم (q) بنحوّلها للفة محلية للعضمة
function turn(bone, q) {
  bone.parent.updateWorldMatrix(true, false); bone.parent.getWorldQuaternion(_pq);
  q.premultiply(_pi.copy(_pq).invert()).multiply(_pq);
  bone.quaternion.premultiply(q); bone.updateMatrixWorld(true);
}
// المفصل (الكوع والركبة) بيتني حوالين محور Z بالسالب بتاع العضمة اللي قبله.
// بعد ما نوجّه الدراع، بنلفّه حوالين نفسه عشان المفصل يتني في المستوى الصح (n)، فالكوع ميتنيش بالعكس ولا لورا
const _rq = new THREE.Quaternion(), _hw = new THREE.Vector3(), _n2 = new THREE.Vector3(), _c3 = new THREE.Vector3(), _rq2 = new THREE.Quaternion();
function roll(bone, axis, n) {
  bone.getWorldQuaternion(_rq); _hw.set(0, 0, -1).applyQuaternion(_rq);
  _hw.addScaledVector(axis, -_hw.dot(axis)); _n2.copy(n).addScaledVector(axis, -n.dot(axis));
  if (_hw.lengthSq() < 1e-8 || _n2.lengthSq() < 1e-8) return;
  _hw.normalize(); _n2.normalize();
  const ang = Math.atan2(_c3.crossVectors(_hw, _n2).dot(axis), _hw.dot(_n2));
  if (Math.abs(ang) < 1e-4) return;
  turn(bone, _rq2.setFromAxisAngle(axis, ang));
}
const _ax2 = new THREE.Vector3(), _nn = new THREE.Vector3();
function hitObj(obj, o, d, far) {
  const list = [];
  obj.updateMatrixWorld(true);
  (function walk(n) { if (!n.visible) return; if (n.isMesh && !n.isSkinnedMesh) list.push(n); n.children.forEach(walk); })(obj);
  _rc.set(o, d); _rc.far = far;
  return _rc.intersectObjects(list, false);
}
// بندوّر على الكرسي/الكنبة تحت المكان: ارتفاع القعدة وضهر الكرسي
export function fitSeat(spot) {
  const r = { x: spot.px, z: spot.pz, y: spot.py || 0 };
  const obj = spot.obj; if (!obj) { if (spot.floor !== undefined) { r.floor = spot.floor; r.edge = spot.edge || .3; if (spot.arm) r.arm = spot.arm; } return r; }   // كرسي مقاسه معروف (السينما)
  // كرسي السفرة ممكن يكون لسه مشدود لبرّه: بنقيس على مكانه الأصلي
  obj.children.forEach(o => { if (o.userData.z0 !== undefined) o.position.z = o.userData.z0; });
  const fx = Math.sin(spot.ry), fz = Math.cos(spot.ry), base = Math.max(r.y, .35);
  const hb = hitObj(obj, _o.set(r.x, base + .17, r.z), _dir.set(-fx, 0, -fz), .75)[0];
  if (hb) { const s = THREE.MathUtils.clamp(hb.distance - BACK, -.15, .3); r.x -= fx * s; r.z -= fz * s; }
  const hs = hitObj(obj, _o.set(r.x, base + .25, r.z), DOWN, base + .25).find(h => h.point.y > .12);
  if (hs) r.y = hs.point.y;
  Object.assign(r, probeSeat(obj, r, fx, fz));
  // الكرسي عميق عن طول الفخد: بنقعد أقرب للحرف عشان الركب تتني عليه مش على المرتبة
  if (r.edge > .4) { const s = Math.min(.14, r.edge - .4); r.x += fx * s; r.z += fz * s; r.edge -= s; if (r.desk) { r.desk.x += 0; } }
  return r;
}
// حرف الكرسي اللي قدام، والسفرة لو قدامه سفرة، ومساند الدراعات (كله بيتقاس من الشكل نفسه)
function probeSeat(obj, r, fx, fz) {
  const out = { edge: 0 }, lx = fz, lz = -fx;
  const eg = [-.13, 0, .13].map(w => { let e = 0; for (let d = .1; d < .85; d += .05) { const h = hitObj(obj, _o.set(r.x + fx * d + lx * w, r.y + .14, r.z + fz * d + lz * w), DOWN, .3)[0]; if (!h) break; e = d; } return e; });
  out.edge = eg[1] ? Math.max(eg[1], ...eg.filter(e => e < eg[1] + .16)) : 0;   // كنبة ملفوفة: حرفها عند كل رجل مش زي النص (نسخة 189)
  for (let d = .1; d < .6; d += .05) {
    const h = hitObj(obj, _o.set(r.x + fx * d, r.y + .75, r.z + fz * d), DOWN, .62)[0];
    if (h && h.point.y > r.y + .18 && h.point.y < r.y + .42) { out.desk = { x: r.x + fx * d, y: h.point.y, z: r.z + fz * d, d }; break; }
  }
  if (!out.desk) for (const [s, sg] of [['L', 1], ['R', -1]]) for (const w of [.24, .29, .34]) {
    const h = hitObj(obj, _o.set(r.x + fx * .16 + lx * sg * w, r.y + .5, r.z + fz * .16 + lz * sg * w), DOWN, .42)[0];
    if (h && h.point.y > r.y + .12 && h.point.y < r.y + .32) { (out.arm ||= {})[s] = new THREE.Vector3(h.point.x + fx * .1, h.point.y, h.point.z + fz * .1); break; }
  }
  return out;
}
// شيل الطبق بالإيدين وانت ماشي: الرجلين من حركة المشي والإيدين من حركة الشيل
const ARM = /_(L|R)_(Clavicle|UpperArm|Forearm|Hand|Finger)/;
const _mask = new WeakMap();
function masked(clip, arms) {
  let m = _mask.get(clip); if (!m) _mask.set(clip, m = {});
  const k = arms ? 'a' : 'b';
  return m[k] || (m[k] = new THREE.AnimationClip(clip.name + '#' + k, clip.duration, clip.tracks.filter(t => ARM.test(t.name) === arms)));
}
const REALX = { laugh: 'laugh', slip: 'fall', dance: 'dance', eat: 'consume', drink: 'consume', wave: 'wave', fold: 'folded' };

export class Avatar extends Character {
  build() {
    this.holder = new THREE.Group(); this.body.add(this.holder);
    this.mixer = null; this.actions = {}; this.cur = null; this.modelName = null; this.bellyP = 0;
  }
  setLook(l = {}) {
    super.setLook(l);
    const list = MODELS[this.g] || MODELS.m;
    this.look.model = list.includes(l.model) || ELDERS[l.model] ? l.model : list[0];
    this.look.outfit = OUTFITS[l.outfit] ? l.outfit : 'home';
    if (this.look.model !== this.modelName) this.loadModel(this.look.model);
    else { applyRealLook(this); this.applyOutfit(); }
  }
  // تغيير اللبس: ورا برافان صغير (Avatar.outfitFx) عشان التغيير يبان حقيقي ومحترم
  applyOutfit(instant) {
    const want = this._fit || this.look?.outfit || 'home';   // _fit: لبس مستلف لعرض الأزياء بس
    if (!this.rbU || this._outfitOn === want) return;
    if ((this._sleepDr || this._bathDr) && !instant) { this._outfitOn = want; return; }
    const go = () => {
      const o = OUTFITS[want], g = this.g === 'f' ? 'f' : 'm', U = this.rbU;
      // لبس بقطع حقيقية: الجاكيت/الفستان فوق الجسم، واللي تحته (القميص، البنطلون، الجزمة) بيتلوّن
      const gar = o && o.gar ? (typeof o.gar === 'string' ? (!o.g || o.g === g ? o.gar : null) : o.gar[g] || null) : null;
      const under = dressGar(this, gar);
      this._skirt = under && ['galab', 'galabh', 'evening', 'dress', 'abaya', 'maidu', 'bride', 'swimf'].includes(gar) ? .03 : 0;   // سُمك الجيبة: الإيد فوق القماش مش تحته
      const c = under || (o && o[g]);
      U.uK.value = c ? 1 : 0; U.uPat.value = o && o.pat ? 1 : 0;
      if (c) { U.uTop.value.set(c[0]); U.uBot.value.set(c[1]); U.uShoe.value.set(c[2]); }
    };
    const first = this._outfitOn === null || instant;
    this._outfitOn = want;
    if (!first && Avatar.outfitFx && this.root.visible) Avatar.outfitFx(this, go); else go();
  }
  // وهو نايم: بيجامة وشراب بدل الجزمة (من غير ما نغيّر لبسه المتخزّن)
  sleepDress(on) {
    if (!this.rbU || !!on === !!this._sleepDr) return;
    this._sleepDr = !!on;
    if (on) dressGar(this, null);
    if (on) { const o = OUTFITS.pj, c = o[this.g === 'f' ? 'f' : 'm'], U = this.rbU; U.uK.value = 1; U.uPat.value = 1; U.uTop.value.set(c[0]); U.uBot.value.set(c[1]); U.uShoe.value.set(c[2]); }
    else { this._outfitOn = null; if (!this._bathDr) this.applyOutfit(true); }
  }
  // متمدد: شراب مكان الجزمة (كان بيبان نايم بالكوتشي)
  socks(on) {
    const U = this.rbU; if (!U || U.uSock.value === (on ? 1 : 0) || !this.model) return; U.uSock.value = on ? 1 : 0;
    for (const s of ['L', 'R']) { const f = this.model.getObjectByName(`Bip01_${s}_Foot`); if (f) f.scale.set(1, on ? .8 : 1, on ? .86 : 1); }   // القدم من غير نعل: أرفع من الجزمة
  }
  // البُرنس/الفوطة: اللبس اللي تحت يبقى جلد (أو لون البُرنس) والجزمة شبشب حمام — cols = [فوق, تحت, رجلين] أو null
  bathDress(cols) {
    if (!this.rbU) return;
    const key = cols ? cols.join() : null;
    if (key === (this._bathDr || null)) return;
    this._bathDr = key;
    if (cols) dressGar(this, null);
    if (cols) { const U = this.rbU; U.uK.value = 1; U.uPat.value = 0; U.uTop.value.set(cols[0]); U.uBot.value.set(cols[1]); U.uShoe.value.set(cols[2]); }
    else { this._outfitOn = null; this._sleepDr ? (this._sleepDr = false, this.sleepDress(true)) : this.applyOutfit(true); }
  }
  // الشعر المبلول بيغمق ويلمع
  setWetHair(k) {
    if (!this.hairMats || this._wetK === k) return; this._wetK = k;
    this.hairMats.forEach(mt => { if (!mt.userData.c0) mt.userData.c0 = mt.color.clone(); mt.color.copy(mt.userData.c0).multiplyScalar(1 - .45 * k); if (mt.roughness !== undefined) mt.roughness = Math.max(.25, (mt.userData.r0 ??= mt.roughness) - .5 * k); });
  }
  async loadModel(name) {
    this.modelName = name;
    // لحد ما الموديل يوصل (النت بطيء): شكل بسيط بلون الهدوم مكان الشخصية بدل ما تبقى مش باينة خالص (نسخة 133)
    if (!this.model && !this._ph && this.holder) {
      const L = this.look || {}, ph = new THREE.Group(), sk = new THREE.MeshStandardMaterial({ color: L.skin || '#e8c4a8', roughness: .8 });
      const sh = new THREE.MeshStandardMaterial({ color: L.shirt || '#5b7fa6', roughness: .85 }), pa = new THREE.MeshStandardMaterial({ color: L.pants || '#2f3e5c', roughness: .85 });
      const add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; ph.add(o); return o; };
      add(new THREE.CapsuleGeometry(.14, .5, 4, 10), pa, .45); add(new THREE.CapsuleGeometry(.19, .38, 4, 12), sh, 1.12); add(new THREE.SphereGeometry(.13, 14, 10), sk, 1.6);
      this._ph = ph; this.holder.add(ph);
    }
    let g;
    let clips; try { [g, clips] = await Promise.all([loadGLB(name), ELDERS[name] ? clipsFor(this.g === 'f' ? 'f' : 'm') : null]); } catch (e) { console.warn('model', e); if (this._ph) { this._ph.removeFromParent(); this._ph = null; } if (!this.fallback) { this.fallback = true; Character.prototype.build.call(this); super.setLook(this.look); } return; }
    if (this.modelName !== name) return;
    if (this._ph) { this._ph.removeFromParent(); this._ph = null; }
    this.freeModel();
    this.holder.clear();
    const m = cloneSkinned(g.scene);
    this.real = isReal(name);
    if (this.real) {
      m.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(m, true), h = box.getSize(new THREE.Vector3()).y;
      this.rb = isRb(name);
      const k = (this.rb ? (this.g === 'f' ? 1.9 : 2.0) * (ELDERS[name] || 1) : (this.g === 'f' ? 1.66 : 1.76)) / h;
      if (this.rb) { m.scale.setScalar(k); this.realU = null; m.traverse(o => { if (o.isMesh && o.material.map) o.material.map.anisotropy = 4; }); this.rbU = null; this.hairMats = []; if (!ELDERS[name] || this.g === 'm') try { dressRb(this, m, name); } catch (e) { console.warn('dress', e); } m.traverse(o => { if (o.isMesh && o.material && /_opacity$/.test(o.material.name || '')) matteHair(o.material); }); }
      else { m.scale.set(k * .9, k, k * .9); dressReal(this, m); }
    } else { m.scale.setScalar(SCALE); this.realU = null; }
    m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; if (this.root.userData.pick) o.userData.item = this.root.userData.pick; } });
    this.holder.add(m); this.model = m;
    if (this.rb) try { skinFace(this); lookModel(m, 1); } catch (e) { console.warn('look', e); }
    this.mixer = new THREE.AnimationMixer(m);
    this.clips = {}; (clips || g.animations).forEach(c => (this.clips[c.name] = this.rb && c.name === 'walk' ? closed(c) : c));
    this.actions = {}; this.cur = null; this.armA = null; this._armOn = false; this.armBones = null; this._lb = null;
    // العضم المتخزّن من الموديل القديم لازم يتمسح، وإلا الإيدين بتروح لمكان الموديل القديم (ورا الشخصية)
    this.legBones = null; this.legIKB = null; this._kn = undefined; this._cb = null; this._pfChest = undefined; this._kb = null; this._kbM = null; this._hb = null; this._hbM = null; this._tvHand = undefined;
    this.torso = null; m.traverse(o => { if (o.isBone && (o.name === 'torso' || o.name === 'spine_01' || o.name === 'Bip01 Spine1')) this.torso = o; });
    if (this.g === 'f' && this.torso) {
      this.belly = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 12), new THREE.MeshStandardMaterial({ color: '#f1c2a4', roughness: .7 }));
      this.belly.castShadow = true; this.torso.add(this.belly); this.belly.visible = false;
      this.setBelly(this.bellyP);
    }
    this.head = null; m.traverse(o => { if (o.isBone && (o.name === 'head' || o.name === 'Head' || o.name === 'Bip01 Head')) this.head = o; });
    if (this.faceURL) this.setFace(this.faceURL, true);
    this._outfitOn = null; this._bathDr = null; this.applyOutfit(true);
    if (onGLB.show) try { onGLB.show(m); } catch { m.visible = true; }
    this.onModel && this.onModel(m);
  }
  // لما الشخصية تمشي من المشهد (ضيف، حرامي، موديل قديم) بنفضّي اللي كانت ماسكاه من ذاكرة كارت الشاشة
  freeModel() {
    if (!this.model) return;
    try {
      this.mixer && this.mixer.stopAllAction();
      this.model.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); if (o.isMesh && o.material && o.material.userData && o.material.userData.own) o.material.dispose(); });
    } catch { }
  }
  dispose() { this.freeModel(); this.model = null; this.mixer = null; }
  // صورة الوش الحقيقية على راس الشخصية
  setFace(url, force) {
    if (!force && url === this.faceURL) return;
    this.faceURL = url;
    if (this.faceMesh) { this.faceMesh.parent && this.faceMesh.parent.remove(this.faceMesh); this.faceMesh = null; }
    if (!url || !this.head) return;
    const tex = new THREE.TextureLoader().load(url); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const g = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CircleGeometry(FACE.r, 48), new THREE.MeshBasicMaterial({ map: tex }));
    const rim = new THREE.Mesh(new THREE.RingGeometry(FACE.r, FACE.r * 1.08, 40), new THREE.MeshStandardMaterial({ color: '#ffffff' }));
    rim.position.z = -.001; g.add(disc, rim);
    if (this.real) {
      // الراس الواقعي بمقاس ووضع مختلف: بنحسب المكان في العالم
      this.root.updateMatrixWorld(true);
      const hp = new THREE.Vector3(), hq = new THREE.Quaternion(), hs = new THREE.Vector3(), rq = new THREE.Quaternion();
      this.head.getWorldPosition(hp); this.head.getWorldQuaternion(hq); this.head.getWorldScale(hs); this.root.getWorldQuaternion(rq);
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(rq);
      const tgt = hp.clone().addScaledVector(fwd, .13).add(new THREE.Vector3(0, .075, 0));
      this.head.add(g); g.position.copy(this.head.worldToLocal(tgt));
      g.quaternion.copy(hq.invert().multiply(rq));
      g.scale.setScalar(.64 / hs.x);
      this.faceMesh = g; return;
    }
    g.position.set(0, FACE.y, FACE.z); this.head.add(g); this.faceMesh = g;
  }
  setBelly(p) {
    this.bellyP = p;
    if (!this.belly) return;
    this.belly.visible = p > .02;
    const k = .55 + p * .75; this.belly.scale.set(k * 1.1, k, k);
    this.belly.position.set(0, .1, .1 + p * .06);
    if (this.look && this.look.shirt) this.belly.material.color.set('#e9b48f');
  }
  setPose(kind, spot) {
    const p0 = this.root.position.clone(), y0 = this.yaw, had = !!this.pose, sh = this.shift;
    // حبيبك واقف في نفس الحتة بالظبط: بنقف جنبه مش جواه (نسخة 166)
    const mv = sh && spot && !(spot.py > .06) && Math.hypot(spot.px - sh.x, spot.pz - sh.z) < .2; if (mv) spot = { ...spot, px: spot.px + sh.nx - sh.x, pz: spot.pz + sh.nz - sh.z };
    super.setPose(kind, spot);
    if (mv) this.pose.sh = [sh.nx - sh.x, sh.nz - sh.z];
    this.seat = null;
    if (kind === 'lie' && spot && spot.lz) { this.root.position.x += Math.sin(this.yaw) * spot.lz; this.root.position.z += Math.cos(this.yaw) * spot.lz; }   // الراس تفضل على الفوطة
    if (spot && SEATED.has(kind) && kind !== 'swing') {
      const f = this.seat = fitSeat(spot);
      this.root.position.set(f.x, f.y, f.z);
    }
    // القعدة بالراحة (طلب محمد): الجسم بيلف ضهره للكرسي وينزل في نص ثانية بدل ما يتنقل مرة واحدة
    this._nap = null; const nap = kind === 'nap' && spot && !had && this.rb && this.model;
    if (nap) { this._nap = { p: this.root.position.clone(), t: 0 }; const f = this.seat = fitSeat(spot); this.root.position.set(f.x, f.y, f.z); }
    if (spot && !had && (SEATED.has(kind) || kind === 'nap') && kind !== 'swing') this.easeFrom(p0, y0, .5);
    if (this._ease && spot && !had && (SEATED.has(kind) || nap) && this.rb && this.model) { this._ease.sit = true; this._ease.dur = .75 + .4 * Math.min(1, Math.hypot(this._ease.dx, this._ease.dz)); }   // بيخطو وينزل على الكرسي (نسخة 151)
  }
  clearPose() {
    const was = this.pose && (SEATED.has(this.pose.kind) || (this.pose.kind === 'nap' && !this.rb)) && this.pose.kind !== 'swing'; this._nap = null;
    const p0 = this.root.position.clone(), y0 = this.yaw;
    const rise = was && this.pose.kind !== 'nap' && this.rb && this.model && this.root.visible ? risePose(this) : null, desk = !!(this.seat && this.seat.desk);
    super.clearPose();
    if (was) this.easeFrom(p0, y0, .4);   // والقومة كمان بالراحة
    if (was && this._ease && rise && Math.abs(p0.y - this.root.position.y) < 1.2) Object.assign(this._ease, { up: true, desk, from: rise, wx: p0.x, wz: p0.z, dur: .95 });
  }
  // خطوة تمهيد بين 0 و1
  _dirs() { const s = Math.sin(this.yaw), c = Math.cos(this.yaw); return { f: new THREE.Vector3(s, 0, c), l: new THREE.Vector3(c, 0, -s) }; }
  _bp(n) { return this.model.getObjectByName('Bip01_' + n).getWorldPosition(new THREE.Vector3()); }
  fright(t = this._mt) {
    const { f, l } = this._dirs(), k = THREE.MathUtils.smoothstep(t, 0, .22), up = new THREE.Vector3(0, 1, 0);
    this.lean('Bip01_Spine1', f, -.12 * k); this.root.updateMatrixWorld(true);
    const hd = this._bp('Head');
    for (const s of ['L', 'R']) {
      const sg = s === 'L' ? 1 : -1, P = hd.clone().addScaledVector(f, .125).addScaledVector(l, sg * .062).add(new THREE.Vector3(0, -.03, 0));
      this.grab(s, this._bp(`${s}_Hand`).lerp(P, k), up.clone().multiplyScalar(k).addScaledVector(l, -sg * .35).addScaledVector(f, .3 * (1 - k)), f.clone().negate().addScaledVector(l, -sg * .5), l.clone().multiplyScalar(sg * .7).add(new THREE.Vector3(0, -1, 0)), .3);
    }
  }
  shiver() {
    const { f, l } = this._dirs(), k = THREE.MathUtils.smoothstep(this._mt, 0, .35), up = new THREE.Vector3(0, 1, 0);
    this.lean('Bip01_Spine1', f, .16 * k); this.lean('Bip01_Head', f, .2 * k); this.root.updateMatrixWorld(true);
    for (const s of ['R', 'L']) {
      const o = s === 'L' ? 'R' : 'L', sg = s === 'L' ? 1 : -1, sh = this._bp(`${o}_UpperArm`), el = this._bp(`${o}_Forearm`);
      const P = sh.lerp(el, .5).addScaledVector(f, .075 + (s === 'L' ? .03 : 0)).addScaledVector(l, sg * .01); P.y += Math.sin(this.t * 7 + sg) * .02;
      this.grab(s, this._bp(`${s}_Hand`).lerp(P, k), l.clone().multiplyScalar(-sg).addScaledVector(up, .35), f.clone().negate(), l.clone().multiplyScalar(sg * .5).add(new THREE.Vector3(0, -1, 0)).addScaledVector(f, .3), .3);
    }
  }
  // البانيو: الرجلين مفرودة لقدام والركبة مرفوعة شوية، وكل واحد رجله في ناحية عشان متدخلش في التاني ولا في جنب البانيو (نسخة 152)
  tubLegs() {
    const { f, l } = this._dirs(); this.root.updateMatrixWorld(true);
    for (const s of ['L', 'R']) {
      const sg = s === 'L' ? 1 : -1, H = this._bp(`${s}_Thigh`), T = H.clone().addScaledVector(l, .085 - sg * .035).addScaledVector(f, .6 + (sg > 0 ? .04 : 0)); T.y = this.root.position.y + .07;
      this.legIK(s, T, new THREE.Vector3(0, 1, 0).addScaledVector(l, .1).addScaledVector(f, .2).normalize());
    }
  }
  // وقعة الموزة: الرجلين بتطير لقدام وينزل على ضهره، وبعدين بيتوجع وركبته مرفوعة
  slipFall() {
    const { f, l } = this._dirs(), B = this.body, t = this._mt, k = Math.min(1, t / .42), e = k * k * (3 - 2 * k), up = new THREE.Vector3(0, 1, 0);
    B.rotation.set(-Math.PI / 2 * e, 0, 0); B.position.set(0, .135 * e + Math.sin(Math.PI * k) * .06, .85 * e); this.root.updateMatrixWorld(true);
    const fly = Math.max(0, 1 - Math.max(0, t - .3) / .35), g = this.root.position.y;
    for (const s of ['L', 'R']) {
      const sg = s === 'L' ? 1 : -1, H = this._bp(`${s}_Thigh`), bend = s === 'R' ? 1 : .15;
      const T = H.clone().addScaledVector(f, (.82 - .4 * bend) * (1 - fly) + .62 * fly).addScaledVector(l, sg * .08); T.y = g + .1 + fly * (.5 + sg * .1) * e;
      this.legIK(s, H.clone().addScaledVector(f, .1).lerp(T, 1), up.clone().addScaledVector(l, sg * .25));
      const sh = this._bp(`${s}_UpperArm`), rub = s === 'R' ? THREE.MathUtils.smoothstep(t, .8, 1.2) : 0;
      const P = sh.clone().addScaledVector(l, sg * .5).addScaledVector(f, .05); P.y = g + .05 + fly * .4;
      if (rub) { const hd = this._bp('Head').addScaledVector(l, -.1).addScaledVector(f, -.09 + Math.sin(this.t * 9) * .025); hd.y += .05; P.lerp(hd, rub); }
      this.grab(s, P, l.clone().multiplyScalar(sg * (1 - rub * 1.6)).addScaledVector(f, -.3 - rub * .4), new THREE.Vector3(0, -1, 0).lerp(l.clone().multiplyScalar(-sg), rub), l.clone().multiplyScalar(sg).addScaledVector(f, .5), .2);
    }
  }
  // الجسم بيبدأ من المكان القديم ويوصل للجديد بالتدريج (المكان الحقيقي للحسابات بيتغير على طول)
  easeFrom(p0, y0, dur) {
    const p = this.root.position, dx = p0.x - p.x, dy = p0.y - p.y, dz = p0.z - p.z, dyaw = Math.atan2(Math.sin(y0 - this.yaw), Math.cos(y0 - this.yaw));
    if (Math.hypot(dx, dz) > 2 || (Math.hypot(dx, dy, dz) < .02 && Math.abs(dyaw) < .05)) { this._ease = null; return; }
    this._ease = { dx, dy, dz, dyaw, k: 1, dur };
  }
  // لما القعدة أوطى من الكرسي اللي في الحركة (أو على الأرض): الركب بتطلع لفوق والرجلين على الأرض، من غير ما تدخل فيها
  fixLegs() {
    const L = this.legBones || (this.legBones = (() => { const b = {}; this.model.traverse(o => { if (o.isBone) b[o.name] = o; }); const p = s => [b[`Bip01_${s}_Thigh`], b[`Bip01_${s}_Calf`], b[`Bip01_${s}_Foot`], b[`Bip01_${s}_Toe0`] || b[`Bip01_${s}_Foot`]]; return b.Bip01_L_Thigh ? [p('L'), p('R')] : []; })());
    if (!L.length) return;
    this.root.updateMatrixWorld(true);
    const floor = (this.root.parent ? this.root.parent.getWorldPosition(_a).y : 0) + .09;
    for (const [t, c, f, toe] of L) {
      const F = f.getWorldPosition(_FP), lift = Math.max(floor - F.y, floor - .06 - toe.getWorldPosition(_TP).y);
      if (lift < .01) continue;
      const H = t.getWorldPosition(_HP), K = c.getWorldPosition(_KP);
      const L1 = H.distanceTo(K), L2 = K.distanceTo(F);
      const T = _TP.set(F.x, F.y + lift, F.z), d = _D.subVectors(T, H), D = THREE.MathUtils.clamp(d.length(), .05, L1 + L2 - .002); d.normalize();
      const a = Math.acos(THREE.MathUtils.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
      const bend = _N.subVectors(K, H).addScaledVector(d, -_N.subVectors(K, H).dot(d)); if (bend.lengthSq() < 1e-6) bend.set(0, 1, 0); bend.normalize();
      const K2 = _K2.copy(H).addScaledVector(d, Math.cos(a) * L1).addScaledVector(bend, Math.sin(a) * L1);
      aim(t, _u1.subVectors(K, H).normalize(), _u2.subVectors(K2, H).normalize());
      const K3 = c.getWorldPosition(_KP), F3 = f.getWorldPosition(_FP);
      aim(c, _u1.subVectors(F3, K3).normalize(), _u2.subVectors(T, K3).normalize());
    }
  }
  // دراع بيوصل لنقطة (إيد في إيد، حضن، رقص) من غير ما الإيد أو الكوع يدخلوا في جسمه هو (body.js، نسخة 150)
  armIK(side, T, pole) {
    if (!this.armTo(side, T, pole)) return false;
    (this._ikd ||= {})[side] = 1;
    if (this.rb && !this._eye) clearArm(this, side, T, pole, (t, p) => this.armTo(side, t, p));
    return true;
  }
  grip(side, amt, thumb) { if (this.rb) grip(this, side, amt, thumb); }
  handTo(side, fingers, palm, k) { if (this.rb) { handTo(this, side, fingers, palm, k); clearHand(this, side); } }
  // بيمسك نقطة P بالكف نفسه (مش بالرسغ): الصوابع ناحية fingers وبطن الكف ناحية palm وقافلة g
  grab(side, P, fingers, palm, pole, g = .8) {
    if (!this.rb || !this.model) return false;
    const f = new THREE.Vector3().copy(fingers).normalize(), p = new THREE.Vector3().copy(palm); p.addScaledVector(f, -p.dot(f)).normalize();
    const W = new THREE.Vector3().copy(P).addScaledVector(f, -.085).addScaledVector(p, -.03);
    if (!this.armIK(side, W, pole)) return false;
    handTo(this, side, f, p); grip(this, side, g); return true;
  }
  swingPose(ang, rope, dt) { swingPose(this, ang, rope, dt); }
  // مكان الحاجة جوه الكف (بيرجع false لو الموديل مفيهوش صوابع)
  palm(side, pos, quat) { return !!(this.rb && this.model) && palmFrame(this, side, pos, quat); }
  // نقطة على وش الجسم نفسه (ضهر، وسط، كتف) عشان إيد التاني تتحط عليها بالظبط
  surface(part, s, dir, out, up) { return this.rb && this.model ? surface(this, part, s, dir, out, up) : null; }
  // القعدة: الرجلين على الأرض والإيدين مرتاحة (بتتنده تاني بعد ما الضهر يسند)
  restSeat(dt) { if (this.rb && this.model) { seatFeet(this, this.seat || {}); restHands(this, this.seat || {}, dt); } }
  // آخر الفريم: الدراعات اللي محدش حرّكها بنتأكد إنها برّه الجسم
  settle() {
    const d = this._ikd; this._ikd = null;
    if (!this.rb || !this.model || !this.root.visible || this._bedPose || this.mode === 'walk' || LYING.has(this.mode) || this.mode === 'slip') return;
    const s = ['L', 'R'].filter(k => !(d && d[k])); if (s.length) clearIdleArms(this, s);
    this._ikd = null;
  }
  // IK بعضمتين زي الرجلين، والكوع بيتجه ناحية pole
  armTo(side, T, pole) {
    const A = this.armBones || (this.armBones = (() => { if (!this.model) return null; const b = {}; this.model.traverse(o => { if (o.isBone) b[o.name] = o; }); const g = s => [b[`Bip01_${s}_UpperArm`], b[`Bip01_${s}_Forearm`], b[`Bip01_${s}_Hand`]]; return b.Bip01_L_UpperArm ? { L: g('L'), R: g('R') } : null; })());
    if (!A) return false;
    const [u, f, h] = A[side];
    this.root.updateMatrixWorld(true);
    const H = u.getWorldPosition(_HP), K = f.getWorldPosition(_KP), F = h.getWorldPosition(_FP);
    const L1 = H.distanceTo(K), L2 = K.distanceTo(F);
    const d = _D.subVectors(T, H), D = THREE.MathUtils.clamp(d.length(), .05, L1 + L2 - .003); d.normalize();
    const a = Math.acos(THREE.MathUtils.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    const bend = _N.copy(pole).addScaledVector(d, -pole.dot(d)); if (bend.lengthSq() < 1e-6) bend.set(0, -1, 0); bend.normalize();
    const K2 = _K2.copy(H).addScaledVector(d, Math.cos(a) * L1).addScaledVector(bend, Math.sin(a) * L1);
    aim(u, _u1.subVectors(K, H).normalize(), _u2.subVectors(K2, H).normalize());
    roll(u, _ax2.subVectors(K2, H).normalize(), _nn.crossVectors(bend, d).normalize());
    const K3 = f.getWorldPosition(_KP), F3 = h.getWorldPosition(_FP), T2 = _TP.copy(H).addScaledVector(d, D);
    aim(f, _u1.subVectors(F3, K3).normalize(), _u2.subVectors(T2, K3).normalize());
    return true;
  }
  // رجل بتوصل لنقطة (النوم على الجنب والركب متنية): نفس IK الدراع، والركبة بتتجه ناحية pole
  legIK(side, T, pole) {
    const A = this.legIKB || (this.legIKB = (() => { if (!this.model) return null; const b = {}; this.model.traverse(o => { if (o.isBone) b[o.name] = o; }); const g = s => [b[`Bip01_${s}_Thigh`], b[`Bip01_${s}_Calf`], b[`Bip01_${s}_Foot`]]; return b.Bip01_L_Thigh ? { L: g('L'), R: g('R') } : null; })());
    if (!A) return false;
    const [u, f, h] = A[side];
    if (!this._ikFast) this.root.updateMatrixWorld(true);
    const H = u.getWorldPosition(_HP), K = f.getWorldPosition(_KP), F = h.getWorldPosition(_FP);
    const L1 = H.distanceTo(K), L2 = K.distanceTo(F);
    const d = _D.subVectors(T, H), D = THREE.MathUtils.clamp(d.length(), .05, L1 + L2 - .003); d.normalize();
    const a = Math.acos(THREE.MathUtils.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    const bend = _N.copy(pole).addScaledVector(d, -pole.dot(d)); if (bend.lengthSq() < 1e-6) bend.set(0, 0, 1); bend.normalize();
    const K2 = _K2.copy(H).addScaledVector(d, Math.cos(a) * L1).addScaledVector(bend, Math.sin(a) * L1);
    aim(u, _u1.subVectors(K, H).normalize(), _u2.subVectors(K2, H).normalize());
    roll(u, _ax2.subVectors(K2, H).normalize(), _nn.crossVectors(bend, d).normalize());
    const K3 = f.getWorldPosition(_KP), F3 = h.getWorldPosition(_FP), T2 = _TP.copy(H).addScaledVector(d, D);
    aim(f, _u1.subVectors(F3, K3).normalize(), _u2.subVectors(T2, K3).normalize());
    return true;
  }
  // نميل عضمة (الضهر أو الراس) بزاوية ناحية اتجاه في العالم
  lean(boneName, dir, ang) {
    if (!this.model) return; if (boneName === 'Bip01_Head') this._hdT = this.t;   // في حركة بتوجّه الراس: البص (gaze.js) بيسيبها
    this._lb = this._lb || {};
    const b = this._lb[boneName] !== undefined ? this._lb[boneName] : (this._lb[boneName] = this.model.getObjectByName(boneName) || null);
    if (!b) return;
    this.root.updateMatrixWorld(true);
    const up = _u1.set(0, 1, 0), to = _u2.copy(up).addScaledVector(dir, Math.tan(ang)).normalize();
    aim(b, up, to);
  }
  play(name) {
    if (!this.mixer || !this.clips[name] || this.cur === name) return;
    let a = this.actions[name];
    if (!a) {
      a = this.mixer.clipAction(this.clips[name]);
      if (ONCE.has(name)) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; }
      this.actions[name] = a;
    }
    const prev = this.cur && this.actions[this.cur];
    a.reset().setEffectiveWeight(1).play();
    if (prev) a.crossFadeFrom(prev, .22, false);
    this.cur = name;
  }
  armsLayer(on) {
    if (!this.mixer) return;
    if (on) {
      if (!this.armA) this.armA = this.mixer.clipAction(masked(this.clips['holding-both'], true));
      if (!this._armOn) { this._armOn = true; this.armA.reset().setEffectiveWeight(1).fadeIn(.2).play(); }
    } else if (this._armOn) { this._armOn = false; this.armA.fadeOut(.2); }
  }
  update(dt) {
    if (this.fallback) return super.update(dt);
    this.t += dt;
    if (this._undoC) { const D = this._undoC; for (let i = D.length - 2; i >= 0; i -= 2) D[i].position.copy(D[i + 1]); this._undoC = null; }
    if (this._undo) { const U = this._undo; for (let i = U.length - 2; i >= 0; i -= 2) U[i].quaternion.copy(U[i + 1]); this._undo = null; if (this._undoP) { this._undoP[0].position.copy(this._undoP[1]); this._undoP = null; } }   // تعديلات gaze.js للقطة اللي فاتت بس
    // الحركة على الطريق
    if (this.mode === 'walk' && this.path.length) {
      const p = this.root.position, tgt = this.path[0];
      const dx = tgt.x - p.x, dz = tgt.y - p.z, d = Math.hypot(dx, dz); this._halt = this.rb && this.path.length === 1 && d < .36;   // آخر خطوة: بيهدّي ويضم رجليه بدل ما رجله تدخل في اللي واقف قدامه (نسخة 189)
      if (this.t - (this._pt || 0) > .25) this._pv = .25; this._pt = this.t; this._pv = Math.min(1, this._pv + dt * 4.5);   // بيبدأ يمشي في خطوة، مش بسرعته كلها من أول لحظة
      const step = this.speed * (this._spk || 1) * dt * (this.rb ? this._pv : 1) * (this._halt ? .72 : 1);
      if (d <= step) {
        p.x = tgt.x; p.z = tgt.y; this.path.shift();
        if (!this.path.length) { this.mode = 'idle'; const f = this.onArrive; this.onArrive = null; f && f(); }
      } else { this.targetYaw = Math.atan2(dx, dz); gateStep(this, p, p.x + dx / d * step, p.z + dz / d * step, dt); }
    }
    let dy = this.targetYaw - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    this.yaw += this.rb && !this.pose ? THREE.MathUtils.clamp(dy * 10, -8.5, 8.5) * Math.min(dt, Math.abs(dy) > .85 ? 1 : .1) : dy * Math.min(1, dt * 10);   // اللفة الكبيرة بتاخد وقتها
    this.root.rotation.y = this.yaw;

    let mode = this.mode;
    // النوم على الكنبة: بيقعد الأول وبعدين يتمدد (نسخة 189)
    if (this._nap) { if (mode !== 'nap' || !this.pose) this._nap = null; else if (!this._ease && (this._nap.t += dt) > .25) { this.root.position.copy(this._nap.p); this._nap = null; } else mode = 'sit'; }
    let clip = this.clipAs || CLIP[mode] || 'idle';
    if (this.real && REALX[mode] && this.clips[REALX[mode]]) clip = REALX[mode];
    if (mode === 'dance' && this.rb) {
      if (this._lm !== 'dance' || !this.danceClip) { const opts = ['dance', 'dance2', 'dance3'].filter(c => this.clips[c]); this.danceClip = opts[(Math.random() * opts.length) | 0]; }
      clip = this.danceClip;
    }
    if ((this._bedPose && (mode === 'sleep' || mode === 'lie')) || (this._napPose && mode === 'nap')) clip = 'idle';   // على السرير: بنظبط النومة بنفسنا (sleep.js)
    if (this._care && !this.pose && ['feedp', 'give', 'eat', 'drink', 'push'].includes(mode)) clip = 'idle';   // care.js بيحرّك الجسم بنفسه
    this._lm = mode;
    if (this.carry && (mode === 'idle' || mode === 'hand')) clip = 'holding-both';
    const hb = !!(this.holdBoth && this.rb && this.clips && this.clips['holding-both'] && (mode === 'idle' || mode === 'walk' || mode === 'hand'));
    if (hb && this.clips[clip]) { const b = clip + '#b'; if (!this.clips[b]) this.clips[b] = masked(this.clips[clip], false); clip = b; }
    if (this._ease && this._ease.sit && this._ease.k > .56 && this.clips.idle) clip = 'idle';   // لسه واقف قدام الكرسي
    if (this.nud.v > .28 && clip === 'idle' && !this._bedPose) clip = 'walk';   // بيوسّع لحد: خطوة على جنب مش زحلقة
    if (!this.path.length) this._halt = false; if (this._halt && mode === 'walk' && clip === 'walk') clip = 'idle';
    this.play(clip);
    this.armsLayer(hb);
    // المشي على قد السرعة الحقيقية: سرعة الخطوة وطولها محسوبين من المسافة اللي اتمشت فعلًا (نسخة 150)
    let str = 0;
    if (this.rb && dt > 0) {
      const P = this.root.position, o = this._wp || (this._wp = { x: P.x, z: P.z, v: 2.1 }), d = Math.hypot(P.x - o.x, P.z - o.z);
      if (mode === 'walk') { if (d < .6) o.v += (THREE.MathUtils.clamp(d / dt, .6, 3.6) - o.v) * Math.min(1, dt * 7); str = 1 + .2 * THREE.MathUtils.clamp((o.v - .9) / 1.1, 0, 1.25); str *= (this.strideMul || 1) * (this._gar && LONGG.test(this._gar.real) ? .86 : 1); }   // strideMul: خطوة أقصر (دادة سعاد)
      else o.v = 1.8;
      o.x = P.x; o.z = P.z;
    }
    if (this.actions[clip]) this.actions[clip].timeScale = !clip.startsWith('walk') ? 1 : str ? this._wp.v / ((this.g === 'f' ? 1.31 : 1.13) * str) : 1.35 * (this.walkMul || 1);   // walkMul: أبطأ وهو جعان
    this.mixer && this.mixer.update(dt);

    // لمسات إضافية
    const B = this.body; B.position.set(0, 0, 0); B.rotation.set(0, 0, 0);
    if (mode === 'dance' && this.rb) B.rotation.y = Math.sin(this.t * 2.6) * .12;   // من غير نطّ الجسم كله: القدم على الأرض (نسخة 190)
    if (mode === 'dance' && !this.real) { B.position.y = Math.abs(Math.sin(this.t * 6)) * .12; B.rotation.y = Math.sin(this.t * 3) * .7; }
    if (this.rb && mode === 'nap' && !this._napPose) { const N = window.__nap || NAP; B.rotation.order = 'YXZ'; B.rotation.set(-Math.PI / 2, N[0], 0); B.position.set(N[1] - (this.g === 'f' ? .15 : .02), N[2], N[3]); }
    else if (this.rb && ['sleep', 'lie', 'slip'].includes(mode)) { B.rotation.order = 'YXZ'; B.rotation.set(-Math.PI / 2, 0, 0); B.position.y = .12; B.position.z = mode === 'slip' ? .9 : .3; }
    else if (['sleep', 'lie', 'nap'].includes(mode)) { B.position.y = this.real ? .02 : SLEEP.y; B.rotation.y = SLEEP.r; B.position.z = this.real ? -.45 : SLEEP.z; }
    if (this.rb && mode === 'swing') B.position.y = .01 - BUTT;
    else if (this.rb && (SEATED.has(mode) || mode === 'ride')) {
      B.position.y = .01 - BUTT; const e = this._ease && this._ease.sit ? this._ease : null;
      if (e && sitDown(this, this.seat || {}, e, dt)) { const w = Math.min(1, Math.max(0, (1 - e.k - .5) / .42)); if (w > 0) restHands(this, this.seat || {}, dt, w * w * (3 - 2 * w)); }
      else {
        if (e) this._ease = null;
        seatFeet(this, this.seat || {}); restHands(this, this.seat || {}, dt);
      }
    }
    else if (this.rb && mode === 'soak') { B.position.y = .01 - BUTT; this.tubLegs(); }
    else if (this.rb && mode === 'guitar') B.position.y = 0;
    else if (this.rb && (clip === 'crouch' || clip === 'pick-up')) { if (this.g === 'm') { _dir.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); this.lean('Bip01_Spine1', _dir, mode === 'clean' ? 0 : .32); this.lean('Bip01_Head', _dir, .15); } if (mode === 'clean') { _dir.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); this.lean('Bip01_Spine1', _dir, this.g === 'm' ? .12 : .5); } floorFeet(this); restHands(this, { noLap: 1, crouch: 1 }, dt); this._ikd = null; }
    else if (['sit', 'watch', 'dine', 'toilet', 'guitar', 'swing', 'ride'].includes(mode)) { B.position.y = this.rb ? .16 : -.02; if (this.rb) B.position.z = -.08; }
    // قايم من تقرفص أو من على الأرض: الحركة لسه بتتبدّل، فالقدم بتفضل على الأرض ومبتغوصش (نسخة 190)
    if (this.rb && !this.pose && clip !== 'crouch' && clip !== 'pick-up' && !LYING.has(mode) && mode !== 'slip') { const A = this.actions, w = (A.crouch && A.crouch.isRunning() ? A.crouch.getEffectiveWeight() : 0) + (A['pick-up'] && A['pick-up'].isRunning() ? A['pick-up'].getEffectiveWeight() : 0); if (w > .01) floorFeet(this); }
    // شوطة الكورة: الرجل بترجع لورا وبعدين لقدام والدراعات بتوازن (نسخة 151)
    if (mode === 'kick' && this.rb) {
      const k = this._kt = (this._kt || 0) + dt, u = k < .22 ? -Math.sin(k / .22 * Math.PI / 2) : k < .42 ? -1 + 2.2 * ((k - .22) / .2) : 1.2 * Math.max(0, 1 - (k - .42) / .35), ft = this.model.getObjectByName('Bip01_R_Foot');
      _dir.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); this.lean('Bip01_Spine1', _dir, -.12 * u);
      if (ft) { const T = ft.getWorldPosition(new THREE.Vector3()).addScaledVector(_dir, u * .42); T.y += Math.abs(u) * .16 + (u > 0 ? u * .12 : 0); this.legIK('R', T, _dir.clone()); }
    } else this._kt = 0;
    if (mode === 'drive') B.position.y = this.rb ? .05 : -.1;
    if (mode === 'slow') { B.rotation.z = Math.sin(this.t * 1.7) * .035; B.position.y = Math.abs(Math.sin(this.t * 1.7)) * .012; }
    if (mode === 'push') { B.rotation.x = .12; }
    if (mode === 'laugh') B.rotation.x = Math.sin(this.t * 16) * .05;
    this._mt = this._mk === mode ? (this._mt || 0) + dt : 0; this._mk = mode;   // بقاله قد إيه في الحركة دي
    // الخضة: نطة لفوق وبعدين رعشة صغيرة والإيدين على البُق. والمبلول: حاضن نفسه وبيترعش (نسخة 151)
    if (mode === 'scared') { const h = Math.max(0, 1 - this._mt / .5); B.position.y = Math.abs(Math.sin(this._mt * 9)) * .2 * h; B.rotation.z = Math.sin(this.t * 25) * (.012 + .05 * h); if (this.rb && !this.noFx) this.fright(); }
    if (mode === 'wet') { B.rotation.z = Math.sin(this.t * 40) * .014; if (this.rb && !this.noFx) this.shiver(); }
    if (mode === 'slip') { if (this.rb) this.slipFall(); else B.position.y = .05; }
    if (str && str !== 1 && mode === 'walk' && !this._halt) B.position.y -= .03 * (str - 1);
    if (this._ease && this._ease.up) {
      const e = this._ease, P = this.root.position;
      if (this.pose || LYING.has(mode) || mode === 'slip' || Math.hypot(P.x - e.wx, P.z - e.wz) > 2.4 || (!SEATED.has(mode) && !standUp(this, e, dt))) this._ease = null;
    } else if (this._ease && this._ease.sit) { if (!SEATED.has(mode)) this._ease = null; }
    else if (this._ease) {
      const e = this._ease; e.k -= dt / e.dur;
      if (e.k <= 0) this._ease = null;
      else {
        const s = e.k * e.k * (3 - 2 * e.k), c = Math.cos(this.yaw), sn = Math.sin(this.yaw);
        // من إحداثيات الدنيا لإحداثيات الشخصية
        B.position.x += (e.dx * c - e.dz * sn) * s; B.position.z += (e.dx * sn + e.dz * c) * s; B.position.y += e.dy * s;
        B.rotation.y += e.dyaw * s;
      }
    }
    this.nudge();
    if (this.rb && this.model && !this.pose && !this._ease && !this.noGait && this.root.visible && (mode === 'walk' || mode === 'idle' || mode === 'hand') && !this._bedPose && !this._care && clip !== 'crouch' && clip !== 'pick-up') gait(this, dt, mode === 'walk' && !this._halt ? str : 0); else this._gt = null;
    this.blob.visible = !['sleep', 'lie', 'nap'].includes(mode) && this.root.position.y - (this.floorY || 0) < 1.2;
  }
}

// موديل عادي (قطة، عربية...) بحجم محدد
export async function loadProp(name, height) {
  const g = await loadGLB(name);
  const m = cloneSkinned(g.scene);
  // الموديلات اللي بعضم (زي القطة) لازم نقيسها بعد العضم ما يتحرك، لأن حجمها الحقيقي غير حجم الشكل الخام بـ100 مرة.
  // قبل كده القطة كانت بتطلع أصغر من حبة رز فمش باينة خالص (نسخة 136)
  let skinned = false; m.traverse(o => { if (o.isSkinnedMesh) skinned = true; });
  const measure = () => { m.updateMatrixWorld(true); if (skinned) m.traverse(o => { if (o.isSkinnedMesh) o.skeleton.update(); }); return new THREE.Box3().setFromObject(m, skinned); };
  const size = measure().getSize(new THREE.Vector3());
  m.scale.setScalar(height / (size.y || 1));
  const b2 = measure(); m.position.y -= b2.min.y;
  m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.isSkinnedMesh) o.frustumCulled = false; } });
  const wrap = new THREE.Group(); wrap.add(m);
  const mixer = g.animations.length ? new THREE.AnimationMixer(m) : null;
  const clips = {}; g.animations.forEach(c => (clips[c.name.split('|').pop()] = c));
  return { obj: wrap, mixer, clips };
}
