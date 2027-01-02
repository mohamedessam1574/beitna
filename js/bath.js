// 🚿 الحمام بجد: حنفية سخن وساقع ومية بتنزل نقط ورذاذ، بخار بيغبّش المراية والإزاز وبيروق بعد شوية،
// شامبو ورغوة وشطف، فوطة وشعر مبلول وأثر رجلين بيختفي، تليّفوا لبعض وتغسلوا شعر بعض،
// بانيو برغوة وبطة صفرا، سشوار وفوطة وبُرنس، وتغسلوا سنانكم مع بعض قدام المراية.
// كل ده متزامن أونلاين، والشكل محترم دايماً: إزاز مغبّش، فوط، ورغوة.
import { K } from './kind.js?v=265';
import * as THREE from 'three';
import { shell } from './soft.js?v=265';
import { wear, wearDbg } from './wear.js?v=265';
import { makeMirror } from './mirror.js?v=265';

const SHOWER = ['shower', 'shampoo', 'rinse', 'selfscrub', 'scrub', 'hairwash'];
const WETFEET = 40000, WETHAIR = 5 * 60000, TOWEL_MS = 4 * 60000, ROBE_MS = 12 * 60000;
const CLEAN_DECAY = 36 * 3600 * 1000, FILL = 14000, DRAIN = 9000, TUB_COOL = 20 * 60000;
const TEMPS = { cold: { n: 'ساقع', ic: '❄️', v: .12 }, warm: { n: 'دافي', ic: '🌡️', v: .55 }, hot: { n: 'سخن', ic: '🔥', v: .9 } };
const tempKey = v => v < .35 ? 'cold' : v < .75 ? 'warm' : 'hot';

export function initBath(ctx) {
  const { scene, net, world, toast, sfx, loopOn, loopOff, esc } = ctx;
  const now = () => net.now(), uid = () => net.uid || 'me', me = () => ctx.me(), st = () => ctx.state();
  const I = world.items, mob = ctx.mobile, M = world.M;
  const pron = g => g === 'f' ? 'ها' : 'ه', vf = (g, m, f) => g === 'f' ? f : m;
  const day = () => ctx.today();
  const mem = (key, text) => net.tx('album/' + key, cur => cur ? undefined : { text, t: now() }).then(r => r && r.committed && toast('📸 اتسجلت في ألبومكم', 2200));
  const myName = () => ctx.myName(), myG = () => ctx.myG(), mate = () => ctx.partnerHere();
  let shw = null, tub = null, clean = {}, flow = 0, barSig = '', refreshT = 0;
  let myTemp = (() => { try { return +(localStorage.getItem('beitna_btemp') ?? .55); } catch { return .55; } })();
  let steam = 0, mirrorFog = 0, glassFog = 0, wTray = 0, wFront = 0, wTub = 0, lowWarned = false;
  let inShower = false, inTub = false, showerT = 0, tubT = 0, iTurnedOn = false, myClean = null, cleanDirty = 0, cleanT = 0;

  /* =================== أدوات =================== */
  const V = () => new THREE.Vector3();
  const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _f = V(), _p = V(), _q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  const bone = (c, n) => c.model && (c._cb || (c._cb = {}))[n] !== undefined ? c._cb[n] : c.model ? (c._cb[n] = c.model.getObjectByName(n) || null) : null;
  const wp = (c, n, out) => { const b = bone(c, n); return b ? b.getWorldPosition(out) : null; };
  const fwd = (c, out) => out.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
  const leftOf = (c, out) => out.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw));
  const ok = c => c && c.rb && c.model && c.armIK && c.root.visible;
  const home = () => ctx.place() === 'home';
  const chars = () => ctx.allChars();
  const dataOf = c => { if (c === me()) return st(); for (const o of ctx.others().values()) if (o.char === c) return o.data || {}; return {}; };
  const bathOf = c => dataOf(c).bath || null;
  const ids = new WeakMap(); let idN = 0; const idOf = c => ids.get(c) || (ids.set(c, ++idN), idN);
  const canvasTex = (w, h, draw, rep) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* =================== الإزاز المغبّش والمراية =================== */
  const fogTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#eef4f6'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) { x.fillStyle = `rgba(255,255,255,${rnd(.1, .5)})`; x.beginPath(); x.arc(rnd(0, w), rnd(0, h), rnd(.5, 2.2), 0, 7); x.fill(); }
    for (let i = 0; i < 22; i++) { const sx = rnd(0, w), sy = rnd(0, h * .7), L = rnd(30, 110); const g = x.createLinearGradient(sx, sy, sx, sy + L); g.addColorStop(0, 'rgba(180,200,210,.55)'); g.addColorStop(1, 'rgba(180,200,210,0)'); x.strokeStyle = g; x.lineWidth = rnd(1.5, 3); x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + rnd(-3, 3), sy + L); x.stroke(); x.fillStyle = 'rgba(170,195,205,.7)'; x.beginPath(); x.arc(sx, sy + L, 2.2, 0, 7); x.fill(); }
  });
  const frostMat = new THREE.MeshStandardMaterial({ color: '#f2f7f8', map: fogTex, transparent: true, opacity: 0, roughness: .35, depthWrite: false, side: THREE.DoubleSide });
  const topMat = frostMat.clone(); topMat.color.set('#e9f1f3');
  const mirrorMat = new THREE.MeshStandardMaterial({ color: '#f4f8f9', map: fogTex, transparent: true, opacity: 0, roughness: .5, depthWrite: false });
  let panes = [], top = null, showerObj = null;
  if (I.shower) {
    showerObj = I.shower.obj;
    const P = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), frostMat); m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 3; showerObj.add(m); panes.push(m); return m; };
    P(1.1, 1.9, 0, 1.05, .568, 0); P(1.1, 1.9, -.568, 1.05, 0, Math.PI / 2); P(1.1, 1.9, 0, 1.05, -.548, 0); P(1.1, 1.9, .548, 1.05, 0, Math.PI / 2);
    top = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.12), topMat); top.rotation.x = Math.PI / 2; top.position.y = 2.0; top.renderOrder = 3; showerObj.add(top);
  }
  let mirror = null, tapStream = null;
  if (I.bsink) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.58, .78), mirrorMat); m.position.set(0, 1.6, -.262); m.renderOrder = 2; I.bsink.obj.add(m);
    // 🪞 المراية بقت بتعكس بجد (كانت لوح أسود) — بتشتغل بس لما تكون قريب منها
    try {
      const sk = I.bsink;
      mirror = makeMirror(.56, .76, { res: mob ? 256 : 512, every: mob ? 2 : 1, active: () => home() && !!me() && Math.hypot(me().pos.x - sk.x, me().pos.z - sk.z) < 3.4 });
      mirror.position.set(0, 1.6, -.2635); sk.obj.add(mirror);
      // البرواز بدل اللوح الأسود
      sk.obj.traverse(o => { const pr = o.isMesh && o.geometry && o.geometry.parameters; if (pr && pr.width === .6 && pr.height === .8 && o !== mirror) o.material = new THREE.MeshStandardMaterial({ color: '#c3cbd1', metalness: .5, roughness: .35 }); });
      // بزبوز الحنفية والمية اللي نازلة منه
      const chrome = new THREE.MeshStandardMaterial({ color: '#cfd4d8', metalness: .9, roughness: .2 });
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .09, 10), chrome); sp.rotation.x = Math.PI / 2; sp.position.set(0, 1.015, -.11); sk.obj.add(sp);
      tapStream = new THREE.Mesh(new THREE.CylinderGeometry(.006, .008, .2, 8, 1, true), new THREE.MeshStandardMaterial({ color: '#dff1ff', transparent: true, opacity: .7, roughness: .05, metalness: .1, depthWrite: false }));
      tapStream.position.set(0, .91, -.068); tapStream.visible = false; sk.obj.add(tapStream);
    } catch (e) { console.warn('mirror', e); }
  }

  // حد جوه الكابينة؟ (من مكانه، مش بس من الحركة)
  const _sl = V();
  function inShowerBox(c) { if (!showerObj) return false; _sl.copy(c.root.position); showerObj.worldToLocal(_sl); return Math.abs(_sl.x) < .5 && Math.abs(_sl.z) < .5 && _sl.y < 1; }

  /* =================== المية من الدش =================== */
  // عمود مية باين نازل من راس الدش (الخطوط الرفيعة لوحدها مكانتش بتبان على الموبايل)
  let column = null;
  if (I.shower) {
    const t = canvasTex(64, 256, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { const px = rnd(0, w), py = rnd(0, h), L = rnd(18, 70); x.strokeStyle = `rgba(235,246,255,${rnd(.35, .9)})`; x.lineWidth = rnd(.8, 2); x.beginPath(); x.moveTo(px, py); x.lineTo(px, py + L); x.stroke(); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
    column = new THREE.Mesh(new THREE.CylinderGeometry(.06, .2, 1.9, 18, 1, true), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide, color: '#e6f3ff' }));
    column.position.set(.27, 1.05, -.36); column.renderOrder = 4; column.visible = false; I.shower.obj.add(column);
  }
  const ND = mob ? 46 : 90;
  const dropGeo = new THREE.BufferGeometry(), dropArr = new Float32Array(ND * 6);
  dropGeo.setAttribute('position', new THREE.BufferAttribute(dropArr, 3));
  const dropMat = new THREE.LineBasicMaterial({ color: '#d6ecff', transparent: true, opacity: .55, depthWrite: false });
  const drops = new THREE.LineSegments(dropGeo, dropMat); drops.frustumCulled = false; drops.visible = false; scene.add(drops);
  const D = Array.from({ length: ND }, () => ({ p: V(), v: V(), live: false }));
  const NS = mob ? 24 : 44;
  const splGeo = new THREE.BufferGeometry(), splArr = new Float32Array(NS * 3);
  splGeo.setAttribute('position', new THREE.BufferAttribute(splArr, 3));
  const splash = new THREE.Points(splGeo, new THREE.PointsMaterial({ color: '#eaf6ff', size: .022, transparent: true, opacity: .7, depthWrite: false }));
  splash.frustumCulled = false; scene.add(splash);
  const SP = Array.from({ length: NS }, () => ({ p: V(), v: V(), life: 0 }));
  const headW = V(), headDir = V(), _l = V();
  function showerHead() { if (!showerObj) return null; showerObj.localToWorld(headW.set(.3, 2.03, -.4)); showerObj.localToWorld(_l.set(.12, .1, -.1)); headDir.subVectors(_l, headW).setY(0); return headW; }
  function spawnDrop(d) {
    const h = showerHead(); if (!h) return;
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * .085;
    d.p.set(h.x + Math.cos(a) * r, h.y - .02, h.z + Math.sin(a) * r);
    d.v.copy(headDir).multiplyScalar(rnd(.45, .7)); d.v.x += Math.cos(a) * rnd(.05, .4); d.v.z += Math.sin(a) * rnd(.05, .4); d.v.y = -rnd(1.8, 2.6);
    d.live = true;
  }
  function updateDrops(dt, on) {
    if (column) { column.visible = on; if (on) { column.material.map.offset.y += dt * 2.6; column.material.opacity = .5 + Math.sin(performance.now() / 90) * .05; } }
    drops.visible = on || D.some(d => d.live);
    if (!drops.visible) return;
    let i = 0;
    for (const d of D) {
      if (!d.live) { if (on && Math.random() < dt * 14) spawnDrop(d); }
      if (d.live) {
        d.v.y -= 9.8 * dt; d.p.addScaledVector(d.v, dt);
        if (d.p.y < .11) {
          const s = SP.find(x => x.life <= 0); if (s && Math.random() < .5) { s.p.set(d.p.x, .12, d.p.z); s.v.set(rnd(-.4, .4), rnd(.6, 1.3), rnd(-.4, .4)); s.life = rnd(.15, .3); }
          d.live = false; if (on) spawnDrop(d);
        }
      }
      if (d.live) { dropArr.set([d.p.x, d.p.y, d.p.z, d.p.x - d.v.x * .022, d.p.y - d.v.y * .022, d.p.z - d.v.z * .022], i * 6); }
      else dropArr.fill(0, i * 6, i * 6 + 6);
      i++;
    }
    dropGeo.attributes.position.needsUpdate = true;
    dropMat.color.set(shw && shw.temp > .7 ? '#f3f6ff' : '#d6ecff');
  }
  function updateSplash(dt) {
    let any = false;
    SP.forEach((s, i) => {
      if (s.life > 0) { s.life -= dt; s.v.y -= 9.8 * dt; s.p.addScaledVector(s.v, dt); any = true; splArr.set(s.life > 0 ? [s.p.x, Math.max(.11, s.p.y), s.p.z] : [0, -9, 0], i * 3); }
      else splArr.set([0, -9, 0], i * 3);
    });
    splash.visible = any; if (any) splGeo.attributes.position.needsUpdate = true;
  }

  /* =================== البخار =================== */
  const puffTex = canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(.55, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const NSTEAM = mob ? 7 : 12;
  const steamS = Array.from({ length: NSTEAM }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0, fog: false })); s.visible = false; s.renderOrder = 4; scene.add(s); return { s, v: V(), ph: Math.random() * 7 }; });
  // البخار بيتملا جوه الحمام بس (بنحسب حدوده من الحيطان اللي حوالين الدش)
  const room = { x0: -.85, x1: 2.85, z0: -5.85, z1: -.25 };
  function placeSteam(o, first) {
    const src = showerObj ? showerObj.getWorldPosition(_p) : _p.set(1, 0, -3);
    const near = first || Math.random() < .5;
    const up = near && shw && shw.on; // والدش شغال البخار بيطلع من فوق الكابينة
    o.s.position.set(near ? src.x + rnd(-.5, .4) : rnd(room.x0, room.x1), up ? rnd(1.5, 2.1) : rnd(.5, 1.3), near ? src.z + rnd(-.45, .45) : rnd(room.z0, room.z1));
    o.v.set(rnd(-.12, .12), rnd(.03, .1), rnd(-.12, .12));
  }
  steamS.forEach(o => placeSteam(o, true));
  function updateSteam(dt, t) {
    const hot = home() && shw && shw.on ? Math.max(0, (shw.temp - .3) / .45) : 0;
    const tubHot = tubLevel() > .5 && tubTemp() > .5 ? .5 : 0;
    const target = Math.min(1, hot + tubHot);
    if (target > steam) steam = Math.min(target, steam + dt * (.04 + .09 * hot)); else steam = Math.max(0, steam - dt / 50);
    // الإزاز والمراية بيغبّشوا بسرعة وبيروقوا بالراحة
    if (steam > mirrorFog) mirrorFog = Math.min(steam * 1.1, mirrorFog + dt / 12); else mirrorFog = Math.max(0, mirrorFog - dt / 90);
    if (steam > glassFog) glassFog = Math.min(steam * 1.2, glassFog + dt / 9); else glassFog = Math.max(0, glassFog - dt / 70);
    mirrorMat.opacity = Math.min(.9, mirrorFog * .95);
    const occ = chars().some(c => c.root.visible && (SHOWER.includes(c.mode) || inShowerBox(c)));
    const priv = occ ? .9 : 0;
    frostMat.opacity = Math.max(priv, Math.min(.85, glassFog * .9));
    topMat.opacity = occ ? .9 : 0; if (top) top.visible = occ;
    panes.forEach(p => (p.visible = frostMat.opacity > .01 && !showerObj.userData.hs));
    steamS.forEach(o => {
      o.s.visible = steam > .02 && home();
      if (!o.s.visible) return;
      o.s.position.addScaledVector(o.v, dt);
      o.s.position.x += Math.sin(t * .4 + o.ph) * dt * .05;
      const p = o.s.position;
      if (p.y > 2.4 || p.x < room.x0 || p.x > room.x1 || p.z < room.z0 || p.z > room.z1) placeSteam(o);
      const k = Math.min(1, (p.y - .4) / .5);
      o.s.material.opacity = steam * .22 * Math.max(0, k);
      o.s.scale.setScalar(1.3 + steam * 1.4 + Math.sin(t * .3 + o.ph) * .15);
    });
  }

  /* =================== الأرض المبلولة وأثر الرجلين =================== */
  const wetMat = () => new THREE.MeshStandardMaterial({ color: '#4d6b77', transparent: true, opacity: 0, roughness: .06, metalness: .25, depthWrite: false });
  const disc = (r, mat, parent, x, y, z, sx = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.scale.set(sx, sz, 1); m.renderOrder = 1; parent.add(m); return m; };
  const trayM = wetMat(), frontM = wetMat(), tubM = wetMat();
  if (showerObj) { disc(.5, trayM, showerObj, 0, .103, 0, 1.05, 1.05); disc(.42, frontM, showerObj, 0, .009, .88, 1.2, .8); }
  const prints = Array.from({ length: mob ? 14 : 22 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(.5, 12), new THREE.MeshStandardMaterial({ color: '#3e5862', transparent: true, opacity: 0, roughness: .08, metalness: .2, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.set(.085, .2, 1); m.visible = false; m.renderOrder = 1; scene.add(m); return { m, life: 0 }; });
  let printN = 0;
  const feet = new Map();
  let footprints = function (c, dt) {
    const b = bathOf(c);
    if (!b || !b.wt || b.wt < now() || c.mode !== 'walk' || !home()) { feet.delete(c); return; }
    let f = feet.get(c); if (!f) feet.set(c, f = { x: c.pos.x, z: c.pos.z, side: 0 });
    if (Math.hypot(c.pos.x - f.x, c.pos.z - f.z) < .34) return;
    f.x = c.pos.x; f.z = c.pos.z; f.side ^= 1;
    const fp = wp(c, f.side ? 'Bip01_L_Foot' : 'Bip01_R_Foot', _a) || _a.set(c.pos.x + Math.cos(c.yaw) * (f.side ? .1 : -.1), 0, c.pos.z);
    const pr = prints[printN++ % prints.length];
    pr.m.position.set(fp.x, .008, fp.z); pr.m.rotation.z = c.yaw; pr.m.visible = true;
    pr.life = 1; pr.k = Math.min(1, (b.wt - now()) / WETFEET + .2);
  };
  function updatePrints(dt) { prints.forEach(p => { if (p.life <= 0) return; p.life -= dt / 25; p.m.material.opacity = Math.max(0, p.life) * .42 * p.k; if (p.life <= 0) p.m.visible = false; }); }

  /* =================== نقط من الشعر المبلول =================== */
  const NDR = mob ? 16 : 30;
  const drGeo = new THREE.BufferGeometry(), drArr = new Float32Array(NDR * 3); drGeo.setAttribute('position', new THREE.BufferAttribute(drArr, 3));
  const dripPts = new THREE.Points(drGeo, new THREE.PointsMaterial({ color: '#cfe8ff', size: .02, transparent: true, opacity: .85, depthWrite: false })); dripPts.frustumCulled = false; scene.add(dripPts);
  const DR = Array.from({ length: NDR }, () => ({ p: V(), vy: 0, live: false }));
  const dripT = new Map();
  function drips(c, dt) {
    const b = bathOf(c), wet = b && b.wh && b.wh > now() && c.root.visible && !SHOWER.includes(c.mode) && c.mode !== 'soak';
    // الشعر بينشف بالتدريج والسشوار أو الفوطة شغالين
    const drying = c.mode === 'dry' ? 1 / 9.5 : c.mode === 'towdry' ? 1 / 6.5 : chars().some(o => (o.mode === 'dryp' || o.mode === 'towp') && targetOf(o) === c) ? 1 / 9.5 : 0;
    c._dryP = wet ? Math.min(1, (c._dryP || 0) + drying * dt) : 0;
    c.setWetHair && c.setWetHair(b && b.wh && b.wh > now() ? Math.min(1, (b.wh - now()) / 60000 + .3) * (1 - c._dryP) : 0);
    if (!wet || c._dryP > .5) return;
    let t = (dripT.get(c) || 0) - dt; if (t > 0) { dripT.set(c, t); return; }
    dripT.set(c, rnd(.35, .9));
    const h = wp(c, 'Bip01_Head', _a); if (!h) return;
    const d = DR.find(x => !x.live); if (!d) return;
    leftOf(c, _b); fwd(c, _c);
    d.p.copy(h).addScaledVector(_b, rnd(-.09, .09)).addScaledVector(_c, rnd(-.1, -.02)); d.p.y -= .08; d.vy = 0; d.live = true;
  }
  function updateDrips(dt) {
    let any = false;
    DR.forEach((d, i) => { if (d.live) { d.vy -= 9.8 * dt; d.p.y += d.vy * dt; if (d.p.y < .015) d.live = false; } any = any || d.live; drArr.set(d.live ? [d.p.x, d.p.y, d.p.z] : [0, -9, 0], i * 3); });
    dripPts.visible = any; if (any) drGeo.attributes.position.needsUpdate = true;
  }

  /* =================== الرغوة =================== */
  const foamGeo = new THREE.SphereGeometry(1, 10, 8), foamMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .55, emissive: '#ffffff', emissiveIntensity: .08 });
  const foamOf = new Map();   // c -> {hair, back, hm, bm}
  const _m4 = new THREE.Matrix4(), _s = V(), _pos = V();
  const HAIR_PTS = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2 * 2.3, r = .04 + (i % 4) * .022; return [Math.cos(a) * r, .1 + (i % 3) * .018 - r * .25, Math.sin(a) * r - .015, .03 + (i % 5) * .006]; });
  const BACK_PTS = Array.from({ length: 18 }, (_, i) => [((i % 6) - 2.5) * .05 + rnd(-.012, .012), (Math.floor(i / 6) - 1) * .09 + rnd(-.02, .02), rnd(.025, .04)]);
  function foamFor(c) {
    let f = foamOf.get(c);
    if (!f) {
      f = { hair: 0, back: 0, hm: new THREE.InstancedMesh(foamGeo, foamMat, HAIR_PTS.length), bm: new THREE.InstancedMesh(foamGeo, foamMat, BACK_PTS.length) };
      [f.hm, f.bm].forEach(m => { m.frustumCulled = false; m.visible = false; m.castShadow = false; scene.add(m); });
      foamOf.set(c, f);
    }
    return f;
  }
  const underWater = c => shw && shw.on && dataOf(c).obj === 'shower' && SHOWER.includes(c.mode) && (dataOf(c).sp || 0) === 0;
  const near = (a, b, r) => Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < r;
  function updateFoam(c, dt, t) {
    const f = foamFor(c), all = chars();
    const washedBy = all.find(o => o !== c && o.mode === 'hairwash' && near(o, c, 1.0));
    const scrubbedBy = all.find(o => o !== c && o.mode === 'scrub' && near(o, c, 1.0));
    if (c.mode === 'shampoo' || washedBy) f.hair = Math.min(1, f.hair + dt / 3.5);
    else if (c.mode === 'rinse') f.hair = Math.max(0, f.hair - dt / 2.2);
    else if (underWater(c)) f.hair = Math.max(0, f.hair - dt / 9);
    if (c.mode === 'selfscrub' || scrubbedBy) f.back = Math.min(1, f.back + dt / 4.5);
    else if (c.mode === 'rinse') f.back = Math.max(0, f.back - dt / 2.5);
    else if (underWater(c)) f.back = Math.max(0, f.back - dt / 10);
    if (!SHOWER.includes(c.mode)) { f.hair = Math.max(0, f.hair - dt / 2); f.back = Math.max(0, f.back - dt / 2); }
    const vis = c.root.visible && home();
    // على الراس
    const h = vis && f.hair > .02 && bone(c, 'Bip01_Head');
    f.hm.visible = !!h;
    if (h) {
      h.getWorldPosition(_a); fwd(c, _c); leftOf(c, _b);
      HAIR_PTS.forEach(([x, y, z, r], i) => {
        const k = Math.min(1, f.hair * 1.6 - (i / HAIR_PTS.length) * .5);
        _pos.copy(_a).addScaledVector(_b, x).addScaledVector(_c, z); _pos.y += y + Math.sin(t * 3 + i) * .003;
        _s.setScalar(Math.max(.0001, r * k)); _s.y *= .8;
        f.hm.setMatrixAt(i, _m4.compose(_pos, _q.identity(), _s));
      });
      f.hm.instanceMatrix.needsUpdate = true;
    }
    // على الضهر والكتاف
    const sp = vis && f.back > .02 && bone(c, 'Bip01_Spine2');
    f.bm.visible = !!sp;
    if (sp) {
      sp.getWorldPosition(_a); fwd(c, _c); leftOf(c, _b);
      BACK_PTS.forEach(([x, y, r], i) => {
        const k = Math.min(1, f.back * 1.5 - (i / BACK_PTS.length) * .45);
        _pos.copy(_a).addScaledVector(_b, x).addScaledVector(_c, -.115 - Math.abs(x) * .3); _pos.y += y - .05;
        _s.setScalar(Math.max(.0001, r * k));
        f.bm.setMatrixAt(i, _m4.compose(_pos, _q.identity(), _s));
      });
      f.bm.instanceMatrix.needsUpdate = true;
    }
  }

  /* =================== الفوطة والبُرنس =================== */
  const terry = (col, band) => canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = col; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.07)'; x.fillRect(rnd(0, w), rnd(0, h), 1.5, 1.5); }
    if (band) { x.fillStyle = band; x.fillRect(0, h * .1, w, h * .06); x.fillRect(0, h * .84, w, h * .06); }
  }, [3, 1]);
  const TOWEL = { m: new THREE.MeshStandardMaterial({ map: terry('#f4f1ea', '#8fb0c9'), roughness: .95, side: THREE.DoubleSide }), f: new THREE.MeshStandardMaterial({ map: terry('#f6e7ea', '#d98fa6'), roughness: .95, side: THREE.DoubleSide }) };
  const ROBE = { m: new THREE.MeshStandardMaterial({ map: terry('#4f6687'), roughness: .95, side: THREE.DoubleSide }), f: new THREE.MeshStandardMaterial({ map: terry('#f1c6d2'), roughness: .95, side: THREE.DoubleSide }) };
  const wrapGeo = new THREE.CylinderGeometry(1, 1.06, 1, 22, 1, true), sleeveGeo = new THREE.CylinderGeometry(1, 1.15, 1, 12, 1, true), ringGeo = new THREE.TorusGeometry(1, .22, 8, 22), knotGeo = new THREE.SphereGeometry(1, 10, 8);
  const wraps = new Map();
  function wrapFor(c, kind, g) {
    let w = wraps.get(c);
    if (w && w.kind !== kind + g) { w.g.parent && scene.remove(w.g); w = null; }
    if (!w) {
      const mat = kind === 'r' ? ROBE[g] : TOWEL[g], grp = new THREE.Group();
      const body = new THREE.Mesh(wrapGeo, mat); grp.add(body);
      const knot = new THREE.Mesh(knotGeo, mat); grp.add(knot);
      const parts = { body, knot };
      if (kind === 'r') { parts.sl = [new THREE.Mesh(sleeveGeo, mat), new THREE.Mesh(sleeveGeo, mat)]; parts.collar = new THREE.Mesh(ringGeo, mat); parts.belt = new THREE.Mesh(ringGeo, mat); grp.add(...parts.sl, parts.collar, parts.belt); }
      grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      scene.add(grp); w = { kind: kind + g, g: grp, ...parts }; wraps.set(c, w);
    }
    return w;
  }
  // اسطوانة من نقطة لنقطة بعرض rx (يمين وشمال) و rz (قدام وورا)
  function span(m, A, B, rx, rz, yaw) {
    _d.subVectors(A, B); const L = _d.length(); if (L < 1e-3) return;
    m.position.addVectors(A, B).multiplyScalar(.5);
    _d.normalize(); _q.setFromUnitVectors(UP, _d);
    m.quaternion.setFromAxisAngle(UP, yaw).premultiply(_q);
    m.scale.set(rx, L, rz);
  }
  function updateWrap(c) {
    const b = bathOf(c); let kind = b && b.tw && (!b.te || b.te > now()) ? b.tw : null;
    const g = dataOf(c).g || c.g || 'm';
    // جوه الدش: من غير هدوم البيت — ملفوف فوطة ورا الإزاز المغبّش (خيال بس، ومحترم)
    const inShower = c.root.visible && (SHOWER.includes(c.mode) && dataOf(c).obj === 'shower' || inShowerBox(c) && SHOWER.includes(c.mode));
    if (inShower) kind = 't';
    const inWater = c.mode === 'soak';
    const off = !kind || inWater || c._sleepDr || !c.root.visible || !home() || !bone(c, 'Bip01_Spine2');
    // الموديلات الحقيقية: بُرنس/فوطة متفصّلين على الجسم (wear.js)
    if (c.rb && wear(c, off ? null : kind, g)) { const w = wraps.get(c); if (w) w.g.visible = false; return; }
    if (off) { const w = wraps.get(c); if (w) w.g.visible = false; return; }
    const w = wrapFor(c, kind, g === 'f' ? 'f' : 'm'); w.g.visible = true;
    const chest = wp(c, 'Bip01_Spine2', V()), pelvis = wp(c, 'Bip01_Spine', V()), neck = wp(c, 'Bip01_Neck', V());
    const lk = wp(c, 'Bip01_L_Calf', V()), rk = wp(c, 'Bip01_R_Calf', V()), lt = wp(c, 'Bip01_L_Thigh', V()), rt = wp(c, 'Bip01_R_Thigh', V());
    if (!chest || !lk) return;
    const knees = V().addVectors(lk, rk).multiplyScalar(.5), hips = V().addVectors(lt, rt).multiplyScalar(.5);
    fwd(c, _c);
    const f = g === 'f';
    let topP, botP, rx, rz;
    if (kind === 'r') { topP = V().lerpVectors(chest, neck, .55); botP = V().lerpVectors(hips, knees, 1.35); rx = f ? .17 : .19; rz = f ? .145 : .155; }
    else if (f) { topP = V().lerpVectors(chest, neck, .18); botP = V().lerpVectors(hips, knees, .62); rx = .158; rz = .13; }
    else { topP = V().lerpVectors(pelvis, chest, .15); botP = V().lerpVectors(hips, knees, .78); rx = .17; rz = .14; }
    topP.addScaledVector(_c, f && kind !== 'r' ? .012 : 0);
    span(w.body, topP, botP, rx, rz, c.yaw);
    // عقدة الفوطة قدام
    w.knot.position.copy(kind === 'r' ? V().lerpVectors(pelvis, chest, .2) : topP).addScaledVector(_c, (kind === 'r' ? rz : rz) + .01);
    if (kind !== 'r') w.knot.position.y -= .03;
    w.knot.scale.setScalar(.028);
    if (kind === 'r') {
      [['L', 0], ['R', 1]].forEach(([s, i]) => { const u = wp(c, `Bip01_${s}_UpperArm`, V()), e = wp(c, `Bip01_${s}_Forearm`, V()), h = wp(c, `Bip01_${s}_Hand`, V()); if (u && e && h) span(w.sl[i], u, V().lerpVectors(e, h, .55), .068, .068, c.yaw); });
      w.collar.position.copy(neck).addScaledVector(_c, .01); w.collar.position.y -= .04;
      w.collar.quaternion.setFromAxisAngle(_a.set(1, 0, 0), Math.PI / 2 - .35).premultiply(_q.setFromAxisAngle(UP, c.yaw));
      w.collar.scale.set(.1, .1, .12);
      w.belt.position.lerpVectors(pelvis, chest, .2); w.belt.quaternion.setFromAxisAngle(_a.set(1, 0, 0), Math.PI / 2).premultiply(_q.setFromAxisAngle(UP, c.yaw));
      w.belt.scale.set(rx + .012, rz + .012, .06);
    }
  }

  /* =================== حاجات في الإيد =================== */
  const MATS = {};
  const mat = (cl, o = {}) => MATS[cl + JSON.stringify(o)] || (MATS[cl + JSON.stringify(o)] = new THREE.MeshStandardMaterial({ color: cl, roughness: .5, ...o }));
  const PROP = {
    loofah() {
      const g = new THREE.Group(), t = canvasTex(64, 64, (x) => { x.fillStyle = '#f08aa5'; x.fillRect(0, 0, 64, 64); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; for (let i = -64; i < 128; i += 7) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke(); } });
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.065, 2), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); b.scale.set(1, .85, 1); g.add(b);
      const fm = new THREE.Mesh(new THREE.IcosahedronGeometry(.05, 1), foamMat); fm.position.set(.02, .03, .03); fm.scale.setScalar(.8); g.add(fm); return g;
    },
    // فرشة سنان: الإيد ماسكة أولها (z=0) وراسها عند البق (z=.16) وعليها رغوة
    brush(g0) {
      const g = new THREE.Group();
      const h = new THREE.Mesh(new THREE.BoxGeometry(.013, .011, .17), mat(g0 === 'f' ? '#f07aa0' : '#3d8fd6', { roughness: .3 })); h.position.z = .075; g.add(h);
      const hd = new THREE.Mesh(new THREE.BoxGeometry(.014, .016, .03), mat('#f5f5f5', { roughness: .9 })); hd.position.set(0, .012, .15); g.add(hd);
      const fm = new THREE.Mesh(new THREE.IcosahedronGeometry(.016, 1), foamMat); fm.position.set(0, .022, .152); fm.scale.set(1, .7, 1.4); g.add(fm);
      g.userData.foam = fm;
      return g;
    },
    dryer() {
      const g = new THREE.Group(), body = mat('#2b2d33', { roughness: .35 }), acc = mat('#c94f6d', { roughness: .4 });
      // هوا سخن طالع من البوز
      const air = new THREE.Mesh(new THREE.CylinderGeometry(.03, .07, .16, 14, 1, true), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
      air.rotation.x = Math.PI / 2; air.position.z = .24; g.add(air); g.userData.air = air;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .2, 16), body); b.rotation.x = Math.PI / 2; g.add(b);
      const n = new THREE.Mesh(new THREE.CylinderGeometry(.03, .042, .06, 14), acc); n.rotation.x = Math.PI / 2; n.position.z = .125; g.add(n);
      const hd = new THREE.Mesh(new THREE.BoxGeometry(.035, .14, .04), body); hd.position.set(0, -.08, -.03); hd.rotation.x = .25; g.add(hd);
      const back = new THREE.Mesh(new THREE.CircleGeometry(.045, 16), mat('#888', { metalness: .6 })); back.position.z = -.101; back.rotation.y = Math.PI; g.add(back);
      return g;
    },
    htowel(g0) {   // فوطة ملفوفة على الراس ونازلة على الجناب (كانت لوح فوق الراس)
      const m0 = (g0 === 'f' ? TOWEL.f : TOWEL.m).clone(); m0.side = THREE.DoubleSide;
      const geo = new THREE.SphereGeometry(.142, 26, 16, 0, Math.PI * 2, 0, Math.PI * .6), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), lo = Math.max(0, .06 - y), fr = Math.max(0, Math.sin(a)), n = Math.sin(a * 6 + y * 18) * .5 + Math.sin(a * 11 - y * 25) * .5;
        const w = 1 + n * (.035 + lo * .7) + lo * .5 * (1 - fr);
        p.setXYZ(i, x * w, y * (1 + n * .03) - (fr > .55 ? -Math.max(0, .02 - y) * .9 : lo * (1.1 + n * .5) * (1 - fr)), z * w * 1.1);
      }
      geo.computeVertexNormals(); return new THREE.Mesh(geo, m0);
    },
  };
  const props = new Map();
  function propFor(c, key, make) {
    let p = props.get(c);
    if (p && p.key !== key) { scene.remove(p.obj); p = null; }
    if (!p && key) { const obj = make(); obj.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(obj); p = { key, obj }; props.set(c, p); }
    if (!key && p) { scene.remove(p.obj); props.delete(c); return null; }
    return p && p.obj;
  }
  const mouthOf = (c, out) => { const h = wp(c, 'Bip01_Head', out); if (!h) return null; fwd(c, _e); return h.addScaledVector(_e, .115).add(_f.set(0, .015, 0)); };
  const handOf = (c, s, out) => wp(c, `Bip01_${s}_Hand`, out);
  const pole = (c, side, up = 0, back = .5) => { leftOf(c, _p); if (side === 'R') _p.negate(); fwd(c, _e); return V().copy(_p).multiplyScalar(.7).addScaledVector(_e, -back).add(_f.set(0, up, 0)).normalize(); };
  const targetOf = (c, r = 1.0) => chars().filter(o => o !== c && o.root.visible).sort((a, b) => Math.hypot(a.pos.x - c.pos.x, a.pos.z - c.pos.z) - Math.hypot(b.pos.x - c.pos.x, b.pos.z - c.pos.z)).find(o => near(o, c, r));

  // الإيدين حسب اللي بتعمله (IK زي الإيد في الإيد)
  function arms(c, t) {
    const m = c.mode, g = dataOf(c).g || c.g;
    let key = null;
    if (m !== 'brush') c._brushT = 0;
    const head = wp(c, 'Bip01_Head', V()); if (!head) return propFor(c, null);
    fwd(c, _c); leftOf(c, _b);
    const k = idOf(c) * 1.7;
    if (m === 'shampoo' || m === 'rinse') {
      for (const [s, sg] of [['L', 1], ['R', -1]]) {
        const T = V().copy(head).addScaledVector(_b, sg * (.075 + Math.sin(t * 6 + sg) * .012));
        if (m === 'shampoo') { T.y += .145 + Math.cos(t * 7 + sg * 2) * .025; T.addScaledVector(_c, Math.sin(t * 7 + sg * 2) * .035 - .01); }
        else { const q = (Math.sin(t * 2.4 + sg * .3) + 1) / 2; T.y += .155 - q * .05; T.addScaledVector(_c, .02 - q * .12); }
        // صوابعه في شعره والكف على جنب الراس
        c.grab(s, T, V().copy(_b).multiplyScalar(-sg * .5).addScaledVector(_c, -.35).add(V().set(0, 1, 0)), V().copy(_b).multiplyScalar(-sg).add(V().set(0, -.35, 0)), pole(c, s, .5, .2), .25);
      }
      if (m === 'rinse') { fwd(c, _e).negate(); c.lean('Bip01_Head', _e, .3); }
    } else if (m === 'selfscrub') {
      key = 'loofah';
      const ch = wp(c, 'Bip01_Spine2', V()); if (ch) {
        const d = V().copy(_c).addScaledVector(_b, .35 + Math.sin(t * 3.2) * .5).normalize();
        const T = c.surface && c.surface('Spine2', .35 + Math.cos(t * 3.2) * .25, d, V(), .035);
        if (T) c.grab('R', T, V().copy(_b).add(V().set(0, .25, 0)), d.negate(), pole(c, 'R', -.3), .45);
      }
    } else if (m === 'scrub' || m === 'hairwash' || m === 'dryp' || m === 'towp') {
      const o = targetOf(c); if (!o) return propFor(c, null);
      const oh = wp(o, 'Bip01_Head', V()), os = wp(o, 'Bip01_Spine2', V()); if (!oh || !os) return propFor(c, null);
      const ob = fwd(o, V()).negate(), ol = leftOf(o, V());
      if (m === 'scrub') {
        key = 'loofah';
        const d = V().copy(ob).addScaledVector(ol, Math.sin(t * 3.6) * .45).normalize(), T = o.surface && o.surface('Spine2', .3 + Math.cos(t * 3.6) * .3, d, V(), .035);
        if (T) c.grab('R', T, V().set(0, 1, 0).addScaledVector(_c, .2), d.negate(), pole(c, 'R', -.4), .45);
        const l0 = wp(o, 'Bip01_L_UpperArm', V()), r0 = wp(o, 'Bip01_R_UpperArm', V()), lh = wp(c, 'Bip01_L_UpperArm', V());
        if (l0 && r0 && lh) { const sh = l0.distanceTo(lh) < r0.distanceTo(lh) ? l0 : r0; sh.addScaledVector(ob, .01); sh.y += .065; c.grab('L', sh, V().copy(_c).add(V().set(0, -.15, 0)), V().set(0, -1, 0), pole(c, 'L', -.4), .2); }
      } else if (m === 'hairwash' || m === 'towp') {
        if (m === 'towp') key = 'htowel';
        for (const [s, sg] of [['L', 1], ['R', -1]]) {
          const T = V().copy(oh).addScaledVector(ol, sg * (m === 'towp' ? .125 : .08)).addScaledVector(ob, .02 + Math.sin(t * 7 + sg * 2) * .03); T.y += .14 + Math.cos(t * (m === 'towp' ? 9 : 7) + sg * 2) * .025;
          const r = _b.dot(ol) > 0 ? 1 : -1; c.grab(r > 0 ? s : s === 'L' ? 'R' : 'L', T, V().copy(ol).multiplyScalar(-sg * .45).add(V().set(0, 1, 0)).addScaledVector(_c, .3), V().copy(ol).multiplyScalar(-sg).add(V().set(0, -.35, 0)), pole(c, r > 0 ? s : s === 'L' ? 'R' : 'L', .1), .25);
        }
      } else {
        key = 'dryer';
        const dh = Math.max(0, Math.min(.16, (oh.y - head.y) * .8)), T = V().copy(oh).addScaledVector(ob, .3).addScaledVector(ol, -.05 + Math.sin(t * 1.3) * .06); T.y += .03 - dh + Math.sin(t * 2.1) * .04;   // الأقصر بيمسكه أوطى
        c.grab('R', T, V().copy(_c).multiplyScalar(.4).addScaledVector(_b, .9), V().copy(_c).addScaledVector(_b, .1).add(V().set(0, -.1, 0)), pole(c, 'R', -.5), .8);
        const T2 = V().copy(oh).addScaledVector(ob, .03).addScaledVector(ol, -.04 + Math.sin(t * 5) * .05); T2.y += .14 - dh * .7; T2.addScaledVector(ol, .06);
        c.grab('L', T2, V().copy(_c).add(V().set(0, .5, 0)), V().set(0, -1, 0).addScaledVector(_c, .5), pole(c, 'L', .2), .3);
      }
    } else if (m === 'brush') {
      key = 'brush';
      const mo = mouthOf(c, V()); if (mo) {
        // الإيد قدام البق شوية ومايلة يمين، وبتروح وتيجي زي الغسيل بجد
        const T = V().copy(mo).addScaledVector(_c, .07).addScaledVector(_b, -.1 + Math.sin(t * 12 + k) * .022); T.y -= .03 + Math.cos(t * 6 + k) * .01;
        c.grab('R', T, V().copy(_b).add(V().set(0, .35, 0)).addScaledVector(_c, -.15), V().copy(_c).negate().add(V().set(0, -.15, 0)), pole(c, 'R', -.55, .1), .85);
      }
      // الإيد التانية سانده على طرف الحوض
      if (I.bsink && dataOf(c).obj === 'bsink') { const lc = I.bsink.obj.worldToLocal(V().copy(c.root.position)); const rim = I.bsink.obj.localToWorld(V().set(THREE.MathUtils.clamp(lc.x + .13, -.2, .2), .915, .16)); c.grab('L', rim, V().copy(_c).addScaledVector(_b, -.3), V().set(0, -1, 0), pole(c, 'L', -.4, .3), .3); }
    } else if (m === 'dry') {
      key = 'dryer';
      // السشوار في الإيد اليمين جنب الراس وفوقها شوية، والبوز ناحية الشعر
      const T = V().copy(head).addScaledVector(_b, -.3).addScaledVector(_c, .07 + Math.sin(t * 1.4) * .04); T.y += Math.sin(t * 2.2) * .04;
      c.grab('R', T, V().copy(_c).multiplyScalar(.9).add(V().set(0, .5, 0)), V().copy(_b), pole(c, 'R', -.8, .1), .85);
      const T2 = V().copy(head).addScaledVector(_b, .03 + Math.sin(t * 5) * .04).addScaledVector(_c, -.02); T2.y += .16;
      c.grab('L', T2, V().copy(_b).multiplyScalar(-.7).add(V().set(0, .5, 0)).addScaledVector(_c, -.4), V().copy(_b).multiplyScalar(-.5).add(V().set(0, -1, 0)), pole(c, 'L', .4, .1), .3);
    } else if (m === 'towdry') {
      key = 'htowel';
      for (const [s, sg] of [['L', 1], ['R', -1]]) {
        const T = V().copy(head).addScaledVector(_b, sg * .125).addScaledVector(_c, Math.sin(t * 9 + sg * 2) * .03 - .01); T.y += .13 + Math.cos(t * 9 + sg) * .02;
        c.grab(s, T, V().copy(_b).multiplyScalar(-sg * .5).addScaledVector(_c, -.35).add(V().set(0, 1, 0)), V().copy(_b).multiplyScalar(-sg).add(V().set(0, -.35, 0)), pole(c, s, .5, .2), .3);
      }
    }
    // الحاجة نفسها في الإيد
    const obj = propFor(c, key ? key + g : null, () => PROP[key](g));
    if (!obj) return;
    if (key === 'htowel') {
      const hh = m === 'towp' ? wp(targetOf(c) || c, 'Bip01_Head', V()) : head;
      obj.position.copy(hh); obj.position.y += .125; obj.quaternion.setFromAxisAngle(UP, c.yaw + Math.sin(t * 9) * .15);
      return;
    }
    const hp = handOf(c, 'R', V()); if (!hp) return;
    if (c.palm) c.palm('R', hp);   // الحاجة في بطن الكف نفسه
    obj.position.copy(hp).addScaledVector(_c, .03);
    if (key === 'dryer') {
      // الإيد ماسكة الإيد بتاعة السشوار، والبوز موجّه للشعر
      const o = m === 'dryp' ? targetOf(c) : c, oh = o && wp(o, 'Bip01_Head', V());
      obj.position.copy(hp);
      if (oh) { oh.y += .09; oh.addScaledVector(leftOf(o, _e), Math.sin(t * 1.7) * .04); obj.lookAt(oh); }
      obj.updateMatrixWorld(); obj.position.sub(V().set(0, -.115, -.02).applyQuaternion(obj.quaternion));
      if (obj.userData.air) obj.userData.air.material.opacity = .08 + Math.random() * .08;
    } else if (key === 'brush') {
      const mo = mouthOf(c, V());
      obj.position.copy(hp);
      if (mo) { obj.lookAt(mo); obj.scale.set(1, 1, THREE.MathUtils.clamp(hp.distanceTo(mo) / .15, .7, 1.25)); }
      if (obj.userData.foam) obj.userData.foam.scale.setScalar(.8 + Math.sin(t * 9) * .15 + Math.min(.5, (c._brushT = (c._brushT || 0) + .016) * .08));
    } else obj.quaternion.setFromAxisAngle(UP, c.yaw);
  }

  /* =================== البانيو =================== */
  let tubObj = null, water = null, bubbles = null, duck = null, robesObj = null, bubT = [];
  function makeTub() {
    const g = new THREE.Group(), por = M('#fbfbf9', { roughness: .16 }), chrome = M('#c9cdd2', { metalness: .9, roughness: .18 });
    const L = 1.62, W = .8, H = .52, t = .075, box = world.box;
    // حوض واحد مدوّر: برّه، والحرف، وجوه مايل ناحية الضهر (نسخة 251)
    world.mesh(shell([[L / 2 - .10, W / 2 - .09, 0, .16], [L / 2 - .05, W / 2 - .045, .06, .17], [L / 2 - .025, W / 2 - .02, H - .04, .17], [L / 2 + .012, W / 2 + .012, H - .012, .18], [L / 2 + .016, W / 2 + .016, H + .012, .18], [L / 2 + .002, W / 2 + .002, H + .03, .17], [L / 2 - .05, W / 2 - .05, H + .034, .14], [L / 2 - .078, W / 2 - .076, H + .02, .12], [L / 2 - .088, W / 2 - .083, H - .05, .115], [L / 2 - .12, W / 2 - .105, .16, .11], [L / 2 - .17, W / 2 - .15, .095, .1], [L / 2 - .26, W / 2 - .24, .085, .06]]), por, g);
    // رجلين صغيرين
    [[-.66, .3], [.66, .3], [-.66, -.3], [.66, -.3]].forEach(([x, z]) => { const f = world.cyl(g, .035, .025, .07, chrome, x, -.05, z, 10); f.castShadow = false; });
    g.position.y = .05;
    // الحنفية على الحيطة
    const fx = -L / 2 + .2, fz = -W / 2 - .02;
    world.cyl(g, .02, .02, .18, chrome, fx, H, fz, 10);
    const sp = box(g, .04, .035, .17, chrome, fx, H + .16, fz + .07); sp.castShadow = false;
    [-.08, .08].forEach((dx, i) => { world.cyl(g, .028, .028, .03, M(i ? '#d9534f' : '#4f8fd9', { roughness: .4 }), fx + dx, H + .12, fz + .01, 12); });
    // المية
    water = new THREE.Mesh(new THREE.PlaneGeometry(L - t * 2.4, W - t * 2), new THREE.MeshStandardMaterial({ color: '#a9d8e8', transparent: true, opacity: .62, roughness: .04, metalness: .15, depthWrite: false }));
    water.rotation.x = -Math.PI / 2; water.position.set(.02, .1, 0); water.visible = false; water.renderOrder = 2; g.add(water);
    // الرغوة
    const NB = mob ? 46 : 80;
    bubbles = new THREE.InstancedMesh(foamGeo, foamMat, NB); bubbles.frustumCulled = false; bubbles.visible = false; bubbles.castShadow = false; g.add(bubbles);
    bubT = Array.from({ length: NB }, () => [rnd(-.66, .68), rnd(-.27, .27), rnd(.03, .07), Math.random() * 7]);
    // البطة الصفرا
    duck = new THREE.Group();
    const yel = M('#ffd23f', { roughness: .35 }), org = M('#ff8a1f', { roughness: .4 });
    const db = new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 12), yel); db.scale.set(1.3, .78, 1); duck.add(db);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(.025, .05, 10), yel); tail.position.set(-.075, .03, 0); tail.rotation.z = .9; duck.add(tail);
    const dh = new THREE.Mesh(new THREE.SphereGeometry(.04, 14, 10), yel); dh.position.set(.05, .065, 0); duck.add(dh);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(.016, .04, 10), org); bk.position.set(.094, .06, 0); bk.rotation.z = -Math.PI / 2; bk.scale.set(1, 1, .6); duck.add(bk);
    [-.02, .02].forEach(z => { const e = new THREE.Mesh(new THREE.SphereGeometry(.007, 6, 5), M('#111')); e.position.set(.08, .078, z); duck.add(e); });
    duck.traverse(o => { if (o.isMesh) o.castShadow = true; }); duck.visible = false; g.add(duck);
    return g;
  }
  function makeRobes() {
    const g = new THREE.Group(), wood = M('#8b6544', { roughness: .5 }), chrome = M('#c9cdd2', { metalness: .9, roughness: .2 });
    world.box(g, .9, .1, .03, wood, 0, 1.62, 0);
    g.userData.hang = {};
    [['m', -.22], ['f', .22]].forEach(([k, x]) => {
      world.cyl(g, .012, .012, .07, chrome, x, 1.66, .04, 8).rotation.x = Math.PI / 2;
      const r = new THREE.Group(), mt = ROBE[k];
      const body = new THREE.Mesh(new THREE.CylinderGeometry(.11, .19, .95, 16, 1, true), mt); body.scale.z = .35; body.position.y = 1.15; r.add(body);
      const col = new THREE.Mesh(new THREE.TorusGeometry(.07, .025, 6, 14), mt); col.rotation.x = Math.PI / 2; col.position.y = 1.6; col.scale.y = .5; r.add(col);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(.15, .012, 6, 16), mt); belt.rotation.x = Math.PI / 2; belt.position.y = 1.15; belt.scale.y = .4; r.add(belt);
      r.position.set(x, 0, .07); r.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(r); g.userData.hang[k] = r;
    });
    // فوط متطبّقة على رف
    world.box(g, .5, .02, .22, wood, .65, 1.05, .08);
    [['#f4f1ea', 0], ['#f6e7ea', .07], ['#dbe8f0', .14]].forEach(([cl, y]) => world.box(g, .36, .06, .19, new THREE.MeshStandardMaterial({ map: terry(cl), roughness: .95 }), .65, 1.07 + y, .08));
    return g;
  }
  {
    const pre = world.keyPrefix; world.keyPrefix = 'bt_';
    try {
      tubObj = makeTub();
      world.add(tubObj, -.52, -3.0, Math.PI / 2, [1.66, .82], {
        id: 'tub', name: 'البانيو 🛁', actions: [], spots: [
          { ax: -.42, az: .78, px: -.43, pz: -.02, py: .17, ry: Math.PI / 2 },
          { ax: .42, az: .78, px: .43, pz: -.02, py: .17, ry: -Math.PI / 2 },
          { ax: -.6, az: .62 },
        ],
      });
      robesObj = makeRobes();
      world.add(robesObj, -.9, -1.05, Math.PI / 2, null, { id: 'robes', name: 'البرانس والفوط 🧺', actions: [], spots: [{ az: .62 }] });
    } finally { world.keyPrefix = pre; }
  }
  const tubLevel = () => {
    if (!tub) return 0;
    const t = now();
    if (tub.dr) return Math.max(0, 1 - (t - tub.dr) / DRAIN) * Math.min(1, (tub.dr - tub.t0) / FILL);
    return Math.min(1, (t - tub.t0) / FILL);
  };
  const tubTemp = () => tub ? Math.max(.2, (tub.temp ?? .8) - Math.max(0, now() - tub.t0 - FILL) / TUB_COOL * .6) : 0;
  const tubFull = () => tub && !tub.dr && now() - tub.t0 >= FILL;
  function updateTub(dt, t) {
    if (!tubObj) return;
    const lv = tubLevel();
    water.visible = lv > .01;
    if (water.visible) { water.position.y = .1 + lv * .32; water.material.color.set(tub.bub ? '#cfe6ee' : '#a9d8e8'); water.material.opacity = tub.bub ? .78 : .6; }
    const soakers = chars().filter(c => c.mode === 'soak' && c.root.visible);
    bubbles.visible = !!(tub && tub.bub && lv > .25);
    if (bubbles.visible) {
      bubT.forEach(([x, z, r, ph], i) => {
        const k = Math.min(1, lv * 1.3) * (1 + Math.sin(t * 1.3 + ph) * .08);
        _pos.set(x + Math.sin(t * .2 + ph) * .01, water.position.y + .005 + Math.sin(t * 1.7 + ph) * .004, z);
        _s.set(r * k, r * k * .55, r * k);
        bubbles.setMatrixAt(i, _m4.compose(_pos, _q.identity(), _s));
      });
      bubbles.instanceMatrix.needsUpdate = true;
    }
    duck.visible = lv > .3 && !!(tub && tub.duck !== false);
    if (duck.visible) {
      const push = duckPush > 0 ? (duckPush -= dt, duckPush) : 0;
      const a = t * .22 + (tub.t0 % 1000) / 160 + push * 2;
      duck.position.set(Math.cos(a) * .42, water.position.y + .012 + Math.sin(t * 2.3) * .006, Math.sin(a) * .16);
      duck.rotation.set(Math.sin(t * 2.1) * .07, -a - Math.PI / 2, Math.sin(t * 1.7) * .06);
    }
    // الأصوات
    const at = I.tub ? { x: I.tub.x, z: I.tub.z } : null, filling = tub && !tub.dr && now() - tub.t0 < FILL;
    if (home() && filling) loopOn('b_tubfill', 'tubfill', { at, far: 12, vol: 1 }); else loopOff('b_tubfill', .6);
    if (home() && tub && tub.dr && lv > .02) loopOn('b_drain', 'drain', { at, far: 10, vol: .9 }); else loopOff('b_drain', .8);
    if (home() && soakers.length && lv > .3) loopOn('b_slosh', 'slosh', { at, far: 9, vol: .45 + soakers.length * .15 }); else loopOff('b_slosh', .6);
    if (tub && tub.dr && lv <= 0 && tub.by === uid()) { net.set('bath/tub', null); tub = null; }
  }
  let duckPush = 0;

  /* =================== النضافة =================== */
  const pill = document.createElement('div'); pill.className = 'pill st'; pill.id = 'stClean'; pill.title = 'النضافة'; pill.innerHTML = '🧼 <b>70</b>';
  const food = ctx.$('stFood'); if (food) food.after(pill); else ctx.$('partner')?.before(pill);
  const cleanOf = u => { const n = u === uid() && myClean ? myClean : clean[u]; if (!n) return 70; return Math.max(0, Math.min(100, (n.c ?? 70) - (now() - (n.t || now())) / CLEAN_DECAY * 100)); };
  function addClean(d) {
    const c = Math.min(100, cleanOf(uid()) + d);
    myClean = { c: Math.round(c * 10) / 10, t: now() }; cleanDirty = 1;
  }
  function updatePill() {
    const h = Math.round(cleanOf(uid())), b = pill.querySelector('b');
    if (b.textContent !== String(h)) b.textContent = h;
    pill.classList.toggle('low', h < 25);
    if (h < 20 && !lowWarned && ctx.inGame()) { lowWarned = true; toast('محتاج شاور 🚿 روح الحمام وخد شاور سخن', 3500); }
    if (h > 40) lowWarned = false;
  }
  setInterval(updatePill, 3000);

  /* =================== قوايم الحاجات =================== */
  const A = (id, label, x = {}) => ({ id, label, b: 1, ...x });
  const tw = () => (st().bath || {}).tw;
  function refresh() {
    if (I.shower) {
      const s = shw && shw.on, a = [A('shower', 'خد شاور 🚿')];
      if (s && !inShower) a.push(A('tapoff', 'اقفل المية 🚰'));
      I.shower.actions = a;
      I.shower.name = s ? `الدُش 🚿 (المية ${TEMPS[tempKey(shw.temp)].n} ${TEMPS[tempKey(shw.temp)].ic})` : 'الدُش 🚿';
    }
    if (I.tub) {
      const lv = tubLevel(), a = [];
      const kd = ctx.kidIn && ctx.kidIn();
      if (kd && tub && !tub.dr) a.push(A('wait', `${kd} في البانيو 🛁`, { disabled: true }));
      else if (!tub) a.push(A('fill', 'املا البانيو مية سخنة برغوة 🛁'), A('fillc', 'املاه مية دافية من غير رغوة 💧'));
      else if (!tub.dr) { a.push(A('soak', lv < 1 ? 'انزل البانيو (لسه بيتملا) 🛁' : 'انزل البانيو 🛁')); if (lv > .3) a.push(A('duck', 'العب بالبطة 🦆')); a.push(A('drain', 'فضّي البانيو 🕳️')); }
      else a.push(A('wait', 'البانيو بيتفضّى… 🌀', { disabled: true }));
      I.tub.actions = a;
      I.tub.name = !tub ? 'البانيو 🛁' : tub.dr ? 'البانيو 🛁 (بيتفضّى)' : `البانيو 🛁 (${lv < 1 ? 'بيتملا' : tub.bub ? 'مليان رغوة 🫧' : 'مليان'})`;
    }
    if (I.robes) {
      const t = tw(), g = myG();
      I.robes.actions = [t === 'r' ? A('unrobe', 'رجّع البُرنس مكانه 🧥') : A('robe', `البس البُرنس ${g === 'f' ? 'البمبي' : 'الكحلي'} 🧥`), t === 't' ? A('untowel', 'رجّع الفوطة ✋') : A('towel', 'لف فوطة 🧺')];
    }
    if (I.bsink) {
      const b = st().bath || {}, wet = b.wh && b.wh > now();
      I.bsink.actions = [A('brush', 'اغسل سنانك 🪥'), ...(wet ? [A('dry', 'نشّف شعرك بالسشوار 💨'), A('towdry', 'نشّف شعرك بالفوطة 🧺')] : []), ...(I.bsink._base || (I.bsink._base = I.bsink.actions.filter(x => !x.b)))];
    }
  }
  function mateActions(p) {
    const a = [], g = p.data.g, pa = p.data.act, pb = p.data.bath || {};
    if (K.fr) { if (p.data.obj === 'bsink' && pa === 'brush' && !brushing()) a.push(A('brushw', 'اغسلوا سنانكم مع بعض 🪥')); return a; }   // بيت الصحاب: كل واحد بياخد شاور لوحده
    if (p.data.obj === 'shower' && ['shower', 'shampoo', 'rinse', 'selfscrub'].includes(pa) && (p.data.sp || 0) === 0) {
      a.push(A('scrub', `ليّف${pron(g)} ضهر${pron(g)} 🧽`), A('hairwash', `اغسل${pron(g)} شعر${pron(g)} 🧴`));
    } else if (!p.char.pose && pb.wh && pb.wh > now()) {
      a.push(A('dryp', `نشّف${pron(g)} شعر${pron(g)} بالسشوار 💨`), A('towp', `نشّف${pron(g)} شعر${pron(g)} بالفوطة 🧺`));
    }
    if (p.data.obj === 'tub' && pa === 'soak' && !inTub) a.push(A('soakw', `انزل مع${pron(g)} البانيو 🛁`));
    if (p.data.obj === 'bsink' && pa === 'brush' && !brushing()) a.push(A('brushw', 'اغسلوا سنانكم مع بعض 🪥'));
    return a;
  }
  const brushing = () => me().mode === 'brush';

  /* =================== الأفعال =================== */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const alive = (tok, mode) => tok === flow && (mode === undefined || me().mode === mode);
  function poseAt(itemId, sp, pose, then) {
    const it = I[itemId]; if (!it || !it.spots[sp]) return;
    const spot = it.spots[sp];
    ctx.walkTo(spot.ax, spot.az, () => {
      me().setPose(pose, spot); me().tag.emo.textContent = ctx.emo(pose);
      ctx.publish({ act: pose, obj: itemId, sp });
      then && then(spot);
    }, { act: pose, obj: itemId, sp });
  }
  // نغيّر الحركة وإحنا واقفين في نفس المكان
  function setMode(pose) {
    const m = me(); m.mode = pose; if (m.pose) m.pose.kind = pose; m.tag.emo.textContent = ctx.emo(pose);
    ctx.publish({ act: pose });
  }
  const setBath = b => ctx.publish({ bath: b && Object.keys(b).length ? b : null });
  function act(id, item) {
    const tok = ++flow;
    if (st().hold) { toast('إيدك مشغولة، خلّص اللي معاك الأول ✋'); return; }
    if (id === 'shower') return enterShower(tok);
    if (id === 'tapoff') { if (shw) net.set('bath/shower', { ...shw, on: false, t: now() }); return; }
    if (id === 'fill' || id === 'fillc') return fillTub(tok, id === 'fill');
    if (['soak', 'soakw', 'duck', 'drain'].includes(id) && ctx.kidIn && ctx.kidIn()) return toast(`${ctx.kidIn()} في البانيو دلوقتي 🛁`);
    if (id === 'soak' || id === 'soakw') return enterTub(tok);
    if (id === 'duck') return playDuck();
    if (id === 'drain') return drainTub(tok);
    if (id === 'robe' || id === 'towel' || id === 'unrobe' || id === 'untowel') return robes(id, tok);
    if (id === 'brush' || id === 'brushw') return brushTeeth(tok);
    if (id === 'dry' || id === 'towdry') return dryHair(id, tok);
    if (id === 'scrub' || id === 'hairwash') return helpInShower(id, tok);
    if (id === 'dryp' || id === 'towp') return dryPartner(id, tok);
  }
  /* ---------- 🚿 الشاور ---------- */
  function enterShower(tok) {
    const p = mate();
    const sp = p && p.data.obj === 'shower' && (p.data.sp || 0) === 0 ? 1 : 0;
    poseAt('shower', sp, 'shower', () => {
      if (!alive(tok)) return;
      inShower = true; showerT = 0;
      const b = { ...(st().bath || {}) }; delete b.tw; delete b.te; setBath(b);
      if (!shw || !shw.on) { iTurnedOn = true; net.set('bath/shower', { on: true, temp: myTemp, by: uid(), t: now() }); }
      if (sp === 1 && p) { toast(`دخلت الشاور مع ${p.data.name} 🚿`, 2200); net.event(p.uid, { type: 'bjoin', name: myName(), g: myG() }); }
    });
  }
  function setTemp(k) {
    myTemp = TEMPS[k].v; try { localStorage.setItem('beitna_btemp', myTemp); } catch { }
    net.set('bath/shower', { on: true, temp: myTemp, by: uid(), t: now() });
    sfx('tick', { vol: .6 });
    if (k === 'cold') { ctx.bubble(me(), 'آآه ساقعة!! 🥶'); sfx('laugh', { g: myG(), vol: .5 }); }
    if (k === 'hot') ctx.bubble(me(), 'سخنة حلوة ♨️');
  }
  async function timed(pose, secs, tok, back = 'shower') {
    setMode(pose);
    await wait(secs * 1000);
    if (!alive(tok, pose)) return false;
    setMode(back); return true;
  }
  async function shampoo(tok) { sfx('squash', { vol: .6 }); if (await timed('shampoo', 5, tok)) { addClean(12); toast('الشامبو عمل رغوة حلوة 🫧 اشطف بقى', 2200); } }
  async function rinse(tok) { if (!shw || !shw.on) setTemp(tempKey(myTemp)); if (await timed('rinse', 4, tok)) addClean(8); }
  async function selfScrub(tok) { sfx('wipe', { vol: .7 }); if (await timed('selfscrub', 5, tok)) addClean(10); }
  function leaveShower(walkOut) {
    ctx.washed && ctx.washed(!!(shw && shw.temp > .35));   // الدش الدافي بيدفّي بعد المطر (نسخة 154)
    if (!inShower) return;
    inShower = false;
    const others = chars().filter(c => c !== me() && SHOWER.includes(c.mode) && dataOf(c).obj === 'shower');
    if (shw && shw.on && !others.length) net.set('bath/shower', { ...shw, on: false, t: now() });
    iTurnedOn = false;
    const b = { ...(st().bath || {}) };
    if (showerT > 3) {
      if (b.tw !== 'r') { b.tw = 't'; b.te = now() + TOWEL_MS; }
      b.wt = now() + WETFEET; b.wh = now() + WETHAIR;
      wFront = Math.min(1, wFront + .8);
      if (showerT > 6) { ctx.completeByAct('shower', 'shower'); ctx.reward({ xp: 6 }); }
      toast(myG() === 'f' ? 'طلعتي من الشاور ولابسة الفوطة 🧖‍♀️' : 'طلعت من الشاور ولابس الفوطة 🧖', 2200);
      sfx('cloth', { vol: .7 });
    }
    setBath(b);
    if (walkOut) {
      const it = I.shower; if (!it) return;
      const s = it.spots[0];
      ctx.walkTo(s.ax, s.az, () => ctx.goIdle());
    }
  }
  /* ---------- 🧽 ليّفيه / 🧴 اغسل شعره ---------- */
  function helpInShower(id, tok) {
    const p = mate(); if (!p || p.data.obj !== 'shower') return toast('حبيبك مش في الشاور');
    poseAt('shower', 1, id, () => {
      if (!alive(tok)) return;
      inShower = true; showerT = 0;
      const b = { ...(st().bath || {}) }; delete b.tw; delete b.te; setBath(b);
      sfx(id === 'scrub' ? 'wipe' : 'squash', { vol: .6 });
      net.event(p.uid, { type: id === 'scrub' ? 'bscrub' : 'bhair', name: myName(), g: myG() });
      const g = p.data.g, nm = p.data.name;
      wait(7000).then(() => {
        if (!alive(tok, id)) return;
        setMode('shower');
        if (id === 'scrub') { mem(`scrub_${day()}_${uid()}`, `${myName()} ${vf(myG(), 'ليّف', 'ليّفت')} ضهر ${nm} في الشاور 🧽🫧`); ctx.reward({ love: 2, xp: 8 }, `ليّفت${myG() === 'f' ? 'ي' : ''} ضهر${pron(g)} 🧽❤️`); }
        else { mem(`hairwash_${day()}_${uid()}`, `${myName()} ${vf(myG(), 'غسل', 'غسلت')} شعر ${nm} بالشامبو 🧴🫧`); ctx.reward({ love: 2, xp: 8 }, `غسلت${myG() === 'f' ? 'ي' : ''} شعر${pron(g)} 🧴❤️`); }
      });
    });
  }
  /* ---------- 🛁 البانيو ---------- */
  function fillTub(tok, bub) {
    const it = I.tub; if (!it) return;
    poseAt('tub', 2, 'fill', () => {
      if (!alive(tok)) return;
      sfx('tapOn', { at: { x: it.x, z: it.z } });
      net.set('bath/tub', { t0: now(), temp: bub ? .85 : .6, bub: !!bub, by: uid(), duck: true });
      toast(bub ? 'البانيو بيتملا مية سخنة ورغوة 🛁🫧 والبطة نزلت 🦆' : 'البانيو بيتملا مية دافية 🛁', 2600);
      setTimeout(() => { if (alive(tok, 'fill')) ctx.goIdle(); }, 2200);
    });
  }
  function enterTub(tok) {
    if (!tub || tub.dr) return toast('املا البانيو الأول 🛁');
    const p = mate(), taken = p && p.data.obj === 'tub' ? (p.data.sp || 0) : -1;
    const sp = taken === 0 ? 1 : taken === 1 ? 0 : (Math.hypot(I.tub.spots[0].ax - me().pos.x, I.tub.spots[0].az - me().pos.z) <= Math.hypot(I.tub.spots[1].ax - me().pos.x, I.tub.spots[1].az - me().pos.z) ? 0 : 1);
    poseAt('tub', sp, 'soak', () => {
      if (!alive(tok)) return;
      inTub = true; tubT = 0;
      const b = { ...(st().bath || {}) }; delete b.tw; delete b.te; setBath(b);
      sfx('splash', { at: { x: I.tub.x, z: I.tub.z } });
      if (p && p.data.obj === 'tub') { net.event(p.uid, { type: 'btub', name: myName(), g: myG() }); toast(`نزلتوا البانيو مع بعض 🛁❤️`, 2200); }
      else toast(tubTemp() > .6 ? 'آآه المية سخنة وحلوة ♨️🛁' : 'المية دافية 🛁', 2200);
    });
  }
  function leaveTub() {
    if (!inTub) return;
    inTub = false;
    const b = { ...(st().bath || {}) };
    if (tubT > 3) { if (b.tw !== 'r') { b.tw = 't'; b.te = now() + TOWEL_MS; } b.wt = now() + WETFEET; b.wh = now() + WETHAIR * .6; wTub = Math.min(1, wTub + .9); sfx('splash', { at: I.tub ? { x: I.tub.x, z: I.tub.z } : null, vol: .7 }); }
    setBath(b);
  }
  function playDuck() {
    if (!tub) return;
    duckPush = 1.2; sfx('squeak', { at: I.tub ? { x: I.tub.x, z: I.tub.z } : null, vol: 1.2 });
    const p = mate(); if (p) net.event(p.uid, { type: 'bduck' });
    if (me().mode === 'soak') ctx.bubble(me(), 'كواك كواك 🦆😂');
  }
  function drainTub(tok) {
    if (!tub || tub.dr) return;
    const p = mate(); if (p && p.data.obj === 'tub' && p.data.act === 'soak') return toast(`${p.data.name} لسه في البانيو 😅`);
    poseAt('tub', 2, 'fill', () => {
      if (!alive(tok)) return;
      net.set('bath/tub', { ...tub, dr: now(), by: uid() }); sfx('latch', { at: { x: I.tub.x, z: I.tub.z } });
      setTimeout(() => { if (alive(tok, 'fill')) ctx.goIdle(); }, 1500);
    });
  }
  /* ---------- 🧥 البرانس والفوط ---------- */
  function robes(id, tok) {
    poseAt('robes', 0, 'robe', () => {
      if (!alive(tok)) return;
      sfx('cloth');
      setTimeout(() => {
        if (!alive(tok, 'robe')) return;
        const b = { ...(st().bath || {}) };
        if (id === 'robe') { b.tw = 'r'; b.te = now() + ROBE_MS; toast('لبست البُرنس 🧥 دافي ومريح', 2000); }
        else if (id === 'towel') { b.tw = 't'; b.te = now() + TOWEL_MS; }
        else { delete b.tw; delete b.te; }
        setBath(b); ctx.goIdle();
      }, 900);
    });
  }
  /* ---------- 🪥 السنان ---------- */
  function brushTeeth(tok) {
    const p = mate(), together = p && p.data.obj === 'bsink' && p.data.act === 'brush';
    const sp = together ? ((p.data.sp || 0) === 1 ? 2 : 1) : (p ? 1 : 0);
    poseAt('bsink', sp, 'brush', () => {
      if (!alive(tok)) return;
      sfx('tapOn', { at: { x: I.bsink.x, z: I.bsink.z }, vol: .6 });
      if (p && !together) net.event(p.uid, { type: 'bbrush', name: myName(), g: myG() });
      wait(9000).then(() => {
        if (!alive(tok, 'brush')) return;
        sfx('splash', { vol: .5, at: { x: I.bsink.x, z: I.bsink.z } }); sfx('tapOff', { at: { x: I.bsink.x, z: I.bsink.z }, vol: .6 });
        addClean(5);
        const q = mate();
        if (q && q.data.obj === 'bsink' && q.data.act === 'brush') { mem(`brush_${day()}`, `غسلنا سنانا مع بعض قدام المراية 🪥😁`); ctx.reward({ love: 1, xp: 5 }); ctx.bubble(me(), 'سناني بتلمع 😁✨'); }
        ctx.goIdle();
      });
    });
  }
  /* ---------- 💨 السشوار والفوطة ---------- */
  function dryHair(id, tok) {
    const p = mate(), sp = p && p.data.obj === 'bsink' && (p.data.sp || 0) === 0 ? 1 : 0;
    poseAt('bsink', sp, id, () => {
      if (!alive(tok)) return;
      if (id === 'towdry') sfx('cloth');
      wait(id === 'dry' ? 10000 : 7000).then(() => {
        if (!alive(tok, id)) return;
        const b = { ...(st().bath || {}) }; delete b.wh; setBath(b);
        ctx.bubble(me(), id === 'dry' ? 'شعري نشف وبقى حلو 💁' : 'نشف شوية 🧺');
        ctx.goIdle();
      });
    });
  }
  function dryPartner(id, tok) {
    const p = mate(); if (!p) return;
    const pc = p.char, back = fwd(pc, V()).negate();
    const tx = pc.pos.x + back.x * .42, tz = pc.pos.z + back.z * .42;
    ctx.walkTo(tx, tz, () => {
      const m = me(); m.face(pc.pos.x, pc.pos.z); m.act(id); m.tag.emo.textContent = ctx.emo(id);
      ctx.publish({ act: id, obj: null, face: [pc.pos.x, pc.pos.z] });
      if (id === 'towp') sfx('cloth');
      net.event(p.uid, { type: 'bdryp', how: id, name: myName(), g: myG() });
      wait(id === 'dryp' ? 10000 : 7000).then(() => {
        if (!alive(tok, id)) return;
        net.event(p.uid, { type: 'bdried', name: myName(), g: myG() });
        mem(`dryp_${day()}_${uid()}`, `${myName()} ${vf(myG(), 'نشّف', 'نشّفت')} شعر ${p.data.name} ${id === 'dryp' ? 'بالسشوار 💨' : 'بالفوطة 🧺'}`);
        ctx.reward({ love: 1, xp: 5 }); ctx.goIdle();
      });
    }, { act: id });
  }

  /* =================== أحداث من حبيبك =================== */
  function onEvent(ev) {
    if (ev.type === 'bscrub') { toast(`${ev.name} ${vf(ev.g, 'بيليّفلك', 'بتليّفلك')} ضهرك 🧽🫧`, 2600); addClean(10); return true; }
    if (ev.type === 'bhair') { toast(`${ev.name} ${vf(ev.g, 'بيغسلك', 'بتغسلك')} شعرك بالشامبو 🧴🫧 اشطفه بعدها`, 2800); addClean(10); return true; }
    if (ev.type === 'bjoin') { toast(`${ev.name} ${vf(ev.g, 'دخل', 'دخلت')} الشاور معاك 🚿`, 2400); return true; }
    if (ev.type === 'btub') { toast(`${ev.name} ${vf(ev.g, 'نزل', 'نزلت')} البانيو معاك 🛁❤️`, 2400); return true; }
    if (ev.type === 'bduck') { duckPush = 1.2; return true; }
    if (ev.type === 'bbrush') { toast(`${ev.name} ${vf(ev.g, 'بيغسل', 'بتغسل')} سنانه قدام المراية 🪥 تعالى اغسل معاه`, 3000); return true; }
    if (ev.type === 'bdryp') { toast(`${ev.name} ${vf(ev.g, 'بينشّفلك', 'بتنشّفلك')} شعرك ${ev.how === 'dryp' ? 'بالسشوار 💨' : 'بالفوطة 🧺'}`, 2600); return true; }
    if (ev.type === 'bdried') { const b = { ...(st().bath || {}) }; delete b.wh; setBath(b); ctx.bubble(me(), 'شكراً يا حبيبي ❤️'); return true; }
    return false;
  }

  /* =================== شريط الحمام =================== */
  const bar = document.createElement('div'); bar.className = 'holdbar bathbar hide'; document.body.appendChild(bar);
  bar.addEventListener('click', e => {
    const b = e.target.closest('button[data-b]'); if (!b) return; sfx('click');
    const k = b.dataset.b, tok = ++flow;
    if (TEMPS[k]) return setTemp(k);
    if (k === 'sham') return shampoo(tok);
    if (k === 'rinse') return rinse(tok);
    if (k === 'loof') return selfScrub(tok);
    if (k === 'out') { leaveShower(true); return; }
    if (k === 'call') { const p = mate(); if (p) { net.event(p.uid, { type: 'bcall', name: myName(), g: myG() }); toast(`ناديت على ${p.data.name} 💌`, 1800); } return; }
    if (k === 'duck') return playDuck();
    if (k === 'bub') { if (tub) { net.set('bath/tub', { ...tub, bub: true }); sfx('bubble', { vol: .8 }); } return; }
    if (k === 'tubout') { leaveTub(); const s = I.tub.spots[2]; ctx.walkTo(s.ax, s.az, () => ctx.goIdle()); return; }
    if (k === 'stop') { ctx.goIdle(); }
  });
  function drawBar() {
    const m = me(); if (!m) return;
    const s = st(), p = mate();
    let title = '', btns = [];
    if (inShower && SHOWER.includes(m.mode)) {
      const tk = shw && shw.on ? tempKey(shw.temp) : null;
      title = `🚿 الشاور${tk ? ` · المية ${TEMPS[tk].n} ${TEMPS[tk].ic}` : ' · المية مقفولة'}`;
      btns = Object.entries(TEMPS).filter(([k]) => k !== tk).map(([k, v]) => [k, `${v.ic} ${v.n}`]);
      btns.push(['sham', '🧴 شامبو'], ['rinse', '🚿 اشطف'], ['loof', '🧽 ليفة']);
      if (p && p.data.obj !== 'shower' && (s.sp || 0) === 0) btns.push(['call', `💌 نادي ${esc(p.data.name)} ${vf(p.data.g, 'يليّفلك', 'تليّفلك')}`]);
      btns.push(['out', '🚪 اخرج']);
    } else if (inTub && m.mode === 'soak') {
      title = `🛁 في البانيو${tub && tub.bub ? ' 🫧' : ''}`;
      btns = [['duck', '🦆 البطة'], ...(tub && !tub.bub ? [['bub', '🫧 رغوة']] : []), ['tubout', '🚪 اطلع']];
    } else if (['brush', 'dry', 'towdry', 'dryp', 'towp'].includes(m.mode)) {
      title = { brush: '🪥 بتغسل سنانك', dry: '💨 بتنشّف شعرك', towdry: '🧺 بتنشّف شعرك', dryp: '💨 بتنشّف شعر حبيبك', towp: '🧺 بتنشّف شعر حبيبك' }[m.mode];
      btns = [['stop', '✋ خلاص']];
    }
    const sig = title + btns.map(b => b[0]).join();
    if (sig === barSig) return; barSig = sig;
    if (!title || !home()) { bar.classList.add('hide'); return; }
    bar.innerHTML = `<b>${title}</b><div>${btns.map(([k, l]) => `<button data-b="${k}">${l}</button>`).join('')}</div>`;
    bar.classList.remove('hide');
  }
  // نداء من جوه الشاور
  const onCall = ev => { if (ev.type !== 'bcall') return false; toast(`${ev.name} ${vf(ev.g, 'بينادي', 'بتنادي')} عليك من الشاور 🧽 ${vf(ev.g, 'ليّفله', 'ليّفلها')} ضهر${pron(ev.g)}؟ دوس ${vf(ev.g, 'عليه', 'عليها')}`, 4200); sfx('pop'); return true; };

  /* =================== الأصوات =================== */
  const charLoops = new Map();
  function sounds(dt) {
    const it = I.shower, at = it ? { x: it.x, z: it.z } : null;
    if (home() && shw && shw.on) {
      const body = chars().some(c => underWater(c));
      loopOn('b_shw', 'shower', { at, far: 13, vol: .8 + shw.temp * .2, rate: (body ? .93 : 1) + (shw.temp - .5) * .08 });
    } else loopOff('b_shw', .4);
    const live = new Set();
    for (const c of chars()) {
      if (!c.root.visible || !home()) continue;
      const k = idOf(c), m = c.mode, pos = { x: c.pos.x, z: c.pos.z };
      if (m === 'brush') { loopOn('b_br' + k, 'brush', { at: pos, far: 7, vol: .8 }); live.add('b_br' + k); }
      if (m === 'dry' || m === 'dryp') { loopOn('b_hd' + k, 'hairdryer', { at: pos, far: 12, vol: .9 }); live.add('b_hd' + k); }
      if (m === 'brush' || m === 'dry' || m === 'towdry') { const s = I.bsink; if (s && m === 'brush') { loopOn('b_fc' + k, 'faucet', { at: { x: s.x, z: s.z }, far: 9, vol: .35 }); live.add('b_fc' + k); } }
    }
    for (const key of charLoops.keys()) if (!live.has(key)) { loopOff(key, .3); charLoops.delete(key); }
    live.forEach(k => charLoops.set(k, 1));
  }

  /* =================== كل فريم =================== */
  let sawShower = false, sawTub = false;
  function update(dt, t) {
    if ((refreshT -= dt) <= 0) { refreshT = .4; refresh(); drawBar(); }
    const m = me(); if (!m) return;
    // خرجت من الشاور أو البانيو (بالجويستيك أو بأي طريقة)
    const s = st();
    const nowShower = s.obj === 'shower' && SHOWER.includes(m.mode);
    if (inShower && !nowShower && m.mode !== 'walk' || inShower && s.obj !== 'shower') leaveShower(false);
    if (inShower) { showerT += dt; if (shw && shw.on && underWater(m)) addClean(dt * 1.6); }
    if (inTub && !(s.obj === 'tub' && m.mode === 'soak')) leaveTub();
    if (inTub) { tubT += dt; addClean(dt * 1.2); const p = mate(); if (tubT > 12 && p && p.data.obj === 'tub' && p.data.act === 'soak') mem(`tub_${day()}`, 'قعدنا في البانيو مع بعض بالرغوة والبطة 🛁🦆❤️'); }
    // الفوطة والبُرنس ليهم وقت
    const b = s.bath;
    if (b && b.te && b.te < now() && b.tw) { const nb = { ...b }; delete nb.tw; delete nb.te; setBath(nb); }
    // محدش بيخرج الجنينة أو الشارع بالفوطة: بيلبس هدومه الأول (نسخة 189)
    else if (b && b.tw && home()) { const e = m.path && m.path.length ? m.path[m.path.length - 1] : null, x = e ? e.x : m.pos.x, z = e ? e.y : m.pos.z; if (Math.abs(x) > 8.2 || z > 6.25 || z < -6.2) { const nb = { ...b }; delete nb.tw; delete nb.te; setBath(nb); } }
    if (b && b.wh && b.wh < now() - 1000 && !b.tw && (!b.wt || b.wt < now())) setBath(null);
    // النضافة على النت
    if ((cleanT -= dt) <= 0) { cleanT = 4; if (cleanDirty) { cleanDirty = 0; net.set('clean/' + uid(), myClean); } }
    if (!home()) { loopOff('b_shw'); loopOff('b_tubfill'); loopOff('b_slosh'); loopOff('b_drain'); drops.visible = false; return; }
    const on = !!(shw && shw.on);
    updateDrops(dt, on); updateSplash(dt);
    updateSteam(dt, t);
    // الأرض
    if (on) wTray = Math.min(1, wTray + dt / 3); else wTray = Math.max(0, wTray - dt / 120);
    wFront = Math.max(0, wFront - dt / 150); wTub = Math.max(0, wTub - dt / 150);
    trayM.opacity = wTray * .42; frontM.opacity = wFront * .38; tubM.opacity = wTub * .38;
    for (const c of chars()) {
      try { footprints(c, dt); drips(c, dt); updateFoam(c, dt, t); updateWrap(c); if (ok(c)) arms(c, t); else propFor(c, null); } catch (e) { console.warn('bath', e); }
    }
    for (const c of [...foamOf.keys()]) if (!chars().includes(c)) { const f = foamOf.get(c); scene.remove(f.hm, f.bm); foamOf.delete(c); }
    for (const c of [...wraps.keys()]) if (!chars().includes(c)) { scene.remove(wraps.get(c).g); wraps.delete(c); }
    updatePrints(dt); updateDrips(dt); updateTub(dt, t); sounds(dt);
    if (tapStream) tapStream.visible = chars().some(c => c.root.visible && (c.mode === 'brush' || (c.mode === 'handwash' && dataOf(c).wc && dataOf(c).wc.s === 'wash')) && dataOf(c).obj === 'bsink');
    // البرنس اللي حد لابسه مش بيبان متعلّق
    if (robesObj) for (const k of ['m', 'f']) robesObj.userData.hang[k].visible = !chars().some(c => { const b = bathOf(c); return b && b.tw === 'r' && (dataOf(c).g || c.g) === k; });
  }
  if (tubObj) disc(.5, tubM, tubObj, 0, .015, .78, 1.6, .7);

  function marks(want) {
    if (!home()) return;
    if (shw && shw.on && !chars().some(c => SHOWER.includes(c.mode))) want.set('shower', '💧');
    if (tub && !tub.dr) want.set('tub', tubLevel() < 1 ? '🚰' : '🫧');
  }

  let lastOn = null;
  net.on('bath', v => {
    const ns = (v && v.shower) || null;
    const was = !!(shw && shw.on), is = !!(ns && ns.on);
    if (lastOn !== null && was !== is && I.shower && home()) sfx(is ? 'tapOn' : 'tapOff', { at: { x: I.shower.x, z: I.shower.z } });
    lastOn = is; shw = ns; tub = (v && v.tub) || null; refresh();
  });
  net.on('clean', v => { clean = v || {}; if (!myClean && clean[uid()]) myClean = clean[uid()]; if (!clean[uid()] && !myClean) { myClean = { c: 70, t: now() }; cleanDirty = 1; } updatePill(); });

  // للتجربة الأوتوماتيك بس
  let printsMade = 0; const pr0 = footprints; footprints = (c, dt) => { const n = printN; pr0(c, dt); if (printN !== n) printsMade++; };
  const dbg = () => ({ drops: drops.visible, frost: frostMat.opacity, steam, mirror: mirrorFog, foam: c => foamFor(c), prop: c => props.get(c)?.key || null, shw, tub, level: tubLevel, wrap: c => !!(wraps.get(c) && wraps.get(c).g.visible) || !!(c._wear && c._wear.on), wear: c => wearDbg(c), prints: () => printsMade, column: () => !!(column && column.visible), tap: () => !!(tapStream && tapStream.visible), mirrorObj: () => mirror, propObj: c => props.get(c)?.obj || null, dryP: c => c._dryP || 0, wetK: c => c._wetK || 0, inBox: c => inShowerBox(c) });
  return { dbg, act, update, marks, mateActions, onEvent: ev => onCall(ev) || onEvent(ev), clean: () => cleanOf(uid()), dress: () => { const b = { ...(st().bath || {}) }; if (b.tw) { delete b.tw; delete b.te; setBath(b); } } };
}
