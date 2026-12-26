// 🖼️ لوحات بصوركم على حيطان البيت (نسخة 169)
// البرواز بيتشترى من المحل، والصورة من الموبايل: بتتصغّر وتتقص عليه هنا الأول (وبكده مكان التصوير وبيانات الكاميرا بتتشال)، وبعدين تتحفظ في بيتكم بس.
// Firebase: pics/f/{id} = البرواز {k الشكل، c اللون، o رقم الطلب، ph الصورة، w الحيطة، u المكان بالعرض، y الارتفاع، by، t}
//           pics/ph/{id} = الصورة نفسها. لوحدها عشان متنزلش غير مرة واحدة وساعة ما نحتاجها.
import * as THREE from 'three';

/* ======================= البراويز ======================= */
// w,h بالمتر من برّه. b عرض البرواز، p الورقة البيضا اللي جوه
export const FRAMES = {
  p55: { n: 'برواز صغير بالطول', price: 40, w: .4, h: .55, b: .03, p: .035 },
  l70: { n: 'برواز بالعرض', price: 60, w: .7, h: .52, b: .035, p: .04 },
  s55: { n: 'برواز مربع', price: 60, w: .55, h: .55, b: .035, p: .04 },
  rnd: { n: 'برواز مدوّر', price: 90, w: .62, h: .62, b: .04, p: .03, sh: 'o' },
  p90: { n: 'برواز كبير بالطول', price: 100, w: .66, h: .9, b: .045, p: .05 },
  hrt: { n: 'برواز قلب', price: 120, w: .74, h: .68, b: .045, p: 0, sh: 'h' },
  big: { n: 'لوحة كبيرة', price: 180, w: 1.3, h: .88, b: .05, p: .06 },
};
const COLS = { wood: ['خشب', '#7b4f2f', .55, 0], black: ['أسود', '#1d1d20', .4, .1], white: ['أبيض', '#f4f2ed', .5, 0], gold: ['دهبي', '#c9a24a', .35, .6] };
const MAX = 24, SIDE = 800, TEX = 320;
const WALL = .075, HI = 2.48, LO = .78;
const ROOMN = { liv: 'الصالة', kit: 'المطبخ', bed: 'أوضة النوم', bath: 'الحمام', baby: 'أوضة النونة' };
// كل حيطة من جوه: ax اتجاهها، pos مكانها، n ناحية الأوضة، a..b طولها. in = حيطة بين أوضتين
const FACES = [
  ['liv_l', 'liv', 'z', -8, 1, 0, 6], ['liv_f', 'liv', 'x', 6, -1, -8, 0], ['liv_b', 'liv', 'x', 0, 1, -8, 0, 1],
  ['kit_r', 'kit', 'z', 8, -1, 0, 6], ['kit_f', 'kit', 'x', 6, -1, 0, 8], ['kit_b', 'kit', 'x', 0, 1, 0, 8, 1],
  ['bed_b', 'bed', 'x', -6, 1, -8, -1], ['bed_l', 'bed', 'z', -8, 1, -6, 0], ['bed_r', 'bed', 'z', -1, -1, -6, 0, 1], ['bed_f', 'bed', 'x', 0, -1, -8, -1, 1],
  ['bath_b', 'bath', 'x', -6, 1, -1, 3], ['bath_l', 'bath', 'z', -1, 1, -6, 0, 1], ['bath_r', 'bath', 'z', 3, -1, -6, 0, 1], ['bath_f', 'bath', 'x', 0, -1, -1, 3, 1],
  ['baby_b', 'baby', 'x', -6, 1, 3, 8], ['baby_r', 'baby', 'z', 8, -1, -6, 0], ['baby_l', 'baby', 'z', 3, 1, -6, 0, 1], ['baby_f', 'baby', 'x', 0, -1, 3, 8, 1],
].map(([id, room, ax, pos, n, a, b, inner]) => ({ id, room, ax, pos, n, a, b, inner: !!inner }));
const FACE = Object.fromEntries(FACES.map(f => [f.id, f]));
// أماكن محجوزة لحاجات المحل حتى لو لسه متشترتش: لوحة أوضة النوم، التكييف، الشاشة الكبيرة، والميكروويف
const KEEP = [['bed_b', -5.3, -3.7, 1.4, 2.58], ['liv_l', 4.42, 5.48, 2, 2.4], ['liv_l', 2.05, 4.35, 0, 1.95], ['kit_r', 5.05, 5.75, .9, 1.3]];

/* ======================= الأشكال ======================= */
function outline(sh, w, h, cls = THREE.Shape) {
  const s = new cls();
  if (sh === 'o') s.absellipse(0, 0, w / 2, h / 2, 0, Math.PI * 2, false);
  else if (sh === 'h') {
    const X = w / 2, Y = h / 2, P = (x, y) => [x * X, y * Y];
    s.moveTo(...P(0, -1));
    s.bezierCurveTo(...P(-.35, -.62), ...P(-1, -.2), ...P(-1, .38));
    s.bezierCurveTo(...P(-1, .8), ...P(-.72, 1), ...P(-.5, 1));
    s.bezierCurveTo(...P(-.25, 1), ...P(-.06, .82), ...P(0, .6));
    s.bezierCurveTo(...P(.06, .82), ...P(.25, 1), ...P(.5, 1));
    s.bezierCurveTo(...P(.72, 1), ...P(1, .8), ...P(1, .38));
    s.bezierCurveTo(...P(1, -.2), ...P(.35, -.62), ...P(0, -1));
  } else { s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath(); }
  return s;
}
// فتحة الصورة جوه البرواز
export const hole = k => { const F = FRAMES[k], d = 2 * (F.b + F.p); return { w: F.w - d, h: F.h - d }; };
const segs = F => F.sh === 'o' ? 28 : F.sh === 'h' ? 8 : 1;
const geos = {};
function geoOf(k) {
  if (geos[k]) return geos[k];
  const F = FRAMES[k], hw = F.w - 2 * F.b, hh = F.h - 2 * F.b, H = hole(k), c = segs(F);
  const ring = outline(F.sh, F.w - .008, F.h - .008); ring.holes.push(outline(F.sh, hw + .008, hh + .008, THREE.Path));
  const frame = new THREE.ExtrudeGeometry(ring, { depth: .024, bevelEnabled: true, bevelThickness: .006, bevelSize: .004, bevelSegments: 1, curveSegments: c });
  frame.translate(0, 0, .006); frame.clearGroups();
  let mat = null;
  if (F.p) { const m = outline(F.sh, hw + .01, hh + .01); m.holes.push(outline(F.sh, H.w, H.h, THREE.Path)); mat = new THREE.ShapeGeometry(m, c); mat.translate(0, 0, .014); }
  const pic = new THREE.ShapeGeometry(outline(F.sh, H.w + .006, H.h + .006), c), P = pic.attributes.position, U = pic.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / H.w + .5, P.getY(i) / H.h + .5);
  pic.translate(0, 0, .012);
  return geos[k] = { frame, mat, pic };
}
// رسمة صغيرة للبرواز في المحل
const art = k => {
  const F = FRAMES[k], s = 44 / Math.max(F.w, F.h) * Math.min(1, .72 + Math.max(F.w, F.h) * .3), w = F.w * s, h = F.h * s, x = 25 - w / 2, y = 25 - h / 2;
  const heart = 'M25 46C16 37 4 29 4 17C4 9 10 5 15 5C20 5 24 8 25 13C26 8 30 5 35 5C40 5 46 9 46 17C46 29 34 37 25 46Z';
  const a = 'fill="#fff" stroke="#7b4f2f" stroke-width="3.5"', in1 = '<path d="M17 31l6-8 4 5 3-3 4 6z" fill="#f2a65a"/><circle cx="21" cy="19.5" r="2.4" fill="#ffd166"/>';
  return `<svg viewBox="0 0 50 50" width="46" height="46" aria-hidden="true">${F.sh === 'o' ? `<circle cx="25" cy="25" r="${w / 2}" ${a}/>` : F.sh === 'h' ? `<path d="${heart}" ${a}/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" ${a}/>`}${in1}</svg>`;
};

/* ======================= الصورة من الموبايل ======================= */
function pickFile() {
  return new Promise(res => {
    document.getElementById('picInput')?.remove();
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.id = 'picInput';
    i.style.cssText = 'position:fixed;left:-1000px;top:0;opacity:0;width:1px;height:1px';
    document.body.appendChild(i);
    i.onchange = () => { const f = i.files && i.files[0]; i.remove(); res(f || null); };
    i.addEventListener('cancel', () => { i.remove(); res(null); });
    i.click();
  });
}
const loadImg = src => new Promise((res, rej) => { const m = new Image(); m.onload = () => res(m); m.onerror = () => rej(new Error('img')); m.src = src; });
// صور الموبايل بتبقى كبيرة أوي: بنصغّرها على خطوات قبل ما نشتغل عليها
async function openPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImg(url);
    let src = img, w = img.naturalWidth, h = img.naturalHeight; if (!w || !h) throw new Error('empty');
    do {
      const k = Math.max(w, h) > 3200 ? .5 : Math.min(1, 1600 / Math.max(w, h));
      w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(src, 0, 0, w, h);
      if (src !== img) src.width = src.height = 0;
      src = c;
    } while (Math.max(w, h) > 1600);
    return src;
  } finally { URL.revokeObjectURL(url); }
}
const okURL = u => typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);

/* ctx: { scene, camera, controls, canvas, world, net, toast, sfx, esc, modal, openPanel, $, walkTo, publish, goIdle, me, partnerHere, others, myName, myG, place, inGame, grid, shop, roomOf, calm, viewH, panelKind, mem, onPlaced } */
export function initPics(ctx) {
  const { scene, camera, controls, canvas, world, net, toast, sfx, esc, $ } = ctx;
  const uid = () => net.uid || 'me', now = () => net.now(), vf = (m, f) => ctx.myG() === 'f' ? f : m;
  let frames = {}, first = true;
  const live = new Map();       // البراويز المتعلقة: id -> {g, sig, it, wall}

  /* ---------- الحالة ---------- */
  const list = () => Object.entries(frames).filter(([, f]) => f && FRAMES[f.k]).map(([id, f]) => ({ id, ...f })).sort((a, b) => (a.t || 0) - (b.t || 0));
  const here = f => { const o = f.o && ctx.shop() && ctx.shop().orderSt(f.o); return !o || o === 'open'; };   // وصل واتفتحت كرتونته
  const hung = f => !!(f.w && FACE[f.w]);
  const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const fail = e => { console.warn('pics', e); toast('متحفظتش 😕 شوف النت وجرّب تاني', 4000); };

  /* ---------- الصور: بتنزل واحدة ورا التانية وساعة ما نحتاجها بس ---------- */
  const photos = new Map();     // id -> {url, tex, mat, wait}
  function fetchURL(id) {
    const c = photos.get(id) || {}; photos.set(id, c);
    if (c.url) return Promise.resolve(c.url);
    return c.wait ||= new Promise(res => {
      let off = null, over = false, none = 0;
      const end = v => { if (over) return; over = true; clearTimeout(none); clearTimeout(t); setTimeout(() => off && off(), 0); c.wait = null; if (v) c.url = v; res(v); };
      const t = setTimeout(() => end(null), 45000);
      try { off = net.on('pics/ph/' + id, v => { if (okURL(v)) end(v); else if (!over && !none) none = setTimeout(() => end(null), 4000); }); } catch { end(null); }
    });
  }
  async function texOf(id) {
    const c = photos.get(id); if (c && c.mat) return c.mat;
    const url = await fetchURL(id); if (!url) return null;
    const e = photos.get(id); if (!e) return null; if (e.mat) return e.mat;
    const img = await loadImg(url).catch(() => null); if (!img) return null;
    const k = Math.min(1, TEX / Math.max(img.width, img.height)), cv = document.createElement('canvas');
    cv.width = Math.max(2, Math.round(img.width * k)); cv.height = Math.max(2, Math.round(img.height * k));
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, cv.width, cv.height);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    e.tex = t; return e.mat = new THREE.MeshStandardMaterial({ map: t, roughness: .6 });
  }
  function drop(id) { const c = photos.get(id); photos.delete(id); if (c && c.mat) { c.tex.dispose(); c.mat.dispose(); } }
  const queue = []; let pulling = false;
  function want(id, then) { queue.push([id, then]); if (!pulling) pull(); }
  async function pull() {
    pulling = true;
    while (queue.length) {
      while (ctx.place() !== 'home' || document.hidden) await new Promise(r => setTimeout(r, 1500));
      const [id, then] = queue.shift(); let m = null; try { m = await texOf(id); } catch (e) { console.warn('pic', e); }
      if (m) then(m); await new Promise(r => setTimeout(r, 120));
    }
    pulling = false;
  }
  // البرواز الفاضي
  let emptyM = null;
  function empty() {
    if (emptyM) return emptyM;
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#e9e3d8'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#c3b6a2'; g.font = '44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♥', 64, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return emptyM = new THREE.MeshStandardMaterial({ map: t, roughness: .8 });
  }

  /* ---------- شكل البرواز ---------- */
  const fm = {}, frameMat = c => { const [, col, ro, me] = COLS[c] || COLS.wood; return fm[c] ||= new THREE.MeshStandardMaterial({ color: col, roughness: ro, metalness: me }); };
  const paper = new THREE.MeshStandardMaterial({ color: '#faf8f2', roughness: .9 });
  function build(f) {
    const G = geoOf(f.k), g = new THREE.Group();
    const a = new THREE.Mesh(G.frame, frameMat(f.c || 'wood')); a.receiveShadow = true; g.add(a);
    if (G.mat) { const m = new THREE.Mesh(G.mat, paper); m.receiveShadow = true; g.add(m); }
    const p = new THREE.Mesh(G.pic, empty()); p.userData.noBatch = 1; p.receiveShadow = true; g.add(p);
    g.userData.frame = a; g.userData.pic = p; return g;
  }
  function put(g, face, u, y) {
    const d = face.pos + face.n * WALL;
    if (face.ax === 'x') { g.position.set(u, y, d); g.rotation.y = face.n > 0 ? 0 : Math.PI; }
    else { g.position.set(d, y, u); g.rotation.y = face.n > 0 ? Math.PI / 2 : -Math.PI / 2; }
  }
  // حتت الحيطة على نفس الخط (الأبواب بتقسمها)
  const segsOf = face => world.walls.filter(w => w.ax === face.ax && w.pos === face.pos).map(w => {
    const p = w.mesh.position, q = w.mesh.geometry.parameters, c = face.ax === 'x' ? p.x : p.z, L = (face.ax === 'x' ? q.width : q.depth) - .15;
    return { w, a: Math.max(face.a, c - L / 2), b: Math.min(face.b, c + L / 2) };
  }).filter(s => s.b - s.a > .4);
  const segAt = (face, u) => segsOf(face).find(s => u > s.a - .1 && u < s.b + .1);

  function remove(id) {
    const e = live.get(id); if (!e) return; live.delete(id);
    if (e.wall) e.wall.kids = e.wall.kids.filter(k => k !== e.g);
    world.root.remove(e.g); delete world.items['pic_' + id];
    world.pickables = world.pickables.filter(o => o.userData.item !== 'pic_' + id);
  }
  function draw() {
    const seen = new Set();
    for (const f of list()) {
      if (!hung(f)) continue; seen.add(f.id);
      const face = FACE[f.w], sig = [f.k, f.c, f.w, f.u, f.y].join('|');
      let e = live.get(f.id);
      if (e && e.sig !== sig) { remove(f.id); e = null; }
      if (!e) {
        const g = build(f), key = 'pic_' + f.id, s = segAt(face, f.u); put(g, face, f.u, f.y);
        g.traverse(o => { if (o.isMesh) { o.userData.item = key; world.pickables.push(o); } });
        world.root.add(g); if (s) { s.w.kids.push(g); g.visible = s.w.s > .7; }
        const x = g.position.x, z = g.position.z, sx = face.ax === 'x' ? x : x + face.n * .8, sz = face.ax === 'x' ? z + face.n * .8 : z;
        const it = { id: key, dyn: true, name: 'لوحتكم 🖼️', obj: g, x, z, ry: g.rotation.y, actions: [], spots: [{ ax: sx, az: sz, px: sx, pz: sz, py: 0, ry: g.rotation.y + Math.PI }] };
        world.items[key] = it; live.set(f.id, e = { g, sig, it, wall: s && s.w, ph: null });
      }
      e.it.actions = [
        ...(f.ph ? [{ id: 'see', pc: 1, label: 'شوفها كبيرة 👀' }] : []),
        { id: 'photo', pc: 1, label: f.ph ? 'غيّر الصورة 📷' : 'حط صورة 📷' },
        { id: 'move', pc: 1, label: 'انقلها لمكان تاني ✋' }, { id: 'down', pc: 1, label: 'نزّلها من على الحيطة ⬇️' },
      ];
      if (e.ph !== (f.ph || null)) {
        e.ph = f.ph || null; e.g.userData.pic.material = empty();
        if (f.ph) { const id = f.id, ph = f.ph; want(ph, m => { const q = live.get(id); if (q && q.ph === ph) q.g.userData.pic.material = m; }); }
      }
    }
    for (const id of [...live.keys()]) if (!seen.has(id)) remove(id);
    // صور اتشالت أو اتغيرت: نفضّي مكانها
    const used = new Set(Object.values(frames).map(f => f && f.ph).filter(Boolean)); if (hang && hang.f.ph) used.add(hang.f.ph);
    for (const id of [...photos.keys()]) if (!used.has(id) && !saving.has(id)) drop(id);
  }

  /* ======================= الأماكن الفاضية على الحيطة ======================= */
  // بنبص على كل الحاجات اللي لازقة في الحيطة أو واقفة قدامها على طول (شباك، باب، دولاب، ستارة…) ونعلّم مكانها، فاللوحة متغطيش حاجة ولا حاجة تغطيها
  const CELL = .05, NY = Math.ceil(2.6 / CELL), DEEP = .42;
  const _v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], _b = new THREE.Box3();
  function scan(face) {
    const NU = Math.ceil((face.b - face.a) / CELL), grid = new Uint8Array(NU * NY);
    const kids = new Set(world.walls.flatMap(w => w.kids)), skip = new Set([...world.walls.flatMap(w => [w.mesh, w.cap]), ...world.floors, ...[...live.values()].map(e => e.g), hang && hang.g].filter(Boolean));
    for (const c of ctx.chars()) if (c && c.root) skip.add(c.root);
    const X = face.ax === 'x', dep = p => ((X ? p.z : p.x) - face.pos) * face.n - WALL, uu = p => X ? p.x : p.z;
    const fill = (u0, u1, y0, y1) => {
      const a = Math.max(0, Math.floor((u0 + .008 - face.a) / CELL)), b = Math.min(NU - 1, Math.floor((u1 - .008 - face.a) / CELL)), c = Math.max(0, Math.floor((y0 + .008) / CELL)), d = Math.min(NY - 1, Math.floor((y1 - .008) / CELL));
      for (let y = c; y <= d; y++) for (let u = a; u <= b; u++) grid[y * NU + u] = 1;
    };
    // المثلث بيتقص على الشريحة اللي قدام الحيطة وبعدين بناخد مكانه
    const clip = (P, at, sg) => { const o = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], a = (p[2] - at) * sg, b = (q[2] - at) * sg; if (a >= 0) o.push(p); if ((a >= 0) !== (b >= 0)) { const k = a / (a - b); o.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, at]); } } return o; };
    const mesh = o => {
      const g = o.geometry, P = g && g.attributes && g.attributes.position; if (!P) return;
      if (!g.boundingBox) g.computeBoundingBox(); _b.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
      const d0 = dep(_b.min), d1 = dep(_b.max); if (Math.max(d0, d1) < .003 || Math.min(d0, d1) > DEEP || uu(_b.max) < face.a || uu(_b.min) > face.b || _b.min.y > 2.6 || _b.max.y < .1) return;
      const I = g.index, n = I ? I.count : P.count;
      for (let i = 0; i + 2 < n; i += 3) {
        let T = []; for (let j = 0; j < 3; j++) { const v = _v[j].fromBufferAttribute(P, I ? I.getX(i + j) : i + j).applyMatrix4(o.matrixWorld); T.push([uu(v), v.y, dep(v)]); }
        if (T.every(p => p[2] < .003) || T.every(p => p[2] > DEEP)) continue;
        T = clip(T, .003, 1); if (T.length > 2) T = clip(T, DEEP, -1); if (T.length < 2) continue;
        let u0 = 1e9, u1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of T) { u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
        if (u1 > face.a && u0 < face.b && y0 < 2.6) fill(u0, u1, y0, y1);
      }
    };
    const walk = (o, on) => {
      if (skip.has(o) || o.userData.batch) return; const kid = kids.has(o); if (!o.visible && !kid) return;
      if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.renderOrder && !(o.material && o.material.transparent && o.material.opacity < .06)) mesh(o);
      for (const c of o.children) walk(c, on || kid);
    };
    // مفاتيح النور بتنزل مع الحيطة لما تتقص، فبنحسبها في مكانها الحقيقي
    const low = Object.values(world.items).map(i => i && i.obj).filter(o => o && o.position && o.position.y < -.05).map(o => [o, o.position.y]);
    low.forEach(([o]) => { o.position.y = 0; }); scene.updateMatrixWorld(true); walk(scene, false); low.forEach(([o, y]) => { o.position.y = y; });
    // الدولاب والشباك بيتعلّم حرفهم بس، فاللي جوه الحرف (مش واصل للسقف ولا للجنب) بيبقى مشغول هو كمان
    const open = new Uint8Array(NU * NY), st = []; const go = i => { if (!open[i] && !grid[i]) { open[i] = 1; st.push(i); } };
    for (let u = 0; u < NU; u++) go((NY - 1) * NU + u); for (let y = 12; y < NY; y++) { go(y * NU); go(y * NU + NU - 1); }
    while (st.length) { const i = st.pop(), u = i % NU; if (u) go(i - 1); if (u < NU - 1) go(i + 1); if (i >= NU) go(i - NU); if (i < NU * (NY - 1)) go(i + NU); }
    for (let i = 0; i < grid.length; i++) if (!open[i]) grid[i] = 1;
    return { grid, NU, segs: segsOf(face) };
  }
  const sizeOf = f => FRAMES[f.k];
  function hits(face, u, y, F, not) {
    for (const [fc, a, b, c, d] of KEEP) if (fc === face.id && u + F.w / 2 > a && u - F.w / 2 < b && y + F.h / 2 > c && y - F.h / 2 < d) return true;
    for (const f of list()) { if (f.id === not || f.w !== face.id) continue; const G = sizeOf(f); if (Math.abs(f.u - u) < (F.w + G.w) / 2 + .03 && Math.abs(f.y - y) < (F.h + G.h) / 2 + .03) return true; }
    return false;
  }
  function free(face, sc, u, y, F, not) {
    const u0 = u - F.w / 2, u1 = u + F.w / 2, y0 = y - F.h / 2, y1 = y + F.h / 2;
    if (y0 < LO || y1 > HI || !sc.segs.some(s => u0 >= s.a + .11 && u1 <= s.b - .11)) return false;
    const a = Math.floor((u0 - face.a) / CELL), b = Math.floor((u1 - face.a) / CELL), c = Math.floor(y0 / CELL), d = Math.floor(y1 / CELL);
    for (let i = c; i <= d; i++) for (let j = a; j <= b; j++) if (sc.grid[i * sc.NU + j]) return false;
    return !hits(face, u, y, F, not);
  }
  function findSpot(face, sc, F, not, near) {
    const mid = near ?? (face.a + face.b) / 2; let best = null, bd = 1e9;
    for (const y of [1.55, 1.7, 1.4, 1.85, 1.25, 2]) for (let u = face.a; u <= face.b; u += .05) {
      const d = Math.abs(u - mid) + Math.abs(y - 1.55) * 2.5; if (d < bd && free(face, sc, u, y, F, not)) { bd = d; best = { u: +u.toFixed(2), y }; }
    }
    return best;
  }

  /* ======================= التعليق ======================= */
  let hang = null, back = null, drag = null;
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#3ddc84', transparent: true, opacity: .55, depthWrite: false })); mark.visible = false; mark.renderOrder = 4; scene.add(mark);
  const bar = document.createElement('div'); bar.className = 'bld picbar hide';
  bar.innerHTML = `<div class="bld-top"><b></b><span class="bld-hint"></span></div>
    <div class="bld-row"><button data-a="wall">↻ حيطة تانية</button><button data-a="room">🚪 أوضة تانية</button><span class="picols">${Object.entries(COLS).map(([k, c]) => `<button data-c="${k}" title="${c[0]}" aria-label="${c[0]}" style="background:${c[1]}"></button>`).join('')}</span></div>
    <div class="bld-row"><button data-a="cancel">✖ إلغاء</button><button data-a="ok" class="ok">✅ علّقها هنا</button></div>`;
  document.body.appendChild(bar);
  const q = s => bar.querySelector(s);
  bar.onclick = e => {
    const b = e.target.closest('button'); if (!b || !hang) return; sfx('click');
    if (b.dataset.c) { hang.c = b.dataset.c; hang.g.userData.frame.material = frameMat(hang.c); return paint(); }
    const a = b.dataset.a;
    if (a === 'cancel') return stop();
    if (a === 'ok') return commit();
    next(a === 'room');
  };
  const scans = () => hang.scans, scanOf = f => scans()[f.id] ||= scan(f);
  const myRoom = () => { const m = ctx.me(); if (!m) return 'liv'; const r = ctx.roomOf(m.pos.x, m.pos.z); return r === 'main' ? (m.pos.x < 0 ? 'liv' : 'kit') : ROOMN[r] ? r : 'liv'; };
  function start(id) {
    const f0 = frames[id]; if (!f0) return;
    if (ctx.place() !== 'home') return toast('ارجعوا البيت الأول عشان تعلّقوها 🏠');
    if (hang) stop();
    const f = { id, ...f0 }, g = build(f); scene.add(g); $('panel').classList.add('hide'); $('modal').classList.add('hide');
    hang = { f, g, c: f.c || 'wood', scans: {}, face: null, u: 0, y: 1.55, cu: null };
    if (f.ph) texOf(f.ph).then(m => { if (m && hang && hang.g === g) g.userData.pic.material = m; });
    back = camera.position.clone().sub(controls.target); controls.enabled = false;
    document.body.classList.add('building', 'picking'); bar.classList.remove('hide');
    if (hung(f)) { hang.face = FACE[f.w]; hang.u = f.u; hang.y = f.y; show(); }
    else {
      const r = myRoom(), order = [...FACES].sort((a, b) => (b.room === r) - (a.room === r) || a.inner - b.inner);
      const hit = order.find(x => tryFace(x)); if (!hit) { stop(); return toast('مفيش مكان فاضي على الحيطان للبرواز ده 😅 جرّب برواز أصغر', 4000); }
    }
    paint(true);
  }
  function tryFace(face) { const s = findSpot(face, scanOf(face), sizeOf(hang.f), hang.f.id); if (!s) return false; hang.face = face; hang.u = s.u; hang.y = s.y; hang.cu = null; show(); return true; }
  function next(room) {
    const cur = hang.face, rooms = Object.keys(ROOMN), i = FACES.indexOf(cur);
    let L;
    if (room) { const r = rooms.indexOf(cur.room); L = rooms.slice(r + 1).concat(rooms.slice(0, r)).flatMap(x => FACES.filter(f => f.room === x)); }
    else { const same = FACES.filter(f => f.room === cur.room), j = same.indexOf(cur); L = same.slice(j + 1).concat(same.slice(0, j)); }
    if (!L.some(f => tryFace(f))) toast(room ? 'مفيش حيطة تانية فاضية تكفيها 😅' : 'الأوضة دي مفيهاش حيطة تانية تكفيها، جرّب أوضة تانية 🚪', 3000);
    paint(true); return i;
  }
  function show() {
    const { face, g } = hang, F = sizeOf(hang.f); put(g, face, hang.u, hang.y);
    put(mark, face, hang.u, hang.y); mark.translateZ(.004); mark.scale.set(F.w + .1, F.h + .1, 1); mark.visible = true;
    hang.ok = free(face, scanOf(face), hang.u, hang.y, F, hang.f.id);
    mark.material.color.set(hang.ok ? '#3ddc84' : '#ff4d4d'); q('[data-a=ok]').disabled = !hang.ok;
  }
  function paint() {
    if (!hang) return;
    q('b').textContent = `🖼️ ${ROOMN[hang.face.room]}`; q('.bld-hint').textContent = hang.ok ? 'اسحب اللوحة بصباعك للمكان اللي يعجبك' : 'المكان ده فيه حاجة، حرّكها شوية';
    bar.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c === hang.c));
  }
  function stop() {
    if (!hang) return;
    scene.remove(hang.g); hang = null; drag = null; mark.visible = false;
    bar.classList.add('hide'); document.body.classList.remove('building', 'picking'); controls.enabled = true;
    const m = ctx.me(); if (m) { m.root.visible = true; controls.target.set(m.pos.x, controls.target.y, m.pos.z); camera.position.copy(controls.target).add(back); }
  }
  function commit() {
    if (!hang || !hang.ok) return;
    const { f, face, u, y, c } = hang, v = { w: face.id, u: +u.toFixed(2), y: +y.toFixed(2), c }, had = hung(f);
    stop();
    let done = false;
    const fin = () => {
      if (done) return; done = true; clearInterval(iv);
      const cur = frames[f.id]; if (!cur) return;
      if (hits(face, v.u, v.y, FRAMES[f.k], f.id)) return toast('حبيبك لسه معلّق لوحة هنا 😅 اختار مكان تاني', 3500);
      net.update('pics/f/' + f.id, { ...v, by: uid(), t2: now() }).then(() => {
        sfx('success'); toast(had ? 'اللوحة اتنقلت 🖼️' : `اللوحة اتعلّقت في ${ROOMN[face.room]} 🖼️❤️`, 3000); ctx.onPlaced && ctx.onPlaced();
        if (!had && f.ph) ctx.mem('pic_first', `${ctx.myName()} ${vf('علّق', 'علّقت')} أول لوحة بصورتكم في ${ROOMN[face.room]} 🖼️❤️`);
      }).catch(fail);
    };
    // بيمشي للحيطة ويدق المسمار، ولو اتلهى في حاجة تانية في السكة اللوحة بتتعلق برضه
    const px = face.ax === 'x' ? v.u : face.pos + face.n * .72, pz = face.ax === 'x' ? face.pos + face.n * .72 : v.u, wx = face.ax === 'x' ? v.u : face.pos, wz = face.ax === 'x' ? face.pos : v.u;
    const at = ctx.grid().freeAt(px, pz) ? [px, pz] : ctx.grid().nearestFree(px, pz, 2);
    let arrived = false, t0 = performance.now();
    const iv = setInterval(() => { const m = ctx.me(); if (!m || (!arrived && m.mode !== 'walk' && performance.now() - t0 > 700) || performance.now() - t0 > 20000) fin(); }, 300);
    if (!at || !ctx.walkTo(at[0], at[1], () => {
      arrived = true; const m = ctx.me(); m.face(wx, wz); m.act('fix'); ctx.publish({ act: 'fix', obj: null, face: [wx, wz] });
      [150, 550, 950].forEach(ms => setTimeout(() => sfx('knock', { at: { x: wx, z: wz }, vol: .5 }), ms));
      setTimeout(() => { fin(); if (ctx.me().mode === 'fix') ctx.goIdle(); }, 1500);
    })) fin();
  }

  /* السحب بالصباع: على سطح الحيطة نفسها */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), pt = new THREE.Vector3(), nv = new THREE.Vector3();
  function onWall(x, y) {
    const f = hang.face; nv.set(f.ax === 'x' ? 0 : f.n, 0, f.ax === 'x' ? f.n : 0); plane.setFromNormalAndCoplanarPoint(nv, hang.g.position);
    ndc.set(x / innerWidth * 2 - 1, -(y / ctx.viewH()) * 2 + 1); ray.setFromCamera(ndc, camera);
    return ray.ray.intersectPlane(plane, pt) ? [f.ax === 'x' ? pt.x : pt.z, pt.y] : null;
  }
  function follow() {
    const p = drag && onWall(drag.x, drag.y); if (!p) return;
    const F = sizeOf(hang.f), f = hang.face;
    const u = Math.max(f.a + F.w / 2 + .1, Math.min(f.b - F.w / 2 - .1, p[0] - drag.du)), y = Math.max(LO + F.h / 2, Math.min(HI - F.h / 2, p[1] - drag.dy));
    const nu = Math.round(u * 40) / 40, ny = Math.round(y * 40) / 40; if (nu === hang.u && ny === hang.y) return;
    const was = hang.ok; hang.u = nu; hang.y = ny; show(); if (was !== hang.ok) paint();
  }
  canvas.addEventListener('pointerdown', e => {
    if (!hang || drag) return; const p = onWall(e.clientX, e.clientY); if (!p) return;
    const F = sizeOf(hang.f), on = Math.abs(p[0] - hang.u) < F.w / 2 + .25 && Math.abs(p[1] - hang.y) < F.h / 2 + .25;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, du: on ? p[0] - hang.u : 0, dy: on ? p[1] - hang.y : 0 }; follow();
  });
  canvas.addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) { drag.x = e.clientX; drag.y = e.clientY; } });
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (drag && e.pointerId === drag.id) { if (hang) follow(); drag = null; } });

  const camP = new THREE.Vector3(), camT = new THREE.Vector3(), look = new THREE.Vector3();
  function cam(dt) {
    const f = hang.face, half = Math.tan(camera.fov * Math.PI / 360), D = innerWidth < (window.__vh || innerHeight) ? 4.6 : 4.2, W = half * D * camera.aspect, F = sizeOf(hang.f);
    // الكاميرا بتمشي مع اللوحة لما تقرّب من حرف الشاشة بس
    const jump = hang.cu === null; if (jump) hang.cu = hang.u;
    const room = Math.max(0, W - F.w / 2 - .25), off = hang.u - hang.cu, lim = Math.max(.05, room * .75);
    if (Math.abs(off) > lim) hang.cu += (off - Math.sign(off) * lim) * Math.min(1, dt * 3);
    const low = innerWidth < (window.__vh || innerHeight) ? 1.05 : 1.2, d0 = f.pos + f.n * WALL, d1 = f.pos + f.n * D;
    if (f.ax === 'x') { camT.set(hang.cu, low, d0); camP.set(hang.cu, 1.75, d1); } else { camT.set(d0, low, hang.cu); camP.set(d1, 1.75, hang.cu); }
    if (!hang.cp) { hang.cp = camera.position.clone(); look.copy(controls.target); }
    const k = Math.min(1, dt * (drag ? 14 : 5)); hang.cp.lerp(camP, k); look.lerp(camT, k);
    camera.position.copy(hang.cp); camera.lookAt(look); camera.updateMatrixWorld();
    if (drag) follow();
    const m = ctx.me(); if (m) m.root.visible = false;      // عشان متقفش بين الكاميرا والحيطة
    const e = live.get(hang.f.id); if (e) e.g.visible = false;     // مكانها القديم فاضي وانت بتنقلها
  }

  /* ---------- الحيطة اللي بين أوضتين: بتطلع لما تبقى في الأوضة وفيها لوحة قدام الكاميرا ---------- */
  // (الحيطان دي دايمًا مقصوصة عشان تشوفوا الأوض، فاللوحة اللي عليها كانت مش هتبان أبدًا). ومبتطلعش لو حبيبك وراها أو في حدث شغال
  let up = new Set(), upT = 0;
  function calcUp() {
    up = new Set();
    if (ctx.place() !== 'home') return;
    if (hang) { segsOf(hang.face).forEach(s => up.add(s.w)); return; }
    if (document.body.classList.contains('building') || !ctx.calm()) return;
    const m = ctx.me(); if (!m || ctx.roomOf(m.pos.x, m.pos.z) === 'out') return;
    const r = ctx.roomOf(m.pos.x, m.pos.z), rs = r === 'main' ? ['liv', 'kit'] : [r], p = ctx.partnerHere();
    for (const f of list()) {
      const F = hung(f) && FACE[f.w]; if (!F || !F.inner || !rs.includes(F.room)) continue;
      const side = v => ((F.ax === 'x' ? v.z : v.x) - F.pos) * F.n;
      if (side(camera.position) < .4 || side(m.pos) < 0) continue;
      if (p && ctx.roomOf(p.char.pos.x, p.char.pos.z) !== 'out' && side(p.char.pos) < 0) continue;
      segsOf(F).forEach(s => up.add(s.w));
    }
  }
  world.wallUp = w => up.has(w);
  // الحيطة لما تطلع بتبقى سد: الدوسة عليها متفتحش حاجة من الأوضة اللي وراها
  const wallHit = rc => { if (!up.size) return Infinity; const h = rc.intersectObjects([...up].map(w => w.mesh), false)[0]; return h ? h.distance + .1 : Infinity; };

  /* ======================= ظبط الصورة جوه البرواز ======================= */
  const saving = new Set();
  async function choose(id) {
    const f = frames[id]; if (!f) return; let src = null;
    try {
      const file = await pickFile(); if (!file) return;
      toast('بنجهّز الصورة… 📸', 1500);
      src = await openPhoto(file);
    } catch (e) { console.warn('photo', e); toast('مقدرتش أفتح الصورة دي 😕 جرّب صورة تانية أو سكرين شوت ليها', 4000); return; }
    crop(id, f.k, src);
  }
  function crop(id, k, img) {
    const F = FRAMES[k], H = hole(k), asp = H.w / H.h, CW = asp >= 1 ? 600 : Math.round(600 * asp), CH = asp >= 1 ? Math.round(600 / asp) : 600;
    ctx.modal(`<div class="cropwrap"><div class="crop piccrop"><canvas id="picC" width="${CW}" height="${CH}" style="aspect-ratio:${CW}/${CH};width:min(${Math.round(Math.min(1, asp) * 100) / 100 * 66}vw,${Math.round(Math.min(1, asp) * 270)}px,calc(${(asp * 48).toFixed(1)}vh))"></canvas></div>
      <div class="cropside"><h3 style="margin:0">🖼️ ظبّط الصورة في البرواز</h3>
      <p style="color:var(--muted);font-size:13px;margin:4px 0">اسحبها بصباعك، وقرّبها بصباعين أو من هنا</p>
      <input id="picZ" type="range" min="1" max="5" step=".01" value="1" aria-label="كبّر وصغّر">
      <button class="btn primary" id="picOk">تمام ✅</button><div class="picrow"><button class="btn" id="picR">↻ لفّها</button><button class="btn" id="picNo">إلغاء</button></div>
      <p style="color:var(--muted);font-size:12px;margin:6px 0 0">🔒 بتتحفظ في بيتكم بس، ومن غير مكان التصوير</p></div></div>`);
    $('modalClose').classList.add('hide'); $('picNo').onclick = () => { sfx('click'); $('modal').classList.add('hide'); };
    const c = $('picC'), g = c.getContext('2d'), Z = $('picZ');
    let rot = 0, z = 1, cx = .5, cy = img.height > img.width * 1.15 ? .42 : .5;    // cx,cy: النقطة من الصورة اللي في نص البرواز
    const dim = () => rot % 2 ? [img.height, img.width] : [img.width, img.height];
    const fit = () => { const [w, h] = dim(), s = Math.max(CW / w, CH / h) * z, mx = CW / 2 / (w * s), my = CH / 2 / (h * s); cx = Math.max(mx, Math.min(1 - mx, cx)); cy = Math.max(my, Math.min(1 - my, cy)); return { w, h, s }; };
    const paintTo = (x, S) => {
      const { w, h, s } = fit(); x.save(); x.scale(S, S); x.fillStyle = '#fff'; x.fillRect(0, 0, CW, CH);
      x.translate(CW / 2 - (cx - .5) * w * s, CH / 2 - (cy - .5) * h * s); x.rotate(rot * Math.PI / 2); x.scale(s, s); x.imageSmoothingQuality = 'high'; x.drawImage(img, -img.width / 2, -img.height / 2); x.restore();
    };
    const redraw = () => {
      paintTo(g, 1); if (!F.sh) return;
      // اللي برّه الشكل بيبقى غامق
      const P = outline(F.sh, CW, CH).getPoints(F.sh === 'o' ? 60 : 16); g.save(); g.beginPath(); g.rect(0, 0, CW, CH); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](CW / 2 + p.x, CH / 2 - p.y)); g.closePath(); g.fillStyle = 'rgba(29,43,58,.82)'; g.fill('evenodd'); g.restore();
    };
    const zoom = n => { z = Math.max(1, Math.min(5, n)); Z.value = z; redraw(); };
    const ps = new Map(), px = () => CW / c.getBoundingClientRect().width;
    c.onpointerdown = e => { ps.set(e.pointerId, [e.clientX, e.clientY]); try { c.setPointerCapture(e.pointerId); } catch { } };
    c.onpointermove = e => {
      const o = ps.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY], { w, h, s } = fit(), k2 = px() / ps.size;
      if (ps.size === 2) { const t = [...ps.entries()].find(([i]) => i !== e.pointerId)[1], a = Math.hypot(o[0] - t[0], o[1] - t[1]), b = Math.hypot(n[0] - t[0], n[1] - t[1]); if (a > 5) z = Math.max(1, Math.min(5, z * b / a)); }
      cx -= (n[0] - o[0]) * k2 / (w * s); cy -= (n[1] - o[1]) * k2 / (h * s); ps.set(e.pointerId, n); zoom(z);
    };
    c.onpointerup = c.onpointercancel = e => ps.delete(e.pointerId);
    Z.oninput = () => zoom(+Z.value);
    $('picR').onclick = () => { sfx('click'); rot = (rot + 1) % 4; cx = cy = .5; redraw(); };
    redraw();
    $('picOk').onclick = async () => {
      const b = $('picOk'); b.disabled = true; b.textContent = 'بنحفظها… ⏳';
      const S = SIDE / Math.max(CW, CH), o = document.createElement('canvas'); o.width = Math.round(CW * S); o.height = Math.round(CH * S); paintTo(o.getContext('2d'), S);
      let url = '', ql = .82; do { url = o.toDataURL('image/jpeg', ql); ql -= .12; } while (url.length > 260000 && ql > .3);
      if (!okURL(url)) { $('modal').classList.add('hide'); return toast('الموبايل معرفش يجهّز الصورة دي 😕 جرّب واحدة تانية', 4000); }
      await save(id, url).then(ok => { if ($('picOk') === b) $('modal').classList.add('hide'); if (ok) { sfx('success'); const f = frames[id]; if (f && !hung(f) && here(f)) { toast('الصورة اتحطت ✅ اختار مكانها على الحيطة', 3000); start(id); } else toast('الصورة اتغيّرت ✅', 2200); } });
    };
  }
  async function save(id, url) {
    const f = frames[id]; if (!f) return false;
    const ph = newId('p'), old = f.ph; saving.add(ph); photos.set(ph, { url });
    try {
      await net.set('pics/ph/' + ph, url);
      await net.update('pics/f/' + id, { ph, pb: uid(), t2: now() });
      if (old) net.set('pics/ph/' + old, null);           // الصورة القديمة بتتمسح من السيرفر كمان
      return true;
    } catch (e) { fail(e); drop(ph); return false; }
    finally { setTimeout(() => saving.delete(ph), 5000); }
  }
  async function see(f) {
    toast('…', 400); const url = await fetchURL(f.ph); if (!url) return toast('الصورة لسه منزلتش 😕 النت بطيء، جرّب تاني', 3000);
    const n = f.pb === uid() ? ctx.myName() : ctx.others().get(f.pb)?.data?.name;
    ctx.modal(`<div class="picbig"><img alt="صورتكم" src="${url}"${FRAMES[f.k].sh === 'o' ? ' style="border-radius:50%"' : ''}>${n ? `<small>حطّها ${esc(n)} ❤️</small>` : ''}</div>`);
  }
  const down = id => net.update('pics/f/' + id, { w: null, u: null, y: null, t2: now() }).then(() => { sfx('pop'); toast('اللوحة نزلت، وهتلاقيها في «لوحاتنا» 🖼️', 3000); }).catch(fail);
  function act(a, item) {
    const id = item.id.slice(4), f = frames[id]; if (!f) return;
    if (a === 'see') return see(f);
    if (a === 'photo') return choose(id);
    if (a === 'move') return start(id);
    if (a === 'down') return down(id);
  }

  /* ======================= لوحاتنا ======================= */
  let sure = null;
  function panel() {
    const L = list();
    const card = f => {
      const F = FRAMES[f.k], ok = here(f), c = f.ph && photos.get(f.ph);
      const st = !ok ? 'جاي في الطريق 🛵' : hung(f) ? `متعلّقة في ${ROOMN[FACE[f.w].room]}` : f.ph ? 'لسه متعلّقتش' : 'فاضي، حط فيه صورة';
      return `<div class="item picit"><span class="ic">${f.ph ? `<img data-ph="${f.ph}" alt=""${c && c.url ? ` src="${c.url}"` : ''}>` : art(f.k)}</span><b>${F.n}</b><small>${st}</small>${ok ? `
        <button data-p="photo:${f.id}">${f.ph ? '📷 غيّر الصورة' : '📷 حط صورة'}</button>
        <button data-p="${hung(f) ? 'move' : 'hang'}:${f.id}">${hung(f) ? '✋ انقلها' : '🔨 علّقها'}</button>
        ${hung(f) ? `<button class="lt" data-p="down:${f.id}">⬇️ نزّلها</button>` : ''}
        ${f.ph ? `<button class="lt" data-p="del:${f.id}">${sure === f.id ? 'متأكد؟ دوس تاني' : '🗑️ امسح الصورة'}</button>` : ''}` : ''}</div>`;
    };
    ctx.openPanel('pics', '🖼️ لوحاتنا', `<p class="shnote">🔒 الصور بتتحفظ في بيتكم بس، ومحدش يشوفها غير اللي معاه كود البيت.</p>${L.length ? `<div class="shop">${L.map(card).join('')}</div>` : '<p style="text-align:center;font-weight:700;margin:18px 0">لسه معندكوش براويز 🖼️</p>'}<button class="btn primary" data-p="shop">🛍️ اشتروا برواز</button>`);
    const B = $('panelBody');
    B.onclick = e => {
      const b = e.target.closest('[data-p]'); if (!b) return; sfx('click'); const [a, id] = b.dataset.p.split(':');
      if (a !== 'del') sure = null;
      if (a === 'shop') return ctx.shop() && ctx.shop().openTab('pic');
      if (a === 'photo') return choose(id);
      if (a === 'hang' || a === 'move') return start(id);
      if (a === 'down') return down(id);
      if (a === 'del') {
        if (sure !== id) { sure = id; return panel(); }
        sure = null; const f = frames[id], ph = f && f.ph; if (!ph) return;
        net.update('pics/f/' + id, { ph: null, pb: null, t2: now() }).then(() => net.set('pics/ph/' + ph, null)).then(() => toast('الصورة اتمسحت من عندكم انتوا الاتنين 🗑️', 3000)).catch(fail);
      }
    };
    // الصور اللي لسه منزلتش
    (async () => { for (const i of B.querySelectorAll('img[data-ph]:not([src])')) { const u = await fetchURL(i.dataset.ph); if (u && i.isConnected) i.src = u; } })();
  }

  /* ======================= المحل ======================= */
  const shopApi = {
    items: () => Object.entries(FRAMES).map(([id, F]) => ({ id, name: F.n, icon: '🖼️', art: art(id), price: F.price, lvl: 1, d: `${Math.round(F.w * 100)}×${Math.round(F.h * 100)} سم`, cat: 'pic' })),
    can: () => { if (list().length < MAX) return true; toast(`عندكم ${MAX} برواز، وده أكتر عدد البيت يستحمله 😅`, 3500); return false; },
    bought: (k, o) => net.set('pics/f/' + newId('f'), { k, c: 'wood', o, by: uid(), t: now() }).catch(fail),
    opened: () => setTimeout(() => { if (ctx.place() === 'home' && !hang) panel(); }, 1200),
    note: () => `<p class="shnote">البرواز بيوصل ديليفري، وتحطوا فيه صورتكم من الموبايل وتعلّقوه على الحيطة اللي تعجبكم 🖼️</p>${list().length ? '<button class="btn" data-pics="1" style="margin:0 0 8px">🖼️ لوحاتنا</button>' : ''}`,
    panel, relist: () => { if (ctx.panelKind() === 'pics') panel(); },
  };

  /* ======================= السيرفر وكل فريم ======================= */
  net.on('pics/f', v => {
    const was = frames; frames = v || {};
    if (!first) for (const [id, f] of Object.entries(frames)) if (f && f.w && f.by !== uid() && !(was[id] && was[id].w) && now() - (f.t2 || 0) < 60000 && FACE[f.w]) { const o = ctx.others().get(f.by); toast(`${o?.data?.name || 'حبيبك'} ${o?.data?.g === 'f' ? 'علّقت' : 'علّق'} لوحة في ${ROOMN[FACE[f.w].room]} 🖼️❤️`, 4000); }
    first = false;
    if (hang && !frames[hang.f.id]) stop();
    draw(); if (ctx.panelKind() === 'pics') panel();
  });
  function update(dt) {
    if ((upT -= dt) <= 0) { upT = .25; calcUp(); }
  }
  return { wallHit, update, act, panel, start, stop, cam, camHold: () => !!hang, shopApi, dbg: () => ({ frames, live, photos, hang, scan, FACES, FACE, findSpot, free, up, choose, crop, save, show, queue }) };
}
