(()=>{
 const viewer=document.querySelector('#viewer')
 const photo=viewer.querySelector('img')
 const tabs=viewer.querySelectorAll('[data-view]')
 let stage
 function show(device){
  const a=stage.querySelector('[data-shot="'+device+'"]')
  photo.src=a.href
  photo.alt=a.firstElementChild.alt
  viewer.setAttribute('aria-label',photo.alt)
  tabs.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.view===device))
 }
 document.querySelector('.portfolio').addEventListener('click',e=>{
  const a=e.target.closest('[data-shot]')
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!viewer.showModal)return
  e.preventDefault()
  stage=a.closest('.stage')
  show(a.dataset.shot)
  viewer.showModal()
 })
 tabs.forEach(btn=>btn.onclick=()=>show(btn.dataset.view))
 viewer.querySelector('.close').onclick=()=>viewer.close()
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
 viewer.addEventListener('keydown',e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key))show(e.key==='ArrowRight'?'desktop':'phone')
 })
})()
