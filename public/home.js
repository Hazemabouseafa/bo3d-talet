
if(location.hash==="#about")location.replace("about.html");if(location.hash==="#careers")location.replace("careers.html");
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches


if(navigator.share)$('form button').textContent='مشاركة طلب المشروع';$('form').onsubmit=async e=>{e.preventDefault();let msg='أهلاً بُعد تالت، محتاج '+$('select').value+'\n'+$('textarea').value;if(navigator.share){try{await navigator.share({text:msg});return}catch(e){if(e.name=='AbortError')return}}try{await navigator.clipboard.writeText(msg)}catch{let t=document.createElement('textarea');t.value=msg;document.body.append(t);t.select();let ok=document.execCommand('copy');t.remove();if(!ok){$('output').textContent=msg;return}}$('output').textContent='تم نسخ الطلب. تقدر تبعته لفريق بُعد تالت في المحادثة.'}
let replica=$('.set').cloneNode(true)
replica.setAttribute('aria-hidden','true')
replica.querySelectorAll('a').forEach(a=>a.tabIndex=-1)
$('.belt').append(replica)
new IntersectionObserver(([e])=>{$('.belt').style.animationPlayState=e.isIntersecting?'':'paused'}).observe($('.clients'))
const pile=all('.serviceCard')
pile.forEach((card,i)=>card.querySelector('a').onclick=()=>{$('#start select').selectedIndex=i})
if(location.hash==='#work')location.replace('#services')
