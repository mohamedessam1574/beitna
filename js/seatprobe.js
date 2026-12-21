// فحص أماكن القعدة على الكنب (بيشتغل بس مع ?local&seatprobe)
import * as THREE from 'three';
export async function run(c) {
  const pre = document.createElement('pre');
  pre.style.cssText = 'position:fixed;right:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:70vw;max-height:94vh;overflow:auto;white-space:pre-wrap;direction:ltr';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  await new Promise(r => setTimeout(r, 6000));
  const rc = new THREE.Raycaster();
  for (const id of ['sofa', 'armchair']) {
    const it = c.world.items[id]; if (!it) continue;
    const obj = it.obj; obj.updateMatrixWorld(true);
    const list = []; (function walk(n) { if (!n.visible) return; if (n.isMesh && !n.isSkinnedMesh) list.push(n); n.children.forEach(walk); })(obj);
    const bb = new THREE.Box3(); list.forEach(m => bb.expandByObject(m));
    log(id, 'meshes', list.length, 'bbox', bb.min.toArray().map(v => v.toFixed(2)), bb.max.toArray().map(v => v.toFixed(2)), 'obj', obj.position.x.toFixed(2), obj.position.z.toFixed(2), 'ry', obj.rotation.y.toFixed(2));
    it.spots.forEach((s, i) => {
      const fx = Math.sin(s.ry), fz = Math.cos(s.ry);
      const out = [];
      for (const y of [.3, .4, .5, .6, .75, .9]) {
        rc.set(new THREE.Vector3(s.px + fx * .5, y, s.pz + fz * .5), new THREE.Vector3(-fx, 0, -fz)); rc.far = 2.5;
        const h = rc.intersectObjects(list, false).map(h => (h.distance - .5).toFixed(2));
        out.push(`y${y}:[${h.slice(0, 4).join(',')}]`);
      }
      rc.set(new THREE.Vector3(s.px, 1.2, s.pz), new THREE.Vector3(0, -1, 0)); rc.far = 1.3;
      const dn = rc.intersectObjects(list, false).map(h => h.point.y.toFixed(2));
      // للخلف بالتدريج: ارتفاع السطح
      const prof = [];
      for (let k = 0; k <= 8; k++) { const d = k * .1; rc.set(new THREE.Vector3(s.px - fx * d, 1.4, s.pz - fz * d), new THREE.Vector3(0, -1, 0)); rc.far = 1.5; const h = rc.intersectObjects(list, false)[0]; prof.push(h ? h.point.y.toFixed(2) : '-'); }
      log(` spot${i} p=(${s.px.toFixed(2)},${s.pz.toFixed(2)}) py=${s.py} ry=${s.ry.toFixed(2)} back-dist(from spot):`, out.join(' '), '| down', dn.join(','), '| surface going back 0..0.8m:', prof.join(' '));
    });
  }
  const me = c.me(); if (me) log('me rb', !!me.rb, 'real', !!me.real);
  log('DONE');
}
