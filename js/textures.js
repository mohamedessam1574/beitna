import * as THREE from 'three';

function tex(canvas, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function cv(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
const rnd = (a, b) => a + Math.random() * (b - a);
function shade(hex, f) {
  const c = new THREE.Color(hex); const h = {}; c.getHSL(h);
  c.setHSL(h.h, h.s, Math.max(0, Math.min(1, h.l * f))); return '#' + c.getHexString();
}

export function wood(base = '#b07a48', rx = 1, ry = 1) {
  const [c, g] = cv(512);
  const rows = 8, rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    let x = -rnd(0, 200);
    while (x < 512) {
      const w = rnd(160, 300);
      g.fillStyle = shade(base, rnd(0.86, 1.12));
      g.fillRect(x, r * rh, w, rh);
      g.globalAlpha = 0.08;
      for (let k = 0; k < 7; k++) {
        g.strokeStyle = k % 2 ? '#000' : '#fff';
        g.beginPath(); const y = r * rh + rnd(4, rh - 4);
        g.moveTo(x, y); g.bezierCurveTo(x + w * .3, y + rnd(-4, 4), x + w * .6, y + rnd(-4, 4), x + w, y + rnd(-3, 3));
        g.stroke();
      }
      g.globalAlpha = 0.35; g.fillStyle = '#3a2615'; g.fillRect(x, r * rh, 2, rh);
      g.globalAlpha = 1; x += w;
    }
    g.fillStyle = 'rgba(40,25,10,.35)'; g.fillRect(0, r * rh, 512, 2);
  }
  return tex(c, rx, ry);
}

export function tiles(base = '#e8e4dc', grout = '#b9b2a6', n = 4, rx = 1, ry = 1) {
  const [c, g] = cv(256);
  const s = 256 / n;
  g.fillStyle = grout; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    g.fillStyle = shade(base, rnd(0.95, 1.05));
    g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(i * s + 3, j * s + 3, s - 8, 3);
  }
  return tex(c, rx, ry);
}

export function noise(base, amt = 0.08, size = 256, rx = 1, ry = 1, dots = 5000) {
  const [c, g] = cv(size);
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let k = 0; k < dots; k++) {
    g.fillStyle = shade(base, rnd(1 - amt * 2, 1 + amt * 2));
    const r = rnd(0.5, 2.2);
    g.fillRect(rnd(0, size), rnd(0, size), r, r);
  }
  return tex(c, rx, ry);
}

export function grass(rx, ry) {
  const [c, g] = cv(256);
  g.fillStyle = '#6a9a45'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 9000; k++) {
    g.strokeStyle = shade('#6a9a45', rnd(0.75, 1.25));
    const x = rnd(0, 256), y = rnd(0, 256);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-1.5, 1.5), y - rnd(2, 5)); g.stroke();
  }
  return tex(c, rx, ry);
}

export function rug(c1, c2, c3) {
  const [c, g] = cv(256, 192);
  g.fillStyle = c1; g.fillRect(0, 0, 256, 192);
  g.strokeStyle = c2; g.lineWidth = 10; g.strokeRect(12, 12, 232, 168);
  g.lineWidth = 3; g.strokeStyle = c3; g.strokeRect(26, 26, 204, 140);
  g.fillStyle = c3;
  for (let i = 0; i < 5; i++) { g.save(); g.translate(128, 96); g.rotate(i * Math.PI / 5); g.fillRect(-60, -3, 120, 6); g.restore(); }
  g.beginPath(); g.arc(128, 96, 18, 0, 7); g.fillStyle = c2; g.fill();
  return tex(c);
}

// أسفلت فيه حبيبات وحصى صغير وبقع (نسخة 143)
function asphaltCanvas() {
  const [c, g] = cv(256);
  g.fillStyle = '#45474b'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(${rnd(20, 70) | 0},${rnd(20, 70) | 0},${rnd(25, 75) | 0},.18)`; g.beginPath(); g.ellipse(rnd(0, 256), rnd(0, 256), rnd(20, 70), rnd(10, 40), rnd(0, 3), 0, 7); g.fill(); }
  for (let k = 0; k < 16000; k++) { const v = rnd(52, 92) | 0; g.fillStyle = `rgb(${v},${v},${v + 3})`; const r = rnd(.6, 1.8); g.fillRect(rnd(0, 256), rnd(0, 256), r, r); }
  for (let k = 0; k < 350; k++) { const v = rnd(105, 135) | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(rnd(0, 256), rnd(0, 256), 1.6, 1.6); }
  return c;
}
let _asph = null;
export function asphalt(rx, ry) { _asph = _asph || asphaltCanvas(); return tex(_asph, rx, ry); }
export function asphaltBump(rx, ry) { _asph = _asph || asphaltCanvas(); const t = tex(_asph, rx, ry); t.colorSpace = THREE.NoColorSpace; return t; }
// بلاط الرصيف
export function paving(rx, ry) {
  const [c, g] = cv(256, 128);
  g.fillStyle = '#8f887d'; g.fillRect(0, 0, 256, 128);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
    g.fillStyle = shade('#aaa397', rnd(.93, 1.06)); g.fillRect(i * 64 + 2 + (j % 2) * 32, j * 64 + 2, 60, 60);
    if (i === 0 && j % 2) g.fillRect(2 - 32, j * 64 + 2, 60, 60);
  }
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(0,0,0,${rnd(.03, .1)})`; g.fillRect(rnd(0, 256), rnd(0, 128), 1.5, 1.5); }
  return tex(c, rx, ry);
}
// دهان الحيطة: لون أبيض بحبيبات خفيفة جداً، وصورة للملمس
export function plaster() {
  const [c, g] = cv(256), [b, h] = cv(256);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); h.fillStyle = '#808080'; h.fillRect(0, 0, 256, 256);
  g.fillStyle = '#f4f3f1'; g.fillRect(0, 0, 256, 256);   // (نسخة 230) كانت بقع غامقة بتبان وساخة لما الكاميرا بقت قريبة من الحيطة
  for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? '120,110,96' : '255,255,255'},${rnd(.03, .09)})`; g.fillRect(rnd(0, 256), rnd(0, 256), rnd(1, 2.6), rnd(1, 2.6)); }
  for (let k = 0; k < 14000; k++) { const v = rnd(110, 150) | 0; h.fillStyle = `rgb(${v},${v},${v})`; h.fillRect(rnd(0, 256), rnd(0, 256), 1.2, 1.2); }
  const map = tex(c), bump = tex(b); bump.colorSpace = THREE.NoColorSpace;
  return { map, bump };
}

export function screen() {
  const [c, g] = cv(256, 144);
  return { canvas: c, ctx: g, texture: tex(c) };
}
