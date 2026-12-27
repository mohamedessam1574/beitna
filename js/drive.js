// سواقة حقيقية: شارع واسع بأربع حارات وفيه لفّات، دركسيون حقيقي، وعربيات رايحة وجاية
import * as THREE from 'three';
import { steerHTML, initSteer, steerStep } from './steer.js?v=203';
import { initLook, lookBtn, lookStep } from './carcam.js?v=203';
import { parse, pack, dent } from './cardmg.js?v=203';
import { newCar, stepCar, lockAt, touch, bump, springs, plant, WB, ZF, ZR, TW } from './carphys.js?v=203';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ROAD_LEN = 1100;           // طول المشوار بالمتر
const LANE = 3.5, HALF = LANE * 2 + .3; // 4 حارات + جزيرة في النص
const SIDE = 3.2;                // الرصيف
const MAXV = 33;                 // 120 كم/س
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// منتصف الشارع بيلف يمين وشمال بهدوء
const cx = z => 14 * Math.sin(z / 70) + 6 * Math.sin(z / 31 + 1.3) - 6 * Math.sin(1.3);
const dcx = z => 14 / 70 * Math.cos(z / 70) + 6 / 31 * Math.cos(z / 31 + 1.3);
const roadYaw = z => Math.atan2(-dcx(z), -1); // اتجاه الشارع وإنت رايح ناحية -z
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// الأرض تحت العجلة: الرصيف على الجنبين والجزيرة في النص (نسخة 198)
const GO = { h: 0, gx: 0, gz: 0 }, WR = .353;
function ground(x, z) {
  const k = dcx(z), c = 1 / Math.hypot(1, k), o = x - cx(z), a = Math.abs(o), s = o < 0 ? -1 : 1; GO.h = GO.gx = GO.gz = 0;
  for (const [d, H, q] of [[(HALF - a) * c, .18, -s], [(a - .3) * c, .2, s]]) { const m = Math.sqrt(WR * WR - (WR - H) ** 2); if (d >= m) continue; if (d <= 0) { GO.h = H; GO.gx = GO.gz = 0; break; } const r = Math.sqrt(WR * WR - d * d); GO.h = H - WR + r; const g = -d / r * q; GO.gx = g * c; GO.gz = -g * k * c; }
  return GO;
}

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

  let built_road = null;
  function build() {
    const g = new THREE.Group(); g.visible = false; scene.add(g);
    const Z0 = 40, Z1 = -ROAD_LEN - 80;
    const add = (geo, mat, rs = true) => { const m = new THREE.Mesh(geo, mat); m.receiveShadow = rs; g.add(m); return m; };
    // أرض
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, ROAD_LEN + 300), new THREE.MeshStandardMaterial({ color: '#7a8f5a', roughness: 1 }));
    grass.rotation.x = -Math.PI / 2; grass.position.set(0, -.02, -ROAD_LEN / 2); g.add(grass);
    // الأسفلت
    const TX = ctx.trip().tex(), rep = (t, k) => { t = t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(k, k); t.needsUpdate = true; return t; };   // نفس أسفلت ورصيف المدينة
    add(ribbon(-HALF, HALF, .02, Z0, Z1, 2, 1), new THREE.MeshStandardMaterial({ map: rep(TX.road.map, 1 / 13), bumpMap: rep(TX.road.bump, 1 / 13), bumpScale: 1.1, roughness: .93 })); built_road = g.children[g.children.length - 1].material;
    // الخطوط
    const white = new THREE.MeshStandardMaterial({ color: '#f4f4f0', roughness: .6 }), yellow = new THREE.MeshStandardMaterial({ color: '#f2c14e', roughness: .6, side: THREE.DoubleSide });
    const dashes = [];
    for (const off of [-LANE - .15, LANE + .15]) for (let z = Z0; z > Z1; z -= 9) dashes.push(ribbon(off - .07, off + .07, .035, z, z - 4, 1));
    add(mergeGeometries(dashes), white);
    add(mergeGeometries([ribbon(-HALF + .2, -HALF + .35, .035, Z0, Z1), ribbon(HALF - .35, HALF - .2, .035, Z0, Z1)]), white);
    // الجزيرة اللي في النص
    add(ribbon(-.3, .3, .2, Z0, Z1), M('#d8d2c4'));
    add(mergeGeometries([curb(-.3, .2, 0, Z0, Z1), curb(.3, .2, 0, Z0, Z1)]), yellow);
    // الرصيف
    const sideM = new THREE.MeshStandardMaterial({ map: rep(TX.pave, 1 / 4), roughness: .9 });
    add(mergeGeometries([ribbon(-HALF - SIDE, -HALF, .18, Z0, Z1), ribbon(HALF, HALF + SIDE, .18, Z0, Z1)]), sideM);
    const stripes = [];
    for (const o of [-HALF, HALF]) for (let z = Z0; z > Z1; z -= 2) stripes.push(curb(o, .18, 0, z, z - 1));
    add(mergeGeometries(stripes), new THREE.MeshStandardMaterial({ color: '#4a4a4a', side: THREE.DoubleSide }));
    const stripes2 = [];
    for (const o of [-HALF, HALF]) for (let z = Z0 - 1; z > Z1; z -= 2) stripes2.push(curb(o, .18, 0, z, z - 1));
    add(mergeGeometries(stripes2), new THREE.MeshStandardMaterial({ color: '#d8d6cc', side: THREE.DoubleSide }));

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
    const T = ctx.trip(), hero = built.hero = T.raceCar('#8f1d22'); car.add(hero.root); car.rotation.order = 'YXZ'; built.beam = T.beam(hero);   // نفس عربية المشوار (نسخة 154)
    // عربية المنافس في السباق
    const rival = new THREE.Group(); rival.visible = false; g.add(rival); built.rival = rival;
    const rv = built.rv = T.raceCar('#1d4f9c'); rival.add(rv.root); hero.kit = T.dress(hero); built.K = T.fxKit; built.fx = built.K.carFx(scene); rv.kit = T.dress(rv); built.wx = T.rain.initRain(scene, { light: ctx.isMobile }); built.road = built_road;
    // الزحمة
    built.traffic = [];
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
    hud.innerHTML = `<div class="drv-look"></div>${driver ? steerHTML() : ''}<button class="drv-cam drv-bk" data-back aria-label="بص وراك"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-9M7.5 16.5L12 21l4.5-4.5M5.5 9a7 7 0 0113 0"/></svg></button><button class="drv-x" data-quit>✕</button><button class="drv-cam" data-cam>🎥</button>${driver ? '<button class="drv-cam drv-sm" data-steer>↔</button>' : ''}
      <div class="drv-top"><div class="drv-spd"><b>0</b><small>كم/س · <i class="drv-gr" style="font-style:normal;font-weight:800;direction:ltr;display:inline-block">D1</i></small></div><div class="drv-prog"><i></i><span class="drv-dest"></span></div></div>
      ${driver ? `
      <button data-k="horn" class="drv-horn">📯</button><button data-k="hand" class="drv-hand" aria-label="فرامل إيد"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="5.6"/><path d="M4.6 6a9.4 9.4 0 000 12M19.4 6a9.4 9.4 0 010 12M12 9.2v3.4M12 14.9v.1"/></svg></button><div class="drv-ped"><button data-k="brake" class="brake">فرامل</button><button data-k="gas" class="gas">بنزين</button></div>` : `<div class="drv-pass">${ctx.icon} قاعد جنب السواق 😎</div>`}`;
    document.body.appendChild(hud);
    hud.querySelector('[data-quit]').onclick = () => { if (st && st.driver) net.update('ride', { arrived: true }); quit(); };
    hud.querySelector('[data-cam]').onclick = () => { if (st) { st.cam = (st.cam + 1) % 3; ctx.toast(['🎥 من ورا العربية', '🎥 من فوق الكبّوت', '🎥 من بعيد'][st.cam], 1200); } };
    hud.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k;
      const on = e => { e.preventDefault(); if (k === 'horn') { ctx.sfx('horn'); net.set('ride/honk', Math.random()); } else st && (st.in[k] = true); b.classList.add('on'); };
      const off = () => { st && (st.in[k] = false); b.classList.remove('on'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
    });
    initLook(hud.querySelector('.drv-look'), () => st); lookBtn(hud.querySelector('[data-back]'), () => st);
    // نفس دركسيون المشاوير (js/steer.js)
    if (driver) { hud.sw = initSteer(hud, () => st); hud.querySelector('[data-steer]').onclick = () => ctx.toast(hud.sw.toggle() ? 'بقى زراير يمين وشمال' : 'بقى دركسيون بالصباع', 1300); }
  }
  function hideHud() { hud && hud.remove(); hud = null; }

  /* ---------------- البداية والنهاية ---------------- */
  let unsub = null, unHonk = null;
  let unRace = null;
  function start({ dest, name, icon, driver, seed, t0, race, look: gar }) {
    if (!built) build();
    ctx.icon = icon;
    built.g.visible = true; signText(`${icon} ${name}`);
    const z = 6;
    const lane = race ? LANES[race.lane] : LANES[0];
    st = { race, dest, driver, seed, t0, x: cx(z) + lane, z, yaw: roadYaw(z), v: 0, wheel: 0, steer: 0, in: {}, crashes: 0, pubT: 0, arrived: false, shake: 0, b: newCar(cx(z) + lane, z, roadYaw(z)), H: [0, 0, 0, 0], hq: [0, 0, 0, 0], box: built.K.newBox(), bob: 0, bobV: 0, pit: 0, pitV: 0, rol: 0, rolV: 0, acc: 0, lat: 0, wheelA: 0, remote: null, el: 0, cam: 0, gear: 1 };
    ctx.trip().applyLook(built.hero, gar); st.pow = 1.5 * (1 + (ctx.trip().powOf(gar) - 1) * .4);
    st.lv = race && (Math.floor(seed) % 4 === 0) ? 2 : ctx.rain ? ctx.rain() : 0; ctx.dry && ctx.dry(); built.wx.reset(st.lv); if (st.lv) { if (!built.gl) { built.gl = built.wx.glass(built.hero); ctx.trip().rain.wetRoad(built.road); } ctx.wetSky(.5 + .18 * st.lv); scene.fog.near = 18; scene.fog.far = 180; ctx.loopOn('car_rain', 'rain', { vol: .3 + st.lv * .15 }); ctx.toast('بتمطر، الطريق بيزحلق', 2600); }
    st.dmg = parse(''); st.rdmg = ''; built.hero.kit.set(st.dmg); built.rv.kit.set(st.dmg);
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
    ctx.loopOff && ctx.loopOff('car_skid', .2);
    ctx.sfx('carDoor');
    unsub && unsub(); unHonk && unHonk(); unRace && unRace(); unsub = unHonk = unRace = null;
    if (built) built.rival.visible = false;
    hideHud();
    if (built) { if (built.wx.on) { built.wx.off(); built.gl && (built.gl.drop.visible = false); ctx.wetSky(null); scene.fog.near = ctx.FOG[0]; scene.fog.far = ctx.FOG[1]; ctx.loopOff('car_rain', .5); } built.fx.clear(); built.g.visible = false; built.beam.intensity = 0; ctx.trip().unglow(); }
    controls.enabled = true;
    const pass = ctx.seatChars();
    [...pass, ctx.rivalChar()].forEach(c => { if (c) { c.root.rotation.set(0, c.yaw, 0); c.root.position.y = 0; c.pose = null; c.seat = null; c.mode = 'idle'; } });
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
      const gas = !holding && (I.gas || keys.ArrowUp || keys.KeyW), brake = holding || I.brake || keys.ArrowDown || keys.KeyS, hand = st.hand = !holding && !!(I.hand || keys.Space);
      const kL = keys.ArrowLeft || keys.KeyA || I.left, kR = keys.ArrowRight || keys.KeyD || I.right, b = st.b;
      const ask = steerStep(st, (kL ? 1 : 0) - (kR ? 1 : 0), dt), sp = Math.hypot(b.u, b.w);
      // نفس فيزيا المشاوير (js/carphys.js) بموتور أقوى. الفرامل وانت واقف بترجّع لورا
      st.gr = holding ? 0 : gas ? 1 : brake && b.u < .3 && (st.gr === -1 || (st.stopT = (st.stopT || 0) + dt) > .25) ? -1 : st.gr === -1 && b.u < -.2 && !gas && brake ? -1 : 1; if (!brake || b.u > .5) st.stopT = 0;
      // تسيب الدركسيون: بتعدل نفسها مع الشارع
      const e = wrap(roadYaw(st.z - Math.max(0, b.u) * .3) - st.yaw), cap = Math.atan(WB * 4 / Math.max(1, sp * sp)), t = Math.abs(e) < .7 && b.u > 2 && b.slip < .16 ? clamp(e * .8 + dcx(st.z) * 0, -cap, cap) * clamp(1 - ask / .22, 0, 1) : 0; st.help = (st.help || 0) + (t - (st.help || 0)) * Math.min(1, dt * 7);
      let cs = 0; if (sp > 4 && !hand && Math.abs(b.rs || 0) > .12) cs = -clamp((Math.abs(b.rs) - .12) * .8, 0, .32) * Math.sign(b.rs);
      const mu = ctx.trip().rain.muAt(st.lv, built.wx.wet, sp); st.steer += (clamp(st.wheel * lockAt(sp, mu) + st.help + cs, -.6, .6) - st.steer) * Math.min(1, dt * 11); st.wheelA = (st.wheel + st.help * 1.2 + cs * 1.4) * 4.2;
      const back = st.gr === -1, trq = built.K.shift(st.box, b.u, b.thr, st.gr, dt); if (st.box.kick) { st.pitV += st.box.kick * .1; ctx.sfx('latch', { vol: .4, rate: .8 }); }
      stepCar(b, { mu, trq, hand, gas: back ? 1 : gas ? 1 : 0, brk: holding || (brake && !back) ? 1 : 0, steer: st.steer, gear: st.gr, pow: st.pow, hold: holding || (brake && !back), ground }, dt);
      hits(b, t); st.x = b.x; st.z = b.z; st.yaw = b.yaw; st.v = b.u; st.acc = b.ax; st.lat = b.ay; for (let i = 0; i < 4; i++) st.H[i] = b.h[i];
      if (b.kf) { st.pitV -= clamp(b.kf, -9, 9) * .05; b.kf = 0; } if (b.kl) { st.rolV += clamp(b.kl, -7, 7) * .07; b.kl = 0; }
      if (b.slip > .15 && sp > 2.5) { st.skT = st.el; if (!st.skid) { st.skid = 1; ctx.loopOn && ctx.loopOn('car_skid', 'skid', { vol: .5 }); } } else if (st.skid && st.el - st.skT > .12) { st.skid = 0; ctx.loopOff && ctx.loopOff('car_skid', .15); }
      const up = b.h.some((h, i) => Math.abs(h - st.hq[i]) > .06); if (up) { b.h.forEach((h, i) => { if (Math.abs(h - st.hq[i]) > .06) st.hq[i] = h; }); if (!(st.kT && st.el - st.kT < .12)) { st.kT = st.el; ctx.sfx('knock', { vol: clamp(.2 + sp * .06, .2, 1) }); st.shake = Math.max(st.shake, clamp(sp * .03, 0, .5)); } }
      if (st.race) { if ((st.pubT -= dt) <= 0) { st.pubT = .1; net.set('race/p/' + (net.uid || 'me'), { x: +st.x.toFixed(2), z: +st.z.toFixed(2), yaw: +st.yaw.toFixed(3), m: pack(st.dmg) }); } }
      else if ((st.pubT -= dt) <= 0) { st.pubT = .1; net.update('ride', { x: +st.x.toFixed(2), z: +st.z.toFixed(2), yaw: +st.yaw.toFixed(3), v: +st.v.toFixed(1) }); }
      if (st.z < -ROAD_LEN) { if (st.race) raceDone(net.uid || 'me'); else finish(); }
      if (hud && hud.sw) hud.sw.turn(st.wheel);
    } else if (st.remote) {
      const R = st.remote;
      st.x += (R.x - st.x) * Math.min(1, dt * 8); st.z += (R.z - st.z) * Math.min(1, dt * 8);
      let dy = R.yaw - st.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); st.yaw += dy * Math.min(1, dt * 8); st.v = R.v;
    }
    if (!st.driver) { const f = Math.sin(st.yaw), k = Math.cos(st.yaw); let i = 0; for (const z of [ZF, ZR]) for (const x of [TW, -TW]) st.H[i++] = ground(st.x + f * z + k * x, st.z + k * z - f * x).h; }
    springs(st, st.H, st.acc, st.lat, dt); car.position.set(st.x, st.bob, st.z); car.rotation.set(st.pit, st.yaw, st.rol, 'YXZ');
    st.shake = Math.max(0, st.shake - dt * 1.8);
    { // دخان الكاوتش وأثره
      const f = Math.sin(st.yaw), k = Math.cos(st.yaw), on = st.skid && !holding, set = st.hand ? [2, 3] : st.b.sf > st.b.sr * 1.15 ? [0, 1] : st.in.brake ? [0, 1, 2, 3] : [2, 3], R = Math.random, go = on && (st.smT = (st.smT || 0) - dt) <= 0; if (go) st.smT = .035;
      for (let i = 0; i < 4; i++) { const z = i < 2 ? ZF : ZR, x = i % 2 ? -TW : TW, X = st.x + f * z + k * x, Z = st.z + k * z - f * x, a = on && set.includes(i), y = st.H[i] + .02; built.fx.mark(i, a && !st.lv, X, y, Z, st.yaw, clamp(.18 + (st.b.slip || 0) * .9, .2, .62)); if (a && go) built.fx.puff(X + (R() - .5) * .3, y + .14, Z + (R() - .5) * .3, -f * st.v * .08 + (R() - .5) * .9, .35 + R() * .5, -k * st.v * .08 + (R() - .5) * .9, .6 + R() * .4, clamp(.26 + (st.b.slip || .2) * .9 + (st.hand ? .2 : 0), .3, .85), 1.1 + R()); }
      if (st.lv) { const sv = Math.abs(st.v); if (built.wx.step(dt, st.el, st.lv, camera, { x: st.x, z: st.z, yaw: st.yaw }, st.night, scene.fog.color)) ctx.sfx('thunder', { vol: .8 }); built.gl.step(dt, built.wx.k, st.lv, st.night ? 0 : 1); if (sv > 5 && (st.spT = (st.spT || 0) - dt) <= 0) { st.spT = .05; for (const x of [TW, -TW]) built.fx.puff(st.x + f * (ZR - .3) + k * x, .14, st.z + k * (ZR - .3) - f * x, f * st.v * .35 + (R() - .5), .5 + sv * .05, k * st.v * .35 + (R() - .5), .32 + sv * .016, clamp((sv - 5) * .016, .03, .22), .5 + R() * .25, .95); } }
      built.fx.tick(dt, st.night, ctx.px());
    }
    // الزحمة
    built.traffic.forEach((o, i) => { if (st.race) { o.visible = false; return; } const tr = trafficAt(i, st.el, st.seed); o.visible = Math.abs(tr.z - st.z) < 160; if (!o.visible) return; o.position.set(tr.x, 0, tr.z); o.rotation.y = tr.yaw; });
    // الركاب جوه العربية
    const seats = ctx.seatChars();
    const H = built.hero, S = { yaw: st.yaw, wheel: st.wheel, wheelA: st.wheelA, acc: st.acc, gas: st.in.gas, brk: st.in.brake, t: st.el };
    plant(H, st, st.H); H.roll(st.v * dt, st.steer); H.steerW.rotation.z = -S.wheelA; built.beam.intensity = st.night ? 170 : 0; ctx.trip().glow(st.night); H.setLights({ head: st.night || !!st.lv, brake: !!st.in.brake, park: true, left: 0, right: 0 });
    ctx.trip().seatIn(H, S, [seats[0]], dt);
    // الكاميرا
    const fx = Math.sin(st.yaw), fz = Math.cos(st.yaw);
    if (st.cam === 1) { // من فوق الكبّوت
      camT.set(st.x + fx * 1.2, 1.34, st.z + fz * 1.2); camera.position.copy(camT);
      lookT.set(st.x + fx * 20, 1.2, st.z + fz * 20); look.copy(lookT);
    } else {
      // ورا العربية على طول، وبتلحق اللفة بنعومة وبتبص ناحية ما انت رايح
      const v = Math.max(0, st.v); st.cz = (st.cz || 0) + (clamp(st.acc * .11, -.9, .6) - (st.cz || 0)) * Math.min(1, dt * 3); const back = (st.cam === 2 ? 13 : innerWidth < innerHeight ? 7 : 6.3) + v * .05 + st.cz, h = st.cam === 2 ? 6.5 : 2.5, dr = v > 4 ? clamp(Math.atan2(st.b.w, v), -.5, .5) * .6 : 0;
      st.cy = st.cy === undefined ? st.yaw : st.cy + wrap(st.yaw + dr - st.cy) * Math.min(1, dt * 4.2); const [oy, op] = lookStep(st, dt, Math.abs(st.v)), sw = Math.min(1, Math.abs(oy) / 1.1), z = st.zm || 1, D = Math.hypot(back, h - .9) * z, e = clamp(Math.atan2(h - .9, back) + op, .02, 1.25), gx = Math.sin(st.cy + oy), gz = Math.cos(st.cy + oy), bk = D * Math.cos(e), hh = .9 + D * Math.sin(e), la = 7 * (1 - sw * .92);
      camera.position.set(st.x - gx * bk, hh + st.bob * .5, st.z - gz * bk); { const C = camera.position, m = HALF + SIDE + .9, o = C.x - cx(C.z); if (Math.abs(o) > m) { C.x = cx(C.z) + Math.sign(o) * m; C.y += Math.min(2.2, (Math.abs(o) - m) * .45); } }   /* الكاميرا كانت بتدخل جوه العمارة */ look.set(st.x + gx * la, .95, st.z + gz * la);
    }
    if (st.shake > 0) { camera.position.x += (Math.random() - .5) * st.shake * .14; camera.position.y += (Math.random() - .5) * st.shake * .12; }
    camera.lookAt(look);
    const fov = 50 + Math.abs(st.v) * .35; if (Math.abs(camera.fov - fov) > .3) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 2); camera.updateProjectionMatrix(); }
    // العداد
    if (hud) {
      hud.querySelector('.drv-spd b').textContent = Math.round(Math.abs(st.v) * 3.6);
      hud.querySelector('.drv-prog i').style.width = Math.max(0, Math.min(100, (6 - st.z) / (ROAD_LEN + 6) * 100)) + '%';
    }
    ctx.engine && ctx.engine(built.K.rev(st.box), st.in.gas || keys.ArrowUp ? 1 : 0); if (hud) { const g = st.gr === -1 ? 'R' : 'D' + st.box.n; if (hud.gr !== g) { hud.gr = g; const e = hud.querySelector('.drv-gr'); if (e) e.textContent = g; } }
  }
  // السباق
  function raceTick(dt, t, holding) {
    const R = st.rv, race = st.race;
    if (race.rival === 'bot') {
      if (!holding) {
        const want = (27 + Math.sin(t * .3) * 3) * (st.lv ? .9 : 1);
        R.v += (want - R.v) * Math.min(1, dt * .5);
        R.ox = R.ox || 0; R.oy = R.oy || 0; R.ov = R.ov || 0; R.ow = R.ow || 0; R.ox += R.ov * dt; R.ov *= Math.exp(-dt * 3); R.ox += -Math.sign(R.ox) * Math.min(Math.abs(R.ox), dt * .9); R.oy += R.ow * dt; R.ow *= Math.exp(-dt * 3); R.oy *= Math.exp(-dt * 1.6);
        R.z -= R.v * dt; R.x = cx(R.z) + clamp(LANES[1 - race.lane] + Math.sin(t * .7) * .3 + R.ox, 1.4, HALF - 1.1); R.yaw = roadYaw(R.z) + R.oy;
        if (R.z < -ROAD_LEN) raceDone('bot');
      }
    } else if (st.rvRemote) {
      const V = st.rvRemote; if ((V.m || '') !== st.rdmg) { st.rdmg = V.m || ''; built.rv.kit.set(parse(st.rdmg)); } const px = R.x, pz = R.z; R.x += (V.x - R.x) * Math.min(1, dt * 8); R.z += (V.z - R.z) * Math.min(1, dt * 8);
      let dy = V.yaw - R.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); R.yaw += dy * Math.min(1, dt * 8); R.v = (R.v || 0) + ((dt ? Math.hypot(R.x - px, R.z - pz) / dt : 0) - (R.v || 0)) * Math.min(1, dt * 6);
    }
    built.rival.position.set(R.x, ground(R.x, R.z).h, R.z); built.rival.rotation.y = R.yaw; built.rv.roll((R.v || st.v) * dt, 0); { const c = ctx.rivalChar(); if (c) ctx.trip().seatIn(built.rv, { yaw: R.yaw, wheel: 0, wheelA: 0, acc: 0, gas: 1, brk: 0, t: st.el }, [c], dt); }
    if (hud) {
      const c = hud.querySelector('.drv-count'), left = (race.go - net.now()) / 1000;
      if (c) { if (left > 0) { c.textContent = Math.ceil(left); c.style.display = ''; if (st.lastC !== Math.ceil(left)) { st.lastC = Math.ceil(left); ctx.sfx('tick'); } } else if (left > -1) { c.textContent = 'انطلق! 🏁'; if (!st.goSnd) { st.goSnd = 1; ctx.sfx('horn'); } } else c.style.display = 'none'; }
      const rb = hud.querySelector('.drv-rv'); if (rb) rb.style.insetInlineStart = Math.max(0, Math.min(100, (6 - R.z) / (ROAD_LEN + 6) * 100)) + '%';
    }
  }
  // كل خبطة دفعة في مكانها: العمارات والعواميد والشجر والمنافس
  const WALL = [{ hl: 8, hw: 1 }, { hl: 8, hw: 1 }], END = { x: 0, z: 0, yaw: 0, hl: 1, hw: 30 }, PO = { x: 0, z: 0, rad: .16 };
  function hits(b) {
    const t1 = (o, free) => { const q = touch(b, o); if (!q) return; const m = free ? .5 : 0; b.x += q.nx * q.p * (1 - m); b.z += q.nz * q.p * (1 - m); const j = bump(b, q, free ? o : null); hit(j, free); if (j > 1.5 && !(st.mkT && st.el - st.mkT < .4)) { st.mkT = st.el; const f = Math.sin(b.yaw), c = Math.cos(b.yaw), x = q.px - b.x, z = q.pz - b.z, m = 89; dent(st.dmg, (x * c - z * f) * m, (x * f + z * c) * m, q.nx * c - q.nz * f, q.nx * f + q.nz * c, j, o === PO); built.hero.kit.set(st.dmg); if (free && st.race.rival === 'bot') { const R = st.rv, f = Math.sin(R.yaw), c = Math.cos(R.yaw), x = q.px - R.x, z = q.pz - R.z, D = parse(st.rdmg); dent(D, (x * c - z * f) * m, (x * f + z * c) * m, -(q.nx * c - q.nz * f), -(q.nx * f + q.nz * c), j); st.rdmg = pack(D); built.rv.kit.set(D); } } return q; };
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, o = WALL[i], c = Math.cos(Math.atan(dcx(b.z))); o.x = cx(b.z) + s * (HALF + SIDE + 1.2 + 1 / c); o.z = b.z; o.yaw = roadYaw(b.z); t1(o); }
    END.x = cx(18); END.z = 18; t1(END);
    const off = b.x - cx(b.z); if (Math.abs(off) > HALF - 2) { const s = off < 0 ? -1 : 1; for (let k = 0; k < 2; k++) { const st0 = k ? -32 : 10, z = st0 - Math.round((st0 - b.z) / (k ? 56 : 28)) * (k ? 56 : 28); if (Math.abs(z - b.z) > 5) continue; PO.x = cx(z) + s * (k ? HALF + SIDE - .9 : HALF + .7); PO.z = z; PO.rad = k ? .22 : .16; t1(PO); } }
    if (st.race && st.rv) { const R = st.rv, f = Math.sin(R.yaw), k = Math.cos(R.yaw), v = R.v || 0, o = { x: R.x, z: R.z, yaw: R.yaw, hl: 2.5, hw: 1, vx: f * v, vz: k * v, r: 0, m: 1, k2: 2.3 }, q = t1(o, true);
      if (q && st.race.rival === 'bot') { R.v = Math.max(4, f * o.vx + k * o.vz); const l = o.vx; R.ov = clamp((R.ov || 0) + l - f * R.v - q.nx * q.p * 6, -7, 7); R.ow = clamp((R.ow || 0) + o.r * .5, -1.6, 1.6); R.ox = (R.ox || 0) - q.nx * q.p * .5; } }
  }
  function raceDone(who) {
    if (!st || st.arrived) return;
    st.arrived = true;
    const fin = w => setTimeout(() => stop({ race: true, winner: w, crashes: st?.crashes || 0, quit: false, dest: 'race' }), 900);
    if (st.race.rival === 'bot') fin(who);
    else net.tx('race/win', x => x || who).then(r => fin(r.value ?? who));
  }
  function hit(j, car) {
    if (!(j > .35)) return; if (st.hitT && st.el - st.hitT < .25) return; st.hitT = st.el; const h = clamp(j / 9, .06, 1), big = j > 1.3; st.shake = Math.max(st.shake, .12 + h * .9);
    ctx.sfx(big ? 'crash' : 'knock', { vol: big ? .35 + .65 * h : .3 + j * .5 }); if (big && navigator.vibrate) try { navigator.vibrate(60 + h * 120); } catch { }
    if (j > 2.2 && !(st.cT && st.el - st.cT < 1.6)) { st.cT = st.el; st.crashes++; ctx.toast(car ? 'خبطت في المنافس' : ['حاسب', 'خبطة جامدة', 'خلّي بالك يا أسطى'][st.crashes % 3], 1200); }
  }
  function setNight(n) { if (!built) return; if (st) st.night = n; ctx.trip().envFor(built.hero, n); ctx.trip().envFor(built.rv, n); built.wins.forEach(w => { w.emissive.set(n ? '#ffcf7a' : '#000'); w.emissiveIntensity = n ? .5 : 0; }); built.lamps.forEach(l => { if (!l) return; l.material.emissive.set(n ? '#ffd28a' : '#000'); l.material.emissiveIntensity = n ? 1.2 : 0; }); }
  return { start, update, quit, setNight, get active() { return !!st; }, get driver() { return st?.driver; }, get st() { return st; }, get car() { return built?.car; } };
}
