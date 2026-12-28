(()=>{
 const strip=document.querySelector('.team-strip')
 const cards=[...strip.querySelectorAll('.founder')]
 const compact=matchMedia('(max-width:1000px)')
 let active,frame=0
 function syncCenter(){
  frame=0
  if(!compact.matches)return
  const mid=window.innerHeight/2
  let nearest,distance=Infinity
  for(const card of cards){
   const rect=card.getBoundingClientRect()
   const gap=Math.abs(rect.top+rect.height/2-mid)
   if(gap<distance){nearest=card;distance=gap}
  }
  if(nearest===active)return
  active?.classList.remove('in-center')
  active=nearest
  active.classList.add('in-center')
 }
 function schedule(){
  if(!frame)frame=requestAnimationFrame(syncCenter)
 }
 const observer=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&compact.matches){
   window.addEventListener('scroll',schedule,{passive:true})
   schedule()
  }else window.removeEventListener('scroll',schedule)
 })
 function watch(){
  observer.disconnect()
  window.removeEventListener('scroll',schedule)
  if(compact.matches)observer.observe(strip)
 }
 watch()
 compact.addEventListener('change',watch)
 window.addEventListener('resize',schedule)
 function set(active){
  cards.forEach(card=>card.setAttribute('aria-expanded',String(card===active)))
 }
 for(const card of cards){
  card.onclick=()=>{card.classList.remove('hovering');set(card.getAttribute('aria-expanded')==='true'?null:card)}
  card.onpointerenter=e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches){set(null);card.classList.add('hovering')}}
  card.onpointerleave=()=>card.classList.remove('hovering')
 }
 strip.onkeydown=e=>{if(e.key==='Escape'){cards.forEach(c=>c.classList.remove('hovering'));set(null)}}
 function follow(){
  const card=cards.find(c=>'#'+c.id===location.hash)
  if(card){set(card);card.scrollIntoView({block:'center',inline:'center',behavior:'instant'})}
 }
 window.addEventListener('hashchange',follow)
 follow()
})()
