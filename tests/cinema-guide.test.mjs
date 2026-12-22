import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';

test('MP-131 MP-126 MP-130 walk from the street to three screens and signing on touch',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'cinema-guide-'));
  t.after(()=>rmSync(dir,{force:true,recursive:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',dir]);
  const b=await chromium.launch();t.after(()=>b.close());
  for(const [width,height] of [[400,820],[669,951],[726,512]]){
    const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
    const url='https://studio.test/dev/';
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:join(dir,'index.html')}):r.abort());
    await p.goto(url+'#cinema');
    const ui=p.locator('#cinema'),tap=cmd=>ui.locator('[data-c="'+cmd+'"]:visible').first().tap();
    const draft=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('masterplan.dev.cinema.v1')).drafts[0]);
    const step=async name=>{
      await ui.locator('[data-step="'+name+'"]').waitFor();
      assert.deepEqual(await ui.locator('button:visible,canvas,main').evaluateAll(nodes=>nodes.filter(e=>{
        const r=e.getBoundingClientRect();
        return r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||r.height<44||r.width<44||
          (e.tagName==='MAIN'&&(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1));
      }).map(e=>e.dataset.c||e.tagName)),[],width+' '+name);
      assert.equal(await ui.locator('canvas').count(),1);
      assert.ok(await ui.locator('.knob,.wheel').count()<=3);
    };
    const next=async name=>{await tap('forward');await step(name);};
    await tap('design');await step('shell');
    assert.equal(await ui.locator('input').count(),0);
    await tap('right:shell');assert.equal((await draft()).design.shell,1);
    assert.match(await ui.locator('.readings').innerText(),/\+\$33,000/);
    await tap('right:shell');await ui.locator('[data-page=research]').waitFor();await tap('back');await step('shell');
    await next('front');await tap('rename');await ui.locator('input').fill('The Grand');await tap('setName');
    assert.equal((await draft()).name,'The Grand');await tap('right:facade');await tap('palette:2');
    await tap('prior');await step('shell');assert.equal((await draft()).design.facade,1);
    await next('front');await next('capacity');await tap('inc:rows');
    assert.match(await ui.locator('.readings').innerText(),/\+8/);
    await tap('undo');await tap('number:cols');await ui.locator('input').fill('20');await tap('applyNum');
    await tap('fit');assert.ok((await draft()).design.rooms[0].width>32);
    await tap('undo');await tap('undo');await step('capacity');
    await next('dimensions');await next('chairs');await tap('right:seat');await tap('right:seat');
    assert.match(await ui.locator('main').innerText(),/Room 1 contract change/);
    assert.match(await ui.locator('main').innerText(),/\+\$7,700/);
    await tap('back');await tap('left:seat');
    for(const part of ['spacing','picture','lamp','audio','lights','plan'])await next(part);
    await tap('copyHall');await tap('copyHall');await step('plan');
    assert.deepEqual((await draft()).design.rooms.map(r=>r.rows*r.cols),[40,40,40]);
    await tap('editHall');await step('capacity');await tap('inc:rows');
    assert.deepEqual((await draft()).design.rooms.map(r=>r.rows),[5,5,6]);
    await tap('chapters');await tap('go:plan');await tap('nextHall');await tap('editHall');await tap('undo');
    assert.match(await ui.locator('main').innerText(),/Undid the last change in Room 3/);
    assert.equal(await ui.locator('.readings span').count(),0);
    await tap('chapters');await tap('go:plan');
    for(const part of ['lobby','snacks','systems','arrival','film'])await next(part);
    await next('film');await tap('right:film');await next('film');await tap('right:film');
    assert.deepEqual((await draft()).policy.bill,[0,5,6]);
    const frame=()=>ui.locator('canvas').evaluate(c=>c.getContext('2d').getImageData(0,Math.floor(c.height/2),c.width,1).data.join(','));
    const film=await frame();await tap('undo');assert.equal((await draft()).policy.bill[2],5);assert.notEqual(await frame(),film);
    await tap('right:film');await p.reload();await tap('design');await step('film');
    assert.match(await ui.locator('main').innerText(),/Room 3/);
    assert.equal(await frame(),film);
    await next('tickets');await tap('plus');await next('crew');await next('contract');
    assert.equal((await draft()).policy.price,12);
    await tap('review');await tap('go:contract');await step('contract');
    await tap('build');await ui.locator('[data-page=home]').waitFor();
    assert.equal(await draft(),null);assert.deepEqual(errors,[]);await p.close();
  }
});
