// حرب المقالب 😈
import * as THREE from 'three';

export const PRANKS = {
  roach: { icon: '🪳', name: 'صرصار', t: 'حط صرصار جنبها' },
  balloon: { icon: '💦', name: 'بالونة مية', t: 'بالونة مية على راسها' },
  banana: { icon: '🍌', name: 'قشرة موز', t: 'قشرة موز قدامها' },
  boo: { icon: '😱', name: 'خضّة', t: 'استخبى وخضّها' },
};

export function initPrank(ctx) {
  const { scene, net, sfx, toast } = ctx;
  let cool = 0, ents = [], revengeEl = null;

  /* ---------- أشكال ---------- */
  function makeRoach() {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#5a3418', roughness: .4, metalness: .2 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), m); b.scale.set(.7, .35, 1.3); b.position.y = .05; g.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), m); h.position.set(0, .05, .13); g.add(h);
    const legs = [];
    for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .14, 4), m); l.rotation.z = Math.PI / 2; l.position.set(i % 2 ? .07 : -.07, .03, -.06 + ((i / 2) | 0) * .06); g.add(l); legs.push(l); }
    [-1, 1].forEach(sd => { const a = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .22, 4), m); a.rotation.x = 1.1; a.rotation.z = sd * .4; a.position.set(sd * .03, .09, .22); g.add(a); });
    g.scale.setScalar(2.2);
    return { g, legs };
  }
  function makeBalloon() {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), new THREE.MeshStandardMaterial({ color: '#3b9be0', roughness: .2, transparent: true, opacity: .85 }));
    b.scale.y = 1.15; g.add(b);
    const k = new THREE.Mesh(new THREE.ConeGeometry(.04, .07, 8), b.material); k.position.y = -.27; k.rotation.x = Math.PI; g.add(k);
    return g;
  }
  function makeBanana() {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#f5d03b', roughness: .6 });
    for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.TorusGeometry(.12, .035, 6, 12, Math.PI * .8), m); p.rotation.set(-Math.PI / 2, 0, i * 2.1); p.position.y = .03; g.add(p); }
    const c = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshStandardMaterial({ color: '#7a5a20' })); c.position.y = .04; g.add(c);
    g.scale.setScalar(1.6);
    return g;
  }
  function splash(pos) {
    const drops = [];
    for (let i = 0; i < 18; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), new THREE.MeshBasicMaterial({ color: '#7fd0f0', transparent: true }));
      d.position.copy(pos); scene.add(d);
      const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 2;
      drops.push({ d, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 2 + Math.random() * 2, t: 0 });
    }
    ents.push({ kind: 'drops', drops });
  }

  /* ---------- الإرسال ---------- */
  function send(kind) {
    const p = ctx.partnerHere();
    if (!p) return toast(ctx.partner() ? 'حبيبك مش في نفس المكان معاك 😅' : 'حبيبك مش أونلاين، المقلب محتاج ضحية 😈');
    if (cool > 0) return toast(`استنى ${Math.ceil(cool)} ثانية قبل المقلب الجاي 😏`);
    cool = 15;
    const id = Math.random().toString(36).slice(2);
    const me = ctx.me();
    if (kind === 'boo') {
      // يستخبى وراها ويخضّها
      const pc = p.char, y = pc.yaw, bx = pc.pos.x - Math.sin(y) * .7, bz = pc.pos.z - Math.cos(y) * .7;
      toast('اتسحّب وراها بالراحة… 🤫', 2000);
      ctx.walkTo(bx, bz, () => {
        me.face(pc.pos.x, pc.pos.z); me.act('wave'); ctx.bubble(me, 'بخخخخ!! 👻'); sfx('boo');
        net.event(p.uid, { type: 'prank', kind, id, name: ctx.myName(), x: me.pos.x, z: me.pos.z });
        ctx.publish({ act: 'wave' });
        setTimeout(() => { me.mode = 'idle'; ctx.publish({ act: null }); }, 2000);
        ctx.reward({ xp: 5, love: 1 });
      });
      return;
    }
    net.event(p.uid, { type: 'prank', kind, id, name: ctx.myName() });
    ctx.mates().forEach(m => m.uid !== p.uid && net.event(m.uid, { type: 'prank', see: p.uid, kind, id }));   // باقي الشلة بيتفرجوا (نسخة 179)
    spawn(kind, id, p.char, false);
    sfx('pop'); ctx.bubble(me, ['هههههه 😂', 'خدي دي 😈', 'مقلب يا حلوة 😂'][(Math.random() * 3) | 0]);
    ctx.reward({ xp: 5, love: 1 });
    net.tx('album/first_prank', cur => cur ? undefined : { text: `أول مقلب ${PRANKS[kind].icon} من ${ctx.myName()} 😂`, t: net.now() });
  }

  /* ---------- الظهور (عند الاتنين) ---------- */
  function spawn(kind, id, target, mine) {
    const tp = target.pos;
    if (kind === 'roach') {
      const r = makeRoach(); r.g.position.set(tp.x + 1, 0, tp.z + .6); scene.add(r.g);
      const e = { kind, id, r, target, mine, t: 0, ang: 0, life: 25 };
      ents.push(e);
      if (mine) { r.g.traverse(o => { if (o.isMesh) o.userData.item = 'roach'; }); ctx.addPick(r.g); }
    }
    if (kind === 'balloon') {
      const b = makeBalloon(); b.position.set(tp.x, 7, tp.z); scene.add(b);
      ents.push({ kind, id, b, target, mine, t: 0 });
      sfx('whistle');
    }
    if (kind === 'banana') {
      const y = target.yaw, b = makeBanana();
      const bx = tp.x + Math.sin(y) * 1.1, bz = tp.z + Math.cos(y) * 1.1;
      b.position.set(bx, 0, bz); scene.add(b);
      ents.push({ kind, id, b, x: bx, z: bz, target, mine, t: 0, life: 40 });
    }
  }

  /* ---------- لما المقلب ييجي عليا ---------- */
  function onPrank(ev) {
    if (ev.see) { const v = ctx.mateBy(ev.see); if (v && v.char.root.visible) spawn(ev.kind, ev.id, v.char, false); return; }
    const me = ctx.me();
    if (ev.type === 'prankEnd') { ents.filter(e => e.id === ev.id).forEach(remove); if (ev.msg) toast(ev.msg, 2500); return; }
    const kind = ev.kind;
    if (kind === 'boo') {
      me.face(ev.x, ev.z); react('scared', 2); ctx.bubble(me, 'يا لهوي!!! 😱'); sfx('scream', { g: ctx.me()?.g });
      if (navigator.vibrate) try { navigator.vibrate([100, 50, 200]); } catch { }
      showRevenge(ev.name); return;
    }
    spawn(kind, ev.id, me, true); ents.forEach(x => { if (x.id === ev.id) x.from = ev.from; });
    if (kind === 'roach') {
      sfx('scream', { g: ctx.me()?.g }); react('scared', 1.5); ctx.bubble(me, 'صرصاااااار 😱😱');
      toast('دوس على الصرصار عشان تموّته 👟', 3000);
      setTimeout(() => { const a = Math.random() * 6.28; ctx.walkTo(me.pos.x + Math.cos(a) * 2.5, me.pos.z + Math.sin(a) * 2.5, null); }, 1500);
    }
    if (kind === 'banana') toast(`${ev.name} رمالك حاجة على الأرض… خلي بالك 👀`, 2500);
    showRevenge(ev.name);
  }
  function react(mode, secs) {
    const me = ctx.me(); ctx.cancel(); me.clearPose(); me.path = []; me.mode = mode;
    ctx.publish({ act: mode, obj: null });
    setTimeout(() => { if (me.mode === mode) { me.mode = 'idle'; ctx.publish({ act: null }); } }, secs * 1000);
  }
  function showRevenge(name) {
    revengeEl && revengeEl.remove();
    revengeEl = document.createElement('button'); revengeEl.className = 'revenge';
    revengeEl.textContent = `😈 ردّ المقلب على ${name}`;
    revengeEl.onclick = () => { revengeEl.remove(); revengeEl = null; menu(); };
    document.body.appendChild(revengeEl);
    setTimeout(() => { revengeEl && revengeEl.remove(); revengeEl = null; }, 9000);
  }
  function squash() {
    const e = ents.find(x => x.kind === 'roach' && x.mine); if (!e) return;
    sfx('squash'); ctx.flyEmoji(ctx.me(), '👟'); ctx.bubble(ctx.me(), 'خلصت عليه 😤👟');
    const from = e.from; from && net.event(from, { type: 'prankEnd', id: e.id, msg: `${ctx.myName()} داس على الصرصار 👟😂` });
    remove(e); ctx.reward({ xp: 5 });
  }
  function remove(e) {
    if (e.r) { scene.remove(e.r.g); ctx.removePick('roach'); }
    if (e.b) scene.remove(e.b);
    if (e.drops) e.drops.forEach(d => scene.remove(d.d));
    ents = ents.filter(x => x !== e);
  }

  /* ---------- كل فريم ---------- */
  function update(dt, t) {
    cool = Math.max(0, cool - dt);
    const me = ctx.me();
    for (const e of [...ents]) {
      e.t += dt;
      if (e.kind === 'roach') {
        const tp = e.target.pos; e.ang += dt * 3;
        const rad = 1.0 + Math.sin(e.t * 2) * .4;
        const x = tp.x + Math.cos(e.ang) * rad, z = tp.z + Math.sin(e.ang) * rad;
        e.r.g.rotation.y = Math.atan2(x - e.r.g.position.x, z - e.r.g.position.z);
        e.r.g.position.set(x, 0, z);
        e.r.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 30 + i) * .5));
        if (e.t > e.life) remove(e);
      }
      if (e.kind === 'balloon') {
        const tp = e.target.pos, h = 1.9, k = Math.min(1, e.t / .9);
        e.b.position.set(tp.x, 7 - (7 - h) * k * k, tp.z); e.b.rotation.z = Math.sin(t * 8) * .2;
        if (k >= 1) {
          splash(new THREE.Vector3(tp.x, h, tp.z)); sfx('splash'); scene.remove(e.b); ents = ents.filter(x => x !== e);
          if (e.mine) { react('wet', 3); ctx.bubble(me, 'يا مستفزززز 😤💦'); ctx.setWet(25); }
        }
      }
      if (e.kind === 'banana') {
        if (e.mine && !e.slipped && Math.hypot(me.pos.x - e.x, me.pos.z - e.z) < .55) {
          e.slipped = true; sfx('slip'); react('slip', 2.2); ctx.bubble(me, 'آآآآآآه 🍌😵');
          if (navigator.vibrate) try { navigator.vibrate(250); } catch { }
          const from = e.from; from && net.event(from, { type: 'prankEnd', id: e.id, msg: `${ctx.myName()} اتزحلق 😂🍌` });
          setTimeout(() => remove(e), 1500);
        }
        if (e.t > e.life) remove(e);
      }
      if (e.kind === 'drops') {
        e.drops.forEach(d => { d.t += dt; d.vy -= 12 * dt; d.d.position.x += d.vx * dt; d.d.position.y = Math.max(.02, d.d.position.y + d.vy * dt); d.d.position.z += d.vz * dt; d.d.material.opacity = Math.max(0, 1 - d.t); });
        if (e.drops[0].t > 1.1) remove(e);
      }
    }
  }

  function menu() {
    const p = ctx.partnerHere();
    ctx.openPanel('prank', '🎭 مقلب', `<p style="margin:0 2px 8px;color:var(--muted);font-weight:700">${p ? `الضحية: ${p.data.name} 😈` : 'حبيبك لازم يكون معاك في نفس المكان'}</p>
      <div class="shop">${Object.entries(PRANKS).map(([k, v]) => `<div class="item"><span class="ic">${v.icon}</span><b>${v.name}</b><button data-p="${k}" ${p ? '' : 'disabled'}>${v.t}</button></div>`).join('')}</div>`);
    document.querySelectorAll('#panelBody [data-p]').forEach(b => b.onclick = () => { document.getElementById('panel').classList.add('hide'); send(b.dataset.p); });
  }
  return { send, onPrank, update, squash, menu };
}
