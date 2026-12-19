
let stream,det,job,run=0,loading,rotX
const video=$('preview'),feedback=$('feedback'),panel=$('monitor')
function stop(){
 ++run;clearTimeout(job);stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null
 panel.hidden=true;$('cam').classList.remove('active');$('cam').setAttribute('aria-pressed','false');rotX=null
}
function errorText(err,phase){
 if(phase=='model')return '手势模型加载失败。请使用最新版 Chrome 或 Safari 打开在线版，检查网络后重试。'
 if(phase=='detect')return '识别暂停，请关闭其他占用相机的页面，再尝试开启。'
 return ({NotAllowedError:'没有获得摄像头权限。请在地址栏的网站设置中允许相机，并检查系统相机权限。如果在微信或内置预览中，请在 Chrome 或 Safari 中打开。',NotFoundError:'没有检测到摄像头，请连接相机后重试。',NotReadableError:'摄像头可能正被其他应用占用，请关闭视频通话后重试。',SecurityError:'当前窗口禁止使用相机，请用系统浏览器打开。'})[err.name]||'相机未能启动，请用 Chrome 或 Safari 打开在线版再试。'
}
const gestureHelp='手掌张开让星光散开，握拳重新聚合。伸出食指左右移动来转动树或拨动星河，双手比心或张开双掌靠近即可告白。\n\n请正对光源，手腕和指尖都入镜。只在本机识别，无需麦克风，点击预览上的 × 随时关闭。'
function instructions(){
 if(!panel.hidden){stop();return}
 info('相机手势',gestureHelp,true)
 $('enable').textContent='开启摄像头'
}
$('cam').onclick=instructions;$('endCam').onclick=stop
function loadModel(){
 if(!loading)loading=(async()=>{
 let path=new URL('./vision/',location.href).href
 let {HandLandmarker}=await import(path+'vision.js')
 let files={wasmLoaderPath:path+'vision_wasm_internal.js',wasmBinaryPath:path+'vision_wasm_internal.wasm'}
 let r=await fetch(path+'hand.task');if(!r.ok)throw Error('model '+r.status)
 return HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetBuffer:new Uint8Array(await r.arrayBuffer()),delegate:'CPU'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.44,minHandPresenceConfidence:.42,minTrackingConfidence:.43})
 })().catch(e=>{loading=null;throw e})
 return loading
}
function classify(hands){
 const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),size=a=>Math.max(.03,d(a[0],a[9]),d(a[5],a[17]))
 function fingers(a){return [8,12,16,20].map(i=>d(a[i],a[0])>d(a[i-2],a[0])*1.12&&d(a[i],a[i-3])>size(a)*.42)}
 let [a,b]=hands
 if(!a)return -1
 let fs=fingers(a),n=fs.filter(Boolean).length
 if(b){
 let unit=(size(a)+size(b))/2
 if((d(a[8],b[8])<unit*.95&&d(a[4],b[4])<unit*.98)||(n>=3&&fingers(b).filter(Boolean).length>=3&&d(a[9],b[9])<unit*3.3))return 2
 return -2
 }
 return n>=3?1:n===0?0:n===1&&fs[0]?3:-2
}
$('enable').onclick=async()=>{
 $('info').close();stop()
 if(location.protocol==='file:'||!navigator.mediaDevices?.getUserMedia||document.featurePolicy?.allowsFeature('camera')===false){
 info('当前窗口无法启用相机','请用 Chrome 或 Safari 打开在线版，并允许摄像头权限。下载的独立网页可用触屏和鼠标。')
 let a=document.createElement('a');a.href='https://first-snow-memories-1225.yinuozhao679.chatgpt.site/';a.target='_blank';a.rel='noopener';a.textContent='打开在线版 ↗';$('letter').append(document.createElement('br'),a);return
 }
 let id=run,phase='camera'
 panel.hidden=false;$('cam').classList.add('active');$('cam').setAttribute('aria-pressed','true');feedback.textContent='请允许相机访问'
 function fail(err){if(id!=run)return;stop();console.warn(phase,err);info('手势暂时不可用',errorText(err,phase),true);$('enable').textContent='重新开启'}
 try{
 let s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false})
 if(id!=run){s.getTracks().forEach(t=>t.stop());return}
 stream=s;video.srcObject=s;s.getVideoTracks()[0].onended=()=>fail(new Error('camera ended'));await video.play()
 if(id!=run)return
 phase='model';feedback.textContent='正在加载手势模型…'
 det=await Promise.race([loadModel(),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),45000))])
 if(id!=run)return
 phase='detect';feedback.textContent='请把手放入画面'
 let prev=-1,count=0,lastFrame=-1,latched=false
 function detect(){
 if(id!=run)return
 try{
 if(video.readyState>=2&&lastFrame!==video.currentTime){
 lastFrame=video.currentTime
 let hands=det.detectForVideo(video,performance.now()).landmarks,m=classify(hands)
 if(m!==prev){count=0;rotX=null;prev=m}
 count++
 if(count>=2){
 feedback.textContent=m===3&&mode===1?'食指 · 拨动星河':m<0?(m==-1?'请把手放入画面':'请保持手势'):['握拳 · 聚合','手掌 · 散开','双手 · 告白','食指 · 旋转'][m]
 if(m==3){
 let xx=hands[0][8].x
 if(mode===1){brush((1-xx)*w,h*hands[0][8].y);if(rotX!=null)orbit+=(rotX-xx)*1.4}else if(rotX!=null)angle+=(rotX-xx)*5.8
 rotX=xx;hold=time+2
 }
 if(count>=3&&m!=2)latched=false
 if(count>=3&&m>=0&&m<=2&&!(m==2&&latched)&&!(mode==2&&m==1&&time-begin<2)){
 if(time-start<10)start=time-10
 setMode(m);latched=m===2
 }
 }
 }
 job=setTimeout(detect,75)
 }catch(e){fail(e)}
 }detect()
 }catch(e){fail(e)}
}
addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})

