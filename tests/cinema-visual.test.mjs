import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';

const source=readFileSync(new URL('../src/cinema-view.js',import.meta.url),'utf8');
const kit=readFileSync(new URL('../src/cinema-kit.js',import.meta.url),'utf8');

async function scene(t){
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({hasTouch:true});
  await page.setContent('<style>body{margin:0}canvas{width:400px;height:245px}</style><canvas></canvas>');
  await page.addScriptTag({content:kit+'\n'+source});
  await page.evaluate(()=>{
    const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
    const room={width:32,depth:42,height:18,rows:5,cols:8,pitch:54,rise:6,aisle:1,seat:0,
      fabric:0,screen:18,ratio:0,material:0,projector:0,brightness:100,sound:0,panels:0,volume:75,light:0};
    const write=ctx.fillText,round=ctx.roundRect;
    ctx.roundRect=function(...args){
      const {x,y}=ctx.getTransform().transformPoint({x:0,y:args[3]/2});
      window.cushions.push({x,y});
      round.call(this,...args);
    };
    ctx.fillText=function(value,...args){
      const {x,y}=ctx.getTransform().transformPoint({x:args[0],y:args[1]});
      window.labels.push({value,x,y});
      write.call(this,value,...args);
    };
    window.clicks=[];
    window.draw=(view,patch={},opts={},count=3)=>{
      window.release?.();
      window.labels=[];window.cushions=[];
      const rooms=Array.from({length:count},(_,i)=>Object.freeze({...room,fabric:i%4,...(i===0?patch:{})}));
      window.release=cinemaView(canvas,Object.freeze({...CINEMA_KIT.defaults,rooms}),{seats:40*count,screens:count},
        {view,name:'Rialto',row:2,col:3,onRoom:i=>clicks.push(i),onSeat:(r,c)=>clicks.push([r,c]),...opts});
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      let hash=0;
      for(let i=0;i<pixels.length;i+=4)hash=Math.imul(hash,31)+pixels[i]*65536+pixels[i+1]*256+pixels[i+2]|0;
      return hash;
    };
  });
  return page;
}

test('MP-127 a projected hall follows room dimensions, seating, equipment and the selected eye position',async t=>{
  const page=await scene(t);
  const values=await page.evaluate(()=>{
    const original=draw('hall'),seats=cushions.length;
    const unchanged=[];
    for(const [key,value] of Object.entries({width:40,depth:54,height:24,rows:6,cols:9,pitch:60,
      rise:9,aisle:2,seat:1,fabric:1,screen:21,ratio:1,material:1,projector:1,brightness:85,sound:1,panels:1,light:1})){
      if(draw('hall',{[key]:value})===original)unchanged.push(key);
    }
    return {seats,unchanged,views:[original,draw('hall',{},{occupancy:90}),draw('hall',{},{room:1}),draw('hall',{},{zoom:1.2}),
      draw('seat'),draw('seat',{},{row:0}),draw('seat',{},{col:0}),draw('plan'),draw('lobby'),draw('street')]};
  });
  assert.equal(values.seats,40);
  assert.deepEqual(values.unchanged,[]);
  assert.equal(new Set(values.views).size,values.views.length);
});

test('MP-127 tapping a plan opens the numbered room and dragging never selects seats',async t=>{
  const page=await scene(t);
  const labels=await page.evaluate(()=>{
    draw('plan',{}, {},10);
    return window.labels.filter(l=>/^\d+$/.test(l.value));
  });
  assert.equal(labels.length,10);
  for(const {x,y,value} of labels){
    assert.ok(x>0&&x<400&&y>0&&y<245);
    await page.touchscreen.tap(x,y);
    assert.equal(await page.evaluate(()=>clicks.at(-1)),Number(value)-1);
  }
  await page.evaluate(()=>{clicks.length=0;draw('hall');});
  await page.mouse.move(200,150);
  await page.mouse.down();
  await page.mouse.move(260,165);
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(()=>clicks),[]);
  await page.evaluate(()=>draw('hall'));
  await page.touchscreen.tap(200,163);
  const [r,c]=await page.evaluate(()=>clicks[0]);
  assert.ok(r>=0&&r<5&&c>=0&&c<8);
  const [left,right]=await page.evaluate(()=>[cushions[7],cushions[32]]);
  await page.touchscreen.tap(left.x,left.y);
  await page.touchscreen.tap(right.x,right.y);
  assert.deepEqual(await page.evaluate(()=>clicks.slice(1)),[[0,0],[4,7]]);
  await page.evaluate(()=>release());
  await page.touchscreen.tap(200,163);
  assert.equal(await page.evaluate(()=>clicks.length),3);
});

test('MP-130 the block reflects shop traffic, theater size, and booked titles',async t=>{
  const page=await scene(t);
  const data=await page.evaluate(()=>{
    const base=draw('street',{}, {posters:['GLOW','PLAZA']});
    const words=labels.map(l=>l.value);
    return {words,views:[base,draw('street',{},{posters:['GLOW','PLAZA'],spillover:25}),
      draw('street',{width:60,depth:88},{posters:['GLOW','PLAZA']}),draw('street',{},{posters:['GLOW','PLAZA']},1)]};
  });
  assert.ok(["Gus’s",'BAKERY','RIALTO','GLOW','PLAZA'].every(word=>data.words.includes(word)));
  assert.equal(new Set(data.views).size,4);
});

test('MP-130 traffic honors the player’s motion preference and stops after cleanup',async t=>{
  const page=await scene(t);
  await page.emulateMedia({reducedMotion:'reduce'});
  const frame=await page.evaluate(()=>{
    draw('street');
    window.still=()=>document.querySelector('canvas').toDataURL();
    return still();
  });
  const sameFrame=async()=>page.evaluate(async before=>{
    for(let i=0;i<9;i++)await new Promise(requestAnimationFrame);
    return still()===before;
  },frame);
  assert.ok(await sameFrame());
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForFunction(before=>still()!==before,frame,{timeout:3000});
  await page.evaluate(()=>{release();window.parked=still();});
  assert.ok(await page.evaluate(async()=>{
    for(let i=0;i<9;i++)await new Promise(requestAnimationFrame);
    return still()===parked;
  }));
});
