// MP-116..120. The v1 engine owns construction, research, neighborhood demand
// and historical careers. Only new operating months use the growth economy.
const GROWTH=(()=>{
  const V=TYCOON;
  const site=id=>V.sites.find(o=>o.id===id);
  const project=(s,id)=>s.projects.find(p=>p.id===id);
  const idea=p=>site(p.id).concepts[p.concept];
  const sum=(list,key)=>list.reduce((n,item)=>n+item[key],0);
  const valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
  const paths={
    cinema:[
      ['Side entrance','Annex seats',['Second screen','Screening room','Second stage']],
      ['Red carpet','Gala canopy',['Premiere lights','Director’s lounge','Backstage club']]],
    mill:[
      ['Service lift','Upper floor',['Workshop wing','Kitchen wing','Penthouse floor']],
      ['Skylights','Glass room',['Design gallery','Rooftop dining','Roof conservatory']]],
    shop:[
      ['Pickup window','Side counter',['Bread annex','Reading room','Rental depot']],
      ['Display case','Gilded sign',['Patisserie window','Rare editions','Custom fitting room']]],
    park:[
      ['Activity lawn','Recreation field',['Sports grounds','Festival grounds','Meadow walks']],
      ['Garden path','Tea shelter',['Party pavilion','Chamber pavilion','Orchid pavilion']]],
    street:[
      ['Pop-up stand','Vendor row',['Market arcade','Food arcade','Studio arcade']],
      ['Lanterns','Entry arch',['Harvest arches','Supper arches','Festival arches']]]
  };
  // Preserve the reaction to the change that actually reopened the site.
  const reactions={
    cinema:['We used to queue around the block. Today both doors were open.','My daughter made me take her photo out front three times.'],
    shop:['The line used to reach the corner. Today I still made the bus.','I took the long way home just to see the window again.'],
    mill:['I never thought we’d see lights on all the way up the mill again.','From inside, the old brick glows in that new light.'],
    park:['We finally found room for everyone from our block.','My dad wants to walk through the gardens every Sunday now.'],
    street:['The vendors brought their friends this time. I barely recognized our street.','My sister sent me a picture of Main Street. I couldn’t believe that was home.']
  };
  function track(p,path){
    if(!valid(path,2))throw Error('Choose a specialization.');
    return paths[p.id][path].map((label,i)=>{
      const cost=500*Math.round(idea(p).cost*[.31,.49,.72][i]/500);
      const desc=path?'Charge more per sale and add a little room.':'Bring in more people and expand capacity.';
      return {tier:i+2,name:Array.isArray(label)?label[p.concept]:label,cost,months:i+1,desc};
    });
  }

  // Each booking pays for one month of extra service at two specific sites.
  // Dates, distance and each site's own turnover determine the actual payoff.
  const festivals=[
    ['Matinee & a muffin','cinema','shop',1200,[1,2,12]],
    ['Dinner before the show','cinema','street',1800,[9,10,11]],
    ['Picnic parcels','shop','park',950,[4,5,6]],
    ['Greenway market','park','street',1550,[6,7,8]],
    ['Mill open house','mill','cinema',2400,[3,4,5]],
    ['Sidewalk sale','shop','street',1350,[8,9,10]]
  ];
  const distant=(s,[a,b])=>!V.nearby(a,s.seed).includes(b);
  function events(s){
    return festivals.map(([name,a,b,cost,peak],index)=>{
      const ids=[a,b],partners=ids.map(id=>project(s,id));
      if(index===1)name=['Market matinée',name,'Gallery night'][partners[1]?.concept]||'Show on Main Street';
      if(index===2)name=[name,'Read on the green','Trail day'][partners[0]?.concept]||'A day in the park';
      if(index===3)name=[name,'Greenway supper','Art on the green'][partners[1]?.concept]||name;
      const boost=peak.includes(s.month%12+1)?40:25;
      const names=partners.map((p,i)=>p?.name||site(ids[i]).name).join(' + ');
      const desc=names+' · Next month +'+boost+'% demand, +20% capacity and $1 extra per visit ($25 per lease).';
      let error;
      if(s.booked!==null)error=s.booked===index?'Booked for next month.':'Another event is booked.';
      else if(!index&&partners[1]?.concept!==0)error='Open a Bakery at the corner shop.';
      else if(partners.some(p=>!p||p.remaining))error='Open both sites first.';
      else if(distant(s,ids)&&(!s.unlocked.includes(1)||project(s,'street')?.remaining!==0))
        error='Connect the sites with Walking tours and an open Main Street.';
      else if(index>=3&&!partners.some(p=>p.tier>=2))error='Reach tier 2 at either site.';
      else if(s.cooldowns[index]>s.month)error='Available again in '+(s.cooldowns[index]-s.month)+' months.';
      else if(s.cash<cost)error='Short by $'+(cost-s.cash)+'.';
      return {name,desc,ids,cost,boost,error};
    });
  }
  const closed={demand:0,capacity:0,wages:0,overhead:0,jobs:0,housing:0,unitPrice:0};
  function normalize(p){
    const base={...p,...closed,tier:1,path:null,price:1,staff:1};
    if(p.remaining)return base;
    // New fields for a legacy site describe its current operating setup.
    // Preserve even an old turnout above the new capacity until next month.
    const c=idea(p),extras=p.features.map(i=>site(p.id).features[i]);
    const wages=Math.round(p.expenses*.48);
    return {...base,demand:p.customers,capacity:Math.max(p.customers,Math.round(Math.max(...c.fit)*(1.3+.07*extras.length))),
      jobs:Math.round(c.expenses/180+extras.length*2),housing:Math.max(p.residents,c.residents+sum(extras,'residents')),
      wages,overhead:p.expenses-wages,unitPrice:c.spend+sum(extras,'spend')};
  }
  function totals(projects){
    return {wages:sum(projects,'wages'),overhead:sum(projects,'overhead'),expenses:sum(projects,'expenses'),
      revenue:sum(projects,'revenue'),housing:5200+sum(projects,'housing'),jobs:sum(projects,'jobs'),demand:sum(projects,'demand')};
  }
  function replay(config,actions,legacyCount=0){
    if(!Array.isArray(actions)||!valid(legacyCount,actions.length+1))throw Error('Invalid career history.');
    // Never estimate or charge historical work a second time. Retain the exact
    // opening reports. The first new ledger starts at the migration balance.
    const old=V.replay(config,actions.slice(0,legacyCount)),projects=old.projects.map(normalize);
    const s={...old,projects,...totals(projects),change:0,history:[],pending:0,booked:null,cooldowns:festivals.map(()=>0)};
    return actions.slice(legacyCount).reduce(step,s);
  }
  function operate(s,p,prior,event){
    if(p.remaining)return p;
    const c=idea(p),extras=p.features.map(i=>site(p.id).features[i]);
    const levels=p.tier-1,premium=p.path===1;
    const scale=Math.max(...c.fit);
    const demandFactor=(p.audience===2?[1.17,1,.86]:[1.32,1,.7])[p.price];
    const boost=event?.ids.includes(p.id)?event.boost:0;
    const appeal=levels*((premium?.07:.22)+(p.id==='street'?.05:0));
    const demand=Math.round(p.customers*(1+appeal)*demandFactor*(1+boost/100));
    const room=1.30+.07*extras.length+levels*(premium?.1:.3);
    const capacity=Math.round(scale*room*[.68,1,1.35][p.staff]*(boost?1.2:1));
    const customers=Math.min(demand,capacity);
    const ticket=(c.spend+sum(extras,'spend'))*(1+(premium?.20*levels:0))+(p.id==='cinema'?levels:0);
    const unitPrice=Math.round(ticket*[.8,1,1.25][p.price])+(boost?(c.kind==='homes'?25:1):0);
    const revenue=customers*unitPrice;
    const baseWages=Math.round(p.expenses*.48);
    const wages=Math.round(baseWages*[.65,1,1.65][p.staff]*(p.id==='shop'?1-.05*levels:1));
    const overhead=p.expenses-baseWages+Math.round(p.expenses*levels*(premium?.12:.16));
    const expenses=wages+overhead,profit=revenue-expenses;
    const jobs=Math.round((c.expenses/180+extras.length*2+levels*4)*[.65,1,1.65][p.staff]);
    const busy=Math.min(1,customers/scale);
    const housing=c.residents+sum(extras,'residents')+(p.id==='mill'?45*levels:0)+
      (s.unlocked.includes(4)&&p.id!=='park'&&busy>=.7?90:0);
    const residents=Math.round(housing*busy*Math.min(1,p.age/12));
    const tourists=[.08,.12,.72][p.audience]*(s.unlocked.includes(3)?1.3:1)*(p.id==='park'?1+.05*levels:1);
    const visitors=c.kind==='homes'?0:Math.round(customers*Math.min(1,tourists));
    const reason=p.reason+' · '+demand+' requested after pricing and promotions'+(boost?' · '+event.name:'');
    const best=V.audiences[c.fit.indexOf(scale)].name;
    const tip=profit<0?'Try '+best.toLowerCase()+' at regular prices. Cut staffing when demand is low.':
      demand>capacity?'Full this month. Raise prices or expand capacity.':
      p.staff>0&&demand<capacity*.6?'Plenty of room. Try a smaller crew.':
      p.tier<4?'Tap Improve to serve more people or earn more per sale.':'Try a joint event to attract more customers.';
    const review=prior.remaining===1&&prior.tier>prior.lastTier?reactions[p.id][p.path]:
      profit<0&&p.profit>=0?'A good turnout, but can they afford to keep this up?':
      profit>=0&&p.profit<0?'It feels good to see this place doing well again.':p.review;
    return {...p,customers,capacity,demand,unitPrice,revenue,wages,overhead,expenses,profit,
      earnings:prior.earnings+profit,jobs,housing,residents,visitors,reason,tip,review};
  }
  function advance(s){
    // Only consume the v1 market results, never its treasury, grants or goals.
    const market=V.step(s,{type:'advance'}),month=market.month;
    const event=s.booked===null?null:events(s)[s.booked];
    const projects=market.projects.map((p,i)=>operate(s,p,s.projects[i],event));
    const totalsNow=totals(projects),{expenses,revenue,wages,overhead}=totalsNow;
    const sites=projects.filter(p=>!p.remaining),openings=sites.filter(p=>p.opened===month);
    const income=revenue-expenses,grant=Math.max(0,-s.cash-income),cash=s.cash+income+grant;
    const visitors=sum(sites,'visitors');
    const target=5200+sum(sites,'residents');
    const change=Math.min(45,Math.max(-15,target-s.population));
    const news=[];
    const featured=sites.find(p=>p.profit<0)||(sites.length?sites[month%sites.length]:null);
    if(featured)news.push(featured.name+(featured.profit<0?' lost $':' earned $')+Math.abs(featured.profit)+'. '+featured.tip);
    if(grant)news.push('A $'+grant+' recovery grant covered your deficit. Adjust staffing, prices or audience.');
    for(const p of openings)news.push(p.name+' opens. '+p.reason);
    const cooldowns=[...s.cooldowns];
    let eventResult=null;
    if(event){
      cooldowns[s.booked]=month+3;
      const partners=sites.filter(p=>event.ids.includes(p.id));
      const baseline=market.projects.filter(p=>event.ids.includes(p.id)).map(p=>operate(s,p,project(s,p.id),null));
      const extra=sum(partners,'profit')-sum(baseline,'profit')-event.cost;
      eventResult={name:event.name,index:s.booked,fee:event.cost,extra,unserved:sum(partners,'demand')-sum(partners,'customers')};
      news.push(event.name+' · '+sum(partners,'customers')+' sales. '+(extra<0?'Lost $':'Gained $')+
        Math.abs(extra)+' compared with a regular month, after event costs.');
    }
    const row={month,population:s.population+change,opening:s.cash+s.pending,investment:s.pending,revenue,wages,overhead,expenses,income,grant,closing:cash,
      eventResult,events:event?[event.name]:[],sites:sites.map(({id,name,customers,capacity,demand,revenue,wages,overhead,expenses,profit})=>
        ({id,name,customers,capacity,demand,revenue,wages,overhead,expenses,profit}))};
    const next={...s,...totalsNow,month,projects,openings,income,cash,grant,visitors,points:market.points,
      population:s.population+change,change,news,history:[...s.history,row],pending:0,booked:null,cooldowns};
    const goal=V.goals[s.goal];
    if(!s.won&&next[goal.key]>=goal.target){
      next.won=true;
      news.push('Goal reached! '+goal.name+'. You can keep playing.');
    }
    return next;
  }
  function improve(s,p,a){
    if(s.booked!==null){
      const {ids}=events(s)[s.booked];
      if(ids.includes(p.id)||(p.id==='street'&&distant(s,ids)))throw Error('Wait until the booked event ends.');
    }
    let {features,path,tier}=p;
    let price,duration;
    if(a.type==='add'){
      if(!valid(a.feature,site(p.id).features.length)||features.includes(a.feature))throw Error('Choose a missing feature.');
      features=[...features,a.feature];
      price=site(p.id).features[a.feature].cost;
      duration=1;
    }else{
      if(tier>=4)throw Error('Final tier reached.');
      if(path!==null&&a.path!==path)throw Error('Continue your current specialization.');
      path=a.path;
      const option=track(p,path)[tier-1];
      const needed=[1,3,6][tier-1];
      if(p.age<needed)throw Error('Operate for '+needed+' months first. You have '+p.age+'.');
      if(features.length<tier-1)throw Error('Install '+(tier-1)+' feature'+(tier===2?'':'s')+' first.');
      if(tier===3&&!s.projects.some(o=>o!==p&&!o.remaining))throw Error('Open another site first.');
      price=option.cost;
      duration=option.months;
      tier++;
    }
    const cost=Math.round(price*(s.background===0?.9:1)*(s.role===3&&['park','street'].includes(p.id)?.75:1));
    const months=Math.max(1,duration-(s.unlocked.includes(2)?1:0));
    return {...p,...closed,features,path,tier,lastTier:p.tier,level:p.level+1,cost,months,remaining:months,opened:null,invested:p.invested+cost,
      visitors:0,residents:0,customers:0,spillover:0,profit:0,revenue:0,expenses:0,reason:'Under construction.',tip:'Advance to opening day.'};
  }
  function purchase(s,a){
    const p=project(s,a?.id);
    if(a?.type==='build'){
      if(p)throw Error('Use Improve at your existing site.');
      // Validate the original build using its original schedule and discounts.
      const next=V.step({...s,cash:Number.MAX_SAFE_INTEGER},a);
      const built=normalize(project(next,a.id));
      return {...s,projects:[...s.projects,built],cash:s.cash-built.cost};
    }
    if(!p||p.remaining)throw Error('Open this site first.');
    if(a.type==='operate'){
      const {price,staff,audience=p.audience}=a;
      if(![price,staff,audience].every(i=>valid(i,3)))throw Error('Invalid operating choices.');
      return {...s,projects:s.projects.map(o=>o===p?{...p,price,staff,audience}:o)};
    }
    if(!['add','upgrade'].includes(a.type))throw Error('Invalid investment.');
    const next=improve(s,p,a);
    return {...s,projects:s.projects.map(o=>o===p?next:o),cash:s.cash-next.cost};
  }
  function decision(s,a){
    let next;
    if(a?.type==='event'&&valid(a.index,festivals.length)){
      const event=events(s)[a.index];
      if(event.error)throw Error(event.error);
      next={...s,booked:a.index,cash:s.cash-event.cost};
    }else next=purchase(s,a);
    return {...next,pending:s.pending+s.cash-next.cash,openings:[],grant:0,news:[]};
  }
  function step(s,a){
    if(a?.type==='advance')return advance(s);
    if(a?.type==='research')return V.step(s,a);
    const next=decision(s,a);
    if(next.cash<0)throw Error('Insufficient funds.');
    return next;
  }
  function quote(s,a){
    const empty={cost:0,months:0,profit:0,customers:0,spillover:0,hint:''};
    try{
      if(a?.type==='event'&&valid(a.index,festivals.length))return {...empty,...events(s)[a.index],months:1};
      let next=decision(s,a);
      const duration=project(next,a.id).remaining||1,cost=s.cash-next.cash;
      for(let i=0;i<duration;i++)next=advance(next);
      const p=project(next,a.id),fit=idea(p).fit;
      const rating=fit[p.audience]/Math.max(...fit);
      const audience=rating<.6?'Niche audience':rating<.8?'Some local interest':'Strong audience fit';
      const traffic=p.spillover<0?'Nearby competition':p.spillover>0?'Nearby foot traffic':'No nearby referrals';
      return {...p,cost,months:duration,hint:audience+' · '+traffic,
        ...(cost>s.cash?{error:'Short by $'+(cost-s.cash)+'.'}:{})};
    }catch(e){return {...empty,error:e.message};}
  }
  return {...V,replay,step,quote,track,events};
})();
