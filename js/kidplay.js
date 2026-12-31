// 🧸 حياتها معاكم (نسخة 186): كرسي أكل بمعلقة وطبق، ولعب بلعبها (مكعبات، دبدوب، كورة، عربية)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c);
const tint = (g, c) => { g = g.index ? g.toNonIndexed() : g; const k = C(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const box = (w, h, d, x, y, z, c) => tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
const sph = (r, x, y, z, c, sx = 1, sy = 1, sz = 1) => tint(new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(x, y, z), c);
const cyl = (r1, r2, h, x, y, z, c, n = 16) => tint(new THREE.CylinderGeometry(r1, r2, h, n).translate(x, y, z), c);
const bar = (a, b, r, c) => { const d = V().subVectors(b, a), g = new THREE.CylinderGeometry(r, r, d.length(), 10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return tint(g, c); };
let MAT = null; const mat = () => MAT || (MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 }));
const mesh = L => { const m = new THREE.Mesh(mergeGeometries(L), mat()); m.castShadow = m.receiveShadow = true; return m; };

/* ---- كرسي الأكل ---- */
export const SEAT = .54;
function highChair() {
  const g = new THREE.Group(), w = '#f4efe6', o = '#c99a66', p = '#f3a9b9', L = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) L.push(bar(V(x * .24, 0, z * .24), V(x * .15, SEAT - .03, z * .14), .016, o));
  for (const x of [-1, 1]) L.push(bar(V(x * .21, .17, -.21), V(x * .21, .17, .21), .010, o));
  L.push(box(.34, .035, .32, 0, SEAT - .02, 0, w), box(.28, .02, .25, 0, SEAT + .005, .01, p));
  L.push(box(.32, .34, .03, 0, SEAT + .19, -.165, w), box(.26, .27, .02, 0, SEAT + .19, -.146, p));
  for (const x of [-1, 1]) L.push(bar(V(x * .175, SEAT + .19, -.16), V(x * .175, SEAT + .19, .20), .012, o), bar(V(x * .175, SEAT, .12), V(x * .175, SEAT + .19, .12), .010, o));
  L.push(box(.24, .02, .10, 0, .27, .19, w), bar(V(-.13, .27, .17), V(-.13, SEAT - .03, .14), .009, o), bar(V(.13, .27, .17), V(.13, SEAT - .03, .14), .009, o));
  // الصينية بحرف
  L.push(box(.42, .018, .25, 0, SEAT + .205, .275, w), box(.42, .03, .012, 0, SEAT + .22, .40, w), box(.012, .03, .25, -.21, SEAT + .22, .275, w), box(.012, .03, .25, .21, SEAT + .22, .275, w));
  g.add(mesh(L)); return g;
}
function bowl() { const L = [cyl(.062, .040, .040, 0, .02, 0, '#7fc4e8', 20), cyl(.054, .054, .006, 0, .038, 0, '#f0a14a', 20)]; for (let i = 0; i < 5; i++) L.push(sph(.012, Math.cos(i * 1.9) * .03, .042, Math.sin(i * 1.9) * .03, i % 2 ? '#e8823a' : '#f6c069', 1, .5, 1)); return mesh(L); }
function spoon() { return mesh([bar(V(0, 0, 0), V(0, .10, 0), .0045, '#ff8fb0'), sph(.017, 0, .115, 0, '#ff8fb0', .85, 1.25, .35), sph(.013, 0, .116, .004, '#f0a14a', .9, 1.1, .5)]); }

/* ---- اللعب ---- */
export const TOYS = {
  book: () => { const m = new THREE.Group(), cv = new THREE.MeshStandardMaterial({ color: '#d8504a', roughness: .7 }), pg = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: .95 }), px = [['#f2b632', '#4fae5b'], ['#3f8fd2', '#e5533d']]; for (const s of [-1, 1]) { const h = new THREE.Group(), a = new THREE.Mesh(new THREE.BoxGeometry(.105, .004, .145), cv), b = new THREE.Mesh(new THREE.BoxGeometry(.099, .006, .137), pg); a.position.x = b.position.x = s * .0525; b.position.y = .005; h.add(a, b); px[s < 0 ? 0 : 1].forEach((c, i) => { const q = new THREE.Mesh(new THREE.BoxGeometry(.05 - i * .012, .0012, .04), new THREE.MeshStandardMaterial({ color: c, roughness: .9 })); q.position.set(s * .052, .0086, -.03 + i * .058); h.add(q); }); h.rotation.z = s * .28; m.add(h); } m.traverse(o => { if (o.isMesh) o.castShadow = true; }); return [m]; },
  cubes: () => ['#e5533d', '#f2b632', '#3f8fd2', '#4fae5b'].map((c, i) => { const m = mesh([box(.062, .062, .062, 0, .031, 0, c), box(.040, .040, .064, 0, .031, 0, '#fff8ea')]); m.position.set((i - 1.5) * .08, 0, 0); return m; }),
  bear: () => { const b = '#a9713f', l = '#e2bd8d', k = '#2a1c14'; return [mesh([sph(.055, 0, .06, 0, b, 1, 1.15, .85), sph(.038, 0, .06, .024, l, 1, 1.1, .6), sph(.046, 0, .145, .004, b), sph(.018, .034, .182, 0, b), sph(.018, -.034, .182, 0, b), sph(.020, 0, .135, .038, l), sph(.007, 0, .141, .057, k), sph(.006, .017, .156, .040, k), sph(.006, -.017, .156, .040, k), sph(.020, .056, .085, .012, b, 1.5, .8, .8), sph(.020, -.056, .085, .012, b, 1.5, .8, .8), sph(.024, .034, .014, .034, b, .9, .8, 1.4), sph(.024, -.034, .014, .034, b, .9, .8, 1.4)])]; },
  ball: () => { const g = new THREE.SphereGeometry(.075, 22, 16).toNonIndexed(), n = g.attributes.position, a = new Float32Array(n.count * 3), P = ['#e5533d', '#fff8ea', '#3f8fd2', '#fff8ea', '#f2b632', '#fff8ea'].map(C); for (let i = 0; i < n.count; i += 3) { const x = n.getX(i) + n.getX(i + 1) + n.getX(i + 2), z = n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2), k = P[Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI / 3)) % 6]; for (let j = 0; j < 3; j++) { a[(i + j) * 3] = k.r; a[(i + j) * 3 + 1] = k.g; a[(i + j) * 3 + 2] = k.b; } } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); const m = new THREE.Mesh(g, mat()); m.castShadow = true; return [m]; },
  car: () => { const L = [box(.075, .034, .15, 0, .036, 0, '#e5533d'), box(.064, .034, .075, 0, .068, -.008, '#ffd9cf'), box(.066, .010, .078, 0, .088, -.008, '#e5533d')]; for (const x of [-1, 1]) for (const z of [-1, 1]) { const w = new THREE.CylinderGeometry(.018, .018, .016, 14).rotateZ(Math.PI / 2).translate(x * .04, .018, z * .046); L.push(tint(w, '#2b2b2f')); } return [mesh(L)]; },
};
export const toyFor = m => m < 12 ? (Math.random() < .55 ? 'cubes' : 'ball') : m < 60 ? ['cubes', 'bear', 'car', 'ball'][Math.random() * 4 | 0] : ['bear', 'car'][Math.random() * 2 | 0];

export function initKidPlay(ctx, B) {
  const { net, world, grid, scene } = ctx, _w = V(), _q = V(), _q2 = V();
  /* كرسي الأكل: بيظهر جنب السفرة من سن الحبو لحد 3 سنين ونص، وينفع يتنقل زي أي عفش */
  let hc = null, lay = {}, dish = null, spn = null, eatT = 0;
  net.on('layout', v => { lay = v || {}; hc && place(); });
  const place = () => { const v = lay[hc.key]; if (v && (Math.abs(v.x - hc.e.x) > .01 || Math.abs(v.z - hc.e.z) > .01 || Math.abs(v.ry - hc.e.ry) > .01)) world.moveItem(hc.key, v.x, v.z, v.ry); };
  function chairOn() {
    if (hc) return; const t = world.items.table, tx = t ? t.x : 3.6, tz = t ? t.z : 3.2, ry = t ? t.ry : 0, at = (lx, lz) => [tx + lx * Math.cos(ry) + lz * Math.sin(ry), tz - lx * Math.sin(ry) + lz * Math.cos(ry)];
    let p = null; for (const [lx, lz, r] of [[-1.35, .1, Math.PI / 2], [1.35, .1, -Math.PI / 2], [-1.6, .1, Math.PI / 2], [1.6, .1, -Math.PI / 2], [-1.35, 1.0, Math.PI / 2], [1.35, -1.0, -Math.PI / 2]]) { const [x, z] = at(lx, lz); if (grid.rectFree(x, z, .5, .5, ry + r, -.05)) { p = [x, z, ry + r]; break; } }
    if (!p) for (let i = 0; i < 40 && !p; i++) { const a = i * 2.4, r = 1.4 + i * .09, x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r; if (ctx.inside(x, z) && grid.rectFree(x, z, .6, .6, 0, 0)) p = [x, z, Math.atan2(tx - x, tz - z)]; }
    if (!p) return; const pre = world.keyPrefix, g = highChair(); world.keyPrefix = 'dl_kidhc'; world.keyN.dl_kidhc = 0;
    try { world.add(g, p[0], p[1], p[2], [.5, .5, .14], { id: 'highchair', name: 'كرسي الأكل 🥣', actions: [], spots: [{ ax: .52, az: .30 }, { ax: -.52, az: .30 }] }, .006); } finally { world.keyPrefix = pre; }
    const key = 'dl_kidhc1'; hc = { g, key, e: world.movables[key] }; if (!hc.e) { hc = null; return; }
    Object.defineProperty(world.items.highchair, 'actions', { get: () => B.chairActs(), configurable: true }); place();
  }
  function chairOff() { if (!hc) return; const e = hc.e; grid.unblockRect(e.x, e.z, e.foot[0], e.foot[1], e.ry, e.foot[2]); hc.g.parent && hc.g.parent.remove(hc.g); hc.g.traverse(o => o.isMesh && o.geometry.dispose()); world.pickables = world.pickables.filter(o => o.userData.item !== 'highchair'); delete world.items.highchair; delete world.movables[hc.key]; hc = null; }
  const local = (lx, ly, lz, out) => { const e = hc.e, c = Math.cos(e.ry), s = Math.sin(e.ry); return out.set(e.x + lx * c + lz * s, .006 + ly, e.z - lx * s + lz * c); };
  // قاعدة على كرسي الأكل. feeder = اللي بيأكّلها
  function seated(c, feeder, dt) {
    if (!hc) return false; local(0, SEAT + .012, -.03, c.root.position); c.yaw = c.targetYaw = hc.e.ry; c.root.rotation.set(0, hc.e.ry, 0); c.mode = 'seat'; c.recline = 0; c.pinned = true;
    if (!dish) { dish = bowl(); spn = spoon(); scene.add(dish, spn); } const eat = !!feeder; dish.visible = eat || eatT > 0; if (eat) eatT = 6; else eatT = Math.max(0, eatT - dt); local(.02, SEAT + .214, .29, dish.position); spn.visible = eat;
    c.arms = eat ? 'lap' : 'play';
    if (eat) {   // المعلقة من الطبق لبقها، وبتفتح بقها لما تقرّب
      const t = (feeder.t || 0) % 2.6, k = t < .5 ? 0 : t < 1.2 ? (t - .5) / .7 : t < 1.75 ? 1 : t < 2.3 ? 1 - (t - 1.75) / .55 : 0, e = k * k * (3 - 2 * k); c.mouthPos(_w); _q.copy(dish.position); _q.y += .055; const tip = _q.lerp(_w, e); tip.y += Math.sin(e * Math.PI) * .05;
      const fz = Math.cos(feeder.yaw), fx = Math.sin(feeder.yaw), dir = V(tip.x - feeder.pos.x, .55, tip.z - feeder.pos.z); dir.y = 0; dir.normalize(); const h = tip.clone().addScaledVector(dir, -.115); h.y += .025;
      if (feeder.grab) feeder.grab('R', h.clone().addScaledVector(dir, -.03), dir.clone().add(V(0, -.1, 0)), V(0, -1, 0).addScaledVector(dir, .1), V(-fz * -.6, -.8, fx * -.6).addScaledVector(dir, -.3), .75);
      if (feeder.palm && feeder.palm('R', _q2)) h.copy(_q2); spn.position.copy(h); spn.quaternion.setFromUnitVectors(V(0, 1, 0), tip.clone().sub(h).normalize());
      c.feel = e > .55 ? 'open' : 'eat';
    }
    return true;
  }
  /* اللعب: قدامها على الأرض، وإيديها بتمسكه */
  let toys = {}, cur = null, seen = 0;
  const hide = () => { if (cur) { cur.o.forEach(m => (m.visible = false)); cur = null; } };
  function toy(c, name, t, dt) {
    if (!name) { if (cur && ((seen -= dt) <= 0 || Math.hypot(c.root.position.x - cur.x, c.root.position.z - cur.z) > 3)) hide(); return; }
    if (!cur || cur.n !== name) { hide(); if (!toys[name]) { toys[name] = TOYS[name](); toys[name].forEach(m => { m.visible = false; scene.add(m); }); } cur = { n: name, o: toys[name] }; }
    seen = 25; const p = c.root.position, h = c.h, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), sk = c.inSkirt, ox = sk ? -.19 : 0, W = (lx, ly, lz, o) => o.set(p.x + (lx + (name === 'bear' || name === 'book' ? 0 : ox)) * cy + lz * sy, p.y + ly, p.z - (lx + (name === 'bear' || name === 'book' ? 0 : ox)) * sy + lz * cy), z0 = h * .20 + .05; if (name !== 'bear' && name !== 'book') c.legs = 'v'; cur.x = p.x; cur.z = p.z;
    cur.o.forEach(m => { m.visible = true; m.rotation.set(0, c.yaw, 0); });
    const L = c.hold;
    if (name === 'book') { const m = cur.o[0]; W(0, h * .15 + .02, h * .20 + .05, m.position); m.rotation.set(-.55, c.yaw + Math.PI, 0, 'YXZ'); L[0] = W(.095, h * .15 + .035, h * .20 + .035, V()); L[1] = W(-.095, h * .15 + .035, h * .20 + .035, V()); c.look = m.position; }
    else if (name === 'cubes') {
      const T = 2.1, k = Math.floor(t / T) % 5, f = (t % T) / T, home = i => [(i - 1.5) * .095, 0, z0 + (i % 2) * .05 - .02], top = i => [.0, i * .062, z0 + .11];
      cur.o.forEach((m, i) => { if (i < k && k < 4) W(...top(i), m.position); else if (i === k) { const a = home(i), b = top(i), e = f < .2 ? 0 : f < .75 ? (f - .2) / .55 : 1, q = e * e * (3 - 2 * e); W(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + Math.sin(q * Math.PI) * .10, a[2] + (b[2] - a[2]) * q, m.position); if (f < .92) L[i % 2 ? 0 : 1] = _w.copy(m.position).setY(m.position.y + .06).clone(); } else if (k === 4 && i < 4) { const e = Math.min(1, f * 2.6), a = top(i), b = home(i); W(a[0] + (b[0] - a[0]) * e, a[1] * (1 - e * e), a[2] + (b[2] - a[2]) * e, m.position); m.rotation.x = (1 - Math.abs(e * 2 - 1)) * 1.5; } else W(...home(i), m.position); });
      if (k === 4) { c.arms = 'clap'; c.feel = 'laugh'; }
    } else if (name === 'bear') { const m = cur.o[0], r = Math.sin(t * 1.6) * .18; W(0, h * .17 + Math.abs(Math.sin(t * 1.6)) * .012, h * .185 + .03, m.position); m.rotation.set(-.15, c.yaw + Math.PI, r, 'YXZ'); L[0] = W(.062, h * .17 + .08, h * .185 + .02, V()); L[1] = W(-.062, h * .17 + .08, h * .185 + .02, V()); c.feel = 'smile'; }
    else if (name === 'ball') { const m = cur.o[0], x = Math.sin(t * 1.5) * .11; W(x, .075, z0 + .02, m.position); m.rotation.set(0, c.yaw, -x / .075, 'YXZ'); L[x > 0 ? 0 : 1] = W(x + (x > 0 ? .055 : -.055), .115, z0, V()); }
    else if (name === 'car') { const m = cur.o[0], z = Math.sin(t * 1.9) * .10; W(-.05, 0, z0 + .02 + z, m.position); L[1] = W(-.05, .105, z0 + z, V()); }
  }
  return { chairOn, chairOff, seated, toy, hide, get chair() { return hc; }, doneEat() { if (spn) spn.visible = false; if (dish && eatT <= 0) dish.visible = false; }, hideDish() { if (dish) { dish.visible = spn.visible = false; eatT = 0; } } };
}
