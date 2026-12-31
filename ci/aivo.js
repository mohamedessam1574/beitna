const sl=ms=>new Promise(r=>setTimeout(r,ms)),w=async(f,n=160)=>{for(let i=0;i<n;i++){const v=f();if(v)return v;await sl(250);}return null;},$=s=>document.querySelector(s);
await w(()=>window.__started||window.__failed,240);await sl(1500);
if($('#hud').classList.contains('hide')){$('#pName').value='تجربة';$('#pName').dispatchEvent(new Event('input',{bubbles:true}));$('#btnCreate').click();}
await w(()=>{const l=$('[role=log]');return l&&l.children.length>=1;},160);await sl(4000);
return JSON.stringify({ver:window.__VER,ua:navigator.userAgent.slice(-60),log:$('[role=log]')?.innerText,room:$('.aic')?.innerText,snd:(window.__snd||[]).filter(x=>x[0]==='vox').slice(0,6)});
