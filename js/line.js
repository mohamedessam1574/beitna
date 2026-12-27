// 👕 الحبل بجد (نسخة 212): بتطلّع الهدمة من السبت وتفردها على الحبل، وتحط مشبك في كل ناحية. ولما تنشف بتشدها لتحت وتلمّها في السبت.
import * as THREE from 'three';
import { V, cl, sm, enc1, dec1, enc3, dec3, hold } from './chorelib.js?v=212';
import { WEAR, LINE, basket, setPegs, topAt, peg, wind, tint } from './cloth.js?v=212';

const Y = LINE.y - .012, HOME = [.10, 1.17, .66];
export function initLine(ctx) {
  const { world, sfx } = ctx, obj = () => world.items.clothes && world.items.clothes.obj, at = () => ({ x: world.items.clothes.x + (B ? B.cx : 0), z: world.items.clothes.z });
  let G = null, bk, pg, B = null, who = null, dn = null, M = { sess: null, clip: 'idle' }, cur = true; const _a = V(), _b = V(), fall = [];
  const wear = () => obj().userData.wear, slot = i => LINE.slot[i];
  function build() { if (G) return true; const o = obj(); if (!o) return false; G = new THREE.Group(); G.userData.mv = G.userData.noBatch = 1; o.add(G); bk = basket(1); bk.visible = false; G.add(bk); pg = peg(); pg.visible = false; G.add(pg); ctx.prep && ctx.prep(G); return true; }
  // شكل الحبل وهو مفيش حد بيشتغل عليه. v: false فاضي، true مليان، 'pink' القميص لونه اتغير
  function show(v) { cur = v; if (B) return; wear().forEach((m, i) => { m.visible = !!v; m.position.set(slot(i), Y, LINE.z); m.userData.u.uG.value = 0; m.rotation.set(0, 0, 0); setPegs(m, -WEAR[i].e, WEAR[i].e); }); }
  let out = null; function shared(k, v) { if (k !== 'wash') return; out = v && v.s === 'out' ? v : null; if (build() && !B) { bk.visible = !!out && !out.c; bk.position.set(-1.45, 0, .78); } }

  function begin(mode, was) {
    if (B) end(); const p = wear().map((m, i) => ({ x: slot(i), a: null, b: null, on: mode === 'take' ? 1 : 0, g: 0 })); if (mode === 'take') p.forEach((q, i) => { q.a = -WEAR[i].e; q.b = WEAR[i].e; });
    B = { mode, n: 0, ph: mode === 'hang' ? 'get' : 'pull', t: 0, P: p, hp: V(...HOME), hs: V(...HOME), cx: slot(0) * .95, c: 0, err: 0, was: was ? .9 : 0 }; bk.visible = true; bk.userData.lump.forEach(m => { m.visible = mode === 'hang'; }); bk.position.set(slot(0) * .95 + .42, 0, .92);
    wear().forEach((m, i) => { m.visible = mode === 'take' || !!was; if (mode === 'hang' && !was) setPegs(m, null, null); });
  }
  function end() { B = null; fall.splice(0).forEach(f => f.m.removeFromParent()); pg.visible = false; show(cur); }
  const hw = i => WEAR[i].w / 2, E = i => WEAR[i].e, X = () => B.cx;
  // مستوى مايل من الإيد للحبل: كل ما ترفع بتقرّب من الحبل
  const plane = (p, out) => { const k = (HOME[2] - LINE.z - .01) / (Y - HOME[1]), c = HOME[2] + k * HOME[1], t = (c - p.o.z - k * p.o.y) / (p.d.z + k * p.d.y); return out.copy(p.d).multiplyScalar(t).add(p.o); };
  const onLine = (p, z = LINE.z) => { const t = (z - p.o.z) / p.d.z; return _b.copy(p.d).multiplyScalar(t).add(p.o); };

  function down(p) {
    if (!B) return; dn = p; if (B.mode === 'hang') { if (B.ph === 'up') { B.c = 1; plane(p, _a); dn.dx = B.hp.x - _a.x; dn.dy = B.hp.y - _a.y; sfx('cloth', { at: at(), vol: .5 }); } return; }
    const q = onLine(p); let b = -1, bd = .42; B.P.forEach((w, i) => { if (!w.on) return; const d = Math.abs(q.x - w.x); if (d < bd && q.y < Y + .12 && q.y > Y - .95) { bd = d; b = i; } }); if (b >= 0 && B.ph === 'pull') { B.n = b; B.c = 1; dn.y0 = q.y; B.pu = 0; sfx('cloth', { at: at(), vol: .4 }); M.sess.sent(1); }
  }
  function move(p) {
    if (!B || !dn || !B.c) return; if (B.mode === 'hang') { plane(p, _a); B.hp.set(cl(_a.x + dn.dx * .4, X() - .5, X() + .5), cl(_a.y + dn.dy * .4 + .06, 1.0, Y), 0); B.hp.z = LINE.z + .01 + (Y - B.hp.y) * (HOME[2] - LINE.z - .01) / (Y - HOME[1]); M.sess.sent(); if (B.hp.y > Y - .05) place(); return; }
    const q = onLine(p); B.pu = cl((dn.y0 - q.y) / .20, 0, 1); M.sess.sent(); if (B.pu >= 1) take();
  }
  function up(p, tap) {
    if (!B || !dn) return; dn = null; if (B.mode === 'take') { if (B.c && tap) take(); else { B.c = 0; B.pu = 0; } return; }
    if (B.ph === 'up') { if (tap || B.hp.y > Y - .2) return place(); B.c = 0; B.hp.set(X() + HOME[0], HOME[1], HOME[2]); M.sess.sent(1); return; }
    if (B.ph === 'peg') { const w = B.P[B.n], q = onLine(p); if (q.y < Y - .55 || q.y > Y + .35 || Math.abs(q.x - w.x) > hw(B.n) + .18) return; clip(cl((q.x - w.x) / hw(B.n), -E(B.n) - .06, E(B.n) + .06)); }
  }
  function place() { const w = B.P[B.n]; dn = null; B.c = 0; w.x = cl(B.hp.x, slot(B.n) - .16, slot(B.n) + .16); if (Math.abs(w.x - slot(B.n)) < .05) w.x = slot(B.n); w.on = 1; B.ph = 'peg'; B.t = 0; sfx('blanket', { at: at(), vol: .5 }); M.sess.buzz(10); M.sess.sent(1); }
  function clip(u) {
    const w = B.P[B.n]; if (w.a === null && w.b === null) { if (u < 0) w.a = u; else w.b = u; } else if (w.a === null) { if (u > w.b - E(B.n) * .6) return M.sess.say('المشبك التاني في الناحية التانية'); w.a = u; } else if (w.b === null) { if (u < w.a + E(B.n) * .6) return M.sess.say('المشبك التاني في الناحية التانية'); w.b = u; } else return;
    B.pk = { u, t: 0 }; sfx('clack', { at: at(), vol: .6, rate: 1.3 }); M.sess.buzz(12); if (w.a !== null && w.b !== null) { B.err += Math.max(0, .72 + w.a / E(B.n)) + Math.max(0, .72 - w.b / E(B.n)); B.ph = 'next'; B.t = 0; } M.sess.sent(1);
  }
  function take() { const w = B.P[B.n]; w.on = 2; w.t = 0; B.c = 0; B.pu = 0; dn = null; pop(B.n); sfx('blanket', { at: at(), vol: .55 }); M.sess.buzz(10); M.sess.sent(1); if (!B.P.some(q => q.on === 1)) { B.ph = 'end'; B.t = 0; finish(); } else B.n = B.P.map((q, i) => q.on === 1 ? [Math.abs(q.x - w.x), i] : [9, i]).sort((a, b) => a[0] - b[0])[0][1]; }
  function pop(i) { for (const u of [B.P[i].a, B.P[i].b]) { const m = peg(); m.position.set(B.P[i].x + u * hw(i), Y, LINE.z); G.add(m); fall.push({ m, v: V((Math.random() - .5) * .7, .5 + Math.random() * .5, .5), t: 0 }); } sfx('clack', { at: at(), vol: .5, rate: 1.4 }); }
  function finish() {
    const hang = B.mode === 'hang', e = B.err / 4, stars = !hang ? 3 : e < .06 ? 3 : e < .2 ? 2 : 1; if (hang) { cur = true; ctx.setClothes(true); ctx.setShared('wash', { s: '', t: ctx.now() }); } else { cur = false; ctx.setClothes(false); ctx.setShared('fold', { t: ctx.now() }); }
    setTimeout(() => M.sess && B && M.sess.done(hang ? { stars, head: stars === 3 ? 'منشور زي الفل ✨' : stars === 2 ? 'اتنشر 👍' : 'اتنشر بالعافية 😅', text: stars === 3 ? 'كله على آخره والهوا هينشّفه' : 'حط المشبك أقرب للطرف عشان ميقعش' } : { stars, head: 'اتلمّ في السبت 🧺', text: 'السبت على ترابيزة التطبيق', quick: 1 }), 900);
  }

  function tick(dt, mine) {
    if (!B) return; B.t += dt; B.hs.lerp(B.hp, Math.min(1, dt * (mine ? 26 : 9))); const n = Math.min(B.n, 3), tx = slot(n) * .95; B.cx += cl(tx - B.cx, -dt * 1.15, dt * 1.15); B.mv = Math.abs(tx - B.cx) > .02; bk.position.x += (B.cx + .42 - bk.position.x) * Math.min(1, dt * 5);
    // الناشف اللي كان على الحبل بينزل في السبت الأول
    if (B.was > 0) { B.was -= dt; wear().forEach((m, i) => { m.userData.u.uG.value = sm(1 - B.was / .9); m.position.y = Y - 1.2 * sm(1 - B.was / .8); m.position.z = LINE.z + .5 * sm(1 - B.was / .8); }); if (B.was <= 0) wear().forEach(m => { m.visible = false; setPegs(m, null, null); }); return; }
    if (mine && B.mode === 'hang') { if (B.ph === 'get') { B.hp.set(B.cx + HOME[0], HOME[1], HOME[2]); if (B.t > .45 && !B.mv) { B.ph = 'up'; B.t = 0; M.sess.sent(1); } } if (B.ph === 'next' && B.t > .4) { B.n++; B.t = 0; if (B.n > 3) { B.ph = 'end'; finish(); } else B.ph = 'get'; M.sess.sent(1); } }
    if (B.mode === 'hang') bk.userData.lump.forEach((m, i) => { m.visible = i > (B.ph === 'get' && B.t < .2 ? B.n - 1 : B.n); });
    wear().forEach((m, i) => {
      const w = B.P[i], u = m.userData.u; if (B.mode === 'take') {
        if (w.on === 2) { w.t = Math.min(1, (w.t || 0) + dt * 1.7); const k = sm(w.t); setPegs(m, null, null); u.uG.value = sm(w.t * 2.2); m.position.lerpVectors(_a.set(w.x, Y - .14, LINE.z + .05), _b.set(bk.position.x, .78, bk.position.z), k); m.position.y += Math.sin(k * 3.14) * .1; const L = bk.userData.lump; if (w.t >= 1 && m.visible) { m.visible = false; const l = L.find(l => !l.visible && l.userData.k === m.userData.k); if (l) l.visible = true; } return; }
        const p = i === B.n && B.c ? B.pu : 0; w.g += (p - w.g) * Math.min(1, dt * 14); m.position.set(w.x, Y - w.g * .05, LINE.z + w.g * .05); u.uP.value.set(-E(i) + w.g * .3, E(i) - w.g * .3); return;
      }
      const carry = i === B.n && ['get', 'up'].includes(B.ph); m.visible = w.on === 1 || (carry && (B.ph === 'up' || B.t > .18)); if (carry) { const lift = sm((B.hs.y - 1.25) / (Y - 1.3)); w.g += ((1 - lift * .75) - w.g) * Math.min(1, dt * 12); m.position.copy(B.hs); if (B.ph === 'get') m.position.y -= .55 * (1 - sm((B.t - .18) / .25)); u.uG.value = w.g; setPegs(m, null, null); }
      else if (w.on) { w.g += (0 - w.g) * Math.min(1, dt * 9); u.uG.value = w.g; m.position.lerp(_a.set(w.x, Y, LINE.z), Math.min(1, dt * 16)); setPegs(m, w.a, w.b); if (w.a !== null || w.b !== null) u.uP.value.set(w.a ?? -E(i), w.b ?? E(i)); }
    });
    pg.visible = B.ph === 'peg'; if (pg.visible) { const w = B.P[n], u = w.a === null && w.b !== null ? -E(n) : E(n); pg.position.lerp(_a.set(w.x + u * hw(n) + .03, Y - .10 + Math.sin(performance.now() / 260) * .008, LINE.z + .13), Math.min(1, dt * 12)); } else pg.position.set(B.cx + .3, 1.2, .7);
    if (B.pk) { B.pk.t += dt; if (B.pk.t > .28) B.pk = null; }
    for (let i = fall.length; i--;) { const f = fall[i]; f.t += dt; f.v.y -= 9.8 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += dt * 9; if (f.t > .75) { f.m.removeFromParent(); fall.splice(i, 1); } }
  }
  // الهوا بيهز الهدوم طول الوقت
  function air(dt) { wind.t.value += dt; const o = obj(); if (o) wear().forEach((m, i) => { if (m.visible) m.userData.u.uW.value = .026 + .022 * Math.sin(wind.t.value * .37 + i * .4) + .012 * Math.sin(wind.t.value * 1.1); }); }

  function pose(c, F, dt, mine) {
    if (!B || !G) return; const { f, D: Q, pole } = F, o = world.items.clothes, L = (x, y, z) => G.localToWorld(V(x, y, z)), T = [], h = B.hs, n = Math.min(B.n, 3), w = B.P[n];
    c.root.position.x = o.x + B.cx; if (c.pose) c.pose.backX = o.x + B.cx; c.clipAs = M.clip = 'idle'; if (B.mv) c.root.position.y = 0;
    const down = s => T.push([s, L(B.cx + (s === 'L' ? -.22 : .22), .98, .86), Q(s === 'L' ? .1 : -.1, .3, -1), Q(s === 'L' ? 1 : -1, 0, 0), pole(s, -.2), .35]);
    const up2 = (s, u) => T.push([s, L(w.x + u * hw(n), Y + topAt(wear()[n], u) - .035, LINE.z + .022), Q(s === 'L' ? .35 : -.35, .35, .85), Q(s === 'L' ? .3 : -.3, 1, -.1), pole(s, -.4), .55]);
    if (B.was > 0 || B.ph === 'end') { down('L'); down('R'); }
    else if (B.mode === 'take') { if (B.c || B.ph === 'pull') { const g = B.c ? w.g : 0; if (!B.c) { down('L'); down('R'); } else { T.push(['L', L(w.x - hw(n) * .5, Y - .10 - g * .1, LINE.z + .05 + g * .05), Q(.2, .5, .8), Q(.3, 1, 0), pole('L', -.4), .6]); T.push(['R', L(w.x + hw(n) * .5, Y - .10 - g * .1, LINE.z + .05 + g * .05), Q(-.2, .5, .8), Q(-.3, 1, 0), pole('R', -.4), .6]); } } }
    else if (B.ph === 'get' || B.ph === 'up') { const d = B.ph === 'get' ? .55 * (1 - sm((B.t - .18) / .25)) : 0; T.push(['L', L(h.x - .035, h.y - d - .01, h.z + .02), Q(.75, .35, .5), Q(.2, .7, -.4), pole('L', -.3), .8]); T.push(['R', L(h.x + .05, h.y - d - .035, h.z + .025), Q(-.75, .35, .45), Q(-.2, .7, -.4), pole('R', -.3), .8]); }
    else if (B.ph === 'peg' || B.ph === 'next') { const last = w.a !== null && w.b === null; up2('L', last ? -E(n) * .4 : -E(n) * .8); if (B.pk) { const u = B.pk.u; T.push(['R', L(w.x + u * hw(n) + .008, Y - .028, LINE.z + .045), Q(-.1, .55, .85), Q(-.2, 1, 0), pole('R', -.4), .72]); } else T.push(['R', L(pg.position.x + .008, pg.position.y - .03, pg.position.z + .035), Q(-.15, .55, .8), Q(-.4, .9, 0), pole('R', -.4), .75]); }
    hold(c, f, T, .04, dt, mine && L(B.cx, 1.47, .86));
  }
  const PH = ['get', 'up', 'peg', 'next', 'pull', 'end'], e1 = u => u === null ? '.' : enc1(u * .5 + .5), d1 = s => s === '.' ? null : (dec1(s) - .5) * 2;
  const enc = () => `${B.mode[0]}${Math.min(B.n, 4)}${PH.indexOf(B.ph)}${B.c ? 1 : 0}${B.was > 0 ? 1 : 0}${enc1(B.pu || 0)}${enc3(B.hp)}` + B.P.map((w, i) => `${w.on}${enc1((w.x - slot(i)) * 2 + .5)}${e1(w.a)}${e1(w.b)}`).join('');
  return Object.assign(M, {
    enc, obj: () => G || (build(), G), down, move, up, tick, pose, warm: build, shared, show, air,
    cam: (port, a) => ({ o: G, t: V(B ? B.cx : 0, 1.45, .30), d: .74, p: .16, w: .37, h: .37, near: .3 }),
    first: () => { const h = M.mode === 'hang'; return `${h ? 'h' : 't'}0${h ? 0 : 4}0${h && cur ? 1 : 0}0${enc3(V(...HOME))}` + LINE.slot.map((_, i) => h ? '0W..' : `1W${e1(-WEAR[i].e)}${e1(WEAR[i].e)}`).join(''); },
    open(c) { if (!build()) return false; who = c; const h = M.mode === 'hang'; begin(h ? 'hang' : 'take', h && !!cur); return true; },
    follow(c, s) { who = c; if (!build()) return; const mode = s[0] === 'h' ? 'hang' : 'take'; if (!B || B.mode !== mode) begin(mode, s[4] === '1'); B.n = +s[1]; const ph = PH[+s[2]]; if (ph !== B.ph) { B.ph = ph; B.t = 0; } B.c = +s[3]; B.pu = dec1(s[5]); dec3(s.slice(6, 12), B.hp); B.P.forEach((w, i) => { const q = s.slice(12 + i * 4, 16 + i * 4), on = +q[0], a = d1(q[2]), b = d1(q[3]); if (B.mode === 'hang' && ((w.a === null && a !== null) || (w.b === null && b !== null))) { B.pk = { u: w.a === null && a !== null ? a : b, t: 0 }; sfx('clack', { at: at(), vol: .4, rate: 1.3 }); } if (on === 2 && w.on !== 2) { w.t = 0; pop(i); } w.on = on; w.x = slot(i) + (dec1(q[1]) - .5) / 2; w.a = a; w.b = b; }); },
    close(r) { const h = B && B.mode === 'hang', n = B ? B.P.filter(w => w.on === 1).length : 0; if (B) end(); who = null; dn = null; M.sess = null; if (bk) { bk.visible = !!out; bk.position.set(-1.45, 0, .78); bk.userData.lump.forEach(m => { m.visible = true; }); } },
    title: () => !B ? '' : B.mode === 'hang' ? `👕 ${WEAR[Math.min(B.n, 3)].n} ${Math.min(B.n + 1, 4)} من 4` : '🧺 لمّ الغسيل', prog: () => !B ? 0 : B.mode === 'hang' ? (B.n + (B.ph === 'peg' ? .4 : B.ph === 'next' ? .9 : 0)) / 4 : B.P.filter(w => w.on === 2).length / 4,
    hint: () => !B || B.was > 0 ? '' : B.mode === 'take' ? (B.ph === 'pull' ? 'شد الهدمة لتحت' : '') : { up: 'ارفعها لحد الحبل', peg: B.P[Math.min(B.n, 3)].a === null && B.P[Math.min(B.n, 3)].b === null ? 'دوس على طرف الهدمة تحط المشبك' : 'والمشبك التاني في الطرف التاني' }[B.ph] || '',
    _t: { get B() { return B; }, place, clip, take },
  });
}
