// 👰🤵 حركات الخطوبة والفرح (نسخة 152): علبة الخاتم في الإيد والتاني حاطط إيده على بقه، بدلة وفستان أبيض وطرحة،
// الزفة ماشيين إيد في إيد على السجادة وبعدين يقعدوا على الكوشة، رقصة سلو مع بعض، سكينة التورتة بإيديهم الاتنين، والمعازيم بيسقّفوا.
import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0), DN = new THREE.Vector3(0, -1, 0);
export const STEP_H = .14, SEAT_H = .6;
export function initWedding(ctx) {
  const { scene, world } = ctx, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const sm = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const ok = c => !!(c && c.rb && c.model && c.grab && c.root.visible);
  const bp = (c, n) => c.model.getObjectByName('Bip01_' + n).getWorldPosition(V());
  const fr = c => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); return { f: V(s, 0, k), l: V(k, 0, -s) }; };
  let K = null, rects = [], veil = null, bouquet = null, old = new Map(), knife = null, ck = 0, cutDone = false, guests = [], cake = null, flow = 0, party = false;
  const sideOf = g => g === 'f' ? 1 : -1;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- لبس الفرح ---------- */
  function makeVeil() {
    const g = new THREE.Group(), nA = 22, nH = 12, P = [], ix = [];
    for (let j = 0; j <= nH; j++) { const h = j / nH; for (let i = 0; i <= nA; i++) {
      const a = (i / nA - .5) * 3.5 * (1 - h * .22), r = .1 + .2 * Math.pow(h, .75) + Math.sin(a * 9 + h * 2) * .012 * h;
      P.push(Math.sin(a) * r * (1 - .15 * h), .085 - h * .95 - (j ? 0 : 0) + (j < 2 ? -.03 * j : 0), -Math.cos(a) * r - .05 * h);
    } }
    for (let j = 0; j < nH; j++) for (let i = 0; i < nA; i++) { const q = j * (nA + 1) + i; ix.push(q, q + 1, q + nA + 1, q + 1, q + nA + 2, q + nA + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(ix); geo.computeVertexNormals();
    const v = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .5, side: THREE.DoubleSide, roughness: .9, depthWrite: false })); g.add(v);
    const t = new THREE.Mesh(new THREE.TorusGeometry(.092, .006, 6, 30, Math.PI), M('#e9eef4', { metalness: .9, roughness: .2 })); t.rotation.x = -.5; t.position.set(0, .03, .02); g.add(t);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9, b = new THREE.Mesh(new THREE.OctahedronGeometry(.007 + (i === 4 ? .004 : 0)), M('#dff4ff', { roughness: .05, emissive: '#9fd8ff', emissiveIntensity: .35 })); b.position.set(Math.cos(a) * .092, .03 + Math.sin(a) * .088, .02 - Math.sin(a) * .048 + .006); g.add(b); }
    return g;
  }
  function makeBouquet() {
    const g = new THREE.Group(), st = new THREE.Mesh(new THREE.CylinderGeometry(.012, .018, .15, 8), M('#5e8a4a')); st.position.y = -.03; g.add(st);
    const col = ['#ffffff', '#ffd3df', '#fff4ea', '#ff9dba'];
    for (let i = 0; i < 17; i++) { const a = i * 2.4, r = .017 * Math.sqrt(i), b = new THREE.Mesh(new THREE.IcosahedronGeometry(.026, 1), M(col[i % 4], { roughness: .9 })); b.position.set(Math.cos(a) * r, .085 - r * r * 6, Math.sin(a) * r); g.add(b); }
    for (let i = 0; i < 7; i++) { const a = i * .9, b = new THREE.Mesh(new THREE.SphereGeometry(.028, 8, 6), M('#4f7f45')); b.scale.set(1.3, .25, .7); b.position.set(Math.cos(a) * .07, .045, Math.sin(a) * .07); b.rotation.y = -a; g.add(b); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
  }
  function wear(ch, g) {
    if (!ok(ch) || !ch.applyOutfit || !ch.look) return;
    const want = g === 'f' ? 'bride' : 'suit'; if (ch.look.outfit === want && old.has(ch)) return;
    if (!old.has(ch) || ch.look.outfit !== want) old.set(ch, ch.look.outfit === want ? old.get(ch) || 'home' : ch.look.outfit || 'home');
    ch.look = { ...ch.look, outfit: want }; ch.applyOutfit();
  }
  function undress() { old.forEach((o, ch) => { try { ch.look = { ...ch.look, outfit: o }; ch.applyOutfit(); } catch { } }); old.clear(); [veil, bouquet, knife].forEach(o => o && o.parent && o.parent.remove(o)); veil = bouquet = knife = null; }

  /* ---------- المكان ---------- */
  function open(pos, o) {
    K = pos; cake = o.cake; guests = o.guests; rects = [[K.x, K.z - .3, 4, 1.6, .1], [K.x + 2.6, K.z + .3, .9, .6, .14], ...o.chairs.map(([x, z]) => [x, z, .5, .5, .06])]; ck = 0; cutDone = false; party = false; flow++;
    rects.forEach(r => ctx.grid().blockRect(r[0], r[1], r[2], r[3], 0, r[4]));
    const sp = x => Object.defineProperty({ ax: K.x + x, az: K.z + .92, px: K.x + x, pz: K.z - .5, py: SEAT_H, ry: 0 }, 'obj', { value: o.seats });
    world.items.kosha = { id: 'kosha', name: 'الكوشة 👰🤵', actions: [], spots: [sp(-.5), sp(.5)], x: K.x, z: K.z, ry: 0, obj: o.seats };
  }
  function close() {
    if (!K) return; flow++; rects.forEach(r => ctx.grid().unblockRect(r[0], r[1], r[2], r[3], 0, r[4])); rects = []; delete world.items.kosha; undress();
    const m = ctx.me(); if (m.pose && m._kosha) { m._kosha = 0; ctx.goIdle(); } [m, ctx.partner()?.char].forEach(c => { if (c && c._wsp) { c._spk = 1; c._wsp = 0; } }); K = null; guests = [];
  }

  /* ---------- الخطوات ---------- */
  const near = (d = 1.1) => { const p = ctx.partner(); return p && Math.hypot(p.char.pos.x - ctx.me().pos.x, p.char.pos.z - ctx.me().pos.z) < d; };
  async function zaffa() {
    const tok = ++flow, m = ctx.me(), s = sideOf(ctx.myG()), x = K.x + s * .27, z0 = K.z + 5.9; party = true;
    ctx.walkTo(x, z0, async () => {
      m.face(x, K.z); ctx.publish({});
      for (let i = 0; i < 70 && tok === flow && !near(.9); i++) await wait(100);
      await wait(700); if (tok !== flow || !K) return;
      ctx.walkTo(x, K.z + 1.05, () => { if (tok !== flow || !K) return; sit(tok); });
    });
  }
  function sit(tok) {
    const m = ctx.me(), i = ctx.myG() === 'f' ? 1 : 0, sp = world.items.kosha.spots[i];
    ctx.walkTo(sp.ax, sp.az, () => { if (tok !== flow || !K) return; m.setPose('sit', sp); if (m.seat) m.seat.floor = STEP_H; m._kosha = 1; ctx.publish({ act: 'sit', obj: 'kosha', sp: i }); setTimeout(() => { party = false; }, 1500); });
  }
  function dance() {
    flow++; party = true; const p = ctx.partner(), m = ctx.me(); if (!p) return;
    if ((ctx.uid() || 'me') < p.uid) ctx.slow({ x: K.x, z: K.z + 1.85 });
    m._kosha = 0;
  }
  function cut() {
    const tok = ++flow, m = ctx.me(), s = sideOf(ctx.myG()), cx = K.x + 2.6, cz = K.z + .3; party = false; ck = 0;
    ctx.walkTo(cx + s * .21, cz + .66, () => { if (tok !== flow || !K) return; m.targetYaw = Math.PI; m.act('cakecut'); ctx.publish({ act: 'cakecut', obj: null, face: [m.pos.x, cz] }); setTimeout(() => { if (tok === flow && m.mode === 'cakecut') ctx.goIdle(); }, 9000); });
  }
  function photo(flash) {
    const tok = ++flow, m = ctx.me(), s = sideOf(ctx.myG()), x = K.x + s * .23, z = K.z + 1.45; party = true;
    ctx.walkTo(x, z, async () => {
      if (tok !== flow || !K) return; m.targetYaw = 0; m.act('wedpose'); ctx.publish({ act: 'wedpose', obj: null, face: [x, z + 5] });
      for (let i = 0; i < 50 && tok === flow && !near(.8); i++) await wait(100);
      await wait(1600); flash(); await wait(4500); if (tok === flow && m.mode === 'wedpose') ctx.goIdle();
    });
    setTimeout(() => { if (tok === flow && m.mode !== 'wedpose') flash(); }, 14000);
  }

  /* ---------- الإيدين ---------- */
  const inner = (a, b) => fr(a).l.dot(V().subVectors(b.pos, a.pos)) > 0 ? 'L' : 'R';
  function linkArms(gr, br) {
    const G = fr(gr), B = fr(br), gi = inner(gr, br), bi = inner(br, gr), gs = gi === 'L' ? 1 : -1, bs = bi === 'L' ? 1 : -1;
    const P = bp(gr, 'Spine').addScaledVector(G.f, .27).addScaledVector(G.l, gs * .12); P.y += .1;
    gr.grab(gi, P, G.f.clone().addScaledVector(G.l, -gs * .75), DN.clone().addScaledVector(G.f, -.3), G.l.clone().multiplyScalar(gs).add(V(0, -.8, 0)).addScaledVector(G.f, -.3), .35);
    gr.root.updateMatrixWorld(true);
    const T = bp(gr, `${gi}_Forearm`).lerp(bp(gr, `${gi}_Hand`), .55); T.y += .045;
    br.grab(bi, T, G.l.clone().multiplyScalar(-gs).addScaledVector(B.f, .5), DN, B.l.clone().multiplyScalar(bs * .35).add(V(0, -1, 0)), .3);
  }
  const hold = (c, side) => { const { f, l } = fr(c), sg = side === 'L' ? 1 : -1, P = bp(c, 'Spine1').addScaledVector(f, .23).addScaledVector(l, sg * .04); P.y -= .02; c.grab(side, P, f.clone().multiplyScalar(.5).addScaledVector(l, -sg * .9), l.clone().multiplyScalar(-sg * .3).addScaledVector(f, -1), l.clone().multiplyScalar(sg * .9).add(V(0, -.8, 0)), .8); return true; };
  function makeKnife() { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(.004, .028, .22), M('#dfe5ea', { metalness: .9, roughness: .15 })), h = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .13, 10), M('#e8c25a', { metalness: .6, roughness: .3 })); b.position.z = -.17; h.rotation.x = Math.PI / 2; g.add(b, h); const r = new THREE.Mesh(new THREE.TorusGeometry(.016, .005, 6, 14), M('#ffffff')); r.position.z = -.055; g.add(r); return g; }
  function cutHands(gr, br, dt) {
    if (!cake) return; ck += dt; const t = ck - .6;
    if (!knife) { knife = makeKnife(); scene.add(knife); }
    const top = cake.localToWorld(V(0, .48, 0)), dn = t < 1.4 ? 0 : t < 3.2 ? sm((t - 1.4) / 1.8) : t < 4.2 ? 1 : 1 - sm((t - 4.2) / .8);
    knife.position.set(top.x, top.y + .11 - dn * .15 + (dn > 0 && dn < 1 ? Math.sin(t * 14) * .003 : 0), top.z + .2 + (dn > 0 && dn < 1 ? Math.sin(t * 9) * .02 : 0)); knife.rotation.set(-.12 + dn * .1, 0, 0);
    if (dn >= 1 && !cutDone) { cutDone = true; ctx.sliced && ctx.sliced(); }
    const H = knife.localToWorld(V(0, 0, .015)), f = V(0, 0, -1), k = sm((ck - .1) / .6);
    const go = (c, side, P, pl) => { const { l } = fr(c), sg = side === 'L' ? 1 : -1; c.lean('Bip01_Head', V(0, -.4, -1).normalize(), .12); c.grab(side, bp(c, `${side}_Hand`).lerp(P, k), V(-sg * .55, -.1, -.8), pl, V(sg * .8, -.9, .2), .85); };
    go(gr, 'R', H, V(-.5, -.8, 0)); gr.root.updateMatrixWorld(true);
    go(br, 'L', H.clone().add(V(.02, .035, .03)), V(-.15, -1, 0)); go(br, 'R', H.clone().add(V(.06, .0, .055)), V(-1, -.1, 0));
    gr.grab('L', bp(gr, 'L_Hand').lerp(H.clone().add(V(-.035, -.01, .06)), k * .98), V(.6, -.05, -.7), V(.8, -.6, 0), V(-.8, -.9, .2), .7);
  }
  function posePhoto(gr, br, t) {
    const G = fr(gr), B = fr(br), gi = inner(gr, br), bi = inner(br, gr), gs = gi === 'L' ? 1 : -1, bs = bi === 'L' ? 1 : -1;
    // إيده على وسطها من ورا، وإيدها على صدره
    const d = B.f.clone().multiplyScalar(-.75).addScaledVector(B.l, -bs * .75).normalize(), T = br.surface && br.surface('Spine', .55, d, V(), .03);
    if (T) gr.grab(gi, T, B.l.clone().multiplyScalar(-bs).addScaledVector(UP, -.15), d.clone().negate(), G.l.clone().multiplyScalar(gs * .6).addScaledVector(G.f, -.7).add(V(0, -.5, 0)), .15);
    const c = gr.surface && gr.surface('Spine2', .45, G.f.clone().addScaledVector(G.l, gs * .15).normalize(), V(), .03);
    if (c) br.grab(bi, c, UP.clone().multiplyScalar(.6).addScaledVector(G.l, -gs), G.f.clone().negate(), B.l.clone().multiplyScalar(bs * .3).addScaledVector(B.f, .5).add(V(0, -.9, 0)), .15);
    br.lean('Bip01_Head', B.l.clone().multiplyScalar(bs), .12); gr.lean('Bip01_Head', G.l.clone().multiplyScalar(gs), .06);
  }
  function clap(c, i, t) {
    const { f, l } = fr(c), a = Math.abs(Math.sin(t * 5.2 + i * 1.3)), C = bp(c, 'Spine2').addScaledVector(f, .3); C.y += .0;
    for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1; c.grab(s, C.clone().addScaledVector(l, sg * (.03 + a * .12)), f.clone().add(V(0, .7, 0)).addScaledVector(l, -sg * .15), l.clone().multiplyScalar(-sg), l.clone().multiplyScalar(sg * .8).add(V(0, -1, 0)), .08); }
  }

  /* ---------- الخطوبة ---------- */
  function ringBox() {
    const g = new THREE.Group(), vel = M('#7a1230', { roughness: .95 }), b = new THREE.Mesh(new THREE.BoxGeometry(.056, .026, .05), vel); b.position.y = .013; g.add(b);
    const cush = new THREE.Mesh(new THREE.BoxGeometry(.046, .006, .04), M('#fff6ea')); cush.position.y = .027; g.add(cush);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(.056, .02, .05), vel); lid.position.set(0, .048, -.034); lid.rotation.x = -1.35; g.add(lid);
    const r = new THREE.Mesh(new THREE.TorusGeometry(.0115, .0018, 8, 24), M('#f2c14e', { metalness: .95, roughness: .15 })); r.position.y = .038; g.add(r);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.006), M('#ffffff', { roughness: .02, emissive: '#8fe0ff', emissiveIntensity: .7 })); gem.position.y = .054; g.add(gem);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.translate(32, 32); const gr = x.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(180,235,255,0)'); x.fillStyle = gr;
    for (let i = 0; i < 2; i++) { x.rotate(i * Math.PI / 2); x.beginPath(); x.moveTo(-30, 0); x.quadraticCurveTo(0, 2.5, 30, 0); x.quadraticCurveTo(0, -2.5, -30, 0); x.fill(); }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.y = .056; g.add(s); g.userData.sp = s;
    return g;
  }
  function proposal(ch, other, g, dt, t) {
    g.userData.sp.scale.setScalar(.05 + .05 * Math.max(0, Math.sin(t * 2.6)) ** 6); g.userData.sp.material.rotation = t * .6;
    if (!ok(ch)) { g.position.set(ch.pos.x, 1.1, ch.pos.z); return; }
    const { f, l } = fr(ch), k = sm(g.userData.t / .7);
    if (ch.mode === 'kneel') {
      const P = bp(ch, 'Neck').addScaledVector(f, .36); P.y -= .16; ch.lean('Bip01_Head', V(-f.x, .2, -f.z).normalize(), .22);
      ch.grab('R', bp(ch, 'R_Hand').lerp(P.clone().addScaledVector(l, -.012), k), f.clone().addScaledVector(l, .55), UP, l.clone().multiplyScalar(-.6).add(V(0, -1, 0)), .3);
      ch.grab('L', bp(ch, 'L_Hand').lerp(P.clone().addScaledVector(l, .045).add(V(0, .012, 0)), k), f.clone().addScaledVector(l, -.6), UP.clone().addScaledVector(l, -.7), l.clone().multiplyScalar(.6).add(V(0, -1, 0)), .3);
      if (!ch.palm('R', g.position)) g.position.copy(P); g.position.y += .004; g.rotation.y = ch.yaw; g.visible = true;
    } else g.visible = false;
    if (ok(other) && other.mode === 'idle' && !other.pose && other.fright && ch.mode === 'kneel') other.fright(g.userData.t - .5);
  }

  function update(dt, t) {
    if (!K) return;
    const m = ctx.me(), p = ctx.partner(), mg = ctx.myG(), pc = p && p.char, pg = p && p.data?.g;
    wear(m, mg); if (pc) wear(pc, pg);
    const br = mg === 'f' ? m : pg === 'f' ? pc : null, gr = mg === 'm' ? m : pg === 'm' ? pc : null;
    // المشية البطيئة في الزفة
    [m, pc].forEach(c => { if (!c) return; const slow = party && c.mode === 'walk' && Math.abs(c.pos.x - K.x) < .5 && c.pos.z > K.z + .9; if (slow) { c._spk = .46; c._wsp = 1; } else if (c._wsp) { c._spk = 1; c._wsp = 0; } });
    if (pc && pc.seat && p.data.obj === 'kosha') pc.seat.floor = STEP_H;
    guests.forEach((c, i) => {
      const g = c._gs; if (!g) return;
      if (party && c.pose) { c.clearPose(); c.mode = 'idle'; } else if (!party && !c.pose && !c._ease) c.setPose('sit', g);
      if (party && !c.pose && !c._ease && ok(c)) { if (i % 3 === 2) c.mode = 'dance'; else { c.mode = 'idle'; clap(c, i, t); } }
    });
    if (ok(br)) {
      if (!veil) { veil = makeVeil(); scene.add(veil); }
      veil.visible = true; const h = br.model.getObjectByName('Bip01_Head'), f = fr(br).f; h.getWorldPosition(veil.position).addScaledVector(f, .005); veil.position.y += .1; veil.rotation.y = br.yaw + (br.body.rotation.y || 0);
      if (!bouquet) { bouquet = makeBouquet(); scene.add(bouquet); }
      const free = ['idle', 'walk', 'sit'].includes(br.mode) && !br._ease; bouquet.visible = free;
      if (free) {
        const link = ok(gr) && br.mode !== 'sit' && br.pos.distanceTo(gr.pos) < .85 && Math.cos(br.yaw - gr.yaw) > .8, hs = link ? (inner(br, gr) === 'L' ? 'R' : 'L') : 'R';
        if (link) linkArms(gr, br); hold(br, hs); if (!br.palm(hs, bouquet.position)) bouquet.visible = false; else { const F = fr(br).f; bouquet.quaternion.setFromUnitVectors(UP, V(F.x * .35, 1, F.z * .35).normalize()); }
      }
    } else { if (veil) veil.visible = false; if (bouquet) bouquet.visible = false; }
    if (ok(gr) && ok(br) && gr.mode === 'cakecut' && br.mode === 'cakecut') { cutHands(gr, br, dt); knife.visible = true; } else if (knife) knife.visible = false;
    if (ok(gr) && ok(br) && gr.mode === 'wedpose' && br.mode === 'wedpose') posePhoto(gr, br, t);
  }
  return { open, close, zaffa, dance, cut, photo, update, ringBox, proposal, get on() { return !!K; } };
}
