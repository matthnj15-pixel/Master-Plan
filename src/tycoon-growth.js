// MP-116..120, MP-132, MP-134. The v1 engine owns historical careers and
// the conventional project market. The growth economy settles new months.
const GROWTH=(()=>{
  const V=TYCOON;
  const site=id=>V.sites.find(o=>o.id===id);
  const project=(s,id)=>s.projects.find(p=>p.id===id);
  const idea=p=>site(p.id).concepts[p.concept];
  const sum=(list,key)=>list.reduce((n,item)=>n+item[key],0);
  const valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
  const blockSites={
    mill:{width:31.7,depth:32,homes:44,shops:960,roads:150,walk:.85},
    street:{width:31.7,depth:16,homes:26,shops:1130,roads:125,walk:1.2},
    shop:{width:15.8,depth:16,homes:14,shops:680,roads:82,walk:1}
  };
  const blockControls={form:[0,2,1],coverage:[35,80,5],floors:[1,8,1],unit:[0,2,1],
    retail:[0,100,10],parking:[0,2,1],amenity:[0,2,1],structure:[0,2,1]};
  const sameDesign='Change the design before rebuilding.';
  function validateBlock(block){
    return !!block&&typeof block==='object'&&!Array.isArray(block)&&
      Object.keys(block).length===Object.keys(blockControls).length&&
      Object.entries(blockControls).every(([key,[min,max,step]])=>
        Object.hasOwn(block,key)&&Number.isInteger(block[key])&&block[key]>=min&&
        block[key]<=max&&(block[key]-min)%step===0);
  }
  const isSameBlock=(a,b)=>Object.keys(blockControls).every(key=>a[key]===b[key]);
  const noSpace='No homes or shops fit. Increase coverage or add a floor.';
  const blockName='Mixed-use block';
  const homeSizes=[39,63,88];
  const householdSizes=[1.3,2.2,3.4];
  const blockSeasons=[
    [1,1,1,1,1.04,1.12,1.14,1.14,1.02,1,1,1],
    [1.05,1.05,1.05,1.05,.98,.7,.68,.76,1.15,1.15,1.1,.92],
    [.72,.72,.88,.98,1.1,1.26,1.32,1.32,1.13,1.02,.88,.94]
  ];

  function blockPlan(id,b){
    const lot=blockSites[id],area=lot.width*lot.depth;
    const footprint=area*b.coverage/100,gross=footprint*b.floors;
    const retailArea=footprint*b.retail/100;
    const efficiency=[.84,.79,.73][b.form]-Math.max(0,b.floors-4)*[.028,.015,.006][b.structure];
    const units=Math.floor((gross-retailArea)*efficiency/homeSizes[b.unit]);
    const shops=retailArea<30?0:Math.max(1,Math.floor(retailArea/95));
    const openArea=area-footprint;
    const amenityArea=Math.min(openArea,[area*.14,area*.09,0][b.amenity]);
    const amenityFit=b.amenity===2?1:Math.min(1,amenityArea/(area*.18));
    const spaces=b.parking===2?Math.floor(footprint/27):
      b.parking===1?Math.floor((openArea-amenityArea)/27):Math.floor(openArea/120);
    return {lot,gross,footprint,retailArea,units,shops,spaces,amenityFit};
  }

  function blockCapital(id,b){
    const {gross,footprint,retailArea,spaces,lot}=blockPlan(id,b);
    // The price is the player's equity contribution in game currency.
    const tall=Math.max(0,b.floors-4);
    return Math.round(6500+lot.width*lot.depth*4+gross*([13,16,21][b.structure]+
      [4,2,0][b.structure]*tall+[0,2,4][b.form])+retailArea*12+
      (b.parking===2?5000+footprint*13:b.parking===1?spaces*260:0)+[1200,1800,3000][b.amenity]);
  }

  function investBlock(s,p,a){
    if(typeof a.id!=='string'||!Object.hasOwn(blockSites,a.id))throw Error('Choose the mill, Main Street, or the corner shop.');
    if(typeof a.name!=='string'||a.name.length>50||!validateBlock(a.block)||
      Object.keys(a).some(key=>!['type','id','name','block'].includes(key)))throw Error('Invalid block design.');
    if(p?.remaining)throw Error('Construction is already underway.');
    if(p&&!p.block)throw Error('This site already has an investment.');
    const block={...a.block},full=blockCapital(a.id,block);
    if(p&&isSameBlock(p.block,block))throw Error(sameDesign);
    if(s.booked!==null&&p){
      const {ids}=events(s)[s.booked];
      if(ids.includes(p.id)||(p.id==='street'&&distant(s,ids)))throw Error('Wait until the booked event ends.');
    }
    const major=p&&['form','coverage','floors','structure','parking'].some(key=>p.block[key]!==block[key]);
    const fitOut=950+full*.07+Math.abs((p?.block.retail??0)-block.retail)*36+(p?.block.unit===block.unit?0:1200);
    const remodel=full*.28+Math.max(0,full-(p?blockCapital(p.id,p.block):0))*.72;
    const cost=Math.round((p?(major?remodel:fitOut):full)*(s.background===0?.9:1)*
      (s.role===3&&a.id==='street'?.75:1));
    const buildTime=1+Math.floor((block.floors+1)/3)+(block.parking===2?1:0)+
      (block.structure===0&&block.floors>4?1:0);
    const duration=p?(major?Math.max(2,buildTime-1):1):buildTime;
    const months=Math.max(1,duration-(s.unlocked.includes(2)?1:0));
    return {...p,...closed,id:a.id,name:a.name.trim()||p?.name||blockName,block,study:undefined,
      concept:a.id==='mill'?2:0,features:[],audience:p?.audience??0,price:p?.price??1,staff:p?.staff??1,
      tier:1,path:null,cost,months,remaining:months,level:(p?.level??0)+1,invested:(p?.invested??0)+cost,
      earnings:p?.earnings??0,age:p?.age??0,opened:null,profit:0,revenue:0,expenses:0,customers:0,spillover:0,
      residents:0,visitors:0,reason:'Under construction.',tip:'Advance to opening day.'};
  }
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
    if(p.block)return [];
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
      const includesBlock=partners.some(p=>p?.block);
      const desc=names+' · Next month +'+boost+'% '+(includesBlock?'retail demand and a smaller lift for leases':'demand')+
        ', +20% '+(includesBlock?'visitor ':'')+'capacity and $1 extra per visit ($25 per lease).';
      let error;
      if(s.booked!==null)error=s.booked===index?'Booked for next month.':'Another event is booked.';
      else if(!index&&(partners[1]?.concept!==0||partners[1]?.block))error='Open a Bakery at the corner shop.';
      else if(partners.some(p=>!p||p.remaining))error='Open both sites first.';
      else if(distant(s,ids)&&(!s.unlocked.includes(1)||project(s,'street')?.remaining!==0))
        error='Connect the sites with Walking tours and an open Main Street.';
      else if(index>=3&&!partners.some(p=>p.tier>=2||p.block&&p.study.shops>0))
        error=includesBlock?'Reach tier 2 or open retail at either site.':'Reach tier 2 at either site.';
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
  function blockNeighbors(s,id,market,plans){
    const ids=V.nearby(id,s.seed);
    const conventional=market.filter(p=>!p.remaining&&ids.includes(p.id));
    const blocks=plans.filter(o=>ids.includes(o.p.id));
    return {conventional,blocks};
  }
  function blockReferrals(s,p,plans){
    const kind=idea(p).kind,rate=s.unlocked.includes(1)?2:1;
    const ids=V.nearby(p.id,s.seed);
    return plans.filter(o=>ids.includes(o.p.id)).reduce((total,{p:neighbor,plan})=>{
      const overlap=p.audience===neighbor.audience?1:.55;
      const homes=Math.min(.19,plan.units*.004)*rate;
      const shopTrade=Math.min(.15,plan.shops*.06);
      const retail=['food','retail'].includes(kind)?-shopTrade:shopTrade*rate;
      return total+Math.round(p.customers*(homes+retail)*overlap);
    },0);
  }
  function operateBlock(s,p,plan,neighbors,event){
    const {lot,gross,retailArea,units,shops,spaces,amenityFit}=plan;
    const {form,unit,parking,amenity,structure}=p.block;
    const {audience,price,staff}=p;
    const month=s.month+1;
    const boost=event?.ids.includes(p.id)?event.boost:0;
    const walks=s.unlocked.includes(1)?2:1;
    const localHomes=neighbors.conventional.reduce((n,q)=>n+q.residents,0);
    const competingHomes=neighbors.blocks.reduce((n,o)=>n+o.plan.units,0);
    const homeFit=[[.8,.86,.36],[1,.9,.41],[1.15,.68,.34]][unit][audience];
    const garden=amenity===0?amenityFit*[.2,.1,.04][audience]:0;
    const outreach=s.unlocked.includes(4)?1.13:1;
    const parkingNeed=Math.ceil(units*[.55,.8,1.1][unit]+shops*2);
    const access=[lot.walk,.95,1.05][parking]-.28*Math.max(0,parkingNeed-spaces)/Math.max(1,parkingNeed);
    const localLeases=units?Math.round(Math.min(6,localHomes/26)*walks-competingHomes*.15):0;
    const renterBase=lot.homes*homeFit*(1+garden+(form===2?.06:0))*access*outreach;
    const season=blockSeasons[audience][s.month%12];
    const founder=s.role===1?(p.remaining?1.3:1.08):s.role===3&&audience===0?1.1:1;
    const guide=s.background===1&&audience===2?1.2:1;
    const research=audience===2?(s.unlocked.includes(3)?1.15:1):(s.unlocked.includes(5)?1.2:1);
    const rent=units?Math.round([410,555,730][unit]*[.84,1,1.22][price])+(boost?25:0):0;
    const homeDemand=units?Math.max(0,Math.round((renterBase+localLeases)*[1.25,1,.74][price]*
      (1+boost/300)*founder*research)):0;
    const leaseCapacity=Math.ceil(units*[.84,1,1][staff]);
    const occupied=Math.min(leaseCapacity,homeDemand);
    const plaza=amenity===1?amenityFit*.48:0;
    const retailFit=[1,.96,.91][form]*(1+plaza);
    const directRetail=Math.round(lot.shops*season*retailFit*access*founder*guide*research*
      Math.min(1,retailArea/265)*[1.26,1,.74][price]);
    const conventionalLinks=neighbors.conventional.reduce((n,q)=>{
      const kind=idea(q).kind;
      const retailRival=['food','retail'].includes(kind);
      const overlap=q.audience===audience?1:.55;
      return n+q.customers*(retailRival?-.11:.11*walks)*overlap;
    },0);
    const blockLinks=neighbors.blocks.reduce((n,{plan:other})=>n+other.units*1.3*walks-other.shops*24,0);
    const retailReferrals=shops?Math.round(conventionalLinks+blockLinks):0;
    const roadDemand=neighbors.conventional.reduce((n,q)=>n+q.customers/95,0)+
      neighbors.blocks.reduce((n,{plan:other})=>n+other.units*.9+other.shops*3,0);
    const carShare=[.38,.71,.78][parking]/lot.walk;
    const tripsExpected=(units*2.4+shops*32)*carShare+shops*3;
    const congestion=Math.max(0,(tripsExpected+roadDemand)/lot.roads-1);
    const retailDemand=shops?Math.max(0,Math.round((directRetail+retailReferrals+occupied*3)*
      (1+boost/100)/Math.min(1.5,1+congestion*.4))):0;
    const retailCapacity=shops?Math.round(retailArea*5.6*[.57,1,1.4][staff]*(boost?1.2:1)):0;
    const visits=Math.min(retailCapacity,retailDemand);
    const ticket=Math.round(9*[.82,1,1.25][price])+(boost?1:0);
    const retailRevenue=visits*ticket;
    const trips=Math.round((occupied*2.4+visits/24)*carShare+shops*3);
    const traffic=Math.round((trips+roadDemand)/lot.roads*100);
    const jobRate=[.65,1,1.65][staff];
    const wages=Math.round((350+units*33+shops*235)*jobRate*(s.role===0?.9:1)*(s.unlocked.includes(0)?.9:1));
    const services=gross*([.76,.66,.72][structure]-(amenity===2?.25:0));
    const overhead=Math.round((500+services+units*23+shops*82+spaces*[1,5,14][parking]+
      [160,125,45][amenity]+traffic*2)*(s.role===0?.9:1)*(s.unlocked.includes(0)?.9:1));
    const guests=Math.round(visits*[.08,.12,.72][audience]*(s.unlocked.includes(3)?1.3:1));
    const residents=Math.round(occupied*householdSizes[unit]);
    const revenue=occupied*rent+retailRevenue,expenses=wages+overhead,profit=revenue-expenses;
    const constraint=traffic>=85?'Roads are near capacity. Try a walk-first layout or a smaller block.':
      retailDemand>retailCapacity?'Shops are at capacity. Increase staffing or retail space.':
      homeDemand<units*.8?'Demand leaves homes empty. Try lower prices or a different unit mix.':
      spaces<parkingNeed*.55?'Parking is tight. Add spaces or reduce the size of the block.':
      p.block.retail>0&&!shops?'The retail area is too small for a shop. Increase ground-floor retail.':
      !units&&!shops?'There is too little usable floor area. Increase coverage or add a floor.':
      profit<0?'Revenue is below service and staffing costs. Reduce expenses or change the mix.':
      'The design fits current demand. Compare a larger block or a different retail mix.';
    const study={units,occupied,shops,spaces,trips,traffic,area:Math.round(gross),residents,constraint,rent,retailRevenue,parkingNeed};
    const spillover=localLeases+retailReferrals;
    const reason=occupied+' of '+units+' homes leased · '+visits+' shop visits'+
      (spillover?' · Nearby projects '+(spillover>0?'+':'')+spillover:'')+(boost?' · '+event.name:'');
    const review=traffic>=85?'Getting through this block takes longer now.':
      units&&occupied<units*.6?'There are still a lot of dark windows upstairs.':
      shops&&visits?'I can pick up what I need on the way home.':'It feels good to see lights on here again.';
    return {...p,study,age:p.age+1,remaining:0,opened:p.remaining?month:p.opened,customers:occupied+visits,
      capacity:leaseCapacity+retailCapacity,demand:homeDemand+retailDemand,unitPrice:units?rent:ticket,
      spillover,revenue,wages,overhead,expenses,profit,earnings:p.earnings+profit,
      jobs:Math.round((2+units*.09+shops*2)*jobRate),housing:Math.round(units*householdSizes[unit]),
      residents,visitors:guests,reason,tip:constraint,review};
  }
  function operate(s,p,prior,event,blocks){
    if(p.remaining)return p;
    const c=idea(p),extras=p.features.map(i=>site(p.id).features[i]);
    const levels=p.tier-1,premium=p.path===1;
    const scale=Math.max(...c.fit);
    const demandFactor=(p.audience===2?[1.17,1,.86]:[1.32,1,.7])[p.price];
    const boost=event?.ids.includes(p.id)?event.boost:0;
    const appeal=levels*((premium?.07:.22)+(p.id==='street'?.05:0));
    const referrals=blocks.length?blockReferrals(s,p,blocks):0;
    const demand=Math.max(0,Math.round((p.customers+referrals)*(1+appeal)*demandFactor*(1+boost/100)));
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
    const reason=p.reason+(referrals?' · Mixed-use neighbors '+(referrals>0?'+':'')+referrals:'')+
      ' · '+demand+' requested after pricing and promotions'+(boost?' · '+event.name:'');
    const best=V.audiences[c.fit.indexOf(scale)].name;
    const tip=profit<0?'Try '+best.toLowerCase()+' at regular prices. Cut staffing when demand is low.':
      demand>capacity?'Full this month. Raise prices or expand capacity.':
      p.staff>0&&demand<capacity*.6?'Plenty of room. Try a smaller crew.':
      p.tier<4?'Tap Improve to serve more people or earn more per sale.':'Try a joint event to attract more customers.';
    const review=prior.remaining===1&&prior.tier>prior.lastTier?reactions[p.id][p.path]:
      profit<0&&p.profit>=0?'A good turnout, but can they afford to keep this up?':
      profit>=0&&p.profit<0?'It feels good to see this place doing well again.':p.review;
    return {...p,customers,capacity,demand,unitPrice,revenue,wages,overhead,expenses,profit,spillover:p.spillover+referrals,
      earnings:prior.earnings+profit,jobs,housing,residents,visitors,reason,tip,review};
  }
  function advance(s){
    // Only consume the v1 market results, never its treasury, grants or goals.
    const ordinary=s.projects.filter(p=>!p.block);
    const market=V.step({...s,projects:ordinary},{type:'advance'}),month=market.month;
    const blocks=s.projects.filter(p=>p.block&&p.remaining<=1).map(p=>({p,plan:blockPlan(p.id,p.block)}));
    const event=s.booked===null?null:events(s)[s.booked];
    const settle=(p,promotion)=>{
      if(!p.block)return operate(s,project(market,p.id),p,promotion,blocks);
      if(p.remaining>1)return {...p,remaining:p.remaining-1};
      const {plan}=blocks.find(o=>o.p===p);
      return operateBlock(s,p,plan,blockNeighbors(s,p.id,market.projects,blocks),promotion);
    };
    const projects=s.projects.map(p=>settle(p,event));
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
      const baseline=s.projects.filter(p=>event.ids.includes(p.id)).map(p=>settle(p,null));
      const extra=sum(partners,'profit')-sum(baseline,'profit')-event.cost;
      eventResult={name:event.name,index:s.booked,fee:event.cost,extra,unserved:sum(partners,'demand')-sum(partners,'customers')};
      news.push(event.name+' · '+sum(partners,'customers')+' sales. '+(extra<0?'Lost $':'Gained $')+
        Math.abs(extra)+' compared with a regular month, after event costs.');
    }
    const row={month,population:s.population+change,opening:s.cash+s.pending,investment:s.pending,revenue,wages,overhead,expenses,income,grant,closing:cash,
      eventResult,events:event?[event.name]:[],sites:sites.map(({id,name,customers,capacity,demand,revenue,wages,overhead,expenses,profit,block,study})=>
        ({id,name,customers,capacity,demand,revenue,wages,overhead,expenses,profit,...(block?{block,study}:{})}))};
    const points=market.points+(blocks.length&&!market.projects.some(p=>!p.remaining)?(s.role===2?2:1):0);
    const next={...s,...totalsNow,month,projects,openings,income,cash,grant,visitors,points,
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
    if(a?.type==='block'){
      const next=investBlock(s,p,a);
      return {...s,projects:p?s.projects.map(o=>o===p?next:o):[...s.projects,next],cash:s.cash-next.cost};
    }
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
    if(p.block)throw Error('Change the block design to retrofit this site.');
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
    if(a.type==='block'){
      const plan=blockPlan(a.id,a.block);
      if(!plan.units&&!plan.shops)throw Error(noSpace);
    }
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
      const p=project(next,a.id);
      if(p.block)return {...p,cost,months:duration,hint:p.study.constraint,
        ...(a.type==='block'&&!p.study.units&&!p.study.shops?{error:noSpace}:cost>s.cash?{error:'Short by $'+(cost-s.cash)+'.'}:{})};
      const fit=idea(p).fit;
      const rating=fit[p.audience]/Math.max(...fit);
      const audience=rating<.6?'Niche audience':rating<.8?'Some local interest':'Strong audience fit';
      const traffic=p.spillover<0?'Nearby competition':p.spillover>0?'Nearby foot traffic':'No nearby referrals';
      return {...p,cost,months:duration,hint:audience+' · '+traffic,
        ...(cost>s.cash?{error:'Short by $'+(cost-s.cash)+'.'}:{})};
    }catch(e){
      if(e.message===sameDesign)return {...project(s,a.id),cost:0,months:0,hint:project(s,a.id).study.constraint,error:sameDesign};
      return {...empty,error:e.message};
    }
  }
  return {...V,replay,step,quote,track,events,validateBlock};
})();
