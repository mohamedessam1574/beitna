// 👚 تطبيق الغسيل بجد (نسخة 213): الهدمة مفرودة على الترابيزة، وبتمسك طرفها وتتنيه على التاني، واللي بتتنيه معووج بيفضل معووج. وفي الآخر بيترصّوا فوق بعض.
import * as THREE from 'three';
import { V, cl, sm, std, enc1, dec1, hold } from './chorelib.js?v=250';
import { WEAR, TABLE, clothMap, basket } from './cloth.js?v=250';

const S = .76, N = 20, TOP = TABLE.y + .002, CX = -.10, SX = .30, LAY = .0036;
// a: محور التنية، at: مكانها (نسبة من نص المقاس)، d: الناحية اللي بتتقلب
const PLAN = { shirt: [['x', -.52, -1], ['x', .52, 1], ['z', .04, 1]], white: [['x', -.52, -1], ['x', .52, 1], ['z', .04, 1]], jeans: [['x', 0, -1], ['z', .02, 1]], towel: [['x', 0, -1], ['z', .02, 1]] };
const LST = WEAR.map(w => w.k);
export function initFold(ctx) {
  const { world, sfx } = ctx, item = () => world.items.ftable, obj = () => item() && item().obj, at = () => ({ x: item().x, z: item().z });
  let G = null, bk, B = null, who = null, dn = null, M = { sess: null, clip: 'idle' }, st = null; const ms = {}, _a = V(), _b = V();
  function sheet(k) {
    const D = WEAR.find(w => w.k === k), g = new THREE.PlaneGeometry(1, 1, N, N).rotateX(-Math.PI / 2), m = new THREE.Mesh(g, std('#ffffff', .95, 0, { map: clothMap(k), alphaTest: .5, side: THREE.DoubleSide })), W = D.w * S / 2, H = D.h * S / 2, p = g.attributes.position, u = g.attributes.uv; const base = []; for (let i = 0; i < p.count; i++) base.push([(u.getX(i) * 2 - 1) * W, ((1 - u.getY(i)) * 2 - 1) * H, Math.sin(u.getX(i) * 17 + u.getY(i) * 5) * .0011 + Math.sin(u.getY(i) * 13) * .0009]);
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.mv = m.userData.noBatch = 1; m.userData.s = { base, W, H }; return m;
  }
  // F: قائمة [زاوية التنية، اعوجاجها] بالترتيب
  function shape(m, k, F, wave = 0) {
    const { base, W, H } = m.userData.s, P = PLAN[k], p = m.geometry.attributes.position; for (let i = 0; i < base.length; i++) {
      let [x, z, w] = base[i], y = .002 + w + (wave ? Math.sin(z * 14 + x * 9 + wave * 5) * .05 * wave : 0), n = 1;
      for (let j = 0; j < P.length; j++) {
        const f = F[j]; if (!f || f[0] <= 0) break; const [ax, q, d] = P[j], c0 = ax === 'x' ? q * W : q * H, s = Math.sin(f[1]), c = Math.cos(f[1]); let u = ax === 'x' ? x - c0 : z - c0, v = ax === 'x' ? z : x; let U = u * c + v * s, Q = -u * s + v * c; const h0 = n * LAY * .5 + .002, e = U * d;
        if (e > 0) { const a = f[0], Y = y - h0, r = .5 + .5 * Math.cos(a); U = d * (e * Math.cos(a) - Y * Math.sin(a) + e * Math.sin(a) * .15 * r); y = h0 + e * Math.sin(a) + Y * Math.cos(a) + (a > 3 ? LAY * .6 : 0); } u = U * c - Q * s; v = U * s + Q * c; if (ax === 'x') { x = u + c0; z = v; } else { z = u + c0; x = v; } if (f[0] > 3) n *= 2; else break;
      } p.setXYZ(i, x, Math.max(.0015, y), z);
    } p.needsUpdate = true; m.geometry.computeVertexNormals();
  }
  function build() { if (G) return true; const o = obj(); if (!o) return false; G = new THREE.Group(); G.userData.mv = G.userData.noBatch = 1; o.add(G); LST.forEach(k => { ms[k] = sheet(k); ms[k].visible = false; G.add(ms[k]); }); bk = basket(1); bk.visible = false; G.add(bk); ctx.prep && ctx.prep(G); return true; }
  const full = (k, sk) => PLAN[k].map((_, j) => [Math.PI, sk[j] || 0]), pile = i => _a.set(SX, TOP + i * .0215, -.02);
  // نص الهدمة بعد التطبيق (كل هدمة بتتطبّق ناحية)، عشان المرصوص يبقى فوق بعضه بالظبط
  const mid = m => { const g = m.geometry; g.computeBoundingBox(); const b = g.boundingBox; return { x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, w: (b.max.x - b.min.x) / 2, d: (b.max.z - b.min.z) / 2 }; }, stack = (m, i, a) => { const c = mid(m), k = Math.cos(a), n = Math.sin(a); return pile(i).add(_b.set(-c.x * k - c.z * n, 0, c.x * n - c.z * k)); };
  // اللي متطبّق ومتساب على الترابيزة، والسبت لو لسه فيه
  function rest() { if (B || !build()) return; const n = st ? (st.d ? 4 : st.n || 0) : 0, sk = (st && st.k) || []; LST.forEach((k, i) => { const m = ms[k]; m.visible = !!st && i < n; if (m.visible) { shape(m, k, full(k, (sk[i] || '').split(',').map(Number))); const a = turn(k, sk[i]); m.position.copy(stack(m, i, a)); m.rotation.set(0, a, 0); } }); bk.visible = !!st && !st.d; bk.position.set(-.18, TOP, .0); bk.userData.lump.forEach((m, i) => { m.visible = i >= n; }); }
  const turn = (k, s) => (PLAN[k].length === 2 ? 0 : 0) + (String(s || '').split(',').reduce((a, b) => a + (+b || 0), 0)) * .35;
  function shared(k, v) { if (k !== 'fold') return; st = v && v.t && ctx.now() - v.t < 36e5 * (v.d ? 5 : 48) ? v : null; rest(); }

  function begin(n, sk) { B = { n, j: 0, ph: 'in', t: 0, F: [], pr: 0, sk: 0, c: 0, all: sk.slice(0, n), err: 0, cnt: 0 }; LST.forEach((k, i) => { const m = ms[k]; m.visible = i < n; if (i < n) { shape(m, k, full(k, (sk[i] || '').split(',').map(Number))); const a = turn(k, sk[i]); m.position.copy(stack(m, i, a)); m.rotation.set(0, a, 0); } }); bk.visible = true; bk.position.set(-.50, 0, .34); bk.userData.lump.forEach((m, i) => { m.visible = i > n; }); }
  const hit = p => { const t = (TOP + .01 - p.o.y) / p.d.y; return _b.copy(p.d).multiplyScalar(t).add(p.o); }, key = () => LST[Math.min(B.n, 3)], step = () => PLAN[key()][B.j];
  // عرض الطرف اللي بيتقلب، ونقطة نص حرفه
  const flap = () => { const [ax, q, d] = step(), s = ms[key()].userData.s, R = ax === 'x' ? s.W : s.H; return { ax, d, c: q * R, w: R - q * d * R }; };
  function down(p) {
    if (!B || B.ph !== 'go') return; const q = hit(p), f = flap(), u = (f.ax === 'x' ? q.x - CX : q.z) - f.c; dn = p; B.dq = q.clone(); if (u * f.d > -.02 && Math.abs(q.x - CX) < .36 && Math.abs(q.z) < .42) { B.c = 1; B.pr = 0; B.g0 = f.ax === 'x' ? q.z : q.x - CX; sfx('cloth', { at: at(), vol: .45 }); M.sess.sent(1); }
  }
  function move(p) { if (!B || !dn || !B.c) return; const q = hit(p), f = flap(), al = f.ax === 'x' ? q.x - B.dq.x : q.z - B.dq.z, pe = f.ax === 'x' ? q.z - B.dq.z : q.x - B.dq.x; B.pr = cl(-al * f.d / (f.w * 1.75), 0, 1); B.sk = cl(pe / Math.max(.08, Math.abs(al)) * .35 * (f.ax === 'x' ? -1 : 1) * -f.d, -.22, .22) * sm(B.pr * 2); if (Math.abs(B.sk) < .035) B.sk *= .3; M.sess.sent(); if (B.pr >= .98) lay(); }
  function up(p, tap) { if (!B || !dn) return; dn = null; if (!B.c) return; if (tap || B.pr > .45) lay(); else { B.c = 0; B.ph = 'back'; B.t = 0; M.sess.sent(1); } }
  function lay() { dn = null; B.c = 0; B.ph = 'lay'; B.t = 0; B.err += Math.max(0, Math.abs(B.sk) - .03); B.cnt++; sfx('blanket', { at: at(), vol: .4, rate: 1.15 }); M.sess.buzz(9); M.sess.sent(1); }
  function tick(dt, mine) {
    if (!B) return; B.t += dt; const i = B.n, k = key(), m = ms[k]; if (B.ph === 'end') return;
    if (B.ph === 'in') { const e = sm(B.t / .5); m.visible = true; m.rotation.set(0, 0, 0); shape(m, k, [], (1 - e) * .9); m.position.lerpVectors(_b.set(-.50, .40, .34), _a.set(CX, TOP, 0), e); m.position.y += Math.sin(e * 3.14) * .22; m.scale.set(.35 + .65 * e, 1, .35 + .65 * e); if (mine && B.t > .55) { B.ph = 'go'; B.t = 0; B.F = []; B.j = 0; B.pr = B.sk = 0; M.sess.sent(1); } return; }
    m.scale.set(1, 1, 1);
    if (B.ph === 'back') { B.pr = Math.max(0, B.pr - dt * 4); if (B.pr <= 0) { B.ph = 'go'; B.sk = 0; } }
    if (B.ph === 'lay') { B.pr = Math.min(1, B.pr + dt * 4.2); if (B.pr >= 1 && B.t > .12) { B.F[B.j] = [Math.PI, B.sk]; B.j++; B.pr = 0; B.last = B.sk; B.sk = 0; B.ph = B.j >= PLAN[k].length ? 'put' : 'go'; B.t = 0; if (mine) M.sess.sent(1); } }
    if (B.ph === 'put') { const e = sm((B.t - .1) / .45), s = B.F.map(f => (+f[1]).toFixed(2)).join(); shape(m, k, B.F); const q = stack(m, i, turn(k, s)); m.position.lerpVectors(_b.set(CX, TOP, 0), q, e); m.position.y += Math.sin(e * 3.14) * .09; m.rotation.y = turn(k, s) * e; if (B.t > .58) { B.all[i] = s; sfx('cloth2', { at: at(), vol: .5 }); if (mine) { B.n++; B.F = []; B.j = 0; if (B.n > 3) { B.ph = 'end'; finish(); } else B.ph = 'in'; B.t = 0; M.sess.sent(1); } } }
    else { const F = B.F.slice(0, B.j); const v = mine ? B.pr : (B.vp = (B.vp || 0) + (B.pr - (B.vp || 0)) * Math.min(1, dt * 10)); F[B.j] = [v * Math.PI, B.sk]; shape(m, k, F); m.position.set(CX, TOP, 0); }
    bk.userData.lump.forEach((l, q) => { l.visible = q > B.n; });
  }
  function finish() { const e = B.err / Math.max(1, B.cnt), stars = e < .035 ? 3 : e < .09 ? 2 : 1; ctx.setShared('fold', { t: ctx.now(), d: 1, k: B.all }); setTimeout(() => M.sess && B && M.sess.done({ stars, head: ['', 'اتطبّق كده وكده 😅', 'متطبّق 👍', 'متطبّق بالمسطرة ✨'][stars], text: stars === 3 ? 'مرصوصين فوق بعض بالظبط' : 'شد الطرف في خط مستقيم عشان ميتعوجش' }), 700); }
  function pose(c, F, dt, mine) {
    if (!B || !G) return; const { f, D: Q, pole } = F, L = (x, y, z) => G.localToWorld(V(x, y, z)), T = [], m = ms[key()], flat = (s, x, z, y = 0) => T.push([s, L(x, TOP + .012 + y, z), Q(s === 'L' ? .3 : -.3, 1, -.05), V(0, -1, 0), pole(s, -.1), .06]);
    if (B.ph === 'in') { const e = sm(B.t / .5), p = m.position; for (const s of ['L', 'R']) { const q = s === 'L' ? -1 : 1, k = s === 'L' ? 1 : e * e; T.push([s, L((p.x + q * .15 * m.scale.x) * k + (1 - k) * .24, (p.y + .03) * k + (1 - k) * (TOP + .05), (p.z + .16) * k + (1 - k) * .2), Q(-.3 * q, .8, -.2), V(0, -1, 0), pole(s), .6]); } }
    else if (B.ph === 'put') { const p = m.position, b = mid(m), a = m.rotation.y, mx = p.x + b.x * Math.cos(a) + b.z * Math.sin(a), mz = p.z - b.x * Math.sin(a) + b.z * Math.cos(a); for (const s of ['L', 'R']) { const q = s === 'L' ? -1 : 1; T.push([s, L(mx + q * (b.w + .02), p.y + .018, mz + .03), Q(-.35 * q, .9, -.05), Q(-q, -.2, 0), pole(s, -.1), .2]); } }
    else if (B.ph === 'end') { flat('L', -.25, .2); flat('R', .28, .04, .085); }
    else {
      const w = flap(), pr = B.vp !== undefined && !mine ? B.vp : B.pr, a = pr * Math.PI, e = w.w * .92, u = w.c + w.d * e * Math.cos(a), y = Math.max(.0, e * Math.sin(a)), hold1 = B.c || B.ph === 'lay' || B.ph === 'back';
      if (w.ax === 'x') { const s = w.d < 0 ? 'L' : 'R', o = s === 'L' ? 'R' : 'L', q = w.d; if (hold1) T.push([s, L(CX + u, TOP + y + .012, .05), Q(-q * .75, .6, -.3 + pr * .5), Q(q * (pr > .5 ? .4 : -.4), -1, 0), pole(s, .1), .62]); else flat(s, CX + w.d * w.w * .85 + w.c, .14); const k = sm((pr - .15) / .3), hx = (w.c * .15 - w.d * .06) * (1 - k) + (w.c - w.d * (w.w + .06)) * k; B.ox = B.ox === undefined ? hx : B.ox + (hx - B.ox) * Math.min(1, dt * 14); flat(o, CX + B.ox, .17); }   // بتبعد قبل ما القماش ينزل عليها
      else { if (hold1) for (const s of ['L', 'R']) { const q = s === 'L' ? -1 : 1; T.push([s, L(CX + q * .085, TOP + y + .012, u), Q(-q * .2, 1, .2 - pr * .7), V(0, -1, .1), pole(s, .1), .6]); } else { flat('L', CX - .11, .17); flat('R', CX + .11, .17); } }
    }
    hold(c, f, T, .22, dt, mine && L(CX * .5, 1.24, .54));
  }
  const PH = ['in', 'go', 'back', 'lay', 'put', 'end'], es = x => enc1(x * 2 + .5), ds = c => (dec1(c) - .5) / 2;
  const enc = () => `${B.n}${B.j}${PH.indexOf(B.ph)}${B.c}${enc1(B.pr)}${es(B.sk)}${B.F.slice(0, B.j).map(f => es(f[1])).join('')}|${B.all.join(';')}`;
  return Object.assign(M, {
    enc, obj: () => G || (build(), G), down, move, up, tick, pose, warm: build, shared,
    cam: () => ({ t: V(B && (B.ph === 'put' || B.ph === 'end') ? .06 : -.03, TOP, B && B.ph === 'end' ? .1 : .02), d: .82, p: 1.0, w: .315, h: .30 }), first: () => `${st && !st.d ? st.n || 0 : 0}00000|${((st && st.k) || []).join(';')}`,
    ready: () => !!(st && !st.d), open(c) { if (!build()) return false; who = c; begin(st && !st.d ? Math.min(3, st.n || 0) : 0, (st && st.k) || []); return true; },
    follow(c, s) { who = c; if (!build()) return; const [a, k] = s.split('|'), n = +a[0], all = k ? k.split(';') : []; if (!B) begin(Math.min(3, n), all); if (n !== B.n) { B.n = n; B.F = []; B.vp = 0; if (n < 4) begin(n, all); else { B.ph = 'end'; } } B.all = all; const j = +a[1], ph = PH[+a[2]]; if (j !== B.j) { B.j = j; B.vp = 0; } B.F = [...a.slice(6)].map(q => [Math.PI, ds(q)]); if (ph !== B.ph) { B.ph = ph; B.t = 0; } B.c = +a[3]; B.pr = dec1(a[4]); B.sk = ds(a[5]); },
    close(r) { if (r && B && B.ph !== 'end') ctx.setShared('fold', { t: ctx.now(), n: B.n, k: B.all.slice(0, B.n) }); B = null; who = null; dn = null; M.sess = null; LST.forEach(k => { ms[k].scale.set(1, 1, 1); ms[k].rotation.set(0, 0, 0); }); rest(); },
    title: () => !B ? '' : B.n > 3 ? '✨ خلصت' : `👚 ${WEAR[B.n].n} ${B.n + 1} من 4`, prog: () => !B ? 0 : (B.n + (B.j + B.pr) / 3) / 4,
    hint: () => { if (!B || !['go', 'back'].includes(B.ph)) return ''; const f = flap(); return f.ax === 'z' ? 'امسك طرفها اللي ناحيتك واتنيه لقدام' : f.d < 0 ? 'امسك الطرف الشمال واتنيه لليمين' : 'امسك الطرف اليمين واتنيه للشمال'; },
    _t: { get B() { return B; }, lay, flap },
  });
}
