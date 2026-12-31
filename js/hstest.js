// تجربة الاستغماية (نسخة 258): بتشتغل بس مع ?local&hstest، ومع الكمبيوتر
const wait = ms => new Promise(r => setTimeout(r, ms));
export async function run({ fun, me: M, world, net, $ }) {
  const out = window.__hst = [], D = () => fun.hs.dbg(), ok = (c, n, ...x) => { out.push((c ? '✓ ' : '✗ ') + n + (x.length ? ' ' + x.join(' ') : '')); console.log(out[out.length - 1]); }, until = async (f, ms) => { const t = performance.now(); while (performance.now() - t < ms) { if (f()) return true; await wait(100); } return false; };
  const put = (x, z, y = 0) => { const m = M(); m.path = []; m.mode = 'idle'; m.place(x, z, y); }, hide = s => { const d = D(), b = d.bot, g = d.gateOf(s, b.pos); d.AI.picking = 0; d.AI.to = null; d.AI.moved = 9; d.AI.fear = -999; b.path = []; b.place(g[0], g[1], 0); d.botIn({ p: g, s }); };
  const start = async () => { if (D().hs) fun.hs.onHs(null); fun.hs.startBot(); await until(() => D().hs && D().hs.phase === 'seek', 40000); };
  for (const kind of ['ward', 'shower', 'table', 'bed']) {
    await start(); const s = D().spots().find(q => q.kind === kind); if (!s) { ok(false, kind + ' missing'); continue; } hide(s); await wait(1500); const g = D().gateOf(s, M().pos); put(g[0], g[1]); await wait(400);
    ok(D().hs.phase === 'seek' && !D().inReach(), kind + ': closed, so nothing to grab'); D().openSpot(s); ok(await until(() => D().inReach(), 8000), kind + ': open, within reach'); D().grab(); ok(D().hs.phase === 'end' && D().hs.how === 'catch', kind + ': caught'); await wait(3400); const b = D().bot, m = M(); ok(!b || Math.hypot(b.pos.x - m.pos.x, b.pos.z - m.pos.z) > .6, kind + ': not inside each other after');
  }
  await start(); { const d = D(); d.AI.picking = 0; d.AI.to = null; d.AI.st.i = null; d.bot._in = null; d.bot.noApart = false; d.bot.path = []; d.bot.place(-4, 2, 0); put(5, 1); d.AI.force = 1; d.hs.t0 -= 20000; } ok(await until(() => D().hs && D().hs.how === 'base', 15000), 'computer reaches the wall and wins');
  fun.hs.onHs(null); await wait(1500); ok(!D().hs && !D().propsOn && !document.getElementById('hs') && !document.body.classList.contains('hsplay'), 'everything put back'); out.done = 1; return out;
}
