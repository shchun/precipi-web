/* global Mission */
window.FlightView=(()=>{
 const $=id=>document.getElementById(id), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function canvas(id){const el=$(id),r=el.getBoundingClientRect(),d=devicePixelRatio||1;if(el.width!==Math.round(r.width*d)||el.height!==Math.round(r.height*d)){el.width=Math.round(r.width*d);el.height=Math.round(r.height*d);}const c=el.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,r.width,r.height);return [c,r.width,r.height];}
 let plumeExpansion=0;
 function flame(c,y,width,length,t){
  const flicker=1+.055*Math.sin(t*43)+.035*Math.sin(t*71),len=length*flicker;
  const spread=1+plumeExpansion*2.2;
  c.save();c.translate(0,y);
  // Broad translucent exhaust, then luminous blue sheath and white hot core.
  const halo=c.createRadialGradient(0,len*.23,1,0,len*.3,len*.65);
  halo.addColorStop(0,'rgba(255,205,140,.36)');halo.addColorStop(.35,'rgba(90,165,255,.18)');halo.addColorStop(1,'rgba(100,160,255,0)');
  c.globalCompositeOperation='screen';c.fillStyle=halo;c.fillRect(-len*.7,-width,len*1.4,len*1.5);c.globalCompositeOperation='source-over';
  for(let layer=0;layer<4;layer++){
   const half=width*(1-layer*.18),end=len*(1-layer*.16);
   const g=c.createLinearGradient(0,0,0,end);
   g.addColorStop(0,layer>1?'#fffff4':'rgba(215,231,255,.85)');
   g.addColorStop(.16,layer>1?'#fff9dc':'rgba(99,153,255,.8)');
   g.addColorStop(.5,layer>1?'rgba(201,219,255,.9)':'rgba(237,151,113,.55)');
   g.addColorStop(1,'rgba(255,140,90,0)');c.fillStyle=g;c.beginPath();
   c.moveTo(-half*.45,0);
   for(let i=1;i<=22;i++){const u=i/22,edge=half*(.45+Math.sin(u*Math.PI)*.55*spread)*(1-u*.65),noise=Math.sin(i*2.3-t*35)*half*.1*u;c.lineTo(-edge+noise,u*end);}
   for(let i=22;i>=1;i--){const u=i/22,edge=half*(.45+Math.sin(u*Math.PI)*.55*spread)*(1-u*.65),noise=Math.cos(i*2.8-t*32)*half*.1*u;c.lineTo(edge+noise,u*end);}
   c.closePath();c.fill();
  }
  // Shock cells in the merged supersonic plume.
  for(let i=0;i<7;i++){const u=(i+1)/9,yy=len*u,rr=width*(.32-i*.025);c.fillStyle=`rgba(233,240,255,${(.6-u*.45)*(.85+.15*Math.sin(t*30-i))})`;c.beginPath();c.moveTo(0,yy-rr*1.6);c.lineTo(rr,yy);c.lineTo(0,yy+rr*1.6);c.lineTo(-rr,yy);c.fill();}
  // Moving wisps travel with simulation time, so pause freezes the plume too.
  for(let i=0;i<16;i++){const u=((t*(1.4+i*.025)+i*.618)%1+1)%1,xx=Math.sin(i*8.3+t*2)*width*u*spread;c.fillStyle=`rgba(180,206,255,${(1-u)*.13})`;c.beginPath();c.ellipse(xx,u*len,width*(.12+u*.25),len*.045,0,0,Math.PI*2);c.fill();}
  c.restore();
 }
 function body(c,x,y,scale,ship,angle,engine,t){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);const h=ship?100:140,w=22;
  if(engine.active){const power=engine.throttle,cluster=ship?1:Math.sqrt(engine.active/33);flame(c,h/2,w*(ship?.85:1.35)*(.45+.55*cluster),(ship?150:290)*(.35+.65*power)*(.5+.5*cluster),t);}
  const metal=c.createLinearGradient(-w/2,0,w/2,0);metal.addColorStop(0,'#52667a');metal.addColorStop(.35,'#ebf3f7');metal.addColorStop(.65,'#a9bdca');metal.addColorStop(1,'#3d5063');c.fillStyle=metal;c.fillRect(-w/2,-h/2,w,h);
  if(ship){c.beginPath();c.moveTo(-w/2,-h/2);c.quadraticCurveTo(-10,-h*.7,0,-h*.85);c.quadraticCurveTo(10,-h*.7,w/2,-h/2);c.fill();c.fillStyle='#132332';c.fillRect(0,-h/2,w/2,h);c.fillStyle='#9db3c4';for(const side of [-1,1]){c.beginPath();c.moveTo(side*10,-32);c.lineTo(side*24,-14);c.lineTo(side*11,-8);c.fill();c.beginPath();c.moveTo(side*10,24);c.lineTo(side*25,48);c.lineTo(side*10,45);c.fill();}}
  else{c.fillStyle='#1c2b39';c.fillRect(-13,-h/2+8,26,7);c.fillRect(-16,-h/2+19,32,6);c.fillStyle='#8d9eaa';c.fillRect(-11,h/2-8,22,8);}
  c.strokeStyle='#3b5266';c.lineWidth=.5;for(let i=0;i<8;i++){const yy=-h/2+i*h/8;c.beginPath();c.moveTo(-11,yy);c.lineTo(11,yy);c.stroke();}c.restore();
 }
 function recovery(c,w,h,plan,kind,t,started){
  const state=Mission.sample(plan,kind,t),engine=Mission.engines(plan,kind,t,started),ship=kind==='ship';
  plumeExpansion=0;
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#428dca');sky.addColorStop(1,'#d4e9ee');c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.fillStyle='#619daa';c.fillRect(0,h*.87,w,h*.13);c.fillStyle='#7d8c70';c.fillRect(0,h*.93,w,h*.07);
  const ground=h*.91,range=Math.max(220,state.y*1.22),meters=(h*.72)/range,tx=w*.57;
  // A camera that starts wide, then tracks in to the tower for the actual catch.
  const towerHeight=145*meters,tw=Math.max(12,16*meters),towerX=tx+52*meters;
  c.fillStyle='#647989';c.fillRect(towerX,ground-towerHeight,tw,towerHeight);c.strokeStyle='#d0dce0';c.lineWidth=1.4;
  for(let i=0;i<9;i++){const yy=ground-i*towerHeight/9;c.strokeRect(towerX,yy-towerHeight/9,tw,towerHeight/9);c.beginPath();c.moveTo(towerX,yy);c.lineTo(towerX+tw,yy-towerHeight/9);c.stroke();}
  const armY=ground-80*meters,closed=state.done&&state.caught,closing=closed?1:clamp((110-state.y)/30,0,.9);
  c.strokeStyle=closed?'#61f3c3':'#5d7586';c.lineWidth=Math.max(3,5*meters);c.beginPath();c.moveTo(towerX+tw*.5,armY);c.lineTo(tx-(22-closing*14)*meters,armY-((1-closing)*5*meters));c.stroke();
  const scale=meters*(ship?.52:.48),x=tx+state.x*meters,y=ground-state.y*meters+24*scale;
  if(state.done&&!state.caught){c.strokeStyle='#ec8063';c.setLineDash([5,5]);c.lineWidth=1;c.beginPath();c.moveTo(tx-25*meters,armY);c.lineTo(tx+25*meters,armY);c.stroke();c.setLineDash([]);}
  body(c,x,y,scale,ship,0,engine,t);
  // Forward arm visually closes over the catch pins.
  c.strokeStyle=closed?'#9fffe0':'#8fa8b8';c.lineWidth=Math.max(2,3*meters);c.beginPath();c.moveTo(towerX+tw*.5,armY+4*meters);c.lineTo(tx+(closed?-8:-24)*meters,armY+4*meters);c.stroke();
  if(ship&&plan.booster.caught){const parked={active:0,throttle:0};body(c,w*.16,ground-33.6*meters,meters*.48,false,0,parked,t);c.fillStyle='#203e4b';c.font='12px monospace';c.fillText('S1 RECOVERED',w*.06,ground+17);}
  const phase=state.done?(state.caught?(ship?'2단 타워 포획 완료':'1단 타워 포획 완료'):'포획 중단 · '+plan[kind].reason):(ship?'2단 착륙 번 · 타워 최종 접근':'1단 착륙 번 · 타워 최종 접근');
  $('scenePhase').textContent=phase;
  $('sceneDetail').textContent=`${ship?'STARSHIP':'SUPER HEAVY'} / ALT ${state.y.toFixed(1)} m / VERTICAL ${state.vy.toFixed(1)} m/s / ${closed?'ENGINES OFF · SECURED':'TOWER CAMERA'}`;
  c.fillStyle='#244653';c.font='14px monospace';c.fillText(state.done?(state.caught?'CAPTURED / ENGINES OFF':'CATCH ABORTED'):'POWERED DESCENT / TOWER TRACKING',18,h-18);
 }
 function scene(plan,t,started){const [c,w,h]=canvas('launchScene'),sep=plan.separation,elapsed=t-sep,b=Mission.engines(plan,'booster',t,started),s=Mission.engines(plan,'ship',t,started),alt=Mission.sample(plan,'ship',t).y;
  if(t>=plan.returnTime){recovery(c,w,h,plan,'ship',t,started);return;}
  if(t>=plan.boosterStart&&t<plan.boosterStart+plan.booster.duration+10){recovery(c,w,h,plan,'booster',t,started);return;}
  const space=clamp(alt/80000,0,1);plumeExpansion=space;
  const mix=(day,night)=>Math.round(day*(1-space)+night*space);
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,`rgb(${mix(52,2)},${mix(147,5)},${mix(220,16)})`);
  g.addColorStop(1,`rgb(${mix(190,12)},${mix(224,29)},${mix(244,53)})`);c.fillStyle=g;c.fillRect(0,0,w,h);
  // Sunlit coastal launch site; thin clouds recede as the vehicle climbs.
  if(space<.85){c.save();c.globalAlpha=1-space/.85;const sun=c.createRadialGradient(w*.16,h*.2,2,w*.16,h*.2,h*.24);sun.addColorStop(0,'#fffef4');sun.addColorStop(.08,'#ffffeac9');sun.addColorStop(1,'#ffffdd00');c.fillStyle=sun;c.fillRect(0,0,w,h);
   for(let i=0;i<9;i++){const x=((i*137.3+t*1.3)% (w+180))-90,yy=h*(.28+(i%3)*.16)+alt*.004;c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.ellipse(x,yy,55+(i%3)*25,8+i%4*3,0,0,Math.PI*2);c.fill();}c.restore();}
  c.fillStyle=`rgba(220,237,255,${clamp((space-.4)/.6,0,1)*.8})`;for(let i=0;i<85;i++)c.fillRect((i*139.7)%w,(i*61.3)%h,1+(i%3)*.3,1+(i%3)*.3);
  c.fillStyle=space<.3?'#438eaa':'#1b5267';c.beginPath();c.ellipse(w*.35,h+150+space*80,w*1.2,210,0,Math.PI,Math.PI*2);c.fill();c.strokeStyle='#9eeeff66';c.lineWidth=7;c.stroke();
  if(t<sep){const lift=clamp(t/14,0,1),base=h*.76,ry=base-lift*h*.22,scale=Math.min(w/600,h/650),angle=clamp(t/sep,0,1)*.28;
   // Tower and pad recede below the tracking camera.
   const gy=h*.9+lift*h*.7;c.fillStyle='#6a8067';c.fillRect(0,gy,w,h);c.fillStyle='#abb8b9';c.fillRect(w*.5-42*scale,gy-5,w*.22,6);c.strokeStyle='#7b929f';c.lineWidth=5;c.strokeRect(w*.5+48*scale,gy-250*scale,24*scale,250*scale);c.lineWidth=1;for(let i=0;i<10;i++){c.beginPath();c.moveTo(w*.5+48*scale,gy-i*25*scale);c.lineTo(w*.5+72*scale,gy-(i+1)*25*scale);c.stroke();}
   if(started&&t<30){
    // Steam from the water deluge billows sideways across the launch pad.
    const fade=clamp(1-t/30,0,1);
    for(let i=0;i<50;i++){const age=((t*.38+i*.073)%1+1)%1,side=i%2?1:-1,x=w*.5+side*(18+age*(85+t*4)),yy=gy-age*65-(i%5)*6,rad=14+age*42;
     c.fillStyle=`rgba(${210+i%3*12},${218+i%3*9},${224+i%3*8},${fade*(1-age)*.55})`;c.beginPath();c.ellipse(x,yy,rad*1.55,rad*.7,side*age*.2,0,Math.PI*2);c.fill();}
    const glow=c.createRadialGradient(w*.5,gy,0,w*.5,gy,90*scale);glow.addColorStop(0,'rgba(255,218,130,.7)');glow.addColorStop(1,'rgba(255,160,60,0)');c.fillStyle=glow;c.fillRect(w*.5-100*scale,gy-100*scale,200*scale,200*scale);
   }
   c.save();c.translate(w*.5,ry);c.rotate(angle);body(c,0,0,scale,false,0,b,t);body(c,0,-120*scale,scale,true,0,s,t);c.restore();
  }else if(elapsed<45){const u=clamp(elapsed/45,0,1),scale=Math.min(w/650,h/650);body(c,w*(.5-u*.22),h*(.57+u*.12),scale,false,-u*1.8,b,t);body(c,w*(.5+u*.18),h*(.57-u*.28)-120*scale,scale,true,.28,s,t);if(elapsed<6){c.fillStyle=`rgba(255,190,110,${(1-elapsed/6)*.5})`;c.beginPath();c.arc(w*.5,h*.57-70*scale,15+elapsed*12,0,Math.PI*2);c.fill();}}
  else{
   const deorbit=plan.returnTime-1800,entry=t>=deorbit,flip=clamp((t-(plan.returnTime-60))/60,0,1);
   const angle=t<plan.orbitStart?1.1:entry?(Math.PI/2)*(1-flip):Math.PI/2;
   const craftScale=Math.min(1.15,w/540,h/360);
   if(entry&&flip<1){
    const heat=Math.sin(clamp((t-deorbit)/1740,0,1)*Math.PI)*.8;
    c.save();c.translate(w*.55,h*.43);c.rotate(angle);const glow=c.createRadialGradient(20,0,0,20,0,120*craftScale);glow.addColorStop(0,`rgba(255,180,100,${heat})`);glow.addColorStop(.5,`rgba(255,80,40,${heat*.5})`);glow.addColorStop(1,'rgba(255,50,20,0)');c.fillStyle=glow;c.fillRect(-150*craftScale,-150*craftScale,300*craftScale,300*craftScale);c.restore();
   }
   body(c,w*.55,h*.43,craftScale,true,angle,s,t);
   c.fillStyle=space>.6?'#9cb8c9':'#27465c';c.font='14px monospace';
   c.fillText(t<plan.orbitStart?'SHIP ASCENT / BOOSTER RETURN':entry?(flip>0?'LANDING FLIP / VERTICAL TRANSITION':'REENTRY / BELLY-FIRST DESCENT'):'ORBITAL COAST / ENGINES OFF',20,h-26);
   if(t>=plan.orbitStart){c.strokeStyle=entry?'#ffb77999':'#68e0d077';c.lineWidth=2;c.setLineDash([5,8]);c.beginPath();c.moveTo(w*.17,h*.5);c.quadraticCurveTo(w*.5,h*(entry?.5:.23),w*.86,h*(entry?.78:.4));c.stroke();c.setLineDash([]);}
  }
  $('scenePhase').textContent=!started?'발사 준비 · 결합 상태':t<sep-4?'33기 점화 · 결합 상승':t<sep?'핫 스테이징 · 2단 엔진 점화':elapsed<45?'단 분리 · 부스터 플립':Mission.sample(plan,'ship',t).phase;
  $('sceneDetail').textContent=`T+ ${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')} / 분리 ${Math.floor(sep/60)}:${String(sep%60).padStart(2,'0')}${sep===420?' · 가상 연출':''} / ALT ${(alt/1000).toFixed(1)} km`;
 }
 function engines(plan,kind,t,started){const e=Mission.engines(plan,kind,t,started),[c,w,h]=canvas(kind+'Engines'),cx=w/2,cy=h/2,r=Math.min(w,h)*.43,points=[];
  const ring=(n,radius,offset=0)=>{for(let i=0;i<n;i++)points.push({x:Math.cos(i/n*Math.PI*2+offset)*radius,y:Math.sin(i/n*Math.PI*2+offset)*radius,vac:false});};
  if(kind==='booster'){ring(3,r*.18,-Math.PI/2);ring(10,r*.48,-Math.PI/2);ring(20,r*.86,-Math.PI/2);}else{ring(3,r*.3,-Math.PI/2);ring(3,r*.76,Math.PI/2);points.forEach((p,i)=>p.vac=i>=3);}
  c.strokeStyle='#486078';c.lineWidth=1;c.beginPath();c.arc(cx,cy,r+4,0,Math.PI*2);c.stroke();
  points.forEach((p,i)=>{const on=i<e.active,rr=kind==='booster'?r*.105:p.vac?r*.23:r*.15;c.shadowBlur=on?10+e.throttle*8:0;c.shadowColor=p.vac?'#72cfff':'#ffba75';c.fillStyle=on?(p.vac?`rgba(139,220,255,${.4+.6*e.throttle})`:`rgba(255,199,142,${.4+.6*e.throttle})`):'#1d3040';c.strokeStyle=on?'#ffe4b0':'#4e6376';c.beginPath();c.arc(cx+p.x,cy+p.y,rr,0,Math.PI*2);c.fill();c.stroke();c.shadowBlur=0;c.fillStyle=on?'#2b2530':'#93a8b9';c.font=`${kind==='booster'?9:11}px monospace`;c.textAlign='center';c.textBaseline='middle';c.fillText(kind==='ship'?(p.vac?'V':'S')+(i%3+1):i+1,cx+p.x,cy+p.y);});
  const entries=[['작동 엔진',`${e.active} / ${e.capacity}`],['스로틀',`${(e.throttle*100).toFixed(0)} %`],['총 추력',`${(e.thrust/1e6).toFixed(2)} MN`],['기당 평균',`${(e.perEngine/1000).toFixed(0)} kN`],['질량',`${(e.mass/1000).toFixed(1)} t`],['연료 소비',`${e.flow.toFixed(0)} kg/s`],['추력/중량',e.twr.toFixed(2)],['회수 연료',`${(e.fuel/1000).toFixed(1)} t`]];
  $(kind+'EngineStats').innerHTML=entries.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('');
 }
 return {render(plan,t,started){scene(plan,t,started);engines(plan,'booster',t,started);engines(plan,'ship',t,started);}};
})();
