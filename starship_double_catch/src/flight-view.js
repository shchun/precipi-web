/* global Mission */
window.FlightView=(()=>{
 const $=id=>document.getElementById(id), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function canvas(id){const el=$(id),r=el.getBoundingClientRect(),d=devicePixelRatio||1;if(el.width!==Math.round(r.width*d)||el.height!==Math.round(r.height*d)){el.width=Math.round(r.width*d);el.height=Math.round(r.height*d);}const c=el.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,r.width,r.height);return [c,r.width,r.height];}
 function flame(c,y,width,length,t){const g=c.createLinearGradient(0,y,0,y+length);g.addColorStop(0,'#fffde6');g.addColorStop(.15,'#a8cfff');g.addColorStop(.5,'#fc9d64cc');g.addColorStop(1,'#f4582400');c.fillStyle=g;c.beginPath();c.moveTo(-width/2,y);c.bezierCurveTo(-width,y+length*.3,-width*.3,y+length*.8,Math.sin(t*20)*4,y+length);c.bezierCurveTo(width*.4,y+length*.7,width,y+length*.3,width/2,y);c.fill();}
 function body(c,x,y,scale,ship,angle,engine,t){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);const h=ship?100:140,w=22;
  if(engine.active)flame(c,h/2,w*(ship?.8:1.2),(ship?90:160)*(.5+engine.throttle*.5),t);
  const metal=c.createLinearGradient(-w/2,0,w/2,0);metal.addColorStop(0,'#52667a');metal.addColorStop(.35,'#ebf3f7');metal.addColorStop(.65,'#a9bdca');metal.addColorStop(1,'#3d5063');c.fillStyle=metal;c.fillRect(-w/2,-h/2,w,h);
  if(ship){c.beginPath();c.moveTo(-w/2,-h/2);c.quadraticCurveTo(-10,-h*.7,0,-h*.85);c.quadraticCurveTo(10,-h*.7,w/2,-h/2);c.fill();c.fillStyle='#132332';c.fillRect(0,-h/2,w/2,h);c.fillStyle='#9db3c4';for(const side of [-1,1]){c.beginPath();c.moveTo(side*10,-32);c.lineTo(side*24,-14);c.lineTo(side*11,-8);c.fill();c.beginPath();c.moveTo(side*10,24);c.lineTo(side*25,48);c.lineTo(side*10,45);c.fill();}}
  else{c.fillStyle='#1c2b39';c.fillRect(-13,-h/2+8,26,7);c.fillRect(-16,-h/2+19,32,6);c.fillStyle='#8d9eaa';c.fillRect(-11,h/2-8,22,8);}
  c.strokeStyle='#3b5266';c.lineWidth=.5;for(let i=0;i<8;i++){const yy=-h/2+i*h/8;c.beginPath();c.moveTo(-11,yy);c.lineTo(11,yy);c.stroke();}c.restore();
 }
 function scene(plan,t,started){const [c,w,h]=canvas('launchScene'),sep=plan.separation,elapsed=t-sep,b=Mission.engines(plan,'booster',t,started),s=Mission.engines(plan,'ship',t,started),alt=Mission.sample(plan,'ship',t).y;
  const space=clamp(alt/80000,0,1),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgb(${10-space*8},${29-space*24},${52-space*36})`);g.addColorStop(1,`rgb(${57-space*45},${96-space*67},${128-space*75})`);c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle=`rgba(220,237,255,${space*.8})`;for(let i=0;i<85;i++)c.fillRect((i*139.7)%w,(i*61.3)%h,1+(i%3)*.3,1+(i%3)*.3);
  // Earth limb moves into frame as the camera follows the stack.
  c.fillStyle='#1b5267';c.beginPath();c.ellipse(w*.35,h+150+space*80,w*1.2,210,0,Math.PI,Math.PI*2);c.fill();c.strokeStyle='#64d2df55';c.lineWidth=7;c.stroke();
  if(t<sep){const lift=clamp(t/14,0,1),base=h*.76,ry=base-lift*h*.22,scale=Math.min(w/600,h/650),angle=clamp(t/sep,0,1)*.28;
   // Tower and pad recede below the tracking camera.
   const gy=h*.9+lift*h*.7;c.fillStyle='#233a45';c.fillRect(0,gy,w,h);c.strokeStyle='#7b929f';c.lineWidth=5;c.strokeRect(w*.5+48*scale,gy-250*scale,24*scale,250*scale);c.lineWidth=1;for(let i=0;i<10;i++){c.beginPath();c.moveTo(w*.5+48*scale,gy-i*25*scale);c.lineTo(w*.5+72*scale,gy-(i+1)*25*scale);c.stroke();}
   if(started&&t<25){for(let i=0;i<24;i++){c.fillStyle=`rgba(194,208,214,${.1*(1-t/30)})`;c.beginPath();c.ellipse(w*.5+Math.sin(i*7)*t*9,gy-15-i%4*10,20+t*2,10+t,0,0,Math.PI*2);c.fill();}}
   c.save();c.translate(w*.5,ry);c.rotate(angle);body(c,0,0,scale,false,0,b,t);body(c,0,-120*scale,scale,true,0,s,t);c.restore();
  }else if(elapsed<45){const u=clamp(elapsed/45,0,1),scale=Math.min(w/650,h/650);body(c,w*(.5-u*.22),h*(.57+u*.12),scale,false,-u*1.8,b,t);body(c,w*(.5+u*.18),h*(.57-u*.28)-120*scale,scale,true,.28,s,t);if(elapsed<6){c.fillStyle=`rgba(255,190,110,${(1-elapsed/6)*.5})`;c.beginPath();c.arc(w*.5,h*.57-70*scale,15+elapsed*12,0,Math.PI*2);c.fill();}}
  else{body(c,w*.58,h*.4,Math.min(1,w/650),true,t<plan.orbitStart?1.1:.45,s,t);c.fillStyle='#9cb8c9';c.font='14px monospace';c.fillText(t<plan.orbitStart?'SHIP ASCENT / BOOSTER RETURN':'ORBITAL FLIGHT / SCHEMATIC',24,h-30);}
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
