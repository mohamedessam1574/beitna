// 💡 مفتاح نور أوضة النوم (نور، أباجورة بس، ضلمة بنور القمر) + 👕 تغيير اللبس ورا برافان. متزامن أونلاين.
import * as THREE from 'three';
import { Avatar, OUTFITS } from './avatar.js?v=119';

export function initRooms(ctx) {
  const { scene, net, world, toast, sfx } = ctx;
  const I = world.items, M = world.M;
  let light = 'on', dark = 0, moonK = 0, flow = 0;

  /* =================== المفتاح =================== */
  const sw = new THREE.Group();
  world.box(sw, .09, .13, .012, M('#f4f1ea', { roughness: .4 }), 0, 1.12, 0);
  const rocker = world.box(sw, .035, .055, .012, M('#ffffff', { roughness: .3 }), 0, 1.158, .008);
  const led = world.box(sw, .008, .008, .004, new THREE.MeshBasicMaterial({ color: '#7fd17f' }), 0, 1.225, .014, false);
  world.add(sw, -5.85, -.085, Math.PI, null, { id: 'bswitch', name: 'مفتاح النور 💡', actions: [], spots: [{ az: .5 }] });
  const A = (id, label) => ({ id, label, r: 1 });
  function refresh() {
    const it = I.bswitch; if (!it) return;
    it.actions = light === 'on' ? [A('off', 'اطفي النور 🌙'), A('lamp', 'الأباجورة بس 🕯️')] : light === 'lamp' ? [A('on', 'ولّع النور 💡'), A('off', 'اطفي الأباجورة كمان 🌙')] : [A('on', 'ولّع النور 💡'), A('lamp', 'ولّع الأباجورة بس 🕯️')];
    it.name = `مفتاح النور 💡 (${light === 'on' ? 'منوّر' : light === 'lamp' ? 'الأباجورة بس' : 'مطفي'})`;
    rocker.rotation.x = light === 'on' ? -.25 : .25;
    led.material.color.set(light === 'on' ? '#7fd17f' : '#ffb347');
  }
  function act(id) {
    const tok = ++flow, it = I.bswitch, s = it.spots[0];
    ctx.walkTo(s.ax, s.az, () => {
      if (tok !== flow) return;
      const m = ctx.me(); m.face(it.x, it.z); m.act('switch'); ctx.publish({ act: 'switch', obj: null, face: [it.x, it.z] });
      setTimeout(() => {
        if (tok !== flow || ctx.me().mode !== 'switch') return;
        net.setShared('bedLight', id);
        if (net.offline) setLight(id, true);
        sfx(id === 'on' ? 'lswitchOn' : 'lswitchOff', { at: { x: it.x, z: it.z } });
        if (id === 'off' && ctx.isNight()) toast('النور اتطفى 🌙 نور القمر داخل من الشباك', 2400);
        setTimeout(() => { if (tok === flow && ctx.me().mode === 'switch') ctx.goIdle(); }, 400);
      }, 380);
    }, { act: 'switch' });
  }

  /* =================== الضلمة ونور القمر =================== */
  // صندوق شفاف غامق جوه الأوضة: كل اللي جوه بيغمق بالراحة زي ما النور بيطفى
  const shade = new THREE.Mesh(new THREE.BoxGeometry(6.84, 2.56, 5.84), new THREE.MeshBasicMaterial({ color: '#05070e', transparent: true, opacity: 0, depthWrite: false, fog: false }));
  shade.position.set(-4.5, 1.29, -3.0); shade.renderOrder = 5; shade.visible = false; scene.add(shade);
  const moon = new THREE.SpotLight('#a9c1ff', 0, 7, .6, .7, 1.4);
  moon.position.set(-8.6, 2.4, -4.4); moon.target.position.set(-5.4, 0, -3.6); scene.add(moon, moon.target);
  const beamTex = (() => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const x = cv.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(190,210,255,.0)'); g.addColorStop(.3, 'rgba(190,210,255,.5)'); g.addColorStop(1, 'rgba(190,210,255,.0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 128); return new THREE.CanvasTexture(cv); })();
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 3.4), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  beam.position.set(-6.4, .02, -4.1); beam.rotation.set(-Math.PI / 2, 0, -.35); beam.renderOrder = 6; scene.add(beam);
  function setLight(v, local) {
    const was = light; light = v || 'on'; refresh();
    if (!local && was !== light && ctx.inGame()) sfx(light === 'on' ? 'lswitchOn' : 'lswitchOff', { at: I.bswitch ? { x: I.bswitch.x, z: I.bswitch.z } : null, vol: .8 });
    ctx.onLight && ctx.onLight(light);
  }
  function update(dt) {
    const night = ctx.isNight(), home = ctx.place() === 'home';
    const want = !home || light === 'on' ? 0 : light === 'lamp' ? (night ? .34 : .12) : (night ? .6 : .2);
    dark += (want - dark) * Math.min(1, dt * 6);
    shade.material.opacity = dark; shade.visible = dark > .01;
    const mk = home && night && light !== 'on' ? 1 : 0;
    moonK += (mk - moonK) * Math.min(1, dt * 3);
    moon.intensity = moonK * (light === 'off' ? 9 : 4); moon.visible = moonK > .01;
    beam.material.opacity = moonK * (light === 'off' ? .22 : .1); beam.visible = moonK > .01;
  }
  // اللمبات اللي في الأوضة: شغالة ولا لأ
  const lit = l => l.room !== 'bed' || light === 'on' || (light === 'lamp' && l.small) ? 1 : 0;

  /* =================== 👕 تغيير اللبس ورا برافان =================== */
  const panelTex = (() => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#efe2c8'; x.fillRect(0, 0, 64, 128); x.strokeStyle = 'rgba(150,110,70,.35)'; x.lineWidth = 2; for (let i = 0; i < 128; i += 12) { x.beginPath(); x.moveTo(0, i); x.quadraticCurveTo(32, i + 6, 64, i); x.stroke(); } x.fillStyle = 'rgba(190,120,90,.35)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(16 + (i % 2) * 32, 16 + i * 20, 5, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const frameM = new THREE.MeshStandardMaterial({ color: '#6e4a2f', roughness: .5 }), clothM = new THREE.MeshStandardMaterial({ map: panelTex, roughness: .9, side: THREE.DoubleSide });
  function makeScreen() {
    const g = new THREE.Group(), W = .52, H = 1.72;
    const panel = () => { const p = new THREE.Group(); const c = new THREE.Mesh(new THREE.PlaneGeometry(W - .05, H - .12), clothM); c.position.set(W / 2, H / 2 + .04, 0); p.add(c); [0, W].forEach(x => { const f = new THREE.Mesh(new THREE.BoxGeometry(.03, H, .03), frameM); f.position.set(x, H / 2, 0); p.add(f); }); [.05, H - .02].forEach(y => { const f = new THREE.Mesh(new THREE.BoxGeometry(W, .03, .03), frameM); f.position.set(W / 2, y, 0); p.add(f); }); p.traverse(o => { if (o.isMesh) o.castShadow = true; }); return p; };
    // تلات ضلف حوالين الشخصية (قدام ويمين وشمال)
    const a = panel(), b = panel(), c = panel();
    b.position.set(-W / 2, 0, .42);
    a.position.set(-W / 2, 0, .42); a.rotation.y = Math.PI / 2 + .3;
    c.position.set(W / 2, 0, .42); c.rotation.y = Math.PI / 2 - .3;
    g.add(a, b, c); g.userData.p = [a, b, c];
    return g;
  }
  const busy = new Map();
  Avatar.outfitFx = (ch, apply) => {
    if (busy.has(ch)) { busy.get(ch).apply = apply; return; }
    const scr = makeScreen(); scene.add(scr);
    const job = { apply, t: 0, scr }; busy.set(ch, job);
    sfx('cloth', { at: { x: ch.pos.x, z: ch.pos.z } });
    setTimeout(() => sfx('cloth', { at: { x: ch.pos.x, z: ch.pos.z }, vol: .8 }), 700);
  };
  function updateFx(dt) {
    busy.forEach((j, ch) => {
      j.t += dt;
      const T = 1.9, open = Math.min(1, j.t / .35), close = Math.max(0, (j.t - (T - .35)) / .35), k = open * (1 - close);
      const y = ch.yaw;
      j.scr.position.set(ch.pos.x, ch.pos.y > .1 ? ch.pos.y : 0, ch.pos.z); j.scr.rotation.y = y;
      j.scr.scale.set(1, Math.max(.02, k), 1);
      // الشخصية بتختفي ورا البرافان وبتطلع باللبس الجديد
      ch.holder && (ch.holder.visible = !(j.t > .3 && j.t < T - .3));
      if (j.t > .9 && j.apply) { j.apply(); j.apply = null; }
      if (j.t >= T) { scene.remove(j.scr); busy.delete(ch); if (ch.holder) ch.holder.visible = true; }
    });
  }
  // الدولاب: اختار لبسك
  function outfitHTML(cur) {
    return `<h4 style="margin:10px 0 6px">👕 غيّر هدومك</h4><div class="outfits">${Object.entries(OUTFITS).filter(([k, o]) => !o.shop || (ctx.hasOutfit && ctx.hasOutfit(k))).map(([k, o]) => `<button class="btn${k === cur ? ' on' : ''}" data-o="${k}">${o.ic} ${o.n}</button>`).join('')}</div>`;
  }

  net.onShared((k, v) => { if (k === 'bedLight') setLight(v); });
  refresh();
  return { act, update: dt => { update(dt); updateFx(dt); }, lit, light: () => light, outfitHTML };
}
