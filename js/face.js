// 🙂 وشوش حية (نسخة 156): الشخصيات بقت بترمش، وعينها بتقفل وهي نايمة، والتعب والمرض والزعل بيبانوا على الوش نفسه.
// العضم بتاع الوش موجود في الموديلات من الأول بس محدش كان بيحركه، والهالات السودا والبهتان واحمرار المناخير متلوّنين على جلد
// كل شخصية لوحدها (مش صورة لازقة)، ومكانهم محسوب من عضم العين والمناخير فبيظبط على كل الموديلات.
import * as THREE from 'three';

const B = n => 'Bip01_' + n;
const _m = new THREE.Matrix4(), _v = new THREE.Vector3();
const SLEEPY = new Set(['sleep', 'nap']);

// نلوّن الجلد: كل اللي محتاجينه في الشيدر مكان العين والمناخير والخد على الموديل وهو واقف
export function skinFace(c) {
  const m = c.model; if (!m || !c.rb) return null;
  if (c._fc && c._fc.model === m) return c._fc;
  let head = null; m.traverse(o => { if (o.isSkinnedMesh && /_head$/.test(o.material && o.material.name || '')) head = o; });
  const bones = {};
  m.traverse(o => { if (o.isBone && /Head$|Eye|Mouth|Lip|Jaw|Cheek|brow|Nose/i.test(o.name)) bones[o.name.replace('Bip01_', '')] = o; });
  const F = c._fc = { model: m, bones, rest: {}, last: {}, U: null, blinkT: 1 + Math.random() * 4, blink: 0, cur: { lid: 0, sad: 0, smile: 0, jaw: 0, squint: 0, mad: 0, kiss: 0 }, tint: { tired: 0, pale: 0, nose: 0, hot: 0 } };
  if (!head) return F;
  const sk = head.skeleton, at = n => { const i = sk.bones.findIndex(b => b.name === B(n)); return i < 0 ? null : new THREE.Vector3().applyMatrix4(_m.copy(sk.boneInverses[i]).invert()); };
  const hi = sk.bones.findIndex(b => b.name === B('Head')), eL = at('LEye'), eR = at('REye'), no = at('MNose'), cL = at('LCheek'), cR = at('RCheek'), jaw = at('MJaw');
  if (hi < 0 || !eL || !eR || !no) return F;
  _m.copy(sk.boneInverses[hi]).invert();
  const ax = k => new THREE.Vector3(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0).transformDirection(_m);
  const U = F.U = {
    uFe: { value: [eL, eR] }, uFn: { value: no }, uFk: { value: [cL || eL, cR || eR] }, uFup: { value: ax(0) }, uFfw: { value: ax(1) }, uFlf: { value: ax(2) }, uFj: { value: jaw || no },
    uFd: { value: 1 / Math.max(1e-6, eL.distanceTo(eR)) }, uFt: { value: new THREE.Vector4(0, 0, 0, 0) },
  };
  // الموديل المحجب: كان في حتت بيضا تحت العين من صورة الرموش نفسها، فبنشيلها (من غير ما نلمس الطرحة)
  if (/rb_f_5/.test(c.modelName || '')) (c.hairMats || []).forEach(hm => {
    const o0 = hm.onBeforeCompile; hm.onBeforeCompile = sh => { o0.call(hm, sh);
      Object.assign(sh.uniforms, { uFe: U.uFe, uFd: U.uFd });
      sh.vertexShader = 'varying vec3 vFp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFp = position;');
      sh.fragmentShader = 'varying vec3 vFp; uniform vec3 uFe[2]; uniform float uFd;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        if (dot(diffuseColor.rgb, vec3(.333)) > .16 && min(length(vFp - uFe[0]), length(vFp - uFe[1])) * uFd < .5) discard;`);
    };
    hm.customProgramCacheKey = () => 'rblash237'; hm.needsUpdate = true;
  });
  const mt = head.material.clone(); mt.userData = { ...mt.userData, own: 1 };
  mt.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vFp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFp = position;');
    sh.fragmentShader = `varying vec3 vFp; uniform vec3 uFe[2]; uniform vec3 uFn; uniform vec3 uFk[2]; uniform vec3 uFup; uniform vec3 uFfw; uniform vec3 uFlf; uniform vec3 uFj; uniform float uFd; uniform vec4 uFt;
    ` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      if (uFt.x + uFt.y + uFt.z + uFt.w > .004) {
        vec3 hp = (vFp - uFn) * uFd;
        float face = smoothstep(-2.3, -1.2, dot(hp, uFup)) * smoothstep(-2.4, -1.0, dot(hp, uFfw));
        float lum = dot(diffuseColor.rgb, vec3(.299, .587, .114));
        // البهتان: الدم بيهرب من الوش
        vec3 pl = mix(diffuseColor.rgb, vec3(lum) * vec3(1.16, 1.03, .84) + vec3(.01), .55);
        diffuseColor.rgb = mix(diffuseColor.rgb, pl, uFt.y * face);
        float dk = 0.0, sw = 0.0;
        for (int i = 0; i < 2; i++) {
          vec3 q = (vFp - uFe[i]) * uFd; float x = dot(q, uFlf), y = dot(q, uFup), z = dot(q, uFfw);
          float s = i == 0 ? 1.0 : -1.0;
          float bow = y + .125 + .11 * (1.0 - x * x * 6.0);               // قوس تحت الجفن
          float a = exp(-pow(bow / .085, 2.0)) * smoothstep(.36, .12, abs(x + s * .03)) * smoothstep(-.1, .1, z);
          float b = exp(-(x * x / .10 + pow(y + .02, 2.0) / .05)) * smoothstep(0.0, .12, z) * smoothstep(-.07, .05, y - .02);   // حوالين العين
          dk = max(dk, a + b * .35); sw = max(sw, exp(-pow((bow + .1) / .035, 2.0)) * smoothstep(.34, .1, abs(x + s * .03)) * smoothstep(-.1, .1, z));
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.60, .49, .56), clamp(dk, 0.0, 1.0) * uFt.x);
        diffuseColor.rgb *= 1.0 - sw * uFt.x * .16;
        // المناخير الحمرا من البرد
        float nz = length((vFp - uFn) * uFd + uFup * .1), nr = smoothstep(.62, .12, nz);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(1.72, .86, .66), nr * uFt.z * .75);
        // خدود سخنة من السخونية
        float ck = 0.0; for (int i = 0; i < 2; i++) ck = max(ck, smoothstep(.75, .1, length((vFp - uFk[i]) * uFd + uFup * .16)));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(1.62, .88, .66), ck * uFt.w * .6);
      }`);
  };
  mt.customProgramCacheKey = () => 'rbface153';
  head.material = mt;
  return F;
}

// مكان العضمة = مكانها من الحركة + إزاحة صغيرة. لو الحركة مكتبتش حاجة جديدة الفريم ده بنرجع لنفس الأصل (عشان الإزاحة متتجمعش)
function off(F, n, x, y, z) {
  const b = F.bones[n]; if (!b) return;
  const L = F.last[n], p = b.position;
  let r = F.rest[n];
  if (!r) r = F.rest[n] = p.clone(); else if (!L || p.x !== L.x || p.y !== L.y || p.z !== L.z) r.copy(p);
  p.set(r.x + x, r.y + y, r.z + z);
  (F.last[n] ||= new THREE.Vector3()).copy(p);
}
const _q = new THREE.Quaternion(), _ez = new THREE.Vector3(0, 0, 1);
function rot(F, n, ang) {
  const b = F.bones[n]; if (!b) return;
  const k = 'q' + n, L = F.last[k], q = b.quaternion; let r = F.rest[k];
  if (!r) r = F.rest[k] = q.clone(); else if (!L || !q.equals(L)) r.copy(q);
  q.copy(r).multiply(_q.setFromAxisAngle(_ez, ang));
  (F.last[k] ||= new THREE.Quaternion()).copy(q);
}

// 👁️ العين نفسها بتتحرك: نطة صغيرة كل شوية، وبتسبق الراس لما يبص على حاجة، وبتبدّل بين عينين اللي قدامه وهو بيكلمه (نسخة 237)
const _ey = new THREE.Quaternion(), _ex = new THREE.Vector3(1, 0, 0);
function eyes(F, dt, calm, shut) {
  const E = F.eye || (F.eye = { x: 0, y: 0, tx: 0, ty: 0, t: .5 });
  if ((E.t -= dt) <= 0) {
    const big = Math.random() < (calm ? .12 : .3); E.t = big ? .5 + Math.random() * 1.1 : .7 + Math.random() * 2.2;
    E.tx = (Math.random() - .5) * (big ? .44 : .1); E.ty = (Math.random() - .55) * (big ? .16 : .05); if (big && Math.abs(E.tx) > .16 && Math.random() < .35) F.blinkT = Math.min(F.blinkT, .02);
  }
  const k = Math.min(1, dt * 26), s = shut ? 0 : 1; E.x += (E.tx * s - E.x) * k; E.y += (E.ty * s - E.y) * k;
  for (const n of ['LEye', 'REye']) {
    const b = F.bones[n]; if (!b) continue; const key = 'e' + n, L = F.last[key], q = b.quaternion; let r = F.rest[key];
    if (!r) r = F.rest[key] = q.clone(); else if (!L || !q.equals(L)) r.copy(q);
    q.setFromAxisAngle(_ex, E.x).multiply(_ey.setFromAxisAngle(_ez, E.y)).multiply(r); (F.last[key] ||= new THREE.Quaternion()).copy(q);
  }
}

/* e: { lid 0..1 مقفولة، jaw 0..1 مفتوح، smile -1..1، sad 0..1، mad 0..1، tired, pale, nose, hot 0..1 } */
export function face(c, e, dt) {
  const F = skinFace(c); if (!F) return; if (c._fxe) e = { ...e, ...c._fxe };   // تعبير لحظي من لعبة شغالة (صرخة قطر الموت)
  const C = F.cur, T = F.tint, k = Math.min(1, dt * 7), kt = Math.min(1, dt * 1.2);
  // الرمش: كل كام ثانية، والتعبان بيرمش أبطأ وأكتر
  const tired = e.tired || 0;
  if ((F.blinkT -= dt) <= 0) { F.blinkT = (2.2 + Math.random() * 4.2) * (1 - tired * .45); F.blink = 1; F.bd = .16 + tired * .28; }
  if (F.blink > 0) F.blink = Math.max(0, F.blink - dt / F.bd);
  const bl = F.blink > 0 ? Math.sin(F.blink * Math.PI) : 0;
  const lid = SLEEPY.has(c.mode) || e.shut ? 1 : Math.min(.62, tired * .42 + (e.lid || 0));
  C.lid += (lid - C.lid) * k; C.jaw += ((e.jaw || 0) - C.jaw) * Math.min(1, dt * 9); C.smile += ((e.smile || 0) - C.smile) * k; C.sad += ((e.sad || 0) - C.sad) * k; C.mad += ((e.mad || 0) - C.mad) * k; C.kiss += ((e.kiss || 0) - C.kiss) * k;
  // قفلة النوم كاملة على كل وش، والجفن قدام العين نفسها (في وش منهم العين كانت بتطلع من الجفن وهو مقفول)
  const as = c.modelName === 'rb_m_2', Z = 1 + (as ? .02 : .18) * Math.max(0, C.lid - .62) / .38, L = Math.max(C.lid * Z, bl, C.jaw * (e.wide ? .12 : .55)), S = C.sad, J = C.jaw, M = C.smile, A = C.mad, K = C.kiss, u = c.g === 'f' ? .92 : 1;
  for (const s of ['L', 'R']) {
    const z = s === 'L' ? 1 : -1;
    off(F, s + 'EyeBlinkTop', -.0125 * u * L + .001 * A, (as ? .004 : .002) * L, 0);
    off(F, s + 'EyeBlinkBottom', .0022 * u * L + .0016 * Math.max(0, M), 0, 0);
    off(F, s + 'InnerEyebrow', (.0062 * S - .0052 * A - .0015 * tired) * u, 0, (-.0012 * S - .0022 * A) * z);
    off(F, s + 'OuterEyebrow', (-.0042 * S + .0022 * A - .002 * tired) * u, 0, 0);
    off(F, s + 'MouthCorner', (.0062 * M - .0052 * S - .009 * J) * u, (-.0022 * M + .0026 * K) * u, (.0042 * M - .0018 * S - .003 * J - .0045 * K) * z);
    off(F, s + 'Cheek', .0036 * Math.max(0, M) * u, .001 * M, 0);
  }
  off(F, 'MMiddleEyebrow', (.0042 * S - .0045 * A) * u, 0, 0);
  if (K > .002 || F.kz) { F.kz = K > .002; off(F, 'MUpperLip', .0006 * K, .003 * K, 0); off(F, 'MBottomLip', 0, .003 * K, 0); }   // الشفايف بتتقدم سنة في البوسة (kiss.js)
  rot(F, 'MJaw', .3 * J);
  eyes(F, dt, c._gz && c._gz.o, lid > .9);
  T.tired += (tired - T.tired) * kt; T.pale += ((e.pale || 0) - T.pale) * kt; T.nose += ((e.nose || 0) - T.nose) * kt; T.hot += ((e.hot || 0) - T.hot) * kt;
  if (F.U) F.U.uFt.value.set(T.tired, T.pale, T.nose, T.hot);
}
