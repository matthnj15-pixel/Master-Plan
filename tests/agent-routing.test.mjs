import test from 'node:test';
import assert from 'node:assert/strict';
import {route} from '../scripts/agent-route.mjs';
test('MP-085 risk controls minimum review and unknown or shared paths widen local checks',()=>{
  assert.equal(route('high','low',['docs/packs.md']).tier,3);
  assert.equal(route('high','high',['src/workspace.js']).tier,4);
  assert.equal(route('low','low',['src/workspace.js']).tier,3);
  assert.equal(route('low','medium',['packs/main-street.json']).tier,1);
  assert.equal(route('low','low',['docs/packs.md']).tier,0);
  for(const paths of [[],['outside'],['src/engine.js'],['packs/a.json','scripts/build.mjs']])
    assert.deepEqual(route('low','low',paths).check,['npm','test']);
  const pick=route('medium','medium',['packs/b.json','packs/a.json']);
  assert.equal(pick.tier,2);
  assert.equal(pick.check.filter(x=>x==='tests/packs.test.mjs').length,1);
  assert.ok(pick.check.includes('tests/pack-ui.test.mjs'));
  assert.throws(()=>route('unknown','low',[]));
});

test('MP-085 each team role has an explicit model and effort with bounded content work',async()=>{
  const {readFileSync}=await import('node:fs');
  for(const name of ['content-builder','frontend','backend','bug-squasher','project-manager','playwright-qa','senior-reviewer']){
    const config=readFileSync(new URL('../.codex/agents/'+name+'.toml',import.meta.url),'utf8');
    assert.ok(config.includes('name = "' + name.replaceAll('-','_') + '"'));
    assert.match(config,/^model = "[^"]+"$/m);
    const effort=name==='content-builder'?'low':name==='senior-reviewer'?'high':'medium';
    assert.ok(config.includes('model_reasoning_effort = "' + effort + '"'));
  }
});
