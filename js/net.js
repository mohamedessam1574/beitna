// الأونلاين: Firebase Realtime Database + وضع تجربة من غير نت
import { firebaseConfig } from './config.js?v=5';

const V = '10.12.2';
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const online = !!firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('PASTE');

export function newCode() {
  let s = ''; const a = crypto.getRandomValues(new Uint32Array(6));
  for (const v of a) s += ALPHA[v % ALPHA.length];
  return s;
}

export async function createNet() {
  return online ? new FireNet().init() : new LocalNet();
}

export class LocalNet {
  constructor() { this.uid = 'me'; this.offline = true; this.h = { players: [], chat: [], ev: [], shared: [] }; this.shared = {}; }
  async create(profile) { this.code = 'TAJRBA'; return this.code; }
  async join(code) { this.code = code; return true; }
  me(state) { }
  onPlayers(f) { this.h.players.push(f); }
  chat(text, name) { const m = { uid: this.uid, name, text, t: Date.now() }; setTimeout(() => this.h.chat.forEach(f => f(m)), 30); }
  onChat(f) { this.h.chat.push(f); }
  event(to, ev) { }
  onEvent(f) { this.h.ev.push(f); }
  setShared(k, v) { this.shared[k] = v; this.h.shared.forEach(f => f(k, v)); }
  onShared(f) { this.h.shared.push(f); }
}

class FireNet {
  async init() {
    const [{ initializeApp }, auth, db] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-database.js`),
    ]);
    this.D = db;
    const app = initializeApp(firebaseConfig);
    // ?fresh = هوية جديدة مؤقتة (للتجربة من نفس الجهاز كلاعب تاني)
    this.auth = location.search.includes('fresh') ? auth.initializeAuth(app, { persistence: auth.inMemoryPersistence }) : auth.getAuth(app);
    this.db = db.getDatabase(app);
    await new Promise((res, rej) => {
      const un = auth.onAuthStateChanged(this.auth, u => { if (u) { un(); this.uid = u.uid; res(); } });
      auth.signInAnonymously(this.auth).catch(rej);
    });
    return this;
  }
  r(p) { return this.D.ref(this.db, `houses/${this.code}/${p}`); }

  async create(profile) {
    const D = this.D;
    for (let tries = 0; tries < 5; tries++) {
      const code = newCode();
      try {
        await D.update(D.ref(this.db, `houses/${code}`), {
          meta: { created: D.serverTimestamp(), by: this.uid },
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
      this.code = code; return true;
    } catch (e) { return false; }
  }
  start() {
    const D = this.D, meRef = this.r(`players/${this.uid}`);
    D.onValue(D.ref(this.db, '.info/connected'), s => {
      if (s.val() === true) {
        D.onDisconnect(this.r(`players/${this.uid}/on`)).set(false);
        D.set(this.r(`players/${this.uid}/on`), true);
      }
    });
    this.meRef = meRef;
  }
  me(state) { if (this.meRef) this.D.update(this.meRef, { ...state, on: true, t: this.D.serverTimestamp() }); }
  onPlayers(f) { this.D.onValue(this.r('players'), s => f(s.val() || {})); }
  chat(text, name) { this.D.push(this.r('chat'), { uid: this.uid, name, text, t: this.D.serverTimestamp() }); }
  onChat(f) {
    const D = this.D;
    D.onChildAdded(D.query(this.r('chat'), D.limitToLast(60)), s => f(s.val()));
  }
  event(to, ev) { this.D.set(this.r(`ev/${to}`), { ...ev, from: this.uid, n: Math.random() }); }
  onEvent(f) {
    let first = true;
    this.D.onValue(this.r(`ev/${this.uid}`), s => { if (first) { first = false; return; } const v = s.val(); v && f(v); });
  }
  setShared(k, v) { this.D.set(this.r(`shared/${k}`), v); }
  onShared(f) { this.D.onValue(this.r('shared'), s => { const v = s.val() || {}; Object.entries(v).forEach(([k, x]) => f(k, x)); }); }
}
