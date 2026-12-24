const Q=new URLSearchParams(location.search);export const uid=Q.get('uid')||'me';
let root={},subs=[],ready=false;const W=new WebSocket('ws://'+location.host+'/');const pend=[];let txn=0;const txs={};
window.__fb={tx:0,txb:0,rx:0,rxb:0,ev:0};
let off=false;const inq=[];window.__drop=ms=>{off=true;subs.forEach(s=>s.info==='c'&&s.cb(snap('x',false)));setTimeout(()=>{off=false;inq.splice(0).forEach(d=>W.onmessage({data:d}));pend.splice(0).forEach(x=>W.send(x));subs.forEach(s=>s.info==='c'&&s.cb(snap('x',true)));},ms);};
const raw=o=>{const s=JSON.stringify(o);__fb.tx++;__fb.txb+=s.length;if(W.readyState===1&&!off)W.send(s);else pend.push(s);};
const ks=p=>p.split('/').filter(Boolean);
const get=p=>{const v=ks(p).reduce((o,k)=>o==null?undefined:o[k],root);return v===undefined?null:v;};
const clean=v=>{if(v==null)return null;if(typeof v==='object'){if(v['.sv'])return Date.now();if(Array.isArray(v))return v.map(clean);const o={};let n=0;for(const k in v){const c=clean(v[k]);if(c!==null){o[k]=c;n++;}}return n?o:null;}return v;};
const put=(p,v)=>{v=clean(v);const k=ks(p);let o=root;const st=[];for(let i=0;i<k.length-1;i++){st.push([o,k[i]]);if(typeof o[k[i]]!=='object'||o[k[i]]===null){if(v===null)return;o[k[i]]={};}o=o[k[i]];}if(v===null){delete o[k.at(-1)];for(let i=st.length-1;i>=0;i--){const [a,b]=st[i];if(!Object.keys(a[b]).length)delete a[b];else break;}}else o[k.at(-1)]=v;};
const snap=(p,v)=>({val:()=>v==null?null:structuredClone(v),key:ks(p).at(-1),exists:()=>v!=null});
const rel=(a,b)=>a===b||a.startsWith(b+'/')||b.startsWith(a+'/');
function fire(paths){for(const s of subs.slice()){if(!paths.some(p=>rel(p,s.p)))continue;run(s);}}
function run(s){if(!ready)return;const v=get(s.p);if(s.kind==='child'){if(v)for(const k of Object.keys(v)){if(s.seen.has(k))continue;s.seen.add(k);s.cb(snap(s.p+'/'+k,v[k]));}return;}const j=JSON.stringify(v);if(j===s.last)return;s.last=j;__fb.ev++;s.cb(snap(s.p,v));}
W.onopen=()=>{pend.splice(0).forEach(x=>W.send(x));};
W.onmessage=e=>{if(off){inq.push(e.data);return;}__fb.rx++;__fb.rxb+=e.data.length;const m=JSON.parse(e.data);
 if(m.t==='init'){root=m.db;ready=true;subs.forEach(s=>s.info?s.cb(snap('x',s.info==='c'?true:0)):run(s));return;}
 if(m.t==='set'){m.w.forEach(([p,v])=>put(p,v));fire(m.w.map(x=>x[0]));return;}
 if(m.t==='txok'){put(m.p,m.v);fire([m.p]);txs[m.id]?.ok(m.v);delete txs[m.id];return;}
 if(m.t==='txno'){put(m.p,m.v);fire([m.p]);txs[m.id]?.no(m.v);delete txs[m.id];return;}};
const P=r=>r.p;
export const db={goOffline(){},goOnline(){},getDatabase:()=>({}),ref:(d,p)=>({p}),query:(r,...a)=>r,limitToLast:n=>n,serverTimestamp:()=>({'.sv':'timestamp'}),
 onValue(r,cb){if(r.p.startsWith('.info')){const s={p:r.p,info:/conn/.test(r.p)?'c':'o',cb};subs.push(s);if(ready)setTimeout(()=>cb(snap('x',s.info==='c'?true:0)));return()=>{subs=subs.filter(x=>x!==s);};}const s={p:r.p,cb,last:undefined};subs.push(s);if(ready)setTimeout(()=>{if(s.last===undefined)run(s);},30);return()=>{subs=subs.filter(x=>x!==s);};},
 onChildAdded(r,cb){const s={p:r.p,cb,kind:'child',seen:new Set()};subs.push(s);if(ready)setTimeout(()=>run(s),30);return()=>{};},
 set(r,v){put(r.p,v);raw({t:'set',who:uid,p:r.p,w:[[r.p,v??null]]});queueMicrotask(()=>fire([r.p]));return Promise.resolve();},
 update(r,o){const w=Object.entries(o).map(([k,v])=>[r.p+'/'+k,v??null]);w.forEach(([p,v])=>put(p,v));raw({t:'set',who:uid,p:r.p,w});queueMicrotask(()=>fire(w.map(x=>x[0])));return Promise.resolve();},
 push(r,v){const k='-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);db.set({p:r.p+'/'+k},v);return {key:k,p:r.p+'/'+k};},
 onDisconnect:r=>({set:v=>raw({t:'od',p:r.p,v}),remove:()=>raw({t:'od',p:r.p,v:null}),cancel(){}}),
 async runTransaction(r,fn){for(let i=0;i<25;i++){const old=get(r.p);const nv=fn(structuredClone(old));if(nv===undefined)return{committed:false,snapshot:snap(r.p,old)};const id=++txn;const c=clean(nv);const res=await new Promise(z=>{txs[id]={ok:v=>z([1,v]),no:v=>z([0,v])};raw({t:'tx',who:uid,id,p:r.p,old,v:nv});});if(res[0])return{committed:true,snapshot:snap(r.p,res[1])};}return{committed:false,snapshot:snap(r.p,null)};}
};
