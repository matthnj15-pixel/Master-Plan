// CityGen runs only when authoring a neighborhood. Pages can rebuild the
// checked-in plan without a package install, and the game can open offline.
import { generateCity } from 'citygen/core';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const round=n=>Math.round(n*1e5)/1e5;
export function generateLane({seed,character,assets,entrance,bounds}){
  const [west,north,east,south]=bounds;
  if(!assets.length||assets.some(a=>!['colonial','stoneCottage','tudor'].includes(a.id)||
    a.size[0]<16||a.size[1]<14))throw Error('Unknown or undersized residential asset');
  const kit={buildings:assets.map(a=>({...a,kind:'house'}))};
  const city=generateCity({seed,character,density:.85,culdesacs:.95,lots:1,kit});
  const candidates=[];
  // Fit a whole side street. Rotate its centreline, lots and facing vectors
  // together so the junction lands exactly on the western College Ave curb.
  for(const bulb of city.plan.bulbs){
    const [u,v]=city.plan.nodes[bulb.node];
    const street=city.layout.roads.find(r=>Math.hypot(r.samples.at(-1).x-u,r.samples.at(-1).z-v)<.01);
    if(!street)continue;
    const {samples,half,walk}=street;
    const {x,z,dx,dz}=samples[0];
    const place=p=>[entrance[0]-dx*(p.x-x)-dz*(p.z-z),entrance[1]+dz*(p.x-x)-dx*(p.z-z)];
    const path=samples.map(p=>place(p).map(round)),[endX,endZ]=path.at(-1);
    const inside=(a,b,m)=>a>=west+m&&a<=east-m&&b>=north+m&&b<=south-m;
    if(!inside(endX,endZ,bulb.radius+walk)||path.some(([a,b],i)=>b<north+6||b>south-6||a<west+6||i&&a>=path[i-1][0]))continue;
    const lots=[];
    for(const house of city.buildings){
      const [a,b]=place(house);
      const yaw=house.yaw+Math.atan2(-dz,-dx),sn=Math.sin(yaw),cs=Math.cos(yaw);
      if(!inside(a,b,9)||Math.hypot(a-endX,b-endZ)<bulb.radius+9)continue;
      if(![-1,1].every(k=>[-1,1].every(j=>inside(a+cs*k*house.width/2+sn*j*house.depth/2,
          b-sn*k*house.width/2+cs*j*house.depth/2,0))))continue;
      // Intersect a ray from the door with the actual local sidewalk.
      // Reject neighbours belonging to another street and protect setbacks.
      function reach(offset){
        const lateral=([px,pz])=>(px-a)*cs-(pz-b)*sn-offset;
        for(let i=1;i<path.length;i++){
          const p=path[i-1],q=path[i],l=lateral(p),r=lateral(q);
          if(l*r>0||l===r)continue;
          const t=l/(l-r),dot=(q[0]-p[0])*cs-(q[1]-p[1])*sn;
          const alignment=Math.abs(dot)/Math.hypot(q[0]-p[0],q[1]-p[1]);
          if(alignment<.95)continue;
          const depth=(p[0]+(q[0]-p[0])*t-a)*sn+(p[1]+(q[1]-p[1])*t-b)*cs;
          return round(depth-(half+walk)/alignment);
        }
      }
      const front=reach(0),drive=reach(5.87);
      if(![front,drive].every(n=>n>=8.2&&n<=16))continue;
      lots.push({asset:house.id,x:round(a),z:round(b),yaw:round(yaw),front,drive});
    }
    if(lots.length>=3)candidates.push({seed,half,walk,radius:bulb.radius,path,lots});
  }
  if(!candidates.length)throw Error('No connected street fits the available land');
  return candidates.sort((a,b)=>b.lots.length-a.lots.length)[0];
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const pack=JSON.parse(readFileSync(new URL('../neighborhoods/north-end.json',import.meta.url)));
  writeFileSync(new URL('../neighborhoods/north-end.plan.json',import.meta.url),JSON.stringify(generateLane(pack))+'\n');
}
