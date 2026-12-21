// شخصيات 3D جاهزة (Kenney Mini Characters - CC0) بحركات حقيقية
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { Character } from './character.js?v=38';

export const MODELS = {
  m: ['a', 'b', 'c', 'd', 'e', 'f'].map(v => 'mini_male_' + v),
  f: ['b', 'c', 'd', 'e', 'f'].map(v => 'mini_female_' + v),
};
export const thumbOf = name => 'icons/' + name.replace('mini_male_', 'm_').replace('mini_female_', 'f_') + '.png';

const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const cache = {};
export const loadGLB = name => cache[name] || (cache[name] = new Promise((res, rej) => loader.load(`models/${name}.glb?v=1`, res, undefined, rej)));

const SCALE = 2.55;
const CLIP = {
  idle: 'idle', walk: 'walk', scared: 'jump', slip: 'die', wet: 'emote-no', hand: 'idle', shower: 'idle', wave: 'emote-yes', laugh: 'emote-yes', dance: 'emote-yes',
  sit: 'sit', ride: 'sit', watch: 'sit', dine: 'sit', toilet: 'sit', guitar: 'sit', swing: 'sit', drive: 'drive',
  sleep: 'die', lie: 'die', nap: 'die',
  hug: 'holding-both', rock: 'holding-both', sing: 'holding-both', feedb: 'holding-both',
  cook: 'interact-right', dishes: 'interact-right', wash: 'interact-right', laundry: 'interact-left', bbq: 'interact-right',
  fix: 'interact-right', open: 'pick-up', eat: 'interact-right', drink: 'interact-right', water: 'interact-left',
  kneel: 'crouch', pet: 'crouch', feed: 'crouch', clean: 'crouch', bathe: 'crouch', change: 'crouch', crawl: 'crouch',
};
export const FACE = { r: .13, y: .17, z: .2 };
export const SLEEP = { r: 0, z: 0, y: .08 };
const ONCE = new Set(['die', 'pick-up', 'jump']);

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
  }
  async loadModel(name) {
    this.modelName = name;
    let g;
    try { g = await loadGLB(name); } catch (e) { console.warn('model', e); if (!this.fallback) { this.fallback = true; Character.prototype.build.call(this); super.setLook(this.look); } return; }
    if (this.modelName !== name) return;
    this.holder.clear();
    const m = cloneSkinned(g.scene);
    m.scale.setScalar(SCALE);
    m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; if (this.root.userData.pick) o.userData.item = this.root.userData.pick; } });
    this.holder.add(m); this.model = m;
    this.mixer = new THREE.AnimationMixer(m);
    this.clips = {}; g.animations.forEach(c => (this.clips[c.name] = c));
    this.actions = {}; this.cur = null;
    this.torso = null; m.traverse(o => { if (o.isBone && o.name === 'torso') this.torso = o; });
    if (this.g === 'f' && this.torso) {
      this.belly = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 12), new THREE.MeshStandardMaterial({ color: '#f1c2a4', roughness: .7 }));
      this.belly.castShadow = true; this.torso.add(this.belly); this.belly.visible = false;
      this.setBelly(this.bellyP);
    }
    this.head = null; m.traverse(o => { if (o.isBone && o.name === 'head') this.head = o; });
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
    if (this.carry && (mode === 'idle' || mode === 'hand')) clip = 'holding-both';
    this.play(clip);
    if (this.actions[clip]) this.actions[clip].timeScale = clip === 'walk' ? 1.35 : 1;
    this.mixer && this.mixer.update(dt);

    // لمسات إضافية
    const B = this.body; B.position.set(0, 0, 0); B.rotation.set(0, 0, 0);
    if (mode === 'dance') { B.position.y = Math.abs(Math.sin(this.t * 6)) * .12; B.rotation.y = Math.sin(this.t * 3) * .7; }
    if (['sleep', 'lie', 'nap'].includes(mode)) { B.position.y = SLEEP.y; B.rotation.y = SLEEP.r; B.position.z = SLEEP.z; }
    if (['sit', 'watch', 'dine', 'toilet', 'guitar', 'swing', 'ride'].includes(mode)) B.position.y = -.02;
    if (mode === 'drive') B.position.y = -.1;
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
