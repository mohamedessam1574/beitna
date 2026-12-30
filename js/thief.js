// 🦹 الحرامي: بييجي بالليل لابس لبس حرامي (قناع وهودي أسود وجوانتي وشوال على ضهره)،
// ينط السور ويتسحّب على طراطيف صوابعه، يفتح شباك ويدخل، ويدوّر على فلوس أو ياخد التلفزيون.
// أصوات الدرج والخبط بتصحّيكم، والقلب بيدق لما يكون قريب. أول ما يشوفكم يجري بجد،
// وواحد لوحده مش هيعرف يمسكه: حاصروه مع بعض، أو اقفلوا الباب والشباك عليه، أو اضربوه بالشبشب أو المخدة.
// ولو هرب بياخد حاجة حقيقية من البيت. كل ده متزامن أونلاين: جهاز واحد بيحرّك الحرامي والتاني بيتفرج.
import * as THREE from 'three';

// شبابيك ينفع يدخل منها: رقمها في world.windows، مكانها، واتجاهها لبرة
const WINS = [
  { gi: 1, x: 6.4, z: -6, nx: 0, nz: -1 },
  { gi: 2, x: -7, z: -6, nx: 0, nz: -1 },
  { gi: 3, x: -8, z: -4.4, nx: -1, nz: 0 },
  { gi: 4, x: -8, z: 1.3, nx: -1, nz: 0 },
  { gi: 5, x: 8, z: -3, nx: 1, nz: 0 },
];
const DOOR_IN = [-4, 5.25], DOOR_OUT = [-4, 7.1];
// أماكن ينط منها السور: [جوه، برة]
const FENCE = [];
[-13, -8, -3, 3, 8, 13].forEach(x => FENCE.push([[x, -10.25], [x, -12]]));
[-8, -3, 2, 7, 12].forEach(z => { FENCE.push([[-15.25, z], [-17, z]]); FENCE.push([[15.25, z], [17, z]]); });
[-12, -8, 4, 9, 13].forEach(x => FENCE.push([[x, 15.75], [x, 17.4]]));
const HIDES = [[-1.95, 3.2], [-7.3, -1.2], [1.2, -4.8], [7.3, -5.3], [-.6, 1.2], [6.9, 5.3]];
const SNEAK = .95, RUN = 3.05, RUN_TV = 2.25, WALK = 1.45;
const LYING = ['sleep', 'nap', 'lie'];
const MAX_MS = 165000; // بعد كده بيهرب بأي حاجة معاه
const SAY = {
  spot: ['يا نهار أسود! 😱', 'يا خبر! صاحيين 😨', 'يا ساتر! 🏃'],
  dodge: ['مش هتعرف تمسكني لوحدك 😜', 'هييه! فاتك 🏃💨', 'لوحدك؟ ده بعدك 😏'],
  slip: ['آآآه! الشبشب لأ! 🩴', 'آي آي آي دماغي 😵'],
  pillow: ['يا ساتر! 😵', 'إيه ده! مخدة؟ 🪶'],
  trap: ['الباب مقفول! 😰', 'اتحبست! 😰'],
  caught: ['خلاص خلاص.. مسكتوني 🙌😭'],
  police: ['والنبي يا باشا أنا غلبان 😭', 'مش هعمل كده تاني 😭'],
  bye: ['باي باي 👋💰'],
};
const pick = a => a[(Math.random() * a.length) | 0];

export function initThief(ctx) {
  const { scene, net, world, sfx, toast } = ctx;
  const grid = () => ctx.grid();
  const now = () => net.now();
  const uid = () => net.uid || 'me';
  const V = () => new THREE.Vector3();
  const _a = V(), _b = V(), _c = V(), _p = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = V(), _d = V();

  let T = null;            // الحرامي الحالي (عند كل الأجهزة)
  let stolen = {};         // stolen/tv = وقت ما اتسرق
  let doorLocked = false, winClosedFor = null, gridDoor = false;
  const door = () => world.frontDoor;
  const doorOpen = door() ? { r: door().rotation.y, x: door().position.x, z: door().position.z } : null;
  let car = null, carLoad = null;
  let hbT = 0, wokeAt = 0, lastNoise = 0, lastSay = 0, lastThr = 0, lastHit = 0, resShown = null, slipCd = 0, pilCd = 0;
  let lastGrab = 0, myV = 0, myPrev = null, myLoud = 0, myBump = 0, loudPub = -1, grabShown = false;

  net.on('stolen', v => { stolen = v || {}; applyStolen(); });

  /* ---------------- لبس الحرامي ---------------- */
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, ...o });
  // جروب متظبط على عضمة بس محاوره زي محاور الشخصية (بالمتر)
  function boneFrame(c, name) {
    const b = c.model && c.model.getObjectByName(name); if (!b) return null;
    c.root.updateMatrixWorld(true);
    b.getWorldQuaternion(_q); b.getWorldScale(_s); c.root.getWorldQuaternion(_q2);
    const g = new THREE.Group();
    g.quaternion.copy(_q.invert().multiply(_q2)); g.scale.setScalar(1 / _s.x);
    b.add(g); return g;
  }
  function mesh(geo, mat, parent, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; parent.add(o); o.userData.item = 'thief'; world.pickables.push(o); return o; }
  // هدومه: قماش أسود من فوق لتحت، والدراعات بكم وجوانتي مش جلد غامق
  function knitBody(mt) {
    const o = mt.onBeforeCompile, k = mt.customProgramCacheKey, k0 = k && k !== THREE.Material.prototype.customProgramCacheKey ? k.call(mt) : '';
    mt.color.set('#fff');
    mt.onBeforeCompile = (sh, r) => { o && o.call(mt, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float q = dot(diffuseColor.rgb, vec3(.33)); diffuseColor.rgb = vec3(.024, .025, .03) + vec3(.06, .062, .07) * smoothstep(.0, .5, q); }`); };
    mt.customProgramCacheKey = () => k0 + 'thiefB'; mt.needsUpdate = true;
  }
  function balaclava(c) {
    let hd = null; c.model.traverse(o => { if (o.isSkinnedMesh && /head/i.test(o.material.name)) hd = o; }); if (!hd) return;
    const S = hd.skeleton, at = n => { const i = S.bones.findIndex(b => b.name === n); return i < 0 ? null : new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(S.boneInverses[i]).invert()); };
    const L = at('Bip01_LEye'), R = at('Bip01_REye'); if (!L || !R) return;
    const E = L.clone().add(R).multiplyScalar(.5), w = Math.abs(L.x - R.x) / .07;
    const mt = new THREE.MeshStandardMaterial({ color: '#2b2d33', roughness: 1, side: THREE.DoubleSide });
    mt.onBeforeCompile = sh => {
      sh.uniforms.uEy = { value: new THREE.Vector4(E.x, E.y, E.z, w) };
      sh.vertexShader = 'varying vec3 vBp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBp = position; transformed += normalize(normal) * .0055;');
      sh.fragmentShader = 'varying vec3 vBp; uniform vec4 uEy;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        vec2 eq = vec2(vBp.x - uEy.x, vBp.z - uEy.z - .003) / uEy.w; float ed = pow(abs(eq.x) / .064, 3.0) + pow(abs(eq.y) / .0235, 3.0);
        if (vBp.y < uEy.y + .055 && ed < 1.0) discard;
        float rb = .5 + .5 * sin(vBp.x * 1500.0), rw = .5 + .5 * sin(vBp.z * 1100.0); diffuseColor.rgb *= .62 + .55 * rb * rw + (vBp.y < uEy.y + .055 && ed < 2.1 ? .5 : 0.0);`);
    };
    mt.customProgramCacheKey = () => 'thiefMask';
    // رقبته تحت حرف القناع سودا برضو
    const hm = hd.material, o = hm.onBeforeCompile, k = hm.customProgramCacheKey, k0 = k && k !== THREE.Material.prototype.customProgramCacheKey ? k.call(hm) : '';
    hm.onBeforeCompile = (sh, r) => { o && o.call(hm, sh, r); sh.uniforms.uEz = { value: E.z - .09 }; sh.vertexShader = 'varying float vBz;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBz = position.z;'); sh.fragmentShader = 'varying float vBz; uniform float uEz;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (vBz < uEz) diffuseColor.rgb = vec3(.024, .025, .03);'); };
    hm.customProgramCacheKey = () => k0 + 'thiefN'; hm.needsUpdate = true;
    const m = new THREE.SkinnedMesh(hd.geometry, mt); m.bind(S, hd.bindMatrix); m.position.copy(hd.position); m.quaternion.copy(hd.quaternion); m.scale.copy(hd.scale); m.frustumCulled = false; m.castShadow = false; m.userData.item = 'thief'; hd.parent.add(m); world.pickables.push(m);
  }
  function dress(c) {
    // الهدوم كلها غامقة: هودي وبنطلون وجزمة سودا، والإيدين بقت جوانتي
    c.model.traverse(o => {
      if (!o.isMesh) return;
      const n = o.material.name || '';
      if (/opacity/i.test(n)) { o.visible = false; return; }
      o.material = o.material.clone();
      o.material.color.set(/head/i.test(n) ? '#2a2a2e' : '#3a3b42');
      o.material.roughness = .95;
      if (/head/i.test(n)) o.material.color.set('#fff'); else knitBody(o.material);
    });
    // قناع صوف على راسه نفسها بفتحة للعينين، فعينيه الحقيقية هي اللي باينة (نسخة 250)
    balaclava(c);
    // الشوال على ضهره وعليه علامة الفلوس
    const sp = boneFrame(c, 'Bip01_Spine2');
    if (sp) {
      const jute = M('#9c7a4b', { roughness: 1 });
      const sack = mesh(new THREE.SphereGeometry(.2, 18, 14), jute, sp, 0, -.06, -.27); sack.scale.set(1, 1.2, .78);
      mesh(new THREE.CylinderGeometry(.045, .09, .12, 12), jute, sp, 0, .2, -.25);
      const tie = mesh(new THREE.TorusGeometry(.05, .014, 6, 14), M('#6b4f2c'), sp, 0, .2, -.25); tie.rotation.x = Math.PI / 2;
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
      g.fillStyle = '#4a3418'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 32, 34);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const d = new THREE.Mesh(new THREE.PlaneGeometry(.17, .17), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 1 }));
      d.position.set(0, -.04, -.43); d.rotation.y = Math.PI; sp.add(d);
      c.sack = sack;
    }
    // الكشاف (بالليل)
    const fl = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.028, .034, .2, 10), M('#1b1b1d', { roughness: .4, metalness: .5 }));
    body.rotation.x = Math.PI / 2; fl.add(body);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.03, 12), new THREE.MeshBasicMaterial({ color: '#fff7d6' })); lens.position.z = .101; fl.add(lens);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(.75, 4.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    beam.rotation.x = -Math.PI / 2; beam.position.z = 2.2; beam.castShadow = false; fl.add(beam);
    fl.position.set(-.2, 1.18, .36); fl.rotation.x = .32; c.root.add(fl); c.flash = fl;
    // التلفزيون اللي بيشيله
    const tv = new THREE.Group();
    const pan = new THREE.Mesh(new THREE.BoxGeometry(1.1, .64, .06), M('#0d0d0f', { roughness: .3 })); tv.add(pan);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.04, .58), M('#16181c', { roughness: .15, metalness: .3 })); scr.position.z = -.031; scr.rotation.y = Math.PI; tv.add(scr);
    tv.position.set(0, 1.18, .36); tv.visible = false; tv.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.item = 'thief'; world.pickables.push(o); } });
    c.root.add(tv); c.tvProp = tv;
  }

  /* ---------------- إنشاء ومسح ---------------- */
  function start(slot, seed) {
    stop();
    const c = new ctx.Character({ g: 'm', look: { model: 'rb_m_2' } }); c.noFx = true;
    c.root.userData.pick = 'thief'; c.root.userData.hideTag = true;
    c.speed = SNEAK; scene.add(c.root);
    const r = seed || Math.random;
    const wi = (r() * WINS.length) | 0, w = WINS[wi];
    const sx = w.nz ? w.x : w.nx * 16.9, sz = w.nz ? -11.9 : w.z;
    const ix = w.nz ? w.x : w.nx * 15.2, iz = w.nz ? -10.2 : w.z;
    c.place(sx, sz, Math.atan2(ix - sx, iz - sz)); c.root.visible = false;
    const tag = ctx.makeTag(''); tag.nm.style.display = 'none'; tag.emo.style.display = 'none';
    world.items.thief = { id: 'thief', name: 'حرامي 🦹', actions: [], spots: [], x: sx, z: sz, ry: 0, dyn: true };
    T = {
      c, tag, slot, wi, loot: r() < .5 ? 'tv' : 'cash', t0: now(), host: false,
      // حالة الجهاز اللي بيحرّكه
      ph: 'wait', pt: 0, en: 0, wo: 0, ld: '', sk: 1, seen: 0, stunUntil: 0, tvDrop: 0, steps: [], step: 0, pubT: 0, n: null, s: null, res: null, pol: 0, gone: 0, exit: null, hideAt: 0, dodgeAt: 0, trapSaid: 0,
      // اللي بيتبعت للتانيين
      net: null, lerp: { x: sx, z: sz, y: 0, r: 0 }, dressed: false,
    };
    T.plan = [[ix, iz], [w.x + w.nx * .55, w.z + w.nz * .55]];
    T.inPt = [w.x - w.nx * .8, w.z - w.nz * .8];
    T.steps = T.loot === 'tv'
      ? [{ k: 'kitchen', x: 6.95, z: 5.35, dur: 5 }, { k: 'tv', x: -6.85, z: 3.2, dur: 6 }]
      : [{ k: 'kitchen', x: 6.95, z: 5.35, dur: 6 }, { k: 'night', x: -5.85, z: -4.95, dur: 6 }];
    items();
  }
  function stop() {
    if (!T) { restore(); return; }
    scene.remove(T.c.root); T.c.dispose && T.c.dispose(); T.tag.el.remove();
    world.pickables = world.pickables.filter(o => o.userData.item !== 'thief' && o.userData.item !== 'thdoor' && o.userData.item !== 'thwin');
    delete world.items.thief; delete world.items.thdoor; delete world.items.thwin;
    const d = door(); if (d && d.userData.item === 'thdoor') delete d.userData.item;
    world.windows.forEach(g => { if (g.userData.item === 'thwin') delete g.userData.item; });
    T = null; restore(); grabBtn.style.display = 'none'; grabShown = false;
  }
  function restore() {
    setDoor(false, true); setWin(null);
    applyStolen();
    if (car) { scene.remove(car.g); car = null; }
  }

  /* ---------------- الباب والشباك والتلفزيون ---------------- */
  function setDoor(lock, instant) {
    const d = door(); doorLocked = lock;
    if (lock && !gridDoor) { grid().blockRect(-4, 6, 1.3, .1, 0, .15); gridDoor = true; }
    if (!lock && gridDoor) { grid().unblockRect(-4, 6, 1.3, .1, 0, .15); gridDoor = false; }
    if (d && instant && doorOpen && doorMoved) { d.rotation.y = lock ? Math.PI : doorOpen.r; d.position.z = lock ? 6.06 : doorOpen.z; doorMoved = lock; }
    if (lock) doorMoved = true;
  }
  let doorMoved = false;
  function animDoor(dt) {
    // بنحرّك الباب بس لو احنا اللي قفلناه (عشان منتخانقش مع باب الضيوف)
    const d = door(); if (!d || !doorOpen || !doorMoved) return;
    const tr = doorLocked ? Math.PI : doorOpen.r, tz = doorLocked ? 6.06 : doorOpen.z, k = Math.min(1, dt * 7);
    d.rotation.y += (tr - d.rotation.y) * k; d.position.z += (tz - d.position.z) * k;
    if (!doorLocked && Math.abs(tr - d.rotation.y) < .01) { d.rotation.y = tr; d.position.z = tz; doorMoved = false; }
  }
  // الشباك بيتفتح على الآخر: الإزاز بيتزق لجنب والقايم اللي في النص بيتشال، فالفتحة كلها فاضية
  function winParts(gi) { const gl = world.windows[gi]; if (!gl) return null; const mul = gl.parent && gl.parent.children[4]; return { gl, mul }; }
  function setWin(gi) {
    if (winClosedFor === gi) return;
    if (winClosedFor != null) { const w = winParts(winClosedFor); if (w && w.gl.userData.x0 != null) { w.gl.position.x = w.gl.userData.x0; w.gl.scale.x = 1; if (w.mul) w.mul.visible = true; } }
    winClosedFor = gi;
    if (gi != null) { const w = winParts(gi); if (w) { if (w.gl.userData.x0 == null) w.gl.userData.x0 = w.gl.position.x; w.gl.scale.x = .1; w.gl.position.x = w.gl.userData.x0 + .5; if (w.mul) w.mul.visible = false; } }
  }
  const tvSet = () => { const o = world.items.tv?.obj; return o ? o.children.slice(3, 7) : []; };
  const tvGone = () => !!(stolen.tv && now() - stolen.tv < 2 * 3600e3);
  function applyStolen() {
    const it = world.items.tv; if (!it) return;
    const taking = !!(T && (T.net ? T.net.ld === 'tv' : T.ld === 'tv'));
    const gone = tvGone() || taking;
    tvSet().forEach(m => (m.visible = !gone));
    if (!it._acts) it._acts = it.actions;
    if (tvGone()) { it.actions = [{ id: 'buytv', th: 1, label: 'اشتروا تلفزيون جديد 📺 (80 ج)' }]; it.name = 'مكان التلفزيون (اتسرق 😢)'; }
    else { it.actions = it._acts; it.name = 'التلفزيون 📺'; }
    if (gone && ctx.tvOn()) ctx.setTV(false);
  }
  setInterval(() => { if (stolen.tv && !tvGone()) { stolen = {}; net.set('stolen/tv', null); applyStolen(); toast('البوليس لقى التلفزيون ورجّعه 📺👮'); } }, 30000);
  let buying = false;
  // back = التلفزيون رجع من غير دفع (وصلت شاشة جديدة من المحل)
  async function buyTV(back) {
    if (!tvGone() || buying) { if (!back && !buying) toast('التلفزيون في مكانه خلاص 📺'); return; }
    if (back) { await net.set('stolen/tv', null); stolen = {}; applyStolen(); return; }
    buying = true; try { await payTV(); } finally { buying = false; }
  }
  async function payTV() {
    const res = await net.tx('eco', cur => { cur = cur || { coins: 0, xp: 0, love: 0 }; if ((cur.coins || 0) < 80) return undefined; return { ...cur, coins: cur.coins - 80 }; });
    if (!res.committed) { toast('الفلوس مش مكفية 😅 التلفزيون هيرجع لوحده لما البوليس يلاقيه'); sfx('fail'); return; }
    // انتوا الاتنين دوستوا في نفس اللحظة: واحد بس بيدفع والتاني فلوسه ترجع (نسخة 185)
    const r = await net.tx('stolen/tv', cur => cur ? null : undefined);
    if (!r.committed) { net.tx('eco', cur => cur ? { ...cur, coins: (cur.coins || 0) + 80 } : undefined); return; }
    stolen = {}; applyStolen();
    sfx('cash'); toast('اشتريتوا تلفزيون جديد 📺🎉');
  }

  /* ---------------- الأصوات والصحيان ---------------- */
  const LOUD = { bark: [1.1, 30], creak: [.6, 7], latch: [.7, 7], drawer: [1, 13], cutlery: [.9, 13], crash: [.55, 16], thud: [.8, 10], cloth: [.6, 6], switch: [.8, 9], stHard: [.8, 8] };
  function playNoise(n) {
    const [v, far] = LOUD[n.k] || [.7, 10];
    sfx(n.k === 'thud' ? 'stWood' : n.k, { at: { x: n.x, z: n.z }, vol: v * 1.3, far, rate: n.k === 'thud' ? .7 : 1 });
    if (n.k === 'thud') sfx('cloth', { at: { x: n.x, z: n.z }, vol: .6, far: 7 });
    // لو نايم وسمعت: تصحى مخضوض
    const m = ctx.me(); if (!m || !n.w) return;
    const d = Math.hypot(m.pos.x - n.x, m.pos.z - n.z);
    const heard = d < far * .8 || (ctx.inside(m.pos.x, m.pos.z) && ctx.inside(n.x, n.z) && d < 14);
    if (heard && LYING.includes(m.mode) && now() - wokeAt > 8000) {
      wokeAt = now(); ctx.goIdle(); ctx.shake(.28, .9); hbT = 0;
      toast(n.k === 'bark' ? 'صحيت على نباح الكلب!! 🐕 في حد في البيت' : n.k === 'crash' ? 'صحيت على خبطة في المطبخ!! 😨 في حد في البيت' : n.k === 'drawer' ? 'صحيت على صوت درج بيتفتح… 😨 في حد في البيت' : n.k === 'thud' ? 'صحيت على خبطة… 😨 في حد دخل البيت! اتسحّب بالراحة ومتجريش' : 'صحيت على صوت غريب… 😨', 4000);
    }
  }
  function noise(k, x, z, wake = true) { const n = { k, x: +x.toFixed(2), z: +z.toFixed(2), t: now(), w: wake ? 1 : 0 }; T.n = n; lastNoise = n.t; playNoise(n); }
  function say(text) { if (!T) return; T.s = { t: now(), x: text }; lastSay = T.s.t; showSay(text); }
  function showSay(text) { const t = T && T.tag; if (!t) return; t.bub.textContent = text; t.bub.classList.remove('hide'); clearTimeout(t.timer); t.timer = setTimeout(() => t.bub.classList.add('hide'), 3500); }

  /* ---------------- مين اللي بيحرّكه ---------------- */
  function players() {
    const out = [];
    const m = ctx.me(); if (m && ctx.place() === 'home') out.push({ uid: uid(), c: m, me: true });
    ctx.others().forEach((o, u) => { if (o.data?.on && (o.data.place || 'home') === 'home' && o.char.root.visible) out.push({ uid: u, c: o.char, name: o.data.name, g: o.data.g }); });
    return out;
  }
  const amHost = () => { const p = players(); return p.length && p.map(x => x.uid).sort()[0] === uid(); };
  const awake = c => !LYING.includes(c.mode) && !c.pose;
  const dist2 = (c, x, z) => Math.hypot(c.pos.x - x, c.pos.z - z);

  /* ---------------- الحركة ---------------- */
  function goTo(x, z, speed, then, sneak = false) {
    // مبيدخلش أوضة بابها مقفول (نسخة 111)
    if (ctx.doorShut && ctx.doorShut(x, z) && !ctx.doorShut(T.c.pos.x, T.c.pos.z)) return false;
    const c = T.c, p = grid().find(c.pos.x, c.pos.z, x, z);
    if (!p) return false;
    const last = p[p.length - 1];
    if (Math.hypot(last[0] - x, last[1] - z) > 1.2) return false;
    c.speed = speed; T.sk = sneak ? 1 : 0; c.walk(p, then);
    return true;
  }
  // حركة متبرمجة (نط سور، دخول من شباك): من نقطة لنقطة بقوس
  function arc(from, to, dur, h, mode, then) {
    const c = T.c; c.path = []; c.mode = mode; T.arc = { from, to, dur, h, t: 0, then };
    c.targetYaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  }
  function setPh(ph) { T.ph = ph; T.pt = now(); }
  // التسلّق من الشباك: يحط إيده على الحافة ويطلع يقعد مقرفص عليها جوه فتحة الشباك، وبعدين ينزل من الناحية التانية
  // (الحافة على ارتفاع 0.98 والفتحة 0.94 بس، فهو مقرفص ومايل لقدام عشان ميخبطش في الحيطة ولا في الشباك)
  const SILL = .98;
  function climbWin(inward, then) {
    const w = WINS[T.wi], c = T.c, s = inward ? 1 : -1; // s: ناحية برة اللي جاي منها
    const sx = w.x + w.nx * .14 * s, sz = w.z + w.nz * .14 * s, ex = w.x - w.nx * .62 * s, ez = w.z - w.nz * .62 * s;
    c.path = []; c.mode = 'hide';
    c.targetYaw = Math.atan2(-w.nx * s, -w.nz * s); c.yaw = c.targetYaw;
    T.arc = null;
    // 1) يقرّب من الحيطة ويحط إيديه على الحافة  2) يشد نفسه لفوق لازق في الحيطة من برة  3) يدخل رجليه ويقعد على الحافة
    // 4) يبص يمين وشمال لحظة  5) ينط للناحية التانية
    const ax = w.x + w.nx * .44 * s, az = w.z + w.nz * .44 * s, bx = w.x + w.nx * .34 * s, bz = w.z + w.nz * .34 * s;
    T.kf = { t: 0, segs: [
      { from: [c.pos.x, 0, c.pos.z], to: [ax, 0, az], dur: .3, hands: 1 },
      { from: [ax, 0, az], to: [bx, SILL, bz], dur: .65, ease: 'up', hands: 1 },
      { from: [bx, SILL, bz], to: [sx, SILL, sz], dur: .35, hands: 1 },
      { from: [sx, SILL, sz], to: [sx, SILL, sz], dur: .35 },
      { from: [sx, SILL, sz], to: [ex, 0, ez], dur: .6, ease: 'drop' },
    ], i: 0, then };
  }
  function stepKf(dt) {
    const K = T.kf, c = T.c, S = K.segs[K.i]; K.t += dt;
    const k = Math.min(1, K.t / S.dur);
    const e = k * k * (3 - 2 * k);
    const y = S.ease === 'up' ? S.from[1] + (S.to[1] - S.from[1]) * Math.sin(k * Math.PI / 2) : S.ease === 'drop' ? S.from[1] + (S.to[1] - S.from[1]) * k * k : S.to[1];
    c.root.position.set(S.from[0] + (S.to[0] - S.from[0]) * e, y, S.from[2] + (S.to[2] - S.from[2]) * e);
    c.mode = K.i === 0 ? 'take' : 'hide';
    if (k >= 1) { K.i++; K.t = 0; if (K.i >= K.segs.length) { T.kf = null; c.root.position.y = 0; c.mode = 'idle'; K.then && K.then(); } }
  }

  function hostAI(dt) {
    const c = T.c, t = now(), P = players();
    // بيبدأ لما حد يكون في البيت
    // 💡 نور برا منوّر: الحرامي بيقف يبص ويتردد، وساعات بيرجع من غير ما يدخل (نسخة 128، طلب محمد)
    if (T.ph === 'wait' && !T.lc) {
      T.lc = 1;
      if (ctx.outLight && ctx.outLight()) {
        c.root.visible = true; setPh('balk'); c.mode = 'idle'; c.face(-2, 0);
        const give = Math.random() < .55, me0 = T;
        setTimeout(() => { if (T === me0 && T.ph === 'balk') say(give ? 'النور منوّر برا… لأ مش النهارده 😬' : 'النور منوّر… هتسحّب بالراحة 🤫'); }, 900);
        setTimeout(() => { if (T !== me0 || T.ph !== 'balk') return; if (give) { c.root.visible = false; finish('light'); } else { T.sk = 1; setPh('wait'); } }, 3600);
        return;
      }
    }
    if (T.ph === 'balk') return;
    // 🐕 الكلب ماسكه من هدومه (نسخة 140): أول ما حد صاحي يوصله يمسكه، ولو اتأخرتوا أوي بيفلت
    if (T.ph === 'dogheld') {
      c.mode = 'kneel';
      const n = P.filter(p => awake(p.c)).map(p => ({ p, d: dist2(p.c, c.pos.x, c.pos.z) })).sort((a, b) => a.d - b.d)[0];
      if (n && n.d < 1.7) return catchIt(false, { uid: n.p.uid, name: n.p.me ? ctx.myName() : (n.p.name || 'حبيبك'), g: n.p.me ? ctx.myG() : n.p.g, dog: T.dogName || 'الكلب' });
      if (t - T.pt > 45000) { say('فلت منه! 🏃'); c.mode = 'idle'; toFence(); }
      return;
    }
    if (T.ph === 'wait') { c.root.visible = true; setPh('in0'); arc([c.pos.x, c.pos.z], T.plan[0], 1.1, 1.1, 'walk', () => { noise('stHard', c.pos.x, c.pos.z, false); setPh('sneak'); if (!goTo(T.plan[1][0], T.plan[1][1], SNEAK, () => { setPh('pry'); c.mode = 'take'; c.face(WINS[T.wi].x, WINS[T.wi].z); }, true)) { c.place(...T.plan[1]); setPh('pry'); c.mode = 'take'; } }); }
    if (T.kf) { stepKf(dt); return; }
    if (T.arc) {
      const A = T.arc; A.t += dt; const k = Math.min(1, A.t / A.dur), e = k * k * (3 - 2 * k);
      c.root.position.set(A.from[0] + (A.to[0] - A.from[0]) * e, Math.sin(Math.PI * k) * A.h, A.from[1] + (A.to[1] - A.from[1]) * e);
      if (k >= 1) { c.root.position.y = 0; T.arc = null; c.mode = 'idle'; A.then && A.then(); }
      return;
    }
    if (T.ph === 'gone' || T.ph === 'end') return;
    // ⏱️ بعد وقت طويل بيهرب بأي حاجة معاه
    if (!T.late && t - T.t0 > MAX_MS && !['caught', 'police', 'out', 'vault', 'stun'].includes(T.ph)) { T.late = 1; T.seen = 1; if (T.inside || T.en) flee(true); else toFence(); }

    // هل شافكم؟
    const threats = P.filter(p => awake(p.c));
    const near = threats.map(p => ({ p, d: dist2(p.c, c.pos.x, c.pos.z) })).sort((a, b) => a.d - b.d);
    const solo = threats.length === 1;
    const spots = n => {
      const dx = n.p.c.pos.x - c.pos.x, dz = n.p.c.pos.z - c.pos.z, L = Math.hypot(dx, dz) || 1;
      const front = (Math.sin(c.yaw) * dx + Math.cos(c.yaw) * dz) / L > .42;   // جوه 65 درجة قدّامه
      const loud = loudOf(n.p.uid) && n.d < 6.5;
      return loud || (front && n.d < 4.6 && grid().los(c.pos.x, c.pos.z, n.p.c.pos.x, n.p.c.pos.z));
    };
    // «امسكه»: حد وصله من غير ما يشوفه
    const g = (ctx.evData() || {}).thg;
    if (g && g.t > lastGrab) { lastGrab = g.t; if (now() - g.t < 4000) tryGrab(g.by, P); }
    if (!T.seen && !['caught', 'police'].includes(T.ph)) {
      // لوحدك (نسخة 129): ميشوفكش غير لو انت قدّامه، أو لو جريت أو خبطت في حاجة جنبه. من وراه وبالراحة تقدر توصله
      const s = near.find(n => solo && T.en ? spots(n) : (n.d < 2.2 || (n.d < 4.6 && grid().los(c.pos.x, c.pos.z, n.p.c.pos.x, n.p.c.pos.z))));
      if (s && T.ph !== 'in0') { T.seen = 1; say(pick(SAY.spot)); sfx('screamM', { at: { x: c.pos.x, z: c.pos.z }, vol: .5 }); flee(); }
    }
    // المسك
    if (!['caught', 'police', 'in0', 'out', 'vault'].includes(T.ph) && T.en) {
      const stunned = t < T.stunUntil, trapped = T.ph === 'trapped' || (T.inside && doorLocked && !openWin());
      const n1 = near.filter(n => n.d < (stunned ? 1.25 : 1.05)), n2 = near.filter(n => n.d < 1.75);
      if ((n1.length && (stunned || trapped)) || n2.length >= 2) return catchIt(n2.length >= 2);
      if (n1.length === 1 && t - T.dodgeAt > 1100 && (T.seen || !solo)) dodge(n1[0].p);
    }
    if (T.ph === 'stun') { if (t >= T.stunUntil) { c.mode = 'idle'; flee(); } return; }
    if (T.ph === 'pry' && t - T.pt > 900 && !T.pry1) { T.pry1 = 1; noise('creak', c.pos.x, c.pos.z, false); }
    if (T.ph === 'pry' && t - T.pt > 2600) {
      noise('latch', c.pos.x, c.pos.z, false); T.wo = 1; setWin(WINS[T.wi].gi); setPh('climb');
      climbWin(true, () => { T.en = 1; T.inside = 1; noise('thud', c.pos.x, c.pos.z); nextStep(); });
      items();
    }
    if (T.ph === 'search') {
      const st = T.steps[T.step], el = (t - T.pt) / 1000;
      if (st.k === 'kitchen') { if (!T.n1 && el > .8) { T.n1 = 1; noise('drawer', c.pos.x, c.pos.z); } if (!T.n2 && el > 2.6) { T.n2 = 1; noise(Math.random() < .55 ? 'crash' : 'cutlery', c.pos.x, c.pos.z); } }
      if (st.k === 'night') { if (!T.n1 && el > .8) { T.n1 = 1; noise('drawer', c.pos.x, c.pos.z); } if (!T.n2 && el > 3) { T.n2 = 1; noise('cloth', c.pos.x, c.pos.z); } }
      if (st.k === 'tv') { if (!T.n1 && el > 1) { T.n1 = 1; noise('switch', c.pos.x, c.pos.z); } if (!T.n2 && el > 3.5) { T.n2 = 1; noise('cloth', c.pos.x, c.pos.z); } }
      if (el > st.dur) {
        if (st.k === 'tv') { T.ld = 'tv'; applyStolen(); }
        else if (!T.ld) T.ld = 'cash';
        T.step++; nextStep();
      }
    }
    if (T.ph === 'trapped') {
      // محبوس: بيستخبى ويغيّر مكانه لو حد قرّب، ولو حد فتح الباب أو الشباك يجري
      const sig = exits().map(e => e.k).join();
      if (sig && sig !== T.trapSig) { T.trapSig = sig; return flee(); }
      if (t - T.hideAt > 1200 && (c.mode !== 'walk' || !c.path.length)) {
        T.hideAt = t;
        const nearest = near[0];
        if (!nearest || nearest.d < 4.5) {
          const opts = HIDES.map(h => ({ h, s: Math.min(...threats.map(p => dist2(p.c, h[0], h[1])), 99) })).sort((a, b) => b.s - a.s);
          for (const o of opts.slice(0, 3)) if (Math.hypot(o.h[0] - c.pos.x, o.h[1] - c.pos.z) > 1 && goTo(o.h[0], o.h[1], RUN * .9, () => { c.mode = 'hide'; })) break;
        }
      }
    }
    if (T.ph === 'flee' && c.mode !== 'walk' && !T.arc) flee();
    if (T.ph === 'out' && T.outT != null) {
      // بيجري بعيد برة السور وبعدين يختفي
      T.outT += dt; const k = Math.min(1, T.outT / 1.8); c.mode = 'walk';
      c.root.position.set(T.outFrom[0] + T.outDir[0] * 6 * k, 0, T.outFrom[1] + T.outDir[1] * 6 * k);
      if (k >= 1) { c.root.visible = false; T.outT = null; escaped(); }
    }
  }
  function openWin() { return T.wo && !(ctx.evData().lk || {}).win; }
  function nextStep() {
    const c = T.c, st = T.steps[T.step];
    if (!st) { // خلّص: يرجع من الشباك ويمشي
      setPh('leave');
      const w = WINS[T.wi];
      if (!openWin() || !goTo(T.inPt[0], T.inPt[1], SNEAK, () => openWin() ? climbOut() : flee(), true)) flee();
      return;
    }
    setPh('go'); T.n1 = T.n2 = 0;
    if (!goTo(st.x, st.z, SNEAK, () => { setPh('search'); c.mode = st.k === 'night' ? 'hide' : 'take'; c.face(st.k === 'kitchen' ? 8 : st.k === 'tv' ? -7.6 : -5.85, st.k === 'night' ? -5.6 : st.z); }, true)) { T.step++; nextStep(); }
  }
  function climbOut() {
    const c = T.c; setPh('climb');
    climbWin(false, () => { T.inside = 0; noise('thud', c.pos.x, c.pos.z, false); toFence(); });
  }
  function exits() {
    const ex = [];
    if (openWin()) ex.push({ k: 'win', p: T.inPt });
    if (!doorLocked) ex.push({ k: 'door', p: DOOR_IN });
    return ex;
  }
  function threatList() { return players().filter(p => awake(p.c)); }
  function flee(late) {
    const c = T.c; T.seen = 1;
    if (T.ph !== 'flee') { setPh('flee'); }
    const sp = T.ld === 'tv' ? RUN_TV : RUN, th = threatList();
    if (T.inside) {
      const ex = exits().map(e => ({ ...e, s: Math.min(...th.map(p => dist2(p.c, e.p[0], e.p[1])), 20) - Math.hypot(e.p[0] - c.pos.x, e.p[1] - c.pos.z) * .35 })).sort((a, b) => b.s - a.s);
      for (const e of ex) {
        const ok = goTo(e.p[0], e.p[1], sp, () => {
          if (e.k === 'win' && openWin()) climbOut();
          else if (e.k === 'door' && !doorLocked) { goTo(DOOR_OUT[0], DOOR_OUT[1], sp, () => { T.inside = 0; toFence(); }) || flee(); }
          else flee();
        });
        if (ok) return;
      }
      // مفيش مخرج
      setPh('trapped'); T.hideAt = 0; T.trapSig = '';
      if (now() - T.trapSaid > 6000) { T.trapSaid = now(); say(pick(SAY.trap)); }
      if (late) escapeSmash();
      return;
    }
    toFence();
  }
  function toFence() {
    const c = T.c, th = threatList(); setPh('flee');
    const sp = T.ld === 'tv' ? RUN_TV : RUN;
    const opts = FENCE.map(f => ({ f, s: Math.min(...th.map(p => dist2(p.c, f[0][0], f[0][1])), 30) * 1.2 - Math.hypot(f[0][0] - c.pos.x, f[0][1] - c.pos.z) })).sort((a, b) => b.s - a.s);
    for (const o of opts.slice(0, 4)) {
      if (goTo(o.f[0][0], o.f[0][1], T.seen ? sp : WALK, () => vault(o.f), !T.seen)) return;
    }
    vault(opts[0].f);
  }
  function vault(f) {
    const c = T.c; setPh('vault');
    noise('stHard', c.pos.x, c.pos.z, false);
    arc([c.pos.x, c.pos.z], f[1], 1.0, 1.15, 'walk', () => {
      const dx = f[1][0] - f[0][0], dz = f[1][1] - f[0][1], L = Math.hypot(dx, dz) || 1;
      setPh('out'); T.outFrom = f[1]; T.outDir = [dx / L, dz / L]; T.outT = 0; c.speed = RUN;
      if (T.en) say(pick(SAY.bye));
    });
  }
  // لو اتحبس للآخر: بيكسر الشباك ويهرب
  function escapeSmash() {
    const w = WINS[T.wi], c = T.c;
    noise('crash', w.x, w.z); toast('الحرامي كسر الشباك 💥', 2500);
    c.place(T.inPt[0], T.inPt[1]); climbOut();
  }
  function dodge(p) {
    const c = T.c; T.dodgeAt = now();
    const dx = c.pos.x - p.c.pos.x, dz = c.pos.z - p.c.pos.z, L = Math.hypot(dx, dz) || 1;
    const side = Math.random() < .5 ? 1 : -1;
    const tx = c.pos.x + (dx / L) * 1.3 + (-dz / L) * side * 1.1, tz = c.pos.z + (dz / L) * 1.3 + (dx / L) * side * 1.1;
    if (grid().freeAt(tx, tz) && grid().los(c.pos.x, c.pos.z, tx, tz)) arc([c.pos.x, c.pos.z], [tx, tz], .32, .12, 'walk', () => flee());
    if (now() - lastSay > 3500) say(pick(SAY.dodge));
    if (!T.seen) { T.seen = 1; }
    if (p.me) toast(players().filter(q => awake(q.c)).length > 1 ? 'لوحدك مش هتعرف تمسكه 😅 حاصروه انتوا الاتنين، أو اقفلوا الباب والشباك، أو ارميه بالشبشب 🩴' : 'شافك وزاغ منك 😅 حاصره عند الشباك، أو اقفل الباب والشباك، أو ارميه بالشبشب 🩴', 3500);
    else T.hint = { t: now(), to: p.uid };
  }
  function catchIt(together, soloBy) {
    const c = T.c; c.path = []; T.arc = null; T.kf = null; c.root.position.y = 0; setPh('caught'); c.mode = 'kneel';
    // بيركع ووشه للي مسكه، ومش لازق في الرخامة أو الحيطة (نسخة 151)
    { const P = players().filter(p => awake(p.c)).sort((a, b) => dist2(a.c, c.pos.x, c.pos.z) - dist2(b.c, c.pos.x, c.pos.z))[0], G = grid();
      const w = P ? Math.atan2(P.c.pos.x - c.pos.x, P.c.pos.z - c.pos.z) : c.yaw; let best = null;
      for (let i = 0; i < 12; i++) { const y = w + i * Math.PI / 6, clear = d => G.freeAt(c.pos.x + Math.sin(y) * d, c.pos.z + Math.cos(y) * d), v = (clear(.35) ? 0 : 4) + (clear(.7) ? 0 : 2) + (clear(-.45) ? 0 : 1.5) + (P && dist2(P.c, c.pos.x, c.pos.z) < 1.2 && Math.cos(y - w) > .6 ? 1.2 : 0) + (1 - Math.cos(y - w)); if (!best || v < best[0]) best = [v, y]; }
      if (best) c.targetYaw = c.yaw = best[1]; }
    T.tog = together ? 1 : 0; T.solo = soloBy || null;
    say(pick(SAY.caught)); sfx('win'); ctx.shake(.15, .4);
    // اللي سرقه بيرجع مكانه
    if (T.ld) { T.back = T.ld === 'tv' ? 'tv' : 'cash'; }
    if (T.ld === 'tv') { T.ld = ''; T.tvDrop = 1; applyStolen(); } else T.ld = '';
    items();
  }
  // مسكة لوحدك: لازم تكون جنبه ومشافكش
  function tryGrab(by, P) {
    const p = P.find(q => q.uid === by); if (!p) return;
    const c = T.c, d = dist2(p.c, c.pos.x, c.pos.z);
    const ok = !T.seen && !T.kf && !T.arc && T.en && T.inside && ['go', 'search', 'leave'].includes(T.ph) && d < 1.7;
    if (ok) { sfx('hug', { at: { x: c.pos.x, z: c.pos.z } }); catchIt(false, { uid: by, name: p.me ? ctx.myName() : (p.name || 'حبيبك'), g: p.me ? ctx.myG() : p.g }); return; }
    if (d < 2.4 && !['caught', 'police', 'stun'].includes(T.ph) && !T.kf) dodge(p);
  }
  function police() {
    if (T.ph !== 'caught') return;
    setPh('police'); T.pol = now(); say(pick(SAY.police));
    if (doorLocked) net.set(`evt/${T.slot}/lk/door`, false);
    setTimeout(() => { if (!T || T.ph !== 'police') return; setDoor(false); const c = T.c; const go = () => { if (!goTo(-4, 16.1, WALK, () => arc([c.pos.x, c.pos.z], [-4, 18.5], 1.7, 0, 'walk', board))) board(); }; T.inside ? (goTo(DOOR_OUT[0], DOOR_OUT[1], WALK, () => { T.inside = 0; go(); }) || board()) : go(); }, 2200);
  }
  function board() { if (!T || T.gone) return; T.gone = now(); T.c.root.visible = false; setTimeout(() => finish('caught'), 6500); }
  function escaped() {
    if (!T.en) return finish(T.dog ? 'dog' : 'scared');
    return finish(T.ld === 'tv' ? 'tv' : 'cash');
  }
  function finish(res) {
    if (!T || T.res) return;
    T.res = res; T.ph = 'end'; pubNow();
    const slot = T.slot;
    if (res === 'caught') {
      const so = T.solo, alone = so ? (so.dog ? `${so.dog} مسك الحرامي من هدومه و${so.name} ${so.g === 'f' ? 'خلّصت' : 'خلّص'} عليه 🐕💪` : `${so.name} ${so.g === 'f' ? 'مسكت' : 'مسك'} الحرامي ${so.g === 'f' ? 'لوحدها' : 'لوحده'} 💪`) : '';
      const back = T.back === 'tv' ? ' والتلفزيون رجع مكانه 📺' : T.back === 'cash' ? ' والفلوس رجعت الدرج 💵' : '';
      ctx.finishEvent({ coins: so ? 100 : 80, xp: 60, love: so ? 2 : 4 }, so ? `${alone} والبوليس خده 🚓${back} +100 ج` : (T.tog ? 'مسكتوا الحرامي مع بعض 🦸🦸 والبوليس خده 🚓' : 'مسكتوا الحرامي والبوليس خده 🚓') + back + ' +80 ج');
      net.tx('album/' + ctx.today() + '_thief', cur => cur ? undefined : { text: so ? `${alone} والبوليس خده 🦹🚓` : 'مسكنا حرامي مع بعض والبوليس خده 🦹🚓', t: now() });
      // حبيبك مش موجود: يلاقي الخبر أول ما يفتح
      if (so) net.set('thnote', { text: `🦹 ${alone}`, by: so.uid, t: now() });
    } else if (res === 'scared') ctx.finishEvent({ coins: 20, xp: 15 }, 'خوّفتوا الحرامي وهرب قبل ما يدخل 💪 +20 ج');
    else if (res === 'dog') ctx.finishEvent({ coins: 25, xp: 20 }, `${T.dogName || 'الكلب'} نبح وجري ورا الحرامي فهرب قبل ما يدخل 🐕 +25 ج`);
    else if (res === 'light') ctx.finishEvent({ coins: 10, xp: 10 }, 'الحرامي لقى نور برا منوّر واتردد ومشي 💡 +10 ج');
    else if (res === 'tv') { net.set('stolen/tv', now()); ctx.failEvent('الحرامي هرب بالتلفزيون 📺😭 اشتروا واحد جديد أو استنوا البوليس يلاقيه', 0); }
    else ctx.failEvent('الحرامي هرب ومعاه 40 جنيه من الدرج 😭', 40);
    resShown = slot;
  }

  /* ---------------- مزامنة ---------------- */
  function pubNow() {
    const c = T.c;
    const d = { x: +c.pos.x.toFixed(2), z: +c.pos.z.toFixed(2), y: +c.root.position.y.toFixed(2), r: +c.yaw.toFixed(2), m: c.mode, v: c.root.visible ? 1 : 0, sk: T.sk && c.mode === 'walk' ? 1 : 0, sp: +c.speed.toFixed(2), ph: T.ph, kf: T.kf ? T.kf.i + 1 : 0, seen: T.seen ? 1 : 0, en: T.en, wo: T.wo, ld: T.ld, in: T.inside ? 1 : 0, st: T.stunUntil, pol: T.pol, gone: T.gone, res: T.res, by: uid() };
    if (T.n) d.n = T.n; if (T.s) d.s = T.s; if (T.hint) d.hint = T.hint;
    net.set(`evt/${T.slot}/th`, d);
  }
  function follow(dt) {
    const d = T.net = ctx.evData().th; if (!d) { T.c.root.visible = false; return; }
    const c = T.c, L = T.lerp;
    c.root.visible = !!d.v;
    const jump = Math.hypot(c.pos.x - d.x, c.pos.z - d.z) > 3;
    const k = jump ? 1 : Math.min(1, dt * 9);
    c.root.position.x += (d.x - c.root.position.x) * k; c.root.position.z += (d.z - c.root.position.z) * k; c.root.position.y += (d.y - c.root.position.y) * k;
    c.targetYaw = d.r; c.mode = d.m; c.path = []; c.speed = d.sp || 1;
    T.ph = d.ph; T.en = d.en; T.wo = d.wo; T.inside = d.in; T.seen = d.seen || 0;
    if (T.ld !== d.ld) { T.ld = d.ld; applyStolen(); }
    T.sk = d.sk; T.stunUntil = d.st || 0; T.pol = d.pol || 0; T.gone = d.gone || 0;
    if (d.n && d.n.t > lastNoise) { lastNoise = d.n.t; playNoise(d.n); }
    if (d.s && d.s.t > lastSay) { lastSay = d.s.t; showSay(d.s.x); }
    if (d.hint && d.hint.to === uid() && d.hint.t > (T.hintSeen || 0)) { T.hintSeen = d.hint.t; toast('لوحدك مش هتعرف تمسكه 😅 حاصروه انتوا الاتنين، أو اقفلوا الباب والشباك، أو ارميه بالشبشب 🩴', 3500); }
    if (d.res && resShown !== T.slot) {
      resShown = T.slot;
      const msg = { caught: 'مسكتوا الحرامي والبوليس خده 🚓', scared: 'خوّفتوا الحرامي وهرب قبل ما يدخل 💪', light: 'الحرامي لقى نور برا منوّر واتردد ومشي 💡', tv: 'الحرامي هرب بالتلفزيون 📺😭', cash: 'الحرامي هرب ومعاه 40 جنيه 😭' }[d.res];
      if (msg) toast(msg, 4500); sfx(d.res === 'caught' || d.res === 'scared' || d.res === 'light' || d.res === 'dog' ? 'win' : 'fail');
    }
  }

  /* ---------------- الضرب بالشبشب والمخدة ---------------- */
  function act(id, item) {
    if (id === 'buytv') return buyTV();
    if (!T) return;
    const m = ctx.me(), c = T.c, d = dist2(m, c.pos.x, c.pos.z), slot = T.slot;
    if (id === 'thslip') {
      if (performance.now() < slipCd) return toast('استنى ثانية… بتجيب الشبشب التاني 🩴', 1500);
      if (d > 10) return toast('بعيد أوي، قرّب شوية 🏃', 1600);
      slipCd = performance.now() + 4500;
      const hit = d < 6.5 || Math.random() < .45;
      ctx.cancelTimed(); m.clearPose(); m.path = []; m.face(c.pos.x, c.pos.z); m.mode = 'give'; setTimeout(() => { if (m.mode === 'give') m.mode = 'idle'; }, 600);
      net.set(`evt/${slot}/thr`, { t: now(), by: uid(), k: 'slip', fx: +m.pos.x.toFixed(2), fz: +m.pos.z.toFixed(2), tx: +(c.pos.x + (hit ? 0 : 1.4)).toFixed(2), tz: +(c.pos.z + (hit ? 0 : .8)).toFixed(2), hit: hit ? 1 : 0 });
      return;
    }
    if (id === 'thpil') {
      if (performance.now() < pilCd) return;
      if (d > 2.4) return toast('قرّب منه الأول عشان تضربه بالمخدة 🛏️', 1800);
      pilCd = performance.now() + 2500;
      ctx.cancelTimed(); m.clearPose(); m.path = []; m.face(c.pos.x, c.pos.z); m.mode = 'give'; setTimeout(() => { if (m.mode === 'give') m.mode = 'idle'; }, 700);
      net.set(`evt/${slot}/thr`, { t: now(), by: uid(), k: 'pil', fx: +m.pos.x.toFixed(2), fz: +m.pos.z.toFixed(2), tx: +c.pos.x.toFixed(2), tz: +c.pos.z.toFixed(2), hit: 1 });
      return;
    }
    if (id === 'thcall') {
      net.tx(`evt/${slot}/pol`, cur => cur ? undefined : now());
      sfx('click'); toast('📞 ألو.. البوليس؟ في حرامي عندنا ومسكناه! 👮', 3000);
      return;
    }
    if (id === 'thdoor') {
      const lock = !doorLocked, outside = m.pos.z > 6;
      ctx.walkTo(-4, outside ? 6.75 : 5.3, () => { m.face(-4, 6); net.set(`evt/${slot}/lk/door`, lock); sfx('latch', { at: { x: -4, z: 6 } }); if (lock) sfx('doorClose', { at: { x: -4, z: 6 } }); toast(lock ? 'قفلت الباب بالمفتاح 🔑' : 'فتحت الباب 🔓', 1800); ctx.publish({}); });
      return;
    }
    if (id === 'thwin') {
      const w = WINS[T.wi], outside = !ctx.inside(m.pos.x, m.pos.z);
      ctx.walkTo(w.x + w.nx * (outside ? .8 : -.8), w.z + w.nz * (outside ? .8 : -.8), () => { m.face(w.x, w.z); net.set(`evt/${slot}/lk/win`, true); sfx('latch', { at: { x: w.x, z: w.z } }); toast('قفلت الشباك 🪟', 1800); ctx.publish({}); });
    }
  }
  // الشبشب بيطير (عند الكل)
  const flying = [];
  function throwFx(r) {
    const g = new THREE.Group();
    if (r.k === 'slip') {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(.11, .025, .27), M('#2f6fd6')); g.add(sole);
      const strap = new THREE.Mesh(new THREE.TorusGeometry(.05, .012, 6, 12, Math.PI), M('#f2f2f2')); strap.position.z = .04; g.add(strap);
    } else {
      const p = new THREE.Mesh(new THREE.BoxGeometry(.5, .14, .34), M('#f4efe6', { roughness: 1 })); g.add(p);
    }
    g.position.set(r.fx, 1.3, r.fz); scene.add(g);
    flying.push({ g, r, t: 0, dur: r.k === 'slip' ? Math.max(.25, Math.hypot(r.tx - r.fx, r.tz - r.fz) / 14) : .3 });
    sfx('cloth', { at: { x: r.fx, z: r.fz }, vol: .6 });
  }
  function animThrows(dt) {
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i]; f.t += dt; const k = Math.min(1, f.t / f.dur);
      f.g.position.set(f.r.fx + (f.r.tx - f.r.fx) * k, 1.3 + Math.sin(Math.PI * k) * .9 - k * .2, f.r.fz + (f.r.tz - f.r.fz) * k);
      f.g.rotation.x += dt * 14; f.g.rotation.y += dt * 6;
      if (k >= 1) {
        scene.remove(f.g); flying.splice(i, 1);
        if (f.r.hit) { sfx(f.r.k === 'slip' ? 'squash' : 'blanket', { at: { x: f.r.tx, z: f.r.tz }, vol: 1 }); if (f.r.k === 'pil') ctx.feathers && ctx.feathers(f.r.tx, f.r.tz); }
        else sfx('stHard', { at: { x: f.r.tx, z: f.r.tz } });
      }
    }
  }
  function onThrow(r, host) {
    throwFx(r);
    if (!host || !r.hit || !T || ['caught', 'police', 'end', 'out', 'vault', 'in0'].includes(T.ph)) return;
    setTimeout(() => {
      if (!T || ['caught', 'police', 'end', 'out', 'vault'].includes(T.ph)) return;
      const c = T.c; c.path = []; T.arc = null; T.kf = null; c.root.position.y = 0;
      T.stunUntil = now() + (r.k === 'slip' ? 1700 : 2100); setPh('stun'); c.mode = 'wet'; T.seen = 1;
      say(pick(r.k === 'slip' ? SAY.slip : SAY.pillow));
      if (T.ld === 'tv') { T.ld = ''; T.tvDrop = 1; applyStolen(); toast('الحرامي وقّع التلفزيون 📺 ورجع مكانه', 2200); }
    }, r.k === 'slip' ? 300 : 150);
  }

  /* ---------------- حاجات تتداس عليها ---------------- */
  function items() {
    if (!T) return;
    if (!world.items.thdoor) {
      world.items.thdoor = { id: 'thdoor', name: 'باب البيت 🚪', actions: [], spots: [], x: -4, z: 6, ry: 0, dyn: true };
      const d = door(); if (d) { d.userData.item = 'thdoor'; world.pickables.push(d); }
    }
    world.items.thdoor.actions = [{ id: 'thdoor', th: 1, label: doorLocked ? 'افتح الباب 🔓' : 'اقفل الباب بالمفتاح 🔑' }];
    if (T.wo && !world.items.thwin) {
      const w = WINS[T.wi], g = world.windows[w.gi];
      world.items.thwin = { id: 'thwin', name: 'الشباك اللي دخل منه 🪟', actions: [{ id: 'thwin', th: 1, label: 'اقفل الشباك 🪟' }], spots: [], x: w.x, z: w.z, ry: 0, dyn: true };
      if (g) { g.userData.item = 'thwin'; world.pickables.push(g); }
    }
    if (world.items.thwin) world.items.thwin.actions = openWin() ? [{ id: 'thwin', th: 1, label: 'اقفل الشباك 🪟' }] : [{ id: 'thwinx', th: 1, label: 'الشباك مقفول ✅', disabled: true }];
    const ph = T.ph, a = [];
    if (ph === 'caught') a.push({ id: 'thcall', th: 1, label: 'كلّم البوليس 📞' });
    else if (ph === 'police' || ph === 'end') a.push({ id: 'thx', th: 1, label: 'البوليس جاي ياخده 🚓', disabled: true });
    else { a.push({ id: 'thslip', th: 1, label: 'ارميه بالشبشب 🩴' }); a.push({ id: 'thpil', th: 1, label: 'اضربه بالمخدة 🛏️' }); }
    world.items.thief.actions = a;
    world.items.thief.name = ph === 'caught' ? 'الحرامي (مسكتوه 🙌)' : 'حرامي 🦹';
  }

  /* ---------------- البوليس ---------------- */
  function policeCar(dt) {
    const pol = T && T.pol;
    if (!pol) { if (car) { scene.remove(car.g); car = null; } return; }
    if (!car) {
      const g = new THREE.Group(); g.rotation.y = Math.PI / 2; scene.add(g);
      const bar = new THREE.Group(); bar.position.y = 1.62; g.add(bar);
      const red = new THREE.Mesh(new THREE.BoxGeometry(.32, .1, .16), new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); red.position.x = -.2; bar.add(red);
      const blue = new THREE.Mesh(new THREE.BoxGeometry(.32, .1, .16), new THREE.MeshBasicMaterial({ color: '#2a6bff' })); blue.position.x = .2; bar.add(blue);
      car = { g, red, blue, sirenT: 0 };
      if (!carLoad) carLoad = ctx.loadProp('police_car', 1.5).catch(() => null);
      carLoad.then(p => { if (!car || car.g !== g || !p) return; const o = p.obj.clone(); g.add(o); const box = new THREE.Box3().setFromObject(o); bar.position.y = box.max.y + .02; });
    }
    const t = (now() - pol) / 1000, arrive = 4.5, Z = 19.4;
    let x;
    if (t < arrive) { const k = t / arrive; x = -45 + 41 * (1 - (1 - k) * (1 - k)); }
    else if (!T.gone) x = -4;
    else { const k = Math.max(0, (now() - T.gone) / 1000 - 1.2) / 5; x = -4 + 49 * k * k; }
    car.g.position.set(x, 0, Z);
    const blink = Math.floor(performance.now() / 180) % 2;
    car.red.material.color.set(blink ? '#ff2a2a' : '#3a0b0b'); car.blue.material.color.set(blink ? '#102040' : '#2a6bff');
    if ((car.sirenT -= dt) <= 0 && x < 40) { car.sirenT = 2.2; sfx('siren'); }
  }

  /* ---------------- مسكة لوحدك (نسخة 129) ---------------- */
  // كل موبايل بيقيس سرعة صاحبه وخبطاته في العفش ويبعتها، واللي بيحرّك الحرامي بيعرف منها مين عامل دوشة
  const grabBtn = document.createElement('button');
  grabBtn.id = 'grabBtn'; grabBtn.textContent = 'امسكه 🤲';
  grabBtn.style.cssText = 'position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:41;padding:14px 26px;border-radius:30px;border:3px solid #fff;background:#1f7a3a;color:#fff;font:800 20px inherit;box-shadow:0 6px 18px #0007;display:none;user-select:none;-webkit-user-select:none';
  document.body.appendChild(grabBtn);
  grabBtn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); grab(); });
  function grab() {
    if (!T) return;
    const m = ctx.me(); ctx.cancelTimed(); m.clearPose(); m.path = []; m.face(T.c.pos.x, T.c.pos.z); m.mode = 'hug';
    setTimeout(() => { if (m.mode === 'hug') ctx.goIdle(); }, 1400);
    net.set(`evt/${T.slot}/thg`, { by: uid(), t: now() });
    grabBtn.style.display = 'none'; grabShown = false;
  }
  function loudOf(u) {
    if (u === uid()) return myLoud || now() - myBump < 1600;
    const l = ((ctx.evData() || {}).thl || {})[u]; return !!(l && (l.l || now() - (l.b || 0) < 1600));
  }
  function bump() { if (!T || !T.en || ['end', 'caught', 'police'].includes(T.ph)) return; if (now() - myBump < 900) return; myBump = now(); const m = ctx.me(); sfx('stWood', { at: { x: m.pos.x, z: m.pos.z }, vol: .9, rate: .8 }); pubLoud(true); }
  function pubLoud(force) { if (!T) return; const l = myLoud ? 1 : 0; if (!force && l === loudPub) return; loudPub = l; net.set(`evt/${T.slot}/thl/${uid()}`, { l, b: myBump }); }
  function soloStep(dt) {
    const m = ctx.me(); if (!m) return;
    // سرعتي: جري = دوشة، مشي بالراحة (الدايرة نصها) = مفيش صوت
    if (myPrev) { const v = Math.hypot(m.pos.x - myPrev.x, m.pos.z - myPrev.z) / Math.max(dt, 1e-3); myV += (Math.min(v, 6) - myV) * Math.min(1, dt * 6); }
    myPrev = { x: m.pos.x, z: m.pos.z };
    myLoud = m.mode === 'walk' && myV > 1.75;
    pubLoud(false);
    const c = T.c, d = dist2(m, c.pos.x, c.pos.z);
    const show = !T.seen && T.en && T.inside && ['go', 'search', 'leave'].includes(T.ph) && !(T.net ? T.net.kf : T.kf) && d < 1.35 && awake(m) && ctx.place() === 'home';
    if (show !== grabShown) { grabShown = show; grabBtn.style.display = show ? '' : 'none'; if (show) toast('مشافكش 🤫 دوس «امسكه» بسرعة!', 1800); }
  }
  // خبر لحبيبك لو كان مش موجود وقت المسكة
  net.on('thnote', v => {
    if (!v || !v.t || v.by === uid()) return;
    let seen = 0; try { seen = +localStorage.getItem('thnoteSeen') || 0; } catch { }
    if (v.t <= seen || now() - v.t > 3 * 864e5) return;
    try { localStorage.setItem('thnoteSeen', String(v.t)); } catch { }
    setTimeout(() => toast(v.text, 6000), 2500);
  });

  /* ---------------- كل فريم ---------------- */
  function update(dt) {
    if (T && T.c) T.c.touch = !!T.arc || !!T.kf || ['caught', 'police', 'end', 'out', 'vault', 'in0', 'dogheld', 'stun', 'climb'].includes(T.ph);   // ممسوك أو بينط: برّه قاعدة الزحزحة
    animDoor(dt); animThrows(dt);
    const ed = ctx.evData() || {};
    const lk = ed.lk || {};
    if (T && !!lk.door !== doorLocked) { setDoor(!!lk.door); items(); }
    if (!T) return;
    const T0 = T, host = amHost();   // الحدث ممكن يخلص في نص اللقطة (البوليس خده، أو الوقت فات)، فبنقف هنا (نسخة 183)
    if (host && !T.host && T.net && T.net.ph) { // بقيت أنا اللي بحرّكه (التاني خرج): نكمّل من آخر حالة
      const d = T.net, c0 = T.c;
      Object.assign(T, { ph: d.ph, en: d.en, wo: d.wo, ld: d.ld, inside: d.in, pol: d.pol || 0, gone: d.gone || 0, seen: d.ph === 'flee' || d.ph === 'trapped' ? 1 : T.seen });
      c0.root.position.set(d.x, 0, d.z); c0.path = []; T.arc = null; T.kf = null; T.net = null;
      if (d.ph === 'end') { }
      else if (['go', 'search', 'leave'].includes(d.ph)) { T.step = Math.min(T.step, T.steps.length); nextStep(); }
      else if (['flee', 'climb', 'stun', 'trapped', 'vault', 'out'].includes(d.ph)) { if (d.ph === 'out' || d.ph === 'vault') { c0.root.visible = false; escaped(); } else d.in ? flee() : toFence(); }
      else if (['caught', 'police'].includes(d.ph)) { T.ph = d.ph; if (d.ph === 'police' && !T.gone) board(); }
      else { T.ph = 'wait'; }
    }
    T.host = host;
    const c = T.c;
    if (ed.thr && ed.thr.t > lastThr) { lastThr = ed.thr.t; if (now() - ed.thr.t < 4000) onThrow(ed.thr, host); if (T !== T0) return; }
    if (host) {
      if (ed.pol && !T.pol && T.ph === 'caught') police();
      if (T === T0 && T.ph === 'caught' && now() - T.pt > 20000) police();
      if (T === T0 && T.ph !== 'end') hostAI(dt);
      if (T !== T0) return;
      c.update(dt);
      if ((T.pubT -= dt) <= 0) { T.pubT = .12; pubNow(); if (T !== T0) return; }
    } else { follow(dt); c.update(dt); }
    if (T.wo && !lk.win) setWin(WINS[T.wi].gi); else setWin(null);
    if (T.wo && !world.items.thwin) items();
    if (world.items.thwin && lk.win && world.items.thwin.actions[0].id === 'thwin') items();
    if (T._ph !== T.ph) { T._ph = T.ph; items(); }
    visuals(dt);
    soloStep(dt);
    const it = world.items.thief; it.x = c.pos.x; it.z = c.pos.z;
    const s = ctx.project(_p.set(c.pos.x, c.pos.y + 2.2, c.pos.z));
    T.tag.el.style.display = s.vis && c.root.visible ? '' : 'none';
    T.tag.el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%,-100%)`;
    heart(dt);
    policeCar(dt);
  }
  // لمسات الحركة: التسحيب، الكشاف، شيل التلفزيون، إيدين لفوق
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  function visuals(dt) {
    const c = T.c;
    if (!c.model) return;
    if (!T.dressed) { T.dressed = true; dress(c); }
    const walking = c.mode === 'walk';   // سرعة الخطوة بقت محسوبة في avatar.js من المسافة الحقيقية
    const f = _a.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)), r = _b.set(-Math.cos(c.yaw), 0, Math.sin(c.yaw)); // r = يمين الحرامي
    if (T.sk && walking) { c.lean('Bip01_Spine1', f, .32); c.lean('Bip01_Head', f, -.18); }
    // وهو بيتسلّق الشباك: ضهره مايل لقدام وراسه واطية عشان تعدّي من الفتحة، وإيديه على الحافة لحد ما يطلع عليها
    const seg = T.kf ? T.kf.i : T.net && T.net.kf ? T.net.kf - 1 : -1;
    if (seg >= 0) {
      c.lean('Bip01_Spine1', f, seg >= 1 && seg <= 3 ? .55 : .25); c.lean('Bip01_Head', f, seg >= 1 && seg <= 3 ? .25 : 0);
      const w = WINS[T.wi];
      if (w && seg <= 2 && T.ld !== 'tv') {
        const y = SILL + .02;
        // الكفين قافلين على حافة الشباك
        for (const [sd, sg] of [['L', -1], ['R', 1]]) c.grab(sd, _c.set(w.x + r.x * .26 * sg, y, w.z + r.z * .26 * sg), f.clone().add(V3(0, -.25, 0)), V3(0, -1, 0), _p.copy(r).multiplyScalar(sg).add(_s.set(0, -1, 0)), .45);
      }
      c.flash.visible = false;
      return;
    }
    const tvOn = T.ld === 'tv' && !['caught', 'police'].includes(T.ph);
    c.tvProp.visible = tvOn;
    const night = ctx.isNight() && c.root.visible && !tvOn && ['sneak', 'pry', 'go', 'search', 'leave', 'in0', 'climb', 'flee', 'trapped'].includes(T.ph);
    c.flash.visible = night;
    const L = (x, y, z, out) => c.root.localToWorld(out.set(x, y, z));
    if (tvOn) {
      for (const [sd, sg] of [['L', -1], ['R', 1]]) c.grab(sd, L(-.47 * sg, 1.13, .38, _c), f.clone().add(V3(0, -.3, 0)), r.clone().multiplyScalar(-sg).add(V3(0, .3, 0)), _p.copy(r).multiplyScalar(sg).add(_s.set(0, -1, 0)), .4);
    } else if (T.ph === 'search') {
      const k = performance.now() / 1000;
      // بيقلّب في الدرج بإيديه الاتنين
      for (const [sd, sg] of [['R', 1], ['L', -1]]) c.grab(sd, L(-.12 * sg + Math.sin(k * 7 + sg) * .07, c.mode === 'hide' ? .55 : .98, .5 + Math.cos(k * 5 + sg * 2) * .06, _c), f.clone().add(V3(0, -.6, 0)), V3(0, -1, 0).addScaledVector(r, -.3 * sg), _p.copy(r).multiplyScalar(sg).add(_s.set(0, -1, 0)), .4 + .3 * Math.sin(k * 7 + sg));
      c.flash.visible = false;
    } else if (night && c.mode !== 'scared') {
      c.grab('R', L(-.2, 1.16, .32, _c), f.clone().add(V3(0, -.1, 0)).addScaledVector(r, -.1), r.clone().negate(), _p.copy(r).add(_s.set(0, -1, 0)), .85);
    }
    if (['caught', 'police'].includes(T.ph) && c.root.visible) {
      // رافع إيديه والكفين باينين
      for (const [sd, sg] of [['L', -1], ['R', 1]]) c.grab(sd, L(-.24 * sg, c.mode === 'kneel' ? 1.5 : 2.05, .1, _c), V3(0, 1, 0), f, _p.copy(r).multiplyScalar(sg).add(_s.set(0, -.6, 0)), .06);
    }
    if (T.ph === 'stun' || c.mode === 'wet') {
      const hb = c.model.getObjectByName('Bip01_Head'), hp = hb ? hb.getWorldPosition(_c) : L(0, 1.7, .05, _c);
      for (const [sd, sg] of [['L', -1], ['R', 1]]) c.grab(sd, hp.clone().addScaledVector(r, .095 * sg).add(V3(0, .12, 0)), V3(0, 1, 0).addScaledVector(r, -.5 * sg), r.clone().multiplyScalar(-sg), _p.copy(r).multiplyScalar(sg).add(_s.set(0, -.2, 0)), .2);
    }
  }
  // القلب بيدق لما الحرامي قريب منك جوه البيت
  function heart(dt) {
    const m = ctx.me(); if (!m || !T.en || !T.c.root.visible || ['caught', 'police', 'end', 'out'].includes(T.ph)) return;
    const d = dist2(m, T.c.pos.x, T.c.pos.z);
    const woke = now() - wokeAt < 6000;
    if (d > 10 && !woke) return;
    if ((hbT -= dt) > 0) return;
    const k = Math.max(0, Math.min(1, (10 - d) / 8));
    hbT = 1.05 - k * .5;
    sfx('heart', { vol: .5 + k * .6 });
  }

  // علامات صغيرة فوق الحاجات اللي ممكن تعملوها
  function marks(want) {
    if (!T || !T.en || ['caught', 'police', 'end', 'out'].includes(T.ph)) { if (T && T.ph === 'caught') want.set('thief', '📞'); return; }
    if (T.inside && !doorLocked && world.items.thdoor) want.set('thdoor', '🔑');
    if (openWin() && world.items.thwin && T.inside) want.set('thwin', '🪟');
  }
  function banner() {
    if (T && T.ph === 'dogheld') return `🐕 ${T.dogName || 'الكلب'} ماسك الحرامي من هدومه! روحوا امسكوه بسرعة`;
    if (!T || !T.en) return null;
    const ph = T.ph;
    if (ph === 'caught') return '🙌 مسكتوا الحرامي! دوسوا عليه وكلّموا البوليس 📞';
    if (ph === 'police' || ph === 'end') return '🚓 البوليس جاي ياخد الحرامي';
    if (ph === 'trapped') return '🔒 الحرامي اتحبس جوه! امسكوه';
    if (ph === 'out') return '🏃 الحرامي نط من فوق السور…';
    if (T.seen) return '🦹 الحرامي بيهرب! حاصروه مع بعض، أو اقفلوا الباب والشباك، أو ارموه بالشبشب 🩴';
    return '🦹 في حرامي في البيت! اتحركوا بالراحة واقفلوا عليه الباب والشباك';
  }

  // 🐕 الكلب (نسخة 140): نباح بيصحّي النايمين، أو بيخوّف الحرامي فيهرب، أو بيمسكه من هدومه
  function dog(kind, x, z, name) {
    if (!T || !amHost()) return;
    if (kind === 'bark') { if (now() - lastNoise > 2500) noise('bark', x, z); return; }
    if (['caught', 'police', 'end', 'out', 'vault', 'dogheld', 'climb'].includes(T.ph) || T.inside || T.kf) return;
    const c = T.c; c.path = []; T.arc = null; c.root.position.y = 0; c.root.visible = true;
    T.dog = 1; T.seen = 1; T.dogName = name;
    if (kind === 'scare') { say('كلب!! 😱🐕'); sfx('screamM', { at: { x: c.pos.x, z: c.pos.z }, vol: .5 }); toFence(); }
    else { setPh('dogheld'); c.mode = 'kneel'; c.face(x, z); say('آآه! الكلب ماسكني 😱 سيبني!'); sfx('screamM', { at: { x: c.pos.x, z: c.pos.z }, vol: .6 }); }
    pubNow();
  }
  const dbg = () => T && { ph: T.ph, solo: T.solo && T.solo.name, back: T.back, grabBtn: grabBtn.style.display, myLoud, myV: +myV.toFixed(2), kf: T.kf ? T.kf.i : -1, win: (() => { const g = world.windows[WINS[T.wi].gi]; return g ? +g.scale.x.toFixed(2) : null; })(), en: T.en, wo: T.wo, ld: T.ld, inside: T.inside, x: +T.c.pos.x.toFixed(2), z: +T.c.pos.z.toFixed(2), y: +T.c.root.position.y.toFixed(2), mode: T.c.mode, seen: T.seen, dressed: T.dressed, model: !!T.c.model, res: T.res, pol: T.pol, gone: T.gone, host: T.host, vis: T.c.root.visible, wi: T.wi, loot: T.loot, door: doorLocked, flash: T.c.flash && T.c.flash.visible, tv: T.c.tvProp && T.c.tvProp.visible, acts: world.items.thief && world.items.thief.actions.map(a => a.id).join(',') };
  return { buyTV, char: () => T && T.c, bump, grab, dbg, dog, start, stop, update, act, marks, banner, tvGone, applyStolen, active: () => !!T, busy: () => !!(T && ['caught', 'police', 'end'].includes(T.ph)) };
}
