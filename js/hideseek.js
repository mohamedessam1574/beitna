// 🙈 الاستغماية في البيت: واحد بيعدّ ووشه في الحيطة، والتاني بيستخبى بجد (مقرفص ورا حاجة أو جوه الدولاب/الدُش/تحت السفرة)
// اللي بيدوّر بيشوف المستخبي بس لو شخصيته نفسها شايفاه (مفيش حيطة ولا عفش في النص)، وبيمسكه لما يلمسه أو يدوس عليه من قريب،
// والأماكن المقفولة بيفتحها بإيده. المستخبي ممكن يجري ويلمس الحيطة قبل ما يتمسك فيكسب.
import * as THREE from 'three';

// [id, الاسم, النوع, أماكن الاستخبى حوالين الحاجة (dx, dz) بإحداثيات الحاجة نفسها]
// behind: مقرفص ورا/جنب الحاجة (ممكن راسه أو رجله تبان)، in: جوه (ميبانش غير لما تفتح)
const SPOTS = [
  ['sofa', 'ورا الكنبة 🛋️', 'behind', [[0, -.85], [.6, -.85], [-.6, -.85]]],
  ['armchair', 'ورا الفوتيه 🪑', 'behind', [[0, -.8], [.78, -.1], [-.78, -.1]]],
  ['bed', 'جنب السرير 🛏️', 'behind', [[-1.3, .45], [1.3, .45], [-1.3, .8], [1.3, .8]]],
  ['washer', 'جنب الغسالة 🧺', 'behind', [[-.64, -.05], [.64, -.05]]],
  ['crib', 'جنب سرير النونة 👶', 'behind', [[-1.0, -.05], [1.0, -.05]]],
  ['bench', 'ورا الدكة 🌳', 'behind', [[0, -.68], [.4, -.68]]],
  ['clothes', 'ورا الغسيل المنشور 👕', 'behind', [[-.65, -.22], [.45, -.22], [-.65, .78]]],
  ['wardrobe', 'جوه الدولاب 👕', 'in', [[0, 0]]],
  ['shower', 'ورا ستارة الدُش 🚿', 'in', [[0, 0]]],
  ['table', 'تحت السفرة 🍽️', 'in', [[0, 0]]],
];
const HIDE_T = 25, BOT_HIDE_T = 10, SEEK_T = 90, PEN = 4, CATCH_D = 1.15, TAP_D = 3.2, BASE_D = .9;
const NOISES = ['giggle', 'sneeze', 'creak', 'giggle', 'cough', 'creak'];
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const spotDef = id => SPOTS.find(s => s[0] === id);

export function initHS(ctx) {
  const { scene, net, $, toast, sfx, world } = ctx;
  const uid = () => net.uid || 'me';
  let hs = null, hsBot = false, ended = {}, noiseI = 0, noiseT = [], losT = 0, vis = false, checking = false, heartT = 0, warnT = 0, bot = null, botAI = null, lastL = 0;
  const bar = document.createElement('div'); bar.className = 'funbar hide'; document.body.appendChild(bar);
  const blind = document.createElement('div'); blind.className = 'blind hide'; document.body.appendChild(blind);
  const ray = new THREE.Raycaster(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  const now = () => net.now();
  const left = (t0, d) => Math.max(0, d - (now() - t0) / 1000);
  const dist = (a, b) => Math.hypot(a.x - b[0], a.z - b[1]);

  /* ---------- أماكن ---------- */
  const local = (it, dx, dz) => { const c = Math.cos(it.ry), s = Math.sin(it.ry); return [it.x + dx * c + dz * s, it.z - dx * s + dz * c]; };
  function hidePos(id) {
    const d = spotDef(id), it = world.items[id]; if (!d || !it) return null;
    if (d[2] === 'in') return [it.x, it.z];
    for (const [dx, dz] of d[3]) { const p = local(it, dx, dz); if (world.grid.freeAt(p[0], p[1]) && world.grid.find(it.spots[0].ax, it.spots[0].az, p[0], p[1])) return p; }
    const p = local(it, d[3][0][0], d[3][0][1]), q = world.grid.nearestFree(p[0], p[1], 2); return q ? [q[0], q[1]] : p;
  }
  // بنمشي لحد قدّام الحاجة لو المكان جوّاها
  const walkTarget = id => { const it = world.items[id]; return spotDef(id)[2] === 'in' ? [it.spots[0].ax, it.spots[0].az] : hidePos(id); };
  const availSpots = () => SPOTS.filter(([id]) => world.items[id] && hidePos(id));
  // الحيطة اللي بنعدّ عندها: جوه البيت جنب الباب، ووشك في الحيطة
  function basePos() {
    for (const [x, z] of [[-1.6, 5.55], [-2.2, 5.55], [-1, 5.5], [1.6, 5.5]]) if (world.grid.freeAt(x, z)) return { x, z, fx: x, fz: 6.5 };
    const q = world.grid.nearestFree(-1.6, 5.5, 3) || [-1.6, 5.2]; return { x: q[0], z: q[1], fx: q[0], fz: 6.5 };
  }

  /* ---------- حاجات بتتحط وقت اللعبة: باب للدولاب، ستارة للدُش، مفرش طويل للسفرة ---------- */
  const props = {}; let propsOn = false;
  const fabric = (c, op = 1) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, side: THREE.DoubleSide, transparent: op < 1, opacity: op });
  function buildProps() {
    const W = world.items.wardrobe, S = world.items.shower, T = world.items.table;
    // الدولاب بقى ليه ضلف حقيقية (نسخة 125): بنستعملها بدل ما نركّب ضلف تانية فوقها
    if (W && !props.wd && W.obj.userData.doors) { const g = new THREE.Group(); W.obj.add(g); props.wd = { g, doors: W.obj.userData.doors.map(d => d.p), inner: new THREE.Object3D(), k: 0, open: 0, it: 'wardrobe' }; }
    if (W && !props.wd) {
      const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#8b6544', roughness: .55 }), gold = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: .8, roughness: .3 });
      const inner = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.0, .01), new THREE.MeshStandardMaterial({ color: '#2a1c12', roughness: 1 })); inner.position.set(0, 1.08, .316); inner.visible = false; g.add(inner);
      const doors = [-1, 1].map(sd => {
        const h = new THREE.Group(); h.position.set(sd * .75, 0, .33);
        const p = new THREE.Mesh(new THREE.BoxGeometry(.745, 2.0, .025), wood); p.position.set(-sd * .3725, 1.08, 0); h.add(p);
        const k = new THREE.Mesh(new THREE.BoxGeometry(.03, .3, .03), gold); k.position.set(-sd * .69, 1.0, .02); h.add(k);
        g.add(h); return h;
      });
      W.obj.add(g); props.wd = { g, doors, inner, k: 0, open: 0, it: 'wardrobe' };
    }
    if (S && !props.cur) {
      const g = new THREE.Group();
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1.1, 6), new THREE.MeshStandardMaterial({ color: '#c0c0c0', metalness: .9 })); rod.rotation.z = Math.PI / 2; rod.position.set(0, 1.97, .5); g.add(rod);
      const geo = new THREE.PlaneGeometry(1.06, 1.8, 24, 1), pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 30) * .025); // كسرات القماش
      geo.translate(.53, 0, 0); geo.computeVertexNormals();
      const c = new THREE.Mesh(geo, fabric('#f2efe6')); c.position.set(-.53, 1.06, .5); g.add(c);
      S.obj.add(g); props.cur = { g, c, k: 1, open: 1, it: 'shower' };
    }
    if (T && !props.cloth) {
      const g = new THREE.Group(), m = fabric('#f3e6cf'), y = .755;
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.84, .012, 1.14), m); top.position.y = y + .006; g.add(top);
      const sk = [[0, .57, 1.84, 0], [0, -.57, 1.84, Math.PI], [.92, 0, 1.14, Math.PI / 2], [-.92, 0, 1.14, -Math.PI / 2]].map(([x, z, w, r]) => {
        const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.y = r;
        const geo = new THREE.PlaneGeometry(w, y - .03, 16, 1); const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * .012 * (1 - p.getY(i) / y));
        geo.translate(0, -(y - .03) / 2, 0); geo.computeVertexNormals();
        const s = new THREE.Mesh(geo, m); h.add(s); g.add(h); return h;
      });
      T.obj.add(g); props.cloth = { g, sk, k: 0, open: 0, it: 'table', chairs: T.obj.children.filter(o => o.isGroup && Math.abs(Math.abs(o.position.z) - .72) < .01).map(o => ({ o, z: o.position.z })) };
    }
  }
  function setProps(on) {
    if (on) buildProps();
    propsOn = on;
    const pk = [];
    Object.values(props).forEach(p => {
      if (p === props.cur) { p.g.visible = true; p.open = on ? 0 : 1; } else { p.g.visible = on; p.open = 0; }
      p.g.traverse(o => { if (o.isMesh) { o.userData.item = p.it; pk.push(o); } });
    });
    // الكراسي بتتسحب لبرّه شوية عشان المفرش ينزل للأرض
    if (props.cloth) props.cloth.chairs.forEach(c => c.o.position.z = on ? c.z * 1.42 : c.z);
    world.pickables = world.pickables.filter(o => !pk.includes(o));
    if (on) world.pickables.push(...pk);
  }
  function animProps(dt) {
    for (const p of Object.values(props)) {
      const was = p.k; p.k += Math.max(-dt * 3, Math.min(dt * 3, p.open - p.k));
      if (p.doors && (propsOn || was > 0)) { p.doors[0].rotation.y = -p.k * 1.75; p.doors[1].rotation.y = p.k * 1.75; p.inner.visible = p.k > .02; }
      if (p.c) { p.c.scale.x = 1 - p.k * .86; }
      if (p.sk) p.sk[0].rotation.x = -p.k * 1.3;
    }
  }
  const openProp = (id, ms = 1800) => { const p = Object.values(props).find(q => q.it === id); if (!p) return; p.open = 1; if (ms) setTimeout(() => { if (propsOn) p.open = 0; }, ms); };

  /* ---------- مين المستخبي ---------- */
  // اللي بيلعب معايا بالذات (في بيت الصحاب ممكن يكون فيه ناس تانية أقرب)
  const P = () => { const o = hs && [hs.seeker, hs.hider].find(u => u && u !== uid() && u !== 'bot'); return o && ctx.mateBy ? ctx.mateBy(o) : ctx.partner(); };
  const hiderChar = () => hs && (hs.hider === 'bot' ? bot : hs.hider === uid() ? ctx.me() : P()?.char);
  const seekerChar = () => hs && (hs.seeker === uid() ? ctx.me() : P()?.char);
  // المستخبي عند اللي بيدوّر بيبان بس لو شخصية اللي بيدوّر شايفاه فعلًا (مفيش حيطة ولا عفش في النص)
  let occ = [];
  function buildOcc() {
    occ = [];
    // الحيطان بتتقص عشان الكاميرا، فبنعمل نسخة بطولها الكامل للحساب بس (مش بتترسم)
    world.walls.forEach(w => {
      if (!w.mesh) return;
      const m = new THREE.Mesh(w.mesh.geometry); m.position.copy(w.mesh.position); m.quaternion.copy(w.mesh.quaternion); m.scale.set(w.mesh.scale.x, 1, w.mesh.scale.z);
      m.updateMatrix(); w.mesh.parent && w.mesh.parent.updateMatrixWorld(); m.matrixWorld.multiplyMatrices(w.mesh.parent ? w.mesh.parent.matrixWorld : new THREE.Matrix4(), m.matrix); m.matrixAutoUpdate = false;
      occ.push(m);
    });
    world.pickables.forEach(o => { const it = o.userData.item; if (it !== 'mate' && !o.userData.floor && !(typeof it === 'string' && it.startsWith('door_'))) occ.push(o); });
    if (ctx.doorOcc) occ.push(...ctx.doorOcc()); // الأبواب بحجمها الكامل (حتى لو متقصوصة قدام الكاميرا)
  }
  const headOf = c => c && c.model && (c._hsHead || (c._hsHead = c.model.getObjectByName('Bip01_Head')));
  function sees(from, c) {
    if (!c || !from) return false;
    const pts = [];
    const h = headOf(c);
    if (h) { h.getWorldPosition(_a); pts.push(_a.clone().add(_s.set(0, .1, 0)), _a.clone()); } else pts.push(_a.set(c.pos.x, 1.4, c.pos.z).clone());
    pts.push(_b.set(c.pos.x, c.mode === 'hide' ? .5 : .95, c.pos.z).clone());
    const eye = _c.set(from.pos.x, 1.55, from.pos.z);
    for (const p of pts) {
      const d = _p.subVectors(p, eye), L = d.length(); if (L > 15) continue; if (L < .6) return true;
      ray.set(eye, d.normalize()); ray.far = L - .12;
      if (!ray.intersectObjects(occ, false).length) return true;
    }
    return false;
  }

  /* ---------- القايمة ---------- */
  function hsMenu() {
    if (ctx.place() !== 'home') { toast('الاستغماية في البيت بس 🏠'); return; }
    const p = ctx.partnerHere();
    if (!p) {
      ctx.modal(`<div style="text-align:center"><div style="font-size:54px">🙈</div><h3 style="margin:4px 0">استغماية مع الكمبيوتر</h3><p style="color:var(--muted)">حبيبك مش أونلاين، فالكمبيوتر هيستخبى في حتة في البيت. إنت هتعدّ ووشك في الحيطة، وبعدين تدوّر: افتح الدولاب والستارة وبص ورا العفش، واسمع كويس 👂. ولو لمس الحيطة قبل ما تمسكه يكسب!</p><button class="btn primary" id="hsGo">يلا 🔍</button></div>`);
      $('hsGo').onclick = () => { $('modal').classList.add('hide'); startBot(); };
      return;
    }
    ctx.modal(`<div style="text-align:center"><div style="font-size:54px">🙈</div><h3 style="margin:4px 0">استغماية مع ${esc(p.data.name)}</h3><p style="color:var(--muted)">اللي بيدوّر يقف وشه في الحيطة ويعدّ ${HIDE_T}، والتاني يستخبى بجد. بعدها يدوّر بعينه وبإيده، ولو المستخبي لمس الحيطة قبل ما يتمسك يكسب 🏃</p>
      <button class="btn primary" id="hsHide">أنا هستخبى 🫣</button><button class="btn" id="hsSeek" style="margin-top:8px">أنا هدوّر 🔍</button></div>`);
    const go = iHide => { $('modal').classList.add('hide'); hsBot = false; net.set('hs', { id: Date.now(), seeker: iHide ? p.uid : uid(), hider: iHide ? uid() : p.uid, phase: 'hide', t0: now(), spot: null, base: basePos() }); };
    $('hsHide').onclick = () => go(true); $('hsSeek').onclick = () => go(false);
  }
  function setHs(v) { if (hsBot) onHs(v); else net.set('hs', v); }
  function updHs(v) { if (!hs) return; if (hsBot) onHs({ ...hs, ...v }); else net.update('hs', v); }

  /* ---------- الكمبيوتر ---------- */
  function startBot() {
    hsBot = true;
    const sp = availSpots(), r = sp[(Math.random() * sp.length) | 0][0];
    setHs({ id: Date.now(), seeker: uid(), hider: 'bot', phase: 'hide', t0: now(), spot: r, hp: hidePos(r), base: basePos() });
  }
  function spawnBot() {
    if (bot || !ctx.Character) return;
    const g = ctx.me().g === 'f' ? 'm' : 'f', M = g === 'f' ? 'rb_f_2' : 'rb_m_3';
    bot = new ctx.Character({ g, look: { model: M }, name: 'الكمبيوتر' }); scene.add(bot.root);
    botAI = { moved: 0, ran: false, wait: 0 };
  }
  function killBot() { if (!bot) return; scene.remove(bot.root); try { bot.dispose && bot.dispose(); } catch { } bot = null; botAI = null; }
  function botHide(id) {
    const hp = hidePos(id), it = world.items[id];
    bot.path = []; bot.place(hp[0], hp[1], Math.atan2(it.x - hp[0], it.z - hp[1])); bot.act('hide');
  }
  function botTick(dt) {
    if (!bot || !hs) return;
    bot.update(dt);
    if (hs.phase !== 'seek' || hs.out === 'run') return;
    const me = ctx.me(), hp = hs.hp, dMe = dist(me.pos, hp), el = (now() - hs.t0) / 1000;
    if (bot.mode === 'walk') return;
    if ((botAI.wait -= dt) > 0) return;
    // لما تقرّب منه أوي ممكن يتسحّب لمكان تاني (مرة أو مرتين في الجيم)
    if (el > 6 && dMe < 2.6 && dMe > 1.3 && botAI.moved < 2 && Math.random() < .5) {
      botAI.moved++;
      const far = availSpots().filter(([id]) => id !== hs.spot && dist(me.pos, hidePos(id)) > 6);
      if (far.length) {
        if (spotDef(hs.spot)[2] === 'in') { const f = world.items[hs.spot].spots[0]; bot.place(f.ax, f.az, bot.yaw); openProp(hs.spot, 1200); }
        const id = far[(Math.random() * far.length) | 0][0], np = hidePos(id), tg = walkTarget(id), path = world.grid.find(bot.pos.x, bot.pos.z, tg[0], tg[1]);
        if (path) { sfx('squeak', { at: { x: bot.pos.x, z: bot.pos.z }, vol: .8 }); updHs({ out: 'move', spot: id, hp: np }); bot.root.visible = true; bot.walk(path, () => { botHide(id); updHs({ out: false }); }); return; }
      }
    } else if (dMe < 2.6) botAI.wait = 4;
    // لو إنت بعيد عن الحيطة ممكن يجري يلمسها
    const b = hs.base;
    if (!botAI.ran && el > 25 && dist(me.pos, [b.x, b.z]) > 8 && spotDef(hs.spot)[2] === 'behind' && (botAI.force || Math.random() < dt * .08)) {
      const path = world.grid.find(bot.pos.x, bot.pos.z, b.x, b.z);
      if (path) { botAI.ran = true; updHs({ out: 'run' }); bot.walk(path, () => { if (hs && hs.phase === 'seek') updHs({ phase: 'end', found: false, winner: 'bot', base: { ...hs.base, hit: 1 } }); }); }
    }
  }

  /* ---------- الحالة ---------- */
  function onHs(v) {
    const prev = hs; hs = v || null;
    if (!hs) { bar.classList.add('hide'); blind.classList.add('hide'); cleanup(); return; }
    if (hs.seeker !== uid() && hs.hider !== uid()) { hs = null; return; }
    if (!prev || prev.id !== hs.id) {
      sfx('pop'); setProps(true); buildOcc(); checking = false; vis = false;
      const r = rnd(hs.id); noiseT = []; for (let t = 10 + r() * 6; t < SEEK_T; t += t < 45 ? 11 + r() * 6 : 6 + r() * 4) noiseT.push([t, NOISES[(r() * NOISES.length) | 0]]); noiseI = 0;
      if (hs.hider === 'bot') { spawnBot(); botHide(hs.spot); }
      if (hs.seeker === uid()) startCount();
      if (hs.hider === uid()) { toast('🫣 استخبى بسرعة! اختار مكان', 3000); hideMenu(); }
    }
    if (hs.phase === 'seek' && prev && prev.phase === 'hide' && prev.id === hs.id) {
      if (hs.seeker === uid()) { const me = ctx.me(); if (me.mode === 'count') { me.act('idle'); ctx.publish({ act: null, face: null }); } toast('🔍 دوّر! افتح وبص بنفسك، واسمع كويس 👂', 3500); sfx('whistle'); }
      else toast('🤫 بدأ يدوّر! متتحركش… ولو لقيت فرصة اجري المس الحيطة 🏃', 3500);
    }
    if (hs.phase === 'end' && !ended[hs.id]) { ended[hs.id] = 1; endHs(); }
  }
  function startCount() {
    const b = hs.base || basePos(), me = ctx.me();
    const atBase = () => { me.path = []; me.place(b.x, b.z, Math.atan2(b.fx - b.x, b.fz - b.z)); me.act('count'); ctx.publish({ act: 'count', obj: null, face: [b.fx, b.fz] }); };
    if (dist(me.pos, [b.x, b.z]) < .4 || !ctx.walkTo(b.x, b.z, atBase)) atBase();
  }
  function hideMenu() {
    ctx.openPanel('hs', '🫣 استخبى فين؟', `<p style="color:var(--muted);margin:0 2px 8px">اختار مكان وشخصيتك هتجري تستخبى فيه. ${esc(P()?.data?.name || '')} وشه في الحيطة دلوقتي 😉. خلي بالك: ورا العفش ممكن راسك تبان من بعيد، وجوه الدولاب محدش يشوفك غير لما يفتحه</p><div class="hsgrid">${availSpots().map(([id, n]) => `<button data-sp="${id}">${n}</button>`).join('')}</div>`);
    $('panelBody').querySelectorAll('[data-sp]').forEach(b => b.onclick = () => {
      const id = b.dataset.sp, hp = hidePos(id); $('panel').classList.add('hide');
      const tg = walkTarget(id); ctx.walkTo(tg[0], tg[1], () => settle(id, hp)) || settle(id, hp);
    });
  }
  // المستخبي بيقعد مكانه: مقرفص ووشه للحاجة اللي مستخبي وراها، أو جوه (ميبانش)
  function settle(id, hp) {
    if (!hs || hs.hider !== uid()) return;
    const me = ctx.me(), it = world.items[id], d = spotDef(id);
    me.path = []; me.place(hp[0], hp[1], Math.atan2(it.x - hp[0], it.z - hp[1]));
    me.act('hide'); ctx.publish({ act: 'hide', obj: null, face: [it.x, it.z] });
    updHs({ spot: id, hp, out: false });
    if (d[2] === 'in') { sfx(id === 'wardrobe' ? 'doorClose' : 'cloth', { vol: .6 }); openProp(id, 0); setTimeout(() => { const p = Object.values(props).find(q => q.it === id); if (p && propsOn) p.open = 0; }, 900); }
    toast(`استخبيت ${d[1]} 🤫 متتحركش!`, 3000); sfx('pop');
  }
  function endHs() {
    const iWon = hs.winner === uid(), bot = hs.hider === 'bot', iSeek = hs.seeker === uid(), d = spotDef(hs.spot);
    if (iWon) { sfx('win'); ctx.reward({ coins: 40, xp: 30, love: 3 }); } else sfx('fail');
    const viaBase = !hs.found && hs.base && hs.base.hit;
    const head = hs.found ? (iSeek ? 'مسكته!! 🎉' : 'اتمسكت 😅') : viaBase ? (iSeek ? 'لمس الحيطة قبلك 😭' : 'لمست الحيطة وكسبت! 🏃‍♂️') : (iSeek ? 'ملقيتهوش 😭' : 'محدش لقاك! 😎');
    ctx.modal(`<div style="text-align:center"><div style="font-size:60px">${hs.found ? '😂' : viaBase ? '🏃' : '🫣'}</div><h3 style="margin:4px 0">${head}</h3>
      <p style="color:var(--muted)">${d ? 'كان مستخبي ' + d[1] : ''}${hs.pen ? ` · ضاع ${hs.pen} ثانية في أماكن فاضية` : ''}</p><p style="font-weight:800">${iWon ? '+40 ج ليك 🏆' : bot ? 'المرة الجاية 💪' : ''}</p>
      <button class="btn primary" id="hsAgain">${bot ? 'العب تاني 🔁' : 'نبدّل الأدوار 🔁'}</button></div>`);
    $('hsAgain').onclick = () => {
      $('modal').classList.add('hide');
      if (bot) { onHs(null); startBot(); return; }
      if (!P()) return;
      net.set('hs', { id: Date.now(), seeker: hs.hider, hider: hs.seeker, phase: 'hide', t0: now(), spot: null, base: hs.base });
    };
    const id = hs.id;
    setTimeout(() => { if (hs && hs.id === id && hs.phase === 'end') { if (hsBot) onHs(null); else if (hs.seeker === uid()) net.set('hs', null); } }, 9000);
    reveal();
    // اللي كان جوه الدولاب/الدُش/تحت السفرة بيطلع قدّامه
    if (hs.found && d && d[2] === 'in') { const it = world.items[hs.spot], c = hiderChar(); if (it && c) { c.path = []; c.place(it.spots[0].ax, it.spots[0].az, Math.atan2(it.spots[0].ax - it.x, it.spots[0].az - it.z)); if (c === ctx.me()) ctx.publish({ act: null, face: null }); } }
    if (hs.hider === uid() || bot) { const c = hiderChar(); if (c && c.mode === 'hide') { c.act('idle'); if (c === ctx.me()) ctx.publish({ act: null, face: null }); } }
    if (iSeek && ctx.me().mode === 'count') { ctx.me().act('idle'); ctx.publish({ act: null, face: null }); }
  }
  function reveal() {
    const p = P(); if (p && p.char) { p.char.root.visible = true; p.char.root.userData.hideTag = false; }
    const me = ctx.me(); if (me) { me.root.visible = true; me.root.userData.hideTag = false; }
    if (bot) bot.root.visible = true;
  }
  function cleanup() { reveal(); setProps(false); killBot(); hsBot = false; checking = false; }

  /* ---------- الدوسة وقت التدوير ---------- */
  // بترجع true لو الدوسة اتاخدت للاستغماية
  function hsTap(r, hits) {
    if (!hs || hs.phase !== 'seek' || hs.seeker !== uid()) return false;
    const me = ctx.me(), c = hiderChar();
    if (c && c.root.visible && r.intersectObject(c.root, true).length) {
      const d = Math.hypot(me.pos.x - c.pos.x, me.pos.z - c.pos.z);
      if (d <= TAP_D) { caught(); return true; }
      toast('شايفه! 👀 قرّب منه أكتر عشان تمسكه', 2000); return true;
    }
    for (const h of hits) {
      let o = h.object, shown = true; for (; o; o = o.parent) if (!o.visible) { shown = false; break; }
      if (!shown) continue;
      const id = h.object.userData.item;
      if (id && spotDef(id) && world.items[id]) { checkSpot(id); return true; }
      if (h.object.userData.floor) return false;
    }
    return false;
  }
  function checkSpot(id) {
    if (checking) return;
    const me = ctx.me(), d = spotDef(id), it = world.items[id];
    let tx, tz;
    if (d[2] === 'in') { tx = it.spots[0].ax; tz = it.spots[0].az; }
    else { const hp = hidePos(id), dx = me.pos.x - hp[0], dz = me.pos.z - hp[1], L = Math.hypot(dx, dz) || 1; const q = world.grid.nearestFree(hp[0] + dx / L * .75, hp[1] + dz / L * .75, 1.5) || hp; tx = q[0]; tz = q[1]; }
    checking = true;
    const look = () => {
      if (!hs || hs.phase !== 'seek') { checking = false; return; }
      me.path = []; me.face(d[2] === 'in' ? it.x : hidePos(id)[0], d[2] === 'in' ? it.z : hidePos(id)[1]);
      me.act(d[2] === 'in' ? 'open' : 'hide'); ctx.publish({ act: me.mode, face: [it.x, it.z] });
      if (d[2] === 'in') { openProp(id, 2200); sfx(id === 'wardrobe' ? 'doorOpen' : 'cloth', { at: { x: it.x, z: it.z } }); }
      setTimeout(() => {
        checking = false; if (!hs || hs.phase !== 'seek') return;
        me.act('idle'); ctx.publish({ act: null, face: null });
        if (hs.spot === id && !hs.out) { caught(); return; }
        updHs({ pen: (hs.pen || 0) + PEN, checked: [...(hs.checked || []), id] });
        sfx('fail', { vol: .5 }); toast(`مفيش حد ${d[1].replace(/^(ورا|جوه|جنب|تحت) /, '$1 ')} 🤷 (ضاع ${PEN} ثواني)`, 2200);
      }, 1300);
    };
    if (Math.hypot(me.pos.x - tx, me.pos.z - tz) < .5) look(); else if (!ctx.walkTo(tx, tz, look)) look();
  }
  function caught() {
    if (!hs || hs.phase !== 'seek') return;
    const c = hiderChar(); if (c) c.root.visible = true;
    const d = spotDef(hs.spot); if (d && d[2] === 'in' && !hs.out) openProp(hs.spot, 0);
    sfx('scream', { g: hs.hider === 'bot' ? bot?.g : P()?.data?.g });
    updHs({ phase: 'end', found: true, winner: uid() });
  }

  /* ---------- كل فريم ---------- */
  function coverEyes(c) {
    if (!c || !c.model || !c.armIK || !c.root.visible) return;
    const h = headOf(c); if (!h) return;
    h.getWorldPosition(_a);
    const f = _b.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)), r = _c.set(-Math.cos(c.yaw), 0, Math.sin(c.yaw));
    // الكفين على العينين والصوابع لفوق (كانت الإيد داخلة في الوش)
    _a.addScaledVector(f, .125).add(_s.set(0, .055, 0));
    for (const [sd, sg] of [['L', -1], ['R', 1]]) c.grab(sd, _p.copy(_a).addScaledVector(r, .042 * sg), new THREE.Vector3(0, 1, 0).addScaledVector(r, -.45 * sg).addScaledVector(f, -.15), new THREE.Vector3().copy(f).negate(), new THREE.Vector3().copy(r).multiplyScalar(sg).add(_s.set(0, -.6, 0)), .12);
  }
  function hsTick(dt) {
    animProps(dt);
    botTick(dt);
    [ctx.me(), P()?.char, ...(ctx.mates ? ctx.mates().map(m => m.char) : [])].forEach((c, i, a) => c && c.mode === 'count' && a.indexOf(c) === i && coverEyes(c));
    if (!hs) return;
    const iSeek = hs.seeker === uid(), me = ctx.me();
    if (hs.phase === 'hide') {
      const T = hs.hider === 'bot' ? BOT_HIDE_T : HIDE_T, l = left(hs.t0, T);
      bar.classList.remove('hide');
      bar.innerHTML = iSeek ? `🙈 بتعدّ… ${Math.ceil(T - l)} من ${T}` : `🫣 استخبى! ${Math.ceil(l)}`;
      blind.classList.toggle('hide', !iSeek);
      if (iSeek) {
        const n = Math.min(T, Math.floor(T - l) + 1);
        blind.innerHTML = `<div><div style="font-size:70px">🙈</div><b>${n}</b><span>وشك في الحيطة وبتعدّ… ${esc(hs.hider === 'bot' ? 'الكمبيوتر' : P()?.data?.name || '')} بيستخبى</span></div>`;
        if (n !== lastL) { lastL = n; sfx('tick', { vol: .5 }); }
      }
      if (hs.hider === 'bot' && iSeek) { if (bot) bot.root.visible = false; }
      if (hs.hider === uid() && hs.spot && spotDef(hs.spot)?.[2] === 'in' && me.mode === 'hide') me.root.visible = false;
      // المستخبي هو اللي بيبدأ التدوير، ولو النت بتاعه وقع اللي بيدوّر يبدأ بعد 3 ثواني (والكمبيوتر على طول)
      if (l <= 0 && (hs.hider === uid() || (iSeek && (hs.hider === 'bot' || left(hs.t0, T + 3) <= 0)))) {
        let spot = hs.spot, hp = hs.hp;
        if (!spot || !hp) {
          const sp = availSpots(); spot = sp[(Math.random() * sp.length) | 0][0]; hp = hidePos(spot);
          if (hs.hider === uid()) { $('panel').classList.add('hide'); settle(spot, hp); }
        }
        updHs({ phase: 'seek', t0: now(), spot, hp, pen: 0, out: false });
      }
      return;
    }
    blind.classList.add('hide');
    if (hs.phase !== 'seek') return;
    const l = left(hs.t0, SEEK_T - (hs.pen || 0)), el = (now() - hs.t0) / 1000;
    const hc = hiderChar(), d = spotDef(hs.spot), b = hs.base;
    // أصوات المستخبي: ضحكة مكتومة، عطسة، خشب بيزيّق (كل شوية، وأسرع مع الوقت)
    while (noiseI < noiseT.length && el >= noiseT[noiseI][0]) {
      const kind = noiseT[noiseI++][1];
      if (el - noiseT[noiseI - 1][0] > 2 || !hc) continue;
      const at = { x: hc.pos.x, z: hc.pos.z }, g = hs.hider === 'bot' ? hc.g : hs.hider === uid() ? me.g : P()?.data?.g;
      if (iSeek) {
        if (kind === 'giggle') sfx('laugh', { at, g, vol: .32, rate: 1.12, near: 1, far: 13 });
        else if (kind === 'creak') sfx(Math.random() < .5 ? 'creak' : 'squeak', { at, vol: .9, near: 1, far: 12 });
        else sfx(kind, { at, g, near: 1, far: 14 });
      } else if (hs.hider === uid()) toast(kind === 'giggle' ? '🤭 ضحكتك طلعت غصب عنك!' : kind === 'sneeze' ? '🤧 عطست! أكيد سمعك' : kind === 'cough' ? '😶 كحّيت كحّة صغيرة' : '😬 الأرض زيّقت تحتك', 2200);
    }
    if (iSeek) {
      // بيبان بس لو إنت شايفه بعينك
      if ((losT -= dt) <= 0) { losT = .18; vis = !!hc && (d && d[2] === 'in' && !hs.out ? false : sees(me, hc)); }
      if (hc) { hc.root.visible = vis; hc.root.userData.hideTag = true; }
      bar.classList.remove('hide');
      bar.innerHTML = `🔍 دوّر! ${Math.ceil(l)} ثانية${vis ? ' · 👀 شايفه! امسكه' : ''}`;
      if (hc && vis && Math.hypot(me.pos.x - hc.pos.x, me.pos.z - hc.pos.z) < CATCH_D) caught();
      else if (l <= 0) updHs({ phase: 'end', found: false, winner: hs.hider });
    } else if (hs.hider === uid()) {
      const sc = seekerChar(), ds = sc ? Math.hypot(sc.pos.x - me.pos.x, sc.pos.z - me.pos.z) : 99, hp = hs.hp;
      // لو حرّك الجويستيك وهو جوه، بيطلع من قدّام الحاجة (الدولاب/الدُش/السفرة)
      if (d && d[2] === 'in' && !hs.out && me.mode === 'walk' && hp && dist(me.pos, hp) < .2) { const it = world.items[hs.spot], f = it.spots[0]; me.place(f.ax, f.az, me.yaw); openProp(hs.spot, 1200); sfx(hs.spot === 'wardrobe' ? 'doorOpen' : 'cloth', { vol: .7 }); }
      const out = hp && dist(me.pos, hp) > .7;
      if (out && !hs.out) { updHs({ out: 'run' }); me.root.visible = true; }
      me.root.visible = !(d && d[2] === 'in' && !hs.out && !out);
      if (ds < 3 && (heartT -= dt) <= 0) { heartT = Math.max(.35, ds / 3.2); sfx('heart', { vol: 1 - ds / 4 }); }
      const db = b ? dist(me.pos, [b.x, b.z]) : 99;
      bar.classList.remove('hide');
      bar.innerHTML = out ? `🏃 اجري المس الحيطة! ${Math.ceil(l)} ثانية` : `🤫 متتحركش! ${Math.ceil(l)} ثانية${ds < 4 ? ' · قرّب منك 😱' : ''}`;
      if (out && db < BASE_D) updHs({ phase: 'end', found: false, winner: uid(), base: { ...b, hit: 1 } });
      if (ds < 4 && (warnT -= dt) <= 0) { warnT = 6; try { navigator.vibrate && navigator.vibrate(25); } catch { } }
    }
  }
  const dbg = () => ({ hs, vis, bot, botAI, props, propsOn, checking, noiseT, occ: occ.length, hidePos, basePos, sees, botHide, checkSpot, walkTarget, availSpots: () => availSpots().map(s => s[0]), forceRun: () => { if (botAI) { botAI.ran = false; botAI.force = 1; } } });
  return { sees, basePos, prep: buildOcc, hsMenu, onHs, hsTap, hsTick, startBot, dbg, listen: () => net.on('hs', v => { if (!hsBot) onHs(v); }), get busy() { return !!hs; }, get active() { return hs; } };
}
