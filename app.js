(()=>{
'use strict'
const $=id=>document.getElementById(id),raw=$('payload').textContent,template='<!doctype html>'+document.documentElement.outerHTML
let cfg=JSON.parse(raw),pics=[],c=$('sky'),g=c.getContext('2d'),w,h,x,y,H,mobile,targets=[],angle=0,down,hold=0,time=0,start=-10,mode=0,amount=0,begin=0
const themes={'初雪记忆':['#020713','#16315a','#c6e3ff','#ffcf83'],'粉色偏爱':['#180916','#642c52','#ffbcdc','#ffad8c'],'银河之约':['#07041b','#342078','#a9a3ff','#c4edff'],'暖冬壁炉':['#041310','#134435','#86e3ac','#ff6952'],'黑金圣诞':['#040302','#362411','#ffca68','#ffe3a5'],'极光森林':['#010e19','#064553','#86efff','#64ffc1']}
const {cos,sin,PI,random:R}=Math,T=PI*2,cl=v=>Math.max(0,Math.min(1,v)),ease=v=>cl(v)**2*(3-2*cl(v))
let colors,bg,glints={}
function resize(){
 w=innerWidth;h=innerHeight;mobile=w/h<=1.1
 let d=Math.min(devicePixelRatio||1,1.65)
 c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';g.setTransform(d,0,0,d,0,0)
 H=Math.min(w*(mobile?.976:.6),h*(mobile?.49:.63));x=w*(mobile?.5:.617);y=h*(mobile?.516:.45)-H*.5
 $('confess').style.left=x+'px';$('confess').style.top=y+.48*H+'px';$('confess').style.width=H*.55+'px';$('confess').style.fontSize=Math.min(21,H*.037)+'px';colors=themes[cfg.color];bg=g.createRadialGradient(x,y+H*.79,0,x,y+H*.76,Math.max(w,h)*.67)
 bg.addColorStop(0,colors[1]);bg.addColorStop(.72,colors[0]);bg.addColorStop(1,'#01040b')
}
addEventListener('resize',resize)
function glow(X,Y,r,col,a=1){
 if(!glints[col]){
 let el=document.createElement('canvas');el.width=el.height=96;let b=el.getContext('2d'),v=b.createRadialGradient(48,48,0,48,48,48)
 ;['ff','73','22','09','00'].forEach((u,i)=>v.addColorStop([0,.055,.24,.56,1][i],col+u));b.fillStyle=v;b.fillRect(0,0,96,96);glints[col]=el}
 g.globalAlpha=cl(a);g.drawImage(glints[col],X-r,Y-r,r*2,r*2)
}
function star(X,Y,r,n,col){
 g.fillStyle=col;g.beginPath();for(let i=0;i<2*n;i++){let t=i*PI/n,l=r*(i%2?n==4?.14:.43:1);g.lineTo(X+l*sin(t),Y-l*cos(t))}g.fill()
}
// GALAXY
// PINE
const points=Array.from({length:20260},(_,i)=>{
 let u=R()**.68,b=u*10,k=b%1,a=R()*T,r=(.012+.386*u)*(.57+.43*k**.64)*(.32+.68*R()**.32)*(.94+.09*cos(14*a+Math.floor(b)))
 let t=R()*T,q=.83+.18*R()
 let j=((i*17)%((geometry.length/8)-9100))*8;return [geometry[j],geometry[j+2],geometry[j+1],i%127==0?3:.45+R()**3*1.75,R(),.44*sin(t)**3*q,.44-(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))*.026*q,(R()-.5)*2,(R()-.5)*1.5]
})
const snow=Array.from({length:1050},()=>[R(),R(),R()**4,R()])
function hit(X,Y,r,fn){targets.push({X,Y,r,fn})}
// GIFT
let last=0
function draw(now){
 requestAnimationFrame(draw);let dt=Math.min(.1,(now-last)/1000);last=now;time=now/1000
 let t=time-start,base=y+H,[night,sky,ice,gold]=colors
 if(mode==2&&time-begin>11)setMode(0)
 amount=cl(amount+(mode?1:-1)*dt*.78)
 let f=ease(amount),rise=ease((t-1)/3.2),wrap=cl((t-4)/4.7)
 if(!down&&time>hold&&t>10&&!document.querySelector('dialog[open]'))angle+=dt*.078
 let ca=cos(angle),sa=sin(angle)
 targets=[];g.globalAlpha=1;g.fillStyle=bg;g.fillRect(0,0,w,h)
  let mist=g.createLinearGradient(0,base-.085*H,0,base+.23*H)
 mist.addColorStop(0,'#02071600');mist.addColorStop(.46,'#02071666');mist.addColorStop(1,'#020716ac')
 g.fillStyle=mist;g.fillRect(0,base-.085*H,w,h-base+.085*H)
 g.globalCompositeOperation='lighter'
 for(let [a,b,r,z] of snow){
 let X=(a*w+10*sin(time*r+b*40)+10)%w,Y=(b*h+time*(z>.48?4+r*40:0))%h
 g.fillStyle=ice;g.globalAlpha=(.12+.55*r)*(.7+.3*cos(z*230+time*2));g.fillRect(X,Y,1+r,1+r)
 if(r>.89)glow(X,Y,6+12*r,ice,.46)
 }
 for(let i=0;i<560;i++){let [a,b,r,z]=snow[i];g.fillStyle=ice;g.globalAlpha=(.05+z*.18)*ease(b*4);g.fillRect(x+(a-.5)*H*(1+r)+sin(time+b*180)*3,base+b*b*h*.35,(2+z*19),.7)}
 if(t<1.2){for(let i=0;i<90;i++){let p=t/1.2-i/300;glow(x+(1-p)*H*.66,base-(1-p)*H*1.27,i?5:39,gold,1-i/90)}}
 if(t>=1&&t<5){glow(x,base,H*.36,gold,1-rise);for(let i=0;i<3;i++){let v=cl((t-1-i*.24)/3);g.strokeStyle=gold;g.globalAlpha=1-v;g.beginPath();g.ellipse(x,base,H*v,.09*H*v,0,0,T);g.stroke()}}
 if(amount===0)heartMix=0
 else if(mode)heartMix+=Math.max(-dt*.86,Math.min(dt*.86,(mode===2?1:0)-heartMix))
 let beat=1+.038*sin(time*5),heart=ease(heartMix),galaxy=f*(1-heart)
 galaxyBase(galaxy)
 if(t>1&&renderPine)renderPine(rise,f,heart,wrap)
 else if(t>1)for(let i=0;i<points.length;i++){
 let [a,b,u,s,z,hx,hy,dx,dy]=points[i],Z=a*sa+b*ca,A=a*ca-b*sa
 let X=x+H*((A+(1-rise)*dx*.42)*(1-f)+f*hx*beat*heart+sin(f*PI)*dx*.25),Y=y+H*((1-(1-u)*rise+Z*.105)*(1-f)+f*hy*beat*heart+sin(f*PI)*dy*.25)
 let softness=1
 if(galaxy>0){
  let j=i*4,u=orbits[j],v=orbits[j+1],rad=Math.hypot(u,v),p=orbit+.083*time/(.64+rad),U=cos(p)*u-sin(p)*v,V=(sin(p)*u+cos(p)*v)*(mobile?.55:.39)+orbits[j+2]
  X+=galaxy*span()*(U*cos(tilt())-V*sin(tilt()));Y+=galaxy*(H*.47+span()*(V*cos(tilt())+U*sin(tilt())))
  let pull=galaxy*cl(1-(time-focusTime)/.95)*Math.exp(-46*((X-focusX)**2+(Y-focusY)**2)/(H*H))
  X+=(X-focusX)*pull;Y+=(Y-focusY)*pull;softness=1-galaxy+galaxy*Math.exp(-1.55*rad*rad)
 }
 let l=softness*(.47+Z*1.26+f*.15)*(.68+.32*sin(z*870+time*(2+z*3)))*cl(rise*3)
 g.fillStyle=i%11==0?gold:i%4?ice:'#ffffff';g.globalAlpha=cl(l);g.fillRect(X,Y,s,s)
 if(i%41==0)glow(X,Y,s*8,ice,l)
 if(i%127==0){glow(X,Y,22,gold,l);star(X,Y,3+8*l,4,'#fff9e9')}
 if(i%6==0){g.globalAlpha=cl(.32*l*(1-galaxy));g.fillRect(X+sin(time*2+u*182)*5,base+(base-Y)*.52,3+s*2,1)}
 }
 for(let i=0;!renderPine&&i<wrap*2100&&f<1;i++){
 let u=1-i/2100,a=u*T*4.25+angle+.8,r=.405*u+.026,z=cos(a),X=x+H*r*sin(a),Y=y+H*(u*.96+.09*r*z+.024)
 let l=(1-f)*(z<0?.14:.84);glow(X,Y,9,gold,l*.39);g.globalAlpha=l;g.fillStyle=gold;g.fillRect(X,Y,2,1.8)
 if(i%7==0)glow(X+sin(i)*8,Y+cos(i*90)*7,12,gold,l)
 }
 galaxyOverlay(ease((galaxy-.32)/.68))
 let v=ease((t-8.6)/1.4)*(1-f)
 if(v){flare(x,y,H*.093,gold,v);hit(x,y,Math.max(24,H*.065),()=>setMode(2))}
 g.globalCompositeOperation='source-over';g.globalAlpha=1
 if(f<1&&t>4){
 let n=pics.length,rows=n<=3?n:n<=9?4:Math.ceil(Math.sqrt(n*1.7)),items=[]
 pics.forEach((im,i)=>{
 let j=i%rows,k=Math.floor(i/rows),num=Math.ceil((n-j)/rows),u=rows==1?.55:.193+.608*j/(rows-1),a=angle+(k%2?-1:1)*Math.ceil(k/2)*T/num*.74+(j%2?.63:-.6),Z=cos(a)
 if(n<=9)a=angle+[-.32,1.02,-.87,.07,2.12,-.99,.56,-1.08,3.97][i]
 Z=cos(a)
 let X=x+H*(.046+.321*u)*sin(a),Y=y+H*(u+.038*Z+.023*sin(2.4*i)),s=H*Math.min(.123,.57/rows)*(.92+.14*Z)*(1-f)*ease((t-4-(1-u)*4.6)*1.6)
 if(s>2&&(n<=4||Z>-.38)&&im.naturalWidth)items.push({X,Y,s,Z,im,i})
 })
 for(let {X,Y,s,Z,im,i} of items.sort((a,b)=>a.Z-b.Z)){
 g.save();g.translate(X,Y);g.rotate(.183*sin(i*7+2)+.026*cos(time+i));g.globalAlpha=n<=4?1:cl((Z+.38)*3)
 glow(0,0,s*1.55,gold,.29);g.globalAlpha=n<=4?1:cl((Z+.38)*3);g.shadowColor='#000a';g.shadowBlur=12;g.fillStyle=cfg.frame=='拍立得'?'#fffaf0':'#c1e6ffae';g.fillRect(-s*.56,-s*.56,s*1.12,s*(cfg.frame=='拍立得'?1.27:1.12));g.shadowBlur=0
 g.strokeStyle='#ffe8c7';g.lineWidth=.8;g.strokeRect(-s*.56,-s*.56,s*1.12,s*(cfg.frame=='拍立得'?1.27:1.12));if(cfg.frame!='拍立得'){g.strokeStyle=gold;g.strokeRect(-s*.54,-s*.54,s*1.08,s*1.08)}
 let m=Math.min(im.naturalWidth,im.naturalHeight);g.drawImage(im,(im.naturalWidth-m)/2,(im.naturalHeight-m)/2,m,m,-s/2,-s/2,s,s);g.restore();hit(X,Y,s*.65,()=>view(i))
 }
 if(t>8&&f<.15)for(let i=0;i<5;i++)gift(x+(i-2)*H*.133,base+H*(.047-.012*Math.abs(i-2)),H*[.084,.069,.098,.076,.084][i],i)
 }
 g.globalAlpha=1
 if(mode==2){$('confess').lastChild.textContent=Array.from(cfg.wish).slice(0,Math.floor(Math.max(0,time-begin-1.4)*13)).join('')}
}


let was=0,idx=0,timer,ctx,loop,step=0
function toast(s){$('msg').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('msg').textContent='',3100)}
function setMode(m){
 if(m==mode&&m)return
 if(m&&time-start<10)start=time-10
 if(m&&amount===0)heartMix=m===2?1:0
 $('hint').textContent=m===1?'划动星河 · 点照片看回忆 · 点中心星随机回顾':m===2?'轻触空白处返回记忆树':defaultHint
 if(m!==1){traces.length=rings.length=0;focusTime=-10}
 if(m)was=m
 mode=m;begin=time;$('scatter').textContent=m?'✧ 聚合':'✧ 散开'
 $('confess').replaceChildren();$('intro').hidden=m==2
 if(m==2){let i=document.createElement('i');i.textContent='Merry Christmas';$('confess').append(i,document.createElement('br'),document.createTextNode(''))}
}
function scene(){bag=[];lastPick=-1; $("song").value=cfg.song;
 pics=cfg.photos.map(p=>{let im=new Image;im.src=p.src;return im})
 $('dear').textContent='To  '+(cfg.who||'你');tick();resize()
}
function tick(){
 let sec=Math.floor((Date.now()-new Date(cfg.date+'T00:00:00'))/1000)
 $('clock').textContent=sec>=0?'相遇 '+Math.floor(sec/86400)+' 天  '+[3600,60,1].map((v,i)=>String(Math.floor(sec/v)%(i?60:24)).padStart(2,'0')).join(':'):''
}
function replay(){start=time;angle=amount=0;setMode(0);music(true)}
function music(on){
 clearInterval(loop);loop=null
 if(ctx)ctx.close().catch(()=>{})
 ctx=null;$('play').style.color=''
 if(!on||cfg.song=='静音')return
 ctx=new (window.AudioContext||window.webkitAudioContext)();ctx.resume()
 $('play').style.color='#ffbc54';step=0
 function tone(n,d,vol){
 let o=ctx.createOscillator(),b=ctx.createGain(),t=ctx.currentTime
 o.frequency.value=261.63*2**(n/12);b.gain.setValueAtTime(.0001,t);b.gain.exponentialRampToValueAtTime(vol,t+.024);b.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(b);b.connect(ctx.destination);o.start();o.stop(t+d)
 }
 function beat(){
 let n=[7,12,14,16,19,16,14,12,9,12,16,19,21,19,16,12,5,9,12,16,17,16,12,9,7,11,14,19,14,11,7,2][step++%32],p=cfg.song.includes('钢琴'),ch=cfg.song.includes('风铃')
 tone(n+(p?0:12),ch?3.8:2,.049);tone(n+(ch?31:12),.78,.012);if(step%4==1)tone(n-24,3,.075)
 }
 beat();loop=setInterval(beat,chTime())
}
function chTime(){return cfg.song.includes('风铃')?730:442}
function info(t,s,enable=false){$('title').textContent=t;$('letter').textContent=s;$('enable').hidden=!enable;$('info').showModal()}
function surprise(i){
 if(i==0)info('写给 '+cfg.who,cfg.note)
 if(i==1)view(cfg.photos.length-1)
 if(i==2){cfg.song=['初雪 · 钢琴','冬夜 · 八音盒','星落 · 风铃'][($('song').selectedIndex+1)%3];$('song').value=cfg.song;music(true);toast(cfg.song)}
 if(i==3)setMode(2)
 if(i==4)info('藏在雪里的祝福',cfg.who+'，愿你每一次抬头，都能遇见属于自己的星光。')
}
function view(i){
 idx=(i+pics.length)%pics.length;let p=cfg.photos[idx]
 $('big').src=p.src;$('words').textContent=(p.day||'')+'\n\n'+(p.caption||cfg.wish);$('words').hidden=true;$('big').hidden=false;$('flip').className=cfg.frame=='拍立得'?'':'glass'
 if(!$('photo').open){$('photo').showModal();$('flip').animate([{transform:'scale(.25)'},{transform:'scale(1) rotate(-4deg)'}],{duration:420})}
}
$('prev').onclick=()=>view(idx-1);$('next').onclick=()=>view(idx+1)
$('flip').onclick=$('turn').onclick=()=>{let el=$('flip');el.animate([{transform:'rotateY(0)'},{transform:'rotateY(90deg)'},{transform:'rotateY(0)'}],300);setTimeout(()=>{$('big').hidden=!$('big').hidden;$('words').hidden=!$('big').hidden},145)}
document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target==d)d.close()}})
c.onpointerdown=e=>{brush(e.clientX,e.clientY);down={x:e.clientX,a:angle,o:orbit,y:e.clientY};c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{brush(e.clientX,e.clientY);if(down){if(mode===1)orbit=down.o+(e.clientX-down.x)*1.6/H;else angle=down.a+(e.clientX-down.x)*5/H;hold=time+3}}
c.onpointercancel=()=>down=null
c.onpointerup=e=>{
 if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<10){
 let item=targets.slice().reverse().find(o=>Math.hypot(e.clientX-o.X,e.clientY-o.Y)<o.r)
 if(item)item.fn();else if(mode===1)pulse(e.clientX,e.clientY);else if(mode)setMode(0);else if(time-start<10)start=time-10
 }down=null
}
for(let [id,path] of Object.entries({play:'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3h3M20 16a3 3 0 1 1-3-3h3',cam:'M5 6h3l2-3h4l2 3h5v14H3V6z M16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0',theme:'M12 2l2.5 7L22 12l-7.5 3-2.5 7-2.5-7L2 12l7.5-3z',repeat:'M3 4v6h6M3 10a9 9 0 1 1 2 8'}))$(id).innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
$('help').onclick=()=>info('冬夜里的小秘密','左右滑动旋转树，轻点照片放大，再点一次翻看留言。点击空白处返回。\n\n点亮树顶星星，或打开树下的五份礼物，收下信件、最后一张照片、音乐、告白与祝福。\n\n散开后，移动指尖可拨动星河，轻点圆形照片查看回忆，轻点空白处绽放星光，点中心星随机打开一段回忆。点击聚合返回。\n\n右侧依次为换色、相机手势和重播。重播时点空白处可跳过。制作完成后，再打开制作面板即可下载。')
$('play').onclick=()=>{if(cfg.song=='静音')cfg.song='初雪 · 钢琴';music(!loop)}
$('repeat').onclick=replay;$('love').onclick=()=>setMode(mode==2?0:2);$('scatter').onclick=()=>setMode(mode?0:1)
Object.keys(themes).forEach(t=>$('color').add(new Option(t,t)))
$('theme').onclick=()=>{let keys=Object.keys(themes);cfg.color=keys[(keys.indexOf(cfg.color)+1)%6];resize();toast(cfg.color)}
const keys=['who','date','note','wish','frame','song','color']
let draft=[]
$('edit').onclick=()=>{
 draft=cfg.demo?[]:cfg.photos.map(p=>({...p}))
 keys.forEach(k=>$(k).value=cfg[k]);renderList();$('editor').showModal()
}
function renderList(){
 $('list').replaceChildren()
 draft.forEach((p,i)=>{
 let row=document.createElement('div');row.className='row';row.innerHTML='<img><div><input type="date" aria-label="照片日期"><input placeholder="写下这一刻" maxlength="80"></div><button aria-label="移除照片">×</button>'
 row.firstChild.src=p.src;row.querySelectorAll('input').forEach((el,j)=>{let k=j?'caption':'day';el.value=p[k];el.oninput=()=>p[k]=el.value})
 row.lastChild.onclick=()=>{draft.splice(i,1);renderList()};$('list').append(row)
 })
}
$('files').onchange=async e=>{
 let input=e.target,files=[...input.files],arr=draft
 input.disabled=$('share').disabled=$('save').disabled=$('download').disabled=true;let bad=0
 for(let file of files){
 if(arr.length>=64){bad++;continue}
 let url=URL.createObjectURL(file)
 try{
 let im=new Image;im.src=url;await im.decode();let el=document.createElement('canvas'),scale=Math.min(1,1100/Math.max(im.width,im.height));el.width=im.width*scale;el.height=im.height*scale;el.getContext('2d').drawImage(im,0,0,el.width,el.height)
 arr.push({src:el.toDataURL('image/jpeg',.86),day:'',caption:''})
 }catch{bad++}finally{URL.revokeObjectURL(url)}
 }
 input.value='';input.disabled=$('share').disabled=$('save').disabled=$('download').disabled=false;renderList()
 $('status').textContent='已选 '+draft.length+' 张。'+(bad?bad+' 张超出限制或格式不支持，请尝试 JPG。':'可预览、下载或生成链接。')
}
function save(download){
 if(!draft.length){$('status').textContent='请先选择至少一张自己的照片。';$('files').click();return}
 cfg={photos:draft};keys.forEach(k=>cfg[k]=$(k).value.trim())
 if(download){
 let html=template.replace(raw,()=>JSON.stringify(cfg).replace(/</g,'\\u003c')),a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.download='初雪记忆树.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 $('editor').close();scene();replay()
}
$('save').onclick=()=>save(false);$('download').onclick=()=>save(true)
// CAMERA
// SHARE
})()


