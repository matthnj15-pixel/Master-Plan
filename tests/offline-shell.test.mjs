import assert from 'node:assert/strict';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from 'playwright';

test('MP-084 Dev caches a playable town before model setup and survives offline restart without GPU',async t=>{
  const out=mkdtempSync(join(tmpdir(),'mp-shell-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',out]);
  const seen=[];
  const server=createServer((req,res)=>{
    seen.push(req.url);
    const path=new URL(req.url,'http://localhost').pathname;
    const file=path==='/dev/'?'index.html':path==='/dev/offline-worker.js'?'offline-worker.js':null;
    if(!file)return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':file.endsWith('.js')?'application/javascript':'text/html'}).end(readFileSync(join(out,file)));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(()=>server.close());
  const url='http://127.0.0.1:'+server.address().port+'/dev/';
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:400,height:951}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:undefined}));
  const open=async path=>{
    const page=await ctx.newPage();
    page.setDefaultTimeout(10000);
    await page.goto(url+path);
    await page.locator('#endBtn').waitFor();
    return page;
  };
  const read=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('masterplan.dev.save.v4'))?.state);
  let page=await open('');
  await page.waitForFunction(()=>navigator.serviceWorker.controller && window.MP_OFFLINE_STATUS==='ready');
  await page.locator('#menuBtn').tap();
  assert.match(await page.innerText('#offlineTown'),/Ready for offline play/);
  await page.locator('#sheetRoot [data-act="close"]').tap();
  assert.equal(seen.some(x=>x.includes('offline-ai')),false);
  assert.deepEqual(await page.evaluate(async()=> (await caches.keys()).filter(x=>x.includes('ai-runtime'))),[]);
  await page.locator('#endBtn').tap();
  await page.locator('#sheetRoot [data-act="close"]').waitFor();
  const before=await read(page);
  assert.equal(before.year,2);
  await page.close();
  await ctx.setOffline(true);
  server.close();
  page=await open('index.html?reopen=1');
  assert.deepEqual(await read(page),before);
  await page.locator('#endBtn').tap();
  await page.locator('#sheetRoot [data-act="close"]').waitFor();
  assert.equal((await read(page)).year,3);
  await page.close();
  page=await open('');
  assert.equal((await read(page)).year,3);
  assert.equal(await page.evaluate(()=>localStorage.getItem('millbrook.v1')),null);
});

test('MP-084 MP-065 updating a cached shell refreshes a previously installed optional module',async t=>{
  const out=mkdtempSync(join(tmpdir(),'mp-upgrade-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  execFileSync(process.execPath,['scripts/build.mjs','--channel','dev','--out',out]);
  let previous=true;
  const server=createServer((req,res)=>{
    const serve=(type,body)=>res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(body);
    if(req.url==='/dev/')return serve('text/html',previous?'<title>Old town</title>':readFileSync(join(out,'index.html')));
    if(req.url==='/dev/offline-ai.js')return serve('text/javascript',previous?'export const old=true':readFileSync(join(out,'offline-ai.js')));
    if(req.url==='/dev/offline-worker.js')return serve('text/javascript',previous?
      "self.addEventListener('install',e=>e.waitUntil(caches.open('master-plan-offline-shell:/dev/:previous').then(c=>c.addAll(['./','./offline-ai.js']))));self.addEventListener('activate',e=>e.waitUntil(clients.claim()));"
      :readFileSync(join(out,'offline-worker.js')));
    res.writeHead(404).end();
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(()=>server.close());
  const url='http://127.0.0.1:'+server.address().port+'/dev/';
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const ctx=await browser.newContext();
  let page=await ctx.newPage();
  page.setDefaultTimeout(10000);
  await page.goto(url);
  await page.evaluate(()=>navigator.serviceWorker.register('./offline-worker.js'));
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  previous=false;
  await page.reload();
  await page.waitForFunction(()=>window.MP_OFFLINE_STATUS==='ready');
  await page.close();
  await ctx.setOffline(true);
  server.close();
  page=await ctx.newPage();
  await page.goto(url);
  assert.equal(await page.evaluate(async()=>typeof (await import('./offline-ai.js')).startOfflineAI),'function');
  assert.ok(!(await page.evaluate(()=>caches.keys())).includes('master-plan-offline-shell:/dev/:previous'));
});
