import * as THREE from 'three';
import { addBody } from './bodies.js?v=177';

export const SKIN = ['#f6d7bf', '#e9bf98', '#d4a07a', '#b07a52', '#7d5236'];
export const HAIR = ['#1f1a17', '#4a2f1e', '#8a5a33', '#c99a5b', '#a3341f', '#e8e0d0'];
export const SHIRT = ['#e2574c', '#3b7be0', '#2f9e6a', '#f2c14e', '#8e5bd6', '#ff8fb1', '#ffffff', '#2b2b2b'];
export const PANTS = ['#2f3e5c', '#1e1e1e', '#6b4f3a', '#c9b79c', '#7a8a99'];

const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .7 });
let _blob = null;
function blobTex() {
  if (_blob) return _blob;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (_blob = new THREE.CanvasTexture(c));
}
function m(geo, material, parent, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, material); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
}

// بوابة للمشي على الطريق: لو بترجع true يبقى قدامك باب مقفول، فتستنى لحد ما يتفتح (نسخة 114)
let gate = null;
export const setGate = fn => { gate = fn; };
// خطوة على الطريق بتحترم الأبواب المقفولة (بيستخدمها Character و Avatar)
export function gateStep(c, p, nx, nz, dt) {
  if (gate && c.root.visible && gate(nx, nz, p) && !gate(p.x, p.z)) {
    if ((c.gateT = (c.gateT || 0) + dt) > 4) { c.gateT = 0; c.path = []; c.mode = 'idle'; c.onArrive = null; }
    return;
  }
  c.gateT = 0; p.x = nx; p.z = nz;
}
export class Character {
  constructor({ g = 'm', look = {}, name = '' } = {}) {
    this.g = g; this.name = name;
    this.root = new THREE.Group();     // المكان والاتجاه
    this.body = new THREE.Group();     // الوضعية
    this.root.add(this.body);
    this.mats = { skin: mat('#e9bf98'), hair: mat('#1f1a17'), shirt: mat('#e2574c'), pants: mat('#2f3e5c'), shoe: mat('#2a2a2a'), eye: mat('#1a1a1a'), white: mat('#ffffff'), lip: mat('#b5524a') };
    this.build();
    this.setLook(look);
    const blob = new THREE.Mesh(new THREE.CircleGeometry(.38, 24), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = .025; this.root.add(blob); this.blob = blob;
    this.blinkT = 2 + Math.random() * 3;
    this.path = []; this.speed = 2.1;
    this.mode = 'idle'; this.t = Math.random() * 10; this.yaw = 0; this.targetYaw = 0;
    this.pose = null; this.onArrive = null;
    this.nud = { x: 0, z: 0, v: 0 }; addBody(this);   // زحزحة الجسم على جنب عشان ميدخلش في حد (apart.js)
  }
  // الزحزحة بتتطبق على الجسم بس، ومكان الشخصية في الحسابات زي ما هو
  nudge() {
    const n = this.nud; if (!n.x && !n.z) { if (this._nb) { this._nb = 0; this.blob.position.x = this.blob.position.z = 0; } return; }
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), x = n.x * c - n.z * s, z = n.x * s + n.z * c;
    this.body.position.x += x; this.body.position.z += z; this.blob.position.x = x; this.blob.position.z = z; this._nb = 1;
  }

  build() {
    const f = this.g === 'f', M = this.mats, B = this.body;
    const s = f ? .94 : 1;
    B.scale.setScalar(s);
    // الرجلين: فخدة + ساق
    this.legs = [-1, 1].map(side => {
      const hip = new THREE.Group(); hip.position.set(side * .1, .86, 0); B.add(hip);
      m(new THREE.CapsuleGeometry(.075, .3, 4, 10), M.pants, hip, 0, -.22, 0);
      const knee = new THREE.Group(); knee.position.set(0, -.43, 0); hip.add(knee);
      m(new THREE.CapsuleGeometry(.065, .3, 4, 10), f ? M.skin : M.pants, knee, 0, -.2, 0);
      const shoe = m(new THREE.BoxGeometry(.12, .08, .24), M.shoe, knee, 0, -.39, .04);
      return { hip, knee, shoe };
    });
    // الجسم
    const torso = m(new THREE.CapsuleGeometry(.2, .36, 4, 14), M.shirt, B, 0, 1.18, 0);
    torso.scale.set(f ? 1.0 : 1.18, 1, .72);
    this.torso = torso;
    if (f) {
      this.belly = m(new THREE.SphereGeometry(.17, 16, 12), M.shirt, B, 0, 1.0, .08);
      this.belly.visible = false;
      const skirt = m(new THREE.CylinderGeometry(.2, .3, .42, 18, 1, true), M.pants, B, 0, .78, 0);
      skirt.material = M.pants; skirt.scale.z = .85;
      const sk2 = m(new THREE.CircleGeometry(.3, 18), M.pants, B, 0, .57, 0); sk2.rotation.x = Math.PI / 2; sk2.scale.y = .85;
      this.skirt = skirt;
    } else {
      m(new THREE.CylinderGeometry(.205, .2, .16, 14), M.pants, B, 0, .9, 0).scale.set(1.15, 1, .72);
    }
    // الإيدين
    this.arms = [-1, 1].map(side => {
      const sh = new THREE.Group(); sh.position.set(side * (f ? .25 : .285), 1.44, 0); B.add(sh);
      m(new THREE.CapsuleGeometry(.06, .22, 4, 8), M.shirt, sh, 0, -.13, 0);
      const el = new THREE.Group(); el.position.set(0, -.3, 0); sh.add(el);
      m(new THREE.CapsuleGeometry(.052, .2, 4, 8), M.skin, el, 0, -.12, 0);
      m(new THREE.SphereGeometry(.06, 10, 8), M.skin, el, 0, -.27, 0);
      return { sh, el, side };
    });
    // الراس
    const head = new THREE.Group(); head.position.set(0, 1.58, 0); head.scale.setScalar(1.2); B.add(head); this.head = head;
    m(new THREE.CylinderGeometry(.06, .07, .12, 10), M.skin, head, 0, -.02, 0);
    const skull = m(new THREE.SphereGeometry(.155, 22, 18), M.skin, head, 0, .13, 0); skull.scale.set(1, 1.08, 1);
    this.eyes = [];
    [-1, 1].forEach(side => {
      const eye = new THREE.Group(); eye.position.set(side * .058, .15, .13); head.add(eye); this.eyes.push(eye);
      const wh = m(new THREE.SphereGeometry(.034, 14, 10), M.white, eye, 0, 0, 0); wh.scale.set(1, 1.15, .5);
      m(new THREE.SphereGeometry(.022, 12, 10), M.eye, eye, 0, -.002, .014).scale.set(1, 1.1, .6);
      m(new THREE.SphereGeometry(.007, 6, 6), M.white, eye, .008, .01, .028);
      if (f) [-.02, 0, .02].forEach((x, k) => { const l = m(new THREE.BoxGeometry(.006, .02, .004), M.eye, eye, x, .04, .01); l.rotation.z = (k - 1) * -.5 * side; });
      const brow = m(new THREE.BoxGeometry(.05, .012, .01), M.hair, head, side * .058, .205, .142); brow.rotation.z = side * -.12;
      m(new THREE.SphereGeometry(.03, 8, 6), M.skin, head, side * .155, .13, 0).scale.set(.5, 1, .8);
      if (f) { const ch = m(new THREE.CircleGeometry(.025, 12), new THREE.MeshBasicMaterial({ color: '#f29b9b', transparent: true, opacity: .55 }), head, side * .085, .1, .147); ch.castShadow = false; }
    });
    m(new THREE.SphereGeometry(.018, 8, 6), M.skin, head, 0, .12, .155);
    const mouth = m(new THREE.TorusGeometry(.026, .007, 6, 14, Math.PI), f ? M.lip : mat('#7a3d33'), head, 0, .078, .148);
    mouth.rotation.z = Math.PI;
    this.mouth = mouth;
    // الشعر
    const capG = new THREE.SphereGeometry(.165, 22, 14, 0, Math.PI * 2, 0, Math.PI * .5);
    const cap = m(capG, M.hair, head, 0, .14, -.01); cap.scale.set(1.03, 1.15, 1.06); cap.rotation.x = -.18;
    if (f) {
      const back = m(new THREE.CapsuleGeometry(.14, .3, 4, 12), M.hair, head, 0, -.02, -.08); back.scale.set(1.15, 1, .55);
      [-1, 1].forEach(side => { const sd = m(new THREE.CapsuleGeometry(.05, .26, 4, 8), M.hair, head, side * .14, .0, -.0); sd.scale.z = .8; });
      const bang = m(new THREE.SphereGeometry(.12, 14, 8, 0, Math.PI * 2, 0, Math.PI * .35), M.hair, head, .03, .2, .06); bang.rotation.x = .9;
    } else {
      const fr = m(new THREE.BoxGeometry(.26, .05, .08), M.hair, head, 0, .245, .1); fr.rotation.x = .4;
    }
  }

  setLook(l = {}) {
    this.look = { skin: l.skin ?? SKIN[1], hair: l.hair ?? HAIR[0], shirt: l.shirt ?? SHIRT[0], pants: l.pants ?? PANTS[0] };
    this.mats.skin.color.set(this.look.skin);
    this.mats.hair.color.set(this.look.hair);
    this.mats.shirt.color.set(this.look.shirt);
    this.mats.pants.color.set(this.look.pants);
  }

  setBelly(p) { if (!this.belly) return; this.belly.visible = p > .02; const k = .5 + p * .7; this.belly.scale.set(k, k, k * 1.1); this.belly.position.z = .02 + p * .12; }
  get pos() { return this.root.position; }
  place(x, z, yaw = this.yaw) { this.root.position.set(x, 0, z); this.yaw = this.targetYaw = yaw; this.root.rotation.y = yaw; }

  // يمشي في طريق [[x,z]...]
  walk(path, onArrive = null) {
    this.clearPose();
    this.path = path ? path.slice(1).map(p => new THREE.Vector2(p[0], p[1])) : [];
    this.onArrive = onArrive;
    this.mode = this.path.length ? 'walk' : 'idle';
    if (!this.path.length && onArrive) { const f = onArrive; this.onArrive = null; f(); }
  }
  clearPose() {
    if (this.pose) { this.root.position.set(this.pose.backX, this.floorY || 0, this.pose.backZ); this.pose = null; }
    this.root.position.y = this.floorY || 0;   // floorY: ارتفاع الأرض تحته في الأماكن المدرّجة
  }
  // وضعية عند حاجة (اقعد، نام...)
  setPose(kind, spot) {
    const back = this.pose ? { x: this.pose.backX, z: this.pose.backZ } : { x: this.root.position.x, z: this.root.position.z };
    this.mode = kind;
    this.pose = { kind, backX: back.x, backZ: back.z };
    if (spot) {
      // حاجات صغيرة (شمعة، طبق) مكانها ax/az بس: من غير دي كانت الشخصية بتختفي واللعبة تعلّق (نسخة 166)
      this.root.position.set(spot.px ?? spot.ax ?? this.root.position.x, spot.py || 0, spot.pz ?? spot.az ?? this.root.position.z);
      this.yaw = this.targetYaw = spot.ry ?? this.yaw; this.root.rotation.y = this.yaw;
    }
  }
  act(kind) { // حركة في مكانه
    if (this.pose && !['sit', 'lie', 'sleep', 'toilet'].includes(this.pose.kind)) this.clearPose();
    this.path = []; this.mode = kind;
  }
  face(x, z) { this.targetYaw = Math.atan2(x - this.root.position.x, z - this.root.position.z); }

  update(dt) {
    this.t += dt;
    const t = this.t, L = this.legs, A = this.arms, B = this.body;
    // الحركة على الطريق
    if (this.mode === 'walk' && this.path.length) {
      const p = this.root.position, tgt = this.path[0];
      const dx = tgt.x - p.x, dz = tgt.y - p.z, d = Math.hypot(dx, dz);
      const step = this.speed * (this._spk || 1) * dt;
      if (d <= step) {
        p.x = tgt.x; p.z = tgt.y; this.path.shift();
        if (!this.path.length) { this.mode = 'idle'; const f = this.onArrive; this.onArrive = null; f && f(); }
      } else {
        const nx = p.x + dx / d * step, nz = p.z + dz / d * step;
        this.targetYaw = Math.atan2(dx, dz);
        gateStep(this, p, nx, nz, dt); // واقف قدام باب مقفول: بيستنى يتفتح، ولو فضل مقفول (ترباس) بيرجع
      }
    }
    // لف ناعم
    let dy = this.targetYaw - this.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    this.yaw += dy * Math.min(1, dt * 10);
    this.root.rotation.y = this.yaw;

    // reset
    B.rotation.set(0, 0, 0); B.position.set(0, 0, 0);
    L.forEach(l => { l.hip.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); });
    A.forEach(a => { a.sh.rotation.set(0, 0, 0); a.el.rotation.set(0, 0, 0); });
    this.head.rotation.set(0, 0, 0);
    const breath = Math.sin(t * 2) * .006;
    // رمش وتعبيرات
    this.blinkT -= dt;
    let eyeY = 1;
    if (this.blinkT < 0) { eyeY = .1; if (this.blinkT < -.12) this.blinkT = 2.5 + Math.random() * 3.5; }
    if (['sleep', 'nap'].includes(this.mode)) eyeY = .1;
    if (['laugh', 'hug', 'pet'].includes(this.mode)) eyeY = .35;
    this.eyes.forEach(e => (e.scale.y = eyeY));
    const happy = ['dance', 'hug', 'laugh', 'wave', 'eat', 'guitar', 'pet', 'swing', 'watch'].includes(this.mode);
    this.mouth.scale.set(happy ? 1.35 : 1, happy ? 1.5 : 1, 1);
    this.blob.visible = !this.pose || !['sleep', 'lie', 'nap'].includes(this.mode);

    switch (this.mode) {
      case 'walk': {
        const ph = t * 9.5;
        L.forEach((l, i) => { const s = Math.sin(ph + i * Math.PI); l.hip.rotation.x = s * .55; l.knee.rotation.x = Math.max(0, -Math.cos(ph + i * Math.PI)) * .7; });
        A.forEach((a, i) => { a.sh.rotation.x = -Math.sin(ph + i * Math.PI) * .5; a.el.rotation.x = -.25; a.sh.rotation.z = a.side * .06; });
        B.position.y = Math.abs(Math.sin(ph)) * .04;
        break;
      }
      case 'sit': case 'watch': case 'dine': case 'toilet': {
        L.forEach(l => { l.hip.rotation.x = -Math.PI / 2; l.knee.rotation.x = Math.PI / 2; l.hip.rotation.z = l === L[0] ? .04 : -.04; });
        B.position.y = -.86 + .02;
        A.forEach(a => { a.sh.rotation.x = -.5; a.el.rotation.x = -.6; a.sh.rotation.z = a.side * .1; });
        if (this.mode === 'dine') { const k = (Math.sin(t * 3) + 1) / 2; A[1].sh.rotation.x = -.6 - k * .8; A[1].el.rotation.x = -1.2 - k * .9; }
        B.position.y += breath;
        break;
      }
      case 'lie': case 'sleep': case 'nap': {
        B.rotation.x = -Math.PI / 2; B.position.y = .06; B.position.z = 0;
        A.forEach(a => { a.sh.rotation.z = a.side * .12; });
        if (this.mode !== 'lie') this.head.rotation.y = .3;
        B.position.y += Math.sin(t * 1.4) * .01;
        break;
      }
      case 'dance': {
        const ph = t * 6;
        B.position.y = Math.abs(Math.sin(ph)) * .08;
        B.rotation.z = Math.sin(ph) * .08;
        A.forEach((a, i) => { a.sh.rotation.z = a.side * (2.2 + Math.sin(ph + i) * .4); a.el.rotation.z = a.side * Math.sin(ph * 2) * .5; });
        L.forEach((l, i) => { l.hip.rotation.x = Math.max(0, Math.sin(ph + i * Math.PI)) * -.5; l.knee.rotation.x = Math.max(0, Math.sin(ph + i * Math.PI)) * .8; });
        this.head.rotation.z = Math.sin(ph) * .15;
        this.yaw += dt * .8; this.targetYaw = this.yaw;
        break;
      }
      case 'wave': {
        A[1].sh.rotation.z = 2.6; A[1].el.rotation.z = Math.sin(t * 12) * .5; B.position.y = breath;
        break;
      }
      case 'hug': {
        A.forEach(a => { a.sh.rotation.x = -1.35; a.sh.rotation.y = -a.side * .5; a.el.rotation.x = -.2; a.el.rotation.y = -a.side * .9; });
        B.rotation.x = .06; B.position.y = breath; this.head.rotation.y = .35;
        break;
      }
      case 'hand': {
        A[1].sh.rotation.z = .25; A[1].sh.rotation.x = -.1; B.position.y = breath;
        break;
      }
      case 'cook': case 'dishes': case 'wash': case 'laundry': case 'bbq': case 'take': case 'chop': case 'brew': case 'feedp': case 'give': {
        const k = Math.sin(t * 7);
        A.forEach((a, i) => { a.sh.rotation.x = -.85 + (i ? k : -k) * .15; a.el.rotation.x = -.7; a.sh.rotation.y = -a.side * .25; });
        this.head.rotation.x = .3; B.position.y = breath;
        break;
      }
      case 'eat': case 'drink': {
        const k = (Math.sin(t * 3) + 1) / 2;
        A[1].sh.rotation.x = -.5 - k * .9; A[1].el.rotation.x = -1.4 - k * .6; A[1].sh.rotation.y = -.3;
        B.position.y = breath;
        break;
      }
      case 'water': {
        A.forEach(a => { a.sh.rotation.x = -1.0; a.el.rotation.x = -.3; });
        B.rotation.x = .12 + Math.sin(t * 2) * .03; B.position.y = breath;
        break;
      }
      case 'shower': {
        A.forEach((a, i) => { a.sh.rotation.z = a.side * 2.4; a.el.rotation.z = a.side * (1.6 + Math.sin(t * 8 + i) * .3); });
        this.head.rotation.x = -.3; B.position.y = breath;
        break;
      }
      case 'guitar': {
        const k = Math.sin(t * 14);
        A[0].sh.rotation.x = -.9; A[0].sh.rotation.z = -.5; A[0].el.rotation.x = -.9;
        A[1].sh.rotation.x = -.5; A[1].el.rotation.x = -.9 + k * .25; A[1].sh.rotation.y = .4;
        this.head.rotation.z = Math.sin(t * 3) * .12; B.position.y = breath;
        L.forEach(l => { l.hip.rotation.x = -Math.PI / 2; l.knee.rotation.x = Math.PI / 2; }); B.position.y = -.84;
        break;
      }
      case 'pet': case 'feed': case 'clean': case 'bathe': case 'change': {
        L.forEach(l => { l.hip.rotation.x = -1.1; l.knee.rotation.x = 1.9; });
        B.position.y = -.3; B.rotation.x = .25;
        const k = Math.sin(t * (this.mode === 'clean' ? 10 : 5));
        A.forEach((a, i) => { a.sh.rotation.x = -1.0 + (i ? k : -k) * .2; a.el.rotation.x = -.3; });
        break;
      }
      case 'fix': case 'open': {
        const k = Math.sin(t * 8);
        A.forEach((a, i) => { a.sh.rotation.x = -1.4 + (i ? k : -k) * .15; a.el.rotation.x = -.4; });
        B.position.y = breath;
        break;
      }
      case 'swing': {
        L.forEach(l => { l.hip.rotation.x = -Math.PI / 2 + Math.sin(t * 2.2) * .3; l.knee.rotation.x = Math.PI / 2 - Math.sin(t * 2.2) * .4; });
        B.position.y = -.84; A.forEach(a => { a.sh.rotation.z = a.side * 2.7; a.el.rotation.z = a.side * .2; });
        break;
      }
      case 'laugh': {
        B.rotation.x = -.15 + Math.sin(t * 18) * .04; this.head.rotation.x = -.3;
        A.forEach(a => { a.sh.rotation.x = -.4; a.el.rotation.x = -.8; });
        break;
      }
      case 'crawl': {
        const ph = t * 6;
        B.rotation.x = 1.25; B.position.y = .25; B.position.z = -.55;
        L.forEach((l, i) => { l.hip.rotation.x = -1.4 + Math.sin(ph + i * Math.PI) * .3; l.knee.rotation.x = 1.5; });
        A.forEach((a, i) => { a.sh.rotation.x = -1.2 + Math.sin(ph + i * Math.PI + Math.PI) * .35; });
        this.head.rotation.x = -.9;
        break;
      }
      case 'rock': case 'feedb': case 'sing': {
        B.rotation.z = Math.sin(t * 2) * .06; B.position.y = breath;
        break;
      }
      default: { // idle
        B.position.y = breath;
        A.forEach(a => { a.sh.rotation.z = a.side * .07; a.el.rotation.x = -.08; });
        this.head.rotation.y = Math.sin(t * .5) * .2;
      }
    }
    if (this.carry) { // شايل النونة
      A[0].sh.rotation.set(-1.0, 0, .5); A[0].el.rotation.set(-.9, 0, 0);
      A[1].sh.rotation.set(-1.0, 0, -.5); A[1].el.rotation.set(-.9, 0, 0);
      if (this.mode === 'feedb') { A[1].sh.rotation.x = -1.5 + Math.sin(t * 3) * .1; }
    }
  }
}
