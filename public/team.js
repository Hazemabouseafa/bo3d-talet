(()=>{
 const strip=document.querySelector('.team-strip')
 const cards=[...strip.querySelectorAll('.founder')]
 const compact=matchMedia('(max-width:1000px)')
 const detail=document.createElement('p')
 detail.className='team-detail'
 detail.id='team-detail'
 detail.setAttribute('aria-live','polite')
 strip.after(detail)
 let active,selected,frame=0
 function syncCenter(){
  frame=0
  if(!compact.matches)return
  const mid=window.innerHeight/2
  let nearest=selected,distance=Infinity
  for(const card of cards){
   if(selected)break
   const rect=card.getBoundingClientRect()
   const gap=Math.hypot(rect.top+rect.height/2-mid,rect.left+rect.width/2-innerWidth/2)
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
  for(const card of cards)card.setAttribute('aria-controls',compact.matches?detail.id:card.querySelector('.founder-bio').id)
  observer.disconnect()
  window.removeEventListener('scroll',schedule)
  if(compact.matches)observer.observe(strip)
 }
 watch()
 compact.addEventListener('change',watch)
 window.addEventListener('resize',schedule)
 function set(active){
  selected=active
  detail.textContent=active?active.querySelector('.founder-bio').textContent:''
  schedule()
  cards.forEach(card=>card.setAttribute('aria-expanded',String(card===active)))
 }
 for(const card of cards){
  card.onclick=()=>{card.classList.remove('hovering');set(card.getAttribute('aria-expanded')==='true'?null:card)}
  card.onpointerenter=e=>{if(!compact.matches&&e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches){set(null);card.classList.add('hovering')}}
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
