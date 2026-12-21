import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {chromium} from 'playwright';

const key='masterplan.dev.tycoon.v1';
const shop={type:'build',id:'shop',concept:0,features:[1],audience:0,name:'Gus & Jo'};
const legacy={v:1,config:{role:2,background:2,goal:1,seed:1},report:1,
  actions:[{...shop,id:'cinema',name:'Grand',features:[]},shop,...Array(2).fill({type:'advance'})]};
// A real v1 opening report must still be present on migration.
test('MP-116 MP-117 MP-118 MP-119 MP-120 continue a previous opening, price and improve it, inspect the town and export only this career',async t=>{
  const out=mkdtempSync(join(tmpdir(),'mp-growth-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',out]);
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  for(const width of [400,669]){
    const p=await browser.newPage({viewport:{width,height:width===400?820:951},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const url='https://career.test/dev/';
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:join(out,'index.html')}):r.abort());
    p.setDefaultTimeout(12000);
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(n,...a){return n==='webgl2'?null:get.call(this,n,...a)};
    });
    const tap=cmd=>p.locator('.tt [data-tt="'+cmd+'"]:visible').first().tap();
    const screen=name=>p.locator('.tt [data-screen="'+name+'"]').waitFor();
    const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    await p.goto(url);
    await p.evaluate(([k,v])=>{
      localStorage.setItem(k,JSON.stringify(v));
      localStorage.setItem('masterplan.dev.seasons.v1','PRIVATE_SEASON');
    },[key,legacy]);
    await p.goto(url+'#tycoon');
    await screen('opening');
    assert.deepEqual(await save(),legacy);
    await tap('town');await screen('map');
    assert.equal((await save()).legacyCount,legacy.actions.length);
    await tap('population');await screen('population');await tap('town');
    await tap('portfolio');await tap('visit:cinema');await tap('operate');
    await tap('price:0');await tap('staff:2');await tap('apply');await screen('visit');
    assert.equal((await save()).actions.at(-1).type,'operate');
    await tap('town');await tap('advance');await screen('map');
    await tap('finance');await screen('finance');await tap('town');
    await tap('events');await screen('events');await tap('event:0');await tap('book');
    await tap('advance');await tap('portfolio');await tap('visit:shop');await tap('operate');
    await tap('price:2');await tap('apply');await tap('town');await tap('intel');
    assert.match(await p.locator('.tt').innerText(),/after the \$1,200 fee/);
    await tap('town');
    await tap('portfolio');await tap('visit:cinema');
    assert.equal(await p.locator('.tt [data-tt=design]').count(),0);
    const old=await save();
    await tap('grow');await tap('path:0');await screen('preview');
    assert.match(await p.locator('.tt').innerText(),/Capacity\s+[0-9,]+ → [0-9,]+/);
    assert.match(await p.locator('.tt').innerText(),/Permanent choice/);
    assert.deepEqual(await save(),old);
    await tap('confirm');await screen('visit');
    const funded=await save();
    assert.equal(funded.actions.at(-1).type,'upgrade');
    await p.reload();await screen('map');assert.deepEqual(await save(),funded);
    await tap('goal');await tap('history');await screen('history');
    const exportPromise=p.waitForEvent('download');
    await tap('export');
    const downloaded=readFileSync(await (await exportPromise).path(),'utf8');
    assert.deepEqual(JSON.parse(downloaded).career,funded);
    assert.ok(!downloaded.includes('PRIVATE_SEASON'));
    assert.deepEqual(errors,[]);
    await p.close();
  }
});
