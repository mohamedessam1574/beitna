// 📖 سرير كبير وحدوتة قبل النوم (نسخة 222): لما النونة تكبر سريرها بيكبر معاها، والحدوتة بقت كتاب بجد بتقلب صفحاته بصباعك.
// الحواديت والرسومات معمولة للعبة دي.
import * as THREE from 'three';

const TAU = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S01 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .7, ...o });

/* ================= السرير ================= */
export const BED = { w: 1.74, d: .84, y: .47, lz: -.16 };
export function makeBed(g) {
  const G = new THREE.Group(), { w: W, d: D } = BED, wood = std('#fbf7ef', { roughness: .45 }), acc = std(g === 'm' ? '#7fb2dc' : '#e79ab4', { roughness: .5 }), box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  // ضهر السرير بقوس من فوق، ورجلين، وجناب
  const arch = (h, r) => { const s = new THREE.Shape(), a = D / 2; s.moveTo(-a, 0); s.lineTo(-a, h); s.quadraticCurveTo(-a, h + r, -a + r, h + r); s.lineTo(a - r, h + r); s.quadraticCurveTo(a, h + r, a, h); s.lineTo(a, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 10 }); };
  for (const [x, h] of [[W / 2 - .045, .78], [-W / 2 + .005, .40]]) { const o = new THREE.Mesh(arch(h, .16), wood); o.rotation.y = Math.PI / 2; o.position.set(x, .02, 0); o.castShadow = o.receiveShadow = true; G.add(o); }
  const heart = new THREE.Shape(); heart.moveTo(0, -.05); heart.bezierCurveTo(-.09, .01, -.05, .075, 0, .035); heart.bezierCurveTo(.05, .075, .09, .01, 0, -.05); const he = new THREE.Mesh(new THREE.ExtrudeGeometry(heart, { depth: .012, bevelEnabled: false }), acc); he.rotation.y = -Math.PI / 2; he.position.set(W / 2 - .052, .78, 0); G.add(he);
  for (const z of [-1, 1]) box(W - .1, .15, .035, wood, 0, .245, z * (D / 2 - .02)); box(W - .1, .04, D - .08, wood, 0, .25, 0);
  const mat = new THREE.Mesh(soft(W - .10, .17, D - .05, .05), std('#ffffff', { roughness: .95 })); mat.position.set(0, .385, 0); mat.castShadow = mat.receiveShadow = true; G.add(mat);
  const pil = new THREE.Mesh(soft(.32, .10, .52, .05), std('#fffdf8', { roughness: .95 })); pil.position.set(W / 2 - .24, .50, BED.lz * .6); pil.rotation.z = .10; pil.castShadow = pil.receiveShadow = true; G.add(pil);
  // اللحاف مفرود لما السرير فاضي
  const dv = new THREE.Mesh(soft(1.06, .055, D - .01, .026), std(g === 'm' ? '#bcdcf5' : '#fbd3e0', { roughness: 1, map: quilt() })); dv.position.set(-.26, .487, 0); dv.castShadow = dv.receiveShadow = true; G.add(dv); G.userData.duvet = dv;
  const fold = new THREE.Mesh(soft(.16, .07, D - .005, .03), std('#ffffff', { roughness: 1 })); fold.position.set(.30, .492, 0); fold.receiveShadow = true; G.add(fold); G.userData.fold = fold;
  return G;
}
// مكعب حروفه ناعمة
function soft(w, h, d, r) { const g = new THREE.BoxGeometry(w, h, d, 14, 4, 10), p = g.attributes.position, n = g.attributes.normal, a = V(w / 2 - r, h / 2 - r, d / 2 - r), q = V(), c = V(); for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); c.set(Math.max(-a.x, Math.min(a.x, q.x)), Math.max(-a.y, Math.min(a.y, q.y)), Math.max(-a.z, Math.min(a.z, q.z))); q.sub(c); if (q.lengthSq() > 1e-9) { q.normalize(); n.setXYZ(i, q.x, q.y, q.z); p.setXYZ(i, c.x + q.x * r, c.y + q.y * r, c.z + q.z * r); } } return g; }
let _qt = null; function quilt() { if (_qt) return _qt; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) { g.fillStyle = '#e9e4ee'; star(g, 16 + x * 32 + (y % 2) * 16, 22 + y * 42, 7); } _qt = new THREE.CanvasTexture(c); _qt.colorSpace = THREE.SRGBColorSpace; return _qt; }

/* ================= الحواديت ================= */
// كل صفحة: [الكلام، الرسمة]. الرسمة كلمات قصيرة بيرسمها draw
export const STORIES = [
  { t: 'النجمة اللي نسيت تنوّر', P: [
    ['كان يا ما كان، نجمة صغيرة اسمها لولو، ساكنة فوق البحر.', 'night sea star:.5,.3,34'],
    ['في ليلة، لولو نسيت تنوّر. المراكب تاهت، والسمك سأل: فين النور؟', 'dark sea boat:.3,.66 fish:.68,.84 dim:.5,.3,30'],
    ['القمر قال لها: غمّضي عينيكي يا لولو، وخدي نفس طويل.', 'night moon:.3,.28,44 dim:.68,.42,28'],
    ['لولو خدت نفس، وافتكرت كل اللي بيحبوها.', 'night dim:.5,.36,34 heart:.25,.55 heart:.75,.6 heart:.5,.7'],
    ['نوّرت واحدة واحدة، والمراكب رجعت بيتها.', 'night sea glow:.5,.3,38 boat:.32,.66 house:.78,.6'],
    ['ومن يومها، اللي يغمّض عينيه، لولو تنوّرله لحد الصبح.', 'night glow:.5,.32,36 bed:.5,.74']] },
  { t: 'القطة والصندوق', P: [
    ['مشمش قطة صغيرة، لقت صندوق على باب البيت.', 'day house:.75,.55 cat:.32,.74 gift:.55,.76'],
    ['حطّت ودنها عليه، وسمعت صوت البحر جواه.', 'day cat:.4,.7 gift:.6,.72 wave:.6,.45'],
    ['سمعت كمان صوت مطر، وصوت ماما وهي بتغنّي.', 'cloudy cat:.42,.72 gift:.62,.74 note:.7,.42 note:.5,.36'],
    ['فتحته بالراحة، فطلع منه نسيم دافي ولفّ حواليها.', 'day cat:.5,.7 gift:.76,.76 wave:.4,.45 heart:.62,.4'],
    ['دخلت مشمش الصندوق، ولفّت ديلها على مناخيرها.', 'night gift:.5,.72,1.8 moon:.75,.24,30'],
    ['وكل الأصوات الحلوة غنّتلها لحد ما نامت.', 'night gift:.5,.72,1.8 note:.3,.42 note:.7,.36 star:.5,.18,14']] },
  { t: 'الغيمة اللي عايزة تنام', P: [
    ['غيمة كانت طول النهار تلفّ فوق البيوت، وتعبت أوي.', 'day cloud:.5,.3,1.3 house:.25,.7 house:.72,.72'],
    ['سألت الجبل: أنام عندك؟ قال لها: أنا واقف، والواقف مبينامش.', 'day mount cloud:.62,.24,1'],
    ['سألت النهر: أنام عندك؟ قال لها: أنا بجري، والجري بيصحّي.', 'day river cloud:.5,.24,1'],
    ['لقت جنينة هادية، ووردة قالت لها: تعالي، أنا بقفل ورقي بالليل.', 'dusk flower:.5,.72 cloud:.5,.32,1'],
    ['نزلت الغيمة بالراحة، وبقت بطانية بيضا على الجنينة.', 'night cloud:.4,.72,1.6 cloud:.68,.76,1.3 moon:.75,.22,30'],
    ['الصبح لقوا الورد مبلول، وعرفوا إن الغيمة نامت كويس.', 'day flower:.3,.72 flower:.52,.68 flower:.74,.74 drop:.3,.5 drop:.6,.46']] },
];
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
function draw(g, W, H, spec) {
  const T = spec.split(' '), sky = T[0], G = g.createLinearGradient(0, 0, 0, H), C = { night: ['#1f2b5c', '#5a5fa0'], dark: ['#12183a', '#2b3260'], day: ['#8fd0f2', '#e6f6fb'], dusk: ['#f3a77c', '#fbdcb9'], cloudy: ['#93a7b8', '#d7e0e6'] }[sky] || ['#8fd0f2', '#e6f6fb'];
  G.addColorStop(0, C[0]); G.addColorStop(1, C[1]); g.fillStyle = G; g.fillRect(0, 0, W, H); const nt = sky === 'night' || sky === 'dark';
  if (nt) { g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 26; i++) { const a = (i * 73.7) % 1 || (i * .381) % 1; g.beginPath(); g.arc(((i * 97) % 100) / 100 * W, ((i * 41) % 55) / 100 * H, 1 + a * 1.4, 0, TAU); g.fill(); } }
  if (!/sea/.test(spec)) { g.fillStyle = nt ? '#33497a' : '#8cc983'; g.beginPath(); g.moveTo(0, H * .8); g.quadraticCurveTo(W * .5, H * .7, W, H * .82); g.lineTo(W, H); g.lineTo(0, H); g.fill(); }
  for (const t of T.slice(1)) {
    const [k, a = ''] = t.split(':'), [fx = .5, fy = .5, s = 1] = a.split(',').map(Number), x = (fx || .5) * W, y = (fy || .5) * H, u = W / 100; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    if (k === 'sea') { g.fillStyle = nt ? '#26407f' : '#4aa7d6'; g.fillRect(0, H * .68, W, H); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); for (let q = 0; q <= W; q += 6) g.lineTo(q, H * (.72 + i * .07) + Math.sin(q / 11 + i) * 3); g.stroke(); } }
    if (k === 'star' || k === 'glow' || k === 'dim') { const r = s * u * .42; if (k !== 'dim') { const q = g.createRadialGradient(x, y, r * .3, x, y, r * (k === 'glow' ? 3 : 1.9)); q.addColorStop(0, 'rgba(255,236,150,.85)'); q.addColorStop(1, 'rgba(255,236,150,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); } g.fillStyle = k === 'dim' ? '#8d93b8' : '#ffdf6b'; star(g, x, y, r); g.strokeStyle = '#3b3350'; g.lineWidth = u * .7; for (const e of [-1, 1]) { g.beginPath(); g.arc(x + e * r * .2, y - r * .02, r * .09, 0, Math.PI, k === 'glow'); g.stroke(); } g.beginPath(); g.arc(x, y + r * .13, r * .12, 0, Math.PI); g.stroke(); }
    if (k === 'moon') { const r = s * u * .42; g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = C[0]; g.beginPath(); g.arc(x + r * .45, y - r * .2, r * .86, 0, TAU); g.fill(); }
    if (k === 'boat') { g.fillStyle = '#b5532f'; g.beginPath(); g.moveTo(x - 13 * u, y); g.quadraticCurveTo(x, y + 13 * u, x + 13 * u, y); g.fill(); g.strokeStyle = '#6b3a22'; g.lineWidth = 2 * u * .6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 20 * u); g.stroke(); g.fillStyle = '#fff4e2'; g.beginPath(); g.moveTo(x + 1.5 * u, y - 20 * u); g.quadraticCurveTo(x + 15 * u, y - 10 * u, x + 1.5 * u, y - 2.5 * u); g.fill(); }
    if (k === 'fish') { g.fillStyle = '#ff9a4d'; g.beginPath(); g.ellipse(x, y, 8 * u, 4.6 * u, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + 6 * u, y); g.lineTo(x + 13 * u, y - 4.5 * u); g.lineTo(x + 13 * u, y + 4.5 * u); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(x - 4 * u, y - 1 * u, .9 * u, 0, TAU); g.fill(); }
    if (k === 'heart') { const r = 6 * u; g.fillStyle = '#ff7f9c'; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - 2 * r, y - r * .2, x - r, y - 1.5 * r, x, y - r * .4); g.bezierCurveTo(x + r, y - 1.5 * r, x + 2 * r, y - r * .2, x, y + r); g.fill(); }
    if (k === 'house') { g.fillStyle = '#fbe8c8'; g.fillRect(x - 12 * u, y - 4 * u, 24 * u, 18 * u); g.fillStyle = '#d9694f'; g.beginPath(); g.moveTo(x - 15 * u, y - 3 * u); g.lineTo(x, y - 17 * u); g.lineTo(x + 15 * u, y - 3 * u); g.fill(); g.fillStyle = nt ? '#ffd86b' : '#8fd0f2'; g.fillRect(x - 8 * u, y + 1 * u, 6 * u, 6 * u); g.fillStyle = '#8a5a3a'; g.fillRect(x + 1.5 * u, y + 2 * u, 6 * u, 12 * u); }
    if (k === 'bed') { g.fillStyle = '#c98f5e'; g.fillRect(x - 24 * u, y - 10 * u, 4 * u, 24 * u); g.fillRect(x + 20 * u, y - 3 * u, 4 * u, 17 * u); g.fillStyle = '#fff'; g.fillRect(x - 20 * u, y, 40 * u, 8 * u); g.fillStyle = '#f4a9c0'; g.beginPath(); g.moveTo(x - 7 * u, y); g.quadraticCurveTo(x + 6 * u, y - 9 * u, x + 20 * u, y); g.lineTo(x + 20 * u, y + 7 * u); g.lineTo(x - 7 * u, y + 7 * u); g.fill(); g.fillStyle = '#f2c9a4'; g.beginPath(); g.arc(x - 13 * u, y - 3 * u, 5.4 * u, 0, TAU); g.fill(); g.fillStyle = '#4a2f1e'; g.beginPath(); g.arc(x - 13.6 * u, y - 5 * u, 5.2 * u, Math.PI, TAU); g.fill(); g.strokeStyle = '#4a2f1e'; g.lineWidth = u * .6; g.beginPath(); g.arc(x - 11.4 * u, y - 2.8 * u, 1.2 * u, 0, Math.PI); g.stroke(); }
    if (k === 'cat') { g.fillStyle = '#f0a04b'; g.beginPath(); g.ellipse(x, y + 5 * u, 9 * u, 10 * u, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(x, y - 7 * u, 8 * u, 0, TAU); g.fill(); for (const e of [-1, 1]) { g.beginPath(); g.moveTo(x + e * 7.4 * u, y - 9 * u); g.lineTo(x + e * 7 * u, y - 19 * u); g.lineTo(x + e * 1 * u, y - 14 * u); g.fill(); } g.strokeStyle = '#f0a04b'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(x + 7 * u, y + 11 * u); g.quadraticCurveTo(x + 19 * u, y + 9 * u, x + 15 * u, y - 3 * u); g.stroke(); g.fillStyle = '#2b2320'; for (const e of [-1, 1]) { g.beginPath(); g.arc(x + e * 3 * u, y - 7.5 * u, 1.1 * u, 0, TAU); g.fill(); } g.fillStyle = '#ff7f9c'; g.beginPath(); g.arc(x, y - 5 * u, .9 * u, 0, TAU); g.fill(); }
    if (k === 'gift') { const q = u * (s || 1), w = 13 * q; g.fillStyle = '#c99a63'; g.fillRect(x - w, y - 5 * q, 2 * w, 15 * q); g.fillStyle = '#b28550'; g.fillRect(x - w - q, y - 8 * q, 2 * w + 2 * q, 4 * q); if (s > 1.2) { g.fillStyle = '#f0a04b'; g.beginPath(); g.ellipse(x, y - 8 * q, 9 * q, 4.5 * q, 0, Math.PI, TAU); g.fill(); g.beginPath(); g.arc(x - 5 * q, y - 10 * q, 4 * q, 0, TAU); g.fill(); for (const e of [-1, 1]) { g.beginPath(); g.moveTo(x - 5 * q + e * 3.6 * q, y - 11 * q); g.lineTo(x - 5 * q + e * 3.4 * q, y - 16 * q); g.lineTo(x - 5 * q + e * .4 * q, y - 13.6 * q); g.fill(); } } }
    if (k === 'wave') { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.6 * u; for (let i = 0; i < 3; i++) { g.beginPath(); for (let q = -14; q <= 14; q++) g.lineTo(x + q * u, y + i * 5 * u + Math.sin(q / 2.6) * 2 * u); g.stroke(); } }
    if (k === 'note') { g.fillStyle = g.strokeStyle = nt ? '#ffe08a' : '#5b4a8a'; g.lineWidth = 1.4 * u; g.beginPath(); g.ellipse(x, y, 3 * u, 2.2 * u, -.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + 2.6 * u, y - .6 * u); g.lineTo(x + 2.6 * u, y - 12 * u); g.quadraticCurveTo(x + 7 * u, y - 10 * u, x + 7 * u, y - 6 * u); g.stroke(); }
    if (k === 'cloud') { const q = u * (s || 1); g.fillStyle = 'rgba(255,255,255,.95)'; for (const [a, b, r] of [[-12, 0, 8], [0, -5, 11], [12, 0, 8.5], [0, 3, 9]]) { g.beginPath(); g.arc(x + a * q, y + b * q, r * q, 0, TAU); g.fill(); } g.strokeStyle = '#5b6b8a'; g.lineWidth = .9 * q; for (const e of [-1, 1]) { g.beginPath(); g.arc(x + e * 4 * q, y - 2 * q, 1.5 * q, 0, Math.PI, !nt); g.stroke(); } }
    if (k === 'mount') { g.fillStyle = '#8c93b0'; g.beginPath(); g.moveTo(W * .05, H * .8); g.lineTo(W * .36, H * .3); g.lineTo(W * .72, H * .8); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(W * .29, H * .41); g.lineTo(W * .36, H * .3); g.lineTo(W * .44, H * .41); g.lineTo(W * .37, H * .45); g.fill(); }
    if (k === 'river') { g.fillStyle = '#4aa7d6'; g.beginPath(); g.moveTo(W * .46, H * .72); g.quadraticCurveTo(W * .2, H * .86, W * .3, H); g.lineTo(W * .82, H); g.quadraticCurveTo(W * .5, H * .86, W * .56, H * .73); g.fill(); }
    if (k === 'flower') { g.strokeStyle = '#3f8f4a'; g.lineWidth = 1.8 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 17 * u); g.stroke(); g.fillStyle = '#f26d8d'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; g.beginPath(); g.arc(x + Math.cos(a) * 4.6 * u, y + Math.sin(a) * 4.6 * u, 3.9 * u, 0, TAU); g.fill(); } g.fillStyle = '#ffd86b'; g.beginPath(); g.arc(x, y, 3 * u, 0, TAU); g.fill(); }
    if (k === 'drop') { g.fillStyle = '#5bb8e8'; g.beginPath(); g.moveTo(x, y - 6 * u); g.quadraticCurveTo(x + 5 * u, y + 1 * u, x, y + 4 * u); g.quadraticCurveTo(x - 5 * u, y + 1 * u, x, y - 6 * u); g.fill(); }
    g.restore();
  }
}
const PW = .175, PH = .225;
function pageTex(st, i, side) {   // side 0: الرسمة، 1: الكلام
  const c = document.createElement('canvas'); c.width = 288; c.height = 370; const g = c.getContext('2d'); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 288, 370); const s = STORIES[st], P = s.P[i];
  if (P) { if (!side) { g.save(); g.beginPath(); g.roundRect ? g.roundRect(14, 14, 260, 342, 14) : g.rect(14, 14, 260, 342); g.clip(); g.translate(14, 14); draw(g, 260, 342, P[1]); g.restore(); }
    else { g.fillStyle = '#3a2f2a'; g.direction = 'rtl'; g.textAlign = 'center'; g.font = '800 27px Cairo, sans-serif'; let L = '', y = 92; for (const w of P[0].split(' ')) { if (g.measureText(L + ' ' + w).width > 236) { g.fillText(L, 144, y); L = w; y += 42; } else L = L ? L + ' ' + w : w; } g.fillText(L, 144, y); g.fillStyle = '#b9a88f'; g.font = '700 18px Cairo, sans-serif'; g.fillText(String(i + 1), 144, 346); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/* ================= الكتاب ================= */
// الكتاب مفتوح في الإيدين: الرسمة يمين والكلام شمال (بيتقري من اليمين)، والورقة بتتقلب من الشمال لليمين
export class Book {
  constructor(st) {
    this.st = st; this.i = 0; this.f = 0; this.G = new THREE.Group(); const cov = std(['#3b4f9a', '#c0683c', '#4f8f7a'][st % 3], { roughness: .55 }), pg = std('#fff6e6', { roughness: .95 }), box = (w, h, d, m, x, y, z, p = this.G) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
    this.S = [1, -1].map(s => { const p = new THREE.Group(); p.rotation.y = s * -.16; this.G.add(p); box(PW + .012, PH + .014, .005, cov, s * (PW / 2 + .004), 0, -.008, p); box(PW, PH, .010, pg, s * PW / 2, 0, 0, p); const m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), std('#ffffff', { roughness: .95 })); m.position.set(s * PW / 2, 0, .0056); m.receiveShadow = true; p.add(m); return m; });
    this.leaf = new THREE.Group(); this.lf = [0, 1].map(k => { const m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH, 10, 1), std('#ffffff', { roughness: .95 })); m.userData.b = m.geometry.attributes.position.array.slice(); this.leaf.add(m); return m; }); this.leaf.visible = false; this.G.add(this.leaf); this.T = {}; this.show(0); this.G.traverse(o => { if (o.isMesh) o.userData.noBatch = 1; });
  }
  tex(i, s) { const k = i + '_' + s; return this.T[k] || (this.T[k] = pageTex(this.st, i, s)); }
  put(m, t) { if (m.material.map !== t) { const n = !m.material.map; m.material.map = t; if (n) m.material.needsUpdate = true; } }
  show(i) { this.i = i; this.put(this.S[0], this.tex(i, 0)); this.put(this.S[1], this.tex(i, 1)); }   // S[0] على x الموجب
  turn(i) { if (i === this.i) return; this.from = this.i; this.to = i; this.f = 1e-4; }
  // pos: مكان الكعب، qt: دوران الكتاب (وشه z لصاحبه). k: مفتوح قد إيه
  update(dt) {
    if (!this.f) return; this.f = Math.min(1, this.f + dt / .62); const a = this.from, b = this.to, w = S01(this.f); this.leaf.visible = this.f < 1;
    // الورقة طالعة من الشمال (الكلام القديم) ونازلة على اليمين (الرسمة الجديدة)
    this.put(this.S[1], this.tex(b, 1)); this.put(this.S[0], this.tex(this.f < 1 ? a : b, 0)); this.put(this.lf[0], this.tex(a, 1)); this.put(this.lf[1], this.tex(b, 0));
    const ang = this.ang = .16 + (Math.PI - .32) * w, bend = Math.sin(w * Math.PI) * .8;
    for (const [j, m] of this.lf.entries()) { const P = m.geometry.attributes.position, B = m.userData.b; for (let i = 0; i < P.count; i++) { const u = B[i * 3] / PW + .5, r = j ? u : 1 - u, th = Math.PI - ang + bend * (r - .35) * .8; P.setXYZ(i, Math.cos(th) * r * PW, B[i * 3 + 1], Math.max(0, Math.sin(th)) * r * PW + .008); } P.needsUpdate = true; m.geometry.computeVertexNormals(); }
    if (this.f >= 1) { this.f = 0; this.show(b); }
  }
  dispose() { this.G.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); for (const k in this.T) this.T[k].dispose(); this.G.parent && this.G.parent.remove(this.G); }
}
export const BOOK = { w: PW, h: PH };
