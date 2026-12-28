// تجربة إن المطر ميبانش جوه البيت (بتشتغل بس مع ?local&nogl&raintest)
export async function run(c) {
  const pre = document.createElement('pre'); pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; }, ok = (b, ...a) => log(b ? '✓' : '❌', ...a);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    if (!c.rain()) c.startRain();
    await wait(800);
    const R = c.rain(), IN = (x, z) => Math.abs(x) < 8.4 && Math.abs(z) < 6.4;
    let base = 0; for (let i = 0; i < R.n; i++) if (R.a[i * 6 + 1] > -1 && IN(R.a[i * 6], R.a[i * 6 + 2])) base++;
    ok(base === 0, 'no raindrop shown over the house', base);
    for (const [cx, cy, cz] of [[0, 14, 14], [-4, 9, 9], [6, 18, -12], [0, 25, 1]]) {
      c.camera.position.set(cx, cy, cz); await wait(400);
      const C = c.camera.position; let vis = 0, bad = 0;
      for (let i = 0; i < R.n; i++) {
        const k = i * 6, y = R.a[k + 1]; if (y < -1) continue; vis++;
        const t = C.y / (C.y - y), gx = C.x + (R.a[k] - C.x) * t, gz = C.z + (R.a[k + 2] - C.z) * t;
        if (IN(gx, gz)) bad++;
      }
      ok(bad === 0 && vis > 200, `camera ${cx},${cy},${cz}: drops shown ${vis}/${R.n}, over the house on screen ${bad}`);
    }
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
