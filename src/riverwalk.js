// Millbrooke • Riverwalk. Read-only projection of the current campaign.
(()=>{
if(!MP_BUILD.flags.riverwalk)return;
const launch=document.createElement('button');
launch.className='btn';
launch.id='visitRiver';
launch.style.margin='0 12px 12px';
launch.textContent='Explore Millbrooke · 3D';
document.querySelector('.mapcard').append(launch);

// Generated once per visit. Layers share a mip chain and need no external images.
const shops=['SUNRISE BREAD','OLD MILL BOOKS','RIVER ROAST','JUNIPER','THE LANTERN','FIELD & FLOWER','CEDAR GOODS','CORNER DELI'];
function surfaces(gl,footprints,size=512){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  let seed=19;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const type=gl.TEXTURE_2D_ARRAY;
  gl.activeTexture(gl.TEXTURE1);
  const array=gl.createTexture();
  gl.bindTexture(type,array);
  gl.texStorage3D(type,Math.log2(size)+1,gl.RGBA8,size,size,31);
  function recover(){
    gl.deleteTexture(array);
    if(size>256)return surfaces(gl,footprints,256);
    throw Error('Material array unavailable');
  }
  if(gl.getError()!==gl.NO_ERROR)return recover();
  // Rasterize the original 256-unit artwork at double density. Noise writes
  // directly to the backing pixels, independent of the drawing transform.
  ctx.scale(size/256,size/256);
  function rect(x,y,w,h,color){
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
  }
  function layer(i){
    gl.texSubImage3D(type,0,0,0,i,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
  }
  // Mortar, clapboard, concrete joints, grass, asphalt, river and shop displays.
  for(let i=1;i<=7;i++){
    rect(0,0,256,256,'#e7e7e7');
    if(i===1){
      rect(0,0,256,256,'#faf8ee');
      for(let y=0;y<16;y++)for(let x=-1;x<6;x++){
        const k=169+rand()*68;
        const left=(x+y%2*.5)*51.2,base=y*16;
        rect(left,base,49.8,14.8,'rgb('+k+','+k+','+k+')');
        rect(left,base,49.8,1.2,'#44302147');
        rect(left,base+13.2,49.8,1.6,'#fff0cf55');
        rect(left,base,1.6,14.8,'#412d203b');
      }
    }
    if(i===2)for(let y=0;y<256;y+=16){
      rect(0,y,256,2,'#aaa69e');rect(0,y+2,256,2,'white');
    }
    if(i===3){
      rect(0,0,256,256,'#eceae6');
      for(const [inset,shade] of [[0,'#a59f95'],[2,'#fcfaf6']]){
        rect(inset,inset,256,1.5,shade);rect(inset,inset,1.5,256,shade);
      }
    }
    for(let j=0;j<13000;j++){
      const long=i===6?rand()*26:i===4?3:1.6;
      rect(rand()*256,rand()*256,long,i===4?4:1.5,i===3?(rand()>.5?'#fff3':'#483f3414'):rand()>.5?'#fff5':'#2427222d');
    }
    if(i===5){
      // Hairline tar repairs and scattered aggregate on the asphalt.
      for(let j=0;j<3;j++){
        let x=rand()*256,y=rand()*256;
        ctx.beginPath();ctx.moveTo(x,y);
        for(let k=0;k<17;k++){x+=rand()*7-2;y+=rand()*8-2;ctx.lineTo(x,y);}
        ctx.strokeStyle='#131c244d';ctx.lineWidth=1.4;ctx.stroke();
      }
    }
    if(i===7){
      rect(0,0,256,256,'#38535e');
      for(const x of [55,188]){
        rect(x,0,3,49,'#202f33');rect(x-17,48,36,9,'#f6c76d');
        rect(x-9,57,20,6,'#fffbd3');
      }
      for(const y of [122,184,241]){
        rect(0,y,256,6,'#be8953');
        for(let x=8;x<244;x+=22){
          const h=14+rand()*32;
          rect(x,y-h,17,h,rand()>.5?'#cfa976':'#739594');
        }
      }
      rect(0,0,256,92,'#bde4f323');rect(0,0,256,256,'#33445439');
    }
    layer(i);
  }
  shops.forEach((name,i)=>{
    rect(0,0,256,256,['#17463d','#6f3027','#25394c','#674329'][i%4]);
    ctx.save();ctx.scale(1,.25);
    ctx.strokeStyle='#eac882';ctx.lineWidth=3;ctx.strokeRect(5,14,246,228);
    ctx.save();ctx.scale(1,5);ctx.font='bold 28px Georgia,serif';ctx.fillStyle='#fff2cb';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,128,26,222);ctx.restore();ctx.restore();
    if(!gl.canvas.parentElement?.dataset.tycoon){layer(8+i);return;}
    // Keep the existing top quarter for Main Street's original storefronts.
    // Two more fascia designs share each sign layer below the gutters.
    ctx.save();
    const labels=[['C I N E M A','ART HOUSE'],['LIVE MUSIC','MILL STUDIOS'],
      ['MILL MARKET','MILL LOFTS'],['BAKERY','BOOKS'],['OUTFITTERS','FOR LEASE'],
      ['MARKET','DINING'],['ART WALK','COMING SOON'],['SNACKS','TICKETS']];
    labels[i].forEach((label,j)=>{
      const y=84+j*76;
      rect(0,y,256,68,'#10353a');
      ctx.strokeStyle='#e6ad52';ctx.strokeRect(4,y+5,248,58);
      ctx.fillStyle='#fff6ce';ctx.font='bold 36px sans-serif';
      ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(label,128,y+36,227);
    });
    ctx.restore();
    layer(8+i);
  });
  // Project branching sprays onto crossed planes. The same alpha mask casts shadows.
  for(const flowers of [false,true]){
    ctx.clearRect(0,0,size,size);
    function sprig(x,y,angle,length,level){
      const u=x+Math.cos(angle)*length,v=y+Math.sin(angle)*length;
      ctx.strokeStyle=flowers?'#435432':'#584635';ctx.lineWidth=.45+level*.64;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
      if(level){
        for(const sign of [-1,1])sprig(u,v,angle+sign*(.22+rand()*.66),length*(.59+rand()*.23),level-1);
      }else{
        for(let k=0;k<18;k++){
          const a=rand()*6.28,r=rand()*18;
          const px=u+r*Math.cos(a),py=v+r*Math.sin(a);
          ctx.fillStyle=['#415f31','#668539','#849f4d','#344d2c','#abc362'][Math.floor(rand()*5)];
          ctx.beginPath();ctx.ellipse(px,py,4+rand()*4,2+rand()*2,a,0,6.29);ctx.fill();
          if(flowers&&k%4===0){
            ctx.fillStyle=['#ee6f73','#bb2456','#ffb884'][k%3];
            ctx.beginPath();ctx.arc(px,py,3+rand()*3,0,6.29);ctx.fill();
          }
        }
      }
    }
    for(let i=-2;i<=2;i++)sprig(128,215,-Math.PI/2+i*.43,42,4);
    layer(flowers?17:16);
  }
  // Staggered courses tile seamlessly over both pitches.
  rect(0,0,256,256,'#858585');
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
    const g=172+Math.floor(rand()*67);
    rect(32*i+16*(j%2),j*16,31,14,'rgb('+g+','+g+','+g+')');
  }
  layer(20);
  rect(0,0,256,256,'#958563');
  for(let row=0;row<16;row++){
    rect(row*16,0,13,256,'#e4e4cc');
    for(let i=0;i<200;i++)rect(row*16+rand()*11,rand()*256,2,4,rand()>.5?'#fff6':'#59492144');
  }
  layer(21);
  // Tiers of needle sprays taper towards the leader of a white pine.
  ctx.clearRect(0,0,size,size);
  rect(125,16,6,240,'#514133');
  for(let j=0;j<40;j++){
    const y=10+j*5.06,w=(14+Math.sin(j*.11)*18+j*1.67)*(.72+rand()*.67);
    for(const side of [-1,1]){
      const length=w*side;
      ctx.strokeStyle='#514638';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(128,y);ctx.lineTo(128+length,y+14);ctx.stroke();
      for(let k=0;k<24;k++){
        const a=k/24,px=128+length*a,py=y+15*a+Math.sin(a*3)*6;
        ctx.strokeStyle=['#233f32','#355539','#557445','#45634a'][Math.floor(rand()*4)];
        ctx.lineWidth=2+rand()*3;
        ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+side*(2+rand()*9),py-9+rand()*19);ctx.stroke();
      }
    }
  }
  layer(22);
  // Bake a low-frequency contact shadow under walls and tree roots. The
  // shadow remains visible in outskirts beyond the directional shadow map.
  function contacts(plots){
    rect(0,0,256,256,'#fff');
    for(const {x,z,halfWidth:w,halfDepth:d} of plots){
      for(const pad of [3,1.75,.6]){
        rect(128+(x-w-pad)/2,128+(z-d-pad)/2,w+pad,d+pad,'#15191924');
      }
    }
    layer(23);
  }
  contacts(footprints);
  rect(0,0,256,256,'#546757');
  for(let i=0;i<1050;i++){
    const x=rand()*256,y=rand()*256,r=3+rand()*7;
    for(const dx of [0,x<128?256:-256])for(const dy of [0,y<128?256:-256]){
      const k=136+Math.floor(98*Math.abs(Math.sin(i)));
      ctx.fillStyle='rgb('+k+','+(k+11)+','+k+')';
      ctx.beginPath();ctx.arc(x+dx,y+dy,r,0,6.29);ctx.fill();
      ctx.fillStyle='#eeffce38';
      ctx.beginPath();ctx.arc(x+dx-r*.28,y+dy-r*.3,r*.62,0,6.29);ctx.fill();
    }
  }
  layer(24);
  rect(0,0,256,256,'#23473e');
  ctx.strokeStyle='#dfc580';ctx.lineWidth=1.5;ctx.strokeRect(4,3,248,58);
  ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#fff2cf';
  ctx.font='bold 26px Georgia, serif';ctx.fillText('PENNS VALLEY',128,22,225);
  ctx.font='16px Georgia, serif';ctx.fillText('C O L L E G E',128,46);
  layer(25);
  // Split fieldstone with staggered joints. Repeat boundary stones using
  // the same profile and tint on both sides of the texture.
  rect(0,0,256,256,'#88837a');
  let top=0;
  for(const height of [24,36,29,23,31,26,34,24,29]){
    const count=4+Math.floor(rand()*3),width=256/count,shift=rand()*width;
    let x=shift;
    for(let i=0;i<count;i++){
      const next=shift+(i+1)*width+(i===count-1?0:(rand()-.5)*width*.45);
      const k=155+rand()*82,cut=2+rand()*5;
      const outline=[[1,cut],[cut,1],[next-x-4,1],[next-x-1,5],[next-x-1,height-4],[next-x-cut,height-1],[4,height-1],[1,height-cut]];
      for(const offset of [0,-256]){
        ctx.beginPath();
        for(const [u,v] of outline)ctx.lineTo(x+u+offset,top+v);
        ctx.closePath();ctx.fillStyle='rgb('+k+','+(k-3)+','+(k-9)+')';ctx.fill();
        ctx.strokeStyle='#aaa59b';ctx.lineWidth=1;ctx.stroke();
        ctx.beginPath();ctx.moveTo(x+offset+1,top+cut);
        ctx.lineTo(x+offset+cut,top+1);ctx.lineTo(next+offset-4,top+1);
        ctx.lineWidth=2;ctx.strokeStyle='#49362a77';ctx.stroke();
        ctx.beginPath();ctx.moveTo(x+offset+4,top+height-2);
        ctx.lineTo(next+offset-cut,top+height-2);
        ctx.lineWidth=2;ctx.strokeStyle='#fff4cc88';ctx.stroke();
      }
      x=next;
    }
    top+=height;
  }
  for(let i=0;i<6000;i++)rect(rand()*256,rand()*256,2,1,rand()<.5?'#ffffff22':'#392e2522');
  layer(26);
  // Periodic value noise. The same offline tile drives different scales of
  // weathering, from the grain in a slab to cloud banks over the valley.
  const noise=ctx.createImageData(size,size);
  const field=new Float32Array(size*size);
  const ease=t=>t*t*(3-2*t);
  for(let n=4;n<=128;n*=2){
    const lattice=Float32Array.from({length:n*n},()=>rand()-.5);
    const cell=(x,y)=>lattice[(y%n)*n+x%n];
    const strength=.67*Math.pow(4/n,.68);
    for(let i=0;i<field.length;i++){
      const u=(i%size)*n/size,v=Math.floor(i/size)*n/size;
      const x=Math.floor(u),y=Math.floor(v),a=ease(u-x),b=ease(v-y);
      field[i]+=strength*((1-b)*((1-a)*cell(x,y)+a*cell(x+1,y))+
        b*((1-a)*cell(x,y+1)+a*cell(x+1,y+1)));
    }
  }
  for(let i=0;i<field.length;i++){
    const k=i*4;
    noise.data[k]=255*(.5+field[i]);
    noise.data[k+1]=255*rand();
    noise.data[k+2]=255*(.5+field[(i%size)*size+Math.floor(i/size)]);
    noise.data[k+3]=255;
  }
  ctx.putImageData(noise,0,0);
  layer(27);
  // Thin blades with alternating highlights instead of square grass pixels.
  rect(0,0,256,256,'#babcad');
  for(let i=0;i<18000;i++){
    const x=rand()*256,y=rand()*256;
    const dx=rand()*3-1,dy=2+rand()*5;
    ctx.strokeStyle=rand()<.47?'#49543573':'#fcffda9e';
    ctx.lineWidth=.6+rand()*1.25;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y-dy);ctx.stroke();
  }
  layer(4);
  // Bark chips and dry leaves for planted beds.
  rect(0,0,256,256,'#896c53');
  for(let i=0;i<5500;i++){
    ctx.fillStyle=['#49392e','#bc9066','#684237','#543b29'][i%4];
    ctx.beginPath();
    ctx.ellipse(rand()*256,rand()*256,1+rand()*4,1,rand()*Math.PI,0,6.29);
    ctx.fill();
  }
  layer(28);
  // Vertical fissures and lighter ridges in the bark.
  rect(0,0,256,256,'#d0c6b9');
  for(let i=0;i<1450;i++){
    const x=rand()*256,y=rand()*256;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*5-2.5,y+5+rand()*39);
    ctx.strokeStyle=i%3?'#48393266':'#ffffe373';ctx.lineWidth=1+rand()*3;ctx.stroke();
  }
  layer(29);
  // Lobes share a soft interior, with individually cut leaf silhouettes.
  ctx.clearRect(0,0,size,size);
  for(let i=0;i<96;i++){
    const a=rand()*6.283,d=Math.sqrt(rand())*91;
    const x=128+d*Math.cos(a),y=127+d*Math.sin(a);
    for(let k=0;k<64;k++){
      const t=rand()*6.283,r=Math.sqrt(rand())*24;
      const u=x+r*Math.cos(t),v=y+r*Math.sin(t);
      const level=Math.min(5,Math.floor(2.6*rand()+1.9*(1-v/256)+1.4*k/64));
      ctx.fillStyle=['#213d25','#325528','#4b7039','#72913e','#91ac50','#bad46d'][level];
      ctx.beginPath();ctx.ellipse(u,v,3+rand()*4,1.8+rand()*1.85,t,0,6.29);ctx.fill();
    }
  }
  layer(30);
  gl.generateMipmap(type);
  gl.texParameteri(type,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const filter=gl.getExtension('EXT_texture_filter_anisotropic');
  if(filter)gl.texParameterf(type,filter.TEXTURE_MAX_ANISOTROPY_EXT,
    Math.min(4,gl.getParameter(filter.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  gl.activeTexture(gl.TEXTURE0);
  if(gl.getError()!==gl.NO_ERROR)return recover();
  return {size,updateContacts(plots){
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(type,array);
    contacts(plots);
    gl.generateMipmap(type);
    gl.activeTexture(gl.TEXTURE0);
  }};
}

function projectPlots(p,s){
  const plots=p.layout?.cells?.filter(c=>c.usedArea>0).map(c=>c.plot)??ENGINE.plotsOf(p,s);
  if(s.proposals.includes(p))return plots;
  return plots.filter(([x,y])=>{
    const b=s.grid[y*s.scenario.map.width+x].b;
    if(b?.projectId&&b.projectId!==p.id)return false;
    return p.kind==='bridge'||(s.pending.includes(p)?b?.type==='construction':b?.type===p.kind);
  });
}
function liveProjects(s){
  if(!s)return [];
  return [...s.built,...s.pending].filter(p=>!p.closed&&projectPlots(p,s).length);
}
// MP-118. The HUD and animated scene count the same representative trips.
// Hold the city and campus baseline apart from visits to individual doors.
function tycoonTraffic({population=5200,projects=[]}){
  const growth=Math.max(0,Math.min(4,Math.floor((population-5200)/350)));
  const counts={walkers:21+growth*2,cars:8+growth*2,sites:{}};
  for(const p of projects){
    const demand=p.remaining?0:p.customers||0;
    const active=p.block&&!p.remaining&&p.study;
    const walkers=active?Math.min(6,Math.ceil((active.residents+demand/30)/14)):Math.min(6,Math.ceil(demand/400));
    const cars=active?Math.min(3,Math.ceil(active.trips/60)):Math.min(3,Math.ceil(demand/750));
    counts.sites[p.id]={walkers,cars,visitors:Math.min(8,Math.ceil(demand/250))};
    counts.walkers+=walkers;
    counts.cars+=cars;
  }
  return counts;
}
function district(record,campaign){
  // Bake the streets into one static buffer. Coordinates are in metres, Y up.
  let data=[],seed=312;
  const clockFaces=[];
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const pick=a=>a[Math.floor(random()*a.length)];
  function tri(a,b,c,color,material=0,uv=null){
    const u=b.map((n,i)=>n-a[i]),v=c.map((n,i)=>n-a[i]);
    const n=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
    const length=Math.hypot(...n)||1;
    const rgb=[color>>16,(color>>8)&255,color&255].map(k=>k/255);
    const normal=n.map(t=>t/length);
    if(!material){
      for(const p of [a,b,c])data.push(...p,...normal,...rgb,0,0,0);
      return;
    }
    for(const [i,p] of [a,b,c].entries()){
      const [x,y,z]=p;
      const side=Math.abs(normal[1])<.5;
      const tile=material===18?14:material===6?9:material===3?1.6:material===1?1.32:3;
      const coords=uv?uv[i]:material===20?[z/2.4,y/2.6]:side?[(x+z)/tile,material===18?-y/22:material===1?y/1.32:y/2.25]:[x/tile,z/tile];
      data.push(...p,...normal,...rgb,...coords,material);
    }
  }
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(c,d,a,col);}
  function panel(a,b,height,layer){
    const c=[b[0],b[1]+height,b[2]],d=[a[0],a[1]+height,a[2]];
    const v=layer>=8?.25:1;
    tri(a,b,c,0xffffff,layer,[[0,v],[1,v],[1,0]]);
    tri(c,d,a,0xffffff,layer,[[1,0],[0,0],[0,v]]);
  }
  function box(x,y,z,w,h,d,col,material=0,paved=false){
    if(col===0x3d5965||col===0xf3c583)material=19;
    const ring=t=>[[x-w/2,t,z-d/2],[x-w/2,t,z+d/2],[x+w/2,t,z+d/2],[x+w/2,t,z-d/2]];
    const a=ring(y),b=ring(y+h);
    const surface=col===0x555960?5:col===0x86a45b?4:col===0x45969c?6:
      paved?3:0;
    tri(b[0],b[1],b[2],col,surface);tri(b[2],b[3],b[0],col,surface);
    if(!h)return;
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      tri(a[i],a[j],b[j],col,material);tri(b[j],b[i],a[i],col,material);
    }
  }
  // Fold a leaf along the midrib so the halves catch different light.
  function leaf(base,angle,length,width,rise){
    const [x,y,z]=base,u=Math.cos(angle),v=Math.sin(angle);
    const tip=[x+length*u,y+rise,z+length*v];
    const edge=w=>[x+length*.43*u-v*w,y+rise*.48-width*.42,z+length*.43*v+u*w];
    tri(base,edge(width),tip,0x72943c);
    tri(base,tip,edge(-width),0x547b39);
  }
  function spray(x,y,z,r,angle,layer,tint=0xffffff){
    const u=Math.cos(angle)*r,v=Math.sin(angle)*r;
    const a=[x-u,y,z-v],b=[x+u,y,z+v],c=[x+u,y+2*r,z+v],d=[x-u,y+2*r,z-v];
    tri(a,b,c,tint,layer,[[0,1],[1,1],[1,0]]);
    tri(c,d,a,tint,layer,[[1,0],[0,0],[0,1]]);
    // Keep distant woods and fields on the inexpensive cutout geometry.
    if(r>1||y<-.13||z>150)return;
    const phase=x*3.7+z*5.3+angle;
    if(layer===17){
      const top=[x+.17*u,y+r*(1.51+.21*Math.sin(phase)),z+.17*v];
      const stem=[x+.068*u,y+.4*(top[1]-y),z+.068*v];
      tri([x-.04*r,y,z],[x+.04*r,y,z],top,0x46602b);
      leaf(stem,phase,.69*r,.18*r,.39*r);
      leaf(stem,phase+2.8,.63*r,.16*r,.58*r);
      const color=[0xffe6cb,0xd75c46,0x9969ad,0xffca59][Math.floor(Math.abs(x+z))%4];
      const petal=i=>{
        const a=i*Math.PI*2/5;
        return [top[0]+r*.21*Math.cos(a),top[1]+r*(.085+.08*Math.sin(phase+a)),top[2]+r*.21*Math.sin(a)];
      };
      for(let i=0;i<5;i++)tri(top,petal(i+1),petal(i),i===2?0xffb339:color);
    }else if(layer===16&&Math.cos(phase)>.48){
      const stem=[x,y+r*.69,z];
      leaf(stem,phase*3,.84*r,.21*r,.36*r);
      leaf(stem,phase*3+2.3,.72*r,.18*r,.67*r);
    }
  }
  const footprints=[];
  function tree(x,z,r=1.6){
    footprints.push({x,z,halfWidth:.33,halfDepth:.33});
    record?.("tree",x,z,.36,.36);
    // Keep one random draw per tree so changes never reshuffle its neighbours.
    const phase=random()*Math.PI*2;
    const tint=[0xd4f0af,0xf5ee9a,0xa3dcac,0xe2f4bf,0xecd388][Math.floor(phase*5/(2*Math.PI))];
    const fork=1.75+.22*Math.sin(phase),radius=.105+.025*r;
    const ring=(a,y,w)=>[x+w*Math.cos(a),y,z+w*Math.sin(a)];
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3,b=a+Math.PI/3;
      const trunk=(y,w,t,h)=>{
        const p=ring(a,y,w),q=ring(b,y,w),s=ring(a,t,h),v=ring(b,t,h);
        const c=j%2?0x644d3b:0x725942;
        tri(p,s,v,c,29);tri(v,q,p,c,29);
      };
      trunk(-.12,radius*1.64,.34,radius);
      trunk(.34,radius,fork+.26,.079);
    }
    // Bow each leaf cluster around its own centre. Tilt upper branches so
    // the crown has depth when looking along the street or down from above.
    function cluster(cx,cy,cz,a,w,h,tilt){
      const point=(u,v,t)=>[cx+Math.cos(a)*u-Math.sin(a)*t,cy+v,cz+Math.sin(a)*u+Math.cos(a)*t];
      const mid=point(0,0,w*.42);
      const corners=[point(-w,-h,-tilt),point(w,-h,-tilt),point(w,h,tilt),point(-w,h,tilt)];
      const uv=[[0,1],[1,1],[1,0],[0,0]];
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        tri(mid,corners[i],corners[j],tint,30,[[.5,.5],uv[i],uv[j]]);
      }
    }
    for(let j=0;j<5;j++){
      const a=phase+j*2.4;
      const reach=r*(.66+.11*Math.cos(3*a));
      const u=x+reach*Math.cos(a),v=z+reach*Math.sin(a);
      const h=2.22+r*(.62+.121*j+.09*Math.sin(a));
      const base=fork-.23+.095*j;
      const tip=[u,h,v];
      const joint=[x+(u-x)*.53,base+(h-base)*.53,z+(v-z)*.53];
      const twig=[joint[0]-.46*r*Math.sin(a),h-.15*r,joint[2]+.46*r*Math.cos(a)];
      const collar=i=>[joint[0]+.052*Math.cos(2.094*i),joint[1],joint[2]+.052*Math.sin(2.094*i)];
      for(let k=0;k<3;k++){
        const root=i=>ring(i*2*Math.PI/3+a,base+(i===1?.21:0),.103);
        tri(root(k),root((k+1)%3),tip,0x664936,29);
        tri(collar(k),collar((k+1)%3),twig,0x57402f,29);
      }
      cluster(...twig,a-.57,r*.48,r*.43,r*.24);
      cluster(u,h,v,a+1.571,r*.93,r*.78,r*.22);
      cluster(u,h+.14*r,v,a+.16,r*.68,r*.5,r*.66);
    }
    for(let i=0;i<3;i++)
      cluster(x,2.3+r*1.48,z,phase+i*2.094,r*.92,r*.71,r*.48);
    record?.('crown',x,z,r*3.5,r*3.5);
  }
  const stone=0xddd2bd,metal=0x30434b,road=0x555960,paint=0xf4edd6;
  /*NEIGHBORHOOD*/
  /*VALLEY*/
  /*CAMPUS*/
  /*TYCOON*/
  function planterAtRail(x,y,z){
    box(x,y+.74,z,2,.23,.32,0x824838);
    for(let j=-2;j<=2;j++)spray(x+.35*j,y+.82,z,.31,.19*j,17);
  }
  function rooftop(x,y,z,id){
    const pipe=0x9da099,dark=0x333c42;
    const u=x+(id%2?2.4:-2.15);
    box(u,y,z,2.63,.18,1.94,dark);
    box(u,y+.18,z,2.41,.85,1.75,pipe);
    for(const s of [-1,1]){
      const cx=u+s*.57;
      const point=j=>[cx+.49*Math.sin(j*.524),y+1.04,z+.49*Math.cos(j*.524)];
      for(let j=0;j<12;j++)tri([cx,y+1.04,z],point(j),point(j+1),j%2?dark:0x4a5152);
      for(let j=-2;j<=2;j++)box(cx+j*.18,y+1.05,z,.028,.04,.89,pipe);
      box(cx,y+1.09,z,.22,.035,.22,metal);
      for(let j=0;j<4;j++)box(u,y+.33+j*.15,z+s*.88,2.18,.053,.04,dark);
    }
    box(u,y,z+1.68,.65,.52,1.52,0x717d83);
    box(u+(x-u)*.63,y,z+2.65,2.5,.52,.66,0x78848b);
    for(let j=0;j<=id%3;j++){
      box(x+3.95,y,z+j*1.07,.38,.96,.42,dark);
      box(x+3.95,y+.93,z+j*1.07,.53,.1,.54,pipe);
    }
    if(id%2===0){
      box(x-3.1,y,z+3.96,2.67,.23,1.66,stone);
      box(x-3.1,y+.23,z+3.96,2.58,.07,1.58,glass);
      for(let j=-1;j<=1;j++)box(x-3.1+j*.64,y+.3,z+3.96,.054,.052,1.58,pipe);
    }
  }
  // Mulch and low planting stay inside the side garden. The garden's
  // outline uses local coordinates so it rotates with the house and drive.
  function sideGarden(x,z,id){
    const tx=x-5.45,tz=z+2.3+.61*Math.sin(id*2.7);
    const radius=1.12+.17*Math.cos(id);
    const point=i=>{
      const a=i*Math.PI/8,r=radius*(.91+.08*Math.sin(3*a+id));
      return [tx+r*Math.cos(a),-.105,tz+r*1.34*Math.sin(a)];
    };
    for(let j=0;j<16;j++)tri([tx,-.084,tz],point(j+1),point(j),0xffffff,28);
    record?.('rootBed',tx,tz,radius*2,radius*2.68);
    tree(tx,tz,1.68+(id%5)*.245);
    for(let j=0;j<7;j++){
      const a=j*2.41+id,u=tx+Math.cos(a)*radius*.67,v=tz+Math.sin(a)*radius*.88;
      spray(u,-.1,v,.17+.085*(j%3),a,id%4===2?17:16,0xb4cda3);
    }
    // Mixed shrub borders, with openings at each end of the property.
    if(id%3!==0){
      const u=x-7.21,start=z-4.4,end=z+(id%4===1?6.5:3.9);
      const a=[u-.47,-.099,start],b=[u-.47,-.099,end],c=[u+.47,-.099,end],d=[u+.47,-.099,start];
      tri(a,b,c,0xffffff,28);tri(c,d,a,0xffffff,28);
      for(let j=0;j<15;j++){
        const v=start+.32+(end-start-.64)*j/14;
        const r=.33+.19*Math.cos(.7*j+id)+.18*(id%2);
        spray(u,-.1,v,r,1.35,16,0x90ad91);
        spray(u,-.1,v,r,.22,16,0xb6c997);
      }
    }
  }
  const homeStyle=id=>['colonial','tudor','stoneCottage','tudor','colonial','stoneCottage','tudor','colonial'][id%8];
  function homeBay(style,id){
    return style==='tudor'||(style==='stoneCottage'&&id%3===0)?(id%2?-.34:.34):0;
  }
  function frontGable(cx,base,face,width,rise,back,wall,material,roofColor,fascia){
    const peak=base+rise,front=face+.18;
    tri([cx-width,base,face],[cx+width,base,face],[cx,peak,face],wall,material);
    for(const side of [-1,1]){
      const edge=cx+side*(width+.14);
      const a=[edge,base,front],b=[edge,base,back],c=[cx,peak,back],d=[cx,peak,front];
      const lowerPeak=[cx,peak-.16,front],lowerEdge=[edge,base-.16,front];
      if(side<0){
        tri(c,b,a,roofColor,20);tri(a,d,c,roofColor,20);
        quad(lowerEdge,lowerPeak,d,a,fascia);
      }else{
        tri(a,b,c,roofColor,20);tri(c,d,a,roofColor,20);
        quad(a,d,lowerPeak,lowerEdge,fascia);
      }
    }
  }
  // Front-facing strips are flush joinery. Reserve solid geometry for projecting edges.
  function batten(left,right,bottom,top,z,width,color){
    const a=[left,bottom,z],b=[right,top,z];
    quad(a,[left+width,bottom,z],[right+width,top,z],b,color);
  }
  function sash(cx,y,z,frame,pane,leaded){
    // Four sloping reveals meet the recessed glass in one continuous opening.
    const ring=(w,lo,hi,d)=>[[cx-w,y+lo,z+d],[cx+w,y+lo,z+d],[cx+w,y+hi,z+d],[cx-w,y+hi,z+d]];
    const rear=ring(.64,0,1.83,-.08),outer=ring(.64,0,1.83,.16),inner=ring(.53,.12,1.7,.06);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(outer[i],outer[j],inner[j],inner[i],frame);
      if(i%2)quad(rear[i],rear[j],outer[j],outer[i],frame);
    }
    const [a,b,c,d]=inner;
    tri(a,b,c,pane,19);tri(c,d,a,pane,19);
    box(cx,y+1.8,z+.09,1.43,.105,.28,frame);
    if(leaded){
      for(const sign of [-1,1])for(let row=0;row<3;row++){
        const low=y+.12+row*.52;
        batten(cx-.016,cx+sign*.49-.016,low,low+.26,z+.09,.032,metal);
        batten(cx+sign*.49-.016,cx-.016,low+.26,low+.52,z+.09,.032,metal);
      }
    }
  }
  let facadeStart;
  function building(x,z,side,house,id,corner,lot){
    const w=house?7.6:15.48,d=house?8:10.56;
    record?.(house?'house':'shop',x,z,w,d);
    const style=house?homeStyle(id):null;
    if(house)record?.(style,x,z,w,d);
    footprints.push({x,z,halfWidth:w/2+.27,halfDepth:d/2+.31});
    if(house)footprints.push({x,z:z+4.85,halfWidth:2.53,halfDepth:1.12});
    const cottage=style==='stoneCottage',tudor=style==='tudor',colonial=style==='colonial';
    const hip=colonial&&id%3===0,sideGable=house&&!hip;
    const wallMat=cottage||tudor&&id%3!==0?26:1;
    const stories=house?(cottage?1:2):pick([2,2,3,4]),h=stories*3.2;
    const bay=id%4;
    const eaves=[0x374755,0x49463d,0x633d32,0x394849][bay%4];
    const masonry=pick([0xa3553f,0xcc8661,0x994d3b,0xc59a73,0xdfc796,0x9c6348]);
    const accent=pick([0x185752,0x9e4132,0x32455a,0x9c652c]);
    const brick=wallMat===26?0xc2b6a4:colonial?[0xa05747,0xa8634d,0x91513e][id%3]:masonry;
    const trim=colonial?[0x304a3e,0x293d4b,0x443e38][id%3]:tudor?0x524033:accent;
    const bayX=x+w*homeBay(style,id);
    box(x,-.05,z,w,h+.05,d,brick,wallMat);
    box(x,h,z,w+.34,.3,d+.34,tudor?trim:stone);
    box(x,-.12,z,w+.09,.49,d+.09,house?0x95897c:0x74665d);
    if(!house||colonial)for(const a of [-1,1])for(const b of [-1,1]){
      box(x+a*w/2,.37,z+b*d/2,.2,h-.37,.2,house?paint:0xac9076);
    }
    if(house){
      // Covered entry with a walk to the curb, porch rail and front hedge.
      record?.('porch',x,z+4.85,4.9,1.8);
      // Let the walk sit just above turf and meet the curb on a graded apron.
      const porchFront=z+5.69,curb=z+(lot?.front??9.64);
      const walkPoint=(s,v,h)=>[x+s*.83,h,v];
      const ramp=(v,h,t,k)=>{
        const a=walkPoint(-1,v,h),b=walkPoint(-1,t,k),c=walkPoint(1,t,k),d=walkPoint(1,v,h);
        tri(a,b,c,stone,3);tri(c,d,a,stone,3);
        for(const side of [-1,1]){
          const p=walkPoint(side,v,h),q=walkPoint(side,t,k);
          quad(p,q,walkPoint(side,t,-.12),walkPoint(side,v,-.12),stone);
          const u=[x+side*1.45,-.12,v],w=[x+side*1.45,-.12,t];
          if(side>0){tri(p,q,w,ground,4);tri(w,u,p,ground,4);}
          else {tri(p,u,w,ground,4);tri(w,q,p,ground,4);}
        }
      };
      const landing=corner?curb-1.66:curb;
      ramp(porchFront,-.095,landing-1.86,-.095);
      ramp(landing-1.86,-.095,landing,.14);
      if(corner)box(x,-.12,curb-.83,1.66,.26,1.66,stone,0,true);
      box(x,-.12,porchFront+.17,1.84,.19,.34,0xb0a28b);
      box(x,-.12,z+4.85,colonial?3.22:2.66,.36,1.68,tudor?brick:0xb0a28b);
      const eave=h+.3,rise=hip?2.12:tudor?3.62:cottage?3.35:2.25+id%3*.18;
      const peak=eave+rise;
      const roof=(a,b,c)=>{
        const uv=p=>[(sideGable?p[0]:p[2])/2.4,p[1]/2.6];
        tri(a,b,c,eaves,20,[uv(a),uv(b),uv(c)]);
      };
      for(const s of [-1,1]){
        const end=z+s*4.36;
        if(sideGable){
          const left=[x-4.27,eave,end],right=[x+4.27,eave,end];
          const a=[x-4.27,peak,z],b=[x+4.27,peak,z];
          if(s>0){roof(left,right,b);roof(b,a,left);}
          else {roof(right,left,a);roof(a,b,right);}
          const cheek=x+s*3.8;
          tri([cheek,eave,z-s*4],[cheek,peak,z],[cheek,eave,z+s*4],brick,wallMat);
          box(x,eave-.11,end,8.64,.17,.14,tudor?trim:paint);
        }else{
          const a=[x+s*4.27,eave,z-s*4.36],b=[x+s*4.27,eave,end];
          const c=[x,peak,z+s*1.3],d=[x,peak,z-s*1.3];
          roof(a,d,c);roof(c,b,a);
          roof([x-s*4.27,eave,end],b,c);
          box(x,eave-.11,end,8.62,.16,.13,paint);
          box(x+s*4.24,eave-.16,z,.13,.16,8.73,stone);
        }
        box(x+s*3.73,0,z+4.17,.09,h+.17,.1,metal);
        box(x+s*3.73,h+.14,z+4.31,.12,.09,.36,metal);
        box(x,eave-.09,end+s*.08,8.68,.1,.1,metal);
      }
      if(sideGable)box(x,peak-.04,z,8.61,.1,.16,eaves);
      else box(x,peak-.04,z,.19,.1,2.65,eaves);

      if(colonial){
        // A centered classical portico and sash windows anchor the brick elevation.
        const lip=z+5.78;
        box(x,2.85,z+4.9,3.24,.23,1.88,paint);
        frontGable(x,3.08,lip,1.6,.69,z+3.9,paint,0,eaves,paint);
        for(const s of [-1,1]){
          const px=x+s*1.27;
          box(px,.24,z+5.56,.39,.18,.38,stone);
          box(px,.42,z+5.56,.26,2.28,.28,paint);
          box(px,2.69,z+5.56,.38,.17,.4,paint);
          box(x+s*.59,2.98,lip,.15,.10,.09,stone);
        }
        box(x,3.15,lip+.03,.35,.31,.09,stone);
      }else if(tudor){
        // The projecting cross gable meets the main ridge, with exposed timber framing.
        const front=z+4.69,timber=0x513d32;
        const gableX=x+(bayX-x)*.78,half=1.78;
        const plaster=id%3?0xe3cfae:0xd4c5a9;
        box(gableX,3.06,z+4.22,2*half,h-3.06,.94,plaster);
        box(gableX,3.05,front,half*2+.08,.22,.21,timber);
        box(gableX,3.68,front,half*2,.14,.16,timber);
        box(gableX,6.06,front,half*2,.15,.16,timber);
        for(const sign of [-1,1]){
          const post=gableX+sign*1.68;
          box(post,3.26,front,.17,h-3.26,.19,timber);
          box(post,2.86,front-.08,.21,.19,.29,timber);
        }
        // Bay sits to one side of the cross gable. Brace the wider plaster panel.
        const inward=Math.sign(x-bayX);
        const stud=bayX+inward*.81;
        box(stud,3.27,front,.14,h-3.27,.13,timber);
        for(const t of [0,1]){
          const from=stud+inward*1.46*t-.08,to=stud+inward*1.46*(1-t)-.08;
          batten(from,to,3.8+t*1.14,4.94+t*1.14,front+.05,.16,timber);
        }
        box(gableX,h,z+4.22,2*half,.3,.94,timber);
        frontGable(gableX,eave,front,half,rise*.72,z+.3,plaster,0,eaves,timber);
        box(gableX,eave,front+.026,.17,rise*.7,.09,timber);
        for(const s of [-1,1]){
          const u=gableX+s*.75;
          box(u,eave,front+.026,.14,rise*.39,.09,timber);
          quad([gableX,eave+.12,front+.083],[gableX,eave+.28,front+.083],
            [u,eave+rise*.39,front+.083],[u,eave+rise*.39-.16,front+.083],timber);
        }
        frontGable(x,2.74,z+5.66,1.39,.82,z+3.95,plaster,0,eaves,timber);
        box(x,2.6,z+5.53,2.75,.14,.3,timber);
        for(const s of [-1,1]){
          box(x+s*1.18,.24,z+5.46,.28,2.5,.29,timber);
          box(x+s*1.18,.24,z+5.46,.36,.64,.36,brick,wallMat);
          batten(x+s*1.18-.07,x+s*.65-.07,2.05,2.62,z+5.59,.14,timber);
        }
      }else{
        // Smaller gabled stone cottages carry paired or centered dormers.
        const dormers=id%3===0?[0]:[-1.94,1.94];
        for(const u of dormers){
          const front=z+2.65;
          box(x+u,eave+.62,z+1.87,1.55,1.48,1.55,paint,2);
          box(x+u,eave+.92,front+.02,.98,.98,.08,glass);
          box(x+u,eave+1.37,front+.08,1.02,.07,.05,paint);
          box(x+u,eave+.91,front+.08,.062,.99,.05,paint);
          frontGable(x+u,eave+2.1,front,.82,.63,z+.29,paint,2,eaves,paint);
        }
        frontGable(x,2.69,z+5.43,1.38,1.02,z+3.78,brick,wallMat,eaves,trim);
        for(const s of [-1,1])box(x+s*1.2,.24,z+5.2,.23,2.45,.26,stone);
      }
      if(bayX!==x){
        box(bayX,.29,z+4.29,1.78,2.52,.61,brick,wallMat);
        box(bayX,.38,z+4.56,1.9,.14,.21,stone);
        const lip=z+4.74;
        quad([bayX-.98,2.81,lip],[bayX+.98,2.81,lip],
          [bayX+.89,3.21,z+3.96],[bayX-.89,3.21,z+3.96],eaves);
      }
      const chimneyX=x+(id%2?2.52:-2.52),chimneyZ=z+(tudor?-.86:.28);
      const chimneyH=cottage?3.72:tudor?4.08:2.81;
      const chimneyWidth=tudor?1.28:.91;
      box(chimneyX,h,chimneyZ,chimneyWidth,chimneyH,.98,brick,wallMat);
      box(chimneyX,h+chimneyH,chimneyZ,chimneyWidth+.22,.16,1.16,stone);
      for(const u of tudor?[-.3,.3]:[0]){
        box(chimneyX+u,h+chimneyH+.16,chimneyZ,.4,.32,.43,0x864b39);
        box(chimneyX+u,h+chimneyH+.48,chimneyZ,.47,.09,.5,0xa66146);
        box(chimneyX+u,h+chimneyH+.58,chimneyZ,.29,0,.32,0x362f2d);
      }
      sideGarden(x,z,id);
      // Side yards leave a continuous path from the front door to the walk.
      if(id%3!==1){
        const length=(lot?.drive??9.64)+3;
        box(x+5.87,-.12,z-3+length/2,3.1,.145,length,0xbfb5a4,0,true);
        if(id%4!==3){
          vehicle(x+5.87,z+1.4,id,1,true,true);
          footprints.push({x:x+5.87,z:z+1.4,halfWidth:1.18,halfDepth:2.57});
          record?.('auto',x+5.87,z+1.4,2.16,4.8);
        }
      }
      if(id%2){
        for(let j=-3;j<=3;j++)box(x+j*2,-.12,z-6.9,.14,1.37,.14,0x765b43);
        for(const y of [.27,.87])box(x,y,z-6.9,12,.14,.12,0xa78a66);
        for(let j=-2;j<=2;j++)spray(x+1.4*j,0,z-6.42,.84,j*.33,16);
      }
      if(id%3===0){
        for(const u of [-2,2]){
          box(x+u,-.12,z-5.5,2.62,.34,1.31,0x735339);
          for(let j=-2;j<=2;j++)spray(x+u+j*.48,.18,z-5.5,.43,.2*j,16);
        }
      }else if(id%3===2){
        box(x,-.12,z-5.4,4.35,.23,2.74,0xb29b7f,0,true);
        box(x,.11,z-5.36,1.67,.73,.89,0x866146);
        for(const v of [-1,1])box(x,.11,z-5.36+v*.91,1.7,.42,.34,0x775739);
      }
      // Garden beds stay on private land and flank the clear entry walk.
      for(const side of [-1,1]){
        const bed=x+side*2.5;
        box(bed,-.05,z+5.96,2.68,.14,.7,0x654736);
        if(colonial){
          box(bed,.04,z+5.93,2.32,.43,.48,0x3c5837);
          for(let j=-2;j<=2;j++)spray(bed+j*.43,.15,z+5.93,.34,j*.39,16,0xb7c792);
        }else{
          for(let j=-3;j<=3;j++)spray(bed+j*.36,.03,z+5.96,.33+(j%2)*.05,j*.43,(bay+j)%3?16:17);
        }
        box(bed,.03,z+6.33,2.72,.09,.09,0x93816b);
      }
      const postX=x-1.47;
      box(postX,-.05,-30.09,.12,1.09,.12,paint);
      box(postX,1.04,-30.09,.29,.26,.5,trim);
      box(postX+.16,1.16,-30.09,.045,.26,.075,0xb34c34);
    }else{
      box(x,h+.3,z,w-.42,.08,d-.42,metal);
      for(const s of [-1,1]){
        box(x,h+.3,z+s*(d/2-.04),w+.22,.48,.23,brick,1);
        box(x,h+.78,z+s*(d/2-.04),w+.32,.1,.34,stone);
        box(x+s*(w/2-.04),h+.3,z,.23,.48,d-.32,brick,1);
        box(x+s*(w/2-.04),h+.78,z,.34,.1,d-.42,stone);
      }
      rooftop(x,h+.39,z-1.61,id);
      for(let k=-3;k<=3;k++)box(x+2*k,h+.386,z,.046,.012,9.84,0x47535c);
      box(x,3.12,z,w+.18,.22,d+.18,stone);
    }
    const facadeSeed=seed;
    if(house)facadeStart=data.length;
    for(const s of [-1,1]){
      const face=z+s*d/2;
      if(s===side&&!house){
        const dark=0x333936;
        box(x,h-.44,face,w,.12,.45,stone);
        box(x,h-.12,face,w,.16,.72,trim);
        for(let j=-12;j<=12;j++)box(x+j*.61,h-.36,face+s*.18,.14,.24,.26,stone);
        box(x,h-.53,face,w,.09,.56,trim);
        box(x,h+.04,face,w+.18,.09,.84,stone);
        // Vary the rhythm between cast-iron balconies and masonry piers.
        if(id%2){
          for(let j=1;j<stories;j++){
            const floor=j*3.2+.58;
            box(x,floor,face+s*.52,5,.13,1.1,dark);
            box(x,floor+1,face+s,5,.07,.08,dark);
            for(let i=-9;i<=9;i++)box(x+i*.27,floor,face+s,.033,1,.044,dark);
            if(j===1)planterAtRail(x,floor,face+s);
          }
        }else for(const u of [-5,-2.6,0,2.6,5])box(x+u,3.3,face,.26,h-3.73,.44,brick,1);
      }
      for(let j=house?0:1;j<stories;j++){
        const bays=house?(j===0?[-.34,.34]:[-.34,0,.34]):[-.36,-.12,.12,.36];
        for(const u of bays){
          const wx=x+(tudor&&s===side&&!u?Math.sign(x-bayX)*.72:w*u),wy=j*3.2+.82;
          const projected=s===side&&wx!==x&&wx===bayX;
          const front=face+(projected?(j===0?.62:.73):0),frame=tudor?trim:stone;
          const pane=random()<.16?0xf3c583:glass;
          if(s===side)sash(wx,wy,front,frame,pane,tudor);
          else{
            box(wx,wy,front,1.28,1.83,.18,frame);
            box(wx,wy+.12,front+s*.1,1.04,1.55,.08,pane);
          }
          box(wx,wy+.94,front+s*.16,1.1,.07,.05,frame);
          box(wx,wy,front+s*.16,.055,1.68,.05,frame);
          if(house&&s===side){
            if(colonial){
              for(const sign of [-1,1]){
                box(wx+sign*.77,wy,front+.12,.24,1.8,.12,trim);
                box(wx,wy+.94+sign*.39,front+.16,1.04,.04,.05,frame);
              }
            }else if(j===0&&!projected)planterAtRail(wx,wy-.86,front+.32);
          }
          box(wx,wy-.1,front,1.49,.16,.48,projected?stone:paint);
        }
      }
      if(!house){
        box(x,.18,face,w-.76,2.45,.22,trim);
        for(let j=-2;j<=2;j++)box(x+j*1.93,.46,face+s*.14,1.7,1.91,.11,glass);
        if(s===side){

          const front=face+s*.21;
          // Raised panels and capped pilasters flank each shop display.
          for(const dir of [-1,1]){
            const center=x+dir*6.12;
            box(center,.44,face+.12,1.46,1.84,.11,stone);
            box(center,.53,face+.18,1.28,1.66,.06,brick,1);
            for(const offset of [-1,1]){
              const post=center+offset*1.07;
              box(post,.18,face+.17,.29,2.77,.29,trim);
              box(post,.16,face+.21,.46,.43,.42,stone);
              box(post,2.89,face+.2,.48,.22,.4,stone);
              box(post,.59,face+.32,.085,2.25,.035,paint);
            }
          }
          box(x,2.04,front+.025,9.67,.074,.11,trim);
          for(const dir of [-1,1])box(x+dir*2.79,.33,front+.02,4.1,.12,.18,stone);
          for(const j of [-2,-1,1,2]){
            const center=x+j*1.93;
            panel([center-s*.83,.48,front],[center+s*.83,.48,front],1.87,7);
            box(center,.43,front,.065,1.98,.075,trim);
          }
          // Double-sided projecting sign so it reads on approach from either end.
          const pole=x-3.82,edge=face+s*1.48;
          box(pole,4.05,edge,.09,.09,3,metal);
          box(pole,3.22,edge,.14,.76,2.8,trim);
          for(const dir of [-1,1]){
            const px=pole+dir*.08;
            panel([px,3.24,edge+dir*1.37],[px,3.24,edge-dir*1.37],.72,8+id);
          }
          box(x,2.84,face+s*.21,6,.83,.42,trim);
          panel([x-s*2.92,2.87,face+s*.44],[x+s*2.92,2.87,face+s*.44],.78,8+id);
          planter(x+3.25,face+s*.68);
          box(x,.44,face+s*.35,1,1.57,.04,glass);
          box(x+.48,1,face+s*.39,.06,.47,.1,0xe2b959);
        }
        // Each stripe shares a seam with its neighbour. No internal side
        // faces compete for depth when looking up from the sidewalk.
        for(let j=0;j<17;j++){
          const l=x+(j-8.5)*.58,r=l+.58,col=j%2?paint:trim;
          const back=face,lip=face+s*1.37;
          const a=[l,2.81,back],b=[r,2.81,back],c=[r,2.52,lip],d=[l,2.52,lip];
          if(s>0)quad(a,d,c,b,col);else quad(b,c,d,a,col);
          quad(d,[l,2.34,lip],[r,2.34,lip],c,col);
          if(j===0)tri(a,d,[l,2.52,back],col);
          if(j===16)tri(b,c,[r,2.52,back],col);
        }
      }
      if(s===side){
        if(house){
          box(x,.24,face+.09,1.58,2.39,.19,paint);
          box(x,.25,face+.2,1.29,2.26,.12,trim);
          box(x,1.42,face+.27,.96,.86,.045,glass);
          for(const u of [-1,1]){
            box(x+u*.29,.48,face+.27,.45,.76,.044,trim);
            box(x+u*.98,1.89,face+.19,.17,.36,.21,0xffdfa2);
          }
          box(x+.48,1.14,face+.34,.079,.19,.1,0xd4a04f);
        }else box(x,.14,face+s*.24,1.46,2.23,.2,trim);
      }
    }
    if(house||[0,3,4,7].includes(id)){
      for(const s of [-1,1])for(let j=0;j<stories;j++)for(const v of [-2.5,0,2.5]){
        const edge=x+s*w/2,y=j*3.2+.76;
        box(edge,y,z+v,.11,1.7,1.22,glass);
        box(edge,y-.12,z+v,.35,.14,1.52,stone);
        box(edge+s*.07,y+.94,z+v,.08,.09,1.22,stone);
      }
    }
    if(house){
      // Keep other parcels' scenery independent of the new facade window counts.
      seed=facadeSeed;
      for(let n=id%5===1?4:10;n>0;n--)random();
    }
  }
  // Static geometry is packed by parcel. Distant windows use flat panes.
  function simpleWindows(x,z,cs,sn,id){
    const at=(a,h,b)=>[x+cs*a+sn*b,h,z-sn*a+cs*b];
    const style=homeStyle(id),bay=7.6*homeBay(style,id);
    const stories=style==='stoneCottage'?1:2;
    for(const sign of [-1,1]){
      const pane=(u,y,v,w,h,col,side=false)=>{
        const p=(a,b)=>side?at(v,b,a):at(a,b,v);
        quad(p(u-w/2,y),p(u+w/2,y),p(u+w/2,y+h),p(u-w/2,y+h),col);
      };
      for(let j=0;j<stories;j++){
        for(const u of [-.34*7.6,0,.34*7.6]){
          if(u||j){
            const projection=sign>0&&u!==0&&u===bay?(j===0?.62:.73):0;
            const center=style==='tudor'&&sign>0&&!u?-Math.sign(bay)*.72:u;
            pane(center,.82+3.2*j,sign*4.04+projection,1.36,1.85,paint);
            pane(center,.97+3.2*j,sign*4.11+projection,1.04,1.55,glass);
          }
          pane(u,.84+3.2*j,sign*3.86,1.22,1.7,glass,true);
        }
      }
      if(sign===1)pane(0,.24,4.11,1.39,2.26,metal);
    }
  }
  let packed=new Float32Array(1024*1024),used=0;
  const groups=[];
  function flush(x,z,mode='always'){
    if(used+data.length>packed.length){
      const next=new Float32Array(Math.max(used+data.length,packed.length*2));
      next.set(packed);packed=next;
    }
    if(data.length)groups.push({first:used/12,count:data.length/12,x,z,mode});
    packed.set(data,used);used+=data.length;data=[];
  }
  const counts={};
  function residence(c,x,z,house,id,lot=null){
    // Author a facade facing local south. Rotate its geometry, normals, and
    // collision bounds together, independently of the map camera.
    let facing=lot?0:!house?(c.y<11?0:2):directions.findIndex(([a,b])=>roadAt(c.x+a,c.y+b));
    // The corner parcel southwest of the cul-de-sac reaches its end walk.
    const corner=facing<0;
    if(corner){
      facing=2;
      box(x+5.235,-.12,z-8.81,8.81,.26,1.66,stone,0,true);
      flush(x,z,'lot');
    }
    const [sn,cs]=lot?[Math.sin(lot.yaw),Math.cos(lot.yaw)]:directions[facing];
    const origin=house?-39:-11,shift=house?0:2.4;
    const worldPoint=(u,v)=>[x+cs*u+sn*(v-origin+shift),z-sn*u+cs*(v-origin+shift)];
    const start=footprints.length,report=record;
    const extent=(w,d)=>[Math.abs(cs)*w+Math.abs(sn)*d,Math.abs(sn)*w+Math.abs(cs)*d];
    if(report)record=(kind,u,v,w,d)=>report(lot?'preview-'+kind:kind,...worldPoint(u,v),...extent(w,d));
    building(0,origin,1,house,id,corner,lot);
    if(!house)box(0,-.05,origin+6.26,15.96,.19,1.96,stone,0,true);
    record=report;
    for(let j=start;j<footprints.length;j++){
      const f=footprints[j];
      [f.x,f.z]=worldPoint(f.x,f.z);
      [f.halfWidth,f.halfDepth]=extent(f.halfWidth,f.halfDepth);
    }
    for(let i=0;i<data.length;i+=12){
      const a=data[i+3],b=data[i+5];
      [data[i],data[i+2]]=worldPoint(data[i],data[i+2]);
      data[i+3]=cs*a+sn*b;data[i+5]=-sn*a+cs*b;
    }
    if(house){
      const detail=data.splice(facadeStart);
      flush(x,z,'lot');
      data=detail;
      flush(x,z,'near');
      simpleWindows(x,z,cs,sn,id);
      flush(x,z,'far');
    }else flush(x,z,'lot');
  }
  flush(0,0);
  // Group the academic parcels as a single site instead of rendering the
  // simulation's building and quad counts as individual structures.
  const districtSeed=seed;
  const fullCampus=map.grid.every((c,i)=>{
    const k=ENGINE.MILLBROOKE.map.grid[i].b?.type;
    return !['college','quad'].includes(k)||c.b?.type===k;
  });
  if(fullCampus)collegeGrounds();
  flush(0,0);
  seed=districtSeed;
  const investments=campaign?.tycoon?claimedLots(campaign.tycoon.layout):null;
  for(const c of map.grid){
    const x=world(c.x),z=world(c.y),kind=c.b?.type;
    if(investments?.has(c))continue;
    if(c.northStreet)continue;
    const project=sites.get(c.y*map.width+c.x);
    if(project&&project.kind!=='bridge'&&kind){
      if(project.site==='oldmill'&&project.plan?.seasonPick!==undefined&&c.x===6&&c.y===12){
        boilerStack(-72,23);
        if(project.plan.seasonBell===0){
          box(-80,0,24,3,9,3,0x994c34,1);
          for(const u of [-1,1])for(const v of [-1,1])box(-80+u,9,24+v,.22,2.2,.22,stone);
          box(-80,10,24,.95,.85,.95,0xb5974b);
          box(-80,11.2,24,3.4,.36,3.4,0x486c67);
        }
      }
      campaignSite(c,x,z,project);
      flush(x,z,'lot');
      continue;
    }
    if(kind==='college'||kind==='quad'){
      if(!fullCampus){
        if(kind==='college')collegeHall('lodge',x,z,12,10,0);
        else tree(x,z,3);
        flush(x,z,'lot');
      }
      continue;
    }
    if(showNorth&&!kind&&!c.road&&x>=-80&&x<=32&&z<=-128)continue; // North End design study.
    if((c.y===13||c.y===15)&&(c.x===11||c.x===12))continue; // Recess yard and front lawn.
    if(c.road){
      street(c,x,z);
      if(c.x===2&&c.y===11&&(project||campaign?.flags.bridgeClosed)){
        const closed=campaign.flags.bridgeClosed,works=kind==='construction';
        const choice=project?.plan?.seasonPick;
        if(choice===0||choice===1||project?.plan?.crossing===0){
          const zLane=choice===1?2.1:4.95;
          box(x,.16,zLane,16,.035,choice===1?3.5:1.8,0x468479);
          for(let i=-7;i<8;i+=2)box(x+i,.195,zLane,.95,.012,.11,paint);
        }
        if(choice===2)for(const sign of [-1,1]){
          box(x+sign*7,.1,-4.45,.14,2.6,.14,metal);
          box(x+sign*7,2.3,-4.45,.23,.8,1.4,0xffad38);
        }
        record?.(closed?'bridge-closed':works?'bridge-works':'bridge-repaired',x,z,16,9);
        for(const side of [-1,1]){
          if(closed)box(x+side*7,.75,z,.25,.45,8,0xcf5030);
          for(const edge of [-1,1]){
            box(x+side*7,.47,z+edge*4.1,.32,.94,.32,works||closed?0xe77725:0x455561);
            box(x+side*7,.77,z+edge*4.1,.34,.13,.34,0xffefc0);
          }
        }
      }
      if(c.y===11&&c.x>=5&&c.x<=15&&!roadAt(c.x,c.y-1)&&!roadAt(c.x,c.y+1)){
        lamp(x+3,-4.46);lamp(x-3,4.46);
      }
    }else if(kind){
      const id=counts[kind]||0;
      counts[kind]=id+1;
      if(kind==='apt'||kind==='shop'&&ENGINE.MILLBROOKE.map.grid[c.y*map.width+c.x].b?.type!=='shop'){
        campaignSite(c,x,z,{kind:kind==='apt'?'studenthousing':'boutique',plots:[[c.x,c.y]],plan:{stories:3}});
      }else if(kind==='house'||kind==='shop'){
        flush(x,z);
        residence(c,x,z,kind==='house',id);
      }else if(kind==='lot'){
        millLot(x,z);
        // The works span four lots and exceed the single-lot culling bounds.
        flush(-72,24,'always');
      }
      else {
        box(x,-.12,z,9,.12,7,0x84796a);
        landmark(kind,x,z,id);
      }
    }else if(c.t==='farm'){
      if(c.y<21&&c.x%4===0&&Math.abs(x-creek(z))>18){
        for(let j=-6;j<=6;j+=4)copse(x-7,z+j,2.1);
      }
    }else if(c.t==='forest'){
      for(let i=0;i<8;i++){
        const u=x+random()*12-6,v=z+random()*12-6;
        if(Math.abs(u-creek(v))>7.4)woodedTree(u,v,4+random()*3,i%3===0);
      }
    }else if(c.t==='grass'&&Math.abs(x-creek(z))>14){
      if(c.var%2===0)tree(x+random()*7-3.5,z+random()*7-3.5,1.95+random()*1.45);
      if(!c.site){
        for(let j=0;j<2+c.var%3;j++)copse(x+random()*11-5.5,z+random()*11-5.5,.55+random()*.81);
      }
    }
    flush(x,z,'lot');
  }
  // The creek moves through its shader. Keep its vertices on the GPU and
  // draw them after the scenery copy, without rebuilding the banks each frame.
  if(showNorth)northStreet();
  streetLife();
  flush(0,0);
  // A distant full-screen triangle fills only uncovered sky. The static
  // cache includes it, so walking actors never trigger cloud generation.
  tri([-1,-1,0],[3,-1,0],[-1,3,0],0xffffff,-1);
  flush(0,0,'sky');
  const waterFirst=used/12;
  water();
  const waterCount=data.length/12;
  flush(0,0,'water');
  const town=packed.subarray(0,used);
  gradeTown(town,groups);
  /*STREETLIFE*/
  function groundedActors(time,x,y,z,hour=14,detailScale=1){
    const vertices=actors(time,x,y-elevation(x,z),z,hour,detailScale);
    for(let i=0;i<vertices.length;i+=12)
      vertices[i+1]+=elevation(vertices[i],vertices[i+2]);
    return vertices;
  }
  const scene={town,lampPoints,actors:groundedActors,footprints,groups,creek,waterFirst,waterCount,elevation};
  if(investments){
    scene.updateTycoon=investmentUpdater(scene);
    scene.updateTycoon(campaign.tycoon);
  }
  return scene;
}

/*ATMOSPHERE*/

launch.onclick=()=>{
  const campaign=launch.campaign?.(),focus=document.activeElement,requested=launch.project;
  // Optional one-visit host. mount receives camera controls and a live
  // site projection in CSS pixels relative to the canvas. Season 0 is spring.
  const story=launch.story;
  launch.story=null;
  launch.project=null;
  const dialog=document.createElement('dialog');
  dialog.id='riverwalk';
  if(story)dialog.dataset.story='true';
  if(campaign?.tycoon)dialog.dataset.tycoon='true';
  dialog.style.cssText='margin:auto;width:min(100%,1100px);height:100dvh;max-height:100%;max-width:100%;padding:0;border:0;background:#192824;color:#fff';
  dialog.innerHTML=`<style>
    #riverwalk[open]{display:flex;flex-direction:column}
    #riverwalk::backdrop{background:#15251fee}
    #riverwalk section{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px 10px}
    #riverwalk button,#riverwalk canvas{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
    #riverwalk button{background:#30463f;color:#fff;min-height:44px;min-width:44px;border:1px solid #839c93;border-radius:22px;padding:5px 11px;font:600 14px system-ui;flex:1}
    #riverwalk .places{display:grid;grid-template-columns:repeat(20,minmax(0,1fr))}
    #riverwalk .places button{grid-column:span 4}
    #riverwalk .places button:nth-child(n+6){grid-column:span 5}
    @media(max-width:400px){#riverwalk .places button{font-size:13px}}
    #riverwalk .sky{padding-block:0 6px;flex-wrap:nowrap;gap:8px}
    #riverwalk .tools{padding:4px 10px 10px}
    #riverwalk .tools label{flex:auto;display:flex;align-items:center;gap:8px}
    #riverwalk .tools select{width:130px;max-width:180px}
    #riverwalk .tools[hidden],#riverwalk [data-metrics][hidden]{display:none}
    #riverwalk [data-metrics]{position:absolute;z-index:1;background:#11241ff2;color:white;padding:7px 10px;pointer-events:none;border-radius:8px;font:600 12px/1.5 system-ui;font-variant-numeric:tabular-nums;white-space:pre-line}
    #riverwalk [data-graphics]{flex:none}
    @media(max-width:385px){#riverwalk .tools label{font-size:13px}#riverwalk #riverTitle{font-size:14px}#riverwalk [data-graphics]{padding-inline:7px}}
    #riverwalk .sky[hidden]{display:none}
    #riverwalk .sky select{font:600 16px system-ui;color:#fff;background:#30463f;border:1px solid #839c93;min-width:0;flex:1;border-radius:14px;padding:0 8px;height:44px}
    #riverwalk .sky output{font:600 13px system-ui;font-variant-numeric:tabular-nums;color:#f9dfa8;min-width:56px;text-align:center}
    #riverwalk [role=switch]{flex:none;display:flex;align-items:center;gap:7px;padding:5px 9px}
    #riverwalk [role=switch] i{width:32px;height:19px;border:1px solid #bacdc7;border-radius:12px;background:#172c27}
    #riverwalk [role=switch] i:after{content:'';display:block;width:13px;height:13px;margin:2px;background:#fff;border-radius:50%}
    #riverwalk [role=switch][aria-checked=true] i{background:#fae0a9;border-color:#fae0a9}
    #riverwalk [role=switch][aria-checked=true] i:after{transform:translateX(13px);background:#1d332c}
    #riverwalk button[hidden]{display:none}
    #riverwalk button[data-view]{padding-inline:5px}
    #riverwalk button[aria-pressed=true]{background:#f9dfa8;color:#182921}
    #riverwalk canvas{width:100%;min-height:100px;flex:1;touch-action:none;cursor:grab;background:linear-gradient(#80b5dc,#d5e5ea 55%)}
    #riverwalk small{display:block;color:#d1e0d6;font-size:13px}
  </style>
  <section style="padding-top:max(8px,env(safe-area-inset-top))"><div style="flex:auto"><b id="riverTitle">Millbrooke · Pennsylvania</b><small>2027 · Read-only</small></div><button data-graphics aria-expanded="false" aria-controls="renderTools">Graphics</button><button data-close style="flex:none">Back</button></section>
  <section class="sky" aria-label="Time and weather">
    <select aria-label="Time of day" data-time><option value="14">Daylight</option><option value="18">Golden hour</option><option value="22">Night</option><option value="cycle">Day cycle</option></select>
    <output aria-live="off" aria-label="Local time">2:00 PM</output>
    <button data-rain role="switch" aria-checked="false">Rain<i aria-hidden="true"></i></button>
  </section>
  <section id="renderTools" class="sky tools" aria-label="Millbrooke Realism" hidden>
    <label>Quality <select data-tier><option value="0">Performance</option><option value="1">Balanced</option><option value="2" selected>High</option><option value="3">Ultra</option></select></label>
    <button data-stats role="switch" aria-checked="false">Stats<i aria-hidden="true"></i></button>
  </section>
  <div data-metrics hidden></div>
  <canvas tabindex="0" aria-label="Millbrooke. Drag to look around, pinch to zoom. Use arrow keys to turn or look up and down."></canvas>
  <small role="status" style="margin:8px 12px 0">Drag to look · Pinch to zoom · Hold to move</small>
  <section class="places"><button data-view="aerial">Aerial</button><button data-view="street">Main St</button><button data-view="park">Old Mill</button><button data-view="homes">Homes</button><button data-view="bridge">Bridge</button><button data-view="campus">College</button><button data-view="school">School</button><button data-view="farms">Farms</button><button data-view="north">North End</button></section>
  <section style="padding-top:0;padding-bottom:max(8px,env(safe-area-inset-bottom))"><button data-move="-1">Reverse</button><button data-move="1">Forward</button><button data-orbit aria-pressed="false">Orbit</button><button data-pause>Pause</button></section>`;
  dialog.setAttribute('aria-labelledby','riverTitle');
  if(campaign){
    const year=campaign.year-Number(['election','won','lost'].includes(campaign.phase));
    dialog.querySelector('small').textContent=ENGINE.calendarYear(campaign,Math.min(year,campaign.maxYears))+' · Your town';
    if(!campaign.scenario.map.northEnd)dialog.querySelector('[data-view=north]').remove();
  }
  document.body.append(dialog);dialog.showModal();
  const canvas=dialog.querySelector('canvas'),pause=dialog.querySelector('[data-pause]');
  for(const event of ['gesturestart','gesturechange','gestureend'])canvas.addEventListener(event,e=>e.preventDefault(),{passive:false});
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:true});
  let raf,stopped=false,mounted=false;
  function mount(controls){
    if(!story||mounted)return;
    mounted=true;
    story.mount({dialog,canvas,traffic:tycoonTraffic,...controls});
  }
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    stopped=true;cancelAnimationFrame(raf);dialog.remove();
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    (focus?.isConnected&&focus!==document.body?focus:launch).focus({preventScroll:true});
  };
  function fallback(){
    if(stopped)return;
    cancelAnimationFrame(raf);
    if(story){
      dialog.dataset.fallback='true';
      const noop=()=>null;
      mount({focus:noop,project:noop,season:noop,refresh:noop,walk:noop,zoom:noop});
      return;
    }
    dialog.querySelector('[role=status]').textContent='3D is unavailable here. Use Back to return to your planning map.';
    canvas.style.display='none';
    dialog.querySelectorAll('.sky,[data-metrics]').forEach(el=>el.hidden=true);
    dialog.querySelectorAll('button:not([data-close])').forEach(el=>el.hidden=true);
  }
  if(!gl)return fallback();
  canvas.onwebglcontextlost=fallback;
  let render,scene;
  try{scene=district(null,campaign);render=renderer(canvas,gl,scene);}catch(error){console.warn(error);return fallback();}
  const views={
    north:[34,2.15,-142.5,-1.35,.085,1.12],
    aerial:[36,222,166,-.22,-.965,1.28],street:[-33,1.85,5.7,1.23,.16,1.11],
    park:[-84,2.25,6.15,2.54,.303,1.26],homes:[-6,2,78,.84,.145,1.24],
    bridge:[-160,4.4,5.5,1.60,-.21,.96],campus:[89,2.05,-86,.145,.07,1.22],
    school:[4,2.3,85.2,.11,.13,1.04],farms:[151,2.6,153,2.72,.03,1.33]
  };
  let camera,dirty=true,move=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const hint=dialog.querySelector('[role=status]');
  const mode=dialog.querySelector('[data-orbit]');
  const moves=dialog.querySelectorAll('[data-move]');
  let flight=null;
  const pointers=new Map();
  function sync(){
    const orbit=!!flight?.orbit;
    mode.hidden=!flight;
    mode.setAttribute('aria-pressed',String(orbit));
    hint.textContent=flight
      ?(orbit?'Drag to orbit · Pinch to zoom · Aerial resets':'Drag map · Pinch to zoom · Twist to rotate · Slide two fingers up or down to tilt')
      :'Drag to look · Pinch to zoom · Hold to move';
    canvas.setAttribute('aria-label','Millbrooke. '+hint.textContent+'. Arrow keys '+(flight&&!orbit?'pan':'turn')+'. Plus and minus zoom.');
    moves[0].textContent=flight?'−':'Reverse';
    moves[1].textContent=flight?'+':'Forward';
    for(const b of moves)b.setAttribute('aria-label',flight?(b.dataset.move==='1'?'Zoom in':'Zoom out'):b.textContent);
    dirty=true;
  }
  // A browser can suppress the click immediately after a touch fling.
  // Complete an in-bounds tap on release and ignore its compatibility click.
  function activate(button,action){
    let touch=null,handled=false;
    button.onpointerdown=e=>{
      handled=false;
      touch=e.isPrimary&&e.pointerType==='touch'?e.pointerId:null;
    };
    button.onpointercancel=()=>{touch=null;};
    button.onpointerup=e=>{
      if(e.pointerId!==touch)return;
      touch=null;handled=true;
      const r=button.getBoundingClientRect();
      if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)action();
    };
    button.onclick=e=>{if(!handled||!e.detail)action();handled=false;};
  }
  activate(mode,()=>{if(flight){flight.orbit=!flight.orbit;begin();sync();}});
  let destination;
  function view(name){
    const [x,y,z,yaw,pitch,fov]=views[name];
    if(destination)destination.value='';
    camera={x,y,z,yaw,pitch,fov};
    flight=name==='aerial'?{x:0,z:8,distance:270,orbit:false,tilt:pitch}:null;
    pointers.clear();move=0;
    if(flight)place();
    sync();
    if(name==='north'){
      hint.textContent=typeof campaign!=='undefined'&&campaign?'North End · Hold to move':'North End · CityGen preview · Hold to move';
      canvas.setAttribute('aria-label','North End. Drag to look, pinch to zoom or hold Forward to walk.');
    }
    for(const button of dialog.querySelectorAll('[data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view===name));
  }
  // Keep a movable ground target independent of camera pitch and altitude.
  function place(){
    flight.x=clamp(flight.x,-183,199);flight.z=clamp(flight.z,-183,199);
    // Near the boundary, pitch down enough to clear the surrounding ridge.
    // Retain the chosen angle so it returns when we pan back downtown.
    const edge=Math.max(Math.abs(flight.x),Math.abs(flight.z));
    camera.pitch=Math.min(flight.tilt,-.42-.26*clamp((edge-78)/121,0,1));
    const {pitch,yaw}=camera;
    flight.distance=clamp(flight.distance,26/-Math.sin(pitch),335);
    const reach=flight.distance*Math.cos(pitch);
    camera.x=flight.x-Math.sin(yaw)*reach;
    camera.y=-flight.distance*Math.sin(pitch);
    camera.z=flight.z+Math.cos(yaw)*reach;
    dirty=true;
  }
  function pan(dx,dy){
    const scale=2*flight.distance/(canvas.clientHeight*camera.fov);
    const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw);
    const depth=dy/-Math.sin(camera.pitch);
    flight.x+=scale*(dx*c-depth*s);
    flight.z+=scale*(dx*s+depth*c);
    place();
  }
  function look(dx,dy){
    camera.yaw+=dx;
    if(flight){
      if(dy)flight.tilt=clamp(camera.pitch+dy,-1.54,-.42);
      place();
    }else camera.pitch=clamp(camera.pitch+dy,-1.54,.95);
    dirty=true;
  }
  // Offset of the ground hit relative to the current target. Cap the
  // perspective gain above the horizon where there is no ground to grab.
  function hit(px,py){
    const rect=canvas.getBoundingClientRect();
    const u=(2*(px-rect.left)-rect.width)/(rect.height*camera.fov);
    const v=(rect.height-2*(py-rect.top))/(rect.height*camera.fov);
    const {yaw,pitch}=camera,s=Math.sin(yaw),c=Math.cos(yaw);
    const down=-Math.sin(pitch),d=flight.distance/Math.max(.32,down-v*Math.cos(pitch));
    return {x:flight.x+d*(down*u*c+v*s),z:flight.z+d*(down*u*s-v*c)};
  }
  function anchor(point,x,y){
    const now=hit(x,y);
    flight.x+=point.x-now.x;flight.z+=point.z-now.z;
    place();
  }
  function zoom(k,px,py){
    if(!flight){camera.fov=clamp(camera.fov*k,.65,3.5);dirty=true;return;}
    const point=px===undefined?null:hit(px,py);
    flight.distance/=k;
    place();
    if(point)anchor(point,px,py);
  }
  for(const button of dialog.querySelectorAll('[data-view]'))activate(button,()=>view(button.dataset.view));
  view('aerial');
  function setPause(value){
    dirty=true;paused=value;pause.textContent=value?'Resume':'Pause';pause.setAttribute('aria-pressed',String(value));
  }
  setPause(paused);activate(pause,()=>setPause(!paused));
  function advance(delta){
    if(flight){zoom(Math.exp(delta*.13));return;}
    const clear=(x,z)=>(Math.abs(x-scene.creek(z))>5.4||Math.abs(z)<6||Math.abs(z-144)<6)&&!scene.footprints.some(b=>Math.abs(x-b.x)<b.halfWidth&&Math.abs(z-b.z)<b.halfDepth);
    const x=clamp(camera.x+Math.sin(camera.yaw)*delta,-183,199);
    if(clear(x,camera.z))camera.x=x;
    const z=clamp(camera.z-Math.cos(camera.yaw)*delta,-183,199);
    if(clear(camera.x,z))camera.z=z;
    dirty=true;
  }
  for(const button of dialog.querySelectorAll('[data-move]')){
    button.onpointerup=button.onpointercancel=()=>{move=0;};
    button.style.touchAction='none';
    button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);move=Number(button.dataset.move);if(flight)advance(move);};
    button.onlostpointercapture=()=>{move=0;};
    button.onclick=e=>{if(!e.detail)advance(Number(button.dataset.move));};
  }
  let gesture=null,held=null;
  function pair(){
    const [a,b]=pointers.values(),dx=b.clientX-a.clientX,dy=b.clientY-a.clientY;
    return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,
      span:Math.max(8,Math.hypot(dx,dy)),angle:Math.atan2(dy,dx),ay:a.clientY,by:b.clientY};
  }
  function begin(){
    held=gesture=null;
    if(!flight)return;
    if(pointers.size===2){
      const start=pair();
      gesture={start,x:flight.x,z:flight.z,point:hit(start.x,start.y),distance:flight.distance,
        pitch:camera.pitch,yaw:camera.yaw,tilt:flight.tilt,kind:null};
    }else if(pointers.size===1){
      const [e]=pointers.values();
      held=hit(e.clientX,e.clientY);
    }
  }
  canvas.onpointerdown=e=>{
    if(pointers.size===2)return;
    canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);begin();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(pointers.delete(e.pointerId))begin();
  };
  canvas.onpointermove=e=>{
    const old=pointers.get(e.pointerId);if(!old)return;
    const previous=pointers.size===2?pair():null;
    pointers.set(e.pointerId,e);
    const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;
    if(previous){
      const next=pair();
      if(!flight){zoom(next.span/previous.span);return;}
      const g=gesture,a=g.start;
      const da=next.ay-a.ay,db=next.by-a.by,vertical=next.y-a.y;
      const twist=next.angle-a.angle;
      const angle=Math.atan2(Math.sin(twist),Math.cos(twist));
      // The browser delivers the two contacts in separate events. Wait for
      // both to travel together before choosing tilt over pinch or rotation.
      if(!g.kind&&da*db>0&&Math.min(Math.abs(da),Math.abs(db))>6&&
        Math.abs(vertical)>Math.abs(next.x-a.x)*1.3&&Math.abs(next.span-a.span)<a.span*.13&&Math.abs(angle)<.16)
        g.kind='tilt';
      if(!g.kind&&(Math.abs(next.span-a.span)>a.span*.14||Math.abs(angle)>.18)&&
        (da*db<0||Math.abs(next.x-a.x)>Math.abs(vertical)||Math.abs(vertical)<4))g.kind='map';
      if(g.kind==='tilt'){
        camera.yaw=g.yaw;flight.tilt=clamp(g.pitch-vertical*.004,-1.54,-.42);
        flight.distance=g.distance;flight.x=g.x;flight.z=g.z;place();
      }else{
        camera.yaw=g.yaw-(Math.abs(angle)>.045?angle:0);
        flight.distance=g.distance*a.span/next.span;
        flight.tilt=g.tilt;place();
        anchor(g.point,next.x,next.y);
      }
    }else if(flight&&!flight.orbit){
      anchor(held,e.clientX,e.clientY);
      // Rebase at the boundary so reversing direction takes effect immediately.
      if(flight.x===-183||flight.z===-183||flight.x===199||flight.z===199)held=hit(e.clientX,e.clientY);
    }else if(flight)look(dx*.005,-dy*.005);
    else look(-dx*.005,dy*.005);
  };
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001),e.clientX,e.clientY);};
  canvas.onkeydown=e=>{
    const steps={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(Object.hasOwn(steps,e.key)){
      e.preventDefault();
      const [x,y]=steps[e.key];
      if(flight&&!flight.orbit&&!e.shiftKey)pan(32*x,32*y);
      else look(x*.1,-y*.08);
    }
    if(e.key==='Home'&&flight){e.preventDefault();view('aerial');}
    if(['+','=','-'].includes(e.key)){e.preventDefault();zoom(e.key==='-'?1/1.16:1.16);}
  };
  // Campaign destinations share the aerial camera and preserve the originating sheet.
  if(campaign&&!story){
    const targets=[...campaign.proposals.filter(p=>p.status==='open'),...liveProjects(campaign).reverse()]
      .filter(p=>projectPlots(p,campaign).length);
    if(targets.length){
      const row=document.createElement('section'),select=document.createElement('select');
      row.className='sky';
      select.setAttribute('aria-label','Visit a project');
      select.add(new Option('Visit a project…',''));
      targets.forEach((p,i)=>{
        const phase=campaign.pending.includes(p)?'Construction':campaign.built.includes(p)?'Built':'Proposed';
        select.add(new Option(phase+' · '+p.title,String(i)));
      });
      row.append(select);
      dialog.querySelector('#renderTools').before(row);
      destination=select;
      select.onchange=()=>{
        const chosen=select.value;
        view('aerial');
        select.value=chosen;
        if(!select.value)return;
        const plots=projectPlots(targets[Number(select.value)],campaign);
        const axis=i=>plots.map(p=>(p[i]-11)*16);
        const mid=a=>(Math.min(...a)+Math.max(...a))/2;
        const span=a=>Math.max(...a)-Math.min(...a);
        Object.assign(flight,{x:mid(axis(0)),z:mid(axis(1)),distance:55+1.6*Math.max(span(axis(0)),span(axis(1))),tilt:-1.06});
        place();
      };
      const index=targets.indexOf(requested);
      if(index>=0){select.value=String(index);select.onchange();}
    }
  }
  // Two bounded resolution steps for sustained slow animation. Keep the HUD
  // and paused inspection at full resolution, and reset the budget on re-entry.
  const daylight=dialog.querySelector('[data-time]'),clock=dialog.querySelector('output');
  const weather=dialog.querySelector('[data-rain]');
  let minute=14*60,rain=false,lastMinute=-1;
  daylight.onchange=()=>{
    if(daylight.value!=='cycle')minute=Number(daylight.value)*60;
    else if(paused)setPause(false);
    dirty=true;
  };
  activate(weather,()=>{
    rain=!rain;
    weather.setAttribute('aria-checked',String(rain));dirty=true;
  });
  function updateLight(dt){
    // One simulated day in four minutes. Quantize lighting changes so the
    // static scene can still be reused between clock ticks.
    if(!paused&&daylight.value==='cycle')minute=(minute+dt*6)%1440;
    const tick=Math.floor(minute/5)*5;
    if(tick!==lastMinute){
      const h=Math.floor(tick/60);
      clock.textContent=(h%12||12)+':'+String(tick%60).padStart(2,'0')+(h<12?' AM':' PM');
      lastMinute=tick;
    }
    return tick/60;
  }
  const graphics=dialog.querySelector('[data-graphics]'),tools=dialog.querySelector('.tools');
  const preset=tools.querySelector('select'),stats=tools.querySelector('[data-stats]');
  const metrics=dialog.querySelector('[data-metrics]');
  let tier=2,quality=1,slow=0,fast=0,frames=0,since=0,rate='';
  function resetSample(){
    frames=since=slow=fast=0;rate='Measuring…';dirty=true;
  }
  activate(graphics,()=>{
    tools.hidden=!tools.hidden;
    graphics.setAttribute('aria-expanded',String(!tools.hidden));
    resetSample();
  });
  preset.onchange=()=>{
    tier=Number(preset.value);quality=1;resetSample();
  };
  activate(stats,()=>{
    metrics.hidden=!metrics.hidden;
    stats.setAttribute('aria-checked',String(!metrics.hidden));
    resetSample();
  });
  function report(now,counts){
    if(metrics.hidden)return;
    if(paused){rate='Paused';since=frames=0;}
    else if(!since){since=now;frames=0;rate='Measuring…';}
    else if(now-since>=750){
      frames++;
      const ms=(now-since)/frames;
      rate=(1000/ms).toFixed(1)+' FPS · '+ms.toFixed(1)+' ms';
      since=now;frames=0;
    }else{frames++;if(!dirty)return;}
    metrics.style.top=canvas.offsetTop+8+'px';metrics.style.left=canvas.offsetLeft+8+'px';
    metrics.textContent=rate+' · '+canvas.width+' × '+canvas.height+'\n'+
      counts.triangles.toLocaleString('en-US')+' triangles · '+counts.calls+' draws · ~'+counts.mib+' MiB';
  }
  let seasonIndex=-1;
  if(story){
    let layout=campaign?.tycoon?.layout;
    function center(key){
      if(layout){
        const site=layout[key];
        return site?{x:(site[0]-11)*16,z:(site[1]-11)*16}:null;
      }
      const plots=ENGINE.SITES[key];
      if(!plots?.length)return null;
      const axis=i=>plots.reduce((v,p)=>v+(p[i]-11)*16,0)/plots.length;
      return {x:axis(0),z:axis(1)};
    }
    function focusSite(key,floors){
      view('aerial');
      const target=center(key);
      if(layout){
        // Frame the street above the sheet. Aim across Main Street towards
        // the front door, including when the alternative layout swaps sides.
        const r=canvas.getBoundingClientRect(),point=target??{x:-20,z:4};
        const fraction=floors ? .32+floors*.008 : !target ? .42 : key==='mill' ? .28 : key==='cinema' ? .31 : .292;
        const tilt=floors?-.77:!target?-1.09:key==='park'||key==='street'?-1.06:-.84;
        camera.yaw=target?(point.z>0?Math.PI:0)-(floors?.37:.23):-.07;
        camera.fov=1.56;
        // Allow space above the tallest tier and keep Main Street in view.
        const span=floors?({mill:48,street:43,shop:28}[key]+floors*2.6):{mill:60,street:46,cinema:44,shop:36,park:31}[key]||136;
        const scale=Math.min(r.width,r.height*(target ? .48 : .61))/span;
        const distance=r.height*(camera.fov+(1-2*fraction)/Math.tan(tilt))/(2*scale);
        Object.assign(flight,point,{distance,tilt});
        place();
        anchor(point,r.left+r.width/2,r.top+r.height*fraction);
        return;
      }
      if(!target)return;
      Object.assign(flight,target,{distance:82,tilt:-1.01});
      place();
      const r=canvas.getBoundingClientRect();
      if(r.height)anchor(target,r.left+r.width/2,r.top+r.height*.32);
    }
    // Match the forward, right and up basis in the vertex shader.
    function project(key){
      const target=center(key);
      if(!target||stopped||dialog.dataset.fallback)return null;
      const {x,y,z,yaw,pitch,fov}=camera,w=canvas.clientWidth,h=canvas.clientHeight;
      const dx=target.x-x,dz=target.z-z,dy=scene.elevation(target.x,target.z)-y-(flight?0:scene.elevation(x,z));
      const s=Math.sin(yaw),c=Math.cos(yaw),along=dx*s-dz*c;
      const depth=along*Math.cos(pitch)+dy*Math.sin(pitch);
      if(!w||!h||depth<.1||depth>910)return null;
      const scale=h*fov/(2*depth);
      const u=w/2+scale*(dx*c+dz*s),v=h/2-scale*(dy*Math.cos(pitch)-along*Math.sin(pitch));
      return u>=0&&u<=w&&v>=0&&v<=h?[u,v]:null;
    }
    function refresh(next){
      if(stopped||dialog.dataset.fallback)return;
      try{
        if(next.tycoon&&scene.updateTycoon){
          if(scene.updateTycoon(next.tycoon))render.replaceScene(scene);
        }else{
          scene=district(null,next);
          render.replaceScene(scene);
        }
        layout=next.tycoon?.layout;
        dirty=true;
      }catch(error){console.warn(error);fallback();}
    }
    function season(index){
      seasonIndex=index;
      minute=[10,13,17,15][index]*60;
      dirty=true;
    }
    season(story.season??0);
    focusSite(story.site);
    mount({focus:focusSite,project,refresh,season,walk:view,zoom});
  }
  let last=0,time=0,width=0,height=0,fence;
  function tick(now){
    if(stopped)return;
    // Skip animation frames when a slow GPU still has work queued.
    if(fence){
      if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
        raf=requestAnimationFrame(tick);return;
      }
      gl.deleteSync(fence);fence=null;
    }
    const dt=Math.min(.1,(now-last)/1000);
    if(!document.hidden&&(dirty||width!==canvas.clientWidth||height!==canvas.clientHeight||((move||!paused)&&dt>=.015))){
      width=canvas.clientWidth;height=canvas.clientHeight;
      if(move)advance(move*dt*(flight?8:3));
      if(!paused)time+=dt;
      // Sustained pressure lowers internal resolution. Recover gradually
      // after a stable interval to avoid reallocating targets on small spikes.
      if(!paused){
        slow=dt>.039?slow+1:Math.max(0,slow-2);
        fast=dt<.023?fast+1:0;
        if(slow>=18){quality=Math.max(.64,quality-.18);slow=fast=0;}
        if(fast>=180){quality=Math.min(1,quality+.18);fast=slow=0;}
      }
      const eye=flight?camera:{...camera,y:camera.y+scene.elevation(camera.x,camera.z)};
      const hour=updateLight(dt);
      let counts;
      try{counts=render(eye,time,paused?1:quality,hour,rain,tier,seasonIndex);}
      catch(error){console.warn(error);return fallback();}
      if(counts)report(now,counts);
      dialog.dataset.tier=preset.value;
      const skyState=hour+'/'+rain;
      if(dialog.dataset.sky!==skyState)dialog.dataset.sky=skyState;
      fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);dirty=false;last=now;dialog.dataset.ready='true';
    }
    raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
};
})();
