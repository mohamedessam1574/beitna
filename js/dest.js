// أماكن الخروجات: البحر، السينما، المطعم، الملاهي
import * as THREE from 'three';
import { Grid } from './path.js?v=191';
import * as T from './textures.js?v=191';

export const MYG = { g: 'm' };   // بيت ماما بتاعته هو بيت حماتها هي (نسخة 187)
export const PLACES = {
  beach: { name: 'البحر', icon: '🏖️', cost: 15 },
  cinema: { name: 'السينما', icon: '🎬', cost: 20 },
  food: { name: 'المطعم', icon: '🍔', cost: 20 },
  fair: { name: 'الملاهي', icon: '🎡', cost: 25 },
  inm: { get name() { return MYG.g === 'f' ? 'بيت حماتك' : 'بيت ماما'; }, icon: '🏠', cost: 15, inl: 'm' },
  inf: { get name() { return MYG.g === 'f' ? 'بيت ماما' : 'بيت حماتك'; }, icon: '🏡', cost: 15, inl: 'f' },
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

  /* 🍽️ المطعم بقى في js/rest.js (نسخة 163) */

  /* 🎡 الملاهي بقت في js/fair.js (نسخة 159) */

  return out;
}
