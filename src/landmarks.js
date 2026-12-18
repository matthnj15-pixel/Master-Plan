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
    if(kind==='civic'){
      const w=5.72,d=4.34,stories=3,h=stories*3.36+.42;
      const brick=0xb45641;
      solid(kind,x,z,w*2,d*2);
      put(0,0,0,w*2,h,d*2,brick,1);
      put(0,0,0,w*2+.18,.62,d*2+.18,0xb6a898);
      put(0,3.45,0,w*2+.14,.14,d*2+.14,stone);
      put(0,h-.41,0,w*2+.32,.31,d*2+.32,paint);
      put(0,h-.1,0,w*2+.62,.17,d*2+.62,stone);
      hip(w+.37,d+.37,h+.07,2.06,w*.52,slate);
      for(const s of [-1,1]){
        put(s*(w-1.45),h,0,.69,2.64,.86,brick,1);
        put(s*(w-1.45),h+2.64,0,.88,.21,1.04,stone);
      }
      for(let side=0;side<4;side++){
        const along=side%2?d:w,depth=side%2?w:d;
        const {sash,entrance,block}=facade(side,depth);
        const count=along>5?2:1;
        for(let i=-count;i<=count;i++)for(let j=0;j<stories;j++){
          if(!side&&!i&&j<2)continue;
          sash(i*(along-1.35)/count,.99+j*3.36,1.14,1.91,true);
        }
        if(!side){
          entrance(5.36,3.21,Math.min(1.85,6.6-depth));
          block(0,.045,(8-depth)/2,5.52,.055,8-depth,stone);
        }
      }
      for(const s of [-1,1]){
        planter(x+s*4.2,z+5.06);
        solid('planter',x+s*4.2,z+5.06,1.94,.63);
      }
      // Keep hands in the moving geometry so all four faces follow the viewer clock.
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
        clockFaces.push(hour=>{
          const hand=(angle,r,t)=>tri(polar(angle-Math.PI/2,.078,t),
            polar(angle,r,t),polar(angle+Math.PI/2,.078,t),gold);
          hand(hour*Math.PI/6,.72,.085);
          hand(hour*Math.PI*2,.98,.096);
        });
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
      const wing=variant===1,width=12.6,depth=9.4,eave=wing?3.83:6.04;
      const brick=wing?0x9e5545:0xa04937,lintel=0xc2a58c;
      const sandstone=0xb8aa97,trim=0xebe3cf,shutter=0x3c574d;
      const p=(u,y,v)=>[x+u,y,z+v];
      function roof(u,v,w,d,y,rise,color,turned=false,cap=true){
        const at=(s,h,t)=>turned?p(u-t,h,v+s):p(u+s,h,v+t);
        const l=-w/2,r=w/2,f=d/2;
        for(const side of [-1,1]){
          const verge=side===1?r:l;
          const a=at(verge,y,side*f),b=at(verge,y,-side*f);
          const c=at(0,y+rise,-side*f),d=at(0,y+rise,side*f);
          const uv=q=>[(turned?q[0]:q[2])/2.4,q[1]/2.6];
          tri(a,b,c,color,20,[uv(a),uv(b),uv(c)]);
          tri(c,d,a,color,20,[uv(c),uv(d),uv(a)]);
        }
        for(const front of [-1,1]){
          const t=front*f;
          if(cap)tri(at(-front*r,y,t),at(front*r,y,t),at(0,y+rise,t),trim);
          for(const side of [-1,1]){
            const a=at(side*r,y,t+front*.024),b=at(0,y+rise,t+front*.024);
            const c=at(0,y+rise-.12,t+front*.024),d=at(side*r,y-.12,t+front*.024);
            if(front*side>0)quad(a,b,c,d,slate);
            else quad(a,d,c,b,slate);
          }
        }
      }
      function arch(f,u,y,w,rise,color,t){
        const at=i=>f.point(u+w/2*Math.cos(i*Math.PI/10),y+rise*Math.sin(i*Math.PI/10),t);
        for(let i=0;i<10;i++)tri(f.point(u,y,t),at(i),at(i+1),color,color===glass?19:0);
      }
      function tallWindow(f,u,y,w,h){
        f.panel(u,y-.075,.023,w+.2,h+.075,trim);
        arch(f,u,y+h,w+.22,.29,lintel,.027);
        f.panel(u,y,.044,w,h,glass);
        arch(f,u,y+h,w,.18,glass,.045);
        for(const fraction of [.29,.7])f.panel(u,y+h*fraction,.055,w,.05,trim);
        for(const s of [-1,1])f.panel(u+s*w/6,y,.059,.046,h,trim);
        f.block(u,y-.14,.077,w+.36,.14,.18,sandstone);
      }
      solid(kind,x,z,width,depth);
      put(0,-.12,0,width,eave+.12,depth,brick,1);
      put(0,-.12,0,width+.11,.64,depth+.11,sandstone);
      put(0,eave-.16,0,width+.14,.16,depth+.14,lintel);
      const rise=wing?1.81:4.49,roofWidth=width+.51;
      const gableBase=eave+rise*(1-width/roofWidth);
      for(const side of [0,2]){
        const f=facade(side,depth/2),top=f.point(0,eave+rise,.014);
        tri(f.point(-width/2,gableBase,.014),f.point(width/2,gableBase,.014),top,brick,1);
        f.panel(0,eave,.014,width,gableBase-eave,brick);
      }
      for(const s of [-1,1])put(s*width/2,eave,0,.02,gableBase-eave,depth,brick,1);
      roof(0,0,roofWidth,depth+.52,eave,rise,slate,false,false);
      for(let side=0;side<4;side++){
        const f=facade(side,side%2?width/2:depth/2);
        const bays=side%2?[-2.72,0,2.72]:[-4.1,-2.03,2.03,4.1];
        for(const u of bays)tallWindow(f,u,.99,side%2?1.52:1.28,wing?1.83:3.25);
        if(!wing&&side%2===0)tallWindow(f,0,eave+.43,1.24,1.47);
      }

      // Three broad stone treads meet the existing sidewalk spur at grade.
      const entry=facade(0,depth/2),span=wing?2.66:3.25;
      entry.block(0,.08,.76,span,.13,1.52,sandstone);
      entry.block(0,.21,.58,span,.13,1.16,sandstone);
      entry.block(0,.34,.42,span,.13,.84,sandstone);
      entry.panel(0,.47,.032,2.11,2.69,trim);
      entry.panel(0,.47,.058,1.9,2.47,shutter);
      for(const s of [-1,1]){
        entry.panel(s*.47,.73,.08,.71,.72,0x30463c);
        entry.panel(s*.47,1.58,.083,.69,1.19,glass);
        entry.panel(s*.47,2.16,.091,.69,.051,trim);
        entry.block(s*.135,1.48,.11,.048,.22,.085,gold);
        entry.block(s*(span/2-.18),.47,.72,.31,.25,.32,sandstone);
        solid('schoolColumn',x+s*(span/2-.18),z+depth/2+.72,.31,.32);
        entry.block(s*(span/2-.18),.72,.72,.18,2.41,.18,trim);
        entry.block(s*(span/2-.18),3.03,.72,.28,.17,.28,trim);
      }
      entry.panel(0,2.99,.062,1.85,.14,glass);
      entry.block(0,3.2,.49,span+.22,.18,1.17,trim);
      roof(0,5.18,span+.33,1.28,3.38,wing?.57:.83,slate);
      if(wing)return;

      // The later classroom wing shares a low, roofed passage with the schoolhouse.
      put(8,-.12,.35,3.56,2.76,2.53,brick,1);
      put(8,-.12,.35,3.62,.62,2.58,sandstone);
      put(8,2.54,.35,3.67,.14,2.63,lintel);
      roof(8,.35,2.93,3.76,2.68,.72,slate,true);
      for(const s of [-1,1]){
        for(const u of [7.45,8.55]){
          put(u,1.07,.35+s*1.284,.78,1.03,.05,trim);
          put(u,1.15,.35+s*1.312,.62,.87,.03,glass,19);
        }
      }
      put(-4.18,7.34,-2.64,.72,2.8,.8,brick,1);
      put(-4.18,10.14,-2.64,.91,.2,.98,sandstone);
      put(-4.18,10.34,-2.64,.58,.08,.61,metal);

      // Open timber belfry with a flared bronze casting and visible clapper.
      const tower=10.39,v=2.52,bronze=0xb17a40;
      record?.('schoolBell',x,z,1,1);
      put(0,tower-.8,v,2.32,.86,2.37,trim);
      put(0,tower,v,2.62,.19,2.67,slate);
      for(const a of [-1,1])for(const b of [-1,1]){
        put(a*.94,tower+.19,v+b*.94,.23,1.99,.23,trim);
        put(a*.94,tower+1.87,v+b*.94,.37,.29,.37,trim);
      }
      put(0,tower+1.81,v,1.98,.2,.28,oak);
      const profile=[[.15,1.8],[.34,1.67],[.42,1.42],[.52,1.12],[.68,.94],[.68,.85]];
      const ring=(i,j)=>{
        const [r,h]=profile[j],angle=i*Math.PI/8;
        return p(r*Math.cos(angle),tower+h,v+r*Math.sin(angle));
      };
      for(let i=0;i<16;i++){
        for(let j=0;j<profile.length-1;j++)quad(ring(i,j),ring(i+1,j),ring(i+1,j+1),ring(i,j+1),j===4?0x81502c:bronze);
        tri(p(0,tower+.9,v),ring(i,5),ring(i+1,5),0x654023);
      }
      put(0,tower+.66,v,.115,.3,.115,0x583c29);
      put(0,tower+2.15,v,2.48,.18,2.48,trim);
      hip(1.46,1.46,tower+2.33,1.83,0,slate,v);
      put(0,tower+4.08,v,.084,.54,.084,metal);
      put(0,tower+4.55,v,.2,.12,.2,gold);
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

  // MP-093. Build each hall in its own street-facing coordinate system.
  // u runs along the entrance wall and v increases toward the approach.
  function collegeHall(kind,x,z,width,depth,front){
    const w=front%2?depth:width,d=front%2?width:depth;
    const a=[1,0,-1,0][front],b=[0,1,0,-1][front];
    const slate=0x4c5360,copper=0x53796f,bronze=0x7b5640;
    const warm=0xc9a881,buff=0xcac2b0,iron=0x314349;
    const brick=0xa65343,deepBrick=0x955142,base=-.12,threshold=-.06;
    const point=(u,y,v)=>[x+a*u-b*v,y,z+b*u+a*v];
    function mass(u,y,v,span,h,run,c,material=0){
      const [px,,pz]=point(u,y,v);
      box(px,y,pz,a?span:run,h,a?run:span,c,material);
    }
    function face(side,u,v,span,run){
      const along=[1,0,-1,0][side],across=[0,1,0,-1][side];
      const extent=side%2?span/2:run/2;
      const p=(s,y,t)=>point(u+along*s-across*(extent+t),y,v+across*s+along*(extent+t));
      function block(s,y,t,span,h,run,c){
        const [px,,pz]=p(s,y,t);
        box(px,y,pz,(a*along-b*across)?span:run,h,(a*along-b*across)?run:span,c);
      }
      function panel(s,y,t,span,h,c){
        const left=s-span/2,right=s+span/2;
        const lower=p(left,y,t),end=p(right,y,t),top=p(right,y+h,t),start=p(left,y+h,t);
        const material=c===glass?19:0;
        tri(lower,end,top,c,material);tri(top,start,lower,c,material);
      }
      function arch(s,y,t,span,h,rise,c){
        panel(s,y,t,span,h,c);
        const at=i=>p(s+span/2*Math.cos(i*Math.PI/10),y+h+rise*Math.sin(i*Math.PI/10),t);
        for(let i=0;i<10;i++)tri(p(s,y+h,t),at(i),at(i+1),c,c===glass?19:0);
      }
      function window(s,y,span,h,trim=stone){
        panel(s,y-.075,.021,span+.18,h+.15,trim);
        panel(s,y,.04,span,h,glass);
        panel(s,y+h*.55,.059,span,.045,trim);
        panel(s,y,.062,.054,h,trim);
        block(s,y-.13,.091,span+.28,.1,.18,trim);
      }
      function door(span=2.14,c=bronze,trim=stone){
        panel(0,threshold,.029,span+.26,3.05,trim);
        panel(0,threshold,.049,span,2.84,c);
        for(const s of [-1,1]){
          panel(s*span/4,.89,.071,span*.37,1.66,glass);
          panel(s*.094,.96,.082,.045,.34,trim);
        }
        panel(0,2.56,.072,span-.17,.22,glass);
        block(0,base,.028,span+.19,threshold-base,.18,trim);
      }
      return {p,block,panel,arch,window,door};
    }
    function shell(u,v,span,run,h,c,material=1){
      mass(u,base,v,span,h-base,run,c,material);
      return [0,1,2,3].map(side=>face(side,u,v,span,run));
    }
    function roofQuad(p,q,r,s,c){
      const uv=k=>[(k[0]+k[2])/2.5,(k[1]+(k[0]-k[2])*.25)/2];
      tri(p,q,r,c,20,[uv(p),uv(q),uv(r)]);
      tri(r,s,p,c,20,[uv(r),uv(s),uv(p)]);
    }
    function gable(u,v,span,run,y,rise,roof,wall,turned=false){
      const p=(s,h,t)=>turned?point(u-t,h,v+s):point(u+s,h,v+t);
      const l=-span/2,r=span/2,f=run/2,n=-f,g=y+rise;
      const fn=p(l,y,f),fp=p(r,y,f),rn=p(l,y,n),rp=p(r,y,n);
      const frontPeak=p(0,g,f),backPeak=p(0,g,n);
      roofQuad(rn,fn,frontPeak,backPeak,roof);
      roofQuad(fp,rp,backPeak,frontPeak,roof);
      tri(fn,fp,frontPeak,wall,1);
      tri(rp,rn,backPeak,wall,1);
    }
    function pyramid(u,v,span,run,y,rise,c){
      const e=[point(u-span/2,y,v-run/2),point(u-span/2,y,v+run/2),
        point(u+span/2,y,v+run/2),point(u+span/2,y,v-run/2)];
      for(let i=0;i<4;i++)tri(e[i],e[(i+1)%4],point(u,y+rise,v),c,20);
    }
    function listedWindows(faces,span,run,levels,spacing,windowWidth,windowHeight,entrance=true){
      for(let side=0;side<4;side++){
        const length=side%2?run:span,count=Math.max(1,Math.floor((length-1)/spacing));
        for(let i=0;i<count;i++)for(const y of levels){
          const u=(i-(count-1)/2)*spacing;
          if(entrance&&!side&&Math.abs(u)<1.8&&y<2.6)continue;
          faces[side].window(u,y,windowWidth,windowHeight);
        }
      }
    }

    if(kind==='old'){
      const wing=6.2,center=w-2*wing,h=10.25,wingHeight=7.74;
      const central=shell(0,0,center,d,h,brick);
      listedWindows(central,center,d,[.93,4.01,7.19],2.55,1.19,1.91);
      mass(0,base,0,center+.14,.53,d+.14,buff);
      mass(0,6.88,0,center+.17,.13,d+.17,stone);
      mass(0,h-.25,0,center+.5,.25,d+.5,stone);
      gable(0,0,d+.76,center+.48,h,3.22,slate,brick,true);
      const entry=central[0];
      entry.door(2.2,0x523426);
      entry.block(0,3.1,.32,5.64,.31,.65,stone);
      entry.block(0,6.72,.42,6.24,.31,.81,stone);
      for(const s of [-1,1]){
        for(const u of [1.52,2.52]){
          entry.block(s*u,threshold,.54,.4,3.15,.55,stone);
          entry.block(s*u,3.4,.38,.34,3.3,.44,paint);
        }
        const u=s*(w-wing)/2,v=.3,run=d-.6;
        const wings=shell(u,v,wing,run,wingHeight,deepBrick);
        listedWindows(wings,wing,run,[1.11,4.39],2.35,1.26,2.02,false);
        mass(u,base,v,wing+.16,.49,run+.17,buff);
        mass(u,wingHeight-.21,v,wing+.4,.21,run+.35,stone);
        gable(u,v,wing+.48,run+.46,wingHeight,2.6,slate,deepBrick);
        wings[0].arch(0,wingHeight+.29,.253,1.6,.43,.72,stone);
        wings[0].arch(0,wingHeight+.39,.273,1.38,.33,.59,glass);
      }
      const pediment=(u,y)=>entry.p(u,y,.88);
      tri(pediment(-3.22,7.03),pediment(3.22,7.03),pediment(0,8.43),stone);
      tri(entry.p(-2.58,7.19,.91),entry.p(2.58,7.19,.91),entry.p(0,8.25,.91),0xeae0ca);
      for(const s of [-1,1]){
        const edge=entry.p(s*3.22,7.03,.93),peak=entry.p(0,8.43,.93);
        const inner=entry.p(s*3.22,7.03,.04),rear=entry.p(0,8.43,.04);
        if(s<0)roofQuad(edge,peak,rear,inner,slate);
        else roofQuad(peak,edge,inner,rear,slate);
      }
      const tower=shell(0,0,3.14,3.14,16.48,paint,0);
      mass(0,13.03,0,3.58,.28,3.58,stone);
      mass(0,16.21,0,3.48,.28,3.48,stone);
      for(const wall of tower){
        wall.arch(0,13.6,.038,1.84,1.53,.61,iron);
        for(let i=0;i<8;i++)wall.panel(0,13.66+i*.185,.058,1.76,.061,0x697477);
        for(const s of [-1,1])wall.block(s*1.3,13.45,.13,.22,2.74,.24,stone);
      }
      pyramid(0,0,3.64,3.64,16.49,2.72,copper);
      mass(0,19.12,0,.11,.72,.11,bronze);
      mass(0,19.48,0,.29,.12,.29,bronze);
      return;
    }

    if(kind==='chapel'){
      const nave=shell(0,-.53,w,d-1.06,8.6,buff,0);
      mass(0,.29,-.53,w+.17,.24,d-.93,stone);
      mass(0,7.96,-.53,w+.27,.27,d-.83,stone);
      gable(0,-.53,d-.52,w+.45,8.6,4.15,slate,buff,true);
      for(const side of [0,2]){
        const wall=nave[side];
        for(const s of [-w*.34,-w*.115,w*.115,w*.34]){
          wall.arch(s,1.76,.032,1.63,3.03,1.08,stone);
          wall.arch(s,1.92,.051,1.36,2.83,.94,0x506e7e);
          wall.panel(s,1.95,.071,.075,3.62,0xbdad91);
          for(const y of [2.68,3.63,4.57])wall.panel(s,y,.072,1.29,.063,0xbdad91);
        }
        for(const s of [-w*.44,-w*.23,0,w*.23,w*.44]){
          if(!side&&!s)continue;
          wall.block(s,base,.35,.62,5.74,.77,0xb2a58e);
          wall.block(s,5.62,.22,.44,1.68,.52,stone);
        }
      }
      const towerRun=3.8,towerV=(d-towerRun)/2,towerW=4.4;
      const tower=shell(0,towerV,towerW,towerRun,14.36,0xb8af9c,0);
      for(const side of [1,3]){
        const wall=nave[side],cy=10.14;
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
          const round=(angle,r,t)=>wall.p(r*Math.cos(angle),cy+r*Math.sin(angle),t);
          tri(wall.p(0,cy,.247),round(a,1.12,.247),round(b,1.12,.247),stone);
          tri(wall.p(0,cy,.267),round(a,.91,.267),round(b,.91,.267),i%2?0x517084:0x8c765f);
        }
        wall.panel(0,cy-.9,.282,.07,1.8,stone);
        wall.panel(0,cy-.035,.285,1.8,.07,stone);
      }
      const entry=tower[0];
      entry.arch(0,threshold,.026,2.57,2.38,1.12,stone);
      entry.arch(0,threshold,.043,2.16,2.31,.93,0x503b32);
      entry.panel(0,threshold,.063,.061,2.78,bronze);
      for(const s of [-1,1])entry.panel(s*.14,.93,.074,.056,.29,warm);
      entry.block(0,base,.025,2.52,threshold-base,.17,stone);
      for(const wall of tower){
        wall.arch(0,10.14,.018,1.65,2.03,.84,stone);
        wall.arch(0,10.27,.041,1.36,1.88,.71,iron);
        for(let j=0;j<8;j++)wall.panel(0,10.34+j*.23,.066,1.27,.07,slate);
        for(const s of [-1,1])wall.block(s*1.74,8.62,.11,.32,5.43,.22,stone);
      }
      mass(0,14.05,towerV,towerW+.4,.34,towerRun+.34,stone);
      pyramid(0,towerV,towerW+.31,towerRun+.31,14.39,7.82,slate);
      mass(0,22.14,towerV,.092,.75,.092,bronze);
      return;
    }

    if(kind==='library'){
      const h=6.77;
      const walls=shell(0,0,w,d,h,0x646d69,0);
      mass(0,base,0,w+.09,.66,d+.09,0xb8ac95);
      const frontWall=walls[0];
      for(const wall of [frontWall,walls[2]]){
        wall.panel(0,.61,.028,w-.77,5.88,glass);
        for(const y of [2.86,5.08])wall.panel(0,y,.047,w-.72,.095,iron);
        for(let i=-7;i<=7;i++){
          const u=i*(w-1.15)/14;
          if(i||wall!==frontWall)wall.panel(u,.54,.057,.07,6,iron);
        }
        for(const s of [-1,1])for(const f of [.24,.475]){
          wall.block(s*w*f,.53,.15,.52,6.25,.38,warm);
        }
      }
      for(const wall of [walls[1],walls[3]]){
        for(const s of [-1,1])wall.panel(s*d*.24,1.01,.035,d*.42,4.94,glass);
        for(let i=-3;i<=3;i++)wall.block(i*d*.136,.66,.12,.29,5.72,.29,warm);
      }
      frontWall.door(2.52,0x344649,warm);
      frontWall.block(0,3.06,.61,4.15,.21,1.3,iron);
      frontWall.block(0,3.27,1.22,4.18,.087,.14,bronze);
      // The reading room rises toward the two ends under a butterfly roof.
      const r=w/2+.5,n=d/2+.46,y=h+1.88,p=point;
      for(const s of [-1,1]){
        const l=s===1?0:-r,q=s===1?r:0,ly=s===1?h:y,qy=s===1?y:h;
        roofQuad(p(l,ly,-n),p(l,ly,n),p(q,qy,n),p(q,qy,-n),slate);
        const u=s*r,edgeY=y-.08;
        for(const t of [-1,1])tri(p(t===1?0:u,h,t*n),p(t===1?u:0,h,t*n),p(u,edgeY,t*n),iron);
        const end=walls[s===1?3:1];
        end.panel(0,h-.04,.087,d+.28,1.84,glass);
        for(let i=-4;i<=4;i++)end.panel(i*d*.11,h-.035,.107,.063,1.85,iron);
      }
      return;
    }

    if(kind==='residence'){
      const h=8.95,tile=0x645651;
      const walls=shell(0,0,w,d,h,deepBrick);
      listedWindows(walls,w,d,[1.02,3.77,6.46],2.48,1.23,1.58);
      mass(0,base,0,w+.14,.66,d+.14,0xa79987);
      mass(0,h-.32,0,w+.4,.28,d+.4,warm);
      gable(0,0,d+.53,w+.54,h,3.72,tile,deepBrick,true);
      walls[0].door(2.13,0x5a4038);
      walls[0].block(0,3.05,.34,3.5,.24,.82,warm);
      for(const v of [-1,1])for(const f of [-.37,-.18,0,.18,.37]){
        const u=f*w,z=v*(d/2-1.06),y=h+.67;
        mass(u,y,z,1.63,1.37,1.5,0xa16554,1);
        gable(u,z,1.9,1.69,y+1.37,.71,tile,deepBrick);
        const dormer=face(v===1?0:2,u,z,1.63,1.5);
        dormer.window(0,y+.15,.87,1.08,paint);
      }
      for(const s of [-1,1]){
        mass(w*.28*s,h+2.08,d*.14,.71,2.83,1,brick,1);
        mass(w*.28*s,h+4.8,d*.14,.89,.18,1.18,stone);
      }
      return;
    }

    if(kind==='arts'){
      const h=5.34,ochre=0xc09871;
      const walls=shell(0,0,w,d,h,ochre);
      mass(0,base,0,w+.13,.46,d+.13,buff);
      mass(0,h-.08,0,w+.47,.2,d+.47,iron);
      walls[0].door(2.68,iron);
      for(let side=0;side<4;side++){
        const wall=walls[side],length=side%2?d:w;
        for(const s of [-1,1]){
          const u=s*length*.249,span=length*.375;
          wall.panel(u,1.1,.02,span+.22,2.98,stone);
          wall.panel(u,1.21,.042,span,2.77,glass);
          for(let j=-1;j<=1;j++)wall.panel(u+j*span/4,1.2,.06,.07,2.82,iron);
          wall.panel(u,2.61,.061,span,.08,iron);
        }
      }
      walls[0].block(0,3.09,.61,4.28,.22,1.25,iron);
      // Three raised roof monitors bring clerestory light to the gallery.
      for(const f of [-.32,0,.32]){
        const span=w*.28,u=w*f,run=d*.61;
        const monitors=shell(u,-.1,span,run,6.8,0x76786f,0);
        for(const k of [0,2]){
          monitors[k].panel(0,5.55,.049,span-.47,1.06,glass);
          for(let j=-2;j<=2;j++)monitors[k].panel(j*span/6,5.56,.074,.06,1.04,iron);
        }
        gable(u,-.1,span+.22,run+.23,6.8,1.28,copper,0x747a72);
      }
      return;
    }

    if(kind==='science'){
      const h=9.08,clay=0xb16b52;
      const walls=shell(0,0,w,d,h,clay);
      mass(0,base,0,w+.15,.52,d+.15,buff);
      mass(0,h-.11,0,w+.36,.24,d+.36,stone);
      for(let side=0;side<4;side++){
        const wall=walls[side],length=side%2?d:w,n=side%2?3:7;
        const spacing=length/(n+.31);
        for(let i=0;i<n;i++){
          const u=(i-(n-1)/2)*spacing;
          for(const y of [1.06,3.91,6.54]){
            if(!side&&i===(n-1)/2)continue;
            wall.panel(u,y,.023,spacing*.78,1.74,stone);
            wall.panel(u,y+.1,.042,spacing*.68,1.54,glass);
            for(const s of [-1,1])wall.panel(u+s*spacing*.13,y+.09,.064,.068,1.56,iron);
          }
          if(i<n-1)wall.block(u+spacing/2,.57,.124,.26,h-.77,.25,warm);
        }
      }
      const entry=walls[0];
      entry.block(0,3.04,.33,3.48,6.42,.7,0xc7a786);
      entry.panel(0,3.29,.711,2.49,5.51,glass);
      for(const y of [4.54,6.29,7.93])entry.panel(0,y,.729,2.49,.08,iron);
      entry.panel(0,3.29,.741,.085,5.51,iron);
      entry.block(0,3.08,.67,3.8,.18,1.4,iron);
      entry.door(2.42,iron);
      mass(-w*.18,h,-d*.12,w*.49,1.37,d*.57,0x747976);
      mass(-w*.18,h+1.34,-d*.12,w*.5,.14,d*.58,iron);
      for(let i=-3;i<=3;i++)mass(-w*.18+i*.82,h+.22,d*.165,.62,.76,.08,glass);
      for(let i=0;i<4;i++)mass(w*.33,h,-d*.24+i*.84,.26,1.38,.29,iron);
      return;
    }

    if(kind==='lodge'){
      const h=5.9,stucco=0xd8c2a0,oak=0x775745;
      const walls=shell(0,0,w,d,h,stucco,0);
      mass(0,base,0,w+.13,.92,d+.13,0x9c9484);
      mass(0,h-.21,0,w+.3,.22,d+.3,oak);
      listedWindows(walls,w,d,[1.09,3.87],2.65,1.24,1.36);
      gable(0,0,d+.57,w+.58,h,2.53,0x73554e,stucco,true);
      const entry=walls[0],v=d/2-.67;
      entry.door(2.05,0x694b39);
      entry.block(0,3.07,.34,4.02,.2,.83,oak);
      gable(0,v,4.16,2.09,3.28,1.09,0x73554e,stucco);
      for(const s of [-1,1]){
        entry.block(s*1.69,threshold,.35,.29,3.15,.34,oak);
        for(const u of [w*.208,w*.478])entry.panel(s*u,.8,.029,.19,4.92,oak);
      }
      mass(w*.35,h,0,1.12,3.05,1.44,deepBrick,1);
      mass(w*.35,h+3.03,0,1.32,.23,1.66,stone);
    }
  }
