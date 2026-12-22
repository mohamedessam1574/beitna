// 🔥 الحريقة بجد: نار ودخان طالعين من البوتاجاز، بيكبروا ويمسكوا في الحاجات اللي جنبهم والمطبخ يتملي دخان.
// تجري تجيب الطفاية من على الحيطة وتشيلها، وتدوس مطوّل على زرار الرش وانت قريب ومصوّب على النار، فتطلع بودرة بيضا.
// النار بتصغر بالراحة، ولو بطلت بدري (والجمر لسه سخن) بترجع تولّع. حبيبتك تجيب الطفاية التانية أو تقفل محبس الغاز.
// وبعدها يفضل سواد على الحيطة وبودرة على الأرض لازم تنضّفوهم. كل ده متزامن: جهاز واحد بيحسب النار والتاني بيتفرج.
import * as THREE from 'three';

// أماكن النار: البوتاجاز، الدولاب اللي فوقه، الرخامة، الحوض
const SPOTS = [
  { x: 7.5, y: 1.0, z: 3.1, r: .5, nb: [1, 2, 3] },
  { x: 7.62, y: 1.95, z: 3.3, r: .55, nb: [0, 2, 3] },
  { x: 7.5, y: 1.0, z: 4.3, r: .45, nb: [0, 1] },
  { x: 7.5, y: 1.0, z: 1.9, r: .45, nb: [0, 1] },
];
// الطفايتين على حيطة المطبخ (ناحية الصالة)
const EXT = [
  { x: .13, z: 5.0, ry: Math.PI / 2, sx: .85, sz: 4.6 },
  { x: .13, z: .9, ry: Math.PI / 2, sx: .85, sz: .9 },
];
const VALVE = { x: 7.9, z: 2.55, sx: 7.0, sz: 2.55 };
const REACH = 3.3, CAP = 16, RATE = .13, GROW = .022;

export function initFire(ctx) {
  const { scene, net, world, sfx, toast } = ctx;
  const now = () => net.now();
  const uid = () => net.uid || 'me';
  const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _p = new THREE.Vector3(), _s = new THREE.Vector3();

  /* ---------------- قوام النار والدخان والبودرة ---------------- */
  function tex(draw, w = 64, h = 64) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const flameTex = tex((g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * .72, 1, w / 2, h * .62, w * .5);
    gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(.25, 'rgba(255,214,90,.95)'); gr.addColorStop(.55, 'rgba(255,120,20,.7)'); gr.addColorStop(.85, 'rgba(200,40,0,.25)'); gr.addColorStop(1, 'rgba(120,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, 2); g.bezierCurveTo(w * .9, h * .4, w * .95, h * .95, w / 2, h - 2); g.bezierCurveTo(w * .05, h * .95, w * .1, h * .4, w / 2, 2); g.fill();
  }, 64, 96);
  const softTex = tex((g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const sootTex = tex((g, w, h) => { const gr = g.createRadialGradient(w / 2, h * .7, 0, w / 2, h * .6, w * .55); gr.addColorStop(0, 'rgba(10,8,6,.95)'); gr.addColorStop(.6, 'rgba(25,20,15,.6)'); gr.addColorStop(1, 'rgba(30,25,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 128, 128);
  const flameMat = new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const emberMat = new THREE.SpriteMaterial({ map: softTex, color: '#ff4a10', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .8 });

  /* ---------------- الطفايات ومحبس الغاز (موجودين على طول) ---------------- */
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .45, ...o });
  function extMesh() {
    const g = new THREE.Group();
    const red = M('#c8191e', { metalness: .3, roughness: .35 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .42, 16), red); body.position.y = .21; g.add(body);
    const top = new THREE.Mesh(new THREE.SphereGeometry(.075, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), red); top.position.y = .42; g.add(top);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, .07, 10), M('#222', { metalness: .6 })); head.position.y = .5; g.add(head);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(.03, .015, .14), M('#1b1b1b', { metalness: .5 })); handle.position.set(0, .55, .03); handle.rotation.x = -.2; g.add(handle);
    const hose = new THREE.Mesh(new THREE.TorusGeometry(.09, .012, 6, 16, Math.PI * 1.1), M('#151515')); hose.position.set(.05, .4, .05); hose.rotation.set(0, Math.PI / 2, -Math.PI / 2.4); g.add(hose);
    const nozzle = new THREE.Mesh(new THREE.ConeGeometry(.02, .08, 8), M('#151515')); nozzle.position.set(.1, .3, .12); nozzle.rotation.x = Math.PI / 2; g.add(nozzle);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(.09, .12), M('#f4f1ea')); label.position.set(0, .22, .076); g.add(label);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  const exts = EXT.map((e, i) => {
    const g = extMesh(); g.position.set(e.x, .72, e.z); g.rotation.y = e.ry; scene.add(g);
    const br = new THREE.Mesh(new THREE.BoxGeometry(.18, .06, .05), M('#555', { metalness: .6 })); br.position.set(e.x - .03, 1.08, e.z); br.rotation.y = e.ry; scene.add(br);
    const id = 'ext' + i;
    world.items[id] = { id, name: 'طفاية الحريق 🧯', actions: [], spots: [{ ax: e.sx, az: e.sz }], x: e.x, z: e.z, ry: 0, dyn: true, obj: g };
    g.traverse(o => { if (o.isMesh) { o.userData.item = id; world.pickables.push(o); } });
    return { g, id };
  });
  const valve = new THREE.Group();
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .5, 8), M('#c9a227', { metalness: .7, roughness: .3 })); pipe.position.y = .3; valve.add(pipe);
  const knob = new THREE.Mesh(new THREE.BoxGeometry(.16, .03, .03), M('#e2b100', { metalness: .5 })); knob.position.set(0, .35, -.05); valve.add(knob);
  valve.position.set(VALVE.x, .2, VALVE.z); scene.add(valve);
  world.items.gasvalve = { id: 'gasvalve', name: 'محبس الغاز 🔧', actions: [], spots: [{ ax: VALVE.sx, az: VALVE.sz }], x: VALVE.x, z: VALVE.z, ry: 0, dyn: true };
  valve.traverse(o => { if (o.isMesh) { o.userData.item = 'gasvalve'; world.pickables.push(o); } });

  /* ---------------- السواد والبودرة بعد الحريقة ---------------- */
  let mess = {};
  const soot = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshStandardMaterial({ map: sootTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  soot.position.set(7.91, 1.55, 3.2); soot.rotation.y = -Math.PI / 2; soot.visible = false; scene.add(soot);
  const powder = new THREE.Group(); scene.add(powder);
  const powderMat = new THREE.MeshStandardMaterial({ map: softTex, color: '#f3f1ec', transparent: true, depthWrite: false, roughness: 1, opacity: .9 });
  net.on('firemess', v => { mess = v || {}; showMess(); });
  function showMess() {
    soot.visible = !!mess.soot; soot.material.opacity = Math.min(1, .45 + (mess.soot || 0) * .5);
    powder.clear();
    (mess.pw || []).forEach(([x, z, y = .03, s = 1]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.55 * s, 20), powderMat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); powder.add(m); });
    if (mess.soot) world.items.soot = { id: 'soot', name: 'سواد الحريقة على الحيطة', actions: [{ id: 'clsoot', fx: 1, label: 'امسح السواد 🧽' }], spots: [{ ax: 6.9, az: 3.2 }], x: 7.85, z: 3.2, ry: 0 };
    else delete world.items.soot;
    if ((mess.pw || []).length) world.items.powder = { id: 'powder', name: 'بودرة الطفاية على الأرض', actions: [{ id: 'clpow', fx: 1, label: 'كنّس البودرة 🧹' }], spots: [{ ax: 6.6, az: 3.1 }], x: 7.0, z: 3.1, ry: 0 };
    else delete world.items.powder;
    world.pickables = world.pickables.filter(o => o !== soot && !(o.userData.item === 'powder'));
    if (mess.soot) { soot.userData.item = 'soot'; world.pickables.push(soot); }
    powder.children.forEach(m => { m.userData.item = 'powder'; world.pickables.push(m); });
  }

  /* ---------------- الحالة ---------------- */
  let F = null;           // الحريقة الحالية
  let holding = -1;       // الطفاية اللي في إيدي
  let spraying = false, sprayT = 0, sprayStart = 0, used = [0, 0], sprayK = -1, lastSprayPub = 0;
  const held = new Map(); // شخصية -> شكل الطفاية في إيدها
  const parts = [];       // دخان وبودرة طايرين

  function start(slot) {
    stop();
    F = { slot, s: SPOTS.map((_, i) => ({ I: i === 0 ? .35 : 0, C: i === 0 ? 1 : 0 })), pubT: 0, host: false, maxI: .35, sprayed: {}, rk: {}, lastSpray: SPOTS.map(() => 0), win: false, said: 0, fx: SPOTS.map(() => null) };
    const g = new THREE.Group(); scene.add(g); F.g = g;
    F.fx = SPOTS.map(sp => {
      const fl = [], em = [];
      for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(flameMat.clone()); s.userData.ph = Math.random() * 10; s.userData.ox = (Math.random() - .5) * sp.r * 1.6; s.userData.oz = (Math.random() - .5) * sp.r; s.renderOrder = 5; g.add(s); fl.push(s); }
      for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(emberMat.clone()); s.userData.ph = Math.random() * 10; g.add(s); em.push(s); }
      return { fl, em, smokeT: 0 };
    });
    // دخان فوق في سقف المطبخ بيتقل مع النار
    F.haze = [];
    for (let i = 0; i < 9; i++) { const m = new THREE.SpriteMaterial({ map: softTex, color: '#2b2622', transparent: true, depthWrite: false, opacity: 0 }); const s = new THREE.Sprite(m); s.position.set(1.2 + (i % 3) * 2.4 + Math.random(), 2.35 + Math.random() * .2, .8 + Math.floor(i / 3) * 1.9 + Math.random() * .6); s.scale.setScalar(2.8 + Math.random()); g.add(s); F.haze.push(s); }
    world.items.fire = { id: 'fire', name: 'الحريقة 🔥', actions: [], spots: [{ ax: 6.3, az: 3.1 }], x: SPOTS[0].x, z: SPOTS[0].z, ry: 0 };
    F.hit = new THREE.Mesh(new THREE.BoxGeometry(.6, 1.6, 3.4), new THREE.MeshBasicMaterial({ visible: false })); F.hit.position.set(7.5, 1.4, 3.1); F.hit.userData.item = 'fire'; scene.add(F.hit); world.pickables.push(F.hit);
    used = [0, 0]; acts();
  }
  function stop() {
    if (F) { scene.remove(F.g); scene.remove(F.hit); world.pickables = world.pickables.filter(o => o !== F.hit); delete world.items.fire; }
    if (holding >= 0) drop(true);
    F = null; ctx.fireLight.intensity = 0;
    setSpray(false); btn.style.display = 'none'; putBtn.style.display = 'none'; idleT = 0;
    held.forEach((g, c) => { g.parent && g.parent.remove(g); }); held.clear();
    exts.forEach(e => (e.g.visible = true));
    acts();
  }
  const amHost = () => { const p = players(); return p.length && p.map(x => x.uid).sort()[0] === uid(); };
  function players() {
    const out = [];
    const m = ctx.me(); if (m && ctx.place() === 'home') out.push({ uid: uid(), c: m });
    ctx.others().forEach((o, u) => { if (o.data?.on && (o.data.place || 'home') === 'home') out.push({ uid: u, c: o.char }); });
    return out;
  }
  const fe = () => (ctx.evData() || {}).fe || {};
  const total = () => F ? F.s.reduce((a, s) => a + s.I, 0) : 0;
  const burning = () => F && F.s.some(s => s.I > 0 || s.C > 0);

  /* ---------------- الأفعال ---------------- */
  function acts() {
    exts.forEach((e, i) => {
      const it = world.items[e.id], h = fe().h || {};
      const taken = Object.values(h).includes(i + 1);
      if (!F) it.actions = [{ id: 'extnone', fx: 1, label: 'مفيش حريقة الحمد لله 🙏', disabled: true }];
      else if (holding === i) it.actions = [{ id: 'extput', fx: 1, label: 'رجّع الطفاية مكانها' }];
      else if (taken) it.actions = [{ id: 'extnone', fx: 1, label: 'الطفاية دي مع حبيبك 🧯', disabled: true }];
      else it.actions = [{ id: 'exttake', fx: 1, label: holding >= 0 ? 'خد الطفاية دي بدل اللي معاك 🧯' : 'خد الطفاية 🧯' }];
    });
    const gasOff = !!fe().gas;
    world.items.gasvalve.actions = F ? [{ id: 'gasoff', fx: 1, label: gasOff ? 'الغاز مقفول ✅' : 'اقفل محبس الغاز 🔧', disabled: gasOff }] : [{ id: 'gasx', fx: 1, label: 'الغاز مفتوح', disabled: true }];
    if (world.items.fire) world.items.fire.actions = holding >= 0 ? [{ id: 'aim', fx: 1, label: 'قرّب وصوّب عليها 🧯' }] : [{ id: 'goext', fx: 1, label: 'هات الطفاية بسرعة 🧯' }, { id: 'gasoff', fx: 1, label: 'اقفل محبس الغاز 🔧', disabled: gasOff }];
  }
  function act(id) {
    const m = ctx.me();
    if (id === 'clsoot' || id === 'clpow') {
      const it = world.items[id === 'clsoot' ? 'soot' : 'powder']; if (!it) return;
      ctx.walkTo(it.spots[0].ax, it.spots[0].az, () => {
        m.face(it.x, it.z); m.mode = id === 'clsoot' ? 'wash' : 'clean'; sfx(id === 'clsoot' ? 'wipe' : 'wipe', { at: { x: it.x, z: it.z } });
        let n = 0; const iv = setInterval(() => { if (++n < 4 && m.mode !== 'idle') { sfx('wipe', { at: { x: it.x, z: it.z }, vol: .8 }); return; } clearInterval(iv); });
        setTimeout(() => {
          if (m.mode !== (id === 'clsoot' ? 'wash' : 'clean')) return;
          ctx.goIdle();
          net.set('firemess/' + (id === 'clsoot' ? 'soot' : 'pw'), null);
          ctx.reward({ coins: 8, xp: 10 }, id === 'clsoot' ? 'الحيطة بقت نضيفة ✨ +8 ج' : 'البودرة اتكنست ✨ +8 ج');
        }, 3600);
        ctx.publish({});
      });
      return;
    }
    if (!F) return;
    if (id === 'goext') {
      const best = exts.map((e, i) => ({ i, d: Math.hypot(EXT[i].sx - m.pos.x, EXT[i].sz - m.pos.z) })).filter(o => !Object.values(fe().h || {}).includes(o.i + 1)).sort((a, b) => a.d - b.d)[0];
      if (!best) return toast('الطفايتين مع حد 🧯', 1500);
      return take(best.i);
    }
    if (id === 'exttake') { const i = exts.findIndex(e => world.items[e.id] === arguments[1]); return take(i >= 0 ? i : 0); }
    if (id === 'extput') return putBack();
    if (id === 'aim') return toast('قرّب من النار (3 متر) ودوس مطوّل على زرار 🧯 الرش', 2500);
    if (id === 'gasoff') {
      ctx.walkTo(VALVE.sx, VALVE.sz, () => { m.face(VALVE.x, VALVE.z); m.mode = 'fix'; sfx('latch', { at: VALVE }); setTimeout(() => { if (m.mode === 'fix') ctx.goIdle(); }, 1200); net.set(`evt/${F.slot}/fe/gas`, true); toast('قفلت محبس الغاز 🔧 النار مش هتكبر بسرعة', 2500); ctx.publish({}); });
    }
  }
  function take(i) {
    const e = EXT[i], m = ctx.me();
    ctx.walkTo(e.sx, e.sz, () => {
      if (!F) return;
      if (Object.entries(fe().h || {}).some(([u, v]) => v === i + 1 && u !== uid())) return toast('حبيبك سبقك عليها 😅', 1500);
      if (holding >= 0 && holding !== i) drop(false);
      m.face(e.x, e.z); holding = i; sfx('latch', { at: { x: e.x, z: e.z } });
      net.set(`evt/${F.slot}/fe/h/${uid()}`, i + 1);
      toast(used[i] >= CAP ? 'الطفاية دي فاضية 😬 هات التانية' : 'مسكت الطفاية 🧯 روح للنار ودوس مطوّل على زرار الرش', 3000);
      acts(); ctx.publish({});
    });
  }
  function putBack() {
    const i = holding, e = EXT[i]; if (i < 0) return;
    setSpray(false);
    ctx.walkTo(e.sx, e.sz, () => { if (holding !== i) return; ctx.me().face(e.x, e.z); drop(true); sfx('latch', { at: { x: e.x, z: e.z } }); toast('علّقت الطفاية مكانها على الحيطة 🧯', 1800); ctx.publish({}); });
  }
  function drop(home) {
    setSpray(false);
    if (F) net.set(`evt/${F.slot}/fe/h/${uid()}`, null);
    holding = -1; acts();
  }

  /* ---------------- زرار الرش ---------------- */
  const btn = document.createElement('button');
  btn.id = 'sprayBtn'; btn.textContent = '🧯 رش';
  btn.style.cssText = 'position:fixed;right:18px;bottom:230px;z-index:40;width:88px;height:88px;border-radius:50%;border:4px solid #fff;background:#c8191e;color:#fff;font:800 18px inherit;box-shadow:0 6px 18px #0006;display:none;touch-action:none;user-select:none;-webkit-user-select:none';
  document.body.appendChild(btn);
  const on = e => { e.preventDefault(); setSpray(true); };
  const off = e => { e && e.preventDefault(); setSpray(false); };
  btn.addEventListener('pointerdown', e => { try { btn.setPointerCapture(e.pointerId); } catch { } on(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => btn.addEventListener(ev, off));
  btn.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.code === 'Space' && holding >= 0 && F && e.target.tagName !== 'INPUT') { e.preventDefault(); setSpray(true); } });
  addEventListener('keyup', e => { if (e.code === 'Space') setSpray(false); });
  // زرار ترجيع الطفاية: تدوس عليه تمشي للحيطة وتعلّقها مكانها
  const putBtn = document.createElement('button');
  putBtn.id = 'extPutBtn'; putBtn.textContent = 'رجّعها مكانها 🧯';
  putBtn.style.cssText = 'position:fixed;right:10px;bottom:330px;z-index:40;padding:9px 13px;border-radius:22px;border:2px solid #fff;background:#3a3f4a;color:#fff;font:700 14px inherit;box-shadow:0 4px 12px #0005;display:none;user-select:none;-webkit-user-select:none';
  document.body.appendChild(putBtn);
  putBtn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); putBack(); });
  let idleT = 0; // بقالي قد إيه شايلها والنار طافية
  function setSpray(v) {
    if (v && (holding < 0 || !F)) return;
    if (v && used[holding] >= CAP) { toast('الطفاية خلصت! 😬 هات التانية من على الحيطة', 2500); sfx('click'); return; }
    if (v === spraying) return;
    spraying = v; btn.style.transform = v ? 'scale(.92)' : '';
    if (v) sprayStart = performance.now();
    if (F) net.set(`evt/${F.slot}/fe/sp/${uid()}`, v ? { k: sprayK, t: now() } : null);
    if (!v && holding >= 0 && F) net.set(`evt/${F.slot}/fe/u/${holding}`, +used[holding].toFixed(1));
  }

  /* ---------------- الحساب (عند جهاز واحد) ---------------- */
  function hostTick(dt) {
    const f = fe(), sp = f.sp || {}, gas = !!f.gas, t = now();
    const P = players();
    const hits = SPOTS.map(() => 0);
    Object.entries(sp).forEach(([u, s]) => {
      if (!s || s.k == null || s.k < 0) return;
      const p = P.find(x => x.uid === u); if (!p) return;
      const S = SPOTS[s.k]; if (Math.hypot(p.c.pos.x - S.x, p.c.pos.z - S.z) > REACH + .4) return;
      hits[s.k]++; F.sprayed[u] = 1;
    });
    F.s.forEach((s, i) => {
      if (hits[i]) {
        F.lastSpray[i] = t;
        const r = RATE * hits[i] * dt * (hits[i] > 1 ? 1.25 : 1);
        if (s.I > 0) s.I = Math.max(0, s.I - r); else s.C = Math.max(0, s.C - r * 1.6);
        // الرش بيوصل للجيران شوية
        SPOTS[i].nb.forEach(j => { const n = F.s[j]; if (n.I > 0) n.I = Math.max(0, n.I - r * .25); });
      } else if (s.I > 0) {
        s.I = Math.min(1.2, s.I + GROW * dt * (gas ? .35 : 1) * (i === 0 && gas ? 0 : 1));
        if (s.I > .75) SPOTS[i].nb.forEach(j => { const n = F.s[j]; if (n.I === 0 && n.C === 0 && Math.random() < dt * .25) { n.I = .18; n.C = 1; } });
      } else if (s.C > 0) {
        // الجمر لسه سخن: لو محدش رش عليه شوية بيولّع تاني
        if (gas) s.C = Math.max(0, s.C - dt * .08);
        if (s.C > .05 && t - F.lastSpray[i] > 2600) { s.I = .32; F.rk[i] = t; }
      }
    });
    F.maxI = Math.max(F.maxI, total());
    if (!burning() && !F.win) win();
  }
  function win() {
    F.win = true;
    const two = Object.keys(F.sprayed).length > 1;
    // سواد على الحيطة وبودرة على الأرض والرخامة
    const pw = [[6.9, 3.1], [7.0, 4.2], [7.0, 2.0], [6.4, 3.6]].map(([x, z]) => [+(x + (Math.random() - .5) * .3).toFixed(2), +(z + (Math.random() - .5) * .3).toFixed(2), .03, +(.8 + Math.random() * .5).toFixed(2)]);
    pw.push([7.5, 3.1, 1.0, .55]);
    net.set('firemess', { soot: +Math.min(1, F.maxI / 2).toFixed(2), pw });
    ctx.finishEvent({ coins: 50 + (two ? 20 : 0), xp: 50, love: two ? 4 : 2 }, two ? 'طفيتوا الحريقة مع بعض 🧯🧯 +70 ج بس المطبخ عايز تنضيف' : 'طفيت الحريقة 🧯 +50 ج بس المطبخ عايز تنضيف');
  }

  /* ---------------- كل فريم ---------------- */
  function update(dt) {
    animParts(dt);
    if (!F) { if (holding >= 0) drop(true); btn.style.display = putBtn.style.display = 'none'; heldProps(); return; }
    const host = amHost(), f = fe();
    if (host) {
      if (F.net && !F.host) { F.s = F.net.map(([I, C]) => ({ I, C })); }
      hostTick(dt);
      if ((F.pubT -= dt) <= 0) { F.pubT = .2; net.set(`evt/${F.slot}/fi`, { s: F.s.map(s => [+s.I.toFixed(3), +s.C.toFixed(3)]), rk: F.rk }); }
    } else {
      const fi = (ctx.evData() || {}).fi;
      if (fi && fi.s) { F.net = fi.s; fi.s.forEach(([I, C], i) => { const s = F.s[i]; s.I += (I - s.I) * Math.min(1, dt * 6); s.C = C; }); }
      if (fi && fi.rk) Object.entries(fi.rk).forEach(([i, t]) => { if (t > (F.rkSeen?.[i] || 0)) { (F.rkSeen ||= {})[i] = t; reignited(); } });
    }
    if (host && Object.keys(F.rk).length) Object.entries(F.rk).forEach(([i, t]) => { if (t > (F.rkSeen?.[i] || 0)) { (F.rkSeen ||= {})[i] = t; reignited(); } });
    // استهلاك الطفاية والتصويب
    const m = ctx.me();
    if (f.u) Object.entries(f.u).forEach(([i, v]) => { if (!(spraying && holding === +i)) used[+i] = Math.max(used[+i], v || 0); });
    // النار طفت خالص: الطفاية ترجع مكانها لوحدها بعد ثانية ونص (مبتفضلش في إيدك)
    if (holding >= 0 && !burning()) {
      if ((idleT += dt) > 1.5) { const e = EXT[holding]; setSpray(false); drop(true); sfx('latch', { at: { x: e.x, z: e.z } }); toast('النار طفت ✅ رجّعت الطفاية مكانها على الحيطة', 2500); ctx.publish({}); }
    } else idleT = 0;
    putBtn.style.display = holding >= 0 ? '' : 'none';
    if (holding >= 0 && m) {
      btn.style.display = burning() ? '' : 'none';
      if (spraying) {
        used[holding] += dt;
        if (used[holding] >= CAP) { setSpray(false); toast('الطفاية خلصت! 😬 هات التانية من على الحيطة', 2500); }
        // بيلف ناحية أقرب نار
        const tgt = aimSpot(m);
        if (tgt !== sprayK) { sprayK = tgt; net.set(`evt/${F.slot}/fe/sp/${uid()}`, { k: sprayK, t: now() }); }
        if (tgt >= 0) m.face(SPOTS[tgt].x, SPOTS[tgt].z);
        if ((sprayT -= dt) <= 0) { sprayT = .42; sfx('spray', { at: { x: m.pos.x, z: m.pos.z }, vol: 1.1, rate: .8 }); }
        if (m.mode === 'idle') m.mode = 'hand';
      }
    } else { btn.style.display = 'none'; putBtn.style.display = 'none'; }
    visuals(dt);
    heldProps();
    acts2();
  }
  let actsSig = '';
  function acts2() { const sig = JSON.stringify([fe().h, fe().gas, holding, !!F]); if (sig !== actsSig) { actsSig = sig; acts(); exts.forEach((e, i) => (e.g.visible = !Object.values(fe().h || {}).includes(i + 1))); } }
  function aimSpot(m) {
    let best = -1, bd = 1e9;
    F.s.forEach((s, i) => { if (s.I <= 0 && s.C <= 0) return; const S = SPOTS[i], d = Math.hypot(m.pos.x - S.x, m.pos.z - S.z); const w = s.I > 0 ? d : d + 1.5; if (d < REACH + .3 && w < bd) { bd = w; best = i; } });
    return best;
  }
  function reignited() { if (performance.now() - (F.said || 0) < 4000) return; F.said = performance.now(); toast('النار رجعت ولّعت! 🔥 كمّلوا رش لحد ما الجمر يبرد خالص', 3000); sfx('crash', { at: SPOTS[0], vol: .35, rate: 1.4 }); }

  function visuals(dt) {
    const t = performance.now() / 1000;
    let tot = 0;
    F.s.forEach((s, i) => {
      const S = SPOTS[i], fx = F.fx[i], I = s.I; tot += I;
      fx.fl.forEach((sp, k) => {
        const on = I > .02 && k < 3 + Math.round(I * 7);
        sp.visible = on; if (!on) return;
        const ph = sp.userData.ph, fl = .75 + Math.sin(t * 11 + ph) * .15 + Math.sin(t * 23 + ph * 2) * .1;
        const h = (.35 + I * .75) * fl * (k % 3 === 0 ? 1.25 : 1);
        sp.scale.set(h * .62, h, 1);
        sp.position.set(S.x + sp.userData.ox * (.5 + I * .6) + Math.sin(t * 3 + ph) * .03, S.y + h * .45 + Math.sin(t * 7 + ph) * .02, S.z + sp.userData.oz * (.6 + I * .7));
        sp.material.opacity = Math.min(1, .55 + I * .4);
      });
      fx.em.forEach((sp, k) => {
        const on = I <= .02 && s.C > .02; sp.visible = on; if (!on) return;
        const p = .5 + Math.sin(t * 5 + sp.userData.ph) * .5;
        sp.position.set(S.x + (k - 1.5) * .15, S.y + .05, S.z + Math.sin(k * 2.3) * .12); sp.scale.setScalar(.18 + p * .1); sp.material.opacity = .35 + p * .5 * s.C;
      });
      // دخان طالع من كل نار
      if ((fx.smokeT -= dt) <= 0 && (I > .02 || s.C > .05)) { fx.smokeT = I > .02 ? .28 - Math.min(.18, I * .15) : .6; puff(S.x + (Math.random() - .5) * .3, S.y + .4 + I * .5, S.z + (Math.random() - .5) * .3, I > .02 ? '#3a3632' : '#d9d6d0', I > .02 ? .55 : .3, .5 + I * .5); }
    });
    F.haze.forEach((s, i) => { s.material.opacity += (Math.min(.6, tot * .32) * (i % 2 ? .85 : 1) - s.material.opacity) * Math.min(1, dt * .8); s.position.x += Math.sin(t * .3 + i) * dt * .05; });
    ctx.fireLight.position.set(7.2, 1.6, 3.2);
    ctx.fireLight.intensity = tot > .02 ? (2 + tot * 4) * (1 + Math.sin(t * 19) * .12 + Math.sin(t * 31) * .08) : 0;
    ctx.fireLight.distance = 5 + tot * 3;
    const it = world.items.fire; if (it) { const k = F.s.findIndex(s => s.I > 0); if (k >= 0) { it.x = SPOTS[k].x; it.z = SPOTS[k].z; } }
    // البودرة الطالعة من كل طفاية بترش
    const sp = fe().sp || {};
    Object.entries(sp).forEach(([u, s]) => {
      if (!s) return;
      const c = u === uid() ? (spraying ? ctx.me() : null) : ctx.others().get(u)?.char;
      if (!c) return;
      for (let n = 0; n < 2; n++) {
        const fw = _v.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
        const tg = s.k >= 0 ? SPOTS[s.k] : null;
        const ox = c.pos.x + fw.x * .55, oz = c.pos.z + fw.z * .55, oy = 1.05;
        const dx = tg ? tg.x - ox : fw.x * 2.5, dz = tg ? tg.z - oz : fw.z * 2.5, dy = tg ? tg.y + .2 - oy : -.2;
        const L = Math.hypot(dx, dy, dz) || 1, spd = 5 + Math.random() * 2;
        powderPuff(ox, oy, oz, (dx / L + (Math.random() - .5) * .25) * spd, (dy / L + (Math.random() - .3) * .2) * spd, (dz / L + (Math.random() - .5) * .25) * spd);
      }
    });
  }
  function puff(x, y, z, col, op, size) {
    if (parts.length > 160) return;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: col, transparent: true, depthWrite: false, opacity: op }));
    s.position.set(x, y, z); s.scale.setScalar(size * .5); scene.add(s);
    parts.push({ s, vx: (Math.random() - .5) * .2, vy: .55 + Math.random() * .3, vz: (Math.random() - .5) * .2, life: 0, max: 2.6, op, grow: size * 1.2, kind: 'smoke' });
  }
  function powderPuff(x, y, z, vx, vy, vz) {
    if (parts.length > 220) return;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: '#fbfaf6', transparent: true, depthWrite: false, opacity: .85 }));
    s.position.set(x, y, z); s.scale.setScalar(.12); scene.add(s);
    parts.push({ s, vx, vy, vz, life: 0, max: .75, op: .85, grow: 1.6, kind: 'pow' });
  }
  function animParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life += dt; const k = p.life / p.max;
      if (k >= 1) { scene.remove(p.s); p.s.material.dispose(); parts.splice(i, 1); continue; }
      if (p.kind === 'pow') { p.vx *= 1 - dt * 2.2; p.vz *= 1 - dt * 2.2; p.vy = p.vy * (1 - dt * 2.2) - dt * .4; }
      p.s.position.x += p.vx * dt; p.s.position.y = Math.min(2.6, p.s.position.y + p.vy * dt); p.s.position.z += p.vz * dt;
      p.s.scale.setScalar(p.s.scale.x + p.grow * dt);
      p.s.material.opacity = p.op * (1 - k) * (p.kind === 'smoke' ? Math.min(1, k * 4) : 1);
    }
  }
  // الطفاية في إيد اللي شايلها (عند الكل)
  function heldProps() {
    const h = (F && fe().h) || {};
    const want = new Map();
    const m = ctx.me();
    if (holding >= 0 && m) want.set(m, holding);
    Object.entries(h).forEach(([u, v]) => { if (u === uid() || !v) return; const o = ctx.others().get(u); if (o) want.set(o.char, v - 1); });
    held.forEach((g, c) => { if (!want.has(c)) { g.parent && g.parent.remove(g); held.delete(c); } });
    want.forEach((i, c) => {
      let g = held.get(c);
      if (!g) { g = extMesh(); g.scale.setScalar(.95); c.root.add(g); held.set(c, g); }
      g.position.set(-.08, .62, .36); g.rotation.set(0, 0, 0);
      if (c.armIK && c.model) {
        const r = _w.set(-Math.cos(c.yaw), 0, Math.sin(c.yaw));
        c.armIK('R', c.root.localToWorld(_p.set(-.02, 1.15, .36)), _s.copy(r).add(_v.set(0, -1, 0)));
        c.armIK('L', c.root.localToWorld(_p.set(.12, .95, .42)), _s.copy(r).negate().add(_v.set(0, -1, 0)));
      }
    });
  }

  const dbg = () => ({ F: F && F.s.map(s => [+s.I.toFixed(2), +s.C.toFixed(2)]), holding, spraying, used: used.map(u => +u.toFixed(1)), sprayK, win: F && F.win, mess, btn: btn.style.display, put: putBtn.style.display, light: +ctx.fireLight.intensity.toFixed(1) });
  return { dbg, setSpray, start, stop, update, act, on: () => !!(F && burning()), holding: () => holding >= 0 };
}
