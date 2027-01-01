// 🌑 ليلة الرعب: البيت بالليل. شبكة المشي والأبواب والحيطان اللي بتداري، والسفرة المتحضّرة، والجناح القديم اللي ورا الباب المقفول.
import * as THREE from 'three';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI, H = 2.6, DH = 2.04, OPEN = 1.5;
export const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });

/* ---------- خامات قديمة ---------- */
function stains(g, w, h, r, n, a = .16) { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, R = 14 + r() * 60, q = g.createRadialGradient(x, y, R * .2, x, y, R); q.addColorStop(0, `rgba(50,34,14,${a * r()})`); q.addColorStop(.85, `rgba(40,26,10,${a * .8 * r()})`); q.addColorStop(1, 'rgba(40,26,10,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); } }
function paperTex() {   // ورق حيطة قديم: وردة متكررة وبقع رطوبة وشقوق
  return cvs(512, 512, (g, w, h) => {
    const r = rnd(7); g.fillStyle = '#7f7a58'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(60,54,30,.22)'; g.fillRect(x, 0, 2, h); g.fillRect(x + 6, 0, 1, h); }
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      const x = i * 64 + 35, y = j * 64 + (i % 2 ? 48 : 16); g.save(); g.translate(x, y); g.fillStyle = 'rgba(96,52,40,.5)'; for (let k = 0; k < 6; k++) { g.rotate(PI / 3); g.beginPath(); g.ellipse(0, 7, 4, 7, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(160,140,80,.6)'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(52,64,36,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 12); g.quadraticCurveTo(9, 20, 3, 30); g.stroke(); g.restore();
    }
    stains(g, w, h, r, 26, .34); g.fillStyle = 'rgba(20,14,6,.28)'; g.fillRect(0, h - 40, w, 40);
    for (let i = 0; i < 5; i++) { let x = r() * w, y = 0; g.strokeStyle = 'rgba(24,18,10,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); while (y < h * (.4 + r() * .5)) { x += (r() - .5) * 26; y += 12 + r() * 18; g.lineTo(x, y); } g.stroke(); }
  });
}
function woodTex(base, dark, n = 5) {
  return cvs(512, 512, (g, w, h) => {
    const r = rnd(n * 13); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { const x = i * w / n; g.fillStyle = `rgba(0,0,0,${.05 + r() * .16})`; g.fillRect(x, 0, w / n, h); for (let k = 0; k < 24; k++) { g.strokeStyle = `rgba(${r() < .5 ? '0,0,0' : '255,220,170'},${.03 + r() * .06})`; g.lineWidth = .6 + r() * 1.4; const a = x + r() * w / n; g.beginPath(); g.moveTo(a, 0); g.bezierCurveTo(a + (r() - .5) * 18, h * .3, a + (r() - .5) * 18, h * .7, a + (r() - .5) * 8, h); g.stroke(); } g.fillStyle = dark; g.fillRect(x, 0, 2.5, h); }
    stains(g, w, h, r, 14, .3);
  });
}

export function makeMap(N) {
  const { ctx } = N, W = ctx.world, scene = ctx.scene, I = W.items, D = ctx.doors().dbg().D;
  const grp = new THREE.Group(); grp.name = 'night'; scene.add(grp);
  const own = [], T = {}, tex = t => (own.push(t), t), hid = [], shad = [];
  const box = (p, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const cyl = (p, a, b, h, m, x = 0, y = 0, z = 0, s = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, s), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const sph = (p, r, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const lathe = (p, pts, m, x = 0, y = 0, z = 0, s = 20) => { const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), s), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const local = (it, dx, dz) => { const c = Math.cos(it.ry), s = Math.sin(it.ry); return [it.x + dx * c + dz * s, it.z - dx * s + dz * c]; };

  /* ---------- أوضة النونة بتتشال من القصة: الجناح القديم مكانها ---------- */
  const inWing = (x, z) => x > 3.12 && x < 7.95 && z > -5.95 && z < -.1;
  W.root.children.forEach(o => { if (o.visible && !o.userData.batch && inWing(o.position.x, o.position.z)) { hid.push(o); o.visible = false; } });
  { const bx = new THREE.Box3(), c = new THREE.Vector3(); W.root.children.forEach(g => { if (!g.userData.batch && !g.isMesh) g.children.forEach(o => { if (!o.isMesh || !o.visible) return; bx.setFromObject(o); bx.getCenter(c); if (inWing(c.x, c.z) && bx.max.x - bx.min.x < 2 && bx.max.z - bx.min.z < 2) { hid.push(o); o.visible = false; } }); }); }   // الستاير ومفتاح النور
  // الشباك اللي ورا مراية الحوض: ستارته بتداريها، فبيتشال الليلة دي ومكانه حيطة
  if (I.bsink) { const bx = new THREE.Box3(), c = new THREE.Vector3(), un = new THREE.Box3(), q = local(I.bsink, 0, -.26); W.root.children.forEach(g => { if (g.userData.batch || g.isMesh || g === I.bsink.obj || !g.children.length) return; const L = []; let hit = false; g.children.forEach(o => { if (!o.isMesh || !o.visible) return; bx.setFromObject(o); bx.getCenter(c); if (Math.hypot(c.x - q[0], c.z - q[1]) > 1.1 || c.y < 1.3 || bx.max.y - bx.min.y > 1.2) return; L.push([o, bx.clone()]); if (bx.min.y < 1.98 && bx.max.y > 1.45 && bx.distanceToPoint(new THREE.Vector3(q[0], Math.min(bx.max.y, Math.max(bx.min.y, 1.7)), q[1])) < .3) hit = true; }); if (!hit || L.length < 5) return; L.forEach(([o, b]) => { hid.push(o); o.visible = false; if (o.material.color && o.material.color.getHexString() === 'ffffff') un.union(b); }); });
    if (!un.isEmpty()) { const z = un.getSize(new THREE.Vector3()), k = un.getCenter(new THREE.Vector3()), ax = z.x > z.z, n = ax ? Math.sign(k.z) : Math.sign(k.x); const o = new THREE.Mesh(new THREE.BoxGeometry(ax ? z.x : .16, z.y, ax ? .16 : z.z), W.wallPaint); o.position.copy(k); o.position[ax ? 'z' : 'x'] -= 0 * n; o.receiveShadow = true; grp.add(o); } }
  // كل اللي في البيت ياخد ضل من الكشاف (في الجودة العادية العفش مبياخدش ضل، فكان النور هيعدّي من الحيطة عليه)
  W.root.traverse(o => { if (o.isMesh && !o.receiveShadow && o.material && !o.material.transparent && !o.material.isMeshBasicMaterial) { shad.push(o); o.receiveShadow = true; } });

  const pane = []; W.root.traverse(o => { const m = o.isMesh && o.material; if (m && m.color && m.transparent && ['cfd8de', 'cfeaff', 'cfe8f2'].includes(m.color.getHexString()) && !pane.includes(m)) pane.push(m); }); pane.forEach(m => { m.userData._nc = m.color.getHex(); m.color.set('#26323c'); });   // إزاز الشبابيك بالليل مش بيلمع أبيض

  // السقف: البيت من فوق مفتوح للكاميرا العادية، وهنا الواحد جواه
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(16.1, 12.1), W.wallPaint); ceil.rotation.x = PI / 2; ceil.position.y = H; ceil.receiveShadow = true; grp.add(ceil);

  /* ---------- شبكة المشي ---------- */
  const G = Object.create(Object.getPrototypeOf(W.grid)); G.min = W.grid.min; G.cell = W.grid.cell; G.n = W.grid.n; G.block = new Uint8Array(W.grid.block);
  Object.values(W.movables).forEach(e => { if (inWing(e.x, e.z)) G.unblockRect(e.x, e.z, e.foot[0], e.foot[1], e.ry, e.foot[2] ?? .18); });
  Object.values(D).forEach(d => { if (d.blocked) G.unblockRect(d.cx, d.z, d.w, .3, 0, .08); });
  G.blockOutside(-7.75, -5.75, 7.75, 5.75);

  /* ---------- الحيطان اللي بتداري النظر والصوت ---------- */
  const segs = [];
  W.walls.forEach(w => { const p = w.mesh.position, g = w.full ? w.full.parameters : w.mesh.geometry.parameters, L = (w.ax === 'x' ? g.width : g.depth) / 2; segs.push(w.ax === 'x' ? [p.x - L, p.z, p.x + L, p.z] : [p.x, p.z - L, p.x, p.z + L]); });

  /* ---------- الجناح القديم ---------- */
  T.paper = tex(paperTex()); T.paper.wrapS = T.paper.wrapT = THREE.RepeatWrapping;
  T.floor = tex(woodTex('#5d4129', '#1c110a', 6)); T.floor.wrapS = T.floor.wrapT = THREE.RepeatWrapping; T.floor.repeat.set(3, 3);
  T.wood = tex(woodTex('#4a2d1a', '#1a0e07', 3));
  const M = { paper: std('#ffffff', { map: T.paper, roughness: .95 }), floor: std('#ffffff', { map: T.floor, roughness: .7 }), wood: std('#ffffff', { map: T.wood, roughness: .55 }), dk: std('#2a1a10', { roughness: .6 }), brass: std('#9a7a38', { metalness: .75, roughness: .42 }), iron: std('#17171a', { metalness: .5, roughness: .45 }), cloth: std('#8b8574', { roughness: 1 }), white: std('#cfc8b4', { roughness: .8 }), cream: std('#b8ac8e', { roughness: .95 }) };
  own.push(...Object.values(M));
  const wing = new THREE.Group(); grp.add(wing);
  const uvBox = (o, w, h, d) => { const P = o.geometry.attributes.position, Q = o.geometry.attributes.normal, U = o.geometry.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, (Math.abs(Q.getX(i)) > .5 ? P.getZ(i) + o.position.z : P.getX(i) + o.position.x) / 1.3, (P.getY(i) + h / 2) / 1.3); return o; };
  const wwall = (x0, z0, x1, z1, y = 0, h = H) => { const w = Math.abs(x1 - x0) || .1, d = Math.abs(z1 - z0) || .1; return uvBox(box(wing, w, h, d, M.paper, (x0 + x1) / 2, y, (z0 + z1) / 2), w, h, d); };
  const wfloor = new THREE.Mesh(new THREE.PlaneGeometry(4.86, 5.86), M.floor); wfloor.rotation.x = -PI / 2; wfloor.position.set(5.5, .066, -3); wfloor.receiveShadow = true; wing.add(wfloor);
  // جلد الحيطان الأصلية من جوه بورق الحيطة القديم
  wwall(3.085, -5.92, 3.085, -.08).scale.x = .1; wwall(3.08, -.09, 4.88, -.09).scale.z = .1; wwall(6.12, -.09, 7.92, -.09).scale.z = .1; wwall(4.88, -.09, 6.12, -.09, DH + .04, H - DH - .04).scale.z = .1;
  wwall(3.08, -5.915, 5.84, -5.915).scale.z = .1; wwall(6.96, -5.915, 7.92, -5.915).scale.z = .1; wwall(5.84, -5.915, 6.96, -5.915, 0, .92).scale.z = .1; wwall(5.84, -5.915, 6.96, -5.915, 1.97, H - 1.97).scale.z = .1;
  wwall(7.915, -5.92, 7.915, -3.56).scale.x = .1; wwall(7.915, -2.44, 7.915, -.08).scale.x = .1; wwall(7.915, -3.56, 7.915, -2.44, 0, .92).scale.x = .1; wwall(7.915, -3.56, 7.915, -2.44, 1.97, H - 1.97).scale.x = .1;
  // الشبابيك متسدودة بألواح خشب من جوه
  const plank = (cx, cz, ax) => { const w = 1.16; box(wing, ax ? w : .02, 1.1, ax ? .02 : w, M.dk, cx, .9, cz); for (let i = 0; i < 6; i++) { const p = box(wing, ax ? w + .1 : .022, .155, ax ? .022 : w + .1, M.wood, cx + (ax ? 0 : -.022), .9 + i * .182, cz + (ax ? .022 : 0)); p.rotation[ax ? 'z' : 'x'] = ((i * 7) % 5 - 2) * .014; } };
  plank(6.4, -5.9, 1); plank(7.9, -3, 0);
  // حيطتين الطرقة ببابين
  const WD = { sew: { id: 'sew', x: 4.72, z0: -2.5, z1: -1.4, dir: -1 }, hus: { id: 'hus', x: 6.28, z0: -4.7, z1: -3.6, dir: 1 } };
  for (const [x, d] of [[4.72, WD.sew], [6.28, WD.hus]]) {
    wwall(x, -5.92, x, d.z0); wwall(x, d.z1, x, -.08); wwall(x, d.z0, x, d.z1, DH, H - DH);
    segs.push([x, -6, x, d.z0], [x, d.z1, x, 0]); G.blockSeg(x, -6, x, d.z0, .24); G.blockSeg(x, d.z1, x, 0, .24);
    box(wing, .13, DH, .06, M.dk, x, 0, d.z0); box(wing, .13, DH, .06, M.dk, x, 0, d.z1); box(wing, .13, .07, 1.16, M.dk, x, DH, (d.z0 + d.z1) / 2);
    const pv = new THREE.Group(); pv.position.set(x, 0, d.z0 + .03); wing.add(pv); const L = d.z1 - d.z0 - .06;
    box(pv, .045, DH - .03, L, M.wood, 0, .01, L / 2); for (const y of [.25, 1.15]) for (const s of [-1, 1]) box(pv, .014, .7, L - .34, M.dk, s * .027, y, L / 2); for (const s of [-1, 1]) sph(pv, .03, M.brass, s * .055, 1, L - .09);
    d.pivot = pv;
  }
  for (const [x, z0, z1, s] of [[4.785, -5.9, -2.53, 1], [4.785, -1.37, -.1, 1], [6.215, -5.9, -4.73, -1], [6.215, -3.57, -.1, -1]]) box(wing, .03, .14, z1 - z0, M.dk, x, .06, (z0 + z1) / 2);   // وزرة

  /* ---------- الأبواب ---------- */
  const doors = {}, lerpA = (a, b, k) => a + (b - a) * k;
  const mkDoor = (id, o) => { doors[id] = { id, a: 0, th: 0, want: 0, sp: 1, side: 1, ...o }; };
  for (const id of ['bed', 'bath', 'baby', 'front']) { const d = D[id]; mkDoor(id, { x: d.cx, z: d.z, ax: 'x', len: d.w, x0: d.x0, seg: [d.x0, d.z, d.x1, d.z], src: d, th0: d.th, a0: d.a }); d.header.visible = true; }
  for (const id of ['sew', 'hus']) { const d = WD[id]; mkDoor(id, { x: d.x, z: (d.z0 + d.z1) / 2, ax: 'z', len: 1.1, seg: [d.x, d.z0, d.x, d.z1], piv: d.pivot }); }
  const blockDoor = (d, on) => { if (!!d.bl === !!on) return; d.bl = on; const w = d.ax === 'x' ? d.len : .3, h = d.ax === 'x' ? .3 : d.len; G[on ? 'blockRect' : 'unblockRect'](d.x, d.z, w, h, 0, .05); };
  if (I.wardrobe) I.wardrobe._nk = 0;
  function stepDoors(dt, bodies) {
    for (const k in doors) {
      const d = doors[k], goal = d.want ? 1 : 0;
      // الضلفة المفتوحة: اللي يعدّي جنبها بيزقّها، ومحدش بيعدّي من جواها
      if (d.a === 1 && goal === 1 && !d.hard) {
        let t = OPEN; for (const b of bodies) { const vx = b.x - (d.ax === 'x' ? d.seg[0] : d.x), vz = b.z - (d.ax === 'x' ? d.z : d.seg[1]), r = Math.hypot(vx, vz); if (r > d.len + .2 || r < .12) continue; const f = (d.ax === 'x' ? Math.atan2(-vz, vx) : Math.atan2(vx, vz)) * d.side, c = Math.asin(Math.min(.95, .3 / r)), cur = Math.abs(d.th); if (f < .15) continue; if (Math.abs(f - t) < c || Math.abs(f - cur) < c) t = clamp(f + (cur >= f || f < OPEN ? c : -c), .5, 2.6); }
        const cur = Math.abs(d.th), nx = cur + clamp(t - cur, -dt * (t === OPEN ? .7 : 5), dt * 5); if (Math.abs(nx - cur) > 1e-4) { d.th = nx * d.side; if (d.src) { d.src.th = d.th; d.src.pivot.rotation.y = d.th; } else d.piv.rotation.y = d.th; }
      }
      if (d.a === goal && !d.dirty) continue; d.dirty = 0;
      const was = d.a, sp = d.sp || 1; let n = d.a + Math.sign(goal - d.a) * Math.min(Math.abs(goal - d.a), dt * sp);
      // الضلفة مبتعدّيش من جوه حد: بتقف عنده وتكمّل لما يعدّي
      if (n < d.a && bodies.some(b => Math.hypot(b.x - d.x, b.z - d.z) < .62)) n = d.a;
      d.a = n; const e = n * n * (3 - 2 * n); d.th = e * OPEN * d.side;
      if (d.src) { d.src.th = d.th; d.src.a = e; d.src.pivot.rotation.y = d.th; } else d.piv.rotation.y = d.th;
      blockDoor(d, d.a < .55 || d.lock);
      if (was > .06 && n <= .06 && !goal && !d.q) N.snd.at(sp > 3 ? 'coSlam' : 'doorClose', d, sp > 3 ? 1 : .7, 14);
    }
  }
  // فتح وقفل: side من مكان اللي بيفتح عشان الباب يبعد عنه
  function setDoor(id, open, o = {}) {
    const d = doors[id]; if (!d) return; if (d.want === (open ? 1 : 0) && !o.force) return;
    if (open && d.a < .05) { const f = o.from; d.side = f ? (d.ax === 'x' ? (f.z > d.z ? 1 : -1) : (f.x > d.x ? -1 : 1)) : o.side || d.side; if (id === 'sew') d.side = -1; if (id === 'hus') d.side = 1; }   // أبواب الطرقة بتفتح لجوه الأوض عشان متسدّهاش
    d.want = open ? 1 : 0; d.sp = o.sp || (open ? 1.15 : .85); d.dirty = 1; d.q = o.quiet ? 1 : 0; if (open && !o.quiet) N.snd.at(o.creak ? 'nCreak' : 'doorOpen', d, o.creak ? .9 : .6, 13);
  }
  function snap(id, open, side = 1) { const d = doors[id]; if (id === 'sew') side = -1; if (id === 'hus') side = 1; d.want = open ? 1 : 0; d.a = open ? 1 : 0; d.side = side; d.th = d.a * OPEN * side; if (d.src) { d.src.th = d.th; d.src.a = d.a; d.src.pivot.rotation.y = d.th; } else d.piv.rotation.y = d.th; blockDoor(d, !open || d.lock); }
  const lock = (id, on) => { const d = doors[id]; d.lock = on; blockDoor(d, on || d.a < .55); };

  /* ---------- شايف ولا مش شايف (حيطان وأبواب مقفولة) ---------- */
  const X = (ax, az, bx, bz, s) => { const o = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return o(ax, az, bx, bz, s[0], s[1]) * o(ax, az, bx, bz, s[2], s[3]) < 0 && o(s[0], s[1], s[2], s[3], ax, az) * o(s[0], s[1], s[2], s[3], bx, bz) < 0; };
  const clear = (ax, az, bx, bz) => { for (const s of segs) if (X(ax, az, bx, bz, s)) return false; for (const k in doors) if (doors[k].a < .3 && X(ax, az, bx, bz, doors[k].seg)) return false; return true; };
  const room = (x, z) => api.odd && api.odd(x, z) ? 'odd' : Math.abs(x) > 8 || Math.abs(z) > 6 ? 'out' : z >= 0 ? (x < 0 ? 'liv' : 'kit') : x < -1 ? 'bed' : x < 3 ? 'bath' : x < 4.72 ? 'sew' : x < 6.28 ? 'cor' : 'hus';
  // أقرب مكان فاضي جنب نقطة
  const near = (x, z, r = 3) => G.freeAt(x, z) ? [x, z] : G.nearestFree(x, z, r) || [x, z];

  // الستارة اللي على شباك معين تتفتح
  const uncurtain = (x, z) => { const bx = new THREE.Box3(), c = new THREE.Vector3(); W.root.children.forEach(g => { if (g.isMesh || g.userData.batch) return; g.children.forEach(o => { if (!o.isMesh || !o.visible) return; bx.setFromObject(o); bx.getCenter(c); if (Math.abs(c.x - x) < .8 && Math.abs(c.z - z) < .26 && Math.abs(c.z - z) > .06 && c.y > 1 && bx.max.z - bx.min.z < .1) { hid.push(o); o.visible = false; } }); }); };

  const api = {
    uncurtain, grp, wing, grid: G, doors, stepDoors, setDoor, snap, lock, clear, cross: X, room, near, box, cyl, sph, lathe, M, T, local, segs, tex, own, cvs, std, I, D, WD,
    dispose() {
      hid.forEach(o => { o.visible = true; }); pane.forEach(m => { m.color.setHex(m.userData._nc); delete m.userData._nc; }); shad.forEach(o => { o.receiveShadow = false; });
      for (const id of ['bed', 'bath', 'baby', 'front']) { const d = doors[id], s = d.src; s.th = d.th0; s.a = d.a0; s.pivot.rotation.y = d.th0; }
      scene.remove(grp); grp.traverse(o => { if (o.isMesh && o.material !== W.wallPaint) { o.geometry.dispose(); [].concat(o.material).forEach(m => own.includes(m) || m.dispose()); } });
      { const L = []; grp.traverse(o => { if (o !== grp) L.push(o); }); L.forEach(o => o.removeFromParent()); }   // عشان التجميع (batch.js) ينضّف وراهم
      setTimeout(() => own.forEach(o => o.dispose && o.dispose()), 4000);   // التجميع لسه بيرسم بيهم لحظة
    },
  };
  return api;
}
