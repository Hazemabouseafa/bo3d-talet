const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path')
const id=()=>crypto.randomBytes(32).toString('hex')
const fail=(message,status=400)=>{throw Object.assign(new Error(message),{status})}
const clean=(x,n)=>typeof x==='string'&&x.trim().length<=n?x.trim():fail('راجع طول البيانات')
const digits=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632)
function phone(raw){
 let p=digits(clean(raw,40)).replace(/[() +.-]/g,'').replace(/^00/,'').replace(/^01/,'201')
 if(!/^[1-9]\d{7,14}$/.test(p)||p.startsWith('20')&&!/^201[0125]\d{8}$/.test(p))fail('اكتب رقم واتساب صحيح مع كود البلد')
 return p
}
function money(input){
 const s=digits(clean(input,14)).replace('٫','.')
 if(!/^\d{1,9}(\.\d{1,2})?$/.test(s))fail('راجع المبلغ بالجنيه والقروش')
 return Math.round(Number(s)*100)
}
function change(state,b,user){
 const {clients,entries}=state
 const stamp={by:user,time:new Date().toISOString()}
 if(b.action==='client'){
  const old=clients.find(c=>c.id===b.id)
  if(b.id&&!old)fail('العميل غير موجود')
  const c={id:old?.id||id(),name:clean(b.name,90),phone:phone(b.phone),note:clean(b.note,500),stage:b.stage,price:money(b.price||'0'),...stamp}
  if(!['lead','offer','won','lost'].includes(c.stage))fail('اختار حالة العميل')
  if(clients.some(x=>x.phone===c.phone&&x.id!==c.id))fail('الرقم مسجل بالفعل، ابحث عنه في العملاء')
  if(old)Object.assign(old,c)
  else clients.unshift(c)
 }else if(b.action==='void'){
  const e=entries.find(x=>x.id===b.id&&!x.cancelled)
  if(!e)fail('الحركة غير موجودة')
  e.cancelled=stamp
 }else if(b.action==='entry'){
  const amount=money(b.amount),date=clean(b.date,10),note=clean(b.note,150)
  if(!amount||!date.match(/^\d{4}-\d\d-\d\d$/)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date>new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Cairo'}))fail('راجع المبلغ وتاريخ الحركة')
  const expense=b.kind==='expense'
  if(!expense&&(b.kind!=='payment'||!clients.some(c=>c.id===b.client)))fail('اختار العميل')
  if(expense&&!note)fail('اكتب بند المصروف')
  entries.unshift({id:id(),kind:b.kind,amount,date,note,client:expense?null:b.client,...stamp})
 }else fail('طلب غير صالح')
}
function setup(){
 const keys=[1,2,3].map(i=>process.env['FOUNDER_'+i])
 if(!keys.some(Boolean))return null
 function disabled(reason,code){
  console.error('[founders] Dashboard disabled: '+reason)
  return (_req,_res,_url,send)=>send(503,{error:'لوحة المؤسسين غير متاحة مؤقتًا. راجع إعدادات التشغيل.',code})
 }
 const invalidKeys=keys.flatMap((k,i)=>!k||k.trim().length<24||k.length>256||k!==k.trim()?['FOUNDER_'+(i+1)]:[])
 if(invalidKeys.length)return disabled('Missing or malformed runtime secrets: '+invalidKeys.join(', '),'CONFIG_KEYS')
 if(new Set(keys).size!==3)return disabled('Each founder needs a distinct secret','CONFIG_KEYS')
 const names=[1,2,3].map(i=>process.env['FOUNDER_'+i+'_NAME']?.trim()||'مؤسس '+i)
 // Never derive the trusted login origin from incoming request headers.
 const explicit=process.env.FOUNDERS_ORIGIN?.trim()
 const fallback=process.env.DEFAULT_FOUNDERS_ORIGIN?.trim()
 let address=explicit||fallback||process.env.COOLIFY_URL?.trim()
 if(fallback&&[fallback+'/founders',fallback+'/founders/',fallback.replace(/^https:\/\//,'')].includes(explicit))address=fallback
 const invalid=()=>disabled('Set FOUNDERS_ORIGIN at runtime to one HTTPS site URL without a path','CONFIG_ORIGIN')
 if(!address||/[,\s\\]/.test(address))return invalid()
 let origin
 try{origin=new URL(address)}catch{return invalid()}
 if(origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)return invalid()
 const secure=origin.protocol==='https:'
 if(!secure&&!(explicit&&origin.protocol==='http:'&&origin.hostname==='127.0.0.1'&&process.env.NODE_ENV!=='production'))return invalid()
 const cookie=secure?'__Host-founders':'founders'
 const dir=path.resolve('data')
 fs.mkdirSync(dir,{recursive:true,mode:0o700})
 const sessions=new Map(),attempts=new Map()
 const hash=x=>crypto.createHash('sha256').update(x).digest()
 const file=n=>path.join(dir,n+'.json')
 let state={rev:0,clients:[],entries:[]}
 // Immutable, numbered snapshots. Publish only after the complete file has been flushed.
 function refresh(){
  const revisions=fs.readdirSync(dir).filter(x=>/^\d+\.json$/.test(x)).map(x=>parseInt(x))
  const rev=revisions.reduce((a,b)=>Math.max(a,b),0)
  if(rev!==state.rev){
   const next=JSON.parse(fs.readFileSync(file(rev),'utf8'))
   if(next.rev!==rev)throw Error('Invalid revision')
   state=next
  }
 }
 refresh()
 function save(next){
  const tmp=path.join(dir,id()+'.tmp')
  fs.writeFileSync(tmp,JSON.stringify(next),{flag:'wx',mode:0o600,flush:true})
  try{fs.linkSync(tmp,file(next.rev))}finally{fs.unlinkSync(tmp)}
  state=next
  if(next.rev>20)fs.rmSync(file(next.rev-20),{force:true})
 }
 setInterval(()=>{for(const map of [sessions,attempts])for(const [key,v] of map)if(v.until<Date.now())map.delete(key)},60000).unref()
 return async(req,res,url,send)=>{
  res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
  res.setHeader('X-Robots-Tag','noindex, nofollow')
  if(req.headers.host!==origin.host)return send(403,{})
  if(req.method==='GET'){
   const name=new Map([['/founders','index.html'],['/founders/','index.html'],['/founders/app.js','app.js'],['/founders/style.css','style.css']]).get(url)
   if(!name)return send(404,{})
   res.setHeader('Content-Type',({'index.html':'text/html','app.js':'text/javascript','style.css':'text/css'})[name]+'; charset=utf-8')
   return res.end(fs.readFileSync(path.join('founders',name)))
  }
  if(req.method!=='POST'||url!=='/founders/api'||req.headers.origin!==origin.origin||req.headers['content-type']!=='application/json')return send(403,{})
  try{
   let body=''
   req.setEncoding('utf8')
   for await(const chunk of req){body+=chunk;if(body.length>8192)fail('طلب كبير')}
   const b=JSON.parse(body),now=Date.now()
   const token=(req.headers.cookie||'').split('; ').find(x=>x.startsWith(cookie+'='))?.split('=')[1]
   const setCookie=t=>res.setHeader('Set-Cookie',cookie+'='+t+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+(t?28800:0)+(secure?'; Secure':''))
   let session=sessions.get(token)
   if(b.action==='logout'){sessions.delete(token);setCookie('');return send(200,{})}
   if(b.action==='login'){
    const ip=req.socket.remoteAddress
    let a=attempts.get(ip)
    if(!a||a.until<now)attempts.set(ip,a={count:0,until:now+60000})
    if(++a.count>15)fail('استنى دقيقة وحاول تاني',429)
    const key=hash(clean(b.key,256))
    const user=keys.map(k=>crypto.timingSafeEqual(key,hash(k))).indexOf(true)+1
    if(!user)fail('مفتاح الدخول غير صحيح',401)
    sessions.delete(token)
    const t=id()
    session={user,until:now+28800000}
    sessions.set(t,session);setCookie(t)
   }
   if(!session||session.until<=now)fail('سجّل الدخول',401)
   refresh()
   if(!['login','read'].includes(b.action)){
    if(b.rev!==state.rev)fail('البيانات اتغيرت. حدّث الصفحة وراجع آخر حركة قبل الحفظ.',409)
    const next=structuredClone(state)
    change(next,b,session.user)
    next.rev++
    save(next)
   }
   send(200,{...state,names,user:session.user})
  }catch(e){send(e.status||500,{error:e.status?e.message:'تعذّر تنفيذ الطلب. حدّث الصفحة وراجع البيانات.'})}
 }
}
module.exports={setup}
