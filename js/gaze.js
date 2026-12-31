// 👀 البص (نسخة 189): اللي قاعد كان بيفضل باصص في الأرض طول الوقت، حتى قدام التلفزيون أو وهو بيكلّم حد.
// دلوقتي الراس والرقبة بيبصوا للتلفزيون أو للي قدامه بهدوء، ومن غير هدف بيبص قدامه. أي حركة تانية بتحرّك الراس بنفسها ليها الأولوية.
import * as THREE from 'three';
import { neckOnly } from './body.js?v=254';
import { eachBody } from './bodies.js?v=254';

const SIT = new Set(['sit', 'watch', 'dine']), clamp = THREE.MathUtils.clamp;
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const hp = V(), f = V(), d = V(), tp = V(), up = V(), sc = V(), qh = Q(), qr = Q(), qp = Q(), ID = Q(), qe = Q(), Y = new THREE.Vector3(0, 1, 0);
const FW = new THREE.Vector3(.15, .99, 0).normalize(), TOP = new THREE.Vector3(.99, -.15, 0).normalize();   // الوش لقدام ودماغه لفوق في إحداثيات عضمة الراس (نفس الهيكل لكل الشخصيات)
export function initGaze(ctx) {
  const L = [];
  const headOf = c => c._gzM === c.model ? c._gzH : (c._gzM = c.model, c._gzH = c.model.getObjectByName('Bip01_Head'));
  function target(c, z, T) {
    const tv = ctx.tv();
    if (tv && (c.mode === 'sit' || c.mode === 'watch')) { const a = Math.atan2(tv.x - c.pos.x, tv.z - c.pos.z) - c.yaw, r = Math.atan2(Math.sin(a), Math.cos(a)), D = Math.hypot(tv.x - c.pos.x, tv.z - c.pos.z); if (Math.abs(r) < 1.15 && D < 7) z.tv = 1; else z.tv = 0; } else z.tv = 0;
    // أقرب حد قدامه
    let best = null, bd = c.mode === 'idle' ? 2.6 : 3.6;
    const NW = performance.now(); let bt = 0;
    for (const o of L) if (o !== c) { const tk = o._talkT && NW - o._talkT < 5000 && c.mode !== 'idle' ? 1 : 0;
      const x = o.root.position.x - c.root.position.x, y = o.root.position.z - c.root.position.z, D = Math.hypot(x, y); if (D > (tk ? 7 : bd) || D < .25 || (bt && !tk) || Math.abs(o.root.position.y - c.root.position.y) > 1) continue;
      const a = Math.atan2(x, y) - c.yaw, r = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (r > (c.mode === 'idle' ? 1.1 : ctx.place() === 'cinema' ? 1.2 : 1.75)) continue;
      bd = D; best = o; bt = tk;
    }
    z.o = best;
    const n = (Math.sin(T * .37 + z.s) + Math.sin(T * .61 + z.s * 2.3)) * .5;   // بيبدّل النظر على مهله، مش مثبّت عينه
    z.talk = bt; if (bt) return 'o';   // حد بيتكلم: بيبص له
    if (z.tv) return best && n > .62 ? 'o' : 'tv';
    if (best) return n > -.45 ? 'o' : '';
    return '';
  }
  function update(dt, T) {
    L.length = 0; eachBody(o => { if (!o.apart && o.rb && o.model && o.root.visible) L.push(o); });
    for (const c of L) {
      const sit = SIT.has(c.mode) && (c.pose || c.seat), on = (sit || (c.mode === 'idle' && !c.pose)) && !c.carry && !c.holdBoth && !c.typing && !c._doze && !c._dlAway && c !== ctx.skip() && !(c._hdT > c.t - .2) && ctx.camDist(c) < 15;
      let z = c._gz; if (!z) { if (!on) continue; z = c._gz = { w: 0, y: 0, p: 0, s: Math.random() * 9, k: '', n: 0 }; }
      if ((z.n -= dt) <= 0) { z.n = .4; z.k = on ? target(c, z, T) : ''; }
      const want = on && (sit || z.k) && !(c._ease && c._ease.k > .3) ? 1 : 0;
      z.w += (want - z.w) * Math.min(1, dt * 4); if (z.w < .01) { z.w = 0; continue; }
      const h = headOf(c); if (!h) continue;
      c.root.updateMatrixWorld(true); h.matrixWorld.decompose(hp, qh, sc); f.copy(FW).applyQuaternion(qh);
      let y = Math.sin(T * .23 + z.s) * .16, p = c.mode === 'dine' ? -.3 : -.04;
      if (z.k) {
        if (z.k === 'tv') { const t = ctx.tv(); if (t) tp.set(t.x, t.y, t.z); else z.k = ''; } else { const oh = z.o && z.o.model && headOf(z.o); if (oh) { oh.getWorldPosition(tp); tp.y += .05; } else z.k = ''; }
        if (z.k) { d.copy(tp).sub(hp); const a = Math.atan2(d.x, d.z) - c.yaw; y = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.05, 1.05); p = clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -.5, .4); }
      }
      const e = Math.min(1, dt * 3.2); z.y += (y - z.y) * e; z.p += (p - z.p) * e;
      d.set(Math.sin(c.yaw + z.y) * Math.cos(z.p), Math.sin(z.p), Math.cos(c.yaw + z.y) * Math.cos(z.p));
      // الرقبة تاخد تلت اللفة والراس الباقي
      const nk = h.parent; neckOnly(c, () => bend(nk, .35 * z.w)); (c._undo || (c._undo = [])).push(h, h.quaternion.clone()); h.matrixWorld.decompose(hp, qh, sc); f.copy(FW).applyQuaternion(qh); bend(h, z.w); level(h, z.w, TOP); h.updateMatrixWorld(true);
    }
  }
  function bend(b, k) {
    qe.setFromUnitVectors(f, d); qr.slerpQuaternions(ID, qe, k);
    b.getWorldQuaternion(qh); qh.premultiply(qr); b.parent.getWorldQuaternion(qp).invert(); b.quaternion.copy(qp.multiply(qh));
  }
  // الراس متتقلبش على الجنب وهي بتلف
  function level(h, k, U) {
    h.updateMatrixWorld(true); h.getWorldQuaternion(qh); up.copy(U).applyQuaternion(qh);
    const a = up.addScaledVector(d, -up.dot(d)).normalize(), b = tp.copy(Y).addScaledVector(d, -d.y).normalize(), s = clamp(a.dot(b), -1, 1); let g = Math.acos(s); if (g > 1.2) return; f.crossVectors(a, b); if (f.dot(d) < 0) g = -g;
    qr.setFromAxisAngle(d, g * k * .8); qh.premultiply(qr); h.parent.getWorldQuaternion(qp).invert(); h.quaternion.copy(qp.multiply(qh));
  }

  /* ---------- مفيش نقلة مرة واحدة ---------- */
  // لو وضع الجسم اتغيّر في لقطة واحدة (نايم وبعدين واقف مثلًا) بنوصّل من الوضع القديم للجديد بالراحة بدل ما ينط
  const M = new THREE.Matrix4(), I = new THREE.Matrix4(), P1 = V(), Q1 = Q(), S1 = V(), h1 = V();
  const low = s => { let y = 1e9; for (const f of s.ft) y = Math.min(y, f.matrixWorld.elements[13]); return y === 1e9 ? 0 : y; };
  function smooth(dt) {
    for (const c of L) {
      const m = c.model; let s = c._sm;
      if (!s || s.m !== m) { const b = []; m.traverse(o => { if (o.isBone) b.push(o); }); s = c._sm = { m, b, hip: b.find(o => /Pelvis$/.test(o.name)) || b[0], ft: b.filter(o => /_(Foot|Toe0)$/.test(o.name)), fy: 0, ffy: 0, q: b.map(() => Q()), p: V(), W: new THREE.Matrix4(), hd: V(), up: V(), rp: V(), ok: 0, k: 0, d: 1, fq: b.map(() => Q()), fp: V(), fW: new THREE.Matrix4() }; }
      if (ctx.camDist(c) > 22) { s.ok = 0; s.k = 0; continue; }
      c.root.updateMatrixWorld(true); const B = c.body, h = headOf(c); if (!h) continue;
      h.getWorldPosition(h1); s.hip.getWorldPosition(P1); up.copy(h1).sub(P1).normalize(); const rp = c.root.position;
      if (s.ok && c._blend) { s.k = 1; s.d = c._blend; for (let i = 0; i < s.b.length; i++) s.fq[i].copy(s.q[i]); s.fp.copy(s.p); s.fW.copy(s.W); s.ffy = s.fy; }   // نقلة طالبة تبقى ناعمة (الشيلة)
      c._blend = 0;
      if (c._hold) s.k = 0;   // متشالة أو شايل: مكانهم مع بعض بالظبط، من غير تنعيم لواحد فيهم لوحده
      if (s.ok && !s.k && !c._hold) {   // نطة: الراس أو ميل الجسم اتغيّروا فجأة وهو مش منقول لمكان بعيد
        const D = h1.distanceTo(s.hd), tilt = up.angleTo(s.up);
        if (D < 2.3 && (tilt > .5 || (D > .3 && Math.abs(h1.y - s.hd.y) > .22) || (s.md !== c.mode && !c._ease && D > (c.mode === 'walk' || s.md === 'walk' ? .45 : .18))) && c.mode !== 'slip' && c.mode !== 'ride' && c.mode !== 'drive') { s.k = 1; s.d = c.path && c.path.length ? .55 : tilt > .9 ? 1 : tilt > .5 ? .5 : .4; for (let i = 0; i < s.b.length; i++) s.fq[i].copy(s.q[i]); s.fp.copy(s.p); s.fW.copy(s.W); s.ffy = s.fy; }
      }
      if (s.k) {
        s.k -= Math.min(dt, .05) / s.d;
        if (s.k <= 0) s.k = 0;
        else {
          const y1 = low(s), u = s.k * s.k * (3 - 2 * s.k), U = c._undo || (c._undo = []);
          for (let i = 0; i < s.b.length; i++) { const b = s.b[i]; U.push(b, b.quaternion.clone()); b.quaternion.slerp(s.fq[i], u); }
          c._undoP = [s.hip, s.hip.position.clone()]; s.hip.position.lerp(s.fp, u);
          // الجسم كله: من مكانه القديم للجديد
          B.updateMatrixWorld(true); B.matrixWorld.decompose(P1, Q1, S1); s.fW.decompose(d, qh, sc); P1.lerp(d, u); Q1.slerp(qh, u);
          M.compose(P1, Q1, S1); I.copy(B.parent.matrixWorld).invert().multiply(M); I.decompose(B.position, B.quaternion, S1); c.root.updateMatrixWorld(true);
          B.position.y += y1 + (s.ffy - y1) * u - low(s); c.root.updateMatrixWorld(true);   // القدم على الأرض طول النقلة
          h.getWorldPosition(h1); s.hip.getWorldPosition(P1); up.copy(h1).sub(P1).normalize();
        }
      }
      for (let i = 0; i < s.b.length; i++) s.q[i].copy(s.b[i].quaternion);
      s.p.copy(s.hip.position); s.W.copy(B.matrixWorld); s.hd.copy(h1); s.up.copy(up); s.fy = low(s); s.md = c.mode; s.ok = 1;
    }
  }
  return { update: (dt, T) => { update(dt, T); smooth(dt); } };
}
