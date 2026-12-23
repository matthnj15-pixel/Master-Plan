// A block is a regular investment. The notebook stores inputs only, so every
// copy is quoted against today's parcel, neighbors, research and treasury.
function blockWorkshop({G,button,primary,title,text,stats,esc,fmt,money,date,find}){
  const eligible=id=>['mill','street','shop'].includes(id);
  const initial={form:0,coverage:55,floors:3,unit:1,retail:40,parking:1,amenity:0,structure:1};
  const headings=['Shape the building','Choose a frame','Divide the space','How will people arrive?','Finish the grounds','Review your block'];
  const labels={
    form:['Bar','L-shaped','Courtyard'],structure:['Timber','Brick','Steel'],
    unit:['Studio','Standard','Family'],parking:['Walk first','Surface','Below grade'],
    amenity:['Garden','Plaza','Solar roof']
  };
  const notes={
    structure:['Light construction suits a low rise. Tall timber needs extra support.','Masonry balances upfront cost and upkeep.','Steel costs more up front and works well on taller blocks.'],
    parking:['Leave the lot open. Residents and shoppers rely on nearby destinations.','Paved stalls use land that could draw residents or shoppers.','Keep the grounds free, at the cost of excavation and garage upkeep.'],
    amenity:['Plant the remaining land to attract households.','Give passing shoppers a reason to stop.','Trade roof space for a lower monthly service bill.']
  };
  const names={mill:'Mill Yard',shop:'Corner House',street:'Main Row'};
  const summary=b=>b.floors+' floors · '+labels.form[b.form]+' · '+b.coverage+'% lot · '+b.retail+'% retail';
  const action=(id,name,block)=>({type:'block',id,name,block:{...block}});
  const valid=rows=>Array.isArray(rows)&&rows.length<=16&&rows.every(r=>r&&eligible(r.id)&&
    typeof r.name==='string'&&r.name.trim()&&r.name.length<=50&&G.validateBlock(r.block));
  function start(id,p){
    const draft=action(id,p?.name||names[id],p?.block||initial);
    return {draft,pin:action(id,p?'As built':'Starting plan',draft.block),step:0,view:'edit'};
  }
  function handle(w,cmd,i,rows){
    const b=w.draft.block;
    const field=cmd.slice(2).toLowerCase();
    if(labels[field])b[field]=i;
    if(['coverage','floors','retail'].includes(field))b[field]+=i;
    if(cmd==='bwFirst')w.step=0;
    if(cmd==='bwNext')w.step++;
    if(cmd==='bwBack')w.step--;
    if(cmd==='bwReview'){w.step=5;w.view='edit';}
    if(cmd==='bwEdit')w.view='edit';
    if(cmd==='bwTest')w.view='test';
    if(cmd==='bwBook'){w.view='book';w.label=w.draft.name;}
    if(cmd==='bwSave'&&rows.length<16){
      const snap=action(w.draft.id,w.label.trim()||w.draft.name.trim()||names[w.draft.id],b);
      w.pin=action(snap.id,snap.name,snap.block);w.draft.name=snap.name;w.view='edit';
      return [snap,...rows];
    }
    if(cmd==='bwDelete'){w.remove=i;w.view='remove';}
    if(cmd==='bwRemove'){w.view='book';return rows.filter((_,index)=>index!==w.remove);}
    if(cmd==='bwLoad'||cmd==='bwPin'){
      const r=rows[i];
      w.pin=action(w.draft.id,r.name,r.block);
      if(cmd==='bwLoad')w.draft=action(w.draft.id,r.name,r.block);
      w.view='edit';
    }
    if(cmd==='bwSwap')[w.draft,w.pin]=[w.pin,w.draft];
  }
  const sign=(n,f=fmt)=>(n>0?'+':'')+f(n);
  const pair=(a,b)=>fmt(a)+' / '+fmt(b);
  const lines=rows=>'<div class="ttLedger">'+rows.map(([k,v])=>'<div><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')+'</div>';
  function report(p){
    const d=p.study;
    return stats([['Leased / total',pair(d.occupied,d.units)],['Residents',fmt(d.residents)],['Monthly net',money(p.profit)]])+
      text(d.constraint,'ttTip')+text(summary(p.block),'ttMuted')+
      lines([['Shopfronts',d.shops],['Shop income',money(d.retailRevenue)],['Monthly rent / home',money(d.rent)],
        ['Operating costs',money(p.expenses)],['Spaces / needed',pair(d.spaces,d.parkingNeed)],['Daily trips',d.trips],['Road load',d.traffic+'%']]);
  }
  // Follow the actual decision log rules for both trials. No write, grant
  // assumption, or parallel formula for the profitability of a design.
  function trial(s,a,q){
    if(!q.study.units&&!q.study.shops)return null;
    // A hypothetical capital injection makes expensive designs testable.
    // The comparison still subtracts the full investment from operations.
    const funded=q.cost>s.cash?{...s,cash:q.cost}:s;
    let next=q.months?G.step(funded,a):s,net=0,other=0;
    const months=[];
    for(let i=0;i<12;i++){
      next=G.step(next,{type:'advance'});
      const site=next.projects.find(p=>p.id===a.id);
      net+=site.profit;other+=next.income-site.profit;
      months.push(site.remaining?null:site.profit);
    }
    return {net,other,months,population:next.population};
  }
  function compare(s,w,q,base){
    const a=trial(s,w.pin,base),b=trial(s,w.draft,q),p=base.study,d=q.study;
    const values=[
      ['Frame',labels.structure[w.pin.block.structure],labels.structure[w.draft.block.structure]],
      ['Homes',labels.unit[w.pin.block.unit],labels.unit[w.draft.block.unit]],
      ['Access',labels.parking[w.pin.block.parking],labels.parking[w.draft.block.parking]],
      ['Grounds',labels.amenity[w.pin.block.amenity],labels.amenity[w.draft.block.amenity]],
      ['Investment',money(base.cost),money(q.cost)],['Construction',base.months+' mo',q.months+' mo'],
      ['Floor area',fmt(p.area)+' m²',fmt(d.area)+' m²'],['Leased / total',pair(p.occupied,p.units),pair(d.occupied,d.units)],
      ['Shops',p.shops,d.shops],['Residents',p.residents,d.residents],['Road load',p.traffic+'%',d.traffic+'%'],
      ['Spaces / need',pair(p.spaces,p.parkingNeed),pair(d.spaces,d.parkingNeed)],
      ['Revenue',money(base.revenue),money(q.revenue)],['Upkeep',money(base.expenses),money(q.expenses)],
      ['Monthly net',money(base.profit),money(q.profit)]];
    const table=rows=>'<table class="bwTable"><thead><tr><th>Measure</th><th>Baseline</th><th>Draft</th></tr></thead><tbody>'+
      rows.map(([k,x,y])=>'<tr><th>'+esc(k)+'</th><td>'+esc(x)+'</td><td>'+esc(y)+'</td></tr>').join('')+'</tbody></table>';
    const val=(t,k)=>t?money(t[k]):'N/A';
    const netAfter=(t,quote)=>t.net+t.other-quote.cost;
    const gap=a&&b?netAfter(b,q)-netAfter(a,base):0;
    const outcome=gap?'The draft leaves the town '+money(Math.abs(gap))+(gap>0?' ahead':' behind')+' after investment.':'Both versions earn the same amount after investment.';
    const byMonth=(t,i)=>!t?'N/A':t.months[i]===null?'Building':money(t.months[i]);
    return title('Test run  /  '+find(w.draft.id).name,'The next 12 months')+
      text('Baseline · '+w.pin.name+'  /  Draft · '+(w.draft.name||names[w.draft.id]),'ttMuted')+
      text(a&&b?outcome:(a?'Draft · '+q.error:'Baseline · '+base.error),'ttTip')+
      (q.cost>s.cash||base.cost>s.cash?text('Trial assumes funding. You still need '+money(Math.max(0,q.cost-s.cash))+' for the draft and '+money(Math.max(0,base.cost-s.cash))+' for the baseline.','ttLoss'):'')+
      text(summary(w.pin.block)+' vs. '+summary(w.draft.block),'ttMuted')+
      table([['Site net',val(a,'net'),val(b,'net')],['Other sites',val(a,'other'),val(b,'other')],['After investment',a?money(netAfter(a,base)):'N/A',b?money(netAfter(b,q)):'N/A'],['Town population',a?fmt(a.population):'N/A',b?fmt(b.population):'N/A']])+
      text('Both runs include construction. After investment combines all sites’ operating profit less this build cost. Grants are excluded. Your town stays put.','ttMuted')+
      '<div class="ttSection">Opening month or current operation</div>'+table(values)+
      '<div class="ttSection">Monthly operating profit</div>'+table(Array.from({length:12},(_,i)=>[date(s.month+i+1),byMonth(a,i),byMonth(b,i)]));
  }
  function panel(w,s,rows){
    const {draft:a,pin,step,view}=w,b=a.block;
    const edit=button('bwEdit','Back'),input=(label,v)=>'<label>'+esc(label)+'<input maxlength="50" value="'+esc(v)+'"></label>';
    if(view==='remove')return {body:title('Saved designs','Remove '+rows[w.remove].name+'?')+text('Your draft and built sites will stay in place.'),
      foot:button('bwBook','Cancel')+primary('bwRemove','Remove copy')};
    if(view==='book')return {
      body:title(rows.length+' / 16 saved','Design notebook')+input('Name this version',w.label)+
        text(rows.length===16?'Remove a copy to make room.':'Save pins this design for comparison. Reuse edits a copy on this site.','ttMuted')+
        rows.map((r,i)=>'<div class="bwEntry"><strong>'+esc(r.name)+'</strong>'+text(find(r.id).name+' · '+summary(r.block),'ttMuted')+
          '<div class="ttRow">'+button('bwPin:'+i,'Compare')+button('bwLoad:'+i,'Reuse')+button('bwDelete:'+i,'Remove')+'</div></div>').join(''),
      foot:edit+primary('bwSave','Save & pin',rows.length===16)};
    const q=G.quote(s,a),base=G.quote(s,pin),d=q.study,prev=base.study;
    if(!d||!prev)return {body:title('Workshop','Design unavailable')+text(d?base.error:q.error),foot:button('visit:'+a.id,'Back to site')};
    if(view==='test')return {body:compare(s,w,q,base),foot:edit+button('bwSwap','Swap designs')+primary('bwReview','Review')};
    const pick=k=>'<div class="ttRow bwChoices">'+labels[k].map((v,i)=>button('bw'+k[0].toUpperCase()+k.slice(1)+':'+i,v,'','aria-pressed="'+(b[k]===i)+'"')).join('')+'</div>';
    const adjust=(k,label,min,max,by,unit='')=>{
      const key='bw'+k[0].toUpperCase()+k.slice(1);
      const btn=(n,t)=>button(key+':'+n,t,'','aria-label="'+(n<0?'Decrease ':'Increase ')+label+'" '+(b[k]+n<min||b[k]+n>max?'disabled':''));
      return '<div class="bwStep"><span>'+label+'</span>'+btn(-by,'−')+'<b>'+b[k]+unit+'</b>'+btn(by,'+')+'</div>';
    };
    const heading=title(find(a.id).name+'  /  '+(step+1)+' of 6',headings[step]);
    let body='<div class="ttPair"><div>'+heading+'</div><div class="ttRow">'+(step!==5&&s.projects.some(p=>p.id===a.id)?button('bwReview','Review'):'')+button('bwBook','Designs')+'</div>'+'</div>';
    if(step===0)body+=pick('form')+adjust('floors','Floors',1,8,1)+adjust('coverage','Lot coverage',35,80,5,'%');
    if(step===1)body+=pick('structure')+text(notes.structure[b.structure])+text(fmt(d.area)+' m² of floor area · '+q.months+' months to build','ttMuted');
    if(step===2)body+=pick('unit')+adjust('retail','Retail on ground',0,100,10,'%')+text(d.shops+' storefronts · '+money(d.rent)+' rent per home · '+d.residents+' residents','ttMuted');
    if(step===3)body+=pick('parking')+text(notes.parking[b.parking])+stats([['Spaces / need',pair(d.spaces,d.parkingNeed)],['Daily trips',d.trips],['Road load',d.traffic+'%']]);
    if(step===4)body+=pick('amenity')+text(notes.amenity[b.amenity])+text(money(q.revenue)+' income less '+money(q.expenses)+' monthly upkeep.','ttMuted');
    if(step===5)body+=input('Block name',a.name)+text(summary(b),'ttMuted')+
      text((q.months?'Opens '+date(s.month+q.months)+' · ':'')+money(s.cash-q.cost)+' left after investment.')+
      (s.projects.some(p=>p.id===a.id)?text('This replaces the current block. The site closes during construction.','ttLoss'):'')+
      report(q)+button('bwFirst','Edit from start');
    const metric=(label,value,delta,f=fmt)=>'<div><span>'+label+'</span><strong>'+esc(f(value))+'</strong><small>'+esc(delta?sign(delta,f):'Same')+'</small></div>';
    const fixed=text(q.cost>s.cash?'Short by '+money(q.cost-s.cash)+'.':q.error||d.constraint,q.error?'ttLoss bwNote':'bwNote')+
      '<div class="bwReadout" aria-live="polite">'+metric('Investment',q.cost,q.cost-base.cost,money)+
      metric('Homes',d.units,d.units-prev.units)+metric('Leased',d.occupied,d.occupied-prev.occupied)+metric('Net / mo',q.profit,q.profit-base.profit,money)+'</div>'+
      '<div class="bwVersus">Opening vs. '+esc(pin.name)+'</div>';
    const foot=(step?button('bwBack','Back'):button('visit:'+a.id,'Cancel'))+button('bwTest','Test year')+
      (step===5?primary('bwBuild','Invest '+money(q.cost),!!q.error):primary('bwNext',step===4?'Review':'Continue'));
    return {body,fixed,foot,short:true};
  }
  return {eligible,valid,start,handle,panel,report};
}
