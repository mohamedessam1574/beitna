// 🍖 الشواية بجد (نسخة 213): بتهوّي على الفحم لحد ما يولّع، وبترص اللحمة بالماشة، وتقلبها أول ما وشها يستوي، وتطلعها على العيش قبل ما تتحرق
import * as THREE from 'three';
import { V, cl, sm, rng, std, tex, enc1, dec1, GLSL, makeDrops, hold } from './chorelib.js?v=264';

const TOP = .958, PX = [-.225, -.075, .075, .225], TRAY = [.51, .962, .02], BIG = 1.16, HOT = [.86, 1.08, 1.12, .9];
const uT = { value: 0 };
const mv = o => { o.userData.mv = o.userData.noBatch = 1; return o; };
/* ================= الشواية نفسها ================= */
export function bbqObj(g, { M, box }) {
  const ir = std('#25262a', .55, .55), st = std('#a9acb1', .38, .45), wd = std('#8a5d38', .8), add = (geo, m, x, y, z, p = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; }, bx = (w, h, d, m, x, y, z) => add(new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z);
  for (const x of [-.29, .29]) for (const z of [-.17, .17]) bx(.028, .72, .028, ir, x, 0, z); bx(.58, .012, .34, ir, 0, .20, 0); for (const z of [-.17, .17]) bx(.58, .02, .012, ir, 0, .44, z);
  // المجرة: جوانبها مايلة، وفيها فتحات هوا
  const wall = (a, b, c, d) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); q.computeVertexNormals(); return q; }, T = [.34, .945, .225], L = [.29, .72, .17], di = std('#2b2c30', .6, .5, { side: THREE.DoubleSide }), P = (q, sx, sz) => [q[0] * sx, q[1], q[2] * sz];
  for (const s of [1, -1]) { add(wall(P(L, -s, s), P(L, s, s), P(T, s, s), P(T, -s, s)), di, 0, 0, 0); add(wall(P(L, s, s), P(L, s, -s), P(T, s, -s), P(T, s, s)), di, 0, 0, 0); } bx(.58, .012, .34, ir, 0, .715, 0); const ash = add(new THREE.PlaneGeometry(.60, .35).rotateX(-Math.PI / 2), std('#6d6660', 1), 0, .742, 0); ash.castShadow = false;
  for (const z of [-.225, .225]) bx(.71, .014, .018, ir, 0, .938, z); for (const x of [-.345, .345]) bx(.018, .014, .46, ir, x, .938, 0); for (let i = 0; i < 6; i++) { const h = add(new THREE.CircleGeometry(.014, 14), std('#0c0c0d', .9), -.20 + i * .08, .83, .203); h.rotation.x = -.24; h.castShadow = false; }
  for (const s of [-1, 1]) { const h = add(new THREE.TorusGeometry(.05, .007, 6, 14, Math.PI), st, s * .348, .86, 0); h.rotation.set(Math.PI / 2, 0, -s * Math.PI / 2, 'YXZ'); }
  // الشبكة
  for (let i = 0; i < 13; i++) { const r = add(new THREE.CylinderGeometry(.0034, .0034, .68, 6), st, 0, TOP - .008, -.198 + i * .033); r.rotation.z = Math.PI / 2; r.castShadow = false; } for (const x of [-.34, -.15, 0, .15, .34]) { const r = add(new THREE.CylinderGeometry(.0042, .0042, .43, 6), st, x, TOP - .015, 0); r.rotation.x = Math.PI / 2; r.castShadow = false; }
  // رف خشب على الجنب
  bx(.30, .022, .38, wd, .51, .922, 0); for (const z of [-.14, .14]) { const r = bx(.28, .014, .02, ir, .475, .0, z); r.position.y = .845; r.rotation.z = .55; }
  /* الفحم: كتل مكسّرة، بتحمر من جوه لما النار تمسك */
  const R = rng(5), geo = new THREE.IcosahedronGeometry(1, 1), a = geo.attributes.position, seen = {}; for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i)].map(x => x.toFixed(2)).join(), s = seen[k] || (seen[k] = .72 + R() * .5); a.setXYZ(i, a.getX(i) * s, a.getY(i) * s * .8, a.getZ(i) * s); } geo.computeVertexNormals();
  const uH = { value: 0 }, cm = std('#ffffff', .95, 0, { flatShading: true }); cm.onBeforeCompile = s => { s.uniforms.uH = uH; s.uniforms.uT = uT; s.vertexShader = 'varying vec3 vC; varying float vI;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC = position; vI = fract(instanceMatrix[3][0]*17.3+instanceMatrix[3][2]*31.7);'); s.fragmentShader = `varying vec3 vC; varying float vI; uniform float uH, uT;\n${GLSL}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float n = cN(vC.xy*3.1+vI*9.), n2 = cN(vC.zy*7.+vI*5.); float ashy = smoothstep(.35,.8,n2)*smoothstep(.15,.9,uH); diffuseColor.rgb = mix(vec3(.030,.029,.031)*(1.+n2), vec3(.34,.32,.30), ashy*.8);`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float fl = .75 + .25*sin(uT*(2.+vI*3.)+vI*20.), hot = smoothstep(1.05 - uH*.95, 1.35 - uH*.55, n*.62 + n2*.3 + vI*.32)*fl; totalEmissiveRadiance += (vec3(.95,.085,.008)*hot + vec3(.75,.27,.03)*hot*hot*.8) * smoothstep(0.,.25,uH) * (1.-ashy*.45);`); };
  const N = 72, co = new THREE.InstancedMesh(geo, cm, N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = V(); for (let i = 0; i < N; i++) { const s = .022 + R() * .017, ly = i < 46 ? 0 : 1; m.compose(V((R() - .5) * (.50 - ly * .06), .758 + ly * .032 + R() * .012, (R() - .5) * (.25 - ly * .05)), q.setFromEuler(e.set(R() * 6, R() * 6, R() * 6)), sc.set(s, s, s)); co.setMatrixAt(i, m); } mv(co); g.add(co);
  g.userData.grill = { uH }; return g;
}

/* ================= اللحمة: كل حتة ليها وشين، وكل وش بيستوي لوحده ================= */
const lump = (geo, f) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, k[0], k[1], k[2]); } geo.computeVertexNormals(); return geo; };
const merge = L => { const P = [], N = [], C = [], K = [], I = []; for (const [g, c, k = 1] of L) { const o = P.length / 3, p = g.attributes.position, n = g.attributes.normal, col = new THREE.Color(c); for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(col.r, col.g, col.b); K.push(k); } const ix = g.index ? g.index.array : [...Array(p.count).keys()]; for (const i of ix) I.push(i + o); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); return g; };
const GEO = {}, NAME = ['صباع الكفتة', 'الريشة', 'سيخ الشيش', 'صباع الكفتة التاني'];
function meatGeo(i) {
  const k = i === 3 ? 0 : i; if (GEO[k]) return GEO[k]; const R = rng(11 + k), nz = (x, y, z, f, a) => 1 + a * (Math.sin(x * f + z * f * 1.3) * Math.sin(y * f * 1.1 + z * f * .7)); let L = [];
  if (k === 0) for (const z of [-.058, .058]) L.push([lump(new THREE.CapsuleGeometry(.0205, .062, 8, 18).rotateX(Math.PI / 2), (x, y, w) => { const s = nz(x, y, w, 120, .07) * (1 + .05 * Math.sin(w * 150)); return [x * s * 1.08, y * s * .86, w + z]; }), z < 0 ? '#8f4a3c' : '#8a463a']);
  if (k === 1) { const s = new THREE.SphereGeometry(1, 34, 18); L.push([lump(s, (x, y, z) => { const a = Math.atan2(z, x), r = .060 * (1 + .16 * Math.cos(a - .5) + .08 * Math.cos(2 * a + 1) + .03 * Math.sin(5 * a)); const h = Math.hypot(x, z), f = Math.pow(h, .55) / (h || 1); return [x * f * r, Math.sign(y) * Math.pow(Math.abs(y), .5) * .0155 * nz(x, y, z, 5, .06), z * f * r + .035]; }), '#97443c']); L.push([lump(new THREE.TorusGeometry(.056, .0085, 8, 22, 2.6).rotateX(Math.PI / 2), (x, y, z) => [x * 1.05, y * 1.4, z + .038]), '#ecd9c0', .8]); L.push([lump(new THREE.CapsuleGeometry(.0085, .10, 6, 10).rotateX(Math.PI / 2), (x, y, z) => [x * (1 + 3 * Math.max(0, -z - .03)) - .012, y, z - .062]), '#efe4d2', .45]); }
  if (k === 2) [['c', -.095], ['g', -.066], ['c', -.038], ['o', -.010], ['c', .018], ['r', .046], ['c', .076]].forEach(([t, z]) => { if (t === 'c') L.push([lump(new THREE.BoxGeometry(.038, .034, .030, 4, 4, 4), (x, y, w) => { const l = Math.hypot(x / .019, y / .017, w / .015), s = Math.min(1, 1.28 / l) * nz(x, y, w, 95, .09); return [x * s, y * s, w * s + z]; }), '#e2a878']); else L.push([lump(new THREE.CylinderGeometry(.0225, .021, .011, 6, 2).rotateX(Math.PI / 2), (x, y, w) => [x * (1 + .1 * Math.sin(y * 200)), y, w + z + x * .18]), { g: '#4d9a3a', o: '#e9dcd2', r: '#c93226' }[t], .55]); });
  return (GEO[k] = merge(L));
}
export function meat(i) {
  const g = new THREE.Group(), u = { uA: { value: 0 }, uB: { value: 0 } }, m = std('#ffffff', .5, 0, { vertexColors: true });
  m.onBeforeCompile = s => { s.uniforms.uA = u.uA; s.uniforms.uB = u.uB; s.vertexShader = 'attribute float aK; varying vec3 vP, vO; varying float vK;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vO = normal; vK = aK;'); s.fragmentShader = `varying vec3 vP, vO; varying float vK; uniform float uA, uB; float gD;\n${GLSL}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float sd = smoothstep(-.42, .42, vO.y + (cN(vP.xz*70.)-.5)*.5 ); float d = mix(uB, uA, sd); d *= .86 + .28*cN(vP.xz*42.+vP.y*30.); float br = smoothstep(.30, .72, abs(vO.y)); float bar = 1.-smoothstep(.0025, .0062, abs(mod(vP.z+.0165+.066, .033)-.0165)); bar *= br * smoothstep(.45, 1., d); gD = d;
vec3 raw = diffuseColor.rgb, pale = mix(raw, vec3(.52,.38,.28), .62*vK), gold = mix(raw*vec3(.7,.55,.4), vec3(.36,.155,.055), .55+.45*vK), blk = vec3(.022,.018,.016); vec3 c = mix(raw, pale, smoothstep(.05,.42,d)); c = mix(c, gold, smoothstep(.40,.98,d)); c = mix(c, blk, smoothstep(1.18,1.62,d)); c = mix(c, blk*1.6, bar*.78); c *= .86 + .28*cN(vP.xz*230.+vP.y*160.); diffuseColor.rgb = c; }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(.38, .26, smoothstep(.3,.9,gD)); roughnessFactor = mix(roughnessFactor, .95, smoothstep(1.15,1.5,gD));'); }; m.customProgramCacheKey = () => 'meat';
  const o = new THREE.Mesh(meatGeo(i), m); o.castShadow = o.receiveShadow = true; g.add(o); if (i !== 1) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.0021, .0021, .33, 6).rotateX(Math.PI / 2), std('#cfd2d6', .3, .4)); s.position.z = .025; s.castShadow = true; g.add(s); const e = new THREE.Mesh(new THREE.TorusGeometry(.009, .002, 6, 12), s.material); e.position.z = .198; e.rotation.y = Math.PI / 2; g.add(e); }
  g.userData.u = u; return mv(g);
}
let breadT = null; export function bread() { breadT = breadT || tex(128, 128, (c, w) => { const r = rng(3); c.fillStyle = '#d9ae72'; c.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${120 + r() * 60 | 0},${70 + r() * 40 | 0},25,${.05 + r() * .22})`; c.beginPath(); c.arc(r() * w, r() * w, 1 + r() * 7, 0, 7); c.fill(); } }); const o = new THREE.Mesh(lump(new THREE.SphereGeometry(1, 26, 10), (x, y, z) => [x * .115, y * .011 * (1 + .3 * Math.sin(x * 7 + z * 5)), z * .108]), std('#ffffff', .92, 0, { map: breadT })); o.castShadow = o.receiveShadow = true; return o; }
const plate = () => { const o = new THREE.Mesh(new THREE.LatheGeometry([[0, .004], [.075, .004], [.095, .010], [.128, .021], [.130, .019], [.096, .006], [.074, 0], [0, 0]].map(p => new THREE.Vector2(...p)), 34), std('#f6f3ec', .28)); o.castShadow = o.receiveShadow = true; return o; };
// مكان كل حتة على الطبق
const spotOn = (j, y0, o) => o.set((j - 1.5) * .046, y0 + (j % 2) * .010, (j % 2 ? .008 : -.006));
export function grillPlate(d = 1) { const g = new THREE.Group(); const b = bread(); b.position.y = .022; g.add(b); for (let i = 0; i < 4; i++) { const m = meat(i); m.userData.u.uA.value = m.userData.u.uB.value = d; spotOn(i, .046, m.position); m.scale.setScalar(.9); g.add(m); } return g; }

function tongs() {
  const g = new THREE.Group(), m = std('#d5d8dc', .3, .35), arms = [1, -1].map(s => { const a = new THREE.Group(), c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(s * .016, 0, .06), V(s * .017, 0, .17), V(s * .009, 0, .25), V(s * .002, 0, .285)]), t = new THREE.Mesh(new THREE.TubeGeometry(c, 22, .0052, 6), m); t.scale.y = 1.5; t.castShadow = true; a.add(t); const p = new THREE.Mesh(new THREE.SphereGeometry(.0125, 10, 8), m); p.scale.set(.4, .95, 1.25); p.position.set(s * .003, 0, .283); a.add(p); g.add(a); return a; }); const j = new THREE.Mesh(new THREE.CylinderGeometry(.0075, .0075, .02, 10), m); g.add(j); g.userData.open = k => { arms[0].rotation.y = k * .13; arms[1].rotation.y = -k * .13; }; return g;
}
let straw = null; function fan() {   // مهفّة خوص
  straw = straw || tex(128, 128, (c, w) => { const r = rng(8); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const k = (x + y) % 2; c.fillStyle = `hsl(${38 + r() * 6},${48 + r() * 10}%,${(k ? 62 : 50) + r() * 8}%)`; c.fillRect(x * 8, y * 8, 8, 8); c.fillStyle = 'rgba(70,40,10,.25)'; k ? c.fillRect(x * 8, y * 8 + 7, 8, 1) : c.fillRect(x * 8 + 7, y * 8, 1, 8); } c.strokeStyle = '#b4402f'; c.lineWidth = 9; c.strokeRect(5, 5, w - 10, w - 10); });
  const g = new THREE.Group(), p = new THREE.Mesh(new THREE.BoxGeometry(.21, .19, .005), [0, 1, 2, 3].map(() => std('#c09a55', .9)).concat([0, 1].map(() => std('#ffffff', .9, 0, { map: straw })))); p.position.y = .19; p.castShadow = true; g.add(p); const s = new THREE.Mesh(new THREE.CylinderGeometry(.0085, .010, .34, 9), std('#94683a', .75)); s.position.set(0, .06, -.008); s.castShadow = true; g.add(s); return g;
}

export function initBbq(ctx) {
  const { world, sfx } = ctx, obj = () => world.items.bbq && world.items.bbq.obj, at = () => ({ x: world.items.bbq.x, z: world.items.bbq.z });
  let G = null, B = null, pc = [], raw, dish, tg, fn, drops, sparks, puff = [], flame = [], dn = null, M = { sess: null, clip: 'idle' }, glow = 0; const _a = V(), _b = V(), _q = new THREE.Quaternion(), Z = V(0, 0, 1);
  function build() {
    if (G) return true; const o = obj(); if (!o || !o.userData.grill) return false; G = mv(new THREE.Group()); o.add(G); G.visible = false;
    raw = new THREE.Group(); raw.add(plate()); raw.position.set(...TRAY); dish = new THREE.Group(); dish.add(plate()); const b = bread(); b.position.y = .022; dish.add(b); dish.position.set(...TRAY); G.add(raw, dish); for (let i = 0; i < 4; i++) { const m = meat(i); pc.push(m); G.add(m); } tg = tongs(); fn = fan(); G.add(tg, fn);
    drops = makeDrops(G, 24, '#f0b860', .1, { emissive: '#7a3a08', emissiveIntensity: .6 }); sparks = makeDrops(G, 40, '#ff9a3a', 1, { emissive: '#ff7a1a', emissiveIntensity: 2.2 });
    const st = tex(64, 64, (c, w) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
    for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, color: '#cfcac4', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; s.renderOrder = 4; mv(s); G.add(s); puff.push({ s, t: 0 }); }
    const ft = tex(64, 128, (c, w, h) => { const g = c.createRadialGradient(32, 96, 2, 32, 84, 40); g.addColorStop(0, 'rgba(255,244,190,1)'); g.addColorStop(.35, 'rgba(255,170,50,.9)'); g.addColorStop(.75, 'rgba(240,80,15,.4)'); g.addColorStop(1, 'rgba(200,40,0,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(32, 2); c.bezierCurveTo(40, 40, 62, 66, 60, 96); c.bezierCurveTo(58, 128, 6, 128, 4, 96); c.bezierCurveTo(2, 66, 26, 44, 32, 2); c.fill(); });
    for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.center.set(.5, .05); s.visible = false; mv(s); G.add(s); flame.push({ s, t: 0 }); }
    ctx.prep && ctx.prep(G); return true;
  }
  // st: 0 على طبق النيّ، 1 على الشبكة، 2 على العيش. s: الوش اللي فوق (0 = A)
  const begin = () => { if (B) end(); B = { ph: 'fan', t: 0, h: .06, fx: 0, fs: 0, on: 0, P: PX.map((x, i) => ({ st: 0, s: 0, A: 0, B: 0, n: i, r: 0, d: 0 })), op: null, qn: [], out: 0, tip: V(.1, 1.12, .20), roll: 0, gr: 0, sw: 0 }; G.visible = true; raw.visible = true; dish.visible = false; obj().userData.busy = 1; glow = Math.max(glow, .06); };
  function end() { if (!B) return; ctx.loopOff('chbbq', .3); ctx.loopOff('chbbqf', .4); B = null; G.visible = false; puff.forEach(p => { p.t = 0; p.s.visible = false; }); flame.forEach(p => { p.t = 0; p.s.visible = false; }); drops.clear(); sparks.clear(); obj().userData.busy = 0; }

  const plane = (p, y) => { const t = (y - p.o.y) / p.d.y; return _b.copy(p.d).multiplyScalar(t).add(p.o); };
  const under = w => w.s ? 'A' : 'B', face = w => w.s ? 'B' : 'A';
  function pick(p) { const q = plane(p, TOP + .012); let b = -1, bd = .105; B.P.forEach((w, i) => { if (w.st !== 1 || (B.op && B.op.i === i)) return; const d = Math.abs(q.x - PX[i]) + (Math.abs(q.z) > .24 ? .2 : 0); if (d < bd) { bd = d; b = i; } }); return b; }
  function down(p) { if (!B) return; dn = { p, i: -1, x: p.x, y: p.y, lx: p.x, lt: p.t }; if (B.ph === 'fan') { B.on = 1; M.sess.sent(1); return; } if (B.ph === 'cook') { dn.i = pick(p); if (dn.i >= 0) M.sess.buzz(6); } }
  function move(p) {
    if (!B || !dn) return; if (B.ph === 'fan') { const q = plane(p, .98); const nx = cl(q.x, -.25, .25); B.sw += Math.min(.16, Math.abs(nx - B.fx)); B.fx = nx; M.sess.sent(); return; }
    if (B.ph === 'cook' && dn.i >= 0) { const q = plane(p, TOP); if (q.x > .37) { act(dn.i, 't'); dn = null; } else if (dn.y - p.y > 34 || Math.abs(dn.x - p.x) > 60) { act(dn.i, 'f'); dn = null; } }
  }
  function up(p, tap) { if (!B) return; const d = dn; dn = null; if (B.ph === 'fan') { B.on = 0; return; } if (d && d.i >= 0 && tap) { const w = B.P[d.i]; act(d.i, w.A > .62 && w.B > .62 ? 't' : 'f'); } }
  function act(i, k) { const w = B.P[i]; if (w.st !== 1 || (B.op && B.op.i === i) || B.qn.some(q => q.i === i)) return; if (B.op) { if (B.qn.length < 2) B.qn.push({ i, k }); return; } run({ i, k }); }
  function run(o) { const w = B.P[o.i]; if (!w) return; B.op = { ...o, t: 0, u: 0 }; if (o.k === 't') B.op.j = B.P.filter(q => q.st === 2).length; if (M.sess) M.sess.sent(1); }
  const DUR = { l: .85, f: .72, t: .85 };
  function doneOp() {
    const o = B.op, w = B.P[o.i]; B.op = null; if (o.k === 'l') { w.st = 1; sfx('water', { at: at(), vol: .3, rate: 1.7 }); } if (o.k === 'f') { w.s ^= 1; sfx('water', { at: at(), vol: .28, rate: 1.8 }); if (M.sess) { const d = w[face(w)]; M.sess.buzz(12); if (d > 1.32) M.sess.say('اتحرقت من هنا 😅'); else if (d < .58) M.sess.say('لسه نيّة، اتقلبت بدري'); else if (d > .74) M.sess.say('وشها تمام 👌'); } } if (o.k === 't') { w.st = 2; w.j = o.j; sfx('cutlery', { at: at(), vol: .35 }); if (M.sess) { M.sess.buzz(12); const lo = Math.min(w.A, w.B); if (lo < .58) M.sess.say('دي لسه نيّة من جوه 😬'); } }
    if (!M.sess) return; M.sess.sent(1); if (B.ph === 'lay') { const n = B.P.findIndex(q => q.st === 0); if (n >= 0) run({ i: n, k: 'l' }); else { B.ph = 'cook'; B.t = 0; } return; } if (B.qn.length) { const q = B.qn.shift(); if (B.P[q.i].st === 1) return run(q); } if (B.P.every(q => q.st === 2)) finish();
  }
  function finish() {
    B.ph = 'end'; B.t = 0; M.sess.sent(1); const D = B.P.flatMap(w => [w.A, w.B]), bn = B.P.filter(w => Math.max(w.A, w.B) > 1.35).length, rw = B.P.filter(w => Math.min(w.A, w.B) < .6).length, e = D.reduce((s, d) => s + Math.max(0, Math.abs(d - 1) - .12), 0) / 8, stars = bn + rw === 0 && e < .10 ? 3 : bn + rw <= 1 && e < .24 ? 2 : 1;
    setTimeout(() => M.sess && B && M.sess.done({ stars, q: stars, head: stars === 3 ? 'شوي معلمين 🔥' : stars === 2 ? 'طعمها حلو 😋' : bn ? 'اتفحمت شوية 😅' : 'محتاجة نار كمان 😬', text: bn ? 'اقلبها أول ما دخانها يزيد' : rw ? 'سيبها على النار أكتر قبل ما تقلب' : 'الطبق في إيدك، حطه على السفرة أو أكّل حبيبك' }), 1100);
  }

  const home = V(.10, 1.13, .19), pt = V(), gp = V();
  function tick(dt, mine) {
    if (!B) return; uT.value = (uT.value + dt) % 600; B.t += dt; const g = obj().userData.grill;
    /* النار */
    if (B.ph === 'fan') { B.fs += (B.fx - B.fs) * Math.min(1, dt * 16); if (mine) { const k = Math.min(B.sw, dt * 3.2); B.sw *= Math.exp(-dt * 6); B.h = cl(B.h + k * .125 * (1 - B.h * .35) - dt * .012, .06, 1); if (B.h > .96 && B.t > 1) { B.h = 1; B.ph = 'ready'; B.t = 0; B.on = 0; dn = null; sfx('spray', { at: at(), vol: .3, rate: .6 }); M.sess.buzz(20); M.sess.sent(1); } } B.vs = (B.vs || 0) + (Math.abs(B.fx - B.fs) * 9 - (B.vs || 0)) * Math.min(1, dt * 9); if (B.vs > .25 && Math.random() < dt * 26 * B.h) sparks.add((Math.random() - .5) * .5, .80, (Math.random() - .5) * .22, (Math.random() - .5) * .3, .5 + Math.random() * .8, -.1 - Math.random() * .3, .0016 + Math.random() * .0012, .6, .3, 0); if (B.vs > .5 && (B.ws = (B.ws || 0) - dt) <= 0) { B.ws = .26; sfx('blanket', { at: at(), vol: .2, rate: 1.7 }); } }
    else if (mine) B.h = Math.max(.72, B.h - dt * .010); g.uH.value += (B.h - g.uH.value) * Math.min(1, dt * 6); glow = g.uH.value;
    if (mine && B.ph === 'ready' && B.t > .55) { B.ph = 'lay'; run({ i: 0, k: 'l' }); }
    /* التسوية */
    let siz = 0, smoke = 0; B.P.forEach((w, i) => { if (w.st !== 1) return; const off = B.op && B.op.i === i ? .25 : 1, r = B.h * HOT[i] * .150 * off; w[under(w)] += dt * r; const d = w[under(w)]; siz++; const sk = .25 + sm((d - .55) / .4) * 1.1 + sm((d - 1.15) / .3) * 2; smoke += sk; if ((w.sk = (w.sk || Math.random()) - dt * sk * 2.1) < 0) { w.sk = 1; const p = puff.find(p => p.t <= 0); if (p) { p.t = p.m = 1.5 + Math.random() * .6; p.x = PX[i] + (Math.random() - .5) * .05; p.y = TOP + .015; p.z = (Math.random() - .5) * .16; p.k = d > 1.25 ? .32 : .10 + .12 * sm((d - .5) / .5); p.c = d > 1.25 ? '#6a645e' : '#d8d3cc'; p.s.material.color.set(p.c); p.s.visible = true; } }
      if (d > .3 && Math.random() < dt * 1.5) { drops.add(PX[i] + (Math.random() - .5) * .03, TOP - .02, (Math.random() - .5) * .16, 0, 0, 0, .0026, .3, .79, 0); if (Math.random() < .45) { const f = flame.find(f => f.t <= 0); if (f) { f.t = f.m = .35 + Math.random() * .5; f.x = PX[i] + (Math.random() - .5) * .04; f.z = (Math.random() - .5) * .16; f.h = .07 + Math.random() * .07; } } } });
    if (siz !== B.siz) { B.siz = siz; siz ? ctx.loopOn('chbbq', 'fry', { at: at(), far: 12, vol: .25 + siz * .11 }) : ctx.loopOff('chbbq', .3); } if (!B.fl && B.h > .4) { B.fl = 1; ctx.loopOn('chbbqf', 'fire', { at: at(), far: 10, vol: .35 }); }
    puff.forEach(p => { if (p.t <= 0) { p.s.visible = false; return; } p.t -= dt; const a = 1 - p.t / p.m; p.s.position.set(p.x + a * a * .22 + Math.sin(uT.value * 2 + p.z * 40) * .012 * a, p.y + a * .5, p.z - a * .16); const k = .035 + a * .17; p.s.scale.set(k, k, 1); p.s.material.opacity = p.k * sm(a * 6) * (1 - a) * 1.5; });
    flame.forEach(f => { if (f.t <= 0) { f.s.visible = false; return; } f.t -= dt; const a = f.t / f.m, h = f.h * sm(a * 3) * sm((1 - a) * 6) * (.8 + .3 * Math.sin(uT.value * 31 + f.x * 50)); f.s.visible = true; f.s.position.set(f.x, .785, f.z); f.s.scale.set(h * .62, h * 1.6, 1); f.s.material.opacity = .85; });
    drops.tick(dt); sparks.tick(dt);
    /* الماشة */
    const o = B.op; let grip = 0, roll = 0; if (o) { o.t += dt; const k = o.u = cl(o.t / DUR[o.k], 0, 1), w = B.P[o.i]; at0(o, w, k); pt.copy(_a).add(V(0, .010, o.i === 1 ? .05 : .055)); if (k < .22) pt.lerpVectors(B.t0 || (B.t0 = B.tip.clone()), pt, sm(k / .22)); else B.t0 = null; grip = k > .18 && k < .9 ? 1 : 0; roll = o.k === 'f' ? sm((k - .25) / .5) * (k < .9 ? 1 : 0) : 0; if (k >= 1) { B.t0 = null; doneOp(); } } else { B.t0 = null; pt.copy(home); if (B.ph === 'end') pt.set(-.22, 1.16, .22); else if (dn && dn.i >= 0) pt.set(PX[dn.i], TOP + .055, .06); }
    if (!B) return; B.tip.lerp(pt, Math.min(1, dt * (o ? 22 : 9))); B.gr += (grip - B.gr) * Math.min(1, dt * 18); B.roll += (roll - B.roll) * Math.min(1, dt * 16);
    B.P.forEach((w, i) => { const m = pc[i], u = m.userData.u; u.uA.value = w.A; u.uB.value = w.B; if (o && o.i === i && B.op === o) { at0(o, w, o.u); m.position.copy(_a); m.quaternion.copy(_q); } else rest(w, i, m); });
    const lay = B.ph !== 'fan' && B.ph !== 'ready'; const empt = B.P.every(w => w.st > 0); raw.visible = !empt; dish.visible = empt; fn.visible = !lay && B.ph === 'fan'; tg.visible = !fn.visible;
    if (fn.visible) { const w = cl((B.fx - B.fs) * 6, -.8, .8); fn.position.set(B.fs + .02, .985, .30); fn.rotation.set(-.62, w * .9, -w * .35, 'YXZ'); }
    dir(B.tip); tg.position.copy(gp); tg.quaternion.setFromUnitVectors(Z, pt).multiply(new THREE.Quaternion().setFromAxisAngle(Z, B.roll * 2.0)); tg.userData.open(1 - B.gr);
  }
  // اتجاه الماشة: من فوق ومن قدام
  function dir(tip) { pt.set(-.10 - cl(tip.x, -.3, .6) * .25, -.60, -.75).normalize(); gp.copy(tip).addScaledVector(pt, -.285); }
  function rest(w, i, m) { if (w.st === 1) { m.position.set(PX[i], TOP + (i === 1 ? .0170 : .0190), 0); m.rotation.set(0, i === 1 ? .35 : (i - 1.5) * .03, w.s * Math.PI, 'YXZ'); m.scale.setScalar(BIG); } else { spotOn(w.st === 2 ? w.j : i, w.st === 2 ? .050 : .028, m.position); m.position.add(_b.set(...TRAY)); m.rotation.set(0, 0, w.s * Math.PI, 'YXZ'); m.scale.setScalar(BIG); } }
  function at0(o, w, k) {   // مكان الحتة وهي في الماشة
    const i = o.i, P = V(), Q = new THREE.Quaternion(), tmp = { position: P, rotation: new THREE.Euler(), scale: V() }, gr = () => { rest({ st: 1, s: w.s }, i, tmp); Q.setFromEuler(tmp.rotation); return P.clone(); }, pl = (st, j) => { rest({ st, s: w.s, j }, i, tmp); return P.clone(); }, h = sm((k - .22) / .66);
    if (o.k === 'f') { gr(); _a.copy(P); _a.y += Math.sin(Math.PI * h) * .085; _q.copy(Q).multiply(new THREE.Quaternion().setFromAxisAngle(Z, Math.PI * h)); return; }
    const a = o.k === 'l' ? pl(0, i) : gr(), b = o.k === 'l' ? gr() : pl(2, o.j); _a.lerpVectors(a, b, h); _a.y += Math.sin(Math.PI * h) * .11; _q.setFromEuler(new THREE.Euler(0, 0, w.s * Math.PI));
  }

  function pose(c, F, dt, mine) {
    if (!B || !G) return; if (B.ph === 'end') tg.visible = !(mine && M.away()); const { f, D: Q, pole } = F, L = (x, y, z) => G.localToWorld(V(x, y, z)), T = []; const wq = obj().getWorldQuaternion(new THREE.Quaternion()), eye = mine && L(.06, 1.24, .70);
    if (fn.visible) { const q = fn.quaternion.clone().premultiply(wq), up = V(0, 1, 0).applyQuaternion(q); T.push(['R', L(fn.position.x, fn.position.y, fn.position.z).addScaledVector(up, -.055), Q(-1, .15, .25), V(0, 0, -1).applyQuaternion(q), pole('R', -.4), 1]); }
    else { const d = V(0, 0, 1).applyQuaternion(tg.quaternion).applyQuaternion(wq), sd = V(-1, 0, 0).applyQuaternion(tg.quaternion).applyQuaternion(wq); const r = B.roll * .9; T.push(['R', L(gp.x, gp.y, gp.z).addScaledVector(d, .075), d.clone().multiplyScalar(.75).add(Q(-.55, -.1, 0)), Q(-.35 + r * .3, -.9 + r * 1.1, .1), pole('R', -.35), .82]); void sd; }
    const p = B.ph === 'end' ? sm(B.t / .5) : 0; T.push(['L', L(-.34, .96 + .04 * p, .335), Q(.1, .1, 1), Q(0, -1, 0), pole('L', -.3), .35]);
    hold(c, f, T, .05, dt, eye);
  }
  const PH = ['fan', 'ready', 'lay', 'cook', 'end'];
  const enc = () => `${PH.indexOf(B.ph)}${enc1(B.h)}${enc1(B.fx + .5)}${B.op ? B.op.i + B.op.k + enc1(B.op.u) : '---'}` + B.P.map(w => `${w.st}${w.s}${w.j ?? 0}${enc1(w.A / 2)}${enc1(w.B / 2)}`).join('');
  return Object.assign(M, {
    away: () => !!B && B.ph === 'end' && B.t > .45,
    enc, obj: () => G || (build(), G), down, move, up, tick, pose, warm: build,
    // الفحم بيفضل منوّر شوية وبعدين بيطفي
    idle(dt) { if (glow > 0 && obj() && obj().userData.grill) { glow = Math.max(0, glow - dt * .02); obj().userData.grill.uH.value = glow; uT.value += dt; } },
    cam: (port, a) => ({ o: G, t: V(port ? .155 : .14, .955, .01), d: .90, p: .98, w: port ? .48 : .56, h: port ? .40 : .29 }),
    first: () => `0${enc1(.06)}${enc1(.5)}---` + PX.map(() => '00000').join(''),
    open() { if (!build()) return false; begin(); return true; },
    follow(c, s) {
      if (!build()) return; if (!B) begin(); const ph = PH[+s[0]]; if (ph !== B.ph) { B.ph = ph; B.t = 0; } B.h = dec1(s[1]); B.fx = dec1(s[2]) - .5; const o = s.slice(3, 6);
      B.P.forEach((w, i) => { const q = s.slice(6 + i * 5, 11 + i * 5); w.st = +q[0]; w.s = +q[1]; w.j = +q[2]; w.A = dec1(q[3]) * 2; w.B = dec1(q[4]) * 2; });
      if (o !== '---') { const i = +o[0], k = o[1], u = dec1(o[2]); if (!B.op || B.op.i !== i || B.op.k !== k) { B.op = null; if (u < .9) { run({ i, k }); B.op.t = u * DUR[k]; } } } else B.op = null;
    },
    close() { end(); dn = null; M.sess = null; },
    title: () => !B ? '' : B.ph === 'fan' ? '🔥 ولّع الفحم' : `🍖 الشوي ${B.P.filter(w => w.st === 2).length} من 4`, prog: () => !B ? 0 : B.ph === 'fan' ? B.h * .3 : .3 + .7 * B.P.reduce((s, w) => s + Math.min(1, w.A) + Math.min(1, w.B), 0) / 8,
    hint: () => { if (!B) return ''; if (B.ph === 'fan') return 'هوّي على الفحم يمين وشمال'; if (B.ph !== 'cook') return ''; const i = B.P.findIndex((w, i) => w.st === 1 && w[under(w)] > .84 && !(B.op && B.op.i === i)); if (i < 0) return B.t < 2.5 ? 'استنى الوش اللي تحت يستوي' : ''; const w = B.P[i]; return w[face(w)] > .62 ? `${NAME[i]} استوت، دوس عليها تطلع` : `${NAME[i]} دخانها طلع، دوس عليها تتقلب`; },
    _t: { get B() { return B; }, PX, act, home },
  });
}
