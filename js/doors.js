// 🚪 أبواب جوه البيت: أوضة النوم والحمام وأوضة النونة (نسخة 111، طلب محمد)
// الباب بيتفتح بالراحة لما حد يقرّب ويتقفل وراه، وتقدر تسيبه مفتوح على طول أو مقفول، والاتنين بيشوفوه زي بعض.
// الحمام بيتقفل بالترباس من جوه، والتاني يقدر يخبط. الباب المقفول بيوطّي الصوت اللي جاي من برّه، وبيداري في الاستغماية،
// والحرامي مبيدخلش أوضة بابها مقفول.
// وباب البيت نفسه (نسخة 119، طلب محمد): باب حقيقي بحلق وأكرة وعين سحرية، وجنبه جرس ودواسة ونمرة البيت.
// مقفول على طول ويتفتح لحد داخل أو خارج ويتقفل وراه، بيتقفل بالمفتاح من جوه، وتبص من العين السحرية قبل ما تفتح.
import * as THREE from 'three';
import { edgeBox } from './soft.js?v=265';
import { eachBody } from './bodies.js?v=265';

const DOORS = [
  { id: 'bed', name: 'باب أوضة النوم 🚪', x0: -5.6, x1: -4.4, z: 0, shut: false },
  { id: 'bath', name: 'باب الحمام 🚪', x0: .4, x1: 1.6, z: 0, shut: true, bolt: true },
  { id: 'baby', name: 'باب أوضة النونة 🚪', x0: 4.9, x1: 6.1, z: 0, shut: false },
  { id: 'front', name: 'باب البيت 🚪', x0: -4.6, x1: -3.4, z: 6, shut: true, front: true },
];
const H = 2.6, DH = 2.04, OPEN = 1.5, NEAR = 1.35, FNEAR = 1.9;
// الأوضة من المكان: main = الصالة والمطبخ (مفتوحين على بعض)
export const roomOf = (x, z) => Math.abs(x) > 8 || Math.abs(z) > 6 ? 'out' : z >= 0 ? 'main' : x < -1 ? 'bed' : x < 3 ? 'bath' : 'baby';
const inHouse = (x, z) => roomOf(x, z) !== 'out';

export function initDoors(ctx) {
  const { world, net, sfx, toast } = ctx;
  const uid = () => net.uid || 'me';
  let st = {}, lastKnock = 0, warnT = 0, outT = 0;
  const D = {};
  const wood = new THREE.MeshStandardMaterial({ color: '#a8784c', roughness: .5 }), dark = new THREE.MeshStandardMaterial({ color: '#8d6038', roughness: .55 });
  const metal = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: .8, roughness: .3 });
  const wallM = world.wallPaint || new THREE.MeshStandardMaterial({ color: '#f1e7d8', roughness: .75 });
  // باب البيت: خشب غامق تقيل وحلق أغمق وأكرة نحاس
  const fWood = new THREE.MeshStandardMaterial({ color: '#5b3320', roughness: .42 }), fDark = new THREE.MeshStandardMaterial({ color: '#3e2214', roughness: .5 });
  const fMetal = new THREE.MeshStandardMaterial({ color: '#c9a24a', metalness: .85, roughness: .25 }), chrome = new THREE.MeshStandardMaterial({ color: '#cfd3d6', metalness: .9, roughness: .2 });
  const extM = new THREE.MeshStandardMaterial({ color: '#efe3cf', roughness: .8 });
  const bellM = new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#ffd060', emissiveIntensity: .5 });
  // نسخة 143 (طلب محمد): الباب بيلمع وزرار الجرس بيرمش طول ما في حد واقف برّه بيرن
  const glowC = new THREE.Color('#ffb547');
  [fWood, fDark].forEach(m => { m.emissive = glowC.clone(); m.emissiveIntensity = 0; });
  let glowK = 0;
  function glow(dt, t) {
    const on = !!(ctx.atDoor && ctx.atDoor());
    glowK += Math.max(-dt * 2, Math.min(dt * 2, (on ? 1 : 0) - glowK));
    const p = .5 + .5 * Math.sin(t / 260);
    fWood.emissiveIntensity = glowK * (.18 + .22 * p); fDark.emissiveIntensity = glowK * (.12 + .16 * p);
    bellM.emissiveIntensity = .5 + glowK * (1.4 * p);
  }
  const box = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(edgeBox(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
  const cyl = (p, r, l, m, x, y, z, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, seg), m); o.rotation.x = Math.PI / 2; o.position.set(x, y, z); p.add(o); return o; };
  const label = (text, w, h, bg, fg, px = 64) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w);
    const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = fg; g.font = `bold ${px}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .6 }));
  };

  for (const d of DOORS) {
    const w = d.x1 - d.x0, cx = (d.x0 + d.x1) / 2, id = 'door_' + d.id, F = !!d.front;
    const g = new THREE.Group(); g.position.set(d.x0, 0, d.z);
    // الحتة اللي فوق الباب (كانت فاضية لحد السقف) + حلق الباب
    const header = box(g, w - .15 + .004, H - DH - .04, .15, wallM, w / 2, DH + .04, 0);   // بين طرفين الحيطة بالظبط ومن غير وشوش جانبية، فميبانش خط بينهم (نسخة 230)
    { const G = header.geometry = new THREE.BoxGeometry(w - .15 + .004, H - DH - .04, .15), P = G.attributes.position, N = G.attributes.normal, U = G.attributes.uv; G.setIndex(Array.from(G.index.array).slice(12)); header.updateMatrix(); const V = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).applyMatrix4(header.matrix); U.setXY(i, (V.x + d.x0) / 1.5, (Math.abs(N.getY(i)) > .5 ? V.z + d.z : V.y) / 1.5); } }
    box(g, w + (F ? .16 : .1), F ? .12 : .09, F ? .22 : .19, F ? fDark : dark, w / 2, DH - .02, 0);
    { const pl = F ? .15 : .13; [pl / 2 - (F ? .05 : .03), w - pl / 2 + (F ? .05 : .03)].forEach(x => box(g, pl, DH, F ? .22 : .19, F ? fDark : dark, x, 0, 0)); }   // الحلق مغطي طرف الحيطة كله (كان باين منه شريط فاتح جنب الضلفة)
    const pivot = new THREE.Group(); pivot.position.set(.03, 0, 0); g.add(pivot);
    const pw = w - .06;
    let bolt = null;
    if (!F) {
      box(pivot, pw, DH - .02, .045, wood, pw / 2, .01, 0);
      [.5, 1.32].forEach(y => [-1, 1].forEach(s => box(pivot, pw - .3, .62, .012, dark, pw / 2, y, s * .027)));
      [-1, 1].forEach(s => { const k = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), metal); k.position.set(pw - .09, 1.0, s * .05); pivot.add(k); });
      // الترباس من جوه الحمام
      if (d.bolt) { bolt = box(pivot, .09, .025, .025, metal, pw - .1, 1.22, -.04); }
    } else {
      // ضلفة تقيلة بحشوات بارزة من الناحيتين
      box(pivot, pw, DH - .02, .065, fWood, pw / 2, .01, 0);
      [[.18, .78], [1.06, .8]].forEach(([y, h]) => [-1, 1].forEach(s => {
        box(pivot, pw - .26, h, .014, fDark, pw / 2, y, s * .039);
        box(pivot, pw - .38, h - .12, .01, fWood, pw / 2, y + .06, s * .047);
      }));
      // أكرة (يد) نحاس من الناحيتين + الكالون (فتحة المفتاح) برّه + زرار الكالون من جوه
      [-1, 1].forEach(s => {
        box(pivot, .06, .2, .015, fMetal, pw - .1, .9, s * .042);
        box(pivot, .14, .025, .03, fMetal, pw - .15, 1.02, s * .06);
      });
      cyl(pivot, .018, .02, chrome, pw - .1, .86, .05);
      bolt = box(pivot, .05, .05, .03, fMetal, pw - .1, .78, -.05);
      // العين السحرية
      cyl(pivot, .016, .075, chrome, pw / 2, 1.55, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.02, .006, 6, 14), chrome); ring.position.set(pw / 2, 1.55, -.038); pivot.add(ring);
      // برّه: جرس جنب الباب، نمرة البيت فوقه، ودواسة قدام الباب
      const out = new THREE.Group(); out.position.set(0, 0, .085); g.add(out);
      box(out, .08, .12, .02, chrome, w + .3, 1.28, 0);
      cyl(out, .018, .015, bellM, w + .3, 1.34, .012);
      const plate = label('١٢', .26, .2, '#1e3a5f', '#ffffff', 120); plate.position.set(w + .32, 1.95, .005); out.add(plate);
      const mat = new THREE.Group(); mat.position.set(w / 2, 0, .5); g.add(mat);
      box(mat, 1.05, .018, .58, new THREE.MeshStandardMaterial({ color: '#6b4a2e', roughness: 1 }), 0, 0, 0);
      const mt = label('أهلاً', .8, .36, '#8a6440', '#f3dfb8', 92); mt.rotation.x = -Math.PI / 2; mt.position.set(0, .02, 0); mat.add(mt);
    }
    world.root.add(g);
    // نسخة بالحجم الكامل للحسابات (الاستغماية بتشوف من خلالها حتى لو الحيطة متقصوصة قدام الكاميرا)
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(pw, DH, .05)); proxy.matrixAutoUpdate = false;
    const seg = world.walls.find(s => s.ax === 'x' && s.pos === d.z);
    const it = { id, name: d.name, actions: [], spots: [{ ax: cx, az: d.z + .75, px: cx, pz: d.z + .75, py: 0, ry: Math.PI }, { ax: cx, az: d.z - .75, px: cx, pz: d.z - .75, py: 0, ry: 0 }], x: cx, z: d.z, ry: 0, obj: g, dyn: true };
    world.items[id] = it;
    g.traverse(o => { if (o.isMesh) { o.userData.item = id; world.pickables.push(o); } });
    D[d.id] = { ...d, w, cx, g, pivot, bolt, proxy, seg, it, header, a: d.shut ? 0 : 1, th: d.shut ? 0 : OPEN, w1: 0, dir: 1, blocked: false, was: d.shut ? 0 : 1 };
  }
  const FD = D.front;

  const S = id => ({ shut: DOORS.find(d => d.id === id).shut, lock: null, ...(st[id] || {}) });
  const chars = () => (ctx.chars() || []).filter(c => c && c.root && c.root.visible);
  const myRoom = () => { const m = ctx.me(); return m ? roomOf(m.pos.x, m.pos.z) : 'out'; };
  const partnerName = () => ctx.partner()?.data?.name || 'حبيبك';
  const meIn = () => { const m = ctx.me(); return !!m && inHouse(m.pos.x, m.pos.z); };
  const partnerIn = () => { const p = ctx.partner(); const c = p && (p.char || p); return !!(c && c.pos && c.root && c.root.visible && inHouse(c.pos.x, c.pos.z)); };
  const fLocked = () => !!S('front').lock || !!(ctx.thiefLock && ctx.thiefLock());

  /* ---------- قايمة الباب ---------- */
  function frontActions() {
    const s = S('front'), a = [], I = world.items, inside = meIn();
    // وقت الحرامي: قفل الحرامي هو قفل الباب
    if (I.thdoor) return I.thdoor.actions.slice();
    if (inside && I.frontdoor) a.push(...I.frontdoor.actions);
    if (inside) a.push({ id: 'peek', dr: 1, label: 'بُص من العين السحرية 👁️' });
    if (s.lock) {
      if (inside) a.push({ id: 'funlock', dr: 1, label: 'افتح الكالون 🔓' });
      else { a.push({ id: 'keyopen', dr: 1, label: 'افتح بالمفتاح 🔑' }); if (partnerIn()) a.push({ id: 'bell', dr: 1, label: 'رن الجرس 🔔' }); }
    } else {
      a.push(s.shut ? { id: 'open', dr: 1, label: 'سيب الباب مفتوح 🚪' } : { id: 'shut', dr: 1, label: 'اقفل الباب 🚪' });
      if (inside) a.push({ id: 'flock', dr: 1, label: 'اقفل بالمفتاح 🔑' });
      else if (s.shut && partnerIn()) a.push({ id: 'bell', dr: 1, label: 'رن الجرس 🔔' });
    }
    return a;
  }
  const letIn = s => { const k = net.now() - (s.let || 0); return k >= -2000 && k < 4500; };
  const waiting = d => performance.now() - (d.waitT || -1e9) < 1500;
  function refreshActions() {
    for (const d of Object.values(D)) {
      if (d.front) { d.it.actions = frontActions(); if (waiting(d)) d.it.actions.unshift({ id: 'letin', dr: 1, label: `افتح ${d.waitN}` }); continue; }
      const s = S(d.id), a = [];
      if (d.bolt && s.lock) {
        if (s.lock === uid()) a.push({ id: 'unlock', dr: 1, label: 'افتح الترباس 🔓' });
        else a.push({ id: 'knock', dr: 1, label: 'اخبط على الباب ✊' });
      } else {
        a.push(s.shut ? { id: 'open', dr: 1, label: 'سيب الباب مفتوح 🚪' } : { id: 'shut', dr: 1, label: 'اقفل الباب 🚪' });
        if (d.bolt && myRoom() === d.id) a.push({ id: 'lock', dr: 1, label: 'اقفل بالترباس 🔒' });
        if (d.bolt && myRoom() !== d.id && s.shut) a.push({ id: 'knock', dr: 1, label: 'اخبط على الباب ✊' });
      }
      if (waiting(d)) a.unshift({ id: 'letin', dr: 1, label: `افتح ${d.waitN}` });
      d.it.actions = a;
    }
  }
  const set = (id, v) => { st[id] = { ...(st[id] || {}), ...v }; syncGrid(); net.update('doors/' + id, v); };
  // مسك الباب مفتوح شوية (الضيوف داخلين، الطيار): لو مقفول بالمفتاح بيتفتح الكالون الأول
  function hold(id, ms = 5000) {
    const d = D[id]; if (!d) return;
    if (S(id).lock) { set(id, { lock: null }); sfx('latch', { at: { x: d.cx, z: d.z }, vol: .8 }); }
    d.holdT = performance.now() + ms;
  }
  function act(aid, item) {
    const d = Object.values(D).find(q => q.it === item); if (!d) return;
    const me = ctx.me(), inside = d.front ? meIn() : myRoom() === d.id, sp = d.it.spots[inside ? 1 : 0];
    const go = fn => { if (Math.hypot(me.pos.x - sp.ax, me.pos.z - sp.az) < .6) fn(); else if (!ctx.walkTo(sp.ax, sp.az, fn)) fn(); };
    // الفتح والقفل والترباس من مكانك على طول، من غير ما تمشي للباب (المشي ليه كان بيفتّحه نص فتحة ويقفل) (نسخة 118)
    const now = fn => fn();
    const at = { x: d.cx, z: d.z };
    if (aid === 'letin') go(() => { me.face(d.cx, d.z); if (S(d.id).lock) sfx('latch', { at, vol: .8 }); set(d.id, { let: net.now(), lock: null }); });
    if (aid === 'open') now(() => { set(d.id, { shut: false, lock: null }); toast('سبت الباب مفتوح 🚪', 1500); });
    if (aid === 'shut') now(() => { set(d.id, { shut: true }); toast('قفلت الباب 🚪', 1500); });
    if (aid === 'lock') now(() => { autoB = false; set(d.id, { shut: true, lock: uid() }); sfx('latch', { vol: .8 }); toast('قفلت الحمام بالترباس 🔒 محدش هيدخل', 2200); });
    if (aid === 'unlock') now(() => { set(d.id, { lock: null }); sfx('latch', { vol: .8 }); toast('فتحت الترباس 🔓', 1500); });
    // باب البيت بالمفتاح: الكالون بيلف مرتين
    if (aid === 'flock') now(() => { set('front', { shut: true, lock: uid() }); sfx('latch', { at, vol: .9 }); setTimeout(() => sfx('latch', { at, vol: .7 }), 260); toast('قفلت باب البيت بالمفتاح 🔑 محدش هيدخل من برّه', 2200); });
    if (aid === 'funlock') now(() => { set('front', { lock: null }); sfx('latch', { at, vol: .9 }); setTimeout(() => sfx('latch', { at, vol: .7 }), 260); toast('فتحت الكالون 🔓', 1500); });
    if (aid === 'keyopen') go(() => {
      me.face(d.cx, d.z); sfx('latch', { at, vol: .9 }); setTimeout(() => sfx('latch', { at, vol: .7 }), 300);
      setTimeout(() => { set('front', { lock: null }); toast('فتحت بالمفتاح 🔑', 1500); }, 600);
    });
    if (aid === 'bell') go(() => {
      me.face(d.cx, d.z); sfx('doorbell', { at, far: 45, near: 6, vol: 1.1 });
      net.update('doors', { knock: { room: 'front', bell: 1, by: uid(), name: ctx.myName ? ctx.myName() : '', g: ctx.myG ? ctx.myG() : '', t: net.now() } });
    });
    if (aid === 'peek') go(() => { me.face(d.cx, d.z + 2); ctx.peek && ctx.peek(); });
    if (aid === 'knock') go(() => {
      me.face(d.cx, d.z); sfx('knock', { at });
      net.update('doors', { knock: { room: d.id, by: uid(), name: ctx.myName ? ctx.myName() : '', g: ctx.myG ? ctx.myG() : '', t: net.now() } });
    });
  }

  /* ---------- الحيطة: الباب المقفول بالترباس أو بالمفتاح ---------- */
  function syncGrid() {
    for (const d of Object.values(D)) {
      const s = S(d.id), block = d.front ? !!s.lock : !!(d.bolt && s.lock);
      if (block !== d.blocked) { d.blocked = block; (block ? world.grid.blockRect : world.grid.unblockRect).call(world.grid, d.cx, d.z, d.w, .3, 0, .08); }
    }
  }
  // ماشي ناحية الباب ورايح للناحية التانية (عشان الباب ميتفتحش لحد معدّي جنبه)
  const crossing = (c, d) => {
    if (c.mode !== 'walk') return false;
    const side = Math.sign(c.pos.z - d.z) || 1;
    for (const q of c.path || []) {
      const qx = q.x !== undefined ? q.x : q[0], qz = q.y !== undefined ? q.y : q[1];
      if ((Math.sign(qz - d.z) || 1) !== side && Math.abs(qx - d.cx) < 2.5) return true;
    }
    return false;
  };

  /* ---------- الضلفة حاجة صلبة (نسخة 176، طلب محمد) ---------- */
  // الباب مبيعدّيش من جوه حد: بيقف عند الجسم، وبيتفتح بعيد عن اللي بيفتحه، ومبيقفلش وحد واقف في سكته.
  // ولو حد واقف في سكة الفتح من الناحيتين بياخد خطوة على جنب. وكل ده بيتحسب من مكان الجسم اللي باين فعلًا
  const PAD = .085, bods = [];
  function bodies() {
    bods.length = 0;
    eachBody(o => {
      let x, z, r;
      if (o.apart) { const i = o.apart(); if (!i || (i.y || 0) > .5) return; x = i.x; z = i.z; r = i.r; }
      else {
        const p = o.root && o.root.position; if (!p || !o.root.visible || !o.root.parent || p.y > .5 || o.noApart || ['sleep', 'lie', 'nap', 'ride', 'drive', 'swing', 'soak', 'hide'].includes(o.mode)) return;
        x = p.x; z = p.z; r = .235;
      }
      if (o.nud) { x += o.nud.x; z += o.nud.z; }
      if (x < -9 || x > 9 || z < -3 || z > 9) return;
      bods.push({ o, x, z, R: r + (o.apart ? .035 : PAD) });
    });
    return bods;
  }
  // الزوايا اللي الضلفة لو وقفت فيها تبقى جوه الجسم ده [من، إلى]، أو null لو بعيد عنها
  const _iv = [0, 0];
  function span(d, b) {
    const X = b.x - d.x0 - .03, Z = b.z - d.z, q = Math.hypot(X, Z), L = d.w - .06, R = b.R; if (q > L + R || q < .02) return null;
    let al = q > R ? Math.asin(R / q) : Math.PI / 2; if (q * Math.cos(al) > L) al = Math.acos(Math.max(-1, Math.min(1, (q * q + L * L - R * R) / (2 * q * L))));
    const ph = Math.atan2(-Z, X); _iv[0] = ph - al; _iv[1] = ph + al; return _iv;
  }
  // حد واقف في سكة الضلفة من ناحية s (1 = جوه الأوضة، -1 = الناحية التانية)
  const inSweep = (d, b, s) => { const v = span(d, b); if (!v) return false; const lo = s > 0 ? v[0] : -v[1], hi = s > 0 ? v[1] : -v[0]; return hi > .12 && lo < OPEN - .02; };
  const dist = (d, x, z) => { const c = Math.cos(d.th), n = -Math.sin(d.th), X = x - d.x0 - .03, Z = z - d.z, t = Math.max(0, Math.min(d.w - .06, X * c + Z * n)); return Math.hypot(X - c * t, Z - n * t); };
  // خطوة بالجويستيك أو في الطريق هتدخّل الجسم في الضلفة؟ (الخروج منها مسموح دايمًا فمحدش بيتزنق)
  function hits(x, z, p, rest) {
    if (!p) return false;
    for (const d of Object.values(D)) { if (Math.abs(z - d.z) > 1.6 || (rest && Math.abs(d.th) > 1.25) || d.a < .02) continue; const n = dist(d, x, z); if (n < .235 + PAD && n < dist(d, p.x, p.z) - 1e-4) return true; }
    return false;
  }
  // للقاعدة بتاعة الأجسام (apart.js): الضلف مكانها دلوقتي
  const segs = Object.values(D).map(d => ({ x: d.x0 + .03, z: d.z, c: 1, n: 0, L: d.w - .06, d }));
  const leaves = () => { for (const q of segs) { q.c = Math.cos(q.d.th); q.n = -Math.sin(q.d.th); } return segs; };
  // الطريق بيلف حوالين الضلفة المفتوحة بدل ما يعدّي من مكانها (نسخة 190): الضيف كان داخل ولافف شمال جوه الباب
  const cross = (ax, az, bx, bz, cx, cz, dx, dz) => { const o = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return o(ax, az, bx, bz, cx, cz) * o(ax, az, bx, bz, dx, dz) < 0 && o(cx, cz, dx, dz, ax, az) * o(cx, cz, dx, dz, bx, bz) < 0; };
  function around(P) {
    if (!P || P.length < 2) return P;
    for (const d of Object.values(D)) {
      if (d.blocked) continue; const hx = d.x0 + .03, L = d.w - .06; let k = -1, dir = 0;
      for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1]; if ((az > d.z) === (bz > d.z)) continue; const X = ax + (bx - ax) * (d.z - az) / (bz - az); if (X < d.x0 - .1 || X > d.x1 + .1) continue; k = i; dir = az > d.z ? 1 : -1; break; }
      const open = Math.abs(d.th) > .6; if (k < 0 && !open) continue;
      const th = open ? d.th : dir * OPEN, ux = Math.cos(th), uz = -Math.sin(th), tx = hx + ux * L, tz = d.z + uz * L;
      for (let i = 0; i + 1 < P.length; i++) {
        const [ax, az] = P[i], [bx, bz] = P[i + 1]; if (!cross(ax, az, bx, bz, hx - ux * .05, d.z - uz * .05, tx + ux * .30, tz + uz * .30)) continue;
        const W = [tx + ux * .36, tz + uz * .36]; if (!world.grid.freeAt(W[0], W[1])) break;
        const add = [], thru = (az > d.z) !== (bz > d.z);
        // داخل أو خارج من الفتحة: يعدّي من نصها الأول وبعدين يلف حوالين طرف الضلفة
        const mid = [d.cx + .1, d.z + uz * .35]; if (thru) { const inn = Math.sign(bz - d.z) === Math.sign(uz); add.push(...(inn ? [mid, W] : [W, mid])); } else add.push(W);
        P.splice(i + 1, 0, ...add); break;
      }
    }
    return P;
  }
  if (!world.grid._door) { world.grid._door = 1; const f0 = world.grid.find.bind(world.grid); world.grid.find = (...a) => { const p = f0(...a); try { return around(p); } catch { return p; } }; }
  // حد لازم يوسّع: أقرب مكان فاضي برّه سكة الضلفة
  function aside(d, b, s) {
    const t = performance.now(); if (b.o.evt && b.o.evt.t > t) return; const L = d.w - .06 + b.R + .06, hx = d.x0 + .03; let best = null, bd = 9;
    const on = b.z - d.z, sd = Math.abs(on) > .2 ? Math.sign(on) : -s;
    const tryAt = (x, z) => { const k = Math.hypot(x - b.x, z - b.z); if (k < bd && world.grid.freeAt(x, z) && (Math.sign(z - d.z) === sd) && Math.abs(z - d.z) > .4) { bd = k; best = [x, z]; } };
    for (let a = .1; a < 2.6; a += .16) tryAt(hx + Math.cos(a) * L, d.z + sd * Math.sin(a) * L);
    for (let q = .45; q < 1.5; q += .2) tryAt(hx - b.R - .08, d.z + sd * q);
    if (!best) return;
    if (b.o === ctx.me()) { if (ctx.stepAside && ctx.stepAside(best[0], best[1])) b.o.evt = { t: t + 900 }; }
    else b.o.evt = { t: t + 700, x: best[0] - b.x + (b.o.nud ? b.o.nud.x : 0), z: best[1] - b.z + (b.o.nud ? b.o.nud.z : 0) };
  }
  // حركة الضلفة في اللقطة دي
  function swing(d, dt, want, t, locked, opener) {
    const near = bods.filter(b => Math.abs(b.z - d.z) < 1.6 && b.x > d.x0 - .6 && b.x < d.x1 + .7);
    if (Math.abs(d.th) < .03 && want) {
      const away = opener || 1, oA = near.some(b => inSweep(d, b, away)), oB = oA && near.some(b => inSweep(d, b, -away));
      d.dir = oA && !oB ? -away : away; d.occ = oA && oB;
    }
    if (!want && !locked && near.some(b => { const v = span(d, b); if (!v) return false; const s = Math.sign(d.th) || 1, lo = s > 0 ? v[0] : -v[1], hi = s > 0 ? v[1] : -v[0]; return Math.abs(d.th) > .04 && hi > -.1 && lo < Math.abs(d.th) + .05; })) want = 1;   // مبيقفلش على حد
    const goal = want ? d.dir * OPEN : 0, wmax = 3.1;
    d.w1 += (Math.max(-wmax, Math.min(wmax, (goal - d.th) * 7)) - d.w1) * Math.min(1, dt * 14);
    let th = d.th + d.w1 * dt; if ((goal - d.th) * (goal - th) < 0 || Math.abs(goal - th) < .002) { th = goal; d.w1 = 0; }
    let stop = null;
    if (Math.abs(d.th) > .001 || Math.abs(th) > .001) for (const b of near) {
      const v = span(d, b); if (!v) continue; const [lo, hi] = v;
      if (d.th > lo + .004 && d.th < hi - .004) {
        // الجسم داس على الضلفة وهو ماشي: بيزقها قدامه لأقرب ناحية
        if (locked && Math.abs(d.th) < .05) continue; const up = hi - d.th < d.th - lo, to = up ? hi : lo; if (Math.abs(to) > OPEN + .12) continue; const m = 7 * dt; th = d.th + Math.max(-m, Math.min(m, to - d.th)); d.w1 = 0;
      } else if (th > d.th && lo >= d.th - .004 && lo < th) { th = Math.max(d.th, lo); stop = b; d.w1 = 0; }
      else if (th < d.th && hi <= d.th + .004 && hi > th) { th = Math.min(d.th, hi); stop = b; d.w1 = 0; }
    }
    d.th = Math.max(-OPEN - .12, Math.min(OPEN + .12, th)); d.a = Math.min(1, Math.abs(d.th) / OPEN);
    // الباب عايز يتفتح (أو اتقفل بالترباس) وحد واقف في السكة: ياخد خطوة على جنب
    if (stop && ((want && d.a < .9) || locked)) aside(d, stop, d.dir);
  }

  /* ---------- كل فريم ---------- */
  const _k = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _s = new THREE.Vector3(1, 1, 1);
  let refT = 0;
  function update(dt) {
    if ((refT -= dt) <= 0) { refT = .3; refreshActions(); }
    syncGrid();
    const cs = chars(), me = ctx.me(), t = performance.now(); bodies();
    glow(dt, t);
    // اللي داخل من باب مقفول بيبطّأ خطوته لحد ما إيده تمسك الأُكرة والباب يتفتح (نسخة 152)
    for (const c of cs) {
      let slow = false;
      if (c.mode === 'walk' && c.path && c.path.length && c.speed !== undefined) for (const d of Object.values(D)) { if (d.a > .5 || d.blocked || !S(d.id).shut) continue; const r = Math.hypot(c.pos.x - d.cx, c.pos.z - d.z); if (r < 1.2 && r > .35 && crossing(c, d)) { slow = d.id || true; break; } }
      if (slow) { c._spk = .4; c._dsp = slow; } else if (c._dsp) { c._spk = 1; c._dsp = 0; }
    }
    for (const d of Object.values(D)) {
      const s = S(d.id), locked = d.front ? fLocked() : !!(d.bolt && s.lock);
      // ترباس الحمام: الباب بيبقى حيطة لأي حد (حتى اللي قافله لازم يفتح الترباس الأول) (نسخة 114، طلب محمد)
      const block = d.blocked;
      let want;
      if (d.front) {
        // باب البيت: بيتفتح لحد داخل أو خارج، ومش بيتقفل وحد واقف في الفتحة
        const near = cs.some(c => { const r = Math.hypot(c.pos.x - d.cx, c.pos.z - d.z); return r < FNEAR && (r < .92 || !(c.path && c.path.length)) && crossing(c, d); });
        const inGap = cs.some(c => Math.abs(c.pos.x - d.cx) < d.w / 2 + .1 && Math.abs(c.pos.z - d.z) < .45);
        const held = t < (d.holdT || 0) || letIn(s), req = t - (d.req || 0) < 900;
        want = locked ? 0 : !s.shut ? 1 : near || inGap || held || req ? 1 : 0;
        d.why = near ? 'near' : inGap ? 'gap' : held ? 'hold' : req ? 'req' : '';
      } else {
        // الباب بيتفتح بس لحد ماشي ناحيته، مش لحد واقف جنبه
        const near = cs.some(c => { if (c.mode !== 'walk') return false; const r = Math.hypot(c.pos.x - d.cx, c.pos.z - d.z); return r < NEAR && (r < .85 || !(c.path && c.path.length)); });
        want = locked ? 0 : !s.shut ? 1 : near || t < (d.holdT || 0) || letIn(s) || t - (d.req || 0) < 600 ? 1 : 0;
      }
      const prev = d.a;
      if (d.a > .5 && t - (d.waitT || -1e9) < 1500) d.holdT = Math.max(d.holdT || 0, t + 2600);   // اللي مستني يلحق يعدّي
      let op = 0, od = 2.4; for (const c of cs) { const r = Math.hypot(c.pos.x - d.cx, c.pos.z - d.z); if (r < od && (c.mode === 'walk' || c === me)) { od = r; op = c.pos.z > d.z ? 1 : -1; } }
      if (t - (d.req || 0) < 900 && d.reqS) op = d.reqS;
      swing(d, dt, want, t, locked, op);
      if (want === 1 && prev < .05 && d.a >= .05) sfx('doorOpen', { at: { x: d.cx, z: d.z }, vol: d.front ? .6 : .45 });
      if (want === 0 && prev > .12 && d.a <= .12) sfx('doorClose', { at: { x: d.cx, z: d.z }, vol: d.front ? .75 : .55 });
      d.pivot.rotation.y = d.th;
      // حد بيحاول يفتح باب مقفول بالترباس: الأُكرة بتتهز شوية والباب مبيتحركش
      if (locked && t - (d.rattle || 0) < 350) d.pivot.rotation.y = Math.sin(t / 18) * .008;
      if (d.bolt && !d.front) d.bolt.position.x = d.w - .06 - .1 - (locked ? .05 : 0);
      if (d.bolt && d.front) d.bolt.rotation.z = locked ? Math.PI / 4 : 0;
      // الباب نفسه دايمًا باين بطوله حتى لو الحيطة اتقصت قدام الكاميرا (نسخة 113، طلب محمد)،
      // والحتة اللي فوقه بس هي اللي بتختفي مع الحيطة
      const sc = d.seg ? d.seg.s : 1; d.header.visible = sc > .7;
      _v.set(d.x0 + .03, DH / 2 + .01, d.z);
      _q.setFromAxisAngle(_y, d.th);
      const off = new THREE.Vector3((d.w - .06) / 2, 0, 0).applyQuaternion(_q);
      d.proxy.matrix.compose(_v.add(off), _q, _s); d.proxy.matrixWorld.copy(d.proxy.matrix);
      if (block && me && Math.hypot(me.pos.x - d.cx, me.pos.z - d.z) < 1.4 && !(ctx.wcBusy && ctx.wcBusy()) && (warnT -= dt) <= 0) {
        warnT = 6;
        if (d.front) toast(meIn() ? 'باب البيت مقفول بالمفتاح 🔑 دوس على الباب وافتح الكالون' : 'باب البيت مقفول بالمفتاح 🔑 دوس على الباب وافتح بمفتاحك', 2600);
        else toast(s.lock === uid() ? 'الباب مقفول بالترباس 🔒 دوس على الباب وافتح الترباس الأول' : `الحمام مقفول 🔒 ${partnerName()} جوه، اخبط على الباب ✊`, 2600);
      }
    }
    // لو اللي قافل الترباس خرج من الحمام بأي طريقة، الترباس يتفتح
    const b = S('bath');
    if (b.lock === uid()) { if (myRoom() !== 'bath') { if ((outT += dt) > 1.2) { outT = 0; set('bath', { lock: null }); } } else outT = 0; }
  }

  /* ---------- الشبكة ---------- */
  function onNet(v) {
    st = v || {};
    syncGrid();
    const k = st.knock;
    if (k && k.t !== lastKnock) {
      lastKnock = k.t;
      if (k.by !== uid() && net.now() - k.t < 8000) {
        const d = D[k.room] || FD, mine = k.room === 'front' ? meIn() : myRoom() === k.room;
        const who = k.name || partnerName(), f = k.g === 'f';
        if (k.bell) { sfx('doorbell', { at: { x: d.cx, z: d.z + .1 }, far: 45, near: 6, vol: 1.1 }); toast(`🔔 ${who} ${f ? 'بترن' : 'بيرن'} جرس الباب، ${f ? 'افتحلها' : 'افتحله'}`, 3000); }
        else { sfx('knock', { at: { x: d.cx, z: d.z }, vol: mine ? 1 : .7 }); toast(`${who} ${f ? 'بتخبط' : 'بيخبط'} على ${k.room === 'bath' ? 'باب الحمام' : 'الباب'} ✊🚪`, 2600); ctx.onKnock && ctx.onKnock(k); }
      }
    }
    refreshActions();
  }

  /* ---------- مع باقي اللعبة ---------- */
  // الصوت اللي جاي من أوضة تانية بيوطى لو الباب اللي في النص مقفول، واللي جاي من برّه البيت بيوطى لو باب البيت مقفول
  const muffle = (lx, lz, x, z) => {
    const a = roomOf(lx, lz), b = roomOf(x, z);
    if (a === b) return 1;
    let f = 1;
    if (a === 'out' || b === 'out') { const r = a === 'out' ? b : a; if (FD.a < .5) f *= .6; if (D[r] && D[r].a < .5) f *= .3; return f; }
    for (const r of [a, b]) if (D[r] && D[r].a < .5) f *= .3;
    return f;
  };
  // الأوضة بابها مقفول (للحرامي)
  const shutRoom = (x, z) => { const r = roomOf(x, z), d = D[r]; return !!(d && S(r).shut); };
  const occ = () => Object.values(D).map(d => d.proxy);
  // الباب المقفول أو اللي لسه بيتفتح صلب: مينفعش تعدّي منه لحد ما يتفتح
  // وأي حد بيخبط فيه (حتى لو مش في القايمة) الباب بيتفتحله لو مش مقفول بالترباس أو بالمفتاح
  const blocks = (x, z) => {
    for (const d of Object.values(D)) if (Math.abs(z - d.z) < .32 && x > d.x0 - .05 && x < d.x1 + .05 && d.a < .55) {
      const t = performance.now();
      const locked = d.front ? fLocked() : d.bolt && S(d.id).lock;
      d.reqS = z > d.z ? 1 : -1;
      if (locked && !d.front && autoB && freeMe()) d.req = t;   // التواليت قفله لوحده وهو خارج بالجويستيك
      else if (locked) { if (t - (d.rattle || 0) > 1500) { d.rattle = t; sfx('latch', { at: { x: d.cx, z: d.z }, vol: .35 }); } }
      else d.req = t;
      return true;
    }
    return false;
  };
  // القطة والكلب والأبواب (نسخة 265): الباب اللي لسه بيتقفل بيزقوه ويعدّوا، والمقفول خالص بيستنوا قدامه لحد ما حد يفتحلهم
  // (x, z) النقطة اللي قدام الحيوان. بترجع null لو السكة فاضية، وبيانات الباب لو مقفول
  const doorAt = (x, z) => { for (const d of Object.values(D)) if (Math.abs(z - d.z) < .32 && x > d.x0 - .05 && x < d.x1 + .05 && d.a < .55) return d; return null; };
  const isLocked = d => d.front ? fLocked() : !!(d.bolt && S(d.id).lock);
  // (ux, uz) اتجاه المشي، reach طول الحيوان لقدام، path باقي السكة
  function petDoor(px, pz, ux, uz, reach, who, path) {
    const d = doorAt(px + ux * reach, pz + uz * reach); if (!d || (path && !path.some(q => (q[1] > d.z) !== (pz > d.z)))) return null;
    const t = performance.now(), inGap = Math.abs(pz - d.z) < .3;
    if (!isLocked(d) && (inGap || !S(d.id).shut || d.a > .04 || t - (d.req || 0) < 500)) { d.reqS = pz > d.z ? 1 : -1; d.req = t; return inGap ? null : { id: d.id, name: d.name, x: d.cx, z: d.z, push: true }; }
    wait4(d, who); return { id: d.id, name: d.name, x: d.cx, z: d.z, shut: true };
  }
  function wait4(d, who) { d.waitT = performance.now(); d.waitN = who || ''; }
  // نفس الكلام من غير ما الباب يتأثر (وهما بيختاروا يروحوا فين)
  const shutAt = (x, z) => { const d = doorAt(x, z); return !!(d && (S(d.id).shut || isLocked(d))); };
  // إيلين: أول باب مقفول على السكة بينها وبين النقطة الجاية وقريب منها
  function kidDoor(x, z, tx, tz, r = .62) {
    for (const d of Object.values(D)) {
      if (d.a >= .6 || Math.abs(z - d.z) > r || Math.abs(x - d.cx) > d.w / 2 + .35) continue;
      if ((z > d.z) === (tz > d.z) && Math.abs(tz - d.z) > .12) continue;
      if (!S(d.id).shut && !isLocked(d)) { d.req = performance.now(); d.reqS = z > d.z ? 1 : -1; }
      const s = z > d.z ? 1 : -1; _k.set(d.w - .06 - .075, 1.0, s * .065).applyAxisAngle(_y, d.pivot.rotation.y); d.pivot.parent.updateMatrixWorld(true); d.pivot.getWorldPosition(_v2); _k.add(_v2); _k.y = 1.0;
      return { id: d.id, x: d.cx, z: d.z, a: d.a, side: s, locked: isLocked(d), knob: _k, open: () => { d.req = performance.now(); d.reqS = s; d.holdT = performance.now() + 2600; }, wait: n => wait4(d, n) };
    }
    return null;
  }
  // باب البيت مفتوح قد ايه (لصوت الشارع جوه)
  const frontOpen = () => FD.a;
  const frontLocked = () => fLocked();
  const dbg = () => ({ st, D, roomOf, muffle, cs: () => chars().map(c => [c.name || '?', c.mode, +c.pos.x.toFixed(2), +c.pos.z.toFixed(2), (c.path || []).length]) });
  // للتواليت (نسخة 149): الباب نفسه ومين قافل الترباس
  // جوه الحمام والترباس مقفول وعايز تخرج: بيتفتح لوحده (نسخة 166)
  let autoB = false; const autoBolt = () => { autoB = true; };   // الترباس اللي بيتقفل لوحده مع التواليت
  const freeMe = () => {
    const d = D.bath; if (!d || !S('bath').lock || myRoom() !== 'bath') return false;
    autoB = false; set('bath', { lock: null }); if (d.blocked) { d.blocked = false; world.grid.unblockRect(d.cx, d.z, d.w, .3, 0, .08); }
    sfx('latch', { at: { x: d.cx, z: d.z }, vol: .8 }); return true;
  };
  const door = id => D[id] || null, lockOf = id => S(id).lock || null;
  // إيلين والأبواب (نسخة 189): الصغيرة مبتفتحش باب مقفول، والكبيرة بتفتحه زي أي حد
  const kidPass = (px, pz, P, big) => {
    for (const [x, z] of P) {
      for (const d of Object.values(D)) {
        if (d.a > .8 || (px === x && pz === z) || (pz > d.z) === (z > d.z)) continue;
        const X = px + (x - px) * (d.z - pz) / (z - pz); if (Math.abs(X - d.cx) > d.w / 2 + .4) continue;
        if (d.front ? (z > d.z && !big) || fLocked() : S(d.id).shut && (!big || (d.bolt && S(d.id).lock))) return false;
      }
      px = x; pz = z;
    }
    return true;
  };
  return { update, petDoor, shutAt, kidDoor, kidPass, hits, leaves, act, hold, listen: () => net.on('doors', onNet), muffle, shutRoom, occ, blocks, dbg, roomOf, frontOpen, frontLocked, door, lockOf, freeMe, autoBolt };
}
