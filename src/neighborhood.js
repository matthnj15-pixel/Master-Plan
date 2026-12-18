  // MP-106. CityGen street coordinates and front doors share one local frame.
  // The north parcel is a read-only preview, outside the occupied town grid.
  const northEnd=/*PLAN*/;
  function northStreet(){
    const {path,half,walk,radius,lots}=northEnd;
    const [cx,cz]=path.at(-1),[ax,az]=path.at(-2);
    const angle=Math.atan2(cz-az,cx-ax),outer=half+walk;
    const throat=Math.sqrt(radius**2-half**2),rim=Math.sqrt((radius+walk)**2-outer**2);
    const surface=(a,b,c,col,layer)=>{
      // All paving faces point up, including the return on the opposite side.
      if((b[2]-a[2])*(c[0]-a[0])<(b[0]-a[0])*(c[2]-a[2]))tri(a,c,b,col,layer);
      else tri(a,b,c,col,layer);
    };
    function paving(a,b,c,d,col,layer){
      surface(a,b,c,col,layer);surface(c,d,a,col,layer);
    }
    function pavement(a,b,c,d){
      paving(a,b,c,d,stone,3);
      for(const [u,v] of [[a,b],[c,d]])quad(u,v,[v[0],-.12,v[2]],[u[0],-.12,u[2]],0xbeb6a8);
    }
    const level=([x,,z])=>[x,0,z];
    function join(p,q){
      paving(level(p[1]),level(q[1]),level(q[2]),level(p[2]),road,5);
      for(const [i,j] of [[1,0],[2,3]])pavement(p[i],q[i],q[j],p[j]);
    }
    let prev;
    for(let i=0;i<path.length;i++){
      const [x,z]=path[i];
      if(Math.hypot(x-cx,z-cz)<=rim+.1)break;
      const [ox,oz]=path[Math.max(i-1,0)],[nx,nz]=path[i+1];
      const a=i?Math.atan2(nz-oz,nx-ox):Math.PI;
      // Match College Avenue's existing crossing and curb at the tile edge.
      const width=i?half:4,edge=i?outer:6.36;
      const next=[-edge,-width,width,edge].map(t=>[x-t*Math.sin(a),.14,z+t*Math.cos(a)]);
      if(prev)join(prev,next);
      prev=next;
    }
    const polar=(r,a)=>[cx+r*Math.cos(angle+a),.14,cz+r*Math.sin(angle+a)];
    const alpha=Math.acos(-throat/radius),beta=Math.acos(-rim/(radius+walk));
    join(prev,[polar(radius+walk,-beta),polar(radius,-alpha),polar(radius,alpha),polar(radius+walk,beta)]);
    const center=[cx,0,cz];
    surface(center,level(polar(radius,-alpha)),level(polar(radius,alpha)),road,5);
    for(let i=0;i<48;i++){
      const t=i/24-1,u=(i+1)/24-1;
      const a=polar(radius,alpha*t),b=polar(radius,alpha*u);
      surface(center,level(a),level(b),road,5);
      pavement(a,b,polar(radius+walk,beta*u),polar(radius+walk,beta*t));
    }
    record?.('turnaround',cx,cz,radius*2,radius*2);
    flush(0,0);
    for(const [i,lot] of lots.entries()){
      const variants=Array.from({length:8},(_,j)=>j).filter(id=>homeStyle(id)===lot.asset);
      if(!variants.length)throw Error('Missing North End model');
      const id=variants[i%variants.length]+8*i;
      residence(null,lot.x,lot.z,true,id,lot);
    }
  }
