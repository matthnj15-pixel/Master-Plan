import {createRequire} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

function build(t,channel){
  const out=mkdtempSync(join(tmpdir(),'mp-riverwalk-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel',channel,'--out',out]);
  return pathToFileURL(join(out,'index.html')).href;
}

const saved=page=>page.evaluate(()=>localStorage.getItem('masterplan.dev.save.v4'));

test('MP-089 touch players can explore Riverwalk, pause, and return without changing the Dev save',async t=>{
  const url=build(t,'dev');
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
  t.after(()=>browser.close());
  for(const width of [400,669]){
    const page=await browser.newPage({viewport:{width,height:951},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',error=>errors.push(String(error)));
    page.setDefaultTimeout(15000);
    await page.goto(url);
    const launch=page.locator('#visitRiver'),dialog=page.locator('dialog#riverwalk');
    await page.locator('#panel [data-comp=workspace]').waitFor();
    const before=await saved(page);
    assert.ok(before,'Dev has a saved town');
    await launch.tap();
    await page.locator('dialog#riverwalk[open][data-ready=true]').waitFor();
    const canvas=dialog.locator('canvas');
    await canvas.waitFor();
    assert.ok(await canvas.evaluate(c=>c.width>0&&c.height>0&&!!c.getContext('webgl2')));
    assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth&&document.documentElement.scrollWidth<=innerWidth));
    for(const button of await dialog.getByRole('button').all()){
      const box=await button.boundingBox();
      assert.ok(box.width>=44&&box.height>=44&&box.x>=0&&box.x+box.width<=width&&box.y>=0&&box.y+box.height<=951,
        'Riverwalk controls fit the viewport and meet the touch minimum: '+await button.evaluate(el=>el.outerHTML));
    }
    for(const view of ['park','homes','bridge','campus','school','farms','aerial','street']){
      await dialog.locator('[data-view="'+view+'"]').tap();
      assert.deepEqual(await dialog.locator('[data-view][aria-pressed=true]').evaluateAll(nodes=>nodes.map(el=>el.dataset.view)),[view]);
    }
    const pause=dialog.locator('[data-pause]');
    await pause.tap();
    assert.equal(await pause.getAttribute('aria-pressed'),'true');
    await pause.tap();
    assert.equal(await pause.getAttribute('aria-pressed'),'false');
    assert.equal(await canvas.evaluate(c=>c.getContext("webgl2").getError()),0,"Scene and depth copies complete without WebGL errors");
    await dialog.locator('[data-close]').tap();
    await dialog.waitFor({state:'hidden'});
    await launch.waitFor();
    assert.equal(await saved(page),before);
    assert.deepEqual(errors,[]);
    await page.close();
  }
});

test('MP-089 Stable keeps the Riverwalk launcher unavailable',async t=>{
  const url=build(t,'stable'),browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage();
  await page.goto(url);
  await page.locator('#panel > *').first().waitFor({state:'attached',timeout:6000});
  assert.equal(await page.locator('#visitRiver').isVisible(),false);
});

test('MP-090 Millbrooke matches the starting map and keeps buildings and trees clear of streets, walks and water',async()=>{
  const {readFileSync}=await import('node:fs');
  const {runInNewContext}=await import('node:vm');
  const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
  const source=read('riverwalk').replace('/*VALLEY*/',()=>read('valley').replace('/*LANDMARKS*/',()=>read('landmarks')));
  const ENGINE=createRequire(import.meta.url)('../src/engine.js');
  const map=ENGINE.MILLBROOKE.map,original=JSON.stringify(map);
  // Instrument the actual generated district without opening a GPU context.
  const district=runInNewContext(source.replace('launch.onclick=()=>{','globalThis.generate=district; launch.onclick=()=>{')+'\ngenerate;',{
    ENGINE,MP_BUILD:{flags:{riverwalk:true}},document:{createElement:()=>({style:{}}),querySelector:()=>({append(){}})}
  });
  const lots=[];
  const {town,creek}=district((kind,x,z,w,d)=>lots.push({kind,x,z,w,d}));
  const of=kind=>lots.filter(l=>l.kind===kind);
  const overlaps=(a,b)=>2*Math.abs(a.x-b.x)<a.w+b.w-1e-6&&2*Math.abs(a.z-b.z)<a.d+b.d-1e-6;
  assert.equal(JSON.stringify(map),original);
  assert.equal(town.length%36,0);
  for(let i=0;i<town.length;i+=12){
    if(!(Math.abs(town[i])<=810&&Math.abs(town[i+2])<=810&&town[i+1]>=-3&&town[i+1]<160))
      assert.fail('Vertex outside the valley at '+i);
  }
  for(const kind of ['house','shop','college','school','civic','vacant']){
    const cells=map.grid.filter(c=>c.b?.type===kind);
    assert.equal(of(kind).length,cells.length);
    for(const c of cells)assert.ok(of(kind).some(l=>Math.abs(l.x-(c.x-11)*16)<3&&Math.abs(l.z-(c.y-11)*16)<3));
  }
  for(const c of map.grid.filter(c=>c.road)){
    assert.ok(of(c.t==='bridge'?'bridge':'road').some(l=>l.x===(c.x-11)*16&&l.z===(c.y-11)*16));
  }
  assert.equal(of('porch').length,53);
  assert.equal(of('tower').length,0);
  assert.ok(of('tree').length>100);
  const reserved=['bridge','road','walk'].flatMap(of);
  for(const [i,a] of reserved.entries()){
    for(const b of reserved.slice(i+1))assert.ok(!overlaps(a,b),JSON.stringify([a,b]));
  }
  const solids=['house','porch','shop','tree','college','school','vacant','civic','barn','silo','stack'].flatMap(of);
  for(const [i,a] of solids.entries()){
    for(let z=a.z-a.d/2;z<=a.z+a.d/2;z+=.1)assert.ok(Math.abs(a.x-creek(z))>=5+a.w/2,JSON.stringify(a));
    for(const b of reserved)assert.ok(!overlaps(a,b),JSON.stringify([a,b]));
    for(const b of solids.slice(i+1)){
      if(a.kind==='house'&&b.kind==='porch'&&(a.x===b.x||a.z===b.z))continue;
      assert.ok(!overlaps(a,b),JSON.stringify([a,b]));
    }
  }
});
