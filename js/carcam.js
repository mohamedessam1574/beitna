// 🎥 تلفّ الكاميرا بصباعك حوالين العربية (نسخة 201، طلب محمد): زقّة في أي حتة فاضية بتلفّها، وصباعين بيقرّبوا ويبعّدوا،
// ولما تسيب وانت ماشي بترجع ورا العربية لوحدها. وزرار «بص وراك» طول ما انت دايس عليه.
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// st: { ly لفّة، lp ارتفاع، zm بُعد، lh صباع على الشاشة، lb بيبص وراه }
export function initLook(pad, get) {
  const P = new Map(); let pin = 0;
  const xy = () => [...P.values()], gap = () => { const [a, b] = xy(); return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); const st = get(); if (!st || P.size > 1) return; try { pad.setPointerCapture(e.pointerId); } catch { } P.set(e.pointerId, { x: e.clientX, y: e.clientY }); st.lh = 1; if (P.size === 2) pin = gap() * (st.zm || 1); });
  pad.addEventListener('pointermove', e => { const q = P.get(e.pointerId), st = get(); if (!q || !st) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY; if (P.size === 2) { st.zm = cl(pin / gap(), .62, 1.7); return; } const k = 3.1 / Math.max(300, Math.min(innerWidth, innerHeight)); st.ly = wrap((st.ly || 0) - dx * k); st.lp = cl((st.lp || 0) + dy * k * .7, -.35, 1.0); st.lt = 0; });
  const up = e => { if (!P.delete(e.pointerId)) return; const st = get(); if (st && !P.size) { st.lh = 0; st.lt = 0; } else if (P.size === 1) pin = 0; }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, up);
}
export function lookBtn(b, get) { const on = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } const st = get(); if (st) st.bk = 1; b.classList.add('on'); }, off = () => { const st = get(); if (st) st.bk = 0; b.classList.remove('on'); }; b.addEventListener('pointerdown', on); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, off); }
// كل فريم. بيرجّع لفّة الكاميرا وارتفاعها
export function lookStep(st, dt, v, max = 9) {
  st.ly ||= 0; st.lp ||= 0; st.bkk = (st.bkk || 0) + ((st.bk ? 1 : 0) - (st.bkk || 0)) * Math.min(1, dt * 11); if (st.bkk < .004) st.bkk = 0;
  if (!st.lh) { st.lt = (st.lt || 0) + dt; if (v > 1.5 && st.lt > 1.1) { const q = Math.exp(-dt * Math.min(3.2, (st.lt - 1.1) * 4)); st.ly *= q; st.lp *= q; if (Math.abs(st.ly) < .002) st.ly = 0; if (Math.abs(st.lp) < .002) st.lp = 0; } }
  st.ly = cl(st.ly, -max, max); return [st.ly * (1 - st.bkk) + Math.PI * st.bkk * (max < 3 ? max / Math.PI : 1), st.lp * (1 - st.bkk)];
}
