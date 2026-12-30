// 💌 الجوابات (نسخة 225): تكتب جواب على ورقة، تحطه في الظرف وتنزّله صندوق البريد بإيدك والعلم يترفع،
// والتاني يلاقيه لما يدخل اللعبة حتى لو إنت مش موجود: ياخده من الصندوق ويفتحه ويرد عليه.
//   mail/{id} = { to, tn: اسمه, by, n, g, x: الكلام, c: لون الورقة, t, r: وقت القراية }
import * as THREE from 'three';
import { K } from './kind.js?v=246';
const PAPER = [['#fbf4e4', '#8a5a3c'], ['#fbe6ea', '#a8455f'], ['#e6eff8', '#3c5f8a']], MAX = 400;
const CSS = `.lt{position:fixed;inset:0;z-index:72;display:grid;place-items:center;background:rgba(18,16,14,.55);padding:14px;padding-top:calc(env(safe-area-inset-top) + 14px);box-sizing:border-box;direction:rtl;font-family:Cairo,system-ui,sans-serif;overflow:auto}
.lt-p{width:min(94vw,420px);box-sizing:border-box;border-radius:6px;padding:20px 20px 16px;box-shadow:0 18px 50px rgba(0,0,0,.45);color:#2d2520;display:grid;gap:10px;animation:ltO .5s ease-out}@keyframes ltO{0%{transform:perspective(900px) rotateX(-82deg) translateY(-30px);opacity:0}100%{transform:none;opacity:1}}
.lt-p b{font-size:18px}.lt-p textarea,.lt-t{width:100%;box-sizing:border-box;border:0;background:repeating-linear-gradient(transparent 0 33px,rgba(90,70,50,.22) 33px 34px);font:700 17px/34px Cairo,system-ui,sans-serif;color:inherit;min-height:204px;padding:0 2px;resize:none;outline:none;border-radius:0}.lt-t{white-space:pre-wrap;overflow-wrap:anywhere;min-height:136px;max-height:52vh;overflow:auto}
.lt-r{display:flex;gap:10px;align-items:center;justify-content:space-between}.lt-r small{font-weight:700;opacity:.7}.lt-c{display:flex;gap:8px}.lt-c button{width:34px;height:34px;border-radius:50%;border:2px solid rgba(0,0,0,.18)}.lt-c button.on{border-color:#2d2520}
.lt-p .btn{margin:0;min-height:48px}.lt-l{display:grid;gap:8px;max-height:56vh;overflow:auto}.lt-l button{border:0;border-radius:12px;padding:12px;text-align:start;font:700 15px Cairo,system-ui,sans-serif;color:#2d2520;background:rgba(255,255,255,.65)}.lt-l small{display:block;opacity:.65;font-weight:600}
@media (orientation:landscape) and (max-height:520px){.lt-p{width:min(80vw,620px);padding:12px 18px}.lt-p textarea{min-height:102px}.lt-t{min-height:68px}}`;

export function initLetters(ctx) {
  const { net, scene, world, toast, sfx, notes, esc } = ctx, uid = () => net.uid || 'me', me = () => ctx.me(), st = () => ctx.state(), now = () => net.now(), wait = ms => new Promise(r => setTimeout(r, ms)), A = (id, label, x = {}) => ({ id, label, dl: 'l', ...x });
  let M = {}, loaded = false, el = null, flow = 0, mate = null, V = null, col = 0, draft = '', tk = 0;
  const list = () => Object.entries(M || {}).filter(([, v]) => v && v.x).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.t - a.t), forMe = v => v.by !== uid() && (v.to === uid() || (v.tn && v.tn === ctx.myName())), mine = v => v.by === uid() || (v.n === ctx.myName() && !forMe(v)), unread = () => list().filter(v => forMe(v) && !v.r).reverse(), olds = () => list().filter(v => mine(v) || (forMe(v) && v.r));   // بالاسم كمان عشان لو غيّر الموبايل
  net.on('mail', v => {
    const o = M; M = v || {}; const first = !loaded; loaded = true;
    for (const [id, x] of Object.entries(M)) { if (!x) continue; if (forMe(x) && !x.r && !(o && o[id])) { if (!first) { sfx('msgIn'); toast(`${x.n} ${x.g === 'f' ? 'سابتلك' : 'سابلك'} جواب في صندوق البريد 💌`, 4000); } } if (!first && mine(x) && x.r && o && o[id] && !o[id].r) toast(`${nameOf(x.to, x.tn)} ${gOf(x.to) === 'f' ? 'قرت' : 'قرا'} جوابك 💌`, 3500); }
  });
  // اسم التاني حتى وهو مش أونلاين
  const nameOf = (u, n) => ctx.others().get(u)?.data?.name || n || (mate && mate.u === u && mate.n) || 'حبيبك', gOf = u => ctx.others().get(u)?.data?.g || (mate && mate.u === u && mate.g);
  let all = [], whoT = 0;
  async function who() {
    const L = new Map(); try { for (const [u, d] of Object.entries(await net.once('players') || {})) { if (u === uid() || !d || !d.name || d.name === ctx.myName()) continue; const o = L.get(d.name); if (!o || (d.t || 0) > o.t) L.set(d.name, { u, n: d.name, g: d.g, t: d.t || 0 }); } } catch { }
    for (const [u, o] of ctx.others()) if (o.data?.on && o.data.name && o.data.name !== ctx.myName()) L.set(o.data.name, { u, n: o.data.name, g: o.data.g, t: Infinity });
    all = [...L.values()].sort((a, b) => b.t - a.t).slice(0, K.fr ? 5 : 1); mate = all[0] || null; return mate;
  }

  /* ---------- الصندوق والعلم ---------- */
  function build() {
    const it = world.items.mailbox; if (!it || V) return; const F = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: '#f2b91d', roughness: .5 }), a = new THREE.Mesh(new THREE.BoxGeometry(.012, .20, .022), red), b = new THREE.Mesh(new THREE.BoxGeometry(.012, .07, .10), red); a.position.y = .10; b.position.set(0, .175, .05); F.add(a, b); F.position.set(it.x - .162, 1.2, it.z + .02); F.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.noBatch = 1; o.userData.item = 'mailbox'; world.pickables.push(o); } }); world.root.add(F);
    const E = envelope(); E.position.set(it.x, 1.13, it.z - .236); E.rotation.set(-.25, Math.PI, .06); E.visible = false; world.root.add(E); E.traverse(o => { if (o.isMesh) { o.userData.item = 'mailbox'; world.pickables.push(o); } }); V = { F, E, k: 0 };
  }
  function envelope() {
    const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: '#fbf6ea', roughness: .85 }), r = new THREE.MeshStandardMaterial({ color: '#c23a4a', roughness: .5 }), b = new THREE.Mesh(new THREE.BoxGeometry(.17, .115, .006), w), s = new THREE.Shape(); s.moveTo(-.085, .0575); s.lineTo(.085, .0575); s.lineTo(0, -.012); s.closePath(); const f = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: '#f1e7d2', roughness: .9, side: THREE.DoubleSide })); f.position.z = .0036; const h = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .004, 16).rotateX(Math.PI / 2), r); h.position.set(0, -.008, .005); g.add(b, f, h); g.traverse(o => { o.userData.noBatch = 1; o.castShadow = true; }); return g;
  }

  /* ---------- الظرف والورقة في إيده ---------- */
  const FRONT = new Set(['idle', 'walk', 'hand']), H = new Map(), _f = new THREE.Vector3(), _l = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Vector3();
  function held(c, k) {
    let o = H.get(c); if (!k || !c.root.visible || !c.model || !c.grab) { if (o) o.visible = false; return; }
    if (!o) { o = new THREE.Group(); const p = new THREE.Mesh(new THREE.PlaneGeometry(.18, .24), new THREE.MeshStandardMaterial({ map: lines(), side: THREE.DoubleSide, roughness: .95 })); p.castShadow = true; o.add(envelope(), p); scene.add(o); H.set(c, o); }
    const env = k === 'env'; o.visible = true; o.children[0].visible = env; o.children[1].visible = !env; c.root.updateMatrixWorld(true);
    _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); const ch = c.model.getObjectByName('Bip01_Spine2').getWorldPosition(_p).addScaledVector(_f, env ? .30 : .33); if (env) ch.addScaledVector(_l, -.15).y -= .12;
    for (const [s, g] of env ? [['R', -1]] : [['L', 1], ['R', -1]]) c.grab(s, _q.copy(ch).addScaledVector(_l, g * (env ? .06 : .095)).add({ x: 0, y: -.045, z: 0 }), new THREE.Vector3().copy(_f).multiplyScalar(.6).addScaledVector(_l, -g * .5).add({ x: 0, y: .5, z: 0 }), new THREE.Vector3().copy(_l).multiplyScalar(-g), new THREE.Vector3().copy(_l).multiplyScalar(g * .7).add({ x: 0, y: -.7, z: 0 }), .55);
    if (!env) c.lean('Bip01_Head', _f, .16); o.position.copy(ch).addScaledVector(_f, .01); o.position.y += .02; o.rotation.set(-.55, c.yaw + Math.PI, 0, 'YXZ');
  }
  let lt = null;
  function lines() { if (lt) return lt; const cv = document.createElement('canvas'); cv.width = 96; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#fbf4e4'; x.fillRect(0, 0, 96, 128); x.strokeStyle = '#4a5a86'; x.lineWidth = 1.6; for (let i = 0; i < 7; i++) { x.beginPath(); const y = 24 + i * 13, e = 10 + (i % 3) * 9; for (let q = 86; q > e; q -= 3) x.lineTo(q, y + Math.sin(q * 1.7 + i) * 2.4); x.stroke(); } lt = new THREE.CanvasTexture(cv); lt.colorSpace = THREE.SRGBColorSpace; return lt; }

  // مكان فاضي قدام الصندوق (محدش يقف جوه حد)
  const spot = () => { const it = world.items.mailbox, s = it.spots[0], free = x => ctx.allChars().every(c => c === me() || !c.root.visible || Math.hypot(c.pos.x - x, c.pos.z - s.az) > .6), d = [0, -.62, .62, -1.1, 1.1].find(d => free(s.ax + d)) || 0; return [s.ax + d, s.az]; };

  /* ---------- الورقة على الشاشة ---------- */
  function close() { el && el.remove(); el = null; }
  function sheet(html, c = 0) { if (!document.getElementById('ltCss')) { const s = document.createElement('style'); s.id = 'ltCss'; s.textContent = CSS; document.head.appendChild(s); } close(); el = document.createElement('div'); el.className = 'lt'; el.innerHTML = `<div class="lt-p" style="background:${PAPER[c][0]}">${html}</div>`; document.body.appendChild(el); sfx('cloth', { vol: .4 }); return el; }
  function write() {
    if (!mate) return who().then(m => m ? write() : toast('محدش دخل البيت معاك لسه. أول ما حد يدخل تقدر تبعتله جواب', 3200));
    const h = sheet(`<b>إلى ${esc(mate.n)}</b><textarea maxlength="${MAX}" placeholder="${ctx.myG() === 'f' ? 'اكتبي' : 'اكتب'} اللي في قلبك…"></textarea><div class="lt-r"><div class="lt-c">${PAPER.map(([p], i) => `<button data-c="${i}" class="${i === col ? 'on' : ''}" style="background:${p}" aria-label="لون الورقة"></button>`).join('')}</div><small></small></div><button class="btn primary" data-s disabled>حطّه في الظرف 💌</button><button class="btn" data-x>مش دلوقتي</button>`, col), T = h.querySelector('textarea'), n = h.querySelector('small'), s = h.querySelector('[data-s]'), up = () => { draft = T.value; n.textContent = `${draft.length} من ${MAX}`; s.disabled = !draft.trim(); }; T.value = draft; up(); T.oninput = up; for (const k of ['keydown', 'keyup']) T.addEventListener(k, e => e.stopPropagation());
    h.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { col = +b.dataset.c; h.querySelector('.lt-p').style.background = PAPER[col][0]; h.querySelectorAll('[data-c]').forEach(q => q.classList.toggle('on', q === b)); }); h.querySelector('[data-x]').onclick = () => { sfx('click'); close(); }; s.onclick = () => { const x = T.value.trim(); if (!x) return; sfx('cloth', { vol: .6 }); close(); post(x); };
  }
  async function post(x) {
    const it = world.items.mailbox, to = mate, c = col, tok = ++flow; if (st().hold) { draft = x; return toast('إيدك مشغولة، سيب اللي معاك الأول ✋', 2400); } ctx.publish({ hold: 'env' });
    const drop = async () => { const m = me(); m.face(it.x, it.z); m.act('take'); ctx.publish({ act: 'take', obj: null, face: [it.x, it.z] }); await wait(1100); if (tok !== flow) return ctx.publish({ hold: null }); ctx.publish({ hold: null }); sfx('latch', { at: { x: it.x, z: it.z } }); const id = now().toString(36) + Math.random().toString(36).slice(2, 5); draft = ''; await net.set('mail/' + id, { to: to.u, tn: to.n, by: uid(), n: ctx.myName(), g: ctx.myG(), x: x.slice(0, MAX), c, t: now() }); ctx.goIdle(); toast(`الجواب في الصندوق والعلم مرفوع. ${to.g === 'f' ? 'هتلاقيه' : 'هيلاقيه'} ${esc(to.n)} أول ما ${to.g === 'f' ? 'تيجي' : 'ييجي'} 💌`, 3800); ctx.reward({ xp: 8, love: 1 }); ctx.mem('letter1', 'أول جواب بينكم 💌'); const old = list().slice(60); for (const o of old) net.set('mail/' + o.id, null); };
    ctx.walkTo(...spot(), drop);
  }
  function take() {
    const L = unread(), v = L[0], it = world.items.mailbox, tok = ++flow; if (!v) return; if (st().hold) return toast('إيدك مشغولة، سيب اللي معاك الأول ✋', 2400);
    ctx.walkTo(...spot(), async () => { const m = me(); m.face(it.x, it.z); m.act('take'); ctx.publish({ act: 'take', obj: null, face: [it.x, it.z] }); await wait(1000); if (tok !== flow) return; sfx('latch', { at: { x: it.x, z: it.z } }); ctx.goIdle(); ctx.publish({ hold: 'env' }); await wait(1100); if (tok !== flow) return ctx.publish({ hold: null }); sfx('cloth', { vol: .7 }); ctx.publish({ hold: 'ltr' }); await wait(900); read(v, 1); if (!v.r) net.set('mail/' + v.id + '/r', now()); });
  }
  const when = t => new Date(t).toLocaleString('ar-EG', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
  function read(v, fresh) {
    const own = mine(v), h = sheet(`<b>${own ? `جوابك لـ${esc(nameOf(v.to, v.tn))}` : `من ${esc(v.n)}`}</b><div class="lt-t"></div><div class="lt-r"><small>${when(v.t)}</small><small>${own ? (v.r ? 'اتقرا' : 'لسه متقراش') : ''}</small></div>${own ? '' : `<button class="btn primary" data-a>${ctx.myG() === 'f' ? 'ردّي' : 'رد'} بجواب ✍️</button>`}<button class="btn" data-x>${fresh ? 'احتفظ بيه' : 'رجوع'}</button>`, clampC(v.c)); h.querySelector('.lt-t').textContent = v.x; const off = () => { close(); if (st().hold === 'ltr') ctx.publish({ hold: null }); };
    h.querySelector('[data-x]').onclick = () => { sfx('click'); off(); if (!fresh) box(); }; const a = h.querySelector('[data-a]'); if (a) a.onclick = () => { sfx('pop'); off(); mate = { u: v.by, n: v.n, g: v.g }; write(); };
  }
  const clampC = c => (c > 0 && c < PAPER.length ? c | 0 : 0);
  function box() {
    const L = olds(); if (!L.length) return; const h = sheet(`<b>الجوابات اللي بينكم</b><div class="lt-l">${L.map((v, i) => `<button data-i="${i}" style="background:${PAPER[clampC(v.c)][0]}">${mine(v) ? `إلى ${esc(nameOf(v.to, v.tn))}` : `من ${esc(v.n)}`}<small>${esc(v.x.slice(0, 46))}${v.x.length > 46 ? '…' : ''}</small></button>`).join('')}</div><button class="btn" data-x>قفل</button>`);
    h.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { sfx('click'); read(L[+b.dataset.i]); }); h.querySelector('[data-x]').onclick = () => { sfx('click'); close(); };
  }

  return {
    get on() { return !!el; },
    menu(item) { if (item.id !== 'mailbox') return []; if (performance.now() - whoT > 20e3) { whoT = performance.now(); who(); } const U = unread(), L = olds(); return [...(U.length ? [A('l:take', `هات جواب ${esc(U[0].n)} 💌${U.length > 1 ? ` (${U.length} جوابات)` : ''}`)] : []), ...(all.length ? all : [null]).map((m, i) => A('l:write:' + i, `اكتب جواب${m ? ` لـ${esc(m.n)}` : ''} ✍️`)), ...(L.length ? [A('l:box', `الجوابات القديمة 📬`)] : [])]; },
    act(a) { if (a.id === 'l:take') return take(); if (a.id.startsWith('l:write')) { const m = all[+a.id.slice(8)]; if (m && mate && m.u !== mate.u) draft = ''; if (m) mate = m; return write(); } if (a.id === 'l:box') return box(); },
    update(dt) { if ((tk -= dt) <= 0) { tk = .5; build(); const n = unread().length; if (V) V.E.visible = list().some(v => !v.r); notes.set('mail', n && ctx.place() === 'home' ? { ic: '💌', t: n > 1 ? `عندك ${n} جوابات` : `جواب من ${unread()[0].n}`, more: 'مستنيك في صندوق البريد اللي في الجنينة جنب البوابة' } : null); if (el && ctx.place() !== 'home') close(); if (performance.now() - whoT > 60e3) { whoT = performance.now(); who(); } } if (V) { const up = V.E.visible ? 1 : 0; V.k += (up - V.k) * Math.min(1, dt * 5); V.F.rotation.x = (1 - V.k) * -Math.PI / 2; }
      if (ctx.place() === 'home') for (const c of ctx.allChars()) { const u = ctx.uidOf(c), h = c === me() ? st().hold : ctx.others().get(u)?.data?.hold, k = (h === 'env' || h === 'ltr') && FRONT.has(c.mode) ? h : null; if (k || H.has(c)) held(c, k); } else for (const o of H.values()) o.visible = false; },
    ownProp: t => t === 'ltr' || t === 'env', envelope, _t: { list, unread, write, read, box, get M() { return M; } },
  };
}
