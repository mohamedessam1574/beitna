// two players: a cuts every dish by touch, b watches. node cv.mjs ENG PORT
import fs from 'fs';import * as pw from 'playwright';const [,,eng,port]=process.argv;const sl=ms=>new Promise(r=>setTimeout(r,ms));fs.mkdirSync('out',{recursive:true});
const LX=process.env.CB;const b=await pw[eng].launch({headless:true,executablePath:LX||undefined,args:LX?['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:eng==='chromium'?['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--headless=new']:[]});
const T0=Date.now(),log=(...a)=>console.log(eng,((Date.now()-T0)/1000).toFixed(0)+'s',...a);
async function player(uid,g,name,model,code,land){const cx=await b.newContext({viewport:land?{width:844,height:390}:{width:390,height:780},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await cx.newPage();p.uid=uid;p.on('pageerror',e=>log('ERR',uid,String(e.stack||e).slice(0,300)));
 if(LX)await p.addInitScript(()=>{window.__STUB=1;});await p.addInitScript(fs.readFileSync(new URL('hook.js',import.meta.url),'utf8'));await p.addInitScript(fs.readFileSync(new URL('rec.js',import.meta.url),'utf8'));
 await p.addInitScript(([g,name,model,gfx])=>{if(!localStorage.getItem('_i')){localStorage.setItem('_i',1);localStorage.setItem('beitna_profile',JSON.stringify({name,g,look:{model,outfit:'home'}}));localStorage.setItem('beitna_gfx',JSON.stringify(gfx));}},[g,name,model,'high']);
 await p.goto(`http://127.0.0.1:${port}/index.html?local&uid=${uid}&rig&hour=16&noerr&fixdpr`,{waitUntil:'domcontentloaded'});await p.waitForFunction('window.__started',null,{timeout:240000});await sl(1500);
 await p.evaluate(c=>{if(c){document.querySelector('#joinCode').value=c;document.querySelector('#btnJoin').click();}else document.querySelector('#btnCreate').click();},code||'');
 await p.waitForFunction(()=>window.__g&&__g.me()?.model,null,{timeout:240000});p.code=await p.evaluate(()=>{setInterval(()=>{const m=document.querySelector('#modal');if(!m.classList.contains('hide'))m.classList.add('hide')},300);window.P=ms=>new Promise(r=>setTimeout(r,ms));return document.querySelector('#hudCode').textContent;});return p;}
const ev=(p,c)=>p.evaluate(c=>{return (async()=>{const r=await (0,eval)('(async()=>{'+c+'})()');return r===undefined?null:r;})();},c).catch(e=>'EVERR '+c.slice(0,50)+String(e).slice(0,200));
const rep=async l=>{for(const p of [A,B]){const F0=await p.evaluate(()=>__h.take());const g=F0.slice(1).map(x=>x[1]).sort((a,b)=>a-b);if(!g.length)continue;const T=g.reduce((a,b)=>a+b,0),q=k=>Math.round(g[Math.floor(g.length*k)]||0);log(l,p.uid,JSON.stringify({fps:+(g.length/T*1000).toFixed(1),p95:q(.95),p99:q(.99),max:Math.round(g.at(-1)),over50:g.filter(x=>x>55).length,over100:g.filter(x=>x>100).length,js:+(F0.reduce((a,x)=>a+x[2],0)/F0.length).toFixed(1)}));
 for(const x of F0.slice(1).map((x,i)=>[Math.round(x[1]),...F0[i].slice(2)]).filter(x=>x[0]>70).sort((a,b)=>b[0]-a[0]).slice(0,3))log('    gap',x[0],'js',Math.round(x[1]),'links',x[2],'tex',(x[3]/1e6).toFixed(1),'buf',(x[4]/1e6).toFixed(1));}};
const shot=(p,n)=>p.screenshot({path:`out/${eng}_${n}.jpg`,type:'jpeg',quality:72}).catch(e=>log('shot',String(e).slice(0,80)));


const CF=(process.env.CFG||'mp,fl').split(',');
const RD=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8').replace(/return 1\s*$/,'');
const FI=['fing2.js','fing3.js','fing4.js','fing5.js','cap2.js'].map(RD).join('\n');
const J={dish:["ksink dishes","DISH(9)","1","6.35,1.7,3.0,7.4,1.05,1.9"],wash:["washer laundry","WASHF(1500)","__g.me().place(1.2,-3.5,0)",".95,1.5,-4.75,2.2,.5,-3.4"],
hang:["clothes hang","HANGF()","__g.net.setShared('clothes',false);__g.net.setShared('wash',{s:'out',t:__g.net.now()});await P(400);__g.me().place(0,-7,0)","1.6,1.5,-6.6,-.7,1.2,-8.1"],
take:["clothes gather","TAKEF()","__g.net.setShared('clothes',true);__g.net.setShared('wash',{s:'',t:__g.net.now()});await P(400);__g.me().place(0,-7,0)","1.6,1.5,-6.6,-.7,1.2,-8.1"],
fold:["ftable fold","FOLDF(.01)","__g.net.setShared('fold',{t:__g.net.now()});await P(400);__g.me().place(2.3,-6.8,0)","3.6,1.6,-6.7,2.3,.9,-8.1"],
water:["flowers water","WATF()","__g.me().place(1.8,11,0)","-.6,1.3,8.4,1.3,.7,9.5"],plant:["plant1 water","WATF()","__g.me().place(-.6,2.2,0)",".9,1.4,2.2,-.6,.75,.7"],bbq:["bbq bbq","BBQF()","__g.me().place(5,-6.8,0)","3.4,1.75,-9.6,5.1,1.0,-8.3"]};
for(const cf of CF){const g=cf[0],land=cf[1]==='l';const A=await player('a',g,g==='m'?'محمد':'رارا',g==='m'?'rb_m_1':'rb_f_1',null,land),B=await player('b',g==='m'?'f':'m','ب',g==='m'?'rb_f_1':'rb_m_1',A.code,1);await sl(6000);
for(const p of [A,B]){await p.addScriptTag({content:FI});}await A.addScriptTag({content:RD('shd.js')});await ev(B,`__g.me().place(8,-5,0);document.body.insertAdjacentHTML('beforeend','<style>body>*:not(canvas){visibility:hidden!important}</style>');return 1`);await ev(A,`__g.net.set('owned/bbq',true);return 1`);
for(const c of (process.env.C||'dish,wash,hang,take,fold,water,plant,bbq').split(',')){const [t,run,pre,view]=J[c],[it,ac]=t.split(' ');
await ev(A,`document.querySelector('.ck-end button')?.click();await P(1800);document.querySelector('.ck-x')?.click();await P(700);${pre};await P(500);return 1`);
await ev(B,`const v=[${view}],C=__g.chores,T=__g.THREE;const k=new T.PerspectiveCamera(45,innerWidth/innerHeight,.05,60);k.position.set(v[0],v[1],v[2]);k.lookAt(v[3],v[4],v[5]);k.updateMatrixWorld();C.camera=()=>k;return 1`);
const ok=await ev(A,`const it=__g.world.items['${it}'];__g.chores.menu(it);__g.useItem(it,it.actions.find(q=>q.id==='${ac}')||{id:'${ac}'});return await WAITF(()=>document.querySelector('.ck'),30000)`);
for(const p of [A,B])await ev(p,`return CAPGO(450,${land?640:390})`);
const r=await ev(A,`const r=await ${run};await P(500);return String(r).slice(0,90)`);
for(const p of [A,B]){const L=await ev(p,`return CAP.stop()`);if(Array.isArray(L))L.forEach((x,i)=>fs.writeFileSync(`out/${cf}_${c}_${p.uid}_${String(i).padStart(2,'0')}.jpg`,Buffer.from(x.split(',')[1],'base64')));log(cf,c,ok,p.uid,Array.isArray(L)?L.length:String(L).slice(0,100),p.uid==='a'?r:'');}}
log('SHD',await ev(A,`return Object.entries(SHD).filter(([k,v])=>v[2]>0).map(([k,v])=>k+' '+v.join('/')).join(' ; ')`));
for(const p of [A,B]){log('errs',p.uid,await ev(p,`return JSON.stringify((window.__gl?.errs||[]).slice(0,6))`));await p.context().close();}}
log('ALLDONE');await b.close();process.exit(0);
