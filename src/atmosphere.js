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
    uniform int lightCount,season;
    uniform bool postEnabled;
    // The palette is already display-referred. Roll off only the highlights
    // before storing in RGBA8 so lamps and bright stone retain their hue.
    vec3 tone(vec3 color){
      vec3 shoulder=max(color-.73,vec3(0.));
      return min(color,vec3(.73))+.27*(1.-exp(-shoulder/.27));
    }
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
      if(texCoord.z<0.){pixel=vec4(tone(skyColor(normalize(ray))),1.);return;}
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
          vec2 offset=(vec2(i%3,i/3)-1.)/float(textureSize(shadows,0).x);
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
      vec3 relief=wall;
      float glowMask=0.;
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
        if(abs(coord.z-6.)<.5){
          // Only the downstream coordinate advances. Bow the wave fronts
          // slightly so the centre leads the shallows on either side.
          float lag=coord.x-.5;
          coord.y=(coord.y+lag*lag*1.6-seconds*.43)/8.;
        }
        vec3 detail=texture(materials,coord).rgb;
        if(abs(coord.z-28.)<.5)lit=detail*(.59+.41*shade);
        else if(abs(coord.z-25.)<.5)lit=detail*(.82+.18*shade);
        else if(coord.z>19.5)lit*=detail*1.12;
        else if(coord.z>17.5)lit=detail*albedo*(.83+.25*shade);
        else if(coord.z>6.5)lit=detail*(.86+.14*shade);
        else if(abs(coord.z-6.)<.5){
          vec3 direction=normalize(ray);
          vec2 slow=vec2(texCoord.x*1.73,(texCoord.y-seconds*.27)/13.);
          float undertone=texture(materials,vec3(slow,6.)).r;
          float channel=smoothstep(0.,.19,min(texCoord.x,1.-texCoord.x));
          float ripple=(mix(undertone,detail.r,.72)-.84)*mix(.42,1.,channel);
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
          // Bevel the edges of each brick. Filter the bevel independently
          // of the mortar so distant courses do not shimmer during flight.
          vec2 rim=smoothstep(vec2(.405,.31),vec2(.48,.44),gap)*(1.-joint);
          rim*=sign(fract(courses)-.5)*(1.-smoothstep(.08,.35,footprint));
          vec3 tangent=vec3(wall.z,0.,-wall.x);
          relief=normalize(wall+.46*(rim.x*tangent+vec3(0.,rim.y,0.)));
          float bevel=max(0.,dot(relief,sunDir))-diffuse;
          lit+=albedo*sun*shade*bevel;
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
          float flake=smoothstep(.64,.82,chip)*smoothstep(.44,.67,age.g);
          lit*=1.+.15*(chip-.5)-.19*flake;
          lit+=vec3(.09,.073,.057)*flake*shade;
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
      vec3 n=dot(v,relief)<0.?-relief:relief;
      bool pavement=abs(texCoord.z-3.)<.5||abs(texCoord.z-5.)<.5;
      bool water=abs(texCoord.z-6.)<.5;
      float roughness=glass?.19:water?.23:pavement?mix(.82,.24,wet):texCoord.z<.5?.49:.86;
      if(pavement){
        float grain=texture(materials,vec3(world.xz*.81,27.)).g;
        roughness=clamp(roughness+.23*(grain-.5),.17,.98);
      }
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
          bool lantern=all(lessThan(abs(albedo*255.-vec3(255.,221.,161.)),vec3(.5)));
          bool bulb=all(lessThan(abs(albedo*255.-vec3(255.,245.,215.)),vec3(.5)));
          if(lantern||bulb){
            glowMask=dusk;
            emission=bulb?vec3(1.34,1.03,.62):vec3(1.12,.68,.26)*(.88+.12*abs(dot(n,v)));
            lit*=1.-.83*dusk;
          }
          vec3 amber=vec3(1.,.63,.245)*dusk;
          for(int i=0;i<lightCount;i++){
            vec3 delta=lights[i]-world;
            float d2=dot(delta,delta);
            if(d2>=81.)continue;
            vec3 l=delta*inversesqrt(max(.001,d2));
            float cutoff=1.-d2*d2/(81.*81.);
            float falloff=cutoff*cutoff/(3.5+d2);
            if(lantern||bulb)continue;
            float glint=pavement&&wet>.5?min(3.,highlight(n,v,l,.32)):0.;
            lit+=amber*falloff*(max(0.,dot(n,l))*(3.2+8.6*albedo)+16.*glint);
          }
          lit+=emission*dusk;
        }
      }
      // Warm deciduous crowns in fall. Keep the white pines evergreen.
      if(leaf&&abs(texCoord.z-22.)>.5){
        if(season==0)lit*=vec3(1.14,1.12,.94);
        if(season==2)lit=vec3(lit.g*1.56,lit.g*.74,lit.b*.43);
        if(season==3)lit=mix(lit,vec3(.67,.73,.81)*(.55+.45*shade),.69);
      }
      if(season==3){
        if(abs(texCoord.z-4.)<.5||abs(texCoord.z-20.)<.5)
          lit=mix(lit,vec3(.81,.88,.94)*(.62+.38*shade),.72);
        lit*=vec3(.91,.96,1.09);
      }
      float fog=1.-exp(-max(0.,distanceToEye-8.)*wet*.0065);
      vec3 haze=mix(lit,horizon(),max(fog,smoothstep(65.,710.,distanceToEye)*.62));
      pixel=vec4(tone(mix(haze,horizon(),smoothstep(500.,880.,distanceToEye))),postEnabled?1.-glowMask:1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  // One full-screen triangle resolves color, depth and the lantern mask.
  const resolve=gl.createProgram();
  shader(gl.VERTEX_SHADER,`
    out vec2 uv;
    void main(){
      uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`,resolve);
  shader(gl.FRAGMENT_SHADER,`
    in vec2 uv;
    uniform highp sampler2D imageColor,imageDepth;
    uniform vec2 stepUV;
    uniform float nearPlane,focalPixels;
    uniform int tier;
    uniform bool night;
    out vec4 pixel;
    float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
    vec4 sampleAt(vec2 delta){return textureLod(imageColor,uv+delta*stepUV,0.);}
    vec3 fxaa(vec3 center){
      float nw=luma(sampleAt(vec2(-1.,1.)).rgb),ne=luma(sampleAt(vec2(1.)).rgb);
      float sw=luma(sampleAt(vec2(-1.)).rgb),se=luma(sampleAt(vec2(1.,-1.)).rgb);
      float lo=min(luma(center),min(min(nw,ne),min(sw,se)));
      float hi=max(luma(center),max(max(nw,ne),max(sw,se)));
      if(hi-lo<max(.034,hi*.105))return center;
      vec2 dir=vec2(sw+se-nw-ne,ne+se-nw-sw);
      float bias=max(.009,(nw+ne+sw+se)*.03125);
      dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+bias),vec2(-6.),vec2(6.));
      vec3 inner=.5*(sampleAt(-dir/6.).rgb+sampleAt(dir/6.).rgb);
      vec3 outer=.5*inner+.25*(sampleAt(-dir*.5).rgb+sampleAt(dir*.5).rgb);
      return mix(center,luma(outer)<lo||luma(outer)>hi?inner:outer,.84);
    }
    float depthAt(vec2 delta){
      float z=textureLod(imageDepth,uv+delta*stepUV,0.).r;
      return nearPlane/(1.-z*(1.-nearPlane/910.));
    }
    // Opposing samples cancel the slope of a continuous plane. Reject
    // disconnected foreground silhouettes outside the contact radius.
    float contact(vec2 axis,float d,float radius){
      vec2 pair=(d-vec2(depthAt(axis),depthAt(-axis)))/radius;
      vec2 weight=1.-smoothstep(vec2(.46),vec2(1.),abs(pair));
      return max(0.,dot(clamp(pair*5.,-1.,1.),weight)-.09);
    }
    void main(){
      vec4 source=sampleAt(vec2(0.));
      vec3 color=fxaa(source.rgb);
      if(tier>=2){
        float d=depthAt(vec2(0.));
        if(d<205.){
          float r=clamp(.21*focalPixels/d,1.5,8.);
          float radius=clamp(5.*r*d/focalPixels,.24,1.7);
          float ao=contact(vec2(r,0.),d,radius)+contact(vec2(0.,r),d,radius);
          ao+=contact(vec2(.48,.48)*r,d,radius)+contact(vec2(-.48,.48)*r,d,radius);
          if(tier==3)ao+=contact(vec2(1.31,.54)*r,d,radius)+contact(vec2(-.54,1.31)*r,d,radius);
          color*=1.-min(.23,ao*(tier==3?.046:.066))*(1.-smoothstep(98.,205.,d))*source.a;
        }
      }
      if(night){
        float halo=0.;
        for(int i=0;i<8;i++){
          float angle=float(i)*.785398;
          vec2 axis=vec2(cos(angle),sin(angle));
          halo+=1.-sampleAt(axis*(i%2==0?2.5:5.)).a;
        }
        color+=(1.-color)*vec3(.42,.205,.064)*halo*.125;
      }
      pixel=vec4(color,1.);
    }`,resolve);
  gl.linkProgram(resolve);
  if(!gl.getProgramParameter(resolve,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(resolve));
  gl.useProgram(resolve);
  const post=name=>gl.getUniformLocation(resolve,name);
  gl.uniform1i(post('imageColor'),2);
  gl.uniform1i(post('imageDepth'),3);
  const stepUV=post('stepUV'),nearPlane=post('nearPlane'),focalPixels=post('focalPixels');
  const postTier=post('tier'),night=post('night');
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
  const postEnabled=uniform('postEnabled');
  const gold=uniform('gold'),wet=uniform('wet');
  const seasonSlot=uniform('season');
  const {size:materialSize,updateContacts}=surfaces(gl,scene.footprints);
  gl.uniform1i(uniform('materials'),1);
  gl.enable(gl.DEPTH_TEST);
  let {town,actors}=scene;
  const fixed=gl.createBuffer(),mobile=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,fixed);
  gl.bufferData(gl.ARRAY_BUFFER,town,gl.STATIC_DRAW);
  if(!fixed||!mobile||gl.getError()!==gl.NO_ERROR)throw Error('Town mesh unavailable');
  let calls=0,triangles=0;
  function issue(mode,first,count){
    calls++;
    if(mode===gl.TRIANGLES)triangles+=count/3;
    gl.drawArrays(mode,first,count);
  }
  function draw(buffer,count,visible,offset=0){
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(let i=0;i<4;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12);
    }
    if(!visible){issue(gl.TRIANGLES,offset,count/12);return;}
    let first=0,end=0;
    for(const g of scene.groups){
      if(!visible(g))continue;
      if(g.first!==end){
        if(end>first)issue(gl.TRIANGLES,first,end-first);
        first=g.first;
      }
      end=g.first+g.count;
    }
    if(end>first)issue(gl.TRIANGLES,first,end-first);
  }
  const fb=gl.createFramebuffer(),maxShadow=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  if(!fb)throw Error('Shadow framebuffer unavailable');
  let texture=null,shadowSize=0,lastTier=-1;
  // Reuse the last complete target if the device refuses a larger shadow map.
  function setShadow(tier){
    if(lastTier===tier)return;
    lastTier=tier;
    const side=Math.min(maxShadow,[1024,2048,2048,4096][tier]);
    if(side===shadowSize)return;
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    for(let n=side;n>=1024;n/=2){
      if(n===shadowSize)break;
      const candidate=gl.createTexture();
      if(!candidate)break;
      gl.bindTexture(gl.TEXTURE_2D,candidate);
      gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);
      for(const field of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,field,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,candidate,0);
      if(gl.getError()===gl.NO_ERROR&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE){
        gl.deleteTexture(texture);texture=candidate;shadowSize=n;lastHour=-1;break;
      }
      gl.deleteTexture(candidate);
    }
    if(!texture)throw Error('Shadow target unavailable');
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,texture,0);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindTexture(gl.TEXTURE_2D,texture);
  }
  function updateLights(){
    const lamps=scene.lampPoints?.slice(0,48).flat()??[];
    if(!scene.lampPoints)for(let i=0;i<town.length&&lamps.length<144;i+=36){
      if(town[i+6]!==1||Math.round(town[i+7]*255)!==221||Math.round(town[i+8]*255)!==161||town[i+4]<.99)continue;
      lamps.push((town[i]+town[i+24])/2,town[i+1]-.325,(town[i+2]+town[i+26])/2);
      i+=36;
    }
    gl.uniform1i(uniform('lightCount'),lamps.length/3);
    if(lamps.length)gl.uniform3fv(uniform('lights[0]'),lamps);
  }
  updateLights();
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
    gl.uniform1i(pass,1);gl.viewport(0,0,shadowSize,shadowSize);gl.clear(gl.DEPTH_BUFFER_BIT);
    draw(fixed,town.length,g=>g.mode!=='far'&&g.mode!=='water'&&g.mode!=='sky');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.uniform1i(pass,0);
  }
  gl.clearColor(0,0,0,0);
  // Preserve both color and depth so a walker can pass behind a cached tree.
  // Match color/depth formats exactly for the cached scenery blit.
  function target(){
    const framebuffer=gl.createFramebuffer(),color=gl.createTexture(),depth=gl.createTexture();
    return {framebuffer,color,depth,resize(w,h){
      if(!framebuffer||!color||!depth)return false;
      gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
      gl.activeTexture(gl.TEXTURE2);
      for(const [buffer,format,attachment] of [[color,gl.RGBA8,gl.COLOR_ATTACHMENT0],[depth,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
        const rgb=buffer===color;
        gl.bindTexture(gl.TEXTURE_2D,buffer);
        gl.texImage2D(gl.TEXTURE_2D,0,format,w,h,0,rgb?gl.RGBA:gl.DEPTH_COMPONENT,rgb?gl.UNSIGNED_BYTE:gl.UNSIGNED_INT,null);
        for(const field of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,field,rgb?gl.LINEAR:gl.NEAREST);
        for(const field of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,field,gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,attachment,gl.TEXTURE_2D,buffer,0);
      }
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.activeTexture(gl.TEXTURE0);
      return gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE&&gl.getError()===gl.NO_ERROR;
    }};
  }
  const scenery=target(),composite=target();
  let cacheWidth=0,cacheHeight=0,lastView='',cached=false;
  function copy(from,to,w,h,mask){
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,from);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,to);
    gl.blitFramebuffer(0,0,w,h,0,0,w,h,mask,gl.NEAREST);
  }
  // Reuse shaders, textures and framebuffers across campaign changes.
  frame.replaceScene=next=>{
    scene=next;
    ({town,actors}=scene);
    gl.bindBuffer(gl.ARRAY_BUFFER,fixed);
    gl.bufferData(gl.ARRAY_BUFFER,town,gl.STATIC_DRAW);
    updateContacts(scene.footprints);
    updateLights();
    if(gl.getError()!==gl.NO_ERROR)throw Error('Town refresh unavailable');
    lastHour=-1;
    lastView='';
  };
  return frame;
  function frame({x,y,z,yaw,pitch,fov},time,quality,hour=14,rain=false,tier=2,season=-1){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    calls=triangles=0;
    setShadow(tier);
    const budget=[640000,1100000,2200000,4000000][tier];
    const ratio=Math.min(devicePixelRatio,[1.25,1.75,2.5,4][tier],Math.sqrt(budget/(w*h)))*quality;
    // Scale detail by projected size, including optical zoom on foot.
    const detailScale=[.62,.84,1,1.32][tier]*Math.min(2,Math.max(.62,fov/1.2));
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    const mask=gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT;
    if(width!==cacheWidth||height!==cacheHeight){
      cacheWidth=width;cacheHeight=height;lastView='';
      cached=scenery.resize(width,height)&&composite.resize(width,height);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    if(hour!==lastHour){positionSun(hour);lastHour=hour;}
    const postActive=cached&&tier>0;
    gl.uniform1i(postEnabled,postActive);
    gl.uniform1i(seasonSlot,season);
    gl.uniform1f(wet,rain?1:0);
    gl.viewport(0,0,width,height);
    const c=Math.cos(yaw),s=Math.sin(yaw),k=Math.cos(pitch);
    gl.uniform1f(seconds,time);
    gl.uniform3f(eye,x,y,z);gl.uniform3f(forward,s*k,Math.sin(pitch),-c*k);
    gl.uniform3f(right,c,0,s);gl.uniform2f(scale,fov*h/w,fov);
    const key=[x,y,z,yaw,pitch,fov,hour,rain,tier,season].join(',');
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
        const near=dx*dx+dz*dz+y*y<(72*detailScale)**2;
        return g.mode==='lot'||(g.mode==='near')===near;
      });
    }
    if(cached)copy(scenery.framebuffer,composite.framebuffer,width,height,mask);
    draw(fixed,scene.waterCount*12,null,scene.waterFirst);
    const people=actors(time,x,y,z,hour,detailScale);
    gl.bindBuffer(gl.ARRAY_BUFFER,mobile);gl.bufferData(gl.ARRAY_BUFFER,people,gl.DYNAMIC_DRAW);
    draw(mobile,people.length);
    if(rain){
      gl.useProgram(drops);
      gl.uniform1f(rainTime,time);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
      issue(gl.LINES,0,2*Math.ceil(width*height/530));
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(program);
    }
    if(postActive){
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.useProgram(resolve);
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,composite.color);
      gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,composite.depth);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(stepUV,1/width,1/height);
      gl.uniform1f(nearPlane,y>=25?2:.1);
      gl.uniform1f(focalPixels,fov*height*.5);
      gl.uniform1i(postTier,tier);
      gl.uniform1i(night,hour>17||hour<7);
      gl.disable(gl.DEPTH_TEST);
      issue(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(program);
    }else if(cached){
      copy(composite.framebuffer,null,width,height,gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    // Estimate only viewer-owned GPU buffers, mipmapped materials and targets.
    const bytes=town.byteLength+people.byteLength+31*materialSize*materialSize*4*4/3+
      shadowSize*shadowSize*4+(cached?width*height*16:0);
    return {triangles,calls,mib:Math.ceil(bytes/1048576)};
  };
}
