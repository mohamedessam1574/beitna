// 🚗 المشوار بالعربية (نسخة 154، طلب محمد): بتركبوا وتربطوا الحزام، وبتسوقوا في شوارع حقيقية بإشارات وزحمة وناس، وبتركنوا وتنزلوا.
// اللي سايق موبايله بيبعت مكان العربية والزحمة، واللي جنبه بيشوف نفس المشوار من مكانه.
import * as THREE from 'three';
import { VLight } from './lights.js?v=228';
import { buildCar, CAR_K, carMats, trafficMats, trafficGeo, cabinGlow } from './car.js?v=228';
import { buildCity, VX, HZ, isMain, HW, LOTS, HOME, BUMPS, laneOff, inLot, signalAt, hasSignal, CURB, groundAt, RECTS, POSTS } from './city.js?v=228';
import { roadTex, paveTex } from './citytex.js?v=228';
import { createTraffic, nextNode, KN } from './traffic.js?v=228';
import { restHands } from './body.js?v=228';
import { screenTarget, screenMat } from './mirror.js?v=228';
import { floraTick } from './flora.js?v=228';
import { steerHTML, initSteer, steerStep } from './steer.js?v=228';
import { applyLook, powOf } from './garage.js?v=228';
import { initRain, wetRoad, streaks, muAt } from './rain.js?v=228';
import { initLook, lookBtn, lookStep } from './carcam.js?v=228';
import { carFx, newBox, shift, manual, rev } from './carfx.js?v=228';
import { parse, pack, worth, price, dent, dressCar, carLag, lagMat } from './cardmg.js?v=228';
import { newCar, stepCar, lockAt, touch, bump, springs, plant, WB, HL, ZF, ZR, TW } from './carphys.js?v=228';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const BOARD = 6.4;                  // ركوب وحزام وتشغيل
const I = { // أيقونات خطوط (من غير إيموجي)
  left: '<path d="M14 5l-8 7 8 7v-4h6v-6h-6z"/>', right: '<path d="M10 5l8 7-8 7v-4H4v-6h6z"/>', cam: '<path d="M3 7h4l2-2h6l2 2h4v12H3z"/><circle cx="12" cy="13" r="3.6"/>', light: '<path d="M10 6a6 6 0 100 12h2V6zM15 8h6M15 12h6M15 16h6"/>', radio: '<path d="M4 9h16v11H4zM6 9l10-5"/><circle cx="9" cy="14.5" r="2.6"/><path d="M14 13h4M14 16h4"/>', menu: '<path d="M5 7h14M5 12h14M5 17h14"/>',
  wheel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M3.6 11h6.3M14.1 11h6.3M12 14.2v6.2"/>', lr: '<path d="M8 6l-5 6 5 6M16 6l5 6-5 6"/>',
  back: '<path d="M12 21v-9M7.5 16.5L12 21l4.5-4.5M5.5 9a7 7 0 0113 0"/>',
  wipe: '<path d="M3 15.5C5.5 9.5 18.5 9.5 21 15.5M12 20L6.5 11.5"/><circle cx="12" cy="20" r="1"/>',
  hand: '<circle cx="12" cy="12" r="5.6"/><path d="M4.6 6a9.4 9.4 0 000 12M19.4 6a9.4 9.4 0 010 12M12 9.2v3.4M12 14.9v.1"/>',
  up: '<path d="M12 20V6M6 11l6-6 6 6"/>', tl: '<path d="M18 20v-7a3 3 0 00-3-3H6M10 5L5 10l5 5"/>', tr: '<path d="M6 20v-7a3 3 0 013-3h9M14 5l5 5-5 5"/>', park: '<path d="M8 20V5h5a4.5 4.5 0 010 9H8"/>', uturn: '<path d="M18 20V10a5 5 0 00-10 0v6M4 12l4 4 4-4"/>', fuel: '<path d="M5 20V5h8v15M4 20h10M7 8h4M13 11h2v6a2 2 0 004 0V9l-3-3"/>',
};
const ic = (n, s = 24) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;

/* ---------- خريطة الطريق: أقرب سكة للمكان ---------- */
const NODE = ax => ax === 'v' ? HZ : VX;
export function streetOf(x, z, yaw) { // انت في أنهي شارع وماشي ناحية فين
  const fx = Math.sin(yaw), fz = Math.cos(yaw), preferV = Math.abs(fz) > Math.abs(fx); let best = null;
  for (const [ax, L, q] of [['v', VX, x], ['h', HZ, z]]) L.forEach((c, i) => { const o = Math.abs(q - c), w = HW(isMain(ax, i)); if (o > w + 1.5) return; const s = o - (ax === 'v' ? preferV : !preferV) * 30; if (!best || s < best.s) best = { ax, i, s }; });
  if (!best) return null; best.d = best.ax === 'v' ? (fz >= 0 ? 1 : -1) : (fx >= 0 ? 1 : -1); best.a = best.ax === 'v' ? z : x; return best;
}
export function route(st, L) { // Dijkstra على التقاطعات
  const goalD = isMain(L.ax, L.i) ? (L.ax === 'v' ? -L.side : L.side) : 0, ga = (L.a + L.b) / 2, open = [{ ax: st.ax, i: st.i, d: st.d, a: st.a, c: 0, path: [] }], seen = new Map();
  while (open.length) {
    open.sort((p, q) => p.c - q.c); const n = open.shift(), nn = nextNode(n.ax, n.a, n.d);
    if (n.goal) return n; const key = n.ax + n.i + n.d + ':' + nn.k; if (seen.has(key)) continue; seen.set(key, 1);
    if (n.ax === L.ax && n.i === L.i && (!goalD || goalD === n.d)) { const q = n.d * (ga - n.a); if (q > -4 && (nn.k < 0 || q < nn.dist)) { open.push({ goal: 1, c: n.c + Math.max(0, q), path: [...n.path, { t: 'P', a: ga, ax: n.ax, i: n.i, d: n.d }] }); } }
    if (nn.k < 0) continue; const N = NODE(n.ax), at = N[nn.k], c = n.c + nn.dist, nx = nn.k + (n.ax === 'v' ? -n.d : n.d);
    if (nx >= 0 && nx < N.length) open.push({ ax: n.ax, i: n.i, d: n.d, a: at + n.d * .1, c, path: [...n.path, { t: 'S', ax: n.ax, i: n.i, d: n.d, a: at, k: nn.k }] });
    const ox = n.ax === 'v' ? 'h' : 'v', ON = NODE(ox); for (const nd of [1, -1]) { const e = n.i + (ox === 'v' ? -nd : nd); if (e < 0 || e >= ON.length) continue; const right = nd === (n.ax === 'v' ? -n.d : n.d); open.push({ ax: ox, i: nn.k, d: nd, a: ON[n.i] + nd * .1, c: c + 9, path: [...n.path, { t: right ? 'R' : 'L', ax: n.ax, i: n.i, d: n.d, a: at, k: nn.k }] }); }
  }
  return null;
}

export function initTrip(ctx) {
  const { scene, camera, controls, net, renderer } = ctx;
  const envC = {}; let city = null, car = null, traffic = null, st = null, hud = null, envT = null, spot = null, mirrorRT = null, mcam = null, belts = [], fx = null, wx = null, man = 0; try { man = +localStorage.getItem('beitna_gear') || 0; } catch { }
  const keys = {}; addEventListener('keydown', e => { if (e.target.tagName !== 'INPUT') keys[e.code] = true; }); addEventListener('keyup', e => { keys[e.code] = false; });
  const _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), look = V(), lookT = V();

  /* انعكاس الشارع على الدهان والإزاز */
  function env(night) {
    if (envC[+!!night]) return envC[+!!night];   // مرة للنهار ومرة لليل، مش كل مشوار من الأول
    const s = new THREE.Scene(), c = document.createElement('canvas'); c.width = 32; c.height = 256; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256);
    (night ? [[0, '#0a0c12'], [.40, '#1a1a1e'], [.5, '#5a4630'], [.505, '#4a3f33'], [1, '#2b2824']] : [[0, '#3f7fc9'], [.40, '#cfe3f3'], [.5, '#eef3f5'], [.505, '#a39e94'], [1, '#6f6b63']]).forEach(([a, b]) => q.addColorStop(a, b)); g.fillStyle = q; g.fillRect(0, 0, 32, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide })));
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, h = 8 + ((i * 7) % 5) * 4; const m = new THREE.Mesh(new THREE.BoxGeometry(9, h, 5), new THREE.MeshBasicMaterial({ color: night ? ['#1c1712', '#4a3820', '#14110e', '#6b4d26'][i % 4] : ['#b79f80', '#cbb899', '#a18a6d', '#d6cab2'][i % 4] })); m.position.set(Math.sin(a) * 34, h / 2 - 1, Math.cos(a) * 34); m.lookAt(0, h / 2, 0); s.add(m); }
    const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, .01); pm.dispose(); t.dispose(); s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); return (envC[+!!night] = rt.texture);
  }
  function setEnv(night) {
    try { envT = env(night); } catch { return; } const k = night ? .95 : 1; cabinGlow(night ? .13 : .2); lagC.forEach((c, m) => { if (c.emissiveMap !== m.emissiveMap) c.needsUpdate = true; c.emissive.copy(m.emissive); c.emissiveMap = m.emissiveMap; c.emissiveIntensity = m.emissiveIntensity; });
    const S = new Set([...Object.values(carMats()).filter(m => m && m.isMaterial), trafficMats().m, trafficMats().glass, car.paint]); car.root.traverse(o => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial) S.add(o.material); });
    S.forEach(m => { if (!m.isMeshStandardMaterial) return; m.userData.ownEnv = 1; if (m.userData.e0 === undefined) m.userData.e0 = m.envMapIntensity; m.envMap = envT; m.envMapIntensity = m.userData.e0 * k; m.needsUpdate = true; });
  }
  let lagP = null; const lagC = new Map();   // نسخ خامات العربية اللي بتمشي (ضلها ثابت عليها)
  function build() {
    city = buildCity(scene, ctx); traffic = createTraffic({ scene, loadGLB: ctx.loadGLB, light: ctx.isMobile });
    car = buildCar({ color: ctx.color || '#8f1d22' }); car.root.visible = false; scene.add(car.root); car.kit = dressCar(car); { const sh = new Set(Object.values(carMats())); lagC.clear(); car.root.traverse(o => { const m = o.isMesh && o.material; if (!m || !m.isMeshStandardMaterial || m === car.paint || m.transparent) return; if (sh.has(m)) { let c = lagC.get(m); if (!c) lagC.set(m, c = m.clone()); o.material = c; } lagMat(o.material); }); } fx = carFx(scene);
    wetRoad(city.mats.road); wx = initRain(scene, { light: ctx.isMobile }); wx.lamp = streaks(city.lampsAt, 7.2, '#ffc27a'); wx.sig = streaks(city.sigsAt, 5, city.sigC, .62); city.g.add(wx.lamp, wx.sig); wx.col = [city.mP, city.mats.mC, city.mkM].map(m => [m, m.color.clone()]);
    spot = ctx.spot(new VLight('#fff0d0', 0, 46, .62, .55, 1.3)); spot.position.set(0, .8, 2.9); spot.target.position.set(0, 0, 17); car.root.add(spot, spot.target);
    { // ضل تحت العربية على طول، عشان متبانش عايمة
      const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), d = g.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const a = Math.min(1, Math.max(0, Math.min(x, 63 - x) / 15)), b = Math.min(1, Math.max(0, Math.min(y, 127 - y) / 17)); d.data[(y * 64 + x) * 4 + 3] = 205 * sm(a) * sm(b); } g.putImageData(d, 0, 0);
      const m = car.under = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.order = 'YXZ'; m.renderOrder = 2; m.visible = false; scene.add(m); }
    // العلامة الأرضية: الركنة الفاضية
    const m = new THREE.MeshBasicMaterial({ color: '#3fd07f', transparent: true, opacity: .32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }); car.bay = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.4).rotateX(-Math.PI / 2), m); car.bay.visible = false; scene.add(car.bay);
    mirrorRT = screenTarget(320, 76, { samples: 0 }); mcam = new THREE.PerspectiveCamera(17, 320 / 76, .4, 120);
    car.mirror.geometry = car.mirror.geometry.clone(); { const u = car.mirror.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); }
  }

  /* ---------- القعدة جوه العربية ---------- */
  const TR = () => car.P.top || (car.P.top = Math.max(...car.P.rail.map(q => q[1])));
  const local = (x, y, z, o = V()) => car.body.localToWorld(o.set(x, y, z));   // بمقاس العربية الحقيقي
  const bone = (c, n) => { if (c._tbM !== c.model) { c._tbM = c.model; c._tb = {}; } return c._tb[n] !== undefined ? c._tb[n] : (c._tb[n] = c.model.getObjectByName('Bip01_' + n) || null); };
  function turnW(b, q) { b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_q2); b.quaternion.premultiply(_q.copy(_q2).invert().multiply(q).multiply(_q2)); b.updateMatrixWorld(true); }
  // الأماكن: السواق، اللي جنبه، وتلاتة على الكنبة اللي ورا (نسخة 179، لبيت الصحاب)
  const ROLE = ['d', 'p', 'r0', 'r1', 'r2'], REAR = r => r[0] === 'r', SG = r => r === 'd' || r === 'r0' ? 1 : r === 'r2' ? 0 : -1, _sr = {};
  const SP = r => { const S = car.seat; if (!REAR(r)) return S; const o = _sr[r] ||= {}; o.x = .425; o.y = S.y - .015; o.z = (car.P.deck === false ? -.98 : -.90) - .05; return o; };
  const myRole = () => { const i = ctx.seatChars().indexOf(ctx.me()); return i < 0 ? (st.driver ? 'd' : 'p') : ROLE[i]; };
  function seated(c, role, dt, t) {
    if (!c || !c.model) return; const sg = SG(role), S = SP(role), rr = REAR(role), yaw = st.yaw; c._st = (c._tm === c.model ? c._st || 0 : 0) + dt; c._tm = c.model;
    if (c.mode !== 'sit' || !c.pose) { c.path = []; c.mode = 'sit'; c.pose = { kind: 'sit', backX: 0, backZ: 0 }; }
    c._ease = null; c.targetYaw = c.yaw = yaw; c.seat = { floor: -9, noLap: 0 }; c.root.visible = true; if (c.blob) c.blob.visible = false;
    const F = c._fit = lerp(c._fit || 0, fits.get(c.model) || 0, Math.min(1, dt * 2.5)); local(sg * S.x, S.y - .015 - Math.min(F, .085), S.z - .06, c.root.position); c.root.rotation.set(car.root.rotation.x, yaw, car.root.rotation.z, 'YXZ');
    if (!c.rb) return; c.body.position.set(0, -.49, 0); c.body.rotation.set(0, 0, 0); c.root.updateMatrixWorld(true);
    const f = _a.set(Math.sin(yaw), 0, Math.cos(yaw)).clone(), l = V(Math.cos(yaw), 0, -Math.sin(yaw)), up = V(0, 1, 0);
    const p = bone(c, 'Spine'); if (p) { c.lean('Bip01_Spine', f, -.17 - Math.max(0, F - .085) * 2.6); c.root.updateMatrixWorld(true); }
    // هزة الجسم مع الفرامل واللفّات
    c.lean('Bip01_Spine1', f, -.05 - clamp(st.acc * .012, -.07, .05)); c.lean('Bip01_Neck', f, .16);
    const hd = bone(c, 'Head'); if (hd) { const want = role === 'd' ? clamp(st.wheel * .35, -.4, .4) + (st.lookBack ? -.9 * 0 : 0) : (Math.sin(t * .23) > .55 ? .55 : Math.sin(t * .17) < -.6 ? -.6 : clamp(st.wheel * .2, -.2, .2)); c._hy = lerp(c._hy || 0, want, Math.min(1, dt * 3)); turnW(hd, new THREE.Quaternion().setFromAxisAngle(up, c._hy)); if (c.g === 'f') turnW(hd, new THREE.Quaternion().setFromAxisAngle(l, -.17)); }
    c.root.updateMatrixWorld(true);
    // الرجلين: الدواسات للسواق، ومفرودة للي جنبه
    for (const s of ['L', 'R']) { const k = s === 'L' ? 1 : -1, H = bone(c, `${s}_Thigh`).getWorldPosition(V()); let x = sg * S.x + k * .11, y = car.P.clr + .165, z = .70; if (role === 'd' && s === 'R') { const br = st.brk ? 1 : 0; x = S.x + lerp(-.115, .0, st._ft = lerp(st._ft || 0, br, Math.min(1, dt * 12))) - .02; y += .02; z = .73 + (st.gas || st.brk ? .025 : 0); } else if (rr) z = -.43 + k * .015; else if (role !== 'd') z = .66 + k * .03; const T = local(x, y, z).clone(); c.legIK(s, T, V().copy(up).addScaledVector(f, .35).addScaledVector(l, k * .12).normalize()); const ft = bone(c, `${s}_Foot`), toe = bone(c, `${s}_Toe0`); if (ft && toe) { const d = toe.getWorldPosition(V()).sub(ft.getWorldPosition(V())).normalize(), w = f.clone().addScaledVector(up, role === 'd' && s === 'R' ? .30 : .05).addScaledVector(l, k * .12).normalize(); turnW(ft, new THREE.Quaternion().setFromUnitVectors(d, w)); } }
    c.root.updateMatrixWorld(true);
    if (role === 'd') { // الإيدين على الدركسيون وبتلف معاه
      const R = car.wheelR, a = st.wheelA; for (const s of ['L', 'R']) { const k = s === 'L' ? 1 : -1, base = k * 1.22; let q = base - (((a + .95) % 1.9 + 1.9) % 1.9 - .95); c['_ha' + s] = c['_ha' + s] === undefined ? q : lerp(c['_ha' + s], q, Math.min(1, dt * 14)); q = c['_ha' + s]; const P = car.col.localToWorld(V(Math.sin(q) * R, Math.cos(q) * R, -.004)), C = car.col.localToWorld(V(0, 0, 0)), inw = C.clone().sub(P).normalize(), tan = V().crossVectors(inw, f).normalize(); if (tan.y < 0) tan.negate(); c.grab(s, P, f.clone().multiplyScalar(.75).addScaledVector(tan, .7), inw, l.clone().multiplyScalar(k * .55).addScaledVector(up, -1), .92); }
    } else restHands(c, { noLap: 0 }, dt);
  }
  // الطويل بينزّل الكرسي شوية ويفرد ضهره، عشان راسه متخبطش في السقف
  const fits = new Map();
  function fit(c) { if (!c || !c.model || fits.has(c.model) || !(c._st > 1.2)) return; fits.set(c.model, 0); let m = -9; c.root.updateMatrixWorld(true); const v = V(); c.model.traverse(o => { if (!o.isSkinnedMesh || !o.visible || !/_(head|opacity)$/.test(o.material.name || '')) return; o.skeleton.update(); for (let i = 0; i < o.geometry.attributes.position.count; i += 2) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); car.body.worldToLocal(v); if (v.y > m) m = v.y; } }); if (m > 0) { fits.set(c.model, Math.max(0, m - (TR() - .055))); window.__fit = [m, TR()]; } }
  // الحزام: شريط من القايم للكتف للحزام
  // بنقرا شكل الجسم الحقيقي مرة واحدة، والشريط بيتشد عليه زي الحزام بالظبط (مبيغرزش ومبيطيرش)
  function torso(c) {
    const out = []; c.root.updateMatrixWorld(true); const v = V(); c.model.traverse(o => { if (!o.isSkinnedMesh || !o.visible || /_(head|opacity)$/.test(o.material.name || '')) return; o.skeleton.update(); const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bn = o.skeleton.bones.map(q => /Arm|arm|Hand|Finger|Head|Thigh|Calf|Foot|Toe/.test(q.name) && !/UpperArm/.test(q.name)); for (let i = 0; i < g.attributes.position.count; i++) { let m = 0, mw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > mw) { mw = w; m = si.getComponent(i, k); } } if (bn[m]) continue; o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); car.body.worldToLocal(v); out.push(v.x, v.y, v.z); } }); return out;
  }
  function ribbon(P, A, B, z0, w, n = 26) { // من A لـ B، وقدّام الجسم على طول. الإحداثيات بتاعة العربية (z لقدام)
    const H = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(A.x, B.x, u), y = lerp(A.y, B.y, u); let z = -9; for (let k = 0; k < P.length; k += 3) if (Math.abs(P[k] - x) < .034 && Math.abs(P[k + 1] - y) < .03 && P[k + 2] > z) z = P[k + 2]; H.push({ x, y, z: i === 0 ? A.z : i === n ? B.z : z < -5 ? null : z + .010 }); }
    const S = H.filter(h => h.z !== null), hull = []; S.forEach((p, i) => { p.s = H.indexOf(p) / n; while (hull.length > 1) { const a = hull[hull.length - 2], b = hull[hull.length - 1]; if ((b.z - a.z) * (p.s - a.s) <= (p.z - a.z) * (b.s - a.s)) hull.pop(); else break; } hull.push(p); });
    const pos = [], ix = [], ax = V(B.x - A.x, B.y - A.y, 0).normalize(), sd = V(-ax.y, ax.x, 0).multiplyScalar(w); let j = 0; for (let i = 0; i <= n; i++) { const s = i / n; while (j < hull.length - 2 && hull[j + 1].s < s) j++; const a = hull[j], b = hull[j + 1] || a, k = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0, z = lerp(a.z, b.z, clamp(k, 0, 1)), x = H[i].x, y = H[i].y; pos.push(x - sd.x, y - sd.y, z, x + sd.x, y + sd.y, z); if (i) { const q = i * 2; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
    return { pos, ix };
  }
  function beltFor(c, role) {
    const sg = SG(role) || 1, S = SP(role), rr = REAR(role), mid = role === 'r2'; if (!c || !c.rb) return null; const P = torso(c); if (P.length < 300) return null;
    const sh = car.body.worldToLocal(bone(c, sg > 0 ? 'L_Clavicle' : 'R_Clavicle').getWorldPosition(V())), ar = car.body.worldToLocal(bone(c, sg > 0 ? 'L_UpperArm' : 'R_UpperArm').getWorldPosition(V())), pv = car.body.worldToLocal(bone(c, 'Pelvis').getWorldPosition(V()));
    const top = sh.lerp(ar, .5); let ty = -9; for (let k = 0; k < P.length; k += 3) if (Math.abs(P[k] - top.x) < .03 && Math.abs(P[k + 2] - top.z) < .05 && P[k + 1] > ty) ty = P[k + 1]; top.y = (ty > 0 ? ty : top.y + .05) + .008; top.z += .02;
    const buckle = V(pv.x - sg * .185, pv.y - .035, pv.z + .03), outer = V(pv.x + sg * .185, pv.y - .035, pv.z + .03), g = new THREE.BufferGeometry(), pos = [], ix = [], put = r => { const b = pos.length / 3; pos.push(...r.pos); r.ix.forEach(i => ix.push(i + b)); };
    if (!mid) put(ribbon(P, top, buckle, 0, .022)); const lap = ribbon(P, V(outer.x, pv.y + .075, outer.z), V(buckle.x, pv.y + .075, buckle.z), 0, .022, 16); put(lap);
    if (!mid) { const an = V(sg * .585, TR() - (rr ? .20 : .17), rr ? -1.16 : -.34), b = pos.length / 3, d = V(0, .0, 1), w = .022; pos.push(an.x, an.y - w, an.z, an.x, an.y + w, an.z, pos[0], pos[1], pos[2], pos[3], pos[4], pos[5]); ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, carMats().belt); m.receiveShadow = true; car.body.add(m); return m;
  }
  const dropBelts = () => { belts.forEach(b => { b.parent && b.parent.remove(b); b.geometry.dispose(); }); belts = []; };
  // الركوب: واقف جنب الباب، بيفتحه، يقعد، ويقفله
  function boarding(c, role, el, dt) {
    if (!c) return; if (role === 'r2') { seated(c, role, dt, st.t); fit(c); return; }   // اللي في النص راكب من الأول
    const sg = SG(role), rr = REAR(role), dz = rr ? -.95 : 0, yaw = st.yaw, f = V(Math.sin(yaw), 0, Math.cos(yaw)), l = V(Math.cos(yaw), 0, -Math.sin(yaw)), base = car.root.position, S = SP(role), id = (rr ? 'r' : 'f') + (sg > 0 ? 'l' : 'r'), y0 = sg < 0 && !st.rental ? CURB : 0;
    c.root.visible = true; const P = base.clone().addScaledVector(l, sg * 1.62).addScaledVector(f, -.62 + dz);
    if (el < 1.75) { // جاي على الباب
      const k = sm(el / 1.0), from = base.clone().addScaledVector(l, sg * 2.7).addScaledVector(f, -1.9 + dz * 1.6); if (c.pose) c.clearPose(); c._ease = null; c.path = []; const p = from.lerp(P, k); c.mode = k < 1 ? 'walk' : 'idle'; if (c.mode === 'walk') c.path = []; c.root.position.set(p.x, y0, p.z); const to = Math.atan2(-l.x * sg * .7 + f.x * .7, -l.z * sg * .7 + f.z * .7); c.targetYaw = to; if (el < .15) c.yaw = to;
      if (el > .85 && c.rb) { const zd = car.P.doors[rr ? 2 : 1] ?? car.P.doors[1], h = car.B.belt(zd) - .10, H = car.doors[id], hp = H.g.localToWorld(V(sg * (car.B.X(-.1, .8) + .03) - H.off.x, h, zd + .16 - H.off.z)); c.root.updateMatrixWorld(true); const w = sm((el - .85) / .3), r = sg > 0 ? 'R' : 'L', hb = bone(c, `${r}_Hand`); if (hb) c.grab(r, hb.getWorldPosition(V()).lerp(hp, w), l.clone().multiplyScalar(-sg), f.clone(), l.clone().multiplyScalar(sg * .4).add(V(0, -1, 0)), .6); }
      if (el > 1.1) car.door(id, 1); return;
    }
    if (el < 3.15) { // بينزل على الكرسي
      if (!c.pose) { c.root.position.set(P.x, y0, P.z); const s = local(sg * S.x, S.y - .015, S.z - .06).clone(); c.setPose('sit', { px: s.x, py: s.y, pz: s.z, ry: yaw }); c.seat = { floor: car.P.clr * CAR_K + .09 }; c.targetYaw = yaw; if (c._ease) c._ease.dur = 1.25; } c.root.rotation.y = c.yaw = yaw; return;
    }
    if (el > 2.95 && el < 3.3) car.door(id, 0);
    seated(c, role, dt, st.t); fit(c);
    // الحزام: الإيد بتاخده من الجنب للنص
    if (c.rb && el > 4.0 && el < 5.1) { const u = sm((el - 4.0) / .9), r = sg > 0 ? 'R' : 'L', A = local(sg * .56, S.y + .52, -.20).clone(), Bk = local(sg * .13, S.y + .10, .02).clone(), pt = A.lerp(Bk, u).addScaledVector(f, .22 * Math.sin(Math.PI * u) + .06); c.grab(r, pt, l.clone().multiplyScalar(sg * (1 - 2 * u) * .6).addScaledVector(f, .3), l.clone().multiplyScalar(-sg), l.clone().multiplyScalar(-sg * .6).add(V(0, -1, 0)), .8); }
  }

  /* ---------- الشاشات جوه ---------- */
  function gauges(t) {
    const G = car.gauge, g = G.g, k = Math.round(Math.abs(st.v) * 3.6), rp = clamp(st.box.rpm / 8000, .08, .95), bl = Math.floor(t * 2.8) % 2, key = [k, Math.round(rp * 30), Math.round(st.fuel), st.ind * bl, st.gear + st.box.n, st.lights, st.belt].join(); if (key === G.key) return; G.key = key;
    g.fillStyle = '#0a0d12'; g.fillRect(0, 0, 512, 200); const dial = (x, v, n, lab, big) => { g.lineWidth = 3; g.strokeStyle = '#2c3a4a'; g.beginPath(); g.arc(x, 112, 78, 2.4, 7.02); g.stroke(); for (let i = 0; i <= n; i++) { const a = 2.4 + i / n * 4.62; g.strokeStyle = '#cfe0ee'; g.lineWidth = i % 2 ? 2 : 4; g.beginPath(); g.moveTo(x + Math.cos(a) * 78, 112 + Math.sin(a) * 78); g.lineTo(x + Math.cos(a) * (i % 2 ? 70 : 64), 112 + Math.sin(a) * (i % 2 ? 70 : 64)); g.stroke(); } const a = 2.4 + clamp(v, 0, 1) * 4.62; g.strokeStyle = '#ff4b36'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 112); g.lineTo(x + Math.cos(a) * 66, 112 + Math.sin(a) * 66); g.stroke(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = '700 34px Arial'; g.fillText(big, x, 166); g.fillStyle = '#8fa6b8'; g.font = '600 15px Cairo,Arial'; g.fillText(lab, x, 186); };
    dial(98, k / 160, 16, 'كم/س', k); dial(414, rp, 8, 'لفة', (st.box.rpm / 1000).toFixed(1)); g.fillStyle = '#ffffff'; g.font = '800 44px Arial'; g.textAlign = 'center'; g.fillText(st.gear === 'D' ? 'D' + st.box.n : st.gear, 256, 96);
    g.fillStyle = '#26313d'; g.fillRect(206, 122, 100, 12); g.fillStyle = st.fuel < 15 ? '#ff4b36' : '#54c98a'; g.fillRect(206, 122, clamp(st.fuel, 0, 100), 12); g.fillStyle = '#8fa6b8'; g.font = '600 15px Cairo,Arial'; g.fillText('بنزين', 256, 152);
    const ar = (x, d, on) => { g.fillStyle = on ? '#3fe07a' : '#1d2730'; g.beginPath(); g.moveTo(x, 34); g.lineTo(x + d * 24, 18); g.lineTo(x + d * 24, 50); g.fill(); }; ar(200, 1, st.ind === 1 && bl); ar(312, -1, st.ind === 2 && bl); if (!st.belt) { g.fillStyle = '#ff4b36'; g.fillText('الحزام', 256, 182); } else if (st.lights) { g.fillStyle = '#5fb0ff'; g.fillText('النور', 256, 182); } G.t.needsUpdate = true;
  }
  const RADIO = [null, ['نغم إف إم', 'radio_calm', '93.4'], ['طرب شعبي', 'radio_shaabi', '98.8'], ['ليل هادي', 'radio_love', '102.6']];
  function map(t) { // خريطة على شاشة التابلوه
    const S = car.screen, g = S.g; if (t - (st.mapT || 0) < .33) return; st.mapT = t; const z = 1.5, X = x => 256 - (x - st.x) * z, Y = y => 170 - (y - st.z) * z; g.save(); g.fillStyle = '#e9e4d6'; g.fillRect(0, 0, 512, 300); g.translate(256, 170); g.rotate(st.yaw); g.translate(-256, -170);
    g.fillStyle = '#9fcbe0'; g.fillRect(X(400), Y(HZ[3] - 29), 1200, 400); g.lineCap = 'round'; const ln = (a, b, c, d, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(X(a), Y(b)); g.lineTo(X(c), Y(d)); g.stroke(); }; for (const p of ['#c9c0aa', '#ffffff']) { VX.forEach((x, i) => ln(x, HZ[0], x, HZ[3], (isMain('v', i) ? 24 : 16) + (p[1] === 'c' ? 5 : 0), p)); HZ.forEach((y, i) => ln(VX[0], y, VX[2], y, (isMain('h', i) ? 24 : 16) + (p[1] === 'c' ? 5 : 0), p)); }
    if (st.nav) { g.strokeStyle = '#2f7de0'; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X(st.x), Y(st.z)); for (const p of st.nav.path) { const x = p.ax === 'v' ? VX[p.i] : p.a, y = p.ax === 'v' ? p.a : HZ[p.i]; g.lineTo(X(x), Y(y)); } g.stroke(); } const L = LOTS[st.dest]; if (L) { g.fillStyle = '#d9412e'; g.beginPath(); g.arc(X(L.gate.x), Y(L.gate.z), 11, 0, 7); g.fill(); } { const f = LOTS.gas.gate; g.fillStyle = '#1f7a4a'; g.fillRect(X(f.x) - 7, Y(f.z) - 7, 14, 14); } g.restore();
    g.fillStyle = '#1f6fe0'; g.beginPath(); g.moveTo(256, 150); g.lineTo(272, 188); g.lineTo(256, 180); g.lineTo(240, 188); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
    g.fillStyle = 'rgba(16,22,30,.88)'; g.fillRect(0, 0, 512, 46); g.fillStyle = '#fff'; g.font = '700 25px Cairo,Arial'; g.textBaseline = 'middle'; g.textAlign = 'right'; g.fillText(st.navTxt || '', 498, 24); g.textAlign = 'left'; const r = RADIO[st.radio]; g.fillStyle = '#9fc4e8'; g.font = '600 20px Cairo,Arial'; g.fillText(r ? r[0] + ' ' + r[2] : 'الراديو مقفول', 14, 24); g.textBaseline = 'alphabetic'; S.t.needsUpdate = true;
  }

  /* ---------- أزرار السواقة ---------- */
  function showHud() {
    hud = document.createElement('div'); hud.className = 'tr' + (st.driver ? '' : ' pas');
    hud.innerHTML = `<div class="tr-look"></div>${st.driver ? steerHTML() : ''}<div class="tr-nav"><span class="tr-ni">${ic('up', 30)}</span><div><b class="tr-nt">…</b><small class="tr-ns"></small></div></div>
      <button class="tr-b tr-menu" data-menu aria-label="القايمة">${ic('menu')}</button>
      <div class="tr-side"><button class="tr-b" data-cam aria-label="الكاميرا">${ic('cam')}</button><button class="tr-b" data-back aria-label="بص وراك">${ic('back')}</button><button class="tr-b" data-radio aria-label="الراديو">${ic('radio')}</button>${st.driver ? `<button class="tr-b" data-light aria-label="النور">${ic('light')}</button><button class="tr-b hide" data-wipe aria-label="المسّاحات">${ic('wipe')}</button><button class="tr-b tr-sm" data-steer aria-label="طريقة الدركسيون"></button>` : ''}</div>
      <div class="tr-spd"><b>0</b><small>كم/س</small><i class="tr-fuel"><i></i></i></div>
      ${st.driver ? `<div class="tr-ind"><button class="tr-b" data-ind="1" aria-label="إشارة شمال">${ic('left')}</button><button class="tr-b" data-ind="2" aria-label="إشارة يمين">${ic('right')}</button></div>
      <button class="tr-gear" data-gear><i data-g="P">P</i><i data-g="R">R</i><i data-g="D">D</i></button><button class="tr-b tr-hb" data-p="hnd" aria-label="فرامل إيد">${ic('hand', 27)}</button><div class="tr-pdl${man ? '' : ' hide'}"><button class="tr-b" data-sh="-1" aria-label="غيار أقل">−</button><button class="tr-b" data-sh="1" aria-label="غيار أعلى">+</button></div>
      <div class="tr-ped"><button data-p="brk" aria-label="فرامل"><i></i><span>فرامل</span></button><button data-p="gas" aria-label="بنزين"><i></i><span>بنزين</span></button></div>` : `<div class="tr-pas">قاعد جنب السواق</div>`}
      <div class="tr-msg hide"></div><button class="tr-act hide"></button>`;
    document.body.appendChild(hud); const $ = s => hud.querySelector(s);
    $('[data-cam]').onclick = () => { st.cam = (st.cam + 1) % 4; ctx.sfx('click'); st.camJ = 1; st.ly = st.lp = 0; msg(['من ورا العربية', 'من عينك جوه', 'انتو الاتنين', 'من بعيد'][st.cam], 1100); };
    $('[data-radio]').onclick = () => { const r = (st.radio + 1) % RADIO.length; ctx.sfx('switch'); setRadio(r); net.set(RP + '/radio', r); };
    $('[data-menu]').onclick = menu; const L = $('[data-light]'); if (L) L.onclick = () => { st.lights = st.lights ? 0 : 1; ctx.sfx('switch'); }; const W = $('[data-wipe]'); if (W) W.onclick = () => { st.wOff = st.wOff ? 0 : 1; ctx.sfx('switch'); };
    initLook($('.tr-look'), () => st); lookBtn($('[data-back]'), () => st);
    if (!st.driver) return;
    hud.querySelectorAll('[data-ind]').forEach(b => { b.onclick = () => { const k = +b.dataset.ind; st.ind = st.ind === k ? 0 : k; st.indT = 0; ctx.sfx('switch', { vol: .6 }); }; });
    $('[data-gear]').onclick = () => { if (Math.abs(st.v) > 1.2) { msg('اقف الأول', 900); return; } st.gear = st.gear === 'D' ? 'R' : 'D'; ctx.sfx('switch'); };
    hud.querySelectorAll('[data-p]').forEach(b => { const k = b.dataset.p, on = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } st && (st.in[k] = 1); b.classList.add('on'); }, off = () => { st && (st.in[k] = 0); b.classList.remove('on'); }; b.addEventListener('pointerdown', on); for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(e, off); });
    hud.querySelectorAll('[data-sh]').forEach(b => { b.onclick = () => { const r = manual(st.box, +b.dataset.sh, st.v); if (r < 0) msg('السرعة عالية على الغيار ده', 1300, 'bad'); }; });
    hud.sw = initSteer(hud, () => st, { horn }); const sb = $('[data-steer]'), si = () => { sb.innerHTML = ic(hud.sw.mode ? 'wheel' : 'lr'); }; si(); sb.onclick = () => { const m = hud.sw.toggle(); si(); ctx.sfx('switch'); msg(m ? 'بقى زراير يمين وشمال' : 'بقى دركسيون بالصباع', 1500); };
  }
  let msgT = 0; function msg(t, ms = 2200, kind = '') { if (!hud) return; const m = hud.querySelector('.tr-msg'); m.textContent = t; m.className = 'tr-msg ' + kind; clearTimeout(msgT); msgT = setTimeout(() => m.classList.add('hide'), ms); }
  function act(label, fn) { if (!hud) return; const b = hud.querySelector('.tr-act'); if (!label) { b.classList.add('hide'); b.onclick = null; b._l = null; return; } if (b._l === label) return; b._l = label; b.textContent = label; b.classList.remove('hide'); b.onclick = () => { act(null); fn(); }; }
  function menu() {
    const d = document.createElement('div'); d.className = 'vs'; d.innerHTML = `<div class="vs-card"><h3>المشوار</h3><button class="btn primary" data-a="go">كمّل السواقة</button>${st.driver && !st.rental && worth(st.dmg) > .04 ? `<button class="btn" data-a="fix">${st.via ? 'كمّل للمشوار من غير الورشة' : 'نعدّي على الورشة (' + price(st.dmg) + ' ج)'}</button>` : ''}${st.driver ? `<button class="btn" data-a="man">${man ? 'رجّع الغيار أوتوماتيك' : 'غيار يدوي'}</button>` : ''}${st.driver ? `<button class="btn" data-a="wx">الجو: ${['زي برّه', 'صحو', 'مطر', 'عاصفة'][st.wx || 0]}</button>` : ''}${st.driver ? '<button class="btn" data-a="skip">وصّلنا على طول</button>' : ''}<button class="btn" data-a="home">ارجع البيت</button></div>`; document.body.appendChild(d); st.in = {};
    d.onclick = e => { const a = e.target.dataset.a; if (!a) return; if (a === 'wx' && st) { st.wx = ((st.wx || 0) + 1) % 4; e.target.textContent = 'الجو: ' + ['زي برّه', 'صحو', 'مطر', 'عاصفة'][st.wx]; return; } d.remove(); if (!st) return; if (a === 'skip') { st.skipped = 1; finish(); } if (a === 'home') quit(); if (a === 'man') { man = 1 - man; try { localStorage.setItem('beitna_gear', man); } catch { } hud.querySelector('.tr-pdl').classList.toggle('hide', !man); msg(man ? 'الغيار بقى يدوي: زوّد وقلّل بالزرارين' : 'الغيار بقى أوتوماتيك', 2400); } if (a === 'fix') { st.via = st.via ? 0 : 1; st.navT = 0; } };
  }
  function horn() { ctx.sfx('horn', { vol: .8 }); net.set(RP + '/honk', Math.random()); st.honk = 1; }
  function setRadio(r) { if (!st) return; st.radio = r; if (st.radioKey) ctx.loopOff(st.radioKey, .3); st.radioKey = null; const R = RADIO[r]; if (R) { st.radioKey = 'car_radio'; ctx.loopOn('car_radio', R[1], { vol: st.cam === 1 || st.cam === 2 ? .8 : .55 }); msg(R[0] + ' ' + R[2], 1300); } else msg('الراديو اتقفل', 900); }

  /* ---------- البداية ---------- */
  let un = [];
  let RP = 'ride';   // عربية تانية ماشية وراهم (بيت الصحاب: السادس) بتكتب في مكان لوحدها
  function start({ dest, name, driver, seed, t0, fuel, rental, color, rp, look: gar }) {
    RP = rp || 'ride';
    if (!city) build(); if (gar) applyLook(car, gar); else { applyLook(car, null); if (color) car.setColor(color); }
    city.g.visible = true; car.root.visible = true; car.bay.visible = false; ctx.showCityEnv && ctx.showCityEnv(true);
    st = { dest, name, driver, seed, t0, rental, x: HOME.x, z: HOME.z, yaw: HOME.yaw, v: 0, wheel: 0, wheelA: 0, steer: 0, in: {}, acc: 0, lat: 0, gear: 'P', ind: 0, lights: ctx.isNight() ? 1 : 0, fuel: fuel ?? 100, radio: 0, belt: 0, cam: 0, crashes: 0, viol: [], phase: 'board', pub: 0, tpub: 0, el: 0, t: 0, bob: 0, bobV: 0, pit: 0, pitV: 0, rol: 0, rolV: 0, snaps: [], H: [0, 0, 0, 0], box: newBox(), camJ: 1, litSeen: {}, parkT: 0, pow: powOf(gar), rn: ctx.rain ? ctx.rain() : 0, rn0: ctx.rain ? ctx.rain() : 0 };
    ctx.dry && ctx.dry(); wx.reset(st.rn);
    Object.values(car.doors).forEach(d => { d.k = d.to = 0; d.g.rotation.y = 0; }); dropBelts(); setEnv(ctx.isNight()); city.night(ctx.isNight()); traffic.setNight(ctx.isNight());
    ctx.seatChars().forEach(c => { if (c) c._st = c._fit = 0; }); traffic.begin({ seed, host: driver, x: st.x, z: st.z }); controls.enabled = false; showHud(); if (hud) hud.classList.add('wait'); pose();
    ctx.hemi.groundColor0 ||= ctx.hemi.groundColor.clone(); st.sun0 = { l: ctx.sun.shadow.camera.right, far: ctx.sun.shadow.camera.far }; Object.assign(ctx.sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, far: 130 }); ctx.sun.shadow.camera.updateProjectionMatrix();
    // خبطات العربية: عربيتكم متسجلة في البيت وبتفضل عليها، والمستأجرة للمشوار ده بس
    st.dp = rental ? RP + '/dmg' : 'car/dmg'; st.dmg = parse(''); car.kit.set(st.dmg); un.push(net.on(st.dp, v => { if (!st || (st.driver && st.dl)) return; st.dl = 1; st.dmg = parse(v); if (!(st.fix > 0)) car.kit.set(st.dmg); }));
    if (!driver) un.push(net.on(RP, v => { if (!v || !st || v.t0 !== t0) return; if (Number.isFinite(v.x) && Number.isFinite(v.z) && Number.isFinite(v.yaw)) st.snaps.push({ t: (net.now() - t0) / 1000, ...v }); if (st.snaps.length > 6) st.snaps.shift(); if (v.tr && v.tr !== st.lastTr) { st.lastTr = v.tr; traffic.recv(v.tr, (net.now() - t0) / 1000); } if (v.arrived && st.phase !== 'out') finish(true); }));
    un.push(net.on(RP + '/honk', v => { if (v && st && !st.driver) ctx.sfx('horn', { vol: .8 }); }), net.on(RP + '/radio', v => { if (v != null && st && v !== st.radio) setRadio(v); }));
    camera.position.copy(car.root.position).add(V(-3.5, 2.2, 6.4)); look.copy(car.root.position).add(V(0, 1, 0)); ctx.sfx('carDoor', { vol: 0 });
  }
  function pose() { car.root.position.set(st.x, st.bob, st.z); car.root.rotation.set(st.pit, st.yaw, st.rol, 'YXZ'); plant(car, st, st.H); car.root.updateMatrixWorld(true); const U = car.under, H = st.H; U.visible = true; U.position.set(st.x, (H[0] + H[1] + H[2] + H[3]) / 4 + .022, st.z); U.rotation.set((H[2] + H[3] - H[0] - H[1]) / 2 / WB, st.yaw, (H[0] + H[2] - H[1] - H[3]) / 4 / TW); }
  // ارتفاع الأرض تحت الأربع عجلات من مكان العربية، فالسواق واللي جنبه بيحسّوا نفس الرصيف والمطب
  function wheelsH() { const f = Math.sin(st.yaw), k = Math.cos(st.yaw), H = st.H; let i = 0; for (const z of [ZF, ZR]) for (const x of [TW, -TW]) H[i++] = groundAt(st.x + f * z + k * x, st.z + k * z - f * x).h; }

  /* ---------- مخالفات وخبطات ---------- */
  function viol(k, txt, gapS = 8) { const n = st.t; if (st.litSeen[k] && n - st.litSeen[k] < gapS) return; st.litSeen[k] = n; st.viol.push(k); msg(txt, 2600, 'bad'); ctx.sfx('whistle', { vol: .7 }); }
  // الخبطة: j فرق السرعة بالمتر/ث. الصوت والهزة على قدها
  function crash(j, k) {
    if (j < .35) return; const hard = clamp(j / 9, .06, 1), big = j > 1.3; if (st.hitT && st.t - st.hitT < .25) return; st.hitT = st.t; st.shake = Math.max(st.shake || 0, .12 + hard * .9);
    ctx.sfx(big ? 'crash' : 'knock', { vol: big ? .35 + .65 * hard : .3 + j * .5 }); st.hn = ((st.hn || 0) + 1) % 90; net.update(RP, { hit: st.hn * 1000 + Math.round(Math.min(j, 20) * 10) });
    if (big && navigator.vibrate) try { navigator.vibrate(60 + hard * 120); } catch { }
    if (j > 2.2 && !(st.cT && st.t - st.cT < 1.6)) { st.cT = st.t; st.crashes++; msg(k === 'car' ? ['حاسب', 'خبطت العربية', 'خلّي بالك يا أسطى'][st.crashes % 3] : k === 'tree' ? 'خبطت في شجرة' : k === 'pole' ? 'خبطت في عمود' : 'خبطت جامد', 1700, 'bad'); }
  }
  /* ---------- السواقة نفسها (الفيزيا في js/carphys.js) ---------- */
  function drive(dt) {
    const I2 = st.in, gas = st.gas = !!(I2.gas || keys.ArrowUp || keys.KeyW), brk = st.brk = !!(I2.brk || keys.ArrowDown || keys.KeyS), hand = st.hand = !!(I2.hnd || keys.Space), kl = keys.ArrowLeft || keys.KeyA, kr = keys.ArrowRight || keys.KeyD;
    const b = st.b ||= newCar(st.x, st.z, st.yaw); if (Math.abs(b.x - st.x) + Math.abs(b.z - st.z) > .01 || b.yaw !== st.yaw) { Object.assign(b, { x: st.x, z: st.z, yaw: st.yaw, w: 0, r: 0 }); b.u = st.v; } else if (b.u !== st.v) b.u = st.v;
    const ask = steerStep(st, (kl ? 1 : 0) - (kr ? 1 : 0), dt), sp = Math.hypot(b.u, b.w), g = st.gear === 'R' ? -1 : st.gear === 'D' ? 1 : 0, f0 = Math.sin(st.yaw), k0 = Math.cos(st.yaw);
    // حد قدامك: الفرامل الأوتوماتيك بتساعدك على قد المسافة، مش وقفة في لحظة
    let need = 0; if (sp > .6) for (const p of traffic.live) { const rx = p.x - st.x, rz = p.z - st.z, f = (rx * f0 + rz * k0) * (b.u < 0 ? -1 : 1), l = Math.abs(rx * k0 - rz * f0); if (f > 0 && f < 34 && l < 1.45) need = Math.max(need, sp * sp / 2 / Math.max(.15, f - HL - .7)); }
    st.aeb = need > (st.aeb ? 1.2 : 3.4) * (st.mu || 1) ? need : 0; if (st.aeb && !brk && sp > 3.5) viol('ped', 'حاسب! فيه حد بيعدّي', 6);
    // لفة جامدة وانت داسس: الموتور بيهدّي شوية عشان تلحق اللفة
    const over = g > 0 && gas && ask > .55 && sp > 6.5 ? Math.min(1, (ask - .55) * 3) : 0;
    const mu = st.mu = muAt(st.rn | 0, wx.wet, sp), ang = (st.wheel * lockAt(sp, mu) + laneHelp(ask, dt)); let cs = 0; if (sp > 4 && !hand && Math.abs(b.rs || 0) > .12) cs = -clamp((Math.abs(b.rs) - .12) * .8, 0, .32) * Math.sign(b.rs);   // المؤخرة بتزحلق: الدركسيون بيلقطها
    st.steer += (clamp(ang + cs, -.6, .6) - st.steer) * Math.min(1, dt * 11); st.wheelA = (st.wheel + st.help * 1.2 + cs * 1.4) * 4.2;
    const trq = shift(st.box, b.u, b.thr, g, dt, man); if (st.box.kick) { st.pitV += st.box.kick * .10; ctx.sfx('latch', { vol: .4, rate: .8 }); }
    stepCar(b, { mu, trq, hand, gas: gas && !st.aeb ? 1 - over * .7 : 0, brk: Math.max(brk ? 1 : 0, over * Math.min(.15, (sp - 6.5) * .05), st.aeb ? clamp(st.aeb / 9, .3, 1) : 0), aeb: !!st.aeb, steer: st.steer, gear: g, dead: st.fuel <= 0, hold: brk || !g, pow: st.pow * (1 - .3 * Math.min(1, worth(st.dmg))), ground: groundAt }, dt);
    st.brk = brk || !!st.aeb; hits(b); st.x = b.x; st.z = b.z; st.yaw = b.yaw; st.v = b.u; st.acc = b.ax; st.lat = b.ay; if (st.fuel > 0 && !st.rental) st.fuel = Math.max(0, st.fuel - Math.abs(b.u) * dt * .024 - dt * .01);
    for (const k of ['kf', 'kl']) if (b[k]) { if (k === 'kf') st.pitV -= clamp(b.kf, -9, 9) * .05; else st.rolV += clamp(b.kl, -7, 7) * .07; b[k] = 0; }
    // صوت الكاوتش وهو بيزحلق
    st.sl = b.slip; st.frt = b.sf > b.sr * 1.15 && !hand; skid((b.slip > .15 && sp > 2.5) || (b.spin && b.thr > .6 && sp < 4 && sp > .3));
    // العجل طلع أو نزل من رصيف أو مطب
    let up = 0, dn = 0, n = 0; for (let i = 0; i < 4; i++) { const h = b.h[i], q = st.hq ||= [0, 0, 0, 0]; if (h > .05) n++; if (h - q[i] > .05) { up = 1; q[i] = h; } else if (q[i] - h > .05) { dn = 1; q[i] = h; } }
    if (up || dn) { if (!(st.kT && st.t - st.kT < .12)) { st.kT = st.t; ctx.sfx('knock', { vol: clamp(.2 + sp * .07, .2, 1) }); st.shake = Math.max(st.shake || 0, clamp(sp * .035, 0, .5)); if (up && sp > 9) { st.bobV += .25; msg('حاسب العجل', 1300, 'bad'); } } }
    for (let i = 0; i < 4; i++) st.H[i] = b.h[i];
    if (n === 4 && sp > 2 && b.h[0] > .12) { if ((st.pvT = (st.pvT || 0) + dt) > 1.3) { st.pvT = 0; viol('walk', 'انزل من على الرصيف، ده للناس', 7); } } else st.pvT = 0;
    for (const J of traffic.jay) if (J.st === 1 && J.polite && !J.th && sp < 1.5) { J.th = 1; msg('شكراً يا أسطى', 1500); } else if (J.st !== 1) J.th = 0;
    // الإشارات والسرعة والاتجاه
    const v = b.u, S = streetOf(st.x, st.z, st.yaw); if (S) { const nn = nextNode(S.ax, S.a, S.d); if (nn.k >= 0) { const i = S.ax === 'v' ? S.i : nn.k, j = S.ax === 'v' ? nn.k : S.i, stop = nn.dist - HW(isMain(S.ax === 'v' ? 'h' : 'v', nn.k)) - 5.2 - 2.4, id = S.ax + i + j; if (st.lastStop && st.lastStop.id === id && st.lastStop.d > 0 && stop <= 0 && v > 1.5 && hasSignal(i, j) && signalAt(i, j, S.ax, st.t) === 0) viol('red', 'كسرت الإشارة', 4); st.lastStop = { id, d: stop }; const dl = stop > 0 && stop < 40 && hasSignal(i, j) ? signalAt(i, j, S.ax, st.t) : -1; st.sig = dl; }
      const off = S.ax === 'v' ? (st.x - VX[S.i]) * -S.d : (st.z - HZ[S.i]) * S.d, al = Math.abs(S.ax === 'v' ? Math.cos(st.yaw) : Math.sin(st.yaw)); if (off < -1.2 && al > .9 && v > 4 && !(S.a > 1e9)) { st.wrong = (st.wrong || 0) + dt; if (st.wrong > 2.4) { st.wrong = 0; viol('wrong', 'انت ماشي عكس الاتجاه', 7); } } else st.wrong = 0; }
    if (sp > 20.8) viol('speed', 'رادار! السرعة هنا 60', 12);
    st.S = S;
  }
  // المطر: نفس الجو عند الاتنين (السواق بيبعته)، والأسفلت بيتبل بالراحة وبينشف بالراحة
  function weather(dt, T, night) {
    if (st.driver) st.rn = st.wx ? [0, 0, 2, 3][st.wx] : st.rn0; const lv = st.rn | 0, run = st.phase !== 'out'; if (!wx.g) wx.g = wx.glass(car); if (wx.warm === undefined) wx.warm = 4; if (wx.warm > 0) { wx.warm--; wx.fall.visible = wx.g.drop.visible = wx.lamp.visible = wx.sig.visible = wx.warm > 0; if (!lv) return; }   /* برامج الرسم بتتجهّز والشاشة لسه بتفتح، عشان أول نقطة مطر متهنّجش */
    if (!lv && !wx.on) { if (st.wetW) { st.wetW = 0; dryAll(); } return; }
    st.wetW = 1;
    if (lv && !st.rnS) { st.rnS = 1; if (st.phase === 'drive') msg('بتمطر، الطريق بيزحلق', 2600); if (st.driver) st.lights = 1; } else if (!lv) st.rnS = 0;
    const boom = wx.step(dt, T, lv, camera, { x: st.x, z: st.z, yaw: st.yaw }, night, scene.fog.color), k = wx.k, w = wx.wet; if (boom) ctx.sfx('thunder', { vol: .8 });
    if (wx.flash > 0) { if (!st.fl) { st.fl = 1; st.h0 = ctx.hemi.intensity; } ctx.hemi.intensity = st.h0 + wx.flash * 2.2; } else if (st.fl) { st.fl = 0; ctx.wetSky && ctx.wetSky(null, 1); }
    const F = scene.fog; F.near = lerp(ctx.FOG[0], 16, k); F.far = lerp(ctx.FOG[1], lv === 3 ? 120 : 160, k); ctx.wetSky && ctx.wetSky(st.wx === 1 && k < .05 ? 0 : k > .02 ? Math.round((.45 + .65 * k) * 10) / 10 : null);
    const q = Math.round(w * 20) / 20; if (wx.cq !== q) { wx.cq = q; wx.col.forEach(([m, c]) => m.color.copy(c).multiplyScalar(1 - q * .26)); traffic.setWet(q); } wx.lamp.visible = night && w > .1; wx.sig.visible = w > .1;
    const inn = st.cam === 1 || st.cam === 2, vol = Math.round(k * (inn ? 10 : 7)) / 10; if (st.rv !== vol) { st.rv = vol; if (vol > 0) ctx.loopOn('car_rain', 'rain', { vol }); else ctx.loopOff('car_rain', .8); }
    const mode = lv && !st.wOff && run ? lv : 0; wx.g.drop.visible = st.phase === 'drive'; if (wx.g.step(dt, st.phase === 'drive' ? k : 0, mode, night ? 0 : 1)) ctx.sfx('wipe', { vol: inn ? .38 : .10, rate: .75 });
    // رشّة المية ورا العجل
    const sp = Math.abs(st.v); if (w > .3 && sp > 5 && (st.spT = (st.spT || 0) - dt) <= 0) { st.spT = .05; const f = Math.sin(st.yaw), c = Math.cos(st.yaw), R = Math.random; for (const x of [TW, -TW]) fx.puff(st.x + f * (ZR - .3) + c * x, .12, st.z + c * (ZR - .3) - f * x, f * st.v * .35 + (R() - .5), .5 + sp * .05, c * st.v * .35 + (R() - .5), .32 + sp * .016, clamp((sp - 5) * .016, .03, .22) * w, .5 + R() * .25, .95); }
    if (hud) { const b = hud.querySelector('[data-wipe]'); if (b && b._k !== (lv ? 1 : 0) + mode * 2) { b._k = (lv ? 1 : 0) + mode * 2; b.classList.toggle('hide', !lv); b.classList.toggle('on', !!mode); } }
  }
  function dryAll() { scene.fog.near = ctx.FOG[0]; scene.fog.far = ctx.FOG[1]; ctx.wetSky && ctx.wetSky(null); wx.off(); wx.lamp.visible = wx.sig.visible = false; if (wx.g) { wx.g.drop.visible = false; } wx.cq = 0; wx.col.forEach(([m, c]) => m.color.copy(c)); traffic.setWet(0); ctx.loopOff('car_rain', .4); }
  // دخان الكاوتش وأثره، وبخار الموتور لو العربية مخبوطة جامد. نفس الشكل عند اللي جنبه
  function smoke(dt, night) {
    const f = Math.sin(st.yaw), k = Math.cos(st.yaw), sp = Math.abs(st.v), on = st.skid && st.phase === 'drive' && !st.valet, set = st.hand ? [2, 3] : st.frt || sp < 4 ? [0, 1] : st.brk ? [0, 1, 2, 3] : [2, 3], R = Math.random, go = on && (st.smT = (st.smT || 0) - dt) <= 0; if (go) st.smT = .035;
    for (let i = 0; i < 4; i++) { const z = i < 2 ? ZF : ZR, x = i % 2 ? -TW : TW, X = st.x + f * z + k * x, Z = st.z + k * z - f * x, a = on && set.includes(i); fx.mark(i, a && sp > 1 && wx.wet < .4, X, st.H[i], Z, st.yaw, clamp(.18 + (st.sl || 0) * .9, .2, .62)); if (a && go) fx.puff(X + (R() - .5) * .3, st.H[i] + .14, Z + (R() - .5) * .3, -f * st.v * .08 + (R() - .5) * .9, .35 + R() * .5, -k * st.v * .08 + (R() - .5) * .9, .6 + R() * .4, clamp(.26 + (st.sl || .2) * .9 + (st.hand ? .2 : 0), .3, .85) * (1 - wx.wet * .7), 1.1 + R() * 1.0); }
    const w = worth(st.dmg); if (w > .75 && st.phase === 'drive' && (st.vpT = (st.vpT || 0) - dt) <= 0) { st.vpT = .16 / Math.min(1.6, w); fx.puff(st.x + f * 1.9 + k * (R() - .5) * .8, .95 + st.bob, st.z + k * 1.9 - f * (R() - .5) * .8, f * st.v * .7, .9, k * st.v * .7, .3 + R() * .2, .16, 1.3 + R(), .92); }
    fx.tick(dt, night, renderer.domElement.height || innerHeight);
  }
  function skid(on) { if (on) st.skT = st.t; if (on && !st.skid) { st.skid = 1; ctx.loopOn('car_skid', 'skid', { vol: .5 }); } else if (!on && st.skid && st.t - st.skT > .12) { st.skid = 0; ctx.loopOff('car_skid', .15); } }
  // الخبطة بتسيب أثر: الصاج بيتطبق مكانها والفانوس ممكن يتكسر
  function mark(t, j, k) {
    const f = Math.sin(st.b.yaw), c = Math.cos(st.b.yaw), x = t.px - st.b.x, z = t.pz - st.b.z, m = 100 / CAR_K; if (st.mkT && st.t - st.mkT < .4) return; st.mkT = st.t;
    const was = pack(st.dmg), br = dent(st.dmg, (x * c - z * f) * m, (x * f + z * c) * m, t.nx * c - t.nz * f, t.nx * f + t.nz * c, j, k === 'tree' || k === 'pole' || k === 'bin'); for (let i = 0; i < 5; i++) fx.puff(t.px + (Math.random() - .5) * .8, .5 + Math.random() * .4, t.pz + (Math.random() - .5) * .8, t.nx * 1.5 + (Math.random() - .5) * 2, .4, t.nz * 1.5 + (Math.random() - .5) * 2, .35, .22, .8, .75); const now = pack(st.dmg); if (now === was) return; car.kit.set(st.dmg); st.dl = 1; net.set(st.dp, now);
    if (br) { ctx.sfx('cutlery', { vol: 1, rate: 1.7 }); if (!st.brT) { st.brT = 1; setTimeout(() => st && msg(st.rental ? 'فانوس اتكسر' : 'فانوس اتكسر، الورشة جنب البنزينة', 2600, 'bad'), 1500); } }
  }
  // عمارات وشجر وعواميد وعربيات: كل خبطة دفعة في مكانها
  function hits(b) {
    const t1 = (o, k, free) => { const t = touch(b, o); if (!t) return; const m = free ? 1 / (1 + o.m) : 0, me = 1 - m; b.x += t.nx * t.p * me; b.z += t.nz * t.p * me; let j; if (free) { o.x -= t.nx * t.p * m; o.z -= t.nz * t.p * m; const was = o.fb; traffic.loose(o); j = bump(b, t, o); if (j < .12 && !was && !o.st) o.fb = 0; } else j = bump(b, t, null); crash(j, k); if (j > 1.5) mark(t, j, k); };
    for (let q = 0; q < 2; q++) { for (const o of RECTS) if (b.x > o.x0 - 3 && b.x < o.x1 + 3 && b.z > o.z0 - 3 && b.z < o.z1 + 3) t1(o, 'wall'); for (const o of POSTS) if (Math.abs(b.x - o.x) < 3.2 && Math.abs(b.z - o.z) < 3.2) t1(o, o.k); }
    for (const o of traffic.around(b.x, b.z)) t1(o, 'car', true);
  }

  /* ---------- الطريق للمكان ---------- */
  function navigate() {
    const L = LOTS[st.via ? 'gas' : st.dest]; if (st.via && inLot('gas', st.x, st.z, .5)) { st.nav = null; st.navTxt = 'الورشة'; setNav('park', 'الورشة', 'اقف قدام بابها'); return; } if (inLot(st.dest, st.x, st.z, .5)) { st.nav = null; st.navTxt = 'اركن في المكان الأخضر'; setNav('park', 'اركن', 'في المكان الأخضر'); return; }
    if (!st.S) { return; } const q = route(st.S, L); st.nav = q; if (!q || !q.path.length) { setNav('uturn', 'لف وارجع', ''); return; }
    const p = q.path.find(p => p.t !== 'S'); if (!p) return; const idx = q.path.indexOf(p); let d = 0, a = st.S.a, ax = st.S.ax; for (let k = 0; k <= idx; k++) { d = Math.abs(q.path[k].a - a); if (k < idx && q.path[k].t !== 'S') { a = q.path[k].a; } } const m = d < 18 ? '' : 'بعد ' + Math.round(d / 10) * 10 + ' م'; const nm = p.t === 'P' ? L.name + (m ? '' : ' قدامك') : city.NAMES[p.ax === 'v' ? 'h' : 'v'][p.k];
    const side = p.t === 'P' ? (L.ax === 'v' ? (L.side === -p.d ? 'على يمينك' : 'على شمالك') : (L.side === p.d ? 'على يمينك' : 'على شمالك')) : ''; setNav(p.t === 'P' ? 'park' : p.t === 'L' ? 'tl' : 'tr', (p.t === 'P' ? L.name + ' ' + side : p.t === 'L' ? 'لف شمال' : 'لف يمين') + (d < 18 && p.t !== 'P' ? ' دلوقتي' : ''), m ? m + (p.t === 'P' ? '' : ' · ' + nm) : nm);
    st.navTxt = (p.t === 'P' ? L.name : p.t === 'L' ? 'شمال' : 'يمين') + ' ' + m; st.turnHint = d < 60 ? p.t : null;
  }
  function setNav(i, a, b) { if (!hud) return; const k = i + a + b; if (hud.nk === k) return; hud.nk = k; hud.querySelector('.tr-ni').innerHTML = ic(i, 30); hud.querySelector('.tr-nt').textContent = a; hud.querySelector('.tr-ns').textContent = b; }

  /* ---------- الركنة والبنزينة ---------- */
  function parking(dt) {
    const L = LOTS[st.dest], inn = inLot(st.dest, st.x, st.z, .3); car.bay.visible = inn || Math.hypot(st.x - L.gate.x, st.z - L.gate.z) < 45; const bays = [L.bays[L.free], L.bays[L.free - 1]], b = bays.reduce((p, q) => Math.hypot(q.x - st.x, q.z - st.z) < Math.hypot(p.x - st.x, p.z - st.z) ? q : p); car.bay.position.set(b.x, .02, b.z); car.bay.rotation.y = b.yaw; car.bay.material.opacity = .22 + .12 * Math.sin(st.t * 3);
    if (!inn) { act(st.near ? null : null); return; } const dx = st.x - b.x, dz = st.z - b.z, f = Math.abs(dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw)), l = Math.abs(dx * Math.cos(b.yaw) - dz * Math.sin(b.yaw)), a = Math.abs(wrap(st.yaw - b.yaw)), ok = f < 1.5 && l < .95 && Math.min(a, Math.PI - a) < .3; if (ok && Math.abs(st.v) < .25) { st.parkT += dt; if (st.parkT > .5) { st.clean = l < .4 && Math.min(a, Math.PI - a) < .1; leave(); } return; } st.parkT = 0;
    if (Math.abs(st.v) < .5) { st.stopT = (st.stopT || 0) + dt; if (st.stopT > 1.4) act('خلّي السايس يركنها', () => { st.valet = { x: st.x, z: st.z, yaw: st.yaw, b, k: 0 }; }); } else st.stopT = 0;
  }
  function valet(dt) { const T = st.valet, D = Math.hypot(T.b.x - T.x, T.b.z - T.z); T.k = Math.min(1, T.k + dt / Math.max(1.6, D / 4)); const k = sm(T.k), c = V(T.b.x - Math.sin(T.b.yaw) * 6, 0, T.b.z - Math.cos(T.b.yaw) * 6), ox = st.x, oz = st.z; st.x = (1 - k) ** 2 * T.x + 2 * k * (1 - k) * c.x + k * k * T.b.x; st.z = (1 - k) ** 2 * T.z + 2 * k * (1 - k) * c.z + k * k * T.b.z; st.yaw = T.yaw + wrap(T.b.yaw - T.yaw) * sm(k * 1.15); st.v = Math.hypot(st.x - ox, st.z - oz) / Math.max(dt, .001); if (T.k >= 1) { st.v = 0; st.valet = null; leave(); } }
  // الورشة: تقف قدامها والأسطى بيصلّحها
  function shop() {
    const S = LOTS.gas.shop; if (!S) return; const bad = !st.rental && worth(st.dmg) > .04, near = Math.hypot(st.x - S.x, st.z - S.z) < 5.2; traffic.hello = bad ? 1 : 0;
    if (st.fix > 0) return; const a = hud && hud.querySelector('.tr-act')._l;
    if (bad && near && Math.abs(st.v) < .4) act(`صلّح العربية (${price(st.dmg)} ج)`, async () => { if (!await ctx.pay(price(st.dmg))) { msg('الفلوس مش مكفية', 1800, 'bad'); return; } if (!st) return; st.fix = 5.4; st.v = 0; msg('الأسطى حمادة بيصلّحها', 3000); });
    else if (a && a.startsWith('صلّح')) act(null);
  }
  // شكل التصليح عند الاتنين: الأسطى بيروح للخبطة ويطرق، والصاج بيتعدل واحدة واحدة
  function fixing(dt) {
    if (!(st.fix > 0)) { if (traffic.work) traffic.work = null; return; }
    if (!st.fx0) { const q = st.dmg.d[0], f = Math.sin(st.yaw), c = Math.cos(st.yaw), lx = q ? q[0] / 100 : 0, lz = q ? q[2] / 100 : 2, l = Math.hypot(lx, lz) || 1, x = lx * CAR_K + lx / l * .75, z = lz * CAR_K + lz / l * .75; st.fx0 = st.fix; st.fk = 1; traffic.work = [st.x + f * z + c * x, st.z + c * z - f * x]; }
    st.fix -= dt; const el = st.fx0 - st.fix, n = Math.floor(el / .42); if (el > 1.2 && el < 4.4 && n !== st.fn) { st.fn = n; ctx.sfx('knock', { vol: .5 + (n % 3) * .12, rate: 1.5 }); }
    const k = clamp(1 - (el - 1.4) / 3, 0, 1), s = Math.ceil(k * 6) / 6; if (s !== st.fk) { st.fk = s; car.kit.set(st.dmg, s); }
    if (st.fix <= 0) { st.fix = st.fx0 = 0; traffic.work = null; st.dmg = parse(''); car.kit.set(st.dmg); ctx.sfx('spray'); if (st.driver) { net.set(st.dp, null); st.via = 0; st.navT = 0; msg('رجعت زي الجديدة', 2200); } }
  }
  function gas() {
    if (st.rental) return; const P = LOTS.gas.pumps; const n = P.find(p => Math.hypot(st.x - p.x, st.z - p.z) < 4.8); if (n && Math.abs(st.v) < .4 && st.fuel < 92 && !st.filling) act('فوّل العربية (10 ج)', async () => { if (!await ctx.pay(10)) { msg('الفلوس مش مكفية', 1800, 'bad'); return; } st.filling = 3.6; ctx.sfx('pour'); msg('العامل بيفوّل…', 3000); }); else if (!inLot('gas', st.x, st.z) && hud && hud.querySelector('.tr-act')._l === 'فوّل العربية (10 ج)') act(null);
  }
  /* ---------- الوصول والنزول ---------- */
  function leave() { if (st.phase !== 'drive') return; st.phase = 'park'; st.pT = 0; st.gear = 'P'; st.v = 0; st.ind = 0; act(null); car.bay.visible = false; net.update(RP, { ph: 'park' }); hud && hud.classList.add('wait'); ctx.sfx('switch'); }
  function finish(remote) {
    if (!st || st.phase === 'out') return; st.phase = 'out'; if (st.driver) { net.update(RP, { arrived: true }); } const cnt = k => st.viol.filter(x => x === k).length;
    const res = { dest: st.dest, crashes: st.crashes, viol: st.viol.length, red: cnt('red'), speed: cnt('speed'), wrong: cnt('wrong'), ped: cnt('ped'), walk: cnt('walk'), clean: st.clean, driver: st.driver, skipped: st.skipped, fuel: st.fuel, rental: st.rental }; ctx.fade(() => stop(res));
  }
  function stop(res) {
    un.forEach(f => f && f()); un = []; if (hud) hud.remove(); hud = null; document.querySelectorAll('.vs').forEach(e => { if (e.querySelector('[data-a=go]')) e.remove(); });
    ['car_radio', 'car_skid', 'car_street'].forEach(k => ctx.loopOff(k, .3)); dryAll(); traffic.end(); city.g.visible = false; car.root.visible = false; car.bay.visible = car.under.visible = false; fx.clear(); spot.intensity = 0; dropBelts(); controls.enabled = true; camera.near = .1; ctx.resize(); headVis(null);
    unglow(); carLag.value.set(0, 0, 0); lagP = null; const s0 = st.sun0, sc = ctx.sun.shadow.camera; Object.assign(sc, { left: -s0.l, right: s0.l, top: s0.l, bottom: -s0.l, far: s0.far }); sc.updateProjectionMatrix(); ctx.sun.target.position.set(0, 0, 0); ctx.sun.target.updateMatrixWorld();
    ctx.seatChars().forEach(c => { if (!c) return; c.root.rotation.set(0, c.yaw, 0); c.pose = null; c._ease = null; c.seat = null; c.mode = 'idle'; c._haL = c._haR = undefined; c.root.position.y = 0; }); st = null; ctx.showCityEnv && ctx.showCityEnv(false); ctx.onArrive(res);
  }
  function quit() { if (!st) return; const r = { dest: st.dest, quit: true, fuel: st.fuel, rental: st.rental }; if (st.driver) net.update(RP, { arrived: true, quit: true }); st.phase = 'out'; stop(r); }

  // من عينك: وشك انت مبيترسمش عشان ميغطيش الكاميرا
  let hidden = null; function headVis(c) { if (hidden === c) return; if (hidden && hidden.model) hidden.model.traverse(o => { if (o.isMesh && o.userData.hd) { o.visible = true; o.userData.hd = 0; } }); hidden = c; if (c && c.model) c.model.traverse(o => { if (o.isMesh && o.visible && /_(head|opacity)$/.test((o.material && o.material.name) || '')) { o.visible = false; o.userData.hd = 1; } }); }
  function cams(dt, t) {
    const f = V(Math.sin(st.yaw), 0, Math.cos(st.yaw)), l = V(Math.cos(st.yaw), 0, -Math.sin(st.yaw)), P = car.root.position, port = innerWidth < (window.__vh || innerHeight), asp = innerWidth / (window.__vh || innerHeight), board = st.phase === 'board' || st.phase === 'park'; let fov = port ? 58 : 44, cam = board ? 9 : st.cam, near = .1; const me = ctx.me(), rl = myRole(), role = SG(rl), sR = SP(rl), rz = REAR(rl) ? sR.z - car.seat.z : 0; st.lastCam = cam; traffic.clear = cam === 0 || cam === 3 ? 3.4 : 0;
    if (cam === 1 || cam === 2) near = .03; if (camera.near !== near) { camera.near = near; }
    headVis(cam === 1 ? me : null);
    if (cam === 9) { const k = sm((st.phase === 'park' ? st.pT : st.t) / 5), a = st.phase === 'park' ? 2.4 : 2.55 - k * .75, d = st.phase === 'park' ? (port ? 11 : 7.5) : port ? 8.6 : 7; const to = P.clone().addScaledVector(f, Math.cos(a) * -d * .75 + (st.phase === 'park' ? -1 : 0)).addScaledVector(l, Math.sin(a) * d * (st.phase === 'park' ? 1 : 1)); to.y = 2.5; fov = port ? 52 : 42; camera.position.lerp(to, st.camJ ? 1 : Math.min(1, dt * 2.5)); lookT.copy(P).add(V(0, .85, 0)); look.lerp(lookT, st.camJ ? 1 : Math.min(1, dt * 4)); st.camJ = 0; camera.up.set(0, 1, 0); }
    else if (cam === 0 || cam === 3) { const v = Math.max(0, st.v); st.cz = lerp(st.cz || 0, clamp(st.acc * .11, -.9, .55), Math.min(1, dt * 3)); let back = (cam === 3 ? 13 : port ? 6.9 : 6.2) + v * .07 + st.cz, h = cam === 3 ? 6.5 : 2.45; const y = st.camYaw = st.camYaw === undefined || st.camJ ? st.yaw : st.camYaw + wrap(st.yaw + (st.b && Math.abs(st.v) > 3 ? clamp(Math.atan2(st.b.w, Math.abs(st.v)), -.5, .5) * .6 : 0) - st.camYaw) * Math.min(1, dt * (st.gear === 'R' ? 1.5 : 3.6)); const [oy, op] = lookStep(st, dt, Math.abs(st.v)), yy = y + oy, sw = sm(Math.min(1, Math.abs(oy) / 1.1)), cf = V(Math.sin(yy), 0, Math.cos(yy)); back *= st.zm || 1; h = .9 + (h - .9) * (st.zm || 1); { const D = Math.hypot(back, h - .9), e = clamp(Math.atan2(h - .9, back) + op, .02, 1.25); back = D * Math.cos(e); h = .9 + D * Math.sin(e); } { const q = arm(P, cf, back, cam === 3 ? 1.5 : .4), k = st.arm === undefined || st.camJ || q < st.arm ? 1 : Math.min(1, dt * 2.2); st.arm = (st.arm === undefined ? q : st.arm) + (q - (st.arm === undefined ? q : st.arm)) * k; if (st.arm < back - .05) { h += (back - st.arm) * (cam === 3 ? .12 : .34); back = Math.min(back, st.arm); } } const to = P.clone().addScaledVector(cf, -back); to.y = h + st.bob * .5; camera.position.copy(to); look.copy(P).addScaledVector(cf, (1.2 + 5.3 * clamp(back / 6, 0, 1)) * (1 - sw * .92)).add(V(0, .9, 0)); st.camJ = 0; fov += v * .25; camera.up.set(0, 1, 0); }
    else if (cam === 1) { const e = car.EYE || [.03, .25, -.05]; car.body.localToWorld(camera.position.set(role * (sR.x - e[0]), TR() - e[1], e[2] + rz)); { const [oy, op] = lookStep(st, dt, Math.abs(st.v), 2.55), X = (st.driver ? st.wheel * 1.6 : .55), sd = role > 0 ? -1 : 1, a = Math.atan2(X, 6 - e[2]) + oy * (st.bkk > .05 ? sd : 1), L = 6 - e[2]; car.body.localToWorld(look.set(role * (sR.x - e[0]) + Math.sin(a) * L, TR() - e[1] - 1.05 - op * 4.2 + Math.min(1, Math.abs(oy)) * .75, e[2] + rz + Math.cos(a) * L)); } st.camJ = 0; fov = car.EF || (port ? 88 : 62); car.root.getWorldQuaternion(_q); camera.up.set(0, 1, 0).applyQuaternion(_q); }
    else { const solo = !ctx.seatChars().slice(1).some(Boolean), cx = solo ? car.seat.x * .8 : 0; car.body.localToWorld(camera.position.set(cx * .6, TR() - .20, .98)); { const [oy, op] = lookStep(st, dt, Math.abs(st.v), 1.1); car.body.localToWorld(look.set(cx + Math.sin(oy) * 1.5, TR() - .33 - op * .7, -.5 + (1 - Math.cos(oy)) * 1.4)); } st.camJ = 0; fov = solo ? (port ? 62 : 46) : port ? 88 : 56; camera.up.set(0, 1, 0); }
    if (car.mirrorG) { const G = car.mirrorG; if (!G.p0) G.p0 = G.position.clone(); G.visible = cam !== 2; const nr = cam === 1 && port; G.position.copy(G.p0); if (nr) { G.position.x = role * .17; G.position.y -= .012; } G.rotation.y = Math.PI + (nr ? role * .30 : role * .5); }
    if (st.shake > 0) { st.shake = Math.max(0, st.shake - dt * 1.8); camera.position.x += (Math.random() - .5) * st.shake * .12; camera.position.y += (Math.random() - .5) * st.shake * .12; }
    camera.lookAt(look); if (Math.abs(camera.fov - fov) > .05) camera.fov += (fov - camera.fov) * (Math.abs(camera.fov - fov) > 14 ? 1 : Math.min(1, dt * 3)); camera.updateProjectionMatrix();
  }
  // الكاميرا مبتدخلش جوه عمارة: لو الحيطة قريبة بتقرّب من العربية وترتفع
  function arm(P, cf, back, m) { let t = 1; for (const o of RECTS) { if (o.k !== 'wall' && o.k !== 'kiosk') continue; const q = P.x > o.x0 - m && P.x < o.x1 + m && P.z > o.z0 - m && P.z < o.z1 + m ? .15 : m, x0 = o.x0 - q, x1 = o.x1 + q, z0 = o.z0 - q, z1 = o.z1 + q, dx = -cf.x * back, dz = -cf.z * back; if (P.x > x0 && P.x < x1 && P.z > z0 && P.z < z1) continue; let a = 0, b = 1; for (const [p, d, l, h] of [[P.x, dx, x0, x1], [P.z, dz, z0, z1]]) { if (Math.abs(d) < 1e-6) { if (p < l || p > h) { a = 2; break; } continue; } let q = (l - p) / d, w = (h - p) / d; if (q > w) [q, w] = [w, q]; a = Math.max(a, q); b = Math.min(b, w); } if (a < b && a < t) t = a; } return Math.max(.7, t * back - .05); }
  let mN = 0; function mirror() { if (st.cam !== 1 || st.phase !== 'drive' || !mirrorRT || !renderer.setRenderTarget) return; if (!car.mirror.material.uniforms) { car.mirror.material = screenMat(mirrorRT); car.mirror.material.uniforms.on.value = 1; } if (++mN % (ctx.gfxHigh() ? 2 : 4)) return; car.body.localToWorld(mcam.position.set(0, TR() - .1, -1.9)); car.body.localToWorld(_c.set(0, TR() - .35, -9)); mcam.lookAt(_c); const sh = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(mirrorRT); renderer.render(scene, mcam); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = sh; renderer.shadowMap.needsUpdate = nu; }

  // مساعدة خفيفة: لما تسيب الدركسيون (أو تلمسه لمسة صغيرة) العربية بتعدل نفسها مع الشارع وفي حارتها. أول ما تلف انت، بتسيبك خالص
  function laneHelp(ask, dt) {
    let t = 0; const S = st.S, sp = Math.abs(st.v); if (S && st.v > 1.2 && st.gear === 'D' && !inLot(st.dest, st.x, st.z, -3) && !inLot('gas', st.x, st.z, -1)) {
      const M = isMain(S.ax, S.i), dir = S.ax === 'v' ? (S.d > 0 ? 0 : Math.PI) : S.d * Math.PI / 2, e = wrap(dir - st.yaw), off = S.ax === 'v' ? (st.x - VX[S.i]) * -S.d : (st.z - HZ[S.i]) * S.d;
      if (Math.abs(e) < .62) { let l = 0; if (off > .2) { let want = laneOff(M, 0); if (M && Math.abs(off - laneOff(M, 1)) < Math.abs(off - want)) want = laneOff(M, 1); const nn = nextNode(S.ax, S.a, S.d); if (!(nn.k >= 0 && nn.dist < 9)) l = -Math.atan(.16 * clamp(want - off, -1.4, 1.4) / (sp + 2.5)); } t = clamp((e * .75 + l), -.26, .26) * clamp(1 - ask / .22, 0, 1) * Math.min(1, 7 / Math.max(3, sp)); const cap = Math.atan(WB * 3 * (st.mu || 1) / Math.max(1, sp * sp)); t = clamp(t, -cap, cap); if (st.b && st.b.slip > .16) t = 0; }
    } st.help = lerp(st.help || 0, t, Math.min(1, dt * (Math.abs(t) < Math.abs(st.help || 0) ? 9 : 4))); return st.help;
  }

  /* ---------- كل فريم ---------- */
  function update(dt, t0) {
    if (!st) return; const T = st.t = (net.now() - st.t0) / 1000, ch = ctx.seatChars(), night = ctx.isNight();
    if (night !== st.night) { if (st.night !== undefined) { setEnv(night); city.night(night); traffic.setNight(night); if (night) st.lights = 1; } st.night = night; }
    city.signals(T); floraTick(T);
    if (st.phase === 'board' && T >= BOARD) { st.phase = 'drive'; Object.keys(car.doors).forEach(k => car.door(k, 0)); st.gear = 'D'; st.belt = 1; st.camJ = 1; hud && hud.classList.remove('wait'); if (st.driver) { net.update(RP, { ph: 'drive' }); msg(st.fuel < 15 && !st.rental ? 'البنزين قليل، فيه بنزينة في شارع التحرير' : 'يلا بينا', 1800); if (!hud.sw?.mode) { let k = 0; try { k = +localStorage.getItem('beitna_steer_tip') || 0; localStorage.setItem('beitna_steer_tip', k + 1); } catch { } if (k < 2) setTimeout(() => st && msg('زقّ صباعك يمين وشمال، ولما تسيبه بيعدل لوحده', 4200), 2100); } } ctx.loopOn('car_street', 'amb_crowd', { vol: .16 }); }
    fixing(dt); if (st.driver) {
      if (st.phase === 'drive') { if (st.valet) valet(dt); else { if (st.fix > 0) { st.v = 0; st.acc = st.lat = 0; if (st.b) st.b.u = st.b.w = st.b.r = 0; } else if (st.filling > 0) { st.filling -= dt; st.v = 0; st.fuel = Math.min(100, st.fuel + dt * 30); if (st.filling <= 0) { st.fuel = 100; msg('اتفوّلت', 1200); } } else drive(dt); parking(dt); gas(); shop(); } if (st.fuel <= 0 && !st.empty) { st.empty = 1; msg('البنزين خلص! استنوا، حد جاي بجركن', 4000, 'bad'); setTimeout(() => { if (st) { st.fuel = 22; st.empty = 0; msg('حطّلكم جركن بنزين', 2000); } }, 6500); } }
      if ((st.navT = (st.navT || 0) - dt) <= 0) { st.navT = .3; if (st.phase === 'drive') navigate(); }
      if ((st.pub -= dt) <= 0) { st.pub = .11; const m = { x: +st.x.toFixed(2), z: +st.z.toFixed(2), yaw: +st.yaw.toFixed(3), v: +st.v.toFixed(1), w: +st.wheel.toFixed(2), f: (st.lights ? 1 : 0) + (st.brk ? 2 : 0) + st.ind * 4 + (st.gas ? 16 : 0) + (st.gear === 'R' ? 32 : 0) + (st.gear === 'P' ? 64 : 0) + (st.skid ? 128 : 0) + (st.fix > 0 ? 256 : 0) + st.box.n * 512 + (st.hand ? 4096 : 0), rn: (st.rn | 0) + (st.wOff ? 10 : 0) }; const d = {}; for (const k in m) if (!st.sent || st.sent[k] !== m[k]) d[k] = m[k]; st.sent = m; if ((st.tpub -= .11) <= 0) { st.tpub = .36; if (ctx.withPartner()) d.tr = traffic.pack(st); } if (Object.keys(d).length) net.update(RP, d); }
    } else { // اللي جنبه: بنمشي ورا آخر أخبار بربع ثانية عشان الحركة تبقى ناعمة
      const q = T - .28, S = st.snaps; if (S.length) { let a = S[0], b = S[S.length - 1]; for (let i = 0; i < S.length - 1; i++) if (q >= S[i].t && q <= S[i + 1].t) { a = S[i]; b = S[i + 1]; } if (q > S[S.length - 1].t) a = b; const k = b.t > a.t ? clamp((q - a.t) / (b.t - a.t), 0, 1) : 1, px = st.x, pz = st.z, nx = lerp(a.x, b.x, k), nz = lerp(a.z, b.z, k), ny = a.yaw + wrap(b.yaw - a.yaw) * k, e = Math.min(1, dt * 14), v = lerp(a.v || 0, b.v || 0, k), dy = wrap(ny - st.yaw) * e; st.x += (nx - st.x) * e; st.z += (nz - st.z) * e; st.yaw = wrap(st.yaw + dy); st.acc = lerp(st.acc, clamp((v - st.v) / Math.max(dt, .001), -9, 6), Math.min(1, dt * 5)); st.lat = lerp(st.lat || 0, dt ? clamp(v * dy / dt, -9, 9) : 0, Math.min(1, dt * 9)); st.v = v; st.wheel = lerp(st.wheel, b.w || 0, Math.min(1, dt * 10)); st.wheelA = st.wheel * 5.2; st.steer = st.wheel * lockAt(Math.abs(v), muAt(st.rn | 0, wx.wet, v)); const f = b.f | 0; skid(!!(f & 128)); if (f & 256) { if (!(st.fix > 0) && !st.fixd) { st.fix = 5.2; st.fixd = 1; } } else st.fixd = 0; { const B = st.box, n = (f >> 9) & 7; st.hand = !!(f & 4096); st.sl = st.skid ? .3 : 0; if (n && n !== B.n) { if (st.gear === 'D' && Math.abs(st.v) > 1) { ctx.sfx('latch', { vol: .4, rate: .8 }); st.pitV += Math.sign(n - B.n) * .10; } B.n = n; } shift(B, st.v, st.gas ? 1 : 0, 1, dt, 1); } wheelsH(); st.lights = f & 1; if (b.rn !== undefined) { st.rn = b.rn % 10; st.wOff = b.rn > 9; } st.brk = !!(f & 2); st.ind = (f >> 2) & 3; st.gas = !!(f & 16); st.gear = f & 64 ? 'P' : f & 32 ? 'R' : 'D'; if (b.ph === 'park' && st.phase === 'drive') { st.phase = 'park'; st.pT = 0; hud && hud.classList.add('wait'); } if (b.hit && b.hit !== st.hitSeen) { if (st.hitSeen !== undefined) { const j = (b.hit % 1000) / 10, h = clamp(j / 9, .06, 1); ctx.sfx(j > 1.3 ? 'crash' : 'knock', { vol: j > 1.3 ? .35 + .65 * h : .3 + j * .5 }); st.shake = .12 + h * .9; } st.hitSeen = b.hit; } else if (st.hitSeen === undefined) st.hitSeen = 0; }
      if ((st.navT = (st.navT || 0) - dt) <= 0) { st.navT = .4; st.S = streetOf(st.x, st.z, st.yaw); if (st.phase === 'drive') navigate(); }
    }
    glow(night); if (st.driver && (st.phase !== 'drive' || st.valet)) wheelsH(); if (st.driver && st.phase !== 'drive') { st.acc = lerp(st.acc, 0, Math.min(1, dt * 5)); st.lat = 0; } springs(st, st.H, st.acc, st.lat, dt); pose(); smoke(dt, night); car.tick(dt); car.roll(st.v * dt, st.steer); car.steerW.rotation.z = -st.wheelA;
    // صوت الإشارة والكلاكس، ونور الفرامل
    const bl = Math.floor(T * 2.8) % 2; if (st.ind && bl !== st.lb) { ctx.sfx('tick', { vol: .5 }); } st.lb = bl; if (st.driver && st.ind) { const w = st.wheel * (st.ind === 1 ? 1 : -1); if (w > .4) st.indT = 1; else if (st.indT && w < .1) { st.ind = 0; st.indT = 0; } }
    const on = st.phase !== 'board' || T > 5.2, pk = st.phase === 'park' && st.pT > .6; car.setLights({ head: st.lights && on && !pk, brake: (st.brk || (st.phase === 'drive' && st.v === 0 && st.gear !== 'P')) && on, park: on && !pk, left: st.ind === 1 && bl, right: st.ind === 2 && bl }); { const l = st.dmg.l, hb = (l & 1 ? 0 : .5) + (l & 2 ? 0 : .5); spot.intensity = st.lights && on && !pk ? (night ? 160 : 12) * (hb || .06) : 0; spot.target.position.x = (l & 1 && !(l & 2) ? -2.6 : 0) + (l & 2 && !(l & 1) ? 2.6 : 0); }
    // الناس اللي جوه
    if (st.phase === 'board') { boarding(ch[0], 'd', T, dt); for (let i = 1; i < ch.length; i++) boarding(ch[i], ROLE[i], T - .25 * i, dt); if (T > 1.1 && !st.s1) { st.s1 = 1; ctx.sfx('doorOpen', { vol: .8 }); } if (T > 3.42 && !st.s2) { st.s2 = 1; ctx.sfx('carDoor'); } if (T > 5.0 && !st.s3) { st.s3 = 1; ctx.sfx('click', { vol: .9 }); } if (T > 5.2 && !st.s4) { st.s4 = 1; ctx.sfx('engine'); } if (T > 5.05 && !st.belt) st.belt = 1; }
    else if (st.phase === 'park') { st.pT += dt; ch.forEach((c, i) => seated(c, ROLE[i], dt, T)); if (st.pT > .9 && belts.length) { dropBelts(); ctx.sfx('click'); } if (st.pT > 1.3) { car.door('fl', 1); if (ch[1]) car.door('fr', 1); if (ch[2]) car.door('rl', 1); if (ch[3]) car.door('rr', 1); if (!st.s5) { st.s5 = 1; ctx.sfx('doorOpen'); } } if (st.pT > 2.3 && st.driver) finish(); }
    else ch.forEach((c, i) => { seated(c, ROLE[i], dt, T); fit(c); });
    if (st.phase !== 'park' && T > 5.05 && belts.length < ch.filter(Boolean).length && ch.every(c => !c || (c.model && c._st > 1.7))) { dropBelts(); belts = ch.map((c, i) => c && beltFor(c, ROLE[i])).filter(Boolean); if (!belts.length) belts = [new THREE.Mesh(new THREE.BufferGeometry())]; }
    cams(dt, T); traffic.update(dt, T, st, camera);
    weather(dt, T, night);
    // الشمس بتمشي مع العربية
    const s = ctx.sun, D = ctx.sunDir(); s.target.position.set(st.x, 0, st.z); s.target.updateMatrixWorld(); s.position.set(st.x + D.x * 55, D.y * 55, st.z + D.z * 55);
    { const P = car.root.position; if (renderer.shadowMap.needsUpdate || !lagP) (lagP ||= new THREE.Vector3()).copy(P); carLag.value.subVectors(P, lagP); if (carLag.value.lengthSq() > 9) carLag.value.set(0, 0, 0); }
    if (st.cam === 1 || st.cam === 2) { gauges(T); map(T); mirror(); }
    if (hud) { const k = Math.round(Math.abs(st.v) * 3.6); if (hud.k !== k) { hud.k = k; hud.querySelector('.tr-spd b').textContent = k; } const fu = st.rental ? 100 : Math.round(st.fuel); if (hud.fu !== fu) { hud.fu = fu; const i = hud.querySelector('.tr-fuel i'); i.style.width = fu + '%'; i.classList.toggle('low', fu < 15); } if (hud.sw) hud.sw.turn(st.wheel); const gn = st.gear === 'D' ? (man ? 'M' : 'D') + st.box.n : 'D'; if (hud.gn !== gn) { hud.gn = gn; const e = hud.querySelector('[data-g=D]'); if (e) e.textContent = gn; } const gk = st.gear + st.ind * bl + st.lights + (st.turnHint || ''); if (hud.gk !== gk) { hud.gk = gk; hud.querySelectorAll('[data-g]').forEach(e => e.classList.toggle('on', e.dataset.g === st.gear)); hud.querySelectorAll('[data-ind]').forEach(e => { e.classList.toggle('on', st.ind === +e.dataset.ind && !!bl); }); const L = hud.querySelector('[data-light]'); L && L.classList.toggle('on', !!st.lights); } }
    ctx.engine && (on && !pk ? ctx.engine(rev(st.box) * .95, st.gas ? 1 : 0) : 0); if (pk || !on) { ctx.loopOff('eng_lo', .3); ctx.loopOff('eng_hi', .3); }
  }
  // نور الشارع بالليل: دافي من العواميد والمحلات
  function glow(night) { ctx.hemi.groundColor0 ||= ctx.hemi.groundColor.clone(); scene.environmentIntensity = night ? .34 : .5; if (night) { ctx.hemi.color.set('#cdbfae'); ctx.hemi.groundColor.set('#6b5a45'); ctx.hemi.intensity = 1.15; ctx.moon.intensity = .16; ctx.moon.color.set('#e6d5c0'); } else ctx.hemi.groundColor.copy(ctx.hemi.groundColor0); }
  const unglow = () => { ctx.moon.color.set('#8fa8ff'); if (ctx.hemi.groundColor0) ctx.hemi.groundColor.copy(ctx.hemi.groundColor0); };
  // السباق (js/drive.js) بيستخدم نفس العربية ونفس القعدة
  function seatIn(C, S, list, dt) { const a = car, b = st; car = C; st = S; try { C.root.updateMatrixWorld(true); list.forEach((c, i) => { if (c) { seated(c, ROLE[i], dt, S.t); fit(c); } }); } finally { car = a; st = b; } }
  function raceCar(color, dark) { const C = buildCar({ color }); if (dark) C.root.traverse(o => { if (o.isMesh && o.material === carMats().glass) { o.material = o.material.clone(); o.material.opacity = .82; } }); return C; }
  function envFor(C, night) { const a = car; car = C; try { setEnv(night); } finally { car = a; } }
  const beam = C => { const s = ctx.spot(new VLight('#fff0d0', 0, 60, .62, .55, 1.25)); s.position.set(0, .8, 2.9); s.target.position.set(0, 0, 19); C.root.add(s, s.target); return s; };
  return { seatIn, raceCar, dress: dressCar, rain: { initRain, wetRoad, muAt }, applyLook, powOf, fxKit: { carFx, newBox, shift, rev }, beam, glow, unglow, tex: () => ({ road: roadTex(), pave: paveTex() }), envFor, start, update, quit, setNight() { }, get active() { return !!st; }, get driver() { return st?.driver; }, get wx() { return wx; }, get st() { return st; }, get car() { return car; }, get traffic() { return traffic; }, get city() { return city; }, build: () => { if (!city) build(); }, finish, leave,
    groups: () => [city && city.g, car && car.root].filter(Boolean),
    async warm() { for (const lod of [1, 2]) for (const k of KN) { if (city) return; await new Promise(r => setTimeout(r, 60)); trafficGeo(k, lod); } } };
}
