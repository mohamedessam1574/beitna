// 🏚️ البيت بيتغيّر وإنتو مش باصين: باب قفلته تلاقيه مفتوح، كرسي اتلف، ومانيكان مش في مكانه. من غير صوت ولا خضّة، عشان تفضل مش متأكد.
// صاحب الليلة بيختار لما محدش فيكم شايف المكان، وبيكتب في night/s/mv، والجهازين بيحطوا الحاجة في نفس المكان.
const PI = Math.PI, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rn = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];

export function makeHouse(N) {
  const { ctx, map, prop } = N, I = map.I, G = map.grid, S = () => N.S || {}, L = {}, me = ctx.me();
  // كل حاجة بتتحرك: مجموعتها، ومكانها الأصلي في الدنيا، وأماكنها التانية
  const add = (k, o, par, foot, slots, wing) => { if (!o) return; const c = Math.cos(par.ry), s = Math.sin(par.ry), x = par.x + o.position.x * c + o.position.z * s, z = par.z - o.position.x * s + o.position.z * c; const e = { k, o, par, foot, y0: o.position.y, ry0: par.ry + o.rotation.y, lp: o.position.clone(), lr: o.rotation.y, home: { x, z }, cur: 0, wing, slots: [null, ...slots.filter(q => q[3] === 'raw' || (G.freeAt(q[0], q[1]) && map.room(q[0], q[1]) !== 'out'))], bl: null }; L[k] = e; };
  const W0 = { x: 0, z: 0, ry: 0 }, f = map.doors.front, tb = I.table;
  if (tb) { const c = tb.obj.children.filter(o => o.type === 'Group'); const near = (x, z) => c.find(o => Math.hypot(o.position.x - x, o.position.z - z) < .05);
    const face = (x, z, tx, tz) => [x, z, Math.atan2(tx - x, tz - z)];
    add('c1', near(.4, -.72), tb, .42, [face(-4.95, 4.75, f.x, 6), face(-1.1, 2.0, -3.4, 2.0), face(-5.0, -1.15, -4.5, -4.8), face(1.2, 1.0, 1, 0)]);
    add('c3', near(.4, .72), tb, .42, [face(5.9, 5.0, 7.9, 6), face(-2.2, -3.1, -7.6, -2.4), face(-6.7, 2.1, -7.6, 2.1), face(2.1, 5.2, 0, 5.2)]); }
  if (prop.hchair) add('hc', prop.hchair, W0, .4, [[5.5, -4.6, 0], [5.0, -.75, 0], [4.15, -3.55, -PI / 2]].map(q => [...q]), 1);
  (prop.forms || []).forEach((o, i) => add('f' + i, o, W0, .4, [[[5.0, -4.9, .5], [-6.9, 5.3, 2.3]], [[7.4, -1.2, -2.2], [5.95, .55, PI + .3]], [[5.95, -5.2, -.4], [-1.9, -5.2, -.6]]][i].map(q => [...q]), 1));
  const at = e => e.cur ? { x: e.slots[e.cur][0], z: e.slots[e.cur][1] } : e.home;
  function place(k, i) {
    const e = L[k], q = e && e.slots[i]; if (!e || (i && !q)) return; if (e.bl) { G.unblockRect(...e.bl); e.bl = null; } e.cur = i; if (!i) { e.o.position.copy(e.lp); e.o.rotation.y = e.lr; return; }
    const c = Math.cos(e.par.ry), s = Math.sin(e.par.ry), dx = q[0] - e.par.x, dz = q[1] - e.par.z; e.o.position.x = dx * c - dz * s; e.o.position.z = dx * s + dz * c; e.o.rotation.y = q[2] - e.par.ry; e.bl = [q[0], q[1], e.foot, e.foot, 0, .02]; G.blockRect(...e.bl);
  }
  function sync(quick) { const m = S().mv || {}; for (const k in L) { const i = m[k] || 0; if (L[k].cur !== i) place(k, i); } }
  // حد شايف المكان ده دلوقتي؟ (بهامش كبير)
  const seen = (P, x, z, a = 1.25, r = 1.7) => P.some(p => Math.hypot(p.x - x, p.z - z) < r || (map.clear(p.x, p.z, x, z) && Math.abs(wrap(Math.atan2(x - p.x, z - p.z) - p.yw)) < a));
  let T = rn(26, 40), dT = rn(24, 46), used = {};
  function host(dt) {
    const s = S(), P = N.players(); if (!s.dark || s.end || !P.length || N.lady.W.m === 'chase') return; if ((T -= dt) <= 0) {
      T = rn(20, 44); const c = []; for (const k in L) { const e = L[k]; if (e.wing && !N.wingOpen()) continue; if ((s.ch === 3 && k[0] === 'c') || (k === 'c1' && s.ch === 3)) continue; const a = at(e); if (seen(P, a.x, a.z)) continue; e.slots.forEach((q, i) => { if (i === e.cur) return; const b = i ? { x: q[0], z: q[1] } : e.home; if (seen(P, b.x, b.z) || (i && !G.freeAt(b.x, b.z)) || (!N.wingOpen() && b.z < 0 && b.x > 3)) return; if (Object.values(L).some(o => o !== e && Math.hypot(at(o).x - b.x, at(o).z - b.z) < .8)) return; c.push({ k, i, w: (i ? 1 : .25) / (1 + (used[k] || 0)) }); }); }
      if (c.length) { let w = Math.random() * c.reduce((a, q) => a + q.w, 0), o = c[0]; for (const q of c) if ((w -= q.w) <= 0) { o = q; break; } used[o.k] = (used[o.k] || 0) + 1; F.last = o; N.set('mv/' + o.k, o.i || null); } else T = 6;
    }
    if ((dT -= dt) <= 0) {   // باب من غير صوت: اللي إنت قفلته يتفتح، واللي سايبه مفتوح يتقفل
      dT = rn(22, 55); const D = Object.values(map.doors).filter(d => !d.hard && !d.lock && d.id !== 'front' && !(s.lk && s.lk[d.id]) && (N.wingOpen() || !['baby', 'sew', 'hus'].includes(d.id)) && (d.a === 0 || d.a === 1) && !seen(P, d.x, d.z, 1.2, 2.3)), mine = D.filter(d => s.dr && s.dr[d.id] && s.dr[d.id].h), d = pick(mine.length && Math.random() < .75 ? mine : D);
      if (d) { F.lastD = d.id; N.door(d.id, d.want ? 0 : 1, { side: Math.random() < .5 ? 1 : -1, quiet: 1, sp: 9 }); } else dT = 5;
    }
  }
  const F = {
    sync, tick(dt) { if (N.host()) host(dt); }, dispose() { for (const k in L) if (L[k].cur) place(k, 0); }, dbg: { L, place, seen, go(a, b) { T = a ?? T; dT = b ?? dT; } },
  };
  return F;
}
