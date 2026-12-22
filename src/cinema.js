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
  const views=['street','hall','lobby','plan','seat'],colors=['Garnet','Peacock','Violet','Brass'];
  const starter=()=>({...K.defaults,isolation:1,rooms:[K.room()]});
  const presets=[
    ['Picture house','A single forty-seat screening room.',{}],
    ['Matinee club','Three 40-seat rooms, arcade and twin counters.',{rooms:Array.from({length:3},()=>K.room()),isolation:1,facade:1,power:1,counter:1,ticketing:1,attraction:1,parking:1,menu:1}],
    ['Main hall','One room, 120 seats, one projector.',{rooms:[{...K.room(),width:40,depth:68,height:22,rows:10,cols:12,screen:26,projector:1}],projector:1}],
    ['Screen test','Three identical 40-seat rooms. Compare against Main hall.',{rooms:Array.from({length:3},()=>K.room())}],
    ['Regional multiplex','Ten 300-seat rooms. Includes an annex. Check the market before borrowing.',{power:1,rooms:Array.from({length:10},()=>({...K.room(),width:52,depth:90,height:20,rows:15,cols:20,screen:24}))}],
    ['Date night','Thirty-two seats with upholstered chairs and surround.',{rooms:[{...K.room(),rows:4,projector:1,sound:1,seat:1}],projector:1,sound:1,seat:1,power:1,hvac:1,lobby:1,menu:1,signage:1}]
  ];
  function fresh(){return {v:2,templates:[],actions:[],drafts:[null,null,null],focus:0,report:null};}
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
        if(f?.v===1){f.v=2;f.templates=[];}
        if(f?.v!==2||!Array.isArray(f.templates)||!f.templates.every(t=>t&&typeof t.name==='string'&&t.name.length<=30&&C.validDesign({...K.defaults,rooms:[t.room]}))||!Array.isArray(f.drafts)||f.drafts.length!==3||!f.drafts.every(draftOK)||!validSite(f.focus))throw Error();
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
      return {name:v?.name||market().building,design:v?{...v.design}:starter(),policy:{...(v?.policy||C.standard)},palette:v?.palette||0};
    }
    function change(d){
      if(draft())undo.push({design:draft().design,palette:draft().palette,policy:draft().policy,hall});
      compare=false;update(d);
    }
    // MP-126,127,129. Working copies belong to the draft. Installed rooms never
    // change until a contract is signed. Comparisons are private to this session.
    const angles={};
    let fieldKey='width';
    let hall=0,phase=0,seatRow=1,seatCol=3,zoom=1,pinned=null;
    const phases=['Shell','Layout','Seats','Screen','Optics','Audio','Light'];
    const fields=[
      ['width','depth','height'],
      ['rows','cols','pitch','rise','aisle'],
      ['seat','fabric'],
      ['screen','ratio','material'],
      ['projector','brightness'],
      ['sound','panels','volume'],
      ['light']
    ];
    const captions={
      width:'Room width',depth:'Room depth',height:'Ceiling',rows:'Rows',cols:'Seats per row',pitch:'Row spacing',rise:'Rise per row',
      aisle:'Aisles',seat:'Seat model',fabric:'Upholstery',screen:'Image width',ratio:'Aspect ratio',material:'Screen surface',
      projector:'Projector',brightness:'Lamp output',sound:'Speaker system',panels:'Acoustic treatment',volume:'Playback level',light:'House lighting',
      row:'View from row',col:'Seat number'
    };
    const choices={
      aisle:['Side','Center','Twin'],fabric:colors,ratio:['Flat 1.85','Scope 2.39','Classic 1.37'],
      material:['Matte','Silver','Woven'],light:['Amber','Ice blue','Rose','Teal'],
      ...Object.fromEntries(['seat','sound','projector','panels'].map(key=>[key,K.slots.find(o=>o.id===(key==='panels'?'isolation':key)).options.map(o=>o.name)]))
    };
    const hints=[
      'Leave room for a screen wall, exits and the last row. Every extra foot adds construction and upkeep.',
      'Try an extra row. Check legroom, the front viewing angle and whether the back row fits.',
      'Wide chairs and recliners take extra space. Try the view from a corner seat.',
      'Brightness in foot-lamberts equals lamp output times screen gain divided by image area. A wider image spreads the same light over more surface. Watch the brightness and front row angle.',
      'The lens and lamp have to cover your screen. Turn down the output to save electricity or fit a stronger projector.',
      'Compare coverage and sound bleed. Raising the volume can carry dialogue through a shared wall.',
      'Watch the screen in different house lights, then take a seat to check the view.'
    ];
    function setHall(n,tour=false){
      const r=draft().design.rooms[n];hall=n;pinned=null;zoom=1;
      seatRow=Math.floor(r.rows/2);seatCol=Math.floor((r.cols-1)/2);
      if(tour){phase=0;view=1;page='tune';}
    }
    const hallTabs=(rs,cmd,active)=>'<div class="rail">'+rs.map((r,i)=>button(cmd+':'+i,'Room '+(i+1)+'<small>'+r.rows*r.cols+' seats</small>','',false,'aria-pressed="'+(active===i)+'"')).join('')+'</div>';
    function filmList(d,p){
      return d.rooms?.map((_,i)=>p.bill?.[i]??(i%2?p.second:p.film))||[p.film,...(d.screens?[p.second]:[])];
    }
    function modifyRooms(rs,at=hall,bill){
      const d=draft(),r=rs[at],policy={...d.policy};
      if(bill){policy.bill=bill;policy.film=bill[0];policy.second=bill[1]??policy.second;}
      const design={...d.design,rooms:rs,seat:rs[0].seat,projector:rs[0].projector,sound:rs[0].sound};
      change({...d,design,policy});hall=at;
      seatRow=Math.min(seatRow,r.rows-1);seatCol=Math.min(seatCol,r.cols-1);
    }
    function replaceRoom(r){
      const rs=draft().design.rooms.slice();rs[hall]=r;modifyRooms(rs);
    }
    const fixed=(x,n=1)=>Number(x.toFixed(n));
    function knob(key,r){
      const pov=key==='row'||key==='col';
      const [min,max]=pov?[0,(key==='row'?r.rows:r.cols)-1]:K.bounds[key];
      const value=pov?(key==='row'?seatRow:seatCol):r[key];
      const unit=['width','height','depth','screen'].includes(key)?' ft':['pitch','rise'].includes(key)?' in':['brightness','volume'].includes(key)?'%':'';
      const arrow=dir=>button((dir?'inc:':'dec:')+key,dir?'+':'−','',dir?value>=max:value<=min,'aria-label="'+(dir?'Increase ':'Decrease ')+captions[key]+'"');
      return '<div class="knob"><b>'+captions[key]+'</b>'+arrow(false)+(pov?'<strong>'+fmt(value+1)+'</strong>':button('number:'+key,fmt(value)+unit,'number',false,'aria-label="Set '+captions[key]+'"'))+arrow(true)+'</div>';
    }
    function numberEntry(){
      const [min,max,step]=K.bounds[fieldKey],r=draft().design.rooms[hall];
      return {body:head('Room '+(hall+1)+' · Exact measurement',captions[fieldKey])+
        '<form><label>'+min+' to '+max+' · increments of '+step+
        '<input type="number" inputmode="numeric" step="'+step+'" min="'+min+'" max="'+max+'" value="'+r[fieldKey]+'" required></label></form>',
        foot:button('cancelNum','Cancel')+primary('applyNum','Set value')};
    }
    function optionFor(key,i){
      return key==='panels'?null:K.slots.find(o=>o.id===key)?.options[i];
    }
    function choiceStrip(key,r){
      return '<div class="select"><b>'+captions[key]+'</b><div class="tiles">'+choices[key].map((name,i)=>{
        const opt=optionFor(key,i),locked=opt&&!unlocked(opt.tech);
        const alt=K.measure({...r,[key]:i}),diff=alt.cost-K.measure(r).cost;
        const chip=key==='fabric'?'<i class="paint c'+i+'"></i>':'';
        const hint=locked?'R&D '+tech(opt.tech).cost:r[key]===i?'Fitted':diff?(diff>0?'+':'')+money(diff):'';
        return button('pick:'+key+'-'+i,chip+name+(hint?'<small>'+hint+'</small>':''),'',false,'aria-pressed="'+(r[key]===i)+'"');
      }).join('')+'</div></div>';
    }
    function projectStrip(q){
      return metrics(q)+text(q.errors[0],'err');
    }
    function rooms(){
      const d=draft(),rs=d.design.rooms,q=C.quote(s,id,d.design),r=rs[hall];
      return {body:'<div class="pair"><div>'+head('Floor plan · '+fmt(q.used)+' ft²',rs.length===1?'One auditorium':rs.length+' auditoriums')+'</div>'+
        button('undo','Undo','',!undo.length)+'</div>'+
        row(button('addRoom','+ New','',rs.length>=10)+button('duplicate','Duplicate','',rs.length>=10)+button('library','Room plans'))+
        text('Duplicate Room '+(hall+1)+' or select any room to tune it. Each has its own film and equipment.','soft')+
        rs.map((o,i)=>{
          const m=K.measure(o);
          return item('room:'+i,'Room '+(i+1)+' · '+m.seats+' seats',m.errors[0]||o.width+' × '+o.depth+' ft · '+choices.seat[o.seat]+' · '+o.screen+' ft image',money(m.cost),i===hall,'<i class="paint c'+o.fabric+'"></i>');
        }).join('')+row(button('removeRoom','Remove Room '+(hall+1),'',rs.length<2)+button('trial','Test screening'))+
        outlook(C.forecast(s,id,d.design,d.policy),true),
        strip:projectStrip(q),foot:studio+primary('room:'+hall,'Tune Room '+(hall+1)+' ›')};
    }
    function library(){
      const r=draft().design.rooms[hall];
      return {body:head('Room '+(hall+1)+'   /   '+r.rows*r.cols+' seats','Room plans')+
        '<label>Design name<input maxlength="30" aria-label="Room name" value="Studio '+r.rows*r.cols+' Mk '+(file.templates.length+1)+'"></label>'+
        primary('storeRoom','Save this room')+text('Add a copy in any district. Editing a copy keeps the original intact.','soft')+
        file.templates.map(({name,room:o},i)=>item('addTemplate:'+i,name,o.rows+' × '+o.cols+' · '+choices.seat[o.seat]+' · '+o.screen+' ft image','+ Add')).join(''),
        foot:fromGuide?primary('go:plan','Return to floor plan'):button('rooms','Floor plan')+primary('room:'+hall,'Edit room')};
    }
    function tune(){
      const d=draft(),rs=d.design.rooms,r=rs[hall],m=K.measure(r),q=C.quote(s,id,d.design),p=pinned&&K.measure(pinned),pov=view===4;
      const phasesUI='<div class="rail phases">'+phases.map((x,i)=>tab('phase:'+i,x,i===phase&&!pov)).join('')+'</div>';
      const meters=[
        ['Seats','seats',''],['Light','brightness',' fL'],['Load','kW',' kW'],['Front','angle','°'],['Picture','picture',''],['Audio','audio',''],['Comfort','comfort',''],['Room','cost','']
      ];
      const values=meters.map(([label,key,suffix])=>{
        const diff=p?fixed(m[key]-p[key]):0;
        return '<div><small>'+label+'</small><b>'+(key==='cost'?money(m[key]):fmt(fixed(m[key]))+suffix)+'</b>'+
          (p?'<small class="delta">'+(diff>0?'+':'')+fmt(diff)+'</small>':'')+'</div>';
      }).join('');
      const stageHint='<div class="telemetry">'+values+'</div>';
      const inputs=pov?knob('row',r)+knob('col',r)+text('Move through the audience or tap a chair in the room view.','soft'):
        fields[phase].map(key=>choices[key]?choiceStrip(key,r):knob(key,r)).join('')+text(hints[phase],'soft');
      const warning=m.errors[0]||q.errors[0]||m.warnings[0];
      const compareBar=row(button('pin',p?'Replace A':'Pin A')+button('swap','Swap A/B','',!p)+button('undo','Undo','',!undo.length));
      return {body:phasesUI+inputs+(m.errors.length?button('fit','Expand room to fit','wide'):'')+compareBar+
        (p?text('Deltas compare this room with your pinned version. Swap to try the other one.','soft'):'')+
        list([['Width needed',fixed(m.widthNeeded)+' ft'],['Depth needed',fixed(m.depthNeeded)+' ft'],['Ceiling needed',m.heightNeeded+' ft'],['Room area',fmt(m.area)+' ft²'],['Chair width',m.seatWidth+' in'],['Rear angle',m.rearAngle+'°'],['Image',r.screen+' × '+fixed(m.screenHeight)+' ft'],['Output',fmt([2800,4300,9200,16500][r.projector]*r.brightness/100)+' lm'],['Room upkeep',money(m.weekly)+'/wk']])+
        sub('Room estimate')+list(m.parts.map(([part,,price])=>[part.slice(0,1).toUpperCase()+part.slice(1),money(price+Math.round(price*.1))]))+
        text('Full room pricing includes installation. Your contract credits existing equipment.','soft')+
        m.errors.concat(m.warnings).slice(1).map(x=>text(x,'hint')).join('')+
        row(button('library','Room plans')+button('research','Research · '+s.points))+hallTabs(rs,'room',hall),
        panel:stageHint,strip:text(warning||'Room '+(hall+1)+' of '+rs.length+'  ·  '+q.seats+' seats total  ·  '+money(q.cost)+' contract',m.errors.length||q.errors.length?'err':'summary'),
        foot:button('rooms','All rooms')+button(pov?'view:1':'view:4',pov?'Room view':'Take a seat')+
          primary(pov||phase===6?'rooms':'phase:'+(phase+1),pov||phase===6?'Done':phases[phase+1]+' ›')};
    }

    // MP-131. Each shot has a camera, a small set of controls, and readings.
    // Only navigation and comparison baselines live here. Edits use the regular draft.
    const shots={
      shell:['The building',0,['shell'],'space','weekly'],
      front:['The marquee',0,['facade','palette'],'appeal','weekly'],
      capacity:['Seating layout',1,['rows','cols'],'seats','weekly'],
      dimensions:['Room dimensions',1,['width','depth','height'],'area','front'],
      chairs:['The seats',1,['seat','fabric'],'seatWidth','comfort'],
      spacing:['Sight lines',1,['aisle','pitch','rise'],'front','comfort'],
      picture:['The screen',1,['screen','ratio','material'],'angle','brightness'],
      lamp:['Projection',4,['projector','brightness'],'brightness','picture'],
      audio:['Sound check',1,['sound','panels','volume'],'audio','kW'],
      lights:['Take a seat',4,['light','row','col'],'angle','rearAngle'],
      plan:['Floor plan',3,[],'total','net'],
      lobby:['The lobby',2,['lobby','ticketing','attraction'],'service','appeal'],
      snacks:['Concessions',2,['menu','counter','kitchen'],'concession','service'],
      systems:['Building systems',1,['isolation','hvac','power'],'load','supply'],
      arrival:['Getting here',0,['parking','access','signage'],'parking','access'],
      film:['Opening film',4,['film'],'customers','net'],
      tickets:['Ticket sales',0,['price','shows'],'customers','net'],
      crew:['Opening week',2,['staff','ads'],'fixed','net'],
      contract:['Ready to open?',0,[],'customers','net']
    };
    const order=Object.keys(shots);
    const inHall=shot=>order.indexOf(shot)>=2&&order.indexOf(shot)<10;
    let shot='shell',baseline=null,fromGuide=false;
    // Keep a tab-local bookmark outside the career. Ignore it for a different draft.
    const bookmarkKey=()=>key+'.step.'+id;
    function bookmark(d){
      try{sessionStorage.setItem(bookmarkKey(),JSON.stringify({shot,hall,d}));}catch{}
    }
    function beginWalk(d){
      let mark;
      try{mark=JSON.parse(sessionStorage.getItem(bookmarkKey()));}catch{}
      if(d&&Object.hasOwn(shots,mark?.shot)&&Number.isInteger(mark.hall)&&JSON.stringify(d)===JSON.stringify(mark.d)){
        focusShot(mark.shot,mark.hall);
      }else focusShot('shell');
    }
    function focusShot(key,n=hall){
      const rs=draft().design.rooms;
      if(!rs){page='studio';return;}
      n=Math.max(0,Math.min(n,rs.length-1));
      if(n!==hall)setHall(n);
      shot=key;page='guide';view=shots[key][1];zoom=1;
      baseline=readings(draft());
    }
    function readings(d){
      const q=C.quote(s,id,d.design),m=q.rooms[hall],f=C.forecast(s,id,d.design,d.policy);
      return {q,m,f,values:{...q,...m,contract:q.cost,total:q.seats,weekly:inHall(shot)?m.weekly:q.weekly,
        customers:f.customers,net:f.net,fixed:f.fixed+f.campaign}};
    }
    const gauges={
      contract:['Contract','$'],space:['Floor area',' ft²'],weekly:['Upkeep / wk','$'],appeal:['Appeal'],seats:['Seats'],
      area:['Room',' ft²'],front:['First row',' ft'],seatWidth:['Seat width',' in'],comfort:['Comfort'],
      angle:['Front row','°'],rearAngle:['Back row','°'],brightness:['Brightness',' fL'],picture:['Picture'],
      audio:['Clarity'],kW:['Room load',' kW'],total:['All seats'],net:['Net / wk','$'],
      service:['Served / show'],concession:['Per order','$'],load:['Load',' kW'],supply:['Supply',' kW'],
      parking:['Spaces'],access:['Access'],customers:['Forecast visits'],fixed:['Costs / wk','$']
    };
    function gauge(k,v){
      const [label,unit='']=gauges[k],amount=n=>unit==='$'?money(n):fmt(n)+unit;
      const delta=fixed(v[k]-baseline.values[k],2);
      const cost=['contract','fixed','weekly','load','kW'].includes(k);
      const good=cost?delta<0:delta>0;
      const neutral=['angle','rearAngle','brightness','front','area','seatWidth'].includes(k);
      return '<div><small>'+label+'</small><b>'+amount(fixed(v[k],2))+'</b>'+
        (delta?'<span class="'+(neutral?'':good?'gain':'loss')+'">'+(delta>0?'+':'−')+amount(Math.abs(delta))+'</span>':'')+'</div>';
    }
    const component=k=>K.slots.find(o=>o.id===k);
    function optionsFor(k,d){
      const slot=component(k),room=inHall(shot),r=d.design.rooms[hall];
      if(k==='film')return [filmList(d.design,d.policy)[hall],C.films.map(x=>x.name)];
      if(C.labels[k])return [d.policy[k],C.labels[k]];
      if(room)return [r[k],choices[k]];
      return [d.design[k],slot.options.map(x=>x.name)];
    }
    function wheel(k,d){
      const r=d.design.rooms[hall],p=d.policy;
      if(k==='fabric'||k==='palette'){
        const value=k==='fabric'?r.fabric:d.palette;
        return '<div class="inks">'+colors.map((name,i)=>button(k==='fabric'?'pick:fabric-'+i:'palette:'+i,
          '<i class="paint c'+i+'"></i>'+name,'',false,'aria-pressed="'+(value===i)+'"')).join('')+'</div>';
      }
      if(k==='price')return '<div class="wheel">'+button('minus','−','',p.price<=5,'aria-label="Reduce price"')+
        '<div><small>Ticket price</small><strong>'+money(p.price)+'</strong></div>'+button('plus','+','',p.price>=24,'aria-label="Raise price"')+'</div>';
      if(k==='row'||k==='col'||(!choices[k]&&K.bounds[k]))return knob(k,r);
      const [index,names]=optionsFor(k,d);
      const locked=n=>{
        const opt=optionFor(k,n);
        return opt&&!unlocked(opt.tech);
      };
      const label=({film:'Room '+(hall+1),shows:'Shows per day',staff:'Crew',ads:'Promotion'})[k]||
        (inHall(shot)?captions[k]:component(k).name);
      const arrow=next=>{
        const n=(index+names.length+(next?1:-1))%names.length;
        const lock=next&&locked(n);
        return button((next?'right:':'left:')+k,lock?'R&D':next?'›':'‹',lock?'study':'',!next&&locked(n),
          'aria-label="'+(lock?'Research '+names[n]:(next?'Next ':'Previous ')+label)+'"');
      };
      const title=names[index]+(k==='shows'?' · '+C.performances[index]:k==='ads'?' · '+money(C.ads[index]):'');
      const poster=k==='film'?'<i class="poster p'+index+'">'+['☾','◆','▲','♥','✦','◉','◐','★'][index]+'</i>':'';
      return '<div class="wheel">'+arrow(false)+poster+'<div><small>'+label+' · '+(index+1)+' / '+names.length+
        '</small><strong>'+esc(title)+'</strong></div>'+arrow(true)+'</div>';
    }
    function guide(){
      const d=draft(),rs=d.design.rooms,r=rs[hall],p=d.policy;
      const {q,m,f,values}=readings(d),[title,,keys,k1,k2]=shots[shot],step=order.indexOf(shot);
      const next=order[step+1],film=C.films[filmList(d.design,p)[hall]],same=venue()&&C.sameDesign(venue().design,d.design);
      const room=inHall(shot),schedule=step>=order.indexOf('film');
      const carry=(q.weeks-1)*market().rent;
      const issue=q.errors[0]||(!d.name.trim()?'Give your marquee a name.':q.cost>s.cash?'Short by '+money(q.cost-s.cash)+'.':'');
      const advice={
        shell:K.slots[0].options[d.design.shell].desc,
        front:K.slots[1].options[d.design.facade].desc,
        capacity:r.rows+' rows of '+r.cols+' seats. '+fmt(m.seats*C.performances[p.shows]*7)+' tickets a week if every show sells out.',
        dimensions:'This layout needs at least '+m.widthNeeded+' × '+m.depthNeeded+' ft and a '+m.heightNeeded+' ft ceiling.',
        chairs:'Wider chairs use more floor space. Tap any chair to check the view.',
        spacing:'Leave room for knees. Raise each row so the back can see.',
        picture:'A wider image spreads the same light over a larger screen.',
        lamp:'Aim for 16 fL. A stronger lamp draws more power.',
        audio:'Panels absorb echoes. Keep playback near 76% for clear dialogue.',
        lights:'Check the view from the back or try a seat on the aisle.',
        plan:fmt(market().population)+' residents. '+fmt(f.visitors)+' visits expected from out of town in week '+f.week+'.',
        lobby:'How quickly can a crowd get from the street to their seats?',
        snacks:'Hot food brings in more per order but takes longer to serve.',
        systems:'Leave enough power for every room to run at once.',
        arrival:Math.round(market().walk*100)+'% of your audience can walk here. The rest need parking.',
        film:film.genre+' · '+Math.round(film.share*100)+'% license · '+C.people[film.fit.indexOf(Math.max(...film.fit))]+
          (C.rival(id,f.week).film===f.rooms[hall].film?' · Rival booked it':C.spotlight(f.week)===f.rooms[hall].film?' · Trending':''),
        tickets:C.rival(id,f.week).name+' charges '+money(C.rival(id,f.week).price)+'. '+fmt(f.soldOut)+' guests would miss a seat.',
        crew:money(f.payroll)+' payroll and '+money(f.campaign)+' promotion per week. Forecast excludes debt.',
        contract:same?'Update the marquee and program without closing.':'Opening week '+f.week+' · '+money(carry)+' rent before opening.'
      };
      let controls=keys.map(k=>wheel(k,d)).join('');
      if(shot==='front')controls+=button('rename',esc(d.name||'Name the cinema')+' &nbsp; ✎','rename');
      if(shot==='plan'){
        controls='<div class="wheel">'+button('prevHall','‹','',rs.length===1,'aria-label="Previous room"')+
          '<div><small>'+rs.length+' '+(rs.length===1?'screen':'screens')+'</small><strong>Room '+(hall+1)+' · '+m.seats+' seats</strong></div>'+
          button('nextHall','›','',rs.length===1,'aria-label="Next room"')+'</div>'+
          row(button('editHall','Edit room')+button('copyHall','Duplicate','',rs.length>=10)+button('newHall','+ New','',rs.length>=10))+
          row(button('roomPlans','Saved rooms')+button('dropHall','Remove','',rs.length===1));
      }
      if(shot==='contract')controls='<section class="ticket"><strong>'+esc(d.name)+'</strong>'+
        '<div>'+rs.length+' '+(rs.length===1?'screen':'screens')+' · '+q.seats+' seats · '+money(p.price)+' tickets</div>'+
        '<div>'+money(s.cash-q.cost)+' after signing</div></section>'+row(button('review','Full estimate')+button('ledger','Financing'));
      const error=room?m.errors[0]:shot==='contract'?issue:q.errors[0];
      const hint=notice||error||(room&&m.warnings[0])||advice[shot];
      const tip=text(hint,error?'err':'soft');
      const readingsUI='<div class="readings" aria-live="polite">'+['contract',k1,k2].map(k=>gauge(k,values)).join('')+'</div>';
      const section=room?'Room '+(hall+1):schedule?'Opening night':step<2?'Street front':'Cinema';
      const heading='<div class="take"><small>'+section+' &nbsp; / &nbsp; '+pad(step+1)+' of '+order.length+'</small><h1>'+title+'</h1></div>';
      const action=shot==='contract'?primary(same?'brand':'build',same?'Apply changes':'Sign '+money(q.cost),!!issue):
        primary('forward',shot==='film'&&hall<rs.length-1?'Book Room '+(hall+2)+' ›':'Continue  ›',shot==='front'&&!d.name.trim());
      const transition=shot==='film'&&hall<rs.length-1?'Room '+(hall+2):shots[next]?.[0];
      const extra=room&&error?button('fit','Fit room'):button('chapters','Steps');
      const camera=room?button('angle',view===4?'Room view':'Seat view','perspective'):'';
      return '<div class="app directing" data-page="guide" data-step="'+shot+'">'+
        '<header>'+button('prior','‹','return',false,'aria-label="Back"')+'<div class="takeName"><small>'+esc(market().name)+'</small><b>'+money(s.cash)+'</b></div>'+
        button('undo','Undo','',!undo.length)+button('studio','Workshop')+'</header>'+
        '<aside><div class="stage"><canvas aria-label="3D cinema. Drag to turn."></canvas>'+camera+'</div>'+readingsUI+'</aside>'+
        '<main>'+heading+'<div class="controls">'+controls+'</div>'+tip+'</main>'+
        '<footer>'+(transition?'<div class="coming">Up next &nbsp; <b>'+transition+'</b></div>':'')+
        '<div class="actions">'+extra+action+'</div></footer></div>';
    }
    function chapters(){
      return {body:head(draft().name,'Jump to a step')+
        '<div class="grid">'+order.map((k,i)=>tab('go:'+k,pad(i+1)+' · '+shots[k][0],shot===k)).join('')+'</div>',
        foot:home+primary('returnGuide','Resume')};
    }
    function rename(){
      return {body:head('Marquee','Name your cinema')+'<input aria-label="Marquee name" maxlength="30" value="'+esc(draft().name)+'">',
        foot:button('returnGuide','Cancel')+primary('setName','Use name')};
    }
    function guideControl(cmd,k){
      const d=draft(),rs=d.design.rooms;
      if(cmd==='chapters'||cmd==='rename'){page=cmd;return;}
      if(cmd==='setName'){
        const name=root.querySelector('input').value.trim();
        if(!name)throw Error('Enter a name.');
        if(name!==d.name){undo.push({name:d.name});if(!update({...d,name}))return;}
        page='guide';return;
      }
      if(cmd==='returnGuide'){page='guide';return;}
      if(cmd==='go'){focusShot(k,k==='film'?0:hall);return;}
      if(cmd==='resume'){focusShot(shot);return;}
      if(cmd==='angle'){view=view===4?1:4;return;}
      if(cmd==='prior'||cmd==='forward'){
        const dir=cmd==='prior'?-1:1;
        if(shot==='film'&&rs[hall+dir]){focusShot('film',hall+dir);return;}
        const next=order[order.indexOf(shot)+dir];
        if(!next)return handle('home');
        focusShot(next,next==='film'?(dir>0?0:rs.length-1):hall);return;
      }
      if(cmd==='prevHall'||cmd==='nextHall'){
        setHall((hall+rs.length+(cmd==='prevHall'?-1:1))%rs.length);return;
      }
      if(cmd==='editHall'){focusShot('capacity');return;}
      if(cmd==='roomPlans'){fromGuide=true;page='library';return;}
      if(['copyHall','newHall','dropHall'].includes(cmd)){
        roomControl(({copyHall:'duplicate',newHall:'addRoom',dropHall:'removeRoom'})[cmd]);
        if(page==='warning')return;
        if(cmd==='newHall')focusShot('capacity');else page='guide';
        return;
      }
      if(cmd==='left'||cmd==='right'){
        const [cur,names]=optionsFor(k,d);
        const n=(cur+names.length+(cmd==='right'?1:-1))%names.length;
        if(k==='film'||C.labels[k]){
          return handle(k,null,n);
        }
        if(inHall(shot))return roomControl('pick',k+'-'+n);
        idx=K.slots.indexOf(component(k));return handle('part',null,n);
      }
    }

    function drawScene(){
      cleanup?.();cleanup=null;
      const canvas=root.querySelector('canvas');
      if(!canvas)return;
      const v=venue(),d=['guide','studio','edit','review','rooms','tune'].includes(page)&&!compare?draft():snapshot();
      const q=C.quote(s,id,d.design);
      const codes=['EXPRESS','REDLINE','LIGHT','HOME','CAMP','EUROPA','NIGHT','PLAZA'];
      cleanup=cinemaView(canvas,d.design,q,{site:id,view:views[view],occupancy:['home','report'].includes(page)?v?.last?.rooms?.[hall]?.occupancy:0,palette:d.palette,name:d.name||market().building,
        building:page==='home'&&!!v?.remaining,visits:['home','report'].includes(page)?v?.last?.customers||0:0,
        movie:page==='guide'&&shot==='film'?C.films[filmList(d.design,d.policy)[hall]]:undefined,
        posters:filmList(d.design,d.policy).map(i=>codes[i]),room:Math.min(hall,q.screens-1),row:seatRow,col:seatCol,zoom,
        yaw:angles[view],onRotate:a=>{angles[view]=a;},spillover:v?.last?.spillover||0,
        onRoom:n=>{if(page==='guide'){setHall(n);render();return;}if((page==='rooms'||page==='studio'||page==='tune')&&draft()?.design.rooms?.[n]){setHall(n,true);render();}},
        onSeat:(row,col)=>{if(page==='tune'||page==='guide'){seatRow=row;seatCol=col;view=4;render();}}});
    }
    function stage(){
      const editingRooms=page==='tune'||page==='rooms';
      const d=['guide','studio','edit','review','rooms','tune'].includes(page)?draft():venue();
      const multi=d?.design.rooms;
      const tabs=editingRooms?[3,1,4,0]:multi?[0,3,1,2]:[0,1,2];
      const inside=multi&&!editingRooms&&(view===1||view===3)&&multi.length>1;
      const current=Math.min(hall,(multi?.length||1)-1);
      return '<div class="stage"><canvas aria-label="3D theater. Drag to turn."></canvas>'+
        (inside?button('cycleHall','Room '+(current+1)+' / '+multi.length+'  ›','cycle'):'')+
        (editingRooms?'<div class="stamp">ROOM '+pad(hall+1)+' &nbsp; / &nbsp; '+multi.length+'</div>'+button('zoom',zoom===1?'＋':'−','zoom',false,'aria-label="Toggle zoom"'):'')+
        '</div><nav>'+tabs.map(n=>tab('view:'+n,['Street','Room','Lobby','Plan','Seat view'][n],n===view)).join('')+'</nav>';
    }
    function marketTabs(){
      return '<div class="row markets">'+C.markets.map((m,i)=>tab('market:'+i,m.name,i===id)).join('')+'</div>';
    }
    function rivalCard(n,w){
      const r=C.rival(n,w);
      return '<section class="rival"><small>RIVAL · WEEK '+w+'</small><strong>'+esc(r.name)+' · '+money(r.price)+'</strong>'+
        text(C.films[r.film].name+' · Quality '+r.quality+'/100 · New booking in '+r.change+'w')+'</section>';
    }
    function catchment(m){
      return stats([['Residents',fmt(m.population)],['Regional reach',fmt(m.regional)],['Visits / year',m.visitsPerYear]])+
        text('The whole market averages '+fmt(m.limit)+' visits per week before competition. About '+fmt(Math.round(m.population*m.visitsPerYear/52))+' come from town.','soft');
    }
    function outlook(r,detail=false){
      if(!r?.rooms)return '';
      const perGuest=(r.tickets+r.snacks-r.royalty-r.stock)/(r.customers||1);
      const localNet=Math.round(r.locals*perGuest)-r.fixed-r.campaign;
      const shortfall=perGuest>0?Math.max(0,Math.ceil((r.fixed+r.campaign)/perGuest)-r.locals):0;
      const exposure=detail?'<div class="risk">'+
        text('Without regional visitors','kicker')+
        '<strong>'+money(localNet)+' / week</strong>'+
        text('At this sales mix, '+(shortfall?'you need about '+fmt(shortfall)+' out-of-town guests to break even.':'local ticket holders cover operations.'),'soft')+'</div>':'';
      return sub('Forecast · Week '+r.week)+stats([['Local tickets',fmt(r.locals)],['Out of town',fmt(r.visitors)],['Operating net',money(r.net)]])+
        (detail?roomReceipts(r)+text(fmt(r.limit)+' possible admissions across the district. '+fmt(r.missed)+' missed parking and '+fmt(r.soldOut)+' missed a seat.','soft'):'')+
        exposure+text('Based on bookings, prices and competition. Excludes loan payments.','soft');
    }
    function roomReceipts(r){
      return r.rooms.map((b,i)=>'<div class="aud"><b>R'+(i+1)+' · '+esc(C.films[b.film].name)+'</b><span>'+fmt(b.customers)+' / '+fmt(b.capacity)+'</span></div>'+bar(b.customers/b.capacity)+
        text(b.occupancy+'% full · '+money(b.tickets-b.royalty)+' after licensing'+(b.soldOut?' · '+b.soldOut+' missed seats':''),'soft')).join('');
    }
    function overview(){
      const m=market(),v=venue(),r=v?.last,active=s.sites.some(Boolean);
      let body=marketTabs();
      if(s.closed||s.won)body+=text(s.closed?'The circuit ran out of cash. See the ledger or start a new career.':'Circuit complete! Three rated theaters, no debt and a $250,000 reserve. Keep playing to grow your audience.','notice');
      if(!v){
        if(!active){
          body+=head('Available lease',m.building)+text(m.desc)+
            stats([['Population',fmt(m.population)],['In reach',fmt(m.regional)],['Rent / wk',money(m.rent)]])+
            row(button('research','Research · '+s.points)+button('ledger','Ledger'));
          return {body,foot:button('intel','Scout district')+primary('design',draft()?'Resume design':'Design cinema')};
        }
        body+=head(m.name+'  /  Available lease',m.building)+text(m.desc)+catchment(m)+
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
      if(v?.design.rooms&&!s.closed&&!v.remaining){
        const next=C.forecast(s,id,v.design,v.policy);
        body+=text('Week '+w+' at current prices · '+fmt(next.customers)+' visits · '+money(next.net)+' operating net.','hint');
      }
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
      const rs=d.design.rooms;
      const body=(rs?button('resume','Resume walkthrough  ›','wide'):'')+head(venue()?'Renovation  /  '+market().name:'Design studio  /  '+market().name,'Your cinema')+
        (rs?button('rooms','<span><small>AUDITORIUM STUDIO</small>'+rs.length+' '+(rs.length===1?'room':'rooms')+' · '+q.seats+' seats</span><strong>Design  ›</strong>','hero'):
        item('convert','Convert to Studio','Replan as 40-seat rooms with your current seats, projection and sound. Past receipts stay intact.','Convert'))+
        '<label>Marquee name<input maxlength="30" value="'+esc(d.name)+'" aria-label="Marquee name"></label>'+
        '<div class="row swatches">'+colors.map((c,i)=>button('palette:'+i,'<i></i>'+c,'c'+i,false,'aria-pressed="'+(d.palette===i)+'"')).join('')+'</div>'+
        row(button('plans','Blueprints')+button('save','Save design')+button('research','R&D · '+s.points))+
        row(button('trial','Test screening')+button('inspect','Design stats'))+
        (rs?outlook(C.forecast(s,id,d.design,d.policy)):'')+sub('Building & operations')+
        K.groups.map((g,n)=>{
          if(rs&&n===1)return item('rooms','Floor plan',rs.map((r,i)=>'R'+(i+1)+'  ·  '+r.rows*r.cols).join('  /  '));
          if(rs&&n===2)return item('slot:4','Room 1 · Quick fit',choices.seat[rs[0].seat]+' · '+rs[0].pitch+' in spacing');
          if(rs&&n===3)return '';
          const parts=K.slots.slice(2*n,2*n+2);
          return item('slot:'+2*n,g,parts.map(o=>o.options[d.design[o.id]].name).join(' · '),'›',false,'<em>'+pad(n+1)+'</em>');
        }).join('')+text('Drafts autosave here. Save a blueprint to reuse it in another district.','soft')+
        button('discard','Discard draft','wide');
      return {body,strip:metrics(q)+text(q.errors[0],'err'),foot:home+button('schedule','Program')+primary('customize','Building ›')};
    }
    function edit(){
      const d=draft(),q=C.quote(s,id,d.design),o=K.slots[idx],g=Math.floor(idx/2);
      if(d.design.rooms&&idx===4){
        const current=d.design.rooms[0];
        return {body:head('Room 1','Seat model')+o.options.map((opt,i)=>{
          const m=K.measure({...current,seat:i});
          return item('part:'+i,opt.name,m.errors[0]||fixed(m.widthNeeded)+' ft needed · '+m.comfort+' comfort',unlocked(opt.tech)?money(m.cost):'R&D',i===current.seat);
        }).join(''),strip:projectStrip(q),foot:studio+primary('room:0','Tune room')};
      }
      const names=[['space','Floor area'],['appeal','Appeal'],['seats','Seats'],['picture','Picture'],['comfort','Comfort'],['comfort','Comfort'],['picture','Picture'],['audio','Sound'],['audio','Sound'],['comfort','Comfort'],['supply','Supply'],['access','Access'],['service','Counter'],['service','Counter'],['concession','Spend'],['service','Counter'],['appeal','Appeal'],['parking','Spaces'],['service','Counter'],['appeal','Appeal']];
      const [field,label]=names[idx];
      const body='<div class="pair"><span class="kicker">'+pad(g+1)+' / 10 · '+esc(K.groups[g])+'</span>'+button('undo','Undo','compact',!undo.length)+'</div>'+
        row([g*2,g*2+1].map(n=>tab('slot:'+n,K.slots[n].name,n===idx)).join(''))+
        o.options.map((opt,i)=>{
          const test=C.quote(s,id,{...d.design,[o.id]:i});
          const diff=test.cost-q.cost;
          const desc=d.design.rooms&&idx===10?['City connection','Three-phase service','Battery storage','Local microgrid'][i]+' · '+test.supply+' kW.':opt.desc;
          const value=field==='concession'?money(test[field]):fmt(test[field]);
          const right=!unlocked(opt.tech)?'R&D · '+tech(opt.tech).cost:i===d.design[o.id]?'✓':(diff>0?'+':'')+money(diff);
          return item('part:'+i,opt.name,desc+' '+label+' '+value+'.',right,i===d.design[o.id]);
        }).join('')+row(button('trial','Test screening')+button('inspect','Design stats')+button('compare',compare?'See draft':'See original'));
      return {body,strip:metrics(q)+text(q.errors[0],'err'),foot:studio+(d.design.rooms&&idx===1?primary('rooms','Design rooms'):primary(idx===19?'schedule':'slot:'+(idx+1),idx===19?'Set program':'Next · '+K.slots[idx+1]?.name))};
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
        row(button('slot:16','Parking')+button(d.design.rooms?'rooms':'slot:2','Screens')+button('slot:12','Guest flow'))+
        text('Use Set program to adjust staffing. A test costs no money or time.','soft'),foot:studio+primary('schedule','Set program')};
    }
    function inspect(){
      const q=C.quote(s,id,draft().design),fields=['comfort','picture','audio','access','appeal','reliability'];
      return {body:head('Engineering report','Design stats')+metrics(q)+
        text(fmt(q.used)+' / '+fmt(q.space)+' sq ft · '+q.screens+' screen(s)')+bar(q.used/q.space)+
        text('Power · '+q.load+' / '+q.supply+(q.rooms?' kW':' units'))+bar(q.load/q.supply)+
        q.errors.map(e=>text(e,'err')).join('')+
        fields.map(k=>'<div class="meter"><span>'+esc(k)+'</span>'+bar(q[k]/100)+'<b>'+q[k]+'</b></div>').join('')+
        list([['Service per show',q.service],['Food per served guest',money(q.concession)],['Parking spaces',q.parking],
          ['Weekly upkeep',money(q.weekly)],['Build time',q.weeks+' weeks']])+
        text('Theater scores run from 0 to 100. Bigger seats need more space. A busy kitchen and extra projectors draw more power.','soft')+
        (q.warnings||[]).map(x=>text(x,'hint')).join(''),foot:back+primary('schedule','Set program')};
    }
    function plans(){
      const build=(design,name,desc,cmd)=>{
        const q=C.quote(s,id,design);
        return item(cmd,name,desc+' · '+q.seats+' seats'+(q.errors.length?' · Needs changes':''),money(q.cost));
      };
      return {body:head(market().name,'Blueprint library')+
        text('Try any layout on this property. Each location pays for its own equipment. Your draft name and programming stay.','soft')+
        sub('Your designs')+(s.plans.length?s.plans.map((b,i)=>build(b.design,b.name,colors[b.palette],'use:'+i)).join(''):text('Tap Save design in the workshop to add a blueprint.'))+
        sub('Starting points')+presets.map(([n,desc,options],i)=>build({...starter(),...options},n,desc,'preset:'+i)).join(''),foot:studio};
    }
    function research(){
      const module=K.groups[tree],modern=(draft()?.design||venue()?.design||starter()).rooms;
      const notes=modern?{screens2:'Save 8% on room running costs at multi-screen sites.',screens3:'Save 15% on room running costs at multi-screen sites.',format2:'Improve image quality by 4 points.',format3:'Improve image quality by 8 points.',pitch2:'Improve comfort by 4 points.',pitch3:'Improve comfort by 8 points.'}:{};
      const details=t=>notes[t.id]||(!modern?t.desc:({seat2:'Recliners need 34 inches per chair and 50 inches of row spacing.',seat3:'Pods need 42 inches per chair and 60 inches of row spacing.',power2:'Battery storage provides 260 kW.',power3:'A local microgrid provides 480 kW.'}[t.id]||t.desc));
      let body=head(s.points+' points   /   '+s.unlocked.length+' of 40 unlocked','Research lab')+
        text('Each trading week earns 1 point per cinema. Earn another for a first run of a lead film and one for a review of 75+.','soft');
      function tile(t){
        const needs=t.requires.filter(k=>!unlocked(k)),on=unlocked(t.id);
        const note=needs.length?'Needs '+needs.map(k=>tech(k).name).join(' + '):on?'Unlocked':t.cost+' pts';
        return item('topic:'+t.id,t.name,details(t),note,on);
      }
      if(topic){
        const t=tech(topic),on=unlocked(t.id),ready=t.requires.every(unlocked);
        let equipment=['Equipment',notes[t.id]?'Automatic':money(component(t.slot).options[t.option].cost)];
        if(modern&&['seat','sound','projector'].includes(t.slot)){
          equipment=['Equipment','Priced per room'];
          if(previous==='guide'&&draft()?.design.rooms?.[hall]){
            const d=draft().design,rooms=d.rooms.map((r,i)=>i===hall?{...r,[t.slot]:t.option}:r);
            const delta=C.quote(s,id,{...d,rooms}).cost-C.quote(s,id,d).cost;
            equipment=['Room '+(hall+1)+' contract change',(delta>0?'+':'')+money(delta)];
          }
        }
        body+=sub(t.name)+text(details(t),'hint')+list([['Research cost',t.cost+' pts'],equipment])+
          (t.requires.length?sub('Prerequisites')+t.requires.map(k=>tile(tech(k))).join(''):text('No prerequisites.'))+
          text(notes[t.id]?'The higher tier replaces the lower tier.':on?'Available to install in every theater.':!ready?'Follow the prerequisites above.':s.points<t.cost?'Earn '+(t.cost-s.points)+' more points.':'Equipment is purchased separately.','soft');
        return {body,foot:(previous==='guide'?back:button('lab','Branches'))+(on?primary('back','Return'):primary('unlock','Unlock · '+t.cost+' pts',!ready||t.cost>s.points||s.closed))};
      }
      const ids=K.slots.slice(tree*2,tree*2+2).map(o=>o.id);
      body+='<div class="grid">'+K.groups.map((x,i)=>tab('tree:'+i,x,i===tree)).join('')+'</div>'+sub(module)+
        K.tech.filter(t=>ids.includes(t.slot)).map(tile).join('');
      return {body,foot:back};
    }
    function programming(){
      const d=editing?draft():venue(),q=C.quote(s,id,d.design),p=program;
      const forecast=d.design.rooms?C.forecast(s,id,d.design,p):null;
      const w=forecast?.week??(s.week+(editing?q.weeks:venue().remaining||1)),r=C.rival(id,w);
      const expense=C.cost(q,p,id),rs=d.design.rooms,bills=filmList(d.design,p);

      const movies=C.films.map((f,i)=>{
        const played=venue()?.prints[i]||0;
        const msg=i===r.film?'Rival showing':played>=3?'Fading':i===C.spotlight(w)?'Trending':f.genre;
        const audience=C.people[f.fit.indexOf(Math.max(...f.fit))];
        return item('film:'+i,f.name,audience+' · '+msg+' · '+Math.round(f.share*100)+'% license',bills[book]===i?'✓':'',
          bills[book]===i,'<i class="poster p'+i+'" aria-hidden="true">'+['☾','◆','▲','♥','✦','◉','◐','★'][i]+'</i>');
      }).join('');
      const pick=(k,title,notes)=>sub(title)+row(C.labels[k].map((x,i)=>button(k+':'+i,esc(x)+'<small>'+esc(notes[i])+'</small>','choice',false,'aria-pressed="'+(p[k]===i)+'"')).join(''));
      const body=head('Program  /  Week '+w,'Book your films')+
        text(C.festival(w)+' · '+C.films[C.spotlight(w)].name+' is trending. '+r.name+' booked '+C.films[r.film].name+' at '+money(r.price)+'.','hint')+
        (rs?hallTabs(rs,'book',book)+text('Room '+(book+1)+'  ·  '+C.films[bills[book]].name,'soft'):q.screens>1?row(tab('book:0','Lead film',!book)+tab('book:1','Second bill',!!book))+text('Pick the same title twice for a single bill. A split program blends license rates.','soft'):'')+
        '<div class="shelf">'+movies+'</div>'+outlook(forecast,true)+
        '<div class="pair"><h2>Ticket price</h2>'+button('minus','−','',p.price<=5,'aria-label="Reduce price"')+'<strong class="price">'+money(p.price)+'</strong>'+button('plus','+','',p.price>=24,'aria-label="Raise price"')+'</div>'+
        pick('shows','Performances per screen',C.performances.map(x=>x+' per day'))+
        pick('staff','Staffing',C.labels.staff.map((_,staff)=>money(C.cost(q,{...p,staff},id).payroll)))+
        pick('ads','Weekly promotion',C.ads.map(money))+
        text('The distributor takes its share from ticket sales. Films lose drawing power with each run and recover while off the bill.','soft');
      return {body,strip:forecast?stats([['Ticket',money(p.price)],['Visits',fmt(forecast.customers)],['Forecast net',money(forecast.net)]]):text(C.films[p.film].name+(q.screens>1&&p.second!==p.film?' + '+C.films[p.second].name:'')+' · '+money(p.price)+' tickets','summary')+
        text(money(expense.fixed+expense.campaign)+' per week before royalties and supplies','soft'),foot:(editing?studio:home)+(editing?primary('review','Review project'):primary('apply','Set program'))};
    }
    function review(){
      const d=draft(),q=C.quote(s,id,d.design),p=d.policy,expense=C.cost(q,p,id),m=market();
      const forecast=d.design.rooms?C.forecast(s,id,d.design,p):null;
      const split=q.screens>1&&p.film!==p.second;
      const share=forecast?.tickets?forecast.royalty/forecast.tickets:(C.films[p.film].share+(split?C.films[p.second]:C.films[p.film]).share)/2;
      const margin=p.price*(1-share)+q.concession*.66;
      const wait=q.weeks-1,carry=wait*m.rent;
      const risk=s.cash-q.cost-carry-Math.min(s.debt,wait*5800)-Math.min(s.expansionDebt||0,wait*22000);
      const original=venue(),sameKit=original&&C.sameDesign(original.design,d.design);
      if(sameKit)return {body:head('Current fit-out',d.name)+text('Keep your equipment and apply this name, color and program without closing. Select new equipment to renovate.'),
        foot:(fromGuide?button('go:contract','Back'):studio)+primary('brand','Apply changes',!d.name.trim())};
      const issue=q.errors[0]||(!d.name.trim()?'Enter a marquee name.':q.cost>s.cash?'Short by '+money(q.cost-s.cash)+'.':'');
      const body=head('Opening week '+(s.week+q.weeks),d.name)+text([...new Set(filmList(d.design,p))].map(n=>C.films[n].name).join(' • ')+' · '+money(p.price)+' ticket')+
        (q.extension?text('The quote includes '+fmt(q.extension)+' ft² of annex space for '+money(q.extensionCost)+'.','hint'):'')+
        outlook(forecast,true)+
        stats([['Screens',q.screens],['Seats',q.seats],['Build',q.weeks+' wk']])+
        list([['Construction incl. install',money(q.cost)],['Rent before opening',money(carry)],['Cash at signing',money(s.cash-q.cost)],
          ['Fixed costs + promotion',money(expense.fixed+expense.campaign)+'/wk'],['Break-even floor',fmt(Math.ceil((expense.fixed+expense.campaign)/margin))+' visits/wk']])+
        text('Break-even assumes full counter service and excludes debt. You pay rent while closed. Unchanged equipment stays free. Stocked items cost 10% to refit.','soft')+
        (risk<0?text('Cash could run out before opening. Review your loan or reduce the contract.','err'):'')+
        q.errors.slice(1).map(e=>text(e,'err')).join('')+row(button('trial','Test screening')+button('ledger','Financing & ledger'));
      return {body,strip:text(issue,'err'),foot:(fromGuide?button('go:contract','Back'):studio+button('schedule','Program'))+primary('build','Sign '+money(q.cost),!!issue)};
    }
    function accounting(){
      const m=s.ledger[period];
      let body=head('Weekly accounts','Box office')+
        stats([['Available',money(s.cash)],['Debt left',money(s.debt+(s.expansionDebt||0))],['Research',s.points]])+
        (m?row(button('period:'+(period-1),'‹','',period===0,'aria-label="Previous week"')+'<strong>Week '+m.week+'</strong>'+button('period:'+(period+1),'›','',period===s.week-1,'aria-label="Next week"'))+
        list([['Cash after purchases',money(m.start)],['Operating net',money(m.net)],['Loan payment',money(-m.payment)],['Closing cash',money(m.cash)],['Research earned','+'+m.points]])+
        m.receipts.map(o=>o.report?item('past:'+o.id,o.name,fmt(o.report.customers)+' visits',money(o.report.net)):text(o.name+' · Closed for work · '+money(-o.rent)+' rent','hint')).join(''):'')+
        (!s.loanUsed&&!s.closed?item('finance','Construction loan','One draw · 36 payments of $5,800','+$185,000'):s.debt?text('Payments of up to $5,800 come out each week.','soft'):'')+
        (!s.expansionUsed&&!s.closed?item('expansion','Expansion financing','104 weeks at $22,000 each','+$2M'):s.expansionDebt?text('Expansion balance '+money(s.expansionDebt)+' · $22,000 per week.','soft'):'')+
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
        (r.rooms?sub('Admissions by room')+roomReceipts(r)+stats([['Residents',fmt(r.locals)],['Visitors',fmt(r.visitors)],['Seats filled',r.occupancy+'%']])+
          text(fmt(r.spillover)+' guests stopped nearby and spent an estimated '+money(r.streetSpend)+' at local businesses.','hint'):'')+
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
      if(page==='expansion')return {body:head('Major development','Borrow $2 million?')+
        text('Repay $22,000 a week for 104 weeks, starting next week. The total is $2,288,000. Payments continue through construction.'),
        foot:button('accounts','Cancel')+primary('fund','Borrow $2M')};
      if(page==='finance')return {body:head('One loan per career','Borrow $185,000?')+
        text('Repay $5,800 every week for 36 weeks, including construction. Total repayment is $208,800. If the balance drops below zero after any weekly close, your circuit closes.'),
        foot:button('accounts','Cancel')+primary('borrow','Take loan')};
      const m=market(),w=s.week+1;
      return {body:head('Market guide  /  '+m.name,'Find your audience')+
        text(m.desc)+catchment(m)+stats([['Space',fmt(m.area)+' ft²'],['Rent',money(m.rent)],['Walk here',Math.round(m.walk*100)+'%']])+
        sub('Audience mix · typical week')+C.people.map((g,i)=>'<div class="aud"><b>'+g+'</b><span>'+fmt(Math.round(m.limit*m.demand[i]/m.demand.reduce((a,b)=>a+b)))+'</span></div>'+bar(m.demand[i]/Math.max(...m.demand))+
          text(['Matinees, affordable tickets and easy access.','Late shows, low prices and big sound.','Projection, acoustics and distinctive films.','Comfort, atmosphere and late shows.'][i],'soft')).join('')+
        rivalCard(id,w)+text('Shared titles split the audience. Rivals change bookings every three weeks and improve their theaters over time.')+
        sub('Coming up')+list(Array.from({length:6},(_,i)=>['Week '+(w+i)+' · '+C.festival(w+i),C.films[C.spotlight(w+i)].name]))+
        text('A trending movie draws extra interest. Different groups get a turnout boost every two weeks.','soft'),foot:back+(!venue()&&!s.closed?primary('design','Design cinema'):'')};
    }
    function render(scroll=false){
      const pos=scroll?root.querySelector('main')?.scrollTop:0;
      if(page==='guide'){
        frame.innerHTML=guide();bookmark(draft());drawScene();return;
      }
      const f={chapters,rename,numberEntry,rooms,tune,library,home:overview,trial:testRun,studio:workshop,edit,inspect,plans,research,schedule:programming,review,ledger:accounting,report,past:report}[page]||other;
      const {body,strip,foot,panel}=f();
      const scenic=['home','studio','edit','review','rooms','tune'].includes(page)||(page==='report'&&venue()?.last?.opening);
      frame.innerHTML='<div class="app" data-page="'+page+'">'+
        '<header><div class="brand"><span>★</span> Cinema Tycoon</div><div class="cash"><small>WEEK '+pad(s.week)+'</small><b>'+money(s.cash)+'</b></div>'+
        button('exit','×','exit',false,'aria-label="Exit Cinema Tycoon"')+'</header>'+
        (scenic?'<aside>'+stage()+(panel||'')+'</aside>':'')+'<main>'+text(notice,'notice')+body+'</main>'+
        '<footer>'+(strip||'')+'<div class="actions">'+foot+'</div></footer></div>';
      if(pos)root.querySelector('main').scrollTop=pos;
      if(page==='numberEntry'||page==='rename'){const field=root.querySelector('input');field.focus();field.select();}
      const movie=root.querySelector('.shelf .selected');
      if(movie)movie.parentElement.scrollLeft=movie.offsetLeft-movie.parentElement.offsetLeft;
      for(const rail of root.querySelectorAll('.rail')){
        const active=rail.querySelector('[aria-pressed=true]');
        if(active)rail.scrollLeft=active.offsetLeft-rail.offsetLeft-(rail.clientWidth-active.clientWidth)/2;
      }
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
    function roomControl(cmd,k,i){
      const d=draft(),rs=d?.design.rooms;
      if(cmd==='number'){
        fromGuide=page==='guide';fieldKey=k;page='numberEntry';
      }else if(cmd==='cancelNum')page=fromGuide?'guide':'tune';
      else if(cmd==='applyNum'){
        const input=root.querySelector('input');
        if(!input.reportValidity())throw Error('Choose a value within the displayed range.');
        replaceRoom({...rs[hall],[fieldKey]:input.valueAsNumber});
        if(page!=='warning')page=fromGuide?'guide':'tune';
      }else if(cmd==='fit'){
        const r=rs[hall],m=K.measure(r);
        const pitch=Math.max(r.pitch,[30,36,50,60][r.seat]),size=K.measure({...r,pitch});
        if(size.widthNeeded>K.bounds.width[1]||size.depthNeeded>K.bounds.depth[1]||size.heightNeeded>K.bounds.height[1])throw Error('This configuration exceeds the maximum room size. Reduce seating or image size.');
        replaceRoom({...r,pitch,width:Math.max(r.width,m.widthNeeded),depth:Math.max(r.depth,size.depthNeeded),height:Math.max(r.height,size.heightNeeded)});
        return true;
      }else if(cmd==='convert'){
        const count=[1,2,3,5][d.design.screens],room={...K.room(),seat:d.design.seat,projector:d.design.projector,sound:d.design.sound};
        modifyRooms(Array.from({length:count},()=>({...room})),0);
        if(page!=='warning'){setHall(0);view=3;page='rooms';}
      }else if(cmd==='rooms'){
        if(!rs)return;
        page='rooms';view=3;zoom=1;hall=Math.min(hall,rs.length-1);
      }else if(cmd==='room'){
        setHall(i,true);
      }else if(cmd==='phase'){
        phase=i;view=1;zoom=1;
      }else if(cmd==='library'){
        fromGuide=false;page='library';
      }else if(cmd==='storeRoom'){
        const name=root.querySelector('input').value.trim();
        if(!name||file.templates.some(o=>o.name===name))throw Error('Choose a unique room name.');
        if(persist({...file,templates:[...file.templates,{name,room:rs[hall]}]}))notice='Saved '+name+' to Room plans.';
      }else if(['duplicate','addRoom','addTemplate','removeRoom'].includes(cmd)){
        const rooms=rs.map((r,n)=>({...r,bay:r.bay??n})),bill=filmList(d.design,d.policy);
        let at=hall;
        if(cmd==='removeRoom'){
          if(rooms.length<2)return;
          rooms.splice(at,1);bill.splice(at,1);at=Math.max(0,at-1);
        }else{
          if(rooms.length>=10)throw Error('All ten rooms are in use.');
          const r=cmd==='duplicate'?rs[hall]:cmd==='addTemplate'?file.templates[i].room:K.room();
          const bay=Array.from({length:10},(_,n)=>n).find(n=>!rooms.some(o=>o.bay===n));
          at=rooms.length;rooms.push({...r,bay});bill.push(at===1?d.policy.second:(bill[at-1]+1)%C.films.length);
        }
        modifyRooms(rooms,at,bill);
        if(page!=='warning'){setHall(at);page=cmd==='addTemplate'&&fromGuide?'guide':'rooms';view=3;}
      }else if(cmd==='pick'){
        const [field,n]=k.split('-'),value=Number(n),opt=optionFor(field,value);
        if(opt&&!unlocked(opt.tech)){startLab(opt.tech);return;}
        if(rs[hall][field]!==value)replaceRoom({...rs[hall],[field]:value});
        return true;
      }else if(cmd==='inc'||cmd==='dec'){
        const delta=cmd==='inc'?1:-1;
        if(k==='row')seatRow+=delta;
        else if(k==='col')seatCol+=delta;
        else{
          const [min,max,step=1]=K.bounds[k];
          replaceRoom({...rs[hall],[k]:Math.min(max,Math.max(min,rs[hall][k]+delta*step))});
        }
        return true;
      }else if(cmd==='pin'){pinned={...rs[hall]};return true;}
      else if(cmd==='swap'&&pinned){const old=rs[hall];replaceRoom(pinned);pinned=old;return true;}
      else if(cmd==='zoom'){zoom=zoom===1?1.35:1;return true;}
    }

    function handle(cmd,k,i){
      const d=draft(),v=venue();
      if(['prior','forward','chapters','rename','setName','returnGuide','go','resume','angle','prevHall','nextHall','editHall','roomPlans','copyHall','dropHall','newHall','left','right'].includes(cmd))return guideControl(cmd,k);
      if(cmd==='exit'){dialog.close();return;}
      if(cmd==='export'){download();return;}
      if(cmd==='view'){
        view=i;zoom=1;
        if(page==='rooms'&&(i===1||i===4)){phase=0;page='tune';}
        return true;
      }
      if(cmd==='cycleHall'){
        const data=['home','report'].includes(page)?v:d;
        hall=(hall+1)%data.design.rooms.length;return true;
      }
      if(cmd==='market'){
        if(persist({...file,focus:i})){id=i;hall=0;view=0;undo=[];}
      }else if(cmd==='home'){
        if(leaveReport()){page='home';hall=0;zoom=1;view=0;undo=[];}
      }else if(cmd==='design'){
        if(d||update(snapshot())){
          view=0;undo=[];hall=0;pinned=null;zoom=1;
          if(!draft().design.rooms){page='studio';return;}
          setHall(0);beginWalk(d);
        }
      }else if(cmd==='studio'){undo=undo.filter(o=>o.design);page='studio';view=0;zoom=1;}
      else if(cmd==='discard'){if(update(null))page='home';}
      else if(cmd==='customize'){idx=0;view=0;page='edit';}
      else if(cmd==='slot'){
        idx=i;view=i<2||i===17||i===19?0:i<12?1:2;page='edit';
      }else if(cmd==='part'){
        const slot=K.slots[idx],opt=slot.options[i];
        if(!unlocked(opt.tech)){startLab(opt.tech);return;}
        if(d.design.rooms&&idx===4){hall=0;replaceRoom({...d.design.rooms[0],seat:i});}
        else if(i!==d.design[slot.id])change({...d,design:{...d.design,[slot.id]:i}});
        return true;
      }else if(cmd==='undo'){if(undo.length){
          const prev=undo.pop(),policy={...d.policy};pinned=null;
          if(prev.name!==undefined){update({...d,name:prev.name});return true;}
          if(prev.program){update({...d,policy:prev.program});if(shot==='film')hall=prev.hall;return true;}
          if(prev.design.rooms?.length!==d.design.rooms?.length){
            policy.film=prev.policy.film;policy.second=prev.policy.second;
            if(prev.policy.bill)policy.bill=prev.policy.bill;else delete policy.bill;
          }
          if(update({...d,design:prev.design,palette:prev.palette,policy})){
            if(!prev.design.rooms){page='studio';view=0;}
            else{
              const target=Math.min(prev.hall,prev.design.rooms.length-1);
              if(page==='guide'&&inHall(shot)&&target!==hall){
                focusShot(shot,target);
                notice='Undid the last change in Room '+(target+1)+'.';
              }else{
                hall=target;
                seatRow=Math.min(seatRow,prev.design.rooms[hall].rows-1);
                seatCol=Math.min(seatCol,prev.design.rooms[hall].cols-1);
              }
            }
          }
        }return true;}
      else if(cmd==='palette'){change({...d,palette:i});return true;}
      else if(cmd==='save'){
        if(commit({type:'save',design:d.design,name:d.name,palette:d.palette}))notice='Blueprint saved. Choose another district to reuse it.';
      }else if(cmd==='trial')page='trial';
      else if(cmd==='crowd'){crowd=i;return true;}
      else if(cmd==='plans')page='plans';
      else if(cmd==='use'||cmd==='preset'){
        const b=cmd==='use'?s.plans[i]:{design:{...starter(),...presets[i][2]},palette:d.palette};
        const policy={...d.policy};
        if(b.design.rooms)policy.bill=filmList(b.design,policy);else delete policy.bill;
        change({...d,design:{...b.design},palette:b.palette,policy});hall=0;view=0;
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
          if(previous==='tune'||previous==='guide')page=previous;else if(previous==='edit'&&K.slots[idx].id===option.slot)page='edit';
          topic=null;
        }
      }else if(cmd==='ledger'){returnPage=page;period=s.week-1;page='ledger';}
      else if(cmd==='period')period=i;
      else if(cmd==='finance'||cmd==='expansion')page=cmd;
      else if(cmd==='fund'){if(commit({type:'expansion'}))page='ledger';}
      else if(cmd==='accounts')page='ledger';
      else if(cmd==='borrow'){if(commit({type:'loan'}))page='ledger';}
      else if(cmd==='back')page=page==='ledger'?returnPage:previous;
      else if(cmd==='schedule'||cmd==='manage'){
        if(!leaveReport())return;
        editing=cmd==='schedule';book=0;program={...(editing?d:v).policy};page='schedule';
      }else if(cmd==='book'){book=i;return true;}
      else if(['film','plus','minus','shows','staff','ads'].includes(cmd)){
        if(page==='guide'){editing=true;program={...d.policy};book=hall;}
        if(cmd==='film'){
          const source=editing?d:v;
          if(source.design.rooms){
            const bill=filmList(source.design,program);bill[book]=i;
            program.bill=bill;program.film=bill[0];program.second=bill[1]??program.second;
          }else program[book?'second':'film']=i;
        }
        else if(cmd==='plus'||cmd==='minus')program.price+=cmd==='plus'?1:-1;
        else program[cmd]=i;
        if(page==='guide')undo.push({program:d.policy,hall});
        if(editing)update({...d,policy:{...program}});
        return true;
      }else if(cmd==='apply'){
        const drafts=file.drafts.slice();
        if(d){
          // Only changes made in the live program flow through to a renovation.
          const policy={...d.policy};
          for(const key of ['price','staff','shows','ads','film','second']){
            if(program[key]!==v.policy[key])policy[key]=program[key];
          }
          if(d.design.rooms){
            const before=filmList(v.design,v.policy),after=filmList(v.design,program);
            const bill=filmList(d.design,d.policy);
            after.forEach((film,n)=>{
              const bay=v.design.rooms?.[n]?.bay??n;
              const target=d.design.rooms.findIndex((r,j)=>(r.bay??j)===bay);
              if(target>=0&&before[n]!==film)bill[target]=film;
            });
            policy.bill=bill;policy.film=bill[0];policy.second=bill[1]??policy.second;
          }
          drafts[id]={...d,policy};
        }
        if(commit({type:'manage',id,policy:{...program}},{drafts}))page='home';
      }else if(cmd==='review'){fromGuide=page==='guide';page='review';view=0;zoom=1;}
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
      else return roomControl(cmd,k,i);
    }
    frame.onsubmit=e=>{e.preventDefault();root.querySelector('[data-c="applyNum"]')?.click();};
    frame.oninput=e=>{
      if(e.target.tagName==='INPUT'&&page==='studio'){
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
