// 🎬 التفاعلات زي الحقيقة (نسخة 125، طلب محمد): كل حاجة بتتحسب من اللي كل واحد بيعمله دلوقتي (حركته ومكانه)،
// فالاتنين بيشوفوا نفس الحاجة من غير أي حاجة زيادة على الشبكة.
// - التلاجة والدولاب والغسالة والميكروويف بيتفتحوا وانت بتستعملهم ويتقفلوا بعدها
// - الأكل والشرب من التلاجة: ساندوتش أو علبة عصير في إيدك
// - شغل البيت بحاجة في الإيد: إسفنجة وطبق في الحوض، رشاشة للزرع، هدوم للغسالة، ماشة في الشواية
// - الجيتار: إيد على الرقبة وإيد بتعزف على الأوتار
// - كراسي السفرة بتتشد وانت داخل تقعد وترجع وانت قاعد
// - الهدية: الشريطة بتتفك والغطا بيتشال وبيطلع اللي جواها
// - أكل السمك وانت واقف بترش بصوابعك، وغسيل الوش بمية نازلة من الحنفية
// - النوم على الكنبة: مخدة تحت راسك، ركبة متنية ودراعات مرتاحة، والكوتشي مقلوع جنب الكنبة
import * as THREE from 'three';
import { eachBody } from './bodies.js?v=191';

export function initReal(ctx) {
  const { world, scene, sfx } = ctx;
  const I = id => world.items[id];
  const chars = () => (ctx.chars() || []).filter(c => c && c.root && c.root.visible);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const box = (p, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const near = (c, it, d) => !!(it && it.obj && it.obj.visible !== false && Math.hypot(c.pos.x - it.x, c.pos.z - it.z) < d);
  const sm = k => k * k * (3 - 2 * k);
  const _q1 = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _f = new THREE.Vector3(), _l = new THREE.Vector3(), _n = new THREE.Vector3(), _t = new THREE.Vector3(), _q = new THREE.Quaternion(), _up = new THREE.Vector3(0, 1, 0);
  const bone = (c, n) => { if (!c.model) return null; c._rb = c._rbM === c.model ? c._rb : (c._rbM = c.model, {}); return c._rb[n] !== undefined ? c._rb[n] : (c._rb[n] = c.model.getObjectByName(n) || null); };
  const wpos = (c, n, out) => { const b = bone(c, n); return b ? b.getWorldPosition(out) : null; };
  // اتجاهات الشخصية: قدام وشمال، ونقطة قدامه تحت الرقبة
  const frame = c => { _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); return wpos(c, 'Bip01_Neck', _n); };
  const front = (out, fw, lf, dn) => out.copy(_n).addScaledVector(_f, fw).addScaledVector(_l, lf).add(_t.set(0, -dn, 0));
  const pole = (side, up = -.5) => new THREE.Vector3().copy(_l).multiplyScalar(side === 'L' ? .7 : -.7).addScaledVector(_f, -.25).add(_t.set(0, up, 0)).normalize();
  const canIK = c => !!(c.armIK && c.model && c.rb);
  // الكف: الصوابع باصة فين وبطن الكف فين (قدام/شمال/فوق)، وقد إيه قافلة. وبعدها الحاجة بتتحط جوه الكف نفسه (نسخة 150)
  const _hf = new THREE.Vector3(), _hp = new THREE.Vector3(), _pq = new THREE.Vector3();
  const dir = (out, a) => out.copy(_f).multiplyScalar(a[0]).addScaledVector(_l, a[1]).addScaledVector(_up, a[2]);
  const hand = (c, s, fing, palm, g) => { if (fing && c.handTo) c.handTo(s, dir(_hf, fing), dir(_hp, palm)); if (g !== undefined && c.grip) c.grip(s, g); };
  // يمسك نقطة بالكف نفسه
  const grab = (c, s, P, fing, palm, up, g) => c.grab ? c.grab(s, P, dir(_hf, fing), dir(_hp, palm), pole(s, up), g) : c.armIK(s, P, pole(s, up));
  const inPalm = (c, s, o, fallback) => { if (c.palm && c.palm(s, _pq)) o.position.copy(_pq); else o.position.copy(fallback); return o.position; };

  /* ================= الأجهزة اللي بتتفتح ================= */
  const APP = [
    { id: 'fridge', d: 1.6, modes: ['eat', 'drink', 'take'], snd: 'drawer' },
    { id: 'micro', d: 1.1, modes: ['take'], snd: 'drawer' },
    { id: 'washer', d: 1.4, modes: ['laundry'], snd: 'drawer' },
    ...(world.wards || [{ id: 'wardrobe' }]).map(w => ({ id: w.id, ward: 1, d: 1.5, modes: [], snd: 'doorOpen' })),
  ].map(a => ({ ...a, k: 0, until: 0 }));
  const pulse = (id, s = 4) => { if (id === 'wardrobe' && world.myWard) id = world.myWard().id; const a = APP.find(q => q.id === id); if (a) a.until = performance.now() + s * 1000; };
  // ضلف التلاجة والدولاب والغسالة حاجة صلبة زي الأبواب: مبتعدّيش من جوه حد، ومحدش بيقف جواها (نسخة 176)
  const LEN = { fridge: [.8], wardrobe: [.745, -.745], washer: [.4] }, OUT = [], _p = new THREE.Vector3(), _e = new THREE.Vector3();
  for (const w of world.wards || []) LEN[w.id] = LEN.wardrobe;
  const segOf = (a, i, rot) => { const d = a.doors[i], r0 = d.p.rotation.y; if (rot !== undefined) { d.p.rotation.y = rot; d.p.updateMatrixWorld(true); } d.p.localToWorld(_p.set(0, 0, 0)); d.p.localToWorld(_e.set(LEN[a.id][i], 0, 0)); if (rot !== undefined) { d.p.rotation.y = r0; d.p.updateMatrixWorld(true); } const L = Math.hypot(_e.x - _p.x, _e.z - _p.z) || 1; return { x: _p.x, z: _p.z, c: (_e.x - _p.x) / L, n: (_e.z - _p.z) / L, L }; };
  function touching(a, s) {
    for (let i = 0; i < LEN[a.id].length; i++) {
      const q = segOf(a, i, a.doors[i].open * sm(Math.max(0, Math.min(1, a.k + s * .12)))), w = segOf(a, i); let hit = false;
      const D = (q, X, Z) => { const t = Math.max(0, Math.min(q.L, (X - q.x) * q.c + (Z - q.z) * q.n)); return Math.hypot(X - q.x - q.c * t, Z - q.z - q.n * t); };
      eachBody(o => { const p = o.root && o.root.visible && !o.apart && o.root.position; if (hit || !p || p.y > .4 || Math.abs(p.x - q.x) > 1.6 || Math.abs(p.z - q.z) > 1.6) return; const X = p.x + (o.nud ? o.nud.x : 0), Z = p.z + (o.nud ? o.nud.z : 0), d = D(q, X, Z); if (d > .27 || d >= D(w, X, Z)) return; hit = true;
        // خطوة لورا لحد ما الضلفة تعدّي، وبعدها بيرجع مكانه قدامها
        const hx = X - q.x, hz = Z - q.z, h = Math.hypot(hx, hz) || 1, k = (q.L + .32) / h; o.evt = { t: performance.now() + 450, x: q.x + hx * k - p.x, z: q.z + hz * k - p.z }; });
      if (hit) return true;
    }
    return false;
  }
  function leaves() { OUT.length = 0; for (const a of APP) if (a.k > .06 && a.doors && LEN[a.id]) for (let i = 0; i < LEN[a.id].length; i++) OUT.push(segOf(a, i)); return OUT; }
  function appliances(dt, cs) {
    const now = performance.now();
    for (const c of cs) { if ((c.mode === 'eat' || c.mode === 'drink')) c._frT = (c._frT || 0) + dt; else c._frT = 0; }
    for (const a of APP) {
      const it = I(a.id), doors = it && it.obj && it.obj.userData.doors; if (!doors) continue;
      if (a.ward && a === APP.find(q => q.ward) && ctx.hsOn && ctx.hsOn()) continue; // الاستغماية بتفتح الدولاب بنفسها
      const want = now < a.until || cs.some(c => a.modes.includes(c.mode) && near(c, it, a.d) && !(a.id === 'fridge' && c.mode !== 'take' && c._frT > 1.1));
      const was = a.k; a.doors = doors;
      if (a.k !== (want ? 1 : 0) && LEN[a.id] && touching(a, want ? 1 : -1)) { if ((a.held = (a.held || 0) + dt) < 3) continue; } else a.held = 0;   // حد في سكة الضلفة: بتستناه (نسخة 176)
      a.k += Math.max(-dt * 2.6, Math.min(dt * 3.2, (want ? 1 : 0) - a.k));
      if (was === a.k) continue;
      if (was < .02 && a.k >= .02) sfx(a.snd, { at: { x: it.x, z: it.z }, vol: .45 });
      if (was > .15 && a.k <= .15) sfx('doorClose', { at: { x: it.x, z: it.z }, vol: .3 });
      const e = sm(a.k);
      doors.forEach((d, i) => { d.p.rotation.y = d.open * e * (a.id === 'fridge' && i === 1 ? .9 : 1); });
    }
  }

  /* ================= الحاجات اللي في الإيد ================= */
  const mk = {
    sandwich() { const g = new THREE.Group(); box(g, .11, .025, .08, M('#e8c17a'), 0, 0, 0); box(g, .115, .012, .085, M('#7fc97f'), 0, .016, 0); box(g, .11, .012, .08, M('#c0392b'), 0, .026, 0); box(g, .11, .025, .08, M('#e8c17a'), 0, .045, 0); return g; },
    juice() { const g = new THREE.Group(); box(g, .06, .11, .04, M('#f39c12'), 0, 0, 0); box(g, .061, .04, .041, M('#ffffff'), 0, .02, 0); const s = box(g, .006, .06, .006, M('#ffffff'), .015, .08, 0); s.rotation.z = .3; return g; },
    plate() { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(.11, .08, .015, 20), M('#f7f5f0', { roughness: .3 })); p.rotation.x = -1.1; g.add(p); const f = new THREE.Mesh(new THREE.CircleGeometry(.05, 12), M('#ffffff', { transparent: true, opacity: .8 })); f.position.set(0, .01, .006); f.rotation.x = -1.1 + Math.PI / 2 - Math.PI / 2; g.add(f); return g; },
    sponge() { const g = new THREE.Group(); box(g, .08, .03, .05, M('#f6d743', { roughness: 1 }), 0, 0, 0); box(g, .08, .01, .05, M('#2f9e6d', { roughness: 1 }), 0, -.02, 0); return g; },
    can() {
      const g = new THREE.Group(), m = M('#2f8fd0', { roughness: .4 });
      const b = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .16, 14), m); g.add(b);
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(.012, .018, .22, 8), m); sp.rotation.x = Math.PI / 2 - .5; sp.position.set(0, .03, .14); g.add(sp);
      const h = new THREE.Mesh(new THREE.TorusGeometry(.06, .012, 6, 12, Math.PI), m); h.position.set(0, .06, -.04); h.rotation.y = Math.PI / 2; g.add(h);
      g.userData.spout = new THREE.Vector3(0, .1, .24);
      return g;
    },
    clothes() { const g = new THREE.Group(); [['#e2574c', 0], ['#3b6ea8', .03], ['#ffffff', .055]].forEach(([c, y], i) => { const s = box(g, .2 - i * .03, .035, .14, M(c, { roughness: 1 }), i * .01, y, 0); s.rotation.y = i * .4; }); return g; },
    tongs() { const g = new THREE.Group(), m = M('#c9ccd0', { metalness: .85, roughness: .25 }); [-1, 1].forEach(s => { const a = box(g, .012, .006, .3, m, s * .012, 0, .13); a.rotation.y = s * .06; }); box(g, .03, .02, .06, M('#222'), 0, 0, -.02); return g; },
    cloth() { const g = new THREE.Group(); const m = M('#f2d15c', { roughness: 1 }); box(g, .2, .014, .16, m, 0, 0, 0); const f = box(g, .11, .016, .1, M('#e8c03f', { roughness: 1 }), .02, .012, .01); f.rotation.y = .5; return g; },
    coin() { const g = new THREE.Group(); const o = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .004, 14), M('#e2b93b', { metalness: .8, roughness: .25 })); g.add(o); return g; },
    flakes() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .07, 10), M('#f2c14e')); g.add(b); const t = new THREE.Mesh(new THREE.CylinderGeometry(.026, .026, .015, 10), M('#e2574c')); t.position.y = .04; g.add(t); return g; },
  };
  const held = new Map(); // char -> {kind, obj}
  function hold(c, kind) {
    let h = held.get(c);
    if (h && h.kind !== kind) { scene.remove(h.obj); held.delete(c); h = null; }
    if (!kind) return null;
    if (!h) { h = { kind, obj: mk[kind]() }; scene.add(h.obj); held.set(c, h); }
    return h.obj;
  }
  // حاجتين في الإيدين (طبق وإسفنجة)
  const held2 = new Map();
  function hold2(c, kind) {
    let h = held2.get(c);
    if (h && h.kind !== kind) { scene.remove(h.obj); held2.delete(c); h = null; }
    if (!kind) return null;
    if (!h) { h = { kind, obj: mk[kind]() }; scene.add(h.obj); held2.set(c, h); }
    return h.obj;
  }
  const yawQ = (c, x = 0) => _q.setFromEuler(new THREE.Euler(x, c.yaw, 0, 'YXZ'));
  // نقط المية / أكل السمك اللي بتنزل
  const drops = [];
  const dropGeo = new THREE.SphereGeometry(.012, 5, 4), waterM = M('#8fd3ff', { transparent: true, opacity: .75, roughness: .1 }), flakeM = M('#e67e22');
  function drip(p, v, m, floor, life = 1.2) {
    let d = drops.find(q => !q.on);
    if (!d) { if (drops.length > 60) return; d = { o: new THREE.Mesh(dropGeo, m), v: new THREE.Vector3() }; scene.add(d.o); drops.push(d); }
    d.on = true; d.o.visible = true; d.o.material = m; d.o.position.copy(p); d.v.copy(v); d.floor = floor; d.life = life; d.flake = m === flakeM; d.o.scale.setScalar(d.flake ? .45 : 1);
  }
  function animDrops(dt) {
    for (const d of drops) {
      if (!d.on) continue;
      d.life -= dt;
      if (d.o.position.y > d.floor) { d.v.y -= (d.flake ? 1.2 : 9.8) * dt; if (d.flake) d.v.y = Math.max(d.v.y, -.35); d.o.position.addScaledVector(d.v, dt); }
      else { d.o.position.y = d.floor; d.v.set(0, 0, 0); }
      if (d.life <= 0) { d.on = false; d.o.visible = false; }
    }
  }

  /* ================= الإيدين في كل شغلانة ================= */
  let dripT = 0;
  function hands(dt, t, cs) {
    dripT -= dt;
    const live = new Set(), live2 = new Set();
    for (const c of cs) {
      const m = c.mode;
      // الأكل والشرب من التلاجة: الحاجة في الإيد اليمين وبتروح للبُق مع حركة الأكل
      if ((m === 'eat' || m === 'drink') && near(c, I('fridge'), 1.6) && c.model) {
        // الأول بيفتح التلاجة وبيمد إيده ياخد الحاجة، وبعدين الباب بيتقفل وهو بياكل
        if (c._frT < 1.5 && canIK(c) && frame(c)) { const u = c._frT / 1.5, k = sm(Math.min(1, u * 2.2)) * (1 - sm(Math.max(0, u * 2.6 - 1.6))); front(_b, .3 + .27 * k, -.12, .4 - .05 * k); grab(c, 'R', _b, [1, .1, .1], [0, .6, .4], -.5, .3); if (u > .55) { const o = hold(c, m === 'eat' ? 'sandwich' : 'juice'); live.add(c); inPalm(c, 'R', o, _b); o.quaternion.copy(yawQ(c)); } continue; }
        const o = hold(c, m === 'eat' ? 'sandwich' : 'juice'); live.add(c);
        const hb = wpos(c, 'Bip01_R_Hand', _a);
        if (hb) { frame(c); hand(c, 'R', null, null, m === 'eat' ? .45 : .7); inPalm(c, 'R', o, hb); o.quaternion.copy(yawQ(c)); }
        continue;
      }
      if (!canIK(c) || !frame(c)) continue;
      // المواعين: طبق في الشمال فوق الحوض والإسفنجة بتلف عليه
      if (m === 'dishes' && near(c, I('ksink'), 1.3)) {
        front(_a, .5, .1, .56); c.armIK('L', _a, pole('L'));
        front(_b, .5, -.03, .53).add(_t.set(Math.cos(t * 7) * .04, Math.sin(t * 9) * .015, 0).applyQuaternion(yawQ(c)));
        c.armIK('R', _b, pole('R'));
        hand(c, 'L', [.75, -.5, .15], [-.5, -.5, .7], .3); hand(c, 'R', [.8, .5, -.2], [.35, .3, -1], .3);
        const p = hold2(c, 'plate'); live2.add(c); inPalm(c, 'L', p, _a).addScaledVector(_up, .02).addScaledVector(_f, .03); p.quaternion.copy(yawQ(c));
        const s = hold(c, 'sponge'); live.add(c); inPalm(c, 'R', s, _b); s.quaternion.copy(yawQ(c));
        continue;
      }
      // سقي الزرع: الرشاشة في اليمين مايلة والمية نازلة
      if (m === 'water') {
        const tilt = .55 + Math.sin(t * 1.5) * .08;
        front(_b, .38, -.16, .55); c.armIK('R', _b, pole('R'));
        hand(c, 'R', [1, .1, -.25], [0, 1, 0], 1);
        const o = hold(c, 'can'); live.add(c); o.quaternion.copy(yawQ(c, tilt)); inPalm(c, 'R', o, _b).sub(_t.set(0, .115, -.04).applyQuaternion(o.quaternion));
        if (dripT <= 0) { const sp = o.localToWorld(_t.copy(o.userData.spout)); drip(sp, _a.copy(_f).multiplyScalar(.4).add(_t.set((Math.random() - .5) * .1, -.2, 0)), waterM, .05, 1); }
        continue;
      }
      // الغسالة: قاعد قدامها والهدوم في إيده بتدخل الباب
      if (m === 'laundry' && near(c, I('washer'), 1.4)) {
        const it = I('washer'); it.obj.updateMatrixWorld(); const door = it.obj.localToWorld(_a.set(0, .45, .32));
        const k = (Math.sin(t * 2.2) + 1) / 2;
        _b.copy(_n).addScaledVector(_f, .3).add(_t.set(0, -.45, 0)).lerp(door, .35 + k * .5);
        // (كانت الإيد الشمال بتروح لمكان غلط ورا ضهره لأن نفس النقطة كانت بتتكتب عليها قبل ما الدراع يتحرك)
        c.armIK('L', _q1.copy(_b).addScaledVector(_l, .1), pole('L', -.2)); c.armIK('R', _a.copy(_b).addScaledVector(_l, -.1), pole('R', -.2));
        hand(c, 'L', [1, -.35, 0], [0, -.7, .7], .35); hand(c, 'R', [1, .35, 0], [0, .7, .7], .35);
        const o = hold(c, 'clothes'); live.add(c); o.position.copy(_b).addScaledVector(_f, .08).add(_t.set(0, .01, 0)); o.quaternion.copy(yawQ(c));
        continue;
      }
      // الشواية: ماشة في اليمين بتقلب
      if (m === 'bbq') {
        const k = Math.max(0, Math.sin(t * 3)); front(_b, .45, -.1, .62 - k * .06); c.armIK('R', _b, pole('R'));
        hand(c, 'R', [1, .15, -.3], [0, 1, -.2], .95);
        const o = hold(c, 'tongs'); live.add(c); inPalm(c, 'R', o, _b); o.quaternion.copy(yawQ(c, .35 + k * .3));
        continue;
      }
      // الوش: الإيدين تحت المية وبعدين على الوش
      if (m === 'wash' && near(c, I('bsink'), 1.2)) {
        const ph = (t % 2.4) / 2.4, k = ph < .4 ? 0 : ph < .55 ? sm((ph - .4) / .15) : ph < .85 ? 1 : 1 - sm((ph - .85) / .15);
        const hd = wpos(c, 'Bip01_Head', _a);
        for (const s of ['L', 'R']) {
          const sd = s === 'L' ? 1 : -1;
          front(_b, .4, sd * .06, .62);
          // كل كف على خدّه والصوابع لفوق (مش الإيدين مقصوصين على الوش)، وهو موطي حبة على الحوض
          if (hd) _b.lerp(_t.copy(hd).addScaledVector(_f, .13).addScaledVector(_l, sd * .075).add(_q1.set(0, -.04, 0)), k);
          grab(c, s, _b, [.55 - .5 * k, -sd * (.35 - .1 * k), k], [-.9 * k, -sd * .4, 1 - k], -.9, .22);
        }
        continue;
      }
      // أكل السمك: واقف ورافع إيده فوق الحوض وبيرش بصوابعه
      if (m === 'sprinkle' && near(c, I('aquarium'), 1.4)) {
        const it = I('aquarium');
        _b.set(it.x, 1.52, it.z).lerp(_t.copy(_n).setY(1.52), .1); { const sh = wpos(c, 'Bip01_R_UpperArm', _q1); if (sh && sh.distanceTo(_b) > .5) _b.sub(sh).setLength(.5).add(sh); } _b.add(_t.set(Math.sin(t * 14) * .01, Math.sin(t * 3) * .02, 0));
        c.armIK('R', _b, pole('R', -.2));
        hand(c, 'R', [1, .2, -.3], [.1, .6, -.8], .8);
        const o = hold(c, 'flakes'); live.add(c); inPalm(c, 'R', o, _b); o.quaternion.copy(yawQ(c, 2.2));
        if (dripT <= 0) drip(_a.copy(o.position).addScaledVector(_f, .05).add(_t.set(0, -.05, 0)), _t.set((Math.random() - .5) * .08, -.1, (Math.random() - .5) * .08), flakeM, 1.345, 1.6);
        continue;
      }
      // التنضيف على الأرض: فوطة في الإيد اليمين بتمسح بدواير، والشمال ساند على ركبته
      if (m === 'clean') {
        const a = t * 6; _b.copy(c.pos).addScaledVector(_f, .5 + Math.cos(a) * .06).addScaledVector(_l, -.1 + Math.sin(a) * .09); _b.y = (c.pos.y || 0) + .035;
        grab(c, 'R', _b, [1, .15, -.35], [-.3, 0, -1], .3, .12);
        const o = hold(c, 'cloth'); live.add(c); inPalm(c, 'R', o, _b); o.position.y = Math.min(o.position.y, (c.pos.y || 0) + .02); o.quaternion.copy(yawQ(c));
        continue;
      }
      // الهدية: الإيدين على الغطا من الجنبين وبعدين بترفعه
      if (m === 'open' && near(c, I('gift'), 1.5) && I('gift').obj.visible) {
        const g = I('gift').obj, k = gift ? gift.k : 0, up = sm(Math.max(0, Math.min(1, (k - .2) / .3)));
        g.updateMatrixWorld(); g.getWorldPosition(_a);
        const dz = Math.hypot(_a.x - c.pos.x, _a.z - c.pos.z);
        for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1; _b.copy(c.pos).addScaledVector(_f, dz - .3).addScaledVector(_l, sg * (.2 + up * .1)); _b.y = _a.y + .5 + up * .2; if (k > .75) { _b.y = _a.y + .5; } grab(c, s, _b, [1, -sg * .3, .1], [.1, -sg * 1, -.1], -.4, .25); }
        continue;
      }
      // النافورة: بيرمي العملة بإيده
      if (m === 'wish') {
        c._wsh = (c._wsh || 0) + dt; const w = c._wsh, k = w < .5 ? sm(w / .5) * -.6 : w < .8 ? -.6 + sm((w - .5) / .3) * 1.6 : Math.max(0, 1 - (w - .8) * 1.2);
        front(_b, .3 + k * .16, -.16, .5 - Math.max(0, k) * .34); c.armIK('R', _b, pole('R')); hand(c, 'R', [1, .1, .35 + k * .3], [.1, .25, 1], w < .72 ? .5 : .05);
        const coin = hold(c, 'coin'); live.add(c);
        if (w < .74) { inPalm(c, 'R', coin, _b); c._wc = coin.position.clone(); }
        else { const u = (w - .74) / .75; coin.visible = u < 1; coin.position.copy(c._wc).addScaledVector(_f, u * 1.05); coin.position.y += u * .75 - u * u * 1.55; coin.rotation.x += dt * 18; if (u >= 1 && !c._wd) { c._wd = 1; for (let i = 0; i < 7; i++) drip(coin.position, _t.set((Math.random() - .5) * .8, 1 + Math.random() * .7, (Math.random() - .5) * .8), waterM, .2, .6); sfx('splash', { vol: .5, at: { x: coin.position.x, z: coin.position.z } }); } }
        continue;
      } else if (c._wsh) { c._wsh = 0; c._wd = 0; }
      // الجيتار: الشمال على الرقبة واليمين بتعزف على الأوتار
      if (m === 'guitar' && c.heldGuitar) {
        const g = c.heldGuitar; g.updateWorldMatrix(true, false);

        // الشمال ماسك رقبة الجيتار والصوابع على الأوتار، واليمين صوابعه نازلة على الأوتار
        grab(c, 'L', g.localToWorld(_a.set(0, .92, -.02)), [.45, -.55, .7], [-.2, -.6, -.6], -.7, .8);
        grab(c, 'R', g.localToWorld(_b.set(.03, .4 + Math.sin(t * 9) * .03, .1)), [.05, .8, -.6], [-1, .1, 0], .3, .4);
        continue;
      }
    }
    if (dripT <= 0) dripT = .09;
    for (const [c] of held) if (!live.has(c)) hold(c, null);
    for (const [c] of held2) if (!live2.has(c)) hold2(c, null);
  }

  /* ================= مية الحنفية في الحمام ================= */
  let stream = null;
  let kstream = null;
  function faucet(cs) {
    // حنفية المطبخ بتنزل مية وانت بتغسل المواعين
    const ks = I('ksink');
    if (ks && ks.obj) {
      if (!kstream) { kstream = new THREE.Mesh(new THREE.CylinderGeometry(.008, .012, .26, 8), M('#bfe8ff', { transparent: true, opacity: .55, roughness: .05 })); kstream.castShadow = false; kstream.position.set(0, 1.05, -.02); ks.obj.add(kstream); }
      kstream.visible = cs.some(c => c.mode === 'dishes' && near(c, ks, 1.3));
      if (kstream.visible) kstream.scale.x = kstream.scale.z = .85 + Math.random() * .3;
    }
    const it = I('bsink'); if (!it || !it.obj) return;
    if (!stream) {
      stream = new THREE.Mesh(new THREE.CylinderGeometry(.007, .01, .17, 8), M('#bfe8ff', { transparent: true, opacity: .6, roughness: .05 }));
      stream.position.set(0, .885, -.1); stream.castShadow = false; it.obj.add(stream);
    }
    stream.visible = cs.some(c => c.mode === 'wash' && near(c, it, 1.2));
    if (stream.visible) stream.scale.x = stream.scale.z = .9 + Math.random() * .25;
  }

  /* ================= كراسي السفرة ================= */
  const chairs = [];
  function tableChairs(dt, cs) {
    const T = I('table'); if (!T || !T.obj) return;
    if (!chairs.length) T.obj.children.forEach(o => { if (o.isGroup && Math.abs(Math.abs(o.position.z) - .72) < .01) chairs.push({ o, a: 'z', z: o.position.z, k: 0, sat: false }); else if (o.userData.end) chairs.push({ o, a: 'x', z: o.position.x, k: 0, sat: false }); });
    if (ctx.hsOn && ctx.hsOn()) return;
    T.obj.updateMatrixWorld();
    for (const ch of chairs) {
      const w = ch.o.getWorldPosition(_a);
      const sat = cs.some(c => c.pose && Math.hypot(c.pos.x - w.x, c.pos.z - w.z) < (c._ease ? .5 : .36));
      // داخل يقعد (رايح مكان الكرسي) أو لسه قايم: الكرسي بيتشد لبرّه
      const coming = !sat && cs.some(c => c.mode === 'walk' && c.path && c.path.length && (() => { const e = c.path[c.path.length - 1]; const d = Math.hypot(e.x - w.x, e.y - w.z); return d < .85 && Math.hypot(c.pos.x - w.x, c.pos.z - w.z) < 1.6; })());
      if (ch.sat && !sat) ch.left = performance.now();
      ch.sat = sat;
      const sinking = sat && cs.some(c => c.pose && c._ease && c._ease.sit && c._ease.k > .42 && Math.hypot(c.pos.x - w.x, c.pos.z - w.z) < .5);   // لسه بينزل: الكرسي مستنيه لبرّه (نسخة 151)
      const out = coming || sinking || (!sat && performance.now() - (ch.left || 0) < 900);
      const was = ch.k;
      ch.k += Math.max(-dt * 2.2, Math.min(dt * 2.6, (out ? 1 : 0) - ch.k));
      if (was < .05 && ch.k >= .05) sfx('drawer', { at: { x: w.x, z: w.z }, vol: .25 });
      if (was !== ch.k || Math.abs(ch.o.position[ch.a] - ch.z) > .001 && ch.k === 0) ch.o.position[ch.a] = ch.z + Math.sign(ch.z) * sm(ch.k) * .32;
    }
  }

  /* ================= الهدية ================= */
  let gift = null;
  function giftAnim(dt, cs) {
    const it = I('gift'); if (!it || !it.obj) return;
    const g = it.obj;
    if (!gift) {
      const kids = g.children.slice();
      const glow = new THREE.Mesh(new THREE.OctahedronGeometry(.09), M('#ffd54a', { emissive: '#ffb300', emissiveIntensity: .9, metalness: .6, roughness: .2 }));
      glow.position.set(0, .3, 0); glow.visible = false; g.add(glow);
      gift = { kids, base: kids.map(o => ({ p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() })), k: 0, glow, vis: g.visible };
    }
    if (g.visible && !gift.vis) reset();
    gift.vis = g.visible;
    if (!g.visible) return;
    const opening = cs.some(c => c.mode === 'open' && near(c, it, 1.3));
    if (!opening && gift.k === 0) return;
    if (opening) gift.k = Math.min(1, gift.k + dt / 1.3);
    const k = gift.k, [, lid, rv, rh, b1, b2] = gift.kids, B = gift.base;
    const untie = sm(Math.min(1, k / .3));
    [rv, rh].forEach((o, i) => { if (!o) return; const b = B[i + 2]; o.scale.set(b.s.x, b.s.y * (1 - untie), b.s.z); o.position.y = b.p.y + (1 - (1 - untie)) * .28; o.visible = untie < .98; });
    [b1, b2].forEach((o, i) => { if (!o) return; const b = B[i + 4]; o.position.set(b.p.x + (i ? 1 : -1) * untie * .25, b.p.y + untie * .4, b.p.z); o.rotation.z = b.r.z + untie * 3; o.visible = untie < .95; });
    const off = sm(Math.max(0, Math.min(1, (k - .25) / .45)));
    if (lid) { const b = B[1]; lid.position.set(b.p.x + off * .5, b.p.y + Math.sin(off * Math.PI) * .35 - off * .45, b.p.z + off * .15); lid.rotation.set(b.r.x, b.r.y, b.r.z - off * 1.2); }
    const pop = Math.max(0, (k - .55) / .45);
    gift.glow.visible = pop > 0; gift.glow.position.y = .3 + sm(Math.min(1, pop)) * .45; gift.glow.rotation.y += dt * 4; gift.glow.scale.setScalar(.6 + pop * .6);
  }
  function reset() {
    if (!gift) return;
    gift.kids.forEach((o, i) => { const b = gift.base[i]; o.position.copy(b.p); o.rotation.copy(b.r); o.scale.copy(b.s); o.visible = true; });
    gift.glow.visible = false; gift.k = 0;
  }

  /* ================= النوم على الكنبة ================= */
  const naps = new Map(); // char -> {pillow, shoes, shoe}
  const pillowM = M('#f3efe6', { roughness: .95 }), sockC = new THREE.Color('#3b4a66');
  function makeShoes(col) {
    const g = new THREE.Group(), up = M(col, { roughness: .6 }), sole = M('#f1f1ef', { roughness: .7 });
    [-1, 1].forEach(s => {
      const sh = new THREE.Group(); sh.position.set(s * .07, 0, s * .03); sh.rotation.y = s * .15;
      const u = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), up); u.scale.set(.72, .55, 1.85); u.position.set(0, .045, .01); sh.add(u);
      const so = new THREE.Mesh(new THREE.BoxGeometry(.1, .02, .26), sole); so.position.y = .01; sh.add(so);
      sh.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(sh);
    });
    return g;
  }
  function napping(dt, cs) {
    const list = new Set(cs.filter(c => c.mode === 'nap' && c.model && !c._nap));
    for (const [c, n] of naps) if (!list.has(c)) {
      scene.remove(n.pillow); scene.remove(n.shoes);
      const U = c.rbU || c.realU; if (U && U.uShoe && n.shoe) U.uShoe.value.copy(n.shoe);
      naps.delete(c);
    }
    const sofa = I('sofa');
    for (const c of list) {
      let n = naps.get(c);
      const U = c.rbU || c.realU;
      if (!n) {
        const pillow = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 10), pillowM); pillow.scale.set(.95, .32, .62); pillow.castShadow = true; pillow.receiveShadow = true; scene.add(pillow);
        const shoe = U && U.uShoe ? U.uShoe.value.clone() : new THREE.Color('#2e2f33');
        const hx = shoe.getHexString(), shoes = makeShoes(hx === 'ffffff' ? '#3d4148' : '#' + hx); scene.add(shoes);
        n = { pillow, shoes, shoe }; naps.set(c, n);
      }
      // شراب بدل الكوتشي، والكوتشي على الأرض جنب الكنبة
      if (U && U.uShoe && !U.uShoe.value.equals(sockC)) U.uShoe.value.copy(sockC);
      const hd = wpos(c, 'Bip01_Head', _a), pv = wpos(c, 'Bip01_Pelvis', _b);
      if (hd && pv) {
        const ax = _t.subVectors(hd, pv).setY(0).normalize();
        n.pillow.position.set(hd.x + ax.x * .02, hd.y - .115, hd.z + ax.z * .02);
        n.pillow.rotation.y = Math.atan2(ax.x, ax.z) + Math.PI / 2;
        const ft = wpos(c, 'Bip01_R_Foot', new THREE.Vector3());
        if (ft && sofa) { const fr = new THREE.Vector3(Math.sin(sofa.ry), 0, Math.cos(sofa.ry)); n.shoes.position.set(ft.x + fr.x * .6, 0, ft.z + fr.z * .6); n.shoes.rotation.y = sofa.ry + .3; }
      }
      if (!c.rb || !c.armIK) continue;
      // دراعات مرتاحة على البطن، وركبة متنية
      const sp = wpos(c, 'Bip01_Spine1', new THREE.Vector3()), pl = pv && pv.clone();
      if (sp && pl) {
        const belly = sp.clone().lerp(pl, .35).add(new THREE.Vector3(0, .13, 0));
        const side = new THREE.Vector3().crossVectors(_up, _t.subVectors(sp, pl).setY(0).normalize());
        const upB = new THREE.Vector3().subVectors(sp, pl).setY(0).normalize();
        // الكفين مفرودين على وش البطن نفسه، كل واحدة في مكان
        for (const [s, sg, part, at, up] of [['L', 1, 'Spine', .95, .55], ['R', -1, 'Spine', .5, .55]]) {
          const dir = new THREE.Vector3(0, 1, 0).addScaledVector(side, sg * .18).normalize(), P = c.surface && c.surface(part, at, dir, new THREE.Vector3(), .035), pole = new THREE.Vector3(0, up, 0).addScaledVector(side, sg).normalize();
          if (P) c.grab(s, P, side.clone().multiplyScalar(-sg).addScaledVector(upB, -.3), dir.negate(), pole, .18);
          else c.armIK(s, belly.clone().addScaledVector(side, sg * .1).add(new THREE.Vector3(0, .04, 0)), pole);
        }
        if (c.legIK) {
          // مكان القدم محسوب من الحوض مش من مكانها اللي فات، عشان متزحفش كل لقطة لحد ما تلزق في الحوض (نسخة 172)
          c.legIK('R', pl.clone().addScaledVector(upB, -.6).addScaledVector(side, -.1).add(new THREE.Vector3(0, -.03, 0)), new THREE.Vector3(0, 1, 0).addScaledVector(side, -.12).normalize());
        }
      }
    }
  }

  function update(dt, t) {
    const cs = chars();
    try { appliances(dt, cs); } catch (e) { console.warn('real app', e); }
    try { hands(dt, t, cs); } catch (e) { console.warn('real hands', e); }
    try { faucet(cs); } catch (e) { }
    try { tableChairs(dt, cs); } catch (e) { console.warn('real chairs', e); }
    try { giftAnim(dt, cs); } catch (e) { console.warn('real gift', e); }
    try { napping(dt, cs); } catch (e) { console.warn('real nap', e); }
    animDrops(dt);
  }
  const dbg = () => ({ app: Object.fromEntries(APP.map(a => [a.id, +a.k.toFixed(2)])), held: [...held].map(([c, h]) => h.kind), held2: [...held2].map(([c, h]) => h.kind), chairs: chairs.map(c => +c.k.toFixed(2)), gift: gift && +gift.k.toFixed(2), stream: !!(stream && stream.visible), naps: naps.size, drops: drops.filter(d => d.on).length });
  return { update, pulse, dbg, leaves, resetGift: reset };
}
