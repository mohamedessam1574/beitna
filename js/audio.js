// أصوات ومزيكا متولدة بالكود (من غير ملفات)
let ctx = null, master, sfxBus, musicBus, musicTimer = null, nextT = 0, step = 0;
const get = (k, d) => { try { const v = localStorage.getItem('beitna_' + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem('beitna_' + k, JSON.stringify(v)); } catch { } };
let musicOn = false, sfxOn = get('sfx', true);

function init() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.gain.value = sfxOn ? 1 : 0; sfxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.gain.value = musicOn ? .8 : 0; musicBus.connect(master);
  startMusic();
}
// المتصفح مش بيسمح بالصوت غير بعد أول لمسة
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { init(); ctx && ctx.state === 'suspended' && ctx.resume(); }, { passive: true }));

function tone(f, dur, type = 'sine', vol = .1, f2 = null, delay = 0, bus = sfxBus) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .05);
}
let noiseBuf = null;
function noise(dur, vol = .1, freq = 1500, delay = 0, q = 1) {
  if (!ctx) return;
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t, Math.random() * .5); s.stop(t + dur + .05);
}
const midi = n => 440 * Math.pow(2, (n - 69) / 12);

const SFX = {
  pop: () => tone(520, .09, 'sine', .12, 900),
  zaffa: () => { const P = [1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0]; for (let r = 0; r < 4; r++) P.forEach((b, i) => { const d = r * 1.6 + i * .1; if (b) tone(i % 8 === 0 ? 90 : 140, .18, 'sine', .16, 60, d); else if (i % 2) noise(.05, .06, 3500, d, 2); }); [67, 70, 72, 70, 67, 65, 67].forEach((n, i) => tone(midi(n), .3, 'sawtooth', .025, null, i * .45 + .2)); },
  zaghrouta: () => { for (let i = 0; i < 22; i++) tone(1300 + (i % 2) * 260, .07, 'sine', .05, null, i * .07); tone(1500, .6, 'sine', .05, 1900, 1.55); },
  boom: () => { noise(.6, .12, 250, 0, .5); for (let i = 0; i < 5; i++) noise(.05, .05, 4000, .15 + i * .07, 3); },
  click: () => tone(1100, .04, 'triangle', .06),
  step: () => noise(.05, .035, 900 + Math.random() * 300, 0, 2),
  coin: () => { tone(988, .08, 'square', .045); tone(1319, .22, 'square', .045, null, .08); },
  ding: () => { tone(880, .18, 'sine', .1); tone(1320, .3, 'sine', .08, null, .1); },
  chop: () => { noise(.07, .25, 3200, 0, .7); tone(220, .06, 'triangle', .08, 90); },
  splash: () => { noise(.35, .12, 700, 0, .5); noise(.2, .08, 1800, .05, .8); },
  scrub: () => noise(.08, .05, 2500 + Math.random() * 1500, 0, 1.5),
  success: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .09, null, i * .09)),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .35, 'triangle', .1, null, i * .1)),
  level: () => [392, 523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .3, 'square', .05, null, i * .11)),
  fail: () => tone(330, .35, 'sawtooth', .05, 140),
  hug: () => { tone(523, .4, 'sine', .08, 784); tone(659, .5, 'sine', .06, 988, .1); },
  kiss: () => tone(1200, .12, 'sine', .08, 1800),
  flip: () => tone(700, .06, 'triangle', .07, 1000),
  tick: () => tone(1600, .025, 'square', .03),
  door: () => { tone(160, .25, 'triangle', .1, 120); noise(.15, .05, 400); },
  power: () => { tone(220, .6, 'sawtooth', .07, 40); noise(.3, .08, 300); },
  meow: () => { tone(700, .12, 'sine', .08, 1100); tone(1000, .3, 'sine', .07, 600, .12); },
  gift: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .2, 'sine', .08, null, i * .07)),
  water: () => { for (let i = 0; i < 5; i++) tone(900 + Math.random() * 600, .06, 'sine', .04, 400, i * .05); },
  cry: () => { for (let i = 0; i < 3; i++) tone(520 + Math.random() * 60, .32, 'sawtooth', .025, 420, i * .38); },
  giggle: () => { for (let i = 0; i < 4; i++) tone(900 + i * 80, .09, 'sine', .07, 1300, i * .11); },
  lullaby: () => [72, 76, 79, 76, 72, 74, 76, 72].forEach((n, i) => tone(midi(n), .5, 'sine', .06, null, i * .42)),
  party: () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .3, 'square', .05, null, i * .08)); noise(.4, .08, 3000, .5); },
  alarm: () => { for (let i = 0; i < 4; i++) { tone(880, .18, 'square', .05, null, i * .4); tone(660, .18, 'square', .05, null, i * .4 + .2); } },
  thunder: () => { noise(1.6, .25, 120, 0, .4); noise(.6, .15, 400, .05, .6); },
  crackle: () => { for (let i = 0; i < 4; i++) noise(.04, .08, 2500 + Math.random() * 2000, i * .05, 3); },
  squeak: () => { tone(2200, .08, 'sine', .06, 2800); tone(2400, .08, 'sine', .05, 3000, .1); },
  spray: () => noise(.25, .08, 5000, 0, .5),
  horn: () => { tone(415, .45, 'square', .06); tone(523, .45, 'square', .05); },
  crash: () => { noise(.5, .3, 300, 0, .5); noise(.3, .2, 1500, .02, .8); tone(90, .3, 'sawtooth', .08, 40); },
  engine: () => { tone(80, .8, 'sawtooth', .05, 160); },
  boo: () => { tone(160, .5, 'sawtooth', .09, 90); noise(.3, .12, 600); },
  scream: () => { tone(700, .55, 'sawtooth', .06, 1500); tone(900, .5, 'square', .03, 1700, .05); },
  squash: () => { noise(.12, .3, 900, 0, .7); tone(140, .1, 'square', .07, 60); },
  slip: () => { tone(1200, .5, 'sine', .08, 200); noise(.25, .25, 200, .45, .5); },
  whistle: () => tone(1800, .8, 'sine', .05, 500),
  guitar: () => {
    const notes = [64, 67, 71, 72, 71, 67, 64, 62, 64];
    notes.forEach((n, i) => { tone(midi(n), .6, 'triangle', .07, null, i * .28); tone(midi(n + 12), .3, 'sine', .02, null, i * .28); });
  },
};
export function sfx(name) { try { SFX[name] && SFX[name](); } catch { } }

/* مزيكا لوفاي هادية */
const CH = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]];
const PENTA = [72, 74, 76, 79, 81, 84];
function startMusic() {
  return; // المزيكا اتشالت
  if (musicTimer || !ctx) return;
  nextT = ctx.currentTime + .2;
  const beat = 60 / 74;
  musicTimer = setInterval(() => {
    if (!ctx || ctx.state !== 'running') return;
    while (nextT < ctx.currentTime + 1.2) {
      const bar = Math.floor(step / 8) % 4, s = step % 8, ch = CH[bar];
      if (s === 0) ch.forEach(n => pad(midi(n), beat * 4, nextT));
      if (s === 0 || s === 4) tone(midi(ch[0] - 12), beat * 1.6, 'sine', .07, null, nextT - ctx.currentTime, musicBus);
      if (Math.random() < .38) { const n = PENTA[(Math.random() * PENTA.length) | 0]; tone(midi(n), .7, 'sine', .028, null, nextT - ctx.currentTime, musicBus); }
      if (s % 2 === 1) hat(nextT);
      nextT += beat / 2; step++;
    }
  }, 250);
}
function pad(f, dur, t) {
  const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
  o.type = 'triangle'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = 900;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022, t + .6); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(fl); fl.connect(g); g.connect(musicBus); o.start(t); o.stop(t + dur + .1);
}
function hat(t) {
  if (!noiseBuf) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 7000;
  g.gain.setValueAtTime(.012, t); g.gain.exponentialRampToValueAtTime(.0001, t + .05);
  s.connect(f); f.connect(g); g.connect(musicBus); s.start(t, Math.random() * .5); s.stop(t + .08);
}

export function isMusic() { return musicOn; }
export function setMusic(on) {
  musicOn = on; put('music', on);
  init(); if (musicBus) musicBus.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, .2);
}
export function isSfx() { return sfxOn; }
export function setSfx(on) { sfxOn = on; put('sfx', on); init(); if (sfxBus) sfxBus.gain.value = on ? 1 : 0; }
