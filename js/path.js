// شبكة المشي + A* لإيجاد الطريق
export class Grid {
  constructor(min = -24, size = 48, cell = 0.25) {
    this.min = min; this.cell = cell;
    this.n = Math.round(size / cell);
    this.block = new Uint8Array(this.n * this.n);
  }
  toCell(x, z) { return [Math.floor((x - this.min) / this.cell), Math.floor((z - this.min) / this.cell)]; }
  toWorld(i, j) { return [this.min + (i + 0.5) * this.cell, this.min + (j + 0.5) * this.cell]; }
  inside(i, j) { return i >= 0 && j >= 0 && i < this.n && j < this.n; }
  free(i, j) { return this.inside(i, j) && !this.block[j * this.n + i]; }
  freeAt(x, z) { const [i, j] = this.toCell(x, z); return this.free(i, j); }

  // يقفل مستطيل (ممكن يكون ملفوف)
  blockRect(cx, cz, w, d, rot = 0, margin = 0.2) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const hw = w / 2 + margin, hd = d / 2 + margin;
    const r = Math.hypot(hw, hd);
    const [i0, j0] = this.toCell(cx - r, cz - r), [i1, j1] = this.toCell(cx + r, cz + r);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (!this.inside(i, j)) continue;
      const [x, z] = this.toWorld(i, j);
      const dx = x - cx, dz = z - cz;
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) <= hw && Math.abs(lz) <= hd) this.block[j * this.n + i] = Math.min(250, this.block[j * this.n + i] + 1);
    }
  }
  // بيعدّي على خانات المستطيل
  eachRect(cx, cz, w, d, rot, margin, fn) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const hw = w / 2 + margin, hd = d / 2 + margin, r = Math.hypot(hw, hd);
    const [i0, j0] = this.toCell(cx - r, cz - r), [i1, j1] = this.toCell(cx + r, cz + r);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (!this.inside(i, j)) { fn(-1); continue; }
      const [x, z] = this.toWorld(i, j), dx = x - cx, dz = z - cz;
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) <= hw && Math.abs(lz) <= hd) fn(j * this.n + i);
    }
  }
  unblockRect(cx, cz, w, d, rot = 0, margin = 0.2) { this.eachRect(cx, cz, w, d, rot, margin, k => { if (k >= 0 && this.block[k] > 0) this.block[k]--; }); }
  rectFree(cx, cz, w, d, rot = 0, margin = 0) { let ok = true; this.eachRect(cx, cz, w, d, rot, margin, k => { if (k < 0 || this.block[k]) ok = false; }); return ok; }
  // يقفل حيطة (خط)
  blockSeg(x1, z1, x2, z2, rad = 0.3) {
    const [i0, j0] = this.toCell(Math.min(x1, x2) - rad, Math.min(z1, z2) - rad);
    const [i1, j1] = this.toCell(Math.max(x1, x2) + rad, Math.max(z1, z2) + rad);
    const vx = x2 - x1, vz = z2 - z1, L2 = vx * vx + vz * vz || 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (!this.inside(i, j)) continue;
      const [x, z] = this.toWorld(i, j);
      let t = ((x - x1) * vx + (z - z1) * vz) / L2; t = Math.max(0, Math.min(1, t));
      if (Math.hypot(x - (x1 + vx * t), z - (z1 + vz * t)) < rad) this.block[j * this.n + i] = 1;
    }
  }
  blockOutside(x0, z0, x1, z1) {
    for (let j = 0; j < this.n; j++) for (let i = 0; i < this.n; i++) {
      const [x, z] = this.toWorld(i, j);
      if (x < x0 || x > x1 || z < z0 || z > z1) this.block[j * this.n + i] = 1;
    }
  }
  nearestFree(x, z, maxR = 12) {
    let [ci, cj] = this.toCell(x, z);
    if (this.free(ci, cj)) return this.toWorld(ci, cj);
    for (let r = 1; r < maxR * 4; r++) {
      let best = null, bd = 1e9;
      for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
        if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || !this.free(i, j)) continue;
        const d = (i - ci) ** 2 + (j - cj) ** 2;
        if (d < bd) { bd = d; best = [i, j]; }
      }
      if (best) return this.toWorld(best[0], best[1]);
    }
    return null;
  }
  los(x0, z0, x1, z1) {
    const L = Math.hypot(x1 - x0, z1 - z0), steps = Math.ceil(L / (this.cell * 0.5));
    for (let k = 1; k < steps; k++) {
      const t = k / steps;
      if (!this.freeAt(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)) return false;
    }
    return true;
  }
  // كام خطوة من الخط ده لازقة في حاجة (نسخة 189): عشان الطريق يبعد عن حرف الكنبة والسرير لو في مكان
  hugs(x0, z0, x1, z1, near) {
    const L = Math.hypot(x1 - x0, z1 - z0), st = Math.max(1, Math.ceil(L / this.cell)); let n = 0;
    for (let k = 0; k <= st; k++) { const [i, j] = this.toCell(x0 + (x1 - x0) * k / st, z0 + (z1 - z0) * k / st); n += near(i, j); }
    return n;
  }
  find(sx, sz, tx, tz) {
    const n = this.n;
    let [si, sj] = this.toCell(sx, sz);
    if (!this.free(si, sj)) { const f = this.nearestFree(sx, sz, 2); if (!f) return null; [si, sj] = this.toCell(f[0], f[1]); }
    let t = this.freeAt(tx, tz) ? [tx, tz] : this.nearestFree(tx, tz);
    if (!t) return null;
    const [ti, tj] = this.toCell(t[0], t[1]);
    const start = sj * n + si, goal = tj * n + ti;
    const g = new Float32Array(n * n).fill(Infinity), from = new Int32Array(n * n).fill(-1);
    const closed = new Uint8Array(n * n);
    const D = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]];
    const nc = new Int8Array(n * n), near = (i, j) => { const k = j * n + i; if (nc[k]) return nc[k] - 1; let v = 0; for (const [a, b] of D) if (!this.free(i + a, j + b)) { v = 1; break; } nc[k] = v + 1; return v; };
    const heap = new Heap();
    const h = (i, j) => { const dx = Math.abs(i - ti), dy = Math.abs(j - tj); return (dx + dy) + (Math.SQRT2 - 2) * Math.min(dx, dy); };
    g[start] = 0; heap.push(start, h(si, sj));
    let found = false, iter = 0;
    while (heap.size && iter++ < 60000) {
      const cur = heap.pop();
      if (cur === goal) { found = true; break; }
      if (closed[cur]) continue; closed[cur] = 1;
      const ci = cur % n, cj = (cur / n) | 0;
      for (const [dx, dy, cost] of D) {
        const ni = ci + dx, nj = cj + dy;
        if (!this.free(ni, nj)) continue;
        if (dx && dy && (!this.free(ci + dx, cj) || !this.free(ci, cj + dy))) continue;
        const nb = nj * n + ni, ng = g[cur] + cost + near(ni, nj) * 1.6;
        if (ng < g[nb]) { g[nb] = ng; from[nb] = cur; heap.push(nb, ng + h(ni, nj)); }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let c = goal; c !== -1; c = from[c]) cells.push(this.toWorld(c % n, (c / n) | 0));
    cells.reverse();
    cells[0] = [sx, sz];
    cells[cells.length - 1] = [t[0], t[1]];
    // تنعيم الطريق
    const out = [cells[0]], H = [0]; cells.forEach((c, k) => { const [i, j] = this.toCell(c[0], c[1]); H.push(H[k] + near(i, j)); });
    let a = 0;
    while (a < cells.length - 1) {
      let b = cells.length - 1;
      while (b > a + 1 && !(this.los(cells[a][0], cells[a][1], cells[b][0], cells[b][1]) && this.hugs(cells[a][0], cells[a][1], cells[b][0], cells[b][1], near) <= H[b + 1] - H[a] + 1)) b--;
      out.push(cells[b]); a = b;
    }
    return out;
  }
}

class Heap {
  constructor() { this.k = []; this.p = []; }
  get size() { return this.k.length; }
  push(k, p) {
    const K = this.k, P = this.p; let i = K.length; K.push(k); P.push(p);
    while (i > 0) { const q = (i - 1) >> 1; if (P[q] <= p) break; K[i] = K[q]; P[i] = P[q]; i = q; }
    K[i] = k; P[i] = p;
  }
  pop() {
    const K = this.k, P = this.p, top = K[0], lk = K.pop(), lp = P.pop();
    if (K.length) {
      let i = 0; const n = K.length;
      while (true) {
        let l = 2 * i + 1, r = l + 1, m = i, mp = lp;
        if (l < n && P[l] < mp) { m = l; mp = P[l]; }
        if (r < n && P[r] < mp) { m = r; mp = P[r]; }
        if (m === i) break;
        K[i] = K[m]; P[i] = P[m]; i = m;
      }
      K[i] = lk; P[i] = lp;
    }
    return top;
  }
}
