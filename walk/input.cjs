// Bind the thumb pad and camera to independent pointer IDs for two-thumb use.
function input(canvas,pad,stick,p,wake,panel){
 const held=new Set(),off=[]
 let look=null,move=null,x=0,y=0,side=0,forward=0
 function listen(el,name,handler){
  el.addEventListener(name,handler)
  off.push(()=>el.removeEventListener(name,handler))
 }
 const keys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyQ','KeyE']
 const down=code=>+held.has(code)
 function reset(){
  move=null;side=forward=0
  stick.style.transform=''
 }
 function stop(){held.clear();reset();look=null}
 listen(window,'blur',stop)
 listen(document,'visibilitychange',stop)
 listen(window,'keydown',e=>{
  if(!keys.includes(e.code)||e.ctrlKey||e.altKey||e.metaKey||!panel.hidden||e.target.closest?.('select,input,dialog,textarea'))return
  e.preventDefault()
  held.add(e.code);wake()
 })
 listen(window,'keyup',e=>held.delete(e.code))
 listen(canvas,'pointerdown',e=>{
  if(look!==null||e.button!==0)return
  document.activeElement?.blur?.()
  look=e.pointerId;x=e.clientX;y=e.clientY
  canvas.setPointerCapture(look)
 })
 listen(canvas,'pointermove',e=>{
  if(e.pointerId!==look)return
  const k=2.65/Math.max(360,Math.min(canvas.clientWidth,canvas.clientHeight*1.55))
  p.yaw+=(e.clientX-x)*k
  p.pitch=Math.max(-1.46,Math.min(1.46,p.pitch-(e.clientY-y)*k))
  x=e.clientX;y=e.clientY;wake()
 })
 function steer(e){
  if(e.pointerId!==move)return
  const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
  const max=r.width*.31,len=Math.hypot(dx,dy)
  side=len<5?0:dx/Math.max(max,len)
  forward=len<5?0:-dy/Math.max(max,len)
  stick.style.transform='translate('+side*max+'px,'+(-forward*max)+'px)'
  wake()
 }
 listen(pad,'pointerdown',e=>{
  if(move!==null||e.button!==0)return
  e.preventDefault();move=e.pointerId;pad.setPointerCapture(move);steer(e)
 })
 listen(pad,'pointermove',steer)
 for(const name of ['pointerup','pointercancel','lostpointercapture']){
  listen(canvas,name,e=>{if(look===e.pointerId)look=null})
  listen(pad,name,e=>{if(move===e.pointerId)reset()})
 }
 return {
  sample(dt){
   if(!panel.hidden)stop()
   p.yaw+=(down('ArrowRight')+down('KeyE')-down('ArrowLeft')-down('KeyQ'))*dt*1.7
   return [side+down('KeyD')-down('KeyA'),forward+down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown'),held.size>0]
  },
  dispose(){stop();for(const remove of off)remove()}
 }
}
module.exports={input}
