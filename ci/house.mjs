// بيت تجربة على Firebase الحقيقي: node house.mjs make <game> <state.json> | del ... | show ...
import fs from 'fs';
const [, , cmd, G, F] = process.argv, c = fs.readFileSync(G + '/js/config.js', 'utf8'), KEY = c.match(/apiKey: "([^"]+)"/)[1], DB = c.match(/databaseURL: "([^"]+)"/)[1], J = { 'content-type': 'application/json' };
const q = async (S, m, p, b) => (await fetch(`${DB}/houses/${S.code}${p}.json?auth=${S.t}`, { method: m, body: b === undefined ? undefined : JSON.stringify(b) })).json();
if (cmd === 'make') {
  const r = await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + KEY, { method: 'POST', headers: J, body: '{"returnSecureToken":true}' })).json();
  const S = { t: r.idToken, u: r.localId, code: 'OI0' + String(Math.floor(Math.random() * 900 + 100)) };
  await q(S, 'PATCH', '', { meta: { by: S.u, created: Date.now() }, ['members/' + S.u]: { name: 'تجربة', g: 'm' } });
  await q(S, 'PATCH', '', { ['players/' + S.u]: { name: 'تجربة', g: 'm', on: false, t: Date.now(), look: { model: 'rb_m_3', outfit: 'home' }, x: -4, z: 8 }, ['players/zz']: { name: 'حبيبة', g: 'f', on: false, t: Date.now(), look: { model: 'rb_f_2' }, x: -3, z: 8 }, eco: { coins: 777, xp: 7000, love: 80 } });
  fs.writeFileSync(F, JSON.stringify(S)); console.log(S.code);
} else { const S = JSON.parse(fs.readFileSync(F, 'utf8'));
  if (cmd === 'show') { const h = await q(S, 'GET', ''); console.log('HOUSE', JSON.stringify({ old: S.u.slice(0, 5), members: Object.keys(h.members).map(x => x.slice(0, 5)), players: Object.fromEntries(Object.entries(h.players).map(([k, v]) => [k.slice(0, 5), [v.name, v.on, v.look && v.look.model]])), coins: h.eco && h.eco.coins })); }
  if (cmd === 'del') { console.log('del', await q(S, 'DELETE', '')); await fetch('https://identitytoolkit.googleapis.com/v1/accounts:delete?key=' + KEY, { method: 'POST', headers: J, body: JSON.stringify({ idToken: S.t }) }); }
}
