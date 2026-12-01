/* global Mission */
(()=>{'use strict';
const $=id=>document.getElementById(id),M=Mission;
const schema=[['boosterFuel','1단 회수 연료',3,60,1,'t'],['shipFuel','2단 회수 연료',3,50,1,'t'],['wind','횡풍',-30,30,1,'m/s'],['guidance','유도 응답',.2,1.5,.05,'×'],['hours','2단 귀환 시각',3,30,.5,'h'],['payload','탑재 질량',0,60,1,'t']];
let settings={...M.defaults},mission=M.plan(settings),t=0,running=false,started=false,last=0,seen=new Set();
const clock=t=>[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t)%60].map(n=>String(n).padStart(2,'0')).join(':');
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('.launch-scene').requestFullscreen();}catch{$('status').textContent='이 브라우저에서는 전체화면을 사용할 수 없습니다.';}};
$('speed').oninput=()=>{$('speedValue').textContent=Math.round(10**+$('speed').value).toLocaleString()+'×';};
$('speed').oninput();
$('separationMode').onchange=()=>{settings.separation=+$('separationMode').value;preview();};
function preview(){const p=M.plan(settings);$('preview').textContent=`계획 검산 · 1단 ${p.booster.caught?'성공':'실패'} / 2단 ${p.ship.caught?'성공':'실패'} · 약 ${p.orbits.toFixed(1)}회 공전`;}
for(const [key,label,min,max,step,unit] of schema){const row=document.createElement('div');row.className='parameter';row.innerHTML=`<label for="p-${key}">${label}<output id="v-${key}"></output></label><input id="p-${key}" type="range" min="${min}" max="${max}" step="${step}">`;$('parameters').append(row);const input=$('p-'+key);input.value=settings[key];input.oninput=()=>{settings[key]=+input.value;$('v-'+key).textContent=settings[key]+' '+unit;preview();};input.oninput();}
function preset(p){for(const [k] of schema){$('p-'+k).value=p[k];$('p-'+k).oninput();}}
$('nominal').onclick=()=>preset(M.defaults);$('lowfuel').onclick=()=>preset({...M.defaults,boosterFuel:3,shipFuel:3});
function reset(){mission=M.plan(settings);t=0;running=false;started=false;seen.clear();$('events').replaceChildren();$('launch').textContent='발사';$('pause').textContent='일시정지';}
$('reset').onclick=reset;$('launch').onclick=()=>{reset();running=true;started=true;$('launch').textContent='다시 발사';};
$('pause').onclick=()=>{if(!started)return;running=!running;$('pause').textContent=running?'일시정지':'계속';};
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{if(!started){reset();started=true;}seen.clear();$('events').replaceChildren();t={separation:mission.separation-7,booster:mission.boosterStart,orbit:mission.orbitStart+60,entry:mission.returnTime-1800,ship:mission.returnTime}[b.dataset.jump];running=true;$('pause').textContent='일시정지';$('launch').textContent='다시 발사';});
function event(id,at,msg){if(t>=at&&!seen.has(id)){seen.add(id);const li=document.createElement('li'),time=document.createElement('time');time.textContent='T+ '+clock(at);li.append(time,document.createTextNode(msg));$('events').append(li);$('events').scrollTop=$('events').scrollHeight;}}
function fit(id){const c=$(id),r=c.getBoundingClientRect(),d=devicePixelRatio||1;if(c.width!==Math.round(r.width*d)||c.height!==Math.round(r.height*d)){c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);}const ctx=c.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,r.width,r.height);return [ctx,r.width,r.height];}
function rocket(c,x,y,h,ship,angle,flame){c.save();c.translate(x,y);c.rotate(angle);const w=h*(ship?.18:.15);c.fillStyle='#c9d5df';c.fillRect(-w/2,-h/2,w,h);c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(0,-h/2-w*.9);c.lineTo(w/2,-h/2);c.fill();c.fillStyle=ship?'#263a49':'#6c8191';c.fillRect(-w/2,-h/2,w,h*.32);if(ship){c.fillStyle='#93a8b7';c.fillRect(-w,-h*.2,w*.6,h*.2);c.fillRect(w*.4,-h*.2,w*.6,h*.2);}if(flame){c.fillStyle='#ffb779';c.beginPath();c.moveTo(-w*.4,h/2);c.lineTo(0,h/2+h*.4*(.7+.3*Math.sin(performance.now()/50)));c.lineTo(w*.4,h/2);c.fill();}c.restore();}
function drawVehicle(kind,s){const [c,w,h]=fit(kind),ship=kind==='ship',terminal=s.terminal,ground=h-25;c.strokeStyle='#294257';c.lineWidth=1;for(let i=0;i<6;i++){c.beginPath();c.moveTo(0,i*h/5);c.lineTo(w,i*h/5);c.stroke();}c.fillStyle='#263d42';c.fillRect(0,ground,w,25);
 if(terminal){const scale=(h-50)/600,tx=w*.5;c.strokeStyle='#8096a7';c.lineWidth=6;c.beginPath();c.moveTo(tx+52,ground);c.lineTo(tx+52,ground-160*scale);c.stroke();c.lineWidth=3;for(let i=0;i<5;i++)c.strokeRect(tx+43,ground-i*32*scale-32*scale,18,32*scale);const cy=ground-80*scale;c.strokeStyle=s.done&&s.caught?'#68e0d0':'#ffb779';c.lineWidth=4;c.beginPath();c.moveTo(tx+52,cy);c.lineTo(tx+(s.done&&s.caught?-10:-22),cy);c.stroke();c.setLineDash([4,5]);c.lineWidth=1;c.beginPath();c.moveTo(tx,0);c.lineTo(tx,ground);c.stroke();c.setLineDash([]);rocket(c,tx+s.x*scale,ground-Math.max(80,s.y)*scale-14,40,ship,0,!s.done&&s.thrust>0);c.fillStyle='#9aafc3';c.font='12px monospace';c.fillText('LOCAL APPROACH / 0–600 m',12,22);if(s.done&&!s.caught){c.fillStyle='#ff9c96';c.fillText('CATCH ABORT',12,h-8);}}
 else{const frac=Math.min(s.y/300000,1);rocket(c,w*.5,ground-50-frac*(h-120),ship?60:80,ship,(s.pitch||0)*1.15,M.engines(mission,kind,t,started).active>0);c.fillStyle='#9aafc3';c.font='12px monospace';c.fillText('MISSION VIEW / schematic',12,22);}
 $(kind+'Badge').textContent=started?s.phase:'대기';$(kind+'Badge').className=s.done?(s.caught?'good':'bad'):'';const fuel=terminal?s.fuel/1000:kind==='booster'?mission.p.boosterFuel:mission.p.shipFuel;
 $(kind+'Stats').innerHTML=`<span>고도 <b>${s.y>=1000?(s.y/1000).toFixed(1)+' km':Math.max(0,s.y).toFixed(1)+' m'}</b></span><span>수직 <b>${s.vy.toFixed(1)} m/s</b></span><span>${terminal?'정렬 오차':'수평 속도'} <b>${(terminal?s.x:s.vx).toFixed(1)} ${terminal?'m':'m/s'}</b></span><span>${terminal?'잔여 연료':'회수 예산'} <b>${fuel.toFixed(1)} t</b></span>`;
}
function drawOrbit(){
 const [c,w,h]=fit('orbit'),cx=w*.65,cy=h*.5,r=Math.min(h*.28,w*.19),gap=Math.min(38,r*.65);
 const point=(kind,time)=>{const p=M.orbitPosition(mission,kind,time),radius=r+Math.max(0,p.altitude)/275000*gap;return {x:cx+Math.cos(p.angle)*radius,y:cy+Math.sin(p.angle)*radius};};
 c.fillStyle='#184a64';c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.fill();c.strokeStyle='#43839a';c.lineWidth=2;c.stroke();
 c.fillStyle='#326f77';for(let i=0;i<5;i++){c.beginPath();c.ellipse(cx+Math.sin(i*3)*r*.5,cy+Math.cos(i*4)*r*.5,r*.26,r*.12,i,0,Math.PI*2);c.fill();}
 c.strokeStyle='#68e0d044';c.setLineDash([3,6]);c.beginPath();c.arc(cx,cy,r+gap,0,Math.PI*2);c.stroke();c.setLineDash([]);
 function path(kind,from,to,color,dashed=false){c.strokeStyle=color;c.lineWidth=dashed?1:2;c.setLineDash(dashed?[3,5]:[]);c.beginPath();for(let i=0;i<=100;i++){const p=point(kind,from+(to-from)*i/100);if(i)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y);}c.stroke();c.setLineDash([]);}
 // Planned insertion and return arcs stay faint; flown segments are solid.
 path('ship',0,mission.orbitStart,'#68e0d055',true);
 path('ship',mission.returnTime-1800,mission.returnTime,'#ffb77966',true);
 if(started){
  path('ship',0,Math.min(t,mission.orbitStart),'#68e0d0');
  if(t>mission.orbitStart)path('ship',Math.max(mission.orbitStart,Math.min(t,mission.returnTime-1800)-M.period),Math.min(t,mission.returnTime-1800),'#68e0d077');
  if(t>mission.returnTime-1800)path('ship',mission.returnTime-1800,Math.min(t,mission.returnTime),'#ffb779');
  if(t>mission.separation)path('booster',mission.separation,Math.min(t,mission.boosterStart),'#a8cfff');
 }
 const pad=point('ship',0);c.fillStyle='#f5e8b0';c.fillRect(pad.x-3,pad.y-3,6,6);c.font='11px monospace';c.textAlign='left';c.fillText('STARBASE',pad.x+9,pad.y+3);
 for(const [kind,color] of [['booster','#a8cfff'],['ship','#68e0d0']]){
  const p=point(kind,t);c.fillStyle=color;c.beginPath();c.arc(p.x,p.y,kind==='ship'?4:3,0,Math.PI*2);c.fill();
  if(t>=mission.separation){c.font='11px monospace';c.fillText(kind==='ship'?'S2':'S1',p.x+7,p.y+(kind==='ship'?-6:12));}
 }
 const elapsed=Math.max(0,Math.min(t-mission.orbitStart,mission.returnTime-1800-mission.orbitStart));
 $('orbits').textContent=(elapsed/M.period).toFixed(2)+' REV';
 $('return').textContent=(!started?'발사 대기':M.sample(mission,'ship',t).phase)+` · 고도 ${(M.sample(mission,'ship',t).y/1000).toFixed(1)} km`;
}
function frame(now){const dt=Math.min((now-(last||now))/1000,.1);last=now;
 const requested=Math.round(10**+$('speed').value),slow=$('autoSlow').checked,sep=mission.separation;
 const terminal=(t>=mission.boosterStart&&t<mission.boosterStart+mission.booster.duration)||(t>=mission.returnTime&&t<mission.returnTime+mission.ship.duration);
 const separation=t>=sep-7&&t<sep+25;
 const speed=slow?(terminal||separation?1:t<sep?Math.min(10,requested):requested):requested;
 $('effectiveSpeed').textContent=`현재 ${speed.toLocaleString()}×${speed<requested?' · 자동 감속':''}`;
 if(running){let next=t+dt*speed;if(slow)for(const boundary of [sep-7,mission.boosterStart,mission.returnTime])if(t<boundary&&next>=boundary)next=boundary;t=next;if(t>=mission.returnTime+mission.ship.duration){t=mission.returnTime+mission.ship.duration;running=false;}}
 const b=M.sample(mission,'booster',t),s=M.sample(mission,'ship',t);drawVehicle('booster',b);drawVehicle('ship',s);drawOrbit();FlightView.render(mission,t,started);$('clock').textContent=clock(t);$('status').textContent=!started?'발사 대기':s.done?(b.caught&&s.caught?'양쪽 타워 포획 성공':'임무 종료 · 회수 결과 확인'):s.phase;
 if(started){event('launch',0,'발사 · 결합 비행 시작');event('sep',mission.separation,'핫 스테이징 · 두 기체 분리');event('bc',mission.boosterStart+mission.booster.duration,'Super Heavy: '+mission.booster.reason);event('orbit',mission.orbitStart,'Starship 궤도 진입 · 탑재체 전개');event('deorbit',mission.returnTime-1800,'탈궤도 · 재진입 시작');event('sc',mission.returnTime+mission.ship.duration,'Starship: '+mission.ship.reason);}requestAnimationFrame(frame);
}let tuning=false,best=null,tuneToken=0;
const score=p=>{
 const stages=[p.booster,p.ship],success=stages.filter(r=>r.caught).length;
 const error=stages.reduce((a,r)=>a+Math.abs(r.final.x)*3+Math.abs(r.final.vx)*5+Math.abs(r.final.vy)*5,0);
 return success*10000-(p.p.boosterFuel+p.p.shipFuel)*15-error;
};
$('tuneRun').onclick=()=>{
 if(tuning)return;tuning=true;best=null;const token=++tuneToken,base={...settings};
 const count=Math.max(10,Math.min(1000,Math.round(+$('tuneIters').value||100)));$('tuneIters').value=count;
 let i=0,wins=0,seed=731;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 $('tuneRun').disabled=true;$('tuneStop').disabled=false;$('applyBest').disabled=true;$('tuneProgress').max=count;
 const batch=()=>{if(token!==tuneToken)return;for(let n=0;n<5&&i<count&&tuning;n++,i++){
  const candidate=i===0?base:{...base,boosterFuel:Math.round(3+random()*57),shipFuel:Math.round(3+random()*47),guidance:Math.round((.2+random()*1.3)*20)/20};
  const p=M.plan(candidate),value=score(p);if(p.booster.caught&&p.ship.caught)wins++;
  if(!best||value>best.score)best={params:{...candidate},score:value,plan:p};
 }
 $('tuneProgress').value=i;$('tuneStatus').textContent=`${i} / ${count} · 양단 성공 ${wins}회${tuning&&i<count?' · 실험 중':''}`;
 if(best){const p=best.plan;$('tuneBest').textContent=`최고 점수 ${best.score.toFixed(0)} · 1단 ${p.booster.reason} / 2단 ${p.ship.reason} · 연료 ${best.params.boosterFuel} / ${best.params.shipFuel} t · 유도 ${best.params.guidance}×`;}
 if(tuning&&i<count)setTimeout(batch,0);else{tuning=false;$('tuneRun').disabled=false;$('tuneStop').disabled=true;$('applyBest').disabled=!best;$('tuneStatus').textContent+=i<count?' · 중지됨':' · 완료';}
 };setTimeout(batch,0);
};
$('tuneStop').onclick=()=>{tuning=false;};
$('applyBest').onclick=()=>{if(!best)return;preset(best.params);settings.separation=best.params.separation;$('separationMode').value=settings.separation;reset();preview();};
requestAnimationFrame(frame);
})();
