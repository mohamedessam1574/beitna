// اللوحة بالطول والعرض على WebKit: لفّ الموبايل، وفتحها بالعرض من الأول
import { webkit, devices } from 'playwright'; import fs from 'fs'; fs.mkdirSync('out', { recursive: true }); const sl = ms => new Promise(r => setTimeout(r, ms));
const own = (m, p, v) => fetch(`http://127.0.0.1:9000/${p}.json?ns=beitna-1df11-default-rtdb`, { method: m, headers: { Authorization: 'Bearer owner' }, body: typeof v === 'string' ? v : JSON.stringify(v) });
const b = await webkit.launch(), t = Date.now(); let bad = 0;
for (const [n, d, lp] of [['turn', 'iPhone 15', 0], ['wide', 'iPhone 15 landscape', 1]]) {
  const cx = await b.newContext({ ...devices[d], deviceScaleFactor: 1 }), p = await cx.newPage(); await p.goto('http://127.0.0.1:8301/admin/'); await p.locator('#in').tap(); await sl(3000);
  const rt = await p.evaluate(() => document.querySelector('#rt')?.value); if (rt) { await own('PUT', '.settings/rules', rt); await own('PUT', 'reg/K7M2QX', { a: { n: 'كريم', g: 'm', u: 'a', on: true, t, k: '' }, b: { n: 'سلمى', g: 'f', u: 'b', on: false, t: t - 9e6, k: '' } }); await sl(500); await p.locator('#ok').tap(); await sl(2500); }
  if (!lp) { await p.setViewportSize({ width: 844, height: 390 }); await sl(2500); }
  for (const k of ['home', 'who']) { await p.locator(`nav [data-t=${k}]`).tap(); await sl(900); await p.screenshot({ path: `out/${n}-${k}.png` }); const s = fs.statSync(`out/${n}-${k}.png`).size, r = await p.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollWidth, document.querySelector('#live').getBoundingClientRect().height, getComputedStyle(document.body).backgroundColor]); if (s < 5000 || r[2] > r[0]) bad++; console.log(n, k, 'bytes', s, JSON.stringify(r)); }
  await p.locator('[data-a=player]').first().tap(); await sl(600); await p.screenshot({ path: `out/${n}-player.png` }); console.log(n, 'sheet bytes', fs.statSync(`out/${n}-player.png`).size); await cx.close();
}
console.log(bad ? 'FAILED ' + bad : 'ALL OK'); await b.close(); process.exit(bad ? 1 : 0);
