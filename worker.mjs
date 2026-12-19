const LIMIT=20*1024*1024
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
function reply(status=200,body=null,type='text/plain'){return new Response(body,{status,headers:{...headers,'Content-Type':type}})}
export default {async fetch(req,env){
 const url=new URL(req.url),p=url.pathname
 if(p==='/'||p==='/index.html')return reply(200,PAGE,'text/html;charset=utf-8')
 if(p.startsWith('/vision/')&&env.ASSETS)return env.ASSETS.fetch(req)
 if(!p.startsWith('/api/gifts'))return reply(404)
 if(!env.BUCKET)return reply(503)
 const origin=req.headers.get('origin')
 if(origin&&origin!==url.origin)return reply(403)
 const token=req.headers.get('x-tree-token')||''
 const method=req.method
 if(method!=='GET'&&!/^[a-f0-9]{64}$/.test(token))return reply(403)
 try{
 if(method==='POST'&&p==='/api/gifts'){
 const length=Number(req.headers.get('content-length'))
 if(length>LIMIT||length<50||req.headers.get('content-type')!=='application/octet-stream')return reply(413)
 const data=await req.arrayBuffer()
 if(data.byteLength!==length)return reply(400)
 const id=crypto.randomUUID().replaceAll('-','')
 await env.BUCKET.put('trees/'+id,data,{customMetadata:{owner:token}})
 return reply(201,id)
 }
 const id=p.match(/^\/api\/gifts\/([0-9a-f]{32})$/)?.[1]
 if(!id)return reply(404)
 const key='trees/'+id
 if(method==='GET'){
 const file=await env.BUCKET.get(key)
 return file?reply(200,file.body,'application/octet-stream'):reply(404)
 }
 if(method==='DELETE'){
 const file=await env.BUCKET.head(key)
 if(!file)return reply(404)
 if(file.customMetadata?.owner!==token)return reply(403)
 await env.BUCKET.delete(key);return reply(204)
 }
 return reply(405)
 }catch{return reply(503)}
}}
