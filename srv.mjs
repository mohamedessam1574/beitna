// static server + fake firebase backend. usage: node srv.mjs PORT ROOT
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const require=createRequire(import.meta.url);const {WebSocketServer}=require('ws');
const [,,PORT,ROOT]=process.argv;const LAT=+(process.env.LAT||40);
const T={js:'text/javascript',html:'text/html',css:'text/css',json:'application/json',glb:'model/gltf-binary',png:'image/png',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',m4a:'audio/mp4',mp3:'audio/mpeg',wasm:'application/wasm'};
const S=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');let p=decodeURIComponent(u.pathname);if(p.endsWith('/'))p+='index.html';
 let f=p==='/__fakefb.js'?path.join(path.dirname(new URL(import.meta.url).pathname),'fakefb.js'):path.join(ROOT,p);
 if(p==='/__db'){r.setHeader('content-type','application/json');return r.end(JSON.stringify({db,stats}));}
 if(p==='/__reset'){db={};stats={};return r.end('ok');}
 fs.readFile(f,(e,b)=>{if(e){r.statusCode=404;return r.end();}
  if(p==='/js/net.js'&&!process.env.RAW){b=b.toString().replace('export class LocalNet {','class LocalNetOrig {')+`
export class LocalNet extends FireNet { constructor(){ super(); this.D=typeof timed==="function"?timed(__F.db):__F.db; this.db=__F.db.getDatabase(); this.offset=0; this.uid=__F.uid; if(this.watch){try{this.watch();}catch(e){}} } }
import * as __F from '/__fakefb.js';`;}
  if(process.env.PATCH&&p==='/js/main.js')b=b.toString();
  r.setHeader('content-type',T[f.split('.').pop()]||'application/octet-stream');r.setHeader('cache-control','max-age=600');r.end(b);});});
let db={},stats={};
const ks=p=>p.split('/').filter(Boolean);
const get=p=>ks(p).reduce((o,k)=>o==null?undefined:o[k],db);
function clean(v){if(v===null||v===undefined)return null;if(typeof v==='object'){if(v['.sv']==='timestamp')return Date.now();const o={};let n=0;for(const k in v){const c=clean(v[k]);if(c!==null){o[k]=c;n++;}}if(!n)return null;if(Array.isArray(v))return v.map(x=>clean(x));return o;}return v;}
function put(p,v){const k=ks(p);v=clean(v);if(!k.length){db=v||{};return v;}const st=[];let o=db;for(let i=0;i<k.length-1;i++){st.push([o,k[i]]);if(typeof o[k[i]]!=='object'||o[k[i]]===null){if(v===null)return v;o[k[i]]={};}o=o[k[i]];}if(v===null){delete o[k.at(-1)];for(let i=st.length-1;i>=0;i--){const [a,b]=st[i];if(!Object.keys(a[b]).length)delete a[b];else break;}}else o[k.at(-1)]=v;return v;}
const W=new WebSocketServer({server:S});const all=new Set();
W.on('connection',w=>{all.add(w);w.od=[];w.send(JSON.stringify({t:'init',db}));
 const out=(m,to)=>setTimeout(()=>{for(const c of to)c.readyState===1&&c.send(m);},LAT);
 w.on('message',m=>{const b=m.length;m=JSON.parse(m);
  if(m.t==='od'){w.od.push(m);return;}
  const top=(m.p||'').split('/').slice(2,4).join('/');if(m.t!=='od'){const s=stats[(m.who||'?')+':'+top]||={n:0,b:0};s.n++;s.b+=b;}
  if(m.t==='tx'){const cur=get(m.p)??null;if(JSON.stringify(cur)!==JSON.stringify(m.old)){out(JSON.stringify({t:'txno',id:m.id,p:m.p,v:cur}),[w]);return;}const v=put(m.p,m.v);out(JSON.stringify({t:'set',w:[[m.p,v]]}),[...all].filter(x=>x!==w));out(JSON.stringify({t:'txok',id:m.id,p:m.p,v}),[w]);return;}
  if(m.t==='set'){const ws=m.w.map(([p,v])=>[p,put(p,v)]);const s=JSON.stringify({t:'set',w:ws});out(s,all);}});
 w.on('close',()=>{all.delete(w);for(const m of w.od){put(m.p,m.v);out(JSON.stringify({t:'set',w:[[m.p,m.v]]}),all);}});});
S.listen(+PORT,()=>console.log('up',PORT,ROOT));
