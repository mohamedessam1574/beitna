// 🧽 شغل البيت بجد (نسخة 210): مواعين، وغسيل، وسقي، وشواية. كل شغلانة ملف لوحدها، وهنا المشترك بينهم: الكاميرا من عينيك، والصباع، والشاشة،
// والإرسال لحبيبك. بنبعت اللي إيدك عملته بس (نص قصير)، وكل موبايل بيعمل نفس الشغلانة عنده بنفس الحساب، فالاتنين شايفين نفس الحاجة.
import * as THREE from 'three';
import { ckCss } from './ckcss.js?v=209';
import { V, cl, sm, unhold } from './chorelib.js?v=209';
import { initDish } from './dish.js?v=209';

export function initChores(ctx) {
  const { world, sfx } = ctx;
  const lib = { ...ctx, W: (o, x, y, z) => o.localToWorld(V(x, y, z)) };
  const MOD = { dishes: () => initDish(lib) };
  const KEY = { 'dishes:ksink': 'dishes' }, MODE = { dishes: 'dishes' };
  const mods = {}, mod = k => mods[k] || (mods[k] = MOD[k]());
  let sess = null;
  const keyOf = (kind, id) => KEY[kind + ':' + id];
  const free = c => { if (c) { c.clipAs = null; unhold(c); } };
  const watching = {};          // الشغلانة -> { c, s }: حبيبك بيعملها دلوقتي

  /* ================= كل فريم ================= */
  function update(dt, others) {
    for (const k in MODE) {
      const mine = sess && sess.k === k; if (mine) { step(k, ctx.me(), dt, true); continue; }
      const o = others.find(o => o.chr && o.char.mode === MODE[k] && o.char.pose && o.chr.startsWith(k + '|')), w = watching[k];
      if (!o) { if (w) { mod(k).close(); free(w.c); delete watching[k]; } mods[k] && mods[k].idle && mods[k].idle(dt); continue; }
      if (w && w.c !== o.char) { mod(k).close(); free(w.c); delete watching[k]; }
      const W = watching[k] || (watching[k] = { c: o.char, s: '' }); if (W.s !== o.chr) { W.s = o.chr; mod(k).follow(o.char, o.chr.slice(k.length + 1)); }
      step(k, o.char, dt, false);
    }
  }
  const frameOf = c => { const f = V(Math.sin(c.yaw), 0, Math.cos(c.yaw)), l = V(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); return { f, l, D: (r, fw, u) => V().copy(l).multiplyScalar(-r).addScaledVector(f, fw).add(V(0, u, 0)), pole: (s, u = -.35) => V().copy(l).multiplyScalar(s === 'L' ? .75 : -.75).addScaledVector(f, -.3).add(V(0, u, 0)).normalize() }; };
  function step(k, c, dt, mine) {
    const M = mod(k); if (c) c.clipAs = M.clip || 'idle'; M.tick(dt, mine);
    if (c && c.grab && c.model && c.root.visible) try { M.pose(c, frameOf(c), dt, mine); } catch (e) { if (!step.e) { step.e = 1; console.error('chore pose', e); } }
    if (mine) { head(.001); sess && sess.frame(dt); }
  }
  function head(k) { const m = ctx.me(), b = m && m.model && m.model.getObjectByName('Bip01_Head'); if (b) b.scale.setScalar(k); }

  /* ================= الكاميرا ================= */
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 60), C = { on: 0 }, _t = V(), _p = V();
  function camera() {
    if (!sess) return null; const vh = ctx.viewH(), a = innerWidth / vh, S = mod(sess.k).cam(a < 1, a), o = S.o || mod(sess.k).obj();   // S: { t: النقطة، d: البعد، p: الميل، w, h: نص اللي لازم يبان }
    const need = Math.max(S.w / a, S.h), fov = 2 * Math.atan(Math.min(1, need / S.d)), yw = S.y || 0; _t.copy(S.t); _p.set(S.t.x + Math.sin(yw) * Math.cos(S.p) * S.d, S.t.y + Math.sin(S.p) * S.d, S.t.z + Math.cos(yw) * Math.cos(S.p) * S.d);
    o.localToWorld(_t); o.localToWorld(_p); const k = C.on ? 1 - Math.exp(-C.dt * 5) : 1; C.dt = 0;
    if (!C.on) { C.on = 1; C.t = _t.clone(); C.p = _p.clone(); C.f = fov; } else { C.t.lerp(_t, k); C.p.lerp(_p, k); C.f += (fov - C.f) * k; }
    cam.near = S.near || .27; cam.aspect = a;   // قدام ياقة القميص، عشان متبانش
     cam.fov = C.f * 180 / Math.PI; cam.position.copy(C.p); cam.up.set(0, 1, 0); cam.lookAt(C.t); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return cam;
  }

  /* ================= شاشتي ================= */
  function start(k) {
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
        k, sent(now) { dirty = true; if (now) pubT = 0; }, buzz,
        say(t, gap = 700) { if (performance.now() - warnT < gap) return; warnT = performance.now(); put(say, t); say.classList.remove('on'); void say.offsetWidth; say.classList.add('on'); },
        frame(dt) {
          C.dt += dt; if (ctx.me().mode !== MODE[k] || !ctx.me().pose) return close({ stars: 0, quit: true });
          put(title, M.title()); const f = Math.round(cl(M.prog(), 0, 1) * 100); if (bar._v !== f) { bar._v = f; bar.style.transform = `scaleX(${f / 100})`; } put(hint, over ? '' : M.hint());
          if ((pubT -= dt) <= 0 && dirty) { dirty = false; pubT = .28; ctx.publish({ chr: k + '|' + M.enc() }); }
        },
        done(r) {
          if (over) return; over = 1; sfx(r.stars > 1 ? 'win' : 'success'); const d = document.createElement('div'); d.className = 'ck-end'; d.innerHTML = `<div class="mg-stars">${'⭐'.repeat(r.stars)}${'<i>☆</i>'.repeat(3 - r.stars)}</div><p>${r.head}</p><small>${r.text}</small><button class="btn primary">تمام</button>`; el.appendChild(d);
          d.querySelector('button').onclick = () => { sfx('click'); close(r); };
        },
      };
      M.sess = sess;
    });
  }
  const busyBy = (k, others) => others.find(o => o.chr && o.chr.startsWith(k + '|') && o.char.mode === MODE[k] && o.char.pose);
  return {
    update, camera, start, keyOf, busyBy, on: () => !!sess, first: k => { const M = mod(k); return k + '|' + (M.first ? M.first() : ''); },
    owns: c => (sess && c === ctx.me()) || Object.values(watching).some(w => w.c === c), warm: k => { const M = mod(k); M.warm && M.warm(); },
    shared: (k, v) => { for (const q in MOD) { const M = mod(q); M.shared && M.shared(k, v); } }, _t: { mod, get sess() { return sess; }, watching, C },
  };
}
