// The parent ISMS page owns authentication and equipment records. The
// renderer receives only temporary marker keys and display geometry.
import React,{useLayoutEffect,useRef,useState} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import * as T from 'three'

export const embedded=window.parent!==window&&new URLSearchParams(location.search).get('utilities')==='1'
type Pin={key:number,label:string,color:string,x:number,z:number,height:number,yaw:number,tilt:number,camera:boolean}
type Model={items:Pin[],active:number}
const send=(data:object)=>parent.postMessage({channel:'isms-view-1',...data},location.origin)
function Instrument({p,selected}:{p:Pin,selected:boolean}){
 const r=T.MathUtils.degToRad
 return <group position={[p.x,p.height,p.z]}>
  <mesh position={[0,-.22,0]}><cylinderGeometry args={[.045,.065,.42,8]}/><meshStandardMaterial color="#626873"/></mesh>
  {p.camera?<group rotation={[0,-r(p.yaw),0]}>
   <group rotation={[-r(p.tilt),0,0]}>
    <mesh><boxGeometry args={[.33,.31,.58]}/><meshStandardMaterial color="#f6f4ec"/></mesh>
    <mesh position={[0,0,-.3]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.129,.129,.08,20]}/><meshStandardMaterial color="#192a33"/></mesh>
    <mesh position={[0,0,-.345]}><circleGeometry args={[.072,16]}/><meshBasicMaterial color="#429bc7" side={T.DoubleSide}/></mesh>
    {selected&&<mesh position={[0,0,-3.3]} rotation={[Math.PI/2,0,0]} renderOrder={90}>
     <coneGeometry args={[2.5,6,36]}/><meshBasicMaterial transparent opacity={.21} depthWrite={false} depthTest={false} side={T.DoubleSide} color={p.color}/>
    </mesh>}
   </group>
  </group>:<mesh><boxGeometry args={[.45,.5,.35]}/><meshStandardMaterial color={p.color}/></mesh>}
 </group>
}
function badge(pin:Pin){
 const b=document.createElement('button')
 b.type='button';b.className='assetPin';b.textContent=pin.label
 b.style.backgroundColor=pin.color
 b.setAttribute('aria-label',(pin.camera?'กล้อง ':'อุปกรณ์ ')+pin.label)
 let drag:null|{x:number,y:number,id:number,yaw:number,tilt:number}=null
 let moved=false
 b.onpointerdown=e=>{
  moved=false
  if(!e.isPrimary||!pin.camera||b.getAttribute('aria-pressed')!=='true')return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,yaw:pin.yaw,tilt:pin.tilt}
  b.setPointerCapture(e.pointerId)
 }
 b.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!moved&&Math.hypot(dx,dy)<3)return
  moved=true
  send({kind:'rotate',key:pin.key,yaw:Math.round(drag.yaw+dx),tilt:Math.round(drag.tilt+dy*.55)})
 }
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{drag=null}
 b.onclick=e=>{if(!moved||!e.detail)send({kind:'select',key:pin.key})}
 return b
}
export function Utilities({command}:{command:(cmd:string,pin?:Pin)=>void}){
 const [model,setModel]=useState<Model>({items:[],active:-1})
 const pins=useRef(new Map<number,{p:Pin,el:HTMLButtonElement}>())
 const invalidate=useThree(s=>s.invalidate)
 useLayoutEffect(()=>{
  const receive=(event:MessageEvent)=>{
   if(event.source!==parent||event.origin!==location.origin||event.data?.channel!=='isms-plan-1')return
   const {kind,items,active}=event.data
   if(kind==='draw'&&Array.isArray(items)){
    const all=pins.current,host=document.getElementById('assetLayer')!
    const next:Pin[]=items.filter(p=>Number.isInteger(p.key)&&[p.x,p.z,p.height,p.yaw,p.tilt].every(Number.isFinite))
    const present=new Set(next.map(p=>p.key))
    for(const [k,b] of all)if(!present.has(k)){b.el.remove();all.delete(k)}
    for(const p of next){
     // Keep the same DOM node during a drag so pointer capture survives.
     if(!all.has(p.key)){
      const el=badge(p);all.set(p.key,{p,el});host.append(el)
     }
     const b=all.get(p.key)!
     Object.assign(b.p,p)
     b.el.setAttribute('aria-pressed',String(p.key===active))
    }
    setModel({items:next,active});invalidate()
   }else if(['home','focus','roof','plus','minus','orbit'].includes(kind)){command(kind,pins.current.get(active)?.p);invalidate()}
  }
  window.addEventListener('message',receive)
  send({kind:'ready'})
  return ()=>{window.removeEventListener('message',receive);for(const b of pins.current.values())b.el.remove();pins.current.clear()}
 },[invalidate,command])
 useFrame(({camera,size})=>{
  const pt=new T.Vector3(),placed:number[][]=[]
  for(const [key,{p,el}] of pins.current){
   pt.set(p.x,p.height,p.z).project(camera)
   el.hidden=Math.abs(pt.x)>1||Math.abs(pt.y)>1||Math.abs(pt.z)>1
   if(el.hidden)continue
   const x=(pt.x+1)*size.width/2,y=(1-pt.y)*size.height/2
   // Leave the instrument visible when inspecting its orientation up close.
   let xx=x,yy=camera.zoom>18?T.MathUtils.clamp(y-30-camera.zoom*.4,17,size.height-17):y
   for(let i=0;i<20&&placed.some(([u,v])=>Math.abs(xx-u)<32&&Math.abs(yy-v)<29);i++){
    const a=i*2.4,d=31+Math.floor(i/6)*29
    xx=T.MathUtils.clamp(x+d*Math.cos(a),17,size.width-17)
    yy=T.MathUtils.clamp(y+d*Math.sin(a),16,size.height-16)
   }
   placed.push([xx,yy])
   el.style.transform='translate('+Math.round(xx)+'px,'+Math.round(yy)+'px) translate(-50%,-50%)'
   el.style.setProperty('--line',Math.hypot(x-xx,y-yy)+'px')
   el.style.setProperty('--angle',Math.atan2(y-yy,x-xx)+'rad')
   el.style.zIndex=key===model.active?'2':'1'
  }
 })
 return <>{model.items.map(p=><Instrument key={p.key} p={p} selected={p.key===model.active}/>)}</>
}
