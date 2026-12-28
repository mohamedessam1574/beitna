// 👕 الغسيل: هدوم قماش بشكلها الحقيقي بتتهز في الهوا، والحبل ومشابكه، والغسالة من جوه، وترابيزة التطبيق (نسخة 213).
// الهدمة شبكة نقط والشيدر بيحركها: متكرمشة في الإيد، مفرودة على الحبل، وبتقع من الناحية اللي من غير مشبك
import * as THREE from 'three';
import { V, cl, sm, rng, std, tex } from './chorelib.js?v=216';

export const LINE = { y: 1.78, z: .3, slot: [-1.11, -.37, .37, 1.11] };
export const WEAR = [
  { k: 'shirt', w: .60, h: .60, c: '#d4523f', n: 'التيشيرت', e: .54 }, { k: 'jeans', w: .42, h: .74, c: '#416c9e', n: 'البنطلون', e: .84 },
  { k: 'towel', w: .48, h: .66, c: '#efbf45', n: 'الفوطة', e: .88 }, { k: 'white', w: .62, h: .64, c: '#f3f2ec', n: 'القميص', e: .54 }];
export const wind = { t: { value: 0 }, a: { value: .035 } };

/* ================= الرسم ================= */
const maps = {};
export function clothMap(k) {
  if (maps[k]) return maps[k]; const D = WEAR.find(w => w.k === k), t = tex(256, 256, (g, W) => {
    const R = rng(k.charCodeAt(0)), P = p => { g.beginPath(); p.forEach(([x, y, cx, cy], i) => i ? (cx === undefined ? g.lineTo(x * W, y * W) : g.quadraticCurveTo(cx * W, cy * W, x * W, y * W)) : g.moveTo(x * W, y * W)); g.closePath(); };
    const shape = { shirt: [[.30, .015], [.70, .015, .5, .13], [.80, .05], [.99, .27], [.86, .38], [.785, .30], [.80, .985], [.20, .985], [.215, .30], [.14, .38], [.01, .27], [.20, .05]], white: [[.33, .015], [.67, .015, .5, .09], [.79, .045], [.995, .50], [.885, .55], [.785, .30], [.80, .985], [.5, .965, .66, .955], [.20, .985, .34, .955], [.215, .30], [.115, .55], [.005, .50], [.21, .045]], jeans: [[.05, .01], [.95, .01], [.995, .985], [.60, .985], [.5, .36], [.40, .985], [.005, .985]], towel: [[.005, .005], [.995, .005], [.995, .995], [.005, .995]] }[k];
    g.clearRect(0, 0, W, W); P(shape); g.save(); g.clip(); g.fillStyle = D.c; g.fillRect(0, 0, W, W);
    // نسيج وتجاعيد خفيفة
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},.035)`; g.fillRect(R() * W, R() * W, 1 + R() * 9, 1); g.fillRect(R() * W, R() * W, 1, 1 + R() * 9); }
    for (let i = 0; i < 9; i++) { const x = R() * W, y = R() * W, l = 30 + R() * 70, a = 1.2 + R() * .8, q = g.createLinearGradient(x - 7, y, x + 7, y); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.5, 'rgba(0,0,0,.07)'); q.addColorStop(1, 'rgba(255,255,255,.05)'); g.save(); g.translate(x, y); g.rotate(a - 1.57); g.translate(-x, -y); g.fillStyle = q; g.fillRect(x - 7, y - l / 2, 14, l); g.restore(); }
    g.lineJoin = 'round'; const line = (pts, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] * W, p[1] * W)); g.stroke(); g.setLineDash([]); };
    if (k === 'shirt') { g.strokeStyle = 'rgba(80,10,5,.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(.30 * W, .01 * W); g.quadraticCurveTo(.5 * W, .15 * W, .70 * W, .01 * W); g.stroke(); line([[.215, .30], [.23, .05]], 'rgba(70,10,5,.3)', 2); line([[.785, .30], [.77, .05]], 'rgba(70,10,5,.3)', 2); line([[.2, .955], [.8, .955]], 'rgba(70,10,5,.35)', 1.5, [3, 2]); g.fillStyle = '#fff4e0'; g.font = `900 ${W * .2}px sans-serif`; g.textAlign = 'center'; g.fillText('♥', .5 * W, .5 * W); }
    if (k === 'white') { line([[.5, .06], [.5, .97]], 'rgba(90,100,120,.4)', 1.5); g.fillStyle = '#c9ccd4'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(.515 * W, (.14 + i * .145) * W, 3, 0, 7); g.fill(); } P([[.33, .01], [.5, .09], [.42, .17], [.29, .05]]); g.fillStyle = '#fbfbf8'; g.fill(); g.strokeStyle = 'rgba(90,100,120,.45)'; g.lineWidth = 1.4; g.stroke(); P([[.67, .01], [.5, .09], [.58, .17], [.71, .05]]); g.fill(); g.stroke(); line([[.60, .30], [.72, .30], [.72, .42], [.66, .45], [.60, .42], [.60, .30]], 'rgba(90,100,120,.4)', 1.4); for (let i = 0; i < 11; i++) line([[.24 + i * .052, .1], [.24 + i * .052, .97]], 'rgba(110,140,190,.16)', 2); }
    if (k === 'jeans') { line([[.05, .06], [.95, .06]], 'rgba(20,30,50,.5)', 1.5); g.fillStyle = 'rgba(20,35,60,.25)'; g.fillRect(0, 0, W, .06 * W); const st = 'rgba(226,170,90,.85)'; line([[.5, .06], [.5, .34]], st, 1.4, [4, 2]); line([[.53, .06], [.53, .22], [.5, .27]], st, 1.4, [4, 2]); line([[.10, .07], [.14, .17], [.30, .20], [.32, .07]], st, 1.4, [4, 2]); line([[.90, .07], [.86, .17], [.70, .20], [.68, .07]], st, 1.4, [4, 2]); for (const x of [.2, .8]) { const q = g.createRadialGradient(x * W, .5 * W, 4, x * W, .5 * W, 46); q.addColorStop(0, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, W, W); } line([[0, .955], [.4, .955]], st, 1.2, [4, 2]); line([[.6, .955], [1, .955]], st, 1.2, [4, 2]); }
    if (k === 'towel') { g.fillStyle = '#fff3d2'; for (const y of [.10, .15, .85, .80]) g.fillRect(0, y * W, W, .022 * W); g.fillStyle = 'rgba(120,80,0,.10)'; for (let i = 0; i < 1500; i++) g.fillRect(R() * W, R() * W, 1.4, 1.4); g.fillStyle = 'rgba(255,250,235,.9)'; for (let i = 0; i < 44; i++) { g.fillRect((i / 44) * W, .985 * W, 3, .015 * W); g.fillRect((i / 44) * W, 0, 3, .015 * W); } }
    g.restore();
  }); return (maps[k] = t);
}

/* ================= القماش ================= */
const DEF = `uniform float uG, uT, uW, uS; uniform vec2 uP, uD;
vec3 clo(vec2 q) { // q.x من -1 لـ 1 بالعرض، q.y من 0 (فوق) لـ 1 (تحت)
  float hw = uD.x*.5, x = q.x*hw, t = q.y, y = -t*uD.y, z = 0., G = uG, H = 1.-uG;
  float w = mix(1., .13 + .38*t - .12*t*t, G); y -= abs(q.x)*hw*.62*G*(1.-t*.55); z += (sin(q.x*9.+uS)*.030 + sin(q.x*17.+t*3.+uS)*.012)*G*(.45+t*.7); x *= w;
  float o = max(max(uP.x - q.x, q.x - uP.y), 0.), m = clamp((q.x-uP.x)/max(uP.y-uP.x,.05),0.,1.); y -= H*(o*hw*1.05*(1.-.4*t) + (1.-t)*.030*4.*m*(1.-m)*(uP.y-uP.x)*.5); x -= H*sign(q.x)*o*hw*.55*(1.-t*.3); z += H*o*hw*.35*sin(uS+t*4.);
  z += H*(sin(q.x*7.+uS)*.010*(1.-t) + sin(q.x*4.+uS*2.)*.012*t);
  float a = uT*1.55+uS, k = t*t; z += uW*H*k*(sin(a+q.x*1.3)*1.6 + sin(a*1.9+t*3.+q.x*2.)*.7 + .9); x += uW*H*k*sin(a*.7)*.35; z += uW*G*t*sin(a*1.4)*.6; return vec3(x, y, z); }\n`;
const hook = (m, u) => { m.onBeforeCompile = s => {
  Object.assign(s.uniforms, u); s.vertexShader = DEF + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec2 cq = vec2(uv.x*2.-1., 1.-uv.y); vec3 c0 = clo(cq), cx = clo(cq+vec2(.03,0.))-c0, cy = clo(cq+vec2(0.,.03))-c0; vec3 objectNormal = normalize(cross(cx, -cy));')
    .replace('#include <begin_vertex>', s.vertexShader.includes('#include <beginnormal_vertex>') && !m.isMeshDepthMaterial ? 'vec3 transformed = c0;' : 'vec3 transformed = clo(vec2(uv.x*2.-1., 1.-uv.y));');
}; m.customProgramCacheKey = () => m.isMeshDepthMaterial ? 'clothd' : 'cloth'; return m; };
const geo = {};
export function cloth(k) {
  const D = WEAR.find(w => w.k === k), g = geo[k] || (geo[k] = new THREE.PlaneGeometry(D.w, D.h, 18, 16).translate(0, -D.h / 2, 0)), u = { uG: { value: 0 }, uT: wind.t, uW: { value: wind.a.value }, uS: { value: k.charCodeAt(0) % 7 }, uP: { value: new THREE.Vector2(-.86, .86) }, uD: { value: new THREE.Vector2(D.w, D.h) } };
  const m = new THREE.Mesh(g, hook(std('#ffffff', .95, 0, { map: clothMap(k), alphaTest: .5, side: THREE.DoubleSide }), u)); m.customDepthMaterial = hook(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: clothMap(k), alphaTest: .5 }), u);
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.u = u; m.userData.k = k; m.userData.mv = m.userData.noBatch = 1; return m;
}
// ارتفاع حرف الهدمة عند q (زي الشيدر) عشان المشبك يركب مكانه
export const topAt = (m, q) => { const { uP, uD } = m.userData.u, a = uP.value.x, b = uP.value.y, k = cl((q - a) / Math.max(b - a, .05), 0, 1); return -(.03 * 4 * k * (1 - k) * (b - a) * .5); };

/* ================= المشبك والسبت ================= */
const G0 = {}, one = (k, f) => G0[k] || (G0[k] = f());
export function peg(c = '#c89a5b') {
  const g = new THREE.Group(), b = one('peg', () => { const s = new THREE.BoxGeometry(.011, .075, .007, 1, 4, 1), p = s.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .02) p.setZ(i, p.getZ(i) + .004); s.computeVertexNormals(); return s; });
  for (const s of [1, -1]) { const m = new THREE.Mesh(b, one('pm' + c, () => std(c, .7))); m.position.z = s * .0065; m.rotation.x = s * -.10; if (s < 0) m.rotation.y = Math.PI; m.castShadow = true; g.add(m); }
  const s = new THREE.Mesh(one('ps', () => new THREE.TorusGeometry(.006, .0016, 6, 12)), one('psm', () => std('#b9bfc4', .3, .7))); s.position.y = .006; s.rotation.y = Math.PI / 2; g.add(s); g.traverse(o => { o.userData.mv = 1; }); return g;
}
export function basket(full = 1) {
  const g = new THREE.Group(), bt = one('bt', () => tex(128, 64, (c, w, h) => { c.fillStyle = '#e9e4da'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(60,60,70,.55)'; for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.roundRect(i * 8 + 2.5, j * 14 + 6, 3, 9, 1.5); c.fill(); } })); bt.wrapS = THREE.RepeatWrapping; bt.repeat.set(2, 1);
  const wall = new THREE.Mesh(one('bw', () => { const q = new THREE.CylinderGeometry(.235, .185, .25, 28, 1, true); q.scale(1.15, 1, .82); return q; }), one('bwm', () => std('#ffffff', .6, 0, { map: bt, side: THREE.DoubleSide }))), fl = new THREE.Mesh(one('bf', () => { const q = new THREE.CircleGeometry(.186, 28).rotateX(-Math.PI / 2); q.scale(1.15, 1, .82); return q; }), one('bfm', () => std('#d8d2c6', .7))), rim = new THREE.Mesh(one('br', () => { const q = new THREE.TorusGeometry(.237, .011, 8, 32).rotateX(Math.PI / 2); q.scale(1.15, 1, .82); return q; }), one('brm', () => std('#8fb7c9', .5)));
  wall.position.y = .125; rim.position.y = .25; wall.castShadow = rim.castShadow = wall.receiveShadow = true; g.add(wall, fl, rim); if (full) WEAR.forEach((w, i) => { const b = lump(w.k); b.position.set([-.08, .1, .02, -.02][i], .16 + i * .022, [-.04, .02, .07, -.05][i]); b.rotation.set(i, i * 2, i * .7); b.scale.multiplyScalar(1.12); g.add(b); (g.userData.lump ||= []).push(b); });
  g.traverse(o => { o.userData.mv = 1; }); g.userData.noBatch = 1; return g;
}
// هدمة متكوّرة في الإيد أو السبت
export function lump(k) {
  const q = one('lump', () => { const s = new THREE.SphereGeometry(.095, 34, 22), p = s.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(), f = Math.sin(n.x * 7 + n.y * 4) * .5 + Math.sin(n.y * 9 - n.z * 6 + 1) * .35 + Math.sin(n.z * 13 + n.x * 9) * .22; v.multiplyScalar(1 + f * .19); p.setXYZ(i, v.x * 1.15, v.y * .72, v.z); } s.computeVertexNormals(); const u = s.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, cl(.32 + p.getX(i) * .75, .24, .40), cl(.42 + p.getZ(i) * 1.1 + p.getY(i), .2, .62)); return s; });
  const m = new THREE.Mesh(q, one('lm' + k, () => std('#ffffff', .95, 0, { map: clothMap(k) }))); m.castShadow = m.receiveShadow = true; m.userData.mv = 1; m.userData.k = k; return m;
}

/* ================= الحبل في الجنينة ================= */
export function makeLine(g, { M, mesh, box }) {
  const st = M('#7d868c', { metalness: .5, roughness: .4 }), wr = M('#e9e9e4', { roughness: .6 }), L = LINE;
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.026, .03, 1.86, 12), st, g, s * 1.6, .93, 0); mesh(new THREE.CylinderGeometry(.09, .10, .03, 16), M('#9a9a92', { roughness: .9 }), g, s * 1.6, .012, 0); const a = mesh(new THREE.CylinderGeometry(.018, .018, .78, 10).rotateX(Math.PI / 2), st, g, s * 1.6, L.y, 0); a.castShadow = true; for (const z of [-L.z, L.z]) { mesh(new THREE.TorusGeometry(.014, .004, 6, 12), wr, g, s * 1.592, L.y, z).rotation.y = Math.PI / 2; const b = mesh(new THREE.CylinderGeometry(.011, .011, .32, 8), st, g, s * 1.6, L.y - .1, z * .5); b.rotation.x = Math.sign(z) * .95; } }
  for (const z of [-L.z, L.z]) { const c = new THREE.CatmullRomCurve3([[-1.6, 0], [-.8, -.012], [0, -.016], [.8, -.012], [1.6, 0]].map(p => V(p[0], L.y + p[1], z))); mesh(new THREE.TubeGeometry(c, 24, .0035, 6), wr, g).castShadow = false; }
  g.userData.wear = WEAR.map((w, i) => { const m = cloth(w.k), pg = []; m.position.set(L.slot[i], L.y - .012, L.z); for (const s of [-1, 1]) { const p = peg(); m.add(p); pg.push(p); } m.userData.pegs = pg; setPegs(m, -w.e, w.e); g.add(m); return m; });
}
// ترابيزة التطبيق جنب الحبل
export function foldTable({ M, box }) { const g = new THREE.Group(), wd = M('#c9a273', { roughness: .7 }), lg = M('#e8e4db', { roughness: .5 }), T = TABLE; box(g, T.w, .035, T.d, wd, 0, T.y - .035, 0); box(g, T.w - .1, .05, T.d - .1, lg, 0, T.y - .085, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, .04, T.y - .035, .04, lg, x * (T.w / 2 - .06), 0, z * (T.d / 2 - .06)); return g; }
export const TABLE = { y: .80, w: .92, d: .58 };
export function setPegs(m, a, b) { const u = m.userData.u, D = u.uD.value; { const e = WEAR.find(w => w.k === m.userData.k).e; u.uP.value.set(a ?? -e, b ?? e); }; (m.userData.pegs || []).forEach((p, i) => { const q = i ? b : a; p.visible = q !== null && q !== undefined; if (p.visible) p.position.set(q * D.x / 2, .004, 0); }); }
export const tint = (m, on) => { m.material.color.set(on ? '#f3b8c4' : '#ffffff'); };
