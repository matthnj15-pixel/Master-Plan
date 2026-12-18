// Millbrooke • Riverwalk. A self-contained visual study, independent of town state.
(()=>{
if(!MP_BUILD.flags.riverwalk)return;
const launch=document.createElement('button');
launch.className='btn';
launch.id='visitRiver';
launch.style.margin='0 12px 12px';
launch.textContent='Explore Riverwalk · 3D';
document.querySelector('.mapcard').append(launch);

// Generated once per visit. Layers share a mip chain and need no external images.
const shops=['SUNRISE BREAD','OLD MILL BOOKS','RIVER ROAST','JUNIPER','THE LANTERN','FIELD & FLOWER','CEDAR GOODS','CORNER DELI'];
function surfaces(gl){
  const size=256,canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  let seed=19;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const type=gl.TEXTURE_2D_ARRAY;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(type,gl.createTexture());
  gl.texStorage3D(type,9,gl.RGBA8,size,size,21);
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
        rect((x+y%2*.5)*51.2,y*16,49.8,14.8,'rgb('+k+','+k+','+k+')');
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
  // The opposite bank is seen as a distant facade, never a playable lot.
  rect(0,0,256,256,'#988479');
  for(let y=0;y<8;y++)for(let x=0;x<7;x++){
    const a=x*36+5,b=y*32+5;
    rect(a,b,23,22,'#ccc2aa');
    rect(a+2,b+2,19,18,rand()<.15?'#e1bf88':'#486173');
    rect(a+2,b+9,19,2,'#b6ad9a');
  }
  layer(18);
  // Staggered courses tile seamlessly over both pitches.
  rect(0,0,256,256,'#858585');
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
    const g=172+Math.floor(rand()*67);
    rect(32*i+16*(j%2),j*16,31,14,'rgb('+g+','+g+','+g+')');
  }
  layer(20);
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
    if(col===0x3d5965)material=19;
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
  function crown(x,y,z,r,h,col){
    const ring=(s,t)=>Array.from({length:7},(_,i)=>[x+r*s*Math.cos(i*.898),y+h*t,z-r*s*Math.sin(i*.898)]);
    const a=ring(.7,0),b=ring(1,.42),c=ring(.56,.84);
    for(let i=0;i<7;i++){
      const j=(i+1)%7;
      quad(a[i],a[j],b[j],b[i],col);quad(b[i],b[j],c[j],c[i],col);
      tri(c[i],c[j],[x,y+h,z],col);tri(a[j],a[i],[x,y-.35,z],col);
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
    if(z<53)footprints.push({x,z,halfWidth:.33,halfDepth:.33});
    record?.("tree",x,z,.36,.36);
    const tint=pick([0xe4f5ce,0xf2f6ae,0xc3e3bb,0xffefaf,0xffcc74]);
    // Tapered trunk and limbs, with clumps at different depths and heights.
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3,b=a+Math.PI/3;
      const at=(t,y,w)=>[x+w*Math.cos(t),y,z+w*Math.sin(t)];
      quad(at(a,0,.16),at(a,3,.078),at(b,3,.078),at(b,0,.16),0x594133);
      const u=x+r*.58*Math.cos(a),v=z+r*.58*Math.sin(a);
      if(z<50){
        tri(at(a,1.64,.07),[u,2.3+r*.46,v],at(a,2,.08),0x523d2d);
        spray(u,1.86+(j%2)*.4,v,r*.94,a+1.7,16,tint);
      }
    }
    for(let i=0;i<3;i++)spray(x,1.97+r*.25,z,r*1.28,i*1.047,16,tint);
  }
  const stone=0xddd2bd,metal=0x30434b,road=0x555960,paint=0xf4edd6;
  const bank=29,farBank=53,extent=256;
  record?.('water',0,(bank+farBank)/2,extent*2,farBank-bank);
  box(0,-1.5,(bank-extent)/2,extent*2,1.45,extent+bank,0x86a45b);
  box(0,-1.5,(farBank+extent)/2,extent*2,1.45,extent-farBank,0x709557);
  for(let i=0;i<340;i++)box(random()*180-90,-.59,29+random()*23,random()*2+.2,0,.07,0x9bcebf);
  for(let i=0;i<52;i++){
    const x=random()*210-105;
    crown(x,-1,i%2?113:-113,13+random()*14,12+random()*13,0x63866a);
    tree(x,55+random()*4,2.6);
  }
  // Distant blocks close the sight lines along the river and down Main Street.
  for(let i=-7;i<=7;i++){
    const h=8+((i+8)*13%19);
    for(const side of [-1,1]){
      // Leave the northbound boulevard open to the horizon.
      if(side<0&&i===0)continue;
      const z=side*(68+Math.abs(i%3)*3);
      record?.('tower',i*13,z,12.5,10.5);
      const tint=[0xb99579,0xf0e3ce,0xa8bfcc,0xe3b292][(i+8)%4];
      box(i*13,-.05,z,12,h+.05,10,tint,18);
      box(i*13,h-.36,z,12.5,.45,10.5,0xd7c9b9);
      if(i%3===0){
        for(const a of [-1,1])for(const b of [-1,1])box(i*13+a*1.1,h+1,z+b*1.1,.2,2.8,.2,metal);
        for(let k=0;k<10;k++){
          const point=(j,y)=>[i*13+1.85*Math.cos(j*Math.PI/5),y,z+1.85*Math.sin(j*Math.PI/5)];
          quad(point(k,h+3.6),point(k,h+6.5),point(k+1,h+6.5),point(k+1,h+3.6),0x825742);
          tri(point(k,h+6.5),[i*13,h+7.6,z],point(k+1,h+6.5),metal);
        }
      }
      box(i*13,h,z,9,1.5,7,0x766f65);
      // Side elevations use the same buildable bands as the main blocks.
      const lotZ=[-52,-38,-11,12][i];
      if(lotZ!==undefined){
        const depth=lotZ===-11?8:10;
        record?.('tower',side*81,lotZ,11,depth);
        box(side*81,-.05,lotZ,11,h*.76,depth,0xa09a8a,18);
      }
    }
  }
  // Road and sidewalk rectangles meet edge to edge. The cross street occupies
  // only the gaps between the two carriageways, never the intersections twice.
  function strip(kind,x0,x1,z0,z1){
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
    record?.(kind,x,z,w,d);
    if(kind==='road')box(x,0,z,w,0,d,road);
    else box(x,-.05,z,w,kind==='path'?.08:.19,d,stone,0,true);
  }
  for(const z of [0,-22]){
    strip('road',-132,132,z-4,z+4);
    for(const side of [-1,1]){
      const near=z+side*4,far=z+side*6.5;
      for(const dir of [-1,1]){
        const start=dir*4,end=dir*132;
        strip('walk',Math.min(start,end),Math.max(start,end),Math.min(near,far),Math.max(near,far));
        box(dir*68,.14,near+side*.085,128,.018,.17,0xb8b4a8);
      }
      for(let x=8;x<130;x+=4)box(side*x,.012,z,2,0,.105,0xeabc62);
    }
  }
  strip('road',-4,4,-128,-26);
  strip('road',-4,4,-18,-4);
  strip('road',-4,4,4,6.5);
  for(const side of [-1,1]){
    const x0=side<0?-6.5:4;
    strip('walk',x0,x0+2.5,-128,-28.5);
    strip('walk',x0,x0+2.5,-15.5,-6.5);
    for(let i=-3;i<=3;i++){
      for(const z of [0,-22])box(side*5,.016,z+i,1.65,0,.46,paint);
      box(i,.016,-22+side*5,.46,0,1.65,paint);
      box(i,.016,side*5,.46,0,1.65,paint);
    }
  }
  // One paving material and one world-space joint grid through the T junction.
  strip('path',-96,96,20.4,23.6);
  strip('path',-1.6,1.6,6.5,20.4);
  strip('path',-1.6,1.6,23.6,27.25);
  for(const side of [-1,1]){
    box(side*1.69,.005,13.45,.18,.029,13.9,0x968b78);
    box(side*1.69,.005,25.425,.18,.029,3.65,0x968b78);
    for(const edge of [20.31,23.69])box(side*48.89,.005,edge,94.22,.029,.18,0x968b78);
  }
  box(0,-1,28.75,extent*2,1,1,0x928270);
  box(0,-1,53,extent*2,1,.46,0x938476);
  box(0,-.2,31,5,.36,9,0x936544);
  for(let i=-5;i<=5;i++){
    const x=i*11;
    if(i){
      tree(x,19,1.5+random());tree(x+3,25);
      for(const y of [.52,.79])box(x,y,24,2.4,.14,y<.6?.52:.12,0x955737);
      for(const s of [-1,1])box(x+s*.9,0,24,.12,.57,.36,metal);
    }
    for(const z of [-4.5,4.5,20.2]){
      if(!i)continue;
      box(x,0,z,.1,3.3,.1,metal);box(x,3.3,z,.34,.52,.34,0xffe8ad);
      box(x,3.82,z,.51,.1,.51,metal);
    }
  }
  for(let i=-20;i<=20;i++){
    if(Math.abs(i)<=1)continue;
    box(i*2,0,27.5,.08,1,.08,metal);
    box(i*2,.94,27.5,2,.085,.085,metal);
  }
  // Stone edging, iron drain grates and flush sidewalk joints.
  for(const s of [-1,1])for(const dir of [-1,1]){
    for(let j=0;j<6;j++){
      const x=dir*(8+j*8);
      box(x,.024,s*3.79,.9,0,.35,metal);
      for(let q=0;q<7;q++)box(x-.36+q*.12,.036,s*3.79,.035,0,.33,0x898a82);
    }
  }
  const glass=0x3d5965;
  function planter(x,z){
    const ground=z>20 ? -.05 : .14;
    box(x,ground,z,1.85,.56-ground,.57,0x985539);
    box(x,.5,z,1.94,.1,.63,0xbf8051);
    box(x,.6,z,1.79,.16,.54,0x456735);
    for(let j=-2;j<=2;j++){
      spray(x+j*.34,.54,z,.4,j*.25,17);
      spray(x+j*.34,.53,z,.35,1.35+j*.28,16);
    }
  }
  // Timber pilings and boards, two moored sailing dinghies and a waterside garden.
  for(let i=0;i<24;i++)box(0,.165,27.8+i*.32,5,.02,.025,0x533929);
  for(const side of [-1,1]){
    for(const z of [28,31.5,35]){
      box(side*2.42,-.75,z,.26,1.53,.26,0x543f33);
      box(side*2.42,.63,z,.28,.1,.28,paint);
    }
    const x=side*4.35,z=32+side*1.2;
    box(x,-.61,z,2,.51,4.9,side>0?0x9a4230:0x234c70);
    box(x,-.1,z,2.12,.16,5,paint);
    box(x,.06,z,1.6,.08,3.7,0x997349);
    box(x,.1,z,.09,5.5,.09,metal);
    tri([x,.55,z],[x,5.46,z],[x,.55,z+2.3],paint);
    tri([x,.55,z-.18],[x,.55,z-2.25],[x,4.6,z-.18],0xe6a248);
    for(let i=0;i<5;i++)planter(side*(5+i*9),26.6);
  }
  function planterAtRail(x,y,z){
    box(x,y+.74,z,2,.23,.32,0x824838);
    for(let j=-2;j<=2;j++)spray(x+.35*j,y+.82,z,.31,.19*j,17);
  }
  function building(x,z,side,house){
    const w=house?7.6:10.56,d=house?8:8.68;
    record?.(house?'house':'shop',x,z,w,d);
    footprints.push({x,z,halfWidth:w/2+.27,halfDepth:d/2+.31});
    if(house)footprints.push({x,z:z+4.85,halfWidth:2.53,halfDepth:1.12});
    const stories=house?2:pick([2,2,3,4]),h=stories*3.2;
    const bay=Math.floor(Math.abs(x)/11);
    const eaves=[0x374755,0x49463d,0x633d32,0x394849][bay%4];
    const brick=pick(house?[0xe9d7ba,0xabc4be,0xc8b784,0xa9b8c9]:[0xa3553f,0xcc8661,0x994d3b,0xc59a73,0xdfc796,0x9c6348]);
    const trim=pick([0x185752,0x9e4132,0x32455a,0x9c652c]);
    box(x,-.05,z,w,h+.05,d,brick,house?2:1);
    box(x,h,z,w+.34,.3,d+.34,stone);
    box(x,-.05,z,w+.09,.42,d+.09,house?0x95897c:0x74665d);
    for(const a of [-1,1])for(const b of [-1,1]){
      box(x+a*w/2,.37,z+b*d/2,.2,h-.37,.2,house?paint:0xac9076);
    }
    if(house){
      // Covered entry with a walk to the curb, porch rail and front hedge.
      record?.('porch',x,z+4.85,4.9,1.8);
      const porchFront=z+5.69,curb=-28.5;
      box(x,-.05,(porchFront+curb)/2,1.66,.19,curb-porchFront,stone,0,true);
      box(x,.14,porchFront+.17,1.84,.052,.34,0xb0a28b);
      box(x,-.05,z+4.85,4.7,.29,1.68,0xab8764);
      box(x,2.78,z+4.85,4.9,.17,1.8,paint);
      const porchY=z+5.78;
      quad([x-2.51,2.95,porchY],[x+2.51,2.95,porchY],[x+2.51,3.46,z+4],[x-2.51,3.46,z+4],trim);
      for(const post of [-1,1]){
        const px=x+post*2.51;
        tri([px,2.95,porchY],[px,2.95,z+4],[px,3.46,z+4],trim);
      }
      for(const s of [-1,1]){
        box(x+s*2.12,.24,z+5.54,.21,2.54,.21,paint);
        box(x+s*1.54,.98,z+5.54,1.14,.11,.13,paint);
        box(x+s*1.54,.37,z+5.54,1.14,.08,.11,paint);
        for(let j=0;j<6;j++)box(x+s*(1.02+j*.18),.4,z+5.54,.055,.55,.06,paint);
        box(x+s*2.12,.22,z+5.54,.32,.35,.32,stone);
        box(x+s*2.12,2.57,z+5.54,.35,.21,.35,paint);
        box(x+s*3,-.05,z+5,1.5,.95,1,0x50723f);
      }
      // The gable ends seal the wall plane. Both roof slopes project beyond
      // them, with a separate fascia below the shingles on each rake.
      const rise=2.35+Math.abs(x)%3*.24,eave=h+.3;
      const ridge=y=>[x,eave+rise,y],edge=(s,y)=>[x+s*4.27,eave,y];
      const dark=eaves;
      for(const s of [-1,1]){
        const face=z+s*4;
        const left=edge(-s,face),right=edge(s,face);
        tri(left,right,ridge(face),brick,2);
        box(x,eave+.71,face+s*.04,.85,.76,.09,paint);
        for(let j=0;j<5;j++)box(x,eave+.81+j*.13,face+s*.1,.65,.065,.06,trim);
        const y=z+s*4.36;
        for(const sign of [-1,1]){
          const p=edge(sign,y),q=ridge(y);
          quad([p[0],p[1]-.16,y],p,q,[q[0],q[1]-.16,y],stone);
        }
        const a=edge(s,z-4.36*s),b=ridge(z-4.36*s),c=ridge(z+4.36*s),d=edge(s,z+4.36*s);
        tri(a,b,c,dark,20);tri(c,d,a,dark,20);
        box(x+s*4.24,eave-.16,z,.13,.16,8.73,stone);
        box(x+s*4.31,eave-.11,z,.11,.12,8.76,metal);
        box(x+s*3.73,0,z+4.13,.09,h+.17,.1,metal);
      }
      box(x,eave+rise-.04,z,.19,.1,8.8,dark);
      box(x+2,h,z,1,2.8,1,0x9d543e,1);
      box(x+2,h+2.8,z,1.18,.17,1.18,stone);
      tree(x-4.7,z+3,1.25);
      // Garden beds stay on private land and flank the clear entry walk.
      for(const side of [-1,1]){
        const bed=x+side*2.5;
        box(bed,-.05,z+5.96,2.68,.14,.7,0x654736);
        for(let j=-3;j<=3;j++)spray(bed+j*.36,.03,z+5.96,.37,j*.43,(bay+j)%3?16:17);
        box(bed,.03,z+6.33,2.72,.09,.09,0x93816b);
      }
      const postX=x-1.47;
      box(postX,-.05,-29.08,.12,1.09,.12,paint);
      box(postX,1.04,-29.08,.29,.26,.5,trim);
      box(postX+.16,1.16,-29.08,.045,.26,.075,0xb34c34);
    }else{
      box(x,h+.3,z,w-.42,.08,d-.42,metal);
      for(const s of [-1,1]){
        box(x,h+.3,z+s*(d/2-.04),w+.22,.48,.23,brick,1);
        box(x,h+.78,z+s*(d/2-.04),w+.32,.1,.34,stone);
        box(x+s*(w/2-.04),h+.3,z,.23,.48,d-.32,brick,1);
        box(x+s*(w/2-.04),h+.78,z,.34,.1,d-.42,stone);
      }
      box(x+1,h+.35,z-2,2.4,.84,1.6,0x999c96);
      box(x,3.12,z,w+.18,.22,d+.18,stone);
    }
    for(const s of [-1,1]){
      const face=z+s*d/2;
      if(s===side&&!house){
        const dark=0x333936;
        box(x,h-.44,face,w,.12,.45,stone);
        box(x,h-.12,face,w,.16,.72,trim);
        for(let j=-8;j<=8;j++)box(x+j*.61,h-.36,face+s*.18,.14,.24,.26,stone);
        // Vary the rhythm between cast-iron balconies and masonry piers.
        if((Math.abs(x)+side)%2){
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
          box(wx,wy,face,1.28,1.83,.18,stone);
          box(wx,wy+.12,face+s*.1,1.04,1.55,.08,random()<.16?0xf3c583:glass);
          box(wx,wy+.94,face+s*.16,1.1,.07,.05,stone);
          box(wx,wy,face+s*.16,.055,1.68,.05,stone);
          if(house&&s===side){
            for(const sign of [-1,1])box(wx+sign*.77,wy,face+s*.12,.24,1.8,.12,trim);
            if(j===0)planterAtRail(wx,wy-.86,face+s*.32);
          }
          box(wx,wy-.1,face,1.49,.16,.48,paint);
        }
      }
      if(!house){
        box(x,.18,face,w-.76,2.45,.22,trim);
        for(let j=-2;j<=2;j++)box(x+j*1.93,.46,face+s*.14,1.7,1.91,.11,glass);
        if(s===side){
          const id=(Math.round((Math.abs(x)-12)/11)+(x<0?4:0)+(s<0?2:0))%shops.length;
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
          box(x,2.84,face+s*.29,6,.83,.26,trim);
          panel([x-s*2.92,2.87,face+s*.44],[x+s*2.92,2.87,face+s*.44],.78,8+id);
          planter(x+3.25,face+s*.68);
          box(x,.44,face+s*.35,1,1.57,.04,glass);
          box(x+.48,1,face+s*.39,.06,.47,.1,0xe2b959);
        }
        for(let j=-8;j<=8;j++)box(x+j*.58,2.49,face+s*.62,.58,.28,1.26,j%2?trim:paint);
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
    if(house||Math.abs(x)===12||Math.abs(x)===45){
      for(const s of [-1,1])for(let j=0;j<stories;j++)for(const v of [-2.5,0,2.5]){
        const edge=x+s*w/2,y=j*3.2+.76;
        box(edge,y,z+v,.11,1.7,1.22,glass);
        box(edge,y-.12,z+v,.35,.14,1.52,stone);
        box(edge+s*.07,y+.94,z+v,.08,.09,1.22,stone);
      }
    }
  }
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const x=s*(12+11*i);
    building(x,-11,1,false);building(x,11,-1,false);building(x,-39,1,true);
    tree(x+3,-30.55,1.35+.12*(i%3));
    tree(x+2,17.05,1.03);
  }
  const town=new Float32Array(data);
  // Moving actors share the same mesh builder. Only their small buffer changes.
  function actors(t,eyeX,eyeY,eyeZ){
    data=[];
    box(0,-.62,(bank+farBank)/2,extent*2,0,farBank-bank,0x45969c);
    for(let i=0;i<8;i++){
      const s=i%2?1:-1,x=s*((t*5+i*17+37)%128-64),z=s*1.92;
      box(x,.26,z,4,.72,1.8,[0xb44333,0xefe6ca,0x496f83,0xd09b41][i%4]);
      box(x,.98,z,2.4,.59,1.63,glass);box(x,1.57,z,2.36,.09,1.62,metal);
      for(const a of [-1,1])for(const b of [-1,1])box(x+a*1.29,.02,z+b*.85,.66,.62,.23,0x252830);
      for(const a of [-1,1]){
        box(x,.96,z+a*.82,.13,.62,.04,metal);
        box(x-s*2,.66,z+a*.62,.08,.19,.37,0xc43c2b);
        for(const b of [-1,1])box(x+b*1.29,.18,z+a*.986,.36,.34,.06,0xa3acb3);
      }
      for(const a of [-1,1])box(x+s*2,.63,z+a*.6,.06,.21,.42,0xfff4d6);
    }
    // Tapered rings connect at the walking joints. Phase offsets keep neighbours out of sync.
    for(let i=0;i<26;i++){
      const direction=i%2?1:-1;
      const x=direction*((i*17+t*1.18)%97-48),z=[4.98,-5.2,22,21.3][i%4];
      const y=z>10 ? .043 : Math.abs(x)<4 ? .02 : .16;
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
    }
    return new Float32Array(data);
  }
  return {town,actors,footprints};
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
      vec3 sun=normalize(vec3(-.64,1.,.52));
      vec3 r=normalize(cross(sun,vec3(0,1,0)));
      lightPos=vec3(dot(pos,r),dot(pos,cross(r,sun)),-dot(pos,sun))/85.;
      vec3 p=pos-eye;
      float d=dot(p,forward);
      gl_Position=depthPass?vec4(lightPos,1.):vec4(vec2(dot(p,rightward),dot(p,cross(rightward,forward)))*scale,1.001*d-.20,d);
      distanceToEye=d;ray=p;wall=normal;
      diffuse=max(0.,dot(normal,sun));
      albedo=color;texCoord=surface;
    }`);
  shader(gl.FRAGMENT_SHADER,`
    in vec3 lightPos,albedo;
    in vec3 texCoord,ray,wall;
    uniform highp sampler2DArray materials;
    uniform float seconds;
    in float distanceToEye,diffuse;
    uniform highp sampler2DShadow shadows;
    uniform bool depthPass;
    out vec4 pixel;
    void main(){
      bool leaf=texCoord.z>15.5&&texCoord.z<17.5;
      vec4 foliage=vec4(0.);
      if(leaf){
        foliage=texture(materials,texCoord);
        if(foliage.a<.44)discard;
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
      vec3 lit=albedo*(vec3(.57,.63,.72)+vec3(.75,.58,.37)*diffuse*shade);
      if(leaf){
        lit=albedo*foliage.rgb/max(.5,foliage.a)*(.64+.43*shade);
      }else if(abs(texCoord.z-19.)<.5||abs(texCoord.z-7.)<.5){
        vec3 view=normalize(ray),reflection=reflect(view,wall);
        float fresnel=pow(1.-clamp(abs(dot(view,wall)),0.,1.),3.);
        vec3 sky=mix(vec3(.21,.29,.31),vec3(.68,.81,.87),smoothstep(.02,.48,reflection.y));
        vec3 interior=texCoord.z>18.5?vec3(.13,.19,.21):texture(materials,texCoord).rgb;
        lit=mix(interior,sky,.3+.56*fresnel);
        lit+=.14*smoothstep(.39,.42,reflection.y);
      }else if(texCoord.z>.5){
        vec3 coord=texCoord;
        if(abs(coord.z-6.)<.5)coord.xy+=vec2(seconds*.025,.014*sin(coord.x*22.+seconds));
        vec3 detail=texture(materials,coord).rgb;
        if(coord.z>19.5)lit*=detail*1.12;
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
          float mortar=smoothstep(.94,.985,detail.r);
          lit=mix(lit*detail*1.13,vec3(.68,.62,.53)*(.66+.34*shade),mortar*.74);
        }else lit*=detail*1.075;
      }
      vec3 haze=mix(lit,vec3(.81,.87,.88),smoothstep(25.,157.,distanceToEye)*.81);
      pixel=vec4(mix(haze,vec3(.82,.89,.92),smoothstep(105.,185.,distanceToEye)),1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform=name=>gl.getUniformLocation(program,name);
  const pass=uniform('depthPass'),eye=uniform('eye'),forward=uniform('forward'),right=uniform('rightward'),scale=uniform('scale');
  const seconds=uniform('seconds');
  surfaces(gl);
  gl.uniform1i(uniform('materials'),1);
  gl.enable(gl.DEPTH_TEST);
  const {town,actors}=scene,fixed=gl.createBuffer(),mobile=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,fixed);
  gl.bufferData(gl.ARRAY_BUFFER,town,gl.STATIC_DRAW);
  function draw(buffer,count){
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(let i=0;i<4;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12);
    }
    gl.drawArrays(gl.TRIANGLES,0,count/12);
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
  draw(fixed,town.length);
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
      draw(fixed,town.length);
    }
    if(cached)copy(scenery.framebuffer,composite.framebuffer,width,height,mask);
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
    #riverwalk button{background:#30463f;color:#fff;min-height:44px;min-width:44px;border:1px solid #839c93;border-radius:22px;padding:5px 11px;font:600 14px system-ui;flex:1}
    #riverwalk button[data-view]{padding-inline:5px}
    #riverwalk button[aria-pressed=true]{background:#f9dfa8;color:#182921}
    #riverwalk canvas{width:100%;min-height:100px;flex:1;touch-action:none;cursor:grab;background:linear-gradient(#80b5dc,#d5e5ea 55%)}
    #riverwalk small{display:block;color:#d1e0d6;font-size:13px}
  </style>
  <section style="padding-top:max(8px,env(safe-area-inset-top))"><div style="flex:auto"><b id="riverTitle">Millbrooke · Riverwalk</b><small>Neighborhood study · 24 buildings</small></div><button data-close style="flex:none">Back</button></section>
  <canvas tabindex="0" aria-label="Riverwalk. Drag to look around, pinch to zoom. Use arrow keys to turn or look up and down."></canvas>
  <small role="status" style="margin:8px 12px 0">Drag to look · Pinch to zoom · Hold to move</small>
  <section><button data-view="aerial">Aerial</button><button data-view="street">Main St</button><button data-view="park">Park</button><button data-view="homes">Homes</button></section>
  <section style="padding-top:0;padding-bottom:max(8px,env(safe-area-inset-bottom))"><button data-move="-1">Reverse</button><button data-move="1">Forward</button><button data-pause>Pause</button></section>`;
  dialog.setAttribute('aria-labelledby','riverTitle');
  document.body.append(dialog);dialog.showModal();
  const canvas=dialog.querySelector('canvas'),pause=dialog.querySelector('[data-pause]');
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
  const views={aerial:[36,57,52,-.59,-.73,.94],street:[.5,1.87,2.9,1.96,.235,1.05],park:[-6.6,2.1,23.45,2.31,-.06,1.12],homes:[6,1.75,-25,.72,.085,1.14]};
  let camera,dirty=true,move=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  function view(name){
    const [x,y,z,yaw,pitch,fov]=views[name];
    camera={x,y,z,yaw,pitch,fov};dirty=true;
    for(const button of dialog.querySelectorAll('[data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view===name));
  }
  for(const button of dialog.querySelectorAll('[data-view]'))button.onclick=()=>view(button.dataset.view);
  view('aerial');
  function setPause(value){
    dirty=true;paused=value;pause.textContent=value?'Resume':'Pause';pause.setAttribute('aria-pressed',String(value));
  }
  setPause(paused);pause.onclick=()=>setPause(!paused);
  function advance(delta){
    if(camera.y>10){zoom(Math.exp(delta*.025));return;}
    const clear=(x,z)=>!scene.footprints.some(b=>Math.abs(x-b.x)<b.halfWidth&&Math.abs(z-b.z)<b.halfDepth);
    const x=clamp(camera.x+Math.sin(camera.yaw)*delta,-50,50);
    if(clear(x,camera.z)&&(camera.z<=27||Math.abs(x)<2.2))camera.x=x;
    const z=clamp(camera.z-Math.cos(camera.yaw)*delta,-38,Math.abs(camera.x)<2.2?35:27);
    if(clear(camera.x,z))camera.z=z;
    dirty=true;
  }
  for(const button of dialog.querySelectorAll('[data-move]')){
    button.onpointercancel=()=>{move=0;};
    button.style.touchAction='none';
    button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);move=Number(button.dataset.move);};
    button.onlostpointercapture=()=>{move=0;};
    button.onclick=e=>{if(!e.detail)advance(Number(button.dataset.move));};
  }
  function look(dx,dy){
    if(camera.y>10){
      // Preserve the orbit centre, including after moving the camera.
      const distance=-camera.y/Math.sin(camera.pitch);
      const offset=()=>distance*Math.cos(camera.pitch);
      const x=camera.x+Math.sin(camera.yaw)*offset(),z=camera.z-Math.cos(camera.yaw)*offset();
      camera.yaw+=dx;camera.pitch=clamp(camera.pitch+dy,-1.54,-.28);
      camera.y=-distance*Math.sin(camera.pitch);
      camera.x=x-Math.sin(camera.yaw)*offset();camera.z=z+Math.cos(camera.yaw)*offset();
    }else{
      camera.yaw+=dx;camera.pitch=clamp(camera.pitch+dy,-1.54,.95);
    }
    dirty=true;
  }
  function zoom(k){camera.fov=clamp(camera.fov*k,.65,3.5);dirty=true;}
  const pointers=new Map();
  function span(){const [a,b]=pointers.values();return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));}
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);};
  canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
  canvas.onpointermove=e=>{
    const old=pointers.get(e.pointerId);if(!old)return;
    const previous=pointers.size>1?span():0;
    pointers.set(e.pointerId,e);
    if(previous)zoom(span()/previous);
    else look((old.clientX-e.clientX)*.005,(e.clientY-old.clientY)*.005);
  };
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001));};
  canvas.onkeydown=e=>{
    const steps={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]};
    if(steps[e.key]){e.preventDefault();look(...steps[e.key]);}
    if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.1:1/1.1);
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
      if(move)advance(move*dt*(camera.y>10?16:3));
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
