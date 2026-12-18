(()=>{
  if(!MP_BUILD.flags.seasons||!MP_BUILD.flags.riverwalk||!MP_BUILD.flags.livingTown)return;
  const G=SEASONS,key='masterplan.dev.seasons.v1',launch=document.getElementById('visitRiver');
  const play=document.createElement('button');
  play.className='btn gold';play.id='playSeasons';
  play.textContent='Play Four Seasons · 30 min';
  launch.before(play);
  const money=n=>(n<0?'−':'')+'$'+Math.abs(n)+'K';
  const price=n=>n===0?'Free':n<0?'+'+money(-n):money(n);
  const plus=n=>n>0?'+'+n:String(n).replace('-','−');
  const button=(id,name,cls='',off=false)=>`<button type="button" data-do="${id}" class="${cls}" ${off?'disabled':''}>${name}</button>`;
  const art=role=>{
    const shapes={
      workshop:'M2 29V14l10-6v6l9-6v6l5-3V3h4v26H2M7 20h4v4H7zm10 0h4v4h-4z',
      homes:'M6 29V6h20v23M3 6h26M11 12h2m6 0h2m-10 6h2m6 0h2m-7 11v-5h4v5',
      park:'M4 29h25M13 29V14m-5 2 5 4 6-6M7 22C-4 17 6 7 8 8Q13-3 19 8Q31 16 19 22M22 26h7',
      bridge:'M2 24h28M4 24V8m24 16V8M4 10q12 20 24 0M10 17v7m12-7v7',
      civic:'M2 11l14-8 14 8zM4 28h24M7 15v9m6-9v9m6-9v9m6-9v9',
      mixed:'M5 29V16m22 13V16M3 15l3-9h20l3 9q-3 5-7 0-6 5-12 0-4 5-7 0M12 29v-7h8v7M3 29h26',
      none:'M16 3a13 13 0 1 0 .01 0M10 22l4-9 9-4-4 9z'
    };
    return `<svg aria-hidden="true" width="29" height="29" viewBox="0 0 32 32"><path d="${shapes[role]||shapes[{green:'park',plaza:'civic',shop:'mixed'}[role]]||shapes.none}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  };
  function start(){
    if(document.querySelector('#riverwalk'))return;
    let bytes=null,file,s,warning='',unreadable=false;
    try{
      bytes=localStorage.getItem(key);
      file=bytes===null?{actions:[],report:false}:JSON.parse(bytes);
      if(typeof file.report!=='boolean'||file.report&&!file.actions.length)throw Error();
      s=G.replay(file.actions,file.promises);
    }catch{
      unreadable=bytes!==null;
      warning='The seasonal save could not be opened. It has been left untouched.';
      file={actions:[],report:false};s=G.replay([]);
    }
    const previous=launch.campaign;
    launch.story={season:Math.min(15,s.log.length-Number(file.report))%4,site:null,mount};
    launch.campaign=()=>G.town(s);
    try{launch.click();}finally{launch.campaign=previous;}
    function mount(api){
      const {dialog,canvas}=api;
      const hud=document.createElement('div');hud.className='seasonUI';
      dialog.append(hud);
      const home=()=>file.report?'paper':s.log.length===16?'election':'map';
      const moves=[...dialog.querySelectorAll('[data-move]')];
      let screen=home(),back=screen,roamBack=screen,guest=0,pick=-1,extra=0,visual='',raf;
      const turn=()=>Math.min(15,s.log.length-Number(file.report));
      const story=()=>seasonCard(turn(),s.picks);
      function write(next){
        if(warning)return false;
        try{
          const state=G.replay(next.actions,next.promises);
          if(localStorage.getItem(key)!==bytes)throw Error();
          const saved=JSON.stringify(next);
          localStorage.setItem(key,saved);
          bytes=saved;file=next;s=state;return true;
        }catch{
          warning='Could not save. Check storage or close other tabs, then reopen. Your last choice was not applied.';
          return false;
        }
      }
      function redraw(state,signature){
        if(signature===visual)return;
        visual=signature;api.refresh(G.town(state));
      }
      const close=()=>dialog.close();
      const roam=label=>dialog.dataset.fallback?'':button('roam',label);
      dialog.addEventListener('close',()=>{
        cancelAnimationFrame(raf);
        if(location.hash==='#seasons')history.replaceState(null,'',location.pathname+location.search);
        play.focus({preventScroll:true});
      },{once:true});
      const stats=(o)=>[['jobs',o.jobs],['homes',o.homes],['charm',o.charm],['trust',o.trust]].filter(([,n])=>n)
        .map(([label,n])=>`<span class="${n<0?'neg':'pos'}">${plus(n)} ${label}</span>`).join('');
      function draw(){
        const t=turn(),card=story(),where=G.sites[card.site],entry=s.log.at(-1),over=screen==='election';
        const town=warning?'':button('record','Record'),exit=button('exit','Exit');
        const top=`<div class="stTop"><div><small>${G.date(t)} · ${t+1}/16</small><strong>Millbrooke</strong></div>${town}${exit}</div>
          <div class="stStrip">${money(s.cash)} reserve <i></i> ${s.trust}% trust</div>`;
        let body='',actions='';
        const heading=(name,h)=>`<small>${name}</small><h2>${h}</h2>`;
        if(warning&&screen!=='reset'){
          redraw(s,'');
          body=heading('Four Seasons','Play paused')+'<p>'+warning+'</p>';actions=unreadable?button('reset','Start over')+exit:exit;
        }else if(screen==='map'){
          body=heading(t?'From '+where:'Pennsylvania · Your first day',t?card.title:'The mill has stood empty for 20 years.');
          body+=`<p>${t?card.speaker.split(' · ')[0]+' wants a word.':"You have four years to bring this town back. Start with the key to the Old Mill."}</p>`;
          if(s.promise){
            body+='<small>'+s.promise[1]+' · '+G.promiseText(s.promise)+' · '+G.promiseProgress(s,s.promise)+'/'+s.promise[4]+'</small>';
          }else if(t%4===0){
            body+=button('invite','Two neighbors want your word ›','deal');
          }
          actions=roam('Explore')+button('meet',t?'Meet '+card.speaker.split(' ')[0]:'Visit the mill','main');
        }else if(screen==='invite'){
          const options=G.invitations[t/4],p=options[guest];
          body=heading(G.sites[p[0]],p[1]+' asks for a promise')+`<p class="quote">“${p[2]}”</p>
            <b>${G.promiseText(p)}</b><p>Keep your word for +4 trust. Break it and lose 5. You can promise one neighbor or neither.</p>`+
            button('other','Hear from '+options[1-guest][1],'deal');
          actions=button('map','Later')+button('pledge','I promise','main');
        }else if(screen==='meet'){
          body=heading(where,card.title)+`<p class="quote">“${card.quote}”</p><b>${card.speaker}</b><div class="stChoices">`;
          card.options.forEach((o,i)=>{body+=button('see'+i,art(o.role)+'<strong>'+o.name+'</strong><small>'+price(o.cost)+'</small>');});
          body+='</div>';
          actions=button('map','Town')+button('see0','Compare options','main');
        }else if(screen==='preview'){
          const o=card.options[pick],term=G.deal(o),cost=o.cost+(extra?term[2]:0);
          const n={...o,jobs:o.jobs+(extra?term[3]:0),charm:o.charm+(extra?term[5]:0),trust:o.trust+(extra?term[6]:0)};
          body=`<div class="stFlip">${button('prev','‹<span class="stBlind">Previous</span>')}<div>${heading('Option '+(pick+1)+' of 3 · '+price(cost),o.name)}</div>${button('next','›<span class="stBlind">Next</span>')}</div>
          <p>${o.detail}</p><div class="stStats">${stats(n)}</div>`;
          if(o.role==='none'&&![8,14].includes(t))body+='<small>Community decision · Existing site retained</small>';
          if(term&&!s.used){
            body+=button('deal',extra?'✓ '+term[1]+' +'+money(term[2]):'Negotiate · '+term[0]+' +'+money(term[2]),'deal');
            if(extra)body+='<small>Uses your negotiation for this year. Tap again to remove.</small>';
          }
          if(cost<=s.cash){
            const future=G.step(s,[pick,extra]);
            body+='<small>Next reserve '+money(future.cash)+' after '+money(future.log.at(-1).revenue)+' income</small>';
          }
          if(cost>s.cash)body+='<p>Short by '+money(cost-s.cash)+'. Try another offer.</p>';
          actions=button('meet','Back')+button('choose','Choose · '+price(cost),'main',cost>s.cash);
        }else if(screen==='paper'){
          body='<div class="stMast">The Millbrooke Courier</div>'+heading(G.date(t)+' · '+where,entry.o.name)+`<p class="quote">${entry.o.result}</p>`+
            (entry.term?'<p>'+entry.term[1]+'</p>':'')+entry.news.map(n=>'<p>'+n+'</p>').join('')+
            `<div class="stStats">${stats(entry)}</div><small>Town income +${money(entry.revenue)} · Saved</small>`;
          actions=roam('Explore')+button('advance',t===15?'Election night':G.date(t+1)+' ›','main');
        }else if(screen==='record'){
          body=heading('Town record',G.identity(s))+`<p>${s.jobs} jobs · ${s.homes} homes · ${s.charm} charm</p>
            <p>Overcome a six-point deficit and win 50% of the vote by winter 2030. Trust, jobs, homes, charm and reserves all count. Each season brings $35K plus $1K per ten jobs.</p>
            <p>Each winter, trust falls if jobs exceed twice the new homes by over 35 or reserves fall below $90K. Reach 60 charm for a holiday boost.</p>`;
          body+=s.log.map((e,i)=>`<p><b>${G.date(i)} · ${e.o.name}</b><br>${e.o.result} ${e.news.join(' ')}</p>`).reverse().join('');
          actions=button('reset','Start over')+button('return','Return','main');
        }else if(screen==='reset'){
          body=heading('Start over?','Leave this Millbrooke?')+'<p>This replaces only your Four Seasons story. Your planning game stays safe.</p>';
          actions=button('return','Cancel')+button('confirm','New story','main');
        }else if(over){
          const vote=G.election(s);
          body=heading('Election night · 2030',vote.share+'% · '+(vote.share>=50?'Reelected':'A new mayor'))+
            `<p class="quote">${G.identity(s)}. ${s.jobs} jobs and ${s.homes} new homes.</p><p>How your record moved the vote from 50%.</p><div class="stStats">${vote.parts.map(([k,v])=>'<span>'+k+' '+plus(v)+'</span>').join('')}</div>`;
          actions=button('reset','Replay')+roam('Visit your town');
        }else{
          actions=button('aerial','Aerial')+button('street','Main St')+button('park','Mill')+button('return','Back','main');
        }
        hud.innerHTML=top+(screen==='map'&&!warning?button('meet',where,'stPin'):'')+
          `<div class="stPanel ${screen}"><div class="stPage" aria-live="polite">${dialog.dataset.fallback?'<small>3D unavailable · Story mode</small>':''}${body}</div><div class="stActions">${actions}</div></div>`;
        if(screen==='roam')hud.querySelector('.stPage').append(...moves);
        hud.dataset.page=screen;
        const pin=hud.querySelector('.stPin');
        cancelAnimationFrame(raf);
        if(pin){
          function track(){
            const pos=api.project(card.site);
            pin.hidden=!pos||pos[1]<150||pos[1]>hud.querySelector('.stPanel').offsetTop;
            if(!pin.hidden){
              pin.style.left=Math.max(pin.offsetWidth/2+5,Math.min(canvas.clientWidth-pin.offsetWidth/2-5,pos[0]))+'px';pin.style.top=pos[1]+'px';
            }
            raf=requestAnimationFrame(track);
          }
          track();
        }
      }
      hud.onclick=e=>{
        const action=e.target.closest('[data-do]')?.dataset.do;
        if(!action)return;
        const card=story();
        if(action==='exit')return close();
        if(action==='record'){if(!['record','reset'].includes(screen))back=screen;screen='record';}
        if(action==='roam'){roamBack=screen;screen='roam';api.focus(null);}
        if(action==='return'){
          const leaving=screen;
          screen=leaving==='roam'?roamBack:back;
          if(leaving==='roam')api.focus(screen==='map'||screen==='election'?null:card.site);
        }
        if(['aerial','street','park'].includes(action))return api.walk(action);
        if(action==='invite'||action==='other'){
          screen='invite';guest=action==='invite'?0:1-guest;
          api.focus(G.invitations[turn()/4][guest][0]);
        }
        if(action==='pledge'&&screen==='invite'&&turn()%4===0&&!s.promise){
          const promises=Array.from({length:turn()/4},(_,i)=>file.promises?.[i]??null);
          if(write({...file,promises:[...promises,guest]})){screen='map';api.focus(null);}
        }
        if(action==='map'){screen='map';api.focus(null);}
        if(action==='meet'){screen='meet';api.focus(card.site);redraw(s,'');}
        if(action.startsWith('see')||action==='prev'||action==='next'||action==='deal'){
          screen='preview';
          if(action==='deal')extra=1-extra;
          else{extra=0;pick=action.startsWith('see')?Number(action.slice(3)):(pick+(action==='next'?1:2))%3;}
          const o=card.options[pick];
          if(o.role!=='none'||[8,14].includes(turn())){
            const preview=G.step({...s,cash:10000},[pick,extra]);
            redraw(preview,pick+'-'+extra);
          }
        }
        if(action==='choose'&&screen==='preview'&&write({...file,actions:[...file.actions,[pick,extra]],report:true})){
          visual='';screen='paper';api.focus(card.site);
        }
        if(action==='advance'&&write({...file,report:false})){
          screen=home();api.season(turn()%4);api.focus(null);
        }
        if(action==='reset'){if(screen!=='record')back=screen;screen='reset';}
        if(action==='confirm'&&screen==='reset'&&unreadable){
          // Preserve unreadable bytes locally before replacing the story.
          try{localStorage.setItem(key+'.recovery.'+Date.now(),bytes);warning='';unreadable=false;}
          catch{screen='map';draw();return;}
        }
        if(action==='confirm'&&screen==='reset'&&write({actions:[],report:false})){
          screen='map';api.refresh(G.town(s));visual='';api.season(0);api.focus(null);
        }
        if(warning&&action==='confirm')screen='map';
        draw();
        if(action==='advance'&&screen==='map'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
          const banner=document.createElement('div');
          banner.className='stSeason';
          banner.textContent=G.date(turn());
          hud.append(banner);
          banner.addEventListener('animationend',()=>banner.remove(),{once:true});
        }
      };
      canvas.addEventListener('webglcontextlost',()=>{
        if(screen==='roam')screen=roamBack;
        draw();
      });
      if(file.report)api.focus(story().site);
      draw();
    }
  }
  play.onclick=start;
  function route(){if(location.hash==='#seasons')start();}
  window.addEventListener('hashchange',route);
  window.addEventListener('load',route,{once:true});
})();
