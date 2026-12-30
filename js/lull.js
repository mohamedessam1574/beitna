// 🌙 الهدهدة والاستغماية بالإيد (نسخة 222، طلب محمد): بدل المؤشر الأخضر، إنت اللي بتهزّها في حضنك بصباعك يمين وشمال على مهلك،
// وبتطبطب عليها بلمسة، وعينيها بتقفل واحدة واحدة. هزّ جامد بيصحّيها. والاستغماية: تدوس فتغطي وشك بإيديك، وتسيب فتطلع «بخ» وهي بتضحك.
// بنبعت كلمة قصيرة (lull) والموبايل التاني بيعمل نفس الحركة على نفس الجسم.
import * as THREE from 'three';
import { ckCss } from './ckcss.js?v=250';
import { sfx } from './audio.js?v=250';
import { Book, BOOK, STORIES } from './bedtime.js?v=250';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = THREE.MathUtils.clamp, S01 = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const FW = V(.15, .99, 0).normalize(), TOP = V(.99, -.15, 0).normalize(), _q = new THREE.Quaternion();

export function initLull(ctx, B) {
  const { net } = ctx, me = () => ctx.me(), f = (m, w) => (B.g() === 'f' ? w : m);
  let S = null, ui = null, R = null, cam = null, ck = 0;
  const F = new WeakMap(), P = { x: 0, pat: 0, pw: 0 };

  /* ================= مين بيعمل إيه ================= */
  const other = c => { const p = ctx.partner(); return p && p.char === c && p.data ? p.data.lull : null; };
  function read(c, dt) {   // حالة الهدهدة عند أي حد: أنا من صباعي، وحبيبي من الكلمة اللي بعتها
    if (S && c === me()) return S; const s = other(c); let o = F.get(c); if (!s) { if (o) { o.w = Math.max(0, o.w - dt * 2.5); if (o.w <= 0) { drop(o); F.delete(c); return null; } o.x = o.x0 * o.w; o.cov = (o.cov || 0) * o.w; return o; } return null; }
    if (!o) F.set(c, o = { m: '', x: 0, x0: 0, amp: 0, ph: 0, w: 0, k: 0, pat: 0, pw: 0, n: -1, cov: 0, s: '' }); o.w = Math.min(1, o.w + dt * 2.5);
    if (o.s !== s) { o.s = s; const a = s.split('|'); o.m = a[0] === 'r' ? 'rock' : a[0] === 's' ? 'story' : 'peek'; if (o.m === 'story') { o.st = +a[1]; o.k1 = +a[3]; page(o, +a[2]); } else if (o.m === 'rock') { o.k1 = +a[1]; o.amp1 = +a[2]; o.hz = +a[3] || .4; if (o.n >= 0 && +a[4] > o.n) { o.pat = 1; o.pw = 1; } o.n = +a[4]; } else { o.c1 = +a[1]; o.boo = +a[2]; } }
    if (o.m === 'rock') { o.k += ((o.k1 || 0) - o.k) * Math.min(1, dt * 2); o.amp += ((o.amp1 || 0) - o.amp) * Math.min(1, dt * 2.5); o.ph += dt * Math.PI * 2 * (o.hz || .4); o.x = o.x0 = Math.sin(o.ph) * o.amp * o.w; pats(o, dt); } else if (o.m === 'story') { o.k += ((o.k1 || 0) - o.k) * Math.min(1, dt * 2); o.pg = (o.pg || 0) + dt; } else o.cov += ((o.c1 || 0) - o.cov) * Math.min(1, dt * 12);
    return o;
  }
  function pats(o, dt) { o.pat = Math.max(0, o.pat - dt * 2.6); o.pw = o.pat > 0 ? Math.min(1.6, (o.pw || 0) + dt * 6) : Math.max(0, (o.pw || 0) - dt * .9); }

  /* ================= الهزّ بالصباع ================= */
  function rockTick(dt) {
    const o = S, m = me(); o.t += dt; const g = o.dn ? cl((o.px - o.x0p) / (Math.min(innerWidth, ctx.viewH ? ctx.viewH() : innerHeight) * .24) + o.b0, -1.15, 1.15) : 0;
    const w = o.dn ? 11 : 3.4; for (let n = Math.max(1, Math.ceil(dt * 90)), i = 0, h = dt / n; i < n; i++) { o.v += ((g - o.x) * w * w - o.v * w * (o.dn ? 1.9 : .55)) * h; o.x = cl(o.x + o.v * h, -1.2, 1.2); }
    // الإيقاع: كل ما يغيّر الاتجاه بنحسب المشوار خد قد إيه
    const d = Math.sign(o.v); o.hi = Math.max(o.hi, o.x); o.lo = Math.min(o.lo, o.x); o.rt += dt;
    if (d && d !== o.dir && Math.abs(o.x) > .06) { const A = (o.hi - o.lo) / 2; if (A > .12) { o.half = o.rt; o.am = A; o.good = o.rt > .52 && o.rt < 1.9 && A > .16; o.fast = o.rt < .4 && A > .3 ? o.fast + 1 : 0; if (o.good) { o.n1++; if (o.n1 % 2 === 0) sfx('cloth', { vol: .18, at: m.pos }); } o.rt = 0; } o.dir = d; o.hi = o.lo = o.x; }
    if (o.rt > 2.4) { o.good = false; o.am *= 1 - dt * .8; if (!o.dn) o.fast = 0; }
    pats(o, dt); const hungry = B.low() < 22, slow = hungry ? .35 : 1; let r = 0; if (o.done) r = 0; else if (o.fast >= 3) { r = -.10; o.wow = 1.2; if (o.fast === 3) { o.fast++; say(f('بالراحة عليه', 'بالراحة عليها')); sfx('babyCoo', { at: m.pos }); } } else if (o.good) r = .042 * slow; else if (o.pw > .4) r = .02 * slow; else if (o.t > 4) r = -.006;
    if (o.good && o.pw > .4) r += .012 * slow; if (o.lul > 0) { o.lul -= dt; if (r > 0) r *= 1.35; }
    o.k = cl(o.k + r * dt, 0, 1); if (o.wow > 0) o.wow -= dt;
    // بتتاوب في النص
    if (o.k > .36 && !o.yn) { o.yn = 2.0; sfx('babyCoo', { vol: .4, at: m.pos }); } if (o.yn > 0) o.yn -= dt;
    if (o.k >= 1 && !o.done) { o.done = 1; o.end = 2.6; B.slept(); hint(f('نام في حضنك', 'نامت في حضنك')); }
    if (o.done && (o.end -= dt) <= 0) return close();
    if (!o.done) hint(hungry && o.t > 7 ? f('جعان، فبينام بالعافية', 'جعانة، فبتنام بالعافية') : o.k > .7 ? f('خلاص هينام، كمّل بالراحة', 'خلاص هتنام، كمّل بالراحة') : o.t < 9 || (!o.good && o.pw <= 0) ? 'اسحب يمين وشمال على مهلك، والمس تطبطب' : '');
    bar(o.k);
  }
  /* ================= الاستغماية ================= */
  function peekTick(dt) {
    const o = S; o.t += dt; const want = o.dn ? 1 : 0; o.cov += (want - o.cov) * Math.min(1, dt * (want ? 9 : 15)); if (o.dn) o.hold += dt; if (o.lt > 0) o.lt -= dt;
    if (o.hold > 4.2 && !o.sad) { o.sad = 1; hint(f('اظهر بقى، بيدوّر عليك', 'اظهر بقى، بتدوّر عليك')); }
    if (!o.dn && o.done) { if ((o.end -= dt) <= 0) return close(); } else if (!o.dn && o.t < 6 && !o.n) hint('دوس وفضّل دايس تغطي وشك، وسيب تطلعله'.replace('تطلعله', f('تطلعله', 'تطلعلها'))); else if (o.dn && !o.sad) hint(o.hold > .7 ? 'سيب!' : '…');
    bar(o.n / 5);
  }
  function boo() {
    const o = S, h = o.hold; o.hold = 0; if (h < .35) return; const c = B.char(), big = h > .8 && h < 3.2 && Math.abs(h - (o.lh || 0)) > .25; o.lh = h; o.sad = 0; say('بخ!'); o.n++; o.sc += big ? 1 : .5; o.lt = big ? 2.4 : 1.4; o.lk = big ? 'laugh' : 'smile'; hint('');
    sfx(big ? 'giggle' : 'babyCoo', { at: c.root.position }); if (big) buzz(12); if (o.n >= 5) { o.done = 1; o.end = 2.2; B.played(cl(Math.round(o.sc / 5 * 3), 1, 3)); }
  }

  /* ================= الحدوتة ================= */
  function page(o, i) { if (!o.bk) { o.bk = new Book(o.st || 0); ctx.scene.add(o.bk.G); o.bk.show(i); o.i = i; o.pg = 0; return; } if (o.i !== i) { o.i = i; o.pg = 0; o.bk.turn(i); } }
  function drop(o) { if (o.bk) { o.bk.dispose(); o.bk = null; } }
  function storyTick(dt) {
    const o = S, P = STORIES[o.st].P, last = o.i === P.length - 1; o.t += dt; o.pg += dt; if (o.t < 4) { const e = document.getElementById('toast'); if (e && /عشان تقوم/.test(e.textContent)) e.classList.add('hide'); } if (o.wow > 0) o.wow -= dt; if (o.yn > 0) o.yn -= dt; if (o.ask > 0) o.ask -= dt;
    const want = o.done ? 1 : Math.min(1, (o.seen + Math.min(1, o.pg / 4)) / P.length); o.k += (want - o.k) * Math.min(1, dt * .9);
    if (o.i === 3 && !o.yn && o.pg > 1) { o.yn = 2; } if (o.i === 1 && o.pg > 3 && !o.said) { o.said = 1; o.ask = 2.4; }
    if (last && o.pg > 4.2 && !o.done) { o.done = 1; o.end = 3; B.told(); }
    tale(o.done ? f('نام', 'نامت') + '، غطّي' + f('ه', 'ها') + ' وإنت قايم بالراحة' : P[o.i][0], o.done ? '' : o.ask > 0 ? `${B.name()}: وبعدين؟` : o.i === 0 && o.pg > 3 ? 'اسحب عشان تقلب الصفحة' : ''); bar(o.k);
    if (o.done && (o.end -= dt) <= 0) close();
  }
  function tale(t, n) { const e = q('.ck-tale'); if (!e) return; if (e._v !== t + n) { e._v = t + n; e.innerHTML = '<p></p><small></small>'; e.firstChild.textContent = t; e.lastChild.textContent = n; } }
  function next() {
    const o = S; if (!o || o.done || o.bk.f) return; if (o.i >= STORIES[o.st].P.length - 1) return; if (o.pg < 1.6) { o.wow = 1.4; say('استنى، ' + f('عايز أشوف', 'عايزة أشوف') + ' الصورة'); return; }
    o.seen++; page(o, o.i + 1); sfx('cloth', { vol: .35, at: me().pos }); sent = 9;
  }
  // قاعد على حرف السرير والكتاب مفتوح في إيديه، وعينه مرة في الصفحة ومرة عليها
  function read1(c, o, dt) {
    if (!o.bk) return; o.bk.update(dt); const k = B.char(), hd = c.model.getObjectByName('Bip01_Head'), sp = c.model.getObjectByName('Bip01_Spine2'), fw = V(Math.sin(c.yaw), 0, Math.cos(c.yaw)), l = V(fw.z, 0, -fw.x); if (!hd || !sp) return;
    { const T = .62 * S01(o.t2 = Math.min(1, (o.t2 || 0) + dt)); for (const [n, a] of [['Bip01_Spine', .3], ['Bip01_Spine1', .35], ['Bip01_Spine2', .35]]) { const b = c.model.getObjectByName(n); b.parent.getWorldQuaternion(_q); b.quaternion.premultiply(_tw.setFromAxisAngle(_ay.set(0, 1, 0).applyQuaternion(_q.invert()), T * a)); b.updateMatrixWorld(true); } fw.set(Math.sin(c.yaw + T), 0, Math.cos(c.yaw + T)); l.set(fw.z, 0, -fw.x); }   // لافف وسطه ناحيتها
    c.lean('Bip01_Spine1', fw, .08); o.gl = (o.gl || 0) + ((o.pg > 2.2 && Math.sin(o.pg * .9) > .2 ? 1 : 0) - (o.gl || 0)) * Math.min(1, dt * 2.2); c.lean('Bip01_Neck', fw, .20 * (1 - o.gl * .6)); c.lean('Bip01_Head', fw, .24 * (1 - o.gl * .5)); c.lean('Bip01_Head', l, .20 * o.gl);
    if (o.gl > .02 && k) { const hp = k.headPos(V()), a = Math.atan2(hp.x - c.pos.x, hp.z - c.pos.z) - Math.atan2(fw.x, fw.z), y = cl(Math.atan2(Math.sin(a), Math.cos(a)), -1, 1) * o.gl; hd.parent.getWorldQuaternion(_q); const ax = V(0, 1, 0).applyQuaternion(_q.invert()); hd.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, y * .7)); }
    c.root.updateMatrixWorld(true); const s = sp.getWorldPosition(V()), h = hd.getWorldPosition(V()), C = s.clone().addScaledVector(fw, .32).add(V(0, -.17, 0)), z = h.clone().addScaledVector(fw, .05).sub(C).normalize(), y = V(0, 1, 0).addScaledVector(z, -z.y).normalize(), x = V().crossVectors(y, z), G = o.bk.G;
    _m2.makeBasis(x, y, z); G.quaternion.setFromRotationMatrix(_m2); G.position.copy(C);
    const w = o.bk.f ? S01(o.bk.f) : 0, th = Math.PI - (o.bk.ang || .16), at = (a, b, d) => C.clone().addScaledVector(x, a).addScaledVector(y, b).addScaledVector(z, d);
    const R0 = at(BOOK.w * .72, -BOOK.h * .34, -.010), L0 = at(-BOOK.w * .72, -BOOK.h * .34, -.010), t = o.bk.f ? Math.sin(Math.min(1, w) * Math.PI) : 0;
    if (o.bk.f) L0.lerp(at(Math.cos(th) * BOOK.w * .96, -BOOK.h * .30, Math.max(0, Math.sin(th)) * BOOK.w * .96 + .012), S01(o.bk.f * 6) * (1 - S01((o.bk.f - .8) / .2)));
    c.grab('R', R0, V().copy(y).multiplyScalar(.9).addScaledVector(x, -.35), z.clone(), V().copy(l).multiplyScalar(-.5).add(V(0, -1, 0)), .03); c.grab('L', L0, V().copy(y).multiplyScalar(.9 - .3 * t).addScaledVector(x, .35 + .5 * t), z.clone().addScaledVector(x, t * .7), V().copy(l).multiplyScalar(.5).add(V(0, -1, 0)), .03 + .3 * t);
  }
  const _m2 = new THREE.Matrix4(), _tw = new THREE.Quaternion(), _ay = V();

  /* ================= الجسم ================= */
  // قبل ما النونة تتحط في الحضن: الضهر بيميل مع الهزّة، والراس باصة عليها
  function body(c, dt) {
    const o = read(c, dt); if (!o || !c.rb || !c.model) return null; if (o.m === 'story') { read1(c, o, dt); return o; } const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), l = V(cy, 0, -sy), fw = V(sy, 0, cy);
    if (o.m === 'rock') { const x = o.x; c.lean('Bip01_Spine', l, x * .085); c.lean('Bip01_Spine1', l, x * .045); c.lean('Bip01_Neck', fw, .16); c.lean('Bip01_Head', fw.clone().addScaledVector(l, .35), .26); c.lean('Bip01_Head', l, -x * .05); return o; }
    const k = B.char(), kp = k && k.headPos(V()), hd = c.model.getObjectByName('Bip01_Head'); if (!kp || !hd) return o;
    c.lean('Bip01_Spine1', fw, c.mode === 'kneel' ? -.30 : .10); c.root.updateMatrixWorld(true); hd.getWorldPosition(_a); const dy = Math.atan2(_a.y + .06 - kp.y, Math.hypot(kp.x - _a.x, kp.z - _a.z)); c.lean('Bip01_Neck', fw, cl(dy, 0, .9) * .35); c.lean('Bip01_Head', fw, cl(dy, 0, .9) * .5);
    // الكفين على العينين، بيتفتحوا لبرّه وقت «بخ»
    const w = S01(o.cov); c.root.updateMatrixWorld(true); hd.getWorldPosition(_a); hd.getWorldQuaternion(_q); const hf = FW.clone().applyQuaternion(_q), hu = TOP.clone().applyQuaternion(_q), hl = V().crossVectors(hu, hf).normalize();
    const e = _a.clone().addScaledVector(hf, .135).addScaledVector(hu, .045);
    for (const [s, q] of [['L', 1], ['R', -1]]) {
      const cv = e.clone().addScaledVector(hl, q * .042), op = e.clone().addScaledVector(hl, q * .20).addScaledVector(hf, .02).addScaledVector(hu, -.05), p = op.lerp(cv, w);
      c.grab(s, p, hu.clone().addScaledVector(hl, -q * mix(-.35, .32, w)), hf.clone().multiplyScalar(-mix(-1, 1, S01(w * 1.4 - .2))).addScaledVector(hl, -q * .3), V().copy(hl).multiplyScalar(q * .7).add(V(0, -1, 0)), mix(.06, .10, w));
    }
    return o;
  }
  const _a = V();
  // وشها: بتبص، بتنعس، بتتاوب، بتضحك
  function kid(c, h, dt) {
    const o = h && S && h === me() ? S : h ? F.get(h) : null; if (!o) { c.lidK = 0; c.lf = null; return; }
    if (o.m === 'story') { const k = o.k; c.lidK = o.wow > 0 ? 0 : k < .3 ? 0 : cl(S01((k - .3) / .62) * .95 + Math.sin(c.t * .9) * .1 * (1 - k), 0, 1); c.lf = o.yn > 0 ? 'open' : o.wow > 0 ? 'wow' : o.ask > 0 ? 'talk' : k < .4 ? 'smile' : 'calm'; if (o.bk) c.look = o.bk.G.position; return; }
    if (o.m === 'rock') { const k = o.k; c.lidK = o.wow > 0 ? 0 : k < .12 ? 0 : cl(S01((k - .12) / .8) * .92 + Math.sin(c.t * .9) * .12 * (1 - k), 0, 1); c.lf = o.yn > 0 ? 'open' : o.wow > 0 ? 'wow' : k > .5 ? 'calm' : null; } else { if (h && h.model) { const b = h.model.getObjectByName('Bip01_Head'); if (b) { c.look = b.getWorldPosition(c._lkv ||= V()); } } c.lidK = 0; c.lf = o === S ? (o.lt > 0 ? o.lk : o.sad ? 'sad' : o.cov > .5 ? 'wow' : 'smile') : o.cov > .5 ? 'wow' : 'laugh'; }
  }
  const sw = c => { const o = S && c === me() ? S : F.get(c); if (!o || o.m !== 'rock') return null; P.x = o.x; P.pat = Math.sin(Math.min(1, o.pat) * Math.PI) * .03; P.pw = S01(o.pw || 0); return P; };

  /* ================= الشاشة ================= */
  const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch { } };
  const q = s => ui && ui.querySelector(s), hint = t => { const e = q('.ck-hint'); if (e && e._v !== t) { e._v = t; e.textContent = t; } }, bar = v => { const e = q('.ck-bar i'), n = Math.round(v * 100); if (e && e._v !== n) { e._v = n; e.style.transform = `scaleX(${n / 100})`; } };
  function say(t) { const e = q('.ck-say'); if (!e) return; e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  function open(title) {
    ckCss(); ui = document.createElement('div'); ui.className = 'ck'; ui.innerHTML = '<div class="ck-top"><b></b><span class="ck-bar"><i></i></span><button class="ck-x" aria-label="اقفل">✕</button></div><div class="ck-say"></div><div class="ck-hint"></div>' + (S.m === 'story' ? '<div class="ck-tale" style="position:absolute;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 16px);max-width:520px;margin:0 auto;background:rgba(16,20,28,.66);color:#fff;border-radius:20px;padding:12px 16px;text-align:center;pointer-events:none;font-weight:800;font-size:18px;line-height:1.55"></div><style>.ck-tale p{margin:0}.ck-tale small{display:block;min-height:19px;font-size:13px;color:#ffd98a}@media (orientation:landscape) and (max-height:520px){.ck-tale{left:auto!important;right:calc(env(safe-area-inset-right) + 14px)!important;width:33vw;font-size:15.5px!important;padding:10px 12px!important}}</style>' : ''); q('b').textContent = title; document.body.appendChild(ui); document.body.classList.add('cutting');
    let id = null, x0 = 0, t0 = 0, mv = 0;
    ui.onpointerdown = e => { if (!S || id !== null || e.target.closest('button')) return; e.preventDefault(); try { ui.setPointerCapture(e.pointerId); } catch { } id = e.pointerId; x0 = e.clientX; t0 = performance.now(); mv = 0; S.dn = 1; S.x0p = S.px = x0; S.b0 = S.x; if (S.m === 'peek') { if (S.done) S.dn = 0; else { S.hold = 0; sent = 9; } } S.sw = 0; };
    ui.onpointermove = e => { if (!S || e.pointerId !== id) return; S.px = e.clientX; mv = Math.max(mv, Math.abs(e.clientX - x0)); if (S.m === 'story' && !S.sw && mv > 46) { S.sw = 1; next(); } };
    ui.onpointerup = ui.onpointercancel = e => { if (e.pointerId !== id) return; id = null; if (!S) return; const was = S.dn; S.dn = 0; if (S.m === 'story') { if (!S.sw && mv < 13) next(); } else if (S.m === 'peek') { if (was) { boo(); sent = 9; } } else if (mv < 13 && performance.now() - t0 < 420) { S.pat = 1; S.np++; S.pw = Math.max(S.pw, .5); sfx('cloth', { vol: .3, at: me().pos }); buzz(6); sent = 9; } };
    q('.ck-x').onclick = () => { sfx('click'); close(1); };
  }
  let sent = 0;
  function start(m) {
    if (S) return; const c = me(); c.path = []; const y = clear(c); if (y !== null && m === 'rock') c.face(c.pos.x + Math.sin(y), c.pos.z + Math.cos(y));
    S = { m, t: 0, x: 0, v: 0, k: 0, dn: 0, px: 0, x0p: 0, b0: 0, hi: 0, lo: 0, rt: 0, dir: 0, am: 0, half: 1.2, good: false, fast: 0, n1: 0, pat: 0, pw: 0, np: 0, cov: 0, hold: 0, n: 0, sc: 0, lt: 0, wow: 0, yn: 0, lul: 0, sad: 0, done: 0, i: 0, seen: 0, pg: 0, ask: 0 };
    if (m === 'story') { document.getElementById('toast')?.classList.add('hide'); S.st = B.tale(); page(S, 0); c.tag.emo.textContent = ''; ctx.publish({ lull: enc() }); open(STORIES[S.st].t); ctx.setBusy(true); return; }
    c.act(m === 'rock' ? 'rock' : B.low1() ? 'kneel' : 'peek'); c.tag.emo.textContent = ''; ctx.publish({ act: c.mode, obj: null, lull: enc() }); if (m === 'peek') B.stay(c); open(m === 'rock' ? 'هدهد ' + B.name() : 'العب مع ' + B.name()); ctx.setBusy(true);
  }
  function close(quit) { if (!S) return; const o = S; S = null; drop(o); ui && ui.remove(); ui = null; document.body.classList.remove('cutting'); ctx.setBusy(false); const c = me(); if (c.mode === 'rock' || c.mode === 'peek' || c.mode === 'kneel' || (o.m === 'story' && c.pose)) ctx.goIdle(); ctx.publish({ lull: null }); if (o.m === 'peek') B.stay(null); if (quit) B.quit(o); }
  const enc = () => S.m === 'story' ? `s|${S.st}|${S.i}|${S.k.toFixed(1)}` : S.m === 'rock' ? `r|${S.k.toFixed(2)}|${cl(S.am, 0, 1.1).toFixed(2)}|${(.5 / cl(S.half, .35, 2)).toFixed(2)}|${S.np}` : `p|${S.dn ? 1 : 0}|${S.n}`;
  // وشّه لأوسع ناحية في الأوضة، عشان الكاميرا تلاقي مكان قدامه
  function clear(c) { const g = ctx.grid; let best = null, bv = -9; for (let i = 0; i < 12; i++) { const y = c.yaw + i * Math.PI / 6; let n = 0; for (const d of [.4, .7, 1, 1.3]) { if (!g.freeAt(c.pos.x + Math.sin(y) * d, c.pos.z + Math.cos(y) * d)) break; n += .3; } const v = n - Math.abs(((i + 6) % 12) - 6) * .05; if (v > bv) { bv = v; best = y; } } return best; }
  function update(dt) {
    if (!S) return; const c = me(); if ((S.m === 'story' ? !c.pose || c.mode !== 'sit' : c.mode !== 'rock' && c.mode !== 'peek' && c.mode !== 'kneel') || (c.path && c.path.length) || !B.char() || (S.m === 'rock' && !B.mine() && S.t > 1.5) || ctx.place() !== 'home') return close(1);
    S.m === 'story' ? storyTick(dt) : S.m === 'rock' ? rockTick(dt) : peekTick(dt); if (!S) return; if ((sent += dt) > .5) { sent = 0; const e = enc(); if (e !== S.e) { S.e = e; ctx.publish({ lull: e }); } }
  }

  /* ================= الكاميرا: قريبة عليهم هما الاتنين ================= */
  const _cp = V(), _ct = V(), _p = V(), _t = V(), _m = new THREE.Matrix4(); let camW = 0;
  function camera(main, dt) {
    camW = cl(camW + (S ? dt / .9 : -dt / .7), 0, 1); if (camW <= 0) { ck = 0; return null; } const c = me(), k = B.char(); if (!c || !k) return null; cam ||= new THREE.PerspectiveCamera(44, 1, .05, 220); const a = main.aspect, land = a > 1;
    if (S) {
      const f = V(Math.sin(c.yaw), 0, Math.cos(c.yaw)), l = V(f.z, 0, -f.x), h = k.headPos(V()), ph = c.model && c.model.getObjectByName('Bip01_Head') ? c.model.getObjectByName('Bip01_Head').getWorldPosition(V()) : c.pos.clone().setY(1.6);
      if (S.m === 'story') { const C = S.bk ? S.bk.G.position : ph; _p.copy(C).lerp(h, land ? .5 : .44); if (!ck) _t.copy(_p); _t.lerp(_p, ck ? 1 - Math.exp(-dt * 3) : 1); const D = V(h.x - C.x, 0, h.z - C.z).normalize(); _ct.copy(_t); _cp.copy(C).addScaledVector(D, -.46).add(V(0, .66, 0)); }
      else if (S.m === 'rock') { _p.copy(h).lerp(ph, .30).addScaledVector(l, -Math.max(0, k.h - .6) * .22); if (!ck) _t.copy(_p); _t.lerp(_p, ck ? 1 - Math.exp(-dt * 3) : 1); const z = 1 + Math.max(0, k.h - .62) * .75, d = (land ? 1.02 : 1.16) * z; _ct.copy(_t); _cp.copy(_t).addScaledVector(f, d * .88).addScaledVector(l, d * .30).add(V(0, d * .40, 0)); }
      else { _p.copy(h).lerp(ph, .5); if (!ck) _t.copy(_p); _t.lerp(_p, ck ? 1 - Math.exp(-dt * 3) : 1); const D = V(h.x - ph.x, 0, h.z - ph.z), L = Math.max(.5, D.length() + Math.abs(h.y - ph.y) * .4), d = (land ? 1.15 : 1.5) * cl(L + .5, .9, 1.7); D.normalize(); const sd = V(D.z, 0, -D.x), g = ctx.grid, fr = s => { let n = 0; for (const e of [.4, .8, 1.2]) if (g.freeAt(_t.x + sd.x * s * e, _t.z + sd.z * s * e)) n++; return n; }; S.sd ||= k.inCrib ? ((h.x - k.root.position.x) * sd.x + (h.z - k.root.position.z) * sd.z > 0 ? -1 : 1) : fr(1) >= fr(-1) ? 1 : -1; _ct.copy(_t); _cp.copy(_t).addScaledVector(sd, S.sd * d * .92).addScaledVector(D, -d * (k.inCrib ? .30 : .16)).add(V(0, d * (k.inCrib ? .62 : .26), 0)); }
      ck = 1;
    }
    const w = S01(camW); cam.aspect = a; cam.fov = mix(main.fov, S && S.m === 'story' ? (land ? 50 : 62) : land ? 34 : 46, w); cam.position.copy(main.position).lerp(_cp, w); cam.updateProjectionMatrix();
    _m.lookAt(cam.position, V(0, 0, -main.position.distanceTo(_ct)).applyQuaternion(main.quaternion).add(main.position).lerp(_ct, Math.min(1, w * 2)), V(0, 1, 0)); cam.quaternion.setFromRotationMatrix(_m); cam.updateMatrixWorld(true); cam.inside = w > .6; c.root.userData.hideTag = true; return cam;
  }
  return { start, close, update, body, kid, sw, camera, get on() { return !!S; }, rocking: c => { const o = S && c === me() ? S : F.get(c); return !!(o && o.m === 'rock'); }, _t: { get S() { return S; }, F } };
}
