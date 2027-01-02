// 📺 التلفزيون: بث لايف رسمي لقنوات مصرية من يوتيوب + ريموت + القناة واحدة عند الاتنين (نسخة 91)
// الفيديو نفسه iframe يوتيوب رسمي ورا الـ canvas، والشاشة في اللعبة بتتخرم (شفافة) فالفيديو يبان مكانها بالظبط
// وأي حاجة قدام التلفزيون (شخصية، حيطة) بتغطيه طبيعي.
import * as THREE from 'three';
import { duckNow } from './audio.js?v=265';

// القنوات: بس البث الرسمي اللي القنوات نفسها منزلاه لايف على يوتيوب
// نسخة 263: بث ماسبيرو زمان ودراما وقف على يوتيوب، فبيشتغلوا من أشهر حلقاتهم (UULP + رقم القناة)، وبتعدّي للحلقة اللي بعدها بـ ⏭
// c = رقم القناة على يوتيوب (بيجيب اللايف الحالي حتى لو البث اتعاد)، v = رقم الفيديو اللايف (احتياطي)
export const CHANNELS = [
  { name: 'ماسبيرو زمان', sub: 'مسلسلات زمان', col: '#c99a3a', src: [{ p: 'UULPolf1L4k9OVGwzuwNkzEOLg' }, { p: 'UUolf1L4k9OVGwzuwNkzEOLg' }, { c: 'UColf1L4k9OVGwzuwNkzEOLg' }] },
  { name: 'ماسبيرو دراما', sub: 'دراما مصرية', col: '#8a5bd6', src: [{ p: 'UULPrIy5XTmRPwZPOlilXDWacA' }, { p: 'UUrIy5XTmRPwZPOlilXDWacA' }, { c: 'UCrIy5XTmRPwZPOlilXDWacA' }] },
  { name: 'القاهرة الإخبارية', sub: 'أخبار', col: '#d8433a', src: [{ v: 'AzJ2LvNa1Zs' }, { c: 'UCktyejXTxWaKfrgp1Oq7CMQ' }] },
  { name: 'إكسترا نيوز', sub: 'أخبار', col: '#3b7be0', src: [{ c: 'UC65F33K2cXk9hGDbOQYhTOw' }, { v: 'q2rR_I2R9Sg' }] },
  // قنوات أغاني (نسخة 108): بتشغّل أغاني المطرب نفسه من قناته الرسمية على يوتيوب (قايمة الفيديوهات اللي هو منزّلها)
  // p = قايمة "فيديوهات القناة" الرسمية (UU + رقم القناة)، ولو أغنية مقفول تشغيلها برّه يوتيوب بنعدّي للي بعدها
  { name: 'عمرو دياب', sub: 'أغاني', col: '#e0a020', sp: '5abSRg0xN1NV3gLbuvX24M', src: [{ p: 'UUpui0-2JqcAcII4ybpB1q3w' }] },
  { name: 'تامر عاشور', sub: 'أغاني', col: '#2fa3a0', sp: '5rCq30EbJ3DfZPKybGZj8F', src: [{ p: 'UUwDDThx-5fL0-q2_mcULC1Q' }] },
  { name: 'رامي صبري', sub: 'أغاني', col: '#d4508a', sp: '5LtHZB7vU02HtNoOzNcVhc', src: [{ p: 'UUgco-cyIo51X1QWSVvb_bSw' }] },
  { name: 'إليسا', sub: 'أغاني', col: '#b45ee0', sp: '68rvMwPL0yMbYR5cv0pzCR', src: [{ p: 'UUwVXB9hCnLiarr3pZLmnr2w' }] },
  // قناة البحث (نسخة 117): بتشغّل الفيديو اللي اخترتوه من بحث يوتيوب الرسمي، ومتزامنة بينكم
  { name: 'بحث يوتيوب', sub: 'بحث', col: '#e53935', search: true, src: [] },
];
const SCH = CHANNELS.findIndex(c => c.search);
// sp = رقم صفحة المطرب الرسمية على سبوتيفاي (نسخة 115): قنوات الأغاني بتشتغل من مشغّل سبوتيفاي الرسمي، ويوتيوب احتياطي
// أول أغنية في قناة الأغاني: نفس الرقم عند الاتنين لو قلّبوا في نفس الوقت تقريبًا (بيتغيّر كل 4 دقايق)
const songIdx = () => Math.floor(Date.now() / 240000) % 30;
const W = 480, H = 270;                       // مقاس الفيديو الأصلي (صغير عشان النت)
const WATCHING = new Set(['watch', 'sit']);
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function initTV(ctx) {
  const { scene, camera, world, canvas, sfx, toast } = ctx;
  const net = new Proxy({}, { get: (_, k) => { const n = ctx.net(); const v = n[k]; return typeof v === 'function' ? v.bind(n) : v; } });
  const N = CHANNELS.length;
  let ch = 0, chN = null, chBy = null;
  let api = null, apiState = 'none';            // none | loading | ok | fail
  let player = null, box = null, frame = null, srcI = 0, pstate = 'off'; // off | load | play | fail
  let switchT = 0, osdT = 0, idleT = 0, big = false, needTap = false, lastVol = -1, lastMut = null, lastCss = '', unmuteChk = 0, unmuteAt = 0, gen = 0, failT = 0, playerCh = -1, ready = false, loadT = 0, needPlay = false, withSnd = false, songErr = 0;
  const pressT = new Map();                      // char -> وقت الدوسة على الريموت

  /* ---------- الشاشة: خرم شفاف + شريط رقم القناة ---------- */
  const screenMesh = () => world.items.tv?.obj?.userData.screen;
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, blending: THREE.NoBlending, toneMapped: false, fog: false });
  const osdC = document.createElement('canvas'); osdC.width = 512; osdC.height = 288;
  const osdG = osdC.getContext('2d');
  const osdTex = new THREE.CanvasTexture(osdC); osdTex.colorSpace = THREE.SRGBColorSpace;
  const osd = new THREE.Mesh(new THREE.PlaneGeometry(1.42, .8), new THREE.MeshBasicMaterial({ map: osdTex, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
  osd.position.z = .004; osd.visible = false; osd.renderOrder = 2;
  let osdParent = null;
  function drawOsd() {
    const c = CHANNELS[ch];
    osdG.clearRect(0, 0, 512, 288);
    osdG.fillStyle = 'rgba(0,0,0,.62)'; rr(osdG, 18, 16, 250, 74, 16); osdG.fill();
    osdG.fillStyle = c.col; rr(osdG, 18, 16, 74, 74, 16); osdG.fill();
    osdG.fillStyle = '#fff'; osdG.textAlign = 'center'; osdG.textBaseline = 'middle';
    osdG.font = 'bold 46px Cairo, sans-serif'; osdG.fillText(String(ch + 1), 55, 55);
    osdG.textAlign = 'right'; osdG.font = 'bold 30px Cairo, sans-serif'; osdG.fillText(c.name, 258, 42);
    osdG.font = '600 20px Cairo, sans-serif'; osdG.fillStyle = '#ffd7d2'; osdG.fillText(c.search ? '🔍 من بحثكم' : (c.src[0].p ? (c.sp && musicSrc === 'sp' && spState !== 'fail' ? '🎵 سبوتيفاي • ' : c.sp ? '🎵 ' : '🎬 ') : '🔴 مباشر • ') + c.sub, 258, 72);
    osdTex.needsUpdate = true;
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* ---------- مكتبة يوتيوب الرسمية (بتتحمّل بس لما تحتاجها) ---------- */
  function loadApi() {
    if (api) return api;
    apiState = 'loading';
    api = new Promise(res => {
      if (window.YT && window.YT.Player) { apiState = 'ok'; return res(true); }
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev && prev(); apiState = 'ok'; res(true); };
      const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
      s.onerror = () => { apiState = 'fail'; api = null; res(false); };
      document.head.appendChild(s);
      setTimeout(() => { if (apiState === 'loading') { apiState = 'fail'; api = null; res(false); } }, 15000);
    });
    return api;
  }

  /* ---------- المشغّل ---------- */
  function ensureBox() {
    if (box) return;
    box = document.createElement('div'); box.id = 'tvbox';
    // مربع العرض الكبير عمره ما يفضل أسود فاضي: لو القناة لسه بتفتح أو واقفة بيقول كده ومعاه زرار القناة اللي بعدها (نسخة 263)
    const msg = document.createElement('div'); msg.className = 'tvmsg'; msg.innerHTML = '<b></b><span></span><button data-t="next">القناة اللي بعدها ▲</button>'; msg.querySelector('button').onclick = () => press(1); box.appendChild(msg); box.msg = msg;
    canvas.parentNode.insertBefore(box, canvas);   // قبل الـ canvas = وراه
    const bar = document.createElement('div'); bar.className = 'tvbigbar';
    bar.innerHTML = `<button data-t="prev">▼</button><b></b><button data-t="next">▲</button><button data-t="sprev" class="sg">⏮</button><button data-t="snext" class="sg">⏭</button><button data-t="find">🔍</button><button data-t="vdn">➖</button><button data-t="vup">➕</button><button data-t="snd">🔊</button><button data-t="close">✕</button>`;
    bar.onclick = e => { const t = e.target.closest('button')?.dataset.t; if (t === 'prev') press(-1); else if (t === 'next') press(1); else if (t === 'snd') soundTap(); else if (t === 'find') openSearch(); else if (t === 'close') setBig(false); else if (t === 'snext') songStep(1); else if (t === 'sprev') songStep(-1); else if (t === 'vup') volStep(1); else if (t === 'vdn') volStep(-1); };
    document.body.appendChild(bar); box.bar = bar;
  }
  function kill() {
    gen++;
    if (player) { try { player.destroy(); } catch { } }
    if (spCtl) { try { spCtl.destroy(); } catch { } }
    player = null; spCtl = null; spPaused = false; spPlaying = false; if (frame) { frame.remove(); frame = null; }
    if (box) box.querySelectorAll('.sphost').forEach(e => e.remove());
    pstate = 'off'; lastVol = -1; lastMut = null; needTap = false; needPlay = false; loadT = 0; ready = false;
  }
  async function start(sound = false) {
    kill();
    withSnd = sound;
    pstate = 'load';
    const g0 = ++gen;
    if (useSp()) return startSp(g0);
    const ok = await loadApi();
    if (g0 !== gen) return;
    if (!ok) { pstate = 'fail'; return; }
    ensureBox();
    playerCh = ch; ready = false;
    const s = CHANNELS[ch].src[srcI];
    if (!s) { pstate = 'fail'; return; }
    // ساكت الأول عشان الموبايل يسمح يشتغل لوحده؛ في العرض الكبير بصوت وبأزرار يوتيوب عشان دوسة واحدة تشغّله
    const q = `enablejsapi=1&autoplay=1&mute=${sound ? 0 : 1}&playsinline=1&controls=${sound ? 1 : 0}&disablekb=1&fs=0&rel=0&iv_load_policy=3&origin=${encodeURIComponent(location.origin)}`;
    frame = document.createElement('iframe');
    frame.width = W; frame.height = H; frame.title = CHANNELS[ch].name;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = s.p ? `https://www.youtube.com/embed/videoseries?list=${s.p}&index=${songIdx()}&loop=1&${q}` : s.c ? `https://www.youtube.com/embed/live_stream?channel=${s.c}&${q}` : `https://www.youtube.com/embed/${s.v}?${q}`;
    box.appendChild(frame);
    songErr = 0;
    const next = () => { if (ch !== playerCh) return; srcI++; tune(); };
    // أغنية مقفولة برّه يوتيوب أو مش متاحة: نعدّي للأغنية اللي بعدها، ولو كتير ورا بعض يبقى القناة مش شغالة
    const skip = p => { const cs = CHANNELS[ch].src[srcI]; if (cs && cs.p && songErr < 8) { songErr++; try { p.nextVideo(); return; } catch { } } next(); };
    player = new window.YT.Player(frame, {
      events: {
        onReady: e => {
          ready = true;
          if (ch !== playerCh) return;
          let d = {}; try { d = e.target.getVideoData() || {}; } catch { }
          if (d.isPlayable === false) return skip(e.target);
          try { if (CHANNELS[ch].src[srcI]?.p) e.target.setLoop(true); e.target.playVideo(); } catch { }
          applySound(true);
        },
        onStateChange: e => {
          if (ch !== playerCh) return;
          if (e.data === 1) { pstate = 'play'; needPlay = false; songErr = 0; }
          if (e.data === 2) { pauseAt = performance.now(); pauseBig = big; }
          if (e.data === 2 && !back && !document.hidden && !big && !lastMut && performance.now() - unmuteAt < 3500) {          // المتصفح وقّفه عشان الصوت ← نكمّله ساكت ونطلب دوسة
            needTap = true; autoMut = performance.now(); try { e.target.mute(); e.target.playVideo(); } catch { } lastMut = true;
          }
        },
        onError: e => skip(e.target),
      },
    });
  }
  // تقليب القناة: لو المشغّل موجود بنغيّر الفيديو جوّاه (الآيفون بيفتكر إنك سمحت بالصوت)، غير كده مشغّل جديد
  /* ---------- سبوتيفاي (مشغّل سبوتيفاي الرسمي اللي بيتحط في المواقع) ---------- */
  let spApi = null, spState = 'none', spCtl = null, spPaused = false, spPlaying = false;
  // نسخة 116: رجعنا يوتيوب لكل الناس بطلب محمد (سبوتيفاي جوه اللعبة على الآيفون بيشغّل 30 ثانية بس)؛ الكود متساب مقفول
  const SPOTIFY_ON = false;
  let musicSrc = SPOTIFY_ON && localStorage.getItem('tvMusic') === 'sp' ? 'sp' : 'yt';
  const useSp = () => SPOTIFY_ON && musicSrc === 'sp' && !!CHANNELS[ch].sp && spState !== 'fail';
  const spUri = () => `spotify:artist:${CHANNELS[ch].sp}`;
  function loadSp() {
    if (spState === 'ok') return Promise.resolve(spApi);
    if (spState === 'fail') return Promise.resolve(null);
    if (spApi) return spApi;
    spState = 'loading';
    spApi = new Promise(res => {
      window.onSpotifyIframeApiReady = a => { spState = 'ok'; spApi = a; res(a); };
      const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true;
      s.onerror = () => { spState = 'fail'; spApi = null; res(null); };
      document.head.appendChild(s);
      setTimeout(() => { if (spState === 'loading') { spState = 'fail'; spApi = null; res(null); } }, 15000);
    });
    return spApi;
  }
  async function startSp(g0) {
    const a = await loadSp();
    if (g0 !== gen) return;
    if (!a) { start(withSnd); return; }                 // سبوتيفاي مش متاح: نرجع ليوتيوب
    ensureBox();
    playerCh = ch; ready = false;
    const wrap = document.createElement('div'); wrap.className = 'sphost'; box.appendChild(wrap); const host = document.createElement('div'); wrap.appendChild(host);   // سبوتيفاي بيستبدل host بالمشغّل
    try {
      a.createController(host, { uri: spUri(), width: 626, height: 352 }, c => {
        if (g0 !== gen) { try { c.destroy(); } catch { } return; }
        spCtl = c; frame = box.querySelector('iframe'); if (frame) { frame.title = CHANNELS[ch].name; frame.allow = 'autoplay; encrypted-media'; }
        c.addListener('ready', () => {
          if (g0 !== gen) return;
          ready = true; pstate = 'play'; needPlay = true; uiSnd = null;   // الكارت بيبان على الشاشة، والتشغيل محتاج دوسة غالبًا
          try { c.play(); } catch { }
        });
        c.addListener('playback_update', e => {
          const d = e && e.data || {};
          spPlaying = !d.isPaused;
          if (!d.isPaused) { needPlay = false; uiSnd = null; }
        });
      });
    } catch { spState = 'fail'; start(withSnd); }
  }
  function tune() {
    if (useSp() && spCtl && ready) {
      playerCh = ch; pstate = 'play'; needPlay = true; uiSnd = null;
      try { spCtl.loadEntity ? spCtl.loadEntity(spUri()) : spCtl.loadUri(spUri()); spCtl.play(); if (frame) frame.title = CHANNELS[ch].name; return; } catch { }
    }
    if (spCtl || useSp()) { start(withSnd || big); return; }
    const s = CHANNELS[ch].src[srcI];
    if (!s) { kill(); pstate = 'fail'; return; }
    if (player && ready && (s.v || s.p) && player.loadVideoById) {
      playerCh = ch; pstate = 'load'; loadT = 0; needPlay = false; songErr = 0;
      try {
        if (s.p) { player.loadPlaylist({ list: s.p, listType: 'playlist', index: songIdx() }); player.setLoop(true); }
        else player.loadVideoById(s.v);
        if (frame) frame.title = CHANNELS[ch].name; return;
      } catch { }
    }
    start(withSnd || big);
  }
  function applySound(force) {
    if (spCtl) {                                          // سبوتيفاي مفيهوش تحكم في الصوت من برّه: بنوقّفه لو الصوت المفروض صفر
      const off = targetVol() < .02;
      try { if (off && spPlaying) { spCtl.pause(); spPaused = true; } else if (!off && spPaused) { spCtl.resume(); spPaused = false; } } catch { }
      return;
    }
    if (!player || !player.setVolume) return;
    const v = targetVol();
    const mute = v < (ios ? .06 : .02) || farMute || needTap;
    const vol = Math.round(v * duckNow() * 20) * 5;   // بيوطى لما حد يتكلم في المايك (js/live.js)
    try {
      if (force || mute !== lastMut) {
        if (mute) player.mute(); else { player.unMute(); unmuteChk = 1.6; unmuteAt = performance.now(); }
        lastMut = mute;
      }
      if (force || vol !== lastVol) { player.setVolume(vol); lastVol = vol; }
    } catch { }
  }
  /* ---------- رجعت للعبة من الخلفية (نسخة 223) ----------
     الموبايل بيوقّف الفيديو. لو كان شغال وإنت طالع بيكمّل بصوته وعلى نفس العلو، ولو الموبايل رافض الصوت من غير لمسة
     الصورة بتفضل واقفة مكانها ويكمّل مع أول لمسة في أي حتة. عمره ما يشتغل ساكت، ولو إنت اللي موقّفه بيفضل واقف */
  let back = null, backN = 0, pauseAt = -1e9, pauseBig = false, autoMut = -1e9;
  const ask = (k, d) => { try { return player[k](); } catch { return d; } };
  document.addEventListener('visibilitychange', () => {
    backN++; if (!document.hidden) { if (back) comeBack(back, backN); return; }
    if (back || !player || !player.playVideo || !ready || pstate !== 'play' || !world.tv.on) return;   // back لسه موجود: طلع تاني قبل ما يكمّل
    // الآيفون بيوقّف الفيديو قبل ما الصفحة تستخبى بشوية. وإنت متقدرش توقّفه بإيدك غير في العرض الكبير
    const now = performance.now(), st = ask('getPlayerState', -9), stop = st !== 1 && st !== 3; if (stop && now - pauseAt > (pauseBig ? 1500 : 15000)) return;
    back = { p: player, ch, c: ask('getCurrentTime', 0), at: Date.now() - (stop ? now - pauseAt : 0), um: needTap && now - autoMut < 4000 };
  });
  async function comeBack(b, id) {
    const EV = ['touchend', 'pointerup', 'click', 'keydown'], live = b.ch !== SCH && !CHANNELS[b.ch].src[srcI]?.p;
    let quiet = 0, tapAt = -1e9, last = -1; const mine = () => id === backN && b === back, ok = () => mine() && player === b.p && !!world.tv.on;
    const tap = () => { if (!ok()) return; tapAt = performance.now(); try { if (quiet) player.unMute(); player.playVideo(); } catch { } };
    EV.forEach(e => addEventListener(e, tap, { capture: true, passive: true }));
    if (b.um) { b.um = false; needTap = false; lastMut = false; try { player.unMute(); } catch { } }   // اتكتم بالغلط وهو بيقف وإنت طالع
    for (let i = 0; ; i++) {
      await new Promise(r => setTimeout(r, i ? 400 : 150)); if (!ok()) break;
      if (!quiet && (!i || (i < 3 || i === 5) && ask('getPlayerState', -9) !== 1)) try { player.playVideo(); } catch { }
      const c = ask('getCurrentTime', 0), on = ask('getPlayerState', -9) === 1 && last >= 0 && c > last + .05; last = c; if (!on) continue;
      if (lastMut === false && ask('isMuted', false) && quiet < 3) {                     // اشتغل ساكت: نوقّفه ونستنى اللمسة
        if (performance.now() - tapAt > 1500) { quiet++; try { player.pauseVideo(); } catch { } } continue;
      }
      lastVol = -1; const to = b.c + (Date.now() - b.at) / 1000;                          // اللايف: لنفس اللحظة اللي حبيبك شايفها
      if (live && b.ch === ch && to - c > 3) try { player.seekTo(to, true); } catch { }
      break;
    }
    EV.forEach(e => removeEventListener(e, tap, { capture: true })); if (mine()) back = null;
  }
  function soundTap() {
    needTap = false; unmuteAt = 0;
    if (!big) setBig(true);
    else { try { if (spCtl) spCtl.resume(); player && player.unMute(); player && player.playVideo(); lastMut = false; } catch { } }
  }
  let msgK = '';
  function bigMsg() {
    const bad = pstate === 'fail' || apiState === 'fail' && pstate !== 'play', k = ch + (bad ? apiState === 'fail' ? 'n' : 'f' : 'l'); if (k === msgK) return; msgK = k;
    const m = box.msg; m.querySelector('b').textContent = `${bad ? '📡' : '📺'} ${CHANNELS[ch].name}`;
    m.querySelector('span').textContent = !bad ? 'بتفتح…' : apiState === 'fail' ? 'مفيش نت ليوتيوب دلوقتي' : 'مش شغالة دلوقتي، قلّب القناة'; m.classList.toggle('bad', bad && apiState !== 'fail');
  }
  function setBig(on) {
    big = on; lastCss = '';
    if (on) ensureBox(); if (!box) return;
    document.body.classList.toggle('tvbig', on); msgK = ''; box.classList.toggle('big', on); box.bar.classList.toggle('on', on); box.bar.classList.toggle('music', isMusic() && !useSp());
    if (on) box.bar.querySelector('b').textContent = `${ch + 1} • ${CHANNELS[ch].name}`;
    // الآيفون مش بيسمح يشتغل بصوت إلا بدوسة على الفيديو نفسه: نفتحه بصوت وبزرار التشغيل بتاع يوتيوب
    if (on && (spCtl || useSp())) { if (!spCtl) start(true); toast('دوس ▶ في مشغّل سبوتيفاي، ولازم تكون عامل تسجيل دخول في سبوتيفاي على المتصفح ده عشان الأغنية تشتغل كاملة', 4200); return; }
    if (on && (pstate !== 'play' || needTap || lastMut || !withSnd)) { srcI = 0; start(true); toast('لو الفيديو واقف، دوس ▶ عليه مرة واحدة', 2600); }
  }

  /* ---------- القناة ---------- */
  function setChannel(i, by, n) {
    i = ((i % N) + N) % N;
    const changed = i !== ch || pstate === 'off' || pstate === 'fail';
    ch = i; chBy = by || null; if (n !== undefined) chN = n;
    switchT = .75; osdT = 2.2; drawOsd();
    if (box && big) box.bar.querySelector('b').textContent = `${ch + 1} • ${CHANNELS[ch].name}`;
    if (box) box.bar.classList.toggle('music', isMusic() && !useSp());
    if (changed) { srcI = 0; if (pstate !== 'off' || active()) tune(); }
  }
  function press(dir) {
    const it = world.items.tv; if (!it) return;
    pressT.set(ctx.me(), performance.now());
    sfx('switch', { at: { x: it.x, z: it.z }, vol: .5 });
    if (!world.tv.on) { ctx.setOn(true); }
    let i = ((ch + dir) % N + N) % N; const n = Date.now() % 1e9 + Math.random();
    if (i === SCH && !CHANNELS[SCH].src.length && dir) i = ((i + dir) % N + N) % N;   // قناة البحث فاضية: نعدّيها
    setChannel(i, net.uid, n);
    net.setShared('tvch', { i, n, by: net.uid });
    loadApi();
  }
  function onShared(k, v) {
    if (k === 'ytkey') { ytKey = typeof v === 'string' ? v : ''; srKeyUi(); return; }
    if (k === 'tvpick') {
      if (!v || !v.v || v.n === pickN) return;
      pickN = v.n; setPick(v.v, v.t);
      if (ch === SCH && v.by !== net.uid) { srcI = 0; if (pstate !== 'off' || active()) tune(); }
      return;
    }
    if (k === 'tvsong') {
      if (!v || v.n === songN || v.by === net.uid || v.ch !== ch) return;
      songN = v.n; const o = ctx.others().get(v.by); if (o) pressT.set(o.char, performance.now());
      if (pstate !== 'off') songGo(v.d > 0 ? 1 : -1);
      return;
    }
    if (k !== 'tvch' || !v || v.n === chN) return;
    if (v.by && v.by !== net.uid) { const o = ctx.others().get(v.by); if (o) pressT.set(o.char, performance.now()); }
    setChannel(v.i | 0, v.by, v.n);
  }

  /* ---------- مين شغّال؟ ---------- */
  const _p = new THREE.Vector3(), _q = new THREE.Vector3(), _n = new THREE.Vector3(), _v = new THREE.Vector3();
  function tvPos(out) { const s = screenMesh(); if (!s) return null; s.getWorldPosition(out); return out; }
  function distMe() { const m = ctx.me(); if (!m || !tvPos(_p)) return 99; return Math.hypot(m.pos.x - _p.x, m.pos.z - _p.z); }
  function active() {
    return !!(world.tv.on && ctx.home() && !ctx.powerOut() && ctx.me() && !document.hidden && distMe() < 21);
  }
  // الصوت بيوطى بالتدريج زي الحقيقة (نسخة 124، طلب محمد): أعلى صوت قدامه وبيقل كل ما تبعد،
  // الأوضة التانية أوطى، والباب المقفول بيكتمه، ولو وشك للتلفزيون أوضح من لو ضهرك ليه
  let smV = -1, farMute = false;
  function targetVol() {
    farMute = false;
    if (!ctx.sfxOn() || !active()) { smV = 0; return 0; }
    const m = ctx.me(), d = distMe();
    // نسخة 143 (طلب محمد): الصوت بيوصل المطبخ وآخر البيت أوطى بدل ما يختفي بعد 14 متر،
    // وكل ما تعلّي بالريموت يوصل لأبعد، ولو وطّيته يتسمع جنبه بس
    const reach = .45 + .55 * userVol;                               // 1 = أعلى صوت
    let v = d <= 1.5 ? 1 : 1 / (1 + (d - 1.5) * .13 / reach);        // 5م ≈ 0.69، 10م ≈ 0.48، 15م (المطبخ) ≈ 0.36
    v *= Math.min(1, Math.max(0, (20 - d) / 4));                     // برّه البيت بعيد خالص بيختفي
    const room = ctx.muffle ? ctx.muffle(m.pos.x, m.pos.z, _p.x, _p.z) : 1;
    v *= room;
    if (!ctx.inside(m.pos.x, m.pos.z)) v *= .5;
    if (!big) {                                                      // اتجاهك: ضهرك للتلفزيون = أوطى شوية
      const yaw = m.yaw || 0, dx = _p.x - m.pos.x, dz = _p.z - m.pos.z, L = Math.hypot(dx, dz) || 1;
      const dot = (Math.sin(yaw) * dx + Math.cos(yaw) * dz) / L;
      v *= .82 + .18 * (dot + 1) / 2;
    }
    // الآيفون مبيسمحش للعبة تغيّر درجة صوت يوتيوب: يا شغال يا مقفول، فبيفضل شغال في الصالة والمطبخ ويتقفل لو بينك وبينه باب مقفول أو بعدت قوي برّه
    if (ios && !big && (room < .5 || !ctx.inside(m.pos.x, m.pos.z) && (room < .9 || d > 12) || v * userVol < .18)) farMute = true;
    v *= .85 * userVol;
    smV = smV < 0 ? v : smV + (v - smV) * .45;                       // بيتغير بنعومة مش مرة واحدة
    return Math.abs(smV - v) < .01 ? v : smV;
  }
  // علّي ووطّي الصوت من الريموت (نسخة 109): بيتحفظ على الجهاز ده بس
  let userVol = (() => { const x = parseFloat(localStorage.getItem('tvVol')); return isNaN(x) ? 1 : Math.min(1, Math.max(0, x)); })(), iosVolTold = false;
  function volStep(d) {
    userVol = Math.round(Math.min(1, Math.max(0, userVol + d * .1)) * 10) / 10;
    localStorage.setItem('tvVol', userVol); uiVol = -1;
    pressT.set(ctx.me(), performance.now()); sfx('switch', { vol: .25 });
    applySound(true);
    if (spCtl && userVol > 0) toast('سبوتيفاي مبيسمحش للعبة تعلّي وتوطّي: استخدم صوت الجهاز، و➖ للآخر بيوقّف الأغنية', 3200);
    else if (ios && userVol > 0 && !iosVolTold) { iosVolTold = true; toast('على الآيفون: علّي ووطّي من زراير الموبايل نفسه، و➖ للآخر بيكتم التلفزيون', 3600); }
    else toast(userVol ? `🔊 صوت التلفزيون ${Math.round(userVol * 10)} من 10` : '🔇 التلفزيون مكتوم', 1400);
  }
  // أغنية تانية من نفس المطرب (قنوات الأغاني بس)، والتاني بيتنقل معاك لنفس الأغنية
  const isMusic = () => !!(CHANNELS[ch].src[0] && CHANNELS[ch].src[0].p);
  let songN = null;
  function songGo(d) {
    if (!player || !ready) return;
    try { if (d > 0) player.nextVideo(); else player.previousVideo(); } catch { }
    pstate = 'load'; loadT = 0; switchT = .45; osdT = 2.2; drawOsd();
  }
  function songStep(d) {
    if (!isMusic() || spCtl) return;
    pressT.set(ctx.me(), performance.now());
    const it = world.items.tv; sfx('switch', { at: it ? { x: it.x, z: it.z } : undefined, vol: .4 });
    songN = Date.now() % 1e9 + Math.random();
    net.setShared('tvsong', { d, ch, n: songN, by: net.uid });
    if (!player || !ready) { toast('استنى القناة تفتح الأول 🎵', 1600); return; }
    songGo(d);
  }
  /* ---------- بحث يوتيوب (YouTube Data API الرسمي بمفتاح محمد) ---------- */
  let ytKey = '', pickN = null;
  const dec = t => { try { return new DOMParser().parseFromString(t || '', 'text/html').documentElement.textContent || ''; } catch { return t || ''; } };
  function setPick(v, t) {
    const c = CHANNELS[SCH]; c.src = [{ v }];
    c.name = (t || 'بحث يوتيوب').slice(0, 40); uiCh = -1; drawOsd();
  }
  function pick(v, t) {
    setPick(v, t);
    pickN = Date.now() % 1e9 + Math.random();
    net.setShared('tvpick', { v, t: (t || '').slice(0, 80), n: pickN, by: net.uid });
    closeSearch();
    if (ch === SCH) { srcI = 0; pressT.set(ctx.me(), performance.now()); if (!world.tv.on) ctx.setOn(true); tune(); }
    else press(SCH - ch);
  }
  const sr = document.createElement('div'); sr.id = 'tvSearch'; sr.className = 'hide';
  sr.innerHTML = `<div class="srbox">
    <div class="srhead"><b>🔍 دوّر في يوتيوب</b><button class="x" data-s="close" aria-label="قفل">✕</button></div>
    <form class="srrow" data-s="form"><input type="search" enterkeyhint="search" placeholder="اكتب اسم أغنية أو فيديو" maxlength="80"><button type="submit">دوّر</button></form>
    <div class="srmsg"></div>
    <div class="srres"></div>
    <div class="srkey hide"><p>البحث محتاج «مفتاح يوتيوب» مرة واحدة بس (من Google Cloud). الصقه هنا وهيشتغل عندكم انتوا الاتنين:</p>
      <form class="srrow" data-s="key"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="مفتاح يوتيوب (بيبدأ بـ AIza)"><button type="submit">حفظ</button></form></div>
    <button class="srchg" data-s="chg">تغيير مفتاح يوتيوب</button>
  </div>`;
  document.body.appendChild(sr);
  const $s = q => sr.querySelector(q);
  function srKeyUi() { $s('.srkey').classList.toggle('hide', !!ytKey); $s('.srchg').classList.toggle('hide', !ytKey); $s('[data-s=form]').classList.toggle('hide', !ytKey); }
  function srMsg(t) { $s('.srmsg').textContent = t || ''; }
  function openSearch() { sr.classList.remove('hide'); srKeyUi(); srMsg(ytKey ? '' : ''); setTimeout(() => { const i = ytKey ? $s('[data-s=form] input') : $s('[data-s=key] input'); try { i.focus(); } catch { } }, 50); }
  function closeSearch() { sr.classList.add('hide'); try { document.activeElement && document.activeElement.blur(); } catch { } }
  sr.addEventListener('click', e => {
    if (e.target === sr) return closeSearch();
    const t = e.target.closest('[data-s]')?.dataset.s;
    if (t === 'close') closeSearch();
    else if (t === 'chg') { $s('.srkey').classList.remove('hide'); $s('.srchg').classList.add('hide'); $s('[data-s=key] input').value = ''; }
    const it = e.target.closest('.sritem'); if (it) pick(it.dataset.v, it.dataset.t);
  });
  $s('[data-s=key]').addEventListener('submit', e => {
    e.preventDefault();
    const k = $s('[data-s=key] input').value.trim();
    if (!/^AIza[0-9A-Za-z_-]{20,60}$/.test(k)) { srMsg('المفتاح ده شكله مش صح، لازم يبدأ بـ AIza. انسخه تاني من Google Cloud.'); return; }
    ytKey = k; net.setShared('ytkey', k); srKeyUi(); srMsg('اتحفظ ✅ دوّر على أي حاجة دلوقتي'); try { $s('[data-s=form] input').focus(); } catch { }
  });
  let srBusy = false;
  $s('[data-s=form]').addEventListener('submit', async e => {
    e.preventDefault();
    const q = $s('[data-s=form] input').value.trim(); if (!q || srBusy) return;
    if (!ytKey) { srKeyUi(); return; }
    srBusy = true; srMsg('بدوّر...'); $s('.srres').innerHTML = '';
    try {
      const u = 'https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=12&regionCode=EG&safeSearch=moderate&q=' + encodeURIComponent(q) + '&key=' + encodeURIComponent(ytKey);
      const r = await fetch(u); const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const why = (j.error && j.error.errors && j.error.errors[0] && j.error.errors[0].reason) || '', st = j.error && j.error.status;
        if (/quota/i.test(why)) srMsg('خلصتوا البحث المجاني بتاع النهاردة (حوالي 100 بحث في اليوم). جرّبوا بكرة 🙏');
        else if (/keyInvalid|badRequest/i.test(why) || st === 'INVALID_ARGUMENT') { srMsg('مفتاح يوتيوب مش شغال. دوس «تغيير مفتاح يوتيوب» وحط المفتاح الصح.'); $s('.srchg').classList.remove('hide'); }
        else if (/referer|ipRefererBlocked|forbidden|accessNotConfigured/i.test(why) || r.status === 403) srMsg('المفتاح موجود بس جوجل رافضه: اتأكد إنك فعّلت «YouTube Data API v3» وإن عنوان اللعبة مسموح في المفتاح.');
        else srMsg('البحث مش شغال دلوقتي، جرّب تاني كمان شوية.');
        return;
      }
      const items = (j.items || []).filter(x => x.id && x.id.videoId);
      if (!items.length) { srMsg('ملقيتش حاجة، جرّب كلام تاني.'); return; }
      srMsg('');
      const box2 = $s('.srres');
      for (const x of items) {
        const sn = x.snippet || {}, b = document.createElement('button'); b.className = 'sritem';
        b.dataset.v = x.id.videoId; b.dataset.t = dec(sn.title);
        const img = document.createElement('img'); img.loading = 'lazy'; img.alt = ''; img.src = (sn.thumbnails && (sn.thumbnails.medium || sn.thumbnails.default) || {}).url || '';
        const tx = document.createElement('span'); const tt = document.createElement('b'); tt.textContent = dec(sn.title); const cc = document.createElement('small'); cc.textContent = dec(sn.channelTitle) + (sn.liveBroadcastContent === 'live' ? ' • 🔴 مباشر' : '');
        tx.append(tt, cc); b.append(img, tx); box2.appendChild(b);
      }
    } catch { srMsg('مفيش نت أو البحث مش شغال دلوقتي.'); }
    finally { srBusy = false; }
  });

  const watching = c => c && c.root.visible && WATCHING.has(c.mode) && tvPos(_p) && Math.hypot(c.pos.x - _p.x, c.pos.z - _p.z) < 6.5;

  /* ---------- الريموت في الإيد ---------- */
  const remoteMat = new THREE.MeshStandardMaterial({ color: '#1c1d21', roughness: .45, metalness: .2 });
  function makeRemote() {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(.045, .018, .17), remoteMat); g.add(b);
    const bt = (c, x, z, r = .007) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .006, 8), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, .011, z); g.add(m); };
    bt('#e2574c', 0, .06, .009); bt('#ddd', -.011, .025); bt('#ddd', .011, .025); bt('#ddd', -.011, 0); bt('#ddd', .011, 0); bt('#7fc4ff', 0, -.035, .01);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  const remotes = new Map(), _rq = new THREE.Quaternion(), _rm = new THREE.Matrix4(), _rz = new THREE.Vector3();
  function placeRemote(c, on, t) {
    let r = remotes.get(c); if (c._fxd) on = false;   // إيديها مشغولة في هزار أو حضن
    if (!on) { if (r) { scene.remove(r); remotes.delete(c); } return; }
    if (!r) { r = makeRemote(); scene.add(r); remotes.set(c, r); }
    const yaw = c.yaw || 0, fx = Math.sin(yaw), fz = Math.cos(yaw);
    const pt = pressT.get(c), k = pt ? Math.max(0, 1 - (performance.now() - pt) / 650) : 0;
    // الدراع اليمين بيترفع ويوجّه الريموت ناحية التلفزيون وهو بيقلّب
    if (k > 0 && c.armIK && c.model) {
      const nb = c.model.getObjectByName('Bip01_Neck');
      if (nb) {
        nb.getWorldPosition(_q);
        const lx = Math.cos(yaw), lz = -Math.sin(yaw), up = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2);
        _v.set(_q.x + fx * (.28 + .14 * up) - lx * .14, _q.y - .38 + .2 * up, _q.z + fz * (.28 + .14 * up) - lz * .14);
        // الكف على جنب والصوابع حوالين الريموت (نسخة 150)
        try { if (c.grab) c.grab('R', _v, new THREE.Vector3(fx, .05, fz), new THREE.Vector3(lx, .35, lz), _n.set(-lx * .7, -.5, -lz * .7).normalize(), .62); else c.armIK('R', _v, _n.set(-lx * .7, -.5, -lz * .7).normalize()); } catch { }
      }
    }
    const hand = c.model && (c._tvHand !== undefined && c._tvHandM === c.model ? c._tvHand : (c._tvHandM = c.model, c._tvHand = c.model.getObjectByName('Bip01_R_Hand') || null));
    // الريموت جوه الكف بالظبط وبيمشي مع اتجاه الصوابع
    if (hand && c.palm && c.palm('R', _v, _rq)) {
      c.grip('R', .62); _q.set(1, 0, 0).applyQuaternion(_rq); _n.set(0, 1, 0).applyQuaternion(_rq);
      _v.addScaledVector(_n, -.012); r.position.copy(_v).addScaledVector(_q, .02);
      _rm.lookAt(_q, _rz, _n); r.quaternion.setFromRotationMatrix(_rm); return;
    }
    if (hand) { hand.getWorldPosition(_v); r.position.copy(_v).add(_q.set(fx * .05, -.01, fz * .05)); }
    else r.position.set(c.pos.x + fx * .3 - Math.cos(yaw) * .12, c.pos.y + .68, c.pos.z + fz * .3 + Math.sin(yaw) * .12);
    r.rotation.set(-.35 - k * .6, yaw, 0, 'YXZ');
  }

  /* ---------- لوحة الريموت على الشاشة ---------- */
  const ui = document.createElement('div'); ui.id = 'tvRemote'; ui.className = 'hide';
  // نسخة 143 (طلب محمد): الريموت شريط رفيع بالعرض تحت، وبيصغر لوحده لزرار صغير في الركن لو سبته كام ثانية
  ui.innerHTML = `<div class="tvch" data-t="ch"><b>1</b><span></span></div>
    <button data-t="prev" aria-label="القناة اللي قبلها">▼</button>
    <button data-t="next" aria-label="القناة اللي بعدها">▲</button>
    <button data-t="msrc" class="xs2 msrc hide" aria-label="غيّر مصدر الأغاني"></button>
    <span class="tvrow song"><button data-t="sprev" class="xs" aria-label="الأغنية اللي فاتت">⏮</button><button data-t="snext" class="xs" aria-label="أغنية تانية">⏭</button></span>
    <span class="tvrow"><button data-t="vdn" class="xs" aria-label="وطّي الصوت">−</button><button data-t="vup" class="xs" aria-label="علّي الصوت">+</button></span>
    <button data-t="find" class="sm find" aria-label="دوّر في يوتيوب">🔍</button>
    <button data-t="big" class="sm" aria-label="اتفرج كبير">⛶</button>
    <button data-t="snd" class="sm hide" aria-label="شغّل بالصوت">▶</button>
    <button data-t="min" class="xs min" aria-label="صغّر الريموت">✕</button>
    <i class="tvvol"></i>`;
  let uiTouch = 0, uiMini = false;
  const setMini = on => { uiMini = on; ui.classList.toggle('mini', on); };
  ui.addEventListener('pointerdown', () => { uiTouch = performance.now(); }, true);
  ui.onclick = e => {
    const t = e.target.closest('button,.tvch')?.dataset.t; if (!t) return;
    uiTouch = performance.now();
    if (uiMini) { setMini(false); return; }                    // الدوسة على الزرار الصغير بتفتح الريموت بس
    if (t === 'ch' || t === 'min') { setMini(true); return; }
    if (t === 'next') press(1); else if (t === 'prev') press(-1);
    else if (t === 'big') { if (!world.tv.on) press(0); setBig(!big); }
    else if (t === 'snd') soundTap();
    else if (t === 'snext') songStep(1); else if (t === 'sprev') songStep(-1);
    else if (t === 'vup') volStep(1); else if (t === 'vdn') volStep(-1);
    else if (t === 'msrc') switchSrc();
    else if (t === 'find') openSearch();
  };
  document.body.appendChild(ui);
  function switchSrc() {
    musicSrc = musicSrc === 'sp' ? 'yt' : 'sp'; localStorage.setItem('tvMusic', musicSrc); uiCh = -1;
    pressT.set(ctx.me(), performance.now()); sfx('switch', { vol: .3 });
    toast(musicSrc === 'sp' ? '🟢 الأغاني من سبوتيفاي: لازم تسجيل دخول في سبوتيفاي على المتصفح ده عشان الأغاني تبقى كاملة، غير كده 30 ثانية بس' : '▶ الأغاني من يوتيوب (فيه إعلانات)', 3800);
    if (isMusic()) { srcI = 0; start(withSnd || big); }
  }
  let uiShown = false, uiCh = -1, uiSnd = null, uiVol = -1;

  /* ---------- كل فريم ---------- */
  function homography(P) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = P;
    const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dx2 * dy1; if (Math.abs(den) < 1e-9) return null;
    const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
    const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
    const f = n => +n.toFixed(6);
    return `matrix3d(${f(a / W)},${f(d / W)},0,${f(g / W)},${f(b / H)},${f(e / H)},0,${f(h / H)},0,0,1,0,${f(x0)},${f(y0)},0,1)`;
  }
  const CORN = [[-.5, .5], [.5, .5], [.5, -.5], [-.5, -.5]], P8 = new Array(8);
  let parked = false;
  function layout() {
    if (!box) return;
    let css;
    if (big) {
      parked = false; const vw = innerWidth, vh = innerHeight, s = Math.min(vw * .94 / W, vh * .62 / H);
      const top = vh * .4 - H * s / 2;
      css = `translate(${((vw - W * s) / 2).toFixed(1)}px,${top.toFixed(1)}px) scale(${s.toFixed(4)})`;
      box.bar.style.top = (top + H * s + 10).toFixed(0) + 'px';
    } else {
      const s = screenMesh(); if (!s) return;
      camera.updateMatrixWorld(); s.updateWorldMatrix(true, false);
      const cw = canvas.clientWidth || innerWidth, chh = canvas.clientHeight || innerHeight;
      let ok = true; const gp = s.geometry.parameters, gw = gp.width + .012, gh = gp.height + .012;   // مقاس الشاشة نفسها وسنة زيادة ورا الإطار (كان ثابت على مقاس التلفزيون القديم)
      for (let i = 0; i < 4; i++) {
        _v.set(CORN[i][0] * gw, CORN[i][1] * gh, 0).applyMatrix4(s.matrixWorld);
        _q.copy(_v).applyMatrix4(camera.matrixWorldInverse); if (_q.z > -camera.near) { ok = false; break; }
        _v.project(camera);
        P8[i * 2] = (_v.x + 1) / 2 * cw; P8[i * 2 + 1] = (1 - _v.y) / 2 * chh;
      }
      css = ok ? homography(P8) : null;
      // لو الشاشة برا الكادر، الفيديو يفضل جوه الشاشة (مستخبي ورا اللعبة) عشان الموبايل ميوقفوش
      // بنركنه بس لو الشاشة كلها برا الكادر: لو طرفها باين لازم الفيديو يفضل وراه (نسخة 251)
      if (css) { const x = [P8[0], P8[2], P8[4], P8[6]], y = [P8[1], P8[3], P8[5], P8[7]]; if (Math.max(...x) < 6 || Math.max(...y) < 6 || Math.min(...x) > cw - 6 || Math.min(...y) > chh - 6) css = null; }
      parked = !css;
      if (!css) css = 'translate(8px,8px) scale(0.25)';
    }
    if (css !== lastCss) { box.style.transform = css; lastCss = css; }
  }
  // بيرجع true لو الشاشة بترسم حاجة التلفزيون الحقيقي (تشويش/تحميل/قناة واقفة)
  function draw(t, scr) {
    if (apiState === 'fail' && pstate !== 'play') return false;     // مفيش نت ليوتيوب: الرسوم القديمة
    const { ctx: g, canvas: c, texture } = scr, w = c.width, h = c.height;
    if (pstate === 'off' && !active()) {                             // محدش قريب: كارت القناة بس (من غير نت)
      const k = CHANNELS[ch];
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, k.col); gr.addColorStop(1, '#101218'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'bold 40px Cairo, sans-serif'; g.fillText(String(ch + 1), w / 2, h / 2 - 22);
      g.font = 'bold 20px Cairo, sans-serif'; g.fillText(k.name, w / 2, h / 2 + 20);
      g.font = '600 13px Cairo, sans-serif'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('🔴 مباشر', w / 2, h / 2 + 46);
    } else if (needPlay && pstate === 'load') {
      g.fillStyle = '#101218'; g.fillRect(0, 0, w, h);
      g.fillStyle = CHANNELS[ch].col; g.beginPath(); g.arc(w / 2, h / 2 - 16, 24, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w / 2 - 8, h / 2 - 30); g.lineTo(w / 2 + 13, h / 2 - 16); g.lineTo(w / 2 - 8, h / 2 - 2); g.fill();
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 15px Cairo, sans-serif';
      g.fillText(`${ch + 1} ${CHANNELS[ch].name}: دوس ⛶ وشغّل`, w / 2, h / 2 + 30);
    } else if (switchT > 0 || pstate === 'load' || pstate === 'off') {
      const im = g.createImageData(w >> 1, h >> 1), d = im.data;
      for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255 | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      g.putImageData(im, 0, 0); g.drawImage(c, 0, 0, w >> 1, h >> 1, 0, 0, w, h);
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, h - 40, w, 40);
      g.fillStyle = '#fff'; g.font = 'bold 22px Cairo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(`${ch + 1}  ${CHANNELS[ch].name}`, w / 2, h - 20);
    } else if (pstate === 'fail') {
      g.fillStyle = '#15161b'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'bold 20px Cairo, sans-serif'; g.fillText(`📡 ${CHANNELS[ch].name}`, w / 2, h / 2 - 16);
      g.font = '600 15px Cairo, sans-serif'; g.fillStyle = '#bbb'; g.fillText('مش شغالة دلوقتي، قلّب القناة', w / 2, h / 2 + 16);
    } else return true;
    texture.needsUpdate = true;
    return true;
  }
  function update(dt, t, tvLight) {
    const s = screenMesh();
    const act = active();
    // تحميل وإيقاف حسب القرب (عشان النت): بيتقفل بعد 20 ثانية بعيد
    if (act) { idleT = 0; if (pstate === 'off') start(); else if (pstate === 'fail' && apiState !== 'fail' && (failT += dt) > 30) { failT = 0; srcI = 0; start(); } }
    else if (pstate !== 'off') { idleT += dt; if (idleT > 20 || !world.tv.on || ctx.powerOut() || document.hidden) { kill(); if (big) setBig(false); } }
    if (switchT > 0) switchT -= dt;
    if (pstate === 'load' && (player || spCtl)) { if ((loadT += dt) > 6 && !needPlay) { needPlay = true; uiSnd = null; } } else if (pstate !== 'load') loadT = 0;
    if (osdT > 0) osdT -= dt;
    if (unmuteChk > 0 && (unmuteChk -= dt) <= 0 && player && !lastMut) {
      try { if (player.isMuted && player.isMuted()) { needTap = true; lastMut = true; } } catch { }
    }
    const showVideo = world.tv.on && pstate === 'play' && switchT <= 0 && act;
    if (s) {
      const want = showVideo && (big || !parked) ? holeMat : world.tv.mat;
      if (s.material !== want) s.material = want;
      if (osdParent !== s) { osdParent && osdParent.remove(osd); s.add(osd); osdParent = s; }
      osd.visible = world.tv.on && osdT > 0 && act;
      if (osd.visible) osd.material.opacity = Math.min(1, osdT / .4);
    }
    if (box) { layout(); if (big) bigMsg(); }
    if ((player || spCtl) && (t * 4 | 0) !== ((t - dt) * 4 | 0)) applySound(false);
    // نور الشاشة على الأوضة
    if (tvLight && s && tvPos(_p)) {
      s.getWorldDirection(_n);
      tvLight.position.set(_p.x + _n.x * .8, _p.y + .1, _p.z + _n.z * .8);
      const on = world.tv.on && !ctx.powerOut();
      const flick = showVideo ? .75 + Math.sin(t * 1.7) * .12 + Math.sin(t * 5.3 + 1) * .08 + Math.sin(t * 13.1) * .05 : .9 + Math.sin(t * 7) * .25;
      tvLight.intensity = on ? (ctx.night() ? 2.6 : 1.6) * flick : 0;
      tvLight.distance = ctx.night() ? 6.5 : 5;
      tvLight.color.set(showVideo ? CHANNELS[ch].col : '#8fc4ff').lerp(_tmpC.set('#cfe3ff'), .55);
    }
    // الريموت
    const me = ctx.me();
    const chars = [me, ...[...ctx.others().values()].filter(o => o.data?.on).map(o => o.char)].filter(Boolean);
    const watchers = ctx.home() ? chars.filter(watching) : [];
    let holder = null;
    if (watchers.length === 1) holder = watchers[0];
    else if (watchers.length > 1) holder = watchers.find(c => (c === me ? net.uid : [...ctx.others()].find(([, o]) => o.char === c)?.[0]) === chBy) || watchers[0];
    chars.forEach(c => placeRemote(c, c === holder, t));
    remotes.forEach((r, c) => { if (!chars.includes(c)) placeRemote(c, false, t); });
    // لوحة الريموت تظهر وانت قاعد قدام التلفزيون
    const show = watching(me) && ctx.home() && !(ctx.uiBusy && ctx.uiBusy());
    if (show !== uiShown) { ui.classList.toggle('hide', !show); uiShown = show; if (show) { setMini(false); uiTouch = performance.now(); } if (!show && big) setBig(false); if (!show) closeSearch(); }
    if (show && uiCh !== ch) { uiCh = ch; ui.querySelector('.tvch b').textContent = world.tv.on ? ch + 1 : '⏻'; ui.querySelector('.tvch span').textContent = CHANNELS[ch].name; ui.querySelector('.song').classList.toggle('hide', !isMusic() || useSp()); if (box) box.bar.classList.toggle('music', isMusic() && !useSp());
      const ms = ui.querySelector('.msrc'); ms.classList.toggle('hide', !isMusic() || !SPOTIFY_ON); ms.textContent = useSp() ? 'سبوتيفاي' : 'يوتيوب'; ms.classList.toggle('sp', useSp()); }
    if (show && uiVol !== userVol) { uiVol = userVol; const k = Math.round(userVol * 10); ui.querySelector('.tvvol').style.setProperty('--v', k * 10 + '%'); ui.querySelector('.tvvol').title = k; }
    const ask = needTap || needPlay;
    if (show && uiSnd !== ask) { uiSnd = ask; ui.querySelector('[data-t=snd]').classList.toggle('hide', !ask); ui.querySelector('[data-t=big]').classList.toggle('pulse', ask); }
    // بعد 5 ثواني من غير ما تلمسه بيصغر (إلا لو محتاج دوسة تشغيل أو البحث مفتوح)
    if (show && !uiMini && !ask && !big && performance.now() - uiTouch > 5000 && document.getElementById('tvSearch')?.classList.contains('hide') !== false) setMini(true);
    if (show && uiMini && ask) setMini(false);
  }
  const _tmpC = new THREE.Color();
  function onOff(on) { uiCh = -1; if (!on) { kill(); if (big) setBig(false); osdT = 0; } else { switchT = .75; osdT = 3.2; drawOsd(); uiCh = -1; } }

  return {
    update, draw, onShared, press, onOff,
    fake: () => apiState === 'fail',
    openBig: () => { if (!world.tv.on) press(0); setBig(true); },
    real: () => pstate === 'play' && world.tv.on && lastMut === false,
    dbg: () => ({ sp: spState, spCtl: !!spCtl, spPlaying, musicSrc, pl: (() => { try { return player && player.getPlaylistId && player.getPlaylistId(); } catch { } })(), songErr, pstate, apiState, srcI, ch, src: frame && frame.src, css: lastCss, big, remotes: remotes.size, needTap, needPlay, withSnd, vol: lastVol, mut: lastMut, tv: (() => { const v = targetVol(); return +v.toFixed(3); })(), smV: +smV.toFixed(3), farMute, ios, hole: screenMesh() && screenMesh().material === holeMat }),
    channel: () => ch, CHANNELS,
  };
}
