// 🎲 مخرج لفّة قطر الموت (نسخة 237، طلب محمد): كل لفّة بتتركّب لوحدها من بذرة واحدة على النت، فالاتنين بيشوفوا نفس اللفّة ومفيش لفّة زي اللي قبلها.
// هنا بس بنقرر: القطر بيقف فين وقد إيه، والأرض بتقع إمتى، والنور بيروح إمتى، ومين بيظهر ومنين. الشكل نفسه في cryptact.js والأصوات والنور في cryptfx.js
import { YA, YB, frameOf } from './coastpath.js?v=247';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), H = YA - YB, NJ = .22;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- نزول الرصيف: هزّات، ونزول بالراحة، وبعدين الوقعة ---------- */
export function platAt(p, u) {
  if (u <= 0) return 0; const pre = x => { let y = 0; for (const j of p.J) if (x > j) y += NJ * (1 - Math.exp(-(x - j) * 14) * Math.cos((x - j) * 30)); if (p.cr && x > p.cr[0]) { const q = clamp((x - p.cr[0]) / p.cr[1], 0, 1); y += p.cr[2] * q * q * (3 - 2 * q); } return y; };
  if (u < p.go) return pre(u); const y0 = p.y0 ?? (p.y0 = pre(p.go)), t = u - p.go; if (u < p.land) return Math.min(H, y0 + 4.9 * t * t); const q = u - p.land; return H - .16 * Math.exp(-q * 5) * Math.abs(Math.sin(q * 11));
}

/* ---------- أماكن الخضّة الكبيرة، وأشكالها ---------- */
export const HALL = ['rise', 'side', 'hang', 'seat', 'lens', 'hands', 'angel'], RARE = ['swap', 'crowd', 'again'];

export function makePlans(TR) {
  const { A, B, ev } = TR, tAt = (a, b, f) => { for (let t = a; t < b; t += 1 / 60) if (f(TR.at(t))) return t; return b; }, sA = s => tAt(0, ev.stop, o => o.s >= s), sB = s => tAt(ev.fwd, ev.end, o => o.s >= s);
  const base = make(null);
  /* ---- شريط اللفّة: كل حتة بتقول وقت اللفّة ده يساوي أنهي وقت على المسار ---- */
  function Tape() {
    const S = [], T = { S, rt: 0, tt: 0 }; const ramp = (r0, r1, len) => { if (len <= 0) return T; S.push({ a: T.rt, tt: T.tt, r0, r1, len }); T.rt += len; T.tt += (r0 + r1) / 2 * len; return T; };
    T.to = t => t > T.tt ? ramp(1, 1, t - T.tt) : T; T.hold = len => ramp(0, 0, len); T.jump = t => { T.tt = t; return T; };
    // يفرمل ويقف عند t، ويستنى، ويمشي تاني. back: بيرجع لورا سنة قبل ما يمسك
    T.stop = (t, dn, len, up, back = 0) => { T.to(t - dn / 2); ramp(1, 0, dn); const a = T.rt; if (back) { ramp(0, -back, .5); ramp(-back, -back, .55); ramp(-back, 0, .18); } T.hold(len); const b = T.rt; ramp(0, 1, up); return [a, b]; };
    T.crypt = p => { S.push({ a: T.rt, tt: ev.stop, c: p, len: p.end }); T.rt += p.end; T.tt = ev.back; }; return T;
  }
  const seg = (P, t) => { const S = P.S; let i = P._i || 0; if (i >= S.length || S[i].a > t) i = 0; while (i < S.length - 1 && t >= S[i + 1].a) i++; P._i = i; return S[i]; };
  // حالة القطر في وقت اللفّة t
  function at(P, t, o = {}) { const x = clamp(t, 0, P.dur), s = seg(P, x), q = clamp(x - s.a, 0, s.len); if (s.c) { TR.at(ev.stop + 1e-4, o); o.s = TR.STOP; o.leg = 0; o.v = 0; o.u = q; o.y = platAt(s.c, q); o.r = 1; } else { const r = s.r0 + (s.r1 - s.r0) * q / s.len; TR.at(s.tt + s.r0 * q + (s.r1 - s.r0) * q * q / 2 / s.len, o); o.v *= r; o.r = r; o.y = 0; o.u = -1; } o.t = x; return o; }
  // وقت اللفّة لما القطر يوصل للحظة دي على المسار (من بعد from)
  function when(P, tt, from = 0) { for (const s of P.S) { if (s.a + s.len < from || s.c || s.r0 < 0 || s.r1 < 0 || s.r0 + s.r1 <= 0) continue; const e = s.tt + (s.r0 + s.r1) / 2 * s.len; if (tt < s.tt - 1e-6 || tt > e) continue; const d = tt - s.tt; if (s.r0 === s.r1) return s.a + d / s.r0; const a = (s.r1 - s.r0) / 2 / s.len, q = Math.sqrt(Math.max(0, s.r0 * s.r0 + 4 * a * d)); return s.a + (q - s.r0) / 2 / a; } return P.dur; }

  /* ---- التأليف ---- */
  function make(g) {
    const n = g ? g.n | 0 : 0, h = g && g.h ? Object.values(g.h) : [], r = rng(g ? g.sd | 0 : 1), U = (a, b) => a + (b - a) * r(), P = { base: !g, n, S: null, acts: [], cue: [], lt: [], mains: [], tense: [], hush: [], passes: [], id: '', kind: '', dur: 0 };
    const lvl = P.lvl = clamp(.30 + n * .06, .3, 1), T = Tape(); P.S = T.S; const pickW = L => { let s = 0; for (const x of L) s += x[1]; let q = r() * s; for (const x of L) if ((q -= x[1]) <= 0) return x[0]; return L[L.length - 1][0]; };
    const side = () => (r() < .5 ? 1 : -1), cue = (t, k, o) => P.cue.push([t, k, o || {}]), light = (t, v, e = .35) => P.lt.push({ t, e, ...v }), act = (k, t, len, o = {}) => { const a = { k, t, len, side: side(), z: r(), ...o }; P.acts.push(a); return a; }, hush = (a, b) => P.hush.push([a, b]), tense = (a, b) => P.tense.push([a, b]);
    const scare = (k, t, len, o) => { const a = act(k, t, len, { ...o, big: 1 }); P.mains.push([t + (o && o.hit || 0), Math.min(len, 1.3)]); return a; };
    /* مين الخضّة الكبيرة المرة دي: مش بتاعة المرة اللي فاتت، ولا اللي قبلها لو أمكن */
    const lastK = h.map(x => String(x).split(':')), old = lastK.map(x => x[1]); let kind = 'none', main = '';
    if (g) {
      const sinceRare = lastK.findIndex(x => RARE.includes(x[1])), nr = sinceRare < 0 ? Math.min(n, h.length) : sinceRare; if (n >= 3 && nr >= 3 && r() < .10 + Math.max(0, nr - 3) * .06) { const L = RARE.filter(x => !old.includes(x) && (x !== 'again' || n >= 5)); if (L.length) { kind = 'hall'; main = L[r() * L.length | 0]; } }
      if (!main) { kind = pickW([['hall', 3.1], ['lift', n < 2 ? 0 : 1.1], ['tun', 1.2], ['chase', 1.2], ['late', n < 2 ? 0 : 1.1], ['quiet', n < 3 || lastK.slice(0, 5).some(x => x[0] === 'quiet') ? 0 : 1.5]].map(([k, w]) => [k, k !== 'hall' && lastK[0] && lastK[0][0] === k ? 0 : k !== 'hall' && lastK[1] && lastK[1][0] === k ? w * .3 : w])); }
      if (kind === 'hall' && !main) main = pickW(HALL.map(k => [k, old.indexOf(k) === 0 || old.indexOf(k) === 1 ? 0 : old.includes(k) ? .35 : 1]));
      if (kind === 'lift') main = pickW([['stair', 1], ['top', 1]].map(([k, w]) => [k, old.includes(k) ? .15 : w])); if (kind === 'tun') main = pickW([['wait', 1], ['through', .9]].map(([k, w]) => [k, old.includes(k) ? .15 : w])); if (kind === 'chase') main = 'chase'; if (kind === 'late') main = pickW([['lseat', 1], ['llens', 1], ['lside', .8]].map(([k, w]) => [k, old.includes(k) ? .15 : w])); if (kind === 'quiet') main = 'quiet';
    }
    P.kind = kind; P.main = main; P.id = kind + ':' + main;
    /* ---- دور كامل من المحطة للمحطة ---- */
    function pass(again) {
      const t0 = T.rt, M = {}, gl = again ? .12 : 1; T.jump(0); if (g) { light(t0, { w: gl, r: again ? .35 : .85, h: again ? .25 : 1, f: again ? .9 : .35 }, .8); }
      /* الطلوع */
      const stair = kind === 'lift' && main === 'stair' && !again, sLady = A.mark.lift0 + U(24, 36), tl = sA(sLady - 1.9); let glimpse = !stair && !again && g && n > 0 && r() < .20 + lvl * .12;
      if (stair) { const [a, b] = T.stop(tl, 1.0, U(3.6, 6.2), .8); act('stair', t0, 0, { s: sLady, hold: 1, a, b, end: b + 1.1 }); cue(a - .15, 'chainstop'); hush(a, b); tense(a, b); if (r() < .6) cue(a + U(1.2, 2), 'breath', { side: 1, v: .7 }); scare('lunge', b - .55, 1.05, { s: sLady }); cue(b - .55, 'sting', { h: 1 }); cue(b + .1, 'chaingo'); }
      else if (g && !again && r() < .16 + lvl * .24) { const back = r() < .45 ? .55 : 0, [a, b] = T.stop(sA(A.mark.lift0 + U(26, 42)), .8, U(1.8, 4.6), .8, back); cue(a - .1, 'chainstop'); if (back) cue(a + .1, 'slip'); hush(a + (back ? 1.2 : 0), b); tense(a, b); if (glimpse) { glimpse = 0; } else if (r() < .5) cue(U(a + .8, b - .3), pickW([['knockfar', 1], ['whisper', 1], ['breath', 1]]), { side: side(), v: .8 }); cue(b, 'chaingo'); }
      if (glimpse) act('stair', t0, 0, { s: sLady, end: 1e9 });
      /* فوق: الوقفة قبل النزلة مبقتش بنفس الطول */
      T.to(ev.hold); M.hold = T.rt; const top = kind === 'lift' && main === 'top' && !again, wait = !g ? 2.7 : top ? U(4.4, 6.4) : r() < .22 ? U(.15, .6) : r() < .3 ? U(4.5, 7.5) : U(1.2, 3.6); T.hold(wait); const D = T.rt; if (g) cue(M.hold - .3, 'creak', { r: .7 }); if (g && wait > 3) { hush(M.hold + 1.0, D - .1); const x = U(M.hold + 1.2, D - 1.2); if (top) { const s = side(); cue(M.hold + 1.2, 'breath', { side: s, v: 1 }); act('hand', M.hold + 1.9, D - M.hold - 1.9 - .5, { side: s }); cue(M.hold + 2.2, 'touch', { side: s }); scare(r() < .5 ? 'lens' : 'seat', D - .75, .95, { side: s, who: r() < .5 ? 'l' : 's', out: 1 }); cue(D - .75, 'sting', { h: 1 }); } else if (r() < .55) cue(x, 'breath', { side: side(), v: .9 }); else if (r() < .5) cue(x, 'fakedrop'); }
      T.jump(ev.drop); M.drop = D; cue(D, 'knock', { r: .5, v: .7 }); cue(D + .55, 'scream', { v: 1 });
      /* النفق */
      const tTun = tAt(ev.drop, ev.stop, o => o.s > A.mark.low + 12); const redOff = g && r() < .35;
      if (redOff) light(D + (tTun - ev.drop), { w: gl, r: .06, h: .8, f: .6 }, .3);
      if (kind === 'tun' && main === 'wait' && !again) {
        const s0 = U(A.mark.low + 6, A.mark.u0 - 10), [a, b] = T.stop(sA(s0), 2.0, 8.4 + lvl * 1.5 + U(0, 1.6), 2.6); cue(a - 1.3, 'brake'); cue(a, 'slam', { v: .35, r: 1.25 }); light(a + .5, { w: 0, r: 0, h: .55, f: .8 }, .12); cue(a + .5, 'power'); light(a + 1.7, { w: 0, r: 0, h: 0, f: 0 }, .05); cue(a + 1.7, 'click'); hush(a + 1.8, b); tense(a, b); angel(a + 2.4, b - .2, 'tun'); light(b + .15, { w: gl, r: .5, h: .8, f: .5 }, .5); cue(b - .05, 'launch', { v: .55, r: 1.25 });
      } else if (kind === 'tun' && main === 'through' && !again) { const s = U(A.mark.u0 + 8, A.mark.u1 - 3), t = sA(s - 1.7); T.to(t); const x = T.rt; light(x - 1.9, { w: 0, r: .04, h: 1, f: .15 }, .15); scare('track', x - 1.5, 2.3, { s, hit: 1.5 }); cue(x - .62, 'sting', { h: 1 }); cue(x, 'thump', { v: 1 }); light(x + .02, { w: 0, r: 0, h: 0, f: 0 }, .02); light(x + 1.1, { w: gl, r: .5, h: .9, f: .6 }, .4); }
      T.to(ev.stop); M.stop = T.rt;
      /* السرداب */
      const c = g ? crypt(M.stop, again) : { J: [1.7], cr: null, go: 4.15, land: 0, end: 7 }; { let y = 0; for (const j of c.J) if (j < c.go) y += NJ * (1 - Math.exp(-(c.go - j) * 14) * Math.cos((c.go - j) * 30)); if (c.cr) { const q = clamp((c.go - c.cr[0]) / c.cr[1], 0, 1); y += c.cr[2] * q * q * (3 - 2 * q); } c.land = c.go + Math.sqrt(2 * (H - y) / 9.8); c.end = Math.max(c.end || 0, c.land + (c.rest || 1.1)); } M.c = c; T.crypt(c); M.go = M.stop + c.go; M.land = M.stop + c.land; M.back = T.rt; const S0 = M.stop; for (const j of c.J) cue(S0 + j, 'jolt'); if (c.cr) cue(S0 + c.cr[0], 'lower', { len: c.cr[1] }); cue(M.go, 'fall'); cue(M.land, 'slam', { v: 1, r: .85, k: .3 }); if (g) light(M.back - .35, { w: 0, r: 1, h: 1, f: 0 }, .3); cue(M.back - .1, 'launch', { v: 1 }); cue(M.back + .8, 'scream', { v: .8 });
      if (kind === 'chase' && !again) { const x = M.land + (c.rest || 1.1) - 1.05; light(x, { w: 0, r: .9, h: 1, f: .2 }, .08); cue(x - .02, 'click'); scare('chase', x, M.back - x + 2.5, { hit: M.back - x - .1, who: r() < .5 ? 'l' : 's' }); cue(M.back - .12, 'sting', { h: 1 }); cue(M.back + .5, 'run'); }
      /* البرج، والرجوع */
      T.to(ev.spike); M.spike = T.rt; const sp = !g ? 1.5 : r() < .3 ? U(.35, .9) : r() < .35 ? U(2.6, 4.2) : U(1.0, 2.2); T.hold(sp); T.jump(ev.fwd); M.fwd = T.rt; cue(M.fwd + .5, 'scream', { v: .9, r: .97 }); if (sp > 2.5) { hush(M.spike + .4, M.fwd); if (r() < .6) cue(M.spike + U(.8, 1.6), 'whisper', { side: side(), v: 1 }); }
      if (g && !again && kind !== 'chase' && r() < .14 + lvl * .2) act('gate', M.fwd, 6, { minor: 1 }); 
      /* آخر الطريق: المكان اللي بتفتكر فيه إنها خلصت */
      if (kind === 'late' && !again) { const [a, b] = T.stop(sB(U(262, 269)), 2.2, U(4.6, 7.2), 1.8); cue(a - 1.4, 'brake'); cue(a, 'slam', { v: .25, r: 1.35 }); light(a + .3, { w: 0, r: 0, h: 1, f: 0, out: 1 }, .3); cue(a + .3, 'power'); hush(a + .5, b); tense(a, b); const m = U(a + 2.6, b - .9), s = side(); if (r() < .7) cue(m - U(1.2, 1.9), pickW([['breath', 1], ['whisper', 1], ['nail', 1]]), { side: s, v: 1 }); scare({ lseat: 'seat', llens: 'lens', lside: 'side' }[main], m, 1.15, { side: s, who: main === 'lside' ? 's' : r() < .6 ? 'l' : 's', out: 1 }); cue(m, 'sting', { h: 1 }); light(b - .1, { w: 0, r: 0, h: 1, f: 0, out: 0 }, .8); }
      else if (g && r() < .10 + lvl * .16) { const [a, b] = T.stop(sB(U(276, 280)), 1.2, U(1.8, 3.6), 1.2); cue(a - .5, 'brake'); hush(a, b); tense(a, b); cue(U(a + .5, b - .2), pickW([['whisper', 1], ['touch', 1], ['breath', 1]]), { side: side(), v: .9 }); }
      T.to(ev.end); M.end = T.rt; M.a = t0; P.passes.push(M); return M;
    }
    /* ---- السرداب من أول وجديد كل مرة ---- */
    function crypt(S0, again) {
      const c = { J: [], cr: null, go: 0, end: 0, rest: U(.9, 1.8) }, mn = again ? HALL[r() * HALL.length | 0] : kind === 'hall' ? main === 'again' ? (r() < .5 ? 'side' : 'rise') : main : ''; let u = U(.7, 1.5), dark = 0; const X = t => S0 + t, L = (v, e) => light(X(u), v, e), sd = side();
      light(S0 - .6, again || r() < .25 ? { w: .10, r: 0, h: .8, f: .8 } : { w: 1, r: .3, h: 1, f: .5 }, .5); cue(S0, 'slam', { v: .3, r: 1.3 });
      const go = { // حركات التوتر: كل واحدة بتزوّد الوقت
        lamps() { const st = U(.75, 1.2); for (let i = 0; i < 4; i++) { P.lt.push({ t: X(u), e: .06, lamp: i }); cue(X(u), 'lampoff', { i }); u += st * (1 - i * .10); } L({ w: 0, r: 0, h: .5, f: .7, all: 1 }, .1); u += U(.5, 1.1); L({ w: 0, r: 0, h: 0, f: 0 }, .05); cue(X(u), 'click'); dark = 1; },
        flick() { L({ w: 1, r: .3, h: .9, f: 1 }, .1); cue(X(u), 'buzz'); u += U(1.2, 2.2); L({ w: 0, r: 0, h: 0, f: 0 }, .06); cue(X(u), 'power'); dark = 1; u += .4; },
        steps() { off(); const k = 5 + (r() * 4 | 0); for (let i = 0; i < k; i++) { cue(X(u), 'step', { side: sd * (1 - i / k * .4), v: .25 + .75 * i / (k - 1) }); u += U(.50, .66); } u += U(.6, 1.4); if (r() < .7) { cue(X(u), 'breath', { side: sd, v: 1 }); u += 1.1; } },
        nails() { off(.35); cue(X(u), 'nail', { side: sd, v: .7 }); cue(X(u + .75), 'nail', { side: sd * .5, v: 1 }); act('sway', X(u), 1.6); u += U(1.9, 2.6); },
        knock() { off(.2); const k = r() < .5 ? 3 : 4; for (let i = 0; i < k; i++) { cue(X(u), 'bang', { v: .35 + .65 * i / (k - 1), k: .03 + .05 * i / (k - 1) }); u += U(.62, .85); } u += U(.4, 1.3); },
        eyes() { off(); act('eyes', X(u), 0, { end: X(u + 3.3), m: Math.round(3 + lvl * 9 + r() * 3) }); if (r() < .6) cue(X(u + .8), 'growl', { v: .7 }); u += U(3.4, 4.2); },
        still() { off(); const a = X(u); u += U(2.2, 3.4 + lvl * 1.8); hush(a, X(u)); },
        whisper() { off(.3); cue(X(u), 'whisper', { side: sd, v: 1 }); u += U(1.6, 2.4); },
        hand() { off(.12); act('hand', X(u + .5), 1.9, { side: sd }); cue(X(u + .75), 'touch', { side: sd }); u += U(2.6, 3.2); },
        stand() { L({ w: .5, r: .15, h: .8, f: .7 }, .1); act('far', X(u), 1.25); u += 1.25; L({ w: 0, r: 0, h: 0, f: 0 }, .04); cue(X(u), 'power'); dark = 1; u += U(.8, 1.6); },
        jolt() { c.J.push(u); u += U(.8, 1.6); },
        lower() { if (c.cr) return; off(.25); c.cr = [u, U(2.4, 3.6), U(1.2, 2.2)]; u += c.cr[1] + U(.2, .8); },
        fake() { off(); u += U(.7, 1.6); L({ w: .9, r: .3, h: 1, f: 0 }, .05); cue(X(u), 'bang', { v: 1, k: .14 }); P.tense.push([X(u), X(u + .5)]); u += U(.9, 1.7); L({ w: 0, r: 0, h: 0, f: 0 }, .06); cue(X(u), 'click'); dark = 1; }
      }; const off = (h0 = 0) => { if (!dark || h0) { L({ w: 0, r: 0, h: h0, f: h0 ? .5 : 0 }, .08); if (!dark) cue(X(u), 'power'); dark = 1; } };
      if (!g) return c;
      const cnt = mn ? 1 + (r() < .35 + lvl * .5 ? 1 : 0) + (lvl > .6 && r() < .4 ? 1 : 0) : kind === 'quiet' ? 3 + (r() < lvl ? 1 : 0) : r() < .5 ? 1 : 2, W = [['lamps', 1.3], ['flick', 1], ['steps', 1.2], ['nails', .9], ['knock', 1], ['eyes', 1], ['still', 1], ['whisper', .8], ['hand', mn === 'seat' ? 0 : .9], ['stand', mn === 'angel' ? 0 : .7], ['jolt', 1.1], ['lower', .8]], used = [];
      if (r() < .5) { c.J.push(u); u += U(.6, 1.2); used.push('jolt'); }
      for (let i = 0; i < cnt; i++) { const k = pickW(W.map(([a, w]) => [a, used.includes(a) || ((a === 'lamps' || a === 'flick' || a === 'stand') && dark) ? 0 : w])); used.push(k); go[k](); }
      if ((mn && r() < .2 + lvl * .25) || (kind === 'quiet' && r() < .7)) go.fake();
      tense(S0, X(u)); let fr = 'snap';
      if (mn) {
        off(); const gap = r() < .3 ? U(.25, .5) : U(.9, 2.2 + lvl); hush(X(u), X(u + gap)); u += gap; const o = { side: sd }, hit = (k, len, q) => { scare(k, X(u), len, { ...o, ...q }); cue(X(u), 'sting', { h: k === 'seat' || k === 'lens' || k === 'hang' ? 1 : 0 }); };
        if (mn === 'angel') { const a = u; u += 6.4 + lvl * 1.4 + U(0, 1.2); angel(X(a), X(u), 'hall'); }
        else if (mn === 'hands') { L({ w: 0, r: .45, h: .10, f: 0, face: .5 }, .25); act('hands', X(u), 0, { end: X(u + 60), big: 1 }); cue(X(u + .2), 'nail', { side: sd, v: .8 }); cue(X(u + .9), 'nail', { side: -sd, v: .9 }); u += U(1.5, 2.1); P.mains.push([X(u - .1), 1.2]); cue(X(u - .1), 'sting', {}); cue(X(u), 'bang', { v: 1, k: .2 }); u += .55; fr = 'now'; }
        else if (mn === 'seat') { L({ w: .32, r: .12, h: .5, f: 0 }, .3); act('sit', X(u), 0, { end: X(u + 1.7), side: sd, who: 'l' }); const q = U(1.5, 1.9); u += q; P.acts[P.acts.length - 1].end = X(u); hit('seat', 1.05, { who: 'l' }); u += 1.05; }
        else if (mn === 'swap') { L({ w: .30, r: .22, h: .35, f: 0 }, .4); act('swap', X(u), 0, { end: X(u + 4.9), hit: X(u + 3.9) }); cue(X(u + 1.7), 'breath', { side: 0, v: .9 }); u += 3.9; P.mains.push([X(u), 1.2]); cue(X(u), 'sting', { h: 1 }); u += 1.0; }
        else if (mn === 'crowd') { act('eyes', X(u), 0, { end: X(u + 5.6), m: 26, slow: 1 }); cue(X(u + 1.2), 'whisper', { side: sd, v: .8 }); cue(X(u + 3), 'whisper', { side: -sd, v: 1 }); hush(X(u + 5.4), X(u + 7.2)); u += 7.2; L({ w: .55, r: .25, h: .9, f: 0 }, .06); act('crowd', X(u), 0, { end: X(u + 2.7), jump: X(u + 1.5) }); cue(X(u), 'boom'); u += 1.5; hit('rise', 1.15, {}); u += 1.15; }
        else { hit(mn, mn === 'lens' ? .85 : 1.1, { who: mn === 'lens' || mn === 'hang' ? (r() < .6 ? 'l' : 's') : 's' }); u += mn === 'lens' ? .85 : 1.1; }
        if (fr !== 'now') { L({ w: 0, r: 0, h: 0, f: 0 }, .05); u += r() < .35 ? .02 : U(.25, 1.5); }
      } else { u += U(.2, 1.4); if (kind === 'quiet') { hush(X(u), X(u + 2.6)); u += U(1.6, 2.6); } }
      c.go = u; if (kind === 'chase') c.rest = 2.3; return c;
    }
    /* واقف بعيد، وكل ما النور يقطع بيقرّب */
    function angel(a, b, where) { const k = 3, L = [], n0 = (b - a - 1.4) / k; let t = a; for (let i = 0; i < k; i++) { const on = Math.max(.75, n0 * (.62 - i * .08)); L.push([t, t + on]); light(t, { w: where === 'hall' ? .3 : 0, r: where === 'hall' ? .1 : .12, h: 1, f: 0 }, .05); cue(t, 'click'); light(t + on, { w: 0, r: 0, h: 0, f: 0 }, .04); cue(t + on, 'click'); t += n0; } act('angel', a, b - a, { L, where }); hush(a, b - .9); if (r() < .7) cue(t - n0 * .2, 'breath', { side: side(), v: 1 }); scare('lens', b - .95, .95, { who: 'l' }); cue(b - .95, 'sting', { h: 1 }); light(b, { w: 0, r: 0, h: 0, f: 0 }, .05); }

    pass(0);
    if (main === 'again') { const a = T.rt; T.hold(3.4); P.passes[0].fake = a; light(a + 1.4, { w: 0, r: .2, h: .2, f: .8, out: 1 }, .25); cue(a + 1.4, 'power'); hush(a + 1.5, a + 3.4); cue(a + 2.3, 'whisper', { side: side(), v: 1 }); cue(a + 3.3, 'slam', { v: .5, r: 1.2 }); tense(a + 1.4, a + 8); P.redo = a + 3.4; pass(1); light(P.passes[1].end - 6, { w: 1, r: .8, h: 1, f: 0, out: 0 }, 2); }
    P.dur = T.rt; if (g && !P.base) { P.pic = kind === 'quiet' || r() < .30 ? (r() < .6 ? 'l' : 's') : ''; if (kind === 'quiet' || r() < .25) cue(P.dur - .7, 'whisper', { side: side(), v: 1 }); }
    P.cue.sort((a, b) => a[0] - b[0]); P.lt.sort((a, b) => a.t - b.t); P.mains.sort((a, b) => a[0] - b[0]); return P;
  }

  const cache = new Map(), get = g => { if (!g || !g.sd) return base; const k = g.sd + '.' + g.n; let p = cache.get(k); if (!p) { p = make(g); cache.set(k, p); if (cache.size > 6) cache.delete(cache.keys().next().value); } return p; };
  return { base, get, at, when, tt: { sA, sB },
    // اللفّة الجاية: عدّاد البيت، وبذرة جديدة، وآخر 7 خضّات عشان متتكررش
    next(c, sd = 1 + Math.random() * 2e9 | 0) { const p = c && c.sd ? get(c) : null, h = c && c.h ? Object.values(c.h) : []; return { sd, n: (c && c.n | 0) + 1, h: (p ? [p.id, ...h] : h).slice(0, 7) }; } };
}
