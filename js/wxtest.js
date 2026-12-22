// تجربة الجو (بتشتغل بس مع ?local&nogl&wxtest، ومعاها ?wx=storm|rain|drizzle|soon|clear أو من غيرها للجو الحقيقي)
export async function run(c) {
  const pre = document.createElement('pre'); pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:96vw;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; }, ok = (b, ...a) => log(b ? '✓' : '❌', ...a);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const W = c.weather(), mode = new URLSearchParams(location.search).get('wx');
    // كود الطقس → المستوى
    const L = W.levelOf;
    ok(L(0) === 0 && L(3) === 0 && L(51) === 1 && L(61) === 2 && L(63) === 2 && L(65) === 3 && L(95) === 3 && L(61, 2, 40) === 3 && L(2, .2) === 1, 'weather codes → clear/drizzle/rain/storm');
    // المواسم
    const cnt = m => { let n = 0; for (let d = 0; d < 31 * 24; d++) { const t = Date.UTC(2026, m, 1) + d * 3600e3; if (W.season(t).lv) n++; } return n; };
    const dec = cnt(11), jul = cnt(6), apr = cnt(3);
    ok(dec > 40 && jul === 0 && apr < dec, `seasons: rainy hours in Dec ${dec}, Apr ${apr}, Jul ${jul} (of 744)`);
    await wait(2500);
    const w = W.get(); log('  now:', JSON.stringify({ lv: w.lv, cloud: +(+w.cloud).toFixed(2), wind: Math.round(w.wind), soon: w.soon, src: w.src, code: w.code }), '| clock', c.clock());
    if (!mode) {
      // الجو الحقيقي من النت
      for (let i = 0; i < 20 && W.get().src !== 'live'; i++) await wait(500);
      const d = W.dbg();
      ok(d.wx.src === 'live', 'live weather for', d.city.name, JSON.stringify(d.shared && { lv: d.shared.lv, code: d.shared.code, cloud: d.shared.cloud, wind: d.shared.wind, soon: d.shared.soon }));
    }
    if (mode === 'storm') {
      ok(c.rain() && c.rain().lv === 3, 'storm: rain on with thunder level', c.rain() && c.rain().lv);
      ok(/⛈️/.test(c.clock()), 'clock shows the storm icon', c.clock());
      const tr = c.world.trees; ok(tr.length === 6 && tr.some(t => Math.abs(t.rotation.z) > .01), 'trees sway in the wind', tr.map(t => t.rotation.z.toFixed(3)).join(','));
      log('  clothes out:', c.clothesUp(), '| event now:', c.evNow() && c.evNow().type);
    }
    if (mode === 'drizzle') {
      ok(c.rain() && c.rain().lv === 1, 'drizzle: light rain only'); ok(/🌦️/.test(c.clock()), 'clock shows drizzle', c.clock());
      let vis = 0; const a = c.rain().a; for (let i = 0; i < c.rain().n; i++) if (a[i * 6 + 1] > -1) vis++;
      ok(vis < c.rain().n * .35, 'fewer drops in drizzle', vis);
    }
    if (mode === 'clear') { ok(!c.rain(), 'clear: no rain'); ok(/☀️|🌙/.test(c.clock()), 'clock', c.clock()); }
    if (mode === 'soon') { ok(!c.rain() && /☁️/.test(c.clock()), 'cloudy before rain', c.clock()); ok(/السما بتغيم/.test(document.getElementById('toast').textContent), 'warning to bring in the washing:', document.getElementById('toast').textContent); }
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
