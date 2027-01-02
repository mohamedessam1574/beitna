// الأونلاين: Firebase Realtime Database + وضع تجربة من غير نت
import { firebaseConfig } from './config.js?v=265';

const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const online = !!firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('PASTE');

export function newCode() {
  let s = ''; const a = crypto.getRandomValues(new Uint32Array(6));
  for (const v of a) s += ALPHA[v % ALPHA.length];
  return s;
}

// الحاجات المشتركة (التلفزيون، النور، الغسيل...): لما حاجة واحدة تتغير بننده اللي اتغير بس، مش كل الحاجات تاني (أخف)
function sharedChanges(f) {
  const last = new Map();
  return v => {
    v = v || {};
    for (const k of last.keys()) if (!(k in v)) last.delete(k);
    for (const [k, x] of Object.entries(v)) { const j = JSON.stringify(x); if (last.get(k) === j) continue; last.set(k, j); f(k, x); }
  };
}

// note(n): كل محاولة فشلت بنقول للشاشة، والمحاولات مبتقفش لحد ما السيرفر يرد (نسخة 179)
export async function createNet(note) {
  return online ? new FireNet().init(note) : new LocalNet();
}

/* ---------- وضع تجربة (محفوظ على الجهاز) ---------- */
export class LocalNet {
  constructor() {
    this.uid = 'me'; this.offline = true; this.subs = [];
    try { this.db = JSON.parse(localStorage.getItem('beitna_local') || '{}'); } catch { this.db = {}; }
  }
  async create(profile, kind) { this.code = 'TAJRBA'; if (kind || this._get('meta')) this._put('meta', kind ? { kind } : null); return this.code; }
  async join(code) { if (!new URLSearchParams(location.search).has('local')) return false; this.code = code; return true; }   // بيت حقيقي مستحيل يتفتح من التجربة
  start() { }
  now() { return Date.now(); }
  _get(path) { return path.split('/').filter(Boolean).reduce((o, k) => (o == null ? undefined : o[k]), this.db); }
  _put(path, v) {
    const ks = path.split('/').filter(Boolean); let o = this.db;
    while (ks.length > 1) { const k = ks.shift(); if (typeof o[k] !== 'object' || o[k] === null) o[k] = {}; o = o[k]; }
    if (v === null || v === undefined) delete o[ks[0]]; else o[ks[0]] = JSON.parse(JSON.stringify(v));
  }
  _emit() {
    try { const { players, chat, game, voice, ...keep } = this.db; localStorage.setItem('beitna_local', JSON.stringify(keep)); } catch { }
    setTimeout(() => this.subs.forEach(s => { const v = this._get(s.path); const j = JSON.stringify(v ?? null); if (j !== s.last) { s.last = j; s.cb(v ?? null); } }), 0);
  }
  on(path, cb) { const s = { path, cb, last: undefined }; this.subs.push(s); this._emit(); return () => { this.subs = this.subs.filter(x => x !== s); }; }
  set(path, v) { this._put(path, v); this._emit(); return Promise.resolve(); }
  update(path, obj) { for (const [k, v] of Object.entries(obj)) this._put(path + '/' + k, v); this._emit(); return Promise.resolve(); }
  async tx(path, fn) { const cur = this._get(path) ?? null; const nv = fn(cur); if (nv === undefined) return { committed: false, value: cur }; this._put(path, nv); this._emit(); return { committed: true, value: nv }; }
  me(state) { }
  onPlayers(f) { }
  chat(text, name, extra) { const m = { uid: this.uid, name, text, t: Date.now(), ...(extra || {}) }; setTimeout(() => this.chatSubs?.forEach(f => f(m)), 30); }
  onChat(f) { (this.chatSubs ||= []).push(f); }
  event(to, ev) { }
  onEvent(f) { }
  onLink(f) { }
  onState(f) { }
  no() { return false; }
  bye(path) { }
  setShared(k, v) { this.set('shared/' + k, v); }
  onShared(f) { this.on('shared', sharedChanges(f)); }
}

/* ---------- Firebase ---------- */
const nap = ms => new Promise(r => setTimeout(r, ms));
// التأكد من الهوية (نسخة 179): مكتبة Firebase بتسأل السيرفر عن حسابك كل ما تفتح، ولو النت واقف بتستنى لحد 60 ثانية من غير ما تعيد.
// فبنقطع السؤال بدري: لو الحساب محفوظ على الموبايل بتكمّل بيه على طول، ولو أول مرة بنعيد من الأول
let authWait = 0;
function shortAuth() {
  if (window.__authFetch) return; window.__authFetch = true;
  const f0 = window.fetch.bind(window);
  window.fetch = (u, o) => {
    const s = String(u && u.url || u); if (!/(identitytoolkit|securetoken)\.googleapis\.com/.test(s)) return f0(u, o);
    const ms = /accounts:lookup/.test(s) ? 4500 : Math.min(45000, 10000 * 1.5 ** authWait), ac = new AbortController(), t = setTimeout(() => { authWait++; ac.abort(); }, ms);
    return f0(u, { ...(o || {}), signal: ac.signal }).then(async r => { const b = await r.blob(); authWait = 0; return new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers }); }).finally(() => clearTimeout(t));
  };
}
// نفس القيمة بغض النظر عن ترتيبها (Firebase بيشيل الفاضي ويرتّب)
const canon = v => {
  if (v === undefined || v === null) return 'null'; if (typeof v !== 'object') return JSON.stringify(v);
  const k = Object.keys(v).sort().map(k => [k, canon(v[k])]).filter(x => x[1] !== 'null'); return k.length ? '{' + k.map(([a, b]) => a + ':' + b).join() + '}' : 'null';
};
// دفع ولا مكسب؟ الدفع بيرفض لما الفلوس صفر وبيقبل لما تكفي
const isPay = fn => { try { return fn({ coins: 0, xp: 0, love: 0 }) === undefined && fn({ coins: 1e9, xp: 0, love: 0 }) !== undefined; } catch { return false; } };
const KEEP_EV = /^(propose|gift|dl$|lf$)/;   // حاجات لازم توصل حتى لو النت اتأخر. الباقي (حضن، سلام…) لحظي ومينفعش يوصل بعد دقايق

// بنقيس كل رسالة من البيت خدت قد إيه على الموبايل (نسخة 183): لو وقّفت اللعبة تبان في شاشة السرعة
const timed = D => {
  const w = (r, f) => { if (typeof f !== 'function') return f; const k = String(r && (r.key || r.ref && r.ref.key) || '?').slice(0, 14); return (...a) => { const t = performance.now(); try { return f(...a); } finally { const ms = performance.now() - t; if (ms > 5 && window.__netMs) window.__netMs(k, ms); } }; };
  return new Proxy(D, { get: (o, n) => n === 'onValue' || n === 'onChildAdded' ? (r, f, ...x) => o[n](r, w(r, f), ...x) : o[n] });
};
class FireNet {
  async init(note) {
    shortAuth();
    const { app: { initializeApp }, auth, db } = await import('./fb.js?v=265');
    this.D = timed(db);
    const app = initializeApp(firebaseConfig);
    // ?fresh = هوية جديدة مؤقتة (للتجربة من نفس الجهاز كلاعب تاني)
    this.auth = location.search.includes('fresh') ? auth.initializeAuth(app, { persistence: auth.inMemoryPersistence }) : auth.getAuth(app);
    this.db = db.getDatabase(app);
    this.offset = 0;
    db.onValue(db.ref(this.db, '.info/serverTimeOffset'), s => (this.offset = s.val() || 0));
    this.watch(); window.__netKick = () => this.kick();   // قبل ما الدخول يكمل: زرار «جرّب تاني»
    for (let n = 0; ; n++) {
      try { this.uid = (await auth.signInAnonymously(this.auth)).user.uid; break; }
      catch (e) { console.warn('auth', e && (e.code || e.message)); note && note(n + 1, e); this.wake = null; await Promise.race([nap(Math.min(8000, 700 * 1.7 ** n)), new Promise(r => (this.wake = r))]); }
    }
    return this;
  }
  /* ---- حالة النت (نسخة 179) ----
     linked: السيرفر واصل. stall: الموبايل فاكر نفسه واصل بس السيرفر مبيردّش (نت واقف). down = واحدة منهم */
  get down() { return !this.linked || !!this.stall; }
  watch() {
    const D = this.D, W = this.W = { lis: [], pt: 0, ack: 0, kick: performance.now(), gap: 20000, lim: 20000, last: performance.now() };
    this.linked = false; this.stall = false;
    D.onValue(D.ref(this.db, '.info/connected'), s => {
      this.linked = s.val() === true; W.pt = 0; this.stall = false;
      if (this.linked) { W.ack = performance.now(); W.gap = 20000; } else W.kick = performance.now();
      this.tell();
    });
    setInterval(() => this.look(), 1000);
    addEventListener('online', () => { if (this.down) this.kick(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; W.last = performance.now(); if (!this.linked) { if (performance.now() - W.kick > 3000) this.kick(); } else { W.pt = 0; W.lim = 9000; this.probe(); } });
  }
  tell() { const up = !this.down; if (up) this.flush(); this.W.lis.forEach(f => f(up, this.linked)); }
  onState(f) { this.W.lis.push(f); f(!this.down); }
  look() {
    const W = this.W, t = performance.now(), gap = t - W.last; W.last = t;
    if (gap > 2500) { if (W.pt) W.pt += gap; W.kick += gap; return; }   // اللعبة نفسها كانت واقفة (تحميل مكان، أو التاب ورا)، مش النت
    if (document.hidden) return;
    if (!this.linked) { if (t - W.kick > W.gap) { W.gap = Math.min(90000, W.gap * 1.6); this.kick(); } return; }
    if (!this.meRef) return;
    if (W.pt) {
      if (!this.stall && t - W.pt > 6500) { this.stall = true; this.tell(); }
      if (t - W.pt > W.lim) { W.lim = Math.min(120000, Math.max(20000, W.lim * 2)); this.kick(); }
    } else if (t - W.ack > 8000) this.probe();
  }
  // أي حاجة بنبعتها والسيرفر بيرد عليها بتأكد إن النت شغال
  track(p) {
    const W = this.W, own = !W.pt ? (W.pt = performance.now()) : 0;
    p.then(() => { W.ack = performance.now(); if (own && W.pt) { if (W.ack - W.pt < 5000) W.lim = 20000; W.pt = 0; } if (this.stall) { this.stall = false; this.tell(); } }, () => { if (own) W.pt = 0; });
    return p;
  }
  probe() { if (this.linked && this.meRef && !this.W.pt) this.track(this.D.set(this.r(`players/${this.uid}/on`), true)); }
  // المهلة بتطوّل كل مرة (20، 32، 51… ثانية): النت البطيء جدًا محتاج وقت عشان يوصل، ولو قطعناه كل شوية مش هيوصل أبدًا
  // قفل الوصلة الواقفة وافتح واحدة جديدة على طول. اللي لسه متبعتش بيستنى ويتبعت لوحده
  kick() { if (this.out) return; this.W.kick = performance.now(); this.wake && this.wake(); this.D.goOffline(this.db); this.D.goOnline(this.db); }
  // حاجة محتاجة فلوس والنت قاطع: بنقول السبب الحقيقي بدل «الفلوس مش مكفية»
  no() { if (!this.down) return false; this.onRefuse && this.onRefuse(); return true; }
  flush() {
    if (!this.meRef) return;
    const m = this.mq; this.mq = null; if (m) this.me(m);
    const t = Date.now(), q = this.evq || []; this.evq = null; q.forEach(([to, ev, at]) => { if (KEEP_EV.test(ev.type) || t - at < 8000) this.event(to, ev); });
  }
  now() { return Date.now() + this.offset; }
  r(p) { return this.D.ref(this.db, `houses/${this.code}/${p}`); }

  async create(profile, kind) {   // kind: نوع البيت (kind.js)، وبيت الحبايب مبيكتبش حاجة
    const D = this.D;
    for (let tries = 0; tries < 5; tries++) {
      const code = newCode();
      try {
        await D.update(D.ref(this.db, `houses/${code}`), {
          meta: { created: D.serverTimestamp(), by: this.uid, ...(kind ? { kind } : {}) },
          [`members/${this.uid}`]: { name: profile.name, g: profile.g, at: D.serverTimestamp() },
        });
        this.code = code; return code;
      } catch (e) { if (tries === 4) throw e; }
    }
  }
  // true دخل، false السيرفر قال الكود غلط، null اتلغى عشان دخل بيت تاني. النت المقطوع بيستنى ومبيقولش إن الكود غلط
  async join(code, profile) {
    const D = this.D, k = this.jn = (this.jn || 0) + 1;
    try { await D.set(D.ref(this.db, `houses/${code}/members/${this.aid ||= this.uid}`), { name: profile.name, g: profile.g, at: D.serverTimestamp() }); }
    catch (e) { if (/denied/i.test(String(e && (e.code || e.message)))) return false; throw e; }
    if (k !== this.jn) return null;
    this.code = code; this.uid = this.saved()[code] || this.aid; return true;
  }
  // (التطبيق، نسخة 173) كل متصفح أو تطبيق له هوية لوحده في Firebase. فلما تدخل بيتك من جهاز جديد بتختار شخصيتك القديمة وتكمّل بيها،
  // بدل ما تبقى شخص تالت. aid = هوية الجهاز (اللي ليها إذن الدخول)، و uid = الشخصية اللي بتلعب بيها
  saved() { try { return JSON.parse(localStorage.getItem('beitna_as') || '{}') || {}; } catch { return {}; } }
  playAs(uid) {
    this.uid = uid || this.aid;
    if (location.search.includes('fresh')) return;
    const m = this.saved(); if (uid && uid !== this.aid) m[this.code] = uid; else delete m[this.code];
    try { localStorage.setItem('beitna_as', JSON.stringify(m)); } catch { }
  }
  once(path) { return new Promise((res, rej) => { let un, done; un = this.D.onValue(this.r(path), s => { if (done) return; done = 1; setTimeout(() => un && un()); res(s.val()); }, rej); }); }
  // (نسخة 177) بيوتنا: نظرة على بيت من غير ما تدخله (للي دخلوه قبل كده بس)، والنسخة المتشفرة من القايمة: homes.js
  hr(p) { return this.D.ref(this.db, 'houses/' + p); }
  read(p) { return new Promise((res, rej) => { let un, done; un = this.D.onValue(this.hr(p), s => { if (done) return; done = 1; setTimeout(() => un && un()); res(s.val()); }, rej); }); }
  peek(code, p) { return this.read(code + '/' + p); }
  leave() { this.left = true; return this.D.set(this.r(`players/${this.uid}/on`), false); }
  vaultOpen(id) { return this.D.set(this.hr(`${id}/members/${this.aid ||= this.uid}`), { v: 1 }).then(() => true, () => false); }
  vaultMake(id) { return this.D.update(this.hr(id), { meta: { v: 1 }, [`members/${this.aid ||= this.uid}`]: { v: 1 } }).then(() => true, () => false); }
  vaultGet(id) { return this.read(id + '/box'); }
  vaultPut(id, rev, d) { return this.D.runTransaction(this.hr(id + '/box'), cur => cur && (cur.r || 0) !== rev ? undefined : { r: rev + 1, d }).then(r => r.committed); }
  vaultDrop(id) { return this.D.set(this.hr(id), null); }
  start() {
    const D = this.D;
    const on = this.r(`players/${this.uid}/on`);
    D.onValue(D.ref(this.db, '.info/connected'), s => { if (s.val() === true) { D.onDisconnect(on).set(false); D.set(on, true); } });
    this.meRef = this.r(`players/${this.uid}`);
    // الجهاز ده بيلعب بأنهي شخصية: القواعد بتحتاجها في الموافقة على مسح البيت (wipe.js)
    D.set(this.r(`members/${this.aid ||= this.uid}/u`), this.uid).catch(() => { });
    this.W.ack = performance.now();
    // نبض كل 30 ثانية عشان الحالة تفضل أونلاين صح
    setInterval(() => { if (!document.hidden && !this.down) D.set(on, true); }, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) D.set(on, true); });
    // (نسخة 179) السيرفر لما يحس إن وصلة قديمة ليك ماتت (تاب اتقفل، أو النت قطع ورجع) بيكتب إنك مش أونلاين وإنت موجود. بنصلّحها في لحظتها
    let off = false, fixT = 0; const fix = () => { fixT = 0; if (off && this.linked && !this.out && !this.left && !document.hidden) D.set(on, true); };
    D.onValue(on, s => { off = s.val() === false; if (off && !fixT) fixT = setTimeout(fix, 300); });
    // نفس الشخصية مفتوحة في مكانين (تابين، أو التطبيق والمتصفح): الاتنين كانوا بيكتبوا فوق بعض. آخر واحد فتح هو اللي بيكمّل، والتاني بيقف
    const cid = this.r(`players/${this.uid}/cid`), id = Math.random().toString(36).slice(2, 10); let mine = false, seen = null, t = 0;
    // القيمة القديمة ممكن تظهر لحظة قبل ما السيرفر يثبّت بتاعتنا، فبنتأكد بعد ثانية قبل ما نوقّف
    const check = () => { clearTimeout(t); if (!mine || !seen || seen === id || this.out || this.left) return; t = setTimeout(() => { if (seen === id || this.left) return; this.out = true; D.goOffline(this.db); this.onOut && this.onOut(); }, 1000); };
    D.set(cid, id).then(() => { mine = true; check(); }, () => { });
    D.onValue(cid, s => { seen = s.val(); check(); });
  }
  // عام
  on(path, cb, er) { return this.D.onValue(this.r(path), s => cb(s.val()), ...(er ? [er] : [])); }
  set(path, v) { return this.D.set(this.r(path), v ?? null); }
  update(path, obj) { return this.D.update(this.r(path), obj); }
  // (نسخة 179) لو النت قطع والعملية في السكة، المكتبة بتقول «فشلت» مع إن السيرفر ممكن يكون نفّذها. فبنعيدها، والسيرفر نفسه بيقولنا اتنفذت قبل كده ولا لأ:
  // الفلوس بعلامة مكتوبة معاها (op)، والباقي بمقارنة القيمة. فمفيش فلوس بتضيع ولا بتتخصم مرتين
  // fix: علامة ثابتة (هدية من لوحة التحكم): لو نفس العلامة اتكتبت قبل كده مبتتنفذش تاني
  async tx(path, fn, fix) {
    const eco = path === 'eco';
    if (eco && this.down && isPay(fn)) { this.no(); return { committed: false, off: true }; }
    const id = eco ? fix || Math.random().toString(36).slice(2, 8) : '', u = this.uid;
    let out = null, tried = null, again = false, mine = false;
    const run = cur => {
      mine = false;
      if ((again || fix) && (id ? ((cur && cur.op && cur.op[u]) || '').split(' ').includes(id) : canon(cur) === tried)) { mine = true; return undefined; }
      const ops = cur && cur.op, nv = fn(cur); if (nv === undefined) return undefined;
      const v = id && nv ? { ...nv, op: { ...(ops || {}), [u]: [id, ...((ops && ops[u]) || '').split(' ').filter(Boolean)].slice(0, 6).join(' ') } } : nv;
      out = canon(v); return v;
    };
    for (; ;) {
      try { const r = await this.D.runTransaction(this.r(path), run); return { committed: r.committed || mine, value: r.snapshot.val() }; }
      catch (e) { if (!/^disconnect$/.test(String(e && e.message)) || this.out) { console.warn(e); return { committed: false }; } again = true; tried = out; }
    }
  }
  // اللاعبين والشات
  // والنت قاطع بنحفظ آخر حالة بس ونبعتها مرة واحدة لما يرجع، بدل ما كل خطوة تتكدّس وتتعاد عند حبيبك
  me(state) { if (!this.meRef || this.out || this.left) return; if (this.down) { this.mq = { ...(this.mq || {}), ...state }; return; } this.track(this.D.update(this.meRef, { ...state, on: true, t: this.D.serverTimestamp() })); }
  onPlayers(f) { this.D.onValue(this.r('players'), s => f(s.val() || {})); }
  chat(text, name, extra) { this.D.push(this.r('chat'), { uid: this.uid, name, text, t: this.D.serverTimestamp(), ...(extra || {}) }); }
  onChat(f) { const D = this.D; D.onChildAdded(D.query(this.r('chat'), D.limitToLast(60)), s => f(s.val())); }
  event(to, ev) { if (this.down) { (this.evq ||= []).push([to, ev, Date.now()]); return; } this.D.set(this.r(`ev/${to}`), { ...ev, from: this.uid, n: Math.random(), _t: this.now() }); }
  onEvent(f) {
    let first = true;
    this.D.onValue(this.r(`ev/${this.uid}`), s => { if (first) { first = false; return; } const v = s.val(); if (v && !(v._t && this.now() - v._t > 20000 && !KEEP_EV.test(v.type))) f(v); });
  }
  // المايك اللايف: f(true/false) لما النت يوصل أو يقطع، و bye(path) بتخلي السيرفر يمسح المكان ده لو الموبايل اختفى
  onLink(f) { return this.D.onValue(this.D.ref(this.db, '.info/connected'), s => f(s.val() === true)); }
  bye(path) { this.D.onDisconnect(this.r(path)).remove(); }
  /* ---- مسح البيت نهائي (wipe.js) ---- */
  // نفس الوصلة بس على بيت تاني من بيوتي من غير ما أدخله (زرار المسح في كارت البيت)
  at(code) { const o = Object.create(this), aid = this.aid || this.uid; o.code = code; o.aid = aid; o.uid = this.saved()[code] || aid; return o; }
  link() { return this.D.set(this.r(`members/${this.aid}/u`), this.uid); }
  // أول اسم للشخصية دي: بيتكتب مرة واحدة، فلو موجود السيرفر بيرفض وده عادي
  async wipeWho(p) { if (!p.name || await this.once('who/' + this.uid)) return; await this.D.set(this.r('who/' + this.uid), { n: p.name, g: p.g }); }
  wipeGo(ps) { return this.D.update(this.hr(this.code), { 'del/go': true, ...Object.fromEntries(ps.map(p => ['players/' + p, null])) }); }
  // البيت، وبعده اللي متسجل عنه في لوحة التحكم. وبنلغي الأول أي حاجة السيرفر كان هيكتبها لما نقفل، عشان متفضلش وراه
  async wipeKill(code) {
    const D = this.D, no = () => { }, inn = this.code === code; if (inn) await D.onDisconnect(this.hr(code)).cancel().catch(no); await D.onDisconnect(this.t(`reg/${code}/${this.aid || this.uid}`)).cancel().catch(no);
    try { await D.set(this.hr(code), null); } catch (e) { if (await this.read(code + '/meta/created') !== null) throw e; }   // حد سبقنا ومسحه
    await Promise.all(['reg', 'gift', 'door'].map(k => D.set(this.t(`${k}/${code}`), null).catch(no)));
  }
  // البيت ده لسه موجود على السيرفر؟ true = اتمسح. ولو كلهم وافقوا والمسح وقف في النص بنكمّله. مع القواعد القديمة بترمي غلطة، يعني منعرفش
  async gone(code) {
    if (await this.read(code + '/meta/created') === null) return true;
    let go = null; try { go = await this.read(code + '/del/go'); } catch { } if (go !== true) return false; await this.wipeKill(code); return true;
  }
  // لوحة التحكم (gate.js): حاجات برّه البيت. er بيتنده لو القواعد مانعة أو لسه القديمة
  t(p) { return this.D.ref(this.db, p); }
  top(p, cb, er) { return this.D.onValue(this.t(p), s => cb(s.val()), er); }
  topSet(p, v) { return this.D.set(this.t(p), v); }
  topUpdate(p, v) { return this.D.update(this.t(p), v); }
  topTx(p, fn) { return this.D.runTransaction(this.t(p), fn).then(r => ({ committed: r.committed })); }
  topBye(p, v) { this.D.onDisconnect(this.t(p)).update(v).catch(() => { }); }
  stamp() { return this.D.serverTimestamp(); }
  plus1() { return this.D.increment(1); }
  setShared(k, v) { this.D.set(this.r(`shared/${k}`), v).catch(e => console.warn('shared', k, e && e.code)); }
  onShared(f) { const g = sharedChanges(f); this.D.onValue(this.r('shared'), s => g(s.val())); }
}
