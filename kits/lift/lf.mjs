// two real players carry test. node lf.mjs ENG PORT
import fs from 'fs';import * as pw from 'playwright';const [,,eng,port]=process.argv;const sl=ms=>new Promise(r=>setTimeout(r,ms));fs.mkdirSync('out',{recursive:true});
const b=await pw[eng].launch({headless:process.platform!=='linux',args:eng==='chromium'?process.platform==='linux'?['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--headless=new']:[]});
const LX=process.platform==='linux',T0=Date.now(),log=(...a)=>console.log(eng,((Date.now()-T0)/1000).toFixed(0)+'s',...a);
async function player(uid,g,name,model,code,vp){const cx=await b.newContext({viewport:vp,deviceScaleFactor:process.platform==='linux'?1:2,isMobile:true,hasTouch:true});const p=await cx.newPage();p.uid=uid;p.on('pageerror',e=>log('ERR',uid,String(e.stack||e).slice(0,300)));p.on('console',m=>{if(/warn|error/.test(m.type())&&/lift/.test(m.text()))log('con',uid,m.text().slice(0,300));});
 await p.addInitScript(fs.readFileSync(new URL('hook.js',import.meta.url),'utf8'));await p.addInitScript(fs.readFileSync(new URL('rec.js',import.meta.url),'utf8'));
 await p.addInitScript(([g,name,model,LX])=>{if(!localStorage.getItem('_i')){localStorage.setItem('_i',1);localStorage.setItem('beitna_installed','true');localStorage.setItem('beitna_profile',JSON.stringify({name,g,look:{model,outfit:'home'}}));localStorage.setItem('beitna_gfx',JSON.stringify(LX?'normal':'high'));}},[g,name,model,LX]);
 await p.goto(`http://127.0.0.1:${port}/index.html?local&uid=${uid}&rig&hour=16&noerr&fixdpr`,{waitUntil:'domcontentloaded'});await p.waitForFunction('window.__started',null,{timeout:120000});await sl(1500);
 await p.evaluate(c=>{if(c){document.querySelector('#joinCode').value=c;document.querySelector('#btnJoin').click();}else document.querySelector('#btnCreate').click();},code||'');
 await p.waitForFunction(()=>window.__g&&__g.me()?.model,null,{timeout:120000});p.code=await p.evaluate(()=>{setInterval(()=>{const m=document.querySelector('#modal');if(!m.classList.contains('hide'))m.classList.add('hide')},300);window.P=ms=>new Promise(r=>setTimeout(r,ms));return document.querySelector('#hudCode').textContent;});return p;}
const ev=(p,c)=>p.evaluate(c=>(async()=>{const r=await (0,eval)('(async()=>{'+c+'})()');return r===undefined?null:r;})(),c).catch(e=>'EVERR '+c.slice(0,50)+String(e).slice(0,200));
const shot=(p,n)=>p.screenshot({path:`out/${eng}_${n}.jpg`,type:'jpeg',quality:80}).catch(e=>log('shot',String(e).slice(0,80)));
const A=await player('a','m','محمد','rb_m_1',null,{width:390,height:780}),B=await player('b','f','رارا','rb_f_1',A.code,{width:812,height:375});log('in',A.code);await sl(6000);
const ST=`const D=__g.api.lift.dbg(),o=[...__g.others.values()][0],m=__g.me(),c=o.char,f=v=>[v.x.toFixed(2),v.y.toFixed(2),v.z.toFixed(2)].join();return JSON.stringify([__g.api.lift.role,D.holding,D.L&&D.L.dn&&D.L.dn.k,m.mode,f(m.pos),c.mode,f(c.pos)])`;
const st=async l=>log(l,'A',await ev(A,ST),'B',await ev(B,ST));
const both=(n)=>Promise.all([shot(A,'a_'+n),shot(B,'b_'+n)]);
const fps=async l=>{for(const p of [A,B]){const F=await p.evaluate(()=>__h.take());const g=F.slice(1).map(x=>x[1]).sort((a,b)=>a-b);if(!g.length)continue;const T=g.reduce((a,b)=>a+b,0);log('fps',l,p.uid,(g.length/T*1000).toFixed(1),'p95',Math.round(g[Math.floor(g.length*.95)]),'max',Math.round(g[g.length-1]));}};
const wait=(p,c,ms=15000)=>ev(p,`const t=Date.now();while(Date.now()-t<${ms}){if(${c})return Date.now()-t;await P(50);}return 'TIMEOUT '+document.querySelector('#toast').textContent`);
const put=async(ax,az,bx,bz)=>{await ev(A,`__g.goIdle();__g.me().place(${ax},${az},0);__g.goIdle()`);await ev(B,`__g.goIdle();__g.me().place(${bx},${bz},0);__g.goIdle()`);await sl(1500);};
const zoom=(p,az,el,d,y=1)=>ev(p,`__g.setFollow(false);const m=__g.me().pos;window.__zi&&clearInterval(__zi);window.__zi=setInterval(()=>{const m=__g.me().pos;__g.controls.minDistance=.3;__g.controls.target.set(m.x,${y},m.z);__g.camera.position.set(m.x+Math.sin(${az})*Math.cos(${el})*${d},${y}+Math.sin(${el})*${d},m.z+Math.cos(${az})*Math.cos(${el})*${d});},15)`);
const lift=async(via)=>{if(via==='menu')log('emote btn',await ev(A,`document.querySelector('#btnEmotes').click();await P(300);document.querySelector('#emotes [data-more]').click();await P(200);const x=document.querySelector('#emotes [data-e=lift]');const r=x&&!x.classList.contains('hide');return r+' B:'`),await ev(B,`document.querySelector('#btnEmotes').click();await P(300);const x=document.querySelector('#emotes [data-e=lift]');const r=!x.classList.contains('hide');document.querySelector('#btnEmotes').click();return String(r)`));
 if(via==='menu'){await shot(A,'a_menu');await ev(A,`document.querySelector('#emotes [data-e=lift]').click()`);}else await ev(A,`const it=__g.world.items.mate;__g.useItem(it,it.actions.find(a=>a.lft))`);
 log('hold after',await wait(A,'__g.api.lift.dbg().holding'));};
await put(-3,8.8,-1.9,8.8);await A.evaluate(()=>__h.take());await B.evaluate(()=>__h.take());
await zoom(A,.6,.22,3.4);await zoom(B,-1,.22,3.4);
await ev(A,`const it=__g.world.items.mate;window.__l=it.actions.map(a=>a.label).join('|');`);
const lp=lift();for(let i=0;i<9;i++){await sl(380);await both('lift'+i);}await lp;await st('lifted');await both('hold');await fps('lift');
await ev(B,`dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));await P(900);dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));__g.api.lift.tap('mate',0,0)`);await both('kick');await st('her joystick');
await ev(A,`__g.api.lift._t.spin()`);for(let i=0;i<4;i++){await sl(500);await both('spin'+i);}
await sl(1200);await ev(A,`dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));await P(2500);dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))`);await sl(500);await st('walk');await fps('walk');
// her button: short press then 3 s with a real finger
await ev(B,`clearInterval(__zi);__g.setFollow(true)`);await ev(A,`clearInterval(__zi);__g.setFollow(true)`);
const bx=await ev(B,`const r=document.querySelector('.liftbtn').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')?.className]`);log('btn',JSON.stringify(bx));
await B.touchscreen.tap(bx[0],bx[1]);await sl(400);log('after tap',await ev(B,`return __g.api.lift.on+' '+document.querySelector('#toast').textContent`));
await ev(B,`const b=document.querySelector('.liftbtn');b.dispatchEvent(new PointerEvent('pointerdown',{pointerId:9,bubbles:true,pointerType:'touch'}))`);await sl(1500);await both('press');log('freed',await wait(B,'!__g.api.lift.on',6000),'A',await wait(A,'!__g.api.lift.on',6000));await st('floor');await both('floor');
await put(-1.9,3,-1,3);await sl(14000);await lift('menu');await both('ui');
await ev(A,`__g.api.lift._t.goLay('bed')`);await sl(2500);await both('door');await wait(A,'__g.api.lift.dbg().L&&__g.api.lift.dbg().L.dn',25000);await zoom(A,1.2,.45,3.2);await zoom(B,1.2,.45,3.2);for(let i=0;i<5;i++){await both('bed'+i);await sl(300);}await sl(2500);await st('bed');await both('bedend');
await ev(B,`dispatchEvent(new KeyboardEvent('keydown',{code:'KeyS'}));await P(500);dispatchEvent(new KeyboardEvent('keyup',{code:'KeyS'}))`);await sl(1800);await st('up');
await put(-4.6,4.6,-3.8,4.9);await sl(20000);await lift();await ev(A,`__g.api.lift._t.goLay('sofa')`);await wait(A,'!__g.api.lift.on',25000);await sl(2000);await st('sofa');await both('sofa');
await put(-3,8.8,-1.9,8.8);await sl(16000);await lift();await fps('all');await A.close();log('he left -> free after',await wait(B,'!__g.api.lift.on',15000));await sl(1000);log('B',await ev(B,`return __g.me().mode+' '+__g.me().pos.x.toFixed(2)`));await shot(B,'b_left');
log('errs',await ev(B,`return JSON.stringify((window.__gl&&__gl.errs||[]).slice(0,6))`));await b.close();process.exit(0);
