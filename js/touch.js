// ✋ لمسة حقيقية (نسخة 202): الكف بيقعد على وش الجسم أو الهدوم بالظبط، وكل صباع بيتني لحد ما يلمس ويمشي مع اللفّة.
// بنقيس تخانة الرقبة والكتف والوسط والراس من الجسم واللبس اللي عليه فعلًا، ومن بعدها الحساب خفيف.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), UP = V(0, 1, 0);
const clamp = THREE.MathUtils.clamp, A = 36;
const bone = (c, n) => { if (c._tcM !== c.model) { c._tcM = c.model; c._tc = {}; } const k = c._tc; return k[n] !== undefined ? k[n] : (k[n] = c.model.getObjectByName('Bip01_' + n) || null); };
const topBone = (si, sw, i) => { let j = 0, w = -1; for (let k = 0; k < 4; k++) { const q = sw.getComponent(i, k); if (q > w) { w = q; j = si.getComponent(i, k); } } return j; };

// كل نقط الجسم والهدوم الظاهرة في الدنيا مرة واحدة: p [x,y,z]، b العضمة، t المثلثات
export function gather(c) {
  const v = V(), p = [], bn = [], t = [];
  c.model.traverse(o => {
    if (!o.isSkinnedMesh || !o.visible || !o.geometry.index || /_opacity$/.test(o.material.name || '')) return; const g = o.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, nm = o.skeleton.bones.map(b => b.name.replace('Bip01_', '')), want = nm.map(n => !/Hand|Finger|Foot|Toe/.test(n)), I = g.index.array, at = new Int32Array(P.count).fill(-2); o.skeleton.update();
    const get = i => { if (at[i] !== -2) return at[i]; const j = topBone(si, sw, i); if (!want[j]) return (at[i] = -1); o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); p.push(v.x, v.y, v.z); bn.push(nm[j]); return (at[i] = bn.length - 1); };
    for (let i = 0; i < I.length; i += 3) if (I[i] !== I[i + 1] && I[i] !== I[i + 2]) { const x = get(I[i]), y = get(I[i + 1]), z = get(I[i + 2]); if (x >= 0 && y >= 0 && z >= 0) t.push(x, y, z); }   // الجلد المستخبي تحت الهدوم مش محسوب
  });
  return { p, b: bn, t };
}
// عمود حوالين عضمة: نص القطر عند كل ارتفاع (u) وزاوية. x المحور، y الزاوية صفر، off: مركز العمود بعيد عن العضمة قد إيه
export function column(c, g, bn, x, y, u0, u1, rmax, use, off = V()) {
  const b = bone(c, bn), iq = b.getWorldQuaternion(Q()).invert(); x = x.clone().normalize(); y = y.clone().addScaledVector(x, -y.dot(x)).normalize(); const n = Math.max(3, Math.round((u1 - u0) / .018) + 1);
  const C = { c, bn, u0, st: (u1 - u0) / (n - 1), n, rmax, use, R: null, x: x.applyQuaternion(iq), y: y.applyQuaternion(iq), z: null, o: off.clone().applyQuaternion(iq) }; C.z = V().crossVectors(C.x, C.y); C.R = scan(C, g); return C;
}
// بيتقاس تاني وهو في الوضع نفسه (الكتف شكله بيتغير لما الدراع يترفع)، والمقاس الجديد بيدخل بالراحة
export function again(C, g) { C.R0 = C.R.slice(); C.R1 = scan(C, g); C.k = 0; }
export function ease(C, dt) { if (!C.R1) return; C.k = Math.min(1, C.k + dt / .3); for (let i = 0; i < C.R.length; i++) C.R[i] = C.R0[i] + (C.R1[i] - C.R0[i]) * C.k; if (C.k >= 1) C.R1 = null; }
function scan(C, g) {
  const { n, st, u0, rmax, use } = C, u1 = u0 + st * (n - 1), F = place(C), o = F.o, x = F.x, y = F.y, z = F.z;
  const R = new Float32Array(n * A), v = V(), m = g.b.length, L = new Float32Array(m * 3), ok = new Uint8Array(m), U = {}; for (const k of new Set(g.b)) U[k] = use(k);
  for (let i = 0; i < m; i++) { if (!U[g.b[i]]) continue; v.set(g.p[i * 3], g.p[i * 3 + 1], g.p[i * 3 + 2]).sub(o); const u = v.dot(x), a = v.dot(y), e = v.dot(z); if (u < u0 - .12 || u > u1 + .12 || a * a + e * e > rmax * rmax) continue; ok[i] = 1; L[i * 3] = (u - u0) / st; L[i * 3 + 1] = a; L[i * 3 + 2] = e; }
  const wr = d => d - Math.round(d / A) * A;
  for (let i = 0; i < g.t.length; i += 3) {
    const p = g.t[i], q = g.t[i + 1], r = g.t[i + 2]; if (!ok[p] || !ok[q] || !ok[r]) continue;
    const k0 = Math.atan2(L[p * 3 + 2], L[p * 3 + 1]) / Math.PI * A / 2, k1 = wr(Math.atan2(L[q * 3 + 2], L[q * 3 + 1]) / Math.PI * A / 2 - k0), k2 = wr(Math.atan2(L[r * 3 + 2], L[r * 3 + 1]) / Math.PI * A / 2 - k0); if (Math.abs(k1 - k2) > A / 2) continue;
    const j0 = L[p * 3], j1 = L[q * 3] - j0, j2 = L[r * 3] - j0, D = k1 * j2 - k2 * j1; if (Math.abs(D) < 1e-6) continue;
    for (let j = Math.max(0, Math.ceil(j0 + Math.min(0, j1, j2))), je = Math.min(n - 1, Math.floor(j0 + Math.max(0, j1, j2))); j <= je; j++) for (let k = Math.ceil(k0 + Math.min(0, k1, k2)), ke = Math.floor(k0 + Math.max(0, k1, k2)); k <= ke; k++) {
      const X = k - k0, Y = j - j0, w1 = (X * j2 - k2 * Y) / D, w2 = (k1 * Y - X * j1) / D; if (w1 < -.01 || w2 < -.01 || w1 + w2 > 1.01) continue; const w0 = 1 - w1 - w2, d = Math.hypot(w0 * L[p * 3 + 1] + w1 * L[q * 3 + 1] + w2 * L[r * 3 + 1], w0 * L[p * 3 + 2] + w1 * L[q * 3 + 2] + w2 * L[r * 3 + 2]), h = j * A + (k + A * 4) % A; if (d > R[h]) R[h] = d;
    }
  }
  // مكان مفيهوش وش (فتحة في الهدوم) بياخد من اللي حواليه
  for (let t = 0; t < 14; t++) { const R0 = R.slice(); let miss = 0; for (let j = 0; j < n; j++) for (let k = 0; k < A; k++) if (!R0[j * A + k]) { let s = 0, w = 0; for (const [dj, dk] of [[0, 1], [0, A - 1], [1, 0], [-1, 0]]) { const J = j + dj; if (J < 0 || J >= n) continue; const r = R0[J * A + (k + dk) % A]; if (r) { s += r; w++; } } if (w) R[j * A + k] = s / w; else miss = 1; } if (!miss) break; }
  return R;
}
const _q = Q(), _q1 = Q(), _q2 = Q(), _v = V(), _p = V();
function rad(C, u, a) {
  const f = clamp((u - C.u0) / C.st, 0, C.n - 1), j = Math.min(C.n - 2, Math.floor(f)), t = f - j, k = ((a / Math.PI * A / 2) % A + A) % A, k0 = Math.floor(k), s = k - k0, R = C.R, g = (J, K) => R[J * A + K % A];
  return (g(j, k0) * (1 - s) + g(j, k0 + 1) * s) * (1 - t) + (g(j + 1, k0) * (1 - s) + g(j + 1, k0 + 1) * s) * t;
}
// العمود في مكانه دلوقتي (العضمة بتتحرك)
export function place(C) { const b = bone(C.c, C.bn), q = b.getWorldQuaternion(Q()); return { C, o: C.o.clone().applyQuaternion(q).add(b.getWorldPosition(_v)), x: C.x.clone().applyQuaternion(q), y: C.y.clone().applyQuaternion(q), z: C.z.clone().applyQuaternion(q) }; }
const at = (F, u, a, out) => { const r = rad(F.C, u, a); return out.copy(F.o).addScaledVector(F.x, u).addScaledVector(F.y, Math.cos(a) * r).addScaledVector(F.z, Math.sin(a) * r); };
// نقطة على الوش عند ارتفاع u ناحية d، ومعاها اتجاه برّه
export function touchAt(F, u, d) {
  const a = Math.atan2(d.dot(F.z), d.dot(F.y)), p = at(F, u, a, V()), e = .32, h = .03, t1 = at(F, u, a + e, V()).sub(at(F, u, a - e, V())), t2 = at(F, u + h, a, V()).sub(at(F, u - h, a, V())), n = V().crossVectors(t1, t2).normalize();
  if (n.dot(V().subVectors(p, F.o).addScaledVector(F.x, -u)) < 0) n.negate(); return { p, n, a };
}
// بُعد نقطة عن الوش (سالب = جوه)
export function gap(F, p) { _p.copy(p).sub(F.o); const u = _p.dot(F.x), a = _p.dot(F.y), e = _p.dot(F.z); return Math.hypot(a, e) - rad(F.C, u, Math.atan2(e, a)); }

/* ---------- الصوابع ---------- */
const _qa = Q(), _oa = V(), _p2 = V();
const FI = ['1', '2', '3', '4'], TH = [.012, .011, .0105], MAX = [1.15, 1.35, .9], MIN = [-.42, -.1, -.08], ZA = V(0, 0, 1), YA = V(0, 1, 0);
// كل مفصل بيتني لحد ما طرفه يلمس. rest: وضع الصوابع المفرودة اللي grip حافظه
export function curl(c, side, F, w = 1, dt = 1) {
  const rest = c._grR; if (!rest || w <= 0) return; const mem = c._crl && c._crlM === c.model ? c._crl : (c._crlM = c.model, c._crl = {});
  const h = bone(c, side + '_Hand'); if (!h) return; h.updateWorldMatrix(true, true); const sc = h.matrixWorld.getMaxScaleOnAxis();
  for (const f of FI) {
    const J = [f, f + '1', f + '2'].map(n => bone(c, `${side}_Finger${n}`)); if (!J[0] || !J[1] || !J[2]) continue;
    const R = [0, 1, 2].map(j => rest[side + f + (j ? j : '')]); if (!R[0] || !R[1] || !R[2]) return;
    const L = [J[1].position, J[2].position, V().copy(J[2].position).multiplyScalar(.9)].map(v => v.clone().multiplyScalar(sc)), qp = J[0].parent.getWorldQuaternion(Q()), o = J[0].getWorldPosition(V());
    for (let j = 0; j < 3; j++) {
      // أقرب نقطة في باقي الصباع كله للوش (اللي بعد المفصل دا لسه مفرود)
      const g = a => { const q = _qa.copy(qp), e = _oa.copy(o); let d = 9; for (let i = j; i < 3; i++) { q.multiply(R[i]).multiply(_q1.setFromAxisAngle(ZA, i === j ? a : .06)); e.add(_p2.copy(L[i]).applyQuaternion(q)); d = Math.min(d, gap(F, e) - TH[i]); } return d; };
      let a = MIN[j], d = g(a), best = a, bs = 9, hit = d <= 0;
      if (!hit) for (let i = 0; i < 16; i++) { const a2 = a + .1; if (a2 > MAX[j]) break; const d2 = g(a2); if (d2 <= 0) { best = a + .1 * d / (d - d2); hit = true; break; } const s = d2 + a2 * .012; if (s < bs) { bs = s; best = a2; } a = a2; d = d2; }
      if (!hit && bs > .03) best = .22 + .06 * j;   // مفيش حاجة قدامه: مرخي عادي
      const key = side + f + j, m = mem[key], ln = m === undefined || dt >= 1 ? best : m + (best - m) * Math.min(1, dt * 12); mem[key] = ln;
      const cur = J[j].quaternion, tq = _q2.copy(R[j]).multiply(_q1.setFromAxisAngle(ZA, ln)); w < 1 ? cur.slerp(tq, w) : cur.copy(tq);
      qp.multiply(cur); o.add(_p2.copy(L[j]).applyQuaternion(qp));
    }
  }
  // الإبهام: بيلفّ لحد ما يلمس
  const T3 = ['0', '01', '02'].map(n => bone(c, `${side}_Finger${n}`)), rs = ['0', '01', '02'].map(n => rest[side + n]);
  if (T3.every(Boolean) && rs.every(Boolean)) {
    const sg = side === 'L' ? 1 : -1, qp = T3[0].parent.getWorldQuaternion(Q()), o0 = T3[0].getWorldPosition(V()), sg3 = [T3[1].position, T3[2].position, _v.copy(T3[2].position).multiplyScalar(.9).clone()], loc = (i, a, z = 0) => (i ? _q2.copy(rs[i]).multiply(_q1.setFromAxisAngle(ZA, a * (i === 1 ? .5 : .7))) : _q2.copy(rs[0]).multiply(_q1.setFromAxisAngle(ZA, a * .15 - z)).multiply(_q1.setFromAxisAngle(YA, sg * a * .7)));
    const g = (a, z = 0) => { const q = qp.clone(), o = o0.clone(); let d = 9; for (let i = 0; i < 3; i++) { q.multiply(loc(i, a, z)); o.add(_p.copy(sg3[i]).multiplyScalar(sc).applyQuaternion(q)); if (i) d = Math.min(d, gap(F, o.clone()) - .011); } return d; };
    let a = -.3, d = g(a), best = a; let z = 0; if (d <= 0) { let bz = d; for (const y of [.1, .2, .3, .4, .5, .6, .7, .8, -.1, -.2, -.3, -.4, -.5, -.6]) { const e = g(a, y); if (e > bz) { bz = e; z = y; if (e > 0) break; } } } else { best = .3; for (let i = 0; i < 13; i++) { const a2 = a + .1, d2 = g(a2); if (d2 <= 0) { best = a + .1 * d / (d - d2); break; } a = a2; d = d2; } }
    const key = side + 't', m = mem[key], ln = m === undefined || dt >= 1 ? best : m + (best - m) * Math.min(1, dt * 12); mem[key] = ln; const kz = side + 'z', mz = mem[kz], lz = mz === undefined || dt >= 1 ? z : mz + (z - mz) * Math.min(1, dt * 12); mem[kz] = lz;
    for (let i = 0; i < 3; i++) { const tq = loc(i, ln, lz); w < 1 ? T3[i].quaternion.slerp(tq, w) : T3[i].quaternion.copy(tq); }
  }
  h.updateMatrixWorld(true);
}
