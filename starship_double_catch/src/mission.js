/* Educational mission planner. Ascent/orbit/entry are prescribed trajectories;
   terminal capture uses integrated 2D thrust, gravity, wind and fuel dynamics. */
(function(root){
  'use strict';
  const defaults = {boosterFuel:32, shipFuel:24, wind:4, guidance:1, hours:22.5, payload:26, separation:170};
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const period=2*Math.PI*Math.sqrt((6371000+275000)**3/3.986004418e14);
  function terminal(kind,p){
    const booster=kind==='booster', dry=booster?200000:120000;
    let fuel=(booster?p.boosterFuel:p.shipFuel)*1000;
    let s={t:0,x:booster?24:-18,y:500,vx:booster?-6:5,vy:-55,fuel,thrust:0};
    const frames=[{...s}], dt=.02, maxThrust=booster?6900000:6900000;
    while(s.y>80 && s.t<100){
      const mass=dry+s.fuel;
      // Track a descending velocity profile with lateral position feedback.
      const targetVy=-Math.min(55,Math.max(.8,(s.y-80)*.25));
      const ax=clamp((-0.12*s.x-.9*s.vx)*p.guidance,-7,7);
      const ay=clamp(9.81+(targetVy-s.vy)*1.6*p.guidance,0,35);
      const command=Math.hypot(ax,ay)*mass;
      const thrust=s.fuel>0?Math.min(command,maxThrust):0;
      const scale=command?thrust/command:0;
      const burn=Math.min(s.fuel,thrust/(330*9.80665)*dt);
      s.fuel-=burn;
      s.vx+=(ax*scale+p.wind*.045)*dt;
      s.vy+=(ay*scale-9.81)*dt;
      s.x+=s.vx*dt; s.y+=s.vy*dt; s.t+=dt; s.thrust=thrust;
      frames.push({...s});
    }
    const caught=s.y<=80 && Math.abs(s.x)<=4 && Math.abs(s.vx)<=2 && Math.abs(s.vy)<=3;
    const reason=caught?'포획 성공':s.fuel<=0?'회수 연료 소진':Math.abs(s.x)>4?'타워 정렬 오차 초과':s.t>=100?'접근 시간 초과':'포획 속도 초과';
    return {frames, caught, reason, duration:s.t, final:s, used:(fuel-s.fuel)/1000};
  }
  function plan(input={}){
    const p={...defaults,...input};
    for(const k of Object.keys(defaults)) if(!Number.isFinite(p[k])) throw new Error('Invalid '+k);
    const booster=terminal('booster',p), ship=terminal('ship',p);
    // Payload above the design point consumes the notional ship recovery budget.
    const adjusted={...p,shipFuel:Math.max(0,p.shipFuel-Math.max(0,p.payload-26)*.55)};
    Object.assign(ship,terminal('ship',adjusted));
    return {p, booster, ship, period, separation:p.separation, boosterStart:p.separation+240, orbitStart:p.separation+370, orbits:(p.hours*3600-p.separation-370-1800)/period, returnTime:p.hours*3600};
  }
  function sample(plan,kind,t){
    const b=kind==='booster', r=plan[kind], start=b?plan.boosterStart:plan.returnTime;
    const sep=plan.separation, orbit=plan.orbitStart;
    const attached=t<sep;
    if(t>=start){
      const f=r.frames[Math.min(r.frames.length-1,Math.floor((t-start)/.02))];
      const done=t>=start+r.duration;
      return {...f,...(done&&r.caught?{vx:0,vy:0,thrust:0}:{}),phase:done?r.reason:'최종 접근 · 포획 제어',done,caught:r.caught,terminal:true};
    }
    if(attached) return {x:t*t*1.2,y:70000*(t/sep)**2,vy:140000*t/(sep*sep),vx:2.4*t,fuel:0,phase:'상승 · 결합 비행',pitch:0};
    if(b){
      const u=(t-sep)/240;
      return {x:35000*(1-u),y:500+69500*(1-u)+60000*Math.sin(Math.PI*u),vx:-146,vy:-290+785*Math.cos(Math.PI*u),fuel:plan.p.boosterFuel*1000,phase:u<.25?'분리 · 부스트백':u<.7?'귀환 활공':'감속 · 타워 접근',pitch:0};
    }
    if(t<orbit) return {x:35000+(t-sep)*1400,y:70000+(t-sep)/370*205000,vx:7780*(t-sep)/370,vy:554,fuel:plan.p.shipFuel*1000,phase:'2단 가속 · 궤도 진입',pitch:1};
    if(t<start-1800) return {x:0,y:275000,vx:7745,vy:0,fuel:plan.p.shipFuel*1000,phase:'지구 궤도 비행 · 탑재체 전개',pitch:1};
    const u=(t-(start-1800))/1800;
    return {x:500000*(1-u),y:500+274500*(1-u)**2,vx:7745*(1-u),vy:-549000*(1-u)/1800,fuel:plan.p.shipFuel*1000,phase:u<.25?'탈궤도 감속':u<.96?'대기권 재진입 · belly flop':'착륙 플립',pitch:u<.96?1:0};
  }
  // Engine groups and ratings are illustrative; terminal thrust comes from integration.
  function engines(plan,kind,t,started=true){
    const b=kind==='booster', sep=plan.separation, s=sample(plan,kind,t);
    const capacity=b?33:6, rating=2300000, vacRating=2500000;
    let active=0, throttle=0, vacuum=0, thrust=0;
    if(started){
      if(s.terminal){active=s.done||s.thrust<=0?0:3;thrust=active?s.thrust:0;throttle=active?thrust/(active*rating):0;}
      else if(b&&t<sep-4){active=33;throttle=t>sep*.3&&t<sep*.48?.72:1;}
      else if(b&&t<sep+3){active=3;throttle=.8;}
      else if(b&&t<sep+60){active=13;throttle=.8;}
      else if(!b&&t>=sep-2&&t<plan.orbitStart){active=6;vacuum=3;throttle=.92;}
      else if(!b&&t>=plan.returnTime-1800&&t<plan.returnTime-1740){active=1;throttle=.65;}
    }
    if(!s.terminal)thrust=((active-vacuum)*rating+vacuum*vacRating)*throttle;
    const fuel=s.terminal?s.fuel:(b?plan.p.boosterFuel:Math.max(0,plan.p.shipFuel-Math.max(0,plan.p.payload-26)*.55))*1000;
    // Notional remaining ascent propellant for display, independent of terminal reserve.
    const ascentFuel=b?3400000*Math.max(0,1-t/sep):1200000*Math.max(0,1-Math.max(0,t-sep)/(plan.orbitStart-sep));
    const dry=b?200000:120000, ownMass=dry+fuel+(s.terminal?0:ascentFuel);
    const mass=b&&t<sep?ownMass+120000+1200000+plan.p.payload*1000:ownMass+(!b&&t<plan.orbitStart?plan.p.payload*1000:0);
    const gravity=9.80665*(6371000/(6371000+Math.max(0,s.y)))**2;
    return {capacity,active,vacuum,throttle,thrust,mass,fuel,flow:thrust/(330*9.80665),twr:thrust/(mass*gravity),perEngine:active?thrust/active:0};
  }
  // Diagram coordinates, not a propagated ground track. Return arc is planned
  // to the launch marker; the existing mission model does not solve Earth rotation.
  function orbitPosition(plan,kind,t){
    const tau=Math.PI*2, launch=-Math.PI/2, sep=plan.separation;
    const endAscent=launch+1, deorbit=plan.returnTime-1800;
    const orbitAngle=time=>endAscent+(time-plan.orbitStart)/period*tau;
    let angle;
    if(t<sep)angle=launch+.35*clamp(t/sep,0,1);
    else if(kind==='booster')angle=launch+.35*(1-clamp((t-sep)/240,0,1));
    else if(t<plan.orbitStart)angle=launch+.35+.65*(t-sep)/(plan.orbitStart-sep);
    else if(t<deorbit)angle=orbitAngle(t);
    else{
      const from=orbitAngle(deorbit),to=launch+Math.ceil((from-launch)/tau)*tau;
      angle=from+(to-from)*clamp((t-deorbit)/1800,0,1);
    }
    return {angle,altitude:Math.max(0,sample(plan,kind,t).y)};
  }
  const api={defaults,plan,sample,terminal,period,engines,orbitPosition};
  if(typeof module!=='undefined') module.exports=api;
  else root.Mission=api;
})(typeof window!=='undefined'?window:globalThis);
