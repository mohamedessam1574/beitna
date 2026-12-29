// 🧽🥣 إيلين بتساعد بجد (نسخة 228): بتمسح ترابيزة الصالة بفوطة، ولما تكبر بتقلّب عجينة الكيك على السفرة. الخطوة جاية من kidlife، فالموبايلين بيشوفوا نفس الحاجة.
import * as THREE from 'three';
import { Kit, SOLID } from './venue.js?v=239';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S1 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

export function initKidChore(ctx, life) {
  const { world, scene, grid } = ctx; let X = null, w = 0, cur = null;
  const PL = { wipe: { o: () => world.ctable, y: .45, L: [[0, .60, .30], [0, -.60, .30], [.90, 0, .31], [-.90, 0, .31]] }, stir: { o: () => world.items.table && world.items.table.obj, y: .78, L: [[1.02, 0, .25], [-1.02, 0, .25]] } };
  const xf = (o, x, z) => { const r = o.rotation.y; return [o.position.x + Math.cos(r) * x + Math.sin(r) * z, o.position.z - Math.sin(r) * x + Math.cos(r) * z]; };
  // خطوات الشغلانة، أو null لو مفيش مكان توقف فيه
  function plan(k, d) {
    const P = PL[k], o = P.o(); if (!o || !o.parent) return null; const L = P.L.map(([x, z, r]) => { const [a, b] = xf(o, x, z), l = Math.hypot(x, z), [c, e] = xf(o, x - x / l * (r + .11), z - z / l * (r + .11)); return { x: a, z: b, tx: c, tz: e, d: Math.hypot(a - life.L.x, b - life.L.z) }; }).sort((a, b) => a.d - b.d);
    for (const q of L) { const f = grid.nearestFree(q.x, q.z, .8); if (!f || Math.hypot(f[0] - q.x, f[1] - q.z) > .42 || !grid.find(life.L.x, life.L.z, f[0], f[1])) continue; if (ctx.allChars().some(c => c.root.visible && Math.hypot(c.pos.x - q.x, c.pos.z - q.z) < .55)) continue; const n = v => +v.toFixed(2); return [{ a: 'go', x: n(f[0]), z: n(f[1]) }, { a: 'do', m: 'idle', d, f: 'smile', ch: k, px: n(q.x), pz: n(q.z), py: n(Math.atan2(q.tx - q.x, q.tz - q.z)), cx: n(q.tx), cz: n(q.tz) }]; }
    return null;
  }
  function build() {
    X = {}; const c = new Kit(); c.rb(.115, .012, .085, .005, 0, 0, 0, '#f2d15c').rb(.06, .012, .055, .005, .012, .010, .006, '#e8c03f', .5); X.wipe = c.mesh(SOLID({ roughness: 1 }));
    const L = [[0, 0], [.050, 0], [.055, .006], [.082, .040], [.098, .082], [.102, .088], [.097, .089], [.078, .042], [.050, .012], [0, .010]].map(q => new THREE.Vector2(...q)); const b = new Kit(); b.g(new THREE.LatheGeometry(L, 30), '#e9f1f4').cyl(.084, .072, .024, 0, .038, 0, '#f0cf8e', 26); X.bowl = b.mesh(SOLID({ roughness: .4 }));
    const s = new Kit(); s.cyl(.0055, .0065, .19, 0, .03, 0, '#c08a52', 10).sph(.019, 0, .016, 0, '#c08a52', 1, 1.35, .35, 12); X.stir = s.mesh(SOLID({ roughness: .7 })); for (const k in X) { X[k].matrixAutoUpdate = true; X[k].userData.noBatch = 1; X[k].visible = false; scene.add(X[k]); }
  }
  // بيتنادى بعد حركة الطفل وقبل ما الجسم يتحسب
  function update(c, dt) {
    const h = c.chore; if (h) cur = h; w = Math.max(0, Math.min(1, w + (h ? dt / .5 : -dt / .3))); c.leanK = 0; if (!cur || w <= 0) { if (cur) { cur = null; for (const k in X) X[k].visible = false; } return; }
    if (!X) build(); if (!h) { for (const k in X) X[k].visible = false; cur = null; w = 0; return; } const P = PL[h.ch], o = P.o(); if (!o) return; const y = o.position.y + P.y, K = S1(w), t = c.t, F = V(Math.sin(c.yaw), 0, Math.cos(c.yaw)), l = V(F.z, 0, -F.x), C = V(h.cx, y, h.cz);
    X.wipe.visible = h.ch === 'wipe'; X.bowl.visible = X.stir.visible = h.ch === 'stir'; c.look = (c._chl ||= V()).copy(C);
    if (h.ch === 'wipe') { c.leanK = Math.max(0, Math.min(.95, (c.h * .60 - (y - c.root.position.y)) * 2.2)) * K; const a = t * 5.2, q = C.clone().addScaledVector(l, -.09 + Math.sin(a) * .085 + Math.sin(t * .6) * .07).addScaledVector(F, -.01 + Math.cos(a) * .045); const hp = c.handPos(1, V()), near = hp.distanceTo(q) < .25; X.wipe.position.copy(near ? hp.addScaledVector(F, .034).setY(y) : q); X.wipe.rotation.y = c.yaw + .3 * Math.sin(a); c.hold[1] = q.clone().addScaledVector(F, -.055).setY(y + .036); c.hold[0] = C.clone().addScaledVector(l, .16).addScaledVector(F, -.10).setY(y + .030); }
    else { c.leanK = .07 * K; const a = t * 4.6, tip = C.clone().addScaledVector(l, Math.sin(a) * .036).addScaledVector(F, Math.cos(a) * .036).setY(y + .058), up = V(Math.sin(a) * .26, 1, Math.cos(a) * .10), d = l.clone().multiplyScalar(up.x - .22).addScaledVector(F, up.z - .32).addScaledVector(V(0, 1, 0), 1).normalize(); X.bowl.position.copy(C); X.bowl.rotation.set(0, 0, 0); X.stir.position.copy(tip); X.stir.quaternion.setFromUnitVectors(V(0, 1, 0), d); c.hold[1] = tip.clone().addScaledVector(d, .150).addScaledVector(F, -.045).addScaledVector(l, -.01); c.hold[0] = C.clone().addScaledVector(l, .125).addScaledVector(F, -.05).setY(y + .062); }
  }
  return { plan, update };
}
