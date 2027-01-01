// 🎙️ نعمة بتسمعك بجد (بإذنك بس): بنقيس علو الصوت حواليك على موبايلك إنت، كل عُشر ثانية رقم واحد. مفيش تسجيل، ومفيش أي حاجة بتطلع من الموبايل غير «في صوت حصل هنا»، زي صوت الخطوة بالظبط.
// المايك مبيتفتحش غير بدوستك في الليلة دي، وبيتقفل معاها. ولو المايك اللايف بينكم مفتوح بناخد العلو منه من غير ما نفتح واحد تاني.
export function makeEars(N) {
  const { ctx } = N, A = ctx.ears, me = ctx.me(); let stream = null, src = null, an = null, z = null, out = null, buf = null, asking = false, on = false, T = 0, floor = .004, loud = 0, cd = 0, lv = 0, ol = 0, hush = 0, mine = false, ri = 0; const ring = Array(24).fill(9);
  const rms = a => { a.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; return Math.sqrt(s / buf.length); };
  const live = () => { const l = A.live(); return l && l.track && l.track() ? l : null; };
  const can = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  async function open() {
    if (on || asking || N.dead) return on; if (!can()) { ctx.toast('الموبايل ده مش مدّي اللعبة المايك. الليلة شغالة عادي من غيره', 3200); return false; }
    asking = true; try {
      const ac = A.audioCtx(); buf = new Float32Array(1024); out = ac.createAnalyser(); out.fftSize = 1024; const m = A.dbg().master; m && m.connect(out);
      if (!live()) { A.liveMode(2); mine = true; const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } }); if (N.dead) { s.getTracks().forEach(t => t.stop()); A.liveMode(0); return false; } stream = s; const c = A.audioCtx(); src = c.createMediaStreamSource(s); an = c.createAnalyser(); an.fftSize = 1024; z = c.createGain(); z.gain.value = 0; src.connect(an); an.connect(z); z.connect(c.destination); s.getAudioTracks()[0].onended = () => close(); }
      on = true; floor = .004; hush = 1.5;
    } catch (e) { close(); ctx.toast(e && e.name === 'NotAllowedError' ? 'المايك فاضل مقفول. الليلة شغالة عادي من غيره' : 'المايك مرضيش يفتح. الليلة شغالة عادي من غيره', 3200); } finally { asking = false; }
    return on;
  }
  function close() { on = false; N.my && (N.my.vc = 0); if (stream) stream.getTracks().forEach(t => { t.onended = null; t.stop(); }); stream = null; for (const n of [src, an, z]) try { n && n.disconnect(); } catch { } try { const m = A.dbg().master; m && out && m.disconnect(out); } catch { } src = an = z = out = null; if (mine) { mine = false; if (!live()) A.liveMode(0); } }
  // العلو → قد إيه بيتسمع في البيت. صوت اللعبة نفسه (من غير سماعات) بيتطرح عشان ميتحسبش عليك
  // الدوشة الثابتة (مروحة، شارع) بتتحسب سكوت
  function feed(l, o, dt) {
    lv = l; ol = Math.max(o, ol * .9); ring[ri++ % 24] = l; floor = Math.max(.0015, Math.min(...ring.slice(0, Math.max(1, Math.min(ri, 24)))) * 1.15); const th = Math.max(.012, floor * 3.4, ol * .5); cd -= dt; if (hush > 0) { hush -= dt; return 0; }
    loud = l > th ? loud + dt : Math.max(0, loud - dt * .6); my(l > th && loud > .18); if (loud < .18 || cd > 0 || l <= th) return 0; cd = .7; const k = l / th; return k > 5 || l > .22 ? 11 : k > 2.2 ? 7 : 4;
  }
  let vcT = 0; const my = v => { if (v) vcT = 2.2; };
  return {
    open, close, can, get on() { return on; }, get level() { return lv; }, feed,
    tick(dt) {
      vcT = Math.max(0, vcT - dt); if (N.my) N.my.vc = vcT > 0 ? 1 : 0; if (!on || (T += dt) < .1) return; const d = T; T = 0; let l = 0, o = 0; const L = live(); if (an) l = rms(an); else if (L) l = L.dbg().lvl || 0; if (out) o = rms(out);
      const R = feed(l, o, d); if (R && N.S.dark && !N.cap && !N.stuck && !N.S.end) { N.noise(R); N.voiced = N.t; }
    },
    dispose: close,
  };
}
