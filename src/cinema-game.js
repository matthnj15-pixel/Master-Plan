// MP-123/124. Each tick covers Friday opening through Thursday close.
// Receipts and research awards are regenerated from the local action log.
const CINEMA_GAME=(()=>{
  const K=CINEMA_KIT;
  const markets=[
    {name:'Millbrooke',building:'The Lyric',desc:'An old picture house beside the bakery. Families come early. Most of Main Street walks here.',area:18000,rent:1450,walk:.72,demand:[1620,1010,680,720],rival:'Odeon Hill',rate:11},
    {name:'North College',building:'The Rialto',desc:'A tight corner lot by campus. Students love late shows and watch every dollar.',area:12500,rent:1100,walk:.86,demand:[570,2250,1040,510],rival:'Union Hall',rate:9},
    {name:'Lake Junction',building:'The Beacon',desc:'A regional destination with expensive leases. Visitors drive in for big screens and dinner.',area:26000,rent:2950,walk:.21,demand:[1580,640,1010,2510],rival:'Vista 8',rate:16}
  ];
  // Population counts are people, demand is visits per week. The same
  // regional pool is shared by all rooms at a site, even on a premiere.
  markets.forEach((m,id)=>{
    const population=[2000,9500,6000][id],regional=[20000,18000,42000][id],visitsPerYear=3;
    Object.assign(m,{population,regional,visitsPerYear,limit:Math.round((population+regional)*visitsPerYear/52)});
  });
  const people=['Families','Students','Film buffs','Date nights'];
  const regulars=[
    ['Mara','Lou','Jules','Ken','Ari','Jo','Kit','Ray'],
    ['Omar','Elsie','Bo','Mel','Pia','Doug','Liv','Sol'],
    ['Kira','Leon','Alice','Cory','Min','Ben','Tess','Ian']
  ];
  const films=[
    ['Paper Moon Express','Animation',.43,[1.68,.53,.49,.71]],
    ['Redline County','Action',.52,[.75,1.48,.62,1.15]],
    ['The Last Lighthouse','Mystery',.36,[.34,.74,1.72,1.14]],
    ['The Long Way Home','Romance',.41,[.48,.86,.98,1.66]],
    ['Camp Coyote','Comedy',.46,[1.35,1.27,.54,1.02]],
    ['Signal from Europa','Sci-fi',.56,[.93,1.4,1.17,1.22]],
    ['The Night Shift','Horror',.38,[.06,1.74,1.07,1.34]],
    ['Sunday at the Plaza','Classics',.24,[.72,.48,1.56,.8]]
  ].map(([name,genre,share,fit])=>({name,genre,share,fit}));
  const standard={price:11,film:0,second:4,shows:1,staff:1,ads:0};
  const labels={shows:['Matinees','All day','Late shows'],staff:['Skeleton','Regular','Full team'],ads:['Word of mouth','Local radio','City campaign']};
  const ads=[0,850,2950],performances=[2,3,4],wage=[1550,2750,4300];
  const slotKeys=d=>K.slots.map(o=>d.rooms&&K.roomSlots.includes(o.id)?'custom:'+o.id:o.id+':'+d[o.id]);
  const clip=(n,a,b)=>Math.max(a,Math.min(b,n));
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const valid=(i,n)=>Number.isSafeInteger(i)&&i>=0&&i<n;
  function check(ok,msg='Unknown cinema decision.'){if(!ok)throw Error(msg);}
  const validDesign=d=>!!d&&Object.keys(d).length===K.slots.length+Number(Object.hasOwn(d,'rooms'))&&
    K.slots.every(o=>Object.hasOwn(d,o.id)&&valid(d[o.id],4))&&(!Object.hasOwn(d,'rooms')||K.validRooms(d.rooms));
  const copyDesign=d=>d.rooms?{...d,rooms:d.rooms.map((r,i)=>({...r,bay:r.bay??i}))}:{...d};
  const copyPolicy=p=>p.bill?{...p,bill:[...p.bill]}:{...p};
  const sameDesign=(d,e)=>K.slots.every(o=>d[o.id]===e[o.id]||(d.rooms&&K.roomSlots.includes(o.id)))&&d.rooms?.length===e.rooms?.length&&
    (!d.rooms||d.rooms.every((r,i)=>Object.keys(K.bounds).every(k=>r[k]===e.rooms[i][k])));
  const validPolicy=p=>p&&valid(p.price,25)&&p.price>=5&&valid(p.film,films.length)&&valid(p.second,films.length)&&['staff','shows','ads'].every(k=>valid(p[k],3))&&
    (!Object.hasOwn(p,'bill')||(Array.isArray(p.bill)&&p.bill.length<=10&&Array.from(p.bill).every(f=>valid(f,films.length))));
  const validName=n=>typeof n==='string'&&n.trim().length&&n.length<=30;
  const start=()=>({week:0,cash:580000,sites:[null,null,null],plans:[],points:5,unlocked:[],debt:0,loanUsed:false,ledger:[],closed:false,won:false});
  function quote(s,id,d){
    check(valid(id,3)&&validDesign(d),'Check the building plans.');
    return K.plan(d,markets[id].area,s.unlocked,s.sites[id]?.owned||[],s.sites[id]?.design);
  }
  function rival(id,w){
    const m=markets[id],cycle=Math.floor((w-1)/3),expansions=Math.min(5,Math.floor((w+id*2)/10));
    const film=(cycle*3+id+1)%films.length;
    return {name:m.rival,film,price:m.rate+[-1,0,2,0][(cycle+id)%4]+Math.floor(expansions/2),
      quality:46+id*5+expansions*5+(cycle%3)*2,change:3-(w-1)%3};
  }
  // New titles alternate in the spotlight. Returning to the same print loses
  // novelty over time, even if the player swaps the schedule for one week.
  const spotlight=w=>Math.floor((w-1)/3)%films.length;
  const festival=w=>['School break','Campus week','Critics’ circle','Date night'][Math.floor((w-1)/2)%4];
  function cost(q,p,id){
    const crew=q.rooms?(.47+.13*(q.screens-1)+q.seats/1000):1+.17*(q.screens-1);
    const payroll=Math.round(wage[p.staff]*crew*[.77,1,1.33][p.shows]);
    const rent=markets[id].rent,maintenance=Math.round(q.weekly*[.89,1,1.24][p.shows]);
    return {rent,maintenance,payroll,fixed:rent+maintenance+payroll,campaign:ads[p.ads]};
  }
  const titleAt=(p,i)=>p.bill?.[i]??(i%2?p.second:p.film);
  function slate(q,p){return q.rooms?[...new Set(q.rooms.map((_,i)=>titleAt(p,i)))]:q.screens===1||p.film===p.second?[p.film]:[p.film,p.second];}
  // A test crowd arrives together, split across all auditoriums. It tests a
  // simultaneous rush, not actual weekly demand or a box-office prediction.
  const throughput=(q,p)=>Math.floor(q.service*[.63,1,1.45][p.staff]);
  function trial(id,d,p,crowd){
    const market=markets[id],q=K.plan(d,market.area,K.tech.map(t=>t.id));
    const arrived=Math.min(crowd,Math.floor(crowd*market.walk+Math.round(q.parking*2.4)));
    const seated=Math.min(arrived,q.seats),served=Math.min(seated,throughput(q,p));
    return {crowd,arrived,seated,served,turned:crowd-seated,queue:seated-served,food:Math.round(q.concession*served)};
  }
  // Integer apportionment conserves each guest through all booking stages.
  function split(count,weights){
    let due=sum(weights);
    return weights.map(weight=>{
      const n=due>0?Math.min(count,Math.round(count*weight/due)):0;
      count-=n;due-=weight;return n;
    });
  }
  function bookings(m,q,p,w,opening,segments,preferences,outage){
    const season=[1.1,.97,1.04,.89,1.08,.94,1.03,.95][(w-1)%8]*(opening?1.32:1);
    const perWeek=m.visitsPerYear*season/52;
    const localLimit=Math.round(m.population*perWeek),visitorLimit=Math.round(m.regional*perWeek);
    const limit=localLimit+visitorLimit;
    // Weight audience groups by local tastes, then cap total interest before
    // parking, seating, or concession limits. Returning patrons take slots too.
    const interest=segments.map(g=>g.requests);
    const requests=Math.min(limit,Math.round(limit*sum(interest)/sum(m.demand)));
    const localRequests=Math.round(requests*localLimit/limit),travel=requests-localRequests;
    const shows=performances[p.shows];
    const transit=[.26,.45,.12][markets.indexOf(m)];
    const missed=Math.max(0,travel-Math.floor(travel*transit+q.parking*2.4*shows*7));
    const rooms=q.rooms.map((r,i)=>({film:titleAt(p,i),seats:r.seats,capacity:r.seats*shows*7,requests:0,customers:0}));
    const byGroup=split(requests,interest);
    const matrix=segments.map((g,j)=>{
      g.returningDemand=Math.round(byGroup[j]*g.returningDemand/(g.requests||1));
      g.requests=byGroup[j];
      const titles=preferences[j],allocation=split(g.requests,titles.map(t=>t.weight));
      // Duplicate titles share their own requests, without manufacturing new interest.
      return rooms.map((r,i)=>{
        const t=titles.findIndex(t=>t.film===r.film);
        const weights=rooms.map((b,k)=>b.film===r.film?b.seats*(100+q.rooms[k].picture+q.rooms[k].audio+q.rooms[k].comfort):0);
        const n=split(allocation[t],weights)[i];
        r.requests+=n;return n;
      });
    });
    const parked=split(requests-missed,rooms.map(r=>r.requests)),attended=[0,0];
    let locals=0;
    const localBookings=split(localRequests,parked);
    rooms.forEach((r,i)=>{
      const rush=Math.round(parked[i]*.59);
      const weekend=Math.min(rush,r.seats*(shows*3-Number(outage&&i===0)));
      const weekday=Math.min(parked[i]-rush,r.seats*shows*4);
      attended[0]+=weekend;attended[1]+=weekday;
      r.customers=weekend+weekday;r.soldOut=parked[i]-r.customers;
      r.tickets=r.customers*p.price;r.royalty=Math.round(r.tickets*films[r.film].share);
      r.occupancy=Math.round(100*r.customers/r.capacity);
      locals+=Math.round(r.customers*localBookings[i]/(parked[i]||1));
      const visits=split(r.customers,matrix.map(row=>row[i]));
      segments.forEach((g,j)=>g.visits=(g.visits||0)+visits[j]);
    });
    const customers=sum(attended),capacity=sum(rooms.map(r=>r.capacity));
    const spillover=Math.round(customers*(.14+m.walk*.24+(p.shows===0?.07:0)));
    return {attended,missed,details:{rooms,capacity,occupancy:Math.round(100*customers/capacity),
      locals,visitors:customers-locals,limit,localLimit,visitorLimit,spillover,streetSpend:spillover*9}};
  }
  function settle(s,v,w){
    const {id,design:d,policy:p}=v,m=markets[id],q=quote(s,id,d);
    const opening=v.age===0,opponent=rival(id,w),titles=slate(q,p);
    const {rent,maintenance,payroll,fixed,campaign}=cost(q,p,id);
    const premiere=opening&&(!q.rooms||v.runs===0);
    const competition=opponent.quality;
    const performance=performances[p.shows];
    const capacity=performance*q.seats;
    const seats=[Math.floor(capacity*3*.9),Math.floor(capacity*4*.65)];
    const parking=Math.round(q.parking*2.4);
    const food=throughput(q,p);
    const feature=titles[0];
    const sameTown=s.sites.filter(o=>o&&o.id!==id&&o.remaining<=w-s.week&&
      (o.design.rooms?titleAt(o.policy,0):o.policy.film)===feature).length;
    const noise=q.screens>1&&d.isolation===0?12:0;
    const attraction=[q.access*.38+q.comfort*.26+q.appeal*.36,q.appeal*.42+q.audio*.38+q.picture*.2,
      q.audio*.42+q.picture*.43+q.comfort*.15,q.comfort*.46+q.appeal*.32+q.audio*.22];
    const preferences=[];
    const segments=people.map((label,i)=>{
      const fit=titles.map(t=>{
        const last=v.prints[t]||0,release=t===spotlight(w)?1.32:1;
        const stale=Math.max(.115,1-.115*last);
        return films[t].fit[i]*release*stale*(opponent.film===t?.73:1);
      });
      if(q.rooms)preferences.push(titles.map((film,index)=>({film,weight:fit[index]})));
      const draw=Math.max(...fit)+(q.rooms?
        Math.min(.42,(sum(fit)-Math.max(...fit))*.21):(titles.length>1?.24*Math.min(...fit):0));
      const timing=[[1.26,.76,.96,.54],[1,1,1,1],[.28,1.38,1.1,1.29]][p.shows][i];
      const budget=[10,8,14,16][i]+(id===2?2:0)+(attraction[i]-50)/12;
      const value=clip(1-(p.price-budget)*[.103,.124,.074,.064][i],.08,1.36);
      const rivalShare=clip(.55+(attraction[i]-competition-noise)/146+(opponent.price-p.price)/75
        -(films[opponent.film].fit[i]-1)*.095+(v.rating-65)/220,.12,.88);
      const surge=(Math.floor((w-1)/2)%4===i?1.24:1)*(premiere?1.26:1)*[1,1.16,1.37][p.ads];
      const newFaces=Math.round(m.demand[i]*draw*value*timing*rivalShare*surge*(1-.05*sameTown));
      const regular=v.regulars[i],loyalty=regular.loyalty;
      const returningDemand=Math.min(regular.pool,Math.round(regular.pool*loyalty*.24*draw*value*timing));
      return {label,requests:newFaces+returningDemand,returningDemand,quality:Math.round(attraction[i]),budget:Math.round(budget)};
    });
    const outage=(w*37+id*11+v.age*3)%100>q.reliability+13;
    const booking=q.rooms?bookings(m,q,p,w,premiere,segments,preferences,outage):null;
    const requests=sum(segments.map(g=>g.requests));
    const demand=[Math.round(requests*.64),requests-Math.round(requests*.64)];
    const parked=demand.map((x,i)=>Math.min(x,Math.floor(x*m.walk+parking*performance*(i?4:3))));
    const attended=booking?.attended??parked.map((x,i)=>Math.min(x,Math.max(0,seats[i]-(outage&&!i?Math.floor(q.seats/q.screens):0))));
    const customers=sum(attended),missed=booking?.missed??(requests-sum(parked)),soldOut=requests-missed-customers;
    const served=sum(attended.map((n,i)=>Math.min(n,food*performance*(i?4:3))));
    const queue=customers-served;
    let left=customers,due=requests;
    for(const g of segments){
      g.visits??=Math.round(left*g.requests/(due||1));left-=g.visits;due-=g.requests;
      g.returning=Math.round(g.visits*g.returningDemand/(g.requests||1));
    }
    const tickets=customers*p.price,snacks=Math.round(served*q.concession),stock=Math.round(snacks*.34);
    const royalty=booking?sum(booking.details.rooms.map(b=>b.royalty)):Math.round(tickets*sum(titles.map(t=>films[t].share))/titles.length);
    const net=tickets+snacks-stock-royalty-fixed-campaign;
    const score=clip(Math.round(28+(.23*q.picture+.22*q.audio+.22*q.comfort+.16*q.access+.17*q.appeal)*.81+
      (p.staff-1)*4-noise-queue/Math.max(1,customers)*24-missed/Math.max(1,requests)*23-(outage?11:0)
      -Math.max(0,p.price-12)*1.3),10,99);
    const issues=[];
    if(missed)issues.push(missed+' people left without parking. Add spaces or shift to a walkable district.');
    if(soldOut)issues.push(soldOut+' missed a seat. Add a screen or more performances.');
    if(queue)issues.push(queue+' skipped the counter. Expand service or staff up.');
    if(noise)issues.push('Sound bleeds between halls. Fit acoustic panels.');
    if(outage)issues.push('A technical fault cost a weekend show. Improve reliability.');
    if(titles.includes(opponent.film))issues.push(opponent.name+' is also playing '+films[opponent.film].name+'.');
    if(titles.some(t=>v.prints[t]>=3&&(q.rooms||t===feature)))issues.push('Local interest is fading. Try a fresh title.');
    if(sameTown)issues.push('Your other theaters are drawing from the same audience.');
    if(segments.every(g=>p.price>g.budget))issues.push('All four groups find the ticket expensive.');
    const critic=noise?'The dialogue had to compete with an explosion from next door.':outage?'A dark screen spoiled the weekend premiere.':
      q.picture>=70&&q.audio>=65?'Every whisper carried to the back row. The projection belongs at a festival.':
      q.comfort>=60?'I came for the film. Those seats convinced me to stay for a second one.':
      q.audio<50?'The story holds up. The thin sound loses the quiet scenes.':'A crisp presentation, though I was shifting in my seat by the credits.';
    // Carry a pool of recent customers plus one named reviewer for each
    // audience. Switch reviewers when the previous guest did not return.
    const reviews=[],returning=sum(segments.map(g=>g.returning));
    const guests=segments.map((g,i)=>{
      const old=v.regulars[i],again=g.returning>0&&old.visits>0;
      const speaker=again||!old.visits?old.speaker:1-old.speaker;
      const pool=Math.min(m.demand[i],Math.round(old.pool*.62)+g.visits-g.returning);
      if(!g.visits)return {...old,pool};
      const visits=again?old.visits+1:1;
      const loyalty=clip((score+g.quality-60+(g.budget-p.price)*5)/100,.05,1);
      const tag=['Parent','Student','Film club','Date night'][i];
      const who=regulars[id][i*2+speaker]+' · '+tag+' · Visit '+visits;
      let line;
      if(again&&old.noise&&!noise)line='They fixed the walls! This time I could follow every word.';
      else if(again&&old.wait&&!queue)line='Last time I skipped the snacks. Today I had time for a second helping.';
      else if(again&&p.price<old.price)line='At the new price, I can bring a friend next time.';
      else if(again&&old.film===feature)line='I’ve already seen '+films[feature].name+'. When does the program change?';
      else if(again&&old.comfort<q.comfort)line='The room feels so much better since the renovation.';
      else if(i===0)line=p.price>g.budget?'Tickets ate up the dinner budget.':p.shows===2?'Too late for our kids on a school night.':'We made the early show and still got home for dinner.';
      else if(i===1)line=p.price>g.budget?'I’ll check '+opponent.name+' for student prices next time.':queue?'I gave up on popcorn before the trailers.':'At that price I can bring my roommate next week.';
      else if(i===2)line=noise?'I heard two soundtracks at once.':q.picture>=60?'We could see the grain in every frame.':'I wish the darker scenes had more detail.';
      else line=queue?'We missed the first scene waiting for drinks.':q.concession>5?'We stayed for dessert after the credits.':q.comfort<50?'I could use a little more legroom.':'We found a favorite row.';
      reviews.push([who,line]);
      return {pool,loyalty,visits,speaker,film:feature,price:p.price,wait:queue>0,comfort:q.comfort,noise};
    });
    return {guests,returning,week:w,opening,first:v.runs===0,titles,segments,requests,customers,weekend:attended[0],score,critic,reviews,issues,
      tickets,snacks,royalty,stock,rent,maintenance,payroll,fixed,campaign,net,queue,missed,soldOut,rival:opponent,...booking?.details};
  }
  function advance(s){
    const week=s.week+1;
    check(s.sites.some(Boolean),'Start a project before running a week.');
    let net=0,points=0;
    const sites=s.sites.map(v=>{
      if(!v)return null;
      if(v.remaining>1){
        net-=markets[v.id].rent;
        return {...v,remaining:v.remaining-1,earnings:v.earnings-markets[v.id].rent};
      }
      const r=settle(s,v,week);
      net+=r.net;
      const prints=films.map((_,i)=>r.titles.includes(i)?Math.min(8,(v.prints[i]||0)+1):Math.max(0,(v.prints[i]||0)-.5));
      const program=r.rooms?r.titles:[v.policy.film];
      points+=1+Number(r.score>=75)+Number(program.some(film=>!v.played.includes(film)));
      const played=[...new Set([...v.played,...program])];
      return {...v,regulars:r.guests,age:v.age+1,runs:v.runs+1,remaining:0,prints,played,last:r,
        earnings:v.earnings+r.net,rating:Math.round(v.rating*.64+r.score*.36)};
    });
    const installment=Math.min(5800,s.debt),expansion=Math.min(22000,s.expansionDebt||0);
    const payment=installment+expansion,cash=s.cash+net-payment;
    const ledger=[...s.ledger,{week,start:s.cash,net,payment,cash,points,
      receipts:sites.filter(Boolean).map(v=>({id:v.id,name:v.name,report:v.last,rent:markets[v.id].rent}))}];
    const won=s.won||(sites.every(v=>v&&v.rating>=65&&!v.remaining)&&cash>=250000&&s.debt+(s.expansionDebt||0)===payment);
    return {...s,sites,cash,points:s.points+points,week,ledger,won,debt:s.debt-installment,closed:cash<0,...(s.expansionUsed?{expansionDebt:s.expansionDebt-expansion}:{})};
  }
  function step(s,a){
    check(!s.closed,'This circuit has closed.');
    check(a&&typeof a.type==='string');
    const {id,name,design,policy,palette=0}=a;
    check(valid(palette,4));
    if(a.type==='week')return advance(s);
    if(a.type==='expansion'){
      check(!s.expansionUsed,'The expansion loan is already drawn.');
      return {...s,cash:s.cash+2000000,expansionDebt:22000*104,expansionUsed:true};
    }
    if(a.type==='loan'){
      check(!s.loanUsed,'The construction loan is already drawn.');
      return {...s,cash:s.cash+185000,debt:208800,loanUsed:true};
    }
    if(a.type==='research'){
      const t=K.tech.find(t=>t.id===id);
      check(t&&!s.unlocked.includes(id)&&t.requires.every(x=>s.unlocked.includes(x))&&s.points>=t.cost,'Research requirements unmet.');
      return {...s,points:s.points-t.cost,unlocked:[...s.unlocked,id]};
    }
    if(a.type==='save'){
      check(validName(name)&&validDesign(design),'Give this plan a name.');
      check(!s.plans.some(b=>b.name===name.trim()),'A plan with this name already exists.');
      return {...s,plans:[...s.plans,{name:name.trim(),design:copyDesign(design),palette}]};
    }
    check(valid(id,3)&&validPolicy(policy));
    const sites=[...s.sites],v=sites[id];
    if(a.type==='build'){
      check(!v?.remaining&&validName(name),'Give this cinema a name.');
      const q=quote(s,id,design);
      check(!v||!sameDesign(v.design,design),'Choose at least one change.');
      check(!q.errors.length,q.errors[0]);
      check(q.cost<=s.cash,'Not enough cash to sign this contract.');
      const owned=[...new Set([...slotKeys(design),...(q.stockKeys||[]),...(v?.owned||[])])];
      sites[id]={id,name:name.trim(),palette,owned,design:copyDesign(design),policy:copyPolicy(policy),age:0,runs:v?.runs||0,
        invested:(v?.invested||0)+q.cost,earnings:v?.earnings||0,rating:v?.rating??65,played:v?.played||[],
        regulars:v?.regulars||people.map(()=>({pool:0,loyalty:0,visits:0,speaker:0})),
        prints:v?.prints||films.map(()=>0),remaining:q.weeks,last:null};
      return {...s,cash:s.cash-q.cost,sites};
    }
    if(a.type==='brand'){
      check(v&&validName(name));
      sites[id]={...v,name:name.trim(),palette,policy:copyPolicy(policy)};
      return {...s,sites};
    }
    check(a.type==='manage'&&v);
    sites[id]={...v,policy:copyPolicy(policy)};
    return {...s,sites};
  }
  function forecast(s,id,design,policy){
    check(validPolicy(policy),'Check the program.');
    const q=quote(s,id,design),v=s.sites[id];
    const changing=!v||!sameDesign(v.design,design);
    const w=s.week+(changing?q.weeks:Math.max(1,v.remaining));
    return settle(s,{id,design,policy,age:changing?0:v.age,runs:v?.runs||0,rating:v?.rating??65,prints:v?.prints||[],
      regulars:v?.regulars||people.map(()=>({pool:0,loyalty:0,visits:0,speaker:0}))},w);
  }
  function replay(actions){
    check(Array.isArray(actions));return actions.reduce(step,start());
  }
  return {start,quote,sameDesign,forecast,step,replay,trial,markets,films,people,spotlight,festival,rival,standard,cost,labels,ads,performances,validDesign,validPolicy};
})();
