  // MP-114. Both layouts reserve the same parcels, swapping two venues.
  function claimedLots(layout){
    const claimed=new Set();
    for(const [i,j] of Object.values(layout))
      for(let u=Math.floor(i);u<=Math.ceil(i);u++)
        for(let v=Math.floor(j);v<=Math.ceil(j);v++)claimed.add(cell(u,v));
    return claimed;
  }

  const mixedUseSite=id=>id==='mill'||id==='street'||id==='shop';
  const blockControls=['form','coverage','floors','unit','retail','parking','amenity','structure'];
  function blockMeshKey(id,project){
    if(!mixedUseSite(id)||!project.block||project.remaining)return null;
    return [...blockControls.map(key=>project.block[key]),project.study?.shops,project.study?.spaces];
  }

  // Keep the five flat parcels at the tail of the mesh so a design preview
  // never regenerates the valley. Traffic changes alone need no GPU upload.
  function investmentUpdater(scene){
    const start=used,plots=groups.length,bounds=footprints.length,clocks=clockFaces.length;
    let previous;
    return town=>{
      const counts=tycoonTraffic(town);
      trips=travelPlan(town.layout,counts);
      const sites=Object.entries(town.layout).map(([id,point])=>[id,point,town.projects.find(p=>p.id===id)]);
      for(const [id,[i,j],p] of sites){
        if(!mixedUseSite(id)||!p?.block||p.remaining)continue;
        const {front,entryX}=blockFootprint(p.block,id==='shop'?15.8:31.7,id==='mill'?16:8);
        const z=world(j);
        for(const trip of trips.walkers){
          if(trip.id!==id)continue;
          trip.x=world(i)-Math.sign(z)*entryX;
          trip.door=Math.abs(z)-front-.55;
        }
      }
      const key=JSON.stringify(sites.map(([id,point,p])=>[id,point,p&&[
        p.concept,p.features,p.tier,p.path,!!p.remaining,counts.sites[id].visitors,p.audience===1,blockMeshKey(id,p)
      ]]));
      if(key===previous)return false;
      previous=key;
      used=start;groups.length=plots;footprints.length=bounds;clockFaces.length=clocks;
      data=[];
      const oldSeed=seed;
      for(const [id,[i,j],p] of sites){
        seed=oldSeed;
        const x=world(i),z=world(j);
        investment(id,x,z,p,counts.sites[id]?.visitors);
        flush(x,z,'lot');
      }
      seed=oldSeed;
      scene.town=packed.subarray(0,used);
      return true;
    };
  }

  function investment(id,x,z,project,count){
    // Author every facade looking towards +Z, rotating both the solids
    // and the artwork 180 degrees on the opposite side of Main Street.
    const s=z<0?1:-1;
    const at=(u,y,v)=>[x+s*u,y,z+s*v];
    const block=(u,y,v,...args)=>box(...at(u,y,v),...args);
    const mass=(u,v,w,d)=>solid('tycoon-'+id,x+s*u,z+s*v,w,d);
    const grow=(u,v,r)=>tree(x+s*u,z+s*v,r);
    const flowers=(u,v)=>planter(x+s*u,z+s*v);
    const cream=0xffeac4,teal=0x126e6b,red=0xc5343a,gold=0xffb745;
    const bulb=0xfff5d7,glass=0xf3c583,wood=0xb16539,navy=0x172f46;
    const concept=project?.concept,has=n=>project?.features.includes(n);
    const mill=id==='mill',wide=mill||id==='street',width=wide?31.7:15.8;
    const edge=mill?16:8;
    const apron=Math.abs(z)-6.36;
    block(0,-.12,(edge+apron)/2,width,.26,apron-edge,stone,0,true);
    record?.('tycoon-path',x,z+s*(edge+apron)/2,width,apron-edge);
    block(0,-.12,0,width,.26,2*edge,id==='park'&&!project?.remaining?ground:0xc8bb9d,0,id!=='park');
    // The same small atlas supplies the lettering on both sides of town.
    function label(n,u,y,v,w,h){
      const a=at(u-w/2,y,v),b=at(u+w/2,y,v),c=at(u+w/2,y+h,v),d=at(u-w/2,y+h,v);
      const layer=8+Math.floor(n/2),top=(84+76*(n%2))/256,bottom=top+68/256;
      tri(a,b,c,0xffffff,layer,[[0,bottom],[1,bottom],[1,top]]);
      tri(c,d,a,0xffffff,layer,[[1,top],[0,top],[0,bottom]]);
    }
    function canopy(u,y,v,r,color){
      for(let j=0;j<12;j++){
        const rim=i=>at(u+r*Math.cos(i*Math.PI/6),y,v+r*Math.sin(i*Math.PI/6));
        tri(rim(j+1),rim(j),at(u,y+.43*r,v),j%2?color:cream);
      }
      block(u,.15,v,.089,y-.15,.089,metal);
    }
    function table(u,v,color){
      block(u,.14,v,.12,.75,.12,metal);
      block(u,.86,v,1.62,.1,1.07,wood);
      for(const a of [-1,1]){
        block(u,.53,v+a*.84,1.84,.1,.38,wood);
        for(const b of [-1,1])block(u+.61*b,.14,v+a*.84,.12,.39,.29,metal);
      }
      if(color)canopy(u,2.35,v,1.73,color);
    }
    function awning(u,y,v,w,color){
      for(let j=0;j<13;j++){
        const l=u-w/2+j*w/13,r=l+w/13,tint=j%2?cream:color;
        const a=at(l,y,v),b=at(l,y-.53,v+1.72),c=at(r,y-.53,v+1.72);
        quad(a,b,c,at(r,y,v),tint);
        block((l+r)/2,y-.82,v+1.72,r-l,.29,.08,tint);
      }
    }
    function glazing(u,y,v,w,h,pane=glass){
      block(u,y,v,w,h,.14,navy);
      block(u,y+.13,v+.08,w-.24,h-.24,.08,pane);
      block(u,y,v+.15,.087,h,.07,cream);
      block(u,y+h*.7,v+.15,w,.073,.07,cream);
      block(u,y,v+.18,w+.1,.13,.32,stone);
    }
    function railing(u,y,v,w){
      block(u,y,v,w,.17,1.39,cream);
      block(u,y+1.07,v+.61,w,.09,.09,metal);
      const count=Math.ceil(w/.36);
      for(let j=0;j<=count;j++)block(u-w/2+j*w/count,y+.17,v+.61,.06,.9,.06,metal);
    }
    // A painted sunrise over the river, composed of flat colour bands.
    function mural(u,y,v,r){
      block(u,y,v,r*2,r*1.43,.12,teal);
      for(let i=0;i<12;i++){
        const ray=(j,d)=>at(u+r*d*Math.cos(j*Math.PI/12),y+r*(.3+d*Math.sin(j*Math.PI/12)),v+.08);
        tri(ray(0,0),ray(i,1),ray(i+1,1),i%2?gold:0xe85a38);
        tri(ray(0,0),ray(i,.5),ray(i+1,.5),cream);
      }
      for(let i=-1;i<=1;i++)tri(at(u+r*(i*.52-.47),y,v+.12),at(u+r*(i*.52+.47),y,v+.12),
        at(u+r*i*.52,y+r*(i?.44:.64),v+.12),i?navy:0x0a5256);
    }
    function fence(u,v){
      for(const a of [-1,1])block(u+a*1.45,.14,v,.18,1.37,.24,metal);
      for(let j=-4;j<=4;j++)block(u+j*.42,.74,v,.42,.56,.25,j%2?cream:0xff5311);
    }
    if(!project){
      if(mill){
        boilerStack(-72,23);
        // Rusted trusses and boarded-up bays on the former spinning floor.
        for(const a of [-1,1]){
          block(a*8,.14,-3,7.54,4.31,19,0x8a4837,1);
          mass(a*8,-3,7.54,19);
          for(let j=0;j<3;j++)glazing(a*(5.7+j*2.29),.84,6.61,1.84,2.83,0x414245);
          for(let i=0;i<5;i++)block(a*8,4.45,-11+i*4,7.61,.39,.46,metal);
          grow(a*11.23,11.43,1.93);
        }
        for(const y of [4.49,6.18])block(0,y,5,23,.19,.24,metal);
        for(let i=-5;i<=5;i++){
          const u=i*2,y=i%2?4.57:6.24,t=i%2?6.24:4.57;
          quad(at(u-1,y,5),at(u-.8,y,5),at(u+1.2,t,5),at(u+1,t,5),wood);
        }
      }else if(id==='shop'||id==='cinema'){
        const h=id==='cinema'?8:4;
        mass(0,-1,13,11);
        block(0,.14,-1,13,h,11,0x916e59,1);
        block(0,h,4.5,13.5,.39,.6,0xab9c84);
        for(let j=-2;j<=2;j++){
          block(j*2.35,.23,4.6,2.08,2.91,.17,metal);
          for(let k=0;k<4;k++)block(j*2.35,.35+k*.61,4.77,2.12,.47,.19,k%2?0x865742:0xaf835a);
        }
        if(id==='cinema'){
          block(0,5,4.54,6,4.64,.41,0x715146);
          for(let i=-2;i<=2;i++)block(i*.97,5,4.9,.43,5.5-.5*Math.abs(i),.42,0x968673);
        }
        label(9,0,3.39,4.77,5.3,1.18);
      }else{
        for(let i=-1;i<=1;i++)block(i*4,.14,-2,3.7,.32,6.4,0x908974);
        fence(-3.7,5);fence(3.7,5);
      }
      for(let i=0;i<20;i++){
        const u=-6.6+i*.69;
        copse(x+s*u,z+s*(5.9+Math.sin(i*1.6)),.49+i%4*.21,.14);
        if(i%3===1)block(u,.14,6,.67,.37,.45,0x844435);
      }
      return;
    }
    if(project.remaining>0){
      const half=wide?12:6,height=mill?9:6;
      mass(0,-1,half*2,11);
      block(0,.14,-1,half*2,1.3,11,0x9f533b,1);
      for(let i=-half;i<=half;i+=3){
        for(const v of [-6.5,4.5])block(i,1.44,v,.24,height,.24,gold);
        block(i,height+1.44,-1,.24,.21,11.24,metal);
        if(i===half)break;
        for(let h=1.45;h<height;h+=3){
          block(i+1.5,h,4.6,3,.18,1.21,0xe7761e);
          for(const a of [-1,1]){
            const l=i+1.5-a*1.5,r=i+1.5+a*1.5;
            quad(at(l,h,4.98),at(l+.14,h,4.98),at(r+.14,h+3,4.98),at(r,h+3,4.98),cream);
          }
        }
      }
      for(const a of [-1,1])fence(a*4.6,6.8);
      block(0,.14,6,4.2,1.43,.23,metal);label(13,0,.36,6.14,4.1,1.15);
      return;
    }

    // Forecourt visitors are distinct from the public sidewalk traffic.
    // Keep each pair beside the central path, clear of tables and planters.
    for(let i=0;i<count;i++){
      const a=i%4<2?1:-1,face=i%2?1:-1;
      const u=a*(mill?2.7:1.62)+.47*face;
      const v=edge-(i<4?.46:id==='park'?1.33:1.89)+.12*face;
      const [px,py,pz]=at(u,.14,v);
      resident(px,py,pz,Math.abs(x)+i,-s*face,0,'stand',0,true,project.audience===1);
      record?.('tycoon-visitor',px,pz,.4,.4);
    }
    if(project.block&&mixedUseSite(id)){
      mixedUseBlock(project,{width,edge,at,block,mass,grow});
      return;
    }
    if(id==='cinema'){
      const accent=[red,teal,0x56337c][concept];
      mass(0,-1.4,13.8,10.8);
      block(0,.14,-1.4,13.8,8.07,10.8,accent,1);
      block(0,8.21,-1.4,14.2,.32,11.2,navy);
      for(const a of [-1,1]){
        glazing(a*1.15,.14,4.08,2.21,2.62);
        flowers(a*5.9,6.7);
        for(let i=0;i<3;i++){
          const h=8.8-i*.58;
          block(a*(5.2+i*.67),.14,4.1,.58,h,.69,cream);
          block(a*(5.2+i*.67),4.97,4.49,.19,h-5,.15,has(1)?bulb:gold);
        }
      }
      block(0,4.8,4.11,9.32,5,.58,accent);
      if(concept===1)mural(0,5.45,4.44,3.24);
      else if(concept===2){
        for(let i=-6;i<=6;i++)block(i*.61,5.1,4.58,.37,5.6-.52*(Math.abs(i)%4),.51,i%2?gold:cream);
      }else{
        for(let i=-2;i<=2;i++)block(i*1.32,5.1,4.52,1.21,6.28-Math.abs(i)*.93,.45,cream);
        for(let i=-2;i<=2;i++)block(i*1.32,5.3,4.83,.48,5.76-Math.abs(i)*.93,.29,gold);
      }
      // Projecting, double-rimmed lightbox and individual incandescent bulbs.
      block(0,3,5.24,10.36,1.98,2.58,accent);
      label(concept,0,3.35,6.57,9.84,1.35);
      for(const y of [2.97,4.76]){
        block(0,y,5.3,10.78,.27,2.83,gold);
        for(let i=-13;i<=13;i++)block(i*.39,y+.05,6.74,.175,.175,.17,bulb);
      }
      if(has(0)){
        block(-4,.14,5.5,2.59,1.17,1.62,red);
        awning(-4,3.21,4.98,2.85,red);
        label(14,-4,.4,6.35,2.36,.75);
      }
      if(has(1)){
        for(let i=-1;i<=1;i++){
          block(i*.96,8.53,1.6,.94,4.14-Math.abs(i)*1.42,.82,accent);
          block(i*.96,8.57,2.04,.34,3.82-Math.abs(i)*1.42,.13,bulb);
        }
        for(const a of [-1,1]){
          block(a*4.11,5.22,4.7,.77,4.83,.35,navy);
          block(a*4.11,5.31,4.92,.42,4.68,.18,0x33f7f4);
          block(a*4.11,5.34,5.04,.14,4.56,.11,bulb);
        }
        for(const y of [3.12,4.85]){
          block(0,y-.13,6.87,10.73,.38,.13,0xff3698);
          block(0,y,6.96,10.73,.13,.09,bulb);
        }
      }
      if(has(2)){
        railing(0,5.15,5.33,9);
        for(const a of [-1,1])planterAtRail(x+s*a*3.33,5.15,z+s*6.13);
      }
    }
    if(mill){
      // Preserve the boiler stack. The three brick bays have tall industrial
      // glazing, a market arcade or an additional floor of loft windows.
      boilerStack(-72,23);
      for(const a of [-1,1]){
        block(a*7.7,.14,-5.14,6.11,4.39,13.78,0x9b4938,1);
        mass(a*7.7,-5.14,6.11,13.78);
        for(let k=0;k<4;k++)block(a*7.7,4.53,-10.43+k*3.4,6.28,.31,1.61,metal);
      }
      const h=concept===2?11.67:8.4;
      mass(0,5.5,24,7.5);
      block(0,.14,5.5,24,h,7.5,0xb35737,1);
      block(0,h+.14,5.5,24.4,.31,7.94,metal);
      for(let j=-4;j<=4;j++){
        const u=j*2.58;
        if(!j)glazing(0,.14,9.34,2.46,3.5);
        else glazing(u,.74,9.34,2.08,2.91,j%2?glass:0x3d5965);
        glazing(u,4.83,9.34,2.08,2.93);
        if(concept===2)glazing(u,8.61,9.34,2.08,2.41,0x3d5965);
      }
      for(const u of [-11.72,-3.87,3.87,11.72]){
        block(u,.14,9.52,.44,h,.72,0xa24536,1);
        block(u,h,9.52,.69,.42,.96,cream);
      }
      block(0,3.42,9.8,7.26,1.39,.52,metal);
      label(3+concept,0,3.51,10.09,7.1,1.23);
      for(const a of [-1,1]){
        if(concept===0)mural(a*7.72,4.9,9.72,2.99);
        if(concept===1)awning(a*7.77,3.98,9.6,7.4,red);
        if(concept===2)railing(a*7.77,8.47,10.24,7.39);
        if(has(0)){
          table(a*5,13,teal);grow(a*11.35,12.2,1.79);flowers(a*8.21,14.89);
        }
      }
      if(has(1)){
        const y=h+3;
        block(0,h,7,4.62,5.49,4.61,0xa64734,1);
        block(0,y+2.49,7,5.1,.45,5.13,cream);
        block(0,y+2.94,7,4.28,1.12,4.3,teal);
        const dial=(j,r,v)=>at(Math.sin(j)*r,y+Math.cos(j)*r,v);
        for(let j=0;j<24;j++){
          const a=j*Math.PI/12;
          tri(dial(a,0,9.34),dial(a+.262,1.97,9.34),dial(a,1.97,9.34),cream);
          if(j%2===0)block(1.64*Math.sin(a),y+1.64*Math.cos(a)-.09,9.42,.22,.22,.06,metal);
        }
        clockFaces.push(hour=>{
          for(const [a,r] of [[hour*Math.PI/6,1],[hour*2*Math.PI,1.54]])
            tri(dial(a-1.57,.14,9.45),dial(a,r,9.45),dial(a+1.57,.14,9.45),metal);
        });
      }
      if(has(2)){
        railing(0,h+.46,8.74,23.8);
        for(const u of [-8,-4,4,8]){
          block(u,h+.44,6.18,.11,1.98,.11,metal);
          planterAtRail(x+s*u,h+.44,z+s*9.47);
          block(u,h+2.42,6.18,3.58,.2,3.3,teal);
        }
      }
    }

    if(id==='shop'){
      const color=[0xcc503e,teal,0x27577b][concept];
      mass(0,-2,13.6,9.48);
      block(0,.14,-2,13.6,4.37,9.48,color,2);
      block(0,4.51,-2,13.94,.41,9.82,cream);
      glazing(0,.14,2.83,1.94,2.74);
      for(const a of [-1,1]){
        glazing(a*3.74,.37,2.83,4.51,2.43);
        for(const b of [-1,1]){
          const u=a*3.74+b*1.07;
          panel(at(u-.99,.53,3),at(u+.99,.53,3),1.46,7);
        }
        flowers(a*5.42,4.16);
        block(a*6.44,.14,2.85,.42,4.27,.47,cream);
        if(has(0))table(a*3.4,5.89,color);
      }
      if(concept===0){
        for(const a of [-1,1])block(a*4.86,4.92,-4,1.14,2.15,1.16,0x9f4b39,1);
      }else if(concept===1){
        for(let i=0;i<19;i++)block(-5.74+i*.22,.54,3.05,.17,1+(i%5)*.22,.18,[red,gold,teal][i%3]);
      }else{
        mural(3.77,.44,3.05,1.64);
      }
      label(6+concept,0,3.24,2.95,7.3,1.13);
      if(has(1))awning(0,3.12,2.94,11.98,color);
      if(has(2)){
        block(0,4.92,-1.16,12.24,3.35,7.71,0xbd7556,1);
        block(0,8.27,-1.16,12.66,.39,7.94,metal);
        for(let i=-2;i<=2;i++)glazing(i*2.28,5.4,2.76,1.65,2.12);
        railing(0,4.96,3.55,6.63);
      }
    }

    if(id==='park'){
      block(0,.14,0,3.56,.035,16,stone,0,true);
      block(0,.14,-2,14,.027,3.38,stone,0,true);
      for(const a of [-1,1]){
        grow(a*4.68,-4.31,1.67);flowers(a*5.53,6.73);
        if(has(0))table(a*4.68,2.38,gold);
      }
      if(concept===0){
        block(0,.18,-2.44,7.87,.12,6.49,0xe9b971);
        for(const a of [-1,1]){
          const u=a*2;
          canopy(u,3.65,-3.5,1.94,a>0?red:teal);
          block(u,1.96,-3.5,2.4,.21,2.4,wood);
          for(const b of [-1,1])block(u+b,0,-3.5,.22,2,.22,teal);
          quad(at(u-.61,2.17,-2.27),at(u-.61,.36,.65),at(u+.61,.36,.65),at(u+.61,2.17,-2.27),red);
        }
        block(0,1.96,-3.5,2,.19,1.18,wood);
      }else if(concept===1){
        block(0,.16,-2.7,6.19,.58,6.18,wood);
        for(const a of [-1,1])for(const b of [-1,1])block(2.78*a,.74,-2.7+b*2.78,.24,3.77,.24,cream);
        canopy(0,4.48,-2.7,4.48,teal);
      }else{
        for(let j=-3;j<=3;j++){
          flowers(j*1.96,-.32);flowers(j*1.96,-4.32);
          grow(j*1.78,-2.43,1.19);
        }
      }
      if(has(1)){
        for(const [y,r] of [[.18,1.86],[1.23,1.03],[1.98,.54]]){
          block(0,y,4.27,r*2,.31,r*2,cream);
          block(0,y+.31,4.27,r*1.76,.05,r*1.76,0x45969c);
          block(0,y+.36,4.27,.33,.78,.33,0x66d3df);
        }
      }
      if(has(2)){
        for(let j=0;j<5;j++){
          for(const a of [-1,1])block(-6+j*.69,.14,5.05+a*.51,.095,1.04,.095,teal);
          block(-6+j*.69,1.18,5.05,.11,.11,1.12,teal);
        }
      }
    }

    if(id==='street'){
      const colors=[red,teal,gold,0x80558c];
      for(const [j,u] of [-11,-4,4,11].entries()){
        const color=colors[j];
        if(concept===0){
          block(u,.14,-2.12,4.83,1.15,1.8,color);
          for(const a of [-1,1])block(u+a*2.19,1.29,-2.11,.16,2,.16,wood);
          awning(u,3.28,-2.62,5.52,color);
          for(let k=-5;k<=5;k++)block(u+.39*k,1.29,-1.72,.34,.33,.52,k%2?gold:0x8aae4a);
        }else if(concept===1){
          table(u,-3.8,color);table(u,.51,color);
        }else{
          mural(u,.15,-3.91,3.17);
          for(const a of [-1,1])flowers(u+a*1.56,-3.52);
          block(u,.14,.4,1.21,1.72,1.21,color);
          block(u,1.86,.4,2,.4,2,cream);
        }
        if(has(0))grow(u,4.81,1.78);
      }
      for(const a of [-1,1])block(a*4.25,.14,6,.21,4.33,.25,metal);
      label(10+concept,0,3.18,6.19,8.53,1.33);
      for(let i=0;i<13;i++)block(-12+i*2,.15,2.43,1.89,.016,.68,colors[i%4]);
      if(has(1)){
        for(const v of [-5.3,2.89]){
          for(const a of [-1,1])block(a*14,.14,v,.14,5.12,.14,metal);
          const sag=i=>5.26-1.71*Math.cos(i*Math.PI/28);
          for(let i=-14;i<14;i++){
            quad(at(i,sag(i),v),at(i+1,sag(i+1),v),at(i+1,sag(i+1)+.08,v),at(i,sag(i)+.08,v),metal);
            block(i,sag(i)-.26,v,.23,.26,.23,bulb);
          }
        }
      }
      if(has(2)){
        block(8,.43,5.4,3.54,1.26,1.68,red);
        for(const u of [6.93,9.07])block(u,.14,5.4,.66,.67,1.82,metal);
        canopy(8,2.69,5.4,1.98,gold);
        label(14,8,.79,6.3,2.32,.79);
      }
    }

    // MP-116. Add to the original model, leaving its concept and installed
    // features in place. Reserve the central approach for arriving visitors.
    const tier=project.tier||1,capacity=project.path===0;
    if(tier<2)return;
    const copper=0xb86d38,sky=0x80cbd4;
    function lantern(u,y,v,h,color=gold){
      block(u,y,v,.12,h,.12,metal);
      block(u,y+h,v,.52,.72,.52,color);
      block(u,y+h+.72,v,.66,.12,.66,metal);
      block(u,y+h+.84,v,.15,.19,.15,gold);
    }
    function pennant(u,y,v,color){
      block(u,y,v,.1,2.85,.1,metal);
      tri(at(u,y+2.8,v),at(u,y+1.82,v),at(u+1.65,y+2.38,v+.27),color);
    }
    // Long pitched roofs with a ridge cap and triangular gable ends.
    function roof(u,y,v,w,d,h,color,trim){
      for(const a of [-1,1]){
        const l=u-a*w/2,r=u+a*w/2;
        quad(at(l,y+h,v),at(l,y,v+a*d/2),at(r,y,v+a*d/2),at(r,y+h,v),color);
        tri(at(r,y,v+a*d/2),at(r,y,v-a*d/2),at(r,y+h,v),trim);
        block(u,y-.09,v+a*d/2,w,.14,.17,trim);
      }
      block(u,y+h,v,w,.12,.18,trim);
    }
    if(id==='cinema'){
      if(capacity){
        // Box office opposite the snack bar, then two stepped roof volumes.
        block(3.77,.14,5.07,2.64,2.78,1.87,navy);
        glazing(3.77,.17,6.03,2.32,2.42);
        awning(3.77,2.81,5.81,2.78,teal);
        if(tier>=3){
          block(0,8.53,-3.63,12.31,2.85,5.12,teal,1);
          for(let j=-3;j<=3;j++)glazing(j*1.64,9.06,-1.02,1.34,1.7);
          block(0,11.38,-3.63,12.75,.32,5.47,cream);
        }
        if(tier>=4){
          block(0,11.7,-3.63,10.39,3.51,4.54,navy);
          for(let j=-5;j<=5;j++)block(j*.87,11.74,-1.26,.47,3.47,.28,j%2?teal:gold);
          roof(0,15.21,-3.63,11,4.94,1.09,teal,cream);
        }
      }else{
        block(0,.15,6.96,4.91,.03,4.88,0xbc122e);
        for(const a of [-1,1]){
          block(a*2.38,.18,6.96,.11,.02,4.88,gold);
          for(let j=0;j<4;j++)block(a*2.63,.14,5.16+j*1.34,.13,1.04,.13,gold);
          block(a*2.63,1.05,7.17,.07,.09,4.09,red);
        }
        if(tier>=3){
          for(const a of [-1,1])block(a*2.76,.14,9,.18,2.76,.18,gold);
          block(0,2.83,8,5.88,.24,2.83,red);
          for(let j=-7;j<=7;j++)block(j*.39,2.66,9.38,.21,.22,.13,bulb);
        }
        if(tier>=4)for(const a of [-1,1]){
          for(let j=0;j<3;j++){
            const u=a*(3.44+j*1.21),h=6.77-j*1.28;
            block(u,8.53,.67,.62,h,.72,navy);
            block(u,8.53,1.06,.32,h,.13,0xff3698);
            lantern(u,8.53+h,.67,.14,bulb);
          }
        }
      }
    }
    if(mill){
      // The existing wings support the additions. Keep the central stack,
      // clock and terrace clear even on the three-storey loft variant.
      if(capacity){
        block(-12.25,.14,-2.56,3,10.12,5.37,metal);
        mass(-12.25,-2.56,3,5.37);
        for(let j=0;j<3;j++)glazing(-12.25,.41+3.22*j,.18,2.27,2.76,sky);
        for(const a of [-1,1])block(-12.25+a*1.31,.14,.16,.16,10.12,.27,gold);
        block(-12.25,10.26,-2.56,3.38,.51,5.68,gold);
      }
      for(let level=2;level<=tier;level++)for(const a of [-1,1]){
        const u=a*7.7;
        if(capacity){
          if(level>2){
            const j=level-3,y=4.84+4.61*j;
            block(u,y,-5.14,6.11,4.27,13.78,0xa54b39,1);
            for(let k=-2;k<=2;k++){
              block(u+a*3.08,y+.64,-5.14+k*2.61,.17,2.91,1.91,j?glass:0x3d5965);
              block(u+a*3.2,y+.64,-5.14+k*2.61,.12,2.91,.1,cream);
            }
            for(let k=-1;k<=1;k++)glazing(u+1.83*k,y+.64,1.81,1.51,2.91);
            block(u,y+4.27,-5.14,6.48,.34,14.11,metal);
            if(j)roof(u,y+4.61,-5.14,6.51,14,1.44,copper,cream);
          }
        }else{
          if(level===2)for(let j=0;j<4;j++)roof(u,4.84,-10.34+j*3.38,5.34,2.85,1.19,sky,teal);
          if(level===3){
            for(const b of [-1,1])for(let j=-2;j<=2;j++){
              block(u+b*2.87,4.84,-5.14+j*2.55,.13,4.16,2.55,0x3d5965);
              block(u+b*2.87,4.84,-6.39+j*2.55,.21,4.16,.14,teal);
            }
            for(const b of [-1,1])block(u,4.84,-5.14+b*6.41,5.75,4.16,.13,sky);
            roof(u,9,-5.14,6.13,13.46,1.38,sky,teal);
          }
          if(level===4){
            block(u,9,-5.14,4.41,3.92,5.28,teal);
            glazing(u,9.54,-2.44,4,2.87,sky);
            roof(u,12.92,-5.14,4.96,5.73,2.03,sky,gold);
            for(const b of [-1,1])lantern(u+b*2.13,12.92,-5.14,2.02);
          }
        }
      }
    }
    if(id==='shop'){
      if(capacity){
        block(5.74,.96,3.27,2.22,.33,.87,teal);
        block(5.74,2.57,3.35,2.37,.26,.98,gold);
        for(const a of [-1,1])block(5.74+a*1.06,1.29,3.54,.1,1.28,.1,teal);
        if(tier>=3){
          block(7.32,.14,-.43,1.04,1.03,6.58,teal);
          for(let j=-3;j<=3;j++)block(7.31,1.17,-.43+j*.83,.72,.43,.65,j%2?gold:wood);
          for(const v of [-3.65,2.76])lantern(7.31,1.17,v,2.04);
        }
        if(tier>=4){
          // Extend above the original skyline, including an upstairs flat.
          const y=has(2)?8.66:4.92;
          block(0,y,-2.14,7.58,3.31,5.4,teal,2);
          for(let j=-1;j<=1;j++)glazing(j*2.35,y+.51,.64,1.98,2.2);
          roof(0,y+3.31,-2.14,8.13,6,1.24,teal,cream);
        }
      }else{
        block(-3.63,.14,3.45,3.32,.91,.79,navy);
        for(let j=-2;j<=2;j++)block(-3.63+j*.59,1.05,3.45,.44,.26+.08*(j%2),.58,j%2?gold:cream);
        block(-3.63,1.51,3.45,3.41,.1,.83,gold);
        if(tier>=3){
          for(const a of [-1,1])lantern(a*4,4.6,3.01,.11);
          block(0,3.07,3.01,8.16,.16,.17,gold);
          block(0,4.45,3.01,8.16,.16,.17,gold);
          for(const a of [-1,1])block(a*4,3.23,3.01,.16,1.22,.17,gold);
        }
        if(tier>=4){
          for(const a of [-1,1]){
            block(a*6.51,.14,3.22,.7,4.61,.6,navy);
            block(a*6.51,.14,3.57,.21,4.61,.11,gold);
            lantern(a*6.51,4.75,3.22,.44);
          }
          const y=has(2)?8.66:4.92;
          roof(0,y,-1.22,12.84,7.61,2.45,navy,gold);
          for(let j=-2;j<=2;j++)block(j*2.32,y+.16,2.26,1.2,.74,.61,gold);
        }
      }
    }
    if(id==='park'){
      // Behind the grove a narrow playing green or garden promenade leaves
      // the picnic tables, play equipment and fountain accessible.
      block(0,.18,-6.51,13.71,.04,2.57,capacity?0x56984a:stone);
      if(capacity){
        for(const a of [-1,1]){
          block(0,.22,-6.51+a*1.1,12.47,.02,.09,cream);
          block(6.72*a,.16,1.18,2.24,.03,8.45,0x56984a);
          for(let j=0;j<5;j++)block(6.72*a,.19,-2.51+j*1.5,2.21,.02,.12,cream);
          pennant(a*6.01,.22,-6.5,a>0?red:teal);
          pennant(a*5.09,.22,5.99,a>0?teal:red);
        }
        if(tier>=3)for(const a of [-1,1]){
          for(const b of [-1,1])block(a*5.24,.22,-6.51+b*.9,.18,2.49,.18,cream);
          block(a*5.24,2.71,-6.51,.18,.2,2.03,cream);
          for(let j=-2;j<=2;j++)block(a*5.26,.22,-6.51+j*.32,.05,2.49,.05,teal);
          block(a*7.42,.22,4.14,.14,3.62,.14,teal);
          block(a*7.42,3.84,4.14,.17,1.14,2.02,cream);
          block(a*7.01,3.88,4.14,.82,.14,.77,red);
        }
        if(tier>=4)for(const a of [-1,1]){
          for(let j=0;j<3;j++)block(a*(6.35+j*.53),.14,.25,.53,.47+j*.48,6.34,j%2?cream:teal);
          for(const b of [-1,1])lantern(a*7.36,.14,3.36*b,4.19,bulb);
          block(a*6.89,4.32,0,1.98,.19,6.59,red);
        }
      }else{
        for(const a of [-1,1]){
          for(let j=0;j<3;j++)flowers(a*(1.55+j*2.1),-7.37);
          lantern(a*6.49,.22,-6.54,2.88);
        }
        if(tier>=3)for(const a of [-1,1]){
          for(const b of [-1,1])block(3.46*a,.22,-6.32+b*1.12,.27,3.9,.27,cream);
          block(a*2.66,.22,-6.27,1.81,.7,.54,wood);
        }
        if(tier>=3)roof(0,4.12,-6.32,7.78,2.96,1.62,teal,cream);
        if(tier>=4){
          for(const a of [-1,1]){
            block(a*1.61,4.12,-6.32,.26,3.3,.26,cream);
            lantern(a*1.61,7.42,-6.32,.21);
          }
          roof(0,7.42,-6.32,4.88,2.85,1.43,red,gold);
          pennant(0,8.85,-6.32,teal);
        }
      }
    }
    if(id==='street'){
      if(capacity){
        for(const u of tier===2?[0]:[0,-6,6,-12,12]){
          block(u,.14,-6.84,4.52,1.12,1.42,teal);
          for(const a of [-1,1])block(u+a*2,.14,-6.84,.16,3.17,.16,wood);
          for(let j=-3;j<=3;j++)block(u+j*.53,1.26,-6.84,.42,.34,.71,j%2?red:gold);
          roof(u,3.31,-6.84,5.52,1.98,1.14,u?red:gold,cream);
        }
        if(tier>=4){
          for(const u of [-14.64,-9,-3,3,9,14.64])block(u,.14,-6.8,.32,5.85,.32,teal);
          roof(0,5.99,-5.16,30.5,5.39,2.16,teal,gold);
        }
      }else{
        for(const a of [-1,1]){
          for(const u of [1.97,13.97])lantern(a*u,.14,5.89,3.4,red);
        }
        const arches=tier<3?[]:tier===3?[6.12]:[6.12,.21,-5.89];
        for(const v of arches){
          for(const a of [-1,1])block(a*5.83,.14,v,.43,5.48,.44,teal);
          const rim=(i,r)=>at(r*Math.cos(i*Math.PI/18),5.62+.57*r*Math.sin(i*Math.PI/18),v);
          for(let i=0;i<18;i++){
            quad(rim(i,5.59),rim(i,6.04),rim(i+1,6.04),rim(i+1,5.59),i%2?gold:red);
            const a=i*Math.PI/18;
            block(5.53*Math.cos(a),5.31+3.15*Math.sin(a),v,.24,.31,.24,bulb);
          }
        }
      }
    }
  }

  const blockBays=(length,unit)=>Math.max(1,Math.round(length/[1.37,2,2.74][unit]));
  function blockFootprint({form,coverage,unit},width,edge){
    const radius=Math.sqrt(coverage/100/(form===0?1:.84));
    const w=(width-1.7)*radius,d=(2*edge-3.7)*radius,l=-w/2,r=w/2;
    const rear=-.67-d/2,front=-.67+d/2;
    const cutX=r-w*.42,cutZ=front-d*.38;
    const frontage=(form===1?cutX:r)-l;
    const bays=blockBays(frontage,unit);
    const entryX=form===2?0:l+frontage*(Math.floor(bays/2)+.5)/bays;
    return {w,d,l,r,rear,front,cutX,cutZ,entryX};
  }

  // MP-132. One street-facing model for the live draft and the completed project.
  function mixedUseBlock(project,{width,edge,at,block,mass,grow}){
    const {form,coverage,floors,unit,retail,parking,amenity,structure}=project.block;
    const [wall,trim,base,accent]=[
      [0xa16a44,0xecd8b0,0x665344,0x3a7268],
      [0xad6250,0xf3d3a0,0x69473e,0x2b766a],
      [0x76929b,0xdbe7e4,0x475960,0x336470]
    ][structure];
    const glassDark=0x293f49,cream=0xf2d9ac,paving=0xbdb2a1,foliage=0x698449;
    const floorHeight=2.58,groundHeight=3.27,roofY=.14+groundHeight+(floors-1)*floorHeight;
    // Balance the floorplate across the available land and leave a public
    // forecourt. Both voids use the same fraction of their outer rectangle.
    const {w,d,l,r,rear,front,cutX,cutZ,entryX}=blockFootprint(project.block,width,edge);
    const innerX=w*.20,innerD=d*.20;
    const innerRear=-.67-innerD,innerFront=-.67+innerD,portal=Math.min(1.05,innerX*.9);
    const outer=[[l,front],[r,front],[r,rear],[l,rear]];
    const outline=form===1?[[l,front],[cutX,front],[cutX,cutZ],[r,cutZ],[r,rear],[l,rear]]:outer;
    const court=[[-innerX,innerFront],[-innerX,innerRear],[innerX,innerRear],[innerX,innerFront]];

    function wing(a,b,c,e,passage=false){
      const u=(a+b)/2,v=(c+e)/2,breadth=b-a,depth=e-c;
      if(passage){
        if(floors>1)block(u,.14+groundHeight,v,breadth,roofY-.14-groundHeight,depth,wall,structure===1?1:0);
        for(const [left,right] of [[a,-portal],[portal,b]]){
          block((left+right)/2,.14,v,right-left,groundHeight,depth,base);
          mass((left+right)/2,v,right-left,depth);
        }
      }else{
        block(u,.14,v,breadth,roofY-.14,depth,wall,structure===1?1:0);
        mass(u,v,breadth,depth);
      }
      block(u,roofY,v,breadth,.13,depth,0x787773);
    }
    if(form===1){
      wing(l,r,rear,cutZ);
      wing(l,cutX,cutZ,front);
    }else if(form===2){
      wing(l,r,innerFront,front,true);
      wing(l,r,rear,innerRear);
      wing(l,-innerX,innerRear,innerFront);
      wing(innerX,r,innerRear,innerFront);
    }else wing(l,r,rear,front);

    // All facade details use their wall's own outward-facing coordinates.
    function face(a,b){
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const u=(b[0]-a[0])/length,v=(b[1]-a[1])/length;
      const point=(s,y,o)=>at(a[0]+s*u-o*v,y,a[1]+s*v+o*u);
      const rect=(start,y,wide,tall,color,o=.014)=>{
        const end=start+wide;
        quad(point(start,y,o),point(end,y,o),point(end,y+tall,o),point(start,y+tall,o),color);
      };
      const rail=(start,y,wide,tall,depth,color)=>{
        const [x,,z]=point(start+wide/2,y,depth/2);
        box(x,y,z,Math.abs(u)*wide+Math.abs(v)*depth,tall,Math.abs(u)*depth+Math.abs(v)*wide,color);
      };
      return {length,point,rect,rail};
    }
    function facade(a,b,{shops=0,lobby=false,passage=false,courtyard=false}={}){
      const {length,point,rect,rail}=face(a,b);
      const bays=blockBays(length,unit),span=length/bays;
      const detail=!courtyard&&b[0]>=a[0];
      const portalWidth=passage?portal*2:0;
      const gapStart=(length-portalWidth)/2,gapEnd=(length+portalWidth)/2;
      const shopBays=Math.min(bays-(lobby?1:0),Math.ceil(retail/100*bays));
      const retailColors=[accent,0x984d3c,0xc29754,0x507174];
      const display=[0xe8ab65,0xe4c292,0x9dc7bc,0xa5bec5];
      const openings=Math.max(1,Math.min(shopBays,shops));

      for(let floor=1;floor<floors;floor++){
        const y=.14+groundHeight+(floor-1)*floorHeight;
        rect(0,y+.05,length,.17,trim);
        for(let j=0;j<bays;j++){
          const x=j*span,frame=span*(unit===0?.63:unit===1?.74:.81);
          const start=x+(span-frame)/2;
          const pane=(j+2*floor+(b[1]<a[1]?3:0))%6;
          const color=[0x638896,0x7f9eaa,0xbeb59b,0xe0b985,0x557682,0x91a6a3][pane];
          rect(start,y+.44,frame,1.83,structure===2?glassDark:trim,.023);
          rect(start+.104,y+.56,frame-.208,1.59,color,.033);
          rect(start+frame*.52,y+.56,.065,1.59,glassDark,.045);
          if(detail)rect(start+.104,y+1.6,frame-.208,.045,cream,.046);
          if(detail&&unit!==0&&(j+floor)%3===0){
            const sillDepth=unit===2?.38:.19;
            const left=start-.07,right=start+frame+.07;
            quad(point(left,y+.44,.01),point(right,y+.44,.01),
              point(right,y+.44,sillDepth),point(left,y+.44,sillDepth),trim);
            rect(left,y+.31,right-left,.13,trim,sillDepth);
            const bars=unit===2?4:2;
            const outside=sillDepth+.014;
            rect(start,y+.97,frame,.065,glassDark,outside);
            for(let k=0;k<=bars;k++)rect(start+k*frame/bars,y+.45,.046,.55,glassDark,outside);
          }
          if(structure===0||structure===2)rect(x+.025,y+.14,.105,2.39,structure===0?base:trim,.026);
        }
      }
      rail(0,roofY,length,.37,.12,base);
      rail(0,roofY+.37,length,.11,.22,trim);

      // A covered passage cuts through the courtyard's front volume.
      if(portalWidth){
        for(const start of [gapStart-.12,gapEnd]){
          rect(start,.16,.12,3.04,trim,.036);
        }
        rect(gapStart,2.99,portalWidth,.28,accent,.03);
        rect(gapStart+.17,3.04,portalWidth-.34,.055,cream,.042);
      }
      for(let j=0,shopIndex=0;j<bays;j++){
        const x=j*span,center=x+span/2,frame=span-.25,start=x+.125;
        if(portalWidth&&start<gapEnd&&start+frame>gapStart)continue;
        const reception=lobby&&!portalWidth&&j===Math.floor(bays/2);
        const shop=shops>0&&!reception&&shopIndex<shopBays;
        if(shop){
          const store=Math.floor(shopIndex++*openings/Math.max(1,shopBays));
          const color=retailColors[store%retailColors.length];
          rect(start,.17,frame,2.48,glassDark);
          rect(start+.12,.38,frame-.24,1.96,display[store%display.length],.024);
          rect(start+frame*.65,.37,.071,1.99,glassDark,.034);
          rect(start+.1,1.94,frame-.2,.07,glassDark,.036);
          rect(start+.15,.53,frame*.30,.34,base,.038);
          rect(start+.2,.87,frame*.23,.25,cream,.041);
          rect(start,2.49,frame,.45,color,.041);
          rect(start+frame*.25,2.65,frame*.50,.072,cream,.054);
          const end=start+frame,drop=2.41;
          quad(point(start,2.66,.05),point(end,2.66,.05),point(end,drop,.64),point(start,drop,.64),color);
          rect(start,drop-.11,frame,.11,color,.642);
          for(let k=1;k<4;k++)rect(start+k*frame/4-.036,drop-.11,.072,.11,cream,.648);
        }else{
          const inset=reception?.12:.26;
          rect(start+inset,.43,frame-2*inset,1.81,trim);
          rect(start+inset+.09,.51,frame-2*inset-.18,1.65,glassDark,.026);
          rect(center-.024,.50,.048,1.67,trim,.038);
          if(reception){
            rect(start,.14,frame,2.46,glassDark,.048);
            rect(start+.1,.30,frame-.2,1.99,0x96b3b2,.056);
            rect(center-.04,.14,.08,2.32,glassDark,.066);
            rect(start+.09,2.33,frame-.18,.15,cream,.071);
            rail(start-.025,2.58,frame+.05,.16,.51,accent);
          }
        }
      }
      if(!portalWidth)rect(0,.14,length,.16,base,.045);
    }
    const facingShops=project.study?.shops??(retail?1:0);
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length];
      facade(a,b,i===0?{shops:facingShops,lobby:true,passage:form===2}:{shops:form===1&&i===2?facingShops:0});
    }
    if(form===2){
      for(let i=0;i<court.length;i++)facade(court[i],court[(i+1)%court.length],{passage:i===3,courtyard:true});
      for(const side of [-1,1])block(side*portal,.14,(innerFront+front)/2,.13,2.98,front-innerFront,base);
    }

    const courtWalk=form===2?innerFront:front;
    block(entryX,.145,(courtWalk+edge)/2,Math.min(2.1,w*.28),.035,edge-courtWalk,paving,0,true);
    const [entryWorldX,,entryWorldZ]=at(entryX,.14,front+.32);
    record?.('tycoon-block-entrance',entryWorldX,entryWorldZ,Math.min(2.1,w*.28),.52);
    function bed(u,y,v,wide,depth){
      block(u,y,v,wide,.26,depth,base);
      block(u,y+.26,v,wide*.91,.12,depth*.84,foliage);
      for(const a of [-1,1])block(u+a*wide*.24,y+.38,v,wide*.24,.18,depth*.53,a===1?0x9aa85e:0x7c9856);
    }
    function bench(u,y,v){
      block(u,y+.44,v,1.31,.10,.39,0xb17c53);
      for(const a of [-1,1])block(u+a*.44,y,v,.12,.44,.29,base);
    }
    const yard=form===2?-.67:(front+edge)/2,yardX=form===1?r*.70:0;
    const yardSpan=form===2?innerX:Math.min(3,w*.30);
    if(amenity===0){
      for(const a of [-1,1]){
        bed(yardX+a*yardSpan*.76,.15,yard,Math.min(1.35,yardSpan*.61),.76);
        bed(r*.56+a*w*.16,roofY+.13,rear+d*.15,Math.min(1.55,w*.20),.68);
      }
    }else if(amenity===1){
      block(yardX,.181,yard,yardSpan*1.94,.02,1.41,paving,0,true);
      for(const a of [-1,1])bench(yardX+a*yardSpan*.69,.20,yard);
      block(r*.44,roofY+.13,rear+d*.16,.83,.25,.83,accent);
      bench(r*.44,roofY+.13,rear+d*.31);
    }else{
      const panelWidth=Math.min(1.76,w*.19),panelDepth=Math.min(1.12,d*.24);
      for(let i=0;i<3;i++){
        const x=l+w*.26+i*panelWidth*1.12,z=rear+d*.14;
        const point=(u,y,v)=>at(x+u,roofY+y,z+v);
        block(x,roofY+.13,z,panelWidth*.21,.40,panelDepth*.72,base);
        quad(point(-panelWidth/2,.39,panelDepth/2),point(panelWidth/2,.39,panelDepth/2),
          point(panelWidth/2,.77,-panelDepth/2),point(-panelWidth/2,.77,-panelDepth/2),0x304b64);
        for(const sign of [-1,1])block(x+sign*panelWidth*.23,roofY+.51,z,.025,.29,.027,trim);
      }
    }
    block(l+w*.16,roofY+.13,rear+d*.13,.88,.52,.80,trim);
    block(l+w*.16,roofY+.65,rear+d*.13,1.05,.13,.95,base);

    if(parking===1){
      const depth=Math.min(2.42,edge-front-.12);
      const stalls=Math.min(Math.max(1,project.study?.spaces??3),width>20?5:3),stall=1.15;
      const side=form===1?-1:1,center=side*(width/2-stalls*stall/2-.33),v=edge-depth/2-.12;
      block(center,.146,v,stalls*stall,.04,depth,0x686b6a);
      for(let j=0;j<=stalls;j++){
        const x=center+(j-stalls/2)*stall;
        block(x,.19,v,.036,0,depth*.83,cream);
        if(j<stalls&&j%2===0){
          block(x+stall/2,.18,v,.73,.30,depth*.70,j===0?accent:0xa45740);
          block(x+stall/2,.48,v-.06,.64,.24,depth*.36,glassDark);
        }
      }
    }else if(parking===2){
      const x=-width*.34,v=(front+edge)/2;
      block(x,.148,v,1.72,.04,edge-front,glassDark);
      for(const a of [-1,1])block(x+a*.85,.19,v,.11,.39,edge-front,trim);
      block(x,.66,front-.015,1.76,1.09,.095,glassDark);
      block(x,1.75,front+.02,1.94,.12,.24,trim);
    }else{
      for(const a of [-1,1]){
        const x=a*(width/2-1.05),v=edge-.93;
        grow(x,v,.56);
      }
    }
  }
