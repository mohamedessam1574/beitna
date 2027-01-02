window.P=ms=>new Promise(r=>setTimeout(r,ms));window.V3=__g.THREE.Vector3;
window.F=(()=>{const el=()=>document.querySelector('.ck');const ev=(t,x,y)=>el()&&el().dispatchEvent(new PointerEvent(t,{pointerId:5,clientX:x,clientY:y,bubbles:true,cancelable:true}));
const px=(o,x,y,z)=>{const v=o.localToWorld(new V3(x,y,z)).project(__g.chores.camera());return [(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight];};
return {ev,px,el,async path(L,ms=16){ev('pointerdown',...L[0]);for(const q of L.slice(1)){await P(ms);ev('pointermove',...q);}await P(ms);ev('pointerup',...L[L.length-1]);},async tap(x,y){ev('pointerdown',x,y);await P(50);ev('pointerup',x,y);}};})();
document.body.insertAdjacentHTML('beforeend','<style>#toast{display:none!important}</style>');
// washing: rub in a spiral, rinse left-right
window.DISH=async(max=9,stop)=>{const M=__g.chores._t.mod('dishes'),T=M._t;let n=0;const t0=performance.now();while(F.el()&&!document.querySelector('.ck-end')&&n<max*6){const B=T.B;if(!B||!B.cur||!['scrub','rinse'].includes(B.ph)){await P(60);continue;}n++;const D=T.KIND[B.cur.k],G=M.obj(),c=B.cur.g.position;const [cx,cy]=F.px(G,c.x,c.y,c.z),[ex]=F.px(G,c.x+(D.h?D.h/2:D.r),c.y,c.z),R=Math.abs(ex-cx);const L=[];
 if(B.ph==='scrub'){const N=110;for(let i=0;i<N;i++){const a=i*.3,r=R*(D.h?.95:.92)*Math.sqrt((i+.5)/N);L.push(D.h?[cx+Math.sin(i*.6)*R*.9,cy+16+Math.sin(i*.13)*R*.3]:[cx+Math.cos(a)*r,cy+16+Math.sin(a)*r*.93]);}}
 else {for(let i=0;i<46;i++)L.push(D.h?[cx+Math.sin(i*.35)*R*.9,cy+i*2.2]:[cx+Math.sin(i*.42)*R*.95,cy+Math.sin(i*.137)*R*1.7]);}
 await F.path(L,16);if(stop&&stop(T.B))return 'stopped';}
 return JSON.stringify({n,sec:Math.round((performance.now()-t0)/1000),end:document.querySelector('.ck-end')?.textContent,E:T.B&&T.B.E.map(x=>+x.toFixed(3))});};
return 1
