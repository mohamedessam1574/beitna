// scene list shared by the GPU bench (runs in the page). each: [name, hour, enter(js), wait ms]
const nap=ms=>new Promise(r=>setTimeout(r,ms));
const at=(x,z)=>{const m=__g.me();m.clearPose&&m.clearPose();m.path=[];m.place(x,z,0);const c=__g.controls;c.target.set(x,c.target.y,z);__g.camera.position.set(x+4,9,z+9);__g.cam3&&__g.cam3.snap();};
const go=(x,z,ms)=>{at(x,z);let t0=performance.now();clearInterval(window.__wk);window.__wk=setInterval(()=>{const t=(performance.now()-t0)/1000;const a=t%4<2.2?0:(t%8<4?1.1:-1.1);__g.joy.active=true;__g.joy.x=Math.sin(a);__g.joy.y=-Math.cos(a);},50);};
const homeAt=async(x,z)=>{if(!__g.world.root.visible){__g.enterPlace('home');await nap(4500);}at(x,z);};
const mate=()=>{if(window.__pb)return;window.__pb=setInterval(()=>{const t=Date.now()/3000,m=__g.me().pos;__g.net.set('players/b',{on:true,name:'B',g:'f',look:{model:'rb_f_1',outfit:window.__of||'home'},x:+(m.x+1.4+Math.sin(t)*.4).toFixed(2),z:+(m.z+1+Math.cos(t)*.4).toFixed(2),ry:t%6,mode:'idle',place:window.__pl||'home',t:Date.now()});},200);};
const TR=()=>__g.trip;
window.SC={
 home:{f:async()=>{mate();await homeAt(-3,3);},w:6000},
 full:{f:async()=>{mate();await homeAt(-3,3);__g.net.set('maid',{id:'tt',until:Date.now()+9e7,plan:'day',by:'x',off:null});__g.net.set('visit',{id:Date.now(),st:'ring',t:Date.now(),next:0,g:[{k:'friendM',n:'x',g:'m',m:'rb_m_2',dr:'coffee',hun:0,M:'x',F:'',X:'y'},{k:'friendF',n:'z',g:'f',m:'rb_f_2',dr:'tea',hun:0,M:'',F:'z',X:'y'}]});await nap(2500);const b=document.querySelector('[data-d="open"]');b&&b.click();},w:14000},
 walk:{f:async()=>{mate();await homeAt(-3,3);go(-1,4);},w:1500,end:()=>{clearInterval(window.__wk);__g.joy.x=__g.joy.y=0;__g.joy.active=false;}},
 bed:{f:()=>homeAt(-4.5,-2),w:3000},
 kitchen:{f:()=>homeAt(5.4,3),w:3000},
 near:{f:async()=>{await homeAt(-4,2);const m=__g.me().pos;__g.camera.position.set(m.x+1.4,2.2,m.z+3.2);},w:3000},
 fancy:{f:async()=>{window.__of='evening';const m=__g.me();m.setLook({...m.look,model:'rb_m_1',outfit:'suit'});await homeAt(-4,2);},w:7000},
 garden:{f:()=>homeAt(-3,10),w:4000},
 fair:{f:async()=>{window.__pl='fair';__g.enterPlace('fair');},w:9000},
 beach:{f:async()=>{window.__pl='beach';__g.enterPlace('beach');},w:8000},
 food:{f:async()=>{window.__pl='food';__g.enterPlace('food');},w:8000},
 cinema:{f:async()=>{window.__pl='cinema';__g.enterPlace('cinema');},w:8000},
 trip:{f:async()=>{window.__pl='home';clearInterval(window.__pb);window.__pb=0;__g.net.set('players/b',null);if(!__g.world.root.visible){__g.enterPlace('home');await nap(4000);}__g.startTrip('beach');for(let i=0;i<300&&!(TR()&&TR().active&&TR().st&&TR().st.phase==='drive');i++)await nap(100);await nap(1500);const s=TR().st;Object.assign(s,{x:5.75,z:-20,yaw:Math.PI,v:8,cam:0,camJ:1});s.camYaw=undefined;s.in.brk=0;window.__iv=setInterval(()=>{const s=TR().st;if(!s)return;s.in.gas=s.v<9?1:0;if(s.z<-120){s.z=-20;s.x=5.75;s.yaw=Math.PI;}},30);},w:2500},
 rain:{f:async()=>{TR().st.wx=3;},w:6000},
 incar:{f:async()=>{TR().st.wx=1;TR().st.cam=1;TR().st.camJ=1;},w:4000,end:()=>{clearInterval(window.__iv);TR().finish&&TR().finish({});}},
 race:{f:async()=>{if(!__g.world.root.visible){__g.enterPlace('home');await nap(4000);}clearInterval(window.__pb);window.__pb=0;__g.net.set('players/b',null);await nap(500);__g.startRace();},w:9000},
 night:{f:async()=>{clearInterval(window.__pb);window.__pb=0;__g.net.set('players/b',null);await nap(500);__g.net.set('night',{m:{st:'on',id:Math.random().toString(36).slice(2,9),ch:1,t:__g.net.now(),by:'a',pl:{a:1},two:0}});for(let i=0;i<200&&!(window.__N&&__N.went&&__N.S&&__N.S.ch);i++)await nap(150);},w:9000},
};
window.GPU=(n=6)=>{const r=__g.renderer,gl=r.getContext(),sc=__g.scene,cam=__g.camera,px=new Uint8Array(4),raf=window.requestAnimationFrame;
 const one=sh=>{const t=performance.now();for(let i=0;i<n;i++){r.shadowMap.needsUpdate=sh;r.info.render.frame++;r.render(sc,cam);}gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return (performance.now()-t)/n;};
 const med=sh=>{one(sh);const a=[];for(let i=0;i<5;i++)a.push(one(sh));a.sort((x,y)=>x-y);return +a[2].toFixed(2);};
 const o={still:med(false),shadow:med(true),calls:r.info.render.calls,tri:r.info.render.triangles,w:gl.drawingBufferWidth};
 const {width:w,height:h}=r.domElement;return o;};
