  // Local planning coordinates. A parcel is sixteen metres on each side.
  const map=campaign?{...campaign.scenario.map,grid:campaign.grid}:ENGINE.MILLBROOKE.map;
  const showNorth=!campaign||!!settled;
  const sites=new Map();
  for(const project of liveProjects(campaign)){
    for(const [x,y] of projectPlots(project,campaign))sites.set(y*map.width+x,project);
  }
  const cell=(x,y)=>x>=0&&x<map.width&&y>=0&&y<map.height?map.grid[y*map.width+x]:null;
  const world=i=>(i-11)*16;
  const lampPoints=[];
  const ground=0x86a45b;
  // Survey stations across the valley. Break grades at lot boundaries and
  // leave level benches for the barns, both bridges and the downtown grid.
  const profile=[[-800,6],[-292,6],[-236,4],[-184,1.92],[-152,0],[-104,0],
    [136,0],[152,.88],[184,.88],[232,4],[260,4],[300,6.4],[800,6.4]];
  function elevation(x,z){
    if(x>=-152&&x<=136)return 0;
    for(let i=1;i<profile.length;i++){
      const [b,h]=profile[i];
      if(x<=b){
        const [a,y]=profile[i-1];
        return y+(x-a)*(h-y)/(b-a);
      }
    }
    return profile[profile.length-1][1];
  }
  // The packed mesh uses three 12-float vertices per triangle. Recompute
  // normals on slopes so the light follows the road and the field rows.
  function gradeTown(town,groups){
    for(const {first,count,mode} of groups){
      if(mode==='sky'||mode==='water')continue;
      for(let i=first*12;i<(first+count)*12;i+=36){
        const j=i+12,k=i+24;
        const a=elevation(town[i]),b=elevation(town[j]),c=elevation(town[k]);
        if(!a&&!b&&!c)continue;
        town[i+1]+=a;town[j+1]+=b;town[k+1]+=c;
        if(a===b&&a===c)continue;
        const u=town[j]-town[i],v=town[j+1]-town[i+1],w=town[j+2]-town[i+2];
        const r=town[k]-town[i],s=town[k+1]-town[i+1],t=town[k+2]-town[i+2];
        const x=v*t-w*s,y=w*r-u*t,z=u*s-v*r;
        const length=Math.hypot(x,y,z)||1;
        for(let n=i;n<=k;n+=12){
          town[n+3]=x/length;town[n+4]=y/length;town[n+5]=z/length;
        }
      }
    }
  }
  for(let i=1;i<profile.length;i++){
    const a=profile[i-1][0],b=profile[i][0];
    if(a===-152)continue; // The creek corridor gets its own cross section.
    box((a+b)/2,-.12,0,b-a,0,1600,ground);
  }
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
  function water(){
    // U stays fixed across successive sections. V follows the centreline
    // in metres so a ripple keeps its speed as the channel turns.
    let distance=0;
    for(let z=-600;z<608;z+=2){
      const x=creek(z),end=creek(z+2),next=distance+Math.hypot(end-x,2);
      const p=[x-5,-.36,z],q=[end-5,-.36,z+2],r=[end+5,-.36,z+2],s=[x+5,-.36,z];
      tri(p,q,r,0x45969c,6,[[0,distance],[0,next],[1,next]]);
      tri(r,s,p,0x45969c,6,[[1,next],[1,distance],[0,distance]]);
      distance=next;
    }
  }
  // Stitch the grass to both banks instead of covering the water with a
  // continuous ground plane. Keep the gravel toe just under the waterline.
  for(let z=-600;z<608;z+=2){
    const u=creek(z),v=creek(z+2);
    for(const side of [-1,1]){
      const edge=side<0?-152:-104;
      const section=(d,h)=>[[u+side*d,h,z],[v+side*d,h,z+2]];
      const strip=([a,b],[c,d],color,material=0)=>{
        if(side>0){tri(a,b,d,color,material);tri(d,c,a,color,material);}
        else{tri(c,d,b,color,material);tri(b,a,c,color,material);}
      };
      const toe=section(4.94,-.39),shelf=section(5.68,-.23),lip=section(6.85,-.12);
      strip(toe,shelf,0xafa185);
      strip(shelf,lip,0x807453);
      strip(lip,[[edge,-.12,z],[edge,-.12,z+2]],ground,4);
    }
  }
  box(-128,-.12,-700,48,0,200,ground);
  box(-128,-.12,704,48,0,192,ground);
  // Low, fractured shale with a broad base and an offset cap.
  function shale(x,y,z,r){
    const ring=(i,k,h)=>{
      const a=i*Math.PI/3;
      return [x+r*(k*Math.cos(a)+h*.24),y+r*h,z+r*k*.67*Math.sin(a)];
    };
    for(let j=0;j<6;j++){
      const a=ring(j,.64,.35),b=ring(j+1,.64,.35);
      quad(ring(j,1,-.28),a,b,ring(j+1,1,-.28),j%2?0x6c6860:0x807c71);
      tri(a,[x,y+r*.43,z],b,0x999380);
    }
  }
  // Willow clumps and gravel bars break up the banks outside bridge approaches.
  for(let z=-181;z<200;z+=2){
    if(Math.abs(z)<10||Math.abs(z-144)<10)continue;
    for(const side of [-1,1]){
      const x=creek(z)+side*5.65;
      if(random()<.72)copse(x,z,.32+random()*.74,-.27);
      if(random()<.32)shale(x,-.22,z,.57+.19*Math.sin(z));
    }
  }
  // Follow the actual bank profile, leaving the two bridge approaches clear.
  // A separate seed keeps landscape refinements from reshuffling house colors.
  function shoreline(){
    const saved=seed;
    seed=519;
    for(let z=-179;z<195;z+=1.4+random()*3.2){
      if(Math.abs(z)<10||Math.abs(z-144)<10)continue;
      const side=random()<.5?-1:1;
      const x=creek(z)+side*(5.13+random()*.48);
      const height=.31+random()*.65;
      for(let j=0;j<9;j++){
        const a=j*2.4,r=.46*random(),u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
        const y=height*(.58+random()*.56);
        const tip=[u+.31*Math.sin(a),y,v+.3*Math.cos(a)];
        tri([u-.05,-.34,v-.02],[u+.045,-.34,v+.032],tip,j%2?0x71843d:0x938f4f);
        if(j%4===0)box(tip[0],y-.027,tip[2],.048,.145,.048,0x824c2d);
      }
      if(height<.61)shale(x-side*.39,-.31,z,.75);
    }
    seed=saved;
  }
  shoreline();
  function copse(x,z,r,y=-.12){
    spray(x,y,z,r,0,16,0xa8c493);
    spray(x,y,z,r,1.57,16,0xb2c890);
  }

  // Lower hills rise beyond the farms,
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
  const terrainPoint=(x,z)=>[x,hillHeight(x,z)+.42,z];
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
      if(Math.max(a[1],b[1],c[1],d[1])<=-.12)continue;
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
      // Low shrubs and fan-shaped ferns under the canopy. Derive the
      // placement from trunk coordinates without advancing the town seed.
      const u=x+1.4*Math.cos(a),v=z+1.4*Math.sin(a);
      if(Math.abs(u-creek(v))>7.4){
        if(conifer)copse(u,v,.72+.23*Math.sin(x));
        else for(let i=0;i<7;i++){
          const t=a+i*turn/7,dx=Math.cos(t),dz=Math.sin(t);
          const root=[u,-.12,v],tip=[u+.72*dx,.12+.15*Math.sin(i),v+.72*dz];
          const p=[u+.41*dx-.09*dz,.29,v+.41*dz+.09*dx];
          const q=[u+.41*dx+.09*dz,.29,v+.41*dz-.09*dx];
          quad(root,p,tip,q,i%2?0x657940:0x79904c);
        }
      }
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
  // Split wide crop polygons at each change of pitch. Interpolate the
  // original texture projection so the rows continue over the crest.
  function fieldPatch(points,color,layer,uv){
    const draw=polygon=>{
      for(let i=2;i<polygon.length;i++){
        const face=[polygon[0],polygon[i-1],polygon[i]];
        tri(...face,color,layer,face.map(uv));
      }
    };
    for(const [x] of profile){
      if(!points.some(p=>p[0]<x)||!points.some(p=>p[0]>x))continue;
      const left=[],right=[];
      points.forEach((p,i)=>{
        const q=points[(i+1)%points.length];
        if(p[0]<=x)left.push(p);
        if(p[0]>=x)right.push(p);
        if((p[0]-x)*(q[0]-x)<0){
          const t=(x-p[0])/(q[0]-p[0]);
          const cut=[x,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];
          left.push(cut);right.push(cut);
        }
      });
      draw(left);points=right;
    }
    draw(points);
  }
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
      fieldPatch([p,q,r,s],border,0,uv);
      fieldPatch([center,s,r],col,21,uv);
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
  const barnyard=!map.grid.some(c=>c.y>=21&&c.x>=20&&c.b);
  if(barnyard)for(const [left,right] of [[137.4,162.3],[169.7,197.6]]){
    const a=[left,-.042,160],b=[left,-.042,178.5],c=[right,-.042,178.5],d=[right,-.042,160];
    const uv=p=>[p[0]/8,p[2]/12];
    fieldPatch([a,b,c,d],0xb9ac59,21,uv);
    record?.('pasture',(left+right)/2,169.25,right-left,18.5);
  }
  const farmland=(i,j)=>cell(i,j)?.t==='farm'&&!cell(i,j).b&&!planted.has(cell(i,j));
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
  farmstead(245,-56);farmstead(78,238);
  if(barnyard){
  farmstead(166,186);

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
  }
  const roadAt=(x,y)=>!!cell(x,y)?.road;
  const walk=(x,z,w,d)=>{record?.('walk',x,z,w,d);box(x,-.12,z,w,.26,d,stone,0,true);};
  const crossingOffset=6.6;
  const rampCenter=crossingOffset-4;
  const rampDepth=1.6;
  const rampHalfWidth=.7;
  const curbHeight=.14;
  const gutterHeight=.006;
  function gutter(x,z,dx,dz,side,start,end,crossing=false){
    const steps=Math.ceil((end-start)/2.25);
    const center=Math.sign(start)*crossingOffset;
    const limits=crossing?[start,center-1,center+1,end]:Array.from({length:steps+1},(_,i)=>start+i*(end-start)/steps);
    for(let i=1;i<limits.length;i++){
      const span=limits[i]-limits[i-1],offset=(limits[i]+limits[i-1])/2;
      box(x+dx*offset+dz*side*3.74,gutterHeight,z+dz*offset+dx*side*3.74,
        dx?span-.018:.52,0,dz?span-.018:.52,i%2?0xa7a398:0xb3aea0);
    }
  }
  function streetWalk(x,z,a,b,width,depth,{edgeX,edgeZ,crossing=false}){
    record?.('walk',x+a*width/2,z+b*depth/2,width,depth);
    const rampX=crossing&&edgeX,rampZ=crossing&&edgeZ;
    const curbWidth=.21;
    const flareWidth=.28;
    const cuts=(size,curb,ramp,along)=>[0,...Array.from(new Set([
      ...(curb?[curbWidth]:[]),...(ramp?[rampDepth]:[]),
      ...(along?[-rampHalfWidth-flareWidth,-rampHalfWidth,rampHalfWidth,rampHalfWidth+flareWidth].map(n=>rampCenter+n):[]),
    ])).sort((i,j)=>i-j),size];
    const us=cuts(width,edgeX,rampX,rampZ),vs=cuts(depth,edgeZ,rampZ,rampX);
    const slope=(along,away)=>Math.max(0,1-away/rampDepth)*Math.max(0,Math.min(1,
      1-(Math.abs(along-rampCenter)-rampHalfWidth)/flareWidth));
    const point=(u,v,lift=0)=>[x+a*u,
      curbHeight-(curbHeight-gutterHeight)*Math.max(rampX?slope(v,u):0,rampZ?slope(u,v):0)+lift,
      z+b*v];
    const surface=(p,q,r,s,color,material=0)=>{
      if(a*b<0)[q,s]=[s,q];
      tri(p,q,r,color,material);tri(r,s,p,color,material);
    };
    const face=(p,q)=>surface([p[0],-.12,p[2]],[q[0],-.12,q[2]],q,p,0xb5ada0);
    for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
      const u=us[i],v=vs[j],u0=us[i-1],v0=vs[j-1];
      const curb=(edgeX&&u<=curbWidth&&!(rampX&&slope((v+v0)/2,0)))||
        (edgeZ&&v<=curbWidth&&!(rampZ&&slope((u+u0)/2,0)));
      surface(point(u0,v0),point(u0,v),point(u,v),point(u,v0),curb?0xc7beb0:stone,3);
      if(u0===0&&edgeX)face(point(u0,v0),point(u0,v));
      if(v0===0&&edgeZ)face(point(u,v0),point(u0,v0));
      if(u===width)face(point(u,v),point(u,v0));
      if(v===depth)face(point(u0,v),point(u,v));
    }
    for(const alongX of [true,false]){
      if(alongX?!rampZ:!rampX)continue;
      const clear=rampHalfWidth*2;
      record?.('curbRamp',x+a*(alongX?rampCenter:rampDepth/2),z+b*(alongX?rampDepth/2:rampCenter),
        alongX?clear:rampDepth,alongX?rampDepth:clear);
      const pad=(along,away,w,d,lift,color)=>{
        const u=alongX?along:away,v=alongX?away:along;
        const hu=(alongX?w:d)/2,hv=(alongX?d:w)/2;
        surface(point(u-hu,v-hv,lift),point(u-hu,v+hv,lift),point(u+hu,v+hv,lift),point(u+hu,v-hv,lift),color);
      };
      pad(rampCenter,.32,1.24,.49,.003,0xc28f46);
      for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)pad(rampCenter+i*.16,.16+j*.16,.042,.042,.009,0xe2b471);
    }
  }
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
    if(c.x===0||showNorth&&x===northEnd.path[0][0]+8&&z===northEnd.path[0][1])arms[3]=true;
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
          for(let k=-3;k<=3;k++)box(x+a*crossingOffset+k*b,.022,z+b*crossingOffset+k*a,a?1.4:.52,0,b?1.4:.52,paint);
        }else if(!b){
          for(const side of [-1,1])box(x+a*4,.018,z+side*.12,7.99,0,.082,0xf2bb4d);
        }else box(x,.015,z+b*4,.09,0,3.4,paint);
      }else if(bridge){
        walk(x+a*5.18,z+b*5.18,a?2.36:8,b?2.36:8);
      }else{
        streetWalk(x+(a?a*4:-4),z+(b?b*4:-4),a||1,b||1,a?2.36:8,b?2.36:8,{edgeX:!!a,edgeZ:!!b});
        gutter(x,z,Math.abs(b),Math.abs(a),a||b,-4,4);
      }
    });
    for(const a of [-1,1])for(const b of [-1,1]){
      const horizontal=arms[a>0?1:3],vertical=arms[b>0?0:2];
      if(!horizontal&&!vertical)continue;
      const w=horizontal?4:2.36,d=vertical?4:2.36;
      if(bridge)walk(x+a*(horizontal?6:5.18),z+b*(vertical?6:5.18),w,d);
      else{
        streetWalk(x+a*4,z+b*4,a,b,w,d,{edgeX:vertical,edgeZ:horizontal,crossing:junction});
        if(horizontal)gutter(x,z,1,0,b,a>0?4:-8,a>0?8:-4,junction);
        if(vertical)gutter(x,z,0,1,a,b>0?4:-8,b>0?8:-4,junction);
      }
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
    function strip(a,b,y,offset,depth,color,paved=false){
      let start=Math.min(a,b);
      const end=Math.max(a,b);
      for(const [x] of profile){
        if(x<=start)continue;
        const stop=Math.min(x,end);
        box((start+stop)/2,y,z+offset,stop-start,0,depth,color,0,paved);
        if(stop===end)break;
        start=stop;
      }
    }
    const verge=0xaa9e7c;
    strip(inside,outside,0,0,8,road);
    for(const s of [-1,1]){
      strip(inside,outside,-.035,s*4.65,1.3,verge,true);
      strip(inside,outside,.019,s*3.44,.095,0xdad6be);
      for(let x=inside+side*12;Math.abs(x)<Math.abs(outside)-8;x+=side*22){
        box(x,-.045,z+s*5.37,.115,1.03,.19,0xd9dbbc);
        box(x,.78,z+s*5.38,.13,.16,.22,0x465249);
      }
    }
    for(let x=inside+side*3;Math.abs(x)<Math.abs(outside)-2;x+=side*7.5){
      strip(x-1.7,x+1.7,.021,0,.105,0xe6b455);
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
  // Stone-lined drainage at the west approach. A shallow V carries
  // runoff down the same grade as the paved shoulder.
  for(const z of [0,144]){
    for(let x=-230;x< -184;x+=2){
      const p=(u,d,y)=>[u,y,z-5.3-d];
      quad(p(x+2,0,-.035),p(x+2,.64,-.11),p(x,.64,-.11),p(x,0,-.035),0x766951);
      quad(p(x+2,.64,-.11),p(x+2,1.58,.06),p(x,1.58,.06),p(x,.64,-.11),0x748142);
      shale(x,-.066,z-6.74,.41+.16*Math.sin(x));
    }
  }
  // An undeveloped industrial parcel with evidence of former use. The
  // concrete and bricked-in footings confer no park or commerce benefits.
  // One vacant works across four planning lots. Retain the shell, crane
  // beams and trolley rails without deciding the site's next use.
  function boilerStack(sx,sz){
    // A tapered round boiler stack with iron ties and a hollow rim.
    const brick=0x99503e,iron=0x443c35;
    solid('stack',sx,sz,3.6,3.6);
    box(sx,-.06,sz,3.6,1.5,3.6,0xb5a997,26);
    box(sx,1.44,sz,3.75,.23,3.75,0xa79580);
    function drum(y,h,r,R,c,m=0){
      const p=(i,t,a)=>[sx+a*Math.cos(i*Math.PI/12),t,sz+a*Math.sin(i*Math.PI/12)];
      for(let i=0;i<24;i++){
        const a=p(i,y,r),b=p(i+1,y,r),d=p(i,y+h,R),e=p(i+1,y+h,R);
        const uv=(j,t)=>[j/4,t/1.32];
        tri(a,b,e,c,m,[uv(i,y),uv(i+1,y),uv(i+1,y+h)]);
        tri(e,d,a,c,m,[uv(i+1,y+h),uv(i,y+h),uv(i,y)]);
      }
    }
    drum(1.67,15,1.56,.93,brick,1);
    for(let j=0;j<6;j++){
      const r=1.56-.042*(.63+j*2.5)+.035;
      drum(2.3+j*2.5,.106,r,r,iron);
    }
    drum(16.5,.47,.94,1.12,0x733f33,1);
    drum(16.97,.37,1.12,1.12,0x653d32,1);
    drum(17.34,0,1.12,.81,0x6c5345);
    drum(17.34,-1,.81,.81,iron);
    drum(16.34,0,.81,0,0x251f1b);
  }
  function millLot(x,z){
    record?.('millParcel',x,z,16,16);
    if(![6,7].every(i=>[12,13].every(j=>cell(i,j).b?.type==='lot'))){
      box(x,-.12,z,15,.112,15,0x999485,0,true);
      return;
    }
    if(x!==-80||z!==16)return;
    const brick=0x99503e,rust=0x774938,iron=0x443c35;
    box(-72,-.12,24,31.8,.112,31.7,0x999485,0,true);
    box(-81,-.12,7.2,4.6,.255,1.68,0xb2a28a,0,true);
    // The inset apron falls from sidewalk level to the yard.
    quad([-83.3,.135,8.04],[-83.3,0,11],[-78.7,0,11],[-78.7,.135,8.04],0x978c78);
    function bay(cx,cz,side,broken){
      const p=(u,y,v)=>side?[cx+v,y,cz+u]:[cx+u,y,cz+v];
      const block=(u,y,v,w,h,d,c,m)=>{
        const [a,,b]=p(u,y,v);
        box(a,y,b,side?d:w,h,side?w:d,c,m);
      };
      solid('millWall',cx,cz,side ? .94 : 4,side?4:.94);
      block(0,-.05,0,4,1.01,.79,0xbab09e,26);
      block(0,.96,0,4,.19,.89,0xb7a48d);
      for(const s of [-1,1]){
        block(s*1.7,1.15,0,.6,4.45,.64,brick,1);
        block(s*1.84,1.15,0,.32,4.65,.91,0x8d4431,1);
        block(s*1.84,5.8,0,.32,.19,.96,0xb59b7f);
      }
      // Actual openings, with individual radial bricks and a deep reveal.
      const arc=(i,r,v)=>p(Math.cos(i*Math.PI/14)*r,4.1+Math.sin(i*Math.PI/14)*r,v);
      for(let i=0;i<14;i++){
        for(const s of [-1,1]){
          const a=arc(i,1.4,.38*s),b=arc(i+1,1.4,.38*s);
          const c=arc(i+1,1.69,.38*s),d=arc(i,1.69,.38*s);
          quad(a,b,c,d,i%3?0xb76547:0x954832);
          const e=arc(i,1.69,.32*s),f=arc(i+1,1.69,.32*s);
          quad(e,f,c,d,rust);
          quad(e,f,[f[0],5.82,f[2]],[e[0],5.82,e[2]],brick);
        }
        quad(arc(i,1.4,-.38),arc(i,1.4,.38),arc(i+1,1.4,.38),arc(i+1,1.4,-.38),rust);
      }
      block(0,5.82,0,4,.19,.78,0x8c412f,1);
      if(!broken){
        block(0,6.01,0,4,.53,.63,brick,1);
        block(0,6.54,0,4,.17,.85,0xb8997b);
      }else for(let i=0;i<7;i++)block(-1.76+i*.45,6.01,0,.445,.12*(1+i%3),.61,brick,1);
      // Surviving iron sash, with some panes and bars lost.
      for(let j=-2;j<=2;j++){
        const u=j*.46;
        if(broken&&j>=0)continue;
        block(u,1.15,0,.05,2.95+Math.sqrt(1.96-u*u),.075,iron);
      }
      for(let j=0;j<6;j++){
        const w=j===5?2.51:2.8;
        block(broken?-.8:0,1.71+j*.58,0,broken?1:w,.052,.08,iron);
      }
    }
    for(let i=0;i<6;i++)bay(-82+i*4,35,false,i===1||i===4);
    for(let i=0;i<4;i++)bay(-60.48,17.5+i*4,true,i===0);
    for(const x of [-82,-62]){
      solid('millPier',x,25,1.18,1.18);
      box(x,-.06,25,1.18,1.15,1.18,0xb8a48d,26);
      box(x,1.09,25,.89,5.03,.89,brick,1);
      box(x,6.12,25,1.12,.24,1.12,stone);
      for(const y of [6.36,6.81])box(x,y,29.76,.36,.065,10.48,rust);
      box(x,6.425,29.76,.08,.385,10.48,iron);
    }
    // Riveted lattice truss over the former spinning floor.
    for(const y of [6.89,8.19])box(-72,y,25,20.48,.14,.28,iron);
    for(let i=0;i<16;i++){
      const x=-82+i*1.25,y=i%2?8.2:7;
      const v=i%2?7:8.2;
      for(const z of [24.91,25.09])
        quad([x,y,z],[x+.14,y,z],[x+1.39,v,z],[x+1.25,v,z],rust);
      if(!(i%2))box(x,7,25,.11,1.19,.12,iron);
    }
    boilerStack(-71,18);
    for(let j=0;j<24;j++){
      const z=12+j*.88;
      if(j!==5&&j!==17)box(-78,.001,z,2.21,.046,.19,0x665242);
      if(j%7<3)copse(-76.25+.4*Math.cos(j*3.7),z,.14+j%5*.086);
    }
    for(const a of [-1,1])box(-78+a*.69,.047,22.3,.093,.074,21.36,rust);
    for(const [x,z,w,d] of [[-67,12,13,.68],[-84,17,.66,9],[-66,28,.69,9],[-70,31,7,.7]]){
      solid('millBase',x,z,w,d);
      box(x,-.02,z,w,.61,d,0xac9f88,26);
      box(x,.59,z,w,.22,d,brick,1);
    }
    for(let i=0;i<40;i++){
      const x=-84+i*.62;
      const z=33.7-Math.sin(i*3.6)*.44;
      copse(x,z,.41+.31*Math.cos(i*2.6));
      if(i%3)box(x,0,z-.77,.34,.1+i%4*.04,.23,i%2?brick:0x968a78);
    }
    const oldSeed=seed;
    for(const [x,z,r] of [[-86,32,3.2],[-58,37,2.4],[-58,12,2.1]])tree(x,z,r);
    seed=oldSeed;
  }
  // The west walk follows the back property line to the public sidewalk.
  function schoolGrounds(){
    solid('schoolLink',8,48.35,3.4,2.58);
    const start=-24,end=17.7,front=54.98,back=57.38,sidewalk=73.64;
    box((start+end)/2,-.12,(front+back)/2,end-start,.2,back-front,stone,0,true);
    record?.('schoolApron',(start+end)/2,(front+back)/2,end-start,back-front);
    for(const x of [0,16]){
      // Paired walks connect both stoops to Pine Street across the open lawn.
      const l=x-1.7,r=x+1.7;
      box(x,-.12,(back+72)/2,r-l,.2,72-back,stone,0,true);
      quad([l,.08,72],[l,curbHeight,sidewalk],[r,curbHeight,sidewalk],[r,.08,72],stone);
      record?.('schoolWalk',x,(back+sidewalk)/2,r-l,sidewalk-back);
      box(x,-.12,54.6,2.4,.2,.76,stone,0,true);
      record?.('schoolEntry',x,54.6,2.4,.76);
    }
    // West apron rises six centimetres at the street.
    quad([-25.64,curbHeight,front],[-25.64,curbHeight,back],[start,.08,back],[start,.08,front],stone);
    for(const x of [-5.6,-3.4,3.4,5.6,11.7,20.3]){
      for(let i=0;i<7;i++)spray(x-.75+i*.25,-.09,53.53+.14*Math.sin(i*2),.48,i,17);
    }
    const oldSeed=seed;
    for(const [x,z,r] of [[-9,42,3.4],[8,40,2.65],[22.7,49,2.3],[-4,28,2.8],[21,28,3.5]])tree(x,z,r);
    seed=oldSeed;
    box(8,-.12,53.3,1.1,.39,1.1,stone);
    box(8,.27,53.3,.09,7,.09,0xb6b9b7);
    box(8,7.27,53.3,.16,.16,.16,0xc89853);
    for(let i=0;i<13;i++){
      const pt=(u,j)=>[8+u,7.06-.085*j-.13*u+.06*Math.sin(5*u),53.3+.16*Math.sin(u*5)];
      for(let k=0;k<12;k++){
        const a=k*.17,b=a+.17;
        quad(pt(a,i),pt(a,i+1),pt(b,i+1),pt(b,i),i<7&&k<5?0x253e60:i%2?paint:0xb44136);
      }
    }
    solid('flagpole',8,53.3,1.1,1.1);
    // A small recess yard behind the school, away from the reserved lot.
    box(-7.48,-.12,44.49,1.44,.18,20.98,stone,0,true);
    box(-4.38,-.12,34.72,4.76,.18,1.44,stone,0,true);
    box(6,-.12,34,16,.15,10,0x706e69);
    record?.('schoolyard',6,34,16,10);
    for(let i=0;i<4;i++){
      const x=4+i%2*4,z=32+Math.floor(i/2)*4;
      box(x,.033,z,3.87,0,3.87,[0x86594a,0x497476,0x58776a,0x967246][i]);
    }
    for(const x of [2,6,10]){
      box(x,.035,34,.08,0,8.1,paint);
      box(6,.036,x+28,8.1,0,.08,paint);
    }
    for(let i=0;i<7;i++){
      for(const a of i%2?[-.31,.31]:[0]){
        const x=12+a,z=32+i*.62;
        box(x,.04,z,.6,0,.6,paint);
        box(x,.043,z,.53,0,.53,i%3?0x6c8885:0xc68b61);
      }
    }
    // Low pickets between yard and service alley, with a gated opening.
    for(let i=0;i<=80;i++){
      const x=-5+i*.31;
      if(x>6&&x<8)continue;
      box(x,-.12,26.5,.115,1.17+(i%8?0:.18),.11,paint);
    }
    for(const [x,w] of [[.5,11],[13.9,11.8]]){
      solid("schoolFence",x,26.55,w,.18);
      for(const y of [.18,.83])box(x,y,26.57,w,.095,.07,0xc4bea5);
    }
  }
  if(cell(11,14)?.b?.type==='school'&&cell(12,14)?.b?.type==='school')schoolGrounds();
  function lamp(x,z){
    lampPoints.push([x,3.88,z]);
    const iron=0x233335,lip=0x455654,brass=0xb88c53;
    const point=(i,y,r)=>[x+r*Math.cos(i*Math.PI/3),y,z+r*Math.sin(i*Math.PI/3)];
    // Revolve the foot, shaft, collars, and vented cap around the six panes.
    function profile(stops){
      for(let j=1;j<stops.length;j++){
        const [y,r]=stops[j-1],[top,w,color=iron]=stops[j];
        for(let i=0;i<6;i++){
          const a=point(i,y,r),b=point(i+1,y,r),c=point(i,top,w);
          if(w)tri(a,c,point(i+1,top,w),color);
          tri(a,point(i+1,top,w),b,color);
        }
      }
    }
    profile([[.14,.18],[.26,.18],[.31,.135,lip],[.65,.119],[.7,.134,lip],
      [.81,.079],[3.27,.052],[3.31,.09,brass],[3.41,.078],[3.56,.218],[3.61,.218,lip]]);
    profile([[4.16,.294],[4.16,.36],[4.205,.36,lip],[4.35,.106],[4.42,.085,lip],
      [4.45,.046],[4.51,.077,brass],[4.63,0,brass]]);
    for(let i=0;i<6;i++){
      // The bright core shows through each frosted pane. Inset it between
      // the iron ribs so the uprights remain legible from across the road.
      const pane=(u,t)=>{
        const y=3.61+.55*t,r=.218+.076*t;
        const a=point(i,y,r),b=point(i+1,y,r);
        return [a[0]+u*(b[0]-a[0]),y,a[2]+u*(b[2]-a[2])];
      };
      const a=pane(.075,0),b=pane(.075,1),c=pane(.925,1),d=pane(.925,0);
      quad(point(i,3.61,.218),point(i,4.16,.294),b,a,iron);
      quad(d,c,point(i+1,4.16,.294),point(i+1,3.61,.218),iron);
      const e=pane(.5,.19),f=pane(.23,.51),g=pane(.5,.8),h=pane(.77,.51);
      quad(a,b,f,e,0xffdda1);quad(b,c,g,f,0xffdda1);
      quad(c,d,h,g,0xffdda1);quad(d,a,e,h,0xffdda1);
      quad(e,f,g,h,0xfff5d7);
    }
  }
  const glass=0x3d5965;
  function planter(x,z){
    box(x,0,z,1.85,.56,.57,0x985539);
    box(x,.5,z,1.94,.1,.63,0xbf8051);
    for(let j=-2;j<=2;j++)spray(x+j*.34,.44,z,.45,j*.37,17);
  }
  /*LANDMARKS*/
