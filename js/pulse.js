// 🫀 نبض اللعبة (نسخة 174): حارس في خيط لوحده بياخد إشارة كل ثانية. لو اللعبة سكتت أكتر من 4 ثواني وهي قدامك، بيكتب كانت بتعمل إيه ووقفت قد إيه،
// عشان لو حصلت تعليقة تاني نعرف سببها بدل ما نخمّن. كله على الموبايل نفسه ومفيش حاجة بتتبعت.
const SRC = `let last=0,vis=false,crumb='',rec=null;const db=()=>new Promise((r,j)=>{const q=indexedDB.open('beitna-pulse',1);q.onupgradeneeded=()=>q.result.createObjectStore('h',{keyPath:'t'});q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);});
const put=v=>db().then(d=>{const s=d.transaction('h','readwrite').objectStore('h');s.put(v);const c=s.count();c.onsuccess=()=>{if(c.result>20){const k=s.openCursor();k.onsuccess=()=>k.result&&k.result.delete();}};}).catch(()=>{});
onmessage=e=>{const m=e.data;const now=Date.now();if(rec){rec.ms=now-rec.t;rec.back=1;put(rec);rec=null;}last=now;vis=m.v;crumb=m.c;};
setInterval(()=>{const now=Date.now();if(!vis||!last)return;const g=now-last;if(g>4000&&g<600000){if(!rec)rec={t:last,ms:g,c:crumb,back:0};if(g<30000){rec.ms=g;put(rec);}}},1000);`;
export function initPulse({ crumb }) {
  let w = null; try { w = new Worker(URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' }))); w.onerror = () => { w = null; }; } catch { return; }
  const ping = () => { if (!w) return; let c = ''; try { c = crumb(); } catch { } try { w.postMessage({ v: !document.hidden, c }); } catch { w = null; } };
  setInterval(ping, 1000); document.addEventListener('visibilitychange', ping); addEventListener('pagehide', () => { try { w && w.postMessage({ v: false, c: '' }); } catch { } }); ping();
}
export const pulseLog = () => new Promise(r => { try { const q = indexedDB.open('beitna-pulse', 1); q.onupgradeneeded = () => q.result.createObjectStore('h', { keyPath: 't' }); q.onerror = () => r([]); q.onsuccess = () => { const a = q.result.transaction('h').objectStore('h').getAll(); a.onsuccess = () => r(a.result || []); a.onerror = () => r([]); }; } catch { r([]); } });
