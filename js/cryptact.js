// 👻 مين بيظهر في قطر الموت، ومنين، وبيتحرك إزاي (نسخة 237). الخطة نفسها في cryptplan.js. كل حاجة محسوبة من وقت اللفّة، فالاتنين شايفين نفس اللحظة،
// والمكان بيتظبط على الكاميرا اللي كل واحد مختارها عشان محدش يفوته حاجة.
import * as THREE from 'three';
import { V, clamp, lerp, sm, rng } from './venue.js?v=253';
import { frameOf, ZC, YA, YB, X_STOP } from './coastpath.js?v=253';
import { HALL as H } from './coaster.js?v=253';
import { ladyLook } from './ladylook.js?v=253';

const PI = Math.PI, UP = V(0, 1, 0), FW = V(0, 0, 1), out3 = q => 1 - (1 - clamp(q, 0, 1)) ** 3, ss = (a, b, x) => sm((x - a) / (b - a));

export function makeActs(ctx, { CO, cars, people }) {
  const { T } = CO, { A, B } = T, spook = new THREE.Group(); CO.root.add(spook); const f = { p: V(), t: V(), n: V() }, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), S1 = V(1, 1, 1), va = V(), vb = V(), vc = V(), P0 = V(), S0 = V();
  const W = { ghoul: null, lady: null, arms: null, eyes: null, crowd: null, hand: null, face: null, swap: null, want: 0, touched: 0 }; let O = null, first = true;
  const car = () => cars[0].matrix;
  // مكان بالنسبة للعربية الأولى: x على جنب، y فوق، z لقدام
  function put(o, x, y, z, yaw = 0, pitch = 0, roll = 0) { M4.copy(car()).decompose(P0, Q, S0); o.quaternion.setFromEuler(E.set(pitch, yaw, roll)).premultiply(Q); o.position.set(x, y, z).applyMatrix4(car()); }
  const local = p => va.copy(p).applyMatrix4(M4.copy(car()).invert());

  /* ---------- الأدوات اللي محتاجة عضم الهيكل ---------- */
  function bones(o, ghoul) {
    O = o; W.ghoul = ghoul; ghoul.scale.setScalar(1.7); ghoul.visible = false; spook.add(ghoul); const mat = ghoul.torso.material, inst = (g, m, n) => { const x = new THREE.InstancedMesh(g, m, n); x.frustumCulled = false; x.visible = false; x.castShadow = x.receiveShadow = false; spook.add(x); return x; };
    W.arms = inst(o.arm, mat, 12); W.hand = inst(o.arm, mat, 1);
    W.eyes = inst(new THREE.SphereGeometry(.030, 8, 6).scale(1.25, .8, .6), new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false }), 52);
    const n = ctx.isMobile ? 9 : 12, cl = ghoul.shroudM; W.crowd = [[o.torso, mat], [o.skull, mat], [o.jaw, mat], [o.armR, mat], [o.armL, mat], [ghoul.shroudG, cl]].map(([g, m]) => inst(g, m, n)); W.crowd.n = n;
  }
  /* ---------- الست ---------- */
  let ladyP = null; const seatSpot = { py: 0, floor: 0, edge: .3, ry: 0, ax: 0, az: 0, px: 0, pz: 0, noLap: 1 };
  function prep() {
    if (ladyP) return ladyP; return ladyP = (async () => { const c = ladyLook()(new ctx.Character({ g: 'f', look: { model: 'rb_f_2', outfit: 'naama' }, name: '' })); c.noApart = true; c.root.visible = false; spook.add(c.root); for (let i = 0; i < 200 && !c.model; i++) await new Promise(r => setTimeout(r, 60)); if (!c.model) { spook.remove(c.root); ladyP = null; return; } c.root.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = false; const t = o.material.map; if (o.material.vertexColors && t && t.repeat) { const x = o.material = o.material.clone(); x.map = null; x.userData.own = 1; } } }); /* نسيج القماش كان بيبان شبكة وهي قريبة من الكاميرا */ if (c.blob) c.blob.visible = false; W.lady = c; W.ladyWarm = 12; })().catch(e => { console.warn('coaster lady', e); ladyP = null; });
  }
  const bone = (c, n) => { const k = c._cb0 && c._cb0.m === c.model ? c._cb0 : (c._cb0 = { m: c.model }); return k[n] !== undefined ? k[n] : (k[n] = c.model.getObjectByName('Bip01_' + n) || null); };
  function turn(b, axis, ang) { if (!b || !ang) return; b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(Q2); Q.setFromAxisAngle(axis, ang).premultiply(vq.copy(Q2).invert()).multiply(Q2); b.quaternion.premultiply(Q); b.updateMatrixWorld(true); } const vq = new THREE.Quaternion(), RT = V(-1, 0, 0);
  // وضعيتها وهي عند الصفر، وبعدين بتتنقل لمكانها بميل القطر. o: tilt ميل الراس، turn لفّتها، down باصة تحت، hunch، reach الإيدين، jaw، legs
  function lady(dt, o = {}) {
    const c = W.lady; if (!c) return null; c.root.visible = true; c.root.rotation.set(0, 0, 0); c.root.position.set(0, 0, 0); c.yaw = c.targetYaw = 0; const seat = !!o.seat;
    if (seat && !c.pose) { c.setPose('ride', seatSpot); c._ease = null; } else if (!seat && c.pose) { c.clearPose(); c._ease = null; } if (seat) { c.root.position.set(0, o.seat, 0); c.seat = { floor: 0, edge: .3, noLap: 1 }; } else { c.mode = o.run ? 'walk' : 'idle'; c.path = []; }
    c._ease = null; c.update(dt * (o.run || .6)); c.root.position.set(0, seat ? o.seat : 0, 0); c.root.rotation.set(0, 0, 0); if (c.blob) c.blob.visible = false; c._hdT = c.t; c.root.updateMatrixWorld(true);
    const h = bone(c, 'Head'); if (seat) { const y = o.turn || 0; people.head(c, new THREE.Vector3(Math.sin(y), -(o.down || 0) - .04, Math.cos(y)), new THREE.Vector3(Math.cos(y) * (o.tilt || 0), 1, -Math.sin(y) * (o.tilt || 0)), 1); } else { turn(bone(c, 'Spine1'), RT, -(o.hunch || 0)); turn(h, FW, o.tilt || 0); turn(h, UP, o.turn || 0); turn(h, RT, -(o.down || 0) + (o.hunch || 0) * .8); } if (o.jaw) { const j = bone(c, 'MJaw'); if (j) turn(j, RT, -o.jaw); }
    if (o.reach || o.hang) for (const s of ['L', 'R']) { const g = s === 'L' ? 1 : -1, r = o.reach || 0, y0 = c.root.position.y; vb.set(g * (o.wide || (seat ? .12 : .19)), (seat ? .60 : y0 + .95 + .46 * r) + (o.up || 0), seat ? .36 : .14 + .50 * r); c.grab(s, vb, o.up > .3 ? vc.set(-g * .15, 1, .55) : vc.set(0, seat ? 0 : .3, 1), o.up > .3 ? va.set(0, -.4, 1) : va.set(0, -1, .25), new THREE.Vector3(g * .8, -.6, 0), .16); }
    c.root.updateMatrixWorld(true); (h || c.root).getWorldPosition(W.hp || (W.hp = V())); return c;
  }
  const at = (c, ...a) => { put(c.root, ...a); };
  const hide = () => { for (const k of ['arms', 'hand', 'eyes']) if (W[k]) W[k].visible = false; if (W.crowd) W.crowd.forEach(m => (m.visible = false)); if (W.ghoul) W.ghoul.visible = false; if (W.lady && !(W.ladyWarm > 0)) W.lady.root.visible = false; if (W.swap) { W.swap.root.visible = true; W.swap = null; } W.face = null; W.want = 0; W.lookBy = 0; W.sway = 0; };
  /* ---------- الهيكل ---------- */
  function ghoul(n, o = {}) { const g = W.ghoul; if (!g) return null; g.visible = true; g.bones.visible = !o.eyes; g.scale.setScalar(o.s || 1.7); g.eyes.forEach(e => e.scale.setScalar(o.eyes ? 2.4 : 1)); const a = o.glow ?? 1; g.eyeM.color.setRGB(1.5 * a, .10 * a, .03 * a); const e = o.e ?? 1; g.jaw.rotation.x = .12 + .50 * e + Math.sin(n * 19) * .05; g.neck.rotation.set(-.08 * e, (o.nk || 0) + Math.sin(n * 11) * .05, Math.sin(n * 9) * .10); const r = o.arms ?? 0; g.armR.rotation.set(lerp(1.2, -.10 - r, e) + Math.sin(n * 12) * .05, -.10 - (o.in || 0), 0); g.armL.rotation.set(lerp(1.2, -.16 - r, e) + Math.cos(n * 11) * .05, .10 + (o.in || 0), 0); return g; }
  const armM = (m, i, bx, by, bz, hx, hy, hz, s, roll = 0) => { vb.set(hx - bx, hy - by, hz - bz); const L = vb.length(); Q.setFromUnitVectors(FW, vb.multiplyScalar(1 / L)); if (roll) Q.multiply(Q2.setFromAxisAngle(FW, roll)); M4.compose(va.set(bx, by, bz), Q, vc.set(s, s, L / .60)).premultiply(car()); m.setMatrixAt(i, M4); };

  /* ---------- الوش اللي بيطلع في الكاميرا نفسها ---------- */
  const cF = V(), cR = V(), cU = V(); function lens(n, dt, x, len, a, who) {
    const C = ctx.camera; C.updateMatrixWorld(); cR.setFromMatrixColumn(C.matrixWorld, 0); cU.setFromMatrixColumn(C.matrixWorld, 1); cF.setFromMatrixColumn(C.matrixWorld, 2).negate(); const s = a.side, q = out3(x / .17), l = who === 'l', wide = C.aspect > 1.2, go = a.out ? sm((x - len + .16) / .16) : 0, d = lerp(1.5, l ? (wide ? .46 : .41) : (wide ? .74 : .70), q) - .03 * sm((x - .2) / .6), jx = Math.sin(n * 21) * .006, jy = Math.sin(n * 17 + 1) * .006;
    vb.copy(C.position).addScaledVector(cF, d).addScaledVector(cR, s * lerp(wide ? 1.3 : .8, .02, q) + jx).addScaledVector(cU, lerp(-.35, l ? -.035 : -.01, q) + jy - go * 1.1); const up = vc.copy(cU).multiplyScalar(Math.cos(s * .16 * q)).addScaledVector(cR, Math.sin(s * .16 * q)), Z = new THREE.Vector3().copy(cF).negate(), X = new THREE.Vector3().crossVectors(up, Z).normalize(), Y = new THREE.Vector3().crossVectors(Z, X); M4.makeBasis(X, Y, Z); const target = vb.clone();
    if (l && W.lady) { const c = lady(dt, { tilt: .10 * s, jaw: .62 * q + Math.sin(n * 15) * .05, down: -.12, reach: .55, wide: .30, up: .14 }); const hp = W.hp.clone().add(va.set(0, .115, .06)); c.root.quaternion.setFromRotationMatrix(M4); c.root.position.copy(target).sub(hp.applyQuaternion(c.root.quaternion)); }
    else { const g = ghoul(n, { e: q, arms: .2, in: .15 }); if (!g) return; g.quaternion.setFromRotationMatrix(M4); g.position.copy(target).sub(va.set(0, .085 * 1.7, .06 * 1.7).applyQuaternion(g.quaternion)); }
    W.face = { p: C.position.clone().addScaledVector(cU, .20).addScaledVector(cR, s * .16).addScaledVector(cF, .06), c: l ? '#dfe6ff' : '#e8ecff', i: (l ? .85 : 1.9) * sm(x / .05) * (1 - go), d: 3.2 };
  }

  /* ---------- كل ظهور ---------- */
  // الإيدين بتمسك فين: قدام، والحديدة، وضهر الكراسي من ورا، وجناب العربية [من، لحد، حجم، تأخير، لفّة]
  const GRIP = [[.62, -.35, 2.25, .34, .70, 1.42, 1.35, .55, .4], [.62, -.35, 2.25, .36, .70, 1.40, 1.35, .72, .4], [.20, .55, -.88, .20, 1.40, -.33, 1.2, .0, .2], [.22, .55, -.88, .22, 1.40, -.33, 1.2, .18, -.2], [.60, .55, -.90, .47, 1.40, -.33, 1.2, .35, .3], [.60, .55, -.90, .46, 1.40, -.33, 1.2, .48, .3], [1.15, -.35, .75, .62, .66, .62, 1.3, .30, 1.2], [1.15, -.35, .75, .62, .66, .60, 1.3, .9, 1.2], [1.12, .05, .35, .50, .70, .43, 1.25, .8, 1.0], [1.12, .05, .35, .50, .70, .43, 1.25, 1.1, 1.0], [1.2, -.3, -.55, .62, .66, -.55, 1.3, .6, 1.3], [1.2, -.3, -.55, .62, .66, -.55, 1.3, 1.0, 1.3]];
  const DO = {
    // الهيكل بيطلع من قدامكم من تحت
    rise(a, x, n, dt, v, me) { const q = clamp(x / .30, 0, 1), e = out3(q), o = Math.sin(q * PI) * .10; ghoul(n, { e, in: v === 2 ? .3 : 0 }); if (v === 1) put(W.ghoul, a.side * .1, lerp(-.8, 1.62, e), lerp(-2.4, -1.05, e) + o, 0, .25 * e); else put(W.ghoul, v === 2 ? me * .33 + a.side * .06 : a.side * .22, lerp(-2.7, v === 2 ? 1.02 : 1.32, e), lerp(3.4, 1.28, e) - o, PI, lerp(-.5, .24, e)); lit(1.4, 9, v); },
    // من الجنب
    side(a, x, n, dt, v, me, who = a.who) { const e = out3(x / .22), s = a.side; let X = s * lerp(3.0, v === 1 ? .50 : .36, e), Y = v === 2 ? 1.05 : 1.30, Z = v === 1 ? .52 : .95, yw = v === 1 ? -s * .75 : PI + s * .45; if (v === 2) { X = me * .33 + s * lerp(2.4, .15, e); Z = .98; yw = PI + s * .30; } if (who === 'l' && W.lady) { const c = lady(dt, { reach: .9 * e, wide: .2, jaw: .6 * e, tilt: .15 * s, hunch: .12, down: -.1 }); at(c, X, Y - 1.36, Z + (v === 1 ? 0 : .12), yw, .10 * e); } else { ghoul(n, { e, arms: .1 }); put(W.ghoul, X, Y, Z, yw, .15 * e, -s * .12 * (1 - e)); } lit(1.2, 7, v); },
    // من السقف، مقلوب
    hang(a, x, n, dt, v, me) { const q = clamp(x / .24, 0, 1), e = out3(q), b = Math.sin(x * 9) * .05 * Math.exp(-x * 2); ghoul(n, { e, arms: -.9 }); put(W.ghoul, v === 2 ? me * .33 : a.side * .12, lerp(4.2, v === 2 ? 1.50 : v === 1 ? 1.60 : 1.72, e) + b, v === 1 ? -.48 : v === 2 ? .98 : .85, v === 1 ? 0 : PI, 0, PI + Math.sin(x * 5) * .07); lit(1.1, 8, v); },
    // واقفة وراكم في الصف التاني، ساكتة
    sit(a, x, n, dt, v) { if (v === 2) return; const c = lady(dt, { down: .32, tilt: .18 * a.side, hang: 1 }); if (!c) return; at(c, 0, -.10, -.72); if (v === 1) W.face = { p: V(0, 1.75, .3).applyMatrix4(car()), c: '#a8b6d8', i: .5 * ss(.2, 1, x), d: 2.4 }; },
    // وفجأة بتلف
    seat(a, x, n, dt, v, me) { if (v === 2) return lens(n, dt, x, a.len, a, a.who); const e = out3(x / .15), l = a.who !== 's' && W.lady; if (l) { const c = lady(dt, v === 1 ? { reach: .30 * e, wide: .22 + .36 * e, up: (.62 + .05 * Math.sin(x * 9)) * e, jaw: .62 * e + Math.sin(n * 15) * .05, down: .12, tilt: (.12 + Math.sin(x * 5) * .10) * a.side, turn: Math.sin(n * 8) * .10, hunch: .10 + .10 * sm(x) } : { reach: .5 * e, wide: .26, jaw: .62 * e + Math.sin(n * 15) * .05, down: -.12, tilt: (.12 + Math.sin(x * 6) * .08) * a.side, turn: Math.sin(n * 9) * .08, hunch: .08 }); const g = out3((x - .12) / .22); if (v === 1) at(c, 0, lerp(-.10, .08, e), lerp(-.72, -.42, e) + .07 * sm(x), 0, .14 * e + .10 * sm(x)); else at(c, a.side * .04, lerp(-.10, .44, g), lerp(-.72, -.98, g), PI * e, .04); } else { ghoul(n, { e }); v === 1 ? put(W.ghoul, 0, lerp(.2, 1.65, e), -.70, 0, .2) : put(W.ghoul, a.side * .06, lerp(.2, 1.58, e), -.40, PI, .1); } if (v === 1) lit(1.1, 4, v); else { const C = ctx.camera; W.face = { p: C.position.clone().addScaledVector(va.setFromMatrixColumn(C.matrixWorld, 2), -.12).addScaledVector(vb.setFromMatrixColumn(C.matrixWorld, 1), .12), c: '#dfe6ff', i: 1.9, d: 4 }; } },
    lens(a, x, n, dt, v) { lens(n, dt, x, a.len, a, a.who); },
    // إيدين بتمسك في العربية
    hands(a, x, n, dt, v, me) {
      const m = W.arms; if (!m) return; m.visible = true; for (let i = 0; i < 12; i++) { const eye = v === 2 && i > 1 && i < 6, [bx, by, bz, hx, hy, hz, sc, t0, rl] = eye ? [.62 - (i > 3 ? .1 : 0), .30, .72, .20 + (i > 3 ? .05 : 0), i > 3 ? .98 : 1.16, i > 3 ? .62 : .78, 1.1, GRIP[i][7], .9] : GRIP[i], x0 = eye ? me * .33 : 0, e = out3((x - t0 - a.z * .12) / .30), pull = Math.sin(n * 7 + i * 2) * .016 * e, s = i % 2 ? 1 : -1, q = .25 + .75 * e; armM(m, i, x0 + s * bx, by - (1 - e) * .5, bz, x0 + s * lerp(bx, hx, q), lerp(by - .4, hy, q) + pull, lerp(bz, hz, q), sc, s * rl); } m.instanceMatrix.needsUpdate = true;
      W.sway = Math.max(W.sway, .012 * ss(.4, 1.4, x)); W.face = { p: V(0, 2.05, v === 1 ? .75 : -.75).applyMatrix4(car()), c: '#ff7a5a', i: 3.4 * ss(0, .4, x), d: 5 };
    },
    // واقفة بعيد، وكل ما النور يرجع بتبقى أقرب
    angel(a, x, n, dt, v, me, who, st) { const t = st.t, i = a.L.findIndex(([p, q]) => t >= p && t < q); if (i < 0) return; stand(i, a.where, dt, v, st, a); },
    far(a, x, n, dt, v, me, who, st) { stand(0, 'hall', dt, v, st, a); },
    // على سلم الصيانة جنب الطلوع
    stair(a, x, n, dt, v, me, who, st) { if (st.leg || st.s < a.s - 34 || st.s > a.s + 13 || st.t > a.end) return; if (a.hold && st.t > a.b - .55) return; const c = W.lady; if (!c) return; frameOf(A, a.s, f); const r = vb.crossVectors(f.n, f.t).normalize(), p = f.p.clone().addScaledVector(r, -1.15); p.y -= .33; const d = P0.setFromMatrixPosition(car()).sub(p), yw = Math.atan2(r.x, r.z), to = Math.atan2(d.x, d.z), k = clamp(Math.atan2(Math.sin(to - yw), Math.cos(to - yw)), -1.35, 1.35); lady(dt, { turn: k, tilt: .22 * ss(a.s - 9, a.s, st.s), hang: 1, down: .05 }); c.root.position.copy(p); c.root.rotation.set(0, yw, 0); if (a.hold && st.t > a.a) { const L = V().copy(p); L.y += 1.75; W.face = { p: L.addScaledVector(r, .7), c: '#b9c8ff', i: 1.6, d: 3 }; W.want = 1; if (v === 2) W.lookBy = -.42 * ss(a.a + .3, a.a + 1.3, st.t); } },
    lunge(a, x, n, dt, v, me) { W.want = 1; DO.side({ ...a, side: -1 }, x, n, dt, v, me, 'l'); if (x > a.len - .15 && W.lady) W.lady.root.position.y -= sm((x - a.len + .15) / .15) * 2.2; },
    // واقفة على القضيب في كشاف القطر
    track(a, x, n, dt, v, me, who, st) { rail(A, a.s, st, dt, v, n); },
    gate(a, x, n, dt, v, me, who, st) { if (!st.leg || st.v <= 0) return; rail(B, a.sg || (a.sg = gateS()), st, dt, v, n); },
    // بتجري وراكم وانتو راجعين لورا
    chase(a, x, n, dt, v, me, who, st) {
      const l = a.who === 'l' && W.lady, run = st.leg ? -Math.min(0, st.v) : 0, m = CO.mouth.b + 3.4; let z = 3.75, y = -.16, yw = PI; const back = st.leg === 1, out = back && st.s < m - .6; if (back) { const k = clamp((T.DROPB - st.s) / (T.DROPB - m), 0, 1); z = 3.75 + .9 * Math.sin(Math.min(1, k * 3) * PI) - 1.75 * sm((k - .35) / .65); }
      if (v === 1 && !out) { z = back ? -1.22 : -3.5; y = back ? .05 : -.16; yw = 0; }
      if (l) { const c = lady(dt, back && !out ? { run: 2.6, reach: .95, jaw: .5, hunch: .3, down: -.15, wide: .22 } : { tilt: .35, down: out ? -.2 : .1, hang: 1, reach: out ? 0 : .001 }); at(c, 0, y, z, yw); } else { ghoul(n, { e: back ? 1 : .25, arms: .05 }); put(W.ghoul, 0, 1.38 + Math.sin(n * 6) * .05, z, yw, back && !out ? .35 : .05); }
      const g = l ? W.lady.root : W.ghoul; if (out) { frameOf(B, m, f); const back2 = P0.setFromMatrixPosition(car()); if (l) g.position.copy(f.p); else g.position.copy(f.p).addScaledVector(UP, 1.4); g.quaternion.setFromAxisAngle(UP, Math.atan2(back2.x - f.p.x, back2.z - f.p.z)); W.face = { p: f.p.clone().addScaledVector(f.t, -1.2).addScaledVector(UP, 1.9), c: '#ff5a44', i: 5, d: 5 }; if (st.v > 0 && st.s > m - 3.2 && !a.hit) { a.hit = 1; W.touched = 1; } if (st.v > 0 && st.s > m - 1.2) { g.visible = false; } } else W.face = { p: V(0, 2.1, v === 1 ? .6 : Math.max(1.6, z - 1.3)).applyMatrix4(car()), c: '#ff8a70', i: 4.2, d: 7 };
    },
    // عيون في الضلمة
    eyes(a, x, n, dt, v) { const m = W.eyes; if (!m) return; m.visible = true; const N = Math.min(26, a.m), D = a.end - a.t, R = rng(1 + a.z * 1e6 | 0), dir = v === 1 ? -1 : 1; for (let i = 0; i < 26; i++) { const r = [R(), R(), R(), R()], on = a.slow ? .15 + i / N * (D - 1.4) * .8 : .1 + r[3] * 1.3, bl = Math.sin(n * (.9 + r[2]) + i * 5) > .965 ? .12 : 1, k = i < N ? out3((x - on) / .12) * (x > D - .10 ? 0 : 1) * bl : 0, near = a.slow ? sm(x / D) * .28 : 0, g = i % 2 ? 1 : -1, z = dir * lerp(lerp(3.4, 7.2, r[0]), 2.6, near) + (dir < 0 ? 1.8 : 0), X = g * lerp(.35 + r[1] * 3.4, .3 + r[1] * 1.6, near), y = .35 + r[2] * 2.1, tl = (r[3] - .5) * .5, c = .078; for (let e = 0; e < 2; e++) { const q = e ? 1 : -1; M4.makeRotationZ(tl).scale(vc.set(k || 1e-4, (k || 1e-4), k || 1e-4)).setPosition(X + q * c * Math.cos(tl), y + q * c * Math.sin(tl), z).premultiply(car()); m.setMatrixAt(i * 2 + e, M4); } } m.instanceMatrix.needsUpdate = true; m.material.color.setRGB(1.9, a.slow ? .35 : 1.15, a.slow ? .16 : .35); },
    // إيد على الكتف من ورا
    hand(a, x, n, dt, v, me) { const m = W.hand; if (!m) return; const D = a.len || 2, e = out3(x / .5) * (1 - sm((x - D + .35) / .35)), s = v === 2 || !people.mate() ? me : a.side, tap = Math.max(0, Math.sin((x - .5) * 4)) * .012; m.visible = e > .01; if (v === 2) armM(m, 0, me * .33 - me * .52, .92, -.18, me * .33 - me * lerp(.42, .16, e), lerp(.9, 1.13, e) + tap, lerp(.0, .60, e), 1.0, -.5); else armM(m, 0, s * .60, lerp(1.0, 1.60, e), -.88, s * .52, lerp(1.0, 1.135, e) + tap, lerp(-.50, -.03, e), 1.15, s * .3); m.instanceMatrix.needsUpdate = true; W.face = { p: V(s * .33, 1.9, v === 1 ? .5 : -.5).applyMatrix4(car()), c: '#9fb0d8', i: .75 * e, d: 2.4 }; },
    // اللي قاعد جنبك مش هو
    swap(a, x, n, dt, v, me) { const c = W.lady; if (!c) return; const m = people.mate(); if (m) { W.swap = m; m.root.visible = false; } const D = a.hit - a.t, k = ss(1.5, D - .4, x), s = me; if (x < D) { lady(dt, { seat: people.SH, turn: s * 1.25 * k, down: .25 * (1 - k), tilt: .16 * k * s, hang: 1 }); at(c, 0, 0, 0); c.root.position.set(-me * .33, .02 + people.SH, 0).applyMatrix4(car()); W.lookBy = v === 2 ? -me * 1.52 * k : 0; W.face = { p: V(me * .1, 1.75, .55).applyMatrix4(car()), c: '#9fb4e8', i: 1.1 + .8 * k, d: 2.8 }; } else lens(n, dt, x - D, a.end - a.hit, { side: -me }, 'l'); },
    // الصالة مليانة
    crowd(a, x, n, dt, v) { const C = W.crowd; if (!C) return; const N = C.n, j = st0.t > a.jump ? .3 : 0; for (let i = 0; i < N; i++) { const r = rnd[i], g = i % 2 ? 1 : -1, fr = v !== 1 && i < 7, X = fr ? lerp(-.75, .85, r) : lerp(v === 1 ? -17.5 : -6.0, v === 1 ? -9.5 : -1.8, (i + r * .6) / N), z = fr ? ZC + (i - 3) * .78 + (rnd[i + 12] - .5) * .3 : ZC + g * (3.02 + rnd[i + 12] * .5), y = H.fy + 1.55 + rnd[i + 5] * .12, p = P0.setFromMatrixPosition(car()), yw = Math.atan2(p.x - X, p.z - z), lean = Math.sin(n * .8 + i) * .02, tl = (rnd[i + 3] - .5) * .7, base = new THREE.Matrix4().makeRotationFromEuler(E.set(.04 + lean, yw, 0)).scale(vc.setScalar(1.36)).setPosition(X, y, z), hd = base.clone().multiply(M4.makeRotationFromEuler(E.set(.05, 0, tl)).setPosition(0, .055, 0)); C[0].setMatrixAt(i, base); C[1].setMatrixAt(i, M4.makeTranslation(0, .055, .015).premultiply(hd)); C[2].setMatrixAt(i, M4.makeRotationX(.10 + j).setPosition(0, .043, .005).premultiply(hd)); C[3].setMatrixAt(i, M4.makeRotationX(1.35).setPosition(.172, -.074, 0).premultiply(base)); C[4].setMatrixAt(i, M4.makeRotationX(1.35).setPosition(-.172, -.074, 0).premultiply(base)); C[5].setMatrixAt(i, M4.makeScale(1.25, 1.32, 1.35).setPosition(0, .055, 0).premultiply(base)); } C.forEach(m => { m.visible = true; m.instanceMatrix.needsUpdate = true; }); W.face = { p: V(0, 3.0, v === 1 ? -4 : 3.6).applyMatrix4(car()), c: '#c8d2ff', i: 7, d: 9 }; },
  };
  const rnd = (() => { const r = rng(77); return [...Array(40)].map(r); })(); let st0 = { t: 0 };
  function lit(z, i, v) { W.face = { p: V(0, 2.0, v === 1 ? .5 : -.1).applyMatrix4(car()), c: '#d4e4ff', i: i * .62, d: 7 }; }
  const gateS = () => { let s = T.DROPB; while (frameOf(B, s, f).p.x < H.p1 - 1.1) s += .1; return s; };
  // رجليها على القضيب نفسه، وواقفة بميله
  const onRail = (c, dir) => { const Z = f.t.clone().multiplyScalar(dir), X = new THREE.Vector3().crossVectors(f.n, Z).normalize(); c.root.quaternion.setFromRotationMatrix(M4.makeBasis(X, new THREE.Vector3().crossVectors(Z, X), Z)); c.root.position.copy(f.p).addScaledVector(f.n, -.05); };
  // واقفة على القضيب والقطر داخل فيها
  function rail(K, s, st, dt, v, n) { const d = s - st.s - 1.75; if (d > 34 || !W.lady) return; if (d < 0) { if (!rail.h || rail.h !== s) { rail.h = s; W.touched = 1; } if (v !== 1 || d > -9.5 || d < -24) return; } else rail.h = 0; const c = lady(dt, { tilt: .3, down: d < 6 ? -.3 : .1, reach: .8 * ss(9, 3, d), jaw: .6 * ss(8, 3, d), hang: 1 }); frameOf(K, s, f); onRail(c, d < 0 ? 1 : -1); W.face = { p: f.p.clone().addScaledVector(f.t, d < 0 ? 2 : -2.0).addScaledVector(f.n, 2.0), c: '#fff0d8', i: 6, d: 8 }; }
  function stand(i, where, dt, v, st, a) {
    const c = lady(dt, [{ down: .38, tilt: 0, hang: 1 }, { down: -.05, tilt: .45, hang: 1 }, { down: -.2, tilt: -.25, reach: 1, wide: .24, jaw: .35, hunch: .10 }][i]); if (!c) return; let L;
    if (v === 1) at(c, 0, [-.16, -.16, -.10][i], [-5.86, -3.56, -1.26][i], 0);
    else if (where === 'tun') { frameOf(A, st.s + [7.6, 5.2, 3.3][i], f); onRail(c, -1); }
    else if (i === 0) { c.root.position.set(X_STOP + 6.6, H.fy + .02, ZC + a.side * .4); c.root.rotation.set(0, -PI / 2, 0); } else at(c, 0, -.18, i === 1 ? 4.2 : 2.55, PI);
    L = c.root.position.clone().addScaledVector(vb.set(0, 1, 0).applyQuaternion(c.root.quaternion), 2.0); const e = P0.setFromMatrixPosition(car()).sub(c.root.position).setY(0).normalize(); W.face = { p: L.addScaledVector(v === 1 ? e : e, 1.3), c: '#c4d2ff', i: i === 2 ? 5 : 3.4, d: 5 };
  }

  /* ---------- كل فريم ---------- */
  // P: خطة اللفّة، st: حالة القطر، v: الكاميرا، me: ناحيتي في الكرسي (1 شمال، -1 يمين)
  function tick(P, st, n, dt, v, me, on) {
    hide(); st0 = st; if (W.ladyWarm > 0 && W.lady) { W.ladyWarm--; W.lady.root.visible = true; if (!on) { W.lady.root.position.set(0, -60, 0); return; } W.ladyWarm = 0; } if (!on || !P || P.base) return;
    for (const a of P.acts) { const end = a.end ?? a.t + a.len; if (st.t < a.t || st.t >= end) { if (a.k === 'chase' && st.t >= a.t && st.leg === 1 && st.t < P.passes[0].fwd + 6 && !(st.v > 0 && st.s > CO.mouth.b + 6)) { } else continue; } const d = DO[a.k]; if (!d) continue; const x = st.t - a.t; if (a.big && a.k !== 'chase' && a.k !== 'hands') W.want = 1; d(a, x, n, dt, v, me, a.who, st); }
  }
  // حد زيادة في الصورة
  function picture(P) { if (!P || !P.pic) return () => { }; hide(); if (P.pic === 'l' && W.lady) { const c = lady(0, { down: .12, tilt: .28, hang: 1 }); at(c, .02, -.08, -.80); } else if (W.ghoul) { ghoul(1.3, { e: .55, glow: .8 }); put(W.ghoul, 0, 1.30, -.92, 0, .05); } return hide; }
  return { W, DO, bones, prep, tick, hide, picture, spook };
}
