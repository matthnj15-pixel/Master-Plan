import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const [V,G]=vm.runInNewContext(['tycoon-game','tycoon-growth'].map(id=>readFileSync('src/'+id+'.js','utf8')).join('\n')+'\n;[TYCOON,GROWTH]');
const start={role:2,background:2,goal:1,seed:1};
const build=(id,concept=0,audience=0,features=[])=>({type:'build',id,concept,audience,features});
const cinema={...build('cinema'),name:'Orpheum'};
const shop=build('shop');
const upgrade=(id,path)=>({type:'upgrade',id,path});
const add=(id,feature)=>({type:'add',id,feature});
const event=index=>({type:'event',index});
const research=index=>({type:'research',index});
const operate=(price,staff,audience=0,id='cinema')=>({type:'operate',id,price,staff,audience});
const tick={type:'advance'};
const months=n=>Array(n).fill(tick);
const play=(...actions)=>G.replay(start,actions);
const after=(s,...actions)=>actions.reduce(G.step,s);
const site=(s,id='cinema')=>s.projects.find(p=>p.id===id);

test('MP-116 every site keeps its identity and investments through both four-tier paths',()=>{
  for(const {id,concepts} of G.sites)for(const concept of concepts.keys()){
    const c=concepts[concept],audience=c.fit.indexOf(Math.max(...c.fit));
    const a={...build(id,concept,audience,[0]),name:'Our place'};
    const open=play(a,build(id==='park'?'shop':'park'),...months(9));
    const outcomes=[];
    for(const path of [0,1]){
      let s=open;
      const track=G.track(site(s,id),path);
      assert.equal(new Set(track.map(t=>t.name)).size,3);
      for(const action of [upgrade(id,path),add(id,1),upgrade(id,path),upgrade(id,path)]){
        const p=site(s,id),q=G.quote(s,action);
        assert.ok(!q.error,JSON.stringify({id,concept,q}));
        assert.ok(q.cost>0&&q.months>0);
        const works=G.step(s,action);
        assert.equal(works.cash,s.cash-q.cost);
        assert.throws(()=>G.step(works,upgrade(id,path)));
        s=after(works,...months(q.months));
        const improved=site(s,id);
        assert.equal(improved.profit,q.profit);
        assert.equal(improved.capacity,q.capacity);
        assert.equal(improved.unitPrice,q.unitPrice);
        assert.equal(improved.demand,q.demand);
        assert.equal(improved.name,a.name);
        assert.equal(improved.level,p.level+1);
        assert.equal(improved.concept,concept);
        assert.equal(improved.invested,p.invested+q.cost);
        assert.equal(improved.earnings,p.earnings+improved.profit);
        assert.equal(improved.path,path);
        assert.ok(p.features.every(i=>improved.features.includes(i)));
        assert.throws(()=>G.step(s,upgrade(id,1-path)));
      }
      assert.equal(site(s,id).tier,4);
      assert.equal(site(s,id).features.join(','),'0,1');
      assert.throws(()=>G.step(s,upgrade(id,path)));
      outcomes.push(site(s,id));
    }
    assert.ok(outcomes[0].capacity>outcomes[1].capacity);
    assert.ok(outcomes[1].unitPrice>outcomes[0].unitPrice);
  }
});

test('MP-116 MP-117 quotes block invalid decisions, unmet prerequisites and overspending',()=>{
  const s=play(cinema,shop,...months(3));
  assert.ok(!G.quote(s,upgrade('cinema',0)).error);
  const upgraded=after(s,upgrade('cinema',0),...months(2));
  assert.match(G.quote(upgraded,upgrade('cinema',0)).error,/feature/i);
  const fitted=after(upgraded,add('cinema',0),tick);
  for(const a of [null,{},shop,build('cinema',1),upgrade('cinema','0'),upgrade('park',1),
    add('cinema',0),add('shop',-1),operate(1,3),operate(-1,1),operate(1,1,9),event(-1)]){
    assert.throws(()=>G.step(fitted,a));
    assert.ok(G.quote(fitted,a).error);
  }
  for(const a of [build('mill'),upgrade('cinema',0),add('cinema',2),event(0)]){
    const poor={...s,cash:0};
    assert.ok(G.quote(poor,a).error);
    assert.throws(()=>G.step(poor,a));
  }
});

test('MP-117 MP-118 price elasticity, staffing, housing, research and cash reconcile from opening to close',()=>{
  const initial=play(cinema,...months(4));
  const next=(price,staff)=>site(after(initial,operate(price,staff),tick));
  const low=next(0,1),regular=next(1,1),high=next(2,1);
  assert.ok(low.customers>regular.customers&&regular.customers>high.customers);
  assert.ok(high.unitPrice>regular.unitPrice&&high.profit!==regular.profit);
  const lean=next(0,0),full=next(0,2);
  assert.ok(lean.customers===lean.capacity&&lean.capacity<full.capacity&&full.customers>lean.customers);
  assert.ok(lean.wages<full.wages&&lean.jobs<full.jobs);
  assert.equal(G.quote(initial,operate(0,0)).profit,lean.profit);
  assert.ok(site(after(initial,research(0),tick)).expenses<regular.expenses);
  const s=after(initial,shop,tick,event(0),tick,upgrade('cinema',1),...months(4));
  let balance=play().cash;
  for(const row of s.history){
    assert.equal(row.opening,balance);
    assert.equal(row.expenses,row.wages+row.overhead);
    assert.equal(row.income,row.revenue-row.expenses);
    balance+=row.income+row.grant-row.investment;
    assert.equal(row.closing,balance);
    assert.equal(row.sites.reduce((sum,p)=>sum+p.profit,0),row.income);
    assert.ok(row.sites.every(p=>p.customers<=p.capacity&&p.customers<=p.demand));
  }
  assert.equal(s.history.length,s.month);
  assert.equal(s.history.at(-1).population,s.population);
  assert.equal(s.cash,balance);
  assert.ok(s.jobs>0&&s.change>0&&s.housing>=s.population);
  const homes=play(build('mill',2),...months(12));
  assert.ok(homes.housing>initial.housing&&homes.population>initial.population);
  const loss=play(build('mill',2,2),...months(36));
  assert.equal(loss.cash,0);
  assert.ok(loss.grant>0&&loss.income<0);
  assert.ok(after(loss,operate(1,1,0,'mill'),tick).income>0);
});

test('MP-119 booking connects two sites for one month, respects proximity and prevents repeats',()=>{
  const route=[cinema,shop,...months(3)];
  const s=play(...route),base=G.step(s,tick);
  assert.ok(G.events(s).length>=5);
  const booked=G.step(s,event(0));
  assert.equal(booked.booked,0);
  assert.throws(()=>G.step(booked,event(0)));
  assert.throws(()=>G.step(booked,upgrade('shop',1)));
  const promoted=G.step(booked,tick);
  assert.equal(promoted.booked,null);
  assert.ok(promoted.cash>base.cash);
  const recap=after(promoted,operate(0,0),research(0)).history.at(-1).eventResult;
  assert.equal(recap.extra,promoted.cash-base.cash);
  assert.equal(recap.fee,G.events(s)[0].cost);
  assert.ok(promoted.projects.every(p=>p.customers>site(base,p.id).customers));
  assert.equal(promoted.history.at(-1).events[0],G.events(s)[0].name);
  assert.ok(promoted.news.some(line=>line.includes(G.events(s)[0].name)));
  assert.throws(()=>G.step(promoted,event(0)));
  assert.equal(after(promoted,tick).income,after(base,tick).income);
  assert.ok(!G.events(after(promoted,...months(3)))[0].error);
  const distant=G.replay({...start,seed:0},route);
  assert.match(G.events(distant)[0].error,/Walking tours/);
  assert.ok(!G.events(after(distant,build('street'),tick,research(1)))[0].error);
  assert.ok(G.events(play(cinema,build('shop',1),...months(3)))[0].error);
});

test('MP-119 each event has a seasonal peak and a measurable return on two open sites',()=>{
  let s=play(cinema,shop,build('park'),build('street'),...months(9),build('mill'),...months(5),research(1));
  for(const {id} of s.projects)s=after(s,upgrade(id,0),tick);
  const seasons=months(12).map(()=>s=G.step(s,tick));
  for(const [index,e] of G.events(s).entries()){
    const boosts=seasons.map(m=>G.events(m)[index].boost);
    assert.ok(Math.max(...boosts)>Math.min(...boosts));
    const normal=G.step(s,tick),special=after(s,event(index),tick);
    const extra=special.cash-normal.cash;
    assert.ok(extra>0,e.name);
    assert.ok(special.news.some(line=>line.includes('$'+extra+' ')));
    for(const p of normal.projects){
      const other=site(special,p.id);
      if(e.ids.includes(p.id))assert.ok(other.revenue>p.revenue);
      else assert.equal(other.revenue,p.revenue);
    }
  }
});

test('MP-120 v1 log preserves reports, levels, spending, and work in progress across replay',()=>{
  for(const tail of [[],[tick],[tick,tick]]){
    const actions=[cinema,...months(3),build('mill'),build('cinema',1,1,[1]),...tail];
    const old=V.replay(start,actions),s=G.replay(start,actions,actions.length);
    for(const [k,value] of Object.entries(old))if(k!=='projects')assert.deepEqual(s[k],value);
    for(const p of old.projects)for(const [k,value] of Object.entries(p))assert.deepEqual(site(s,p.id)[k],value);
    if(tail.length===2)assert.equal(s.openings.length,1);
    assert.equal(site(s).level,2);
    assert.equal(site(s).tier,1);
    const extra=[...months(5),upgrade('cinema',1),tick];
    assert.deepEqual(G.replay(start,JSON.parse(JSON.stringify([...actions,...extra])),actions.length),after(s,...extra));
    assert.throws(()=>G.replay(start,actions));
    for(const bad of [-1,1.5,'1',actions.length+1])assert.throws(()=>G.replay(start,actions,bad));
  }
});

test('MP-117 MP-119 every founder can reach each goal in both layouts with ordinary investments',()=>{
  for(const [goal,{key,target}] of G.goals.entries())for(const seed of [0,1]){
    for(const role of G.roles.keys())for(const background of G.backgrounds.keys()){
      const config={role,background,goal,seed};
      const route=goal===2?[build('cinema',2,2,[1]),build('park',1,2,[1]),build('shop',2,2,[1]),
        build('street',1,2,[1]),build('mill',1,2,[1])]:
        [build('cinema',0,0,[0]),build('shop',0,0,[2]),build('park'),build('street'),build('mill',2)];
      let s=G.replay(config,[]);
      for(const a of route){
        while(G.quote(s,a).error&&s.month<40)s=G.step(s,tick);
        s=after(s,a,...months(4));
        for(const [index,r] of G.research.entries()){
          if(!s.unlocked.includes(index)&&s.points>=r.cost)s=G.step(s,research(index));
        }
      }
      if(goal===1){
        // Grow established businesses when all the sites are occupied.
        for(const id of ['cinema','mill']){
          s=after(s,upgrade(id,1),tick);
          if(site(s,id).features.length===0)s=after(s,add(id,0),tick);
          s=after(s,upgrade(id,1),...months(2));
        }
      }
      if(goal===2){
        // Expand service to accommodate summer tour groups.
        for(const {id} of route)s=G.step(s,operate(0,2,2,id));
      }
      while(!s.won&&s.month<44)s=G.step(s,tick);
      assert.ok(s.won&&s.month<=44,JSON.stringify({config,actual:s[key],target,month:s.month}));
    }
  }
});
