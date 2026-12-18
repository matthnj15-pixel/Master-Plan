  // The accepted layout supplies a primary use per plot. Buildings and
  // planting illustrate that use at street scale, like the 2D plan symbols.
  function campaignSite(c,x,z,project){
    const {kind,plan:p}=project;
    const plots=project.plots?.length?project.plots:ENGINE.SITES[project.site]||[];
    const index=plots.findIndex(([a,b])=>a===c.x&&b===c.y);
    const pending=c.b.type==='construction';
    const role=pending?'construction':c.b.role||kind;
    record?.('campaign-'+role,x,z,16,16);
    // Face the nearest street along a grid axis, including interior parcels.
    let facing=directions[0];
    for(let i=1;i<=Math.max(map.width,map.height);i++){
      const axis=directions.find(([a,b])=>roadAt(c.x+i*a,c.y+i*b));
      if(axis){facing=axis;break;}
    }
    const [sn,cs]=facing;
    const at=(u,v)=>[x+cs*u+sn*v,z-sn*u+cs*v];
    const point=(u,h,v)=>[x+cs*u+sn*v,h,z-sn*u+cs*v];
    const block=(u,y,v,w,h,d,color,m=0,pave=false)=>{
      const [a,b]=at(u,v);
      box(a,y,b,sn?d:w,h,sn?w:d,color,m,pave);
    };
    const obstacle=(u,v,w,d)=>solid('site-'+role,...at(u,v),sn?d:w,sn?w:d);
    const path=(u,v,w,d,top=.14)=>block(u,-.08,v,w,top+.08,d,stone,0,true);
    const timber=0xa76b43,glass=0x3d5965;
    function bench(u,v){
      for(const side of [-1,1])block(u+side*.85,.08,v,.13,.5,.5,metal);
      for(const h of [.58,.82,1.04])block(u,h,v+(h>.6?-.26:0),2.18,.13,h>.6?.09:.58,timber);
      obstacle(u,v,2.18,.58);
    }
    function parking(v){
      block(0,-.08,v,14,.24,5,road);
      for(let i=-2;i<=2;i++)block(i*2.75,.16,v,.09,.013,4.6,paint);
      for(const u of [-4.125,-1.375,1.375,4.125])block(u,.16,v-1.88,1.72,.15,.22,stone);
    }
    if(pending){
      block(0,-.11,0,15.7,.17,15.7,0xb39471,0,true);
      // Concrete pad, open timber frame, stacked lumber and striped barricades.
      block(0,.06,-1,10,.38,8,0xc4bcaf);
      obstacle(0,-1,10,8);
      for(const v of [-4.7,2.7]){
        for(let u=-4.6;u<5;u+=2.3)block(u,.44,v,.21,3.28,.21,timber);
        block(0,3.72,v,9.8,.24,.25,0xe0b27d);
      }
      for(let u=-4.6;u<5;u+=2.3)block(u,3.96,-1,.18,.23,8.1,timber);
      for(let i=0;i<5;i++)block(-3,.06+.2*i,4.36,5,.18,1.1,0xd39d61);
      for(const u of [-4.5,4.5]){
        obstacle(u,6.45,5,.36);
        for(const side of [-1,1])block(u+side*2,.06,6.45,.15,1.3,.23,metal);
        for(let j=-5;j<=5;j++)block(u+j*.45,.8,6.45,.45,.44,.13,j%2?0xee6726:paint);
      }
      return;
    }
    block(0,-.11,0,15.99,.13,15.99,ground);
    if(role==='farm'){
      for(let i=-6;i<=6;i+=2){
        block(i,.02,0,1.55,.17,15,0x885b3d);
        for(let j=-6;j<=6;j+=2)copse(...at(i,j),.88,.18);
      }
      return;
    }
    if(role==='parking'||(role==='stripmall'&&index>=p.stores)){parking(-4);parking(4);path(0,0,14,2.95);return;}
    if(['park','green','buffer','lawn','path','plaza','pond','recreation','event'].includes(role)){
      const park=role==='park';
      const plaza=role==='plaza'||role==='event';
      if(plaza)path(0,0,14,14,.1);
      if(park?p.paths:!['buffer','pond','lawn'].includes(role)){
        path(0,0,2,16);path(0,0,16,2,.15);
      }
      const canopy=park?p.trees:role==='buffer'?4:role==='lawn'?0:2;
      for(const [u,v] of [[-5,-5],[5,-5],[-5,4.4],[5,4.4]].slice(0,canopy)){
        if(park&&index===3&&p.parking&&v>0)continue;
        tree(...at(u,v),1.58);
      }
      if(park&&index===0&&p.memorial){
        for(const [y,w,h] of [[.15,3,.24],[.39,2.4,.24],[.63,1.32,3.1],[3.73,1.5,.18]])
          block(0,y,0,w,h,w,stone);
        block(0,1.14,.67,.96,1.3,.05,0x645035);
        obstacle(0,0,3,3);
      }
      if(role==='recreation'||(park&&index===1&&p.playground)){
        block(0,.15,2.8,6,.09,3.5,0xd7ac74);
        for(const u of [-2.4,2.4])block(u,.24,2.8,.2,2.65,.2,0xbb4631);
        block(0,2.89,2.8,5.2,.2,.2,0xd95639);
        for(const u of [-1,1]){
          for(const sign of [-1,1])block(u+sign*.38,.75,2.8,.04,2.14,.04,metal);
          block(u,.65,2.8,.93,.1,.54,0x229da4);
        }
        obstacle(0,2.8,5,1);
      }
      if(role==='pond'||(park&&index===2&&p.fountain)){
        const size=role==='pond'?8:4;
        block(0,.15,0,size,.25,size,stone);
        block(0,.4,0,size-.45,.035,size-.45,0x45969c);
        if(park){
          block(0,.43,0,.52,1,.52,stone);
          block(0,1.43,0,1.6,.2,1.6,stone);
          block(0,1.63,0,1.4,.03,1.4,0x45969c);
        }
        obstacle(0,0,size,size);
      }
      if(role==='event'||(park&&index===3&&p.amphitheater)){
        for(let j=0;j<3;j++)block(0,.15,-1-j,6+j,.36*(j+1),1,stone);
        obstacle(0,-2,8,3);
      }
      if(park&&index===3&&p.parking)parking(5.5);
      if(plaza||park||role==='green')bench(5.6,-1.7);
      return;
    }

    const house=role==='subdivision',boutique=role==='boutique';
    const shop=['mixed','stripmall','commerce','boutique'].includes(role)||(role==='studenthousing'&&p.retail);
    const industrial=role==='storage'||role==='workshop'||role==='safety';
    const floors=house?2:boutique?2:Math.min(6,p.stories||1);
    const width=house?(p.lotSize==='large'?8:9.5):12;
    const roof=.16+floors*3.15;
    const wall=house?[0xe9dec2,0xa9bcbb,0xdac3ac][index%3]||stone:
      boutique?0xf4e7ce:project.site==='oldmill'&&p.seasonPick!==undefined?0x9e5040:industrial?0x8e9c9b:[0xad6348,0xcc8963,0x99513f][(c.x+c.y)%3];
    path(0,5,house?2:14,6);
    block(0,.02,-2,width,.38,8,0x93877b);
    block(0,.4,-2,width,roof-.4,8,wall,house||industrial?2:1);
    obstacle(0,-2,width,8);
    if(house){
      const edge=width/2+.28;
      for(const side of [-1,1]){
        const a=point(-edge,roof,-2+side*4.4),b=point(edge,roof,-2+side*4.4);
        const l=point(-edge,roof+2.5,-2),r=point(edge,roof+2.5,-2);
        if(side===1)quad(a,b,r,l,metal);else quad(b,a,l,r,metal);
        const u=side*width/2;
        tri(point(u,roof,-2+side*4),point(u,roof,-2-side*4),point(u,roof+2.5,-2),wall,2);
        block(side*1.42,.14,3,.16,2.68,.16,paint);
        tree(...at(side*5.6,4.5),1.34);
      }
      block(0,2.82,2.91,3.48,.23,2.1,metal);
      if(p.preserve)copse(...at(6,-4),1.25,.02);
    }else{
      block(0,roof,-2,width+.45,.24,8.38,stone);
      block(0,roof+.24,-2,width-.4,.09,7.65,metal);
      block(-3,roof+.33,-3,2,.84,1.5,0x9d9c91);
      if(p.parking&&(role==='stripmall'||(role==='commerce'&&index===plots.length-1)||role==='studenthousing'))parking(5.5);
      if(p.landscaping||p.plaza||role==='civic')for(const u of [-7.4,7.4])copse(...at(u,3),.55,.03);
      if(p.sidewalk)path(0,7.35,16,1.3,.17);
    }
    // Glazing and lintels on all elevations, with separate ground-floor uses.
    for(let i=0;i<floors;i++){
      const y=.91+3.15*i;
      for(const sign of [-1,1]){
        for(const v of [-4,-.3])block(sign*(width/2+.04),y,v,.1,1.58,1.3,glass);
        if(sign>0&&i===0&&(shop||industrial))continue;
        for(const k of house?[-1,0,1]:[-2,-1,0,1,2]){
          if(!i&&!k&&sign>0)continue;
          const u=k*2.35,v=-2+sign*4.06;
          block(u,y,v,1.4,1.62,.13,glass);
          block(u,y-.1,v,1.62,.11,.28,stone);
          block(u,y+1,v,1.4,.085,.2,paint);
        }
      }
    }
    if(shop){
      const bays=boutique?1:role==='stripmall'||role==='commerce'?
        Math.max(1,Math.ceil((p.stores-index)/Math.max(1,plots.length))):2;
      const w=(width-.6)/bays;
      for(let i=0;i<bays;i++){
        const u=(i+.5-bays/2)*w;
        panel(point(u-w*.44,.4,2.04),point(u+w*.44,.4,2.04),2.1,7);
        if(!boutique)panel(point(u-w*.44,2.67,2.06),point(u+w*.44,2.67,2.06),.58,8+(index+1+i)%8);
        block(u,2.48,2.56,w-.15,.16,1.18,boutique?metal:[0x366457,0xb75235,0xc39240][i%3]);
        block(u,.17,2.13,1.08,2.31,.12,metal);
        block(u,.46,2.21,.88,1.88,.06,glass);
      }
    }else if(industrial){
      for(const u of [-3,3]){
        block(u,.15,2.07,4,2.73,.17,role==='safety'?0xa74131:metal);
        for(let j=1;j<6;j++)block(u,.15+j*.44,2.17,4,.05,.06,stone);
      }
    }else{
      block(0,.15,2.09,1.62,2.46,.2,stone);
      block(0,.15,2.21,1.38,2.34,.12,metal);
      block(0,1.24,2.3,.94,1,.08,glass);
      if(role==='civic'){
        for(const u of [-2.4,-1.5,1.5,2.4])block(u,.14,3,.28,2.64,.28,stone);
        block(0,2.78,2.87,5.63,.38,2,stone);
      }
    }
  }
