// Millbrooke • Riverwalk. A self-contained visual study, independent of town state.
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
function surfaces(gl,footprints){
  const size=256,canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  let seed=19;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const type=gl.TEXTURE_2D_ARRAY;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(type,gl.createTexture());
  gl.texStorage3D(type,9,gl.RGBA8,size,size,31);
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
  rect(0,0,size,size,'#958563');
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
  rect(0,0,size,size,'#fff');
  for(const {x,z,halfWidth:w,halfDepth:d} of footprints){
    for(const pad of [3,1.75,.6]){
      rect(128+(x-w-pad)/2,128+(z-d-pad)/2,w+pad,d+pad,'#15191924');
    }
  }
  layer(23);
  rect(0,0,size,size,'#546757');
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
  rect(0,0,size,size,'#babcad');
  for(let i=0;i<18000;i++){
    const x=rand()*size,y=rand()*size;
    const dx=rand()*3-1,dy=2+rand()*5;
    ctx.strokeStyle=rand()<.47?'#49543573':'#fcffda9e';
    ctx.lineWidth=.6+rand()*1.25;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y-dy);ctx.stroke();
  }
  layer(4);
  // Bark chips and dry leaves for planted beds.
  rect(0,0,size,size,'#896c53');
  for(let i=0;i<5500;i++){
    ctx.fillStyle=['#49392e','#bc9066','#684237','#543b29'][i%4];
    ctx.beginPath();
    ctx.ellipse(rand()*256,rand()*256,1+rand()*4,1,rand()*Math.PI,0,6.29);
    ctx.fill();
  }
  layer(28);
  // Vertical fissures and lighter ridges in the bark.
  rect(0,0,size,size,'#d0c6b9');
  for(let i=0;i<1450;i++){
    const x=rand()*size,y=rand()*size;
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
  gl.activeTexture(gl.TEXTURE0);
}

function district(record){
  // Bake the streets into one static buffer. Coordinates are in metres, Y up.
  let data=[],seed=312;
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
  function spray(x,y,z,r,angle,layer,tint=0xffffff){
    const u=Math.cos(angle)*r,v=Math.sin(angle)*r;
    const a=[x-u,y,z-v],b=[x+u,y,z+v],c=[x+u,y+2*r,z+v],d=[x-u,y+2*r,z-v];
    tri(a,b,c,tint,layer,[[0,1],[1,1],[1,0]]);
    tri(c,d,a,tint,layer,[[1,0],[0,0],[0,1]]);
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
      for(let k=0;k<3;k++){
        const root=i=>ring(i*2*Math.PI/3+a,base+(i===1?.21:0),.103);
        tri(root(k),root((k+1)%3),tip,0x664936,29);
      }
      cluster(u,h,v,a+1.571,r*.93,r*.78,r*.22);
      cluster(u,h+.14*r,v,a+.16,r*.68,r*.5,r*.66);
    }
    for(let i=0;i<3;i++)
      cluster(x,2.3+r*1.48,z,phase+i*2.094,r*.92,r*.71,r*.48);
    record?.('crown',x,z,r*3.5,r*3.5);
  }
  const stone=0xddd2bd,metal=0x30434b,road=0x555960,paint=0xf4edd6;
  /*VALLEY*/
  /*CAMPUS*/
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
  let facadeStart;
  function building(x,z,side,house,id,corner){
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
      const porchFront=z+5.69,curb=z+9.64;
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
        box(gableX,3.06,z+4.21,2*half,h-3.06,.92,plaster);
        box(gableX,h,z+4.21,2*half,.3,.92,timber);
        frontGable(gableX,eave,front,half,rise*.72,z+.3,plaster,0,eaves,timber);
        box(gableX,eave,front+.026,.17,rise*.7,.09,timber);
        for(const s of [-1,1]){
          const u=gableX+s*.75;
          box(u,eave,front+.026,.14,rise*.39,.09,timber);
          quad([gableX,eave+.12,front+.083],[gableX,eave+.28,front+.083],
            [u,eave+rise*.39,front+.083],[u,eave+rise*.39-.16,front+.083],timber);
        }
        frontGable(x,2.74,z+5.66,1.39,.82,z+3.95,plaster,0,eaves,timber);
        for(const s of [-1,1])box(x+s*1.18,.24,z+5.46,.28,2.5,.29,timber);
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
      }
      sideGarden(x,z,id);
      // Side yards leave a continuous path from the front door to the walk.
      if(id%3!==1){
        box(x+5.87,-.12,z+3.32,3.1,.145,12.64,0xbfb5a4,0,true);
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
        for(let j=-8;j<=8;j++)box(x+j*.61,h-.36,face+s*.18,.14,.24,.26,stone);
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
          const wx=x+w*u,wy=j*3.2+.82;
          const projected=s===side&&wx!==x&&wx===bayX;
          const front=face+(projected?(j===0?.62:.73):0),frame=tudor?trim:stone;
          box(wx,wy,front,1.28,1.83,.18,frame);
          box(wx,wy+.12,front+s*.1,1.04,1.55,.08,random()<.16?0xf3c583:glass);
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
            pane(u,.82+3.2*j,sign*4.04+projection,1.36,1.85,paint);
            pane(u,.97+3.2*j,sign*4.11+projection,1.04,1.55,glass);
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
  function residence(c,x,z,house,id){
    // Author a facade facing local south. Rotate its geometry, normals, and
    // collision bounds together, independently of the map camera.
    let facing=!house?(c.y<11?0:2):directions.findIndex(([a,b])=>roadAt(c.x+a,c.y+b));
    // The corner parcel southwest of the cul-de-sac reaches its end walk.
    const corner=facing<0;
    if(corner){
      facing=2;
      box(x+5.235,-.12,z-8.81,8.81,.26,1.66,stone,0,true);
      flush(x,z,'lot');
    }
    const [sn,cs]=directions[facing];
    const origin=house?-39:-11,shift=house?0:2.4;
    const worldPoint=(u,v)=>[x+cs*u+sn*(v-origin+shift),z-sn*u+cs*(v-origin+shift)];
    const start=footprints.length,report=record;
    if(report)record=(kind,u,v,w,d)=>report(kind,...worldPoint(u,v),sn?d:w,sn?w:d);
    building(0,origin,1,house,id,corner);
    if(!house)box(0,-.05,origin+6.26,15.96,.19,1.96,stone,0,true);
    record=report;
    for(let j=start;j<footprints.length;j++){
      const f=footprints[j];
      [f.x,f.z]=worldPoint(f.x,f.z);
      if(sn)[f.halfWidth,f.halfDepth]=[f.halfDepth,f.halfWidth];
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
  collegeGrounds();
  flush(0,0);
  seed=districtSeed;
  for(const c of map.grid){
    const x=world(c.x),z=world(c.y),kind=c.b?.type;
    if(kind==='college'||kind==='quad')continue;
    if(c.y===13&&(c.x===11||c.x===12))continue; // Landscaped recess yard.
    if(c.road){
      street(c,x,z);
      if(c.y===11&&c.x>=5&&c.x<=15&&!roadAt(c.x,c.y-1)&&!roadAt(c.x,c.y+1)){
        lamp(x+3,-4.46);lamp(x-3,4.46);
      }
    }else if(kind){
      const id=counts[kind]||0;
      counts[kind]=id+1;
      if(kind==='house'||kind==='shop'){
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
  // A distant full-screen triangle fills only uncovered sky. The static
  // cache includes it, so walking actors never trigger cloud generation.
  tri([-1,-1,0],[3,-1,0],[-1,3,0],0xffffff,-1);
  flush(0,0,'sky');
  const waterFirst=used/12;
  water();
  const waterCount=data.length/12;
  flush(0,0,'water');
  const town=packed.subarray(0,used);
  // Coordinates run from rear to front along u. The same body can park
  // perpendicular to the street or drive in either lane.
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
        block(.81,.96,a*.985,.21,.13,.23,color);
        block(.11,.785,a*.926,.22,.042,.037,stone);
      }
    }
    if(pickup)block(-1.45,.88,0,1.64,.04,1.6,metal);
    block(end,.47,0,.055,.3,.79,0x262d30);
    block(-end,.42,0,.07,.18,.41,paint);
    block(0,.023,0,end*1.88,0,1.79,0x363639);
  }
  // Build the bodywork once. Only horizontal positions change in traffic.
  const circuit=promenade.reduce((sum,row)=>sum+row[4],0);
  function student(t,id,dir){
    let distance=(id*circuit/9+dir*t*1.13%circuit+circuit)%circuit;
    for(const [x,z,u,v,length] of promenade){
      if(distance<=length){
        const a=(u-x)/length,b=(v-z)/length;
        return [x+a*distance-b*dir*.51,z+b*distance+a*dir*.51,a,b];
      }
      distance-=length;
    }
    return [promenade[0][0],promenade[0][1],1,0];
  }
  const traffic=new Map();
  let mobileData=new Float32Array(256*1024);
  function actors(t,eyeX,eyeY,eyeZ){
    let offset=0;
    for(let i=0;i<16;i++){
      const s=i%2?1:-1,x=s*((t*(i<10?6:10)+i*43+158)%440-220),z=s*1.92+(i<10?0:144);
      const close=(eyeX-x)**2+eyeY**2+(eyeZ-z)**2<42**2;
      const key=i+(close?16:0);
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
    data=[];
    // Tapered rings connect at the walking joints. Phase offsets keep neighbours out of sync.
    for(let i=0;i<35;i++){
      const direction=i%2?1:-1;
      const [x,z,tx,tz]=i<26?[direction*((i*17+t*1.18)%130-65),[4.98,-5.2,5.7,-5.75][i%4],1,0]:student(t,i-26,direction);
      const y=i>=26?-.06:Math.abs(x+32)<4||(z<0&&Math.abs(x-48)<4) ? .03 : .16;
      const phase=t*5.7+i,sway=Math.sin(phase),bob=.034*Math.abs(sway);
      const skin=[0xbd8158,0x754835,0xe4b792][i%3],hair=[0x483328,0x201a18,0x794631,0xc29456][i%4];
      const coat=[0x973e32,0x32616a,0xd79132,0xe7d8bd,0x3c5748][i%5];
      if((eyeX-x)**2+eyeY**2+(eyeZ-z)**2>24**2){
        box(x,y+.78,z,.28,.67,.42,coat);
        box(x,y+1.45,z,.22,.28,.21,skin);
        box(x,y+1.67,z,.24,.1,.24,hair);
        for(const a of [-1,1])box(x+.11*a*sway,y,z+.1*a,.13,.8,.135,metal);
        continue;
      }
      const personStart=data.length;
      function section(a,b,ra,rb,col){
        const ring=(p,r)=>[[1,0],[.55,1],[-.55,1],[-1,0],[-.55,-1],[.55,-1]].map(([u,v])=>
          [x+p[0]+u*r[0],y+p[1],z+p[2]+v*r[1]]);
        const lower=ring(a,ra),upper=ring(b,rb);
        for(let j=0;j<6;j++){
          const k=(j+1)%6;
          quad(lower[j],upper[j],upper[k],lower[k],col);
        }
      }
      const hip=[0,.84+bob,0],shoulder=[.03*direction,1.4+bob,0];
      section(hip,shoulder,[.16,.165],[.13,.2],coat);
      section(shoulder,[.04*direction,1.49+bob,0],[.13,.2],[.075,.084],coat);
      const head=[.06*direction,1.67+bob,0];
      section([.04*direction,1.49+bob,0],head,[.085,.072],[.134,.106],skin);
      section(head,[.03*direction,1.79+bob,0],[.144,.118],[.001,.001],hair);
      for(const a of [-1,1]){
        const stride=a*sway,ankle=[stride*.29,.07+.12*Math.max(0,-a*direction*Math.cos(phase)),a*.088];
        const knee=[stride*.14+.079*direction,.45+bob,a*.09];
        section(ankle,knee,[.052,.049],[.07,.068],metal);
        section(knee,[0,.88+bob,a*.083],[.07,.068],[.107,.09],metal);
        box(x+ankle[0]+.044*direction,y+ankle[1]-.066,z+ankle[2],.217,.089,.113,0x312821);
        const elbow=[-stride*.13,1.09+bob,a*.233];
        section(elbow,[.03*direction,1.4+bob,a*.175],[.06,.051],[.087,.073],coat);
        section([.07*direction-stride*.24,.82+bob,a*.232],elbow,[.04,.042],[.055,.053],skin);
      }
      if(i>=26)for(let j=personStart;j<data.length;j+=12){
        const dx=data[j]-x,dz=data[j+2]-z,nx=data[j+3],nz=data[j+5];
        data[j]=x+tx*dx-tz*dz;data[j+2]=z+tz*dx+tx*dz;
        data[j+3]=tx*nx-tz*nz;data[j+5]=tz*nx+tx*nz;
      }
    }
    if(offset+data.length>mobileData.length){
      const larger=new Float32Array(offset+data.length);
      larger.set(mobileData);mobileData=larger;
    }
    mobileData.set(data,offset);
    return mobileData.subarray(0,offset+data.length);
  }
  return {town,actors,footprints,groups,creek,waterFirst,waterCount};
}

function renderer(canvas,gl,scene){
  // Orthographic light pass and perspective camera share a world-space basis.
  const program=gl.createProgram();
  function shader(type,source){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+source);
    gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);gl.deleteShader(sh);
  }
  shader(gl.VERTEX_SHADER,`
    layout(location=0) in vec3 pos;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec3 color;
    layout(location=3) in vec3 surface;
    out vec3 texCoord,ray,wall;
    uniform vec3 eye,forward,rightward;
    uniform vec2 scale;
    uniform bool depthPass;
    out vec3 lightPos,albedo;
    out float distanceToEye,diffuse;
    void main(){
      if(surface.z<0.){
        gl_Position=vec4(pos.xy,.999999,1.);
        vec2 uv=pos.xy/scale;
        ray=forward+uv.x*rightward+uv.y*cross(rightward,forward);
        texCoord=surface;
        return;
      }
      vec3 sun=normalize(vec3(-.64,1.,.52));
      vec3 r=normalize(cross(sun,vec3(0,1,0)));
      lightPos=vec3(dot(pos,r),dot(pos,cross(r,sun)),-dot(pos,sun))/132.;
      vec3 p=pos-eye;
      float d=dot(p,forward);
      // Preserve centimetre-scale separation between paving and grass from
      // across town. The aerial camera always clears the tallest roof.
      float nearPlane=eye.y>=25. ? 2. : .1;
      float farPlane=910.;
      float clip=((farPlane+nearPlane)*d-2.*farPlane*nearPlane)/(farPlane-nearPlane);
      gl_Position=depthPass?vec4(lightPos,1.):vec4(vec2(dot(p,rightward),dot(p,cross(rightward,forward)))*scale,clip,d);
      distanceToEye=d;ray=p;wall=normal;
      diffuse=max(0.,dot(normal,sun));
      albedo=color;texCoord=surface;
    }`);
  shader(gl.FRAGMENT_SHADER,`
    in vec3 lightPos,albedo;
    uniform vec3 eye;
    in vec3 texCoord,ray,wall;
    uniform highp sampler2DArray materials;
    uniform float seconds;
    in float distanceToEye,diffuse;
    uniform highp sampler2DShadow shadows;
    uniform bool depthPass;
    out vec4 pixel;
    vec3 skyColor(vec3 dir){
      float up=max(.0,dir.y);
      vec2 air=dir.xz/(up+.18);
      vec3 base=mix(vec3(.93,.91,.84),vec3(.24,.52,.78),pow(up,.52));
      float glow=max(.0,dot(dir,normalize(vec3(-.64,1.,.52))));
      vec2 clouds=air*vec2(.28,.41)+vec2(.13,.32);
      float vapor=texture(materials,vec3(clouds,27.)).r*.71
                 +texture(materials,vec3(clouds*2.6,27.)).b*.22
                 +texture(materials,vec3(clouds*7.4,27.)).r*.07;
      float density=smoothstep(.505,.76,vapor)*smoothstep(.01,.21,up);
      vec3 cloud=mix(vec3(.76,.81,.85),vec3(1.,.99,.93),smoothstep(.52,.65,vapor));
      return mix(base,cloud,density*.88)+vec3(1.,.85,.62)*(.16*pow(glow,9.)+.46*pow(glow,350.));
    }
    void main(){
      if(texCoord.z<0.){pixel=vec4(skyColor(normalize(ray)),1.);return;}
      bool leaf=abs(texCoord.z-30.)<.5||(texCoord.z>15.5&&texCoord.z<17.5)||abs(texCoord.z-22.)<.5;
      vec4 foliage=vec4(0.);
      if(leaf){
        foliage=texture(materials,texCoord);
        // A coarse mip at a grazing angle can fill the corners of a leaf
        // cluster. Preserve its outer contour in both light and color passes.
        if(foliage.a<.44||(texCoord.z>29.5&&length(texCoord.xy-.5)>.49))discard;
      }
      if(depthPass){pixel=vec4(1.);return;}
      vec3 uv=lightPos*.5+.5;
      float shade=1.;
      if(all(lessThan(abs(lightPos),vec3(1.)))){
        shade=.04;
        float bias=.00092+.00135*(1.-diffuse);
        for(int i=0;i<9;i++){
          vec2 offset=(vec2(i%3,i/3)-1.)/2048.;
          shade+=texture(shadows,vec3(uv.xy+offset,uv.z-bias))*(.96/9.);
        }
      }
      vec3 world=eye+ray;
      // Fade at the light frustum boundary. Keep soft contact near walls
      // and trunks even where the sun shadow map ends.
      float edge=max(max(abs(lightPos.x),abs(lightPos.y)),abs(lightPos.z));
      shade=mix(shade,1.,smoothstep(.84,1.,edge));
      vec3 ambient=mix(vec3(.46,.45,.42),vec3(.54,.625,.74),wall.y*.5+.5);
      vec3 sun=vec3(.81,.656,.425);
      vec3 lit=albedo*(ambient+sun*diffuse*shade);
      if(leaf){
        float tip=1.-texCoord.y;
        float canopy=abs(texCoord.z-30.)<.5?1.:0.;
        float backlight=max(0.,dot(normalize(ray),normalize(vec3(-.64,1.,.52))));
        lit=albedo*foliage.rgb/max(.64,foliage.a)*(.47+.24*tip+.38*shade);
        lit*=1.+canopy*(.29*abs(dot(wall,normalize(vec3(-.64,1.,.52))))-.08);
        lit+=vec3(.13,.105,.022)*backlight*shade;
      }else if(abs(texCoord.z-19.)<.5||abs(texCoord.z-7.)<.5){
        // Approximate the opposite streetscape at a fixed optical depth.
        // Parallax tracks the viewer without drawing a second scene.
        vec3 view=normalize(ray),reflection=reflect(view,wall);
        float facing=abs(dot(view,wall));
        float fresnel=pow(1.-min(facing,1.),3.);
        vec3 reflected=world+reflection*(18./max(.38,facing));
        float u=dot(reflected.xz,vec2(wall.z,-wall.x));
        vec2 sampleUV=vec2(u,reflected.y);
        vec3 canopy=texture(materials,vec3(sampleUV/22.,27.)).rgb;
        float roof=3.+5.*textureLod(materials,vec3(vec2(floor(u/8.)+.5,25.5)/256.,27.),0.).g;
        float foliage=3.+canopy.r*6.+canopy.b*2.;
        float line=max(roof,foliage);
        vec3 buildings=vec3(.22,.23,.235)+.09*canopy.r;
        vec3 trees=mix(vec3(.11,.18,.13),vec3(.28,.36,.21),canopy.b);
        vec3 beyond=mix(buildings,trees,smoothstep(roof-.2,roof+.3,foliage));
        beyond=mix(vec3(.27,.26,.235),beyond,smoothstep(-.5,.5,reflected.y));
        vec3 sky=skyColor(reflection)*vec3(.8,.92,.98);
        vec3 scene=mix(beyond,sky,smoothstep(line-.38,line+.38,reflected.y));
        vec3 interior=texCoord.z>18.5?vec3(.083,.119,.138):texture(materials,texCoord).rgb;
        if(texCoord.z>18.5&&albedo.r>.8)interior=albedo*.69;
        float grime=texture(materials,vec3(texCoord.xy*1.7,27.)).r;
        lit=mix(interior,scene,.31+.55*fresnel+.065*grime);
        lit+=vec3(.026,.031,.035)*shade;
      }else if(texCoord.z>.5){
        vec3 coord=texCoord;
        if(abs(coord.z-6.)<.5)coord.xy+=vec2(seconds*.025,.014*sin(coord.x*22.+seconds));
        vec3 detail=texture(materials,coord).rgb;
        if(abs(coord.z-28.)<.5)lit=detail*(.59+.41*shade);
        else if(abs(coord.z-25.)<.5)lit=detail*(.82+.18*shade);
        else if(coord.z>19.5)lit*=detail*1.12;
        else if(coord.z>17.5)lit=detail*albedo*(.83+.25*shade);
        else if(coord.z>6.5)lit=detail*(.86+.14*shade);
        else if(abs(coord.z-6.)<.5){
          vec3 direction=normalize(ray);
          float ripple=detail.r-.84;
          vec3 reflection=mix(vec3(.25,.33,.36),vec3(.72,.82,.87),smoothstep(.14,.38,-direction.y+ripple));
          lit=mix(vec3(.055,.315,.35),reflection,pow(1.-abs(direction.y),3.))+.16*ripple;
          lit+=vec3(1.,.88,.64)*smoothstep(.91,1.,dot(direction,normalize(vec3(.66,-.24,.72)))+ripple*.26);
        }
        else if(coord.z<1.5){
          // Resolve recessed courses even when the texture mip blends
          // brick and mortar. Let the joint converge to its area at distance.
          vec2 courses=coord.xy*vec2(5.,16.);
          vec2 footprint=max(fwidth(courses),vec2(.001));
          courses.x+=.5*mod(floor(courses.y),2.);
          vec2 gap=abs(fract(courses)-.5);
          vec2 joint=smoothstep(vec2(.482,.445)-footprint*.5,vec2(.482,.445)+footprint*.5,gap);
          joint=mix(joint,vec2(.036,.11),smoothstep(.28,.96,footprint));
          float mortar=1.-(1.-joint.x)*(1.-joint.y);
          lit=mix(lit*detail*1.13,vec3(.68,.62,.53)*(.66+.34*shade),mortar*.74);
        }else lit*=detail*1.075;
      }
      if(world.y<.38&&max(abs(world.x),abs(world.z))<248.){
        float contact=textureLod(materials,vec3(world.xz/512.+.5,23.),.35).r;
        lit*=mix(contact,1.,smoothstep(.07,.38,world.y));
      }
      if(abs(texCoord.z-5.)<.5){
        vec3 wear=texture(materials,vec3(world.xz/17.,27.)).rgb;
        vec2 axes=abs(mod(world.xz+8.,16.)-8.);
        float track=min(axes.x,axes.y);
        float tire=(1.-smoothstep(.12,.47,abs(abs(track-2.)-.85)))*smoothstep(3.2,4.6,max(axes.x,axes.y));
        lit*=.79+.24*wear.r+.08*wear.b-.062*tire;
      }
      if(abs(texCoord.z-3.)<.5){
        vec2 tile=floor(texCoord.xy);
        vec2 f=abs(fract(texCoord.xy)-.5);
        float stain=texture(materials,vec3(world.xz*.196,27.)).r;
        float slab=textureLod(materials,vec3((tile+.5)/256.,27.),0.).g;
        float joint=smoothstep(.395,.5,max(f.x,f.y));
        float fade=1.-smoothstep(9.,39.,distanceToEye);
        lit*=vec3(.91,.938,.966)*(.88+.19*stain+fade*(.09*(slab-.5)-.053*joint));
      }
      if(abs(texCoord.z-1.)<.5||abs(texCoord.z-2.)<.5||abs(texCoord.z-26.)<.5){
        lit*=.77+.23*smoothstep(.03,1.55,world.y);
        // Anchor weathering in world space across gables and wall sections.
        vec2 wallUV=vec2(world.x+world.z,world.y);
        vec3 age=texture(materials,vec3(wallUV/8.,27.)).rgb;
        float runoff=texture(materials,vec3(wallUV*vec2(.43,.065),27.)).r;
        float damp=(1.-smoothstep(.16,1.1+age.b,world.y))*smoothstep(.31,.69,runoff);
        lit*=.9+.17*age.r+.065*(runoff-.5);
        lit=mix(lit,lit*vec3(.68,.75,.67),damp*.64);
        if(abs(texCoord.z-2.)>.5){
          float chip=texture(materials,vec3(wallUV*.61,27.)).g;
          lit*=1.+.115*(chip-.5);
        }
      }
      if(abs(texCoord.z-4.)<.5){
        vec3 field=texture(materials,vec3(world.xz/41.,27.)).rgb;
        float clump=texture(materials,vec3(world.xz/6.7,27.)).b;
        float dry=smoothstep(.29,.71,.57*field.r+.27*field.b+.16*clump);
        vec3 lawn=mix(vec3(.79,.84,.86),vec3(1.025,.953,.88),dry);
        lit*=lawn*(1.01+.134*clump);
      }
      vec3 haze=mix(lit,vec3(.84,.875,.88),smoothstep(65.,710.,distanceToEye)*.62);
      pixel=vec4(mix(haze,vec3(.82,.89,.92),smoothstep(500.,880.,distanceToEye)),1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform=name=>gl.getUniformLocation(program,name);
  const pass=uniform('depthPass'),eye=uniform('eye'),forward=uniform('forward'),right=uniform('rightward'),scale=uniform('scale');
  const seconds=uniform('seconds');
  surfaces(gl,scene.footprints);
  gl.uniform1i(uniform('materials'),1);
  gl.enable(gl.DEPTH_TEST);
  const {town,actors}=scene,fixed=gl.createBuffer(),mobile=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,fixed);
  gl.bufferData(gl.ARRAY_BUFFER,town,gl.STATIC_DRAW);
  function draw(buffer,count,visible,offset=0){
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(let i=0;i<4;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12);
    }
    if(!visible){gl.drawArrays(gl.TRIANGLES,offset,count/12);return;}
    let first=0,end=0;
    for(const g of scene.groups){
      if(!visible(g))continue;
      if(g.first!==end){
        if(end>first)gl.drawArrays(gl.TRIANGLES,first,end-first);
        first=g.first;
      }
      end=g.first+g.count;
    }
    if(end>first)gl.drawArrays(gl.TRIANGLES,first,end-first);
  }
  const texture=gl.createTexture(),fb=gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);
  for(const field of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,field,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,texture,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow target unavailable');
  gl.bindTexture(gl.TEXTURE_2D,null);
  gl.uniform1i(pass,1);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);
  draw(fixed,town.length,g=>g.mode!=='far'&&g.mode!=='water'&&g.mode!=='sky');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.uniform1i(pass,0);
  gl.clearColor(0,0,0,0);
  // Preserve both color and depth so a walker can pass behind a cached tree.
  // Use matching renderbuffers for depth copies across browser implementations.
  function target(){
    const framebuffer=gl.createFramebuffer(),color=gl.createRenderbuffer(),depth=gl.createRenderbuffer();
    return {framebuffer,resize(w,h){
      gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
      for(const [buffer,format,attachment] of [[color,gl.RGBA8,gl.COLOR_ATTACHMENT0],[depth,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
        gl.bindRenderbuffer(gl.RENDERBUFFER,buffer);
        gl.renderbufferStorage(gl.RENDERBUFFER,format,w,h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachment,gl.RENDERBUFFER,buffer);
      }
      return gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    }};
  }
  const scenery=target(),composite=target();
  let cacheWidth=0,cacheHeight=0,lastView='',cached=false;
  function copy(from,to,w,h,mask){
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,from);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,to);
    gl.blitFramebuffer(0,0,w,h,0,0,w,h,mask,gl.NEAREST);
  }
  return function frame({x,y,z,yaw,pitch,fov},time,quality){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(840000/(w*h)))*quality;
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    const mask=gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT;
    if(width!==cacheWidth||height!==cacheHeight){
      cacheWidth=width;cacheHeight=height;lastView='';
      cached=scenery.resize(width,height)&&composite.resize(width,height);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    gl.viewport(0,0,width,height);
    const c=Math.cos(yaw),s=Math.sin(yaw),k=Math.cos(pitch);
    gl.uniform1f(seconds,time);
    gl.uniform3f(eye,x,y,z);gl.uniform3f(forward,s*k,Math.sin(pitch),-c*k);
    gl.uniform3f(right,c,0,s);gl.uniform2f(scale,fov*h/w,fov);
    const key=[x,y,z,yaw,pitch,fov].join(',');
    if(!cached||key!==lastView){
      lastView=key;
      gl.bindFramebuffer(gl.FRAMEBUFFER,cached?scenery.framebuffer:null);
      gl.clear(mask);
      draw(fixed,town.length,g=>{
        if(g.mode==='water')return false;
        if(g.mode==='always'||g.mode==='sky')return true;
        const dx=g.x-x,dz=g.z-z;
        const depth=(dx*s-dz*c)*k-y*Math.sin(pitch);
        if(depth< -25)return false;
        if(Math.abs(dx*c+dz*s)>Math.max(0,depth+20)*w/(fov*h)+20)return false;
        const near=dx*dx+dz*dz+y*y<72*72;
        return g.mode==='lot'||(g.mode==='near')===near;
      });
    }
    if(cached)copy(scenery.framebuffer,composite.framebuffer,width,height,mask);
    draw(fixed,scene.waterCount*12,null,scene.waterFirst);
    const people=actors(time,x,y,z);
    gl.bindBuffer(gl.ARRAY_BUFFER,mobile);gl.bufferData(gl.ARRAY_BUFFER,people,gl.DYNAMIC_DRAW);
    draw(mobile,people.length);
    if(cached){
      copy(composite.framebuffer,null,width,height,gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
  };
}

launch.onclick=()=>{
  const dialog=document.createElement('dialog');
  dialog.id='riverwalk';
  dialog.style.cssText='margin:auto;width:min(100%,1100px);height:100dvh;max-height:100%;max-width:100%;padding:0;border:0;background:#192824;color:#fff';
  dialog.innerHTML=`<style>
    #riverwalk[open]{display:flex;flex-direction:column}
    #riverwalk::backdrop{background:#15251fee}
    #riverwalk section{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px 10px}
    #riverwalk button,#riverwalk canvas{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
    #riverwalk button{background:#30463f;color:#fff;min-height:44px;min-width:44px;border:1px solid #839c93;border-radius:22px;padding:5px 11px;font:600 14px system-ui;flex:1}
    #riverwalk .places{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
    #riverwalk button[hidden]{display:none}
    #riverwalk button[data-view]{padding-inline:5px}
    #riverwalk button[aria-pressed=true]{background:#f9dfa8;color:#182921}
    #riverwalk canvas{width:100%;min-height:100px;flex:1;touch-action:none;cursor:grab;background:linear-gradient(#80b5dc,#d5e5ea 55%)}
    #riverwalk small{display:block;color:#d1e0d6;font-size:13px}
  </style>
  <section style="padding-top:max(8px,env(safe-area-inset-top))"><div style="flex:auto"><b id="riverTitle">Millbrooke · Pennsylvania</b><small>2027 · Starting town · Read-only</small></div><button data-close style="flex:none">Back</button></section>
  <canvas tabindex="0" aria-label="Millbrooke. Drag to look around, pinch to zoom. Use arrow keys to turn or look up and down."></canvas>
  <small role="status" style="margin:8px 12px 0">Drag to look · Pinch to zoom · Hold to move</small>
  <section class="places"><button data-view="aerial">Aerial</button><button data-view="street">Main St</button><button data-view="park">Old Mill</button><button data-view="homes">Homes</button><button data-view="bridge">Bridge</button><button data-view="campus">College</button><button data-view="school">School</button><button data-view="farms">Farms</button></section>
  <section style="padding-top:0;padding-bottom:max(8px,env(safe-area-inset-bottom))"><button data-move="-1">Reverse</button><button data-move="1">Forward</button><button data-orbit aria-pressed="false">Orbit</button><button data-pause>Pause</button></section>`;
  dialog.setAttribute('aria-labelledby','riverTitle');
  document.body.append(dialog);dialog.showModal();
  const canvas=dialog.querySelector('canvas'),pause=dialog.querySelector('[data-pause]');
  for(const event of ['gesturestart','gesturechange','gestureend'])canvas.addEventListener(event,e=>e.preventDefault(),{passive:false});
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:true});
  let raf,stopped=false;
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    stopped=true;cancelAnimationFrame(raf);dialog.remove();
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    launch.focus({preventScroll:true});
  };
  function fallback(){
    if(stopped)return;
    cancelAnimationFrame(raf);
    dialog.querySelector('[role=status]').textContent='3D is unavailable here. Use Back to return to your planning map.';
    canvas.style.display='none';
    dialog.querySelectorAll('button:not([data-close])').forEach(el=>el.hidden=true);
  }
  if(!gl)return fallback();
  canvas.onwebglcontextlost=fallback;
  let render,scene;
  try{scene=district();render=renderer(canvas,gl,scene);}catch(error){console.warn(error);return fallback();}
  const views={
    aerial:[36,222,166,-.22,-.965,1.28],street:[-33,1.85,5.7,1.23,.16,1.11],
    park:[-84,2.25,6.15,2.54,.303,1.26],homes:[-6,2,78,.84,.145,1.24],
    bridge:[-160,4.4,5.5,1.60,-.21,.96],campus:[89,2.05,-86,.145,.07,1.22],
    school:[-11.8,2.12,55.85,1,.34,1.27],farms:[151,2.6,153,2.72,.03,1.33]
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
  function view(name){
    const [x,y,z,yaw,pitch,fov]=views[name];
    camera={x,y,z,yaw,pitch,fov};
    flight=name==='aerial'?{x:0,z:8,distance:270,orbit:false,tilt:pitch}:null;
    pointers.clear();move=0;
    if(flight)place();
    sync();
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
  // Two bounded resolution steps for sustained slow animation. Keep the HUD
  // and paused inspection at full resolution, and reset the budget on re-entry.
  let quality=1,slow=0;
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
    if(!document.hidden&&(dirty||width!==canvas.clientWidth||height!==canvas.clientHeight||((move||!paused)&&dt>=.032))){
      width=canvas.clientWidth;height=canvas.clientHeight;
      if(move)advance(move*dt*(flight?8:3));
      if(!paused)time+=dt;
      if(!dirty&&!paused&&quality>.7){
        slow=dt>.05?slow+1:Math.max(0,slow-2);
        if(slow>=12){quality=quality===1 ? .82 : .68;slow=0;}
      }
      render(camera,time,paused?1:quality);
      fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);dirty=false;last=now;dialog.dataset.ready='true';
    }
    raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
};
})();
