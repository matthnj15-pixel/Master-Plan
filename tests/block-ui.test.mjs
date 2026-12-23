import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {chromium} from 'playwright';

test('MP-132 MP-133 MP-134 compare blocks, adapt a copy, open, remodel and recover a local career',async t=>{
  const out=mkdtempSync(join(tmpdir(),'mp-block-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  const build=channel=>execFileSync(process.execPath,['scripts/build.mjs','--channel',channel,'--out',out]);
  build('stable');
  assert.ok(!readFileSync(join(out,'index.html'),'utf8').includes('function blockWorkshop'));
  build('dev');
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const key='masterplan.dev.tycoon.v1',url='https://block.test/dev/';
  for(const width of [400,669]){
    const page=await browser.newPage({viewport:{width,height:width===400?820:951},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    page.setDefaultTimeout(6000);
    await page.route('**/*',r=>r.request().url()===url?r.fulfill({path:join(out,'index.html')}):r.abort());
    await page.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(n,...a){return n==='webgl2'?null:get.call(this,n,...a)};
    });
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const hud=page.locator('.tt');
    const tap=cmd=>hud.locator('[data-tt="'+cmd+'"]:visible').first().tap();
    const save=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const check=async()=>{
      assert.ok(await hud.locator('button:visible').evaluateAll(all=>all.every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)));
      assert.ok(await hud.locator('.ttSheet').evaluate(n=>n.scrollWidth<=n.clientWidth&&n.querySelector('.ttScroll').scrollWidth<=n.querySelector('.ttScroll').clientWidth+1));
    };
    await page.goto(url);
    const old={v:2,config:{role:0,background:2,goal:0,seed:0},actions:[],report:0,legacyCount:0};
    await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old]);
    await page.goto(url+'#tycoon');
    await tap('sites');await tap('visit:mill');await tap('block');
    await check();
    const first=await hud.locator('.bwReadout').innerText();
    await tap('bwFloors:1');
    assert.notEqual(await hud.locator('.bwReadout').innerText(),first);
    assert.deepEqual(await save(),old);
    await tap('bwBook');await hud.locator('input').fill('Foundry <A>');await tap('bwSave');
    const saved=await save();
    assert.equal(saved.v,3);assert.equal(saved.blocks.length,1);assert.deepEqual(saved.actions,[]);
    await tap('bwForm:1');await tap('bwTest');await check();
    assert.match(await hud.innerText(),/Foundry <A>/);
    assert.match(await hud.innerText(),/12 months/);
    assert.deepEqual(await save(),saved);
    // Swapping the saved baseline into the editor must never mutate the notebook.
    await tap('bwSwap');await tap('bwEdit');await tap('bwFloors:1');
    await tap('bwFloors:1');await tap('bwFloors:1');await tap('bwFloors:1');await tap('bwForm:2');
    await tap('bwTest');
    assert.match(await hud.innerText(),/Trial assumes funding/);
    await tap('bwReview');
    assert.ok(await hud.locator('[data-tt=bwBuild]').isDisabled());
    await tap('bwFirst');await tap('visit:mill');await tap('town');await tap('advance');
    assert.deepEqual((await save()).blocks,saved.blocks);
    await page.reload();
    await tap('sites');await tap('visit:shop');await tap('block');await tap('bwBook');await tap('bwLoad:0');
    for(let i=0;i<5;i++){await check();await tap('bwNext');}
    await check();await tap('bwBuild');
    const funded=await save();
    assert.equal(funded.actions.at(-1).id,'shop');
    assert.deepEqual(funded.actions.at(-1).block,saved.blocks[0].block);
    await tap('advance');
    for(let i=0;i<15&&!(await save()).report;i++)await tap('advance');
    await hud.locator('[data-screen=opening]').waitFor();
    assert.match(await hud.innerText(),/Foundry <A>/);
    await tap('town');await tap('portfolio');await tap('visit:shop');await tap('block');await tap('bwFloors:-1');await tap('bwReview');await tap('bwBuild');
    assert.equal((await save()).actions.filter(a=>a.type==='block').length,2);
    assert.deepEqual((await save()).blocks,saved.blocks);
    const bad={...saved,blocks:[{name:'Broken',block:{floors:-1}}]};
    await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,bad]);
    await page.reload();await hud.locator('[data-screen=warning]').waitFor();
    assert.deepEqual(await save(),bad);assert.deepEqual(errors,[]);
    await page.close();
  }
});
