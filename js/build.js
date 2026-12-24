// وضع تعديل البيت: تحريك العفش ولفّه، وتلوين الحيطان، وتغيير الأرضيات
import * as THREE from 'three';

const WALLS = ['#f1e7d8', '#ffffff', '#f6d7c3', '#f3c6c9', '#d6e6f2', '#cfe3cf', '#f4e3a6', '#d9cbe8', '#c9b8a6', '#8fa3b8'];
const FLOOR_NAMES = { oak: 'خشب', pale: 'خشب فاتح', walnut: 'خشب غامق', tile: 'سيراميك', marble: 'رخام', dark: 'سيراميك غامق', blue: 'سيراميك أزرق', pink: 'موكيت بمبي', grey: 'موكيت رمادي' };
const ROOMS = { 1: 'الصالة', 2: 'المطبخ', 3: 'أوضة النوم', 4: 'الحمام', 5: 'أوضة النونة' };

export function initBuild(ctx) {
  const { scene, camera, controls, world, net, $, toast, sfx, canvas } = ctx;
  let active = false, sel = null, drag = null, layout = {}, paint = {};
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();

  // مستطيل تحت الحتة المختارة
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#3ddc84', transparent: true, opacity: .5, depthWrite: false, depthTest: false }));
  mark.rotation.x = -Math.PI / 2; mark.visible = false; mark.renderOrder = 5; scene.add(mark);

  // الشريط اللي فوق
  const bar = document.createElement('div'); bar.className = 'bld hide';
  bar.innerHTML = `<div class="bld-top"><b>🏗️ تعديل البيت</b><span class="bld-hint">دوس على أي حتة عفش عشان تحرّكها، أو على الأرض عشان تغيّرها</span></div>
    <div class="bld-row main"><button data-a="walls">🎨 لون الحيطان</button><button data-a="done" class="ok">✅ خلصت</button></div>
    <div class="bld-row sel hide"><button data-a="rot">↻ لف</button><button data-a="cancel">✖ رجّعها</button><button data-a="place" class="ok">✅ حطها هنا</button></div>
    <div class="bld-pick hide"></div>`;
  document.body.appendChild(bar);
  const q = s => bar.querySelector(s);
  bar.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; sfx('click');
    const a = b.dataset.a;
    if (a === 'done') exit();
    else if (a === 'walls') pickWalls();
    else if (a === 'rot' && sel) { sel.ry += Math.PI / 2; showSel(); }
    else if (a === 'cancel') cancel();
    else if (a === 'place') place();
    else if (b.dataset.c) { net.set('paint/wall', b.dataset.c); apply({ ...paint, wall: b.dataset.c }); ctx.onPlaced && ctx.onPlaced(); }
    else if (b.dataset.f) { net.set('paint/floor/r' + b.dataset.r, b.dataset.f); world.setFloor(+b.dataset.r, b.dataset.f); ctx.onPlaced && ctx.onPlaced(); q('.bld-pick').querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); }
    else if (a === 'closePick') q('.bld-pick').classList.add('hide');
  };

  function pickWalls() {
    const p = q('.bld-pick');
    p.innerHTML = `<div class="bld-ph">🎨 اختار لون الحيطان <button data-a="closePick">✕</button></div><div class="bld-cols">${WALLS.map(c => `<button data-c="${c}" style="background:${c}"></button>`).join('')}</div>`;
    p.classList.remove('hide');
  }
  function pickFloor(room) {
    const p = q('.bld-pick'), cur = paint.floor?.['r' + room];
    p.innerHTML = `<div class="bld-ph">🟫 أرضية ${ROOMS[room]} <button data-a="closePick">✕</button></div><div class="bld-floors">${Object.keys(FLOOR_NAMES).map(k => `<button data-f="${k}" data-r="${room}" class="${cur === k ? 'on' : ''}">${FLOOR_NAMES[k]}</button>`).join('')}</div>`;
    p.classList.remove('hide');
  }

  function enter() {
    if (active) return;
    active = true; document.body.classList.add('building'); bar.classList.remove('hide');
    q('.bld-pick').classList.add('hide');
    toast('دوس على أي حتة عفش عشان تحرّكها ✋', 2200);
  }
  function exit() {
    if (sel) cancel();
    active = false; document.body.classList.remove('building'); bar.classList.add('hide');
    controls.enabled = true; toast('البيت اتظبط ✨');
  }

  function select(key) {
    const e = world.movables[key]; if (!e) return;
    if (sel) cancel();
    sel = { e, x: e.x, z: e.z, ry: e.ry };
    controls.enabled = false;
    q('.bld-row.main').classList.add('hide'); q('.bld-row.sel').classList.remove('hide'); q('.bld-pick').classList.add('hide');
    q('.bld-hint').textContent = 'اسحب بصباعك على الشاشة عشان تحرّكها';
    sfx('pop'); showSel();
  }
  function showSel() {
    if (!sel) return;
    const { e } = sel;
    e.obj.position.x = sel.x; e.obj.position.z = sel.z; e.obj.rotation.y = sel.ry;
    mark.visible = true; mark.position.set(sel.x, .09, sel.z); mark.rotation.z = sel.ry;
    mark.scale.set(e.foot[0] + .2, e.foot[1] + .2, 1);
    sel.ok = world.canPlace(e, sel.x, sel.z, sel.ry);
    mark.material.color.set(sel.ok ? '#3ddc84' : '#ff4d4d');
    q('[data-a=place]').disabled = !sel.ok;
  }
  function unselect() {
    sel = null; mark.visible = false; controls.enabled = true;
    q('.bld-row.main').classList.remove('hide'); q('.bld-row.sel').classList.add('hide');
    q('.bld-hint').textContent = 'دوس على أي حتة عفش عشان تحرّكها، أو على الأرض عشان تغيّرها';
  }
  function cancel() {
    if (!sel) return;
    const { e } = sel; e.obj.position.x = e.x; e.obj.position.z = e.z; e.obj.rotation.y = e.ry;
    unselect();
  }
  function place() {
    if (!sel || !sel.ok) { toast('مش هينفع تتحط هنا 🙅 اختار مكان فاضي'); return; }
    const { e } = sel, v = { x: +sel.x.toFixed(2), z: +sel.z.toFixed(2), ry: +(sel.ry % (Math.PI * 2)).toFixed(3) };
    world.moveItem(e.key, v.x, v.z, v.ry); layout[e.key] = v;
    net.set('layout/' + e.key, v); sfx('success'); ctx.onPlaced && ctx.onPlaced();
    unselect();
  }

  const toGround = (x, y) => {
    ndc.set(x / innerWidth * 2 - 1, -(y / (window.__vh || innerHeight)) * 2 + 1); ray.setFromCamera(ndc, camera);
    return ray.ray.intersectPlane(plane, hit) ? hit.clone() : null;
  };
  // بنستقبل لمسات الشاشة
  function tap(x, y) {
    if (sel) return true;
    ndc.set(x / innerWidth * 2 - 1, -(y / (window.__vh || innerHeight)) * 2 + 1); ray.setFromCamera(ndc, camera);
    const objs = []; Object.values(world.movables).forEach(e => e.obj.traverse(o => { if (o.isMesh && o.visible) objs.push(o); }));
    const hits = ray.intersectObjects([...objs, ...world.floors], false);
    for (const h of hits) {
      if (h.object.userData.mov) { select(h.object.userData.mov); return true; }
      if (h.object.userData.floor) { const r = h.object.userData.room; if (ROOMS[r]) pickFloor(r); else toast('دي برة البيت 🌳 دوس على أرضية أوضة'); return true; }
    }
    return true;
  }
  canvas.addEventListener('pointerdown', e => {
    if (!active || !sel) return;
    const p = toGround(e.clientX, e.clientY); if (!p) return;
    drag = { id: e.pointerId, p, x: sel.x, z: sel.z };
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || !sel) return;
    const p = toGround(e.clientX, e.clientY); if (!p) return;
    sel.x = Math.round((drag.x + p.x - drag.p.x) * 4) / 4; sel.z = Math.round((drag.z + p.z - drag.p.z) * 4) / 4;
    showSel();
  });
  addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) drag = null; });

  // اللي اتحفظ عند الاتنين
  function apply(p) {
    paint = p || {};
    if (paint.wall) world.paintWalls(paint.wall);
    Object.entries(paint.floor || {}).forEach(([r, k]) => world.setFloor(+r.slice(1), k));
  }
  function applyLayout() {
    Object.entries(layout).forEach(([k, v]) => {
      const e = world.movables[k]; if (!e || !v || (sel && sel.e === e)) return;
      if (Math.abs(e.x - v.x) > .01 || Math.abs(e.z - v.z) > .01 || Math.abs(e.ry - v.ry) > .01) world.moveItem(k, v.x, v.z, v.ry);
    });
  }
  function listen() {
    net.on('layout', v => { layout = v || {}; applyLayout(); });
    net.on('paint', v => apply(v));
  }
  return { enter, exit, tap, listen, applyLayout, get active() { return active; } };
}
