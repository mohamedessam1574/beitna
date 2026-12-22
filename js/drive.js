// سواقة حقيقية: شارع واسع بأربع حارات وفيه لفّات، دركسيون حقيقي، وعربيات رايحة وجاية
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { asphalt } from './textures.js?v=106';

const ROAD_LEN = 1100;           // طول المشوار بالمتر
const LANE = 3.5, HALF = LANE * 2 + .3; // 4 حارات + جزيرة في النص
const SIDE = 3.2;                // الرصيف
const MAXV = 33;                 // 120 كم/س
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// منتصف الشارع بيلف يمين وشمال بهدوء
const cx = z => 14 * Math.sin(z / 70) + 6 * Math.sin(z / 31 + 1.3) - 6 * Math.sin(1.3);
const dcx = z => 14 / 70 * Math.cos(z / 70) + 6 / 31 * Math.cos(z / 31 + 1.3);
const roadYaw = z => Math.atan2(-dcx(z), -1); // اتجاه الشارع وإنت رايح ناحية -z

export function initDrive(ctx) {
  const { scene, camera, controls, net, world } = ctx;
  const { M, box, cyl } = world;
  let built = null, st = null;
  const keys = {};
  addEventListener('keydown', e => { keys[e.code] = true; });
  addEventListener('keyup', e => { keys[e.code] = false; });

  /* ---------------- بناء الشارع ---------------- */
  // شريط بيمشي مع الشارع بين إزاحتين جانبيتين
  function ribbon(o1, o2, y, z0, z1, step = 2, uvScale = 1) {
    const pos = [], uv = [], idx = [];
    let i = 0, dist = 0;
    for (let z = z0; z >= z1 - .01; z -= step, i++) {
      const c = cx(z);
      pos.push(c + o1, y, z, c + o2, y, z);
      uv.push(0, dist * uvScale, (o2 - o1) * uvScale, dist * uvScale); dist += step;
      if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    // لو الوشوش مقلوبة لتحت نقلبها
    if (g.attributes.normal.getY(0) < 0) { const ix = g.index.array; for (let k = 0; k < ix.length; k += 3) { const t = ix[k]; ix[k] = ix[k + 1]; ix[k + 1] = t; } g.computeVertexNormals(); }
    return g;
  }
  // حيطة جانبية (بردورة) بارتفاع
  function curb(o, h, y0, z0, z1) {
    const pos = [], idx = []; let i = 0;
    for (let z = z0; z >= z1 - .01; z -= 2, i++) { const c = cx(z); pos.push(c + o, y0, z, c + o, y0 + h, z); if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    return g;
  }
  const at = (z, off) => [cx(z) + off, z];

  function build() {
    const g = new THREE.Group(); g.visible = false; scene.add(g);
    const Z0 = 40, Z1 = -ROAD_LEN - 80;
    const add = (geo, mat, rs = true) => { const m = new THREE.Mesh(geo, mat); m.receiveShadow = rs; g.add(m); return m; };
    // أرض
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, ROAD_LEN + 300), new THREE.MeshStandardMaterial({ color: '#7a8f5a', roughness: 1 }));
    grass.rotation.x = -Math.PI / 2; grass.position.set(0, -.02, -ROAD_LEN / 2); g.add(grass);
    // الأسفلت
    const asp = asphalt(1, 1); asp.repeat.set(.12, .12);
    add(ribbon(-HALF, HALF, .02, Z0, Z1, 2, 1), new THREE.MeshStandardMaterial({ map: asp, color: '#9a9ca0', roughness: .92 }));
    // الخطوط
    const white = new THREE.MeshStandardMaterial({ color: '#f4f4f0', roughness: .6 }), yellow = new THREE.MeshStandardMaterial({ color: '#f2c14e', roughness: .6 });
    const dashes = [];
    for (const off of [-LANE - .15, LANE + .15]) for (let z = Z0; z > Z1; z -= 9) dashes.push(ribbon(off - .07, off + .07, .035, z, z - 4, 1));
    add(mergeGeometries(dashes), white);
    add(mergeGeometries([ribbon(-HALF + .2, -HALF + .35, .035, Z0, Z1), ribbon(HALF - .35, HALF - .2, .035, Z0, Z1)]), white);
    // الجزيرة اللي في النص
    add(ribbon(-.3, .3, .2, Z0, Z1), M('#d8d2c4'));
    add(mergeGeometries([curb(-.3, .2, 0, Z0, Z1), curb(.3, .2, 0, Z0, Z1)]), yellow);
    // الرصيف
    const sideM = new THREE.MeshStandardMaterial({ map: (() => { const t = asphalt(1, 1); return t; })(), color: '#d9d2c3', roughness: .95 });
    add(mergeGeometries([ribbon(-HALF - SIDE, -HALF, .18, Z0, Z1), ribbon(HALF, HALF + SIDE, .18, Z0, Z1)]), sideM);
    const stripes = [];
    for (const o of [-HALF, HALF]) for (let z = Z0; z > Z1; z -= 2) stripes.push(curb(o, .18, 0, z, z - 1));
    add(mergeGeometries(stripes), new THREE.MeshStandardMaterial({ color: '#2b2b2b' }));
    const stripes2 = [];
    for (const o of [-HALF, HALF]) for (let z = Z0 - 1; z > Z1; z -= 2) stripes2.push(curb(o, .18, 0, z, z - 1));
    add(mergeGeometries(stripes2), new THREE.MeshStandardMaterial({ color: '#f2f2f2' }));

    // العمارات
    const r = rnd(11);
    const bcols = ['#e8d9b8', '#dcc39a', '#cdb48c', '#e9e0cc', '#d6b48e', '#c9a57e', '#e2cfae', '#bfae94'];
    const winM = M('#5d7484', { roughness: .25, emissive: '#000' });
    const balM = M('#8a7f73'), acM = M('#eeeeee'), awn = ['#e2574c', '#2f9e6a', '#3b7be0', '#f2c14e'];
    built = { g, wins: [winM], lamps: [] };
    for (const sd of [-1, 1]) for (let z = 20; z > Z1 + 40;) {
      const w = 9 + r() * 8, h = 9 + r() * 22, d = 10 + r() * 6;
      const off = sd * (HALF + SIDE + 1.5 + d / 2), [x] = at(z - w / 2, off), yaw = roadYaw(z - w / 2);
      const b = new THREE.Group(); b.position.set(x, 0, z - w / 2); b.rotation.y = yaw - Math.PI;
      box(b, d, h, w, M(bcols[(r() * bcols.length) | 0]), 0, 0, 0);
      const face = -sd * d / 2; // الواجهة ناحية الشارع
      // محل تحت
      box(b, .1, 2.6, w * .8, M('#3a3f44', { roughness: .3 }), face - sd * .02, .2, 0, false);
      box(b, .5, .5, w * .86, M(awn[(r() * 4) | 0]), face - sd * .3, 3, 0, false);
      // شبابيك وبلكونات
      for (let y = 4.2; y < h - 1.5; y += 3) for (let k = -w / 2 + 1.6; k < w / 2 - 1; k += 2.6) {
        box(b, .06, 1.5, 1.3, winM, face - sd * .03, y, k, false);
        if (r() < .3) box(b, .9, .12, 1.8, balM, face - sd * .45, y - .2, k, false);
        if (r() < .15) box(b, .4, .45, .6, acM, face - sd * .22, y + 1.1, k + .6, false);
      }
      g.add(b); z -= w + 1.5 + r() * 6;
    }
    // أعمدة نور وشجر على الرصيف
    for (let z = 10; z > Z1 + 30; z -= 28) for (const sd of [-1, 1]) {
      const [x] = at(z, sd * (HALF + .7)); const l = world.F.lampPost(); l.position.set(x, .18, z); l.rotation.y = sd > 0 ? Math.PI : 0; g.add(l); built.lamps.push(l.userData.shade);
      if (((z / 28) | 0) % 2 === 0) { const [tx] = at(z - 14, sd * (HALF + SIDE - .9)); const t = world.F.tree(.8 + r() * .3, '#4f8a3c'); t.position.set(tx, .18, z - 14); g.add(t); }
    }
    bake(g);
    // خط النهاية
    const arch = new THREE.Group();
    const [ax] = at(-ROAD_LEN, 0);
    [-HALF - .5, HALF + .5].forEach(x => cyl(arch, .25, .25, 6, M('#ffffff'), x, 0, 0, 10));
    box(arch, HALF * 2 + 1.6, 1.4, .4, M('#e2574c'), 0, 5.4, 0);
    arch.position.set(ax, 0, -ROAD_LEN); arch.rotation.y = roadYaw(-ROAD_LEN) - Math.PI; g.add(arch); built.arch = arch;
    const sc = document.createElement('canvas'); sc.width = 1024; sc.height = 96;
    built.signCanvas = sc; const sm = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2 + 1.2, 1.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true }));
    sm.position.set(0, 6.1, .22); arch.add(sm); built.signMesh = sm;
    // عربيتك
    const car = new THREE.Group(); g.add(car); built.car = car;
    ctx.loadProp('sedan', 1.5).then(p => { car.add(p.obj); }).catch(() => box(car, 1.8, 1.2, 4.2, M('#c62f2f'), 0, .2, 0));
    // عربية المنافس في السباق
    const rival = new THREE.Group(); rival.visible = false; g.add(rival); built.rival = rival;
    ctx.loadProp('sedan_sports', 1.5).then(p => rival.add(p.obj)).catch(() => box(rival, 1.8, 1.2, 4.2, M('#3b7be0'), 0, .2, 0));
    // الزحمة
    built.traffic = [];
    const models = ['suv', 'taxi', 'hatchback_sports', 'sedan', 'van', 'police_car', 'truck', 'sedan_sports', 'suv_luxury', 'delivery_van'];
    Promise.all(models.map(n => ctx.loadProp(n, n === 'truck' ? 2.8 : /van/.test(n) ? 2.1 : 1.5).catch(() => null))).then(list => {
      list = list.filter(Boolean);
      for (let i = 0; i < 40; i++) {
        const p = list[i % list.length]; const o = new THREE.Group();
        if (p) o.add(p.obj.clone()); else box(o, 1.8, 1.3, 4, M('#3b7be0'), 0, .2, 0);
        g.add(o); built.traffic.push(o);
      }
    });
    return built;
  }

  // ندمج كل الحاجات الثابتة في قطع قليلة عشان الموبايل ميهنجش
  function bake(g) {
    g.updateMatrixWorld(true);
    const byMat = new Map(), drop = [];
    g.children.slice().forEach(ch => {
      let ok = true; ch.traverse(o => { if (o.isLight || o.isSkinnedMesh || o.isSprite) ok = false; });
      if (!ok) return;
      ch.traverse(o => {
        if (!o.isMesh || Array.isArray(o.material)) return;
        let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        geo.applyMatrix4(o.matrixWorld);
        for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
        if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
        if (!geo.attributes.normal) geo.computeVertexNormals();
        const k = o.material.uuid; if (!byMat.has(k)) byMat.set(k, { m: o.material, list: [] });
        byMat.get(k).list.push(geo);
      });
      drop.push(ch);
    });
    drop.forEach(c => g.remove(c));
    byMat.forEach(({ m, list }) => {
      const merged = mergeGeometries(list, false); list.forEach(x => x.dispose());
      if (!merged) return;
      const mm = new THREE.Mesh(merged, m); mm.receiveShadow = true; mm.matrixAutoUpdate = false; g.add(mm);
    });
  }

  function signText(t) {
    const c = built.signCanvas, x = c.getContext('2d');
    x.clearRect(0, 0, 1024, 96); x.fillStyle = '#fff'; x.font = 'bold 64px Cairo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(t, 512, 52); built.signMesh.material.map.needsUpdate = true;
  }

  // مكان كل عربية بيتحسب من الوقت، فبيبان نفس الشكل عند الاتنين
  const LANES = [LANE * .5 + .15, LANE * 1.5 + .15, -LANE * .5 - .15, -LANE * 1.5 - .15]; // الأولتين معاك، والتانيين جايين
  function trafficAt(i, el, seed) {
    const r = rnd(seed * 31 + i * 7);
    const lane = i % 4, oncoming = lane >= 2;
    const v = oncoming ? 13 + r() * 6 : (lane === 0 ? 9 + r() * 4 : 14 + r() * 5);
    const span = ROAD_LEN + 200;
    let z = -r() * span + (oncoming ? v * el : -v * el);
    z = ((z - 40) % span + span) % span - span + 40;
    const off = LANES[lane];
    const yaw = roadYaw(z) + (oncoming ? Math.PI : 0);
    return { x: cx(z) + off, z, yaw, off };
  }

  /* ---------------- الواجهة ---------------- */
  let hud = null;
  function showHud(driver) {
    hud = document.createElement('div'); hud.className = 'drv';
    hud.innerHTML = `<button class="drv-x" data-quit>✕</button><button class="drv-cam" data-cam>🎥</button>
      <div class="drv-top"><div class="drv-spd"><b>0</b><small>كم/س</small></div><div class="drv-prog"><i></i><span class="drv-dest"></span></div></div>
      ${driver ? `<div class="drv-steer"><button data-k="left">◀</button><button data-k="right">▶</button></div>
      <button data-k="horn" class="drv-horn">📯</button><div class="drv-ped"><button data-k="brake" class="brake">فرامل</button><button data-k="gas" class="gas">بنزين</button></div>` : `<div class="drv-pass">${ctx.icon} قاعد جنب السواق 😎</div>`}`;
    document.body.appendChild(hud);
    hud.querySelector('[data-quit]').onclick = () => { if (st && st.driver) net.update('ride', { arrived: true }); quit(); };
    hud.querySelector('[data-cam]').onclick = () => { if (st) { st.cam = (st.cam + 1) % 3; ctx.toast(['🎥 من ورا العربية', '🎥 من فوق الكبّوت', '🎥 من بعيد'][st.cam], 1200); } };
    hud.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k;
      const on = e => { e.preventDefault(); if (k === 'horn') { ctx.sfx('horn'); net.set('ride/honk', Math.random()); } else st && (st.in[k] = true); b.classList.add('on'); };
      const off = () => { st && (st.in[k] = false); b.classList.remove('on'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
    });
    // الدركسيون: لفّه بصباعك
    const wh = hud.querySelector('.drv-wheel');
    if (wh) {
      let drag = null;
      const ang = e => { const r = wh.getBoundingClientRect(); return Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))); };
      wh.addEventListener('pointerdown', e => { e.preventDefault(); wh.setPointerCapture(e.pointerId); drag = { a0: ang(e), w0: st ? st.wheel : 0 }; });
      wh.addEventListener('pointermove', e => {
        if (!drag || !st) return;
        let d = ang(e) - drag.a0; d = Math.atan2(Math.sin(d), Math.cos(d));
        st.wheel = Math.max(-1, Math.min(1, drag.w0 + d / 2.2)); st.wheelHeld = true;
      });
      const up = () => { drag = null; if (st) st.wheelHeld = false; };
      wh.addEventListener('pointerup', up); wh.addEventListener('pointercancel', up);
      hud.wheelEl = wh.querySelector('svg');
    }
  }
  function hideHud() { hud && hud.remove(); hud = null; }

  /* ---------------- البداية والنهاية ---------------- */
  let unsub = null, unHonk = null;
  let unRace = null;
  function start({ dest, name, icon, driver, seed, t0, race }) {
    if (!built) build();
    ctx.icon = icon;
    built.g.visible = true; signText(`${icon} ${name}`);
    const z = 6;
    const lane = race ? LANES[race.lane] : LANES[0];
    st = { race, dest, driver, seed, t0, x: cx(z) + lane, z, yaw: roadYaw(z), v: 0, wheel: 0, steer: 0, in: {}, crashes: 0, pubT: 0, arrived: false, shake: 0, remote: null, el: 0, cam: 0, gear: 1 };
    built.car.position.set(st.x, 0, st.z); built.car.rotation.y = st.yaw;
    controls.enabled = false;
    showHud(driver);
    hud.querySelector('.drv-dest').textContent = `${icon} ${name}`;
    built.rival.visible = !!race;
    if (race) {
      st.rv = { x: cx(z) + LANES[1 - race.lane], z, yaw: roadYaw(z), v: 0 };
      hud.querySelector('.drv-prog').insertAdjacentHTML('beforeend', '<b class="drv-rv"></b>');
      hud.insertAdjacentHTML('beforeend', '<div class="drv-count"></div>');
      if (race.rival !== 'bot') unRace = net.on('race/p/' + race.rival, v => { if (v && st) st.rvRemote = v; });
    }
    if (!driver) unsub = net.on('ride', v => { if (!v || !st) return; st.remote = v; if (v.arrived && !st.arrived) finish(); });
    unHonk = net.on('ride/honk', v => { if (v && st && !st.driver) ctx.sfx('horn'); });
    ctx.sfx('carDoor'); setTimeout(() => ctx.sfx('engine'), 500);
    camera.position.set(st.x, 3, st.z + 8);
  }
  function finish() {
    if (!st || st.arrived) return;
    st.arrived = true;
    const res = { dest: st.dest, crashes: st.crashes, time: (net.now() - st.t0) / 1000, driver: st.driver };
    if (st.driver) net.update('ride', { arrived: true });
    setTimeout(() => stop(res), 600);
  }
  function stop(res) {
    ctx.sfx('carDoor');
    unsub && unsub(); unHonk && unHonk(); unRace && unRace(); unsub = unHonk = unRace = null;
    if (built) built.rival.visible = false;
    hideHud();
    if (built) built.g.visible = false;
    controls.enabled = true;
    const pass = ctx.seatChars();
    pass.forEach(c => c && c.root.scale.setScalar(1));
    st = null;
    ctx.onArrive(res);
  }
  function quit() { if (st) { const d = st.dest; st.arrived = true; stop({ dest: d, quit: true }); } }

  /* ---------------- كل فريم ---------------- */
  const camT = new THREE.Vector3(), look = new THREE.Vector3(), lookT = new THREE.Vector3();
  function update(dt, t) {
    if (!st) return;
    st.el = (net.now() - st.t0) / 1000;
    const car = built.car;
    const holding = st.race && net.now() < st.race.go;
    if (st.race) raceTick(dt, t, holding);
    if (st.driver) {
      const I = holding ? {} : st.in;
      const gas = !holding && (I.gas || keys.ArrowUp || keys.KeyW), brake = holding || I.brake || keys.ArrowDown || keys.KeyS;
      const kL = keys.ArrowLeft || keys.KeyA || I.left, kR = keys.ArrowRight || keys.KeyD || I.right;
      if (kL || kR) { st.wheel += ((kL ? 1 : 0) - (kR ? 1 : 0) - st.wheel) * Math.min(1, dt * 4); }
      else if (!st.wheelHeld) st.wheel -= st.wheel * Math.min(1, dt * 2.5); // الدركسيون بيرجع لوحده
      // موتور وفرامل
      const sp = Math.abs(st.v);
      if (gas) st.v += (st.v < -.5 ? 14 : 6.5 * Math.max(.15, 1 - st.v / MAXV)) * dt;
      else if (brake) st.v -= (st.v > .5 ? 14 : 3.5) * dt;
      else st.v -= Math.sign(st.v) * Math.min(sp, (1 + sp * .03) * dt);
      st.v = Math.max(-6, Math.min(MAXV, st.v));
      if (holding) st.v = 0;
      // لفّ حقيقي: كل ما تسرع الدركسيون يبقى أتقل
      const maxSteer = .55 / (1 + sp * .06);
      st.steer += (st.wheel * maxSteer - st.steer) * Math.min(1, dt * 8);
      st.yaw += st.v * Math.tan(st.steer) / 2.7 * dt;
      st.x += Math.sin(st.yaw) * st.v * dt; st.z += Math.cos(st.yaw) * st.v * dt;
      // الرصيف والعمارات
      const off = st.x - cx(st.z);
      if (Math.abs(off) > HALF) { st.v *= 1 - dt * 1.5; st.shake = Math.max(st.shake, .2); }
      const lim = HALF + SIDE + .6;
      if (Math.abs(off) > lim) { st.x = cx(st.z) + Math.sign(off) * lim; if (sp > 4) { hit(t, 'خبطت في الرصيف 😅'); } st.v *= .5; }
      // الجزيرة: لو عدّيت للناحية التانية
      if (off < .2 && off > -.9) { st.shake = Math.max(st.shake, .3); st.v *= 1 - dt * 2; }
      st.z = Math.min(st.z, 14);
      // تصادم مع العربيات
      for (let i = 0; i < (st.race ? 0 : built.traffic.length); i++) {
        const tr = trafficAt(i, st.el, st.seed);
        if (Math.abs(tr.z - st.z) < 4.2 && Math.abs(tr.x - st.x) < 1.85) {
          hit(t); st.v *= tr.off < 0 ? -.2 : .3; st.x += (st.x - tr.x) > 0 ? .5 : -.5;
        }
      }
      if (st.race) { if ((st.pubT -= dt) <= 0) { st.pubT = .1; net.set('race/p/' + (net.uid || 'me'), { x: +st.x.toFixed(2), z: +st.z.toFixed(2), yaw: +st.yaw.toFixed(3) }); } }
      else if ((st.pubT -= dt) <= 0) { st.pubT = .1; net.update('ride', { x: +st.x.toFixed(2), z: +st.z.toFixed(2), yaw: +st.yaw.toFixed(3), v: +st.v.toFixed(1) }); }
      if (st.z < -ROAD_LEN) { if (st.race) raceDone(net.uid || 'me'); else finish(); }
      if (hud && hud.wheelEl) hud.wheelEl.style.transform = `rotate(${-st.wheel * 150}deg)`;
    } else if (st.remote) {
      const R = st.remote;
      st.x += (R.x - st.x) * Math.min(1, dt * 8); st.z += (R.z - st.z) * Math.min(1, dt * 8);
      let dy = R.yaw - st.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); st.yaw += dy * Math.min(1, dt * 8); st.v = R.v;
    }
    car.position.set(st.x, 0, st.z); car.rotation.y = st.yaw;
    car.rotation.z = -st.steer * Math.abs(st.v) * .006 + (st.shake > 0 ? Math.sin(t * 50) * st.shake * .03 : 0);
    car.rotation.x = st.in.brake && st.v > 2 ? .02 : st.in.gas ? -.012 : 0;
    st.shake = Math.max(0, st.shake - dt * 2);
    // الزحمة
    built.traffic.forEach((o, i) => { if (st.race) { o.visible = false; return; } const tr = trafficAt(i, st.el, st.seed); o.visible = Math.abs(tr.z - st.z) < 160; if (!o.visible) return; o.position.set(tr.x, 0, tr.z); o.rotation.y = tr.yaw; });
    // الركاب جوه العربية
    const seats = ctx.seatChars();
    seats.forEach((c, i) => {
      if (!c) return;
      const sx = i === 0 ? .38 : -.38;
      c.root.scale.setScalar(.62);
      c.root.position.set(st.x + Math.cos(st.yaw) * sx + Math.sin(st.yaw) * .15, .28, st.z - Math.sin(st.yaw) * sx + Math.cos(st.yaw) * .15);
      c.yaw = c.targetYaw = st.yaw; c.root.rotation.y = st.yaw; c.mode = 'drive'; c.path = [];
      c.root.visible = st.cam !== 1;
    });
    // الكاميرا
    const fx = Math.sin(st.yaw), fz = Math.cos(st.yaw);
    if (st.cam === 1) { // من فوق الكبّوت
      camT.set(st.x + fx * .4, 1.45, st.z + fz * .4); camera.position.copy(camT);
      lookT.set(st.x + fx * 20, 1.2, st.z + fz * 20); look.copy(lookT);
    } else {
      const back = st.cam === 2 ? 14 : 6.5 + Math.abs(st.v) * .06, h = st.cam === 2 ? 7 : 2.6;
      camT.set(st.x - fx * back, h, st.z - fz * back);
      camera.position.lerp(camT, Math.min(1, dt * 4));
      lookT.set(st.x + fx * 8, 1, st.z + fz * 8); look.lerp(lookT, Math.min(1, dt * 6));
    }
    if (st.shake > 0) camera.position.x += (Math.random() - .5) * st.shake * .2;
    camera.lookAt(look);
    const fov = 50 + Math.abs(st.v) * .35; if (Math.abs(camera.fov - fov) > .3) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 2); camera.updateProjectionMatrix(); }
    // العداد
    if (hud) {
      hud.querySelector('.drv-spd b').textContent = Math.round(Math.abs(st.v) * 3.6);
      hud.querySelector('.drv-prog i').style.width = Math.max(0, Math.min(100, (6 - st.z) / (ROAD_LEN + 6) * 100)) + '%';
    }
    ctx.engine && ctx.engine(Math.abs(st.v) / MAXV);
  }
  // السباق
  function raceTick(dt, t, holding) {
    const R = st.rv, race = st.race;
    if (race.rival === 'bot') {
      if (!holding) {
        const want = 27 + Math.sin(t * .3) * 3;
        R.v += (want - R.v) * Math.min(1, dt * .5);
        R.z -= R.v * dt; R.x = cx(R.z) + LANES[1 - race.lane] + Math.sin(t * .7) * .3; R.yaw = roadYaw(R.z);
        if (R.z < -ROAD_LEN) raceDone('bot');
      }
    } else if (st.rvRemote) {
      const V = st.rvRemote; R.x += (V.x - R.x) * Math.min(1, dt * 8); R.z += (V.z - R.z) * Math.min(1, dt * 8);
      let dy = V.yaw - R.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); R.yaw += dy * Math.min(1, dt * 8);
    }
    built.rival.position.set(R.x, 0, R.z); built.rival.rotation.y = R.yaw;
    if (hud) {
      const c = hud.querySelector('.drv-count'), left = (race.go - net.now()) / 1000;
      if (c) { if (left > 0) { c.textContent = Math.ceil(left); c.style.display = ''; if (st.lastC !== Math.ceil(left)) { st.lastC = Math.ceil(left); ctx.sfx('tick'); } } else if (left > -1) { c.textContent = 'انطلق! 🏁'; if (!st.goSnd) { st.goSnd = 1; ctx.sfx('horn'); } } else c.style.display = 'none'; }
      const rb = hud.querySelector('.drv-rv'); if (rb) rb.style.insetInlineStart = Math.max(0, Math.min(100, (6 - R.z) / (ROAD_LEN + 6) * 100)) + '%';
    }
    // تخبيط في المنافس
    if (Math.abs(R.z - st.z) < 4 && Math.abs(R.x - st.x) < 1.8) { hit(t, 'خبطت في المنافس 😈'); st.v *= .6; st.x += st.x > R.x ? .4 : -.4; }
  }
  function raceDone(who) {
    if (!st || st.arrived) return;
    st.arrived = true;
    const fin = w => setTimeout(() => stop({ race: true, winner: w, crashes: st?.crashes || 0, quit: false, dest: 'race' }), 900);
    if (st.race.rival === 'bot') fin(who);
    else net.tx('race/win', x => x || who).then(r => fin(r.value ?? who));
  }
  function hit(t, msg) {
    if (st.hitT && t - st.hitT < 1.2) return;
    st.hitT = t; st.crashes++; ctx.sfx('crash'); st.shake = 1;
    ctx.toast(msg || ['حاسب!! 😱', 'يا نهار! 🚗💥', 'خلّي بالك يا أسطى 😅'][st.crashes % 3], 1200);
    if (navigator.vibrate) try { navigator.vibrate(150); } catch { }
  }
  function setNight(n) { if (!built) return; built.wins.forEach(w => { w.emissive.set(n ? '#ffcf7a' : '#000'); w.emissiveIntensity = n ? .5 : 0; }); built.lamps.forEach(l => { if (!l) return; l.material.emissive.set(n ? '#ffd28a' : '#000'); l.material.emissiveIntensity = n ? 1.2 : 0; }); }
  return { start, update, quit, setNight, get active() { return !!st; }, get driver() { return st?.driver; } };
}
