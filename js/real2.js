// 🌿 الجولة التانية من «كل حاجة زي الحقيقة» (طلب محمد):
// الإيد على مفتاح النور، الإيد على أوكرة الباب، بخار الكاتل والشاي ودخان الشواية،
// حبيبك يلف راسه ناحيتك، موبايل في الإيد وانت بتكتب، شمسية في المطر، وستاير بتتقفل بالليل.
// كل ده بيتحسب من حالة كل شخصية ومكانها، فالاتنين بيشوفوا نفس الحاجة من غير ما يتبعت حاجة زيادة.
import * as THREE from 'three';

export function initReal2(ctx) {
  const { world, scene } = ctx;
  const I = id => world.items[id];
  const chars = () => (ctx.chars() || []).filter(c => c && c.root && c.root.visible);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const sm = k => k * k * (3 - 2 * k);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _f = new THREE.Vector3(), _l = new THREE.Vector3(), _n = new THREE.Vector3(), _t = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _up = new THREE.Vector3(0, 1, 0);
  const bone = (c, n) => { if (!c.model) return null; c._rb2 = c._rb2M === c.model ? c._rb2 : (c._rb2M = c.model, {}); return c._rb2[n] !== undefined ? c._rb2[n] : (c._rb2[n] = c.model.getObjectByName(n) || null); };
  const wpos = (c, n, out) => { const b = bone(c, n); return b ? b.getWorldPosition(out) : null; };
  const frame = c => { _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); return wpos(c, 'Bip01_Neck', _n); };
  const front = (out, fw, lf, dn) => out.copy(_n).addScaledVector(_f, fw).addScaledVector(_l, lf).add(_t.set(0, -dn, 0));
  const pole = (side, up = -.5) => new THREE.Vector3().copy(_l).multiplyScalar(side === 'L' ? .7 : -.7).addScaledVector(_f, -.25).add(_t.set(0, up, 0)).normalize();
  const canIK = c => !!(c.armIK && c.model && c.rb);
  // الإيد متمدش أكتر من طول الدراع: لو الهدف بعيد بنقربه للكتف
  const reach = (c, side, tgt, max = .58) => {
    const sh = wpos(c, `Bip01_${side}_UpperArm`, _b); if (!sh) return tgt;
    const d = tgt.distanceTo(sh); if (d > max) tgt.sub(sh).multiplyScalar(max / d).add(sh);
    return tgt;
  };
  const dbgS = { sw: 0, door: 0, look: 0, phone: 0, umb: 0, steam: 0, curtains: 0, curtK: 0 };

  /* ================= الإيد على مفتاح النور ================= */
  const SWITCHES = ['sw_liv', 'sw_kit', 'bswitch', 'sw_bath', 'sw_baby', 'sw_out', 'bedlampL', 'bedlampR', 'candleT', 'candleB'];
  const _q3 = new THREE.Vector3(), sm2 = x => x * x * (3 - 2 * x);
  function switchHands(cs, dt) {
    let n = 0;
    for (const c of cs) {
      if (c.mode !== 'switch' || !canIK(c) || !frame(c)) { c._swk = 0; c._tch = null; continue; }
      let best = null, bd = 1.4;
      if (c._tch) _a.copy(c._tch);
      else {
        for (const id of SWITCHES) { const it = I(id); if (!it || !it.obj) continue; const d = Math.hypot(it.x - c.pos.x, it.z - c.pos.z); if (d < bd) { bd = d; best = it; } }
        if (!best) continue;
        // مفتاح الحيطة على ارتفاع 1.16، وزرار الأباجورة فوق الكومودينو، والشمعة عند الفتيلة
        const cd = best.id && best.id.startsWith('candle');
        _a.set(best.x, cd ? best.obj.position.y + .2 : best.id && best.id.startsWith('bedlamp') ? .72 : 1.16, best.z);
        // نقرب الهدف لناحية الشخصية حبة عشان الإيد تلمس المفتاح مش تدخل في الحيطة
        _t.set(c.pos.x - _a.x, 0, c.pos.z - _a.z); if (_t.lengthSq() > 1e-4) _a.addScaledVector(_t.normalize(), cd ? .1 : .075);
      }
      // الإيد اللي ناحية المفتاح، بتتمد بالراحة والصوابع باصة عليه (نسخة 151)
      const side = _l.dot(_t.set(_a.x - c.pos.x, 0, _a.z - c.pos.z)) > .15 ? 'L' : 'R', sg = side === 'L' ? 1 : -1, hn = wpos(c, `Bip01_${side}_Hand`, _b).clone();
      c._swk = Math.min(1, (c._swk || 0) + (dt || .016) * 4.5); const k = sm2(c._swk), sh = wpos(c, `Bip01_${side}_UpperArm`, _q3);
      const far = sh.distanceTo(_a) - .64; if (far > 0 && c.lean) { c.lean('Bip01_Spine1', _t.set(_a.x - sh.x, 0, _a.z - sh.z).normalize(), Math.min(.45, far * 1.2) * k); c.root.updateMatrixWorld(true); }
      const F = new THREE.Vector3().subVectors(_a, wpos(c, `Bip01_${side}_UpperArm`, _q3)).normalize(), T = hn.lerp(reach(c, side, _a.clone(), .74), k);
      if (!(c.grab && c.grab(side, T, F, new THREE.Vector3(0, -1, 0).addScaledVector(_l, -sg * .4), pole(side, -.6), .35))) c.armIK(side, reach(c, side, T), pole(side, -.2));
      n++;
    }
    dbgS.sw = n;
  }

  /* ================= الإيد على أوكرة الباب وهو بيتفتح ================= */
  const doorPrev = {};
  function doorHands(cs) {
    const D = ctx.doors && ctx.doors() && ctx.doors().dbg().D; if (!D) return;
    let n = 0;
    for (const id in D) {
      const d = D[id], a = d.a || 0, was = doorPrev[id] ?? a; doorPrev[id] = a;
      const moving = Math.abs(a - was) > 1e-4;
      if (moving) dbgS.doorInfo = id + ':' + a.toFixed(2);
      const soon = a <= .01 && cs.some(c => c._dsp === d.id);   // الإيد بتتمد للأُكرة قبل ما الباب يتحرك (نسخة 152)
      if (!d.pivot || !((a > .01 || soon) && a < .9) || (!moving && !d._grab && !soon)) { d._grab = null; continue; }
      // مين اللي بيفتح؟ أقرب واحد ماشي ناحية الباب
      let who = null, wd = 1.5;
      for (const c of cs) { if (!canIK(c) || c._lft) continue; const dd = Math.hypot(c.pos.x - d.cx, c.pos.z - d.z); if (dd < wd && (c.mode === 'walk' || c.mode === 'idle')) { wd = dd; who = c; } }
      if (!who || !frame(who)) { d._grab = null; continue; }
      d._grab = who;
      const s = who.pos.z > d.z ? 1 : -1, pw = d.w - .06;
      d.pivot.updateMatrixWorld(true);
      d.pivot.localToWorld(_a.set(pw - .1, d.front ? 1.0 : 1.0, s * (d.front ? .08 : .06)));
      // الإيد اللي ناحية الأوكرة
      const side = _l.dot(_t.set(_a.x - who.pos.x, 0, _a.z - who.pos.z)) > 0 ? 'L' : 'R';
      const tgt = reach(who, side, _a.clone(), .62);
      // الباب بيبدأ يتفتح وانت لسه جاي، فالإيد بتتمد ناحية الأوكرة وتزقه (ولو وصلتلها بتمسكها بالظبط)
      dbgS.doorGap = +tgt.distanceTo(_a).toFixed(2);
      const ahead = _f.dot(_t.set(_a.x - who.pos.x, 0, _a.z - who.pos.z).normalize());
      if (Math.hypot(_a.x - who.pos.x, _a.z - who.pos.z) < 1.4 && ahead > .2) { const o = who._dgo === d ? who._dgk : 0; who._dgo = d; who._dgk = Math.min(1, (o || 0) + .12); const T = wpos(who, `Bip01_${side}_Hand`, new THREE.Vector3()).lerp(tgt, sm2(who._dgk)); if (!(who.grab && who.grab(side, T, _f.clone().addScaledVector(_l, side === 'L' ? -.5 : .5), new THREE.Vector3(0, -1, 0).addScaledVector(_f, .3), pole(side, -.6), .7))) who.armIK(side, T, pole(side, -.3)); n++; }
    }
    dbgS.door = n;
  }

  /* ================= بخار ودخان ================= */
  const puffTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t;
  })();
  const puffs = Array.from({ length: ctx.mobile ? 18 : 30 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0, fog: false }));
    s.visible = false; scene.add(s); return { s, life: 0, max: 1, vx: 0, vz: 0, vy: .3, sz: .1, grow: .2, op: .4 };
  });
  const emit = (p, kind) => {
    const q = puffs.find(x => x.life <= 0); if (!q) return;
    const smoke = kind === 'smoke';
    q.life = q.max = smoke ? 2.4 : kind === 'cup' ? 1.3 : 1.7;
    q.s.position.set(p.x + (Math.random() - .5) * .03, p.y, p.z + (Math.random() - .5) * .03);
    q.vx = (Math.random() - .5) * (smoke ? .12 : .05); q.vz = (Math.random() - .5) * (smoke ? .12 : .05); q.vy = smoke ? .45 : kind === 'cup' ? .16 : .3;
    q.sz = smoke ? .16 : kind === 'cup' ? .04 : .07; q.grow = smoke ? .5 : kind === 'cup' ? .1 : .22; q.op = smoke ? .45 : kind === 'cup' ? .32 : .42;
    q.s.material.color.set(smoke ? '#8c8c8c' : '#ffffff');
    q.s.visible = true;
  };
  const acc = {};
  const tick = (key, dt, rate, p, kind) => { acc[key] = (acc[key] || 0) + dt * rate; while (acc[key] > 1) { acc[key]--; emit(p, kind); } };
  let kettle = null;
  function steam(dt, t, cs) {
    let n = 0;
    // الكاتل/البراد على البوتجاز وهو بيغلي
    if (kettle === null) { const st = I('stove') && I('stove').obj; kettle = (st && st.getObjectByName('kettle')) || false; if (!kettle && st) kettle = null; }
    if (kettle && kettle.visible) { kettle.localToWorld(_a.set(.13, .14, 0)); tick('kettle', dt, 5, _a, 'kettle'); n++; }
    // كوباية شاي أو قهوة في الإيد
    for (const c of cs) {
      const cup = ctx.cupOf && ctx.cupOf(c);
      if (cup && cup.visible !== false) { cup.getWorldPosition(_a); _a.y += .07; tick('cup' + (c.uid || c.name || cs.indexOf(c)), dt, 2.5, _a, 'cup'); n++; }
    }
    // الشواية: دخان طالع وهي شغالة
    const bbq = I('bbq');
    if (bbq && bbq.obj && bbq.obj.visible !== false && !bbq.obj.userData.busy && cs.some(c => c.mode === 'bbq' && Math.hypot(c.pos.x - bbq.x, c.pos.z - bbq.z) < 1.6)) {
      bbq.obj.localToWorld(_a.set((Math.random() - .5) * .5, 1.05, 0)); tick('bbq', dt, 7, _a, 'smoke'); n++;
    }
    for (const p of puffs) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) { p.s.visible = false; p.s.material.opacity = 0; continue; }
      const k = 1 - p.life / p.max;
      p.s.position.x += p.vx * dt; p.s.position.z += p.vz * dt; p.s.position.y += p.vy * dt;
      const s = p.sz + k * p.grow; p.s.scale.set(s, s, s);
      p.s.material.opacity = p.op * Math.min(1, k * 5) * (1 - k);
    }
    dbgS.steam = n;
  }

  /* ================= الراس بتلف ناحية حبيبك ================= */
  const LOOK_OK = new Set(['idle', 'sit', 'dine', 'watch', 'switch', 'eat', 'drink']);
  function headLook(dt, cs) {
    let n = 0;
    const now = performance.now();
    for (const c of cs) {
      const h = bone(c, 'Bip01_Head');
      if (!h || !c.rb) continue;
      // لو الميكسر مكتبش على الراس الفريم ده نشيل اللفة القديمة الأول عشان متتراكمش
      if (c._hlQ && h.quaternion.angleTo(c._hlQ) < 1e-5 && c._hlR) h.quaternion.premultiply(_q2.copy(c._hlR).invert());
      let want = 0;
      if (LOOK_OK.has(c.mode)) {
        let best = null, bs = 0;
        for (const o of cs) {
          if (o === c || !o.rb || o.baby) continue;
          const dx = o.pos.x - c.pos.x, dz = o.pos.z - c.pos.z, d = Math.hypot(dx, dz);
          const talking = o._talkT && now - o._talkT < 5000;
          if (d > (talking ? 7 : 2.4) || d < .25) continue;
          const rel = wrap(Math.atan2(dx, dz) - c.yaw);
          if (Math.abs(rel) > (talking ? 2.2 : 1.7)) continue;
          const score = (talking ? 3 : 1) / (d + .5);
          if (score > bs) { bs = score; best = rel; }
        }
        if (best !== null) want = c._dlAway ? (best > 0 ? -.75 : .75) : Math.max(-1, Math.min(1, best));   // _dlAway: زعلان وبيبص الناحية التانية (mood.js)
      }
      c._hl = (c._hl || 0) + (want - (c._hl || 0)) * Math.min(1, dt * 4);
      if (Math.abs(c._hl) < .005) { c._hlQ = null; c._hlR = null; continue; }
      // نلف الراس حوالين الخط الرأسي في الدنيا
      h.parent.updateMatrixWorld(true);
      h.parent.getWorldQuaternion(_q).invert();
      _t.copy(_up).applyQuaternion(_q).normalize();
      const R = (c._hlR || (c._hlR = new THREE.Quaternion())).setFromAxisAngle(_t, c._hl);
      h.quaternion.premultiply(R);
      (c._hlQ || (c._hlQ = new THREE.Quaternion())).copy(h.quaternion);
      if (Math.abs(want) > .01) n++;
    }
    dbgS.look = n;
  }

  /* ================= موبايل في الإيد وانت بتكتب ================= */
  const phones = new Map();
  const phoneObj = () => {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(.072, .145, .009), M('#1d1f24', { roughness: .3, metalness: .4 })); g.add(b);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(.064, .132), new THREE.MeshBasicMaterial({ color: '#9fd3ff' })); s.position.z = .0051; g.add(s);
    return g;
  };
  const PHONE_OK = new Set(['idle', 'sit', 'dine', 'watch']);
  function phoneHands(t, cs) {
    const live = new Set();
    for (const c of cs) {
      if (!c.typing || !PHONE_OK.has(c.mode) || c.carry || c.holdBoth || !canIK(c) || !frame(c)) continue;
      live.add(c);
      let p = phones.get(c); if (!p) { p = phoneObj(); scene.add(p); phones.set(c, p); }
      // الموبايل قدام الصدر والشاشة باصة لفوق ناحية الوش
      front(_a, .27, 0, .34);
      p.position.copy(_a).addScaledVector(_f, .075).addScaledVector(_up, .075);
      p.quaternion.setFromEuler(new THREE.Euler(-1.0, c.yaw, 0, 'YXZ'));
      // الإيدين ماسكينه من الجنبين، والإبهام اليمين بيكتب
      const tap = Math.max(0, Math.sin(t * 14)) * .012;
      c.armIK('L', _b.copy(_a).addScaledVector(_l, .045).add(_t.set(0, -.02, 0)), pole('L', -.6));
      c.armIK('R', _b.copy(_a).addScaledVector(_l, -.045).add(_t.set(0, -.02 + tap, 0)), pole('R', -.6));
      if (c.handTo) for (const [s, sg] of [['L', 1], ['R', -1]]) { c.handTo(s, _b.copy(_f).multiplyScalar(.8).addScaledVector(_l, -sg * .35).addScaledVector(_up, .55), _a.copy(_l).multiplyScalar(-sg * .8).addScaledVector(_f, -.2).addScaledVector(_up, .6)); c.grip(s, .55, s === 'R' ? .2 + tap * 30 : .3); }
    }
    for (const [c, p] of phones) if (!live.has(c)) { scene.remove(p); phones.delete(c); }
    dbgS.phone = live.size;
  }

  /* ================= شمسية في المطر ================= */
  const umbs = new Map();
  const umbObj = i => {
    const g = new THREE.Group(), col = ['#c0392b', '#2e6fb5', '#7d3c98'][i % 3];
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 1.0, 6), M('#333', { metalness: .6 })); shaft.position.y = .5; g.add(shaft);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(.03, .008, 6, 10, Math.PI), M('#5b3320')); hook.rotation.z = Math.PI; hook.position.set(.03, -.01, 0); g.add(hook);
    const can = new THREE.Mesh(new THREE.ConeGeometry(.62, .26, 8, 1, true), M(col, { side: THREE.DoubleSide, roughness: .5 })); can.position.y = 1.0; g.add(can);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(.015, 6, 4), M('#333')); tip.position.y = 1.14; g.add(tip);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  };
  const UMB_OK = new Set(['idle', 'walk', 'wave', 'laugh', 'slow', 'dlsorry', 'dlrose']);
  let umbN = 0;   // لون الشمسية ثابت لكل واحد، وبتتفتح وتتقفل مش بتظهر فجأة (نسخة 189)
  function umbrellas(cs, udt = .016) {
    const live = new Set();
    const rain = ctx.raining && ctx.raining();
    for (const c of cs) {
      c._umb = false;
      if (!rain || !UMB_OK.has(c.mode) || c.carry || (ctx.inside && ctx.inside(c.pos.x, c.pos.z)) || c.baby || !canIK(c) || !frame(c)) continue;
      const hh = performance.now() - (c._uhT || 0) < 200 ? c._uh : null; if (hh === '' || c._fxd && hh === null || c._care) continue;   // إيديه مشغولة معاها (حضن، زغزغة، بيأكّلها…): يقفلها، وماسكين إيد بعض: في الإيد الفاضية
      live.add(c); c._umb = true;
      const uL = hh ? hh === 'L' : c._umbL, S = uL ? 'L' : 'R', sg = uL ? 1 : -1;   // معاه وردة أو بيعتذر؟ الشمسية في الشمال
      let u = umbs.get(c); if (!u) { u = umbObj(c._umbC ?? (c._umbC = umbN++)); u.userData.k = 0; scene.add(u); umbs.set(c, u); }
      u.userData.k = Math.min(1, u.userData.k + udt * 3.2); { const k = u.userData.k, o = k * (2 - k), can = u.children[2]; can.scale.set(.09 + .91 * o, 1.9 - .9 * o, .09 + .91 * o); can.position.y = 1 - .12 * (1 - o); }
      // الإيد اليمين قدام الصدر ماسكة العصاية، والشمسية فوق الراس بالظبط
      front(_a, .2, sg * .16, .3);
      c.armIK(S, _a, pole(S, -.7));
      if (c.handTo) { c.handTo(S, _b.copy(_f).addScaledVector(_l, -sg * .5), _t.copy(_l).multiplyScalar(-sg).addScaledVector(_f, -.5)); c.grip(S, 1); }
      if (!(c.palm && c.palm(S, _b))) wpos(c, 'Bip01_' + S + '_Hand', _b);
      u.position.copy(_b); u.position.y -= .06;
      // ميلة خفيفة لقدام ناحية الراس
      let near = 0; for (const [o, w] of umbs) if (o !== c && w !== u && o._umbC < c._umbC && Math.hypot(o.pos.x - c.pos.x, o.pos.z - c.pos.z) < 1.25) near = 1;   // جنب شمسية تانية: واحدة بتعلى فوق التانية مش جواها
      const up = u.userData.up = (u.userData.up || 0) + (near - (u.userData.up || 0)) * Math.min(1, udt * 4); u.scale.y = 1 + up * .26;
      u.quaternion.setFromEuler(new THREE.Euler(-.12, c.yaw, sg * .16, 'YXZ'));
    }
    for (const [c, u] of umbs) if (!live.has(c)) { scene.remove(u); umbs.delete(c); }
    dbgS.umb = live.size;
  }

  /* ================= ستاير بتتقفل بالليل وتتفتح الصبح ================= */
  const curtains = [];
  const cloth = (w, h, col) => {
    const geo = new THREE.PlaneGeometry(w, h, 12, 1), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) / w + .5) * Math.PI * 6) * .018);
    geo.computeVertexNormals();
    geo.translate(w / 2, -h / 2, 0); // الطرف من عند الشمال وفوق
    return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: .95, side: THREE.DoubleSide }));
  };
  function buildCurtains() {
    const cols = ['#e9dcc6', '#d8c7e6', '#cfe0d4'];
    (world.windows || []).forEach((glass, i) => {
      const g = glass && glass.parent; if (!g || g.userData.curt) return;
      const gp = glass.geometry.parameters || {}; const w = (gp.width || 1.1) + .1, h = (gp.height || 1) + .12;
      g.updateMatrixWorld(true);
      // ناحية جوه البيت
      const pa = g.localToWorld(new THREE.Vector3(0, 0, .3)), pb = g.localToWorld(new THREE.Vector3(0, 0, -.3));
      const s = Math.hypot(pa.x, pa.z) < Math.hypot(pb.x, pb.z) ? 1 : -1;
      const top = h - .02, z = s * .15, half = w / 2 + .08, col = cols[i % cols.length];
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, w + .3, 8), M('#8a6a4a', { metalness: .3 })); rod.rotation.z = Math.PI / 2; rod.position.set(0, top + .05, z); g.add(rod);
      const L = cloth(half, h + .1, col), R = cloth(half, h + .1, col);
      L.position.set(-w / 2 - .15, top + .04, z); R.position.set(w / 2 + .15, top + .04, z); R.rotation.y = Math.PI; // R متقلوبة فبتتمد ناحية النص
      R.position.z = z; g.add(L, R);
      g.userData.curt = { L, R, k: 0 };
      curtains.push(g);
    });
  }
  function animCurtains(dt) {
    if (!curtains.length) { try { buildCurtains(); } catch (e) { console.warn('curtains', e); } }
    const night = !!(ctx.night && ctx.night());
    let sum = 0;
    for (const g of curtains) {
      const c = g.userData.curt, thief = g.userData.item === 'thwin';
      const want = night && !thief ? 1 : 0;
      c.k += Math.sign(want - c.k) * Math.min(Math.abs(want - c.k), dt * .6);
      // مفتوحة: متلمّة على الجنب (ربع العرض). مقفولة: كل واحدة بتغطي نص الشباك
      const sx = .22 + .78 * sm(c.k);
      c.L.scale.x = sx; c.R.scale.x = sx;
      sum += c.k;
    }
    dbgS.curtains = curtains.length; dbgS.curtK = curtains.length ? +(sum / curtains.length).toFixed(2) : 0;
  }

  function update(dt, t) {
    const cs = chars();
    try { switchHands(cs, dt); } catch (e) { console.warn('real2 sw', e); }
    try { doorHands(cs); } catch (e) { console.warn('real2 door', e); }
    try { phoneHands(t, cs); } catch (e) { console.warn('real2 phone', e); }
    try { umbrellas(cs, dt); } catch (e) { console.warn('real2 umb', e); }
    try { headLook(dt, cs); } catch (e) { console.warn('real2 look', e); }
    try { steam(dt, t, cs); } catch (e) { console.warn('real2 steam', e); }
    try { animCurtains(dt); } catch (e) { console.warn('real2 curt', e); }
  }
  const dbg = () => ({ ...dbgS, puffs: puffs.filter(p => p.life > 0).length });
  const away = () => { for (const [c, u] of umbs) { scene.remove(u); umbs.delete(c); c._umb = false; } };   // خرجوا: الشمسية متفضلش واقفة لوحدها في المكان التاني (نسخة 235)
  return { update, dbg, away };
}
