// أصوات حقيقية متسجلة (ملفات صغيرة في sounds/) بتتحمّل وقت الحاجة بس
// كل صوت ممكن يتشغل في مكان معيّن: بيعلى ويوطى حسب بُعده عنك، ويروح يمين أو شمال
const VER = 84;
let ctx = null, master, sfxBus;
const get = (k, d) => { try { const v = localStorage.getItem('beitna_' + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem('beitna_' + k, JSON.stringify(v)); } catch { } };
let sfxOn = get('sfx', true);

// الآيفون: يحترم زرار الصامت، ويسيب المزيكا اللي شغالة عندك من غير ما يقطعها
// المايك اللايف (js/live.js): 1 = بسمع حبيبي (يتسمع حتى لو الموبايل صامت)، 2 = المايك مفتوح (لازم play-and-record طول ما هو مفتوح، وإلا الآيفون بيقفله)
let want = 'ambient', live = 0;
function session(type) {
  want = type; if (live === 2) type = 'play-and-record'; else if (live && type === 'ambient') type = 'playback';
  try { if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type; } catch { }
}
session('ambient');
export function liveMode(n) { if (live !== n) { live = n; session(want); } }
// صوت اللعبة بيوطى لما حد يتكلم في المايك وبيرجع بالراحة. duckNow() للتلفزيون والسينما لأن صوتهم من يوتيوب مش من هنا
let duckK = 1;
export function duck(k) { if (k === duckK) return; const dn = k < duckK; duckK = k; if (master) master.gain.setTargetAtTime(k, ctx.currentTime, dn ? .06 : .35); }
export const duckNow = () => duckK;

const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1);
const sleep = ms => new Promise(r => setTimeout(r, ms)), soon = (p, ms) => Promise.race([Promise.resolve(p).catch(() => { }), sleep(ms)]);
function build() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  let c; try { c = new AC({ latencyHint: 'interactive' }); } catch { try { c = new AC(); } catch { return false; } }
  ctx = c; master = ctx.createGain(); master.gain.value = duckK;
  // ليميتر خفيف عشان لو أصوات كتير اشتغلت مع بعض متشوّشش
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .2;
  master.connect(comp); comp.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.gain.value = sfxOn ? 1 : 0; sfxBus.connect(master);
  // مكالمة أو سيري أو تطبيق تاني خد الصوت واللعبة لسه قدامك
  c.addEventListener && c.addEventListener('statechange', () => { if (c !== ctx || document.hidden || c.state === 'running' || c.state === 'closed') return; if (c.state === 'interrupted') gone = 1; wake(); });
  return true;
}
function init() { if (!ctx && build()) preload(CORE); }

/* ---------- رجوع الصوت بعد الخلفية (نسخة 218) ----------
   الآيفون لما بترجع للعبة ساعات بيسيب محرّك الصوت واقف، أو بيقول إنه شغال ومفيش صوت طالع.
   بنصحّيه ونتأكد إن وقته ماشي بجد، ولو لسه ميت بنعمل محرّك جديد من أول لمسة ونرجّع كل الأصوات المستمرة مكانها */
let gone = 0, sick = 0, wk = 0; const fresh = new Set();
export function onAudioNew(fn) { fresh.add(fn); }
const ticking = async () => { const c = ctx, t = c.currentTime; await sleep(160); return c === ctx && c.state === 'running' && c.currentTime > t + .02; };
async function wake() {
  if (!ctx || document.hidden) return; const id = ++wk;
  for (const d of [0, 200, 500, 1000, 1800, 3000]) {
    if (d) await sleep(d); if (id !== wk || document.hidden) return;
    if (await ticking()) { sick = 0; return; }
    if (id !== wk || document.hidden) return; const c = ctx; if (d > 200) sick = 1;   // محاولتين ومفيش: اللمسة الجاية تعمل محرّك جديد
    if (c.state === 'running') await soon(c.suspend(), 300);   // بيقول شغال ووقته واقف: نقفله ونفتحه
    if (c === ctx && !document.hidden) await soon(c.resume(), 400);
  }
}
// نظام صوت الموبايل مشترك مع التلفزيون (يوتيوب)، فمبنلمسوش وهو شغال
function rebuild() {
  const old = ctx, dead = sick; if (!build()) { ctx = old; return; } gone = sick = 0; wk++;
  try { const a = navigator.audioSession; if (dead && a && !live && !document.querySelector('iframe[src*="youtube"]')) { const t = a.type; a.type = 'auto'; a.type = t; } } catch { }
  ctx.resume().catch(() => { }); for (const k in pend) delete pend[k];
  loops.forEach((h, k) => { h.src = h.g = null; h.dead = true; const n = { ...h, dead: false }; loops.set(k, n); loopStart(k, n); });
  setTimeout(() => { try { old.close().catch(() => { }); } catch { } }, 1200);
  fresh.forEach(f => { try { f(ctx); } catch (e) { console.warn('audio new', e); } });
  setTimeout(wake, 300);
}
// المتصفح مش بيسمح بالصوت غير بعد أول لمسة. capture عشان زرار بيوقف اللمسة ميمنعش الصوت يرجع
const touched = e => {
  if (!ctx) return init();
  if (e.type !== 'pointerdown' && (sick || (IOS && gone && live !== 2))) return rebuild();
  if (ctx.state !== 'running') { ctx.resume().catch(() => { }); setTimeout(wake, 350); }
};
['pointerdown', 'keydown', 'touchend', 'click'].forEach(ev => addEventListener(ev, touched, { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) { gone = 1; wk++; ctx.suspend().catch(() => { }); } else wake();
});
addEventListener('pageshow', wake); addEventListener('focus', () => { if (ctx && ctx.state !== 'running') wake(); });
try { navigator.audioSession && navigator.audioSession.addEventListener('statechange', () => { if (navigator.audioSession.state === 'active' && ctx && ctx.state !== 'running') wake(); }); } catch { }
// كل ثانيتين: محرّك الصوت لسه ماشي؟
let hbT = 0, hbC = -1, hbN = 0;
function heart(dt) {
  if ((hbT += dt) < 2 || document.hidden) return; hbT = 0; const t = ctx.currentTime, ok = ctx.state === 'running' && t !== hbC; hbC = t;
  if (ok) hbN = 0; else if (++hbN === 1 || hbN % 5 === 0) wake();
}

/* ---------- تحميل الملفات ---------- */
const buf = {}, pend = {};
function load(n) {
  if (buf[n]) return Promise.resolve(buf[n]);
  if (pend[n]) return pend[n];
  if (!ctx) return Promise.resolve(null);
  pend[n] = fetch(`sounds/${n}.m4a?v=${n.startsWith('n_') ? VER + 1 : VER}`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
    .then(a => new Promise((res, rej) => { const p = ctx.decodeAudioData(a, res, rej); p && p.catch && p.catch(rej); }))
    .then(b => { b._n = n; return (buf[n] = b); }).catch(() => { delete pend[n]; return null; });
  return pend[n];
}
export function preload(list) {
  if (!ctx) return;
  let i = 0;
  const next = () => { if (i >= list.length) return; load(list[i++]).then(() => setTimeout(next, 30)); };
  next(); next();
}
const CORE = ['click', 'pop', 'tick', 'coin', 'success', 'st_wood1', 'st_wood2', 'st_wood3', 'st_wood4', 'st_grass1', 'st_grass2', 'st_grass3', 'st_grass4', 'door_open', 'door_close', 'msg_in', 'msg_out', 'fail', 'win', 'ding'];

/* ---------- مكانك (السامع) ---------- */
const L = { x: 0, z: 0, rx: 1, rz: 0 };
// الأبواب المقفولة بتوطّي الصوت اللي جاي من أوضة تانية (نسخة 111)
let occl = null;
export function setOcclusion(fn) { occl = fn; }
export function setListener(x, z, rx, rz) { L.x = x; L.z = z; const m = Math.hypot(rx, rz) || 1; L.rx = rx / m; L.rz = rz / m; }
function spatial(at, near = 1.6, far = 16) {
  if (!at) return { g: 1, p: 0 };
  const dx = at.x - L.x, dz = at.z - L.z, d = Math.hypot(dx, dz);
  let g = d <= near ? 1 : Math.max(0, 1 - (d - near) / (far - near)); g = g * g;
  if (occl) { try { g *= occl(at); } catch { } }
  const p = d < .4 ? 0 : Math.max(-1, Math.min(1, (dx * L.rx + dz * L.rz) / d)) * .75;
  return { g, p };
}
// 🎧 صوت بيتحدد مكانه بالودان (ليلة الرعب): قدامك ولا وراك، قريب ولا بعيد، ومكتوم لو ورا حيطة. fn(at) بترجع { g, hz }
let sp3 = null;
export function set3D(fn) { sp3 = fn; }
// اللي بيسمع كل صوت بييجي من مكان (الاستغماية بترسم منه جهة الصوت على الشاشة)
let hear = null;
export function setHear(fn) { hear = fn; }
function put3(g, at, near, far, pan, tc) {
  let x = 0, z = -1, hz = 18000, v = 1;
  if (pan !== undefined) { x = pan || 0; z = pan ? .25 : .9; } else if (at) {
    const dx = at.x - L.x, dz = at.z - L.z, d = Math.hypot(dx, dz) || .01, m = sp3 ? sp3(at, d) : null; x = (dx * L.rx + dz * L.rz) / d; z = -(dx * L.rz - dz * L.rx) / d; if (d < .5) { x *= d * 2; }
    v = d <= near ? 1 : Math.max(0, 1 - (d - near) / (far - near)); v = Math.pow(v, 1.7) * (m ? m.g : 1); hz = Math.min(18000 - d * 1100, m ? m.hz : 18000); }
  const P = g._p3, t = ctx.currentTime; if (P.positionX) { if (tc) { P.positionX.setTargetAtTime(x, t, tc); P.positionZ.setTargetAtTime(z, t, tc); } else { P.positionX.value = x; P.positionZ.value = z; } } else P.setPosition(x, 0, z);
  if (tc) g._lp.frequency.setTargetAtTime(Math.max(300, hz), t, tc); else g._lp.frequency.value = Math.max(300, hz); return v;
}
function chain3(vol, at, near, far, pan) {
  const g = ctx.createGain(), p = g._p3 = ctx.createPanner(), f = g._lp = ctx.createBiquadFilter(); p.panningModel = 'HRTF'; p.distanceModel = 'linear'; p.rolloffFactor = 0; f.type = 'lowpass'; f.Q.value = .4;
  g.gain.value = vol * put3(g, at, near, far, pan) * 1.25; g.connect(f); f.connect(p); p.connect(sfxBus); g._pan = { disconnect() { f.disconnect(); p.disconnect(); } }; return g;
}
function chain(vol, at, near, far, pan) {
  if (sp3 && ctx.createPanner && (at || pan !== undefined)) return chain3(vol, at, near, far, pan);
  const g = ctx.createGain(), s = spatial(at, near, far); if (pan !== undefined) s.p = pan;
  g.gain.value = vol * s.g;
  let out = g;
  if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = s.p; g.connect(p); out = p; g._pan = p; }
  out.connect(sfxBus);
  return g;
}

/* ---------- الأصوات ---------- */
// f: ملف أو أكتر (بيختار عشوائي)، v: العلو، r: تغيير بسيط في الطبقة عشان ميبقاش ممل
const pick = a => a[(Math.random() * a.length) | 0];
const S = {
  click: { f: ['click'], v: .35 }, pop: { f: ['pop'], v: .35, r: .08 }, tick: { f: ['tick'], v: .4 },
  coin: { f: ['coin'], v: .55, r: .06 }, cash: { f: ['cash'], v: .6 }, ding: { f: ['ding'], v: .45 },
  msgIn: { f: ['msg_in'], v: .55 }, msgOut: { f: ['msg_out'], v: .45 },
  success: { f: ['success'], v: .5 }, win: { f: ['win'], v: .55 }, applause: { f: ['applause'], v: .55 },
  level: { f: ['level'], v: .55 }, fail: { f: ['fail'], v: .45 },
  gift: { f: ['gift'], v: .7 }, party: { f: ['party'], v: .6, then: [['win', .5]] },
  flip: { f: ['flip'], v: .6, r: .1 }, timer: { f: ['timer'], v: .5 },
  door: { f: ['door_open'], v: .8, then: [['door_close', .9]] }, doorOpen: { f: ['door_open'], v: .8 }, doorClose: { f: ['door_close'], v: .8 },
  doorbell: { f: ['doorbell'], v: .6 }, knock: { f: ['knock'], v: .8 },
  stWood: { f: ['st_wood1', 'st_wood2', 'st_wood3', 'st_wood4'], v: .32, r: .07 },
  stGrass: { f: ['st_grass1', 'st_grass2', 'st_grass3', 'st_grass4'], v: .3, r: .07 },
  stHard: { f: ['st_hard1', 'st_hard2', 'st_hard3', 'st_hard4'], v: .3, r: .07 },
  stSand: { f: ['st_sand1', 'st_sand2', 'st_sand3'], v: .32, r: .07 },
  stTile: { f: ['st_hard1', 'st_hard2', 'st_hard3', 'st_hard4'], v: .24, r: .1 },
  stCarpet: { f: ['st_wood1', 'st_wood2', 'st_wood3', 'st_wood4'], v: .11, r: .05 },
  sitSoft: { f: ['sit_soft'], v: .7 }, creak: { f: ['creak'], v: .5, r: .08 }, blanket: { f: ['blanket'], v: .7 },
  yawn: { f: ['yawn'], v: .5 }, cloth: { f: ['cloth', 'cloth2'], v: .6, r: .06 }, drawer: { f: ['drawer'], v: .6 },
  latch: { f: ['latch'], v: .6 }, wipe: { f: ['wipe'], v: .5, r: .08 }, switch: { f: ['switch'], v: .6 }, tvOn: { f: ['tv_on'], v: .7 },
  chop: { f: ['chop1', 'chop2', 'chop3', 'chop4'], v: .7, r: .06 }, scrub: { f: ['dish1', 'dish2', 'dish3', 'dish4'], v: .45, r: .06 },
  cutlery: { f: ['cutlery'], v: .6 }, crunch: { f: ['crunch'], v: .8 }, drink: { f: ['drink'], v: .7 }, gulp: { f: ['gulp'], v: .7 },
  tapOn: { f: ['tap_on'], v: .6 }, tapOff: { f: ['tap_off'], v: .6 }, flush: { f: ['flush'], v: .75, long: 1 },
  pour: { f: ['pour'], v: .6 }, water: { f: ['splash1'], v: .4, r: .15 }, splash: { f: ['splash1', 'splash2', 'splash3'], v: .55, r: .08 },
  bubble: { f: ['bubble'], v: .5, r: .1 }, drip: { f: ['drip'], v: .5 },
  meow: { f: ['meow1', 'meow2', 'meow3'], v: .6, r: .05 },
  giggle: { f: ['baby_coo'], v: .6, r: .12, then: [['baby_coo', .45]] }, babyCoo: { f: ['baby_coo'], v: .6, r: .12 }, kids: { f: ['giggles'], v: .5 },
  // نونة حقيقية: عياط، زنّة، مناغاة، وضحكة طفلة (تسجيلات CC0)
  cry: { f: ['baby_cry1', 'baby_cry2'], v: .5, r: .04, long: 1 }, fuss: { f: ['baby_fuss'], v: .42, r: .06, long: 1 }, babble: { f: ['baby_bab1', 'baby_bab2'], v: .45, r: .07, long: 1 }, kidLaugh: { f: ['kid_laugh1', 'kid_laugh2'], v: .5, r: .07, long: 1 },
  lullaby: { f: ['lullaby'], v: .5, long: 1 }, guitar: { f: ['guitar'], v: .75, long: 1 }, zaffa: { f: ['zaffa'], v: .8, long: 1 },
  laughM: { f: ['laugh_m'], v: .6 }, laughF: { f: ['laugh_f'], v: .6 },
  screamM: { f: ['scream_m'], v: .55 }, screamF: { f: ['scream_f'], v: .55 },
  hug: { f: ['hug'], v: .6 }, kiss: { f: ['kiss'], v: .7, r: .05 },
  boo: { f: ['boo'], v: .7 }, whistle: { f: ['whistle'], v: .55 }, squash: { f: ['squash'], v: .7 }, slip: { f: ['slip'], v: .7 },
  squeak: { f: ['squeak1', 'squeak2'], v: .45, r: .1 }, spray: { f: ['spray'], v: .6, r: .06 },
  thunder: { f: ['thunder'], v: .75, r: .06, long: 1 }, alarm: { f: ['alarm'], v: .45 }, smokeAlarm: { f: ['smoke_alarm'], v: .4 },
  power: { f: ['power_off'], v: .7, pre: 'switch' }, powerOn: { f: ['power_on'], v: .6, pre: 'switch' },
  horn: { f: ['horn'], v: .7 }, crash: { f: ['crash'], v: .8, r: .05 }, engine: { f: ['car_start'], v: .7, long: 1 }, carDoor: { f: ['car_door'], v: .7 },
  boom: { f: ['fireworks'], v: .6, r: .06 },
  coSting: { f: ['co_sting'], v: .85, long: 1 }, coSlam: { f: ['co_slam'], v: .9, r: .04, long: 1 }, coLaunch: { f: ['co_launch'], v: .85, long: 1 }, coGrowl: { f: ['co_growl'], v: .8, long: 1 },   // قطر الموت (نسخة 194)
  lswitchOn: { f: ['lswitch_on'], v: .7 }, lswitchOff: { f: ['lswitch_off'], v: .7 },
};
const LOG = /[?&]sndlog/.test(location.search) ? (window.__snd = []) : null; // للتجربة بس
if (LOG) { // لوحة صغيرة بتبين آخر أصوات اشتغلت (بتظهر بس في وضع التجربة ?sndlog)
  const el = document.createElement('div'); el.id = 'sndlog';
  el.style.cssText = 'position:fixed;left:8px;top:120px;z-index:999;background:#000a;color:#9f9;font:11px monospace;padding:4px;max-width:260px;white-space:pre;pointer-events:none';
  addEventListener('DOMContentLoaded', () => document.body.appendChild(el)); if (document.body) document.body.appendChild(el);
  const push = LOG.push.bind(LOG); LOG.push = e => { push(e); el.textContent = LOG.slice(-14).map(x => x.join(' ')).join('\n') + '\nloops: ' + [...loops.keys()].join(','); return LOG.length; };
}
function playBuf(b, vol, rate, at, near, far, when = 0, pan) {
  LOG && LOG.push(['play', b._n, +vol.toFixed(2)]);
  const src = ctx.createBufferSource(); src.buffer = b; src.playbackRate.value = rate;
  const g = chain(vol, at, near, far, pan); src.connect(g);
  src.start(ctx.currentTime + when);
  src.onended = () => { try { g.disconnect(); g._pan && g._pan.disconnect(); } catch { } };
  return src;
}
// sfx('اسم', { at: {x,z}, vol, rate, g: 'm'|'f' })
export function sfx(name, o = {}) {
  if (hear && o.at) { try { hear(name, o.at, o.vol ?? 1, o.near ?? 1.6, o.far ?? 16); } catch { } }
  if (!ctx || !sfxOn) return;
  if (name === 'step') name = 'stWood';
  if (name === 'scream') name = o.g === 'm' ? 'screamM' : 'screamF';
  if (name === 'laugh') name = o.g === 'f' ? 'laughF' : 'laughM';
  const d = S[name];
  if (!d) { LOG && SYN[name] && LOG.push(['syn', name]); try { SYN[name] && SYN[name](o); } catch { } return; }
  const vol = (o.vol ?? 1) * d.v, at = o.at || null, near = o.near ?? 1.6, far = o.far ?? 16;
  if (at && (sp3 ? Math.hypot(at.x - L.x, at.z - L.z) > far : spatial(at, near, far).g < .004)) return; // بعيد أوي
  const rate = (o.rate || 1) * (d.r ? 1 + (Math.random() * 2 - 1) * d.r : 1);
  const t0 = performance.now();
  const go = (n, when) => load(n).then(b => {
    if (!b || !sfxOn) return;
    const late = (performance.now() - t0) / 1000;
    if (late > .6 && !d.then && !d.long) return; // اتأخر في التحميل أوي، يبقى نسيبه
    playBuf(b, vol, rate, at, near, far, Math.max(0, when - late), o.pan);
  });
  if (d.pre) go(S[d.pre].f[0], 0);
  go(pick(d.f), d.pre ? .12 : 0);
  (d.then || []).forEach(([n, w]) => go(n, w));
}

/* ---------- أصوات مستمرة (الدش، الطاسة، التلفزيون، العربية…) ---------- */
// الملفات دي متقطعة بحيث تتلف من غير ما يبان لها أول من آخر (فيها 0.1 ثانية زيادة من كل ناحية)
const LOOPS = {
  fry: .42, sink: .45, faucet: .45, shower: .5, washer: .55, fridge_hum: .22, boil: .35, bubbles: .3, fountain: .45,
  fire: .55, tv: .42, purr: .45, rain: .5, eng_lo: .5, eng_hi: .5, amb_day: .32, amb_night: .26, amb_sea: .55, amb_crowd: .4,
  hairdryer: .42, tubfill: .5, slosh: .4, brush: .38, drain: .45,
  radio_calm: .55, radio_shaabi: .5, radio_love: .6, skid: .4, fair_music: .4, coaster: .6, clack: .5, co_wind: .7, co_drone: .6, co_heart: .9,   // راديو العربية وصوت الكاوتش (نسخة 154)
};
const LEN = {
  fry: 12, sink: 12, faucet: 10, shower: 9, washer: 12, fridge_hum: 10, boil: 3.4, bubbles: 10, fountain: 12, fire: 2.4, tv: 16,
  purr: 6, rain: 3.2, eng_lo: 3.3, eng_hi: 3.1, amb_day: 18, amb_night: 18, amb_sea: 18, amb_crowd: 18,
  hairdryer: 4.5, tubfill: 7, slosh: 6.4, brush: 3.0, drain: 6.5,
  radio_calm: 22.326, radio_shaabi: 18.462, radio_love: 26.667, skid: 1.6, fair_music: 18.947, coaster: 4, clack: 2, co_wind: 6, co_drone: 8, co_heart: 1,
};
const loops = new Map();
export function loopOn(key, name, o = {}) {
  if (!ctx) return;
  let h = loops.get(key);
  if (h && h.name === name && !h.dead) { loopSet(key, o); return; }
  if (h) loopOff(key, .25);
  h = { name, vol: o.vol ?? 1, rate: o.rate ?? 1, at: o.at || null, near: o.near ?? 1.6, far: o.far ?? 14, src: null, g: null, dead: false };
  loops.set(key, h); loopStart(key, h, o);
}
function loopStart(key, h, o = {}) {
  const name = h.name; h.from = o.from || h.from;
  load(name).then(b => {
    if (!b || h.dead || h.src || loops.get(key) !== h) return;
    const src = ctx.createBufferSource(); src.buffer = b; src.loop = true;
    const body = Math.min(LEN[name] || b.duration - .2, b.duration - .15);
    src.loopStart = .1; src.loopEnd = .1 + body;
    src.playbackRate.value = h.rate;
    const g = sp3 && h.at && ctx.createPanner ? chain3(0, h.at, h.near, h.far) : chain(0, null); src.connect(g);
    h.src = src; h.g = g;
    src.start(0, .1 + (typeof h.from === 'function' ? Math.max(0, h.from()) % body : Math.random() * body * .9));   // from: من نفس النقطة عند الكل
    LOG && LOG.push(['loop', name, key]);
    apply(h, .2);
  });
}
function apply(h, tc = .12) {
  if (!h.g) return;
  const s = h.g._p3 ? { g: put3(h.g, h.at, h.near, h.far, undefined, .08) * 1.25, p: 0 } : spatial(h.at, h.near, h.far);
  const v = h.vol * (LOOPS[h.name] ?? .4) * s.g;
  h.g.gain.setTargetAtTime(v, ctx.currentTime, tc);
  if (h.g._pan && h.g._pan.pan) h.g._pan.pan.setTargetAtTime(s.p, ctx.currentTime, .1);
  h.src.playbackRate.setTargetAtTime(h.rate, ctx.currentTime, .08);
}
export function loopSet(key, o) { const h = loops.get(key); if (!h) return; Object.assign(h, o); apply(h); }
export function loopOff(key, fade = .3) {
  const h = loops.get(key); if (!h) return;
  h.dead = true; loops.delete(key);
  if (!h.g) return;
  h.g.gain.setTargetAtTime(0, ctx.currentTime, fade / 3);
  const src = h.src, g = h.g;
  setTimeout(() => { try { src.stop(); src.disconnect(); g.disconnect(); g._pan && g._pan.disconnect(); } catch { } }, fade * 1000 + 300);
}
// أصوات بتيجي مع مكان بيتحمّل لوحده (ليلة الرعب)
export function addSounds(s, l, len) { Object.assign(S, s); Object.assign(LOOPS, l); Object.assign(LEN, len); }
export function loopHas(key) { return loops.has(key); }
export function loopKeys() { return [...loops.keys()]; }
// كل شوية نحدّث علو الأصوات المستمرة حسب مكانك
let accT = 0;
export function tickAudio(dt) { if (!ctx) return; heart(dt); if ((accT += dt) < .1) return; accT = 0; loops.forEach(h => apply(h, .15)); vox.forEach(v => v.move()); }

/* ---------- 🎶 نوتة علبة موسيقى (معلّقة سرير النونة، نسخة 141) ----------
   نغمة صافية بتخفت بالراحة + توافقية عالية قصيرة زي سنان علبة الموسيقى، وبتطلع من مكان السرير */
export function musicBoxNote(f, o = {}) {
  if (!ctx || !sfxOn) return;
  const at = o.at || null, near = 1.4, far = 12;
  if (at && spatial(at, near, far).g < .004) return;
  const t = ctx.currentTime + .02, out = chain((o.vol ?? 1) * .11, at, near, far);
  [[1, 1, 1.7], [2, .16, .7], [3.98, .28, .32]].forEach(([k, a, d]) => {
    const os = ctx.createOscillator(), g = ctx.createGain();
    os.type = 'sine'; os.frequency.value = f * k;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    os.connect(g); g.connect(out); os.start(t); os.stop(t + d + .05);
  });
  setTimeout(() => { try { out.disconnect(); out._pan && out._pan.disconnect(); } catch { } }, 2000);
}

/* ---------- 🗣️ صوت الشخصيات وهي بتتكلم (نسخة 252) ----------
   الصوت بييجي من جوجل حتة حتة، فبيتشغل وهو لسه بييجي: كل حتة بتلزق في اللي قبلها من غير تكّة، وبيطلع من مكان الشخصية.
   voiceLevel(id): علو صوتها دلوقتي (0..1) عشان بُقها يتحرك معاه، أو null لو ساكتة */
const vox = new Map(), VNEAR = 3.5, VFAR = 15;
export function voiceLevel(id) {
  const v = vox.get(id); if (!v || !ctx) return null; const t = ctx.currentTime, E = v.env; while (v.i < E.length - 1 && E[v.i + 1][0] <= t) v.i++;
  if (v.over && t > v.next + .05) { v.kill(); return null; } const e = E[v.i]; return !e || t < E[0][0] || (!v.over && t > v.next + .4) ? null : t > v.next ? 0 : e[1];
}
export function voiceStop(id) { if (id === undefined) return vox.forEach(v => v.kill(.12)); const v = vox.get(id); v && v.kill(.12); }
// lo: أقل علو، للي بيكلم الشخصية من بعيد عشان يسمع ردها وهو في مكانه (نسخة 259)
export function voiceOut(id, at, lo = 0) {
  init(); if (!ctx || !sfxOn) return null; if (ctx.state !== 'running') ctx.resume().catch(() => { }); voiceStop(id);
  const c = ctx, pos = () => (typeof at === 'function' ? at() : at) || null, g = chain(1, pos(), VNEAR, VFAR), SR = c.sampleRate, srcs = new Set();
  let q = [], n = 0, dead = 0, a = [0, 0, 0], ph = 0, started = 0;   // a: آخر تلات عينات عشان التحويل لتردد الموبايل يكمّل من مكانه
  const v = {
    env: [], i: 0, next: 0, over: 0, move() { const s = spatial(pos(), VNEAR, VFAR), f = s.g < lo; g.gain.setTargetAtTime(f ? lo : s.g, c.currentTime, .15); g._pan && g._pan.pan && g._pan.pan.setTargetAtTime(f ? s.p * .5 : s.p, c.currentTime, .15); },
    push(x, sr) {   // x: Float32 مونو
      if (dead || !x.length) return; const y = new Float32Array(x.length + 3); y.set(a); y.set(x, 3); a = y.slice(-3); const st = sr / SR, m = Math.max(0, Math.ceil((x.length - ph) / st)), o = new Float32Array(m);
      for (let k = 0; k < m; k++) { const p = ph + k * st, i = p | 0, f = p - i, A = y[i], B = y[i + 1], C = y[i + 2], D = y[i + 3] ?? C; o[k] = B + .5 * f * (C - A + f * (2 * A - 5 * B + 4 * C - D + f * (3 * (B - C) + D - A))); }
      ph = ph + m * st - x.length; q.push(o); n += m; if (n > SR * (started ? .12 : .3)) flush();
    },
    done() { if (dead) return; flush(); v.over = 1; if (!started) v.kill(); },
    kill(f = 0) { if (dead) return; dead = 1; if (vox.get(id) === v) vox.delete(id); if (f) g.gain.setTargetAtTime(0, c.currentTime, f / 3); setTimeout(() => { srcs.forEach(s => { try { s.stop(); } catch { } }); try { g.disconnect(); g._pan && g._pan.disconnect(); } catch { } }, f * 1000 + 30); },
    get dead() { return !!dead; }, get left() { return dead ? 0 : Math.max(0, v.next - c.currentTime); },
  };
  function flush() {
    if (!n || c !== ctx) return; const b = c.createBuffer(1, n, SR), d = b.getChannelData(0); let o = 0; for (const x of q) { d.set(x, o); o += x.length; } q = []; n = 0;
    const t = Math.max(v.next, c.currentTime + (started ? .02 : .05)), s = c.createBufferSource(), W = SR / 30 | 0; s.buffer = b; s.connect(g); s.start(t); srcs.add(s); s.onended = () => srcs.delete(s); started = 1; v.next = t + b.duration;
    LOG && LOG.push(['vox', id, +b.duration.toFixed(2)]);
    for (let i = 0; i < d.length; i += W) { let r = 0, e = Math.min(d.length, i + W); for (let k = i; k < e; k += 4) r += d[k] * d[k]; v.env.push([t + i / SR, Math.min(1, Math.sqrt(r / ((e - i) / 4 || 1)) * 5.5)]); }
  }
  vox.set(id, v); if (lo) { const s = spatial(pos(), VNEAR, VFAR); if (s.g < lo) { g.gain.cancelScheduledValues(0); g.gain.value = lo; } } return v;
}
// جملة قصيرة متسجلة: at0 مكانها في الملف وطولها (ثواني)
export async function voiceClip(id, file, at0, len, at, lo) {
  init(); if (!ctx || !sfxOn) return; const b = await load(file); if (!b || !sfxOn) return; const v = voiceOut(id, at, lo); if (!v) return;
  const d = b.getChannelData(0), k = b.sampleRate; v.push(d.slice(at0 * k | 0, (at0 + len) * k | 0), k); v.done(); return v;
}

/* ---------- الرسايل الصوتية لازم تتسمع حتى لو الموبايل صامت ---------- */
// محرّك الصوت نفسه (للرسايل الصوتية): بينده من دوسة عشان المتصفح يسمح
export function audioCtx() { init(); if (ctx && ctx.state !== 'running') ctx.resume().catch(() => { }); return ctx; }
// للتجربة بس
export const audioDbg = () => ({ ctx, st: ctx && ctx.state, t: ctx && ctx.currentTime, gone, sick, loops: loops.size, master });
export function voiceMode(on) { session(on ? 'playback' : 'ambient'); }
export function recMode(on) { session(on ? 'play-and-record' : 'ambient'); }

/* ---------- صوتين بس ملقيتلهمش تسجيل حر، فلسه معمولين بالكود ---------- */
function tone(f, dur, type = 'sine', vol = .1, f2 = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + dur + .05);
}
// نفَس/عطسة/كحة: نويز بفلتر، وبيطلع من مكان اللي عمله (at)
function puff(dur, vol, f0, f1, delay, at, q = 1.4) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, n = Math.max(1, (ctx.sampleRate * dur) | 0), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = b;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.03, dur / 3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  const out = chain(1, at, 1, 14);
  src.connect(f); f.connect(g); g.connect(out); src.start(t); src.stop(t + dur + .05);
  src.onended = () => { try { out.disconnect(); out._pan && out._pan.disconnect(); } catch { } };
}
const SYN = {
  // كف في كف (نسخة 178)
  clap1: (o = {}) => { const at = o.at || null, v = o.vol ?? 1; puff(.035, .6 * v, 1900, 1200, 0, at, 1.1); puff(.09, .22 * v, 1100, 700, .012, at, 1.6); },
  // التواليت (نسخة 149): الشطاف، ورق التواليت، التانك وهو بيتملي، بخاخة المعطر، الغطا
  shattaf: (o = {}) => { const at = o.at || null, v = o.vol ?? 1; for (let i = 0; i < 4; i++) puff(.62, .2 * v, 2600 - i * 120, 2100, i * .5, at, .9); },
  tpaper: (o = {}) => { const at = o.at || null, v = o.vol ?? 1; for (let i = 0; i < 5; i++) puff(.07, .16 * v, 1700, 1200, i * .1, at, 1.1); puff(.16, .22 * v, 3200, 1800, .55, at, 1.4); },
  refill: (o = {}) => { const at = o.at || null, v = o.vol ?? 1; for (let i = 0; i < 9; i++) puff(.6, .1 * v * (1 - i / 11), 700 + i * 40, 900 + i * 40, i * .5, at, 2.2); },
  aerosol: (o = {}) => { const at = o.at || null, v = o.vol ?? 1; puff(.42, .26 * v, 6200, 5200, 0, at, .7); },
  lid: (o = {}) => { const at = o.at || null, v = o.vol ?? 1; puff(.07, .5 * v, 420, 260, 0, at, 2.5); puff(.05, .2 * v, 1400, 900, .01, at, 3); },
  // عطسة: «آآه…» بنفَس طالع، وبعدين «تشّو» قوية
  sneeze: (o = {}) => { const at = o.at || null, v = o.vol ?? 1, hi = o.g === 'f' ? 1.25 : 1; puff(.5, .09 * v, 700 * hi, 1500 * hi, 0, at, 2); puff(.32, .5 * v, 3200 * hi, 1100 * hi, .58, at, .9); puff(.18, .18 * v, 900 * hi, 500 * hi, .72, at, 1.5); },
  // كحة صغيرة مكتومة
  cough: (o = {}) => { const at = o.at || null, v = o.vol ?? 1, hi = o.g === 'f' ? 1.2 : 1; puff(.16, .32 * v, 900 * hi, 420 * hi, 0, at, 1.1); puff(.14, .22 * v, 800 * hi, 400 * hi, .24, at, 1.1); },
  zaghrouta: () => { for (let i = 0; i < 22; i++) tone(1300 + (i % 2) * 260, .07, 'sine', .05, null, i * .07); tone(1500, .6, 'sine', .05, 1900, 1.55); },
  cry: () => { for (let i = 0; i < 3; i++) tone(520 + Math.random() * 60, .32, 'sawtooth', .025, 420, i * .38); },
  // دقة قلب (لب-دب) لما الحرامي قريب
  heart: (o = {}) => { const v = Math.min(1, o.vol ?? .7); tone(95, .16, 'sine', .32 * v, 48); tone(190, .07, 'triangle', .05 * v, 90); tone(85, .18, 'sine', .26 * v, 44, .2); tone(170, .07, 'triangle', .04 * v, 80, .2); },
  // سارينة البوليس
  // الجوع (نسخة 127): كركرة بطن، تأفف، تثاؤب
  growl: (o = {}) => { const at = o.at || null, v = o.vol ?? 1; for (let i = 0; i < 6; i++) puff(.14 + Math.random() * .12, .55 * v, 120 + Math.random() * 90, 60 + Math.random() * 30, i * .12 + Math.random() * .05, at, 8); },
  sigh: (o = {}) => { const at = o.at || null, v = o.vol ?? 1, hi = o.g === 'f' ? 1.25 : 1; puff(.85, .3 * v, 1100 * hi, 380 * hi, 0, at, 1.1); },
  yawn: (o = {}) => { const at = o.at || null, v = o.vol ?? 1, hi = o.g === 'f' ? 1.3 : 1; puff(1.3, .22 * v, 420 * hi, 260 * hi, 0, at, 2.5); puff(.6, .16 * v, 700 * hi, 300 * hi, 1.1, at, 1.2); },
  // القطة (نسخة 139): فحيح، زقزقة عصافير، «مررر» صغيرة، خربشة
  hiss: (o = {}) => { const at = o.at || null; puff(.9, .5 * (o.vol ?? 1), 5200, 3600, 0, at, .7); },
  chirp: (o = {}) => { const v = .03 * (o.vol ?? 1); for (let i = 0; i < 3 + (Math.random() * 3 | 0); i++) tone(3200 + Math.random() * 900, .07, 'sine', v, 4600 + Math.random() * 600, i * .11); },
  trill: (o = {}) => { const v = .05 * (o.vol ?? 1); tone(520, .16, 'triangle', v, 760); tone(760, .12, 'sine', v * .7, 620, .14); },
  scratch: (o = {}) => { const at = o.at || null; for (let i = 0; i < 4; i++) puff(.09, .22 * (o.vol ?? 1), 2600, 1800, i * .12, at, 1.2); },
  // الكلب (نسخة 140): نباح «هاو» بصوت تخين، وعياط رفيع
  bark: (o = {}) => { const at = o.at || null, v = o.vol ?? 1; puff(.16, .9 * v, 900, 380, 0, at, 1.6); puff(.12, .5 * v, 1700, 600, .01, at, 2.2); tone(260, .14, 'sawtooth', .035 * v, 150); },
  whine: (o = {}) => { const v = .03 * (o.vol ?? 1); tone(900, .35, 'sine', v, 1250); tone(1250, .3, 'sine', v * .8, 820, .32); },
  siren: () => { for (let i = 0; i < 2; i++) { tone(640, .5, 'triangle', .045, 1250, i * 1.0); tone(1250, .5, 'triangle', .045, 640, i * 1.0 + .5); } },
};

export function isMusic() { return false; }
export function setMusic() { }
export function isSfx() { return sfxOn; }
export function setSfx(on) {
  sfxOn = on; put('sfx', on); init();
  if (sfxBus) sfxBus.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, .05);
}
