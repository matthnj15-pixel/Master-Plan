import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from 'playwright';

const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('masterplan.dev.save.v4')).state);

async function checkTargets(controls){
  assert.deepEqual(await controls.evaluateAll(nodes=>nodes.filter(el=>{
    const toggle=el.matches('[role="switch"]'),target=toggle?el.closest('label'):el;
    const box=el.getBoundingClientRect(),r=target?.getBoundingClientRect();
    return !r||r.width<44||r.height<44||r.left<0||r.right>innerWidth||
      box.left<0||box.right>innerWidth||(toggle&&(box.width!==48||box.height<44||parseFloat(getComputedStyle(el,"::after").height)!==27));
  }).map(el=>el.outerHTML)),[]);
}

async function checkStepper(component,field,initial,increased,typed){
  const stepper=component.locator('.ec-stepper:has([data-component-field="'+field+'"])');
  const input=stepper.locator('input');
  await checkTargets(stepper.locator('button,input'));
  assert.equal(await input.inputValue(),initial);
  await stepper.getByRole('button',{name:/increase/i}).tap();
  assert.equal(await input.inputValue(),increased);
  await stepper.getByRole('button',{name:/decrease/i}).tap();
  assert.equal(await input.inputValue(),initial);
  await input.fill(typed);assert.equal(await input.inputValue(),typed);
}

test('MP-083 MP-086 touch players can mix starter activities, compare previews and post with packs switched off',async t=>{
  const out=mkdtempSync(join(tmpdir(),'mp-pack-ui-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  execFileSync('node',['scripts/build.mjs','--channel','dev','--out',out]);
  const html=readFileSync(join(out,'index.html'),'utf8'),browser=await chromium.launch();
  t.after(()=>browser.close());
  for(const width of [669,400]){
    const page=await browser.newPage({viewport:{width,height:951},isMobile:true,hasTouch:true}),errors=[];
    page.on('pageerror',error=>errors.push(String(error)));
    page.setDefaultTimeout(6000);
    await page.route('**/*',route=>route.request().isNavigationRequest()?route.fulfill({contentType:'text/html',body:html}):route.abort());
    await page.goto('https://town.test/');
    const workspace=page.locator('#panel [data-comp="workspace"]'),picker=page.locator('.starter-plans');
    const pack=picker.getByRole('combobox',{name:'Pack',exact:true}),plan=picker.getByRole('combobox',{name:'Starter plan',exact:true});
    const add=picker.getByRole('button',{name:/Add to draft/}),preview=page.locator('[data-comp="previewControls"]'),post=page.locator('[data-comp="post"]');
    await workspace.tap();await page.locator('[data-comp="new"]').tap();
    const before=await saved(page);
    const summary=picker.locator('summary'),bounds=await summary.boundingBox();
    assert.ok(bounds.y>=0&&bounds.y+bounds.height<850,'players can find starter plans without scrolling');
    await summary.tap();
    const names=await pack.locator('option').allTextContents();
    for(const name of ['Bourbon Country','Main Street','Waterfront Living'])assert.ok(names.includes(name));
    await pack.selectOption({label:'Main Street'});await plan.selectOption({label:'Market square'});
    assert.equal(await picker.getByRole('switch').count(),3);
    await plan.selectOption({label:'Corner bakery'});
    await checkTargets(picker.locator('summary,select,input,button'));
    await add.tap();
    assert.equal(await page.inputValue('#compositionTitle'),'Corner bakery');
    assert.ok(await page.inputValue('#compositionIntent'));
    await preview.tap();
    assert.match(await page.locator('.request-feedback').innerText(),/choose a site/i);
    assert.equal(await post.count(),0);
    await page.selectOption('#compositionSite','east_end');
    await preview.tap();await post.waitFor();
    const forecast=await page.locator('.composition-forecast').boundingBox();
    assert.ok(forecast.y>0&&forecast.y<550,'the forecast comes into view after preview');
    await pack.selectOption({label:'Waterfront Living'});await plan.selectOption({label:'Creekside cottages'});
    assert.ok(await post.isEnabled(),'browsing leaves the accepted preview untouched');
    await page.fill('#compositionTitle','River co-op');await page.fill('#compositionIntent','Keep the bakery and add a workshop.');
    await page.locator('[data-component-field="label"]').first().fill('Co-op counter');
    const conditions=page.locator('.composition-controls').getByRole('switch');
    assert.equal(await conditions.count(),2);await checkTargets(conditions);
    const access=conditions.and(page.locator('[data-condition="access"]'));
    const accessLabel=page.locator('label:has([data-condition="access"])');
    await accessLabel.tap();assert.equal(await access.isChecked(),false);
    await accessLabel.tap();assert.equal(await access.isChecked(),true);
    const kitchen=page.locator('[data-component]').nth(1);
    await checkStepper(kitchen,'quantity','6','7','5');
    await checkStepper(kitchen,'area','0.25','0.3','0.3');
    await page.fill('[data-condition="hours"]','8');
    await pack.selectOption({label:'Bourbon Country'});await plan.selectOption({label:'Barrel workshop'});
    const checks=picker.getByRole('switch');
    await picker.locator('label:has([role="switch"])').last().tap();await checks.first().tap();assert.ok(await add.isDisabled());
    await checks.first().tap();await add.tap();
    const ids=await page.locator('[data-component]').evaluateAll(es=>es.map(el=>el.dataset.component));
    assert.equal(ids.length,3);assert.equal(new Set(ids).size,3);
    assert.equal(await post.count(),0);
    assert.equal(await preview.getAttribute('data-primary-action'),'');
    await preview.tap();await post.waitFor();
    assert.ok(Number(await page.locator('[data-comparison-field="cost"] [data-delta]').getAttribute('data-delta'))>0);
    assert.equal(await page.locator('.pane').evaluate(el=>el.scrollWidth>el.clientWidth),false);
    assert.deepEqual(await saved(page),before);
    await page.locator('#sheetRoot [data-comp="workspace"]').tap();await page.locator('[data-comp-open]').waitFor();
    await page.evaluate(()=>localStorage.setItem('mp.flagOverrides',JSON.stringify({contentPacks:false})));
    await page.reload();await workspace.tap();await page.locator('[data-comp-open]').tap();
    await post.waitFor();assert.equal(await picker.count(),0);
    await post.tap();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('masterplan.dev.save.v4')).state.initiativeYear===1);
    const proposal=(await saved(page)).proposals.find(p=>p.id==='init1');
    assert.equal(proposal.program.title,'River co-op');assert.equal(proposal.program.intent,'Keep the bakery and add a workshop.');
    assert.equal(proposal.program.conditions.hours,8);assert.equal(proposal.plots.length,6);
    assert.equal(proposal.program.components[1].quantity,5);
    assert.equal(proposal.program.components[1].area,0.3);
    assert.deepEqual(proposal.program.components.map(c=>c.id),ids);
    assert.deepEqual(proposal.program.components.map(c=>c.label),['Co-op counter','Bread kitchen','Cooperage']);
    assert.deepEqual(errors,[]);await page.close();
  }
});
test('MP-086 Graphite opens on the map, Pearl survives reload and the Dev override restores the desk',async t=>{
  const out=mkdtempSync(join(tmpdir(),'mp-eclipse-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',out]);
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  for(const width of [400,669]){
    const page=await browser.newPage({viewport:{width,height:951},isMobile:true,hasTouch:true});
    page.setDefaultTimeout(5000);
    await page.goto('file://'+join(out,'index.html'));
    const theme=()=>page.locator('html').getAttribute('data-ec-theme');
    const top=async sel=>(await page.locator(sel).boundingBox()).y;
    assert.equal(await theme(),'dark');
    assert.ok(await top('#map')<await top('.panel'));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.locator('#agendaJump').tap();
    await page.waitForFunction(()=>document.querySelector('.panel').getBoundingClientRect().top<100);
    await page.locator('#theme').tap();
    await page.reload();
    assert.equal(await theme(),'light');
    await page.evaluate(()=>localStorage.setItem('mp.flagOverrides','{"eclipseUI":false}'));
    await page.reload();
    assert.equal(await theme(),null);
    assert.ok(await top('#map')>await top('.panel'));
    await page.close();
  }
});

test('MP-088 Harvest Valley site rotates through four views without editing the town',async t=>{
  const out=mkdtempSync(join(tmpdir(),'mp-harvest-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',out]);
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  for(const width of [400,669]){
    const page=await browser.newPage({viewport:{width,height:951},isMobile:true,hasTouch:true});
    page.setDefaultTimeout(5000);
    await page.goto('file://'+join(out,'index.html'));
    await page.tap('#panel [data-comp=workspace]');
    await page.tap('[data-comp=new]');
    await page.tap('.starter-plans summary');
    await page.selectOption('#starterPack','harvest-valley');
    await page.selectOption('#starterPlan','harvest-fair');
    await page.tap('[data-comp=addStarter]');
    await page.selectOption('#compositionSite','east_end');
    await page.tap('[data-comp=previewControls]');
    await page.tap('.site-model summary');
    const canvas=page.locator('.site-model canvas').first();
    await page.waitForSelector('.site-model canvas[data-rotation="0"]');
    const pixels=()=>canvas.evaluate(c=>c.toDataURL());
    const before=await saved(page),images=[await pixels()];
    for(let i=0;i<4;i++){
      await page.tap('[data-turn="1"]');
      images.push(await pixels());
    }
    assert.equal(new Set(images).size,4);
    assert.ok(images[0]===images[4]);
    assert.deepEqual(await saved(page),before);
    assert.ok(await canvas.evaluate(c=>c.closest('.pane').scrollWidth<=c.closest('.pane').clientWidth));
    await page.close();
  }
});
