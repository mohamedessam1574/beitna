// بيجهّز ملفات اللعبة اللي بتتحط جوه التطبيق.  node pack.mjs <مجلد اللعبة> <مجلد الخروج>
import fs from 'fs'; import path from 'path';
const [, , SRC, OUT] = process.argv, rd = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const html = rd('index.html'), R = JSON.parse(html.match(/<script id="rel"[^>]*>([\s\S]*?)<\/script>/)[1]);
const grab = (f, re) => { const m = rd(f).match(re); if (!m) throw new Error('version pattern ' + re + ' in ' + f); return m[1]; };
const glb = grab('js/avatar.js', /models\/\$\{name\}\.glb\?v=(\d+)/), mask = grab('js/avatar.js', /_mask\.png\?v=(\d+)/), cloth = grab('js/avatar.js', /_cloth\.png\?v=(\d+)/),
  anim = grab('js/crowd.js', /\.anim\?v=(\d+)/), tex = grab('js/main.js', /'textures\/' \+ f \+ '\?v=(\d+)/), snd = grab('js/audio.js', /const VER = (\d+)/),
  SND = grab('sw.js', /SND = '([^']+)'/), APP = grab('sw.js', /APP = '([^']+)'/), AS = grab('sw.js', /ASSETS = '([^']+)'/);
const T = { js: 'text/javascript', css: 'text/css', html: 'text/html; charset=utf-8', glb: 'model/gltf-binary', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', anim: 'application/octet-stream', m4a: 'audio/mp4' };
const items = []; fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const add = (c, u, src) => { const f = 'g/' + src, b = fs.readFileSync(path.join(SRC, src)); fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), b); items.push({ c, u, f, n: b.length, t: T[src.split('.').pop()] }); };
for (const f of R.files) add(APP, f.p, f.p);
add(APP, '__index/' + R.v, 'index.html');
const skip = /^(models\/(CREDITS|LICENSE)|models\/cat\.glb|models\/mini_(?!male_f|female_b)|icons\/.*\.png$|models\/real_)/;
for (const a of Object.keys(R.assets)) { if (skip.test(a)) continue;
  const v = a.endsWith('.glb') ? glb : a.endsWith('_mask.png') ? mask : a.endsWith('_cloth.png') ? cloth : a.endsWith('.anim') ? anim : a.startsWith('textures/') ? tex : null;
  add(AS, a + (v ? '?v=' + v : ''), a); }
for (const s of fs.readdirSync(path.join(SRC, 'sounds'))) if (s.endsWith('.m4a')) add(SND, `sounds/${s}?v=${snd}`, 'sounds/' + s);
const total = items.reduce((a, x) => a + x.n, 0);
fs.writeFileSync(path.join(OUT, 'seed.json'), JSON.stringify({ v: String(R.v), total, assets: R.assets, items }));
fs.copyFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'seed/seed.html'), path.join(OUT, 'seed.html'));
console.log('v' + R.v, items.length, 'files', (total / 1e6).toFixed(1) + 'MB');
