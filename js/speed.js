// 📋 تقرير السرعة (نسخة 175، وسبب كل وقفة من نسخة 183): اللعبة بتعدّ سرعتها ووقفاتها على موبايلك إنت، وتقدر تفتحه وتصوّره. كله على الموبايل ومفيش حاجة بتتبعت.
import { pulseLog } from './pulse.js?v=193';
export function initSpeed({ info, store, ver, cap }) {
  const start = performance.now(), F = []; let last = 0, n = 0, t = 0, open = 0, hid = 0;
  // أطول وقفات بتفضل متسجّلة على الموبايل حتى لو اللعبة اتقفلت، وكل واحدة معاها كانت بتعمل إيه
  const worst = (store.get('slow', []) || []).filter(w => w && w.ms && Date.now() - w.at < 2 * 864e5), keep = () => { worst.sort((a, b) => b.ms - a.ms); if (worst.length > 8) worst.length = 8; store.set('slow', worst); };
  // C: اللي حصل من أول اللقطة اللي فاتت. js = حساب اللعبة، draw = الرسم، p = أبطأ جزء، net = رسايل البيت، ld = تحميل حاجة
  const C = { js: 0, draw: 0, pm: 0, pn: '', net: 0, nn: '', gfx: '' }; let G = null;
  const zero = () => { C.js = C.draw = C.pm = C.net = 0; C.pn = C.nn = C.gfx = ''; };
  const say = (g, i) => { const k = i.gl, o = G || k, d = f => k[f] - o[f], r = Math.round;
    return `js${r(C.js)} draw${r(C.draw)}${C.pm > 30 ? ` ${C.pn}${r(C.pm)}` : ''}${C.net > 30 ? ` net:${C.nn}${r(C.net)}` : ''} prog${o.prog}+${d('prog')} new${d('fd')} tex${d('tex')} geo${d('geo')}${C.gfx ? ' ' + C.gfx : ''} ${i.at}`; };
  document.addEventListener('visibilitychange', () => { hid = 1; });
  return {
    js(ms) { C.js += ms; }, draw(ms) { C.draw += ms; }, part(nm, ms) { if (ms > C.pm) { C.pm = ms; C.pn = nm; } },
    net(nm, ms) { C.net += ms; if (ms > 30 || !C.nn) C.nn = nm; }, gfx(q) { C.gfx = 'gfx:' + q; },
    opened() { if (!open) open = performance.now() - start; last = 0; },
    // كل لقطة: بنعدّ بس، من غير أي حساب تقيل
    tick() {
      const now = performance.now(), g = last ? now - last : 0; last = now;
      if (hid || document.hidden) { hid = 0; zero(); return; } if (!g || !open) { zero(); return; }
      const i = info(), cov = i.cov;
      if (g > 250) { worst.push({ ms: Math.round(g), at: Date.now(), pl: i.pl, v: ver, cov: cov ? 1 : 0, d: say(g, i) }); keep(); }
      G = i.gl; zero(); if (cov) return;
      n++; t += g; if (t >= 5000) { F.push([Math.round(n / t * 1000), i.pl]); if (F.length > 720) F.shift(); n = t = 0; }
    },
    async html(names) {
      const esc = s => String(s).replace(/[<>&]/g, ''), i = info(true), W = worst.filter(w => w.v === ver), P = W.filter(w => !w.cov), a = F.map(x => x[0]), avg = a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0, lo = a.length ? Math.min(...a) : 0;
      const old = (await pulseLog().catch(() => [])).filter(x => Date.now() - x.t < 3 * 864e5).slice(-4).reverse(), when = ms => new Date(ms).toLocaleString('en-GB', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
      const row = (k, v) => `<div><span style="flex:1">${k}</span><b dir="ltr" style="background:none;color:inherit;min-width:0;height:auto;border-radius:0">${v}</b></div>`;
      const errs = store.get('errs', []).slice(-3).map(e => esc(String(e[1]).slice(0, 110)));
      return `<h3 style="margin:0">سرعة اللعبة على موبايلك</h3><div class="steps">
        ${cap ? row('الفريمات اللي اخترتها', cap() || 'أعلى حاجة') : ''}${row('متوسط اللقطات في الثانية', avg || '…')}${row('أبطأ ٥ ثواني', lo || '…')}${row('وقت الفتح', (open / 1000).toFixed(1) + 's')}
        ${row('أطول وقفات', P.length ? P.slice(0, 3).map(w => (w.ms / 1000).toFixed(1) + 's ' + esc(names(w.pl))).join('<br>') : 'مفيش')}
        ${old.length ? row('وقفات كبيرة اتسجّلت', old.map(o => (o.back ? '' : '≥') + (o.ms / 1000).toFixed(0) + 's ' + when(o.t)).join('<br>')) : ''}</div>
        <p dir="ltr" style="font-size:11px;color:var(--muted);text-align:left;word-break:break-word;margin:10px 0 0">v${ver} ${esc(i.gpu)} ${esc(i.d)}${[...P.slice(0, 4), ...W.filter(w => w.cov).slice(0, 1)].map(w => `<br><b>${(w.ms / 1000).toFixed(1)}s${w.cov ? ' cover' : ''}</b> ${when(w.at).slice(-5)} ${esc(w.d)}`).join('')}${old.map(o => '<br>' + esc(String(o.c).slice(0, 170))).join('')}${errs.map(e => '<br>' + e).join('')}</p>
        <p style="color:var(--muted);font-size:14px;margin:8px 0 0">العب شوية الأول، ولو حصل تعليق افتح الشاشة دي وصوّرها عشان نعرف سببه.</p>`;
    },
  };
}
