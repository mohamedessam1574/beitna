// 🧵 لبس بقماش حقيقي (نسخة 237): البدلة والجلد والترينج والجلابية والبالطو والعباية والفساتين بقوا هدوم متصورة ومتفصّلة بكرمشتها وزرايرها،
// راكبة على نفس عضم الشخصية (كل شخصيات Rocketbox نفس الهيكل بالظبط). الوش والشعر والمقاس بتوع اللاعب زي ما هم، ولون الإيد بيتظبط على جلده.
// كل طقم بينزل أول ما حد يلبسه بس، ولحد ما يجهز اللبس اللي قبله بيفضل ظاهر.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { lookMat, upOf } from './looks.js?v=253';

// f: الملف، t: صورة تانية لنفس الطقم، skirt: جيبة طويلة فوقه (garments.js)، under: ألوانه [فوق، تحت، جزمة] للي بيسأل عنها، s: جلد اللي في الصورة
export const REAL = {
  suit: { f: 'suit', g: 'm', under: ['#171b29', '#171b29', '#141414'], s: [.5711, .3003, .2122] },
  leather: { f: 'leather', g: 'm', under: ['#3a2114', '#2c405e', '#5a3a22'], s: [.314, .1329, .0666] },
  track: { f: 'track', g: 'm', under: ['#1c2a52', '#1c2a52', '#f4f4f4'], s: [.6445, .2789, .1144] },
  galab: { f: 'galab', g: 'm', under: ['#ded5c0', '#ded5c0', '#2a2624'], s: [.3916, .1746, .0865] },
  galabh: { f: 'galab', t: 'ot_galabh', g: 'm', under: ['#aab6bf', '#aab6bf', '#2a2624'], s: [.3916, .1746, .0865] },
  doctor: { f: 'doctor', g: 'm', under: ['#f3f5f4', '#22241f', '#1d1a18'], s: [.4793, .2502, .162] },
  waiter: { f: 'waiter', g: 'm', under: ['#efeae0', '#17171b', '#141416'], s: [.5089, .227, .15] },
  fireman: { f: 'fire', g: 'm', under: ['#8a6238', '#8a6238', '#101012'], s: null },
  abaya: { f: 'abayan', g: 'f', under: ['#17171a', '#17171a', '#121212'], s: [.5149, .2423, .1221] },
  abayas: { f: 'abayas', g: 'f', under: ['#17171a', '#17171a', '#121212'], s: [.5149, .2423, .1221] },   // نفسها داخلة تحت الطرحة البيضا بتاعة rb_f_5
  evening: { f: 'gown', g: 'f', skirt: 'r_evening', under: ['#6d1830', '#6d1830', '#2a1016'], s: [.5647, .2831, .1559] },
  dress: { f: 'gown', t: 'ot_dress', g: 'f', skirt: 'r_dress', under: ['#7fb0d4', '#cf9d84', '#d8ccb8'], s: [.5647, .2831, .1559] },
  bride: { f: 'gown', t: 'ot_bride', g: 'f', skirt: 'r_bride', under: ['#efe9e2', '#efe9e2', '#efe9e2'], s: [.5647, .2831, .1559] },
};
export const SKIN = { rb_m_1: '#bb846d', rb_m_2: '#cd977b', rb_m_3: '#cd977b', rb_m_4: '#835642', rb_f_1: '#d4a18a', rb_f_2: '#d3a088', rb_f_3: '#d4a18a', rb_f_4: '#cd9177', rb_f_5: '#c48f6e', rb_m_dm: '#b98a70', rb_m_df: '#b58563' };
export const hooks = { ready: null };   // main.js: هل اللون جهز على كارت الشاشة
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder); const texL = new THREE.TextureLoader();
const files = {}, texs = {}, got = {};
function load(key) {
  const R = REAL[key], P = files[R.f] || (files[R.f] = new Promise((ok, no) => loader.load(`models/ot_${R.f}.glb?v=13`, g => {
    const S = []; g.scene.traverse(o => { if (o.isSkinnedMesh) S.push(o); }); const b = S.find(o => /_body$/.test(o.material.name)); if (!b) return no(new Error('outfit')); ok({ body: b, more: S.filter(o => o !== b) });
  }, undefined, e => { delete files[R.f]; no(e); })));
  const T = !R.t ? null : texs[R.t] || (texs[R.t] = new Promise((ok, no) => texL.load(`models/${R.t}.webp?v=4`, t => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, e => { delete texs[R.t]; no(e); })));
  return Promise.all([P, T]).then(([d, t]) => (got[key] = { ...d, map: t }));
}
const names = sk => sk.bones.map(b => b.name);
function skel(c, src) { const at = {}; c.model.traverse(o => { if (o.isBone && !at[o.name]) at[o.name] = o; }); return new THREE.Skeleton(names(src).map(n => at[n] || at.Bip01_Spine1), src.boneInverses); }
// الطقم على مقاس الشخصية دي: خامة بلون جلدها، وعضمها هي
export async function fit(c, key, body) {
  const R = REAL[key], D = got[key] || await load(key), up = upOf(D.body), sk = skel(c, D.body.skeleton);
  const mt = D.body.material.clone(); if (D.map) mt.map = D.map; mt.map.anisotropy = 4; mt.side = THREE.DoubleSide; mt.shadowSide = THREE.FrontSide; mt.userData = { own: 1 };   // الوشين: من جوه الياقة والكم كان بيبان خرم على اللي وراه
  const a = new THREE.Color(SKIN[c.modelName] || '#c8957b'), k = R.s ? new THREE.Vector3(a.r / R.s[0], a.g / R.s[1], a.b / R.s[2]) : new THREE.Vector3(1, 1, 1);
  mt.onBeforeCompile = sh => { sh.uniforms.uSkinK = { value: k }; sh.fragmentShader = 'uniform vec3 uSkinK;\n' + sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n diffuseColor.rgb *= mix( vec3( 1.0 ), uSkinK, texelRoughness.r );'); };
  mt.customProgramCacheKey = () => 'outfit'; lookMat(mt, 'body', up);
  const more = D.more.map(o => { const m = o.material.clone(), skin = /_skin$/.test(m.name); if (skin) m.color.copy(a).multiplyScalar(.8); const x = new THREE.SkinnedMesh(o.geometry, lookMat(m, skin ? 'skin' : 'cloth', up)); x.material.userData.own = 1; x.bind(sk, body.bindMatrix); x.frustumCulled = false; x.castShadow = x.receiveShadow = true; x.userData.wear = 1; if (body.userData.item) x.userData.item = body.userData.item; return x; });
  // بيتجهّز وهو مستخبي، عشان الجسم ميختفيش لحظة
  if (hooks.ready && body.parent) {
    const w = new THREE.SkinnedMesh(D.body.geometry, mt); w.bind(sk, body.bindMatrix); w.frustumCulled = false; w.castShadow = false; w.receiveShadow = true; w.position.copy(body.position); w.quaternion.copy(body.quaternion); w.scale.copy(body.scale);
    mt.colorWrite = mt.depthWrite = false; body.parent.add(w); const t0 = performance.now(); while (!hooks.ready(mt) && performance.now() - t0 < 2500) await new Promise(r => setTimeout(r, 40)); w.removeFromParent(); mt.colorWrite = mt.depthWrite = true;
  }
  return { geo: D.body.geometry, mt, sk, more };
}
