const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('./mission.js');
test('nominal catches obey position, speed, fuel and thrust constraints',()=>{
 const p=M.plan();
 for(const k of ['booster','ship']){
  const r=p[k];assert.equal(r.caught,true);
  assert.ok(Math.abs(r.final.x)<=4);assert.ok(Math.abs(r.final.vy)<=3);
  assert.ok(Math.abs(r.final.vx)<=2);assert.ok(r.final.fuel>0);
  for(const f of r.frames){assert.ok(f.thrust<=6900000);assert.ok(f.fuel>=0);}
 }
 assert.ok(p.period>5300&&p.period<5500);
});
test('insufficient recovery fuel and excessive crosswind cause aborts',()=>{
 for(const params of [{boosterFuel:3,shipFuel:3},{wind:30},{guidance:.2}]){
  const p=M.plan(params);assert.equal(p.booster.caught,false);assert.equal(p.ship.caught,false);
 }
});
test('mission sampling reaches each terminal outcome and resettable deterministic plans',()=>{
 const p=M.plan();
 for(const k of ['booster','ship']){
  const start=k==='booster'?410:p.returnTime;
  assert.equal(M.sample(p,k,start).y,500);
  const s=M.sample(p,k,start+p[k].duration+1);
  assert.equal(s.done,true);assert.equal(s.caught,true);
 }
 assert.equal(M.plan().ship.final.fuel,p.ship.final.fuel);
 assert.ok(M.plan({payload:60}).ship.final.fuel<p.ship.final.fuel);
});
test('engine groups show hot-staging overlap and power down after recovery',()=>{
 for(const separation of [170,420]){
  const p=M.plan({separation});
  assert.equal(M.engines(p,'booster',0,false).active,0);
  assert.equal(M.engines(p,'booster',10).active,33);
  assert.equal(M.engines(p,'ship',10).active,0);
  assert.equal(M.engines(p,'booster',separation-1).active,3);
  const ship=M.engines(p,'ship',separation-1);
  assert.equal(ship.active,6);assert.equal(ship.vacuum,3);
  assert.equal(M.sample(p,'ship',separation-1).phase,'상승 · 결합 비행');
  assert.equal(M.sample(p,'ship',separation+1).phase,'2단 가속 · 궤도 진입');
  assert.equal(p.boosterStart,separation+240);
  for(const kind of ['booster','ship']){
   const start=kind==='booster'?p.boosterStart:p.returnTime;
   const powered=M.engines(p,kind,start+3);
   assert.equal(powered.active,3);assert.ok(powered.thrust>0);
   assert.ok(powered.throttle<=1);
   assert.equal(M.engines(p,kind,start+p[kind].duration+1).thrust,0);
  }
 }
});
