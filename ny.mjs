// node ny.mjs webkit|chromium PORT TAG : احتفال راس السنة جوه اللعبة
import fs from 'fs';import * as pw from 'playwright';const [,,eng,port,tag]=process.argv;const sl=ms=>new Promise(r=>setTimeout(r,ms));fs.mkdirSync('out',{recursive:true});
const b=await pw[eng].launch({headless:true,args:eng==='chromium'?['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--headless=new','--autoplay-policy=no-user-gesture-required']:[]});
const L=(...a)=>console.log(tag,eng,...a);let errs=0;
async function mk(uid,g,name,code,land){const cx=await b.newContext({viewport:land?{width:926,height:428}:{width:428,height:926},deviceScaleFactor:2,isMobile:eng!=='webkit'?true:undefined,hasTouch:true});const p=await cx.newPage();p.uid=uid;p.on('pageerror',e=>{errs++;L(uid,'PAGEERR',String(e.stack||e).slice(0,400));});p.on('console',m=>{const t=m.text();if(m.type()==='error'||/\bny\b/.test(t))L(uid,'console',m.type(),t.slice(0,300));});
 await p.addInitScript(fs.readFileSync(new URL('rec.js',import.meta.url),'utf8'));await p.addInitScript(([g,name])=>{if(!localStorage.getItem('_i')){localStorage.setItem('_i',1);localStorage.setItem('beitna_installed','true');localStorage.setItem('beitna_profile',JSON.stringify({name,g,look:{model:g==='m'?'rb_m_1':'rb_f_1',outfit:'home'}}));localStorage.setItem('beitna_gfx',JSON.stringify('high'));}},[g,name]);
 await p.goto(`http://127.0.0.1:${port}/index.html?local&uid=${uid}&debug&rig&hour=21&noerr&fixdpr`,{waitUntil:'domcontentloaded'});await p.waitForFunction('window.__started',null,{timeout:120000,polling:100});
 await p.evaluate(code=>{if(code){document.querySelector('#joinCode').value=code;document.querySelector('#btnJoin').click();const t=setInterval(()=>{const x=[...document.querySelectorAll('#modal button')].find(x=>/أول مرة أدخل/.test(x.textContent));if(x){x.click();clearInterval(t);}},300);}else document.querySelector('#btnCreate').click();},code);
 await p.waitForFunction(()=>window.__g&&(typeof __g.me==='function'?__g.me():__g.me)?.model,null,{timeout:120000,polling:200});p.code=await p.evaluate(()=>document.querySelector('#hudCode').textContent);return p;}
const shot=(p,n)=>p.screenshot({path:`out/${eng}_${p.uid}_${n}.jpg`,type:'jpeg',quality:82}).catch(e=>L('shot',String(e).slice(0,100)));
const dbg=p=>p.evaluate(()=>JSON.stringify(window.__nyDbg?__nyDbg():null));
const card=p=>p.waitForFunction(()=>!!document.querySelector('.ny .nyCard .go'),null,{timeout:40000,polling:200}).then(()=>1,()=>0);
const rep=(l,F)=>{const g=F.map(x=>x[1]).filter(x=>x>0).sort((a,b)=>a-b),T=g.reduce((a,b)=>a+b,0);L(l,JSON.stringify({n:g.length,fps:+(g.length/T*1000).toFixed(1),p95:+(g[Math.floor(g.length*.95)]||0).toFixed(1),max:Math.round(g.at(-1)||0)}));};
async function full(p,ts,closeAt){
 await shot(p,'card');L(p.uid,'card text',JSON.stringify(await p.evaluate(()=>document.querySelector('.nyCard').innerText)));
 await p.evaluate(()=>__h.take());await p.tap('.ny .nyCard .go').catch(()=>p.click('.ny .nyCard .go'));const t0=Date.now();
 for(const t of ts){while(Date.now()-t0<t*1000)await sl(50);await shot(p,'t'+t);L(p.uid,'t',t,await dbg(p),JSON.stringify(await p.evaluate(()=>[document.querySelector('.nySay')?.innerText||'',document.querySelector('.nyNum')?.innerText||'',document.querySelector('.ny')?.className])));if(closeAt&&t>=closeAt){await p.tap('.ny .nyTop .x');break;}}
 rep(p.uid+' show',await p.evaluate(()=>__h.take()));
}
const a=await mk('a','m','محمد');L('a in',a.code,'card',await card(a));
await full(a,[1,2,3.2,4.5,6,8,11,14,17,20,23,26,29,32,35]);
L('a home button',await a.evaluate(()=>!!document.querySelector('.nyHome.on')));await a.tap('.nyHome').catch(e=>L('home tap',String(e).slice(0,120)));await sl(1500);
L('a after',JSON.stringify(await a.evaluate(()=>[!!document.querySelector('.ny'),getComputedStyle(document.querySelector('#hud')).display])));await a.evaluate(()=>__h.take());await sl(3000);rep('a game after',await a.evaluate(()=>__h.take()));await shot(a,'after');
// رارا: بالعرض
const p2=await mk('b','f','رارا',a.code,true);L('b in card',await card(p2));
await full(p2,[1,4.5,8,12,17,21,26,31,34]);await p2.tap('.nyHome').catch(()=>{});await sl(1200);await shot(p2,'after');
// مرة تانية: مش بتظهر لوحدها، وبتتفتح من الإعدادات
await p2.reload();await p2.waitForFunction('window.__started',null,{timeout:120000,polling:100});const cont=await p2.evaluate(()=>{const x=document.querySelector('#btnResume,#btnContinue');return x?x.id:'';});L('b reload resume btn',cont);
await p2.evaluate(()=>{const x=[...document.querySelectorAll('#lobby button')].find(z=>/كمّل|ادخل|بيتنا/.test(z.textContent)&&z.offsetParent);x&&x.click();});
await p2.waitForFunction(()=>window.__g&&(typeof __g.me==='function'?__g.me():__g.me)?.model,null,{timeout:60000,polling:200}).catch(()=>L('b re-enter failed'));await sl(9000);
L('b second entry card (want 0)',await p2.evaluate(()=>document.querySelector('.ny')?1:0));await shot(p2,'second');
await p2.evaluate(()=>{document.querySelector('#modal').classList.add('hide');document.querySelector('#btnSettings').click();});await sl(600);L('settings row',await p2.evaluate(()=>{const x=document.querySelector('#btnNY');return x&&!x.classList.contains('hide')?x.innerText:'hidden';}));await shot(p2,'settings');
await p2.evaluate(()=>document.querySelector('#btnNY').click());L('replay card',await card(p2));await shot(p2,'replay');await p2.tap('.nyCard .no');await sl(1200);L('after no',await p2.evaluate(()=>document.querySelector('.ny')?1:0));
L('ERRORS',errs);for(const c of b.contexts())for(const p of c.pages())L(p.uid,'errs',JSON.stringify(await p.evaluate(()=>localStorage.getItem('beitna_errs'))));await b.close();
