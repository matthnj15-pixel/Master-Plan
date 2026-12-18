import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateLane} from '../scripts/neighborhood.mjs';
import engine from '../src/engine.js';

const load=name=>JSON.parse(readFileSync(new URL('../neighborhoods/'+name,import.meta.url)));
const pack=load('north-end.json'),plan=load('north-end.plan.json');

test('MP-106 CityGen replays the shipped lane with connected frontage and declared assets',()=>{
  assert.deepEqual(generateLane(pack),plan);
  assert.deepEqual(plan.path[0],pack.entrance);
  const {grid}=engine.MILLBROOKE.map;
  const [x,z]=pack.entrance;
  assert.ok(grid.some(c=>c.road&&(c.x-11)*16===x+8&&(c.y-11)*16===z));
  const [west,north,east,south]=pack.bounds;
  for(const c of grid){
    const x=(c.x-11)*16,z=(c.y-11)*16;
    if(x>west&&x<east&&z>north&&z<south)
      assert.ok(!c.site&&!c.b&&!c.road&&c.t==='grass','Reserve only open land');
  }
  assert.equal(plan.lots.length,5);
  assert.ok(Math.abs(plan.path.at(-1)[1]-z)>10,'The lane bends into the valley');
  for(const lot of plan.lots){
    assert.ok(pack.assets.some(a=>a.id===lot.asset));
    const sn=Math.sin(lot.yaw),cs=Math.cos(lot.yaw);
    for(const [u,d] of [[0,lot.front],[5.87,lot.drive]]){
      const x=lot.x+sn*d+cs*u,z=lot.z+cs*d-sn*u;
      const distance=Math.min(...plan.path.slice(1).map(([x2,z2],i)=>{
        const [x1,z1]=plan.path[i],dx=x2-x1,dz=z2-z1;
        const f=Math.max(0,Math.min(1,((x-x1)*dx+(z-z1)*dz)/(dx*dx+dz*dz)));
        return Math.hypot(x-x1-dx*f,z-z1-dz*f);
      }));
      assert.ok(Math.abs(distance-plan.half-plan.walk)<.025,'Approach ends at outer sidewalk edge');
    }
  }
  assert.throws(()=>generateLane({...pack,assets:[{id:'unregistered'}]}),/asset/);
  assert.throws(()=>generateLane({...pack,bounds:[30,-150,40,-140]}),/No connected/);
});
