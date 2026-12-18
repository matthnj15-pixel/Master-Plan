  // MP-092. The campus paths follow shared parcel edges. One parcel owns each
  // strip, and the shorter strips meet the continuous north-south paths.
  const campusHalf=8,campusPathHalf=.9,campusFloor=-.085;
  function campusSurface(left,right,near,far){
    const w=right-left,d=far-near,x=(left+right)/2,z=(near+far)/2;
    record?.('campusPath',x,z,w,d);
    box(x,-.12,z,w,campusFloor+.12,d,stone,0,true);
  }
  function campusRamp(left,right,near,far,first,last,eastward){
    record?.('campusPath',(left+right)/2,(near+far)/2,right-left,far-near);
    const corners=[
      [left,first,near],[left,eastward?first:last,far],
      [right,last,far],[right,eastward?last:first,near]
    ];
    tri(corners[0],corners[1],corners[2],stone,3);
    tri(corners[2],corners[3],corners[0],stone,3);
    const sides=eastward?[1,3]:[0,2];
    for(const i of sides){
      const a=corners[i],b=corners[(i+1)%4];
      quad([a[0],-.12,a[2]],[b[0],-.12,b[2]],b,a,stone);
    }
  }
  function campusGrid(x,z){
    const edge=campusHalf,half=campusPathHalf;
    const west=x-edge,east=x+edge,near=z-edge,far=z+edge;
    const firstRow=z===world(2),lastRow=z===world(7);
    const start=near-(firstRow?half:0),end=far+(lastRow?half:0);
    campusSurface(west-half,west+half,start,end);
    if(x===world(19))campusSurface(east-half,east+half,start,end);
    campusSurface(west+half,east-half,near-half,near+half);
    if(lastRow)campusSurface(west+half,east-half,far-half,far+half);
    if(x===world(15)&&[world(3),world(5),world(7)].includes(z)){
      const streetEdge=world(14)+6.36;
      campusRamp(streetEdge,west-half,near-half,near+half,.14,campusFloor,true);
    }
  }

  // MP-090. Local facade coordinates run left to right as viewed from the
  // street. Turn the same masonry details around the four sides of a hall.
  function landmark(kind,x,z,variant=0){
    const slate=0x485363,copper=0x55857a,gold=0xf1c26e,oak=0x713f2a;
    const put=(u,y,v,w,h,d,c,m)=>box(x+u,y,z+v,w,h,d,c,m);
    function facade(side,offset){
      const a=[1,0,-1,0][side],b=[0,1,0,-1][side];
      const point=(u,y,t=0)=>[x+a*u-b*(offset+t),y,z+b*u+a*(offset+t)];
      function block(u,y,t,w,h,d,c){
        const [px,,pz]=point(u,y,t);
        box(px,y,pz,a?w:d,h,a?d:w,c);
      }
      // Thin trim and sash faces need only two triangles per visible plane.
      function panel(u,y,t,w,h,c){
        const l=u-w/2,r=u+w/2;
        const bl=point(l,y,t),br=point(r,y,t),tr=point(r,y+h,t),tl=point(l,y+h,t);
        if(c===glass){
          tri(bl,br,tr,c,19);tri(tr,tl,bl,c,19);
        }else quad(bl,br,tr,tl,c);
      }
      function sash(u,y,w,h,rich=false){
        panel(u,y-.08,.018,w+.2,h+.16,paint);
        panel(u,y,.035,w,h,glass);
        panel(u,y+h*.53,.052,w,.065,paint);
        panel(u,y,.055,.056,h,paint);
        if(rich){
          block(u,y-.16,.095,w+.38,.15,.22,stone);
          block(u,y+h+.06,.075,w+.34,.2,.18,stone);
        }
      }
      function entrance(width,rise,depth){
        block(0,0,.11,2.44,3.02,.24,stone);
        panel(0,0,.24,2.12,2.82,oak);
        panel(0,2.29,.25,1.9,.38,glass);
        for(const s of [-1,1]){
          panel(s*.49,1,.26,.74,1.11,glass);
          block(s*.14,.94,.29,.048,.32,.07,gold);
        }
        const y=rise+.32;
        block(0,rise,depth/2,width,.32,depth+.06,paint);
        for(const i of [-3,-1,1,3]){
          const u=i*(width-.94)/6;
          const [px,,pz]=point(u,0,depth-.39);
          solid('column',px,pz,.57,.56);
          block(u,0,depth-.39,.57,.45,.56,stone);
          block(u,.45,depth-.39,.36,rise-.45,.37,paint);
          block(u,rise-.26,depth-.39,.53,.26,.53,stone);
        }
        for(const s of [-1,1]){
          const l=point(0,y+1.16,depth+.03),r=point(s*width*.5,y,depth+.03);
          if(s===1)tri(point(-width*.5,y,depth+.03),point(width*.5,y,depth+.03),l,paint);
          const eave=point(s*width*.5,y),peak=point(0,y+1.16);
          if(s===1)quad(l,r,eave,peak,slate);
          else quad(peak,eave,r,l,slate);
        }
        tri(point(-width*.38,y+.13,depth+.05),point(width*.38,y+.13,depth+.05),point(0,y+.97,depth+.05),stone);
      }
      return {point,block,panel,sash,entrance};
    }
    // Hipped slate roofs. Project UVs along the eaves on all four slopes.
    function hip(w,d,y,rise,ridge,color,v=0){
      const e=[[x-w,y,z-d+v],[x-w,y,z+d+v],[x+w,y,z+d+v],[x+w,y,z-d+v]];
      const top=i=>[x+(i<2?-ridge:ridge),y+rise,z+v];
      for(let i=0;i<4;i++){
        const j=(i+1)%4,k=i%2?0:2;
        const uv=p=>[p[k]/2.5,(p[1]-y)/2.2];
        const tile=(p,q,r)=>tri(p,q,r,color,20,[uv(p),uv(q),uv(r)]);
        tile(e[i],e[j],top(i));
        if(i%2&&ridge)tile(e[j],top(j),top(i));
      }
    }
    if(kind==='quad'){
      campusGrid(x,z);
      const reach=campusHalf-campusPathHalf;
      campusSurface(x-1,x+1,z-reach,z+reach);
      campusSurface(x-reach,x-1,z-1,z+1);
      campusSurface(x+1,x+reach,z-1,z+1);
      for(const s of [-1,1]){
        tree(x+s*4.4,z+s*4.35,1.94);
        for(let j=-2;j<=2;j++)spray(x+s*4+j*.64,0,z-s*4.3,.61,j*.26,17);
        if(variant%2===0){
          const u=s*4,v=-s*2;
          put(u,.41,v,2.2,.13,.53,oak);
          put(u,.52,v-s*.24,2.2,.44,.09,oak);
          for(const end of [-.82,.82])put(u+end,0,v,.1,.42,.46,metal);
          solid('bench',x+u,z+v,2.2,.56);
        }
      }
      return;
    }
    if(kind==='college'||kind==='civic'){
      const civic=kind==='civic',style=civic?0:variant%4;
      const stories=style===1||style===3?2:3;
      const w=[5.72,4.8,5.54,4.95][style],d=[4.34,4.4,3.91,3.86][style];
      const h=stories*3.36+.42,front=civic?0:variant%2;
      const brick=[0xb45641,0xaa614b,0x964639,0xd3ab7c][style];
      solid(kind,x,z,w*2,d*2);
      put(0,0,0,w*2,h,d*2,brick,1);
      put(0,0,0,w*2+.18,.62,d*2+.18,0xb6a898);
      put(0,3.45,0,w*2+.14,.14,d*2+.14,stone);
      put(0,h-.41,0,w*2+.32,.31,d*2+.32,paint);
      put(0,h-.1,0,w*2+.62,.17,d*2+.62,stone);
      hip(w+.37,d+.37,h+.07,style===1?2.82:2.06,w*.52,style===3?copper:slate);
      for(const s of [-1,1]){
        put(s*(w-1.45),h,0,.69,2.64,.86,brick,1);
        put(s*(w-1.45),h+2.64,0,.88,.21,1.04,stone);
      }
      for(let side=0;side<4;side++){
        const along=side%2?d:w,depth=side%2?w:d;
        const {sash,entrance,block}=facade(side,depth);
        const count=along>5?2:1;
        for(let i=-count;i<=count;i++)for(let j=0;j<stories;j++){
          if(side===front&&!i&&j<2)continue;
          sash(i*(along-1.35)/count,.99+j*3.36,1.14,1.91,civic);
        }
        if(side===front){
          const canopy=Math.min(1.85,6.6-depth);
          entrance(5.36,3.21,canopy);
          if(civic)block(0,.045,(8-depth)/2,5.52,.055,8-depth,stone);
          else {
            const reach=campusHalf-campusPathHalf,apron=depth+canopy-.45;
            block(0,-.12,(depth+.09+apron)/2,5.52,.135,apron-depth-.09,stone);
            if(side===0){
              record?.('door',x,z+depth+.24,.1,.1);
              record?.('campusPath',x,z+(depth+.09+apron)/2,5.52,apron-depth-.09);
              campusRamp(x-1.3,x+1.3,z+apron,z+reach,.015,campusFloor,false);
            }else{
              record?.('door',x-depth-.24,z,.1,.1);
              record?.('campusPath',x-(depth+.09+apron)/2,z,apron-depth-.09,5.52);
              campusRamp(x-reach,x-apron,z-1.3,z+1.3,campusFloor,.015,true);
            }
          }
        }
      }
      if(!civic){
        campusGrid(x,z);
        tree(x+5.82,z+5.81,1.02);
        return;
      }
      for(const s of [-1,1]){
        planter(x+s*4.2,z+5.06);
        solid('planter',x+s*4.2,z+5.06,1.94,.63);
      }
      // Four faces of the borough clock share one time, 10:10.
      put(0,h,0,3.54,2.47,3.54,brick,1);
      put(0,h+2.47,0,3.91,.31,3.91,stone);
      put(0,h+2.78,0,3.13,2.97,3.13,paint);
      for(let i=0;i<4;i++){
        const {point,panel}=facade(i,1.565);
        const cy=h+4.26;
        const polar=(a,r,t)=>point(Math.sin(a)*r,cy+Math.cos(a)*r,t);
        for(let j=0;j<36;j++){
          const a=j*Math.PI/18,b=(j+1)*Math.PI/18;
          tri(point(0,cy,.03),polar(b,1.27,.03),polar(a,1.27,.03),gold);
          tri(point(0,cy,.05),polar(b,1.17,.05),polar(a,1.17,.05),0x1f3541);
          if(j%3===0)quad(polar(a-.044,.87,.07),polar(a+.044,.87,.07),polar(a+.044,1.09,.07),polar(a-.044,1.09,.07),paint);
        }
        for(const angle of [-.96,1.047]){
          const delta=Math.sign(angle)*.1;
          tri(point(0,cy-delta,.09),polar(angle,angle<0?.72:.98,.09),point(0,cy+delta,.09),gold);
        }
        panel(0,cy-.072,.11,.144,.144,gold);
      }
      put(0,h+5.75,0,3.62,.34,3.62,stone);
      put(0,h+6.09,0,2.38,1.98,2.38,metal);
      for(let i=0;i<4;i++){
        const {block}=facade(i,1.19);
        for(let j=0;j<7;j++)block(0,h+6.24+j*.26,.034,2.07,.115,.15,copper);
        for(const s of [-1,1])block(s*1.1,h+6.09,.04,.22,2,.24,paint);
      }
      put(0,h+8.07,0,2.98,.22,2.98,paint);
      hip(1.64,1.64,h+8.29,2.95,0,copper);
      put(0,h+11,0,.085,1.24,.085,gold);
      put(0,h+11.55,0,.28,.28,.28,gold);
      return;
    }
    if(kind==='school'){
      // The classroom wing and gym share brick piers and limestone coping.
      const gym=variant===1,h=gym?8.14:7.57;
      solid(kind,x,z,12.6,9.4);
      put(0,0,0,12.6,h,9.4,0xae5941,1);
      put(0,0,0,12.84,.77,9.64,stone);
      put(0,h-.58,0,12.87,.23,9.67,stone);
      put(0,h,0,13,.24,9.8,paint);
      put(0,h+.24,0,12.5,.05,9.3,slate);
      rooftop(x,h+.3,z-1.05,variant);
      for(const s of [-1,1]){
        put(s*6.32,h+.24,0,.21,.31,9.52,stone);
        put(0,h+.24,s*4.67,12.46,.31,.21,stone);
      }
      for(let side=0;side<4;side++){
        const {sash,panel}=facade(side,side%2?6.3:4.7);
        const n=side%2?1:2;
        for(let i=-n;i<=n;i++){
          if(!side&&!i)continue;
          const u=i*(n===1?2.79:2.42);
          if(gym){
            sash(u,4.51,1.72,2.39,true);
            panel(u,1.07,.03,1.87,2.82,0x944934);
          }else for(const y of [1.08,4.47])sash(u,y,1.8,2.03,true);
        }
      }
      const {block,panel}=facade(0,4.7);
      block(0,0,.15,2.92,h+.68,.42,stone);
      block(0,h+.68,.15,3.16,.18,.56,paint);
      for(const s of [-1,1]){
        block(s*1.07,0,1.46,.16,2.85,.16,metal);
        solid('column',x+s*1.07,z+6.16,.16,.16);
        panel(s*.53,.09,.38,1.05,2.44,0x21536a);
        panel(s*.53,.93,.4,.79,1.44,glass);
        panel(s*.53,.98,.42,.86,.07,paint);
      }
      block(0,2.85,.86,4.33,.31,1.79,0x245774);
      block(0,3.16,.86,4.39,.08,1.83,gold);
      block(0,.012,1.45,4.55,.067,2.9,stone);
      for(const i of [-1,0,1])panel(i*.68,3.83,.4,.5,2.52,glass);
      for(const s of [-1,1]){
        planter(x+s*3.68,z+5.43);
        solid('planter',x+s*3.68,z+5.43,1.94,.63);
      }
      return;
    }
    // Vacant Main Street storefront, papered display bays and faded fascia.
    solid(kind,x,z,10.84,11.36);
    put(0,0,0,10.84,7.62,11.36,0x995343,1);
    put(0,7.62,0,11.11,.28,11.61,stone);
    put(0,7.9,0,10.76,.05,11.33,metal);
    for(let side=0;side<4;side++){
      const {sash,block,panel}=facade(side,side%2?5.42:5.68);
      for(let i=-2;i<=2;i++)sash(i*2.1,4.23,1.13,2.06,true);
      if(side!==2){
        for(const i of [-1,1])sash(i*3.6,1,1.23,1.57);
        continue;
      }
      block(0,0,.09,10.46,3.77,.23,0x435c57);
      block(0,3.67,.19,10.84,.17,.44,stone);
      block(0,3.05,.22,9.91,.46,.08,0x8c8770);
      block(0,7.15,.13,11,.27,.44,paint);
      for(let j=-8;j<=8;j++)block(j*.61,6.89,.15,.23,.26,.28,stone);
      panel(0,.06,.23,1.29,2.72,oak);
      panel(0,.85,.25,1.02,1.66,glass);
      panel(0,1.27,.27,.74,.45,paint);
      panel(0,1.56,.29,.74,.15,0xa14332);
      for(const s of [-1,1]){
        block(s*2.95,.55,.23,4.13,.15,.22,stone);
        for(let i=0;i<3;i++){
          const u=s*(1.62+i*1.32);
          panel(u,.7,.24,1.23,2.06,glass);
          panel(u,.7,.26,1.2,1.32+.11*(i%2),0xb6a382);
          panel(u,2.22,.28,1.23,.08,metal);
        }
      }
    }
  }
