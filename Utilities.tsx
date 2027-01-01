// The parent ISMS page owns authentication and equipment records. The
// renderer receives only temporary marker keys and display geometry.
import React,{useLayoutEffect,useRef,useState} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import * as T from 'three'

export const embedded=window.parent!==window&&new URLSearchParams(location.search).get('utilities')==='1'
type Normal=[number,number,number]
type Pin={manual?:boolean,normal?:Normal,key:number,label:string,color:string,x:number,z:number,height:number,yaw:number,tilt:number,camera:boolean}
type Model={items:Pin[],active:number,moving:boolean,aiming:boolean,icons:boolean}
const send=(data:object)=>parent.postMessage({channel:'isms-view-1',...data},location.origin)
const standOff=.41
function center(p:Pin){
 const v=new T.Vector3(p.x,p.height,p.z)
 return p.normal?v.addScaledVector(new T.Vector3(...p.normal),standOff):v
}
// Cast only on release. Exclude overlays, moving door leaves and hidden
// geometry so an attachment cannot follow an opened gate or another pin.
function mountAt(scene:T.Scene,ray:T.Raycaster,key:number){
 const candidates:T.Mesh[]=[]
 scene.traverseVisible(o=>{
  if(!(o instanceof T.Mesh))return
  for(let n:T.Object3D|null=o;n;n=n.parent){
   if(n.userData.instrument||n.userData.motion||n.userData.control)return
  }
  candidates.push(o)
 })
 const hit=ray.intersectObjects(candidates,false).find(h=>{
  const m=h.object as T.Mesh,mat=Array.isArray(m.material)?m.material[h.face?.materialIndex||0]:m.material
  return h.face&&mat?.visible&&mat.opacity>.25&&!(mat instanceof T.ShadowMaterial)
 })
 if(!hit?.face||hit.point.y<.5||hit.point.y>30){
  send({kind:'miss',key});return
 }
 const matrix=hit.object.matrixWorld.clone()
 if(hit.object instanceof T.InstancedMesh&&hit.instanceId!=null){
  const instance=new T.Matrix4()
  hit.object.getMatrixAt(hit.instanceId,instance);matrix.multiply(instance)
 }
 const n=hit.face.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(matrix))
 if(n.dot(ray.ray.direction)>0)n.negate()
 const {x,y:height,z}=hit.point
 send({kind:'mount',key,x,height,z,normal:n.toArray()})
}
function Instrument({p,selected}:{p:Pin,selected:boolean}){
 const r=T.MathUtils.degToRad
 const arm=p.normal&&new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...p.normal))
 if(!arm&&!selected&&!p.manual)return null
 return <group position={center(p)} userData={{instrument:true}}>
  {arm&&<group quaternion={arm}>
  <mesh position={[0,-standOff/2,0]}><cylinderGeometry args={[.045,.065,.42,8]}/><meshStandardMaterial color="#626873"/></mesh>
   <mesh position={[0,-standOff,0]}><cylinderGeometry args={[.12,.12,.04,16]}/><meshStandardMaterial color="#cccaca"/></mesh>
  </group>}
  {p.camera?<group rotation={[0,-r(p.yaw),0]}>
   <group rotation={[-r(p.tilt),0,0]}>
    {(arm||p.manual)&&<>
    <mesh><boxGeometry args={[.33,.31,.58]}/><meshStandardMaterial color="#f6f4ec"/></mesh>
    <mesh position={[0,0,-.3]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.129,.129,.08,20]}/><meshStandardMaterial color="#192a33"/></mesh>
    <mesh position={[0,0,-.345]}><circleGeometry args={[.072,16]}/><meshBasicMaterial color="#429bc7" side={T.DoubleSide}/></mesh>
    </>}
    {selected&&<mesh position={[0,0,-3.3]} rotation={[Math.PI/2,0,0]} renderOrder={90}>
     <coneGeometry args={[2.5,6,36]}/><meshBasicMaterial transparent opacity={.21} depthWrite={false} depthTest={false} side={T.DoubleSide} color={p.color}/>
    </mesh>}
   </group>
  </group>:(arm||p.manual)&&<mesh><boxGeometry args={[.45,.5,.35]}/><meshStandardMaterial color={p.color}/></mesh>}
 </group>
}
function badge(pin:Pin,drop:(key:number,x:number,y:number)=>void,handle=false){
 const b=document.createElement('button')
 b.type='button';b.className='assetPin';b.textContent=pin.label
 if(handle){
  b.className='instrumentHandle'
  b.tabIndex=-1;b.textContent='';b.setAttribute('aria-hidden','true')
 }else if(pin.camera){
  // The foot of the camera symbol marks the projected housing centre.
  b.classList.add('cctv')
  b.style.color=pin.color
  b.innerHTML='<svg viewBox="0 0 38 34" aria-hidden="true" fill="currentColor" stroke="white" stroke-width="1.7" stroke-linejoin="round"><path d="M12 19h6l-3 5h6v7h-4v-3H7z"/><path d="M23 8l13-5v17l-13-5z"/><rect x="2" y="2" width="25" height="19" rx="4"/><circle cx="19" cy="31" r="2.1"/></svg>'
  const num=document.createElement('span')
  num.textContent=pin.label
  b.append(num)
 }else b.style.backgroundColor=pin.color
 b.setAttribute('aria-label',(pin.camera?'กล้อง ':'อุปกรณ์ ')+pin.label)
 let drag:null|{x:number,y:number,id:number,yaw:number,tilt:number,move:boolean}=null
 let moved=false
 b.onpointerdown=e=>{
  moved=false
  const move=b.classList.contains('moving')
  if(!e.isPrimary||(!move&&!b.classList.contains('aiming'))||b.getAttribute('aria-pressed')!=='true')return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,yaw:pin.yaw,tilt:pin.tilt,move}
  b.setPointerCapture(e.pointerId)
 }
 b.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!moved&&Math.hypot(dx,dy)<3)return
  moved=true
  if(drag.move){
   b.style.translate=dx+'px '+dy+'px'
   b.classList.add('dragging')
   return
  }
  send({kind:'rotate',key:pin.key,yaw:Math.round(drag.yaw+dx),tilt:Math.round(drag.tilt+dy*.55)})
 }
 const reset=()=>{drag=null;b.style.translate='';b.classList.remove('dragging')}
 b.onlostpointercapture=b.onpointercancel=reset
 b.onpointerup=e=>{
  if(drag?.move&&moved&&drag.id===e.pointerId)drop(pin.key,e.clientX,e.clientY)
  reset()
 }
 b.onclick=e=>{if(!moved||!e.detail)send({kind:'select',key:pin.key})}
 return b
}
export function Utilities({command}:{command:(cmd:string,pin?:Pin)=>void}){
 const [model,setModel]=useState<Model>({items:[],active:-1,moving:false,aiming:false,icons:true})
 const pins=useRef(new Map<number,{p:Pin,el:HTMLButtonElement,handle:HTMLButtonElement}>())
 const invalidate=useThree(s=>s.invalidate)
 const get=useThree(s=>s.get)
 useLayoutEffect(()=>{
  let moving=-1,manual=false,level=3,down:number[]=[]
  const canvas=get().gl.domElement
  function drop(key:number,x:number,y:number){
   if(key!==moving)return
   const rect=canvas.getBoundingClientRect()
   const uv=new T.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2)
   if(Math.abs(uv.x)>1||Math.abs(uv.y)>1){send({kind:'miss',key});return}
   const ray=new T.Raycaster()
   ray.setFromCamera(uv,get().camera)
   if(manual){
    const pt=new T.Vector3()
    if(ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-level),pt)&&Math.abs(pt.x)<150&&Math.abs(pt.z)<150){
     send({kind:'mount',key,x:pt.x,z:pt.z,height:level,manual:true})
    }else send({kind:'miss',key})
    return
   }
   mountAt(get().scene,ray,key)
  }
  // Tap to place even if the active pin is outside this close-up.
  const start=(e:PointerEvent)=>{down=e.isPrimary?[e.clientX,e.clientY,e.pointerId]:[]}
  const track=(e:PointerEvent)=>{
   if(down.length&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)down=[]
  }
  const end=(e:PointerEvent)=>{
   track(e)
   if(moving>=0&&down[2]===e.pointerId)drop(moving,e.clientX,e.clientY)
   down=[]
  }
  const tap=(e:MouseEvent)=>{if(moving>=0)e.stopImmediatePropagation()}
  canvas.addEventListener('pointerdown',start,true)
  canvas.addEventListener('pointermove',track,true)
  canvas.addEventListener('pointerup',end,true)
  canvas.addEventListener('click',tap,true)
  const receive=(event:MessageEvent)=>{
   if(event.source!==parent||event.origin!==location.origin||event.data?.channel!=='isms-plan-1')return
   const {kind,items,active}=event.data
   if(kind==='draw'&&Array.isArray(items)){
    moving=event.data.moving&&Number.isInteger(active)?active:-1
    manual=event.data.manual===true
    level=Number.isFinite(event.data.level)?event.data.level:3
    const all=pins.current,host=document.getElementById('assetLayer')!
    const next:Pin[]=items.filter(p=>Number.isInteger(p.key)&&[p.x,p.z,p.height,p.yaw,p.tilt].every(Number.isFinite))
    const present=new Set(next.map(p=>p.key))
    for(const [k,b] of all)if(!present.has(k)){b.el.remove();b.handle.remove();all.delete(k)}
    for(const p of next){
     // Keep the same DOM node during a drag so pointer capture survives.
     if(!all.has(p.key)){
      const el=badge(p,drop),handle=badge(p,drop,true)
      handle.hidden=true
      all.set(p.key,{p,el,handle});host.append(el,handle)
     }
     const b=all.get(p.key)!
     Object.assign(b.p,p)
     // Neighbouring pins must not intercept a drop on the underlying wall.
     b.el.style.pointerEvents=moving>=0&&p.key!==moving?'none':'auto'
     const aiming=event.data.aiming===true&&active===p.key&&p.camera&&moving<0
     b.el.classList.toggle('moving',moving===p.key)
     b.el.classList.toggle('aiming',aiming)
     b.handle.classList.toggle('aiming',aiming)
     b.handle.setAttribute('aria-pressed',String(p.key===active))
     b.el.classList.toggle('estimated',!p.normal&&!p.manual)
     b.el.setAttribute('aria-pressed',String(p.key===active))
    }
    setModel({items:next,active,moving:moving>=0,aiming:event.data.aiming===true,icons:event.data.icons!==false});invalidate()
   }else if(['home','focus','front','roof','plus','minus','orbit'].includes(kind)){command(kind,pins.current.get(active)?.p);invalidate()}
  }
  window.addEventListener('message',receive)
  send({kind:'ready'})
  return ()=>{canvas.removeEventListener('pointerdown',start,true);canvas.removeEventListener('click',tap,true);canvas.removeEventListener('pointermove',track,true);canvas.removeEventListener('pointerup',end,true);window.removeEventListener('message',receive);for(const b of pins.current.values()){b.el.remove();b.handle.remove()}pins.current.clear()}
 },[invalidate,command,get])
 useFrame(({camera,size})=>{
  // CameraControls updates the view before this callback. Use the same
  // matrix as WebGL, including the last frame of a damping animation.
  camera.updateMatrixWorld()
  for(const [key,{p,el,handle}] of pins.current){
   const pt=center(p).project(camera)
   const clipped=Math.abs(pt.x)>1||Math.abs(pt.y)>1||Math.abs(pt.z)>1
   const selected=key===model.active
   el.hidden=clipped||(model.moving?!selected:!model.icons)
   handle.hidden=clipped||model.moving||!model.aiming||!p.camera||!selected||(!p.normal&&!p.manual)
   if(el.hidden&&handle.hidden)continue
   // A single fixed screen anchor for every view. Never separate overlapping
   // labels by moving them away from their devices. Use the list instead.
   const anchor='translate3d('+((pt.x+1)*size.width/2)+'px,'+((1-pt.y)*size.height/2)+'px,0)'
   if(!handle.hidden)handle.style.transform=anchor+' translate(-50%,-50%)'
   el.style.transform=anchor+(p.camera?' translate(-50%,-91.17647%)':' translate(-50%,-50%)')
   el.style.zIndex=key===model.active?'2':'1'
  }
 })
 return <>{model.items.map(p=><Instrument key={p.key} p={p} selected={p.key===model.active}/>)}</>
}
