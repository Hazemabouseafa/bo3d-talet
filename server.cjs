const fs=require('fs'),http=require('http'),crypto=require('crypto'),path=require('path')
process.chdir(__dirname)
const port=Number(process.env.PORT||4186)
const host=process.env.HOST||'127.0.0.1'
const preview=process.env.PREVIEW==='1'
const origin=process.env.PUBLIC_ORIGIN?.replace(/\/$/,'')||('http://'+host+':'+port)
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',svg:'image/svg+xml',woff2:'font/woff2'}
const {gzipSync}=require('zlib'),publicFiles=new Map()
function register(folder,prefix){
 for(const name of fs.readdirSync(folder)){
 const ext=name.split('.').pop()
 if(!Object.hasOwn(types,ext)||name.startsWith('.'))continue
 const raw=fs.readFileSync(path.join(folder,name))
 publicFiles.set(prefix+name,{raw,gzip:['js','css','html','svg'].includes(ext)?gzipSync(raw):null,
 tag:'"'+crypto.createHash('sha256').update(raw).digest('hex')+'"',ext})
 }
}
register('./public','/')
register('./public/assets','/assets/')
publicFiles.set('/',publicFiles.get('/index.html'))
const founders=preview?null:require('./founders/api.cjs').setup()
http.createServer(async(req,res)=>{
const send=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj))}
try{
res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY')
if(preview&&(!req.socket.remoteAddress.startsWith(host.split('.').slice(0,3).join('.')+'.')||req.headers.host!==host+':'+port))return send(403,{})
const url=new URL(req.url,'http://localhost').pathname,method=req.method
if(founders&&(url==='/founders'||url.startsWith('/founders/')))return await founders(req,res,url,send)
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
}
return send(404,{})
}catch{return send(500,{})}
}).listen(port,host,()=>console.log("Bo3d Talet "+origin))
