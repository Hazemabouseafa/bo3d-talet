(()=>{
 const strip=document.querySelector('.team-strip')
 const cards=[...strip.querySelectorAll('.founder')]
 if(matchMedia('(max-width:1000px)').matches){
  const middle=cards[2]
  strip.scrollLeft=middle.offsetLeft+(middle.offsetWidth-strip.clientWidth)/2
 }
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
  if(card){set(card);card.scrollIntoView({block:'center',inline:'center',behavior:'instant'})}
 }
 window.addEventListener('hashchange',follow)
 follow()
})()
