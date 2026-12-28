// 🎙️ المايك اللايف: تتكلموا مع بعض وانتوا بتلعبوا (طلب محمد 2026-12-24)
// الطريق الأساسي: مكالمة WebRTC من موبايل لموبايل على طول (Opus)، وبيت اللعبة بيستخدم بس عشان الموبايلين يلاقوا بعض:
//   mic/{uid}    = { s: رقم الفتحة، on، k: مفتاح التشفير، d: بيفك Opus، rq: «ابدأ المكالمة من جديد» }
//   micsig/{uid} = { to, sid, k: 'o' | 'a', sdp, ic: {...} }
// لو الشبكتين مش راضيين يوصلوا لبعض (بيحصل على نت الموبايل): الصوت بيعدي متشفّر من بيت اللعبة نفسه، في 4 خانات بتتكتب فوق بعضها
//   micair/{uid}/{0..3} وبتتمسح أول ما الكلام يسكت. مفيش أي تسجيل، والسيرفر مش معاه المفتاح.
// المايك عمره ما بيفتح لوحده: بيفتح بالزرار بس، وبيتقفل بجد (مش كتم) لما تدوس تاني.
import { audioCtx, liveMode, duck, sfx, onAudioNew } from './audio.js?v=235';

const STUN = ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'];
// Open Relay (metered.ca): وسيط مجاني عام للشبكات الصعبة، وكلمة السر دي منشورة عندهم للكل. الصوت بيعدي منه متشفّر
const TURN = { h: 'staticauth.openrelay.metered.ca', key: 'openrelayprojectsecret' };
const MIC = { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 };
const RATE = 48000, FR = 960, GROUP = 8;                       // إطار 20 مللي، والطرد 160 مللي
const isWebKit = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const Q = new URLSearchParams(location.search), TEST = Q.has('local') ? Q.get('live') || '' : '';   // للتجربة: ?local&live=noice (من غير مباشر) أو noopus
const now = () => performance.now(), rnd = () => Math.random().toString(36).slice(2, 9);
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 4096) s += String.fromCharCode.apply(null, u8.subarray(i, i + 4096)); return btoa(s); };
const un64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const rms = a => { let t = 0; for (let i = 0; i < a.length; i++) t += a[i] * a[i]; return Math.sqrt(t / (a.length || 1)); };

async function iceServers() {
  const out = [{ urls: STUN }];
  try {
    const u = String(Math.floor(Date.now() / 1000) + 86400), te = new TextEncoder();
    const k = await crypto.subtle.importKey('raw', te.encode(TURN.key), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    const p = b64(new Uint8Array(await crypto.subtle.sign('HMAC', k, te.encode(u))));
    out.push({ urls: [`turn:${TURN.h}:80`, `turn:${TURN.h}:443?transport=tcp`, `turns:${TURN.h}:443?transport=tcp`], username: u, credential: p });
  } catch { }
  return out;
}
// Opus: صوت كامل النطاق، قناة واحدة، وبيصلّح لوحده الحتت اللي بتضيع في السكة (fec)
function tune(sdp) {
  const m = /a=rtpmap:(\d+) opus\/48000/i.exec(sdp); if (!m) return sdp;
  const want = 'minptime=10;useinbandfec=1;stereo=0;sprop-stereo=0;maxaveragebitrate=40000;maxplaybackrate=48000;usedtx=0', re = new RegExp(`a=fmtp:${m[1]} [^\\r\\n]*`);
  return re.test(sdp) ? sdp.replace(re, `a=fmtp:${m[1]} ${want}`) : sdp.replace(m[0], `${m[0]}\r\na=fmtp:${m[1]} ${want}`);
}

/* ---------- الطريق الاحتياطي: سحب الصوت من المايك وتشغيله على خيط لوحده (AudioWorklet) ---------- */
const WORKLET = `
class Cap extends AudioWorkletProcessor{constructor(){super();this.o=new Float32Array(${FR});this.n=0;this.f=0;this.p=0;this.r=${RATE}/sampleRate;}
 put(v){this.o[this.n++]=v;if(this.n===${FR}){const c=this.o;this.port.postMessage(c,[c.buffer]);this.o=new Float32Array(${FR});this.n=0;}}
 process(i){const a=i[0]&&i[0][0];if(!a)return true;if(this.r===1){for(let k=0;k<a.length;k++)this.put(a[k]);return true;}
  const st=1/this.r;for(let k=0;k<a.length;k++){while(this.f<=1){this.put(this.p+(a[k]-this.p)*this.f);this.f+=st;}this.f-=1;this.p=a[k];}return true;}}
class Out extends AudioWorkletProcessor{constructor(){super();this.N=${RATE * 3};this.b=new Float32Array(this.N);this.w=0;this.r=0;this.on=false;this.g=0;this.T=${RATE}*.24;
  this.port.onmessage=e=>{const a=e.data;if(a===0){this.r=this.w;return;}for(let i=0;i<a.length;i++)this.b[(this.w+i)%this.N]=a[i];this.w+=a.length;if(this.w-this.r>${RATE}*1.1)this.r=this.w-this.T;};}
 process(_,o){const c=o[0][0];let have=this.w-this.r;if(!this.on&&have>=this.T)this.on=true;
  const st=${RATE}/sampleRate*(1+Math.max(-.015,Math.min(.03,(have-this.T*1.1)/${RATE}*.12)));
  for(let k=0;k<c.length;k++){const f=Math.floor(this.r);if(this.on&&this.w-f<240&&this.g>.99)this.end=1;if(this.w-f<2){this.on=false;this.end=0;this.g=0;c[k]=0;continue;}
   if(!this.on){c[k]=0;continue;}const x=this.b[f%this.N],y=this.b[(f+1)%this.N];this.g+=((this.end?0:1)-this.g)*.02;if(this.w-f>=${FR})this.end=0;c[k]=(x+(y-x)*(this.r-f))*this.g;this.r+=st;}
  for(let j=1;j<o[0].length;j++)o[0][j].set(c);return true;}}
registerProcessor('bt-cap',Cap);registerProcessor('bt-out',Out);`;
let workletAc = null, workletP = null;
const worklet = ac => { if (workletP && workletAc === ac) return workletP; workletAc = ac; return workletP = (ac.audioWorklet ? ac.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }))) : Promise.reject(new Error('no-worklet'))).catch(e => { workletP = null; throw e; }); };

// موبايل قديم من غير Opus في المتصفح: ضغط بسيط (IMA ADPCM) على 16 كيلو، الكلام بيفضل واضح
const FIR = (() => { const n = 31, a = []; let s = 0; for (let i = 0; i < n; i++) { const x = i - 15, h = (x ? Math.sin(2 * Math.PI * 7000 / RATE * x) / (Math.PI * x) : 14000 / RATE) * (.54 - .46 * Math.cos(2 * Math.PI * i / (n - 1))); a.push(h); s += h; } return a.map(h => h / s); })();
function filt(st, a, step, gain) {                               // بيفلتر مع فاكرة آخر الطرد اللي فات عشان ميبقاش فيه تكة
  const h = st.h ||= new Float32Array(30), x = new Float32Array(30 + a.length); x.set(h); x.set(a, 30); st.h = x.slice(-30);
  const out = new Float32Array(a.length / step); for (let i = 0; i < out.length; i++) { let v = 0; const o = i * step; for (let j = 0; j < 31; j++) v += FIR[j] * x[o + j]; out[i] = v * gain; } return out;
}
const STEP = [7]; for (let i = 1; i < 89; i++) STEP.push(Math.min(32767, Math.floor(STEP[i - 1] * 1.1 + 1)));
const IDX = [-1, -1, -1, -1, 2, 4, 6, 8];
function adStep(s, c) { const st = STEP[s.i]; let d = st >> 3; if (c & 4) d += st; if (c & 2) d += st >> 1; if (c & 1) d += st >> 2; s.p = Math.max(-32768, Math.min(32767, s.p + (c & 8 ? -d : d))); s.i = Math.max(0, Math.min(88, s.i + IDX[c & 7])); return s.p; }
function adEnc(s, pcm) {
  const out = new Uint8Array(3 + (pcm.length >> 1)); out[0] = s.p & 255; out[1] = (s.p >> 8) & 255; out[2] = s.i;
  for (let i = 0; i < pcm.length; i++) {
    const v = Math.max(-32768, Math.min(32767, Math.round(pcm[i] * 32767))), st = STEP[s.i]; let d = v - s.p, c = 0; if (d < 0) { c = 8; d = -d; }
    if (d >= st) { c |= 4; d -= st; } if (d >= st >> 1) { c |= 2; d -= st >> 1; } if (d >= st >> 2) c |= 1;
    adStep(s, c); out[3 + (i >> 1)] |= i & 1 ? c << 4 : c;
  }
  return out;
}
function adDec(u) { let p = u[0] | u[1] << 8; if (p > 32767) p -= 65536; const s = { p, i: Math.min(88, u[2]) }, out = new Float32Array((u.length - 3) * 2); for (let i = 0; i < out.length; i++) out[i] = adStep(s, i & 1 ? u[3 + (i >> 1)] >> 4 : u[3 + (i >> 1)] & 15) / 32768; return out; }
const OPUS_E = { codec: 'opus', sampleRate: RATE, numberOfChannels: 1, bitrate: 24000 }, OPUS_D = { codec: 'opus', sampleRate: RATE, numberOfChannels: 1 };
const can = async (C, cfg) => { try { return !TEST.includes('noopus') && !!window[C] && (await window[C].isConfigSupported(cfg)).supported === true; } catch { return false; } };

/* x: { net(), partner() → {uid,name,g} | null، me()، charOf(uid)، tagOf(uid)، toast، store، recBusy() } */
export function initLive(x) {
  const net = () => x.net(), me = net().uid, S = rnd() + rnd();
  const mine = { on: false, track: null, stream: null, lvl: 0, nf: .004, talk: -1e9 };
  let peer = null, peerInfo = {}, offs = [], C = null, asking = false, held = false, wantT = 0, idleT = 0, downT = 0, fails = 0, nextTry = 0, rqSent = 0, rqSeen, aloneT = 0, pLvl = 0, pNf = .004, pTalk = -1e9, statT = 0, needTap = false, linked = false, dec = false;
  const talkMe = () => now() - mine.talk < 450, talkPeer = () => now() - pTalk < 450;

  /* ---------- مفتاح التشفير للطريق الاحتياطي (كل موبايل بيعمل نصه، والنص السري مبيخرجش من الموبايل) ---------- */
  let keys = null, pub = null, keyOf = null, keyP = null;
  const ready = (async () => {
    dec = await can('AudioDecoder', OPUS_D);
    try { keys = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']); pub = b64(new Uint8Array(await crypto.subtle.exportKey('raw', keys.publicKey))); } catch { }
  })();
  function key() {
    if (!keys || typeof peerInfo.k !== 'string') return Promise.resolve(null);
    if (keyOf !== peerInfo.k) { const k = keyOf = peerInfo.k; keyP = crypto.subtle.importKey('raw', un64(k), { name: 'ECDH', namedCurve: 'P-256' }, false, []).then(p => crypto.subtle.deriveKey({ name: 'ECDH', public: p }, keys.privateKey, { name: 'AES-GCM', length: 128 }, false, ['encrypt', 'decrypt'])).catch(() => null); }
    return keyP;
  }

  /* ---------- حالتي عند حبيبي ---------- */
  async function publish(extra) { await ready; net().set('mic/' + me, { s: S, on: mine.on ? 1 : 0, k: pub, d: dec ? 1 : 0, ...(rqSent ? { rq: Math.round(rqSent) } : {}), ...(extra || {}) }); }
  net().onLink(ok => { linked = ok; if (!ok) return; ['mic/', 'micsig/', 'micair/'].forEach(p => net().bye(p + me)); publish(); });
  function follow(uid) {
    offs.forEach(f => f && f()); offs = []; peerInfo = {}; rqSeen = undefined; drop(); airReset();
    if (!uid) return;
    offs.push(net().on('mic/' + uid, v => {
      const was = peerInfo; peerInfo = v || {};
      if (was.s && peerInfo.s !== was.s) { drop(); airReset(); fails = 0; nextTry = 0; }
      if (peerInfo.on && !was.on) { nextTry = 0; if (!mine.on) say(`${peer.name || 'حبيبك'} ${peer.g === 'f' ? 'فاتحة' : 'فاتح'} المايك`, 6000); sfx('pop'); }
      if (peerInfo.rq !== rqSeen) { const first = rqSeen === undefined; rqSeen = peerInfo.rq ?? 0; if (!first && offerer() && (!C || now() - C.t0 > 3000)) { nextTry = 0; drop(); } }
    }));
    offs.push(net().on('micsig/' + uid, onSig), net().on('micair/' + uid, onAir));
  }

  /* ---------- المكالمة ---------- */
  const offerer = () => peer && me < peer.uid, up = () => !!(C && C.ok);
  function drop() { const c = C; C = null; if (!c) return; c.dead = true; try { c.pc.onicecandidate = c.pc.ontrack = c.pc.onconnectionstatechange = null; c.pc.close(); } catch { } aud.srcObject = null; if (c.ok) downT = now(); }
  async function make(sid) {
    drop();
    const c = C = { sid, to: peerInfo.s, t0: now(), ok: false, dead: false, sent: false, ice: [], n: 0, got: new Set(), tx: null, pc: null };
    const servers = await iceServers(); if (c.dead) return null;
    const pc = c.pc = new RTCPeerConnection({ iceServers: servers, bundlePolicy: 'max-bundle' });
    pc.onicecandidate = e => { if (!e.candidate || TEST.includes('noice')) return; const j = JSON.stringify(e.candidate); c.sent ? net().set(`micsig/${me}/ic/${c.n++}`, j) : c.ice.push(j); };
    pc.ontrack = e => { c.rx = e.receiver; aud.srcObject = new MediaStream([e.track]); hear(); };
    pc.onconnectionstatechange = () => {
      const s = pc.connectionState; if (c.dead) return;
      if (s === 'connected') { clearTimeout(c.lost); c.lost = 0; if (!c.ok) { c.ok = true; fails = 0; if (x.store.get('liveAir', 0)) x.store.set('liveAir', 0); route(c); } hear(); }
      else if (s === 'failed') broke(c); else if (s === 'disconnected' && !c.lost) c.lost = setTimeout(() => { c.lost = 0; if (pc.connectionState !== 'connected') broke(c); }, 1800);
    };
    return c;
  }
  function broke(c) { if (c !== C) return; const was = c.ok; drop(); if (!was) { fails++; if (fails === 2) x.store.set('liveAir', 1); nextTry = now() + Math.min(45000, 2500 * fails * fails); } else nextTry = 0; if (!offerer()) ask(); }
  const ask = () => { if (now() - rqSent > 7000) { rqSent = now(); publish(); } };       // اللي بيستقبل بيطلب من التاني يبدأ من جديد
  function send(c, k) {
    const ic = {}; c.ice.forEach(j => (ic[c.n++] = j)); c.ice = []; c.sent = true;
    net().set('micsig/' + me, { to: c.to, sid: c.sid, k, sdp: tune(c.pc.localDescription.sdp), ...(c.n ? { ic } : {}) });
  }
  function mic(c) { c.tx.replaceTrack(mine.track).catch(() => { }); try { const p = c.tx.getParameters(); if (p.encodings && p.encodings[0]) { p.encodings[0].priority = p.encodings[0].networkPriority = 'high'; c.tx.setParameters(p).catch(() => { }); } } catch { } }
  async function call() {
    try {
      const c = await make(rnd()); if (!c) return;
      c.tx = c.pc.addTransceiver('audio', { direction: 'sendrecv' }).sender; mic(c);
      const o = await c.pc.createOffer(); if (c.dead) return; await c.pc.setLocalDescription(o); if (!c.dead) send(c, 'o');
    } catch (e) { console.warn('live call', e); C && broke(C); }
  }
  let sigQ = Promise.resolve();
  function onSig(v) { sigQ = sigQ.then(() => sig(v)).catch(e => { console.warn('live sig', e); }); }
  async function sig(v) {
    if (!v || v.to !== S || typeof v.sdp !== 'string' || !peer) return;
    let c = C;
    if (v.k === 'o' && !offerer() && (!c || c.sid !== v.sid)) {
      if (sig.last === v.sid) return; sig.last = v.sid;
      c = await make(v.sid); if (!c) return;
      await c.pc.setRemoteDescription({ type: 'offer', sdp: v.sdp }); if (c.dead) return; c.set = true;
      const t = c.pc.getTransceivers()[0]; t.direction = 'sendrecv'; c.tx = t.sender; mic(c);
      const a = await c.pc.createAnswer(); if (c.dead) return; await c.pc.setLocalDescription(a); if (c.dead) return; send(c, 'a');
    } else if (v.k === 'a' && c && c.sid === v.sid && !c.set && c.sent) { c.set = true; await c.pc.setRemoteDescription({ type: 'answer', sdp: v.sdp }); }
    if (!c || c.dead || c.sid !== v.sid || !c.set || TEST.includes('noice')) return;
    for (const [i, j] of Object.entries(v.ic || {})) { if (c.got.has(i)) continue; c.got.add(i); try { await c.pc.addIceCandidate(JSON.parse(j)); } catch { } if (c.dead) return; }
  }
  // الصوت بيطلع من عنصر <audio> عادي: ده اللي الموبايل بيعرف يشيل صداه من المايك
  const aud = document.createElement('audio'); aud.autoplay = true; aud.setAttribute('playsinline', ''); aud.style.display = 'none'; document.body.appendChild(aud);
  function hear() { if (!aud.srcObject) return; const p = aud.play(); if (p && p.then) p.then(() => { needTap = false; }, e => { if (e && e.name === 'NotAllowedError') needTap = true; }); }
  ['pointerdown', 'touchend'].forEach(ev => document.addEventListener(ev, () => { if (aud.srcObject && (needTap || aud.paused)) hear(); }, { passive: true, capture: true }));

  /* ---------- الطريق الاحتياطي ---------- */
  const A = { on: false, src: null, cap: null, enc: null, frames: [], raw: [], n: 0, gate: 0, pre: null, st: { p: 0, i: 0 }, fl: {}, t: 0, busy: false, live: false };
  async function airOn() {
    if (A.on || A.busy || !mine.track) return; A.busy = true;
    try {
      const ac = audioCtx(); await worklet(ac); await ready; if (!mine.track || up()) return;
      if (peerInfo.d && await can('AudioEncoder', OPUS_E)) { A.enc = new AudioEncoder({ output: c => { const u = new Uint8Array(c.byteLength); c.copyTo(u); A.frames.push(u); if (A.frames.length >= GROUP) flush(); }, error: e => { console.warn('live enc', e); airOff(); } }); A.enc.configure(OPUS_E); }
      A.src = ac.createMediaStreamSource(new MediaStream([mine.track])); A.cap = new AudioWorkletNode(ac, 'bt-cap', { numberOfOutputs: 0 }); A.src.connect(A.cap);
      A.cap.port.onmessage = e => frame(e.data); A.on = true; A.frames = []; A.raw = []; A.pre = null; A.t = 0;
    } catch (e) { console.warn('live air', e); A.fail = now(); } finally { A.busy = false; }
  }
  function airOff() { if (!A.on) return; A.on = false; try { A.cap.port.onmessage = null; A.src.disconnect(); } catch { } try { A.enc && A.enc.close(); } catch { } A.enc = null; hush(); }
  const hush = () => { A.frames = []; A.raw = []; if (A.live) { A.live = false; net().set('micair/' + me, null); } };
  function frame(f) {                                             // بنبعت وقت الكلام بس، ومعاه الـ 60 مللي اللي قبله عشان أول الكلمة ميتقطعش
    const l = rms(f); if (l > Math.max(.006, mine.nf * 2.2)) A.gate = now();
    if (now() - A.gate > 650) { if (A.live || A.frames.length || A.raw.length) { if (A.raw.length || A.frames.length) flush(); clearTimeout(A.ht); A.ht = setTimeout(() => { if (now() - A.gate > 650) hush(); }, 1500); A.gate = -1e9; } (A.pre ||= []).push(f); if (A.pre.length > 3) A.pre.shift(); return; }
    const list = A.pre ? [...A.pre, f] : [f]; A.pre = null;
    for (const p of list) { if (A.enc) { const d = new AudioData({ format: 'f32-planar', sampleRate: RATE, numberOfFrames: FR, numberOfChannels: 1, timestamp: (A.t += 20000), data: p }); A.enc.encode(d); d.close(); } else { A.raw.push(p); if (A.raw.length >= GROUP) flush(); } }
  }
  function flush() {
    let body;
    if (A.enc) { const F = A.frames; if (!F.length) return; A.frames = []; body = new Uint8Array(2 + F.reduce((t, u) => t + 2 + u.length, 0)); body[0] = 1; body[1] = F.length; let o = 2; for (const u of F) { body[o] = u.length & 255; body[o + 1] = u.length >> 8; body.set(u, o + 2); o += 2 + u.length; } }
    else { const R = A.raw; if (!R.length) return; A.raw = []; const p = new Float32Array(R.length * FR); R.forEach((r, i) => p.set(r, i * FR)); const u = adEnc(A.st, filt(A.fl, p, 3, 1)); body = new Uint8Array(1 + u.length); body[0] = 2; body.set(u, 1); }
    const n = ++A.n; A.live = true; clearTimeout(A.ht);
    key().then(async k => { if (!k || !A.live) return; const iv = crypto.getRandomValues(new Uint8Array(12)), e = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, body)), all = new Uint8Array(12 + e.length); all.set(iv); all.set(e, 12); if (A.live) net().set(`micair/${me}/${n % 4}`, n + '.' + b64(all)); }).catch(() => { });
  }
  const P = { last: 0, node: null, dec: null, q: Promise.resolve(), fl: {}, lvl: 0, t: -1e9 };
  function airReset() { P.last = 0; P.fl = {}; try { P.dec && P.dec.close(); } catch { } P.dec = null; try { P.node && P.node.port.postMessage(0); } catch { } }
  function onAir(v) {
    if (!v || up()) return;
    const L = Object.values(v).map(s => typeof s === 'string' ? [parseInt(s), s] : [0]).filter(a => a[0] > P.last).sort((a, b) => a[0] - b[0]); if (!L.length) return;
    P.last = L[L.length - 1][0]; P.pk = (P.pk || 0) + L.length; for (const [, s] of L) P.q = P.q.then(() => open1(s)).catch(e => { if (!P.err) { P.err = 1; console.warn('live air in', e); } });
  }
  async function open1(s) {
    const k = await key(), u = un64(s.slice(s.indexOf('.') + 1)); if (!k) return;
    const b = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, k, u.subarray(12)));
    const ac = audioCtx(); if (!ac) return; await worklet(ac);
    if (!P.node) { P.node = new AudioWorkletNode(ac, 'bt-out', { numberOfInputs: 0, outputChannelCount: [1] }); P.node.connect(ac.destination); }
    if (b[0] === 2) { const a = adDec(b.subarray(1)), z = new Float32Array(a.length * 3); for (let i = 0; i < a.length; i++) z[i * 3] = a[i]; push(filt(P.fl, z, 1, 3)); return; }
    if (b[0] !== 1) return;
    if (!P.dec || P.dec.state === 'closed') { P.ts = 0; P.dec = new AudioDecoder({ output: d => { const a = new Float32Array(d.numberOfFrames); try { d.copyTo(a, { planeIndex: 0, format: 'f32-planar' }); push(a); } catch (e) { console.warn('live dec', e); } d.close(); }, error: e => { console.warn('live dec', e); P.dec = null; } }); P.dec.configure(OPUS_D); }
    for (let i = 0, o = 2; i < b[1]; i++) { const n = b[o] | b[o + 1] << 8; P.dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: (P.ts += 20000), data: b.slice(o + 2, o + 2 + n) })); o += 2 + n; }
  }
  function push(a) { if (up()) return; P.lvl = Math.max(rms(a), P.lvl * .8); P.t = now(); P.got = (P.got || 0) + a.length; if (TEST.includes('rec')) (window.__rx ||= []).push(a.slice()); P.node.port.postMessage(a, [a.buffer]); }

  /* ---------- فتح وقفل المايك ---------- */
  function meter(stream) { try { const ac = audioCtx(); mine.an = ac.createAnalyser(); mine.an.fftSize = 1024; mine.buf = new Float32Array(1024); const z = ac.createGain(); z.gain.value = 0; mine.src = ac.createMediaStreamSource(stream); mine.src.connect(mine.an); mine.an.connect(z); z.connect(ac.destination); mine.z = z; } catch { mine.an = null; } }
  function unmeter() { try { mine.src.disconnect(); mine.an.disconnect(); mine.z.disconnect(); } catch { } mine.an = null; mine.lvl = 0; }
  async function grab() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: MIC }), t = stream.getAudioTracks()[0];
    unmeter(); if (mine.track) { mine.track.onended = null; mine.track.stop(); }
    mine.stream = stream; mine.track = t; try { t.contentHint = 'speech'; } catch { }
    t.onended = () => { if (mine.track === t && mine.on && !document.hidden) again(); };     // تطبيق تاني خد المايك
    gate(); meter(stream); if (C && C.tx) mic(C); if (A.on) { airOff(); }
    audioCtx();
  }
  const gate = () => { if (mine.track) mine.track.enabled = !held && !document.hidden; };
  async function openMic() {
    if (asking || mine.on) return; if (x.blocked && x.blocked()) return;
    if (net().offline) return x.toast('المايك بيشتغل لما تبقوا أونلاين انتو الاتنين', 3000);
    if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) return x.toast('المتصفح ده مش بيدعم المايك 😕 افتح اللعبة من كروم أو سفاري', 4000);
    if (x.recBusy()) return x.toast('خلّص الرسالة الصوتية الأول 🎤', 2500);
    asking = true; liveMode(2); draw();
    try { await grab(); mine.on = true; aloneT = 0; nextTry = 0; fails = 0; publish(); sfx('pop'); if (!x.store.get('liveTip', 0)) { x.store.set('liveTip', 1); x.toast('المايك اتفتح 🎙️ بسماعة الودن الصوت بيبقى أنقى', 4500); } }
    catch (e) { x.toast(e?.name === 'NotReadableError' ? 'المايك مشغول في تطبيق تاني 🎤 اقفله وجرّب' : e?.name === 'NotFoundError' ? 'مش لاقي مايك في الموبايل ده 😕' : 'لازم تسمح للعبة تستخدم المايك 🎤 من إعدادات المتصفح', 4500); }
    asking = false; tick();
  }
  function closeMic() {
    if (!mine.on) return; mine.on = false; unmeter(); airOff();
    if (mine.track) { mine.track.onended = null; mine.track.stop(); } mine.track = mine.stream = null; if (C && C.tx) C.tx.replaceTrack(null).catch(() => { });
    publish(); sfx('tick'); tick();
  }
  // رجعت للعبة، أو مكالمة تليفون خلصت: لو المايك وقف بنفتحه تاني (هو كان مفتوح بإيدك)
  let agT = 0;
  async function again() { if (!mine.on || asking || document.hidden || now() - agT < 2500) return; agT = now(); asking = true; try { await grab(); } catch { asking = false; closeMic(); x.toast('المايك اتقفل 🎙️ دوس عليه تاني', 3500); } asking = false; }
  document.addEventListener('visibilitychange', () => {
    gate(); if (document.hidden) return;
    if (mine.on) { setTimeout(() => { const t = mine.track; if (mine.on && !document.hidden && t && (t.readyState !== 'live' || t.muted)) again(); }, 1300); }
    nextTry = 0; hear(); [900, 2600].forEach(d => setTimeout(() => { if (!document.hidden && aud.srcObject && aud.paused) hear(); }, d));
  });
  // محرّك الصوت اتعمل من جديد (رجوع من الخلفية): المايك والطريق الاحتياطي يتوصلوا بيه
  onAudioNew(() => { P.node = null; if (A.on) airOff(); if (mine.on && mine.stream) { unmeter(); meter(mine.stream); } });
  addEventListener('online', () => { nextTry = 0; if (C && !C.ok) drop(); });
  // اتنقلت من واي فاي لنت الموبايل: منستناش المكالمة القديمة تموت لوحدها
  try { navigator.connection && navigator.connection.addEventListener('change', () => setTimeout(() => { nextTry = 0; if (C && (!C.ok || C.pc.iceConnectionState !== 'connected' && C.pc.iceConnectionState !== 'completed')) broke(C); }, 1200)); } catch { }
  addEventListener('pagehide', () => { try { mine.track && mine.track.stop(); } catch { } });

  /* ---------- الزرار ---------- */
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const btn = document.createElement('button'); btn.id = 'liveBtn'; btn.className = 'round lv-off'; btn.type = 'button';
  btn.innerHTML = BTN;
  const chip = btn.querySelector('.lv-say'), side = document.querySelector('.side'); side.prepend(btn);
  btn.onclick = e => { e.stopPropagation(); if (e.target === chip) return void info(); mine.on ? closeMic() : openMic(); };
  const home = document.getElementById('btnHome') || btn, hud = document.getElementById('hud'); let big = [], bigN = 0, col = false, sayT = 0, sayS = '', cls = '', chS = '', titS = '';
  function say(t, ms) { sayS = t; sayT = now() + ms; }
  async function route(c) { c.how = 'مباشر'; try { const r = await c.pc.getStats(); let pr = null; r.forEach(s => { if (s.type === 'transport' && s.selectedCandidatePairId) pr = r.get(s.selectedCandidatePairId); }); if (!pr) r.forEach(s => { if (s.type === 'candidate-pair' && s.state === 'succeeded' && (s.selected || s.nominated)) pr = s; }); const l = pr && r.get(pr.localCandidateId), m = pr && r.get(pr.remoteCandidateId); if ((l && l.candidateType === 'relay') || (m && m.candidateType === 'relay')) c.how = 'عن طريق وسيط'; c.rtt = pr && pr.currentRoundTripTime; } catch { } }
  function info() { if (up()) route(C).then(() => C && say(`${C.how}${C.rtt ? ' · ' + Math.round(C.rtt * 1000) + 'ms' : ''}`, 4000)); else if (now() - P.t < 3000 || A.live) say('عن طريق بيت اللعبة، متشفّر', 4000); }
  function draw() {
    const n = peer ? peer.name || 'حبيبك' : 'حبيبك', f = peer && peer.g === 'f', air = !up() && (now() - P.t < 2500 || A.on), con = up() || air;
    // في العربية وفي الشاشات الكبيرة أزرار اللعبة بتستخبى، فزرار المايك بيطلع لوحده على الجنب
    const free = hud.classList.contains('hide') || !!(big[0] && big[0].classList.contains('big')) || !!(big[1] && big[1].classList.contains('big'));
    if ((bigN = (bigN + 1) % 5) === 0) big = [document.getElementById('tvbox'), document.getElementById('cinebox')];
    if (free !== (btn.parentNode !== side)) free ? document.body.appendChild(btn) : side.prepend(btn);
    // في البيت الزرار جنب 💞 (فوقه ريموت التلفزيون)، وفي الخروجات فوق العمود (تحت على الشمال أزرار المكان)
    const away = !home.classList.contains('hide'); if (away !== col) side.classList.toggle('lv-c', col = away);
    const c = 'round' + (free ? ' lv-free' : '') + (mine.on ? ' lv-on' : ' lv-off') + (mine.on && (!peer || !con) ? ' lv-wait' : '') + (asking ? ' lv-ask' : '') + (peer && peerInfo.on ? ' lv-peer' : '') + (talkPeer() ? ' lv-ptalk' : '');
    if (c !== cls) btn.className = cls = c;
    const l = talkMe() ? Math.min(1, mine.lvl * 7) : 0; btn.style.setProperty('--l', l.toFixed(2));
    let t = now() < sayT ? sayS : '';
    if (!t && needTap && peerInfo.on) t = `دوس هنا تسمع ${n}`;
    if (!t && mine.on) t = !peer ? `مستني ${n}` : !con ? (peerInfo.s || !oldT || now() - oldT < 6000 ? 'بيوصّل…' : `خلّي ${n} ${f ? 'تقفل اللعبة وتفتحها' : 'يقفل اللعبة ويفتحها'}`) : '';
    if (!t && free && talkPeer()) t = `${n} ${f ? 'بتتكلم' : 'بيتكلم'}`;
    if (con && mine.on && !draw.con) say('لايف', 2500); draw.con = con && mine.on;
    if (t !== chS) { chS = t; chip.textContent = t; }
    const ti = mine.on ? 'اقفل المايك' : 'افتح المايك'; if (ti !== titS) { titS = ti; btn.title = ti; btn.setAttribute('aria-label', ti); btn.setAttribute('aria-pressed', mine.on); }
  }
  // علامة جنب الاسم: مايك صغير لو مفتوح، وموجة بتتحرك مع الكلام
  function mark(tag, on, talk, lvl) {
    if (!tag || !tag.el) return; let e = tag.lv;
    if (!on) { if (e) { e.remove(); tag.lv = null; } return; }
    if (!e) { e = tag.lv = document.createElement('div'); e.className = 'lv'; e.innerHTML = '<b></b><b></b><b></b>'; tag.el.appendChild(e); }
    if (tag.lvT !== talk) { tag.lvT = talk; e.classList.toggle('t', talk); } if (talk) e.style.setProperty('--l', Math.min(1, .25 + lvl * 6).toFixed(2));
  }

  /* ---------- كل 100 مللي ---------- */
  function level() {
    if (mine.an) { mine.an.getFloatTimeDomainData(mine.buf); const l = rms(mine.buf); mine.lvl = l; mine.nf += (l < mine.nf ? .2 : .004) * (l - mine.nf); if (mine.track?.enabled && l > Math.max(.012, mine.nf * 3)) mine.talk = now(); }
    let l = 0;
    if (up()) {
      const s = C.rx && C.rx.getSynchronizationSources ? C.rx.getSynchronizationSources()[0] : null;
      if (s && typeof s.audioLevel === 'number') l = s.audioLevel;
      else if (C.rx && now() - statT > 250) { statT = now(); const c = C; c.rx.getStats().then(r => r.forEach(q => { if (q.type === 'inbound-rtp' && typeof q.audioLevel === 'number') c.al = q.audioLevel; })).catch(() => { }); }
      if (!s || typeof s.audioLevel !== 'number') l = C.al || 0;
    } else if (now() - P.t < 400) l = P.lvl;
    pLvl = l; pNf += (l < pNf ? .2 : .004) * (l - pNf); if (l > Math.max(.012, pNf * 3)) pTalk = now();
  }
  function tick() {
    const p = x.partner(), T = now();
    if ((p && p.uid) !== (peer && peer.uid)) {
      if (p) { peer = p; goneT = 0; follow(p.uid); } else if (!goneT) goneT = T; else if (T - goneT > 15000) { peer = null; goneT = 0; follow(null); }   // قطعة نت صغيرة متقفلش المكالمة
    } else { goneT = 0; if (p) peer = p; }
    level();
    if (mine.on && peer && !peerInfo.s) oldT ||= T; else oldT = 0;                          // التاني لسه فاتح نسخة قديمة من غير مايك
    if (mine.on && !document.hidden && T - ctxT > 2000) { ctxT = T; audioCtx(); }           // الآيفون بيوقّف صوت اللعبة لحظة ما المايك يفتح
    const want = !!(peer && peerInfo.s && (mine.on || peerInfo.on));
    if (want) { idleT = T; if (!wantT) { wantT = downT = T; } } else { wantT = 0; if (C && T - idleT > 60000) { drop(); net().set('micsig/' + me, null); } }
    if (want && linked) {
      if (offerer()) { if (!C ? T > nextTry : false) call(); }
      else if (!C && T - downT > 6000) ask();
      if (C && !C.ok && T - C.t0 > 13000) broke(C);
      // مش واصلين مباشر: نتكلم من الطريق الاحتياطي لحد ما المباشر يوصل
      if (mine.on && !up() && T - downT > (fails || x.store.get('liveAir', 0) ? 600 : 3000) && T - (A.fail || -1e9) > 10000) airOn();
    }
    if (up() || !mine.on || !want) airOff();
    liveMode(mine.on || asking ? 2 : peer && peerInfo.on ? 1 : 0);
    duck(talkPeer() ? .3 : talkMe() && peer ? .45 : (mine.on || peerInfo.on) && peer ? .85 : 1);
    if (mine.on) { if (peer) aloneT = 0; else if (!aloneT) aloneT = T; else if (T - aloneT > 180000) { closeMic(); x.toast('قفلت المايك لأنك لوحدك 🎙️', 3500); } }
    if (talkMe()) { const c = x.me(); if (c) c._talkT = T; } if (talkPeer()) { const c = x.charOf(peer.uid); if (c) c._talkT = T; }
    mark(x.tagOf(me), mine.on, talkMe(), mine.lvl); if (peer) mark(x.tagOf(peer.uid), !!peerInfo.on, talkPeer(), pLvl);
    draw();
  }
  let goneT = 0, oldT = 0, ctxT = 0; setInterval(tick, 100);

  /* ---------- البُق بيتحرك مع الكلام ---------- */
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
    hold: v => { held = v; gate(); },
    frame(dt) { const t = now() / 1000; jaw(x.me(), talkMe() ? open2(mine.lvl, t) : 0, dt); if (peer) jaw(x.charOf(peer.uid), talkPeer() ? open2(pLvl, t + 4) : 0, dt); },
    open: openMic, close: closeMic,
    dbg: () => ({ S, on: mine.on, lvl: mine.lvl, peer: peer && peer.uid, pinfo: peerInfo, st: C && C.pc && C.pc.connectionState, up: up(), how: C && C.how, fails, air: A.on, enc: !!A.enc, sent: A.n, got: P.got || 0, pk: P.pk || 0, last: P.last, pLvl, talkMe: talkMe(), talkPeer: talkPeer(), needTap, chip: chS, cls, paused: aud.paused, pc: C && C.pc, aud, P }),
  };
}

const BTN = '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="11.5" rx="3" fill="currentColor" stroke="none"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.8 21h6.4"/><path class="sl" d="M4 3.5l16 17"/></svg><i class="lv-dot"></i><span class="lv-say"></span>';
const CSS = `
#liveBtn{display:grid;place-items:center;transition:background .2s;--l:0;direction:rtl}
#liveBtn .sl{stroke-width:2.6}#liveBtn.lv-on .sl{display:none}
#liveBtn.lv-on{background:#1f9d5b;box-shadow:0 0 0 calc(2px + 9px*var(--l)) rgba(57,217,138,.42)}
#liveBtn.lv-on.lv-wait{background:#b7791f}
#liveBtn.lv-ask{opacity:.6}
#liveBtn .lv-dot{position:absolute;top:1px;right:1px;width:13px;height:13px;border-radius:50%;background:#39d98a;border:2px solid #17202b;display:none}
#liveBtn.lv-peer .lv-dot{display:block}#liveBtn.lv-ptalk .lv-dot{animation:lvp .5s infinite alternate}
@keyframes lvp{to{transform:scale(1.35)}}
#liveBtn .lv-say{position:absolute;right:calc(100% + 7px);top:50%;transform:translateY(-50%);background:rgba(20,26,36,.82);color:#fff;font:700 12.5px Cairo,sans-serif;padding:4px 11px;border-radius:999px;white-space:nowrap}
#liveBtn .lv-say:empty{display:none}
#liveBtn.lv-free{position:fixed;z-index:62;right:calc(env(safe-area-inset-right) + 14px);top:calc(env(safe-area-inset-top) + 210px);width:46px;height:46px;pointer-events:auto}
body.building #liveBtn{display:none}
.side:not(.lv-c)>#liveBtn{position:absolute;right:calc(100% + 9px);bottom:71px}
.side:not(.lv-c)>#liveBtn .lv-say{right:0;top:auto;bottom:calc(100% + 7px);transform:none}
.tag .lv{position:absolute;bottom:3px;right:calc(100% + 4px);display:flex;gap:2px;align-items:center;height:15px;padding:0 4px;border-radius:8px;background:rgba(20,26,36,.7);--l:.3}
.tag .lv b{width:3px;height:3px;border-radius:2px;background:#9fe8c1}
.tag .lv.t{background:#1f9d5b}.tag .lv.t b{background:#fff;height:calc(3px + 9px*var(--l));animation:lvb .36s infinite alternate ease-in-out}
.tag .lv.t b:nth-child(2){animation-duration:.27s;height:calc(4px + 10px*var(--l))}.tag .lv.t b:nth-child(3){animation-duration:.44s}
@keyframes lvb{from{transform:scaleY(.45)}to{transform:scaleY(1.05)}}
`;
// المايك الجماعي في بيت الصحاب (glive.js) بيستعمل نفس الأدوات من هنا
export const liveKit = { iceServers, tune, worklet, filt, adEnc, adDec, can, b64, un64, rms, rnd, now, OPUS_E, OPUS_D, MIC, RATE, FR, GROUP, TEST, BTN, CSS, onAudioNew, audioCtx, liveMode, duck, sfx };
