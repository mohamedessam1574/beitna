// 👭 بيت الصحاب (نسخة 178): بينزل لوحده لبيوت الصحاب بس، فبيت الحبايب مبيحمّلش منه حاجة.
// ممنوع يستورد من باقي ملفات اللعبة (غير three): اللي محتاجه بييجي في ctx، عشان ميبقاش فيه نسختين من نفس الملف (tools/release.mjs بيتأكد).
import * as THREE from 'three';
import { initGLive } from './glive.js?v=191';
import { initHub } from './hub.js?v=191';

/* ======================= الكلام ======================= */
// بيت الصحاب مفيهوش كلام حب ولا قلوب ولا نونة. أي جملة في اللعبة بتعدّي من هنا، وكلام الشات اللي بتكتبوه وأساميكم محدش بيلمسهم.
const AR = '\\u0621-\\u064A', W = (w, p = '[وفبلك]?') => new RegExp(`(^|[^${AR}])(${p})(?:${w})(?![${AR}])`, 'g');
export function dict(kind) {
  const f = kind === 'g', S = f ? 'صاحبتك' : 'صاحبك', v = (m, w) => f ? w : m;
  const R = [
    // بيت البنات: الفعل اللي بعدها بيبقى مؤنث
    ...(f ? [['حبيبك لازم يكون', `${S} لازم تكون`], ['حبيبك يكون', `${S} تكون`], ['حبيبك يوصل', `${S} توصل`], ['حبيبك سبقك', `${S} سبقتك`], ['حبيبك ساب', `${S} سابت`], ['حبيبك مش فاضي', `${S} مش فاضية`], ['حبيبك لسه معلّق', `${S} لسه معلّقة`], ['حبيبك لسه معلّم', `${S} لسه معلّمة`], ['حبيبك عشان تديهوله', `${S} عشان تديهولها`], ['حبيبك وتديهاله', `${S} وتديهالها`], ['حبيبك يأكّلك', `${S} تأكّلك`], ['حد سبقك ومسكها', 'حد سبقك ومسكها']] : []),
    ['يا حبيبي', 'يا غالي'], ['يا حبيبتي', 'يا غالية'], ['حبيبك|حبيبتك', S], ['حبيبي', 'صاحبي'], ['حبيبتي', 'صاحبتي'], ['حبايب', 'صحاب'],
    ['حبايبي', 'حلوين'], ['صرصار جنبها', `صرصار جنب ${S}`], ['مية على راسها', `مية على راس ${S}`], ['موز قدامها', `موز قدام ${S}`], ['وخضّها', `وخضّ ${S}`], ['هنام في حضنه', 'هنام جنبه'],
    ['جوزك', 'صاحبك'], ['مراتك', 'صاحبتك'], ['سرير النونة', 'السرير'], ['أوضة النونة', 'أوضة النوم التانية'], ['ا?نتوا? الاتنين|إنتوا? الاتنين|ا?نتم الاتنين', 'كلكم'],
    ['الحماة', 'ماما'], ['جو رومانسي', 'جو هادي'], ['حضن|الحضن', 'كفّك'], ['حضنك', 'سلّم عليك'], ['بحبكم', 'منورين'], ['بوسة', 'سلام'],
    ['الحب بينكم', 'الصحوبية بينكم'], ['جهّزوا أوضة النونة', 'رتّبوا الأوضة'], ['النونة', 'الأوضة التانية'],
  ].map(([a, b]) => [W(a), (m, x, p) => x + p + b]);
  const heart = /[❤♥💕💞💖💗💓💘💝💟💌]\uFE0F?/gu, rest = [[/💔/gu, '😅'], [/💑|💏/gu, '👥'], [/🥰|😍|😻/gu, '😄'], [/😘|💋/gu, '👋'], [/💍/gu, '🎁'], [/💃🕺|🕺💃/gu, '🎶']];
  const any = /[\u2764\u2665]|\ud83d[\udc8b-\udc9f\ude0d\ude18\ude3b]|\ud83e\udd70|حبي|حبا|بحب|جوزك|مراتك|النونة|الاتنين|الحماة|رومانسي|حضن|بوسة|جنبها|راسها|قدامها|وخضّها|الحب /;
  return s => { if (!any.test(s)) return s; for (const [a, b] of R) s = s.replace(a, b); s = s.replace(heart, '✨').replace(/✨(\s*✨)+/g, '✨'); for (const [a, b] of rest) s = s.replace(a, b); return s; };
}
// الكلام اللي بيتكتب على الشاشة في أي مكان بيتراجع أول ما يظهر
function watchText(text) {
  const SKIP = '.chat-log, .bub, input, textarea, script, style, [data-raw]';
  const fix = n => {
    if (n.nodeType === 3) { const p = n.parentElement; if (!p || !n.data || p.closest(SKIP)) return; const t = text(n.data); if (t !== n.data) n.data = t; return; }
    if (n.nodeType !== 1 || n.closest(SKIP)) return;
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    l.forEach(fix);
  };
  fix(document.body);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(fix); } }).observe(document.body, { childList: true, characterData: true, subtree: true });
}

/* ======================= الأوضتين ======================= */
const COL = ['#c95b6b', '#3d7ea6', '#d99a2b', '#4f9a68', '#8560b0', '#d2703a', '#3a9696'];
// 4 سراير في أوضة النوم و3 في الأوضة التانية: [x السرير، ناحية القومة، الدولاب x، z، لفّته]
const BZ = -4.86, SLOTS = [
  [-5.458, 1, -3.42, -.33, Math.PI], [-3.542, 1, -2.28, -.33, Math.PI], [-7.375, 1, -7.3, -.33, Math.PI], [-1.625, -1, -7.66, -2.05, Math.PI / 2],
  [5.5, 1, 7.22, -.33, Math.PI], [3.62, 1, 3.76, -.33, Math.PI], [7.38, -1, 3.36, -2.25, Math.PI / 2],
];
const STANDS = [-6.417, -4.5, -2.583, 4.56, 6.44];
function layout({ world }) {
  const I = world.items, drop = e => {
    const m = e.foot[2] ?? .18; world.grid.unblockRect(e.x, e.z, e.foot[0], e.foot[1], e.ry, m);
    world.root.remove(e.obj); delete world.movables[e.key]; if (e.it) delete I[e.it.id];
    const s = new Set(); e.obj.traverse(o => s.add(o)); world.pickables = world.pickables.filter(o => !s.has(o));
  };
  const at = (x, z) => Object.values(world.movables).find(e => !e.it && Math.hypot(e.x - x, e.z - z) < .1);
  for (const id of ['bed', 'wardrobe', 'crib', 'rocking']) { const e = Object.values(world.movables).find(e => e.it && e.it.id === id); e && drop(e); }
  for (const [x, z] of [[-2.1, -.35], [-1.5, -5.5], [3.7, -3], [7.55, -5.35]]) { const e = at(x, z); e && drop(e); }   // التسريحة والزرعة ولعب الأطفال
  const { F, M, box } = world, pre = world.keyPrefix; world.keyPrefix = 'fr';
  const move = (id, x, z) => { const e = Object.values(world.movables).find(e => e.it && e.it.id === id); e && world.moveItem(e.key, x, z, e.ry); };
  move('bedlampL', STANDS[0], -5.62); move('bedlampR', STANDS[3], -5.62);
  for (const x of [STANDS[1], STANDS[2], STANDS[4]]) { const n = F.nightstand(); n.userData.shade.removeFromParent(); n.children.filter(c => c.position.y > .5).forEach(c => c.removeFromParent()); world.add(n, x, -5.62, 0, [.5, .42]); }
  const wood = M('#6e4a2f', { roughness: .55 }), plates = [];
  const plate = (w, h) => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = Math.round(256 * h / w); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .6 }));
    return { m, draw(name, col) { const x = cv.getContext('2d'); x.fillStyle = name ? '#fffaf0' : '#e9dfd0'; x.fillRect(0, 0, cv.width, cv.height); x.strokeStyle = col; x.lineWidth = 8; x.strokeRect(5, 5, cv.width - 10, cv.height - 10); if (name) { x.fillStyle = '#3a2a1c'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 64; do { x.font = `800 ${f}px Cairo, system-ui, sans-serif`; f -= 3; } while (x.measureText(name).width > cv.width - 36 && f > 16); x.fillText(name, cv.width / 2, cv.height / 2 + 3); } t.needsUpdate = true; } };
  };
  const beds = [], wards = [];
  SLOTS.forEach(([bx, sd, wx, wz, wr], i) => {
    const g = new THREE.Group(), c = COL[i], lt = new THREE.Color(c).offsetHSL(0, 0, .13).getStyle();
    box(g, .98, .32, 2.1, wood, 0, 0, 0); box(g, 1.04, 1.0, .1, wood, 0, 0, -1.03); box(g, .92, .22, 1.98, M('#f7f3ee'), 0, .32, .02);
    const b = box(g, .96, .1, 1.35, M(c), 0, .5, .36); box(g, .96, .3, .06, M(c), 0, .25, 1.02); box(g, .96, .12, .3, M(lt), 0, .52, -.28);
    const p = box(g, .7, .14, .4, M('#ffffff'), 0, .54, -.78); p.userData.pillow = 1; g.userData.blanket = b;
    const P = plate(.66, .22); P.m.position.set(0, .86, -.975); g.add(P.m);
    const id = 'fb' + i; world.add(g, bx, BZ, 0, [1.0, 2.14, .14], { id, name: 'سرير فاضي 🛏️', actions: [{ id: 'sleep', label: 'نام 😴' }, { id: 'lie', label: 'ريّح شوية' }], spots: [{ ax: sd * .92, az: .55, px: 0, pz: .72, py: .55, ry: 0 }] });
    I[id].slot = i; beds.push(I[id]);
    const w = F.wardrobe(); w.scale.set(.7, 1, 1); const Q = plate(.6, .19); Q.m.scale.x = 1 / .7; Q.m.position.set(0, 2.07, .345); w.add(Q.m);
    const wid = 'fw' + i; world.add(w, wx, wz, wr, [1.06, .62], { id: wid, name: 'دولاب فاضي 👕', actions: [{ id: 'outfit', label: 'غيّر لبسك' }], spots: [{ az: 1.0 }] });
    I[wid].slot = i; I[wid].ward = 1; wards.push(I[wid]); plates.push([P, Q]);
  });
  world.keyPrefix = pre;
  // سجادة مدوّرة في نص كل أوضة
  const rug = (x, z, r, c1, c2) => { const g = new THREE.Group(); [[r, c1, .0], [r * .78, c2, .002], [r * .5, c1, .004], [r * .22, c2, .006]].forEach(([q, c, y]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(q, 40), M(c, { roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.y = .066 + y; m.receiveShadow = true; g.add(m); }); world.add(g, x, z); };
  rug(-4.5, -2.15, 1.05, '#e6d3b8', '#b9805a'); rug(5.5, -2.2, .95, '#cfe0e8', '#7f9fb8');
  sixSeats(world);
  // الكود القديم بيدوّر على «bed» و«wardrobe»: بيلاقي أول سرير وأول دولاب (نفسهم عند الكل)
  Object.defineProperty(I, 'bed', { get: () => beds[0], configurable: true, enumerable: false });
  Object.defineProperty(I, 'wardrobe', { get: () => wards[0], configurable: true, enumerable: false });
  world.beds = beds; world.wards = wards;
  return { beds, wards, plates };
}

// مكان لـ 6 (نسخة 179): السفرة بست كراسي، وكرسيين بين باج قدام التلفزيون
const ENDS = [[1.1, 0, -Math.PI / 2], [-1.1, 0, Math.PI / 2]];
function sixSeats(world) {
  const { F, M, grid } = world, e = Object.values(world.movables).find(e => e.it && e.it.id === 'table');
  if (e) {
    ENDS.forEach(([x, z, r]) => { const c = F.chair(); c.userData.mv = 1; c.userData.end = 1; c.position.set(x, 0, z); c.rotation.y = r; c.traverse(o => { if (o.isMesh) { o.userData.item = 'table'; o.userData.mov = e.key; world.pickables.push(o); } }); e.obj.add(c); });
    e.def.spots = [...e.def.spots, { ax: 1.15, az: -.85, px: .4, pz: -.72, py: .48, ry: 0 }, { ax: -1.15, az: .85, px: -.4, pz: .72, py: .48, ry: Math.PI }, { ax: 1.3, az: .75, px: 1.1, pz: 0, py: .48, ry: -Math.PI / 2 }, { ax: -1.3, az: -.75, px: -1.1, pz: 0, py: .48, ry: Math.PI / 2 }];
    const side = on => ENDS.forEach(([x]) => { const c = Math.cos(e.ry), s = Math.sin(e.ry); grid[on ? 'blockRect' : 'unblockRect'](e.x + x * c, e.z - x * s, .5, .5, e.ry, .16); }), mv = world.moveItem, cp = world.canPlace;
    world.moveItem = (k, ...a) => { if (k === e.key) side(0); mv(k, ...a); if (k === e.key) side(1); };
    world.canPlace = (q, ...a) => { if (q === e) side(0); const r = cp(q, ...a); if (q === e) side(1); return r; };
    side(1); world.moveItem(e.key, e.x, e.z, e.ry);
  }
  // الكنبة لتلاتة
  const sf = Object.values(world.movables).find(e => e.it && e.it.id === 'sofa');
  if (sf) {
    const S = sf.def.spots.map(s => ({ ...s })), at = x => ({ ax: x, az: .95, px: x, pz: .11, py: .42 }); S[5] = at(-.80); sf.def.spots = S;
    world.moveItem(sf.key, sf.x, sf.z, sf.ry);
  }
  const bean = c => {
    const g = new THREE.Group(), m = M(c, { roughness: .95 }), P = [[0, 0], [.36, 0], [.45, .06], [.48, .17], [.45, .29], [.36, .37], [.2, .385], [0, .37]].map(p => new THREE.Vector2(...p));
    const b = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(28), 30), m); b.scale.z = 1.04; b.castShadow = b.receiveShadow = true; g.add(b);
    const k = new THREE.Mesh(new THREE.SphereGeometry(.34, 26, 18), m); k.scale.set(1.12, 1.15, .52); k.position.set(0, .46, -.33); k.rotation.x = -.22; k.castShadow = k.receiveShadow = true; g.add(k); return g;
  };
  [[-5.35, 1.45, -Math.PI / 2 - .5, '#d2703a'], [-4.75, 5.1, -Math.PI / 2 + .5, '#3a9696']].forEach(([x, z, r, c], i) => world.add(bean(c), x, z, r, [.95, 1.0, .12], { id: 'bean' + i, name: 'البين باج', actions: [{ id: 'sit', label: 'اقعد' }, { id: 'watch', label: 'اتفرج على التلفزيون' }], spots: [{ az: .95, pz: .06, py: .36 }] }));
}

/* ======================= لعب الشلة ======================= */
const GAMES = {
  thief: { n: 'مين الحرامي', ic: '🕵️', d: 'النور يقطع وواحد يسرق، واعرفوه بالتصويت', min: 3, keep: 3, pack: 'games' },
  hide: { n: 'استغماية', ic: '🙈', d: 'واحد يعدّ والباقي يستخبى، واللي يتمسك يدوّر معاه', min: 2, pack: 'games' },
  chairs: { n: 'كراسي موسيقية', ic: '🪑', d: 'المزيكا تقف، والأسرع يقعد', min: 2, pack: 'games' },
  show: { n: 'عرض أزياء', ic: '👗', d: 'البسوا على الموضوع، وامشوا على الممشى، والنجوم تحكم', min: 2, pack: 'party' },
  dance: { n: 'حفلة رقص', ic: '🪩', d: 'دوسوا على الدقة، والأعلى يكسب', min: 1, keep: 1, pack: 'party' },
  photo: { n: 'صورة جماعية', ic: '📸', d: 'اختاروا الوقفة والخلفية واتصوروا واحفظوها', min: 1, keep: 1, pack: 'party' },
  ball: { n: 'ماتش خماسي', ic: '⚽', d: 'على التلفزيون، فريقين ضد بعض لحد 3 في كل فريق', min: 1, keep: 1, pack: 'console', tv: 1 },
  race: { n: 'سباق الواحة', ic: '🏎️', d: 'على التلفزيون، لحد 6 عربيات و3 لفات', min: 1, keep: 1, pack: 'console', tv: 1 },
  cook: { n: 'تحدي طبخ', ic: '👨‍🍳', d: 'كلكم نفس الطبق، والأشطر يكسب', min: 2, pack: 'games' },
};

/* ======================= البيت ======================= */
export async function open({ net, world, kind, profile, $ }) {
  const text = dict(kind), uid = net.uid || 'me';
  const L = layout({ world });
  /* ---------- كل واحد وسريره ---------- */
  let claims = {}, names = { [uid]: { name: profile.name, g: profile.g } };
  const A = [0, 1, 2, 3], B = [4, 5, 6];
  const order = c => kind === 'x' && c.g0 && c.g0 !== profile.g ? [...B, ...A] : [...A, ...B];   // بيت ولاد وبنات: كل نوع في أوضة
  const mineIn = c => { for (const i of [...A, ...B]) if (c && c['s' + i] === uid) return i; return -1; };
  const r = await net.tx('beds', cur => {
    const c = { ...(cur || {}) }; if (!c.g0) c.g0 = profile.g;
    if (mineIn(c) >= 0) return cur ? undefined : c;
    const f = order(c).find(i => !c['s' + i]); if (f === undefined) return undefined;
    c['s' + f] = uid; return c;
  });
  claims = r.value || {}; if (mineIn(claims) < 0 && !net.offline) { try { claims = await net.once('beds') || claims; } catch { } }
  const slotOf = u => { for (const i of [...A, ...B]) if (claims['s' + i] === u) return i; return 0; };
  let shown = [];
  function labels() {
    L.beds.forEach((b, i) => {
      const u = claims['s' + i], n = u ? (names[u]?.name || '…') : ''; if (shown[i] === n) return; shown[i] = n;
      b.name = n ? `سرير ${n} 🛏️` : 'سرير فاضي 🛏️'; L.wards[i].name = n ? `دولاب ${n} 👕` : 'دولاب فاضي 👕';
      L.plates[i].forEach(p => p.draw(n, COL[i]));
    });
  }
  labels(); try { document.fonts && document.fonts.ready.then(() => { shown = []; labels(); }); } catch { }
  world.myBed = () => L.beds[slotOf(uid)]; world.myWard = () => L.wards[slotOf(uid)];

  // ذكريات الألبوم بتتكتب بكلام الصحاب من الأول
  const tx0 = net.tx.bind(net);
  net.tx = (p, f) => String(p).startsWith('album/') ? tx0(p, cur => { const v = f(cur); return v && v.text ? { ...v, text: text(v.text) } : v; }) : tx0(p, f);
  watchText(text);

  /* ---------- الواجهة ---------- */
  ['btnStory', 'btnBaby'].forEach(k => $(k).classList.add('hide'));
  $('btnEmotes').childNodes[0].data = '🙌';
  $('stLove').childNodes[0].data = '🤝 ';
  $('emotes').innerHTML = [['hi5', '🙌', 'كفّك'], ['clap', '👏', 'صقّف'], ['dance', '🎶', 'ارقص'], ['wave', '👋', 'سلّم'], ['laugh', '😂', 'ضحك'], ['up', '👍', 'جامد'], ['fire', '🔥', 'ولّعت'], ['wow', '🤩', 'واو'], ['prank', '🎭', 'مقلب'], ['stop', '✋', 'بطّل']]
    .map(([e, i, t]) => `<button data-e="${e}"${e === 'prank' ? ' class="pr"' : ''}>${i}<span>${t}</span></button>`).join('');

  let ctx = null, sleeps = [], dressT = 0;
  const api = {
    text, kind, slotOf, bedOf: u => L.beds[slotOf(u)],
    // أول ما اللعبة تدخل البيت
    start(c) {
      ctx = c;
      net.on('beds', v => { claims = v || {}; labels(); });
      api.hub = initHub({ ...c, net, world, $, cupSpot: () => new THREE.Vector3(.82, .5, .13), old: 1 }, GAMES);
      return api;
    },
    players(all) { for (const [u, d] of Object.entries(all || {})) if (d && d.name) names[u] = d; names[uid] = { name: profile.name, g: profile.g }; labels(); },
    // دوست على سرير أو دولاب حد تاني: بتروح لبتاعك
    mine(item) {
      if (item.slot === undefined || item.slot === slotOf(uid)) return item;
      const u = claims['s' + item.slot]; if (u) ctx.toast(`ده ${item.ward ? 'دولاب' : 'سرير'} ${names[u]?.name || 'حد تاني'}، ${profile.g === 'f' ? 'رايحة' : 'رايح'} ل${item.ward ? 'دولابك' : 'سريرك'} 😄`);
      return item.ward ? world.myWard() : world.myBed();
    },
    act(id, item) { },
    /* ---------- النوم: كل واحد في سريره ---------- */
    sleep: { goSleep: item => at(item.slot).goSleep(item), mateActions: () => [], act() { }, update(dt, t) { sleepTick(dt, t); }, dbg: () => sleeps.map(s => s && s.dbg()) },
    emote, onEvent, post, glive: initGLive,
  };
  function at(i) {
    if (sleeps[i]) return sleeps[i];
    const b = L.beds[i], sd = SLOTS[i][1];
    return (sleeps[i] = ctx.initSleep({ ...ctx.sleepCtx, bed: b, slot: i, color: COL[i], shoeX: sd * .74 }));
  }
  function sleepTick(dt, t) {
    const all = ctx.sleepCtx.allChars(), on = new Set(), sl = new Set();
    for (const c of all) if (c.root.visible && ['sleep', 'lie'].includes(c.mode) && c.root.position.y > .3) for (const b of L.beds) if (Math.abs(b.x - c.root.position.x) < .6 && Math.abs(b.z - c.root.position.z) < 1.2) at(b.slot);
    for (const s of sleeps) if (s) for (const e of s.update(dt, t) || []) { on.add(e.c); if (e.sleep) sl.add(e.c); }
    for (const c of all) { if (c.sleepDress) c.sleepDress(sl.has(c)); if (c.socks) c.socks(on.has(c) || (c.mode === 'nap' && !!c.pose)); }
    const m = sleeps[slotOf(uid)]; m && m.wakeCheck();
  }

  /* ---------- كفّك والتصقيف ---------- */
  const LOW = new Set(['sleep', 'lie', 'nap', 'watch', 'sit', 'dine', 'toilet', 'swing', 'shower', 'soak', 'drive', 'hide']);
  const FX = { up: '👍', fire: '🔥', wow: '🤩' };
  function emote(e) {
    const me = ctx.me();
    if (FX[e]) { ctx.flyEmoji(me, FX[e]); ctx.sfx('pop'); ctx.publish({ fx: { e: FX[e], n: Math.random() } }); return true; }
    if (e === 'clap') { ctx.cancelTimed(); me.clearPose(); me.act('clap'); ctx.publish({ act: 'clap', obj: null }); ctx.startTimed('clap'); return true; }
    if (e !== 'hi5') return false;
    const p = ctx.partnerHere(); if (!p) { ctx.toast(net.offline ? 'محتاج حد من صحابك يكون معاك 😅' : 'مفيش حد جنبك دلوقتي 😅'); return true; }
    const c = p.char, nm = p.data.name, f = p.data.g === 'f';
    if (LOW.has(c.mode) || c.pose) { ctx.toast(`${nm} ${f ? 'مش واقفة' : 'مش واقف'}، استنى لما ${f ? 'تقوم' : 'يقوم'} 😄`); return true; }
    const a0 = Math.atan2(me.pos.x - c.pos.x, me.pos.z - c.pos.z); let to = null;
    for (const d of [0, .4, -.4, .9, -.9, 1.6, -1.6, 2.4, -2.4, 3.1]) { const x = c.pos.x + Math.sin(a0 + d) * .86, z = c.pos.z + Math.cos(a0 + d) * .86; if (ctx.grid().freeAt(x, z)) { to = [x, z]; break; } }
    if (!to) { ctx.toast('مفيش مكان جنبه 😅'); return true; }
    ctx.walkTo(to[0], to[1], () => {
      if (Math.hypot(c.pos.x - me.pos.x, c.pos.z - me.pos.z) > 1.7 || c.pose) { ctx.goIdle(); return ctx.toast(`${nm} ${f ? 'مشيت' : 'مشي'} قبل ما توصل 😂`); }
      go5(c.pos.x, c.pos.z); net.event(p.uid, { type: 'hi5', name: profile.name, g: profile.g, x: me.pos.x, z: me.pos.z });
      ctx.completeTask('hi5');
    });
    return true;
  }
  function go5(x, z) { const m = ctx.me(); ctx.cancelTimed(); m.clearPose(); m.path = []; m.face(x, z); m.act('hi5'); ctx.publish({ act: 'hi5', obj: null, face: [x, z] }); ctx.startTimed('hi5'); }
  function onEvent(ev) {
    if (ev.type !== 'hi5') return false;
    const m = ctx.me(); if (m.pose || LOW.has(m.mode)) return true;
    go5(ev.x, ev.z); ctx.toast(`${ev.name} ${ev.g === 'f' ? 'ضربتلك' : 'ضربلك'} كفّك 🙌`); return true;
  }
  const V = () => new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), ez = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const bp = (c, n) => { const b = c.model.getObjectByName('Bip01_' + n); return b ? b.getWorldPosition(V()) : null; };
  function post(dt, t) {
    const all = ctx.sleepCtx.allChars();
    for (const c of all) {
      const k = c.mode; if ((k !== 'hi5' && k !== 'clap') || !c.model || !c.grab || !c.root.visible) { c._g5 = 0; c._g5s = 0; continue; }
      c._g5 = (c._g5 || 0) + dt; const s = c._g5, y = c.yaw, f = V().set(Math.sin(y), 0, Math.cos(y)), l = V().set(Math.cos(y), 0, -Math.sin(y));
      if (k === 'clap') {
        const ch = bp(c, 'Spine2') || bp(c, 'Neck'); if (!ch) continue; const e = ez(s / .3) * ez((2.9 - s) / .3), o = .035 + .1 * Math.max(0, Math.sin(s * 15));
        for (const [sd, sg] of [['L', 1], ['R', -1]]) { const h = bp(c, sd + '_Hand'), T = ch.clone().addScaledVector(f, .33).addScaledVector(UP, -.02).addScaledVector(l, sg * o); T.lerp(h, 1 - e); c.grab(sd, T, V().copy(f).addScaledVector(UP, .9), l.clone().multiplyScalar(-sg), l.clone().multiplyScalar(sg * .8).addScaledVector(UP, -.7).normalize(), .05); }
        if (Math.sin(s * 15) < -.9 && s - c._g5s > .3) { c._g5s = s; ctx.sfx('clap1', { at: c.pos, vol: .5 }); }
        continue;
      }
      let q = null, bd = 1.5; for (const o of all) if (o !== c && o.mode === 'hi5' && o.root.visible) { const d = Math.hypot(o.pos.x - c.pos.x, o.pos.z - c.pos.z); if (d < bd) { bd = d; q = o; } }
      const sh = bp(c, 'R_UpperArm'), h = bp(c, 'R_Hand'); if (!sh || !h) continue;
      // الكفين بيتقابلوا في النص على ارتفاع مناسب للاتنين
      const T = V(); if (q && q.model) { const s2 = bp(q, 'R_UpperArm') || sh; T.addVectors(c.root.position, q.root.position).multiplyScalar(.5); T.y = (sh.y + s2.y) / 2 + .16; T.addScaledVector(f, -.018); } else T.copy(sh).addScaledVector(f, .42).addScaledVector(UP, .16);
      const wind = ez(s / .28) * (1 - ez((s - .34) / .14)), e = ez(s / .3) * ez((1.75 - s) / .35); T.addScaledVector(f, -.2 * wind).addScaledVector(UP, .1 * wind);
      c.grab('R', T.lerp(h, 1 - e), V().copy(UP).addScaledVector(f, .12), f.clone(), l.clone().multiplyScalar(-.7).addScaledVector(UP, -.6).normalize(), .03);
      if (s > .47 && !c._g5s) { c._g5s = 1; ctx.sfx('clap1', { at: c.pos, vol: .9 }); if (c === ctx.me()) ctx.flyEmoji(c, '✨'); }
    }
  }
  return api;
}
