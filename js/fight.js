// 😜 خناقة هزار بينكم (نسخة 142): زقة، خبطة خفيفة على الكتف، شد شعر (أو ودن للولد) هزار، مسكة من الإيد ولفّة،
// وزغزغة لحد ما حد يستسلم. اللي يتضرب بيتهز ويقول «آي!» وبيقدر يرد أو يجري والتاني يجري وراه في البيت.
// والنهاية: «خلاص استسلمت» والاتنين يضحكوا ويتحضنوا والحب يزيد. مفيش دم ولا إصابات ولا ضرب بجد.
// الحركة نفسها بتترسم عند الاتنين من نفس السجل في Firebase ('fight')، وكل واحد بيحرّك شخصيته بس.
import { initFunMoves, LEN, NEAR } from './duofun.js?v=220';

const DUR = { push: 1, tap: 1, hair: 1, spin: 1, tickle: 30 };
const CHASE_MAX = 25, TICKLE_MAX = 9;

export function initFight(ctx) {
  const { net, toast, sfx } = ctx;
  const uid = () => net.uid || 'me';
  const me = () => ctx.me();
  const now = () => (window.__ftime ? window.__ftime() : net.now());   // __ftime: للتجربة بس (نوقّف الوقت على لحظة)
  const vf = (g, m, f) => g === 'f' ? f : m;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fx = initFunMoves({ net }), lastK = {}; let drawn = null;
  const durOf = R => LEN[R.mv] ? LEN[R.mv][R.k | 0] : 30;
  let F = null, flow = 0, bar = null, barSig = '', lastN = null, runT = 0, chaseT = 0, said = {}, ended = null;
  net.on('fight', v => { F = v || null; });
  const charOf = u => u === uid() ? me() : ctx.others().get(u)?.char;
  const gOf = u => u === uid() ? ctx.myG() : (ctx.others().get(u)?.data?.g || 'm');
  const nameOf = u => u === uid() ? ctx.myName() : (ctx.others().get(u)?.data?.name || 'حبيبك');
  const live = () => F && now() - F.t < 60000 && F.st !== 'end';
  const SIT = new Set(['sit', 'watch', 'dine']);
  const busyPose = c => !c || !c.root.visible || !!c._lft || ['sleep', 'nap', 'lie', 'soak', 'shower', 'toilet', 'drive', 'swing'].includes(c.mode) || !!(c.pose && c.mode !== 'sit' && c.mode !== 'watch');

  /* ---------------- القايمة على حبيبك ---------------- */
  const A = (id, label) => ({ id, label, lf: 'fight' });
  function mateActions(p) {
    if (!p || !p.data?.on) return [];
    const g = p.data.g;
    if (live() && F.st === 'chase' && F.chaser === uid()) return [A('f:catch', `الحق${vf(g, 'ه', 'ها')} 🏃`)];
    return [
      A('f:tap', `خبطة خفيفة على كتف${vf(g, 'ه', 'ها')} 👊😜`),
      A('f:push', `زُقّ${vf(g, 'ه', 'ها')} هزار 🤭`),
      A('f:hair', g === 'f' ? (/rb_f_5/.test(p.char?.modelName || '') ? 'لخبط طرحتها هزار 😝' : 'شد شعرها هزار 😝') : 'شد ودنه هزار 😝'),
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
    // شكل من 3، ومش نفس الشكل مرتين ورا بعض
    let k = Math.floor(Math.random() * 3); if (k === lastK[mv]) k = (k + 1) % 3; lastK[mv] = k; if (window.__duoV !== undefined) k = window.__duoV; const G = ctx.grid(), sit = !!pc.pose, bk = mv === 'tickle' && k === 1 && !sit;
    const R = bk ? .42 : NEAR[mv];
    const doIt = async () => {
      if (tok !== flow) return;
      const q = pc.pos, tx = m.pos.x - q.x, tz = m.pos.z - q.z, th = Math.atan2(tx, tz); m.face(q.x, q.z);
      // قد إيه فاضي وراها (عشان الزقّة متدخلهاش في حيطة أو كنبة)
      const dir = bk ? 1 : -1; let bd = 0; for (const d of [.12, .24, .36, .46]) { if (!G.freeAt(q.x + dir * Math.sin(th) * d, q.z + dir * Math.cos(th) * d)) break; bd = d; }
      const n = Math.random();
      const rec = { id: F && live() ? F.id : Math.random().toString(36).slice(2, 8), mv, a: uid(), v: p.uid, n, t: now(), st: mv === 'tickle' ? 'tickle' : 'hit', hits: ((F && live() && F.hits) || 0) + 1, k, s: Math.random() < .5 ? 1 : -1, x: +q.x.toFixed(3), z: +q.z.toFixed(3), th: +th.toFixed(3), L: +Math.hypot(tx, tz).toFixed(3), bd: sit ? 0 : bd, bk: bk ? 1 : 0 };
      await net.set('fight', rec);
      if (net.offline) F = rec;
      ctx.publish({ act: null, face: [q.x, q.z] });
      if (!back && (!F || F.hits === 1)) ctx.mem && ctx.mem('fight1', `أول خناقة هزار بين ${ctx.myName()} و${p.data.name} 😂`);
    };
    // قاعد على كنبة أو كرسي: بيقف قدامه في مكان فاضي، مش على الكنبة نفسها
    let front = null; if (sit) { const y = pc.yaw, w = Math.atan2(dx, dz); let bs = 9; for (const r of [.64, .7, .76, .84, .94]) for (const a of [.42, -.42, .6, -.6, .25, -.25, 0]) { const x = pc.pos.x + Math.sin(y + a) * r, z = pc.pos.z + Math.cos(y + a) * r; if (!G.freeAt(x, z)) continue; const s = Math.abs(r - .72) * 3 + Math.abs(Math.abs(a) - .42) + .15 * Math.abs(Math.atan2(Math.sin(y + a - w), Math.cos(y + a - w))); if (s < bs) { bs = s; front = [x, z]; } } }
    const go = front ? front : bk ? [pp.x - Math.sin(pc.yaw) * R, pp.z - Math.cos(pc.yaw) * R] : [pp.x + dx / L * R, pp.z + dz / L * R];
    if (bk || sit ? Math.hypot(go[0] - m.pos.x, go[1] - m.pos.z) > .12 : L > R + .1 || L < R - .12) {
      const f = G.freeAt(...go) ? go : G.nearestFree(go[0], go[1], .8);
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
  function say(key, c, text) { if (said[key]) return; said[key] = 1; ctx.bubble(c, text); }
  const stopDraw = () => { if (drawn) { for (const c of drawn) if (c) fx.end(c); drawn = null; } };
  const can = c => !c._lft && !c._kiss && (c.mode === 'idle' && !(c.path && c.path.length) || SIT.has(c.mode) && !!c.pose);
  function draw(dt) {
    for (const c of ctx.allChars()) fx.fade(c, dt);
    if (!F) return stopDraw();
    const a = charOf(F.a), v = charOf(F.v);
    if (!a || !v || !a.rb || !v.rb || !a.root.visible || !v.root.visible) return stopDraw();
    const el = (now() - F.t) / 1000;
    const key = F.id + F.n;
    if (F.st === 'end') {   // استسلام: بتنهج وإيديها على ركبها
      const w = charOf(F.winner), g = charOf(F.giver); if (!w || !g || el > 1.35 || el < 0 || !can(w) || !can(g)) return stopDraw();
      drawn = [w, g]; fx.draw(F, w, g, el, dt); return;
    }
    if (F.st === 'hit' || F.st === 'tickle') {
      const mv = F.mv, D = durOf(F), f = gOf(F.v) === 'f';
      if (el < 0 || F.L === undefined) return;
      if (el > D || mv === 'tickle' && el > TICKLE_MAX + 1) return stopDraw();
      // اللي اتزغزغ أو اتزق كان بيعمل حاجة: بيسيبها
      if (F.v === uid() && el < .5 && !can(v) && !busyPose(v)) { ctx.cancelTimed(); v.path = []; if (!v.pose) v.mode = 'idle'; ctx.publish({ act: null }); }
      if (!can(a) || !can(v)) { if (el > .6) stopDraw(); return; }
      drawn = [a, v]; if (!fx.draw(F, a, v, el, dt)) return;
      const once = (k2, t, fn) => { if (el > t && !said[key + k2]) { said[key + k2] = 1; fn(); } };
      if (mv === 'push') { once('s', .5, () => { sfx('cloth', { at: v.pos }); sfx('squash', { at: v.pos, vol: .25 }); }); if (el > .7) say(key + 'ay', v, 'آي! 😤 ماشي'); once('g', 1.3, () => sfx('giggle', { at: a.pos, vol: .6 })); }
      else if (mv === 'tap') { once('s', .5, () => sfx('squash', { at: v.pos, vol: .3 })); if (F.k === 1) once('s2', .92, () => sfx('squash', { at: v.pos, vol: .3 })); if (F.k === 2) once('s3', 1.35, () => sfx('squash', { at: a.pos, vol: .3 })); if (el > .62) say(key + 'ay', v, 'آي! 😆'); }
      else if (mv === 'hair') { const ruf = F.k === 1 || /rb_f_5/.test(v.modelName || ''); if (el > .8) say(key + 'ay', v, ruf ? (/rb_f_5/.test(v.modelName || '') ? 'هتبوّظ الطرحة! 😆' : 'شعري! لخبطته 😆') : f ? 'آآآي شعري! 😫😂' : 'آآي ودني! 😫😂'); }
      else if (mv === 'spin') { once('w', .95, () => sfx('giggle', { at: v.pos, vol: .7 })); if (el > (F.k === 1 ? 2.8 : 2.2)) say(key + 'ay', v, F.k === 2 ? '🥰' : 'دُخت 😵‍💫😂'); }
      else { once('l', .5, () => sfx('laugh', { g: gOf(F.v), at: v.pos })); once('l2', 3.5, () => sfx('laugh', { g: gOf(F.v), at: v.pos, vol: .8 })); once('l3', 6.5, () => sfx('laugh', { g: gOf(F.v), at: v.pos, vol: .8 })); if (el > 1) say(key + 'ay', v, 'هههه كفاية كفاية 😂😂'); }
    } else if (F.st === 'chase') { stopDraw();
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
      const D = durOf(F);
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
