import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {chromium} from 'playwright';

const key='masterplan.dev.tycoon.v1';
test('MP-112 MP-115 mobile tycoon starts, previews, builds, resumes and protects saves on both portrait sizes',async t=>{
  const out=mkdtempSync(join(tmpdir(),'tycoon-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  const build=channel=>execFileSync(process.execPath,['scripts/build.mjs','--channel',channel,'--out',out]);
  build('stable');
  assert.ok(!readFileSync(join(out,'index.html'),'utf8').includes('playTycoon'));
  build('dev');
  // Use a stable Pages-like origin. Chromium can give file: a fresh
  // localStorage area on reload, especially when workers run concurrently.
  const url='https://master-plan.test/dev/';
  const html=readFileSync(join(out,'index.html'),'utf8');
  const browser=await chromium.launch();t.after(()=>browser.close());
  for(const width of [400,669]){
    const p=await browser.newPage({viewport:{width,height:width===400?820:951},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    await p.route('**/*',route=>route.request().url()===url
      ?route.fulfill({contentType:'text/html',body:html}):route.abort());
    p.setDefaultTimeout(8000);
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:get.call(this,name,...args);};
      localStorage.setItem('masterplan.dev.seasons.v1','unchanged');
    });
    const tap=action=>p.locator('.tt [data-tt="'+action+'"]:visible').first().tap();
    const saved=()=>p.evaluate(k=>localStorage.getItem(k),key);
    await p.goto(url);
    await p.locator('#playTycoon').tap();
    await tap('select:0');await tap('next');await tap('select:0');await tap('next');
    await tap('select:0');await tap('next');await tap('start');
    const initial=await saved();
    await tap('sites');await tap('visit:cinema');await tap('design');await tap('next');
    await tap('next');await tap('next');
    await p.locator('.tt input').fill('The <Grand>');
    assert.equal(await saved(),initial);
    await tap('build');
    await p.locator('.tt [data-screen=visit]').waitFor();
    assert.equal(JSON.parse(await saved()).actions.length,1);
    await p.goto(url+'#tycoon');await p.reload();
    await p.locator('.tt [data-screen=map]').waitFor();
    await tap('advance');
    await p.locator('.tt .ttHead').getByText('Jan 2027').waitFor();
    await tap('advance');
    await p.locator('.tt [data-screen=opening]').waitFor();
    assert.match(await p.locator('.tt [data-screen=opening]').innerText(),/The <Grand>/);
    await tap('town');await tap('portfolio');
    assert.match(await p.locator('.tt').innerText(),/The <Grand>/);
    assert.equal(await p.evaluate(()=>localStorage.getItem('masterplan.dev.seasons.v1')),'unchanged');
    assert.ok(await p.locator('.tt button:visible').evaluateAll(nodes=>nodes.every(n=>n.offsetHeight>=44&&n.offsetWidth>=44)));
    await tap('town');
    await p.evaluate(k=>{
      const saved=JSON.parse(localStorage.getItem(k));
      localStorage.setItem(k,JSON.stringify({...saved,config:{...saved.config,seed:2031}}));
    },key);
    await p.reload();
    assert.equal(JSON.parse(await saved()).config.seed,2031);
    await tap('goal');
    assert.match(await p.locator('.tt').innerText(),/Garden district/);
    await tap('town');await p.evaluate(k=>localStorage.setItem(k,'broken'),key);await tap('advance');
    await p.locator('.tt [data-screen=warning]').waitFor();
    assert.equal(await saved(),'broken');
    await p.reload();await p.locator('.tt [data-screen=warning]').waitFor();
    assert.equal(await saved(),'broken');
    assert.deepEqual(errors,[]);
    await p.close();
  }
});
