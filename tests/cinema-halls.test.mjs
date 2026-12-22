import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const [K,C]=vm.runInNewContext(['cinema-kit','cinema-game'].map(x=>readFileSync('src/'+x+'.js','utf8')).join('\n')+'\n;[CINEMA_KIT,CINEMA_GAME]');
const design=(n=3,custom={})=>({...K.defaults,isolation:1,rooms:Array.from({length:n},()=>({...K.room(),...custom}))});
const build=(d,p=C.standard)=>({type:'build',id:0,name:'Lyric',design:d,policy:p});
const week={type:'week'};
function open(s){
  while(s.sites[0].remaining)s=C.step(s,week);
  return s;
}
test('MP-126 independent room geometry, fit, equipment, and incremental installations',()=>{
  const s=C.start(),d=design(),q=C.quote(s,0,d);
  assert.equal(q.errors.length,0);
  assert.equal(q.seats,120);
  assert.equal(q.rooms[2].seats,40);
  assert.ok(q.cost<s.cash);
  for(const k of Object.keys(K.room())){
    const [min,max,step]=K.bounds[k];
    const bad=design(1,{[k]:max+step});
    assert.equal(C.validDesign(bad),false);
    assert.ok(K.measure(bad.rooms[0]).errors.length);
    assert.ok(K.room()[k]>=min);
  }
  const tight=K.measure({...K.room(),rows:15,cols:20,width:20,height:12,rise:14});
  assert.ok(tight.errors.length>=3);
  assert.ok(tight.widthNeeded>20&&tight.depthNeeded>42&&tight.heightNeeded>12);
  const brighter=K.measure({...K.room(),projector:1});
  assert.ok(brighter.brightness>q.rooms[0].brightness&&brighter.kW>q.rooms[0].kW);
  const old=open(C.step(s,build(d)));
  assert.equal(C.quote(old,0,d).cost,0);
  d.rooms[1].projector=1;
  assert.equal(old.sites[0].design.rooms[1].projector,0);
  const change=C.quote(old,0,d);
  assert.ok(change.cost>0&&change.cost<brighter.cost);
  const upgraded=open(C.step(old,build(d)));
  assert.ok(C.quote(upgraded,0,design()).cost<change.cost);
  d.rooms[1].projector=2;
  assert.match(C.quote(old,0,d).errors.join(' '),/Research/);
  for(const rooms of [[],null,[{}],Array(11).fill(K.room())])assert.throws(()=>C.step(s,build({...d,rooms})));
});
test('MP-128 finite weekly audiences reward balanced venues and punish 10 oversized screens',()=>{
  const s=C.start(),d=design(),p={...C.standard,bill:[0,4,2]};
  assert.equal(C.markets[0].population,2000);
  const r=C.forecast(s,0,d,p);
  assert.deepEqual(r,open(C.step(s,build(d,p))).sites[0].last);
  assert.ok(r.net>0);
  assert.ok(C.forecast(s,0,d,{...p,price:24}).customers<r.customers);
  const huge={...design(10,{width:52,depth:90,height:20,rows:15,cols:20,screen:24}),power:1};
  const expanded=C.step(s,{type:'expansion'});
  assert.throws(()=>C.step(expanded,{type:'expansion'}));
  const q=C.quote(expanded,0,huge);
  assert.equal(q.errors.length,0,q.errors.join(' '));
  assert.ok(q.extensionCost>0&&q.cost<=expanded.cash);
  assert.equal(q.seats,3000);
  const chain=open(C.step(expanded,build(huge,p))),big=chain.sites[0].last;
  assert.ok(big.net<0&&big.occupancy<10);
  assert.ok(big.requests<=big.limit&&big.locals<=2000&&big.visitors<=C.markets[0].regional);
  assert.equal(big.locals+big.visitors,big.customers);
  assert.equal(chain.expansionDebt,22000*(104-chain.week));
});
test('MP-130 title-specific capacity, royalties, and visits to neighboring stores reconcile',()=>{
  const d=design(),s=C.start(),bill=[0,0,2],p={...C.standard,bill};
  const r=C.forecast(s,0,d,p);
  const total=k=>r.rooms.reduce((t,b)=>t+b[k],0);
  for(const k of ['customers','requests','tickets','royalty','soldOut','capacity'])assert.equal(total(k),r[k]);
  assert.deepEqual(Array.from(r.rooms,b=>b.film),bill);
  assert.ok(r.spillover>0&&r.spillover<=r.customers&&r.streetSpend>0);
  assert.equal(r.net,r.tickets+r.snacks-r.stock-r.royalty-r.fixed-r.campaign);
  for(const b of r.rooms){
    assert.ok(b.customers<=b.capacity);
    assert.equal(b.royalty,Math.round(C.films[b.film].share*b.tickets));
  }
  assert.notEqual(C.forecast(s,0,d,{...p,bill:[0,0,0]}).requests,r.requests);
  assert.throws(()=>C.step(s,build(d,{...p,bill:[100]})));
});
test('MP-129 replay preserves old receipts byte for byte through the first custom renovation',()=>{
  const legacy=[build(K.defaults),...Array(7).fill(week)],s=C.replay(legacy);
  assert.equal(createHash('sha256').update(JSON.stringify(s)).digest('hex'),'c9fabbaf387e3157db370439d743e7edb1cde3be816e1f4d206912bdd9676cef');
  const log=[...legacy,build(design(1)),week,week,week];
  const updated=C.replay(log);
  assert.deepEqual(updated.ledger.slice(0,7),s.ledger);
  assert.deepEqual(updated,C.replay(JSON.parse(JSON.stringify(log))));
});
test('MP-126 colors have equal performance and new rows reuse existing chairs',()=>{
  const s=C.start(),d=design(1),color=design(1,{fabric:3,light:3});
  const q=C.quote(s,0,d),paint=C.quote(s,0,color);
  for(const k of ['comfort','load','cost','weekly'])assert.equal(q[k],paint[k]);
  const old=open(C.step(s,build(d)));
  assert.ok(C.quote(old,0,color).cost>0);
  const bigger=design(1,{rows:6}),brandNew=C.quote(s,0,bigger).rooms[0];
  const floor=brandNew.parts.find(([id])=>id==='floor')[2];
  assert.equal(C.quote(old,0,bigger).cost,floor+Math.round(floor*.1)+8*187);
  const upgraded=open(C.step(old,build(bigger)));
  assert.ok(C.quote(upgraded,0,d).cost<1000);
  assert.throws(()=>C.step(old,build({...d,projector:1})),/change/);
});
test('MP-128 MP-130 market shares vary by week and a rotating small circuit can keep trading',()=>{
  const d={...design(3),parking:1,menu:1},s=C.start();
  let chain=C.step(s,build(d)),caps=new Set();
  for(let weekNo=1;weekNo<=55;weekNo++){
    const film=C.spotlight(weekNo);
    const policy={...C.standard,film,bill:[film,(film+3)%8,(film+5)%8]};
    chain=C.step(C.step(chain,{type:'manage',id:0,policy}),week);
    const r=chain.sites[0].last;
    if(!r)continue;
    assert.ok(r.locals<=r.localLimit&&r.visitors<=r.visitorLimit);
    assert.equal(r.customers,r.segments.reduce((n,g)=>n+g.visits,0));
    assert.equal(r.requests,r.customers+r.missed+r.soldOut);
    caps.add(r.localLimit);
  }
  assert.ok(caps.size>4&&Math.max(...caps)<200);
  assert.ok(chain.sites[0].earnings>0);
});

test('MP-126 MP-128 removing a room preserves equipment and calibration cannot repeat opening demand',()=>{
  const pair=design(2);
  Object.assign(pair.rooms[1],{seat:1,sound:1,projector:1});
  const s=open(C.step(C.start(),build(pair)));
  const single={...pair,rooms:s.sites[0].design.rooms.slice(1)};
  assert.equal(C.quote(s,0,single).cost,2500);
  const a=open(C.step(s,build(single)));
  assert.equal(C.quote(a,0,single).cost,0);
  const tune={...single,rooms:[{...single.rooms[0],brightness:95}]};
  const regular=C.forecast(a,0,single,C.standard),adjusted=C.forecast(a,0,tune,C.standard);
  assert.equal(adjusted.limit,regular.limit);
  assert.equal(open(C.step(a,build(tune))).sites[0].last.limit,regular.limit);
  assert.ok(!C.validDesign({...pair,rooms:[single.rooms[0],single.rooms[0]]}));
});
