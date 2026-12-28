const sl=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<120&&!window.__started&&!window.__failed;i++)await sl(250);
const a=document.createElement('a');a.href='https://www.instagram.com/';a.target='_blank';a.rel='noopener noreferrer';a.textContent='LINK';a.id='lkt';a.style.cssText='position:fixed;inset:0;z-index:99;background:#e2574c;color:#fff;font-size:40px;display:grid;place-items:center';
document.body.appendChild(a);if(window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.beitna){await sl(3000);a.click();await sl(3000);}
return JSON.stringify({ver:window.__VER,here:location.href,vis:document.visibilityState,ua:navigator.userAgent.slice(-30)});
