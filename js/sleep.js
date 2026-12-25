// 😴 النوم على السرير بجد: نومة على الجنب والركب متنية، دراع تحت المخدة والتاني قدام، وبيتقلب كل شوية.
// اللحاف بيتشد لحد الصدر وبيبان شكل الجسم تحته، الجزمة بتتقلع جنب السرير، والبيجامة بتتلبس ورا البرافان
// وبترجع الهدوم لما تصحى. ولو انتو الاتنين نايمين بتناموا في حضن بعض. كل ده متزامن أونلاين.
import * as THREE from 'three';

const MAT = .54;          // سطح المرتبة (من غير البطانية)
const BLANKET = .6;       // سطح البطانية اللي على السرير
const TURN = 55;          // بيتقلب كل قد إيه (ثانية)
const HUG_GAP = .32;      // المسافة بين وسطكم في الحضن (ضهرها لصدره) عشان الأجسام متدخلش في بعض

export function initSleep(ctx) {
  const { scene, world, net } = ctx;
  // ctx.bed: سرير فردي في بيت الصحاب (نسخة 178)، كل سرير بيشيل واحد بس ومن غير حضن
  const ONE = !!ctx.bed, bed = ctx.bed || world.items.bed; if (!bed) return null;
  const B0 = bed.obj, me = () => ctx.me(), now = () => net.now();
  const V = () => new THREE.Vector3();
  const _a = V(), _b = V(), _c = V(), _l = V(), UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0);
  const bone = (c, n) => c.model && (c._cb || (c._cb = {}))[n] !== undefined ? c._cb[n] : c.model ? (c._cb[n] = c.model.getObjectByName(n) || null) : null;
  const wp = (c, n, out) => { const b = bone(c, n); return b ? b.getWorldPosition(out) : null; };
  const pron = g => g === 'f' ? 'ها' : 'ه';
  const st = new Map();     // c -> {phi, side}
  let pending = 0, flow = 0; const LX = ONE ? .33 : .76;
  /* =================== 🤗 الحضن في السرير (نسخة 103) =================== */
  // زرار «حضن» لما تكونوا انتو الاتنين على السرير ← طلب يوصل لحبيبك ← لو وافق تناموا في حضن بعض لحد ما حد يقوم
  let hug = null, hugNow = null, hugLostT = 0, askShown = '';
  if (!ONE) net.on('bedhug', v => {
    const was = hug; hug = v || null;
    if (was && was.st === 'ask' && was.by === net.uid && !hug) ctx.toast('مش دلوقتي 😴', 2000);
    if (hug && hug.st === 'on' && (!was || was.st !== 'on')) ctx.sfx('blanket', { at: { x: bed.x, z: bed.z } });
  });
  const hugBtn = document.createElement('button'); hugBtn.className = 'standbtn hugbtn hide'; hugBtn.textContent = '🤗 حضن';
  const hugAsk = document.createElement('div'); hugAsk.className = 'hugask hide';
  hugAsk.innerHTML = '<b></b><div><button class="btn primary" data-a="yes">🤗 تعالى</button><button class="btn" data-a="no">مش دلوقتي</button></div>';
  if (!ONE) { document.body.appendChild(hugBtn); document.body.appendChild(hugAsk); }
  const partnerOnBed = list => { const p = ctx.partnerHere(); if (!p || !p.data?.on) return null; const e = list.find(x => x.c === p.char && x.sleep); return e ? p : null; };
  hugBtn.onclick = () => {
    const p = ctx.partnerHere(); if (!p) return;
    ctx.sfx('pop');
    net.set('bedhug', { by: net.uid, to: p.uid, st: 'ask', t: now(), name: ctx.myName(), g: ctx.myG() });
    ctx.toast(`بعتنا طلب حضن لـ${p.data.name || 'حبيبك'} 💞`, 2200);
  };
  hugAsk.onclick = e => {
    const a = e.target.closest('button')?.dataset.a; if (!a || !hug) return;
    ctx.sfx('click');
    if (a === 'yes') net.update('bedhug', { st: 'on' }); else net.set('bedhug', null);
    hugAsk.classList.add('hide');
  };
  function hugUpdate(list, dt) {
    const mine = list.find(x => x.c === me() && x.sleep), p = partnerOnBed(list);
    const both = !!(mine && p);
    const fresh = hug && hug.st === 'ask' && Math.abs(now() - hug.t) < 30000;
    hugBtn.classList.toggle('hide', !(both && (!hug || (hug.st === 'ask' && !fresh)) && document.getElementById('chat')?.classList.contains('hide')));
    const askMe = both && fresh && hug.to === net.uid;
    if (askMe && askShown !== hug.t) { askShown = hug.t; hugAsk.querySelector('b').textContent = `${hug.name || 'حبيبك'} ${hug.g === 'f' ? 'عايزة' : 'عايز'} ${hug.g === 'f' ? 'تنام' : 'ينام'} في حضنك 🤗`; ctx.sfx('pop'); }
    hugAsk.classList.toggle('hide', !askMe);
    hugNow = null;
    if (hug && hug.st === 'on') {
      if (both) {
        hugLostT = 0;
        const a = me(), b = p.char, ag = ctx.myG(), bg = p.data.g;
        // الولد ورا البنت، ولو الاتنين زي بعض اللي طلب الحضن هو اللي ورا
        const big = ag !== bg ? (ag === 'm' ? a : b) : (hug.by === net.uid ? a : b), lit = big === a ? b : a;
        const le = list.find(x => x.c === lit);
        hugNow = { big, little: lit, lSide: le ? le.side : 1 };
      } else if ((hugLostT += dt) > 1.5) { hugLostT = 0; net.set('bedhug', null); }   // حد قام: كل واحد يرجع لناحيته
    }
  }

  /* =================== مين على السرير =================== */
  const local = (p, out) => B0.worldToLocal(out.copy(p));
  function sleepers() {
    const r = [];
    for (const c of ctx.allChars()) {
      if (!c.root.visible || !c.rb || !c.model || !['sleep', 'lie'].includes(c.mode)) { if (c._bedPose && (!ONE || c._bedOn === B0)) { c._bedPose = false; c._duvet = false; } continue; }
      local(c.root.position, _l);
      if (Math.abs(_l.x) > (ONE ? .6 : 1) || Math.abs(_l.z) > 1.2 || _l.y < .3) { if (c._bedPose && (!ONE || c._bedOn === B0)) { c._bedPose = false; c._duvet = false; } continue; }
      if (ONE) c._bedOn = B0;
      r.push({ c, side: ONE || _l.x >= 0 ? 1 : -1, sleep: c.mode === 'sleep' });
    }
    // لو حد نايم تحت اللحاف، اللي مريّح جنبه بيدخل تحت اللحاف معاه برضه (مش فوقه بالكوتشي) — نسخة 102
    if (r.some(e => e.sleep)) r.forEach(e => (e.sleep = true));
    return r;
  }

  /* =================== النومة =================== */
  // اتجاهات جسم الشخصية وهي نايمة (في العالم)
  const frame = c => {
    const s = st.get(c), y = c.root.rotation.y;
    const up = V().set(0, Math.sin(s.tilt), -Math.cos(s.tilt)).applyAxisAngle(UP, y);              // ناحية الراس
    const fwd = V().set(Math.sin(s.phi), Math.cos(s.phi), 0).applyAxisAngle(UP, y).normalize();     // ناحية الوش
    return { up, fwd, down: up.clone().negate() };
  };
  function pose(e, all, t, dt) {
    const c = e.c, Bd = c.body;
    let s = st.get(c); if (!s) st.set(c, s = { phi: 0, tilt: .06, cud: 0 });
    c._bedPose = true; c._duvet = e.sleep;
    // على الجنب ناحية التاني، وكل شوية بيتقلب للناحية التانية (بيعدّي على ضهره)
    const mate = all.find(o => o !== e && o.sleep);
    let face = -e.side, cuddle = false, little = false;
    const H = hugNow;   // {big, little} لو في حضن متفق عليه
    let shiftX = 0;
    if (H && (c === H.big || c === H.little)) {
      // الحضن (نسخة 103): هي على جنبها ووشها لبرّه، وهو وراها بنفس الاتجاه بمسافة محسوبة، كل جسم في مكانه
      const ls = H.lSide;
      cuddle = true; little = c === H.little;
      face = ls;
      shiftX = little ? -ls * .05 : ls * (.42 - .05 - HUG_GAP + .42);
    } else if (e.sleep && mate) {
      // انتو الاتنين نايمين: كل واحد على ناحيته من السرير ووشكم لبعض، من غير ما الأجسام تدخل في بعض (نسخة 101)
      face = -e.side;
    } else if (e.sleep) {
      const k = Math.floor((now() / 1000 + (ONE ? ctx.slot * 13 : e.side > 0 ? 23 : 0)) / TURN) % 3;
      face = k === 1 ? e.side : -e.side;
      if (k === 2) face = 0;   // شوية على ضهره
    } else face = 0;
    const target = face * 1.38;
    const d = target - s.phi, sp = 1.8 * dt;
    s.phi += Math.abs(d) < sp ? d : Math.sign(d) * sp;
    s.cud += ((cuddle ? 1 : 0) - s.cud) * Math.min(1, dt * 2);
    s.tilt = e.sleep ? (Math.abs(s.phi) > .7 ? .06 : .085) : .09;
    Bd.rotation.order = 'XYZ';
    Bd.rotation.set(-Math.PI / 2 + s.tilt, s.phi, 0);
    // كل واحد على ناحيته (وفي الحضن بيتحرك بالراحة لمكانه المحسوب)
    // نايم لوحده ووشه لبرّه: جسمه يدخل ناحية النص شوية عشان رجله متطلعش من السرير (نسخة 167)
    const out = !ONE && e.sleep && !cuddle && !mate && face === e.side ? -e.side * .3 : 0; s.sx = (s.sx || 0) + (out - (s.sx || 0)) * Math.min(1, dt * 2);
    Bd.position.set(shiftX * s.cud + s.sx, 0, .3);
    c.root.updateMatrixWorld(true);
    // الجسم على المرتبة بالظبط
    const pel = wp(c, 'Bip01_Pelvis', _a) || wp(c, 'Bip01_Spine', _a); if (!pel) return;
    const sideK = Math.abs(Math.sin(s.phi));
    const top = B0.localToWorld(_b.set(0, e.sleep ? MAT : BLANKET, 0)).y;
    Bd.position.y = top + (c.g === 'f' ? .1 : .11) + sideK * (c.g === 'f' ? .05 : .06) - pel.y;
    c.root.updateMatrixWorld(true);
    // الرجلين: متنية على الجنب، ومفرودة على الضهر
    const F = frame(c);
    const thL = wp(c, 'Bip01_L_Thigh', V()), thR = wp(c, 'Bip01_R_Thigh', V());
    if (thL && thR) {
      const topLeg = thL.y > thR.y ? 'L' : 'R';
      for (const [sd, H] of [['L', thL], ['R', thR]]) {
        const isTop = sd === topLeg && sideK > .5;
        // لو انتو الاتنين نايمين ووشكم لبعض: الرجلين شبه مفرودة على ناحيتك عشان الركب متخبطش في بعض في النص
        const pair = !!(mate && e.sleep);
        const a = sideK > .5 ? (pair ? (isTop ? .74 : .78) : isTop ? .5 : .6) : .8, b = sideK > .5 ? (pair ? (isTop ? .05 : 0) : isTop ? .44 : .24) : .08;
        const T = H.clone().addScaledVector(F.down, a).addScaledVector(F.fwd, b * sideK + (pair ? .02 : .06));
        if (isTop) T.addScaledVector(DOWN, .1);
        if (e.sleep) { const q = local(T, V()), x = Math.max(-LX, Math.min(LX, q.x)), z = Math.min(.74, q.z); if (x !== q.x || z !== q.z) B0.localToWorld(T.set(x, q.y, z)); }   // الرجل جوه السرير
        c.legIK(sd, T, F.fwd);
      }
    }
    // الدراعات
    const head = wp(c, 'Bip01_Head', V()), chest = wp(c, 'Bip01_Spine2', V()), uL = wp(c, 'Bip01_L_UpperArm', V()), uR = wp(c, 'Bip01_R_UpperArm', V());
    if (!head || !chest || !uL || !uR) return;
    if (sideK > .5) {
      const low = uL.y < uR.y ? 'L' : 'R', hi = low === 'L' ? 'R' : 'L';
      // الدراع اللي تحت: تحت المخدة جنب الراس
      c.armIK(low, head.clone().addScaledVector(F.up, -.02).addScaledVector(F.fwd, .17).addScaledVector(DOWN, .1), F.up.clone().multiplyScalar(.3).add(F.fwd).normalize());
      // اللي فوق: قدامه على المرتبة، أو على وسط حبيبه لو في حضنه
      const ls = cuddle && !little && H ? H.little : null, lw = ls && wp(ls, 'Bip01_Spine1', V());
      c._armOver = ls && s.cud > .6 ? hi : null;
      if (lw && s.cud > .6) {
        // الإيد على وسطها من فوق اللحاف
        const lf = frame(ls); lw.addScaledVector(lf.fwd, .04);
        const yTop = duvetTop(lw); if (yTop != null) lw.y = Math.max(lw.y + .12, yTop + .04); else lw.y += .2;
        if (c.grab) { lw.y -= .015; c.grab(hi, lw, F.fwd.clone().addScaledVector(F.down, .25).addScaledVector(DOWN, .25), DOWN, F.down.clone().addScaledVector(UP, .6).normalize(), .15); } else c.armIK(hi, lw, F.down.clone().addScaledVector(UP, .6).normalize());
      } else c.armIK(hi, chest.clone().addScaledVector(F.fwd, .2).addScaledVector(F.down, .14).addScaledVector(DOWN, .1), F.down.clone().addScaledVector(F.fwd, .3).normalize());
    } else {
      c._armOver = null;
      // على الضهر: الإيدين على البطن
      const pel2 = wp(c, 'Bip01_Spine', V()), lft = V().subVectors(uL, uR).normalize();
      for (const [sd, sg] of [['L', 1], ['R', -1]]) c.armIK(sd, pel2.clone().addScaledVector(F.up, sg > 0 ? .14 : .08).addScaledVector(F.fwd, .15).addScaledVector(lft, sg * .11), lft.clone().multiplyScalar(sg).addScaledVector(F.fwd, e.sleep ? -.1 : .25).normalize());
      // الكف مفرود على البطن والصوابع مرتاحة
      if (c.handTo) for (const [sd, sg] of [['L', 1], ['R', -1]]) { c.handTo(sd, lft.clone().multiplyScalar(-sg).addScaledVector(F.down, .35), F.fwd.clone().negate()); c.grip(sd, .15); }
    }
  }

  /* =================== اللحاف =================== */
  const quilt = (() => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const x = cv.getContext('2d');
    x.fillStyle = ctx.color || '#c95b6b'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
    x.strokeStyle = 'rgba(90,20,35,.35)'; x.lineWidth = 2;
    for (let i = -256; i < 512; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.stroke(); x.beginPath(); x.moveTo(i + 256, 0); x.lineTo(i, 256); x.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ONE ? 1.6 : 3, 3); return t;
  })();
  const NX = ONE ? 20 : 32, NZ = 44, W = ONE ? 1.0 : 1.94, EDGE = ONE ? .44 : .9;
  const dGeo = new THREE.PlaneGeometry(1, 1, NX, NZ); dGeo.rotateX(-Math.PI / 2);
  const duvet = new THREE.Mesh(dGeo, new THREE.MeshStandardMaterial({ map: quilt, roughness: .92, side: THREE.DoubleSide }));
  duvet.castShadow = true; duvet.receiveShadow = true; duvet.visible = false; B0.add(duvet);
  // الملاية البيضا اللي متطبقة فوق اللحاف عند الصدر
  // الملاية البيضا المطبقة على حرف اللحاف: شريط ماشي على اللحاف نفسه (مش عمود طاير فوق الرقبة)
  const fGeo = new THREE.PlaneGeometry(1, 1, NX, 2); fGeo.rotateX(-Math.PI / 2);
  const fold = new THREE.Mesh(fGeo, new THREE.MeshStandardMaterial({ color: '#f6f1ea', roughness: .9, side: THREE.DoubleSide }));
  fold.castShadow = true; fold.receiveShadow = true; fold.visible = false; B0.add(fold);
  const fPos = fGeo.attributes.position, fBase = Float32Array.from(fPos.array);
  const blanketParts = [];
  B0.children.forEach(m => { if (m.isMesh && m !== duvet && (m === B0.userData.blanket || (Math.abs(m.position.z + .28) < .02 && m.position.y > .5))) blanketParts.push(m); });
  const pos = dGeo.attributes.position, base = Float32Array.from(pos.array);
  let duT = 0, zTop = -.4, lastH = null;
  // ارتفاع اللحاف عند نقطة في العالم (عشان الإيد تتحط فوقه)
  const duvetTop = p => { if (!lastH || !duvet.visible) return null; const q = local(p, V()); if (q.z < zTop) return null; return B0.localToWorld(V().set(q.x, lastH(q.x, q.z), q.z)).y; };
  function capsuleTop(x, z, segs) {
    let h = 0;
    for (const [a, b, ra, rb] of segs) {
      const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1e-6;
      const k = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / L2));
      const px = a.x + dx * k, pz = a.z + dz * k, d = Math.hypot(x - px, z - pz);
      const r = ra + (rb - ra) * k, y = a.y + (b.y - a.y) * k;
      const R = r + .16;
      if (d > R) continue;
      const q = d < r ? Math.sqrt(1 - (d / r) ** 2) : 0;
      const top = d < r ? y + r * q + .045 : y + .045;
      const fall = d < r ? 1 : 1 - (d - r) / .16;
      h = Math.max(h, MAT + .04 + (top - MAT - .04) * (d < r ? 1 : fall * fall * (3 - 2 * fall)) * 1);
    }
    return h;
  }
  function updateDuvet(list, dt) {
    const sl = list.filter(e => e.sleep);
    const on = sl.length > 0 && ctx.place() === 'home';
    duvet.visible = fold.visible = on; blanketParts.forEach(m => (m.visible = !on));
    if (!on || (duT -= dt) > 0) return; duT = .12;
    // جسم كل واحد: صدر ← وسط ← ركب ← رجلين (بإحداثيات السرير)
    const segs = [];
    let zt = 1;
    for (const { c } of sl) {
      const P = n => { const p = wp(c, n, V()); return p ? local(p, p) : null; };
      const ch = P('Bip01_Spine2'), pe = P('Bip01_Pelvis') || P('Bip01_Spine'), kl = P('Bip01_L_Calf'), kr = P('Bip01_R_Calf'), fl = P('Bip01_L_Foot'), fr = P('Bip01_R_Foot'), nk = P('Bip01_Neck');
      if (!ch || !pe || !kl || !kr || !fl || !fr) continue;
      // الرجل لحد طرف الصباع (مش لحد الكعب بس) عشان الرجلين متطلعش من اللحاف
      const toe = (k, f, n) => { const t = P(n); return t ? t.addScaledVector(V().subVectors(t, f).normalize(), .05) : f.clone().addScaledVector(V().subVectors(f, k).normalize(), .14); };
      const tl = toe(kl, fl, 'Bip01_L_Toe0'), tr = toe(kr, fr, 'Bip01_R_Toe0');
      const side = Math.abs(Math.sin(st.get(c)?.phi || 0)) > .5, w = side ? 1 : .8, ft = side ? .1 : .125;
      segs.push([ch, pe, .2 * w, .2 * w], [pe, kl, .15, .13], [pe, kr, .15, .13], [kl, fl, .13, .11], [kr, fr, .13, .11], [fl, tl, ft, ft], [fr, tr, ft, ft]);
      if (nk) segs.push([nk, ch, .16 * w, .2 * w]);
      // الكتاف والدراعات والوسط من العضم نفسه، عشان البيجامة والدراع ميطلعوش من اللحاف وهو نايم على جنبه
      const uL = P('Bip01_L_UpperArm'), uR = P('Bip01_R_UpperArm'), tL = P('Bip01_L_Thigh'), tR = P('Bip01_R_Thigh');
      if (uL && uR) segs.push([uL, uR, .1, .1]);
      if (tL && tR) segs.push([tL, tR, .12, .12]);
      for (const s of ['L', 'R']) { if (c._armOver === s) continue; const u = P(`Bip01_${s}_UpperArm`), f = P(`Bip01_${s}_Forearm`), h = P(`Bip01_${s}_Hand`); if (u && f) segs.push([u, f, .085, .1]); if (f && h) segs.push([f, h, .075, .07]); const g = P(`Bip01_${s}_Finger2`); if (h && g) segs.push([h, g.clone().addScaledVector(V().subVectors(g, h).normalize(), .09), .07, .05]); }
      // اللحاف لحد الكتف
      zt = Math.min(zt, (nk ? nk.z : ch.z - .12) + .04);
    }
    zTop = Math.max(-.75, Math.min(.2, zt));
    const z0 = zTop, z1 = 1.05, Lz = z1 - z0;
    const hAt = lastH = (x, z) => {
      let y = Math.max(MAT + .05, capsuleTop(x, z, segs));
      const ex = Math.abs(x) - EDGE; if (ex > 0) y -= ex / .07 * .1;   // الحرف بينزل على جنب السرير
      if (z > 1.0) y -= (z - 1.0) / .05 * .12;                    // وعند الرجلين
      if (z > .97) y += (MAT - .08 - y) * Math.min(1, (z - .97) / .08);   // الطرف محطوط تحت المرتبة، مش مرفوع على صوابع الرجل
      return y;
    };
    for (let i = 0; i < pos.count; i++) {
      const u = base[i * 3], v = base[i * 3 + 2];       // من -0.5 لـ 0.5
      const x = u * W, z = z0 + (v + .5) * Lz;
      pos.setXYZ(i, x, hAt(x, z), z);
    }
    pos.needsUpdate = true; dGeo.computeVertexNormals(); dGeo.computeBoundingSphere();
    // الملاية المطبقة: شريط عرضه 12 سم لازق على اللحاف من فوق
    for (let i = 0; i < fPos.count; i++) {
      const u = fBase[i * 3], v = fBase[i * 3 + 2];
      const x = u * W, z = z0 - .01 + (v + .5) * .12;
      const lift = v < -.4 ? .006 : v > .4 ? .01 : .02;
      fPos.setXYZ(i, x, hAt(x, Math.max(z, z0)) + lift, z);
    }
    fPos.needsUpdate = true; fGeo.computeVertexNormals(); fGeo.computeBoundingSphere();
  }

  /* =================== الجزمة جنب السرير =================== */
  const shoeM = new THREE.MeshStandardMaterial({ color: '#2e2f33', roughness: .6 }), soleM = new THREE.MeshStandardMaterial({ color: '#f1f1ef', roughness: .7 });
  function makeShoes() {
    const g = new THREE.Group();
    [-.07, .07].forEach((x, i) => {
      const s = new THREE.Group();
      const sole = new THREE.Mesh(new THREE.BoxGeometry(.1, .025, .27), soleM); sole.position.y = .0125; s.add(sole);
      const up = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), shoeM); up.scale.set(.72, .55, 1.85); up.position.set(0, .045, .01); s.add(up);
      s.position.set(x, 0, i ? .02 : -.01); s.rotation.y = i ? -.12 : .18; g.add(s);
    });
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.visible = false; B0.add(g); return g;
  }
  const shoes = { '-1': ONE ? new THREE.Object3D() : makeShoes(), '1': makeShoes() };
  shoes['-1'].position.set(-1.12, -B0.position.y, .5); shoes['1'].position.set(ONE ? (ctx.shoeX || .72) : 1.12, -B0.position.y, .5);

  // الدباديب: لما حد ينام في ناحيتها بتنزل تقعد على الأرض جنب السرير، بدل ما تبقى جوه راسه (نسخة 167)
  const BFLOOR = [[-1.5, -.34, .35], [1.78, -.3, -.5], [1.46, -.34, -.2]];
  function bearTick(list, dt) {
    for (const b of B0.children) {
      if (b.userData.bear === undefined) continue; const u = b.userData, i = u.bear, h = u.home;
      const off = list.some(e => i === 0 ? e.side < 0 || hugNow : i === 2 ? e.side > 0 || hugNow : true) ? 1 : 0;
      u.k = u.k ?? off; if (u.k === off) { if (u.set === off) continue; u.set = off; } else { u.set = -1; u.k += Math.sign(off - u.k) * Math.min(Math.abs(off - u.k), dt * 2.2); }
      const k = u.k * u.k * (3 - 2 * u.k), F = BFLOOR[i]; b.position.set(h.x + (F[0] - h.x) * k, h.y + (.03 - B0.position.y - h.y) * k + Math.sin(k * Math.PI) * .28, h.z + (F[1] - h.z) * k); b.rotation.y = F[2] * k;
    }
  }

  /* =================== تروح تنام =================== */
  function goSleep(item, again) {
    const tok = ++flow;
    const p = ctx.partnerHere();
    let sp = 0;
    if (ONE) sp = 0; else if (p && p.data.obj === 'bed') sp = (p.data.sp || 0) === 0 ? 1 : 0;
    else { const d = item.spots.map(s => Math.hypot(s.ax - me().pos.x, s.az - me().pos.z)); sp = d[1] < d[0] ? 1 : 0; }
    const spot = item.spots[sp];
    ctx.walkTo(spot.ax, spot.az, () => {
      if (tok !== flow) return;
      me().face(item.x, item.z);
      const look = ctx.look(), cur = look.outfit || 'home';
      const lie = () => {
        if (tok !== flow) return;
        pending = 0;
        me().setPose('sleep', spot); me().tag.emo.textContent = ctx.emo('sleep');
        ctx.publish({ act: 'sleep', obj: ONE ? bed.id : 'bed', sp });
        ctx.sfx('blanket', { at: { x: item.x, z: item.z } });
        ctx.completeByAct('sleep', 'bed');
      };
      if (cur !== 'pj') {
        // نقلع الجزمة ونلبس البيجامة ورا البرافان الأول
        pending = performance.now();
        look.prev = cur; ctx.setOutfit('pj');
        ctx.toast(ctx.myG() === 'f' ? 'بتلبسي البيجامة 🌙' : 'بتلبس البيجامة 🌙', 1600);
        setTimeout(lie, 2100);
      } else lie();
    }, {});
  }
  // لما تصحى: الهدوم بترجع
  function wakeCheck() {
    const look = ctx.look(); if (!look.prev) return;
    if (pending && performance.now() - pending < 4000) return;
    pending = 0;
    if (me().mode === 'sleep' || me().mode === 'walk' && ctx.state().act === 'sleep') return;
    const prev = look.prev; delete look.prev;
    if ((look.outfit || 'home') === 'pj') ctx.setOutfit(prev); else ctx.saveLook();
  }
  function mateActions(p) {
    if (!ONE && p.data.obj === 'bed' && p.data.act === 'sleep' && me().mode !== 'sleep') return [{ id: 'cuddleSleep', z: 1, label: `نام جنب${pron(p.data.g)} 💞` }];
    return [];
  }

  function update(dt, t) {
    const list = ctx.place() === 'home' ? sleepers() : [];
    if (!ONE) try { hugUpdate(list, dt); } catch (err) { console.warn('hug', err); }
    for (const e of list) { try { pose(e, list, t, dt); } catch (err) { console.warn('sleep', err); } }
    try { bearTick(list, dt); } catch (err) { console.warn('bear', err); }
    try { updateDuvet(list, dt); } catch (err) { console.warn('duvet', err); }
    if (ONE) { shoes['1'].visible = list.length > 0; return list; }   // الهدوم والجزم بتتحسب مرة واحدة لكل السراير (group.js)
    // اللي نايم على السرير بالبيجامة ومن غير الكوتشي، حتى لو حبيبك مش أونلاين أو لسه مغيّرش
    const onB = new Set(list.map(e => e.c));   // أي حد متمدد: من غير جزمة
    const sl = new Set(list.filter(e => e.sleep).map(e => e.c));
    for (const c of ctx.allChars()) { if (c.sleepDress) c.sleepDress(sl.has(c)); if (c.socks) c.socks(sl.has(c) || onB.has(c) || (c.mode === 'nap' && !!c.pose && !c._nap)); }
    shoes['-1'].visible = list.some(e => e.side < 0);
    shoes['1'].visible = list.some(e => e.side > 0);
    wakeCheck();
  }
  return { update, goSleep, wakeCheck, mateActions, act: id => { if (id === 'cuddleSleep') goSleep(bed); }, hugDbg: () => ({ hug, hugNow, btn: !hugBtn.classList.contains('hide'), ask: !hugAsk.classList.contains('hide') }), hugBtn, hugAsk, dbg: () => ({ duvet: duvet.visible, zTop, shoes: [shoes['-1'].visible, shoes['1'].visible], st, blanketHidden: blanketParts.length && !blanketParts[0].visible }) };
}
