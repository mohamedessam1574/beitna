// 🧥 البُرنس والفوطة بجد: متفصّلين على جسم الشخصية نفسها (نفس العضم) فبيتحركوا معاها في المشي والقعدة.
// البُرنس: قماش فوطة بكُم لحد الرسغ وياقة ملفوفة وحزام معقود وطوله لحد الركبة.
// الفوطة: للولد من الوسط للركبة، وللبنت من فوق الصدر للركبة وطرفها مدسوس.
// اللبس اللي تحت بيختفي (الرجلين من تحت الركبة جلد، وشبشب حمام بدل الجزمة)، والشكل محترم دايماً.
// كله بيتبني مرة واحدة على الجهاز من جسم الموديل، من غير شيدر خاص.
import * as THREE from 'three';

// لون الجلد لكل موديل (متاخد من لون الإيدين في التكستشر)
const SKIN = { rb_m_1: '#bb846d', rb_m_2: '#cd977b', rb_m_3: '#cd977b', rb_m_4: '#835642', rb_f_1: '#d4a18a', rb_f_2: '#d3a088', rb_f_3: '#d4a18a', rb_f_4: '#cd9177', rb_f_5: '#c48f6e' };
const COL = {
  r: { m: { base: '#4f6687', band: '#3b4f6c', slip: '#dfe3ea' }, f: { base: '#f1c6d2', band: '#e3a9ba', slip: '#f6dde4' } },
  t: { m: { base: '#f4f1ea', band: '#8fb0c9', slip: '#e9e6df' }, f: { base: '#f6e7ea', band: '#d98fa6', slip: '#f3d3dc' } },
};

let noiseTex = null;
const terry = () => noiseTex || (noiseTex = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 900; i++) { const v = 205 + Math.floor(Math.random() * 50); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(Math.random() * 64, Math.random() * 64, 1.4, 1.4); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); t.colorSpace = THREE.SRGBColorSpace; return t;
})());

const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _c = new THREE.Color();
const catOf = n => /Pelvis|Spine|Clavicle/.test(n) ? 0 : /UpperArm|Forearm/.test(n) ? 1 : /Thigh/.test(n) ? 2 : /Calf/.test(n) ? 3 : /Foot|Toe/.test(n) ? 4 : /Hand|Finger/.test(n) ? 5 : 6;
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function bodyOf(model) {
  let b = null;
  model && model.traverse(o => { if (!b && o.isSkinnedMesh && /_body$/.test(o.material?.name || '')) b = o; });
  return b;
}

// معلومات جسم الموديل في وضع الربط: محاور الجسم وكل نقطة فين بالنسبة للحوض
export function infoOf(mesh) {
  const geo = mesh.geometry;
  if (geo.userData.wearInfo) return geo.userData.wearInfo;
  const sk = mesh.skeleton, bones = sk.bones;
  const bi = n => bones.findIndex(b => b.name === n);
  const bmi = mesh.bindMatrix.clone().invert(); // (bindMatrixInverse بيتغيّر كل فريم في وضع attached)
  const J = n => { const i = bi(n); return i < 0 ? null : new THREE.Vector3().setFromMatrixPosition(_m.copy(sk.boneInverses[i]).invert()).applyMatrix4(bmi); };
  const P = J('Bip01_Pelvis'), N = J('Bip01_Neck'), LT = J('Bip01_L_Thigh'), RT = J('Bip01_R_Thigh'), LC = J('Bip01_L_Calf'), RC = J('Bip01_R_Calf');
  const LF = J('Bip01_L_Foot'), LTo = J('Bip01_L_Toe0'), S1 = J('Bip01_Spine1');
  const LU = J('Bip01_L_UpperArm'), RU = J('Bip01_R_UpperArm'), LH = J('Bip01_L_Hand'), RH = J('Bip01_R_Hand');
  if (!P || !N || !LT || !RT || !LC || !RC || !LF || !LTo || !LU || !RU || !LH || !RH) return (geo.userData.wearInfo = null);
  const up = N.clone().sub(P), H = up.length(); up.normalize();
  const side = RT.clone().sub(LT); side.addScaledVector(up, -side.dot(up)).normalize();
  const fwd = new THREE.Vector3().crossVectors(side, up).normalize();
  const toe = LTo.clone().sub(LF); if (toe.dot(fwd) < 0) fwd.negate();
  const tOf = p => _v.copy(p).sub(P).dot(up) / H;
  const pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, n = pos.count;
  const T = new Float32Array(n), LAT = new Float32Array(n), FW = new Float32Array(n), CAT = new Uint8Array(n), U = new Float32Array(n);
  const cats = bones.map(b => catOf(b.name));
  const aL = LH.clone().sub(LU), aR = RH.clone().sub(RU), aL2 = aL.lengthSq(), aR2 = aR.lengthSq();
  for (let i = 0; i < n; i++) {
    _v.fromBufferAttribute(pos, i).sub(P);
    T[i] = _v.dot(up) / H; LAT[i] = _v.dot(side) / H; FW[i] = _v.dot(fwd) / H;
    let w = -1, j = 0;
    for (let k = 0; k < 4; k++) { const ww = sw.getComponent(i, k); if (ww > w) { w = ww; j = si.getComponent(i, k); } }
    CAT[i] = cats[j] ?? 6;
    if (CAT[i] === 1) { _v.fromBufferAttribute(pos, i); U[i] = LAT[i] < 0 ? _v.sub(LU).dot(aL) / aL2 : _v.sub(RU).dot(aR) / aR2; }
  }
  // مقطع الجسم عند ارتفاع معيّن (من غير الدراعات): عرض وعمق
  const slice = (t, w = .035) => {
    let l0 = 1e9, l1 = -1e9, f0 = 1e9, f1 = -1e9, k = 0;
    for (let i = 0; i < n; i++) { const c = CAT[i]; if ((c !== 0 && c !== 2 && c !== 3) || Math.abs(T[i] - t) > w) continue; k++; if (LAT[i] < l0) l0 = LAT[i]; if (LAT[i] > l1) l1 = LAT[i]; if (FW[i] < f0) f0 = FW[i]; if (FW[i] > f1) f1 = FW[i]; }
    // القماش المفرود نقطه قليلة (العباية الطويلة مثلا)، فبناخد كمان قطع الخطوط اللي معدّية عند الارتفاع ده (نسخة 152)
    const ix = geo.index; if (ix) {
      const ok = i => CAT[i] === 0 || CAT[i] === 2 || CAT[i] === 3;
      for (let q = 0; q < ix.count; q += 3) for (let e = 0; e < 3; e++) {
        const i = ix.getX(q + e), j = ix.getX(q + (e + 1) % 3), a = T[i] - t, b = T[j] - t;
        if (a * b >= 0 || !ok(i) || !ok(j)) continue;
        const u = a / (a - b), l = LAT[i] + (LAT[j] - LAT[i]) * u, f = FW[i] + (FW[j] - FW[i]) * u;
        k++; if (l < l0) l0 = l; if (l > l1) l1 = l; if (f < f0) f0 = f; if (f > f1) f1 = f;
      }
    }
    return k ? { cl: (l0 + l1) / 2, cf: (f0 + f1) / 2, a: (l1 - l0) / 2, b: (f1 - f0) / 2, front: f1 } : null;
  };
  const info = { P, up, side, fwd, H, T, LAT, FW, CAT, U, n, slice, bi, tKnee: (tOf(LC) + tOf(RC)) / 2, tWaist: S1 ? tOf(S1) : .25, tFoot: tOf(LF), LU, RU, LH, RH, aL, aR, aL2, aR2 };
  return (geo.userData.wearInfo = info);
}

// الطبقة اللي ماشية على الجسم (منفوخة شوية لبرة) — نفس العضم بالظبط
function shellGeo(mesh, I, kind, g) {
  const geo = mesh.geometry, pos = geo.attributes.position, nor = geo.attributes.normal, n = I.n, f = g === 'f';
  const C = COL[kind][g], base = new THREE.Color(C.base), band = new THREE.Color(C.band);
  const keep = new Uint8Array(n), P2 = new Float32Array(n * 3), CL = new Float32Array(n * 3);
  const tB = kind === 'r' ? I.tWaist : 0, tTop = kind === 'r' ? .86 : f ? .76 : .14, tV = f ? .72 : .5;
  const vOpen = t => t > tV ? (t - tV) / (.9 - tV) * (f ? .07 : .09) : -1;
  for (let i = 0; i < n; i++) {
    const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
    let k = 0, pf = .034, col = base, sh = .97 + Math.random() * .05;
    if (kind === 'r') {
      if (c === 0) {
        k = 1;
        const e = vOpen(t);
        if (fw > 0 && e > 0 && Math.abs(lat) < e) k = 0; // فتحة الياقة على شكل V
        if (fw > 0 && t > tB + .03 && t < tTop) { const d = Math.abs(lat) - Math.max(e, (t - tB) / (tTop - tB) * (f ? .07 : .12)); if (d > -.005 && d < .04) { pf += .014; sh *= .9; } }
        if (Math.abs(t - tB) < .04) { pf += .018; col = band; }
        if (t > tTop) { pf += .02; sh *= 1.04; }
      } else if (c === 1) { k = 1; pf = .04 + .03 * sstep(.78, 1, I.U[i]); if (I.U[i] > .9) col = band; }
      else if (c === 2) { k = 1; pf = .036; }
    } else {
      if ((c === 0 && t < tTop) || c === 2) { k = 1; pf = .036; }
      if (c === 0 && t > tTop - .06) { pf += .014; if (t > tTop - .035) col = band; }
    }
    keep[i] = k;
    const nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i), nl = Math.hypot(nx, ny, nz) || 1, d = pf * I.H / nl;
    P2[i * 3] = pos.getX(i) + nx * d; P2[i * 3 + 1] = pos.getY(i) + ny * d; P2[i * 3 + 2] = pos.getZ(i) + nz * d;
    _c.copy(col).multiplyScalar(sh); CL[i * 3] = _c.r; CL[i * 3 + 1] = _c.g; CL[i * 3 + 2] = _c.b;
  }
  const idx = geo.index, out = [], end = kind === 'r' ? I.tKnee : I.tKnee + (f ? .1 : .14) + .02;
  // القماش بيتقصّ على خط ناعم (فتحة الياقة وديل الفوطة) مش على حروف المثلثات (نسخة 237)
  const cut = i => { const c = I.CAT[i], t = I.T[i]; if (kind === 'r') return c === 2 ? t - end : c || t < tB ? 1 : I.FW[i] > 0 || t > .86 ? Math.abs(I.LAT[i]) - vOpen(t) : 1; return c === 2 ? t - end : c ? 1 : tTop - t; };
  const F = new Float32Array(n), any = i => keep[i] || I.CAT[i] === 0; for (let i = 0; i < n; i++) F[i] = cut(i);
  const nw = [], mk = new Map(), at = (a, b) => { const k = a < b ? a * n + b : b * n + a; let j = mk.get(k); if (j === undefined) { j = n + nw.length; nw.push([a, b, F[a] / (F[a] - F[b])]); mk.set(k, j); } return j; };
  for (let q = 0; q < idx.count; q += 3) {
    const T = [idx.getX(q), idx.getX(q + 1), idx.getX(q + 2)]; if (!T.every(any)) continue; const p = [];
    for (let e = 0; e < 3; e++) { const a = T[e], b = T[(e + 1) % 3]; if (F[a] >= 0) p.push(a); if ((F[a] >= 0) !== (F[b] >= 0)) p.push(at(a, b)); }
    for (let e = 2; e < p.length; e++) out.push(p[0], p[e - 1], p[e]);
  }
  const grow = (A, s, C2 = Float32Array) => { const O = new C2((n + nw.length) * s); O.set(A.array ? A.array.subarray(0, n * s) : A); nw.forEach(([a, b, u], j) => { for (let k = 0; k < s; k++) O[(n + j) * s + k] = O[a * s + k] + (O[b * s + k] - O[a * s + k]) * u; }); return new THREE.BufferAttribute(O, s); };
  const read = (A, s, C2) => { const O = new C2(n * s); for (let i = 0; i < n; i++) for (let k = 0; k < s; k++) O[i * s + k] = A.getComponent(i, k); return O; };
  const sg = new THREE.BufferGeometry(), SI = geo.attributes.skinIndex, SW = geo.attributes.skinWeight, si2 = new Uint16Array((n + nw.length) * 4), sw2 = new Float32Array((n + nw.length) * 4);
  si2.set(read(SI, 4, Uint16Array)); sw2.set(read(SW, 4, Float32Array)); nw.forEach(([a, b, u], j) => { const s = u < .5 ? a : b; for (let k = 0; k < 4; k++) { si2[(n + j) * 4 + k] = si2[s * 4 + k]; sw2[(n + j) * 4 + k] = sw2[s * 4 + k]; } });
  sg.setAttribute('position', grow(P2, 3));
  sg.setAttribute('normal', grow(read(nor, 3, Float32Array), 3));
  if (geo.attributes.uv) sg.setAttribute('uv', grow(read(geo.attributes.uv, 2, Float32Array), 2));
  sg.setAttribute('skinIndex', new THREE.BufferAttribute(si2, 4)); sg.setAttribute('skinWeight', new THREE.BufferAttribute(sw2, 4));
  sg.setAttribute('color', grow(CL, 3));
  sg.setIndex(out);
  return sg;
}

// الجزء اللي نازل زي الجيبة (البُرنس من الحزام للركبة، والفوطة) — فوقه ماشي مع الحوض وتحته مع الرجلين
function skirtGeo(I, kind, g, bix) {
  const f = g === 'f', C = COL[kind][g], base = new THREE.Color(C.base), band = new THREE.Color(C.band);
  const t0 = kind === 'r' ? I.tWaist : f ? .04 : .12, t1 = kind === 'r' ? I.tKnee - .07 : I.tKnee + (f ? .1 : .14);
  const NR = 13, NS = 36, rows = [];
  // تحت الحوض الرجلين في وضع الربط مفتوحة، فبناخد مقاس الحوض نفسه بدل عرض الرجلين
  const hip = I.slice(-.08) || { cl: 0, cf: 0, a: .25, b: .18 };
  let pa = 0, pb = 0;
  for (let r = 0; r < NR; r++) {
    const h = r / (NR - 1), t = t0 + (t1 - t0) * h;
    const s = t < -.08 ? hip : (I.slice(t) || hip);
    let a = Math.max(s.a, s.b * 1.15), b = Math.max(s.b, s.a * .62);
    if (t < 0 && r) { a = Math.max(a, pa); b = Math.max(b, pb); }
    pa = a; pb = b;
    const flare = (kind === 'r' ? .045 : .02) * Math.pow(h, 1.3);
    let pf = .035 + flare;
    if (kind === 't' && !f && r < 2) pf += r ? .008 : .014; // لفّة الفوطة فوق
    rows.push({ t, h, cl: t < -.08 ? hip.cl : s.cl, cf: t < -.08 ? hip.cf : s.cf, a: a + pf, b: b + pf * .9 });
  }
  const V = NR * (NS + 1), P = new Float32Array(V * 3), CL = new Float32Array(V * 3), UV = new Float32Array(V * 2), SI = new Uint16Array(V * 4), SW = new Float32Array(V * 4), ind = [];
  const p = new THREE.Vector3();
  for (let r = 0; r < NR; r++) {
    const R = rows[r];
    for (let s = 0; s <= NS; s++) {
      const th = s / NS * Math.PI * 2, sn = Math.sin(th), cs = Math.cos(th), k = r * (NS + 1) + s;
      p.copy(I.P).addScaledVector(I.up, R.t * I.H).addScaledVector(I.side, (R.cl + R.a * sn) * I.H).addScaledVector(I.fwd, (R.cf + R.b * cs) * I.H);
      P.set([p.x, p.y, p.z], k * 3);
      UV.set([s / NS * 3, R.h * 2], k * 2);
      let col = base, sh = .96 + Math.random() * .05;
      if (kind === 't' && R.h > .8 && R.h < .9) col = band;
      if (kind === 't' && r === 0) sh *= .94;
      if (R.h > .95) sh *= .9;
      if (kind === 'r' && Math.abs(th - .32) < .05) sh *= .78; // طرف البُرنس اللي راكب على التاني
      _c.copy(col).multiplyScalar(sh); CL.set([_c.r, _c.g, _c.b], k * 3);
      const legK = .9 - .4 * Math.max(0, -cs), wLeg = sstep(.12, 1, R.h) * legK, wR = wLeg * Math.max(0, Math.min(1, .5 + sn * .9)), wL = wLeg - wR;
      const wS = Math.max(0, Math.min(1, (R.t - .08) / .3)) * (1 - wLeg) * .7, wP = 1 - wLeg - wS;
      SI.set([bix.S, bix.P, bix.L, bix.R], k * 4); SW.set([wS, wP, wL, wR], k * 4);
      if (r < NR - 1 && s < NS) { const a = k, b = k + 1, c = k + NS + 1, d = k + NS + 2; ind.push(a, c, b, b, c, d); }
    }
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(P, 3));
  sg.setAttribute('uv', new THREE.BufferAttribute(UV, 2));
  sg.setAttribute('color', new THREE.BufferAttribute(CL, 3));
  sg.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); sg.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));
  sg.setIndex(ind); sg.computeVertexNormals();
  sg.userData.rows = rows;
  return sg;
}

// حاجة صغيرة ثابتة على عضمة واحدة (عقدة الحزام وطرفه، وطرف الفوطة المدسوس)
export function rigid(I, parts, bone) {
  const geos = parts.map(({ geo, t, lat, fw, rx = 0, rz = 0, col }) => {
    const g = geo.toNonIndexed();
    g.rotateX(rx); g.rotateZ(rz);
    _m.makeBasis(I.side, I.up, I.fwd).scale(_v.set(I.H, I.H, I.H)); g.applyMatrix4(_m);
    const at = I.P.clone().addScaledVector(I.up, t * I.H).addScaledVector(I.side, lat * I.H).addScaledVector(I.fwd, fw * I.H);
    g.translate(at.x, at.y, at.z);
    const n = g.attributes.position.count, CL = new Float32Array(n * 3); _c.set(col); for (let i = 0; i < n; i++) CL.set([_c.r, _c.g, _c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(CL, 3)); g.deleteAttribute('uv');
    return g;
  });
  let P = [], N = [], C = [];
  geos.forEach(g => { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); C.push(...g.attributes.color.array); });
  const n = P.length / 3, sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4); for (let i = 0; i < n; i++) { SI[i * 4] = bone; SW[i * 4] = 1; }
  sg.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); sg.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));
  return sg;
}

const mats = {};
const matOf = () => mats.m || (mats.m = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, map: terry(), roughness: .96, side: THREE.DoubleSide }));
const matPlain = () => mats.p || (mats.p = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: .9, side: THREE.DoubleSide }));

function build(c, body, kind, g) {
  const I = infoOf(body); if (!I) return null;
  const bix = { P: I.bi('Bip01_Pelvis'), S: Math.max(0, I.bi('Bip01_Spine')), L: I.bi('Bip01_L_Thigh'), R: I.bi('Bip01_R_Thigh'), S2: I.bi('Bip01_Spine2') };
  const grp = [], add = (geo, m) => { const o = new THREE.SkinnedMesh(geo, m); o.bind(body.skeleton, body.bindMatrix); o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; o.userData.wear = 1; if (body.userData.item) o.userData.item = body.userData.item; body.add(o); grp.push(o); return o; };
  const shell = add(shellGeo(body, I, kind, g), matOf()); shell.castShadow = false;
  const skirt = add(skirtGeo(I, kind, g, bix), matOf());
  const C = COL[kind][g], f = g === 'f';
  const sl = I.slice(kind === 'r' ? I.tWaist : f ? .7 : .1) || { front: .2, cl: 0, a: .2 };
  if (kind === 'r') {
    const fr = sl.front + .075;
    add(rigid(I, [
      { geo: new THREE.SphereGeometry(.038, 10, 8).scale(1.3, .8, .7), t: I.tWaist, lat: .05, fw: fr, col: C.band },
      { geo: new THREE.BoxGeometry(.045, .26, .014), t: I.tWaist - .14, lat: .03, fw: fr - .005, rz: .12, col: C.band },
      { geo: new THREE.BoxGeometry(.045, .22, .014), t: I.tWaist - .12, lat: .085, fw: fr - .01, rz: -.18, col: C.band },
    ], bix.S), matPlain());
  } else {
    add(rigid(I, [{ geo: new THREE.BoxGeometry(.09, .06, .022), t: f ? .72 : .09, lat: f ? -.07 : -.12, fw: sl.front + .06, rz: .5, col: C.base }], f ? (bix.S2 >= 0 ? bix.S2 : bix.S) : bix.P), matOf());
  }
  return { kind, g, objs: grp, I };
}

// لبس الحمام: الهدوم اللي تحت تبقى جلد/لون البُرنس، والجزمة شبشب
function underCols(c, kind, g) {
  const sk = SKIN[c.modelName] || (g === 'f' ? '#d4a18a' : '#c08a70'), C = COL[kind][g];
  const top = kind === 'r' && g === 'f' ? C.base : sk;
  return [top, sk, C.slip];
}

// kind: 'r' بُرنس | 't' فوطة | null
export function wear(c, kind, g) {
  g = g === 'f' ? 'f' : 'm';
  const W = c._wear || (c._wear = { model: null, sets: {}, on: null });
  if (W.model !== c.model) { W.model = c.model; W.sets = {}; W.on = null; W.body = bodyOf(c.model); }
  const want = kind && W.body && c.rb ? kind + g : null;
  if (want === W.on) return !!want;
  for (const k in W.sets) W.sets[k] && W.sets[k].objs.forEach(o => (o.visible = k === want));
  if (want && c._gar && c._gar.off) c._gar.off();   // البُرنس بيتفصّل على الجسم نفسه مش على البدلة
  if (want && !(want in W.sets)) {
    try { W.sets[want] = build(c, W.body, kind, g); } catch (e) { console.warn('wear', e); W.sets[want] = null; }
  }
  const ok = want && W.sets[want];
  W.on = ok ? want : null;
  if (c.bathDress) c.bathDress(ok ? underCols(c, kind, g) : null);
  return !!ok;
}

export const wearDbg = c => c._wear ? { on: c._wear.on, set: c._wear.on && c._wear.sets[c._wear.on] } : null;
