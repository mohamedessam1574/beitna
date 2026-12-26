const sl=ms=>new Promise(r=>setTimeout(r,ms)),t0=performance.now();for(let i=0;i<200&&!(window.__started||window.__failed);i++)await sl(250);
const $=s=>document.querySelector(s),o=[];if(!$('#savedHouse').classList.contains('hide'))$('#btnRejoin').click();for(let i=0;i<100&&$('#hud').classList.contains('hide');i++)await sl(300);
setInterval(()=>{const m=$('#modal');if(!m.classList.contains('hide'))m.classList.add('hide');},300);const till=async s=>{while(performance.now()-t0<s*1000)await sl(200);};
const snap=n=>{const a=auditS();const c=getComputedStyle(document.getElementById('__sa'));o.push(n+' '+innerWidth+'x'+innerHeight+' safe '+[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft].join(' ')+' '+a);};
snap('start');const T=window.__marks||[@MARKS@];for(let i=0;i<T.length;i++){await till(T[i]);snap('t'+T[i]);}
return o.join('\n');
