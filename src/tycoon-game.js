// A save contains only the founder and an ordered log of decisions.
// The same month settlement powers the preview, opening day and replay.
const TYCOON=(()=>{
  const roles=[
    {name:'Business owner',desc:'Supplier contacts cut operating costs by 10%.'},
    {name:'Influencer',desc:'Your followers lift turnout 30% on opening day and 8% after.'},
    {name:'Innovator',desc:'Start with 3 research points and earn an extra point each operating month.'},
    {name:'Politician',desc:'Matching grants cover 25% of park and street builds. Families bring 10% more business.'}
  ];
  const backgrounds=[
    {name:'Contractor',desc:'Save 10% on construction and renovations.'},
    {name:'Local guide',desc:'Bring in 20% more tourist business.'},
    {name:'Banker',desc:'Start with $110,000 instead of $90,000.'}
  ];
  const goals=[
    {name:'Grow the town',desc:'Reach 5,800 residents. Add housing and keep local businesses busy.',key:'population',target:5800},
    {name:'Turn a profit',desc:'Earn $50,000 in one month after operating costs.',key:'income',target:50000},
    {name:'Draw a crowd',desc:'Attract 5,000 tourist visits in a month.',key:'visitors',target:5000}
  ];
  const audiences=[
    {name:'Families',desc:'Steady year-round trade. Strongest in summer.'},
    {name:'Students',desc:'Busy in term time. Fewer customers over summer.'},
    {name:'Tourists',desc:'Big summer crowds. Slow winters.'}
  ];
  const research=[
    {name:'Bulk orders',cost:3,desc:'Cut operating costs by another 10% at every site.'},
    {name:'Walking tours',cost:5,desc:'Double referrals between complementary neighbors.'},
    {name:'Prefab kits',cost:7,desc:'Save one month on future builds, down to one month.'},
    {name:'Festival circuit',cost:10,desc:'Bring 30% more tourists to every site and raise tourist demand 15%.'},
    {name:'Live above work',cost:12,desc:'Create room for 90 residents at each busy business outside the park.'},
    {name:'Town pass',cost:15,desc:'Lift demand from families and students by 20%.'}
  ];
  // Fit is monthly demand by audience before local conditions. Parks and
  // streets earn concession fees, housing earns rent per occupied unit.
  function concept(name,desc,cost,months,kind,fit,spend,expenses,residents){
    return {name,desc,cost:cost*1000,months,kind,fit,spend,expenses,residents};
  }
  function feature(name,desc,cost,appeal,expenses,spend=0,residents=0){
    return {name,desc,cost:cost*1000,appeal,expenses,spend,residents};
  }
  const sites=[
    {id:'cinema',name:'Old cinema',desc:'Families miss the Saturday matinee. A nearby place to eat can turn a show into a night out.',
      demand:[110,100,90],
      concepts:[
        concept('Family cinema','Weekend matinees for local families.',35,2,'culture',[730,510,390],12,5250,80),
        concept('Art house','Late screenings draw students.',29,2,'culture',[375,790,535],11,4780,60),
        concept('Concert hall','Touring acts bring in out-of-towners.',49,3,'culture',[420,585,780],17,6800,80)
      ],
      features:[
        feature('Snack bar','Earn $2 more per visit.',8,[5,5,0],510,2),
        feature('Neon marquee','Pull in students and tourists.',6,[0,18,25],300),
        feature('Balcony','Extra seats for families and tour groups.',12,[24,5,20],720)
      ]},
    {id:'mill',name:'Old mill',desc:'Workers need homes. Students want workshops. Tour groups rarely venture here without a reason.',
      demand:[115,105,75],
      concepts:[
        concept('Maker studios','Student workspaces with monthly dues.',42,3,'work',[345,710,250],15,5460,180),
        concept('Food hall','Local cooks serve families and tour groups.',54,3,'food',[715,490,895],16,7400,135),
        concept('Loft apartments','Family rentals let workers move into town.',65,3,'homes',[36,26,7],420,9800,440)
      ],
      features:[
        feature('Courtyard','Shared outdoor space attracts families.',9,[22,5,0],450),
        feature('Clock tower','Draw visitors to the restored landmark.',7,[0,5,35],360),
        feature('Roof terrace','Add space for student and visitor events.',13,[5,25,18],600)
      ]},
    {id:'shop',name:'Corner shop',desc:'A school run and a college bus bring repeat customers. Food pairs well with nearby shows.',
      demand:[110,115,85],
      concepts:[
        concept('Bakery','Breakfast and birthday cakes for families.',19,1,'food',[790,650,420],8,3580,80),
        concept('Bookshop','Used textbooks bring in students.',23,1,'retail',[400,735,475],10,3950,80),
        concept('Outfitters','Day-trippers rent gear and buy maps.',27,2,'retail',[360,395,720],16,4900,55)
      ],
      features:[
        feature('Café tables','Raise spending by $1 per visit.',5,[10,12,0],280,1),
        feature('Striped awning','Catch the eye of passing visitors.',3,[5,0,22],135),
        feature('Upstairs flat','Room for 40 residents on the block.',10,[5,5,0],230,0,40)
      ]},
    {id:'park',name:'Town green',desc:'Families need a place to play. Nearby stalls and cafés can share the picnic crowd.',
      demand:[120,90,105],
      concepts:[
        concept('Playground','Family picnics support a concession stand.',15,1,'outdoors',[930,345,350],5,2680,140),
        concept('Bandstand','Attract visitors with outdoor shows.',25,2,'culture',[460,480,800],9,3900,90),
        concept('Botanical garden','Garden tours and field trips fill weekdays.',30,2,'outdoors',[610,760,640],9,4200,105)
      ],
      features:[
        feature('Picnic tables','Bring families back at lunchtime.',4,[25,5,0],210),
        feature('Fountain','Give visitors a landmark to photograph.',7,[10,0,25],360),
        feature('Bike racks','Make it easier for students to stop.',3,[0,30,10],120)
      ]},
    {id:'street',name:'Main Street',desc:'Visitors walk this route. Similar businesses compete for trade. Pair dining with entertainment.',
      demand:[105,100,115],
      concepts:[
        concept('Market stalls','Families stock up at the weekly market.',21,1,'retail',[800,470,480],8,3350,105),
        concept('Dining row','Street kitchens cater to the evening crowd.',32,2,'food',[615,480,740],12,5050,90),
        concept('Arts walk','Student pop-ups sell art after class.',24,2,'culture',[345,810,535],9,3860,75)
      ],
      features:[
        feature('Shade trees','Shelter families on the walk to town.',5,[25,5,0],240),
        feature('String lights','Keep students and tourists out late.',6,[0,20,20],315),
        feature('Food cart','Collect $1 more per visit.',7,[8,8,8],430,1)
      ]}
  ];
  const layout={cinema:[8,10],mill:[6.5,12.5],shop:[13,12],park:[10,12],street:[11.5,10]};
  const reversed={...layout,cinema:layout.park,park:layout.cinema};
  const layoutFor=seed=>seed%2?reversed:layout;
  function nearby(id,seed=0){
    const map=layoutFor(seed),[x,y]=map[id];
    return Object.keys(map).filter(key=>key!==id&&Math.hypot(x-map[key][0],y-map[key][1])<=4);
  }
  const lookup=id=>sites.find(site=>site.id===id);
  const valid=(list,i)=>Number.isInteger(i)&&i>=0&&i<list.length;
  const sum=(list,f)=>list.reduce((n,item)=>n+f(item),0);
  const has=(s,i)=>s.unlocked.includes(i);
  const traffic=[
    [100,100,100,100,100,110,110,110,100,100,100,100],
    [105,105,105,105,100,65,65,70,115,115,110,90],
    [75,75,90,100,110,130,130,130,110,100,90,90]
  ];
  function market(s,p){
    const site=lookup(p.id),c=site.concepts[p.concept],a=p.audience;
    const extras=p.features.map(i=>site.features[i]);
    const seasonal=traffic[a][(s.month-1)%12];
    const demand=site.demand[a]+sum(extras,f=>f.appeal[a]);
    const founder=s.role===1?(p.remaining===1?1.3:1.08):s.role===3&&a===0?1.1:1;
    const connections=s.background===1&&a===2?1.2:1;
    const technology=a===2?(has(s,3)?1.15:1):(has(s,5)?1.2:1);
    const base=Math.round(c.fit[a]*demand*seasonal*founder*connections*technology/10000);
    const expenses=Math.round((c.expenses+sum(extras,f=>f.expenses))*(s.role===0?.9:1)*(has(s,0)?.9:1));
    return {p,c,extras,seasonal,base,expenses,reach:Math.min(1.4,base/Math.max(...c.fit))};
  }
  const pairs={food:['culture','outdoors','work','homes'],retail:['outdoors','homes','work'],culture:['homes']};
  const complementary=(a,b)=>pairs[a]?.includes(b)||pairs[b]?.includes(a);
  function advice(s,p,c,markets,fit,profit,spillover){
    if(fit<.8){
      const best=audiences[c.fit.indexOf(Math.max(...c.fit))].name.toLowerCase();
      return 'Try reopening for '+best+'.';
    }
    if(spillover<0)return 'Nearby rivals split the crowd. Try another concept.';
    if(profit<0&&!has(s,0))return 'Research Bulk orders to cut overhead by 10%.';
    if(profit<0)return 'Try a cheaper concept or switch audiences.';
    const options=nearby(p.id,s.seed).filter(id=>!markets.some(other=>other.p.id===id))
      .flatMap(id=>lookup(id).concepts.filter(o=>complementary(o.kind,c.kind))
        .map(o=>({id,name:o.name,match:o.fit[p.audience]/Math.max(...o.fit)})));
    const best=options.sort((a,b)=>b.match-a.match)[0];
    if(best)return 'Pair with '+best.name+' at '+lookup(best.id).name+' for more foot traffic.';
    if(spillover>0&&!has(s,1))return 'Research Walking tours to double referrals from complementary neighbors.';
    return 'Try adding features to raise your monthly profit.';
  }
  // Compute all local demand first so referral totals never depend on build
  // order. Referred customers do not generate an unbounded chain of referrals.
  // Each concept has a first-person reaction. The first upgrade the visitor
  // notices can change it, but bad trade and a split audience take precedence.
  const voices={
    cinema:[
      ['My dad took me to cartoons here. Today I brought my own kids.',
       'We stayed for the credits just to see the name of the local filmmaker.',
       'You could hear the encore all the way down Main Street.'],
      ['That smell of fresh popcorn reaches halfway down the block.',
       'The neon came on and everyone across the street stopped to look.',
       'First row of the balcony. Same seats next Saturday, please.']],
    mill:[
      ['I can rent a workbench here. My kitchen table is finally a kitchen table again.',
       'I used to clock in at this gate. Now my daughter sells dumplings inside.',
       'My first night in the loft I fell asleep listening to the creek.'],
      ['We sat in the old loading yard long after the tables were cleared.',
       'I can see the new clock from my front porch.',
       'From the roof you can trace the whole bend in the creek.']],
    shop:[
      ['I got the first loaf. It was still warm when I got home.',
       'Someone left their lecture notes inside my secondhand textbook.',
       'We came in for a map and left with plans for the whole weekend.'],
      ['We pushed the little tables together and caught up for an hour.',
       'Meet under the striped awning. You can see it from the bus stop.',
       'It feels good seeing lights upstairs on this block again.']],
    park:[
      ['She went down the slide nine times before I could get her home.',
       'We brought folding chairs. By the last song we were all dancing.',
       'I took a picture of every flower I want in my garden next year.'],
      ['Three generations around one picnic table. We should do this every week.',
       'My little boy spent his last penny on a wish at the fountain.',
       'Finally somewhere to lock up my bike on the way to class.']],
    street:[
      ['We swapped a jar of honey for a bag of apples at the market.',
       'We split three different dinners and still went back for dessert.',
       'One of those paintings is by a kid from my class.'],
      ['The shade makes the long walk up Main Street worthwhile.',
       'Those little lights came on and nobody wanted to go home.',
       'I followed the smell of grilled onions straight to the cart.']]
  };
  function localReview(p,c,profit,spillover){
    if(profit<0)return {
      culture:'There were a lot of empty seats. I hope they try a different program.',
      homes:'The upstairs windows are still dark. Who can afford to move in?',
      food:'Most of the tables sat empty through lunch.',
      work:'I could hear my own footsteps echo in the empty bays.',
      retail:'I had the place to myself. Even the sidewalk was empty.',
      outdoors:'The grounds were nearly empty. Someone should tell the neighbors.'
    }[c.kind];
    if(spillover<0)return 'We had two places to choose from. Half the group went up the street.';
    const [ideas,extras]=voices[p.id];
    return extras[p.features.at(-1)]||ideas[p.concept];
  }
  function operate(s,m,markets){
    const {p,c,extras,base,expenses,seasonal}=m;
    const neighbors=nearby(p.id,s.seed),links=[];
    let spillover=0;
    for(const other of markets){
      if(!neighbors.includes(other.p.id))continue;
      const a=c.kind,b=other.c.kind;
      const complement=complementary(a,b);
      const rate=a===b?-12:complement?(has(s,1)?32:16):4;
      const overlap=p.audience===other.p.audience?1:.55;
      const delta=Math.round(base*other.reach*rate*overlap/100);
      spillover+=delta;
      links.push(other.p.name+' '+(delta>=0?'+':'')+delta+(rate<0?' competing':complement?' paired':' passing'));
    }
    const customers=base+spillover,revenue=customers*(c.spend+sum(extras,f=>f.spend));
    const profit=revenue-expenses,age=p.age+1;
    const fit=c.fit[p.audience]/Math.max(...c.fit);
    const season=seasonal===100?'':seasonal>100?' in peak season':' in the slow season';
    const reason=audiences[p.audience].name+' · '+(fit>=.8?'strong':fit>=.6?'moderate':'weak')+' fit'+season+
      ' · '+base+' direct'+(links.length?' · '+links.join(' · '):' · No referrals yet.');
    const tip=advice(s,p,c,markets,fit,profit,spillover);
    const potential=c.residents+sum(extras,f=>f.residents)+(has(s,4)&&p.id!=='park'?90:0);
    const residents=Math.round(potential*Math.min(1,customers/Math.max(...c.fit))*Math.min(1,age/12));
    const visitors=Math.round(customers*[.08,.12,.72][p.audience]*(has(s,3)?1.3:1));
    return {...p,age,review:localReview(p,c,profit,spillover),opened:p.remaining===1?s.month:p.opened,remaining:0,customers,revenue,expenses,
      profit,earnings:p.earnings+profit,spillover,reason,tip,residents,visitors};
  }
  function advance(state){
    const s={...state,month:state.month+1,news:[]};
    const markets=s.projects.filter(p=>p.remaining<=1).map(p=>market(s,p));
    s.projects=s.projects.map(p=>p.remaining>1?{...p,remaining:p.remaining-1}:
      operate(s,markets.find(m=>m.p===p),markets));
    s.openings=s.projects.filter(p=>p.opened===s.month);
    s.income=sum(s.projects,p=>p.profit);
    s.cash+=s.income;
    s.visitors=sum(s.projects,p=>p.visitors);
    const capacity=5200+sum(s.projects,p=>p.residents);
    s.population+=Math.max(-15,Math.min(45,capacity-s.population));
    if(markets.length)s.points+=s.role===2?2:1;
    s.grant=s.cash<15000&&s.income<500&&markets.length?15000-s.cash:0;
    s.cash+=s.grant;
    const active=s.projects.filter(p=>!p.remaining&&p.opened!==s.month);
    if(active.length){
      const p=active.find(q=>q.profit<0)||active[s.month%active.length];
      const prior=state.projects.find(q=>q.id===p.id);
      const change=p.customers-prior.customers;
      const units=lookup(p.id).concepts[p.concept].kind==='homes'?'leases':'visits';
      const sales=change?Math.abs(change)+(change>0?' more ':' fewer ')+units+' than last month.':
        'Steady at '+p.customers+' '+units+'.';
      s.news.push(p.name+(p.profit<0?' lost $':' earned $')+Math.abs(p.profit)+'. '+sales);
      if(p.profit<0)s.news.push(p.name+' · '+p.tip);
    }
    if(s.grant)s.news.push('A $'+s.grant+' recovery grant keeps you afloat. Reopen a struggling site for a new audience.');
    for(const p of s.openings)s.news.push(p.name+' opens. '+p.reason);
    const goal=goals[s.goal];
    if(!s.won&&s[goal.key]>=goal.target){
      s.won=true;
      s.news.push('Goal reached! '+goal.name+'. You can keep playing.');
    }
    return s;
  }
  function invest(s,a){
    const site=lookup(a.id);
    if(!site||!valid(site.concepts,a.concept)||!valid(audiences,a.audience)||
      !Array.isArray(a.features)||a.features.length>site.features.length||
      new Set(a.features).size!==a.features.length||![...a.features].every(i=>valid(site.features,i))||
      (a.name!==undefined&&(typeof a.name!=='string'||a.name.length>50)))throw Error('Invalid project');
    const old=s.projects.find(p=>p.id===site.id), c=site.concepts[a.concept];
    if(old?.remaining)throw Error('Construction is already underway.');
    const features=[...a.features].sort();
    const same=old?.concept===a.concept;
    if(same&&old.audience===a.audience&&String(old.features)===String(features))
      throw Error('Change the concept, features or audience to reinvest.');
    const added=features.filter(i=>!old?.features.includes(i));
    const base=same?1500:old?c.cost*.55:c.cost;
    const cost=Math.round((base+sum(added,i=>site.features[i].cost))*(s.background===0 ? .9 : 1)*
      (s.role===3&&['park','street'].includes(a.id) ? .75 : 1));
    const months=Math.max(1,(same?1:c.months)+(added.length>=2?1:0)-(has(s,2)?1:0));
    const p={id:a.id,concept:a.concept,audience:a.audience,name:a.name?.trim()||c.name,features,
      cost,months,remaining:months,level:(old?.level||0)+1,invested:(old?.invested||0)+cost,
      earnings:old?.earnings||0,age:old?.age||0,opened:null,profit:0,revenue:0,expenses:0,
      customers:0,spillover:0,residents:0,visitors:0,reason:'Under construction.',tip:'Advance to opening day.'};
    return {...s,cash:s.cash-cost,projects:old?s.projects.map(q=>q===old?p:q):[...s.projects,p],openings:[],news:[],grant:0};
  }
  function quote(s,a){
    const empty={cost:0,months:0,profit:0,customers:0,spillover:0,hint:''};
    if(a?.type!=='build')return {...empty,error:'Choose a project.'};
    let next;
    try{next=invest(s,a);}catch(e){return {...empty,error:e.message};}
    const {months,cost}=next.projects.find(p=>p.id===a.id);
    for(let i=0;i<months;i++)next=advance(next);
    const {profit,customers,spillover,tip,revenue,expenses}=next.projects.find(p=>p.id===a.id);
    const demand=lookup(a.id).concepts[a.concept].fit;
    const fit=demand[a.audience]/Math.max(...demand);
    const outlook=fit<.6?'Niche audience':fit<.8?'Some local interest':'Strong audience fit';
    const traffic=spillover<0?'Nearby competition':spillover>0?'Nearby foot traffic':'No nearby referrals';
    return {cost,months,profit,customers,spillover,revenue,expenses,hint:outlook+' · '+traffic,tip,
      ...(cost>s.cash?{error:'Short by $'+(cost-s.cash)+'. Try fewer features or a cheaper concept.'}:{})};
  }
  function step(s,a){
    if(a?.type==='advance')return advance(s);
    if(a?.type==='build'){
      const next=invest(s,a);
      if(next.cash<0)throw Error('Insufficient funds');
      return next;
    }
    if(a?.type==='research'&&valid(research,a.index)&&!has(s,a.index)){
      const r=research[a.index];
      if(r.cost>s.points)throw Error('Insufficient research points');
      return {...s,points:s.points-r.cost,unlocked:[...s.unlocked,a.index],openings:[],grant:0,news:[r.name+'. '+r.desc]};
    }
    throw Error('Invalid decision');
  }
  function replay({role,background,goal,seed},actions){
    if(!valid(roles,role)||!valid(backgrounds,background)||!valid(goals,goal)||
      !Number.isSafeInteger(seed)||!Array.isArray(actions))throw Error('Invalid town');
    let s={role,background,goal,seed,cash:background===2?110000:90000,month:0,population:5200,
      visitors:0,income:0,points:role===2?3:0,unlocked:[],projects:[],openings:[],news:[],grant:0,won:false};
    for(const action of actions)s=step(s,action);
    return s;
  }
  return {roles,backgrounds,goals,sites,audiences,research,layout,layoutFor,nearby,replay,quote,step};
})();
