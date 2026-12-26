// 👧 جسم الطفل الحقيقي (نسخة 186، طلب محمد «محاكاه للحقيقه وتكبر وتمشي»): مجسّم واحد بيكبر من يوم الولادة لحد 11 سنة من غير ما ينط من شكل لشكل.
// الشكل معمول من بيانات MakeHuman (CC0، ملكية عامة): مولود، سنة، طفل كبير، واللي بينهم بيتحسب بالسن. الملامح بتيجي من شكل الأب والأم.
// الملف فيه الراس والدراعات والرجلين واللبس بس. اللبس جزء من المجسّم ومفيش جسم من غير لبس.
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { matteHair } from './avatar.js?v=191';

const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const interp = (x, xs, ys) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return lerp(ys[i - 1], ys[i], (x - xs[i - 1]) / (xs[i] - xs[i - 1])); return ys[ys.length - 1]; };
export const rnd = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

/* ---------------- السن ---------------- */
// أيام اللعبة → شهور في الحقيقة (مواعيد المراحل زي ما هي: يومين بتحبي، 4 بتمشي، 7 طفلة، 14 مدرسة، 30 كبيرة)
export const monthsOf = d => interp(d, [0, 1, 2, 3, 4, 5.5, 7, 14, 30, 90], [0, 3.5, 7, 9.5, 12, 20, 36, 72, 132, 140]);
// الطول الحقيقي بالمتر لكل سن (متوسط)، والمقاس في اللعبة أكبر شوية زي الكبار
const HM = [0, 3, 6, 9, 12, 18, 24, 36, 48, 60, 72, 96, 120, 132, 144], HC = [.5, .6, .665, .71, .75, .815, .865, .955, 1.03, 1.10, 1.16, 1.28, 1.39, 1.45, 1.5];
export const heightCm = m => interp(m, HM, HC) * 100;
// عدد السنان اللبن اللي طلعت
export const teethOf = m => Math.floor(interp(m, [5.5, 8, 10, 12, 16, 20, 30], [0, 2, 4, 6, 12, 16, 20]));
export const heightOf = m => interp(m, HM, HC) * 1.12;
// كل شكل قد إيه: مولود / سنة / طفل كبير
const mixOf = m => { const n = clamp(1 - m / 10), c = interp(m, [10, 24, 36, 72, 108, 132], [0, .16, .28, .56, .84, 1]); return m < 10 ? [n, 1 - n, 0] : [0, 1 - c, c]; };

/* ---------------- الملف ---------------- */
let dataP = null;
export function loadKid() {
  return dataP || (dataP = (async () => {
    const [buf, tex] = await Promise.all([
      fetch('models/kid.bin?v=2').then(r => { if (!r.ok) throw new Error('kid ' + r.status); return r.arrayBuffer(); }),
      new THREE.TextureLoader().loadAsync('textures/kid_skin.webp?v=2'), MeshoptDecoder.ready]);
    tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4; tex.premultiplyAlpha = false;
    const h = new DataView(buf), jl = h.getUint32(4, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, jl))), base = 8 + jl;
    M.tex = tex; M.part = {};
    for (const p of M.parts) {
      const q = M.part[p.n] = { feat: [], expr: [] };
      const ib = new Uint8Array(p.i * 4); MeshoptDecoder.decodeIndexBuffer(ib, p.i, 4, new Uint8Array(buf, base + p.ix[0], p.ix[1])); q.index = new Uint16Array(new Uint32Array(ib.buffer));
      for (const [k, st, o, l] of p.s) {
        const b = new Uint8Array(p.v * st); MeshoptDecoder.decodeVertexBuffer(b, p.v, st, new Uint8Array(buf, base + o, l));
        const a = k === 'u' ? new Uint16Array(b.buffer) : st === 8 ? new Int16Array(b.buffer) : b;
        if (k[0] === 'f') q.feat[+k.slice(1)] = a; else if (k[0] === 'e') q.expr[+k.slice(1)] = a; else q[k === 'n' ? 'n0' : k] = a;
      }
      // النقط اللي فوق بعض (عند حرف الصورة) بتاخد نفس الإضاءة
      const seen = new Map(), w = q.weld = new Uint16Array(p.v); for (let i = 0; i < p.v; i++) { const k = q.b[i * 4] + ',' + q.b[i * 4 + 1] + ',' + q.b[i * 4 + 2] + ',' + q.c[i * 4] + ',' + q.c[i * 4 + 1] + ',' + q.c[i * 4 + 2]; if (!seen.has(k)) seen.set(k, i); w[i] = seen.get(k); }
    }
    M.ji = {}; M.joints.forEach((n, i) => (M.ji[n] = i)); M.bi = {}; M.bones.forEach((n, i) => (M.bi[n] = i));
    return M;
  })().catch(e => { dataP = null; throw e; }));
}

/* ---------------- الملامح من الأب والأم ---------------- */
// ملامح كل شخصية من شخصيات اللعبة: لون البشرة والشعر والعين، وشكل الوش (نفس أسامي الملامح في الملف)
export const FACES = {
  rb_m_1: { skin: '#d9a988', hair: '#2b2019', eye: '#4a3020', noseW: .3, noseUp: 0, noseLong: .35, lips: -.1, mouthW: .2, eyeBig: 0, eyeUp: 0, cheek: -.1, round: -.2, chinW: .4, brow: .1 },
  rb_m_2: { skin: '#c8946f', hair: '#1d1613', eye: '#3a2418', noseW: .4, noseUp: -.2, noseLong: .3, lips: .3, mouthW: .3, eyeBig: .1, eyeUp: .1, cheek: 0, round: .1, chinW: .2, brow: .2 },
  rb_m_3: { skin: '#dcae8e', hair: '#3a2a1e', eye: '#5a4028', noseW: .1, noseUp: .2, noseLong: .2, lips: 0, mouthW: .1, eyeBig: .2, eyeUp: 0, cheek: .1, round: 0, chinW: .3, brow: 0 },
  rb_m_4: { skin: '#b98360', hair: '#17110e', eye: '#2e1c12', noseW: .6, noseUp: -.1, noseLong: .2, lips: .5, mouthW: .4, eyeBig: 0, eyeUp: .1, cheek: .1, round: .1, chinW: .3, brow: .1 },
  rb_f_1: { skin: '#e2b598', hair: '#3b2618', eye: '#4d3422', noseW: -.4, noseUp: .4, noseLong: -.2, lips: .4, mouthW: 0, eyeBig: .4, eyeUp: .3, cheek: .3, round: .3, chinW: -.3, brow: .3 },
  rb_f_2: { skin: '#dba98a', hair: '#241812', eye: '#3c2618', noseW: -.2, noseUp: .2, noseLong: 0, lips: .5, mouthW: .1, eyeBig: .4, eyeUp: .4, cheek: .2, round: .2, chinW: -.2, brow: .3 },
  rb_f_3: { skin: '#e6bea2', hair: '#5a3d28', eye: '#5f4630', noseW: -.4, noseUp: .5, noseLong: -.2, lips: .2, mouthW: 0, eyeBig: .5, eyeUp: .1, cheek: .2, round: .1, chinW: -.3, brow: .2 },
  rb_f_4: { skin: '#cf9c79', hair: '#1a1310', eye: '#33201a', noseW: .1, noseUp: .1, noseLong: 0, lips: .6, mouthW: .2, eyeBig: .3, eyeUp: .3, cheek: .3, round: .4, chinW: -.1, brow: .2 },
  rb_f_5: { skin: '#dcac8c', hair: '#2a1c14', eye: '#4a2f1e', noseW: -.2, noseUp: .1, noseLong: .1, lips: .4, mouthW: .1, eyeBig: .4, eyeUp: .2, cheek: .1, round: 0, chinW: -.2, brow: .3 },
};
const FK = ['noseW', 'noseUp', 'noseLong', 'lips', 'mouthW', 'eyeBig', 'eyeUp', 'cheek', 'round', 'chinW', 'brow'];
// كل ملمح يا إما من الأب يا إما من الأم يا إما وسط، وثابت طول العمر (نفس الرقم على الموبايلين)
export function genesOf(dad, mom, seed, look = {}) {
  const R = rnd(seed), a = FACES[dad] || FACES.rb_m_1, b = FACES[mom] || FACES.rb_f_1, o = {}, c = (x, y, k) => '#' + new THREE.Color(x).lerp(new THREE.Color(y), k).getHexString();
  for (const k of FK) { const r = R(), t = r < .36 ? .12 : r < .72 ? .88 : .5; o[k] = lerp(a[k], b[k], t); }
  o.skin = c(a.skin, b.skin, .3 + R() * .4); o.hair = R() < .6 ? (new THREE.Color(a.hair).getHSL({}).l < new THREE.Color(b.hair).getHSL({}).l ? a.hair : b.hair) : c(a.hair, b.hair, .5); o.eye = R() < .5 ? a.eye : b.eye; o.seed = seed;
  if (look.keepSkin) o.skin = look.keepSkin;
  return o;
}

/* ---------------- خامات اللبس ---------------- */
const canvasTex = (w, h, draw, rep = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const PAT = {}, TAU = Math.PI * 2;
function pattern(k) {
  return PAT[k] || (PAT[k] = canvasTex(128, 128, (g, W) => {
    g.fillStyle = { star: '#dedede', dot: '#dedede', flower: '#d6d6d6' }[k] || '#fff'; g.fillRect(0, 0, W, W);
    const R = rnd(7); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},.05)`; g.fillRect(R() * W, R() * W, 2, 1); }   // نسيج القماش
    const at = (f) => { for (const [x, y] of [[32, 32], [96, 96]]) { g.save(); g.translate(x, y); f(); g.restore(); } };
    if (k === 'star') { g.fillStyle = '#fff'; g.globalCompositeOperation = 'source-over'; at(() => { g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }); }
    if (k === 'dot') at(() => { g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); });
    if (k === 'stripe') { g.fillStyle = 'rgba(40,50,80,.55)'; for (let y = 0; y < W; y += 32) g.fillRect(0, y, W, 13); }
    if (k === 'flower') at(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.beginPath(); g.fillStyle = 'rgba(255,255,255,.95)'; g.arc(Math.cos(a) * 9, Math.sin(a) * 9, 7, 0, TAU); g.fill(); } g.fillStyle = 'rgba(250,205,90,1)'; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); });
    if (k === 'check') { g.fillStyle = 'rgba(30,30,60,.18)'; for (let y = 0; y < W; y += 32) { g.fillRect(0, y, W, 16); g.fillRect(y, 0, 16, W); } }
    if (k === 'denim') { for (let i = -W; i < W; i += 4) { g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + W, W); g.stroke(); } }
  }));
}
let wrinkle = null;
function wrinkleTex() {   // ثنيات القماش
  if (wrinkle) return wrinkle; const W = 128, h = new Float32Array(W * W), R = rnd(11);
  for (let k = 0; k < 26; k++) { const cx = R() * W, cy = R() * W, a = R() * Math.PI, l = 14 + R() * 26, w = 2.5 + R() * 3, s = R() < .6 ? 1 : -1; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { let dx = x - cx, dy = y - cy; dx -= W * Math.round(dx / W); dy -= W * Math.round(dy / W); const u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a) + Math.sin(u * .12) * 3; h[y * W + x] += s * Math.exp(-(u * u) / (l * l) - (v * v) / (w * w)); } }
  const d = new Uint8Array(W * W * 4); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const q = (X, Y) => h[((Y + W) % W) * W + (X + W) % W], nx = (q(x - 1, y) - q(x + 1, y)) * 1.1, ny = (q(x, y - 1) - q(x, y + 1)) * 1.1, L = Math.hypot(nx, ny, 1), i = (y * W + x) * 4; d[i] = (nx / L * .5 + .5) * 255; d[i + 1] = (ny / L * .5 + .5) * 255; d[i + 2] = (1 / L * .5 + .5) * 255; d[i + 3] = 255; }
  wrinkle = new THREE.DataTexture(d, W, W); wrinkle.wrapS = wrinkle.wrapT = THREE.RepeatWrapping; wrinkle.magFilter = THREE.LinearFilter; wrinkle.minFilter = THREE.LinearMipmapLinearFilter; wrinkle.generateMipmaps = true; wrinkle.needsUpdate = true; return wrinkle;
}

/* ---------------- الدولاب ---------------- */
// p: القطع · الألوان [القماش، الطرف] · sl: طول الكم (0 كتف، .5 كوع، 1 رسغ) · lg: طول الرجل (.5 ركبة، 1 كعب) · hem: آخر التيشيرت
export const WEAR = {
  onesie: { p: ['suit'], c: ['#f6b9c9', '#ffffff'], pat: 'star', sl: 1.02 }, onesieB: { p: ['suit'], c: ['#a9cfe8', '#ffffff'], pat: 'star', sl: 1.02 }, onesieY: { p: ['suit'], c: ['#f3dfa6', '#ffffff'], pat: 'dot', sl: 1.02 },
  romper: { p: ['top', 'bot'], c: ['#f3e3c3', '#e79aa9'], c2: ['#e79aa9', '#e79aa9'], pat: 'dot', pat2: 'plain', sl: .98, lg: .97, hem: .80 }, romperB: { p: ['top', 'bot'], c: ['#eef2f4', '#5f86b3'], c2: ['#5f86b3', '#5f86b3'], pat: 'stripe', pat2: 'plain', sl: .98, lg: .97, hem: .80 },
  dress: { p: ['top', 'skirt', 'bot'], c: ['#e58ba2', '#ffffff'], c2: ['#fbf3ee', '#fbf3ee'], pat: 'flower', pat2: 'plain', sl: .30, lg: .96, hem: .80, sk: .44 }, dressY: { p: ['top', 'skirt', 'bot'], c: ['#f1c65e', '#ffffff'], c2: ['#ffffff', '#ffffff'], pat: 'dot', pat2: 'plain', sl: .30, lg: .96, hem: .80, sk: .44 },
  jeans: { p: ['top', 'bot'], c: ['#f7d9df', '#e58ba2'], c2: ['#5d7da3', '#486487'], pat: 'stripe', pat2: 'denim', sl: .30, lg: .98, hem: .92 }, jeansB: { p: ['top', 'bot'], c: ['#e4574c', '#ffffff'], c2: ['#4f6f96', '#3f5a7b'], pat: 'plain', pat2: 'denim', sl: .32, lg: .98, hem: .94 },
  school: { p: ['top', 'skirt', 'bot'], c: ['#ffffff', '#2f4468'], c2: ['#2f4468', '#2f4468'], cs: ['#2f4468', '#2f4468'], pat: 'plain', pat2: 'plain', sl: .34, lg: .97, hem: .80, sk: .42 }, schoolB: { p: ['top', 'bot'], c: ['#ffffff', '#2f4468'], c2: ['#2f4468', '#2f4468'], pat: 'plain', pat2: 'plain', sl: .34, lg: .98, hem: .94 },
  pj: { p: ['top', 'bot'], c: ['#cfd9f2', '#8ea3d6'], c2: ['#cfd9f2', '#8ea3d6'], pat: 'star', pat2: 'star', sl: 1, lg: .99, hem: .96 }, pjG: { p: ['top', 'bot'], c: ['#f7d3dd', '#e79aa9'], c2: ['#f7d3dd', '#e79aa9'], pat: 'star', pat2: 'star', sl: 1, lg: .99, hem: .96 },
};

const COL = .245;   // فتحة الرقبة
/* ---------------- المجسّم ---------------- */
const SKIN_VS = 'attribute vec4 aL; varying vec4 vL;\n', PASS = '#include <begin_vertex>\n vL = aL;';
export class KidMesh {
  constructor(M, { g = 'f', genes = {}, months = 0 } = {}) {
    this.M = M; this.g = g; this.genes = genes; this.group = new THREE.Group(); this.meshes = {}; this.months = -1; this.grownOut = 0; this.flush = 0; this.wear = null; this.feet = 'bare';
    this.bones = M.bones.map(n => { const b = new THREE.Bone(); b.name = 'Bip01_' + n; this.group.add(b); return b; });
    this.skeleton = new THREE.Skeleton(this.bones, this.bones.map(() => new THREE.Matrix4()));
    this.expr = new Float32Array(M.expr.length);
    this.makeMats();
    this.eyes = ['L_', 'R_'].map(() => { const e = new THREE.Mesh(eyeGeo(), this.mats.eye); e.castShadow = false; e.receiveShadow = false; const p = new THREE.Group(); p.add(e); this.group.add(p); p.ball = e; return p; });
    this.setAge(months); this.setLook({}); this.setWear(g === 'm' ? 'onesieB' : 'onesie');
  }
  makeMats() {
    const M = this.M, G = this.genes, U = this.U = {
      uSkin: { value: new THREE.Color() }, uHair: { value: new THREE.Color() }, uFuzz: { value: .5 }, uBrow: { value: .5 }, uFlush: { value: 0 }, uHide: { value: new THREE.Vector4(1, -1, 9, 0) },
      uCut: { value: new THREE.Vector4() }, uTeeth: { value: new THREE.Vector4(0, 0, 0, 0) }, uWet: { value: 0 },
    };
    const skin = new THREE.MeshStandardMaterial({ map: M.tex, vertexColors: true, roughness: .62, envMapIntensity: .9 });
    skin.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uSkin: U.uSkin, uHair: U.uHair, uFuzz: U.uFuzz, uBrow: U.uBrow, uFlush: U.uFlush, uHide: U.uHide });
      s.vertexShader = SKIN_VS + s.vertexShader.replace('#include <begin_vertex>', PASS);
      s.fragmentShader = 'varying vec4 vL; uniform vec3 uSkin, uHair; uniform float uFuzz, uBrow, uFlush; uniform vec4 uHide; float hairA;\n' + s.fragmentShader
        // ضل الخدود على وشها خفيف: ضل الشمس دقته قليلة على وش صغير وبيبان زي شنب
        .replace('#include <shadowmap_pars_fragment>', THREE.ShaderChunk.shadowmap_pars_fragment.replaceAll('return mix( 1.0, shadow, shadowIntensity )', 'return mix( 1.0, shadow, shadowIntensity * .45 )'))
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          if (vL.x > .0005 ? vL.x < uHide.x : vL.y > .02 ? (vL.y > uHide.y && vL.y < uHide.z) : (vL.z > uHide.w && vL.y < .02)) discard;`)
        .replace('#include <map_fragment>', `vec4 tx = texture2D(map, vMapUv); vec3 tc = tx.rgb / .848; hairA = (1. - tx.a) * (vL.w > .02 ? uFuzz : uBrow);
          float bl = clamp((tc.r - tc.g) * 1.2, 0., 1.);
          vec3 sk = uSkin * tc; sk = mix(sk, sk * vec3(1.06, .74, .70), uFlush * clamp(.35 + bl * 2.2, 0., 1.) * step(.055, vMapUv.y));
          diffuseColor.rgb = mix(sk, uHair * .9, clamp(hairA, 0., 1.));`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(.055, .030, .024) * (1. - hairA);');
    };
    skin.customProgramCacheKey = () => 'kidskin';
    const cloth = key => {
      const u = { uC: { value: new THREE.Color() }, uT: { value: new THREE.Color() }, uH: { value: new THREE.Vector4(1, 1, 1, 0) }, uCol: { value: 0 } }, m = new THREE.MeshStandardMaterial({ map: pattern('plain'), normalMap: wrinkleTex(), normalScale: new THREE.Vector2(.16, .16), vertexColors: true, roughness: .92, side: THREE.DoubleSide, envMapIntensity: .8 });
      m.onBeforeCompile = s => {
        Object.assign(s.uniforms, u); s.vertexShader = SKIN_VS + s.vertexShader.replace('#include <begin_vertex>', PASS);
        // uH: طول الكم، طول الرجل، آخر القطعة تحت، أولها فوق
        s.fragmentShader = 'varying vec4 vL; uniform vec3 uC, uT; uniform vec4 uH; uniform float uCol;\n' + s.fragmentShader
          .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
            float cut = vL.x > .0005 ? uH.x - vL.x : min(vL.y > .25 ? uH.y - vL.y : 9., (uH.z - vL.z) * .6); cut = min(cut, min(uH.w > 1. ? vL.z - (uH.w - 1.) : 9., vL.w - uCol)); if (cut < 0.) discard;`)
          .replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= mix(uC, uT, step(cut, .03)); bool fold = !gl_FrontFacing && cut > .10 && (vL.x > .0005 || vL.y > .25); if (!gl_FrontFacing && !fold) diffuseColor.rgb *= .72;')
          // ثنية الكوع والركبة: القماش بيتقلب جوّه بعضه، فبيتلوّن زي اللي حواليه مش شق غامق
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if (!gl_FrontFacing) normal = normalize(vNormal);')
          // بطانة الياقة والكم في الضل: مش سودا
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (!gl_FrontFacing) totalEmissiveRadiance += diffuseColor.rgb * .20;');
      };
      m.customProgramCacheKey = () => 'kidcloth'; m.userData.u = u; m.userData.k = key; return m;
    };
    const teeth = new THREE.MeshStandardMaterial({ color: '#fbf6ea', roughness: .3, emissive: '#fbf0e0', emissiveIntensity: .10 });
    teeth.onBeforeCompile = s => {
      s.uniforms.uTeeth = U.uTeeth; s.vertexShader = SKIN_VS + s.vertexShader.replace('#include <begin_vertex>', PASS);
      // كل سنّة لوحدها: بتطلع من النص للجنب، والقواطع بتقع في سن المدرسة وترجع
      s.fragmentShader = 'varying vec4 vL; uniform vec4 uTeeth;\n' + s.fragmentShader.replace('#include <map_fragment>', `
        float tk = abs(vL.x) * 6.2, ti = floor(tk), tf = fract(tk), up = step(0., vL.y), n = mix(uTeeth.y, uTeeth.x, up), grow = clamp(n - ti, 0., 1.), lost = mix(uTeeth.w, uTeeth.z, up); if (ti < .5 && lost > .02) grow = min(grow, 1. - lost);
        float h = up > .5 ? 1. - vL.z : vL.z; if (grow < .02 || h > .22 + grow * .8) { if (vL.z * (2. * up - 1.) + (1. - up) < .38) discard; diffuseColor.rgb = vec3(.62, .25, .24); } else { diffuseColor.rgb *= 1. - .45 * smoothstep(.40, .5, abs(tf - .5)); if (h > .12 + grow * .8 + .10 * abs(tf - .5) * 2.) discard; }`);
    }; teeth.customProgramCacheKey = () => 'kidteeth';
    const lash = new THREE.MeshStandardMaterial({ map: lashTex(), color: '#1b1310', roughness: .9, side: THREE.DoubleSide, transparent: true, depthWrite: false, alphaTest: .05 });
    this.mats = { skin, teeth, lash, tongue: new THREE.MeshStandardMaterial({ color: '#c9696a', roughness: .5 }), eye: new THREE.MeshStandardMaterial({ map: eyeTex(G.eye || '#4a3020'), roughness: .12, envMapIntensity: 1.6 }),
      hair: new THREE.MeshStandardMaterial({ map: strandTex(), roughness: .62, side: THREE.DoubleSide, alphaTest: .30, vertexColors: true }), wisp: new THREE.MeshStandardMaterial({ map: strandTex(), roughness: .62, side: THREE.DoubleSide, transparent: true, depthWrite: false, alphaTest: .02, vertexColors: true }), tie: new THREE.MeshStandardMaterial({ color: '#ff6f9f', roughness: .7 }),
      suit: cloth('suit'), top: cloth('top'), bot: cloth('bot'), skirt: cloth('skirt'), foot: cloth('foot'), shoe: cloth('shoe') };
    this.mats.shoe.roughness = .6; matteHair(this.mats.hair); matteHair(this.mats.wisp);
  }
  setLook(l) { const G = this.genes, U = this.U; U.uSkin.value.set(G.skin || l.skin || '#e2b598'); this.hairC = new THREE.Color(G.hair || l.hair || '#2a1f18'); this.hairAge(); }
  // شعر البيبي أفتح وأنعم، وبيغمق لوحده مع السن
  hairAge() { if (!this.hairC) return; const k = interp(this.months, [0, 12, 30, 72], [.38, .28, .12, 0]), c = this.hairC.clone().lerp(new THREE.Color('#9a6b45'), k); this.U.uHair.value.copy(c); this.mats.wisp.color.copy(this.mats.hair.color.copy(c).multiplyScalar(3.1)); }
  J(n, k = 1) { const M = this.M, i = M.ji[n] * 3, w = this.w, o = V3(); for (let a = 0; a < 3; a++) o.setComponent(a, w[0] * M.JK[0][i + a] + w[1] * M.JK[1][i + a] + w[2] * M.JK[2][i + a]); return o.multiplyScalar(this.H * k); }
  /* السن اتغيّر: المجسّم بيتحسب من جديد (مرة كل فين وفين، مش كل لقطة) */
  setAge(m) {
    if (Math.abs(m - this.months) < Math.max(.3, m * .012)) return false;
    this.months = m; const M = this.M, w = this.w = mixOf(m), H = this.H = heightOf(m); this.fs = w[0] * M.fs[0] + w[1] * M.fs[1] + w[2] * M.fs[2]; this.eyeR = (w[0] * M.eye[0] + w[1] * M.eye[1] + w[2] * M.eye[2]) * H * 1.005;
    const G = this.genes, kf = interp(m, [0, 12, 72], [.4, .7, 1]); this.featW = M.feats.map(f => f === 'boy' ? (this.g === 'm' ? w[2] : 0) : (G[f] || 0) * kf * (f === 'noseW' || f === 'noseLong' ? .55 : .9));
    this.joints = {}; for (const n of M.joints) this.joints[n] = this.J(n);
    if (this.g === 'm') for (const [n, x] of [['eyeL_', 1], ['eyeR_', -1]]) this.joints[n].add(V3(x * .0012, .0033, .0069).multiplyScalar(w[2] * H));   // تجويف عين الولد لقدام شوية: كان بيبان أحمر حوالين العين
    M.bones.forEach((n, i) => { const j = this.joints[n]; this.skeleton.boneInverses[i].makeTranslation(-j.x, -j.y, -j.z); });
    for (const n of ['skin', 'lash', 'teeth', 'tongue']) this.build(n);
    for (const n of ['suit', 'top', 'bot', 'skirt', 'foot', 'shoe']) if (this.meshes[n]) this.build(n);
    const U = this.U; U.uFuzz.value = interp(m, [0, 4, 8, 14, 24], [.55, .5, .8, 1.1, 1.35]); U.uBrow.value = interp(m, [0, 6, 24, 72], [.34, .5, .72, .9]);
    // السنان: تحت الأول من 6 شهور، وتكمل على سنتين ونص، وفي سن 6 القدّام بتقع وتطلع تاني
    U.uTeeth.value.set(interp(m, [8, 10, 12, 16, 20, 30], [0, 1, 2, 3, 4, 5]), interp(m, [5.5, 7.5, 12, 15, 21, 30], [0, 1, 2, 3, 4, 5]), interp(m, [76, 78, 88, 96], [0, 1, 1, 0]), interp(m, [68, 70, 78, 86], [0, 1, 1, 0]));
    this.hairAge(); this.makeHair(); return true;
  }
  pos(p) {   // أماكن النقط في السن ده بالملامح
    const { w, H } = this, S = this.M.S, n = p.b.length / 4, o = new Float32Array(n * 3), k = H / S, fk = this.fs * H * 10 / S;
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) o[i * 3 + a] = (p.b[i * 4 + a] + w[0] * p.n0[i * 4 + a] + w[2] * p.c[i * 4 + a]) * k;
    p.feat.forEach((f, j) => { const q = this.featW[j]; if (!f || !q) return; const kk = this.M.feats[j] === 'boy' ? q * k : q * fk; for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) o[i * 3 + a] += f[i * 4 + a] * kk; });
    // السنان: الفوقانية كانت مستخبية ورا الشفة، والتحتانية باينة من جوّه زي كتلة بيضا
    if (p === this.M.part.teeth) for (let i = 0; i < n; i++) { const up = p.l[i * 4 + 1] > 0; o[i * 3 + 1] -= H * this.fs * (up ? .060 : .062); if (!up) o[i * 3 + 2] -= H * this.fs * .02; }
    return o;
  }
  build(name) {
    const p = this.M.part[name], cnt = p.b.length / 4, xyz = this.pos(p); let idx = p.index, g = new THREE.BufferGeometry(), map = null, uv = null;
    const nor = normals(xyz, idx, p.weld);
    if (!p.u) { const r = clothUV(name, xyz, idx, p.l, this.joints, this.H); uv = r.uv; idx = r.idx; map = r.map; } else { uv = new Float32Array(cnt * 2); for (let i = 0; i < cnt * 2; i++) uv[i] = p.u[i] / 65535; }
    const n = map ? map.length : cnt, pick = (a, s, T, k = 1) => { const o = new T(n * s); for (let i = 0; i < n; i++) { const j = map ? map[i] : i; for (let c = 0; c < s; c++) o[i * s + c] = a[j * s + c] * k; } return o; };
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setAttribute('position', new THREE.BufferAttribute(map ? pick(xyz, 3, Float32Array) : xyz, 3)); g.setAttribute('normal', new THREE.BufferAttribute(map ? pick(nor, 3, Float32Array) : nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('aL', new THREE.BufferAttribute(pick(p.l, 4, Float32Array, 1 / 10000), 4)); g.setAttribute('skinIndex', new THREE.BufferAttribute(pick(p.j, 4, Uint8Array), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(pick(p.w, 4, Uint8Array), 4, true));
    if (p.k) { const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) c[i * 3 + a] = p.k[(map ? map[i] : i) * 4 + a] / 255; g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
    if (p.expr.length) { const k = this.fs * this.H * 10 / this.M.S; g.morphTargetsRelative = true; g.morphAttributes.position = p.expr.map(e => { const o = new Float32Array(cnt * 3); for (let i = 0; i < cnt; i++) for (let a = 0; a < 3; a++) o[i * 3 + a] = e[i * 4 + a] * k; return new THREE.BufferAttribute(o, 3); }); }
    g.boundingSphere = new THREE.Sphere(V3(0, this.H / 2, 0), this.H);
    let m = this.meshes[name];
    if (m) { m.geometry.dispose(); m.geometry = g; if (g.morphAttributes.position) m.updateMorphTargets(); }
    else { m = this.meshes[name] = new THREE.SkinnedMesh(g, this.mats[name]); m.name = 'kid_' + name; m.bind(this.skeleton, new THREE.Matrix4()); m.castShadow = name !== 'lash' && name !== 'teeth' && name !== 'tongue'; m.receiveShadow = m.castShadow; if (name === 'lash') m.renderOrder = 2; this.group.add(m); this.onMesh && this.onMesh(m); }
    m.boundingSphere = this.ball();
    if (m.morphTargetInfluences) m.morphTargetInfluences.forEach((_, i) => (m.morphTargetInfluences[i] = this.expr[i]));
    return m;
  }
  /* اللبس: name من WEAR، grown = قد إيه كبرت عن اللبس (0 مقاسها، 1 قصير خالص) */
  setWear(name, feet = this.feet, grown = this.grownOut, cols = null) {
    const W = WEAR[name] || WEAR.onesie, key = [name, feet, grown.toFixed(2), cols].join(); if (key === this._wk) return; this._wk = key; this.wear = name; this.feet = feet; this.grownOut = grown;
    const on = new Set(W.p); if (feet === 'sock' && !on.has('suit')) on.add('foot'); if (feet === 'shoe') { on.add('shoe'); if (!on.has('suit')) on.add('foot'); }
    for (const n of ['suit', 'top', 'bot', 'skirt', 'foot', 'shoe']) { if (on.has(n) && !this.meshes[n]) this.build(n); if (this.meshes[n]) this.meshes[n].visible = on.has(n); }
    const sl = W.sl - (W.sl > .6 ? .26 : .08) * grown, lg = (W.lg || 1) - .22 * grown, set = (n, c, pat, h) => { const m = this.mats[n], u = m.userData.u; u.uC.value.set(c[0]).multiplyScalar(pat === 'star' || pat === 'dot' || pat === 'flower' ? 1.25 : 1); u.uT.value.set(c[1]); u.uH.value.set(...h); u.uCol.value = n === 'top' || n === 'suit' ? COL : 0; m.map = pattern(pat); };
    const c1 = cols && cols[0] ? [cols[0], W.c[1]] : W.c, c2 = cols && cols[1] ? [cols[1], cols[1]] : W.c2 || W.c;
    if (on.has('suit')) set('suit', c1, W.pat, [sl, 9, 9, 0]);
    if (on.has('top')) set('top', c1, W.pat, [sl, 9, on.has('skirt') ? 9 : (W.hem || .9) - .10 * grown, .015]);
    if (on.has('bot')) set('bot', c2, W.pat2 || 'plain', [9, lg, 9, 1.66]);
    if (on.has('skirt')) set('skirt', W.cs || c1, W.cs ? 'plain' : W.pat, [9, (W.sk || .45) - .10 * grown, 9, 0]);
    if (on.has('foot')) set('foot', ['#ffffff', '#f3a9b9'], 'plain', [9, 9, 9, 0]);
    if (on.has('shoe')) set('shoe', this.g === 'm' ? ['#3f5f8f', '#ffffff'] : ['#e8829a', '#ffffff'], 'plain', [9, this.soleT(), 9, 0]);
    // الجلد اللي تحت اللبس مبيترسمش
    this.U.uHide.value.set(sl - .05, on.has('bot') ? -1 : .02, on.has('suit') ? 9 : on.has('shoe') || on.has('foot') ? 9 : on.has('bot') ? lg - .05 : .02, COL + .085);
    if (!on.has('suit') && (on.has('foot') || on.has('shoe'))) this.U.uHide.value.z = 9;
    if ((on.has('foot') || on.has('shoe')) && !on.has('suit') && on.has('bot')) this.sockGap = lg;
    this.onWear && this.onWear();
  }
  soleT() { const K = this.joints.L_Calf.y, A = this.joints.L_Foot.y; return .5 + .5 * (K + this.H * .009) / (K - A) + .03 - .5 * (this.H * .02) / (K - A); }   // النعل: الحتة البيضا تحت الجزمة
  /* الشعر: كروت خصل من فروة الراس، بتطول بالسن */
  ball() { return new THREE.Sphere(V3(0, this.H * .3, 0), this.H); }   // عشان متترسمش وهي برّه الشاشة
  // من بعيد: الرموش والسنان والشعيرات مش باينين، فمبيترسموش
  lod(near) { const e = this.expr, M = this.M.expr, open = near && ['smile', 'open', 'cry', 'wow'].some(n => e[M.indexOf(n)] > .04), S = this.meshes; if (S.lash) S.lash.visible = near; if (S.teeth) S.teeth.visible = open; if (S.tongue) S.tongue.visible = open; if (this.wisp) this.wisp.visible = near; }
  makeHair() {
    for (const k of ['hair', 'wisp']) if (this[k]) { this.group.remove(this[k]); this[k].geometry.dispose(); this[k] = null; } if (this.ties) { this.ties.forEach(t => { this.group.remove(t); t.geometry.dispose(); }); } this.ties = [];
    const r = hairGeo(this); if (!r) return;
    // الخصل الكتيفة، والشعيرات الخفيفة شفافة فوقها عشان الحرف يبقى ناعم
    for (const [k, g] of [['hair', r.geo], ['wisp', r.soft]]) { if (!g.index.count) { g.dispose(); continue; } const m = this[k] = new THREE.SkinnedMesh(g, this.mats[k]); m.name = 'kid_' + k; m.bind(this.skeleton, new THREE.Matrix4()); m.boundingSphere = this.ball(); m.castShadow = k === 'hair'; m.receiveShadow = true; if (k === 'wisp') m.renderOrder = 1; this.group.add(m); this.onMesh && this.onMesh(m); }
    this.ties = r.ties.map(t => { const m = new THREE.Mesh(t.geo, this.mats.tie); m.userData.off = t.off; m.castShadow = true; this.group.add(m); this.onMesh && this.onMesh(m); return m; });
  }
  // تعبيرات الوش: 0..1 لكل واحدة
  setFace(o) { this.M.expr.forEach((n, i) => { const v = o[n] || 0; if (this.expr[i] === v) return; this.expr[i] = v; for (const k of ['skin', 'lash', 'teeth', 'tongue']) { const m = this.meshes[k]; if (m && m.morphTargetInfluences) m.morphTargetInfluences[i] = v; } }); this.U.uFlush.value = o.flush || 0; }
  /* الوضعية: لكل عضمة لفة (من وضع الوقوف) ومكان */
  applyPose(q, p, gaze) {
    for (let i = 0; i < this.bones.length; i++) { const b = this.bones[i]; b.quaternion.copy(q[i]); b.position.copy(p[i]); }
    const hi = this.M.bi.Head, H = this.joints.Head;
    this.eyes.forEach((e, i) => { const j = this.joints[i ? 'eyeR_' : 'eyeL_']; e.position.copy(j).sub(H).applyQuaternion(q[hi]).add(p[hi]); e.quaternion.copy(q[hi]); e.scale.setScalar(this.eyeR); e.ball.rotation.set(gaze ? -gaze.y : 0, gaze ? gaze.x : 0, 0, 'YXZ'); });
    for (const t of this.ties) { t.position.copy(t.userData.off).sub(H).applyQuaternion(q[hi]).add(p[hi]); t.quaternion.copy(q[hi]); }
  }
  dispose() { for (const n in this.meshes) this.meshes[n].geometry.dispose(); this.hair && this.hair.geometry.dispose(); this.wisp && this.wisp.geometry.dispose(); this.ties.forEach(t => t.geometry.dispose()); for (const n in this.mats) this.mats[n].dispose(); this.mats.eye.map && this.mats.eye.map.dispose(); this.skeleton.dispose(); }
}

function normals(xyz, idx, weld) {
  const n = new Float32Array(xyz.length), a = V3(), b = V3(), c = V3();
  for (let i = 0; i < idx.length; i += 3) { const x = idx[i], y = idx[i + 1], z = idx[i + 2]; a.fromArray(xyz, x * 3); b.fromArray(xyz, y * 3).sub(a); c.fromArray(xyz, z * 3).sub(a); b.cross(c); for (const v of [x, y, z]) { const w = weld[v] * 3; n[w] += b.x; n[w + 1] += b.y; n[w + 2] += b.z; } }
  for (let i = 0; i < weld.length; i++) { const w = weld[i]; if (w !== i) { n[i * 3] = n[w * 3]; n[i * 3 + 1] = n[w * 3 + 1]; n[i * 3 + 2] = n[w * 3 + 2]; } }
  for (let i = 0; i < n.length; i += 3) { const L = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= L; n[i + 1] /= L; n[i + 2] /= L; }
  return n;
}
// إحداثيات القماش: بتلف حوالين الجسم أو الكم أو الرجل، والنقشة بنفس المقاس في كل حتة
function clothUV(name, P, idx, L, J, H) {
  const n = P.length / 3, uv = [], map = [], zone = new Uint8Array(n), a = V3(), S = 7.5 / Math.max(.75, H);
  const ax = [[J.Pelvis, J.Neck], [J.L_UpperArm, J.L_Hand], [J.R_UpperArm, J.R_Hand], [J.L_Thigh, J.L_Foot], [J.R_Thigh, J.R_Foot]].map(([p, q]) => { const d = q.clone().sub(p).normalize(), z = V3(0, 0, 1).addScaledVector(d, -d.z).normalize(); return { p, d, z, x: V3().crossVectors(d, z) }; });
  for (let i = 0; i < n; i++) zone[i] = name === 'skirt' ? 0 : L[i * 4] > 5 ? (P[i * 3] > 0 ? 1 : 2) : L[i * 4 + 1] > 1500 ? (P[i * 3] > 0 ? 3 : 4) : 0;
  const cat = new Map(), out = new Uint16Array(idx.length), ang = (i, z) => { const A = ax[z]; a.fromArray(P, i * 3).sub(A.p); return [Math.atan2(a.dot(A.x), a.dot(A.z)) / TAU, a.dot(A.d)]; };
  for (let t = 0; t < idx.length; t += 3) {
    const z = Math.min(zone[idx[t]], zone[idx[t + 1]], zone[idx[t + 2]]), r = [.15, .055, .055, .08, .08][z] * H, q = [0, 1, 2].map(k => ang(idx[t + k], z));
    if (Math.max(q[0][0], q[1][0], q[2][0]) - Math.min(q[0][0], q[1][0], q[2][0]) > .5) q.forEach(v => { if (v[0] < 0) v[0] += 1; });
    const rep = Math.max(1, Math.round(TAU * r * S));
    for (let k = 0; k < 3; k++) { const u = q[k][0] * rep, v = q[k][1] * S, key = idx[t + k] + '|' + z + '|' + (q[k][0] > .5 ? 1 : 0); let j = cat.get(key); if (j === undefined) { j = map.length; cat.set(key, j); map.push(idx[t + k]); uv.push(u, v); } out[t + k] = j; }
  }
  return { uv: new Float32Array(uv), idx: out, map };
}

/* ---------------- العين والرموش ---------------- */
let _eg = null; const eyeGeo = () => { if (_eg) return _eg; const g = new THREE.SphereGeometry(1, 20, 14, 0, TAU, 0, Math.PI * .62); g.rotateX(Math.PI / 2); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.acos(clamp(z, -1, 1)) / (Math.PI * .62) * .5, a = Math.atan2(y, x); u.setXY(i, .5 + Math.cos(a) * r, .5 + Math.sin(a) * r); } return (_eg = g); };
function eyeTex(col) {
  return canvasTex(256, 256, (g, W) => {
    const c = W / 2; let r = g.createRadialGradient(c, c, 0, c, c, c); r.addColorStop(0, '#f7f4f0'); r.addColorStop(.62, '#f1ebe6'); r.addColorStop(1, '#dcb9ac'); g.fillStyle = r; g.fillRect(0, 0, W, W);
    const R0 = W * .5 * .435, K = new THREE.Color(col), css = (k, w = 0) => '#' + K.clone().multiplyScalar(k).lerp(new THREE.Color('#d8a868'), w).getHexString();
    r = g.createRadialGradient(c, c, R0 * .3, c, c, R0 * 1.06); r.addColorStop(0, css(1.1, .12)); r.addColorStop(.55, css(.95, .06)); r.addColorStop(.86, css(.45)); r.addColorStop(.97, 'rgba(25,14,10,.9)'); r.addColorStop(1, 'rgba(40,25,20,0)'); g.fillStyle = r; g.beginPath(); g.arc(c, c, R0 * 1.06, 0, TAU); g.fill();
    const R = rnd(5); for (let i = 0; i < 90; i++) { const a = R() * TAU, l = .45 + R() * .4; g.strokeStyle = R() < .5 ? 'rgba(255,215,160,.16)' : 'rgba(20,10,5,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(c + Math.cos(a) * R0 * .42, c + Math.sin(a) * R0 * .42); g.lineTo(c + Math.cos(a) * R0 * (.42 + l * .5), c + Math.sin(a) * R0 * (.42 + l * .5)); g.stroke(); }
    g.fillStyle = '#0a0605'; g.beginPath(); g.arc(c, c, R0 * .37, 0, TAU); g.fill();
    r = g.createLinearGradient(0, c - R0 * 1.1, 0, c + R0 * .2); r.addColorStop(0, 'rgba(20,8,6,.55)'); r.addColorStop(1, 'rgba(20,8,6,0)'); g.fillStyle = r; g.fillRect(0, 0, W, W);   // ضل الجفن
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.ellipse(c + R0 * .34, c - R0 * .36, R0 * .17, R0 * .20, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(c - R0 * .34, c + R0 * .4, R0 * .10, 0, TAU); g.fill();
  }, false);
}
let _lt = null; const lashTex = () => _lt || (_lt = canvasTex(256, 64, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#fff'; const R = rnd(3); for (let i = 0; i < 90; i++) { const x = i / 90 * W + R() * 3; g.lineWidth = 1.4; g.globalAlpha = .55 + R() * .4; g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x + 2, H * .5, x + (x / W - .5) * 26, H * (.12 + R() * .3)); g.stroke(); } }, false));
let _st = null; const strandTex = () => _st || (_st = canvasTex(512, 256, (g, W, H) => {   // نص الشمال خصل كتيفة، ونص اليمين شعيرات خفيفة
  g.clearRect(0, 0, W, H); const R = rnd(9), w = W / 2;
  const hair = (x0, n, lw, mid) => { for (let i = 0; i < n; i++) { const t = R(), x = x0 + w * (.05 + .9 * t), e = Math.min(t, 1 - t) * 2, top = H * (.02 + R() * .16 + (1 - e) * .10), l = H * (.42 + .56 * Math.min(1, e * 1.3 + R() * .45)), b = 95 + R() * R() * 160 | 0, d = (t - .5) * -w * .12; g.strokeStyle = `rgba(${b},${b},${b},${mid + R() * (1 - mid)})`; g.lineWidth = lw * (.6 + R()); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, top); g.bezierCurveTo(x + (R() - .5) * 8, l * .4, x + d + (R() - .5) * 12, l * .7, x + d * 1.6 + (R() - .5) * 18, l); g.stroke(); } };
  hair(0, 120, 2.1, .8); hair(w, 15, 1.5, .7);
}, false));

/* ---------------- الشعر ---------------- */
function hairGeo(K) {
  const m = K.months, g = K.g, H = K.H, sk = K.meshes.skin, p = K.M.part.skin, P = sk.geometry.attributes.position.array, Nn = sk.geometry.attributes.normal.array, ix = p.index, R = rnd((K.genes.seed || 5) + 17);
  if (m < 2.5) return null;
  const hd = K.joints.top.y - K.joints.Head.y;   // مقاس الراس
  const L = hd * (g === 'm' ? interp(m, [2.5, 8, 14, 24, 48, 132], [.05, .10, .17, .24, .26, .28]) : interp(m, [2.5, 8, 14, 24, 36, 60, 90, 132], [.05, .11, .22, .42, .75, 1.1, 1.45, 1.6]));
  const style = g === 'm' ? 'short' : m < 9 ? 'short' : m < 17 ? 'top' : m < 48 ? 'pig' : m < 100 ? 'pony' : 'long';
  const sc = i => p.l[i * 4 + 3], tri = []; let A = 0; const a = V3(), b = V3(), c = V3(), n = V3();
  for (let t = 0; t < ix.length; t += 3) { const s = (sc(ix[t]) + sc(ix[t + 1]) + sc(ix[t + 2])) / 30000; if (s < .45) continue; a.fromArray(P, ix[t] * 3); b.fromArray(P, ix[t + 1] * 3).sub(a); c.fromArray(P, ix[t + 2] * 3).sub(a); const ar = b.cross(c).length(); A += ar; tri.push([t, A]); }
  if (!tri.length) return null;
  // سطح الراس عشان الخصل متدخلش فيه
  const S = [], C = K.joints.Head.clone(); C.y += hd * .52; for (let i = 0; i < p.b.length / 4; i++) { if (P[i * 3 + 1] < K.joints.Neck.y) continue; if (p.j[i * 4] !== K.M.bi.Head || p.l[i * 4] > 0) continue; S.push(i); }
  const near = q => { let d = 1e9, k = 0; for (const i of S) { const x = P[i * 3] - q.x, y = P[i * 3 + 1] - q.y, z = P[i * 3 + 2] - q.z, e = x * x + y * y + z * z; if (e < d) { d = e; k = i; } } return k; };
  const push = (q, off) => { const k = near(q); n.fromArray(Nn, k * 3); const d = (q.x - P[k * 3]) * n.x + (q.y - P[k * 3 + 1]) * n.y + (q.z - P[k * 3 + 2]) * n.z; if (d < off) q.addScaledVector(n, off - d); return k; };
  const top = K.joints.top, crown = V3(hd * .06, top.y - hd * .03, C.z - hd * .28), whorl = crown;
  const T = style === 'pig' ? [1, -1].map(s => V3(s * hd * .50, C.y + hd * .22, C.z - hd * .12)) : style === 'top' ? [V3(0, top.y + hd * .005, C.z + hd * .05)] : style === 'pony' ? [V3(0, C.y + hd * .16, C.z - hd * .62)] : [];
  T.forEach(t => push(t, hd * .02));
  const pos = [], nor = [], uv = [], col = [], si = [], sw = [], idx = [], idw = []; const hb = K.M.bi.Head, sb = K.M.bi.Spine2, nb = K.M.bi.Neck;
  const card = (pts, ups, w, shade, tip = .55, wisp = false) => {   // شريط من النقط
    const s0 = pos.length / 3, N = pts.length; const d = V3(), s = V3();
    for (let i = 0; i < N; i++) { d.subVectors(pts[Math.min(N - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); s.crossVectors(d, ups[i]).normalize(); const k = i / (N - 1), ww = w * lerp(1, tip, k * k); for (const e of [-1, 1]) { const q = pts[i]; pos.push(q.x + s.x * ww * e, q.y + s.y * ww * e, q.z + s.z * ww * e); nor.push(ups[i].x, ups[i].y, ups[i].z); uv.push((e * .5 + .5) * .5 + (wisp ? .5 : 0), 1 - k); const cc = shade * lerp(.62, 1.05, Math.min(1, k * 2)); col.push(cc, cc, cc); const down = clamp((K.joints.Neck.y - q.y) / (hd * .5)); si.push(hb, sb, 0, 0); sw.push(1 - down * .7, down * .7, 0, 0); } if (i) { const o = s0 + i * 2; (wisp ? idw : idx).push(o - 2, o - 1, o, o - 1, o + 1, o); } }
  };
  const dir = V3(), q = V3(), up = V3(), long = style === 'long';
  // طبقتين: خصل كتيفة، وفوقها شعيرات خفيفة بتكسّر الحرف
  const layers = m < 9 ? [[Math.round(interp(m, [2.5, 9], [90, 240])), 1]] : m < 15 ? [[320, 1]] : [[long ? 430 : 200, 0], [130, 1]];
  for (const [roots, wisp] of layers) for (let i = 0; i < roots; i++) {
    const r = R() * A; let lo = 0, hi = tri.length - 1; while (lo < hi) { const md = lo + hi >> 1; tri[md][1] < r ? lo = md + 1 : hi = md; } const t = tri[lo][0]; let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    q.set(0, 0, 0); for (const [j, k] of [[ix[t], 1 - u - v], [ix[t + 1], u], [ix[t + 2], v]]) { q.x += P[j * 3] * k; q.y += P[j * 3 + 1] * k; q.z += P[j * 3 + 2] * k; }
    const pts = [], ups = [], shade = .75 + R() * .5, lay = hd * (wisp ? .022 : .008) + hd * R() * .03 * Math.min(1, m / 14); let tie = null;
    if (T.length) tie = T.length > 1 ? (q.x > 0 ? T[0] : T[1]) : T[0];
    if (style === 'top' && (q.y < C.y + hd * .22 || q.z < C.z - hd * .3)) tie = null;   // النافورة الصغيرة فوق: شعر فوق بس، والباقي سايب
    if (tie && wisp && R() < .35) tie = null;   // شعيرات هربانة من التوكة
    const lane = R(), seg = tie ? 6 : long ? 8 : 4, len = tie ? q.distanceTo(tie) : (T.length && wisp ? hd * .16 : L * (.7 + R() * .45)), st = len / (seg - 1), sd = q.x + hd * .07 >= 0 ? 1 : -1, ear = V3(sd * hd * .55, C.y + hd * .02, C.z - hd * .22), front = q.z > C.z - hd * .1;
    push(q, hd * .002);
    for (let s = 0; s < seg; s++) {
      const k = near(q); up.fromArray(Nn, k * 3).lerp(q.clone().sub(C).normalize(), .5).normalize(); pts.push(q.clone()); ups.push(up.clone());
      if (tie) { q.lerp(tie, 1 / (seg - 1 - s || 1)); if (s < seg - 2) push(q, lay); continue; }
      if (long) { if (front && q.y > ear.y + hd * .06) dir.subVectors(ear, q).normalize().add(V3(sd * .25, 0, 0)); else dir.set(0, -1, q.z > C.z - hd * .1 ? -.35 : -.02); }   // تحت الودن بينزل برّه الرقبة، مش جواها
      else { dir.subVectors(q, whorl); if (q.z > C.z + hd * .1) dir.x += hd * .30; dir.normalize(); dir.y -= .25 + s * .2; dir.addScaledVector(up, -dir.dot(up) * .85); }
      dir.normalize(); dir.x += (R() - .5) * .25; q.addScaledVector(dir, st); push(q, lay * (s < 1 ? .6 : 1));
      if (long && q.y < ear.y) { const lz = C.z - hd * .04; if (q.z > lz) q.z = lerp(q.z, lz, .7); if (q.z > C.z - hd * .42) q.x = sd * Math.max(Math.abs(q.x), hd * (.42 + .10 * lane)); }
    }
    card(pts, ups, hd * (wisp ? .055 : .058) * (.8 + R() * .5), shade, tie ? .7 : long ? .8 : .7, !!wisp);
  }
  // القُصّة: خصل نازلة على الجبهة لحد فوق الحواجب، والجوانب أطول ناحية الصدغ (نسخة 191). من غيرها الجبهة كانت عريضة وفاضية
  if (g === 'f' && m >= 30) {
    const eyeY = K.joints.eyeL_.y, ed = K.joints.eyeL_.x, fr = clamp((m - 30) / 14), N1 = Math.round(lerp(26, 84, fr)), topY = K.joints.top.y;
    for (let i = 0; i < N1 + 26; i++) {
      const wisp = i >= N1, u = wisp ? R() * 2 - 1 : (i + R() * .8) / N1 * 2 - 1, a = u * 1.02 + (R() - .5) * .08, dz = hd * (.30 + R() * .16);
      q.set(Math.sin(a) * dz * 1.1, topY, C.z + Math.cos(a) * dz); push(q, hd * .012);
      { const k = near(q); q.fromArray(P, k * 3).addScaledVector(n.fromArray(Nn, k * 3), hd * .012); q.x += (R() - .5) * hd * .05; }
      const side = Math.abs(u), endY = eyeY + ed * lerp(1.30, .1, Math.pow(side, 3.2)) + ed * (R() * .30 - .08) + ed * .55 * (1 - fr), pts = [], ups = [], lift = hd * (.022 + R() * .02), sg = 6, sweep = u * hd * .10 + (R() - .5) * hd * .05, x0 = q.x;
      const y0 = q.y, z0 = q.z; if (y0 - endY < hd * .1) continue;
      for (let s = 0; s < sg; s++) {
        const k = s / (sg - 1), ks = Math.sin(k * Math.PI / 2), p2 = V3(x0 + (Math.sin(u * 1.15) * hd * .50 - x0) * k * .9 + sweep * k * k, lerp(y0, endY, 1 - Math.cos(k * Math.PI / 2)), lerp(z0, C.z + Math.cos(u * 1.15) * hd * .56, ks));
        // على سطح الجبهة بالظبط، مش واقفة في الهوا
        const y = p2.y; for (let t = 0; t < 4; t++) { p2.y = y; const j = near(p2); n.fromArray(Nn, j * 3); const dd = (p2.x - P[j * 3]) * n.x + (p2.y - P[j * 3 + 1]) * n.y + (p2.z - P[j * 3 + 2]) * n.z; p2.addScaledVector(n, lift * (.5 + .7 * k) - dd); }
        pts.push(p2); ups.push(n.clone().lerp(V3(0, .25, 1), .25).normalize());
      }
      card(pts, ups, hd * (wisp ? .05 : .052) * (.8 + R() * .5), .8 + R() * .5, wisp ? .5 : .42, wisp);
    }
  }
  // الديل بعد التوكة
  const ties = [];
  for (const t of T) {
    const out = t.clone().sub(C).normalize(), big = style === 'top' ? .42 : style === 'pig' ? interp(m, [17, 30, 48], [.36, .62, .9]) : interp(m, [48, 72, 100], [1.0, 1.35, 1.6]), len = hd * big, NN = style === 'pony' ? 46 : style === 'top' ? 20 : 26;
    for (let i = 0; i < NN; i++) { const f = i / NN * TAU + R() * .4, sp = (.35 + R() * .65) * hd * (style === 'pony' ? .13 : style === 'top' ? .09 : .115), e1 = V3(-out.z, 0, out.x).normalize(), e2 = V3().crossVectors(out, e1), rr = V3().addScaledVector(e1, Math.cos(f)).addScaledVector(e2, Math.sin(f)); const pts = [], ups = []; q.copy(t).addScaledVector(out, -hd * .03).addScaledVector(rr, hd * .03); dir.copy(out).multiplyScalar(style === 'top' ? 1 : .8); if (style === 'top') dir.y += .8; const st = len * (.8 + R() * .3) / 6, stiff = style === 'top' ? .16 : .30;
      for (let s = 0; s < 7; s++) { pts.push(q.clone()); ups.push(rr.clone().addScaledVector(out, .25).normalize()); dir.normalize(); q.addScaledVector(dir, st); if (s < 3) q.addScaledVector(rr, sp * .33 * (style === 'top' ? 1.3 : 1)); dir.y -= stiff * (.6 + s * .25); if (s > 0 && style !== 'top') push(q, hd * .03); }
      card(pts, ups, hd * .055 * (.8 + R() * .4), .75 + R() * .5, .5, i % 4 === 3); }
    const tg = new THREE.TorusGeometry(hd * .055, hd * .024, 8, 16); tg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), style === 'top' ? V3(out.x, out.y + .8, out.z).normalize() : out)); ties.push({ geo: tg, off: t.clone().addScaledVector(out, hd * .02) });
  }
  const geo = new THREE.BufferGeometry(); const F = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n); geo.setAttribute('position', F(pos, 3)); geo.setAttribute('normal', F(nor, 3)); geo.setAttribute('uv', F(uv, 2)); geo.setAttribute('color', F(col, 3)); geo.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(si), 4)); geo.setAttribute('skinWeight', F(sw, 4)); geo.setIndex(idx); geo.boundingSphere = new THREE.Sphere(V3(0, H / 2, 0), H);
  const soft = new THREE.BufferGeometry(); for (const k in geo.attributes) soft.setAttribute(k, geo.attributes[k]); soft.setIndex(idw); soft.boundingSphere = geo.boundingSphere;
  return { geo, soft, ties };
}
