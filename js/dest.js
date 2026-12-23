// أماكن الخروجات: البحر، السينما، المطعم، الملاهي
import * as THREE from 'three';
import { Grid } from './path.js?v=153';
import * as T from './textures.js?v=153';

export const PLACES = {
  beach: { name: 'البحر', icon: '🏖️', cost: 15 },
  cinema: { name: 'السينما', icon: '🎬', cost: 20 },
  food: { name: 'المطعم', icon: '🍔', cost: 20 },
  fair: { name: 'الملاهي', icon: '🎡', cost: 25 },
};

export function buildDests(scene, world, loadProp) {
  const { F, M, box, cyl, sph, mesh } = world;
  const out = {};
  const make = (id, groundTex, bounds, spawn) => {
    const group = new THREE.Group(); group.visible = false; scene.add(group);
    const grid = new Grid();
    grid.blockOutside(...bounds);
    const d = { id, group, grid, items: {}, pickables: [], floors: [], spawn, anims: [] };
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.userData.floor = true;
    group.add(ground); d.floors.push(ground);
    d.add = (obj, x, z, ry = 0, foot = null, def = null, y = 0) => {
      obj.position.set(x, y, z); obj.rotation.y = ry; group.add(obj);
      if (foot) grid.blockRect(x, z, foot[0], foot[1], ry, foot[2] ?? .18);
      if (def) {
        const c = Math.cos(ry), s = Math.sin(ry);
        const loc = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
        const it = { ...def, obj, x, z, ry };
        it.spots = (def.spots || [{}]).map(sp => {
          const [ax, az] = loc(sp.ax ?? 0, sp.az ?? 0), [px, pz] = loc(sp.px ?? sp.ax ?? 0, sp.pz ?? sp.az ?? 0);
          return Object.defineProperty({ ax, az, px, pz, py: sp.py ?? 0, lz: sp.lz || 0, ry: ry + (sp.ry ?? (sp.py == null ? Math.PI : 0)) }, 'obj', { value: obj });
        });
        d.items[def.id] = it;
        obj.traverse(o => { if (o.isMesh) { o.userData.item = def.id; d.pickables.push(o); } });
      }
      return obj;
    };
    out[id] = d; return d;
  };
  const sit2 = (dz = .8, py = .45) => [{ ax: -.4, az: dz, px: -.4, pz: 0, py }, { ax: .4, az: dz, px: .4, pz: 0, py }];

  /* 🏖️ البحر */
  {
    const d = make('beach', T.noise('#ecd7a2', .06, 256, 30, 30, 7000), [-13, -3, 13, 11], [0, 8]);
    const seaTex = T.noise('#3aa6d8', .1, 256, 12, 6, 4000);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 40, 40, 20), new THREE.MeshStandardMaterial({ map: seaTex, color: '#7fd0f0', roughness: .15, metalness: .1, transparent: true, opacity: .92 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, .05, -23); d.group.add(sea);
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(90, .8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7 }));
    foam.rotation.x = -Math.PI / 2; foam.position.set(0, .07, -3.3); d.group.add(foam);
    const pos = sea.geometry.attributes.position, base = Float32Array.from(pos.array);
    d.anims.push((dt, t) => {
      for (let i = 0; i < pos.count; i++) pos.array[i * 3 + 2] = base[i * 3 + 2] + Math.sin(t * 1.5 + base[i * 3] * .4 + base[i * 3 + 1] * .3) * .12;
      pos.needsUpdate = true; seaTex.offset.x = t * .01; foam.position.z = -3.3 + Math.sin(t * 1.2) * .25;
    });
    // شماسي وفوط
    const umb = (x, z, col) => {
      const g = new THREE.Group();
      cyl(g, .04, .04, 2.3, M('#ffffff'), 0, 0, 0, 8);
      const top = mesh(new THREE.ConeGeometry(1.3, .5, 12, 1, true), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: .6 }), g, 0, 2.3, 0);
      d.add(g, x, z, 0, [.3, .3]);
    };
    umb(-5, 1.5, '#e2574c'); umb(5, 2, '#f2c14e'); umb(-9, 5, '#3b7be0'); umb(9, 6, '#2f9e6a');
    const towel = F.rug(T.rug('#ff8fb1', '#ffffff', '#e2574c'), 1.9, 2.2);
    d.add(towel, -5, 1.5, .2, null, { id: 'b_towel', name: 'الفوطة تحت الشمسية ⛱️', actions: [{ id: 'sit', label: 'اقعدوا' }, { id: 'lie', label: 'اتشمسوا ☀️' }], spots: [{ ax: -.45, az: 1.4, px: -.45, pz: .3, py: .02, lz: .42 }, { ax: .45, az: 1.4, px: .45, pz: .3, py: .02, lz: .42 }] });
    // قلعة الرمل
    const cs = new THREE.Group(); const sand = M('#d9bf80');
    cyl(cs, .5, .6, .35, sand, 0, 0, 0, 10); cyl(cs, .3, .38, .3, sand, 0, .35, 0, 10); mesh(new THREE.ConeGeometry(.22, .35, 8), sand, cs, 0, .82, 0);
    [-.45, .45].forEach(x => { cyl(cs, .12, .14, .45, sand, x, 0, .35, 8); });
    mesh(new THREE.ConeGeometry(.1, .2, 4), M('#e2574c'), cs, 0, 1.05, 0);
    cs.scale.setScalar(.3); d.castle = cs;
    d.add(cs, 2, 4, 0, [1.2, 1.2], { id: 'b_castle', name: 'قلعة الرمل 🏰', actions: [{ id: 'castle', label: 'ابنوا قلعة 🪣' }], spots: [{ az: 1.1, ry: Math.PI }] });
    // عربية الآيس كريم
    const ic = new THREE.Group();
    box(ic, 1.4, .9, .8, M('#ffffff'), 0, .25, 0); box(ic, 1.4, .1, .8, M('#ff8fb1'), 0, 1.15, 0);
    [-.5, .5].forEach(x => { const w = cyl(ic, .22, .22, .08, M('#333'), x, .22, .42, 12); w.rotation.x = Math.PI / 2; w.position.y = .22; });
    cyl(ic, .03, .03, 1.2, M('#ddd'), 0, 1.2, 0, 6); mesh(new THREE.ConeGeometry(.9, .4, 10, 1, true), new THREE.MeshStandardMaterial({ color: '#7fd0f0', side: THREE.DoubleSide }), ic, 0, 2.5, 0);
    ['#ff8fb1', '#fff3b0', '#8b5a2b'].forEach((col, i) => sph(ic, .12, M(col), -.3 + i * .3, 1.35, 0));
    d.add(ic, 8, 1, -.4, [1.4, .8], { id: 'b_ice', name: 'آيس كريم 🍦', actions: [{ id: 'icecream', label: 'هاتلنا آيس كريم 🍦 (10 ج)' }], spots: [{ az: 1.0, ry: Math.PI }] });
    // كورة
    const ball = sph(d.group, .25, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .4 }), -1, .25, 6);
    [['#e2574c', 0], ['#3b7be0', 2.1], ['#f2c14e', 4.2]].forEach(([col, r]) => { const st = mesh(new THREE.TorusGeometry(.25, .03, 6, 20), M(col), ball); st.rotation.y = r; });
    d.ball = { m: ball, x: -1, z: 6, vx: 0, vz: 0, vy: 0, y: .25 };
    d.items.b_ball = { id: 'b_ball', name: 'كورة 🏐', actions: [{ id: 'kick', label: 'شوط الكورة ⚽' }], spots: [{}], x: -1, z: 6, ry: 0, obj: ball, dyn: true };
    ball.traverse(o => { if (o.isMesh) { o.userData.item = 'b_ball'; d.pickables.push(o); } });
    const sign = new THREE.Group(); cyl(sign, .05, .05, 1.6, M('#8a5a33'), 0, 0, 0, 6); box(sign, 1.1, .6, .06, M('#fff3d6'), 0, 1.4, 0);
    d.add(sign, -2.5, 9.5, 0, [.3, .3], { id: 'photo', name: 'ركن الصور 📸', actions: [{ id: 'photo', label: 'اتصوروا سوا 📸' }], spots: [{ az: .9, ry: 0 }] });
    loadProp('tree_palm', 5).then(p => [[-11, -1], [11, -.5], [-12, 9], [12, 9]].forEach(([x, z], i) => { const o = i ? p.obj.clone() : p.obj; o.position.set(x, 0, z); o.rotation.y = i; d.group.add(o); d.grid.blockRect(x, z, .6, .6); })).catch(() => { });
  }

  /* 🎬 السينما */
  {
    const d = make('cinema', T.noise('#7a1f2b', .05, 256, 20, 20), [-6.5, -4.5, 6.5, 7.5], [0, 6.5]);
    const wallM = M('#3a1a24'); const H = 1.4;
    box(d.group, 14, H, .2, wallM, 0, 0, 8); box(d.group, .2, H, 13, wallM, -7, 0, 1.5); box(d.group, .2, H, 13, wallM, 7, 0, 1.5);
    box(d.group, 14, 4.6, .3, M('#1a1a1a'), 0, 0, -5.2);
    const scrCanvas = document.createElement('canvas'); scrCanvas.width = 320; scrCanvas.height = 160;
    const sctx = scrCanvas.getContext('2d'), stex = new THREE.CanvasTexture(scrCanvas); stex.colorSpace = THREE.SRGBColorSpace;
    const screenM = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.4), new THREE.MeshBasicMaterial({ map: stex }));
    screenM.position.set(0, 2.6, -5.0); d.group.add(screenM);
    const glow = new THREE.PointLight('#9fc8ff', 0, 14, 1.5); glow.position.set(0, 2.5, -2); d.group.add(glow); d.glow = glow;
    let ft = 0;
    d.anims.push((dt, t) => {
      if ((ft += dt) < .08) return; ft = 0;
      const g = sctx, W = 320, Hh = 160, sc = Math.floor(t / 8) % 2;
      if (!sc) { // فيلم رومانسي
        const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#ff9a7a'); gr.addColorStop(1, '#6b3a7a'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
        g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(160, 120, 30 + Math.sin(t) * 2, 0, 7); g.fill();
        g.fillStyle = '#2a1a3a'; g.fillRect(0, 125, W, 35);
        g.font = '30px serif'; g.textAlign = 'center'; g.fillText('🧍‍♂️', 130 + Math.sin(t * .5) * 10, 128); g.fillText('🧍‍♀️', 190 - Math.sin(t * .5) * 10, 128);
        g.fillText('❤️', 160, 70 + Math.sin(t * 2) * 6);
      } else { // أكشن
        g.fillStyle = '#10142a'; g.fillRect(0, 0, W, Hh);
        for (let i = 0; i < 30; i++) { g.fillStyle = '#fff'; g.fillRect((i * 53 + t * 80) % W, (i * 37) % Hh, 2, 2); }
        g.font = '40px serif'; g.textAlign = 'center'; g.fillText('🚀', (t * 70) % (W + 80) - 40, 80 + Math.sin(t * 3) * 20); g.fillText('🌍', 260, 120);
      }
      stex.needsUpdate = true;
    });
    const seatM = M('#c0392b'), legM = M('#222');
    const seatRow = (z, id) => {
      const g = new THREE.Group();
      for (let i = 0; i < 6; i++) { const x = -3.75 + i * 1.5; box(g, 1.1, .45, .9, seatM, x, 0, 0); box(g, 1.1, .8, .2, seatM, x, .45, .35); box(g, .1, .7, .9, legM, x - .6, 0, 0); }
      d.add(g, 0, z, 0, [9.5, .9], id ? { id, name: 'كراسي السينما 🍿', actions: [{ id: 'watch', label: 'اقعدوا اتفرجوا 🎬' }], spots: [{ ax: -.75, az: -1.05, px: -.75, pz: -.05, py: .45, ry: Math.PI }, { ax: .75, az: -1.05, px: .75, pz: -.05, py: .45, ry: Math.PI }] } : null);
      return g;
    };
    seatRow(-1, null); const mid = seatRow(1.3, 'c_seats'); seatRow(3.6, null);
    const pop = new THREE.Group();
    box(pop, 1.6, 1.0, .7, M('#f2c14e'), 0, 0, 0); box(pop, 1.4, .9, .6, new THREE.MeshStandardMaterial({ color: '#fff8e0', transparent: true, opacity: .6 }), 0, 1.0, 0);
    for (let i = 0; i < 20; i++) sph(pop, .07, M('#fff6d0'), (Math.random() - .5) * 1.2, 1.1 + Math.random() * .6, (Math.random() - .5) * .4);
    d.add(pop, 5.2, 6.2, Math.PI, [1.6, .7], { id: 'c_pop', name: 'فشار 🍿', actions: [{ id: 'popcorn', label: 'هاتلنا فشار 🍿 (10 ج)' }], spots: [{ az: .9 }] });
  }

  /* 🍔 المطعم */
  {
    const d = make('food', T.tiles('#f4e9d8', '#c9b89c', 4, 15, 15), [-6.5, -5.5, 6.5, 7.5], [0, 6.5]);
    const wallM = M('#e8d2b0');
    box(d.group, 14, 1.2, .2, wallM, 0, 0, -6); box(d.group, .2, 1.2, 14, wallM, -7, 0, 1); box(d.group, .2, 1.2, 14, wallM, 7, 0, 1);
    const tbl = (x, z, id) => {
      const g = new THREE.Group();
      cyl(g, .55, .55, .05, M('#ffffff'), 0, .74, 0, 20); cyl(g, .06, .2, .74, M('#333'), 0, 0, 0, 10);
      const candle = cyl(g, .04, .04, .14, M('#fff6d8', { emissive: '#ffb347', emissiveIntensity: .4 }), 0, .79, 0, 8);
      sph(g, .025, new THREE.MeshBasicMaterial({ color: '#ffcc55' }), 0, .97, 0);
      [-1, 1].forEach(sd => { const ch = F.chair('#8b3a3a'); ch.position.set(0, 0, sd * .8); ch.rotation.y = sd > 0 ? Math.PI : 0; g.add(ch); });
      d.add(g, x, z, 0, [1.2, 2.1], id ? { id, name: 'ترابيزتكم 🕯️', actions: [{ id: 'order', label: 'اطلبوا أكل 🍽️' }, { id: 'dine', label: 'اقعدوا' }], spots: [{ ax: -.95, az: -.9, px: 0, pz: -.8, py: .48, ry: 0 }, { ax: .95, az: .9, px: 0, pz: .8, py: .48, ry: Math.PI }] } : null);
      return g;
    };
    const main = tbl(0, 1.5, 'r_table'); d.foodSpot = main;
    tbl(-4, -2, null); tbl(4, -2, null); tbl(-4, 4, null); tbl(4, 4, null);
    const counter = new THREE.Group();
    box(counter, 5, 1.05, .8, M('#6b3f2a'), 0, 0, 0); box(counter, 5.1, .06, .9, M('#2a2a2a'), 0, 1.05, 0);
    ['🍔', '🍕', '🥙'].forEach((e, i) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.font = '52px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 32, 36); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) })); sp.position.set(-1.5 + i * 1.5, 1.6, 0); sp.scale.set(.6, .6, 1); counter.add(sp); });
    d.add(counter, 0, -4.8, 0, [5, .8]);
    loadProp('flower_red', .5).then(p => [[-6.3, 7], [6.3, 7]].forEach(([x, z], i) => { const o = i ? p.obj.clone() : p.obj; o.position.set(x, 0, z); d.group.add(o); })).catch(() => { });
  }

  /* 🎡 الملاهي */
  {
    const d = make('fair', T.grass(30, 30), [-12, -3, 12, 10], [0, 8]);
    // العجلة
    const wheel = new THREE.Group(), stand = M('#ffffff');
    // نسخة 151: حلقتين والكباين متعلقة بينهم، والكبينة بقت مفتوحة بأرضية وكنبة وسقف (كانت علبة مقفولة والرجلين طالعة من تحتها)
    const WY = 6.7;
    [-1.15, 1.15].forEach(z => [-1, 1].forEach(sd => { const l = box(d.group, .2, 7.0, .2, stand, sd * 1.25, 0, -6 + z); l.position.set(sd * 1.25, WY / 2, -6 + z); l.rotation.z = sd * .36; }));
    wheel.position.set(0, WY, -6); d.group.add(wheel);
    const spokeG = new THREE.BoxGeometry(.08, 9, .08);
    [-.82, .82].forEach(z => {
      const ring = mesh(new THREE.TorusGeometry(4.5, .08, 8, 48), M('#e2574c'), wheel, 0, 0, z); ring.castShadow = true;
      for (let i = 0; i < 4; i++) { const sp = mesh(spokeG, M('#f2c14e'), wheel, 0, 0, z); sp.rotation.z = i * Math.PI / 4; }
    });
    const axle = mesh(new THREE.CylinderGeometry(.16, .16, 2.5, 14), M('#d9dde2', { metalness: .6, roughness: .3 }), wheel); axle.rotation.x = Math.PI / 2;
    const cabs = [];
    const cols = ['#3b7be0', '#2f9e6a', '#8e5bd6', '#ff8fb1'];
    for (let i = 0; i < 8; i++) {
      const c = new THREE.Group(), col = M(cols[i % 4]), w = M('#ffffff'), F0 = -1.85;
      const rod = mesh(new THREE.CylinderGeometry(.035, .035, 1.64, 8), M('#d9dde2', { metalness: .6, roughness: .3 }), c); rod.rotation.x = Math.PI / 2;
      box(c, 1.5, .07, 1.36, w, 0, F0 - .07, 0);                                             // الأرضية
      box(c, 1.5, .5, .05, col, 0, F0, .66); box(c, 1.5, .95, .05, col, 0, F0, -.66);          // قدام واطي وورا مسند
      [-1, 1].forEach(x => { box(c, .05, .6, 1.36, col, x * .73, F0, 0); [-1, 1].forEach(z => cyl(c, .022, .022, 1.75, w, x * .72, F0, z * .64, 6)); });
      box(c, 1.38, .4, .46, w, 0, F0, -.4); box(c, 1.38, .06, .48, col, 0, F0 + .39, -.39);     // الكنبة
      const roof = mesh(new THREE.ConeGeometry(1.12, .34, 4), col, c, 0, .02, 0); roof.rotation.y = Math.PI / 4; roof.scale.z = .92; box(c, 1.56, .05, 1.42, w, 0, -.15, 0);
      d.group.add(c); cabs.push(c);
    }
    d.wheel = { g: wheel, cabs, ang: 0 };
    d.anims.push((dt) => {
      d.wheel.ang += dt * .25;
      cabs.forEach((c, i) => { const a = d.wheel.ang + i * Math.PI / 4; c.position.set(Math.sin(a) * 4.5, WY + Math.cos(a) * 4.5, -6); c.rotation.z = Math.sin(d.wheel.ang * 3 + i) * .025; });
      wheel.rotation.z = -d.wheel.ang;
    });
    const gate = new THREE.Group(); box(gate, 3, .3, .4, M('#e2574c'), 0, 0, 0);
    d.add(gate, 0, -1.8, 0, [3, .4], { id: 'f_wheel', name: 'العجلة الدوارة 🎡', actions: [{ id: 'ride', label: 'اركبوا العجلة (10 ج)' }], spots: [{ az: 1.0, ry: Math.PI }] });
    // النيشان
    const booth = new THREE.Group();
    box(booth, 2.6, 1.1, 1, M('#8e5bd6'), 0, 0, 0);
    [-1.2, 1.2].forEach(x => box(booth, .12, 2.4, .12, M('#fff'), x, 1.1, -.4));
    const roof = box(booth, 2.8, .2, 1.3, M('#f2c14e'), 0, 3.4, -.2);
    for (let i = 0; i < 5; i++) box(booth, .4, .35, .05, M(i % 2 ? '#fff' : '#e2574c'), -1 + i * .5, 2.2, -.45);
    d.add(booth, -6.5, 2, .5, [2.6, 1], { id: 'f_shoot', name: 'النيشان 🎯', actions: [{ id: 'shoot', label: 'العب نيشان 🎯' }], spots: [{ az: 1.1 }] });
    // غزل البنات
    const cc = new THREE.Group();
    box(cc, 1.2, .9, .8, M('#ffffff'), 0, .2, 0); cyl(cc, .03, .03, 1.1, M('#ddd'), 0, 1.1, 0, 6);
    [[0, 2.2, '#ff8fb1'], [.3, 2.0, '#a8d8f0'], [-.3, 2.0, '#ffd6e8']].forEach(([x, y, c]) => sph(cc, .25, M(c), x, y, 0));
    d.add(cc, 6.5, 2, -.5, [1.2, .8], { id: 'f_candy', name: 'غزل البنات 🍭', actions: [{ id: 'candy', label: 'هاتلنا غزل بنات 🍭 (10 ج)' }], spots: [{ az: 1.0 }] });
    // لمبات ملونة
    d.fairy = [];
    for (let i = 0; i < 30; i++) { const b = sph(d.group, .08, new THREE.MeshStandardMaterial({ color: ['#ff5a5a', '#ffd24a', '#5ad1ff', '#7dff7a'][i % 4], emissive: ['#ff5a5a', '#ffd24a', '#5ad1ff', '#7dff7a'][i % 4], emissiveIntensity: .8 }), -11 + i * .76, 3 + Math.sin(i * .5) * .3, 9.5); b.castShadow = false; }
    [-10, 10].forEach(x => cyl(d.group, .06, .06, 3.2, M('#555'), x, 0, 9.5, 6));
    const sign = new THREE.Group(); cyl(sign, .05, .05, 1.6, M('#8a5a33'), 0, 0, 0, 6); box(sign, 1.1, .6, .06, M('#fff3d6'), 0, 1.4, 0);
    d.add(sign, 3, 8.5, 0, [.3, .3], { id: 'photo', name: 'ركن الصور 📸', actions: [{ id: 'photo', label: 'اتصوروا سوا 📸' }], spots: [{ az: .9, ry: 0 }] });
  }

  // كل مكان: ركن صور للسينما والمطعم كمان
  ['cinema', 'food'].forEach(id => {
    const d = out[id];
    const sign = new THREE.Group(); cyl(sign, .05, .05, 1.6, M('#8a5a33'), 0, 0, 0, 6); box(sign, 1.1, .6, .06, M('#fff3d6'), 0, 1.4, 0);
    d.add(sign, -5.5, 6.8, 0, [.3, .3], { id: 'photo', name: 'ركن الصور 📸', actions: [{ id: 'photo', label: 'اتصوروا سوا 📸' }], spots: [{ az: .7, ry: 0 }] });
  });
  return out;
}
