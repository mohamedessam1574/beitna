// 🙈 شاشة الاستغماية (نسخة 256): العداد، زرار الحركة، وطّي/قوم، اكتم نفسك، والعلامة اللي بتقول الصوت جاي منين.
const CSS = `
body.hsplay .side,body.hsplay #banner,body.hsplay #emotes,body.hsplay #labels,body.hsplay #tvRemote,body.hsplay #hud .top,body.hsplay #hud .stats,body.hsplay .standbtn,body.hsplay #doorstack{visibility:hidden!important}
body.hsplay #btnChat{visibility:visible}
body.hsplay #toast.toast{top:calc(env(safe-area-inset-top) + 92px)}
#hs{position:fixed;inset:0;z-index:13;pointer-events:none;font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#fff;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#hs.up{z-index:41}
#hs button{pointer-events:auto;border:0;font:800 16px Cairo,system-ui,sans-serif;color:#fff;touch-action:none;-webkit-tap-highlight-color:transparent}
#hs .hide{display:none!important}
#hs .hbar{position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px}
#hs .tm{background:rgba(20,26,36,.86);border-radius:999px;padding:7px 18px;font-weight:800;font-size:16px;white-space:nowrap;font-variant-numeric:tabular-nums}
#hs .tm b{color:#ffd36b;font-size:19px;margin-inline-start:6px}
#hs .cv{background:rgba(20,26,36,.7);border-radius:999px;padding:4px 14px;font-weight:700;font-size:13px;white-space:nowrap}
#hs .cv.ok{color:#a9e5b4}#hs .cv.mid{color:#ffd98a}#hs .cv.bad{color:#ffab9c}
#hs .x{position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:calc(env(safe-area-inset-left) + 12px);width:40px;height:40px;border-radius:50%;background:rgba(20,26,36,.7);font-size:17px;padding:0}
#hs .col{position:absolute;right:calc(env(safe-area-inset-right) + 16px);bottom:calc(env(safe-area-inset-bottom) + 96px);display:flex;flex-direction:column;align-items:flex-end;gap:12px}
#hs .act{min-width:126px;min-height:60px;border-radius:24px;padding:12px 22px;font-size:18px;background:#2f6fbf;box-shadow:0 8px 22px rgba(0,0,0,.35)}
#hs .act.r{background:#d5432f}#hs .act.g{background:#2e8b57}
#hs .low,#hs .br{min-width:104px;min-height:50px;border-radius:22px;padding:9px 18px;background:rgba(20,26,36,.74);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22)}
#hs .low.on{background:rgba(214,190,146,.92);color:#2b2115}
#hs .br{position:relative;overflow:hidden;background:rgba(58,96,116,.8)}#hs .br u{position:absolute;inset:0;background:rgba(150,210,236,.42);transform-origin:right;transition:none}#hs .br span{position:relative}
#hs .br.hot{animation:hsp .7s infinite alternate}@keyframes hsp{to{box-shadow:0 0 0 7px rgba(150,210,236,.28)}}
#hs button:active{filter:brightness(1.12)}
#hsv{position:fixed;inset:0;opacity:0;transition:opacity .3s;z-index:5;pointer-events:none}
#hsv.wd::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(180deg,rgba(7,4,2,.97) 0 30px,rgba(14,8,5,.9) 30px 33px,rgba(0,0,0,0) 33px 41px,rgba(14,8,5,.9) 41px 45px);-webkit-mask:linear-gradient(90deg,transparent 0 6%,#000 6% 47%,transparent 47% 53%,#000 53% 94%,transparent 94%);mask:linear-gradient(90deg,transparent 0 6%,#000 6% 47%,transparent 47% 53%,#000 53% 94%,transparent 94%)}
#hsv.wd{background:linear-gradient(90deg,#070402 0 6%,rgba(0,0,0,0) 6% 47.4%,#0a0603 47.6% 49.1%,rgba(0,0,0,0) 49.3% 50.7%,#0a0603 50.9% 52.4%,rgba(0,0,0,0) 52.6% 94%,#070402 94%)}
#hsv.cu{background:repeating-linear-gradient(90deg,rgba(214,208,194,.94) 0 26px,rgba(188,181,166,.97) 26px 44px,rgba(226,221,208,.9) 44px 60px);clip-path:polygon(0 0,45% 0,43.5% 100%,0 100%,0 0,100% 0,100% 100%,55.5% 100%,54% 0)}
#hsv.cl{background:linear-gradient(180deg,rgba(14,10,7,.96) 0 14%,rgba(178,164,136,.95) 20% 58%,rgba(178,164,136,.55) 61%,rgba(0,0,0,0) 64%)}
#hsv.bd{background:linear-gradient(180deg,rgba(8,6,5,.98) 0 30%,rgba(8,6,5,.5) 36%,rgba(0,0,0,0) 40% 78%,rgba(8,6,5,.5) 90%)}
#hs .cue{position:absolute;left:50%;top:50%;width:0;height:0;opacity:0;transition:opacity .5s}
#hs .cue i{position:absolute;left:-46px;top:-13px;width:92px;height:26px;border-radius:50%;border-top:4px solid #fff;filter:drop-shadow(0 0 5px rgba(0,0,0,.7)) blur(.4px)}
#hs .cue i+i{left:-30px;width:60px;top:0;opacity:.6}
#hs .cue em{position:absolute;left:-14px;top:14px;width:28px;text-align:center;font-style:normal;font-size:19px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.8))}
#hs .eyes{position:absolute;inset:0;display:none;place-items:center;text-align:center;background:radial-gradient(130% 80% at 50% 46%,#2a100b 0,#160705 46%,#050202 100%)}
#hs .eyes.on{display:grid}
#hs .eyes b{display:block;font-size:96px;line-height:1.05}#hs .eyes span{display:block;font-size:16px;font-weight:700;opacity:.86;max-width:78vw;margin:8px auto 0;line-height:1.7}
@media (max-height:480px){#hs .col{bottom:calc(env(safe-area-inset-bottom) + 20px);right:calc(env(safe-area-inset-right) + 92px);gap:9px}#hs .act{min-height:52px}#hs .low,#hs .br{min-height:44px}#hs .eyes b{font-size:70px}}
`;
const DIG = '٠١٢٣٤٥٦٧٨٩';
export const ar = n => String(n).replace(/\d/g, d => DIG[d]);

export function initHsUI() {
  let el = null, E = {}, cues = [], F = {};
  const set = (k, v, f) => { if (F[k] === v) return; F[k] = v; f(v); };
  function open(on) {
    if (el) return; F = {}; cues = []; if (!document.getElementById('hscss')) { const st = document.createElement('style'); st.id = 'hscss'; st.textContent = CSS; document.head.appendChild(st); }
    el = document.createElement('div'); el.id = 'hs';
    el.innerHTML = `<div class="eyes"><div><b></b><span></span></div></div><div class="cues"></div><div class="hbar"><div class="tm"></div><div class="cv hide"></div></div><button type="button" class="x" aria-label="اخرج من اللعبة">✕</button><div class="col"><button type="button" class="act hide"></button><button type="button" class="br hide"><u></u><span>اكتم نفسك</span></button><button type="button" class="low hide"></button></div>`;
    document.body.appendChild(el); const q = s => el.querySelector(s); const hv = document.createElement('div'); hv.id = 'hsv'; document.body.appendChild(hv); E = { hv, eyes: q('.eyes'), n: q('.eyes b'), et: q('.eyes span'), cues: q('.cues'), tm: q('.tm'), cv: q('.cv'), x: q('.x'), act: q('.act'), br: q('.br'), bu: q('.br u'), low: q('.low') };
    const press = (b, f) => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { navigator.vibrate && navigator.vibrate(12); } catch { } f(); });
    press(E.act, () => on.act()); press(E.low, () => on.low()); press(E.x, () => on.x());
    E.br.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { E.br.setPointerCapture(e.pointerId); } catch { } on.br(true); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) E.br.addEventListener(k, () => on.br(false));
    document.body.classList.add('hsplay');
  }
  function close() { if (el) { el.remove(); E.hv.remove(); } el = null; document.body.classList.remove('hsplay'); }
  const show = (k, v) => set('s' + k, !!v, x => E[k].classList.toggle('hide', !x));
  return {
    open, close, get on() { return !!el; },
    time(h) { if (el) set('tm', h, x => { E.tm.innerHTML = x; }); },
    cover(t, c) { if (!el) return; show('cv', t); if (t) set('cv', c + t, () => { E.cv.textContent = t; E.cv.className = 'cv ' + c; }); },
    act(t, c = '') { if (!el) return; show('act', t); if (t) set('act', c + t, () => { E.act.textContent = t; E.act.className = 'act ' + c; }); },
    low(v, on) { if (!el) return; show('low', v !== null); if (v !== null) set('low', v + on, () => { E.low.textContent = v; E.low.className = 'low' + (on ? ' on' : ''); }); },
    breath(v, k, hot) { if (!el) return; show('br', v); if (!v) return; set('bk', Math.round(k * 50), x => { E.bu.style.transform = `scaleX(${x / 50})`; }); set('bh', !!hot, x => E.br.classList.toggle('hot', x)); },
    eyes(n, t) { if (!el) return; set('ey', !!n, x => { E.eyes.classList.toggle('on', x); el.classList.toggle('up', x); }); if (n) { set('en', n, x => { E.n.textContent = x; }); set('et', t, x => { E.et.innerHTML = x; }); } },
    // المكان اللي مستخبي جواه: بتبص من بين الضلفتين، أو من جنب الستارة، أو من تحت
    veil(k, a = 1) { if (!el) return; set('hv', k || '', x => { if (x) E.hv.className = x; }); set('ho', k ? Math.round(a * 20) : 0, x => { E.hv.style.opacity = x / 20; }); },
    // صوت من ناحية a (0 قدامك، موجب يمينك): علامة على حرف الشاشة من نفس الناحية
    cue(a, s, ic) {
      if (!el || s < .05) return; const w = innerWidth, h = window.__vh || innerHeight, X = Math.sin(a), Y = -Math.cos(a), rx = w / 2 - 44, ry = h / 2 - (h > w ? 120 : 58), r = 1 / Math.max(Math.abs(X) / rx, Math.abs(Y) / ry);
      let c = cues.find(q => q.ic === ic && Math.abs(Math.atan2(Math.sin(q.a - a), Math.cos(q.a - a))) < .5 && q.t > performance.now() - 900) || cues.find(q => q.t < performance.now() - 900);
      if (!c) { if (cues.length > 5) return; const o = document.createElement('div'); o.className = 'cue'; o.innerHTML = '<i></i><i></i><em></em>'; E.cues.appendChild(o); cues.push(c = { o }); }
      c.a = a; c.ic = ic; c.t = performance.now(); c.o.style.transition = 'none'; c.o.style.transform = `translate(${X * r}px,${Y * r}px) rotate(${a}rad)`; c.o.lastChild.style.transform = `rotate(${-a}rad)`; c.o.lastChild.textContent = ic; c.o.style.opacity = Math.min(1, .25 + s * .9); void c.o.offsetWidth; c.o.style.transition = ''; clearTimeout(c.k); c.k = setTimeout(() => { c.o.style.opacity = 0; }, 260);
    },
  };
}
