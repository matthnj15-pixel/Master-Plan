// MP-125. A private Dev career. Town Tycoon and the planner never read this key.
(()=>{
  if(!MP_BUILD.flags.cinemaTycoon)return;
  const anchor=document.getElementById('playTycoon')||document.getElementById('visitRiver');
  if(!anchor)return;
  const launcher=document.createElement('button');
  launcher.id='playCinema';launcher.className='btn gold';launcher.textContent='Play Cinema Tycoon';
  launcher.style.cssText='margin:12px 12px 0;display:block;width:calc(100% - 24px);min-height:50px';
  anchor.before(launcher);
  const K=CINEMA_KIT,C=CINEMA_GAME,key='masterplan.dev.cinema.v1';
  const css=/*CINEMA_STYLE*/'';
  const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const fmt=n=>n.toLocaleString('en-US'),money=n=>(n<0?'−':'')+'$'+fmt(Math.abs(n));
  const pad=n=>String(n).padStart(2,'0');
  const button=(cmd,html,cls='',off=false,attr='')=>'<button type="button" data-c="'+cmd+'" class="'+cls+'" '+(off?'disabled ':'')+attr+'>'+html+'</button>';
  const primary=(cmd,label,off=false)=>button(cmd,esc(label),'primary',off);
  const tab=(cmd,label,on)=>button(cmd,esc(label),'',false,'aria-pressed="'+on+'"');
  const text=(x,c='')=>x?'<p class="'+c+'">'+esc(x)+'</p>':'';
  const head=(k,h)=>'<div class="kicker">'+esc(k)+'</div><h1>'+esc(h)+'</h1>';
  const sub=x=>'<h2>'+esc(x)+'</h2>';
  const row=content=>'<div class="row">'+content+'</div>';
  const stats=pairs=>'<div class="stats">'+pairs.map(([a,b])=>'<div><small>'+esc(a)+'</small><b>'+esc(b)+'</b></div>').join('')+'</div>';
  const list=pairs=>'<div class="list">'+pairs.map(([a,b])=>'<div><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>').join('')+'</div>';
  const bar=f=>'<div class="bar"><i style="width:'+Math.max(0,Math.min(100,100*f))+'%"></i></div>';
  const item=(cmd,label,desc,price='›',on=false,art='')=>button(cmd,art+'<span>'+esc(label)+'<small>'+esc(desc)+'</small></span><b>'+esc(price)+'</b>','item'+(on?' selected':''));
  const back=button('back','Back'),home=button('home','Circuit'),studio=button('studio','Workshop');
  const views=['street','hall','lobby'],colors=['Garnet','Peacock','Violet','Brass'];
  const presets=[
    ['Picture house','One screen, 210 seats, and room to grow.',{}],
    ['Matinee club','Fast service, arcade games and two family screens.',{screens:1,isolation:1,facade:1,power:1,counter:1,ticketing:1,attraction:1,parking:1,menu:1}],
    ['Date night','Fewer seats, more legroom, widescreen and surround sound.',{format:1,projector:1,sound:1,seat:1,pitch:1,hvac:1,lobby:1,menu:1,signage:1}]
  ];
  function fresh(){return {v:1,actions:[],drafts:[null,null,null],focus:0,report:null};}
  function open(){
    if(document.getElementById('cinema'))return;
    const dialog=document.createElement('dialog');dialog.id='cinema';
    dialog.setAttribute('aria-label','Cinema Tycoon');
    dialog.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;border:0;margin:0;background:#101423;overflow:hidden';
    document.body.append(dialog);
    const host=document.createElement('div');dialog.append(host);
    const root=host.attachShadow({mode:'open'});
    root.innerHTML='<style>'+css+'</style><div id="screen"></div>';
    const frame=root.querySelector('#screen');
    let page='home',s=C.start(),file=fresh(),bytes=null,id=0,idx=0,view=0,compare=false,program=null,editing=false;
    let period=0,reportSite=0,book=0,previous='home',notice='',cleanup,undo=[],recovery=false;
    let tree=0,topic=null,returnPage='home',resetFrom='home',crowd=250;
    const venue=()=>s.sites[id],draft=()=>file.drafts[id],market=()=>C.markets[id];
    const tech=t=>K.tech.find(x=>x.id===t);
    const unlocked=t=>!t||s.unlocked.includes(t);
    const draftOK=d=>d===null||(d&&typeof d.name==='string'&&d.name.length<=30&&C.validDesign(d.design)&&C.validPolicy(d.policy)&&Number.isInteger(d.palette)&&!!colors[d.palette]);
    try{
      bytes=localStorage.getItem(key);
      if(bytes!==null){
        const f=JSON.parse(bytes),validSite=n=>Number.isInteger(n)&&!!C.markets[n];
        if(f?.v!==1||!Array.isArray(f.drafts)||f.drafts.length!==3||!f.drafts.every(draftOK)||!validSite(f.focus))throw Error();
        const saved=C.replay(f.actions);
        if(f.report!==null&&(!validSite(f.report)||!saved.sites[f.report]?.last))throw Error();
        file=f;s=saved;id=f.focus;
        if(f.report!==null){page='report';reportSite=f.report;period=s.week-1;}
      }
    }catch{page='warning';recovery=bytes!==null;}
    function persist(f,next=s){
      try{
        if(localStorage.getItem(key)!==bytes)throw Error();
        const encoded=JSON.stringify(f);
        if(recovery)localStorage.setItem(key+'.backup.'+Date.now(),bytes);
        localStorage.setItem(key,encoded);
        file=f;s=next;bytes=encoded;recovery=false;return true;
      }catch{page='warning';recovery=false;return false;}
    }
    function commit(a,patch={}){
      const next=C.step(s,a);
      return persist({...file,focus:id,actions:[...file.actions,{...a,at:Date.now()}],...patch},next);
    }
    function update(d){
      const drafts=file.drafts.slice();drafts[id]=d;
      return persist({...file,focus:id,drafts});
    }
    function snapshot(){
      const v=venue();
      return {name:v?.name||market().building,design:{...(v?.design||K.defaults)},policy:{...(v?.policy||C.standard)},palette:v?.palette||0};
    }
    function change(d){
      if(draft())undo.push({design:draft().design,palette:draft().palette});
      compare=false;update(d);
    }
    function drawScene(){
      cleanup?.();cleanup=null;
      const canvas=root.querySelector('canvas');
      if(!canvas)return;
      const v=venue(),d=['studio','edit','review'].includes(page)&&!compare?draft():snapshot();
      const q=C.quote(s,id,d.design);
      const codes=['EXPRESS','REDLINE','LIGHT','HOME','CAMP','EUROPA','NIGHT','PLAZA'];
      cleanup=cinemaView(canvas,d.design,q,{site:id,view:views[view],palette:d.palette,name:d.name||market().building,
        building:page==='home'&&!!v?.remaining,visits:['home','report'].includes(page)?v?.last?.customers||0:0,
        posters:[codes[d.policy.film],codes[d.policy.second]]});
    }
    function stage(){
      return '<div class="stage"><canvas aria-label="3D theater. Drag to turn."></canvas></div>'+
        '<nav>'+views.map((_,n)=>tab('view:'+n,['Exterior','Auditorium','Lobby'][n],n===view)).join('')+'</nav>';
    }
    function marketTabs(){
      return '<div class="row markets">'+C.markets.map((m,i)=>tab('market:'+i,m.name,i===id)).join('')+'</div>';
    }
    function rivalCard(n,w){
      const r=C.rival(n,w);
      return '<section class="rival"><small>RIVAL · WEEK '+w+'</small><strong>'+esc(r.name)+' · '+money(r.price)+'</strong>'+
        text(C.films[r.film].name+' · Quality '+r.quality+'/100 · New booking in '+r.change+'w')+'</section>';
    }
    function overview(){
      const m=market(),v=venue(),r=v?.last,active=s.sites.some(Boolean);
      let body=marketTabs();
      if(s.closed||s.won)body+=text(s.closed?'The circuit ran out of cash. See the ledger or start a new career.':'Circuit complete! Three rated theaters, no debt and a $250,000 reserve. Keep playing to grow your audience.','notice');
      if(!v){
        body+=head(m.name+'  /  Available lease',m.building)+text(m.desc)+
          stats([['Floor area',fmt(m.area)+' ft²'],['Weekly rent',money(m.rent)],['Walk here',Math.round(m.walk*100)+'%']]);
      }else if(v.remaining){
        body+=head('Under construction',v.name)+text('Opens in week '+(s.week+v.remaining)+' · '+v.remaining+' week'+(v.remaining===1?'':'s')+' left.')+
          text('Crews have the keys. Rent continues. You can still change the opening program.','soft');
      }else{
        body+=head('Week '+s.week+'  /  '+C.films[v.policy.film].genre,v.name)+
          stats([['Admissions',fmt(r.customers)],['Weekly net',money(r.net)],['Reputation',v.rating+'/100']])+
          text(v.prints[v.policy.film]>=3?'Interest in '+C.films[v.policy.film].name+' is fading. Try a new booking.':r.issues[0]||'This week’s screenings ran smoothly.','hint')+
          row(button('receipt','Reviews & results')+button('design',draft()?'Resume plans':'Renovate','',s.closed));
      }
      const w=s.week+1;
      body+=row(button('intel','Market guide')+button('research','Research · '+s.points)+button('ledger','Ledger'))+
        text('Week '+w+' · '+C.festival(w)+' · Trending film · '+C.films[C.spotlight(w)].name,'soft')+
        rivalCard(id,w)+text('Build a circuit of three open cinemas rated 65 or higher. Clear your debt and bank $250,000. A negative weekly balance ends the run.','soft');
      if(active)body+=sub('Your circuit')+s.sites.map((o,i)=>o?item('market:'+i,o.name,C.markets[i].name,o.remaining?'Building':money(o.last.net),id===i):'').join('');
      return {body,foot:s.closed?button('ledger','Final accounts')+primary('reset','New career'):
        (v?button('manage','Program'):active?button('design',draft()?'Resume plan':'Design here'):button('intel','Scout district'))+
        (active?primary('week','Run week '+w):primary('design',draft()?'Resume design':'Design cinema'))};
    }
    function metrics(q){
      return stats([['Contract',money(q.cost)],['Total seats',fmt(q.seats)],['Space used',Math.ceil(100*q.used/q.space)+'%']]);
    }
    function workshop(){
      const d=draft(),q=C.quote(s,id,d.design);
      const body=head(venue()?'Renovation  /  '+market().name:'Design studio  /  '+market().name,'Your cinema')+
        '<label>Marquee name<input maxlength="30" value="'+esc(d.name)+'" aria-label="Marquee name"></label>'+
        '<div class="row swatches">'+colors.map((c,i)=>button('palette:'+i,'<i></i>'+c,'c'+i,false,'aria-pressed="'+(d.palette===i)+'"')).join('')+'</div>'+
        row(button('plans','Blueprints')+button('save','Save design')+button('research','R&D · '+s.points))+
        row(button('trial','Test screening')+button('inspect','Design stats'))+sub('Workshop · 20 decisions')+
        K.groups.map((g,n)=>{
          const parts=K.slots.slice(2*n,2*n+2);
          return item('slot:'+2*n,g,parts.map(o=>o.options[d.design[o.id]].name).join(' · '),'›',false,'<em>'+pad(n+1)+'</em>');
        }).join('')+text('Drafts autosave here. Save a blueprint to reuse it in another district.','soft')+
        button('discard','Discard draft','wide');
      return {body,strip:metrics(q)+text(q.errors[0],'err'),foot:home+button('schedule','Program')+primary('customize','Customize ›')};
    }
    function edit(){
      const d=draft(),q=C.quote(s,id,d.design),o=K.slots[idx],g=Math.floor(idx/2);
      const names=[['space','Floor area'],['appeal','Appeal'],['seats','Seats'],['picture','Picture'],['comfort','Comfort'],['comfort','Comfort'],['picture','Picture'],['audio','Sound'],['audio','Sound'],['comfort','Comfort'],['supply','Power'],['access','Access'],['service','Counter'],['service','Counter'],['concession','Spend'],['service','Counter'],['appeal','Appeal'],['parking','Spaces'],['service','Counter'],['appeal','Appeal']];
      const [field,label]=names[idx];
      const body='<div class="pair"><span class="kicker">'+pad(g+1)+' / 10 · '+esc(K.groups[g])+'</span>'+button('undo','Undo','compact',!undo.length)+'</div>'+
        row([g*2,g*2+1].map(n=>tab('slot:'+n,K.slots[n].name,n===idx)).join(''))+
        o.options.map((opt,i)=>{
          const test=C.quote(s,id,{...d.design,[o.id]:i});
          const diff=test.cost-q.cost;
          const value=field==='concession'?money(test[field]):fmt(test[field]);
          const right=!unlocked(opt.tech)?'R&D · '+tech(opt.tech).cost:i===d.design[o.id]?'✓':(diff>0?'+':'')+money(diff);
          return item('part:'+i,opt.name,opt.desc+' '+label+' '+value+'.',right,i===d.design[o.id]);
        }).join('')+row(button('trial','Test screening')+button('inspect','Design stats')+button('compare',compare?'See draft':'See original'));
      return {body,strip:metrics(q)+text(q.errors[0],'err'),foot:studio+primary(idx===19?'schedule':'slot:'+(idx+1),idx===19?'Set program':'Next · '+K.slots[idx+1]?.name)};
    }
    function testRun(){
      const d=draft(),q=C.quote(s,id,d.design),r=C.trial(id,d.design,d.policy,crowd);
      const stage=(label,n,warning)=>'<div class="aud"><b>'+label+'</b><span>'+fmt(n)+' / '+fmt(crowd)+'</span></div>'+bar(n/crowd)+text(warning,'soft');
      return {body:head('Engineering lab','Test screening')+
        text('Send a crowd to all screens at once. Test the rush before buying equipment. This rehearsal does not predict demand.','soft')+
        row([100,250,450,700].map(n=>tab('crowd:'+n,n,n===crowd)).join(''))+
        stage('Reached the door',r.arrived,r.arrived<crowd?(crowd-r.arrived)+' could not park. Try a shared lot.':'Everyone reached the theater.')+
        stage('Found seats',r.seated,r.seated<r.arrived?(r.arrived-r.seated)+' missed a seat. Compare screen count, spacing and seats.':q.seats-r.seated+' seats still free.')+
        stage('Served at the counter',r.served,r.queue?r.queue+' left the line. Check staff, kitchen and counter.':'The team kept up with the rush.')+
        stats([['Turned away',r.turned],['Food sales',money(r.food)],['Crew',C.labels.staff[d.policy.staff]]])+
        text(q.errors[0],'err')+sub('Adjust your design')+
        row(button('slot:16','Parking')+button('slot:2','Screens')+button('slot:12','Guest flow'))+
        text('Use Set program to adjust staffing. A test costs no money or time.','soft'),foot:studio+primary('schedule','Set program')};
    }
    function inspect(){
      const q=C.quote(s,id,draft().design),fields=['comfort','picture','audio','access','appeal','reliability'];
      return {body:head('Engineering report','Design stats')+metrics(q)+
        text(fmt(q.used)+' / '+fmt(q.space)+' sq ft · '+q.screens+' screen(s)')+bar(q.used/q.space)+
        text('Power · '+q.load+' / '+q.supply+' units')+bar(q.load/q.supply)+
        q.errors.map(e=>text(e,'err')).join('')+
        fields.map(k=>'<div class="meter"><span>'+esc(k)+'</span>'+bar(q[k]/100)+'<b>'+q[k]+'</b></div>').join('')+
        list([['Service per show',q.service],['Food per served guest',money(q.concession)],['Parking spaces',q.parking],
          ['Weekly upkeep',money(q.weekly)],['Build time',q.weeks+' weeks']])+
        text('Theater scores run from 0 to 100. Bigger seats reduce capacity. A busy kitchen and extra projectors draw more power.','soft'),foot:back+primary('schedule','Set program')};
    }
    function plans(){
      const build=(design,name,desc,cmd)=>{
        const q=C.quote(s,id,design);
        return item(cmd,name,desc+' · '+q.seats+' seats'+(q.errors.length?' · Needs changes':''),money(q.cost));
      };
      return {body:head(market().name,'Blueprint library')+
        text('Try any layout on this property. Each location pays for its own equipment. Your draft name and programming stay.','soft')+
        sub('Your designs')+(s.plans.length?s.plans.map((b,i)=>build(b.design,b.name,colors[b.palette],'use:'+i)).join(''):text('Tap Save design in the workshop to add a blueprint.'))+
        sub('Starting points')+presets.map(([n,desc,options],i)=>build({...K.defaults,...options},n,desc,'preset:'+i)).join(''),foot:studio};
    }
    function research(){
      const module=K.groups[tree];
      let body=head(s.points+' points   /   '+s.unlocked.length+' of 40 unlocked','Research lab')+
        text('Each trading week earns 1 point per cinema. Earn another for a first run of a lead film and one for a review of 75+.','soft');
      function tile(t){
        const needs=t.requires.filter(k=>!unlocked(k)),on=unlocked(t.id);
        const note=needs.length?'Needs '+needs.map(k=>tech(k).name).join(' + '):on?'Unlocked':t.cost+' pts';
        return item('topic:'+t.id,t.name,t.desc,note,on);
      }
      if(topic){
        const t=tech(topic),on=unlocked(t.id),ready=t.requires.every(unlocked);
        body+=sub(t.name)+text(t.desc,'hint')+list([['Research cost',t.cost+' pts'],['Equipment',money(K.slots.find(o=>o.id===t.slot).options[t.option].cost)]])+
          (t.requires.length?sub('Prerequisites')+t.requires.map(k=>tile(tech(k))).join(''):text('No prerequisites.'))+
          text(on?'Available to install in every theater.':!ready?'Follow the prerequisites above.':s.points<t.cost?'Earn '+(t.cost-s.points)+' more points.':'Equipment is purchased separately.','soft');
        return {body,foot:button('lab','Branches')+(on?primary('back','Return'):primary('unlock','Unlock · '+t.cost+' pts',!ready||t.cost>s.points||s.closed))};
      }
      const ids=K.slots.slice(tree*2,tree*2+2).map(o=>o.id);
      body+='<div class="grid">'+K.groups.map((x,i)=>tab('tree:'+i,x,i===tree)).join('')+'</div>'+sub(module)+
        K.tech.filter(t=>ids.includes(t.slot)).map(tile).join('');
      return {body,foot:back};
    }
    function programming(){
      const d=editing?draft():venue(),q=C.quote(s,id,d.design),p=program;
      const w=s.week+(editing?q.weeks:venue().remaining||1),r=C.rival(id,w);
      const expense=C.cost(q,p,id);
      const movies=C.films.map((f,i)=>{
        const played=venue()?.prints[i]||0;
        const msg=i===r.film?'Rival showing':played>=3?'Fading':i===C.spotlight(w)?'Trending':f.genre;
        const audience=C.people[f.fit.indexOf(Math.max(...f.fit))];
        return item('film:'+i,f.name,audience+' · '+msg+' · '+Math.round(f.share*100)+'% license',p[book?'second':'film']===i?'✓':'',
          p[book?'second':'film']===i,'<i class="poster p'+i+'" aria-hidden="true">'+['☾','◆','▲','♥','✦','◉','◐','★'][i]+'</i>');
      }).join('');
      const pick=(k,title,notes)=>sub(title)+row(C.labels[k].map((x,i)=>button(k+':'+i,esc(x)+'<small>'+esc(notes[i])+'</small>','choice',false,'aria-pressed="'+(p[k]===i)+'"')).join(''));
      const body=head('Program  /  Week '+w,'Book your films')+
        text(C.festival(w)+' · '+C.films[C.spotlight(w)].name+' is trending. '+r.name+' booked '+C.films[r.film].name+' at '+money(r.price)+'.','hint')+
        (q.screens>1?row(tab('book:0','Lead film',!book)+tab('book:1','Second bill',!!book))+text('Pick the same title twice for a single bill. A split program blends license rates.','soft'):'')+
        '<div class="shelf">'+movies+'</div>'+
        '<div class="pair"><h2>Ticket price</h2>'+button('minus','−','',p.price<=5,'aria-label="Reduce price"')+'<strong class="price">'+money(p.price)+'</strong>'+button('plus','+','',p.price>=24,'aria-label="Raise price"')+'</div>'+
        pick('shows','Performances per screen',C.performances.map(x=>x+' per day'))+
        pick('staff','Staffing',C.labels.staff.map((_,staff)=>money(C.cost(q,{...p,staff},id).payroll)))+
        pick('ads','Weekly promotion',C.ads.map(money))+
        text('The distributor takes its share from ticket sales. Films lose drawing power with each run and recover while off the bill.','soft');
      return {body,strip:text(C.films[p.film].name+(q.screens>1&&p.second!==p.film?' + '+C.films[p.second].name:'')+' · '+money(p.price)+' tickets','summary')+
        text(money(expense.fixed+expense.campaign)+' per week before royalties and supplies','soft'),foot:(editing?studio:home)+(editing?primary('review','Review project'):primary('apply','Set program'))};
    }
    function review(){
      const d=draft(),q=C.quote(s,id,d.design),p=d.policy,expense=C.cost(q,p,id),m=market();
      const split=q.screens>1&&p.film!==p.second;
      const share=(C.films[p.film].share+(split?C.films[p.second]:C.films[p.film]).share)/2;
      const margin=p.price*(1-share)+q.concession*.66;
      const wait=q.weeks-1,carry=wait*m.rent;
      const risk=s.cash-q.cost-carry-Math.min(s.debt,wait*5800);
      const original=venue(),sameKit=original&&K.slots.every(o=>d.design[o.id]===original.design[o.id]);
      if(sameKit)return {body:head('Current fit-out',d.name)+text('Keep your equipment and apply this name, color and program without closing. Select new equipment to renovate.'),
        foot:studio+primary('brand','Apply changes',!d.name.trim())};
      const issue=q.errors[0]||(!d.name.trim()?'Enter a marquee name.':q.cost>s.cash?'Short by '+money(q.cost-s.cash)+'.':'');
      const body=head('Opening week '+(s.week+q.weeks),d.name)+text(C.films[p.film].name+(split?' + '+C.films[p.second].name:'')+' · '+money(p.price)+' ticket')+
        stats([['Screens',q.screens],['Seats',q.seats],['Build',q.weeks+' wk']])+
        list([['Construction incl. install',money(q.cost)],['Rent before opening',money(carry)],['Cash at signing',money(s.cash-q.cost)],
          ['Fixed costs + promotion',money(expense.fixed+expense.campaign)+'/wk'],['Break-even floor',fmt(Math.ceil((expense.fixed+expense.campaign)/margin))+' visits/wk']])+
        text('Break-even assumes full counter service and excludes debt. You pay rent while closed. Unchanged equipment stays free. Stocked items cost 10% to refit.','soft')+
        (risk<0?text('Cash could run out before opening. Review your loan or reduce the contract.','err'):'')+
        q.errors.slice(1).map(e=>text(e,'err')).join('')+row(button('trial','Test screening')+button('ledger','Financing & ledger'));
      return {body,strip:text(issue,'err'),foot:studio+button('schedule','Program')+primary('build','Sign '+money(q.cost),!!issue)};
    }
    function accounting(){
      const m=s.ledger[period];
      let body=head('Weekly accounts','Box office')+
        stats([['Available',money(s.cash)],['Debt left',money(s.debt)],['Research',s.points]])+
        (m?row(button('period:'+(period-1),'‹','',period===0,'aria-label="Previous week"')+'<strong>Week '+m.week+'</strong>'+button('period:'+(period+1),'›','',period===s.week-1,'aria-label="Next week"'))+
        list([['Cash after purchases',money(m.start)],['Operating net',money(m.net)],['Loan payment',money(-m.payment)],['Closing cash',money(m.cash)],['Research earned','+'+m.points]])+
        m.receipts.map(o=>o.report?item('past:'+o.id,o.name,fmt(o.report.customers)+' visits',money(o.report.net)):text(o.name+' · Closed for work · '+money(-o.rent)+' rent','hint')).join(''):'')+
        (!s.loanUsed&&!s.closed?item('finance','Construction loan','One draw · 36 payments of $5,800','+$185,000'):s.debt?text('Payments of up to $5,800 come out each week.','soft'):'')+
        sub('Career record')+text('Stored on this device. Export includes theater names, choices, timestamps, drafts and weekly results.','soft')+
        row(button('export','Export JSON')+button('reset','New career'));
      return {body,foot:back};
    }
    function report(){
      const entry=s.ledger[period].receipts.find(o=>o.id===reportSite),r=entry.report;
      const label=r.opening?r.first?'Opening weekend':'Reopening':'Weekly results';
      const next=s.ledger[period].receipts.find(o=>o.id>entry.id&&o.report?.opening);
      const body=text(s.closed&&page==='report'?'Cash ran out at closing. Review your ledger before starting a new career.':'','err')+head(label+' / Week '+r.week,entry.name)+text(r.titles.map(i=>C.films[i].name).join(' + '),'soft')+
        stats([['Fri–Sun',fmt(r.weekend)],['Full week',fmt(r.customers)],['Operating net',money(r.net)]])+
        '<blockquote><small>THE DISPATCH  ·  '+r.score+'/100</small>“'+esc(r.critic)+'”</blockquote>'+
        r.issues.map(x=>text(x,'hint')).join('')+sub('Who came · served / interested')+
        r.segments.map(g=>'<div class="aud"><b>'+esc(g.label)+'</b><span>'+fmt(g.visits)+' / '+fmt(g.requests)+'</span></div>'+bar(g.visits/(g.requests||1))).join('')+
        sub('In the lobby')+text(fmt(r.returning)+' returning guests · '+fmt(r.customers-r.returning)+' new visitors','soft')+r.reviews.map(([a,b])=>'<article><small>'+esc(a)+'</small>'+esc('“'+b+'”')+'</article>').join('')+
        sub('Ticket to till')+list([['Admissions',money(r.tickets)],['Food and drink',money(r.snacks)],['Film royalties',money(-r.royalty)],['Food supplies',money(-r.stock)],['Rent',money(-r.rent)],['Systems',money(-r.maintenance)],['Staff',money(-r.payroll)],['Promotion',money(-r.campaign)],['Operating net',money(r.net)]])+rivalCard(entry.id,r.week);
      return {body,foot:page==='past'?button('accounts','Back to ledger'):home+(next?primary('another:'+next.id,'Next opening'):!s.closed?primary('manage','Set program'):'')};
    }
    function other(){
      if(page==='warning')return {body:head('Save protected','Career paused')+
        text(recovery?'This cinema save could not be read. You can keep a backup and start again.':'Storage is unavailable, full or changed in another tab. Your last save is untouched. Close and reopen Cinema Tycoon.'),
        foot:button('exit','Close')+(recovery?primary('reset','Back up & restart'):'')};
      if(page==='reset')return {body:head('New circuit','Start over?')+text('This replaces your cinema career, including drafts and blueprints. Town Tycoon stays separate.'),
        foot:button('cancel','Cancel')+primary('new','Start over')};
      if(page==='finance')return {body:head('One loan per career','Borrow $185,000?')+
        text('Repay $5,800 every week for 36 weeks, including construction. Total repayment is $208,800. If the balance drops below zero after any weekly close, your circuit closes.'),
        foot:button('accounts','Cancel')+primary('borrow','Take loan')};
      const m=market(),w=s.week+1;
      return {body:head('Market guide  /  '+m.name,'Find your audience')+
        text(m.desc)+stats([['Space',fmt(m.area)+' ft²'],['Rent',money(m.rent)],['Walk here',Math.round(m.walk*100)+'%']])+
        sub('Potential weekly audience')+C.people.map((g,i)=>'<div class="aud"><b>'+g+'</b><span>'+fmt(m.demand[i])+'</span></div>'+bar(m.demand[i]/2600)+
          text(['Matinees, affordable tickets and easy access.','Late shows, low prices and big sound.','Projection, acoustics and distinctive films.','Comfort, atmosphere and late shows.'][i],'soft')).join('')+
        rivalCard(id,w)+text('Shared titles split the audience. Rivals change bookings every three weeks and improve their theaters over time.')+
        sub('Coming up')+list(Array.from({length:6},(_,i)=>['Week '+(w+i)+' · '+C.festival(w+i),C.films[C.spotlight(w+i)].name]))+
        text('A trending movie draws extra interest. Different groups get a turnout boost every two weeks.','soft'),foot:back+(!venue()&&!s.closed?primary('design','Design cinema'):'')};
    }
    function render(scroll=false){
      const pos=scroll?root.querySelector('main')?.scrollTop:0;
      const f={home:overview,trial:testRun,studio:workshop,edit,inspect,plans,research,schedule:programming,review,ledger:accounting,report,past:report}[page]||other;
      const {body,strip,foot}=f();
      const scenic=['home','studio','edit','review'].includes(page)||(page==='report'&&venue()?.last?.opening);
      frame.innerHTML='<div class="app" data-page="'+page+'">'+
        '<header><div class="brand"><span>★</span> Cinema Tycoon</div><div class="cash"><small>WEEK '+pad(s.week)+'</small><b>'+money(s.cash)+'</b></div>'+
        button('exit','×','exit',false,'aria-label="Exit Cinema Tycoon"')+'</header>'+
        (scenic?stage():'')+'<main>'+text(notice,'notice')+body+'</main>'+
        '<footer>'+(strip||'')+'<div class="actions">'+foot+'</div></footer></div>';
      if(pos)root.querySelector('main').scrollTop=pos;
      drawScene();
    }
    function download(){
      const url=URL.createObjectURL(new Blob([JSON.stringify({build:MP_BUILD.commit,career:file,ledger:s.ledger},null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.download='Cinema-Tycoon-Week-'+s.week+'.json';a.href=url;
      frame.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    }
    function leaveReport(){
      if(file.report!==null&&!persist({...file,report:null}))return false;
      return true;
    }
    function startLab(t=null){
      previous=page;topic=t;tree=page==='edit'?Math.floor(idx/2):0;page='research';
    }
    function handle(cmd,k,i){
      const d=draft(),v=venue();
      if(cmd==='exit'){dialog.close();return;}
      if(cmd==='export'){download();return;}
      if(cmd==='view'){view=i;return true;}
      if(cmd==='market'){
        if(persist({...file,focus:i})){id=i;view=0;undo=[];}
      }else if(cmd==='home'){
        if(leaveReport()){page='home';view=0;undo=[];}
      }else if(cmd==='design'){
        if(d||update(snapshot())){page='studio';view=0;undo=[];}
      }else if(cmd==='studio')page='studio';
      else if(cmd==='discard'){if(update(null))page='home';}
      else if(cmd==='customize'){idx=0;view=0;page='edit';}
      else if(cmd==='slot'){
        idx=i;view=i<2||i===17||i===19?0:i<12?1:2;page='edit';
      }else if(cmd==='part'){
        const slot=K.slots[idx],opt=slot.options[i];
        if(!unlocked(opt.tech)){startLab(opt.tech);return;}
        if(i!==d.design[slot.id])change({...d,design:{...d.design,[slot.id]:i}});
        return true;
      }else if(cmd==='undo'){if(undo.length)update({...d,...undo.pop()});return true;}
      else if(cmd==='palette'){change({...d,palette:i});return true;}
      else if(cmd==='save'){
        if(commit({type:'save',design:d.design,name:d.name,palette:d.palette}))notice='Blueprint saved. Choose another district to reuse it.';
      }else if(cmd==='trial')page='trial';
      else if(cmd==='crowd'){crowd=i;return true;}
      else if(cmd==='plans')page='plans';
      else if(cmd==='use'||cmd==='preset'){
        const b=cmd==='use'?s.plans[i]:{design:{...K.defaults,...presets[i][2]},palette:d.palette};
        change({...d,design:{...b.design},palette:b.palette});
        if(page!=='warning')page='studio';
      }else if(cmd==='inspect'||cmd==='intel'){previous=page;page=cmd;}
      else if(cmd==='research')startLab();
      else if(cmd==='tree'){tree=i;return true;}
      else if(cmd==='topic')topic=k;
      else if(cmd==='lab')topic=null;
      else if(cmd==='unlock'){
        const option=tech(topic);
        if(commit({type:'research',id:topic})){
          notice=option.name+' unlocked. Select the new equipment to fit it.';
          if(previous==='edit'&&K.slots[idx].id===option.slot)page='edit';
          topic=null;
        }
      }else if(cmd==='ledger'){returnPage=page;period=s.week-1;page='ledger';}
      else if(cmd==='period')period=i;
      else if(cmd==='finance')page='finance';
      else if(cmd==='accounts')page='ledger';
      else if(cmd==='borrow'){if(commit({type:'loan'}))page='ledger';}
      else if(cmd==='back')page=page==='ledger'?returnPage:previous;
      else if(cmd==='schedule'||cmd==='manage'){
        if(!leaveReport())return;
        editing=cmd==='schedule';book=0;program={...(editing?d:v).policy};page='schedule';
      }else if(cmd==='book'){book=i;return true;}
      else if(['film','plus','minus','shows','staff','ads'].includes(cmd)){
        if(cmd==='film')program[book?'second':'film']=i;
        else if(cmd==='plus'||cmd==='minus')program.price+=cmd==='plus'?1:-1;
        else program[cmd]=i;
        if(editing)update({...d,policy:{...program}});
        return true;
      }else if(cmd==='apply'){
        const drafts=file.drafts.slice();
        if(d)drafts[id]={...d,policy:{...program}};
        if(commit({type:'manage',id,policy:{...program}},{drafts}))page='home';
      }else if(cmd==='review'){page='review';view=0;}
      else if(cmd==='build'||cmd==='brand'){
        const drafts=file.drafts.slice();drafts[id]=null;
        if(commit({...d,type:cmd,id},{drafts})){page='home';view=0;}
      }else if(cmd==='week'){
        const opening=s.sites.find(o=>o?.remaining===1)?.id;
        if(commit({type:'week'},{focus:opening??id,report:opening??null})){
          period=s.week-1;
          if(opening!==undefined){id=opening;reportSite=id;view=0;page='report';}
          else if(s.closed)notice='Unable to meet this week’s costs. The circuit has closed.';
          else if(!v)notice='Circuit net '+money(s.ledger[period].net)+' this week.';
        }
      }else if(cmd==='receipt'){reportSite=id;period=s.week-1;page='report';}
      else if(cmd==='another'){if(persist({...file,report:i,focus:i})){id=i;reportSite=i;}}
      else if(cmd==='past'){reportSite=i;page='past';}
      else if(cmd==='reset'){resetFrom=page;page='reset';}
      else if(cmd==='cancel')page=resetFrom;
      else if(cmd==='new'){if(persist(fresh(),C.start())){page='home';id=0;view=0;undo=[];}}
    }
    frame.oninput=e=>{
      if(e.target.tagName==='INPUT'){
        if(!update({...draft(),name:e.target.value}))render();else drawScene();
      }
    };
    frame.onclick=e=>{
      const hit=e.target.closest('[data-c]');
      if(!hit||hit.disabled)return;
      const [cmd,k]=hit.dataset.c.split(':');
      notice='';if(cmd!=='compare'&&cmd!=='view')compare=false;
      if(cmd==='compare'){compare=!compare;render(true);return;}
      let keep=false;
      const old=page;
      try{keep=handle(cmd,k,Number(k));}catch(err){notice=err.message;}
      if(dialog.open&&cmd!=='export')render(keep&&page===old);
    };
    const resize=new ResizeObserver(()=>{if(dialog.open)drawScene();});
    resize.observe(dialog);
    dialog.onclose=()=>{
      cleanup?.();resize.disconnect();dialog.remove();
      if(location.hash==='#cinema')history.replaceState(null,'',location.pathname+location.search);
      launcher.focus({preventScroll:true});
    };
    dialog.showModal();render();
    if(location.hash!=='#cinema')history.replaceState(null,'','#cinema');
  }
  launcher.onclick=open;
  function route(){if(location.hash==='#cinema')open();}
  window.addEventListener('load',route,{once:true});
  window.addEventListener('hashchange',route);
})();
