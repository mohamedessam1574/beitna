// 🤒 الطاقة والمرض (نسخة 156): السهر بيبان تحت العين وفي المشي والتتاوب، والنوم بيرجّعك.
// البرد بييجي من سبب: مطر من غير ما تدخل تنشف، شعر مبلول برّه، أو قلة أكل. بيبان بكحة وعطس ومناخير حمرا.
// العلاج في البيت: ترمومتر ودوا من درج الصيدلية، شوربة، نوم وغطا، والتاني يقدر يعمل كل ده. لو زاد الدكتور بييجي.
// كل المرض خفيف وبيخف دايمًا، والشخصية بترتاح وانتو برّه اللعبة. الحسابات في sim.js.
import * as THREE from 'three';
import { face } from './face.js?v=202';
import { initVisitor, inHand } from './visitor.js?v=202';
import { stepHealth, careFor, newHealth, tiredOf, tempOf, hash, cairo, clamp, ILL, CARE, MED_GAP, NEIGHBOR } from './sim.js?v=202';

const FEE = 60, DOC = 'د. سامح';
const MINE = new Set(['thermo', 'med']);
const FREE = new Set(['idle', 'walk', 'hand']), SEAT = new Set(['sit', 'watch', 'ride', 'dine', 'toilet']), LYING = new Set(['sleep', 'nap', 'lie']);
const wait = ms => new Promise(r => setTimeout(r, ms));
const V3 = () => new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

export function initHealth(ctx) {
  const { net, scene, world, toast, sfx, notes } = ctx;
  const uid = () => net.uid || 'me', now = () => net.now(), me = () => ctx.me(), st = () => ctx.state();
  const vf = (g, m, f) => g === 'f' ? f : m, pron = g => g === 'f' ? 'ها' : 'ه';
  let H = {}, mine = null, doc = null, loaded = false, dirtyT = 0, tickT = 0, saved = '', flow = 0, warned = {}, drinks = {}, bigT = 0;
  net.on('daily/h', v => {
    H = v || {}; const r = H[uid()];
    if (!mine) { mine = r && r.t ? r : newHealth(now()); loaded = true; }
  });
  net.on('daily/doc', v => { doc = v || null; });
  const ofU = u => u === uid() ? mine : H[u] || null;
  const illOf = u => { const h = ofU(u); return h && h.ill && h.ill.sv > 0 ? h.ill : null; };
  const clean = o => JSON.parse(JSON.stringify(o));
  function save(force) {
    if (!mine) return;
    const r = clean({ ...mine, e: +mine.e.toFixed(1), d: +mine.d.toFixed(1), ch: Math.round(mine.ch), wk: Math.round(mine.wk), ex: Math.round(mine.ex) }); if (r.ill) r.ill.sv = +r.ill.sv.toFixed(1);
    const s = JSON.stringify([Math.round(r.e / 4), Math.round(r.d / 6), r.ill ? [r.ill.k, Math.round(r.ill.sv / 5), r.ill.m, r.ill.dr] : 0]);
    if (!force && s === saved) return;
    saved = s; dirtyT = 60; net.set('daily/h/' + uid(), r);
  }
  addEventListener('pagehide', () => save(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) save(true); });

  /* ================= الحساب (كل موبايل بيحسب لصاحبه) ================= */
  const outside = c => ctx.place() === 'home' && !ctx.inside(c.pos.x, c.pos.z);
  function tick(sec) {
    if (!mine || !ctx.inGame()) return;
    const t = now(), gap = t - (mine.t || t), m = me(); if (!m) return;
    const had = mine.ill && mine.ill.k;
    if (gap > 150e3 || gap < 0) {   // كنا برّه اللعبة: راحة
      if (gap < 0) { mine.t = t; return; }
      mine = stepHealth(mine, { ms: gap, now: t, on: false, work: false }); save(true); return;
    }
    const wx = ctx.weather() || { lv: 0 }, out = outside(m), wetHair = !!(st().bath && st().bath.wh > t);
    let wet = 0, umb = FREE.has(m.mode) && !m.carry;
    if (out && ctx.raining()) wet = umb ? [0, 0, 5, 14][wx.lv] || 0 : [0, 6, 22, 40][wx.lv] || 0;
    if (wetHair && (out || ctx.acOn())) wet += 9;
    const h = cairo(t).h, atWork = ctx.atWork();
    mine = stepHealth(mine, { ms: gap, now: t, on: !atWork, work: atWork, bed: m.mode === 'sleep', nap: m.mode === 'nap' || m._doze, seated: SEAT.has(m.mode), night: h < 5, hunger: ctx.hunger(), wet });
    if (mine.ch > 55 && !warned.ch && !mine.ill) { warned.ch = 1; sneeze(m); toast(ctx.raining() && out ? '🤧 هدومك اتبلّت من المطر، ادخل جوه وخد دش دافي قبل ما تبرد' : '🤧 شعرك لسه مبلول والجو برد، نشّفه أو ادخل جوه', 4500); }
    if (mine.ch < 20) warned.ch = 0;
    if (mine.wk > 13 && !warned.wk && !mine.ill) { warned.wk = 1; toast('😵 بقالك كتير من غير أكل، كده مناعتك هتقع', 3500); }
    if (mine.wk < 3) warned.wk = 0;
    if (mine.ill && !had) { save(true); fellIll(); }
    if (had && !mine.ill) { save(true); healed(); }
    const T = tiredOf(mine);
    if (T > .55 && !warned.t && !mine.ill) { warned.t = 1; toast(h < 5 || mine.d > 40 ? '🥱 سهرت كتير، السرير بينادي عليك' : '🥱 تعبت، خد غفوة على الكنبة أو نام شوية', 3500); }
    if (T < .2) warned.t = 0;
  }
  const WHY = {
    rain: g => vf(g, 'اتبليت ومنشّفتش', 'اتبليتي ومنشّفتيش'), food: g => vf(g, 'بقالك كتير مبتاكلش', 'بقالك كتير مبتاكليش'), late: g => vf(g, 'سهرت لحد ما وقعت', 'سهرتي لحد ما وقعتي'), old: () => 'من أكل بايت',
  };
  function fellIll() {
    const i = mine.ill, g = ctx.myG();
    toast(`${ILL[i.k].ic} عندك ${ILL[i.k].n}: ${WHY[i.w] ? WHY[i.w](g) : ''}`, 4500);
    const p = ctx.partnerHere(); if (p) net.event(p.uid, { type: 'dl', k: 'ill', i: i.k, w: i.w, name: ctx.myName(), g });
    if (i.k === 'cold') setTimeout(() => sneeze(me()), 900);
  }
  function healed() { toast('😊 خفّيت الحمد لله، بقيت كويس', 3500); gest(me(), 'stretch', 2); const p = ctx.partnerHere(); if (p) net.event(p.uid, { type: 'dl', k: 'ok', name: ctx.myName(), g: ctx.myG() }); }
  // حاجة عملت فرق: دوا، شوربة، دفا، غطا، دكتور
  function care(k, by) {
    if (!mine || !mine.ill) return false;
    const was = mine.ill.k, n = careFor(mine, k, now()); if (n === mine) return false;
    mine = n; save(true); if (by) mine.by = by;
    if (!mine.ill) healed(); else if (k !== 'temp') gest(me(), 'better', 1.2);
    return was;
  }
  function spoiled() { if (!mine || mine.ill || now() < (mine.im || 0)) return; mine = { ...mine, ill: { k: 'tummy', sv: 32, t0: now(), w: 'old' } }; save(true); fellIll(); }
  function ate(d, o = {}) {
    if (o.old) return setTimeout(spoiled, 6000);
    if (!mine || !mine.ill) return;
    if (d === 'soup') { if (care('soup', o.by)) toast(o.by ? `🍲 شوربة ${o.by} دفّتك وفرقت معاك` : '🍲 الشوربة دفّتك وفرقت معاك', 3000); }
    else if (d !== 'popcorn') care('meal', o.by);
  }
  function drank(k, by) {
    if (!mine) return;
    if (k === 'coffee') { const L = (drinks.c || []).filter(t => now() - t < 3 * 3600e3); if (L.length < 2) { mine.e = clamp(mine.e + 14); L.push(now()); toast('☕ القهوة فوّقتك شوية', 2000); } else toast('☕ كفاية قهوة، انت محتاج نوم', 2500); drinks.c = L; save(); }
    if (k === 'tea') care('warm', by);
  }

  /* ================= الشكل: درج الصيدلية والترمومتر والدوا ================= */
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });
  const W = mat('#f4f4f1', { roughness: .35 }), GR = mat('#2f9e5b'), DK = mat('#3a3d42'), AM = mat('#8a4a16', { transparent: true, opacity: .88, roughness: .15 }), LB = mat('#fbfaf5'), ST = mat('#c9ccd0', { metalness: .85, roughness: .25 });
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  const cyl = (a, b, h, m, x = 0, y = 0, z = 0, n = 14) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n), m); o.position.set(x, y, z); return o; };
  const shad = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
  let drawer = null, drawK = 0, drawWant = 0;
  function build() {
    if (world.items.medbox) return;
    const g = new THREE.Group();
    g.add(box(.62, .74, .34, W, 0, .43, 0), box(.66, .03, .38, mat('#b98a5b'), 0, .815, 0), box(.56, .05, .28, DK, 0, .035, -.02));
    for (const y of [.2, .43]) g.add(box(.54, .2, .012, mat('#ecebe6'), 0, y, .174), box(.12, .018, .02, ST, 0, y + .05, .186));
    drawer = new THREE.Group(); drawer.userData.dyn = drawer.userData.mv = true;
    drawer.add(box(.54, .18, .014, mat('#ecebe6'), 0, .655, .175), box(.12, .018, .02, ST, 0, .69, .188), box(.15, .045, .004, GR, 0, .635, .184), box(.045, .15, .004, GR, 0, .635, .1845), box(.5, .012, .26, W, 0, .58, .04), box(.012, .12, .26, W, -.25, .63, .04), box(.012, .12, .26, W, .25, .63, .04));
    const b1 = cyl(.026, .026, .09, AM, -.14, .635, .05), c1 = cyl(.018, .018, .025, W, -.14, .69, .05), b2 = box(.1, .03, .06, LB, .03, .6, .06), b3 = box(.09, .035, .05, mat('#e0635d'), .15, .603, .03); drawer.add(b1, c1, b2, b3);
    g.add(drawer);
    // علبة إسعافات فوق
    g.add(box(.26, .16, .17, W, -.12, .91, -.03), box(.1, .03, .004, mat('#d8362f'), -.12, .91, .057), box(.03, .1, .004, mat('#d8362f'), -.12, .91, .0575), cyl(.05, .04, .075, mat('#7fb7d6'), .17, .868, .02), box(.09, .01, .12, LB, .17, .835, -.05));
    shad(g);
    const pre = world.keyPrefix; world.keyPrefix = 'dl_med_';
    world.add(g, 2.42, .42, 0, [.62, .4], { id: 'medbox', name: 'درج الصيدلية 💊', actions: [], spots: [{ ax: 0, az: .62 }] });
    world.keyPrefix = pre;
  }
  const thermoG = () => { const g = new THREE.Group(); const b = cyl(.006, .006, .12, W); b.position.y = 0; const h = box(.018, .055, .012, W, 0, .07, 0), s = box(.012, .024, .002, mat('#9fd3b4', { emissive: '#3f7f5b', emissiveIntensity: .5 }), 0, .075, .0065), t = cyl(.004, .003, .02, ST, 0, -.058, 0); g.add(b, h, s, t); return shad(g); };
  const bottleG = () => { const g = new THREE.Group(); g.add(cyl(.03, .03, .1, AM), cyl(.012, .018, .025, AM, 0, .062, 0), cyl(.016, .016, .022, W, 0, .082, 0), cyl(.0308, .0308, .05, LB, 0, -.008, 0)); const c = box(.028, .008, .002, GR, 0, -.006, .0315), c2 = box(.008, .028, .002, GR, 0, -.006, .0316); g.add(c, c2); return shad(g); };
  const spoonG = () => { const g = new THREE.Group(); g.add(box(.009, .004, .11, ST, 0, 0, .05)); const b = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 6), ST); b.scale.set(1, .35, 1.3); b.position.z = .115; g.add(b); const l = new THREE.Mesh(new THREE.SphereGeometry(.014, 8, 5), AM); l.scale.set(1, .3, 1.2); l.position.set(0, .004, .115); g.add(l); g.userData.liq = l; return shad(g); };
  const tissueG = () => { const geo = new THREE.PlaneGeometry(.13, .12, 5, 5), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 60 + p.getY(i) * 30) * .012); geo.computeVertexNormals(); return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 1 })); };
  const props = new Map();
  function prop(c, k, make) { let P = props.get(c); if (!P) props.set(c, P = {}); let o = P[k]; if (!o) { o = P[k] = make(); scene.add(o); } o.userData.on = 1; o.visible = true; return o; }
  function propsEnd(live) { for (const [c, P] of props) { const dead = !live.has(c); for (const k in P) { const o = P[k]; if (dead) { scene.remove(o); continue; } if (!o.userData.on) o.visible = false; o.userData.on = 0; } if (dead) props.delete(c); } }

  /* ================= حركات التعب والمرض ================= */
  const G = new WeakMap();   // شخصية -> الحركة الشغالة
  function gest(c, k, dur) { if (c) G.set(c, { k, t: 0, dur }); }
  function sneeze(c) { gest(c, 'sneeze', 1.7); }
  const bone = (c, n) => { if (c._dbM !== c.model) { c._dbM = c.model; c._db = {}; } return c._db[n] !== undefined ? c._db[n] : (c._db[n] = c.model.getObjectByName('Bip01_' + n) || null); };
  const at = (c, n, o) => { const b = bone(c, n); return b ? b.getWorldPosition(o) : o.set(c.pos.x, 1.5, c.pos.z); };
  const _f = V3(), _l = V3(), _p = V3(), _q = V3(), _s = V3(), _n = V3(), _m = V3();
  const frame = c => { _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); };
  const pole = (sd, up = -.6) => V3().copy(_l).multiplyScalar(sd === 'L' ? .75 : -.75).addScaledVector(_f, -.2).addScaledVector(UP, up).normalize();
  // قاعد: الإيدين مرتاحة على رجله فهي فاضية، إلا لو ماسك حاجة أو الريموت
  const busyArm = (c, s) => { if (c.carry || c.holdBoth) return true; if (SEAT.has(c.mode)) { const h = holdOf(c); return !!h || !!c.typing || c.mode === 'dine' || (s === 'R' && c.mode === 'watch'); } return !!(c._ikd && c._ikd[s]); };
  const ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  // إيد قدام البُق أو العين: من مكانها الطبيعي لحد الهدف وترجع
  function handTo(c, sd, P, e, grip, fing, palm) {
    const h = at(c, (sd === 'L' ? 'L' : 'R') + '_Hand', _s); if (e < .02) return;
    const T = V3().copy(h).lerp(P, e), sg = sd === 'L' ? -1 : 1;
    c.grab(sd, T, fing || V3().copy(_l).multiplyScalar(sg * .8).addScaledVector(UP, .75), palm || V3().copy(_f).negate().addScaledVector(_l, sg * .15), pole(sd), grip);
  }
  // بترجّع تعبيرات الوش وقت الحركة
  function play(c, dt, X) {
    let g = G.get(c); if (!g) return null;
    g.t += dt; if (g.t >= g.dur) { G.delete(c); return null; }
    const k = g.t / g.dur, e = ease(Math.min(g.t / .32, (g.dur - g.t) / .32)), lying = LYING.has(c.mode), out = {};
    const okBody = !lying && c.lean && (FREE.has(c.mode) || SEAT.has(c.mode));
    const sd = SEAT.has(c.mode) && !busyArm(c, 'L') ? 'L' : !busyArm(c, 'R') ? 'R' : !busyArm(c, 'L') ? 'L' : null, arm = okBody && sd;
    frame(c); c.root.updateMatrixWorld(true);
    if (g.k === 'cough') {
      const j = Math.max(0, Math.sin(g.t * 13)) * (g.t > .25 && g.t < 1.15 ? 1 : 0);
      if (!g.s && g.t > .25) { g.s = 1; sfx('cough', { at: { x: c.pos.x, z: c.pos.z }, g: c.g, vol: X.mine ? .9 : .7 }); }
      if (okBody) { c.lean('Bip01_Spine1', _f, .06 * e + .09 * j); c.lean('Bip01_Head', _f, .16 * e + .1 * j); }
      if (arm) { at(c, 'MUpperLip', _p).addScaledVector(_f, .045).addScaledVector(UP, -.02); handTo(c, sd, _p, e, .95); }
      out.shut = j > .3; out.jaw = .28 * e; out.sad = .4 * e;
    } else if (g.k === 'sneeze') {
      const b = g.t < .75 ? ease(g.t / .7) : 0, f = g.t >= .75 ? Math.max(0, 1 - (g.t - .75) / .6) : 0;
      if (!g.s) { g.s = 1; sfx('sneeze', { at: { x: c.pos.x, z: c.pos.z }, g: c.g, vol: X.mine ? .9 : .7 }); }
      if (okBody) { c.lean('Bip01_Spine1', _f, -.1 * b + .26 * f); c.lean('Bip01_Head', _f, -.3 * b + .34 * f); }
      if (arm) { at(c, 'MNose', _p).addScaledVector(_f, .06).addScaledVector(UP, -.075); handTo(c, sd, _p, ease(Math.min((g.t - .15) / .5, (g.dur - g.t) / .35)), .55); const ti = prop(c, 'tissue', tissueG); if (c.palm(sd, ti.position)) { ti.position.addScaledVector(_f, -.012).addScaledVector(UP, .02); ti.rotation.set(.2, c.yaw, .3); } }
      out.shut = g.t > .35 && g.t < 1.2; out.jaw = .5 * b; out.sad = .5;
    } else if (g.k === 'yawn') {
      const o = Math.sin(clamp(k * 1.15, 0, 1) * Math.PI);
      if (!g.s) { g.s = 1; sfx('yawn', { at: { x: c.pos.x, z: c.pos.z }, g: c.g, vol: X.mine ? .8 : .6 }); }
      if (okBody) c.lean('Bip01_Head', _f, -.24 * o);
      if (arm) { at(c, 'MUpperLip', _p).addScaledVector(_f, .06).addScaledVector(UP, -.07); handTo(c, sd, _p, e, .12); }
      out.jaw = o; out.lid = .6 * o; out.shut = o > .7;
    } else if (g.k === 'rub') {
      if (okBody) c.lean('Bip01_Head', _f, .16 * e);
      if (arm) { at(c, sd + 'Eye', _p).addScaledVector(_f, .06).addScaledVector(UP, -.045).addScaledVector(_l, Math.sin(g.t * 9) * .012).addScaledVector(UP, Math.cos(g.t * 9) * .008); handTo(c, sd, _p, e, .8); }
      out.shut = e > .5; out.sad = .3;
    } else if (g.k === 'head') {
      if (okBody) c.lean('Bip01_Head', _f, .2 * e);
      if (arm) { at(c, 'MMiddleEyebrow', _p).addScaledVector(_f, .055).addScaledVector(UP, .0); handTo(c, sd, _p, e, .18); }
      out.sad = .8 * e; out.lid = .5 * e;
    } else if (g.k === 'shiver') { if (okBody && c.shiver && FREE.has(c.mode) && !busyArm(c, 'R') && !busyArm(c, 'L')) { c.shiver(); c.body.rotation.z = Math.sin(c.t * 40) * .01 * e; } out.sad = .6; }
    else if (g.k === 'belly') {
      if (okBody) { c.lean('Bip01_Spine1', _f, .17 * e); c.lean('Bip01_Head', _f, .16 * e); }
      if (okBody && !busyArm(c, 'R')) { at(c, 'Spine', _p).addScaledVector(_f, c.g === 'f' ? .19 : .205).addScaledVector(UP, .06).addScaledVector(_l, -.03); handTo(c, 'R', _p, e, .2, V3().copy(_l).addScaledVector(UP, -.15), V3().copy(_f).negate()); }
      if (okBody && !busyArm(c, 'L')) { at(c, 'Spine', _p).addScaledVector(_f, c.g === 'f' ? .205 : .22).addScaledVector(UP, .0).addScaledVector(_l, .04); handTo(c, 'L', _p, e, .2, V3().copy(_l).negate().addScaledVector(UP, -.15), V3().copy(_f).negate()); }
      out.sad = e; out.lid = .4 * e;
    } else if (g.k === 'stretch') {
      const up = Math.sin(clamp(k * 1.3, 0, 1) * Math.PI);
      if (okBody && arm && !busyArm(c, 'L')) { for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1; at(c, 'Head', _p).addScaledVector(_l, sg * .2).addScaledVector(UP, .42 * up - .2); c.armIK(s, _p, pole(s, -.2)); } c.lean('Bip01_Spine1', _f, -.14 * up); }
      out.smile = .8;
    } else if (g.k === 'better') { out.smile = .7 * e; }
    return out;
  }

  /* ================= قياس الحرارة والدوا ================= */
  // المودات دي بتتبعت زي أي حركة، فالتاني بيشوفها بالظبط
  const MODE = { dltemp: 1, dlmed: 1, dltempp: 2, dlmedp: 2 };
  const near = c => { let b = null, bd = 1.7; for (const o of ctx.allChars()) { if (o === c || !o.root.visible) continue; const d = Math.hypot(o.pos.x - c.pos.x, o.pos.z - c.pos.z); if (d < bd) { bd = d; b = o; } } return b; };
  const holdOf = c => c === me() ? st().hold : (() => { for (const o of ctx.others().values()) if (o.char === c) return o.data && o.data.hold; return null; })();
  function drawHold(c, dt) {
    const md = MODE[c.mode], hs = holdOf(c), h = hs && String(hs).split(':')[0];
    if (!md && !MINE.has(h)) return null;
    if (!c.model || !c.grab || !c.root.visible) return null;
    frame(c); c.root.updateMatrixWorld(true);
    const t = c._dlT = (c._dlM === c.mode ? (c._dlT || 0) + dt : 0); c._dlM = c.mode;
    const tgt = md === 2 ? near(c) || c : c;
    if (c.mode === 'dltemp' || c.mode === 'dltempp') {
      const th = prop(c, 'th', thermoG), tf = md === 2 ? _n.set(Math.sin(tgt.yaw), 0, Math.cos(tgt.yaw)) : _n.copy(_f), ly = LYING.has(tgt.mode);
      const mo = at(tgt, 'MUpperLip', _m).addScaledVector(UP, -.008); if (ly) tf.set(0, 1, 0);
      const e = ease(t / .7), hand = V3().copy(mo).addScaledVector(tf, md === 2 ? .17 : .13).addScaledVector(UP, md === 2 ? -.03 : -.03);
      if (md === 2) c.lean('Bip01_Spine1', _f, .1 * e); handTo(c, 'R', hand, e, .75, V3().subVectors(mo, hand).addScaledVector(_l, md === 2 ? .2 : .5), V3().copy(_l).multiplyScalar(.8).addScaledVector(UP, -.3));
      if (e > .85) { th.position.copy(mo).addScaledVector(tf, .062); th.quaternion.setFromUnitVectors(UP, _q.copy(tf).addScaledVector(UP, -.12).normalize()); } else if (c.palm('R', th.position)) th.rotation.set(0, c.yaw, .4);
      return { lid: .15 };
    }
    if (c.mode === 'dlmed' || c.mode === 'dlmedp') {
      const b = prop(c, 'bt', bottleG), s = prop(c, 'sp', spoonG), ly = LYING.has(tgt.mode);
      const ch = at(c, 'Spine2', V3()), bo = V3().copy(ch).addScaledVector(_f, .3).addScaledVector(_l, .1).addScaledVector(UP, -.05), po = ease((t - .5) / .5) * (1 - ease((t - 1.9) / .4));
      c.grab('L', bo, V3().copy(_f).addScaledVector(_l, -.7), V3().copy(_l).negate(), pole('L'), .75);
      if (c.palm('L', b.position)) { b.rotation.set(0, c.yaw, 0); b.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(_f, 1.55 * po)); b.position.addScaledVector(UP, .02 + .05 * po); }
      const go = ease((t - 2.3) / .7) * (1 - ease((t - 4.1) / .5)), mo = at(tgt, 'MUpperLip', _m).addScaledVector(UP, -.012);
      const dir = V3().copy(_l).multiplyScalar(.55).addScaledVector(_f, .4), to = md === 2 ? V3().subVectors(mo, at(c, 'R_UpperArm', V3())).setY(-.05).normalize() : V3().copy(_f).multiplyScalar(-.8).addScaledVector(_l, .6); dir.lerp(to, go).normalize();
      const sp = V3().copy(bo).addScaledVector(_l, -.17).addScaledVector(UP, .0).addScaledVector(_f, -.03).lerp(V3().copy(mo).addScaledVector(dir, -.125), go);
      if (md === 2) c.lean('Bip01_Spine1', _f, .12 * go);
      c.grab('R', sp, V3().copy(dir).addScaledVector(_l, .3), V3().set(0, -.9, 0).addScaledVector(_f, -.3), pole('R'), .8);
      if (c.palm('R', s.position)) { s.lookAt(V3().copy(s.position).add(dir)); }
      s.userData.liq.visible = t > 1.1 && t < 3.4;
      return md === 1 && t > 2.4 && t < 3.6 ? { jaw: .55 * go } : t > 3.6 && t < 4.4 && md === 1 ? { mad: .4, sad: .5, shut: 1 } : {};
    }
    // ماسكهم وهو ماشي أو واقف
    if (busyArm(c, 'R') || LYING.has(c.mode)) return null;
    const ch = at(c, 'Neck', _p).addScaledVector(_f, .3).addScaledVector(_l, -.15).addScaledVector(UP, -.42);
    c.grab('R', ch, V3().copy(_f).addScaledVector(_l, .3), V3().copy(_l), pole('R'), .75);
    const o = h === 'thermo' ? prop(c, 'th', thermoG) : prop(c, 'bt', bottleG);
    if (c.palm('R', o.position)) { o.rotation.set(0, c.yaw, 0); if (h === 'thermo') o.position.y += .01; }
    return null;
  }
  // وش اللي بيتقاس حرارته أو بياخد الدوا
  function fedFace(c) { for (const o of ctx.allChars()) if (o !== c && (o.mode === 'dlmedp' || o.mode === 'dltempp') && near(o) === c) { const t = o._dlT || 0; return o.mode === 'dlmedp' ? (t > 2.5 && t < 3.6 ? { jaw: .55 } : t > 3.6 && t < 4.5 ? { sad: .5, mad: .4, shut: 1 } : {}) : {}; } return null; }

  /* ================= الأفعال ================= */
  const setHold = h => ctx.publish({ hold: h || null });
  const meds = () => (ctx.shop() && ctx.shop().pantry().med) || 0;
  const mate = () => ctx.partnerHere();
  const A = (id, label, x = {}) => ({ id, label, dl: 'h', ...x });
  function boxMenu() {
    const h = st().hold, a = [], m = meds();
    if (h === 'thermo' || h === 'med') a.push(A('h:back', 'رجّعه مكانه 🗄️'));
    if (h !== 'thermo') a.push(A('h:thermo', 'هات الترمومتر 🌡️'));
    if (h !== 'med') a.push(A('h:med', m > 0 ? `هات الدوا 💊 (عندكم ${m})` : 'الدوا خلص، اطلبوه من السوبرماركت 🛒', { disabled: m <= 0 }));
    const w = worst(); if (w && !docOn()) a.push(A('h:doc', docLabel()));
    return a;
  }
  function menu(item) { return item.id === 'medbox' ? boxMenu() : []; }
  const goBox = then => { const it = world.items.medbox, s = it && it.spots[0]; if (!s) return; ctx.walkTo(s.ax, s.az, () => { me().face(it.x, it.z); then(); }); };
  async function take(k, tok) {
    drawWant = 1; sfx('drawer', { at: { x: 2.42, z: .5 }, vol: .7 }); me().act('take'); ctx.publish({ act: 'take', obj: null, face: [2.42, .42], fx: null });
    await wait(1100); if (tok !== flow) { drawWant = 0; return false; }
    if (k === 'med') { const S = ctx.shop(); if (S && S.use && !(await S.use('med'))) { drawWant = 0; ctx.goIdle(); toast('الدوا خلص 🛒'); return false; } }
    setHold(k); ctx.goIdle(); setTimeout(() => { drawWant = 0; sfx('drawer', { at: { x: 2.42, z: .5 }, vol: .5 }); }, 500);
    return true;
  }
  function frontOf(pc, R = .62) {
    const y = pc.yaw, L = pc.pose, G = ctx.grid(), bx = L ? L.backX : pc.pos.x, bz = L ? L.backZ : pc.pos.z;
    if (LYING.has(pc.mode) && pc.model) {   // نايم: نقف جنب صدره مش عند رجله
      const h = at(pc, 'Spine2', V3()); let b = null, bd = 9;
      for (let i = 0; i < 16; i++) for (const r of [.75, .95, 1.15]) { const x = h.x + Math.sin(i * Math.PI / 8) * r, z = h.z + Math.cos(i * Math.PI / 8) * r; if (r < bd && G.freeAt(x, z) && G.find(me().pos.x, me().pos.z, x, z)) { b = [x, z]; bd = r; } }
      if (b) return b;
    }
    const cand = LYING.has(pc.mode) ? [[bx, bz]] : [[pc.pos.x + Math.sin(y) * R, pc.pos.z + Math.cos(y) * R], [pc.pos.x + Math.sin(y + .8) * (R + .08), pc.pos.z + Math.cos(y + .8) * (R + .08)], [pc.pos.x + Math.sin(y - .8) * (R + .08), pc.pos.z + Math.cos(y - .8) * (R + .08)], [bx, bz]];
    for (const q of cand) if (G.freeAt(q[0], q[1])) return q;
    return G.nearestFree(pc.pos.x, pc.pos.z, 2) || [bx, bz];
  }
  // للتاني: نروحله وننده الحركة عنده كمان
  function toMate(mode, sec, tok, fin) {
    const p = mate(); if (!p) return toast('حبيبك مش هنا دلوقتي 💔');
    const pc = p.char, f = frontOf(pc);
    ctx.walkTo(f[0], f[1], async () => {
      if (tok !== flow) return; const m = me(); m.face(pc.pos.x, pc.pos.z); m.act(mode); ctx.publish({ act: mode, obj: null, face: [pc.pos.x, pc.pos.z] });
      net.event(p.uid, { type: 'dl', k: 'look', x: m.pos.x, z: m.pos.z });
      await wait(sec * 1000); if (tok !== flow || m.mode !== mode) return; ctx.goIdle(); fin(p);
    });
  }
  async function self(mode, sec, tok, fin) {
    const m = me(), seat = SEAT.has(m.mode) || LYING.has(m.mode), back = { act: st().act, obj: st().obj, sp: st().sp };
    if (LYING.has(m.mode)) return toast('قوم الأول 🛏️');
    if (!seat) ctx.cancelTimed(); m.act(mode); ctx.publish({ act: mode, obj: seat ? back.obj : null });
    await wait(sec * 1000); if (tok !== flow || m.mode !== mode) return;
    if (seat) { m.mode = back.act || 'sit'; ctx.publish(back); } else ctx.goIdle();
    fin();
  }
  const say = (t) => t >= 38.3 ? 'سخونية' : t >= 37.5 ? 'حرارة خفيفة' : 'تمام';
  function showTemp(c, h) { const t = tempOf(h); sfx('ding', { at: { x: c.pos.x, z: c.pos.z }, vol: .5 }); ctx.bubble(c, `🌡️ ${t.toFixed(1)} · ${say(t)}`); return t; }
  async function act(id) {
    const tok = ++flow, p = mate(), g = p && p.data.g, nm = p && p.data.name;
    if (id === 'h:doc') return callDoc();
    if (id === 'h:back') return goBox(async () => { drawWant = 1; me().act('take'); ctx.publish({ act: 'take', obj: null, face: [2.42, .42] }); sfx('drawer', { at: { x: 2.42, z: .5 }, vol: .7 }); const was = st().hold; await wait(900); if (tok !== flow) return (drawWant = 0); if (was === 'med') net.tx('shop/pantry', cur => ({ ...(cur || {}), med: ((cur && cur.med) || 0) + 1 })); setHold(null); ctx.goIdle(); drawWant = 0; });
    if (id === 'h:thermo' || id === 'h:med') { if (st().hold) return toast('إيدك مشغولة، خلّص اللي معاك الأول ✋'); return goBox(() => take(id.slice(2), tok)); }
    if (id === 'h:mtemp' || id === 'h:mmed') {   // هات وقيس/ادّي على طول
      const k = id === 'h:mtemp' ? 'thermo' : 'med'; if (st().hold && st().hold !== k) return toast('إيدك مشغولة، خلّص اللي معاك الأول ✋');
      const run = () => id === 'h:mtemp' ? act('h:tempp') : act('h:medp');
      if (st().hold === k) return run();
      return goBox(async () => { if (await take(k, tok)) setTimeout(() => { if (st().hold === k) run(); }, 500); });
    }
    if (id === 'h:temps') return self('dltemp', 3.4, tok, () => { const t = showTemp(me(), mine); if (mine.ill) care('temp'); pocket(); if (t >= 38.3) toast('🌡️ حرارتك عالية: نام واتغطى وخد دوا، ولو زادت كلّم الدكتور', 4000); });
    if (id === 'h:meds') { if (mine.ill && mine.ill.m && now() - mine.ill.m < MED_GAP) return toast('لسه واخد دوا من شوية، سيبه ياخد وقته ⏳', 3000); return self('dlmed', 5, tok, () => { pocket(); if (!mine.ill) return toast('انت كويس، مش محتاج دوا 😊', 2500); if (care('med')) toast('💊 خدت الدوا، ارتاح شوية وهتحس بفرق', 3000); }); }
    if (id === 'h:tempp') return toMate('dltempp', 3.4, tok, p => {
      const h = H[p.uid] || newHealth(now()), t = showTemp(p.char, h); net.event(p.uid, { type: 'dl', k: 'care', w: 'temp', name: ctx.myName(), g: ctx.myG() }); pocket();
      if (h.ill) { ctx.reward({ love: 1, xp: 5 }); toast(t >= 37.5 ? `🌡️ ${p.data.name} حرارت${pron(p.data.g)} ${t.toFixed(1)}: دوا وشوربة وراحة` : `🌡️ ${t.toFixed(1)}، محتاج${vf(p.data.g, '', 'ة')} راحة`, 4000); }
    });
    if (id === 'h:medp') {
      const i = p && illOf(p.uid); if (i && i.m && now() - i.m < MED_GAP) return toast(`${nm} لسه ${vf(g, 'واخد', 'واخدة')} دوا من شوية ⏳`, 3000);
      if (p && !i) return toast(`${nm} ${vf(g, 'كويس، مش محتاج', 'كويسة، مش محتاجة')} دوا 😊`, 2500);
      return toMate('dlmedp', 5, tok, p => { net.event(p.uid, { type: 'dl', k: 'care', w: 'med', name: ctx.myName(), g: ctx.myG() }); pocket(); ctx.flyEmoji(p.char, '❤️'); ctx.reward({ love: 2, xp: 10 }, `اديت ${p.data.name} الدوا 💊❤️`); ctx.cared && ctx.cared(p.uid, 'med'); });
    }
    if (id === 'h:hot') { const S = ctx.shop(); toast(`🍲 من التلاجة: «اطبخ» واختار الشوربة، وبعدها دوس على ${nm || 'حبيبك'} وأكّل${pron(g)}`, 4500); }
  }
  // بيحطه في جيبه ويخلص
  function pocket() { const m = me(); setTimeout(() => { if (MINE.has(String(st().hold || '').split(':')[0])) { setHold(null); sfx('cloth', { at: m.pos, vol: .4 }); } }, 700); }
  function mateActions(p) {
    const i = illOf(p.uid), h = st().hold, g = p.data.g, a = [];
    if (h === 'thermo') a.push(A('h:tempp', `قيس حرارت${pron(g)} 🌡️`));
    if (h === 'med') a.push(A('h:medp', `اد${g === 'f' ? 'يها' : 'يله'} الدوا 💊`));
    if (i && !h) {
      a.push(A('h:mtemp', `هات الترمومتر وقيس${g === 'f' ? 'لها' : 'له'} 🌡️`));
      if (meds() && !(i.m && now() - i.m < MED_GAP)) a.push(A('h:mmed', `هات${g === 'f' ? 'لها' : 'له'} الدوا 💊`));
      if (i.sv > 45 && !docOn()) a.push(A('h:doc', docLabel()));
    }
    return a;
  }
  // حبيبك عمل حاجة
  function onEvent(ev) {
    if (ev.type !== 'dl') return false;
    const m = me();
    if (ev.k === 'look') { if (FREE.has(m.mode)) { m.path = []; m.mode = 'idle'; m.face(ev.x, ev.z); ctx.publish({ act: null, face: [ev.x, ev.z] }); } return true; }
    if (ev.k === 'care') {
      const r = care(ev.w, ev.name); if (ev.w === 'temp') showTemp(m, mine);
      if (r && ev.w === 'med') toast(`${ev.name} ${vf(ev.g, 'إداك', 'إدتك')} الدوا 💊❤️`, 3000);
      if (r && ev.w === 'doc') toast('👨‍⚕️ الدكتور طمّنك، الدوا والراحة وهتبقى زي الفل', 3500);
      ctx.gotCare && ev.name && ctx.gotCare(ev.w, ev.name, ev.g); return true;
    }
    if (ev.k === 'ill') { toast(`${ILL[ev.i]?.ic || '🤒'} ${ev.name} ${vf(ev.g, 'تعبان', 'تعبانة')}، عند${pron(ev.g)} ${ILL[ev.i]?.n || 'برد'}. دوس علي${pron(ev.g)} عشان تاخد بالك من${pron(ev.g)}`, 5000); return true; }
    if (ev.k === 'ok') { toast(`😊 ${ev.name} ${vf(ev.g, 'خفّ', 'خفّت')} الحمد لله`, 3500); return true; }
    if (ev.k === 'cover') { care('cover', ev.name); return true; }
    return false;
  }

  /* ================= شريط اللي في إيدك ================= */
  const bar = document.createElement('div'); bar.className = 'holdbar hide'; bar.id = 'dlbar'; document.body.appendChild(bar);
  bar.addEventListener('click', e => { const b = e.target.closest('button[data-h]'); if (b) { sfx('click'); act(b.dataset.h); } });
  let barSig = '';
  function drawBar() {
    const h = st().hold, p = mate(), on = ctx.place() === 'home' && ctx.inGame() && MINE.has(h) && !MODE[me().mode], sig = [on, h, p && p.data.name].join('|');
    if (sig === barSig) return; barSig = sig; bar.classList.toggle('hide', !on); if (!on) return;
    const nm = p ? ctx.esc(p.data.name) : '', B = h === 'thermo' ? [...(p ? [['h:tempp', `🌡️ قيس لـ${nm}`]] : []), ['h:temps', '🌡️ قيس لنفسك'], ['h:back', '🗄️ رجّعه']] : [...(p ? [['h:medp', `💊 لـ${nm}`]] : []), ['h:meds', '💊 خده انت'], ['h:back', '🗄️ رجّعه']];
    bar.innerHTML = `<b>${h === 'thermo' ? '🌡️ ترمومتر' : '💊 دوا'}</b><div>${B.map(([k, l]) => `<button data-h="${k}">${l}</button>`).join('')}</div>`;
  }

  /* ================= الدكتور ================= */
  const docOn = () => !!(doc && doc.st !== 'done');
  const worst = () => { const L = [uid(), ...(mate() ? [mate().uid] : [])].map(u => [u, illOf(u)]).filter(x => x[1]).sort((a, b) => b[1].sv - a[1].sv); return L[0] ? { u: L[0][0], i: L[0][1] } : null; };
  const docLabel = () => `كلّم الدكتور ييجي 📞 (${ctx.eco().coins < FEE ? 'جاركم، ببلاش' : FEE + ' ج'})`;
  async function callDoc(free) {
    const w = worst(); if (!w) return toast('محدش تعبان الحمد لله 😊'); if (docOn()) return toast(`${DOC} في السكة 🚶`); if (!free && net.no && net.no()) return;
    const id = Math.random().toString(36).slice(2, 8), poor = free || (ctx.eco().coins || 0) < FEE;
    const r = await net.tx('daily/doc', cur => cur && cur.st !== 'done' ? undefined : { id, for: w.u, k: w.i.k, t: now(), st: 'way', fee: poor ? 0 : FEE, by: ctx.myName() });
    if (!r.committed) return;
    if (!poor) { const e = await net.tx('eco', cur => cur && (cur.coins || 0) >= FEE ? { ...cur, coins: cur.coins - FEE } : undefined); if (e.committed) { ctx.payAnim(FEE); sfx('cash'); } }
    const m = me(); if (!free && FREE.has(m.mode)) { m.typing = 1; setTimeout(() => (m.typing = 0), 2600); }
    toast(free ? `👨‍⚕️ ${DOC} جاركم سمع إنكم تعبانين وجاي يطمّن` : `📞 ${DOC} جاي في السكة${poor ? '، ده جاركم ومش هياخد فلوس' : ''}`, 4000);
  }
  const steth = () => { const g = new THREE.Group(), K = mat('#1f2226', { roughness: .4 }); const disc = cyl(.024, .024, .012, ST, 0, 0, 0, 18), tube = Array.from({ length: 8 }, () => cyl(.0055, .0055, 1, K, 0, 0, 0, 7)); g.add(disc, ...tube); g.userData = { disc, tube }; return shad(g); };
  const bagG = () => { const g = new THREE.Group(), L = mat('#4a2c1a', { roughness: .45 }); g.add(box(.34, .22, .14, L, 0, -.17, 0), box(.3, .03, .1, L, 0, -.05, 0), box(.05, .03, .006, mat('#c8b27a', { metalness: .8, roughness: .3 }), 0, -.1, .073)); const h = new THREE.Mesh(new THREE.TorusGeometry(.045, .01, 6, 14, Math.PI), L); h.position.y = -.04; g.add(h, box(.05, .016, .003, W, .08, -.17, .072), box(.016, .05, .003, W, .08, -.17, .0725)); return shad(g); };
  const padG = () => { const g = new THREE.Group(); g.add(box(.13, .012, .18, mat('#7a5a3a')), box(.115, .004, .16, LB, 0, .008, 0)); const p = cyl(.004, .003, .12, mat('#1d3f8a'), 0, .07, 0, 6); g.add(p); g.userData.pen = p; return shad(g); };
  let SG = null, BG = null, PG = null;
  const V = initVisitor(ctx, {
    key: 'doctor', name: DOC, g: 'm', look: { model: 'rb_m_3', outfit: 'doctor' }, tool: 'bag', modes: { exam: 'idle', write: 'idle', talk: 'idle' },
    draw(ch, S, dt) {
      if (!SG) { SG = steth(); BG = bagG(); PG = padG(); scene.add(SG, BG, PG); }
      SG.visible = BG.visible = PG.visible = false; if (!S) { return; }
      frame(ch); ch.root.updateMatrixWorld(true); const t = ch._vT = ch._vN === S.n ? (ch._vT || 0) + dt : 0; ch._vN = S.n;
      if (S.bag) { BG.visible = true; BG.position.set(S.bag[0], .28, S.bag[1]); BG.rotation.set(0, ch.yaw, 0); }
      else if (S.tool === 'bag') inHand(ch, BG, 'R', .03, Math.PI / 2, .95);
      if (S.act === 'exam' && S.pt) {
        const pc = ctx.charOf(S.pt); if (pc && pc.model) {
          const e = ease(t / .7), pf = V3().set(Math.sin(pc.yaw), 0, Math.cos(pc.yaw)), ly = LYING.has(pc.mode), sp = Math.floor(t / 1.6) % 3;
          const P = at(pc, 'Spine2', V3()).addScaledVector(ly ? UP : pf, pc.g === 'f' ? .17 : .165).addScaledVector(V3().set(pf.z, 0, -pf.x), [.05, -.05, .02][sp]).addScaledVector(ly ? pf : UP, [.03, .03, -.05][sp]);
          ch.lean('Bip01_Spine1', _f, (ly ? .58 : .1) * e); ch.lean('Bip01_Head', _f, .15 * e); ch.root.updateMatrixWorld(true);
          const toP = V3().subVectors(P, at(ch, 'R_UpperArm', V3())).normalize();
          const sh = at(ch, 'R_UpperArm', V3()), L0 = P.distanceTo(sh); if (L0 > .66) P.copy(sh).addScaledVector(toP, .66);
          handTo(ch, 'R', V3().copy(P).addScaledVector(toP, -.035), e, .5, V3().copy(toP).addScaledVector(_l, .5), V3().copy(toP).addScaledVector(UP, -.4));
          const U = SG.userData; SG.visible = e > .5; U.disc.position.copy(P).addScaledVector(toP, .004); U.disc.quaternion.setFromUnitVectors(UP, toP);
          // الخرطوم نازل بقوس من ودنه للسماعة
          const a = at(ch, 'Neck', V3()).addScaledVector(_f, .115).addScaledVector(UP, -.09), m1 = V3().addVectors(a, U.disc.position).multiplyScalar(.5).addScaledVector(UP, -.16), prev = V3().copy(a), cur = V3();
          U.tube.forEach((o, i) => { const k = (i + 1) / U.tube.length, q = 1 - k; cur.set(0, 0, 0).addScaledVector(a, q * q).addScaledVector(m1, 2 * q * k).addScaledVector(U.disc.position, k * k); const d = V3().subVectors(cur, prev), L = d.length(); o.position.addVectors(cur, prev).multiplyScalar(.5); o.scale.y = L * 1.06; o.quaternion.setFromUnitVectors(UP, d.divideScalar(L || 1)); prev.copy(cur); });
        }
      } else if (S.act === 'write') {
        PG.visible = true; const C = at(ch, 'Spine2', V3()).addScaledVector(_f, .32).addScaledVector(UP, -.08);
        ch.lean('Bip01_Head', _f, .22);
        ch.grab('L', V3().copy(C).addScaledVector(_l, .06).addScaledVector(UP, -.02), V3().copy(_f).addScaledVector(_l, -.6), UP, pole('L'), .3);
        const w = V3().copy(C).addScaledVector(_l, -.03 + Math.sin(t * 7) * .022).addScaledVector(_f, -.02 + Math.sin(t * 1.3) * .03).addScaledVector(UP, .075);
        ch.grab('R', w, V3().copy(_l).multiplyScalar(.6).addScaledVector(_f, .5).addScaledVector(UP, -.5), V3().copy(_l).addScaledVector(UP, -.6), pole('R'), .8);
        PG.position.copy(C); PG.rotation.set(-.35, ch.yaw, 0, 'YXZ'); PG.rotation.order = 'YXZ'; PG.userData.pen.position.set(-.03 + Math.sin(t * 7) * .022, .065, -.02 + Math.sin(t * 1.3) * .03); PG.userData.pen.rotation.set(-.4, 0, -.5);
      }
      face(ch, S.say && t < 2.6 && Math.sin(ch.t * 11) > .1 ? { jaw: .16, smile: .3 } : { smile: .25 }, dt);
    },
  });
  const LINES = {
    cold: g => vf(g, 'ده دور برد خفيف. شرب دافي ونوم والدوا ده، ومتخرجش في المطر', 'ده دور برد خفيف. شرب دافي ونوم والدوا ده، ومتخرجيش في المطر'),
    tummy: () => 'معدتك واخدة على خاطرها من أكل بايت. شوربة خفيفة وراحة وهتبقى تمام',
    tired: g => vf(g, 'انت مش عيان، انت مرهق! السرير هو الدوا', 'انتي مش عيانة، انتي مرهقة! السرير هو الدوا'),
  };
  const script = d => async v => {
    const pc = () => ctx.charOf(d.for), pg = () => (pc() ? pc().g : 'm');
    await v.enter(); await v.say('السلام عليكم، ألف سلامة عليكم. فين البطل التعبان؟', 2200);
    for (let k = 0; k < 4; k++) {
      const c = pc(); if (!c || !c.root.visible) break; const f = frontOf(c, .82); await v.go(f[0], f[1]); const q = pc();
      if (!q || Math.hypot(q.pos.x - v.char().pos.x, q.pos.z - v.char().pos.z) < 1.7) break;
    }
    const c = pc();
    if (c && c.root.visible) {
      const ry = v.face(c.pos.x, c.pos.z), b = v.char(), bx = b.pos.x - Math.cos(ry) * .42, bz = b.pos.z + Math.sin(ry) * .42;
      await v.do('talk', .7, { ry, tool: null, bag: [+bx.toFixed(2), +bz.toFixed(2)] });
      if (d.for === uid()) docLook(); else net.event(d.for, { type: 'dl', k: 'look', x: b.pos.x, z: b.pos.z });
      await v.step({ act: 'exam', ry, pt: d.for, bag: [+bx.toFixed(2), +bz.toFixed(2)], say: 'خد نَفَس طويل… كمان مرة', sn: 'e' + d.id }); await v.wait(5200);
      const r = await net.tx('daily/doc/ex', cur => cur ? undefined : 1);
      await v.step({ act: 'talk', ry, bag: [+bx.toFixed(2), +bz.toFixed(2)], say: (LINES[d.k] || LINES.cold)(pg()), sn: 'l' + d.id }); await v.wait(4200);
      await v.step({ act: 'write', ry, bag: [+bx.toFixed(2), +bz.toFixed(2)] }); await v.wait(3600);
      if (r.committed) { if (d.for === uid()) onEvent({ type: 'dl', k: 'care', w: 'doc' }); else net.event(d.for, { type: 'dl', k: 'care', w: 'doc' }); net.tx('shop/pantry', cur => ({ ...(cur || {}), med: ((cur && cur.med) || 0) + 1 })); }
      await v.step({ act: 'talk', ry, tool: 'bag', bag: null, say: 'سيبتلكم الدوا في الدرج. ألف سلامة، وأي حاجة كلّموني', sn: 'b' + d.id }); await v.wait(3000);
    }
    await v.leave();
    await net.tx('daily/doc', cur => cur && cur.id === d.id ? { ...cur, st: 'done', end: now() } : undefined);
  };
  function docLook() { const m = me(), c = V.char(); if (m && c && FREE.has(m.mode)) { m.path = []; m.mode = 'idle'; m.face(c.pos.x, c.pos.z); ctx.publish({ act: null, face: [c.pos.x, c.pos.z] }); } }
  let highT = 0;
  // البيوت القديمة مكنش عندها دوا في الدرج: علبتين هدية مرة واحدة بس
  let init = null; net.on('daily/init', v => { init = v || {}; });
  function starter() {
    const S = ctx.shop(); if (!init || init.med || !V.isHost() || !S || !Object.keys(S.pantry()).length) return; init.med = 1;
    net.tx('daily/init/med', cur => cur ? undefined : 1).then(r => { if (r.committed) net.tx('shop/pantry/med', cur => cur ? undefined : 2); });
  }
  function docTick(sec) {
    const w = worst(); highT = w && w.i.sv >= NEIGHBOR && !w.i.dr && !docOn() ? highT + sec : 0;
    if (highT > 180 && w.u === uid()) { highT = 0; callDoc(true); }
    if (!doc || doc.st === 'done' || !V.isHost() || V.running()) return;
    if (now() - doc.t > 4 * 3600e3) {   // محدش كان في البيت: بيرجّع الفلوس
      const d = doc; net.tx('daily/doc', cur => cur && cur.id === d.id && cur.st !== 'done' ? { ...cur, st: 'done' } : undefined).then(r => { if (r.committed && d.fee && !d.ex) net.tx('eco', cur => cur ? { ...cur, coins: (cur.coins || 0) + d.fee } : undefined); }); return;
    }
    if (now() - doc.t < 9000) return;
    const S = V.state(); if (S && S.vis === 1 && now() - S.t < 12000 && S.by !== uid()) return;
    V.run(script(doc));
  }

  /* ================= كل فريم ================= */
  const slot = (u, len, k) => { const t = now() / 1000, s = Math.floor(t / len); return { r: hash(u + k + s), id: k + s, at: t - s * len }; };
  const seenS = new WeakMap();
  function autoGest(c, u, h, mineC) {
    if (G.has(c) || !c.root.visible || MODE[c.mode]) return;
    const i = h.ill, T = tiredOf(h), last = seenS.get(c) || {}; seenS.set(c, last);
    const fire = (k, len, p, g, dur, off = 0) => { const s = slot(u, len, k); if (s.r < p && s.at > off && s.at < off + 1 && last[k] !== s.id) { last[k] = s.id; gest(c, g, dur); return true; } return false; };
    const ly = LYING.has(c.mode); if (c.mode === 'sleep' && !i) return;
    if (i && i.k === 'cold') { if (fire('cough', 11, .3 + i.sv / 160, 'cough', 1.4) || (!ly && fire('snz', 31, .5, 'sneeze', 1.7, 6)) || (!ly && i.sv > 55 && (fire('shv', 37, .6, 'shiver', 3, 14) || fire('hd', 29, .5, 'head', 2.6, 20)))) return; }
    if (ly) return;
    if (i && i.k === 'tummy' && fire('bel', 13, .75, 'belly', 5, 2)) return;
    if (T > .3 && (fire('yw', 27, .25 + T * .6, 'yawn', 2.6, 4) || fire('rb', 41, .3 + T * .4, 'rub', 2.2, 17))) return;
  }
  function speeds(c, h) { const i = h && h.ill, T = tiredOf(h); let k = 1 - .16 * clamp((T - .45) / .55, 0, 1); if (i) k = Math.min(k, i.sv > 60 ? .76 : .9); c._dlSpd = k; }
  let hud = 0;
  function update(dt, t) {
    if (!loaded) return;
    build();
    if ((tickT += dt) > 2) { const s = tickT; tickT = 0; tick(s); docTick(s); drawBar(); say2(); starter(); }
    if ((dirtyT -= dt) <= 0) { dirtyT = 60; save(); }
    if (drawer) { drawK += ((drawWant || remoteBox()) - drawK) * Math.min(1, dt * 7); drawer.position.z = drawK * .2; }
    const live = new Set();
    for (const c of ctx.allChars()) {
      if (!c.root.visible || !c.model || !c.rb) continue; live.add(c);
      const u = ctx.uidOf(c), h = ofU(u) || null; if (h) { speeds(c, h); autoGest(c, u, h, c === me()); }
      const T = tiredOf(h), i = h && h.ill, sv = i ? i.sv / 100 : 0;
      // كتاف نازلة وراس تقيلة
      if (c.lean && c.mode !== 'walk' ? FREE.has(c.mode) && !c.pose : c.mode === 'walk' && !!c.lean) { const d = Math.max(clamp((T - .45) / .55, 0, 1) * .11, i ? .04 + sv * .07 : 0); if (d > .02) { frame(c); c.lean('Bip01_Spine1', _f, d); c.lean('Bip01_Head', _f, d * 1.5); } }
      const near2 = c.pos.distanceToSquared ? ctx.camDist(c) : 0;
      const e = drawHold(c, dt), g = play(c, dt, { mine: c === me() }), fd = !e && !g ? fedFace(c) : null, md = ctx.moodFace ? ctx.moodFace(c, u) : {};
      // دماغه بتقع وهو قاعد لو مش قادر خالص
      c._doze = !!(h && h.e < 9 && SEAT.has(c.mode) && c.mode !== 'toilet' && !g); if (c._doze && c.lean) { frame(c); const n = .28 + Math.max(0, Math.sin(c.t * .7)) * .16; c.lean('Bip01_Head', _f, n); }
      if (near2 < 260 || c._fxd) face(c, { tired: T, pale: i ? .25 + sv * .75 : T > .8 ? .2 : 0, nose: i && i.k === 'cold' ? .35 + sv * .65 : 0, hot: i && i.k === 'cold' ? clamp((sv - .45) * 2, 0, 1) : 0, lid: i ? .12 + sv * .2 : 0, sad: i ? .25 + sv * .35 : 0, shut: c._doze, ...md, ...(fd || {}), ...(e || {}), ...(g || {}) }, dt);
    }
    propsEnd(live);
    V.update(dt, t);
  }
  const remoteBox = () => { const b = world.items.medbox; if (!b) return 0; for (const c of ctx.allChars()) if (c !== me() && c.root.visible && c.mode === 'take' && Math.hypot(c.pos.x - b.x, c.pos.z - b.z) < 1) return 1; return 0; };
  // الشريط الرفيع فوق: مين تعبان، ليه، والحل
  function say2() {
    const p = mate(), i = mine && mine.ill, pi = p && illOf(p.uid), g = ctx.myG(), T = tiredOf(mine);
    const todo = (i, w) => i.k === 'tired' ? 'نوم على السرير' : [!(i.m && now() - i.m < MED_GAP) && 'دوا من درج الصيدلية', !(i.c && i.c.soup && now() - i.c.soup < 12 * 60e3) && 'شوربة', 'نوم وغطا'].filter(Boolean).join('، ');
    const db = x => x.sv > 45 && !docOn() ? [[docLabel(), () => callDoc()]] : [];
    notes.set('ill', i ? { ic: ILL[i.k].ic, t: `عندك ${ILL[i.k].n}`, prog: 1 - i.sv / 100, more: `${WHY[i.w] ? WHY[i.w](g) + '. ' : ''}اللي يخفّفك: ${todo(i)}.`, btns: db(i), pri: 60 + i.sv / 5 } : null);
    notes.set('illp', pi ? { ic: ILL[pi.k].ic, t: `${p.data.name} عند${pron(p.data.g)} ${ILL[pi.k].n}`, prog: 1 - pi.sv / 100, more: `اللي يخفّف${pron(p.data.g)}: ${todo(pi)}. دوس علي${pron(p.data.g)} وخد بالك من${pron(p.data.g)}.`, btns: db(pi), pri: 58 + pi.sv / 5 } : null);
    notes.set('tired', !i && T > .75 ? { ic: '🥱', t: g === 'f' ? 'تعبانة ومحتاجة نوم' : 'تعبان ومحتاج نوم', more: mine.d > 40 ? 'السهر بيبان عليك. نام على السرير شوية وهترجع فايق.' : 'غفوة على الكنبة أو نومة على السرير ترجّعك.', pri: 30 } : null);
    notes.set('doc', docOn() ? { ic: '👨‍⚕️', t: V.present() ? `${DOC} عندكم` : `${DOC} في السكة`, more: 'هيكشف ويسيب الدوا في درج الصيدلية.', pri: 90 } : null);
  }
  return {
    menu, act: a => act(a.id), update, onEvent, mateActions, walkers: () => V.walkers(), ate, drank, ownProp: t => MINE.has(t), illOf, ofU, tired: u => tiredOf(ofU(u)), covered: by => care('cover', by), washed: warm => { if (mine) { mine.ch = 0; if (warm) care('warm'); } },
    gest, doctor: V, _t: { get: () => mine, set: o => { mine = { ...mine, ...o }; if (o.ill === null) delete mine.ill; save(true); }, callDoc, tick, setP: (u, o) => { H[u] = { ...newHealth(now()), ...o }; } },
  };
}
