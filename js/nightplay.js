// 📖 مشي القصة: الفصول والألغاز والأزرار، والاستخباء والمسك والإنقاذ، والدفتر، والنهايات.
import * as THREE from 'three';
import { rnd } from './nightmap.js?v=261';
import * as TX from './nightsay.js?v=261';

const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function makePlay(N) {
  const { ctx, map, hud, view, prop, lady, snd } = N, I = map.I, me = ctx.me(), E = hud.E, S = () => N.S || {}, F = () => S().fl, uid = N.uid;
  const sd = rnd((parseInt(N.m.id, 36) % 1e9 | 0) + 5), pickS = a => a[sd() * a.length | 0], g = N.g;
  const mateN = () => N.mate()?.name || 'حبيبك', st = () => S().st || 0, ch = () => S().ch || 1;
  // اللي بيتحدد من رقم الليلة، فالاتنين عندهم نفس الحاجة من غير ما نبعتها. كل ليلة أماكنها وألغازها غير اللي قبلها
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = sd() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LS = { w: I.wardrobe, m: I.bsink || I.washer, k: I.fridge, t: I.tv, s: I.bed }, LET = shuf(['l1', 'l2', 'l3', 'l4', 'l5', 'l6'].filter(k => k !== 'l4' || (I.shower && I.bsink))).slice(0, 4), fmK = sd() * 3 | 0, keyV = sd() * 3 | 0, swap3 = sd() < .5, again = N.m.n > 0 && !(N.m.n % 4 === 3);
  const perm = (() => { const a = shuf(Object.keys(LS).filter(k => LS[k] && map.room(LS[k].x, LS[k].z) !== 'out')).slice(0, 3); for (let i = 2; i > 0; i--) { const j = sd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; })(), knocks = Object.fromEntries(Object.keys(LS).map(k => [k, 2 + (sd() * 4 | 0)]));
  if (perm.every(k => knocks[k] === knocks[perm[0]])) knocks[perm[2]] = knocks[perm[2]] > 3 ? 2 : 5;
  const code = perm.map(k => knocks[k]), clk = [pickS([7, 8, 9, 10]), pickS([10, 20, 25, 40, 50])], mirK = pickS(['bed', 'stove', 'books'].filter(k => k !== 'books' || shelf())), codeA = 12 + (sd() * 86 | 0), codeB = 12 + (sd() * 86 | 0);
  function shelf() { const e = Object.values(ctx.world.movables).find(q => q.key === 'm6'); return e && map.room(e.x, e.z) !== 'out' ? e : null; }
  const dres = Object.values(ctx.world.movables).find(q => q.key === 'm20');
  const drawers = [['ksink', 'الدرج'], ['kcounter', 'الدرج'], ['bedlampL', 'درج الكومودينو'], ['bedlampR', 'درج الكومودينو'], ['tv', 'درج التلفزيون'], ['stove', 'الفرن']].filter(d => I[d[0]] && map.room(I[d[0]].x, I[d[0]].z) !== 'out').map(([id, n]) => ({ id, n, it: I[id] })); if (dres && map.room(dres.x, dres.z) !== 'out') drawers.push({ id: 'dres', n: 'درج التسريحة', it: dres });
  const flIn = pickS(drawers.filter(d => ['ksink', 'kcounter', 'dres', 'bedlampL'].includes(d.id)).map(d => d.id)), rest = drawers.map(d => d.id).filter(k => k !== flIn), batIn = new Set(); while (batIn.size < Math.min(3, rest.length)) batIn.add(rest[sd() * rest.length | 0]);

  /* ---------- أماكن الاستخباء ---------- */
  const spots = []; {
    const add = (id, it, k, dx, dz, y, ex, ez) => { if (!it || map.room(it.x, it.z) === 'out') return; const p = map.local(it, dx, dz), e = map.local(it, ex, ez), o = map.near(e[0], e[1], 2); spots.push({ id, k, x: p[0], z: p[1], y, ox: o[0], oz: o[1], yaw: Math.atan2(e[0] - it.x, e[1] - it.z) }); };
    add('wd', I.wardrobe, 'wd', 0, .42, 1.5, 0, 1.0); add('sh', I.shower, 'cu', 0, .5, 1.5, 0, 1.0); add('tb', I.table, 'cl', -.1, 0, .42, -1.25, 0);
    const beh = (id, it, L) => { if (!it) return; for (const [dx, dz] of L) { const p = map.local(it, dx, dz); if (!map.grid.freeAt(p[0], p[1])) continue; if (map.room(p[0], p[1]) === 'out') continue; spots.push({ id, k: 'bh', x: p[0], z: p[1], y: .78, ox: p[0], oz: p[1], yaw: Math.atan2(it.x - p[0], it.z - p[1]), low: 1 }); return; } };
    beh('sofa', I.sofa, [[0, -.85], [.6, -.85], [-.6, -.85], [1.5, 0], [-1.5, 0]]); beh('bed', I.bed, [[-1.3, .6], [1.3, .6], [1.3, -.3], [-1.3, -.3], [0, 1.45]]);
    spots.push({ id: 'rk', k: 'cu', x: 3.86, z: -.42, y: 1.5, ox: 4.15, oz: -1.05, yaw: PI, wing: 1 }, { id: 'ow', k: 'wd', x: 7.15, z: -5.3, y: 1.5, ox: 7.15, oz: -4.85, yaw: 0, wing: 1 });
  }
  N.wingOpen = () => ch() > 1 || st() >= 6; N.spots = () => spots.filter(s => !s.wing || N.wingOpen()); const spotOf = id => spots.find(s => s.id === id);
  N.anger = () => { const c = ch(), n = LET.filter(k => got(k)).length; return clamp(c === 1 ? .12 : c === 2 ? .3 + n * .12 : .72 + (S().caps || 0) * .06, 0, 1); };
  const got = k => !!(S().docs && S().docs[k]), want = k => LET.includes(k) && !got(k);

  /* ---------- الأبواب ---------- */
  N.door = (id, open, o = {}) => { const d = map.doors[id]; if (!d) return; const f = o.from, side = f ? (d.ax === 'x' ? (f.z > d.z ? 1 : -1) : (f.x > d.x ? -1 : 1)) : o.side || 1; N.set('dr/' + id, { o: open ? 1 : 0, s: side, p: o.sp || null, c: o.creak ? 1 : null, q: o.quiet ? 1 : null, h: o.hand ? 1 : null, n: (Math.random() * 1e6) | 0 }); };
  let drN = {};
  function syncDoors(quick) { const q = S().dr || {}; for (const k in q) { const d = q[k]; if (!d || !map.doors[k]) continue; if (drN[k] === d.n && !quick) continue; drN[k] = d.n; if (quick) map.snap(k, !!d.o, d.s || 1); else map.setDoor(k, !!d.o, { side: d.s, sp: d.p || undefined, creak: d.c, quiet: d.q, force: 1 }); } }

  /* ---------- الورق والدفتر ---------- */
  const ranked = () => LET.filter(got).sort((x, y) => (S().docs[x].t || 0) - (S().docs[y].t || 0) || LET.indexOf(x) - LET.indexOf(y));   // أول جواب لقيتوه هو الأول، أيًا كان مكانه
  const docTx = k => {
    const d = TX.DOCS[/^l\d/.test(k) ? 'l' + (1 + Math.max(0, ranked().indexOf(k))) : k]; let a = d.a, b = d.b; if (k === 'lock') { a = TX.lockHint(perm, 'a'); b = TX.lockHint(perm, 'b'); }
    if (k === 'clk') { a = `العقرب الصغير كان على <b>${TX.CLK_H[clk[0]]}</b> بالظبط…`; b = `…والعقرب الكبير كان على <b>${TX.CLK_M[clk[1]]}</b>.`; }
    return { n: d.n, a, b, end: d.end };
  };
  function docHTML(k, u) {
    const d = docTx(k), sh = S().docs?.[k], full = !N.two() || (sh && sh.full), my = N.side(), w = mateN(), f = N.mate()?.g === 'f';
    if (full) return `<h4>${d.n}</h4><p>${d.a}</p><p>${d.b}</p><p class="mut">${d.end}</p>`;
    return `<h4>${d.n}</h4><p>${d[my]}</p><p class="mut">${my === 'a' ? 'الورقة مقطوعة من النص. النص التاني' : 'أول الورقة مقطوع. النص الأول'} على موبايل ${ctx.esc(w)}، ${g('خليه', 'خليه')} ${f ? 'تقراهولك' : 'يقراهولك'}.</p>`.replace(`${g('خليه', 'خليه')} ${f ? 'تقراهولك' : 'يقراهولك'}`, f ? 'خليها تقراهولك' : 'خليه يقراهولك');
  }
  const seenD = new Set(); let badge = 0;
  function showDoc(k) { seenD.add(k); snd.my('nPaper', .8); const p = hud.page(docHTML(k) + '<button data-x>طبّق الورقة</button>'); return p; }
  function gotDoc(k) { if (!got(k)) N.set('docs/' + k, { u: uid, t: N.now() }); N.ev('doc', { d: k, u: uid }); }
  // صفحات بتتكتب لوحدها: واحدة أول الفصل التالت وواحدة في الآخر
  const secN = () => Math.min(TX.SEC.length, Math.max((N.save && N.save.sec) || 0, S().sec || 0)), secAdd = () => { if (!N.host() || secN() >= TX.SEC.length) return; const n = secN() + 1; N.set('sec', n); ctx.net.set('nightSave/sec', n); };
  function book() {
    snd.my('nPaper', .7); badge = 0; E.nb.querySelector('i').classList.add('hide'); const L = ['note', 'lock', 'ticket', 'clk', ...ranked(), 'safia', 'sister'].filter(got); L.forEach(k => seenD.add(k));
    hud.page(`<h4>الدفتر</h4>${L.length ? '' : '<p class="mut">لسه مفيش حاجة. أي ورقة تلاقوها هتتكتب هنا.</p>'}${L.map(k => { const h = docHTML(k); return `<div style="border-bottom:1px solid rgba(90,56,20,.35);margin-bottom:10px">${h}</div>`; }).join('')}${S().mir && !got('l4') ? `<p class="mut">على المراية: «${TX.MIRROR[mirK]}»</p>` : ''}${N.shots && N.shots.length ? `<div style="display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px">${N.shots.map(c => `<img src="${c.toDataURL('image/jpeg', .7)}" style="width:30%;border:5px solid #e9e2cf;box-sizing:border-box">`).join('')}</div>` : ''}${S().sp && !S().one ? `<p class="mut">بطاريات في جيبكم: ${S().sp}</p>` : ''}${N.duo ? N.duo.secret() : ''}${secN() ? `<p class="mut">ناحية التانية من الدفتر، بخط مش خطكم:</p>${TX.SEC.slice(0, secN()).map(x => `<p>${x}</p>`).reverse().join('')}` : ''}<p class="mut">${goal()}</p><button data-x>اقفل</button>`);
  }
  /* ---------- الهدف ---------- */
  function goal() {
    const c = ch(), s = st(), two = N.two(), n = LET.filter(got).length;
    if (c === 1) return ['', 'حد بيخبط على باب البيت', '', 'النور قطع. دوّروا على الكشاف في الأدراج', 'في نور طالع من ناحية السفرة…', got('lock') ? 'اسمعوا الخبط في البيت، وافتحوا القفل اللي على الأوضة المقفولة' : 'الخبط جاي من الأوضة المقفولة', 'الباب اتفتح على مكان مكانش هنا', ''][s] || '';
    if (c === 2) return !S().coat ? 'لازم حد يلبس البالطو اللي على الشماعة. في حاجة متخيّطة في جيبه' : n < 4 ? `دوّروا على جوابات حسن (${n} من 4)` : 'في حاجة ورا صورة الفرح';
    if (c === 3) return s === 0 ? (two ? 'كل واحد محبوس في أوضة. الرقم اللي عندك بيفتح باب التاني' : 'الباب مقفول برقم. دوّر حواليك') : s === 1 ? 'السفرة مستنية. الجوابات في إيديكم: هتعملوا بيها إيه؟' : s === 2 ? (two ? 'اللي لابس البالطو يقعد مكان حسن، والتاني يقرا الجوابات بصوته' : 'اقعد مكان حسن، واقرا الجوابات بصوتك') : '';
    return '';
  }

  /* ---------- البيت بيدلّ على إيه دلوقتي ---------- */
  const nLs = () => S().ls ? Object.keys(S().ls).length : 0;
  const mark = () => { const s = S(); return [ch(), st(), Object.keys(s.docs || {}).length, s.coat ? 1 : 0, s.flg ? 1 : 0, nLs(), s.mir ? 1 : 0, s.ck ? 1 : 0, s.wc || s.prp ? 1 : 0, s.key ? 1 : 0, s['u' + room3(uid)] ? 1 : 0, N.wantKey || 0, s.cap && N.mate() && s.cap[N.mate().uid] ? 'c' : ''].join(); };
  function helpKey() { const c = ch(), s = st(), t = aims()[0]; if (c === 1) return s === 3 ? 'fl' : s === 5 ? (!got('lock') ? 'hint' : 'lock') : s === 6 ? 'coat' : null; if (c === 2) return !S().coat ? 'coat' : t ? t.k : null; return s === 0 ? 'num' : s === 1 ? 'pick' : s === 2 ? 'sit' : null; }
  function aims() {
    const c = ch(), s = st(), S0 = S(), P = (it, y = 1) => [it.x, y, it.z], F0 = map.doors.front, m = N.mate(); if (m && S0.cap && S0.cap[m.uid]) { const q = capP(m.uid); return [{ k: 'cap', p: [q[0], 1.2, q[1]], any: 1, dark: 1, s: [['nThump', 0], ['nThump', 380, .8], ['nRattle', 900, .7]] }]; }
    if (c === 1) {
      if (s === 1) return [{ k: 'front', p: [F0.x, 1, 5.8], dark: 1, s: [] }]; if (s === 3 && !S0.flg) { const d = drawers.find(q => q.id === flIn); return [{ k: 'fl', p: P(d.it, .7), any: 1, s: [['drawer', 0, .8], ['nFlick', 700]] }]; }
      if (s === 4 && I.table) return [{ k: 'tab', p: P(I.table), any: 1, s: [['nPlates', 0, .8]] }]; if (s === 6) return S0.gone ? [{ k: 'coat', p: [4.95, 1.3, -.62], any: 1, s: [['nCreak', 0, .6], ['cloth', 900]] }] : [];
      if (s === 5) { if (!got('lock')) return [{ k: 'hint', p: [5.35, .15, .3], any: 1, s: [['nThump', 0], ['nThump', 420, .8]] }]; const o = perm.find(q => LS[q] && !(S0.ls && S0.ls[q])); return [o ? { k: 'ls', p: P(LS[o], 1.1), any: 1, s: [['nThump', 0, .8]] } : { k: 'pad', p: [map.doors.baby.x + .3, 1, .1], any: 1, s: [['nRattle', 0, .8]] }]; } return [];
    }
    if (c === 2) {
      if (s) return []; if (!S0.coat) return [{ k: 'coat', p: [4.95, 1.3, -.62], any: 1, s: [['cloth', 0], ['nWh', 900, .7]] }]; const L = [];
      if (want('l1')) L.push({ k: 'l1', p: [6.0, .75, -1.05], s: [['drawer', 0, .8]] }); if (want('l2')) L.push({ k: 'l2', p: [3.85, .5, -5.4], s: [['nCreak', 0, .7], ['nThump', 1100, .5]] }); if (want('l3')) L.push({ k: 'l3', p: [7.5, 1, -3], s: [['nChime', 0, .55]] });
      if (want('l5')) { const q = formP(fmK); L.push({ k: 'l5', p: [q[0], 1.2, q[2]], s: [['cloth', 0], ['nCreak', 500, .5]] }); } if (want('l6')) L.push({ k: 'l6', p: [3.5, .95, -3.35], s: [['nRattle', 0, .4]] });
      if (want('l4')) { if (!S0.mir && I.shower) L.push({ k: 'l4', p: P(I.shower, 1.2), s: [['nThump', 0, .4]], f: () => { ctx.loopOn('nt_gd', 'shower', { at: { x: I.shower.x, z: I.shower.z }, far: 16, vol: .8 }); N.after(3400, () => ctx.loopOff('nt_gd', .4)); } }); else if (S0.mir && l4it) L.push({ k: 'l4b', p: P(l4it, .8), s: [['cloth', 0]] }); }
      if (!L.length && !got('safia')) L.push({ k: 'wed', p: [5.5, 1.5, -5.6], any: 1, s: [['nThump', 0, .8], ['nThump', 500, .6]], f: () => { prop.wedK = 1; } }); return L;
    }
    if (s === 0) { const r = room3(uid); return S0['u' + r] ? [] : [{ k: 'num', p: PAP[r], s: [['nPaper', 0]] }, { k: 'pad', p: [map.doors[r].x, 1, map.doors[r].z - .1], s: [['nRattle', 0, .7]] }]; }
    if (s === 1) { const L = []; if (I.table) L.push({ k: 'put', p: P(I.table), s: [['nDrag', 0, .7]] }); if (I.stove && !N.wantKey) L.push({ k: 'burn', p: P(I.stove), s: [['nMatch', 0]] }); L.push(S0.key ? { k: 'front', p: [F0.x, 1, 5.7], s: [['nRattle', 0, .7]] } : { k: 'key', p: keyP, s: [['latch', 0], ['latch', 260, .8]] }); return N.wantKey && !S0.key ? L.slice(-1) : [L[gI++ % L.length]]; }
    return s === 2 && I.table ? [{ k: 'sit', p: P(I.table), any: 1, s: [['nDrag', 0, .6]] }] : [];
  }
  let gI = 0;
  /* ---------- الأزرار اللي بتظهر لوحدها ---------- */
  const acts = [], A = o => (acts.push({ r: 1.6, y: 1, ...o }), acts[acts.length - 1]); let nowA = [], scanT = 0, sel = null, lidN = 0;
  const itP = (it, dx = 0, y = 1, dz = .3) => { const p = map.local(it, dx, dz); return [p[0], y, p[1]]; }, free = () => !N.hide && !N.cap && !N.stuck && !hud.pg && !(S().sit && S().sit[uid]);
  // الأبواب
  for (const id of ['bed', 'bath', 'sew', 'hus', 'baby']) { const d = map.doors[id]; A({ id: 'dr_' + id, p: () => [d.x, 1.05, d.z], thru: 1, r: 1.5, when: () => free() && (id !== 'baby' || N.wingOpen()) && (!['sew', 'hus'].includes(id) || N.wingOpen()) && !d.hard, w: .16, label: () => S().lk && S().lk[id] ? 'زُق الباب' : d.want ? 'اقفل الباب' : 'افتح الباب', hold: 1, holdT: () => S().lk && S().lk[id] ? 4.5 : .12, start: () => { if (S().lk && S().lk[id]) { snd.at('nRattle', d, 1); N.noise(5); } }, run: () => { if (S().lk && S().lk[id]) N.set('lk/' + id, null); N.door(id, d.want ? 0 : 1, { from: me.pos, hand: 1 }); N.noise(d.want ? 3 : 2.6); } }); }
  // الأدراج
  drawers.forEach(d => A({ id: 'sr_' + d.id, p: itP(d.it, 0, d.id === 'stove' ? .5 : .62, .3), r: 1.55, when: () => free() && ch() === 1 && st() >= 3 && !(S().sr && S().sr[d.id]) || (free() && ch() > 1 && !(S().sr && S().sr[d.id]) && !(d.id === 'stove' && ch() === 3)), label: () => `فتّش ${d.n}`, hold: 1.5, start: () => { snd.at('drawer', d.it, .9); N.noise(2.4); }, run: () => search(d) }));
  function search(d) {
    N.set('sr/' + d.id, 1); if (d.id === flIn && !S().flg) { N.set('flg', 1); N.set('fl', { by: uid, on: 1 }); N.setBat(.72); snd.my('nFlick', 1); flTip(); return; }
    if (batIn.has(d.id)) { N.set('sp', (S().sp || 0) + 1); snd.my('nDial', 1); hud.say('حجرين بطارية', 1500); return; }
    if (!N.fear.jump(d.it)) snd.at('latch', d.it, .5, 7);
  }
  const flTip = () => { if (ctx.store.get('ntTip3', 0)) return; ctx.store.set('ntTip3', 1); N.after(900, () => hud.say(g('دوس على الكشاف في إيدك يطفي وينوّر، ودوسة طويلة تسيبه على الأرض', 'دوسي على الكشاف في إيدك يطفي وينوّر، ودوسة طويلة تسيبه على الأرض'), 5200)); };
  // باب البيت
  A({ id: 'front', p: () => [map.doors.front.x, 1.05, 6], thru: 1, r: 1.9, when: () => free() && ((ch() === 1 && st() === 1) || (ch() === 3 && st() === 1)), label: () => ch() === 1 ? 'افتح' : S().key ? 'افتح باب البيت' : 'الباب مقفول', hold: 1, holdT: () => ch() === 1 ? .5 : 4.6, start: () => { if (ch() === 3) { snd.at(S().key ? 'nRattle' : 'nRattle', map.doors.front, 1); N.noise(S().key ? 9 : 5); } }, run: () => { if (ch() === 1) { N.set('st', 2); N.set('st2', N.now()); N.door('front', 1, { side: -1 }); } else if (!S().key) (snd.my('nRattle', .9), N.wantKey = 1, N.guide && N.guide.nudge()); else if (N.two() && Math.hypot(N.mate().char.pos.x - map.doors.front.x, N.mate().char.pos.z - 6) > 3.2) hud.say(`مش من غير ${ctx.esc(mateN())}. ${N.mate().g === 'f' ? 'هاتها' : 'هاته'} هنا الأول`); else finish(2); } });
  // السفرة
  if (I.table) A({ id: 'note', p: () => { const q = prop.tw(.62, .3); return [q[0], .8, q[1]]; }, r: 1.9, when: () => free() && S().tset && !got('note'), label: () => 'اقرا الورقة', hold: .4, run: () => { gotDoc('note'); showDoc('note'); if (st() === 4) N.after(900, () => N.set('st', 5)); } });
  A({ id: 'hint', p: () => [5.35, .15, .3], r: 1.7, when: () => free() && ch() === 1 && st() === 5 && !got('lock'), label: () => 'خد الورقة', hold: .4, run: () => { gotDoc('lock'); showDoc('lock'); } });
  A({ id: 'pad', p: () => [map.doors.baby.x + .3, 1.02, .05], thru: 1, r: 1.6, when: () => free() && ch() === 1 && st() === 5, label: () => 'القفل', w: -.05, run: () => padlock(3, code, () => { N.set('st', 6); N.set('st6', N.now()); snd.at('nUnlock', map.doors.baby, 1); }) });
  for (const k of perm) A({ id: 'ls_' + k, p: itP(LS[k], 0, 1.1, .2), r: 1.6, when: () => free() && ch() === 1 && st() === 5 && got('lock') && !lsn, label: () => 'حط ودنك', w: -.03, hold: .7, run: () => listen(k) });
  let lsn = 0;
  function listen(k) { lsn = 1; const it = LS[k], n = knocks[k]; snd.hush(n * .75 + 2); let i = 0; const f = () => { if (N.cap) { lsn = 0; return; } if (i++ >= n) { lsn = 0; N.set('ls/' + k, 1); return; } snd.at('nThump', it, 1, 9); view.shake = .3; try { navigator.vibrate && navigator.vibrate(45); } catch { } N.after(760, f); }; N.after(1300, f); N.ev('lsn', { p: k }); N.noise(2.2); }
  // قفل بأرقام
  function padlock(n, want, ok) {
    let v = Array(n).fill(0); const p = hud.page(`<h4>قفل نحاس</h4><div class="wh">${v.map((_, i) => `<div><button data-u="${i}">▲</button><b>0</b><button data-d="${i}">▼</button></div>`).join('')}</div><button data-o>شد القفل</button><button data-x>سيبه</button>`, 'dk'), B = p.querySelectorAll('.wh b');
    p.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; for (const [k, s] of [['u', 1], ['d', -1]]) if (b.dataset[k] !== undefined) { const i = +b.dataset[k]; v[i] = (v[i] + s + 10) % 10; B[i].textContent = v[i]; snd.my('nDial', .8); N.noise(1.2); } if ('o' in b.dataset) { if (v.join() === want.join()) { hud.close(); ok(); } else { snd.my('nRattle', .7); N.noise(5); b.textContent = 'لأ… مش هو'; } } });
  }
  // البالطو
  A({ id: 'coat', p: () => [4.95, 1.25, -.62], r: 1.5, when: () => free() && !S().coat && ((ch() === 1 && st() === 6 && S().gone) || ch() === 2), label: () => 'البس البالطو', hold: 1.6, start: () => snd.my('cloth', .8), run: () => { N.set('coat', uid); gotDoc('ticket'); N.after(500, () => showDoc('ticket')); if (ch() === 1) N.set('st', 7), N.set('st7', N.now()); N.ev('coat', { u: uid }); } });
  // (١) درج الطرقة: مفتوح طول ما حد باصص على صورة الفرح
  A({ id: 'wedc', p: () => [5.5, 1.6, -5.8], r: 2.2, when: () => free() && ch() === 2 && !N.two() && want('l1') && !S().wc && N.wedHint, label: () => 'سيب شمعة قدام الصورة', hold: 1.2, run: () => { N.set('wc', uid); snd.my('nMatch', .8); } });
  A({ id: 'draw', p: () => [6.0, .72, -1.05], r: 1.5, w: -.05, when: () => free() && ch() === 2 && S().coat && want('l1'), label: () => prop.drawerK > .8 ? 'خد الجواب' : 'افتح الدرج', hold: 1, holdT: () => prop.drawerK > .8 ? .35 : .9, run: () => { if (prop.drawerK > .8) { gotDoc('l1'); showDoc('l1'); } else { snd.at('drawer', prop.console.position, .8); N.ev('wedh', {}); hud.say(N.two() ? 'بيتقفل لوحده… كأنه مش عايز حد يفتحه وهما مش متشافين' : 'بيتقفل لوحده… كأنه مستني حد يبص على صورتهم'); } } });
  // (٢) صندوق الجهاز: واحد يرفع الغطا والتاني ياخد
  A({ id: 'lid', p: () => [3.85, .5, -5.3], r: 1.5, when: () => free() && ch() === 2 && want('l2') && !S().prp && (N.two() ? !(N.mate().nt.h === 'lid') : true), label: () => !N.two() && S().rul ? 'اسند الغطا بالمسطرة' : 'ارفع الغطا', hold: 1.1, keep: () => N.two() || !S().rul, start: () => { my.h = 'lid'; snd.at('nCreak', { x: 3.85, z: -5.5 }, .8); N.noise(4); }, stop: () => { if (my.h === 'lid') { my.h = null; snd.at('coSlam', { x: 3.85, z: -5.5 }, .5); N.noise(5); } }, run: () => { if (!N.two()) { if (S().rul) { my.h = null; N.set('prp', 1); } else hud.say('تقيل، ولو سبته هيقفل. محتاج حاجة أسنده بيها'); } } });
  A({ id: 'ruler', p: () => [4.6, .5, -3], r: 1.5, when: () => free() && ch() === 2 && !N.two() && !S().rul && want('l2'), label: () => 'خد المسطرة', hold: .3, run: () => { N.set('rul', 1); prop.ruler.visible = false; } });
  A({ id: 'trk', p: () => [3.95, .45, -5.45], r: 1.55, w: -.1, when: () => free() && ch() === 2 && want('l2') && N.lidOpen && prop.lidK > .8 && my.h !== 'lid', label: () => 'خد الجواب', hold: 1, start: () => snd.my('cloth', .6), run: () => { gotDoc('l2'); showDoc('l2'); } });
  // (٣) ساعة المكتب
  A({ id: 'clkp', p: () => [7.55, .85, -3.2], r: 1.5, when: () => free() && ch() === 2 && want('l3') && !got('clk'), label: () => 'خد الورقة', hold: .3, run: () => { gotDoc('clk'); showDoc('clk'); } });
  A({ id: 'clock', p: () => [7.55, 1.0, -2.88], r: 1.5, when: () => free() && ch() === 2 && got('clk') && want('l3'), label: () => S().ck ? 'خد الجواب' : 'اظبط الساعة', run: () => { if (S().ck) { gotDoc('l3'); showDoc('l3'); } else clockUI(); } });
  let ckv = [3, 47]; function clockUI() {
    const p = hud.page(`<h4>ساعة واقفة</h4><div class="wh"><div><button data-h="1">▲</button><b class="h">3</b><button data-h="-1">▼</button></div><div><button data-m="5">▲</button><b class="m">45</b><button data-m="-5">▼</button></div></div><p class="mut" style="text-align:center">الساعات على الشمال، والدقايق على اليمين</p><button data-o>لف الزنبرك</button><button data-x>سيبها</button>`, 'dk'); ckv = [ckv[0], Math.round(ckv[1] / 5) * 5 % 60]; const up = () => { p.querySelector('.h').textContent = ckv[0]; p.querySelector('.m').textContent = String(ckv[1]).padStart(2, '0'); prop.setClock(...ckv); }; up();
    p.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.h) { ckv[0] = (ckv[0] - 1 + +b.dataset.h + 12) % 12 + 1; snd.my('nDial', .7); up(); } if (b.dataset.m) { ckv[1] = (ckv[1] + +b.dataset.m + 60) % 60; snd.my('nDial', .6); up(); } if ('o' in b.dataset) { if (ckv[0] === clk[0] && ckv[1] === clk[1]) { hud.close(); N.set('ck', 1); N.ev('chime', {}); N.noise(12); } else { snd.my('nRattle', .5); b.textContent = 'مش بتلف'; N.noise(3); } } });
  }
  // (٥) المانيكانات: واحد فيهم بس اللي بيبصلك، والجواب متخيّط جواه
  const formP = i => { const q = V3(); prop.forms[i].getWorldPosition(q); return [q.x, 1.25, q.z]; }; N.formK = () => want('l5') && ch() === 2 ? fmK : -1;
  prop.forms.forEach((_, i) => A({ id: 'fm_' + i, p: () => formP(i), r: 1.5, w: .05, when: () => free() && ch() === 2 && S().coat && want('l5') && !(S().fm && S().fm[i]), label: () => 'فتّش جواه', hold: 1.7, start: () => { snd.at('cloth', { x: formP(i)[0], z: formP(i)[2] }, .9); N.noise(2); }, run: () => { if (i === fmK) { gotDoc('l5'); showDoc('l5'); } else { N.set('fm/' + i, 1); snd.at('coSlam', { x: formP(i)[0], z: formP(i)[2] }, .5); N.noise(6.5); } } }));
  // (٦) ماكينة الخياطة بتشتغل لوحدها: حد يمسك العجلة، والتاني يسحب الورقة من تحت الإبرة
  const swOn = () => ch() === 2 && want('l6') && !!S().coat && !hs0().includes('sew') && N.now() % 9000 < (N.two() ? 7800 : 4600), hs0 = () => [my.h, N.mate()?.nt.h];
  A({ id: 'swh', p: () => [3.42, .98, -3.62], r: 1.5, when: () => free() && ch() === 2 && want('l6') && S().coat && N.two() && N.mate().nt.h !== 'sew', label: () => 'امسك العجلة', hold: .4, keep: () => true, start: () => { my.h = 'sew'; snd.at('nRattle', { x: 3.4, z: -3.4 }, .5); }, stop: () => { if (my.h === 'sew') my.h = null; }, run: () => { } });
  A({ id: 'swp', p: () => [3.5, .84, -3.12], r: 1.5, w: -.04, when: () => free() && ch() === 2 && want('l6') && S().coat && my.h !== 'sew', label: () => 'اسحب الورقة', hold: 1.3, start: () => snd.my('cloth', .6), during: () => { if (swOn()) { hud.press(0); snd.my('nSting', .35); view.shake = .5; try { navigator.vibrate && navigator.vibrate(70); } catch { } N.noise(6); } }, run: () => { gotDoc('l6'); showDoc('l6'); } });
  const front = it => (me.pos.x - it.x) * Math.sin(it.ry) + (me.pos.z - it.z) * Math.cos(it.ry);
  // (٤) بخار المراية: السخن مفتوح من الدش، والكلام بيبان على المراية
  if (I.shower && I.bsink) {
    A({ id: 'shw', p: itP(I.shower, .1, 1.15, .4), r: 1.6, w: .04, when: () => free() && ch() === 2 && S().coat && want('l4') && !S().mir && !(N.mate() && N.mate().nt.h === 'shw'), label: () => 'افتح السخن', hold: 1, keep: () => true, start: () => { my.h = 'shw'; if (!N.two()) N.set('stm', N.now()); N.noise(6); }, stop: () => { if (my.h === 'shw') my.h = null; }, run: () => { } });
    A({ id: 'mir', p: itP(I.bsink, 0, 1.6, -.2), r: 1.7, when: () => free() && ch() === 2 && !S().mir && steam > .62 && front(I.bsink) > .3, label: () => 'اقرا المراية', hold: .8, run: () => { N.set('mir', 1); snd.my('nWh', .8); hud.say(`«${TX.MIRROR[mirK]}»`, 3600); N.ev('mirr', {}); } });
  }
  const l4it = { bed: I.bed, stove: I.stove, books: shelf() }[mirK]; if (l4it) A({ id: 'l4', p: mirK === 'bed' ? itP(I.bed, -.45, .65, -.72) : itP(l4it, 0, mirK === 'stove' ? .5 : 1.1, .2), r: mirK === 'bed' ? 2.1 : 1.6, w: -.08, when: () => free() && ch() === 2 && S().mir && want('l4'), label: () => mirK === 'bed' ? 'ارفع المخدة' : mirK === 'stove' ? 'افتح الفرن' : 'دوّر ورا الكتب', hold: 1.4, start: () => snd.my(mirK === 'bed' ? 'cloth' : 'drawer', .8), run: () => { gotDoc('l4'); showDoc('l4'); } });
  A({ id: 'behind', p: () => [5.5, 1.6, -5.8], r: 1.8, when: () => free() && ch() === 2 && LET.every(got) && !got('safia'), label: () => 'شيل الصورة', hold: 2, start: () => snd.hush(6), run: () => { gotDoc('safia'); const p = showDoc('safia'); hud.pg.onclosed = null; N.set('st', 2); N.set('st2b', N.now()); } });
  // الفصل التالت: كل واحد في أوضة
  const room3 = u => N.two() ? ((N.sideOf(u) === 'a') !== swap3 ? 'bed' : 'hus') : 'bed', PAP = { bed: I.bed ? itP(I.bed, 0, .75, .95) : [-4.5, .8, -3.6], hus: [7.5, .9, -3.35] };
  for (const r of ['bed', 'hus']) {
    A({ id: 'num_' + r, p: PAP[r], r: 2, when: () => free() && ch() === 3 && st() === 0 && room3(uid) === r, label: () => 'اقرا الرقم', hold: .3, run: () => { const c = N.two() ? (r === 'bed' ? codeB : codeA) : codeA; snd.my('nPaper', .7); hud.page(`<h4>محفور بمسمار</h4><p style="font-size:54px;text-align:center;letter-spacing:6px">${c}</p><p class="mut">${N.two() ? `ده مش باب أوضتك. ده باب ${ctx.esc(mateN())}. ${N.mate().g === 'f' ? 'قولهولها' : 'قولهوله'}، والرقم اللي ${N.mate().g === 'f' ? 'عندها' : 'عنده'} بيفتحلك.` : 'رقم… والباب عليه قفل برقمين.'}</p><button data-x>تمام</button>`); } });
    A({ id: 'lk3_' + r, p: () => { const d = map.doors[r]; return [d.x, 1.05, d.z]; }, thru: 1, r: 1.6, w: -.2, when: () => free() && ch() === 3 && st() === 0 && room3(uid) === r && !S()['u' + r], label: () => 'القفل', run: () => { const c = r === 'bed' ? codeA : codeB; padlock(2, String(c).split('').map(Number), () => { N.set('u' + r, 1); snd.at('nUnlock', map.doors[r], 1); N.noise(6); }); } });
  }
  // الاختيار
  A({ id: 'sis', p: () => [7.15, 1.2, -5.2], r: 1.7, when: () => free() && ch() === 3 && !got('sister'), label: () => 'فتّش الدولاب القديم', hold: 1.5, start: () => snd.at('nCreak', { x: 7.1, z: -5.5 }, .7), run: () => { gotDoc('sister'); showDoc('sister'); } });
  const KP = [[6.335, 1.35, -5.05, PI / 2], [4.665, 1.35, -5.0, -PI / 2], [4.785, 1.35, -5.35, PI / 2]][keyV]; prop.key.position.set(KP[0], KP[1], KP[2]); prop.key.rotation.y = KP[3]; const keyP = [KP[0] + Math.sin(KP[3]) * .06, 1.3, KP[2]];
  A({ id: 'key', p: () => keyP, r: 1.6, when: () => free() && ch() === 3 && !S().key, label: () => 'خد المفتاح', hold: .5, run: () => { N.set('key', 1); snd.my('latch', .9); N.ev('keyy', {}); } });
  const mine = () => !N.two() || S().coat === uid || S().coat !== N.mate().uid;
  if (I.table) {
    A({ id: 'put', p: () => { const q = prop.tw(-.4, -.34); return [q[0], .85, q[1]]; }, r: 1.9, when: () => free() && ch() === 3 && st() === 1, label: () => 'حط الجوابات في الطبق', hold: 2, run: () => { N.set('st', 2); snd.my('nPaper', 1); } });
    A({ id: 'sith', p: () => { const q = prop.tw(-.4, -.72); return [q[0], .75, q[1]]; }, r: 1.7, w: -.05, when: () => free() && ch() === 3 && st() === 2 && !(S().sit && Object.keys(S().sit).length), label: () => mine() ? 'اقعد مكان حسن' : 'الكرسي', hold: 1, run: () => mine() ? sit(true) : hud.say(`الكرسي ده مستني اللي لابس البالطو. ${ctx.esc(mateN())} ${N.mate().g === 'f' ? 'تقعد وإنت تقرالها' : 'يقعد وإنتي تقريله'}`) });
    A({ id: 'read', p: () => { const q = prop.tw(-.4, -.1); return [q[0], .9, q[1]]; }, r: 2.4, w: -.2, when: () => !N.cap && !N.hide && !hud.pg && ch() === 3 && st() === 2 && S().sit && Object.keys(S().sit).length && (N.two() ? !S().sit[uid] : S().sit[uid]), any: 1, label: () => 'اقرا الجوابات بصوتك', hold: 26, keepK: 1, start: () => { my.h = 'read'; }, stop: () => { my.h = null; }, during: (dt, k) => reading(k), run: () => { my.h = null; finish(1); } });
    A({ id: 'upc', p: () => { const q = prop.tw(-.4, 1.0); return [q[0], 1.0, q[1]]; }, r: 3, w: .5, when: () => !hud.pg && S().sit && S().sit[uid] && !S().end, any: 1, label: () => 'قوم', hold: .8, run: () => { sit(false); N.ev('broke', {}); } });
  }
  if (I.stove) A({ id: 'burn', p: itP(I.stove, 0, .95, .1), r: 1.6, when: () => free() && ch() === 3 && st() === 1, label: () => 'احرق الجوابات', hold: 3.4, start: () => { snd.my('nMatch', 1); N.ev('burnw', {}); }, run: () => finish(3) });
  // حبيبك
  A({ id: 'give', p: () => { const c = N.mate().char.pos; return [c.x, 1.25, c.z]; }, r: 1.5, w: .22, when: () => free() && N.mate() && !N.mate().nt.hd && !(S().cap && S().cap[N.mate().uid]) && N.hasFl(), label: () => `${N.mate().g === 'f' ? 'اديها' : 'اديله'} الكشاف`, hold: .5, run: () => { const b = N.batt(); N.set('bat', +b.toFixed(3)); N.set('fl', { by: N.mate().uid, on: 1 }); snd.my('cloth', .4); } });
  A({ id: 'flup', p: () => [F().x, F().y + .1, F().z], r: 1.7, when: () => free() && F() && !F().by && !S().one, label: () => 'خد الكشاف', hold: .2, run: () => { N.set('fl', { by: uid, on: F().on ? 1 : 0 }); } });
  const capP = u => { const c = S().cap[u], s = spotOf(c.k); return c.k === 'tb2' ? prop.tw(-.4, -.72) : [s.x, s.z]; };
  A({ id: 'save', p: () => { const q = capP(N.mate().uid); return [q[0], 1.15, q[1]]; }, r: 1.9, thru: 0, w: -.4, when: () => free() && N.mate() && S().cap && S().cap[N.mate().uid], label: () => N.mate().g === 'f' ? 'طلّعها' : 'طلّعه', hold: 2.6, start: () => { snd.my('nRattle', .5); N.noise(3.2); }, run: () => { const u = N.mate().uid; N.set('cap/' + u, null); N.ev('free', { u }); } });
  // الشمعة والبطارية
  A({ id: 'cndl', any: 1, w: 3, when: () => free() && N.hasCandle(uid) && !N.candleLit(uid), label: () => 'ولّع الشمعة', hold: 1.5, holdT: () => S().one ? 2.6 : 1.5, start: () => snd.my('nMatch', .8), run: () => N.set('co/' + uid, null) });
  A({ id: 'batt', any: 1, w: 3, when: () => free() && N.hasFl() && N.batt() < .1 && S().sp > 0, label: () => 'غيّر البطارية', hold: 2.8, start: () => { snd.my('nDial', .8); }, run: () => { N.set('sp', S().sp - 1); N.setBat(1); N.set('fl', { by: uid, on: 1 }); snd.my('nFlick', 1); } });
  A({ id: 'slip', p: () => N.guide.note.p, r: 1.7, w: -.1, when: () => free() && N.guide && N.guide.note, label: () => 'اقرا الورقة', hold: .3, run: () => { const k = N.guide.read(); snd.my('nPaper', .8); hud.page(`<p style="font-size:21px;line-height:2.1;transform:rotate(-1.2deg)">${TX.HELP[k](N.two(), N.f)}</p><button data-x>${g('سيبها', 'سيبيها')}</button>`); } });
  // الاستخباء
  spots.forEach(s => A({ id: 'hd_' + s.id, p: () => [s.low ? s.x + Math.sin(s.yaw) * .5 : s.x, s.low ? .5 : s.k === 'cl' ? .5 : 1.05, s.low ? s.z + Math.cos(s.yaw) * .5 : s.z], r: s.low ? 1.3 : 1.55, w: .1, when: () => free() && S().dark && (!s.wing || N.wingOpen()) && !(S().cap && Object.values(S().cap).some(c => c && c.k === s.id)) && !(N.mate() && N.mate().nt.hd === s.id) && !(s.id === 'tb' && ch() === 3 && st() === 2), label: () => g(TX.T.hide[s.id], TX.T.hide[s.id].replace('استخبى', 'استخبي')), hold: .55, run: () => hide(s) }));
  A({ id: 'unhide', any: 1, w: -9, when: () => !!N.hide && !hud.pg, label: () => g('اطلع', 'اطلعي'), hold: .25, run: () => unhide() });

  let s0fl = false;
  function hide(s) {
    if (N.hide || N.cap) return; N.hide = s; N.stuck = false; ctx.busy(true); snd.my('cloth', .8); if (s.k === 'wd') snd.at('nCreak', s, .35); me.path = []; me.place(s.x, s.z, s.yaw); me.mode = 'hide'; ctx.publish({ act: 'hide', obj: null });
    view.at = { x: s.x + (s.low ? 0 : 0), y: s.y, z: s.z, snap: 0 }; view.yaw = s.yaw; view.pitch = 0; E.hv.className = 'hv ' + s.k; E.hv.style.opacity = 1; air = Math.max(air, .5); E.br.classList.remove('hide'); if (s.id === 'ow') N.owOpen = .06; doorsW(s, 1);
    s0fl = !!(N.hasFl() && F().on); if (s0fl) { N.set('fl', { by: uid, on: 0 }); snd.my('nFlick', .7); } if (N.hasCandle(uid) && N.candleLit(uid)) { N.set('co/' + uid, 1); snd.my('nHold', .5); }
  }
  function doorsW(s, close) { if (s.id !== 'wd' || !I.wardrobe) return; const D = I.wardrobe.obj.userData.doors; if (!D) return; D.forEach((d, i) => { d.p.rotation.y = 0; }); }
  function unhide(quick) { const s = N.hide; if (!s) return; N.hide = null; brOn = false; my.br = 0; ctx.busy(false); me.mode = 'idle'; me.place(s.ox, s.oz, view.yaw); ctx.publish({ act: null, obj: null }); view.at = null; view.settle = .6; E.hv.style.opacity = 0; E.br.classList.add('hide'); if (!quick) { snd.my('cloth', .7); if (s0fl && N.hasFl()) N.after(350, () => { if (N.hasFl() && !N.hide) { N.set('fl', { by: uid, on: 1 }); snd.my('nFlick', .8); } }); } s0fl = false; N.owOpen = 0; }
  let air = 1, brOn = false, brS = 0; const brDn = e => { e.preventDefault(); if (air < .08) return; brOn = true; snd.my('nHold', .7); }, brUp = () => { if (!brOn) return; brOn = false; if (air < .5) { snd.my('nGasp', 1 - air); if (air < .12) N.noise(2.8); } };
  E.br.addEventListener('pointerdown', brDn); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) E.br.addEventListener(k, brUp);

  /* ---------- الكشاف: زرار، ودوسة مطوّلة تسيبه منوّر مكانه ---------- */
  let ltT = 0, ltDn = 0; hud.finger(E.lt, { down() { ltDn = 1; ltT = setTimeout(() => { ltDn = 0; drop(); }, 650); }, up(ok) { clearTimeout(ltT); if (ltDn && ok) toggle(); ltDn = 0; }, drop() { clearTimeout(ltT); ltDn = 0; } });
  function toggle() { if (!N.hasFl() || N.cap || N.hide) return; snd.my('nFlick', 1); N.set('fl', { by: uid, on: F().on ? 0 : 1 }); }
  function drop(at, q0) { if (!N.hasFl() || N.hide) return; const q = at || map.near(me.pos.x + Math.sin(view.yaw) * .45, me.pos.z + Math.cos(view.yaw) * .45, 1); N.set('bat', +N.batt().toFixed(3)); N.set('fl', { by: null, on: q0 || F().on ? 1 : 0, x: +q[0].toFixed(2), y: .066, z: +q[1].toFixed(2), dx: +Math.sin(view.yaw).toFixed(2), dy: .1, dz: +Math.cos(view.yaw).toFixed(2) }); snd.my('latch', .5); }

  N.vanish = s => vanish(s);
  N.noise = R => { if (N.host()) lady.noise(me.pos.x, me.pos.z, R, uid); else N.ev('ns', { x: +me.pos.x.toFixed(1), z: +me.pos.z.toFixed(1), R }); };

  /* ---------- مسكتك ---------- */
  N.catchP = u => { const s = S(); if (s.end || (s.cap && s.cap[u]) || lady.W.m === 'act') return; const hus = s.coat === u && ch() > 1, n = (s.caps || 0) + 1; N.set('caps', n); N.set('cap/' + u, { t: N.now(), k: hus && I.table ? 'tb2' : 'wd' in {} ? '' : jail(u) }); lady.go('act', { sp: 0 }); N.ev('catch', { u, h: hus ? 1 : 0 }); N.choice && N.choice(u); const W = lady.W, p = N.players().find(q => q.uid === u); if (p) W.ry = Math.atan2(p.x - W.x, p.z - W.z); W.ps = { k: 'reach' }; capT = 2.6; capU = u; };
  let capT = 0, capU = null; const jail = u => spots.some(s => s.id === 'wd') ? 'wd' : spots[0].id;
  function onCatch(v) {
    if (v.u !== uid) { snd.at('nScream', lady.C.root.position, .8, 24); N.after(2600, () => { if (S().cap && S().cap[v.u]) hud.say(`<b>${ctx.esc(mateN())}:</b> أنا ${v.h ? 'على السفرة' : 'في الدولاب'}!`, 3000); }); return; }
    hud.close(); if (N.hide) { const s = N.hide; unhide(1); me.place(s.ox, s.oz, view.yaw); } if (S().sit && S().sit[uid]) sit(false); N.cap = v.h ? 'tb2' : jail(uid); N.stuck = true; ctx.busy(true); my.h = null; hud.press(0); hud.say(''); if (N.hasFl()) N.after(1300, () => { drop(map.near(me.pos.x, me.pos.z), 1); });
    if (N.hasCandle(uid)) N.set('co/' + uid, 1); snd.my('nScream', 1); snd.my('nSting', .9); view.shake = 1.4; try { navigator.vibrate && navigator.vibrate([90, 40, 220]); } catch { } N.jaw = 1; const L = lady.C.root.position; view.turn(L.x, 1.52, L.z, 16); N.face = 1.5;
    N.after(1500, () => { hud.fade(1, .25); N.after(900, () => { if (N.cap) settle(v.h); }); });
  }
  function settle(h) {
    N.face = 0; view.release(); if (h) { const s = seatA(); me.setPose('sit', s); ctx.publish({ act: 'sit', obj: null }); const f = [Math.sin(s.ry), Math.cos(s.ry)]; view.at = { x: s.px + f[0] * .16, y: 1.2, z: s.pz + f[1] * .16, snap: 1 }; view.yaw = s.ry; view.pitch = -.05; }
    else { const s = spotOf(N.cap); me.place(s.x, s.z, s.yaw); me.mode = 'hide'; ctx.publish({ act: 'hide', obj: null }); view.at = { x: s.x, y: s.y, z: s.z, snap: 1 }; view.yaw = s.yaw; view.pitch = 0; E.hv.className = 'hv ' + s.k; E.hv.style.opacity = 1; }
    N.stuck = false; hud.fade(0, 1.4); hud.say(TX.NAAMA[h ? 'hus' : 'str'].catch, 3600); snd.my('nWh', .8);
  }
  // الكرسيين اللي قصاد بعض: 0 مكان حسن، 1 مكان نعمة
  const seat = N.seat = i => { const z = i ? .72 : -.72, q = prop.tw(-.4, z), t = I.table, b = map.near(...prop.tw(-1.35, i ? .9 : -.9), 2); return { px: q[0], pz: q[1], py: .48, ry: t.ry + (i ? PI : 0), ax: b[0], az: b[1] }; };
  const seatA = () => { const s = seat(0); if (me.pose) me.clearPose(); me.place(s.ax, s.az, s.ry); return s; };
  function freed() {
    const k = N.cap; if (!k) return; N.cap = null; N.stuck = false; ctx.busy(false); view.release(); N.face = 0; if (me.pose) me.clearPose(); const s = k === 'tb2' ? null : spotOf(k), q = s ? [s.ox, s.oz] : map.near(...prop.tw(-1.35, -.9), 2); me.mode = 'idle'; me.place(q[0], q[1], view.yaw); ctx.publish({ act: null, obj: null }); view.at = null; view.settle = .5; E.hv.style.opacity = 0; hud.fade(0, .4); snd.my('nGasp', .8);
  }

  /* ---------- القعدة على السفرة (الفصل التالت) ---------- */
  function sit(on) { if (on) { const s = seatA(); me.setPose('sit', s); ctx.busy(true); ctx.publish({ act: 'sit', obj: null }); view.at = { x: s.px + Math.sin(s.ry) * .16, y: 1.2, z: s.pz + Math.cos(s.ry) * .16 }; view.yaw = s.ry; N.set('sit/' + uid, 1); snd.my('creak', .7); } else { N.set('sit', null); if (me.pose) me.clearPose(); ctx.busy(false); me.mode = 'idle'; const q = map.near(...prop.tw(-1.35, -.9), 2); me.place(q[0], q[1], view.yaw); view.at = null; view.settle = .5; ctx.publish({ act: null, obj: null }); } }
  let rdI = -1; function reading(k) { const n = LET.length, i = Math.min(n * 2 - 1, k * n * 2 | 0); if (i === rdI) return; rdI = i; const d = docTx(ranked()[i >> 1] || LET[i >> 1]), t = (i % 2 ? d.b : d.a).replace(/<[^>]+>/g, '').replace(/\n/g, ' '); N.ev('rd', { i, x: t }); }

  /* ---------- النهاية ---------- */
  function finish(e) { if (S().end) return; N.set('end', e); N.ev('fin', { e }); }
  let ending = false;
  async function endShow(e) {
    if (ending) return; ending = true; document.body.classList.add('ntend'); hud.close(); hud.press(0); const lf = e === 4 && S().lf === uid, Z = e === 4 ? { ...TX.ENDS[4], l: TX.ENDS[4][lf ? 'out' : 'in'](N.f, N.mate()?.g === 'f') } : TX.ENDS[e], w = ms => new Promise(r => N.after(ms, r)); if (N.hide) unhide(1); if (N.cap) freed(); N.stuck = true; ctx.busy(true); if (N.odd && N.odd.inside) me.place(...map.near(-4, 2), 0); lady.go('act'); N.fear.stop = true; 
    ctx.loopOff('nt_te');
    if (e === 1) {
      if (N.host()) { const q = prop.tw(-.4, .72); lady.W.x = q[0]; lady.W.z = q[1]; lady.W.ry = I.table.ry + PI; lady.W.ps = { k: 'sit', i: 9 }; } snd.hush(30); const c = prop.tw(-.4, .72); view.turn(c[0], 1.25, c[1], 2.4); N.calm = 1; await w(1800); hud.say(Z.l[0], 3200); await w(3900); hud.say(Z.l[1], 3400); await w(4400); prop.cand.forEach((q, i) => N.after(i * 1300, () => { q.userData.f.visible = false; snd.my('nHold', .5); })); await w(2900); N.auxLight = null; N.keepDark = 1; await hud.fade(1, 2.2); lady.W.gone = 1; lady.C.root.visible = false; prop.steam.forEach(q => { q.visible = false; });
    } else if (e === 4) {   // واحد بره في المطر، والتاني جوه ورا الشباك: كل واحد شايف التاني
      const x = -6.4; snd.my('coSlam', 1); await hud.fade(1, .5); map.snap('front', 0); map.uncurtain(x, 6); lady.W.gone = 0; lady.W.ps = null; lady.W.sp = 0; if (lady.C.pose) lady.C.clearPose(); if (lf) { lady.W.x = x - .3; lady.W.z = 5.25; lady.W.ry = 0; } else { lady.W.x = x - .5; lady.W.z = 4.75; lady.W.ry = .3; } lady.C.place(lady.W.x, lady.W.z, lady.W.ry); N.outside = lf ? 1 : 0; N.auxLight = { x: x - .05, y: 1.2, z: 5.78, i: 2.3, d: 4 }; await w(900); if (me.pose) me.clearPose(); me.mode = 'idle';
      N.mateAt = lf ? [x + .24, 5.32, 0] : [-5.95, 9.6, PI]; if (lf) { me.place(-5.9, 10.2, PI); view.at = { x: -6.05, y: 1.6, z: 9.0, snap: 1, cam: 1 }; } else { me.place(x + .22, 5.32, 0); view.at = { x: x + .22, y: 1.6, z: 5.34, snap: 1 }; N.auxLight = { x: -5.6, y: 2.3, z: 8.6, i: 4, d: 6, c: '#9fb4d8', st: 1 }; }
      ctx.publish({ act: null, obj: null }); { const tx = lf ? x : -5.9, tz = lf ? 6 : 10.2; view.force = { yaw: Math.atan2(tx - view.at.x, tz - view.at.z), pitch: -.04, k: 40 }; view.yaw = view.force.yaw; } await w(900); hud.fade(0, 2.4);
    } else if (e === 2) {
      snd.my('doorOpen', 1); snd.at('nScream', lady.C.root.position, .9, 30); N.door('front', 1, { side: 1 }); await hud.fade(1, 1.1); snd.my('coSlam', .9); lady.W.gone = 0; const x = -6.4; map.uncurtain(x, 6); lady.W.x = x - .24; lady.W.z = 5.35; lady.W.ry = 0; lady.W.ps = null; lady.W.sp = 0; if (lady.C.pose) lady.C.clearPose(); lady.C.place(x - .24, 5.35, 0); N.outside = 1; N.auxLight = { x: x - .1, y: 1.12, z: 5.8, i: .9, d: 4 }; await w(900); if (N.hasFl()) N.set('fl', { by: uid, on: 0 }); if (N.hasCandle(uid)) N.set('co/' + uid, 1); if (me.pose) me.clearPose(); me.place(N.sideOf(uid) === 'a' ? -5.45 : -6.3, 10.2, PI); me.mode = 'idle'; view.at = { x: -5.85, y: 1.6, z: 8.9, snap: 1, cam: 1 }; { const dx = x - view.at.x, dz = 6 - view.at.z; view.force = { yaw: Math.atan2(dx, dz), pitch: -.02, k: 40 }; view.yaw = view.force.yaw; } await w(600); hud.fade(0, 2);
    } else { snd.my('nMatch', 1); snd.hush(40); if (N.host()) { const q = prop.tw(-.4, .72); lady.W.x = q[0]; lady.W.z = q[1]; lady.W.ry = I.table.ry + PI; lady.W.ps = { k: 'sit', i: 9 }; } await hud.fade(1, 1.6); }
    if (e !== 1) await w(1000); let pf = null; for (let i = e === 1 ? 2 : 0; i < Z.l.length; i++) {
      if (e === 3 && i === 2) { lady.W.gone = 1; lady.C.root.visible = false; N.allLit = 1; prop.setTable(false); view.lamps = 1; view.at = { x: -.9, y: 1.62, z: 1.0, snap: 1, cam: 1 }; view.force = { yaw: .82, pitch: -.06, k: 40 }; view.yaw = .82; await w(500); snd.my('power', .5); hud.fade(0, 1.4); }
      if (e === 3 && i === 3) { await hud.fade(1, 1.1); pf = document.createElement('div'); pf.className = 'pf'; pf.style.backgroundPosition = 2 / 7 * 100 + '% 0'; hud.el.appendChild(pf); await w(60); pf.classList.add('on'); }
      hud.say(Z.l[i], 3600); if (e === 4 && !lf && i === 2) { snd.ear('nWh', -.8, 1); N.after(900, () => snd.ear('nBreath', 0, 1)); } if ((e === 2 || lf) && i === 2) N.after(1700, () => { N.auxLight = null; N.outside = 2; }); await w(4300); } if (e === 2 || e === 4) await hud.fade(1, 1.6); if (pf) { pf.classList.remove('on'); await w(1600); pf.remove(); }
    results(e, Z);
  }
  function results(e, Z) {
    N.won = 1; secAdd(); const nS = Math.min(TX.SEC.length, ((N.save && N.save.sec) || 0) + (S().s3 ? 1 : 0) + 1);
    const ends = { ...((N.save && N.save.ends) || {}), [e]: 1 }, n = Object.keys(ends).length; ctx.net.set('nightSave/ends/' + e, 1); if (N.host()) ctx.net.set('nightSave/ch', 3); const s = { ...S(), caps: (S().caps || 0) + (S().capA || 0) }, sis = TX.DOCS.sister;
    const p = hud.page(`<div style="text-align:center"><p class="mut" style="margin:0">النهاية</p><h4 style="font-size:26px;margin:0 0 6px">${Z.t}</h4><p>${Z.f}</p>${e === 1 || s.docs?.sister ? `<p class="mut"><b>أخت نعمة كتبت:</b> ${sis.a} ${sis.b}<br>${sis.end}</p>` : ''}<p class="mut">${!s.caps ? 'ممسكتش حد فيكم ولا مرة' : s.caps === 1 ? 'مسكتكم مرة واحدة' : s.caps === 2 ? 'مسكتكم مرتين' : `مسكتكم ${s.caps} ${s.caps < 11 ? 'مرات' : 'مرة'}`}. شفتوا ${n} من 4 نهايات.</p>${N.duo ? N.duo.after() : ''}<p class="mut" style="margin-top:14px">في صفحة جديدة اتكتبت في الدفتر:</p><p>${TX.SEC[nS - 1]}</p></div><button data-fin style="width:100%">نوّروا البيت</button>`, 'dk'); p.addEventListener('click', ev => { ev.stopPropagation(); if (ev.target.closest('[data-fin]')) { N.over('done'); } }, true);
  }

  /* ---------- المطر بره الباب (بيبان لما الباب يتفتح أو تبقوا بره) ---------- */
  let wet = null; function rainTick(dt) {
    const o = N.outside ? 2 : map.doors.front.a > .03 && (!N.wingOpen() || (N.duo && N.duo.cho)) ? 1 : 0; if (!o) { if (wet) wet.visible = false; return; }
    if (!wet) { const n = 260, a = new Float32Array(n * 6), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); wet = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#9fb4d0', transparent: true, opacity: .2, depthWrite: false })); wet.frustumCulled = false; wet.p = Array.from({ length: n }, () => [Math.random(), Math.random() * 4.2, Math.random()]); map.grp.add(wet); }
    wet.visible = true; const a = wet.geometry.attributes.position.array, x0 = o === 2 ? -8.6 : -7.5, w = o === 2 ? 5.4 : 7, z0 = o === 2 ? 6.75 : 7.6, d = o === 2 ? 1.7 : 5;
    wet.p.forEach((q, i) => { q[1] -= 9.5 * dt; if (q[1] < 0) { q[1] += 4.2; q[0] = Math.random(); q[2] = Math.random(); } const x = x0 + q[0] * w, z = z0 + q[2] * d, k = i * 6; a[k] = x; a[k + 1] = q[1]; a[k + 2] = z; a[k + 3] = x + .025; a[k + 4] = q[1] + .22; a[k + 5] = z; }); wet.geometry.attributes.position.needsUpdate = true;
  }
  /* ---------- الحاجة صفية ---------- */
  let saf = null, safT = -1; function safia(on) {
    if (on && !saf) { saf = new ctx.Character({ g: 'f', look: { model: 'rb_f_mm' }, name: '' }); saf.root.userData.hideTag = true; saf.noApart = true; const dk = m => m.traverse(o => { if (o.isMesh && o.material) { o.material = o.material.clone(); o.material.userData.own = 1; if (!/head/.test(o.material.name)) o.material.color.setRGB(.34, .32, .36); } }); saf.onModel = dk; if (saf.model) dk(saf.model); map.grp.add(saf.root); saf.place(map.doors.front.x + .05, 6.95, PI); saf.cn = view.candle(); map.grp.add(saf.cn); }
    if (!on && saf) { map.grp.remove(saf.root, saf.cn); saf.dispose(); saf = null; N.auxLight = null; }
  }
  // مش أول ليلة: الباب بيخبط، ومفيش حد. شمعتين منوّرين على العتبة بس
  let stp = null; function step2() { const on = st() === 2; if (on && !stp) { const d = map.doors.front; stp = [-.16, .16].map(x => { const c = view.candle(); c.position.set(d.x + x, .07, 6.42 + x * .4); map.grp.add(c); return c; }); N.auxLight = { x: d.x, y: .42, z: 6.4, i: 2.2, d: 4 }; snd.hush(6); N.after(5200, () => snd.ear('nWh', .8, .7)); } else if (!on && stp && map.doors.front.a < .05) { stp.forEach(c => c.removeFromParent()); stp = null; N.auxLight = null; } }
  function safTick(dt) { if (!saf) return; saf.update(dt); const p = saf.root.position; if (saf.model) { const y = 1.12, a = V3(p.x - .1, y, p.z - .4), o = V3(); saf.root.updateMatrixWorld(true); if (saf.grab('R', a, V3(.4, 0, -1), V3(0, 1, 0), V3(-.6, -1, 0), .4) && saf.palm('R', o, null)) { saf.cn.position.copy(o).y += .014; saf.cn.userData.f.visible = true; N.auxLight = { x: o.x, y: o.y + .22, z: o.z - .05, i: 2.6, d: 4 }; } } }

  /* ---------- أول الليلة وتغيير الفصول ---------- */
  function initCh(c, keep) {   // صاحب الليلة بس
    const P = N.players(), a = P.map(p => p.uid).sort(), old = keep ? S() : {}, s = { ch: c, st: 0, t0: N.now(), sp: old.sp || (c > 1 ? 1 : 0), docs: {}, sr: old.sr || {}, caps: 0, capA: (old.capA || 0) + (old.caps || 0), mem: old.mem || null };
    const D0 = c > 1 ? ['note', 'lock', 'ticket'] : []; if (c > 2) D0.push(...LET, 'safia'); D0.forEach((k, i) => { s.docs[k] = { u: a[0], full: 1, t: old.docs?.[k]?.t || i + 1 }; });
    if (c > 1) { s.dark = 1; s.tset = 1; s.flg = 1; const k = old.fl && old.fl.by && a.includes(old.fl.by) ? old.fl.by : a[0]; s.fl = { by: k, on: 1 }; s.bat = Math.max(.75, old.bat || 0); s.cb = 1; s.gone = 1; s.coat = old.coat && a.includes(old.coat) ? old.coat : c > 2 ? a[a.length - 1] : null; if (!s.coat) delete s.coat; s.dr = { baby: { o: 1, s: 1, n: 1 }, bed: { o: 1, s: 1, n: 1 }, bath: { o: 0, s: 1, n: 1 } }; }
    if (c === 3) { s.dr = { baby: { o: 1, s: 1, n: 2 }, bed: { o: 0, s: 1, n: 2 }, hus: { o: 0, s: 1, n: 2 }, sew: { o: 0, s: 1, n: 2 }, bath: { o: 0, s: 1, n: 2 } }; }
    if (c === 1 && N.m.sur) { s.dark = 1; s.cb = 1; s.st = 3; s.st3 = N.now(); }
    if (!s.mem) delete s.mem; N.S = s; ctx.net.set('night/s', s); lady.setMem(s.mem); lady.off();
  }
  function spawn(c) {
    const two = N.two(), a = N.sideOf(uid) === 'a', q = c === 3 ? (room3(uid) === 'hus' ? [7.0, -1.6] : [-4.5, -1.7]) : c === 2 ? [a ? 5.35 : 5.65, a ? -.9 : -1.5] : null; if (!q) return; const p = map.near(q[0], q[1]); if (N.hide) unhide(1); if (N.cap) freed(); if (me.pose) me.clearPose(); me.place(p[0], p[1], PI); view.yaw = PI; view.pitch = 0; view.at = null; me.mode = 'idle'; ctx.publish({ act: null, obj: null });
  }
  function reveal() { const s = S(); prop.setTable(!!s.tset); view.lamps = s.dark ? 0 : 1; syncDoors(true); if (!N.wingOpen()) for (const k of ['baby']) map.snap(k, 0); map.doors.front.hard = map.doors.baby.hard = !N.wingOpen(); map.doors.front.hard = true; }
  // من غير عنوان ولا فصل: سواد وصوت بس
  async function dusk(c) { hud.say(''); await hud.fade(1, .01); N.odd && N.odd.warm(); const w = ms => new Promise(r => N.after(ms, r)); if (c === 1) { await w(2600); return; } snd.ear('nBreath', -.6, .9); await w(1500); snd.my(c === 2 ? 'nChime' : 'nWh', .6); await w(1900); }
  const shut = () => { N.after(1500, () => { snd.my('coSlam', .9); view.shake = .4; }); N.after(2150, () => { snd.my('nUnlock', .8); }); };
  let begun = false, chNow = 0;
  async function begin() {
    if (begun) return; begun = true; const bc = document.body.classList; bc.add('ntend'); const s0 = N.S, fresh = !s0 || !s0.ch; if (fresh && N.host()) initCh(N.m.ch || 1); await until(() => S().ch, 8000); if (!S().ch) { initCh(N.m.ch || 1); } chNow = ch(); reveal(); if (chNow > 1) { const late = N.now() - (S().t0 || 0) > 15000; if (!late || st() === 0) spawn(chNow); }
    const mid = N.now() - (S().t0 || 0) > 15000; if (mid) { bc.remove('ntend'); hud.fade(0, 1.2); return; }
    if (chNow === 1 && N.m.sur) { await new Promise(r => N.after(1800, r)); snd.my('thunder', .9); view.bolt = .8; bc.remove('ntend'); hud.fade(0, 4); }
    else if (chNow === 1) { await dusk(1); bc.remove('ntend'); hud.fade(0, 3.2); if (N.host()) N.after(6500, () => { if (st() === 0) N.set('st', 1); }); }
    else { await dusk(chNow); bc.remove('ntend'); hud.fade(0, 1.8); }
    if (chNow === 3) shut(); else tips();
  }
  const until = (f, ms) => new Promise(r => { const t0 = performance.now(), q = () => N.dead ? 0 : f() || performance.now() - t0 > ms ? r() : setTimeout(q, 80); q(); });
  function tips() { if (ctx.store.get('ntTip2', 0)) return; ctx.store.set('ntTip2', 1); N.after(1200, () => hud.say(g('دوس على أي حاجة عليها نقطة وفضل دايس. ولو عايز الدفتر، بص لتحت: في جيبك', 'دوسي على أي حاجة عليها نقطة وفضلي دايسة. ولو عايزة الدفتر، بصي لتحت: في جيبك'), 7000)); }
  async function nextCh() {
    const c = ch(); if (c === chNow) return; chNow = c; hud.close(); hud.press(0); N.stuck = true; ctx.busy(true); await hud.fade(1, 1.2); if (N.dead) return; reveal(); spawn(c); prop.ruler.visible = true; await dusk(c); N.stuck = false; ctx.busy(false); hud.fade(0, 1.8);
    if (N.host()) ctx.net.set('nightSave/ch', c); if (c === 3) { shut(); N.after(9000, () => { if (N.host()) { secAdd(); N.set('s3', 1); } }); }
  }

  /* ---------- صاحب الليلة بيمشّي القصة ---------- */
  let wT = 0, tK = 0, swT = 0, loneT = 0, wake = 0, act2 = 0;
  function flow(dt) {
    const s = S(), n = N.now(), P = N.players(), W = lady.W, two = P.length > 1; if (s.end) return;
    // اللي كان ماسك الكشاف خرج: يفضل على الأرض جنب اللي لسه موجود
    if (F() && F().by && !P.some(p => p.uid === F().by)) { loneT += dt; if (loneT > 3) { loneT = 0; const p = P[0], q = map.near(p.x + .6, p.z + .3); N.set('fl', { by: null, on: 1, x: +q[0].toFixed(2), y: .066, z: +q[1].toFixed(2), dx: .7, dy: .1, dz: .7 }); } } else loneT = 0;
    if (s.coat && !P.some(p => p.uid === s.coat) && ch() > 1 && !two && P.length) N.set('coat', P[0].uid);
    if (s.docs) for (const k in s.docs) if (s.docs[k] && !s.docs[k].full && n - (s.docs[k].t || 0) > 75000) N.set('docs/' + k + '/full', 1);   // بعد شوية النصين بيبانوا عند الاتنين في الدفتر
    // اللي اتمسك ومحدش طلّعه
    if (capT > 0 && (capT -= dt) <= 0) { const c = s.cap && s.cap[capU]; W.ps = null; if (s.caps >= 5 && ch() === 3) { finish(3); return; } if (c && c.k === 'tb2') { const q = prop.tw(-.4, .72); W.x = q[0]; W.z = q[1]; W.ry = I.table.ry + PI; W.m = 'act'; W.ps = { k: 'sit', i: 9 }; act2 = 26; } else { const far = farOff(P); lady.put(far[0], far[1], 0, 'still', { dur: 9 }); lady.calm(7); } }
    if (act2 > 0) { act2 -= dt; const cp = s.cap && Object.keys(s.cap).some(u => s.cap[u] && s.cap[u].k === 'tb2'); if (!cp) { act2 = 0; vanish(9); } else if (act2 <= 0) { W.ps = null; const q = map.near(...prop.tw(-1.4, .9), 2); W.x = q[0]; W.z = q[1]; lady.go('walk'); } }
    if (s.cap) for (const u in s.cap) { const c = s.cap[u]; if (!c) continue; const a = n - c.t, all = P.every(p => p.cap); if (!P.some(p => p.uid === u)) { N.set('cap/' + u, null); continue; } if ((all && a > (c.k === 'tb2' ? 15000 : 12000)) || a > 80000) { N.set('cap/' + u, null); N.ev('free', { u, self: 1 }); if (all) { const far = farOff(P); act2 = 0; lady.put(far[0], far[1], 0, 'still', { dur: 8 }); lady.calm(9); } } }
    if (ch() === 1) {
      if (st() === 2 && n - s.st2 > (again ? 7500 : TX.SAFIA(0).reduce((a, q) => a + q[1], 0) + 1200)) { N.set('cb', 1); N.set('st', 3); N.set('st3', n); N.door('front', 0); }
      if (st() === 3 && !s.dark && n - s.st3 > 3600) { N.set('dark', 1); N.ev('cut', {}); }
      if (st() === 3 && s.flg) { N.set('st', 4); tK = 0; }
      if (st() === 4 && !s.tset) { tK += dt; const t = I.table, seen = P.some(p => map.clear(p.x, p.z, t.x, t.z) && Math.abs(wrap(Math.atan2(t.x - p.x, t.z - p.z) - p.yw)) < 1.25); if (tK > 2.5 && !seen) { N.set('tset', 1); N.ev('tset', {}); } else if (tK > 15 && !N.fdead) { N.ev('blink', { ms: 1500 }); tK = 13; N.after(700, () => { if (!S().tset) { N.set('tset', 1); N.ev('tset', {}); } }); } }
      if (st() === 5) { tK += dt; if (tK > 7) { tK = 0; if (!s.ls || Object.keys(s.ls).length < 3) N.ev('bang', {}); } const nl = s.ls ? Object.keys(s.ls).length : 0; if (W.m === 'off' && got('lock') && (wake += dt) > (nl ? 6 : 38)) { wake = -1e9; N.fear.peek(); N.after(9000, () => startWalk()); } }
      if (st() === 6 && !s.gone) { if (W.m !== 'act' || !W.end6) { lady.put(5.5, -5.1, PI, 'act'); W.end6 = 1; N.after(1500, () => N.door('baby', 1, { side: 1, creak: 1, sp: .45 })); } if (n - s.st6 > 4500 && (P.some(p => map.room(p.x, p.z) === 'cor') || n - s.st6 > 22000)) { N.set('gone', 1); W.end6 = 0; N.ev('blink', { ms: 1700, s: 1 }); N.after(600, () => lady.off()); } }
      if (st() === 7 && n - s.st7 > 11000) toCh(2);
    } else if (ch() === 2) {
      const k = LET.filter(got).length; if (W.m === 'off' && s.coat && (wake += dt) > (k ? 7 : 42)) { wake = -1e9; startWalk(); } if (st() === 2 && n - s.st2b > 14000) toCh(3); else if (st() === 2 && !act3 && n - s.st2b > 9000) { act3 = 1; N.ev('wail', {}); }
    } else if (ch() === 3) {
      if (st() === 0) { if (W.m === 'off' && (wake += dt) > 9) { wake = -1e9; startWalk(); } for (const r of ['bed', 'hus']) if (s['u' + r] && !(s.dr && s.dr[r] && s.dr[r].o)) N.door(r, 1, { side: r === 'bed' ? 1 : 1, creak: 1 }); const ok = two ? s.ubed && s.uhus : s.ubed; if (ok) { N.set('st', 1); } }
      if (st() === 1 && W.m === 'off' && (wake += dt) > 4) { wake = -1e9; startWalk(); }
      if (st() === 2) dinner(dt, P, W, s);
    }
  }
  // تصرخ وتختفي، وترجع من مكان تاني
  function vanish(sec) { N.ev('blink', { ms: 1400, s: 1 }); N.ev('gone', { x: +lady.W.x.toFixed(1), z: +lady.W.z.toFixed(1) }); N.after(500, () => { lady.off(); wake = 4 - sec; if (wake > -1e8) N.after(sec * 1000, () => { if (N.host() && lady.W.m === 'off' && !S().end && !(ch() === 3 && st() === 2)) startWalk(); }); }); }
  let act3 = 0; function toCh(c) { lady.off(); wake = 0; act3 = 0; N.set('mem', Object.keys(lady.mem).length ? lady.mem : null); initCh(c, true); }
  // أبعد مكان عن الكل ومش باين ليهم
  function farOff(P) { const c = [[-6.6, 1.5], [6.4, 5.1], [-1.5, 5], [1.2, .9], [5.5, -5], [-2.2, -3]].slice(0, N.wingOpen() ? 6 : 4).map(q => map.near(q[0], q[1])), w = q => Math.min(...P.map(p => Math.hypot(q[0] - p.x, q[1] - p.z) + (map.clear(q[0], q[1], p.x, p.z) ? 0 : 5))); return c.sort((x, y) => w(y) - w(x))[0]; }
  function startWalk() { if (lady.W.m !== 'off' && lady.W.m !== 'still') return; const q = farOff(N.players()); lady.freshPts(); lady.put(q[0], q[1], Math.random() * 6, 'walk'); lady.calm(3); }
  // العشا الأخير: بتيجي وتقف وراه، ولو الكلام وقف بتزعل
  let din = 0, quiet = 0; function dinner(dt, P, W, s) {
    const sit = s.sit && Object.keys(s.sit)[0]; if (!sit) { din = 0; if (W.m === 'act' && !act2 && capT <= 0) { W.ps = null; startWalk(); } return; } const rd = P.some(p => (p.uid === uid ? my.h : N.mate()?.nt.h) === 'read'); quiet = rd ? 0 : quiet + dt;
    if (!din) { din = .001; W.ps = null; if (W.m === 'off' || W.m === 'away') { const q = map.near(-1.2, 1.2); lady.put(q[0], q[1], 1, 'act'); } else lady.go('act'); const q = prop.tw(-1.45, .2), z = map.near(q[0], q[1]); lady.find(z[0], z[1]); }
    din += dt; if (din < 60 && lady.path && lady.path.length) { lady.step(dt, .55); if (!lady.path || !lady.path.length) din = 60; } else if (din < 74) { W.sp = 0; const h = prop.tw(-.4, -.72); W.ry = wrap(W.ry + clamp(wrap(Math.atan2(h[0] - W.x, h[1] - W.z) - W.ry), -1.4 * dt, 1.4 * dt)); }
    if (quiet > 15 + (din < 20 ? 14 : 0)) { N.ev('broke', {}); }
  }

  /* ---------- أحداث ---------- */
  function onEv(v) {
    const mine = v.by === uid; switch (v.k) {
      case 'ns': if (N.host()) lady.noise(v.x, v.z, v.R, v.by); break;
      case 'doc': if (!mine) { snd.my('nPaper', .5); if (docTx(v.d || 'note').a) hud.say(`<b>${ctx.esc(mateN())}:</b> لقيت ورقة، نصها التاني في جيبك`, 3600); badge = 1; E.nb.querySelector('i').classList.remove('hide'); } break;
      case 'cut': snd.my('power', 1); snd.my('thunder', .8); view.bolt = .8; N.lampOff = 1; break;
      case 'tset': { const t = I.table; snd.at('nPlates', t, .9, 16); prop.setTable(true); break; }
      case 'bang': snd.at('nThump', { x: 5.5, z: -.2 }, 1, 17); N.after(420, () => snd.at('nThump', { x: 5.5, z: -.2 }, .8, 17)); break;
      case 'chime': snd.at('nChime', { x: 7.5, z: -3 }, 1, 22); N.after(1500, () => { if (N.host()) lady.noise(7.5, -3, 20, null); }); break;
      case 'wedh': N.wedHint = 1; break;
      case 'coat': if (mine) hud.say('تقيل… ولسه دافي.', 3000); snd.ear('nWh', mine ? -.9 : .9, .6); break;
      case 'mirr': if (!mine) hud.say(`<b>${ctx.esc(mateN())}:</b> «${TX.MIRROR[mirK]}»`, 4000); break;
      case 'gone': snd.at('nScream', v, .75, 20); break;
      case 'keyy': if (!mine) hud.say(`<b>${ctx.esc(mateN())}:</b> معايا مفتاح باب البيت`, 3000); break;
      case 'burnw': snd.my('nSob', .8); break;
      case 'rd': hud.say(`«${ctx.esc(v.x)}»`, 6200); break;
      case 'broke': if (N.host() && st() === 2 && !S().end) { const W = lady.W, P = N.players(); W.ps = null; const q = map.near(W.x, W.z, 2); W.x = q[0]; W.z = q[1]; din = 0; quiet = 0; N.set('st', 1); N.set('sit', null); N.ev('scr', {}); if (P[0]) lady.chase(P.reduce((a, p) => Math.hypot(p.x - W.x, p.z - W.z) < Math.hypot(a.x - W.x, a.z - W.z) ? p : a)); } break;
      case 'scr': snd.my('nScream', 1); view.shake = .8; hud.say('«كدّاب!»', 2400); break;
      case 'wail': snd.my('nScream', 1); view.shake = 1.2; view.bolt = .7; for (const k of ['sew', 'hus', 'bath', 'bed']) if (map.doors[k].want) map.setDoor(k, 0, { sp: 4 }); hud.say('«إنتو كلكم كنتوا عارفين!»', 4200); break;
      case 'catch': onCatch(v); break;
      case 'free': if (v.u === uid) { freed(); if (v.self) snd.my('nCreak', .8); } else snd.at('nUnlock', me.pos, .5); break;
      case 'spot': { const m2 = v.u === uid, h = S().coat === v.u && ch() > 1; snd.my('nSting', m2 ? 1 : .5); snd.at('nScream', lady.C.root.position, .7, 22); if (m2) { hud.say(`${TX.NAAMA[h ? 'hus' : 'str'].chase} <b>${g('اجري!', 'اجري!')}</b>`, 2600); view.shake = .5; try { navigator.vibrate && navigator.vibrate(140); } catch { } } break; }
      case 'hear': snd.at('nWh', lady.C.root.position, .7, 14); break;
      case 'rattle': if (map.doors[v.d]) snd.at('nRattle', map.doors[v.d], 1, 16); break;
      case 'sniff': { const s = spotOf(v.s); if (s) snd.at('nBreath', s, .8, 7); break; }
      case 'pass': if (N.hide && N.hide.id === v.s) { snd.my('nWh', .5); } break;
      case 'open': { const s = spotOf(v.s); if (s && s.k === 'wd') { snd.at('nCreak', s, .7); openW(s); } break; }
      case 'fin': endShow(v.e); break;
    }
  }
  let wOpen = 0; function openW(s) { if (s.id === 'ow') { N.owOpen = 1; N.after(2600, () => { N.owOpen = 0; }); } else if (s.id === 'wd') { wOpen = 2.8; } }
  function onS(was) {
    const s = S(); if (!s.ch) return; if (N.house) N.house.sync(); if (begun && chNow && s.ch !== chNow) { nextCh(); return; } syncDoors(); map.doors.baby.hard = !N.wingOpen(); map.doors.front.hard = true; for (const r of ['bed', 'hus']) map.doors[r].hard = s.ch === 3 && (s.st || 0) === 0 && !s['u' + r] && (r === 'bed' || (S().dr?.hus && N.two()));
    prop.hint.visible = s.ch === 1 && (s.st || 0) === 5 && !got('lock'); prop.lock.visible = !N.wingOpen(); prop.coat.visible = !s.coat; prop.l1.visible = want('l1'); if (prop.l2) prop.l2.visible = want('l2'); if (prop.l6) prop.l6.visible = want('l6'); if (prop.letters) prop.letters.visible = s.ch === 3 && (s.st || 0) >= 2; prop.key.visible = !s.key; if (prop.note) prop.note.visible = !got('note');
    if (s.tset && prop.table && !prop.table.visible && begun && s.ch > 1) prop.setTable(true);
    if (s.end && !ending && begun) endShow(s.end); if (N.cap && !(s.cap && s.cap[uid]) && !N.stuck) freed();
    if (was.fl && s.fl && was.fl.by !== s.fl.by && s.fl.by === uid && was.fl.by) { snd.my('cloth', .4); }
  }

  /* ---------- كل لقطة ---------- */
  const my = N.my || (N.my = {}); let stam = 1, steam = 0, stmN = null, mirM = null;
  // حبيبك على الكرسي أو مستخبي: بنحطه في مكانه بالظبط
  function mateSeat() { const m = N.mate(); if (!m || !I.table) return; const c = m.char; if (N.mateAt) { const q = N.mateAt; if (c.pose) c.clearPose(); c._nt = 0; c.path = []; c.mode = 'idle'; c.place(q[0], q[1], q[2]); return; } const s = S(), cp = s.cap && s.cap[m.uid], w = !!((cp && cp.k === 'tb2' && N.now() - cp.t > 2300) || (s.sit && s.sit[m.uid])); if (w) { if (!c.pose || !c._nt) { const q = seat(0); c.path = []; c.place(q.ax, q.az, q.ry); c.setPose('sit', q); c._nt = 1; } } else if (c._nt) { c._nt = 0; if (c.pose) c.clearPose(); c.mode = 'idle'; } }
  function tick(dt) {
    const s = S(); if (!begun || !s.ch) return; mateSeat(); me.root.visible = !(N.hide || (N.cap && N.cap !== 'tb2' && !N.stuck)); if (N.host()) flow(dt);
    // النور قبل ما يقطع
    const L = s.dark && !N.allLit ? 0 : 1; view.lamps += clamp(L - view.lamps, -dt * 7, dt * .5); if (view.bolt > 0) view.bolt = Math.max(0, view.bolt - dt * 1.1);
    // صفية
    const T = ch() === 1 && st() === 2 && !again; if (ch() === 1 && again) step2(); if (T && !saf) safia(true); if (!T && saf && map.doors.front.a < .05) safia(false); if (T) { let a = N.now() - s.st2 - 700, i = 0; const Q = TX.SAFIA(N.f); while (i < Q.length && a > Q[i][1]) a -= Q[i++][1]; if (i !== safT && a > 0 && i < Q.length) { safT = i; hud.say('<b>صفية:</b> ' + Q[i][0], Q[i][1] - 150); } }
    safTick(dt); rainTick(dt); if (ch() === 1 && st() === 1) { if ((tK2 -= dt) <= 0) { tK2 = 6.5; snd.at('knock', { x: map.doors.front.x, z: 6 }, 1, 18); } }
    // الدرج والغطا والبخار
    const P = N.players(), wedL = ch() === 2 && (s.wc || P.some(p => { const dx = 5.5 - p.x, dz = -5.84 - p.z, d = Math.hypot(dx, dz); return !p.hid && !p.cap && d < 6.2 && map.clear(p.x, p.z, 5.5, -5.7) && Math.abs(wrap(Math.atan2(dx, dz) - p.yw)) < .34 && Math.abs(p.pt) < .5; })); const dO = wedL && s.coat && want('l1') ? 1 : 0; if (dO !== N.drawerOpen) { N.drawerOpen = dO; if (s.coat) snd.at('drawer', { x: 6, z: -1 }, .7, 9); }
    const hs = P.map(p => p.uid === uid ? my.h : N.mate()?.nt.h); N.lidOpen = ch() === 2 && (s.prp || hs.includes('lid')) ? 1 : 0; const hot = ch() === 2 && !s.mir && (hs.includes('shw') || (s.stm && N.now() - s.stm < 13000)); steam = clamp(steam + (hot ? dt / 4.5 : -dt / 9), 0, 1); if (I.shower) hot ? ctx.loopOn('nt_sw', 'shower', { at: { x: I.shower.x, z: I.shower.z }, far: 13, vol: 1 }) : ctx.loopOff('nt_sw'); if (hot && N.host() && (hotT -= dt) <= 0) { hotT = 2.5; lady.noise(I.shower.x, I.shower.z, 7, null); }
    { const r = swOn() && map.room(me.pos.x, me.pos.z) !== 'out'; if (r !== swR) { swR = r; N.sewOn = r ? 1 : 0; r ? ctx.loopOn('nt_sw3', 'n_sew', { at: { x: 3.4, z: -3.3 }, far: 11, vol: .9 }) : ctx.loopOff('nt_sw3', .08); } }
    mirror(); if (st() < 5 && ch() === 1) { } if (map.room(me.pos.x, me.pos.z) === 'hus' || map.room(me.pos.x, me.pos.z) === 'cor') s.ck && !s.cks && ctx.loopOn('nt_ck', 'n_tick', { at: { x: 7.5, z: -3 }, far: 9 }); else ctx.loopOff('nt_ck');
    // النفَس والجري
    view.amb += ((N.hide || (N.cap && N.cap !== 'tb2') ? .06 : 0) - view.amb) * Math.min(1, dt * .8);   // عينيك بتاخد على الضلمة وإنت مستخبي
    if (N.hide && N.mate() && N.mate().nt.hd === N.hide.id && uid > N.mate().uid && !N._two) { N._two = 1; N.after(500, () => { N._two = 0; const m = N.mate(); if (N.hide && m && m.nt.hd === N.hide.id) { unhide(); hud.say('المكان ميكفيش اتنين', 1800); } }); }
    if (N.hide) { if (brOn) { air -= dt / 8.5; if (air <= 0) { air = 0; brUp(); } } else air = Math.min(1, air + dt / 6.5); my.br = brOn ? 1 : 0; E.bu.style.transform = `scaleX(${air.toFixed(2)})`; const a = wrap(view.yaw - N.hide.yaw), M = N.hide.low ? 2.2 : 1.05; if (Math.abs(a) > M) view.yaw = wrap(N.hide.yaw + Math.sign(a) * M); if (N.host() && !brOn && N.ladyD < 1.9 && (brS -= dt) <= 0) { brS = 1.2; lady.noise(me.pos.x, me.pos.z, 2, uid); } if (me.mode !== 'hide') me.mode = 'hide'; } else air = Math.min(1, air + dt / 5);
    if (N.cap && N.cap !== 'tb2' && !N.stuck) { const q = spotOf(N.cap), a = wrap(view.yaw - q.yaw); if (Math.abs(a) > 1.05) view.yaw = wrap(q.yaw + Math.sign(a) * 1.05); if (me.mode !== 'hide') me.mode = 'hide'; }
    const inp = ctx.input(), full = Math.hypot(inp.x, inp.y) > .92; stam = clamp(stam + (full && N.spd > 1.8 ? -dt / 6 : dt / 7), 0, 1); if (full && stam <= .02) tired = 1; if (stam > .35) tired = 0;
    if (wOpen > 0 && I.wardrobe) { wOpen -= dt; } wdK += clamp((wOpen > 0 ? 1 : 0) - wdK, -dt * 1.4, dt * 1.4); if (I.wardrobe && I.wardrobe.obj.userData.doors && (wdK > 0 || wdW)) { wdW = wdK > 0; I.wardrobe.obj.userData.doors.forEach(d => { d.p.rotation.y = d.open * wdK * .8; }); }
    // السفرة منوّرة بشمعها
    if (s.tset && prop.table && !saf && !ending) { const t = I.table; prop.cand.forEach(c => { c.userData.f.visible = true; }); N.auxLight = { x: t.x, y: 1.2, z: t.z, i: 2.9, d: 5, room: 1 }; } else if (s.wc && ch() === 2) { }
    if (s.wc && !got('l1')) { if (!wcG) { wcG = view.candle(); wcG.position.set(5.5, .066, -5.35); map.grp.add(wcG); } wcG.visible = true; if (Math.hypot(me.pos.x - 5.5, me.pos.z + 4) < 5) N.auxLight = { x: 5.5, y: .35, z: -5.35, i: 2.2, d: 4.4, room: 1 }; } else if (wcG) wcG.visible = false;
  }
  let swR = false, tK2 = 1.2, hotT = 0, tired = 0, wdK = 0, wdW = false, wcG = null;
  function mirror() {   // الكلام على بخار المراية
    if (!I.bsink) return; if (!mirM) { const t = map.tex(map.cvs(256, 340, (c, w, h) => { c.fillStyle = 'rgba(206,214,216,.92)'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '150,160,164'},.10)`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 13, 0, 7); c.fill(); } c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.font = 'bold 50px Cairo, sans-serif'; c.textAlign = 'center'; const W = TX.MIRROR[mirK].split(' '); W.forEach((q, i) => c.fillText(q, w / 2, 120 + i * 66 + (i % 2) * 5)); c.lineWidth = 3; for (let i = 0; i < 6; i++) { const x = 40 + Math.random() * 180, y = 140 + Math.random() * 60; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2, y + 40 + Math.random() * 70); c.stroke(); } c.globalCompositeOperation = 'source-over'; })); const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, roughness: .9, emissive: '#1a1d1e' }); map.own.push(m); mirM = new THREE.Mesh(new THREE.PlaneGeometry(.56, .76), m); const p = map.local(I.bsink, 0, -.257); mirM.position.set(p[0], 1.6, p[1]); mirM.rotation.y = I.bsink.ry; mirM.renderOrder = 3; map.grp.add(mirM); }
    mirM.visible = steam > .02; mirM.material.opacity = Math.min(1, steam * 1.1);
  }
  function late(dt) {
    if (N.face > 0) { N.face -= dt; const c = lady.C; const h = lady.bone(c, 'Head'); if (h) { const p = h.getWorldPosition(V3()); view.turn(p.x, p.y + .06, p.z, 18); } }
    // وقت المسكة بتبقى في وشك بالظبط
    if (N.stuck && N.cap && lady.C.root.visible) { const L = lady.C, dx = L.root.position.x - view.eye.x, dz = L.root.position.z - view.eye.z, d = Math.hypot(dx, dz) || 1; { const k = .5; L.root.position.x = view.eye.x + dx / d * k; L.root.position.z = view.eye.z + dz / d * k; } L.yaw = L.targetYaw = Math.atan2(-dx, -dz); L.root.rotation.y = L.yaw; N.faceLight = { x: view.eye.x + dx / d * .16, y: 1.18, z: view.eye.z + dz / d * .16, i: .55, d: 2.4, c: '#dfe6e0', st: 1 }; } else N.faceLight = null;
    N.jawK = (N.jawK || 0) + ((N.stuck && N.cap ? 1 : lady.W.m === 'chase' ? .55 : 0) - (N.jawK || 0)) * Math.min(1, dt * 14); const j = lady.C.model && lady.bone(lady.C, 'MJaw'); if (j && N.jawK > .02 && lady.C.root.visible) { const y = lady.C.yaw; view.turnBone(j, V3(-Math.cos(y), 0, Math.sin(y)), -N.jawK * .5); }
    // اختيار الزرار
    if ((scanT -= dt) <= 0) { scanT = .09; nowA = acts.filter(a => { try { return a.when(); } catch { return false; } }); }
    let b = null, bs = 9; if (!ending) for (const a of nowA) { if (a.any && !a.p) { const w = 1 + (a.w || 0); if (w < bs) { bs = w; b = a; } continue; } let q; try { q = typeof a.p === 'function' ? a.p() : a.p; } catch { continue; } const dx = q[0] - me.pos.x, dz = q[2] - me.pos.z, d = Math.hypot(dx, dz); if (d > a.r + (a === sel ? .15 : 0)) continue; const an = view.angTo(q[0], q[1], q[2]); if (!a.any && an > (d < .75 ? 1.15 : .62) + (a === sel ? .12 : 0)) continue; if (!a.thru && !a.any && !map.clear(me.pos.x, me.pos.z, q[0], q[2]) && d > .5) continue; const w = an + d * .14 + (a.w || 0) - (a === sel ? .08 : 0) - (a === sel && hud.held ? 5 : 0); if (w < bs) { bs = w; b = a; } }
    sel = b; if (b) { b.keepOn = typeof b.keep === 'function' ? b.keep() : b.keep; hud.target(wrapA(b), b.label()); const H = window.__vh || innerHeight, land = innerWidth > H, sb = land ? 60 : 84; if (b.p) { const q = typeof b.p === 'function' ? b.p() : b.p, o = view.project(q[0], q[1], q[2]), jx = land ? 210 : 190, jy = H - (land ? 190 : 215); let x = o.ok ? o.x : innerWidth / 2, y = o.ok ? o.y : H * .6; y = clamp(y, 74, H - sb); x = clamp(x, y > jy ? Math.min(jx, innerWidth - 120) : 52, innerWidth - 52); hud.spot(x, y); } else if (b.mid) hud.spot(innerWidth / 2, H * .47); else hud.spot(land ? innerWidth * .62 : innerWidth * .62, H * (land ? .66 : .7)); } else hud.target(null);
    E.lt.classList.toggle('hide', !N.hasFl() || !!N.cap); if (N.hasFl() && view.torch.visible) { const t = view.project(view.torch.position.x, view.torch.position.y, view.torch.position.z), H = window.__vh || innerHeight; E.lt.style.transform = `translate(${clamp(t.x, innerWidth * .58, innerWidth - 50).toFixed(0)}px,${clamp(t.y, H * .5, H - 56).toFixed(0)}px)`; } if (N.ears && E.er._on !== N.ears.on) E.er.classList.toggle('on', E.er._on = N.ears.on); const u = ctx.unread(); E.ch.querySelector('i').classList.toggle('hide', !u); if (u > uW) { snd.my('nBuzz', .5); try { navigator.vibrate && navigator.vibrate([60, 70, 60]); } catch { } pkT = 5; } uW = u; pkT = Math.max(0, pkT - dt); hud.pocket(!hud.pg && !N.stuck && !ending && (view.pitch < -.72 || pkT > 0 || (N.hide && view.pitch < -.5)));
  }
  let uW = 0, pkT = 0; const wr = new Map(), wrapA = a => { let w = wr.get(a); if (!w) { w = { run: () => a.run(), start: a.start, stop: a.stop, during: a.during, holdT: a.holdT ? () => a.holdT() : null, get hold() { return a.hold ? Math.max(.28, a.hold) : 0; }, get lb() { return a.p ? 1.6 : .5; }, get keep() { return a.keepOn; } }; wr.set(a, w); } return w; };

  /* ---------- أزرار فوق ---------- */
  E.x.onclick = () => { ctx.sfx('click'); N.over('exit'); }; E.nb.onclick = () => { if (!N.stuck && !ending) book(); }; E.ch.onclick = () => ctx.openChat();
  E.er.onclick = async () => { if (N.ears.on) N.ears.close(); else await N.ears.open(); E.er.classList.toggle('on', N.ears.on); };
  E.st.onclick = () => { const p = hud.page(`<h4>الضلمة</h4><p class="mut">لو مش شايف حاجة ${g('ارفع', 'ارفعي')} النور شوية. كل ما الشاشة أضلم، الليلة أرعب.</p><input class="rng" type="range" min=".5" max="4" step=".1" value="${view.gamma}"><p class="mut">دوسة على الكشاف اللي في إيدك بتطفيه وتنوّره، ودوسة طويلة بتسيبه منوّر على الأرض.</p><button data-x>تمام</button>`, 'dk'); p.style.background = 'none'; p.style.placeItems = 'end center'; p.querySelector('.rng').oninput = e => view.setGamma(+e.target.value); };
  const kd = e => { if (e.target.tagName === 'INPUT' || e.repeat) return; if (e.code === 'KeyE') hud.press(1); if (e.code === 'KeyF') toggle(); if (e.code === 'KeyQ' && N.hide) brDn(e); }, ku = e => { if (e.code === 'KeyE') hud.press(0); if (e.code === 'KeyQ') brUp(); }; addEventListener('keydown', kd); addEventListener('keyup', ku);

  return {
    add: A, letters: () => LET.filter(got).length, begin, tick, late, onEv, onS, goal, room3, aims, mark, helpKey, book, acts, dbg: { code, knocks, perm, clk, mirK, codeA, codeB, flIn, batIn, drawers, spots, finish, hide, unhide, toCh, sit, get steam() { return steam; }, LET, get mirK() { return mirK; }, again, get sel() { return sel; }, get nowA() { return nowA; } },
    speed: () => { if (N.cap || N.hide || N.stuck || my.h) return 0; const i = ctx.input(), full = Math.hypot(i.x, i.y) > .92; return (full && !tired ? 1 : .8) / (ctx.hungerMul() || 1); },
    adopt() { capT = 0; act2 = 0; wake = 0; if (lady.W.m === 'act') { lady.W.ps = null; if (!S().end) startWalkSoon(); } },
    dispose() { document.body.classList.remove('ntend'); ctx.loopOff('nt_sw3', .1); if (wet) { wet.removeFromParent(); wet.geometry.dispose(); wet.material.dispose(); wet = null; } me.root.visible = true; { const p = ctx.partner(); if (p && p.char._nt) { p.char._nt = 0; if (p.char.pose) p.char.clearPose(); } } removeEventListener('keydown', kd); removeEventListener('keyup', ku); if (saf) safia(false); if (I.wardrobe && I.wardrobe.obj.userData.doors) I.wardrobe.obj.userData.doors.forEach(d => { d.p.rotation.y = 0; }); ctx.busy(false); },
  };
  function startWalkSoon() { lady.W.m = 'off'; N.after(4000, () => { if (N.host() && lady.W.m === 'off') startWalk(); }); }
}
