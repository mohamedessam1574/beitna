// 👨‍👩‍👧 الخروج مع النونة (نسخة 186): كرسي أطفال في العربية، عربية أطفال بتتزق في المكان، ولما تكبر تمشي ماسكة إيد حد منكم
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const tint = (g, c) => { g = g.index ? g.toNonIndexed() : g; const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const box = (w, h, d, x, y, z, c, rx = 0) => tint(new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z), c);
const bar = (a, b, r, c) => { const d = V().subVectors(b, a), g = new THREE.CylinderGeometry(r, r, d.length(), 10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return tint(g, c); };
const M = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: THREE.DoubleSide }), mesh = (L, m) => { const o = new THREE.Mesh(mergeGeometries(L), m); o.castShadow = o.receiveShadow = true; return o; };
const HAND = [.27, .98, -.62], SEATY = .47;   // المقبض، وارتفاع القعدة

function stroller(girl) {
  const g = new THREE.Group(), m = M(), f = '#3a3d46', c = girl ? '#d8688a' : '#4f86c6', l = girl ? '#f7d3de' : '#d5e6f7', L = [];
  for (const s of [-1, 1]) { L.push(bar(V(s * .24, .10, .34), V(s * .25, .62, -.18), .013, f), bar(V(s * .24, .10, -.30), V(s * .25, .52, .02), .013, f), bar(V(s * .25, .62, -.18), V(s * HAND[0], HAND[1], HAND[2]), .013, f), bar(V(s * .21, SEATY - .02, -.12), V(s * .21, SEATY - .02, .17), .010, f)); }
  L.push(bar(V(-HAND[0], HAND[1], HAND[2]), V(HAND[0], HAND[1], HAND[2]), .015, '#22242a'), bar(V(-.24, .10, -.30), V(.24, .10, -.30), .010, f), bar(V(-.24, .10, .34), V(.24, .10, .34), .010, f));
  L.push(box(.40, .05, .34, 0, SEATY - .03, .04, c), box(.34, .02, .30, 0, SEATY, .045, l), box(.40, .44, .05, 0, SEATY + .19, -.20, c, -.32), box(.34, .38, .02, 0, SEATY + .19, -.166, l, -.32));
  for (const s of [-1, 1]) L.push(box(.03, .16, .34, s * .205, SEATY + .05, .03, c));
  L.push(box(.26, .02, .13, 0, .22, .33, f), bar(V(-.12, .22, .30), V(-.12, SEATY - .04, .2), .008, f), bar(V(.12, .22, .30), V(.12, SEATY - .04, .2), .008, f));
  L.push(bar(V(-.215, SEATY + .17, .18), V(.215, SEATY + .17, .18), .015, '#22242a'), bar(V(-.215, SEATY + .17, .18), V(-.215, SEATY + .06, -.02), .010, f), bar(V(.215, SEATY + .17, .18), V(.215, SEATY + .06, -.02), .010, f));
  L.push(box(.36, .14, .26, 0, .21, -.08, c));   // شنطة تحت
  // الشمسية: ربع كورة
  const h = new THREE.SphereGeometry(.30, 20, 9, Math.PI, Math.PI, 0, Math.PI / 2).scale(.76, 1, .95).rotateX(.50).translate(0, SEATY + .33, -.12); L.push(tint(h, c));
  g.add(mesh(L, m)); const W = []; for (const [x, z] of [[-.25, .34], [.25, .34], [-.25, -.30], [.25, -.30]]) { const t = new THREE.TorusGeometry(.082, .020, 8, 20).rotateY(Math.PI / 2), k = [tint(t, '#26282d')]; for (let i = 0; i < 3; i++) { const a = i * 1.047; k.push(bar(V(0, Math.cos(a) * .08, Math.sin(a) * .08), V(0, -Math.cos(a) * .08, -Math.sin(a) * .08), .006, '#c9ccd2')); } const w = mesh(k, m); w.position.set(x, .102, z); g.add(w); W.push(w); } g.userData.w = W; return g;
}
function carSeat(girl) { const c = girl ? '#c4577a' : '#3f73ad', d = '#2b2d33', L = [box(.42, .10, .42, 0, .05, 0, d), box(.36, .05, .34, 0, .115, .03, c), box(.42, .56, .08, 0, .36, -.19, d, -.16), box(.32, .48, .03, 0, .37, -.14, c, -.16)]; for (const s of [-1, 1]) L.push(box(.05, .15, .34, s * .19, .17, .02, d), box(.05, .20, .16, s * .185, .52, -.17, d, -.16)); return mesh(L, M()); }

// حزام: كتفين ومشبك على البطن، بمقاسها
function belt(h) { const k = '#23252b', L = [], P = [[.062, .425, -.030], [.058, .415, .030], [.052, .350, .076], [.042, .250, .100], [.022, .150, .122], [.0, .095, .128]], W = [[.115, .09, .02], [.075, .085, .095], [0, .09, .130]], zk = h < .78 ? 1.22 : 1, strip = (Q, s) => { for (let i = 0; i + 1 < Q.length; i++) { const a = V(s * Q[i][0] * h, Q[i][1] * h, Q[i][2] * h * zk), b = V(s * Q[i + 1][0] * h, Q[i + 1][1] * h, Q[i + 1][2] * h * zk), d = b.clone().sub(a), g = new THREE.BoxGeometry(.022, d.length() + .006, .005); const y = d.normalize(), x = V(1, 0, 0).addScaledVector(y, -y.x).normalize(), z = V().crossVectors(x, y); if (Q === W) { x.set(0, 1, 0).addScaledVector(y, -y.y).normalize(); z.crossVectors(x, y); } g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z)).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); L.push(tint(g, k)); } }; for (const s of [-1, 1]) { strip(P, s); strip(W, s); } L.push(box(.032, .034, .016, 0, h * .095, h * .132 * zk, '#d8433b')); return mesh(L, M()); }

export function initKidOut(ctx, B) {
  const { net, scene } = ctx, now = () => net.now(); let v = null, st = null, cs = null, blt = null, S = null, run = 0, home = 0, inCar = null, wK = 0;
  net.on('kidout', x => { v = x || null; });
  const alive = u => u === net.uid || ctx.onlineUids().includes(u), on = () => !!(v && (v.by === 'gm' || now() - (v.t || 0) < 5 * 36e5)), gm = () => (v && v.by === 'gm' ? v : null);
  // السواق بيقرر وهو طالع: بتيجي معاكم إلا لو اخترتوا تسيبوها، أو في حد قاعد معاها في البيت
  function leave(alone) { if (!B.ok() || gm()) return; const stay = B.stay() || (alone && ctx.onlineUids().length > 0); if (stay) { if (v) net.set('kidout', null); return; } net.set('kidout', { by: net.uid, t: now() }); v = { by: net.uid, t: now() }; net.update('baby', { holder: null, seat: null, bed: null }); }
  const chars = () => ctx.placeChars(), pusher = () => { const L = chars(); if (!v) return null; const c = v.by === net.uid ? ctx.me() : ctx.charOf(v.by); return c && L.includes(c) ? c : L.includes(ctx.me()) && !alive(v.by) ? ctx.me() : c && alive(v.by) ? null : L[0] || null; };
  const strap = c => { if (!blt || Math.abs(blt.userData.h - c.h) > .01) { if (blt) { blt.parent && blt.parent.remove(blt); blt.geometry.dispose(); } blt = belt(c.h); blt.userData.h = c.h; } if (blt.parent !== c.root) c.root.add(blt); blt.visible = true; blt.rotation.x = -(c.recline || 0) * .9; };
  const off = c => { if (blt) blt.visible = false; if (inCar) { inCar.remove(c.root); scene.add(c.root); c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); inCar = null; } if (cs) cs.visible = false; if (st) st.visible = false; S = null; };
  // بترجع true لو هي برّه البيت (يبقى البيت ميحركهاش)
  function update(dt, c, m) {
    const pl = ctx.place(), g = c.g !== 'm';
    if (!on()) { if (S || inCar) off(c); return false; }
    // عند تيتة (نسخة 187): مش معاكم ولا في البيت، ولو في بيتها فهي شايلاها
    let own = null; { const V1 = ctx.venue(), h = V1 && V1.kidHolder ? V1.kidHolder() : null; if (h && h !== 'hide' && m < 40) { if (inCar) off(c); if (st) st.visible = false; if (blt) blt.visible = false; S = null; c.hold[0] = c.hold[1] = null; c.arms = null; c.legs = null; c.inCrib = false; c.seated = false; c.held = true; c.pinned = true; c.feel = 'smile'; c.root.visible = true; B.hold(c, h, m); return true; } if (h && m < 40) { c.root.visible = false; if (st) st.visible = false; S = null; return true; } if (h) own = V1.kidHolder(true); }
    if (gm() && !own) { if (S || inCar) off(c); c.root.visible = false; if (now() > v.until) { B.full(); net.set('kidout', null); v = null; ctx.toast('إيلين رجعت من عند تيتة، واكلة ونايمة وزي الفل', 4000); } return true; }
    if (pl === 'home') { if (S || inCar) off(c); if (v.by === net.uid) { if ((home += dt) > .6) { home = 0; net.set('kidout', null); v = null; } } else if (!alive(v.by) && now() - v.t > 60000) { net.set('kidout', null); v = null; } c.root.visible = false; return true; }
    home = 0; const T = own ? null : ctx.tripCar();
    c.hold[0] = c.hold[1] = null; c.arms = null; c.legs = null; c.held = false; c.inCrib = false; c.cradled = c.hip = false; c.seated = false; c.feel = B.feel(); c.pinned = true;
    if (T) {   // في العربية: كرسي أطفال على الكنبة اللي ورا
      const body = T.body, up = T.seat; if (inCar !== body) { off(c); inCar = body; if (!cs || cs.userData.g !== g) { cs = carSeat(g); cs.userData.g = g; } body.add(cs, c.root); body.updateWorldMatrix(true, false); const s = 1 / V().setFromMatrixScale(body.matrixWorld).x; cs.scale.setScalar(s); c.root.scale.setScalar(s); c.lastP.set(1e9, 0, 0); c.snap = true; }
      const big = m > 100, z = (T.P.deck === false ? -.98 : -.90) - .02; cs.visible = !big; cs.position.set(0, up.y - .10, z); cs.rotation.set(0, 0, 0); c.root.position.set(0, up.y + (big ? -.01 : .05), z + .02); c.root.rotation.set(0, 0, 0); c.yaw = c.targetYaw = 0; c.root.visible = true; c.mode = 'seat'; c.recline = m < 10 ? .30 : .12; c.arms = 'lap'; if (m < 40 && now() % 90000 > 45000) c.mode = 'seat', c.sleepy = true; else c.sleepy = false; if (big) { if (blt) blt.visible = false; } else strap(c); c.look = null; return true;
    }
    if (inCar) off(c); c.sleepy = false; const V0 = ctx.venue(), w = own || pusher(); if (!V0 || !V0.grid || !w) { c.root.visible = false; if (st) st.visible = false; return true; }
    const G = V0.grid, fy = (x, z) => (V0.height ? V0.height(x, z) : 0), y = w.yaw, walk = !w.pose && (w.mode === 'idle' || w.mode === 'walk');
    if (!S || S.p !== pl) { S = { p: pl, x: w.pos.x + Math.sin(y) * .8, z: w.pos.z + Math.cos(y) * .8, yaw: y, v: 0 }; c.snap = true; c.lastP.set(1e9, 0, 0); c.post = 'stand'; }
    c.root.visible = true; const far = Math.hypot(w.pos.x - S.x, w.pos.z - S.z);
    if (m < 30) {   // عربية الأطفال
      if (!st || st.userData.g !== g) { if (st) scene.remove(st); st = stroller(g); st.userData.g = g; scene.add(st); } st.visible = true;
      if (walk) {
        let ty = y; const D = .80; for (const a of [0, .35, -.35, .7, -.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, 3.1]) { if (G.freeAt(w.pos.x + Math.sin(y + a) * D, w.pos.z + Math.cos(y + a) * D)) { ty = y + a; break; } }
        S.a = S.a === undefined ? ty : S.a + wrap(ty - S.a) * Math.min(1, dt * 7); const x = w.pos.x + Math.sin(S.a) * D, z = w.pos.z + Math.cos(S.a) * D, k = far > 2.5 ? 1 : Math.min(1, dt * 12), ox = S.x, oz = S.z; S.x += (x - S.x) * k; S.z += (z - S.z) * k; S.yaw += wrap(S.a - S.yaw) * Math.min(1, dt * 9); if (far > 2.5) S.yaw = S.a;
        const d = (S.x - ox) * Math.sin(S.yaw) + (S.z - oz) * Math.cos(S.yaw); if (Math.abs(d) < .4) wK += d / .10; st.userData.w.forEach(o => (o.rotation.x = wK));
      }
      st.position.set(S.x, fy(S.x, S.z), S.z); st.rotation.set(0, S.yaw, 0); st.updateMatrixWorld(true);
      if (walk && w.grab && Math.abs(wrap(S.yaw - y)) < .7) for (const [s, k] of [['L', 1], ['R', -1]]) { const p = st.localToWorld(V(k * .20, HAND[1] + .02, HAND[2] - .02)), f = V(Math.sin(S.yaw), 0, Math.cos(S.yaw)), r = V(Math.cos(S.yaw), 0, -Math.sin(S.yaw)); w.grab(s, p, f.clone().addScaledVector(r, -k * .5), V(0, -1, 0).addScaledVector(f, .2), r.clone().multiplyScalar(k * .8).add(V(0, -.8, 0)).addScaledVector(f, -.5), .8); }
      c.root.position.copy(st.localToWorld(V(0, SEATY + .012, -.02))); c.yaw = c.targetYaw = S.yaw; c.root.rotation.set(0, S.yaw, 0); const nap = B.nap() || (m < 14 && now() % 240000 > 170000); c.mode = 'seat'; c.recline = nap ? .42 : m < 8 ? .34 : .16; c.arms = nap ? 'lap' : null; c.napping = nap; if (nap) c.feel = 'sleep'; else if (!walk && far < 6 && Math.sin(c.t * .5) > .7) c.arms = 'wave';
      strap(c); look(c, w); return true;
    }
    if (blt) blt.visible = false;
    // كبرت: ماشية وماسكة إيده، ولو قعد أو ركب بتستناه واقفة جنبه
    if (st) st.visible = false; const L = B.life();
    if (far > 6) { const f = G.nearestFree(w.pos.x + Math.cos(y) * .5, w.pos.z - Math.sin(y) * .5, 2) || [w.pos.x, w.pos.z]; S.x = f[0]; S.z = f[1]; c.lastP.set(1e9, 0, 0); c.snap = true; }
    L.L.x = S.x; L.L.z = S.z; L.L.ex = L.L.ez = 0; L.L.yaw = c.yaw; c.post = 'stand';
    if (walk) L.handWalk(c, w, dt); else { c.mode = (run += dt) % 26 > 21 ? 'dance' : 'idle'; if (far < 5) c.targetYaw = Math.atan2(w.pos.x - S.x, w.pos.z - S.z); }
    if (walk && !G.freeAt(L.L.x, L.L.z)) { const f = G.nearestFree(L.L.x, L.L.z, 1); if (f && Math.hypot(f[0] - w.pos.x, f[1] - w.pos.z) < 1.1) { L.L.x += (f[0] - L.L.x) * Math.min(1, dt * 8); L.L.z += (f[1] - L.L.z) * Math.min(1, dt * 8); } }
    S.x = L.L.x; S.z = L.L.z; c.root.position.set(S.x, fy(S.x, S.z), S.z); look(c, w); return true;
  }
  let lt = 0, lk = null; function look(c, w) { if ((lt -= .016) < 0) { lt = 2 + Math.random() * 4; const L = chars(); lk = Math.random() < .6 ? L[Math.random() * L.length | 0] : null; } if (lk && lk.root.visible && !c.napping) { c.look = c._lk || (c._lk = V()); c.look.copy(lk.pos); c.look.y += lk.pose ? 1.05 : 1.62; } else c.look = null; }
  return { update, leave, gm, stayAt: w => { v = { by: 'gm', w, t: now(), until: now() + 2 * 36e5 }; net.set('kidout', v); }, take: () => { v = { by: net.uid, t: now() }; net.set('kidout', v); B.full(); }, back: () => { if (gm()) { v.until = 0; net.set('kidout/until', 0); } }, get on() { return on(); }, get by() { return v && v.by; }, dbg: () => ({ v, S, car: !!inCar }) };
}
