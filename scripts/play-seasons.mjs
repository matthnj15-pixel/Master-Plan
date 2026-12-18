// Opt-in touch soak. Time spent on each screen is scripted, not a pacing metric.
// First build the Dev page. Pass 0 to exercise the same route without waits.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const duration=Number(process.argv[2]??1800)*1000;
assert.ok(Number.isFinite(duration)&&duration>=0);
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:400,height:820},isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(resolve('dist/index.html')).href+'#seasons');
  const view=name=>page.waitForSelector('[data-page="'+name+'"]');
  const button=id=>page.locator('[data-do="'+id+'"]:visible').last();
  const tap=id=>button(id).tap();
  const planner=()=>page.evaluate(()=>localStorage.getItem('masterplan.dev.save.v4'));
  await view('map');
  await page.waitForSelector('#riverwalk[data-ready=true]');
  await page.waitForFunction(()=>localStorage.getItem('masterplan.dev.save.v4'));
  const bytes=await planner(),start=Date.now();
  const at=f=>page.waitForTimeout(Math.max(0,start+f*duration/16-Date.now()));
  const choices=[0,0,1,2,2,0,1,2,0,1,2,1,0,2,0,1];
  for(let i=0;i<16;i++){
    if(i===8){
      await page.reload();await view('map');
      await page.waitForSelector('#riverwalk[data-ready=true]');
    }
    if(i%4===0){
      await tap('roam');await tap('street');await at(i+.06);
      await tap('record');await tap('return');await tap('return');await view('map');
      await tap('invite');await tap('other');await tap('pledge');
    }
    await at(i+.1);await tap('meet');await view('meet');await at(i+.22);
    await tap('see0');await view('preview');await at(i+.34);
    await tap('next');await at(i+.47);await tap('next');await at(i+.59);
    for(let n=2;n>choices[i];n--)await tap('prev');
    if(i%4===0&&await button('deal').count()){
      await tap('deal');
      if(await button('choose').isDisabled())await tap('deal');
    }
    for(let k=0;k<3&&await button('choose').isDisabled();k++)await tap('next');
    await at(i+.72);await tap('choose');await view('paper');await at(i+.78);
    console.log(i+1,await page.locator('.stPanel h2').innerText(),await page.locator('.stStrip').innerText());
    assert.equal(await page.locator('[data-fallback=true]').count(),0);
    await at(i+.92);await tap('advance');await view(i===15?'election':'map');
    assert.equal(await planner(),bytes);
    await at(i+1);
  }
  console.log(Date.now()-start,'ms',await page.locator('.stPanel').innerText());
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
