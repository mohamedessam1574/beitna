// قياس السرعة: التحميل وشغل كل فريم والبيانات اللي بتتبعت للنت (بتشتغل بس مع ?local&nogl&perftest&auto=اسم)
export async function run(c) {
  const pre = document.createElement('pre'); pre.id = 'perfOut'; pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000d;color:#9f9;font:12px monospace;padding:6px;max-width:96vw;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(100); } return false; };
  const kb = b => (b / 1024).toFixed(0) + 'KB';
  window.onerror = (m, s, l) => log('ERR', m, (s || '').split('/').pop(), l);
  try {
    log('version', c.ver);
    await until(() => c.me() && c.me().model);
    const tModel = performance.now();
    await wait(6000);   // نستنى العفش والصور يخلصوا
    // 1) التحميل
    const nav = performance.getEntriesByType('navigation')[0] || {};
    const res = performance.getEntriesByType('resource');
    const by = {};
    for (const r of res) {
      const u = new URL(r.name); if (u.origin !== location.origin) continue;
      const ext = (u.pathname.split('.').pop() || '').toLowerCase();
      const k = ['js'].includes(ext) ? 'js' : ['glb'].includes(ext) ? 'models' : ['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(ext) ? 'images' : ['m4a', 'mp3', 'ogg', 'wav'].includes(ext) ? 'sounds' : ext;
      (by[k] ||= { n: 0, b: 0 }); by[k].n++; by[k].b += r.encodedBodySize || r.transferSize || 0;
    }
    let tot = 0, n = 0; Object.values(by).forEach(v => { tot += v.b; n += v.n; });
    log(`LOAD  domReady ${Math.round(nav.domContentLoadedEventEnd || 0)}ms | enter→model ${Math.round(tModel - (window.__tIn || 0))}ms`);
    log(`LOAD  files ${n}, total ${kb(tot)} :: ` + Object.entries(by).map(([k, v]) => `${k} ${v.n}/${kb(v.b)}`).join(' | '));
    // 2) شغل الفريم (من غير الرسم: الجهاز ده من غير 3D)
    const stat = a => { const s = a.slice().sort((x, y) => x - y); const avg = s.reduce((x, y) => x + y, 0) / (s.length || 1); return `avg ${avg.toFixed(2)}ms p95 ${(s[Math.floor(s.length * .95)] || 0).toFixed(2)}ms (${s.length} frames)`; };
    // 3) البيانات اللي بتتبعت
    let bytes = 0, msgs = 0;
    const wrap = k => { const f = c.net[k]; if (!f) return; c.net[k] = function (...a) { msgs++; try { bytes += JSON.stringify(a.slice(k === 'setShared' || k === 'set' || k === 'update' ? 0 : 0)).length; } catch { } return f.apply(this, a); }; };
    ['me', 'set', 'update', 'setShared'].forEach(wrap);
    window.__fms.length = 0; bytes = 0; msgs = 0;
    await wait(5000);
    log(`IDLE  frame JS ${stat(window.__fms)} | sent ${msgs} msgs ${(bytes / 5).toFixed(0)} B/s`);
    window.__fms.length = 0; bytes = 0; msgs = 0;
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }));
    await wait(2500);
    dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyS' }));
    await wait(2500);
    dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyS' }));
    await wait(300);
    log(`WALK  frame JS ${stat(window.__fms)} | sent ${msgs} msgs ${(bytes / 5.3).toFixed(0)} B/s`);
    // 4) لما حاجة واحدة تتغير في البيت المشترك، كام مرة الكود بيتنده؟
    let calls = 0; const tv = c.tv(); if (tv) { const f = tv.onShared; tv.onShared = (...a) => { calls++; return f(...a); }; }
    for (let i = 0; i < 5; i++) { c.net.setShared('perf' + i, Date.now() + i); await wait(150); }
    await wait(400);
    log(`SHARED 5 changes → ${calls} handler calls`);
    for (let i = 0; i < 5; i++) c.net.set('shared/perf' + i, null);
    log('DONE ✅');
  } catch (e) { log('ERROR', e && e.stack || e); }
}
