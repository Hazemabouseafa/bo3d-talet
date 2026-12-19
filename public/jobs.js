const talent=document.querySelector('#talent'),role=talent.elements.role,choices=[...document.querySelectorAll('.jobs button')],statusBox=talent.querySelector('output')
choices.forEach((button,i)=>button.onclick=()=>{
 choices.forEach(b=>b.setAttribute('aria-pressed',b===button))
 role.value=button.querySelector('span').textContent
 document.querySelector('#chosen').textContent=role.value
 document.querySelector('.help').hidden=false
 document.querySelector('#advice').textContent=i?'احكيلنا عن مشروع ربطت فيه الواجهة بالخادم وقاعدة البيانات.':'ورّينا واجهة نفّذتها واحكيلنا إزاي حسّنت استخدامها على الموبايل.'
 statusBox.textContent=''
 talent.hidden=false
 document.querySelector('#careers').classList.add('applying')
 requestAnimationFrame(()=>{talent.scrollIntoView({block:'start'});talent.elements.name.focus({preventScroll:true})})
})
talent.onsubmit=async e=>{
e.preventDefault()
if(location.protocol==='file:'){statusBox.scrollIntoView({block:'center'});return}
if(document.body.hasAttribute('data-preview')){statusBox.textContent='دي معاينة على الواي فاي. إرسال الطلبات متاح على الموقع الرسمي.';return}
let button=talent.querySelector('button'),payload=Object.fromEntries(new FormData(talent))
for(let k of ['name','note'])if(payload[k].trim().length<(k==='name'?2:1)){talent.elements[k].focus();statusBox.textContent='اكتب الاسم وتفاصيل المشروع قبل الإرسال.';return}
button.disabled=true;statusBox.textContent='جاري حفظ الطلب…'
try{
let res=await fetch('/api/applications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
if(res.status===403){statusBox.textContent='دي نسخة معاينة. التقديم متاح على الموقع الرسمي.';return}if(res.status===422){statusBox.textContent='راجع البريد الإلكتروني ورابط السيرة الذاتية والبيانات المطلوبة.';return}
if(!res.ok)throw Error()
let data=await res.json()
if(!data.id)throw Error()
const selected=role.value;talent.reset();role.value=selected;statusBox.textContent='وصل طلبك لفريق بُعد تالت. رقم الطلب '+data.id.slice(0,8)
}catch{statusBox.textContent='تعذّر تأكيد استلام الطلب. احتفظ بالبيانات وحاول مرة تانية.'}
finally{button.disabled=false}
}

