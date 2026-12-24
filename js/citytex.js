// 🏙️ صور الشوارع المصرية (نسخة 154): واجهات عمارات، محلات بيافطات، أسفلت ورصيف. كله مرسوم بالكود، والأسامي متألّفة
import * as THREE from 'three';
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const ctex = (c, srgb = true, rep = false) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const speck = (g, x, y, w, h, n, r, a = .05) => { for (let i = 0; i < n; i++) { g.fillStyle = r() < .5 ? `rgba(0,0,0,${a * r()})` : `rgba(255,255,255,${a * r()})`; const s = .8 + r() * 2.4; g.fillRect(x + r() * w, y + r() * h, s, s); } };
const N = 4, C = 256;
/* خلية واحدة: شباك ودور. 0 شيش، 1 إزاز بستارة، 2 تكييف، 3 باب بلكونة، 4 حيطة بقشور، 5 ألوميتال، 6 شباك حمام ومواسير، 7 طوب أحمر سادة،
   8 طوب بشباك، 9 طوب ببلكونة، 10 إزاز مكاتب، 11 شيش نص مفتوح، 12 عقد قديم، 13 سلم العمارة، 14 شباك بحديد، 15 سادة */
export function facadeAtlas() {
  const r = rng(77), [c, g] = cv(N * C), [e, h] = cv(N * C); h.fillStyle = '#000'; h.fillRect(0, 0, N * C, N * C);
  const plaster = (x, y) => { g.fillStyle = '#d9d4ca'; g.fillRect(x, y, C, C); speck(g, x, y, C, C, 1500, r, .07); for (let i = 0; i < 5; i++) { const sx = x + r() * C, q = g.createLinearGradient(0, y, 0, y + C); q.addColorStop(0, 'rgba(70,60,48,.20)'); q.addColorStop(1, 'rgba(70,60,48,0)'); g.fillStyle = q; g.fillRect(sx, y, 3 + r() * 14, C * (.3 + r() * .7)); } g.fillStyle = 'rgba(60,50,40,.22)'; g.fillRect(x, y, C, 5); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y + 5, C, 3); };
  const brick = (x, y) => { g.fillStyle = '#b9ac9b'; g.fillRect(x, y, C, C); for (let j = 0; j < 24; j++) for (let i = -1; i < 10; i++) { const v = r(); g.fillStyle = `rgb(${158 + v * 38 | 0},${88 + v * 28 | 0},${62 + v * 22 | 0})`; g.fillRect(x + Math.max(0, i * 28 + (j % 2) * 14), y + j * 10.7 + 1, Math.min(26, C - i * 28 - (j % 2) * 14), 9); } g.fillStyle = '#c4beb2'; g.fillRect(x, y, C, 26); g.fillRect(x, y, 20, C); g.fillRect(x + C - 20, y, 20, C); speck(g, x, y, C, C, 700, r, .1); };
  const shadow = (x, y, w, hh) => { g.fillStyle = 'rgba(20,16,12,.35)'; g.fillRect(x + 4, y + 5, w + 3, hh + 3); };
  const glass = (x, y, w, hh, cur = 0, lit = .9) => {
    const q = g.createLinearGradient(x, y, x + w * .6, y + hh); q.addColorStop(0, '#8fb0c4'); q.addColorStop(.45, '#40566a'); q.addColorStop(1, '#1f2c38'); g.fillStyle = q; g.fillRect(x, y, w, hh);
    if (cur) { g.fillStyle = 'rgba(228,218,200,.62)'; for (let i = 0; i < 6; i++) { g.fillRect(x + i * w / 24, y, w / 34, hh); g.fillRect(x + w - (i + 1) * w / 24, y, w / 34, hh); } g.fillStyle = 'rgba(228,218,200,.35)'; g.fillRect(x, y, w * .27, hh); g.fillRect(x + w * .73, y, w * .27, hh); }
    if (lit) { const k = h.createLinearGradient(0, y, 0, y + hh); k.addColorStop(0, '#fff0cf'); k.addColorStop(1, '#d79a4e'); h.globalAlpha = lit; h.fillStyle = k; h.fillRect(x, y, w, hh); h.globalAlpha = 1; if (cur) { h.fillStyle = 'rgba(120,70,25,.45)'; h.fillRect(x, y, w * .27, hh); h.fillRect(x + w * .73, y, w * .27, hh); } }
  };
  const frame = (x, y, w, hh, col, t = 6, bars = 1) => { g.strokeStyle = col; g.lineWidth = t; g.strokeRect(x, y, w, hh); h.strokeStyle = '#000'; h.lineWidth = t; h.strokeRect(x, y, w, hh); for (let i = 1; i <= bars; i++) { g.fillStyle = col; g.fillRect(x + w * i / (bars + 1) - t / 2, y, t, hh); h.fillStyle = '#000'; h.fillRect(x + w * i / (bars + 1) - t / 2, y, t, hh); } };
  const louver = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x, y, w, hh); for (let j = 4; j < hh - 3; j += 7) { g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(x + 5, y + j, w - 10, 3); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 5, y + j + 3, w - 10, 1.5); } g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.strokeRect(x, y, w, hh); h.fillStyle = '#000'; h.fillRect(x, y, w, hh); };
  const sill = (x, y, w) => { g.fillStyle = '#efeadf'; g.fillRect(x - 8, y, w + 16, 9); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 8, y + 9, w + 16, 5); const q = g.createLinearGradient(0, y + 12, 0, y + 70); q.addColorStop(0, 'rgba(60,48,36,.28)'); q.addColorStop(1, 'rgba(60,48,36,0)'); g.fillStyle = q; g.fillRect(x, y + 12, 9, 55); g.fillRect(x + w - 10, y + 12, 9, 48); };
  const ac = (x, y) => { shadow(x, y, 62, 40); g.fillStyle = '#e9e8e2'; g.fillRect(x, y, 62, 40); g.fillStyle = '#5b6065'; g.beginPath(); g.arc(x + 24, y + 20, 15, 0, 7); g.fill(); g.strokeStyle = '#cfd2d2'; g.lineWidth = 1.5; for (let i = 3; i < 15; i += 3) { g.beginPath(); g.arc(x + 24, y + 20, i, 0, 7); g.stroke(); } g.fillStyle = '#8d9194'; for (let j = 6; j < 36; j += 5) g.fillRect(x + 45, y + j, 13, 2); g.fillStyle = 'rgba(70,56,40,.4)'; g.fillRect(x + 50, y + 40, 3, 60); };
  const cell = (i, f) => f((i % N) * C, Math.floor(i / N) * C);
  const GR = '#4c6a4a', BR = '#6d4a30';
  cell(0, (x, y) => { plaster(x, y); shadow(x + 58, y + 58, 140, 130); louver(x + 58, y + 58, 70, 130, GR); louver(x + 128, y + 58, 70, 130, GR); sill(x + 58, y + 188, 140); });
  cell(1, (x, y) => { plaster(x, y); shadow(x + 58, y + 58, 140, 130); glass(x + 58, y + 58, 140, 130, 1); frame(x + 58, y + 58, 140, 130, '#f1ede4'); louver(x + 14, y + 56, 42, 134, BR); louver(x + 200, y + 56, 42, 134, BR); sill(x + 58, y + 188, 140); });
  cell(2, (x, y) => { plaster(x, y); shadow(x + 40, y + 54, 130, 128); glass(x + 40, y + 54, 130, 128, 1); frame(x + 40, y + 54, 130, 128, '#d9d9d4'); sill(x + 40, y + 182, 130); ac(x + 182, y + 120); });
  cell(3, (x, y) => { plaster(x, y); glass(x + 48, y + 44, 160, 212, 1); frame(x + 48, y + 44, 160, 214, '#e8e4da', 8, 1); });
  cell(4, (x, y) => { plaster(x, y); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${150 + r() * 40 | 0},${130 + r() * 30 | 0},${110 + r() * 20 | 0},.5)`; g.beginPath(); g.ellipse(x + 20 + r() * 210, y + 20 + r() * 210, 8 + r() * 26, 5 + r() * 14, r() * 3, 0, 7); g.fill(); } });
  cell(5, (x, y) => { plaster(x, y); shadow(x + 34, y + 62, 188, 122); glass(x + 34, y + 62, 188, 122, 0); frame(x + 34, y + 62, 188, 122, '#a8adb0', 6, 2); sill(x + 34, y + 184, 188); });
  cell(6, (x, y) => { plaster(x, y); shadow(x + 96, y + 70, 60, 62); glass(x + 96, y + 70, 60, 62, 0, .5); frame(x + 96, y + 70, 60, 62, '#eee9de', 6, 0); g.fillStyle = '#8f9497'; g.fillRect(x + 186, y, 10, C); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 196, y, 5, C); g.fillStyle = '#7d8285'; g.fillRect(x + 182, y + 90, 18, 9); g.fillRect(x + 160, y + 134, 28, 7); });
  cell(7, (x, y) => brick(x, y));
  cell(8, (x, y) => { brick(x, y); g.fillStyle = '#c4beb2'; g.fillRect(x + 56, y + 52, 144, 138); glass(x + 66, y + 62, 124, 118, 1); frame(x + 66, y + 62, 124, 118, '#8a5f3c'); });
  cell(9, (x, y) => { brick(x, y); g.fillStyle = '#c4beb2'; g.fillRect(x + 52, y + 40, 152, 216); glass(x + 62, y + 50, 132, 206, 1); frame(x + 62, y + 50, 132, 210, '#7a5334', 7); });
  cell(10, (x, y) => { g.fillStyle = '#5c666e'; g.fillRect(x, y, C, C); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) glass(x + 5 + i * 126, y + 5 + j * 126, 119, 119, 0, r() < .7 ? .75 : .15); });
  cell(11, (x, y) => { plaster(x, y); shadow(x + 58, y + 52, 140, 140); glass(x + 58, y + 52, 140, 140, 1); frame(x + 58, y + 52, 140, 140, '#efe9dc'); louver(x + 58, y + 52, 140, 62, '#7d8b92'); sill(x + 58, y + 192, 140); });
  cell(12, (x, y) => { plaster(x, y); g.save(); g.beginPath(); g.moveTo(x + 74, y + 200); g.lineTo(x + 74, y + 100); g.arc(x + 128, y + 100, 54, Math.PI, 0); g.lineTo(x + 182, y + 200); g.closePath(); g.lineWidth = 18; g.strokeStyle = '#efe6d2'; g.stroke(); g.clip(); h.save(); h.beginPath(); h.moveTo(x + 78, y + 200); h.lineTo(x + 78, y + 100); h.arc(x + 128, y + 100, 50, Math.PI, 0); h.lineTo(x + 178, y + 200); h.clip(); glass(x + 74, y + 44, 108, 156, 1); h.restore(); g.restore(); frame(x + 78, y + 100, 100, 100, '#5b4028', 6); sill(x + 74, y + 200, 108); });
  cell(13, (x, y) => { plaster(x, y); glass(x + 90, y, 76, C, 0, .55); for (let j = 0; j < 8; j++) { g.fillStyle = '#e4dfd4'; g.fillRect(x + 90, y + j * 32, 76, 9); h.fillStyle = '#000'; h.fillRect(x + 90, y + j * 32, 76, 9); } });
  cell(14, (x, y) => { plaster(x, y); shadow(x + 60, y + 60, 136, 126); glass(x + 60, y + 60, 136, 126, 1); frame(x + 60, y + 60, 136, 126, '#e8e2d6'); g.strokeStyle = '#2c2f32'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(x + 60 + i * 17, y + 56); g.lineTo(x + 60 + i * 17, y + 190); g.stroke(); } for (const j of [80, 123, 166]) { g.beginPath(); g.moveTo(x + 56, y + j); g.lineTo(x + 200, y + j); g.stroke(); } sill(x + 60, y + 188, 136); });
  cell(15, (x, y) => plaster(x, y));
  return { map: ctex(c), em: ctex(e), n: N };
}
/* ---------- المحلات ---------- */
const SHOPS = [
  ['صيدلية الشفا', '#0f7a4d', '#ffffff', 'ph'], ['كشري أم حسن', '#c0392b', '#ffe08a', 'food'], ['بقالة البركة', '#1f5fa8', '#ffffff', 'groc'], ['مخبز الهنا', '#8a4b1f', '#ffe9c2', 'bread'],
  ['موبايلات المدينة', '#15161c', '#5fd0ff', 'mob'], ['قهوة لمّة', '#3b2516', '#f2d7a2', 'cafe'], ['مكتبة النور', '#6a2f8a', '#ffffff', 'book'], ['فكهاني الجنة', '#2f7a2f', '#fff3a0', 'fruit'],
  ['حلاق الشباب', '#22313f', '#ffffff', 'hair'], ['ملابس روان', '#b0487c', '#ffffff', 'wear'], ['عصير قصب', '#7bb13c', '#1f3a10', 'juice'], ['مقلة أبو علي', '#d08a1e', '#3a1f08', 'nuts'],
  ['جزارة الأمانة', '#a81f28', '#ffffff', 'meat'], ['حلواني الأصيل', '#e4a4b8', '#6a1f3a', 'sweet'], [null], ['أدوات منزلية', '#e8e2d2', '#a8332b', 'home'],
];
export function shopAtlas() {
  const r = rng(31), [c, g] = cv(1024), [e, h] = cv(1024); h.fillStyle = '#000'; h.fillRect(0, 0, 1024, 1024);
  SHOPS.forEach(([name, bg, fg, kind], i) => {
    const x = (i % 4) * 256, y = Math.floor(i / 4) * 256;
    g.fillStyle = '#b9b0a1'; g.fillRect(x, y, 256, 256); speck(g, x, y, 256, 256, 700, r, .09);
    if (!name) { for (let k = 0; k < 2; k++) { const sx = x + 10 + k * 122; g.fillStyle = '#7f8b90'; g.fillRect(sx, y + 62, 114, 190); for (let j = 62; j < 252; j += 8) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(sx, y + j, 114, 3); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(sx, y + j + 3, 114, 2); } } return; }
    // اليافطة
    g.fillStyle = bg; g.fillRect(x + 4, y + 4, 248, 58); const q = g.createLinearGradient(0, y, 0, y + 62); q.addColorStop(0, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = q; g.fillRect(x + 4, y + 4, 248, 58); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; g.strokeRect(x + 4, y + 4, 248, 58);
    for (const [k, col] of [[g, fg], [h, fg]]) { k.fillStyle = col; k.font = '800 34px Cairo,"Noto Sans Arabic",Arial,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; let fs = 34; while (k.measureText(name).width > 228 && fs > 18) k.font = `800 ${--fs}px Cairo,"Noto Sans Arabic",Arial,sans-serif`; if (k === h) { k.globalAlpha = .35; const s = k.fillStyle; k.fillStyle = bg; k.fillRect(x + 4, y + 4, 248, 58); k.fillStyle = s; k.globalAlpha = 1; } k.fillText(name, x + 128, y + 34); }
    // الفاترينة والباب
    const dx = r() < .5 ? 12 : 168, gx = dx === 12 ? 92 : 12; g.fillStyle = '#2a2e32'; g.fillRect(x + 8, y + 66, 240, 190);
    const inn = (k, a) => { const w = k.createLinearGradient(0, y + 70, 0, y + 250); w.addColorStop(0, a ? '#fff3d8' : '#e9e2d0'); w.addColorStop(1, a ? '#b98a4c' : '#8b8171'); k.fillStyle = w; k.fillRect(x + gx, y + 72, 152, 176); k.fillStyle = a ? '#8a6a3c' : '#4d4a45'; k.fillRect(x + dx, y + 72, 74, 184); };
    inn(g, 0); h.globalAlpha = .8; inn(h, 1); h.globalAlpha = 1;
    // بضاعة على الرفوف
    const pal = { ph: ['#ffffff', '#7ad0a4', '#4a90c8', '#e8f3ee'], food: ['#e2b13c', '#c0392b', '#f6efe0'], groc: ['#d9412e', '#f2c14e', '#3b7be0', '#2f9e6a', '#ffffff'], bread: ['#d79a4e', '#c0803a', '#e8bd7a'], mob: ['#1c1e26', '#5fd0ff', '#e8eef2'], cafe: ['#5b3a22', '#d8b98a', '#8a5a33'], book: ['#c0392b', '#3b7be0', '#f2c14e', '#2f9e6a', '#8e5bd6'], fruit: ['#e8912e', '#d9412e', '#8cc152', '#f2d14e', '#7a2f5a'], hair: ['#c9d3da', '#22313f', '#a33'], wear: ['#d46a92', '#5b7fa6', '#f3e1c7', '#2f2f38'], juice: ['#a9d15a', '#e8912e', '#d9412e'], nuts: ['#b9813e', '#8a5a2c', '#e0c08a'], meat: ['#b33a3a', '#8a2626', '#e6b0a4'], sweet: ['#e8bd7a', '#f6e2ea', '#b9643c'], home: ['#d9412e', '#3b7be0', '#f2c14e', '#cfd4d8'] }[kind];
    g.globalAlpha = .78; for (let s = 0; s < 5; s++) { const sy = y + 104 + s * 33; let px = x + gx + 4; while (px < x + gx + 142) { const w = 7 + r() * 12, hh = 12 + r() * 13; g.fillStyle = pal[(r() * pal.length) | 0]; g.fillRect(px, sy - hh, w, hh); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(px + w - 2, sy - hh, 2, hh); px += w + 1.5; } g.fillStyle = '#57534c'; g.fillRect(x + gx, sy, 152, 4); } g.globalAlpha = 1;
    const ref = g.createLinearGradient(x + gx, y + 72, x + gx + 152, y + 248); ref.addColorStop(0, 'rgba(255,255,255,.34)'); ref.addColorStop(.3, 'rgba(255,255,255,.05)'); ref.addColorStop(.55, 'rgba(200,225,240,.20)'); ref.addColorStop(.62, 'rgba(255,255,255,0)'); g.fillStyle = ref; g.fillRect(x + gx, y + 72, 152, 176);
    g.strokeStyle = '#c9ced1'; g.lineWidth = 5; g.strokeRect(x + gx, y + 72, 152, 176); g.strokeRect(x + dx, y + 72, 74, 186); g.fillStyle = '#c9ced1'; g.fillRect(x + dx + (dx === 12 ? 60 : 8), y + 150, 5, 40);
  });
  return { map: ctex(c), em: ctex(e), n: 4 };
}
/* ---------- الأرض ---------- */
export function roadTex() {
  const r = rng(9), [c, g] = cv(512), [b, k] = cv(512); g.fillStyle = '#56585c'; g.fillRect(0, 0, 512, 512); k.fillStyle = '#808080'; k.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { const v = r() * 60 | 0; g.fillStyle = `rgba(${v + 30},${v + 30},${v + 34},.10)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 90, 16 + r() * 50, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 42000; i++) { const v = 66 + r() * 44 | 0, x = r() * 512, y = r() * 512, s = .7 + r() * 1.5; g.fillStyle = `rgb(${v},${v},${v + 2})`; g.fillRect(x, y, s, s); const w = 90 + r() * 90 | 0; k.fillStyle = `rgb(${w},${w},${w})`; k.fillRect(x, y, s, s); }
  // شروخ ورقعة ترميم
  g.strokeStyle = 'rgba(25,25,28,.55)'; for (let i = 0; i < 6; i++) { let x = r() * 512, y = r() * 512; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 14; j++) { x += (r() - .5) * 44; y += (r() - .2) * 26; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(38,39,42,.22)'; g.fillRect(300, 120, 92, 40);
  return { map: ctex(c, true, true), bump: ctex(b, false, true) };
}
export function paveTex() {
  const r = rng(13), [c, g] = cv(512); g.fillStyle = '#8d8778'; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const v = .9 + r() * .16; g.fillStyle = (i + j) % 2 ? `rgb(${188 * v | 0},${176 * v | 0},${156 * v | 0})` : `rgb(${172 * v | 0},${150 * v | 0},${128 * v | 0})`; g.fillRect(i * 64 + 1.5, j * 64 + 1.5, 61, 61); g.strokeStyle = 'rgba(0,0,0,.10)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(i * 64, j * 64 + k * 16); g.lineTo(i * 64 + 64, j * 64 + k * 16); g.stroke(); } }
  speck(g, 0, 0, 512, 512, 9000, r, .10); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(40,34,28,${.04 + r() * .08})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 50, 8 + r() * 26, r() * 3, 0, 7); g.fill(); }
  return ctex(c, true, true);
}
// يافطة شارع/مكان. بترجّع خامة
export function signTex(lines, { bg = '#1c5a8c', fg = '#fff', w = 512, h = 128, font = 800, border = true } = {}) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = [].concat(lines), lh = (h - 24) / L.length;
  const F = fs => { g.font = `${font} ${fs}px Cairo,"Noto Sans Arabic",Arial,sans-serif`; };
  L.forEach((t, i) => { const fs = lh * .72; F(fs); const tw = g.measureText(t).width; if (tw > w - 44) F(Math.max(10, fs * (w - 46) / tw));   // قياس واحد بدل عشرات (نسخة 164)
    g.fillText(t, w / 2, 12 + lh * (i + .54)); });
  return ctex(c);
}
