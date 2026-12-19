
const api='/api/gifts',vault='snow.share.1',online=location.protocol!=='file:'
const hex=b=>Array.from(b,n=>n.toString(16).padStart(2,'0')).join('')
const rnd=n=>crypto.getRandomValues(new Uint8Array(n))
const unhex=s=>Uint8Array.from(s.match(/../g),n=>parseInt(n,16))
const aes=s=>crypto.subtle.importKey('raw',unhex(s),'AES-GCM',false,['encrypt','decrypt'])
const historyList=()=>{try{return JSON.parse(localStorage.getItem(vault)||'[]')}catch{return []}}
let links=historyList()
function persist(){try{localStorage.setItem(vault,JSON.stringify(links));return true}catch{return false}}
function link(o){return location.origin+'/?gift='+o.id+'#'+o.key}
function renderLinks(){
 const area=$('links');area.replaceChildren()
 for(let o of links){
 const el=document.createElement('div')
 el.innerHTML='<div></div><input readonly aria-label="专属链接"><div class="row"><button>复制链接</button><button>撤销链接</button></div>'
 el.firstChild.textContent=o.title
 const input=el.querySelector('input');input.value=link(o);input.onclick=()=>input.select()
 let [copy,del]=el.querySelectorAll('button')
 copy.onclick=async()=>{input.select();try{await navigator.clipboard.writeText(input.value);copy.textContent='已复制 ✓'}catch{copy.textContent='请长按复制'}}
 del.onclick=async()=>{
 if(!confirm('撤销后，对方将无法再通过这个链接打开礼物。确认撤销？'))return
 del.disabled=true
 try{let r=await fetch(api+'/'+o.id,{method:'DELETE',headers:{'x-tree-token':o.owner}})
 if(!r.ok&&r.status!==404)throw Error()
 links=links.filter(v=>v.id!==o.id);persist();renderLinks();$('shareMsg').textContent='链接已撤销。已下载的副本不受影响。'
 }catch{del.disabled=false;del.textContent='重试撤销'}
 }
 area.append(el)
 }
 $('manage').hidden=!links.length||!online
}
function showLinks(s){renderLinks();$('shareMsg').textContent=s;$('sharing').showModal();$('sharing').scrollTop=0}
$('manage').onclick=()=>showLinks('此浏览器生成的链接')
$('manage').hidden=!online||!links.length
$('share').hidden=!online
$('privacy').hidden=!online
$('share').onclick=async()=>{
 if(!draft.length){$('files').click();return}
 const btn=$('share'),status=$('status')
 btn.disabled=true;btn.textContent='正在加密并上传…'
 try{
 if(!crypto.subtle)throw Error('请用新版浏览器打开 HTTPS 在线版。')
 const config={photos:draft,...Object.fromEntries(keys.map(k=>[k,$(k).value.trim()]))}
 const rawData=new TextEncoder().encode(JSON.stringify(config))
 if(rawData.length>20971492)throw Error('礼物超过 20 MB，请减少照片后重试。')
 const key=hex(rnd(32)),iv=rnd(12),owner=hex(rnd(32))
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await aes(key),rawData)
 const res=await fetch(api,{method:'POST',headers:{'x-tree-token':owner},body:new Blob([iv,cipher],{type:'application/octet-stream'})})
 if(!res.ok)throw Error('上传未成功，请稍后重试或下载网页。')
 const id=await res.text()
 if(!/^[a-f0-9]{32}$/.test(id))throw Error('服务暂不可用，请刷新后重试。')
 links.unshift({id,key,owner,title:'致 '+(config.who||'你')+' · '+new Date().toLocaleString('zh-CN')})
 let ok=persist()
 showLinks(ok?'复制第一条完整链接发给对方即可。':'当前浏览器无法保存管理记录，请立即复制链接。')
 }catch(e){status.textContent=e.message||'上传失败，请重试。';status.scrollIntoView({block:'nearest'})}
 finally{btn.disabled=false;btn.textContent='生成专属链接'}
}
async function receive(){
 const id=new URLSearchParams(location.search).get('gift')
 if(!online||id===null)return true
 const cover=$('opening');cover.hidden=false
 try{
 let secret=location.hash.slice(1)
 if(!/^[a-f0-9]{32}$/.test(id)||!/^[a-f0-9]{64}$/.test(secret))throw Error('链接不完整，请重新复制包含 # 后内容的完整链接。')
 if(!crypto.subtle)throw Error('请在新版 Chrome 或 Safari 中打开完整链接。')
 let r=await fetch(api+'/'+id,{cache:'no-store'})
 if(r.status===404)throw Error('礼物不存在或链接已撤销。')
 if(!r.ok)throw Error('未能加载礼物，请稍后再试。')
 let bytes=new Uint8Array(await r.arrayBuffer())
 let clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},await aes(secret),bytes.subarray(12))
 let gift=JSON.parse(new TextDecoder().decode(clear))
 if(!Array.isArray(gift.photos)||!gift.photos.length||gift.photos.length>64||!gift.photos.every(p=>typeof p.src==='string'&&p.src.startsWith('data:image/jpeg;base64,')&&typeof p.day==='string'&&typeof p.caption==='string')||!keys.every(k=>typeof gift[k]==='string')||!Object.hasOwn(themes,gift.color))throw Error('礼物格式无效。')
 cfg=gift;cover.hidden=true
 $('edit').textContent='＋ 我也要制作';$('edit').onclick=()=>location.assign('/')
 return true
 }catch(e){$('openingText').textContent=e.name==='Error'?e.message:'未能打开礼物，请检查网络和链接是否完整。';$('retry').hidden=false;return false}
}
receive().then(ok=>{if(ok){scene();setInterval(tick,1000);start=performance.now()/1000;requestAnimationFrame(draw)}})

