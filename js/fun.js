// 🙈 استغماية في البيت + 👻 ليلة رعب
import * as THREE from 'three';
import { VLight } from './lights.js?v=179';
import { initHS } from './hideseek.js?v=179';

const HORROR_T = 100, GHOSTS = 16;
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function initFun(ctx) {
  const { scene, net, $, toast, sfx, world } = ctx;
  const uid = () => net.uid || 'me';
  let hr = null, ghosts = [], scared = 0, caughtLocal = {}, horrorEnded = {};

  /* ---------- شاشة صغيرة فوق ---------- */
  const bar = document.createElement('div'); bar.className = 'funbar hide'; document.body.appendChild(bar);
  const blind = document.createElement('div'); blind.className = 'blind hide'; document.body.appendChild(blind);
  const scare = document.createElement('div'); scare.className = 'jumpscare hide'; scare.innerHTML = '<div>👻</div>'; document.body.appendChild(scare);

  const spotPos = id => { const it = world.items[id]; if (!it) return null; const s = it.spots?.[0]; return s ? { x: s.ax, z: s.az } : { x: it.x, z: it.z }; };
  const left = (t0, d) => Math.max(0, d - (net.now() - t0) / 1000);

  /* 🙈 الاستغماية بقت في hideseek.js */
  const hsApi = initHS(ctx);

  /* =================== 👻 ليلة الرعب =================== */
  const flash = ctx.spot(new VLight('#fff4d6', 0, 16, .55, .45, 1.2)); scene.add(flash, flash.target);
  const gGeo = (() => {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: '#f4f6ff', emissive: '#9fb4ff', emissiveIntensity: .55, transparent: true, opacity: .88, roughness: .6 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(.38, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat); head.position.y = 1.2; g.add(head);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.38, .5, 1, 16, 1, true), mat); body.position.y = .7; g.add(body);
    const eye = new THREE.MeshBasicMaterial({ color: '#111' });
    [-.12, .12].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), eye); e.scale.y = 1.6; e.position.set(x, 1.32, .33); g.add(e); });
    const mo = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), eye); mo.scale.set(1, 1.5, .5); mo.position.set(0, 1.1, .36); g.add(mo);
    return g;
  })();
  function ghostPlan(seed, i) {
    const r = rnd(seed * 13 + i * 101);
    const a = r() * Math.PI * 2, sx = Math.cos(a) * 15, sz = 3 + Math.sin(a) * 13;
    const pts = [[sx, sz]]; for (let k = 0; k < 4; k++) pts.push([-7 + r() * 14, -5 + r() * 11 + (r() < .3 ? 6 : 0)]);
    return { born: 4 + i * (HORROR_T - 20) / GHOSTS + r() * 2, life: 22, pts, sp: 1.1 + r() * .7 };
  }
  function ghostPos(gp, t) {
    let d = (t - gp.born) * gp.sp;
    for (let k = 0; k < gp.pts.length - 1; k++) {
      const [x0, z0] = gp.pts[k], [x1, z1] = gp.pts[k + 1], L = Math.hypot(x1 - x0, z1 - z0);
      if (d <= L) return [x0 + (x1 - x0) * d / L, z0 + (z1 - z0) * d / L, Math.atan2(x1 - x0, z1 - z0)];
      d -= L;
    }
    const [x, z] = gp.pts[gp.pts.length - 1]; return [x, z, 0];
  }
  function horrorMenu() {
    if (ctx.place() !== 'home') { toast('ليلة الرعب في البيت بس 🏠'); return; }
    ctx.modal(`<div style="text-align:center"><div style="font-size:60px">👻</div><h3 style="margin:4px 0">ليلة الرعب</h3>
      <p style="color:var(--muted)">النور هيقطع وأشباح هتدخل البيت 😱 معاكم كشافات، دوسوا على أي شبح قريب منكم عشان تصطادوه قبل ما يوصلكم. صيدوا ${Math.round(GHOSTS * .7)} شبح عشان تكسبوا!</p>
      <button class="btn primary" id="hrGo">لو قلبك جامد يلا 😈</button></div>`);
    $('hrGo').onclick = () => { $('modal').classList.add('hide'); net.set('horror', { t0: net.now(), seed: (Math.random() * 1e6) | 0, by: uid(), caught: {} }); };
  }
  function onHorror(v) {
    const was = !!hr; hr = v || null;
    if (hr && !was) startHorror();
    if (!hr && was) stopHorror();
  }
  function startHorror() {
    ghosts.forEach(g => scene.remove(g.obj)); ghosts = [];
    for (let i = 0; i < GHOSTS; i++) { const o = gGeo.clone(); o.visible = false; scene.add(o); o.traverse(m => { if (m.isMesh) m.userData.ghost = i; }); ghosts.push({ obj: o, plan: ghostPlan(hr.seed, i), i }); }
    scared = 0; caughtLocal = {};
    ctx.setDark(true); flash.intensity = 30; sfx('thunder'); setTimeout(() => sfx('boo'), 900);
    toast('👻 النور قطع… الأشباح جاية! دوس على أي شبح قريب منك', 4000);
  }
  function stopHorror() {
    ghosts.forEach(g => scene.remove(g.obj)); ghosts = [];
    ctx.setDark(false); flash.intensity = 0; bar.classList.add('hide');
  }
  function caughtCount() { return Object.keys(hr?.caught || {}).length + Object.keys(caughtLocal).filter(k => !(hr?.caught || {})[k]).length; }
  function tapGhost(obj) {
    const i = obj.userData.ghost; if (i == null || !hr) return false;
    const g = ghosts[i], me = ctx.me();
    if (!g || !g.obj.visible) return false;
    const d = Math.hypot(g.obj.position.x - me.pos.x, g.obj.position.z - me.pos.z);
    if (d > 7) { toast('الشبح بعيد 🔦 قرّب منه الأول'); return true; }
    caughtLocal[i] = 1; sfx('squash'); sfx('pop'); ctx.flyEmoji(me, '👻');
    net.update('horror/caught', { [i]: uid() });
    toast(['صدته! 🔦👻', 'هههه هرب منك… لأ صدته 😎', 'شبح كمان 💪'][i % 3], 1200);
    return true;
  }
  function horrorTick(dt, t) {
    if (!hr) return;
    const el = (net.now() - hr.t0) / 1000, me = ctx.me();
    const L = Math.max(0, HORROR_T - el), n = caughtCount(), need = Math.round(GHOSTS * .7);
    bar.classList.remove('hide'); bar.innerHTML = `👻 ${n}/${need} · ⏱️ ${Math.ceil(L)} · 💔 ${scared}`;
    // الكشاف
    if (me) {
      const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw);
      flash.position.set(me.pos.x, 1.4, me.pos.z); flash.target.position.set(me.pos.x + fx * 6, .3, me.pos.z + fz * 6);
      flash.intensity = 30 + Math.sin(t * 23) * (Math.random() < .02 ? 20 : 1);
    }
    ghosts.forEach(g => {
      const gp = g.plan, alive = el > gp.born && el < gp.born + gp.life && !(hr.caught || {})[g.i] && !caughtLocal[g.i];
      g.obj.visible = alive; if (!alive) return;
      const [x, z, yaw] = ghostPos(gp, el);
      g.obj.position.set(x, .2 + Math.sin(t * 2 + g.i) * .15, z); g.obj.rotation.y = yaw;
      if (!g.seen) { g.seen = 1; if (me && Math.hypot(x - me.pos.x, z - me.pos.z) < 12) sfx('boo'); }
      // لو وصلك
      if (me && Math.hypot(x - me.pos.x, z - me.pos.z) < .9 && !g.hit) { g.hit = 1; caughtLocal[g.i] = 1; jump(); }
    });
    if (L <= 0 && !horrorEnded[hr.t0]) {
      horrorEnded[hr.t0] = 1;
      const win = n >= need;
      if (win) { sfx('win'); ctx.reward({ coins: 80, xp: 60, love: 5 }); } else sfx('fail');
      ctx.modal(`<div style="text-align:center"><div style="font-size:60px">${win ? '🏆' : '😱'}</div><h3 style="margin:4px 0">${win ? 'نجيتوا من ليلة الرعب!' : 'الأشباح كسبت 👻'}</h3><p style="color:var(--muted)">صدتوا ${n} شبح · اتخضّيت ${scared} مرة</p>${win ? '<p style="font-weight:800">+80 ج لكل واحد</p>' : ''}</div>`);
      if (hr.by === uid() || net.offline) setTimeout(() => net.set('horror', null), 1500);
      else setTimeout(() => { if (hr) onHorror(null); }, 4000);
    }
  }
  function jump() {
    scared++; sfx('scream'); scare.classList.remove('hide'); scare.classList.remove('go'); void scare.offsetWidth; scare.classList.add('go');
    if (navigator.vibrate) try { navigator.vibrate([100, 50, 200]); } catch { }
    ctx.me().act('scared'); ctx.publish({ act: 'scared' });
    setTimeout(() => { scare.classList.add('hide'); ctx.me().act('idle'); ctx.publish({ act: null }); }, 1200);
  }

  function listen() { hsApi.listen(); net.on('horror', onHorror); }
  function update(dt, t) { hsApi.hsTick(dt); horrorTick(dt, t); }
  const ghostMeshes = () => { const a = []; ghosts.forEach(g => g.obj.visible && g.obj.traverse(m => m.isMesh && a.push(m))); return a; };
  return { listen, update, hsMenu: hsApi.hsMenu, hsTap: hsApi.hsTap, hs: hsApi, horrorMenu, tapGhost, ghostMeshes, get horror() { return !!hr; }, get busy() { return hsApi.busy || !!hr; } };
}
