// ميني جيمز: طبخ، مواعين، ورد، غسيل
import { sfx } from './audio.js?v=192';

const GAMES = {
  chop: { title: 'قطّع الخضار 🔪', hint: 'اسحب صباعك على الخضار عشان تقطّعه، وابعد عن الشبشب 🩴', time: 25, stars: [8, 16, 24] },
  scrub: { title: 'اغسل المواعين 🧽', hint: 'امسح الطبق بصباعك لحد ما يلمع', time: 30, stars: [1, 2, 4] },
  water: { title: 'اسقي الورد 💧', hint: 'دوس على الوردة اللي دبلت قبل ما تموت', time: 25, stars: [8, 15, 22] },
  peek: { title: 'بيكابو 🙈', hint: 'دوس لما النونة تبان عشان تضحك', time: 15, stars: [3, 6, 9] },
  rock: { title: 'هدهد النونة 💤', hint: 'دوس لما المؤشر يبقى في الأخضر', time: 15, stars: [4, 8, 12] },
  drive: { title: 'سوق للمشوار 🚗', hint: 'دوس يمين أو شمال عشان تغيّر الحارة، اجمع الفلوس وابعد عن العربيات', time: 20, stars: [4, 9, 14] },
  shoot: { title: 'نيشان الملاهي 🎯', hint: 'دوس على البط قبل ما يهرب', time: 20, stars: [8, 14, 20] },
  castle: { title: 'ابنوا قلعة رمل 🏰', hint: 'دوس لما المؤشر يبقى في الأخضر عشان تحط دور جديد', time: 15, stars: [3, 6, 9] },
  fire: { title: 'اطفي الحريقة 🧯', hint: 'دوس على النار بسرعة عشان تطفيها قبل ما تكبر', time: 15, stars: [10, 18, 26] },
  socks: { title: 'رتّب الغسيل 🧺', hint: 'اقلب الكروت ولاقي كل حاجة وأختها', time: 50, stars: [1, 2, 3] },
};

export function playMini(type) {
  const G = GAMES[type];
  return new Promise(resolve => {
    const root = document.createElement('div'); root.className = 'mg';
    root.innerHTML = `<div class="mg-top"><b>${G.title}</b><span class="mg-score">0</span><span class="mg-time">${G.time}</span><button class="mg-x" aria-label="اقفل">✕</button></div>
      <div class="mg-area"></div><div class="mg-hint">${G.hint}</div>`;
    document.body.appendChild(root);
    const area = root.querySelector('.mg-area'), scoreEl = root.querySelector('.mg-score'), timeEl = root.querySelector('.mg-time');
    let score = 0, left = G.time, over = false, raf = 0;
    const setScore = s => { score = Math.max(0, s); scoreEl.textContent = score; };
    const api = { area, setScore: d => setScore(score + d), get score() { return score; }, get over() { return over; }, end: () => finish() };
    let cleanup = () => { };
    const tick = setInterval(() => {
      if (over) return;
      left--; timeEl.textContent = left;
      if (left <= 5 && left > 0) sfx('tick');
      if (left <= 0) finish();
    }, 1000);
    function finish() {
      if (over) return; over = true;
      clearInterval(tick); cancelAnimationFrame(raf); cleanup();
      const st = G.stars, val = type === 'socks' ? api.result ?? 0 : score;
      const stars = val >= st[2] ? 3 : val >= st[1] ? 2 : val >= st[0] ? 1 : 0;
      sfx(stars ? 'win' : 'fail');
      const end = document.createElement('div'); end.className = 'mg-end';
      end.innerHTML = `<div class="mg-stars">${'⭐'.repeat(stars)}${'<i>☆</i>'.repeat(3 - stars)}</div>
        <p>${stars === 3 ? 'تحفة! 🔥' : stars === 2 ? 'حلو أوي 👏' : stars === 1 ? 'مش بطال 😅' : 'حظ أحسن المرة الجاية 😢'}</p>
        <button class="btn primary">تمام</button>`;
      root.appendChild(end);
      end.querySelector('button').onclick = () => { root.remove(); resolve({ stars, score: val }); };
    }
    root.querySelector('.mg-x').onclick = () => { over = true; clearInterval(tick); cancelAnimationFrame(raf); cleanup(); root.remove(); resolve({ stars: 0, score: 0, quit: true }); };
    const fns = { chop, scrub, water, socks, peek, rock, drive, shoot, castle, fire };
    requestAnimationFrame(() => { cleanup = fns[type](api, f => (raf = requestAnimationFrame(f))) || (() => { }); });
  });
}

function canvasIn(area) {
  const c = document.createElement('canvas'); area.appendChild(c);
  const dpr = Math.min(devicePixelRatio, 2);
  const W = area.clientWidth, H = area.clientHeight;
  c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px';
  const g = c.getContext('2d'); g.scale(dpr, dpr); c._w = W;
  // لو الموبايل اتلف في نص اللعبة: نفس اللوحة بتتظبط على المقاس الجديد وتكمّل (نسخة 193)
  if (window.ResizeObserver) new ResizeObserver(() => { const w = area.clientWidth, h = area.clientHeight; if (!w || !h) return; const k = Math.min(w / W, h / H); c.style.width = W * k + 'px'; c.style.height = H * k + 'px'; c.style.margin = `${Math.max(0, (h - H * k) / 2)}px auto 0`; }).observe(area);
  return { c, g, W, H };
}
const pt = (c, e) => { const r = c.getBoundingClientRect(), k = c._w && r.width ? c._w / r.width : 1; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };

/* 🔪 تقطيع الخضار */
function chop(api, loop) {
  const { c, g, W, H } = canvasIn(api.area);
  const VEG = ['🍅', '🥒', '🧅', '🥕', '🍆', '🫑', '🥔', '🍋'];
  let items = [], halves = [], trail = [], last = performance.now(), spawnT = 0, el = 0, flash = 0;
  const grav = H * 1.25;
  const spawn = () => {
    const n = el > 12 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const x = W * (.15 + Math.random() * .7);
      const bad = Math.random() < .14;
      items.push({ x, y: H + 40, vx: (W / 2 - x) * (.3 + Math.random() * .5), vy: -H * (1.05 + Math.random() * .3), e: bad ? '🩴' : VEG[(Math.random() * VEG.length) | 0], r: 30, rot: 0, vr: (Math.random() - .5) * 5, bad });
    }
  };
  const segHit = (a, b, p, r) => {
    const vx = b.x - a.x, vy = b.y - a.y, L = vx * vx + vy * vy || 1;
    let t = ((p.x - a.x) * vx + (p.y - a.y) * vy) / L; t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (a.x + vx * t), p.y - (a.y + vy * t)) < r;
  };
  let down = false;
  c.onpointerdown = e => { down = true; trail = [{ ...pt(c, e), t: performance.now() }]; c.setPointerCapture(e.pointerId); };
  c.onpointerup = () => { down = false; };
  c.onpointermove = e => {
    if (!down || api.over) return;
    const p = { ...pt(c, e), t: performance.now() }, prev = trail[trail.length - 1];
    trail.push(p);
    if (!prev) return;
    for (const it of items) {
      if (it.cut || !segHit(prev, p, it, it.r)) continue;
      it.cut = true;
      if (it.bad) { api.setScore(-3); sfx('fail'); flash = 1; }
      else {
        api.setScore(1); sfx('chop');
        halves.push({ x: it.x - 8, y: it.y, vx: it.vx - 120, vy: it.vy * .3, e: it.e, rot: 0, vr: -6, clip: 0 }, { x: it.x + 8, y: it.y, vx: it.vx + 120, vy: it.vy * .3, e: it.e, rot: 0, vr: 6, clip: 1 });
      }
    }
  };
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; el += dt;
    spawnT -= dt; if (spawnT <= 0 && !api.over) { spawn(); spawnT = Math.max(.45, .95 - el * .02); }
    g.clearRect(0, 0, W, H);
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#f6e3c8'); bg.addColorStop(1, '#d9b48a');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(120,80,40,.12)'; for (let y = 0; y < H; y += 26) g.fillRect(0, y, W, 2);
    g.font = '58px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const it of items) { it.vy += grav * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt; }
    items = items.filter(it => !it.cut && it.y < H + 80);
    for (const it of items) { g.save(); g.translate(it.x, it.y); g.rotate(it.rot); g.fillText(it.e, 0, 0); g.restore(); }
    for (const h of halves) {
      h.vy += grav * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt;
      g.save(); g.translate(h.x, h.y); g.rotate(h.rot); g.beginPath(); g.rect(h.clip ? 0 : -40, -40, 40, 80); g.clip(); g.fillText(h.e, 0, 0); g.restore();
    }
    halves = halves.filter(h => h.y < H + 80);
    trail = trail.filter(p => now - p.t < 120);
    if (trail.length > 1) {
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
      trail.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke();
    }
    if (flash > 0) { g.fillStyle = `rgba(226,87,76,${flash * .4})`; g.fillRect(0, 0, W, H); flash -= dt * 2; }
    if (!api.over) loop(frame);
  };
  loop(frame);
}

/* 🧽 غسيل المواعين */
function scrub(api, loop) {
  const { c, g, W, H } = canvasIn(api.area);
  const dirt = document.createElement('canvas'); dirt.width = W; dirt.height = H;
  const d = dirt.getContext('2d');
  const R = Math.min(W, H) * .36, cx = W / 2, cy = H / 2;
  let base = 1, down = false, lastP = null, checkT = 0, last = performance.now(), bubbles = [];
  const newPlate = () => {
    d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * R * .85;
      d.fillStyle = ['rgba(150,90,40,.85)', 'rgba(190,60,30,.8)', 'rgba(110,120,40,.8)'][i % 3];
      d.beginPath(); d.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 14 + Math.random() * 26, 10 + Math.random() * 20, Math.random() * 3, 0, 7); d.fill();
    }
    d.font = '40px serif'; d.textAlign = 'center'; d.fillText('🍝', cx - R * .3, cy + 10); d.fillText('🍛', cx + R * .3, cy - 20);
    base = coverage() || 1;
  };
  const coverage = () => {
    const img = d.getImageData(cx - R, cy - R, R * 2, R * 2).data; let n = 0;
    for (let i = 3; i < img.length; i += 4 * 37) if (img[i] > 40) n++;
    return n;
  };
  const rub = (a, b) => {
    d.globalCompositeOperation = 'destination-out'; d.lineWidth = 48; d.lineCap = 'round';
    d.beginPath(); d.moveTo(a.x, a.y); d.lineTo(b.x, b.y); d.stroke();
    if (Math.random() < .3) sfx('scrub');
    if (Math.random() < .5) bubbles.push({ x: b.x + (Math.random() - .5) * 30, y: b.y, t: 0 });
  };
  c.onpointerdown = e => { down = true; lastP = pt(c, e); c.setPointerCapture(e.pointerId); };
  c.onpointerup = () => { down = false; };
  c.onpointermove = e => { if (!down || api.over) return; const p = pt(c, e); rub(lastP, p); lastP = p; };
  newPlate();
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    g.fillStyle = '#bfe2ea'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 0; x < W; x += 40) for (let y = 0; y < H; y += 40) g.fillRect(x + 1, y + 1, 38, 38);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    g.strokeStyle = '#d7e3e8'; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, R * .78, 0, 7); g.stroke();
    g.strokeStyle = '#7fb3c4'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R - 4, 0, 7); g.stroke();
    g.drawImage(dirt, 0, 0);
    g.font = '22px serif'; g.textAlign = 'center';
    bubbles.forEach(b => { b.t += dt; b.y -= 30 * dt; g.globalAlpha = Math.max(0, 1 - b.t); g.fillText('🫧', b.x, b.y); });
    g.globalAlpha = 1; bubbles = bubbles.filter(b => b.t < 1);
    checkT -= dt;
    if (checkT <= 0 && !api.over) {
      checkT = .3;
      if (coverage() / base < .07) { api.setScore(1); sfx('success'); newPlate(); }
    }
    if (!api.over) loop(frame);
  };
  loop(frame);
}

/* 💧 سقي الورد */
function water(api, loop) {
  const area = api.area; area.classList.add('mg-grid');
  const OK = ['🌷', '🌻', '🌹', '🌼', '🌺', '🌸', '🌷', '🌻', '🌹'];
  const cells = OK.map((e, i) => {
    const b = document.createElement('button'); b.className = 'flower'; b.textContent = e; area.appendChild(b);
    const f = { b, ok: e, st: 'ok', t: 0 };
    b.onpointerdown = () => {
      if (api.over) return;
      if (f.st === 'dry') { f.st = 'ok'; b.textContent = f.ok; b.classList.remove('dry'); b.classList.add('wet'); setTimeout(() => b.classList.remove('wet'), 300); api.setScore(1); sfx('water'); }
    };
    return f;
  });
  let last = performance.now(), el = 0, nextDry = .6;
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; el += dt; nextDry -= dt;
    if (nextDry <= 0) {
      const ok = cells.filter(f => f.st === 'ok');
      if (ok.length) { const f = ok[(Math.random() * ok.length) | 0]; f.st = 'dry'; f.t = 0; f.b.textContent = '🥀'; f.b.classList.add('dry'); }
      nextDry = Math.max(.45, 1.1 - el * .025);
    }
    cells.forEach(f => {
      if (f.st === 'dry' && (f.t += dt) > 3) { f.st = 'dead'; f.t = 0; f.b.textContent = '🍂'; f.b.classList.remove('dry'); api.setScore(-1); sfx('fail'); }
      else if (f.st === 'dead' && (f.t += dt) > 1.5) { f.st = 'ok'; f.b.textContent = f.ok; }
    });
    if (!api.over) loop(frame);
  };
  loop(frame);
}

/* 🧺 ترتيب الغسيل (ذاكرة) */
function socks(api) {
  const area = api.area; area.classList.add('mg-cards');
  const ITEMS = ['👕', '👖', '🧦', '🧢', '👗', '🩳'];
  const deck = [...ITEMS, ...ITEMS].sort(() => Math.random() - .5);
  let open = [], matched = 0, lock = false;
  api.result = 0;
  deck.forEach(e => {
    const b = document.createElement('button'); b.className = 'card2'; b.dataset.e = e; b.textContent = '❔'; area.appendChild(b);
    b.onclick = () => {
      if (lock || api.over || b.classList.contains('open')) return;
      b.classList.add('open'); b.textContent = e; sfx('flip'); open.push(b);
      if (open.length === 2) {
        lock = true;
        const [a, c] = open;
        if (a.dataset.e === c.dataset.e) {
          matched++; api.setScore(1); sfx('success'); open = []; lock = false;
          a.classList.add('done'); c.classList.add('done');
          if (matched === ITEMS.length) {
            const left = +document.querySelector('.mg-time').textContent;
            api.result = left > 25 ? 3 : left > 12 ? 2 : 1;
            setTimeout(api.end, 400);
          }
        } else setTimeout(() => { a.classList.remove('open'); c.classList.remove('open'); a.textContent = c.textContent = '❔'; open = []; lock = false; }, 700);
      }
    };
  });
}

/* 🙈 بيكابو */
function peek(api) {
  const area = api.area; area.classList.add('mg-peek');
  const b = document.createElement('button'); b.className = 'peek'; b.textContent = '🙈'; area.appendChild(b);
  let showing = false, timer = 0, done = false;
  const cycle = () => {
    if (api.over) return;
    showing = !showing; done = false;
    b.textContent = showing ? '👶' : '🙈';
    timer = setTimeout(cycle, showing ? 600 + Math.random() * 400 : 500 + Math.random() * 1000);
  };
  b.onpointerdown = () => {
    if (api.over) return;
    if (showing && !done) { done = true; api.setScore(1); sfx('giggle'); b.textContent = '😆'; }
    else if (!showing) { sfx('click'); }
  };
  timer = setTimeout(cycle, 700);
  return () => clearTimeout(timer);
}

/* 💤 هدهدة */
function rock(api, loop) {
  const area = api.area; area.classList.add('mg-rock');
  area.innerHTML = '<div class="rk-baby">👶</div><div class="rk-bar"><i class="rk-zone"></i><b class="rk-dot"></b></div><button class="btn primary rk-btn">هدهد 🤲</button>';
  const zone = area.querySelector('.rk-zone'), dot = area.querySelector('.rk-dot'), baby = area.querySelector('.rk-baby');
  let x = 0, dir = 1, w = 30, last = performance.now(), sp = 70;
  const setZone = () => { zone.style.width = w + '%'; zone.style.left = (50 - w / 2) + '%'; };
  setZone();
  area.querySelector('.rk-btn').onpointerdown = () => {
    if (api.over) return;
    if (Math.abs(x - 50) <= w / 2) { api.setScore(1); sfx('babyCoo', { vol: .7 }); w = Math.max(12, w - 2); sp += 6; setZone(); baby.textContent = api.score > 8 ? '😴' : '😊'; }
    else { api.setScore(-1); sfx('cry'); baby.textContent = '😭'; }
  };
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    x += dir * sp * dt; if (x > 100) { x = 100; dir = -1; } if (x < 0) { x = 0; dir = 1; }
    dot.style.left = x + '%';
    baby.style.transform = `rotate(${(x - 50) * .3}deg)`;
    if (!api.over) loop(frame);
  };
  loop(frame);
}

/* 🚗 سواقة */
function drive(api, loop) {
  const { c, g, W, H } = canvasIn(api.area);
  const L = 3, lw = W / L;
  let lane = 1, cx = lw * 1.5, items = [], last = performance.now(), spawnT = .3, el = 0, flash = 0, off = 0;
  const OBS = ['🚙', '🚌', '🛺', '🚕', '🚚'];
  c.onpointerdown = e => { const x = e.clientX - c.getBoundingClientRect().left; lane = Math.max(0, Math.min(L - 1, lane + (x < W / 2 ? -1 : 1))); sfx('click'); };
  const kd = e => { if (e.key === 'ArrowLeft') lane = Math.max(0, lane - 1); if (e.key === 'ArrowRight') lane = Math.min(L - 1, lane + 1); };
  addEventListener('keydown', kd);
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; el += dt;
    const sp = H * (.55 + el * .03);
    spawnT -= dt;
    if (spawnT <= 0) { const coin = Math.random() < .4; items.push({ lane: (Math.random() * L) | 0, y: -40, e: coin ? '💵' : OBS[(Math.random() * OBS.length) | 0], coin }); spawnT = Math.max(.35, .8 - el * .02); }
    cx += (lw * (lane + .5) - cx) * Math.min(1, dt * 14);
    off = (off + sp * dt) % 60;
    g.fillStyle = '#5b8f3a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#4a4c50'; g.fillRect(8, 0, W - 16, H);
    g.fillStyle = '#f2f2f2'; for (let i = 1; i < L; i++) for (let y = -60 + off; y < H; y += 60) g.fillRect(i * lw - 3, y, 6, 30);
    g.font = '44px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const py = H - 70;
    for (const it of items) {
      it.y += sp * dt * (it.coin ? 1 : .8);
      const x = lw * (it.lane + .5);
      if (!it.hit && Math.abs(it.y - py) < 40 && Math.abs(x - cx) < lw * .4) {
        it.hit = true;
        if (it.coin) { api.setScore(1); sfx('coin'); } else { api.setScore(-2); sfx('fail'); flash = 1; }
      }
      if (!it.hit) { g.save(); g.translate(x, it.y); if (!it.coin) g.rotate(Math.PI); g.fillText(it.e, 0, 0); g.restore(); }
    }
    items = items.filter(it => it.y < H + 50 && !it.hit);
    g.save(); g.translate(cx, py); g.rotate(-Math.PI / 2); g.font = '52px serif'; g.fillText('🚗', 0, 0); g.restore();
    if (flash > 0) { g.fillStyle = `rgba(226,87,76,${flash * .4})`; g.fillRect(0, 0, W, H); flash -= dt * 2; }
    if (!api.over) loop(frame);
  };
  loop(frame);
  return () => removeEventListener('keydown', kd);
}

/* 🎯 نيشان */
function shoot(api, loop) {
  const { c, g, W, H } = canvasIn(api.area);
  let ducks = [], last = performance.now(), sp = .6, pops = [];
  const rows = [H * .25, H * .45, H * .65];
  c.onpointerdown = e => {
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let hit = false;
    for (const d of ducks) if (!d.dead && Math.hypot(d.x - x, d.y - y) < 34) { d.dead = true; hit = true; api.setScore(d.gold ? 3 : 1); sfx(d.gold ? 'coin' : 'pop'); pops.push({ x: d.x, y: d.y, t: 0 }); break; }
    if (!hit) sfx('click');
  };
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    sp -= dt; if (sp <= 0) { const r = (Math.random() * 3) | 0, dir = r % 2 ? -1 : 1; ducks.push({ x: dir > 0 ? -30 : W + 30, y: rows[r], v: dir * (110 + Math.random() * 90), gold: Math.random() < .12 }); sp = .45 + Math.random() * .4; }
    g.fillStyle = '#2b1f4a'; g.fillRect(0, 0, W, H);
    ['#e2574c', '#f2c14e', '#3b7be0'].forEach((col, i) => { g.fillStyle = col; g.fillRect(0, rows[i] + 26, W, 10); });
    for (let i = 0; i < W; i += 30) { g.fillStyle = i % 60 ? '#e2574c' : '#fff'; g.fillRect(i, 0, 30, 26); }
    g.font = '46px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const d of ducks) { d.x += d.v * dt; if (!d.dead) { g.save(); g.translate(d.x, d.y); if (d.v < 0) g.scale(-1, 1); g.fillText(d.gold ? '🐥' : '🦆', 0, 0); g.restore(); } }
    ducks = ducks.filter(d => d.x > -60 && d.x < W + 60 && !d.dead);
    pops.forEach(p => { p.t += dt; g.globalAlpha = Math.max(0, 1 - p.t * 2); g.fillText('💥', p.x, p.y - p.t * 40); });
    g.globalAlpha = 1; pops = pops.filter(p => p.t < .5);
    if (!api.over) loop(frame);
  };
  loop(frame);
}

/* 🏰 قلعة رمل */
function castle(api, loop) {
  const area = api.area; area.classList.add('mg-rock'); area.style.background = 'linear-gradient(#8fd3f4,#f6e0a8)';
  area.innerHTML = '<div class="rk-baby" style="font-size:90px">🏖️</div><div class="rk-bar"><i class="rk-zone"></i><b class="rk-dot"></b></div><button class="btn primary rk-btn">حط دور 🪣</button>';
  const zone = area.querySelector('.rk-zone'), dot = area.querySelector('.rk-dot'), top = area.querySelector('.rk-baby');
  let x = 0, dir = 1, w = 28, last = performance.now(), sp = 80;
  const setZone = () => { zone.style.width = w + '%'; zone.style.left = (50 - w / 2) + '%'; };
  setZone();
  area.querySelector('.rk-btn').onpointerdown = () => {
    if (api.over) return;
    if (Math.abs(x - 50) <= w / 2) { api.setScore(1); sfx('success'); w = Math.max(10, w - 2.5); sp += 10; setZone(); top.textContent = api.score >= 6 ? '🏰' : api.score >= 3 ? '🛖' : '⛱️'; }
    else { api.setScore(-1); sfx('fail'); }
  };
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    x += dir * sp * dt; if (x > 100) { x = 100; dir = -1; } if (x < 0) { x = 0; dir = 1; }
    dot.style.left = x + '%';
    if (!api.over) loop(frame);
  };
  loop(frame);
}

/* 🧯 إطفاء */
function fire(api, loop) {
  const { c, g, W, H } = canvasIn(api.area);
  let flames = [], last = performance.now(), sp = 0, puffs = [];
  for (let i = 0; i < 4; i++) flames.push({ x: W * (.2 + Math.random() * .6), y: H * (.3 + Math.random() * .55), s: .6 });
  c.onpointerdown = e => {
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    sfx('spray'); puffs.push({ x, y, t: 0 });
    for (const f of flames) if (!f.dead && Math.hypot(f.x - x, f.y - y) < 30 + f.s * 26) { f.s -= .5; if (f.s <= .2) { f.dead = true; api.setScore(1); sfx('pop'); } break; }
  };
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    sp -= dt; if (sp <= 0) { flames.push({ x: W * (.1 + Math.random() * .8), y: H * (.2 + Math.random() * .7), s: .5 }); sp = .35; }
    flames.forEach(f => { if (!f.dead) f.s = Math.min(1.8, f.s + dt * .25); });
    flames = flames.filter(f => !f.dead);
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a2a2a'); gr.addColorStop(1, '#6b4a3a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const heat = Math.min(1, flames.length / 14); g.fillStyle = `rgba(255,90,20,${heat * .35})`; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    flames.forEach(f => { g.font = `${40 + f.s * 34}px serif`; g.fillText('🔥', f.x, f.y + Math.sin(now / 90 + f.x) * 3); });
    puffs.forEach(p => { p.t += dt; g.globalAlpha = Math.max(0, 1 - p.t * 2.5); g.font = '44px serif'; g.fillText('💨', p.x, p.y - p.t * 30); });
    g.globalAlpha = 1; puffs = puffs.filter(p => p.t < .4);
    if (!api.over) loop(frame);
  };
  loop(frame);
}
