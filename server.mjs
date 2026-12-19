import {createServer} from 'node:http'
import {readFile,writeFile,mkdir,unlink} from 'node:fs/promises'
import app from './tree.mjs'
const port=Number(process.env.PORT||4187),origin=process.env.SITE_ORIGIN||'http://127.0.0.1:'+port
await mkdir('./data/trees',{recursive:true,mode:0o700})
function file(key){if(!/^trees\/[a-f0-9]{32}$/.test(key))throw Error();return './data/'+key}
async function get(key){
 try{let b=await readFile(file(key));return {body:b.subarray(64),customMetadata:{owner:b.subarray(0,64).toString()}}}
 catch(e){if(e.code!=='ENOENT')throw e}
}
const BUCKET={get,head:get,put:(key,data,m)=>writeFile(file(key),Buffer.concat([Buffer.from(m.customMetadata.owner),Buffer.from(data)]),{mode:0o600,flag:'wx'}),delete:key=>unlink(file(key))}
const ASSETS={async fetch(req){
 let p=new URL(req.url).pathname
 if(!/^\/vision\/[\w-]+\.(js|wasm|task|txt)$/.test(p))return new Response(null,{status:404})
 try{return new Response(await readFile('.'+p),{headers:{'Content-Type':p.endsWith('.js')?'application/javascript':p.endsWith('.wasm')?'application/wasm':'application/octet-stream'}})}catch{return new Response(null,{status:404})}
}}
createServer(async(r,t)=>{
 try{
 if(!['GET','HEAD','POST','DELETE'].includes(r.method)||!r.url.startsWith('/')||r.url.startsWith('//')){t.writeHead(400);t.end();return}
 let a=[],n=0
 for await(let b of r){n+=b.length;if(n>20971520){t.writeHead(413);t.end();return}a.push(b)}
 let req=new Request(origin+r.url,{method:r.method,headers:r.headers,body:n?Buffer.concat(a):undefined})
 let v=await app.fetch(req,{BUCKET,ASSETS})
 t.writeHead(v.status,Object.fromEntries(v.headers));t.end(Buffer.from(await v.arrayBuffer()))
 }catch{t.writeHead(500);t.end()}
}).listen(port,'0.0.0.0',()=>console.log(origin))

