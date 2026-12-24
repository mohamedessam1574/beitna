// 🔔 نسخة 143 (طلب محمد): تنبيهات الباب (ضيوف، طيار، كرتونة) بقت شريط رفيع فوق تحت «مش أونلاين»
// بدل ما تقف في نص الشاشة وتغطي البيت. لو في أكتر من واحد بيتحطوا تحت بعض في نفس المكان.
// نسخة 172 (طلب محمد): بيبان شريط واحد بس، الأهم (data-pri)، والباقي ملموم في زرار «+2»: دوسة عليه بتفتحهم شوية ويتلموا لوحدهم.
let box = null, more = null, openT = 0;
const set = (el, c, on) => { if (el.classList.contains(c) !== on) el.classList.toggle(c, on); };
function fold() {
  const L = [...box.children].filter(c => c !== more && !c.classList.contains('hide')).sort((a, b) => (+b.dataset.pri || 0) - (+a.dataset.pri || 0));
  const all = L.length > 1 && performance.now() < openT;
  L.forEach((c, i) => { set(c, 'fold', i > 0 && !all); if (c.style.order !== String(i)) c.style.order = i; });
  set(box, 'all', all); set(more, 'hide', L.length < 2);
  const t = all ? '▴' : '+' + (L.length - 1); if (more.textContent !== t) more.textContent = t;
}
function place() {
  if (!box) return;
  fold();
  // تحت صف الأرقام (اللي فيه «مش أونلاين»)، أو تحت بادج الشغل لو ظاهر، أيهما أوطى
  let y = 0;
  // بانر الحدث بينزل تحت صف الأرقام بدل ما يركب على «مش أونلاين»
  const st = document.querySelector('#hud .stats');
  if (st && st.offsetParent) { const r = st.getBoundingClientRect(); if (r.height) document.documentElement.style.setProperty('--statsBottom', Math.round(r.bottom) + 'px'); }
  for (const el of [document.querySelector('#hud .stats'), document.getElementById('workPill'), document.querySelector('.netbar')]) {
    if (!el || !el.offsetParent) continue;
    const r = el.getBoundingClientRect(); if (r.height) y = Math.max(y, r.bottom);
  }
  if (y) box.style.top = Math.round(y + 6) + 'px';
  const on = [...box.children].some(c => c !== more && !c.classList.contains('hide'));
  document.body.classList.toggle('ds-on', on);
  if (on) document.documentElement.style.setProperty('--dsBottom', Math.round(box.getBoundingClientRect().bottom) + 'px');
}
function ensure() {
  if (box) return box;
  box = document.createElement('div'); box.id = 'doorstack'; document.body.appendChild(box);
  more = document.createElement('button'); more.className = 'dsmore hide'; more.type = 'button'; more.setAttribute('aria-label', 'باقي التنبيهات'); box.appendChild(more);
  more.addEventListener('click', () => { openT = performance.now() < openT ? 0 : performance.now() + 9000; place(); });
  new MutationObserver(fold).observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  setInterval(place, 300); addEventListener('resize', place);
  return box;
}
// شريط الحدث (الحماة، الهدية، الحرامي، الحريقة…) بيقعد أول واحد فوق، وشرايط الباب تحته (نسخة 146)
export function dockTop(el) { const b = ensure(); if (b.firstChild !== el) b.insertBefore(el, b.firstChild); place(); }
// on: الشريط يطلع فوق رفيع، off: يرجع لمكانه العادي تحت
export function dock(el, on) {
  const b = ensure();
  if (on) { if (el.parentNode !== b) b.appendChild(el); el.classList.add('slim'); }
  else { if (el.parentNode === b) document.body.appendChild(el); el.classList.remove('slim'); }
  place();
}
if (document.body) ensure(); else addEventListener('DOMContentLoaded', ensure);
