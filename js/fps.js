// 🎞️ الفريمات (نسخة 193، طلب محمد): 30 أو 60 أو أعلى حاجة الشاشة بتوصلها، والاختيار متسجّل على الموبايل ده بس.
// اللعبة بتتحرك بالوقت الحقيقي (dt)، فالسرعة واحدة على أي اختيار، واللي بيختلف هو كام صورة في الثانية.
export const FAST = 70;   // أي شاشة أسرع من كده بيظهرلها «أعلى حاجة»
export function initFps({ store }) {
  const OK = [30, 60, 0], v0 = store.get('fps', 60);   // 0 = من غير سقف
  let cap = OK.includes(v0) ? v0 : 60, tick = 0, prev = 0, due = 0;
  const R = []; let near = 0;
  // أسرع حاجة الشاشة وصلتلها بجد على الموبايل ده (بتتنسي بعد أسبوع لو متكررتش)
  const b0 = store.get('fpsHz', null); let best = b0 && Date.now() - b0[1] < 7 * 864e5 ? b0[0] : 0, saved = 0;
  // سرعة الشاشة نفسها: بنقيسها من نداءات المتصفح كلها، حتى اللي مبنرسمش فيها. الربع السريع عشان اللقطة التقيلة متبوّظش القياس
  const REAL = [60, 72, 75, 80, 90, 96, 100, 120, 144, 165, 240];   // سرعات الشاشات الموجودة بجد
  function measure(sure) {
    const s = R.slice().sort((a, b) => a - b), m = s[s.length >> (sure ? 1 : 2)]; let n = 0, t = 0; for (const d of s) if (d > m * .8 && d < m * 1.2) { n++; t += d; }
    const N = R.length, all = R.reduce((a, b) => a + b, 0) / N; R.length = 0; if (n < N * .4) return;
    // بعد أي وقفة المتصفح بيبعت كام نداء ورا بعض بسرعة، فكانت بتبان شاشة 182. عشان كده الرقم لازم يبقى سرعة شاشة حقيقية، والمتوسط كله ماشي معاه
    tick = t / n; const hz = 1000 / tick, r = REAL.find(x => Math.abs(hz - x) < x * .04), ok = r > FAST && (sure ? n >= N * .7 && all < tick * 1.35 : Math.abs(hz - near) < hz * .05);
    if (ok) { if (r > best) best = r; if (Date.now() - saved > 6e5) { saved = Date.now(); store.set('fpsHz', [best, saved]); } }
    near = hz;
  }
  // قياس أكيد وشاشة الجودة مفتوحة: بنوقف الرسم خُمس ثانية بالكتير، عشان لقطة اللعبة لوحدها ممكن تاخد وقت لقطتين على شاشة 120 فتبان 60
  let P = null;
  const probe = cb => { P = { cb, t: 0, n: 0 }; R.length = 0; };
  // نرسم اللقطة دي ولا نعدّيها؟
  function gate(ts) {
    const d = ts - prev; prev = ts;
    if (P) { if (++P.n > 3 && d > 0 && d < 100) R.push(d); else P.t = ts; if (R.length < 12 && ts - P.t < 145) return false; const cb = P.cb; P = null; if (R.length > 6) measure(true); R.length = 0; cb(); return true; }
    if (d > 0 && d < 100 && R.push(d) >= 40) measure();
    if (!cap) return true;
    const step = 1000 / cap, tk = tick || 1000 / 60, r = step / tk, n = Math.round(r);
    if (r < 1.12) return true;   // الشاشة نفسها على السقف أو أبطأ
    if (ts < due - tk / 2) return false;
    // لقطة اتأخرت؟ اللي بعدها بتيجي في معادها الأصلي، فالمتوسط ميوقعش. ولو السقف بيقسم على سرعة الشاشة بالظبط (60 على 120) بنمشي مع الشاشة نفسها، غير كده (60 على 90) المتوسط بيطلع مظبوط
    due = ts - due > step || (Math.abs(r - n) < n * .06 && ts - due < tk / 2) ? ts + step : due + step; return true;
  }
  /* ---- العداد ---- */
  let el = null, n = 0, t0 = 0;
  function show(on) { store.set('fpsN', !!on); if (on && !el) { el = document.createElement('div'); el.id = 'fpsN'; el.dir = 'ltr'; el.textContent = '…'; document.body.appendChild(el); n = 0; t0 = 0; } else if (!on && el) { el.remove(); el = null; } }
  if (store.get('fpsN', false)) show(true);
  /* ---- الاختيار (جوه شاشة الجودة) ---- */
  const max = () => best > FAST || cap === 0;
  const html = () => `<div class="fpsbox"><b>الفريمات في الثانية</b>
    <div class="fpsrow">${[[30, '30', 'بطارية أطول'], [60, '60', 'حركة ناعمة'], ...(max() ? [[0, 'أعلى حاجة', best > FAST ? 'لحد ' + best : 'لحد ما الشاشة توصل']] : [])].map(([v, a, b]) => `<button class="btn ${cap === v ? 'primary' : ''}" data-fps="${v}">${a}<small>${b}</small></button>`).join('')}</div>
    ${max() ? '' : `<p>${tick && near < 45 ? 'شاشتك واقفة دلوقتي على 30، وتوفير البطارية لو شغال بيعمل كده' : 'أعلى حاجة موبايلك بيوصلها هنا 60'}</p>`}
    <button class="btn fpscnt" data-fpsn aria-pressed="${!!el}"><span>عداد الفريمات على الشاشة</span><i class="${el ? 'on' : ''}"></i></button></div>`;
  function bind(root, done, again) {
    const box = root.querySelector('.fpsbox'); if (!box) return;
    const redo = () => { if (!box.isConnected) return; const t = document.createElement('div'); t.innerHTML = html(); box.replaceWith(t.firstElementChild); bind(root, done, 1); };
    if (!again) { const h = html(); probe(() => { if (html() !== h) redo(); }); }
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.fps !== undefined) api.set(+b.dataset.fps); else show(!el); done && done(); redo(); };
  }
  const api = {
    gate, show, html, bind, get cap() { return cap; }, get shown() { return !!el; }, get hz() { return tick ? Math.round(1000 / tick) : 0; }, get best() { return best; },
    // الهدف اللي بنقيس عليه الموبايل تقيل ولا لأ
    get aim() { return cap === 30 ? 30 : 60; },
    set(v) { cap = OK.includes(v) ? v : 60; store.set('fps', cap); due = 0; },
    // مرة كل لقطة اترسمت
    count() { if (!el) return; const now = performance.now(); if (!t0 || now - t0 > 3000) { t0 = now; n = 0; return; } n++; if (now - t0 >= 500) { const v = Math.round(n / (now - t0) * 1000); el.textContent = cap && v < cap * 1.1 ? Math.min(cap, v) : v; t0 = now; n = 0; } },
  };
  return api;
}
