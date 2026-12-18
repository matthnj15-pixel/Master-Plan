// The v1 save is an ordered list of decisions. Replaying it reconstructs
// the treasury, town, newspaper and votes from the same rules offline.
const SEASONS=(()=>{
  const sites={oldmill:'Old Mill',route22:'Route 22',campus_s:'College Hill',storefront:'Main Street',ridge:'The Ridge',bridge:'Mill Bridge',school_lot:'School Green',creekside:'Creekside',east_end:'East End',pine_south:'Pine Street'};
  const date=t=>['Spring','Summer','Fall','Winter'][t%4]+' '+(2027+Math.floor(t/4));
  const clamp=n=>Math.max(0,Math.min(100,n));
  const variants=[
    ['Local hiring','Give the first interviews to Millbrooke residents.',25,6,0,0,2],
    ['Keep rents down','Buy a permanent affordability covenant.',30,0,0,0,4],
    ['Public access','Secure a public footpath and a row of shade trees.',20,0,0,3,1]
  ];
  function deal(o){
    if(o.role==='none'||o.role==='bridge')return null;
    return variants[o.homes>0?1:o.jobs>=15?0:2];
  }
  // A promise must be made before the first decision of that year.
  // Players can also decline both invitations and run on their record.
  const invitations=[
    [
      ['school_lot','Ruth','Three families are living at the motel. Can I tell them there’ll be somewhere to go?','homes',28,'Two sisters pick the paint for their first shared bedroom.','Ruth adds another week to the motel voucher.'],
      ['storefront','Tina','I’ve got an empty lunch counter and a stack of applications. Bring me a noon rush.','jobs',42,'Tina brings back the blue plate special.','Tina starts closing at eleven.']
    ],[
      ['ridge','Hal','Every time a field goes under, the water runs a little faster toward town. Will you protect some ground?','charm',7,'Hal takes the long way home past the new green.','Hal puts another stack of sandbags by the door.'],
      ['bridge','Ray','My mechanic says the spare bus won’t see another January. Can we set aside enough to cover a replacement?','cash',260,'Ray finds room in the budget for a backup bus.','Ray gets a tow on the first cold morning.']
    ],[
      ['campus_s','Kit','My roommate and I are graduating. Can we start our lives here without doubling up again?','homes',32,'Kit moves into a place with room for a cello.','Kit starts browsing listings in Harrisburg.'],
      ['oldmill','Jo','The kids in my night class need somewhere to start. Give them a reason to stay.','jobs',36,'Jo passes around a sheet of openings after class.','The class pools gas money for interviews out of town.']
    ],[
      ['storefront','Tina','They’re picking a town for the winter lantern parade. Help me give them a reason to pick ours.','charm',8,'Lanterns fill the storefronts from the bakery to the bridge.','The parade committee chooses a town upriver.'],
      ['school_lot','Ruth','I need a rainy-day fund before the boiler gives out. Can we leave the next mayor a cushion?','cash',300,'Ruth takes the space heaters back to storage.','Ruth writes a cold-weather plan on the back of the lunch menu.']
    ]
  ];
  function promiseText(p){
    return p[3]==='cash'?'Hold $'+p[4]+'K in reserve by winter':'Add '+p[4]+' '+p[3]+' this year';
  }
  function promiseProgress(s,p){
    const key=p[3];
    return key==='cash'?s.cash:s[key]-s.opening[key];
  }
  function step(s,action){
    if(!Array.isArray(action)||action.length!==2||![0,1,2].includes(action[0])||![0,1].includes(action[1])||s.log.length>=16)throw Error('Invalid choice');
    const t=s.log.length,card=seasonCard(t,s.picks),[pick,extra]=action,o=card.options[pick];
    const term=extra?deal(o):null;
    if(extra&&(!term||s.used))throw Error('No negotiations remain');
    const cost=o.cost+(term?.[2]||0);
    if(cost>s.cash)throw Error('Insufficient funds');
    const jobs=s.jobs+o.jobs+(term?.[3]||0),homes=s.homes+o.homes;
    const charm=clamp(s.charm+o.charm+(term?.[5]||0));
    const revenue=35+Math.floor(jobs/10);
    const cash=s.cash-cost+revenue;
    const news=[];
    let change=o.trust+(term?.[6]||0);
    if(t%4===3){
      if(jobs>homes*2+35){change-=4;news.push('More workers are bidding for the same rentals. Trust −4.');}
      if(charm>=60){change+=2;news.push('Holiday shoppers came back to Main Street. Trust +2.');}
      if(cash<90){change-=3;news.push('Low reserves forced the plow crews to cut shifts. Trust −3.');}
    }
    if(t%4===3&&s.promise){
      const kept=promiseProgress({...s,cash,jobs,homes,charm},s.promise)>=s.promise[4];
      change+=kept?4:-5;
      news.push(kept?s.promise[5]+' Promise kept. Trust +4.':s.promise[6]+' Promise broken. Trust −5.');
    }
    const trust=clamp(s.trust+change);
    const entry={promise:s.promise,card,o,term,cost,revenue,news,pick,trust:trust-s.trust,charm:charm-s.charm,jobs:jobs-s.jobs,homes:o.homes};
    return {opening:t%4===3?{jobs,homes,charm}:s.opening,promise:t%4===3?null:s.promise,cash,jobs,homes,trust,charm,used:t%4!==3&&(s.used||!!term),log:[...s.log,entry],picks:[...s.picks,pick]};
  }
  function replay(actions,promises=[]){
    if(!Array.isArray(actions)||actions.length>16)throw Error('Unknown season');
    if(!Array.isArray(promises)||promises.length>Math.min(4,1+Math.floor(actions.length/4))||
      promises.some(v=>![null,0,1].includes(v)))throw Error('Invalid promise');
    let s={cash:450,jobs:0,homes:0,charm:50,trust:50,used:false,log:[],picks:[],opening:{jobs:0,homes:0,charm:50}};
    for(let i=0;i<=actions.length;i++){
      if(i%4===0&&promises[i/4]!=null)s.promise=invitations[i/4][promises[i/4]];
      if(i<actions.length)s=step(s,actions[i]);
    }
    return s;
  }
  function election(s){
    const parts=[['Challenger’s lead',-6],['Public trust',Math.round((s.trust-50)*.7)],['Local jobs',Math.min(8,Math.floor(s.jobs/23))-7],['New homes',Math.min(8,Math.floor(s.homes/14))-7],['Town character',Math.round((s.charm-60)/3)],['Reserves',s.cash<90?-6:s.cash>=300?1:-2]];
    return {parts,share:Math.min(94,Math.max(6,50+parts.reduce((n,p)=>n+p[1],0)))};
  }
  function identity(s){
    if(!s.log.length)return 'A mill town at a crossroads';
    const scores=[['A working valley',s.jobs/140],['A town of newcomers',s.homes/85],['A weekend destination',(s.charm-50)/17]];
    scores.sort((a,b)=>b[1]-a[1]);
    return scores[0][1]-scores[1][1]<.15?'A mixed economy':scores[0][0];
  }
  function town(s){
    const c=ENGINE.newGame(2027);
    c.year=Math.floor(Math.min(s.log.length,15)/4)+1;
    c.proposals=[];
    const lots=new Map();
    s.log.forEach(({card,o,term},i)=>{
      if(o.role!=='none')lots.set(card.site,{o,term,i});
    });
    for(const [site,{o,term,i}] of lots){
      const plots=ENGINE.SITES[site],kind=site==='bridge'?'bridge':'initiative';
      const plan={seasonPick:s.picks[i],seasonBell:s.picks[14],crossing:s.picks[8],stories:o.role==='homes'?4:o.role==='mixed'?3:2,trees:4,paths:true,playground:true,fountain:true,amphitheater:true,memorial:true,sidewalk:!!term,landscaping:!!term};
      const id='season'+i;
      c.built.push({id,title:o.name,kind,site,plots,plan,done:1+Math.floor(i/4)});
      plots.forEach(([x,y],n)=>{
        const cell=c.grid[y*c.scenario.map.width+x];
        if(kind==='bridge')return;
        let role=o.role==='shop'?'boutique':o.role;
        if(o.role==='homes'&&['east_end','pine_south','school_lot'].includes(site)&&s.picks[i]!==2)role='subdivision';
        if(site==='campus_s'&&s.picks[i]===2&&n%2===0)role='boutique';
        if(site==='oldmill'){
          if(role==='workshop'&&n===3)role='parking';
          if(role==='homes'&&n===2)role='plaza';
          if(role==='park'&&n===0)role='mixed';
        }else if(plots.length>3&&n%4===3&&['homes','mixed','civic','workshop'].includes(role))role=term?'green':'plaza';
        if(plots.length>6&&n%3===2)role='green';
        cell.b={type:kind,role,projectId:id,plan};
      });
    }
    return c;
  }
  return {sites,invitations,promiseText,promiseProgress,date,step,replay,deal,election,identity,town};
})();
