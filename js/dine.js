// 🍽️ الأكل على السفرة لقمة لقمة (نسخة 232، طلب محمد): الطبق قدامك، والمعلقة بتغرف من الأكل نفسه وتوصل لبُقك، والطبق بينقص مع كل لقمة.
// كل واحد بينشر dn: 'الأكلة:استواها:نجومها:رقم اللقمة'، واللقمة بتتلعب عند الاتنين من لحظة ما الرقم يتغيّر.
import * as THREE from 'three';
import { fwd, left, at, arm, faceSet, faceOff } from './duorig.js?v=243';
import { plated, emptyPlate, eatSpoon } from './ware.js?v=243';

export const NB = 8, PER = 2.7;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = t => { t = cl(t); return t * t * (3 - 2 * t); }, io = (t, a, b) => sm((t - a) / (b - a)), UP = V(0, 1, 0);
export const SLOT = [[-.4, -.30], [.4, .30], [-.4, .30], [.4, -.30], [.68, 0], [-.68, -.14]];
export const parseDn = s => { if (!s) return null; const [d, g, q, b] = s.split(':'); return { d, g: +g || 1, q: +q || 0, b: +b || 0 }; };

export function initDine(ctx) {
  const L = new Map(), clock = () => (window.__dnT ? window.__dnT() : performance.now()) / 1000, _m = new THREE.Matrix4(), O = V();   // الشخصية -> { طبقها، معلقتها، اللقمة }
  const drop = c => { const e = L.get(c); if (!e) return; for (const o of [e.plate, e.spoon]) { o.parent && o.parent.remove(o); o.userData.dispose && o.userData.dispose(); } faceOff(c); L.delete(c); };
  function one(c, n, sp, dt) {
    const tb = ctx.world.items.table; if (!tb || !c.rb || !c.model || !c.grab) return; const key = n.d + n.g, T = clock(); let e = L.get(c); if (e && e.key !== key) { drop(c); e = null; }
    if (!e) { const s = SLOT[sp] || SLOT[0]; e = { key, t0: T - 99, b: n.b, w: 0, plate: plated(n.d, { g: n.g }), spoon: eatSpoon(n.d, n.g) }; e.plate.position.set(s[0], .795, s[1]); e.plate.rotation.y = s[1] > 0 ? Math.PI : 0; tb.obj.add(e.plate); ctx.scene.add(e.spoon); L.set(c, e); ctx.prep && (ctx.prep(e.plate), ctx.prep(e.spoon)); if (n.b) e.t0 = T; }
    if (n.b !== e.b) { e.b = n.b; e.t0 = T; e.k1 = e.k2 = 0; } e.u = T - e.t0; const u = e.u / PER, end = n.b > NB || !n.b, D = Math.min(n.b, NB), left1 = n.b > NB ? 0 : D ? 1 - (D - 1 + io(u, .16, .26)) / NB : 1; e.plate.userData.set(1, Math.max(0, left1)); e.w += ((c._ease || c._care ? 0 : 1) - e.w) * Math.min(1, dt * 5);
    const f = fwd(c), l = left(c), P = e.plate.getWorldPosition(V()), bowl = e.plate.userData.bowl, hand = e.spoon.userData.hand, len = e.spoon.userData.len;
    // بيغرف من اللي فاضل، والأكل بيخلص من الناحية القريبة منه
    const a = D * 2.1, r = .034 * Math.sqrt(cl(left1, .05)), dip = io(u, .02, .12) * (1 - io(u, .24, .34)), F = P.clone().addScaledVector(l, Math.sin(a) * r).addScaledVector(f, Math.cos(a) * r + (io(u, .10, .24) - .5) * .022); F.y += (bowl ? .047 : .034) + .055 * (1 - dip) - (bowl ? .012 : 0) * dip;
    const mo = at(c, 'Head').addScaledVector(f, .118); mo.y += .012; const k = end ? 0 : io(u, .30, .52) * (1 - io(u, .62, .84)), inn = end ? 0 : io(u, .50, .56) * (1 - io(u, .60, .66));
    const d0 = V(0, -.66, 0).addScaledVector(l, .48).addScaledVector(f, .42).normalize(), d1 = f.clone().multiplyScalar(-.72).addScaledVector(l, .66).normalize(), d = d0.lerp(d1, k).normalize();
    const tip = F.lerp(mo.addScaledVector(d, .012 * inn), k); tip.y += .03 * Math.sin(k * Math.PI);
    const rest = end ? io(u, .1, .5) : 0; if (n.b > NB) { d.lerp(l.clone().multiplyScalar(.75).addScaledVector(f, .66).addScaledVector(UP, -.10), rest).normalize(); tip.lerp(P.clone().add(V(0, bowl ? .058 : .026, 0)).addScaledVector(l, .02), rest); }
    const H = tip.clone().addScaledVector(d, -len - .004);
    const hold = n.b > NB ? 1 - io(u, .55, .85) : 1; if (e.w > .01 && !c._sipping) {
      const fin0 = l.clone().multiplyScalar(.75).addScaledVector(f, .5), fin = fin0.addScaledVector(d, -fin0.dot(d) * .4).normalize();
      const lapR = P.clone().addScaledVector(l, -.21).addScaledVector(f, -.07); lapR.y = P.y + .032; const lapL = P.clone().addScaledVector(l, .20).addScaledVector(f, -.06); lapL.y = P.y + .030;
      const Rp = lapR.lerp(H, hold); arm(c, 'R', Rp, hold > .5 ? fin : f.clone().addScaledVector(l, .3), hold > .5 ? V(0, -.6, 0).addScaledVector(f, -.5).normalize() : V(0, -1, 0), l.clone().multiplyScalar(-.75).addScaledVector(UP, -.75).normalize(), hold > .5 ? (hand ? .60 : .74) : .25, e.w);
      if (!ctx.busyL || !ctx.busyL(c)) arm(c, 'L', lapL, f.clone().addScaledVector(l, -.35).normalize(), V(0, -1, 0), l.clone().multiplyScalar(.75).addScaledVector(UP, -.7).normalize(), .22, e.w);
      if (c.lean) c.lean('Bip01_Head', f, .10 * (1 - k) * e.w);
      const op = end ? 0 : io(u, .42, .52) * (1 - io(u, .56, .62)), ch = n.b ? (io(u, .62, .68) + (D > 1 && u < .34 ? 1 : 0)) * (end ? 1 - io(u, .5, 1) : 1) : 0; faceSet(c, { jaw: .62 * op + cl(ch) * (.08 + .11 * Math.max(0, Math.sin(e.u * 10.5))), smile: op > .2 ? .2 : .65, lid: .10, shut: 0, sad: 0, mad: 0 });
    }
    // المعلقة في الكف، ولما يخلص بيسندها على الطبق
    if (e.w < .6) { d.copy(l).multiplyScalar(.75).addScaledVector(f, .66).addScaledVector(UP, -.10).normalize(); tip.copy(P).add(V(0, bowl ? .058 : .026, 0)).addScaledVector(l, .02); }   // لسه بيقعد أو إيده مشغولة: المعلقة على الطبق
    if (e.w >= .6 && hold > .5 && c.palm && c.palm('R', O)) { e.spoon.position.copy(O).addScaledVector(d, .02); } else e.spoon.position.copy(tip).addScaledVector(d, -len + .02);
    _m.lookAt(d, V(), UP); e.spoon.quaternion.setFromRotationMatrix(_m); e.spoon.userData.mor(!end && u > .20 && u < .585); e.spoon.visible = !(hand && (end || u < .14 || u > .60));
    if (!end) { if (u > .12 && !e.k1) { e.k1 = 1; ctx.sfx(hand || bowl ? 'stGrass' : 'cutlery', { at: c.pos, vol: hand ? .15 : .35, rate: .95 + Math.random() * .2 }); } if (u > .66 && !e.k2) { e.k2 = 1; ctx.sfx('crunch', { at: c.pos, vol: hand ? .5 : .16, rate: hand ? 1.2 : .8 }); } }
  }
  return {
    // list: [{ c, dn, sp }] لكل اللي قاعد ياكل
    tick(dt, list) { const seen = new Set(); for (const q of list) { const n = parseDn(q.dn); if (!n || q.c.mode !== 'dine' || !q.c.pose || !q.c.root.visible) continue; seen.add(q.c); try { one(q.c, n, q.sp || 0, dt); } catch (er) { if (!one.e) { one.e = 1; console.error('dine', er); } } } for (const c of [...L.keys()]) if (!seen.has(c)) drop(c); },
    has: c => L.has(c), L,
  };
}
