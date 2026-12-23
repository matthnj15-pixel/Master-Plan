import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const G=vm.runInNewContext(['tycoon-game','tycoon-growth'].map(id=>readFileSync('src/'+id+'.js','utf8')).join('\n')+'\n;GROWTH');
const config={role:2,background:2,goal:1,seed:1};
const tick={type:'advance'};
const design={form:0,coverage:55,floors:3,unit:1,retail:40,parking:0,amenity:0,structure:0};
const block=(patch={},id='mill')=>({type:'block',id,name:'Creekside Commons',block:{...design,...patch}});
const building=(id,concept=0)=>({type:'build',id,concept,audience:0,features:[]});
const advance=(state,months)=>Array.from({length:months},()=>tick).reduce(G.step,state);
const project=(s,id='mill')=>s.projects.find(p=>p.id===id);
const initial=()=>G.replay(config,[]);
const addBlock=(s,a)=>advance(G.step(s,a),G.quote(s,a).months);

test('MP-132 a block study reports deterministic site-specific housing, retail, access and financial tradeoffs',()=>{
  const s=initial();
  const study=(choices,id)=>G.quote(s,block(choices,id));
  const base=study({},'mill');
  assert.equal(base.error,undefined);
  assert.equal(base.study.area,Math.round(31.7*32*.55*3));
  assert.ok(base.study.units>0&&base.study.shops>0&&base.study.occupied<=base.study.units);
  assert.ok(base.study.parkingNeed>base.study.spaces&&base.study.traffic>0);
  assert.ok(base.study.constraint.length>10&&base.profit===base.revenue-base.expenses);
  assert.ok(study({},'shop').study.units<study({},'street').study.units);
  assert.ok(study({},'street').study.units<base.study.units);
  assert.ok(study({retail:100}).study.units<study({retail:0}).study.units);
  assert.ok(study({retail:100}).study.retailRevenue>study({retail:0}).study.retailRevenue);
  assert.ok(study({unit:0}).study.units>study({unit:2}).study.units);
  assert.ok(study({parking:2}).cost>base.cost);
  assert.ok(study({parking:2}).study.spaces>base.study.spaces);
  assert.ok(study({parking:2}).study.trips>base.study.trips);
  assert.ok(study({parking:2}).study.traffic>base.study.traffic);
  assert.ok(study({amenity:1}).study.retailRevenue>base.study.retailRevenue);
  assert.ok(study({amenity:2}).overhead<base.overhead);
  assert.ok(study({form:2}).study.units<base.study.units);
  assert.ok(study({coverage:80}).study.area>base.study.area);
  assert.ok(study({floors:8,structure:0}).months>study({floors:8,structure:2}).months);
  assert.equal(study({retail:0}).study.shops,0);
  assert.equal(study({retail:100,floors:1}).study.units,0);
  assert.equal(study({retail:100,floors:1}).study.rent,0);
  assert.ok(study({coverage:80,floors:8,structure:2}).study.occupied<
    study({coverage:80,floors:8,structure:2}).study.units);
  assert.deepEqual(study({},'mill'),base);
  assert.deepEqual(G.quote({...s,cash:0},block()).study,base.study);
  assert.ok(G.quote({...s,cash:0},block()).error);
  assert.throws(()=>G.step({...s,cash:0},block()),/funds/i);
});

test('MP-132 blocks participate in two-way neighborhood demand and respond to operating choices, research and events',()=>{
  const base=advance(G.step(initial(),building('cinema')),3);
  const b=block({retail:80});
  const withCinema=G.quote(base,b),withoutCinema=G.quote(initial(),b);
  assert.ok(withCinema.study.retailRevenue>withoutCinema.study.retailRevenue);
  const s=addBlock(base,b);
  assert.equal(project(s).profit,withCinema.profit);
  assert.equal(s.openings[0].id,'mill');
  assert.ok(project(s,'cinema').customers>project(advance(base,withCinema.months),'cinema').customers);
  assert.ok(s.population>5200&&s.housing>=s.population&&s.jobs>0&&s.points>config.role);
  const operate=(price,staff,audience=0)=>({type:'operate',id:'mill',price,staff,audience});
  const cheap=G.quote(s,operate(0,1)),expensive=G.quote(s,operate(2,1));
  assert.ok(cheap.study.rent<expensive.study.rent&&cheap.demand>expensive.demand);
  const lean=G.quote(s,operate(1,0)),staffed=G.quote(s,operate(1,2));
  assert.ok(lean.capacity<staffed.capacity&&lean.wages<staffed.wages);
  const research=G.step(s,{type:'research',index:0});
  assert.ok(project(advance(research,1)).overhead<project(advance(s,1)).overhead);
  const event=G.events(s)[4];
  assert.equal(event.error,undefined);
  const carnival=advance(G.step(s,{type:'event',index:4}),1);
  assert.ok(project(carnival).revenue>project(advance(s,1)).revenue);
  assert.equal(carnival.history.at(-1).eventResult.extra,carnival.cash-advance(s,1).cash);
});

test('MP-132 site neighbors compete for the same customers and local effects ignore purchase order',()=>{
  const b=block({retail:100,floors:1},'street');
  const cafe=building('shop');
  const buySite=(s,a)=>G.step(s,a);
  const withBoth=order=>advance(order.reduce(buySite,initial()),3);
  const left=withBoth([b,cafe]),right=withBoth([cafe,b]);
  assert.equal(left.cash,right.cash);
  assert.deepEqual(project(left,'street'),project(right,'street'));
  assert.deepEqual(project(left,'shop'),project(right,'shop'));
  assert.ok(project(left,'shop').customers<project(withBoth([cafe]),'shop').customers);
  assert.ok(project(left,'street').study.retailRevenue<project(withBoth([b]),'street').study.retailRevenue);
});

test('MP-134 retrofit preserves the career, construction state, and historical balances on replay',()=>{
  const b=block(),retrofit=block({amenity:2,retail:60});
  const first=G.quote(initial(),b);
  const actions=[b,...Array(first.months+2).fill(tick)];
  const s=G.replay(config,actions),p=project(s),quote=G.quote(s,retrofit);
  assert.ok(quote.cost>0&&quote.cost<first.cost&&quote.months>0);
  const unchanged=G.quote(s,b);
  assert.equal(unchanged.error,'Change the design before rebuilding.');
  assert.equal(unchanged.profit,p.profit);
  assert.deepEqual(unchanged.study,p.study);
  const start=G.step(s,retrofit);
  assert.equal(project(start).invested,p.invested+quote.cost);
  assert.equal(project(start).earnings,p.earnings);
  assert.equal(project(start).age,p.age);
  assert.equal(project(start).remaining,quote.months);
  assert.equal(project(start).revenue,0);
  assert.equal(start.cash,s.cash-quote.cost);
  assert.throws(()=>G.step(start,retrofit),/construction/i);
  assert.throws(()=>G.step(s,{type:'add',id:'mill',feature:0}),/design/i);
  assert.throws(()=>G.step(s,{type:'upgrade',id:'mill',path:0}),/design/i);
  const reopened=advance(start,quote.months);
  assert.equal(project(reopened).profit,quote.profit);
  assert.equal(project(reopened).level,p.level+1);
  assert.deepEqual(reopened.history.slice(0,s.history.length),s.history);
  assert.deepEqual(reopened,G.replay(config,JSON.parse(JSON.stringify([...actions,retrofit,...Array(quote.months).fill(tick)]))));
  for(const row of reopened.history){
    assert.equal(row.closing,row.opening-row.investment+row.income+row.grant);
    assert.equal(row.income,row.revenue-row.expenses);
  }
});

test('MP-134 block action validation rejects unknown sites, malformed controls and occupied ordinary sites',()=>{
  const s=initial();
  for(const invalid of [block({},'cinema'),block({},['shop']),block({coverage:61}),block({coverage:85}),block({retail:5}),
    block({floors:'3'}),block({floors:0}),block({structure:3}),block({form:-1}),block({profit:100}),
    {...block(),block:null},{...block(),name:42}]){
    assert.ok(G.quote(s,invalid).error);
    assert.throws(()=>G.step(s,invalid));
  }
  assert.equal(G.validateBlock(design),true);
  assert.equal(G.validateBlock({}),false);
  const ordinary=advance(G.step(s,building('mill')),4);
  assert.ok(G.quote(ordinary,block()).error);
});

test('MP-134 a block can enter a migrated career after the legacy replay boundary',()=>{
  const legacy=[building('cinema'),tick,tick];
  const s=G.replay(config,legacy,legacy.length),q=G.quote(s,block());
  const actions=[...legacy,block(),...Array(q.months).fill(tick)];
  const opened=G.replay(config,actions,legacy.length);
  assert.deepEqual(opened,addBlock(s,block()));
  assert.equal(opened.history[0].opening,s.cash);
  assert.equal(opened.history.at(-1).sites.find(p=>p.id==='mill').study.occupied,q.study.occupied);
  assert.throws(()=>G.replay(config,actions,legacy.length+1),/Invalid decision/);
});

test('MP-132 an undersized block can be studied and corrected before investment',()=>{
  const s=initial(),tiny=block({coverage:35,unit:2,floors:1,retail:0},'shop');
  const q=G.quote(s,tiny);
  assert.equal(q.study.units+q.study.shops,0);
  assert.match(q.error,/fit/i);
  assert.throws(()=>G.step(s,tiny),/fit/i);
  assert.ok(!G.quote(s,{...tiny,block:{...tiny.block,floors:2}}).error);
});
