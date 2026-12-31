// 🧕 حركات دادة سعاد وحاجاتها (نسخة 211، طلب محمد: «عايزها تكون واقعية أكتر»): المقشة والمساحة نفس بتوع ركن النضافة وبيلمسوا الأرض،
// والجاروف بيلم الكومة، والمساحة بتتبلّ في الجردل، والفوطة على سطح الحاجة نفسه، والمكواة ماشية على القميص والكرمشة بتروح وراها.
// كل حركة محسوبة من وقت بدايتها على الساعة المشتركة، فالموبايلين شايفين نفس اللحظة. مين بيقرر تعمل إيه في maid.js.
import * as THREE from 'three';
import { basket as lineBasket } from './cloth.js?v=256';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), DN = V(0, -1, 0), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, sm = t => { t = clamp(t); return t * t * (3 - 2 * t); }, PI = Math.PI;
// داخل وطالع بالراحة: من a لـ b
const io = (t, a, b, r = .5) => sm((t - a) / r) * (1 - sm((t - b + r) / r));
export const HOOK = [2.86, .06];   // الشماعة اللي بتعلّق عليها الشال والشنطة جنب ركن النضافة

export function initMaidAct(ctx) {
  const { scene, sfx, world } = ctx;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z), cyl = (a, b, h, m, x, y, z, n = 14, open = false) => mesh(new THREE.CylinderGeometry(a, b, h, n, 1, open), m, x, y, z);
  const G = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };
  const STEEL = M('#b4bac0', { metalness: .8, roughness: .3 }), RED = M('#b0332b'), BLUE = M('#3d7fc2', { roughness: .45, side: THREE.DoubleSide }), WOOD = M('#a7774a'), BLACK = M('#23201f', { roughness: .55 }), SHAWL = M('#2b2a33', { roughness: .95, side: THREE.DoubleSide }), APR = M('#e6ddcf', { roughness: .95, side: THREE.DoubleSide }), WHITE = M('#f3f1ec', { roughness: .4 });
  // قماشة مدلدلة من فوق (شال أو مريلة على الشماعة أو في الإيد)
  const drape = (w, h, m, fold = 5) => { const g = new THREE.PlaneGeometry(w, h, 14, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = .5 - p.getY(i) / h, x = p.getX(i); p.setX(i, x * (.35 + u * .65)); p.setZ(i, Math.sin(x / w * fold * PI * 2) * .022 * (.4 + u)); p.setY(i, p.getY(i) - h / 2 - Math.abs(Math.sin(x / w * 4)) * .03 * u); } g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.castShadow = true; return G(o); };
  // قميص مفرود: شكله من رسمة، وكرمشته بتتفرد
  const shirtTex = {}; const shirtT = c => shirtTex[c] || (shirtTex[c] = (() => { const k = document.createElement('canvas'); k.width = 192; k.height = 256; const x = k.getContext('2d'); x.fillStyle = c; x.beginPath(); x.moveTo(62, 12); x.quadraticCurveTo(96, 34, 130, 12); x.lineTo(186, 52); x.lineTo(164, 98); x.lineTo(146, 88); x.lineTo(148, 250); x.lineTo(44, 250); x.lineTo(46, 88); x.lineTo(28, 98); x.lineTo(6, 52); x.closePath(); x.fill(); x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 2; x.beginPath(); x.moveTo(96, 26); x.lineTo(96, 250); x.stroke(); x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(96, 50 + i * 36, 3, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t; })());
  const COLS = ['#8fb7d9', '#e7d9c3', '#c98a94', '#7d9c86'];
  const shirt = () => { const g = new THREE.PlaneGeometry(.40, .54, 16, 20); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: shirtT(COLS[0]), alphaTest: .5, roughness: .95, side: THREE.DoubleSide })); o.castShadow = o.receiveShadow = true; o.userData.n = Array.from({ length: g.attributes.position.count }, (_, i) => { const p = g.attributes.position, x = p.getX(i), z = p.getZ(i); return (Math.sin(x * 47 + z * 21) * Math.sin(z * 38 - x * 17) + Math.sin(x * 91 - z * 63) * .5) * .5 + .5; }); return o; };
  const folded = (n = 1) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const o = box(.26, .035, .2, M(COLS[i % 4], { roughness: .95 }), Math.sin(i * 4) * .008, .018 + i * .037, 0); o.rotation.y = Math.sin(i * 7) * .06; g.add(o); } return g; };
  const heap = (r = .15) => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const o = mesh(new THREE.IcosahedronGeometry(r * .6, 1), M(COLS[i % 4], { roughness: 1, flatShading: true })); o.position.set(Math.cos(i * 2.2) * r * .5, .02 + (i % 3) * .035, Math.sin(i * 2.2) * r * .5); o.scale.set(1.2, .5, 1); o.rotation.set(i, i * 2, i); g.add(o); } return g; };

  const T = {
    cloth: () => { const g = new THREE.PlaneGeometry(.2, .2, 7, 7); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 40) * .006 + Math.cos(p.getZ(i) * 34) * .005); g.computeVertexNormals(); const o = new THREE.Mesh(g, M('#e8c65a', { roughness: 1, side: THREE.DoubleSide })); o.castShadow = true; return G(o); },
    // جاروف بعصاية طويلة عشان متوطّيش
    pan: () => G(cyl(.011, .011, .78, STEEL, 0, .47, -.02, 8), box(.26, .012, .2, RED, 0, .01, .1), box(.26, .07, .012, RED, 0, .04, 0), box(.012, .05, .2, RED, -.13, .03, .1), box(.012, .05, .2, RED, .13, .03, .1), cyl(.017, .017, .11, BLACK, 0, .83, -.02, 10)),
    bucket: () => { const g = G(cyl(.155, .125, .26, BLUE, 0, .13, 0, 20, true), cyl(.125, .125, .01, BLUE, 0, .008, 0, 20)); const w = new THREE.Mesh(new THREE.CircleGeometry(.147, 22), new THREE.MeshStandardMaterial({ color: '#8fb8c9', roughness: .08, transparent: true, opacity: .85 })); w.rotation.x = -PI / 2; w.position.y = .2; g.add(w); const h = new THREE.Mesh(new THREE.TorusGeometry(.152, .005, 6, 22, PI), STEEL); h.position.y = .25; h.castShadow = true; g.add(h); g.userData.h = h; return g; },
    basket: () => { const g = G(cyl(.24, .19, .22, M('#c9a46a', { roughness: .9, side: THREE.DoubleSide }), 0, .11, 0, 18, true), cyl(.19, .19, .01, M('#b58f56'), 0, .01, 0, 18)); const c = heap(.2); c.position.y = .16; g.add(c); g.userData.c = c; return g; },
    bag: () => { const g = G(box(.27, .19, .1, BLACK, 0, -.31, 0), box(.275, .07, .106, M('#2e2a28', { roughness: .5 }), 0, -.235, 0), box(.03, .025, .01, M('#c9a94f', { metalness: .8, roughness: .3 }), 0, -.27, .054)); const s = new THREE.Mesh(new THREE.TorusGeometry(.095, .009, 6, 20, PI), BLACK); s.scale.y = 1.9; s.position.y = -.205; s.castShadow = true; g.add(s); return g; },
    shawl: () => drape(.5, .62, SHAWL), apron: () => drape(.4, .55, APR, 3),
    board: () => { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-.17, -.55); s.lineTo(-.17, .22); s.quadraticCurveTo(-.15, .58, 0, .6); s.quadraticCurveTo(.15, .58, .17, .22); s.lineTo(.17, -.55); s.quadraticCurveTo(0, -.6, -.17, -.55); const e = new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 10 }); e.rotateX(PI / 2); const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'); x.fillStyle = '#9fb6c4'; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(255,255,255,.35)'; for (const [a, b] of [[16, 16], [48, 48]]) { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(k); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 7); t.colorSpace = THREE.SRGBColorSpace; const top = new THREE.Mesh(e, new THREE.MeshStandardMaterial({ map: t, roughness: .95 })); top.castShadow = top.receiveShadow = true; top.position.y = .86; g.add(top); for (const q of [-1, 1]) { const l = cyl(.012, .012, 1.06, STEEL, 0, .42, 0, 8); l.rotation.x = q * .62; g.add(l); const f = cyl(.012, .012, .34, STEEL, 0, .012, q * .30, 8); f.rotation.z = PI / 2; g.add(f); } g.add(box(.13, .012, .2, STEEL, 0, .84, .72)); return g; },
    iron: () => { const s = new THREE.Shape(); s.moveTo(-.05, -.1); s.lineTo(.05, -.1); s.quadraticCurveTo(.055, .04, 0, .12); s.quadraticCurveTo(-.055, .04, -.05, -.1); const p = new THREE.ExtrudeGeometry(s, { depth: .014, bevelEnabled: false }); p.rotateX(PI / 2); p.translate(0, .014, 0); const b = new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: -.004, bevelThickness: .012, bevelSegments: 2 }); b.rotateX(PI / 2); b.scale(.9, 1, .9); b.translate(0, .07, 0); const h = new THREE.Mesh(new THREE.TorusGeometry(.052, .013, 8, 16, PI), BLACK); h.rotation.y = PI / 2; h.position.y = .078; h.castShadow = true; return G(mesh(p, STEEL), mesh(b, M('#4d7fa8', { roughness: .35 })), h, cyl(.008, .008, .05, BLACK, 0, .07, -.11, 6)); },
    shirt, folded: () => folded(3), pot: () => G(cyl(.13, .12, .14, STEEL, 0, 0, 0, 20, true), (() => { const f = new THREE.Mesh(new THREE.CircleGeometry(.125, 18), M('#c0592a', { roughness: .8 })); f.rotation.x = -PI / 2; f.position.y = .04; return f; })()),
    spoon: () => { const h = mesh(new THREE.SphereGeometry(.03, 8, 6), WOOD); h.scale.set(1, .4, 1.4); return G(cyl(.008, .008, .32, WOOD, 0, .16, 0, 6), h); },
    hang: () => { const g = new THREE.PlaneGeometry(.4, .44, 8, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * .014 * (1 - p.getY(i) * 1.6)); g.computeVertexNormals(); const o = new THREE.Mesh(g, M('#8fb7d9', { roughness: .95, side: THREE.DoubleSide })); o.castShadow = true; return G(o); },
    bottle: () => { const n = mesh(new THREE.ConeGeometry(.022, .05, 10), M('#e7b98a'), 0, .09, 0); return G(cyl(.03, .03, .14, M('#f4f4f4', { transparent: true, opacity: .85 }), 0, 0, 0, 10), n); },
    tray: () => { const r = new THREE.Mesh(new THREE.TorusGeometry(.17, .008, 6, 26), STEEL); r.rotation.x = PI / 2; r.position.y = .012; const b = G(cyl(.085, .05, .055, WHITE, 0, .034, 0, 22, true), cyl(.05, .05, .006, WHITE, 0, .008, 0, 18)), l = new THREE.Mesh(new THREE.CircleGeometry(.08, 22), M('#d99a3e', { roughness: .25 })); l.rotation.x = -PI / 2; l.position.y = .052; b.add(l); b.position.y = .012; return G(cyl(.17, .165, .012, STEEL, 0, .006, 0, 26), r, b); },
    dish: () => { const f = mesh(new THREE.SphereGeometry(.1, 18, 8, 0, PI * 2, 0, PI / 2), M('#d8a24a', { roughness: .85 })); f.scale.y = .38; f.position.y = .016; return G(cyl(.155, .1, .022, WHITE, 0, .008, 0, 28), f); },
    tissue: () => { const g = new THREE.PlaneGeometry(.09, .09, 4, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(i * 2.3) * .008); g.computeVertexNormals(); return G(new THREE.Mesh(g, M('#ffffff', { roughness: 1, side: THREE.DoubleSide }))); },
  };
  const P = {};
  const prop = k => { let o = P[k]; if (!o) { o = P[k] = T[k.replace(/\d$/, '')](); scene.add(o); } o.visible = true; o.userData.on = 1; return o; };
  const off = () => { for (const k in P) { const o = P[k]; if (!o.userData.on) o.visible = false; o.userData.on = 0; } };

  /* ---------------- الشماعة ---------------- */
  let rack = null, hS = null, hA = null, hB = null, hP = null;
  function hook() {
    if (rack) return rack; rack = new THREE.Group(); rack.add(box(.42, .07, .02, WOOD, 0, 1.62, 0)); for (const x of [-.14, 0, .14]) { const h = cyl(.008, .008, .07, STEEL, x, 1.60, .035, 8); h.rotation.x = PI / 2 - .35; rack.add(h, mesh(new THREE.SphereGeometry(.013, 8, 6), STEEL, x, 1.613, .068)); }
    hS = T.shawl(); hS.position.set(-.14, 1.605, .06); hA = T.apron(); hA.position.set(0, 1.605, .06); hB = T.bag(); hB.position.set(.15, 1.60, .075); hB.scale.setScalar(.95); hP = T.pan(); hP.position.set(.05, 0, .10); hP.rotation.y = .3; hP.rotation.x = -.05; rack.add(hS, hA, hB, hP);
    rack.position.set(HOOK[0], 0, HOOK[1]); scene.add(rack); return rack;
  }

  /* ---------------- لبسها: الشال والمريلة بيتلبسوا ويتقلعوا بالراحة ---------------- */
  // cut: كل اللي تحت الارتفاع ده (بالمتر من رجلها) مش باين
  function dress(ch) {
    if (ch._md && ch._md.model === ch.model) return ch._md; const D = ch._md = { model: ch.model, sh: null, ap: null, us: { value: 9 }, ua: { value: 9 }, uo: { value: 0 } };
    ch.model.traverse(o => { if (!o.isMesh) return; const n = o.material && o.material.name || ''; const cutM = u => { const m0 = o.material, m = m0.clone(); m.side = THREE.DoubleSide; m.onBeforeCompile = (s, r) => { m0.onBeforeCompile.call(m, s, r); s.uniforms.uCut = u; s.vertexShader = 'varying float vMy;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vMy = (modelMatrix * vec4(transformed, 1.)).y;'); s.fragmentShader = 'varying float vMy; uniform float uCut;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if (vMy < uCut) discard;'); }; m.customProgramCacheKey = () => m0.customProgramCacheKey() + '|maidcut'; o.material = m; }; if (/_shawl/.test(n)) { D.sh = o; cutM(D.us); o.material.map = null; o.material.color.set('#2b2a33'); o.material.roughness = .95; } if (/_apron/.test(n)) { D.ap = o; cutM(D.ua); } });
    return D;
  }
  // out = خارجة: شال من غير مريلة. وقت التغيير (act = change) الاتنين بيتحركوا
  function wear(ch, S, t) {
    const D = dress(ch), out = !!(S.w && S.w.out); let s = out ? 0 : 9, a = out ? 9 : 0; const y = ch.pos.y;
    if (S.act === 'don') { s = lerp(.7, 1.75, sm((t - 1.6) / 1.3)); if (t > 2.9) s = 9; a = t < 5.4 ? 9 : lerp(1.42, .35, sm((t - 5.4) / 1.2)); if (t > 6.6) a = 0; }
    if (S.act === 'doff') { a = t < .9 ? 0 : lerp(.35, 1.42, sm((t - .9) / 1)); if (t > 1.9) a = 9; s = t < 3.9 ? 9 : lerp(1.75, .7, sm((t - 3.9) / 1.3)); if (t > 5.2) s = 0; }
    D.us.value = s + (s < 9 ? y : 0); D.ua.value = a + (a < 9 ? y : 0); if (D.sh) D.sh.visible = s < 8; if (D.ap) D.ap.visible = a < 8;
    if (rack) { hS.visible = S.act === 'don' ? t > 4.1 : S.act === 'doff' ? t < 3.1 : !out; hA.visible = S.act === 'don' ? t < 4.6 : S.act === 'doff' ? t > 2.6 : out; hB.visible = S.act === 'don' ? t > .8 : S.act === 'doff' ? t < 6.0 : !out; hP.visible = !(S.hold === 'broom'); }
  }

  /* ---------------- أدوات الرسم ---------------- */
  const _f = V(), _l = V(), _a = V(), _b = V(), _q = new THREE.Quaternion();
  const frame = c => { _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); };
  const at = (c, fw, sd, y, o = V()) => o.set(c.pos.x + _f.x * fw + _l.x * sd, c.pos.y + y, c.pos.z + _f.z * fw + _l.z * sd);
  const D3 = (l, u, f, o = V()) => o.set(0, u, 0).addScaledVector(_l, l).addScaledVector(_f, f);   // اتجاه: شمالها، فوق، قدامها
  const bn = (c, n, o = V()) => { const b = c.model.getObjectByName('Bip01_' + n); return b ? b.getWorldPosition(o) : o.copy(c.pos); };
  const upd = c => c.root.updateMatrixWorld(true);
  // إيد لنقطة بالتدريج w (0 سايبة مكانها)
  function hand(c, side, p, fing, palm, pole, g = .5, w = 1) {
    if (w < .02) return; const f = fing.clone().normalize(), n = palm.clone(); n.addScaledVector(f, -n.dot(f)).normalize(); const W = p.clone().addScaledVector(f, -.085).addScaledVector(n, -.03);
    if (w < .995) W.lerpVectors(bn(c, side + '_Hand'), W, w); if (!c.armIK(side, W, pole.clone().normalize())) return; c.handTo(side, f, n, w); c.grip(side, g * w + .12 * (1 - w));
  }
  const poleOf = s => D3(s === 'L' ? .8 : -.8, -1, -.15);
  const every = (c, k, sec, dt) => { const m = c._mev || (c._mev = {}); if ((m[k] = (m[k] || 0) - dt) < 0) { m[k] = sec; return true; } return false; };
  const play = (c, k, vol, rate = 1) => sfx(k, { at: { x: c.pos.x, z: c.pos.z }, vol: vol * (c._quiet ? .35 : 1), rate, far: 8, near: 1 });

  /* ---------------- البقع المبلولة ---------------- */
  const wets = []; const blob = () => { const g = new THREE.CircleGeometry(.85, 36), p = g.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), r = .82 + Math.sin(a * 3) * .12 + Math.sin(a * 5 + 1) * .08; p.setXY(i, p.getX(i) * r, p.getY(i) * r); } const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#cfe3ea', roughness: .04, metalness: .15, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); o.rotation.x = -PI / 2; o.position.y = .010; o.renderOrder = 2; scene.add(o); return o; };
  function wetAt(x, z) { let w = wets.find(q => Math.hypot(q.o.position.x - x, q.o.position.z - z) < .35); if (!w) { w = wets.length < 9 ? (wets.push({ o: blob(), k: 0 }), wets[wets.length - 1]) : wets.reduce((a, b) => (a.k < b.k ? a : b)); w.o.position.x = x; w.o.position.z = z; w.o.rotation.z = Math.random() * 6; w.k = 0; } w.on = 1; }
  // كومة التراب
  let pile = null; const pileM = () => { if (!pile) { pile = new THREE.Group(); const c = mesh(new THREE.SphereGeometry(.09, 14, 6, 0, PI * 2, 0, PI / 2), M('#8d8272', { roughness: 1 })); c.scale.y = .28; pile.add(c); for (let i = 0; i < 16; i++) { const o = mesh(new THREE.IcosahedronGeometry(.008 + (i % 3) * .004, 0), M(['#6f665a', '#c2b28f', '#ebe4d4', '#a39a8c'][i % 4], { roughness: 1 })), a = i * 2.4, r = .03 + (i % 5) * .02; o.position.set(Math.cos(a) * r, .02 - r * .12, Math.sin(a) * r); pile.add(o); } scene.add(pile); } return pile; };
  // بخار المكواة
  const steam = []; function puff(p, n = 1, y = .3, c = '#ffffff', s = .03) { for (let i = 0; i < n; i++) { let q = steam.find(e => e.t > 1.3); if (!q) { if (steam.length > 13) return; q = { o: new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })), v: V(), t: 9 }; scene.add(q.o); steam.push(q); } q.t = 0; q.s = s; q.o.material.color.set(c); q.o.position.copy(p).add(_a.set((Math.random() - .5) * .08, 0, (Math.random() - .5) * .08)); q.v.set((Math.random() - .5) * .1, y, (Math.random() - .5) * .1); } }
  function fx(dt, home) {
    for (const w of wets) { w.k = w.on ? Math.min(1, w.k + dt * .7) : Math.max(0, w.k - dt / 75); w.on = 0; w.o.visible = home && w.k > .01; w.o.material.opacity = w.k * .32; }
    for (const q of steam) { if (q.t > 1.3) { q.o.visible = false; continue; } q.t += dt; q.o.visible = home; q.o.position.addScaledVector(q.v, dt); q.o.scale.setScalar(q.s * (.6 + q.t * 1.8)); q.o.material.opacity = .28 * (1 - q.t / 1.3); }
  }

  /* ---------------- الحركات ---------------- */
  // الشغلانة اللي واقفة عند الشماعة: قلع الشال ولبس المريلة (don) والعكس وهي مروّحة (doff)
  function change(c, S, t, dt) {
    const H = x => V(HOOK[0] + x, 1.58, HOOK[1] + .08), sh = V().copy(bn(c, 'Spine1')), chest = (sd, y, fw = .17) => sh.clone().addScaledVector(_l, sd).addScaledVector(_f, fw).setY(c.pos.y + y);
    const both = (p, y0, y1, w, spread = .14, g = .75) => { for (const [s, k] of [['L', 1], ['R', -1]]) hand(c, s, chest(k * lerp(p, spread, 1), lerp(y0, y1, 1), .2), D3(-k * .5, .5, .6), D3(-k * .6, 0, -.7), D3(k * .45, -1, -.1), g, w); };
    const toHook = (x, w) => { c.lean('Bip01_Spine1', _f, .06 * w); upd(c); hand(c, 'R', H(x), D3(0, .4, .9), D3(0, -.8, .4), poleOf('R'), .7, w); };
    if (S.act === 'don') {
      if (t < 1.4) { toHook(.15, io(t, 0, 1.4, .5)); if (t < .8) { const b = prop('bag'); c.palm('R', b.position); b.rotation.set(0, c.yaw, 0); } }
      else if (t < 3.1) { const k = sm((t - 1.6) / 1.3); both(.12, 1.18, lerp(1.2, 1.5, k), io(t, 1.4, 3.3, .4), lerp(.10, .16, k)); if (every(c, 'cl', .9, dt)) play(c, 'cloth', .4); }
      else if (t < 4.6) { toHook(-.14, io(t, 3.1, 4.6, .5)); if (t < 4.1) { const b = prop('shawl'); c.palm('R', b.position); b.rotation.set(0, c.yaw, 0); } }
      else if (t < 6.6) { if (t < 5.4) { toHook(0, io(t, 4.3, 5.4, .3)); } else { const k = sm((t - 5.4) / 1.2); both(.12, 1.35, lerp(1.38, 1.0, k), io(t, 5.4, 6.8, .25), .15); } if (t > 4.6 && t < 5.6) { const b = prop('apron'); c.palm('R', b.position); b.rotation.set(0, c.yaw, 0); b.position.addScaledVector(_f, .02); } if (every(c, 'cl', 1.1, dt)) play(c, 'cloth', .35); }
      else tie(c, io(t, 6.6, 8.6, .5), t);
    } else {
      if (t < .9) tie(c, io(t, 0, 1.0, .35), t); else if (t < 2) both(.12, 1.0, lerp(1.0, 1.38, sm((t - .9) / 1)), io(t, .8, 2.1, .25), .15);
      else if (t < 2.9) { toHook(0, io(t, 1.9, 3.0, .35)); if (t < 2.6) { const b = prop('apron'); c.palm('R', b.position); b.rotation.set(0, c.yaw, 0); } }
      else if (t < 5.3) { if (t < 3.8) { toHook(-.14, io(t, 2.8, 3.9, .3)); if (t > 3.1) { const b = prop('shawl'); c.palm('R', b.position); b.rotation.set(0, c.yaw, 0); } } else both(.12, 1.5, lerp(1.52, 1.18, sm((t - 3.9) / 1.3)), io(t, 3.7, 5.4, .3), lerp(.17, .08, sm((t - 3.9) / 1.3))); if (every(c, 'cl', 1, dt)) play(c, 'cloth', .4); }
      else { toHook(.15, io(t, 5.3, 6.8, .5)); if (t > 6.0) { const b = prop('bag'); c.palm('R', b.position); b.rotation.set(0, c.yaw, 0); } }
    }
  }
  // بتربط المريلة ورا ضهرها
  function tie(c, w, t) { const B = bn(c, 'Spine'); for (const [s, k] of [['L', 1], ['R', -1]]) hand(c, s, B.clone().addScaledVector(_f, -.17).addScaledVector(_l, k * (.045 + Math.sin(t * 6 + k) * .012)).setY(B.y + .02), D3(-k * .8, .1, -.1), D3(0, 0, 1), D3(k, -.2, -1), .5, w); }
  // إيدها على ضهرها وبتفرده: تعبت
  function backRub(c, w, t) { c.lean('Bip01_Spine1', _f, -.16 * w); c.lean('Bip01_Head', _f, -.10 * w); upd(c); const B = bn(c, 'Spine'); hand(c, 'R', B.clone().addScaledVector(_f, -.165).addScaledVector(_l, -.07).setY(B.y + .03 + Math.sin(t * 5) * .015), D3(.75, -.35, -.1), D3(0, 0, 1), D3(-1, .1, -.8), .2, w); hand(c, 'L', B.clone().addScaledVector(_l, .19).addScaledVector(_f, .03).setY(B.y + .02), D3(-.35, -.4, .8), D3(-1, 0, 0), D3(1, 0, -.35), .3, w); }

  // الكنس والمسح: الضربة على الأرض، والرجعة مرفوعة سنة. والعصاية في كفوفها بالظبط
  function sweep(c, S, t, dt, k) {
    const o = ctx.toolOf(c, k); if (!o) return; const mop = k === 'mop', per = mop ? 2.3 : 1.5, u = (t % per) / per, go = u < .62, q = go ? sm(u / .62) : 1 - sm((u - .62) / .38), x = mop ? Math.sin(t * 2.7) * .27 : lerp(-.27, .22, q), z = .54 + (mop ? Math.cos(t * 5.4) * .05 : -.05 * Math.cos(q * PI)), lift = mop || go ? 0 : Math.sin((u - .62) / .38 * PI) * .035, b = at(c, z, x, .008 + lift), top = at(c, .16, .06 + x * .12, 1.0), d = top.clone().sub(b).normalize(), W = io(t, 0, 99, .4);
    c.lean('Bip01_Spine1', _f, .20 * W); c.lean('Bip01_Spine1', _l, x * .16); c.lean('Bip01_Head', _f, .18 * W); upd(c);
    o.scale.setScalar(1); o.position.copy(b); o.quaternion.setFromUnitVectors(UP, d); o.quaternion.multiply(_q.setFromAxisAngle(UP, c.yaw + (mop ? 0 : x * .5)));
    const R = b.clone().addScaledVector(d, .74), L = b.clone().addScaledVector(d, 1.02); hand(c, 'R', R, D3(.8, -.1, .6), D3(.45, -.2, .8), D3(-.7, -1, -.3), .95); hand(c, 'L', L, D3(-.85, -.1, .5), D3(-.4, -.2, -.8), D3(.8, -1, -.2), .95);
    if (!mop && go && Math.random() < dt * 5) puff(b.clone().setY(c.pos.y + .09), 1, .12, '#b9ab95', .028); if (every(c, 'sw', mop ? 1.15 : 1.5, dt)) play(c, 'wipe', mop ? .3 : .42, mop ? .8 : 1.1);
  }
  // المساحة في الجردل: نازلة طالعة وبعدين عصرة
  function dip(c, S, t, dt) {
    const [bx, bz] = S.w.bucket, o = ctx.toolOf(c, 'mop'); if (!o) return; o.scale.set(.55, 1, .8); const k = t < .5 ? sm(t / .5) : 1, y = t < 2.6 ? .08 + Math.abs(Math.sin(t * 2.7)) * .12 : .30, tw = t > 2.6 ? Math.sin((t - 2.6) * 6) * .5 : 0, b = V(bx, c.pos.y + y + (1 - k) * .3, bz), top = at(c, .16, -.02, 1.12 + y), d = top.clone().sub(b).normalize();
    c.lean('Bip01_Spine1', _f, .18); c.lean('Bip01_Head', _f, .14); upd(c); o.position.copy(b); o.quaternion.setFromUnitVectors(UP, d); o.quaternion.multiply(_q.setFromAxisAngle(UP, c.yaw + tw));
    hand(c, 'R', b.clone().addScaledVector(d, .82), D3(.85, 0, .5), D3(.3, -.3, .7), poleOf('R'), .9); hand(c, 'L', b.clone().addScaledVector(d, 1.05), D3(-.85, 0, .5), D3(-.3, -.3, -.6), poleOf('L'), .9);
    if (every(c, 'dip', 1.15, dt)) play(c, t < 2.6 ? 'water' : 'drip', .5);
  }
  // الجاروف: الطبق في مكانه وعصايته مايلة ناحية الإيد
  const _j = V(); function setPan(p, pos, pitch, yaw, top) { p.position.copy(pos); p.rotation.set(pitch, yaw, 0, 'YXZ'); _j.set(0, .06, -.02).applyQuaternion(p.quaternion).add(pos); const dir = top.clone().sub(_j).normalize(), inv = p.quaternion.clone().invert(); for (const [i, h] of [[0, .41], [5, .78]]) { p.children[i].quaternion.copy(inv).multiply(_q.setFromUnitVectors(UP, dir)); p.children[i].position.set(0, .06, -.02).add(dir.clone().multiplyScalar(h).applyQuaternion(inv)); } return dir; }
  // الجاروف في الشمال والمقشة في اليمين بتزق الكومة جواه
  function panIn(c, S, t, dt) {
    const o = ctx.toolOf(c, 'broom'), p = prop('pan'), [px, pz] = S.w.pile || [at(c, .6, 0, 0).x, at(c, .6, 0, 0).z], A = V(px, c.pos.y, pz), w = io(t, 0, S.dur || 6, .5);
    c.lean('Bip01_Spine1', _f, .26 * w); c.lean('Bip01_Head', _f, .18 * w); upd(c);
    const dir = setPan(p, A.clone().addScaledVector(_l, .13).setY(c.pos.y + .008), 0, Math.atan2(-_l.x, -_l.z), at(c, .3, .24, .86));
    hand(c, 'L', _j.clone().addScaledVector(dir, .78), D3(-.6, -.2, .7), D3(-.5, 0, -.8), poleOf('L'), .9);
    if (o) { const s = (t * 1.1) % 1, sw = s < .6 ? sm(s / .6) : 1 - sm((s - .6) / .4), b = A.clone().addScaledVector(_l, -.26 + sw * .30).setY(c.pos.y + .008 + (s > .6 ? .05 * Math.sin((s - .6) / .4 * PI) : 0)), top = at(c, .2, -.22, 1.12), d = top.sub(b).normalize(); o.position.copy(b); o.quaternion.setFromUnitVectors(UP, d); o.quaternion.multiply(_q.setFromAxisAngle(UP, c.yaw + PI / 2)); hand(c, 'R', b.clone().addScaledVector(d, .9), D3(.7, -.2, .7), D3(.5, 0, -.8), poleOf('R'), .9); }
    if (every(c, 'pn', .9, dt)) play(c, 'wipe', .4, 1.2);
  }
  // الجاروف متعلق في إيدها الشمال وهي ماشية، أو بتقلبه في الزبالة
  function panHold(c, S, t, dt) {
    const p = prop('pan'), tip = S.act === 'tip'; for (const [i, y] of [[0, .47], [5, .83]]) { p.children[i].quaternion.identity(); p.children[i].position.set(0, y, -.02); }
    if (!tip) { hand(c, 'L', at(c, .16, .27, .93), D3(-.2, -.5, .8), D3(-1, 0, 0), poleOf('L'), .9); if (c.palm('L', _a)) { p.position.copy(_a).addScaledVector(UP, -.83); p.rotation.set(0, c.yaw, 0); } return; }
    const k = io(t, .2, S.dur || 3, .6); c.lean('Bip01_Spine1', _f, .10 * k); upd(c); const pp = at(c, lerp(.30, .40, k), lerp(.27, .04, k), lerp(.10, .60, k)), dir = setPan(p, pp, k * .95, c.yaw, at(c, .20, .26, lerp(.93, 1.22, k))), q = p.quaternion; hand(c, 'L', _j.clone().addScaledVector(dir, .78), D3(-.5, -.3, .8), D3(-.7, 0, -.6), poleOf('L'), .9); if (t > .9 && t < 1.6 && every(c, 'tp', .22, dt)) puff(V(0, .03, .2).applyQuaternion(q).add(p.position), 2, -.35, '#a39a8c', .02); if (t > .9 && !c._tipT) { c._tipT = 1; play(c, 'cloth', .5, 1.4); } if (t < .5) c._tipT = 0;
  }
  // بتني ركبها سنة ورجليها مكانها
  const feet = c => { upd(c); return [bn(c, 'L_Foot'), bn(c, 'R_Foot')]; };
  function plant(c, F, dz) { upd(c); F.forEach((T0, i) => c.legIK(i ? 'R' : 'L', T0.addScaledVector(_f, dz || 0), D3(i ? -.1 : .1, .1, 1))); upd(c); }
  // بتميل لحد ما إيدها توصل للنقطة بجد
  function reachTo(c, side, T0, w) { for (let i = 0; i < 4; i++) { upd(c); const S0 = bn(c, side + '_UpperArm'), arm = S0.distanceTo(bn(c, side + '_Forearm')) + bn(c, side + '_Forearm').distanceTo(bn(c, side + '_Hand')) + .05, n = S0.distanceTo(T0) - arm * .96; if (n <= .004) return; c.lean('Bip01_Spine', _f, Math.min(.35, n * .9) * w); c.lean('Bip01_Spine1', _f, Math.min(.35, n * 1.1) * w); } }
  // الفوطة على السطح نفسه: دواير وبعدين مسحة طويلة
  function wipe(c, S, t, dt) {
    const p = S.p; if (!p) return; const w = io(t, 0, S.dur || 6, .5), k = Math.floor(t / 2.4), a = t * 4.2, r = .10, ox = k % 2 ? Math.sin(t * 2.6) * .20 : Math.cos(a) * r, oz = k % 2 ? 0 : Math.sin(a) * r * .8, T0 = V(p[0], p[1], p[2]).addScaledVector(_l, ox).addScaledVector(_f, oz), low = clamp((.95 - p[1]) / .5);
    const kn = clamp((.7 - p[1]) / .18); const F = feet(c); c.body.position.z += .03 * w * (1 - kn); c.body.position.y -= (.02 + kn * .30) * w; c.lean('Bip01_Spine1', _f, (.12 + low * .16 - kn * .16) * w); c.lean('Bip01_Spine', _f, low * .10 * (1 - kn) * w); reachTo(c, 'R', V(p[0], p[1], p[2]).addScaledVector(_l, k % 2 ? -.1 : 0).addScaledVector(_f, .05), w); c.lean('Bip01_Head', _f, .06 * w); plant(c, F, .12 * w * (1 - kn));
    hand(c, 'R', T0.clone().addScaledVector(UP, .022), D3(.15, -.12, 1), D3(0, -1, -.05), D3(-.9, -.3, -.2), .08, w); hand(c, 'L', V(p[0], p[1], p[2]).addScaledVector(_l, .30).addScaledVector(_f, -.06).addScaledVector(UP, .012), D3(-.1, -.12, 1), DN.clone(), D3(.9, -.3, -.3), .05, S.lean ? w : 0);
    const o = prop('cloth'); if (w > .9) { o.position.copy(T0).addScaledVector(UP, .008).addScaledVector(_f, .02); o.rotation.set(0, c.yaw + Math.sin(a) * .2, 0); o.scale.set(1, 1, 1); } else { c.palm('R', o.position); o.rotation.set(0, c.yaw, 0); o.scale.set(.6, 2, .6); }
    if (every(c, 'wp', 1.1, dt)) play(c, 'wipe', .3, 1.35); if (t > .8 && t < 3 && every(c, 'wd', .5, dt)) puff(T0, 1, .10, '#cbb99b', .02);
  }
  // المكواة: رايحة جاية على القميص، والكرمشة بتروح وراها، وبعدين بتطبّق
  function boardAt(w) { const b = prop('board'), [x, z, ry] = w.board; b.position.set(x, .006, z); b.rotation.set(0, ry, 0); return b; }
  const bP = (w, lx, y, lz) => { const [x, z, ry] = w.board, c = Math.cos(ry), s = Math.sin(ry); return V(x + lx * c + lz * s, .06 + y, z - lx * s + lz * c); };
  function board(S) {   // اللي على الترابيزة كل لقطة
    const w = S.w, b0 = boardAt(w); b0.scale.set(1, 1, 1); if (w.bk) { const k = prop('basket'); k.position.set(w.bk[0], .008, w.bk[1]); k.rotation.y = 0; k.userData.c.visible = (w.left || 0) > 0; k.userData.c.scale.y = .4 + (w.left || 0) * .25; } if (w.done > 0) for (let i = 0; i < Math.min(4, w.done); i++) { const o = prop('one' + i); o.position.copy(bP(w, 0, .868 + i * .036, -.40)); o.rotation.y = w.board[2] + Math.sin(i * 7) * .06; }
    if (S.act !== 'iron') { const i = prop('iron'); i.position.copy(bP(w, 0, .872, .72)); i.rotation.set(0, w.board[2] + PI / 2, 0); }
  }
  T.one = () => box(.24, .034, .19, M(COLS[0], { roughness: .95 }), 0, .018, 0);
  function iron(c, S, t, dt) {
    const w = S.w, D = S.dur || 11, tf = D - 3.2, o = prop('shirt'), i = prop('iron'), W = io(t, 0, D, .5), col = COLS[(w.done || 0) % 4]; if (o.userData.col !== col) { o.userData.col = col; o.material.map = shirtT(col); }
    const k = clamp((t - 1) / (tf - 1.6)), fold = sm((t - tf) / 1.6), C = bP(w, 0, .876, .12); o.position.copy(C); o.rotation.set(0, w.board[2], 0);
    // كل صف من القميص بيتفرد لما المكواة تعدّي عليه
    const lz = lerp(-.22, .22, k), lx = Math.sin(t * 3.4) * .11, g = o.geometry.attributes.position, n = o.userData.n; for (let q = 0; q < g.count; q++) { const z = g.getZ(q); g.setY(q, n[q] * .022 * (z > lz ? 1 : .05) * (1 - fold)); } g.needsUpdate = true; if (every(o, 'nm', .15, dt)) o.geometry.computeVertexNormals();
    o.scale.set(lerp(1, .55, fold), 1, lerp(1, .36, fold));
    c.lean('Bip01_Spine1', _f, .20 * W); c.lean('Bip01_Head', _f, .20 * W); upd(c);
    const on = t > .7 && t < tf, ip = on ? bP(w, lx, .884, .12 + lz) : bP(w, 0, .872, .72), rest = bP(w, 0, .872, .72), e = t < 1.2 ? sm((t - .5) / .7) : t > tf ? 1 - sm((t - tf) / .6) : 1; i.position.lerpVectors(rest, bP(w, lx, .884, .12 + lz), e); i.position.y += Math.sin(e * PI) * .05; i.rotation.set(0, w.board[2] + lerp(PI / 2, Math.cos(t * 3.4) > 0 ? PI / 2 : PI / 2, 1), 0);
    if (t < tf + .5) { hand(c, 'R', i.position.clone().addScaledVector(UP, .135), D3(.55, -.1, .8), D3(.1, -1, 0), D3(-.9, -.2, -.3), .85, W); hand(c, 'L', bP(w, 0, .892, .12 + Math.max(-.26, lz - .2)).addScaledVector(_f, -.05), D3(-.2, -.1, 1), DN.clone(), D3(.9, -.3, -.2), .06, W); if (on && every(c, 'st', .55, dt)) puff(i.position.clone().addScaledVector(UP, .05), 1, .35); if (on && every(c, 'ir', 1.8, dt)) play(c, 'wipe', .22, .7); }
    else { for (const [s, q] of [['L', 1], ['R', -1]]) hand(c, s, C.clone().addScaledVector(_l, q * lerp(.2, .11, fold)).addScaledVector(UP, .02 + Math.sin(fold * PI) * .07), D3(-q * .5, -.2, .8), D3(-q * .3, -1, 0), D3(q * .9, -.4, -.2), .35, W); if (every(c, 'fo', 1.3, dt)) play(c, 'cloth', .4); }
  }
  // حاجة قدامها بالإيدين
  function carry(c, o, y, fw, half, g = .3, palmUp = .5) { o.position.copy(at(c, fw, 0, y)); o.rotation.set(0, c.yaw, 0); for (const [s, k] of [['L', 1], ['R', -1]]) hand(c, s, at(c, fw - .02, k * half, y - (palmUp > .45 ? .008 : -.01)), D3(-k * .25, -.05, 1), D3(-k * (palmUp > .45 ? .5 : 1), palmUp > .45 ? 1 : palmUp, 0), D3(k * .9, -.8, -.2), g); }
  function sideHold(c, o, side, dy, g = .9, y = .80) { const k = side === 'L' ? 1 : -1; hand(c, side, at(c, .08, k * .27, y), D3(0, -1, .15), D3(-k, 0, 0), D3(k * .5, -.2, -1), g); if (c.palm(side, _a)) { o.position.copy(_a).addScaledVector(UP, dy); o.rotation.set(Math.sin((c.t || 0) * 4) * (c.mode === 'walk' ? .08 : .01), c.yaw + PI / 2, 0); } }
  function bagArm(c) { const o = prop('bag'); hand(c, 'L', at(c, .20, .19, 1.04), D3(-.35, .25, 1), D3(-.8, .6, 0), D3(.8, -1, -.2), .5); const F = bn(c, 'L_Forearm'), H = bn(c, 'L_Hand'); o.position.lerpVectors(F, H, .45); o.position.y -= .0; o.rotation.set(Math.sin((c.t || 0) * 4) * (c.mode === 'walk' ? .06 : 0), c.yaw + PI / 2, 0); }
  // بتطبطب الكلام بإيديها
  function talk(c, S, t, dt) {
    if (S.g === 'kid') return;   // مستنية تاخد النونة: فتح الإيدين من kidguest.js
    const D = S.dur || 5, w = io(t, 0, D, .5), k = Math.floor(t / 2.1), u = t - k * 2.1, q = io(u, .1, 2.0, .45) * w, s = k % 2 ? 'L' : 'R', z = s === 'L' ? 1 : -1, b = bn(c, 'Spine1'), h = b.clone().addScaledVector(_f, .30).addScaledVector(_l, z * (.17 + Math.sin(t * 3) * .02)).setY(b.y - .10 + Math.sin(t * 4.2) * .025);
    if (S.g === 'heart') { hand(c, 'R', b.clone().addScaledVector(_f, .145).addScaledVector(_l, .05).setY(b.y + .03), D3(.9, .25, .1), D3(0, 0, -1), D3(-1, -.5, .2), .12, w); c.lean('Bip01_Head', _f, .10 * w); return; }
    if (S.g === 'cry') { c.lean('Bip01_Head', _f, .30 * w); c.lean('Bip01_Spine1', _f, .08 * w); upd(c); const e = bn(c, 'Head'); hand(c, 'R', e.addScaledVector(_f, .13).addScaledVector(_l, -.05).setY(e.y + .035 + Math.sin(t * 5) * .01), D3(.35, .8, -.1), D3(.1, 0, -1), D3(-1, -.7, .2), .45, w); const o = prop('tissue'); if (w > .6 && c.palm('R', o.position)) { o.position.addScaledVector(_f, -.02).addScaledVector(UP, .02); o.rotation.set(-.4, c.yaw, 0); } return; }
    if (S.g === 'pray') { for (const [d, m] of [['L', 1], ['R', -1]]) hand(c, d, b.clone().addScaledVector(_f, .22).addScaledVector(_l, m * .09).setY(b.y + .10), D3(-m * .15, .8, .45), D3(-m * .25, .5, -.9), D3(m * .9, -1, 0), .12, w); c.lean('Bip01_Head', _f, -.12 * w); return; }
    if (c.pose || ['broom', 'mop'].includes(S.hold) && s === 'R') return; hand(c, s, h, D3(-z * .25, .15, 1), D3(-z * .35, .9, 0), D3(z * .8, -1, -.2), .15, q);
  }
  // على البوتاجاز: الحلة هي نفس حلة البوتاجاز
  let potHid = 0;
  function stir(c, S, t, dt) {
    const pot = prop('pot'), sp = prop('spoon'); if (world.pot) { world.pot.getWorldPosition(pot.position); pot.position.y += .01; world.pot.visible = false; world.potBusy = performance.now(); potHid = 1; } else at(c, .5, 0, .98, pot.position); const a = t * 3, cx = pot.position.x + Math.cos(a) * .05, cz = pot.position.z + Math.sin(a) * .05, y = pot.position.y;
    sp.position.set(cx, y + .02, cz); sp.rotation.set(Math.sin(a) * .3, 0, Math.cos(a) * .3); c.lean('Bip01_Head', _f, .18); upd(c);
    // الحلة الحقيقية والنار تحتها (نسخة 232): المعلقة مايلة ناحيتها وإيدها على آخرها، وكل شوية بتدوق
    const u = t % 9, tw = io(u, 6.2, 8.6, .6); if (potHid) { pot.visible = false; world.pot.visible = true; potHid = 0; const H = bn(c, 'Head').addScaledVector(_f, .125); H.y += .005; const ax = V(0, 1, 0).addScaledVector(_f, -.50).addScaledVector(_l, -.42).normalize().lerp(V(0, .12, 0).addScaledVector(_l, -.75).addScaledVector(_f, .62).normalize(), tw).normalize(), tip = V(pot.position.x + Math.cos(a) * .035, y - .035, pot.position.z + Math.sin(a) * .035).lerp(H, tw); tip.y += Math.sin(tw * PI) * .06; sp.position.copy(tip); sp.quaternion.setFromUnitVectors(UP, ax); const gp = tip.clone().addScaledVector(ax, .262); hand(c, 'R', gp, D3(.6, 0, 1), D3(.5, -.8, -.2), poleOf('R'), .85); } else if (tw > .02) { const H = bn(c, 'Head').addScaledVector(_f, .15); H.y += .0; const P0 = V(cx, y + .31, cz).lerp(H, tw); sp.rotation.set(0, c.yaw, 1.2 * tw); hand(c, 'R', P0, D3(.5, .3, .6), D3(.7, -.4, 0), poleOf('R'), .85); if (c.palm('R', _a)) sp.position.copy(_a).addScaledVector(UP, -.3 * (1 - tw)).addScaledVector(_l, tw * .02); } else hand(c, 'R', V(cx, y + .31, cz), D3(.6, 0, 1), D3(.7, -.7, 0), poleOf('R'), .85);
    hand(c, 'L', pot.position.clone().addScaledVector(_l, .16).addScaledVector(UP, .035), D3(-.3, 0, 1), D3(-.8, -.5, 0), poleOf('L'), .5); if (every(c, 'fr', 2.1, dt)) play(c, 'fry', .4); if (every(c, 'fs', .5, dt)) puff(V(pot.position.x, y + .1, pot.position.z), 1, .28);
  }
  function hang(c, S, t, dt) {
    const b = prop('basket'); at(c, .1, -.42, .004, b.position); b.rotation.set(0, c.yaw, 0); const u = (t % 3.4) / 3.4, dn = 1 - io(u, .28, .96, .16), pk = 1 - sm(dn * 1); c.lean('Bip01_Spine1', D3(-.55, 0, .8).normalize(), .42 * dn); upd(c);
    const y = lerp(.78, 1.62, pk); hand(c, 'R', at(c, .42, lerp(-.34, -.13, pk), y), D3(.2, lerp(-.3, .8, pk), .8), D3(.8, 0, .3), poleOf('R'), .75); hand(c, 'L', at(c, .42, lerp(-.02, .15, pk), y), D3(-.2, lerp(-.3, .8, pk), .8), D3(-.8, 0, .3), poleOf('L'), .75);
    if (u > .08 && u < .92) { const o = prop('hang'); c.palm('R', _a); c.palm('L', _b); o.position.addVectors(_a, _b).multiplyScalar(.5); o.position.y -= .2; o.rotation.set(0, Math.atan2(_a.z - _b.z, _b.x - _a.x), Math.sin(t * 2.2) * .03); const m = o.children[0].material, cc = COLS[Math.floor(t / 3.4) % 4]; if (o.userData.cc !== cc) { o.userData.cc = cc; m.color.set(cc); } } if (every(c, 'hg', 1.7, dt)) play(c, 'cloth', .4);
  }
  // بتمد الصينية أو الطبق لحد
  function offer(c, S, t) { const k = S.hold === 'dish' ? 'dish' : S.hold === 'tray2' ? 'tea' : 'tray', w = io(t, 0, S.dur || 5, .7), o = prop(k), y = lerp(1.02, S.low ? .95 : 1.0, w), fw = lerp(.34, .385, w); c.lean('Bip01_Spine1', _f, (S.low ? .34 : .16) * w); upd(c); carry(c, o, y, fw, k === 'dish' ? .13 : .155); }

  // الترابيزة مطبّقة تحت دراعها اليمين، والهدوم على دراعها الشمال
  function under(c, neat) { const b = prop('board'), o = prop(neat ? 'folded' : 'heap'); hand(c, 'R', at(c, .10, -.27, .86), D3(.1, -.9, .4), D3(.9, .2, 0), D3(-.7, -.2, -1), .4); hand(c, 'L', at(c, .27, .12, 1.03), D3(-.7, .05, .7), D3(-.1, 1, 0), D3(.7, -1, -.2), .15); b.scale.set(1, .10, 1); b.position.copy(at(c, .05, -.37, .84)); b.rotation.set(-.30, c.yaw, PI / 2, 'YXZ'); o.position.copy(at(c, .25, .14, 1.075)); o.rotation.set(0, c.yaw, 0); }
  T.heap = () => { const g = heap(.15); g.scale.setScalar(1.05); return g; };
  T.lbasket = () => lineBasket(1);
  T.tea = () => { const g = T.tray(); g.remove(g.children[2]); const s = G(cyl(.032, .026, .09, M('#e8f0f2', { transparent: true, opacity: .42, roughness: .08 }), 0, .045, 0, 18, true), cyl(.029, .025, .07, M('#8a3b12', { roughness: .15, transparent: true, opacity: .92 }), 0, .037, 0, 18)); s.position.y = .014; g.add(s); return g; };
  function setup(c, S, t, dt) { const u = S.act === 'setup' ? sm(t / 1.3) : 1 - sm(t / 1.2), b = prop('board'); b.scale.set(1, .1 + .9 * u, 1); for (const [s, k] of [['L', 1], ['R', -1]]) hand(c, s, bP(S.w, 0, .10 + .80 * u, k * -.24 * (Math.cos(c.yaw - S.w.board[2] - PI / 2) > 0 ? 1 : -1)).addScaledVector(_f, -.05), D3(-k * .2, -.1, 1), D3(0, -1, 0), D3(k * .9, -.3, -.2), .3, io(t, 0, 1.6, .3)); c.lean('Bip01_Spine1', _f, .5 * (1 - u)); if (every(c, 'bd', .7, dt)) play(c, 'latch', .35); }

  /* ---------------- الصلاة: بهدوء، من غير كلام ولا هزار ---------------- */
  // بنلف عضمة حوالين محور في العالم
  const _tq = new THREE.Quaternion(), _pq = new THREE.Quaternion(); function rot(c, n, ax, a) { const b = c.model.getObjectByName('Bip01_' + n); if (!b || Math.abs(a) < 1e-4) return; b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_pq); _tq.setFromAxisAngle(ax, a); b.quaternion.premultiply(_tq.premultiply(_pq.clone().invert()).multiply(_pq)); b.updateMatrixWorld(true); }
  T.rug = () => { const k = document.createElement('canvas'); k.width = 256; k.height = 448; const x = k.getContext('2d'); x.fillStyle = '#7b1f2b'; x.fillRect(0, 0, 256, 448); x.strokeStyle = '#d8b56a'; x.lineWidth = 6; x.strokeRect(12, 12, 232, 424); x.lineWidth = 2; x.strokeRect(24, 24, 208, 400); x.fillStyle = '#1f3f4a'; x.beginPath(); x.moveTo(52, 408); x.lineTo(52, 170); x.quadraticCurveTo(56, 96, 128, 56); x.quadraticCurveTo(200, 96, 204, 170); x.lineTo(204, 408); x.closePath(); x.fill(); x.strokeStyle = '#d8b56a'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#d8b56a'; for (let i = 0; i < 9; i++) for (const y of [32, 412]) { x.beginPath(); x.arc(36 + i * 23, y + 4, 3.4, 0, 7); x.fill(); } x.beginPath(); x.arc(128, 150, 13, 0, 7); x.stroke(); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.PlaneGeometry(.70, 1.24, 1, 24); g.rotateX(-PI / 2); g.rotateY(PI); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 1, side: THREE.DoubleSide })); m.receiveShadow = true; const fr = []; for (const z of [-.635, .635]) fr.push(box(.70, .004, .03, M('#e4d5b0', { roughness: 1 }), 0, .001, z)); return G(m, ...fr); };
  const RAK = n => { const L = [['I', .6, .1], ['T', .5, .8]]; for (let r = 1; r <= n; r++) { L.push(['Q', r < 3 ? 5.4 : 4, r === 1 ? .9 : 1.5], ['R', 2.4, 1.2], ['I', 1.2, 1.1], ['K', .02, 1.2], ['S', 2.4, .9], ['J', 1.3, 1], ['S', 2.4, .9]); if (r === n) L.push(['J', 6, 1], ['X', 1.5, .7], ['J', .1, .6], ['Y', 1.5, .7], ['J', .4, .6], ['D', 4.5, .9], ['J', .3, .8], ['K', .02, 1.1], ['I', .8, 1.3]); else if (r === 2) L.push(['J', 4, 1], ['K', .02, 1.1]); else L.push(['K', .02, 1.1]); } let t = 0; return L.map(([p, h, d]) => { const o = { p, t0: t, d, end: t + d + h }; t = o.end; return o; }); };
  const RK = {}; const rak = n => RK[n] || (RK[n] = RAK(n)), prayLen = n => rak(n)[rak(n).length - 1].end;
  function prayPose(c, p) {   // كل وضع: الوسط فين، الميل، القدم، والإيدين
    const G0 = c._pg, { lt, lc, H0 } = G0, zk = .34, ky = .085, kn = { hz: zk - .03, hy: ky + lt * .985, az: zk - lc * .97, ay: .105, ft: .9 };
    const st = { hz: 0, hy: H0, az: G0.az, ay: G0.ay, ft: 0, pp: 0, ps: 0, ph: 0, yw: 0 }, J = { ...kn, hz: zk - Math.sqrt(Math.max(.01, lt * lt - .04)), hy: ky + .2, pp: -.05, ps: .06, ph: .20, yw: 0 };
    if (p === 'I') return { ...st, h: 'side' }; if (p === 'T') return { ...st, h: 'tak' }; if (p === 'Q') return { ...st, ph: .28, h: 'chest' }; if (p === 'R') return { ...st, hz: -.13, hy: H0 - .03, pp: .72, ps: .52, ph: -.05, h: 'knee' };
    if (p === 'K') return { ...kn, pp: 0, ps: .1, ph: .1, yw: 0, h: 'thigh' }; if (p === 'S') return { ...kn, hz: zk - .14, hy: ky + lt * .95, pp: 1.26, ps: .74, ph: .45, yw: 0, sj: 1, h: 'floor' };
    if (p === 'X' || p === 'Y') return { ...J, ph: .05, yw: p === 'X' ? -1.05 : 1.05, h: 'thigh' }; if (p === 'D') return { ...J, ph: .02, h: 'dua' }; return { ...J, h: 'thigh' };
  }
  function handsOf(c, k) {
    const s1 = bn(c, 'Spine1'), o = {}; for (const [s, z] of [['L', 1], ['R', -1]]) {
      if (k === 'side') o[s] = null; else if (k === 'tak') o[s] = [bn(c, 'Neck').addScaledVector(_f, .11).addScaledVector(_l, z * .185).addScaledVector(UP, .02), D3(0, 1, .05), D3(0, .05, 1), D3(z * .7, -1, -.1), .05];
      else if (k === 'chest') o[s] = [s1.clone().addScaledVector(_f, s === 'L' ? .135 : .165).addScaledVector(_l, s === 'L' ? -.02 : .03).addScaledVector(UP, s === 'L' ? .02 : .035), D3(-z * .95, .16, .1), D3(0, 0, -1), D3(z * .75, -1, .05), .18];
      else if (k === 'knee') o[s] = [bn(c, s + '_Calf').addScaledVector(_f, .055).addScaledVector(UP, .035), D3(-z * .1, -.85, .35), D3(0, .1, -1), D3(z * .7, .2, -.4), .25];
      else if (k === 'floor') o[s] = [at(c, .86, z * .20, .022), D3(-z * .1, -.02, 1), DN.clone(), D3(z * .7, .55, -.5), .04];
      else if (k === 'dua') o[s] = [s1.clone().addScaledVector(_f, .24).addScaledVector(_l, z * .075).addScaledVector(UP, .10), D3(-z * .1, .75, .6), D3(-z * .15, .6, -.8), D3(z * .7, -1, 0), .12];
      else { const a = bn(c, s + '_Thigh').lerp(bn(c, s + '_Calf'), .72); o[s] = [a.addScaledVector(UP, .092), D3(-z * .08, -.12, 1), DN.clone(), D3(z * .75, .1, -.6), .06]; }
    } return o;
  }
  function pray(c, S, t) {
    const L = rak(S.n4 || 4), i = Math.max(0, L.findIndex(q => t < q.end)), q = t >= L[L.length - 1].end ? L[L.length - 1] : L[i], pv = L[Math.max(0, L.indexOf(q) - 1)], k = sm((t - q.t0) / q.d); if (!c.rb) return;
    if (!c._pg || c._pg.model !== c.model) { const th = bn(c, 'L_Thigh'), cf = bn(c, 'L_Calf'), ft = bn(c, 'L_Foot'), pl = bn(c, 'Pelvis'); c._pg = { model: c.model, lt: th.distanceTo(cf), lc: cf.distanceTo(ft), H0: pl.y - c.pos.y, dy: th.y - pl.y, az: .0, ay: ft.y - c.pos.y }; }
    const A = prayPose(c, pv.p), B = prayPose(c, q.p), m = {}; for (const n of ['hz', 'hy', 'az', 'ay', 'ft', 'pp', 'ps', 'ph', 'yw', 'sj']) m[n] = lerp(A[n] || 0, B[n] || 0, k);
    const pl = bn(c, 'Pelvis'), lx = pl.clone().sub(c.pos), cz = lx.dot(_f); c.body.position.y += m.hy - lx.y; c.body.position.z += m.hz - cz; upd(c);
    const RX = _l; rot(c, 'Pelvis', RX, m.pp); rot(c, 'Spine', RX, m.ps * .5); rot(c, 'Spine1', RX, m.ps * .5); upd(c);
    // الراس في الآخر: في السجود الجبهة على السجادة
    rot(c, 'Neck', RX, -m.pp * .30 - m.ps * .25 + m.ph * .4); rot(c, 'Head', RX, m.ph * .6); if (Math.abs(m.yw) > .01) { rot(c, 'Neck', UP, m.yw * .45); rot(c, 'Head', UP, m.yw * .55); } c._hdT = c.t; upd(c);
    if (m.sj > .01) { c.body.position.y += clamp(.185 - (bn(c, 'Head').y - c.pos.y), -.2, .2) * m.sj; upd(c); }
    for (const [s, z] of [['L', 1], ['R', -1]]) { c.legIK(s, at(c, m.az, z * .085, m.ay), D3(z * .06, m.ft > .3 ? -.55 : .1, 1)); if (m.ft > .02) rot(c, s + '_Foot', RX, m.ft * .75); }
    const HA = handsOf(c, A.h), HB = A.h === B.h ? HA : handsOf(c, B.h), nk = sm((k - .1) / .8);
    for (const s of ['L', 'R']) { const a = HA[s], b = HB[s]; if (!a && !b) continue; if (!a || !b) { const e = b || a; hand(c, s, ...e, b ? nk : 1 - nk); continue; } hand(c, s, a[0].clone().lerp(b[0], nk), a[1].clone().normalize().lerp(b[1].clone().normalize(), nk), a[2].clone().normalize().lerp(b[2].clone().normalize(), nk), a[3].clone().normalize().lerp(b[3].clone().normalize(), nk), lerp(a[4], b[4], nk), 1); }
  }
  // الشاي والغدا وهي قاعدة: الكوباية بتوصل بقّها وترجع مكانها
  function meal(c, S, t, dt) {
    const D = c.seat && c.seat.desk, y0 = D ? D.y + .004 : c.pos.y + .52, base = D ? V(D.x, y0, D.z).addScaledVector(_f, .13) : at(c, .34, -.10, .50), lunch = S.eat === 'lunch', per = lunch ? 5.2 : 8.5, u = t % per, up = io(u, lunch ? 1.2 : 2, lunch ? 3.4 : 5.6, 1), hd = bn(c, 'Head'), mouth = hd.clone().addScaledVector(_f, .135).addScaledVector(UP, .035);
    c.lean('Bip01_Spine1', _f, (lunch ? .16 : .05) + up * .05); c.lean('Bip01_Head', _f, lunch ? .16 - up * .08 : .04 - up * .08); upd(c); mouth.copy(bn(c, 'Head')).addScaledVector(_f, .13).addScaledVector(UP, .03);
    if (lunch) { const p = prop('dish'); p.position.copy(base); p.rotation.set(0, c.yaw, 0); const s = prop('spoonS'), P0 = base.clone().addScaledVector(_l, -.03).addScaledVector(UP, .05 + Math.sin(clamp(u / 1.2) * PI) * -.02), tip = P0.lerp(mouth, up), hp = tip.clone().addScaledVector(_l, -.11).addScaledVector(UP, .035).addScaledVector(_f, -.02 + up * .05); hand(c, 'R', hp, D3(.9, 0, .4), D3(0, -.5, -.8), poleOf('R'), .75); s.position.copy(tip); s.quaternion.setFromUnitVectors(UP, hp.clone().sub(tip).normalize()); hand(c, 'L', base.clone().addScaledVector(_l, .16).addScaledVector(UP, .02), D3(-.5, -.1, .9), DN.clone(), D3(.9, -.6, -.2), .15); if (u > 1 && u < 1.1) play(c, 'cutlery', .12); }
    else { const g = prop('glass'), r = base.clone().addScaledVector(_l, -.10), P0 = r.clone().addScaledVector(UP, .045), g1 = mouth.clone().addScaledVector(UP, -.055).addScaledVector(_f, .02), p = P0.lerp(g1, up), near = io(u, .8, per - .8, .9), H = p.clone().addScaledVector(_l, -.035); hand(c, 'R', H, D3(.35, .05, .95), D3(.95, 0, -.3), poleOf('R'), .6, D ? near : 1); g.position.copy(p).addScaledVector(UP, -.045); g.rotation.set(0, c.yaw, 0); if (up > .9) { g.rotation.set(-.5 * clamp((up - .9) * 10), c.yaw, 0, 'YXZ'); } if (up < .1 && every(c, 'tst', 1.3, dt)) puff(g.position.clone().addScaledVector(UP, .10), 1, .16, '#ffffff', .012); if (u > 3 && u < 3.1) play(c, 'gulp', .15); }
  }
  T.glass = () => G(cyl(.032, .026, .09, M('#e8f0f2', { transparent: true, opacity: .42, roughness: .08 }), 0, .045, 0, 18, true), cyl(.029, .025, .07, M('#8a3b12', { roughness: .15, transparent: true, opacity: .92 }), 0, .037, 0, 18));
  T.spoonS = () => { const b = mesh(new THREE.SphereGeometry(.017, 10, 6), STEEL); b.scale.set(1, .4, 1.4); return G(b, cyl(.0035, .0045, .15, STEEL, 0, .078, 0, 6)); };

  /* ---------------- كل لقطة ---------------- */
  const HOLDS = {
    fboard: c => under(c, false), fboard2: c => under(c, true), tray2: c => carry(c, prop('tea'), 1.03, .34, .155),
    bag: c => bagArm(c), bucket: c => sideHold(c, prop('bucket'), 'L', -.41), basket: c => carry(c, prop('basket'), .86, .40, .23, .3, .4), lbasket: c => carry(c, prop('lbasket'), .84, .40, .25, .3, .4), clothes: c => carry(c, prop('folded'), 1.0, .33, .13, .2, 1.2), tray: c => carry(c, prop('tray'), 1.03, .34, .155), dish: c => carry(c, prop('dish'), 1.03, .33, .13), cloth: c => { const o = prop('cloth'); if (c.palm('R', o.position)) { c.grip('R', .7); o.position.y -= .05; o.rotation.set(0, c.yaw, 0); o.scale.set(.5, 6, .5); } },
  };
  function draw(c, S, t, dt) {
    hook(); if (potHid) { potHid = 0; if (world.pot) world.pot.visible = true; }
    if (!c.model || !c.root.visible) { off(); return; } frame(c); upd(c); wear(c, S, t); const a = S.act, w = S.w || {}, still = c.mode !== 'walk';
    if (w.bucket && w.bucket !== 1) { const b = prop('bucket2'); b.position.set(w.bucket[0], .008, w.bucket[1]); b.userData.h.rotation.x = 1.2; }
    if (w.board) board(S);
    if (w.rug) { const r = prop('rug'), k = a === 'rug' ? sm(t / 1.4) : a === 'rug0' ? 1 - sm(t / 1.4) : 1; r.position.set(w.rug[0], .012, w.rug[1]); r.rotation.y = w.rug[2]; r.scale.set(1, 1, Math.max(.06, k)); if (a === 'rug' || a === 'rug0') { c.lean('Bip01_Spine1', _f, .55 * io(t, 0, 2, .5)); c.lean('Bip01_Spine', _f, .3 * io(t, 0, 2, .5)); upd(c); for (const [s, z] of [['L', 1], ['R', -1]]) hand(c, s, at(c, .42, z * .22, .38), D3(0, -.8, .6), D3(-z, 0, 0), poleOf(s), .7, io(t, 0, 2, .5)); } }
    if (a === 'pray') { pray(c, S, t); off(); return; }
    const pl = a === 'sweep' && S.pk ? (() => { const q = at(c, .74, 0, 0); return [q.x, q.z, clamp(t / 4, .12, 1)]; })() : w.pile; if (pl) { const o = pileM(), k = a === 'panin' ? 1 - sm((t - 1) / ((S.dur || 6) - 2)) : pl[2] || 1; o.visible = k > .03; o.position.set(pl[0], .008, pl[1]); o.scale.setScalar(.35 + k * .65); } else if (pile) pile.visible = false;
    if (a === 'mop') { const q = at(c, .6, 0, 0); wetAt(q.x, q.z); } if (a === 'mop' || a === 'sweep') sweep(c, S, t, dt, a === 'mop' ? 'mop' : 'broom');
    if (S.eat && c.pose && !c._ease) meal(c, S, t, dt);
    if (still) {
      if (a === 'don' || a === 'doff') change(c, S, t, dt); else if (a === 'dip') dip(c, S, t, dt); else if (a === 'panin') panIn(c, S, t, dt); else if (a === 'wipe') wipe(c, S, t, dt); else if (a === 'iron') iron(c, S, t, dt); else if (a === 'back') backRub(c, io(t, 0, S.dur || 4, .7), t); else if (a === 'stir') stir(c, S, t, dt); else if (a === 'hang') hang(c, S, t, dt); else if (a === 'offer') offer(c, S, t); else if (a === 'setup' || a === 'pack') setup(c, S, t, dt);
      else if (a === 'feedb') { const o = prop('bottle'); if (c.palm('R', o.position)) { c.grip('R', .6); o.rotation.set(0, c.yaw, 1.9); } }
      else if (a === 'talk') { HOLDS[S.hold] ? HOLDS[S.hold](c) : 0; if (!HOLDS[S.hold]) talk(c, S, t, dt); }
    }
    if (w.pan && a !== 'panin') { if (w.pan === 1) panHold(c, S, t, dt); else { const p = prop('pan'); p.position.set(w.pan[0], .008, w.pan[1]); p.rotation.set(0, c.yaw * 0, 0); for (const [i, y] of [[0, .47], [5, .83]]) { p.children[i].quaternion.identity(); p.children[i].position.set(0, y, -.02); } } }
    if (w.bucket === 1) HOLDS.bucket(c);
    if (HOLDS[S.hold] && !['talk', 'offer', 'wipe', 'hang', 'don', 'doff', 'setup', 'pack', 'iron'].includes(a)) HOLDS[S.hold](c);
    off();
  }
  function hide() { if (pile) pile.visible = false; if (potHid) { potHid = 0; if (world.pot) world.pot.visible = true; } off(); }
  // الشماعة بتبان طول ما هي بتشتغل عندكم، وحاجتها عليها وهي مش موجودة
  function idle(on, home) { if (on) hook(); if (rack) { rack.visible = on && home; if (on) { hS.visible = hB.visible = false; hA.visible = hP.visible = true; } } }
  // الببرونة: الحلمة عند بقّها والباقي طالع لفوق
  const bottle = (mp, out) => { const o = prop('bottle'); o.position.copy(mp).addScaledVector(out, .115); o.quaternion.setFromUnitVectors(UP, out.clone().negate()); };
  return { prayLen, bottle, draw, hide, idle, fx, frame, hand, at, D3, bn, prop, T, P, io, sm, every, play, puff, rack: () => rack };
}
