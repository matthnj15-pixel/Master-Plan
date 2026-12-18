import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const source=['engine','season-deck','season-game'].map(f=>readFileSync('src/'+f+'.js','utf8')).join('\n');
const {G,card}=vm.runInNewContext(source+'\n;({G:SEASONS,card:seasonCard})',{MP_BUILD:{flags:{livingTown:true},northEnd:JSON.parse(readFileSync('neighborhoods/north-end.plan.json'))}});
test('MP-110 16 seasons branch at the mill, balance the books, and replay without time or randomness',()=>{
  const titles=new Set(),votes=[];
  let random=191;
  for(let run=0;run<256;run++){
    let s=G.replay([]),actions=[];
    for(let t=0;t<16;t++){
      const event=card(t,s.picks);
      if(t===5)titles.add(event.title);
      assert.ok(G.sites[event.site]);
      assert.equal(event.options.length,3);
      assert.ok(event.options.some(o=>o.cost<=0));
      const allowed=[0,1,2].filter(i=>event.options[i].cost<=s.cash);
      random=(random*16807)%2147483647;
      const pick=allowed[random%allowed.length];
      const action=[pick,0];
      s=G.step(s,action);actions.push(action);
      assert.ok(s.cash>=0);
    }
    assert.deepEqual(G.replay(actions),s);
    votes.push(G.election(s).share);
    assert.throws(()=>G.step(s,[1,0]));
  }
  assert.equal(titles.size,3);
  assert.ok(Math.min(...votes)<50&&Math.max(...votes)>50);
  assert.throws(()=>G.replay([[3,0]]));
  assert.throws(()=>G.replay([[0,1],[0,1]]));
  assert.throws(()=>G.replay([], [4]));
  assert.throws(()=>G.replay([[1,1],[0,0],[1,0],[0,0],[1,0]]),/Insufficient funds/);
});
test('MP-110 spring promises settle in winter with trust, and negotiated terms expire each year',()=>{
  const year=[[0,1],[2,0],[2,0],[2,0]];
  const kept=G.replay(year,[1]),missed=G.replay(year,[0]);
  assert.equal(kept.trust-missed.trust,9);
  assert.match(kept.log.at(-1).news.join(' '),/Promise kept/);
  assert.equal(kept.used,false);
  assert.ok(G.replay(year.slice(0,2),[0]).used);
});
test('MP-111 each mill preview projects different land uses without changing the base town',()=>{
  const base=G.town(G.replay([]));
  const roles=[0,1,2].map(i=>G.town(G.replay([[i,0]])).grid[12*24+6].b.role);
  assert.deepEqual(roles,['workshop','homes','mixed']);
  assert.equal(base.grid[12*24+6].b.type,'lot');
  assert.equal(base.scenario.map.northEnd.lots.length,5);
});
test('MP-110 MP-111 touch story persists a promise, reopens the paper and protects planner bytes even without WebGL',async t=>{
  const out=mkdtempSync(join(tmpdir(),'mp-seasons-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',out]);
  const browser=await chromium.launch();t.after(()=>browser.close());
  for(const width of [400,669]){
    const p=await browser.newPage({viewport:{width,height:951},hasTouch:true,isMobile:true});
    p.setDefaultTimeout(10000);
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const orig=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:orig.call(this,name,...args);};
    });
    const tap=id=>p.locator('.seasonUI [data-do="'+id+'"]:visible').last().tap();
    const planner=()=>p.evaluate(()=>localStorage.getItem('masterplan.dev.save.v4'));
    await p.goto(pathToFileURL(join(out,'index.html')).href+'#seasons');
    await p.waitForSelector('[data-page=map]');
    await p.waitForFunction(()=>localStorage.getItem('masterplan.dev.save.v4'));
    const bytes=await planner();
    for(const id of ['invite','other','pledge','meet','see2','next','deal','choose'])await tap(id);
    await p.waitForSelector('[data-page=paper]');
    await p.reload();
    await p.waitForSelector('[data-page=paper]');
    assert.match(await p.locator('.stPage').innerText(),/Foundry/);
    await tap('advance');await tap('record');await tap('reset');await tap('return');
    assert.match(await p.locator('.stPage').innerText(),/Tina/);
    assert.equal(await planner(),bytes);
    await p.evaluate(()=>localStorage.setItem('masterplan.dev.seasons.v1','newer'));
    for(const id of ['meet','see2','choose'])await tap(id);
    assert.match(await p.locator('.stPage').innerText(),/Could not save/);
    assert.equal(await p.evaluate(()=>localStorage.getItem('masterplan.dev.seasons.v1')),'newer');
    assert.deepEqual(errors,[]);
    await p.close();
  }
});
