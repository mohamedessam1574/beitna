// سيرفر تجربة: اللعبة واللوحة زي ما هم، بس Firebase بيروح للمحاكي. ?game=OLD بيقدّم نسخة تانية من مجلد تاني
import http from 'http'; import fs from 'fs'; import path from 'path';
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp' };
const [port, root] = [+process.argv[2], process.argv[3]];
const wrap = `import * as app from '../vendor/firebase/firebase-app.js'; import * as A from '../vendor/firebase/firebase-auth.js'; import * as D from '../vendor/firebase/firebase-database.js';
const em = a => { try { A.connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true }); } catch {} return a; };
const auth = { ...A, getAuth: x => em(A.getAuth(x)), initializeAuth: (x, o) => em(A.initializeAuth(x, o)), signInWithPopup: a => A.signInWithCredential(a, A.GoogleAuthProvider.credential(JSON.stringify({ sub: window.__sub || 'owner', email: (window.__sub || 'owner') + '@example.com', email_verified: true }))) };
const db = { ...D, getDatabase: x => { const d = D.getDatabase(x); try { D.connectDatabaseEmulator(d, '127.0.0.1', 9000); } catch {} return d; } };
export { app, auth, db };`;
http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  if (p === '/js/fb.js') { r.writeHead(200, { 'content-type': T.js }); return r.end(wrap); }
  const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); if (p === '/admin/index.html') b = String(b).replace("connect-src 'self'", "connect-src 'self' http://127.0.0.1:9099 ws://127.0.0.1:9000 http://127.0.0.1:9000");
  r.writeHead(200, { 'content-type': T[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b);
}).listen(port);
