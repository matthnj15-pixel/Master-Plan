import {riverwalkSource} from '../scripts/riverwalk-source.mjs';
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

test('MP-107 MP-087 MP-089 MP-091 MP-098 MP-100 MP-103 touch players can explore Riverwalk, pause, and return without changing the Dev save',async t=>{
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
    assert.ok(await page.evaluate(async()=> (await document.fonts.load('16px "EC Inter"')).length>0),
      'The Dev font loads from the offline build');
    const before=await saved(page);
    assert.ok(before,'Dev has a saved town');
    await launch.tap();
    await page.locator('dialog#riverwalk[open][data-ready=true]').waitFor();
    const canvas=dialog.locator('canvas');
    assert.match(await dialog.locator("small").first().textContent(),/2027 · Your town/);
    assert.ok(await dialog.locator('[aria-label="Visit a project"]').count());
    await canvas.waitFor();
    assert.ok(await canvas.evaluate(c=>c.width>0&&c.height>0&&!!c.getContext('webgl2')));
    assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth&&document.documentElement.scrollWidth<=innerWidth));
    for(const button of await dialog.getByRole('button').all()){
      const box=await button.boundingBox();
      assert.ok(box.width>=44&&box.height>=44&&box.x>=0&&box.x+box.width<=width&&box.y>=0&&box.y+box.height<=951,
        'Riverwalk controls fit the viewport and meet the touch minimum: '+await button.evaluate(el=>el.outerHTML));
    }
    // A fast swipe can suppress the next synthetic click on touch devices.
    const cdp=await page.context().newCDPSession(page);
    const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    await send('touchStart',{x:90,y:322});
    await send('touchMove',{x:181,y:322});
    await send('touchEnd');
    const orbit=dialog.locator('[data-orbit]');
    await orbit.tap();
    assert.equal(await orbit.getAttribute('aria-pressed'),'true');
    await dialog.locator('[data-view=aerial]').tap();
    assert.equal(await orbit.getAttribute('aria-pressed'),'false');
    for(const view of ['park','homes','bridge','campus','school','farms','north','aerial','street']){
      await dialog.locator('[data-view="'+view+'"]').tap();
      assert.deepEqual(await dialog.locator('[data-view][aria-pressed=true]').evaluateAll(nodes=>nodes.map(el=>el.dataset.view)),[view]);
    }
    const pause=dialog.locator('[data-pause]');
    await pause.tap();
    assert.equal(await pause.getAttribute('aria-pressed'),'true');
    await pause.tap();
    assert.equal(await pause.getAttribute('aria-pressed'),'false');
    const graphics=dialog.locator('[data-graphics]'),tier=dialog.locator('[data-tier]');
    await graphics.tap();
    assert.equal(await tier.inputValue(),'2');
    await dialog.locator('[data-stats]').tap();
    for(const value of (width===400?['0','1']:['3','2'])){
      await tier.selectOption(value);
      await page.waitForFunction(v=>document.querySelector('#riverwalk').dataset.tier===v,value);
      const info=await dialog.locator('[data-metrics]').innerText();
      assert.match(info,/\d+ × \d+.*\n.+ triangles · [1-9]\d* draws · ~[1-9]\d* MiB/);
    }
    await tier.selectOption('2');
    await graphics.tap();
    assert.ok(await dialog.locator('[data-metrics]').isVisible());
    assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth));
    const hour=dialog.locator('[data-time]'),rain=dialog.locator('[data-rain]');
    await hour.selectOption('18');
    await page.waitForSelector('#riverwalk[data-sky="18/false"]');
    await rain.tap();
    await hour.selectOption('22');
    await page.waitForSelector('#riverwalk[data-sky="22/true"]');
    assert.equal(await rain.getAttribute('aria-checked'),'true');
    await pause.tap();
    await hour.selectOption('cycle');
    await page.waitForFunction(()=>document.querySelector('#riverwalk output').textContent!=='10:00 PM');
    await pause.tap();
    const clock=await dialog.locator('output').textContent();
    await page.waitForTimeout(950);
    assert.equal(await dialog.locator('output').textContent(),clock);
    await rain.tap();
    await hour.selectOption('14');
    await page.waitForSelector('#riverwalk[data-sky="14/false"]');
    assert.equal(await canvas.evaluate(c=>c.getContext("webgl2").getError()),0,"Scene and depth copies complete without WebGL errors");
    await dialog.locator('[data-close]').tap();
    await dialog.waitFor({state:'hidden'});
    await launch.waitFor();
    assert.equal(await saved(page),before);
    if(width===400){
      // Emulate a failed mesh allocation. A retry of the optional shadow
      // target must never mask this failure and leave a half-rendered town.
      await page.evaluate(()=>{
        const proto=WebGL2RenderingContext.prototype,original=proto.bufferData,read=proto.getError;
        let failed=false;
        proto.bufferData=function(target,data,usage){
          if(usage===this.STATIC_DRAW){failed=true;return;}
          return original.call(this,target,data,usage);
        };
        proto.getError=function(){
          if(failed){failed=false;return this.OUT_OF_MEMORY;}
          return read.call(this);
        };
      });
      await launch.tap();
      await dialog.getByText('3D is unavailable',{exact:false}).waitFor();
      await dialog.locator('[data-close]').tap();
      await dialog.waitFor({state:'hidden'});
      assert.equal(await saved(page),before);
    }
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

test('MP-104 Millbrooke keeps both school approaches clear through growth and preserves older saves',()=>{
  const engine=createRequire(import.meta.url)('../src/engine.js');
  const state=engine.newGame(1);
  const lawn=s=>s.grid.filter(c=>c.y===15&&(c.x===11||c.x===12));
  assert.equal(state.grid.filter(c=>c.b?.type==='house').length,53);
  assert.deepEqual(lawn(state).map(c=>c.b),[null,null]);
  const legacy=structuredClone(state);
  for(const c of legacy.grid)if(c.x===6&&(c.y===5||c.y===17))c.b=null;
  delete legacy.scenario.map.growth.excluded;
  for(const cell of lawn(legacy))cell.b={type:'house'};
  assert.ok(engine.isSupportedSave(legacy));
  assert.ok(lawn(engine.migrate(legacy)).every(c=>c.b?.type==='house'));
  state.pop=6000;
  state.meters.conf=45;
  engine.resolveYear(state);
  assert.ok(state.grid.some(c=>c.b?.new===1&&c.b.type==='house'));
  assert.deepEqual(lawn(state).map(c=>c.b),[null,null]);
});

test('MP-104 MP-090 MP-092 MP-093 MP-094 MP-095 MP-096 MP-097 MP-099 MP-101 MP-102 MP-105 MP-106 Millbrooke matches the starting map and keeps buildings and trees clear of streets, walks and water',async()=>{
  const {runInNewContext}=await import('node:vm');
  const source=riverwalkSource();
  const ENGINE=createRequire(import.meta.url)('../src/engine.js');
  const map=ENGINE.MILLBROOKE.map,original=JSON.stringify(map);
  // Instrument the actual generated district without opening a GPU context.
  const district=runInNewContext(source.replace('launch.onclick=()=>{','globalThis.generate=district; launch.onclick=()=>{')+'\ngenerate;',{
    ENGINE,MP_BUILD:{flags:{riverwalk:true}},document:{createElement:()=>({style:{}}),querySelector:()=>({append(){}})}
  });
  const lots=[];
  const {town,creek,actors,groups,elevation,waterFirst,waterCount,lampPoints}=district((kind,x,z,w,d)=>lots.push({kind,x,z,w,d}));
  const of=kind=>lots.filter(l=>l.kind===kind);
  const overlaps=(a,b)=>2*Math.abs(a.x-b.x)<a.w+b.w-1e-6&&2*Math.abs(a.z-b.z)<a.d+b.d-1e-6;
  assert.equal(JSON.stringify(map),original);
  assert.ok(lampPoints.length>=12&&lampPoints.length<=48);
  assert.ok(of('lamp').every(p=>lampPoints.some(([x,y,z])=>x===p.x&&z===p.z&&y>3.6&&y<4.2)));
  assert.equal(elevation(0,0),0);
  assert.ok(elevation(-184,0)>1 && elevation(200,0)>1);
  for(let x=-320;x<320;x++)assert.ok(Math.abs(elevation(x+1,0)-elevation(x,0))<.07);
  assert.ok(waterCount>0);
  // MP-105. Both banks share a downstream distance, including at bends.
  let distance=0,bends=0;
  for(let i=waterFirst;i<waterFirst+waterCount;i+=6){
    const z=town[12*i+2],end=town[12*(i+1)+2];
    const dx=creek(end)-creek(z);
    if(dx!==0)bends++;
    assert.ok(end>z);
    const next=distance+Math.hypot(dx,end-z);
    for(let j=i;j<i+6;j++){
      const k=12*j,x=town[k],row=town[k+2];
      assert.ok(Math.abs(town[k+1]+.36)<.001);
      assert.equal(town[k+11],6);
      assert.ok(Math.abs(town[k+9]-(x-creek(row)+5)/10)<.0001);
      assert.ok(Math.abs(town[k+10]-(row===z?distance:next))<.0001);
    }
    distance=next;
  }
  assert.ok(bends>0);
  for(const [kind,count] of Object.entries({dining:4,patron:8,streetBench:3,studentGroup:2,communityGroup:1}))
    assert.ok(of(kind).length>=count,kind);
  const first=actors(0,-158,2,0).slice();
  assert.ok(first.every(Number.isFinite));
  assert.ok(actors(0,-158,2,0,18).some((n,i)=>n!==first[i]),"Clock hands follow the selected hour while paused");
  assert.notEqual(actors(1,-158,2,0)[0],first[0]);
  assert.deepEqual(actors(0,-158,2,0),first);
  assert.ok(of('hedge').length>20);
  for(const h of of('hedge'))assert.ok(Math.abs(h.x-creek(h.z))>=6+h.w/2);
  assert.equal(town.length%36,0);
  for(let i=0;i<town.length;i+=12){
    const edge=Math.max(Math.abs(town[i]),Math.abs(town[i+2]));
    if((town[i+11]===16||town[i+11]===30)&&town[i]>-88&&town[i]<-56&&town[i+2]>0&&town[i+2]<40)
      assert.ok(town[i+1]<12,"Mill planting must stay below the stack");
    if(edge>250&&town[i+1]>(edge-199)*Math.tan(.68))assert.fail('Ridge can block perimeter camera at '+i);
    if(!(Math.abs(town[i])<=810&&Math.abs(town[i+2])<=810&&town[i+1]>=-3&&town[i+1]<160))
      assert.fail('Vertex outside the valley at '+i);
  }
  for(const kind of ['house','shop','school','civic','vacant']){
    const cells=map.grid.filter(c=>c.b?.type===kind);
    assert.equal(of(kind).length,cells.length);
    for(const c of cells)assert.ok(of(kind).some(l=>Math.abs(l.x-(c.x-11)*16)<3&&Math.abs(l.z-(c.y-11)*16)<3));
  }
  for(const c of map.grid.filter(c=>c.road)){
    assert.ok(of(c.t==='bridge'?'bridge':'road').some(l=>l.x===(c.x-11)*16&&l.z===(c.y-11)*16));
  }
  assert.equal(of('porch').length,53);
  const types=['tudor','colonial','stoneCottage'];
  for(const kind of types)assert.ok(of(kind).length>=10);
  for(const home of of('house'))
    assert.equal(types.flatMap(of).filter(h=>h.x===home.x&&h.z===home.z).length,1);
  assert.ok(town.some((v,i)=>i%12===11&&v===26)); // Fieldstone is part of the offline mesh.
  assert.equal(of('schoolBell').length,1);
  assert.equal(of('schoolLink').length,1);
  assert.equal(of('schoolColumn').length,4);
  assert.equal(of('schoolFence').length,2);
  for(const f of of('schoolFence'))assert.ok(Math.abs(f.x-7)>f.w/2+.7,'Keep the school gate open');
  assert.equal(of('schoolEntry').length,2);
  for(const h of of('school'))assert.ok(of('schoolEntry').some(p=>p.x===h.x&&p.z===h.z+6.6));
  const apron=of('schoolApron')[0];
  assert.equal(of('schoolWalk').length,2);
  for(const entry of of('schoolEntry')){
    const path=of('schoolWalk').find(w=>w.x===entry.x);
    assert.ok(path.w>=3&&Math.abs(path.x-apron.x)+path.w/2<=apron.w/2);
    assert.ok(Math.abs(entry.z+entry.d/2-(apron.z-apron.d/2))<1e-6);
    assert.ok(Math.abs(apron.z+apron.d/2-(path.z-path.d/2))<1e-6);
    assert.ok(of('walk').some(w=>Math.abs(path.z+path.d/2-(w.z-w.d/2))<1e-6&&Math.abs(w.x-path.x)+path.w/2<=w.w/2));
  }
  const lawn={x:8,z:64,w:32,d:16};
  for(const object of ['house','porch','auto','tree','pole','lamp','sign','bench'].flatMap(of))
    assert.ok(!overlaps(object,lawn),JSON.stringify(object));
  for(const crown of of('crown'))assert.ok(!overlaps(crown,{...lawn,w:28}),JSON.stringify(crown));
  assert.equal(of('schoolyard').length,1);
  for(const lot of map.grid.filter(c=>c.site==='school_lot'))
    assert.ok(!overlaps(of('schoolyard')[0],{x:(lot.x-11)*16,z:(lot.y-11)*16,w:16,d:16}));
  assert.equal(of('millParcel').length,4);
  assert.ok(groups.some(g=>g.x===-72&&g.z===24&&g.mode==='always'&&g.count>0),'Keep the entire mill visible from either end');
  assert.equal(of('stack').length,1);
  assert.equal(of('millWall').length,10);
  for(const part of ['stack','millWall','millPier','millBase'].flatMap(of)){
    assert.ok(Math.abs(part.x+72)+part.w/2<=16&&Math.abs(part.z-24)+part.d/2<=16);
    assert.ok(!overlaps(part,{x:-78,z:21,w:2.4,d:25}),'Keep the mill rail approach clear');
  }
  assert.ok(of('auto').length>=20);
  assert.equal(of('tower').length,0);
  assert.ok(of('tree').length>100);
  const crowns=of('crown');
  assert.equal(crowns.length,of('tree').length);
  for(const t of of('tree'))assert.ok(crowns.some(c=>c.x===t.x&&c.z===t.z));
  let bark=0,leaves=0,warmGlass=0;
  for(let i=0;i<town.length;i+=12){
    const material=town[i+11];
    if(material===19&&town[i+6]>.8)warmGlass++;
    if(material===29)bark++;
    if(material===30){
      leaves++;
      assert.ok(town[i+9]>=0&&town[i+9]<=1&&town[i+10]>=0&&town[i+10]<=1);
      assert.ok(town[i+1]>0&&town[i+1]<13);
    }
  }
  assert.ok(bark>0&&leaves>0&&warmGlass>0);
  const reserved=['bridge','road','walk'].flatMap(of);
  for(const [i,a] of reserved.entries()){
    for(const b of reserved.slice(i+1))assert.ok(!overlaps(a,b),JSON.stringify([a,b]));
  }
  // College parcels are gameplay units. The 3D district shares a lawn and court.
  for(const [type,count] of [['college',20],['quad',10]])
    assert.equal(map.grid.filter(c=>c.b?.type===type).length,count);
  const halls=of('college'),green={x:94,z:-110.5,w:20,d:15};
  assert.equal(halls.length,7);
  assert.equal(new Set(halls.map(h=>[h.w,h.d].join(','))).size,7);
  for(const h of halls){
    assert.ok(h.x-h.w/2>=56&&h.x+h.w/2<=136&&h.z-h.d/2>=-152&&h.z+h.d/2<=-56);
    assert.ok(!overlaps(h,green));
  }
  const ramps=of('curbRamp');
  assert.equal(ramps.length,66);
  // Collect top-surface vertices once to check paint and detectable warning pads.
  const pads=[],stripes=[];
  for(let i=0;i<town.length;i+=12){
    if(Math.abs(town[i+6]-194/255)<1e-5&&Math.abs(town[i+7]-143/255)<1e-5)
      pads.push([town[i],town[i+2]]);
    if(Math.abs(town[i+1]-.022)<1e-5&&Math.abs(town[i+6]-244/255)<1e-5)
      stripes.push([town[i],town[i+2]]);
  }
  for(const r of ramps){
    assert.ok(pads.some(([x,z])=>Math.abs(x-r.x)<r.w/2&&Math.abs(z-r.z)<r.d/2));
    const alongX=r.w<r.d;
    assert.ok(stripes.some(([x,z])=>{
      const a=Math.abs(x-r.x),b=Math.abs(z-r.z);
      return Math.abs((alongX?a:b)-.7)<.001&&Math.abs((alongX?b:a)-1.54)<.001;
    }),'Ramp faces the nearest painted stripe');
    assert.ok(of('walk').some(w=>Math.abs(w.x-r.x)+r.w/2<=w.w/2+1e-5&&Math.abs(w.z-r.z)+r.d/2<=w.d/2+1e-5));
    assert.ok(ramps.some(q=>q.w===r.w&&(r.w<r.d?
      q.x===r.x&&Math.abs(Math.abs(q.z-r.z)-9.6)<1e-5:
      q.z===r.z&&Math.abs(Math.abs(q.x-r.x)-9.6)<1e-5)));
  }
  assert.equal(of('rootBed').length,53);
  for(const bed of of('rootBed')){
    assert.ok(of('tree').some(t=>t.x===bed.x&&t.z===bed.z));
    for(const site of [...reserved,...of('house'),...of('auto'),...of('porch')])
      assert.ok(!overlaps(bed,site),JSON.stringify([bed,site]));
  }
  const sky=groups.filter(g=>g.mode==='sky');
  assert.equal(sky.length,1);
  assert.equal(sky[0].count,3);
  const paths=of('campusSegment').map(({x,z,w,d})=>[{x,z},{x:w,z:d}]);
  const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<1e-5;
  const plaza=p=>Math.hypot(p.x-94,p.z+84)<=7.05;
  const links=paths.filter(([p])=>of('walk').some(w=>
    Math.abs(p.x-w.x-w.w/2)<1e-5&&Math.abs(p.z-w.z)<=w.d/2));
  assert.equal(links.length,3);
  for(const [p] of links){
    const half=Math.abs(p.z+90)<1e-5?1.75:1.25;
    const edges=new Set();
    for(let i=0;i<town.length;i+=12){
      if(Math.abs(town[i]-p.x)<1e-4&&Math.abs(town[i+1]-.14)<1e-4
        &&Math.abs(Math.abs(town[i+2]-p.z)-half)<1e-4)edges.add(Math.sign(town[i+2]-p.z));
    }
    assert.equal(edges.size,2,'Both edges of the ramp must meet the sidewalk at grade');
  }
  const visited=new Set([links[0]]);
  for(const p of visited)for(const q of paths)
    if(p.some(a=>q.some(b=>near(a,b)||plaza(a)&&plaza(b))))visited.add(q);
  assert.equal(visited.size,paths.length);
  assert.equal(of('door').length,7);
  for(const door of of('door'))assert.ok(paths.some(p=>p.some(a=>near(a,door))));
  const obstacles=['tree','bench','lamp','sign','fountain'].flatMap(of);
  for(const [a,b] of paths){
    const dx=b.x-a.x,dz=b.z-a.z;
    for(const o of obstacles){
      const t=Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.z-a.z)*dz)/(dx*dx+dz*dz)));
      assert.ok(Math.hypot(o.x-a.x-t*dx,o.z-a.z-t*dz)>1.85,JSON.stringify(o));
    }
    for(let i=1;i<10;i++){
      const point={x:a.x+dx*i/10,z:a.z+dz*i/10,w:0,d:0};
      assert.ok(!overlaps(point,green)&&halls.every(h=>!overlaps(point,h)),JSON.stringify([point,halls.filter(h=>overlaps(point,h))]));
    }
  }
  for(const trunk of of('forestTrunk')){
    assert.ok(Math.abs(trunk.x-creek(trunk.z))>5.5);
    assert.ok(reserved.every(b=>!overlaps(trunk,b)));
  }
  assert.equal(of('pasture').length,2);
  for(const p of of('pasture')){
    assert.ok(p.z-p.d/2>158&&p.z+p.d/2<179&&p.x-p.w/2>136&&p.x+p.w/2<199);
    assert.ok(Math.abs(p.x-166)>p.w/2+2);
  }
  const homes=of('preview-house');
  assert.equal(homes.length,5);
  assert.equal(of('preview-porch').length,5);
  assert.equal(of('turnaround').length,1);
  for(const [i,h] of homes.entries()){
    for(const obstacle of [...reserved,...of('turnaround'),...homes.slice(i+1),...of('house'),...of('tree')])
      assert.ok(!overlaps(h,obstacle),JSON.stringify([h,obstacle]));
  }
  const solids=['house','porch','shop','tree','college','school','vacant','civic','barn','silo','stack','auto','pole','hydrant','bench','lamp','sign','fountain','millWall','millPier','millBase','schoolLink','flagpole','schoolyard','schoolColumn','schoolFence'].flatMap(of);
  for(const [i,a] of solids.entries()){
    for(let z=a.z-a.d/2;z<=a.z+a.d/2;z+=.1)assert.ok(Math.abs(a.x-creek(z))>=5+a.w/2,JSON.stringify(a));
    for(const b of reserved)assert.ok(!overlaps(a,b),JSON.stringify([a,b]));
    for(const b of solids.slice(i+1)){
      if(a.kind==='house'&&b.kind==='porch'&&(a.x===b.x||a.z===b.z))continue;
      assert.ok(!overlaps(a,b),JSON.stringify([a,b]));
    }
  }
});

test('MP-091 MP-092 aerial controls move the ground target, invert orbit, zoom locally and reset independently of walking',async()=>{
  const {readFileSync}=await import('node:fs');
  const {runInNewContext}=await import('node:vm');
  const src=readFileSync(new URL('../src/riverwalk.js',import.meta.url),'utf8');
  const controls=src.slice(src.indexOf('  const views='),src.indexOf('  // Campaign destinations'));
  const canvas={clientHeight:600,getBoundingClientRect:()=>({left:0,top:0,width:400,height:600}),setPointerCapture(){},setAttribute(){}};
  const button=()=>({style:{},setAttribute(){}});
  const mode=button(),moves=[-1,1].map(move=>({...button(),dataset:{move:String(move)}}));
  const dialog={querySelector:k=>k==='[data-orbit]'?mode:button(),querySelectorAll:k=>k==='[data-move]'?moves:[]};
  const api=runInNewContext(controls+'\n({read:()=>({...camera,...(flight?{target:{...flight}}:{})}),view,pan,zoom,look,hit});',
    {canvas,dialog,pause:button(),matchMedia:()=>({matches:true})});
  const drag=(x,y)=>{const p={pointerId:1,clientX:200,clientY:300};canvas.onpointerdown(p);
    canvas.onpointermove({...p,clientX:200+x,clientY:300+y});canvas.onpointerup(p);};
  const start=api.read();
  const point=api.hit(200,300);
  drag(55,42);
  const moved=api.read();
  assert.ok(moved.target.x<start.target.x&&moved.target.z<start.target.z);
  assert.equal(moved.yaw,start.yaw);
  const after=api.hit(255,342);
  assert.ok(Math.hypot(point.x-after.x,point.z-after.z)<1e-6);
  mode.getBoundingClientRect=()=>({left:10,right:90,top:0,bottom:44});
  const tap={isPrimary:true,pointerType:'touch',pointerId:3,clientX:50,clientY:20};
  mode.onpointerdown(tap);mode.onpointercancel();mode.onpointerup(tap);
  assert.equal(api.read().target.orbit,false);
  mode.onpointerdown(tap);mode.onpointerup({...tap,clientX:99});
  assert.equal(api.read().target.orbit,false);
  mode.onpointerdown(tap);mode.onpointerup(tap);mode.onclick({detail:1});
  assert.equal(api.read().target.orbit,true);
  drag(32,20);
  const orbit=api.read();
  assert.ok(orbit.yaw>start.yaw&&orbit.pitch<start.pitch);
  assert.equal(orbit.target.x,moved.target.x);
  assert.equal(orbit.target.z,moved.target.z);
  api.zoom(2);
  assert.equal(api.read().target.x,moved.target.x);
  assert.equal(api.read().target.distance,135);
  api.view('aerial');
  const touch=(pointerId,clientX)=>({pointerId,clientX,clientY:300});
  canvas.onpointerdown(touch(1,240));canvas.onpointerdown(touch(2,320));
  canvas.onpointermove(touch(1,200));canvas.onpointermove(touch(2,360));
  assert.ok(api.read().target.x>10);
  assert.equal(api.read().target.distance,135);
  canvas.onpointercancel(touch(1,200));canvas.onlostpointercapture(touch(2,360));
  api.view('aerial');
  canvas.onpointerdown(touch(1,140));canvas.onpointerdown(touch(2,260));
  canvas.onpointermove({...touch(1,140),clientY:252});
  canvas.onpointermove({...touch(2,260),clientY:252});
  assert.ok(api.read().pitch>start.pitch);
  assert.equal(api.read().yaw,start.yaw);
  assert.equal(api.read().target.distance,start.target.distance);
  api.view('aerial');
  canvas.onpointerdown(touch(1,140));canvas.onpointerdown(touch(2,260));
  canvas.onpointermove({...touch(1,152),clientY:264});
  canvas.onpointermove({...touch(2,248),clientY:336});
  const turned=api.read();
  assert.ok(turned.yaw<start.yaw-.6);
  assert.equal(turned.pitch,start.pitch);
  assert.equal(turned.target.distance,270);
  assert.ok(Math.abs(turned.target.x)<.001&&Math.abs(turned.target.z-8)<.001);
  api.view('aerial');
  api.pan(1e5,-1e5);api.zoom(500);api.look(0,5);
  const limit=api.read();
  assert.ok(limit.y>=25.99&&limit.target.x<=199&&limit.target.z>=-183);
  assert.ok(Math.abs(limit.pitch+.68)<1e-9);
  api.view('aerial');assert.deepEqual(api.read(),start);
  api.view('street');assert.equal(mode.hidden,true);
  const street=api.read();drag(32,20);
  assert.ok(api.read().yaw<street.yaw&&api.read().pitch>street.pitch);
  assert.equal(moves[1].textContent,'Forward');
  api.view('school');
  const school=api.read();
  assert.ok(school.z>=73.64&&school.z<=86.36&&Math.cos(school.yaw)>0);
  for(const x of [0,16]){
    const offset=Math.atan2(x-school.x,school.z-54.6)-school.yaw;
    assert.ok(Math.abs(offset)<Math.atan(400/(951*school.fov)),'Both doors fit the narrow street view');
  }
});
