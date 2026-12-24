// بيتأكد من قواعد Firebase الحقيقية ببيت تجربة مؤقت، وبيمسحه بعدها. الكود فيه حروف مش بتطلع في أكواد البيوت الحقيقية
import fs from 'fs';
const c = fs.readFileSync(process.argv[2] + '/js/config.js', 'utf8'), KEY = c.match(/apiKey: "([^"]+)"/)[1], DB = c.match(/databaseURL: "([^"]+)"/)[1];
const J = { 'content-type': 'application/json' }, out = {}; let bad = 0;
const up = async () => { const r = await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + KEY, { method: 'POST', headers: J, body: '{"returnSecureToken":true}' })).json(); if (!r.idToken) throw new Error('signup ' + JSON.stringify(r).slice(0, 200)); return { t: r.idToken, u: r.localId }; };
const H = 'OI0' + Math.random().toString(36).slice(2, 5).toUpperCase().replace(/[^A-Z0-9]/g, '0');
const q = async (who, m, p, b) => { const r = await fetch(`${DB}/${p}.json${who ? '?auth=' + who.t : ''}`, { method: m, body: b === undefined ? undefined : JSON.stringify(b) }); return { s: r.status, v: await r.json().catch(() => null) }; };
const ok = (n, got, want) => { const y = JSON.stringify(got) === JSON.stringify(want); if (!y) bad++; console.log(y ? 'ok  ' : 'BAD ', n, JSON.stringify(got).slice(0, 160)); };
const A = await up(), B = await up(), C = await up(), h = 'houses/' + H;
try {
  ok('create', (await q(A, 'PATCH', h, { meta: { by: A.u, created: 1 }, ['members/' + A.u]: { name: 'أ', g: 'm' } })).s, 200);
  ok('A player', (await q(A, 'PATCH', h, { ['players/' + A.u]: { name: 'أ', g: 'm', on: false, t: 1 }, ['clean/' + A.u]: { c: 33 }, eco: { coins: 7 } })).s, 200);
  ok('stranger house read', (await q(C, 'GET', h + '/players')).s, 401);
  ok('stranger house write', (await q(C, 'PUT', h + '/eco', { coins: 0 })).s, 401);
  ok('no login read', (await q(null, 'GET', h)).s, 401);
  ok('list all houses', (await q(C, 'GET', 'houses')).s, 401);
  ok('root read', (await q(C, 'GET', '')).s, 401);
  ok('new device before joining', (await q(B, 'GET', h + '/players')).s, 401);
  ok('new device joins', (await q(B, 'PUT', h + '/members/' + B.u, { name: 'أ', g: 'm' })).s, 200);
  const pl = await q(B, 'GET', h + '/players'); ok('sees old player', pl.v && pl.v[A.u] && pl.v[A.u].name, 'أ');
  ok('plays as old player', (await q(B, 'PATCH', h + '/players/' + A.u, { on: true, t: 2 })).s, 200);
  ok('old player data', (await q(B, 'GET', h + '/clean/' + A.u)).v, { c: 33 });
  ok('writes old player data', (await q(B, 'PUT', h + '/clean/' + A.u, { c: 50 })).s, 200);
  ok('coins safe', (await q(B, 'GET', h + '/eco')).v, { coins: 7 });
} finally {
  ok('cleanup', (await q(A, 'DELETE', h)).s, 200);
  for (const x of [A, B, C]) await fetch('https://identitytoolkit.googleapis.com/v1/accounts:delete?key=' + KEY, { method: 'POST', headers: J, body: JSON.stringify({ idToken: x.t }) });
}
console.log(bad ? 'FAILED ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
