'use strict'
const $=s=>document.querySelector(s)
const login=$('#login'),main=$('main'),dialog=$('dialog'),form=$('#edit'),period=$('#period')
const stages={lead:'محتمل',offer:'عرض سعر',won:'اشترى',lost:'لم يتعاقد'}
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const cash=n=>'<bdi dir="ltr">'+(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi> ج.م'
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Cairo'})
const opt=(value,label)=>'<option value="'+value+'">'+esc(label)+'</option>'
const founder=i=>db.names?.[i-1]||'مؤسس '+i
let db,tab='home',draft
async function api(body){
 const r=await fetch('/founders/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 const data=await r.json()
 if(r.status===401){
  dialog.close();main.hidden=true;login.hidden=false
  if(db)location.reload()
 }
 if(!r.ok)throw Error(data.error||'تعذر الاتصال')
 return data
}
function show(data){
 if(db&&data.rev<db.rev)return
 db=data
 login.hidden=true;main.hidden=false
 $('#account').textContent=founder(db.user)
 const selected=period.value
 const months=[...new Set([today(),...db.entries.map(e=>e.date)].map(s=>s.slice(0,7)))].sort().reverse()
 period.innerHTML=opt('','كل الفترات')+months.map(m=>opt(m,new Date(m+'-01T12:00').toLocaleDateString('ar-EG',{month:'long',year:'numeric'}))).join('')
 if(months.includes(selected))period.value=selected
 render()
}
function render(){
 const names={home:'ملخص الحسابات',clients:'العملاء',ledger:'سجل الحركات'}
 $('#title').textContent=names[tab]
 period.hidden=tab==='clients'
 for(const btn of document.querySelectorAll('[data-tab]')){
  btn.classList.toggle('active',btn.dataset.tab===tab)
  $('#'+btn.dataset.tab).hidden=btn.dataset.tab!==tab
 }
 const customers=new Map(db.clients.map(c=>[c.id,{...c,paid:0}]))
 let income=0,cost=0
 const list=db.entries.filter(e=>{
  const included=e.date.startsWith(period.value)
  if(!e.cancelled){
   if(e.client){
    customers.get(e.client).paid+=e.amount
    if(included)income+=e.amount
   }else if(included)cost+=e.amount
  }
  return included
 }).sort((a,b)=>b.date.localeCompare(a.date))
 const people=[...customers.values()]
 let due=0,bought=0,active=0
 for(const c of people){
  if(c.paid)c.stage='won'
  if(c.stage==='won'){bought++;due+=Math.max(0,c.price-c.paid)}
  else if(c.stage!=='lost')active++
 }
 const net=income-cost,share=Math.floor(Math.max(net,0)/3)
 function rows(items){
  return items.map(e=>`<div class="row ${e.cancelled?'cancelled':''}">
  <div><b>${e.client?esc(customers.get(e.client).name||customers.get(e.client).phone):'مصروف'}</b> ${esc(e.note)}
  <small>${e.date} · ${esc(founder(e.by))}${e.cancelled?' · ألغاه '+esc(founder(e.cancelled.by)):''}</small></div>
  <b class="${e.client?'positive':'negative'}">${e.client?'+':'−'} ${cash(e.amount)}</b>
  ${!e.cancelled?'<button data-void="'+e.id+'">إلغاء الحركة</button>':''}</div>`).join('')||'<p class="empty">مفيش حركات في الفترة دي.</p>'
 }
 $('#home').innerHTML=`<div class="grid"><div class="panel hero">صافي المقبوضات بعد المصاريف
 <strong>${cash(net)}</strong><div class="line">نصيب كل مؤسس <b>${cash(share)}</b></div>
 <small>${net<0?'الفترة دي فيها عجز، مفيش مبلغ للتوزيع.':'توزيع تقديري بالتساوي بينكم · المتبقي '+cash(net-share*3)}</small></div>
 <div class="panel"><div class="line">المقبوضات<b class="positive">${cash(income)}</b></div>
 <div class="line">المصاريف<b class="negative">${cash(cost)}</b></div>
 <p class="muted">الحساب حسب تاريخ الدفع. نصيب كل مؤسس تقديري للفترة المختارة، قبل أي توزيعات أو سحوبات.</p></div></div>
 <h2>العملاء <small>كل الفترات</small></h2>
 <div class="panel tags"><div>محتملين وعروض سعر<b>${active}</b></div><div>اشتروا<b>${bought}</b></div><div>نسبة الشراء<b>${people.length?(100*bought/people.length).toFixed(1)+'%':'—'}</b></div><div>متبقي على المشترين<b>${cash(due)}</b></div></div>
 <h2>آخر الحركات</h2>${rows(list.slice(0,5))}`
 $('#ledger').innerHTML=rows(list)
 const query=$('#search').value.trim().toLowerCase().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632)
 $('#people').innerHTML=people.filter(c=>(!$('#filter').value||c.stage===$('#filter').value)&&(c.name.toLowerCase().includes(query)||c.phone.includes(query.replace(/[ +()-]/g,'')))).map(c=>`
 <div class="row"><div><b>${esc(c.name||'بدون اسم')}</b> · ${stages[c.stage]}
 <small><bdi>+${c.phone}</bdi> · ${esc(founder(c.by))}</small>${esc(c.note)}</div>
 <div>مدفوع ${cash(c.paid)}<small>${c.price?'الاتفاق '+cash(c.price)+' · باقي '+cash(Math.max(0,c.price-c.paid)):''}</small></div>
 <a target="_blank" rel="noopener noreferrer" href="https://wa.me/${c.phone}">واتساب ↗</a>
 <button data-edit="${c.id}">تعديل</button><button data-pay="${c.id}">+ دفعة</button></div>`).join('')||'<p class="empty">مفيش عملاء مطابقين.</p>'
}
function openForm(type,id){
 const c=db.clients.find(x=>x.id===id)||{}
 draft={action:type==='payment'||type==='expense'?'entry':type,id,kind:type,rev:db.rev}
 $('#save').textContent='حفظ'
 $('dialog output').textContent=''
 $('dialog h2').textContent=({client:id?'تعديل العميل':'إضافة عميل',payment:'تسجيل دفعة',expense:'تسجيل مصروف',void:'إلغاء الحركة'})[type]
 let html=''
 if(type==='client'){
  html=`<label>رقم واتساب<input name="phone" dir="ltr" type="tel" placeholder="01xxxxxxxxx" required maxlength="40" value="${esc(c.phone)}"></label>
  <label>الاسم أو الشركة<input name="name" maxlength="90" value="${esc(c.name)}"></label>
  <label>الحالة قبل تسجيل الدفعات<select name="stage">${Object.entries(stages).map(([k,v])=>opt(k,v)).join('')}</select></label>
  <small>أي دفعة سارية بتغيّر الحالة تلقائيًا إلى اشترى.</small>
  <label>إجمالي الاتفاق بالجنيه، اختياري<input name="price" inputmode="decimal" value="${c.price?c.price/100:''}"></label>
  <label>ملاحظات<textarea name="note" maxlength="500">${esc(c.note)}</textarea></label>`
 }else if(type==='void'){
  const entry=db.entries.find(e=>e.id===id)
  html='<p>هتلغي حركة بقيمة '+cash(entry.amount)+'؟ هتفضل موجودة في السجل وهتخرج من الحسابات.</p>'
  $('#save').textContent='تأكيد الإلغاء'
 }else{
  if(type==='payment'){
   if(!db.clients.length)return openForm('client')
   html='<label>العميل<select name="client" required>'+opt('','اختار العميل')+db.clients.map(x=>opt(x.id,x.name+' · '+x.phone)).join('')+'</select></label>'
  }
  html+=`<label>المبلغ بالجنيه<input name="amount" inputmode="decimal" required></label>
  <label>التاريخ<input type="date" name="date" required max="${today()}" value="${today()}"></label>
  <label>${type==='expense'?'بند المصروف':'تفاصيل الدفعة'}<input name="note" maxlength="150" ${type==='expense'?'required':''}></label>`
 }
 $('#fields').innerHTML=html
 if(c.stage&&type==='client')form.elements.stage.value=c.stage
 if(type==='payment'&&id)form.elements.client.value=id
 dialog.showModal()
}
main.onclick=e=>{
 const d=e.target.dataset
 if(d.tab){tab=d.tab;render()}
 if(d.add)openForm(d.add)
 if(d.edit)openForm('client',d.edit)
 if(d.pay)openForm('payment',d.pay)
 if(d.void)openForm('void',d.void)
}
$('#close').onclick=()=>dialog.close()
$('#search').oninput=$('#filter').onchange=period.onchange=render
login.onsubmit=form.onsubmit=async e=>{
 e.preventDefault()
 const f=e.target,btn=f.querySelector('button:not([type=button])')
 btn.disabled=true
 try{
  const body={...(f===login?{action:'login'}:draft),...Object.fromEntries(new FormData(f))}
  const data=await api(body)
  if(body.action==='client'){tab='clients';$('#filter').value=$('#search').value=''}
  if(body.action==='entry'){tab='ledger';if(!body.date.startsWith(period.value))period.value=''}
  login.reset();dialog.close();show(data)
 }catch(err){f.querySelector('output').textContent=err.message}
 finally{btn.disabled=false}
}
$('#logout').onclick=async()=>{try{await api({action:'logout'});location.reload()}catch{$('#notice').textContent='تعذر تسجيل الخروج، حاول تاني'}}
async function sync(){
 try{
  const data=await api({action:'read'})
  if(!db||data.rev>db.rev)show(data)
  $('#notice').textContent=''
 }catch{if(db)$('#notice').textContent='تعذر التحديث، تحقق من الاتصال.';else login.hidden=false}
}
sync()
setInterval(()=>{if(db&&!document.hidden&&!dialog.open)sync()},20000)
