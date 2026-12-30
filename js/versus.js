// ألعاب ضد بعض: XO، مين أسرع، حجرة ورقة مقص (أونلاين أو ضد الكمبيوتر)
import { sfx } from './audio.js?v=249';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TYPES = {
  xo: { name: 'XO', icon: '❌⭕' },
  fast: { name: 'مين أسرع؟', icon: '⚡' },
  rps: { name: 'حجرة ورقة مقص', icon: '✊✋✌️' },
};
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
function xoWin(b) {
  for (const [a, c, d] of LINES) if (b[a] !== '.' && b[a] === b[c] && b[a] === b[d]) return b[a];
  return b.includes('.') ? null : 'draw';
}
function xoBot(b, me, them) {
  const free = [...b].map((v, i) => v === '.' ? i : -1).filter(i => i >= 0);
  const tryWin = s => free.find(i => { const n = b.slice(0, i) + s + b.slice(i + 1); return xoWin(n) === s; });
  let m = tryWin(me); if (m !== undefined) return m;
  m = tryWin(them); if (m !== undefined && Math.random() < .85) return m;
  if (b[4] === '.' && Math.random() < .7) return 4;
  return free[(Math.random() * free.length) | 0];
}
const RPS = { r: '✊', p: '✋', s: '✌️' };
const beats = (a, b) => (a === 'r' && b === 's') || (a === 'p' && b === 'r') || (a === 's' && b === 'p');

export function initVersus(ctx) {
  const { net } = ctx;
  let g = null, bot = false, root = null, seenInvite = null, lastDone = null, timer = null, waitingMine = false;

  const uid = () => net.uid;
  const nameOf = id => id === 'bot' ? 'الكمبيوتر 🤖' : id === uid() ? 'إنت' : (g && (id === g.a ? g.an : g.bn)) || 'حبيبك';
  const other = () => g.a === uid() ? g.b : g.a;

  function overlay(html) {
    if (!root) { root = document.createElement('div'); root.className = 'vs'; document.body.appendChild(root); }
    root.innerHTML = `<div class="vs-card">${html}</div>`;
    return root;
  }
  function close() { clearInterval(timer); timer = null; root && root.remove(); root = null; }

  function write(patch) {
    if (bot) { applyPatch(g, patch); render(); botThink(); }
    else net.update('game', patch);
  }
  function applyPatch(o, patch) {
    for (const [k, v] of Object.entries(patch)) {
      const parts = k.split('/'); let t = o;
      while (parts.length > 1) { const p = parts.shift(); t[p] = t[p] || {}; t = t[p]; }
      t[parts[0]] = v;
    }
  }
  async function claim(path, val) { // أول واحد يكسب
    if (bot) { if (g[path] == null) { g[path] = val; return true; } return false; }
    const r = await net.tx('game/' + path, cur => cur == null ? val : undefined);
    return r.committed;
  }

  function freshState(type) {
    if (type === 'xo') return { board: '.........', turn: g ? g.a : null, winner: null };
    if (type === 'fast') return { goAt: net.now() + 2000 + Math.random() * 3000, winner: null, early: null, rt: null };
    return { picks: null, winner: null };
  }

  function openMenu() {
    const p = ctx.partner(), hand = ctx.duel && ctx.duel() && ctx.duel().can();
    overlay(`<h3>🎮 ألعاب</h3><p class="vs-sub">${p ? `هتلعب مع <b>${esc(p.name)}</b> ❤️` : 'حبيبك مش أونلاين، هتلعب مع الكمبيوتر 🤖'}</p>
      <div class="vs-list">${(ctx.extras || []).map((t, i) => `<button data-xt="${i}" class="hot"><span>${t.icon}</span>${t.name}</button>`).join('')}${Object.entries(TYPES).map(([k, t]) => `<button data-t="${k}"><span>${k === 'fast' && hand ? '🖐️' : t.icon}</span>${k === 'fast' && hand ? 'ضربة الكف' : t.name}</button>`).join('')}</div>
      <button class="btn" data-x>رجوع</button>`);
    root.querySelector('[data-x]').onclick = close;
    root.querySelectorAll('[data-t]').forEach(b => b.onclick = () => start(b.dataset.t));
    root.querySelectorAll('[data-xt]').forEach(b => b.onclick = () => { close(); sfx('pop'); ctx.extras[+b.dataset.xt].fn(); });
  }

  function start(type) {
    if (ctx.duel && ctx.duel() && ctx.duel().can()) { close(); return ctx.duel().start(type); }   // مع بعض في البيت: بإيديكم (duel.js، نسخة 222)
    sfx('pop');
    const p = ctx.partner();
    if (!p) {
      bot = true;
      g = { id: Math.random().toString(36).slice(2), type, a: uid(), an: ctx.myName(), b: 'bot', bn: 'الكمبيوتر 🤖', status: 'play' };
      Object.assign(g, freshState(type)); g.turn = g.a;
      render(); botThink(); return;
    }
    bot = false; waitingMine = true;
    net.set('game', { id: Math.random().toString(36).slice(2), type, a: uid(), an: ctx.myName(), b: p.uid, bn: p.name, status: 'invite', t: net.now() });
  }

  function onRemote(v) {
    if (v && v.m) { if (!bot) { g = null; close(); } return; }
    if (bot) return;
    const prev = g; g = v;
    if (!g) {
      if (root && prev && prev.status !== 'done' && (prev.a === uid() || prev.b === uid())) ctx.toast(prev.status === 'invite' && prev.a === uid() ? 'حبيبك مش فاضي دلوقتي 😅' : 'اللعبة اتقفلت');
      if (prev && (prev.a === uid() || prev.b === uid())) close();
      waitingMine = false; return;
    }
    if (g.a !== uid() && g.b !== uid()) return;
    render();
  }

  function render() {
    if (!g) return;
    if (g.status === 'invite') {
      if (g.b === uid()) {
        if (seenInvite === g.id && root) return;
        seenInvite = g.id; sfx('ding');
        overlay(`<h3>${TYPES[g.type].icon}</h3><p class="vs-sub"><b>${esc(g.an)}</b> عاوز يلاعبك <b>${TYPES[g.type].name}</b></p>
          <button class="btn primary" data-ok>يلا بينا 🔥</button><button class="btn" data-no>مش دلوقتي</button>`);
        root.querySelector('[data-ok]').onclick = () => { const s = freshState(g.type); s.turn = g.a; net.update('game', { ...s, status: 'play' }); };
        root.querySelector('[data-no]').onclick = () => { net.set('game', null); close(); };
      } else {
        overlay(`<h3>${TYPES[g.type].icon}</h3><p class="vs-sub">مستني <b>${esc(g.bn)}</b> يوافق…</p><div class="spin dark"></div><button class="btn" data-no>إلغاء</button>`);
        root.querySelector('[data-no]').onclick = () => { net.set('game', null); close(); };
      }
      return;
    }
    const head = `<div class="vs-head"><span>${esc(nameOf(g.a))}</span><b>${TYPES[g.type].name}</b><span>${esc(nameOf(g.b))}</span></div>`;
    const done = g.status === 'done';
    const resultKey = g.id + ':' + (g.round || 0);
    let resultHtml = '';
    if (done) {
      const w = g.winner;
      const msg = w === 'draw' ? 'تعادل 🤝' : w === uid() ? 'إنت كسبت! 🏆' : `${esc(nameOf(w))} كسب 😅`;
      resultHtml = `<div class="vs-res">${msg}${g.type === 'fast' && g.rt != null && !g.early ? `<small>في ${Math.round(g.rt)} ملي ثانية</small>` : ''}${g.early ? `<small>${g.early === uid() ? 'إنت اتسرّعت 😂' : 'هو اتسرّع 😂'}</small>` : ''}</div>
        <button class="btn primary" data-again>تاني 🔁</button><button class="btn" data-x>خروج</button>`;
      if (lastDone !== resultKey) { lastDone = resultKey; sfx(w === uid() ? 'win' : w === 'draw' ? 'pop' : 'fail'); }
    }
    if (g.type === 'xo') {
      const sym = { [g.a]: 'X', [g.b]: 'O' };
      const myTurn = g.turn === uid() && !done;
      overlay(head + `<p class="vs-sub">${done ? '' : myTurn ? 'دورك ✨ (إنت ' + sym[uid()] + ')' : 'دور ' + esc(nameOf(g.turn)) + '…'}</p>
        <div class="xo">${[...g.board].map((c, i) => `<button data-i="${i}" class="${c === 'X' ? 'cx' : c === 'O' ? 'co' : ''}">${c === '.' ? '' : c === 'X' ? '❌' : '⭕'}</button>`).join('')}</div>` + (done ? resultHtml : '<button class="btn" data-x>خروج</button>'));
      root.querySelectorAll('.xo button').forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (done || g.turn !== uid() || g.board[i] !== '.') return;
        sfx('click');
        const nb = g.board.slice(0, i) + sym[uid()] + g.board.slice(i + 1), w = xoWin(nb);
        const patch = { board: nb, turn: other() };
        if (w) { patch.status = 'done'; patch.winner = w === 'draw' ? 'draw' : uid(); }
        write(patch);
        if (w) ctx.onResult(g.type, patch.winner, bot);
      });
    }
    if (g.type === 'fast') {
      overlay(head + (done ? `<div class="fast done">⚡</div>` + resultHtml : `<button class="fast" data-tap>استنى… 🔴</button><button class="btn" data-x>خروج</button>`));
      clearInterval(timer);
      if (!done) {
        const el = root.querySelector('[data-tap]');
        const upd = () => { const go = net.now() >= g.goAt; el.classList.toggle('go', go); el.textContent = go ? 'دوس دلوقتي! 🟢' : 'استنى… 🔴'; };
        upd(); timer = setInterval(upd, 30);
        el.onpointerdown = async () => {
          if (g.status !== 'play') return;
          const now = net.now(), early = now < g.goAt;
          const won = await claim('winner', early ? other() : uid());
          if (won) { write({ status: 'done', early: early ? uid() : null, rt: early ? null : now - g.goAt }); ctx.onResult('fast', early ? other() : uid(), bot); }
        };
      }
    }
    if (g.type === 'rps') {
      const picks = g.picks || {}, mine = picks[uid()], theirs = picks[other()];
      overlay(head + (done
        ? `<div class="rps-show"><span>${RPS[picks[g.a]] || ''}</span><i>ضد</i><span>${RPS[picks[g.b]] || ''}</span></div>` + resultHtml
        : mine ? `<div class="rps-show"><span>${RPS[mine]}</span><i>…</i><span>${theirs ? '✅' : '❔'}</span></div><p class="vs-sub">مستني ${esc(nameOf(other()))} يختار…</p><button class="btn" data-x>خروج</button>`
          : `<p class="vs-sub">اختار بسرعة!</p><div class="rps">${Object.entries(RPS).map(([k, e]) => `<button data-p="${k}">${e}</button>`).join('')}</div><button class="btn" data-x>خروج</button>`));
      root.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { sfx('click'); write({ ['picks/' + uid()]: b.dataset.p }); });
      if (!done && picks[g.a] && picks[g.b] && (bot || uid() === g.a)) {
        const A = picks[g.a], B = picks[g.b];
        const w = A === B ? 'draw' : beats(A, B) ? g.a : g.b;
        write({ status: 'done', winner: w }); ctx.onResult('rps', w, bot);
        return;
      }
    }
    root.querySelector('[data-x]')?.addEventListener('click', () => { if (bot) { g = null; close(); } else { net.set('game', null); close(); } });
    root.querySelector('[data-again]')?.addEventListener('click', () => {
      const s = freshState(g.type);
      if (g.type === 'xo') s.turn = g.winner === g.a ? g.b : g.a;
      write({ ...s, ...(g.type === 'rps' ? { picks: null } : {}), status: 'play', round: (g.round || 0) + 1 });
    });
  }

  function botThink() {
    if (!bot || !g || g.status !== 'play') return;
    if (g.type === 'xo' && g.turn === 'bot') setTimeout(() => {
      if (!g || g.turn !== 'bot' || g.status !== 'play') return;
      const i = xoBot(g.board, 'O', 'X'), nb = g.board.slice(0, i) + 'O' + g.board.slice(i + 1), w = xoWin(nb);
      const patch = { board: nb, turn: g.a }; if (w) { patch.status = 'done'; patch.winner = w === 'draw' ? 'draw' : 'bot'; }
      applyPatch(g, patch); sfx('click'); render();
      if (w) ctx.onResult('xo', patch.winner, true);
    }, 650);
    if (g.type === 'fast' && g.winner == null) {
      const id = g.goAt;
      setTimeout(async () => {
        if (!g || g.goAt !== id || g.status !== 'play') return;
        if (await claim('winner', 'bot')) { applyPatch(g, { status: 'done', rt: net.now() - g.goAt }); render(); ctx.onResult('fast', 'bot', true); }
      }, Math.max(0, g.goAt - net.now()) + 260 + Math.random() * 260);
    }
    if (g.type === 'rps' && !(g.picks && g.picks.bot)) { g.picks = g.picks || {}; g.picks.bot = 'rps'[(Math.random() * 3) | 0]; }
  }

  net.on('game', onRemote);
  return { open: openMenu };
}
