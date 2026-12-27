// 💑 حاجات بتعملوها مع بعض بشكل حقيقي: إيد في إيد، حضن، رقصة سلو، قعدة لازقين على الكنبة،
// تزقّ حبيبك على المرجيحة، وتناموا على النجيلة تتفرجوا على النجوم. كل ده متزامن أونلاين.
import * as THREE from 'three';
import { initKiss } from './kiss.js?v=202';

const LYING = ['sleep', 'lie', 'nap'];
const SLOW_R = .2, SLOW_W = .32;

export function initCouple(ctx) {
  const { scene, net, world, toast, sfx, esc } = ctx;
  const now = () => net.now();
  const uid = () => net.uid || 'me';
  const me = () => ctx.me();
  const st = () => ctx.state();
  const day = () => ctx.today();
  const pron = g => g === 'f' ? 'ها' : 'ه';
  const vf = (g, m, f) => g === 'f' ? f : m;
  const mem = (key, text) => net.tx('album/' + key, cur => cur ? undefined : { text, t: now() }).then(r => r && r.committed && toast('📸 اتسجلت في ألبومكم', 2200));
  let co = {}, hand = null, handT = 0, pubT = 0, hugT = 0, hugEnd = 0, hugHeart = 0, hugDone = false, slowEnd = 0, songT = 0, pushT = 0, starT = 20, starsSeen = 0, barSig = '';

  /* ---------- أدوات ---------- */
  const V = () => new THREE.Vector3();
  const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _f = V(), _p = V();
  const bone = (c, n) => c.model && (c._cb || (c._cb = {}))[n] !== undefined ? c._cb[n] : c.model ? (c._cb[n] = c.model.getObjectByName(n) || null) : null;
  const wp = (c, n, out) => { const b = bone(c, n); return b ? b.getWorldPosition(out) : null; };
  const fwd = (c, out) => out.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
  const ok = c => c && c.rb && c.model && c.armIK && c.root.visible;
  // اتجاه "شمال" الشخصية من عضم الكتفين نفسه (من غير ما نخمّن)
  const leftOf = (c, out) => { const l = wp(c, 'Bip01_L_UpperArm', _e), r = wp(c, 'Bip01_R_UpperArm', _f); if (!l || !r) return out.set(1, 0, 0); out.subVectors(l, r); out.y = 0; return out.normalize(); };
  const nearSide = (c, other) => { const l = wp(c, 'Bip01_L_UpperArm', _e), r = wp(c, 'Bip01_R_UpperArm', _f); if (!l || !r) return 'R'; const o = other.pos; return Math.hypot(l.x - o.x, l.z - o.z) < Math.hypot(r.x - o.x, r.z - o.z) ? 'L' : 'R'; };
  const dist = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
  const partner = () => ctx.partnerHere();
  // مين "اللي بيحضن من تحت" ومين من فوق: الولد تحت لو مختلفين، وإلا اللي بدأ
  const lowOf = (a, ag, b, bg, aStarted) => ag !== bg ? (ag === 'm' ? a : b) : (aStarted ? a : b);

  net.on('couple', v => { co = v || {}; });

  /* =================== 🤝 إيد في إيد =================== */
  function toggleHand() {
    const p = partner();
    if (hand || st().hand) return letGo(true);
    if (!p) { toast(net.offline ? 'محتاج حبيبك يكون أونلاين 💔' : 'حبيبك مش هنا دلوقتي 💔'); return; }
    if (dist(me(), p.char) > 6) { toast('قرّب من حبيبك الأول 🚶'); return; }
    if (p.char.pose) { toast(`${p.data.name} ${vf(p.data.g, 'قاعد', 'قاعدة')} دلوقتي 🪑`); return; }
    startHand(p, true);
  }
  function startHand(p, mine) {
    const pc = p.char, m = me();
    const r = _a.set(Math.cos(pc.yaw), 0, -Math.sin(pc.yaw));
    hand = { uid: p.uid, side: (m.pos.x - pc.pos.x) * r.x + (m.pos.z - pc.pos.z) * r.z >= 0 ? 1 : -1 };
    handT = 0;
    ctx.cancelTimed(); m.clearPose(); m.path = []; m.onArrive = null;
    if (mine) { ctx.publish({ hand: p.uid, act: null, obj: null }); net.event(p.uid, { type: 'hand', name: ctx.myName(), g: ctx.myG() }); toast('ماسك إيد ' + p.data.name + ' 🤝 امشوا مع بعض بالجويستيك'); }
    else { m.mode = 'idle'; m.tag.emo.textContent = ''; ctx.publish({ act: null, obj: null, face: null }); }   // كان بيفضل عند حبيبه بيرقص سلو أو حاضن وهو ماشي (نسخة 166)
    sfx('cloth', { vol: .5 });
  }
  function letGo(say) {
    const was = !!(hand || st().hand);
    hand = null;
    if (st().hand) ctx.publish({ hand: null });
    if (was && say) toast('سبتوا إيد بعض 🤝');
    if (me().mode === 'hand') me().mode = 'idle';
    settle();
  }
  // كنت ماشي ورا حبيبي وسبنا إيد بعض: أقف، مش أفضل أمشي في مكاني
  let trailing = false;
  function settle() { const m = me(); if (!trailing) return; trailing = false; if (m.mode === 'walk' && !(m.path && m.path.length) && !ctx.joying()) { m.mode = 'idle'; ctx.publish({}); } }
  // اللي ماسك الإيد بيمشي جنب حبيبه بنفس السرعة، واللي بيحرّك الجويستيك هو اللي بيقود
  function followUpdate(dt) {
    const p = partner(), m = me();
    const holding = p && (st().hand === p.uid || p.data.hand === uid());
    if (!holding) { if (hand && !(p && hand.uid === p.uid)) letGo(false); if (!st().hand) hand = null; if (m.mode === 'hand' && !st().hand && !trailing) { m.mode = 'idle'; ctx.publish({}); } if (trailing) { if (m.mode === 'hand') m.mode = 'idle'; settle(); } return; }
    if (!hand) { const pc = p.char, r = _a.set(Math.cos(pc.yaw), 0, -Math.sin(pc.yaw)); hand = { uid: p.uid, side: (m.pos.x - pc.pos.x) * r.x + (m.pos.z - pc.pos.z) * r.z >= 0 ? 1 : -1 }; }
    handT += dt;
    if (handT > 25 && !hand.mem) { hand.mem = 1; mem(`hand_${day()}`, `اتمشّينا إيد في إيد 🤝❤️`); }
    const pc = p.char;
    if (pc.pose || m.pose || ctx.joying() || (m.path && m.path.length)) { trailing = false; return; }   // لو انت اللي بتمشي، حبيبك هو اللي هيمشي وراك
    // اللي مسك الإيد بيقف، والتاني بييجي جنبه. قبل كده الاتنين كانوا بيمشوا ورا بعض في مكانهم (نسخة 166)
    const mine = st().hand === p.uid && !(p.data.hand === uid() && p.uid < uid()), lead = (p.data.joy && p.data.jv) || (pc.path && pc.path.length);
    if (mine && !lead) { if (m.mode === 'walk' && trailing) { trailing = false; ctx.publish({}); m.mode = 'hand'; } if (m.mode === 'idle') m.mode = 'hand'; return; }
    if (dist(m, pc) > 5) { letGo(true); return; }
    const r = _a.set(Math.cos(pc.yaw), 0, -Math.sin(pc.yaw));
    let tx = pc.pos.x + r.x * .44 * hand.side, tz = pc.pos.z + r.z * .44 * hand.side;
    if (!ctx.grid().freeAt(tx, tz)) { tx = pc.pos.x - Math.sin(pc.yaw) * .45; tz = pc.pos.z - Math.cos(pc.yaw) * .45; if (!ctx.grid().freeAt(tx, tz)) return; }
    const dx = tx - m.pos.x, dz = tz - m.pos.z, d = Math.hypot(dx, dz);
    const moving = pc.mode === 'walk';
    if (d > .04) {
      const v = Math.min(3.4, d * 5), s = Math.min(d, v * dt);
      m.pos.x += dx / d * s; m.pos.z += dz / d * s;
      m.mode = v > .45 ? 'walk' : 'hand'; trailing = true;
      m.targetYaw = moving || d > .3 ? (moving ? pc.yaw : Math.atan2(dx, dz)) : pc.yaw;
      if ((pubT -= dt) <= 0) { pubT = .2; ctx.publish({ joy: true }); }
    } else if (m.mode === 'walk' || m.mode === 'idle' || m.mode === 'hand') {
      if (m.mode === 'walk' || trailing) { trailing = false; m.mode = 'hand'; ctx.publish({}); }
      m.mode = 'hand'; m.targetYaw = pc.yaw;
    }
  }

  /* =================== 🤗 الحضن =================== */
  function hug() {
    const p = partner();
    if (!p) { toast(net.offline ? 'محتاج حبيبك يكون أونلاين 💔' : 'حبيبك مش هنا دلوقتي 💔'); return; }
    letGo(false);
    const pc = p.char, pp = pc.pose ? { x: pc.pose.backX, z: pc.pose.backZ } : { x: pc.pos.x, z: pc.pos.z };
    const m = me(), dx = m.pos.x - pp.x, dz = m.pos.z - pp.z, L = Math.hypot(dx, dz) || 1;
    // بنقف قريب أوي، ومايلين شوية عشان الراسين ميخبطوش في بعض
    let tx = pp.x + dx / L * .36 + dz / L * .09, tz = pp.z + dz / L * .36 - dx / L * .09;
    if (!ctx.grid().freeAt(tx, tz)) { tx = pp.x + dx / L * .4; tz = pp.z + dz / L * .4; }
    ctx.walkTo(tx, tz, () => {
      m.face(pp.x, pp.z); m.act('hug'); m.tag.emo.textContent = '🤗'; sfx('hug');
      ctx.publish({ act: 'hug', face: [pp.x, pp.z] });
      net.event(p.uid, { type: 'hug', x: m.pos.x, z: m.pos.z, name: ctx.myName() });
      hugT = 0; hugHeart = .4; hugDone = false; ctx.hugStarted();
    });
  }
  function hugTick(dt) {
    const m = me();
    if (m.mode !== 'hug') { hugT = 0; return; }
    hugT += dt;
    { const q = partner(); if (hugT > 2.5 && (!q || q.data.act !== 'hug')) { if ((hugEnd += dt) > .7) { hugEnd = 0; ctx.cancelTimed(); ctx.goIdle(); return; } } else hugEnd = 0; }   // حبيبك ساب الحضن: مش هتفضل حاضن الهوا
    if ((hugHeart -= dt) <= 0) { hugHeart = Math.max(.3, 1.5 - hugT * .14); ctx.flyEmoji(m, hugT > 6 ? '💞' : '❤️'); }
    const p = partner();
    if (hugT > 8 && !hugDone && p && p.char.mode === 'hug') {
      hugDone = true; ctx.reward({ love: 3, xp: 10 }, 'حضن طويل 🤗❤️');
      mem(`hug_${day()}`, `حضن طويل بين ${ctx.myName()} و${p.data.name} 🤗❤️`);
    }
  }

  /* =================== 💃 رقصة سلو =================== */
  function slow(at = null) {   // at: مكان الرقصة (الفرح)
    const p = partner();
    if (!p) { toast(net.offline ? 'محتاج حبيبك يكون أونلاين 💔' : 'حبيبك مش هنا دلوقتي 💔'); return; }
    if (ctx.place() !== 'home') { toast('الرقصة السلو في البيت 🏠'); return; }
    const m = me(), pc = p.char;
    if (dist(m, pc) > 8) { toast('قرّب من حبيبك الأول 🚶'); return; }
    letGo(false);
    let cx = (m.pos.x + pc.pos.x) / 2, cz = (m.pos.z + pc.pos.z) / 2; if (at && at.x !== undefined && at.z !== undefined) { cx = at.x; cz = at.z; }
    if (!ctx.grid().rectFree || !ctx.grid().freeAt(cx, cz)) { const f = ctx.grid().nearestFree(cx, cz, 3); if (f) [cx, cz] = f; }
    const a0 = Math.atan2(m.pos.x - cx, m.pos.z - cz), t0 = now() + 3000;
    net.set('couple/slow', { a: uid(), b: p.uid, ga: ctx.myG(), gb: p.data.g, cx: +cx.toFixed(2), cz: +cz.toFixed(2), a0: +a0.toFixed(3), t0 });
    net.event(p.uid, { type: 'slow', name: ctx.myName() });
    goSlow({ a: uid(), b: p.uid, cx, cz, a0, t0 });
    toast('🎶 رقصة سلو… ', 2000);
  }
  const slowPos = (s, who, t) => {
    const th = s.a0 + SLOW_W * Math.max(0, t - s.t0) / 1000, k = who === s.a ? 1 : -1;
    return { x: s.cx + Math.sin(th) * SLOW_R * k, z: s.cz + Math.cos(th) * SLOW_R * k, yaw: who === s.a ? th + Math.PI : th };
  };
  function goSlow(s) {
    const P = slowPos(s, uid(), s.t0);
    ctx.walkTo(P.x, P.z, () => { const m = me(); m.act('slow'); m.tag.emo.textContent = ''; ctx.publish({ act: 'slow', obj: null }); slowEnd = 0; songT = 0; }, { act: 'slow' });
  }
  function slowTick(dt) {
    const s = co.slow, m = me(), p = partner();
    if (m.mode !== 'slow') return;
    if (!s || !p || (s.a !== uid() && s.b !== uid())) { ctx.goIdle(); return; }
    // لو حبيبك مشي، الرقصة تخلص
    if (p.data.act !== 'slow' && now() > s.t0 + 4000) { if ((slowEnd += dt) > 1.5) { ctx.goIdle(); net.set('couple/slow', null); return; } } else slowEnd = 0;
    const P = slowPos(s, uid(), now()), k = Math.min(1, dt * 4);
    m.pos.x += (P.x - m.pos.x) * k; m.pos.z += (P.z - m.pos.z) * k; m.targetYaw = P.yaw;
    if ((songT -= dt) <= 0) { songT = 8.5; sfx('guitar', { at: { x: s.cx, z: s.cz }, vol: .8, far: 20 }); }
    if (now() - s.t0 > 20000 && !s.mem) { s.mem = 1; mem(`slow_${day()}`, `رقصنا سلو في الصالة 💃🕺❤️`); }
  }

  /* =================== 🛋️ قعدة لازقين على الكنبة =================== */
  function cuddle(item) {
    const p = partner();
    if (!p) { toast(net.offline ? 'محتاج حبيبك يكون أونلاين 💔' : 'حبيبك مش هنا دلوقتي 💔'); return; }
    letGo(false);
    const sp = (item.spots[3] && item.spots[4]) ? (Math.hypot(item.spots[3].ax - me().pos.x, item.spots[3].az - me().pos.z) <= Math.hypot(item.spots[4].ax - me().pos.x, item.spots[4].az - me().pos.z) ? 3 : 4) : 0;
    ctx.sitAt('sofa', sp, 'watch');
    net.event(p.uid, { type: 'cuddle', sp: sp === 3 ? 4 : 3, name: ctx.myName(), g: ctx.myG() });
    ctx.tvOn();
  }

  /* =================== 🪢 المرجيحة =================== */
  const swingAmp = () => { const s = co.swing; if (!s) return 0; return Math.max(0, (s.amp || 0) * Math.exp(-(now() - (s.t || 0)) / 9000)); };
  function pushSpot() {
    const it = world.items.swing; if (!it) return null;
    const s = it.spots[0], fx = s.ax - s.px, fz = s.az - s.pz, L = Math.hypot(fx, fz) || 1;
    return { x: s.px - fx / L * 1.05, z: s.pz - fz / L * 1.05, sx: s.px, sz: s.pz };
  }
  function startPush() {
    const p = partner(); if (!p || p.char.mode !== 'swing') return toast('حبيبك مش على المرجيحة 🪢');
    const P = pushSpot(); if (!P) return;
    letGo(false);
    ctx.walkTo(P.x, P.z, () => { const m = me(); m.face(P.sx, P.sz); m.act('push'); m.tag.emo.textContent = '🪢'; ctx.publish({ act: 'push', obj: null, face: [P.sx, P.sz] }); push(); }, { act: 'push' });
  }
  async function push() {
    const p = partner(); if (!p || p.char.mode !== 'swing') { toast('حبيبك نزل من المرجيحة'); ctx.goIdle(); return; }
    if (performance.now() - pushT < 700) return; pushT = performance.now();
    await net.tx('couple/swing', cur => ({ amp: Math.min(1, ((cur && cur.amp) || 0) * Math.exp(-(now() - ((cur && cur.t) || 0)) / 9000) + .24), t: now() }));
    const P = pushSpot();
    sfx('creak', { at: P ? { x: P.sx, z: P.sz } : null });
    me().pushK = 1;
    net.event(p.uid, { type: 'pushed', amp: swingAmp(), name: ctx.myName(), g: ctx.myG() });
    if (swingAmp() > .5) { sfx('laugh', { g: p.data.g, at: p.char.pos }); ctx.flyEmoji(p.char, '😆'); }
    mem(`swing_${day()}_${uid()}`, `${ctx.myName()} ${vf(ctx.myG(), 'مرجح', 'مرجحت')} ${p.data.name} على المرجيحة 🪢😆`);
  }

  /* =================== 🌌 النجوم بالليل =================== */
  const onPicnic = c => c && LYING.includes(c.mode) && c.pose;
  let shoot = null;
  function starsTick(dt) {
    const m = me(), info = st();
    if (!(info.obj === 'picnic' && LYING.includes(m.mode)) || ctx.place() !== 'home') { starT = 18; return; }
    if (shoot) {
      shoot.t += dt; const k = shoot.t / 1.4;
      shoot.m.position.lerpVectors(shoot.a, shoot.b, k); shoot.m.material.opacity = Math.sin(Math.min(1, k) * Math.PI);
      if (k >= 1) { scene.remove(shoot.m); shoot = null; }
      return;
    }
    if (!ctx.isNight()) { if ((starT -= dt) <= 0) { starT = 60; toast('النجوم بتبان بالليل 🌙 تعالوا هنا بعد المغرب', 3000); } return; }
    if ((starT -= dt) > 0) return;
    starT = 14 + Math.random() * 18;
    const geo = new THREE.BoxGeometry(.18, .18, 9), mt = new THREE.MeshBasicMaterial({ color: '#fffbe8', transparent: true, opacity: 0, fog: false });
    const mm = new THREE.Mesh(geo, mt);
    const a = new THREE.Vector3(m.pos.x - 25 + Math.random() * 20, 48, m.pos.z - 30), b = a.clone().add(new THREE.Vector3(30, -14, 12));
    mm.lookAt(b.clone().sub(a).add(mm.position)); mm.position.copy(a); mm.lookAt(b);
    scene.add(mm); shoot = { m: mm, a, b, t: 0 };
    sfx('ding', { vol: .4 });
    starsSeen++;
    toast('🌠 شهاب!! اتمنوا أمنية بسرعة 💫', 3000);
    const p = partner();
    if (p && p.data.obj === 'picnic') { ctx.reward({ love: 1, xp: 4 }); if (starsSeen >= 1) mem(`stars_${day()}`, `نمنا على النجيلة واتفرجنا على النجوم، وشفنا شهاب 🌠❤️`); }
  }

  /* =================== أحداث من حبيبك =================== */
  function onEvent(ev) {
    const m = me();
    if (ev.type === 'hand') { const p = partner(); if (p) startHand(p, false); toast(`${ev.name} مسك إيدك 🤝`); sfx('pop'); return true; }
    if (ev.type === 'hug') {
      letGo(false); ctx.cancelTimed(); m.clearPose(); m.path = [];
      m.face(ev.x, ev.z); m.act('hug'); m.tag.emo.textContent = '🤗'; sfx('hug');
      ctx.publish({ act: 'hug', obj: null, face: [ev.x, ev.z] }); ctx.hugStarted();
      hugT = 0; hugHeart = .4; hugDone = true;
      toast(`${ev.name} حضنك 🤗`);
      return true;
    }
    if (ev.type === 'slow') {
      setTimeout(() => { const s = co.slow; if (s && s.b === uid()) { letGo(false); ctx.cancelTimed(); goSlow(s); toast(`${ev.name} عايز${'ك'} ترقصوا سلو 💃🕺`, 2500); } }, 400);
      return true;
    }
    if (ev.type === 'cuddle') {
      if (m.mode === 'walk' || ctx.isBusy()) return true;
      letGo(false); ctx.sitAt('sofa', ev.sp, 'watch');
      toast(`${ev.name} ${vf(ev.g, 'عايزك', 'عايزاك')} تقعدوا لازقين قدام التلفزيون 🥰`, 3000);
      return true;
    }
    if (ev.type === 'pushed') {
      if (m.mode === 'swing') { if ((ev.amp || 0) > .45) { sfx('laugh', { g: ctx.myG() }); ctx.flyEmoji(m, '😆'); if (ev.amp > .8) ctx.bubble(m, 'براحة! 😆😆'); } else sfx('creak', { vol: .5 }); }
      return true;
    }
    return false;
  }

  /* =================== الشكل: الإيدين والأجسام =================== */
  const DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0);
  const pole = (c, side, extra) => { leftOf(c, _p); if (side === 'R') _p.negate(); fwd(c, _c); return _d.copy(_p).multiplyScalar(.6).addScaledVector(_c, -.5).add(extra || DOWN).normalize(); };
  function holdHands(a, b) {
    const sa = nearSide(a, b), sb = nearSide(b, a);
    const ua = wp(a, `Bip01_${sa}_UpperArm`, V()), ub = wp(b, `Bip01_${sb}_UpperArm`, V()); if (!ua || !ub) return;
    const T = V().addVectors(ua, ub).multiplyScalar(.5);
    T.y = (ua.y + ub.y) / 2 - .6;
    fwd(a, _c); T.addScaledVector(_c, .1);
    // الكوع لورا شوية زي ما الإيد بتتمسك وانتو ماشيين، والكفين في بعض والصوابع قافلة (نسخة 150)
    const back = V().copy(_c).negate().add(V(0, -.25, 0)).normalize(), to = V().subVectors(ub, ua).setY(0).normalize();
    a.grab(sa, V().copy(T).addScaledVector(to, -.004), V().copy(_c).multiplyScalar(.45).add(V(0, -1, 0)), V().copy(to).addScaledVector(_c, .12), back, .62);
    fwd(b, _d); b.grab(sb, V().copy(T).addScaledVector(to, .004), V().copy(_d).multiplyScalar(.75).add(V(0, -1, 0)), V().copy(to).negate(), back, .62);
  }
  // الكف مفرود على ضهر/وسط/كتف التاني: بندوّر على وش جسمه في الاتجاه ده ونحط الكف عليه
  const _s1 = V(), _s2 = V();
  function touch(a, side, b, part, s, dir, fingers, elbow, g = .14) {
    const P = b.surface && b.surface(part, s, dir, _s1, .004); if (!P) return false;
    return a.grab(side, P, fingers, _s2.copy(dir).negate(), elbow, g);
  }
  function hugIK(a, b, aLow) {
    // a بيحضن b: الإيدين مفرودة على ضهر b، والراس جنب راسه
    leftOf(a, _a); const la = V().copy(_a), fa = V().copy(fwd(a, _c));
    a.lean('Bip01_Spine2', fa, .1); a.lean('Bip01_Head', V().copy(la).multiplyScalar(1).addScaledVector(fa, .5), .3);
    fwd(b, _c); const back = V().copy(_c).negate();
    if (!aLow) return overShoulders(a, b, .02);
    for (const side of ['L', 'R']) {
      const s = side === 'L' ? 1 : -1;
      const dir = V().copy(back).addScaledVector(la, s * .75).normalize();
      const f = V().copy(la).multiplyScalar(-s).addScaledVector(back, .45).add(V(0, .12, 0));
      touch(a, side, b, side === 'L' ? 'Spine1' : 'Spine', .5, dir, f, pole(a, side, DOWN));
    }
  }
  function slowIK(lead, fol) {
    leftOf(lead, _a); const ll = V().copy(_a), lf = V().copy(fwd(lead, _c));
    const fb = V().copy(fwd(fol, _c)).negate();
    for (const side of ['L', 'R']) { const s = side === 'L' ? 1 : -1; touch(lead, side, fol, 'Spine', .55, V().copy(ll).multiplyScalar(s).addScaledVector(fb, .55).normalize(), V().copy(fb).addScaledVector(ll, -s * .5).add(V(0, .1, 0)), pole(lead, side)); }
    leftOf(fol, _a); const fl = V().copy(_a);
    fol.lean('Bip01_Head', V().copy(fl).addScaledVector(fb, -.5), .16);
    overShoulders(fol, lead, 0);
  }
  // إيدين a من فوق كتاف b والصوابع ناحية رقبته من ورا
  function overShoulders(a, b, behind) {
    leftOf(a, _a); const al = V().copy(_a), bf = V().copy(fwd(b, _c));
    for (const side of ['L', 'R']) {
      // الإيدين بتتقابل ورا رقبته، والكوع مرفوع برّه عشان الدراع يعدي من فوق الكتف مش من جواه
      const s = side === 'L' ? 1 : -1, sh = wp(b, 'Bip01_Neck', V()); if (!sh) continue;
      sh.add(V(0, .035, 0)).addScaledVector(al, s * .05).addScaledVector(bf, -.075 - behind);
      a.grab(side, sh, V().copy(bf).negate().multiplyScalar(.55).addScaledVector(al, -s).add(V(0, -.18, 0)), V().copy(bf).addScaledVector(al, -s * .3), V().copy(al).multiplyScalar(s).add(V(0, .55, 0)), .3);
    }
  }
  // كتف a اللي ناحية الاتجاه dir*s
  const nearArm = (a, dir, s) => { const l = wp(a, 'Bip01_L_UpperArm', V()), r = wp(a, 'Bip01_R_UpperArm', V()); return l && r && l.sub(r).dot(dir) * s > 0 ? 'L' : 'R'; };
  function cuddleLook(a, b) {
    // b بتسند راسها على كتف a، وa حاطط دراعه وراها وكفه على كتفها التاني
    const ha = wp(a, 'Bip01_Head', V()), hb = wp(b, 'Bip01_Head', V()); if (!ha || !hb) return;
    const dir = V().subVectors(ha, hb); dir.y = 0; if (dir.lengthSq() < 1e-4) return; dir.normalize();
    b.lean('Bip01_Spine2', dir, .2); b.lean('Bip01_Head', dir, .38);
    a.lean('Bip01_Head', V().copy(dir).negate(), .14);
    const sa = nearSide(a, b), far = nearSide(b, a) === 'L' ? 'R' : 'L';
    const sh = wp(b, `Bip01_${far}_UpperArm`, V()); if (!sh) return;
    fwd(b, _c); sh.addScaledVector(dir, -.045).addScaledVector(_c, .01); sh.y -= .03;
    a.grab(sa, sh, V().copy(dir).multiplyScalar(-.35).addScaledVector(_c, .45).add(V(0, -.8, 0)), V().copy(dir).addScaledVector(_c, -.1), pole(a, sa, V(0, .5, 0)).addScaledVector(_c, -.6), .3);
  }
  function starsHands(a, b) {
    const sa = nearSide(a, b), sb = nearSide(b, a);
    const ua = wp(a, `Bip01_${sa}_UpperArm`, V()), ub = wp(b, `Bip01_${sb}_UpperArm`, V()), na = wp(a, 'Bip01_Neck', V()), fa = wp(a, 'Bip01_L_Foot', V());
    if (!ua || !ub || !na || !fa) return;
    const feet = V().subVectors(fa, na); feet.y = 0; feet.normalize();
    const T = V().addVectors(ua, ub).multiplyScalar(.5).addScaledVector(feet, .5); T.y = Math.max(.13, Math.min(ua.y, ub.y) - .06);
    const to = V().subVectors(ub, ua).setY(0).normalize();
    a.grab(sa, T, feet, V().copy(to).add(V(0, .3, 0)), V(0, 1, 0), .55); b.grab(sb, T, feet, V().copy(to).negate().add(V(0, -.3, 0)), V(0, 1, 0), .55);
  }
  // بعد ما الحركات تتحسب كل فريم: نظبط الإيدين والأجسام
  function post(dt, t) {
    const m = me(); if (!m) return;
    followUpdate(dt); hugTick(dt); slowTick(dt); starsTick(dt);
    if (m.pushK) m.pushK = Math.max(0, m.pushK - dt * 2);
    const p = partner(); if (!p || ctx.place() !== 'home' && !p) return;
    const pc = p.char;
    // الرقصة السلو عند حبيبك على شاشتي
    const s = co.slow;
    if (s && p.data.act === 'slow' && pc.mode !== 'walk' && (s.a === p.uid || s.b === p.uid)) {
      const P = slowPos(s, p.uid, now()), k = Math.min(1, dt * 4);
      pc.pos.x += (P.x - pc.pos.x) * k; pc.pos.z += (P.z - pc.pos.z) * k; pc.targetYaw = P.yaw; pc.mode = 'slow';
    }
    if (!ok(m) || !ok(pc)) return;
    const d = dist(m, pc);
    const holding = st().hand === p.uid || p.data.hand === uid();
    try {
      if (holding && d < 1.0 && !m.pose && !pc.pose) holdHands(m, pc);
      else if (m.mode === 'hug' && pc.mode === 'hug' && d < .75) {
        const low = lowOf(m, ctx.myG(), pc, p.data.g, m === me());
        hugIK(m, pc, low === m); hugIK(pc, m, low === pc);
      } else if (m.mode === 'slow' && pc.mode === 'slow' && d < .7 && s) {
        const lead = s.ga !== s.gb ? (s.ga === 'm' ? (s.a === uid() ? m : pc) : (s.a === uid() ? pc : m)) : (s.a === uid() ? m : pc);
        slowIK(lead, lead === m ? pc : m);
      } else if (st().obj === 'sofa' && p.data.obj === 'sofa' && [3, 4].includes(st().sp) && [3, 4].includes(p.data.sp) && d < .6) {
        const myF = ctx.myG() === 'f', pF = p.data.g === 'f';
        const leaner = myF !== pF ? (myF ? m : pc) : (st().sp === 4 ? m : pc);
        cuddleLook(leaner === m ? pc : m, leaner);
      } else if (st().obj === 'picnic' && p.data.obj === 'picnic' && LYING.includes(m.mode) && LYING.includes(pc.mode) && d < 1.0) starsHands(m, pc);
    } catch (e) { console.warn('couple ik', e); }
  }

  /* =================== شريط صغير تحت =================== */
  const bar = document.createElement('div'); bar.className = 'holdbar coupbar hide'; document.body.appendChild(bar);
  bar.addEventListener('click', e => {
    const b = e.target.closest('button[data-c]'); if (!b) return; sfx('click');
    const k = b.dataset.c;
    if (k === 'letgo') letGo(true);
    if (k === 'push') push();
    if (k === 'stop') { ctx.goIdle(); if (co.slow && (co.slow.a === uid() || co.slow.b === uid())) net.set('couple/slow', null); }
  });
  function drawBar() {
    const m = me(), p = partner(); if (!m) return;
    let title = '', btns = [];
    if (st().hand && p) { title = `🤝 ماسك إيد ${esc(p.data.name)}`; btns = [['letgo', '✋ سيب الإيد']]; }
    else if (m.mode === 'push') { title = '🪢 زقّ المرجيحة'; btns = [['push', '🪢 زقّ'], ['stop', '✋ خلاص']]; }
    // زرار «كفاية رقص» اتشال (نسخة 144، طلب محمد): الجويستيك أو دوسة على الأرض بتوقف الرقصة
    const sig = title + btns.length;
    if (sig === barSig) return; barSig = sig;
    if (!title) { bar.classList.add('hide'); return; }
    bar.innerHTML = `<b>${title}</b><div>${btns.map(([k, l]) => `<button data-c="${k}">${l}</button>`).join('')}</div>`;
    bar.classList.remove('hide');
  }
  setInterval(drawBar, 300);

  // حاجات زيادة في قايمة حبيبك لما تدوس عليه
  function mateActions(p) {
    const a = [], g = p.data.g;
    if (p.char.mode === 'swing') a.push({ id: 'push', c: 1, label: `زقّ${pron(g)} على المرجيحة 🪢` });
    if (!p.char.pose && p.char.mode !== 'swing') a.push({ id: 'hug', c: 1, label: `احضن${pron(g)} 🤗` }, { id: 'kiss', c: 1, label: `بوس${pron(g)} 💋` }, { id: 'hand', c: 1, label: st().hand ? 'سيب الإيد ✋' : `امسك إيد${pron(g)} 🤝` }, { id: 'slow', c: 1, label: 'ارقصوا سلو 💃🕺' });
    return a;
  }
  function act(id, item) {
    if (id === 'push') return startPush();
    if (id === 'hug') return hug();
    if (id === 'kiss') return kiss.ask() || toast('حبيبك مش هنا دلوقتي 💔');
    if (id === 'hand') return toggleHand();
    if (id === 'slow') return slow();
    if (id === 'cuddle') return cuddle(item);
  }
  const endSlow = () => { if (co.slow && (co.slow.a === uid() || co.slow.b === uid())) net.set('couple/slow', null); };
  const kiss = initKiss({ ...ctx, letGo });   // بوسة بجد (نسخة 201)
  return { act, post, onEvent, kiss, hug, slow, endSlow, toggleHand, letGo, mateActions, swingAmp, get holding() { return !!(hand || st().hand); } };
}
