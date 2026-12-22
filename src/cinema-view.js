// Orthographic diorama. +Y is up, +Z points out of the cinema.
// Paint walls in local coordinates so lettering and artwork follow the camera.
function cinemaView(canvas,design,plan,options){
  let ctx=canvas.getContext('2d');
  if(!ctx)return;
  const {shell,facade,screens,format,seat,pitch,projector,sound,isolation,hvac,power,access,
    lobby,counter,menu,kitchen,attraction,parking,ticketing,signage}=design;
  const {view,name,visits,site=0,building,palette=0,posters=[]}=options;
  const outside=view==='street',hall=view==='hall';
  const patrons=building?0:Math.min(22,Math.ceil(Math.sqrt(visits||0)/2));
  const fabrics=[
    ['#ae2644','#ff6558','#ffbc65'],['#116172','#3bc9bc','#98eede'],
    ['#672996','#d95aff','#ffc1f9'],['#a35315','#ff9636','#ffde74']
  ];
  const [accent,light,trim]=fabrics[palette];
  const rooms=design.rooms,selected=rooms?.[options.room]||rooms?.[0];
  const zoom=options.zoom||1,targets=[];
  const aisleLights=['#ffab56','#89bdff','#ff6991','#45e7d2'];
  const gold='#ffd48a',cream='#fff6cd',ink='#10142a',navy='#252843',black='#0b0e21';
  const {sin,cos,PI}=Math;
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const polygon=(points,color)=>{
    ctx.fillStyle=color;
    ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.closePath();ctx.fill();
  };
  function disc(x,y,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();
  }
  function fade(y,h,...colors){
    const g=ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function glow(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color+'a0');g.addColorStop(.42,color+'40');g.addColorStop(1,color+'00');
    rect(x-r,y-r,r*2,r*2,g);
  }
  function label(text,x,y,w,h,color){
    ctx.save();ctx.translate(x,y);ctx.scale(.01,-.01);
    ctx.fillStyle=color;ctx.font='900 '+Math.round(h*100)+'px sans-serif';
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(text,0,0,w*100);
    ctx.restore();
  }
  function star(x,y,r,color,n=5){
    polygon(Array.from({length:n*2},(_,i)=>{
      const a=i*PI/n,d=i%2?r*.42:r;return [x+sin(a)*d,y+cos(a)*d];
    }),color);
  }
  let width,height,scale,angle=options.yaw??(outside?.23:view==='seat'?0:view==='plan'?-.12:selected&&hall?-.43:-.24),origin,s,c,tilt,lift;
  const point=(x,y,z)=>[width/2+scale*(x*c-z*s),origin+scale*((x*s+z*c)*tilt-y*lift)];
  function plane(x,y,z,axis,paint){
    const [u,v]=point(x,y,z);
    ctx.save();
    if(axis==='side')ctx.transform(-s*scale,c*tilt*scale,0,-lift*scale,u,v);
    else if(axis==='floor')ctx.transform(c*scale,s*tilt*scale,-s*scale,c*tilt*scale,u,v);
    else ctx.transform(c*scale,s*tilt*scale,0,-lift*scale,u,v);
    paint();ctx.restore();
  }
  const face=(x,y,z,paint)=>plane(x,y,z,'front',paint);
  const floor=(y,paint)=>plane(0,y,0,'floor',paint);
  const lightAt=(x,y,z,r,color)=>glow(...point(x,y,z),r*scale,color);
  function box(x,y,z,w,h,d,color,side='#18192e',top='#64617a'){
    const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h,e=s>0?r:l;
    polygon([point(e,y,a),point(e,t,a),point(e,t,b),point(e,y,b)],side);
    polygon([point(l,t,a),point(r,t,a),point(r,t,b),point(l,t,b)],top);
    polygon([point(l,y,b),point(l,t,b),point(r,t,b),point(r,y,b)],color);
  }
  function ordered(items){
    items.sort((a,b)=>(a[0]-b[0])*s+(a[1]-b[1])*c);
    for(const [x,z,draw] of items)draw(x,z);
  }
  // Original landscape art for posters and the projection screen.
  function feature(x,y,w,h,variant){
    ctx.save();ctx.translate(x,y);ctx.scale(w/10,h/6);
    ctx.beginPath();ctx.rect(-5,0,10,6);ctx.clip();
    const [sky,mid,sun,hill]=[
      ['#292665','#f25764','#ffca74','#67316a'],['#162851','#198cb0','#f6f9b9','#185877'],
      ['#41245b','#c75885','#ffcbb4','#662d67'],['#132451','#6f5ad9','#7eebff','#453780']
    ][variant];
    rect(-5,0,10,6,fade(6,-5,sky,mid,sun));
    for(let i=0;i<45;i++)disc(4.97*sin(i*5),4.87+sin(i*33),.014+i%4*.006,cream);
    const cx=variant%2?-1.1:1.1;
    glow(cx,3,2.9,sun);disc(cx,3,1.27,cream);
    for(let i=0;i<6;i++)rect(cx-1.4,2+i*.16,2.8,.075-i*.01,sun);
    for(const k of [-1,1]){
      polygon([[5*k,4],[3*k,3.15],[2.5*k,3.4],[0,1.9],[5*k,1.9]],hill);
      polygon([[5*k,3.85],[3*k,2.35],[2.3*k,2.55],[.6*k,1.84],[5*k,1.83]],navy);
    }
    rect(-5,0,10,1.88,fade(1.88,-1.88,mid,sky));
    for(let i=0;i<44;i++)rect(cx+sin(i*3.5)*i*.03,1.83-i*.04,.2+sin(i)*.5,.028,sun);
    for(const k of [-1,1])for(let i=0;i<18;i++){
      const a=k*(2+i*.19),b=.1+i*.05;
      polygon([[a-.5,0],[a,b*(1.9+sin(i))],[a+.5,0]],ink);
    }
    ctx.restore();
  }
  function person(x,z,i,y=0){
    const shirt=['#eb5354','#367492','#ecaa48','#f2e1b5','#328880','#b25b86'][i%6];
    const skin=['#ffcc8f','#c67e54','#89513e','#ecae85'][i%4];
    floor(y,()=>{disc(x,z,.31,'#080b2044');disc(x+.07,z+.11,.25,'#080b2055');});
    face(x,y,z,()=>{
      ctx.scale(.9,.89+i%3*.055);
      for(const k of [-1,1]){
        rect(k*.077-.05,0,.1,.41,ink);rect(k*.077-.05,0,.14,.05,black);
        rect(k*.155-.04,.39,.075,.22,shirt);
      }
      rect(-.14,.32,.28,.37,shirt);disc(0,.6,.15,shirt);
      disc(0,.84,.144,skin);disc(-.035,.921,.135,i%3?ink:'#723844');
      rect(-.13,.65,.26,.032,gold);
    });
  }
  function skyline(){
    rect(0,0,width,height,fade(0,height*.56,['#101735','#11234a','#301943'][site],'#524477','#e68283'));
    for(let i=0;i<67;i++)disc(width*(i*.618%1),height*(.16+.14*sin(i*77)),i%4*.28,'#ffe4bb80');
    glow(width*.84,height*.115,height*.22,'#ffa574');
    disc(width*.84,height*.115,height*.048,cream);
    for(let j=0;j<2;j++)for(let i=-1;i<=26;i++){
      const w=width/25,x=(i+j*.5)*w;
      const y=height*(.305+.086*sin(i*41+site*3+j*6)+.102*j);
      rect(x,y,w+1,height*.4,j?navy:'#353963');
      if(i%3===0)rect(x+w*.2,y-6,w*.6,6,'#37395d');
      for(let b=0;b<4;b++)for(let a=0;a<3;a++)if((a+i+b)%3)
        rect(x+w*(.13+a*.28),y+w*(.2+b*.37),w*.125,w*.16,(a+i*b)%3?'#fcaa7966':'#adc0ff49');
    }
  }
  function tree(x,z){
    box(x,0,z,.18,1.65,.18,'#472838');
    face(x,0,z,()=>{
      for(let i=0;i<9;i++){
        const r=.68+sin(i)*.13,a=.78*cos(i*5),b=1.65+i*.2;
        disc(a,b,r,'#102239');disc(a+.04,b+.21,r*.9,i%2?'#1b5758':'#193e4d');
        disc(a+.16,b+.47,r*.48,'#31655b');
      }
    });
  }
  function lamp(x,z){
    box(x,0,z,.085,2.7,.085,ink);
    box(x,0,z,.24,.42,.24,navy);
    lightAt(x,2.8,z,1.32,'#ff9c44');
    disc(...point(x,2.8,z),.18*scale,cream);
    floor(.01,()=>glow(x,z,1.6,'#e6935b'));
  }
  function storefront(k){
    const x=k*11.1,stone=k<0?'#66344a':'#24475e',glaze=k<0?'#f49053':'#43cdc3';
    const h=k<0?5.53:6.55;
    box(x,0,-3.4,5.5,h,6.4,stone,ink,'#494f68');
    box(x,h,-3.4,5.78,.29,6.67,navy,ink,'#7d7382');
    box(x+k*1.55,h,-3.8,.66,1.21,.78,stone);
    face(x,0,-.14,()=>{
      for(let j=0;j<Math.floor(h*4);j++)rect(-2.71,j*.25,5.42,.017,'#0505165e');
      for(let i=-1;i<=1;i++){
        rect(i*1.65-.66,h-1.55,1.32,1.33,ink);
        rect(i*1.65-.55,h-1.5,1.1,1.22,fade(h-1.5,1.22,navy,i?glaze:'#38648e'));
        rect(i*1.65-.042,h-1.5,.084,1.22,ink);
        rect(i*1.65-.66,h-1.63,1.32,.12,'#aca0a0');
      }
      rect(-2.55,0,5.1,2.45,ink);
      for(let i=-2;i<=2;i++){
        const u=i*.96;
        rect(u-.43,.24,.86,2.09,fade(.24,2.09,stone,glaze,cream));
        if(i!==1)for(let j=0;j<2;j++){
          rect(u-.43,.59+j*.57,.86,.09,stone);
          for(let p=-1;p<=1;p++)disc(u+.24*p,.78+j*.57,.11,k<0?'#b8532b':'#256476');
        }
      }
      if(k<0){
        rect(-1.34,3.69,2.68,1.36,ink);
        label("Gus’s",0,4.41,2.42,.84,gold);
      }
      rect(-2.47,2.72,4.94,1.07,ink);
      glow(0,3.15,2.82,glaze);
      label(k<0?'BAKERY':'CAFÉ',0,3.22,4.36,.78,cream);
    });
    for(let i=-7;i<=7;i++)box(x+i*.34,2.37,.32,.34,.25,1.02,
      i%2?glaze:cream,stone,i%2?stone:cream);
    floor(.01,()=>glow(x,1.09,3.4,glaze));
    if(k<0){
      const count=Math.min(9,Math.ceil(Math.sqrt(options.spillover||0)));
      for(let i=0;i<count;i++)person(x-1.6+(i%4)*.84,1.01+Math.floor(i/4)*.89+.19*sin(i*2),i+2);
    }
  }
  function car(x,z,k,color){
    const y=-.14;
    floor(y,()=>{
      rect(x-2.22,z-.81,4.34,1.81,'#050419a8');
      polygon([[x+k*2,z],[x+k*2,z+.68],[x+k*5.9,z+1.38],[x+k*5.9,z-.9]],
        fade(z-1,2,'#ffbc770d','#ffe9a44d','#ffc08800'));
    });
    box(x,y+.21,z,4.06,.58,1.65,color,navy,color);
    box(x-k*.09,y+.79,z,2.48,.53,1.49,ink,'#6b90a1',color);
    face(x-k*.09,y+.79,z+.76,()=>{
      for(let j=-1;j<=1;j+=2)rect(j*.6-.51,.03,1.02,.42,fade(0,.45,'#23334a','#7293ac'));
    });
    face(x,y,z+.85,()=>{
      for(const a of [-1,1]){
        disc(a*1.22,.31,.37,black);disc(a*1.22,.31,.18,'#9393a5');
        rect(a*1.86-.13,.56,.26,.14,a===k?cream:'#ff4059');
      }
      rect(-1.94,.23,3.88,.035,'#eff5f69a');
    });
    lightAt(x+2*k,.51,z+.63,1,cream);lightAt(x-2*k,.51,z+.63,1,'#ff2f3a');
  }
  function street(){
    skyline();
    rect(0,height*.55,width,height*.45,fade(height*.55,height*.45,'#383a56',black));
    floor(-.16,()=>{
      rect(-50,-7,100,33,'#22263d');
      for(let i=-14;i<=14;i++)rect(i*2,7,1.2,.087,'#ebc79b');
      for(let i=0;i<12;i++)rect(8.5,4.6+i*.61,2.7,.31,'#9092a6');
      for(let i=-50;i<50;i++)rect(i/6,4+(i*17%31+31)*.12,.18,.98,i%3?'#df634227':'#efb46b24');
    });
    box(0,-.2,-2,48,.2,12,'#66657e',ink,'#464860');
    floor(0,()=>{
      for(let i=-20;i<=20;i++)rect(i*1.35,-6,.026,10,'#292f49');
      for(let i=-5;i<=3;i++)rect(-30,i,60,.023,'#262742');
      glow(0,.85,6,'#ee8c48');
      for(const k of [-1,1])glow(k*6,.54,2.4,light);
      rect(-2.32,.12,4.64,3.74,accent);
      for(const k of [-1,1])rect(k*2.12,.11,.055,3.75,gold);
    });
    const side=s>0?1:-1,wall=['#863d43','#495277','#2b5476','#5e455f'][shell];
    const roof=6.4+(shell===3?1.12:0);
    for(const k of [-1,1]){
      const start=point(k*5,roof,-4);
      polygon([start,[start[0]+k*height*.04,0],[start[0]+k*height*.25,0]],fade(0,start[1],'#ffda9900','#ffedb355'));
      storefront(k);
    }
    box(0,0,-3.8,16,roof,7.6,wall,'#2b2941','#494860');
    plane(8*side,0,0,'side',()=>{
      for(let i=0;i<7;i++){
        rect(-7.3+i,1.2,.72,roof-1.9,shell===2?'#5181ac':'#1c213a');
        for(let j=0;j<5;j++)rect(-7.25+i,1.5+j*.8,.62,.58,(j+i+shell)%4?'#404569':'#efa35b');
      }
      rect(-7.6,roof-.41,7.6,.1,trim);
    });
    if(rooms){
      const columns=Math.min(5,rooms.length);
      for(const [i,r] of rooms.entries()){
        const x=(i%columns-(columns-1)/2)*2.56,z=-5.8+Math.floor(i/columns)*2.81;
        const u=1.42+r.width*.008,v=1.42+r.depth*.008;
        box(x,roof,z,u,.48+r.height*.025,v,navy,ink,'#585977');
        box(x,roof+.3,z+v/2,u,.06,.02,trim);
      }
    }else for(let i=0;i<=[0,1,2,4][screens];i++)box(-5+i*2.46,roof,-4,2.26,.42+screens*.17,3,navy);
    for(let i=0;i<=hvac;i++){
      box(4.2+i*.81,roof,-2.2,.74,.8,1,'#aaa0a1');
      face(4.2+i*.81,roof,-1.66,()=>{disc(0,.4,.31,ink);disc(0,.4,.18,'#5a5870');});
    }
    for(let i=0;i<=power;i++)box(-6.35+i*.76,roof,-1.4,.67,.38,1.2,'#31314d',ink,'#648aac');
    if(attraction===3)for(let i=-1;i<=1;i++){
      box(i*2.42,roof,-3,.09,1.43,.09,ink);
      face(i*2.42,roof,-3,()=>polygon([[-1.16,1.32],[0,1.85],[1.16,1.32]],light));
    }
    face(0,0,0,()=>{
      if(shell===0)for(let i=0;i<31;i++)rect(-8,i*.21,16,.014,'#4122386e');
      for(let i=-7;i<=7;i++){
        rect(i-.39,3.68,.78,roof-3.97,'#262843');
        rect(i-.32,4,.64,roof-4.5,fade(4,roof-4.5,light,navy));
        if(shell===2)rect(i-.28,4,.13,roof-4.5,'#ced8ff8b');
      }
      rect(-8,roof-.24,16,.1,trim);
      rect(-8,0,16,.26,ink);
      for(const k of [-1,1]){
        const x=k*6.13;
        rect(x-1.47,.18,2.94,4.33,navy);
        rect(x-1.27,.43,2.54,3.29,trim);
        feature(x,.51,2.35,3.12,(signage+(k===1?1:0))%4);
        rect(x-1.14,.52,2.28,.57,ink);
        label(posters[k===1?1:0]||(k===1?'ORBIT':'SUMMIT'),x,.82,2.1,.35,cream);
      }
      rect(-4.7,0,9.4,3.79,ink);
      for(let i=-4;i<=4;i++){
        rect(i-.45,.12,.9,3.24,fade(.12,3.24,'#753745','#ffc277','#ffe6a4','#bd6245'));
        rect(i-.45,2.37,.9,.082,ink);rect(i-.45,1,.9,.059,'#743642');
        rect(i+.25,.68,.055,.76,cream);
      }
    });
    for(const k of [-1,1])for(const x of [4.62,7.62]){
      box(k*x,0,.1,.57,roof+.17,.52,navy);
      box(k*x,.42,.38,.14,roof-.4,.07,trim);
      box(k*x-.18,.42,.38,.052,roof-.4,.07,light);
      box(k*x,roof,.12,.75,.29,.67,accent);
    }
    for(let j=-2;j<=2;j++){
      const i=j*side;
      const h=9.31-Math.abs(i)*[.42,.73,.58,.025][facade];
      box(i*.82,4,.02,.83,h-4,.9,accent);
      box(i*.82,5,.51,.1,h-5,.07,light);
      box(i*.82,h-.2,.51,.82,.09,.07,trim);
    }
    face(0,0,.57,()=>{
      disc(0,7.42,1.32,ink);disc(0,7.42,1.21,trim);disc(0,7.42,1.12,accent);
      glow(0,7.42,1.83,light);star(0,7.42,1,cream,facade===2?8:5);
      for(const k of [-1,1])for(let i=0;i<[3,5,3,1][facade];i++){
        const w=[2.58-i*.48,3.19-i*.41,2.8,3][facade];
        rect(k>0?1.18:-1.18-w,6.05+i*.23,w,facade===3?.33:.088,trim);
        if(facade===2)glow(k*3.72,6.05+i*.23,.75,light);
      }
    });
    for(const k of [-1,1]){
      const x=k*3.55;
      box(x,0,.58,1.35,1.03,1.18,accent);
      box(x,.98,.58,1.44,.13,1.28,trim);
      box(x,1.1,.58,1.2,1.32,1,navy);
      face(x,1.1,1.1,()=>{
        rect(-.52,.08,1.04,1.15,[gold,'#52d2ef','#62eba7','#e67aff'][ticketing]);
        if(ticketing)for(let i=0;i<=ticketing;i++)rect(-.39,.22+i*.19,.64,.089,ink);
      });
      box(x,2.42,.6,1.54,.18,1.39,accent);
    }
    for(const k of [-1,1]){
      lightAt(k*3.2,2.8,1,2.87,'#ff9956');
      lightAt(k*6.1,2.3,1,2.5,light);
    }
    box(0,3.19,1.08,11.24,1.92,2.24,accent,ink,light);
    box(0,5.1,1.08,11.46,.11,2.36,trim,light,accent);
    face(0,0,2.23,()=>{
      rect(-5.4,3.43,10.8,1.44,ink);
      rect(-5.32,3.51,10.64,1.28,fade(3.51,1.28,gold,cream,gold));
      label((name||'Cinema').toUpperCase(),0,4.09,10,1.07,'#50192b');
      for(let i=-17;i<=17;i++)for(const y of [3.29,5]){
        glow(i*.315,y,.31,'#ff902e');disc(i*.315,y,.065,cream);
      }
    });
    for(const k of [-1,1])tree(k*13.8,2.43);
    for(const k of [-1,1]){
      lamp(k*7.94,3.21);
      if(parking){
        box(k*9.17,0,2,.09,1.9,.09,ink);
        box(k*9.17,1.51,2,.95,.93,.09,'#145082');
        face(k*9.17,1.91,2.08,()=>label(parking===3?'V':'P',0,0,.72,.8,cream));
        for(let i=0;i<parking;i++)box(k*(8.5+i*.52),0,3,.16,.57,.16,trim);
      }
    }
    if(access)for(const k of [-1,1])box(k*2.56,0,1.63,.1,.3+access*.14,2.7,navy,accent,gold);
    if(building){
      for(const k of [-1,1])for(let i=0;i<9;i++)
        box(k*(.4+i*.76),.26,3.4,.76,.56,.16,i%2?'#f07c31':cream);
    }else ordered(Array.from({length:patrons},(_,i)=>[
      (i%2?1:-1)*(.72+(i%6)*.41+sin(i)*.14),.61+Math.floor(i/6)*.79+cos(i)*.23,
      (x,z)=>person(x,z,i)
    ]));
    if(backdrop){
      backdrop.width=canvas.width;backdrop.height=canvas.height;
      backdrop.getContext('2d').drawImage(canvas,0,0);
    }
    traffic();
  }
  function traffic(){
    const far=width/scale/c*.5+4+9*Math.abs(s)/c;
    car(far-(far+6.71+elapsed*3.2)%(far*2),5.91,-1,'#38a8a7');
    car((far+4.8+elapsed*4.2)%(far*2)-far,8.15,1,'#ed7944');
  }
  function room(){
    rect(0,0,width,height,fade(0,height,'#0c1027','#353153','#161a34'));
    box(0,-.44,.73,17.6,.45,12.3,'#404161',navy,'#421937');
    floor(0,()=>{
      for(let i=-12;i<=12;i++)for(let j=-6;j<=9;j++){
        const x=i*.67+(j%2)*.31,z=j*.68;
        polygon([[x,z-.16],[x+.1,z],[x,z+.16],[x-.1,z]],'#743148');
      }
      for(const k of [-1,1])for(const x of [6.34,7.76])
        rect(x*k,-5,.064,11.87,trim);
      rect(-8.8,6.78,17.6,.09,trim);
    });
    box(0,0,-5.24,17.6,6.7,.38,navy,black,'#745469');
    const side=s>0?-1:1;
    box(8.58*side,0,.74,.44,6.7,12.28,navy,black,'#745469');
    plane(side*8.33,0,0,'side',()=>{
      rect(-5.22,0,12.12,6.7,'#23182d');
      for(let i=0;i<6;i++){
        const x=i*1.98-4.13;
        rect(x-.89,.51,1.77,5.8,['#651a35','#372543','#483650','#294153'][isolation]);
        for(let j=0;j<=isolation;j++)rect(x-.84+j*.24,.55,.075,5.72,ink);
        rect(x-.12,2.82,.24,1.1,trim);
        polygon([[x-.8,.5],[x-.12,2.88],[x+.12,2.88],[x+.8,.5]],fade(.5,2.4,'#ffa04600','#ffa04677'));
        glow(x,3.4,1.36,'#ff9232');
        if(hall&&i<sound*2){
          rect(x-.36,4.46,.72,.99,black);disc(x,4.96,.27,'#3c4053');
        }
      }
      rect(-5.1,.3,12,.08,gold);
    });
    face(0,0,-5.04,()=>{
      rect(-8.52,.2,17.04,6.3,fade(.2,6.3,ink,'#64243c',navy));
      for(let i=-23;i<=23;i++){
        rect(i*.36,0,.175,6.48,'#00032344');
        rect(i*.36,0,.04,6.48,'#ffa36230');
      }
      rect(-8.5,6.38,17,.087,trim);
    });
  }
  function auditorium(){
    room();
    const sw=[10.3,12.4,13.3,13.86][format],sh=[4.51,4.4,5.22,5.47][format];
    face(0,3.45,-4.99,()=>{
      glow(0,0,8,'#ff7378');
      rect(-sw/2-.21,-sh/2-.21,sw+.42,sh+.42,black);
      feature(0,-sh/2,sw,sh,format);
      rect(-sw/2,-sh/2,sw,sh,['#ffb56829','#ffc98517','#68afff0d','#66ffff0d'][projector]);
      for(const k of [-1,1]){
        rect(k*7.71-.5,-2.51,1,4.86,black);
        for(let i=0;i<5;i++){
          disc(k*7.71,-1.98+i*.94,.37,'#282c4a');
          disc(k*7.71,-1.98+i*.94,.19,'#101329');
        }
      }
    });
    box(0,0,-4.16,14.38,.37,1.44,'#2a1631',ink,'#76505a');
    box(0,.25,-3.43,14.28,.045,.07,gold);
    floor(.04,()=>glow(0,-3.32,5,'#ff875f'));
    const seats=Math.max(1,Math.ceil(plan.seats/Math.max(1,plan.screens)));
    const gap=[.87,.98,1.1,1.21][pitch],rise=[.065,.09,.13,.22][pitch];
    const columns=[21,19,15,12][seat],rows=Math.ceil(seats/columns);
    const span=12/columns;
    for(let j=0;j<rows;j++){
      const z=6.4-gap*(rows-j-.5),y=j*rise;
      box(0,-.01,z,15.29,y+.11,gap,ink,navy,'#581d32');
      for(const k of [-1,1]){
        box(k*6.34,y+.1,z,.083,.04,gap,trim,trim,gold);
        box(k*7.04,y+.1,z,.68,.05,.12,gold,trim,cream);
        lightAt(k*7.04,y+.19,z,.44,'#ff8a37');
      }
      const count=Math.min(columns,seats-(rows-j-1)*columns);
      for(let i=0;i<count;i++){
        const x=(i-(count-1)*.5)*span*(s>0?1:-1);
        const w=span*.79,h=.64+seat*.12;
        box(x,y+.12,z,w,.3,.69,'#321124',black,'#862433');
        for(const k of [-1,1])box(x+k*w*.54,y+.16,z,.124,.41,.74,ink,black,'#ce7745');
        const occupied=patrons&&((j*17+i*5)%29)<patrons;
        face(x,y+.19,z+.27,()=>{
          if(occupied){disc(0,h+.14,.18,i%3?'#251933':'#874331');}
          ctx.fillStyle=fade(0,h,ink,accent,light);
          ctx.beginPath();ctx.roundRect(-w*.5,0,w,h,.138);ctx.fill();
          rect(-w*.36,h-.075,w*.72,.048,seat?trim:light);
          if(seat>0)rect(-w*.32,h*.62,w*.64,.072,ink);
          if(seat>=2)for(const k of [-1,1])rect(k*.36*w,0,.044,h*.66,'#d98a61');
        });
      }
    }
    for(const k of projector===3?[-1,1]:[0]){
      const start=point(k*.54,6.28,6.72);
      const g=ctx.createLinearGradient(...start,...point(0,1,-5));
      g.addColorStop(0,'#d7faff66');g.addColorStop(1,'#63cfff05');
      polygon([start,point(-sw*.5,1,-5),point(sw*.5,1,-5)],g);
      glow(...start,scale*.89,'#beeaff');
    }
  }
  // MP-127. One coordinate system in feet for the cutaway, seating chart and eye view.
  function layout(r){
    const m=CINEMA_KIT.measure(r);
    const pitch=r.pitch/12,rise=r.rise/12,span=m.seatWidth/12;
    const blocks=r.aisle===1?[Math.ceil(r.cols/2)]:r.aisle===2?
      [Math.max(1,Math.round(r.cols*.25)),r.cols-Math.max(1,Math.round(r.cols*.25))]:[];
    const columns=Array.from({length:r.cols},(_,i)=>
      (i-(r.cols-1)*.5)*span+4*blocks.filter(j=>i>=j).length-2*blocks.length);
    const aisles=blocks.length?blocks.map(i=>(columns[i]+columns[i-1])*.5):
      [-(r.cols*span*.5+2),r.cols*span*.5+2];
    const [velvet,rim,pipe]=fabrics[r.fabric];
    return {...m,pitch,rise,span,columns,aisles,velvet,rim,pipe,lamp:aisleLights[r.light]};
  }
  function speaker(x,y,w,h,n){
    rect(x-w/2,y,w,h,'#080815');
    for(let i=0;i<n;i++){
      const v=y+h*(i+.5)/n,b=Math.min(h/n,w)*.4;
      disc(x,v,b,'#5a5364');disc(x,v,b*.84,'#23223c');disc(x,v,b*.45,black);
      disc(x+b*.11,v+b*.15,b*.21,'#a6a5c0');
    }
  }
  function proscenium(r,m){
    const w=r.width,h=r.height,sw=r.screen,sh=m.screenHeight,y=m.screenBottom;
    rect(-w/2,0,w,h,fade(0,h,ink,accent,black));
    const n=Math.ceil(w/1.35),a=w/n;
    for(let i=0;i<n;i++){
      const x=i*a-w/2,g=ctx.createLinearGradient(x,0,x+a,0);
      g.addColorStop(0,'#0e041ddd');g.addColorStop(.47,'#ffac8829');g.addColorStop(1,'#0e041dbe');
      rect(x,0,a+.03,h,g);
    }
    rect(-w*.5,h-.62,w,.15,gold);
    rect(-w*.5,.43,w,.14,m.lamp);
    for(const k of [-1,1]){
      const b=k*(w+sw)/4;
      glow(b,h*.65,5,m.lamp);
      const size=Math.max(.5,Math.min((w-sw)/2-1,2.7));
      speaker(b,2,size,Math.min(h*.54,10),3+r.sound);
      if(w-sw>10)star(b,h*.82,1.28,gold,8);
    }
    glow(0,y+sh/2,sw*.8,['#f18582','#64cff7','#f879a5','#51dbf9'][r.projector]);
    rect(-sw/2-.6,y-.6,sw+1.2,sh+1.2,m.errors.length?'#ff3145':black);
    const movie=options.movie;
    feature(0,y,sw,sh,movie?({Action:2,Mystery:1,Romance:2,'Sci-fi':3,Horror:1}[movie.genre]||0):r.projector);
    if(movie!==undefined){
      const title=movie.name.toUpperCase();
      rect(-sw*.5,y+sh*.31,sw,sh*.29,movie.genre==='Horror'?'#4c0c20ee':'#090e25cf');
      label(title,0,y+sh*.455,sw*.89,sh*.135,cream);
      label('SCREEN  '+(options.room+1),0,y+sh*.19,sw*.56,sh*.078,gold);
    }
    rect(-sw*.5,y,sw,sh,['#ffbe6714','#88caff21','#ffeed322'][r.material]);
    const exposure=Math.min(1.3,r.brightness/100);
    rect(-sw*.5,y,sw,sh,exposure>1?'rgba(255,255,235,'+(exposure-1)+')':
      'rgba(11,10,36,'+(.8*(1-exposure))+')');
  }
  function panels(r,m){
    const h=r.height,d=r.depth,n=Math.max(3,Math.round(d/7)),a=d/n;
    rect(0,0,d,h,fade(0,h,black,'#372240','#161b39'));
    for(let i=0;i<n;i++){
      const x=(i+.5)*a;
      rect(x-a*.46,.9,a*.92,h-2,['#561a3377','#91434470','#144e677d','#71478761'][r.panels]);
      for(let j=0;j<=r.panels;j++)rect(x-a*.45+j*.39,1,.19,h-2.4,ink);
      const y=h*.46;
      for(const k of [-1,1]){
        polygon([[x-.29,y],[x+.29,y],[x+2.3,y+k*5],[x-2.3,y+k*5]],
          fade(y,k*5,m.lamp+'99',m.lamp+'00'));
      }
      glow(x,y,4,m.lamp);rect(x-.34,y-1.4,.68,2.8,m.lamp);
      rect(x-.19,y-1.2,.38,2.4,cream);
      if(r.sound&&i%(4-r.sound)===0)speaker(x,h*.69,2,3.3,2);
    }
    for(const y of [.63,h-.72])rect(0,y,d,.16,m.lamp);
  }
  function isOccupied(r,i,j){
    if(options.occupancy==null)return patrons&&((i*17+j*5)%29)<patrons;
    return ((i*r.cols+j)*.618033989+.33)%1<options.occupancy/100;
  }
  function backrest(w,h,r,m,occupied){
    if(occupied){
      disc(0,h+.13,.48,'#f49e71');disc(-.02,h+.24,.47,'#21122a');
    }
    ctx.fillStyle=fade(0,h,black,m.velvet,m.rim);
    ctx.beginPath();ctx.roundRect(-w*.5,0,w,h,w*.22);ctx.fill();
    rect(-w*.35,h-.13,w*.7,.074,m.pipe);
    if(r.seat>0){
      ctx.fillStyle=fade(h*.62,h*.26,m.velvet,m.rim);
      ctx.beginPath();ctx.roundRect(-w*.39,h*.61,w*.78,h*.29,.17);ctx.fill();
    }
    if(r.seat>=2)for(const k of [-1,1])rect(k*w*.36,0,.083,h*.62,m.pipe);
  }
  function cutaway(r){
    const m=layout(r),{pitch,rise,columns,aisles,lamp,span}=m;
    const w=r.width,d=r.depth,h=r.height,edge=m.errors.length?'#ff4d5b':lamp;
    const outer=Math.max(w,r.screen,span+columns.at(-1)-columns[0]);
    tilt=.44;lift=Math.sqrt(1-tilt*tilt);
    const dimX=outer*c+d*Math.abs(s),dimY=(outer*Math.abs(s)+d*c)*tilt;
    const cap=Math.max(h,m.screenBottom+m.screenHeight);
    scale=zoom*Math.min(width/(dimX+6),height/(dimY+cap*lift+4));
    origin=height*.5+cap*lift*scale*.5;
    rect(0,0,width,height,fade(0,height,'#101329','#262141','#0a0f22'));
    glow(width*.57,height*.55,height*.69,m.velvet);
    box(0,-1.1,0,w+1,1.1,d+1,'#343451',ink,'#3c1933');
    floor(.02,()=>{
      for(let i=-w*.5+1;i<w*.5;i+=2)for(let j=-d*.5+1;j<d*.5;j+=2)
        polygon([[i-.23,j],[i,j-.41],[i+.23,j],[i,j+.41]],'#ea8c7b42');
      glow(0,-d*.5,w*.65,m.rim);
      for(const k of [-1,1])rect(k*(w*.5-.55),-d*.5,.11,d,edge);
    });
    box(0,0,-d*.5-.24,w+.96,h,.48,navy,black,edge);
    const wall=(s>0?-1:1)*(w*.5+.25);
    box(wall,0,0,.5,h,d,black,black,edge);
    plane(wall,0,-d*.5,'side',()=>panels(r,m));
    face(0,0,-d*.5,()=>proscenium(r,m));
    box(0,0,-d*.5+1,w-.57,.78,2,ink,navy,'#713852');
    box(0,.43,-d*.5+2,w-.69,.14,.11,lamp);
    for(let i=0;i<r.rows;i++){
      const z=m.front-d*.5+i*pitch,y=i*rise;
      box(0,-.01,z,w-.55,y+.12,pitch,ink,black,'#441930');
      for(const x of aisles){
        box(x,y+.11,z,3.8,.06,pitch,ink,black,'#8c3450');
        for(const k of [-1,1])box(x+k*1.69,y+.17,z,.097,.04,pitch,edge);
        box(x,y+.18,z+pitch*.4,1.43,.07,.26,cream,lamp,lamp);
        lightAt(x,y+.26,z+pitch*.4,1.65,lamp);
      }
      for(let t=0;t<r.cols;t++){
        const j=s>0?t:r.cols-t-1,x=columns[j],a=span*.79,b=2.88+r.seat*.29;
        const occupied=isOccupied(r,i,j);
        box(x,y+.12,z-.32,a,1.1,1.92,black,ink,m.velvet);
        for(const k of [-1,1])box(x+k*a*.565,y+.27,z-.3,span*.095,r.seat===3?2.9:1.4,2.15,ink,black,m.pipe);
        face(x,y+.24,z+.59,()=>backrest(a,b,r,m,occupied));
        const [px,py]=point(x,y+b*.63,z+.59);
        targets.push({x:px,y:py,contains:(u,v,d)=>d<=Math.max(22,scale*span),select:()=>options.onSeat?.(i,j)});
      }
    }
    for(const k of r.projector===3?[-1,1]:[0]){
      const x=k*1.25,y=h-.9,z=d*.5-3;
      const start=point(x,y,z),g=ctx.createLinearGradient(...start,...point(0,3,-d*.5));
      g.addColorStop(0,'#e3faff6b');g.addColorStop(1,'#7ebfff04');
      polygon([start,point(-r.screen*.5,3,-d*.5),point(r.screen*.5,3+m.screenHeight,-d*.5)],g);
      box(x,y-.47,z,2.14,1.21,1.77,ink,navy,'#7a7890');
      lightAt(x,y,z+1,2.4,'#82dfff');disc(...point(x,y,z+1),scale*.27,cream);
    }
    box(0,-.6,d*.5+.52,w+.98,.15,.13,edge);
  }
  function floorPlan(){
    // Let the building occupy as much of the available canvas as possible.
    const W=Math.max(...rooms.map(r=>r.width))+6,D=Math.max(...rooms.map(r=>r.depth))+12;
    tilt=.77;lift=Math.sqrt(1-tilt*tilt);origin=height*.5;scale=0;
    let cols,rows;
    for(let n=1;n<=rooms.length;n++){
      const wide=W*n,deep=D*Math.ceil(rooms.length/n);
      const fit=Math.min((width-18)/(wide*c+deep*Math.abs(s)),(height-18)/((deep*c+wide*Math.abs(s))*tilt));
      if(fit>scale){scale=fit;cols=n;rows=Math.ceil(rooms.length/n);}
    }
    scale*=zoom;
    rect(0,0,width,height,fade(0,height,'#111931','#21334b','#101428'));
    floor(0,()=>{
      for(let i=-32;i<=32;i++){
        rect(-1400,i*24/scale,2800,.6/scale,'#94d7ff21');
        rect(i*24/scale,-1400,.6/scale,2800,'#94d7ff21');
      }
    });
    const badges=[];
    ordered(rooms.map((r,i)=>{
      const x=(i%cols-(Math.min(cols,rooms.length-Math.floor(i/cols)*cols)-1)*.5)*W;
      const z=(Math.floor(i/cols)-(rows-1)*.5)*D;
      const w=r.width,d=r.depth,m=layout(r);
      const active=r===selected,edge=m.errors.length?'#ff5260':active?'#65f8df':'#727d9d';
      return [x,z,()=>{
        box(x,-2,z,w+2,2,d+2,navy,ink,edge);
        box(x,0,z,w,.1,d,ink,black,'#321c34');
        box(x,0,z-d/2,w,5,1,navy,black,edge);
        face(x,.8,z-d/2+.6,()=>feature(0,0,Math.min(w-2,r.screen),3.9,r.projector));
        for(const k of [-1,1]){
          box(x+k*w*.49,0,z,1,2,d,navy,ink,edge);
          for(let j=1;j<5;j++)lightAt(x+k*(w/2-1),1,z+d*(j*.2-.5),4,m.lamp);
        }
        floor(.15,()=>{
          for(const a of m.aisles)rect(x+a-.39,z-d*.45,.78,d*.9,m.lamp);
          glow(x,z-d*.38,r.screen*.54,m.rim);
        });
        for(let j=0;j<r.rows;j++){
          const v=z-d*.5+m.front+j*m.pitch;
          if(v<z-d*.5)continue;
          for(const a of m.columns)if(Math.abs(a)<w*.5)
            box(x+a,.19,v,m.span*.83,.85,Math.min(m.pitch*.69,2.54),m.velvet,black,m.rim);
        }
        badges.push(()=>{
          const [u,v]=point(x,0,z+d*.5+1);
          const size=Math.max(9,Math.min(14,scale*5));
          disc(u,v,size+1,edge);disc(u,v,size,active?edge:ink);
          ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 '+Math.max(12,size)+'px sans-serif';
          ctx.fillStyle=active?ink:cream;ctx.fillText(String(i+1),u,v+.5);
          targets.push({x:u,y:v,contains:(a,b,distance)=>{
            const du=(a-width*.5)/scale,dv=(b-origin)/(scale*tilt);
            return distance<22||(Math.abs(du*c+dv*s-x)<=w*.5&&Math.abs(dv*c-du*s-z)<=d*.5);
          },select:()=>options.onRoom?.(i)});
        });
      }];
    }));
    for(const badge of badges)badge();
  }
  function eyeView(r){
    const m=layout(r);
    const row=Math.max(0,Math.min(r.rows-1,options.row??Math.floor(r.rows/2)));
    const col=Math.max(0,Math.min(r.cols-1,options.col??Math.floor(r.cols/2)));
    const x0=m.columns[col],y0=row*m.rise+3.9,z0=m.front+row*m.pitch;
    if(z0<1||Math.abs(x0)>=r.width/2||y0>=r.height)return cutaway(r);
    const yaw=angle-Math.atan2(x0,z0),sn=sin(yaw),cs=cos(yaw);
    const f=zoom*Math.min(width*.58,height*1.12);
    const horizon=height*.44+f*(m.screenBottom+m.screenHeight/2-y0)/Math.hypot(x0,z0);
    const at=(x,y,z)=>{
      const depth=(z0-z)*cs+(x-x0)*sn;
      return [width/2+f*((x-x0)*cs-(z0-z)*sn)/depth,horizon-f*(y-y0)/depth,depth];
    };
    rect(0,0,width,height,fade(0,height,black,'#242039','#040716'));
    // Render wall art once, then sample one vertical strip per ray. This
    // preserves foreshortening when looking across the room from the wings.
    function wall(length,paint,intersect){
      const texture=document.createElement('canvas'),main=ctx;
      const px=Math.min(36,1800/length);
      texture.width=Math.ceil(length*px);texture.height=Math.ceil(r.height*px);
      ctx=texture.getContext('2d');
      ctx.setTransform(px,0,0,-px,0,texture.height);
      paint();ctx=main;
      for(let u=0;u<width;u++){
        const axis=(u+.5-width/2)/f,dx=sn+axis*cs,dz=cs-axis*sn;
        const [a,depth]=intersect(dx,dz);
        if(!(depth>.03&&a>=0&&a<=length))continue;
        ctx.drawImage(texture,Math.min(texture.width-1,a*px),0,1,texture.height,
          u,horizon-(r.height-y0)*f/depth,1.1,r.height*f/depth);
      }
    }
    wall(r.width,()=>{ctx.translate(r.width/2,0);proscenium(r,m);},
      (dx,dz)=>[r.width/2+x0+dx*z0/dz,z0/dz]);
    for(const k of [-1,1]){
      wall(r.depth,()=>panels(r,m),(dx,dz)=>{
        const depth=(k*r.width/2-x0)/dx;
        return [z0-dz*depth,depth];
      });
    }
    for(let z=3;z<z0;z+=7)for(const x of [-r.width*.26,0,r.width*.26]){
      const [u,v,d]=at(x,r.height,z);
      if(d<=1)continue;
      glow(u,v,2.4*f/d,m.lamp);disc(u,v,.21*f/d,cream);
    }
    for(let i=0;i<row;i++){
      const z=m.front+i*m.pitch;
      for(let j=0;j<r.cols;j++){
        const [u,v,d]=at(m.columns[j],m.rise*i+.24,z+.59);
        if(d<=.8||u< -width||u>width*2)continue;
        ctx.save();ctx.translate(u,v);ctx.scale(f/d,-f/d);
        backrest(m.span*.85,2.88+r.seat*.29,r,m,isOccupied(r,i,j));
        ctx.restore();
      }
      for(const x of m.aisles){
        const [u,v,d]=at(x,m.rise*i+.2,z);
        if(d>.8){glow(u,v,f/d,m.lamp);disc(u,v,.1*f/d,cream);}
      }
    }
    const shade=ctx.createRadialGradient(width/2,height/2,0,width/2,height/2,width*.65);
    shade.addColorStop(.48,'#09072100');shade.addColorStop(1,'#04041cb0');
    rect(0,0,width,height,shade);
  }
  function foyer(){
    room();
    const n=rooms?.length||[1,2,3,5][screens];
    for(let i=0;i<n;i++){
      const x=5.17+(i-(n-1)/2)*(5.71/n),w=Math.min(2.5,5.25/n);
      box(x,0,-4.89,w,3.32,.41,accent);
      face(x,0,-4.66,()=>{
        rect(-w*.46,0,w*.92,3.19,ink);
        for(const k of [-1,1]){
          rect(k*w*.22-w*.18,.21,w*.36,2.8,'#783044');
          rect(k*w*.22-.057,1.48,.114,.12,gold);
        }
        disc(0,4,Math.min(.51,w*.48),trim);label(String(i+1),0,3.96,Math.min(.54,w*.7),Math.min(.69,w*.7),ink);
      });
    }
    face(-3.19,0,-4.95,()=>{
      rect(-4.89,2.7,9.84,2.99,ink);
      label(['POPCORN','COMBOS','HOT MEALS','TASTING BAR'][menu],0,5.06,7.48,.78,gold);
      for(let i=0;i<4;i++){
        const x=i*2.37-4.65;
        rect(x,2.93,2.19,1.47,navy);
        disc(x+.56,3.71,.37,[gold,light,'#74e0dc','#ffaa6c'][(i+menu)%4]);
        for(let j=0;j<4;j++)rect(x+1.11,3.33+j*.21,.79-j*.075,.069,j?cream:trim);
      }
    });
    for(let i=0;i<=kitchen;i++){
      box(-6.72+i*1.59,0,-3.96,1.31,2.07,1,'#ac9090');
      face(-6.72+i*1.59,.23,-3.44,()=>{
        rect(-.55,0,1.1,1.61,ink);
        for(let j=0;j<4;j++)rect(-.42,.41+j*.29,.84,.093,light);
      });
    }
    const length=5.31+counter*1.26,x=-7.71+length/2;
    for(let i=0;i<=counter;i++)person(-5.05+i*1.71,-2.59,i+1,.98);
    box(x,0,-1.84,length,1.22,1.23,accent);
    face(x,.1,-1.21,()=>{
      for(let i=0;i<15;i++)rect((i-7)*length/15,.05,.08,.92,trim);
      rect(-length*.49,.09,length*.98,.086,gold);
    });
    box(x,1.21,-1.84,length+.21,.13,1.35,trim,accent,cream);
    box(-6.83,1.34,-1.78,1.35,1.64,.94,'#793b36');
    face(-6.83,1.34,-1.26,()=>{
      rect(-.62,.13,1.24,1.29,'#ffd38b');
      for(let i=0;i<45;i++)disc(sin(i*14)*.49,.24+(i%6)*.083,.097,i%2?cream:'#ed9b33');
      for(let i=0;i<9;i++)rect(-.67+i*.15,1.34,.15,.36,i%2?cream:accent);
    });
    for(let i=0;i<=counter;i++)box(-5.31+i*1.57,1.36,-1.81,.55,.42,.42,ink);
    const items=[];
    for(let i=0;i<4;i++)items.push([-6+i*1.8,.93,(x,z)=>{
      box(x,0,z,.077,.86,.077,gold);
      disc(...point(x,.91,z),scale*.092,trim);
      if(i<3)face(x,.76,z,()=>{
        ctx.strokeStyle=accent;ctx.lineWidth=.077;ctx.beginPath();
        ctx.moveTo(0,0);ctx.quadraticCurveTo(.9,-.54,1.8,0);ctx.stroke();
      });
    }]);
    for(let i=0;i<=lobby;i++)items.push([6.93-i*1.85,4.98,(x,z)=>{
      box(x,0,z,1.74,.43,1.18,accent,ink,light);
      box(x,.41,z+.39,1.73,.57,.39,accent,ink,light);
    }]);
    if(lobby===3)for(const x of [-6.5,-3.9,-1.3]){
      items.push([x,5.21,(x,z)=>{
        box(x,0,z,1.6,2.19,.33,trim);
        face(x,.09,z+.18,()=>feature(0,0,1.47,2,Math.round(-x)%4));
      }]);
    }
    if(attraction===1)for(let i=0;i<3;i++)items.push([3.5+1.34*i,.16,(x,z)=>{
      box(x,0,z,1.12,2.03,1.23,navy);
      face(x,1,z+.65,()=>{rect(-.47,.05,.94,.75,'#3387aa');star(0,.43,.29,trim);});
    }]);
    if(attraction===2)for(const x of [3,5.4])items.push([x,1.1,(x,z)=>{
      box(x,0,z,.11,.87,.11,trim);
      floor(.88,()=>disc(x,z,.83,cream));
    }]);
    if(attraction===3){
      box(6.8,0,1.19,1.92,3.61,1.68,navy);
      face(6.8,1.94,2.05,()=>label('↑',0,0,1,1.63,gold));
    }
    for(let i=0;i<patrons;i++)items.push([-6.68+(i%7)*1.37,.17+Math.floor(i/7)*1.58+sin(i*2)*.38,
      (x,z)=>person(x,z,i)]);
    ordered(items);
    for(const x of [-7.39,1.65,7.51]){
      box(x,6.58,-.7,.044,.87,.044,trim);
      lightAt(x,6.53,-.7,1.54,'#ff9b42');
      disc(...point(x,6.53,-.7),.31*scale,cream);
    }
  }
  function render(){
    const dpr=Math.min(devicePixelRatio||1,3);
    width=canvas.clientWidth;height=canvas.clientHeight;
    if(!width||!height)return;
    const w=Math.round(width*dpr),h=Math.round(height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    targets.length=0;
    s=sin(angle);c=cos(angle);
    if(selected){
      if(view==='plan')return floorPlan();
      if(view==='seat')return eyeView(selected);
      if(hall)return cutaway(selected);
    }
    tilt=outside?.235:.395;lift=Math.sqrt(1-tilt*tilt);
    origin=height*(outside?.693:.674);
    // Leave room for the far roof corner as it swings toward the top edge.
    const fit=outside?(shell===3?15.42:14.06):Math.max(14.43,13.55+3.8*Math.abs(s));
    scale=zoom*Math.min(width/(outside?27.2:21.8),height/fit);
    if(outside)street();
    else if(hall)auditorium();
    else foyer();
  }
  let drag;
  function start(e){
    if(drag||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle};
  }
  function move(e){
    if(drag?.id!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<6)return;
    drag.moved=true;
    angle=Math.max(-.9,Math.min(.9,drag.angle+(drag.x-e.clientX)*2/width));
    render();
  }
  function end(e){
    if(drag?.id!==e.pointerId)return;
    const {moved}=drag;
    drag=null;
    if(e.type!=='pointerup')return;
    if(moved)return options.onRotate?.(angle);
    const bounds=canvas.getBoundingClientRect();
    const x=e.clientX-bounds.left,y=e.clientY-bounds.top;
    let nearest=Infinity,hit;
    for(const target of targets){
      const d=Math.hypot(target.x-x,target.y-y);
      if(d<nearest&&target.contains(x,y,d)){nearest=d;hit=target;}
    }
    if(view!=='seat')hit?.select();
  }
  // Cache the block while the cars move. Only a visible street needs a frame.
  const backdrop=outside&&(selected||options.spillover!=null)?document.createElement('canvas'):null;
  let elapsed=0,stopMotion;
  if(backdrop){
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let visible=false,frame,last,disposed=false;
    function tick(time){
      if(last==null)last=time;
      if(time-last>=50&&width&&height){
        elapsed+=Math.min(.1,(time-last)/1000);last=time;
        ctx.drawImage(backdrop,0,0,width,height);
        traffic();
      }
      frame=requestAnimationFrame(tick);
    }
    function resume(){
      cancelAnimationFrame(frame);
      last=null;
      if(!disposed&&visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);
    }
    const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume();});
    visibility.observe(canvas);
    reduced.addEventListener('change',resume);
    document.addEventListener('visibilitychange',resume);
    stopMotion=()=>{
      disposed=true;cancelAnimationFrame(frame);visibility.disconnect();
      reduced.removeEventListener('change',resume);
      document.removeEventListener('visibilitychange',resume);
    };
  }
  canvas.style.touchAction='pan-y';
  const events={pointerdown:start,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end};
  for(const [event,fn] of Object.entries(events))canvas.addEventListener(event,fn);
  render();
  const resize=new ResizeObserver(()=>{
    if(width!==canvas.clientWidth||height!==canvas.clientHeight)render();
  });
  resize.observe(canvas);
  return ()=>{
    stopMotion?.();resize.disconnect();
    for(const [event,fn] of Object.entries(events))canvas.removeEventListener(event,fn);
  };
}
