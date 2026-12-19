const fs=require('fs'),http=require('http'),crypto=require('crypto'),path=require('path')
process.chdir(__dirname)
const roles=require('./roles.json'),states=['جديد','قيد المراجعة','مقابلة','مقبول','مؤرشف']
const port=Number(process.env.PORT||4186)
const host=process.env.HOST||'127.0.0.1'
const preview=process.env.PREVIEW==='1'
const origin=process.env.PUBLIC_ORIGIN?.replace(/\/$/,'')||('http://'+host+':'+port)
const dir=path.resolve(process.env.BO3D_STORAGE||'private')
fs.mkdirSync(dir,{recursive:true})
const key=path.join(dir,'admin.key')
if(!preview&&!process.env.ADMIN_TOKEN&&!fs.existsSync(key))fs.writeFileSync(key,crypto.randomBytes(32).toString('hex'),{mode:0o600})
const token=preview?null:process.env.ADMIN_TOKEN||fs.readFileSync(key,'utf8').trim()
if(host==='127.0.0.1'&&!preview&&!process.env.ADMIN_TOKEN)fs.writeFileSync(path.join(dir,'Dashboard.html'),'<meta charset="utf-8"><meta http-equiv="refresh" content="0;url='+origin+'/admin#'+token+'"><a href="'+origin+'/admin#'+token+'">لوحة الإدارة</a>',{mode:0o600})
const data=path.join(dir,'applications.json')
const rows=!preview&&fs.existsSync(data)?JSON.parse(fs.readFileSync(data,'utf8')):[]
function save(){fs.writeFileSync(data+'.tmp',JSON.stringify(rows),{mode:0o600});fs.renameSync(data+'.tmp',data)}
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',svg:'image/svg+xml',woff2:'font/woff2'}
const {gzipSync}=require('zlib'),counts=new Map(),publicFiles=new Map()
function register(folder,prefix){
 for(const name of fs.readdirSync(folder)){
 const ext=name.split('.').pop()
 if(!Object.hasOwn(types,ext)||name.startsWith('.'))continue
 let raw=fs.readFileSync(path.join(folder,name))
 if(preview&&name==='careers.html')raw=Buffer.from(raw.toString().replace('<body class=', '<body data-preview class='))
 publicFiles.set(prefix+name,{raw,gzip:['js','css','html','svg'].includes(ext)?gzipSync(raw):null,
 tag:'"'+crypto.createHash('sha256').update(raw).digest('hex')+'"',ext})
 }
}
register('../public','/')
register('../public/assets','/assets/')
publicFiles.set('/',publicFiles.get('/index.html'))
setInterval(()=>counts.clear(),600000).unref()
http.createServer(async(req,res)=>{
const send=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj))}
try{
res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY')
if(preview&&(!req.socket.remoteAddress.startsWith(host.split('.').slice(0,3).join('.')+'.')||req.headers.host!==host+':'+port))return send(403,{})
const url=new URL(req.url,'http://localhost').pathname,method=req.method
if(method==='GET'||method==='HEAD'){
 if(url==='/health')return send(200,{ok:true})
 const entry=publicFiles.get(url)
 if(entry){
 const zipped=entry.gzip&&/\bgzip\b/.test(req.headers['accept-encoding']||'')
 res.setHeader('Vary','Accept-Encoding')
 res.setHeader('ETag',entry.tag)
 res.setHeader('Cache-Control',url.startsWith('/assets/')?'public,max-age=31536000,immutable':'no-cache')
 if(req.headers['if-none-match']===entry.tag){res.writeHead(304);return res.end()}
 if(zipped)res.setHeader('Content-Encoding','gzip')
 const body=zipped?entry.gzip:entry.raw
 res.writeHead(200,{'Content-Type':types[entry.ext],'Content-Length':body.length})
 return res.end(method==='HEAD'?undefined:body)
 }
 if(!preview&&['/admin','/site.css','/agency.webp'].includes(url)){
 const file=url==='/admin'?'admin.html':url.slice(1)
 res.writeHead(200,{'Content-Type':types[file.split('.').pop()]})
 return fs.createReadStream(file).pipe(res)
 }
}
if(url!='/api/applications')return send(404,{})
if(preview)return send(403,{preview:true})
if(req.headers.origin){
 let u=new URL(req.headers.origin)
 if(process.env.PUBLIC_ORIGIN?u.origin!==origin:u.host!==req.headers.host)return send(403,{})
}
if(method!=='POST'&&req.headers.authorization!=='Bearer '+token)return send(401,{})
if(method==='GET')return send(200,rows)
if(req.headers['content-type']!=='application/json')return send(415,{})
let buf=[],len=0
for await(const chunk of req){len+=chunk.length;if(len>12000)return send(413,{});buf.push(chunk)}
let v;try{v=JSON.parse(Buffer.concat(buf))}catch{return send(400,{})}
if(method==='POST'){
let {name,email,role,link,note}=v
if(v.consent!=='on'||![name,email,role,link,note].every(s=>typeof s==='string'&&s.trim())||name.trim().length<2||name.length>90||email.length>160||!/^\S+@\S+\.\S+$/.test(email)||!roles.includes(role)||note.length>1500||link.length>500||!URL.canParse(link)||new URL(link).protocol!=='https:')return send(422,{})
const ip=(process.env.TRUST_PROXY==='1'&&req.headers['x-forwarded-for']?.split(',').at(-1).trim())||req.socket.remoteAddress
if(counts.get(ip)>=30)return send(429,{})
counts.set(ip,(counts.get(ip)||0)+1)
let id=crypto.randomUUID()
rows.unshift({id,name:name.trim(),email,role,link,note:note.trim(),consent:true,status:states[0],date:new Date().toISOString()})
try{save()}catch(e){rows.shift();throw e}return send(201,{id})
}
if(method==='PATCH'){
let item=rows.find(r=>r.id===v.id);if(!item||!states.includes(v.status))return send(422,{})
let old=item.status;item.status=v.status;try{save()}catch(e){item.status=old;throw e}return send(200,{ok:true})
}
send(405,{})
}catch{send(500,{})}
}).listen(port,host,()=>console.log('Bo3d Talet '+origin))


