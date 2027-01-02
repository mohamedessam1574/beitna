// node cdp.mjs file.js : يشغّل كود جوه صفحة التطبيق على المحاكي. NOGL=1 بيقفل الرسم التقيل (المحاكي من غير كارت شاشة)
import fs from 'fs'; import { execSync } from 'child_process';
const sl = ms => new Promise(r => setTimeout(r, ms)), die = setTimeout(() => { console.log('cdp timeout'); process.exit(3); }, 140000);
const open = async () => {
  const s = execSync('adb shell cat /proc/net/unix').toString().match(/webview_devtools_remote_\d+/); if (!s) throw new Error('no devtools');
  execSync(`adb forward tcp:9222 localabstract:${s[0]}`);
  const p = (await (await fetch('http://127.0.0.1:9222/json')).json()).find(x => x.type === 'page' && /beitna/.test(x.url)); if (!p) throw new Error('no page');
  const w = new WebSocket(p.webSocketDebuggerUrl), cb = {}; let id = 0; await new Promise(r => w.onopen = r);
  w.onmessage = e => { const m = JSON.parse(e.data); if (m.id) cb[m.id]?.(m); }; return (method, params = {}) => new Promise(r => { cb[++id] = r; w.send(JSON.stringify({ id, method, params })); });
};
const c = await open();
if (process.env.NOGL) {
  await c('Page.enable'); await c('Page.addScriptToEvaluateOnNewDocument', { source: 'const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)};' });
  await c('Page.reload'); await sl(4000);
}
for (let i = 0; i < 4; i++) {
  const m = await c('Runtime.evaluate', { expression: `(async()=>{${fs.readFileSync(process.argv[2], 'utf8')}})()`, awaitPromise: true, returnByValue: true, userGesture: true });
  if (!m.result) { console.log('retry', JSON.stringify(m.error)); await sl(3000); continue; }
  console.log('js', m.result.exceptionDetails ? JSON.stringify(m.result.exceptionDetails).slice(0, 600) : m.result.result.value); break;
}
clearTimeout(die); process.exit(0);
