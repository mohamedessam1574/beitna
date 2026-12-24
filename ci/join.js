const sl=ms=>new Promise(r=>setTimeout(r,ms)),w=async(f,n=160)=>{for(let i=0;i<n;i++){const v=f();if(v)return v;await sl(250);}return null;};
const F=window.fetch;window.fetch=(u,o)=>String(u)==='/beitna/'?Promise.reject(new Error('test')):F(u,o);
await w(()=>window.__started||window.__failed,240);const $=s=>document.querySelector(s),o={ver:window.__VER,fail:window.__failed};
o.instHidden=$('#btnInstall').classList.contains('hide');
if(!$('#savedHouse').classList.contains('hide')){$('#btnRejoin').click();o.re=1;}
else{$('#pName').value='اي حد';$('#joinCode').value='@CODE@';$('#btnJoin').click();await w(()=>$('.who')||!$('#hud').classList.contains('hide'));o.who=[...document.querySelectorAll('.who')].map(x=>x.textContent.trim());const b=[...document.querySelectorAll('.who')].find(x=>x.textContent.includes('تجربة'));if(b)b.click();}
o.house=!!(await w(()=>!$('#hud').classList.contains('hide')));await sl(4000);
o.uid=(window.__g&&__g.net&&__g.net.uid||'').slice(0,5);o.name=JSON.parse(localStorage.beitna_profile).name;o.coins=$('#stCoins b').textContent;
try{const s=await Promise.race([navigator.mediaDevices.getUserMedia({audio:true}),sl(8000).then(()=>{throw new Error('no answer')})]);o.mic=s.getAudioTracks()[0].label||'ok';const r=new MediaRecorder(s);o.rec=await new Promise(z=>{r.ondataavailable=e=>z(e.data.size+' '+e.data.type);r.start();setTimeout(()=>r.stop(),1200);});s.getTracks().forEach(t=>t.stop());}catch(e){o.mic='ERR '+e.name+' '+e.message;}
try{const a=new AudioContext();o.audio0=a.state;await Promise.race([a.resume(),sl(1500)]);o.audio=a.state;a.close();}catch(e){o.audio=String(e);}
try{await navigator.clipboard.writeText('x');o.clip='ok';}catch(e){o.clip=e.name;}
o.vv=[innerWidth,innerHeight,screen.width,screen.height];const d=document.createElement('div');d.style.cssText='position:fixed;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';document.body.append(d);const g=getComputedStyle(d);o.safe=[g.paddingTop,g.paddingBottom];d.remove();
try{__g.setTV(true);await sl(14000);const f=document.querySelector('#tvbox iframe');o.tv=f?f.src.slice(0,60):'none';o.yt=!!(window.YT&&YT.Player);let st=null;if(f){const p=await new Promise(z=>{const h=e=>{try{const m=JSON.parse(e.data);if(m.info&&m.info.playerState!==undefined)z(m.info.playerState);if(m.event==='onError')z('err'+m.info);}catch{}};addEventListener('message',h);f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'*');setTimeout(()=>z('?'),6000);});st=p;}o.tvState=st;}catch(e){o.tv=String(e);}
let n=0,t=performance.now();await new Promise(z=>{const f=()=>{n++;performance.now()-t<3000?requestAnimationFrame(f):z();};f();});o.fps=Math.round(n/3);
return JSON.stringify(o);
