window.F=(()=>{const el=()=>document.querySelector('.ck');const ev=(t,x,y)=>el().dispatchEvent(new PointerEvent(t,{pointerId:5,clientX:x,clientY:y,bubbles:true,cancelable:true}));
const px=bx=>{const c=__g.api.kitchen.cut.camera(),v=T.G.localToWorld(new __g.THREE.Vector3(bx,(T.B.top||.03)*.5,0)).project(c);return (v.x*.5+.5)*innerWidth;};
return {ev,px,async tap(bx){const x=px(bx),y=innerHeight*.75;ev('pointerdown',x,y);await P(60);ev('pointerup',x,y);},
async drag(bx,ms=180){const x=px(bx),y=innerHeight*.6;ev('pointerdown',x,y);for(let i=1;i<=8;i++){await P(ms/8);ev('pointermove',x,y+i*12);}await P(40);ev('pointerup',x,y+96);},
async swipe(x0,x1,ms=260){const y=innerHeight*.6;ev('pointerdown',x0,y);for(let i=1;i<=12;i++){await P(ms/12);ev('pointermove',x0+(x1-x0)*i/12,y);}ev('pointerup',x1,y);},
async play(max=60,jit=0){let n=0;const t0=performance.now();while(n<max&&el()&&!document.querySelector('.ck-end')){if(!T.B||T.B.lock>0||T.auto||!T.B.D.s[T.B.st]){await P(40);continue;}const k=T.B.D.s[T.B.st][0];n++;
 if(k==='peel'){await F.swipe(innerWidth*.2,innerWidth*.85,200);await P(60);continue;}
 if(k==='mince'){await F.swipe(px(-.08),px(.08),700);await P(60);continue;}
 const g=T.next();const bx=g.x+(Math.random()-.5)*jit*g.t;n%2?await F.tap(bx):await F.drag(bx);await P(140);}
 return JSON.stringify({n,sec:Math.round((performance.now()-t0)/1000),end:!!document.querySelector('.ck-end'),txt:document.querySelector('.ck-end')?.textContent});}};})();
return 1
