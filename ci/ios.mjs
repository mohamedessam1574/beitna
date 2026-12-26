// كيبورد الآيفون الحقيقي (سفاري في السيميوليتور): الكاميرا وحجم الشاشة وإنت بتكتب في الشات
import {spawn,execSync} from 'child_process';import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms)),O='out';fs.mkdirSync(O,{recursive:true});const log=(...a)=>{console.log(...a);fs.appendFileSync(O+'/ios.log',a.join(' ')+'\n');};
const dv=spawn('safaridriver',['-p','4999'],{stdio:'inherit'});await sl(2500);
const W=async(m,p,b)=>{const r=await fetch('http://127.0.0.1:4999'+p,{method:m,headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined});const j=await r.json();if(!r.ok)throw new Error(p+' '+JSON.stringify(j).slice(0,400));return j.value;};
const udid=process.env.UDID;let S;for(let i=0;i<4&&!S;i++)try{S=await W('POST','/session',{capabilities:{alwaysMatch:{browserName:'Safari',platformName:'iOS','safari:useSimulator':true,'safari:deviceUDID':udid}}});}catch(e){log('session',e.message);await sl(8000);}
const id=S.sessionId,E='element-6066-11e4-a52e-4f735466cecf',js=(s,...a)=>W('POST',`/session/${id}/execute/sync`,{script:s,args:a}),el=async q=>(await W('POST',`/session/${id}/element`,{using:'css selector',value:q}))[E];
const shot=n=>{try{execSync(`xcrun simctl io ${udid} screenshot --type=jpeg ${O}/${n}.jpg`,{stdio:'ignore'});}catch{}};
const st=()=>js("const c=__g.camera,t=__g.controls.target,o=__g.renderer.domElement,v=visualViewport,f=document.querySelector('#chatForm').getBoundingClientRect();return [innerWidth+'x'+innerHeight,'vv',Math.round(v.height)+'+'+Math.round(v.offsetTop),'sy',Math.round(scrollY),'cam',c.position.distanceTo(t).toFixed(2),c.position.y.toFixed(2),c.fov,c.aspect.toFixed(2),o.clientHeight,'form',Math.round(f.top)+'-'+Math.round(f.bottom),document.activeElement.id].join(' ')");
for(const [nm,port] of [['old',8101],['new',8102]]){try{
 await fetch(`http://127.0.0.1:${port}/__reset`);
 await W('POST',`/session/${id}/url`,{url:`http://localhost:${port}/?local&uid=a&rig&noerr&hour=15`});for(let i=0;i<100&&!await js('return !!window.__started');i++)await sl(500);
 await js("localStorage.setItem('beitna_profile',JSON.stringify({name:'محمد',g:'m',look:{model:'rb_m_1',outfit:'home'}}));localStorage.setItem('beitna_installed','true')");await W('POST',`/session/${id}/refresh`,{});for(let i=0;i<100&&!await js('return !!window.__started');i++)await sl(500);
 await js("document.querySelector('#btnCreate').click()");for(let i=0;i<120&&!await js("return !!(window.__g&&__g.me()&&__g.me().model)");i++)await sl(500);await sl(6000);await js("document.querySelector('#modal').classList.add('hide')");
 await js("const g=__g,t=g.controls.target;g.controls.minDistance=0;g.camera.position.set(t.x+1,t.y+3.2,t.z+4.6)");await sl(4000);log(nm,'before',await st());shot(nm+'-1');
 await W('POST',`/session/${id}/element/${await el('#btnChat')}/click`,{});await sl(800);const I=await el('#chatInput');await W('POST',`/session/${id}/element/${I}/click`,{});
 for(let i=0;i<4;i++){await sl(700);log(nm,'focus',await st());}shot(nm+'-2');
 for(const w of ['ازيك ','عامل ','اي ']){await W('POST',`/session/${id}/element/${I}/value`,{text:w});await sl(600);log(nm,'type',await st());}shot(nm+'-3');
 await js("document.getElementById('chatForm').requestSubmit()");for(let i=0;i<4;i++){await sl(900);log(nm,'sent',await st());}shot(nm+'-4');
 await js("document.activeElement.blur()");await sl(2500);log(nm,'blur',await st());shot(nm+'-5');
 // دوسة مطوّلة على البيت، وعلى كود البيت
 const press=async(x,y)=>{await W('POST',`/session/${id}/actions`,{actions:[{type:'pointer',id:'f1',parameters:{pointerType:'touch'},actions:[{type:'pointerMove',duration:0,x:Math.round(x),y:Math.round(y)},{type:'pointerDown',button:0},{type:'pause',duration:1300},{type:'pointerUp',button:0}]}]});await sl(700);return js("const s=getSelection();return s.type+' '+s.toString().length");};
 for(const [x,y] of [[200,420],[200,560],[330,300]]){log(nm,'long',x,y,await press(x,y).catch(e=>e.message.slice(0,200)));}shot(nm+'-6');
 await js("getSelection().removeAllRanges();document.querySelector('#btnCode').click()");await sl(600);const cc=await js("const r=document.querySelector('.codebig').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]");log(nm,'code',await press(...cc).catch(e=>e.message.slice(0,200)));shot(nm+'-7');
 log(nm,'errs',JSON.stringify(await js("return localStorage.getItem('beitna_errs')")));
}catch(e){log(nm,'ERR',e.message);shot(nm+'-err');}}
await W('DELETE',`/session/${id}`).catch(()=>0);dv.kill();process.exit(0);
