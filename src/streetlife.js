  function vehicle(x,z,id,dir,parked,close){
    const wagon=id%3===0,pickup=id%3===1;
    const color=[0x96352a,0xeee6d6,0x45637b,0x827c73,0x224441,0x324157,0xcea34f][id%7];
    const at=(u,y,v)=>parked?[x+v,y+.03,z+u]:[x+dir*u,y,z+v];
    const block=(u,y,v,w,h,d,c)=>{
      const [px,py,pz]=at(u,y,v);
      box(px,py,pz,parked?d:w,h,parked?w:d,c);
    };
    const rear=pickup?-.58:wagon?-1.98:-1.55,roofBack=rear+(wagon?.12:.36),height=wagon?1.72:pickup?1.68:1.46;
    const end=pickup?2.31:2.14;
    block(0,.29,0,end*2,.59,1.84,color);
    block(0,.24,0,end*2+.025,.15,1.81,0x242831);
    block((roofBack+.57)/2,height,0,.57-roofBack,.085,1.49,color);
    for(const a of [-1,1]){
      const u=a>0?1.21:rear,t=a>0?.57:roofBack;
      quad(at(u,.88,-.88),at(u,.88,.88),at(t,height,.74),at(t,height,-.74),glass);
      quad(at(rear,.88,.88*a),at(1.21,.88,.88*a),at(.57,height,.74*a),at(roofBack,height,.74*a),glass);
      block(-.2,.88,.802*a,.092,height-.88,.09,metal);
      block(end,.61,a*.65,.05,.16,.39,0xfff5d7);
      block(-end,.53,a*.72,.06,.26,.27,0xd63621);
      if(pickup)block(-1.47,.88,.86*a,1.68,.14,.12,color);
      for(const b of [-1,1]){
        const axle=b*1.42;
        const point=(j,r,v)=>at(axle+r*Math.cos(j*Math.PI/5),.35+r*Math.sin(j*Math.PI/5),v*a);
        for(let j=0;j<10;j++){
          tri(point(0,0,.968),point(j,.35,.968),point(j+1,.35,.968),0x1d2125);
          if(close){
            quad(point(j,.35,.77),point(j+1,.35,.77),point(j+1,.35,.97),point(j,.35,.97),0x242528);
            tri(point(0,0,.977),point(j,.207,.977),point(j+1,.207,.977),j%2?0x999d9c:0x697479);
          }
        }
      }
      if(close){
        // Sills, chrome handles, divided lamps and roof rails distinguish fleets.
        block(0,.394,a*.924,end*1.85,.05,.035,metal);
        block(-.81,.785,a*.926,.22,.042,.037,stone);
        block(end,.582,a*.824,.062,.078,.071,0xe9a143);
        block(-end,.724,a*.72,.071,.065,.26,paint);
        if(wagon)block(-.68,height+.081,a*.593,2.11,.075,.052,metal);
        if(pickup)block(-1.44,1.01,a*.86,1.67,.038,.142,metal);
        quad(at(1.21,.88,a*.89),at(.57,height,a*.75),
          at(.475,height,a*.75),at(1.08,.88,a*.89),color);
        block(.81,.96,a*.985,.21,.13,.23,color);
        block(.11,.785,a*.926,.22,.042,.037,stone);
      }
    }
    if(pickup)block(-1.45,.88,0,1.64,.04,1.6,metal);
    block(end,.47,0,.055,.3,.79,0x262d30);
    if(close){
      for(const h of [.522,.612,.702])block(end+.032,h,0,.03,.027,.77,stone);
      block(end+.048,.391,0,.055,.155,.413,paint);
      block(-end,.317,0,.096,.074,1.68,metal);
    }
    block(-end,.42,0,.07,.18,.41,paint);
    block(0,.023,0,end*1.88,0,1.79,0x363639);
  }
  // Build the bodywork once. Only horizontal positions change in traffic.
  const circuit=promenade.reduce((sum,row)=>sum+row[4],0);
  function student(t,id,dir){
    let distance=(id*circuit/11+dir*t*1.13%circuit+circuit)%circuit;
    for(const [x,z,u,v,length] of promenade){
      if(distance<=length){
        const a=(u-x)/length,b=(v-z)/length;
        return [x+a*distance-b*dir*.51,z+b*distance+a*dir*.51,a,b];
      }
      distance-=length;
    }
    return [promenade[0][0],promenade[0][1],1,0];
  }
  // A busy frontage takes longer to drive past. Use the same distance
  // scale for every car in a lane, keeping vehicles in their original order.
  let trips;
  function travelPlan(layout,counts){
    const cars=[],walkers=[],lanes={};
    for(const side of [-1,1]){
      const stops=[];
      for(const [id,[i,j]] of Object.entries(layout)){
        const site=counts.sites[id];
        if(!site?.walkers||Math.sign(j-11)!==side)continue;
        const x=world(i);
        stops.push({id,x,n:site.cars});
        // Turn off the footpath and return to it in separate lanes. Stop
        // before the mill's doors, the park fountain or the row of stalls.
        const door={mill:14,cinema:11.2,shop:12.3,street:14,park:9.42}[id];
        for(let k=0;k<site.walkers;k++)walkers.push({id,x,side,door,k,n:site.walkers});
      }
      let length=440;
      for(const stop of stops.sort((a,b)=>a.x-b.x)){
        stop.start=stop.x-8+length-440;
        stop.scale=1+.6*stop.n;
        length+=16*(stop.scale-1);
        for(let k=0;k<stop.n;k++)cars.push({id:stop.id,side,start:stop.start+(8+6.35*[0,-1,1][k])*stop.scale});
      }
      const drive=t=>{
        let x=(t%length+length+220)%length-220;
        for(const {start,scale,x:front} of stops){
          if(x<start)return front-8+x-start;
          if(x<start+16*scale)return front-8+(x-start)/scale;
        }
        return x-(length-440);
      };
      lanes[side]={drive,extra:length-440};
    }
    const background=counts.cars-cars.length;
    for(let i=0;i<background;i++){
      const side=i%2?1:-1;
      if(i<4)cars.push({side,start:i*108,outer:true});
      else{
        const x=[-105,97,-146,147,-187,190][Math.floor(i/2)-2];
        cars.push({side,start:x+(x>0?lanes[side].extra:0)});
      }
    }
    return {cars,lanes,walkers,passing:counts.walkers-walkers.length};
  }
  function approach({x,side,door,k,n},t){
    const reach=11,curb=5.59,length=reach+door-curb;
    const d=(t*1.24+length*(.5+2*k/n))%(2*length);
    const dir=d<length?1:-1,step=Math.min(d,2*length-d);
    const from=k%2?1:-1;
    const offset=dir*.32*Math.min(1,step,(length-step));
    return step<reach?
      [x+from*(reach-step)+offset,side*(curb+offset*Math.min(1,reach-step)),-from*dir,0]:
      [x+offset,side*(curb+step-reach),0,side*dir];
  }
  const traffic=new Map();
  let mobileData=new Float32Array(256*1024);
  function actors(t,eyeX,eyeY,eyeZ,hour,detailScale){
    let offset=0;
    const singleLane=campaign?.built.some(p=>p.kind==='bridge'&&p.plan?.seasonPick===1);
    function drive(i,s,x,z,id){
      if(trips)record?.('tycoon-car',x,z,4.7,1.94,id);
      const close=(eyeX-x)**2+eyeY**2+(eyeZ-z)**2<(42*detailScale)**2;
      const key=trips?i+','+z+','+close:i+(close?16:0);
      if(!traffic.has(key)){
        data=[];
        vehicle(0,z,i,s,false,close);
        traffic.set(key,new Float32Array(data));
      }
      const body=traffic.get(key);
      if(offset+body.length>mobileData.length){
        const larger=new Float32Array(mobileData.length*2);
        larger.set(mobileData);mobileData=larger;
      }
      mobileData.set(body,offset);
      for(let j=0;j<body.length;j+=12)mobileData[offset+j]+=x;
      offset+=body.length;
    }
    if(trips){
      trips.cars.forEach(({side,start,outer,id},i)=>{
        const x=outer?side*((10*t+start)%440-220):trips.lanes[side].drive(start+side*t*10);
        drive(i,side,x,side*1.92+(outer?144:0),id);
      });
    }else for(let i=campaign?.flags.bridgeClosed?10:0;i<16;i++){
      const s=i%2?1:-1,x=s*((t*(i<10?6:10)+3*Math.sin(t*.66+i)+i*43+158)%440-220),z=s*1.92+(i<10?0:144);
      if(singleLane&&i<10&&s>0)continue;
      drive(i,s,x,z);
    }
    data=[];
    for(const face of clockFaces)face(hour);
    // Separate lanes let people pass one another on both sides of the street.
    const passing=trips?.passing??37;
    for(let i=0;i<passing;i++){
      const dir=i%2?1:-1,onCampus=i>=passing-11;
      const speed=1.04+.08*(i%4);
      const [x,z,tx,tz]=onCampus?student(t,i-passing+11,dir):
        [dir*((i*17+t*speed)%130-65),[5.03,5.74,-5.74,-5.03][i%4],1,0];
      const crossing=Math.abs(x+32)<4||(z<0&&Math.abs(x-48)<4);
      const y=onCampus?-.06:crossing?.03:.16;
      const phase=t*(onCampus?1.13:speed)*4.85+i;
      const near=(eyeX-x)**2+eyeY**2+(eyeZ-z)**2<(24*detailScale)**2;
      resident(x,y,z,i,dir*tx,dir*tz,'walk',phase,near,onCampus);
      if(trips)record?.('tycoon-walker',x,z,.4,.4);
    }
    if(trips)for(const [i,trip] of trips.walkers.entries()){
      const [x,z,tx,tz]=approach(trip,t);
      const near=(eyeX-x)**2+eyeY**2+(eyeZ-z)**2<(24*detailScale)**2;
      resident(x,.16,z,i+40,tx,tz,'walk',t*6+i,near);
      record?.('tycoon-walker',x,z,.4,.4,trip.id);
    }
    if(offset+data.length>mobileData.length){
      const larger=new Float32Array(offset+data.length);
      larger.set(mobileData);mobileData=larger;
    }
    mobileData.set(data,offset);
    return mobileData.subarray(0,offset+data.length);
  }

  // Local +X is forward. Use one articulated figure for walkers and neighbours.
  function resident(x,y,z,id,tx,tz,pose,phase=0,near=true,studentBag=false){
    const start=data.length,seat=pose==='sit',walking=pose==='walk';
    const scale=seat?1:.91+.024*(id*3%7);
    const skin=[0xc78c65,0x805039,0xedbb90,0xb8724f,0x643c2e][id%5];
    const hair=[0x463328,0x241e1e,0x804930,0xbf8f52,0x37302b,0xb8ada1][id%6];
    const coat=[0xa44138,0x306972,0xe3a337,0xeee0cc,0x416451,0x375488,0x84405b][id%7];
    const jeans=[0x334357,0x554337,0x262735,0x557286][id%4];
    const sway=Math.sin(phase),bob=walking?.038*(1-sway*sway):0;
    const hip=seat?.56:.87+bob,h=hip+.53;
    if(!near){
      box(0,hip-.06,0,.31,.65,.42,coat);
      box(.04,h+.08,0,.22,.23,.21,skin);
      box(.02,h+.28,0,.24,.1,.24,hair);
      for(const a of [-1,1])box(.14*a*sway,0,a*.1,.14,hip,.15,jeans);
    }else{
      // Rotate each limb cross-section with the bone, including horizontal thighs.
      function limb(p,q,r,s,col,width=1){
        const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);
        const ring=([u,v,w],radius)=>[[1,0],[.5,.9],[-.5,.9],[-1,0],[-.5,-.9],[.5,-.9]].map(
          ([a,b])=>[u+a*radius*dy/len,v-a*radius*dx/len,w+b*radius*width]);
        const lo=ring(p,r),hi=ring(q,s);
        for(let j=0;j<6;j++){
          const k=(j+1)%6;
          quad(lo[j],hi[j],hi[k],lo[k],col);
        }
      }
      limb([0,hip-.07,0],[.03,h,0],.15,.137,coat,1.48);
      limb([.03,h,0],[.04,h+.069,0],.139,.072,coat,1.52);
      box(.046,h+.05,0,.127,.11,.13,skin);
      limb([.066,h+.117,0],[.054,h+.295,0],.083,.124,skin);
      limb([.054,h+.27,0],[.029,h+.38,0],.137,.045,hair);
      box(.029,h+.37,0,.09,.015,.09,hair);
      box(.166,h+.187,0,.04,.048,.04,skin);
      if(id%3===0)box(-.046,h+.08,0,.107,.22,.198,hair);
      if(id%5===1){
        box(.04,h+.317,0,.246,.081,.24,coat);
        box(.17,h+.313,0,.17,.021,.2,coat);
      }
      if(studentBag){
        box(-.183,hip+.11,0,.205,.392,.32,jeans);
        box(-.29,hip+.146,0,.065,.18,.258,0xa27546);
      }
      for(const a of [-1,1]){
        const stride=a*sway,lift=walking?Math.max(0,a*Math.cos(phase)):0;
        const ankle=[seat?.36:stride*.315,.075+.109*lift,a*.103];
        const knee=[seat?.422:stride*.15+.06+.12*lift,seat?.51:.46+bob,a*.105];
        limb(ankle,knee,.055,.075,jeans);
        limb(knee,[0,hip+.025,a*.095],.077,.109,jeans);
        box(ankle[0]+.052,ankle[1]-.075,ankle[2],.239,.089,.122,0x312821);
        const elbow=[seat?.08:-stride*.136,h-.274,a*.23];
        const hand=[seat?.36:.089-stride*.242,seat?h-.25:h-.52+.09*Math.abs(stride),a*.224];
        limb(elbow,[.024,h,a*.181],.062,.083,coat);
        limb(hand,elbow,.043,.061,id%2?skin:coat);
        box(hand[0],hand[1]-.06,hand[2],.092,.115,.081,skin);
        box(.157,h+.244,a*.052,.016,.021,.018,hair);
        if(studentBag)box(.118,hip+.24,a*.131,.058,.28,.039,jeans);
      }
    }
    for(let j=start;j<data.length;j+=12){
      const u=data[j],v=data[j+2],nx=data[j+3],nz=data[j+5];
      data[j]=x+scale*(tx*u-tz*v);data[j+1]=y+scale*data[j+1];data[j+2]=z+scale*(tz*u+tx*v);
      data[j+3]=tx*nx-tz*nz;data[j+5]=tz*nx+tx*nz;
    }
  }
  function streetLife(){
    // The two-metre apron ends at |z|=6.36. Keep all furniture behind that line.
    let id=0;
    for(const c of map.grid){
      if(investments?.has(c))continue;
      if(c.b?.type!=='shop'||ENGINE.MILLBROOKE.map.grid[c.y*map.width+c.x].b?.type!=='shop')continue;
      const side=c.y<11?1:-1,x=world(c.x)-side*4.3,z=world(c.y)+side*8.66;
      const dining=[0,2,4,7].includes(id);
      const kind=dining?'dining':id%2?'streetBench':'communityGroup';
      record?.(kind,x,z,2.16,1);
      footprints.push({x,z,halfWidth:1.08,halfDepth:.5});
      if(dining){
        const wood=0xb37648;
        box(x,.14,z,.4,.046,.4,metal);
        box(x,.18,z,.093,.666,.093,metal);
        box(x,.84,z,.781,.067,.71,wood);
        for(const a of [-1,1]){
          const seat=x+.75*a;
          box(seat,.54,z,.46,.07,.47,wood);
          for(const b of [-1,1]){
            box(seat+.185*a,.14,z+b*.19,.045,.91,.045,metal);
            box(seat-.185*a,.14,z+b*.19,.045,.404,.045,metal);
          }
          for(const h of [.817,.962])box(seat+.185*a,h,z,.066,.103,.446,wood);
          box(x+.22*a,.907,z+a*.103,.11,.123,.11,paint);
          box(x+.22*a,1.031,z+a*.103,.093,.005,.093,0x502e24);
          resident(seat,.14,z,46+id*2+a,-a,0,'sit');
          record?.('patron',seat,z,.48,.54);
        }
      }else if(kind==='streetBench'){
        for(const a of [-1,1])box(x+a*.77,.14,z,.085,.46,.472,metal);
        for(let k=-1;k<=1;k++){
          box(x,.547,z+k*.16,2,.068,.146,0x925732);
          box(x,.832+k*.142,z-side*.223,2,.121,.067,0xa77049);
        }
        for(const a of [-1,1])box(x+a*.77,.573,z-side*.223,.078,.471,.059,metal);
        if(id!==3)resident(x-.4,.14,z,52+id,0,side,'sit');
      }else{
        for(const a of [-1,1])resident(x+a*.59,.14,z,61+a,-a,0,'stand');
      }
      flush(x,z,'lot');
      id++;
    }
    for(const [u,v,facing] of [[31,20,1],[34,75,-1]]){
      const x=world(15)-8+u,z=world(2)-8+v;
      for(const a of [-1,1]){
        resident(x+a*.465,-.01,z,u+a,0,facing,'sit');
        box(x+a*.465,.735,z+facing*.31,.332,.048,.21,paint);
      }
      record?.('studentGroup',x,z,1.72,1.08);
      flush(x,z,'lot');
    }
  }
