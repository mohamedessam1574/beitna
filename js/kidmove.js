// 🚼 حركة الطفل زي الحقيقة (نسخة 186): كل وضعية متحسوبة بمقاس جسمه في السن ده، والإيدين والرجلين بيلزقوا في الأرض أو الكنبة فعلًا.
// التقليب، القعدة، الحبو، الوقوف سنّد، المشي المتطوّح، الوقعة والقومة. ومن سن سنتين ونص بيمشي زي الكبار (نفس حركاتهم على مقاسه).
import * as THREE from 'three';
import { voiceLevel } from './audio.js?v=260';
import { KidMesh, loadKid, monthsOf, heightOf } from './kidmesh.js?v=260';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ss = t => { t = clamp(t); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
const angLerp = (a, b, k) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * k; };
const interp = (x, xs, ys) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return lerp(ys[i - 1], ys[i], (x - xs[i - 1]) / (xs[i] - xs[i - 1])); return ys[ys.length - 1]; };
const _q3 = Q(); const AX = V(1, 0, 0), AY = V(0, 1, 0), AZ = V(0, 0, 1), I = Q();
const E = (x, y = 0, z = 0, o = 'YXZ') => Q().setFromEuler(new THREE.Euler(x, y, z, o));
const _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V(), _q1 = Q(), _q2 = Q(), _v1 = V(), _v2 = V();
// لفة بتودّي المحورين (d, b) لمكانهم الجديد
function frame(d, b, out) { _y.copy(d).normalize(); _z.copy(b).addScaledVector(_y, -b.dot(_y)); if (_z.lengthSq() < 1e-8) _z.set(.01, .02, 1).addScaledVector(_y, -_y.z); _z.normalize(); _x.crossVectors(_y, _z); return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
const turn = (d0, b0, d, b, out) => { frame(d0, b0, _q1); frame(d, b, _q2); return out.copy(_q2).multiply(_q1.invert()); };
const PAR = { SkF: 'Pelvis', SkB: 'Pelvis', Spine: 'Pelvis', Spine1: 'Spine', Spine2: 'Spine1', Neck: 'Spine2', Head: 'Neck' }; for (const s of ['L_', 'R_']) Object.assign(PAR, { [s + 'Clavicle']: 'Spine2', [s + 'UpperArm']: s + 'Clavicle', [s + 'Forearm']: s + 'UpperArm', [s + 'Hand']: s + 'Forearm', [s + 'Finger0']: s + 'Hand', [s + 'Finger01']: s + 'Finger0', [s + 'Finger1']: s + 'Hand', [s + 'Finger11']: s + 'Finger1', [s + 'Thigh']: 'Pelvis', [s + 'Calf']: s + 'Thigh', [s + 'Foot']: s + 'Calf', [s + 'Toe0']: s + 'Foot' });
const SD = ['L_', 'R_'];

/* ---------------- وضعية = أهداف (مكان الوسط، لفة الصدر والراس، مكان كل كف وكل قدم) ---------------- */
const limb = () => ({ t: V(), p: V(), f: V(), n: V(), o: 0, c: .3 });   // t المكان، p ناحية الكوع/الركبة، f اتجاه الصوابع، n ضهر الكف/وش القدم، o قد إيه الاتجاه ملزم، c قفلة الكف
class Pose {
  constructor() { this.pp = V(); this.pq = Q(); this.cq = Q(); this.hq = Q(); this.a = [limb(), limb()]; this.l = [limb(), limb()]; }
  copy(o) { this.pp.copy(o.pp); this.pq.copy(o.pq); this.cq.copy(o.cq); this.hq.copy(o.hq); for (const k of ['a', 'l']) for (let i = 0; i < 2; i++) { const x = this[k][i], y = o[k][i]; x.t.copy(y.t); x.p.copy(y.p); x.f.copy(y.f); x.n.copy(y.n); x.o = y.o; x.c = y.c; } return this; }
  mix(o, k) { this.pp.lerp(o.pp, k); this.pq.slerp(o.pq, k); this.cq.slerp(o.cq, k); this.hq.slerp(o.hq, k); for (const g of ['a', 'l']) for (let i = 0; i < 2; i++) { const x = this[g][i], y = o[g][i]; x.t.lerp(y.t, k); x.p.lerp(y.p, k); x.f.lerp(y.f, k); x.n.lerp(y.n, k); x.o = lerp(x.o, y.o, k); x.c = lerp(x.c, y.c, k); } return this; }
}
// خطوة: جزء على الأرض (بيرجع لورا مع الجسم) وجزء في الهوا
const step = (ph, duty) => { ph -= Math.floor(ph); if (ph < duty) return [.5 - ph / duty, 0]; const t = (ph - duty) / (1 - duty); return [-.5 + ss(t), Math.sin(t * Math.PI)]; };

export class KidBody {
  constructor({ g = 'f', genes = {}, days = 0, wear = null } = {}) {
    this.g = g; this.kid = true; this.genes = genes; this.root = new THREE.Group(); this.months = monthsOf(days); this.h = heightOf(this.months);
    this.mode = 'idle'; this.t = Math.random() * 10; this.yaw = this.targetYaw = 0; this.path = []; this.pose = null; this.carry = false; this.stage = 'infant'; this.inCrib = false; this.held = false; this.feel = 'ok';
    this.cur = null; this.tg = new Pose(); this.dist = 0; this.spd = 0; this.lastP = V(1e9); this.still = 0; this.seq = null; this.face = {}; this.blinkT = 2; this.gaze = { x: 0, y: 0 }; this.look = null; this.lookW = 0; this.idleT = 3; this.roll = 0; this.sl = { roll: Math.random() < .5 ? 0 : 1.45, t: 14, tw: null, twT: 5 }; this.hold = [null, null]; this.dbg = {};
    this.model = null; this.wearWant = wear; this.clipW = 0;
    this.makeBlanket();
    const c = document.createElement('canvas'); c.width = c.height = 64; const g2 = c.getContext('2d'), gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.33)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = .012; this.blob.visible = false; this.root.add(this.blob);
    this.ready = loadKid().then(M => { if (this.dead) return; const k = this.k = new KidMesh(M, { g, genes, months: this.months }); k.onMesh = m => { this.onMesh && this.onMesh(m); }; this.model = k.group; this.root.add(k.group); this.measure(); this.applyWear(); this.onModel && this.onModel(k.group); });
    this.ready.catch(e => { console.warn('kid', e); this.failed = true; this.onFail && this.onFail(); });
  }
  get pos() { return this.root.position; }
  get inSkirt() { const k = this.k; return !!(k && k.meshes.skirt && k.meshes.skirt.visible); }
  place(x, z, yaw = this.yaw) { this.root.position.set(x, 0, z); this.yaw = this.targetYaw = yaw; this.root.rotation.y = yaw; this.lastP.set(1e9, 0, 0); }
  faceTo(x, z) { this.targetYaw = Math.atan2(x - this.root.position.x, z - this.root.position.z); }
  setLook() { } setBelly() { }
  setDays(d) { this.months = monthsOf(d); this.h = heightOf(this.months); if (this.k && this.k.setAge(this.months)) this.measure(); }
  setWear(name, feet, grown, cols) { this.wearWant = [name, feet, grown, cols]; this.applyWear(); }
  applyWear() { if (this.k && this.wearWant) this.k.setWear(...this.wearWant); }
  dispose() { this.dead = true; this.k && this.k.dispose(); this.blanket.geometry.dispose(); this.blob.geometry.dispose(); }
  headPos(out = V()) { const k = this.k; if (!k) return out.copy(this.pos).setY(this.pos.y + this.h * .8); this.root.updateMatrixWorld(true); return out.copy(k.bones[k.M.bi.Head].position).add(_v1.set(0, this.h * .05, this.h * .05).applyQuaternion(k.bones[k.M.bi.Head].quaternion)).applyMatrix4(k.group.matrixWorld); }
  mouthPos(out = V()) { const k = this.k; if (!k) return this.headPos(out); this.root.updateMatrixWorld(true); const b = k.bones[k.M.bi.Head]; return out.copy(b.position).add(_v1.set(0, -this.h * .02, this.h * .125).applyQuaternion(b.quaternion)).applyMatrix4(k.group.matrixWorld); }
  handPos(i, out = V()) { const k = this.k; if (!k) return out.copy(this.pos); return out.copy(k.bones[k.M.bi[SD[i] + 'Hand']].position).applyMatrix4(k.group.matrixWorld); }

  /* مقاسات الجسم في السن ده، ومحاور كل عضمة وهو واقف */
  measure() {
    const J = this.k.joints, h = this.h, d = (a, b) => J[a].distanceTo(J[b]);
    this.L = { au: d('L_UpperArm', 'L_Forearm'), al: d('L_Forearm', 'L_Hand'), lu: d('L_Thigh', 'L_Calf'), ll: d('L_Calf', 'L_Foot'), ank: J.L_Foot.y, hip: J.Pelvis.y, sh: J.L_UpperArm.y - J.Pelvis.y, hw: J.L_Thigh.x, sw: J.L_UpperArm.x, trunk: J.Neck.y - J.Pelvis.y };
    const by = this.months; this.bum = h * interp(by, [0, 12, 30, 72, 132], [.098, .098, .082, .068, .060]); this.back = h * interp(by, [0, 12, 36, 132], [.082, .078, .064, .052]);
    this.R = SD.map(s => { const P = n => J[s + n], sg = s === 'L_' ? 1 : -1, o = {}; const u = P('Forearm').clone().sub(P('UpperArm')).normalize(), f = P('Hand').clone().sub(P('Forearm')).normalize(), b = f.clone().addScaledVector(u, -f.dot(u)).normalize();
      o.au = u; o.al = f; o.ab = b; o.ah = V().crossVectors(u, b).normalize(); o.hf = P('Finger1').clone().sub(P('Hand')).normalize(); const th = P('Finger0').clone().sub(P('Hand')); o.hn = V().crossVectors(o.hf, th).normalize().multiplyScalar(sg);   // الكف: ناحية بطن الإيد
      o.lu = P('Calf').clone().sub(P('Thigh')).normalize(); o.ll = P('Foot').clone().sub(P('Calf')).normalize(); o.lb = V(0, 0, -1).addScaledVector(o.lu, o.lu.z).normalize(); o.lh = V().crossVectors(o.lu, o.lb).normalize(); const ff = P('Toe0').clone().sub(P('Foot')); ff.y = 0; o.ff = ff.normalize(); return o; });
    this.D = this.k.bones.map(() => Q()); this.P = this.k.bones.map(() => V()); this.aux = null;
  }

  /* ---------------- الوضعيات ---------------- */
  // القوائم: x يمين/شمال الجسم، y فوق، z قدام، كله من طول الطفل
  leg(P, i, x, y, z, px, py, pz, ff = null, o = 0) { const s = i ? -1 : 1, h = this.h, l = P.l[i]; l.t.set(x * s * h, y * h, z * h); l.p.set(px * s, py, pz); l.f.copy(ff || AZ); l.n.set(0, 1, 0); l.o = o; }
  arm(P, i, x, y, z, px, py, pz, c = .35) { const s = i ? -1 : 1, h = this.h, a = P.a[i]; a.t.set(x * s * h, y * h, z * h); a.p.set(px * s, py, pz); a.o = 0; a.c = c; }
  // نفس الكلام بس من مكان الوسط ولفته
  local(P, list, fn) { const q = P.pq; for (const l of list) { fn(l); l.t.applyQuaternion(q).add(P.pp); l.p.applyQuaternion(q); l.f.applyQuaternion(q); l.n.applyQuaternion(q); } }

  // نايم أو صاحي على الأرض أو في السرير: r = لفة حوالين نفسه (0 ضهره، 1.57 جنبه، 3.14 بطنه)، prop = رافع صدره على إيديه
  lying(P, r, { prop = 0, kick = 0, arms = 'up', flip = 0, head = 0 } = {}) {
    const h = this.h, t = this.t, ar = Math.abs(r), sg = Math.sign(r) || 1, base = Q().setFromAxisAngle(AY, flip).multiply(E(-Math.PI / 2)), q = base.clone().multiply(Q().setFromAxisAngle(AY, r));
    const wide = h * interp(this.months, [0, 36, 132], [.098, .085, .075]), y = lerp(this.back, wide, Math.sin(clamp(ar, 0, Math.PI))); P.pp.set(0, y, 0); P.pq.copy(q);
    const tum = ss((ar - 1.7) / 1.2), side = Math.sin(clamp(ar, 0, Math.PI)) * (1 - tum);
    const lift = Q().setFromAxisAngle(AX, -prop * .75 * tum + side * .22 + .03); P.cq.copy(q).multiply(lift);
    P.hq.copy(P.cq).multiply(E(lerp(side * .25, -prop * .85 - (1 - prop) * .1, tum), head + tum * (1 - prop) * 1.15 * sg, 0));
    const M = this.L, k1 = Math.sin(t * 5.2) * kick, k2 = Math.sin(t * 5.2 + 2.6) * kick, L = 1 - tum;
    this.local(P, P.l, l => { const i = P.l.indexOf(l), s = i ? -1 : 1, up = (sg > 0) === (i === 1), kk = i ? k2 : k1; const fx = lerp(lerp(.105, .03, side), .07, tum), fy = -lerp(lerp(.235, .16, side), .40, tum) - kk * .055, fz = lerp(lerp(.045, .20, side), -.03, tum) + (kk * .05 + kick * .04) * L; const u = M.lu + M.ll; l.t.set((fx + (up ? side * .01 : 0)) * s * h, fy * h * (u / h) / .42, fz * h * (u / h) / .42); l.p.set(s * lerp(.75, .1, side) * L + s * tum * .5, .15, 1 * L - tum * .2); l.f.set(s * .2, -.35, 1); l.n.set(0, 1, .25); l.o = 0; });
    const ag = this.L.au + this.L.al, sy = this.L.sh / h, hs = this.L.sw / h;
    P.a.forEach((a, i) => { const s = i ? -1 : 1, w = Math.sin(t * (2.1 + i * .3) + i * 2) * .5; let x, yy, z;
      if (arms === 'up') { x = hs + ag / h * .52; yy = sy + ag / h * .52; z = -.005; } else if (arms === 'play') { x = hs * .75 + w * .06; yy = sy + .02 + w * .05; z = ag / h * (.72 + .12 * Math.sin(t * 1.7 + i * 1.3)); } else if (arms === 'suck' && i === 0) { x = .015; yy = sy + .115; z = .115; } else { x = hs * .9; yy = sy - ag / h * .42; z = .10; }
      x = lerp(x, .07, side); yy = lerp(yy, sy + .02, side); z = lerp(z, ag / h * .62, side);
      a.t.set(x * s * h, yy * h, z * h); a.p.set(s * 1, -.35, -.35); a.o = 0; a.c = arms === 'play' ? .25 : .75; a.t.applyQuaternion(P.cq).add(P.pp); a.p.applyQuaternion(P.cq);
      if (tum > .01) { const f = V(s * (hs + .035) * h, 0, (sy + .10 - prop * .02) * h).applyAxisAngle(AY, flip + Math.PI); f.y = .018 * h; a.t.lerp(f, tum); a.p.lerp(V(s * .9, .1, -.5).applyAxisAngle(AY, flip + Math.PI), tum); a.f.set(0, 0, 1).applyAxisAngle(AY, flip + Math.PI); a.n.set(0, -1, 0); a.o = tum; a.c = lerp(a.c, .15, tum); } });
    this.floor(P); return P;
  }
  floor(P) { const h = this.h; for (const l of P.l) l.t.y = Math.max(l.t.y, h * .032); for (const a of P.a) a.t.y = Math.max(a.t.y, h * .022); }

  sitting(P, { arms = 'lap', lean = 0, legs = 'v' } = {}) {   // بالفستان رجليها جنب بعض
    if (this.inSkirt && legs !== 'hang') legs = 'close';
    const h = this.h, t = this.t, M = this.L, u = M.lu + M.ll, wob = Math.sin(t * 1.1) * .02 * (this.months < 9 ? 2 : 1); P.pp.set(0, this.bum, -.06 * h); P.pq.copy(E(-.10, 0, wob * .5)); const cq = P.cq.copy(E(.10 + lean + (this.months < 9 ? .12 : 0), Math.sin(t * .37) * .08, wob)); P.hq.copy(E(.02 + lean * .3, 0, -wob));
    for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, l = P.l[i], wig = Math.sin(t * 2.3 + i * 2) * .012; if (legs === 'v') { l.t.set(s * u * .46, h * .04, -.06 * h + u * .80); l.p.set(s * .55, 1, .1); } else if (legs === 'close') { l.t.set(s * u * .11, h * .04, -.06 * h + u * .955); l.p.set(s * .06, 1, .05); } else if (legs === 'hang') { l.t.set(s * (.055 * h + wig * h), this.bum - M.ll * .92 + Math.sin(t * 1.7 + i * 2.4) * .012 * h, M.lu * .80 + Math.sin(t * 1.3 + i * 2.6) * .03 * h); l.p.set(s * .12, .5, 1); } else { l.t.set(s * u * .10, h * .036, -.06 * h + u * .50); l.p.set(s, .35, .3); } l.t.x += wig * h; l.f.set(s * .35, .9, .35); l.n.set(s * .2, .4, -1); l.o = legs === 'v' ? .7 : legs === 'close' ? .1 : .3; if (legs === 'close') { l.f.set(s * .12, .95, .3); l.n.set(0, .3, -1); } if (legs === 'hang') { l.o = .8; l.f.set(s * .15, -.25, 1); l.n.set(0, 1, .2); } }
    this.armsUp(P, arms); return P;
  }
  // الدراعات من الصدر: lap حضن، clap، wave، up، reach، play، guard (مشي أول مرة)، side
  armsUp(P, kind) {
    const h = this.h, t = this.t, M = this.L, ag = M.au + M.al, sy = M.sh; const q = P.cq, set = (i, x, y, z, px, py, pz, c = .35) => { const s = i ? -1 : 1, a = P.a[i]; a.t.set((M.sw + x * ag) * s, sy + y * ag, z * ag).applyQuaternion(q).add(P.pp); a.p.set(px * s, py, pz).applyQuaternion(q); a.c = c; a.o = 0; };
    for (let i = 0; i < 2; i++) {
      if (kind === 'lap') this.inSkirt ? set(i, -.10, -.56, .50, .8, -.4, -.5, .4) : set(i, -.12, -.66, .44, .8, -.4, -.5, .4);
      else if (kind === 'side') set(i, .16, -.93, .10, .5, -.1, -1, .35);
      else if (kind === 'guard') { const g = this.guard, w = Math.sin(t * 3 + i * 2.2) * .05; set(i, lerp(.20, .56, g), lerp(-.86, .08 + w, g), lerp(.12, .42, g), .7, -.9, -.4, .3); }
      else if (kind === 'clap') { const c = Math.abs(Math.sin(t * 7)); set(i, -.32 + c * .26, -.10, .72, .9, -.6, -.1, .05); P.a[i].f.set(i ? .25 : -.25, .75, .6).applyQuaternion(q); P.a[i].n.set(i ? 1 : -1, 0, 0).applyQuaternion(q); P.a[i].o = .9; }
      else if (kind === 'wave') i ? set(i, .42 + Math.sin(t * 9) * .12, .52, .35, .8, -.7, -.2, .02) : set(i, -.05, -.75, .35, .8, -.3, -.6, .4);
      else if (kind === 'up') set(i, .22 + Math.sin(t * 4 + i) * .04, .72, .50, .9, -.2, -.2, .15);
      else if (kind === 'reach') set(i, -.02, -.05 + Math.sin(t * 3 + i) * .05, .88, .8, -.7, 0, .1);
      else if (kind === 'play') set(i, -.20 + Math.sin(t * 3.1 + i * 1.7) * .10, -.62 + Math.max(0, Math.sin(t * 3.1 + i * 3)) * .28, .56, .9, -.4, -.3, .55);
      else if (kind === 'eyes') set(i, -.42 + Math.sin(t * 6) * .02, .24, .42, .9, -.6, -.1, .8);
      else if (kind === 'mouth') i ? set(i, -.36, .10, .44, .8, -.8, 0, .7) : this.inSkirt ? set(i, -.10, -.56, .50, .8, -.4, -.5, .4) : set(i, -.12, -.66, .44, .8, -.4, -.5, .4);
    }
  }

  // الحبو: الركب والكفوف على الأرض، والعكسين مع بعض
  crawling(P) {
    const h = this.h, M = this.L, mv = clamp(this.spd / (h * .25)), S = h * .20 * mv, duty = .62, ph = this.dist / (Math.max(.02, h * .20) / duty), arm = (M.au + M.al) * .94, kn = h * .030, hy = M.lu * .93 + kn;
    const th = Math.acos(clamp((arm + h * .012 - hy) / M.sh, .02, .75)), pz = -M.sh * Math.sin(th) * .55; P.pp.set(Math.sin(ph * TAU) * .010 * h * mv, hy, pz);
    P.pq.copy(E(th - .06, Math.sin(ph * TAU) * .07 * mv, Math.sin(ph * TAU) * .05 * mv)); P.cq.copy(E(th, -Math.sin(ph * TAU) * .06 * mv, -Math.sin(ph * TAU) * .04 * mv)); P.hq.copy(E(.12 + Math.sin(ph * TAU * 2) * .03 * mv, 0, 0));
    const sz = pz + M.sh * Math.sin(th);
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, [kz, kl] = step(ph + (i ? .5 : 0), duty), [az, al] = step(ph + (i ? 0 : .5) + .04, duty), l = P.l[i], a = P.a[i], K = V(s * M.hw * 1.05, kn + kl * h * .022, pz + kz * S + h * .015);
      l.t.set(K.x * .92, h * .036 + kl * h * .02, K.z - M.ll * .985); l.p.set(0, -1, .55); l.f.set(0, -.85, -.55); l.n.set(0, -.5, 1); l.o = 1;
      a.t.set(s * M.sw * .92, h * .020 + al * h * .05, sz + az * S + h * .015); a.p.set(s * .8, .1, -.6); a.f.set(-s * .1, -al * .6, 1); a.n.set(0, -1, 0); a.o = 1; a.c = .08;
    }
    return P;
  }

  standing(P, { arms = 'guard', bend = .06, lean = 0, sway = 1 } = {}) {
    const h = this.h, M = this.L, t = this.t, w = interp(this.months, [9, 12, 20, 36], [.085, .080, .062, .045]) * h, g = this.guard, sw = Math.sin(t * 1.25) * .012 * sway * (1 + g * 1.4); P.pp.set(sw * h, M.hip * (1 - bend * .35) - h * .004 * (1 + Math.sin(t * 1.9)), -.012 * h * g); P.pq.copy(E(.05 * g + lean * .5, 0, -sw * .5)); P.cq.copy(E(.03 + lean, 0, sw)); P.hq.copy(E(-.02 + lean * .2, 0, 0));
    for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, l = P.l[i]; l.t.set(s * w, M.ank, 0); l.p.set(s * .28, 0, 1); l.f.set(s * lerp(.12, .38, g), 0, 1); l.n.set(0, 1, 0); l.o = 1; }
    this.armsUp(P, arms); return P;
  }
  // مشي أول الطريق: رجل واسعة، خطوة قصيرة، بيتمايل يمين وشمال وإيديه لفوق. وكل ما يكبر بيهدى
  walking(P) {
    const h = this.h, M = this.L, g = this.guard, S = h * lerp(.34, .20, g) * clamp(this.spd / (h * lerp(.7, .5, g)), .35, 1.5), duty = lerp(.60, .66, g), C = S / duty, ph = this.phase = (this.phase || 0) + (this.dStep || 0) / C, w = lerp(.036, .070, g) * h, lat = Math.sin(ph * TAU + .6);
    P.pp.set(lat * h * lerp(.012, .030, g), M.hip * lerp(.985, .955, g) + Math.abs(Math.cos(ph * TAU)) * h * .012, .012 * h); P.pq.copy(E(.06, Math.cos(ph * TAU) * .13, -lat * lerp(.04, .10, g))); P.cq.copy(E(lerp(.05, .09, g), -Math.cos(ph * TAU) * .12, lat * lerp(.04, .13, g))); P.hq.copy(E(0, 0, -lat * .05 * g));
    for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, [z, up] = step(ph + (i ? .5 : 0), duty), l = P.l[i]; l.t.set(s * w, M.ank + up * h * lerp(.045, .050, g) + (z < -.3 ? (-.3 - z) * h * .10 : 0), z * S + h * .01); l.p.set(s * lerp(.05, .35, g), .1, 1); l.f.set(s * lerp(.08, .36, g), z < -.25 ? (z + .25) * 1.5 : up * .25, 1); l.n.set(0, 1, 0); l.o = 1; }
    this.armsUp(P, 'guard'); if (g < .95) for (let i = 0; i < 2; i++) { const [z] = step(ph + (i ? 0 : .5), .5); P.a[i].t.z += z * h * .22 * (1 - g); }
    return P;
  }
  // واقف على ركبه، إيديه على حرف حاجة قدامه. e = {y ارتفاع الحرف، z بعده}
  kneeling(P, e, half = 0) {
    const h = this.h, M = this.L, kn = h * .030; P.pp.set(0, M.lu * .97 + kn + half * .02 * h, -.02 * h); P.pq.copy(E(.10)); P.cq.copy(E(.14)); P.hq.copy(E(-.12));
    for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, l = P.l[i]; l.t.set(s * M.hw * 1.1, h * .036, -.02 * h - M.ll * .98); l.p.set(0, -.6, 1); l.f.set(0, -.85, -.55); l.n.set(0, -.5, 1); l.o = 1; }
    if (half) { const l = P.l[1]; l.t.set(-h * .09, M.ank, .10 * h); l.p.set(-.4, .6, 1); l.f.set(-.2, 0, 1); l.n.set(0, 1, 0); l.o = 1; }
    this.onEdge(P, e); return P;
  }
  onEdge(P, e) { const h = this.h, M = this.L; for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, a = P.a[i]; a.t.set(s * M.sw * 1.05, e.y + h * .022, e.z + h * .02); a.p.set(s * .9, -.6, -.4); a.f.set(0, -.05, 1); a.n.set(0, -1, 0); a.o = 1; a.c = .18; } }
  atEdge(P, e, bounce = 0) { this.standing(P, { arms: 'lap', bend: .10 + bounce, lean: .10 }); P.pp.z = Math.min(0, e.z - .20 * this.h); for (const l of P.l) l.t.z = P.pp.z - .01 * this.h; const c = this.cruise || 0; if (c) { const ph = this.dist / (.12 * this.h); for (let i = 0; i < 2; i++) { const [z, up] = step(ph + (i ? .5 : 0), .6); P.l[i].t.x += z * .10 * this.h; P.l[i].t.y += up * .03 * this.h; } } this.onEdge(P, e); return P; }
  // القومة من على الأرض: إيديه ورجليه على الأرض ومؤخرته لفوق، وبعدين يفرد نفسه
  bear(P, up = 0) {
    const h = this.h, M = this.L, py = lerp(M.hip * .80, M.hip * .72, up), arm = (M.au + M.al) * .95; const th = up < .5 ? Math.acos(clamp((arm - py) / M.sh, -.75, .6)) : lerp(1.2, .5, up); P.pp.set(0, py, -.07 * h); P.pq.copy(E(Math.min(th * .7, 1.25))); P.cq.copy(E(th)); P.hq.copy(E(lerp(.35, .1, up)));
    for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, l = P.l[i]; l.t.set(s * .095 * h, M.ank, -.02 * h); l.p.set(s * .4, .1, 1); l.f.set(s * .35, 0, 1); l.n.set(0, 1, 0); l.o = 1; const a = P.a[i]; a.t.set(s * M.sw, h * .02, -.07 * h + M.sh * Math.sin(th) + .02 * h); a.p.set(s * .8, 0, -.7); a.f.set(0, 0, 1); a.n.set(0, -1, 0); a.o = 1; a.c = .1; }
    if (up > .5) this.armsUp(P, 'guard'); return P;
  }
  // متشال نايم في الحضن (رضيع)
  cradled_(P) { const hs = this.heldSide || 1; this.lying(P, .42 * hs, { arms: 'none' }); P.pp.y = 0; const h = this.h, M = this.L, u = M.lu + M.ll; P.hq.copy(P.cq).multiply(E(.12, .30 * hs, 0)); this.local(P, P.l, l => { const s = P.l.indexOf(l) ? -1 : 1, k = Math.sin(this.t * 1.3 + s) * .02; l.t.set(s * .045 * h, -u * (.52 + k), u * .34); l.p.set(s * .3, .3, 1); l.f.set(0, -.3, 1); l.n.set(0, 1, .3); l.o = 0; }); P.a.forEach((a, i) => { const s = i ? -1 : 1; a.t.set(s * .05 * h, M.sh * .72 + Math.sin(this.t * .9 + i) * .012 * h, .15 * h).applyQuaternion(P.cq).add(P.pp); a.p.set(s, -.5, -.2).applyQuaternion(P.cq); a.o = 0; a.c = .7; }); return P; }
  // متشال قاعد على دراع اللي شايله ووشه ليه: ركبه حوالين جنبه وإيد على كتفه
  onHip(P) { const h = this.h, M = this.L, u = M.lu + M.ll, t = this.t, zz = this.mode === 'sleep' || this.shy; P.pp.set(0, 0, 0); P.pq.copy(E(.05)); P.cq.copy(E(zz ? .30 : .10, 0, Math.sin(t * .8) * .02)); P.hq.copy(E(zz ? .45 : -.02, zz ? .5 : 0, zz ? .25 : 0)); for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, l = P.l[i], sw = Math.sin(t * 1.6 + i * 2) * .015; l.t.set(s * u * .34, -u * .50 + sw * h, u * .34); l.p.set(s * .9, .5, .6); l.f.set(s * .2, -.3, 1); l.n.set(0, 1, .2); l.o = .2; } this.armsUp(P, 'lap'); const a = P.a[0]; a.t.set(M.sw * .7, M.sh * 1.02, .19 * h); a.p.set(1, -.6, 0); a.c = .3; const b = P.a[1]; if (!zz) b.t.set(-M.sw * .6, M.sh * .66, .20 * h); else { b.t.set(-M.sw * .9, M.sh * .9, .17 * h); } return P; }

  // قاعدة على حجر حد بالجنب (نسخة 208): الصغيرة رجليها مفرودة على رجله، والأكبر رجليها نازلة من الناحية التانية
  onLap(P) {
    const zz = this.mode === 'sleep', cry = this.arms === 'eyes'; this.sitting(P, { arms: this.arms || 'lap', legs: this.h > .86 ? 'hang' : 'close', lean: zz ? -.18 : cry ? .10 : 0 });
    if (this.h > .86) for (const l of P.l) l.t.addScaledVector(V(0, .28, 1), this.L.ll * .34);   // رجليها قدام رجل اللي شايلها، مش جواها
    if (zz) P.hq.copy(P.cq).multiply(E(.30, -.45, -.25)); else if (this.shy) P.hq.copy(P.cq).multiply(E(.34, .55, .10)); else P.hq.copy(P.cq).multiply(E(-.10 + Math.sin(this.t * .6) * .06, -.34 + Math.sin(this.t * .43) * .3, 0)); return P;
  }
  // مرفوعة في الهوا من تحت باطها، أو لسه واقفة/قاعدة على الأرض (stand)
  hanging(P) {
    if (this.stand === 2) return this.sitting(P, { arms: this.arms || 'reach' }); if (this.stand) { this.standing(P, { arms: this.arms || 'reach' }); return P; }
    const h = this.h, M = this.L, u = M.lu + M.ll, t = this.t; P.pp.set(0, 0, 0); P.pq.copy(E(.04)); P.cq.copy(E(.06)); P.hq.copy(E(-.04)); for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, l = P.l[i]; l.t.set(s * M.hw * 1.05, -u * .90 + Math.sin(t * 2.1 + i * 2) * .012 * h, .10 * h + Math.sin(t * 1.7 + i * 2.6) * .025 * h); l.p.set(s * .25, .1, 1); l.f.set(s * .1, -.45, 1); l.n.set(0, 1, .3); l.o = .5; } this.armsUp(P, this.arms || 'reach'); return P;
  }

  get guard() { return interp(this.months, [11, 12.5, 15, 20, 28], [1, 1, .75, .35, 0]); }

  /* ---------------- مشاهد متتابعة: [وضعية، ثواني] ---------------- */
  play(name, o = {}) {
    const e = o.edge, mk = f => f, S = {
      fall: [[P => { this.standing(P, { arms: 'guard', lean: -.12 }); P.a[0].t.y += .1 * this.h; P.a[1].t.y += .06 * this.h; }, .22, 'wow'], [P => { this.sitting(P, { arms: 'reach', lean: -.18 }); }, .30, 'wow'], [P => this.sitting(P, { arms: 'lap', lean: .06 }), .35, 'wow'], [P => this.sitting(P, { arms: o.cry ? 'eyes' : 'lap' }), o.wait || 1.6, o.cry ? 'cry' : null]],
      up: [[P => { this.sitting(P, { arms: 'reach', lean: .45, legs: 'ring' }); }, .5], [P => this.bear(P, 0), .75], [P => this.bear(P, 0), .35], [P => this.bear(P, 1), .55], [P => this.standing(P, { arms: 'guard' }), .5, 'smile']],
      sit: [[P => { this.standing(P, { bend: .55, lean: .25, arms: 'reach' }); }, .5], [P => this.sitting(P, {}), .5]],
      toCrawl: [[P => { this.sitting(P, { arms: 'reach', lean: .5, legs: 'ring' }); }, .5], [P => this.crawling(P), .6]],
      toSit: [[P => { this.sitting(P, { arms: 'reach', lean: .4, legs: 'ring' }); }, .55], [P => this.sitting(P, {}), .5]],
      pull: e && [[P => this.crawling(P), .2], [P => this.kneeling(P, e), .8], [P => this.kneeling(P, e, 1), .6], [P => this.atEdge(P, e, .2), .7], [P => this.atEdge(P, e, Math.max(0, Math.sin(this.t * 6)) * .16), o.stay || 5, 'smile'], [P => this.sitting(P, { arms: 'reach' }), .4, 'wow'], [P => this.sitting(P, {}), .7]],
      hands: [[P => { this.sitting(P, { arms: 'up' }); }, .4, 'smile'], [P => this.sitting(P, { arms: 'up' }), o.stay || 2, 'smile']],
    }[name];
    if (!S) return false; this.seq = { name, S, i: 0, t: 0, from: this.cur ? new Pose().copy(this.cur) : null, done: o.done }; return true;
  }
  get busy() { return !!this.seq; }
  // تقليبة كاملة: من ضهره لبطنه والعكس
  rollTo(r, d = 1.7) { this.rl = { a: this.roll, b: r, t: 0, d }; }

  /* ---------------- الهدف دلوقتي ---------------- */
  target(P, dt) {
    const m = this.months, md = this.mode, mv = this.spd > .05 && !this.held, S = this.sl; let rate = 7;
    if (this.rl) { const r = this.rl; r.t += dt; const k = ss(r.t / r.d); this.roll = lerp(r.a, r.b, k); if (r.t >= r.d) this.rl = null; }
    if (this.held) { rate = 6; this.cradled ? this.cradled_(P) : this.lap ? this.onLap(P) : this.lifted ? this.hanging(P) : this.onHip(P); return rate; }
    if (md === 'sleep' || md === 'nap') { if ((S.t -= dt) <= 0) { S.t = 24 + Math.random() * 30; S.roll = Math.abs(S.roll) > .5 ? 0 : (Math.random() < .5 ? 1 : -1) * 1.45; S.head = (Math.random() - .5) * 1.1; } this.roll += (S.roll - this.roll) * (1 - Math.exp(-dt * 1.3)); this.lying(P, this.roll, { arms: Math.abs(S.roll) < .5 && !this.tuck ? 'up' : 'none', head: S.head || .4, flip: this.flip || 0 }); this.twitch(P, dt); return 2.4; }
    if (md === 'lie' && this.tuck) { this.lying(P, 0, { arms: 'none', head: .55 + Math.sin(this.t * .4) * .12 }); return 3; }   // في سريرها الكبير متغطية وبتسمع
    if (md === 'lie') { const p = clamp((Math.abs(this.roll) - 2.4) / .7) * clamp((m - 2.5) / 2.5); this.lying(P, this.roll, { kick: 1 - clamp(Math.abs(this.roll) / 1.2) * .7, arms: this.toy ? 'play' : Math.sin(this.t * .13) > .2 ? 'play' : 'up', prop: p, head: Math.sin(this.t * .5) * .4 * (1 - clamp(Math.abs(this.roll))), flip: this.flip || 0 }); return this.rl ? 9 : 5; }
    if (md === 'crawl') { if (mv || this.still < .5) { this.crawling(P); return 12; } this.sitting(P, { arms: this.arms || 'lap' }); return 5; }
    if (md === 'seat') { this.sitting(P, { arms: this.arms || 'lap', legs: 'hang', lean: this.recline ? -this.recline : 0 }); if (this.kick) for (const l of P.l) l.t.addScaledVector(V(0, .18, 1), this.L.ll * .30); if (this.pedal) { P.l.forEach((l, i) => { l.t.copy(this.pedal[i]); l.p.set(i ? -.2 : .2, .5, 1); l.f.set(0, -.12, 1); l.n.set(0, 1, .12); l.o = .95; }); return 26; } return 6; }   // كرسي الأكل أو عربية الأطفال
    if (md === 'sit' || md === 'sitread') { this.sitting(P, { arms: this.arms || 'lap', lean: this.legs ? .38 : 0, legs: this.inSkirt ? 'close' : this.legs || (m > 30 ? 'ring' : 'v') }); return 5; }
    if (md === 'cry' && m < 60) { this.sitting(P, { arms: 'eyes', lean: .08 }); return 5; }
    if (mv) { this.walking(P); return 16; }
    const A = { wave: 'wave', laugh: 'clap', clap: 'clap', dance: 'up', clean: 'play', cry: 'eyes', up: 'up' }[md];
    this.standing(P, { arms: A || (this.guard > .3 ? 'guard' : 'side'), lean: this.leanK || 0, bend: md === 'dance' ? .12 + Math.max(0, Math.sin(this.t * 7)) * .25 : .06 + (md === 'chore' ? Math.max(0, (this.leanK || 0) - .2) * .10 : 0), sway: md === 'dance' ? 5 : 1 }); if (this.legO) { this.legO.forEach((o, i) => { if (o) { const l = P.l[i]; l.t.add(o); l.f.set(l.f.x, clamp(o.z * 1.6, -.6, .5), 1); } }); return 22; } return 7;
  }
  twitch(P, dt) { const S = this.sl; if (!S.tw && (S.twT -= dt) <= 0) S.tw = { i: Math.random() < .5 ? 0 : 1, k: ['mouth', 'stretch', 'kick'][Math.random() * 3 | 0], t: 0, d: 1.8 + Math.random() * 1.4 }; const w = S.tw; if (!w) return; w.t += dt; const k = Math.sin(Math.min(1, w.t / w.d) * Math.PI), h = this.h; if (w.k === 'mouth') { const a = P.a[w.i]; a.t.lerp(V(.02 * h * (w.i ? -1 : 1), this.L.sh + .11 * h, .13 * h).applyQuaternion(P.cq).add(P.pp), k * .9); } else if (w.k === 'kick') P.l[w.i].t.lerp(P.pp, -k * .12); else P.a.forEach(a => a.t.lerp(P.pp, -k * .10)); if (w.t >= w.d) { S.tw = null; S.twT = 5 + Math.random() * 9; } }

  update(dt) {
    dt = Math.min(dt, .1); this.t += dt; const p = this.root.position, d = Math.hypot(p.x - this.lastP.x, p.z - this.lastP.z), jump = d > 1.2 || dt <= 0; this.lastP.copy(p);
    const sp = jump ? 0 : d / Math.max(dt, 1e-3); this.spd += (sp - this.spd) * (1 - Math.exp(-dt * 9)); this.dStep = jump ? 0 : d; this.dist += this.dStep; this.still = this.spd < .05 ? this.still + dt : 0;
    if (!this.pinned) { this.yaw = angLerp(this.yaw, this.targetYaw, 1 - Math.exp(-dt * (this.months < 20 ? 5 : 8))); this.root.rotation.y = this.yaw; }
    if (!this.k) return;
    const P = this.tg; let q = this.seq, C = this.cur, feel = null;
    if (q && this.held) q = this.seq = null;
    if (q) {
      const s = q.S[q.i]; s[0](P); q.t += dt; feel = s[2]; if (!C) C = this.cur = new Pose().copy(P); if (!q.from) q.from = new Pose().copy(C); C.copy(q.from).mix(P, ss(q.t / Math.min(s[1], .8)));
      if (q.t >= s[1]) { q.i++; q.t = 0; q.from.copy(C); if (q.i >= q.S.length) { this.seq = null; q.done && q.done(); } }
    } else { const r = this.target(P, dt); if (!C || this.snap) { C = this.cur = new Pose().copy(P); this.snap = false; } else C.mix(P, 1 - Math.exp(-dt * r)); }
    if (this.pelv) this.root.position.copy(this.pelv).sub(_v1.copy(C.pp).applyQuaternion(this.root.quaternion));   // مكان وسطها محدد (متشالة عند ضيف، نسخة 204)
    this.lookAt(C, dt); this.solve(C); this.clips(dt); this.fk(C, dt); this.doFace(dt, feel);
    this.blob.visible = !this.inCrib && !this.held && p.y < .3; const lie = this.mode === 'lie' || this.mode === 'sleep' || this.mode === 'crawl' || this.mode === 'sit'; this.blob.scale.set(this.h * .42, this.h * (lie ? .75 : .42), 1); this.blob.position.y = .012 / this.root.scale.y;
    this.doBlanket();
  }
  // الراس والعين بيبصوا على حد (أو حاجة) بحدود الرقبة
  lookAt(C, dt) {
    const on = this.look && !['sleep', 'nap'].includes(this.mode); this.lookW += ((on ? 1 : 0) - this.lookW) * (1 - Math.exp(-dt * 3)); let gx = Math.sin(this.t * .7) * .12, gy = Math.sin(this.t * .43) * .06;
    if (on && this.lookW > .02) {
      const hp = _v1.copy(this.k.bones[this.k.M.bi.Head].position), w = _v2.copy(this.look).sub(this.root.position).applyAxisAngle(AY, -this.yaw).multiplyScalar(1 / this.root.scale.x).sub(hp), up = V(0, 1, 0).applyQuaternion(C.cq), ch = Q().copy(C.cq).invert(); w.applyQuaternion(ch);
      const y = clamp(Math.atan2(w.x, w.z), -1.05, 1.05), x = clamp(-Math.atan2(w.y - this.h * .08, Math.hypot(w.x, w.z)), -.75, .6), back = w.z < 0 && Math.abs(w.x) < -w.z * .6; if (!back && !this.held) { const q = Q().copy(C.cq).multiply(E(x * .8, y * .85, 0)); C.hq.slerp(q, this.lookW * .9 * (1 - Math.exp(-dt * 60))); gx = y * .2; gy = -x * .25; }
    }
    this.gaze.x += (gx - this.gaze.x) * Math.min(1, dt * 9); this.gaze.y += (gy - this.gaze.y) * Math.min(1, dt * 9);
  }
  /* من الأهداف لعضم: دراعات ورجلين بحساب المفصلين */
  ik(D1, D2, S, T, l1, l2, pole, r1, r2, b0, h0, stretch) {
    const d = _v1.subVectors(T, S), L = clamp(d.length(), Math.abs(l1 - l2) * 1.02 + 1e-4, (l1 + l2) * .999); d.normalize(); const c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), s = Math.sqrt(Math.max(0, 1 - c * c)), pp = _v2.copy(pole).addScaledVector(d, -pole.dot(d)); if (pp.lengthSq() < 1e-7) pp.set(d.y, -d.x, .01); pp.normalize();
    const u = d.clone().multiplyScalar(c).addScaledVector(pp, s), K = S.clone().addScaledVector(u, l1), W = S.clone().addScaledVector(d, L), f = W.clone().sub(K).normalize(), hT = V().crossVectors(u, pp.clone().negate()).normalize();
    turn(r1, h0, u, hT, D1); turn(r2, h0, f, hT, D2); return W;
  }
  solve(C) {
    const { D, k } = this, bi = k.M.bi, J = k.joints, set = (n, q) => D[bi[n]].copy(q); set('Pelvis', C.pq); D[bi.Spine].copy(C.pq).slerp(C.cq, .35); D[bi.Spine1].copy(C.pq).slerp(C.cq, .75); set('Spine2', C.cq); D[bi.Neck].copy(C.cq).slerp(C.hq, .5); set('Head', C.hq);
    const at = (n, base) => { let o = V(); const ch = []; for (let x = n; x !== 'Pelvis'; x = PAR[x]) ch.unshift(x); o.copy(C.pp); let p = 'Pelvis'; for (const x of ch) { o.add(V().subVectors(J[x], J[p]).applyQuaternion(D[bi[p]])); p = x; } return o; };
    for (let i = 0; i < 2; i++) {
      const s = SD[i], a = C.a[i], l = C.l[i], R = this.R[i], M = this.L, sg = i ? -1 : 1;
      // الكتف بيترفع شوية مع الإيد
      const hh = this.hold[i], hd = hh && this.holdD && this.holdD[i], wl = v => V().copy(v).applyAxisAngle(AY, -this.yaw); if (hd) a.p.lerp(wl(hd.p), hd.k); if (hh) a.t.lerp(_v1.copy(hh).sub(this.root.position).applyAxisAngle(AY, -this.yaw).multiplyScalar(1 / this.root.scale.x), .95);
      const sh0 = _v2.subVectors(a.t, at(s + 'UpperArm')).applyQuaternion(Q().copy(C.cq).invert()); const el = clamp(sh0.y / (M.au + M.al), -.6, 1); D[bi[s + 'Clavicle']].copy(C.cq).multiply(E(0, 0, sg * Math.max(0, el + .15) * .38));
      const S = at(s + 'UpperArm'); this.ik(D[bi[s + 'UpperArm']], D[bi[s + 'Forearm']], S, a.t, M.au, M.al, a.p, R.au, R.al, R.ab, R.ah);
      const Hq = D[bi[s + 'Hand']].copy(D[bi[s + 'Forearm']]); if (a.o > .01 && !hh) { turn(R.hf, R.hn, a.f, a.n, _q3); Hq.slerp(_q3, a.o); } if (hd) { turn(R.hf, R.hn, wl(hd.f), wl(hd.n), _q3); Hq.slerp(_q3, .9 * hd.k); }
      const ax = V().crossVectors(R.hf, R.hn).normalize(), c = hd ? hd.c : hh ? .8 : a.c; D[bi[s + 'Finger1']].copy(Hq).multiply(Q().setFromAxisAngle(ax, c * 1.25)); D[bi[s + 'Finger11']].copy(Hq).multiply(Q().setFromAxisAngle(ax, c * 2.5)); D[bi[s + 'Finger0']].copy(Hq).multiply(Q().setFromAxisAngle(ax, c * .5)); D[bi[s + 'Finger01']].copy(Hq).multiply(Q().setFromAxisAngle(ax, c * 1.0));
      const Hp = at(s + 'Thigh'); this.ik(D[bi[s + 'Thigh']], D[bi[s + 'Calf']], Hp, l.t, M.lu, M.ll, l.p, R.lu, R.ll, R.lb, R.lh);
      const Fq = D[bi[s + 'Foot']].copy(D[bi[s + 'Calf']]); if (l.o > .01) { turn(R.ff, AY, l.f, l.n, _q3); Fq.slerp(_q3, l.o); } else Fq.multiply(Q().setFromAxisAngle(AX, .35)); D[bi[s + 'Toe0']].copy(Fq);
    }
    this.pp = this.pp || V(); this.pp.copy(C.pp);
  }
  // الجيبة: وش وضهر بيتحركوا مع الفخدين، فوهي قاعدة بتتفرد على حجرها ومبتدخلش في رجلها
  skirt(dt) {
    const { D, k } = this, bi = k.M.bi, iq = Q().copy(D[bi.Pelvis]).invert(); let f = -9, b = 9, sp = 0; for (let i = 0; i < 2; i++) { const d = _v1.copy(this.R[i].lu).applyQuaternion(D[bi[SD[i] + 'Thigh']]).applyQuaternion(iq), a = Math.atan2(d.z, Math.max(.02, -d.y)); f = Math.max(f, a); b = Math.min(b, a); sp = Math.max(sp, Math.abs(d.x)); }
    const sit = this.held && (this.hip || this.lifted) ? 0 : clamp((b - .5) / .6), T = [Math.max(.02, f + .06 + .08 * sit), sit ? lerp(b, -1.15, sit) : Math.min(.0, b - .04)]; this.sk = this.sk || [...T]; for (let i = 0; i < 2; i++) this.sk[i] += (T[i] - this.sk[i]) * (1 - Math.exp(-dt * 16));
    D[bi.SkF].copy(D[bi.Pelvis]).multiply(Q().setFromAxisAngle(AX, -this.sk[0])); D[bi.SkB].copy(D[bi.Pelvis]).multiply(Q().setFromAxisAngle(AX, -this.sk[1])); const w = 1 + clamp(sp - .25) * 1.1 + .10 * sit; k.bones[bi.SkF].scale.set(w, 1 + .55 * sit, 1 - .34 * sit); k.bones[bi.SkB].scale.set(lerp(1, w, this.held && this.hip ? .95 : .6), 1, 1);
  }
  fk(C, dt) { const { D, P, k } = this, bi = k.M.bi, J = k.joints; this.skirt(dt); k.M.bones.forEach((n, i) => { if (n === 'Pelvis') { P[i].copy(this.pp); return; } const p = PAR[n], j = bi[p]; P[i].subVectors(J[n], J[p]).applyQuaternion(D[j]).add(P[j]); }); k.applyPose(D, P, this.gaze); const br = Math.sin(this.t * TAU * (this.mode === 'sleep' ? .42 : .62)), b = k.bones; b[bi.Spine1].scale.set(1 + br * .010, 1, 1 + br * .022); b[bi.Spine2].scale.set(1 + br * .006, 1, 1 + br * .012); }

  /* ---------------- حركات الكبار على مقاسه (من سنتين ونص) ---------------- */
  setClips(g) { if (this._cg === g) return; this._cg = g; this.cg = g; this.aux = null; }
  mkAux() {
    const g = this.cg; let sk = null; const src = g.scene; src.updateMatrixWorld(true); src.traverse(o => { if (o.isSkinnedMesh && !sk) sk = o; }); if (!sk) return;
    const root = new THREE.Group(), map = new Map(), top = src.getObjectByName('Bip01'); if (!top) { this.cg = null; return; }
    const cp = o => { const n = new THREE.Object3D(); n.name = o.name; n.position.copy(o.position); n.quaternion.copy(o.quaternion); n.scale.copy(o.scale); map.set(o, n); for (const c of o.children) if (!c.isMesh) n.add(cp(c)); return n; }; const par = []; for (let o = top.parent; o; o = o.parent) par.push(o); let at = root; for (const o of par.reverse()) { const n = new THREE.Object3D(); n.name = o.name; n.position.copy(o.position); n.quaternion.copy(o.quaternion); n.scale.copy(o.scale); at.add(n); at = n; } at.add(cp(top));
    const M0 = Q().setFromAxisAngle(AX, -Math.PI / 2), list = [], Ja = {}, R = this.k.joints, nm = this.k.M.bones, inv = sk.skeleton.boneInverses, bones = sk.skeleton.bones, m4 = new THREE.Matrix4();
    bones.forEach((b, i) => { const n = b.name.replace(/^Bip01_?/, ''); Ja[n] = V().setFromMatrixPosition(m4.copy(inv[i]).invert()).applyQuaternion(M0); });
    const NX = { L_UpperArm: 'L_Forearm', L_Forearm: 'L_Hand', L_Hand: 'L_Finger1', L_Finger1: 'L_Finger11', L_Finger0: 'L_Finger01', L_Thigh: 'L_Calf', L_Calf: 'L_Foot', L_Foot: 'L_Toe0' }; for (const a in { ...NX }) NX['R' + a.slice(1)] = 'R' + NX[a].slice(1);
    nm.forEach((n, i) => { if (n[0] === 'S' && n[1] === 'k') return; const b = bones.findIndex(x => x.name.replace(/^Bip01_?/, '') === n); if (b < 0) return; let A = Q(); const x = NX[n]; if (x && Ja[x] && !/Foot|Toe/.test(n)) A.setFromUnitVectors(V().subVectors(Ja[x], Ja[n]).normalize(), V().subVectors(R[x], R[n]).normalize()); const q0 = Q(); inv[b].decompose(V(), q0, V()); list.push({ i, o: map.get(bones[b]), q0, tail: M0.clone().invert().multiply(A.invert()) }); });
    const clips = {}; g.animations.forEach(c => { clips[c.name] = new THREE.AnimationClip(c.name, c.duration, c.tracks.filter(t => !/translation|position/.test(t.name) || /^Bip01\.position/.test(t.name)).filter(t => !/scale/.test(t.name))); });
    const pel = map.get(bones.find(b => /Pelvis/.test(b.name))); root.updateMatrixWorld(true); const hip = pel.getWorldPosition(V()).y;
    this.aux = { root, list, mx: new THREE.AnimationMixer(root), clips, act: null, name: '', pel, hip };
  }
  clips(dt) {
    const m = this.months, md = this.mode, mv = this.spd > .05; let n = null, k = clamp((m - 24) / 9);
    if (k > 0 && !this.seq && !this.held && !this.hugging && this.cg) n = mv ? 'walk' : { idle: 'idle', wave: 'wave', laugh: 'laugh', dance: 'dance' }[md] || null;
    this.clipW += ((n ? k : 0) - this.clipW) * (1 - Math.exp(-dt * 8)); if (this.clipW < .01) return; if (!this.aux) { this.mkAux(); if (!this.aux) return; }
    const X = this.aux; if (n && X.name !== n && X.clips[n]) { const a = X.mx.clipAction(X.clips[n]); a.reset().play(); if (X.act) X.act.crossFadeTo(a, .3, false); X.act = a; X.name = n; }
    if (X.name === 'walk') X.act.timeScale = clamp(this.spd / (1.28 * this.L.hip / X.hip * 1), .5, 2.2); else if (X.act) X.act.timeScale = 1;
    X.mx.update(dt); X.root.updateMatrixWorld(true); const w = ss(this.clipW);
    for (const l of X.list) { l.o.getWorldQuaternion(_q3); _q3.multiply(l.q0).multiply(l.tail); this.D[l.i].slerp(_q3, w); }
    const p = X.pel.getWorldPosition(_v1); this.pp.lerp(_v2.set(0, p.y / X.hip * this.L.hip, 0), w);
  }

  /* ---------------- الوش ---------------- */
  doFace(dt, feel) {
    const slp = this.mode === 'sleep' || this.mode === 'nap' || !!this.napping, F = this.face, f = slp ? feel || 'sleep' : this.lf || feel || this.feel, t = this.t; let T = { smile: 0, open: 0, cry: 0, sad: 0, wow: 0, flush: 0, blink: 0 };
    if (f === 'smile' || f === 'happy') { T.smile = .8; T.open = .10; } else if (f === 'laugh') { T.smile = 1; T.open = .45 + Math.sin(t * 9) * .15; } else if (f === 'cry') { T.cry = .85 + Math.sin(t * 3.2) * .15; T.flush = 1; T.open = Math.max(0, Math.sin(t * 1.6)) * .2; } else if (f === 'sad') { T.sad = .8; T.flush = .2; } else if (f === 'wow') { T.wow = 1; T.open = .25; } else if (f === 'open') { T.open = .62; } else if (f === 'eat') { T.open = Math.max(0, Math.sin(t * 7)) * .35; } else if (f === 'talk') { T.open = Math.max(0, Math.sin(t * 13)) * .45 * (Math.sin(t * 3.1) > -.4 ? 1 : 0); T.smile = .3; } else if (!slp) T.smile = .22 + Math.sin(t * .31) * .12;
    const vl = slp ? null : voiceLevel('kid'); if (vl !== null) T.open = .04 + vl * .5;   // بيتكلم بصوت
    if (slp) { T.blink = 1; T.open = Math.sin(t * .23) > .5 ? .14 : 0; } else { this.blinkT -= dt; if (this.blinkT < .13) T.blink = 1; if (this.blinkT < 0) this.blinkT = 2 + Math.random() * 4; if (f === 'cry') T.blink = Math.max(T.blink, .35); if (this.sleepy) T.blink = Math.max(T.blink, .45 + Math.sin(t * .8) * .2); if (this.lidK) T.blink = Math.max(T.blink, this.lidK); }
    for (const k in T) F[k] = (F[k] || 0) + (T[k] - (F[k] || 0)) * (1 - Math.exp(-dt * (k === 'blink' ? 32 : k === 'open' ? 18 : 7))); this.k.setFace(F);
  }

  /* ---------------- البطانية في السرير ---------------- */
  makeBlanket() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 160); for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.fillStyle = (x + y) % 2 ? '#f3f3f3' : '#dcdcdc'; g.fillRect(4 + x * 20, 26 + y * 16.5, 20, 16.5); } g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 24); g.fillStyle = '#e9e9e9'; g.fillRect(0, 23, 128, 3); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(2, 2, 124, 156);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const bg = new THREE.PlaneGeometry(1, 1, 16, 18); bg.rotateX(-Math.PI / 2); this.bb = bg.attributes.position.array.slice();
    this.blanket = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: t, color: this.g === 'm' ? '#cfe6f8' : '#fbdbe6', roughness: 1, side: THREE.DoubleSide })); this.blanket.castShadow = true; this.blanket.visible = false; this.blanket.name = 'babyBlanket'; this.root.add(this.blanket);
  }
  doBlanket() {
    const on = this.inCrib && !this.held && (this.mode === 'sleep' || (this.tuck && this.mode === 'lie')) && !!this.k; this.blanket.visible = on; if (!on || (this._bn = (this._bn || 0) + 1) % 2) return;
    const h = this.h, bi = this.k.M.bi, B = this.k.bones, bl = []; const add = (n, r) => { const p = B[bi[n]].position; bl.push([p.x, p.y + r, p.z, r]); }; add('Spine1', .13 * h); add('Spine', .13 * h); add('Pelvis', .13 * h); const mid = (m, n, r) => { const p = B[bi[m]].position, q = B[bi[n]].position; bl.push([(p.x + q.x) / 2, (p.y + q.y) / 2 + r, (p.z + q.z) / 2, r]); }; for (const s of SD) { add(s + 'Thigh', .10 * h); mid(s + 'Thigh', s + 'Calf', .095 * h); add(s + 'Calf', .085 * h); mid(s + 'Calf', s + 'Foot', .075 * h); add(s + 'Foot', .07 * h); add(s + 'Toe0', .06 * h); }
    const br = Math.sin(this.t * TAU * .42) * .004, a = this.blanket.geometry.attributes.position.array, b0 = this.bb, W = this.tuck ? Math.min(.58, h * .68) : h * .68, L = h * .74, z0 = B[bi.Spine2].position.z, n = 17, rows = 19;
    for (let i = 0; i < a.length; i += 3) { const x = b0[i] * W, z = z0 + (b0[i + 2] + .5) * L; let y = 0; for (const [bx, by, bz, r] of bl) { const k = Math.exp(-((x - bx) ** 2 + (z - bz) ** 2) / (r * r * 2.2)); if (by * k > y) y = by * k; } a[i] = x; a[i + 1] = Math.max(.012, y + .012 + br); a[i + 2] = z; }
    const T = this._bt || (this._bt = new Float32Array(n * rows)); for (let q = 0; q < 2; q++) { for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) { let s = 0, k = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const R = r + y, C = c + x; if (R < 0 || C < 0 || R >= rows || C >= n) continue; s += a[(R * n + C) * 3 + 1]; k++; } T[r * n + c] = s / k; } for (let i = 0; i < n * rows; i++) a[i * 3 + 1] = Math.max(T[i], a[i * 3 + 1] * .6 + T[i] * .4); }
    this.blanket.geometry.attributes.position.needsUpdate = true; this.blanket.geometry.computeVertexNormals();
  }
}

