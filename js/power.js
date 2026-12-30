// ⚡ الكهربا زي الحقيقة (نسخة 221، بلاغ محمد: «النور بيقطع كل شويه ودي مش محاكه للحقيقه»): النور ميقطعش لوحده خالص، بس من سبب:
//   حمل زيادة (تكييف + غسالة + ميكروويف أو مكواة أو استشوار مع بعض) = القاطع بينزل، وبيترفع من اللوحة بعد ما حاجة تتطفي.
//   عاصفة برعد في الجو الحقيقي = ممكن يقطع شوية ويرجع لوحده، ومرة كل كام يوم بالكتير. والفاتورة المتأخرة زي ما هي (bills.js).
// daily/power = null أو { st: 'trip', t, d: { ac, washer, micro, iron, dryer }, k: عدد المحاولات } أو { st: 'storm', t, until }. وآخر عاصفة قطعت في daily/powerlog.
import * as THREE from 'three';
import { VLight } from './lights.js?v=246';
import { hash } from './sim.js?v=246';

const LOAD = { ac: 1900, washer: 2000, micro: 1300, iron: 1500, dryer: 1500, tv: 150, ps: 200, base: 300 }, LIMIT = 4600;
const NM = { ac: 'التكييف', washer: 'الغسالة', micro: 'الميكروويف', iron: 'المكواة', dryer: 'الاستشوار' };
const STORM_GAP = 3 * 864e5, HEAVY = ['ac', 'washer', 'micro'];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = x => { x = x <= 0 ? 0 : x >= 1 ? 1 : x; return x * x * (3 - 2 * x); };
const and = L => L.length < 2 ? L[0] || '' : L.slice(0, -1).join(' و') + ' و' + L[L.length - 1];
const FREE = new Set(['idle', 'walk', 'pwlift']);

export function initPower(ctx) {
  const { net, scene, world, toast, sfx, notes } = ctx;
  const now = () => net.now(), uid = () => net.uid || 'me', me = () => ctx.me(), st = () => ctx.state();
  let P = null, log = null, loaded = false, was = false, over = 0, tk = 0, flow = 0, built = false, noTorch = false, flick = 0, seen = 0, FAST = 0;
  net.on('daily/power', v => { const o = P; P = v && v.st ? v : null; if (P && o && P.k > (o.k || 0)) snap(); });
  net.on('daily/powerlog', v => { log = v || {}; loaded = true; });
  const online = () => [uid(), ...[...ctx.others().entries()].filter(([, o]) => o.data?.on && (o.data.place || 'home') === 'home').map(([u]) => u)].sort();
  const isHost = () => ctx.place() === 'home' && ctx.inGame() && online()[0] === uid();
  const out = () => !!P && (P.st !== 'storm' || now() < P.until), dark = () => ctx.powerOut();
  const wash = () => { const w = ctx.sh().wash; return w && w.s === 'run' ? w : null; }, washOn = () => { const w = wash(); return !!w && !w.p && now() - w.t < 34e3; };

  /* ================= الأحمال ================= */
  function loads() {
    const s = ctx.shop(), L = {}; if (s && s.acRaw()) L.ac = 1; if (washOn()) L.washer = 1; if (s && s.microOn()) L.micro = 1;
    for (const c of [...ctx.allChars(), ...(ctx.maidChar() ? [ctx.maidChar()] : [])]) { if (!c.root.visible) continue; if (c.mode === 'dry' || c.mode === 'dryp') L.dryer = 1; if (c.ironing && now() - (log.iron || 0) > 6e5) L.iron = 1; }
    return L;
  }
  const sum = L => Object.keys(L || {}).reduce((a, k) => a + (L[k] ? LOAD[k] : 0), LOAD.base) + (ctx.tvOn() ? LOAD.tv : 0);
  // النور قطع: الأجهزة بتقف بجد. واحد بس من الموبايلين بيعملها
  function stopAll(storm) {
    const s = ctx.shop(); if (ctx.tvOn()) ctx.setTV(false); if (s) { s.psStop(); s.microPause(); if (storm) s.acOff(); }
    const w = wash(); if (washOn()) net.setShared('wash', { ...w, p: now() });
  }
  function washGo() { const w = wash(); if (w && w.p) { const { p, ...r } = w; net.setShared('wash', { ...r, t: w.t + (now() - p) }); } }

  /* ================= لوحة القواطع جنب العداد ================= */
  const PX = 2.26, PY = 1.42, PZ = 6.1, G = {};
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });
  function build() {
    if (built || !world.items.fuse) return; built = true;
    const g = new THREE.Group(), box = (w, h, d, m, x, y, z, p = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const wh = M('#ecebe6', { roughness: .4 }), gr = M('#c9ccd0'), bk = M('#23272d'), rd = M('#c9302c');
    box(.4, .34, .02, wh, 0, 0, 0); box(.4, .02, .08, wh, 0, .16, .04); box(.4, .02, .08, wh, 0, -.16, .04); box(.02, .34, .08, wh, -.19, 0, .04); box(.02, .34, .08, wh, .19, 0, .04); box(.36, .2, .03, gr, 0, .01, .02);
    const lever = (x, w, m) => { const b = box(w, .13, .03, bk, x, .01, .045), p = new THREE.Group(); p.userData.mv = 1; p.position.set(x, .01, .058); const l = box(w * .62, .026, .045, m, 0, 0, .02, p); l.userData.mv = 1; g.add(p); p.rotation.x = -.5; b.userData.mv = 0; return p; };
    G.main = lever(-.135, .07, rd); G.ac = lever(-.06, .038, wh); G.washer = lever(-.018, .038, wh); G.micro = lever(.024, .038, wh); G.x1 = lever(.066, .038, wh); G.x2 = lever(.108, .038, wh); G.x3 = lever(.15, .038, wh);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#f7f6f1'; x.fillRect(0, 0, 512, 64); x.fillStyle = '#20242a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 30px Cairo, sans-serif'; [['رئيسي', 64], ['تكييف', 171], ['غسالة', 230], ['مطبخ', 290], ['نور', 350], ['فيش', 410], ['سخان', 470]].forEach(([t, p], i) => { x.font = `800 ${i ? 17 : 30}px Cairo, sans-serif`; x.fillText(t, p, 34); });
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const lb = new THREE.Mesh(new THREE.PlaneGeometry(.36, .045), new THREE.MeshStandardMaterial({ map: tx, roughness: .8 })); lb.position.set(0, .125, .036); g.add(lb);
    const d = new THREE.Group(); d.userData.mv = 1; d.position.set(-.2, 0, .085); const dm = new THREE.MeshStandardMaterial({ color: '#b9c6cf', transparent: true, opacity: .42, roughness: .15 }), dr = box(.4, .34, .012, dm, .2, 0, 0, d); dr.userData.mv = 1; const kn = box(.018, .05, .016, bk, .375, 0, .01, d); kn.userData.mv = 1; g.add(d); G.door = d;
    G.spark = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#cfe6ff', transparent: true, opacity: 0, depthWrite: false })); G.spark.userData.mv = 1; G.spark.position.set(-.135, .06, .08); g.add(G.spark);
    box(.05, .05, .05, gr, .32, -.1, .02); box(.16, .022, .022, gr, .26, -.1, .02);
    g.position.set(PX, PY, PZ); world.root.add(g); g.traverse(o => { if (o.isMesh) { o.userData.item = 'fuse'; world.pickables.push(o); } }); G.g = g;
    world.items.fuse.name = 'لوحة الكهربا ⚡'; world.items.fuse.actions = [];
    // العداد واللوحة متعلقين على الحيطة: بيختفوا معاها لما تتقص بدل ما يفضلوا طايرين، والحيطة بتقف لما تروح عندهم
    const w = world.walls.find(q => q.ax === 'x' && q.pos === 6 && Math.abs(q.mesh.position.x - PX) < q.mesh.geometry.parameters.width / 2); if (w) { w.kids.push(g, world.items.fuse.obj); G.wall = w; world.wallUp2 = q => q === w && atPanel(); }
  }
  const atPanel = () => { const m = me(); if (!m || ctx.place() !== 'home') return false; const L = m.path && m.path.length ? m.path[m.path.length - 1] : null, n = (x, z) => z > 6.2 && z < 8 && Math.abs(x - 2.5) < 1.5; return n(m.pos.x, m.pos.z) || (m.pos.z > 6.2 && !!L && n(L.x, L.y)); };
  const LEV = k => G[k] ? G[k].getWorldPosition(V()) : V(PX, PY, PZ);
  let mA = -.5, sp = 0; const lv = {};
  function snap() { mA = -.5; sp = 1; const at = { x: PX, z: PZ }; sfx('power', { at, vol: .8 }); sfx('switch', { at }); }

  /* ================= على اللوحة ================= */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function goPanel(k, done) {
    const tok = ++flow; if (st().hold) return toast('إيدك مشغولة ✋');
    ctx.walkTo(PX + .06, 6.78, async () => { const m = me(); m.face(PX, PZ); m.act('pwlift'); ctx.publish({ act: 'pwlift', obj: null, face: [PX, PZ], pw: k }); await wait(1150); if (tok !== flow || m.mode !== 'pwlift') return; done(); await wait(1250); if (tok === flow && m.mode === 'pwlift') ctx.goIdle(); });
  }
  // سكينة الكهربا وقت الحريقة: بيقفل الرئيسي بإيده، والبيت كله بيضلّم بجد لحد ما يترفع تاني
  function cut(cb) { goPanel('cut', () => { sfx('switch', { at: { x: PX, z: PZ }, vol: 1 }); if (!out()) begin({ st: 'trip', c: 'fire', t: now(), d: {}, k: 0 }); else if (P.st === 'trip') net.set('daily/power/c', 'fire'); cb && cb(); }); }
  const A = (id, label, x = {}) => ({ id, label, dl: 'p', ...x });
  function menu(it) {
    const o = out(), d = (P && P.d) || {};
    if (it.id === 'fuse' && o) {
      if (P.st === 'storm') return [A('p:x', 'المنطقة كلها قاطعة من العاصفة، وهترجع لوحدها', { disabled: true })];
      const L = Object.keys(d).filter(k => d[k]); return [A('p:x', P.c === 'fire' ? 'مقفول عشان الحريقة' : sum(d) > LIMIT ? `القاطع نازل من الحمل: ${and(L.map(k => NM[k]))}` : 'الحمل بقى تمام، ارفع القاطع', { disabled: true }), ...L.map(k => A('p:off:' + k, `اطفي ${NM[k]}`)), A('p:lift', 'ارفع القاطع ⬆️')];
    }
    if (it.id === 'ac' && o && P.st === 'trip' && d.ac) return [A('p:acoff', 'اقفل التكييف عشان الحمل 🔕')];
    if (it.id === 'washer' && !dark() && wash() && wash().p) return [A('p:wash', 'كمّل الغسلة ▶️')];
    if (it.id === 'micro' && !dark() && ctx.shop() && ctx.shop().microHeld()) return [A('p:mw', 'كمّل التسخين ▶️')];
    return [];
  }
  function off(k) { if (k === 'ac') ctx.shop() && ctx.shop().acOff(); if (k === 'iron') net.set('daily/powerlog/iron', now()); net.tx('daily/power', c => { if (!c || c.st !== 'trip') return undefined; const d = { ...(c.d || {}) }; delete d[k]; return { ...c, d }; }); sfx('switch', { at: { x: PX, z: PZ } }); }
  async function act(a) {
    const id = a.id;
    if (id === 'p:wash') { const it = world.items.washer; return ctx.walkTo(it.spots[0].ax, it.spots[0].az, () => { me().face(it.x, it.z); sfx('switch', { at: it }); washGo(); }); }
    if (id === 'p:mw') { const it = world.items.micro; return ctx.walkTo(it.spots[0].ax, it.spots[0].az, () => { me().face(it.x, it.z); sfx('click', { at: it }); ctx.shop().microGo(); }); }
    if (!out() || P.st !== 'trip') return;
    if (id === 'p:acoff') { const it = world.items.ac, s = it.spots[0]; return ctx.walkTo(s.ax, s.az, () => { me().face(it.x, it.z); off('ac'); toast('قفلت التكييف. ارفع القاطع من اللوحة اللي برّه', 2600); }); }
    if (id.startsWith('p:off:')) { const k = id.slice(6); return goPanel(k, () => { off(k); toast(`${NM[k]} ${k === 'washer' || k === 'iron' ? 'اتقفلت' : 'اتقفل'}`, 1800); }); }
    if (id === 'p:lift' && P.c === 'fire' && ctx.burning()) return toast('النار لسه والعة 🔥 طفّوها الأول وبعدين ارفع القاطع', 2800);
    if (id === 'p:lift') return goPanel('main', async () => {
      if (!out() || P.st !== 'trip') return; const at = { x: PX, z: PZ }; sfx('switch', { at, vol: 1 });
      if (sum(P.d) > LIMIT) { mA = .5; await wait(420); net.tx('daily/power', c => c && c.st === 'trip' ? { ...c, k: (c.k || 0) + 1 } : undefined); const L = Object.keys(P?.d || {}).filter(k => HEAVY.includes(k)); return toast(`نزل تاني! الحمل لسه عالي، اطفي ${L.length > 1 ? 'حاجة من ' + and(L.map(k => NM[k])) : 'حاجة'} الأول`, 3600); }
      const keep = P.d || {}; await net.set('daily/power', null); if (keep.washer) washGo();
    });
  }

  /* ================= كل شوية ================= */
  function stormPlan() {
    const w = ctx.weather(); if (!w || w.lv < 3 || !w.ep || (log.storm && now() - log.storm < STORM_GAP)) return null;
    const h = hash((ctx.house() || '') + ':' + w.ep); if (h % 100 >= 45) return null;
    const t = w.ep + (3 + (h >> 8) % 18) * 60e3; return now() > t && now() < t + 10 * 60e3 ? (3 + (h >> 16) % 4) * 60e3 : null;
  }
  async function begin(v, storm) { const r = await net.tx('daily/power', c => c && c.st && (c.st !== 'storm' || now() < c.until) ? undefined : v); if (!r.committed) return; if (storm) net.set('daily/powerlog', { ...log, storm: now() }); }
  function tick(sec) {
    if (!ctx.inGame() || !loaded) return; const o = out(), any = dark();
    if (isHost()) {
      if (P && !o) net.tx('daily/power', c => c && c.st === 'storm' && now() >= c.until ? null : undefined);
      if (!any) { const L = loads(); over = sum(L) > LIMIT ? over + sec : 0; if (over > 3) { over = 0; begin({ st: 'trip', t: now(), d: L, k: 0 }); } else { const d = stormPlan(); if (d) begin({ st: 'storm', t: now(), until: now() + d }, true); } }
    }
    if (any !== was) {
      was = any; if (any) { if (isHost()) stopAll(!P || P.st !== 'trip'); noTorch = false; }
      else { if (isHost() && seen === 'storm') washGo(); if (st().tl) ctx.publish({ tl: null }); }
    }
    if (o && !seen) {
      seen = P.st; if (now() - P.t < 15e3) { sfx('power', { at: P.st === 'trip' ? { x: PX, z: PZ } : undefined, vol: .8 }); flick = P.st === 'storm' ? 1.1 : 0; toast(P.st === 'trip' ? P.c === 'fire' ? '⚡ القاطع اتقفل عشان الحريقة' : `⚡ القاطع نزل: ${and(Object.keys(P.d || {}).filter(k => P.d[k]).map(k => NM[k]))} شغالين مع بعض` : '⛈️ النور قطع من العاصفة. هيرجع لوحده', 4500); }
      else flick = 0; ctx.setOut(true);
    } else if (!o && seen) { seen = 0; ctx.setOut(false); sfx('powerOn'); toast('💡 النور رجع', 2500); }
    // الكشاف بيتفتح لوحده بالليل، وبيتقفل من الشريط
    const tl = any && ctx.night() && !noTorch && ctx.place() === 'home'; if (!!st().tl !== tl) ctx.publish({ tl: tl ? 1 : null });
    const tb = any && ctx.night() ? [[tl ? 'اقفل الكشاف' : 'افتح كشاف الموبايل 🔦', () => { noTorch = tl; tick(0); }]] : [];
    notes.set('power', o ? P.st === 'trip' ? { ic: '⚡', t: P.c === 'fire' ? 'القاطع مقفول' : 'القاطع نزل', more: P.c === 'fire' ? 'اتقفل من اللوحة عشان حريقة الكهربا. لما النار تطفي خالص ارفعوه تاني.' : sum(P.d) > LIMIT ? `الحمل كان عالي (${and(Object.keys(P.d || {}).filter(k => P.d[k]).map(k => NM[k]))}). اطفوا حاجة وارفعوا القاطع من لوحة الكهربا اللي برّه.` : 'الحمل بقى تمام. ارفعوا القاطع من لوحة الكهربا اللي برّه.', btns: [['روح للوحة', () => ctx.walkTo(PX + .06, 6.78, () => me().face(PX, PZ))], ...tb], pri: 96 } : { ic: '⛈️', t: 'النور قاطع من العاصفة', more: 'المنطقة كلها قاطعة، وهيرجع لوحده بعد شوية. فيه شمعة على السفرة وشمعة في أوضة النوم.', btns: tb, pri: 90 } : any && tb.length ? { ic: '🔦', t: 'الدنيا ضلمة', more: '', btns: tb, pri: 40 } : null);
  }

  /* ================= الحركة والكشاف ================= */
  const T = new Map(), _f = V(), _l = V(), _p = V(), _t = V();
  function torch(c, on, dt) {
    let o = T.get(c); if (!on || !c.model || !c.root.visible) { if (o && o.g.visible) { o.g.visible = o.sp.visible = false; } return; }
    if (!o) {
      const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(.074, .152, .009), M('#14161a', { roughness: .25 })), l = new THREE.Mesh(new THREE.CircleGeometry(.008, 12), new THREE.MeshBasicMaterial({ color: '#fffbe8', toneMapped: false })); l.position.set(.02, .055, -.0052); l.rotation.y = Math.PI; g.add(b, l);
      const sp = ctx.lights.spot(new VLight('#fff3dc', 0, 11, .62, .75, 1.3)), hal = ctx.lights.point(new VLight('#ffeccc', 0, 3.2)); scene.add(g, sp, sp.target, hal); T.set(c, o = { g, sp, hal, d: V(0, 0, 1) });
    }
    _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); const free = (c.mode === 'idle' || c.mode === 'walk') && !c.pose && c.grab && !hold(c) && !c.carry && !c._fxd; c.root.updateMatrixWorld(true);
    const ch = c.model.getObjectByName('Bip01_Spine2'); (ch ? ch.getWorldPosition(_p) : _p.copy(c.root.position).setY(1.2)).addScaledVector(_f, .34).addScaledVector(_l, -.13); _p.y -= .1; const sw = Math.sin((c.t || 0) * 1.3) * .05;
    if (free) { c.grab('R', _t.copy(_p), V().copy(_f).multiplyScalar(.45).addScaledVector(V(0, 1, 0), .75), V().copy(_l).addScaledVector(_f, .25), V().copy(_l).multiplyScalar(-.55).add(V(0, -1, 0)), .6); if (c.palm('R', _t)) o.g.position.copy(_t).addScaledVector(_f, .03).add(V(0, .035, 0)); o.g.rotation.set(-.2, c.yaw + Math.PI, 0, 'YXZ'); }
    o.g.visible = free; o.d.lerp(_t.copy(_f).addScaledVector(_l, sw).add(V(0, c.mode === 'pwlift' ? .02 : -.36, 0)).normalize(), 1 - Math.exp(-dt * 7)).normalize();
    o.sp.visible = true; o.sp.position.copy(_p).addScaledVector(_f, .06); o.sp.target.position.copy(o.sp.position).addScaledVector(o.d, 3); o.sp.intensity = c === me() ? 34 : 31; o.hal.visible = true; o.hal.intensity = .55; o.hal.position.copy(_p).addScaledVector(_f, .5);
  }
  const hold = c => { if (c === me()) return st().hold; for (const o of ctx.others().values()) if (o.char === c) return o.data && o.data.hold; return null; };
  const dataOf = c => { if (c === me()) return st(); for (const o of ctx.others().values()) if (o.char === c) return o.data; return null; };
  function pose(c, dt) {
    if (c.mode !== 'pwlift') { c._pwT = 0; return 0; } const t = c._pwT = (c._pwT || 0) + dt, k = (dataOf(c) || {}).pw || 'main', L = LEV(k === 'main' || k === 'cut' ? 'main' : G[k] ? k : 'x3'), w = S(t / .55) * (1 - S((t - 1.75) / .5));
    _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); c.lean('Bip01_Spine1', _f, .1 * w); c.lean('Bip01_Head', _f, -.05 * w); c.root.updateMatrixWorld(true);
    const up = k === 'main' ? S((t - .85) / .28) : 1 - S((t - .85) / .28), P0 = c.model.getObjectByName('Bip01_R_Hand').getWorldPosition(V()), Q = L.clone().add(V(0, -.028 + up * .05, .075)); P0.lerp(Q, w);
    c.grab('R', P0, V().copy(_f).add(V(0, .25, 0)), V().copy(_l).multiplyScalar(1).add(V(0, -.2, 0)), V().copy(_l).multiplyScalar(-.5).add(V(0, -1, 0)), .45 * w); return t > .1 && t < 2.1 ? 1 : .001;
  }
  function update(dt) {
    build(); if (flick > 0) { flick -= dt; const f = Math.floor(flick * 9) % 3; ctx.blink(f === 0 && flick > .05); if (flick <= 0) ctx.blink(false); }
    if ((tk += dt) > .5) { const s = tk; tk = 0; tick(s); }
    if (ctx.place() !== 'home' || !G.g) { for (const c of T.keys()) torch(c, 0, dt); return; }
    let near = 0, hand = 0; for (const c of ctx.allChars()) { const w = pose(c, dt); if (w) { near = 1; if (c._pwT > .85) hand = 1; } torch(c, !!(dark() && ctx.night() && (dataOf(c) || {}).tl), dt); }
    G.door.rotation.y += ((near ? -1.9 : 0) - G.door.rotation.y) * Math.min(1, dt * 7);
    const trip = out() && P.st === 'trip', d = (P && P.d) || {}, want = trip && !(mA > 0) ? .5 : -.5; if (!trip) mA = -.5; G.main.rotation.x += (want - G.main.rotation.x) * Math.min(1, dt * 22);
    for (const k of HEAVY) { if (!trip) lv[k] = 0; else if (d[k]) lv[k] = 1; G[k].rotation.x += ((trip && !d[k] && lv[k] ? .5 : -.5) - G[k].rotation.x) * Math.min(1, dt * 22); }
    if (sp > 0) { sp = Math.max(0, sp - dt * 5); G.spark.material.opacity = sp; G.spark.scale.setScalar(1 + (1 - sp) * 2.4); }
  }
  // أي جهاز محتاج كهربا مبيشتغلش والنور قاطع. (الفاتورة ليها رسالتها في bills.js)
  function block(it) {
    if (!out() || !it || !['tv', 'washer', 'micro', 'ac', 'ps', 'remote'].includes(it.id)) return false; toast(P.st === 'trip' ? '⚡ القاطع نازل. ارفعه من لوحة الكهربا اللي برّه' : '⛈️ النور قاطع من العاصفة، شوية ويرجع', 2600); return true;
  }
  return { menu, act, update, block, onEvent: () => false, out, cut, marks: w => { if (out() && P.st === 'trip') w.set('fuse', '⚡'); }, force(k, d) { return begin(k === 'storm' ? { st: 'storm', t: now(), until: now() + (d || 60e3) } : { st: 'trip', t: now(), d: d || { ac: 1, washer: 1, micro: 1 }, k: 0 }, k === 'storm'); }, _t: { loads, sum, get: () => P, G } };
}
