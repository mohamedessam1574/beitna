// 🔔 نسخة 143 (طلب محمد): تنبيهات الباب (ضيوف، طيار، كرتونة) بقت شريط رفيع فوق تحت «مش أونلاين»
// بدل ما تقف في نص الشاشة وتغطي البيت. لو في أكتر من واحد بيتحطوا تحت بعض في نفس المكان.
let box = null;
function place() {
  if (!box) return;
  // تحت صف الأرقام (اللي فيه «مش أونلاين»)، أو تحت بادج الشغل لو ظاهر، أيهما أوطى
  let y = 0;
  // بانر الحدث بينزل تحت صف الأرقام بدل ما يركب على «مش أونلاين»
  const st = document.querySelector('#hud .stats');
  if (st && st.offsetParent) { const r = st.getBoundingClientRect(); if (r.height) document.documentElement.style.setProperty('--statsBottom', Math.round(r.bottom) + 'px'); }
  for (const el of [document.querySelector('#hud .stats'), document.getElementById('workPill')]) {
    if (!el || !el.offsetParent) continue;
    const r = el.getBoundingClientRect(); if (r.height) y = Math.max(y, r.bottom);
  }
  if (y) box.style.top = Math.round(y + 6) + 'px';
  const on = [...box.children].some(c => !c.classList.contains('hide'));
  document.body.classList.toggle('ds-on', on);
  if (on) document.documentElement.style.setProperty('--dsBottom', Math.round(box.getBoundingClientRect().bottom) + 'px');
}
function ensure() {
  if (box) return box;
  box = document.createElement('div'); box.id = 'doorstack'; document.body.appendChild(box);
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
