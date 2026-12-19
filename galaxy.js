
// Each seed has an elliptical orbit, depth and luminosity. Diffuse halo stars
// have a wider inclination than the warm dust lanes in the galactic disc.
let focusX=-300,focusY=-300,focusTime=-10,heartMix=0,orbit=0
const traces=[],rings=[],defaultHint=$('hint').textContent
function seeds(count){
 let a=new Float32Array(count*4),seed=349021
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const norm=()=>Math.sqrt(-2*Math.log(1-rand()))*cos(T*rand())
 for(let i=0;i<count;i++){
  let halo=rand()<.32,rad=Math.min(2.6,Math.sqrt(-Math.log(1-rand()))*(halo?.96:.63)),arm=rand()<.5?PI:0
  let phase=halo?rand()*T:arm+rad*4.65+norm()*(.11+.17*rad)+.075*sin(rad*18+arm)
  let height=norm()*(halo?.27:.018+.029*rad)
  a.set([rad*cos(phase),rad*sin(phase),height,rand()],4*i)
 }
 return a
}
function tilt(){return mobile?-.79:-.38}
function span(){return Math.min(w*.65,H*(mobile?.81:1.33))}
function brush(X,Y){
 if(mode!==1)return
 let d=Math.hypot(focusX-X,focusY-Y)
 if(d>2||time-focusTime>.08)traces.push({X,Y,t:time,cut:time-focusTime>.25||d>H*.55})
 if(traces.length>65)traces.shift()
 focusX=X;focusY=Y;focusTime=time
}
function pulse(X,Y){
 brush(X,Y);rings.push({X,Y,t:time})
 if(rings.length>6)rings.shift()
}
function galaxyBase(a){
 if(a<=0)return
 g.save();g.translate(x,y+.47*H);g.rotate(tilt())
 g.scale(span(),span()*.42)
 let fill=g.createRadialGradient(0,0,0,0,0,1.7)
 ;[[0,colors[3]+'b2'],[.07,colors[3]+'46'],[.22,colors[2]+'27'],[.48,colors[2]+'0c'],[1,colors[2]+'00']].forEach(([p,col])=>fill.addColorStop(p,col))
 g.fillStyle=fill;g.globalAlpha=a*.77;g.fillRect(-1.7,-1.7,3.4,3.4)
 g.restore()
}
let bag=[],lastPick=-1
function surprisePhoto(){
 if(!bag.length){
  bag=pics.map((_,i)=>i)
  for(let i=bag.length-1;i>0;i--){let j=Math.floor(R()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
  if(bag.length>1&&bag[bag.length-1]===lastPick)bag.unshift(bag.pop())
 }
 lastPick=bag.pop();view(lastPick)
}
function galaxyOverlay(a){
 if(a<=.01)return
 let [,,ice,gold]=colors
 g.save();g.globalCompositeOperation='lighter'
 const cy=y+.47*H
  flare(x,cy,H*(.096+.01*sin(time*2.5)),gold,a*.94)
 if(mode===1&&a>.65)hit(x,cy,Math.max(26,H*.077),surprisePhoto)
 // Offset the photo stars along a tilted orbit so the central flare stays clear.
 const n=Math.min(mobile?7:9,pics.length),nodes=[],tiltAngle=tilt()
 const scale=Math.min(H*(mobile?.53:.82),w*(mobile?.47:.3)),size=Math.min(29,Math.max(14,H*.046))
 for(let i=0;i<n;i++){
  let t=i*T/n-.7+.083*sin(i*11)+.11*sin(time*.19)+orbit*.25
  let u=cos(t)*scale*(.87+.09*sin(i*9)),v=sin(t)*scale*(mobile?.65:.42)+4*sin(time*.64+i)
  let X=x+u*cos(tiltAngle)-v*sin(tiltAngle),Y=cy+u*sin(tiltAngle)+v*cos(tiltAngle)
  let active=cl(1-Math.hypot(X-focusX,Y-focusY)/(size*3))*cl(2-(time-focusTime))
  nodes.push({X,Y,active,i})
 }
 for(let i=1;i<n;i++){
  let p=nodes[i-1],q=nodes[i]
  g.beginPath();g.moveTo(p.X,p.Y);g.lineTo(q.X,q.Y)
  g.strokeStyle=gold;g.lineWidth=.8;g.globalAlpha=a*(.24+.52*Math.max(p.active,q.active));g.stroke()
  let k=(time*.35+i*.16)%1
  glow(p.X+(q.X-p.X)*k,p.Y+(q.Y-p.Y)*k,8,gold,a*sin(k*PI))
 }
 for(let {X,Y,active,i} of nodes.sort((p,q)=>p.active-q.active)){
  const im=pics[i],r=size*(.92+.13*sin(i*7)+active*.98)*a
  if(!im.naturalWidth||r<1)continue
  glow(X,Y,r*3.1,gold,a*(.58+.3*active))
  g.save();g.globalCompositeOperation='source-over';g.globalAlpha=a
  g.beginPath();g.arc(X,Y,r,0,T);g.strokeStyle='#fff1cb';g.lineWidth=2.5;g.stroke();g.clip()
  let m=Math.min(im.naturalWidth,im.naturalHeight)
  g.drawImage(im,(im.naturalWidth-m)/2,(im.naturalHeight-m)/2,m,m,X-r,Y-r,r*2,r*2);g.restore()
  flare(X+r*.73,Y-r*.71,r*.52,gold,a*(.63+.31*sin(time*1.8+i)))
  if(mode==1&&a>.65)hit(X,Y,Math.max(22,r+7),()=>view(i))
 }
 g.lineCap='round'
 while(traces.length&&time-traces[0].t>.86)traces.shift()
 for(let i=1;i<traces.length;i++){
  let p=traces[i-1],q=traces[i],k=1-(time-q.t)/.86
  if(q.cut)continue
  g.strokeStyle=gold;g.globalAlpha=a*k*.8;g.lineWidth=.3+2*k;g.beginPath();g.moveTo(p.X,p.Y);g.lineTo(q.X,q.Y);g.stroke()
  glow(q.X,q.Y,18,ice,a*k*.38)
  star(q.X+sin(q.t*100)*15*(1-k),q.Y+24*(1-k),3*k,4,gold)
 }
 if(time-focusTime<.8)flare(focusX,focusY,19,gold,a*cl(1-(time-focusTime)/.8))
 while(rings.length&&time-rings[0].t>1.6)rings.shift()
 for(let ring of rings){
  let k=(time-ring.t)/1.6
  for(let i=0;i<78;i++){
   let r=H*(1-(1-k)**3)*(.13+.082*cos(73*i)),t=i*2.4+k*.48
   glow(ring.X+r*cos(t),ring.Y+r*sin(t),5+9*(1-k),i%3?gold:ice,a*(1-k))
  }
 }
 g.restore()
}

