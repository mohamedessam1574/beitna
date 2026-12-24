// 📡 حالة النت على الشاشة (نسخة 179، طلب محمد: «لو النت بطيء بترجع لوضع لوحدك من غير تحذير واضح»)
// 1) شاشة «بنوصّل بيتكم»: بتطلع لو السيرفر اتأخر، وبتفضل تحاول لوحدها. مفيش دخول «لوحدك» غير بزرار ومعاه تأكيد
// 2) شريط فوق: «النت قطع، بنرجّعك» وإنت بتلعب، أو شريط التجربة طول ما إنت فيها
// 3) شاشة «اللعبة مفتوحة في مكان تاني»: نفس الشخصية من تابين أو جهازين
const mk = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };

export function initLink({ $, sfx, reload, startTrial, kick, gender }) {
  /* ================= شاشة الاستنى ================= */
  const box = mk('section', 'linkwait hide', `<div class="lw"><div class="lwhouse">🏠<i></i><i></i><i></i></div><h2></h2><p></p>
    <button class="btn primary" type="button" data-a="retry">جرّب تاني</button><button class="btn" type="button" data-a="back">رجوع</button><button class="lwtry" type="button" data-a="trial">جرّب اللعبة لوحدك من غير نت</button></div>`);
  box.setAttribute('role', 'alertdialog'); document.body.appendChild(box);
  const [H, P] = [box.querySelector('h2'), box.querySelector('p')], B = a => box.querySelector(`[data-a="${a}"]`);
  const act = new Set(); let acc = 0, idle = 0, iv = 0, last = 0, kicked = 0, page = '', pressed = 0;
  const show = (el, on) => { if (el.classList.contains('hide') === on) el.classList.toggle('hide', !on); };
  const text = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  function draw() {
    const W = [...act].at(-1); if (!W || page) return;
    const no = navigator.onLine === false, just = performance.now() - pressed < 2500;
    text(H, W.title || 'بنوصّل بيتكم…');
    text(P, just ? 'بنحاول تاني دلوقتي…' : no ? 'مفيش نت على الموبايل. أول ما يرجع هتدخل بيتكم لوحدك.' : acc < 25000 ? 'النت بطيء شوية. خليك هنا، بنحاول لوحدنا.' : 'السيرفر لسه مردّش وبنحاول لوحدنا. لو طوّلت، جرّب واي فاي أو شبكة تانية.');
    text(B('retry'), 'جرّب تاني'); show(B('retry'), true); show(B('back'), !!W.back); show(B('trial'), !!W.trial);
  }
  function tick() {
    const t = performance.now(), dt = Math.min(1000, t - last); last = t;   // لو الشاشة نفسها كانت واقفة، الوقت ده مش محسوب على النت
    if (act.size) {
      idle = 0; if (!document.hidden) acc += dt;
      if (box.classList.contains('hide')) { if (acc > Math.min(...[...act].map(w => w.after))) { window.__started = true; page = ''; draw(); show(box, true); } } else draw();
      if (acc - kicked > 40000) { kicked = acc; kick(false); }
    } else if ((idle += dt) > 200 && !page) { show(box, false); if (idle > 1500) { clearInterval(iv); iv = 0; acc = kicked = 0; } }
  }
  // بنستنى حاجة من السيرفر. لو اتأخرت الشاشة بتطلع لوحدها، ولو وصلت (حتى بعد دقايق) بنكمّل بيها
  function wait(p, o = {}) {
    const w = { after: 3500, ...o }; act.add(w); if (!iv) { last = performance.now(); iv = setInterval(tick, 200); }
    return new Promise((res, rej) => {
      w.cancel = () => { if (act.delete(w)) rej(Object.assign(new Error('cancel'), { cancel: true })); };
      Promise.resolve(p).then(v => { if (act.delete(w)) res(v); }, e => { if (act.delete(w)) rej(e); });
    });
  }
  // التجربة: تأكيد واضح الأول
  function askTrial() {
    page = 'trial'; window.__started = true;
    text(H, 'دي تجربة، مش بيتكم'); text(P, `${gender() === 'f' ? 'هتلعبي' : 'هتلعب'} لوحدك في بيت فاضي على الموبايل ده بس. بيتكم وفلوسكم زي ما هم، ومفيش حاجة من التجربة بتوصلهم.`);
    text(B('retry'), 'ابدأ التجربة'); text(B('back'), 'رجوع'); show(B('retry'), true); show(B('back'), true); show(B('trial'), false); show(box, true);
  }
  box.addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.a; if (!a) return; sfx('click');
    if (page === 'out') return reload(true);
    if (page === 'trial') { page = ''; if (a === 'retry') { [...act].forEach(w => w.onTrial && w.onTrial()); act.clear(); show(box, false); startTrial(); } else if (act.size) draw(); else show(box, false); return; }
    if (a === 'trial') return askTrial();
    if (a === 'back') { const w = [...act].at(-1); show(box, false); acc = 0; if (w) w.back === true ? w.cancel() : w.back(); return; }
    // أول دوسة بتعيد الوصلة، والتانية ورا بعض بتفتح الصفحة من جديد
    const t = performance.now(); if (pressed && t - pressed < 30000 && t - pressed > 2500 && navigator.onLine !== false) return reload(false);
    pressed = t; kicked = acc; kick(true); draw();
  });

  /* ================= الشريط ================= */
  const bar = mk('div', 'netbar hide', '<i></i><span><b></b><small></small></span><button type="button"></button>');
  bar.setAttribute('role', 'status'); document.body.appendChild(bar);
  const bb = bar.querySelector('b'), bs = bar.querySelector('small'), bt = bar.querySelector('button'); let barT = 0, seen = false, trial = false;
  function setBar(kind, t, s, btn, fn) { bar.className = 'netbar ' + (kind || 'hide'); document.body.classList.toggle('net-on', !!kind); if (!kind) return; text(bb, t); text(bs, s || ''); text(bt, btn || ''); show(bt, !!btn); bt.onclick = fn || null; place(); }
  // تحت صف الأرقام، أو تحت كارت الطريق في العربية، أو في أول الشاشة لو مفيش الاتنين
  function place() {
    if (bar.classList.contains('hide')) return;
    const st = document.querySelector('.tr-nav') || document.querySelector('#hud .stats'), r = st && st.offsetParent !== null && getComputedStyle(st).visibility !== 'hidden' ? st.getBoundingClientRect() : null;
    bar.style.top = r && r.height && r.bottom > 0 ? Math.round(r.bottom + 6) + 'px' : 'calc(env(safe-area-inset-top) + 8px)';
    document.documentElement.style.setProperty('--netBottom', Math.round(bar.getBoundingClientRect().bottom) + 'px');
  }
  setInterval(place, 300); addEventListener('resize', place);
  // up: النت راجع ولا قاطع. القطعة اللي أقل من ثانية ونص (رجوع من تطبيق تاني) مبتبانش
  function state(up, weak) {
    clearTimeout(barT); if (trial) return;
    if (!up) { if (seen) text(bb, weak ? 'النت ضعيف أوي، بنرجّعك' : 'النت قطع، بنرجّعك'); else barT = setTimeout(() => { seen = true; setBar('cut', weak ? 'النت ضعيف أوي، بنرجّعك' : 'النت قطع، بنرجّعك', 'الفلوس والشرا واقفين لحد ما يرجع', 'جرّب تاني', () => { sfx('click'); kick(true); }); }, document.hidden ? 4000 : 1500); return; }
    if (seen) { seen = false; setBar('back', 'النت رجع ✓', 'كمّل من مكانك'); barT = setTimeout(() => setBar(''), 2500); }
  }
  return {
    wait, state, askTrial, bar: () => bar,
    trial(home) { trial = true; clearTimeout(barT); setBar('try', 'تجربة، ده مش بيتكم', 'مفيش حاجة هنا بتوصل لبيتكم', home ? 'ادخل بيتكم' : 'اخرج', () => { sfx('click'); reload(true); }); },
    // النت رجع وهو في التجربة
    ready() { if (trial) { bs.textContent = 'النت رجع، وبيتكم مستنيك'; bar.classList.add('go'); } },
    out() {
      page = 'out'; setBar(''); clearTimeout(barT); act.clear();
      text(H, 'اللعبة مفتوحة في مكان تاني'); text(P, 'بنفس شخصيتك، من تاب أو جهاز تاني. وقفناها هنا عشان الاتنين ميلخبطوش بعض، وكل حاجة محفوظة.');
      text(B('retry'), 'كمّل من هنا'); show(B('retry'), true); show(B('back'), false); show(B('trial'), false); box.classList.add('calm'); show(box, true);
    },
  };
}
