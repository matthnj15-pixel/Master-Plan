import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';

test('MP-126 MP-127 MP-128 MP-129 MP-130 design three independent rooms, reopen drafts, book each and see results',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'cinema-studio-'));
  t.after(()=>rmSync(dir,{force:true,recursive:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',dir]);
  const b=await chromium.launch();t.after(()=>b.close());
  for(const [width,height] of [[400,820],[669,951],[726,512]]){
    const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
    const url='https://studio.test/dev/';
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:join(dir,'index.html')}):r.abort());
    await p.goto(url+'#cinema');
    const ui=p.locator('#cinema');
    const tap=cmd=>ui.locator('[data-c="'+cmd+'"]:visible').first().tap();
    const file=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('masterplan.dev.cinema.v1')));
    const rooms=async()=>(await file()).drafts[0].design.rooms;
    const check=async()=>{
      assert.deepEqual(await ui.locator('button:visible').evaluateAll(bs=>bs.filter(b=>b.offsetHeight<44||b.offsetWidth<44).map(b=>b.dataset.c)),[]);
      assert.ok(await ui.locator('main').evaluate(m=>m.scrollWidth<=m.clientWidth+1));
    };
    await tap('design');await tap('studio');await tap('rooms');await check();
    await tap('duplicate');await tap('duplicate');
    assert.deepEqual((await rooms()).map(r=>r.cols*r.rows),[40,40,40]);
    await tap('room:1');await tap('phase:1');await check();
    await tap('inc:rows');assert.deepEqual((await rooms()).map(r=>r.rows),[5,6,5]);
    await tap('undo');await tap('phase:2');await tap('pick:fabric-2');
    assert.deepEqual((await rooms()).map(r=>r.fabric),[0,2,0]);
    await tap('view:4');await tap('inc:row');await check();
    await tap('view:1');await tap('pin');await tap('phase:3');await tap('inc:screen');
    await tap('swap');assert.equal((await rooms())[1].screen,18);
    await tap('rooms');await tap('library');await ui.locator('input').fill('Orchid 40');await tap('storeRoom');
    assert.equal((await file()).templates[0].name,'Orchid 40');
    await p.reload();await tap('design');await tap('studio');await tap('rooms');await tap('library');
    await tap('addTemplate:0');assert.equal((await rooms()).length,4);
    await tap('removeRoom');assert.equal((await rooms()).length,3);
    await tap('studio');await tap('schedule');await tap('book:2');await tap('film:5');
    assert.equal((await file()).drafts[0].policy.bill[2],5);
    await tap('review');await check();await tap('build');
    for(let i=0;i<10&&!await ui.locator('[data-page=report]').count();i++)await tap('week');
    assert.match(await ui.locator('main').innerText(),/Signal from Europa/);
    if(width===400){
      await tap('home');await tap('design');await tap('studio');await tap('rooms');await tap('duplicate');
      await tap('studio');await tap('schedule');await tap('book:3');await tap('film:7');await tap('studio');
      await tap('home');await tap('manage');await tap('plus');await tap('book:1');await tap('film:2');await tap('apply');
      const plan=(await file()).drafts[0].policy;
      assert.deepEqual(plan.bill,[0,2,5,7]);assert.equal(plan.price,12);
    }
    assert.deepEqual(errors,[]);
    await p.close();
  }
});

test('MP-129 legacy cinema draft can be converted and corrupt room data stays protected',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'cinema-legacy-'));
  t.after(()=>rmSync(dir,{force:true,recursive:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',dir]);
  const b=await chromium.launch();t.after(()=>b.close());
  const p=await b.newPage({serviceWorkers:'block'}),key='masterplan.dev.cinema.v1';
  const url='https://studio.test/dev/';
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:join(dir,'index.html')}):r.abort());
  await p.goto(url);
  const old=await p.evaluate(key=>{
    const blob=JSON.stringify({v:1,actions:[],drafts:[{name:'Old star',design:{...CINEMA_KIT.defaults},policy:{...CINEMA_GAME.standard},palette:1},null,null],focus:0,report:null});
    localStorage.setItem(key,blob);return blob;
  },key);
  await p.locator('#playCinema').click();
  const get=()=>p.evaluate(k=>localStorage.getItem(k),key);
  assert.equal(await get(),old);
  await p.locator('#cinema [data-c=design]').first().click();await p.locator('#cinema [data-c=convert]').click();
  const converted=JSON.parse(await get());
  assert.equal(converted.v,2);assert.equal(converted.drafts[0].name,'Old star');
  converted.drafts[0].design.rooms[0].rows=-1;
  const bad=JSON.stringify(converted);
  await p.evaluate(([k,v])=>localStorage.setItem(k,v),[key,bad]);await p.reload();
  await p.locator('#cinema [data-page=warning]').waitFor({timeout:5000});assert.equal(await get(),bad);
});

test('MP-129 Dev Cinema Studio reopens a custom room without network or AI',async t=>{
  const {createServer}=await import('node:http');
  const dir=mkdtempSync(join(tmpdir(),'cinema-offline-'));
  t.after(()=>rmSync(dir,{force:true,recursive:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',dir]);
  const server=createServer((req,res)=>{
    const file=req.url==='/dev/'?'index.html':req.url==='/dev/offline-worker.js'?'offline-worker.js':null;
    if(!file)return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':file.endsWith('.js')?'application/javascript':'text/html'}).end(readFileSync(join(dir,file)));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
  const b=await chromium.launch();t.after(()=>b.close());
  const ctx=await b.newContext({isMobile:true,hasTouch:true,viewport:{width:400,height:820}});
  const url='http://127.0.0.1:'+server.address().port+'/dev/#cinema';
  let p=await ctx.newPage();
  const tap=cmd=>p.locator('#cinema [data-c="'+cmd+'"]').first().tap({timeout:7000});
  await p.goto(url);
  await p.waitForFunction(()=>navigator.serviceWorker.controller&&window.MP_OFFLINE_STATUS==='ready',null,{timeout:12000});
  await tap('design');await tap('studio');await tap('rooms');await tap('room:0');await tap('phase:1');await tap('number:cols');
  await p.locator('#cinema input').fill('20');await tap('applyNum');
  await tap('fit');await p.close();await ctx.setOffline(true);server.close();
  p=await ctx.newPage();await p.goto(url);
  await tap('design');await tap('studio');await tap('rooms');await tap('room:0');
  assert.match(await p.locator('#cinema .telemetry').innerText(),/100/);
  await tap('phase:1');await tap('dec:cols');
  assert.match(await p.locator('#cinema .telemetry').innerText(),/95/);
});
