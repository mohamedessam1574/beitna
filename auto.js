 const {VX,HZ,HW,isMain,laneOff,LOTS,signalAt,hasSignal,BUMPS}=await import('/js/city.js?v='+(document.querySelector('script[src*="main.js"]').src.split('v=')[1]));
 const W=a=>Math.atan2(Math.sin(a),Math.cos(a));let ti=null;
 window.__auto1=()=>{const s=T.st;if(!s||s.phase!=='drive')return;const S=s.S;let tgt=null,vm=11;const f={x:Math.sin(s.yaw),z:Math.cos(s.yaw)};
  const L=LOTS[s.dest];const pos=(ax,i,d,a)=>{const M=isMain(ax,i),o=laneOff(M,0)+(M?0:0);return ax==='v'?[VX[i]-d*o,a]:[a,HZ[i]+d*o];};
  const inl=s.x>L.rect.x0&&s.x<L.rect.x1&&s.z>L.rect.z0&&s.z<L.rect.z1;
  if(inl){vm=2.5;s.in.brk=1;s.in.gas=0;s.wheel=0;const bt=document.querySelector('.tr-act');if(bt&&!bt.classList.contains('hide')&&/سايس/.test(bt.textContent))bt.click();return;}
  if(!s.nav||!S)return;const q=s.nav.path.find(x=>x.t!=='S');if(!q)return;let ax=S.ax,i=S.i,d=S.d,a=S.a;const dist=q.ax===ax&&q.i===i?(q.a-a)*d:99;
  if(q.t==='P'&&q.ax===ax&&dist<9){tgt=[(L.rect.x0+L.rect.x1)/2,(L.rect.z0+L.rect.z1)/2];vm=3;}
  else if(q.ax===ax&&q.i===i&&dist<(q.t==='L'?6:9)&&q.t!=='P'){const k=s.nav.path.indexOf(q),nx=s.nav.path[k+1];const nax=ax==='v'?'h':'v';const nd=nx?nx.d:1;const nk=q.k;tgt=pos(nax,nk,nd,(ax==='v'?VX[i]:HZ[i])+nd*13);vm=4;}
  else {const la=a+d*Math.max(7,s.v*1.1);tgt=pos(ax,i,d,la);if(dist<30)vm=6;}
  const yw=Math.atan2(tgt[0]-s.x,tgt[1]-s.z);window.__want=W(yw-s.yaw);
  if(s.sig===0||s.sig===1){const st=s.lastStop&&s.lastStop.d;if(st>-1&&st<14)vm=Math.min(vm,Math.max(0,(st-1.2)*.6));}
  for(const b of BUMPS)if(b.ax===ax&&b.i===i){const g=(b.at-a)*d;if(g>-3&&g<12)vm=Math.min(vm,3.5);}
  const ob=[...T.traffic.cars,...T.traffic.live,...T.traffic.jay.filter(j=>j.st===1)];for(const c of ob){const dx=c.x-s.x,dz=c.z-s.z,g=dx*f.x+dz*f.z,l=Math.abs(dx*f.z-dz*f.x);if(g>0&&l<1.9&&g<16)vm=Math.min(vm,Math.max(0,(g-(c.len?c.len/2:1)-3.6)*.7));}
  s.in.gas=s.v<vm?1:0;s.in.brk=s.v>vm+.7||vm<.2?1:0;};