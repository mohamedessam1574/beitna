// 🏆 لعب الشلة (نسخة 180): الدعوة، والأدوار، والنقط، وكاس الأسبوع. اللعب نفسها في حزم لوحدها بتنزل وقت ما تتلعب بس.
//   play = { id, type, by, byName, bg, st: 'lobby'|'on'|'end', t, p: { uid: { n, g, i } }, no: { uid: 1 }, s: { …حالة اللعبة }, res: { uid: نقط } }
//   cup/{الأسبوع}/{uid} = { n, p: نقط, w: مرات الفوز, g }
import * as THREE from 'three';

const CSS = `
.gp-bar{position:fixed;top:calc(env(safe-area-inset-top) + 12px);left:12px;right:96px;margin:0 auto;width:fit-content;z-index:41;display:flex;align-items:center;gap:10px;min-height:44px;box-sizing:border-box;padding:9px 16px;border-radius:16px;background:rgba(20,26,36,.88);color:#fff;font-weight:800;font-size:15px;pointer-events:none;text-align:center;font-variant-numeric:tabular-nums}
.gp-bar b{color:#ffd36b;font-size:20px;min-width:1.4em}
.gp-act{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 26px);z-index:42;display:flex;flex-direction:column;gap:10px;align-items:center;pointer-events:none}
.gp-act button{pointer-events:auto;border:0;border-radius:22px;padding:15px 30px;font:800 20px Cairo,system-ui,sans-serif;color:#fff;background:#d5432f;box-shadow:0 8px 24px rgba(0,0,0,.35);min-width:150px;min-height:58px;touch-action:manipulation;white-space:nowrap}
.gp-act button:active{transform:scale(.95)}.gp-act button.off{background:#5b6470}.gp-act button.g{background:#2e8b57}.gp-act button.b{background:#2f6fbf}
.gp-x{position:fixed;top:calc(env(safe-area-inset-top) + 12px);right:12px;min-width:72px;min-height:44px;z-index:43;border:0;border-radius:12px;padding:9px 12px;background:rgba(20,26,36,.8);color:#fff;font:700 13px Cairo,system-ui,sans-serif}
.gp-big{position:fixed;inset:0;z-index:44;display:grid;place-items:center;pointer-events:none;font:900 72px Cairo,system-ui,sans-serif;color:#fff;text-shadow:0 6px 24px rgba(0,0,0,.6);text-align:center;padding:20px}.gp-big small{display:block;font-size:22px;font-weight:800}
.gp-big.pop>div{animation:gpPop .9s ease-out both}@keyframes gpPop{0%{transform:scale(.4);opacity:0}25%{transform:scale(1.12);opacity:1}80%{opacity:1}100%{transform:scale(1);opacity:0}}
.gp-blind{position:fixed;inset:0;z-index:40;background:#0c1016;color:#fff;display:grid;place-items:center;text-align:center;font:800 18px Cairo,system-ui,sans-serif}.gp-blind b{display:block;font-size:80px;line-height:1.1}
.gp-t{width:100%;border-collapse:collapse;margin:8px 0;font-weight:700}.gp-t td{padding:6px 6px;border-bottom:1px solid var(--line)}.gp-t td:first-child{width:34px;font-size:20px}.gp-t td:last-child{text-align:left;color:#b3541e;font-variant-numeric:tabular-nums}.gp-t tr.me{background:rgba(255,205,110,.22)}
.gp-g{display:grid;gap:10px;margin:8px 0}.gp-g button{display:flex;align-items:center;gap:12px;border:0;background:#f5ede4;border-radius:16px;padding:13px 14px;font:800 17px Cairo,system-ui,sans-serif;color:var(--ink);text-align:start;min-height:56px}.gp-g button span{font-size:28px}.gp-g button small{display:block;font-size:12.5px;font-weight:600;color:var(--muted)}.gp-g button:disabled{opacity:.5}
body.gplay .side,body.gplay #banner,body.gplay #emotes,body.gplay #labels,body.gfull #toast,body.gplay #tvRemote,body.gplay #hud .top,body.gplay #hud .stats{visibility:hidden}body.gplay:not(.gfix) #btnChat{visibility:visible}body.gplay:not(.gfix) .gp-act{left:auto;right:14px;transform:none;align-items:flex-end;bottom:calc(env(safe-area-inset-bottom) + 96px)}body.gplay:not(.gfix) .gp-act button{font-size:17px;padding:12px 18px;min-height:52px;min-width:120px}body.gplay.gfix #joy{visibility:hidden}body.gcel #btnChat,body.gcel #toast,body.gcel #tags,body.gcel .tag,body.gcel #hud{visibility:hidden!important}
`;
const el = (c, h = '') => { const d = document.createElement('div'); d.className = c; d.innerHTML = h; return d; };
const pt = n => n === 1 ? 'نقطة' : n === 2 ? 'نقطتين' : n > 2 && n < 11 ? `${n} نقط` : `${n} نقطة`;
const esc = s => String(s ?? '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));

export function initHub(ctx, GAMES) {
  const { net, toast, sfx, $ } = ctx, uid = () => net.uid || 'me', now = () => net.now();
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  let P = null, run = null, runId = null, cup = {}, ui = {}, box = null, hostT = 0, loading = false, seenRes = null, cupObj = null, un = [];
  const mates = () => ctx.mates(), nameOf = u => (P && P.p && P.p[u] && P.p[u].n) || (u === uid() ? ctx.myName() : ctx.mateBy(u)?.data.name) || '…', gOf = u => (P && P.p && P.p[u] && P.p[u].g) || (u === uid() ? ctx.myG() : ctx.mateBy(u)?.data.g) || 'm';
  const inIt = () => !!(P && P.p && P.p[uid()]), online = u => u === uid() || !!ctx.mateBy(u);
  // صاحب الدعوة هو اللي بيمشّي اللعبة، ولو قفل أول واحد بعده بيكمّل
  const hostOf = () => { if (!P) return null; if (online(P.by) && P.p && P.p[P.by]) return P.by; return Object.keys(P.p || {}).filter(online).sort()[0] || null; }, isHost = () => hostOf() === uid();

  /* ---------- الأسبوع والكاس ---------- */
  // الأسبوع بيبدأ السبت بتوقيت القاهرة
  const week = (t = now()) => { const d = new Date(new Date(t).toLocaleString('en-US', { timeZone: 'Africa/Cairo' })); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 1) % 7); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const rank = w => Object.entries(cup[w] || {}).filter(([, v]) => v && v.p > 0).sort((a, b) => b[1].p - a[1].p || (b[1].w || 0) - (a[1].w || 0));
  const lastW = () => week(now() - 7 * 864e5);
  const medal = i => ['🥇', '🥈', '🥉'][i] || i + 1;
  const table = L => `<table class="gp-t">${L.map(([u, v], i) => `<tr class="${u === uid() ? 'me' : ''}"><td>${medal(i)}</td><td>${esc(v.n)}</td><td>${pt(v.p)}</td></tr>`).join('')}</table>`;
  function cupPanel() {
    const L = rank(week()), Z = rank(lastW()), left = Math.max(1, 7 - Math.floor((now() - new Date(week() + 'T00:00:00+02:00').getTime()) / 864e5));
    ctx.openPanel('cup', '🏆 كاس الأسبوع', `${L.length ? table(L) : '<p style="color:var(--muted);font-weight:700">لسه محدش كسب نقط الأسبوع ده. العبوا أول لعبة.</p>'}<p style="color:var(--muted);font-weight:700;margin:6px 2px">الكاس بيتسلّم ${left > 2 ? `بعد ${left} أيام` : left === 2 ? 'بعد يومين' : 'بكرة'}.</p>${Z.length ? `<p style="font-weight:800;margin:10px 2px">بطل الأسبوع اللي فات: ${esc(Z[0][1].n)} 🏆</p>` : ''}`);
  }
  // الكاس الحقيقي في الصالة وعليه اسم آخر بطل
  function drawCup() {
    if (ctx.duo) return;
    const Z = rank(lastW())[0], nm = Z ? Z[1].n : ''; if (cupObj && cupObj.nm === nm) return;
    if (cupObj) { cupObj.g.parent && cupObj.g.parent.remove(cupObj.g); cupObj = null; } if (!nm) return;
    const tv = ctx.world.items.tv; if (!tv || !tv.obj) return;
    const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: '#e8b93c', metalness: .85, roughness: .26 }), wood = new THREE.MeshStandardMaterial({ color: '#3a2417', roughness: .5 }), add = (geo, m, y = 0, x = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, 0); q.castShadow = true; g.add(q); return q; };
    add(new THREE.BoxGeometry(.15, .07, .11), wood, .035); add(new THREE.CylinderGeometry(.018, .04, .06, 18), gold, .10);
    add(new THREE.LatheGeometry([[0, 0], [.02, 0], [.05, .035], [.066, .09], [.07, .13], [.064, .13], [.045, .045], [0, .02]].map(p => new THREE.Vector2(...p)), 28), gold, .125);
    for (const s of [1, -1]) { const h = add(new THREE.TorusGeometry(.032, .006, 8, 20), gold, .205, s * .078); h.scale.x = .8; }
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#e9cf7a'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#3a2417'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 54; do { x.font = `800 ${f}px Cairo, system-ui, sans-serif`; f -= 3; } while (x.measureText(nm).width > 236 && f > 14); x.fillText(nm, 128, 52);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(.135, .05), new THREE.MeshStandardMaterial({ map: t, roughness: .4, metalness: .3 })); pl.position.set(0, .036, .0565); g.add(pl);
    g.position.copy(ctx.cupSpot()); g.userData.dyn = 1; tv.obj.add(g); cupObj = { g, nm };
  }
  async function givePts(pts, win) {
    const w = ctx.duo ? 'ps' : week(), u = uid(); if (!(pts > 0)) return;
    await net.tx(`cup/${w}/${u}`, c => ({ n: ctx.myName(), g: ctx.myG(), p: ((c && c.p) || 0) + pts, w: ((c && c.w) || 0) + (win ? 1 : 0) }));
  }

  /* ---------- القايمة ---------- */
  /* ---------- الستايل: بينزل لما حد في البيت يكون متزيّن أو يفتح أوضة الستايل ---------- */
  let style = null, styL = null, styT = 5; const getStyle = () => styL || (styL = ctx.lazy('style').then(m => (style = m.initStyle({ ...ctx, H }), window.__g && (window.__S = style))).catch(e => { styL = null; throw e; }));
  async function openStyle() { try { (await getStyle()).open(); } catch (e) { console.warn('style', e); toast('مقدرناش نفتح الستايل من ضعف النت، جرّب تاني', 2600); } }
  const styOf = u => (run && run.sty && run.sty(u)) || (u === uid() ? ctx.look() : ctx.mateBy(u)?.data.look)?.sty;
  function dressAll() { if (style && style.on) return; const A = [[uid(), ctx.me()], ...mates().map(m => [m.uid, m.char])]; for (const [u, c] of A) { const s = styOf(u); if (!s && !(c && c._st && c._st.sty !== '{}')) continue; if (!style) { getStyle().catch(() => { }); return; } if (c && c.model) style.apply(c, s); } }
  // بيت اتنين: الدراعين بتوع البلايستيشن، وسجل مين كسب كام مرة
  const wins = u => ((cup.ps || {})[u] || {}).w || 0, recTx = () => { const L = Object.entries(cup.ps || {}).filter(([, v]) => v && v.n); return L.length > 1 ? L.sort((a, b) => (b[0] === uid()) - (a[0] === uid())).map(([u, v]) => `${esc(u === uid() ? 'إنت' : v.n)} ${v.w || 0}`).join('، ') : ''; };
  function duoMenu() {
    if (P && P.st === 'on' && !inIt() && Object.keys(P.p || {}).some(online)) return toast(`${nameOf(hostOf())} ${gOf(hostOf()) === 'f' ? 'بتلعب' : 'بيلعب'} دلوقتي، ${ctx.myG() === 'f' ? 'اتفرجي' : 'اتفرج'} على التلفزيون`, 2600);
    const p = mates()[0], r = recTx();
    ctx.openPanel('party', '🎮 البلايستيشن', `<div class="gp-g">${Object.entries(GAMES).filter(([, G]) => p || !G.two).map(([k, G]) => `<button data-g="${k}"><span>${G.ic}</span><div>${G.n}<small>${p ? G.d : G.d1}</small></div></button>`).join('')}</div>${p ? `<p style="color:var(--muted);font-weight:700;margin:6px 2px">${r ? `مرات الفوز: ${r}` : `الدعوة هتوصل لـ${esc(p.data.name)} على طول`}</p>` : `<p style="color:var(--muted);font-weight:700;margin:6px 2px">حبيبك مش في البيت دلوقتي، هتلعب ضد الكمبيوتر</p>`}`);
    document.getElementById('panelBody').querySelectorAll('[data-g]').forEach(b => b.onclick = () => { sfx('pop'); document.getElementById('panel').classList.add('hide'); invite(b.dataset.g); });
  }
  function menu(tv) {
    if (inIt() && P.st === 'on') return toast('إنتوا جوه لعبة دلوقتي', 2000);
    if (ctx.duo) return duoMenu();
    const n = mates().length + 1, home = ctx.place() === 'home';
    ctx.openPanel('party', tv ? '🎮 جهاز الألعاب' : '🎉 لعب الشلة', `<div class="gp-g">${Object.entries(GAMES).filter(([, G]) => !tv || G.tv).map(([k, G]) => `<button data-g="${k}" ${home || G.any ? '' : 'disabled'}><span>${G.ic}</span><div>${G.n}<small>${G.d}</small></div></button>`).join('')}${tv ? '' : '<button data-sty><span>💄</span><div>الستايل<small>مكياج ورسم وش وتسريحات وإكسسوارات</small></div></button>'}${!tv && last ? '<button data-ph><span>🖼️</span><div>آخر صورة جماعية<small>افتحوها واحفظوها</small></div></button>' : ''}<button data-cup><span>🏆</span><div>كاس الأسبوع<small>${(z => z ? `الأول: ${esc(z[1].n)}، ${pt(z[1].p)}` : 'لسه من غير بطل')(rank(week())[0])}</small></div></button><button data-old><span>🎮</span><div>ألعاب لاتنين<small>إكس أو، وحجرة ورقة مقص، وغيرهم</small></div></button></div>${home ? '' : '<p style="color:var(--muted);font-weight:700">ارجعوا البيت عشان تلعبوا</p>'}`);
    const b = document.getElementById('panelBody'), hide = () => document.getElementById('panel').classList.add('hide');
    const sy = b.querySelector('[data-sty]'); if (sy) sy.onclick = () => { sfx('pop'); hide(); openStyle(); };
    const ph = b.querySelector('[data-ph]'); if (ph) ph.onclick = () => { sfx('pop'); hide(); album.show(last.d); };
    b.querySelector('[data-old]').onclick = () => { hide(); ctx.oldGames(); }; b.querySelector('[data-cup]').onclick = () => { sfx('click'); cupPanel(); };
    b.querySelectorAll('[data-g]').forEach(q => q.onclick = () => { sfx('pop'); const G = GAMES[q.dataset.g]; if (n < G.min) return toast(`${G.n} محتاجة ${G.min} على الأقل، إنتوا ${n} دلوقتي`, 3000); hide(); invite(q.dataset.g); });
  }
  async function invite(type) {
    if (net.offline && GAMES[type].min > 1) return toast('اللعبة دي محتاجة صحابك يكونوا أونلاين معاك', 2800);
    const me = { n: ctx.myName(), g: ctx.myG(), i: 0 };
    const r = await net.tx('play', c => { if (c && c.st !== 'end' && c.id && now() - (c.t || 0) < 15 * 60e3 && Object.keys(c.p || {}).some(u => u !== uid() && online(u))) return undefined; return { id: Math.random().toString(36).slice(2), type, by: uid(), byName: ctx.myName(), bg: ctx.myG(), st: 'lobby', t: now(), p: { [uid()]: me }, ...(ctx.duo ? { tv0: ctx.tvIs() ? 1 : 0, solo: mates().length ? 0 : 1 } : {}) }; });
    if (r.committed && ctx.duo && !mates().length) return start();
    if (!r.committed) toast('فيه لعبة شغالة دلوقتي، ادخلوها أو استنوا تخلص', 2600);
  }
  const join = () => net.tx('play', c => { if (!c || c.st !== 'lobby') return undefined; const p = { ...(c.p || {}) }; if (!p[uid()]) p[uid()] = { n: ctx.myName(), g: ctx.myG(), i: Object.keys(p).length }; const no = { ...(c.no || {}) }; delete no[uid()]; return { ...c, p, no }; });
  function leave() {
    const mine = P && P.p && P.p[uid()]; stopRun(); lobby(null);
    if (mine) net.tx('play', c => { if (!c || !c.p || !c.p[uid()]) return undefined; const p = { ...c.p }; delete p[uid()]; if (!Object.keys(p).length) return null; return { ...c, p }; });
  }
  const start = () => net.set('con', null) && net.tx('play', c => { if (!c || c.st !== 'lobby') return undefined; const L = Object.keys(c.p || {}).filter(online); if (L.length < GAMES[c.type].min) return undefined; const p = {}; L.sort((a, b) => c.p[a].i - c.p[b].i).forEach((u, i) => (p[u] = { ...c.p[u], i })); return { ...c, p, st: 'on', t: now(), s: null, res: null }; });

  /* ---------- أوضة الانتظار ---------- */
  function lobby(v) {
    if (!v) { box && box.remove(); box = null; return; }
    const G = GAMES[v.type]; if (!G) return; if (v.solo) { box && box.remove(); box = null; return; } const mine = !!(v.p && v.p[uid()]), on = mates(), n = Object.keys(v.p || {}).filter(online).length, host = hostOf() === uid();
    const all = [{ uid: uid(), name: ctx.myName() }, ...on.map(m => ({ uid: m.uid, name: m.data.name }))];
    const said = v.no && on.some(m => v.no[m.uid]), h = ctx.duo ? `<h3>${G.ic}</h3><p class="vs-sub"><b>${G.n}</b><br>${G.d}</p>` + (!mine ? `<p class="vs-sub">${esc(v.byName)} ${(v.bg === 'f' ? 'مستنيا' : 'مستني') + (ctx.myG() === 'f' ? 'كي' : 'ك')} على الكنبة</p><button class="btn primary" data-j>يلا نلعب 🎮</button><button class="btn" data-n>مش دلوقتي</button>` : `<p class="vs-sub">${!on.length ? 'حبيبك خرج من البيت' : said ? `${esc(on[0].data.name)}: مش دلوقتي` : `مستني ${esc(on[0].data.name)}…`}</p>${host && !G.two ? '<button class="btn primary" data-s>العب ضد الكمبيوتر</button>' : ''}<button class="btn" data-l>إلغاء</button>`) : `<h3>${G.ic}</h3><p class="vs-sub"><b>${G.n}</b><br>${G.d}</p><div class="tr-who">${all.map(m => { const y = v.p && v.p[m.uid], x = v.no && v.no[m.uid]; return `<div class="${y ? 'y' : x ? 'n' : ''}"><b>${esc(m.name)}</b><span>${y ? 'جاهز' : x ? 'مش دلوقتي' : 'مستنيين الرد…'}</span></div>`; }).join('')}</div>` +
      (!mine ? `<button class="btn primary" data-j>هلعب 🔥</button><button class="btn" data-n>مش دلوقتي</button>` : host ? `<button class="btn primary" data-s ${n < G.min ? 'disabled' : ''}>${n < G.min ? `محتاجين ${G.min} على الأقل` : 'ابدأوا اللعبة'}</button><button class="btn" data-l>إلغاء</button>` : `<p class="vs-sub">مستنيين ${esc(nameOf(hostOf()))} يبدأ…</p><button class="btn" data-l>اخرج</button>`);
    if (!box) { box = el('vs'); document.body.appendChild(box); }
    if (box.k === h) return; box.k = h; box.innerHTML = `<div class="vs-card">${h}</div>`; const q = s => box.querySelector(s);
    q('[data-j]') && (q('[data-j]').onclick = () => { sfx('pop'); join(); }); q('[data-n]') && (q('[data-n]').onclick = () => { sfx('click'); hidden = v.id; lobby(null); net.tx('play', c => c && c.st === 'lobby' ? { ...c, no: { ...(c.no || {}), [uid()]: 1 } } : undefined); });
    q('[data-s]') && (q('[data-s]').onclick = () => { sfx('pop'); start(); }); q('[data-l]') && (q('[data-l]').onclick = () => { sfx('click'); if (host && P && P.st === 'lobby') { lobby(null); net.set('play', null); } else leave(); });
  }
  let hidden = null;

  /* ---------- أدوات اللعبة ---------- */
  const H = {
    ctx, THREE, esc, el, sfx, toast, now, uid, nameOf, gOf, isHost, online, here: u => online(u) && !!(P && P.p && P.p[u]),
    get P() { return P; }, get s() { return (P && P.s) || {}; }, t: () => (now() - P.t) / 1000,
    players: () => Object.entries((P && P.p) || {}).sort((a, b) => a[1].i - b[1].i).map(([u, d]) => ({ u, n: d.n, g: d.g, i: d.i, c: H.charOf(u), on: online(u) })),
    charOf: u => u === uid() ? ctx.me() : ctx.mateBy(u)?.char || null,
    set: (p, v) => net.set('play/s' + (p ? '/' + p : ''), v), tx: (p, f) => net.tx('play/s' + (p ? '/' + p : ''), f),
    bar(h) { if (!h) { ui.bar && ui.bar.remove(); ui.bar = null; return; } if (!ui.bar) document.body.appendChild(ui.bar = el('gp-bar')); if (ui.bar.k !== h) { ui.bar.k = h; ui.bar.innerHTML = h; } },
    act(L) { // [[id, كلام, لون, دالة]]
      if (!L || !L.length) { ui.act && ui.act.remove(); ui.act = null; return; } if (!ui.act) { document.body.appendChild(ui.act = el('gp-act')); }
      const k = L.map(a => a[0] + a[1] + (a[2] || '')).join('|'); if (ui.act.k === k) return; ui.act.k = k; ui.act.innerHTML = ''; for (const [, tx, c, f] of L) { const b = document.createElement('button'); b.type = 'button'; b.className = c || ''; b.textContent = tx; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { navigator.vibrate && navigator.vibrate(12); } catch { } f(b); }); ui.act.appendChild(b); }
    },
    big(h, ms = 1000, stay) { ui.big && ui.big.remove(); ui.big = el('gp-big' + (stay ? '' : ' pop'), `<div>${h}</div>`); document.body.appendChild(ui.big); const b = ui.big; if (!stay) setTimeout(() => b.remove(), ms); },
    blind(h) { if (!h) { ui.blind && ui.blind.remove(); ui.blind = null; return; } if (!ui.blind) document.body.appendChild(ui.blind = el('gp-blind')); if (ui.blind.k !== h) { ui.blind.k = h; ui.blind.innerHTML = `<div>${h}</div>`; } },
    card(h, on) { if (!h) { ui.card && ui.card.remove(); ui.card = null; return null; } if (!ui.card) document.body.appendChild(ui.card = el('vs')); if (ui.card.k !== h) { ui.card.k = h; ui.card.innerHTML = `<div class="vs-card">${h}</div>`; on && on(ui.card); } return ui.card; },
    pad(v) { document.body.classList.toggle('gpad', !!v); document.body.classList.toggle('gfull', !!v); full = !!v; ctx.setBusy(!!v); },
    fix(v) { document.body.classList.toggle('gfix', !!v); ctx.setBusy(!!v); },
    get album() { return album; }, getStyle,
    // النتيجة: { uid: نقط } بيكتبها صاحب اللعبة مرة واحدة
    finish(res, note = '') { if (isHost()) net.tx('play', c => c && c.st === 'on' ? { ...c, st: 'end', res, note, te: now() } : undefined); },
  };
  // آخر صورة جماعية: محفوظة في البيت، ومتعلقة في برواز صغير جنب التلفزيون
  let last = null, frameObj = null; const album = {
    show(url) {
      const b = el('vs', `<div class="vs-card"><img src="${url}" alt="الصورة الجماعية" style="width:100%;border-radius:10px;display:block;box-shadow:0 6px 20px rgba(0,0,0,.25)"><button class="btn primary" data-s>احفظ الصورة أو ابعتها</button><button class="btn" data-x>قفل</button></div>`); document.body.appendChild(b); b.querySelector('[data-x]').onclick = () => { sfx('click'); b.remove(); };
      b.querySelector('[data-s]').onclick = async () => { const bl = await (await fetch(url)).blob(), f = new File([bl], 'beitna.jpg', { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch { } return; } if (/BeitnaApp/.test(navigator.userAgent)) return toast('خد لقطة شاشة للصورة وهي مفتوحة', 3500); const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'beitna.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('الصورة نزلت على جهازك', 2200); };
    },
    save: d => net.set('gphoto', { d, by: uid(), t: now() }), pay: () => ctx.reward({ coins: 5, xp: 10 }),
  };
  function drawPhoto() {
    if (ctx.duo) return;
    const d = last && last.d; if (frameObj && frameObj.d === d) return; if (frameObj) { frameObj.g.removeFromParent(); frameObj.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map && o.material.map.dispose(); o.material.dispose(); } }); frameObj = null; }
    const tv = ctx.world.items.tv; if (typeof d !== 'string' || !/^data:image\/jpeg;base64,/.test(d) || !tv || !tv.obj) return; const g = new THREE.Group(); frameObj = { g, d }; const im = new Image(); im.onload = () => { if (!frameObj || frameObj.d !== d) return; const w = .27, h = w * im.height / im.width, t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; const f = new THREE.Mesh(new THREE.BoxGeometry(w + .03, h + .03, .018), new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: .5 })); f.castShadow = true; g.add(f); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .5 })); p.position.z = .0095; g.add(p); g.position.copy(ctx.cupSpot()); g.position.x = -g.position.x; g.position.y += (h + .03) / 2; g.rotation.x = -.1; g.userData.dyn = 1; tv.obj.add(g); }; im.src = d;
  }
  function clear() { H.bar(); H.act(); H.blind(); H.card(); ui.big && ui.big.remove(); ui.x && ui.x.remove(); ui.v && ui.v.remove(); ui = {}; document.body.classList.remove('gplay', 'gfix', 'gpad', 'gfull'); full = false; ctx.setBusy(false); }
  let zoom = null, cele = null, view = null, full = false, tvRun = null, tvId = null, rt = null, tvMat = null, tvN = 0;
  // المقاعد اللي قدام التلفزيون بالترتيب
  const SEATS = [['sofa', 0], ['sofa', 1], ['bean0', 0], ['bean1', 0], ['sofa', 5], ['armchair', 0]];
  // اللي في الصالة ومش بيلعب بيتفرج على الشاشة
  async function watchTV() {
    const id = P.id + P.t; if (tvId === id) return; dropTV(); tvId = id;
    try { const m = await ctx.lazy(GAMES[P.type].pack); if (P && P.id + P.t === id && P.st === 'on' && !run && !inIt()) tvRun = m.make(P.type, H, true); } catch (e) { console.warn('tv', e); }
  }
  function dropTV() { if (tvRun) { try { tvRun.end(); } catch (e) { console.warn('tv end', e); } } tvRun = null; tvId = null; const s = ctx.world.items.tv?.obj?.userData.screen; if (s && tvMat && s.material === tvMat) s.material = ctx.world.tv.mat; }
  // بيرجّع المشهد اللي يترسم بدل البيت، أو بيرسم اللعبة على شاشة التلفزيون
  function screen(cam) {
    const r = run && run.scene ? run : tvRun; if (!r || ctx.place() !== 'home') return null;
    if (r === run && full && !zoom) { const c = r.cam, a = innerWidth / Math.max(1, window.__vh || innerHeight); if (c.aspect !== a) c.aspect = a; c.updateProjectionMatrix(); return r; }
    const s = ctx.world.items.tv?.obj?.userData.screen; if (!s) return null;
    if (!rt) { rt = new THREE.WebGLRenderTarget(512, 288, { type: THREE.HalfFloatType, samples: 0 }); tvMat = new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false, fog: false }); }
    if (s.material !== tvMat) s.material = tvMat;
    if (tvN++ % 2 === 0 || (ctx.cap30 && ctx.cap30())) { const R = ctx.renderer, o = R.getRenderTarget(); r.tvCam.updateProjectionMatrix(); R.setRenderTarget(rt); R.render(r.scene, r.tvCam); R.setRenderTarget(o); }
    return null;
  }
  const loose = m => { m.char._gk = null; m.char.noApart = false; m.char.root.visible = true; if (m.char._fit) { m.char._fit = null; m.char.applyOutfit(true); } ctx.resync(m.uid); };
  function stopRun() {
    if (run) {
      try { run.end && run.end(); } catch (e) { console.warn('play end', e); }
      if ((run.cam || run.scene) && view) { const m = ctx.me().pos, T = ctx.controls.target; T.x = m.x; T.z = m.z; ctx.camera.position.copy(T).add(view); } view = null;
      const was = run; run = null; if (was.scene) ctx.publish({ hold: null }); else if (was.cam) mates().forEach(loose);
    }
    run = null; runId = null; zoom = null; dropTV(); clear();
  }
  // بيت اتنين: نمشي للكنبة ونقعد ونمسك الدراع، ونستنى بعض، وبعدين الكاميرا تدخل جوه الشاشة
  async function sitDown(id) {
    const off = () => { loading = false; runId = null; }, ok = () => P && P.id === id && P.st === 'on' && inIt(); const i = Math.max(0, H.players().findIndex(p => p.u === uid()));
    if (!await ctx.sitTV(i) || !ok()) { const mine = ok(); off(); if (mine) { toast('مفيش مكان فاضي قدام التلفزيون', 2400); leave(); } else clear(); return false; }
    net.set('play/rdy/' + uid(), 1); const t0 = performance.now(); let w = 0; while (performance.now() - t0 < 14e3 && ok() && Object.keys(P.p).some(u => online(u) && !(P.rdy && P.rdy[u]))) { if (!w && performance.now() - t0 > 700) { w = 1; const o = Object.keys(P.p).find(u => u !== uid()); H.bar(`مستني ${esc(nameOf(o))} ${gOf(o) === 'f' ? 'تقعد' : 'يقعد'}…`); } await new Promise(r => setTimeout(r, 120)); }
    H.bar(); if (!ok()) { off(); clear(); return false; } return true;
  }
  function tvFace() { const s = ctx.world.items.tv?.obj?.userData.screen; if (!s) return null; const c = s.getWorldPosition(new THREE.Vector3()), n = ctx.me().pos.clone().setY(c.y).sub(c).normalize(), w = new THREE.Vector3(0, 0, 1).applyQuaternion(s.getWorldQuaternion(new THREE.Quaternion())); if (w.dot(n) < 0) w.negate(); return { c, e: c.clone().addScaledVector(w, .75) }; }
  async function startRun() {
    if (run || loading || runId === P.id + P.t) return; runId = P.id + P.t; loading = true; lobby(null); const id = P.id;
    try {
      const m = await ctx.lazy(GAMES[P.type].pack); if (!P || P.id !== id || P.st !== 'on' || !inIt()) { loading = false; runId = null; return; }
      document.getElementById('panel').classList.add('hide'); document.getElementById('modal').classList.add('hide'); if (ctx.duo) { document.body.classList.add('gplay'); if (!await sitDown(id)) return; } else ctx.cancelTimed(); if (!ctx.duo) ctx.me().path = []; if (!ctx.duo) { ctx.me().onArrive = null; ctx.goIdle(); ctx.hs().prep(); } view = ctx.camera.position.clone().sub(ctx.controls.target); document.body.classList.add('gplay');
      ui.x = document.createElement('button'); ui.x.className = 'gp-x'; ui.x.textContent = 'اخرج'; ui.x.onclick = () => { sfx('click'); if (ui.x.dataset.s) leave(); else { ui.x.dataset.s = 1; ui.x.textContent = 'متأكد؟'; setTimeout(() => ui.x && (delete ui.x.dataset.s, ui.x.textContent = 'اخرج'), 2500); } }; document.body.appendChild(ui.x);
      dropTV();
      if (GAMES[P.type].tv) {
        if (!ctx.duo) { const i = Math.max(0, H.players().findIndex(p => p.u === uid())); for (let k = 0; k < 6; k++) { const [it, sp] = SEATS[(i + k) % 6]; if (ctx.sit(it, sp)) break; } }
        const b = document.createElement('button'); b.className = 'cs-v'; b.textContent = 'الصالة'; b.onclick = () => { full = !full; document.body.classList.toggle('gfull', full); b.textContent = full ? 'الصالة' : 'كمّل لعب'; sfx('click'); if (!full) { const t = ctx.world.items.tv, m = ctx.me().pos; ctx.controls.target.set((t.x + m.x) / 2, .9, (t.z + m.z) / 2); ctx.duo ? ctx.camera.position.set(m.x + 2.9, 2.5, m.z + 1.9) : ctx.camera.position.set(m.x + 4.2, 3.4, m.z + 3.2); } }; document.body.appendChild(b); ui.v = b;
      }
      run = m.make(P.type, H); if (ctx.duo && GAMES[P.type].tv) { const f = tvFace(); if (f) zoom = { t: 0, p: ctx.camera.position.clone(), q: ctx.controls.target.clone(), ...f }; }
    } catch (e) { console.warn('play', e); toast('اللعبة منزلتش من ضعف النت، جرّبوا تاني', 3000); leave(); }
    loading = false;
  }
  function result() {
    if (seenRes === P.id + P.t) return; seenRes = P.id + P.t; const R = P.res || {}, type0 = P.type, L = Object.keys(P.p || {}).map(u => [u, { n: nameOf(u), p: R[u] || 0 }]).sort((a, b) => b[1].p - a[1].p), top = L[0] && L[0][1].p, mine = R[uid()] || 0, co = type0 === 'ballt', even = !!ctx.duo && !co && L.length > 1 && L.every(a => a[1].p === top), win = mine > 0 && mine === top && !even && ((L.length > 1 && !co) || mine >= 3), id = P.id, type = P.type;
    const cs = ctx.duo && !P.off && run && L.map(a => H.charOf(a[0])).filter(c => c && c.mode === 'sit' && c.pose); stopRun(); if (cs && cs.length) { const m = new THREE.Vector3(); cs.forEach(c => m.add(c.pos)); m.divideScalar(cs.length); const y = cs[0].yaw; cele = { t: 0, m, f: new THREE.Vector3(Math.sin(y), 0, Math.cos(y)), v: ctx.camera.position.clone().sub(ctx.controls.target) }; document.body.classList.add('gplay', 'gfix', 'gcel'); } if (!L.some(a => a[0] === uid())) return;
    if (P.off) { toast(P.note || 'الماتش وقف', 2600); return; }
    if (win) { sfx('win'); sfx('applause'); } else sfx('success'); if (!(ctx.duo && (co || L.length < 2))) givePts(mine, win); ctx.duo ? ctx.onEnd({ type, win, two: L.length > 1, host: hostOf() === uid(), note: P.note, L }) : ctx.reward({ coins: win ? 30 : 10, xp: win ? 30 : 15 });
    setTimeout(() => {
      ctx.modal(`<h3 style="margin:0">${GAMES[type].ic} ${even ? 'تعادل' : co ? (win ? 'كسبتوا!' : mine === 2 ? 'تعادل' : 'المرة الجاية تكسبوا') : win ? 'كسبت!' : L.length < 2 ? 'المرة الجاية تكسب' : top > 0 ? `${esc(L[0][1].n)} ${gOf(L[0][0]) === 'f' ? 'كسبت' : 'كسب'}` : 'خلصت اللعبة'}</h3>${P && P.note ? `<p style="margin:0;font-weight:700">${esc(P.note)}</p>` : ''}${ctx.duo ? (r => r && !co && L.length > 1 ? `<p style="margin:0;color:var(--muted);font-weight:700">مرات الفوز: ${r}</p>` : '')(recTx()) : `${table(L)}<p style="margin:0;color:var(--muted);font-weight:700">النقط اتضافت لكاس الأسبوع 🏆</p>`}<button class="btn primary" data-again>العبوا تاني</button>${ctx.duo ? '' : '<button class="btn" data-c>كاس الأسبوع</button>'}`);
      const b = document.getElementById('modalBody'), off = () => document.getElementById('modal').classList.add('hide'); b.querySelector('[data-again]').onclick = () => { off(); sfx('pop'); if (P && P.st === 'lobby') join(); else invite(type); }; b.querySelector('[data-c]') && (b.querySelector('[data-c]').onclick = () => { off(); cupPanel(); });
    }, ctx.duo ? 3600 : 700);
  }
  function onPlay(v) {
    const was = P; P = v || null;
    if (!P) { stopRun(); lobby(null); return; }
    if (P.st === 'lobby') {
      if (run) stopRun(); if (ctx.place() !== 'home' && !inIt()) return; if (now() - P.t > 10 * 60e3 && !online(P.by)) return;
      if (hidden === P.id && !inIt()) return; if (ctx.duo && isHost() && mates().length && mates().every(m => P.p && P.p[m.uid])) { lobby(null); start(); return; } if ((!was || was.id !== P.id) && P.by !== uid()) { sfx('ding'); seenRes = null; document.getElementById('modal').classList.add('hide'); } lobby(P); return;
    }
    lobby(null);
    if (P.st === 'on') { if (inIt() && now() - P.t < 30 * 60e3) { startRun(); run && run.on && run.on(); } else if (run) stopRun(); }
    else if (P.st === 'end') { if (run || runId) result(); }
  }
  ctx.putConsole();
  un.push(net.on('play', v => { try { onPlay(v); } catch (e) { console.warn('play on', e); } }), net.on('cup', v => { cup = v || {}; try { drawCup(); } catch (e) { console.warn('cup', e); } }), net.on('gphoto', v => { last = v && typeof v.d === 'string' && v.d.startsWith('data:image/jpeg;base64,') ? v : null; try { drawPhoto(); } catch (e) { console.warn('gphoto', e); } }));
  // أول دخول في أسبوع جديد: مين خد الكاس
  if (!ctx.duo) setTimeout(() => { const Z = rank(lastW())[0], k = 'cup_' + lastW(); if (Z && !ctx.store.get(k, 0)) { ctx.store.set(k, 1); toast(`🏆 كاس الأسبوع اللي فات راح لـ ${Z[1].n}`, 4500); } }, 9000);
  return {
    menu, cupPanel, get run() { return run; }, get camOn() { return !!(run && (run.scene ? full : run.cam)) || !!zoom || !!cele || !!(style && style.on); }, get on() { return !!run || (ctx.duo && loading) || !!cele || !!(style && style.on); }, get P() { return P; }, H, week, rank,
    openStyle, dressAll, getStyle,
    tick(dt, t) {
      if (!ctx.duo && (styT -= dt) <= 0) { styT = run && run.sty ? .25 : .8; try { dressAll(); } catch (e) { if (!tick1) { tick1 = 1; console.warn('style', e); } } }
      if (!P) { if (tvId) dropTV(); return; }
      if (P.st === 'lobby' && box && (hostT -= dt) <= 0) { hostT = 1; lobby(P); }
      if (P.st === 'on' && inIt() && !run && !loading && now() - P.t < 30 * 60e3) startRun();
      if (P.st === 'on' && !run && !inIt() && GAMES[P.type]?.tv && ctx.place() === 'home' && now() - P.t < 30 * 60e3) watchTV(); else if (tvId && (P.st !== 'on' || ctx.place() !== 'home')) dropTV();
      if (tvRun) try { tvRun.tick(dt, t); } catch (e) { console.warn('tv tick', e); dropTV(); }
      if (!run || P.st !== 'on') return;
      if (run.cam && !run.scene) for (const m of mates()) if (m.char._gk && !P.p[m.uid]) loose(m);   // خرج من اللعبة في نصها
      try { run.tick(dt, t); if ((hostT -= dt) <= 0) { hostT = .2; if (isHost()) { const L = Object.keys(P.p || {}).filter(online); if (L.length < (GAMES[P.type].keep || 2) && !(GAMES[P.type].min === 1 && L.length)) H.finish(run.score ? run.score() : {}, 'الباقي خرج من اللعبة'); else run.host && run.host(); } } } catch (e) { if (!tick1) { tick1 = 1; console.warn('play tick', e); } }
    },
    pose() { if (run && run.pose && P && P.st === 'on') try { run.pose(); } catch (e) { if (!tick1) { tick1 = 1; console.warn('play pose', e); } } },   // إيدين اللاعيبة بعد ما الحركة تتحسب
    after() { if (run && run.after) try { run.after(); } catch (e) { console.warn('after', e); } },
    screen, cam(dt, t) { if (cele) { const o = cele, T = ctx.controls.target, land = innerWidth > innerHeight; o.t += dt; if (o.t > 3.3 || ctx.place() !== 'home') { const m = ctx.me().pos; T.set(m.x, T.y, m.z); ctx.camera.position.copy(T).add(o.v); cele = null; document.body.classList.remove('gplay', 'gfix', 'gcel'); return; } T.set(o.m.x, 1.02, o.m.z); ctx.camera.position.copy(o.m).addScaledVector(o.f, (land ? 1.8 : 3.0) - .12 * o.t).setY(1.35); ctx.camera.position.x += o.f.z * .35; ctx.camera.position.z -= o.f.x * .35; ctx.camera.lookAt(T); return; } if (zoom) { zoom.t += dt; const k = Math.min(1, zoom.t / 1.25), e = k * k * (3 - 2 * k); ctx.controls.target.lerpVectors(zoom.q, zoom.c, Math.min(1, e * 1.5)); ctx.camera.position.lerpVectors(zoom.p, zoom.e, e); ctx.camera.lookAt(ctx.controls.target); if (k >= 1) zoom = null; return; } if (style && style.on) return style.cam(dt, t); if (run && run.cam && !run.scene) run.cam(dt); },
    // شخصية مكانها بييجي من اللعبة نفسها (كراسي موسيقية وطبخ)، مش من بيانات اللاعب
    puppet: o => !!(run && run.cam && !run.scene && P && P.p && H.players().some(p => p.c === o.char && p.u !== uid())),
  };
}
let tick1 = 0;
