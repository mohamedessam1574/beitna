// ☎️ اللي بيحصل بينكم إنتو الاتنين: التليفون الأرضي (اللي يرد بس هو اللي يسمع)، والمهمة السرية اللي نعمة بتديها لواحد ضد التاني، والاختيار الصعب: تنقذ نفسك ولا تنقذه.
// كله جوه الليلة بس: مفيش أي حاجة في بيتكم أو فلوسكم بتخسر بسببه.
import * as THREE from 'three';
import * as TX from './nightsay.js?v=260';
import { rnd } from './nightmap.js?v=260';

const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function makeDuo(N) {
  const { ctx, map, hud, view, lady, snd } = N, me = ctx.me(), S = () => N.S || {}, uid = N.uid, P = N.play, g = N.g, A = P.add, ch = () => S().ch || 1, st = () => S().st || 0;
  const sd = rnd((parseInt(N.m.id, 36) % 1e9 | 0) + 91), mf = (a, b) => N.mate()?.g === 'f' ? b : a, mn = () => ctx.esc(N.mate()?.name || 'حبيبك'), plan = { mis: sd() < .62, a: sd() * 3 | 0, b: sd() * 3 | 0 };
  const free = () => !N.hide && !N.cap && !N.stuck && !hud.pg && !(S().sit && S().sit[uid]), dM = () => { const m = N.mate(); return m ? Math.hypot(m.char.pos.x - me.pos.x, m.char.pos.z - me.pos.z) : 99; };

  /* ---------- التليفون نفسه ---------- */
  const spot = (() => { const L = [[-7.55, 1.2, PI / 2], [.42, 2.3, PI / 2], [-1.5, 5.5, PI], [-7.55, -4.5, PI / 2], [.42, 5.2, PI / 2], [-7.5, .6, PI / 2]].filter(([x, z, r]) => map.grid.freeAt(x, z) && map.grid.freeAt(x + Math.sin(r) * .7, z + Math.cos(r) * .7) && Object.values(map.doors).every(d => Math.hypot(d.x - x, d.z - z) > 1.05)); return L.length ? L[sd() * L.length | 0] : null; })();
  let T = null; if (spot) {
    const { box, cyl, sph, lathe, M, std, own } = map, bk = std('#0b0a0a', { roughness: .22, metalness: .05 }), ch0 = std('#b9a77c', { roughness: .35, metalness: .7 }); own.push(bk, ch0); const G = new THREE.Group(); G.position.set(spot[0], 0, spot[1]); G.rotation.y = spot[2]; map.grp.add(G);
    box(G, .42, .025, .34, M.wood, 0, .66, 0); for (const x of [-.17, .17]) for (const z of [-.13, .13]) cyl(G, .014, .01, .66, M.dk, x, 0, z, 8); box(G, .36, .012, .28, M.dk, 0, .2, 0);
    const b = new THREE.Group(); b.position.set(0, .686, 0); G.add(b); { const sh = new THREE.Shape(); sh.moveTo(-.085, 0); sh.lineTo(.085, 0); sh.quadraticCurveTo(.09, .02, .075, .04); sh.lineTo(.03, .095); sh.lineTo(-.035, .1); sh.quadraticCurveTo(-.085, .05, -.085, 0); const q = new THREE.ExtrudeGeometry(sh, { depth: .17, bevelSize: .006, bevelThickness: .006, bevelSegments: 2, curveSegments: 8 }); q.translate(0, 0, -.085); q.rotateY(-PI / 2); const o = new THREE.Mesh(q, bk); o.castShadow = o.receiveShadow = true; b.add(o); }
    const dl = new THREE.Group(); dl.position.set(0, .068, .062); dl.rotation.x = .86; b.add(dl); cyl(dl, .052, .054, .008, bk, 0, 0, 0, 30); cyl(dl, .043, .043, .004, ch0, 0, .008, 0, 30); for (let i = 0; i < 10; i++) { const a = .6 + i * .52; cyl(dl, .0075, .0075, .003, bk, Math.sin(a) * .032, .0115, Math.cos(a) * .032, 12); } cyl(dl, .015, .015, .004, M.cream, 0, .0115, 0, 16);
    for (const x of [-.055, .055]) box(b, .018, .03, .05, bk, x, .092, -.01);
    const h = new THREE.Group(); h.position.set(0, .135, -.01); b.add(h); { const c = new THREE.CatmullRomCurve3([-.1, -.06, 0, .06, .1].map(x => new THREE.Vector3(x, .014 - x * x * 1.9, 0))); const t = new THREE.Mesh(new THREE.TubeGeometry(c, 18, .0115, 10), bk); t.castShadow = true; h.add(t); for (const s of [-1, 1]) { const q = lathe(h, [[0, -.016], [.024, -.016], [.028, -.006], [.02, .008], [.011, .016], [0, .016]], bk, s * .1, -.008, 0, 18); q.rotation.z = s * .12; } }
    { const p = []; for (let i = 0; i < 90; i++) { const u = i / 89, a = i * .9; p.push(new THREE.Vector3(-.1 + u * .05 + Math.cos(a) * .007, .11 - Math.sin(u * PI) * .1 + Math.sin(a) * .007, .02 + u * .05)); } const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 180, .0019, 5), bk); b.add(t); }
    map.grid.blockRect(spot[0], spot[1], .42, .34, 0, .02); T = { G, h, b, p: [spot[0], .8, spot[1]] };
  }

  /* ---------- الرنة والكلام ---------- */
  let rT = 0, tkT = 0, sec = null, secT = 0, tl = [], lp = 0;
  const other = () => N.mate() && N.mate().uid;
  function call(k) { N.set('tel', { i: (S().tel?.i || 0) + 1, t: N.now(), s: 'r', k }); }
  function lines(k) { const o = P.aims()[0], m = N.mate(); return TX.TEL[k]({ me: N.f, f: m?.g === 'f', n: m ? ctx.esc(m.name) : '', hint: TX.WHERE[o && o.k] || TX.WHERE.def }); }
  if (T) A({ id: 'tel', p: () => T.p, r: 1.6, w: -.1, when: () => free() && S().tel && S().tel.s === 'r', label: () => 'رد', hold: .45, run: () => {
    const c = S().tel; N.set('tel/s', 'u'); N.set('tel/u', uid); N.ev('telu', { u: uid }); const L = lines(c.k); snd.my('nHook', .9); snd.ear('nLine', -.75, 1); lp = 1; tl = []; let t = 1500; for (const l of L) { tl.push(N.after(t, () => { if (lp) hud.say(l, 2600 + l.length * 30); })); t += 2700 + l.length * 30; }
    if (c.k === 'mis') N.set('ag', { u: uid, n: 0, t: N.now() }); tl.push(N.after(t, () => hang(1))); sec = { x: c.k === 'mis' ? null : L[L.length - 1], k: c.k }; secT = c.k === 'mis' ? 0 : 78;
  } });
  function hang(end) { if (!lp) return; lp = 0; tl.forEach(clearTimeout); tl = []; if (!end) hud.say(''); snd.my('nHook', .8); if (S().tel?.u === uid) N.set('tel/s', 'd'); if (N.two() && end && S().tel) N.ev('teld', { u: uid }); }
  // تحكيله اللي سمعته، ولا تخبّي؟
  const mateP = () => { const c = N.mate().char.pos; return [c.x, 1.45, c.z]; };
  A({ id: 'tell', p: mateP, r: 1.8, w: -.12, when: () => free() && N.mate() && !N.mate().nt.hd && sec && sec.x && secT > 0 && !lp, label: () => mf('احكيله اللي سمعته', 'احكيلها اللي سمعته'), hold: 1.1, run: () => { N.ev('told', { x: sec.x }); sec = null; } });

  /* ---------- المهمة السرية ---------- */
  const ag = () => S().ag && !S().ag.x ? S().ag : null, I0 = () => ag() && ag().u === uid, cd = {}; const did = k => { cd[k] = N.t + 24; const n = (ag().n || 0) + 1; N.set('ag/n', n); N.set('ag/' + k, 1); if (n === 3) { N.after(1500, () => { snd.ear('nWh', -.8, .9); hud.say(TX.MIS.ok(N.f), 3600); }); } else N.after(900, () => snd.ear('nBreath', .8, .6)); };
  const may = k => I0() && ch() > 1 && free() && N.mate() && !N.mate().nt.hd && !(S().cap && S().cap[N.mate().uid]) && (ag().n || 0) < 3 && N.t > (cd[k] || 0), unseen = () => { const m = N.mate(), c = m.char.pos; return Math.abs(wrap(Math.atan2(me.pos.x - c.x, me.pos.z - c.z) - (m.nt.yw ?? m.char.yaw))) > 1.15; };
  A({ id: 'ag_c', p: () => { const c = N.mate().char.pos; return [c.x, 1.3, c.z]; }, r: 1.7, w: -.2, when: () => may('c') && unseen() && (N.hasCandle(N.mate().uid) ? N.candleLit(N.mate().uid) : S().fl?.by === N.mate().uid && S().fl.on), label: () => N.hasCandle(N.mate().uid) ? mf('اطفي شمعته', 'اطفي شمعتها') : mf('اطفي كشافه', 'اطفي كشافها'), hold: .7, run: () => { const m = N.mate(); if (N.hasCandle(m.uid)) { N.set('co/' + m.uid, 1); N.ev('puff', { u: m.uid }); } else N.ev('blink', { ms: 3200, s: 1 }); did('c'); } });
  for (const id of ['bed', 'bath', 'sew', 'hus']) { const d = map.doors[id]; A({ id: 'ag_' + id, p: () => [d.x, 1.05, d.z], thru: 1, r: 1.6, w: -.25, when: () => may('d') && N.wingOpen() && d.want === 1 && !d.hard && map.room(N.mate().char.pos.x, N.mate().char.pos.z) === id && map.room(me.pos.x, me.pos.z) !== id && Math.hypot(N.mate().char.pos.x - d.x, N.mate().char.pos.z - d.z) > 1, label: () => mf('اقفل عليه', 'اقفل عليها'), hold: .5, run: () => { N.door(id, 0, { sp: 5 }); N.after(600, () => N.set('lk/' + id, 1)); did('d'); } }); }
  A({ id: 'ag_k', any: 1, w: 2.5, when: () => { if (!may('k')) return false; const d = dM(), c = N.mate().char.pos; return d > 1.6 && d < 6 && !map.clear(me.pos.x, me.pos.z, c.x, c.z) && wall(); }, label: () => mf('خبّط جنبه', 'خبّط جنبها'), hold: .5, run: () => { const c = N.mate().char.pos; snd.at('nThump', me.pos, .8, 14); N.ev('knk', { x: +c.x.toFixed(1), z: +c.z.toFixed(1) }); did('k'); } });
  const wall = () => !map.grid.freeAt(me.pos.x + Math.sin(view.yaw) * .55, me.pos.z + Math.cos(view.yaw) * .55);
  // تواجهه: بص في عينه. لو مخبّي حاجة هتبان
  const faced = () => { const m = N.mate(), c = m.char.pos; return Math.abs(wrap(Math.atan2(me.pos.x - c.x, me.pos.z - c.z) - (m.nt.yw ?? m.char.yaw))) < 1.1; };
  let fcT = 0; A({ id: 'face', p: () => { const c = N.mate().char.pos; return [c.x, N.mate().g === 'f' ? 1.56 : 1.64, c.z]; }, r: 1.25, w: .34, when: () => free() && N.mate() && N.t > fcT && !N.mate().nt.hd && ch() > 1 && !I0() && !(S().cap && S().cap[N.mate().uid]) && !(S().sit && S().sit[N.mate().uid]) && faced(), label: () => mf('بص في عينه', 'بص في عينها').replace('بص', g('بص', 'بصي')), hold: 2.3, run: () => {
    fcT = N.t + 50; if (ag() && ag().u === other()) { N.set('ag/x', N.now()); N.ev('fcd', { u: other() }); hud.say(TX.MIS.caught(mn(), N.mate().g === 'f'), 4600); snd.my('nRiser', .6); } else { snd.ear('nWh', .7, .9); if (N.hasCandle(uid)) { N.set('co/' + uid, 1); snd.my('nPuff', .7); } }
  } });
  N.safeU = () => S().ag && !S().ag.x && S().ag.n >= 3 ? S().ag.u : null;   // اللي نفّذ كله: نعمة مبتبصلوش. ودي اللي تكشفه
  const secret = () => I0() ? `<p class="mut" style="border:1px dashed rgba(90,56,20,.5);padding:8px 12px">${TX.MIS.book(N.f, N.mate()?.g === 'f', ag())}</p>` : '';
  const after = () => { const a = S().ag; if (!a || !N.two()) return ''; const w = a.u === uid ? ctx.myName() : N.mate().name, o = a.u === uid ? N.mate().name : ctx.myName(), wf = a.u === uid ? N.f : N.mate().g === 'f', of = a.u === uid ? N.mate().g === 'f' : N.f; return `<p class="mut">${TX.MIS.end(ctx.esc(w), wf, ctx.esc(o), of, a.n || 0, !!a.x)}</p>`; };

  /* ---------- الاختيار الصعب ---------- */
  const cho = () => S().cho && !S().cho.d ? S().cho : null;
  A({ id: 'leave', p: () => [map.doors.front.x, 1.1, 6], thru: 1, r: 1.9, w: -.5, when: () => free() && cho() && cho().u !== uid && map.doors.front.a > .5, label: () => g('اخرج لوحدك', 'اخرجي لوحدك'), hold: 3.4, run: () => { N.set('lf', uid); N.ev('fin', { e: 4 }); N.set('end', 4); } });
  N.choice = u => { const s = S(); if (s.cho || ch() !== 3 || st() !== 1 || !N.two()) return; N.set('cho', { u, t: N.now() }); N.after(4600, () => { if (!cho()) return; N.door('front', 1, { side: 1, creak: 1, sp: .6 }); N.ev('chod', { u }); }); };
  function choTick() { const c = cho(); if (!c) return; const a = N.now() - c.t, in0 = S().cap && S().cap[c.u]; if (!in0 && a > 1500) { N.set('cho/d', 1); N.set('cho/s', 1); N.door('front', 0, { sp: 5 }); N.ev('chos', { u: c.u }); } else if (a > 52000) { N.set('cho/d', 1); N.door('front', 0, { sp: 5 }); } }

  /* ---------- صاحب الليلة: إمتى ---------- */
  let cT = 0, c3 = 0; function host(dt) {
    const s = S(); if (!s.dark || s.end) return; const W = lady.W, calm = !['chase', 'act'].includes(W.m), n = P.letters(), t = s.tel; choTick();
    if (t && t.s === 'r') { const a = (N.now() - t.t) / 1000; if (a > 13 && (rT += dt) > 3) { rT = 0; lady.noise(spot[0], spot[1], 15, null); } if (a > 27) { N.set('tel/s', 'd'); N.ev('sc', { s: 'wh', x: spot[0], z: spot[1] }); } return; } if (t && t.s === 'u') { if (N.now() - t.t > 60000) N.set('tel/s', 'd'); return; }
    if (T && calm && (!s.cap || !Object.keys(s.cap).length)) { const i = t ? t.i : 0; if (ch() === 2 && st() === 0 && s.coat && n >= 1 && i === 0 && (cT += dt) > 22) { cT = 0; call(N.two() && plan.mis ? 'mis' : ['has', 'lie', 'hint'][plan.a]); } else if (ch() === 3 && st() === 1 && !(s.t3 || 0) && (cT += dt) > 14) { cT = 0; N.set('t3', 1); call(['has', 'lie', 'hint'][(plan.a + 1 + plan.b % 2) % 3]); } }
    // لو محدش اتمسك لوحده في الآخر، هي اللي بتاخد واحد
    if (ch() === 3 && st() === 1 && N.two() && !s.cho && calm && (!t || t.s === 'd') && (c3 += dt) > 62) { const L = N.players().filter(p => !p.hid && !p.cap && p.uid !== N.safeU()); if (L.length === 2 && Math.hypot(L[0].x - L[1].x, L[0].z - L[1].z) > 3.2) { const p = L[Math.random() * 2 | 0]; c3 = -1e9; N.ev('blink', { ms: 1500, s: 1 }); N.after(500, () => { const q = map.near(p.x + Math.sin(p.yw) * .9, p.z + Math.cos(p.yw) * .9, 1); lady.put(q[0], q[1], p.yw + PI, 'still'); N.catchP(p.uid); }); } else c3 = 50; }
  }
  let rg = 0, wasS = ''; function tick(dt) {
    if (N.host()) host(dt); const t = S().tel; if (T) { const up = t && t.s === 'u'; T.h.visible = !up; if (t && t.s === 'r') { const a = (N.now() - t.t) % 3600; T.b.rotation.z = a < 1700 ? Math.sin(N.t * 130) * .012 : 0; if ((rg -= dt) <= 0) { rg = 3.6 - a / 1000 + .01; if (a < 900) snd.at('nRing', { x: spot[0], z: spot[1] }, 1, 30); } } else { rg = 0; T.b.rotation.z = 0; } }
    if (lp && (Math.hypot(me.pos.x - spot[0], me.pos.z - spot[1]) > 2.1 || N.cap || N.hide)) hang(0); if (sec && secT > 0 && !lp) { secT -= dt; if (secT <= 0) { if (N.two()) N.ev('untold', { u: uid }); sec = null; } }
    const c = cho(); if (c && c.u !== uid && map.doors.front.a > .2 && !N.leadLight) N.leadLight = { x: map.doors.front.x, y: 1.9, z: 6.7, i: 2.4, d: 5.5, c: '#8fa6c8', st: 1 }, N._cl = 1; else if (N._cl && (!c || map.doors.front.a < .2)) { N._cl = 0; N.leadLight = null; }
  }
  function onEv(v) {
    const mine = v.by === uid; switch (v.k) {
      case 'telu': if (!mine && T) snd.at('nHook', { x: spot[0], z: spot[1] }, .8, 16); break;
      case 'told': if (!mine) hud.say(`<b>${mn()}:</b> ${ctx.esc(String(v.x)).replace(/&quot;/g, '"')}`, 5200); break;
      case 'untold': if (!mine && N.mate()) { snd.ear('nWh', -.9, 1); hud.say(TX.MIS.ask(N.f, N.mate().g === 'f'), 4200); } break;
      case 'puff': snd.at('nPuff', v.u === uid ? me.pos : N.mate() ? N.mate().char.pos : me.pos, .6, 6); break;
      case 'knk': snd.at('nThump', v, .7, 12); if (N.host()) { if (lady.W.m === 'off' || lady.W.m === 'away') lady.noise(v.x, v.z, 15, null); else lady.noise(v.x, v.z, 30, null); } break;
      case 'fcd': if (v.u === uid) { snd.my('nSting', .7); hud.say(TX.MIS.found(N.mate()?.g === 'f'), 3600); } break;
      case 'chod': if (v.u !== uid) { snd.hush(3); N.after(900, () => hud.say(TX.CHO.out(N.f, mf(0, 1)), 5200)); } else N.after(900, () => hud.say(TX.CHO.in(N.f, mf(0, 1)), 5200)); break;
      case 'chos': snd.my('coSlam', 1); view.shake = .8; snd.my('nScream', .9); break;
    }
  }
  return { tick, onEv, secret, after, spot, get cho() { return cho(); }, dbg: { may, wall, unseen, call, lines, plan, host, get sec() { return sec; }, get lp() { return lp; }, hang, T } };
}
