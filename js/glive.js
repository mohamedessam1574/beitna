// 🎙️ مايك الشلة (نسخة 179): كلكم بتسمعوا بعض في بيت الصحاب، لحد 6.
// كل اتنين بينهم مكالمة WebRTC لوحدها من موبايل لموبايل (من غير سيرفر ومن غير حساب)، ومبتتفتحش غير لما حد فيهم يفتح المايك.
//   gm/{uid} = { s، on، k: المفتاح العلني، d، rq: { uid: «ابدأ معايا من جديد» } }   gs/{من}/{لمين} = { sid, k, sdp, ic }
// اللي مش قادر يوصل مباشر بيسمع متشفّر عن طريق بيت اللعبة: الصوت بيتبعت مرة واحدة للكل في ga/{uid}/{0..3} بمفتاح بيتسلّم لكل واحد لوحده في gk/{من}/{لمين}
export function initGLive(x) {
  const { iceServers, tune, worklet, filt, adEnc, adDec, can, b64, un64, rms, rnd, now, OPUS_E, OPUS_D, MIC, RATE, FR, GROUP, TEST, BTN, CSS, onAudioNew, audioCtx, liveMode, duck, sfx } = x.kit;
  const net = () => x.net(), me = net().uid, S = rnd() + rnd();
  const mine = { on: false, track: null, stream: null, lvl: 0, nf: .004, talk: -1e9 };
  const LS = new Map();   // uid -> وصلة مع واحد من صحابك
  let asking = false, held = false, linked = false, dec = false, needTap = false, aloneT = 0, ctxT = 0, ice = null, iceT = 0;
  const talkMe = () => now() - mine.talk < 450, talks = L => now() - L.talk < 450, up = L => !!(L.C && L.C.ok), offers = L => me < L.uid;

  /* ---------- المفاتيح ---------- */
  let keys = null, pub = null, gk = null, gkRaw = null; const rq = {};
  const ready = (async () => {
    dec = await can('AudioDecoder', OPUS_D);
    try {
      keys = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']); pub = b64(new Uint8Array(await crypto.subtle.exportKey('raw', keys.publicKey)));
      gkRaw = crypto.getRandomValues(new Uint8Array(16)); gk = await crypto.subtle.importKey('raw', gkRaw, 'AES-GCM', false, ['encrypt']);
    } catch { }
  })();
  const pairKey = L => {
    if (!keys || typeof L.info.k !== 'string') return Promise.resolve(null);
    if (L.kOf !== L.info.k) { L.kOf = L.info.k; L.kP = crypto.subtle.importKey('raw', un64(L.kOf), { name: 'ECDH', namedCurve: 'P-256' }, false, []).then(p => crypto.subtle.deriveKey({ name: 'ECDH', public: p }, keys.privateKey, { name: 'AES-GCM', length: 128 }, false, ['encrypt', 'decrypt'])).catch(() => null); }
    return L.kP;
  };
  async function handKey(L) {   // المفتاح لصاحب مش واصل مباشر
    if (L.given === L.info.k) return; L.given = L.info.k; await ready; const k = await pairKey(L); if (!k || !gkRaw) return;
    const iv = crypto.getRandomValues(new Uint8Array(12)), e = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, gkRaw)), all = new Uint8Array(12 + e.length); all.set(iv); all.set(e, 12); net().set(`gk/${me}/${L.uid}`, b64(all));
  }

  async function publish() { await ready; net().set('gm/' + me, { s: S, on: mine.on ? 1 : 0, k: pub, d: dec ? 1 : 0, ...(Object.keys(rq).length ? { rq } : {}) }); }
  net().onLink(ok => { linked = ok; if (!ok) return; ['gm/', 'gs/', 'ga/', 'gk/'].forEach(p => net().bye(p + me)); publish(); });

  /* ---------- وصلة مع كل واحد ---------- */
  function link(p) {
    const L = { uid: p.uid, name: p.name, g: p.g, info: {}, C: null, offs: [], fails: 0, nextTry: 0, downT: 0, wantT: 0, idleT: 0, ask: 0, lvl: 0, nf: .004, talk: -1e9, goneT: 0, sigQ: Promise.resolve(), P: { last: 0, node: null, dec: null, q: Promise.resolve(), fl: {}, lvl: 0, t: -1e9 } };
    const a = L.aud = document.createElement('audio'); a.autoplay = true; a.setAttribute('playsinline', ''); a.style.display = 'none'; document.body.appendChild(a);
    L.offs.push(net().on('gm/' + p.uid, v => {
      const was = L.info; L.info = v || {};
      if (was.s && L.info.s !== was.s) { drop(L); airReset(L); L.fails = 0; L.nextTry = 0; L.given = null; }
      if (L.info.on && !was.on) { L.nextTry = 0; if (!mine.on) say(`${L.name} ${L.g === 'f' ? 'فاتحة' : 'فاتح'} المايك`, 5000); sfx('pop'); }
      const r = L.info.rq && L.info.rq[me]; if (r !== L.rq0) { const first = L.rq0 === undefined && !was.s; L.rq0 = r; if (!first && r && offers(L) && (!L.C || now() - L.C.t0 > 3000)) { L.nextTry = 0; drop(L); } }
    }), net().on(`gs/${p.uid}/${me}`, v => { L.sigQ = L.sigQ.then(() => sig(L, v)).catch(e => console.warn('glive sig', e)); }));
    LS.set(p.uid, L); return L;
  }
  function unlink(L) { L.offs.forEach(f => f && f()); L.airOff && L.airOff(); drop(L); airReset(L); try { L.P.node && L.P.node.disconnect(); } catch { } L.aud.remove(); LS.delete(L.uid); mark(x.tagOf(L.uid), false); }
  function drop(L) { const c = L.C; L.C = null; if (!c) return; c.dead = true; try { c.pc.onicecandidate = c.pc.ontrack = c.pc.onconnectionstatechange = null; c.pc.close(); } catch { } L.aud.srcObject = null; if (c.ok) L.downT = now(); }
  async function make(L, sid) {
    drop(L); const c = L.C = { sid, t0: now(), ok: false, dead: false, sent: false, ice: [], n: 0, got: new Set(), tx: null, pc: null, s: L.info.s };
    if (!ice || now() - iceT > 36e5) { iceT = now(); ice = iceServers(); } const servers = await ice; if (c.dead) return null;
    const pc = c.pc = new RTCPeerConnection({ iceServers: servers, bundlePolicy: 'max-bundle' });
    pc.onicecandidate = e => { if (!e.candidate || TEST.includes('noice')) return; const j = JSON.stringify(e.candidate); c.sent ? net().set(`gs/${me}/${L.uid}/ic/${c.n++}`, j) : c.ice.push(j); };
    pc.ontrack = e => { c.rx = e.receiver; L.aud.srcObject = new MediaStream([e.track]); hear(L); };
    pc.onconnectionstatechange = () => {
      const s = pc.connectionState; if (c.dead) return;
      if (s === 'connected') { clearTimeout(c.lost); c.lost = 0; if (!c.ok) { c.ok = true; L.fails = 0; } hear(L); }
      else if (s === 'failed') broke(L, c); else if (s === 'disconnected' && !c.lost) c.lost = setTimeout(() => { c.lost = 0; if (pc.connectionState !== 'connected') broke(L, c); }, 1800);
    };
    return c;
  }
  function broke(L, c) { if (c !== L.C) return; const was = c.ok; drop(L); if (!was) { L.fails++; L.nextTry = now() + Math.min(45000, 2500 * L.fails * L.fails); } else L.nextTry = 0; if (!offers(L)) askAgain(L); }
  const askAgain = L => { if (now() - L.ask > 7000) { L.ask = now(); rq[L.uid] = Math.round(now()); publish(); } };
  function send(L, c, k) { const ic = {}; c.ice.forEach(j => (ic[c.n++] = j)); c.ice = []; c.sent = true; net().set(`gs/${me}/${L.uid}`, { to: c.s || '', sid: c.sid, k, sdp: tune(c.pc.localDescription.sdp).replace('maxaveragebitrate=40000', 'maxaveragebitrate=28000'), ...(c.n ? { ic } : {}) }); }
  const putMic = c => { try { c.tx.replaceTrack(mine.track).catch(() => { }); } catch { } };
  async function call(L) {
    try {
      const c = await make(L, rnd()); if (!c) return;
      c.tx = c.pc.addTransceiver('audio', { direction: 'sendrecv' }).sender; putMic(c);
      const o = await c.pc.createOffer(); if (c.dead) return; await c.pc.setLocalDescription(o); if (!c.dead) send(L, c, 'o');
    } catch (e) { console.warn('glive call', e); L.C && broke(L, L.C); }
  }
  async function sig(L, v) {
    if (!v || (v.to && v.to !== S) || typeof v.sdp !== 'string') return; let c = L.C;
    if (v.k === 'o' && !offers(L) && (!c || c.sid !== v.sid)) {
      if (L.lastSid === v.sid) return; L.lastSid = v.sid; c = await make(L, v.sid); if (!c) return;
      await c.pc.setRemoteDescription({ type: 'offer', sdp: v.sdp }); if (c.dead) return; c.set = true;
      const t = c.pc.getTransceivers()[0]; t.direction = 'sendrecv'; c.tx = t.sender; putMic(c);
      const a = await c.pc.createAnswer(); if (c.dead) return; await c.pc.setLocalDescription(a); if (c.dead) return; send(L, c, 'a');
    } else if (v.k === 'a' && c && c.sid === v.sid && !c.set && c.sent) { c.set = true; await c.pc.setRemoteDescription({ type: 'answer', sdp: v.sdp }); }
    if (!c || c.dead || c.sid !== v.sid || !c.set || TEST.includes('noice')) return;
    for (const [i, j] of Object.entries(v.ic || {})) { if (c.got.has(i)) continue; c.got.add(i); try { await c.pc.addIceCandidate(JSON.parse(j)); } catch { } if (c.dead) return; }
  }
  function hear(L) { const a = L.aud; if (!a.srcObject) return; const p = a.play(); if (p && p.then) p.then(() => { needTap = false; }, e => { if (e && e.name === 'NotAllowedError') needTap = true; }); }
  ['pointerdown', 'touchend'].forEach(ev => document.addEventListener(ev, () => { for (const L of LS.values()) if (L.aud.srcObject && (needTap || L.aud.paused)) hear(L); }, { passive: true, capture: true }));

  /* ---------- الطريق الاحتياطي: صوتي بيتبعت مرة واحدة لكل اللي مش واصلين ---------- */
  const A = { on: false, busy: false, live: false, frames: [], raw: [], n: 0, gate: 0, pre: null, st: { p: 0, i: 0 }, fl: {}, t: 0 };
  async function airOn() {
    if (A.on || A.busy || !mine.track) return; A.busy = true;
    try {
      const ac = audioCtx(); await worklet(ac); await ready; if (!mine.track) return;
      const all = [...LS.values()].filter(L => !up(L) && L.info.s);
      if (all.every(L => L.info.d) && await can('AudioEncoder', OPUS_E)) { A.enc = new AudioEncoder({ output: c => { const u = new Uint8Array(c.byteLength); c.copyTo(u); A.frames.push(u); if (A.frames.length >= GROUP) flush(); }, error: e => { console.warn('glive enc', e); airOff(); } }); A.enc.configure(OPUS_E); }
      A.src = ac.createMediaStreamSource(new MediaStream([mine.track])); A.cap = new AudioWorkletNode(ac, 'bt-cap', { numberOfOutputs: 0 }); A.src.connect(A.cap);
      A.cap.port.onmessage = e => frame(e.data); A.on = true; A.frames = []; A.raw = []; A.pre = null; A.t = 0;
    } catch (e) { console.warn('glive air', e); A.fail = now(); } finally { A.busy = false; }
  }
  const hush = () => { A.frames = []; A.raw = []; if (A.live) { A.live = false; net().set('ga/' + me, null); } };
  function airOff() { if (!A.on) return; A.on = false; try { A.cap.port.onmessage = null; A.src.disconnect(); } catch { } try { A.enc && A.enc.close(); } catch { } A.enc = null; hush(); }
  function frame(f) {
    const l = rms(f); if (l > Math.max(.006, mine.nf * 2.2)) A.gate = now();
    if (now() - A.gate > 650) { if (A.live || A.frames.length || A.raw.length) { if (A.raw.length || A.frames.length) flush(); clearTimeout(A.ht); A.ht = setTimeout(() => { if (now() - A.gate > 650) hush(); }, 1500); A.gate = -1e9; } (A.pre ||= []).push(f); if (A.pre.length > 3) A.pre.shift(); return; }
    const list = A.pre ? [...A.pre, f] : [f]; A.pre = null;
    for (const p of list) { if (A.enc) { const d = new AudioData({ format: 'f32-planar', sampleRate: RATE, numberOfFrames: FR, numberOfChannels: 1, timestamp: (A.t += 20000), data: p }); A.enc.encode(d); d.close(); } else { A.raw.push(p); if (A.raw.length >= GROUP) flush(); } }
  }
  function flush() {
    let body;
    if (A.enc) { const F = A.frames; if (!F.length) return; A.frames = []; body = new Uint8Array(2 + F.reduce((t, u) => t + 2 + u.length, 0)); body[0] = 1; body[1] = F.length; let o = 2; for (const u of F) { body[o] = u.length & 255; body[o + 1] = u.length >> 8; body.set(u, o + 2); o += 2 + u.length; } }
    else { const R = A.raw; if (!R.length) return; A.raw = []; const p = new Float32Array(R.length * FR); R.forEach((r, i) => p.set(r, i * FR)); const u = adEnc(A.st, filt(A.fl, p, 3, 1)); body = new Uint8Array(1 + u.length); body[0] = 2; body.set(u, 1); }
    const n = ++A.n; A.live = true; clearTimeout(A.ht); if (!gk) return;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    crypto.subtle.encrypt({ name: 'AES-GCM', iv }, gk, body).then(r => { const e = new Uint8Array(r), all = new Uint8Array(12 + e.length); all.set(iv); all.set(e, 12); if (A.live) net().set(`ga/${me}/${n % 4}`, n + '.' + b64(all)); }).catch(() => { });
  }
  function airReset(L) { const P = L.P; P.last = 0; P.fl = {}; try { P.dec && P.dec.close(); } catch { } P.dec = null; try { P.node && P.node.port.postMessage(0); } catch { } L.gkP = null; }
  // مبنسمعش من الطريق ده غير لو مفيش مباشر، فمبيصرفش نت من غير لازمة
  function airIn(L, on) {
    if (on === !!L.airOff) return; if (!on) { L.airOff(); L.airOff = null; return; }
    const u1 = net().on(`gk/${L.uid}/${me}`, v => { L.gkP = typeof v === 'string' ? pairKey(L).then(async k => { const u = un64(v), raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, k, u.subarray(12)); return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']); }).catch(() => null) : null; });
    const u2 = net().on('ga/' + L.uid, v => onAir(L, v)); L.airOff = () => { u1 && u1(); u2 && u2(); };
  }
  function onAir(L, v) {
    if (!v || up(L)) return; const P = L.P;
    const l = Object.values(v).map(s => typeof s === 'string' ? [parseInt(s), s] : [0]).filter(a => a[0] > P.last).sort((a, b) => a[0] - b[0]); if (!l.length) return;
    P.last = l[l.length - 1][0]; for (const [, s] of l) P.q = P.q.then(() => open1(L, s)).catch(e => { if (!P.err) { P.err = 1; console.warn('glive air in', e); } });
  }
  async function open1(L, s) {
    const P = L.P, k = await L.gkP, u = un64(s.slice(s.indexOf('.') + 1)); if (!k) return;
    const b = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, k, u.subarray(12))), ac = audioCtx(); if (!ac) return; await worklet(ac);
    if (!P.node) { P.node = new AudioWorkletNode(ac, 'bt-out', { numberOfInputs: 0, outputChannelCount: [1] }); P.node.connect(ac.destination); }
    if (b[0] === 2) { const a = adDec(b.subarray(1)), z = new Float32Array(a.length * 3); for (let i = 0; i < a.length; i++) z[i * 3] = a[i]; push(L, filt(P.fl, z, 1, 3)); return; }
    if (b[0] !== 1) return;
    if (!P.dec || P.dec.state === 'closed') { P.ts = 0; P.dec = new AudioDecoder({ output: d => { const a = new Float32Array(d.numberOfFrames); try { d.copyTo(a, { planeIndex: 0, format: 'f32-planar' }); push(L, a); } catch (e) { console.warn('glive dec', e); } d.close(); }, error: e => { console.warn('glive dec', e); P.dec = null; } }); P.dec.configure(OPUS_D); }
    for (let i = 0, o = 2; i < b[1]; i++) { const n = b[o] | b[o + 1] << 8; P.dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: (P.ts += 20000), data: b.slice(o + 2, o + 2 + n) })); o += 2 + n; }
  }
  function push(L, a) { if (up(L)) return; const P = L.P; P.lvl = Math.max(rms(a), P.lvl * .8); P.t = now(); P.got = (P.got || 0) + a.length; P.node.port.postMessage(a, [a.buffer]); }

  /* ---------- فتح وقفل المايك ---------- */
  function meter(stream) { try { const ac = audioCtx(); mine.an = ac.createAnalyser(); mine.an.fftSize = 1024; mine.buf = new Float32Array(1024); const z = ac.createGain(); z.gain.value = 0; mine.src = ac.createMediaStreamSource(stream); mine.src.connect(mine.an); mine.an.connect(z); z.connect(ac.destination); mine.z = z; } catch { mine.an = null; } }
  function unmeter() { try { mine.src.disconnect(); mine.an.disconnect(); mine.z.disconnect(); } catch { } mine.an = null; mine.lvl = 0; }
  const gate = () => { if (mine.track) mine.track.enabled = !held && !document.hidden; };
  async function grab() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: MIC }), t = stream.getAudioTracks()[0];
    unmeter(); if (mine.track) { mine.track.onended = null; mine.track.stop(); }
    mine.stream = stream; mine.track = t; try { t.contentHint = 'speech'; } catch { }
    t.onended = () => { if (mine.track === t && mine.on && !document.hidden) again(); };
    gate(); meter(stream); for (const L of LS.values()) if (L.C && L.C.tx) putMic(L.C); airOff(); audioCtx();
  }
  async function openMic() {
    if (asking || mine.on) return; if (x.blocked && x.blocked()) return;
    if (net().offline) return x.toast('المايك بيشتغل لما تبقوا أونلاين مع بعض', 3000);
    if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) return x.toast('المتصفح ده مش بيدعم المايك 😕 افتح اللعبة من كروم أو سفاري', 4000);
    if (x.recBusy()) return x.toast('خلّص الرسالة الصوتية الأول 🎤', 2500);
    asking = true; liveMode(2); draw();
    try { await grab(); mine.on = true; aloneT = 0; for (const L of LS.values()) { L.nextTry = 0; L.fails = 0; } publish(); sfx('pop'); if (!x.store.get('liveTip', 0)) { x.store.set('liveTip', 1); x.toast('المايك اتفتح 🎙️ بسماعة الودن الصوت بيبقى أنقى', 4500); } }
    catch (e) { x.toast(e?.name === 'NotReadableError' ? 'المايك مشغول في تطبيق تاني 🎤 اقفله وجرّب' : e?.name === 'NotFoundError' ? 'مش لاقي مايك في الموبايل ده 😕' : 'لازم تسمح للعبة تستخدم المايك 🎤 من إعدادات المتصفح', 4500); }
    asking = false; tick();
  }
  function closeMic() {
    if (!mine.on) return; mine.on = false; unmeter(); airOff();
    if (mine.track) { mine.track.onended = null; mine.track.stop(); } mine.track = mine.stream = null; for (const L of LS.values()) if (L.C && L.C.tx) L.C.tx.replaceTrack(null).catch(() => { });
    publish(); sfx('tick'); tick();
  }
  let agT = 0;
  async function again() { if (!mine.on || asking || document.hidden || now() - agT < 2500) return; agT = now(); asking = true; try { await grab(); } catch { asking = false; closeMic(); x.toast('المايك اتقفل 🎙️ دوس عليه تاني', 3500); } asking = false; }
  document.addEventListener('visibilitychange', () => { gate(); if (document.hidden) return; if (mine.on) setTimeout(() => { const t = mine.track; if (mine.on && !document.hidden && t && (t.readyState !== 'live' || t.muted)) again(); }, 1300); for (const L of LS.values()) { L.nextTry = 0; hear(L); } [900, 2600].forEach(d => setTimeout(() => { if (!document.hidden) for (const L of LS.values()) if (L.aud.srcObject && L.aud.paused) hear(L); }, d)); });
  onAudioNew(() => { for (const L of LS.values()) L.P.node = null; airOff(); if (mine.on && mine.stream) { unmeter(); meter(mine.stream); } });
  const renew = () => { for (const L of LS.values()) { L.nextTry = 0; const s = L.C && L.C.pc && L.C.pc.iceConnectionState; if (L.C && (!L.C.ok || (s !== 'connected' && s !== 'completed'))) broke(L, L.C); } };
  addEventListener('online', renew); try { navigator.connection && navigator.connection.addEventListener('change', () => setTimeout(renew, 1200)); } catch { }
  addEventListener('pagehide', () => { try { mine.track && mine.track.stop(); } catch { } });

  /* ---------- الزرار ---------- */
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const btn = document.createElement('button'); btn.id = 'liveBtn'; btn.className = 'round lv-off'; btn.type = 'button'; btn.innerHTML = BTN;
  const chip = btn.querySelector('.lv-say'), side = document.querySelector('.side'); side.prepend(btn);
  btn.onclick = e => { e.stopPropagation(); if (e.target === chip) return; mine.on ? closeMic() : openMic(); };
  const home = document.getElementById('btnHome') || btn, hud = document.getElementById('hud'); let big = [], bigN = 0, col = false, sayT = 0, sayS = '', cls = '', chS = '', titS = '';
  function say(t, ms) { sayS = t; sayT = now() + ms; }
  function draw() {
    const all = [...LS.values()].filter(L => !L.goneT), talk = all.filter(talks), con = all.filter(L => up(L) || now() - L.P.t < 2500 || (A.on && L.info.s)), onN = all.filter(L => L.info.on);
    const free = hud.classList.contains('hide') || !!(big[0] && big[0].classList.contains('big')) || !!(big[1] && big[1].classList.contains('big'));
    if ((bigN = (bigN + 1) % 5) === 0) big = [document.getElementById('tvbox'), document.getElementById('cinebox')];
    if (free !== (btn.parentNode !== side)) free ? document.body.appendChild(btn) : side.prepend(btn);
    const away = !home.classList.contains('hide'); if (away !== col) side.classList.toggle('lv-c', col = away);
    const c = 'round' + (free ? ' lv-free' : '') + (mine.on ? ' lv-on' : ' lv-off') + (mine.on && !con.length ? ' lv-wait' : '') + (asking ? ' lv-ask' : '') + (onN.length ? ' lv-peer' : '') + (talk.length ? ' lv-ptalk' : '');
    if (c !== cls) btn.className = cls = c;
    btn.style.setProperty('--l', (talkMe() ? Math.min(1, mine.lvl * 7) : 0).toFixed(2));
    let t = now() < sayT ? sayS : '';
    if (!t && needTap && onN.length) t = 'دوس هنا تسمعهم';
    if (!t && mine.on) t = !all.length ? 'مستني صحابك' : !con.length ? 'بيوصّل…' : '';
    if (!t && free && talk.length) t = talk.length > 1 ? `${talk.map(L => L.name).join(' و')} بيتكلموا` : `${talk[0].name} ${talk[0].g === 'f' ? 'بتتكلم' : 'بيتكلم'}`;
    const n = con.length; if (mine.on && n && draw.n !== n) say(all.length > 1 ? `لايف مع ${n} من ${all.length}` : 'لايف', 2500); draw.n = mine.on ? n : 0;
    if (t !== chS) { chS = t; chip.textContent = t; }
    const ti = mine.on ? 'اقفل المايك' : 'افتح المايك'; if (ti !== titS) { titS = ti; btn.title = ti; btn.setAttribute('aria-label', ti); btn.setAttribute('aria-pressed', mine.on); }
  }
  function mark(tag, on, talk, lvl) {
    if (!tag || !tag.el) return; let e = tag.lv;
    if (!on) { if (e) { e.remove(); tag.lv = null; } return; }
    if (!e) { e = tag.lv = document.createElement('div'); e.className = 'lv'; e.innerHTML = '<b></b><b></b><b></b>'; tag.el.appendChild(e); }
    if (tag.lvT !== talk) { tag.lvT = talk; e.classList.toggle('t', talk); } if (talk) e.style.setProperty('--l', Math.min(1, .25 + lvl * 6).toFixed(2));
  }

  /* ---------- كل 100 مللي ---------- */
  function level(L) {
    let l = 0;
    if (up(L)) {
      const s = L.C.rx && L.C.rx.getSynchronizationSources ? L.C.rx.getSynchronizationSources()[0] : null;
      if (s && typeof s.audioLevel === 'number') l = s.audioLevel;
      else if (L.C.rx && L.info.on && now() - (L.statT || 0) > 300) { L.statT = now(); const c = L.C; c.rx.getStats().then(r => r.forEach(q => { if (q.type === 'inbound-rtp' && typeof q.audioLevel === 'number') c.al = q.audioLevel; })).catch(() => { }); }
      if (!s || typeof s.audioLevel !== 'number') l = L.C.al || 0;
    } else if (now() - L.P.t < 400) l = L.P.lvl;
    if (!L.info.on) l = 0; L.lvl = l; L.nf += (l < L.nf ? .2 : .004) * (l - L.nf); if (l > Math.max(.012, L.nf * 3)) L.talk = now();
  }
  function tick() {
    const T = now(), P = x.mates(), seen = new Set(); let need = false, any = false, talk = false, rem = false;
    for (const p of P) { seen.add(p.uid); const L = LS.get(p.uid) || link(p); L.name = p.name || '…'; L.g = p.g; L.goneT = 0; }
    if (mine.an) { mine.an.getFloatTimeDomainData(mine.buf); const l = rms(mine.buf); mine.lvl = l; mine.nf += (l < mine.nf ? .2 : .004) * (l - mine.nf); if (mine.track?.enabled && l > Math.max(.012, mine.nf * 3)) mine.talk = T; }
    if (mine.on && !document.hidden && T - ctxT > 2000) { ctxT = T; audioCtx(); }
    for (const L of [...LS.values()]) {
      if (!seen.has(L.uid)) { if (!L.goneT) L.goneT = T; else if (T - L.goneT > 15000) { unlink(L); continue; } } else any = true;
      level(L);
      const want = !!(L.info.s && (mine.on || L.info.on) && !L.goneT);
      if (want) { L.idleT = T; if (!L.wantT) { L.wantT = L.downT = T; } } else { L.wantT = 0; if (L.C && T - L.idleT > 60000) { drop(L); net().set(`gs/${me}/${L.uid}`, null); } }
      if (want && linked) {
        if (offers(L)) { if (!L.C && T > L.nextTry) call(L); } else if (!L.C && T - L.downT > 6000) askAgain(L);
        if (L.C && !L.C.ok && T - L.C.t0 > 13000) broke(L, L.C);
        const slow = !up(L) && T - L.downT > (L.fails ? 600 : 3000);
        if (slow && mine.on) { need = true; handKey(L); }
        airIn(L, slow && !!L.info.on);
      } else airIn(L, false);
      if (L.info.on) rem = true; if (talks(L)) { talk = true; const c = x.charOf(L.uid); if (c) c._talkT = T; }
      mark(x.tagOf(L.uid), !!L.info.on && !L.goneT, talks(L), L.lvl);
    }
    if (need && T - (A.fail || -1e9) > 10000) airOn(); else if (!need) airOff();
    liveMode(mine.on || asking ? 2 : rem ? 1 : 0);
    duck(talk ? .3 : talkMe() && any ? .45 : (mine.on || rem) && any ? .85 : 1);
    if (mine.on) { if (any) aloneT = 0; else if (!aloneT) aloneT = T; else if (T - aloneT > 180000) { closeMic(); x.toast('قفلت المايك لأنك لوحدك 🎙️', 3500); } }
    if (talkMe()) { const c = x.me(); if (c) c._talkT = T; }
    mark(x.tagOf(me), mine.on, talkMe(), mine.lvl); draw();
  }
  setInterval(tick, 100);

  /* ---------- البُق ---------- */
  function jaw(c, l, dt) {
    if (!c || !c.model) return; if (c._jwM !== c.model) { c._jwM = c.model; c._jw = c.model.getObjectByName('Bip01_MJaw') || null; c._jwA = 0; c._jwQ = null; }
    const b = c._jw; if (!b) return; if (!l && c._jwA < .004) { if (c._jwQ) { b.quaternion.copy(c._jw0); c._jwQ = null; } return; }
    c._jwA += (l - c._jwA) * Math.min(1, dt * 18);
    if (!c._jwQ || b.quaternion.angleTo(c._jwQ) > 1e-4) (c._jw0 ||= b.quaternion.clone()).copy(b.quaternion);
    b.quaternion.copy(c._jw0); b.rotateZ(c._jwA); (c._jwQ ||= b.quaternion.clone()).copy(b.quaternion);
  }
  const open2 = (l, t) => Math.min(.17, .03 + l * 1.1) * (.55 + .45 * Math.sin(t * 21) * Math.sin(t * 13.7));
  return {
    track: () => mine.on && mine.track && mine.track.readyState === 'live' ? mine.track : null,
    hold: v => { held = v; gate(); }, open: openMic, close: closeMic,
    frame(dt) { const t = now() / 1000; jaw(x.me(), talkMe() ? open2(mine.lvl, t) : 0, dt); let i = 0; for (const L of LS.values()) jaw(x.charOf(L.uid), talks(L) ? open2(L.lvl, t + (++i) * 4) : 0, dt); },
    dbg: () => ({ on: mine.on, talk: talkMe(), air: A.on, sent: A.n, chip: chS, cls, links: [...LS.values()].map(L => ({ u: L.uid, on: L.info.on, st: L.C && L.C.pc && L.C.pc.connectionState, up: up(L), fails: L.fails, talk: talks(L), lvl: +L.lvl.toFixed(3), got: L.P.got || 0, airIn: !!L.airOff })) }),
    LS,
  };
}
