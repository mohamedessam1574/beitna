const sl=ms=>new Promise(r=>setTimeout(r,ms)),w=async(f,n=160)=>{for(let i=0;i<n;i++){const v=f();if(v)return v;await sl(250);}return null;},$=s=>document.querySelector(s);
await w(()=>window.__started||window.__failed,240);await sl(1500);
if($('#hud').classList.contains('hide')){$('#pName').value='تجربة';$('#pName').dispatchEvent(new Event('input',{bubbles:true}));$('#btnCreate').click();}
await sl(6000);
if(!window.__lab){window.__lab=[];const s=document.createElement('script');s.type='module';s.textContent=`
const L=window.__lab,b=new URL('js/',document.baseURI).href;try{
const of=window.fetch;window.fetch=async(...a)=>{const u=String(a[0]&&a[0].url||a[0]),r=await of(...a);if(/appcheck/i.test(u)){if(r.ok)L.push('proof ok');else r.clone().text().then(t=>L.push('proof '+r.status+' '+t.replace(/\\s+/g,' ').slice(0,160)));}return r;};
const au=await import(b+'audio.js?v=252'),ai=await import(b+'ai.js?v=252'),cf=await import(b+'config.js?v=252');ai.wire(au);const params=new URLSearchParams(location.search),S={};
const ctx={config:cf.firebaseConfig,key:cf.aiKey,params,store:{get:(k,d)=>k in S?S[k]:d,set:(k,v)=>{S[k]=v;}},esc:x=>x,sfx(){},toast(){},mobile:true,myG:()=>'m',myName:()=>'تجربة',mateName:()=>'',kidName:()=>'إيلين',code:()=>'',facts:()=>[],place:()=>'home',ear:{id:null,f:null},far:()=>v=>L.push('far '+v.k+' a='+(v.a?v.a.length:'-')+' b='+v.b)};
const ui=ai.start(ctx);ui.show(ai.sample('maid',ctx));let mx=0;setInterval(()=>{const l=au.voiceLevel('try');if(l>mx){mx=l;window.__mx=l;}},50);window.__st=()=>au.audioDbg().st;}catch(e){L.push('ERR '+e.message);}`;document.head.appendChild(s);}
await w(()=>{const l=$('[role=log]');return l&&l.children.length>=1;},120);await sl(7000);
return JSON.stringify({ver:window.__VER,ua:navigator.userAgent.slice(-60),lab:window.__lab,level:window.__mx,ctx:window.__st&&window.__st(),log:$('[role=log]')?.innerText,room:$('.aic')?.innerText});
