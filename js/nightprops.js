// 🕯️ حاجات ليلة الرعب: السفرة المتحضّرة لاتنين، والجناح القديم (الطرقة والصور، أوضة الخياطة، أوضة حسن)، والقفل والبالطو والورق.
import * as THREE from 'three';

const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const PH = ['w0', 'w1', 'w2', 'w3', 'w4', 'h0', 'f0', 's0'];

export function makeProps(N) {
  const { map } = N, { box, cyl, sph, lathe, M, std, grp, wing, I, tex, cvs, own, local } = map;
  const keep = m => (own.push(m), m), P = {};
  /* ---------- الصور ---------- */
  const atlas = tex(new THREE.TextureLoader().load('textures/nt_ph.webp?v=1')); atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 4;
  const phM = keep(std('#ffffff', { map: atlas, roughness: .55 }));
  const photo = (k, w, x, y, z, ry, par = wing) => {
    const g = new THREE.Group(), h = w * 1.25; box(g, w + .07, h + .07, .03, M.dk, 0, -(h + .07) / 2, 0); box(g, w + .03, h + .03, .012, M.brass, 0, -(h + .03) / 2, .012);
    const geo = new THREE.PlaneGeometry(w, h), o = new THREE.Mesh(geo, phM); o.position.z = .0205; o.receiveShadow = true; g.add(o); g.position.set(x, y, z); g.rotation.y = ry; par.add(g);
    const uv0 = Float32Array.from(geo.attributes.uv.array); g.userData.set = q => { const i = PH.indexOf(q); g.userData.k = q; const U = geo.attributes.uv; for (let j = 0; j < U.count; j++) U.setXY(j, (i + .004 + uv0[j * 2] * .992) / 8, uv0[j * 2 + 1]); U.needsUpdate = true; }; g.userData.set(k); return g;
  };
  P.photo = photo;
  const back = tex(cvs(64, 80, (g, w, h) => { g.fillStyle = '#6b5433'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(30,18,6,.5)'; for (let i = 0; i < 60; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 1); }));
  P.sheet = (w = .15, h = .21) => { const t = tex(cvs(128, 180, (g, W, H) => { g.fillStyle = '#cdbb91'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(90,56,18,.25)'; g.beginPath(); g.arc(98, 40, 34, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,26,40,.75)'; g.lineWidth = 1.6; for (let y = 26; y < H - 22; y += 13) { g.beginPath(); let x = W - 14; g.moveTo(x, y); while (x > 18 + (y % 3) * 14) { x -= 5; g.lineTo(x, y + Math.sin(x * 1.7 + y) * 2.6); } g.stroke(); } })); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), keep(std('#ffffff', { map: t, side: THREE.DoubleSide, roughness: .95 }))); m.receiveShadow = true; return m; };

  /* ---------- السفرة لاتنين ---------- */
  const tb = I.table, topY = .782; P.table = null;
  if (tb) {
    const g = new THREE.Group(); g.position.set(tb.x, 0, tb.z); g.rotation.y = tb.ry; g.visible = false; grp.add(g); P.table = g;
    const linen = keep(std('#a99c7f', { roughness: 1, side: THREE.DoubleSide })), por = keep(std('#cfc6ae', { roughness: .28 })), glass = keep(std('#8fa39a', { roughness: .08, transparent: true, opacity: .45 })), soup = keep(std('#6b3b17', { roughness: .2 })), bread = keep(std('#a87b44', { roughness: .95 }));
    // المفرش نازل لحد الأرض
    const sh = new THREE.Shape(), rr = .07, hx = .925, hz = .575; sh.moveTo(-hx + rr, -hz); sh.lineTo(hx - rr, -hz); sh.quadraticCurveTo(hx, -hz, hx, -hz + rr); sh.lineTo(hx, hz - rr); sh.quadraticCurveTo(hx, hz, hx - rr, hz); sh.lineTo(-hx + rr, hz); sh.quadraticCurveTo(-hx, hz, -hx, hz - rr); sh.lineTo(-hx, -hz + rr); sh.quadraticCurveTo(-hx, -hz, -hx + rr, -hz);
    const top = new THREE.Mesh(new THREE.ShapeGeometry(sh, 5), linen); top.rotation.x = -PI / 2; top.position.y = topY + .007; top.receiveShadow = true; g.add(top);
    { // حرف المفرش: دايرة واحدة بأركان مدوّرة عشان مفيش فتحة في الركن
      const hw = .92, hd = .57, R = .07, pts = [], per = 2 * (2 * hw + 2 * hd), n = 150; for (let i = 0; i <= n; i++) { let t = (i % n) / n * per, x, z; const A = [[2 * hw, [-hw, hd], [1, 0], [0, 1]], [2 * hd, [hw, hd], [0, -1], [1, 0]], [2 * hw, [hw, -hd], [-1, 0], [0, -1]], [2 * hd, [-hw, -hd], [0, 1], [-1, 0]]]; let k = 0; while (t > A[k][0]) t -= A[k++][0]; const [L, o, d, m] = A[k]; x = o[0] + d[0] * t; z = o[1] + d[1] * t; const cx = Math.max(-hw + R, Math.min(hw - R, x)), cz = Math.max(-hd + R, Math.min(hd - R, z)), ox = x - cx, oz = z - cz, l = Math.hypot(ox, oz) || 1; const nx = ox / l || m[0], nz = oz / l || m[1]; pts.push([cx + nx * R, cz + nz * R, nx, nz, i / n * per]); }
      const rows = 6, P0 = [], ix = []; for (let r = 0; r <= rows; r++) for (const [x, z, nx, nz, s] of pts) { const d = r / rows, f = Math.sin(s * 21) * .024 * d + d * .035 + (r ? .004 : 0); P0.push(x + nx * f, topY + .008 - d * .73 + Math.sin(s * 9) * .012 * d, z + nz * f); } const w = pts.length; for (let r = 0; r < rows; r++) for (let i = 0; i < w - 1; i++) { const a = r * w + i, b = a + 1, c = a + w, e = c + 1; ix.push(a, c, b, b, c, e); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P0.length / 3 * 2), 2)); q.setIndex(ix); q.computeVertexNormals(); const o = new THREE.Mesh(q, linen); o.castShadow = o.receiveShadow = true; g.add(o); }
    const plate = (x, z) => { lathe(g, [[0, 0], [.07, .002], [.115, .018], [.125, .024], [.118, .02], [.07, .008], [0, .007]], por, x, topY + .006, z, 28); lathe(g, [[0, 0], [.04, .003], [.085, .035], [.095, .055], [.09, .054], [.075, .034], [0, .012]], por, x, topY + .03, z, 28); const s = new THREE.Mesh(new THREE.CircleGeometry(.082, 26), soup); s.rotation.x = -PI / 2; s.position.set(x, topY + .072, z); g.add(s); for (const [dx, w] of [[.16, .02], [-.16, .024]]) box(g, w, .004, .17, M.brass, x + dx, topY + .004, z); lathe(g, [[.024, 0], [.028, .005], [.026, .09], [.031, .1], [.029, .1], [.024, .006], [0, .008]], glass, x + (z > 0 ? -.2 : .2), topY + .004, z + (z > 0 ? -.14 : .14)); };
    plate(-.4, -.34); plate(-.4, .34);
    lathe(g, [[0, 0], [.13, 0], [.155, .05], [.15, .12], [.135, .14], [.13, .13], [.14, .05], [0, .02]], por, .28, topY + .004, .02, 28); const sp = new THREE.Mesh(new THREE.CircleGeometry(.135, 26), soup); sp.rotation.x = -PI / 2; sp.position.set(.28, topY + .125, .02); g.add(sp);
    for (let i = 0; i < 3; i++) { const b = sph(g, .07, bread, .02 + i * .05, topY + .028 + i * .012, -.02 + (i % 2) * .05); b.scale.set(1.25, .22, 1.1); }
    // بخار الأكل
    const smT = tex(cvs(64, 64, (c, w, h) => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }));
    P.steam = [...Array(7)].map((_, i) => { const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: smT, transparent: true, opacity: 0, depthWrite: false, color: '#b8a88c' }))); s.userData = { i, at: i % 3 === 0 ? [.28, .02] : i % 3 === 1 ? [-.4, -.34] : [-.4, .34] }; g.add(s); return s; });
    P.cand = [[.02, -.36], [.02, .36]].map(([x, z]) => { const c = N.view.candle(); c.position.set(x, topY + .012, z); c.userData.f.visible = false; g.add(c); return c; });
    P.note = P.sheet(); P.note.rotation.set(-PI / 2, 0, .35); P.note.position.set(.62, topY + .012, .3); g.add(P.note);
    P.letters = P.sheet(); P.letters.rotation.set(-PI / 2, 0, -.2); P.letters.position.set(-.4, topY + .08, -.34); P.letters.visible = false; g.add(P.letters);
    P.fruit = []; { const iv = new THREE.Matrix4(), mt = new THREE.Matrix4(), bx = new THREE.Box3(); tb.obj.updateWorldMatrix(true, true); iv.copy(tb.obj.matrixWorld).invert(); tb.obj.traverse(o => { if (!o.isMesh) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); bx.copy(o.geometry.boundingBox).applyMatrix4(mt.multiplyMatrices(iv, o.matrixWorld)); if (bx.min.y > .765 && bx.max.y < 1.4) P.fruit.push(o); }); Object.values(N.ctx.world.items).forEach(i => { if (i !== tb && i.obj && Math.hypot(i.x - tb.x, i.z - tb.z) < 1 && i.obj.position.y > .7) P.fruit.push(i.obj); }); }
    P.tw = (x, z) => local(tb, x, z);
  }
  P.setTable = on => { if (!P.table || P.table.visible === on) return; P.table.visible = on; P.fruit.forEach(o => { o.visible = !on; }); };

  /* ---------- الباب المقفول: قفل نحاس بتلات أرقام على باب الأوضة ---------- */
  const bd = map.doors.baby.src, lk = new THREE.Group(); lk.position.set(bd.w - .16, 1.02, .06); bd.pivot.add(lk);
  box(lk, .16, .1, .035, M.brass, -.02, -.05, .02); box(lk, .2, .03, .016, M.iron, -.02, .05, .012); { const s = new THREE.Mesh(new THREE.TorusGeometry(.036, .008, 8, 20, PI), M.iron); s.position.set(-.02, .05, .022); lk.add(s); s.castShadow = true; }
  P.wheels = [0, 1, 2].map(i => { const c = cyl(lk, .017, .017, .03, M.dk, -.062 + i * .042, -.015, .034, 14); c.rotation.z = PI / 2; return c; }); P.lock = lk;
  P.hint = P.sheet(); P.hint.rotation.set(-PI / 2, 0, .5); P.hint.position.set(5.35, .071, .3); P.hint.visible = false; grp.add(P.hint);

  /* ---------- الطرقة ---------- */
  P.wed = photo('w0', .62, 5.5, 1.62, -5.845, 0);
  P.walls = [photo('h0', .3, 4.795, 1.6, -3.5, PI / 2), photo('f0', .3, 6.205, 1.62, -2.4, -PI / 2), photo('s0', .34, 4.795, 1.58, -4.7, PI / 2), photo('w0', .24, 6.205, 1.55, -5.2, -PI / 2)];
  { // كونسول بدرج (الدرج بيتقفل طول ما محدش باصص على صورة الفرح)
    const g = new THREE.Group(); g.position.set(6.08, 0, -1.05); g.rotation.y = -PI / 2; wing.add(g); P.console = g;
    box(g, .8, .04, .27, M.wood, 0, .78, 0); box(g, .76, .16, .03, M.wood, 0, .62, -.11); for (const x of [-.36, .36]) { box(g, .035, .78, .035, M.dk, x, 0, .1); box(g, .035, .78, .035, M.dk, x, 0, -.1); box(g, .02, .16, .23, M.wood, x, .62, 0); }
    const d = new THREE.Group(); d.position.set(0, .63, .005); g.add(d); box(d, .68, .135, .02, M.wood, 0, 0, .115); box(d, .66, .012, .22, M.dk, 0, .004, 0); box(d, .012, .1, .22, M.dk, -.325, .004, 0); box(d, .012, .1, .22, M.dk, .325, .004, 0); sph(d, .016, M.brass, 0, .07, .137); P.drawer = d; P.drawerK = 0;
    const l = P.sheet(.13, .18); l.rotation.set(-PI / 2, 0, .2); l.position.set(0, .03, .02); d.add(l); P.l1 = l;
    lathe(g, [[0, 0], [.045, 0], [.06, .05], [.035, .13], [.025, .17], [.032, .19]], M.iron, -.24, .82, 0, 18);
    map.grid.blockRect(6.08, -1.05, .27, .8, 0, .04);
  }
  { // شماعة البالطو
    const g = new THREE.Group(); g.position.set(4.79, 1.72, -.62); g.rotation.y = PI / 2; wing.add(g); box(g, .5, .07, .02, M.wood, 0, 0, .01); for (const x of [-.15, .15]) { const h = cyl(g, .008, .008, .07, M.brass, x, 0, .05, 8); h.rotation.x = 1.1; }
    const c = new THREE.Group(); c.position.set(.15, .02, .1); g.add(c); const m = keep(std('#2b2723', { roughness: 1, side: THREE.DoubleSide }));
    const q = new THREE.CylinderGeometry(.13, .25, 1.12, 26, 10, true), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = (.56 - y) / 1.12; const r = Math.hypot(p.getX(i), p.getZ(i)) * (1 + .10 * Math.sin(a * 7) * k); p.setXYZ(i, Math.cos(a) * r * 1.05, y, Math.sin(a) * r * .42); } q.computeVertexNormals(); const b = new THREE.Mesh(q, m); b.position.y = -.6; b.castShadow = b.receiveShadow = true; c.add(b);
    for (const s of [-1, 1]) { const a = cyl(c, .055, .07, .68, m, s * .2, -.75, 0, 14); a.rotation.z = s * .13; a.scale.z = .7; } const nk = sph(c, .13, m, 0, -.06, 0); nk.scale.set(1.15, .42, .42); box(c, .015, .9, .006, M.dk, 0, -1.08, .1); P.coat = c;
  }
  // لمبة مطفية وعنكبوت في السقف
  cyl(wing, .006, .006, .5, M.iron, 5.5, 2.1, -3, 6); sph(wing, .045, keep(std('#8f8a78', { roughness: .2 })), 5.5, 2.08, -3);
  { const m = keep(new THREE.MeshBasicMaterial({ map: tex(cvs(128, 128, (g, w, h) => { g.strokeStyle = 'rgba(190,190,180,.35)'; for (let i = 0; i < 9; i++) { const a = i / 8 * PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 126, Math.sin(a) * 126); g.stroke(); } for (let r = 16; r < 126; r += 15) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * PI / 2, b = (i + 1) / 8 * PI / 2; g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.quadraticCurveTo(Math.cos((a + b) / 2) * r * .86, Math.sin((a + b) / 2) * r * .86, Math.cos(b) * r, Math.sin(b) * r); } g.stroke(); } })), transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }));
    for (const [x, z, r, s] of [[4.8, -5.84, 0, .7], [3.16, -5.84, 0, .9], [7.86, -.16, PI, .8], [6.2, -.14, PI, .5]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(s, s), m); o.position.set(x + (r ? -s / 2 : s / 2), 2.59 - s / 2, z); o.rotation.y = r; wing.add(o); } }

  /* ---------- أوضة الخياطة ---------- */
  { const g = new THREE.Group(); g.position.set(3.38, 0, -3.35); g.rotation.y = PI / 2; wing.add(g); P.sewing = g;   // ماكينة الخياطة
    box(g, .95, .035, .42, M.wood, 0, .74, 0); for (const x of [-.36, .36]) { box(g, .03, .74, .3, M.iron, x, 0, 0); } box(g, .66, .02, .24, M.iron, 0, .12, 0); const w = new THREE.Mesh(new THREE.TorusGeometry(.15, .012, 8, 28), M.iron); w.position.set(.3, .42, .02); w.rotation.y = PI / 2; g.add(w); P.sewW = w;
    box(g, .36, .03, .17, M.iron, 0, .775, 0); box(g, .07, .2, .09, M.iron, .14, .8, 0); box(g, .3, .075, .075, M.iron, 0, .95, 0); box(g, .06, .12, .07, M.iron, -.13, .87, 0); cyl(g, .003, .003, .07, M.brass, -.13, .81, 0, 6); const hw = new THREE.Mesh(new THREE.TorusGeometry(.055, .012, 8, 22), M.brass); hw.position.set(.19, .98, 0); hw.rotation.y = PI / 2; g.add(hw); P.sewH = hw; cyl(g, .014, .014, .05, M.cream, .06, 1.03, 0, 10);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.5, .34, 10, 4), M.cloth); f.rotation.x = -PI / 2; f.position.set(-.22, .795, .1); { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 17) * .008 - Math.max(0, -p.getY(i) - .05) * .9); f.geometry.computeVertexNormals(); } f.castShadow = f.receiveShadow = true; g.add(f); P.l6 = P.sheet(.12, .16); P.l6.rotation.set(-PI / 2, 0, .12); P.l6.position.set(-.14, .807, .06); P.l6.visible = false; g.add(P.l6);
    map.grid.blockRect(3.38, -3.35, .42, .95, 0, .1); }
  // مانيكانات الخياطة
  P.forms = [[3.4, -1.55, .5], [4.42, -4.15, -1.9], [3.42, -4.55, 1.2]].map(([x, z, r]) => { const g = new THREE.Group(); g.position.set(x, .06, z); g.rotation.y = r; wing.add(g); cyl(g, .015, .015, .85, M.dk, 0, .04, 0, 10); lathe(g, [[0, 0], [.17, 0], [.17, .02], [.03, .05]], M.dk, 0, 0, 0); const b = lathe(g, [[0, 0], [.155, 0], [.175, .08], [.165, .18], [.125, .3], [.135, .38], [.17, .5], [.165, .58], [.12, .66], [.055, .7], [.05, .76], [0, .77]], M.cream, 0, .82, 0, 26); b.scale.z = .74; sph(g, .028, M.dk, 0, 1.6, 0); map.grid.blockRect(x, z, .22, .22, 0, .06); return g; });
  P.forms.forEach(f => { f.userData.a0 = f.rotation.y; });
  { // صندوق الجهاز، غطاه تقيل
    const g = new THREE.Group(); g.position.set(3.85, .06, -5.55); wing.add(g); P.trunk = g; box(g, .98, .4, .5, M.wood, 0, 0, 0); for (const x of [-.44, 0, .44]) box(g, .05, .405, .51, M.iron, x, 0, 0); box(g, .9, .01, .42, keep(std('#050403')), 0, .4, 0);
    const l = new THREE.Group(); l.position.set(0, .4, -.25); g.add(l); const q = new THREE.CylinderGeometry(.25, .25, .98, 20, 1, false, 0, PI); q.rotateZ(PI / 2); const c = new THREE.Mesh(q, M.wood); c.scale.y = .55; c.position.set(0, 0, .25); c.castShadow = c.receiveShadow = true; l.add(c); for (const x of [-.44, 0, .44]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.255, .255, .05, 20, 1, false, 0, PI).rotateZ(PI / 2), M.iron); b.scale.y = .55; b.position.set(x, 0, .25); l.add(b); } box(l, .06, .09, .02, M.brass, 0, -.05, .505); P.lid = l; P.lidK = 0; { const f1 = box(g, .5, .07, .3, M.cloth, -.14, .4, .02), f2 = box(g, .3, .05, .28, M.cream, .26, .4, 0); f1.rotation.y = .06; f2.rotation.y = -.1; P.l2 = P.sheet(); P.l2.rotation.set(-PI / 2, 0, .3); P.l2.position.set(-.1, .475, .04); g.add(P.l2); } box(l, .96, .01, .5, M.dk, 0, -.004, .25);
    map.grid.blockRect(3.85, -5.55, .98, .5, 0, .08); }
  P.rack = (() => { const g = new THREE.Group(); g.position.set(3.86, 0, -.42); wing.add(g); const r = cyl(g, .014, .014, 1.46, M.iron, 0, 1.75, 0, 10); r.rotation.z = PI / 2; r.position.y = 1.86; for (const x of [-.7, .7]) cyl(g, .014, .014, 1.8, M.iron, x, .06, 0, 10); const cols = ['#5a2f2a', '#6e6552', '#2f3a3a', '#7a6a4a', '#3d2c3a', '#8a8068'];
    cols.forEach((c, i) => { const q = new THREE.CylinderGeometry(.08, .17, 1.3, 16, 6, true), p = q.attributes.position; for (let j = 0; j < p.count; j++) { const a = Math.atan2(p.getZ(j), p.getX(j)), k = (.65 - p.getY(j)) / 1.3, R = Math.hypot(p.getX(j), p.getZ(j)) * (1 + .2 * k * Math.sin(a * 5 + i)); p.setX(j, Math.cos(a) * R * .75); p.setZ(j, Math.sin(a) * R * 1.05); } q.computeVertexNormals(); const o = new THREE.Mesh(q, keep(std(c, { roughness: 1, side: THREE.DoubleSide }))); o.position.set(-.58 + i * .232, 1.16, 0); o.rotation.y = (i % 3 - 1) * .2; o.castShadow = o.receiveShadow = true; g.add(o); }); map.grid.blockRect(3.86, -.42, 1.4, .3, 0, .02); return g; })();
  { const o = box(wing, .06, .7, .012, keep(std('#b08d4a', { roughness: .6 })), 4.62, .1, -3.0); o.rotation.z = .1; P.ruler = o; }

  /* ---------- أوضة حسن ---------- */
  { const g = new THREE.Group(); g.position.set(7.6, 0, -3); g.rotation.y = -PI / 2; wing.add(g); P.desk = g; box(g, 1.15, .04, .52, M.wood, 0, .74, 0); for (const x of [-.4, .4]) box(g, .3, .7, .46, M.wood, x, .04, 0); for (const x of [-.4, .4]) for (const y of [.12, .34, .56]) { box(g, .26, .17, .015, M.dk, x, y, .235); sph(g, .012, M.brass, x, y + .085, .25); }
    // ساعة المكتب
    const c = new THREE.Group(); c.position.set(.12, .78, -.02); g.add(c); box(c, .3, .05, .14, M.wood, 0, 0, 0); box(c, .24, .26, .11, M.wood, 0, .05, 0); const dome = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .11, 22, 1, false, 0, PI).rotateX(-PI / 2).rotateZ(0), M.wood); dome.rotation.z = 0; dome.position.set(0, .31, 0); dome.castShadow = true; c.add(dome);
    const face = tex(cvs(256, 256, (q, w) => { q.fillStyle = '#c9b98f'; q.beginPath(); q.arc(128, 128, 126, 0, 7); q.fill(); q.fillStyle = '#231708'; q.font = 'bold 30px serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 6 * PI; q.fillText('١٢٣٤٥٦٧٨٩'[i - 1] || ['١٠', '١١', '١٢'][i - 10], 128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); } })); const f = new THREE.Mesh(new THREE.CircleGeometry(.1, 30), keep(std('#ffffff', { map: face, roughness: .5 }))); f.position.set(0, .22, .0562); c.add(f);
    const hd = (l, w) => { const h = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(w, l, .003), M.iron); b.position.y = l * .4; h.add(b); h.position.set(0, .22, .06); c.add(h); return h; }; P.hh = hd(.055, .009); P.mh = hd(.082, .006); P.clock = c; const dr = new THREE.Group(); dr.position.set(0, .012, .06); c.add(dr); box(dr, .22, .03, .02, M.brass, 0, 0, .005); P.clockD = dr;
    P.lampO = cyl(g, .05, .06, .02, M.brass, -.4, .78, -.05); lathe(g, [[.02, 0], [.05, .03], [.055, .08], [.02, .12], [.025, .14], [.045, .2], [.03, .3], [.028, .3], [.04, .2], [.02, .14]], keep(std('#9aa39a', { transparent: true, opacity: .5, roughness: .1 })), -.4, .8, -.05); box(g, .26, .012, .19, M.cream, -.12, .78, .1).rotation.y = .2;
    const ch = new THREE.Group(); P.hchair = ch; ch.position.set(6.95, .06, -2.85); ch.rotation.y = 1.9; wing.add(ch); for (const [x, z] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) box(ch, .035, .44, .035, M.dk, x, 0, z); box(ch, .42, .04, .42, M.wood, 0, .44, 0); box(ch, .42, .5, .03, M.wood, 0, .48, -.2); map.grid.blockRect(6.95, -2.85, .34, .34, 0, .04); map.grid.blockRect(7.6, -3, .52, 1.15, 0, .08); }
  { const g = new THREE.Group(); g.position.set(7.15, .06, -5.58); wing.add(g); P.ow = g; box(g, 1.2, 1.98, .04, M.wood, 0, 0, -.26); box(g, .04, 1.98, .54, M.wood, -.58, 0, 0); box(g, .04, 1.98, .54, M.wood, .58, 0, 0); box(g, 1.26, .06, .6, M.dk, 0, 1.98, 0); box(g, 1.2, .1, .54, M.wood, 0, 0, 0); P.owD = [-1, 1].map(s => { const d = new THREE.Group(); d.position.set(s * .58, .1, .26); g.add(d); box(d, .575, 1.86, .025, M.wood, -s * .29, 0, 0); box(d, .4, .74, .01, M.dk, -s * .29, .1, .016); box(d, .4, .74, .01, M.dk, -s * .29, 1.0, .016); sph(d, .017, M.brass, -s * .53, .95, .03); return d; }); P.owK = 0; map.grid.blockRect(7.15, -5.58, 1.24, .58, 0, .08); }
  photo('h0', .34, 6.345, 1.6, -2.3, PI / 2); { const g = new THREE.Group(); g.position.set(7.1, 0, -.3); wing.add(g); box(g, 1.0, 1.7, .03, M.wood, 0, .06, -.12); for (const x of [-.49, .49]) box(g, .03, 1.7, .28, M.wood, x, .06, 0); const r = Math.random; for (let s = 0; s < 5; s++) { box(g, .98, .025, .28, M.wood, 0, .08 + s * .4, 0); if (s < 4) { let x = -.44; let i = 0; const c = ['#4a2622', '#3a3a2c', '#5a4a2c', '#2b2f33', '#5e5340']; while (x < .4) { const w = .025 + ((s * 7 + i * 13) % 5) * .008, h = .2 + ((s * 5 + i * 11) % 6) * .02; if ((s * 3 + i) % 7) box(g, w, h, .19, keep(std(c[(s + i * 2) % 5])), x, .105 + s * .4, 0); x += w + .004; i++; } } } map.grid.blockRect(7.1, -.3, 1.0, .3, 0, .06); }
  { const k = new THREE.Group(); k.position.set(6.335, 1.35, -5.05); k.rotation.y = PI / 2; wing.add(k); box(k, .1, .13, .015, M.wood, 0, 0, 0); const r = new THREE.Mesh(new THREE.TorusGeometry(.017, .004, 6, 16), M.brass); r.position.set(0, .02, .02); k.add(r); box(k, .007, .075, .007, M.brass, 0, -.075, .02); box(k, .022, .007, .007, M.brass, .01, -.07, .02); P.key = k; }

  /* ---------- حركة الحاجات ---------- */
  P.wedK = 0; P.tick = (dt, S) => {
    P.wedK = Math.max(0, P.wedK - dt * .05); P.wed.rotation.z += ((P.wedK > 0 ? .13 : 0) - P.wed.rotation.z) * Math.min(1, dt * (P.wedK > 0 ? 9 : .6));
    const L = (k, to, sp) => { P[k] += Math.max(-dt * sp, Math.min(dt * sp, to - P[k])); return P[k]; };
    P.drawer.position.z = .005 + L('drawerK', N.drawerOpen || 0, 1.4) * .17; P.lid.rotation.x = -L('lidK', N.lidOpen || 0, N.lidOpen ? .55 : 3.2) * 1.15; const o = L('owK', N.owOpen || 0, 1.6); P.owD[0].rotation.y = -o * 1.6; P.owD[1].rotation.y = o * 1.6;
    if (P.table && P.table.visible) P.steam.forEach(s => { const k = (N.t * .16 + s.userData.i / 7) % 1; s.position.set(s.userData.at[0] + Math.sin(N.t * .7 + s.userData.i) * .03, topY + .12 + k * .5, s.userData.at[1]); s.scale.setScalar(.1 + k * .22); s.material.opacity = .13 * Math.sin(k * PI); });
    if (N.sewOn) { P.sewW.rotation.x += dt * 9; P.sewH.rotation.x += dt * 26; }
  };
  P.dispose = () => { if (P.table) P.setTable(false); lk.removeFromParent(); lk.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); };
  P.setClock = (h, m) => { P.hh.rotation.z = -((h % 12) + m / 60) / 6 * PI; P.mh.rotation.z = -m / 30 * PI; }; P.setClock(3, 47);
  return P;
}
