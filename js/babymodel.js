// 👶 بيبي حقيقي معمول بالكود (نسخة 141، طلب محمد): جسم صغير وراس كبيرة، لابس أفرول برجل (من غير جزمة)،
// نايم على ضهره مكلبش أو على جنبه متكوّر، تحت بطانية صغيرة. بيتنفس وبطنه بتطلع وتنزل، وساعات يتقلب أو يحرك إيده.
// نفس واجهة الشخصيات اللي النونة كانت بتستخدمها (root / pos / yaw / mode / update / place / setLook / dispose)
import * as THREE from 'three';

const TAU = Math.PI * 2;
const SM = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
function m(geo, mat, parent, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
}
const grp = (parent, x = 0, y = 0, z = 0, name) => { const g = new THREE.Group(); g.position.set(x, y, z); if (name) g.name = name; parent.add(g); return g; };
const lerp = (a, b, k) => a + (b - a) * k;
const angLerp = (a, b, k) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * k; };

// قماش الأفرول: نقط ونجوم صغيرة فاتحة (اللون نفسه من لون اللبس)
let _fab = null;
function fabricTex() {
  if (_fab) return _fab;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#ffffff';
  const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const px = x * 32 + (y % 2 ? 16 : 0) + 8, py = y * 32 + 10;
    if ((x + y) % 2) star(px, py, 6); else { g.beginPath(); g.arc(px, py, 3.2, 0, TAU); g.fill(); }
  }
  _fab = new THREE.CanvasTexture(c); _fab.wrapS = _fab.wrapT = THREE.RepeatWrapping; _fab.repeat.set(2.5, 2.5); _fab.colorSpace = THREE.SRGBColorSpace;
  return _fab;
}
// البطانية: مربعات هادية وطرف أبيض متني (الطرف اللي فوق)
let _blk = null;
function blanketTex() {
  if (_blk) return _blk;
  const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 160);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.fillStyle = (x + y) % 2 ? '#f3f3f3' : '#dcdcdc'; g.fillRect(4 + x * 20, 26 + y * 16.5, 20, 16.5); }
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 24);           // الطرف المتني
  g.fillStyle = '#e9e9e9'; g.fillRect(0, 23, 128, 3);
  g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.strokeRect(2, 2, 124, 156);   // حواف
  _blk = new THREE.CanvasTexture(c); _blk.colorSpace = THREE.SRGBColorSpace;
  return _blk;
}

// الوضعيات: زوايا المفاصل (rx, ry, rz) لكل مفصل، s = ناحية (+1 يمين البيبي/-1 شمال)
// b = اتجاه الجسم كله: lie (على ضهره)، side (على جنبه)، crawl، stand، sit
const POSES = {
  // على ضهره ومكلبش: إيديه فوق جنب راسه، ورجليه مفتوحة ومتنية زي الضفدعة (وضعية نوم البيبي الحقيقية)
  back: { b: 'lie', spine: [0, 0, 0], head: [0, .45, 0], sh: s => [-.25, 0, s * 1.2], el: s => [-.35, 0, s * 1.65], hip: s => [-.75, 0, s * .85], kn: s => [1.3, 0, 0], hand: [0, 0, 0] },
  // على جنبه ومتكوّر: ركبه لفوق وإيديه قدام وشه
  side: { b: 'side', spine: [.35, 0, 0], head: [.3, 0, 0], sh: s => [-1.15, 0, s * .15], el: s => [-.95, 0, s * .1], hip: s => [-1.55, 0, s * .12], kn: s => [1.95, 0, 0], hand: [0, 0, 0] },
  // صاحي على ضهره: بيرفس وبيلعب بإيده (الحركة فوق الوضعية دي)
  awake: { b: 'lie', spine: [0, 0, 0], head: [0, 0, 0], sh: s => [-.5, 0, s * .8], el: s => [-.9, 0, s * .4], hip: s => [-.8, 0, s * .35], kn: s => [1.0, 0, 0], hand: [0, 0, 0] },
  crawl: { b: 'crawl', spine: [0, 0, 0], head: [-1.15, 0, 0], sh: s => [-1.3, 0, s * .12], el: s => [-.05, 0, 0], hip: s => [-1.3, 0, s * .12], kn: s => [1.55, 0, 0], hand: [0, 0, 0] },
  stand: { b: 'stand', spine: [0, 0, 0], head: [-.05, 0, 0], sh: s => [-.2, 0, s * .55], el: s => [-.7, 0, s * .2], hip: s => [-.05, 0, s * .06], kn: s => [.12, 0, 0], hand: [0, 0, 0] },
  sit: { b: 'sit', spine: [.12, 0, 0], head: [-.12, 0, 0], sh: s => [-.55, 0, s * .25], el: s => [-.6, 0, 0], hip: s => [-1.5, 0, s * .35], kn: s => [.25, 0, 0], hand: [0, 0, 0] },
};
// اتجاه الجسم كله ومكانه لكل وضعية (rx, roll حوالين العمود الفقري، y = ارتفاع الوسط)
const BODY = {
  lie: { rx: -Math.PI / 2, y: .094 },
  side: { rx: -Math.PI / 2, y: .1 },
  crawl: { rx: Math.PI / 2 - .26, y: .16 },
  stand: { rx: 0, y: .245 },
  sit: { rx: -.05, y: .075 },
};

export class BabyBody {
  constructor({ g = 'f', look = {} } = {}) {
    this.g = g; this.baby = true;
    this.root = new THREE.Group();
    this.poseG = grp(this.root);                 // اتجاه الجسم كله (نايم / بيحبي / واقف)
    this.model = this.poseG;                      // للبحث عن العضم بالاسم (Bip01_Head)
    this.mats = { skin: SM('#f2cfb0', { roughness: .7 }), suit: SM('#ffb3cc', { map: fabricTex(), roughness: .95 }), trim: SM('#ffffff', { roughness: .9 }), hair: SM('#3a2a1e', { roughness: .9 }),
      eye: SM('#20160f', { roughness: .25 }), shine: new THREE.MeshBasicMaterial({ color: '#ffffff' }), lid: SM('#a8735a', { roughness: .8 }), cheek: SM('#f0a8a0', { roughness: .8, transparent: true, opacity: .55 }),
      lip: SM('#d88a80', { roughness: .6 }), bow: SM('#ff6f9f', { roughness: .7 }), blanket: SM('#cfe8f7', { map: blanketTex(), roughness: 1, side: THREE.DoubleSide }) };
    this.build();
    this.setLook(look);
    this.mode = 'lie'; this.t = Math.random() * 10; this.yaw = 0; this.targetYaw = 0; this.path = []; this.pose = null; this.carry = false;
    this.inCrib = false; this.stage = 'infant';
    this.cur = null;                               // زوايا المفاصل دلوقتي (بتتحرك ناحية الهدف بالراحة)
    this.bodyCur = { rx: BODY.lie.rx, roll: 0, y: BODY.lie.y };
    this.sl = { pose: Math.random() < .5 ? 'back' : 'side', side: Math.random() < .5 ? 1 : -1, next: 20 + Math.random() * 25, tw: null, twT: 5 + Math.random() * 6, headSide: Math.random() < .5 ? 1 : -1 };
    this.blinkT = 2 + Math.random() * 3; this.blink = 0;
    this.lastP = new THREE.Vector3(); this.moving = 0; this.still = 0;
    this.dbg = {};
  }

  build() {
    const M = this.mats, P = this.poseG;
    // الوسط (الحفاضة تحت الأفرول)
    this.hips = grp(P, 0, 0, 0, 'Bip01_Pelvis');
    m(new THREE.SphereGeometry(.085, 20, 14), M.suit, this.hips, 0, -.005, -.004).scale.set(1.12, .86, .98);
    // الجسم والبطن (البطن بتطلع وتنزل مع النَفَس)
    this.spine = grp(this.hips, 0, .02, 0, 'Bip01_Spine');
    this.torso = m(new THREE.CapsuleGeometry(.08, .1, 6, 16), M.suit, this.spine, 0, .1, 0); this.torso.scale.set(1.1, 1, .9);
    this.belly = m(new THREE.SphereGeometry(.074, 18, 14), M.suit, this.spine, 0, .08, .012); this.belly.scale.set(1.02, 1, .95);
    this.chest = m(new THREE.SphereGeometry(.07, 16, 12), M.suit, this.spine, 0, .16, .008); this.chest.scale.set(1.15, .9, .9);
    // ياقة بيضا
    const col = m(new THREE.TorusGeometry(.046, .011, 8, 22), M.trim, this.spine, 0, .238, 0); col.rotation.x = Math.PI / 2;
    // الراس الكبيرة
    this.head = grp(this.spine, 0, .245, 0, 'Bip01_Head');
    m(new THREE.CylinderGeometry(.034, .038, .04, 12), M.skin, this.head, 0, .008, 0);
    const skull = m(new THREE.SphereGeometry(.088, 28, 22), M.skin, this.head, 0, .086, -.006); skull.scale.set(1, 1.02, 1.07);
    m(new THREE.SphereGeometry(.07, 20, 14), M.skin, this.head, 0, .052, .02).scale.set(1.08, .9, 1);   // خدود مليانة
    // الودان
    [-1, 1].forEach(s => { const e = m(new THREE.SphereGeometry(.021, 12, 10), M.skin, this.head, s * .086, .078, -.004); e.scale.set(.45, 1, .8); });
    // العينين: مفتوحة (سودة بلمعة) أو مقفولة (خط مقوّس)
    this.eyes = [-1, 1].map(s => {
      const g = grp(this.head, s * .032, .082, .081);
      const open = grp(g);
      m(new THREE.SphereGeometry(.0125, 12, 10), M.eye, open).scale.set(1, 1.1, .55);
      const sh = m(new THREE.SphereGeometry(.0035, 6, 6), M.shine, open, s * .003, .004, .006); sh.castShadow = false;
      const closed = m(new THREE.TorusGeometry(.011, .0022, 6, 14, Math.PI), M.lid, g, 0, .002, .001); closed.rotation.z = Math.PI; closed.castShadow = false;
      return { g, open, closed };
    });
    m(new THREE.SphereGeometry(.0105, 10, 8), M.skin, this.head, 0, .062, .091).scale.set(1.1, .8, .8);   // المناخير
    [-1, 1].forEach(s => { const c = m(new THREE.SphereGeometry(.02, 12, 10), M.cheek, this.head, s * .05, .052, .075); c.scale.set(1, .75, .35); c.rotation.y = s * .55; c.castShadow = false; });
    this.mouth = m(new THREE.TorusGeometry(.0095, .0026, 6, 14, Math.PI), M.lip, this.head, 0, .04, .087); this.mouth.rotation.z = Math.PI; this.mouth.castShadow = false;
    this.mouthO = m(new THREE.SphereGeometry(.0065, 10, 8), M.lip, this.head, 0, .038, .086); this.mouthO.scale.set(1, .8, .5); this.mouthO.visible = false;
    // شعر خفيف: طاقية صغيرة فوق وخصلة ملفوفة قدام
    const cap = m(new THREE.SphereGeometry(.091, 24, 12, 0, TAU, 0, Math.PI * .32), M.hair, this.head, 0, .088, -.012); cap.scale.set(1, 1.04, 1.06); cap.rotation.x = -.35;
    const curl = m(new THREE.TorusGeometry(.012, .004, 6, 14, Math.PI * 1.5), M.hair, this.head, .01, .168, .035); curl.rotation.set(.3, .4, 0);
    this.bow = grp(this.head, .052, .158, .02);
    [-1, 1].forEach(s => { const w = m(new THREE.ConeGeometry(.016, .03, 10), M.bow, this.bow, s * .016, 0, 0); w.rotation.z = s * Math.PI / 2; });
    m(new THREE.SphereGeometry(.008, 8, 6), M.bow, this.bow);
    this.bow.rotation.set(0, .5, -.35);
    // الإيدين: كم الأفرول لحد الرسغ، وكف صغير مقفول
    this.arms = [-1, 1].map(s => {
      const sh = grp(this.spine, s * .098, .19, 0);
      m(new THREE.CapsuleGeometry(.032, .05, 4, 10), M.suit, sh, 0, -.045, 0);
      const el = grp(sh, 0, -.092, 0);
      m(new THREE.CapsuleGeometry(.028, .045, 4, 10), M.suit, el, 0, -.04, 0);
      const cuff = m(new THREE.TorusGeometry(.026, .006, 6, 14), M.trim, el, 0, -.075, 0); cuff.rotation.x = Math.PI / 2;
      const hand = grp(el, 0, -.088, 0);
      m(new THREE.SphereGeometry(.027, 12, 10), M.skin, hand, 0, -.01, .004).scale.set(.85, 1, .72);
      m(new THREE.SphereGeometry(.011, 8, 6), M.skin, hand, -s * .018, -.004, .016);   // الصباع الكبير
      return { sh, el, hand, s };
    });
    // الرجلين: قصيرة ومليانة، والأفرول مقفول على الرجل (من غير جزمة)
    this.legs = [-1, 1].map(s => {
      const hip = grp(this.hips, s * .048, -.022, 0);
      m(new THREE.CapsuleGeometry(.041, .055, 4, 10), M.suit, hip, 0, -.05, 0);
      const kn = grp(hip, 0, -.105, 0);
      m(new THREE.CapsuleGeometry(.035, .045, 4, 10), M.suit, kn, 0, -.045, 0);
      const foot = grp(kn, 0, -.095, 0);
      m(new THREE.SphereGeometry(.036, 12, 10), M.suit, foot, 0, -.005, .022).scale.set(.85, .7, 1.45);
      return { hip, kn, foot, s };
    });
    // البطانية: سطح بيتشكّل فوق الجسم (بتطلع وتنزل معاه وهو بيتنفس)
    const bg = new THREE.PlaneGeometry(.46, .44, 16, 18); bg.rotateX(-Math.PI / 2);
    this.blanketBase = bg.attributes.position.array.slice();
    this.blanket = m(bg, this.mats.blanket, this.root); this.blanket.receiveShadow = false; this.blanket.visible = false; this.blanket.name = 'babyBlanket';
    // ضل صغير تحته وهو على الأرض
    const c = document.createElement('canvas'); c.width = c.height = 64; const g2 = c.getContext('2d');
    const gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64);
    this.blob = new THREE.Mesh(new THREE.CircleGeometry(.2, 20), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = .012; this.root.add(this.blob);
  }

  setLook(l = {}) {
    this.look = { ...l };
    this.mats.skin.color.set(l.skin || '#f2cfb0');
    this.mats.suit.color.set(l.shirt || (this.g === 'm' ? '#9fd3f2' : '#ffb3cc'));
    this.mats.hair.color.set(l.hair || '#3a2a1e');
    this.mats.lid.color.copy(this.mats.skin.color).multiplyScalar(.62);
    this.mats.blanket.color.set(this.g === 'm' ? '#cfe6f8' : '#fbdbe6');
    this.bow.visible = this.g !== 'm';
  }
  get pos() { return this.root.position; }
  place(x, z, yaw = this.yaw) { this.root.position.set(x, 0, z); this.yaw = this.targetYaw = yaw; this.root.rotation.y = yaw; }
  face(x, z) { this.targetYaw = Math.atan2(x - this.root.position.x, z - this.root.position.z); }
  setBelly() { }
  dispose() {
    this.root.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== this.mats.suit && o.material !== this.mats.blanket) o.material.dispose && o.material.dispose(); } });
  }

  // الهدف: وضعية + حركة فوقها
  target(dt) {
    const t = this.t, md = this.mode, sl = this.sl;
    let key, roll = 0, sleeping = false, awake = false, add = null;
    // البيبي اللي بيحبي أو بيمشي: لو واقف مكانه، يقعد على الأرض أو يقف
    if (md === 'lie' || md === 'sleep' || md === 'nap') {
      sleeping = md !== 'lie';
      if (sleeping) {
        // بيتقلب كل شوية: من على ضهره لجنبه والعكس (وهو متشال بيفضل على ضهره)
        if (!this.held && (sl.next -= dt) <= 0) {
          sl.next = 25 + Math.random() * 35;
          if (sl.pose === 'back') { sl.pose = 'side'; sl.side = Math.random() < .5 ? 1 : -1; } else { sl.pose = 'back'; sl.headSide = Math.random() < .5 ? 1 : -1; }
          this.dbg.turned = (this.dbg.turned || 0) + 1;
        }
        key = this.held ? 'back' : sl.pose;
        if (key === 'side') roll = sl.side * Math.PI / 2;
      } else { key = 'awake'; awake = true; }
    } else if (md === 'crawl') key = this.moving > .5 ? 'crawl' : (this.still > .8 ? 'sit' : 'crawl');
    else if (md === 'sit') key = 'sit';
    else key = this.stage === 'crawl' ? (this.moving > .5 ? 'crawl' : 'sit') : 'stand';
    const P = POSES[key];
    const T = { b: P.b, roll, spine: [...P.spine], head: [...P.head], arms: this.arms.map(a => ({ sh: P.sh(a.s), el: P.el(a.s) })), legs: this.legs.map(l => ({ hip: P.hip(l.s), kn: P.kn(l.s) })) };
    if (key === 'back') T.head[1] = .45 * (sl.headSide || 1);
    if (key === 'side') { T.legs[sl.side > 0 ? 0 : 1].hip[0] -= .15; T.arms[sl.side > 0 ? 0 : 1].sh[0] += .25; }
    if (this.held) { const hs = this.heldSide || 1; T.arms.forEach((a, i) => { a.sh = [-.7, 0, this.arms[i].s * .5]; a.el = [-1.4, 0, this.arms[i].s * .3]; }); T.head[1] = .35 * hs; T.roll = .5 * hs; T.legs.forEach(L => { L.hip[0] = -1.0; L.hip[2] *= .4; L.kn[0] = 1.3; }); }
    // حركات النوم الصغيرة: إيد على بقه، يتمطع، يقفل كفه
    if (sleeping) {
      if (!sl.tw && (sl.twT -= dt) <= 0) { sl.tw = { k: ['mouth', 'stretch', 'wiggle', 'kick'][(Math.random() * 4) | 0], i: Math.random() < .5 ? 0 : 1, t: 0, d: 1.8 + Math.random() * 1.4 }; this.dbg.twitch = (this.dbg.twitch || 0) + 1; this.dbg.lastTw = sl.tw.k; }
      if (sl.tw) {
        const w = sl.tw, k = Math.sin(Math.min(1, w.t / w.d) * Math.PI); w.t += dt;
        const A = T.arms[w.i], s = this.arms[w.i].s;
        if (w.k === 'mouth') { A.sh = A.sh.map((v, j) => lerp(v, [-1.25, 0, s * .2][j], k)); A.el = A.el.map((v, j) => lerp(v, [-2.1, 0, s * .2][j], k)); }
        else if (w.k === 'stretch') { A.sh[2] += s * .6 * k; A.el[2] -= s * 1.0 * k; A.el[0] += .5 * k; T.head[0] -= .15 * k; }
        else if (w.k === 'wiggle') { A.el[0] += Math.sin(w.t * 9) * .25 * k; }
        else { const L = T.legs[w.i]; L.hip[0] += .4 * k; L.kn[0] -= .7 * k; }
        if (w.t >= w.d) { sl.tw = null; sl.twT = 5 + Math.random() * 9; }
      }
    }
    // صاحي: بيرفس برجليه وبيحرك إيده وبيبص حواليه
    if (awake) {
      T.legs.forEach((L, i) => { const p = t * 2.6 + i * Math.PI; L.hip[0] += Math.sin(p) * .35; L.kn[0] += Math.sin(p) * .45; });
      T.arms.forEach((A, i) => { A.sh[2] += A.sh[2] * .35 * Math.sin(t * 1.7 + i * 2); A.el[0] += Math.sin(t * 2.2 + i) * .35; });
      T.head[1] = Math.sin(t * .45) * .55;
    }
    if (key === 'crawl' && this.moving > .5) {
      const p = t * 6.5;
      T.legs.forEach((L, i) => { const q = p + (i ? Math.PI : 0); L.hip[0] += Math.sin(q) * .3; });
      T.arms.forEach((A, i) => { const q = p + (i ? 0 : Math.PI); A.sh[0] += Math.sin(q) * .32; A.el[0] += Math.max(0, Math.cos(q)) * -.25; });
      T.roll = Math.sin(p) * .06; T.head[1] = Math.sin(p) * .08;
    }
    if (key === 'stand') {
      if (this.moving > .5) {   // مشية البيبي: متمايلة وإيديه لفوق عشان يتوازن
        const p = t * 8;
        T.legs.forEach((L, i) => { const q = p + (i ? Math.PI : 0); L.hip[0] += Math.sin(q) * .45; L.kn[0] += Math.max(0, -Math.cos(q)) * .55; L.hip[2] += L.hip[2] * 1.5; });
        T.arms.forEach((A, i) => { A.sh = [-.6, 0, this.arms[i].s * 1.05]; A.el = [-.6 + Math.sin(p + i) * .15, 0, this.arms[i].s * .3]; });
        T.roll = Math.sin(p) * .09; add = { bob: Math.abs(Math.sin(p)) * .012 };
      } else T.roll = Math.sin(t * 1.2) * .03;
      if (md === 'wave') { T.arms[1].sh = [-.2, 0, 2.7]; T.arms[1].el = [0, 0, .5 + Math.sin(t * 9) * .4]; }
      if (md === 'laugh' || md === 'dance') { add = { bob: Math.abs(Math.sin(t * (md === 'dance' ? 6 : 9))) * .03 }; T.arms.forEach((A, i) => { A.sh[2] = this.arms[i].s * (1.6 + Math.sin(t * 6 + i * 3) * .5); }); if (md === 'dance') T.roll = Math.sin(t * 3) * .14; }
      if (md === 'clean') { T.arms[1].sh = [-1.0 + Math.sin(t * 8) * .3, 0, .3]; T.arms[1].el = [-.4, 0, 0]; }
    }
    T.sleeping = sleeping; T.awake = awake; T.add = add;
    return T;
  }

  update(dt) {
    dt = Math.min(dt, .1); this.t += dt;
    const p = this.root.position;
    const sp = this.lastP.distanceTo(p) / Math.max(dt, 1e-3); this.lastP.copy(p);
    this.moving = lerp(this.moving, sp > .08 ? 1 : 0, 1 - Math.exp(-dt * 10));
    this.still = this.moving < .3 ? this.still + dt : 0;
    if (!this.pinned) { this.yaw = angLerp(this.yaw, this.targetYaw, 1 - Math.exp(-dt * 8)); this.root.rotation.y = this.yaw; }
    const T = this.target(dt);
    const k = 1 - Math.exp(-dt * (T.sleeping ? 2.2 : 7)), kb = 1 - Math.exp(-dt * (T.sleeping ? 1.6 : 6));
    // أول مرة: من غير ما يتحرك من وضعية تانية
    if (!this.cur) this.cur = JSON.parse(JSON.stringify({ spine: T.spine, head: T.head, arms: T.arms, legs: T.legs }));
    const C = this.cur, mix = (a, b, kk) => a.forEach((v, i) => (a[i] = lerp(v, b[i], kk)));
    mix(C.spine, T.spine, k); mix(C.head, T.head, k);
    C.arms.forEach((a, i) => { mix(a.sh, T.arms[i].sh, k); mix(a.el, T.arms[i].el, k); });
    C.legs.forEach((l, i) => { mix(l.hip, T.legs[i].hip, k); mix(l.kn, T.legs[i].kn, k); });
    const B = BODY[T.b], bc = this.bodyCur;
    bc.rx = lerp(bc.rx, B.rx, kb); bc.roll = lerp(bc.roll, T.roll, kb); bc.y = lerp(bc.y, B.y + (T.add?.bob || 0), kb);
    // وهو بيتقلب بيترفع شوية (الكتف بيعدّي فوق)
    const turning = Math.sin(Math.min(1, Math.abs(bc.roll) / (Math.PI / 2)) * Math.PI) * .035 * (T.b === 'side' || T.b === 'lie' ? 1 : 0);
    this.poseG.rotation.set(bc.rx, bc.roll, 0, 'XYZ');
    this.poseG.position.y = bc.y + turning;
    // الأوضاع على الجسم
    this.spine.rotation.set(...C.spine); this.head.rotation.set(...C.head);
    this.arms.forEach((a, i) => { a.sh.rotation.set(...C.arms[i].sh); a.el.rotation.set(...C.arms[i].el); });
    this.legs.forEach((l, i) => { l.hip.rotation.set(...C.legs[i].hip); l.kn.rotation.set(...C.legs[i].kn); l.foot.rotation.x = -C.legs[i].kn[0] * .35; });
    // النَفَس: البطن والصدر بيطلعوا وينزلوا (نايم أبطأ وأهدى)
    const f = T.sleeping ? .55 : T.awake ? .8 : .7, br = (Math.sin(this.t * TAU * f) + 1) / 2;
    this.breath = br;
    this.belly.scale.set(1.02 + br * .035, 1 + br * .03, .95 + br * .16);
    this.belly.position.z = .012 + br * .008;
    this.chest.scale.set(1.15 + br * .025, .9, .9 + br * .06);
    this.arms.forEach(a => (a.sh.position.y = .19 + br * .004));
    // العينين
    if (T.sleeping) this.blink = 1;
    else { this.blinkT -= dt; if (this.blinkT < 0) { this.blink = 1; if (this.blinkT < -.13) { this.blink = 0; this.blinkT = 2.5 + Math.random() * 3.5; } } else this.blink = 0; }
    this.eyes.forEach(e => { e.open.visible = this.blink < .5; e.closed.visible = this.blink >= .5; });
    // البق: وهو نايم ساعات بقه مفتوح شوية
    const oMouth = T.sleeping && Math.sin(this.t * .23) > .55;
    this.mouthO.visible = oMouth; this.mouth.visible = !oMouth;
    this.blob.visible = !this.inCrib && !this.held;
    this.blob.position.y = .012 - this.root.position.y / Math.max(.01, this.root.scale.y) * 0;
    this.updateBlanket(T, br);
  }

  // البطانية بتتشكل فوق جسمه: بتقيس مكان الصدر والبطن والوسط والركب والرجلين، وبتعمل حدبة فوق كل حتة
  // ونازلة على الجناب لحد المرتبة، ومع النَفَس بتطلع وتنزل
  updateBlanket(T, br) {
    const on = this.inCrib && !this.held && (T.b === 'lie' || T.b === 'side');
    this.blanket.visible = on; if (!on) return;
    this.root.updateMatrixWorld(true);
    const blobs = this._blobs || (this._blobs = []); blobs.length = 0;
    const V = this._bv || (this._bv = new THREE.Vector3());
    const add = (obj, x, y, z, r, lift = 0) => { V.set(x, y, z); obj.localToWorld(V); this.root.worldToLocal(V); blobs.push([V.x, V.y + r + lift, V.z, r]); };
    add(this.spine, 0, .15, .01, .085, br * .012); add(this.spine, 0, .07, .03, .095, br * .01); add(this.hips, 0, -.005, 0, .095);
    this.legs.forEach(l => { add(l.hip, 0, -.055, 0, .06, .01); add(l.kn, 0, 0, 0, .06, .02); add(l.kn, 0, -.05, 0, .05, .015); add(l.foot, 0, 0, .02, .05, .01); });
    const pos = this.blanket.geometry.attributes.position, a = pos.array, base = this.blanketBase;
    const z0 = -.13, len = .44;
    for (let i = 0; i < a.length; i += 3) {
      const x = base[i], z = z0 + base[i + 2] + len / 2;
      let h = 0;
      for (const [bx, by, bz, r] of blobs) { const d2 = (x - bx) ** 2 + (z - bz) ** 2, k = Math.exp(-d2 / (r * r * 3.2)); if (by * k > h) h = by * k; }
      a[i] = x; a[i + 1] = Math.max(.012, h + .014); a[i + 2] = z;
    }
    // تنعيم بسيط عشان القماش يبان طري
    const n = 17, rows = 19, tmp = this._bt || (this._bt = new Float32Array(n * rows));
    for (let pass = 0; pass < 2; pass++) {
    for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) { let sum = 0, cnt = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= rows || cc >= n) continue; sum += a[(rr * n + cc) * 3 + 1]; cnt++; } tmp[r * n + c] = sum / cnt; }
    for (let k = 0; k < n * rows; k++) a[k * 3 + 1] = Math.max(tmp[k], a[k * 3 + 1] * .6 + tmp[k] * .4);
    }
    pos.needsUpdate = true; this.blanket.geometry.computeVertexNormals();
  }
}
