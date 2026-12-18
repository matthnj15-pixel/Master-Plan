import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {riverwalkSource} from '../scripts/riverwalk-source.mjs';

const northEnd=JSON.parse(readFileSync('neighborhoods/north-end.plan.json'));
function engine(livingTown){
  const context={module:{exports:{}},MP_BUILD:{flags:{livingTown,compositionPlans:true},northEnd}};
  vm.runInNewContext(readFileSync('src/engine.js','utf8'),context);
  return context.module.exports;
}
const E=engine(true);
test('MP-108 CityGen homes and roads settle once, preserve school access and leave old games intact',()=>{
  const s=E.newGame(11),old=engine(false).newGame(11);
  const homes=t=>t.grid.filter(c=>c.b?.type==='house').length;
  assert.equal(homes(s)-homes(old),5);
  assert.ok(!old.scenario.map.northEnd&&E.isSupportedSave(old));
  assert.ok(E.isSupportedSave(JSON.parse(JSON.stringify(s))));
  const roads=s.grid.filter(c=>c.road&&c.northStreet);
  let linked=[{x:14,y:2}];
  for(const _ of roads)linked.push(...roads.filter(c=>!linked.includes(c)&&linked.some(d=>Math.abs(d.x-c.x)+Math.abs(d.y-c.y)===1)));
  assert.equal(linked.length,roads.length+1);
  assert.equal(E.canBuildOn(s,11,15),false);
  for(let y=1;y<=4;y++)E.resolveYear(s);
  assert.equal(s.grid.filter(c=>c.northStreet&&c.b).length,5);
  assert.equal(s.phase,'election');
});
test('MP-109 Explore uses actual construction and completed sites and never edits the save',()=>{
  const district=vm.runInNewContext(riverwalkSource().replace('launch.onclick=()=>{','globalThis.generate=district; launch.onclick=()=>{')+'\ngenerate;',{
    ENGINE:E,MP_BUILD:{flags:{riverwalk:true}},document:{createElement:()=>({style:{}}),querySelector:()=>({append(){}})}
  });
  const s=E.newGame(17);
  function scene(){
    const before=JSON.stringify(s),marks=[];
    district(kind=>marks.push(kind),s);
    assert.equal(JSON.stringify(s),before);
    assert.equal(marks.filter(k=>k==='turnaround').length,1);
    return marks;
  }
  const approve=p=>E.approve(s,p,'cash',E.approvalRoute(s,p).id);
  approve(s.proposals.find(p=>p.kind==='bridge'));
  E.resolveYear(s);
  approve(s.proposals.find(p=>p.kind==='park'));
  const works=scene();
  assert.ok(works.includes('bridge-repaired'));
  assert.equal(works.filter(k=>k==='campaign-construction').length,4);
  E.resolveYear(s);
  const park=scene();
  assert.equal(park.filter(k=>k==='campaign-park').length,4);
  assert.ok(!park.includes('millParcel'));
});

test('MP-109 Keep existing buildings on unused or reassigned plots',()=>{
  const plots=vm.runInNewContext(riverwalkSource().replace('launch.onclick=()=>{','globalThis.pick=projectPlots; launch.onclick=()=>{')+'\npick;',{
    ENGINE:E,MP_BUILD:{flags:{riverwalk:true}},document:{createElement:()=>({style:{}}),querySelector:()=>({append(){}})}
  });
  const s=E.newGame(19),p={id:'test',kind:'initiative',layout:{cells:[{plot:[1,1],usedArea:1},{plot:[2,1],usedArea:0},{plot:[3,1],usedArea:2}]}};
  s.built.push(p);
  for(const i of [1,2,3])s.grid[24+i].b={type:'initiative',projectId:i===3?'other':'test'};
  assert.deepEqual(plots(p,s),[[1,1]]);
});
