// 📋 تقرير السرعة (نسخة 175): اللعبة بتعدّ سرعتها ووقفاتها على موبايلك إنت، وتقدر تفتحه وتصوّره. كله على الموبايل ومفيش حاجة بتتبعت.
import { pulseLog } from './pulse.js?v=182';
export function initSpeed({ info, store, ver }) {
  const start = performance.now(), F = [], worst = []; let last = 0, n = 0, t = 0, open = 0, hid = 0;
  document.addEventListener('visibilitychange', () => { hid = 1; });
  return {
    opened() { if (!open) open = performance.now() - start; last = 0; },
    // كل لقطة: بنعدّ بس، من غير أي حساب تقيل
    tick() {
      const now = performance.now(), g = last ? now - last : 0; last = now;
      if (hid || document.hidden) { hid = 0; return; } if (!g || !open) return;
      n++; t += g; if (t >= 5000) { F.push([Math.round(n / t * 1000), info().pl]); if (F.length > 720) F.shift(); n = t = 0; }
      if (g > 250) { const i = info(); worst.push({ ms: Math.round(g), at: Date.now(), pl: i.pl, d: i.what }); worst.sort((a, b) => b.ms - a.ms); if (worst.length > 6) worst.length = 6; }
    },
    async html(names) {
      const esc = s => String(s).replace(/[<>&]/g, ''), i = info(), a = F.map(x => x[0]), avg = a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0, lo = a.length ? Math.min(...a) : 0;
      const old = (await pulseLog().catch(() => [])).filter(x => Date.now() - x.t < 3 * 864e5).slice(-4).reverse(), when = ms => new Date(ms).toLocaleString('en-GB', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
      const row = (k, v) => `<div><span style="flex:1">${k}</span><b dir="ltr" style="background:none;color:inherit;min-width:0;height:auto;border-radius:0">${v}</b></div>`;
      const errs = store.get('errs', []).slice(-3).map(e => esc(String(e[1]).slice(0, 110)));
      return `<h3 style="margin:0">سرعة اللعبة على موبايلك</h3><div class="steps">
        ${row('متوسط اللقطات في الثانية', avg || '…')}${row('أبطأ ٥ ثواني', lo || '…')}${row('وقت الفتح', (open / 1000).toFixed(1) + 's')}
        ${row('أطول وقفات', worst.length ? worst.slice(0, 3).map(w => (w.ms / 1000).toFixed(1) + 's ' + esc(names(w.pl))).join('<br>') : 'مفيش')}
        ${old.length ? row('وقفات كبيرة اتسجّلت', old.map(o => (o.back ? '' : '≥') + (o.ms / 1000).toFixed(0) + 's ' + when(o.t)).join('<br>')) : ''}</div>
        <p dir="ltr" style="font-size:11px;color:var(--muted);text-align:left;word-break:break-word;margin:10px 0 0">v${ver} ${esc(i.gpu)} ${esc(i.d)}${old.map(o => '<br>' + esc(String(o.c).slice(0, 170))).join('')}${errs.map(e => '<br>' + e).join('')}</p>
        <p style="color:var(--muted);font-size:14px;margin:8px 0 0">العب شوية الأول، ولو حصل تعليق افتح الشاشة دي وصوّرها عشان نعرف سببه.</p>`;
    },
  };
}
