// Read-only views. Forecasts run the same operating month as Next month.
function tycoonPanels({G,icon,esc,fmt,money,date,months,button,primary,title,text,list,stats,progress,item,find}){
  const town=button('town','Town');
  const back=p=>button('visit:'+p.id,'Back');
  const paths=['Capacity','Premium'];
  const prices=['Value','Regular','High'],teams=['Lean','Standard','Full'];
  const delta=n=>(n>0?'+':'')+fmt(n);
  const change=n=>(n>0?'+':'')+money(n);
  const concept=p=>find(p.id).concepts[p.concept];
  const volume=p=>p.block?'Served':concept(p).kind==='homes'?'Leases':'Visits';
  const available=s=>G.events(s).filter(e=>!e.error).length;
  const heading=s=>'<div class="ttSection">'+esc(s)+'</div>';
  const lines=rows=>'<div class="ttLedger">'+rows.map(([label,value])=>
    '<div><span>'+esc(label)+'</span><b>'+esc(value)+'</b></div>').join('')+'</div>';
  const forecast=(s,a)=>G.step(a?G.step(s,a):s,{type:'advance'});
  function map(s,goal,bar,fallback){
    const count=available(s),next=s.projects.filter(p=>p.remaining).sort((a,b)=>a.remaining-b.remaining)[0];
    const last=s.history.at(-1)?.eventResult;
    const bottleneck=s.projects.find(p=>p.demand-p.capacity>Math.max(1,p.capacity*.05));
    const note=s.booked!==null?G.events(s)[s.booked].name+' next month':
      next?next.name+' opens in '+months(next.remaining):
      last?last.name+' · '+change(last.extra)+' after fees. See Town news.':
      bottleneck?bottleneck.name+' hit capacity. '+fmt(bottleneck.demand-bottleneck.capacity)+' turned away.':
      count?count+' joint event'+(count===1?'':'s')+' ready to book':
      s.projects.length?s.news[0]||'Tap an open site to manage it or improve it.':
      fallback?'Open Sites to make your first investment.':'Tap a pin to start your first project.';
    return '<div class="ttOverview">'+
      button('population',icon('group')+'<div>Population<b>'+fmt(s.population)+' <small>'+delta(s.change)+'</small></b></div>')+
      button('finance',icon('chart')+'<div>Monthly net<b class="'+(s.income<0?'ttLoss':'')+'">'+money(s.income)+'</b></div>')+
      '</div><div class="ttAmbition">'+esc(goal)+'</div>'+bar+text(note,'ttDispatch')+
      '<div class="ttRow ttNav">'+button('sites',icon('compass')+'Sites')+
      button('events',icon('event')+'Events'+(count?' · '+count:''))+
      button('research',icon('research')+'R&D · '+s.points)+button('portfolio',icon('portfolio')+'Portfolio')+'</div>';
  }
  function venue(s,p,traffic){
    const crew=traffic?.sites?.[p.id],extras=p.features.map(i=>find(p.id).features[i].name);
    const unmet=p.demand-p.customers;
    const q=G.quote(s,{type:'operate',id:p.id,price:p.price,staff:p.staff,audience:p.audience});
    return title('Level '+p.tier+' / 4 · '+(paths[p.path]||concept(p).name),p.name)+
      text([G.audiences[p.audience].name,prices[p.price]+' price',teams[p.staff]+' crew'].join(' · '))+
      stats([[volume(p),fmt(p.customers)],['Capacity',fmt(p.capacity)],['Last net',money(p.profit)]])+
      text((unmet>0?fmt(unmet)+' turned away. ':'')+p.tip,'ttTip')+
      text(date(s.month+1)+' forecast · '+fmt(q.customers)+' served · '+money(q.profit)+' net')+
      text(extras.length?'Installed · '+extras.join(', '):'No features installed yet.','ttMuted')+
      text(money(p.invested)+' invested · '+money(p.earnings)+' lifetime net'+(crew?' · '+crew.walkers+' walkers and '+crew.cars+' cars on the map':''),'ttMuted')+
      text(p.reason,'ttMuted');
  }
  function operate({state:s,p,selection:a}){
    const q=G.quote(s,a),base=G.quote(s,{...a,price:p.price,staff:p.staff,audience:p.audience});
    const same=['price','staff','audience'].every(k=>a[k]===p[k]);
    const group=(key,label,opts,values)=>heading(label)+'<div class="ttRow ttChoices">'+opts.map((o,i)=>
      button(key+':'+i,esc(o)+(values?'<span>'+esc(values[i])+'</span>':''),'','aria-pressed="'+(a[key]===i)+'"')).join('')+'</div>';
    const lost=q.demand-q.customers;
    const body=title('Manage  /  '+date(s.month+1),p.name)+
      group('audience','Audience',G.audiences.map(x=>x.name))+
      group('price',p.block&&p.study.units?'Monthly rent':volume(p)==='Leases'?'Monthly rent':'Spend per visit',prices,prices.map((_,price)=>money(G.quote(s,{...a,price}).unitPrice)))+
      group('staff','Monthly payroll',teams,teams.map((_,staff)=>money(G.quote(s,{...a,staff}).wages)))+
      (p.block?stats([['Leased',q.study.occupied+' / '+q.study.units],['Retail',money(q.study.retailRevenue)],['Trips',q.study.trips]]):
        stats([['Demand',fmt(q.demand)],['Capacity',fmt(q.capacity)],[volume(p),fmt(q.customers)]]))+
      progress(q.customers/Math.max(1,q.capacity))+
      text((lost?fmt(lost)+' turned away. ':fmt(q.capacity-q.customers)+' spaces unused. ')+q.hint,'ttMuted')+
      text(money(q.revenue)+' sales less '+money(q.wages)+' wages and '+money(q.overhead)+' overhead.','ttMuted');
    return {body,fixed:'<div class="ttQuote"><span>'+change(q.profit-base.profit)+' vs current</span><strong>'+money(q.profit)+'</strong> forecast net</div>',
      foot:back(p)+primary('apply','Apply changes',same||!!q.error)};
  }
  function grow({state:s,p}){
    const site=find(p.id);
    const lanes=paths.map((name,path)=>{
      const options=G.track(p,path),locked=p.path!==null&&p.path!==path;
      const next=options[p.tier-1];
      const q=next&&!locked&&G.quote(s,{type:'upgrade',id:p.id,path});
      const body='<b>'+name+'</b><span>'+(path?'Earn more per sale':'Serve bigger crowds')+'</span>'+
        options.map(o=>'<div class="'+(locked?'':o.tier<=p.tier?'done':o===next?'next':'')+'"><i>'+(!locked&&o.tier<=p.tier?'✓':o.tier)+'</i>'+esc(o.name)+'</div>').join('')+
        '<strong>'+esc(locked?'Other path chosen':!next?'Complete':q.cost?money(q.cost)+' · Preview ›':'Requirements ›')+'</strong>';
      return button('path:'+path,body,'ttLane',locked||!next?'disabled':'');
    }).join('');
    const next=p.tier<4&&G.quote(s,{type:'upgrade',id:p.id,path:p.path??0});
    const features=site.features.map((o,i)=>{
      if(p.features.includes(i))return '<div class="ttInstalled">✓ '+esc(o.name)+' · Installed</div>';
      const quote=G.quote(s,{type:'add',id:p.id,feature:i});
      return item('add:'+i,o.name,o.desc,quote.cost?money(quote.cost):'Details');
    }).join('');
    const body=title(p.name+'  /  Level '+p.tier,p.tier===1?'Choose a specialty':p.tier===4?'Fully upgraded':'Next expansion')+
      text(p.tier===1?'Your level 2 choice sets the path for this site. All features stay.':concept(p).name+' · '+months(p.age)+' in operation','ttMuted')+
      '<div class="ttPaths">'+lanes+'</div>'+text(next?.error,'ttTip')+
      heading('Features · '+p.features.length+' / '+site.features.length)+list(features);
    return {body,foot:town+primary('visit:'+p.id,'Back to site')};
  }
  function preview({state:s,p,selection:a}){
    const q=G.quote(s,a),upgrade=a.type==='upgrade';
    const o=upgrade?G.track(p,a.path)[p.tier-1]:find(p.id).features[a.feature];
    const label=upgrade?paths[a.path]+'  /  Level '+(p.tier+1):'Install feature';
    let body=title(label,o.name)+text(o.desc);
    if(q.months){
      const closed=q.months-1;
      let normal=s;
      for(let i=0;i<q.months;i++)normal=forecast(normal);
      const unchanged=normal.projects.find(o=>o.id===p.id);
      const compare=(key,format=fmt)=>format(unchanged[key])+' → '+format(q[key]);
      body+=heading(date(normal.month)+' · Without → with work')+
        lines([['Capacity',compare('capacity')],['Demand',compare('demand')],[volume(p)==='Leases'?'Rent':'Spend per visit',compare('unitPrice',money)],['Operating costs',compare('expenses',money)]])+
        stats([['Reopens',date(s.month+q.months)],['Cash left',money(s.cash-q.cost)],['First net',money(q.profit)]])+
        text(closed?'No sales for '+months(closed)+' while crews work.':'Work finishes before next month’s sales.','ttMuted');
    }
    const warning=upgrade&&p.tier===1?'Permanent choice · '+paths[a.path]:'';
    return {body,short:true,fixed:q.error?text(q.error,'ttLoss'):text(warning,'ttTip'),foot:button('grow','Back')+
      primary('confirm',q.cost?'Invest '+money(q.cost):'Locked',!!q.error)};
  }
  function dispatch(s){
    const r=s.history.at(-1)?.eventResult;
    if(!r)return '';
    const stories=[
      'We showed our ticket stubs at the bakery. My daughter’s already planning next Saturday.',
      'The whole row walked over together after the curtain call. Main Street was still lit when we left.',
      'We stopped at the corner shop on our way to the park and stayed out until the streetlights came on.',
      'I followed the crowd off Main Street. Half the neighborhood was already out on the green.',
      'After the show we crossed over to the mill. I hadn’t been inside since my dad worked there.',
      'I came for the sidewalk sale and finally found out who runs that little shop on the corner.'
    ];
    return heading(r.name)+text('“'+stories[r.index]+'”','ttNews')+
      text(change(r.extra)+' after the '+money(r.fee)+' fee.'+(r.unserved?' The two sites couldn’t serve '+fmt(r.unserved)+' requests. Consider a bigger crew for the next event.':' Both sites had room for everyone.'),'ttTip');
  }
  function events({state:s}){
    const picks=G.events(s).map((e,i)=>({...e,i})).sort((a,b)=>Number(!!a.error)-Number(!!b.error));
    const body=title('Next month  /  '+date(s.month+1),'Joint events')+
      text('Bring two sites together for a month. Leave room for the crowd. Each event needs three months before you can book it again.','ttMuted')+
      list(picks.map(e=>item('event:'+e.i,e.name,e.error||'Ready · +'+e.boost+'% demand',money(e.cost),null,'event')).join(''));
    return {body,foot:town+primary('sites','Explore sites')};
  }
  function event({state:s,selection:a}){
    const e=G.events(s)[a.index];
    let body=title('One month  /  '+date(s.month+1),e.name)+text(e.desc);
    if(!e.error){
      const base=forecast(s),withEvent=forecast(s,a),lift=withEvent.income-base.income;
      const partners=withEvent.projects.filter(p=>e.ids.includes(p.id));
      body+=lines(partners.map(p=>[p.name,fmt(p.customers)+' / '+fmt(p.capacity)]))+
        stats([['Extra sales',change(lift)],['Event fee',money(e.cost)],['Extra net',change(lift-e.cost)]])+
        text('Forecast against a normal month at current staffing. Partners must stay open through the event.','ttTip');
    }
    body+=text(e.error,'ttLoss')+list(e.ids.map(id=>{
      const p=s.projects.find(o=>o.id===id);
      return item('visit:'+id,p?.name||find(id).name,p?p.remaining?'Building':'Level '+p.tier:'View site','›',null,id);
    }).join(''));
    return {body,foot:button('events','Back')+primary('book','Book '+money(e.cost),!!e.error)};
  }
  function finance({state:s,period:i}){
    const row=s.history[i],latest=i===s.history.length-1;
    let body=title('Treasury  /  '+date(row?.month??s.month),'Cash flow');
    if(latest){
      const next=forecast(s);
      body+=stats([['Paid ahead',money(s.pending)],['Available',money(s.cash)],['Next net',money(next.income)]])+
        text('Next net projects '+date(next.month)+' operating results at today’s settings.','ttMuted');
    }
    if(row){
      body+='<div class="ttPair">'+button('period:'+(i-1),'‹','', 'aria-label="Previous month"'+(i?'':' disabled'))+
        '<b>'+date(row.month)+'</b>'+button('period:'+(i+1),'›','','aria-label="Following month"'+(latest?' disabled':''))+'</div>'+
        lines([['Opening cash',money(row.opening)],['Projects and bookings',money(-row.investment)],
          ['Sales',change(row.revenue)],['Wages',money(-row.wages)],['Overhead',money(-row.overhead)],
          ...(row.grant?[['Recovery grant',change(row.grant)]]:[]),['Closing cash',money(row.closing)]])+
        heading('Operating net · '+money(row.income))+text(row.eventResult?row.eventResult.name+' · '+change(row.eventResult.extra)+' after the '+money(row.eventResult.fee)+' fee.':'','ttTip')+
        list(row.sites.map(o=>item('visit:'+o.id,o.name,money(o.revenue)+' sales · '+money(o.expenses)+' costs',money(o.profit))).join(''));
    }else body+=text('Your ledger starts at the next month close. Construction and booking fees leave the treasury immediately.','ttTip');
    return {body,foot:town+primary('portfolio','Your sites')};
  }
  function population({state:s,traffic}){
    const trend=s.history.slice(-12),min=Math.min(...trend.map(r=>r.population)),max=Math.max(...trend.map(r=>r.population));
    const open=s.projects.filter(p=>!p.remaining);
    const room=5200+open.reduce((t,p)=>t+p.housing,0);
    const target=5200+open.reduce((t,p)=>t+p.residents,0);
    const body=title(date(s.month)+'  /  '+delta(s.change)+' this month',fmt(s.population)+' residents')+
      (trend.length>1?'<div class="ttTrend">'+trend.map(r=>'<i style="height:'+(18+82*(r.population-min)/Math.max(1,max-min))+'%"></i>').join('')+'</div>'+
      text(date(trend[0].month)+' to '+date(s.month)+' · '+delta(s.population-trend[0].population)+' residents','ttMuted'):'')+
      stats([['Housing',fmt(room)],['Site jobs',fmt(open.reduce((t,p)=>t+p.jobs,0))],['Tourist visits',fmt(s.visitors)]])+
      text('Open sites currently support '+fmt(target)+' residents. Busy businesses fill nearby homes over their first year. Up to 45 people arrive or 15 leave each month.','ttTip')+
      (traffic?text('The map represents local activity with '+traffic.walkers+' pedestrians and '+traffic.cars+' cars.','ttMuted'):'')+
      heading('Residents supported / available space')+
      list(open.map(p=>item('visit:'+p.id,p.name,fmt(p.demand)+' requested · '+fmt(p.customers)+' served',fmt(p.residents)+' / '+fmt(p.housing),null,p.id)).join(''))+
      text('Try loft apartments at the mill or research Live above work.','ttMuted');
    return {body,foot:town+primary('research','Town research')};
  }
  function history({state:s,file,notice}){
    let month=0;
    const entries=file.actions.map(a=>{
      if(a.type==='advance'){month++;return;}
      const o=find(a.id);
      const label=()=>{
        switch(a.type){
          case 'block':return (a.name?.trim()||o.name)+' · '+a.block.floors+' floors · '+o.name;
          case 'build':return (a.name?.trim()||o.concepts[a.concept].name)+' · '+o.name;
          case 'operate':return o.name+' · '+[prices[a.price],teams[a.staff],G.audiences[a.audience].name].join(', ');
          case 'upgrade':return o.name+' · '+paths[a.path]+' expansion';
          case 'add':return o.name+' · '+o.features[a.feature].name;
          case 'event':return 'Booked '+G.events(s)[a.index].name;
          case 'research':return 'Researched '+G.research[a.index].name;
        }
      };
      return [date(month),label()];
    }).filter(Boolean);
    const body=title('Local career  /  '+months(month),'Decision history')+
      text('Only on this device. Export saves a JSON file with this career’s settings, project names, decisions and monthly ledger. Nothing is uploaded.','ttMuted')+
      text(notice,'ttLoss')+(file.legacyCount?text('The ledger starts after your original save. Earlier decisions appear below.','ttTip'):'')+
      (entries.length?lines(entries.reverse()):text('Your first investment will appear here.'));
    return {body,foot:button('goal','Back')+primary('export','Export JSON')};
  }
  return {map,venue,dispatch,grow,preview,operate,finance,population,history,events,event};
}
