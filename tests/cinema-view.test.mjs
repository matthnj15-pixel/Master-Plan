import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';

test('MP-121 offline cinema renders the named design in three perspectives and orbits on drag',async t=>{
  const source=readFileSync(new URL('../src/cinema-view.js',import.meta.url),'utf8');
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({deviceScaleFactor:2});
  await page.setContent('<canvas style="width:400px;height:220px"></canvas>');
  await page.addScriptTag({content:source});
  await page.evaluate(()=>{
    const canvas=document.querySelector('canvas');
    const ctx=canvas.getContext('2d'),write=ctx.fillText;
    ctx.fillText=function(value,...args){window.labels.push(value);write.call(this,value,...args);};
    // Sample actual painted pixels, including small pieces of equipment.
    window.signature=()=>{
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      let hash=0;
      for(let i=0;i<pixels.length;i+=4)
        hash=Math.imul(hash,31)+pixels[i]*65536+pixels[i+1]*256+pixels[i+2]|0;
      return hash;
    };
    window.draw=(view,slot=-1,value=0,options={})=>{
      window.release?.();
      window.labels=[];
      const slots=['shell','facade','screens','format','seat','pitch','projector','sound','isolation','hvac',
        'power','access','lobby','counter','menu','kitchen','attraction','parking','ticketing','signage'];
      const design=Object.fromEntries(slots.map((key,i)=>[key,i===slot?value:0]));
      window.release=cinemaView(canvas,Object.freeze(design),Object.freeze({seats:96,screens:1}),
        {name:'The <Grand>',view,visits:0,site:0,...options});
      return signature();
    };
  });
  const street=await page.evaluate(()=>draw('street'));
  assert.ok(await page.evaluate(()=>labels.some(text=>text.toUpperCase()==='THE <GRAND>')));
  assert.deepEqual(await page.evaluate(()=>[document.querySelector('canvas').width,document.querySelector('canvas').height]),[800,440]);
  await page.mouse.move(170,90);
  await page.mouse.down();
  await page.mouse.move(300,90);
  await page.mouse.up();
  const rotated=await page.evaluate(()=>signature());
  assert.notEqual(street,rotated);
  await page.evaluate(()=>release());
  await page.mouse.down();
  await page.mouse.move(110,90);
  await page.mouse.up();
  assert.equal(await page.evaluate(()=>signature()),rotated);
  const results=await page.evaluate(()=>{
    const views=['street','hall','lobby'];
    const initial=views.map(view=>draw(view));
    const unchanged=[];
    for(let i=0;i<20;i++){
      const view=(i>=3&&i<=8)?'hall':(i>=12&&i<=16)?'lobby':'street';
      const values=[0,1,2,3].map(v=>draw(view,i,v));
      if(new Set(values).size!==4)unchanged.push(i);
    }
    const palettes=views.map(view=>new Set([0,1,2,3].map(palette=>draw(view,-1,0,{palette}))).size);
    draw('street',-1,0,{posters:['SIGNAL','REDLINE']});
    return {initial,unchanged,palettes,posters:labels,streetVariants:[{visits:2300},{building:true},{site:1},{site:2}]
      .map(options=>draw('street',-1,0,options))};
  });
  await page.evaluate(()=>{
    const canvas=document.querySelector('canvas');
    canvas.style.width='669px';canvas.style.height='360px';
  });
  await page.waitForFunction(()=>{
    const canvas=document.querySelector('canvas');
    return canvas.width===1338&&canvas.height===720;
  },null,{timeout:2000});
  assert.equal(results.initial[0],street);
  assert.equal(new Set([...results.initial,...results.streetVariants]).size,7);
  assert.deepEqual(results.unchanged,[]);
  assert.deepEqual(results.palettes,[4,4,4]);
  assert.ok(results.posters.includes('SIGNAL')&&results.posters.includes('REDLINE'));
});
