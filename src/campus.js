  // One campus inside the authored 5 by 6 district. Coordinates are metres
  // east and south of the northwest corner. Parcel seams stay invisible.
  const promenade=[];
  function collegeGrounds(){
    const X=world(15)-8,Z=world(2)-8;
    const build=(kind,u,v,w,d,front)=>{
      const x=X+u,z=Z+v;
      solid('college',x,z,w,d);
      collegeHall(kind,x,z,w,d,front);
      const [a,b]=directions[(4-front)%4];
      const door=[u+a*w/2,v+b*d/2];
      record?.('door',X+door[0],Z+door[1],.1,.1);
      return door;
    };
    const old=build('old',40,10,30,12,0);
    const chapel=build('chapel',70,24,10,19,1);
    const library=build('library',69,61,14,22,1);
    const residence=build('residence',10,43,11,23,3);
    const arts=build('arts',20,86,20,11,2);
    const science=build('science',57,86,23,12,2);
    const lodge=build('lodge',11,14,14,11,0);
    // The long paths follow the green. The shorter ones lead to doors.
    // Interpolate quadratic bends, then extrude the path across its normal.
    const brick=0xb97859,limestone=0xe3d3b4;
    function walk(from,control,to,width=2.5,loop=false){
      const n=control?14:1;
      const mid=control||[(from[0]+to[0])/2,(from[1]+to[1])/2];
      let prev;
      for(let i=0;i<=n;i++){
        const t=i/n,s=1-t;
        const point=from.map((a,k)=>a*s*s+2*mid[k]*s*t+to[k]*t*t);
        const [dx,dz]=mid.map((m,k)=>s*(m-from[k])+t*(to[k]-m));
        const length=Math.hypot(dx,dz);
        const x=X+point[0],z=Z+point[1];
        const h=(loop?-.066:-.078)+Math.max(0,(2-point[0])/3.64)*.218;
        // At the street, the entire apron meets the straight sidewalk edge.
        const edge=i===0&&from[0]<0?k=>[x,h,z+k]:k=>[x-k*dz/length,h,z+k*dx/length];
        const half=width/2;
        const row=[edge(-half),edge(.18-half),edge(half-.18),edge(half)];
        if(prev){
          for(let j=0;j<3;j++){
            const a=prev.row[j],b=prev.row[j+1],c=row[j+1],d=row[j];
            const paving=j===1&&width>=3;
            const color=paving?brick: j===1?limestone:0x98654f;
            tri(a,b,c,color,paving?1:3);tri(c,d,a,color,paving?1:3);
          }
          record?.('campusSegment',prev.x,prev.z,x,z);
          if(loop)promenade.push([prev.x,prev.z,x,z,Math.hypot(x-prev.x,z-prev.z)]);
        }
        prev={x,z,row};
      }
    }
    const nw=[21,29],north=[40,23],ne=[57,28],east=[57,58];
    const south=[38,62],sw=[21,56],west=[20,43];
    walk(nw,[28,23],north,3.1,true);
    walk(north,[50,23],ne,3.1,true);
    walk(ne,[60,41],east,3.1,true);
    walk(east,[49,62],south,3.1,true);
    walk(south,[27,62],sw,3.1,true);
    walk(sw,[20,51],west,3.1,true);
    walk(west,[19,34],nw,3.1,true);
    walk(old,null,north,4.8);
    walk(chapel,[61,24],ne);
    walk(library,[59,61],east,3);
    walk(residence,null,west);
    walk(lodge,[11,26],nw);
    walk([-1.64,25],[9,23],nw);
    walk([-1.64,62],[12,63],sw,3.5);
    walk([-1.64,76],[9,69],[20,72]);
    walk(sw,[20,65],[20,72]);
    walk([20,72],null,arts,3.2);
    walk([20,72],[28,69],[33,68]);
    walk([43,68],[51,70],[57,74]);
    walk(east,[55,68],[57,74]);
    walk([57,74],null,science,3.6);
    // A round brick court joins the south approaches. Keep the centre of
    // the long lawn unbroken for informal games and outdoor ceremonies.
    const fx=X+38,fz=Z+68;
    function ring(inner,outer,y,top,col,mat=0){
      const p=(i,r,h)=>[fx+r*Math.cos(i*Math.PI/24),h,fz+r*Math.sin(i*Math.PI/24)];
      for(let i=0;i<48;i++){
        const a=p(i,inner,top),b=p(i+1,inner,top),c=p(i+1,outer,top),d=p(i,outer,top);
        if(inner)tri(a,b,c,col,mat);
        tri(c,d,a,col,mat);
        if(y!==top){
          quad(d,c,p(i+1,outer,y),p(i,outer,y),col);
          if(inner)quad(b,a,p(i,inner,y),p(i+1,inner,y),col);
        }
      }
    }
    ring(0,6.6,-.12,-.042,brick,1);
    ring(6.6,7.05,-.12,-.042,limestone,3);
    ring(2.23,2.63,-.04,.46,0x978c7a);
    ring(2.16,2.72,.46,.62,stone);
    ring(0,2.23,.38,.38,0x45969c,6);
    ring(0,.49,.38,1.26,0x59796d);
    ring(0,1.03,1.26,1.43,0x426d64);
    ring(0,.22,1.43,2.09,0x517667);
    ring(0,.57,2.09,2.21,0x416558);
    solid('fountain',fx,fz,5.44,5.44);
    for(let i=0;i<12;i++){
      const theta=i*Math.PI/6;
      const stream=(t,a)=>[fx+Math.cos(a)*(.93+t*.85),1.42+.94*t-1.98*t*t,fz+Math.sin(a)*(.93+t*.85)];
      for(let k=0;k<8;k++){
        const a=k/8,b=(k+1)/8;
        quad(stream(a,theta),stream(b,theta),stream(b,theta+.034),stream(a,theta+.034),0xc9e3e0);
      }
    }
    function bench(u,v,s){
      const x=X+u,z=Z+v;
      for(let j=0;j<4;j++)box(x,.38,z+(j-1.5)*.14,2.18,.08,.122,0x956441);
      for(let j=0;j<3;j++)box(x,.57+j*.15,z+.29*s,2.18,.12,.08,0xa36d47);
      for(const a of [-.85,.85]){
        box(x+a,-.12,z,.08,.54,.49,metal);
        box(x+a,.38,z+.28*s,.08,.6,.08,metal);
      }
      solid('bench',x,z,2.18,.68);
    }
    for(const [u,v,s] of [[31,20,-1],[48,20,-1],[28,57,-1],[47,58,-1],[34,75,1],[42,75,1],[8,59,-1]])bench(u,v,s);
    for(const [u,v] of [[4,59],[18,62],[23,32],[23,50],[30,27],[47,26],[54,33],[55,48],[52,63],[31,65],[45,65],[27,72]]){
      const x=X+u,z=Z+v;
      box(x,-.12,z,.32,.29,.32,0x55534a);
      lamp(x,z);solid('lamp',x,z,.36,.36);
    }
    // Leave clear sight lines across the lawn. Group shade trees on the
    // margins, with smaller flowering trees on the way to the chapel.
    const trees=[[4,4,3],[22,7,3.2],[21,19,2.6],[5,21,2.1],[8,28,2.5],[16,24,1.8],
      [24,37,3.3],[24,48,3.7],[17,53,2.2],[31,29,2.4],[49,29,2.7],[53,41,3.6],
      [57,10,3.6],[62,15,2.2],[76,8,2.6],[63,35,2],[68,39,2.6],[76,43,3.4],
      [62,46,1.9],[51,54,2.7],[26,53,2],[5,67,2.3],[5,86,3.2],[14,76,2.1],
      [26,76,1.9],[36,84,3.3],[42,89,2.4],[73,82,3.2],[76,75,2.3],[52,76,1.8]];
    for(const [u,v,r] of trees){
      const x=X+u,z=Z+v;
      tree(x,z,r);
      for(let j=0;j<6;j++)spray(x+Math.cos(j)*.78,-.12,z+Math.sin(j)*.78,.38,j,16);
    }
    for(const [u,v] of [[30,18],[49,18],[26,64],[49,66],[64,47],[16,79],[60,76],[72,76],[11,57],[68,43]]){
      // Low oval mulch mounds anchor the perennials on the lawn.
      const edge=a=>[X+u+2.16*Math.cos(a),-.107,Z+v+.95*Math.sin(a)];
      for(let i=0;i<16;i++)tri([X+u,-.056,Z+v],edge((i+1)*Math.PI/8),edge(i*Math.PI/8),0xffffff,28);
      for(let j=0;j<12;j++)spray(X+u+Math.sin(j*2.4)*1.9,-.09,Z+v+Math.cos(j*2.4)*.68,.48+.14*(j%3),j*.54,17);
    }
    // Sandstone entry piers and enamel college sign beside the town walk.
    for(const a of [-1,1]){
      box(X+3,-.12,Z+56+a*2.2,.68,2.18,.68,0x984937,1);
      box(X+3,2.06,Z+56+a*2.2,.84,.17,.84,stone);
    }
    box(X+3,.41,Z+56,.37,1.48,4,0x274b43);
    panel([X+2.8,.44,Z+54],[X+2.8,.44,Z+58],1.39,25);
    solid('sign',X+3,Z+56,.83,5.2);
  }
