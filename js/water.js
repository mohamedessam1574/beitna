// 🚿 السقي بجد (نسخة 213): رشاشة في إيدك بتميل والمية بتنزل من وشها، والتربة بتغمق مكان ما المية نزلت، والورد الدبلان بيرفع راسه. ولو كترت بتعمل بركة.
import * as THREE from 'three';
import { V, cl, sm, rng, std, enc1, dec1, enc3, dec3, makeDrops, hold } from './chorelib.js?v=264';
import { bendGLB } from './garden.js?v=264';

const FULL = .8, MANY = 1.16, HR = 3600e3;
/* ================= الرشاشة: أصلها عند المقبض، وبوزها ناحية +z ================= */
export function wcan() {
  const g = new THREE.Group(), en = std('#3f9189', .32, .1), dk = std('#2f6f69', .4, .1), br = std('#c9a25a', .32, .75), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const L = [[0, 0], [.074, 0], [.080, .006], [.078, .02], [.075, .10], [.073, .150], [.076, .158], [.070, .165], [.052, .183], [.050, .190], [.0, .190]].map(p => new THREE.Vector2(...p)); add(new THREE.LatheGeometry(L, 28), en, 0, -.262, 0).scale.z = 1.12;
  for (const y of [-.244, -.108]) { const o = add(new THREE.TorusGeometry(.0775, .0035, 6, 28), dk, 0, y, 0); o.rotation.x = Math.PI / 2; o.scale.y = 1.12; } const hole = add(new THREE.CircleGeometry(.036, 18), std('#12302e', .15), 0, -.0715, .008); hole.rotation.x = -Math.PI / 2;
  const tube = (pts, r, m, n = 20) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n, r, 9), m, 0, 0, 0);
  tube([[0, -.235, .06], [0, -.215, .125], [0, -.15, .205], [0, -.075, .275]], .0125, en); tube([[0, -.115, .062], [0, -.118, .12], [0, -.13, .20]], .0035, dk, 8);
  const rs = add(new THREE.CylinderGeometry(.032, .012, .040, 20), br, 0, -.058, .291); rs.rotation.x = .72; const fc = new THREE.Mesh(new THREE.SphereGeometry(.0325, 18, 6, 0, 6.283, 0, .62), br); fc.scale.set(1.68, .6, 1.68); fc.position.set(0, .006, 0); rs.add(fc);
  for (let i = 0; i < 17; i++) { const a = i * 2.4, r = .0066 * Math.sqrt(i); const h = new THREE.Mesh(new THREE.CircleGeometry(.0021, 6), std('#3a2c12', .8)); h.position.set(Math.cos(a) * r, .0262 - r * r * 4, Math.sin(a) * r); h.rotation.x = -Math.PI / 2; rs.add(h); }
  tube([[0, -.085, .052], [0, -.030, .046], [0, -.001, .012], [0, -.003, -.035], [0, -.050, -.090], [0, -.130, -.108], [0, -.190, -.079]], .0085, dk, 30);
  g.userData.rose = V(0, -.040, .312); return g;
}

export function initWater(ctx) {
  const { world, sfx } = ctx, K = { flowers: { n: 0, key: 'wetf', gy: .18, r: .15 }, plant1: { n: 1, key: 'wetp', gy: .3, r: .2 } };
  let id = 'flowers', B = null, can = null, drops = null, fly = null, G = {}, who = null, dn = null, M = { sess: null, clip: 'idle' }, idleT = 0; const last = {}, _a = V(), _b = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const obj = k => world.items[k || id] && world.items[k || id].obj, at = () => ({ x: world.items[id].x + (B ? B.cx : 0), z: world.items[id].z });
  const bed = (k = id) => { const o = obj(k); return k === 'flowers' ? o.userData.bed : o.userData.pot || (o.userData.pot = bendGLB(o)); };
  // عطشان قد إيه من آخر سقية: أول ساعة ريّان، وبعدها بيدبل واحدة واحدة
  const age = k => last[k] ? (ctx.now() - last[k]) / HR : 13, thirst = (k, i) => { const h = age(k), f = k === 'plant1' ? .9 : [1, .45, .85, .7, 1, .35, .9][(i * 3 + Math.floor((last[k] || 0) / 6e4)) % 7]; return h < 1 ? 0 : f * (.42 + .58 * sm((h - 1) / 11)); }, damp = k => cl(1 - age(k), 0, 1) * FULL;
  const ready = k => age(k) >= 1;
  function rest(k, dt) { const o = obj(k), b = o && bed(k); if (!b) return; for (let i = 0; i < b.sp.length; i++) { b.dry[i] += (thirst(k, i) - b.dry[i]) * dt; b.wet[i] += (damp(k) - b.wet[i]) * dt; } b.sync && b.sync(); }
  function idle(dt) { if ((idleT -= dt) > 0) return; idleT = 2; for (const k in K) if (!(B && id === k)) rest(k, idle.on ? .35 : 1); idle.on = 1; }

  function build() {
    const o = obj(); if (!o || !bed(id)) return false; if (!can) { can = wcan(); drops = makeDrops(can, 260, '#e4f4fb', .06, { transparent: true, opacity: .75, emissive: '#8fb0bc', emissiveIntensity: .45 }); fly = butterfly(); }
    if (!G[id]) { G[id] = new THREE.Group(); G[id].userData.mv = G[id].userData.noBatch = 1; o.add(G[id]); G[id].quaternion.setFromAxisAngle(V(0, 1, 0), id === 'flowers' ? 0 : 0); }
    G[id].add(can); G[id].add(drops.mesh); G[id].add(fly); can.visible = false; fly.visible = false; ctx.prep && ctx.prep(G[id]); return true;
  }
  function butterfly() { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(0, -.004); s.bezierCurveTo(.012, -.03, .034, -.026, .026, -.004); s.bezierCurveTo(.05, .004, .046, .04, .022, .034); s.bezierCurveTo(.01, .030, .002, .016, 0, .006); const w = new THREE.ShapeGeometry(s, 5).rotateX(-Math.PI / 2), m = std('#f08a2c', .7, 0, { side: THREE.DoubleSide }); g.w = [1, -1].map(d => { const p = new THREE.Group(), o = new THREE.Mesh(w, m); o.scale.x = d; const e = new THREE.Mesh(w, std('#2b1a12', .8, 0, { side: THREE.DoubleSide })); e.scale.set(d * 1.12, 1, 1.12); e.position.y = -.0006; p.add(o, e); g.add(p); return p; }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(.0022, .024, 3, 6), std('#2b1a12', .8)); b.rotation.x = Math.PI / 2; g.add(b); return g; }

  const Z0 = () => id === 'flowers' ? .73 : .70;
  function begin() {
    if (B) end(); const b = bed(id), P = b.sp.map((p, i) => ({ x: p[0], z: p[1], L: b.wet[i], D: b.dry[i], ok: b.wet[i] >= FULL * .9, over: 0 })); const f = P.find(p => !p.ok) || P[0];
    B = { P, ph: 'go', t: 0, on: 0, k: 0, lv: 1, aim: V(f.x, 0, f.z + .05), as: V(f.x, 0, f.z + .05), cx: id === 'flowers' ? 0 : 0, tx: f.x, err: 0, free: 0, pit: 0, rose: V(), u: 0 }; if (id === 'flowers') B.tx = cl(f.x, -1.25, 1.25); else B.tx = 0; can.visible = true; can.position.set(.12, 1.0, Z0() - .22);
  }
  function end() { if (!B) return; if (B.on) ctx.loopOff('chwat', .2); B = null; can.visible = false; fly.visible = false; drops.clear(); }

  const R = () => K[id].r, gy = () => bed(id).y, ground = p => { const t = (gy() + .03 - p.o.y) / p.d.y; return _b.copy(p.d).multiplyScalar(t).add(p.o); };
  const lim = p => { if (id === 'flowers') { B.aim.set(cl(p.x, -1.4, 1.4), 0, cl(p.z, -.36, .34)); } else B.aim.set(cl(p.x, -.13, .13), 0, cl(p.z, -.05, .17)); };
  function down(p) { if (!B || B.ph !== 'go') return; dn = p; const q = ground(p); lim(q); B.on = 1; B.free = 0; M.sess.sent(1); }
  function move(p) { if (!B || !dn || B.ph !== 'go') return; lim(ground(p)); M.sess.sent(); }
  function up() { if (!B) return; dn = null; if (B.on) { B.on = 0; B.free = 0; M.sess.sent(1); } }
  function finish() {
    B.ph = 'end'; B.t = 0; B.on = 0; dn = null; const dry = B.P.filter(w => !w.ok).length, bad = B.P.filter(w => w.over).length, stars = dry ? 1 : bad === 0 ? 3 : bad === 1 ? 2 : 1, one = id !== 'flowers'; ctx.setShared(K[id].key, { t: ctx.now() }); M.sess.sent(1);
    const r = { stars, head: stars === 3 ? (one ? 'الزرعة فاقت 🪴' : 'الورد فتّح ورفع راسه 🌷') : stars === 2 ? 'الورد شرب 👍' : dry ? 'الرشاشة خلصت 💧' : 'غرّقت الورد شوية 😅', text: dry ? `لسه ${dry} عطشان، متضيّعش المية على الأرض` : bad ? 'أول ما الأرض تغمق كفاية، سيبها' : 'الأرض شربت كفايتها من غير زيادة' }; if (one && stars < 3) r.head = 'الزرعة شربت 👍'; setTimeout(() => M.sess && B && M.sess.done(r), one ? 1500 : 3000);
  }

  function tick(dt, mine) {
    if (!B) return; const b = bed(id), one = id !== 'flowers'; B.t += dt; B.as.lerp(B.aim, Math.min(1, dt * (mine ? 14 : 7))); if (!one) B.as.x = cl(B.as.x, B.cx - .17, B.cx + .17);   // الإيد متسبقش الجسم: بتمشي الأول وبعدين المية توصل
   
    if (B.t < .5 && B.ph === 'go') B.on = 0;
    // الخطوة على الجنب: ماشي مع مكان الرشاشة، ولو سبتها بتروح للي لسه عطشان
    if (mine && !one) { if (B.on) { const d = B.aim.x - B.cx; if (Math.abs(d) > .15) B.tx = cl(B.aim.x - Math.sign(d) * .12, -1.25, 1.25); } else if (B.ph === 'go' && (B.free += dt) > .45) { const w = B.P.filter(q => !q.ok).sort((a, c) => Math.abs(a.x - B.cx) - Math.abs(c.x - B.cx))[0]; if (w && Math.abs(w.x - B.cx) > .16) { const x = cl(w.x, -1.25, 1.25); if (x !== B.tx) { B.tx = x; M.sess.sent(1); } } if (w) B.aim.set(cl(B.cx + (w.x - B.cx) * .5, -1.4, 1.4), 0, w.z + .06); } }
    const v = 1.0; B.cx += cl(B.tx - B.cx, -dt * v, dt * v); B.mv = Math.abs(B.tx - B.cx) > .02;
    // الميل: بتميل واحدة واحدة، والمية بتبدأ بعد نص الميلة
    const pour = B.on && B.lv > 0 ? 1 : 0; B.pit += ((pour ? 1 : 0) - B.pit) * Math.min(1, dt * 7); const wet = B.pit > .55 && B.lv > 0; if (wet !== !!B.w) { B.w = wet; wet ? ctx.loopOn('chwat', 'faucet', { at: at(), far: 9, vol: .55 }) : ctx.loopOff('chwat', .25); }
    if (wet) { B.lv -= dt * (one ? .07 : .036); let hit = 0; B.P.forEach((w, i) => { const d = Math.hypot(w.x - B.as.x, w.z - B.as.z), k = one ? 1 : sm((R() + .05 - d) / .13); if (k <= 0) return; hit = 1; if (!mine) return; const o = w.L; w.L = Math.min(1.35, w.L + dt * (one ? .2 : .62) * k); if (o < FULL * .9 && w.L >= FULL * .9) { w.ok = 1; sfx('pop', { at: at(), vol: .35, rate: 1.2 }); M.sess.buzz(14); M.sess.sent(1); } if (o < MANY && w.L >= MANY) { w.over = 1; M.sess.buzz(40); M.sess.say(one ? 'كفاية، المية هتفيض 💧' : 'كفاية عليها، هتغرق 💧'); M.sess.sent(1); } });
      if (mine) M.sess.sent(); }
    if (B.drink === undefined) B.drink = 0; B.P.forEach((w, i) => { const t = mine ? w.L : (w.S = (w.S ?? w.L) + (w.L - (w.S ?? w.L)) * Math.min(1, dt * 5)); b.wet[i] = t; const k = cl(1 - t / (FULL * .95), 0, 1), tg = w.D * k; b.dry[i] += cl(tg - b.dry[i], -dt * .55, dt * .55); if (mine && w.L > 1 && !wet) w.L -= dt * .05; }); b.sync && b.sync();
    if (mine && B.ph === 'go' && B.t > .6) { if (B.P.every(w => w.ok)) { if (!B.fin) B.fin = B.t; if (!B.on || B.t - B.fin > .5) finish(); } else if (B.lv <= 0) { if ((B.dryT = (B.dryT || 0) + dt) > .8) finish(); } }
    /* مكان الرشاشة: وش الدش وراه المكان اللي المية هتقع فيه */
    const y0 = gy() + (one ? .34 : .56), run = sm(B.pit), fz = B.as.z + .15; _a.set(B.as.x, y0, fz); const gx = one ? .13 : B.cx * .55 + B.as.x * .45 + .13, yaw = Math.PI + cl(Math.atan2(gx - B.as.x, .33), -.5, .55), pit = .06 + run * .62;
    _e.set(pit, yaw, 0, 'YXZ'); can.quaternion.setFromEuler(_e); B.pitch = pit; B.yaw = yaw; const r0 = _b.copy(can.userData.rose).applyQuaternion(can.quaternion), gz = Math.max(.24, fz - r0.z), rx = B.as.x - r0.x; B.h = V(run * rx + (1 - run) * (B.cx + .16), (1 - run) * (gy() + (one ? .62 : .84)) + run * (y0 - r0.y), run * gz + (1 - run) * (Z0() - .30)); if (B.ph === 'end') { B.h.set(B.cx + .22, 1.04, Z0() - .2); } can.position.lerp(B.h, Math.min(1, dt * 12)); can.position.y += Math.sin(performance.now() / 300) * .0012;
    if (wet) { const o = _a.copy(can.userData.rose).applyQuaternion(can.quaternion).add(can.position), f = V(Math.sin(yaw), 0, Math.cos(yaw)), n = Math.min(24, dt * 300); B.u += n; for (; B.u > 0; B.u--) { const s = (Math.random() - .5), q = (Math.random() - .5), sp = .52 + q * .34, z = Math.random() * dt; drops.add(o.x + f.z * s * .05 + f.x * sp * z, o.y + q * .02 - z * (.1 + 5 * z), o.z - f.x * s * .05 + f.z * sp * z, f.x * sp + f.z * s * .55, -.10 + q * .35, f.z * sp - f.x * s * .55, .0024 + Math.random() * .0014, .6, gy() + .012, 0); if (Math.random() < .16) drops.add(B.as.x + s * .15, gy() + .02, B.as.z + q * .13, s * .7, .5 + Math.random() * .35, q * .7, .0028, .22, gy() + .01, 0); } }
    drops.tick(dt);
    can.visible = !(mine && M.away());
    if (B.ph === 'end' && !one) { if (!fly.visible && B.t > .2) { fly.visible = true; } const w = B.P.reduce((a, q) => Math.abs(q.x) < Math.abs(a.x) ? q : a), k = sm(B.t / 2.4), T = performance.now() / 1000; fly.position.set(w.x + 1.5 * (1 - k) + Math.sin(T * 5) * .05 * (1 - k), gy() + b.top[B.P.indexOf(w)] + .012 + (1 - k) * .6 + Math.abs(Math.sin(T * 4)) * .1 * (1 - k), w.z + .02 + .3 * (1 - k)); fly.rotation.y = -1.9 + k * 1.4; const fl = Math.abs(Math.sin(T * (k > .98 ? 1.6 : 13))) * 1.2; fly.w[0].rotation.z = fl; fly.w[1].rotation.z = -fl; }
  }

  function pose(c, F, dt, mine) {
    if (!B || !can) return; const { f, D: Q, pole } = F, o = world.items[id], g = G[id], L = (x, y, z) => g.localToWorld(V(x, y, z)), T = []; if (id === 'flowers') { c.root.position.x = o.x + B.cx; c.root.position.z = o.z + Z0(); if (c.pose) c.pose.backX = o.x + B.cx; }
    const h = can.position, d = V(0, 0, 1).applyQuaternion(can.quaternion).applyQuaternion(o.obj.getWorldQuaternion(_q)), dn = V(0, -1, 0).applyQuaternion(can.quaternion).applyQuaternion(_q);
    T.push(['R', L(h.x, h.y + .012, h.z).addScaledVector(d, -.03), V().copy(d).multiplyScalar(.35).add(Q(-1, 0, 0)), dn.clone(), pole('R', -.3), .95]);
    // الشمال: بيسند قعر الرشاشة وهي مايلة، ولما تتعدل بينزل جنبه. من عينيك انت بتشيلها بإيد واحدة عشان دراعك ميغطيش الورد
    B.lk = (B.lk || 0) + ((B.pit > .25 && !mine ? 1 : 0) - (B.lk || 0)) * Math.min(1, dt * 7); const lk = sm(B.lk), side = L(B.cx - (mine ? .42 : .24), (id === 'flowers' ? .92 : 1.0) - (mine ? .12 : 0), Z0() - (mine ? -.12 : .06)), bs = L(h.x, h.y, h.z).addScaledVector(dn, .15).add(Q(-.085, .01, 0));
    T.push(['L', side.lerp(bs, lk), Q(.05, .25, -1).lerp(V().copy(d).add(dn.clone().multiplyScalar(.35)), lk), Q(1, 0, 0), pole('L', -.5), .45]);
    hold(c, f, T, .05, dt, mine && L(B.cx, id === 'flowers' ? 1.0 : 1.1, Z0() + .25));
  }
  const enc = () => `${id[0]}${B.ph === 'end' ? 1 : 0}${B.on}${enc1(B.tx / 4 + .5)}${enc1(B.lv)}${enc3(B.aim)}` + B.P.map(w => enc1(w.L / 1.4)).join('');
  return Object.assign(M, {
    away: () => !!B && B.ph === 'end' && B.t > .3 && id === 'flowers',
    enc, obj: () => { id = M.id || id; if (!G[id]) build(); return G[id]; }, down, move, up, tick, pose, warm: build, idle, ready,
    shared(k, v) { for (const q in K) if (K[q].key === k) last[q] = v && v.t; },
    cam: (port, a) => { const one = id !== 'flowers', e = B && B.ph === 'end' && B.t > .35; return one ? { o: G[id], t: V(0, gy() + .14, .05), d: 1.2, p: .80, w: .40, h: .40 } : e ? { o: G[id], t: V(B.cx * .3, .30, 0), d: 2.2, p: .42, w: port ? .78 : 1.3, h: .5 } : { o: G[id], t: V(B ? B.cx : 0, gy() + .20, .08), d: 1.55, p: .80, w: .42, h: .42 }; },
    first() { id = M.id; if (!bed(id)) return ''; const b = bed(id), P = b.sp.map((p, i) => b.wet[i]); return `${id[0]}00${enc1(.5)}${enc1(1)}${enc3(V(b.sp[0][0], 0, b.sp[0][1]))}` + P.map(l => enc1(l / 1.4)).join(''); },
    open(c) { id = M.id || id; if (!build()) return false; who = c; begin(); return true; },
    follow(c, s) { const k = s[0] === 'f' ? 'flowers' : 'plant1'; who = c; if (!B || id !== k) { if (B) end(); id = M.id = k; if (!build()) return; begin(); } if (s[1] === '1' && B.ph !== 'end') { B.ph = 'end'; B.t = 0; } B.on = +s[2]; B.tx = (dec1(s[3]) - .5) * 4; if (Math.abs(B.tx) < .05) B.tx = 0; B.lv = Math.max(.01, dec1(s[4])); dec3(s.slice(5, 11), B.aim); B.P.forEach((w, i) => { w.L = dec1(s[11 + i]) * 1.4; }); },
    close(r) { const q = r && r.quit; if (B && !q && last) last[id] = last[id] || 0; end(); idleT = 0; who = null; dn = null; M.sess = null; },
    title: () => !B ? '' : id === 'flowers' ? `🌷 سقي الورد ${B.P.filter(w => w.ok).length} من ${B.P.length}` : '🪴 سقي الزرعة', prog: () => !B ? 0 : B.P.reduce((s, w) => s + Math.min(1, w.L / (FULL * .9)), 0) / B.P.length,
    hint: () => !B || B.ph !== 'go' ? '' : B.P.every(w => w.ok) ? 'كفاية كدا، سيب' : B.w ? '' : B.lv <= 0 ? 'الرشاشة فضيت' : id === 'flowers' ? 'دوس مطوّل على الورد العطشان' : 'دوس مطوّل على الأرض تنزل المية',
    _t: { get B() { return B; }, K, last, bed, ground },
  });
}
