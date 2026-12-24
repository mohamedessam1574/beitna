// أماكن الخروجات: البحر، السينما، المطعم، الملاهي
import * as THREE from 'three';
import { Grid } from './path.js?v=162';
import * as T from './textures.js?v=162';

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

  /* 🏖️ البحر بقى في js/beach.js (نسخة 160) */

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
