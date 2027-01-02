// PORT ROOT LOG : يقدّم اللعبة، ويحط probe.js في الصفحة، وياخد صورة من شاشة المحاكي لما الصفحة تطلب
import http from 'http';import fs from 'fs';import path from 'path';import {execSync,exec} from 'child_process';const [,,PORT,ROOT,LOG]=process.argv;
const T={js:'text/javascript',html:'text/html',css:'text/css',json:'application/json',png:'image/png',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',m4a:'audio/mp4',mp3:'audio/mpeg',mp4:'video/mp4',wasm:'application/wasm'};const here=process.cwd();
http.createServer((q,r)=>{const u=new URL(q.url,'http://x');let p=decodeURIComponent(u.pathname);r.setHeader('access-control-allow-origin','*');
 if(p==='/log'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{fs.appendFileSync(LOG,new Date().toISOString().slice(11,19)+' '+b+'\n');r.end('ok');});return;}
 if(p==='/bg'){const ms=+u.searchParams.get('ms')||3000;exec(process.env.HOME1);setTimeout(()=>exec(process.env.BACK),ms);fs.appendFileSync(LOG,'bg '+ms+'\n');return r.end('ok');}
 if(p==='/shot'){try{execSync(process.env.SHOT.replace('@',u.searchParams.get('n').replace(/[^\w-]/g,'')),{timeout:20000,stdio:'ignore'});}catch(e){fs.appendFileSync(LOG,'shot fail '+e.message.slice(0,200)+'\n');}return r.end('ok');}
 if(p.endsWith('/'))p+='index.html';const f=['/embed.html','/tone.mp4','/probe.js'].includes(p)?path.join(here,p):path.join(ROOT,p);
 fs.readFile(f,(e,b)=>{if(e){r.statusCode=404;return r.end();}if(p==='/index.html')b=Buffer.from(b.toString().replace(/<head[^>]*>|<meta charset[^>]*>/i,m=>m+'<script src="/probe.js"></script>'));r.setHeader('content-type',T[p.split('.').pop()]||'application/octet-stream');
 const m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');r.setHeader('accept-ranges','bytes');if(m){const s=+m[1],e=m[2]?Math.min(+m[2],b.length-1):b.length-1;r.statusCode=206;r.setHeader('content-range',`bytes ${s}-${e}/${b.length}`);return r.end(b.subarray(s,e+1));}r.end(b);});}).listen(+PORT);
