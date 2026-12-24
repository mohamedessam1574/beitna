// 🎮 الدركسيون بالصباع (نسخة 167، شكوى محمد: مش سهل). بتحط صباعك في أي حتة في الناحية الشمال وتزقّه يمين أو شمال،
// والدركسيون بيمشي معاه. تسيبه بيعدل لوحده. واللي يحب الزراير يقدر يبدّل، واختياره بيتحفظ.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const SVG = '<svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="68" fill="none" stroke="#17191d" stroke-width="17"/><circle cx="80" cy="80" r="68" fill="none" stroke="#3a3e45" stroke-width="3"/><path d="M20 74h40l8 14v0h24l8-14h40v14l-36 8-10 14v34H66v-34L56 96 20 88z" fill="#24272c"/><circle cx="80" cy="86" r="19" fill="#17191d"/><path d="M72 84c0-3 5-5 9-6l5-4v24l-5-4c-4-1-9-3-9-6z" fill="#8a919b"/><rect x="75" y="4" width="10" height="16" rx="3" fill="#d9a23a"/></svg>';
const AR = d => `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
export const steerHTML = () => `<div class="sw-pad" data-pad></div><div class="sw-wheel">${SVG}</div><div class="sw-lr"><button data-s="1" aria-label="شمال">${AR('M15 5l-7 7 7 7')}</button><button data-s="-1" aria-label="يمين">${AR('M9 5l7 7-7 7')}</button></div>`;
const KEY = 'beitna_steer'; let mode = 0; try { mode = +localStorage.getItem(KEY) || 0; } catch { }
export const RANGE = () => clamp(innerWidth * .2, 70, 92);   // مشوار الصباع من النص لآخر اللفة

// st: { wheel, sIn, hold, sb } موجب = شمال
export function initSteer(hud, get, { horn } = {}) {
  const pad = hud.querySelector('[data-pad]'), W = hud.querySelector('.sw-wheel'), svg = W.querySelector('svg'); let dr = null;
  const apply = () => hud.classList.toggle('lr', mode === 1); apply();
  const set = x => { const st = get(); if (!st || !dr) return; const R = RANGE(); let d = (dr.x0 - x) / R; if (d > 1) { dr.x0 = x + R; d = 1; } else if (d < -1) { dr.x0 = x - R; d = -1; } st.sIn = Math.sign(d) * Math.abs(d) ** 1.35; };   // لو عدّيت الآخر، النص بيمشي ورا صباعك فالرجوع فوري
  pad.addEventListener('pointerdown', e => { e.preventDefault(); const st = get(); if (!st || dr) return; try { pad.setPointerCapture(e.pointerId); } catch { } const w = clamp(st.wheel || 0, -1, 1); dr = { id: e.pointerId, x0: e.clientX + Math.sign(w) * Math.abs(w) ** (1 / 1.35) * RANGE(), sx: e.clientX, sy: e.clientY, t: performance.now(), far: 0 }; st.hold = 1; set(e.clientX); W.classList.add('on'); });
  const mv = e => { if (!dr || e.pointerId !== dr.id) return; dr.far = Math.max(dr.far, Math.hypot(e.clientX - dr.sx, e.clientY - dr.sy)); set(e.clientX); };
  const up = e => { if (!dr || (e.pointerId !== undefined && e.pointerId !== dr.id)) return; const q = dr; dr = null; const st = get(); if (st) { st.hold = 0; st.sIn = 0; } W.classList.remove('on'); if (horn && e.type === 'pointerup' && q.far < 9 && performance.now() - q.t < 260) { const r = W.getBoundingClientRect(); if (Math.hypot(q.sx - r.left - r.width / 2, q.sy - r.top - r.height / 2) < r.width * .24) horn(); } };
  // الحركة على الشاشة كلها: لو الصباع خرج من المكان مبيفلتش
  pad.addEventListener('pointermove', mv); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, up);
  const down = {}; hud.querySelectorAll('[data-s]').forEach(b => { const k = +b.dataset.s, on = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } down[k] = 1; b.classList.add('on'); sync(); }, off = () => { down[k] = 0; b.classList.remove('on'); sync(); }; b.addEventListener('pointerdown', on); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, off); });
  const sync = () => { const st = get(); if (st) st.sb = (down[1] ? 1 : 0) - (down[-1] ? 1 : 0); };
  return { toggle() { mode = 1 - mode; try { localStorage.setItem(KEY, mode); } catch { } const st = get(); if (st) { st.sIn = st.sb = st.hold = 0; } dr = null; apply(); return mode; }, get mode() { return mode; }, turn(w) { svg.style.transform = `rotate(${(-w * 115).toFixed(1)}deg)`; } };
}
// الدركسيون بيوصل للي طلبته بنعومة: الصباع على طول، والزراير بتزيد واحدة واحدة، والرجوع للنص هادي
export function steerStep(st, kb, dt) {
  const b = kb || st.sb || 0; if (b) { const t = b * .92, d = t - st.wheel; st.wheel += clamp(d, -dt * (d * st.wheel < 0 ? 5 : 2.3), dt * (d * st.wheel < 0 ? 5 : 2.3)); return Math.abs(b); }
  if (st.hold) { st.wheel += ((st.sIn || 0) - st.wheel) * (1 - Math.exp(-dt * 15)); return Math.abs(st.sIn || 0); }
  st.wheel += -st.wheel * (1 - Math.exp(-dt * 6.5)); if (Math.abs(st.wheel) < .002) st.wheel = 0; return 0;
}
// كل ما تسرع، نفس اللفة بتلف أقل، فالعربية متتشقلبش من لمسة
export const maxSteer = (sp, wb, lat = 6.2, top = .60) => Math.min(top, Math.atan(wb * lat / Math.max(1, sp * sp)));
