// الأونلاين: Firebase Realtime Database + وضع تجربة من غير نت
import { firebaseConfig } from './config.js?v=178';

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

export async function createNet() {
  return online ? new FireNet().init() : new LocalNet();
}

/* ---------- وضع تجربة (محفوظ على الجهاز) ---------- */
export class LocalNet {
  constructor() {
    this.uid = 'me'; this.offline = true; this.subs = [];
    try { this.db = JSON.parse(localStorage.getItem('beitna_local') || '{}'); } catch { this.db = {}; }
  }
  async create(profile, kind) { this.code = 'TAJRBA'; if (kind || this._get('meta')) this._put('meta', kind ? { kind } : null); return this.code; }
  async join(code) { this.code = code; return true; }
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
  bye(path) { }
  setShared(k, v) { this.set('shared/' + k, v); }
  onShared(f) { this.on('shared', sharedChanges(f)); }
}

/* ---------- Firebase ---------- */
class FireNet {
  async init() {
    const { app: { initializeApp }, auth, db } = await import('./fb.js?v=178');
    this.D = db;
    const app = initializeApp(firebaseConfig);
    // ?fresh = هوية جديدة مؤقتة (للتجربة من نفس الجهاز كلاعب تاني)
    this.auth = location.search.includes('fresh') ? auth.initializeAuth(app, { persistence: auth.inMemoryPersistence }) : auth.getAuth(app);
    this.db = db.getDatabase(app);
    this.offset = 0;
    db.onValue(db.ref(this.db, '.info/serverTimeOffset'), s => (this.offset = s.val() || 0));
    await new Promise((res, rej) => {
      const un = auth.onAuthStateChanged(this.auth, u => { if (u) { un(); this.uid = u.uid; res(); } });
      auth.signInAnonymously(this.auth).catch(rej);
    });
    return this;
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
  async join(code, profile) {
    const D = this.D;
    try {
      await D.set(D.ref(this.db, `houses/${code}/members/${this.uid}`), { name: profile.name, g: profile.g, at: D.serverTimestamp() });
      this.code = code; this.aid ||= this.uid; this.uid = this.saved()[code] || this.aid; return true;
    } catch (e) { return false; }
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
  leave() { return this.D.set(this.r(`players/${this.uid}/on`), false); }
  vaultOpen(id) { return this.D.set(this.hr(`${id}/members/${this.aid ||= this.uid}`), { v: 1 }).then(() => true, () => false); }
  vaultMake(id) { return this.D.update(this.hr(id), { meta: { v: 1 }, [`members/${this.aid ||= this.uid}`]: { v: 1 } }).then(() => true, () => false); }
  vaultGet(id) { return this.read(id + '/box'); }
  vaultPut(id, rev, d) { return this.D.runTransaction(this.hr(id + '/box'), cur => cur && (cur.r || 0) !== rev ? undefined : { r: rev + 1, d }).then(r => r.committed); }
  vaultDrop(id) { return this.D.set(this.hr(id), null); }
  start() {
    const D = this.D;
    D.onValue(D.ref(this.db, '.info/connected'), s => {
      if (s.val() === true) {
        D.onDisconnect(this.r(`players/${this.uid}/on`)).set(false);
        D.set(this.r(`players/${this.uid}/on`), true);
      }
    });
    this.meRef = this.r(`players/${this.uid}`);
    // نبض كل 30 ثانية عشان الحالة تفضل أونلاين صح
    setInterval(() => { if (!document.hidden) D.set(this.r(`players/${this.uid}/on`), true); }, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) D.set(this.r(`players/${this.uid}/on`), true); });
  }
  // عام
  on(path, cb) { return this.D.onValue(this.r(path), s => cb(s.val())); }
  set(path, v) { return this.D.set(this.r(path), v ?? null); }
  update(path, obj) { return this.D.update(this.r(path), obj); }
  async tx(path, fn) { try { const r = await this.D.runTransaction(this.r(path), fn); return { committed: r.committed, value: r.snapshot.val() }; } catch (e) { console.warn(e); return { committed: false }; } }
  // اللاعبين والشات
  me(state) { if (this.meRef) this.D.update(this.meRef, { ...state, on: true, t: this.D.serverTimestamp() }); }
  onPlayers(f) { this.D.onValue(this.r('players'), s => f(s.val() || {})); }
  chat(text, name, extra) { this.D.push(this.r('chat'), { uid: this.uid, name, text, t: this.D.serverTimestamp(), ...(extra || {}) }); }
  onChat(f) { const D = this.D; D.onChildAdded(D.query(this.r('chat'), D.limitToLast(60)), s => f(s.val())); }
  event(to, ev) { this.D.set(this.r(`ev/${to}`), { ...ev, from: this.uid, n: Math.random() }); }
  onEvent(f) {
    let first = true;
    this.D.onValue(this.r(`ev/${this.uid}`), s => { if (first) { first = false; return; } const v = s.val(); v && f(v); });
  }
  // المايك اللايف: f(true/false) لما النت يوصل أو يقطع، و bye(path) بتخلي السيرفر يمسح المكان ده لو الموبايل اختفى
  onLink(f) { return this.D.onValue(this.D.ref(this.db, '.info/connected'), s => f(s.val() === true)); }
  bye(path) { this.D.onDisconnect(this.r(path)).remove(); }
  setShared(k, v) { this.D.set(this.r(`shared/${k}`), v); }
  onShared(f) { const g = sharedChanges(f); this.D.onValue(this.r('shared'), s => g(s.val())); }
}
