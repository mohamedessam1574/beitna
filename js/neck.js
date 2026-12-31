// 🦒 الرقبة موصولة باللبس (نسخة 253): كل طقم ياقته مفصّلة على رقبة شخص تاني، فكان بيبان خرم بين جلد الرقبة وحرف التيشيرت.
// هنا بنمد جلد الرقبة نفسه من آخرها لحد جوه الياقة، على مقاس الاتنين بالظبط، وبيتحرك مع الراس والجسم.
import * as THREE from 'three';
const V = () => new THREE.Vector3(), C = {};
// نقط الحرف المفتوح تحت الرقبة، مرتبة أزواج
function rim(g, up, neck) {
  const p = g.attributes.position, ix = g.index, id = new Map(), W = new Int32Array(p.count), v = V(), E = new Map();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = Math.round(v.x * 4000) + ',' + Math.round(v.y * 4000) + ',' + Math.round(v.z * 4000); if (!id.has(k)) id.set(k, i); W[i] = id.get(k); }
  for (let q = 0; q < ix.count; q += 3) { const t = [ix.getX(q), ix.getX(q + 1), ix.getX(q + 2)].map(i => W[i]); for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3]; if (a === b) continue; const key = a < b ? a + '_' + b : b + '_' + a, e = E.get(key); e ? e.n++ : E.set(key, { a, b, n: 1 }); } }
  const L = [...E.values()].filter(e => e.n === 1), nb = new Map(); for (const e of L) for (const [x, y] of [[e.a, e.b], [e.b, e.a]]) (nb.get(x) || nb.set(x, []).get(x)).push(y);
  // كل حرف مفتوح لوحده (العين، البق، الرقبة): بناخد الواطي الطويل
  const seen = new Set(); let best = null, bs = -1e9; const ny = neck.dot(up);
  for (const s of nb.keys()) { if (seen.has(s)) continue; const st = [s], G = []; seen.add(s); while (st.length) { const a = st.pop(); G.push(a); for (const b of nb.get(a)) if (!seen.has(b)) { seen.add(b); st.push(b); } } let h = 0; for (const i of G) h += v.fromBufferAttribute(p, i).dot(up); h /= G.length; if (G.length < 12 || h > ny + .06) continue; const sc = G.length - (h - ny) * 100; if (sc > bs) { bs = sc; best = new Set(G); } }
  return best ? L.filter(e => best.has(e.a)) : null;
}
// لون آخر الرقبة بيقرب من لون جلد الصدر اللي في الطقم، فميبانش خط بينهم. القيمة بتتحسب مرة لكل شكل
export function neckFade(head, col, on) {
  const g = head.geometry, mt = head.material; if (!g.attributes._nk) {
    const sk = head.skeleton, N = at(sk, 'Bip01_Neck'), H = at(sk, 'Bip01_Head'), P = at(sk, 'Bip01_Pelvis'), p = g.attributes.position, a = new Float32Array(p.count), up = N && H.clone().sub(P).normalize(), R = N && rim(g, up, N); if (!R) return;
    const ids = [...new Set(R.flatMap(e => [e.a, e.b]))].map(i => V().fromBufferAttribute(p, i)), v = V(), ny = N.dot(up) + .03; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (v.dot(up) > ny) continue; let d = 1; for (const q of ids) d = Math.min(d, q.distanceToSquared(v)); a[i] = Math.max(0, 1 - Math.sqrt(d) / .07); } g.setAttribute('_nk', new THREE.BufferAttribute(a, 1));
  }
  let U = mt.userData.nk; if (!U) {
    U = mt.userData.nk = { uNk: { value: 0 }, uNc: { value: new THREE.Color() } }; const o = mt.onBeforeCompile, k = mt.customProgramCacheKey, k0 = k && k !== THREE.Material.prototype.customProgramCacheKey ? k.call(mt) : '';
    mt.onBeforeCompile = (sh, r) => { o && o.call(mt, sh, r); Object.assign(sh.uniforms, U); sh.vertexShader = 'attribute float _nk; uniform float uNk; varying float vNk;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvNk = _nk;').replace('vOc = 1.0 - _ao.x;', 'vOc = 1.0 - _ao.x * (1.0 - .85 * uNk * _nk);'); sh.fragmentShader = 'varying float vNk; uniform float uNk; uniform vec3 uNc;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uNc, uNk * smoothstep(.05, .8, vNk));'); };
    mt.customProgramCacheKey = () => k0 + 'nk'; mt.needsUpdate = true;
  }
  U.uNk.value = on || 0; if (col) U.uNc.value.set(col);
}
const at = (sk, n) => { const i = sk.bones.findIndex(b => b.name === n); return i < 0 ? null : V().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert()); };
// نقط الطقم في نفس وقفة الراس: كل موديل واقف في ملفه بطول غير التاني (4 سم فرق)، فبننقلها عن طريق العضم
function same(body, hs) {
  const g = body.geometry, p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bs = body.skeleton, o = new Float32Array(p.count * 3), v = V(), q = V(), s = V();
  const M = bs.bones.map((b, i) => { const k = hs.bones.findIndex(x => x.name === b.name); return k < 0 ? new THREE.Matrix4() : new THREE.Matrix4().copy(hs.boneInverses[k]).invert().multiply(bs.boneInverses[i]); });
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); s.set(0, 0, 0); let t = 0; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > 0) { s.addScaledVector(q.copy(v).applyMatrix4(M[si.getComponent(i, k)]), w); t += w; } } (t ? s.multiplyScalar(1 / t) : s.copy(v)).toArray(o, i * 3); }
  return new THREE.BufferAttribute(o, 3);
}
export function neckGeo(head, body, key) {
  if (C[key] !== undefined) return C[key]; C[key] = null;
  const hg = head.geometry, bg = body.geometry, hs = head.skeleton, bs = body.skeleton, N = at(hs, 'Bip01_Neck'), H = at(hs, 'Bip01_Head'), P = at(hs, 'Bip01_Pelvis'); if (!N || !H || !P) return null;
  const up = H.clone().sub(P).normalize(), R = rim(hg, up, N); if (!R || R.length < 8) return null;
  const hp = hg.attributes.position, hn = hg.attributes.normal, hu = hg.attributes.uv, bp = same(body, hs), ids = [...new Set(R.flatMap(e => [e.a, e.b]))], v = V(), w = V(), c = V();
  ids.forEach(i => c.add(v.fromBufferAttribute(hp, i))); c.multiplyScalar(1 / ids.length); const cy = c.dot(up);
  // خريطة وش اللبس من جوه حوالين الرقبة: لكل اتجاه وارتفاع، أقرب قماش للرقبة
  const e1 = V().crossVectors(up, Math.abs(up.x) < .9 ? w.set(1, 0, 0) : w.set(0, 1, 0)).normalize(), e2 = V().crossVectors(up, e1), NA = 40, NY = 26, Y0 = .05, DY = .008, M = new Float32Array(NA * NY).fill(9), J = new Int32Array(NA * NY).fill(-1), bx = bg.index, pt = [V(), V(), V()];
  // نص قطر آخر الرقبة في كل اتجاه: قماش أدخل منه مش ياقة
  const R0 = new Float32Array(NA).fill(-1); for (const { a, b } of R) for (let k = 0; k <= 6; k++) { v.fromBufferAttribute(hp, a).lerp(w.fromBufferAttribute(hp, b), k / 6).sub(c); const x = v.dot(e1), z = v.dot(e2), n = Math.floor((Math.atan2(z, x) / 6.28318 + 1) * NA) % NA; R0[n] = Math.max(R0[n], Math.hypot(x, z)); }
  const put = (q, j) => { const y = q.dot(up) - cy, k = Math.floor((Y0 - y) / DY); if (k < 0 || k >= NY) return; const x = w.copy(q).sub(c).dot(e1), z = w.dot(e2), r = Math.hypot(x, z); if (r > .19) return; const n = Math.floor((Math.atan2(z, x) / 6.28318 + 1) * NA) % NA, a = n * NY + k; if (r < R0[n] - .004) return; if (r < M[a]) { M[a] = r; J[a] = j; } };
  for (let q = 0; q < bx.count; q += 3) { const I = [bx.getX(q), bx.getX(q + 1), bx.getX(q + 2)]; I.forEach((k, n) => pt[n].fromBufferAttribute(bp, k)); const y = pt[0].dot(up) - cy; if (y > Y0 + .04 || y < Y0 - NY * DY - .04 || w.copy(pt[0]).sub(c).length() > .27) continue; const S = Math.min(10, 1 + Math.ceil(Math.max(pt[0].distanceTo(pt[1]), pt[1].distanceTo(pt[2]), pt[2].distanceTo(pt[0])) / .006)); for (let a = 0; a <= S; a++) for (let b = 0; b <= S - a; b++) { const u = a / S, t = b / S; v.set(0, 0, 0).addScaledVector(pt[0], 1 - u - t).addScaledVector(pt[1], u).addScaledVector(pt[2], t); put(v, I[u > .5 ? 1 : t > .5 ? 2 : 0]); } }
  const map = hs.bones.map(b => b.name), to = bs.bones.map(b => Math.max(0, map.indexOf(b.name)));
  const pos = [], nor = [], uv = [], si = [], sw = [], ix = [], ix0 = {}, ROW = 9, STEP = .013;
  const wt = (g, i, re) => { const a = g.attributes.skinIndex, b = g.attributes.skinWeight, o = {}; for (let k = 0; k < 4; k++) { const x = b.getComponent(i, k); if (x > 0) { const j = re ? re[a.getComponent(i, k)] : a.getComponent(i, k); o[j] = (o[j] || 0) + x; } } return o; };
  let gap = 0;
  for (const i of ids) {
    const a = V().fromBufferAttribute(hp, i), ya = a.dot(up) - cy, xa = w.copy(a).sub(c).dot(e1), za = w.dot(e2), ra = Math.hypot(xa, za), an = Math.atan2(za, xa), A = Math.floor((an / 6.28318 + 1) * NA) % NA, dir = V().addScaledVector(e1, Math.cos(an)).addScaledVector(e2, Math.sin(an));
    // القماش في الاتجاه ده (وجيرانه) عند كل ارتفاع
    const col = y => { let m = 9, j = -1; const k = Math.floor((Y0 - y) / DY); for (let q = -1; q <= 1; q++) for (let n = -1; n <= 1; n++) { const kk = k + n; if (kk < 0 || kk >= NY) continue; const z = ((A + q + NA) % NA) * NY + kk; const x = M[z] < 9 ? M[z] + ra - Math.max(.03, R0[(A + q + NA) % NA]) : 9; if (x < m) { m = x; j = J[z]; } } return [m, j]; };
    let far = .022; { let mn = 9; for (let r = 1; r < ROW; r++) mn = Math.min(mn, col(ya - r * STEP)[0] - ra - r * .004); far = Math.max(far, Math.min(mn, .08) + .006); }   // الياقة الواسعة من الجنب: أقرب قماش موجود
    const Y = [], RR = [], JJ = []; for (let r = 0; r < ROW; r++) { const y = ya - r * STEP, [m, j] = col(y); Y.push(y); RR.push(r ? (m < ra + far + r * .004 ? m - .007 : -1) : ra); JJ.push(j); }
    // ينزل لحد أول قماش، وبعده بيكمّل لتحت مستخبي لجوه، عشان ميطلعش من القميص
    let e = 1; while (e < ROW && RR[e] < 0) e++; if (e < ROW && e > 1) gap = Math.max(gap, (e - 1) * STEP); const r1 = e < ROW ? RR[e] : ra - .004; for (let q = 1; q < e; q++) RR[q] = ra + (r1 - ra) * q / e;
    for (let r = e + 1, k = 1; r < ROW; r++, k++) { const m = RR[r] < 0 ? 9 : RR[r]; RR[r] = Math.min(RR[r - 1] - .004, m - .007); }
    let jb = JJ.find((x, r) => r && x >= 0); const wa = wt(hg, i), wb = jb >= 0 ? wt(bg, jb, to) : wa, n0 = V().fromBufferAttribute(hn, i); ix0[i] = pos.length / 3;
    for (let r = 0; r < ROW; r++) {
      const t = Math.min(1, r / e), q = r ? c.clone().addScaledVector(up, Y[r]).addScaledVector(dir, RR[r]) : a.clone().addScaledVector(n0, -.0004), sl = r ? (RR[Math.min(ROW - 1, r + 1)] - RR[r - 1]) / (STEP * (r < ROW - 1 ? 2 : 1)) : 0, n = r ? dir.clone().addScaledVector(up, THREE.MathUtils.clamp(sl, -.3, 3)).normalize().lerp(n0, Math.max(0, 1 - r * .4)).normalize() : n0;
      pos.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); uv.push(hu.getX(i), hu.getY(i)); const o = {}; for (const k in wa) o[k] = (o[k] || 0) + wa[k] * (1 - t); for (const k in wb) o[k] = (o[k] || 0) + wb[k] * t;
      const l = Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, 4), s = l.reduce((x, y) => x + y[1], 0); for (let k = 0; k < 4; k++) { si.push(l[k] ? +l[k][0] : 0); sw.push(l[k] ? l[k][1] / s : 0); }
    }
  }
  for (const { a, b } of R) for (let r = 0; r < ROW - 1; r++) { const A = ix0[a] + r, B = ix0[b] + r; ix.push(B, A, A + 1, B, A + 1, B + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  if (hg.attributes._ao) { const A = hg.attributes._ao, o = []; for (const i of ids) for (let r = 0; r < ROW; r++) for (let k = 0; k < A.itemSize; k++) o.push(A.getComponent(i, k)); g.setAttribute('_ao', new THREE.Float32BufferAttribute(o, A.itemSize)); }
  // الوش لبرّه
  { let s = 0; const a = V(), b = V(), d = V(); for (let q = 0; q < ix.length; q += 3) { a.fromArray(pos, ix[q] * 3); b.fromArray(pos, ix[q + 1] * 3).sub(a); d.fromArray(pos, ix[q + 2] * 3).sub(a); b.cross(d); v.fromArray(nor, ix[q] * 3); s += Math.sign(b.dot(v)); } if (s < 0) for (let q = 0; q < ix.length; q += 3) { const t = ix[q]; ix[q] = ix[q + 1]; ix[q + 1] = t; } }
  g.setAttribute('_nk', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3).fill(1), 1)); g.setIndex(ix); g.userData.gap = gap; g.userData.up = hg.userData.up; return (C[key] = g);
}
