// node srv2.mjs PORT DIR(old/new under it) LOG
import http from 'http';import fs from 'fs';import path from 'path';const [,,PORT,ROOT,LOG]=process.argv;const T={js:'text/javascript',html:'text/html',m4a:'audio/mp4'};
http.createServer((q,r)=>{const u=new URL(q.url,'http://x');if(u.pathname==='/log'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{for(const l of JSON.parse(b))fs.appendFileSync(LOG,JSON.stringify([new Date().toISOString().slice(11,23),...l])+'\n');r.end('ok');});return;}
 let p=decodeURIComponent(u.pathname).replace(/^\/(old|new)\/(sounds)/,'/$1/$2');if(p.startsWith('/sounds/'))p='/new'+p;fs.readFile(path.join(ROOT,p),(e,b)=>{if(e){r.statusCode=404;return r.end();}r.setHeader('content-type',T[p.split('.').pop()]||'application/octet-stream');r.end(b);});}).listen(+PORT);
