// فحص القعدة على الكنبة (بيشتغل بس مع ?local&seatprobe)
import * as THREE from 'three';
export async function run(c) {
  const pre = document.createElement('pre');
  pre.style.cssText = 'position:fixed;right:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:70vw;max-height:94vh;overflow:auto;white-space:pre-wrap;direction:ltr';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await wait(4000);
  const me = c.me(), I = c.world.items;
  for (const [id, act] of [['sofa', 'watch'], ['armchair', 'sit']]) {
    c.useItem(I[id], I[id].actions.find(a => a.id === act));
    const t0 = Date.now(); while (me.mode !== act && Date.now() - t0 < 30000) await wait(200);
    await wait(2500);
    const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw);
    const rel = v => { const dx = v.x - me.root.position.x, dz = v.z - me.root.position.z; return `fwd=${(dx * fx + dz * fz).toFixed(2)} y=${v.y.toFixed(2)}`; };
    const B = n => { const b = me.model.getObjectByName(n); return b ? rel(b.getWorldPosition(new THREE.Vector3())) : '-'; };
    log(id, 'mode', me.mode, 'root', me.root.position.toArray().map(v => v.toFixed(2)).join(','), 'yaw', me.yaw.toFixed(2));
    ['Bip01_Pelvis', 'Bip01_Spine', 'Bip01_Spine2', 'Bip01_Neck', 'Bip01_Head', 'Bip01_L_Thigh', 'Bip01_L_Calf', 'Bip01_L_Foot'].forEach(n => log('  ', n, B(n)));
    // الضهر: من الحوض لورا لحد المسند
    const list = []; (function walk(n) { if (!n.visible) return; if (n.isMesh && !n.isSkinnedMesh) list.push(n); n.children.forEach(walk); })(I[id].obj);
    const rc = new THREE.Raycaster();
    for (const y of [.55, .65, .8]) { rc.set(new THREE.Vector3(me.root.position.x, y, me.root.position.z), new THREE.Vector3(-fx, 0, -fz)); rc.far = 1.5; const h = rc.intersectObjects(list, false)[0]; log('   backrest from root at y', y, h ? h.distance.toFixed(2) : 'none'); }
    log('   lean ang', (me._la||0).toFixed(2), 'tag', me.tag.el.style.transform, 'hud bottom', document.querySelector('#hud .stats').getBoundingClientRect().bottom.toFixed(0));
    me.clearPose && c.goIdle(); await wait(800);
  }
  log('DONE');
}
