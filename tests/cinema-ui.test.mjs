import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';

test('MP-121 MP-122 MP-123 MP-124 MP-125 touch cinema workshop, research, premiere, reports, storage protection and flag boundary',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'mp-film-'));
  t.after(()=>rmSync(dir,{force:true,recursive:true}));
  for(const channel of ['stable','dev']){
    execFileSync(process.execPath,['scripts/build.mjs','--channel',channel,'--out',dir]);
    assert.equal(readFileSync(join(dir,'index.html'),'utf8').includes('playCinema'),channel==='dev');
  }
  const b=await chromium.launch();t.after(()=>b.close());
  const key='masterplan.dev.cinema.v1',old='masterplan.dev.tycoon.v1';
  for(const width of [400,669]){
    const p=await b.newPage({viewport:{width,height:width===400?820:951},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9500);
    const url='https://cinema.test/dev/';
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:join(dir,'index.html')}):r.abort());
    await p.goto(url);
    await p.evaluate(k=>localStorage.setItem(k,'untouched'),old);
    await p.locator('#playCinema').tap();
    const scope=p.locator('#cinema');
    const tap=c=>scope.locator('[data-c="'+c+'"]:visible').first().tap();
    const screen=c=>scope.locator('[data-page="'+c+'"]').waitFor();
    const bytes=()=>p.evaluate(k=>localStorage.getItem(k),key);
    const check=async()=>{
      assert.deepEqual(await scope.locator('button:visible').evaluateAll(bs=>bs.filter(b=>b.offsetHeight<44||b.offsetWidth<44).map(b=>b.dataset.c)),[]);
      assert.ok(await scope.locator('main').evaluate(m=>m.scrollWidth<=m.clientWidth+1));
    };
    await screen('home');await check();await tap('design');await tap('studio');await screen('studio');
    await scope.locator('input').fill('Star <Hall>');await tap('slot:0');await tap('slot:1');await screen('edit');
    const img=()=>scope.locator('canvas').evaluate(c=>c.toDataURL().slice(-5000));
    const before=await img();await tap('part:1');assert.notEqual(await img(),before);await check();
    await tap('studio');await scope.locator('input').fill('North Star <Hall>');
    await tap('schedule');await tap('film:4');await tap('studio');
    await tap('customize');await tap('undo');
    const restored=JSON.parse(await bytes()).drafts[0];
    assert.equal(restored.name,'North Star <Hall>');
    assert.equal(restored.policy.film,4);
    assert.equal(restored.design.facade,0);
    await tap('slot:1');await tap('part:1');
    await tap('studio');await tap('trial');await tap('crowd:450');await check();await tap('studio');await tap('save');await tap('plans');await screen('plans');await tap('studio');
    await tap('research');await screen('research');await check();await tap('back');
    await tap('schedule');await screen('schedule');await tap('film:4');await tap('review');await screen('review');await check();
    await tap('build');await screen('home');
    const oldSave=await bytes();await p.reload();await screen('home');assert.equal(await bytes(),oldSave);
    for(let i=0;i<9&&!await scope.locator('[data-page=report]').count();i++)await tap('week');
    await screen('report');await check();
    assert.match(await scope.locator('main').innerText(),/Star <Hall>/);
    await tap('home');await tap('ledger');await screen('ledger');await tap('back');
    await tap('manage');await tap('plus');await tap('apply');await screen('home');
    await tap('design');await tap('studio');await tap('slot:4');await tap('part:1');await tap('studio');
    await p.reload();await tap('design');await tap('studio');await screen('studio');
    assert.equal((JSON.parse(await bytes())).drafts[0].design.seat,1);
    await tap('home');await tap('market:1');await tap('design');await tap('studio');await tap('plans');await tap('use:0');
    await screen('studio');assert.equal((JSON.parse(await bytes())).drafts[1].design.facade,1);
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),old),'untouched');
    await p.evaluate(k=>localStorage.setItem(k,'broken'),key);await tap('slot:0');await tap('slot:1');await tap('part:0');await screen('warning');
    await p.reload();await screen('warning');assert.equal(await bytes(),'broken');
    assert.deepEqual(errors,[]);await p.close();
  }
});
