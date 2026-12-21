import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const [K,C]=vm.runInNewContext(['cinema-kit','cinema-game'].map(x=>readFileSync('src/'+x+'.js','utf8')).join('\n')+'\n;[CINEMA_KIT,CINEMA_GAME]');
const next={type:'week'},first={type:'build',id:0,name:'Orpheum',design:{...K.defaults},policy:{...C.standard}};
function toOpen(s,id=0){
  for(let i=0;i<10&&!s.sites[id].last;i++)s=C.step(s,next);
  assert.ok(s.sites[id].last?.opening);return s;
}
const launch=()=>toOpen(C.step(C.start(),first));
test('MP-123 opening and weekly costs reconcile, customers respond to the bill and the rival runs independently',()=>{
  const s=launch(),venue=s.sites[0],r=venue.last;
  assert.ok(r.customers&&r.reviews.length>=2&&r.critic.length>10&&r.weekend>0);
  assert.equal(r.net,r.tickets+r.snacks-r.royalty-r.stock-r.fixed-r.campaign);
  assert.equal(s.cash,C.start().cash-venue.invested+r.net-C.markets[0].rent*(s.week-1));
  const run=policy=>C.step(C.step(s,{type:'manage',id:0,policy:{...venue.policy,...policy}}),next).sites[0].last;
  const high=run({price:22}),cheap=run({price:7});
  assert.ok(cheap.customers>high.customers);
  assert.notEqual(high.net,cheap.net);
  assert.deepEqual(cheap.rival,high.rival);
  assert.notDeepEqual(run({film:2}).segments,run({film:0}).segments);
  let idle=s;
  for(let i=0;i<12;i++)idle=C.step(idle,next);
  assert.notEqual(idle.sites[0].last.rival.quality,r.rival.quality);
  assert.ok(idle.sites[0].last.customers<r.customers);
});
test('MP-123 MP-125 losses can close the chain, history and bounded finance survive replay',()=>{
  const actions=[{type:'loan'},{...first,policy:{...C.standard,price:24,staff:2,ads:2}}];
  let s=C.replay(actions);assert.throws(()=>C.step(s,{type:'loan'}));
  for(let i=0;i<130&&!s.closed;i++){actions.push(next);s=C.step(s,next)}
  assert.ok(s.closed);assert.throws(()=>C.step(s,next));
  assert.deepEqual(s,C.replay(JSON.parse(JSON.stringify(actions))));
  for(const row of s.ledger)assert.equal(row.cash,row.start+row.net-row.payment);
});
test('MP-122 MP-124 MP-125 designs travel, renovations keep purchases and research, corrupt actions fail closed',()=>{
  let s=launch();
  const v=s.sites[0],design={...v.design,seat:1};
  const tpl={type:'save',design,name:'Club'};
  s=C.step(s,tpl);
  const remodel={...first,design};
  const q=C.quote(s,0,design);
  assert.ok(q.cost>0&&q.cost<C.quote(s,1,design).cost);
  const old=s;
  s=C.step(s,remodel);
  assert.equal(s.sites[0].invested,v.invested+q.cost);
  assert.ok(s.sites[0].owned.includes('seat:0')&&s.sites[0].owned.includes('seat:1'));
  assert.equal(old.sites[0].design.seat,0);
  s=toOpen(s);
  const tech=K.tech.find(t=>!t.requires.length&&t.cost<=s.points);
  s=C.step(s,{type:'research',id:tech.id});
  assert.ok(s.unlocked.includes(tech.id));
  assert.throws(()=>C.step(s,{type:'research',id:tech.id}));
  const chain=C.step({...s,cash:1000000},{...first,id:1,name:'West',design:s.plans[0].design});
  assert.equal(chain.sites[1].design.seat,1);
  assert.equal(chain.sites[0].name,'Orpheum');
  for(const bad of [null,{type:'build',id:6}, {...first,design:{...design,shell:7}}, {...first,policy:{...C.standard,price:0}}, {...first,design:{}},{type:'research',id:'bad'}]){
    assert.throws(()=>C.step(C.start(),bad));
  }
});

test('MP-123 a test screening exposes physical bottlenecks without trading or spending money',()=>{
  const s=C.start(),before=JSON.stringify(s);
  const quiet=C.trial(0,K.defaults,C.standard,50);
  const packed=C.trial(0,K.defaults,C.standard,450);
  assert.equal(quiet.turned,0);
  assert.ok(packed.turned>0&&packed.queue>0);
  assert.ok(C.trial(0,{...K.defaults,counter:1},C.standard,450).queue<packed.queue);
  assert.equal(JSON.stringify(s),before);
});
test('MP-123 MP-124 fresh bookings can fund a three-site circuit while stale prints lose money',()=>{
  let idle=C.replay([first]);
  for(let i=0;i<22;i++)idle=C.step(idle,next);
  assert.ok(idle.sites[0].last.net<0);
  const premium=Object.fromEntries(K.slots.map(o=>[o.id,1]));
  let s=C.replay([{...first,design:premium}]);
  while(!s.won&&!s.closed&&s.week<135){
    const vacancy=s.sites.indexOf(null);
    if(vacancy>=0&&s.cash>=600000)s=C.step(s,{...first,id:vacancy,design:premium});
    for(const v of s.sites)if(v&&s.week%3===0){
      const film=(C.spotlight(s.week+1)+v.id)%8;
      s=C.step(s,{type:'manage',id:v.id,policy:{...v.policy,film,second:(film+4)%8}});
    }
    s=C.step(s,next);
  }
  assert.ok(s.won,'Chain should be reachable within 135 weeks');
});

test('MP-123 sample guests need a real seat, remember visits and return after a renovation',()=>{
  const niche=toOpen(C.replay([{...first,id:1,policy:{...C.standard,film:6,price:24,shows:2}}]),1);
  const r=niche.sites[1].last;
  assert.equal(r.segments[0].visits,0);
  assert.equal(r.reviews.some(([n])=>n.includes('Parent')),false);
  const s=launch(),repeat=C.step(s,next);
  const report=repeat.sites[0].last;
  assert.ok(report.returning>0&&report.returning<=report.customers);
  assert.ok(report.segments.every(g=>g.returning<=g.visits));
  const improved=toOpen(C.step(repeat,{...first,design:{...first.design,seat:1}}));
  assert.ok(improved.sites[0].regulars.some(g=>g.visits>=2));
  assert.ok(improved.sites[0].last.reviews.length);
});
