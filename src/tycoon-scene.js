  // MP-114. Each block claims real grid cells. Only its privately owned
  // front apron extends past the parcel, up to the Main Street sidewalk.
  function investmentsAlongMain({layout,projects}){
    const claimed=new Set(),oldSeed=seed;
    for(const [id,[i,j]] of Object.entries(layout)){
      for(let u=Math.floor(i);u<=Math.ceil(i);u++)
        for(let v=Math.floor(j);v<=Math.ceil(j);v++)claimed.add(cell(u,v));
      const x=world(i),z=world(j);
      seed=oldSeed;
      investment(id,x,z,projects.find(p=>p.id===id));
      flush(x,z,'lot');
    }
    seed=oldSeed;
    return claimed;
  }

  function investment(id,x,z,project){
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
    const count=Math.min(8,Math.ceil((project.customers||0)/250));
    for(let i=0;i<count;i++){
      const a=i%4<2?1:-1,face=i%2?1:-1;
      const u=a*(mill?2.7:1.62)+.47*face;
      const v=edge-(i<4?.46:1.89)+.12*face;
      const [px,py,pz]=at(u,.14,v);
      resident(px,py,pz,Math.abs(x)+i,-s*face,0,'stand',0,true,project.audience===1);
      record?.('tycoon-visitor',px,pz,.4,.4);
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
  }
