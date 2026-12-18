// Millbrooke • Riverwalk. A self-contained visual study, independent of town state.
(()=>{
if(!MP_BUILD.flags.riverwalk)return;
const launch=document.createElement('button');
launch.className='btn';
launch.id='visitRiver';
launch.style.margin='0 12px 12px';
launch.textContent='Explore Riverwalk · 3D';
document.querySelector('.mapcard').append(launch);

function district(){
  // Bake the streets into one static buffer. Coordinates are in metres, Y up.
  let data=[],seed=312;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const pick=a=>a[Math.floor(random()*a.length)];
  function tri(a,b,c,color){
    const u=b.map((n,i)=>n-a[i]),v=c.map((n,i)=>n-a[i]);
    const n=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
    const length=Math.hypot(...n)||1;
    const rgb=[color>>16,(color>>8)&255,color&255].map(k=>k/255);
    for(const p of [a,b,c])data.push(...p,...n.map(t=>t/length),...rgb);
  }
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(c,d,a,col);}
  function box(x,y,z,w,h,d,col){
    const ring=t=>[[x-w/2,t,z-d/2],[x-w/2,t,z+d/2],[x+w/2,t,z+d/2],[x+w/2,t,z-d/2]];
    const a=ring(y),b=ring(y+h);
    quad(...b,col);
    if(!h)return;
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(a[i],a[j],b[j],b[i],col);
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
  function tree(x,z,r=1.6){
    box(x,0,z,.24,3,.24,0x69503c);
    const col=pick([0x557c42,0x7a9942,0x427751,0x8b9e4f,0xc08437]);
    crown(x,2,z,r,r*2.25,col);
    crown(x+r*.54,2.4,z+.36,r*.69,r*1.4,col);
  }
  const stone=0xddd2bd,metal=0x30434b,road=0x555960,paint=0xf4edd6;
  box(0,-1.5,-46,280,1.45,150,0x86a45b);
  box(0,-1.5,100,280,1.45,94,0x709557);
  box(0,-.62,41,360,0,26,0x45969c);
  for(let i=0;i<340;i++)box(random()*180-90,-.59,29+random()*23,random()*2+.2,0,.07,0x9bcebf);
  for(let i=0;i<52;i++){
    const x=random()*210-105;
    crown(x,-1,i%2?82:-86,10+random()*20,8+random()*18,0x63866a);
    tree(x,55+random()*7,2.6);
  }
  for(const z of [0,-22]){
    box(0,0,z,200,0,8,road);
    for(const s of [-1,1]){
      box(s*52,0,z+5.1*s,94,.14,2.2,stone);
      box(-s*52,0,z+5.1*s,94,.14,2.2,stone);
      for(let x=7;x<85;x+=4)box(s*x,.021,z,2,0,.11,0xffcb66);
    }
  }
  box(0,.01,-28,8,0,69,road);
  for(const s of [-1,1])box(5*s,.01,-22,2,.13,35,stone);
  for(let i=-3;i<=3;i++)for(const s of [-1,1]){
    box(s*5,.035,i,1.65,0,.5,paint);box(i,.035,s*5,.5,0,1.65,paint);
  }
  box(0,0,22,170,0,3.1,0xd7c6a4);
  box(0,-1,28,200,1,1,0x928270);
  box(0,0,14,3,0,17,stone);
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
  const glass=0x3d5965;
  const footprints=[];
  function building(x,z,side,house){
    const w=house?7.6:10.9,d=house?8:9;
    footprints.push({x,z,halfWidth:w/2+.42,halfDepth:d/2+.55});
    const stories=house?2:pick([2,2,3,4]),h=stories*3.2;
    const brick=pick(house?[0xe9d7ba,0xabc4be,0xc8b784,0xa9b8c9]:[0xa3553f,0xcc8661,0x994d3b,0xc59a73,0xdfc796,0x9c6348]);
    const trim=pick([0x185752,0x9e4132,0x32455a,0x9c652c]);
    box(x,0,z,w,h,d,brick);
    box(x,h,z,w+.34,.28,d+.34,stone);
    if(house){
      const ridge=y=>[x,h+2.65,y],edge=(s,y)=>[x+s*4.24,h+.28,y];
      for(const s of [-1,1]){
        const y=z+s*4.4;
        tri(edge(-1,y),edge(1,y),ridge(y),brick);
        quad(edge(s,z-4.4),ridge(z-4.4),ridge(z+4.4),edge(s,z+4.4),metal);
      }
      box(x+2,h,z,1,2.8,1,0x9d543e);tree(x-4.7,z+3,1.25);
    }else{
      box(x,h+.28,z,w-.42,.08,d-.42,metal);
      box(x+1,h+.35,z-2,2.4,.84,1.6,0x999c96);
      box(x,3.12,z,w+.18,.22,d+.18,stone);
    }
    for(const s of [-1,1]){
      const face=z+s*d/2;
      for(let j=house?0:1;j<stories;j++)for(const u of [-.36,-.12,.12,.36]){
        const wx=x+w*u,wy=j*3.2+.82;
        box(wx,wy,face,1.28,1.83,.18,stone);
        box(wx,wy+.12,face+s*.1,1.04,1.55,.08,random()<.16?0xf3c583:glass);
        box(wx,wy+.94,face+s*.16,1.1,.07,.05,stone);
        box(wx,wy,face+s*.16,.055,1.68,.05,stone);
        box(wx,wy-.1,face,1.49,.16,.48,paint);
      }
      if(!house){
        box(x,.18,face,w-.76,2.45,.22,trim);
        for(let j=-2;j<=2;j++)box(x+j*1.93,.46,face+s*.14,1.7,1.91,.11,glass);
        for(let j=-8;j<=8;j++)box(x+j*.58,2.49,face+s*.62,.58,.28,1.26,j%2?trim:paint);
      }
      if(s===side)box(x,.14,face+s*.24,1.46,2.23,.2,trim);
    }
    for(const s of [-1,1])for(let j=0;j<stories;j++)for(const v of [-2.5,0,2.5])
      box(x+s*w/2,j*3.2+.76,z+v,.09,1.7,1.22,glass);
  }
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const x=s*(12+11*i);
    building(x,-11,1,false);building(x,11,-1,false);building(x,-32,1,true);
    tree(x+3,-25,1.55);tree(x+2,5.1,1.03);
  }
  const town=new Float32Array(data);
  // Moving actors share the same mesh builder. Only their small buffer changes.
  function actors(t){
    data=[];
    for(let i=0;i<8;i++){
      const s=i%2?1:-1,x=s*((t*5+i*17+37)%128-64),z=s*1.92;
      box(x,.26,z,4,.72,1.8,[0xb44333,0xefe6ca,0x496f83,0xd09b41][i%4]);
      box(x,.98,z,2.4,.59,1.63,glass);box(x,1.57,z,2.36,.09,1.62,metal);
      for(const a of [-1,1])for(const b of [-1,1])box(x+a*1.29,.02,z+b*.85,.66,.62,.23,0x252830);
      for(const a of [-1,1])box(x+s*2,.63,z+a*.6,.06,.21,.42,0xfff4d6);
    }
    for(let i=0;i<26;i++){
      const x=(i%2?1:-1)*((i*17+t*1.18)%97-48),z=[4.98,-5.2,22,21.3][i%4],y=z>10?0:.14;
      for(const a of [-1,1])box(x+a*.15*Math.sin(t*6+i),y,z+a*.12,.17,.8,.15,metal);
      box(x,y+.77,z,.34,.68,.48,[0x863e3a,0x376574,0xd99033,0xfff7de,0x55734a][i%5]);
      const skin=[0xbd8158,0x754835,0xe4b792][i%3];
      box(x,y+1.45,z,.28,.31,.29,skin);
      box(x,y+1.69,z,.31,.12,.32,0x493a30);
      for(const a of [-1,1]){
        const swing=x-a*.13*Math.sin(t*6+i);
        box(swing,y+.72,z+a*.285,.115,.46,.12,skin);
        box(x,y+1.16,z+a*.27,.19,.26,.14,metal);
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
      distanceToEye=d;
      diffuse=max(0.,dot(normal,sun));
      albedo=color;
    }`);
  shader(gl.FRAGMENT_SHADER,`
    in vec3 lightPos,albedo;
    in float distanceToEye,diffuse;
    uniform highp sampler2D shadows;
    uniform bool depthPass;
    out vec4 pixel;
    void main(){
      if(depthPass){pixel=vec4(1.);return;}
      vec3 uv=lightPos*.5+.5;
      float shade=1.;
      if(all(lessThan(abs(lightPos),vec3(1.)))){
        for(int i=0;i<4;i++){
          vec2 offset=(vec2(i%2,i/2)-.5)/1536.;
          if(texture(shadows,uv.xy+offset).r<uv.z-.00135)shade-=.24;
        }
      }
      vec3 lit=albedo*(vec3(.67,.72,.82)+vec3(.56,.47,.32)*diffuse*shade);
      pixel=vec4(mix(lit,vec3(.81,.87,.88),smoothstep(33.,174.,distanceToEye)*.93),1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform=name=>gl.getUniformLocation(program,name);
  const pass=uniform('depthPass'),eye=uniform('eye'),forward=uniform('forward'),right=uniform('rightward'),scale=uniform('scale');
  gl.enable(gl.DEPTH_TEST);
  const {town,actors}=scene,fixed=gl.createBuffer(),mobile=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,fixed);
  gl.bufferData(gl.ARRAY_BUFFER,town,gl.STATIC_DRAW);
  function draw(buffer,count){
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);
    }
    gl.drawArrays(gl.TRIANGLES,0,count/9);
  }
  const texture=gl.createTexture(),fb=gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1536,1536);
  for(const field of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,field,gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,texture,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow target unavailable');
  gl.bindTexture(gl.TEXTURE_2D,null);
  gl.uniform1i(pass,1);gl.viewport(0,0,1536,1536);gl.clear(gl.DEPTH_BUFFER_BIT);
  draw(fixed,town.length);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.uniform1i(pass,0);
  gl.clearColor(.69,.83,.92,1);
  return function frame({x,y,z,yaw,pitch,fov},time){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(840000/(w*h)));
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const c=Math.cos(yaw),s=Math.sin(yaw),k=Math.cos(pitch);
    gl.uniform3f(eye,x,y,z);gl.uniform3f(forward,s*k,Math.sin(pitch),-c*k);
    gl.uniform3f(right,c,0,s);gl.uniform2f(scale,fov*h/w,fov);
    draw(fixed,town.length);
    const people=actors(time);
    gl.bindBuffer(gl.ARRAY_BUFFER,mobile);gl.bufferData(gl.ARRAY_BUFFER,people,gl.DYNAMIC_DRAW);
    draw(mobile,people.length);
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
    #riverwalk button[aria-pressed=true]{background:#f9dfa8;color:#182921}
    #riverwalk canvas{width:100%;min-height:100px;flex:1;touch-action:none;cursor:grab}
    #riverwalk small{display:block;color:#d1e0d6;font-size:13px}
  </style>
  <section style="padding-top:max(8px,env(safe-area-inset-top))"><div style="flex:auto"><b id="riverTitle">Millbrooke · Riverwalk</b><small>Neighborhood study · 24 buildings</small></div><button data-close style="flex:none">Back</button></section>
  <canvas tabindex="0" aria-label="Riverwalk. Drag to look around, pinch to zoom. Use arrow keys to turn or look up and down."></canvas>
  <small role="status" style="margin:8px 12px 0">Drag to look · Pinch to zoom · Hold to move</small>
  <section><button data-view="aerial">Aerial</button><button data-view="street">Main St</button><button data-view="park">Park</button></section>
  <section style="padding-top:0;padding-bottom:max(8px,env(safe-area-inset-bottom))"><button data-move="-1">Reverse</button><button data-move="1">Forward</button><button data-pause>Pause</button></section>`;
  dialog.setAttribute('aria-labelledby','riverTitle');
  document.body.append(dialog);dialog.showModal();
  const canvas=dialog.querySelector('canvas'),pause=dialog.querySelector('[data-pause]');
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false});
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
  const views={aerial:[36,57,52,-.59,-.73,.94],street:[-3,1.9,3.7,1.39,.13,1.04],park:[-17,2.1,23.4,1.97,-.085,1.02]};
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
    paused=value;pause.textContent=value?'Resume':'Pause';pause.setAttribute('aria-pressed',String(value));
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
      render(camera,time);fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);dirty=false;last=now;dialog.dataset.ready='true';
    }
    raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
};
})();
