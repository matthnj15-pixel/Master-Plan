function renderer(canvas,gl,scene){
  // Orthographic light pass and perspective camera share a world-space basis.
  const program=gl.createProgram();
  function shader(type,source,target=program){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+source);
    gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(target,sh);gl.deleteShader(sh);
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
    uniform vec3 sunDir;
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
      vec3 sun=sunDir;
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
    uniform vec3 sunDir;
    out vec4 pixel;
    uniform float daylight,gold,wet;
    uniform int lightCount;
    uniform vec3 lights[48];
    vec3 horizon(){
      vec3 clear=mix(vec3(.93,.91,.84),vec3(1.,.55,.27),gold);
      return mix(vec3(.104,.153,.255),mix(clear,vec3(.64,.705,.755),wet),daylight);
    }
    // Cook-Torrance dielectric lobe with GGX distribution, Schlick Fresnel
    // and Smith visibility. All cosine inputs refer to the same hemisphere.
    float highlight(vec3 n,vec3 v,vec3 l,float roughness){
      float nl=max(dot(n,l),0.), nv=max(dot(n,v),0.);
      vec3 h=normalize(v+l);
      float nh=max(dot(n,h),0.), vh=clamp(dot(v,h),0.,1.);
      float a=roughness*roughness, a2=a*a;
      float denom=1.+nh*nh*(a2-1.);
      float D=a2/(3.14159*denom*denom);
      float F=.04+.96*pow(1.-vh,5.);
      float k=(roughness+1.)*(roughness+1.)*.125;
      return D*F*.25*nl/((nl*(1.-k)+k)*(nv*(1.-k)+k));
    }
    vec3 skyColor(vec3 dir){
      float up=max(.0,dir.y);
      vec2 air=dir.xz/(up+.18);
      vec3 zenith=mix(vec3(.24,.52,.78),vec3(.28,.31,.54),gold);
      zenith=mix(vec3(.017,.033,.088),mix(zenith,vec3(.24,.32,.405),wet),daylight);
      vec3 base=mix(horizon(),zenith,pow(up,.52));
      float glow=max(.0,dot(dir,sunDir));
      vec2 clouds=air*vec2(.28,.41)+vec2(.13,.32);
      float vapor=texture(materials,vec3(clouds,27.)).r*.71
                 +texture(materials,vec3(clouds*2.6,27.)).b*.22
                 +texture(materials,vec3(clouds*7.4,27.)).r*.07;
      float density=smoothstep(.505,.76,vapor)*smoothstep(.01,.21,up);
      vec3 cloud=mix(vec3(.76,.81,.85),vec3(1.,.99,.93),smoothstep(.52,.65,vapor));
      cloud*=mix(vec3(.105,.15,.24),mix(vec3(1.),vec3(1.,.66,.46),gold),daylight);
      cloud*=1.-.37*wet;
      vec3 disk=mix(vec3(.55,.69,1.),vec3(1.,.85,.62),daylight);
      return mix(base,cloud,density*.88)+disk*(1.-wet)*(.14*pow(glow,9.)+.42*pow(glow,350.)+.72*smoothstep(.99955,.99986,glow));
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
      vec3 sun=mix(vec3(.81,.656,.425),vec3(1.31,.69,.283),gold);
      ambient=mix(ambient,vec3(.78,.81,.84),wet);
      sun*=1.-wet*.87;
      vec3 tint=mix(vec3(.24,.34,.565),mix(vec3(1.),vec3(1.,.85,.74),gold),daylight);
      tint*=mix(vec3(1.),vec3(.83,.89,.95),wet);
      float dusk=1.-smoothstep(.25,.94,daylight);
      vec3 emission=vec3(0.);
      bool glass=abs(texCoord.z-19.)<.5||abs(texCoord.z-7.)<.5;
      vec3 lit=albedo*(ambient+sun*diffuse*shade);
      if(leaf){
        float tip=1.-texCoord.y;
        float canopy=abs(texCoord.z-30.)<.5?1.:0.;
        float backlight=max(0.,dot(normalize(ray),sunDir));
        lit=albedo*foliage.rgb/max(.64,foliage.a)*(.47+.24*tip+.38*shade);
        lit*=1.+canopy*(.29*abs(dot(wall,sunDir))-.08);
        lit+=vec3(.13,.105,.022)*backlight*shade;
      }else if(glass){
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
        vec3 scene=mix(beyond*tint,sky,smoothstep(line-.38,line+.38,reflected.y));
        vec3 interior=texCoord.z>18.5?vec3(.083,.119,.138):texture(materials,texCoord).rgb;
        if(texCoord.z>18.5&&albedo.r>.8)interior=albedo*.69;
        float grime=texture(materials,vec3(texCoord.xy*1.7,27.)).r;
        lit=mix(interior*tint,scene,.31+.55*fresnel+.065*grime);
        // Shop art retains its painted silhouettes when backlit.
        if(texCoord.z<8.)emission=vec3(.39,.20,.055)+interior*1.15;
        else if(albedo.r>.8)emission=vec3(.96,.66,.29);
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
          lit+=daylight*(1.-wet)*vec3(1.,.88,.64)*smoothstep(.91,1.,dot(reflect(direction,vec3(0.,1.,0.)),sunDir)+ripple*.26);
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
      vec3 v=-normalize(ray);
      vec3 n=dot(v,wall)<0.?-wall:wall;
      bool pavement=abs(texCoord.z-3.)<.5||abs(texCoord.z-5.)<.5;
      bool water=abs(texCoord.z-6.)<.5;
      float roughness=glass?.19:water?.23:pavement?mix(.82,.24,wet):texCoord.z<.5?.49:.86;
      if(!glass)lit*=tint;
      if(!leaf){
        lit+=tint*sun*shade*min(.96,highlight(n,v,sunDir,roughness));
        if(wet>.5&&pavement&&n.y>.8){
          float pools=texture(materials,vec3(world.xz*.182,27.)).b;
          float film=.12+.33*smoothstep(.37,.73,pools)+.32*pow(1.-clamp(dot(n,v),0.,1.),4.);
          lit=mix(.75*lit,skyColor(reflect(-v,n)),film*(.43+.57*shade));
        }
        if(dusk>.001){
          // Near and distant residences share the same glass pigment.
          // Use the plane equation to keep occupancy constant across a pane.
          if(all(lessThan(abs(albedo*255.-vec3(61.,89.,101.)),vec3(.5)))&&abs(wall.y)<.01){
            float facade=floor(abs(dot(world,wall))*4.+.5);
            if(fract(facade*.618)>.62)emission=vec3(.79,.51,.21);
          }
          if(albedo.r>.999&&albedo.g>.86&&albedo.g<.88&&albedo.b<.65)
            emission=vec3(1.4,1.02,.54);
          if(albedo.r>.999&&abs(albedo.g-.961)<.002&&abs(albedo.b-.843)<.002)
            emission=vec3(1.2,1.1,.83);
          vec3 amber=vec3(1.,.63,.245)*dusk;
          for(int i=0;i<lightCount;i++){
            vec3 delta=lights[i]-world;
            float d2=dot(delta,delta);
            if(d2>=81.)continue;
            vec3 l=delta*inversesqrt(max(.001,d2));
            float falloff=(1.-smoothstep(21.,81.,d2))/(2.+d2);
            float glint=pavement&&wet>.5?min(3.,highlight(n,v,l,.32)):0.;
            lit+=amber*falloff*(max(0.,dot(n,l))*(2.6+7.*albedo)+16.*glint);
          }
          lit+=emission*dusk;
        }
      }
      float fog=1.-exp(-max(0.,distanceToEye-8.)*wet*.0065);
      vec3 haze=mix(lit,horizon(),max(fog,smoothstep(65.,710.,distanceToEye)*.62));
      pixel=vec4(mix(haze,horizon(),smoothstep(500.,880.,distanceToEye)),1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const drops=gl.createProgram();
  shader(gl.VERTEX_SHADER,`
    uniform float seconds;
    out float opacity;
    void main(){
      float id=float(gl_VertexID/2);
      float tip=float(gl_VertexID%2);
      vec3 seed=fract(sin(vec3(id,id+92.,id+37.))*vec3(719.71,915.44,632.21));
      // Offset both endpoints together at wrap to avoid full-screen lines.
      vec2 point=fract(seed.xy+vec2(.14,-1.)*seconds*(.9+seed.z))
          +vec2(.14,-1.)*tip*(.005+.016*seed.z);
      opacity=(.08+.24*seed.z)*tip;
      gl_Position=vec4(point*2.-1.,0.,1.);
    }`,drops);
  shader(gl.FRAGMENT_SHADER,`
    in float opacity;
    out vec4 pixel;
    void main(){pixel=vec4(.81,.91,1.,opacity);}
  `,drops);
  gl.linkProgram(drops);
  if(!gl.getProgramParameter(drops,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(drops));
  const rainTime=gl.getUniformLocation(drops,'seconds');
  gl.useProgram(program);
  const uniform=name=>gl.getUniformLocation(program,name);
  const pass=uniform('depthPass'),eye=uniform('eye'),forward=uniform('forward'),right=uniform('rightward'),scale=uniform('scale');
  const seconds=uniform('seconds'),sunDir=uniform('sunDir'),daylight=uniform('daylight');
  const gold=uniform('gold'),wet=uniform('wet');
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
  // Each lamp globe begins with the six vertices of its upper face.
  // Read these once, including any grade adjustment made during construction.
  const lamps=[];
  for(let i=0;i<town.length&&lamps.length<144;i+=36){
    if(town[i+6]!==1||Math.round(town[i+7]*255)!==221||Math.round(town[i+8]*255)!==161||town[i+4]<.99)continue;
    lamps.push((town[i]+town[i+24])/2,town[i+1]-.325,(town[i+2]+town[i+26])/2);
    i+=36;
  }
  gl.uniform1i(uniform('lightCount'),lamps.length/3);
  if(lamps.length)gl.uniform3fv(uniform('lights[0]'),lamps);
  let lastHour=-1;
  function positionSun(hour){
    // Place dusk just after the golden-hour preset. At night the moon
    // supplies a weaker, blue fill from the opposite side of the sky.
    const angle=(hour-12)*Math.PI/12;
    const altitude=.84*Math.cos(angle)+.145;
    const day=Math.min(1,Math.max(0,(altitude+.11)/.31));
    const warm=Math.max(0,1-Math.abs(altitude-.145)/.46)*day;
    const sx=-Math.sin(angle),sy=Math.max(.08,Math.abs(altitude)),sz=.53;
    const length=Math.hypot(sx,sy,sz);
    gl.uniform3f(sunDir,sx/length,sy/length,sz/length);
    gl.uniform1f(daylight,day);
    gl.uniform1f(gold,warm);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.uniform1i(pass,1);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);
    draw(fixed,town.length,g=>g.mode!=='far'&&g.mode!=='water'&&g.mode!=='sky');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.uniform1i(pass,0);
  }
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
  return function frame({x,y,z,yaw,pitch,fov},time,quality,hour=14,rain=false){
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
    if(hour!==lastHour){positionSun(hour);lastHour=hour;}
    gl.uniform1f(wet,rain?1:0);
    gl.viewport(0,0,width,height);
    const c=Math.cos(yaw),s=Math.sin(yaw),k=Math.cos(pitch);
    gl.uniform1f(seconds,time);
    gl.uniform3f(eye,x,y,z);gl.uniform3f(forward,s*k,Math.sin(pitch),-c*k);
    gl.uniform3f(right,c,0,s);gl.uniform2f(scale,fov*h/w,fov);
    const key=[x,y,z,yaw,pitch,fov,hour,rain].join(',');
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
    const people=actors(time,x,y,z,hour);
    gl.bindBuffer(gl.ARRAY_BUFFER,mobile);gl.bufferData(gl.ARRAY_BUFFER,people,gl.DYNAMIC_DRAW);
    draw(mobile,people.length);
    if(rain){
      gl.useProgram(drops);
      gl.uniform1f(rainTime,time);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
      gl.drawArrays(gl.LINES,0,2*Math.ceil(width*height/530));
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(program);
    }
    if(cached){
      copy(composite.framebuffer,null,width,height,gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
  };
}
