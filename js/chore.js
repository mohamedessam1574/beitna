// 🧽 شغل البيت بجد (نسخة 213): مواعين، وغسيل، وسقي، وشواية. كل شغلانة ملف لوحدها، وهنا المشترك بينهم: الكاميرا من عينيك، والصباع، والشاشة،
// والإرسال لحبيبك. بنبعت اللي إيدك عملته بس (نص قصير)، وكل موبايل بيعمل نفس الشغلانة عنده بنفس الحساب، فالاتنين شايفين نفس الحاجة.
import * as THREE from 'three';
import { ckCss } from './ckcss.js?v=240';
import { V, cl, sm, unhold, EYE } from './chorelib.js?v=240';
import { initDish } from './dish.js?v=240';
import { initWash } from './wash.js?v=240';
import { initLine } from './line.js?v=240';
import { initFold } from './fold.js?v=240';
import { initWater } from './water.js?v=240';
import { initBbq } from './bbq.js?v=240';
import { initCook } from './cook.js?v=240';

export function initChores(ctx) {
  const { world, sfx } = ctx;
  const lib = { ...ctx, W: (o, x, y, z) => o.localToWorld(V(x, y, z)) };
  const MOD = { dishes: () => initDish(lib), wash: () => initWash(lib), line: () => initLine(lib), fold: () => initFold(lib), water: () => initWater(lib), bbq: () => initBbq(lib), cook: () => initCook(lib) };
  const KEY = { 'dishes:ksink': 'dishes', 'laundry:washer': 'wash', 'hang:clothes': 'line', 'gather:clothes': 'line', 'fold:ftable': 'fold', 'water:flowers': 'water', 'water:plant1': 'water', 'bbq:bbq': 'bbq' }, MODE = { dishes: ['dishes'], wash: ['laundry'], line: ['hang', 'gather'], fold: ['fold'], water: ['water'], bbq: ['bbq'], cook: ['cook'] };
  const mods = {}, mod = k => mods[k] || (mods[k] = MOD[k]());
  let sess = null;
  const keyOf = (kind, id) => KEY[kind + ':' + id];
  const free = c => { if (c) { c.clipAs = null; unhold(c); } };
  const watching = {};          // الشغلانة -> { c, s }: حبيبك بيعملها دلوقتي

  /* ================= كل فريم ================= */
  function update(dt, others) {
    if (mods.wash) mods.wash.machine(dt); if (mods.line) mods.line.air(dt);
    for (const k in MODE) {
      const mine = sess && sess.k === k; if (mine) { step(k, ctx.me(), dt, true); if (k === 'water') mods[k].idle(dt); continue; }
      const o = others.find(o => o.chr && MODE[k].includes(o.char.mode) && o.char.pose && o.chr.startsWith(k + '|')), w = watching[k];
      if (!o) { if (w) { mod(k).close(); free(w.c); delete watching[k]; } mods[k] && mods[k].idle && mods[k].idle(dt); continue; }
      if (w && w.c !== o.char) { mod(k).close(); free(w.c); delete watching[k]; }
      const W = watching[k] || (watching[k] = { c: o.char, s: '' }); if (W.s !== o.chr) { W.s = o.chr; mod(k).follow(o.char, o.chr.slice(k.length + 1)); }
      step(k, o.char, dt, false);
    }
  }
  const frameOf = c => { const f = V(Math.sin(c.yaw), 0, Math.cos(c.yaw)), l = V(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); return { f, l, D: (r, fw, u) => V().copy(l).multiplyScalar(-r).addScaledVector(f, fw).add(V(0, u, 0)), pole: (s, u = -.35) => V().copy(l).multiplyScalar(s === 'L' ? .75 : -.75).addScaledVector(f, -.3).add(V(0, u, 0)).normalize() }; };
  function step(k, c, dt, mine) {
    const M = mod(k); if (c) c.clipAs = M.clip || 'idle'; M.tick(dt, mine);
    EYE.v = mine ? under() : null; if (c && c.grab && c.model && c.root.visible) try { M.pose(c, frameOf(c), dt, mine); } catch (e) { if (!step.e) { step.e = 1; console.error('chore pose', e); } }
    if (mine) { head(.001); if (c && c.model) c.model.visible = !!EYE.v && !(M.away && M.away()); sess && sess.frame(dt); }   // away: الكاميرا رجعت لورا تتفرج على الشغل، فدراعاتك مش قدامها
  }
  // من عينيك بتشوف دراعاتك بس: الصدر والشعر والياقة كانوا بييجوا قدام الكاميرا. نفس الموديل بس بمثلثات الدراعات
  const ARM = /_(L|R)_(UpperArm|Forearm|Hand|Finger)/, armG = new WeakMap(); let bare = null;
  function arms(on) {
    if (bare) { bare.forEach(([o, g, v]) => { if (g) o.geometry = g; o.visible = v; }); bare = null; } const m = ctx.me(); if (!on || !m.model) return; bare = [];
    m.model.traverse(o => {
      if (o.isSkinnedMesh) {
        const g = o.geometry; let a = armG.get(g); if (!a) {
          const is = o.skeleton.bones.map(b => ARM.test(b.name) ? 1 : 0), I = g.attributes.skinIndex, Wt = g.attributes.skinWeight, n = I.count, k = new Uint8Array(n); for (let i = 0; i < n; i++) { let s = 0, t = 0; for (let j = 0; j < 4; j++) { const w = Wt.getComponent(i, j); t += w; if (is[I.getComponent(i, j)]) s += w; } k[i] = s > t * .5 ? 1 : 0; }
          // اللي ماسك في الصدر نص نص (تحت الباط) بيمشي مع الدراع بس، بدل ما الكم يتشد ناحية الصدر
          const ua = {}; o.skeleton.bones.forEach((b, i) => { const m = /_(L|R)_UpperArm$/.exec(b.name); if (m) ua[m[1]] = i; }); const I2 = I.clone(), sd = o.skeleton.bones.map(b => (ARM.exec(b.name) || [])[1]); for (let i = 0; i < n; i++) if (k[i]) { let d = null, w0 = 0; for (let j = 0; j < 4; j++) { const q = I.getComponent(i, j), w = Wt.getComponent(i, j); if (is[q] && w > w0) { w0 = w; d = sd[q]; } } for (let j = 0; j < 4; j++) if (!is[I.getComponent(i, j)]) I2.setComponent(i, j, ua[d]); }
          const ix = g.index, N = ix ? ix.count : n, L = []; for (let i = 0; i < N; i += 3) { const x = ix ? ix.getX(i) : i, y = ix ? ix.getX(i + 1) : i + 1, z = ix ? ix.getX(i + 2) : i + 2; if (k[x] && k[y] && k[z]) L.push(x, y, z); }
          a = new THREE.BufferGeometry(); for (const q in g.attributes) a.setAttribute(q, q === 'skinIndex' ? I2 : g.attributes[q]); a.morphAttributes = g.morphAttributes; a.morphTargetsRelative = g.morphTargetsRelative; a.setIndex(L); a.boundingSphere = g.boundingSphere; a.userData = g.userData; armG.set(g, a);
        } bare.push([o, g, o.visible]); o.geometry = a;
      } else if (o.isMesh) { let p = o.parent; while (p && !p.isBone && p !== m.model) p = p.parent; if (p && p.isBone && !ARM.test(p.name)) { bare.push([o, null, o.visible]); o.visible = false; } }
    });
  }
  function head(k) { if (k === 1) { arms(0); const q = ctx.me(); if (q && q.model) q.model.visible = true; } else if (!bare) arms(1);  const m = ctx.me(), b = m && m.model && m.model.getObjectByName('Bip01_Head'); if (b) b.scale.setScalar(k); }

  // الكتاف: تحت العينين، ودايماً برّه حرف الصورة اللي تحت، عشان الدراع يدخل من تحت ومتشوفش أوله
  const under = () => { if (!C.on || !C.t) return null; const f = V().subVectors(C.t, C.p), h = Math.hypot(f.x, f.z) || 1e-4, p = Math.atan2(-f.y, h), a = Math.max(1.55, p + C.f / 2 + .5); f.y = 0; f.divideScalar(h); return V().copy(C.p).addScaledVector(f, Math.cos(a) * .30).add(V(0, -Math.sin(a) * .30, 0)); };
  /* ================= الكاميرا ================= */
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 60), C = { on: 0 }, _t = V(), _p = V();
  function camera() {
    if (!sess) return null; const vh = ctx.viewH(), a = innerWidth / vh, S = mod(sess.k).cam(a < 1, a), o = S.o || mod(sess.k).obj();   // S: { t: النقطة، d: البعد، p: الميل، w, h: نص اللي لازم يبان }
    const need = Math.max(S.w / a, S.h), fov = 2 * Math.atan(Math.min(1, need / S.d)), yw = S.y || 0; _t.copy(S.t); _p.set(S.t.x + Math.sin(yw) * Math.cos(S.p) * S.d, S.t.y + Math.sin(S.p) * S.d, S.t.z + Math.cos(yw) * Math.cos(S.p) * S.d);
    o.localToWorld(_t); o.localToWorld(_p); const k = C.on ? 1 - Math.exp(-C.dt * 5) : 1; C.dt = 0;
    if (!C.on) { C.on = 1; C.t = _t.clone(); C.p = _p.clone(); C.f = fov; } else { C.t.lerp(_t, k); C.p.lerp(_p, k); C.f += (fov - C.f) * k; }
    cam.near = S.near || .07; cam.aspect = a;   // قدام ياقة القميص، عشان متبانش
     cam.fov = C.f * 180 / Math.PI; cam.position.copy(C.p); cam.up.set(0, 1, 0); cam.lookAt(C.t); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return cam;
  }

  /* ================= شاشتي ================= */
  function start(k) {
    if (sess && sess.quit) sess.quit();   // شغلانة لسه مفتوحة بتتقفل الأول، عشان الكلام ميبقاش فوق بعضه
    const M = mod(k); if (!M.open(ctx.me(), k)) return Promise.resolve({ stars: 2 });
    return new Promise(res => {
      ckCss(); C.on = 0; C.dt = 0; let over = 0, dirty = true, pubT = 0, warnT = 0, dn = null;
      const el = document.createElement('div'); el.className = 'ck'; el.innerHTML = '<div class="ck-top"><b></b><span class="ck-bar"><i></i></span><button class="ck-x" aria-label="اقفل">✕</button></div><div class="ck-say"></div><div class="ck-hint"></div>';
      document.body.appendChild(el); document.body.classList.add('cutting'); const $ = q => el.querySelector(q), title = $('b'), bar = $('.ck-bar i'), hint = $('.ck-hint'), say = $('.ck-say');
      const put = (n, v) => { if (n._v !== v) { n._v = v; n.textContent = v; } }, ray = new THREE.Raycaster();
      const close = r => { if (over === 2) return; over = 2; el.remove(); document.body.classList.remove('cutting'); sess = null; head(1); free(ctx.me()); removeEventListener('keydown', key); r.part = M.part ? M.part() : 0; M.close(r); ctx.publish({ chr: null }); res(r); };
      const P = (e, up = 0) => { const vh = ctx.viewH(); ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - (e.clientY - up) / vh * 2 }, camera()); const o = M.obj(), a = o.worldToLocal(ray.ray.origin.clone()), d = o.worldToLocal(ray.ray.origin.clone().add(ray.ray.direction)).sub(a).normalize(); return { o: a, d, x: e.clientX, y: e.clientY, t: performance.now() }; };
      const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch { } };
      el.onpointerdown = e => { if (e.target.closest('button') || over || dn) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { } dn = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t: performance.now(), mv: 0 }; M.down && M.down(P(e, M.lift || 0)); };
      el.onpointermove = e => { if (!dn || e.pointerId !== dn.id || over) return; dn.mv = Math.max(dn.mv, Math.hypot(e.clientX - dn.x0, e.clientY - dn.y0)); M.move && M.move(P(e, M.lift || 0)); };
      el.onpointerup = el.onpointercancel = e => { if (!dn || e.pointerId !== dn.id) return; const d = dn; dn = null; if (over) return; const tap = d.mv < 13 && performance.now() - d.t < 420; M.up && M.up(P(e, tap ? 0 : M.lift || 0), tap); };
      $('.ck-x').onclick = () => { sfx('click'); close({ stars: 0, quit: true }); };
      const key = e => { if (!over && M.key && M.key(e)) e.preventDefault(); }; addEventListener('keydown', key);
      sess = {
        quit: () => close({ stars: 0, quit: true }), k, sent(now) { dirty = true; if (now) pubT = 0; }, buzz,
        say(t, gap = 700) { if (performance.now() - warnT < gap) return; warnT = performance.now(); put(say, t); say.classList.remove('on'); void say.offsetWidth; say.classList.add('on'); },
        frame(dt) {
          C.dt += dt; if (ctx.burning && ctx.burning()) return close({ stars: 0, quit: true }); if (!MODE[k].includes(ctx.me().mode) || !ctx.me().pose) return close({ stars: 0, quit: true });
          put(title, M.title()); const f = Math.round(cl(M.prog(), 0, 1) * 100); if (bar._v !== f) { bar._v = f; bar.style.transform = `scaleX(${f / 100})`; } put(hint, over ? '' : M.hint());
          if ((pubT -= dt) <= 0 && dirty) { dirty = false; pubT = .28; ctx.publish({ chr: k + '|' + M.enc() }); }
        },
        done(r) {
          if (over) return; over = 1; sfx(r.stars > 1 ? 'win' : 'success'); const d = document.createElement('div'); d.className = 'ck-end'; if (r.quick) setTimeout(() => over === 1 && close(r), 1300); d.innerHTML = `<div class="mg-stars">${'⭐'.repeat(r.stars)}${'<i>☆</i>'.repeat(3 - r.stars)}</div><p>${r.head}</p><small>${r.text}</small><button class="btn primary">تمام</button>`; el.appendChild(d);
          d.querySelector('button').onclick = () => { sfx('click'); close(r); };
        },
      };
      M.sess = sess;
    });
  }
  const busyBy = (k, others) => others.find(o => o.chr && o.chr.startsWith(k + '|') && MODE[k].includes(o.char.mode) && o.char.pose);
  // القايمة بتتغير حسب الغسيل فين دلوقتي: جوه الغسالة، في السبت، على الحبل، ولا على الترابيزة
  function menu(it) {
    if (it.id === 'washer') { const s = mod('wash').state(); it.actions = [{ id: 'laundry', label: s === 'run' && mod('wash').held() ? 'الغسالة وقفت في نص الغسلة، النور كان قاطع' : s === 'run' ? `الغسالة شغالة، فاضل ${mod('wash').left()} ث ⏳` : s === 'done' ? 'طلّع الغسيل وانشره 👕' : 'اغسل الهدوم 🧺' }]; }
    if (it.id === 'clothes') { const o = mod('wash').state() === 'out', u = ctx.clothesUp(); it.actions = [...(o ? [{ id: 'hang', label: 'انشر الغسيل 👕' }] : []), ...(u || !o ? [{ id: 'gather', label: 'لمّ الغسيل 🧺' }] : [])]; }
    if (it.id === 'flowers' || it.id === 'plant1') { const w = it.actions.find(a => a.id === 'water'), M = mod('water'); if (w) w.label = !M.ready(it.id) ? 'لسه متسقي 💧' : it.id === 'flowers' ? 'اسقي الورد 🚿' : 'اسقيها 🚿'; }
    if (it.id === 'ftable') it.actions = [{ id: 'fold', label: mod('fold').ready() ? 'طبّق الغسيل 👚' : 'طبّق الغسيل (لمّه من على الحبل الأول)' }];
  }
  return {
    cook: () => mod('cook'),
    update, camera, start, keyOf, busyBy, on: () => !!sess, menu, wash: () => mod('wash').state(), washLeft: () => mod('wash').left(), foldReady: () => mod('fold').ready(), wetReady: id => mod('water').ready(id), showClothes: v => mod('line').show(v),
    first: (k, kind, id) => { const M = mod(k); M.mode = kind; M.id = id; return k + '|' + (M.first ? M.first() : ''); },
    owns: c => (sess && c === ctx.me()) || Object.values(watching).some(w => w.c === c), warm: k => { const M = mod(k); M.warm && M.warm(); },
    shared: (k, v) => { for (const q in MOD) { const M = mod(q); M.shared && M.shared(k, v); } }, _t: { mod, get sess() { return sess; }, watching, C },
  };
}
