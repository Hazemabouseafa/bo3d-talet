(()=>{const b=document.querySelector('header .menu'),n=document.querySelector('#siteLinks')
function show(v){n.classList.toggle('open',v);b.setAttribute('aria-expanded',v);b.textContent=v?'×':'☰'}
b.onclick=()=>show(!n.classList.contains('open'))
document.addEventListener('click',e=>{if(!b.contains(e.target))show(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('open')){show(false);b.focus()}})
})()
;
;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const targets='a[href$="#start"].cta,.end .fb,.logos .set a,#careers .jobs button'
 const trail='<svg class="launch-line" aria-hidden="true" focusable="false">'+('<rect x="2" y="2" rx="10" ry="10" pathLength="100"/>').repeat(3)+'</svg>'
 document.querySelectorAll(targets).forEach(el=>{
  const start=el.matches('a.cta')
  if(start&&!el.textContent.trim().startsWith('ابدأ مشروعك'))return
  if(start){el.classList.add('fly-start');el.insertAdjacentHTML('beforeend',trail)}
  if(el.matches('.fb'))el.querySelector('.orb').insertAdjacentHTML('afterbegin','<i class="plume" aria-hidden="true"></i><i class="plume" aria-hidden="true"></i>')
  if(el.matches('.jobs button'))el.insertAdjacentHTML('beforeend','<span class="perch" aria-hidden="true"></span>')
  let hover=false,focus=false,timer=0,rect,frame=0,px=0,py=0
  function clear(){
   clearTimeout(timer);cancelAnimationFrame(frame);frame=0
   el.style.removeProperty('--tx');el.style.removeProperty('--ty')
   if(!hover&&!focus)el.classList.remove('fly-on')
  }
  function show(){el.classList.add('fly-on')}
  el.addEventListener('pointerenter',e=>{
   if(e.pointerType==='touch')return
   hover=true;show()
   if(start)rect=el.getBoundingClientRect()
  })
  el.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'){hover=false;clear()}})
  el.addEventListener('focus',()=>{focus=el.matches(':focus-visible');if(focus)show()})
  el.addEventListener('blur',()=>{focus=false;clear()})
  el.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch')return
   clearTimeout(timer);show();timer=setTimeout(clear,850)
  },{passive:true})
  el.addEventListener('pointercancel',()=>{hover=focus=false;clear()},{passive:true})
  if(start)el.addEventListener('pointermove',e=>{
   if(!hover||!rect||reduced.matches||e.pointerType==='touch')return
   px=e.clientX;py=e.clientY
   if(!frame)frame=requestAnimationFrame(()=>{
    frame=0
    const clamp=v=>Math.min(1,Math.max(-1,v))
    el.style.setProperty('--tx',clamp(2*(px-rect.left)/rect.width-1)*6+'px')
    el.style.setProperty('--ty',clamp(2*(py-rect.top)/rect.height-1)*3+'px')
   })
  },{passive:true})
 })
})()
;
(()=>{const q=s=>document.querySelector(s),mast=q('#mast'),services=q('#services'),start=q('#start'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
let pending=false,current,compactState
function refresh(){
 pending=false
 const compact=scrollY>(mast.classList.contains('small')?24:56)
 if(services){
 const active=scrollY>innerHeight&&start.getBoundingClientRect().top<innerHeight*.48?'#start':'#home'
 if(current!==active){
 mast.querySelectorAll('[aria-current]').forEach(a=>a.removeAttribute('aria-current'))
 mast.querySelector('a[href="'+active+'"]:is(nav a,.cta)')?.setAttribute('aria-current','location')
 current=active
 }
 }
 if(compactState!==compact){compactState=compact;mast.classList.toggle('small',compact)}
}
refresh()
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(refresh)}},{passive:true})
addEventListener('pageshow',refresh)
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]')
 if(!a||a.target||reduce||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.origin!==location.origin||a.pathname===location.pathname||!a.pathname.endsWith('.html'))return
 try{sessionStorage.setItem('wingPath',a.pathname)}catch{}
})
q('.crossWing').addEventListener('animationend',e=>e.target.remove())
if(location.protocol.startsWith('http')&&!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType||'')){
 const ready=new Set()
 function hint(e){
 const a=e.target.closest('a[href]')
 if(!a||a.origin!==location.origin||a.pathname===location.pathname||!a.pathname.endsWith('.html')||ready.has(a.pathname))return
 const link=document.createElement('link')
 link.rel='prefetch';link.href=a.pathname;link.as='document'
 ready.add(a.pathname);document.head.append(link)
 }
 mast.addEventListener('pointerover',hint,{passive:true});mast.addEventListener('focusin',hint)
}
const strip=q('.logos'),hero=q('.splash'),bird=q('.explorer')
if(!strip)return
if(!reduce&&matchMedia('(hover:hover)').matches){
 hero.addEventListener('pointermove',e=>{
 const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
 bird.style.setProperty('--mx',x*42+'%');bird.style.setProperty('--my',y*35+'%');bird.style.setProperty('--wide',1+y*.31)
 })
 hero.addEventListener('pointerleave',()=>['--mx','--my','--wide'].forEach(k=>bird.style.removeProperty(k)))
 let frame
 function glide(speed){
 const anim=q('.belt').getAnimations()[0]
 if(!anim)return
 cancelAnimationFrame(frame)
 const t=performance.now(),from=anim.playbackRate
 function tick(now){
 let k=Math.min(1,(now-t)/460)
 anim.updatePlaybackRate(speed+(from-speed)*(1-k)**3)
 if(k<1)frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
 }
 strip.onpointerenter=()=>glide(.025)
 strip.onpointerleave=()=>glide(1)
}
})()
;

if(!CSS.supports("field-sizing:content")){
 const touchLayout=matchMedia("(pointer:coarse),(max-width:760px)")
 document.querySelectorAll("textarea").forEach(field=>{
 const fit=()=>{field.style.height="";if(touchLayout.matches&&field.value){field.style.height=Math.max(field.offsetHeight,field.scrollHeight+2)+"px"}}
 field.addEventListener("input",fit)
 field.form?.addEventListener("reset",()=>requestAnimationFrame(fit))
 touchLayout.addEventListener("change",fit)
 })
}
