import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const G=vm.runInNewContext(readFileSync('src/tycoon-game.js','utf8')+'\nTYCOON');
const start={role:0,background:0,goal:0,seed:2031};
const build=(id,concept=0,audience=0,features=[])=>({type:'build',id,concept,audience,features});
const advance=n=>Array.from({length:n},()=>({type:'advance'}));
const cinema=build('cinema');
const play=(...actions)=>G.replay(start,actions);
const project=(s,id='cinema')=>s.projects.find(p=>p.id===id);

test('MP-112 MP-113 identity changes gameplay, and invalid decisions fail closed',()=>{
  const base=play();
  assert.equal(base.month,0);
  const config=options=>G.replay({...start,...options},[]);
  assert.ok(config({background:2}).cash>base.cash);
  assert.ok(G.quote(config({background:1}),cinema).cost>G.quote(base,cinema).cost);
  assert.ok(config({role:2}).points>base.points);
  for(const spec of [{role:-1},{background:3},{goal:'0'},{seed:1.3}, {seed:null}])assert.throws(()=>config(spec));
  for(const action of [null,{},build('constructor'),build('shop',-1),build('shop',1,9),
    build('shop',1,1,[0,0]),build('shop',0,0,['1']),{...cinema,name:{}},{...cinema,features:null},
    {type:'research',index:10},{type:'research',index:0}])assert.throws(()=>play(action));
  assert.throws(()=>play(cinema,cinema));
  assert.throws(()=>play(cinema,...advance(3),{...cinema,name:'A new sign'}));
});

test('MP-113 MP-115 previews forecast the opening without mutating cash, construction or outcomes',()=>{
  const s=play(), a=G.quote(s,cinema), b=G.quote(s,build('cinema',2,2,[1,2]));
  assert.ok(b.cost>a.cost&&b.months>a.months&&b.customers!==a.customers);
  assert.deepEqual(s,play());
  const begun=play(cinema);
  assert.equal(begun.cash,s.cash-a.cost);
  assert.ok(G.quote(begun,cinema).error);
  const expensive=build('mill',2,2,[0,1,2]);
  assert.ok(G.quote(begun,expensive).error);
  assert.throws(()=>play(cinema,expensive));
  const closed=play(cinema,...advance(a.months-1));
  assert.equal(closed.cash,begun.cash);
  assert.equal(closed.income,0);
  assert.equal(closed.openings.length,0);
  const actions=[cinema,...advance(a.months)], open=play(...actions);
  assert.deepEqual(open,play(...JSON.parse(JSON.stringify(actions))));
  assert.equal(open.cash,begun.cash+open.income);
  assert.equal(open.income,a.profit);
  assert.equal(open.openings[0].customers,a.customers);
  assert.ok(open.openings[0].reason&&project(open).tip);
  assert.equal(project(open).revenue-project(open).expenses,open.income);
  assert.ok(open.income>0);
  assert.equal(play(...actions,...advance(1)).openings.length,0);
});

test('MP-113 MP-114 foot traffic depends on walk distance, open neighbors and complementary activities',()=>{
  const dining=build('street',1);
  const compare=(game,neighbor)=>project(game.replay(start,[cinema,...(neighbor?[neighbor]:[]),...advance(4)]));
  const alone=compare(G), together=compare(G,dining);
  assert.ok(together.customers>alone.customers&&together.profit>alone.profit);
  assert.match(together.reason,/Dining row/i);
  assert.ok(together.spillover>compare(G,build('street',2)).spillover);
  const bakery=build('shop');
  const other={...start,seed:0};
  assert.equal(G.nearby('cinema',0).includes('shop'),false);
  assert.equal(G.nearby('cinema',1).includes('shop'),true);
  assert.ok(compare(G,bakery).spillover>0);
  assert.equal(project(G.replay(other,[cinema,bakery,...advance(4)])).spillover,0);
  const underWay=play(cinema,...advance(3),dining,...advance(1));
  assert.equal(project(underWay).spillover,0);
});

test('MP-113 MP-115 all sites support different audiences, feature investments, research and recovery',()=>{
  for(const {id,concepts,features} of G.sites){
    assert.equal(concepts.length,3);
    assert.equal(features.length,3);
    const quotes=G.audiences.map((_,i)=>G.quote(play(),build(id,0,i)));
    assert.ok(new Set(quotes.map(q=>q.customers)).size>1);
    for(let i=0;i<features.length;i++)assert.ok(G.quote(play(),build(id,0,0,[i])).cost>quotes[0].cost);
  }
  const actions=[cinema,...advance(6)], open=play(...actions), upgrade=build('cinema',0,0,[0]);
  assert.ok(G.quote(open,upgrade).cost<G.quote(play(),upgrade).cost);
  const improved=play(...actions,upgrade,...advance(3));
  assert.equal(improved.projects.length,1);
  assert.equal(project(improved).level,2);
  assert.ok(project(improved).profit>project(play(...advance(3),...actions)).profit);
  const unlock={type:'research',index:0};
  const tech=play(...actions,unlock);
  assert.equal(tech.points,open.points-G.research[0].cost);
  assert.ok(tech.unlocked.includes(0));
  assert.throws(()=>play(...actions,unlock,unlock));
  assert.ok(play(...actions,unlock,...advance(1)).income>play(...actions,...advance(1)).income);
  const loss=[build('mill',2,2),...advance(36)];
  const stressed=play(...loss);
  assert.ok(stressed.income<0&&stressed.cash>=0);
  const pivot=build('mill',2,0);
  assert.ok(!G.quote(stressed,pivot).error);
  assert.ok(play(...loss,pivot,...advance(4)).income>0);
});

test('MP-113 MP-115 every founder can reach each goal in either town within 44 months',()=>{
  for(const [goal,{key,target}] of G.goals.entries())for(const seed of [0,1]){
    for(const role of G.roles.keys())for(const background of G.backgrounds.keys()){
      const spec={role,background,goal,seed};
      const route=goal===2?[build('cinema',2,2,[1]),build('park',1,2,[1]),build('shop',2,2,[1]),
        build('street',1,2,[1]),build('mill',1,2,[1])]:
        [build('cinema',0,0,[0]),build('shop',0,0,[2]),build('park'),build('street',0),build('mill',2)];
      let s=G.replay(spec,[]);
      assert.equal(s.won,false);
      for(const investment of route){
        for(let i=0;G.quote(s,investment).error&&i<36;i++)s=G.step(s,{type:'advance'});
        s=[investment,...advance(4)].reduce(G.step,s);
        for(const [index,r] of G.research.entries()){
          if(s.unlocked.includes(index)||s.points<r.cost)continue;
          s=G.step(s,{type:'research',index});
        }
      }
      const months=advance(24).map(action=>s=G.step(s,action));
      const peak=Math.max(...months.map(month=>month[key]));
      assert.ok(s.month<=44&&s.won&&peak>=target,JSON.stringify({spec,peak,target,month:s.month}));
      assert.equal(s.projects.length,5);
      assert.ok(s.projects.every(p=>p.age>0&&p.invested>0));
    }
  }
});

test('MP-113 every starting blueprint gives a reproducible quote on both layouts',()=>{
  for(const seed of [0,1]){
    const s=G.replay({...start,seed},[]);
    for(const site of G.sites)for(const concept of site.concepts.keys())
      for(const audience of G.audiences.keys())for(let mask=0;mask<8;mask++){
        const action=build(site.id,concept,audience,[0,1,2].filter(i=>mask&(1<<i)));
        const q=G.quote(s,action);
        if(q.cost>s.cash){
          assert.ok(q.error);
          continue;
        }
        assert.equal(q.error,undefined);
        const state=G.replay({...start,seed},[action,...advance(q.months)]);
        const opened=state.openings[0];
        for(const field of ['cost','months','profit','revenue','customers','expenses','spillover'])
          assert.equal(opened[field],q[field],site.id+' '+field);
      }
  }
});

test('MP-113 MP-115 changing seasons, perks and competition affect trade with traceable causes',()=>{
  const launch=build('cinema',2,2);
  const month=(n,role=0,background=0)=>project(G.replay({...start,role,background},[launch,...advance(n)]));
  assert.ok(month(7).customers>month(12).customers);
  assert.ok(month(3,1).customers>month(3).customers);
  assert.ok(month(3,0,1).customers>month(3).customers);
  assert.ok(month(3).expenses<month(3,1).expenses);
  assert.ok(G.quote(G.replay({...start,role:3},[]),build('park')).cost<G.quote(play(),build('park')).cost);
  const rivals=project(play(cinema,build('street',2),...advance(3)));
  assert.ok(rivals.spillover<0);
  assert.match(rivals.reason,/competing/);
  const actions=[build('mill',2,2),...advance(10)];
  const rescued=play(...actions);
  assert.ok(rescued.grant>0&&rescued.news.some(line=>line.includes('recovery grant')));
  assert.equal(rescued.cash,play(...actions.slice(0,-1)).cash+rescued.income+rescued.grant);
});

test('MP-115 quiet operating months still report a site and its latest results',()=>{
  const s=play(cinema,...advance(4));
  assert.ok(s.news.some(line=>line.includes(project(s).name)&&line.includes(String(project(s).profit))));
});

test('MP-113 opening promotion and local contacts scale direct demand as advertised',()=>{
  const quote=(config,audience)=>G.quote(G.replay({...start,...config},[]),build('shop',0,audience,[1]));
  assert.equal(quote({role:1},0).customers,Math.round(790*1.15*1.3));
  assert.equal(quote({background:1},2).customers,Math.round(420*1.07*.75*1.2));
});

test('MP-115 the first local review reflects the concept, trade and upgrades',()=>{
  const reactions=[play(cinema,...advance(2)),play(build('cinema',0,0,[0]),...advance(2)),
    play(build('cinema',0,2),...advance(2)),play(build('cinema',1,1),...advance(2))];
  const reviews=reactions.map(s=>s.openings[0].review);
  assert.equal(new Set(reviews).size,4);
  assert.match(reviews[1],/popcorn/);
  assert.match(reviews[2],/empty/);
});
