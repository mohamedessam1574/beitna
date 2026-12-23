// أماكن الخروجات: البحر، السينما، المطعم، الملاهي
import * as THREE from 'three';
import { Grid } from './path.js?v=160';
import * as T from './textures.js?v=160';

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

  /* 🎬 السينما بقت في js/cinema.js (نسخة 156) */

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

  /* 🎡 الملاهي بقت في js/fair.js (نسخة 159) */

  // كل مكان: ركن صور للسينما والمطعم كمان
  ['food'].forEach(id => {
    const d = out[id];
    const sign = new THREE.Group(); cyl(sign, .05, .05, 1.6, M('#8a5a33'), 0, 0, 0, 6); box(sign, 1.1, .6, .06, M('#fff3d6'), 0, 1.4, 0);
    d.add(sign, -5.5, 6.8, 0, [.3, .3], { id: 'photo', name: 'ركن الصور 📸', actions: [{ id: 'photo', label: 'اتصوروا سوا 📸' }], spots: [{ az: .7, ry: 0 }] });
  });
  return out;
}
