// node cdp.mjs file.js : يشغّل كود جوه صفحة التطبيق على المحاكي
import fs from 'fs'; import { execSync } from 'child_process';
const s = execSync('adb shell cat /proc/net/unix').toString().match(/webview_devtools_remote_\d+/); if (!s) { console.log('no devtools'); process.exit(2); }
execSync(`adb forward tcp:9222 localabstract:${s[0]}`);
const l = await (await fetch('http://127.0.0.1:9222/json')).json(), p = l.find(x => x.type === 'page' && /beitna/.test(x.url)); if (!p) { console.log('no page', JSON.stringify(l).slice(0, 300)); process.exit(2); }
const w = new WebSocket(p.webSocketDebuggerUrl); await new Promise(r => w.onopen = r);
w.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: `(async()=>{${fs.readFileSync(process.argv[2], 'utf8')}})()`, awaitPromise: true, returnByValue: true, userGesture: true } }));
const t = setTimeout(() => { console.log('cdp timeout'); process.exit(3); }, 130000);
w.onmessage = e => { const m = JSON.parse(e.data); if (m.id === 1 && !m.result) { console.log('retry', JSON.stringify(m.error)); clearTimeout(t); setTimeout(() => { execSync(`node ${process.argv[1]} ${process.argv[2]}`, { stdio: 'inherit' }); process.exit(0); }, 4000); } else if (m.id === 1) { clearTimeout(t); console.log('js', m.result.exceptionDetails ? JSON.stringify(m.result.exceptionDetails).slice(0, 600) : m.result.result.value); process.exit(0); } };
