// 📷 اللي عينك مش شايفاه: الكاميرا القديمة (الصورة بتبيّن اللي واقف معاك)، وباب عمره ما كان موجود وراه أوضة مش من بيتكم، والشمعة الواحدة لما الكشاف يموت.
import * as THREE from 'three';
import * as TX from './nightsay.js?v=260';
import { rnd } from './nightmap.js?v=260';

const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rn = (a, b) => a + Math.random() * (b - a);

export function makeOdd(N) {
  const { ctx, map, hud, view, lady, snd, prop } = N, me = ctx.me(), S = () => N.S || {}, uid = N.uid, P = N.play, g = N.g, A = P.add, R = ctx.renderer, E = hud.E, ch = () => S().ch || 1, st = () => S().st || 0;
  const sd = rnd((parseInt(N.m.id, 36) % 1e9 | 0) + 173), plan = { cam: sd() * 3 | 0, odd: sd() < (N.m.n > 0 ? .55 : .3), one: sd() < .6, sec: sd() };
  const free = () => !N.hide && !N.cap && !N.stuck && !hud.pg && !(S().sit && S().sit[uid]), { box, cyl, M, std, own } = map;

  /* ---------- لقطة من أي مكان ---------- */
  const cam = new THREE.PerspectiveCamera(58, .8, .06, 40), rts = [];
  function render(rt, x, y, z, yaw, pitch, o = {}) {
    cam.fov = o.fov || 58; cam.aspect = rt.width / rt.height; cam.updateProjectionMatrix(); cam.position.set(x, y, z); cam.up.set(0, 1, 0); cam.lookAt(x + Math.sin(yaw) * Math.cos(pitch), y + Math.sin(pitch), z + Math.cos(yaw) * Math.cos(pitch)); cam.updateMatrixWorld(); cam.layers.set(0); if (o.ghost) cam.layers.enable(5);
    const t0 = R.getRenderTarget(), hm = ctx.hemi.intensity, fog = ctx.scene.fog.far, gl = o.glow ?? .5, tv = view.torch.visible; try { ctx.hemi.intensity = gl; if (o.self) view.showHead(true); else view.torch.visible = false; if (o.flash) view.flashFrom(cam, o.flash); R.setRenderTarget(rt); R.clear(); R.render(ctx.scene, cam); } finally { R.setRenderTarget(t0); ctx.hemi.intensity = hm; ctx.scene.fog.far = fog; if (o.self) view.showHead(false); view.torch.visible = tv; if (o.flash) view.flashFrom(null); }
  }
  // اللعبة بتجهّز الخامات الجديدة حبة حبة وبتسيب اللي لسه مجهزش من غير رسم، فالصورة بتتعاد كام لقطة لحد ما تطلع كاملة
  function full(rt, a, o, cb, n = 0) { if (N.dead) return; const k0 = R.skipped || 0; const nw = performance.now(); if (!n) o.t0 = nw; R.newCompiles = Math.max(R.newCompiles || 0, 6); R.newTextures = Math.max(R.newTextures || 0, 8); R.newPrograms = Math.max(R.newPrograms || 0, 8); render(rt, ...a, o); if ((R.skipped || 0) > k0 && (n < 4 || nw - o.t0 < (o.mx || 2200))) N.after(40, () => full(rt, a, o, cb, n + 1)); else { N.fulls = [n, nw - o.t0 | 0, (R.skipped || 0) - k0]; cb(n); } }
  // والشاشة سودا في أول كل فصل بنرسم كام ناحية في صورة صغيرة، عشان الصور بعد كده تطلع على طول ومن غير ما اللعبة تقف
  let wrt = null; function warm() { if (wrt) return; wrt = ctx.screenTarget(32, 40); const L = []; for (const [x, z] of [[-5, 2.5], [1.5, 1.5], [4.5, -1.5], [-4, -2.5]]) for (const a of [.8, 2.4, 3.9, 5.5]) L.push([x, 1.6, z, a, -.1]); const go = () => { const a = L.shift(); try { if (!a || N.dead) { wrt.dispose(); wrt = null; return; } full(wrt, a, { ghost: 1, self: 1, glow: .3, fov: 75, mx: 500 }, () => N.after(30, go)); } catch (e) { console.warn('night warm', e); } }; go(); }
  /* ---------- الكاميرا ---------- */
  const CP = [[7.5, .8, -2.66, -1.9], [3.44, .8, -3.74, 1.4], [6.06, .835, -1.32, -1.3]][plan.cam], cm = new THREE.Group(); {
    const k = std('#14110f', { roughness: .55 }), c = std('#a89a72', { metalness: .75, roughness: .35 }), gl = std('#1d2830', { roughness: .05, metalness: .3 }); own.push(k, c, gl);
    box(cm, .145, .088, .062, k, 0, 0, 0); box(cm, .147, .008, .064, c, 0, .086, 0); box(cm, .05, .026, .04, k, 0, .094, 0); const l = (a, b, h, m, z) => { const o = cyl(cm, a, b, h, m, 0, .045, z, 24); o.rotation.x = PI / 2; o.position.y = .045; }; l(.031, .033, .03, c, .045); l(.026, .028, .014, k, .066); l(.021, .021, .004, gl, .074);
    const f = new THREE.Mesh(new THREE.SphereGeometry(.036, 20, 12, 0, 7, 0, 1.5), c); f.rotation.x = PI / 2; f.position.set(.095, .1, .02); cm.add(f); cyl(cm, .005, .005, .07, c, .095, .05, .0, 8); const b = new THREE.Mesh(new THREE.SphereGeometry(.011, 12, 10), M.cream); b.position.set(.095, .1, .03); cm.add(b);
    cm.position.set(CP[0], CP[1], CP[2]); cm.rotation.y = CP[3]; cm.visible = false; map.grp.add(cm);
  }
  A({ id: 'cam', p: () => [CP[0], CP[1] + .06, CP[2]], r: 1.5, w: -.02, when: () => free() && ch() > 1 && !S().cam, label: () => 'خد الكاميرا', hold: .5, run: () => { N.set('cam', uid); N.set('film', 6); snd.my('latch', .7); if (!ctx.store.get('ntTip4', 0)) { ctx.store.set('ntTip4', 1); N.after(700, () => hud.say(g('الكاميرا في جيبك. بص لتحت ودوس عليها', 'الكاميرا في جيبك. بصي لتحت ودوسي عليها'), 4600)); } } });
  const has = () => S().cam === uid && (S().film || 0) > 0; let up = 0, cd = 0, shots = [];
  const fr = document.createElement('div'); fr.className = 'vf'; fr.innerHTML = '<i></i><i></i><i></i><i></i>'; hud.el.appendChild(fr); const wh = document.createElement('div'); wh.className = 'wf'; hud.el.appendChild(wh);
  const raise = on => { up = on ? 14 : 0; fr.classList.toggle('on', !!on); hud.el.classList.toggle('shc', !!on); if (on) { snd.my('nFlick', .5); if (view.pitch < -.3) view.lift = 1; } }; E.cm.onclick = () => { if (has() && free()) raise(!up); };
  A({ id: 'shoot', any: 1, mid: 1, w: -12, when: () => up > 0 && free() && has(), label: () => 'صوّر', hold: 0, run: () => shoot() });
  let pr = null; function shoot() {
    if (cd > 0) return; cd = 5; const n = S().film || 0; N.set('film', n - 1); up = 0; snd.my('nFlash', 1); N.noise(7); N.ev('flsh', { x: +me.pos.x.toFixed(1), z: +me.pos.z.toFixed(1) }); wh.style.transition = 'none'; wh.style.opacity = .8; requestAnimationFrame(() => { wh.style.transition = 'opacity 1.1s'; wh.style.opacity = 0; });
    const land = innerWidth > innerHeight, w = land ? 480 : 384, h = land ? 384 : 480, rt = ctx.screenTarget(w, h); let txt = null, e = view.eye, x = e.x, z = e.z, yaw = view.yaw, pt = view.pitch, self = false;
    if (n === 1) { const q = behind(rn(1.7, 2.3)); if (q) { x = q[0]; z = q[1]; yaw = Math.atan2(me.pos.x - x, me.pos.z - z); pt = -.06; self = true; } }   // آخر صورة في الفيلم: إنت، من وراك
    const gh = !self && who(x, z, yaw, land ? .62 : .46); if (gh) N.fear.shadow(gh); else if (!self) { const a = P.aims().find(a => seen(a.p[0], a.p[2], x, z, yaw, .42)); if (a) txt = a.p; }
    const go = () => full(rt, [x, self ? 1.66 : e.y, z, yaw, pt], { ghost: !!gh, self, flash: 62, glow: .13, fov: land ? 52 : 66 }, () => { const c = develop(rt, w, h, txt && mark(txt, w, h)); if (gh) N.fear.shadow(null); rt.dispose(); shots.push(c); N.shots = shots; raise(0); N.after(1500, () => { if (!N.cap && !N.stuck) show(c, n - 1); }); });
    gh ? N.after(60, go) : go();
  }
  const seen = (x, z, ex, ez, yaw, a) => Math.abs(wrap(Math.atan2(x - ex, z - ez) - yaw)) < a && map.clear(ex, ez, x, z) && Math.hypot(x - ex, z - ez) < 6;
  const mark = (p, w, h) => { const v = V3(p[0], p[1] + .25, p[2]); return () => { const q = v.clone().project(cam); return [(q.x * .5 + .5) * w, (-q.y * .5 + .5) * h]; }; };
  const behind = d => { for (const a of [0, .4, -.4, .8, -.8]) { const x = me.pos.x - Math.sin(view.yaw + a) * d, z = me.pos.z - Math.cos(view.yaw + a) * d; if (map.grid.freeAt(x, z) && map.clear(me.pos.x, me.pos.z, x, z)) return [x, z]; } return null; };
  // مين اللي هيبان في الصورة وواقف فين: ورا حبيبك لو هو في الكادر، أو في الناحية اللي هي فيها بجد، أو في آخر الأوضة
  function who(x, z, yaw, a) {
    const m = N.mate(), W = lady.W, at = (px, pz, o = {}) => ({ x: px, z: pz, ry: Math.atan2(x - px, z - pz), ...o }); if (m) { const c = m.char.pos, d = Math.hypot(c.x - x, c.z - z); if (d < 5 && seen(c.x, c.z, x, z, yaw, a) && Math.random() < .75) { const k = Math.atan2(c.x - x, c.z - z) + .16, q = [x + Math.sin(k) * (d + .55), z + Math.cos(k) * (d + .55)]; if (map.clear(x, z, q[0], q[1])) return at(q[0], q[1], { tilt: .5 }); } }
    const pts = []; for (let d = 2; d < 5.6; d += .4) for (const o of [0, .22, -.22, .38, -.38]) { const px = x + Math.sin(yaw + o) * d, pz = z + Math.cos(yaw + o) * d; if (Math.abs(o) < a && map.grid.freeAt(px, pz) && map.clear(x, z, px, pz)) pts.push([px, pz, d, o]); } if (!pts.length) return null;
    const real = ['walk', 'still', 'away', 'creep'].includes(W.m) ? wrap(Math.atan2(W.x - x, W.z - z) - yaw) : 9; if (Math.abs(real) < a + .15) { pts.sort((p, q) => Math.abs(p[3] - real) - Math.abs(q[3] - real) || q[2] - p[2]); return at(pts[0][0], pts[0][1]); } if (Math.random() < .5) { const q = pts[Math.random() * pts.length | 0]; return at(q[0], q[1], { tilt: Math.random() < .5 ? .5 : .1 }); } return null;
  }
  function develop(rt, w, h, mk) {
    const px = new Uint8Array(w * h * 4); R.readRenderTargetPixels(rt, 0, 0, w, h, px); const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'), im = k.createImageData(w, h), D = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((h - 1 - y) * w + x) * 4, d = (y * w + x) * 4, u = x / w - .5, v = y / h - .5; let l = (px[s] * .3 + px[s + 1] * .59 + px[s + 2] * .11) / 255; l = clamp((Math.pow(l, .8) - .02) * 1.18, 0, 1) * (1 - (u * u + v * v) * 1.25) + (Math.random() - .5) * .075; l = .045 + clamp(l, 0, 1) * .88; D[d] = 255 * Math.min(1, l * 1.04 + .02); D[d + 1] = 255 * l * .93; D[d + 2] = 255 * l * .76; D[d + 3] = 255; } k.putImageData(im, 0, 0);
    if (mk) { const q = mk(); k.save(); k.translate(clamp(q[0], 50, w - 50), clamp(q[1], 50, h - 50)); k.rotate(-.12); k.font = '700 46px Cairo, sans-serif'; k.textAlign = 'center'; k.globalAlpha = .82; k.fillStyle = '#0b0806'; k.fillText('هنا', 0, -14); k.strokeStyle = '#0b0806'; k.lineWidth = 5; k.beginPath(); k.ellipse(2, 26, 58, 30, .1, .3, 6.9); k.stroke(); k.restore(); }
    for (let i = 0; i < 7; i++) { k.strokeStyle = `rgba(240,230,200,${.05 + Math.random() * .1})`; k.lineWidth = .7; k.beginPath(); const x = Math.random() * w, y = Math.random() * h; k.moveTo(x, y); k.lineTo(x + rn(-30, 30), y + rn(-60, 60)); k.stroke(); } return c;
  }
  function show(c, left) { snd.my('nPaper', .7); const p = hud.page('<div class="ph"></div>', 'pl'); const i = document.createElement('img'); i.src = c.toDataURL('image/jpeg', .85); i.style.animation = 'ntdev 2.6s ease-out'; p.querySelector('.ph').appendChild(i); p.querySelector('.ph').insertAdjacentHTML('beforeend', `<small>${left ? '●'.repeat(left) + '○'.repeat(6 - left) : '○○○○○○'}</small>`); }

  /* ---------- لقطات من وراكم: محدش فيكم صوّرها ---------- */
  const SN = []; let sT = rn(40, 60); const snM = rt => { const m = ctx.screenMat(rt); m.fragmentShader = 'uniform sampler2D map; uniform vec3 tint; uniform float on; varying vec2 vU; void main() { vec3 c = texture2D(map, vU).rgb; float l = pow(dot(c, vec3(.3,.59,.11)), .72); vec2 q = vU - .5; l *= 1. - dot(q, q) * 1.3; l = .03 + l * .85; gl_FragColor = vec4(vec3(l * 1.03, l * .92, l * .74) * on * tint, 1.); }'; m.uniforms.on.value = 1; own.push(m); return m; };
  function sneak() { const q = behind(rn(1.8, 3.1)); if (!q || SN.length >= 7) return false; const rt = ctx.screenTarget(224, 280); rts.push(rt); full(rt, [q[0], rn(1.5, 1.95), q[1], Math.atan2(me.pos.x - q[0], me.pos.z - q[1]), -.1], { self: 1, flash: 20, glow: .2, fov: 46 }, () => SN.push(rt)); return true; }

  /* ---------- الأوضة اللي مش من بيتكم ---------- */
  const X0 = 9.6, X1 = 13.4, Z0 = -5.2, Z1 = -1.2, HC = 2.5, inOdd = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1; let rm = null, dr = null, oin = 0, oT = 0, oh = 0, turned = 0; const r0 = map.room; map.odd = inOdd;
  const DS = [[-1.09, -3.4, -PI / 2], [-1.09, -2.3, -PI / 2], [-7.9, -4.5, PI / 2], [-7.9, 1.5, PI / 2], [-7.9, 5.0, PI / 2]].filter(([x, z, r]) => { const ax = x + Math.sin(r) * .5, az = z + Math.cos(r) * .5; return [-.38, 0, .38].every(k => map.grid.freeAt(ax + Math.cos(r) * k, az - Math.sin(r) * k)) && !map.clear(ax, az, x - Math.sin(r) * .4, z - Math.cos(r) * .4) && (!N.duo.spot || Math.hypot(N.duo.spot[0] - x, N.duo.spot[1] - z) > 1.1); }), DO = DS.length ? DS[sd() * Math.min(2, DS.length) | 0] : null;
  function build() {
    if (rm) return; rm = new THREE.Group(); map.grp.add(rm); const cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, w = X1 - X0, d = Z1 - Z0, pap = M.paper; const wall = (x, z, a, b) => { const o = box(rm, a, HC, b, pap, x, .05, z), q = o.geometry.attributes, L = Math.max(a, b) / 1.3; for (let i = 0; i < q.uv.count; i++) q.uv.setXY(i, q.uv.getX(i) * L, q.uv.getY(i) * HC / 1.3); };
    wall(cx, Z0 - .05, w + .2, .1); wall(cx, Z1 + .05, w + .2, .1); wall(X0 - .05, cz, .1, d); wall(X1 + .05, cz, .1, d); const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M.floor); fl.rotation.x = -PI / 2; fl.position.set(cx, .068, cz); fl.receiveShadow = true; rm.add(fl); const ce = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M.cream); ce.rotation.x = PI / 2; ce.position.set(cx, HC, cz); rm.add(ce);
    map.segs.push([X0, Z0, X1, Z0], [X0, Z1, X1, Z1], [X0, Z0, X0, Z1], [X1, Z0, X1, Z1]); const G = map.grid, n = G.n, c = G.cell, m = G.min; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = m + (i + .5) * c, z = m + (j + .5) * c; if (x > X0 + .25 && x < X1 - .25 && z > Z0 + .25 && z < Z1 - .25) G.block[j * n + i] = 0; }
    // كرسي وشه للحيطة، ولمبة واحدة، والصور
    const k = new THREE.Group(); k.position.set(cx, .07, cz - .35); k.rotation.y = PI; rm.add(k); for (const [x, z] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) box(k, .035, .44, .035, M.dk, x, 0, z); box(k, .42, .04, .42, M.wood, 0, .44, 0); box(k, .42, .5, .03, M.wood, 0, .48, -.2); rm.k = k; G.blockRect(cx, cz - .35, .4, .4, 0, .02); cyl(rm, .004, .004, .62, M.iron, cx, 1.9, cz, 6); const b = new THREE.Mesh(new THREE.SphereGeometry(.04, 14, 10), std('#ffcf8a', { emissive: '#ffb45a', emissiveIntensity: 1.6 })); own.push(b.material); b.position.set(cx, 1.86, cz); rm.add(b); rm.bulb = b;
    rm.blank = std('#3b3324', { roughness: .8 }); own.push(rm.blank); rm.ph = []; for (let i = 0; i < 7; i++) { const a = i < 4, x = a ? X0 + .55 + i * .9 : X0 + .95 + (i - 4) * .95, y = a ? 1.78 : 1.18, f = new THREE.Group(); f.position.set(x, y, Z0 + .012); f.rotation.z = (i * 7 % 5 - 2) * .018; rm.add(f); box(f, .5, .62, .03, M.dk, 0, -.31, 0); const o = new THREE.Mesh(new THREE.PlaneGeometry(.42, .525), rm.blank); o.position.z = .032; f.add(o); rm.ph.push(o); }
    const t = door(rm); t.position.set(cx + .9, .06, Z1 - .01); t.rotation.y = PI; rm.door = t;
    const s = prop.sheet(.15, .2); s.rotation.set(-PI / 2, 0, .3); s.position.set(cx, .555, cz - .38); rm.add(s); rm.note = s;
  }
  function door(par) { const d = new THREE.Group(); par.add(d); const bk = new THREE.Mesh(new THREE.PlaneGeometry(.84, 2.0), new THREE.MeshBasicMaterial({ color: '#000' })); own.push(bk.material); bk.position.set(0, 1.0, .006); d.add(bk); box(d, .07, 2.08, .06, M.dk, -.455, 0, .02); box(d, .07, 2.08, .06, M.dk, .455, 0, .02); box(d, .98, .07, .06, M.dk, 0, 2.04, .02); const v = new THREE.Group(); v.position.set(-.42, 0, .03); d.add(v); box(v, .84, 2.02, .04, M.wood, .42, .005, 0); for (const y of [.2, 1.1]) box(v, .56, .76, .012, M.dk, .42, y, .022); const k = new THREE.Mesh(new THREE.SphereGeometry(.028, 12, 10), M.brass); k.position.set(.76, 1.0, .05); v.add(k); d.v = v; return d; }
  function ensureDoor() { if (!DO || dr) return; build(); dr = door(map.grp); dr.position.set(DO[0], .06, DO[1]); dr.rotation.y = DO[2]; }
  A({ id: 'odd', p: () => [DO[0] + Math.sin(DO[2]) * .05, 1.05, DO[1] + Math.cos(DO[2]) * .05], r: 1.5, w: -.06, thru: 1, when: () => free() && S().odd === 1 && dr && dr.visible && !oin && (me.pos.x - DO[0]) * Math.sin(DO[2]) + (me.pos.z - DO[1]) * Math.cos(DO[2]) > .15, label: () => 'افتح الباب', hold: 1.3, start: () => snd.at('nCreak', { x: DO[0], z: DO[1] }, .9), run: () => enter() });
  A({ id: 'oddx', p: () => [(X0 + X1) / 2 + .9, 1.05, Z1 - .05], r: 1.5, thru: 1, when: () => free() && oin && oT > 7, label: () => 'اطلع', hold: 1, run: () => leave() });
  A({ id: 'oddn', p: () => [(X0 + X1) / 2, .6, (Z0 + Z1) / 2 - .38], r: 1.6, thru: 1, when: () => free() && oin && !S().osec, label: () => 'اقرا الورقة', hold: .4, run: () => { N.set('osec', 1); rm.note.visible = false; snd.my('nPaper', .8); hud.page(`<p style="font-size:21px;line-height:2.1">${TX.ODDN(N.f)}</p><button data-x>${g('سيبها', 'سيبيها')}</button>`); } });
  let oh0 = 0; async function enter() {
    N.stuck = true; ctx.busy(true); oh0 = 1; snd.my('doorOpen', .8); await hud.fade(1, .7); while (SN.length < 3 && sneak()) { } SN.forEach((rt, i) => { const o = rm.ph[[1, 2, 5, 0, 3, 4, 6][i]]; if (o && o.material === rm.blank) o.material = snM(rt); }); rm.note.visible = !S().osec; rm.k.rotation.y = PI; turned = 0; oin = 1; oT = 0; me.place((X0 + X1) / 2 + .9, Z1 - .55, PI); view.yaw = PI; view.pitch = 0; ctx.publish({ act: null, obj: null }); snd.my('doorClose', .9); snd.hush(3); await new Promise(r => N.after(700, r)); N.stuck = false; ctx.busy(false); hud.fade(0, 1.6);
  }
  async function leave() {
    N.stuck = true; ctx.busy(true); N.auxLight = null; snd.my('nCreak', .8); await hud.fade(1, .6); oin = 0; ctx.loopOff('nt_odt', .3); const q = map.near(...(r0(DO[0] + Math.sin(DO[2]) * .5, DO[1]) === 'bed' ? [5.6, 1.4] : [-4.6, -1.6])); me.place(q[0], q[1], PI); view.yaw = PI; ctx.publish({ act: null, obj: null }); await new Promise(r => N.after(700, r)); N.stuck = false; ctx.busy(false); hud.fade(0, 1.2); N.set('odd', 2);   // بتطلع من مكان غير اللي دخلت منه
  }
  function oddTick(dt) {
    const o = S().odd; if (o && !dr) ensureDoor(); if (dr) { const sh = o === 1 || (o === 2 && view.angTo(DO[0], 1.1, DO[1]) < 1.2 && dr.visible && !oin); if (dr.visible !== sh) dr.visible = sh; const w = dr.visible && Math.hypot(me.pos.x - DO[0], me.pos.z - DO[1]) < 2.2 && !oin ? .12 : 0; dr.v.rotation.y += (-w - dr.v.rotation.y) * Math.min(1, dt * .9); }
    if (!oin) return; oT += dt; const cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2; N.auxLight = { x: cx, y: 1.72, z: cz, i: 2.3 * (.9 + .1 * Math.sin(N.t * 9) * Math.sin(N.t * 2.3)), d: 5, c: '#ffb35e' }; ctx.loopOn('nt_odt', 'n_tick', { at: { x: cx, z: Z0 }, far: 7 });
    if (!turned && oT > 5 && view.angTo(rm.k.position.x, .6, rm.k.position.z) > 1.15) { turned = 1; rm.k.rotation.y = Math.atan2(me.pos.x - rm.k.position.x, me.pos.z - rm.k.position.z); snd.at('nDrag', rm.k.position, .5, 8); }
    if (oT > 50 || N.cap) { if (!N.cap) leave(); else { oin = 0; N.auxLight = null; } oT = 0; }
  }

  /* ---------- شمعة واحدة ---------- */
  let runT = 0, drk = 0, oneT = 0; const hold = () => S().one === uid;
  A({ id: 'givc', p: () => { const c = N.mate().char.pos; return [c.x, 1.25, c.z]; }, r: 1.5, w: .2, when: () => free() && N.mate() && hold() && N.candleLit(uid) && !N.mate().nt.hd && !(S().cap && S().cap[N.mate().uid]), label: () => N.mate().g === 'f' ? 'اديها الشمعة' : 'اديله الشمعة', hold: .6, run: () => { const u = N.mate().uid; N.set('co/' + u, null); N.set('one', u); snd.my('cloth', .4); } });
  function startOne(u) { if (S().one) return; const P0 = N.players(), f = S().fl, h = u || (P0.find(p => !(f && f.by === p.uid)) || P0[0] || {}).uid; if (!h) return; const q = f && f.by ? P0.find(p => p.uid === f.by) : null, z = q ? map.near(q.x + .5, q.z + .3) : null; N.ev('dead', {}); N.after(900, () => { N.set('co', null); N.set('one', h); if (z) N.set('fl', { by: null, on: 0, x: +z[0].toFixed(2), y: .066, z: +z[1].toFixed(2), dx: .7, dy: .1, dz: .7 }); else if (f) N.set('fl/on', 0); }); }
  N.startOne = startOne;
  function oneTick(dt) {
    if (!S().one) return; if (hold() && N.candleLit(uid) && !N.cap && !N.stuck) { runT = N.spd > 1.7 ? runT + dt : Math.max(0, runT - dt * 2); const wind = N.nearK > .82 && Math.random() < dt * .35; if (runT > .75 || wind) { runT = 0; N.set('co/' + uid, 1); snd.my('nPuff', .8); N.after(700, () => snd.ear('nBreath', Math.random() < .5 ? -1 : 1, .8)); } }
  }
  function host(dt) {
    const s = S(); if (!s.dark || s.end) return; const P0 = N.players();
    if (!s.odd && plan.odd && DO && ((ch() === 2 && P.letters() >= 2) || (ch() === 3 && st() === 1))) { if (!N.house.dbg.seen(P0, DO[0] + Math.sin(DO[2]) * .2, DO[1], 1.3, 2.6)) N.set('odd', 1); }
    if (ch() === 3 && st() === 1 && !s.one) { oneT += dt; if (plan.one && oneT > 24 && !['chase', 'act'].includes(lady.W.m) && (!s.cap || !Object.keys(s.cap).length)) startOne(); }
    if (s.one && P0.length > 1) { const h = P0.find(p => p.uid === s.one), o = P0.find(p => p.uid !== s.one); if (h && o && !o.cap && !o.hid && Math.hypot(h.x - o.x, h.z - o.z) > 3.4) { if ((drk += dt) > 9) { drk = 0; N.ev('sc', { s: 'ear', u: o.uid, w: 1 }); lady.noise(o.x, o.z, 9, o.uid); } } else drk = Math.max(0, drk - dt); }
  }

  let was3 = 0; function tick(dt) {
    cd = Math.max(0, cd - dt); cm.visible = ch() > 1 && !S().cam; if (up > 0) { up -= dt; if (up <= 0 || !free()) raise(0); } E.cm.classList.toggle('hide', !has()); if (view.lift) { view.pitch += (0 - view.pitch) * Math.min(1, dt * 5); if (Math.abs(view.pitch) < .05) view.lift = 0; }
    if (N.host()) host(dt); oddTick(dt); oneTick(dt); if (S().dark && ch() > 1 && !oin && plan.odd && DO && SN.length < 7 && (sT -= dt) <= 0) { sT = !N.stuck && !N.cap && !N.hide && !hud.pg && view.lamps < .1 && sneak() ? rn(38, 75) : 4; }
  }
  function onEv(v) {
    if (v.k === 'dead') { N.fear.dbg.blink(900, 1); snd.my('power', .5); N.after(600, () => snd.my('nFlick', .8)); } if (v.k === 'flsh' && v.by !== uid && map.clear(v.x, v.z, me.pos.x, me.pos.z)) view.bolt = Math.max(view.bolt, .7); if (v.k === 'chos' && N.host()) N.after(3500, () => startOne(N.players().find(p => p.uid !== v.u)?.uid));
  }
  return { warm, tick, onEv, get inside() { return !!oin; }, dispose() { rts.forEach(r => r.dispose()); map.odd = null; }, dbg: { get cd() { return cd; }, get wrt() { return wrt; }, plan, DO, CP, shoot, raise, sneak, enter, leave, ensureDoor, startOne, SN, render, show, who, get rm() { return rm; }, get oT() { return oT; }, set oT(v) { oT = v; } } };
}
