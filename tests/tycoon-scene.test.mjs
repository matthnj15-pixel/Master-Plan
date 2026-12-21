import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {riverwalkSource} from '../scripts/riverwalk-source.mjs';

const ENGINE=createRequire(import.meta.url)('../src/engine.js');
// Exercise the offline source without a GPU or a Tycoon UI.
const source=riverwalkSource();
const {district,tycoonTraffic}=Function('ENGINE','document','MP_BUILD', 'return '+source.slice(
  source.indexOf('(()=>{')).replace('launch.onclick=()=>{','return {district,tycoonTraffic}; launch.onclick=()=>{'))(
    ENGINE,{createElement:()=>({style:{}}),querySelector:()=>({append(){}})},{flags:{riverwalk:true}});
const layout={cinema:[8,10],mill:[6.5,12.5],shop:[13,12],park:[10,12],street:[11.5,10]};
const ids=Object.keys(layout);
function draw(sites,plan,existing){
  const campaign=ENGINE.newGame(2027),records=existing?.records||[],start=records.length;
  campaign.tycoon={layout:sites,projects:plan?ids.map(id=>({id,concept:0,features:[],remaining:0,...plan})):[]};
  const before=JSON.stringify(campaign);
  const scene=existing?.scene||district((kind,x,z,w,d)=>records.push({kind,x,z,w,d}),campaign);
  if(existing){
    if(existing.scene)scene.updateTycoon(campaign.tycoon);
    else {existing.scene=scene;existing.records=records;}
  }
  const {groups,town,creek}=scene;
  assert.equal(JSON.stringify(campaign),before);
  const counts={};
  const expected=plan?.remaining?0:Math.min(8,Math.ceil((plan?.customers||0)/250));
  const changed=records.slice(start);
  assert.equal(changed.filter(r=>r.kind==='tycoon-visitor').length,expected*ids.length);
  for(const [id,[i,j]] of Object.entries(sites)){
    const x=(i-11)*16,z=(j-11)*16;
    const group=groups.find(g=>g.x===x&&g.z===z);
    assert.ok(group?.count>0,id+' occupies its parcel');
    counts[id]=group.count;
    const access=changed.find(r=>r.kind==='tycoon-path'&&r.x===x);
    assert.ok(access&&access.w>=2,id+' has a street entrance');
    assert.ok(records.some(r=>r.kind==='walk'&&Math.abs(r.x-x)<=(r.w+access.w)/2&&
      Math.abs(r.z-access.z)<=(r.d+access.d)/2+.001),id+' reaches a sidewalk');
    for(let k=group.first*12;k<(group.first+group.count)*12;k+=12){
      const u=town[k],v=town[k+2];
      if(Math.sign(z)*(v-z)>(id==='mill'?16:8)||!Number.isFinite(town[k+1])||Math.abs(u-x)>(id==='mill'||id==='street'?16:8)||
          !(Math.sign(z)*v>=6.35&&Math.abs(u-creek(v))>7.4))
        assert.fail(id+' crosses parcel, street or river at '+u+','+v);
    }
  }
  return counts;
}

test('MP-114 both layouts fit five sites along Main Street, including during construction',()=>{
  draw({...layout,park:layout.cinema,cinema:layout.park},{concept:2,features:[0,1,2]});
  const vacant=draw(layout,null),works=draw(layout,{remaining:1}),open=draw(layout,{});
  for(const id of ids)assert.equal(new Set([vacant[id],works[id],open[id]]).size,3,id);
});

test('MP-114 every concept and upgrade changes its own model',()=>{
  const base=draw(layout,{});
  for(const plan of [{concept:1},{concept:2},{features:[0]},{features:[1]},{features:[2]}]){
    const preview=draw(layout,plan);
    for(const id of ids)assert.notEqual(preview[id],base[id],id+' '+JSON.stringify(plan));
  }
});


test('MP-114 monthly customers determine visible visitors at open venues, capped at eight',()=>{
  const quiet=draw(layout,{customers:1}),busy=draw(layout,{customers:750}),full=draw(layout,{customers:3100});
  for(const id of ids)assert.ok(quiet[id]<busy[id]&&busy[id]<full[id],id);
});

const layouts=[layout,{...layout,park:layout.cinema,cinema:layout.park}];
test('MP-116 each path builds three cumulative, distinct additions without losing concept or feature geometry',()=>{
  for(const sites of layouts){
    const cache={};
    for(const concept of [0,1,2]){
      const plan={concept,features:[0,1,2],tier:1,path:null,customers:2500};
      const base=draw(sites,plan,cache);
      const {scene}=cache;
      const models=()=>ids.map(id=>{
        const [i,j]=sites[id],g=scene.groups.find(g=>g.x===(i-11)*16&&g.z===(j-11)*16);
        return scene.town.slice(g.first*12,(g.first+g.count)*12);
      });
      const original=models(),branches=[];
      for(const path of [0,1]){
        let last=original;
        for(const tier of [2,3,4]){
          draw(sites,{...plan,path,tier},cache);
          const next=models();
          ids.forEach((id,index)=>{
            assert.ok(next[index].length>last[index].length,id+' grows at tier '+tier);
            assert.deepEqual(next[index].subarray(0,last[index].length),last[index],id+' retains earlier improvements');
            if(path)assert.notDeepEqual(next[index].subarray(base[id]*12),branches[tier][index].subarray(base[id]*12),id+' distinct paths');
          });
          if(!path)branches[tier]=next;
          last=next;
        }
      }
    }
  }
});

test('MP-118 moving cars and walkers respond to population and actual open-site activity on both layouts',()=>{
  const population=5200;
  const demand=customers=>ids.map(id=>({id,concept:0,features:[],remaining:0,customers}));
  const quiet=tycoonTraffic({projects:[],population});
  const full=tycoonTraffic({projects:demand(3800),population});
  for(const kind of ['walkers','cars']){
    assert.ok(quiet[kind]<tycoonTraffic({projects:[],population:6900})[kind]);
    assert.ok(quiet[kind]<tycoonTraffic({projects:demand(100),population})[kind]);
    assert.ok(full[kind]>tycoonTraffic({projects:demand(100),population})[kind]);
    assert.equal(full[kind],tycoonTraffic({projects:demand(100000),population})[kind]);
    for(const projects of [demand(),demand(0),demand(3800).map(p=>({...p,remaining:1}))])
      assert.equal(tycoonTraffic({projects,population})[kind],quiet[kind]);
  }
  for(const layout of layouts){
    const campaign=ENGINE.newGame(2027),events=[];
    campaign.tycoon={layout,projects:demand(3800),population};
    const scene=district((kind,x,z,w,d,id)=>events.push({kind,x,z,id}),campaign);
    const sample=t=>{
      events.length=0;
      const vertices=scene.actors(t,-24,45,0);
      assert.ok(vertices.every(Number.isFinite));
      return {walkers:events.filter(e=>e.kind==='tycoon-walker'),cars:events.filter(e=>e.kind==='tycoon-car')};
    };
    const frames=Array.from({length:15},(_,t)=>sample(t));
    for(const kind of ['walkers','cars']){
      assert.equal(frames[0][kind].length,full[kind]);
      for(const id of ids){
        const [i,j]=layout[id],cx=(i-11)*16,side=Math.sign(j-11);
        const trips=frames.map(f=>f[kind].filter(p=>p.id===id));
        assert.equal(trips[0].length,full.sites[id][kind]);
        assert.notDeepEqual(trips[0],trips[1]);
        if(kind==='cars'){
          assert.ok(trips.flat().some(p=>Math.abs(p.x-cx)<8));
          assert.ok(trips.flat().every(p=>p.z*side===1.92));
        }else{
          assert.ok(trips.flat().some(p=>p.z*side<6.36),id+' sidewalk');
          assert.ok(trips.flat().some(p=>p.z*side>9&&Math.abs(p.x-cx)<1),id+' front door');
          assert.ok(trips.flat().every(p=>p.z*side>4.5&&Math.abs(p.x-cx)<14));
        }
      }
    }
    for(const {cars} of frames)for(const [i,car] of cars.entries()){
      assert.ok(cars.slice(i+1).every(p=>p.z!==car.z||Math.abs(p.x-car.x)>4.8),'cars keep a safe gap');
    }
    const mesh=scene.town;
    assert.equal(scene.updateTycoon({...campaign.tycoon,population:6900}),false);
    assert.equal(scene.town,mesh);
    assert.ok(sample(1).walkers.length>full.walkers);
    assert.equal(scene.updateTycoon({...campaign.tycoon,projects:demand(0)}),true);
    const empty=sample(1);
    for(const kind of ['walkers','cars'])assert.equal(empty[kind].length,quiet[kind]);
  }
});
