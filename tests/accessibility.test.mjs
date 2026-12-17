import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from 'playwright';
import axe from 'axe-core';

test('MP-087 Eclipse planning screens satisfy automated WCAG 2.1 A and AA checks',async t=>{
  const out=mkdtempSync(join(tmpdir(),'mp-access-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',out]);
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  for(const [width,light] of [[400,false],[669,true],[320,true],[320,false]]){
    const p=await browser.newPage({viewport:{width,height:951},isMobile:true,hasTouch:true});
    p.setDefaultTimeout(6000);
    await p.goto('file://'+join(out,'index.html'));
    if(light)await p.tap('#theme');
    await p.addScriptTag({content:axe.source});
    async function scan(screen){
      const issues=await p.evaluate(async()=>{
        await document.fonts.ready;
        const result=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
        return result.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
      });
      assert.deepEqual(issues,[],screen+' '+width+' '+light+' '+JSON.stringify(issues));
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await scan('map');
    await p.locator('#menuBtn').press('Enter');
    await p.keyboard.press('Shift+Tab');
    assert.ok(await p.evaluate(()=>!!document.activeElement.closest('[role=dialog]')));
    await p.keyboard.press('Tab');
    assert.ok(await p.evaluate(()=>!!document.activeElement.closest('[role=dialog]')));
    await p.getByRole('switch',{name:'Compact layout'}).tap();
    await p.locator('[data-act=close]').press('Enter');
    await p.waitForSelector('#menuBtn:focus');
    await p.reload();
    assert.equal(await p.getAttribute('html','data-density'),'compact');
    const enlarged=await p.addStyleTag({content:'.hdr h1,.meter .l,.meter .v,.yr{font-size:200%!important} *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}'});
    assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.hdr,.brand,.meters,.meter,.meter .l,.meter .v')].every(e=>e.scrollWidth<=e.clientWidth+1)));
    await enlarged.evaluate(e=>e.remove());
    if(width!==320){
      await p.tap('#menuBtn');
      await p.tap('.density-option input');
      await p.tap('[data-act=close]');
    }
    await p.addScriptTag({content:axe.source});
    await p.tap('#panel [data-comp=workspace]');
    await scan('workspace');
    await p.tap('[data-comp=new]');
    await p.tap('.starter-plans summary');
    await scan('starter');
    await p.tap('[data-comp=addStarter]');
    await p.selectOption('#compositionSite','east_end');
    await scan('edit');
    await p.tap('[data-comp=previewControls]');
    await p.waitForSelector('.composition-forecast');
    await scan('preview');
    await p.close();
  }
});
