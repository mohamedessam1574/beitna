// 🤵👰 يشيل حبيبته بجد (نسخة 200، طلب محمد): بيقف جنبها ويوطّي ويرفعها ويمشي بيها في البيت، وهي متعرفش تنزل بالمشي ولا بالدوس.
// عصايتها بترفّس، والدوس عليه بيخبطه بهزار. النزول: لما هو ينزّلها (أرض، سرير، كنبة)، أو تدوس «نزّلني» 3 ثواني، أو هو يخرج أو النت يقطع عنده.
// الحالة المشتركة couple/lift: {a الشايل، b المتشالة، hs، ax,az,ay مكانه، x,z مكانها، x0,z0,y0 وقفتها قبلها، t0، s ثواني يقدر يشيلها، dn النزول، sp اللفة، kk الرفسة، ht الخبطة}
import * as THREE from 'three';
import { liftPose, measure, HC, GAP, BACK, S01 } from './liftpose.js?v=203';

const PRE = .4, UPT = 2.05;                         // تلفّله، وبعدين التوطية والرفعة
const DN = { floor: 1.9, bed: 2.3, sofa: 2.3 }, TURN = .45, SPIN = 2.6;
const OKB = new Set(['idle', 'walk', 'hand', 'wave', 'laugh', 'dance', 'hug', 'slow', 'clap', 'hi5']);
const BLOCK = new Set(['hand', 'hug', 'slow', 'cuddle', 'lf', 'prank', 'pushed', 'feedme', 'cover', 'bdryp', 'bhair', 'bscrub', 'bjoin', 'btub', 'bbrush', 'psInvite']);
const clamp = THREE.MathUtils.clamp, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function initLift(ctx) {
  const { net, world, toast, sfx } = ctx;
  const now = () => net.now(), uid = () => net.uid || 'me', me = () => ctx.me(), vf = (g, m, f) => g === 'f' ? f : m;
  let L = null, asked = 0, askT = null, restT = -1e9, usedT = 0, seen = 0, land = null, hintT = 0;
  const S = { tw: 0, twT: 0, sw: [0, 0], sv: [0, 0], vx: 0, vz: 0, px: 0, pz: 0, look: 0, kick: 0, hit: 0, yaw: 0, breT: 0, warn: 0 };

  /* ---------- الحيطان والعفش العالي ---------- */
  const FENCE = [[-16, -11, 16, -11], [-16, -11, -16, 16.5], [16, -11, 16, 16.5], [-16, 16.5, -4.8, 16.5], [-3.2, 16.5, 16, 16.5]].map(([a, b, c, d]) => [a - .07, b - .07, c + .07, d + .07]);   // سور الجنينة
  let BX = [], bxT = 0; const _b = new THREE.Box3();
  function solids() {
    if (BX.length && performance.now() - bxT < 4000) return BX; bxT = performance.now(); BX = [];
    for (const w of world.walls) { _b.setFromObject(w.mesh); BX.push([_b.min.x, _b.min.z, _b.max.x, _b.max.z]); }
    // حتة حتة: ضهر السرير عالي بس السرير نفسه واطي وبتعدّي فوقه
    const add = o => { if (!o || !o.visible || !o.parent) return; o.traverse(m => { if (!m.isMesh || !m.visible) return; _b.setFromObject(m); if (_b.max.y > .86 && _b.min.y < 1.5 && _b.max.x - _b.min.x < 4 && _b.max.z - _b.min.z < 4) BX.push([_b.min.x, _b.min.z, _b.max.x, _b.max.z]); }); };
    for (const k in world.movables) { const e = world.movables[k]; if (!['rug', 'clothes'].includes(e.def && e.def.id)) add(e.obj); }
    BX.push(...FENCE); return BX;
  }
  let NR = null; const near = (x, z) => { NR = BX.filter(b => x > b[0] - 1.8 && x < b[2] + 1.8 && z > b[1] - 1.8 && z < b[3] + 1.8); };
  const hitAt = (x, z, r) => { let d = 0; for (const b of NR || BX) { const p = Math.min(x + r - b[0], b[2] - x + r, z + r - b[1], b[3] - z + r); if (p > d) d = p; } return d; };
  // جسمها وهي متشالة: الراس والركب والقدمين والضهر (ناحية الراس، قدام، نص القطر)
  const BODY = [[.38, .24, .16], [.27, .42, .15], [-.1, .42, .16], [-.46, .38, .13], [-.72, .36, .09]];
  // وهو لافف بيمشي على جنب سنة ناحية رجليها، فالاتنين مع بعض بيبقوا في نص الباب بالظبط
  const off = (yaw, tw) => { const o = -.2 * clamp(tw, -1, 1); return [Math.cos(yaw) * o, -Math.sin(yaw) * o]; };
  function bump(x, z, yaw, tw, hs) {
    if (tw) { const o = off(yaw, tw); x += o[0]; z += o[1]; }
    const a = yaw + tw, fx = Math.sin(a), fz = Math.cos(a), hx = -hs * fz, hz = hs * fx; let d = 0;
    for (const [h, f, r] of BODY) d += hitAt(x + fx * f + hx * h, z + fz * f + hz * h, r);
    return d;
  }
  // قد إيه يلف وسطه عشان رجليها تعدّي الأول من الباب
  const TW = [0, .25, .5, .75, 1, 1.15];
  function bestTw(x, z, yaw, hs) {
    solids(); near(x, z); let b = 0, bd = 1e9;
    for (const t of TW) for (const s of t ? [-1, 1] : [1]) { const w = s * hs * t, d = bump(x, z, yaw, w, hs) + t * .02 + (s > 0 && t ? .22 : 0); if (d < bd - .004) { bd = d; b = w; } }
    NR = null;
    return [b, bd];
  }

  // لفة واحدة تنفع لكل اللي جاي في الستين سنتي اللي قدام (على الطريق نفسه لو ماشي بطريق)، عشان يلف قبل الباب مش وهو فيه
  function planTw(a, moving, hs) {
    const P = a.root.position, S0 = [[P.x, P.z, a.yaw, 1.5]];
    if (moving) {
      let x = P.x, z = P.z, i = 0, yaw = a.targetYaw;
      for (let n = 0; n < 3; n++) {
        let r = .22;
        if (a.path.length) while (r > 0 && i < a.path.length) { const q = a.path[i], dx = q.x - x, dz = q.y - z, d = Math.hypot(dx, dz); if (d > .02) yaw = Math.atan2(dx, dz); if (d <= r) { x = q.x; z = q.y; r -= d; i++; } else { x += dx / d * r; z += dz / d * r; r = 0; } }
        else { x += Math.sin(yaw) * r; z += Math.cos(yaw) * r; }
        S0.push([x, z, yaw, 1]);
      }
    }
    solids(); near(P.x, P.z); let b = 0, bd = 1e9;
    for (const t of TW) for (const s of t ? [-1, 1] : [1]) { const w = s * hs * t; let d = t * .03 + (s > 0 && t ? .22 : 0) + Math.abs(w - S.twT) * .012; for (const [x, z, y, k] of S0) d += bump(x, z, y, w, hs) * k; if (d < bd - .004) { bd = d; b = w; } }
    NR = null; return b;
  }

  /* ---------- مين مع مين ---------- */
  const partner = () => ctx.partnerHere();
  const role = () => L ? (L.a === uid() ? 'a' : 'b') : null;
  function pair() {
    if (!L) return null; const p = partner(); if (!p) return null; const u = uid();
    if (L.a === u && L.b === p.uid) return [me(), p.char]; if (L.b === u && L.a === p.uid) return [p.char, me()]; return null;
  }
  net.on('couple/lift', v => {
    const u = uid();
    if (!v || (v.a !== u && v.b !== u)) { if (L && !(L.dn && now() - L.dn.t < 4000)) finish(null, true); return; }
    if (!L && now() - v.t0 > 6000) { net.set('couple/lift', null); return; }   // شيلة قديمة من قبل ما اللعبة تتقفل
    if (!L) begin(v); else if (v.t0 !== L.t0) { finish(null, true); begin(v); }
    if (!L) return;
    const od = L.dn, ok = L.kk, oh = L.ht, osp = L.sp; Object.assign(L, v); L.dn = v.dn || od || null; L.sp = v.sp || osp || null;
    if (v.dn && !od) onDown(); if (v.ht && v.ht !== oh && role() === 'a') sfx('cloth', { vol: .8 });
    if (v.sp && (!osp || v.sp.t !== osp.t)) { sfx('laugh', { g: 'f', at: me().pos }); }
  });

  /* ---------- البداية ---------- */
  const secs = () => { const h = ctx.hunger(uid()), t = clamp(ctx.tired(), 0, 1); return Math.round(150 * (h >= 55 ? 1 : h >= 30 ? .75 : .5) * (1 - .5 * t)); };
  const nameOf = p => p.data.name || 'حبيبتك';
  function mateActions(p) {
    if (L || ctx.myG() !== 'm' || p.data.g !== 'f' || p.char.pose || ctx.place() !== 'home') return [];
    return [{ id: 'lift', lft: 1, label: 'شيلها 💪❤️' }];
  }
  const myHands = () => { const s = ctx.state(), m = me(); return m.carry ? 'النونة في إيدك 👶' : s.hold ? 'في حاجة في إيدك، حطها الأول ✋' : null; };
  function start(tries = 0) {
    const p = partner(), m = me(); if (L || ctx.place() !== 'home') return;
    if (!p) return toast(net.offline ? 'محتاج حبيبتك تكون أونلاين 💔' : 'حبيبتك مش هنا دلوقتي 💔');
    if (ctx.cold()) return;
    const c = p.char, h = myHands(); if (h) return toast(h);
    if (p.data.hold || c.carry) return toast(`${nameOf(p)} شايلة حاجة في إيدها، استنى لما تحطها`);
    if (p.data.bath && p.data.bath.tw) return toast(`${nameOf(p)} لسه خارجة من الحمام، استنى لما تلبس`);
    if (c.pose || !OKB.has(c.mode)) return toast(`${nameOf(p)} لازم تكون واقفة الأول`);
    if (ctx.hunger(uid()) < 12) return toast('إنت ميت من الجوع، كُل الأول وبعدين شيلها 🍽️');
    const rest = 25 - (performance.now() - restT) / 1000; if (rest > 0) return toast(`خد نفسك شوية 😮‍💨 ${Math.ceil(rest)} ثانية`);
    const q = spotBy(c, m); if (!q) return toast('المكان ضيق هنا، روحوا مكان أوسع شوية');
    ctx.letGo();
    ctx.walkTo(q.ax, q.az, () => {
      const c2 = partner()?.char; if (!c2) return;
      if (Math.hypot(c2.pos.x - q.cx, c2.pos.z - q.cz) > .45 || c2.mode === 'walk') { if (tries < 2) start(tries + 1); else toast('مش عارف ألحقها، خليها تقف 😄'); return; }
      m.targetYaw = q.ay; asked = performance.now();
      net.event(p.uid, { type: 'lift', hs: q.hs, ax: q.ax, az: q.az, ay: +q.ay.toFixed(3), s: secs(), name: ctx.myName() });
      clearTimeout(askT); askT = setTimeout(() => { if (!L && asked) { asked = 0; toast('مردّتش، النسخة عندها قديمة أو النت بطيء. جرّب تاني'); } }, 5000);
    }, { lft: 1 });
  }
  // هيقف فين جنبها: أقرب ناحية فاضية، وهي بتلفّله لو محتاجة
  function spotBy(c, m) {
    solids(); const x = c.pos.x + c.nud.x, z = c.pos.z + c.nud.z, g = ctx.grid(); let best = null, bs = 1e9;
    for (const dy of [0, .5, -.5, 1, -1, 1.57, -1.57, 2.2, -2.2, 3.14]) for (const hs of [1, -1]) {
      const yb = c.yaw + dy, hx = -Math.sin(yb), hz = -Math.cos(yb), lx = -hs * hx, lz = -hs * hz, fx = -lz, fz = lx;   // F = L × فوق
      const ax = x - fx * GAP + hx * BACK, az = z - fz * GAP + hz * BACK, ay = Math.atan2(fx, fz);
      if (!g.freeAt(ax, az) || hitAt(ax, az, .2) > 0) continue;
      const s = Math.hypot(ax - m.pos.x, az - m.pos.z) + Math.abs(dy) * .35 + bestTw(ax, az, ay, hs)[1] * 3; if (s < bs) { bs = s; best = { ax, az, ay, hs, cx: c.pos.x, cz: c.pos.z }; }
    }
    return best;
  }
  const herSpot = (ax, az, ay, hs) => { const fx = Math.sin(ay), fz = Math.cos(ay), hx = -hs * fz, hz = hs * fx; return [ax + fx * GAP - hx * BACK, az + fz * GAP - hz * BACK]; };
  function asking(ev) {   // عندها: هو واقف جنبها وعايز يشيلها
    const m = me(), p = partner(); if (!p || p.uid !== ev.from) return;
    const h = m.carry ? 'شايلة النونة' : ctx.state().hold ? 'في إيدها حاجة' : m.pose || !OKB.has(m.mode) || ctx.busy() ? 'مشغولة دلوقتي' : null;
    if (h || L) { net.event(ev.from, { type: 'liftno', w: h || 'مشغولة دلوقتي', name: ctx.myName() }); return; }
    ctx.letGo(); ctx.cancelTimed(); m.clearPose(); m.path = []; m.onArrive = null; m.mode = 'idle'; m.tag.emo.textContent = '';
    ctx.publish({ act: null, obj: null, face: null, hand: null });
    const [x, z] = herSpot(ev.ax, ev.az, ev.ay, ev.hs);
    const v = { a: ev.from, b: uid(), hs: ev.hs, ax: ev.ax, az: ev.az, ay: ev.ay, x: +x.toFixed(3), z: +z.toFixed(3), x0: +m.pos.x.toFixed(3), z0: +m.pos.z.toFixed(3), y0: +m.yaw.toFixed(3), t0: now() + 120, s: ev.s || 120 };
    net.set('couple/lift', v);
  }
  function begin(v) {
    const p = partner(); if (!p || ctx.place() !== 'home') { net.set('couple/lift', null); return; }
    L = { ...v }; seen = 0; land = null; clearTimeout(askT); asked = 0; BX = []; solids();
    Object.assign(S, { tw: 0, twT: 0, sw: [0, 0], sv: [0, 0], look: 1, kick: 0, hit: 0, warn: 0, breT: 0, vx: 0, vz: 0, px: v.ax, pz: v.az });
    const [a, b] = pair() || []; if (!a) { L = null; return; }
    b.noApart = true; for (const c of [a, b]) { c.path = []; c.onArrive = null; if (c.nud) c.nud.x = c.nud.z = c.nud.v = 0; }
    S.sp0 = a.speed; a.speed = 1.2; a._lft = b._lft = 1; a.apR = .4; S.cs = [a, b]; ctx.cancelTimed(); ctx.hideMenus();
    sfx('cloth', { at: a.pos }); setTimeout(() => L && sfx('laugh', { g: 'f', at: a.pos }), 1500);
    if (role() === 'b') { btn.classList.remove('hide'); if (hintT++ < 3) setTimeout(() => L && toast('حرّكي الجويستيك ترفّسي 🦵 ودوسي عليه تضربيه بهزار 😄', 4200), 2300); }
    else { ctx.publish({ act: null, obj: null, face: null, hand: null }); setTimeout(() => { if (L && !L.dn) bar.classList.remove('hide'); }, (PRE + UPT) * 1000); }
    if (role() === 'a') ctx.mem(`lift_${ctx.today()}`, `${ctx.myName()} شال ${nameOf(p)} ولفّ بيها البيت 💪❤️`);
  }
  const T = () => (now() - L.t0) / 1000;
  const kissing = () => !!(ctx.kissing && ctx.kissing());
  const holding = () => !!L && !L.dn && T() > PRE + UPT;
  const used = () => L ? Math.max(0, T() - PRE - UPT) + (L.sp ? L.sp.n * 7 : 0) : 0, tired = () => L ? S01((used() / L.s - .55) / .45) : 0;

  /* ---------- النزول ---------- */
  function drop(kind, item, sp) {
    if (!L || L.dn) return; const pr = pair(); if (!pr) return finish(null); const a = pr[0]; solids();
    const D = { t: now() + 80, k: 'floor', by: uid() };
    if (kind === 'floor') {
      let best = null, bs = 1e9; const g = ctx.grid(), y0 = a.yaw;
      for (const dy of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) {
        const ay = y0 + dy, [x, z] = herSpot(a.pos.x, a.pos.z, ay, L.hs), s = Math.abs(dy) + (g.freeAt(x, z) ? 0 : 20) + hitAt(x, z, .22) * 30 + (roomSame(a.pos.x, a.pos.z, x, z) ? 0 : 20); if (s < bs) { bs = s; best = [ay, x, z]; }
      }
      if (bs > 15 && a === me()) { toast('مفيش مكان تنزل هنا، اتحرك شوية'); if (role() === 'a') return; }
      Object.assign(D, { ay: +best[0].toFixed(3), x: +best[1].toFixed(3), z: +best[2].toFixed(3) });
    } else { const it = world.items[kind], q = layAt(kind, it, L.hs); Object.assign(D, { k: kind, sp: q.sp, ay: +q.ay.toFixed(3), x: q.x, y: q.y, z: q.z }); }
    D.ax = +a.pos.x.toFixed(3); D.az = +a.pos.z.toFixed(3); L.dn = D; onDown();
    net.update('couple/lift', { dn: D });
  }
  const roomSame = (x0, z0, x1, z1) => { for (let i = 1; i <= 4; i++) if (hitAt(x0 + (x1 - x0) * i / 4, z0 + (z1 - z0) * i / 4, .02) > 0) return false; return true; };
  // السرير: راسها على المخدة. الكنبة: قاعدة بالعرض وبعدين بتتعدل
  function layAt(kind, it, hs) {
    const c = Math.cos(it.ry), s = Math.sin(it.ry), W = (x, z) => [it.x + x * c + z * s, it.z - x * s + z * c];
    if (kind === 'bed') {   // راسها ناحية ‎-z في السرير
      const sp = hs === 1 ? 1 : 0, sx = sp ? 1 : -1, [ax, az] = W(sx * 1.24, .02), [x, z] = W(sx * .66, .02); return { sp, ax, az, ay: it.ry - sx * Math.PI / 2, x: +x.toFixed(3), y: .73, z: +z.toFixed(3) };
    }
    const sp0 = it.spots[0], sp1 = it.spots[1], ry = sp0.ry, fx = Math.sin(ry), fz = Math.cos(ry), ay = ry + Math.PI, F = [Math.sin(ay), Math.cos(ay)], h = [-hs * F[1], hs * F[0]];
    const d = s => s.px * h[0] + s.pz * h[1], sp = d(sp1) > d(sp0) ? 1 : 0, P = it.spots[sp], x = P.px + fx * .2, z = P.pz + fz * .2;
    return { sp, ax: P.px + fx * .86, az: P.pz + fz * .86, ay, x: +x.toFixed(3), y: +(P.py + .2).toFixed(3), z: +z.toFixed(3) };
  }
  function goLay(kind) {
    const it = world.items[kind]; if (!it || !holding() || role() !== 'a') return; const q = layAt(kind, it, L.hs), g = ctx.grid();
    let [ax, az] = [q.ax, q.az]; if (!g.freeAt(ax, az)) { const f = g.nearestFree(ax, az, 1); if (!f || Math.hypot(f[0] - ax, f[1] - az) > .4) return toast('مش عارف أوصل للناحية دي وإنت شايلها'); [ax, az] = f; }
    walkBy(ax, az, () => { me().targetYaw = q.ay; drop(kind); });
  }
  // الطريق وهو شايلها: بيعدّي من نص الباب بالظبط، مش من زاويته
  const DOORS = [[-5, 0], [1, 0], [5.5, 0], [-4, 6]];
  function walkBy(x, z, then) {
    const m = me(), g = ctx.grid(), P = g.find(m.pos.x, m.pos.z, x, z); if (!P || !P.length) { toast('مش عارف أوصل هناك 🤷'); return false; }
    const out = [P[0]];
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i];
      for (const [dx, dz] of a[1] > b[1] ? [...DOORS].reverse() : DOORS) if ((a[1] - dz) * (b[1] - dz) < 0) { const x0 = a[0] + (b[0] - a[0]) * (dz - a[1]) / (b[1] - a[1]); if (Math.abs(x0 - dx) < .7) { const s = a[1] < dz ? 1 : -1; while (out.length > 1 && Math.abs(out[out.length - 1][1] - dz) < 1.1) out.pop(); for (const o of [-1.1, .95]) if (g.freeAt(dx, dz + o * s)) out.push([dx, dz + o * s]); } }
      if (!DOORS.some(([dx, dz]) => Math.abs(b[0] - dx) < .7 && Math.abs(b[1] - dz) < 1) || i === P.length - 1) out.push(b);
    }
    m.walk(out, then); ctx.publish({ path: out, act: null, obj: null, face: null }); return true;
  }
  function onDown() {
    bar.classList.add('hide'); btn.classList.add('hide'); hold(false); const pr = pair(); if (!pr) return; const a = pr[0];
    a.path = []; a.onArrive = null; if (a.mode === 'walk') a.mode = 'idle'; S.dx = a.pos.x; S.dz = a.pos.z; if (a === me()) restT = performance.now() - 25000 + Math.min(25, used() * .4) * 1000;
    sfx('cloth', { at: a.pos, vol: .7 });
  }
  // خلصت: d = وصلت فين، أو null لو اتقطعت فجأة
  function finish(d, remote) {
    if (!L) return; const l = L, r = role(), pr = pair(), m = me(); L = null; bar.classList.add('hide'); btn.classList.add('hide'); hold(false);
    const cs = pr || [r === 'a' ? m : null, r === 'b' ? m : null];
    for (const c of S.cs || []) { c._lft = 0; c.apR = 0; c.noApart = false; c._hold = 0; }
    if (cs[0]) { cs[0].speed = S.sp0 || 2.1; cs[0].blob.scale.setScalar(1); if (!d) cs[0]._blend = .45; }
    const b = cs[1]; if (b) { hair(b, 0, 0); gather(b, 0); S.gm = null; b.noApart = false; b._ap = null; b.path = []; b.pose = null; if (b.nud) b.nud.x = b.nud.z = 0; b.blob.visible = true; b.root.position.y = b.floorY || 0; b.body.position.set(0, 0, 0); b.body.rotation.set(0, 0, 0); }
    if (b && !d) {   // اتقطعت: تقف في أقرب مكان فاضي
      const g = ctx.grid(), [x, z] = herSpot(b.pos.x, b.pos.z, (cs[0] || b).yaw, l.hs), f = g.freeAt(x, z) ? [x, z] : g.nearestFree(b.pos.x, b.pos.z, 3) || [b.pos.x, b.pos.z];
      b.mode = 'idle'; b.place(f[0], f[1], b.yaw); b._blend = .6;
    } else if (b && d.k === 'floor') { b.mode = 'idle'; b.place(d.x, d.z, b.yaw); }
    else if (b) {
      const it = world.items[d.k], sp = it && it.spots[d.sp]; b.mode = 'idle'; if (sp) b.root.position.set(sp.ax, 0, sp.az); land = { c: b, t: performance.now() + 3500 };
      const kind = d.k === 'bed' ? 'lie' : 'sit'; if (sp) { b.setPose(kind, sp); landed(b); }
      if (b === m && sp) { ctx.publish({ act: kind, obj: d.k, sp: d.sp }); }
    }
    if (b === m && (!d || d.k === 'floor')) ctx.publish({ act: null, obj: null, face: null });
    if (r === 'a') { m.mode = 'idle'; ctx.publish({}); }
    if (!remote) { if (r === 'b' || !d) net.set('couple/lift', null); else setTimeout(() => net.tx('couple/lift', v => v && v.t0 === l.t0 ? null : v), 2500); }   // هي اللي بتقفلها، وهو بيتأكد بعدها
    if (d && r) ctx.reward({ love: 1, xp: 4 });
  }
  const landed = c => { if (c._ease || c._nap) { c._ease = null; c._nap = null; } c._blend = .9; };

  /* ---------- كل لقطة: قبل حركة الشخصيات ---------- */
  function pre(dt) {
    if (land) { const c = land.c; if (c._ease || c._nap) { c._ease = null; c._nap = null; } if (performance.now() > land.t) { land = null; } }
    if (!L) return; const pr = pair();
    if (!pr) { if ((seen += dt) > (T() < 3 ? 2.5 : .8)) { const g = role(); finish(null); if (g === 'b') toast('نزلتي على الأرض'); } return; } seen = 0;
    if (ctx.place() !== 'home' || !me().root.visible) return finish(null);
    const [a, b] = pr;
    if (b.pose) b.clearPose(); b.path = []; b.onArrive = null; b.mode = 'carried'; b.tag && (b.tag.emo.textContent = '');
    if (a.pose) a.clearPose(); if (!['idle', 'walk'].includes(a.mode)) a.mode = 'idle'; if (a.nud && !holding()) a.nud.x = a.nud.z = 0;
    if (!holding() && a.mode === 'walk') { a.path = []; a.mode = 'idle'; }
    if (role() === 'a' && !L.dn && used() > L.s && !kissing()) {   // مش هينزّلها في نص البوسة
      toast('إيدك تعبت، بتنزّلها براحة 😮‍💨'); L.s += 6; drop('floor'); }
    if (role() === 'a' && holding() && !S.warn && used() / L.s > .62) { S.warn = 1; toast('بدأت تتعب 😮‍💨 نزّلها قريب'); }
  }
  /* ---------- الفستان والعباية: ملمومين على رجليها طول ما هي متشالة ---------- */
  function gather(b, k) {
    if (!b.model) return; if (S.gm !== b.model || !S.gs) { S.gm = b.model; S.gs = null; }
    if (!S.gs) { S.gs = []; b.model.traverse(o => { const g = o.isSkinnedMesh && o.geometry, G = g && g.userData.gather; if (G && o.visible) { if (!g.userData.own) { const c = g.clone(); c.userData = { ...g.userData, own: 1, base: g.attributes.position.array.slice() }; o.geometry = c; } S.gs.push(o); } }); S.gk = -1; }
    if (Math.abs(k - S.gk) < .004 && !(k === 0 && S.gk) && !(k === 1 && S.gk < 1)) return; S.gk = k;
    for (const o of S.gs) { const g = o.geometry, G = g.userData.gather, B = g.userData.base, p = g.attributes.position; for (let i = 0; i < G.length; i++) p.array[i] = B[i] + (G[i] - B[i]) * k; p.needsUpdate = true; }
  }
  /* ---------- شعرها: بيتدلّى لتحت ويتهز مع حركته ---------- */
  const hv = new THREE.Vector3();
  function hair(b, k, dt) {
    if (!b.hairMats) return; const y = -.09 * k; if (!k) S.h = null; const h = S.h || (S.h = [0, 0, 0, 0]), e = Math.min(dt, .04);
    for (const i of [0, 1]) { h[i + 2] += (clamp(-(S.ac ? S.ac[i] : 0) * .32, -2.5, 2.5) - h[i] * 38 - h[i + 2] * 4) * e; h[i] = clamp(h[i] + h[i + 2] * e, -.13, .13); }
    const hb = k && b.model && b.model.getObjectByName('Bip01_Head'); if (hb) hb.getWorldPosition(hv);
    for (const m of b.hairMats) { const s = m.userData.sway; if (!s) continue; s.uHr.value.set(h[0] * k, y, h[1] * k); if (hb) s.uHh.value.copy(hv); }
  }
  /* ---------- بعد حركة الشخصيات: الشكل ---------- */
  function post(dt, t) {
    if (!L) return; const pr = pair(); if (!pr) return; const [a, b] = pr, hs = L.hs, s = T(), P = a.root.position;
    if (!a.rb || !b.rb || !a.model || !b.model) { b.root.position.copy(P); return; }
    /* قبل ما يوطّي: هي بتلفّله وهو بيبص لها */
    const ay = L.ay, yb = Math.atan2(hs * Math.cos(ay), -hs * Math.sin(ay));   // وشها عكس ناحية الراس
    if (s < PRE) {
      const k = S01(s / PRE); b.root.position.set(L.x0 + (L.x - L.x0) * k, 0, L.z0 + (L.z - L.z0) * k); b.yaw = b.targetYaw = L.y0 + wrap(yb - L.y0) * k; b.root.rotation.y = b.yaw;
      P.x += (L.ax - P.x) * k; P.z += (L.az - P.z) * k; a.targetYaw = ay; a.root.updateMatrixWorld(true); b.root.updateMatrixWorld(true); return;
    }
    const p = { hs, t: a.t, tw: 0, sw: S.sw, kick: 0, hit: 0, look: 1, tired: tired(), x: L.x, z: L.z, y: 0 };
    if (s < PRE + UPT) {
      const u = s - PRE, k = S01((u - .62) / 1.15);
      P.x = L.ax; P.z = L.az; a.yaw = a.targetYaw = ay; a.root.rotation.y = ay; S.yaw = ay;
      p.k = k; p.c = S01(u / .55) * (1 - S01((u - .8) / .95)); p.r = S01((u - .22) / .4); p.n = S01((u - 1.1) / .6); p.bob = u > 1.6 ? Math.sin((u - 1.6) / .45 * Math.PI) * -.012 : 0;
    } else if (L.dn) { if (!down(a, b, p)) return; }
    else hold1(a, b, p, dt);
    p.kiss = holding() && ctx.kiss ? ctx.kiss() : null; p.kw = p.kiss ? p.kiss.w() : 0; gather(b, S01((p.k - .05) / .55)); // أول ما تثبت في إيده بنقيس الجسمين (كل واحد في لقطة) والكفوف بتنزل عليهم بالراحة
    if (p.k === 1 && !L.dn && !(L.sp && S.spw)) { const key = [L.t0, a.modelName, b.modelName, a.look && a.look.outfit, b.look && b.look.outfit].join(); if (S.mk !== key) { S.mk = key; S.m1 = S.m2 = S.pk = null; S.mw = 0; S.mn = 0; } if (++S.mn > 3 && S.m2) S.mw = Math.min(1, S.mw + dt / .6); } else if (S.mw) S.mw = Math.max(0, S.mw - dt / .25);
    p.dt = dt; if (S.m2 && S.mw) { p.sk = [S.m1, S.m2]; p.pk = S.pk ||= {}; p.mw = S01(S.mw); } S.ac = null; if (p.acc) S.ac = p.acc; a._hold = b._hold = 1; try { liftPose(a, b, p); if (p.k === 1 && S.mn > 3 && !S.m2) { if (!S.m1) S.m1 = measure(a, false); else S.m2 = measure(b, true); } hair(b, clamp((p.k - .4) / .6, 0, 1) * (1 - (p.flat || 0)), dt); } catch (e) { if (!S.err) { S.err = 1; console.warn('lift', e); } }
  }
  function hold1(a, b, p, dt) {
    const P = a.root.position, yaw = a.yaw; let sp = 0;
    if (L.sp) { const u = (now() - L.sp.t) / 1000 / SPIN; if (u >= 0 && u < 1) { sp = Math.sin(Math.PI * clamp(u, 0, 1)); a.yaw = a.targetYaw = L.sp.y + S01(u) * Math.PI * 4 * -L.hs; a.root.rotation.y = a.yaw; a.mode = 'walk'; S.spw = 1; } else if (S.spw && u >= 1) { S.spw = 0; if (!a.path.length) a.mode = 'idle'; } }
    const dy = wrap(a.yaw - (S.yaw || a.yaw)); S.yaw = a.yaw;
    // الأبواب والأماكن الضيقة: بيبص لقدام شوية ويلف وسطه قبل ما يوصل
    const v = dt > 0 ? Math.hypot(P.x - S.px, P.z - S.pz) / dt : 0;
    S.twN = (S.twN || 0) - dt; if (S.twN <= 0) { S.twN = .06; S.twT = sp ? 0 : planTw(a, v > .25 || a.path.length > 0, L.hs); }
    near(P.x, P.z);
    if (!sp && Math.abs(dy) > 1e-4 && dt > 0) { const y0 = a.yaw - dy, b0 = bump(P.x, P.z, y0, S.tw, L.hs), b1 = bump(P.x, P.z, a.yaw, S.tw, L.hs); if (b1 > .02 && b1 > b0 + .002) { a.yaw = y0; a.root.rotation.y = y0; S.yaw = y0; } }   // اللفّة هتخبطها في الحيطة: بيمشي بجنبه لحد ما المكان يوسع
    { const d = S.twT - S.tw, s = clamp(d * Math.min(1, dt * 9), -dt * 3.6, dt * 3.6), b0 = bump(P.x, P.z, a.yaw, S.tw, L.hs); const tol = .006 + Math.max(0, b0 - bump(P.x, P.z, a.yaw, S.twT, L.hs)) * .8; let ok = 1; for (const f of [.02, .35, .7, 1]) if (bump(P.x, P.z, a.yaw, S.tw + d * f, L.hs) > b0 + tol) { ok = 0; break; } if (ok || Math.abs(d) < .02) S.tw += s; p.off = off(a.yaw, S.tw); }
    NR = null;   // متلفّش وراسها جنب الحيطة: تستنى لحد ما تعدّي
    p.tw = S.tw; S.lag = clamp(Math.abs(S.twT - S.tw) / .4, 0, 1) * .75; a.speed = 1.2 * (1 - S.lag) * (1 - .2 * tired());
    // رجليها بتتهز مع خطوته ولفّته
    const vx = dt > 0 ? (P.x - S.px) / dt : 0, vz = dt > 0 ? (P.z - S.pz) / dt : 0; if (v < 6) { const acx = clamp((vx - S.vx) / Math.max(dt, .008), -12, 12), acz = clamp((vz - S.vz) / Math.max(dt, .008), -12, 12); S.vx += (vx - S.vx) * Math.min(1, dt * 10); S.vz += (vz - S.vz) * Math.min(1, dt * 10);
      p.acc = [acx, acz + (a.mode === 'walk' ? Math.sin(a.t * 6.2) * 1.2 : 0)];
      const fx = Math.sin(a.yaw + p.tw), fz = Math.cos(a.yaw + p.tw), nx = L.hs * fz, nz = -L.hs * fx, om = dt > 0 ? dy / dt : 0;   // n: ناحية رجليها
      const f = [-(acx * nx + acz * nz) * .5 + om * om * .7, -(acx * fx + acz * fz) * .5 + om * -L.hs * .5];
      for (const i of [0, 1]) { S.sv[i] += (clamp(f[i], -14, 14) - S.sw[i] * 46 - S.sv[i] * 5.5) * Math.min(dt, .04); S.sw[i] = clamp(S.sw[i] + S.sv[i] * Math.min(dt, .04), -.35, i ? .35 : .75); } }
    S.px = P.x; S.pz = P.z;
    // بالجويستيك قدام باب: بيتظبط على نصه لوحده
    if (role() === 'a' && a.mode === 'walk' && !a.path.length && !sp && Math.abs(Math.cos(a.targetYaw)) > .75) for (const [dx, dz] of DOORS) if (Math.abs(P.z - dz) < .9 && Math.abs(P.x - dx) < .5) { const nx = P.x + clamp(dx - P.x, -dt * .5, dt * .5); if (ctx.grid().freeAt(nx, P.z)) S.px = P.x = nx; }
    const st = a.mode === 'walk' ? Math.sin(a.t * 6.2) * .03 : 0; p.sw = [S.sw[0] + st, S.sw[1] + st * .5];
    const n = now(); S.kick += ((n - (L.kk || 0) < 900 ? 1 : 0) - S.kick) * Math.min(1, dt * 6); S.hit += ((n - (L.ht || 0) < 1100 ? 1 : 0) - S.hit) * Math.min(1, dt * 8);
    p.kick = S.kick > .02 ? S.kick : 0; p.hit = S.hit > .02 ? S.hit : 0;
    const lk = a.mode === 'walk' ? (Math.sin(a.t * .7) > .55 ? .9 : .12) : Math.sin(a.t * .45) > -.5 ? 1 : .3; S.look += ((p.kick || p.hit ? 1 : lk) - S.look) * Math.min(1, dt * 3); p.look = S.look;
    p.k = 1; p.c = 0; p.r = 1; p.n = 1; p.x = P.x; p.z = P.z; p.bob = a.mode === 'walk' ? Math.sin(a.t * 12.4) * .006 : 0;
    if (p.tired > .15 && (S.breT -= dt) <= 0) { S.breT = 2.4 - p.tired * 1.2; sfx('sigh', { g: 'm', at: P, vol: .25 + p.tired * .35 }); }
  }
  function down(a, b, p) {
    const D = L.dn, u = (now() - D.t) / 1000, P = a.root.position, e = S01(u / TURN), Tt = DN[D.k];
    P.x = S.dx + (D.ax - S.dx) * e; P.z = S.dz + (D.az - S.dz) * e; S.yaw = S.yaw ?? a.yaw; if (S.dy0 === undefined || S.dT !== D.t) { S.dT = D.t; S.dy0 = a.yaw; S.dtw = S.tw; }
    a.yaw = a.targetYaw = S.dy0 + wrap(D.ay - S.dy0) * e; a.root.rotation.y = a.yaw; p.tw = S.dtw * (1 - e); p.off = off(a.yaw, p.tw); p.sw = [S.sw[0] *= .9, S.sw[1] *= .9];
    p.x = P.x; p.z = P.z; p.n = 1; p.r = 1; p.c = 0; p.k = 1;
    const v = u - TURN * .7;
    if (D.k === 'floor') {
      const k = 1 - S01(v / 1.05); p.k = k; p.c = S01((v - .1) / .6) * (1 - S01((v - 1.05) / .5)); p.r = 1 - S01((v - .95) / .35); p.n = 1 - S01((v - .35) / .5); p.x = D.x; p.z = D.z; p.look = 1 - S01((v - 1) / .4);
      if (v > 1.62) { finish(D); return false; }
    } else {
      const bed = D.k === 'bed', q = S01(v / 1.05); p.dn = q * (1 - S01((v - 1.3) / .5)) ; p.lay = new THREE.Vector3(D.x, D.y, D.z); p.layK = q; p.flat = q; p.recT = bed ? 1.5 : .5; p.bend = bed ? .85 : .75; p.c = .42 * p.dn; p.r = 1 - S01((v - 1.05) / .35); p.n = 1 - S01((v - .72) / .45);
      if (v > 1.85) { finish(D); return false; }
    }
    return true;
  }
  /* ---------- اللمس والعصاية ---------- */
  // العصاية: null = كمّل عادي. عندها بترفّس، وعنده بيمشي أبطأ
  function joy(mag) {
    if (!L) return null;
    if (kissing()) return 0;
    if (role() === 'b') { if (mag && holding() && now() - (L.kk || 0) > 600) { L.kk = now(); net.update('couple/lift', { kk: L.kk }); if (Math.random() < .3) sfx('laugh', { g: 'f', at: me().pos }); } return 0; }
    if (!holding() || (L.sp && now() - L.sp.t < SPIN * 1000)) return 0;
    return .5 * (1 - .25 * tired()) * (1 - (S.lag || 0));
  }
  // خطوة وهو شايلها: لازم يكون في لفة وسط تعدّيها من غير ما تخبط، والخروج من الزنقة مسموح دايمًا
  function free(x, z, dx, dz) {
    if (!L || role() !== 'a' || (Math.abs(dx) < .1 && Math.abs(dz) < .1)) return true; const m = me(), yaw = Math.atan2(dx, dz); solids();
    const c = bump(x, z, m.yaw, S.tw, L.hs); if (c > .02 && c > bump(m.pos.x, m.pos.z, m.yaw, S.tw, L.hs) + .001) return false;   // بشكلها دلوقتي هتخبط: يستنى لما يلف الأول
    const d = bestTw(x, z, yaw, L.hs)[1]; if (d < .05) return true;
    return d <= bestTw(m.pos.x, m.pos.z, yaw, L.hs)[1] + .002;
  }
  function tap(id, x, y) {
    if (!holding() || kissing()) return;
    if (role() === 'b') { if (id === 'mate') { L.ht = now(); net.update('couple/lift', { ht: L.ht }); sfx('cloth', { vol: .8 }); } return; }
    if (id === 'bed') return ctx.showMenu({ id: 'lift', name: 'السرير 🛏️', actions: [{ id: 'l', label: 'نزّلها على السرير', run: () => goLay('bed') }] }, x, y);
    if (id === 'sofa') return ctx.showMenu({ id: 'lift', name: 'الكنبة 🛋️', actions: [{ id: 'l', label: 'نزّلها على الكنبة', run: () => goLay('sofa') }] }, x, y);
    if (id === 'mate') return ctx.showMenu({ id: 'lift', name: nameOf(partner()), actions: [{ id: 'l', label: 'نزّلها 👇', run: () => drop('floor') }, { id: 's', label: 'لف بيها 🌀', run: spin }, ...(ctx.askKiss ? [{ id: 'k', label: 'بوسها 💋', run: ctx.askKiss }] : [])] }, x, y);
  }
  function spin() {
    if (!holding() || role() !== 'a') return; const m = me(); solids(); if (L.sp && now() - L.sp.t < SPIN * 1000 + 400) return;
    if (hitAt(m.pos.x, m.pos.z, .84) > 0) return toast('المكان ضيق للّفة، روح مكان أوسع');
    m.path = []; m.onArrive = null; if (m.mode === 'walk') m.mode = 'idle'; const v = { t: now() + 60, y: +m.yaw.toFixed(3), n: ((L.sp && L.sp.n) || 0) + 1 };
    L.sp = v; sfx('laugh', { g: 'f', at: m.pos }); net.update('couple/lift', { sp: v });
  }
  function onEvent(ev) {
    if (ev.type === 'lift') { asking(ev); return true; }
    if (ev.type === 'liftno') { asked = 0; clearTimeout(askT); toast(`${ev.name || 'حبيبتك'} ${ev.w}`); return true; }
    return !!L && BLOCK.has(ev.type);
  }

  /* ---------- الأزرار: شريط صغير عنده، وزرار واحد على الجنب عندها ---------- */
  const bar = document.createElement('div'); bar.className = 'holdbar liftbar hide'; document.body.appendChild(bar); let barS = '';
  bar.addEventListener('click', e => { const b = e.target.closest('button[data-l]'); if (!b) return; sfx('click'); const k = b.dataset.l; if (k === 'down') drop('floor'); else if (k === 'spin') spin(); else if (k === 'kiss') ctx.askKiss && ctx.askKiss(); else goLay(k); });
  function drawBar() {
    if (!L || role() !== 'a' || !holding()) return; const m = me(), near = ['bed', 'sofa'].map(k => { const i = world.items[k]; return i ? [Math.hypot(i.x - m.pos.x, i.z - m.pos.z), k] : [99, k]; }).sort((a, b) => a[0] - b[0])[0], n = near[0] < 2.9 ? near[1] : '';
    if (barS === n + 'x') return; barS = n + 'x';
    bar.innerHTML = `<div><button data-l="down">نزّلها 👇</button>${n ? `<button data-l="${n}">${n === 'bed' ? 'على السرير 🛏️' : 'على الكنبة 🛋️'}</button>` : ''}<button data-l="spin">لف بيها 🌀</button><button data-l="kiss" aria-label="بوسها">💋</button></div>`;
  }
  setInterval(drawBar, 300);
  const btn = document.createElement('button'); btn.className = 'liftbtn hide'; btn.setAttribute('aria-label', 'نزّلني'); btn.innerHTML = '<i></i><span>نزّلني</span>'; document.body.appendChild(btn);
  let hT = 0, hRaf = 0;
  function hold(on) {
    clearInterval(hRaf); btn.classList.toggle('on', on); btn.style.setProperty('--p', 0); if (!on) return; hT = performance.now();
    hRaf = setInterval(() => { const k = Math.min(1, (performance.now() - hT) / 3000); btn.style.setProperty('--p', k); if (k >= 1) { hold(false); if (L && role() === 'b') { try { navigator.vibrate && navigator.vibrate(20); } catch { } drop('floor'); } } }, 50);
  }
  btn.addEventListener('pointerdown', e => { e.preventDefault(); if (!L || role() !== 'b') return; try { btn.setPointerCapture(e.pointerId); } catch { } hold(true); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(n, () => { if (btn.classList.contains('on')) { const s = performance.now() - hT; hold(false); if (s < 600) toast('دوسي مطوّل 3 ثواني عشان تنزلي'); } });
  btn.addEventListener('contextmenu', e => e.preventDefault());

  return {
    get on() { return !!L; }, can: () => ctx.myG() === 'm' && ctx.place() === 'home' && partner()?.data.g === 'f', get role() { return role(); }, get hold() { return holding() && !(L.sp && now() - L.sp.t < SPIN * 1000 + 200); }, get hs() { return L ? L.hs : 1; }, pair: () => pair(), stop() { const m = me(); if (role() === 'a') { m.path = []; m.onArrive = null; if (m.mode === 'walk') m.mode = 'idle'; ctx.publish({}); } }, act: () => start(), mateActions, onEvent, pre, post, joy, free, tap, abort: () => L && finish(null),
    ok: extra => !L || !!(extra && extra.lft && role() === 'a'), pairOf: c => !!L && (pair() || []).includes(c), dbg: () => ({ L, S, used: used(), tired: tired(), holding: holding() }), _t: { HC, walkBy, drop, goLay, spin, begin, bestTw, bump, solids, hitAt, layAt, start },
  };
}
