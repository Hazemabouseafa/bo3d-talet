(()=>{
 const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const clamp=x=>Math.min(1,Math.max(0,x))
 const steps=[],measures=[]
 let scheduled=false,dirty=true
 function draw(){
  scheduled=false
  if(dirty){dirty=false;measures.forEach(fn=>fn())}
  steps.forEach(fn=>fn())
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(draw)}}
 function measure(){dirty=true;schedule()}
 if(q('.catalog')){
  const section=q('.catalog'),cards=all('.serviceCard'),tabs=all('.switches button'),folio=q('.folio')
  let current=-1,paged=false,span=0,bar=0
  function select(i){
   if(i===current)return
   current=i
   cards.forEach((card,j)=>{
    card.inert=paged&&i!==j
    card.classList.toggle('past',j<i)
    tabs[j].setAttribute('aria-pressed',i===j)
   })
  }
  measures.push(()=>{
   bar=parseInt(getComputedStyle(document.documentElement).getPropertyValue('--bar'))
   paged=!reduce.matches&&innerHeight>590
   section.classList.toggle('paged',paged)
   if(paged&&(folio.scrollHeight>folio.clientHeight+3||q(".pile").offsetHeight+q(".folioTop").offsetHeight>folio.clientHeight-10)){paged=false;section.classList.remove('paged')}
   span=section.offsetHeight-folio.offsetHeight
   current=-1
  })
  steps.push(()=>{
   if(paged)select(Math.round(2*clamp((bar-section.getBoundingClientRect().top)/Math.max(1,span))))
   else select(cards.reduce((k,c,i)=>c.getBoundingClientRect().top<=innerHeight*.52?i:k,0))
  })
  tabs.forEach((button,i)=>button.onclick=()=>{
   if(!paged)return cards[i].scrollIntoView({block:'start'})
   const y=scrollY+section.getBoundingClientRect().top-bar+span*i/2
   scrollTo({top:y,behavior:'smooth'})
  })
 }
 if(q('.cosmos')){
  const box=q('.cosmos'),hero=q('.vortex')
  steps.push(()=>{
   if(reduce.matches)return
   const x=clamp((q('#mast').offsetHeight+8-box.getBoundingClientRect().top)/(box.offsetHeight-hero.offsetHeight))
   const fold=clamp((x-.18)/.60)
   hero.style.setProperty('--fold',fold)
   hero.style.setProperty('--wave',Math.sin(Math.PI*x))
   hero.style.setProperty('--split',Math.min(1,Math.abs(.5-x)*2.5))
  })
 }
 if(q('.chart')){
  const route=q('#course'),length=route.getTotalLength(),trace=q('#progress'),bird=q('.chart .badge'),pins=all('.chart button'),entries=all('.journey article')
  trace.setAttribute('d',route.getAttribute('d'));trace.style.strokeDasharray=length
  const path=Array.from({length:501},(_,i)=>route.getPointAtLength(length*i/500))
  let last=-1,prev=-1,centers=[],focus=0
  function point(d){
   const k=d*100,b=Math.min(499,Math.floor(k)),f=k-b
   return {x:path[b].x*(1-f)+path[b+1].x*f,y:path[b].y*(1-f)+path[b+1].y*f}
  }
  pins.forEach((pin,i)=>{
   const p=point(i);pin.style.left=p.x/5+'%';pin.style.top=p.y/5+'%'
   pin.onclick=()=>scrollTo({top:centers[i]-focus,behavior:reduce.matches?'instant':'smooth'})
  })
  measures.push(()=>{
   centers=entries.map(el=>{const b=el.getBoundingClientRect();return b.top+scrollY+b.height/2})
   focus=innerHeight*(innerWidth<=760&&innerHeight>585?.69:.53)
  })
  steps.push(()=>{
   const y=scrollY+focus
   let i=0;while(i<4&&centers[i+1]<y)i++
   let d=i+clamp((y-centers[i])/(centers[i+1]-centers[i])),index=Math.round(d)
   if(index!==last){
    last=index
    entries.forEach((e,k)=>{e.classList.toggle('lit',k===index);pins[k].classList.toggle('done',k<index);if(k===index)pins[k].setAttribute('aria-current','step');else pins[k].removeAttribute('aria-current')})
   }
   if(reduce.matches)d=index
   if(prev===d)return
   prev=d
   let p=point(d)
   trace.style.strokeDashoffset=length*(1-d/5)
   bird.style.transform='translate3d('+((p.x-32)/1.7)+'%,'+((p.y-34-18*Math.abs(Math.sin(Math.PI*d)))/1.7)+'%,0)'
  })
 }
 if(q('.answers')){
  const rows=all('details'),norm=x=>x.replace(/[\u064B-\u065F]/g,'').replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').trim()
  q('.search input').oninput=e=>{
   const term=norm(e.target.value)
   rows.forEach(row=>{row.hidden=!norm(row.textContent).includes(term);if(row.hidden)row.open=false})
   q('.empty').hidden=rows.some(r=>!r.hidden)
  }
 }
 if(steps.length){
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',measure,{passive:true})
  addEventListener('pageshow',measure)
  reduce.addEventListener('change',measure)
  document.fonts.ready.then(measure)
  draw()
 }
})()
