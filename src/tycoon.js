// MP-112/115. Portrait controls and camera only. Every investment is replayed
// from the founder's choices, including the uncommitted quote during design.
(()=>{
  const launch=document.getElementById('visitRiver');
  if(!MP_BUILD.flags.townTycoon||!launch)return;
  const G=GROWTH,key='masterplan.dev.tycoon.v1';
  const play=document.createElement('button');
  play.id='playTycoon';play.className='btn gold';play.textContent='Play Town Tycoon';
  (document.getElementById('playSeasons')||launch).before(play);
  const icons={
    cinema:'M3 9h18v12H3zM3 9l-1-5 18-3 1 5zM7 4l3 4m3-5 3 4m-6 6 5 2.5-5 2.5z',
    shop:'M3 10l2-6h14l2 6M4 13v8h16v-8M9 21v-6h6v6M3 10q0 5 6 1 3 4 6 0 6 4 6-1zM9 11l1-7m5 7-1-7',
    mill:'M2 21V10l7-4v4l6-4v4l2-1V3h3l2 18zM6 15h2m3 0h2m3 0h2',
    park:'M3 20h18M8 20v-5m-5 0h10L10 10h2L8 3l-5 7h3zM17 20v-6m-2-1a4 5 0 1 0-1-6',
    street:'M8 3L2 21M16 3l6 18M12 3v3m0 4v3m0 4v4M2 4h3M19 4h3',
    town:'M3 20V8l5-4 5 4v12M2 20h20M13 10l4-3 4 3v10m-15 0v-6h4v6m7-8v2M8 9v1',
    research:'M8 3h8m-6 0v6L3 20q0 1 2 1h14q2 0 2-1L14 9V3M7 14h10m-7 3h1',
    portfolio:'M3 7h18v14H3zM8 7V3h8v4M3 11q9 4 18 0m-9 1v3',
    compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 7l-2 7-6 3 2-7z',
    exit:'M6 6l12 12M18 6 6 18',next:'M5 12h14m-6-6 6 6-6 6',
    event:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 4h2',
    chart:'M3 4v16h18M7 16v-4m5 4V8m5 8V5',
    group:'M8 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8m7-7a3 3 0 0 1 0 6M2 21v-2q0-5 6-5t6 5v2m2-7q5 0 5 5v2',
    award:'M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 6 5 6m11-6h4q0 6-5 6M12 14v6m-5 1h10'
  };
  const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+icons[id]+'"/></svg>';
  const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const fmt=n=>n.toLocaleString('en-US');
  const money=n=>(n<0?'−':'')+'$'+fmt(Math.abs(n));
  const date=m=>['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][(m+11)%12]+' '+(2027+Math.floor((m-1)/12));
  const months=n=>n+' month'+(n===1?'':'s');
  const button=(cmd,html,cls='',attrs='')=>'<button type="button" data-tt="'+cmd+'" class="'+cls+'" '+attrs+'>'+html+'</button>';
  const primary=(cmd,html,off=false)=>button(cmd,html,'ttPrimary',off?'disabled':'');
  const title=(k,h)=>'<div class="ttKicker">'+esc(k)+'</div><h2>'+esc(h)+'</h2>';
  const text=(s,cls='')=>s?'<p class="'+cls+'">'+esc(s)+'</p>':'';
  const list=html=>'<div class="ttList">'+html+'</div>';
  const stats=arr=>'<div class="ttTotals">'+arr.map(([k,v])=>'<div><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')+'</div>';
  const progress=f=>'<div class="ttProgress"><div style="width:'+Math.min(100,Math.max(0,100*f))+'%"></div></div>';
  const item=(cmd,label,desc,right='',selected=null,art='')=>button(cmd,
    (art?'<div class="ttIllustration">'+icon(art)+'</div>':'')+
    '<div>'+esc(label)+(desc?'<span>'+esc(desc)+'</span>':'')+'</div>'+
    (right?'<b>'+esc(right)+'</b>':'')+(selected===null?'':'<div class="ttMark">✓</div>'),
    'ttItem',selected===null?'':'aria-pressed="'+selected+'"');
  const find=id=>G.sites.find(site=>site.id===id);
  const setup=[
    ['role','Who are you?',G.roles],['background','What’s your background?',G.backgrounds],
    ['goal','What’s your ambition?',G.goals],['seed','Choose your town plan',[
      {name:'Mill district',desc:'Reopen the cinema near the old mill. The park sits across Main Street.'},
      {name:'Garden district',desc:'A park beside the mill. The cinema moves closer to the shops.'}
    ]]
  ];
  const panels=tycoonPanels({G,icon,esc,fmt,money,date,months,button,primary,title,text,list,stats,progress,item,find});
  const workshop=blockWorkshop({G,button,primary,title,text,stats,esc,fmt,money,date,find});
  function start(){
    let work=null;
    if(document.querySelector('#riverwalk'))return;
    let bytes=null,file=null,state=null,warning='',recover=false;
    let config={role:0,background:0,goal:0,seed:0};
    let screen='setup',stage=0,id=null,draft=null,before=false,opening=0,finish=false;
    let selection=null,period=0,notice='';
    try{
      bytes=localStorage.getItem(key);
      if(bytes!==null){
        const raw=JSON.parse(bytes);
        if(![1,2,3].includes(raw?.v)||!Array.isArray(raw.actions)||!Number.isInteger(raw.report)||raw.report<0)throw Error();
        // The prefix replays under the original rules, even after later upgrades.
        // Reading a save alone never writes to storage.
        if(raw.v===1){raw.v=2;raw.legacyCount=raw.actions.length;}
        if(!Number.isSafeInteger(raw.legacyCount)||raw.legacyCount<0||raw.legacyCount>raw.actions.length)throw Error();
        if(raw.v===3?!workshop.valid(raw.blocks):raw.actions.some(a=>a?.type==='block'))throw Error();
        state=G.replay(raw.config,raw.actions,raw.legacyCount);
        if(raw.report>state.openings.length)throw Error();
        file=raw;config={...raw.config};
        screen=file.report?'opening':'map';
        if(file.report){opening=state.openings.length-file.report;id=state.openings[opening].id;}
      }
    }catch{
      screen='warning';recover=bytes!==null;state=null;
      warning=recover?'This career could not be read. Your original save is untouched.':'Local saves are unavailable. Allow storage and reopen the game.';
    }
    const editing=()=>screen==='design'||screen==='preview'||screen==='block';
    function world(){
      const c=ENGINE.newGame(2027),projects=state?.projects||[];
      const show=editing()||before;
      const visible=show?projects.filter(p=>p.id!==id):projects;
      if(editing()&&!before){
        const old=projects.find(p=>p.id===id);
        const view=screen==='block'?G.quote(state,work.draft):screen==='design'?{...draft,tier:1,path:null}:{...old};
        if(screen==='preview'){
          if(selection.type==='add')view.features=[...old.features,selection.feature];
          else{view.path=selection.path;view.tier=old.tier+1;}
        }
        if(screen!=='block'||view.study)visible.push({...view,remaining:0});
      }
      if(editing()&&before)visible.push(...projects.filter(p=>p.id===id));
      c.tycoon={seed:config.seed,layout:G.layoutFor(config.seed),projects:visible,population:state?.population??5200};
      return c;
    }
    const season=()=>Math.floor((((state?.month||0)+9)%12)/3);
    const previous=launch.campaign;
    launch.story={season:season(),site:id,mount};
    launch.campaign=world;
    try{launch.click();}finally{launch.campaign=previous;}
    function mount(api){
      const {dialog,canvas}=api;
      dialog.dataset.tycoon='true';
      dialog.setAttribute('aria-label','Town Tycoon');
      dialog.removeAttribute('aria-labelledby');
      const hud=document.createElement('div');
      hud.className='tt';dialog.append(hud);
      const project=i=>state?.projects.find(p=>p.id===i);
      let raf,visual,focused=id;
      dialog.addEventListener('close',()=>{
        cancelAnimationFrame(raf);
        if(location.hash==='#tycoon')history.replaceState(null,'',location.pathname+location.search);
        play.focus({preventScroll:true});
      },{once:true});
      function store(next,settled){
        try{
          const committed=settled??G.replay(next.config,next.actions,next.legacyCount);
          if(localStorage.getItem(key)!==bytes)throw Error();
          if(recover)localStorage.setItem(key+'.recovery.'+Date.now(),bytes);
          const encoded=JSON.stringify(next);
          localStorage.setItem(key,encoded);
          bytes=encoded;file=next;state=committed;recover=false;
          return true;
        }catch{
          screen='warning';recover=false;
          warning='The save changed in another tab or storage is full. I left the last save in place. Close this view and reopen your career.';
          return false;
        }
      }
      function commit(action,destination){
        const updated=G.step(state,action);
        const next=action.type==='block'?{...file,v:3,blocks:file.blocks||[]}:file;
        if(store({...next,actions:[...file.actions,action]},updated))screen=destination;
      }
      function download(){
        try{
          const payload={build:MP_BUILD.commit,career:file,ledger:state.history};
          const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
          const a=document.createElement('a');
          a.download='Town-Tycoon-Month-'+state.month+'.json';a.href=url;
          dialog.append(a);a.click();a.remove();
          setTimeout(()=>URL.revokeObjectURL(url),30000);
        }catch{notice='This browser could not export the career.';draw();}
      }
      function advance(){
        const next={...file,actions:[...file.actions,{type:'advance'}]};
        const updated=G.step(state,{type:'advance'});
        next.report=updated.openings.length;
        const reached=!state.won&&updated.won;
        if(!store(next,updated))return;
        finish=reached;opening=0;
        if(next.report){id=state.openings[0].id;screen='opening';}
        else{screen=finish?'goal':'map';id=null;}
      }
      function markers(){
        if(screen!=='map'||dialog.dataset.fallback)return;
        const pins=[...hud.querySelectorAll('.ttPin')];
        const sheet=hud.querySelector('.ttSheet');
        function tick(){
          const w=canvas.clientWidth,limit=sheet.offsetTop,seen=[];
          for(const pin of pins){
            const xy=api.project(pin.dataset.site);
            const [x,y]=xy||[-1,-1];
            const hide=x<24||x>w-24||y<135||y>limit-6||seen.some(([a,b])=>Math.hypot(a-x,b-y)<48);
            pin.hidden=hide;
            if(!hide){seen.push(xy);pin.style.left=x+'px';pin.style.top=(y-5)+'px';}
          }
          raf=requestAnimationFrame(tick);
        }
        tick();
      }
      function refresh(){
        // The renderer reuses the geometry when only street activity changes.
        const key=JSON.stringify([config.seed,state?.population,state?.projects.map(p=>
          [p.id,p.concept,p.features,p.tier,p.path,!!p.remaining,p.customers,p.block]),
          editing()&&!before?(screen==='block'?work.draft.block:screen==='preview'?selection:[id,draft.concept,draft.features]):before&&!editing()?id:null]);
        if(visual!==undefined&&visual!==key)api.refresh(world());
        visual=key;
        api.season(season());
        const target=['visit','design','opening','preview','grow','operate','block'].includes(screen)?id:null;
        const floors=screen==='block'?work.draft.block.floors:target&&project(target)?.block?.floors;
        const focusKey=floors?target+':'+floors:target;
        if(focusKey!==focused){api.focus(target,floors);focused=focusKey;}
      }
      function goalText(){
        const goal=G.goals[config.goal],value=state[goal.key];
        const format=goal.key==='income'?money:fmt;
        return (state.won?'Achieved · ':'')+goal.name+' · '+format(value)+' / '+format(goal.target);
      }
      function goalBar(goal){
        const start=G.replay(config,[])[goal.key];
        return progress(state.won?1:(state[goal.key]-start)/(goal.target-start));
      }
      function results(p){
        if(p.block)return workshop.report(p);
        const home=find(p.id).concepts[p.concept].kind==='homes';
        return stats([[home?'Leases':'Visits',fmt(p.customers)],['Revenue',money(p.revenue)],['Net / mo',money(p.profit)]])+
          text(p.reason,'ttMuted')+text(p.tip,'ttTip')+
          text(money(p.expenses)+' operating costs · '+fmt(p.visitors)+' tourist visits · '+fmt(p.residents)+' residents supported','ttMuted');
      }
      function draw(){
        cancelAnimationFrame(raf);
        refresh();
        let body='',foot='',extra='',fixed='',short=false;
        const current=project(id),site=find(id),fallback=!!dialog.dataset.fallback;
        const traffic=state&&api.traffic?.(state);
        const town=button('town','Town'),back=button('back','Back');
        const exit=button('exit',icon('exit'),'','aria-label="Exit tycoon"');
        const header='<div class="ttHead"><div><span>'+(state?date(state.month):'TOWN TYCOON')+'</span><strong>Millbrooke</strong></div>'+
          (state?(screen==='map'?button('finance','<div><em>Treasury ›</em><b>'+money(state.cash)+'</b></div>','ttCash'):'<div><em>Treasury</em><b>'+money(state.cash)+'</b></div>')+(screen==='map'?button('goal',icon('award'),'','aria-label="Career progress"'):''):'')+exit+'</div>';
        if(screen==='warning'){
          body=title('Career on hold','Save protected')+text(warning);
          foot=button('exit','Exit')+(recover?primary('reset','Start over'):'');
        }else if(screen==='setup'){
          const [field,prompt,options]=setup[stage];
          body=title('New career  /  '+(stage+1)+' of 4',prompt)+
            list(options.map((opt,i)=>item('select:'+i,opt.name,opt.desc,'',config[field]===i)).join(''));
          if(stage===3)body+=text(G.roles[config.role].name+' · '+G.backgrounds[config.background].name+' · '+G.goals[config.goal].name,'ttTip');
          foot=(stage?back:button('exit','Exit'))+(stage===3?primary('start','Begin career'):primary('next','Continue '+icon('next')));
        }else if(screen==='map'){
          body=panels.map(state,goalText(),goalBar(G.goals[config.goal]),fallback);
          foot=button('intel','Town news')+primary('advance','Next month '+icon('next'));
          if(!fallback)extra=G.sites.map(o=>{
            const p=project(o.id);
            return button('visit:'+o.id,icon(o.id)+(p?'<i>'+(p.remaining?p.remaining+'m':p.tier)+'</i>':''),'ttPin '+(p?p.remaining?'building':'built':''),
              'data-site="'+o.id+'" aria-label="Visit '+esc(o.name)+'"');
          }).join('');
        }else if(screen==='sites'||screen==='portfolio'){
          const owned=screen==='portfolio';
          body=title(owned?'Portfolio':'Explore town',owned?'Your investments':'Choose a site');
          if(owned)body+=stats([['Invested',money(state.projects.reduce((a,p)=>a+p.invested,0))],['Last net',money(state.income)],['Operating',state.projects.filter(p=>!p.remaining).length+' / 5']]);
          body+=list(G.sites.map(o=>{
            const p=project(o.id);
            if(!p&&owned)return '';
            return item('visit:'+o.id,p?p.name:o.name,p?o.name+' · '+(p.remaining?'Opens in '+months(p.remaining):p.block?p.study.occupied+' leased · '+p.study.shops+' shops':'Level '+p.tier+' · '+fmt(p.customers)+(o.concepts[p.concept].kind==='homes'?' leases':' visits')):o.desc,
              p?(p.remaining?'Building':money(p.profit)):'',null,o.id);
          }).join(''));
          if(owned&&!state.projects.length)body+=text('Your first investment will appear here as soon as construction starts.');
          foot=town+(owned?primary('finance','Cash flow'):'');
        }else if(screen==='visit'||screen==='opening'){
          short=true;
          const p=current;
          if(screen==='opening'){
            body=title((p.level>1?'Reopening':'Grand opening')+'  /  '+date(state.month),p.name)+text('“'+p.review+'”','ttNews')+results(p)+text(p.block?'Visit the block to manage it or test a redesign.':p.tier>1?'Level '+p.tier+' · '+G.track(p,p.path)[p.tier-2].name:'Visit the site to manage pricing, staff or upgrades.','ttMuted');
            foot=primary('town',file.report>1?'Next opening':finish?'Goal achieved':'Back to town');
          }else if(p?.remaining){
            body=title('Under construction',p.name)+text('Opens in '+months(p.remaining)+' · '+date(state.month+p.remaining))+progress(1-p.remaining/p.months)+text('You can invest elsewhere while the crew works.','ttMuted');
            foot=town+primary('advance','Next month');
          }else if(p){
            if(p.block){
              body=title(site.name+' / Mixed use',p.name)+workshop.report(p)+
                text(money(p.invested)+' invested · '+money(p.earnings)+' lifetime net','ttMuted');
              foot=town+button('operate','Manage')+(MP_BUILD.flags.blockWorkshop?primary('block','Redesign'):'');
            }else{
              body=panels.venue(state,p,traffic);
              foot=town+button('operate','Manage')+primary('grow','Improve');
            }
          }else{
            const low=Math.min(...site.concepts.map((_,concept)=>G.quote(state,{type:'build',id,concept,audience:0,features:[]}).cost));
            body=title('Investment opportunity',site.name)+text(site.desc)+
              text('Within walking distance · '+G.nearby(id,config.seed).map(n=>project(n)?.name||find(n).name).join(', '),'ttTip')+
              text('Projects from '+money(low),'ttMuted');
            if(MP_BUILD.flags.blockWorkshop&&workshop.eligible(id)){
              body+=item('block','Design a block','Mix homes and shops. Test a year before investing.','›',null,'town');
            }
            foot=town+primary('design','Design project');
          }
        }else if(screen==='block'){
          ({body,foot,short=false,fixed=''}=workshop.panel(work,state,file.blocks||[]));
        }else if(screen==='design'){
          short=true;
          const q=G.quote(state,draft),concept=site.concepts[draft.concept];
          const headings=['Choose a concept','Add features','Who is it for?','Ready to break ground?'];
          body=title(site.name+'  /  '+(stage+1)+' of 4',headings[stage]);
          if(stage<3){
            const options=[site.concepts,site.features,G.audiences][stage];
            body+=list(options.map((o,i)=>{
              const selected=[draft.concept===i,draft.features.includes(i),draft.audience===i][stage];
              return item('select:'+i,o.name,o.desc,stage===1?(current?.features.includes(i)?'Owned':money(o.cost)):'',selected);
            }).join(''));
            if(stage===1)body+=text('Two new features add a month. Discounts apply to the total.','ttMuted');
          }else{
            body+='<label>Project name<input maxlength="50" placeholder="'+esc(concept.name)+'" value="'+esc(draft.name)+'"></label>'+
              text([concept.name,G.audiences[draft.audience].name,...draft.features.map(i=>site.features[i].name)].join(' · '))+
              (q.months?stats([['Opens',date(state.month+q.months)],['Cash left',money(state.cash-q.cost)],['Upkeep / mo',money(q.expenses)]]):'')+
              text(current?'The site closes during renovation.':'');
          }
          fixed='<div class="ttQuote">'+(q.months?'<span>'+months(q.months)+'</span><strong>'+money(q.cost)+'</strong> total':'')+
            (q.error?text(q.error,'ttLoss'):text(q.hint+(q.profit<0?' · Risk of loss':''),q.profit<0?'ttLoss':'ttMuted'))+'</div>';
          foot=back+(stage===3?primary('build','Invest '+money(q.cost),!!q.error):primary('next',['Features','Audience','Review'][stage]));
        }else if(screen==='research'){
          body=title('Research  /  '+state.points+' points','Town improvements')+text('Earn '+(config.role===2?'2 points':'1 point')+' each month with an open site. Benefits apply across town.','ttMuted')+
            list(G.research.map((r,i)=>item('tech:'+i,r.name,r.desc,state.unlocked.includes(i)?'Active':r.cost+' pts')).join(''));
          foot=town;
        }else if(screen==='tech'){
          const r=G.research[stage],owned=state.unlocked.includes(stage),shortBy=r.cost-state.points;
          body=title('Research  /  '+state.points+' available',r.name)+text(r.desc)+text(owned?'Already active.':shortBy>0?'Earn '+shortBy+' more points while your sites operate.':'Takes effect on your next eligible project or operating month.','ttTip');
          foot=button('research','Back')+(owned?'':primary('unlock','Spend '+r.cost+' pts',shortBy>0));
        }else if(screen==='intel'){
          body=title(date(state.month),'Town news')+
            stats([['Residents',fmt(state.population)],['Tourists',fmt(state.visitors)],['Last net',money(state.income)]])+
            panels.dispatch(state)+state.news.filter(n=>!state.history.at(-1)?.eventResult||!n.startsWith(state.history.at(-1).eventResult.name+' · ')).map(n=>text(n,'ttNews')).join('')+
            (state.projects.length?list(state.projects.map(p=>item('visit:'+p.id,p.name,p.remaining?'Opens in '+months(p.remaining):p.tip,p.remaining?'':money(p.profit))).join('')):
              text('The cinema is dark and the mill stands empty. Visit a site to see what the neighborhood needs.'))+
            text('Families are busiest in summer. Students return in September. Tourist demand slows in winter.','ttTip');
          foot=town+primary('sites','Explore sites');
        }else if(screen==='goal'){
          const goal=G.goals[config.goal];
          body=title(state.won?'Goal achieved':'Career progress',goal.name)+text(goal.desc)+goalBar(goal)+text(goalText(),'ttMuted')+
            list([G.roles[config.role],G.backgrounds[config.background],setup[3][2][config.seed%2?1:0]].map(r=>text(r.name+' · '+r.desc,'ttTip')).join(''))+
            text('Autosaved on this device. You can keep playing after reaching your goal.','ttMuted');
          foot=button('reset','New career')+button('history','History')+primary('town','Continue');
        }else if(panels[screen]){
          ({body,foot,short=false,fixed=''}=panels[screen]({state,p:current,selection,period,traffic,file,notice}));
        }else if(screen==='reset'){
          body=title('New career','Start over?')+text(recover?'A backup of the unreadable career will stay on this device.':'Starting a new career replaces your current Tycoon town when you finish setup. Your other game modes are separate.');
          foot=button('cancel','Cancel')+primary('new','New career');
        }
        if(screen==='visit'&&id==='cinema'&&document.getElementById('playCinema')){
          body+=item('cinema','Cinema Tycoon','Design a full theater in a separate career. Your town stays here.','›',null,'cinema');
        }
        if(!fallback&&!(screen==='block'&&work.view!=='edit')&&(editing()||(['visit','opening'].includes(screen)&&current&&!current.remaining))){
          extra=button('compare',before?(editing()?'See preview':'See today'):(editing()?'See current':'See original'),'ttCompare');
        }
        if(fallback)extra='<div class="ttStage">3D unavailable · Site list active</div>';
        hud.innerHTML=header+extra+'<div data-screen="'+screen+'" class="ttSheet'+(short?' ttShort':'')+'"><div class="ttScroll">'+body+'</div>'+fixed+'<div class="ttFoot">'+foot+'</div></div>';
        markers();
      }
      hud.oninput=e=>{
        if(!editing()||!e.target.matches('input'))return;
        if(screen!=='block')draft.name=e.target.value;
        else if(work.view==='book')work.label=e.target.value;
        else work.draft.name=e.target.value;
      };
      hud.onclick=e=>{
        const hit=e.target.closest('[data-tt]');
        if(!hit||hit.disabled)return;
        const [cmd,arg]=hit.dataset.tt.split(':'),i=Number(arg);
        if(cmd==='exit')return dialog.close();
        if(cmd==='cinema'){
          dialog.addEventListener('close',()=>document.getElementById('playCinema')?.click(),{once:true});
          return dialog.close();
        }
        if(cmd==='compare'){before=!before;draw();return;}
        before=false;notice='';
        if(cmd==='export')return download();
        if(cmd==='block'&&MP_BUILD.flags.blockWorkshop){
          work=workshop.start(id,project(id));screen='block';
        }else if(screen==='block'&&cmd.startsWith('bw')){
          if(cmd==='bwBuild'){
            if(!G.quote(state,work.draft).error)commit(work.draft,'visit');
          }else{
            const rows=workshop.handle(work,cmd,i,file.blocks||[]);
            if(rows&&workshop.valid(rows))store({...file,v:3,blocks:rows},state);
          }
        }else if(cmd==='select'){
          if(screen==='setup'){
            config[setup[stage][0]]=i;
            if(stage===3)focused='layout';
          }else if(stage===0)draft.concept=i;
          else if(stage===1)draft.features=draft.features.includes(i)?draft.features.filter(v=>v!==i):[...draft.features,i];
          else draft.audience=i;
        }else if(cmd==='start'){
          if(store({v:2,legacyCount:0,config,actions:[],report:0}))screen='map';
        }else if(cmd==='next')stage++;
        else if(cmd==='back'){
          if(stage)stage--;else screen='visit';
        }else if(cmd==='visit'){
          id=arg;screen='visit';
        }else if(cmd==='design'){
          if(project(id))return;
          draft={type:'build',id,concept:0,audience:0,features:[],name:''};
          screen='design';stage=0;
        }else if(cmd==='build'){
          if(!G.quote(state,draft).error)commit(draft,'visit');
        }else if(cmd==='tech'){screen='tech';stage=i;}
        else if(cmd==='unlock'){
          commit({type:'research',index:stage},'research');
        }else if(cmd==='grow')screen='grow';
        else if(cmd==='path'||cmd==='add'){
          selection=cmd==='path'?{type:'upgrade',id,path:i}:{type:'add',id,feature:i};
          screen='preview';
        }else if(cmd==='confirm'){
          if(!G.quote(state,selection).error)commit(selection,'visit');
        }else if(cmd==='operate'){
          const {price,staff,audience}=project(id);
          selection={type:'operate',id,price,staff,audience};screen='operate';
        }else if(['staff','price','audience'].includes(cmd))selection[cmd]=i;
        else if(cmd==='apply')commit(selection,'visit');
        else if(cmd==='event'){selection={type:'event',index:i};screen='event';}
        else if(cmd==='book')commit(selection,'map');
        else if(cmd==='finance'){period=state.history.length-1;screen='finance';}
        else if(cmd==='period')period=i;
        else if(cmd==='advance')advance();
        else if(cmd==='town'){
          if(screen==='opening'){
            if(store({...file,report:file.report-1})){
              if(file.report)id=state.openings[++opening].id;
              else screen=finish?'goal':'map';
            }
          }else screen='map';
        }else if(cmd==='cancel')screen=recover?'warning':'goal';
        else if(cmd==='new'){
          config={role:0,background:0,goal:0,seed:0};stage=0;state=null;screen='setup';id=null;finish=false;
        }else if(['sites','research','portfolio','intel','goal','reset','history','population','events'].includes(cmd))screen=cmd;
        draw();
      };
      canvas.addEventListener('webglcontextlost',draw);
      draw();
    }
  }
  play.onclick=start;
  const route=()=>{if(location.hash==='#tycoon')start();};
  window.addEventListener('hashchange',route);
  window.addEventListener('load',route,{once:true});
})();
