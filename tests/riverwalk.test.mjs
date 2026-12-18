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
    for(const view of ['park','homes','aerial','street']){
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
