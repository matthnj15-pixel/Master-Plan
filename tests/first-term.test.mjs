import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

test('MP-109 Four years of decisions, a reload, the debate and election use the same town',async t=>{
  const out=mkdtempSync(join(tmpdir(),'mp-first-term-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',out]);
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:669,height:951},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const tap=selector=>page.locator(selector).first().tap();
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('masterplan.dev.save.v4')).state);
  await page.goto(pathToFileURL(join(out,'index.html')).href);
  await tap('[data-term] summary');
  await tap('[data-goal=walk]');
  await page.locator('[data-term]').filter({hasText:'Goal 53'}).waitFor();
  await tap('.item[data-open=bridge]');
  await tap('[data-approve=cash]');
  await page.locator('[data-visit=pending]').first().waitFor();
  for(let year=1;year<=4;year++){
    if(year>1){
      const id=['','','park','studenthousing','subdivision'][year];
      await tap('.item[data-open='+id+']');
      await tap('#sheetRoot [data-hear]');
      await tap('[data-fund]:enabled');
      await tap('[data-act=vote]');
      await tap('#sheetRoot .btn.primary[data-act=close]');
    }
    await tap('#endBtn');
    await page.locator('#sheetRoot [data-term]').waitFor();
    const s=await state();
    assert.equal(s.facts.termGoal,'walk');
    assert.equal(s.year,year+1);
    assert.equal(s.scenario.map.northEnd.lots.length,5);
    assert.equal(s.history.length,year+1);
    if(year===1)assert.ok(await page.locator('#sheetRoot [data-visit=built]').count());
    if(year<4)await tap('#sheetRoot [data-act=close]');
    if(year===2){
      await page.reload();
      await page.locator('[data-term]').filter({hasText:'Goal 53'}).waitFor();
      assert.equal((await state()).year,3);
    }
  }
  await tap('#sheetRoot [data-act=election]');
  await tap('#sheetRoot button[data-theme]');
  await tap('[data-act=toDebate]');
  await tap('[data-resp=record]');
  await tap('[data-act=count]');
  await page.locator('#sheetRoot .big').first().waitFor();
  assert.ok(['won','lost'].includes((await state()).phase));
  if((await state()).phase==='won'){
    await tap('[data-act=keepPlaying]');
    await page.locator('#sheetRoot .pane').waitFor({state:'detached'});
    assert.equal((await state()).phase,'agenda');
  }
  assert.deepEqual(errors,[]);
});
