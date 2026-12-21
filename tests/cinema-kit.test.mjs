import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const K=vm.runInNewContext(readFileSync('src/cinema-kit.js','utf8')+'\nCINEMA_KIT');
const ids='shell facade screens format seat pitch projector sound isolation hvac power access lobby counter menu kitchen attraction parking ticketing signage'.split(' ');
const design=(i,changes={})=>({...Object.fromEntries(ids.map(id=>[id,i])),...changes});
const stock=d=>ids.map(id=>id+':'+d[id]);
const research=K.tech.map(t=>t.id);
const quote=(changes,area=18000)=>K.plan(design(0,changes),area,research);

test('MP-121 Cinema workshop offers 80 usable choices with distinct operating consequences',()=>{
  assert.equal(new Set(K.groups).size,10);
  assert.deepEqual(Array.from(K.slots,s=>s.id),ids);
  assert.deepEqual({...K.defaults},design(0));
  for(const slot of K.slots){
    assert.equal(slot.options.length,4);
    assert.equal(new Set(slot.options.map(o=>o.name)).size,4);
    const outcomes=new Set();
    for(const [index,option] of slot.options.entries()){
      assert.ok(option.name && option.desc && Number.isInteger(option.cost) && option.cost>=0);
      const built=K.plan(design(index),26000,research);
      assert.equal(built.errors.length,0,built.errors.join(', '));
      const {errors,cost,weeks,...outcome}=quote({[slot.id]:index});
      outcomes.add(JSON.stringify(outcome));
    }
    assert.equal(outcomes.size,4,slot.id);
  }
});

test('MP-121 Quotes scale across sites, preserve inputs and fit opening budgets',()=>{
  const starter=K.plan(Object.freeze(K.defaults),12500);
  assert.equal(starter.errors.length,0);
  assert.equal(starter.cost,275000);
  assert.equal(starter.weekly,3000);
  assert.equal(starter.seats,210);
  assert.equal(starter.screens,1);
  assert.ok(starter.used<=starter.space);
  const mid=K.plan(design(1),18000);
  assert.equal(mid.errors.length,0);
  assert.equal(mid.cost,551100);
  assert.equal(mid.screens,2);
  assert.ok(mid.weekly>starter.weekly && mid.seats>starter.seats);
  const large=K.plan(design(3),26000,research);
  assert.equal(large.screens,5);
  assert.ok(large.cost>900000 && large.weekly>mid.weekly);
  for(const p of [starter,mid,large]){
    for(const k of ['seats','used','space','cost','weekly','service','parking','weeks']){
      assert.ok(Number.isInteger(p[k]) && p[k]>0,k);
    }
    assert.ok(p.weeks<=8 && p.concession>0);
  }
  for(const k of ['comfort','picture','audio','access','appeal','reliability']){
    assert.ok(0<=starter[k] && starter[k]<mid[k] && mid[k]<large[k] && large[k]<=100,k);
  }
  assert.deepEqual(K.plan(K.defaults,12500),starter);
});

test('MP-121 Room, electrical, sound, food and projection conflicts explain fixes and leave previews usable',()=>{
  const packed=quote({screens:3},12500);
  assert.ok(packed.used>packed.space && packed.seats>0 && packed.cost>0);
  assert.match(packed.errors.join(' '),/sq ft/i);
  assert.match(packed.errors.join(' '),/isolation/i);
  assert.match(quote({projector:3}).errors.join(' '),/power/i);
  assert.match(quote({format:2}).errors.join(' '),/laser/i);
  assert.match(quote({format:3}).errors.join(' '),/dual/i);
  assert.match(quote({menu:2}).errors.join(' '),/kitchen/i);
  assert.match(quote({attraction:3}).errors.join(' '),/deck/i);
  assert.equal(quote({format:3,projector:3,power:1,sound:2,isolation:1}).errors.length,0);
  const seats=quote({}),pods=quote({seat:3,pitch:2});
  assert.ok(pods.seats<seats.seats && pods.comfort>seats.comfort);
  for(const d of [null,{},[],design(0,{seat:-1}),design(0,{seat:4}),design(0,{seat:'2'}),
    design(0,{seat:0.5}),design(0,{unknown:2})])assert.ok(K.plan(d,18000).errors.length);
  for(const size of [NaN,-1,Infinity,'18000'])assert.ok(K.plan(K.defaults,size).errors.length);
});

test('MP-122 Each research node opens one build choice and every prerequisite chain is reachable',()=>{
  assert.equal(K.tech.length,40);
  assert.equal(new Set(research).size,40);
  assert.ok(K.tech.some(t=>t.requires.length>1));
  assert.ok(K.tech.filter(t=>!t.requires.length).length>1);
  const learned=new Set();
  for(const slot of K.slots){
    assert.equal(slot.options[0].tech,null);
    assert.equal(slot.options[1].tech,null);
  }
  for(const t of K.tech){
    assert.ok(t.name && t.desc && Number.isInteger(t.cost) && t.cost>=2 && t.cost<=9);
    assert.ok(t.requires.every(id=>research.includes(id)));
    assert.ok(t.option===2 || t.option===3);
    assert.equal(K.slots.find(s=>s.id===t.slot).options[t.option].tech,t.id);
    const d=design(t.option),locked=K.plan(d,26000,research.filter(id=>id!==t.id));
    assert.equal(locked.errors.length,1);
    assert.ok(locked.errors[0].includes(t.name));
    assert.equal(K.plan(d,26000,research).errors.length,0);
  }
  for(let n=0;n<K.tech.length;n++){
    const next=K.tech.find(t=>!learned.has(t.id) && t.requires.every(id=>learned.has(id)));
    assert.ok(next,'Cycle or missing prerequisite');
    learned.add(next.id);
  }
});

test('MP-124 Renovation bills new parts and installation, retains stored parts, and credits only the same site',()=>{
  const current=design(0),next=design(0,{seat:1}),parts=Object.freeze(stock(current));
  const chair=K.slots.find(s=>s.id==='seat');
  const quoteAtSite=(d,owned)=>K.plan(d,18000,[],owned);
  const reuse=quoteAtSite(current,parts);
  assert.equal(reuse.cost,0);
  assert.equal(quoteAtSite(next,parts).cost,chair.options[1].cost*11/10);
  const owned=[...stock(next),'seat:0'];
  assert.equal(quoteAtSite(current,owned).cost,chair.options[0].cost/10);
  assert.equal(quoteAtSite(next,owned).cost,0);
  assert.equal(quoteAtSite(current,owned).weekly,reuse.weekly);
  assert.equal(quoteAtSite(current,[]).cost,275000);
  assert.ok(quoteAtSite(next,parts).weeks<quoteAtSite(next,[]).weeks);
  assert.ok(quoteAtSite(design(0,{seat:2}),[...parts,'seat:2']).errors.length);
});

test('MP-121 MP-124 Adapting a multiplex for a smaller site preserves purchases and resolves the space deficit',()=>{
  const large=design(2),small=design(2,{shell:3});
  const existing=stock(large),short=K.plan(large,12500,research,existing);
  assert.equal(short.errors.length,1);
  assert.ok(short.errors[0].includes(String(short.used-short.space)));
  const adapted=K.plan(small,12500,research,existing);
  assert.equal(adapted.errors.length,0);
  assert.equal(adapted.seats,short.seats);
  assert.equal(adapted.cost,K.slots[0].options[3].cost*11/10);
  assert.equal(K.plan(large,18000,research).errors.length,0);
  assert.equal(K.plan(small,12500,research).cost,adapted.cost+
    K.slots.slice(1).reduce((total,s)=>total+s.options[2].cost*11/10,0));
});
