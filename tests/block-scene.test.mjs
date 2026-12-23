import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {riverwalkSource} from '../scripts/riverwalk-source.mjs';

const ENGINE=createRequire(import.meta.url)('../src/engine.js');
const source=riverwalkSource();
const {district}=Function('ENGINE','document','MP_BUILD','return '+source.slice(source.indexOf('(()=>{'))
  .replace('launch.onclick=()=>{','return {district}; launch.onclick=()=>{'))(
    ENGINE,{createElement:()=>({style:{}}),querySelector:()=>({append(){}})},{flags:{riverwalk:true}});
const layout={cinema:[8,10],mill:[6.5,12.5],shop:[13,12],park:[10,12],street:[11.5,10]};
const block={form:0,coverage:55,floors:4,unit:1,retail:40,parking:0,amenity:0,structure:1};
const study={units:20,occupied:18,shops:3,spaces:8,trips:35,traffic:42};
function place(id,overrides={}){
  const campaign=ENGINE.newGame(2027),events=[];
  const project={id,concept:0,features:[],remaining:0,block,study,...overrides};
  campaign.tycoon={layout,projects:[project]};
  const before=JSON.stringify(campaign.tycoon);
  const scene=district((kind,x,z,w,d)=>events.push({kind,x,z,w,d}),campaign);
  const [i,j]=layout[id],x=(i-11)*16,z=(j-11)*16;
  const model=()=>{
    const group=scene.groups.find(g=>g.x===x&&g.z===z);
    return scene.town.slice(group.first*12,(group.first+group.count)*12);
  };
  const draw=next=>{
    events.length=0;
    return scene.updateTycoon({layout,projects:[next]});
  };
  assert.equal(JSON.stringify(campaign.tycoon),before);
  return {x,z,scene,project,updates:events,model,draw};
}
const points=model=>Array.from({length:model.length/12},(_,i)=>model.subarray(i*12,i*12+3));
const maxHeight=model=>Math.max(...points(model).map(p=>p[1]));
const inside=({x,z,w,d},u,v)=>Math.abs(u-x)<w/2&&Math.abs(v-z)<d/2;

test('MP-132 every mixed-use control updates the lot mesh, while unrelated study totals can reuse it',()=>{
  const lot=place('street'),base=lot.model();
  assert.equal(lot.draw({...lot.project,study:{...study,occupied:20}}),false);
  for(const [field,value] of Object.entries({form:1,coverage:80,floors:8,unit:2,retail:0,parking:1,amenity:2,structure:0})){
    assert.equal(lot.draw({...lot.project,block:{...block,[field]:value}}),true,field);
    assert.notDeepEqual(lot.model(),base,field);
    assert.equal(lot.draw(lot.project),true);
    assert.deepEqual(lot.model(),base,field);
  }
  assert.equal(lot.draw({...lot.project,study:{...study,shops:1}}),true);
  assert.notDeepEqual(lot.model(),base);
});

test('MP-132 the three mixed-use parcels fit the street and river, keep clear approaches, and support eight stories',()=>{
  for(const id of ['mill','street','shop']){
    const lot=place(id),side=Math.sign(lot.z),halfWidth=id==='shop'?8:16,halfDepth=id==='mill'?16:8;
    for(const form of [0,1,2]){
      assert.equal(lot.draw({...lot.project,block:{...block,form,coverage:80,floors:8,parking:form,amenity:form}}),true);
      const data=lot.model(),positions=points(data);
      assert.ok(maxHeight(data)>20&&maxHeight(data)<26);
      assert.ok(data.length/36<7000,id+' form '+form+' has '+data.length/36+' triangles');
      for(const [x,y,z] of positions){
        if(!(Number.isFinite(y)&&Math.abs(x-lot.x)<=halfWidth&&side*(z-lot.z)<=halfDepth&&
            side*z>=6.35&&Math.abs(x-lot.scene.creek(z))>7.4))
          assert.fail(id+' crosses a parcel, street, or river at '+x+','+z);
      }
      const masses=lot.updates.filter(e=>e.kind==='tycoon-'+id);
      const entrance=lot.updates.find(e=>e.kind==='tycoon-block-entrance');
      assert.ok(masses.length&&entrance&&lot.updates.some(e=>e.kind==='tycoon-path'));
      assert.ok(!masses.some(m=>inside(m,entrance.x,entrance.z)),'entry lies outside solid collision');
      if(form===2)assert.ok(!masses.some(m=>inside(m,lot.x,lot.z)),'open courtyard remains outside collision');
    }
  }
});

test('MP-132 an under-construction block keeps scaffolding and opens into its frozen design',()=>{
  const lot=place('mill',{remaining:2,block:{...block,form:2,floors:8}}),works=lot.model();
  assert.ok(maxHeight(works)<12);
  assert.equal(lot.draw({...lot.project,remaining:1}),false);
  assert.equal(lot.draw({...lot.project,remaining:0}),true);
  assert.ok(maxHeight(lot.model())>20);
  assert.notDeepEqual(lot.model(),works);
});
