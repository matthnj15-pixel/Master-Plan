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
  function ridge(radius,height,phase,col){
    const point=(i,k)=>{
      const a=i*Math.PI/64,r=radius+Math.sin(a*6+phase)*21;
      const h=height*(.78+.12*Math.sin(a*5+phase)+.09*Math.cos(a*11)+.032*Math.sin(39*a));
      return [Math.cos(a)*(r+k*95),k===0?-2:h*(k===1?.63:1),Math.sin(a)*(r+k*95)];
    };
    for(let i=0;i<128;i++)for(let j=0;j<2;j++){
      quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),col);
    }
  }
  ridge(315,74,1,0x355c43);ridge(478,139,3,0x425f66);
  // Crossed foliage at the horizon costs four triangles per tree.
  function copse(x,z,r){
    spray(x,-.12,z,r,0,16,0xa8c493);
    spray(x,-.12,z,r,1.57,16,0xb2c890);
  }
  for(let i=0;i<450;i++){
    const a=6.283*i/450,r=273+random()*68;
    copse(Math.cos(a)*r,Math.sin(a)*r,4+random()*6);
  }
  function field(x,z,w,d,col){
    const a=[x-w/2,-.036,z-d/2],b=[x-w/2,-.036,z+d/2],c=[x+w/2,-.036,z+d/2],e=[x+w/2,-.036,z-d/2];
    tri(a,b,c,col,21);tri(c,e,a,col,21);
  }
  const crops=[0xcabb68,0x799240,0xb2aa4b,0x859c4a,0xc2a36a];
  for(let i=-4;i<=4;i++){
    for(const s of [-1,1]){
      const x=i*63;
      if(Math.abs(x+128)>52)field(x,s*244,61,65,pick(crops));
      if(Math.abs(i)<3)field(s*246,i*64,67,62,pick(crops));
    }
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
  box(165.95,-.011,166,4,0,30,0xc6ad84,3);
  for(let i=0;i<12;i++){
    for(const x of [139,171]){
      for(let j=0;j<7;j++)spray(x+2*j,0,161+i*1.35,.62,.13,16,0xc6bd60);
    }
  }
  // Every arm joins its neighbour at the tile boundary. Separate the four
  // corner slabs so neither concrete nor kerbs cut across the carriageway.
  const roadAt=(x,y)=>!!cell(x,y)?.road;
  const walk=(x,z,w,d)=>{record?.('walk',x,z,w,d);box(x,-.04,z,w,.18,d,stone,0,true);};
  function street(c,x,z){
    const arms=directions.map(([a,b])=>roadAt(c.x+a,c.y+b));
    if(c.x===0)arms[3]=true;
    if(c.x===23)arms[1]=true;
    const bridge=c.t==='bridge';
    const slab=(a,b,w,d)=>{
      record?.(bridge?'bridge':'road',a,b,w,d);
      box(a,bridge?-.012:0,b,w,bridge?.012:0,d,road);
    };
    slab(x,z,8,8);
    const junction=arms.filter(Boolean).length>=3;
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
      for(const side of [-1,1]){
        const edge=z+side*6.24;
        box(x,.13,edge,16,.27,.32,stone);
        for(let k=-7;k<=7;k++)box(x+k,.39,edge,.12,.74,.15,metal);
        for(const h of [.66,1.13])box(x,h,edge,16,.086,.12,metal);
        for(const k of [-7.6,7.6])box(x+k,.14,edge,.6,1.28,.62,0xb4a998);
      }
    }
  }
  for(const z of [0,144]){
    box(-238,0,z,108,0,8,road);box(250,0,z,100,0,8,road);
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
