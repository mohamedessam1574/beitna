// 🚪 أبواب جوه البيت: أوضة النوم والحمام وأوضة النونة (نسخة 111، طلب محمد)
// الباب بيتفتح بالراحة لما حد يقرّب ويتقفل وراه، وتقدر تسيبه مفتوح على طول أو مقفول، والاتنين بيشوفوه زي بعض.
// الحمام بيتقفل بالترباس من جوه، والتاني يقدر يخبط. الباب المقفول بيوطّي الصوت اللي جاي من برّه، وبيداري في الاستغماية،
// والحرامي مبيدخلش أوضة بابها مقفول.
import * as THREE from 'three';

const DOORS = [
  { id: 'bed', name: 'باب أوضة النوم 🚪', x0: -5.6, x1: -4.4, shut: false },
  { id: 'bath', name: 'باب الحمام 🚪', x0: .4, x1: 1.6, shut: true, bolt: true },
  { id: 'baby', name: 'باب أوضة النونة 🚪', x0: 4.9, x1: 6.1, shut: false },
];
const H = 2.6, DH = 2.04, OPEN = 1.5, NEAR = 1.35;
// الأوضة من المكان: main = الصالة والمطبخ (مفتوحين على بعض)
export const roomOf = (x, z) => Math.abs(x) > 8 || Math.abs(z) > 6 ? 'out' : z >= 0 ? 'main' : x < -1 ? 'bed' : x < 3 ? 'bath' : 'baby';

export function initDoors(ctx) {
  const { world, net, sfx, toast } = ctx;
  const uid = () => net.uid || 'me';
  let st = {}, lastKnock = 0, warnT = 0, outT = 0;
  const D = {};
  const wood = new THREE.MeshStandardMaterial({ color: '#a8784c', roughness: .5 }), dark = new THREE.MeshStandardMaterial({ color: '#8d6038', roughness: .55 });
  const metal = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: .8, roughness: .3 });
  const wallM = world.wallPaint || new THREE.MeshStandardMaterial({ color: '#f1e7d8', roughness: .75 });
  const box = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };

  for (const d of DOORS) {
    const w = d.x1 - d.x0, cx = (d.x0 + d.x1) / 2, id = 'door_' + d.id;
    const g = new THREE.Group(); g.position.set(d.x0, 0, 0);
    // الحتة اللي فوق الباب (كانت فاضية لحد السقف) + حلق الباب
    const header = box(g, w, H - DH - .04, .15, wallM, w / 2, DH + .04, 0);
    box(g, w + .1, .07, .19, dark, w / 2, DH, 0);
    box(g, .06, DH, .19, dark, .0, 0, 0); box(g, .06, DH, .19, dark, w, 0, 0);
    const pivot = new THREE.Group(); pivot.position.set(.03, 0, 0); g.add(pivot);
    const pw = w - .06;
    box(pivot, pw, DH - .02, .045, wood, pw / 2, .01, 0);
    [.5, 1.32].forEach(y => [-1, 1].forEach(s => box(pivot, pw - .3, .62, .012, dark, pw / 2, y, s * .027)));
    [-1, 1].forEach(s => { const k = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), metal); k.position.set(pw - .09, 1.0, s * .05); pivot.add(k); });
    // الترباس من جوه الحمام
    let bolt = null;
    if (d.bolt) { bolt = box(pivot, .09, .025, .025, metal, pw - .1, 1.22, -.04); }
    world.root.add(g);
    // نسخة بالحجم الكامل للحسابات (الاستغماية بتشوف من خلالها حتى لو الحيطة متقصوصة قدام الكاميرا)
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(pw, DH, .05)); proxy.matrixAutoUpdate = false;
    const seg = world.walls.find(s => s.ax === 'x' && s.pos === 0);
    const it = { id, name: d.name, actions: [], spots: [{ ax: cx, az: .75, px: cx, pz: .75, py: 0, ry: Math.PI }, { ax: cx, az: -.75, px: cx, pz: -.75, py: 0, ry: 0 }], x: cx, z: 0, ry: 0, obj: g, dyn: true };
    world.items[id] = it;
    g.traverse(o => { if (o.isMesh) { o.userData.item = id; world.pickables.push(o); } });
    D[d.id] = { ...d, w, cx, g, pivot, bolt, proxy, seg, it, header, a: d.shut ? 0 : 1, blocked: false, was: d.shut ? 0 : 1 };
  }

  const S = id => ({ shut: DOORS.find(d => d.id === id).shut, lock: null, ...(st[id] || {}) });
  const chars = () => (ctx.chars() || []).filter(c => c && c.root && c.root.visible);
  const myRoom = () => { const m = ctx.me(); return m ? roomOf(m.pos.x, m.pos.z) : 'out'; };
  const partnerName = () => ctx.partner()?.data?.name || 'حبيبك';

  /* ---------- قايمة الباب ---------- */
  function refreshActions() {
    for (const d of Object.values(D)) {
      const s = S(d.id), a = [];
      if (d.bolt && s.lock) {
        if (s.lock === uid()) a.push({ id: 'unlock', dr: 1, label: 'افتح الترباس 🔓' });
        else a.push({ id: 'knock', dr: 1, label: 'اخبط على الباب ✊' });
      } else {
        a.push(s.shut ? { id: 'open', dr: 1, label: 'سيب الباب مفتوح 🚪' } : { id: 'shut', dr: 1, label: 'اقفل الباب 🚪' });
        if (d.bolt && myRoom() === d.id) a.push({ id: 'lock', dr: 1, label: 'اقفل بالترباس 🔒' });
        if (d.bolt && myRoom() !== d.id && s.shut) a.push({ id: 'knock', dr: 1, label: 'اخبط على الباب ✊' });
      }
      d.it.actions = a;
    }
  }
  const set = (id, v) => net.update('doors/' + id, v);
  function act(aid, item) {
    const d = Object.values(D).find(q => q.it === item); if (!d) return;
    const me = ctx.me(), inside = myRoom() === d.id, sp = d.it.spots[inside ? 1 : 0];
    const go = fn => { if (Math.hypot(me.pos.x - sp.ax, me.pos.z - sp.az) < .6) fn(); else if (!ctx.walkTo(sp.ax, sp.az, fn)) fn(); };
    // الفتح والقفل والترباس من مكانك على طول، من غير ما تمشي للباب (المشي ليه كان بيفتّحه نص فتحة ويقفل) (نسخة 118)
    const now = fn => fn();
    if (aid === 'open') now(() => { set(d.id, { shut: false, lock: null }); toast('سبت الباب مفتوح 🚪', 1500); });
    if (aid === 'shut') now(() => { set(d.id, { shut: true }); toast('قفلت الباب 🚪', 1500); });
    if (aid === 'lock') now(() => { set(d.id, { shut: true, lock: uid() }); sfx('latch', { vol: .8 }); toast('قفلت الحمام بالترباس 🔒 محدش هيدخل', 2200); });
    if (aid === 'unlock') now(() => { set(d.id, { lock: null }); sfx('latch', { vol: .8 }); toast('فتحت الترباس 🔓', 1500); });
    if (aid === 'knock') go(() => {
      me.face(d.cx, 0); sfx('knock', { at: { x: d.cx, z: 0 } });
      net.update('doors', { knock: { room: d.id, by: uid(), name: ctx.myName ? ctx.myName() : '', g: ctx.myG ? ctx.myG() : '', t: net.now() } });
    });
  }

  /* ---------- كل فريم ---------- */
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _s = new THREE.Vector3(1, 1, 1);
  let refT = 0;
  function update(dt) {
    if ((refT -= dt) <= 0) { refT = .3; refreshActions(); }
    const cs = chars(), me = ctx.me();
    for (const d of Object.values(D)) {
      const s = S(d.id), locked = !!(d.bolt && s.lock);
      // ترباس الحمام: الباب بيبقى حيطة لأي حد (حتى اللي قافله لازم يفتح الترباس الأول) (نسخة 114، طلب محمد)
      const block = locked;
      if (block !== d.blocked) { d.blocked = block; (block ? world.grid.blockRect : world.grid.unblockRect).call(world.grid, d.cx, 0, d.w, .3, 0, .08); }
      // الباب بيتفتح بس لحد ماشي ناحيته، مش لحد واقف جنبه
      const near = cs.some(c => c.mode === 'walk' && Math.hypot(c.pos.x - d.cx, c.pos.z) < NEAR);
      const want = locked ? 0 : !s.shut ? 1 : near || performance.now() - (d.req || 0) < 600 ? 1 : 0;
      const prev = d.a;
      d.a += Math.max(-dt * 2.2, Math.min(dt * 2.2, want - d.a));
      if (want === 1 && prev < .05 && d.a >= .05) sfx('doorOpen', { at: { x: d.cx, z: 0 }, vol: .45 });
      if (want === 0 && prev > .12 && d.a <= .12) sfx('doorClose', { at: { x: d.cx, z: 0 }, vol: .55 });
      // بيفتح لجوه الأوضة (ناحية z السالبة) بحركة ناعمة
      const k = d.a * d.a * (3 - 2 * d.a);
      d.pivot.rotation.y = k * OPEN;
      // حد بيحاول يفتح باب مقفول بالترباس: الأُكرة بتتهز شوية والباب مبيتحركش
      if (locked && performance.now() - (d.rattle || 0) < 350) d.pivot.rotation.y = Math.sin(performance.now() / 18) * .008;
      if (d.bolt) d.bolt.position.x = d.w - .06 - .1 - (locked ? .05 : 0);
      // الباب نفسه دايمًا باين بطوله حتى لو الحيطة اتقصت قدام الكاميرا (نسخة 113، طلب محمد)،
      // والحتة اللي فوقه بس هي اللي بتختفي مع الحيطة
      const sc = d.seg ? d.seg.s : 1; d.header.visible = sc > .7;
      _v.set(d.x0 + .03, DH / 2 + .01, 0);
      _q.setFromAxisAngle(_y, k * OPEN);
      const off = new THREE.Vector3((d.w - .06) / 2, 0, 0).applyQuaternion(_q);
      d.proxy.matrix.compose(_v.add(off), _q, _s); d.proxy.matrixWorld.copy(d.proxy.matrix);
      if (block && me && Math.hypot(me.pos.x - d.cx, me.pos.z) < 1.4 && (warnT -= dt) <= 0) { warnT = 6; toast(s.lock === uid() ? 'الباب مقفول بالترباس 🔒 دوس على الباب وافتح الترباس الأول' : `الحمام مقفول 🔒 ${partnerName()} جوه، اخبط على الباب ✊`, 2600); }
    }
    // لو اللي قافل الترباس خرج من الحمام بأي طريقة، الترباس يتفتح
    const b = S('bath');
    if (b.lock === uid()) { if (myRoom() !== 'bath') { if ((outT += dt) > 1.2) { outT = 0; set('bath', { lock: null }); } } else outT = 0; }
  }

  /* ---------- الشبكة ---------- */
  function onNet(v) {
    st = v || {};
    const k = st.knock;
    if (k && k.t !== lastKnock) {
      lastKnock = k.t;
      if (k.by !== uid() && net.now() - k.t < 8000) {
        const d = D[k.room], mine = myRoom() === k.room;
        sfx('knock', { at: { x: d.cx, z: 0 }, vol: mine ? 1 : .7 });
        toast(`${k.name || partnerName()} ${k.g === 'f' ? 'بتخبط' : 'بيخبط'} على ${k.room === 'bath' ? 'باب الحمام' : 'الباب'} ✊🚪`, 2600);
      }
    }
    refreshActions();
  }

  /* ---------- مع باقي اللعبة ---------- */
  // الصوت اللي جاي من أوضة تانية بيوطى لو الباب اللي في النص مقفول
  const muffle = (lx, lz, x, z) => {
    const a = roomOf(lx, lz), b = roomOf(x, z);
    if (a === b || a === 'out' || b === 'out') return 1;
    let f = 1; for (const r of [a, b]) if (D[r] && D[r].a < .5) f *= .3;
    return f;
  };
  // الأوضة بابها مقفول (للحرامي)
  const shutRoom = (x, z) => { const r = roomOf(x, z), d = D[r]; return !!(d && S(r).shut); };
  const occ = () => Object.values(D).map(d => d.proxy);
  // الباب المقفول أو اللي لسه بيتفتح صلب: مينفعش تعدّي منه لحد ما يتفتح
  // وأي حد بيخبط فيه (حتى لو مش في القايمة) الباب بيتفتحله لو مش مقفول بالترباس
  const blocks = (x, z) => {
    if (Math.abs(z) > .32) return false;
    for (const d of Object.values(D)) if (x > d.x0 - .05 && x < d.x1 + .05 && d.a < .75) {
      const t = performance.now();
      if (d.bolt && S(d.id).lock) { if (t - (d.rattle || 0) > 1500) { d.rattle = t; sfx('latch', { at: { x: d.cx, z: 0 }, vol: .35 }); } }
      else d.req = t;
      return true;
    }
    return false;
  };
  const dbg = () => ({ st, D, roomOf, muffle });
  return { update, act, listen: () => net.on('doors', onNet), muffle, shutRoom, occ, blocks, dbg, roomOf };
}
