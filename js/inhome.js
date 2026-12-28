// 📞 الحموات وانتو في البيت (نسخة 187): الراضية بتبعت أكل على الباب، والزعلانة بتتصل تعاتب، وأول مرة بتعزمكم
import * as THREE from 'three';
import { CALL, LINES } from './intalk.js?v=226';
import { mine, callHer } from './inname.js?v=226';

const DAY = 864e5, HOMES = ['m', 'f'];
const DISH = { m: 'محشي وبطة', f: 'بشاميل وكفتة' };
export function initInhome(ctx) {
  const { net, world } = ctx, now = () => net.now(), R = {}, got = {}; let box = null, call = null, t0 = 0, T = 4, showing = '', busy = false;
  const g = () => ctx.myG(), nm = w => callHer(w, g()), pick = a => a[Math.random() * a.length | 0], hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const fm = t => (g() !== 'f' ? t : t.replace('يا ابني', 'يا بنتي').replace('يا ولد', 'يا بنت').replace(/يا حبيبي(?![ةتن])/g, 'يا حبيبتي'));
  const names = t => { const p = ctx.people(), M = p.find(x => x.g === 'm'), F = p.find(x => x.g === 'f'); return t.replace(/\{M\}/g, M?.name || 'حبيبي').replace(/\{F\}/g, F?.name || 'حبيبتي'); };
  const rate = (w, dl) => net.tx('inlr/' + w, c => ({ ...(c || {}), v: Math.max(0, Math.min(100, Math.round((c?.v ?? 55) + dl))), dl, dt: now(), why: '' }));
  for (const w of HOMES) net.on('inlr/' + w, v => { R[w] = v; got[w] = 1; });
  let hid = 0, lc = 0; const BT = {}; for (const w of HOMES) net.on(`inl/${w}/beat`, v => { BT[w] = v || 0; });
  net.on('inlbox', v => { box = v || null; draw(); }); net.on('inlcall', v => { const o = call; call = v || null; if (v) lc = now(); if (v && v.id !== o?.id && now() - v.t < 40000) ring(v); else if (!v && busy) closeIf(); });
  /* علبة الأكل على الباب */
  let mesh = null;
  function draw() {
    const live = box && now() - box.t < DAY && !(box.ate && box.ate[net.uid || 'me']); const key = live ? box.id : ''; if (key === showing) return; if (showing) world.removeItem('granbox'); showing = key; if (!live) return;
    if (!mesh) { const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .5 }); mesh = () => { const q = new THREE.Group(), add = (w, h, d, y, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.y = y; m.castShadow = true; q.add(m); }; add(.30, .11, .22, .055, '#dfe7ea'); add(.31, .025, .23, .122, '#c4473a'); add(.28, .10, .21, .185, '#e9e2cf'); add(.29, .025, .22, .247, '#3f7fa0'); add(.05, .30, .235, .15, '#c98a2a'); return q; }; }
    world.add(mesh(), -5.05, 7.05, .25, null, { id: 'granbox', name: `أكل من عند ${nm(box.w)}`, actions: [{ id: 'eat', label: `${g() === 'f' ? 'كُلي' : 'كُل'} من ${DISH[box.w]}`, il: 1 }], spots: [{ ax: .15, az: .7 }] });
    if (box.k === 'send' && now() - box.t < 3 * 36e5 && ctx.place() === 'home') { ctx.sfx('doorbell', { vol: .6 }); ctx.toast(`${nm(box.w)} بعتتلكم ${DISH[box.w]} على الباب`, 4500); }
  }
  function act(id, item) { const s = item.spots[0]; ctx.walkTo(s.ax, s.az, () => { const m = ctx.me(); m.face(item.x, item.z); m.act('eat'); ctx.publish({ act: 'eat', obj: null, face: [item.x, item.z] }); setTimeout(() => ctx.sfx('crunch', { vol: .5 }), 900); setTimeout(() => ctx.sfx('crunch', { vol: .5 }), 2600); setTimeout(() => { ctx.goIdle(); if (!box) return; net.set('inlbox/ate/' + (net.uid || 'me'), 1); box.ate = { ...(box.ate || {}), [net.uid || 'me']: 1 }; draw(); ctx.fed(60); ctx.reward({ xp: 8, love: 1 }, `تسلم إيد ${nm(box.w)}`); }, 4200); }); }
  /* المكالمة */
  const closeIf = () => { };
  function ring(c) {
    const forMe = c.to === (net.uid || 'me'); if (!forMe) { ctx.toast(`${nm(c.w)} بتكلّم ${ctx.nameOf(c.to) || 'حبيبك'} في التليفون`, 3500); return; } if (busy || ctx.place() !== 'home') return; busy = true;
    let n = 0; const rg = setInterval(() => { if (!busy || n++ > 6) { clearInterval(rg); return; } ctx.sfx('doorbell', { vol: .35 }); }, 1900); ctx.sfx('doorbell', { vol: .35 });
    const own = mine(c.w, g()), end = dl => { clearInterval(rg); busy = false; if (dl) rate(c.w, dl); net.set('inlcall', null); }, inv = c.k === 'inv', E = inv ? [[c.w === 'm' ? 'ألو يا حبايبي؟ عاملة محشي وبطة، والسفرة مفروشة. هتيجوا ولا آكله لوحدي؟' : 'ألو يا روح قلبي؟ وحشتوني أوي… عاملة بشاميل، تيجوا؟'], ['جايين حالًا', 'أيوه كده! ومتتأخروش عشان ميبردش', 3], ['بكرة إن شاء الله', 'بكرة بكرة… مستنياكم', 1], ['مشغولين النهارده', 'ماشي يا حبايبي، البيت بيتكم في أي وقت', 0]] : (() => { const q = pick(CALL[c.w]); return [[q[0]], ...q.slice(1)]; })();
    const ui = h => { ctx.modal(`<div class="incall" style="text-align:center"><div style="font-size:50px">📞</div>${h}</div>`); const B = document.getElementById('modalBody'), X = document.getElementById('modalClose'); X.style.display = 'none'; if (!hid) hid = setInterval(() => { if (!B.querySelector('.incall') || document.getElementById('modal').classList.contains('hide')) { clearInterval(hid); hid = 0; X.style.display = ''; } }, 250); return B; };
    let b = ui(`<h3 style="margin:4px 0 12px">${nm(c.w)} بتتصل</h3><button class="btn primary" data-a="1">رد</button><button class="btn" data-a="0" style="margin-top:8px">مش دلوقتي</button>`);
    b.onclick = e => { const x = e.target.closest('button[data-a]'); if (!x) return; ctx.sfx('click'); if (x.dataset.a === '0') { document.getElementById('modalClose').click(); ctx.toast(`${nm(c.w)} زعلت إنك مردتش`, 2800); return end(inv ? -1 : -4); } clearInterval(rg);
      b = ui(`<p style="font-weight:800;line-height:1.7;margin:6px 4px 14px">${ctx.esc(names(fm(E[0][0])))}</p>${E.slice(1).map((a, i) => `<button class="btn" data-r="${i}" style="margin-top:8px">${ctx.esc(names(a[0].replace('يا طنط', own ? 'يا ماما' : 'يا طنط')))}</button>`).join('')}`);
      b.onclick = e2 => { const y = e2.target.closest('button[data-r]'); if (!y) return; ctx.sfx('click'); const a = E[1 + +y.dataset.r]; ctx.bubble(ctx.me(), a[0]); b = ui(`<p style="font-weight:800;line-height:1.7;margin:6px 4px 14px">${ctx.esc(names(fm(a[1])))}</p><p style="color:var(--muted);font-weight:700">رضا ${nm(c.w)} ${a[2] > 0 ? '+' : ''}${a[2]}</p>${inv ? `<p style="font-weight:700">بيتها بقى موجود في الخروجات</p>` : ''}<button class="btn primary" data-x="1">سلام</button>`); b.onclick = e3 => { if (e3.target.closest('button[data-x]')) document.getElementById('modalClose').click(); }; end(a[2]); }; };
    setTimeout(() => { if (busy) end(0); }, 60000);
  }
  function tick(dt) {
    if ((T -= dt) > 0) return; T = 5; if (!ctx.inGame() || ctx.place() !== 'home' || net.offline && !ctx.local) { return; } draw(); if (!t0) t0 = now(); if (now() - t0 < 45000 || !ctx.host() || call || busy || (ctx.quiet && !ctx.quiet()) || now() - lc < 9e5) return;
    const day = ctx.today(), hr = ctx.hour(), force = ctx.params.get('incall');
    for (const w of HOMES) {
      if (!got[w]) continue; const r = R[w] || {}, all = ctx.people(), own = all.find(p => mine(w, p.g) && p.on) || all.find(p => p.on); if (!own || !all.some(p => mine(w, p.g))) continue; const v = r.v ?? 55, away = r.last ? now() - r.last : 0;
      const start = k => { net.tx('inlr/' + w, c => (c && c.call === day && !force ? undefined : { ...(c || {}), v: k === 'miss' ? Math.max(0, (c?.v ?? 55) - 6) : c?.v ?? 55, call: day, inv: 1 })).then(x => { if (x.committed) net.set('inlcall', { id: Math.random().toString(36).slice(2, 8), w, t: now(), to: own.uid, k }); }); };
      if (r.call !== day && hr >= 11 && hr < 23) { if (!r.last && !r.inv) return start('inv'); if (r.last && v < 35) return start('mad'); if (away > 4 * DAY && v < 85) return start('miss'); }
      if (r.last && v >= 70 && away < 5 * DAY && away > 10 * 36e5 && hr >= 13 && hr < 21 && r.sent !== day && (!box || now() - box.t > 20 * 36e5) && hash(day + w) % 5 < 3) { net.tx('inlr/' + w, c => (c && c.sent === day ? undefined : { ...(c || {}), sent: day })).then(x => { if (x.committed) net.set('inlbox', { t: now(), w, k: 'send', id: Math.random().toString(36).slice(2, 8) }); }); return; }
    }
  }
  return { act, tick, out: w => (w ? [w] : HOMES).some(k => now() - (BT[k] || 0) < 30000), rate, rep: () => R, test: k => { net.set('inlcall', { id: 't' + Math.random(), w: 'm', t: now(), to: net.uid || 'me', k }); } };
}
