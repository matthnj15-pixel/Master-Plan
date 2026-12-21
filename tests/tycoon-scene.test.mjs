import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {riverwalkSource} from '../scripts/riverwalk-source.mjs';

const ENGINE=createRequire(import.meta.url)('../src/engine.js');
// Exercise the offline source without a GPU or a Tycoon UI.
const source=riverwalkSource();
const district=Function('ENGINE','document','MP_BUILD', 'return '+source.slice(
  source.indexOf('(()=>{')).replace('launch.onclick=()=>{','return district; launch.onclick=()=>{'))(
    ENGINE,{createElement:()=>({style:{}}),querySelector:()=>({append(){}})},{flags:{riverwalk:true}});
const layout={cinema:[8,10],mill:[6.5,12.5],shop:[13,12],park:[10,12],street:[11.5,10]};
const ids=Object.keys(layout);
function draw(sites,plan){
  const campaign=ENGINE.newGame(2027),records=[];
  campaign.tycoon={layout:sites,projects:plan?ids.map(id=>({id,concept:0,features:[],remaining:0,...plan})):[]};
  const before=JSON.stringify(campaign);
  const {groups,town,creek}=district((kind,x,z,w,d)=>records.push({kind,x,z,w,d}),campaign);
  assert.equal(JSON.stringify(campaign),before);
  const counts={};
  const expected=plan?.remaining?0:Math.min(8,Math.ceil((plan?.customers||0)/250));
  assert.equal(records.filter(r=>r.kind==='tycoon-visitor').length,expected*ids.length);
  for(const [id,[i,j]] of Object.entries(sites)){
    const x=(i-11)*16,z=(j-11)*16;
    const group=groups.find(g=>g.x===x&&g.z===z);
    assert.ok(group?.count>0,id+' occupies its parcel');
    counts[id]=group.count;
    const access=records.find(r=>r.kind==='tycoon-path'&&r.x===x);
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
