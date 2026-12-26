// 🎊 الحفلات (نسخة 184): عرض أزياء، وحفلة رقص، وصورة جماعية. بتنزل وقت ما تتلعب بس، وفي بيوت الصحاب بس.
// كل الأماكن محسوبة من ساعة الشبكة ومن play/s، فكل الموبايلات بتشوف نفس اللحظة. اللبس في العرض مستلف (c._fit) وبيرجع لأصله أول ما يخلص.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, TAU = Math.PI * 2;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const seedOf = id => { let h = 7; for (const c of String(id)) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h; };
const M = (c, r = .6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
const box = (g, w, h, d, m, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const enter = (H, f) => H.ctx.black(true).then(() => { f(); H.ctx.black(false); });
const sit = (c, k, spot) => { if (c._gk === k) return; c._gk = k; c.path = []; c.onArrive = null; c.setPose('sit', spot); };
const stand = (c, mode, k) => { if (c._gk === k) return; c._gk = k; c.path = []; c.onArrive = null; if (c.pose) c.clearPose(); c.mode = 'idle'; if (mode && mode !== 'idle') c.act(mode); };
const free = c => { if (!c) return; c._gk = null; c.noApart = false; c.path = []; if (c.pose) c.clearPose(); c.mode = 'idle'; };
const wipe = (scene, G) => { scene.remove(G); G.traverse(o => { if (o.isMesh || o.isPoints) { o.geometry.dispose(); for (const m of [].concat(o.material)) { m.map && m.map.dispose(); m.dispose(); } } }); };
const css = (() => { let on = 0; return () => { if (on) return; on = 1; const s = document.createElement('style'); s.textContent = `
body.gsty #toast,body.gsty #tags{visibility:hidden}
.pr-p{position:fixed;left:0;right:0;bottom:0;z-index:45;background:var(--card);border-radius:22px 22px 0 0;box-shadow:0 -10px 34px rgba(0,0,0,.3);padding:12px 12px calc(env(safe-area-inset-bottom) + 12px);max-width:560px;margin:0 auto}
.pr-r{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:none}.pr-r button{flex:none;border:3px solid transparent;border-radius:16px;background:#f0e7dc;color:var(--ink);font:800 13.5px Cairo,system-ui,sans-serif;min-height:58px;padding:4px 13px;display:grid;place-items:center;gap:0}.pr-r button i{font-style:normal;font-size:22px;line-height:1.1}.pr-r button.on{border-color:#d5432f}
.pr-s{display:flex;justify-content:center;gap:4px;direction:ltr}.pr-s button{border:0;background:none;font-size:38px;line-height:1;padding:6px;min-width:54px;min-height:54px;filter:grayscale(1) opacity(.45)}.pr-s button.on{filter:none}
.pr-l{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 10px);z-index:42;width:min(94vw,420px);height:236px;touch-action:none}
.pr-f{position:fixed;inset:0;z-index:60;background:#fff;pointer-events:none;animation:prf .7s ease-out both}@keyframes prf{0%{opacity:0}12%{opacity:1}100%{opacity:0}}
.pr-c{position:fixed;left:0;right:0;top:0;height:0;z-index:46;pointer-events:none}.pr-c i{position:absolute;top:-20px;width:9px;height:14px;border-radius:2px;animation:prc linear both}@keyframes prc{to{transform:translate3d(var(--x),112vh,0) rotate(900deg)}}`; document.head.appendChild(s); }; })();
const confetti = () => { css(); const d = document.createElement('div'); d.className = 'pr-c'; const C = ['#f6c02d', '#e8453c', '#2f8fe0', '#3fae6a', '#f08bb4']; d.innerHTML = [...Array(60)].map((_, i) => `<i style="left:${Math.random() * 100}%;background:${C[i % 5]};--x:${Math.random() * 120 - 60 | 0}px;animation-duration:${(2.4 + Math.random() * 2.2).toFixed(2)}s;animation-delay:${(Math.random() * 1.1).toFixed(2)}s"></i>`).join(''); document.body.appendChild(d); setTimeout(() => d.remove(), 6000); };
// أقرب مساحة فاضية في الجنينة على قد المكان، وبعيد عن اللي مش بيلعب
// كل الحفلات بالطول ناحية x: قدام المكان = +x، والكاميرا واقفة هناك (view: لحد فين لازم يبقى فاضي)
function rect(H, x0, x1, z0, z1, view = 0) {
  const g = H.ctx.grid(), O = H.ctx.mates().filter(m => !H.P.p[m.uid]).map(m => m.char.pos), P = [];
  for (let x = -13; x <= 12; x += .5) for (let z = 8; z <= 15; z += .5) P.push([x, z, Math.hypot(x + 5, (z - 12.5) * 1.5)]); P.sort((a, b) => a[2] - b[2]);
  for (const far of [1, 0]) for (const [x, z] of P) { if (far && O.some(p => p.x > x + x0 - .5 && p.x < x + x1 + .5 && p.z > z + z0 - .5 && p.z < z + z1 + .5)) continue; let ok = true; for (let a = x0; ok && a <= x1; a += .25) for (let b = z0; ok && b <= z1; b += .25) ok = g.freeAt(x + a, z + b); for (let a = x1; ok && a <= view; a += .25) for (const b of [-.5, 0, .5]) ok = ok && g.freeAt(x + a, z + b); if (ok) return [x, z]; }
  return view ? rect(H, x0, x1, z0, z1) : [-6, 12.5];
}
// العواميد والشجر اللي بين الكاميرا والمكان بيستخبوا لحد ما الحفلة تخلص
function clearView(H, cam, c, r = 1.1) { const hid = []; for (const l of H.ctx.world.lamps) if (l.outdoor && l.shade) { const dx = cam[0] - c[0], dz = cam[1] - c[1], L2 = dx * dx + dz * dz, u = clamp(((l.pos[0] - c[0]) * dx + (l.pos[2] - c[1]) * dz) / L2, 0, 1.15); if (u > .12 && Math.hypot(l.pos[0] - c[0] - dx * u, l.pos[2] - c[1] - dz * u) < r) { let o = l.shade; while (o.parent && o.parent !== H.ctx.world.root) o = o.parent; if (o.visible) { o.visible = false; hid.push(o); } } } return () => hid.forEach(o => { o.visible = true; }); }
const leaveTo = (H, spots) => { const me = H.ctx.me(), g = H.ctx.grid(), i = Math.max(0, H.players().findIndex(p => p.u === H.uid())), s = [...spots.slice(i), ...spots.slice(0, i)].find(q => g.freeAt(q[0], q[1])) || spots[0]; me.place(s[0], s[1], s[2] || 0); H.ctx.publish({ act: null, obj: null, face: null }); };
// اللي يخرج في النص بيقف ورا المكان، مش قدام الكاميرا
const behind = (at, z) => [[-1, 0], [1, 0], [0, 0], [-1, -1], [1, -1], [0, -1]].map(([x, k]) => [...at(x, z + k), Math.PI / 2]);
const lift = (H, v) => { H.ctx.scene.environmentIntensity = Math.max(H.ctx.scene.environmentIntensity, v); };

// الراس تبص للكاميرا (محور Y في عضمة الراس هو قدام الوش)
const _q = new THREE.Quaternion(), _w = new THREE.Quaternion(), _p = new THREE.Quaternion(), _f = V(), _d = V();
function eyesTo(c, P, k = 1) { const h = c && c.model && c.model.getObjectByName('Bip01_Head'); if (!h) return; h.updateWorldMatrix(true, false); h.getWorldPosition(_d); _d.y += .08; _d.subVectors(P, _d).normalize(); h.getWorldQuaternion(_w); _f.set(0, 1, 0).applyQuaternion(_w); const a = _f.angleTo(_d); if (a < .02 || a > 1.7) return; _q.setFromUnitVectors(_f, _d); _p.identity().slerp(_q, k * Math.min(1, .95 / a)); _w.premultiply(_p); h.parent.getWorldQuaternion(_p).invert(); h.quaternion.copy(_p.multiply(_w)); h.updateMatrixWorld(true); }

/* ============================ عرض أزياء ============================ */
const THEMES = [['سهرة وأناقة', '✨'], ['كاجوال وخروجة', '🌤️'], ['رياضي', '🏅'], ['تراثي', '🏺'], ['شتوي', '❄️'], ['عيد ميلاد', '🎂'], ['ألوان جريئة', '🎨'], ['نجوم السينما', '🎬']];
const WEARS = { f: ['home', 'out', 'pj', 'sport', 'evening', 'dress', 'abaya', 'homeset', 'gal', 'winter', 'jersey', 'formal'], m: ['home', 'out', 'pj', 'sport', 'suit', 'leather', 'track', 'galab', 'gal', 'winter', 'jersey', 'formal'] };
function show(H) {
  css(); const { ctx } = H, DT = 70e3, W = 14e3, G = new THREE.Group(), me = () => H.uid(); let C = null, ready = false, panel = null, vote = null, off = null, cur = null, seated = 0, ph = '', sayW = -1, pubT = 0, dirty = false, won = 0, kids = [], parts = null, mus = 0; ctx.scene.add(G);
  // المكان بالطول: z قدام الممشى، وبيتحط على محور x في الجنينة
  const UP = .1, at = (x, z) => [C[0] + z, C[1] - x], Y = a => a + Math.PI / 2;
  const seatOf = i => { const s = i % 2 ? 1 : -1, z = [-.9, .3, 1.5][i >> 1]; return { s, z }; };
  const spot = i => { const { s, z } = seatOf(i), [ax, az] = at(s * 1.42, z), [px, pz] = at(s * 2.0, z); return { ax, az, px, pz, py: .48, ry: Y(-s * Math.PI / 2), pose: 'sit' }; };
  const wayBack = i => { const { s, z } = seatOf(i); return [[s * 1.42, z], [s * 1.02, z - .1], [s * 1.02, -2.05], [s * 2.2, -2.35], [s * 2.2, -3.5], [s * .78, -3.6]]; };
  const len = P => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
  // مكان واحد ماشي على خط نقط بسرعة ثابتة
  function along(c, P, d, key, endYaw) {
    let i = 0, L = 0; for (; i < P.length - 1; i++) { L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (d < L) break; d -= L; }
    const end = i >= P.length - 1, a = P[end ? i : i], b = end ? a : P[i + 1], k = end ? 0 : d / L, [x, z] = at(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); if (c.pose) c.clearPose(); c.path = []; c._gk = key; c.root.position.set(x, 0, z);
    if (end) { if (c.mode === 'walk') c.mode = 'idle'; if (endYaw !== undefined) c.targetYaw = Y(endYaw); } else { c.mode = 'walk'; c.targetYaw = Y(Math.atan2(b[0] - a[0], b[1] - a[1])); } return end;
  }
  function build() {
    const g = new THREE.Group(); g.position.set(C[0], 0, C[1]); g.rotation.y = Math.PI / 2; G.add(g); const th = THEMES[H.s.th] || THEMES[0];
    box(g, 1.36, UP, 5.7, M('#f3efe8', .35), 0, UP / 2, -.25);
    const glow = new THREE.MeshBasicMaterial({ color: '#ffd98a' }); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.045, 10, 8), glow); b.position.set(s * .68, UP + .02, -2.8 + i * .66); g.add(b); }
    const cu = M('#7a1f33', .85), cloth = cvs(256, 64, (x, w, h) => { const k = x.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 16; i++) k.addColorStop(i / 16, i % 2 ? '#5d1526' : '#a83350'); x.fillStyle = k; x.fillRect(0, 0, w, h); }); cloth.wrapS = THREE.RepeatWrapping; cu.map = cloth; cu.color.set('#fff');
    const fold = w => { const q = new THREE.PlaneGeometry(w, 2.35, Math.round(w * 26), 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + w) * 26) * .035); q.computeVertexNormals(); return q; }; cu.side = THREE.DoubleSide;
    for (const s of [-1, 1]) { const w = new THREE.Mesh(fold(1.15), cu); w.position.set(s * 1.17, 1.175, -3.0); w.castShadow = true; g.add(w); const d = new THREE.Mesh(fold(.62), cu); d.position.set(s * .3, 1.175, -3.06); d.castShadow = true; g.add(d); kids.push([d, s]); box(g, .07, 3.2, .07, M('#d9b45a', .3, .7), s * 1.78, 1.6, -3.02); }
    { const v = new THREE.Mesh(fold(3.5), cu); v.scale.y = .24; v.position.set(0, 2.47, -2.99); g.add(v); }
    const sign = cvs(1024, 160, (x, w, h) => { x.fillStyle = '#1b1420'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9b45a'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#ffe7ae'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 84px Cairo, system-ui, sans-serif'; x.fillText(th[0], w / 2, h / 2 + 6); }); box(g, 3.62, .56, .08, M('#1b1420', .6), 0, 3.05, -3.02); const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.56, .54), new THREE.MeshBasicMaterial({ map: sign })); sg.position.set(0, 3.05, -2.97); g.add(sg);
    const n = H.players().length; for (let i = 0; i < n; i++) { const { s, z } = seatOf(i), c = ctx.world.F.chair(); c.traverse(o => { if (o.isMesh) o.castShadow = true; }); c.position.set(s * 2.0, 0, z); c.rotation.y = -s * Math.PI / 2; g.add(c); }
  }
  const list = () => Object.values(H.s.L || {}), avg = u => { const v = Object.values((H.s.v || {})[u] || {}); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const order = () => list().filter(u => H.P.p[u]).sort((a, b) => avg(b) - avg(a) || list().indexOf(a) - list().indexOf(b));
  const pubFit = () => { dirty = false; H.set('fit/' + me(), { o: cur.o, s: Object.keys(cur.s).length ? cur.s : null }); };
  function dressUI() { // كل واحد بيجهّز نفسه لوحده
    const g = ctx.myG(), L = WEARS[g].filter(k => ctx.OUTFITS[k]); panel = document.createElement('div'); panel.className = 'pr-p'; document.body.appendChild(panel); document.body.classList.add('gsty'); const r = document.createElement('div'); r.className = 'pr-r'; panel.appendChild(r);
    const draw = () => { const k = r.scrollLeft; r.innerHTML = L.map(q => `<button data-o="${q}" class="${cur.o === q ? 'on' : ''}"><i>${ctx.OUTFITS[q].ic}</i>${ctx.OUTFITS[q].n}</button>`).join(''); r.scrollLeft = k; }; draw(); r.onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; cur.o = b.dataset.o; ctx.sfx('pop'); dirty = true; draw(); };
    H.getStyle().then(S => { if (panel) { S.editor(panel, cur.s, () => { cur.s = { ...cur.s }; S.apply(ctx.me(), cur.s); dirty = true; }); const b = document.createElement('button'); b.className = 'btn primary'; b.style.margin = '0'; b.textContent = 'جاهز'; b.onclick = () => { ctx.sfx('success'); pubFit(); H.set('ok/' + me(), 1); panel.remove(); panel = null; cur.done = 1; }; panel.appendChild(b); } }).catch(() => ctx.toast('المكياج منزلش من ضعف النت، كمّل باللبس', 2600));
  }
  function voteUI(u) {
    if (!vote || vote.u !== u) { vote && vote.el.remove(); vote = null; if (!u) return; const e = document.createElement('div'); e.className = 'pr-p'; e.innerHTML = `<p style="margin:0 0 4px;text-align:center;font-weight:800">إيه رأيك في لبس ${H.esc(H.nameOf(u))}؟</p><div class="pr-s">${[1, 2, 3, 4, 5].map(n => `<button data-n="${n}" aria-label="${n}">⭐</button>`).join('')}</div>`; document.body.appendChild(e); vote = { u, el: e }; e.onclick = q => { const b = q.target.closest('[data-n]'); if (!b) return; const n = +b.dataset.n; ctx.sfx('pop'); e.querySelectorAll('[data-n]').forEach(z => z.classList.toggle('on', +z.dataset.n <= n)); H.set(`v/${u}/${me()}`, n); }; }
  }
  H.fix(true); const camP = V(), camQ = V(); let camOn = 0;
  const aimCam = (dt, x, h, z, lx, lh, lz, k = 3) => { const [a, b] = at(x, z), [c, d] = at(lx, lz), P = V(a, h, b), Q = V(c, lh, d); if (!camOn) { camP.copy(P); camQ.copy(Q); camOn = 1; } camP.lerp(P, Math.min(1, dt * k)); camQ.lerp(Q, Math.min(1, dt * k)); ctx.camera.position.copy(camP); ctx.camera.lookAt(camQ); };
  let shot = dt => { };
  return {
    host() {
      const s = H.s, P = H.players(); if (!s.c) { if (!this.b) { this.b = 1; const c = rect(H, -3.9, 2.9, -2.35, 2.35, 7); H.set('', { c, th: Math.random() * THEMES.length | 0, t: H.now() + 2500, L: null, fit: {}, ok: {}, v: {} }); } return; }
      if (!s.go) { if (H.now() > s.t + DT || P.filter(p => p.on).every(p => s.ok && s.ok[p.u])) { if (this.g) return; this.g = 1; const L = P.filter(p => p.on).map(p => p.u), r = Math.random() * L.length | 0; H.tx('', c => (c ? { ...c, L: [...L.slice(r), ...L.slice(0, r)], go: H.now() + 4500 } : c)); } return; }
      const E = s.go + list().length * W + 3200; if (!s.we) { if (H.now() > E && !this.w) { this.w = 1; const o = order(); H.tx('', c => (c ? { ...c, win: o[0] && avg(o[0]) > 0 ? o[0] : null, we: H.now() + 8200 } : c)); } return; }
      if (H.now() > s.we + 11500) H.finish(this.score(), H.s.win ? `${H.nameOf(H.s.win)}: ${avg(H.s.win).toFixed(1)} من 5 نجوم` : '');
    },
    score() { const r = {}; order().forEach((u, i, A) => (r[u] = !avg(u) ? 1 : i === 0 ? 3 : i === 1 && A.length > 2 ? 2 : 1)); return r; },
    sty(u) { const s = H.s; if (u === me() && cur) return { ...cur.s, ...(won && s.win === u ? { a: 7 } : {}) }; if (!s.go) return null; const f = (s.fit || {})[u]; return f ? { ...(f.s || {}), ...(won && s.win === u ? { a: 7 } : {}) } : null; },
    tick(dt) {
      const s = H.s; if (!s.c) return; const now = H.now(), P = H.players(), mc = ctx.me();
      if (!C) { C = s.c; build(); const [cx, cz] = at(0, 7); off = clearView(H, [cx, cz], C, 1.6); const lk = ctx.look(); cur = { o: lk.outfit && WEARS[ctx.myG()].includes(lk.outfit) ? lk.outfit : 'home', s: { ...(lk.sty || {}) } }; ctx.publish({ act: 'idle', obj: null, face: null }); enter(H, () => { ready = true; const [x, z] = at(0, .4); mc.place(x, z, Y(0)); dressUI(); }); return; } if (!ready) return;
      const go = s.go || 0, T = go ? now - go : -1e9, L = list(), n = L.length, k = Math.floor(T / W);
      // اللبس المستلف
      for (const p of P) if (p.c) { p.c.noApart = true; const f = p.u === me() ? cur : (s.fit || {})[p.u]; const o = f && f.o && (p.u === me() || go) ? f.o : null; if (o && p.c._fit !== o) { p.c._fit = o; p.c.applyOutfit(p.u !== me()); } }
      if (dirty && (pubT -= dt) <= 0) { pubT = .5; pubFit(); }
      if (!go || T < -3300) { // التجهيز: كل واحد في أوضته، ومحدش شايف التاني
        for (const p of P) if (p.c && p.u !== me()) { p.c.root.visible = false; p.c.path = []; if (p.c.mode === 'walk') p.c.mode = 'idle'; const [x, z] = at((p.i - 2.5) * .8, -5); p.c.root.position.set(x, 0, z); }
        const [x, z] = at(0, .4); if (mc.pose) mc.clearPose(); mc.path = []; mc.root.position.set(x, UP, z); mc.targetYaw = Y(0); stand(mc, 'idle', 'dress'); const left = Math.max(0, Math.ceil((s.t + DT - now) / 1000)), th = THEMES[s.th] || THEMES[0];
        H.bar(go ? 'العرض هيبدأ' : cur.done ? `مستنيين الباقي يجهز <b>${P.filter(p => s.ok && s.ok[p.u]).length}/${P.length}</b>` : `الموضوع: ${th[0]} <b>${left}</b>`); if (go && ph !== 'go') { ph = 'go'; if (panel) { panel.remove(); panel = null; pubFit(); } enter(H, () => { seated = 1; camOn = 0; }); }
        shot = d => { const po = innerWidth < (window.__vh || innerHeight); aimCam(d, 0, po ? 1.15 : 1.2, .4 + (po ? 4.5 : 4.6), 0, panel ? (po ? .36 : .5) : .95, .4, 4); }; return;
      }
      if (panel) { panel.remove(); panel = null; } document.body.classList.remove('gsty'); if (!seated) { seated = 1; pubFit(); }
      if (!mus) { mus = 1; ctx.loopOn('gp_mu', 'fair_music', { vol: .8, from: () => (H.now() - go) / 1000 }); }
      const wi = s.we ? L.indexOf(s.win) : -1, Tw = s.we ? now - s.we : -1e9; let gate = 0;
      P.forEach(p => {
        const c = p.c, i = L.indexOf(p.u); if (!c) return; c.root.visible = p.on; if (!p.on || i < 0) return; const seat = p.i; let t = T - i * W, w = false;
        if (wi === i && Tw > -7600) { t = Tw; w = true; } else if (t > W + 6000 || t < -7600) { sit(c, 'seat', spot(seat)); return; }
        const B = wayBack(seat), bl = len(B) / 1.42 * 1000;
        if (t < 0) { if (i === 0 && !w) { along(c, B, 1e3, 'wait', 0); return; } const d = t + 7000; if (d < 0) { stand(c, 'idle', 'up'); return; } along(c, B, d / 1000 * 1.42, 'in' + w, 0); return; }   // من مكانه لورا الستارة
        const s0 = Math.sign(B[5][0]), Z1 = w ? 1.9 : 2.0, F = [[s0 * .78, -3.6], [0, -3.35], [0, Z1]], fl = len(F) / 1.25 * 1000; if (t < fl) { along(c, F, t / 1000 * 1.25, 'cat' + w); }
        else if (w) { const [x, z] = at(0, Z1); if (c.pose) c.clearPose(); c.root.position.set(x, 0, z); c.targetYaw = Y(0); if (c.mode === 'walk') c.mode = 'idle'; stand(c, t - fl < 2600 ? 'wave' : 'dance', t - fl < 2600 ? 'w1' : 'w2'); }
        else { const q = t - fl; if (q < 1500) { const [x, z] = at(0, Z1); c.root.position.set(x, 0, z); c.targetYaw = Y(0); if (c.mode === 'walk') c.mode = 'idle'; stand(c, i % 2 ? 'laugh' : 'wave', 'p1'); }
          else if (q < 4300) { if (c.mode !== 'walk') c.mode = 'walk'; c._gk = 'p2'; const a = (q - 1500) / 2800 * TAU, r = .34, [x, z] = at(Math.sin(a) * r, Z1 - r + Math.cos(a) * r); c.root.position.set(x, 0, z); c.targetYaw = Y(a + Math.PI / 2); }   // لفة يوري اللبس من كل ناحية
          else { const R = [[0, Z1], [0, -3.35], [s0 * .85, -3.6], [s0 * 2.2, -3.5], [s0 * 2.2, -2.35], [s0 * 1.02, -2.05], [s0 * 1.02, seatOf(seat).z - .1], [s0 * 1.42, seatOf(seat).z]]; if (along(c, R, (q - 4300) / 1000 * 1.42, 'back')) sit(c, 'seat', spot(seat)); } }
        const lz = c.root.position.x - C[0], lx = -(c.root.position.z - C[1]); if (!c.pose) c.root.position.y = Math.abs(lx) < .66 ? UP * sm((lz + 3.55) / .35) : 0; if (Math.abs(lx) < .5) gate = Math.max(gate, sm(1 - (Math.abs(lz + 3.05) - .35) / .5));
      });
      kids.forEach(([d, x]) => { d.position.x += (x * (.3 + .42 * gate) - d.position.x) * Math.min(1, dt * 7); d.scale.x += ((1 - .62 * gate) - d.scale.x) * Math.min(1, dt * 7); });
      // مين على الممشى، والتصويت
      const gone = k >= 0 && k < n && !H.P.p[L[k]], w = k >= 0 && k < n && !gone ? L[k] : null, tt = T - k * W;
      if (w && sayW !== k) { sayW = k; H.big(`<small>${k === 0 ? 'البداية مع' : 'دلوقتي مع'}</small>${H.esc(H.nameOf(w))}`, 1700); ctx.sfx('applause', { vol: .6 }); }
      const open = T > 3800 && !s.we ? (tt > 3800 && w ? w : k > 0 && tt < 3200 ? L[k - 1] : null) : null; voteUI(open && open !== me() && H.P.p[open] ? open : null);
      if (s.we && !won && Tw > -400) { won = 1; H.big(s.win ? `<small>نجم العرض</small>${H.esc(H.nameOf(s.win))}` : 'خلص العرض', 2200); ctx.sfx('win'); ctx.sfx('applause'); confetti(); }
      H.bar(T < 0 ? 'العرض هيبدأ' : gone ? 'اللي بعده بيجهز' : w ? (w === me() ? 'دورك على الممشى، ابتسم' : `على الممشى: ${H.esc(H.nameOf(w))}`) : won ? (s.win ? `نجم العرض: ${H.esc(H.nameOf(s.win))}` : 'خلص العرض') : 'بنحسب النجوم');
      const star = won ? (H.charOf(s.win)) : w ? H.charOf(w) : null, z0 = star && Math.abs(-(star.root.position.z - C[1])) < .6 ? star.root.position.x - C[0] : -3;
      shot = d => { const po = innerWidth < (window.__vh || innerHeight), tal = !w && !gone && !won && T > 0; if (tal) { const a = now / 2600; aimCam(d, Math.sin(a) * .7, 1.75, 5.6, Math.sin(a) * .9, .8, 0, 2); return; } const f = clamp((z0 + 3) / 5, 0, 1), dd = po ? 5.4 - f * 1.5 : 4.8 - f * 1.4; aimCam(d, .5 * Math.sin(now / 4000), 1.5, Math.max(2.4, z0) + dd * (po ? .9 : .8), 0, po ? .85 : 1.0, z0 * .8, 2.4); };
    },
    cam(dt) { if (!ready) return; lift(H, 1); shot(dt); const c = ctx.me(); if (c._gk === 'dress') eyesTo(c, ctx.camera.position, .9); for (const p of H.players()) if (p.c && /^(cat|p1|w1)/.test(p.c._gk || '')) eyesTo(p.c, ctx.camera.position, .8); },
    end() { off && off(); ctx.loopOff('gp_mu', .4); panel && panel.remove(); vote && vote.el.remove(); document.body.classList.remove('gsty'); wipe(ctx.scene, G); H.players().forEach(p => { if (p.c) { p.c.root.visible = true; p.c._fit = null; p.c.applyOutfit(true); free(p.c); } }); const m = ctx.me(); m._fit = null; m.applyOutfit(true); free(m); ctx.mates().forEach(q => { if (q.char._fit) { q.char._fit = null; q.char.applyOutfit(true); q.char.root.visible = true; } }); if (C) leaveTo(H, behind(at, -5.2)); cur = null; },
  };
}

/* ============================ حفلة رقص ============================ */
const TY = .09, BPM = 104, BT = 60000 / BPM, DUR = 84;   // 84 دقة = 48 ثانية
function dance(H) {
  css(); const { ctx } = H, G = new THREE.Group(), me = () => H.uid(); ctx.scene.add(G); let C = null, ready = false, off = null, tiles = null, ball = null, cones = [], spk = [], lane = null, my = { p: 0, c: 0, b: 0, h: 0, m: 0 }, pubT = 0, mus = 0, notes = null, fx = [], lastB = -99, dirty = 0, cam = null; H.fix(true); const COL = new THREE.Color(), KC = ['#ff5d73', '#ffd25e', '#4fc3ff'], at = (x, z) => [C[0] + z, C[1] - x];
  const pos = (i, n) => { if (n <= 3) return [(i - (n - 1) / 2) * 1.35, .3]; const f = Math.ceil(n / 2), sp = n > 4 ? 1.18 : 1.35, sh = n % 2 ? 0 : sp / 4; return i < f ? [(i - (f - 1) / 2) * sp - sh, .8] : [(i - f - (n - f - 1) / 2) * sp + sh, -.75]; };
  const chart = () => { const r = rng(seedOf(H.P.id + H.P.t)), L = []; let last = -1, half = 0; for (let b = 8; b < DUR - 2; b++) { const hard = b > 40 ? .34 : b > 24 ? .16 : 0; if (b < 20 && b % 2) continue; let k = r() * 3 | 0; if (k === last && (half || r() < .5)) k = (k + 1) % 3; last = k; half = 0; L.push({ b, k }); if (r() < hard) { const q = (k + 1 + (r() * 2 | 0)) % 3; L.push({ b: b + .5, k: q }); last = q; half = 1; } } return L; };
  function build() {
    const g = new THREE.Group(); g.position.set(C[0], 0, C[1]); g.rotation.y = Math.PI / 2; G.add(g); const N = 8, D = 6; tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(.58, .05, .58), new THREE.MeshBasicMaterial({ color: '#fff' }), N * D); const m = new THREE.Matrix4(); for (let i = 0; i < N * D; i++) { m.setPosition((i % N - (N - 1) / 2) * .6, TY - .025, ((i / N | 0) - (D - 1) / 2) * .6); tiles.setMatrixAt(i, m); tiles.setColorAt(i, COL.set('#333')); } g.add(tiles);
    const blk = M('#16181d', .55), met = M('#8d949e', .35, .8); for (const s of [-1, 1]) { box(g, .07, 3.0, .07, met, s * 2.3, 1.5, -1.95); const b = new THREE.Group(); b.position.set(s * 2.25, 0, -1.55); box(b, .62, 1.3, .5, blk, 0, .65, 0); for (const [y, r] of [[.36, .22], [.86, .2], [1.16, .08]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .55, .06, 26).rotateX(Math.PI / 2), M('#2f343d', .4, .3)); c.position.set(0, y, .25); b.add(c); spk.push(c); const q = new THREE.Mesh(new THREE.TorusGeometry(r, .016, 8, 30), met); q.position.set(0, y, .27); b.add(q); } b.rotation.y = -s * .3; g.add(b); }
    box(g, 4.67, .09, .09, met, 0, 3.0, -1.95); const cc = ['#ff5d73', '#ffd25e', '#4fc3ff', '#9b7bff']; cc.forEach((c, i) => { const h = 3.0, k = new THREE.Mesh(new THREE.ConeGeometry(.62, h, 26, 1, true).translate(0, -h / 2, 0), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); k.position.set((i - 1.5) * 1.15, 2.95, -1.9); g.add(k); cones.push(k); const l = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, .18, 14), blk); l.position.copy(k.position); g.add(l); });
    ball = new THREE.Mesh(new THREE.IcosahedronGeometry(.26, 3), new THREE.MeshStandardMaterial({ color: '#eef2f7', metalness: 1, roughness: .16, flatShading: true, emissive: '#5a6478', emissiveIntensity: .5, envMapIntensity: 2.2 })); ball.position.set(0, 2.6, -1.95); g.add(ball); box(g, .012, .2, .012, met, 0, 2.9, -1.95);
  }
  const tNow = () => H.now() - H.s.t, beat = () => tNow() / BT, pubSc = () => { dirty = 0; H.set('sc/' + me(), { p: my.p, c: my.c, b: my.b }); };
  function tap(k) { const b = beat(); let q = null, bd = 9; for (const n of notes) if (!n.d && n.k === k) { const d = Math.abs(n.b - b); if (d < bd) { bd = d; q = n; } } const ms = bd * BT; try { navigator.vibrate && navigator.vibrate(8); } catch { } if (!q || ms > 230) { if (ms < 420) { my.c = 0; fx.push({ k, t: performance.now(), s: 'بدري' }); } return; } q.d = 1; const g = ms < 105 ? 3 : 2; my.c++; my.h++; my.b = Math.max(my.b, my.c); my.p += g * (1 + Math.min(3, Math.floor(my.c / 8))); dirty = 1; fx.push({ k, t: performance.now(), s: g === 3 ? 'تحفة' : 'حلو', ok: g }); }
  function laneUI() {
    lane = document.createElement('canvas'); lane.className = 'pr-l'; document.body.appendChild(lane); lane.g = lane.getContext('2d'); lane.size = () => { const d = Math.min(2, devicePixelRatio || 1), w = lane.clientWidth || 360, h = 236; lane.width = w * d; lane.height = h * d; lane.g.scale(d, d); lane.w = w; }; lane.size(); addEventListener('resize', lane.size); lane.addEventListener('pointerdown', e => { e.preventDefault(); const r = lane.getBoundingClientRect(); tap(clamp((e.clientX - r.left) / r.width * 3 | 0, 0, 2)); }); lane.key = e => { const k = { ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2, a: 0, s: 1, d: 2 }[e.key]; if (k !== undefined && !e.repeat) { e.preventDefault(); e.stopPropagation(); tap(k); } }; addEventListener('keydown', lane.key, true);
  }
  function drawLane(b) {
    const g = lane.g, w = lane.w, cw = w / 3, hy = 186, t = performance.now(); g.clearRect(0, 0, w, 236); g.fillStyle = 'rgba(14,16,24,.62)'; g.beginPath(); g.roundRect ? g.roundRect(0, 0, w, 236, 22) : g.rect(0, 0, w, 236); g.fill(); const pl = Math.max(0, 1 - (b % 1) * 2.4);
    for (let k = 0; k < 3; k++) { const x = cw * (k + .5); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x - .5, 10, 1, 170); g.beginPath(); g.arc(x, hy, 33 + pl * 2, 0, TAU); g.lineWidth = 5; g.strokeStyle = KC[k]; g.stroke(); g.globalAlpha = .18 + pl * .16; g.fillStyle = KC[k]; g.fill(); g.globalAlpha = 1; }
    for (const n of notes) { const d = n.b - b; if (n.d || d > 3.2 || d < -.45) continue; const x = cw * (n.k + .5), y = hy - d * 58; if (y < 8) continue; g.globalAlpha = clamp((y - 8) / 22, 0, 1) * (d < 0 ? 1 + d * 2 : 1); g.beginPath(); g.arc(x, y, 25, 0, TAU); g.fillStyle = KC[n.k]; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); g.globalAlpha = 1; }
    fx = fx.filter(f => t - f.t < 520); g.textAlign = 'center'; g.font = '800 18px Cairo, system-ui, sans-serif'; for (const f of fx) { const u = (t - f.t) / 520, x = cw * (f.k + .5); g.globalAlpha = 1 - u; if (f.ok) { g.beginPath(); g.arc(x, hy, 34 + u * 24, 0, TAU); g.lineWidth = 6 * (1 - u); g.strokeStyle = '#fff'; g.stroke(); } g.fillStyle = '#fff'; g.fillText(f.s, x, hy - 46 - u * 22); g.globalAlpha = 1; }
  }
  return {
    host() { const s = H.s; if (!s.c) { if (!this.b) { this.b = 1; H.set('', { c: rect(H, -2.2, 2.2, -2.5, 2.5, 8.4), t: H.now() + 6500, sc: {} }); } return; } if (beat() > DUR + 5) H.finish(this.score(), this.note()); },
    rank: () => H.players().map(p => [p.u, p.u === me() ? my.p : ((H.s.sc || {})[p.u] || {}).p || 0]).sort((a, b) => b[1] - a[1]),
    note() { const r = this.rank()[0]; return r ? `${H.nameOf(r[0])}: ${r[1]} في الرقص` : ''; },
    score() { const r = {}; this.rank().forEach(([u, p], i, A) => (r[u] = !p ? 0 : i === 0 ? 3 : i === 1 && A.length > 2 ? 2 : 1)); return r; },
    tick(dt, t) {
      const s = H.s; if (!s.c) return; if (!C) { C = s.c; notes = chart(); if (window.__g) window.__notes = notes; build(); off = clearView(H, [C[0] + 8.5, C[1]], C, 2.6); const p = V(C[0] + 7, 2.2, C[1]), q = V(C[0], 1, C[1]); cam = d => { const po = innerWidth < (window.__vh || innerHeight), a = Math.sin(H.now() / 5200) * .34, D = po ? 8.6 : 5.6; p.lerp(V(C[0] + Math.cos(a) * D, po ? 2.3 : 1.9, C[1] - Math.sin(a) * D), Math.min(1, d * 2.4)); q.lerp(V(C[0], po ? .35 : .55, C[1]), Math.min(1, d * 3)); ctx.camera.position.copy(p); ctx.camera.lookAt(q); }; enter(H, () => { ready = true; ctx.setDark(true); document.body.classList.add('gsty'); const L = H.players(), i = L.findIndex(q => q.u === me()), q = pos(Math.max(0, i), L.length); ctx.me().place(...at(...q), Math.PI / 2); ctx.publish({ act: 'dance', obj: null, face: null }); laneUI(); }); return; } if (!ready) return;
      const b = beat(), P = H.players(), on = b > 0 && b < DUR; if (b > -.4 && !mus) { mus = 1; ctx.loopOn('gp_mu', 'radio_shaabi', { vol: 1.5, from: () => Math.max(0, tNow() / 1000) }); } if (b > DUR + .5 && mus === 1) { mus = 2; ctx.loopOff('gp_mu', 1); ctx.sfx('applause'); confetti(); }
      for (const n of notes) if (!n.d && n.b < b - .42) { n.d = 2; my.c = 0; my.m++; }
      P.forEach((p, i) => { const c = p.c; if (!c || !p.on) return; c.noApart = true; const [x, z] = pos(i, P.length); if (c.pose) c.clearPose(); c.path = []; if (c.mode === 'walk') c.mode = 'idle'; c.root.position.set(C[0] + z, TY, C[1] - x); const cb = p.u === me() ? my.c : ((s.sc || {})[p.u] || {}).c || 0, lv = b > DUR ? 'w' : !on ? 's' : cb >= 14 ? 'dance3' : cb >= 5 ? 'dance2' : 'dance'; c.targetYaw = Math.PI / 2 - Math.atan2(x, 9); const slot = lv[0] === 'd' ? lv + (b / 8 | 0) : lv; if (lv === 's') stand(c, 'idle', 's'); else if (lv === 'w') { const w = this.rank()[0][0] === p.u; stand(c, w ? 'dance' : 'wave', 'w' + w); } else { if (c.mode !== 'dance') stand(c, 'dance', slot); c.danceClip = c.clips && c.clips[lv] ? lv : 'dance'; const a = c.actions && c.actions[c.danceClip]; if (a && c._dsc !== slot && c.cur === c.danceClip) { c._dsc = slot; const L = a.getClip().duration; a.time = Math.max(0, tNow() / 1000) % L; } } });
      const B = Math.floor(b * 2); if (B !== lastB) { lastB = B; const r = rng(B * 131 + 7), mode = (b / 16 | 0) % 3; for (let i = 0; i < 48; i++) { const x = i % 8, y = i / 8 | 0, v = mode === 0 ? (x + y + B) % 2 : mode === 1 ? (Math.floor(Math.hypot(x - 3.5, y - 2.5) - B / 2) % 3 + 3) % 3 === 0 : r() > .5; COL.setHSL(((mode === 2 ? r() : (x + y) / 14 + B * .03) % 1 + 1) % 1, .85, v ? .5 : .09); tiles.setColorAt(i, COL); } tiles.instanceColor.needsUpdate = true; }
      const pl = on ? Math.max(0, 1 - (b % 1) * 3) : 0; spk.forEach(c => c.scale.set(1 + pl * .07, 1 + pl * .07, 1 + pl * .4)); ball.rotation.y += dt * .9; cones.forEach((c, i) => { c.rotation.z = Math.sin(t * .9 + i * 1.7) * .42; c.rotation.x = -.62 + Math.cos(t * .7 + i) * .22; c.material.opacity = .09 + pl * .09; });
      if (dirty && (pubT -= dt) <= 0) { pubT = 1.2; pubSc(); } if (b > DUR - 1 && !this.f) { this.f = 1; pubSc(); }
      if (b < DUR) drawLane(b); else if (lane.parentNode) lane.remove();
      const R = this.rank(), i = R.findIndex(q => q[0] === me()); H.bar(b < -4 ? 'دوسوا على اللون لما الكورة توصل للدايرة' : b < 0 ? `استعدوا <b>${Math.ceil(-b * BT / 1000)}</b>` : on ? `${my.p} <span style="opacity:.75">المركز ${i + 1} من ${R.length}</span>${my.c > 4 ? ` <b>×${my.c}</b>` : ''}` : `الأول: ${H.esc(H.nameOf(R[0][0]))}`);
    },
    cam(dt) { if (ready) { cam(dt); lift(H, 1.05); } },
    end() { off && off(); ctx.loopOff('gp_mu', .4); document.body.classList.remove('gsty'); if (ready) ctx.setDark(false); if (lane) { removeEventListener('keydown', lane.key, true); removeEventListener('resize', lane.size); lane.remove(); } wipe(ctx.scene, G); tiles && tiles.dispose(); H.players().forEach(p => free(p.c)); free(ctx.me()); if (C) leaveTo(H, behind(at, -3.4)); },
  };
}

/* ============================ صورة جماعية ============================ */
const POSE = [['idle', 'واقف', '🧍'], ['wave', 'بتشاور', '👋'], ['laugh', 'بتضحك', '😄'], ['dance', 'بترقص', '🕺'], ['scared', 'بتنط', '🤸']], BACK = [['الجنينة', '🌳'], ['ورد', '🌸'], ['نجوم', '✨'], ['بحر', '🏖️'], ['بلالين', '🎈']];
function photo(H) {
  css(); const { ctx } = H, G = new THREE.Group(), me = () => H.uid(); ctx.scene.add(G); let C = null, ready = false, off = null, bd = null, bk = -1, panel = null, mine = 0, saidN = 9, snap = 0, done = false; H.fix(true);
  const at = (x, z) => [C[0] + z, C[1] - x], pos = (i, n) => { if (n <= 3) return [(i - (n - 1) / 2) * .82, 0, .1]; const f = Math.ceil(n / 2), sh = n % 2 ? 0 : .22; return i < f ? [(i - (f - 1) / 2) * .9 - sh, 0, .5] : [(i - f - (n - f - 1) / 2) * .9 + sh, .3, -.4]; };
  const paint = k => cvs(1024, 640, (x, w, h) => {
    const r = rng(k * 77 + 3), gr = (a, b) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(1, b); x.fillStyle = q; x.fillRect(0, 0, w, h); };
    if (k === 1) { gr('#fbe3e6', '#f3c3cd'); for (let i = 0; i < 260; i++) { const X = r() * w, Y = r() * h, R = 14 + r() * 26, c = ['#fff', '#f7a8b8', '#e87a92', '#ffe2b8'][r() * 4 | 0]; x.fillStyle = '#7fa36b'; x.beginPath(); x.ellipse(X + R * .9, Y + R * .5, R * .6, R * .26, .6, 0, TAU); x.fill(); x.fillStyle = c; for (let j = 0; j < 6; j++) { x.beginPath(); x.arc(X + Math.cos(j / 6 * TAU) * R * .5, Y + Math.sin(j / 6 * TAU) * R * .5, R * .46, 0, TAU); x.fill(); } x.fillStyle = '#f2b93d'; x.beginPath(); x.arc(X, Y, R * .24, 0, TAU); x.fill(); } }
    if (k === 2) { gr('#141a3c', '#3b2a63'); for (let i = 0; i < 240; i++) { const X = r() * w, Y = r() * h, R = 1.5 + r() * r() * 13; x.fillStyle = r() < .5 ? '#ffe39a' : '#fff'; x.beginPath(); for (let j = 0; j < 10; j++) { const a = j / 10 * TAU - Math.PI / 2, q = j % 2 ? R * .42 : R; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.fill(); } }
    if (k === 3) { gr('#7fd0f2', '#d9f3fb'); x.fillStyle = '#ffe28a'; x.beginPath(); x.arc(w * .8, h * .2, 58, 0, TAU); x.fill(); x.fillStyle = '#2f9fc4'; x.fillRect(0, h * .5, w, h * .24); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(r() * w, h * (.52 + r() * .2), 30 + r() * 60, 3); } x.fillStyle = '#f0d9a4'; x.beginPath(); x.moveTo(0, h * .76); for (let i = 0; i <= 20; i++) x.lineTo(i / 20 * w, h * (.74 + Math.sin(i * .8) * .012)); x.lineTo(w, h); x.lineTo(0, h); x.fill(); x.strokeStyle = '#8a5a34'; x.lineWidth = 22; x.beginPath(); x.moveTo(90, h); x.quadraticCurveTo(80, h * .5, 170, h * .24); x.stroke(); x.lineWidth = 13; x.strokeStyle = '#3f8f4f'; for (let i = 0; i < 8; i++) { const a = -2.9 + i * .42; x.beginPath(); x.moveTo(170, h * .24); x.quadraticCurveTo(170 + Math.cos(a) * 90, h * .24 + Math.sin(a) * 90 - 26, 170 + Math.cos(a) * 160, h * .24 + Math.sin(a) * 90 + 44); x.stroke(); } }
    if (k === 4) { gr('#fff3d6', '#ffd9c2'); for (let i = 0; i < 46; i++) { const X = r() * w, Y = r() * h, R = 34 + r() * 30, c = ['#e8453c', '#f6c02d', '#2f8fe0', '#3fae6a', '#b06ad6'][r() * 5 | 0]; x.strokeStyle = 'rgba(90,70,60,.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y + R); x.quadraticCurveTo(X + 14, Y + R + 50, X, Y + R + 100); x.stroke(); x.fillStyle = c; x.beginPath(); x.ellipse(X, Y, R * .82, R, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.ellipse(X - R * .28, Y - R * .38, R * .16, R * .26, .5, 0, TAU); x.fill(); } }
  });
  function back(k) { if (k === bk) return; bk = k; if (bd) wipe(G, bd); bd = null; if (!k) return; bd = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.88), new THREE.MeshStandardMaterial({ map: paint(k), roughness: .9 })); m.position.set(0, 1.46, -1.15); m.receiveShadow = true; bd.add(m); const f = M('#e8e2d6', .6); for (const s of [-1, 1]) box(bd, .07, 2.95, .07, f, s * 2.34, 1.475, -1.2); box(bd, 4.75, .07, .07, f, 0, 2.93, -1.2); bd.position.set(C[0], 0, C[1]); bd.rotation.y = Math.PI / 2; G.add(bd); }
  function ui() {
    panel = document.createElement('div'); panel.className = 'pr-p'; document.body.appendChild(panel); const draw = () => { panel.innerHTML = `<div class="pr-r">${POSE.map((q, i) => `<button data-p="${i}" class="${i === mine ? 'on' : ''}"><i>${q[2]}</i>${ctx.myG() === 'f' && !i ? 'واقفة' : q[1]}</button>`).join('')}</div><div class="pr-r">${BACK.map((q, i) => `<button data-b="${i}" class="${i === (H.s.bk || 0) ? 'on' : ''}"><i>${q[1]}</i>${q[0]}</button>`).join('')}</div><button class="btn primary" style="margin:0" data-s>صوّروا</button>`; };
    draw(); panel.draw = draw; panel.onclick = e => { const p = e.target.closest('[data-p]'), b = e.target.closest('[data-b]'); if (p) { mine = +p.dataset.p; ctx.sfx('pop'); H.set('ps/' + me(), mine); draw(); } else if (b) { ctx.sfx('pop'); H.set('bk', +b.dataset.b); } else if (e.target.closest('[data-s]')) { ctx.sfx('click'); H.tx('t', c => (c ? undefined : H.now() + 3900)); } };
  }
  const frame = () => { const po = innerWidth / (window.__vh || innerHeight), w = H.players().length <= 3 ? 3.1 : 3.5, d = Math.max(5.2, w / 2 / (Math.tan(19 * Math.PI / 180) * Math.min(po, 1.3)) + .4); return { w, d }; };
  // الصورة بتتاخد من الرسمة نفسها، بدقة أعلى من الشاشة
  function take() {
    const R = ctx.renderer, K = ctx.camera, pr = R.getPixelRatio(), W = innerWidth, Hh = innerHeight, q = clamp(1500 / Math.min(W, Hh * .8), pr, 3.5); let u = null;
    try {
      R.setPixelRatio(q); R.render(ctx.scene, K); const cv = R.domElement, { w } = frame(), pt = (x, y) => { const q = at(x, .2), p = V(q[0], y, q[1]).project(K); return [(p.x + 1) / 2 * cv.width, (1 - p.y) / 2 * cv.height]; }, a = pt(-w / 2, 0), b = pt(w / 2, 0), mid = pt(0, 1.05); let sw = Math.min(cv.width, b[0] - a[0]), sh = sw * .86; if (sh > cv.height) { sh = cv.height; sw = sh / .86; } const sx = clamp(mid[0] - sw / 2, 0, cv.width - sw), sy = clamp(mid[1] - sh * .5, 0, cv.height - sh);
      const o = document.createElement('canvas'), ow = 1200, oh = Math.round(1120 * .86) + 40 + 170; o.width = ow; o.height = oh; const x = o.getContext('2d'); x.fillStyle = '#fffdf8'; x.fillRect(0, 0, ow, oh); x.imageSmoothingQuality = 'high'; x.drawImage(cv, sx, sy, sw, sh, 40, 40, 1120, 1120 * .86); x.fillStyle = '#3a2417'; x.textAlign = 'center'; x.direction = 'rtl'; x.font = '800 58px Cairo, system-ui, sans-serif'; const nm = H.players().map(p => p.n).join(' و'); let f = 58; while (x.measureText(nm).width > 1080 && f > 22) { f -= 3; x.font = `800 ${f}px Cairo, system-ui, sans-serif`; } x.fillText(nm, ow / 2, oh - 92); x.font = '600 34px Cairo, system-ui, sans-serif'; x.fillStyle = '#9a8674'; x.fillText('بيتنا · ' + new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' }).format(H.now()), ow / 2, oh - 38);
      u = o;
    } catch (e) { console.warn('photo', e); } finally { R.setPixelRatio(pr); R.render(ctx.scene, K); }
    return u;
  }
  return {
    host() { const s = H.s; if (!s.c) { if (!this.b) { this.b = 1; H.set('', { c: rect(H, -1.5, 1.6, -2.4, 2.4, 8.5), ps: {}, bk: 0 }); } return; } if (!s.t && H.t() > 90) H.tx('t', c => (c ? undefined : H.now() + 3900)); if (s.t && H.now() > s.t + 2600 && !this.e) { this.e = 1; H.ctx.net.set('play', null); } },
    score: () => ({}),
    tick() {
      const s = H.s; if (!s.c) return; if (!C) { C = s.c; const { d } = frame(); off = clearView(H, [C[0] + d + .5, C[1]], C, 2); enter(H, () => { ready = true; const L = H.players(), [x, , z] = pos(Math.max(0, L.findIndex(p => p.u === me())), L.length); ctx.me().place(...at(x, z), Math.PI / 2); ctx.publish({ act: 'idle', obj: null, face: null }); if (L.length > 3) { const b = Math.floor(L.length / 2), w = b * .9 + .1; box(G, .62, .3, w, M('#b98a5a', .7), C[0] - .42, .15, C[1] - (L.length % 2 ? 0 : .22)); } if (!H.s.t) ui(); }); return; } if (!ready) return;
      if ((s.bk || 0) !== bk) { back(s.bk || 0); panel && panel.draw(); } const P = H.players(), T = s.t ? H.now() - s.t : -1e9;
      if (s.t && panel) { panel.remove(); panel = null; }
      P.forEach((p, i) => { const c = p.c; if (!c || !p.on) return; c.noApart = true; const [x, y, z] = pos(i, P.length), k = p.u === me() ? mine : (s.ps || {})[p.u] || 0, m = POSE[k][0]; if (c.pose) c.clearPose(); c.path = []; if (c.mode === 'walk') c.mode = 'idle'; c.root.position.set(C[0] + z, y, C[1] - x); c.targetYaw = Math.PI / 2 - x * .16; const loop = m === 'idle' ? 0 : Math.floor(T / 1900 + (T > -900 && T < 900 ? 0 : 0)); stand(c, m, 'p' + k + (m === 'dance' ? '' : loop)); });
      if (s.t && T < 0) { const n = Math.ceil(-T / 1000); if (n !== saidN && n <= 3) { saidN = n; H.big(String(n), 900); ctx.sfx('click'); } } H.bar(s.t ? (T < 0 ? 'ابتسموا' : 'اتصورتوا') : 'اختاروا الوقفة والخلفية'); if (s.t && T >= 0 && !snap) snap = 1;
    },
    after() { if (snap !== 1) return; snap = 2; const o = take(); const f = document.createElement('div'); f.className = 'pr-f'; document.body.appendChild(f); setTimeout(() => f.remove(), 800); ctx.sfx('click', { vol: 1 }); if (!o) return; const url = o.toDataURL('image/jpeg', .9); setTimeout(() => H.album.show(url), 900); if (H.isHost()) { const q = document.createElement('canvas'); q.width = 720; q.height = Math.round(720 * o.height / o.width); q.getContext('2d').drawImage(o, 0, 0, q.width, q.height); H.album.save(q.toDataURL('image/jpeg', .74)); } H.album.pay(); },
    cam() { if (!ready) return; lift(H, .6); if (C) for (const p of H.players()) if (p.c && p.on) eyesTo(p.c, V(C[0] + frame().d, 1.45, C[1])); const { d } = frame(), po = innerWidth < (window.__vh || innerHeight); ctx.camera.position.set(C[0] + d, 1.45, C[1]); ctx.camera.lookAt(C[0], panel ? (po ? .35 : .7) : 1.05, C[1]); },
    end() { off && off(); panel && panel.remove(); wipe(ctx.scene, G); H.players().forEach(p => free(p.c)); free(ctx.me()); if (C) leaveTo(H, [-1.8, -1.1, -.4, .4, 1.1, 1.8].map((x, i) => [...at(x, i % 2 ? 1.1 : 1.8), Math.PI / 2])); },
  };
}

export const make = (type, H) => ({ show, dance, photo }[type] || show)(H);
