
function pineGeometry(){
 const arr=[]
 let seed=1891
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 function push(a,u,b,size,lum,type=0){
 arr.push(a,u,b,rand(),size,lum,type,rand())
 }
 // Curved boughs, pairs of side shoots and luminous needles in local radial coordinates
 for(let layer=0;layer<13;layer++){
 let level=layer/12,limbs=7+Math.round(level*13),width=.043+.384*level
 for(let j=0;j<limbs;j++){
 let theta=T*(j+rand()*.39)/limbs+layer*2.4,cs=cos(theta),sn=sin(theta)
 let long=width*(.84+.24*rand()),slope=.048+.054*level,tip=.086+.868*level+rand()*.025
 function pos(q,lift,side){
 let r=q*long,down=tip-slope*(1-q)+.023*sin(q*PI)-.011*q**7+lift
 return [cs*r+sn*side,down,sn*r-cs*side]
 }
 for(let k=0;k<18;k++){
 let u=.12+k*.047,dir=k%2?1:-1,spread=(.24+.76*level)*(.04+.055*rand())*(1.23-u),high=rand()*.024
 for(let n=0;n<18;n++){
 let p=rand(),q=u+(.99-u)*p*.31,off=spread*dir*p
 let lift=high*p-.014*p*p+(.5-rand())*.013
 let pt=pos(q+rand()*.03,lift,off+(rand()-.5)*.013)
 let z=rand()
 push(...pt,1.02+1.55*z**3,(.09+q**2*1.38)*(.45+rand())*(n<3?1.4:1),0)
 if(z>.968)push(...pt,3+rand()*7,.7+rand(),1)
 }
 }
 // Frost collects in little fans on the tips of each branch.
for(let j=0;j<14;j++){
 let t=.52+j*.033,side=j%2?1:-1,len=(1.2-t)*(.049+.04*level),sweep=.55+rand()*.4
 for(let k=0;k<9;k++){
  let m=k/9,offset=side*m*len*sweep
  push(...pos(t+.064*m,-len*m*.58+rand()*.004,offset),.99+rand()*.64,.47+.35*m)
 }
}
let anchor=pos(.68+.31*rand(),-.006,0)
 push(...anchor,14+rand()*24,2.5,rand()>.36?2:1)
 }
 }
 for(let i=0;i<9100;i++){
 let t=rand(),r=.017+.481*t,a=t*T*3.65-.9,offset=(rand()-.5)*rand()**3*.066
 push(sin(a)*(r+offset),.035+.92*t+offset,cos(a)*(r+offset),i%23?1.35+rand()*1.8:10+rand()*12,.92+rand(),3)
 }
 return new Float32Array(arr)
}
const geometry=pineGeometry(),orbits=seeds(geometry.length/8)
function gpuPine(){
 let el=document.createElement('canvas'),gl=el.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:true})
 if(!gl)return null
 let program=gl.createProgram()
 function shader(type,source){
 let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec4 pos,info,disc;
 uniform vec4 motion,finger;
 uniform vec4 state,view,frame;
 uniform vec3 ice,gold;
 uniform float reflectPass,heart,dpi;
 varying vec3 tint;
 varying float kind;
 void main(){
 float tm=state.x,rot=state.y,rise=state.z,f=state.w;
 float r=pos.w,k=info.w,tag=info.z;
 float s=sin(rot),c=cos(rot);
 vec3 p=vec3(c*pos.x-s*pos.z,pos.y,s*pos.x+c*pos.z);
 vec2 xy=vec2(p.x,p.y+p.z*(tag>2.5?.128:.085));
 float e=smoothstep(0.,1.,rise*1.35-.35*k);
 xy=mix(vec2((r-.5)*1.12,1.),xy,e);
 float a=6.283185*r;
 float nebula=f*(1.-heart);
 float rad=length(disc.xy);
 float phase=motion.y+.083*tm/(.64+rad);
 vec2 arm=mat2(cos(phase),sin(phase),-sin(phase),cos(phase))*disc.xy;
 vec2 uv=vec2(arm.x,arm.y*motion.z+disc.z);
 float a0=motion.x;
 vec2 plane=mat2(cos(a0),sin(a0),-sin(a0),cos(a0))*uv;
 vec2 drift=plane*motion.w+vec2(0.,.47);
 vec2 delta=drift-finger.xy;
 float nearFinger=exp(-dot(delta,delta)*46.)*finger.z;
 drift+=nearFinger*(1.16*delta+vec2(-delta.y,delta.x)*.88);
 vec2 loose=vec2(r-.5,k-.5);
 float q=.815+.19*k+.038*sin(tm*4.7);
 q=mix(.91,q,smoothstep(.0,.52,abs(sin(a))));
 vec2 hp=vec2(.46*sin(a)*sin(a)*sin(a),-.026*(13.*cos(a)-5.*cos(2.*a)-2.*cos(3.*a)-cos(4.*a)))*q+vec2(0.,.43);
 hp+=.014*vec2(sin(712.*k),cos(723.*r+37.*k));
 xy=mix(xy,mix(drift,hp,heart),f)+sin(f*3.14159)*loose*.43;
 float tw=.55+.45*sin(123.2*k+tm*(1.2+3.5*r));
 float br=info.y*mix(.48+1.15*p.z,.43,f)*(.5+.82*tw)*e;
 float size=info.x;
 tint=mix(ice,vec3(1.),.22+.47*r);
 if(tag>1.5||heart*f>.8&&k>.48)tint=gold;
 if(tag>2.5)tint*=vec3(1.,.78,.6);
 if(tag>2.5)br*=mix((p.z<0.?.18:1.25)*smoothstep(0.,.06,frame.w+pos.y-1.),.5,f);
 if(tag>0.5&&tag<2.5)br*=.7+tw*tw;
 if(tag<.5)br*=1.-.49*heart*f;
 if(nebula>0.){
  float feather=exp(-1.55*rad*rad-4.*disc.z*disc.z);
  float airy=abs(disc.z)*6.;
  float sparks=step(.978,disc.w);
  float power=(.145+.38*tw)*(.38+.9*k)*(1.+sparks*2.3);
  vec3 dust=mix(ice,gold,smoothstep(.48,.98,k+.24-.52*rad));
  dust=mix(dust,gold,1.-smoothstep(.05,.34,rad));
  tint=mix(tint,mix(dust,vec3(1.),sparks*.31),nebula);
  size=mix(size,mix(.66+1.16*disc.w,6.+18.*pow(k,4.),sparks),nebula);
  br=mix(br,power*feather*(1.+nearFinger*3.)*finger.w,nebula);
 }
 size*=clamp(view.z/540.,.72,1.36);
 if(reflectPass>.5){
 float fade=1.-xy.y;
 xy.x+=(.006+.03*fade)*sin(871.*r+tm*1.7+xy.y*190.);
 xy.y=1.+abs(fade)*.39+.028*k;
 br*=.32*exp(-2.7*max(0.,fade))*(.36+tw)*(1.-nebula);
 size*=1.1;
 }
 kind=size>3.7?1.:0.;
 tint*=clamp(br,0.,2.);
 vec2 pixel=xy*view.z+view.xy;
 gl_Position=vec4(pixel/frame.xy*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 gl_PointSize=max(1.,size*dpi);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 tint;varying float kind;
 void main(){
 vec2 p=abs(gl_PointCoord-.5)*2.;
 float r=length(p);
 float value=1.-smoothstep(.18,1.,r);
 if(kind>.5)value=exp(-6.7*r)+.42*exp(-23.*min(p.x,p.y)-3.9*r)+.62*exp(-92.*r*r);
 gl_FragColor=vec4(tint*value,value);
 }`)
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,geometry,gl.STATIC_DRAW)
 ;['pos','info'].forEach((s,i)=>{let l=gl.getAttribLocation(program,s);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,i*16)})
 let orbitBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,orbitBuffer);gl.bufferData(gl.ARRAY_BUFFER,orbits,gl.STATIC_DRAW)
 let disc=gl.getAttribLocation(program,'disc');gl.enableVertexAttribArray(disc);gl.vertexAttribPointer(disc,4,gl.FLOAT,false,16,0)
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
 let locations={},loc=s=>locations[s]??(locations[s]=gl.getUniformLocation(program,s))
 function color(s,hex){gl.uniform3f(loc(s),...hex.slice(1).match(/../g).map(z=>parseInt(z,16)/255))}
 return (rise,f,heart,wrap)=>{
 let width=w,left=0,d=Math.min(c.width/w,1.7,Math.sqrt(4600000/(w*h)))
 if(el.width!=Math.round(width*d)||el.height!=Math.round(h*d)){el.width=Math.round(width*d);el.height=Math.round(h*d);gl.viewport(0,0,el.width,el.height)}
 gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform4f(loc('view'),x-left,y,H,0);gl.uniform4f(loc('frame'),width,h,0,wrap)
 gl.uniform4f(loc('state'),time,angle,rise,f);gl.uniform1f(loc('dpi'),d);gl.uniform1f(loc('heart'),+heart)
 gl.uniform4f(loc('motion'),tilt(),orbit,mobile?.55:.39,span()/H)
 gl.uniform4f(loc('finger'),(focusX-x)/H,(focusY-y)/H,cl(1-(time-focusTime)/.95),mobile?.61:1.1)
 color('ice',colors[2]);color('gold',colors[3])
 for(let n=0;n<(f*(1-heart)>.999?1:2);n++){gl.uniform1f(loc('reflectPass'),n);gl.drawArrays(gl.POINTS,0,geometry.length/8)}
 g.globalAlpha=1;g.drawImage(el,left,0,width,h)
 }
}
let renderPine
try{renderPine=gpuPine()}catch(e){console.warn(e)}
function flare(X,Y,r,col,v){
 glow(X,Y,r*2.5,col,v*.74);glow(X,Y,r*.73,'#fff5dd',v)
 g.save();g.translate(X,Y)
 for(let i=0;i<12;i++){
 g.rotate(PI/6);g.globalAlpha=v*(i%3==2?.96:.45)
 let l=r*(i%3==2?1:.48)
 g.fillStyle='#ffe3b7';g.beginPath();g.moveTo(-l*.04,0);g.lineTo(0,l);g.lineTo(l*.04,0);g.fill()
 }
 g.restore()
}


