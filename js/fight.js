// 😜 خناقة هزار بينكم (نسخة 142): زقة، خبطة خفيفة على الكتف، شد شعر (أو ودن للولد) هزار، مسكة من الإيد ولفّة،
// وزغزغة لحد ما حد يستسلم. اللي يتضرب بيتهز ويقول «آي!» وبيقدر يرد أو يجري والتاني يجري وراه في البيت.
// والنهاية: «خلاص استسلمت» والاتنين يضحكوا ويتحضنوا والحب يزيد. مفيش دم ولا إصابات ولا ضرب بجد.
// الحركة نفسها بتترسم عند الاتنين من نفس السجل في Firebase ('fight')، وكل واحد بيحرّك شخصيته بس.
import * as THREE from 'three';

const DUR = { push: 1.25, tap: .9, hair: 1.5, spin: 1.7, tickle: 30 };
const REACH = { push: .5, tap: .5, hair: .42, spin: .62, tickle: .42 };
const CHASE_MAX = 25, TICKLE_MAX = 9;

export function initFight(ctx) {
  const { net, toast, sfx } = ctx;
  const uid = () => net.uid || 'me';
  const me = () => ctx.me();
  const now = () => (window.__ftime ? window.__ftime() : net.now());   // __ftime: للتجربة بس (نوقّف الوقت على لحظة)
  const vf = (g, m, f) => g === 'f' ? f : m;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let F = null, flow = 0, bar = null, barSig = '', lastN = null, runT = 0, chaseT = 0, said = {}, ended = null;
  net.on('fight', v => { F = v || null; });
  const charOf = u => u === uid() ? me() : ctx.others().get(u)?.char;
  const gOf = u => u === uid() ? ctx.myG() : (ctx.others().get(u)?.data?.g || 'm');
  const nameOf = u => u === uid() ? ctx.myName() : (ctx.others().get(u)?.data?.name || 'حبيبك');
  const live = () => F && now() - F.t < 60000 && F.st !== 'end';
  const busyPose = c => !c || !c.root.visible || ['sleep', 'nap', 'lie', 'soak', 'shower', 'toilet', 'drive', 'swing'].includes(c.mode) || !!(c.pose && c.mode !== 'sit' && c.mode !== 'watch');

  /* ---------------- القايمة على حبيبك ---------------- */
  const A = (id, label) => ({ id, label, lf: 'fight' });
  function mateActions(p) {
    if (!p || !p.data?.on) return [];
    const g = p.data.g;
    if (live() && F.st === 'chase' && F.chaser === uid()) return [A('f:catch', `الحق${vf(g, 'ه', 'ها')} 🏃`)];
    return [
      A('f:tap', `خبطة خفيفة على كتف${vf(g, 'ه', 'ها')} 👊😜`),
      A('f:push', `زُقّ${vf(g, 'ه', 'ها')} هزار 🤭`),
      A('f:hair', g === 'f' ? 'شد شعرها هزار 😝' : 'شد ودنه هزار 😝'),
      A('f:spin', `امسك إيد${vf(g, 'ه', 'ها')} ولفّ${vf(g, 'ه', 'ها')} 💫`),
      A('f:tickle', `زغزغ${vf(g, 'ه', 'ها')} 😂`),
    ];
  }
  function act(id) {
    if (id === 'f:catch') return;   // الجري وراه أوتوماتيك
    const mv = id.slice(2);
    if (DUR[mv]) return attack(mv);
  }

  /* ---------------- الضربة ---------------- */
  async function attack(mv, back) {
    const p = ctx.partnerHere();
    if (!p || !p.data.on) return toast(net.offline ? 'محتاج حبيبك يكون أونلاين 💔' : 'حبيبك مش هنا دلوقتي 💔');
    const pc = p.char, m = me();
    if (busyPose(pc)) return toast(`${p.data.name} ${vf(p.data.g, 'مش فاضي', 'مش فاضية')} دلوقتي 😅`);
    if ((mv === 'push' || mv === 'spin') && pc.pose) return toast(`استنى لما ${vf(p.data.g, 'يقوم', 'تقوم')} 😄`);
    if (live() && !back && ![F.a, F.v, F.runner, F.chaser].includes(uid())) return toast('فيه خناقة هزار شغالة، استنى لما تخلص 😂');
    if (ctx.state().hold) return toast('إيدك مشغولة، خلّص اللي معاك الأول ✋');
    const tok = ++flow;
    hideBar();
    const pp = pc.pose ? { x: pc.pose.backX, z: pc.pose.backZ } : { x: pc.pos.x, z: pc.pos.z };
    let dx = m.pos.x - pp.x, dz = m.pos.z - pp.z, L = Math.hypot(dx, dz);
    if (L < .05) { dx = Math.sin(pc.yaw); dz = Math.cos(pc.yaw); L = 1; }
    const R = REACH[mv];
    const doIt = async () => {
      if (tok !== flow) return;
      m.face(pp.x, pp.z);
      const n = Math.random();
      const rec = { id: F && live() ? F.id : Math.random().toString(36).slice(2, 8), mv, a: uid(), v: p.uid, n, t: now(), st: mv === 'tickle' ? 'tickle' : 'hit', hits: ((F && live() && F.hits) || 0) + 1 };
      await net.set('fight', rec);
      if (net.offline) F = rec;
      ctx.publish({ act: null, face: [pp.x, pp.z] });
      if (!back && (!F || F.hits === 1)) ctx.mem && ctx.mem('fight1', `أول خناقة هزار بين ${ctx.myName()} و${p.data.name} 😂`);
    };
    if (L > R + .25 || L < R - .2) {
      const tx = pp.x + dx / L * R, tz = pp.z + dz / L * R;
      const f = ctx.grid().freeAt(tx, tz) ? [tx, tz] : ctx.grid().nearestFree(tx, tz, .8);
      if (!f) return toast('مش عارف أوصل له 🤷');
      ctx.walkTo(f[0], f[1], doIt);
    } else { ctx.cancelTimed(); m.path = []; m.mode = 'idle'; await doIt(); }
  }

  /* ---------------- اللي اتضرب: يرد ولا يجري ولا يستسلم ---------------- */
  function showBar(opts) {
    const sig = opts.map(o => o.id).join();
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'fightBar';
      document.body.appendChild(bar);
      bar.onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; sfx('pop'); answer(b.dataset.f); };
    }
    if (sig !== barSig) { barSig = sig; bar.innerHTML = opts.map(o => `<button class="btn${o.p ? ' primary' : ''}" data-f="${o.id}">${o.l}</button>`).join(''); }
    bar.classList.remove('hide');
  }
  function hideBar() { if (bar) bar.classList.add('hide'); barSig = ''; }
  async function answer(k) {
    hideBar();
    if (!F) return;
    const other = F.a === uid() ? F.v : F.a;
    if (k === 'back') { const moves = ['tap', 'push', 'hair', 'tickle', 'spin']; return attack(moves[(Math.random() * moves.length) | 0], true); }
    if (k === 'give') return giveUp();
    if (k === 'run') {
      await net.set('fight', { ...F, st: 'chase', runner: uid(), chaser: other, t: now(), rt: now() });
      runT = 0; runAway(true);
    }
  }
  async function giveUp() {
    if (!F) return;
    const other = F.a === uid() ? F.v : F.a;
    await net.set('fight', { ...F, st: 'end', giver: uid(), winner: other, t: now() });
  }

  /* ---------------- الجري ---------------- */
  // أماكن جوه البيت والجنينة بعيدة عن اللي بيجري وراك
  const SPOTS = [[-6, 2.5], [-2, 3.2], [3, 3], [5.5, 2], [-5, -2.5], [1, -2.6], [5.5, -2.5], [-6, 9], [2, 9.5], [6, 8], [-1, 12]];
  function runAway(first) {
    const m = me(), c = charOf(F.chaser);
    const from = c ? c.pos : m.pos;
    const opts = SPOTS.filter(s => ctx.grid().freeAt(s[0], s[1])).map(s => ({ s, d: Math.hypot(s[0] - from.x, s[1] - from.z) - Math.hypot(s[0] - m.pos.x, s[1] - m.pos.z) * .35 })).sort((a, b) => b.d - a.d);
    const pick = opts[(Math.random() * Math.min(3, opts.length)) | 0];
    if (!pick) return;
    m._lfRun = 1; m._lfSpd = 1.45;
    if (first) { ctx.bubble(m, vf(ctx.myG(), 'مش هتعرف تمسكني 😜', 'مش هتعرف تمسكني 😜')); sfx('giggle', { at: m.pos }); }
    ctx.walkTo(pick.s[0], pick.s[1], () => { if (live() && F.st === 'chase' && F.runner === uid()) runAway(false); });
  }
  function endRun() { const m = me(); m._lfRun = 0; m._lfSpd = 1; }

  /* ---------------- الرسم عند الاتنين ---------------- */
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _pl = new THREE.Vector3();
  const bone = (c, n) => { if (!c.model) return null; const k = c._fbM === c.model ? c._fb : (c._fb = {}, c._fbM = c.model, c._fb); return k[n] !== undefined ? k[n] : (k[n] = c.model.getObjectByName(n) || null); };
  const wp = (c, n, out) => { const b = bone(c, n); return b ? b.getWorldPosition(out) : null; };
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const bump = (k, a, b) => k < a || k > b ? 0 : Math.sin((k - a) / (b - a) * Math.PI);
  // نحرك جسم الشخصية لورا/جنب بالنسبة لاتجاهها (body بيتصفّر كل فريم في avatar.update)
  function bodyPush(c, wx, wz, rotX = 0, rotZ = 0, rotY = 0) {
    const B = c.body; if (!B) return;
    const cs = Math.cos(c.yaw), sn = Math.sin(c.yaw);
    B.position.x += wx * cs - wz * sn; B.position.z += wx * sn + wz * cs;
    B.rotation.x += rotX; B.rotation.z += rotZ; B.rotation.y += rotY;
  }
  // نقطة على كتف v من قدام، ناحية إيد a (s: 1 شمال a، -1 يمينه)
  function frontShoulder(a, v, s, out) {
    const ax = Math.cos(a.yaw), az = -Math.sin(a.yaw), l = wp(v, 'Bip01_L_UpperArm', new THREE.Vector3()), r = wp(v, 'Bip01_R_UpperArm', new THREE.Vector3()); if (!l || !r) return null;
    const near = (l.x - r.x) * ax * s + (l.z - r.z) * az * s > 0 ? l : r, vx = Math.sin(v.yaw), vz = Math.cos(v.yaw);
    return out.copy(near).add(_d.set(vx * .085 - ax * s * .035, -.035, vz * .085 - az * s * .035));
  }
  function say(key, c, text) { if (said[key]) return; said[key] = 1; ctx.bubble(c, text); }
  function draw(dt) {
    if (!F) return;
    const a = charOf(F.a), v = charOf(F.v);
    if (!a || !v || !a.rb || !v.rb || !a.root.visible || !v.root.visible) return;
    const el = (now() - F.t) / 1000;
    const key = F.id + F.n;
    if (F.st === 'hit' || F.st === 'tickle') {
      const mv = F.mv, D = DUR[mv], k = el / D;
      if (k < 0 || k > 1.05 && mv !== 'tickle') return;
      // وشوشهم لبعض
      a.targetYaw = Math.atan2(v.pos.x - a.pos.x, v.pos.z - a.pos.z);
      if (k < .9) v.targetYaw = Math.atan2(a.pos.x - v.pos.x, a.pos.z - v.pos.z);
      const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw);
      _pl.set(0, -1, 0);
      if (mv === 'push') {
        const r = bump(k, .05, .55), hit = ease((k - .28) / .2) * (1 - ease((k - .55) / .45));
        bodyPush(a, 0, .08 * r, .1 * r); a.root.updateMatrixWorld(true); v.root.updateMatrixWorld(true);
        ['L', 'R'].forEach((s, i) => {
          const sh = wp(a, `Bip01_${s}_UpperArm`, _b), T = frontShoulder(a, v, i ? -1 : 1, _c); if (!sh || !T) return;
          // الكفين مفرودين على كتافه من قدام والصوابع لفوق (زقة بالكف، مش الدراع داخل في الصدر)
          T.lerp(sh.clone().add(_d.set(fx * .25, -.25, fz * .25)), 1 - r);
          a.grab(s, T, _d.set(fx * .25, 1, fz * .25), _e.set(fx, .1, fz), _pl.set(Math.cos(a.yaw) * (i ? -1 : 1), -1, -Math.sin(a.yaw) * (i ? -1 : 1)).normalize(), .12);
        });
        // اللي اتزق بيرجع لورا خطوة ويتهز ويرجع
        bodyPush(v, 0, -.28 * hit, -.16 * hit, Math.sin(el * 20) * .03 * hit);
        if (k > .35) { say(key + 'ay', v, gOf(F.v) === 'f' ? 'آي! 😤 ماشي' : 'آي! 😤 ماشي'); if (!said[key + 's']) { said[key + 's'] = 1; sfx('cloth', { at: v.pos }); sfx('squash', { at: v.pos, vol: .25 }); } }
      } else if (mv === 'tap') {
        const near = (() => { const l = wp(v, 'Bip01_L_UpperArm', _a), r2 = wp(v, 'Bip01_R_UpperArm', _b); return l && r2 && l.distanceTo(a.pos) < r2.distanceTo(a.pos) ? 'L' : 'R'; })();
        const S = wp(v, `Bip01_${near}_UpperArm`, _c); if (!S) return;
        const r = bump(k, .05, .6), hit = bump(k, .3, .75);
        bodyPush(a, 0, .04 * r, 0, 0, -.12 * r); a.root.updateMatrixWorld(true); v.root.updateMatrixWorld(true);
        const sh = wp(a, 'Bip01_R_UpperArm', _b); if (!sh) return;
        _d.copy(S).add(_e.set(0, .062, 0));
        const T = sh.clone().add(_e.set(fx * .3, -.1, fz * .3)).lerp(_d, r);
        a.grab('R', T, _d.set(fx, -.12, fz), _e.set(0, -1, 0), _pl.set(-Math.cos(a.yaw), -.6, Math.sin(a.yaw)).normalize(), .15);
        bodyPush(v, 0, -.06 * hit, 0, (near === 'L' ? -1 : 1) * .12 * hit);
        if (k > .35) { say(key + 'ay', v, 'آي! 😆'); if (!said[key + 's']) { said[key + 's'] = 1; sfx('squash', { at: v.pos, vol: .3 }); } }
      } else if (mv === 'hair') {
        const f = gOf(F.v) === 'f';
        const H = wp(v, 'Bip01_Head', _a); if (!H) return;
        const r = bump(k, .05, .85), pull = ease((k - .3) / .15) * (1 - ease((k - .7) / .2));
        const vf2 = _b.set(Math.sin(v.yaw), 0, Math.cos(v.yaw));
        // البنت: إيده ورا راسها على ديل الحصان. الولد: على ودنه
        const tgt = f ? H.clone().addScaledVector(vf2, -.1).add(_c.set(0, .06, 0)) : H.clone().add(_c.set(Math.cos(v.yaw) * .085, .01, -Math.sin(v.yaw) * .085));
        const sh = wp(a, 'Bip01_R_UpperArm', _d); if (!sh) return;
        const T = sh.clone().add(_e.set(fx * .25, -.25, fz * .25)).lerp(tgt.add(_e.set(fx * -.03 * pull, -.02 * pull, fz * -.03 * pull)), r);
        // الصوابع ماسكة ديل الحصان (أو الودن)
        a.grab('R', T, _d.set(fx, f ? .1 : .3, fz), _e.set(Math.cos(a.yaw) * (f ? 1 : -1), 0, -Math.sin(a.yaw) * (f ? 1 : -1)), _pl.set(-Math.cos(a.yaw), -.3, Math.sin(a.yaw)).normalize(), .25 + .5 * r);
        // الراس بتتشد ناحية اللي شادد وبتقول آآي
        if (pull > 0) {
          const dir = _c.set(a.pos.x - v.pos.x, 0, a.pos.z - v.pos.z).normalize();
          v.lean('Bip01_Head', f ? vf2.clone().negate() : dir, .35 * pull);
          v.lean('Bip01_Spine2', dir, .06 * pull);
          // الضحية بتحط إيدها على راسها
          const hd = wp(v, 'Bip01_Head', _d), vs = wp(v, 'Bip01_L_UpperArm', _e);
          // كف على جنب الراس والكوع برّه
          const lx = Math.cos(v.yaw), lz = -Math.sin(v.yaw), hf = vf2.clone();
          if (hd && vs) { const o = pull; v.grab('L', vs.clone().addScaledVector(hf, .25).add(_a.set(0, -.2, 0)).lerp(hd.clone().add(_a.set(lx * .105, .09, lz * .105)).addScaledVector(hf, .02), o), _c.set(-lx * .25, 1, -lz * .25).addScaledVector(hf, -.35), _a.set(-lx, 0, -lz), _pl.set(lx, -.15, lz).addScaledVector(hf, .3).normalize(), .2); }
        }
        if (k > .4) say(key + 'ay', v, f ? 'آآآي شعري! 😫😂' : 'آآي ودني! 😫😂');
      } else if (mv === 'spin') {
        // مسكة من الإيد وبيلفّها لفة كاملة حوالين نفسها تحت دراعه
        const grab = ease(k / .25), lift = ease((k - .2) / .2) * (1 - ease((k - .85) / .15));
        const spin = ease((k - .3) / .5) * Math.PI * 2;
        const vh = wp(v, 'Bip01_R_UpperArm', _a), ah = wp(a, 'Bip01_R_UpperArm', _b); if (!vh || !ah) return;
        const mid = _c.copy(vh).lerp(ah, .5); mid.y += -.25 + .55 * lift;
        a.grab('R', mid.clone().add(_d.set(-fx * .012, 0, -fz * .012)), _d.set(0, 1, 0).addScaledVector(_e.set(fx, 0, fz), .45), _e.set(fx, -.2, fz), _pl.set(-Math.cos(a.yaw), -.5, Math.sin(a.yaw)).normalize(), .6);
        if (grab > .5) {
          // إيدها فوق مع إيده، وجسمها بيلف
          v.body.rotation.y += spin;
          const vs2 = wp(v, 'Bip01_R_UpperArm', _e);
          v.body.updateMatrixWorld(true);
          if (vs2) { const vy = v.yaw + spin; v.grab('R', mid.clone().add(_d.set(fx * .012, .01, fz * .012)), _d.set(-fx * .3, 1, -fz * .3), _e.set(-fx, -.2, -fz), _pl.set(-Math.cos(vy), -.4, Math.sin(vy)).normalize(), .6); }
        }
        if (k > .35 && k < .4 && !said[key + 'w']) { said[key + 'w'] = 1; sfx('giggle', { at: v.pos, vol: .7 }); }
        if (k > .85) say(key + 'ay', v, 'دُخت 😵‍💫😂');
      } else if (mv === 'tickle') {
        // زغزغة: الإيدين على جناب الوسط وبتتحرك، واللي بيتزغزغ بيضحك ويتلوّى
        if (el > TICKLE_MAX + 2) return;
        const r = ease(el / .4), sq = Math.min(1, el / .5);
        bodyPush(a, 0, .05, .14 * r);
        // بيتلوّى ويضحك ويحاول يبعد إيديه
        bodyPush(v, Math.sin(el * 13) * .05 * sq, -.05 * sq, -.12 * sq + Math.sin(el * 17) * .05 * sq, Math.sin(el * 11) * .1 * sq, Math.sin(el * 7) * .25 * sq);
        if (v.lean) v.lean('Bip01_Head', _c.set(Math.sin(v.yaw), 0, Math.cos(v.yaw)).negate(), .18 * sq);
        a.root.updateMatrixWorld(true); v.root.updateMatrixWorld(true);
        const W1 = wp(v, 'Bip01_Spine', _a); if (!W1) return;
        ['L', 'R'].forEach((s, i) => {
          const side = i ? -1 : 1, sh = wp(a, `Bip01_${s}_UpperArm`, _b); if (!sh) return;
          const T = W1.clone().add(_c.set(Math.cos(v.yaw) * .17 * side * (s === 'L' ? 1 : 1), -.04 + Math.sin(el * 22 + i) * .03, -Math.sin(v.yaw) * .17 * side));
          const ax = Math.cos(a.yaw), az = -Math.sin(a.yaw);
          // جنب الضحية اللي قريب من كل إيد
          const vx = Math.cos(v.yaw), vz = -Math.sin(v.yaw), dot = ax * vx + az * vz;
          const k2 = dot > 0 ? side : -side, dir = _e.set(vx * k2, 0, vz * k2).addScaledVector(_c.set(-fx, 0, -fz), .15).normalize();
          if (!(v.surface && v.surface('Spine', .55 + Math.sin(el * 9 + i * 2) * .3, dir, T, .004))) return;
          // الصوابع بتلعب على الجنب
          a.grab(s, sh.clone().add(_d.set(fx * .2, -.25, fz * .2)).lerp(T, r), _d.set(fx, .1, fz).addScaledVector(dir, -.25), dir.clone().negate(), _pl.set(ax * side, -1, az * side).normalize(), .25 + .25 * Math.sin(el * 24 + i * 2));
        });
        if (!said[key + 'l']) { said[key + 'l'] = 1; sfx('laugh', { g: gOf(F.v), at: v.pos }); }
        if (el > 3.5 && !said[key + 'l2']) { said[key + 'l2'] = 1; sfx('laugh', { g: gOf(F.v), at: v.pos, vol: .8 }); }
        if (el > 1) say(key + 'ay', v, 'هههه كفاية كفاية 😂😂');
      }
    } else if (F.st === 'chase') {
      // اللي بيجري واللي وراه أسرع من المشي العادي (عند الاتنين)
      const r = charOf(F.runner), ch = charOf(F.chaser);
      if (r) { r._lfRun = 1; r._lfSpd = 1.45; } if (ch) { ch._lfRun = 1; ch._lfSpd = 1.6; }
    }
  }

  /* ---------------- الحالة ---------------- */
  function update(dt) {
    if (!F || F.st !== 'chase') for (const c of ctx.allChars()) if (c._lfRun) { c._lfRun = 0; c._lfSpd = 1; }
    if (!F) { hideBar(); return; }
    const mine = F.v === uid() || F.a === uid() || F.runner === uid() || F.chaser === uid();
    try { draw(dt); } catch (e) { console.warn('fight', e); }
    if (!mine) return;
    const el = (now() - F.t) / 1000;
    const m = me();
    // انتهت (استسلام): ضحك وحضن والحب يزيد
    if (F.st === 'end') {
      hideBar(); endRun();
      if (ended === F.id + F.t) return;
      ended = F.id + F.t;
      const iGave = F.giver === uid();
      if (iGave) ctx.bubble(m, 'خلاص خلاص استسلمت 🏳️😂');
      setTimeout(() => {
        m.path = []; m.act('laugh'); ctx.publish({ act: 'laugh', obj: null }); sfx('laugh', { g: ctx.myG(), vol: .7 });
        setTimeout(() => {
          if (!iGave && ctx.couple()) { ctx.couple().hug(); ctx.reward({ love: 3, xp: 10 }, 'خناقة هزار وخلصت بحضن 😂🤗'); }
          else ctx.goIdle();
          setTimeout(() => net.tx('fight', cur => cur && cur.st === 'end' && cur.id === F?.id ? null : undefined), 4000);
        }, 2600);
      }, iGave ? 900 : 1400);
      return;
    }
    if (el > 60) { hideBar(); return; }
    if (F.st === 'hit') {
      const D = DUR[F.mv];
      if (F.v === uid()) {
        if (el > D * .8 && el < D + 8) showBar([{ id: 'back', l: 'ردّ عليه 😤', p: 1 }, { id: 'run', l: 'اجري 🏃' }, { id: 'give', l: 'استسلمت 🏳️' }].map(o => o.id === 'back' ? { ...o, l: `ردّ ${vf(gOf(F.a), 'عليه', 'عليها')} 😤` } : o));
        else hideBar();
      } else hideBar();
      return;
    }
    if (F.st === 'tickle') {
      if (F.v === uid()) {
        showBar([{ id: 'give', l: 'خلاص استسلمت 🏳️😂', p: 1 }]);
        m.path = [];
        if (el > TICKLE_MAX) { hideBar(); giveUp(); F = { ...F, st: 'end-wait' }; }
      } else hideBar();
      return;
    }
    if (F.st === 'chase') {
      hideBar();
      if (F.runner === uid()) {
        if ((now() - F.rt) / 1000 > CHASE_MAX) { endRun(); ctx.bubble(m, 'تعبت 😮‍💨 خلاص'); giveUp(); return; }
      } else if (F.chaser === uid()) {
        // بيجري ورا حبيبه لحد ما يلحقه، وبعدها زغزغة
        const r = charOf(F.runner); if (!r) return;
        const d = Math.hypot(r.pos.x - m.pos.x, r.pos.z - m.pos.z);
        if (d < .9) { endRun(); F = { ...F, st: 'caught' }; attack('tickle'); ctx.bubble(m, 'مسكتك 😈'); return; }
        if ((chaseT -= dt) <= 0) {
          chaseT = .45;
          const tx = r.pos.x - (r.pos.x - m.pos.x) / (d || 1) * .5, tz = r.pos.z - (r.pos.z - m.pos.z) / (d || 1) * .5;
          const f = ctx.grid().freeAt(tx, tz) ? [tx, tz] : ctx.grid().nearestFree(tx, tz, 1);
          if (f) { const path = ctx.grid().find(m.pos.x, m.pos.z, f[0], f[1]); if (path) { m.walk(path); ctx.publish({ path }); } }
        }
      }
    }
  }
  return { live: () => !!live(), mateActions, act, update, dbg: () => ({ F, bar: bar && !bar.classList.contains('hide') ? barSig : null }), attack, answer, giveUp };
}
