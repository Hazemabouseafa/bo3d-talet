(()=>{
 const strip=document.querySelector('.team-strip')
 const cards=[...strip.querySelectorAll('.founder')]
 const compact=matchMedia('(max-width:1000px)')
 let active=2,step=0,frame=0
 function syncCenter(){
  frame=0
  if(!compact.matches||!step)return
  const next=Math.max(0,Math.min(cards.length-1,Math.round(strip.scrollLeft/step)))
  if(next===active)return
  cards[active].classList.remove('in-center')
  active=next
  cards[active].classList.add('in-center')
 }
 function align(){
  if(!compact.matches)return
  step=cards[1].offsetLeft-cards[0].offsetLeft
  strip.scrollLeft=step*active
  cards[active].classList.add('in-center')
 }
 align()
 new ResizeObserver(align).observe(strip)
 strip.addEventListener('scroll',()=>{
  if(!frame)frame=requestAnimationFrame(syncCenter)
 },{passive:true})
 if(!strip.querySelector('button'))return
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
  if(card){set(card);if(compact.matches){cards[active].classList.remove("in-center");active=cards.indexOf(card);align()}card.scrollIntoView({block:'center',inline:'center',behavior:'instant'})}
 }
 window.addEventListener('hashchange',follow)
 follow()
})()
