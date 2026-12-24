const sl=ms=>new Promise(r=>setTimeout(r,ms)),w=async(f,n=160)=>{for(let i=0;i<n;i++){const v=f();if(v)return v;await sl(250);}return null;};
const F=window.fetch;window.fetch=(u,o)=>String(u)==='/beitna/'?Promise.reject(new Error('test')):F(u,o);
await w(()=>window.__started||window.__failed,240);const $=s=>document.querySelector(s),o={ver:window.__VER,fail:window.__failed};
o.instHidden=$('#btnInstall').classList.contains('hide');
if(!$('#savedHouse').classList.contains('hide')){$('#btnRejoin').click();o.re=1;}
else{$('#pName').value='اي حد';$('#joinCode').value='@CODE@';$('#btnJoin').click();await w(()=>$('.who')||!$('#hud').classList.contains('hide'));o.who=[...document.querySelectorAll('.who')].map(x=>x.textContent.trim());const b=[...document.querySelectorAll('.who')].find(x=>x.textContent.includes('تجربة'));if(b)b.click();}
o.house=!!(await w(()=>!$('#hud').classList.contains('hide')));await sl(4000);
o.uid=(window.__g&&__g.net&&__g.net.uid||'').slice(0,5);o.name=JSON.parse(localStorage.beitna_profile).name;o.coins=$('#stCoins b').textContent;
try{if(navigator.audioSession)navigator.audioSession.type='play-and-record';}catch(e){}
try{const s=await Promise.race([navigator.mediaDevices.getUserMedia({audio:true}),sl(8000).then(()=>{throw new Error('no answer')})]);o.mic=s.getAudioTracks()[0].label||'ok';const r=new MediaRecorder(s);o.rec=await new Promise(z=>{r.ondataavailable=e=>z(e.data.size+' '+e.data.type);r.start();setTimeout(()=>r.stop(),1200);});s.getTracks().forEach(t=>t.stop());}catch(e){o.mic='ERR '+e.name+' '+e.message;}
try{const a=new AudioContext();o.audio0=a.state;await Promise.race([a.resume(),sl(1500)]);o.audio=a.state;a.close();}catch(e){o.audio=String(e);}
try{await navigator.clipboard.writeText('x');o.clip='ok';}catch(e){o.clip=e.name;}
o.vv=[innerWidth,innerHeight,screen.width,screen.height];const d=document.createElement('div');d.style.cssText='position:fixed;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';document.body.append(d);const g=getComputedStyle(d);o.safe=[g.paddingTop,g.paddingBottom];d.remove();
try{const load=()=>new Promise((r,x)=>{if(window.YT&&YT.Player)return r();const p=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{p&&p();r();};const e=document.createElement('script');e.src='https://www.youtube.com/iframe_api';e.onerror=x;document.head.append(e);setTimeout(x,12000);});
await load();const f=document.createElement('iframe');f.id='yy';f.allow='autoplay; encrypted-media';f.referrerPolicy='strict-origin-when-cross-origin';f.style.cssText='position:fixed;left:20px;top:200px;width:320px;height:190px;z-index:99';f.src='https://www.youtube.com/embed/aqz-KE-bpKQ?enablejsapi=1&autoplay=1&mute=1&playsinline=1&controls=1&origin='+encodeURIComponent(location.origin);document.body.append(f);
o.yt=[];const P=new YT.Player(f,{events:{onReady:()=>o.yt.push('ready'),onStateChange:e=>o.yt.push('s'+e.data),onError:e=>o.yt.push('err'+e.data)}});await sl(13000);try{o.ytT=P.getCurrentTime();}catch(e){}}catch(e){o.yt='X '+(e&&e.message);}
let n=0,t=performance.now();await new Promise(z=>{const f=()=>{n++;performance.now()-t<3000?requestAnimationFrame(f):z();};f();});o.fps=Math.round(n/3);
return JSON.stringify(o);
