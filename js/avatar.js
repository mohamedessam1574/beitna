// شخصيات 3D جاهزة (Kenney Mini Characters - CC0) بحركات حقيقية
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { Character } from './character.js?v=75';

// شخصيات واقعية (Quaternius Universal Base Characters - CC0) + الكرتونية القديمة
export const MODELS = {
  m: ['rb_m_1', 'rb_m_2', 'rb_m_3', 'rb_m_4'],
  f: ['rb_f_1', 'rb_f_2', 'rb_f_3', 'rb_f_4', 'rb_f_5'],
};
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

const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const cache = {};
export const loadGLB = name => cache[name] || (cache[name] = new Promise((res, rej) => loader.load(`models/${name}.glb?v=4`, res, undefined, rej)));

const SCALE = 2.55;
const CLIP = {
  idle: 'idle', walk: 'walk', scared: 'jump', slip: 'die', wet: 'emote-no', hand: 'idle', shower: 'idle', wave: 'emote-yes', laugh: 'emote-yes', dance: 'emote-yes',
  sit: 'sit', ride: 'sit', watch: 'sit', dine: 'sit', toilet: 'sit', guitar: 'sit', swing: 'sit', drive: 'drive',
  sleep: 'die', lie: 'die', nap: 'die',
  hug: 'holding-both', rock: 'holding-both', sing: 'holding-both', feedb: 'holding-both',
  cook: 'interact-right', dishes: 'interact-right', wash: 'interact-right', laundry: 'interact-left', bbq: 'interact-right',
  fix: 'interact-right', open: 'pick-up', eat: 'interact-right', drink: 'interact-right', water: 'interact-left',
  kneel: 'crouch', hide: 'crouch', pet: 'crouch', feed: 'crouch', clean: 'crouch', bathe: 'crouch', change: 'crouch', crawl: 'crouch',
};
export const FACE = { r: .13, y: .17, z: .2 };
export const SLEEP = { r: 0, z: 0, y: .08 };
const ONCE = new Set(['die', 'pick-up', 'jump', 'consume']);
const NAP = [-Math.PI / 2, -.8, .25, -.05];
const REALX = { laugh: 'laugh', slip: 'fall', dance: 'dance', eat: 'consume', drink: 'consume', wave: 'wave', fold: 'folded' };

export class Avatar extends Character {
  build() {
    this.holder = new THREE.Group(); this.body.add(this.holder);
    this.mixer = null; this.actions = {}; this.cur = null; this.modelName = null; this.bellyP = 0;
  }
  setLook(l = {}) {
    super.setLook(l);
    const list = MODELS[this.g] || MODELS.m;
    this.look.model = list.includes(l.model) ? l.model : list[0];
    if (this.look.model !== this.modelName) this.loadModel(this.look.model);
    else applyRealLook(this);
  }
  async loadModel(name) {
    this.modelName = name;
    let g;
    try { g = await loadGLB(name); } catch (e) { console.warn('model', e); if (!this.fallback) { this.fallback = true; Character.prototype.build.call(this); super.setLook(this.look); } return; }
    if (this.modelName !== name) return;
    this.holder.clear();
    const m = cloneSkinned(g.scene);
    this.real = isReal(name);
    if (this.real) {
      m.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(m, true), h = box.getSize(new THREE.Vector3()).y;
      this.rb = isRb(name);
      const k = (this.rb ? (this.g === 'f' ? 1.9 : 2.0) : (this.g === 'f' ? 1.66 : 1.76)) / h;
      if (this.rb) { m.scale.setScalar(k); this.realU = null; m.traverse(o => { if (o.isMesh && o.material.map) o.material.map.anisotropy = 4; }); }
      else { m.scale.set(k * .9, k, k * .9); dressReal(this, m); }
    } else { m.scale.setScalar(SCALE); this.realU = null; }
    m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; if (this.root.userData.pick) o.userData.item = this.root.userData.pick; } });
    this.holder.add(m); this.model = m;
    this.mixer = new THREE.AnimationMixer(m);
    this.clips = {}; g.animations.forEach(c => (this.clips[c.name] = c));
    this.actions = {}; this.cur = null;
    this.torso = null; m.traverse(o => { if (o.isBone && (o.name === 'torso' || o.name === 'spine_01' || o.name === 'Bip01 Spine1')) this.torso = o; });
    if (this.g === 'f' && this.torso) {
      this.belly = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 12), new THREE.MeshStandardMaterial({ color: '#f1c2a4', roughness: .7 }));
      this.belly.castShadow = true; this.torso.add(this.belly); this.belly.visible = false;
      this.setBelly(this.bellyP);
    }
    this.head = null; m.traverse(o => { if (o.isBone && (o.name === 'head' || o.name === 'Head' || o.name === 'Bip01 Head')) this.head = o; });
    if (this.faceURL) this.setFace(this.faceURL, true);
    this.onModel && this.onModel(m);
  }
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
  update(dt) {
    if (this.fallback) return super.update(dt);
    this.t += dt;
    // الحركة على الطريق
    if (this.mode === 'walk' && this.path.length) {
      const p = this.root.position, tgt = this.path[0];
      const dx = tgt.x - p.x, dz = tgt.y - p.z, d = Math.hypot(dx, dz), step = this.speed * dt;
      if (d <= step) {
        p.x = tgt.x; p.z = tgt.y; this.path.shift();
        if (!this.path.length) { this.mode = 'idle'; const f = this.onArrive; this.onArrive = null; f && f(); }
      } else { p.x += dx / d * step; p.z += dz / d * step; this.targetYaw = Math.atan2(dx, dz); }
    }
    let dy = this.targetYaw - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    this.yaw += dy * Math.min(1, dt * 10);
    this.root.rotation.y = this.yaw;

    const mode = this.mode;
    let clip = CLIP[mode] || 'idle';
    if (this.real && REALX[mode] && this.clips[REALX[mode]]) clip = REALX[mode];
    if (mode === 'dance' && this.rb) {
      if (this._lm !== 'dance' || !this.danceClip) { const opts = ['dance', 'dance2', 'dance3'].filter(c => this.clips[c]); this.danceClip = opts[(Math.random() * opts.length) | 0]; }
      clip = this.danceClip;
    }
    this._lm = mode;
    if (this.carry && (mode === 'idle' || mode === 'hand')) clip = 'holding-both';
    this.play(clip);
    if (this.actions[clip]) this.actions[clip].timeScale = clip === 'walk' ? 1.35 : 1;
    this.mixer && this.mixer.update(dt);

    // لمسات إضافية
    const B = this.body; B.position.set(0, 0, 0); B.rotation.set(0, 0, 0);
    if (mode === 'dance' && this.rb) { B.position.y = Math.abs(Math.sin(this.t * 5.2)) * .05; B.rotation.y = Math.sin(this.t * 2.6) * .3; }
    if (mode === 'dance' && !this.real) { B.position.y = Math.abs(Math.sin(this.t * 6)) * .12; B.rotation.y = Math.sin(this.t * 3) * .7; }
    if (this.rb && mode === 'nap') { const N = window.__nap || NAP; B.rotation.order = 'YXZ'; B.rotation.set(-Math.PI / 2, N[0], 0); B.position.set(N[1], N[2], N[3]); }
    else if (this.rb && ['sleep', 'lie', 'slip'].includes(mode)) { B.rotation.order = 'YXZ'; B.rotation.set(-Math.PI / 2, 0, 0); B.position.y = .12; B.position.z = mode === 'slip' ? .9 : .3; }
    else if (['sleep', 'lie', 'nap'].includes(mode)) { B.position.y = this.real ? .02 : SLEEP.y; B.rotation.y = SLEEP.r; B.position.z = this.real ? -.45 : SLEEP.z; }
    if (['sit', 'watch', 'dine', 'toilet', 'guitar', 'swing', 'ride'].includes(mode)) { B.position.y = this.rb ? .16 : -.02; if (this.rb) B.position.z = -.08; }
    if (mode === 'drive') B.position.y = this.rb ? .05 : -.1;
    if (mode === 'laugh') B.rotation.x = Math.sin(this.t * 16) * .05;
    if (mode === 'scared') { B.position.y = Math.abs(Math.sin(this.t * 14)) * .25; B.rotation.z = Math.sin(this.t * 25) * .08; }
    if (mode === 'wet') B.rotation.z = Math.sin(this.t * 40) * .04;
    if (mode === 'slip') B.position.y = .05;
    this.blob.visible = !['sleep', 'lie', 'nap'].includes(mode);
  }
}

// موديل عادي (قطة، عربية...) بحجم محدد
export async function loadProp(name, height) {
  const g = await loadGLB(name);
  const m = cloneSkinned(g.scene);
  const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3());
  m.scale.setScalar(height / size.y);
  const b2 = new THREE.Box3().setFromObject(m); m.position.y -= b2.min.y;
  m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const wrap = new THREE.Group(); wrap.add(m);
  const mixer = g.animations.length ? new THREE.AnimationMixer(m) : null;
  const clips = {}; g.animations.forEach(c => (clips[c.name.split('|').pop()] = c));
  return { obj: wrap, mixer, clips };
}
