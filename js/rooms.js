// 💡 نور البيت كله بمفاتيح زي الحقيقة (كل أوضة لوحدها، أباجورات، نور برا والزينة) + 👕 تغيير اللبس ورا برافان. متزامن أونلاين.
import * as THREE from 'three';
import { VLight } from './lights.js?v=172';
import { Avatar, OUTFITS } from './avatar.js?v=172';

export function initRooms(ctx) {
  const { scene, net, world, toast, sfx } = ctx;
  const I = world.items, M = world.M;
  /* =================== 💡 نور البيت زي الحقيقة (نسخة 128، طلب محمد) ===================
     مفتاح على الحيطة جنب باب كل أوضة (الصالة والمطبخ وأوضة النوم والحمام وأوضة النونة)،
     لمبة سقف في كل أوضة بتنوّرها هي بس والأوضة المطفية بتفضل ضلمة بالليل، أباجورة على كل كومودينو بزرار لوحدها،
     ومفتاح جنب باب البيت لنور برا (لمبة الباب وعواميد الجنينة) وللزينة. كله متزامن والنور بيفضل زي ما سبتوه. */
  const H = 2.6, PI = Math.PI;
  const RN = { liv: 'الصالة', kit: 'المطبخ', bed: 'أوضة النوم', bath: 'الحمام', baby: 'أوضة النونة' };
  const SW = {
    liv: { id: 'sw_liv', x: -4.85, z: 5.915, ry: PI },
    kit: { id: 'sw_kit', x: .085, z: 4.85, ry: PI / 2 },
    bed: { id: 'bswitch', x: -5.85, z: -.085, ry: PI },
    bath: { id: 'sw_bath', x: .22, z: -.085, ry: PI },
    baby: { id: 'sw_baby', x: 4.72, z: -.085, ry: PI },
    out: { id: 'sw_out', x: -3.15, z: 5.915, ry: PI, two: true },
  };
  // الأوضة من المكان
  const roomAt = (x, z) => Math.abs(x) > 8 || Math.abs(z) > 6 ? 'out' : z >= 0 ? (x < 0 ? 'liv' : 'kit') : x < -1 ? 'bed' : x < 3 ? 'bath' : 'baby';
  let L = {}, legacy = null, flow = 0;
  // من غير ما حد يلمس حاجة كل النور منوّر (زي الأول)
  const get = k => {
    if (L[k] != null) return L[k] ? 1 : 0;
    if (legacy && (k === 'bed' || k === 'lampL' || k === 'lampR')) return k === 'bed' ? (legacy === 'on' ? 1 : 0) : (legacy === 'off' ? 0 : 1);
    return 1;
  };
  const plate = M('#f4f1ea', { roughness: .4 }), rockM = M('#ffffff', { roughness: .3 });
  // المفتاح بيقعد على حرف الحيطة لما تتقص عشان الكاميرا (ميفضلش طاير في الهوا)
  const wallOf = (x, z) => world.walls.find(w => { const p = w.mesh.position, g = w.mesh.geometry.parameters; return w.ax === 'x' ? Math.abs(p.z - z) < .2 && Math.abs(x - p.x) < g.width / 2 : Math.abs(p.x - x) < .2 && Math.abs(z - p.z) < g.depth / 2; });
  const sws = {};
  Object.entries(SW).forEach(([k, d]) => {
    const g = new THREE.Group();
    world.box(g, d.two ? .15 : .09, .13, .012, plate, 0, 1.12, 0);
    const mk = dx => ({ r: world.box(g, .035, .055, .012, rockM, dx, 1.158, .008), led: world.box(g, .008, .008, .004, new THREE.MeshBasicMaterial({ color: '#7fd17f' }), dx, 1.225, .014, false) });
    const parts = d.two ? [mk(-.035), mk(.035)] : [mk(0)];
    world.add(g, d.x, d.z, d.ry, null, { id: d.id, name: 'مفتاح النور 💡', actions: [], spots: [{ az: .5 }] });
    sws[k] = { g, parts, wall: wallOf(d.x, d.z) };
  });
  const A = (key, v, label) => ({ id: `lt:${key}:${v}`, label, r: 1 });
  const LAMP_ITEM = { lampL: 'bedlampL', lampR: 'bedlampR' };
  function refresh() {
    Object.entries(SW).forEach(([k, d]) => {
      const it = I[d.id], s = sws[k]; if (!it) return;
      if (k === 'out') {
        const o = get('out'), f = get('fairy'), hasF = world.fairy && world.fairy.length;
        it.actions = [o ? A('out', 0, 'طفّي نور برا 🌙') : A('out', 1, 'نوّر نور برا 💡')];
        if (hasF) it.actions.push(f ? A('fairy', 0, 'طفّي الزينة') : A('fairy', 1, 'نوّر الزينة 🏮'));
        it.name = `مفاتيح برا 💡 (النور ${o ? 'منوّر' : 'مطفي'}${hasF ? '، الزينة ' + (f ? 'منوّرة' : 'مطفية') : ''})`;
        [o, f].forEach((v, i) => { s.parts[i].r.rotation.x = v ? -.25 : .25; s.parts[i].led.material.color.set(v ? '#7fd17f' : '#ffb347'); });
        return;
      }
      const on = get(k);
      it.actions = [on ? A(k, 0, 'طفّي 🌙') : A(k, 1, 'نوّر 💡')];
      if (k === 'bed') it.actions.push(get('lampL') || get('lampR') ? A('lamps', 0, 'طفّي الأباجورات كمان 🕯️') : A('lamps', 1, 'ولّع الأباجورات 🕯️'));
      it.name = `مفتاح نور ${RN[k]} 💡 (${on ? 'منوّر' : 'مطفي'})`;
      s.parts[0].r.rotation.x = on ? -.25 : .25; s.parts[0].led.material.color.set(on ? '#7fd17f' : '#ffb347');
    });
    Object.entries(LAMP_ITEM).forEach(([k, id]) => {
      const it = I[id]; if (!it) return; const on = get(k);
      it.actions = [on ? A(k, 0, 'اطفي الأباجورة 🌙') : A(k, 1, 'ولّع الأباجورة 🕯️')];
      it.name = `الأباجورة 🕯️ (${on ? 'منوّرة' : 'مطفية'})`;
    });
  }
  function apply(key, v) {
    const keys = key === 'lamps' ? ['lampL', 'lampR'] : [key];
    keys.forEach(k => net.setShared('lights/' + k, v ? 1 : 0));
    if (net.offline) { keys.forEach(k => (L[k] = v ? 1 : 0)); changed(); }
  }
  function act(id, item) {
    // الأوامر القديمة (اختبارات): مفتاح أوضة النوم
    let key, v;
    if (id === 'on') { key = 'bed'; v = 1; } else if (id === 'off') { key = 'bed'; v = 0; } else if (id === 'lamp') { key = 'bed'; v = 0; }
    else { const p = String(id).split(':'); if (p[0] !== 'lt') return; key = p[1]; v = +p[2]; }
    const legacyLamp = id === 'lamp' || id === 'off';
    const swKey = key === 'fairy' ? 'out' : key === 'lamps' ? 'bed' : key;
    const it = LAMP_ITEM[key] ? I[LAMP_ITEM[key]] : I[SW[swKey] && SW[swKey].id];
    if (!it) return;
    const tok = ++flow, s = it.spots[0];
    ctx.walkTo(s.ax, s.az, () => {
      if (tok !== flow) return;
      const m = ctx.me(); m.face(it.x, it.z); m.act('switch'); ctx.publish({ act: 'switch', obj: null, face: [it.x, it.z] });
      setTimeout(() => {
        if (tok !== flow || ctx.me().mode !== 'switch') return;
        apply(key, v);
        if (legacyLamp) apply('lamps', id === 'lamp' ? 1 : 0);
        sfx(v ? 'lswitchOn' : 'lswitchOff', { at: { x: it.x, z: it.z } });
        if (!v && ctx.isNight() && key === 'bed' && !get('lampL') && !get('lampR')) toast('النور اتطفى 🌙 نور القمر داخل من الشباك', 2400);
        setTimeout(() => { if (tok === flow && ctx.me().mode === 'switch') ctx.goIdle(); }, 400);
      }, 380);
    }, { act: 'switch' });
  }
  function changed(remote) {
    refresh();
    ctx.onLight && ctx.onLight();
  }

  /* =================== لمبات السقف الجديدة ولمبة باب البيت =================== */
  const newLamps = [];
  const brass = M('#b8955a', { metalness: .7, roughness: .35 });
  // نجفة الصالة: 3 أدرع بأباليك قماش
  {
    const g = new THREE.Group(), sm = new THREE.MeshStandardMaterial({ color: '#f6ecd8', roughness: .8, side: THREE.DoubleSide, emissive: '#000' });
    world.cyl(g, .08, .08, .03, brass, 0, H - .03, 0, 14); world.cyl(g, .008, .008, .54, M('#333'), 0, H - .58, 0, 6);
    world.sph(g, .06, brass, 0, H - .62, 0);
    let first = null;
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * PI * 2, x = Math.cos(a) * .3, z = Math.sin(a) * .3;
      const arm = world.box(g, .3, .015, .015, brass, x / 2, H - .63, z / 2, false); arm.rotation.y = -a;
      const sh = world.cyl(g, .07, .12, .14, sm, x, H - .62, z, 16); sh.castShadow = false; first = first || sh;
    }
    // (نسخة 143، طلب محمد) كانت فوق الخط اللي بين الكنبة والتلفزيون فبتداري الشاشة، فاتنقلت ناحية الحيطة اللي ورا
    g.position.set(-4.9, 0, 1.35); (world.root || scene).add(g);
    newLamps.push({ shade: first, pos: [-4.9, 1.95, 1.35], room: 'liv' });
  }
  // لمبة سقف الحمام (بلافونيرة مدوّرة)
  {
    const g = new THREE.Group(), sm = new THREE.MeshStandardMaterial({ color: '#fbfaf5', roughness: .35, emissive: '#000' });
    world.cyl(g, .2, .2, .02, M('#e6e6e6'), 0, H - .02, 0, 24);
    const d = world.sph(g, .18, sm, 0, H - .03, 0); d.scale.y = .35; d.castShadow = false;
    g.position.set(1, 0, -3); (world.root || scene).add(g);
    newLamps.push({ shade: d, pos: [1, 2.2, -3], room: 'bath' });
  }
  // لمبة على حيطة باب البيت من برا (فانوس)
  {
    const g = new THREE.Group(), gm = new THREE.MeshStandardMaterial({ color: '#fff3d0', roughness: .2, emissive: '#000', transparent: true, opacity: .9 }), bk = M('#2b2b2b', { metalness: .5, roughness: .4 });
    world.box(g, .08, .12, .04, bk, 0, 1.95, .02);
    world.box(g, .03, .03, .14, bk, 0, 2.03, .09);
    world.box(g, .16, .03, .16, bk, 0, 1.92, .2);
    const gl = world.box(g, .13, .2, .13, gm, 0, 1.95, .2, false); gl.castShadow = false;
    world.box(g, .17, .03, .17, bk, 0, 2.15, .2);
    g.position.set(-4.95, 0, 6.08); (world.root || scene).add(g);
    const w = wallOf(-4.95, 6); if (w) w.kids.push(g);
    newLamps.push({ shade: gl, pos: [-4.95, 2.0, 6.55], outdoor: true, porch: true });
  }
  world.lamps.push(...newLamps);

  /* =================== الضلمة في كل أوضة مطفية ونور القمر =================== */
  // صندوق شفاف غامق جوه كل أوضة: كل اللي جوه بيغمق بالراحة زي ما النور بيطفى (أخف كتير من نور حقيقي)
  const BOX = { liv: [-8, 0, 0, 6], kit: [0, 0, 8, 6], bed: [-8, -6, -1, 0], bath: [-1, -6, 3, 0], baby: [3, -6, 8, 0] };
  const shades = {};
  Object.entries(BOX).forEach(([k, [x0, z0, x1, z1]]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 - .16, 2.56, z1 - z0 - .16), new THREE.MeshBasicMaterial({ color: '#05070e', transparent: true, opacity: 0, depthWrite: false, fog: false }));
    m.position.set((x0 + x1) / 2, 1.29, (z0 + z1) / 2); m.renderOrder = 5; m.visible = false; scene.add(m);
    shades[k] = { m, v: 0 };
  });
  const moon = ctx.spot(new VLight('#a9c1ff', 0, 7, .6, .7, 1.4));
  moon.position.set(-8.6, 2.4, -4.4); moon.target.position.set(-5.4, 0, -3.6); scene.add(moon, moon.target);
  let moonK = 0;
  const beamTex = (() => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const x = cv.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(190,210,255,.0)'); g.addColorStop(.3, 'rgba(190,210,255,.5)'); g.addColorStop(1, 'rgba(190,210,255,.0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 128); return new THREE.CanvasTexture(cv); })();
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 3.4), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  beam.position.set(-6.4, .02, -4.1); beam.rotation.set(-Math.PI / 2, 0, -.35); beam.renderOrder = 6; scene.add(beam);
  let nightK = 0, fairyN = -1;
  function update(dt) {
    const home = ctx.place() === 'home', night = ctx.isNight(), pw = ctx.power ? ctx.power() : 1;
    nightK += ((night ? 1 : 0) - nightK) * Math.min(1, dt * 2);
    const lampOn = k => pw && get(k);
    Object.entries(shades).forEach(([k, s]) => {
      let want = 0;
      if (home && !lampOn(k)) {
        want = .14 + .46 * nightK;
        if (k === 'bed' && (lampOn('lampL') || lampOn('lampR'))) want = .1 + .24 * nightK * (lampOn('lampL') && lampOn('lampR') ? .85 : 1);
        if (k === 'liv' && lampOn('kit')) want *= .6; if (k === 'kit' && lampOn('liv')) want *= .6; // الصالة والمطبخ مفتوحين على بعض
        if (k === 'bath') want = Math.min(.66, want * 1.1);
        if (!pw) want *= .6; // النور قاطع: الضلمة جاية من الجو نفسه
      }
      s.v += (want - s.v) * Math.min(1, dt * 6);
      s.m.material.opacity = s.v; s.m.visible = s.v > .01;
    });
    // الزينة لو اتشرت بعدين: زرارها يظهر في مفتاح برا
    const nf = world.fairy ? world.fairy.length : 0; if (nf !== fairyN) { fairyN = nf; refresh(); }
    // سلايد المفاتيح مع الحيطة لما تتقص
    Object.values(sws).forEach(s => { if (s.wall) s.g.position.y = Math.min(0, H * s.wall.s - 1.32); });
    const mk = home && night && !lampOn('bed') ? 1 : 0;
    moonK += (mk - moonK) * Math.min(1, dt * 3);
    const dim = lampOn('lampL') || lampOn('lampR');
    moon.intensity = moonK * (dim ? 4 : 9); moon.visible = moonK > .01;
    beam.material.opacity = moonK * (dim ? .1 : .22); beam.visible = moonK > .01;
  }
  // اللمبة دي منوّرة؟ (المفتاح بتاعها)
  const keyOf = l => l.outdoor ? 'out' : l.lk ? l.lk : roomAt(l.pos[0], l.pos[2]);
  const lit = l => get(keyOf(l));
  // الشبابيك بتنوّر من برا لو أوضتها منوّرة
  const winRoom = new Map(), _v = new THREE.Vector3();
  const winLit = g => { let k = winRoom.get(g); if (!k) { g.getWorldPosition(_v); k = roomAt(_v.x - Math.sign(_v.x) * .2, _v.z - Math.sign(_v.z) * .2); winRoom.set(g, k); } return k === 'bed' ? (get('bed') ? 1 : get('lampL') || get('lampR') ? .35 : 0) : get(k); };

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
      // نام على السرير والبرافان لسه مفتوح (موبايل بطيء)؟ ميطلعش فوق السرير
      if (ch.mode === 'sleep' || ch.mode === 'lie') { if (j.apply) { j.apply(); j.apply = null; } j.t = 1.9; }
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
  function outfitHTML(cur, g) {
    return `<h4 style="margin:10px 0 6px">👕 غيّر هدومك</h4><div class="outfits">${Object.entries(OUTFITS).filter(([k, o]) => (!o.shop || (ctx.hasOutfit && ctx.hasOutfit(k))) && !o.hide && (!o.g || !g || o.g === g)).map(([k, o]) => `<button class="btn${k === cur ? ' on' : ''}" data-o="${k}">${o.ic} ${o.n}</button>`).join('')}</div>`;
  }

  net.onShared((k, v) => {
    if (k === 'bedLight') { legacy = v || 'on'; changed(); }
    if (k !== 'lights') return;
    const nv = v || {}, was = L; L = { ...nv };
    // صوت التكّة لما التاني يدوس على مفتاح
    if (ctx.inGame()) for (const key of Object.keys(nv)) if ((was[key] ?? 1) !== nv[key]) {
      const swk = key === 'fairy' ? 'out' : key; const it = I[LAMP_ITEM[key] || (SW[swk] && SW[swk].id)];
      sfx(nv[key] ? 'lswitchOn' : 'lswitchOff', { at: it ? { x: it.x, z: it.z } : null, vol: .8 }); break;
    }
    changed(true);
  });
  refresh();
  const light = () => get('bed') ? 'on' : get('lampL') || get('lampR') ? 'lamp' : 'off';
  return { act, update: dt => { update(dt); updateFx(dt); }, lit, light, get, winLit, outOn: () => !!get('out'), fairyOn: () => !!get('fairy'), refresh, newLamps, outfitHTML };
}
