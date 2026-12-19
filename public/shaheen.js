(()=>{async function buildFalcon(canvas,size,coarse,images){ // Coordinates of joints and landmarks in the approved 1254px pose atlas.
// framing, skull, eye, pupil, breast, left and right shoulder, tail, feet, prop
const rig={
 home:[[214,188,466],[233,102,78,73],[258,94,22,16,.38],[269,94,12,13],[232,218,65,85],[201,189,-1],[294,189,1],[175,293],[304,351]],
 web:[[631,196,447],[557,136,72,68],[576,117,24,18,.32],[588,117,12,14],[556,239,55,64],[527,210,-1],[610,219,1],[506,299],[308,349],[743,137]],
 shop:[[1051,191,444],[1080,96,71,69],[1105,89,23,19,.33],[1116,88,12,15],[1041,180,67,47],[1028,152,-1],[1102,171,1],[979,208],[197,246],[1064,250]],
 app:[[214,600,454],[206,519,73,64],[225,502,23,20,.33],[236,503,12,15],[203,633,67,80],[162,590,-1],[256,589,1],[156,694],[710,761],[236,651]],
 send:[[628,593,456],[684,555,67,57],[710,554,20,18,.36],[721,555,10,13],[623,637,76,50],[607,603,-1],[755,573,1],[539,650],[684,729],[755,603]],
 about:[[1014,594,409],[1030,500,68,68],[1050,480,23,18,.17],[1062,476,12,14],[1042,610,76,83],[1027,577,-1],[1101,575,1],[999,684],[706,760]],
 careers:[[214,1001,452],[212,947,76,72],[242,960,24,20,.62],[253,966,12,14],[193,1071,68,72],[152,1036,-1],[232,1055,1],[114,1125],[1120,1166],[310,1094]],
 faq:[[607,998,416],[562,914,70,60],[585,906,24,19,.08],[593,899,13,15],[576,1031,67,81],[540,1001,-1],[646,1018,1],[537,1113],[1111,1167],[716,887]],
 process:[[1014,1004,468],[1135,957,68,52],[1160,952,21,17,.35],[1170,951,10,12],[1064,1020,78,40],[1059,1000,-1],[1095,983,-1],[968,1038],[1052,1085],[1040,1127]]
}
if(typeof module!=='undefined')module.exports=rig

// Pose-specific articulated reliefs. Model coordinates use the art director's atlas.
function makeSurface(n){
 const [frame,H,E,P,B,L,R,T,F,A]=rig[n], [cx,cy,N]=frame
 const sat=x=>Math.max(0,Math.min(1,x))
 const ramp=(a,b,x)=>{let u=sat((x-a)/(b-a));return u*u*(3-2*u)}
 const v=[],indices=[],M=coarse?76:104
 for(let j=0;j<=M;j++)for(let i=0;i<=M;i++){
 const u=i/M,w=j/M,x=cx+u*N-Math.floor(N/2),y=cy+w*N-Math.floor(N/2)
 const volume=([a,b,rx,ry])=>Math.sqrt(Math.max(0,1-((a-x)/rx)**2-((b-y)/ry)**2))
 let head=ramp(H[1]+H[3]*1.19,H[1]+H[3]*.48,y)
 let left=ramp(L[0]+10,L[0]-48,x),right=ramp(R[0]-7,R[0]+44,x),object=0
 let foot=ramp(F[0],F[1]-4,y),tail=ramp(T[0]+6,T[0]-43,x)*ramp(T[1]-38,T[1]+14,y)
 if(n==='home'){left*=ramp(159,184,y)+ramp(162,125,x)*(1-ramp(159,184,y));right*=ramp(151,179,y)+ramp(327,359,x)*(1-ramp(151,179,y))}
 if(n==='shop'){
 left=ramp(1026,953,x)*ramp(227,164,y);right=ramp(1110,1164,x)*ramp(115,137,y)
 object=ramp(241,257,y)*ramp(983,999,x);tail*=ramp(953,930,x)+ramp(200,224,y)*(1-ramp(953,930,x));foot*=1-object
 }
 if(n==='process'){
 object=ramp(1085,1096,y)+ramp(1140,1174,x)*ramp(1043,1064,y)*(1-ramp(1085,1096,y))
 left=ramp(1075,994,x)*ramp(1043,989,y);right=ramp(1103,1056,x)*ramp(964,912,y)*(1-ramp(1021,948,x))
 }
 if(n==='send'){left=ramp(629,554,x)*ramp(657,605,y);right=ramp(740,778,x)*ramp(591,561,y);object=ramp(700,724,x)*ramp(585,605,y)}
 if(n==='web'){object=ramp(670,685,x)+ramp(203,157,y)*ramp(648,666,x)*(1-ramp(670,685,x));left*=ramp(183,223,y);right*=ramp(160,199,y)}
 if(n==='app'){object=ramp(569,602,y)*ramp(724,674,y);left*=ramp(505,554,y);right*=ramp(505,557,y)}
 if(n==='careers'){object=ramp(277,299,x)*ramp(1000,1064,y)+ramp(1136,1157,y)*(1-ramp(277,299,x)*ramp(1000,1064,y));left=ramp(1020,1111,y)*ramp(252,200,x);right=ramp(1038,1093,y)*ramp(210,270,x)}
 if(n==='about'){left=right=0}
 if(n==='faq'){object=ramp(659,675,x)*ramp(952,937,y);left*=ramp(966,1005,y);right=ramp(607,648,x)*ramp(930,952,y)}
 object=sat(object);tail=sat(tail)*(1-object)
 const flight=['shop','send','process'].includes(n)
 let ground=flight?ramp(n==='shop'?347:n==='send'?731:1149,n==='shop'?361:n==='send'?742:1158,y):ramp(F[1]-21,F[1]-5,y)
 left*=1-Math.max(object,tail,ground);right*=1-Math.max(object,tail,ground)
 head*=1-Math.max(left,right,object,ground)
 if(n==='send')head=Math.max(head,object)
 const span=Math.max(left,right)
 const wingDepth=span*(12+7*Math.sin(Math.atan2(y-L[1],x-L[0])*24)+18*Math.sin(span*2.8))
 const depth=(head*(volume(H)*49+volume(E)*5)+volume(B)*43*(1-span)+wingDepth+object*13+tail*7)*(1-ground)
 v.push(x,y,depth,u,w,head,left,right,tail,object,ground,foot)
 if(j<M&&i<M){let k=j*(M+1)+i;indices.push(k,k+1,k+M+1,k+M+1,k+1,k+M+2)}
 }
 return {v:new Float32Array(v),idx:new Uint16Array(indices)}
}

 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:'low-power'})
 if(!gl)throw Error('No GL')
 canvas.width=canvas.height=size
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec2 tex;
 layout(location=2) in vec4 bones;
 layout(location=3) in vec3 misc;
 uniform vec3 frame;
 uniform vec2 skull,body,ls,rs,tail,prop,look;
 uniform float time,tap,flutter,phase,roll,bob;
 uniform int role;
 out vec2 uv; out vec2 xy;out float lighting;
 mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec3 wing(vec3 pt,vec2 pivot,float side,float beat){
 vec3 d=pt-vec3(pivot,7.);
 float reach=clamp(length(d.xy)/165.,0.,1.);
 float lag=.67*reach;
 float lift=beat*(.68+.32*reach)+.012*sin(phase-lag)+.004*sin(phase*2.1-lag*2.);
 d.xy=turn(side*lift)*d.xy;
 d.yz=turn(.6*lift*side)*d.yz;
 vec2 elbow=pivot+vec2(side*65.,-8.);
 vec2 tip=pivot+d.xy-elbow;
 d.xy+=smoothstep(70.,140.,length(d.xy))*(turn(side*.028*sin(phase-lag))*tip-tip);
 return vec3(d.xy+pivot,d.z+7.);
 }
 void main(){
 uv=tex;xy=pos.xy;
 vec3 p=pos;
 float t=time,s=sin(t*2.07+.21*sin(t*.84)),ground=misc.y;
 float breath=.013*s+.0025*sin(t*4.14);
 float chest=(1.-bones.x)*(1.-misc.z)*(1.-misc.x);
 p.xy+=(p.xy-body)*vec2(breath*.68,breath)*chest;
 vec3 h=pos-vec3(skull,3.);
 h.xz=turn(-look.x*.159-.019*sin(.91*t))*h.xz;
 h.yz=turn(look.y*.1+.015*s+.056*tap)*h.yz;
 h.xy=turn(roll)*h.xy;
 p+=bones.x*(h-(pos-vec3(skull,3.))+vec3(.66*s,-1.86*s-2.9*tap,0.));
 p+=bones.y*(wing(pos,ls,-1.,flutter)-pos);
 p+=bones.z*(wing(pos,rs,role==8?-1.:1.,flutter)-pos);
 vec2 a=pos.xy-tail;
 p.xy+=bones.w*(turn(.032*sin(1.62*t+.5)+.035*tap)*a-a);
 if(role==4){
 vec3 anchor=vec3(751.,600.,5.)-vec3(skull,3.);
 vec3 origin=anchor;
 anchor.xz=turn(-look.x*.159-.019*sin(.91*t))*anchor.xz;
 anchor.yz=turn(look.y*.1+.015*s+.056*tap)*anchor.yz;
 anchor.xy=turn(roll)*anchor.xy;
 p=mix(p,pos+anchor-origin+vec3(.66*s,-1.86*s-2.9*tap,0.),misc.x);
 }
 p.y+=bob*(1.-ground);
 if(role==2){vec2 v=pos.xy-prop;p.xy+=misc.x*(turn(.061*sin(phase-1.3))*v-v);}
 if(role==3)p.y-=misc.x*(3.*sin(t*1.8+.012*pos.x)+4.*tap);
 if(role==7)p.y-=misc.x*(4.*sin(1.95*t)+4.*tap);
 if(role==6)p.y+=(bones.y-bones.z)*2.7*sin(t*9.5);
 if(role==8)p.y-=misc.x*bob*(1.-ground);
 p.xy=mix(p.xy,pos.xy,ground);
 lighting=(p.z-pos.z)*.0024;
 gl_Position=vec4((p.xy-frame.xy)/frame.z*vec2(2.,-2.),-p.z/480.,1.);
 }`
 const fs=`#version 300 es
 precision highp float;
 uniform sampler2D art;
 uniform vec4 eye,iris;
 uniform float angle,blink;
 uniform vec2 look;
 uniform vec3 frame;
 in vec2 uv;in vec2 xy;in float lighting;out vec4 color;
 void main(){
 vec2 q=xy-eye.xy;
 vec2 rot=vec2(cos(angle),sin(angle));
 vec2 e=vec2(dot(q,rot),dot(q,vec2(-rot.y,rot.x)))/eye.zw;
 float r=length(e);
 vec2 delta=vec2(look.x*2.85,-look.y*1.98)*(1.-smoothstep(.58,1.05,r));
 vec4 c=texture(art,uv-delta/frame.z);
 if(c.a<.008)discard;
 if(r<1.13){
 float open=clamp(blink,0.,1.);
 float seam=.41-.37*e.x*e.x;float lid=mix(seam,-1.36,open);
 float lower=mix(seam,1.43,open);float cover=(1.-smoothstep(1.016,1.17,r))*(1.-smoothstep(lid-.07,lid+.03,e.y)+smoothstep(lower-.03,lower+.07,e.y));
 float fold=1.-smoothstep(.018,.115,abs(e.y-lid));
 vec3 skin=mix(vec3(.045,.066,.177),vec3(.14,.166,.34),max(0.,1.-r));
 skin=mix(skin,vec3(.009,.016,.069),fold);
 skin+=.085*(1.-smoothstep(.01,.06,abs(e.y-lid-.114)));
 c.rgb=mix(c.rgb,skin,clamp(cover,0.,1.));
 }
 c.rgb+=lighting;
 color=c;
 }`
 const program=gl.createProgram()
 for(let [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
 const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
 
 gl.attachShader(program,shader)}
 const parallel=gl.getExtension('KHR_parallel_shader_compile')
 gl.linkProgram(program)
 if(parallel)while(!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR)){
 if(gl.isContextLost())throw Error('Context lost')
 await new Promise(requestAnimationFrame)
 }
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.viewport(0,0,size,size);gl.enable(gl.DEPTH_TEST)
 const loc={},get=k=>loc[k]||(loc[k]=gl.getUniformLocation(program,k))
 const f=(k,v)=>gl.uniform1f(get(k),v),v2=(k,a)=>gl.uniform2f(get(k),a[0],a[1])
 const buffer=gl.createBuffer(),index=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index)
 ;[[3,0],[2,3],[4,5],[3,9]].forEach(([n,at],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,48,at*4)})
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 for(let prop of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,prop,gl.CLAMP_TO_EDGE)
 let last='',count=0,prevT=-1,fade=0,role
 const cache=new Map()
 return (n,t,x,y,tap,blink)=>{
 if(n!==last){
 const img=images?images[n]:document.querySelector('[data-pose="'+n+'"] img')
 if(!images&&(!img.complete||!img.naturalWidth))return false
 const [frame,H,E,P,B,L,R,T,F,A]=rig[n]
 const mesh=cache.get(n)||makeSurface(n);cache.set(n,mesh)
 gl.bufferData(gl.ARRAY_BUFFER,mesh.v,gl.STATIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.idx,gl.STATIC_DRAW)
 count=mesh.idx.length
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D)
 gl.uniform3fv(get('frame'),frame);gl.uniform4fv(get('eye'),E.slice(0,4));f('angle',E[4])
 v2('skull',H);v2('body',B);v2('ls',L);v2('rs',R);v2('tail',T);v2('prop',A||B)
 role=Object.keys(rig).indexOf(n);gl.uniform1i(get('role'),role)
 last=n;fade=0
 }
 fade=Math.min(1,fade+Math.max(.02,Math.min(.12,t-prevT))*3.2);prevT=t
 const sin=Math.sin,fly=role===2||role===4||role===8,phase=t*(fly?5.06:2.13)+.37*sin(t*1.6)
 let flutter=fly?.083*sin(phase)+.012*sin(2*phase):role===0?.034*sin(phase)-.093*tap+.009*sin(phase*2):role===5?.004*sin(phase):.012*sin(phase)-tap*.016
 const turn=(role===7?.085:.023)*sin(t*1.54+.34*sin(t*.65))-.061*y+.025*x-.048*tap
 f('time',t);f('phase',phase);f('tap',tap);v2('look',[x*fade,y*fade])
 f('blink',blink);f('flutter',flutter*fade);f('roll',turn*fade)
 f('bob',fly?(4.6*sin(phase-1.05)+1.4*sin(1.4*t))*fade:0)
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
 return true
 }
}

;(()=>{
const all=[...document.querySelectorAll('.falcon')],motion=matchMedia('(prefers-reduced-motion:reduce)'),small=matchMedia('(pointer:coarse),(max-width:800px)')
if(!all.length||motion.matches||navigator.connection?.saveData||!window.WebGL2RenderingContext)return
let canvas=document.createElement('canvas');const visible=new Map()
let paint=null,frame=0,start=0,old=0,x=0,y=0,hx=0,hy=0,blink=2.3,active=null,touched=0,lastScroll=-500,init=false,lastActive=0
let resting=0,quietFrame=0,dragging=false
function holdRig(){
 clearTimeout(resting)
 cancelAnimationFrame(quietFrame)
 resting=setTimeout(checkStill,125)
}
function checkStill(){
 const y=scrollY
 quietFrame=requestAnimationFrame(()=>{
  if(dragging||scrollY!==y){holdRig();return}
  quietFrame=requestAnimationFrame(()=>{if(!dragging&&scrollY===y)resumeRig();else holdRig()})
 })
}
function wake(){if(!resting&&active&&!frame&&visible.size&&!document.hidden&&!motion.matches&&paint)frame=requestAnimationFrame(run)}
function choose(){
let best=0,prev=active
active=null
for(let item of all){
 if(!visible.has(item)||item.closest("[inert]"))continue
 const rect=item.getBoundingClientRect(),center=rect.top+rect.height*.5
 if(center<0||center>innerHeight)continue
 let score=1-Math.abs(center/innerHeight-.46)
 if(item.closest('.serviceCard')&&center<innerHeight*.67)score+=.24
 if(score>=best){best=score;active=item}
}
if(prev!==active){
 prev?.classList.remove('playing')
 if(active){active.append(canvas);active.classList.remove('playing');hx=hy=x=y=0;old=0;lastActive=performance.now();blink=(lastActive-start)*.001+1.7+Math.random()*2}
}
}
function run(now){
 frame=0
 if(!active||document.hidden||motion.matches||!paint)return
 const device=small.matches,interval=(device||now-lastActive>3000)?32:16
 if(resting)return; if(now-old>=interval){
 const dt=Math.min(80,now-old),k=1-Math.exp(-dt/115)
 old=now;hx+=(x-hx)*k;hy+=(y-hy)*k
 const t=(now-start)*.001
 const glance=.16*Math.sin(1.19*t+.47*Math.sin(t*2.2))+.086*Math.sin(3.74*t)
 if(t>blink+.105)blink=t+2.4+Math.random()*3.2
 const f=Math.min(1,Math.abs(t-blink)/(t<blink?.068:.105)),eye=f*f*(3-2*f)
 const react=Math.max(0,1-(now-touched)/700)
 try{if(paint(active.dataset.pose,t,hx+glance*(1-Math.abs(hx)),hy+.072*Math.sin(t*2.21),Math.sin(react*Math.PI),eye))active.classList.add('playing')}catch{stop();return}
 }
 wake()
}
function stop(){paint=null;active?.classList.remove('playing');canvas.remove()}
function startWorker(renderer){
let draw,coarse=false,images={},surface
self.onmessage=async({data:m})=>{
try{
if(m.surface){
surface=m.surface;coarse=m.coarse
surface.addEventListener('webglcontextlost',()=>postMessage('failed'))
draw=await renderer(surface,m.size,coarse,images)
postMessage('ready')
}else{
if(m.bitmap)images[m.args[0]]=m.bitmap
const painted=draw(...m.args)
postMessage(painted?m.args[0]:'failed')
}
}catch{postMessage('failed')}
}
}
function engine(size){
 const local=()=>buildFalcon(canvas,size,matchMedia('(pointer:coarse)').matches,null)
 if(!canvas.transferControlToOffscreen||!window.Worker||!window.createImageBitmap)return local()
 return new Promise(resolve=>{
 let worker,url,done=false,broken=false,busy=false,readyPose='',known=new Set()
 function fail(){
 if(broken)return
 broken=true;worker?.terminate()
 if(url)URL.revokeObjectURL(url)
 const fresh=document.createElement('canvas')
 canvas.replaceWith(fresh);canvas=fresh
 active?.classList.remove('playing')
 local().then(fn=>{if(done){paint=fn;wake()}else resolve(fn)}).catch(stop)
 }
 try{
 url=URL.createObjectURL(new Blob(['('+startWorker.toString()+')('+buildFalcon.toString()+')'],{type:'text/javascript'}))
 worker=new Worker(url)
 worker.onerror=fail
 worker.onmessage=({data})=>{
 if(data==='failed')return fail()
 if(data==='ready'){
 URL.revokeObjectURL(url);url=null;done=true
 resolve((...args)=>{
 const pose=args[0]
 if(!busy&&!broken){
 busy=true
 if(known.has(pose))worker.postMessage({args})
 else{
 const img=active.querySelector('img')
 img.decode().then(()=>createImageBitmap(img,{premultiplyAlpha:'none'})).then(bitmap=>{
 if(broken){bitmap.close();return}
 known.add(pose);worker.postMessage({args,bitmap},[bitmap])
 }).catch(fail)
 }
 }
 return readyPose===pose
 })
 }else{busy=false;readyPose=data;if(active?.dataset.pose===data&&!resting)active.classList.add('playing')}
 }
 const surface=canvas.transferControlToOffscreen()
 worker.postMessage({surface,size,coarse:matchMedia('(pointer:coarse)').matches},[surface])
 }catch{fail()}
 })
}
async function boot(){
 if(resting||init||!active||!visible.size||motion.matches||document.hidden)return
 init=true
 
 try{
 const width=Math.max(...all.map(a=>a.offsetWidth))
 const dim=Math.round(Math.min(small.matches?448:712,Math.max(220,width*Math.min(2,devicePixelRatio*1.55))))
 paint=await engine(dim);start=performance.now();touched=start-900
 wake()
 }catch(e){console.warn(e);stop()}
}
const observer=new IntersectionObserver(entries=>{
 for(let e of entries){if(e.isIntersecting&&e.intersectionRatio>.15)visible.set(e.target,e.intersectionRatio);else visible.delete(e.target)}
 if(resting)return;choose()
 if(!init&&visible.size&&!resting){
 const begin=()=>{if('requestIdleCallback'in window)requestIdleCallback(boot,{timeout:900});else boot()}
 if(document.documentElement.classList.contains('arriving'))setTimeout(begin,500)
 else requestAnimationFrame(()=>requestAnimationFrame(begin))
}
 wake()
},{threshold:[0,.15,.25,.42,.55,.7,.9,1]})
for(const el of all){
 observer.observe(el)
 el.addEventListener('pointerdown',()=>{touched=performance.now();wake()},{passive:true})
}
let pending=false,px,py
addEventListener('pointermove',e=>{if(!active||e.pointerType!=='mouse')return
lastActive=performance.now();px=e.clientX;py=e.clientY;if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;if(!active)return;let r=active.getBoundingClientRect();x=Math.tanh((px-r.left-r.width*.54)/300);y=Math.tanh((py-r.top-r.height*.35)/260)})},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>{x=y=0})
function resumeRig(){resting=0;choose();if(!init&&active){if(window.requestIdleCallback)requestIdleCallback(boot,{timeout:600});else setTimeout(boot,50)}wake()}
addEventListener('scroll',holdRig,{passive:true})
addEventListener('touchmove',()=>{dragging=true;holdRig()},{passive:true})
for(const type of ['touchend','touchcancel'])addEventListener(type,()=>{if(dragging){dragging=false;holdRig()}},{passive:true})
addEventListener('pagehide',()=>{dragging=false})
canvas.addEventListener('webglcontextlost',stop)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!resting)resumeRig()})
motion.addEventListener('change',()=>{if(motion.matches)active?.classList.remove('playing');else wake()})
})()
})()