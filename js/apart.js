// 🧍‍♂️🧍‍♀️ محدش يدخل في حد (نسخة 167، طلب محمد): قاعدة واحدة لكل الشخصيات في البيت والخروجات، وأي شخصية جديدة بتمشي عليها لوحدها.
// كل واحد بيفضل ماشي في طريقه وواقف في شغله زي ما هو، وجسمه بس هو اللي بيتزحزح على جنب لما يقرّب من حد، وبيرجع لما يعدّي.
// عشان كده محدش بيتزنق في باب أو مكان ضيق: الطريق نفسه مبيتغيّرش. اللمس المقصود (حضن، إيد في إيد، شيل النونة) برّه القاعدة.
import { eachBody, CROWDS } from './bodies.js?v=241';

const OFF = new Set(['sleep', 'lie', 'nap', 'ride', 'drive', 'swing', 'soak', 'slip', 'hide', 'climb']);
const SIT = new Set(['sit', 'watch', 'dine', 'toilet', 'guitar']);
const RC = .235;
// واقفين جنب بعض من غير ما يعملوا حاجة: مسافة طبيعية لو في مكان (نسخة 172)، وإنتوا الاتنين أقرب لبعض من الغريب
const GAP = .74, GAP2 = .56, IDLE = new Set(['idle', undefined]);

export function initApart(ctx) {
  const L = [], side = new Map(); let ids = 0, T = 0, still = 0;
  const idOf = o => o._apId || (o._apId = ++ids);
  const shown = o => { for (let n = 0; o; o = o.parent) { if (!o.visible) return false; if (!o.parent) return n > 0; n++; } return false; };
  const blank = o => { const n = o.nud; if (n && (n.x || n.z)) { n.x = n.z = n.v = 0; } };

  function add(o, x, z, y, yaw, r, fix, pet, crowd, dt) {
    if (!isFinite(x) || !isFinite(z)) return;   // لسه ملوش مكان (أول لقطة في الخروجات): كان بيعطّل القاعدة على كل اللي حواليه (نسخة 176)
    let s = o._ap; if (!s) s = o._ap = { x, z, vx: 0, vz: 0 }; if (!o.nud || !isFinite(o.nud.x + o.nud.z)) o.nud = { x: 0, z: 0, v: 0 };
    const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz);
    if (d > .8 || dt <= 0) { s.vx = s.vz = 0; if (d > .8) blank(o); } else { const k = Math.min(1, dt * 12); s.vx += (dx / dt - s.vx) * k; s.vz += (dz / dt - s.vz) * k; }
    s.x = x; s.z = z;
    const v = Math.hypot(s.vx, s.vz);
    const e = !pet && !crowd && o.path && o.path.length ? o.path[o.path.length - 1] : null, ex = e && e.x !== undefined ? e.x : 1e6, ez = e ? e.y ?? e.z : 1e6;   // رايح فين
    L.push({ o, id: idOf(o), x, z, y, r, fix, pet, crowd, walk: !fix && v > .22, ex, ez, vx: s.vx, vz: s.vz, tx: 0, tz: 0, stuck: false, deep: false });
  }
  function collect(dt) {
    L.length = 0; const home = ctx.place() === 'home';
    eachBody(o => {
      if (o.apart) { const i = o.apart(); if (i) add(o, i.x, i.z, i.y || 0, i.yaw || 0, i.r, !!i.fix, true, false, dt); else blank(o); return; }   // قطة وكلب ونونة
      const c = o, p = c.root.position, fl = c.floorY || 0;
      if (!shown(c.root) || c === ctx.skip() || OFF.has(c.mode) || c.noApart || (!c.pose && p.y - fl > .28)) { blank(c); c._ap = null; return; }
      const sit = SIT.has(c.mode) || (c.pose && p.y - fl > .1);
      add(c, p.x, p.z, fl, c.yaw, c.apR || (sit ? .27 : RC), sit || !!c.apFix, false, false, dt);   // apFix: واقفة على شغل ثابت (دادة سعاد على المكواة أو بتصلّي)
    });
    if (!home) for (const cr of CROWDS) {
      if (!shown(cr.grp)) continue;
      for (const P of cr.people) { if (P.visible === false || P.q || P.noApart) { if (P.nud) blank(P); continue; } add(P, P.x, P.z, P.y || 0, P.yaw, RC, P.clip === 'sit', false, true, dt); }
    }
  }
  // مين يوسّع لمين: الماشي للواقف، الحيوان للناس، والناس الغريبة ليكم إنتوا
  function shares(a, b) {
    if (a.fix || a.stuck) return b.fix ? [0, 0] : [0, 1]; if (b.fix || b.stuck) return [1, 0];
    if (a.pet !== b.pet) return a.pet ? [1, 0] : [0, 1];
    if (a.crowd !== b.crowd) return a.crowd ? [1, 0] : [0, 1];
    if (a.walk !== b.walk) return a.walk ? [1, 0] : [0, 1];
    if (a.walk) return [.5, .5];
    if (!a.pet && !a.crowd && !a.fix && !b.fix) { const ia = IDLE.has(a.o.mode) && !a.o.pose, ib = IDLE.has(b.o.mode) && !b.o.pose; if (ia !== ib) return ia ? [1, 0] : [0, 1]; }   // اللي بيشتغل يفضل عند شغله
    const ra = ctx.rank(a.o), rb = ctx.rank(b.o); if (ra !== rb) return ra < rb ? [1, 0] : [0, 1];
    return a.id > b.id ? [1, 0] : [0, 1];
  }
  function clampFree(b) {
    if (!b.tx && !b.tz) return; const m = Math.hypot(b.tx, b.tz), M = b.ev ? 1.3 : .7; if (m > M) { b.tx *= M / m; b.tz *= M / m; }
    if (b.crowd) return;
    const g = ctx.grid();
    for (const k of [1, .75, .5, .25]) if (g.freeAt(b.x + b.tx * k, b.z + b.tz * k)) { if (k < 1) { b.tx *= k; b.tz *= k; b.stuck = true; } return; }
    b.tx = b.tz = 0; b.stuck = true;
  }
  function pass() {
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], X = a.x - b.x, Z = a.z - b.z; const far = a.walk || b.walk ? 2.4 : 1; if (X > far || X < -far || Z > far || Z < -far || (a.fix && b.fix)) continue;
      const key = a.id < b.id ? a.id * 65536 + b.id : b.id * 65536 + a.id;
      if (Math.abs(a.y - b.y) > .7 || (!a.crowd && !b.crowd && ctx.touch(a.o, b.o))) { side.delete(key); continue; }
      const R = a.r + b.r, qx = X + a.tx - b.tx, qz = Z + a.tz - b.tz, sg0 = a.id < b.id ? 1 : -1;
      const pn = [a.o.nud, b.o.nud], px = X + pn[0].x - pn[1].x, pz = Z + pn[0].z - pn[1].z, pd = Math.hypot(px, pz);   // الشكل اللي باين دلوقتي
      const rvx = a.vx - b.vx, rvz = a.vz - b.vz, rv = Math.hypot(rvx, rvz); let ux, uz, push = 0;
      const meet = (Math.abs(a.ex - b.x) < .7 && Math.abs(a.ez - b.z) < .7) || (Math.abs(b.ex - a.x) < .7 && Math.abs(b.ez - a.z) < .7) || (a.ex < 1e5 && Math.hypot(a.ex - b.ex, a.ez - b.ez) < .7 && Math.hypot(a.ex - a.x, a.ez - a.z) < 1.2);   // رايح يقف عنده: يقف من الناحية اللي جاي منها
      if ((a.walk || b.walk) && rv > .3 && !meet) {
        // معدّيين من جنب بعض: كل واحد بياخد جنب من قبل ما يوصل، ويفضل على نفس الجنب لحد ما يعدّي
        const hx = rvx / rv, hz = rvz / rv, al = Math.abs(X * hx + Z * hz), nx = hz, nz = -hx; let s = side.get(key);
        const lat = px * nx + pz * nz; if (!s || s.t < T - .6) { side.set(key, s = { s: Math.abs(lat) > .06 ? Math.sign(lat) * sg0 : 1, t: T }); } s.t = T;
        const go = X * hx + Z * hz < 0 ? .45 + rv * .42 : .75, near = al < .34 ? 1 : al > go ? 0 : 1 - (al - .34) / (go - .34), w = R * near * near * (3 - 2 * near), sg = s.s * sg0; push = w - (qx * nx + qz * nz) * sg;
        if (push > R * 1.05 && Math.abs(lat) > .3) { s.s = -s.s; continue; }   // الناحية التانية أقرب بكتير
        ux = nx * sg; uz = nz * sg;
      } else {
        let R1 = R; if (!a.walk && !b.walk && !a.pet && !b.pet && !(a.crowd && b.crowd) && !a.fix && !b.fix && a.r > .2 && b.r > .2) {
          const [sa] = shares(a, b), mv = sa ? a : b; if (mv.crowd || (IDLE.has(mv.o.mode) && !mv.o.pose)) R1 = !a.crowd && !b.crowd && ctx.rank(a.o) >= 2 && ctx.rank(b.o) >= 2 ? GAP2 : GAP;
        }
        const d = Math.hypot(qx, qz); if (d >= R1) continue;
        if (pd > .16) { ux = px / pd; uz = pz / pd; } else if (d > .05) { ux = qx / d; uz = qz / d; } else { const y = a.o.yaw || 0; ux = Math.cos(y) * sg0; uz = -Math.sin(y) * sg0; }
        const m = qx * ux + qz * uz; push = -m + Math.sqrt(Math.max(0, m * m - d * d + R1 * R1));
      }
      if (pd < R * .75) a.deep = b.deep = true;   // قرّبوا أوي: بيوسّعوا أسرع
      if (push <= .004) continue; const [sa, sb] = shares(a, b);
      a.tx += ux * push * sa; a.tz += uz * push * sa; b.tx -= ux * push * sb; b.tz -= uz * push * sb;
    }
    // ضلفة الباب زي أي جسم تاني: محدش يبقى جواها (نسخة 176)
    if (LV) for (const b of L) { if (b.fix || b.crowd) continue; const e = b.o.evt; if (e && e.x !== undefined && e.t > performance.now()) { b.tx = e.x; b.tz = e.z; b.ev = true; b.deep = true; } leafOut(b, b.x + b.tx, b.z + b.tz, (x, z) => { b.tx += x; b.tz += z; }); }
    for (const b of L) clampFree(b);
  }
  let LV = null;
  function leafOut(b, x, z, add) {
    for (const q of LV) {
      const X = x - q.x, Z = z - q.z; if (Z > 1.7 || Z < -1.7 || X > 1.7 || X < -1.7 || Math.abs(b.y) > .5) continue;
      const t = Math.max(0, Math.min(q.L, X * q.c + Z * q.n)), dx = X - q.c * t, dz = Z - q.n * t, d = Math.hypot(dx, dz), R = b.r + (b.pet ? .04 : .095); if (d >= R) continue;
      // الناحية اللي باين واقف فيها دلوقتي، عشان ميعدّيش من الناحية التانية
      const sx = b.x + b.o.nud.x - q.x, sz = b.z + b.o.nud.z - q.z, s = Math.sign(-q.n * sx + q.c * sz) || 1, nx = -q.n * s, nz = q.c * s, k = X * nx + Z * nz;
      if (t > 0 && t < q.L) add(nx * (R - k), nz * (R - k)); else if (d > .01) add(dx / d * (R - d), dz / d * (R - d));
    }
  }
  function update(dt) {
    T += dt; collect(dt); LV = ctx.leaves ? ctx.leaves() : null; if (!ctx.on()) { for (const b of L) blank(b.o); return; }
    if (side.size > 400) for (const [k, s] of side) if (s.t < T - 2) side.delete(k);
    for (let i = 0; i < 6; i++) pass();
    for (const b of L) {
      const k = 1 - Math.exp(-dt * (b.deep ? 20 : 10)), mx = (b.deep ? 3.6 : 2.1) * dt;
      const n = b.o.nud; let dx = (b.tx - n.x) * k, dz = (b.tz - n.z) * k; const d = Math.hypot(dx, dz); if (d > mx) { dx *= mx / d; dz *= mx / d; }
      n.x += dx; n.z += dz; n.v = dt > 0 ? Math.min(d, mx) / dt : 0; if (!b.tx && !b.tz && Math.abs(n.x) + Math.abs(n.z) < .004) n.x = n.z = n.v = 0;
    }
    // آخر حد: لو لسه قريبين أوي في نفس اللقطة، اللي بيوسّع بيقف مكانه لحد ما ياخد جنب، بدل ما يعدّي من جوه التاني
    const g = ctx.grid();
    for (let it = 0; it < 3; it++) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], X = a.x - b.x, Z = a.z - b.z; if (X > 1.4 || X < -1.4 || Z > 1.4 || Z < -1.4 || (a.fix && b.fix) || Math.abs(a.y - b.y) > .7) continue;
      const na = a.o.nud, nb = b.o.nud, m = (a.r + b.r) * .7; let x = X + na.x - nb.x, z = Z + na.z - nb.z, d = Math.hypot(x, z); if (d >= m || (!a.crowd && !b.crowd && ctx.touch(a.o, b.o))) continue;
      if (d < .02) { const y = a.o.yaw || 0; x = Math.cos(y); z = -Math.sin(y); d = 1; if (Math.hypot(x, z) < .5) x = 1; }
      a.stuck = b.stuck = false; let [sa, sb] = shares(a, b); const w = m - (d === 1 ? 0 : d);
      const put = (b, n, k) => { if (!k) return true; const nx = n.x + x / d * w * k, nz = n.z + z / d * w * k; if (Math.hypot(nx, nz) > .8 || (!b.crowd && !g.freeAt(b.x + nx, b.z + nz))) return false; n.x = nx; n.z = nz; return true; };
      if (!put(a, na, sa) && !b.fix) sb = 1; if (!put(b, nb, -sb) && !a.fix && sa < 1) put(a, na, 1);
    }
    if (LV) for (const b of L) { if (b.fix || b.crowd) continue; const n = b.o.nud; leafOut(b, b.x + n.x, b.z + n.z, (x, z) => { if (b.pet || g.freeAt(b.x + n.x + x, b.z + n.z + z)) { n.x += x; n.z += z; } }); }
    // أنا واقف مكاني وزحزحوني: ده بقى مكاني فعلًا (والتاني بيشوفني فيه)
    const me = ctx.me(), n = me && me.nud;
    if (n && Math.hypot(n.x, n.z) > .08 && ctx.free(me)) { if ((still += dt) > .4) { still = 0; me.root.position.x += n.x; me.root.position.z += n.z; me._ap = null; n.x = n.z = n.v = 0; ctx.commit(); } } else still = 0;
  }
  return { update, L, touch: ctx.touch, dbg: () => L.map(b => ({ n: b.o.name || (b.crowd ? 'crowd' : b.pet ? 'pet' : '?'), x: +b.x.toFixed(2), z: +b.z.toFixed(2), nx: +b.o.nud.x.toFixed(2), nz: +b.o.nud.z.toFixed(2), r: b.r, w: b.walk, f: b.fix, y: b.y, m: b.o.mode })) };
}
