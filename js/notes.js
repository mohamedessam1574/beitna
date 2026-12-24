// 📌 شريط واحد رفيع فوق لكل أخبار الحياة اليومية (مرض، فواتير، أعطال، زعل) — نسخة 156.
// بيعرض أهم حاجة بس، ولو في غيرها بيكتب «+2»، ودوسة عليه بتفتح السطور كلها بسببها وحلّها، وبيقفل لوحده.
import { dock } from './doorstack.js?v=175';
export function initNotes(ctx) {
  const el = document.createElement('div'); el.className = 'evbar hide'; el.id = 'dlnote'; el.dataset.pri = 45; document.body.appendChild(el);
  const M = new Map(); let sig = '', openT = 0, docked = false;
  const esc = ctx.esc;
  el.addEventListener('click', e => {
    const b = e.target.closest('button[data-n]');
    if (b) { const n = M.get(b.dataset.n); ctx.sfx('click'); if (n && n.btns) { const f = n.btns[+b.dataset.i]; f && f[1](); } openT = performance.now() + 1500; draw(); return; }
    ctx.sfx('click', { vol: .4 }); openT = el.classList.contains('open') ? 0 : performance.now() + 9000; draw();
  });
  function draw() {
    const show = ctx.inGame() && ctx.place() === 'home' && M.size;
    if (!docked) { docked = true; dock(el, true); el.classList.remove('slim'); }
    if (!show) { if (!el.classList.contains('hide')) el.classList.add('hide'); sig = ''; return; }
    const L = [...M.entries()].sort((a, b) => (b[1].pri || 0) - (a[1].pri || 0)), [, a] = L[0], open = performance.now() < openT;
    const s = JSON.stringify([L.map(([k, n]) => [k, n.ic, n.t, n.more, n.prog === undefined ? -1 : Math.round(n.prog * 20), (n.btns || []).map(b => b[0])]), open]);
    if (s !== sig) {
      sig = s;
      el.innerHTML = `<div class="evrow"><span class="evic">${a.ic}</span><b>${esc(a.t)}</b>${L.length > 1 ? `<span class="evtime">+${L.length - 1}</span>` : ''}<span class="evchev">▾</span></div>`
        + (a.prog !== undefined ? `<i class="evprog"><i style="width:${Math.round(a.prog * 100)}%"></i></i>` : '')
        + `<div class="evmore">${L.map(([k, n], i) => `<div class="dln">${i ? `<b>${n.ic} ${esc(n.t)}</b><br>` : ''}${esc(n.more || '')}${(n.btns || []).map((b, j) => ` <button data-n="${k}" data-i="${j}">${esc(b[0])}</button>`).join('')}</div>`).join('')}</div>`;
    }
    el.classList.toggle('open', open); el.classList.remove('hide');
  }
  setInterval(draw, 700);
  return { set: (k, n) => { n ? M.set(k, n) : M.delete(k); }, get: k => M.get(k), draw, open: () => { openT = performance.now() + 9000; draw(); }, el };
}
