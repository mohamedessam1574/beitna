// عوايق كاميرا الكتف في الخروجات (نسخة 231): بدل ما كل مكان يكتب حيطانه بإيده، بنقرا المكان نفسه مرة واحدة وهو بيتجهّز
// ونحوّله لصناديق (حيطة، سقف، كشك، تندة). بتشتغل حتة حتة كل لقطة فاللعبة متقفش، والحاجات الرفيعة (عمود، حبل نور) متتحسبش.
import * as THREE from 'three';

const C = .1, LY = .2, NL = 31;   // الخلية 10 سم، والدور 20 سم، من 90 سم فوق أوطى أرض لحد 7 متر
const skip = o => o.isSkinnedMesh || o.isInstancedMesh || o.isSprite || o.isPoints || o.isLine || o.userData.mv || o.userData.batch || o.userData.noCam;

export function makeBoxes(group, grid, moving = [], low = 0, holes = []) {
  const Y0 = low + .9;
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let j = 0; j < grid.n; j++) for (let i = 0; i < grid.n; i++) if (!grid.block[j * grid.n + i]) { const [x, z] = grid.toWorld(i, j); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  x0 -= 4; z0 -= 4; x1 += 4; z1 += 4; const W = Math.ceil((x1 - x0) / C), D = Math.ceil((z1 - z0) / C), M = new Uint32Array(W * D), out = []; let done = false;
  const put = (x, y, z) => { const i = (x - x0) / C | 0, j = (z - z0) / C | 0, k = (y - Y0) / LY | 0; if (x >= x0 && z >= z0 && y >= Y0 && i < W && j < D && k < NL) M[j * W + i] |= 1 << k; };
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3(), lo = [x0, Y0, z0], hi = [x1, Y0 + NL * LY, z1], st = [C, LY, C];
  // مثلث: بنمشي على شبكة في أقرب مستوى ليه ونعلّم كل خلية بيعدّي فيها
  function tri(p, q, r) {
    const P = [[p.x, p.y, p.z], [q.x, q.y, q.z], [r.x, r.y, r.z]]; for (let k = 0; k < 3; k++) { const m = Math.min(P[0][k], P[1][k], P[2][k]), M_ = Math.max(P[0][k], P[1][k], P[2][k]); if (M_ < lo[k] || m > hi[k]) return; }
    n.crossVectors(e.subVectors(q, p), f.subVectors(r, p)); const N = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)], w = N[0] > N[1] ? (N[0] > N[2] ? 0 : 2) : N[1] > N[2] ? 1 : 2, u = (w + 1) % 3, v = (w + 2) % 3;
    const [A, B, G] = P, det = (B[u] - A[u]) * (G[v] - A[v]) - (G[u] - A[u]) * (B[v] - A[v]); if (Math.abs(det) < 1e-9) return;
    const su = st[u] * .8, sv = st[v] * .8, u0 = Math.max(lo[u], Math.min(A[u], B[u], G[u])), u1 = Math.min(hi[u], Math.max(A[u], B[u], G[u])), v0 = Math.max(lo[v], Math.min(A[v], B[v], G[v])), v1 = Math.min(hi[v], Math.max(A[v], B[v], G[v])), o = [0, 0, 0];
    for (let U = u0; ; U += su) { const uu = Math.min(U, u1); for (let V_ = v0; ; V_ += sv) { const vv = Math.min(V_, v1), s = ((uu - A[u]) * (G[v] - A[v]) - (G[u] - A[u]) * (vv - A[v])) / det, t = ((B[u] - A[u]) * (vv - A[v]) - (uu - A[u]) * (B[v] - A[v])) / det;
      if (s >= -.02 && t >= -.02 && s + t <= 1.02) { o[u] = uu; o[v] = vv; o[w] = A[w] + (B[w] - A[w]) * s + (G[w] - A[w]) * t; put(o[0], o[1], o[2]); } if (V_ >= v1) break; } if (U >= u1) break; }
  }
  function* work() {
    group.updateMatrixWorld(true); const L = [], bb = new THREE.Box3(), no = new Set(moving); let count = 0;
    const walk = (o, vis) => { if (no.has(o) || o.userData.mv) return; vis = vis && (o.visible || o.userData.batched); if (o.isMesh && vis && !skip(o) && o.geometry && o.geometry.attributes.position && !(o.material && o.material.transparent && (o.material.opacity ?? 1) < .5)) L.push(o); o.children.forEach(k => walk(k, vis)); };
    group.children.forEach(o => walk(o, true));
    for (const o of L) {
      const g = o.geometry, p = g.attributes.position, ix = g.index, m = o.matrixWorld; if (!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox).applyMatrix4(m); if (bb.max.y < Y0 || bb.min.y > hi[1] || bb.max.x < x0 || bb.min.x > x1 || bb.max.z < z0 || bb.min.z > z1) continue;
      const nt = (ix ? ix.count : p.count) / 3; for (let t = 0; t < nt; t++) { const i = t * 3, A = ix ? ix.getX(i) : i, B = ix ? ix.getX(i + 1) : i + 1, G = ix ? ix.getX(i + 2) : i + 2; a.fromBufferAttribute(p, A).applyMatrix4(m); b.fromBufferAttribute(p, B).applyMatrix4(m); c.fromBufferAttribute(p, G).applyMatrix4(m); tri(a, b, c); if (!(++count % 160)) yield; }
    }
    // فتحة عليها ستارة خرز: الكاميرا تعدّي منها. [x0, x1, z0, z1, لحد ارتفاع كام]
    for (const h of holes) for (let j = Math.max(0, (h[2] - z0) / C | 0); j <= Math.min(D - 1, (h[3] - z0) / C | 0); j++) for (let i = Math.max(0, (h[0] - x0) / C | 0); i <= Math.min(W - 1, (h[1] - x0) / C | 0); i++) M[j * W + i] &= ~((1 << Math.max(0, Math.floor((h[4] - Y0) / LY))) - 1);
    // الرفيع بيتشال: خيط واطي في السُمك (حبل نور) أو عمود أصغر من 40 سم
    const at = (i, j) => i < 0 || j < 0 || i >= W || j >= D ? 0 : M[j * W + i], K = new Uint32Array(W * D);
    for (let j = 0; j < D; j++) { for (let i = 0; i < W; i++) { const m = M[j * W + i]; if (!m) continue; let keep = 0;
      for (let k = 0; k < NL;) { if (!(m >> k & 1)) { k++; continue; } let q = k; while (q < NL && m >> q & 1) q++; const run = ((q - k >= 32 ? 0 : 1 << (q - k)) - 1 << k) >>> 0; if (q - k >= 3) keep |= run; else { let c_ = 0; const wide = (run | run << 1 | run >>> 1) >>> 0; for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if (at(i + di, j + dj) & wide) c_++; if (c_ >= 19) keep |= run; } k = q; } K[j * W + i] = keep; } if (!(j % 6)) yield; }
    const lab = new Uint8Array(W * D), S = []; for (let s = 0; s < W * D; s++) { if (!K[s] || lab[s]) continue; S.length = 0; S.push(s); lab[s] = 1; let i0 = 1e9, i1 = -1, j0 = 1e9, j1 = -1; for (let h = 0; h < S.length; h++) { const q = S[h], i = q % W, j = q / W | 0; if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const x = i + di, y = j + dj; if (x < 0 || y < 0 || x >= W || y >= D) continue; const r = y * W + x; if (K[r] && !lab[r]) { lab[r] = 1; S.push(r); } } } if (Math.max(i1 - i0, j1 - j0) < 4) for (const q of S) K[q] = 0; if (S.length > 400) yield; }
    yield;
    // صناديق: مستطيل من خلايا ليها نفس الارتفاعات
    const used = new Uint8Array(W * D);
    for (let j = 0; j < D; j++) { for (let i = 0; i < W; i++) { const s = j * W + i, m = K[s]; if (!m || used[s]) continue; let w = 1, h = 1; while (i + w < W && K[s + w] === m && !used[s + w]) w++; grow: while (j + h < D) { for (let k = 0; k < w; k++) if (K[s + h * W + k] !== m || used[s + h * W + k]) break grow; h++; } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) used[s + y * W + x] = 1;
      for (let k = 0; k < NL;) { if (!(m >> k & 1)) { k++; continue; } let q = k; while (q < NL && m >> q & 1) q++; out.push([x0 + (i + w / 2) * C, z0 + (j + h / 2) * C, w * C / 2, h * C / 2, 0, k ? Y0 + k * LY : low - 1, Y0 + q * LY]); k = q; } } if (!(j % 6)) yield; }
  }
  const it = work();
  return {
    boxes: out, get done() { return done; },
    step(ms) { const t = performance.now(); while (!done && performance.now() - t < ms) if (it.next().done) done = true; return done; },
    // أوطى سقف فوق النقطة دي (أو 99)
    ceil(x, z) { let h = 99; for (const b of out) if (b[5] > low + 2.1 && Math.abs(x - b[0]) <= b[2] + .05 && Math.abs(z - b[1]) <= b[3] + .05) h = Math.min(h, b[5]); return h; },
  };
}
