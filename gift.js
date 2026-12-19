
function gift(X,Y,s,i){
 const combos=[['#67152b','#d75255','#ff9a77'],['#987659','#fbebd3','#fffafa'],['#945313','#edb568','#fff4bf'],['#570d22','#b32d42','#f38873'],['#081227','#2c4964','#758aa6']]
 let [lo,mid,hi]=combos[i],ribbon=i===1?['#68121e','#bf3042','#ff9882']:['#94561e','#eeb973','#fff8d5']
 g.save();g.translate(X,Y);g.scale(s,s);g.globalAlpha=1
 function silk(x1,y1,x2,y2,...colors){
 let l=g.createLinearGradient(x1,y1,x2,y2)
 colors.forEach((v,i)=>l.addColorStop(i/(colors.length-1),v));return l
 }
 function shape(fill,path,stroke){
 let p=new Path2D(path);g.fillStyle=fill;g.fill(p)
 if(stroke){g.strokeStyle=stroke;g.lineWidth=.009;g.stroke(p)}
 }
 function box(){
 const band=silk(-.2,0,-.03,0,...ribbon,ribbon[1])
 shape(silk(-.45,-.35,.26,.42,hi,mid,mid,lo),'M-.56 -.38 L.28 -.26 V.48 L-.56 .36Z',hi)
 shape(silk(.26,0,.58,.18,lo,mid,lo),'M.28 -.26 L.57 -.42 V.32 L.28 .48Z')
 shape(band,'M-.2 -.36 L-.03 -.33V.435L-.2 .41Z')
 shape(silk(.38,0,.49,0,...ribbon),'M.38 -.31L.47 -.36V.374L.38 .425Z')
 shape('#13020d66','M-.56 -.25 L.28 -.12L.57 -.29V-.2L.28 -.03L-.56 -.17Z')
 shape(silk(-.55,0,.3,0,mid,hi,mid),'M-.59 -.42L.29 -.29V-.12L-.59 -.25Z',hi)
 shape(silk(.28,0,.61,0,mid,lo),'M.29 -.29L.604 -.45V-.28L.29 -.12Z')
 shape(silk(-.5,-.6,.3,-.28,mid,hi),'M-.59 -.42L-.28 -.59L.604 -.45L.29 -.29Z',hi)
 shape(band,'M-.21 -.19L-.21 -.365L.12 -.53L.28 -.505L-.04 -.34L-.04 -.164Z')
 shape(silk(0,-.53,0,-.27,...ribbon),'M-.49 -.48L-.38 -.54L.5 -.397V-.226L.395 -.17V-.34Z')
 for(let d of [-1,1]){
 g.save();g.scale(d,1)
 shape(silk(0,-.81,.1,-.43,...ribbon,ribbon[0]),'M0 -.46C.05 -.72 .38 -.86 .36 -.65Q.35 -.5 0 -.46Z',ribbon[2])
 shape(silk(.1,-.52,.29,-.72,...ribbon.slice(0,2)),'M.05 -.51Q.29 -.76 .318 -.68Q.356 -.59 .05 -.51Z')
 shape(silk(.04,-.51,.29,-.4,...ribbon),'M.01 -.51Q.19 -.54 .34 -.378L.22 -.384L.21 -.32Q.19 -.48 .01 -.45Z')
 g.restore()
 }
 g.fillStyle=band;g.beginPath();g.ellipse(0,-.49,.081,.074,0,0,T);g.fill()
 }
 g.save();g.translate(0,.8);g.scale(1,-.82);g.globalAlpha=.17;box();g.restore()
 g.fillStyle='#010710b5';g.beginPath();g.ellipse(0,.4,.8,.12,0,0,T);g.fill()
 box();glow(-.08,-.52,.42,'#ffdda1',.7)
 g.restore();hit(X,Y,Math.max(17,s*.6),()=>surprise(i))
}

