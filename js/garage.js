// 🔧 جراج العربية (نسخة 203، طلب محمد): لون وجنوط وموتور بفلوس اللعبة. متسجل في البيت (car/gar)، فبيبان عند الاتنين في الجنينة والمشاوير والسباق
import * as THREE from 'three';
import { rimGeo, carMats } from './car.js?v=228';
import { initLook, lookStep } from './carcam.js?v=228';
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };

// اللون: كود، اسم، سعر، معدن، لمعة
export const COL = [['red', 'أحمر', '#8f1d22', 0], ['white', 'أبيض', '#e9ebe8', 150], ['black', 'أسود', '#101215', 150], ['silver', 'فضي', '#a9afb4', 150, .8], ['blue', 'أزرق', '#15408c', 200, .6], ['green', 'زيتي', '#23402f', 200, .5], ['gold', 'دهبي', '#a5864b', 250, .8], ['orange', 'برتقالي', '#c4481a', 250, .5], ['pink', 'بمبي', '#cf7f97', 250, .5], ['violet', 'بنفسجي', '#4a2a78', 300, .7], ['matte', 'أسود مطفي', '#1b1d20', 400, 0, 1]];
// الجنوط: كود، اسم، شكل، لون، سعر
export const RIM = [['r0', 'الأصلي', 0, 'silver', 0], ['r1', 'نجمة سودا', 1, 'black', 250], ['r2', 'عشر شُعب', 2, 'silver', 300], ['r3', 'شبكة دهبي', 3, 'gold', 400], ['r4', 'توربين', 4, 'gun', 350], ['r5', 'كروم', 2, 'chrome', 500]];
export const ENG = [['e0', 'الأصلي', 1, 0], ['e1', 'مرحلة أولى', 1.18, 400], ['e2', 'مرحلة تانية', 1.36, 800], ['e3', 'سباق', 1.6, 1500]];
const by = (L, id) => L.find(x => x[0] === id) || L[0];
export const parseGar = v => { const o = v && typeof v === 'object' ? v : {}; return { c: by(COL, o.c)[0], r: by(RIM, o.r)[0], e: by(ENG, o.e)[0], own: o.own || {} }; };
export const powOf = v => by(ENG, v && v.e)[2];

const _rm = {}; function rimMat(k) { if (_rm[k]) return _rm[k]; const m = carMats().rim.clone(); if (k === 'black') { m.color.set('#17191c'); m.metalness = .4; m.roughness = .35; } else if (k === 'gold') { m.color.set('#b08d3f'); m.metalness = .8; m.roughness = .3; } else if (k === 'gun') { m.color.set('#5b6168'); m.metalness = .8; m.roughness = .32; } else if (k === 'chrome') { m.color.set('#eef1f3'); m.metalness = 1; m.roughness = .08; } return (_rm[k] = k === 'silver' ? carMats().rim : m); }
const _c = new THREE.Color();
export function applyLook(car, v, k = 1) {
  if (!car) return; const L = parseGar(v), C = by(COL, L.c), R = by(RIM, L.r), p = car.paint; p.color.lerp(_c.set(C[2]), k); if (k < 1) return; p.metalness = C[4] ?? .38; p.roughness = C[5] ? .62 : .3; p.clearcoat = C[5] ? .08 : 1;
  if (car._rim === R[0]) return; car._rim = R[0]; const g = rimGeo(car.P.wr, car.P.ww, R[2]), m = rimMat(R[3]); if (car.envI) m.envMapIntensity = car.envI; for (const w of car.wheels) { w.rim.geometry = g; w.rim.material = m; }
}

export function initGarage(ctx) {
  const { camera, controls } = ctx; let on = null, G = parseGar(null), tab = 'c'; const TABS = [['c', 'اللون', COL], ['r', 'الجنوط', RIM], ['e', 'الموتور', ENG]];
  const price = x => (tab === 'r' ? x[4] : x[3]), has = x => !price(x) || !!G.own[x[0]];
  const view = () => ({ ...G, ...(on ? on.try : {}) });
  function open() {
    if (on || !ctx.car()) return; on = { try: {}, ly: 0, lp: 0, zm: 1, lh: 0, t: 0, back: camera.position.clone(), tgt: controls.target.clone(), fov: camera.fov, k: 0 }; controls.enabled = false; document.body.classList.add('ingar');
    const d = on.el = document.createElement('div'); d.className = 'gar'; d.innerHTML = `<div class="gar-pad"></div><div class="gar-top"><b>الجراج</b><span class="gar-m"></span><button class="tr-b" data-x aria-label="اقفل"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="gar-s"><div class="gar-t">${TABS.map(([k, n]) => `<button data-t="${k}">${n}</button>`).join('')}</div><div class="gar-l"></div><div class="gar-i"></div><button class="btn primary gar-b"></button></div>`;
    document.body.appendChild(d); initLook(d.querySelector('.gar-pad'), () => on); d.querySelector('[data-x]').onclick = close; d.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { tab = b.dataset.t; on.try = {}; ctx.sfx('click'); show(); paint(); }; }); d.querySelector('.gar-b').onclick = buy; show();
  }
  function paint() { applyLook(ctx.car(), view()); }
  function show() {
    if (!on) return; const e = on.el, T = TABS.find(t => t[0] === tab), cur = view()[tab]; e.querySelector('.gar-m').textContent = ctx.coins() + ' ج'; e.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    const L = e.querySelector('.gar-l'), sl = L.scrollLeft, same = L._t === tab; L.className = 'gar-l ' + tab; L.innerHTML = T[2].map(x => `<button data-i="${x[0]}" class="${x[0] === cur ? 'on' : ''}">${tab === 'c' ? `<i style="background:${x[2]}"></i>` : tab === 'r' ? `<i class="rm">${rimIcon(x)}</i>` : `<i class="en">${'<u></u>'.repeat(ENG.indexOf(x) + 1)}</i>`}<b>${x[1]}</b><small>${x[0] === G[tab] ? 'متركّب' : has(x) ? 'عندك' : price(x) + ' ج'}</small></button>`).join(''); L._t = tab; L.scrollLeft = same ? sl : 0;
    L.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { on.try = { [tab]: b.dataset.i }; ctx.sfx('click'); show(); paint(); if (tab === 'r') on.ly = on.lh ? on.ly : 0; }; });
    const x = by(T[2], cur), b = e.querySelector('.gar-b'), info = e.querySelector('.gar-i'); info.textContent = tab === 'e' ? (x[2] === 1 ? 'سرعة العربية العادية' : `أقوى ${Math.round((x[2] - 1) * 100)}% في المشاوير والسباق`) : ''; info.style.display = tab === 'e' ? '' : 'none';
    b.disabled = cur === G[tab]; b.textContent = b.disabled ? 'متركّب على العربية' : has(x) ? 'ركّبه' : `${tab === 'c' ? 'ادهنها' : 'اشتريه وركّبه'} بـ ${price(x)} ج`;
  }
  const rimIcon = x => { const c = { silver: '#c9ced4', black: '#5a6068', gold: '#c39c46', gun: '#6d747c', chrome: '#f3f6f8' }[x[3]], n = [5, 5, 10, 10, 9][x[2]], w = [3.4, 6, 2, 1.6, 3.6][x[2]]; let s = ''; for (let i = 0; i < n; i++) { const a = i / n * 360; s += x[2] === 3 ? `<path d="M20 20L${20 + 15 * Math.cos(a / 57.3)} ${20 + 15 * Math.sin(a / 57.3)}M${20 + 8 * Math.cos((a + 18) / 57.3)} ${20 + 8 * Math.sin((a + 18) / 57.3)}L${20 + 15 * Math.cos((a + 36) / 57.3)} ${20 + 15 * Math.sin((a + 36) / 57.3)}"/>` : `<path d="M20 20L${20 + 15 * Math.cos((a + (x[2] === 4 ? 22 : 0)) / 57.3)} ${20 + 15 * Math.sin((a + (x[2] === 4 ? 22 : 0)) / 57.3)}"/>`; } return `<svg viewBox="0 0 40 40" width="44" height="44"><circle cx="20" cy="20" r="17.6" fill="#121315"/><circle cx="20" cy="20" r="14.6" fill="#1d2023" stroke="${c}" stroke-width="2"/><g stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none">${s}</g><circle cx="20" cy="20" r="3.6" fill="${c}"/></svg>`; };
  let busy = 0;
  async function buy() {
    if (!on || busy) return; const T = TABS.find(t => t[0] === tab), x = by(T[2], view()[tab]), k = tab; if (x[0] === G[k]) return; busy = 1;
    try { if (!has(x)) { if (!await ctx.pay(price(x))) return; } const own = { ...G.own, ...(price(x) ? { [x[0]]: 1 } : {}) }; G = { ...G, [k]: x[0], own }; ctx.save({ c: G.c, r: G.r, e: G.e, own }, k); if (on) { on.try = {}; on.t = 1; show(); paint(); } } finally { busy = 0; }
  }
  function close() { if (!on) return; const o = on; on = null; o.el.remove(); document.body.classList.remove('ingar'); controls.enabled = true; camera.position.copy(o.back); controls.target.copy(o.tgt); camera.fov = o.fov; camera.updateProjectionMatrix(); applyLook(ctx.car(), G); ctx.light(0); ctx.sfx('click'); }
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), c0 = new THREE.Vector3();
  return {
    open, close, get on() { return !!on; }, get look() { return G; }, dbg: () => on,
    // خبر من البيت: أي حد فيكم غيّر حاجة
    set(v, k) { G = parseGar(v); if (on) show(); paint(); if (k && ctx.near()) { const c = ctx.car(); c && ctx.sfx(k === 'c' ? 'spray' : k === 'r' ? 'latch' : 'engine', { at: { x: c.root.parent.position.x, z: c.root.parent.position.z } }); } },
    cam(dt) {
      if (!on) return; const c = ctx.car(); if (!c) return close(); ctx.light(1); on.k = Math.min(1, on.k + dt / .8); c.root.getWorldPosition(P); const land = innerWidth > innerHeight, sheet = land ? 0 : .30, fw = on.fw = (on.fw || 0) + ((tab === 'r' ? 1 : 0) - (on.fw || 0)) * Math.min(1, dt * 6), yaw = c.root.getWorldQuaternion(new THREE.Quaternion()), ry = new THREE.Euler().setFromQuaternion(yaw, 'YXZ').y;
      P.x += (Math.sin(ry) * 1.35 - Math.cos(ry) * .7) * fw; P.z += (Math.cos(ry) * 1.35 + Math.sin(ry) * .7) * fw;
      const [ly, lp] = lookStep(on, dt, 0), base = ry + (tab === 'e' ? .35 : tab === 'r' ? -1.02 : .75), a = base + ly, d = (tab === 'r' ? 3.5 : 6.3) * (land ? .95 : 1.45) * on.zm, el = cl((tab === 'r' ? .44 : .24) + lp, .06, 1.2); on.aa = on.aa === undefined ? a : on.aa + Math.atan2(Math.sin(a - on.aa), Math.cos(a - on.aa)) * Math.min(1, dt * 9); on.dd = on.dd === undefined ? d : on.dd + (d - on.dd) * Math.min(1, dt * 6);
      Q.set(P.x + Math.sin(on.aa) * Math.cos(el) * on.dd, .62 + Math.sin(el) * on.dd, P.z + Math.cos(on.aa) * Math.cos(el) * on.dd); const q = sm(on.k); camera.position.lerpVectors(c0.copy(on.back), Q, q); const f = 42; if (Math.abs(camera.fov - f) > .1) camera.fov += (f - camera.fov) * Math.min(1, dt * 5);
      camera.up.set(0, 1, 0); P.y = .62; Q.lerpVectors(on.tgt, P, q); camera.lookAt(Q); camera.updateMatrixWorld(); camera.updateProjectionMatrix(); const H = on.dd * Math.tan(f / 2 * Math.PI / 180); if (land) { Q.set(1, 0, 0).applyQuaternion(camera.quaternion); camera.position.addScaledVector(Q, H * camera.aspect * .30 * q); } else { Q.set(0, 1, 0).applyQuaternion(camera.quaternion); camera.position.addScaledVector(Q, -H * sheet * 1.1 * q); }
    },
  };
}
