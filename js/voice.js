// الرسايل الصوتية في الشات: تسجيل، إرسال، وتشغيل
// كل تسجيل (آيفون أو أندرويد) بيتحوّل لنفس الـ WAV الصغير قبل ما يتبعت، فمفيش موبايل محتاج صيغة معينة.
// التشغيل: الآيفون بعنصر <audio> من الدوسة نفسها. الأندرويد بنفس محرّك أصوات اللعبة، ولو سكت بنجرّب الطريقة التانية وبنقول السبب.
import { audioCtx, voiceMode, recMode, sfx } from './audio.js?v=229';

const SR = 12000, MAX_SEC = 30, MAX_BYTES = 900000;
// الآيفون بيكتب نوع التسجيل بمسافة وعلامات تنصيص، فبننضّف النوع ونسيب الصوت زي ما هو (نسخة 138)
export const cleanVoice = u => {
  if (typeof u !== 'string') return null;
  const c = u.indexOf(','), h = /^data:(audio\/[\w.+-]+)[^,]*;base64$/.exec(u.slice(0, Math.max(0, c)));
  return h && c < u.length - 40 && /^[A-Za-z0-9+/=]+$/.test(u.slice(c + 1)) ? `data:${h[1]};base64,${u.slice(c + 1)}` : null;
};
const isWav = u => /^data:audio\/(x-|vnd\.)?wav/i.test(u);
const isWebKit = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) || (/Safari/.test(navigator.userAgent) && !/Chrome|CriOS|Android|Edg|FxiOS/.test(navigator.userAgent));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const limit = (p, ms, why) => Promise.race([p, sleep(ms).then(() => { throw new Error(why); })]);

function bytesOf(url) {
  const bin = atob(url.slice(url.indexOf(',') + 1)), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8;
}
// نقرا الـ WAV بتاعنا بنفسنا من غير ما نستنى الموبايل يعرف الصيغة
function readWav(u8) {
  const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), id = o => String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]);
  if (u8.length < 46 || id(0) !== 'RIFF' || id(8) !== 'WAVE') return null;
  let o = 12, f = null;
  while (o + 8 <= u8.length) {
    const k = id(o), n = v.getUint32(o + 4, true), at = o + 8;
    if (k === 'fmt ') f = { t: v.getUint16(at, true), ch: v.getUint16(at + 2, true), sr: v.getUint32(at + 4, true), bits: v.getUint16(at + 14, true) };
    if (k === 'data') {
      if (!f || f.t !== 1 || f.bits !== 16 || f.ch < 1) return null;
      const N = Math.floor(Math.min(n, u8.length - at) / 2 / f.ch), out = new Float32Array(N);
      for (let i = 0; i < N; i++) out[i] = v.getInt16(at + i * 2 * f.ch, true) / 32768;
      return N ? { pcm: out, sr: f.sr } : null;
    }
    o = at + n + (n & 1);
  }
  return null;
}
function writeWav(pcm) {
  const n = Math.min(pcm.length, SR * (MAX_SEC + 1)), ab = new ArrayBuffer(44 + n * 2), v = new DataView(ab);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const x = Math.max(-1, Math.min(1, pcm[i])); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true); }
  return new Blob([ab], { type: 'audio/wav' });
}
const peakOf = a => { let p = 0; for (let i = 0; i < a.length; i++) { const x = Math.abs(a[i]); if (x > p) p = x; } return p; };
const decodeWith = (ac, ab) => new Promise((res, rej) => { const p = ac.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); });
async function decode(ab) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  try { return await limit(decodeWith(new OAC(1, 1, 44100), ab.slice(0)), 8000, 'decode-slow'); }      // مش محتاج دوسة ولا سماعة
  catch { const ac = audioCtx(); if (!ac) throw new Error('no-ctx'); return limit(decodeWith(ac, ab.slice(0)), 8000, 'decode-slow'); }
}
// أي تسجيل → صوت واحد 12000 هرتز
async function toMono(chans, sr) {
  const n = chans[0].length, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  try {
    const o = new OAC(1, Math.max(1, Math.ceil(n / sr * SR)), SR), b = o.createBuffer(chans.length, n, sr);
    chans.forEach((c, i) => b.getChannelData(i).set(c));
    const s = o.createBufferSource(); s.buffer = b; s.connect(o.destination); s.start();
    return (await limit(new Promise((res, rej) => { o.oncomplete = e => res(e.renderedBuffer); const p = o.startRendering(); if (p && p.then) p.then(res, rej); }), 8000, 'render-slow')).getChannelData(0);
  } catch {
    const k = sr / SR, out = new Float32Array(Math.floor(n / k));                                       // نفس الحكاية بإيدينا
    for (let i = 0; i < out.length; i++) { const a = Math.floor(i * k), z = Math.max(a + 1, Math.floor((i + 1) * k)); let t = 0; for (let j = a; j < z; j++) for (const c of chans) t += c[j] || 0; out[i] = t / (z - a) / chans.length; }
    return out;
  }
}
async function toWav(chans, sr) {
  const pcm = await toMono(chans, sr), peak = peakOf(pcm);
  if (peak > .01 && peak < .7) { const g = Math.min(12, .9 / peak); for (let i = 0; i < pcm.length; i++) pcm[i] *= g; }   // نعلّي الصوت الواطي
  return { blob: writeWav(pcm), peak };
}
async function blobToWav(blob) {
  const buf = await decode(await blob.arrayBuffer()), ch = [];
  for (let i = 0; i < Math.min(2, buf.numberOfChannels); i++) ch.push(buf.getChannelData(i));
  if (!ch[0] || !ch[0].length) throw new Error('empty');
  return toWav(ch, buf.sampleRate);
}
const toURL = blob => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(cleanVoice(f.result)); f.onerror = () => rej(new Error('read')); f.readAsDataURL(blob); });

/* x: { $, net(), me(), charOf(uid), name(), toast, store, sent(), live() } — live(): المايك اللايف (js/live.js) */
export function initVoice(x) {
  const { $, toast, store } = x;
  const cache = {}, wait = {};
  // نجيب قيمة من البيت: الصوت، أو 'none' لو السيرفر قال مش موجودة، أو 'slow' لو النت مردّش
  function pull(path, ms) {
    return new Promise(res => {
      let off = null, over = false, none = 0;
      const end = v => { if (over) return; over = true; clearTimeout(none); clearTimeout(t); setTimeout(() => off && off(), 0); res(v); };
      const t = setTimeout(() => end('slow'), ms);
      try { off = x.net().on(path, v => { if (typeof v === 'string' && v) end(v); else if (!over && !none) none = setTimeout(() => end('none'), 2500); }); } catch { end('slow'); }
    });
  }
  function load(id) {
    if (cache[id]) return Promise.resolve(cache[id]);
    return wait[id] ||= (async () => {
      let v = await pull('voice/' + id, 45000);
      // رسالة قديمة بصيغة الموبايل اللي بعتها: لو صاحبها عمل منها نسخة WAV ناخدها
      if (v.length > 9 && !isWav(v) && !(isWebKit && /^data:audio\/(mp4|aac)/i.test(v))) { const w = await pull('voicew/' + id, 6000); if (isWav(w)) v = w; }
      delete wait[id];
      if (v.length > 9) cache[id] = v;
      return v;
    })();
  }
  // التحميل من بدري: واحدة ورا التانية والأحدث الأول، عشان الرسايل القديمة متعطلش اللي هتدوس عليها
  const queue = []; let pulling = false;
  async function early(id) {
    queue.push(id); if (pulling) return; pulling = true;
    await sleep(300);
    for (let n = 0; queue.length && n < 25; n++) await load(queue.pop());
    queue.length = 0; pulling = false;
  }

  let cur = null;                                   // اللي شغالة دلوقتي: { stop() }
  const stopCur = () => { const c = cur; cur = null; c && c.stop(); };

  function voiceEl(el, m) {
    const d = Math.max(1, Math.round(m.dur || 1));
    const box = document.createElement('div'); box.className = 'vmsg';
    box.innerHTML = `<button type="button" aria-label="شغّل الرسالة">▶</button><div class="wave"><i></i></div><small>${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}</small>`;
    el.appendChild(box);
    const btn = box.querySelector('button'), bar = box.querySelector('i');
    if (!m.t || Math.abs(x.net().now() - m.t) < 2 * 864e5) early(m.voice);
    if (m.uid === x.net().uid) heal(m);
    const prog = p => { bar.style.width = Math.max(0, Math.min(100, p * 100)) + '%'; };

    // الطريقة 1: محرّك أصوات اللعبة. بترجع لما تخلص، وبترمي السبب لو سكتت
    async function byEngine(url, h) {
      const ac = audioCtx(); if (!ac) throw new Error('no-ctx');
      const u8 = bytesOf(url), wav = readWav(u8); let buf;
      if (wav) { buf = ac.createBuffer(1, wav.pcm.length, wav.sr); buf.getChannelData(0).set(wav.pcm); } else buf = await decode(u8.buffer);
      if (h.dead) return;
      if (ac.state !== 'running') { await Promise.race([Promise.resolve(ac.resume()).catch(() => { }), sleep(1200)]); if (h.dead) return; if (ac.state !== 'running') throw new Error('ctx-' + ac.state); }
      const src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination);
      await new Promise((res, rej) => {
        let raf = 0; const t0 = ac.currentTime, w0 = performance.now();
        const end = f => { cancelAnimationFrame(raf); clearInterval(iv); src.onended = null; try { src.stop(); } catch { } h.kill = null; f(); };
        const iv = setInterval(() => {
          const t = ac.currentTime - t0;
          if (t >= buf.duration + .3 || ac.state === 'closed') end(res);
          else if (t < .05 && performance.now() - w0 > 1800) end(() => rej(new Error('ctx-stuck')));      // شغال بس الوقت مش بيمشي
        }, 300);
        const tick = () => { prog((ac.currentTime - t0) / buf.duration); raf = requestAnimationFrame(tick); };
        src.onended = () => end(res); h.kill = () => end(res);
        src.start(); btn.textContent = '⏸'; tick();
      });
    }
    // الطريقة 2: عنصر <audio> (الأساسية على الآيفون، ولازم play() تتنده في نفس الدوسة)
    function byTag(url, h) {
      return new Promise((res, rej) => {
        const a = new Audio(); a.preload = 'auto'; a.setAttribute('playsinline', '');
        let blobUrl = null, over = false;
        const end = f => { if (over) return; over = true; clearTimeout(w); h.kill = null; a.onerror = a.onended = a.ontimeupdate = null; try { a.pause(); } catch { } if (blobUrl) URL.revokeObjectURL(blobUrl); f(); };
        const bad = why => end(() => rej(new Error(why)));
        const w = setTimeout(() => { if (!(a.currentTime > 0)) bad('tag-stuck'); }, 4000);
        const back = () => { if (over) return document.removeEventListener('visibilitychange', back); if (!document.hidden) setTimeout(() => { if (!over && a.paused) a.play().catch(() => end(res)); }, 500); };   // الموبايل وقّفها في الخلفية: تكمّل لما ترجع
        document.addEventListener('visibilitychange', back);
        a.onerror = () => bad('tag-' + (a.error ? a.error.code : '?'));
        a.ontimeupdate = () => prog(a.currentTime / (a.duration && isFinite(a.duration) ? a.duration : d));
        a.onended = () => end(res); h.kill = () => end(res);
        a.src = isWebKit ? url : (blobUrl = URL.createObjectURL(new Blob([bytesOf(url)], { type: url.slice(5, url.indexOf(';')) })));
        btn.textContent = '⏸';
        const p = a.play(); if (p && p.catch) p.catch(e => bad(e && e.name === 'NotAllowedError' ? 'tap' : 'tag-' + (e && e.name || '?')));
      });
    }
    async function start(raw, h) {
      const url = cleanVoice(raw);
      if (!url) {
        toast(raw === 'slow' ? 'النت بطيء والرسالة لسه منزلتش 😕 دوس ▶ تاني' : raw === 'none' ? 'الرسالة الصوتية دي مش موجودة 😕' : 'ملف الرسالة دي مش سليم 😕', 4000);
        delete cache[m.voice]; h.stop(); return;
      }
      voiceMode(true);
      const ways = isWebKit ? [byTag, byEngine] : [byEngine, byTag], why = [];
      for (const go of ways) {
        try { await go(url, h); if (cur === h) cur = null; h.stop(); return; }
        catch (e) { if (h.dead) return; why.push(e && e.message || '?'); prog(0); }
      }
      if (!isWav(url)) delete cache[m.voice];       // يمكن صاحبها يعمل منها نسخة WAV بعدين
      if (cur === h) cur = null; h.stop();
      if (h.auto) return;
      console.warn('voice', why);
      toast(why.includes('tap') ? 'دوس ▶ تاني عشان تسمع الرسالة' : `الرسالة دي مشتغلتش على الموبايل ده 😕 ${isWav(url) ? 'اقفل اللعبة وافتحها تاني وجرّب' : 'اتسجلت بنسخة قديمة، خلّي اللي بعتها يفتح اللعبة شوية وجرّب تاني'} (${url.slice(11, url.indexOf(';'))}·${why.join('·')})`, 7000);
    }
    const api = {
      play(ch, auto = false) {
        stopCur();
        const c = ch || x.charOf(m.uid), tag = c && c.tag && c.tag.emo;
        const h = { dead: false, auto, kill: null, stop() { if (h.dead) return; h.dead = true; const k = h.kill; h.kill = null; k && k(); clearTimeout(h.slow); voiceMode(false); btn.textContent = '▶'; prog(0); if (tag && tag.textContent === '🗣️') tag.textContent = ''; } };
        cur = h;
        if (tag) tag.textContent = '🗣️';
        audioCtx();                                 // نصحّي محرّك الصوت من الدوسة نفسها
        const got = cache[m.voice];
        btn.textContent = '…';
        if (got) { start(got, h); return; }         // من غير استنى عشان الآيفون يعتبرها دوستك
        if (!auto) h.slow = setTimeout(() => { if (!h.dead) toast('بنزّل الرسالة… النت بطيء شوية ⏳', 3500); }, 3500);
        load(m.voice).then(v => { clearTimeout(h.slow); if (!h.dead) start(v, h); });
      },
    };
    btn.onclick = () => { if (cur && btn.textContent !== '▶') { stopCur(); return; } api.play(); };
    return api;
  }

  /* ---------- رسايلي القديمة: الموبايل اللي سجّلها يقدر يفكها، فبيعمل منها نسخة WAV للتاني (الأصل بيفضل زي ما هو) ---------- */
  const old = []; let healing = false;
  function heal(m) {
    if (store.get('vheal', []).includes(m.voice)) return;
    old.push(m.voice); if (healing) return; healing = true;
    (async () => {
      await sleep(6000);
      while (old.length) {
        const id = old.pop(); let ok = false;
        while (document.hidden || cur || rec) await sleep(3000);
        try {
          const v = cleanVoice(await load(id));
          if (v && isWav(v)) ok = true;
          else if (v) { const { blob } = await blobToWav(new Blob([bytesOf(v)], { type: v.slice(5, v.indexOf(';')) })); if (blob.size <= MAX_BYTES) await x.net().set('voicew/' + id, await toURL(blob)); ok = true; }
        } catch (e) { console.warn('heal', e); }
        if (ok) store.set('vheal', [...store.get('vheal', []), id].slice(-120));
        await sleep(400);
      }
      healing = false;
    })();
  }

  /* ---------- التسجيل ---------- */
  let rec = null, asking = false;
  function pickType() {
    const can = t => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } };
    const mp4 = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/aac'], webm = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
    return (isWebKit ? [...mp4, ...webm] : [...webm, ...mp4]).find(can) || '';      // اللي الموبايل نفسه متأكد إنه يفكها
  }
  // لو الموبايل ده معرفش يفك تسجيله قبل كده: ناخد الصوت خام من المايك مع التسجيل
  function rawTap(stream) {
    try {
      const ac = audioCtx(), s = ac.createMediaStreamSource(stream), n = ac.createScriptProcessor(4096, 1, 1), parts = [];
      n.onaudioprocess = e => parts.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      s.connect(n); n.connect(ac.destination);
      return () => { try { s.disconnect(); n.disconnect(); } catch { } const a = new Float32Array(parts.reduce((t, p) => t + p.length, 0)); let o = 0; for (const p of parts) { a.set(p, o); o += p.length; } return { a, sr: ac.sampleRate }; };
    } catch { return null; }
  }
  async function startRec() {
    if (rec || asking) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { toast('المتصفح ده مش بيدعم تسجيل الصوت 😕 افتح اللعبة من كروم', 4000); return; }
    stopCur(); asking = true; recMode(true);
    // المايك اللايف مفتوح؟ نسجّل من نفس المايك (الآيفون بيقطع الأول لو فتحناه مرتين)، واللايف بيسكت لحد ما الرسالة تخلص
    const lt = x.live && x.live()?.track(); let stream;
    try { stream = lt ? new MediaStream([lt.clone()]) : await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) {
      asking = false; recMode(false);
      toast(e?.name === 'NotReadableError' ? 'المايك مشغول في تطبيق تاني 🎤 اقفله وجرّب' : e?.name === 'NotFoundError' ? 'مش لاقي مايك في الموبايل ده 😕' : 'لازم تسمح للعبة تستخدم المايك 🎤 من إعدادات المتصفح', 4000); return;
    }
    asking = false; if (lt) x.live().hold(true);
    const type = pickType(), chunks = []; let mr;
    try {
      mr = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : {});
      mr.ondataavailable = e => e.data.size && chunks.push(e.data);
      mr.onstop = () => finish(); mr.onerror = () => stopRec(false);
      rec = { mr, stream, chunks, t0: performance.now(), send: false, raw: store.get('vraw', false) ? rawTap(stream) : null };
      mr.start();
    } catch (e) { rec = null; stream.getTracks().forEach(t => t.stop()); recMode(false); x.live && x.live()?.hold(false); toast('المايك مرضيش يبدأ 😕 جرّب تاني (' + (e?.name || '?') + ')', 4000); return; }
    $('recBar').classList.remove('hide'); $('recTime').textContent = '0:00'; sfx('pop');
    rec.timer = setInterval(() => {
      if (!rec) return;
      const s = (performance.now() - rec.t0) / 1000;
      $('recTime').textContent = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
      if (s >= MAX_SEC) stopRec(true);
    }, 250);
  }
  function stopRec(send) { if (!rec) return; rec.send = send; clearInterval(rec.timer); try { rec.mr.state !== 'inactive' ? rec.mr.stop() : finish(); } catch { finish(); } }
  async function finish() {
    const r = rec; if (!r) return; rec = null; clearInterval(r.timer);
    const raw = r.raw && r.raw();
    r.stream.getTracks().forEach(t => t.stop()); recMode(false); x.live && x.live()?.hold(false);
    $('recBar').classList.add('hide');
    const dur = (performance.now() - r.t0) / 1000;
    if (!r.send) { toast('اتلغت 🗑️', 1200); return; }
    if (dur < .8) { toast('الرسالة قصيرة أوي، سجّل تاني 🎤'); return; }
    const slow = setTimeout(() => toast('بيبعت الرسالة الصوتية… ⏳', 4000), 1200);
    try {
      let blob = new Blob(r.chunks, { type: r.mr.mimeType || r.chunks[0]?.type || 'audio/mp4' }), w = null;
      try { w = await blobToWav(blob); }
      catch (e) { console.warn('toWav', e); store.set('vraw', true); if (raw && raw.a.length) { try { w = await toWav([raw.a], raw.sr); } catch { } } }
      if (w && w.peak < .002) { toast('المايك مسجّلش أي صوت 😕 اتأكد إن مفيش تطبيق تاني بيستخدمه وسجّل تاني', 4500); return; }
      if (w) blob = w.blob;
      if (!blob.size) { toast('التسجيل طلع فاضي 😕 سجّل تاني', 3500); return; }
      if (blob.size > MAX_BYTES) { toast('الرسالة كبيرة أوي 😅 خليها أقصر'); return; }
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      const url = await toURL(blob); if (!url) throw new Error('url');
      await x.net().set('voice/' + id, url);
      cache[id] = url;
      x.net().chat('🎤 رسالة صوتية', x.name(), { voice: id, dur: Math.round(dur) });
      x.sent(); sfx('pop');
      if (!w) toast('الرسالة اتبعتت، بس ممكن متشتغلش على الموبايل التاني. لو حصل سجّلها تاني 🎤', 5000);
    } catch (e) { console.warn('voice send', e); toast('الرسالة الصوتية متبعتتش 😕 شوف النت وسجّلها تاني', 4500); }
    finally { clearTimeout(slow); }
  }
  return { voiceEl, startRec, stopRec, busy: () => !!rec || asking };
}
