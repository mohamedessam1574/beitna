// 🪶 حرب مخدات: تمسك مخدة من السرير وترميها على حبيبك. المخدة بتطير بقوس حقيقي وبتلف في الهوا،
// ولما تخبط الريش بيطير ويقع على الأرض بالراحة. كل خبطة بنقطة، والضحك بصوت حقيقي. كله متزامن أونلاين.
import * as THREE from 'three';

const LYING = ['sleep', 'lie', 'nap'];
const SEATED = ['sit', 'watch', 'dine', 'toilet', 'swing', 'drive', 'guitar'];
const FLOOR_LIFE = 45;     // الريش بيفضل على الأرض قد إيه قبل ما يختفي (ثانية)

export function initPillow(ctx) {
  const { scene, net, world, toast, sfx } = ctx;
  const now = () => net.now();
  const uid = () => net.uid || 'me';
  const me = () => ctx.me();
  const st = () => ctx.state();
  const vf = (g, m, f) => g === 'f' ? f : m;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let P = {}, fx = null, sc = {}, lastFx = 0, flow = 0, refreshT = 0, barSig = '', scoreSig = '', throwing = null;

  // بيت الصحاب (نسخة 178): مخدة لكل سرير فردي بدل اتنين على سرير واحد
  const BEDS = ctx.beds || null, IX = BEDS ? BEDS.map((_, i) => i) : [0, 1], bedOf = i => BEDS ? BEDS[i] : world.items.bed;

  /* =================== شكل المخدة =================== */
  // مكعب متقسم، وبننفخه من النص عشان يبقى مخدة طرية حوافها رفيعة
  const pillowGeo = (() => {
    const g = new THREE.BoxGeometry(1, 1, 1, 10, 3, 8), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const ax = Math.abs(v.x * 2), az = Math.abs(v.z * 2);
      const puff = Math.pow(Math.max(0, 1 - ax * ax), .55) * Math.pow(Math.max(0, 1 - az * az), .55);
      v.y *= .18 + puff * .82;
      v.x *= 1 + (1 - az) * .04; v.z *= 1 + (1 - ax) * .05;
      p.setXYZ(i, v.x * .7, v.y * .17, v.z * .42);
    }
    g.computeVertexNormals(); return g;
  })();
  const pillowTex = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = 'rgba(180,170,160,.35)'; x.lineWidth = 1;
    for (let i = 0; i < 64; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.stroke(); }
    x.strokeStyle = 'rgba(200,120,140,.35)'; x.lineWidth = 3; x.strokeRect(3, 3, 58, 58);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const pillowMat = [new THREE.MeshStandardMaterial({ color: '#ffffff', map: pillowTex, roughness: .95 }), new THREE.MeshStandardMaterial({ color: '#fbe9ee', map: pillowTex, roughness: .95 })];
  const pillows = IX.map(i => {
    const m = new THREE.Mesh(pillowGeo, pillowMat[i % 2]); m.castShadow = true; m.receiveShadow = true;
    m.userData.item = 'pillow' + i; scene.add(m);
    return { m, i, pos: new THREE.Vector3(), q: new THREE.Quaternion(), squash: 0 };
  });
  // المخدات الأصلية بتاعة السرير بنخفيها، ونحط مكانها المخدات اللي بتتشال
  const bedPillowLocal = BEDS ? BEDS.map(() => new THREE.Vector3(0, .61, -.78)) : [new THREE.Vector3(-.45, .61, -.78), new THREE.Vector3(.45, .61, -.78)];
  function hideBedPillows() { for (const b of BEDS || [world.items.bed]) if (b) b.obj.traverse(o => { if (o.isMesh && o.userData.pillow) o.visible = false; }); }
  hideBedPillows();

  /* =================== الريش =================== */
  const featherTex = (() => {
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 64; const x = cv.getContext('2d');
    const gr = x.createRadialGradient(16, 30, 2, 16, 30, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.7, 'rgba(250,248,244,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.beginPath(); x.ellipse(16, 30, 11, 28, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(200,190,175,.9)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(16, 4); x.quadraticCurveTo(18, 32, 15, 62); x.stroke();
    x.strokeStyle = 'rgba(215,205,195,.5)'; x.lineWidth = .6;
    for (let y = 10; y < 56; y += 3) { x.beginPath(); x.moveTo(16, y); x.lineTo(6, y - 5); x.moveTo(16, y); x.lineTo(26, y - 5); x.stroke(); }
    return new THREE.CanvasTexture(cv);
  })();
  const MAXF = ctx.mobile ? 110 : 200;
  const fGeo = new THREE.PlaneGeometry(.05, .1);
  const fMat = new THREE.MeshStandardMaterial({ map: featherTex, alphaTest: .25, side: THREE.DoubleSide, roughness: 1, color: '#ffffff' });
  const feathers = new THREE.InstancedMesh(fGeo, fMat, MAXF); feathers.frustumCulled = false; feathers.count = 0;
  feathers.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(feathers);
  const F = []; for (let i = 0; i < MAXF; i++) F.push({ on: false });
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
  function burst(x, y, z, n, power = 1) {
    for (let k = 0; k < n; k++) {
      let f = F.find(o => !o.on);
      if (!f) f = F.reduce((a, b) => (b.age > a.age ? b : a));   // اللي بقاله كتير على الأرض يتشال الأول
      const a = Math.random() * Math.PI * 2, up = .3 + Math.random() * .9, sp = (1.2 + Math.random() * 2.4) * power;
      Object.assign(f, {
        on: true, age: 0, rest: false, x: x + (Math.random() - .5) * .15, y: y + (Math.random() - .5) * .15, z: z + (Math.random() - .5) * .15,
        vx: Math.cos(a) * sp * (1 - up * .5), vy: up * sp * .9, vz: Math.sin(a) * sp * (1 - up * .5),
        rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, ph: Math.random() * 6, fr: 1.5 + Math.random() * 2, sz: .7 + Math.random() * .6, life: FLOOR_LIFE + Math.random() * 20,
      });
    }
  }
  // الريش بيقع على السرير لو فوقه، وإلا على الأرض
  function floorAt(x, z) {
    for (const b of BEDS || [world.items.bed]) if (b) { const c = Math.cos(-b.ry), s = Math.sin(-b.ry), dx = x - b.x, dz = z - b.z, lx = dx * c + dz * s, lz = -dx * s + dz * c; if (Math.abs(lx) < (BEDS ? .46 : .93) && Math.abs(lz) < 1.05) return .61; }
    return .012;
  }
  function updateFeathers(dt) {
    let n = 0;
    for (const f of F) {
      if (!f.on) continue;
      f.age += dt;
      if (!f.rest) {
        // مقاومة الهوا كبيرة، فالريشة بتوصل لسرعة صغيرة وتنزل تتمايل يمين وشمال
        const drag = Math.exp(-3.2 * dt);
        f.vx *= drag; f.vz *= drag; f.vy = f.vy * drag - 2.2 * dt;
        if (f.vy < -.32) f.vy = -.32 + (f.vy + .32) * Math.exp(-6 * dt);
        const sw = Math.sin(f.age * f.fr + f.ph);
        f.x += (f.vx + Math.cos(f.ph) * sw * .22) * dt; f.z += (f.vz + Math.sin(f.ph) * sw * .22) * dt; f.y += f.vy * dt;
        f.rx = Math.sin(f.age * f.fr * 1.3 + f.ph) * .9; f.rz = Math.cos(f.age * f.fr + f.ph) * .7; f.ry += dt * .8;
        const fl = floorAt(f.x, f.z);
        if (f.y <= fl && f.vy <= 0) { f.y = fl + .004; f.rest = true; f.rx = -Math.PI / 2 + (Math.random() - .5) * .25; f.rz = (Math.random() - .5) * .25; f.age = 0; }
      } else if (f.age > f.life) { f.on = false; continue; }
      const k = f.rest && f.age > f.life - 4 ? Math.max(0, (f.life - f.age) / 4) : 1;
      _e.set(f.rx, f.ry, f.rz, 'YXZ'); _q.setFromEuler(_e); _s.setScalar(f.sz * k); _p.set(f.x, f.y, f.z);
      feathers.setMatrixAt(n++, _m4.compose(_p, _q, _s));
    }
    feathers.count = n;
    if (n) feathers.instanceMatrix.needsUpdate = true;
  }
  const floorFeathers = () => F.filter(f => f.on && f.rest).length;
  function sweepFeathers() { F.forEach(f => (f.on = false)); feathers.count = 0; }

  /* =================== حالة المخدات =================== */
  const online = u => u === uid() || !!ctx.others().get(u)?.data?.on;
  // مخدة مع حد خرج من اللعبة بتتحسب إنها على السرير
  const pst = i => { const s = (P && P[i]) || { s: 'bed' }; return s.s === 'hand' && !online(s.u) ? { s: 'bed', stale: s.u } : s; };
  const holding = () => { const v = st().pil; return IX.includes(v) ? v : null; };
  const charOf = u => u === uid() ? me() : ctx.others().get(u)?.char;
  const holderOf = i => { const s = pst(i); if (s.s !== 'hand') return null; const c = charOf(s.u); return c && c.root.visible ? c : null; };
  const nameOf = u => u === uid() ? ctx.myName() : (ctx.others().get(u)?.data?.name || 'حبيبك');
  const gOf = u => u === uid() ? ctx.myG() : (ctx.others().get(u)?.data?.g || 'm');

  /* =================== الأفعال =================== */
  const A = (id, label, x = {}) => ({ id, label, pf: 1, ...x });
  const baseBed = (bedOf(0)?.actions || []).slice();
  function refresh() {
    const I = world.items, h = holding();
    const onBed = IX.filter(i => pst(i).s === 'bed'), off = IX.filter(i => pst(i).s === 'floor');
    for (const [n, bd] of (BEDS || [I.bed]).entries()) if (bd) {
      const a = [];
      if (h === null && (BEDS ? onBed.includes(n) : onBed.length)) a.push(A('grab', 'امسك مخدة وابدأ حرب مخدات 🪶'));
      if (h !== null) a.push(A('putback', 'رجّع المخدة مكانها 🛏️'));
      if (off.length && h === null) a.push(A('collect', 'لمّ المخدات ورجّعها السرير 🛏️'));
      bd.actions = [...a, ...baseBed];
    }
    for (const i of IX) {
      const s = pst(i), id = 'pillow' + i;
      if (s.s === 'floor') I[id] = { id, dyn: true, name: 'مخدة 🪶', actions: h === null ? [A('grab' + i, 'امسك المخدة 🪶')] : [A('none', 'إيدك فيها مخدة أصلاً', { disabled: true })], spots: [], x: s.x, z: s.z, ry: 0 };
      else delete I[id];
    }
    world.pickables = world.pickables.filter(o => !o.userData.item || !o.userData.item.startsWith('pillow'));
    for (const i of IX) if (pst(i).s === 'floor') world.pickables.push(pillows[i].m);
  }
  function act(id, item) {
    const tok = ++flow;
    if (id === 'grab') { const i = BEDS ? BEDS.indexOf(item) : [0, 1].find(j => pst(j).s === 'bed'); if (i !== undefined && i >= 0) grab(i, tok); return; }
    if (/^grab\d$/.test(id)) return grab(+id.slice(4), tok);
    if (id === 'putback') return putBack(tok);
    if (id === 'collect') return collect(tok);
  }
  function grab(i, tok) {
    if (holding() !== null) return toast('في إيدك مخدة أصلاً 🪶');
    if (st().hold) return toast('إيدك مشغولة، خلّص اللي معاك الأول ✋');
    const s = pst(i);
    let tx, tz;
    if (s.s === 'bed') { const b = bedOf(i), sp = b.spots[i] || b.spots[0]; tx = sp.ax; tz = sp.az; }
    else if (s.s === 'floor') { const f = ctx.grid().freeAt(s.x, s.z) ? [s.x, s.z] : ctx.grid().nearestFree(s.x, s.z, 2); if (!f) return; [tx, tz] = f; }
    else return toast('المخدة دي مع حد 😄');
    ctx.walkTo(tx, tz, async () => {
      const m = me();
      const p = pillows[i].pos; m.face(p.x, p.z); m.act('open');
      ctx.publish({ act: 'open', obj: null, face: [p.x, p.z] });
      await wait(650); if (tok !== flow) return;
      const stale = s.stale;
      const r = await net.tx('pf/p/' + i, cur => cur && cur.s === 'hand' && cur.u !== stale ? undefined : { s: 'hand', u: uid() });
      if (!r.committed) { ctx.goIdle(); return toast('حد سبقك ومسكها 😂'); }
      sfx('cloth', { at: m.pos });
      ctx.goIdle(false);
      ctx.publish({ pil: i, act: null, obj: null, face: null });
      // حرب جديدة (بعد ربع ساعة هدوء) تبدأ النقط من الأول
      if (!P.t || now() - P.t > 10 * 60000) net.set('pf/sc', null);
      net.set('pf/t', now());
      const pm = ctx.partnerHere();
      toast(pm ? `المخدة في إيدك 🪶 دوس «ارمي» وصوّب على ${pm.data.name} 😈` : 'المخدة في إيدك 🪶 دوس «ارمي» 😄', 3200);
    });
  }
  function putBack(tok) {
    const i = holding(); if (i === null) return;
    const b = bedOf(i), sp = b.spots[i] || b.spots[0];
    ctx.walkTo(sp.ax, sp.az, async () => {
      me().face(b.x, b.z); me().act('give'); ctx.publish({ act: 'give', obj: null, face: [b.x, b.z] });
      await wait(700); if (tok !== flow) return;
      released = performance.now();
      await net.set('pf/p/' + i, { s: 'bed' });
      ctx.publish({ pil: null }); ctx.goIdle();
      sfx('blanket', { at: me().pos, vol: .5 });
    });
  }
  async function collect(tok) {
    const off = IX.filter(i => pst(i).s === 'floor'); if (!off.length) return;
    for (const i of off) {
      const s = pst(i), f = ctx.grid().freeAt(s.x, s.z) ? [s.x, s.z] : ctx.grid().nearestFree(s.x, s.z, 2); if (!f) continue;
      const ok = await new Promise(res => { if (!ctx.walkTo(f[0], f[1], () => res(true))) res(false); });
      if (!ok || tok !== flow) return;
      me().act('clean'); ctx.publish({ act: 'clean', obj: null });
      await wait(700); if (tok !== flow) return;
      await net.tx('pf/p/' + i, cur => cur && cur.s === 'hand' ? undefined : { s: 'bed' });
      sfx('cloth', { at: me().pos, vol: .6 });
    }
    ctx.goIdle();
    const n = floorFeathers();
    if (n > 8) { sweepFeathers(); net.set('pf/sweep', now()); }
    toast(n > 8 ? 'رجّعت المخدات ولمّيت الريش 🧹✨' : 'المخدات رجعت السرير 🛏️', 2400);
  }

  /* =================== الرمي =================== */
  // بنختار هدف: حبيبك لو قريب، وإلا ضيف قريب، وإلا قدامك
  function pickTarget() {
    const m = me();
    const cands = [];
    ctx.mates().forEach(p => { if (p.char.root.visible) cands.push({ kind: 'p', u: p.uid, c: p.char, name: p.data.name, g: p.data.g }); });
    (ctx.guestChars ? ctx.guestChars() : []).forEach(g => cands.push({ kind: 'g', gi: g.i, c: g.char, name: g.name, g: g.g }));
    let best = null, bd = 11;
    for (const c of cands) { const d = Math.hypot(c.c.pos.x - m.pos.x, c.c.pos.z - m.pos.z); if (d < bd && d > .5) { bd = d; best = c; } }
    return best ? { ...best, d: bd } : null;
  }
  const chestOf = (c, out) => {
    const b = c.model && (c._pfChest !== undefined ? c._pfChest : (c._pfChest = c.model.getObjectByName('Bip01_Spine2') || null));
    if (b) return b.getWorldPosition(out);
    return out.set(c.pos.x, c.pos.y + (LYING.includes(c.mode) ? .6 : SEATED.includes(c.mode) ? .9 : 1.25), c.pos.z);
  };
  async function throwIt() {
    const i = holding(); if (i === null || throwing) return;
    const tok = ++flow, m = me();
    if (m.mode === 'walk') { m.path = []; m.mode = 'idle'; }
    ctx.cancelTimed(); m.clearPose();
    const tg = pickTarget();
    const tgt = new THREE.Vector3();
    if (tg) { chestOf(tg.c, tgt); m.face(tg.c.pos.x, tg.c.pos.z); }
    else tgt.set(m.pos.x + Math.sin(m.yaw) * 5, .05, m.pos.z + Math.cos(m.yaw) * 5);
    ctx.publish({ act: null, obj: null, face: tg ? [tg.c.pos.x, tg.c.pos.z] : null });
    const t0 = now();
    throwing = { t0, i };
    m._pfThrow = performance.now();
    await wait(430); if (tok !== flow) { throwing = null; return; }
    // نقطة الطيران: من فوق كتفك لحد صدر اللي بترميه
    const from = new THREE.Vector3(); chestOf(m, from); from.y += .35; from.x -= Math.sin(m.yaw) * .1; from.z -= Math.cos(m.yaw) * .1;
    let hit = false, to = tgt.clone();
    if (tg) {
      if (tg.kind === 'p') chestOf(tg.c, to);
      const d = from.distanceTo(to);
      let ch = d < 2.6 ? .93 : Math.max(.42, .93 - (d - 2.6) * .085);
      if (tg.c.mode === 'walk') ch -= .18;
      if (tg.kind === 'p' && LYING.includes(tg.c.mode)) ch = .97;
      hit = Math.random() < ch;
      if (!hit) { const side = Math.random() < .5 ? -1 : 1, rx = Math.cos(m.yaw) * side, rz = -Math.sin(m.yaw) * side; to.x += rx * (.7 + Math.random() * .5) + Math.sin(m.yaw) * 1.2; to.z += rz * (.7 + Math.random() * .5) + Math.cos(m.yaw) * 1.2; to.y = .05; }
    }
    const dist = from.distanceTo(to), dur = Math.min(1.1, Math.max(.32, dist / 8.5));
    const rec = { id: Math.random().toString(36).slice(2, 8), by: uid(), i, t: now(), dur, from: [+from.x.toFixed(2), +from.y.toFixed(2), +from.z.toFixed(2)], to: [+to.x.toFixed(2), +to.y.toFixed(2), +to.z.toFixed(2)], hit, tk: tg ? tg.kind : null, tu: tg && tg.kind === 'p' ? tg.u : null, tg: tg && tg.kind === 'g' ? tg.gi : null };
    // المخدة بتقع على الأرض جنب اللي اتضرب
    const land = landSpot(to, hit, m);
    rec.land = land;
    released = performance.now();
    await net.update('pf', { ['p/' + i]: { s: 'fly', by: uid(), x: land[0], z: land[1], r: land[2], t: rec.t + dur * 1000 + 450 }, fx: rec, t: now() });
    ctx.publish({ pil: null });
    throwing = null;
    if (hit) {
      net.tx('pf/sc/' + uid(), cur => (cur || 0) + 1);
      if (tg.kind === 'g') ctx.onGuestHit && ctx.onGuestHit(tg.gi);
    }
    setTimeout(() => net.tx('pf/p/' + i, cur => cur && cur.s === 'fly' && cur.t === rec.t + dur * 1000 + 450 ? { s: 'floor', x: land[0], z: land[1], r: land[2] } : undefined), dur * 1000 + 500);
  }
  function landSpot(to, hit, m) {
    let x = to.x, z = to.z;
    if (hit) { x += Math.sin(m.yaw) * .55 + (Math.random() - .5) * .4; z += Math.cos(m.yaw) * .55 + (Math.random() - .5) * .4; }
    const f = ctx.grid().freeAt(x, z) ? [x, z] : ctx.grid().nearestFree(x, z, 2) || [to.x, to.z];
    return [+f[0].toFixed(2), +f[1].toFixed(2), +(Math.random() * 6).toFixed(2)];
  }

  /* =================== المخدة وهي طايرة =================== */
  let flying = null;
  function onFx(v) {
    fx = v;
    if (!v || v.t === lastFx) return;
    const first = lastFx === 0; lastFx = v.t;
    if (first && now() - v.t > 2500) return;   // رمية قديمة من قبل ما ندخل
    if (now() - v.t > 4000) return;
    if (v.by !== uid()) { const c = charOf(v.by); if (c) c._pfThrow = performance.now() - 430; }
    flying = { ...v, start: performance.now() - Math.max(0, Math.min(v.dur * 1000, now() - v.t)), done: false, spin: (Math.random() < .5 ? -1 : 1) * (7 + Math.random() * 4) };
    sfx('cloth', { at: { x: v.from[0], z: v.from[2] }, vol: .7, rate: 1.25 });
  }
  const _from = new THREE.Vector3(), _to = new THREE.Vector3(), _ctl = new THREE.Vector3(), _ax = new THREE.Vector3(1, 0, 0);
  function updateFlying() {
    if (!flying) return false;
    const f = flying, k = Math.min(1, (performance.now() - f.start) / (f.dur * 1000));
    _from.set(...f.from); _to.set(...f.to);
    const arc = .25 + _from.distanceTo(_to) * .09;
    const pm = pillows[f.i];
    pm.pos.lerpVectors(_from, _to, k); pm.pos.y += Math.sin(k * Math.PI) * arc;
    _ax.set(_to.z - _from.z, 0, -(_to.x - _from.x)).normalize();
    pm.q.setFromAxisAngle(_ax, k * f.spin).multiply(_q.setFromAxisAngle(_ctl.set(0, 1, 0), Math.atan2(_to.x - _from.x, _to.z - _from.z)));
    if (k >= 1 && !f.done) { f.done = true; impact(f); }
    if (k >= 1) {
      // بعد الخبطة بتقع على الأرض بالراحة
      const t2 = (performance.now() - f.start) / 1000 - f.dur, L = f.land || [f.to[0], f.to[2], 0];
      const k2 = Math.min(1, t2 / .45);
      pm.pos.set(_to.x + (L[0] - _to.x) * k2, _to.y + (.09 - _to.y) * (k2 * k2), _to.z + (L[1] - _to.z) * k2);
      pm.q.setFromEuler(_e.set(0, L[2], 0));
      if (k2 >= 1) { flying = null; sfx('sitSoft', { at: { x: L[0], z: L[1] }, vol: .35 }); return false; }
    }
    return true;
  }
  function impact(f) {
    const at = { x: f.to[0], z: f.to[2] };
    const pm = pillows[f.i]; pm.squash = 1;
    if (f.hit) {
      burst(f.to[0], f.to[1], f.to[2], ctx.mobile ? 22 : 34, 1);
      sfx('blanket', { at, vol: 1, rate: 1.15 });
      sfx('cloth', { at, vol: .8, rate: .8 });
      if (f.tk === 'p') {
        const c = charOf(f.tu); if (c) { c._pfHit = performance.now(); c._pfDir = new THREE.Vector3(f.to[0] - f.from[0], 0, f.to[2] - f.from[2]).normalize(); }
        const g = gOf(f.tu), bg = gOf(f.by);
        setTimeout(() => sfx('laugh', { g, at, vol: .9 }), 260);
        setTimeout(() => sfx('laugh', { g: bg, at: { x: f.from[0], z: f.from[2] }, vol: .7 }), 700);
        if (f.tu === uid()) gotHit(f);
        else if (f.by === uid()) { toast(`جت في ${nameOf(f.tu)} 🎯😂 +1`, 1800); ctx.flyEmoji(me(), '😂'); }
      } else if (f.tk === 'g') {
        ctx.guestHitFx && ctx.guestHitFx(f.tg, f);
      }
    } else {
      burst(f.to[0], .15, f.to[2], 4, .5);
      sfx('sitSoft', { at, vol: .6 });
      if (f.by === uid()) toast(f.tk ? 'طاشت 😅 حاول تاني' : 'رميتها في الفاضي 😂', 1500);
      if (f.tk === 'p' && f.tu === uid()) { toast(`${nameOf(f.by)} ${vf(gOf(f.by), 'رمالك', 'رمتلك')} مخدة وطاشت 😏 امسكها وردّ ${vf(gOf(f.by), 'عليه', 'عليها')}!`, 2600); }
    }
  }
  function gotHit(f) {
    const m = me(), name = nameOf(f.by), g = gOf(f.by);
    ctx.flyEmoji(m, '🪶');
    const free = !SEATED.includes(m.mode) && !LYING.includes(m.mode) && !st().hold;
    if (LYING.includes(m.mode)) toast(`${name} ${vf(g, 'صحّاك', 'صحّتك')} بالمخدة 😂🪶 قوم ردّ ${vf(g, 'عليه', 'عليها')}!`, 3000);
    else toast(`${name} ${vf(g, 'ضربك', 'ضربتك')} بالمخدة 😂🪶 ${holding() === null ? 'امسك المخدة اللي وقعت وردّ!' : 'ردّ بسرعة!'}`, 2800);
    if (free && m.mode !== 'walk') {
      ctx.cancelTimed(); m.act('laugh'); ctx.publish({ act: 'laugh', obj: null });
      m.tag.emo.textContent = '😂';
      setTimeout(() => { if (m.mode === 'laugh') ctx.goIdle(); }, 1900);
    }
  }

  /* =================== الدراعات والمخدة في الإيد =================== */
  const _n = new THREE.Vector3(), _f = new THREE.Vector3(), _l = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _t2 = new THREE.Vector3();
  const neckOf = c => { const b = c.model && (c._kn !== undefined ? c._kn : (c._kn = c.model.getObjectByName('Bip01_Neck') || null)); return b ? b.getWorldPosition(_n) : null; };
  const front = (out, fw, lf, dn) => out.copy(_n).addScaledVector(_f, fw).addScaledVector(_l, lf).add(_t2.set(0, -dn, 0));
  const pole = (side, up = -.5) => new THREE.Vector3().copy(_l).multiplyScalar(side === 'L' ? .7 : -.7).addScaledVector(_f, -.25).add(_t2.set(0, up, 0)).normalize();
  // مرحلة الرمية: 0 = ماسكها قدامي، بعدين بترجع ورا الراس، وبعدين قدام
  function throwPhase(c) {
    if (!c._pfThrow) return -1;
    const s = (performance.now() - c._pfThrow) / 1000;
    if (s > .75) { c._pfThrow = 0; return -1; }
    return s;
  }
  const V3 = () => new THREE.Vector3();
  function holdPillow(c, i) {
    const pm = pillows[i];
    if (!c.armIK || !c.model || !neckOf(c)) { pm.pos.set(c.pos.x + Math.sin(c.yaw) * .35, c.pos.y + 1.05, c.pos.z + Math.cos(c.yaw) * .35); pm.q.setFromEuler(_e.set(1.2, c.yaw, 0)); return; }
    _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw));
    const ph = throwPhase(c);
    let fw = .34, dn = .42, tilt = 1.25, sway = Math.sin((c.t || 0) * 2.2) * .02;
    if (c.mode === 'walk') { dn = .45; sway = Math.sin((c.t || 0) * 8) * .03; }
    if (ph >= 0) {
      if (ph < .38) { const k = ph / .38, e = k * k * (3 - 2 * k); fw = .34 - e * .55; dn = .42 - e * .72; tilt = 1.25 - e * 2.0; }
      else { const k = Math.min(1, (ph - .38) / .14); fw = -.21 + k * .8; dn = -.3 + k * .45; tilt = -.75 + k * 2.0; }
    }
    front(_c, fw, sway, dn);
    pm.pos.copy(_c);
    pm.q.setFromEuler(_e.set(tilt, c.yaw, 0, 'YXZ'));
    // الإيدين على جناب المخدة
    _a.copy(_c).addScaledVector(_l, .3); _b.copy(_c).addScaledVector(_l, -.3);
    const pu = ph >= 0 && ph < .5 ? .4 : -.5;
    c.grab('L', _a.addScaledVector(_l, -.02), V3().copy(_f).addScaledVector(_l, -.25), V3().copy(_l).negate().add(V3().set(0, .35, 0)), pole('L', pu), .4);
    c.grab('R', _b.addScaledVector(_l, .02), V3().copy(_f).addScaledVector(_l, .25), V3().copy(_l).add(V3().set(0, .35, 0)), pole('R', pu), .4);
  }
  // اللي اتضرب بيتزق لورا شوية
  function hitReact(c) {
    if (!c._pfHit || !c.lean) return;
    const s = (performance.now() - c._pfHit) / 1000;
    if (s > .9) { c._pfHit = 0; return; }
    const a = Math.sin(Math.min(1, s / .12) * Math.PI / 2) * Math.exp(-s * 3.5) * .55;
    const d = c._pfDir || _a.set(-Math.sin(c.yaw), 0, -Math.cos(c.yaw));
    try { c.lean('Bip01_Spine1', d, a * .6); c.lean('Bip01_Head', d, a); } catch { }
  }

  /* =================== زرار ارمي + النتيجة =================== */
  const bar = document.createElement('div'); bar.id = 'pfbar'; bar.className = 'holdbar hide'; document.body.appendChild(bar);
  bar.addEventListener('click', e => {
    const b = e.target.closest('button[data-p]'); if (!b) return;
    sfx('click');
    if (b.dataset.p === 'throw') throwIt();
    if (b.dataset.p === 'drop') letGo();
    if (b.dataset.p === 'back') act('putback');
  });
  function letGo() { const i = holding(); if (i === null) return; const m = me(); const land = landSpot(new THREE.Vector3(m.pos.x + Math.sin(m.yaw) * .5, 0, m.pos.z + Math.cos(m.yaw) * .5), false, m); released = performance.now(); net.set('pf/p/' + i, { s: 'floor', x: land[0], z: land[1], r: land[2] }).then(() => ctx.publish({ pil: null })); }
  const board = document.createElement('div'); board.id = 'pfscore'; board.className = 'pfscore hide'; document.body.appendChild(board);
  function drawBar() {
    const i = holding(), tg = i !== null ? pickTarget() : null;
    const sig = [i, tg && tg.name, ctx.place()].join('|');
    if (sig !== barSig) {
      barSig = sig;
      if (i === null || ctx.place() !== 'home') bar.classList.add('hide');
      else {
        bar.innerHTML = `<b>🪶 مخدة في إيدك${tg ? ` · الهدف: ${ctx.esc(tg.name)}` : ''}</b><div><button data-p="throw" class="big">🎯 ارمي</button><button data-p="drop">✋ سيبها</button><button data-p="back">🛏️ رجّعها</button></div>`;
        bar.classList.remove('hide');
      }
    }
    // النتيجة بتظهر وقت الحرب بس
    const active = P && P.t && now() - (P.t || 0) < 90000 && ctx.place() === 'home';
    const rows = active ? Object.entries(sc || {}).map(([u, n]) => [nameOf(u), n]).sort((a, b) => b[1] - a[1]) : [];
    const s2 = rows.map(r => r.join(':')).join(',');
    if (s2 !== scoreSig) {
      scoreSig = s2;
      if (!rows.length) board.classList.add('hide');
      else { board.innerHTML = '🪶 ' + rows.map(([n, v]) => `${ctx.esc(n)} <b>${v}</b>`).join(' · '); board.classList.remove('hide'); }
    }
  }

  /* =================== كل فريم =================== */
  const _bw = new THREE.Vector3();
  let sweepSeen = 0, wasHolding = null, released = 0;
  function update(dt) {
    if ((refreshT -= dt) <= 0) { refreshT = .4; refresh(); drawBar(); }
    const home = ctx.place() === 'home';
    const m = me(); if (!m) return;
    // لو خرجت من البيت المخدة بترجع السرير
    if (!home && holding() !== null) { net.set('pf/p/' + holding(), { s: 'bed' }); ctx.publish({ pil: null }); }
    // لو الحالة بتقول إن المخدة معايا بس أنا مش ماسكها (رجعت من غير ما أرجّعها) نرجّعها
    for (const i of IX) { const s = pst(i); if (s.s === 'hand' && s.u === uid() && holding() !== i && wasHolding !== i && !throwing && performance.now() - released > 3000) net.tx('pf/p/' + i, cur => cur && cur.s === 'hand' && cur.u === uid() ? { s: 'bed' } : undefined); }
    wasHolding = holding();
    const fly = updateFlying();
    for (const pm of pillows) {
      const b = bedOf(pm.i);
      const s = pst(pm.i);
      pm.m.visible = home;
      if (!home) continue;
      if (fly && flying && flying.i === pm.i) { /* المكان اتحسب فوق */ }
      else if (s.s === 'hand') {
        const c = holderOf(pm.i);
        if (c) holdPillow(c, pm.i); else { pm.m.visible = false; continue; }
      } else if (s.s === 'floor' || s.s === 'fly') {
        pm.pos.set(s.x, .09, s.z); pm.q.setFromEuler(_e.set(0, s.r || 0, 0));
      } else if (b) {
        b.obj.updateMatrixWorld(); _bw.copy(bedPillowLocal[pm.i]).applyMatrix4(b.obj.matrixWorld);
        pm.pos.copy(_bw); pm.q.setFromEuler(_e.set(-.25, b.ry, 0, 'YXZ'));
        // المخدة بتتطبق لو حد نايم عليها
        const lying = ctx.allChars().some(c => LYING.includes(c.mode) && Math.hypot(c.pos.x - _bw.x, c.pos.z - _bw.z) < .7);
        pm.pos.y -= lying ? .03 : 0;
      }
      pm.squash = Math.max(0, pm.squash - dt * 4);
      const sq = pm.squash;
      pm.m.position.copy(pm.pos); pm.m.quaternion.copy(pm.q);
      pm.m.scale.set(1 + sq * .25, 1 - sq * .45, 1 + sq * .2);
    }
    // اللي ماسك مخدة: دراعاته عليها (اللي هي مش فوق) + اللي اتضرب يتزق
    ctx.allChars().forEach(c => hitReact(c));
    updateFeathers(dt);
    // المخدات اللي فضلت على الأرض كتير بترجع السرير لوحدها (بعد ربع ساعة من آخر رمية)
    if (P && P.t && now() - P.t > 15 * 60000 && IX.some(i => pst(i).s === 'floor') && (refreshT > .35)) net.update('pf', { p: null, t: null });
  }
  function onEvent(ev) { return false; }

  net.on('pf', v => {
    P = v ? { ...(v.p || {}), t: v.t } : {}; sc = (v && v.sc) || {};
    if (v && v.fx) onFx(v.fx);
    if (v && v.sweep && v.sweep !== sweepSeen) { if (sweepSeen) sweepFeathers(); sweepSeen = v.sweep; }
    refreshT = 0;
  });

  return {
    letGo,
    act, update, onEvent, throwIt,
    holding, mess: () => ({ feathers: floorFeathers(), pillows: IX.filter(i => pst(i).s === 'floor').length }),
    tidy: async () => { await net.update('pf', { p: null }); sweepFeathers(); net.set('pf/sweep', now()); },
    burst,
  };
}
