// سواقة حقيقية: إنت السواق، وحبيبك راكب جنبك
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ROAD_LEN = 420, LANE = 2.1;
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function initDrive(ctx) {
  const { scene, camera, controls, net, world } = ctx;
  const { M, box, cyl, sph } = world;
  let built = null, st = null;
  const keys = {};
  addEventListener('keydown', e => { keys[e.code] = true; });
  addEventListener('keyup', e => { keys[e.code] = false; });

  function build() {
    const g = new THREE.Group(); g.visible = false; scene.add(g);
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(200, ROAD_LEN + 200), new THREE.MeshStandardMaterial({ color: '#6a9a45', roughness: 1 }));
    grass.rotation.x = -Math.PI / 2; grass.position.z = -ROAD_LEN / 2; grass.receiveShadow = true; g.add(grass);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(9, ROAD_LEN + 80), new THREE.MeshStandardMaterial({ color: '#45474b', roughness: .9 }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, .02, -ROAD_LEN / 2); road.receiveShadow = true; g.add(road);
    const white = M('#f2f2f2'), yellow = M('#f2c14e');
    for (let z = 20; z > -ROAD_LEN - 40; z -= 6) box(g, .18, .01, 3, yellow, 0, .03, z, false);
    [-4.4, 4.4].forEach(x => box(g, .15, .01, ROAD_LEN + 80, white, x, .03, -ROAD_LEN / 2, false));
    [-5.6, 5.6].forEach(x => box(g, 2.2, .18, ROAD_LEN + 80, M('#bdb6aa'), x, 0, -ROAD_LEN / 2, false));
    const r = rnd(7);
    const bcols = ['#e8d2b0', '#d9a18c', '#c9c2b4', '#f2e6c9', '#b8c7cf', '#e6b8a2', '#d4c4a0'];
    const winM = M('#8fb8d0', { roughness: .2, emissive: '#000' });
    built = { g, wins: [], lamps: [] };
    for (let z = 10; z > -ROAD_LEN - 30; z -= 14 + r() * 8) {
      [-1, 1].forEach(sd => {
        if (r() < .25) { // شجرة
          const t = world.F.tree(.8 + r() * .4, r() < .5 ? '#4c8c3a' : '#5a9a40'); t.position.set(sd * (8 + r() * 3), 0, z); g.add(t); return;
        }
        const w = 6 + r() * 5, h = 5 + r() * 14, d = 7 + r() * 5, x = sd * (8.5 + w / 2);
        const b = box(g, w, h, d, M(bcols[(r() * bcols.length) | 0]), x, 0, z);
        for (let y = 2; y < h - 1; y += 2.6) for (let k = -d / 2 + 1.2; k < d / 2 - .8; k += 2.2) {
          const wm = box(g, .05, 1.2, 1.2, winM, x - sd * (w / 2 + .03), y, z + k, false); built.wins.push(wm);
        }
        if (r() < .4) box(g, w * .7, .6, .3, M(['#e2574c', '#3b7be0', '#2f9e6a'][(r() * 3) | 0]), x - sd * (w / 2 + .2), 3, z, false);
      });
    }
    for (let z = 0; z > -ROAD_LEN - 20; z -= 30) [-1, 1].forEach(sd => {
      const l = world.F.lampPost(); l.position.set(sd * 5.4, 0, z); g.add(l); built.lamps.push(l.userData.shade);
    });
    bake(g);
    // خط النهاية
    const arch = new THREE.Group();
    [-5, 5].forEach(x => cyl(arch, .2, .2, 5, M('#ffffff'), x, 0, 0, 10));
    box(arch, 10.4, 1.2, .3, M('#e2574c'), 0, 4.6, 0);
    arch.position.z = -ROAD_LEN; g.add(arch); built.arch = arch;
    const sc = document.createElement('canvas'); sc.width = 512; sc.height = 64;
    built.signCanvas = sc; const sm = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true }));
    sm.position.set(0, 5.2, .17); arch.add(sm); built.signMesh = sm;
    // عربيتك
    const car = new THREE.Group(); g.add(car); built.car = car;
    ctx.loadProp('sedan', 1.5).then(p => { car.add(p.obj); }).catch(() => box(car, 1.8, 1.2, 3.8, M('#c62f2f'), 0, .2, 0));
    // الزحمة
    built.traffic = [];
    const models = ['suv', 'taxi', 'hatchback_sports', 'sedan'];
    Promise.all(models.map(n => ctx.loadProp(n, 1.5).catch(() => null))).then(list => {
      for (let i = 0; i < 26; i++) {
        const p = list[i % list.length]; const o = new THREE.Group();
        if (p) o.add(p.obj.clone()); else box(o, 1.8, 1.3, 3.8, M('#3b7be0'), 0, .2, 0);
        g.add(o); built.traffic.push(o);
      }
    });
    return built;
  }

  // ندمج كل الحاجات الثابتة (عمارات وشبابيك وأعمدة) في قطع قليلة عشان الموبايل ميهنجش
  function bake(g) {
    g.updateMatrixWorld(true);
    const byMat = new Map(), drop = [];
    g.children.slice().forEach(ch => {
      if (ch.userData.keep) return;
      let ok = true; ch.traverse(o => { if (o.isLight || o.isSkinnedMesh || o.isSprite) ok = false; });
      if (!ok) return;
      ch.traverse(o => {
        if (!o.isMesh || Array.isArray(o.material)) return;
        let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        geo.applyMatrix4(o.matrixWorld);
        for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
        if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
        if (!geo.attributes.normal) geo.computeVertexNormals();
        const k = o.material.uuid; if (!byMat.has(k)) byMat.set(k, { m: o.material, list: [], sh: false });
        const e = byMat.get(k); e.list.push(geo); e.sh = e.sh || o.castShadow;
      });
      drop.push(ch);
    });
    drop.forEach(c => g.remove(c));
    byMat.forEach(({ m, list, sh }) => {
      const merged = mergeGeometries(list, false); list.forEach(x => x.dispose());
      if (!merged) return;
      const mm = new THREE.Mesh(merged, m); mm.receiveShadow = true; mm.castShadow = false; mm.matrixAutoUpdate = false; g.add(mm);
    });
  }

  function signText(t) {
    const c = built.signCanvas, x = c.getContext('2d');
    x.clearRect(0, 0, 512, 64); x.fillStyle = '#fff'; x.font = 'bold 40px Cairo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(t, 256, 34); built.signMesh.material.map.needsUpdate = true;
  }

  // مكان عربيات الزحمة بيتحسب من الوقت، فبيبان نفس الشكل عند الاتنين
  function trafficAt(i, el, seed) {
    const r = rnd(seed * 31 + i * 7);
    const oncoming = i % 3 === 0;
    const v = oncoming ? 9 + r() * 5 : 6 + r() * 4;
    const z0 = -40 - r() * (ROAD_LEN + 60);
    let z = oncoming ? z0 + v * el : z0 - v * el;
    const span = ROAD_LEN + 120;
    z = ((z + 60) % span + span) % span - span + 60; // بيلف
    return { x: oncoming ? -LANE : LANE, z, yaw: oncoming ? 0 : Math.PI };
  }

  /* -------- الواجهة -------- */
  let hud = null;
  function showHud(driver) {
    hud = document.createElement('div'); hud.className = 'drv';
    hud.innerHTML = `<button class="drv-x" data-quit>✕</button><div class="drv-top"><div class="drv-spd"><b>0</b><small>كم/س</small></div><div class="drv-prog"><i></i><span class="drv-dest"></span></div></div>
      ${driver ? `<div class="drv-steer"><button data-k="left">◀</button><button data-k="right">▶</button></div>
      <button data-k="horn" class="drv-horn">📯</button><div class="drv-ped"><button data-k="brake" class="brake">فرامل</button><button data-k="gas" class="gas">بنزين</button></div>` : `<div class="drv-pass">${ctx.icon} قاعد جنب السواق 😎</div>`}`;
    document.body.appendChild(hud);
    hud.querySelector('[data-quit]').onclick = () => { if (st && st.driver) net.update('ride', { arrived: true }); quit(); };
    hud.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k;
      const on = e => { e.preventDefault(); if (k === 'horn') { ctx.sfx('horn'); st && (st.honk = 1); net.set('ride/honk', Math.random()); } else st && (st.in[k] = true); b.classList.add('on'); };
      const off = () => { st && (st.in[k] = false); b.classList.remove('on'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
    });
  }
  function hideHud() { hud && hud.remove(); hud = null; }

  /* -------- البداية والنهاية -------- */
  let unsub = null, unHonk = null;
  function start({ dest, name, icon, driver, seed, t0, passengers }) {
    if (!built) build();
    ctx.icon = icon;
    built.g.visible = true; signText(`${icon} ${name}`);
    st = { dest, driver, seed, t0, x: LANE, z: 6, yaw: Math.PI, v: 0, steer: 0, in: {}, crashes: 0, pubT: 0, arrived: false, shake: 0, honk: 0, remote: null, el: 0 };
    built.car.position.set(st.x, 0, st.z); built.car.rotation.y = st.yaw;
    controls.enabled = false;
    showHud(driver);
    hud.querySelector('.drv-dest').textContent = `${icon} ${name}`;
    if (!driver) unsub = net.on('ride', v => { if (!v || !st) return; st.remote = v; if (v.arrived && !st.arrived) finish(); });
    unHonk = net.on('ride/honk', v => { if (v && st && !st.driver) ctx.sfx('horn'); });
    ctx.sfx('engine');
  }
  function finish() {
    if (!st || st.arrived) return;
    st.arrived = true;
    const res = { dest: st.dest, crashes: st.crashes, time: (net.now() - st.t0) / 1000, driver: st.driver };
    if (st.driver) net.update('ride', { arrived: true });
    setTimeout(() => stop(res), 600);
  }
  function stop(res) {
    unsub && unsub(); unHonk && unHonk(); unsub = unHonk = null;
    hideHud();
    if (built) built.g.visible = false;
    controls.enabled = true;
    const pass = ctx.seatChars();
    pass.forEach(c => c && c.root.scale.setScalar(1));
    st = null;
    ctx.onArrive(res);
  }
  function quit() { if (st) { const d = st.dest; st.arrived = true; stop({ dest: d, quit: true }); } }

  /* -------- كل فريم -------- */
  const camT = new THREE.Vector3(), look = new THREE.Vector3();
  function update(dt, t) {
    if (!st) return;
    st.el = (net.now() - st.t0) / 1000;
    const car = built.car;
    if (st.driver) {
      const I = st.in;
      const gas = I.gas || keys.ArrowUp || keys.KeyW, brake = I.brake || keys.ArrowDown || keys.KeyS;
      const left = I.left || keys.ArrowLeft || keys.KeyA, right = I.right || keys.ArrowRight || keys.KeyD;
      if (gas) st.v += (st.v < 0 ? 12 : 7.5 * (1 - st.v / 26)) * dt;
      else if (brake) st.v -= (st.v > 0 ? 16 : 4) * dt;
      else st.v -= Math.sign(st.v) * Math.min(Math.abs(st.v), 2.2 * dt);
      st.v = Math.max(-4, Math.min(25, st.v));
      const target = (left ? 1 : 0) - (right ? 1 : 0);
      st.steer += (target - st.steer) * Math.min(1, dt * 6);
      st.yaw += st.steer * dt * Math.min(1, Math.abs(st.v) / 6) * 1.6 * Math.sign(st.v || 1);
      st.x += Math.sin(st.yaw) * st.v * dt; st.z += Math.cos(st.yaw) * st.v * dt;
      // برة الشارع
      if (Math.abs(st.x) > 4.6) { st.v *= 1 - dt * 1.8; st.shake = Math.max(st.shake, .15); }
      st.x = Math.max(-6.5, Math.min(6.5, st.x)); st.z = Math.min(st.z, 12);
      // تصادم
      for (let i = 0; i < built.traffic.length; i++) {
        const tr = trafficAt(i, st.el, st.seed);
        if (Math.abs(tr.x - st.x) < 1.7 && Math.abs(tr.z - st.z) < 3.6) {
          if (!st.hitT || t - st.hitT > 1.2) { st.hitT = t; st.crashes++; ctx.sfx('crash'); st.shake = 1; ctx.toast(['حاسب!! 😱', 'يا نهار! 🚗💥', 'خلّي بالك يا أسطى 😅'][st.crashes % 3], 1200); if (navigator.vibrate) try { navigator.vibrate(150); } catch { } }
          st.v *= .25; st.x += (st.x - tr.x) > 0 ? .6 : -.6;
        }
      }
      if ((st.pubT -= dt) <= 0) { st.pubT = .12; net.update('ride', { x: +st.x.toFixed(2), z: +st.z.toFixed(2), yaw: +st.yaw.toFixed(3), v: +st.v.toFixed(1) }); }
      if (st.z < -ROAD_LEN) finish();
    } else if (st.remote) {
      const R = st.remote;
      st.x += (R.x - st.x) * Math.min(1, dt * 8); st.z += (R.z - st.z) * Math.min(1, dt * 8);
      let dy = R.yaw - st.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); st.yaw += dy * Math.min(1, dt * 8); st.v = R.v;
    }
    car.position.set(st.x, 0, st.z); car.rotation.y = st.yaw;
    car.rotation.z = Math.sin(t * 30) * .004 * Math.abs(st.v) / 10 + (st.shake > 0 ? Math.sin(t * 50) * st.shake * .03 : 0);
    st.shake = Math.max(0, st.shake - dt * 2);
    // الزحمة
    built.traffic.forEach((o, i) => { const tr = trafficAt(i, st.el, st.seed); o.visible = Math.abs(tr.z - st.z) < 110; if (!o.visible) return; o.position.set(tr.x, 0, tr.z); o.rotation.y = tr.yaw; });
    // الركاب جوه العربية
    const seats = ctx.seatChars();
    seats.forEach((c, i) => {
      if (!c) return;
      const sx = i === 0 ? -.38 : .38;
      c.root.scale.setScalar(.62);
      c.root.position.set(st.x + Math.cos(st.yaw) * sx + Math.sin(st.yaw) * .15, .28, st.z - Math.sin(st.yaw) * sx + Math.cos(st.yaw) * .15);
      c.yaw = c.targetYaw = st.yaw; c.root.rotation.y = st.yaw; c.mode = 'drive'; c.path = [];
    });
    // الكاميرا ورا العربية
    const back = 7.5 + Math.abs(st.v) * .08;
    camT.set(st.x - Math.sin(st.yaw) * back, 3.4, st.z - Math.cos(st.yaw) * back);
    camera.position.lerp(camT, Math.min(1, dt * 5));
    if (st.shake > 0) camera.position.x += (Math.random() - .5) * st.shake * .3;
    look.set(st.x + Math.sin(st.yaw) * 6, 1, st.z + Math.cos(st.yaw) * 6);
    camera.lookAt(look);
    // العداد
    if (hud) {
      hud.querySelector('.drv-spd b').textContent = Math.round(Math.abs(st.v) * 3.6);
      hud.querySelector('.drv-prog i').style.width = Math.max(0, Math.min(100, (6 - st.z) / (ROAD_LEN + 6) * 100)) + '%';
    }
    ctx.engine && ctx.engine(Math.abs(st.v) / 25);
  }
  function setNight(n) { if (!built) return; built.wins.forEach(w => { w.material.emissive.set(n ? '#ffcf7a' : '#000'); w.material.emissiveIntensity = n ? .5 : 0; }); built.lamps.forEach(l => { l.material.emissive.set(n ? '#ffd28a' : '#000'); l.material.emissiveIntensity = n ? 1.2 : 0; }); }
  return { start, update, quit, setNight, get active() { return !!st; }, get driver() { return st?.driver; } };
}
