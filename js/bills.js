// 🧾 مصاريف البيت (نسخة 157): عداد كهربا ومية وغاز بيلفّوا بجد حسب اللي شغال دلوقتي، وأول كل شهر الفاتورة تنزل في صندوق البريد
// مع الإيجار. لو اتأخرت بييجي إنذار على باب البيت، ولو اتسابت بعده النور يقطع لحد ما تتدفع.
// العدّ على أيام اللعب بس، ومفيش غياب بيعمل دين. الدفع مرة واحدة حتى لو انتو الاتنين دوستوا مع بعض (sim.js للحساب).
import * as THREE from 'three';
import { addUse, makeBill, billStage, cairo, clamp, BILL, USEH } from './sim.js?v=222';

const MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const monName = id => MN[+String(id).slice(5, 7) - 1] || '';
const WATER = new Set(['shower', 'shampoo', 'rinse', 'dishes', 'wash', 'brush', 'handwash', 'fill', 'water', 'washplate']);
const wait = ms => new Promise(r => setTimeout(r, ms));
const FRONT = new Set(['idle', 'walk', 'hand']);

export function initBills(ctx) {
  const { net, scene, world, toast, sfx, notes } = ctx;
  const now = () => net.now(), uid = () => net.uid || 'me', me = () => ctx.me(), st = () => ctx.state();
  let B = null, loaded = false, acc = { el: 0, w: 0, g: 0, lk: 0, ms: 0 }, rate = { el: 0, w: 0, g: 0 }, total = { el: 0, w: 0, g: 0 }, cut = false, tk = 0, flow = 0, built = false, seen = {};
  net.on('daily/bill', v => { B = v || {}; loaded = true; });
  const due = () => Object.values((B && B.due) || {}).filter(b => b && !b.pay).sort((a, b) => a.t - b.t);
  const online = () => [uid(), ...[...ctx.others().entries()].filter(([, o]) => o.data?.on && (o.data.place || 'home') === 'home').map(([u]) => u)].sort();
  const isHost = () => ctx.place() === 'home' && ctx.inGame() && online()[0] === uid();

  /* ================= إيه اللي شغال دلوقتي ================= */
  function usage() {
    const R = ctx.rooms(), S = ctx.shop(), on = [], u = { el: 0, w: 0, g: 0, lk: 0, on };
    if (!cut) {
      const n = R ? ['liv', 'kit', 'bed', 'bath', 'baby', 'out', 'fairy', 'lampL', 'lampR'].filter(k => R.get(k)).length : 0;
      const lit = ctx.night() ? n : 0; u.el += USEH.fridge + lit * USEH.lamp; if (lit) on.push(lit === 1 ? 'لمبة' : lit === 2 ? 'لمبتين' : `${lit} لمبات`);
      if (ctx.tvOn()) { u.el += USEH.tv; on.push('التلفزيون'); }
      if (S && S.psOn()) { u.el += USEH.ps; on.push('البلايستيشن'); }
      if (S && S.acOn()) { u.el += USEH.ac; on.push('التكييف'); }
    }
    let wat = 0, gas = 0;
    for (const c of ctx.allChars()) { if (!c.root.visible) continue; if (WATER.has(c.mode)) wat++; if (c.mode === 'laundry' && c.pose) { u.el += USEH.washer; wat++; } if (c.mode === 'brew') gas++; if (['shower', 'shampoo', 'rinse'].includes(c.mode)) gas += USEH.heater / USEH.gas; }
    if (ctx.potOn()) gas++;
    if (wat) { u.w += wat * USEH.water; on.push('المية'); } if (gas) { u.g += gas * USEH.gas; on.push('الغاز'); }
    const dr = ctx.leak ? ctx.leak() : 0; if (dr) { u.w += dr * USEH.drip; u.lk = dr * USEH.drip; on.push('الحنفية اللي بتنقّط'); }
    return u;
  }
  async function flush() {
    if (!(acc.ms > 0)) return; const a = acc, H = a.ms / 3600e3; acc = { el: 0, w: 0, g: 0, lk: 0, ms: 0 }; const t = now(), c = cairo(t);
    let made = null;
    await net.tx('daily/bill', cur => {
      cur = cur || {}; let q = cur.cur || null; made = null; const o = { ...cur, due: { ...(cur.due || {}) } };
      if (q && q.mon && q.mon !== c.mon) {   // أول الشهر: الفاتورة بتتقفل
        const b = makeBill(q, t); if (b.sum > 0 && !(o.due[b.id])) { o.due[b.id] = b; made = b; } q = null;
        const ids = Object.keys(o.due).sort(); while (ids.length > 4) { const k = ids.shift(); if (o.due[k].pay) delete o.due[k]; else break; }
      }
      o.cur = addUse(q, { el: a.el / H, w: a.w / H, g: a.g / H, lk: a.lk / H }, a.ms, c.day, c.mon);
      const m = cur.m || { el: 1840, w: 312, g: 96 }; o.m = { el: +(m.el + a.el * 1.6 + .001).toFixed(3), w: +(m.w + a.w * .25).toFixed(3), g: +(m.g + a.g * .3).toFixed(3) };
      return o;
    });
    if (made) toast(`📬 فاتورة ${monName(made.id)} وصلت في صندوق البريد`, 4500);
  }

  /* ================= الدفع ================= */
  const canPay = b => (ctx.eco().coins || 0) >= b.sum;
  const half = b => Math.min(Math.ceil(b.sum / 2), ctx.eco().coins || 0);
  async function pay(id, part) {
    const b = B && B.due && B.due[id]; if (!b || b.pay || (net.no && net.no())) return;
    const amt = part ? half(b) : b.sum; if (part ? amt < 10 : !canPay(b)) return toast(`محتاجين ${b.sum} ج، ومعاكم ${ctx.eco().coins || 0} ج. ممكن تدفعوا نصها دلوقتي`, 4000);
    const m = me(); if (FRONT.has(m.mode)) { m.typing = 1; setTimeout(() => (m.typing = 0), 2400); }
    // بنحجز الفاتورة الأول (واحد بس بينجح)، وبعدين الفلوس، ولو الفلوس مكفتش بنرجّعها زي ما كانت
    const pid = uid() + ':' + Math.random().toString(36).slice(2, 7);
    const r = await net.tx('daily/bill/due/' + id, cur => !cur || cur.pay ? undefined : { ...cur, pay: { by: ctx.myName(), t: now(), id: pid, amt } });
    if (!r.committed) return toast('اتدفعت خلاص ✅');
    const e = await net.tx('eco', cur => cur && (cur.coins || 0) >= amt ? { ...cur, coins: cur.coins - amt } : undefined);
    if (!e.committed) { await net.tx('daily/bill/due/' + id, cur => { if (!cur || !cur.pay || cur.pay.id !== pid) return undefined; const o = { ...cur }; delete o.pay; return o; }); return toast('الفلوس مكفتش 😅'); }
    if (part) await net.tx('daily/bill/cur', cur => ({ mon: cairo(now()).mon, el: 0, w: 0, g: 0, days: 0, last: '', ...(cur || {}), old: ((cur && cur.old) || 0) + (b.sum - amt) }));
    ctx.payAnim(amt); sfx('cash'); toast(part ? `دفعتوا ${amt} ج، والباقي ${b.sum - amt} ج على الشهر الجاي 🧾` : `فاتورة ${monName(id)} اتدفعت ✅ -${amt} ج`, 3500);
    const p = ctx.partnerHere(); if (p) net.event(p.uid, { type: 'dl', k: 'paid', name: ctx.myName(), g: ctx.myG(), m: id, amt });
    if (st().hold === 'bill') ctx.publish({ hold: null });
  }
  function sheet(b) {
    const L = (ic, n, v, x) => v ? `<div class="bl"><span>${ic} ${n}${x ? `<small>${x}</small>` : ''}</span><b>${v} ج</b></div>` : '';
    ctx.modal(`<div class="billp"><h3>فاتورة ${monName(b.id)}</h3><small class="bs">عن ${b.days} ${b.days > 2 && b.days < 11 ? 'أيام' : 'يوم'} في البيت</small>
      ${L('🏠', 'الإيجار', b.rent)}${L('⚡', 'الكهربا', b.el, 'نور وتلفزيون وتكييف')}${L('💧', 'المية', b.w, b.lk > 1 ? `منهم ${b.lk} ج من الحنفية اللي بتنقّط` : '')}${L('🔥', 'الغاز', b.g, 'طبخ ومية سخنة')}${L('↩️', 'باقي الشهر اللي فات', b.old)}
      <div class="bl tot"><span>المجموع</span><b>${b.sum} ج</b></div>
      ${b.pay ? `<p class="bok">اتدفعت ✅ ${ctx.esc(b.pay.by || '')}</p>` : `<button class="btn primary" data-pay="${b.id}">ادفع ${b.sum} ج</button><button class="btn" data-half="${b.id}">ادفع ${half(b)} ج والباقي الشهر الجاي</button>`}</div>`);
    const q = document.querySelector('#modal .billp'); q && (q.onclick = e => { const p = e.target.closest('[data-pay]'), h = e.target.closest('[data-half]'); if (!p && !h) return; document.getElementById('modal').classList.add('hide'); pay((p || h).dataset.pay || h.dataset.half, !p); });
  }

  /* ================= الشكل ================= */
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });
  const box = (g, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const cyl = (g, r, h, m, x = 0, y = 0, z = 0, rx = 0, n = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, n), m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };
  function screen(w, h, bg, fg) {
    const cv = document.createElement('canvas'); cv.width = 160; cv.height = Math.round(160 * h / w); const x = cv.getContext('2d'), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; let last = null;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
    m.userData.draw = (txt, unit) => { if (txt === last) return; last = txt; x.fillStyle = bg; x.fillRect(0, 0, cv.width, cv.height); const n = txt.length, cw = cv.width / (n + .4); for (let i = 0; i < n; i++) { x.fillStyle = i >= n - 1 ? '#b3312a' : '#15181d'; x.fillRect(cw * (i + .2) + 1, cv.height * .16, cw - 3, cv.height * .68); x.fillStyle = fg; x.font = `700 ${Math.round(cw * 1.05)}px monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt[i], cw * (i + .7), cv.height * .52); } t.needsUpdate = true; };
    return m;
  }
  const V = {};
  function build() {
    if (built || !world.items.fuse || !ctx.frontMesh()) return; built = true;
    const add = (g, x, z, ry, def, foot = null) => { const pre = world.keyPrefix; world.keyPrefix = 'dl_mt_' + (def ? def.id : ''); world.add(g, x, z, ry, foot, def); world.keyPrefix = pre; return g; };
    // الكهربا: شاشة أرقام وقرص بيلف جوه إزاز على نفس العداد القديم
    const F = world.items.fuse, e = new THREE.Group();
    box(e, .32, .1, .03, M('#e9e6dc'), 0, 1.45, .088); V.el = screen(.27, .07, '#d9d5c8', '#f3f3ee'); V.el.position.set(0, 1.45, .105); e.add(V.el);
    box(e, .3, .16, .03, M('#e9e6dc'), 0, 1.13, .083); V.disc = cyl(e, .075, .008, M('#b9bec4', { metalness: .85, roughness: .25 }), 0, 1.13, .1, 0, 28); box(V.disc, .02, .009, .012, M('#c0392b'), 0, .0005, .07);
    const gl = box(e, .26, .13, .1, new THREE.MeshStandardMaterial({ color: '#dff1ff', transparent: true, opacity: .16, roughness: .05 }), 0, 1.13, .11); gl.castShadow = false;
    e.position.copy(F.obj.position); e.rotation.copy(F.obj.rotation); world.root.add(e); { const w = world.walls.find(q => q.ax === 'x' && q.pos === 6 && Math.abs(q.mesh.position.x - F.x) < q.mesh.geometry.parameters.width / 2); w && w.kids.push(e); } e.traverse(o => { if (o.isMesh) { o.userData.item = 'fuse'; world.pickables.push(o); } });
    // المية: عداد نحاس بعقرب على ماسورة نازلة في الأرض
    const w = new THREE.Group(), pipe = M('#8d9aa3', { metalness: .6, roughness: .35 }), brass = M('#b08a3a', { metalness: .7, roughness: .35 });
    cyl(w, .022, .5, pipe, -.2, .2, 0); cyl(w, .022, .5, pipe, .2, .2, 0); const hz = cyl(w, .022, .4, pipe, 0, .44, 0); hz.rotation.z = Math.PI / 2;
    cyl(w, .1, .1, brass, 0, .44, .02, Math.PI / 2, 26); cyl(w, .088, .012, M('#f5f7f8'), 0, .44, .074, Math.PI / 2, 26); V.w = screen(.09, .032, '#e7ebee', '#ffffff'); V.w.position.set(0, .468, .082); w.add(V.w);
    V.ndl = new THREE.Group(); box(V.ndl, .006, .05, .004, M('#c0392b'), 0, .02, 0); V.ndl.position.set(0, .415, .085); w.add(V.ndl); cyl(w, .03, .02, M('#2b6cb0'), .2, .47, 0);
    add(w, 3.75, 6.5, 0, { id: 'mwater', name: 'عداد المية 💧', actions: [], spots: [{ az: .7, ry: Math.PI }] });
    // الغاز: صندوق أصفر بأرقام
    const g = new THREE.Group(), y = M('#e0a92e', { roughness: .45 }); cyl(g, .018, .36, y, -.1, .16, 0); cyl(g, .018, .36, y, .1, .16, 0); box(g, .3, .26, .16, M('#d8d9d6', { metalness: .2 }), 0, .45, 0); box(g, .24, .07, .01, M('#23272d'), 0, .49, .082); V.g = screen(.2, .05, '#cfd3d1', '#ffffff'); V.g.position.set(0, .49, .089); g.add(V.g); box(g, .06, .02, .05, y, .1, .6, 0);
    add(g, 4.6, 6.5, 0, { id: 'mgas', name: 'عداد الغاز 🔥', actions: [], spots: [{ az: .7, ry: Math.PI }] });
    // الظرف في صندوق البريد، والعلم الأصفر بيقف
    const mb = world.items.mailbox; V.env = new THREE.Group(); box(V.env, .16, .11, .01, M('#fbfaf4', { roughness: .8 }), 0, 0, 0); box(V.env, .05, .03, .012, M('#c0392b'), .045, .025, 0); V.env.position.set(mb.x, 1.13, mb.z - .235); V.env.rotation.set(-.25, 0, .08); V.env.visible = false; world.root.add(V.env); V.env.traverse(o => { if (o.isMesh) { o.userData.item = 'mailbox'; world.pickables.push(o); } });
    // ورقة الإنذار الحمرا جنب باب البيت
    const cv = document.createElement('canvas'); cv.width = 200; cv.height = 270; const x = cv.getContext('2d'); x.fillStyle = '#fdf6ee'; x.fillRect(0, 0, 200, 270); x.fillStyle = '#c62828'; x.fillRect(0, 0, 200, 70); x.fillStyle = '#fff'; x.font = '800 44px Cairo, sans-serif'; x.textAlign = 'center'; x.fillText('إنذار', 100, 50); x.fillStyle = '#2b2b2b'; x.font = '700 23px Cairo, sans-serif'; ['فاتورة البيت متأخرة', 'ادفعوها قبل ما', 'النور يتقطع'].forEach((l, i) => x.fillText(l, 100, 112 + i * 36)); x.fillStyle = '#c62828'; x.beginPath(); x.arc(150, 232, 22, 0, 7); x.lineWidth = 4; x.strokeStyle = '#c62828'; x.stroke();
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; V.warn = new THREE.Mesh(new THREE.PlaneGeometry(.26, .35), new THREE.MeshStandardMaterial({ map: tx, roughness: .9 })); V.warn.position.set(-4, 1.62, 6.12); V.warn.visible = false;
    const dr = ctx.frontMesh(); dr.add(V.warn); V.warn.position.set(.5, 1.42, .075);
    V.warn.userData.item = 'billwarn'; world.pickables.push(V.warn); world.items.billwarn = { id: 'billwarn', name: 'إنذار الفاتورة 🧾', actions: [], spots: [{ ax: -3.95, az: 7.4 }], x: -4, z: 6.1, ry: 0, dyn: true, obj: V.warn };
  }
  const f0 = (n, k = 5) => String(Math.floor(n)).padStart(k, '0').slice(-k);
  function spin(dt) {
    if (!V.el) return;
    V.disc.rotation.y += dt * clamp(rate.el * 1.4, 0, 9); V.ndl.rotation.z -= dt * clamp(rate.w * .55, 0, 9);
    const m = (B && B.m) || { el: 1840, w: 312, g: 96 }; total.el += rate.el * 1.6 * dt / 3600; total.w += rate.w * .25 * dt / 3600; total.g += rate.g * .3 * dt / 3600;
    for (const k of ['el', 'w', 'g']) { if (Math.abs(total[k] - m[k]) > 3) total[k] = m[k]; }
    V.el.userData.draw(f0(total.el * 10, 6)); V.w.userData.draw(f0(total.w * 10, 5)); V.g.userData.draw(f0(total.g * 10, 5));
  }

  /* ================= القوايم ================= */
  const A = (id, label, x = {}) => ({ id, label, dl: 'b', ...x });
  const est = k => { const c = B && B.cur; return c ? Math.round(c[k] || 0) : 0; };
  function menu(item) {
    const D = due();
    if (item.id === 'fuse' && !cut && ctx.powerOut()) return []; if (item.id === 'fuse') { const u = usage(), l = u.on.filter(x => x !== 'المية' && x !== 'الغاز' && !/حنفية/.test(x)); return [A('b:x', cut ? 'مقطوع لحد ما تدفعوا الفاتورة 🔌' : `الشهر ده: ${est('el')} ج · ${l.length ? 'شغال: ' + l.join(' و') : 'التلاجة بس شغالة'}`, { disabled: true }), ...(cut && D[0] ? [A('b:open', `ادفع فاتورة ${monName(D[0].id)} 🧾`)] : [])]; }
    if (item.id === 'mwater') return [A('b:x', `الشهر ده: ${est('w')} ج${ctx.leak && ctx.leak() ? ' · بيلف لوحده! في حنفية بتنقّط 💧' : rate.w ? ' · المية مفتوحة' : ' · واقف'}`, { disabled: true })];
    if (item.id === 'mgas') return [A('b:x', `الشهر ده: ${est('g')} ج${rate.g ? ' · في نار أو سخان شغال' : ' · واقف'}`, { disabled: true })];
    if (item.id === 'mailbox') return D.length ? D.map(b => A('b:take:' + b.id, `هات فاتورة ${monName(b.id)} (${b.sum} ج) ✉️`)) : [A('b:x', `مفيش جوابات. الفاتورة الجاية أول ${MN[cairo(now()).m % 12]}`, { disabled: true })];
    if (item.id === 'billwarn') return D.map(b => A('b:open', `شوف فاتورة ${monName(b.id)} 🧾`));
    return [];
  }
  function act(a) {
    const id = a.id, D = due(), tok = ++flow;
    if (id === 'b:open') return D[0] && sheet(D[0]);
    if (id.startsWith('b:take:')) {
      const b = B.due[id.slice(7)], it = world.items.mailbox, s = it.spots[0]; if (!b) return; if (st().hold) return toast('إيدك مشغولة ✋');
      ctx.walkTo(s.ax, s.az, async () => { const m = me(); m.face(it.x, it.z); m.act('take'); ctx.publish({ act: 'take', obj: null, face: [it.x, it.z] }); await wait(1000); if (tok !== flow) return; sfx('cloth', { vol: .6 }); ctx.goIdle(); ctx.publish({ hold: 'bill' }); await wait(1300); if (tok !== flow) return; sheet(b); setTimeout(() => { if (st().hold === 'bill') ctx.publish({ hold: null }); }, 25000); });
    }
  }
  // الورقة في إيده وهو بيقراها
  const papers = new Map(), _f = new THREE.Vector3(), _l = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Vector3();
  function paper(c, on) {
    let o = papers.get(c); if (!on || !c.root.visible || !c.model || !c.grab) { if (o) o.visible = false; return; }
    if (!o) { const cv = document.createElement('canvas'); cv.width = 96; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 96, 128); x.fillStyle = '#c0392b'; x.fillRect(8, 8, 80, 14); x.fillStyle = '#9aa0a6'; for (let i = 0; i < 6; i++) x.fillRect(12, 34 + i * 13, 72 - i % 3 * 14, 5); x.fillStyle = '#222'; x.fillRect(40, 112, 44, 8); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; o = new THREE.Mesh(new THREE.PlaneGeometry(.19, .25), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .95 })); o.castShadow = true; scene.add(o); papers.set(c, o); }
    o.visible = true; _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); _l.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); c.root.updateMatrixWorld(true);
    const ch = c.model.getObjectByName('Bip01_Spine2').getWorldPosition(_p).addScaledVector(_f, .33); ch.y += .0;
    for (const [s, g] of [['L', 1], ['R', -1]]) c.grab(s, _q.copy(ch).addScaledVector(_l, g * .1).add({ x: 0, y: -.04, z: 0 }), new THREE.Vector3().copy(_f).multiplyScalar(.6).addScaledVector(_l, -g * .5).add({ x: 0, y: .5, z: 0 }), new THREE.Vector3().copy(_l).multiplyScalar(-g), new THREE.Vector3().copy(_l).multiplyScalar(g * .7).add({ x: 0, y: -.7, z: 0 }), .55);
    c.lean('Bip01_Head', _f, .16); o.position.copy(ch).addScaledVector(_f, .01); o.position.y += .03; o.rotation.set(-.55, c.yaw + Math.PI, 0, 'YXZ'); o.rotation.order = 'YXZ';
  }
  function onEvent(ev) { if (ev.type === 'dl' && ev.k === 'paid') { toast(`${ev.name} ${ev.g === 'f' ? 'دفعت' : 'دفع'} فاتورة ${monName(ev.m)} 🧾 -${ev.amt} ج`, 3500); return true; } return false; }

  /* ================= كل شوية ================= */
  function tick(sec) {
    if (!ctx.inGame() || !loaded) return;
    const u = usage(); rate = u;
    if (isHost()) { acc.el += u.el * sec / 3600; acc.w += u.w * sec / 3600; acc.g += u.g * sec / 3600; acc.lk += u.lk * sec / 3600; acc.ms += sec * 1000; const c = cairo(now()); if (acc.ms > 100e3 || !(B.cur && B.cur.mon === c.mon && B.cur.last === c.day)) flush(); }
    const D = due(), b = D[0], s = billStage(b, now());
    if (s >= 1 && !b.wt && isHost()) net.tx(`daily/bill/due/${b.id}/wt`, cur => cur ? undefined : now()).then(r => r.committed && toast('📄 إنذار متعلّق على باب البيت: الفاتورة متأخرة', 4500));
    if (V.env) { V.env.visible = D.length > 0; V.warn.visible = s >= 1; }
    if ((s === 2) !== cut) { cut = s === 2; ctx.setCut(cut); if (cut) { sfx('switch'); toast('🔌 النور اتقطع عشان الفاتورة متدفعتش. ادفعوها ويرجع على طول', 5000); } else { sfx('powerOn'); toast('💡 النور رجع', 2500); } }
    const last = b ? cairo(b.t + BILL.warn * 864e5) : null;
    notes.set('bill', b ? { ic: cut ? '🔌' : s ? '📄' : '🧾', t: cut ? 'النور مقطوع' : s ? `إنذار: فاتورة ${monName(b.id)}` : `فاتورة ${monName(b.id)}: ${b.sum} ج`, more: cut ? `ادفعوا ${b.sum} ج والنور يرجع. لو الفلوس مش مكفية ادفعوا جزء والباقي الشهر الجاي.` : s ? 'متأخرة، ولو اتسابت النور هيتقطع. لسه قدامكم يوم على الأقل.' : `في صندوق البريد. ادفعوها براحتكم لحد ${last.d} ${MN[last.m - 1]}.`, btns: [['شوف وادفع', () => sheet(b)]], pri: cut ? 95 : s ? 50 : 20 } : null);
  }
  function update(dt) {
    build(); if ((tk += dt) > 2) { const s = tk; tk = 0; tick(s); }
    if (ctx.place() === 'home') { spin(dt); for (const c of ctx.allChars()) { const u = ctx.uidOf(c), h = c === me() ? st().hold : ctx.others().get(u)?.data?.hold; if (h === 'bill' || papers.has(c)) paper(c, h === 'bill' && FRONT.has(c.mode)); } }
  }
  addEventListener('pagehide', () => { if (acc.ms > 20e3) flush(); });
  return { menu, act, update, onEvent, ownProp: t => t === 'bill', cut: () => cut, block: it => { if (!cut || !it || !['tv', 'washer', 'microwave', 'micro', 'ac', 'ps', 'fridge0'].includes(it.id)) return false; toast('🔌 النور مقطوع، ادفعوا الفاتورة الأول', 2600); return true; }, _t: { get: () => B, usage, flush, due, pay, sheet, tick } };
}
