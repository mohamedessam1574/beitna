import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Grid } from './path.js?v=5';
import { buildWorld, updateWalls } from './world.js?v=5';
import { Character, SKIN, HAIR, SHIRT, PANTS } from './character.js?v=5';
import { createNet, online, LocalNet } from './net.js?v=5';

const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('beitna_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('beitna_' + k, JSON.stringify(v)); } catch { } },
};
const params = new URLSearchParams(location.search);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ============ المشهد ============ */
const canvas = $('view');
const isMobile = matchMedia('(pointer:coarse)').matches;
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: params.has('shot') }); }
catch (e) {
  if (params.has('nogl')) renderer = { setPixelRatio() { }, setSize() { }, render() { }, shadowMap: {}, domElement: canvas }; // للاختبار بس
  else { window.__fail('الجهاز أو المتصفح ده مش بيدعم الـ 3D (WebGL). جرّب Chrome أو Safari محدّث.'); throw e; }
}
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.75 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#9cc9e8', 45, 90);
const camera = new THREE.PerspectiveCamera(38, 1, .1, 200);
camera.position.set(7, 17, 21);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0, 1.5);
controls.enableDamping = true; controls.dampingFactor = .08;
controls.minDistance = 5; controls.maxDistance = 42;
controls.minPolarAngle = .3; controls.maxPolarAngle = 1.22;
controls.screenSpacePanning = false;
controls.autoRotate = true; controls.autoRotateSpeed = .6;

const hemi = new THREE.HemisphereLight('#cfe8ff', '#6b5a45', 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff2dd', 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);
const moon = new THREE.DirectionalLight('#8fa8ff', 0); moon.position.set(-15, 25, -10); scene.add(moon);

const grid = new Grid();
const world = buildWorld(scene, grid);

// لمبات الليل
const lampLights = world.lamps.slice(0, 8).map(l => {
  const p = new THREE.PointLight(l.outdoor ? '#ffd9a0' : '#ffcf8a', 0, l.small ? 4 : 8, 2);
  p.position.set(...l.pos); scene.add(p);
  return { ...l, light: p };
});
const tvLight = new THREE.PointLight('#8fc4ff', 0, 5, 2); tvLight.position.set(-6.8, 1.2, 3.2); scene.add(tvLight);

// النجوم
const stars = (() => {
  const g = new THREE.BufferGeometry(), n = 500, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = Math.random() * Math.PI * 2, ph = Math.random() * 1.2;
    a.set([Math.cos(th) * Math.sin(ph) * 80, Math.cos(ph) * 60 + 10, Math.sin(th) * Math.sin(ph) * 80], i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff', size: .35, transparent: true, opacity: 0, fog: false }));
  scene.add(p); return p;
})();

/* ============ الوقت (ساعة مصر) ============ */
const fmtH = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
const fmtShow = new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit' });
function cairoHour() {
  if (params.has('hour')) return +params.get('hour');
  const [h, m] = fmtH.format(new Date()).split(':').map(Number);
  return h + m / 60;
}
const C = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let isNight = false;
function updateSky() {
  const h = cairoHour();
  const a = (h - 6) / 12 * Math.PI, el = Math.sin(a);
  const day = sstep(-.12, .3, el);            // 0 ليل - 1 نهار
  const dusk = Math.max(0, 1 - Math.abs(el) / .3) * (el > -.15 ? 1 : 0);
  const sky = C('#0b1424', '#8fc7ec', day).lerp(new THREE.Color('#f29a6b'), dusk * .55);
  scene.background = sky; scene.fog.color.copy(sky);
  hemi.intensity = .28 + day * .8;
  hemi.color.copy(C('#5c6f9e', '#d6ecff', day));
  sun.intensity = day * 2.6;
  sun.color.copy(C('#ff9a5a', '#fff2dd', sstep(0, .5, el)));
  sun.position.set(-Math.cos(a) * 22, Math.max(el, .15) * 26 + 2, 12);
  moon.intensity = (1 - day) * .45;
  moon.castShadow = false;
  stars.material.opacity = (1 - day) * .9;
  isNight = day < .5;
  const lampOn = sstep(.6, .25, day);
  lampLights.forEach(l => {
    l.light.intensity = lampOn * (l.outdoor ? 10 : l.small ? 3 : 7);
    l.shade.material.emissive.set(lampOn > .05 ? '#ffd28a' : '#000');
    l.shade.material.emissiveIntensity = lampOn * 1.2;
  });
  world.windows.forEach(g => { g.material.emissive.set(lampOn > .05 ? '#ffc870' : '#000'); g.material.emissiveIntensity = lampOn * .6; });
  $('clock').textContent = (day > .5 ? '☀️ ' : '🌙 ') + fmtShow.format(new Date());
}

/* ============ الحالة ============ */
let net = null, me = null, myUid = 'me';
let profile = store.get('profile', { name: '', g: 'm', look: { skin: SKIN[1], hair: HAIR[0], shirt: SHIRT[0], pants: PANTS[0] } });
const others = new Map();   // uid -> {char, data, seq, tag}
let state = { act: null, obj: null, sp: 0, seq: 0, face: null, fx: null };
let shared = { tv: false };
let followHand = false, followTimer = 0, actTimer = null, inGame = false;

/* ============ شاشة البداية ============ */
function swatches(id, list, key) {
  const el = $(id);
  el.innerHTML = list.map(c => `<button style="background:${c}" data-c="${c}" aria-label="${c}"></button>`).join('');
  const mark = () => el.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === profile.look[key]));
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; profile.look[key] = b.dataset.c; mark(); previewLook(); };
  mark();
}
let preview = null;
function previewLook() {
  if (preview && preview.g !== profile.g) { scene.remove(preview.root); preview = null; }
  if (!preview) { preview = new Character({ g: profile.g, look: profile.look }); preview.place(-4, 8.6, 0); scene.add(preview.root); }
  preview.setLook(profile.look); preview.mode = 'wave';
}
function initLobby() {
  $('pName').value = profile.name || '';
  const gb = $('pGender').querySelectorAll('button');
  const markG = () => gb.forEach(b => b.classList.toggle('on', b.dataset.g === profile.g));
  gb.forEach(b => b.onclick = () => {
    profile.g = b.dataset.g;
    if (profile.g === 'f' && profile.look.shirt === SHIRT[0] && profile.look.hair === HAIR[0]) { profile.look.shirt = SHIRT[5]; profile.look.hair = HAIR[1]; profile.look.pants = PANTS[3]; buildSw(); }
    markG(); previewLook();
  });
  markG();
  const buildSw = () => { swatches('swSkin', SKIN, 'skin'); swatches('swHair', HAIR, 'hair'); swatches('swShirt', SHIRT, 'shirt'); swatches('swPants', PANTS, 'pants'); };
  buildSw();
  const saved = store.get('house', null);
  if (saved) { $('savedHouse').classList.remove('hide'); $('savedCode').textContent = saved; }
  if (params.get('h')) $('joinCode').value = params.get('h').toUpperCase().slice(0, 6);
  if (!online) $('offlineNote').classList.remove('hide');
  previewLook();

  const ready = () => {
    profile.name = $('pName').value.trim();
    if (!profile.name) { $('lobbyMsg').textContent = 'اكتب اسمك الأول ✍️'; $('pName').focus(); return false; }
    store.set('profile', profile); $('lobbyMsg').textContent = ''; return true;
  };
  const busy = on => document.querySelectorAll('#lobby .btn').forEach(b => b.disabled = on);
  $('btnCreate').onclick = async () => {
    if (!ready()) return; busy(true); $('lobbyMsg').textContent = 'بنبني البيت… 🏗️';
    try { const code = await net.create(profile); enter(code, true); }
    catch (e) { console.error(e); $('lobbyMsg').textContent = 'حصلت مشكلة في الاتصال، جرّب تاني'; }
    busy(false);
  };
  const doJoin = async code => {
    if (!ready()) return;
    code = (code || '').trim().toUpperCase();
    if (code.length !== 6) { $('lobbyMsg').textContent = 'الكود 6 حروف'; return; }
    busy(true); $('lobbyMsg').textContent = 'بندخل البيت…';
    const ok = await net.join(code, profile);
    busy(false);
    if (ok) enter(code); else $('lobbyMsg').textContent = 'الكود ده غلط أو البيت مش موجود 🤔';
  };
  $('btnJoin').onclick = () => doJoin($('joinCode').value);
  $('btnRejoin').onclick = () => doJoin(store.get('house'));
}

/* ============ دخول البيت ============ */
function enter(code, isNew) {
  store.set('house', code);
  if (preview) { scene.remove(preview.root); preview = null; }
  $('lobby').classList.add('hide'); $('hud').classList.remove('hide');
  $('hudCode').textContent = code;
  controls.autoRotate = false;
  me = new Character({ g: profile.g, look: profile.look, name: profile.name });
  const spawn = store.get('pos_' + code, null);
  if (spawn && grid.freeAt(spawn[0], spawn[1])) me.place(spawn[0], spawn[1], Math.PI); else me.place(-4 + (profile.g === 'f' ? .6 : -.6), 8, Math.PI);
  scene.add(me.root);
  me.tag = makeTag(profile.name);
  inGame = true;
  net.start && net.start();
  publish({});
  net.onPlayers(onPlayers);
  net.onChat(onChat);
  net.onEvent(onEvent);
  net.onShared((k, v) => { shared[k] = v; if (k === 'tv') setTV(v); });
  controls.target.set(-1.5, 0, 3);
  camera.position.set(-1.5 + 7, 15, 3 + 15);
  if (isNew && !net.offline) setTimeout(showCode, 600);
  if (net.offline) { setPartner(false, 'لوحدك (وضع تجربة)'); toast('اضغط على الأرض عشان تمشي، وعلى أي حاجة عشان تتفاعل معاها 👆', 4500); }
  else toast('اضغط على الأرض تمشي، وعلى أي حاجة تتفاعل معاها 👆', 4000);
}

function publish(extra) {
  Object.assign(state, extra);
  state.seq++;
  const p = me.pose ? { x: me.pose.backX, z: me.pose.backZ } : { x: me.pos.x, z: me.pos.z };
  const data = {
    name: profile.name, g: profile.g, look: profile.look,
    x: +p.x.toFixed(2), z: +p.z.toFixed(2), ry: +me.yaw.toFixed(2),
    act: state.act || null, obj: state.obj || null, sp: state.sp || 0, seq: state.seq,
    path: extra.path ? extra.path.map(q => [+q[0].toFixed(2), +q[1].toFixed(2)]) : null,
    face: state.face || null, fx: state.fx || null,
  };
  net.me(data);
  if (!extra.path) store.set('pos_' + store.get('house'), [data.x, data.z]);
}

/* ============ اللاعب التاني ============ */
function partner() { for (const [uid, o] of others) if (o.data?.on) return { uid, ...o }; return null; }
function setPartner(on, text) {
  $('partner').querySelector('.dot').classList.toggle('on', on);
  $('partner').querySelector('span').textContent = text;
}
function onPlayers(all) {
  let anyOn = false, label = 'مستني حبيبك…';
  for (const [uid, d] of Object.entries(all)) {
    if (uid === net.uid) continue;
    let o = others.get(uid);
    if (o && o.char.g !== d.g) { scene.remove(o.char.root); o.tag.el.remove(); others.delete(uid); o = null; }
    if (!o) {
      const char = new Character({ g: d.g, look: d.look, name: d.name });
      char.place(d.x ?? -4, d.z ?? 8, d.ry ?? 0); scene.add(char.root);
      o = { char, data: d, seq: -1, tag: makeTag(d.name), fxn: null, wasOn: null };
      others.set(uid, o);
    }
    o.data = d;
    o.char.setLook(d.look || {});
    o.tag.nm.textContent = d.name || '…';
    if (d.on) { anyOn = true; label = `${d.name} في البيت ❤️`; }
    if (o.wasOn !== d.on) {
      if (o.wasOn === false && d.on) toast(`${d.name} دخل البيت 🏠`);
      o.wasOn = !!d.on; o.seq = -1;
      if (!d.on) { sleepAway(o); continue; }
    }
    if (!d.on) continue;
    if (d.seq !== o.seq) { o.seq = d.seq; applyRemote(o, d); }
    if (d.fx && d.fx.n !== o.fxn) { if (o.fxn !== null) flyEmoji(o.char, d.fx.e); o.fxn = d.fx.n; }
  }
  if (!net.offline) setPartner(anyOn, anyOn ? label : (others.size ? 'حبيبك مش أونلاين 💤' : 'ابعت الكود لحبيبك 🔑'));
}
function sleepAway(o) {
  const bed = world.items.bed, sp = bed.spots[o.data.g === 'f' ? 1 : 0];
  o.char.path = []; o.char.place(sp.ax, sp.az); o.char.setPose('sleep', sp);
  o.tag.emo.textContent = '💤';
}
function applyRemote(o, d) {
  const c = o.char;
  const finish = () => {
    if (d.act && d.obj && world.items[d.obj]) {
      const sp = world.items[d.obj].spots[d.sp || 0] || world.items[d.obj].spots[0];
      c.setPose(d.act, sp);
    } else if (d.act) { c.act(d.act); if (d.face) c.face(d.face[0], d.face[1]); }
    else { c.clearPose(); c.mode = 'idle'; }
    o.tag.emo.textContent = actEmoji(d.act);
  };
  c.clearPose();
  if (d.path && d.path.length > 1) {
    const s = d.path[0];
    if (Math.hypot(c.pos.x - s[0], c.pos.z - s[1]) > 1.2) c.place(s[0], s[1]);
    c.walk([[c.pos.x, c.pos.z], ...d.path.slice(1)], finish);
    o.tag.emo.textContent = '';
  } else if (Math.hypot(c.pos.x - d.x, c.pos.z - d.z) > .25) {
    const p = grid.find(c.pos.x, c.pos.z, d.x, d.z);
    if (p && Math.hypot(c.pos.x - d.x, c.pos.z - d.z) < 25) c.walk(p, finish); else { c.place(d.x, d.z, d.ry); finish(); }
  } else finish();
}

/* ============ أفعال ============ */
const EMO = { sit: '', watch: '📺', nap: '💤', sleep: '💤', lie: '😌', dine: '🍽️', eat: '😋', drink: '🥤', cook: '🍳', dishes: '🧽', wash: '🪥', laundry: '🧺', water: '💧', shower: '🚿', toilet: '🚽', dance: '🎶', hug: '🤗', hand: '🤝', laugh: '😂', wave: '👋' };
const actEmoji = a => EMO[a] || '';
const TIMED = { eat: 6, drink: 4, cook: 9, dishes: 8, wash: 5, laundry: 5, water: 5, shower: 8, toilet: 5, wave: 2.5, laugh: 3, hug: 5 };
const SAY = { eat: 'تسلم إيدك يا تلاجة 😂', cook: 'ريحة الأكل تجنن!', shower: 'آآه انتعشت 🚿', water: 'الورد هيفرح 🌷', dishes: 'المطبخ بقى بيلمع ✨' };

function cancelTimed() { if (actTimer) { clearTimeout(actTimer); actTimer = null; } }
function goIdle(pub = true) { cancelTimed(); me.clearPose(); me.mode = 'idle'; me.tag.emo.textContent = ''; if (pub) publish({ act: null, obj: null, face: null }); }
function startTimed(kind) {
  cancelTimed();
  if (TIMED[kind]) actTimer = setTimeout(() => { actTimer = null; if (SAY[kind]) bubble(me, SAY[kind]); goIdle(); }, TIMED[kind] * 1000);
}

function walkTo(x, z, then, extra = {}) {
  cancelTimed();
  const start = me.pose ? [me.pose.backX, me.pose.backZ] : [me.pos.x, me.pos.z];
  me.clearPose();
  const path = grid.find(start[0], start[1], x, z);
  if (!path) { toast('مش عارف أوصل هناك 🤷'); return false; }
  me.tag.emo.textContent = '';
  me.walk(path, then);
  publish({ path, act: null, obj: null, face: null, ...extra });
  return true;
}

function useItem(item, action) {
  followHand = false;
  if (action.id === 'tvToggle') {
    walkTo(item.spots[0].ax, item.spots[0].az, () => { me.face(item.x, item.z); net.setShared('tv', !shared.tv); if (net.offline) setTV(!shared.tv); publish({}); });
    return;
  }
  if (action.id === 'outfit') {
    walkTo(item.spots[0].ax, item.spots[0].az, () => { me.face(item.x, item.z); openWardrobe(); publish({}); });
    return;
  }
  // اختار مكان فاضي
  const p = partner();
  let sp = 0;
  if (item.spots.length > 1 && p && p.data.obj === item.id) sp = (p.data.sp || 0) === 0 ? 1 : 0;
  else if (item.spots.length > 1) {
    const d = item.spots.map(s => Math.hypot(s.ax - me.pos.x, s.az - me.pos.z));
    sp = d[1] < d[0] ? 1 : 0;
  }
  const spot = item.spots[sp];
  let kind = action.id;
  if (kind === 'watch' && !shared.tv) { net.setShared('tv', true); if (net.offline) setTV(true); }
  walkTo(spot.ax, spot.az, () => {
    me.setPose(kind, spot);
    me.tag.emo.textContent = actEmoji(kind);
    publish({ act: kind, obj: item.id, sp });
    startTimed(kind);
  }, { act: kind, obj: item.id, sp });
}

function emote(e) {
  $('emotes').classList.add('hide');
  const p = partner();
  if (e === 'stop') { followHand = false; goIdle(); return; }
  if (e === 'heart' || e === 'kiss') {
    const em = e === 'heart' ? '❤️' : '😘';
    flyEmoji(me, em); publish({ fx: { e: em, n: Math.random() } });
    return;
  }
  if (e === 'dance' || e === 'wave' || e === 'laugh') {
    followHand = false; cancelTimed(); me.clearPose(); me.act(e); me.tag.emo.textContent = actEmoji(e);
    publish({ act: e, obj: null }); startTimed(e); return;
  }
  if (!p) { toast(net.offline ? 'محتاج حبيبك يكون أونلاين 💔' : 'حبيبك مش أونلاين دلوقتي 💔'); return; }
  const pc = p.char;
  const ppos = pc.pose ? { x: pc.pose.backX, z: pc.pose.backZ } : pc.pos;
  if (e === 'hug') {
    followHand = false;
    let dx = me.pos.x - ppos.x, dz = me.pos.z - ppos.z, L = Math.hypot(dx, dz) || 1;
    const tx = ppos.x + dx / L * .5, tz = ppos.z + dz / L * .5;
    walkTo(tx, tz, () => {
      me.face(ppos.x, ppos.z); me.act('hug'); me.tag.emo.textContent = '🤗';
      publish({ act: 'hug', face: [ppos.x, ppos.z] });
      net.event(p.uid, { type: 'hug', x: me.pos.x, z: me.pos.z, name: profile.name });
      startTimed('hug');
    });
  }
  if (e === 'hand') {
    followHand = !followHand;
    if (followHand) { net.event(p.uid, { type: 'hand', name: profile.name }); toast('ماسك إيده 🤝 امشوا مع بعض'); followTimer = 0; }
    else goIdle();
  }
}

function onEvent(ev) {
  if (ev.type === 'hug') {
    cancelTimed(); me.clearPose(); me.path = [];
    me.face(ev.x, ev.z); me.act('hug'); me.tag.emo.textContent = '🤗';
    publish({ act: 'hug', obj: null, face: [ev.x, ev.z] });
    startTimed('hug');
    toast(`${ev.name} حضنك 🤗`);
  }
  if (ev.type === 'hand') toast(`${ev.name} مسك إيدك 🤝`);
}

function updateFollow(dt) {
  if (!followHand) return;
  const p = partner(); if (!p) { followHand = false; return; }
  followTimer -= dt; if (followTimer > 0) return; followTimer = .5;
  const pc = p.char, y = pc.yaw;
  const sx = pc.pos.x + Math.cos(y) * -.5, sz = pc.pos.z - Math.sin(y) * -.5;
  const d = Math.hypot(me.pos.x - sx, me.pos.z - sz);
  if (d > .45 && grid.freeAt(sx, sz)) {
    const path = grid.find(me.pos.x, me.pos.z, sx, sz);
    if (path) { me.clearPose(); me.walk(path, () => { me.act('hand'); me.targetYaw = pc.yaw; }); publish({ path, act: 'hand', obj: null }); }
  } else if (me.mode === 'idle' || me.mode === 'hand') { me.mode = 'hand'; me.targetYaw = pc.yaw; }
}

/* ============ التلفزيون ============ */
let tvT = 0;
function setTV(on) {
  world.tv.on = on;
  const m = world.tv.mat;
  if (on) { m.map = world.tv.scr.texture; m.color.set('#ffffff'); } else { m.map = null; m.color.set('#0a0a0a'); }
  m.needsUpdate = true;
}
function drawTV(t) {
  const { ctx: g, canvas: c, texture } = world.tv.scr, W = c.width, Hh = c.height;
  const sc = Math.floor(t / 6) % 3;
  if (sc === 0) { // كرتون: سما وشمس
    const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#5ec8ff'); gr.addColorStop(1, '#c9f0ff'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(200, 34, 20, 0, 7); g.fill();
    g.fillStyle = '#4caf50'; g.fillRect(0, 110, W, 34);
    const x = (t * 60) % (W + 60) - 30; g.fillStyle = '#e2574c'; g.fillRect(x, 86, 40, 24); g.fillStyle = '#222'; g.beginPath(); g.arc(x + 9, 112, 6, 0, 7); g.arc(x + 31, 112, 6, 0, 7); g.fill();
  } else if (sc === 1) { // ماتش
    g.fillStyle = '#2e8b3a'; g.fillRect(0, 0, W, Hh);
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(8, 8, W - 16, Hh - 16); g.beginPath(); g.moveTo(W / 2, 8); g.lineTo(W / 2, Hh - 8); g.stroke(); g.beginPath(); g.arc(W / 2, Hh / 2, 18, 0, 7); g.stroke();
    const bx = W / 2 + Math.sin(t * 1.3) * 90, by = Hh / 2 + Math.cos(t * 1.9) * 40;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 4, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(8, 8, 60, 16); g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.fillText('1 - 0', 20, 20);
  } else { // أغاني
    g.fillStyle = '#1b1030'; g.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 16; i++) { const h = (Math.sin(t * 5 + i * .7) + 1) * 30 + 6; g.fillStyle = `hsl(${(i * 22 + t * 40) % 360},80%,60%)`; g.fillRect(10 + i * 15, Hh - 12 - h, 10, h); }
  }
  texture.needsUpdate = true;
}

/* ============ الملابس ============ */
function openWardrobe() {
  const rows = [['البشرة', SKIN, 'skin'], ['الشعر', HAIR, 'hair'], ['التيشيرت', SHIRT, 'shirt'], [profile.g === 'f' ? 'الجيبة' : 'البنطلون', PANTS, 'pants']];
  modal(`<h3 style="margin:0 0 6px">👕 غيّر لبسك</h3>` + rows.map(([l, list, k]) => `<div class="lbl">${l}</div><div class="sw" data-k="${k}">${list.map(c => `<button style="background:${c}" data-c="${c}" class="${profile.look[k] === c ? 'on' : ''}"></button>`).join('')}</div>`).join(''));
  $('modalBody').querySelectorAll('.sw').forEach(sw => sw.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    profile.look[sw.dataset.k] = b.dataset.c; sw.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    me.setLook(profile.look); store.set('profile', profile); publish({});
  });
}

/* ============ الشات ============ */
let unread = 0;
function onChat(m) {
  const mine = m.uid === net.uid;
  const el = document.createElement('div');
  el.className = 'm' + (mine ? ' me' : '');
  el.innerHTML = `<small>${esc(m.name)}</small>`;
  el.appendChild(document.createTextNode(m.text));
  const log = $('chatLog'); log.appendChild(el); log.scrollTop = log.scrollHeight;
  const fresh = !m.t || Math.abs(Date.now() - m.t) < 15000;
  if (!fresh) return;
  const ch = mine ? me : [...others.entries()].find(([u]) => u === m.uid)?.[1]?.char;
  if (ch) bubble(ch, m.text);
  if (!mine && $('chat').classList.contains('hide')) { unread++; $('chatBadge').textContent = unread; $('chatBadge').classList.remove('hide'); }
}
$('chatForm').onsubmit = e => {
  e.preventDefault();
  const t = $('chatInput').value.trim(); if (!t) return;
  net.chat(t.slice(0, 300), profile.name); $('chatInput').value = '';
};
$('btnChat').onclick = () => {
  $('chat').classList.toggle('hide'); $('emotes').classList.add('hide');
  unread = 0; $('chatBadge').classList.add('hide');
  if (!$('chat').classList.contains('hide')) { const l = $('chatLog'); l.scrollTop = l.scrollHeight; if (!isMobile) $('chatInput').focus(); }
};
$('chatClose').onclick = () => $('chat').classList.add('hide');
$('btnEmotes').onclick = () => { $('emotes').classList.toggle('hide'); $('chat').classList.add('hide'); };
$('emotes').onclick = e => { const b = e.target.closest('button'); if (b) emote(b.dataset.e); };
let follow = false;
$('btnFollow').onclick = () => { follow = !follow; $('btnFollow').classList.toggle('on', follow); toast(follow ? 'الكاميرا ماشية وراك 🎯' : 'الكاميرا حرة'); };
$('btnCode').onclick = () => showCode();

/* ============ الأسماء والفقاعات فوق الراس ============ */
function makeTag(name) {
  const el = document.createElement('div'); el.className = 'tag';
  el.innerHTML = `<div class="bub hide"></div><div class="emo"></div><div class="nm"></div>`;
  $('labels').appendChild(el);
  const t = { el, bub: el.querySelector('.bub'), emo: el.querySelector('.emo'), nm: el.querySelector('.nm'), timer: 0 };
  t.nm.textContent = name;
  return t;
}
function bubble(ch, text) {
  const t = ch === me ? me.tag : [...others.values()].find(o => o.char === ch)?.tag; if (!t) return;
  t.bub.textContent = text; t.bub.classList.remove('hide');
  clearTimeout(t.timer); t.timer = setTimeout(() => t.bub.classList.add('hide'), 6000);
}
const v3 = new THREE.Vector3();
function screenOf(ch, y = 2.05) {
  v3.set(ch.pos.x, (ch.pose && ['sleep', 'lie', 'nap'].includes(ch.mode)) ? ch.pos.y + .7 : ch.pos.y + y * (ch.g === 'f' ? .95 : 1) - (['sit', 'watch', 'dine', 'toilet'].includes(ch.mode) ? .45 : 0), ch.pos.z);
  v3.project(camera);
  return { x: (v3.x * .5 + .5) * innerWidth, y: (-v3.y * .5 + .5) * innerHeight, vis: v3.z < 1 };
}
function updateTags() {
  const list = me ? [[me, me.tag], ...[...others.values()].map(o => [o.char, o.tag])] : [];
  for (const [ch, t] of list) {
    const s = screenOf(ch);
    t.el.style.display = s.vis ? '' : 'none';
    t.el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%,-100%)`;
  }
}
function flyEmoji(ch, e) {
  for (let i = 0; i < 6; i++) setTimeout(() => {
    const s = screenOf(ch, 1.8);
    const el = document.createElement('div'); el.className = 'fly'; el.textContent = e;
    el.style.left = (s.x - 13 + (Math.random() - .5) * 40) + 'px'; el.style.top = s.y + 'px';
    el.style.setProperty('--dx', ((Math.random() - .5) * 60) + 'px');
    $('labels').appendChild(el); setTimeout(() => el.remove(), 2000);
  }, i * 150);
}

/* ============ الضغط على الشاشة ============ */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; hideMenu(); });
canvas.addEventListener('pointerup', e => {
  if (!down || !inGame) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t;
  down = null;
  if (moved > 10 || dt > 450) return;
  tap(e.clientX, e.clientY);
});
function tap(x, y) {
  $('emotes').classList.add('hide');
  ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects([...world.pickables, ...world.floors], false);
  for (const h of hits) {
    if (!h.object.visible) continue;
    const id = h.object.userData.item;
    if (id) { showMenu(world.items[id], x, y); return; }
    if (h.object.userData.floor) {
      followHand = false;
      walkTo(h.point.x, h.point.z, () => { me.tag.emo.textContent = ''; publish({}); });
      ripple(h.point);
      return;
    }
  }
}
function showMenu(item, x, y) {
  const m = $('menu');
  m.innerHTML = `<h4>${esc(item.name)}</h4>` + item.actions.map((a, i) => `<button data-i="${i}" ${a.disabled ? 'disabled' : ''}>${esc(a.label)}</button>`).join('');
  m.classList.remove('hide');
  const w = m.offsetWidth, h = m.offsetHeight;
  const cx = Math.min(Math.max(x, w / 2 + 8), innerWidth - w / 2 - 8), cy = Math.min(Math.max(y, h / 2 + 60), innerHeight - h / 2 - 90);
  m.style.left = (cx - w / 2) + 'px'; m.style.top = (cy - h / 2) + 'px';
  m.onclick = e => { const b = e.target.closest('button[data-i]'); if (!b) return; hideMenu(); useItem(item, item.actions[+b.dataset.i]); };
}
function hideMenu() { $('menu').classList.add('hide'); }
// علامة مكان الضغطة
const ringM = new THREE.Mesh(new THREE.RingGeometry(.18, .26, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
ringM.rotation.x = -Math.PI / 2; scene.add(ringM);
let ringT = 0;
function ripple(p) { ringM.position.set(p.x, .07, p.z); ringT = 1; }

/* ============ رسائل ============ */
let toastT = 0;
function toast(t, ms = 2600) { const el = $('toast'); el.textContent = t; el.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.add('hide'), ms); }
function modal(html) { $('modalBody').innerHTML = html; $('modal').classList.remove('hide'); }
$('modalClose').onclick = () => $('modal').classList.add('hide');
function showCode() {
  const code = store.get('house');
  const link = location.origin + location.pathname + '?h=' + code;
  modal(`<h3 style="margin:0">🔑 كود بيتكم</h3><div class="codebig">${esc(code)}</div>
    <p style="margin:0;color:var(--muted)">ابعت الكود ده لحبيبك، يفتح اللعبة ويكتبه في "كود البيت". محدش يقدر يدخل بيتكم من غير الكود ده.</p>
    <button class="btn primary" id="shareBtn">ابعت اللينك 📤</button><button class="btn" id="copyBtn">انسخ الكود</button>`);
  $('copyBtn').onclick = async () => { try { await navigator.clipboard.writeText(code); toast('اتنسخ ✅'); } catch { toast(code); } };
  $('shareBtn').onclick = async () => {
    const text = `تعالى نلعب في بيتنا 🏠❤️ الكود: ${code}`;
    if (navigator.share) { try { await navigator.share({ title: 'بيتنا', text, url: link }); } catch { } }
    else { try { await navigator.clipboard.writeText(text + '\n' + link); toast('اتنسخ اللينك ✅'); } catch { toast(link, 5000); } }
  };
}

/* ============ اللوب ============ */
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth < innerHeight ? 50 : 38;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const clock = new THREE.Clock();
let skyT = 0;
function frame() {
  const dt = Math.min(clock.getDelta(), .1), t = clock.elapsedTime;
  if ((skyT -= dt) <= 0) { updateSky(); skyT = 5; }
  if (me) me.update(dt);
  if (preview) preview.update(dt);
  others.forEach(o => o.char.update(dt));
  updateFollow(dt);
  if (follow && me) { controls.target.lerp(v3.set(me.pos.x, 0, me.pos.z), Math.min(1, dt * 3)); }
  // ميتعداش حدود الجنينة
  controls.target.x = Math.max(-16, Math.min(16, controls.target.x));
  controls.target.z = Math.max(-11, Math.min(17, controls.target.z));
  controls.target.y = 0;
  controls.update();
  updateWalls(world, camera, dt);
  if (world.tv.on && (tvT += dt) > .08) { tvT = 0; drawTV(t); }
  tvLight.intensity = world.tv.on ? 1.5 + Math.sin(t * 7) * .4 : 0;
  if (world.pot) world.pot.position.y = .94 + 0.07 + ((me?.mode === 'cook' || [...others.values()].some(o => o.char.mode === 'cook')) ? Math.abs(Math.sin(t * 9)) * .01 : 0);
  if (ringT > 0) { ringT -= dt * 1.6; ringM.material.opacity = Math.max(0, ringT); ringM.scale.setScalar(1 + (1 - ringT) * .8); }
  renderer.render(scene, camera);
  updateTags();
  requestAnimationFrame(frame);
}

/* ============ تشغيل ============ */
(async () => {
  updateSky();
  requestAnimationFrame(frame);
  try {
    net = await Promise.race([createNet(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 15000))]);
    myUid = net.uid;
  }
  catch (e) {
    console.error(e);
    $('lobbyMsg').textContent = 'مش قادر أتصل بالسيرفر (' + (e.code || e.message) + ')، فهتلعب تجربة لوحدك. اتأكد من النت وجرّب تاني';
    net = new LocalNet();
  }
  $('loading').classList.add('hide');
  initLobby();
  if (params.has('debug')) window.__g = { get me() { return me; }, world, useItem, emote, camera, controls, tap, scene, others, setTV, onPlayers, onChat, onEvent, get net() { return net; } };
  if (params.has('auto')) { $('pName').value = params.get('auto'); $('btnCreate').click(); }
})();
