// 🏖️ حركات الخروجات (نسخة 151): الآيس كريم والفشار وغزل البنات في الإيد فعلًا، قلعة الرمل بتتبني بالإيدين،
// كراسي المطعم بتتشد لبرّه وانت بتقعد، والأكل اللي طلبته بينزل قدامك وبتاكله بالشوكة.
import * as THREE from 'three';

const TREAT = { b_ice: 'ice', b_corn: 'corn', b_fres: 'fres', c_pop: 'pop', f_candy: 'candy' };
const EAT_T = 26000;
export function initOuting(ctx) {
  const { scene } = ctx;
  const V = () => new THREE.Vector3(), M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
  const sm = k => k * k * (3 - 2 * k), clamp = k => Math.max(0, Math.min(1, k));
  const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const props = new Map();   // الشخصية -> { k, g }

  function make(k) {
    const g = new THREE.Group();
    if (k === 'ice') {
      const c = add(g, new THREE.ConeGeometry(.026, .11, 14), M('#d79a55')); c.rotation.x = Math.PI; c.position.y = -.01;
      g.userData.eat = [add(g, new THREE.SphereGeometry(.034, 16, 12), M('#ff9ab8', { roughness: .5 }), 0, .065), add(g, new THREE.SphereGeometry(.03, 16, 12), M('#fff3d6', { roughness: .5 }), .004, .11)];
      g.userData.top = .13;
    } else if (k === 'corn') {
      const c = add(g, new THREE.CylinderGeometry(.021, .027, .17, 14), M('#e9b93a')); c.position.y = .06; g.userData.eat = []; g.userData.rows = []; const K = new THREE.SphereGeometry(.0068, 6, 5), a = M('#f4cd55'), b = M('#a86a22');
      for (let y = 0; y < 13; y++) { const R = new THREE.Group(); for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283 + (y % 2) * .26, r = .0245 - .0004 * y; add(R, K, (i * 7 + y * 5) % 11 < 3 ? b : a, Math.cos(q) * r, -.015 + y * .0118, Math.sin(q) * r); } g.add(R); g.userData.rows.push(R); }
      for (let i = 0; i < 4; i++) { const l = add(g, new THREE.ConeGeometry(.016, .12, 5), M('#9db45a', { side: THREE.DoubleSide })); l.position.set(Math.cos(i * 1.57) * .018, -.06, Math.sin(i * 1.57) * .018); l.rotation.set(Math.sin(i * 1.57) * .3 + Math.PI, 0, -Math.cos(i * 1.57) * .3); } g.userData.top = .1;
    } else if (k === 'fres') {
      const w = M('#e7bf7a', { roughness: .9 }), n = M('#8a5a2c'); g.userData.eat = []; g.userData.rows = []; for (let i = 0; i < 18; i++) { const R = new THREE.Group(), y0 = .13 - i * .0073, h = Math.sqrt(Math.max(.0004, .066 ** 2 - (y0 - .066) ** 2)); for (const z of [-.008, .008]) add(R, new THREE.BoxGeometry(h * 2, .0074, .004), w, 0, y0, z); add(R, new THREE.BoxGeometry(h * 1.9, .0074, .011), n, 0, y0, 0); g.add(R); g.userData.rows.push(R); } g.userData.top = .12;
    } else if (k === 'candy') {
      add(g, new THREE.CylinderGeometry(.004, .004, .3, 6), M('#f3e3c3'), 0, .04);
      const p = M('#ff9fd0', { roughness: 1, emissive: '#5a1f3c', emissiveIntensity: .25 }), h = new THREE.Group(); h.position.y = .25; g.add(h);
      [[0, 0, 0, .085], [.045, .03, .01, .06], [-.045, .02, .015, .06], [.01, .06, -.02, .06], [0, -.04, .02, .06], [.0, .01, -.05, .06]].forEach(([x, y, z, r]) => add(h, new THREE.SphereGeometry(r, 12, 10), p, x, y, z));
      g.userData.eat = [h]; g.userData.top = .3;
    } else if (k === 'pop') {
      const b = add(g, new THREE.CylinderGeometry(.07, .052, .15, 16, 1, true), M('#e23b3b', { side: THREE.DoubleSide }));
      for (let i = 0; i < 8; i++) { const s = add(g, new THREE.PlaneGeometry(.02, .15), M('#fff')); const a = i * Math.PI / 4; s.position.set(Math.sin(a) * .0625, 0, Math.cos(a) * .0625); s.rotation.set(-.12, a, 0, 'YXZ'); }
      const w = M('#fff6d2', { roughness: .9 }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .013 * Math.sqrt(i); add(g, new THREE.IcosahedronGeometry(.017, 0), w, Math.cos(a) * r, .078 + (i % 3) * .006, Math.sin(a) * r); }
      g.userData.pc = new THREE.Mesh(new THREE.IcosahedronGeometry(.014, 0), w);
    }
    return g;
  }
  const frame = c => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); return { f: V().set(s, 0, k), l: V().set(k, 0, -s) }; };
  const bone = (c, n) => c.model.getObjectByName('Bip01_' + n);
  const bp = (c, n) => bone(c, n).getWorldPosition(V());
  const mouth = (c, f) => { const h = bp(c, 'Head').addScaledVector(f, .115); h.y += .015; return h; };
  const UP = V().set(0, 1, 0), DN = V().set(0, -1, 0);
  const drop = c => { const p = props.get(c); if (p) { p.g.parent && p.g.parent.remove(p.g); p.g.userData.pc && p.g.userData.pc.parent && p.g.userData.pc.parent.remove(p.g.userData.pc); props.delete(c); } };

  function treat(c, k, dt) {
    let p = props.get(c); if (!p || p.k !== k) { drop(c); p = { k, g: make(k), t: 0 }; props.set(c, p); }
    p.t += dt; const t = p.t - (c === ctx.me() ? 1.15 : .3);   // الأول بيدفع
    if (t < 0) return; if (!p.g.parent) scene.add(p.g);
    const { f, l } = frame(c), on = sm(clamp(t / .45)), m = mouth(c, f);
    const cyc = (t % 1.7) / 1.7, bite = sm(clamp(cyc < .5 ? (cyc - .12) / .26 : (.9 - cyc) / .26));
    if (k === 'pop') {
      // العلبة في الشمال، واليمين بتاخد فشاراية وتوديها البُق
      const C = bp(c, 'Neck').addScaledVector(f, .27).addScaledVector(l, .07); C.y -= .3;
      const LP = C.clone().addScaledVector(l, .058); LP.y -= .01;
      c.grab('L', bp(c, 'L_Hand').lerp(LP, on), f.clone().addScaledVector(l, -.55), l.clone().negate(), l.clone().multiplyScalar(.7).add(DN), .35);
      p.g.position.copy(C); p.g.rotation.set(0, c.yaw, 0);
      const top = C.clone().addScaledVector(l, -.015); top.y += .12; const R = top.lerp(m.clone().addScaledVector(l, -.02), bite);
      c.grab('R', bp(c, 'R_Hand').lerp(R, on), DN.clone().lerp(f.clone().negate().addScaledVector(l, .8), bite), l.clone().addScaledVector(f, -.3).addScaledVector(DN, bite), l.clone().multiplyScalar(-.8).add(DN), .75);
      const pc = p.g.userData.pc; if (!pc.parent) scene.add(pc); pc.visible = cyc > .1 && cyc < .5; if (pc.visible) { c.palm('R', pc.position); const d = bp(c, 'R_Finger1'); pc.position.lerp(d, .7); }
      return;
    }
    // في اليمين قدام الصدر، وكل شوية بيرفعها ياكل منها
    const rest = bp(c, 'Neck').addScaledVector(f, .3).addScaledVector(l, -.1); rest.y -= .22;
    const at = m.clone().addScaledVector(f, k === 'candy' ? .075 : .035); at.y -= p.g.userData.top * (k === 'candy' ? .8 : .8);
    const P = rest.lerp(at, bite * .98);
    c.grab('R', bp(c, 'R_Hand').lerp(P, on), f.clone().multiplyScalar(.5).addScaledVector(l, .85), l.clone().multiplyScalar(.6).addScaledVector(f, -.5), l.clone().multiplyScalar(-.75).add(DN), .85);
    if (!c.palm('R', p.g.position)) p.g.position.copy(P);
    p.g.rotation.set(0, c.yaw, 0); if (bite > .6) c.lean('Bip01_Head', f, .1 * (bite - .6) / .4);
    if (p.g.userData.rows) { const R = p.g.userData.rows, cut = Math.floor(clamp((t - .7) / 3.6) * R.length * .75); R.forEach((r, i) => (r.visible = k === 'corn' ? R.length - 1 - i >= cut : i >= cut)); return; }
    const n = 1 - .6 * clamp((t - .6) / 3.6); p.g.userData.eat.forEach((o, i) => { o.scale.setScalar(p.g.userData.eat.length > 1 ? (i ? Math.max(.001, 1 - 1.4 * clamp((t - .6) / 2.4)) : Math.min(1, n + .25)) : n); });
  }

  // قلعة الرمل: الإيدين بيطبطبوا على الرمل من الجنبين
  function castle(c, it) {
    const { f, l } = frame(c), K = it.obj ? it.obj.scale.x : .3, t = c.t || 0, C = V().set(it.x, 0, it.z), d = Math.hypot(C.x - c.pos.x, C.z - c.pos.z);
    c.lean('Bip01_Spine1', f, .1); c.root.updateMatrixWorld(true);
    for (const s of ['L', 'R']) {
      const sg = s === 'L' ? 1 : -1, pat = Math.max(0, Math.sin(t * 5 + (sg > 0 ? 0 : Math.PI)));
      const P = c.pos.clone().addScaledVector(f, Math.min(.62, Math.max(.5, d - .5 * K))).addScaledVector(l, sg * (.13 + pat * .06)); P.y = .1 + pat * .1;
      c.grab(s, P, f.clone().add(V().set(0, -.45, 0)).addScaledVector(l, -sg * .2), l.clone().multiplyScalar(-sg * .7).add(DN), l.clone().multiplyScalar(sg * .8).add(UP.clone().multiplyScalar(.1)), .1);
    }
  }

  /* ---------------- المطعم ---------------- */
  const FOODS = [
    g => { const b = add(g, new THREE.SphereGeometry(.1, 18, 10, 0, 7, 0, Math.PI / 2), M('#8a5a2c')); b.scale.y = .5; for (let i = 0; i < 12; i++) add(g, new THREE.CylinderGeometry(.006, .006, .03, 5), M(i % 3 ? '#e6c98a' : '#c8371f'), Math.cos(i * 2.4) * .015 * Math.sqrt(i), .05, Math.sin(i * 2.4) * .015 * Math.sqrt(i)).rotation.set(i, 0, i * 2); },
    g => { add(g, new THREE.CylinderGeometry(.115, .115, .014, 24), M('#d79a4e'), 0, .007); add(g, new THREE.CylinderGeometry(.1, .1, .006, 24), M('#e8b53d'), 0, .017); for (let i = 0; i < 7; i++) add(g, new THREE.CylinderGeometry(.016, .016, .006, 10), M('#b52a1c'), Math.cos(i * 2.4) * .028 * Math.sqrt(i), .022, Math.sin(i * 2.4) * .028 * Math.sqrt(i)); },
    g => { const B = M('#c98138'); add(g, new THREE.CylinderGeometry(.055, .05, .022, 18), B, 0, .011); add(g, new THREE.CylinderGeometry(.058, .058, .016, 18), M('#5a2f1a'), 0, .03); add(g, new THREE.CylinderGeometry(.062, .062, .006, 18), M('#6fae3a'), 0, .041); const t = add(g, new THREE.SphereGeometry(.057, 18, 10, 0, 7, 0, Math.PI / 2), B, 0, .044); t.scale.y = .7; },
    g => { [0, 1, 2].forEach(i => add(g, new THREE.CylinderGeometry(.115 - i * .004, .115, .01, 24), M(i % 2 ? '#e3b063' : '#c98f40'), 0, .006 + i * .01)); },
    g => { const r = add(g, new THREE.CylinderGeometry(.03, .03, .2, 14), M('#e0bd86'), 0, .03); r.rotation.z = Math.PI / 2; add(g, new THREE.CylinderGeometry(.024, .024, .204, 12), M('#7a3f22'), 0, .032).rotation.z = Math.PI / 2; },
  ];
  const meals = new Map();   // الشخصية -> { i, t0, g, food, fork }
  function order(c, i, o) { clearMeal(c); meals.set(c, { i, o, t0: performance.now() }); }   // o: طبق المطعم الجديد (js/rest.js)
  function clearMeal(c) { const m = meals.get(c); if (!m) return; if (m.o) { m.o.food.position.copy(m.o.hy); m.o.food.rotation.y = 0; m.o.off && m.o.off(); } else m.g && m.g.parent && m.g.parent.remove(m.g); m.fork && m.fork.parent && m.fork.parent.remove(m.fork); meals.delete(c); }
  function meal(c, m, T) {
    const el = performance.now() - m.t0;
    if (c.mode !== 'dine' || !c.pose) { if (el > 9000 || m.g) clearMeal(c); return; }
    if (c._ease || (el < 2200 && !m.o)) return;
    const { f, l } = frame(c);
    if (!m.g) {
      if (m.o) { m.g = m.o.g; m.food = m.o.food; } else {
      m.g = new THREE.Group(); add(m.g, new THREE.CylinderGeometry(.145, .1, .016, 28), M('#fbfbf8', { roughness: .25 }), 0, .008); m.food = new THREE.Group(); m.food.position.y = .016; m.g.add(m.food); (FOODS[m.i] || FOODS[0])(m.food);
      m.g.position.copy(c.pos).lerp(V().set(T.x, c.pos.y, T.z), .5); m.g.position.y = .79; m.g.rotation.y = c.yaw; scene.add(m.g); m.t1 = performance.now(); }
      const st = M('#cfd4d8', { metalness: .8, roughness: .3 }); m.fork = new THREE.Group(); add(m.fork, new THREE.BoxGeometry(.008, .005, .13), st, 0, 0, .05); add(m.fork, new THREE.BoxGeometry(.02, .004, .02), st, 0, 0, .12); [-.007, 0, .007].forEach(x => add(m.fork, new THREE.BoxGeometry(.003, .003, .035), st, x, 0, .145)); scene.add(m.fork);
    }
    const O = m.o, t = O ? O.time() : (performance.now() - m.t1) / 1000, left = O ? O.left() : 1 - clamp((t - 1) / (EAT_T / 1000)), HO = O ? O.hold() : 0; if (!O) { m.food.scale.setScalar(Math.max(.001, .25 + .75 * left)); m.food.visible = left > .02; }
    if (left <= .02) { if (!m.fork.visible) return; m.fork.position.copy(m.g.position).addScaledVector(l, -.17); m.fork.position.y = .797; m.fork.rotation.set(0, c.yaw, 0); return; }
    const cyc = (t % 2.6) / 2.6, k = sm(clamp(cyc < .5 ? (cyc - .15) / .25 : (.92 - cyc) / .25)) * (1 - HO), mo = mouth(c, f);
    if (O ? O.two : m.i === 2 || m.i === 4) {   // البرجر والشاورما بيتاكلوا بالإيدين الاتنين
      m.fork.visible = false; const on = sm(clamp(t / .6)), P = m.g.position.clone().add(V().set(0, .1, 0)).addScaledVector(f, -.03).lerp(mo.add(V().set(0, -.065, 0)).addScaledVector(f, m.i === 4 ? .12 : .06), k), w = O ? O.w * (.3 + .7 * left) + .004 : (m.i === 2 ? .062 : .036) * m.food.scale.x + .006;
      for (const s of ['L', 'R']) { if (HO > .01 && s === 'L' || O && on < .04) continue; const sg = s === 'L' ? 1 : -1; c.grab(s, bp(c, `${s}_Hand`).lerp(P.clone().addScaledVector(l, sg * w), on), f.clone().multiplyScalar(.8).addScaledVector(l, -sg * .35).add(V().set(0, .3 * k, 0)), l.clone().multiplyScalar(-sg), l.clone().multiplyScalar(sg * .7).add(DN), .45); }
      if (O) { const b = O.hy, q = m.g.worldToLocal(P.clone()); if (!O.wrap) q.y -= .035; m.food.position.copy(b).lerp(q, on); m.food.rotation.y = O.wrap ? .3 * on : 0; return; }
      const lift = on >= 1 ? 1 : 0; m.food.position.copy(m.g.worldToLocal(lift ? P : m.g.position.clone().add(V().set(0, .016, 0)))); if (lift) m.food.position.y -= .03; m.food.rotation.y = lift && m.i === 4 ? Math.PI / 2 : 0; return;
    }
    // طرف الشوكة هو اللي بيوصل للطبق وبعدين للبُق
    const d0 = V().set(0, -.62, 0).addScaledVector(l, .4).addScaledVector(f, .45).normalize(), d1 = f.clone().multiplyScalar(-.75).addScaledVector(l, .62).normalize(), dir = d0.lerp(d1, k).normalize();
    const tip = m.g.position.clone().add(V().set(0, .05, 0)).lerp(mo.add(V().set(0, -.01, 0)), k), H = tip.addScaledVector(dir, -.16);
    c.lean('Bip01_Head', f, .12 * (1 - k)); 
    c.grab('R', bp(c, 'R_Hand').lerp(H, sm(clamp(t / .5))), l.clone().multiplyScalar(.75).addScaledVector(f, .5), V().set(0, -.6, 0).addScaledVector(f, -.5), l.clone().multiplyScalar(-.75).add(DN), .75);
    if (!c.palm('R', m.fork.position)) m.fork.position.copy(H);
    m.fork.lookAt(m.fork.position.clone().add(dir));
  }
  const _w = V();
  function chairs(dt, cs, T) {
    if (!T.chairs) T.chairs = T.obj.children.filter(o => o.isGroup && Math.abs(Math.abs(o.position.z) - .8) < .01).map(o => ({ o, z: o.position.z, k: 0 }));
    for (const ch of T.chairs) {
      ch.o.getWorldPosition(_w);
      const x = _w.x, z = _w.z, sat = cs.find(q => q.c.pose && Math.hypot(q.c.pos.x - x, q.c.pos.z - z) < (q.c._ease ? .55 : .4));
      const coming = !sat && cs.some(q => q.c.mode === 'walk' && q.c.path && q.c.path.length && (() => { const e = q.c.path[q.c.path.length - 1]; return Math.hypot(e.x - x, e.y - z) < .9 && Math.hypot(q.c.pos.x - x, q.c.pos.z - z) < 1.8; })());
      if (ch.sat && !sat) ch.left = performance.now(); ch.sat = !!sat;
      const out = coming || (sat && sat.c._ease && sat.c._ease.sit && sat.c._ease.k > .42) || (!sat && performance.now() - (ch.left || 0) < 950);
      ch.k += Math.max(-dt * 2.2, Math.min(dt * 2.6, (out ? 1 : 0) - ch.k)); ch.o.position.z = ch.z + Math.sign(ch.z) * sm(ch.k) * .3;
    }
  }

  function update(dt) {
    const place = ctx.place(), D = ctx.dests()[place];
    if (place === 'home' || !D) { for (const c of [...props.keys()]) drop(c); for (const c of [...meals.keys()]) clearMeal(c); return; }
    const cs = [...ctx.chars(), ...(D.npcs ? D.npcs().map(c => ({ c })) : [])].filter(q => q.c && q.c.rb && q.c.model && q.c.root.visible && q.c.grab), seen = new Set();
    for (const q of cs) {
      const c = q.c;
      try {
        if (c.mode === 'eat' && TREAT[q.obj]) { seen.add(c); treat(c, TREAT[q.obj], dt); }
        else if (c.mode === 'clean' && q.obj === 'b_castle') castle(c, D.items.b_castle);
        else if (meals.has(c) && D.items.r_table) meal(c, meals.get(c), D.items.r_table);
      } catch (e) { console.warn('outing', e); }
    }
    for (const c of [...props.keys()]) if (!seen.has(c)) drop(c);
    for (const c of [...meals.keys()]) if (!cs.some(q => q.c === c) || !D.items.r_table) clearMeal(c);
    if (D.items.r_table && D.items.r_table.obj) chairs(dt, cs, D.items.r_table);
  }
  return { update, order };
}
