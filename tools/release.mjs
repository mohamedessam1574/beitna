// خطوة النشر: لازم تتعمل قبل كل push على main
//   node tools/release.mjs 160     بتغيّر رقم النسخة في كل الملفات وبتجمّع اللعبة في dist/
//   node tools/release.mjs         بتجمّع بنفس الرقم الموجود في index.html
//   node tools/release.mjs --check بتتأكد إن dist/ على آخر كود (من غير ما تغيّر حاجة)
import fs from 'fs'; import path from 'path'; import os from 'os'; import crypto from 'crypto'; import zlib from 'zlib';
import { execFileSync } from 'child_process'; import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ESB = '0.28.2', KEEP = 4;   // بنسيب آخر 4 نسخ في dist عشان اللي فاتح index قديم لسه يلاقي ملفاته
const at = (...p) => path.join(ROOT, ...p), read = f => fs.readFileSync(at(f), 'utf8');
const sha = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 10);
const args = process.argv.slice(2), check = args.includes('--check'), want = args.find(a => /^\d+$/.test(a));

async function esbuild() {
  const dir = path.join(os.tmpdir(), 'beitna-esbuild-' + ESB), main = path.join(dir, 'node_modules/esbuild/lib/main.js');
  if (!fs.existsSync(main)) { fs.mkdirSync(dir, { recursive: true }); execFileSync('npm', ['i', '--no-audit', '--no-fund', '--prefix', dir, 'esbuild@' + ESB], { stdio: 'inherit' }); }
  return (await import(pathToFileURL(main).href)).default;
}

const verOf = html => { const m = html.match(/js\/main\.js\?v=(\d+)/); if (!m) throw new Error('مش لاقي js/main.js?v=N في index.html'); return m[1]; };
let html = read('index.html');
const jsFiles = fs.readdirSync(at('js')).filter(f => f.endsWith('.js'));
if (want && !check) {
  for (const f of ['index.html', ...jsFiles.map(f => 'js/' + f)]) {
    const s = read(f);
    // النسخ في اللعبة تلات أرقام؛ أرقام الموديلات (v=7) والصور (v=1) مبتتلمسش
    const n = s.replace(/((?:\.js|style\.css)\?v=)\d+/g, '$1' + want);
    if (n !== s) fs.writeFileSync(at(f), n);
  }
  html = read('index.html');
}
const V = verOf(html);
// لو ملف لسه على رقم قديم، المتصفح في وضع التجربة هيحمّل نسختين من نفس الملف
for (const f of jsFiles) for (const m of read('js/' + f).matchAll(/\.js\?v=(\d+)/g)) if (m[1] !== V) throw new Error(`js/${f} لسه فيه ?v=${m[1]} والنسخة ${V}. شغّل: node tools/release.mjs ${V}`);

const es = await esbuild();
const base = { bundle: true, format: 'esm', minify: true, target: ['safari15', 'chrome100'], charset: 'utf8', legalComments: 'none', write: false, logLevel: 'error', absWorkingDir: ROOT };
const LAZY = ['group', 'games', 'console', 'style', 'party', 'night', 'pslive', 'ai', 'newyear'];   // بتنزل لوحدها وقت ما تتطلب (window.__lazy في index.html): بيت الصحاب والألعاب الجماعية، وكلام الشخصيات (ai)
const inp = {};
const out = async (o, k) => { const r = await es.build({ ...base, ...o, metafile: true }); if (k) inp[k] = Object.keys(r.metafile.inputs); return Buffer.from(r.outputFiles[0].contents); };
// 1) المكتبات (three وإضافاتها): مبتتغيرش بين النسخ فبتفضل محفوظة على الموبايل
const addons = [...new Set(jsFiles.filter(f => !/test/.test(f)).flatMap(f => [...read('js/' + f).matchAll(/['"](three\/addons\/[^'"]+)['"]/g)].map(m => m[1])))].sort();
const alias = { name: 'three', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: at('vendor/three.module.js') }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: at('vendor/addons', a.path.slice(13)) }));
} };
const lib = await out({ stdin: { contents: ['three', ...addons].map(a => `export * from '${a}';`).join('\n'), resolveDir: ROOT }, plugins: [alias], banner: { js: '/*! three.js | MIT | https://threejs.org/license */' } });
const fb = await out({ entryPoints: ['js/fb.js'], banner: { js: '/*! Firebase JS SDK 10.12.2 | Apache-2.0 | https://github.com/firebase/firebase-js-sdk */' } });
// 2) كود اللعبة: بيستورد المكتبات بأسماء beitna:lib و beitna:fb، و index.html بيحط مكانهم الملفات اللي نزلت
const ext = { name: 'ext', setup(b) {
  b.onResolve({ filter: /^three($|\/)/ }, () => ({ path: 'beitna:lib', external: true }));
  b.onResolve({ filter: /\/fb\.js(\?.*)?$/ }, () => ({ path: 'beitna:fb', external: true }));
  b.onResolve({ filter: new RegExp(`/(${LAZY.join('|')})\\.js(\\?.*)?$`) }, a => a.kind === 'dynamic-import' ? { path: a.path, external: true } : null);
  b.onResolve({ filter: /test\d*\.js(\?.*)?$|seatprobe\.js/ }, a => ({ path: a.path, external: true }));
  b.onResolve({ filter: /^\.\.?\/.*\?/ }, a => ({ path: path.resolve(a.resolveDir, a.path.split('?')[0]) }));
} };
// __appRan: index.html بيعرف منها إن الكود اشتغل فعلًا
const app = await out({ entryPoints: ['js/main.js'], plugins: [ext], banner: { js: 'window.__appRan=1;' } }, 'app');
const lazy = [];
for (const k of LAZY) {
  lazy.push([k, await out({ entryPoints: [`js/${k}.js`], plugins: [ext] }, k), 'js']);
  const dup = inp[k].filter(f => inp.app.includes(f)); if (dup.length) throw new Error(`${k}.js بيستورد ملفات موجودة في اللعبة نفسها (${dup.join('، ')})، فهيبقى فيه نسختين منها. ابعتها في ctx`);
}
const css = Buffer.from((await es.transform(read('style.css'), { loader: 'css', minify: true, charset: 'utf8', target: base.target })).code);

const parts = [['lib', lib, 'js'], ['fb', fb, 'js'], ['css', css, 'css'], ['app', app, 'js']];
const row = ([k, b, x]) => ({ k, p: `dist/${k}-${sha(b)}.${x}`, n: b.length, z: zlib.gzipSync(b).length });
const files = parts.map(row), lz = lazy.map(row);
const assets = {};
for (const d of ['models', 'textures', 'icons']) for (const f of fs.readdirSync(at(d)).sort()) assets[d + '/' + f] = sha(fs.readFileSync(at(d, f))).slice(0, 6);
const rel = JSON.stringify({ v: V, files, lazy: lz, assets });
const tag = /(<script id="rel" type="application\/json">)[\s\S]*?(<\/script>)/;
if (!tag.test(html)) throw new Error('مش لاقي <script id="rel"> في index.html');
const next = html.replace(tag, (_, a, b) => a + rel + b);
if (check) {
  const ok = next === html && [...files, ...lz].every(f => fs.existsSync(at(f.p)));
  console.log(ok ? `✓ dist/ على آخر كود (نسخة ${V})` : `✗ dist/ قديمة. شغّل: node tools/release.mjs ${V}`); process.exit(ok ? 0 : 1);
}
fs.mkdirSync(at('dist'), { recursive: true });
parts.forEach(([, b], i) => fs.writeFileSync(at(files[i].p), b));
lazy.forEach(([, b], i) => fs.writeFileSync(at(lz[i].p), b));
fs.writeFileSync(at('index.html'), next);
// تاريخ النسخ: بنمسح ملفات dist اللي مش في آخر كام نسخة
let hist = []; try { hist = JSON.parse(read('dist/history.json')); } catch { }
hist = [{ v: V, files: [...files, ...lz].map(f => f.p) }, ...hist.filter(h => h.v !== V)].slice(0, KEEP);
fs.writeFileSync(at('dist/history.json'), JSON.stringify(hist, null, 1));
const live = new Set(hist.flatMap(h => h.files));
for (const f of fs.readdirSync(at('dist'))) if (new RegExp(`^(lib|fb|css|app|${LAZY.join('|')})-`).test(f) && !live.has('dist/' + f)) fs.unlinkSync(at('dist', f));
console.log(`نسخة ${V}: ` + files.map(f => `${f.k} ${Math.round(f.z / 1024)}KB`).join('، ') + ` = ${Math.round(files.reduce((a, f) => a + f.z, 0) / 1024)}KB مضغوط` + lz.map(f => ` (+ ${f.k} ${Math.round(f.z / 1024)}KB لوحده)`).join(''));
