  // Local planning coordinates. A parcel is sixteen metres on each side.
  const map=ENGINE.MILLBROOKE.map;
  const cell=(x,y)=>x>=0&&x<map.width&&y>=0&&y<map.height?map.grid[y*map.width+x]:null;
  const world=i=>(i-11)*16;
  const ground=0x86a45b;
  box(0,-1,0,1600,.88,1600,ground);
  const directions=[[0,1],[1,0],[0,-1],[-1,0]];
  function solid(kind,x,z,w,d){
    record?.(kind,x,z,w,d);
    footprints.push({x,z,halfWidth:w/2+.24,halfDepth:d/2+.24});
  }
  // Continuous centreline interpolates between actual water cells. The bridge
  // is the only crossing, even where a diagonal bank meets a parcel edge.
  const centres=Array.from({length:map.height},(_,y)=>world(map.grid.find(c=>c.y===y&&(c.t==='water'||c.t==='bridge')).x));
  function creek(z){
    const row=Math.min(23,Math.max(0,z/16+11)),i=Math.floor(row);
    const t=row-i;
    return centres[i]+t*t*(3-2*t)*((centres[i+1]??centres[i])-centres[i]);
  }
  function bankStrip(z,a,b,h,col,layer=0){
    const u=creek(z),v=creek(z+2);
    const p=[u+a,h,z],q=[v+a,h,z+2],r=[v+b,h,z+2],s=[u+b,h,z];
    tri(p,q,r,col,layer);tri(r,s,p,col,layer);
  }
  function water(){
    for(let z=-600;z<608;z+=2)bankStrip(z,-5,5,-.015,0x45969c,6);
  }
  for(let z=-600;z<608;z+=2){
    bankStrip(z,-6,-5,-.028,0xafa185);
    bankStrip(z,5,6,-.028,0xafa185);
  }
  // Willow clumps and gravel bars break up the banks outside bridge approaches.
  for(let z=-181;z<200;z+=2){
    if(Math.abs(z)<10||Math.abs(z-144)<10)continue;
    for(const side of [-1,1]){
      const x=creek(z)+side*5.65;
      if(random()<.72)copse(x,z,.32+random()*.74);
      if(random()<.32)box(x,-.04,z,.83,.14,.62,0x8e8b7a);
    }
  }
  function copse(x,z,r){
    spray(x,-.12,z,r,0,16,0xa8c493);
    spray(x,-.12,z,r,1.57,16,0xb2c890);
  }

  // The occupied valley floor stays level. Lower hills rise beyond the farms,
  // while the gaps in the outer ridges follow the creek and road approaches.
  const turn=2*Math.PI;
  const smooth=(a,b,x)=>{
    const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
    return t*t*(3-2*t);
  };
  function hillHeight(x,z){
    const r=Math.hypot(x,z),a=Math.atan2(z,x);
    const edge=Math.max(Math.abs(x)-278,Math.abs(z)-270);
    const foothill=32+13*Math.cos(3*a+.6)+12*Math.sin(7*a-1)+7*Math.cos(13*a);
    const crest=74+19*Math.sin(4*a+1)+11*Math.cos(9*a)+8*Math.sin(17*a);
    const nearRise=smooth(-6,82,edge+8*Math.sin(6*a))*(1-smooth(386,550,r));
    const farRise=smooth(360,515+25*Math.sin(5*a),r)*(1-.64*smooth(541,695,r));
    const creekGap=smooth(40,115,Math.abs(x-creek(z)));
    const roadGap=smooth(28,54,Math.min(Math.abs(z),Math.abs(z-144)));
    const passes=roadGap+(1-roadGap)*smooth(358,428,Math.abs(x));
    return -.54+(nearRise*foothill+farRise*crest)*creekGap*passes;
  }
  const terrainPoint=(x,z)=>[x,hillHeight(x,z),z];
  const bands=[248,260,272,284,296,308,320,332,345,358,372,386,401,416,432,448,
    464,481,498,515,532,550,570,594,620,650,683,718];
  const sectors=128;
  const rings=bands.map(radius=>Array.from({length:sectors},(_,i)=>{
    const a=i*turn/sectors;
    return terrainPoint(radius*Math.cos(a),radius*Math.sin(a));
  }));
  const blendColor=(a,b,t)=>{
    let result=0;
    for(const shift of [16,8,0]){
      const start=(a>>shift)&255,end=(b>>shift)&255;
      result|=Math.round(start+(end-start)*t)<<shift;
    }
    return result;
  };
  function hillside(a,b,c){
    const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
    const h=(a[1]+b[1]+c[1])/3,r=Math.hypot(x,z);
    const patch=.5+.22*Math.sin(x*.042+z*.025)+.18*Math.cos(z*.049-x*.021);
    const green=blendColor(ground,0x658450,smooth(0,18,h));
    const forest=blendColor(green,0x345c43,smooth(8,67,h)*patch);
    const stone=smooth(70,128,h)*smooth(.43,.84,patch);
    const color=blendColor(forest,0x787d68,stone);
    const distant=blendColor(color,0x526c67,smooth(427,635,r)*.7);
    const uv=p=>[p[0]/58,p[2]/58];
    tri(a,b,c,distant,h>5?24:4,[uv(a),uv(b),uv(c)]);
  }
  for(let j=1;j<rings.length;j++){
    for(let i=0;i<sectors;i++){
      const next=(i+1)%sectors;
      const [a,b,c,d]=[rings[j-1][i],rings[j-1][next],rings[j][next],rings[j][i]];
      if(Math.max(a[1],b[1],c[1],d[1])<=-.54)continue;
      hillside(a,b,c);hillside(c,d,a);
    }
  }

  // Offset layers of foliage give crowns depth from above without an
  // opaque polygon sticking through the branches at eye level.
  function woodedTree(x,z,r,conifer){
    const near=Math.max(Math.abs(x),Math.abs(z))<220;
    const y=near?-.12:hillHeight(x,z)-1.35;
    const a=random()*turn,tint=pick(conifer?[0xaac6a8,0xd6e1c8]:[0xc8d6a2,0xd4e6ab,0xb1c897]);
    const layer=conifer?22:16;
    if(near){
      const trunk=(j,h,w)=>[x+w*Math.cos(j*turn/6),y+h,z+w*Math.sin(j*turn/6)];
      for(let j=0;j<6;j++)quad(trunk(j,0,.18),trunk(j,r,.085),trunk(j+1,r,.085),trunk(j+1,0,.18),0x594432);
      record?.('forestTrunk',x,z,.36,.36);
      footprints.push({x,z,halfWidth:.31,halfDepth:.31});
    }
    const size=conifer?r:r*.84;
    for(let i=0;i<3;i++)spray(x,y+(conifer?0:r*.31),z,size,a+i*turn/6,layer,tint);
    for(let i=0;i<(near?6:3);i++){
      const angle=a+i*2.4,u=Math.cos(angle)*r*.39,v=Math.sin(angle)*r*.39;
      const h=y+r*(.42+.11*(i%3)),w=r*(conifer?.4:.55);
      spray(x+u,h,z+v,w,angle+1.57,16,tint);
      if(near){
        const p=[x+u-v,h+w,z+v+u],q=[x+u+v,h+w,z+v-u];
        const b=[x-u,h+1.76*w,z-v];
        tri(p,b,q,tint,16,[[.12,.6],[.5,.17],[.88,.6]]);
      }
    }
  }
  for(let grove=0;grove<44;grove++){
    const a=grove*turn/44+random()*.19;
    const r=319+random()*220;
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    for(let i=0;i<16;i++){
      const px=x+(random()-.5)*100,pz=z+(random()-.5)*100;
      const h=hillHeight(px,pz);
      if(h<2||h>139||Math.abs(px-creek(pz))<19)continue;
      const fir=random()<.14+.18*smooth(15,65,h);
      woodedTree(px,pz,2.5+random()*(fir?6.4:5.1),fir);
    }
  }

  // Thin tree lines follow the contours. Their silhouettes break up the
  // ridge while the ground texture fills the gaps between distant stands.
  for(let i=0;i<1480;i++){
    const angle=turn*i/1480,r=330+random()*169;
    const x=Math.cos(angle)*r,z=Math.sin(angle)*r,h=hillHeight(x,z);
    if(h<4||Math.abs(x-creek(z))<24)continue;
    spray(x,h-2.8,z,4.6+random()*4.4,angle+Math.PI/2,random()<.22?22:16,0x9cae8a);
  }
  const crops=[0xcabb68,0x799240,0xb2aa4b,0x859c4a,0xc2a36a];
  function field(x,z,w,d,crop){
    const outline=[
      [-.5,-.46],[-.5,.25],[-.39,.5],[.35,.48],[.5,.27],[.47,-.44],[.13,-.5]
    ].map(([a,b])=>[a*w,b*d]);
    const angle=(random()-.5)*(crop ? .045 : .22),ca=Math.cos(angle),sa=Math.sin(angle);
    const point=(a,b,y)=>[x+a*ca-b*sa,y,z+a*sa+b*ca];
    const uv=([px,,pz])=>{
      const a=px-x,b=pz-z;
      return [(a*ca+b*sa)/8,(b*ca-a*sa)/12];
    };
    const col=crop??pick(crops),border=blendColor(col,0x738744,.74);
    const center=point(0,0,-.042);
    for(let i=0;i<outline.length;i++){
      const [a,b]=outline[i],[c,d]=outline[(i+1)%outline.length];
      const p=point(a,b,-.045),q=point(c,d,-.045);
      const r=point(c*.946,d*.94,-.042),s=point(a*.946,b*.94,-.042);
      quad(p,q,r,s,border);
      tri(center,s,r,col,21,[uv(center),uv(s),uv(r)]);
      // Low hedgerows along selected boundaries leave breaks at farm entrances.
      if(i===1||i===4){
        for(let k=.1;k<.95;k+=.12){
          if(random()<.26)continue;
          const [px,,pz]=point(a+(c-a)*k,b+(d-b)*k,0);
          const radius=.45+random()*.75;
          if(Math.abs(px-creek(pz))>6+radius*2){
            copse(px,pz,radius);
            record?.('hedge',px,pz,2*radius,2*radius);
          }
        }
      }
    }
  }
  for(const s of [-1,1]){
    for(const x of [-216,-166,-67,-8,49,109,173,232]){
      if(s===1&&(x===49||x===109||x===173))continue;
      const center=x===-67&&s===1?-59:x===-166&&s===1?-179:x;
      field(center,s*(231+random()*8),39+random()*9,43+random()*11);
    }
    for(const z of [-163,-111,-25,42,98,192]){
      if(s===1&&(z===-25||z===192))continue;
      field(s*(231+random()*10),z,39+random()*12,39+random()*8);
    }
  }
  field(31,231,39,49);
  field(124,227,61,58);
  field(181,239,41,44);
  // Consolidate adjacent farm tiles into fields without bridging a road,
  // a water cell or the corridor occupied by a turn in the creek.
  const planted=new Set();
  // Reserve the barnyard and driveway before laying out crop polygons.
  for(const c of map.grid)if(c.y>=21&&c.x>=20)planted.add(c);
  for(const [left,right] of [[137.4,162.3],[169.7,197.6]]){
    const a=[left,-.042,160],b=[left,-.042,178.5],c=[right,-.042,178.5],d=[right,-.042,160];
    const uv=p=>[p[0]/8,p[2]/12];
    tri(a,b,c,0xb9ac59,21,[uv(a),uv(b),uv(c)]);
    tri(c,d,a,0xb9ac59,21,[uv(c),uv(d),uv(a)]);
    record?.('pasture',(left+right)/2,169.25,right-left,18.5);
  }
  const farmland=(i,j)=>cell(i,j)?.t==='farm'&&!planted.has(cell(i,j));
  for(const c of map.grid){
    const {x:i,y:j}=c;
    if(!farmland(i,j))continue;
    let w=1,d=1;
    while(w<4&&farmland(i+w,j))w++;
    while(d<3&&Array.from({length:w},(_,k)=>farmland(i+k,j+d)).every(Boolean))d++;
    for(let u=0;u<w;u++)for(let v=0;v<d;v++)planted.add(cell(i+u,j+v));
    const x=world(i)+(w-1)*8,z=world(j)+(d-1)*8;
    field(x,z,w*16-1.5,d*16-1.5,crops[(i+2*j)%5]);
  }
  function farmstead(x,z){
    const red=0x933f32;
    solid('barn',x,z,15,10);
    box(x,-.12,z,15,5.12,10,red,2);
    for(const side of [-1,1]){
      const end=x+side*7.5;
      tri([end,5,z-5],[end,8,z],[end,5,z+5],red);
      quad([x-7.9,5,z+side*5.4],[x+7.9,5,z+side*5.4],[x+7.9,8,z],[x-7.9,8,z],metal);
      box(x,0,z+side*5,4.2,4.1,.1,paint);
      box(x,.04,z+side*5.1,3.85,3.88,.13,0x60332a);
      for(let i=-3;i<=3;i++)box(x+i*2,4.4,z+side*5,.8,.46,.14,paint);
    }
    const silo=x+10;
    solid('silo',silo,z,4,4);
    for(let i=0;i<16;i++){
      const at=(j,h)=>[silo+2*Math.cos(j*Math.PI/8),h,z+2*Math.sin(j*Math.PI/8)];
      quad(at(i,0),at(i,10),at(i+1,10),at(i+1,0),0xc8c3af);
      tri(at(i,10),[silo,11.6,z],at(i+1,10),0x697881);
    }
  }
  farmstead(166,186);farmstead(245,-56);farmstead(78,238);

  // Two-rail fence and headland along the farm lane.
  const timber=0x8c7055;
  for(let i=0;i<22;i++){
    const x=136+i*3;
    box(x,-.12,158,.16,1.43,.17,timber);
    if(i!==9&&i!==10&&i!==21)for(const y of [.41,1.01])box(x+1.5,y,158,3,.13,.095,timber);
  }
  for(const x of [136,199]){
    for(let i=1;i<=7;i++){
      box(x,-.12,158+3*i,.16,1.43,.17,timber);
      for(const y of [.41,1.01])box(x,y,156.5+3*i,.095,.13,3,timber);
    }
  }
  box(166,-.011,166,4,0,30,0xc6ad84,3);
  for(let i=0;i<12;i++){
    for(const x of [139,171]){
      for(let j=0;j<(x===139?11:13);j++)spray(x+2*j,-.04,161+i*1.45,.64,.13,16,0xc6bd60);
    }
  }
  // Every arm joins its neighbour at the tile boundary. Separate the four
  // corner slabs so neither concrete nor kerbs cut across the carriageway.
  const roadAt=(x,y)=>!!cell(x,y)?.road;
  const walk=(x,z,w,d)=>{record?.('walk',x,z,w,d);box(x,-.12,z,w,.26,d,stone,0,true);};
  // The eastern feeder follows the agricultural verge. Use the same
  // clearance from the asphalt as the sidewalk plus a planting strip.
  function feeder(){
    const x=135.1;
    for(let z=12;z<=132;z+=24){
      solid('pole',x,z,.28,.28);
      box(x,-.12,z,.24,9.64,.24,0x78543c);
      box(x,8.84,z,2.32,.16,.14,0x6e5344);
      if(z===36||z===108){
        box(x-.42,6.7,z,.63,1.13,.62,0x94988f);
        box(x-.42,7.78,z,.72,.11,.71,metal);
        box(x,6.92,z,.3,.08,.31,metal);
      }
      for(const line of [-.95,0,.95]){
        box(x+line,9,z,.14,.25,.14,0x536965);
        if(z===132)continue;
        const point=(i,h)=>[x+line,9.25+h-.73*Math.sin(i*Math.PI/12),z+i*2];
        for(let i=0;i<12;i++){
          quad(point(i,0),point(i,.036),point(i+1,.036),point(i+1,0),0x282c30);
          const a=point(i,0),b=point(i+1,0);
          quad(a,b,[b[0]+.035,b[1],b[2]],[a[0]+.035,a[1],a[2]],0x323538);
        }
      }
    }
  }
  feeder();
  function drainage(x,z,sign){
    const v=z+sign*3.72;
    box(x,.011,v,1.03,0,.5,0x3a3a37);
    for(let i=-5;i<=5;i++)box(x+i*.084,.015,v,.034,0,.415,0x7e807b);
    box(x,.016,v,.98,0,.038,0x8e8982);
    for(const i of [-1,1])box(x+i*.5,.014,v,.034,0,.48,0x66635d);
  }
  function hydrant(x,z){
    const red=0xa33d2a;
    solid('hydrant',x,z,.49,.32);
    box(x,-.12,z,.38,.23,.38,metal);
    box(x,.11,z,.26,.64,.26,red);
    box(x,.63,z,.56,.16,.16,red);
    box(x,.78,z,.32,.1,.32,0xd6a746);
    box(x,.87,z,.22,.1,.22,red);
    for(const a of [-1,1])box(x+a*.26,.6,z,.08,.22,.22,0xc08f45);
  }
  function street(c,x,z){
    const arms=directions.map(([a,b])=>roadAt(c.x+a,c.y+b));
    if(c.x===0)arms[3]=true;
    if(c.x===23)arms[1]=true;
    const bridge=c.t==='bridge';
    const slab=(a,b,w,d)=>{
      record?.(bridge?'bridge':'road',a,b,w,d);
      box(a,0,b,w,0,d,road);
    };
    slab(x,z,8,8);
    const junction=arms.filter(Boolean).length>=3;
    if(!bridge&&!junction&&arms[1]&&arms[3]){
      if(c.x%3===1){
        drainage(x-3,z,1);drainage(x+3,z,-1);
      }
      if(c.x%4===2&&c.y!==20)hydrant(x-6.9,z+6.94);
      if(c.x%5===3){
        const patch=0x484b51;
        box(x-.34,.009,z+2.88,2.47,0,.92,patch);
        box(x+.47,.01,z+2.23,.85,0,.42,patch);
      }
    }
    directions.forEach(([a,b],i)=>{
      if(arms[i]){
        slab(x+a*6,z+b*6,a?4:8,b?4:8);
        if(junction){
          for(let k=-3;k<=3;k++)box(x+a*6+k*b,.022,z+b*6+k*a,a?2:.52,0,b?2:.52,paint);
        }else if(!b){
          for(const side of [-1,1])box(x+a*4,.018,z+side*.12,7.99,0,.082,0xf2bb4d);
        }else box(x,.015,z+b*4,.09,0,3.4,paint);
      }else walk(x+a*5.18,z+b*5.18,a?2.36:8,b?2.36:8);
    });
    for(const a of [-1,1])for(const b of [-1,1]){
      const horizontal=arms[a>0?1:3],vertical=arms[b>0?0:2];
      if(horizontal||vertical)walk(x+a*(horizontal?6:5.18),z+b*(vertical?6:5.18),horizontal?4:2.36,vertical?4:2.36);
    }
    if(bridge){
      // Continuous pavement. Only the parapet changes at the abutments.
      for(const side of [-1,1]){
        const edge=z+side*6.24;
        box(x,-.45,edge,16,.6,.58,0x9e9985,1);
        box(x,.15,edge,16,.25,.42,stone);
        for(let k=-7;k<=7;k+=2){
          box(x+k,.4,edge,.15,.89,.19,metal);
          box(x+k,.4,edge,.41,.054,.32,0x777f7a);
          box(x+k,.99,edge-side*.11,.17,.105,.055,0xe2c279);
        }
        for(const h of [.64,.91,1.26])box(x,h,edge,16,.078,.14,metal);
        for(const k of [-7.6,7.6]){
          box(x+k,.14,edge,.62,1.27,.66,0xb4a998,1);
          box(x+k,1.41,edge,.75,.12,.76,stone);
        }
        const curb=z+side*3.86;
        box(x,.018,curb,15.95,.11,.24,0xaea896);
      }
    }
  }
  function countryRoad(z,side,inside,outside){
    const width=Math.abs(outside-inside),middle=(inside+outside)/2;
    const verge=0xaa9e7c;
    box(middle,0,z,width,0,8,road);
    for(const s of [-1,1]){
      box(middle,-.035,z+s*4.65,width,0,1.3,verge,0,true);
      box(middle,.019,z+s*3.44,width,0,.095,0xdad6be);
      for(let x=inside+side*12;Math.abs(x)<Math.abs(outside)-8;x+=side*22){
        box(x,-.045,z+s*5.37,.115,1.03,.19,0xd9dbbc);
        box(x,.78,z+s*5.38,.13,.16,.22,0x465249);
      }
    }
    for(let x=inside+side*3;Math.abs(x)<Math.abs(outside)-2;x+=side*7.5){
      box(x,.021,z,3.4,0,.105,0xe6b455);
    }
    // Gravel shoulders meet an unpaved continuation at the edge of the valley.
    const a=outside,b=outside+side*29,c=b+side*19;
    const vergePath=[[a,0,z-4],[b,-.012,z-2.6],[c,-.071,z-1.25],[c,-.071,z+1.25],[b,-.012,z+2.6],[a,0,z+4]];
    if(side>0)vergePath.reverse();
    for(let i=1;i<vergePath.length-1;i++){
      tri(vergePath[0],vergePath[i],vergePath[i+1],verge,3);
    }
  }
  for(const z of [0,144]){
    countryRoad(z,-1,-184,-292);
    countryRoad(z,1,200,300);
  }
  // An undeveloped industrial parcel with evidence of former use. The
  // concrete and bricked-in footings confer no park or commerce benefits.
  function millLot(x,z){
    box(x,.018,z,15.9,0,15.9,0x999687,0,true);
    for(const k of [-1,1]){
      box(x+k*6,.02,z,.42,.43,10.5,0x96533e,1);
      for(let j=-2;j<=2;j++)box(x+k*6,.45,z+j*2.3,.55,.3,.55,stone);
      for(let j=0;j<4;j++)spray(x+k*5.6,.02,z+j*1.6,.61,j,16);
    }
  }
  // Truncated chimney on the former works, with broken courses and iron bands.
  solid('stack',-74,20,2.58,2.58);
  for(let j=0;j<9;j++){
    const w=2.5-j*.13;
    box(-74,1.16*j,20,w,1.16,w,0x984b36,1);
    if(j%3===1)box(-74,1.16*j+.4,20,w+.05,.095,w+.05,metal);
  }
  box(-74,10.44,20,1.63,.27,1.63,0x84533b,1);
  box(-74,10.72,20,1.17,0,1.17,0x352e29);
  // Service walk tying the school wings to the west sidewalk.
  box(-4.85,-.06,55.75,41.58,.14,1.54,stone,0,true);
  for(const x of [0,16])box(x,-.06,54.6,2.4,.14,.76,stone,0,true);
  function lamp(x,z){
    box(x,.14,z,.14,3.44,.14,metal);
    box(x,.14,z,.33,.49,.33,metal);
    box(x,3.56,z,.4,.65,.4,0xffdda1);
    box(x,4.2,z,.59,.12,.59,metal);
    for(const a of [-1,1])for(const b of [-1,1])box(x+a*.2,3.56,z+b*.2,.045,.65,.045,metal);
    box(x,4.3,z,.2,.24,.2,metal);
  }
  const glass=0x3d5965;
  function planter(x,z){
    box(x,0,z,1.85,.56,.57,0x985539);
    box(x,.5,z,1.94,.1,.63,0xbf8051);
    for(let j=-2;j<=2;j++)spray(x+j*.34,.44,z,.45,j*.37,17);
  }
  /*LANDMARKS*/
