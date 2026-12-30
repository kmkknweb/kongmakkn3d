import React,{useState,useLayoutEffect} from 'react'
import {create} from 'zustand'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {useThree} from '@react-three/fiber'
import {active,visible,room,camera} from './scene.cjs'
import {openPack} from './unlock.cjs'

type Rack={id:string,x:number,z:number,yaw:number}
type Pack={model:T.Group|null,photos:Record<string,string>,racks:Rack[]}
type Selection={mode:'plan'|'angle',selected:Rack|null,slot:string}
const defaults:Selection={mode:'plan',selected:null,slot:''}
export const useStock=create<Selection&{pack:Pack|null}>(()=>({...defaults,pack:null}))
export function stockReset(){useStock.setState(defaults)}
function pick(selected:Rack|null){useStock.setState({selected,slot:''})}
export function stockCamera(view:any,state:Selection){
 return active(view.key)?camera(view.key,state.mode,state.selected,view.cam):view.cam
}
export function stockPhoto(key:string){
 const {mode,pack}=useStock.getState()
 return pack?.photos[key+'-'+mode]
}
function lock(){
 const {pack}=useStock.getState()
 if(pack){
  Object.values(pack.photos).forEach(url=>URL.revokeObjectURL(url))
  const resources=new Set<any>()
  pack.model?.traverse((m:any)=>{
   if(m.isMesh){resources.add(m.geometry);resources.add(m.material);if(m.material.map)resources.add(m.material.map)}
  })
  resources.forEach(r=>r.dispose())
 }
 useStock.setState({...defaults,pack:null})
}
window.addEventListener('pagehide',lock)

function Unlock({fallback,onError}:{fallback:boolean,onError:()=>void}){
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('')
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(busy)return
  const pass=e.currentTarget.elements.namedItem('access') as HTMLInputElement
  setBusy(true);setNotice('')
  try{
   const response=await fetch('./stock-580.bin')
   if(!response.ok)throw Error()
   const {data,racks}=await openPack(pass.value,await response.arrayBuffer())
   if(!pass.isConnected)return
   pass.value=''
   let model=null
   if(!fallback){
    try{model=(await new GLTFLoader().parseAsync(data.model,'')).scene}
    catch{onError()}
   }
   if(!pass.isConnected)return
   const photos:Record<string,string>={}
   for(const [name,b] of Object.entries(data))if(name!=='model')photos[name]=URL.createObjectURL(new Blob([b as ArrayBuffer],{type:'image/webp'}))
   useStock.setState({pack:{model,photos,racks}})
  }catch(error){
   setNotice((error as Error).name==='OperationError'?'รหัสผ่านไม่ถูกต้อง':'เปิดข้อมูลไม่ได้ กรุณาลองอีกครั้ง')
  }finally{setBusy(false)}
 }
 return <div className="stockShade">
  <form className="stockLogin" onSubmit={submit}>
   <strong>ห้องเก็บพัสดุ S1 และ S2</strong>
   <label htmlFor="stock-key">รหัสผ่านสำหรับผู้ได้รับอนุญาต</label>
   <input required id="stock-key" name="access" type="password" autoComplete="current-password" disabled={busy}/>
   {notice&&<span role="alert">{notice}</span>}
   <button disabled={busy}>{busy?'กำลังเปิด…':'เปิดห้องเก็บพัสดุ'}</button>
  </form>
 </div>
}
export function StockBar({view,go,fallback,onError}:{view:string,go:(s:string)=>void,fallback:boolean,onError:()=>void}){
 const {pack,selected,mode,slot}=useStock()
 if(!active(view))return pack?<button className="stockLock" onClick={lock}>ล็อกห้องพัสดุ</button>:null
 if(!pack)return <Unlock fallback={fallback} onError={onError}/>
 const id=room(view)
 return <>
  <div className="stockBar">
   {selected?<button onClick={()=>pick(null)}>‹ กลับผัง</button>:
    <select aria-label="เลือกห้อง" value={view} onChange={e=>go(e.target.value)}>
     <option value="stores">ผังรวม</option><option value="store1">S1</option><option value="store2">S2</option>
     {!fallback&&id&&<option value={'door-'+id.toLowerCase()}>ดูประตู</option>}
    </select>}
   {id&&<select aria-label="เลือกชั้นวาง" value={selected?.id||''} onChange={e=>pick(pack.racks.find(r=>r.id===e.target.value)||null)}>
    <option value="">ทุกชั้น</option>
    {pack.racks.filter(r=>r.id.startsWith(id)).sort((a,b)=>a.id.localeCompare(b.id)).map(r=><option key={r.id}>{r.id}</option>)}
   </select>}
   {selected?<select aria-label="เลือกช่อง" value={slot} onChange={e=>useStock.setState({slot:e.target.value})}>
    <option value="">ช่อง</option>
    {[1,2,3,4].flatMap(c=>[1,2,3,4].map(l=><option key={c*10+l}>{c*10+l}</option>))}
   </select>:id&&<button onClick={()=>useStock.setState({mode:mode==='plan'?'angle':'plan'})}>{mode==='plan'?'มุมเอียง':'มุมบน'}</button>}
   <button onClick={lock}>ล็อก</button>
  </div>
  {fallback&&selected&&<div className="stockCells">{[4,3,2,1].flatMap(l=>[1,2,3,4].map(c=><button key={c*10+l} aria-pressed={slot===String(c*10+l)} onClick={()=>useStock.setState({slot:String(c*10+l)})}>{c*10+l}</button>))}</div>}
 </>
}
export function Fittings({view,go}:{view:string,go:(s:string)=>void}){
 const {pack,selected,slot}=useStock()
 const invalidate=useThree(s=>s.invalidate)
 const model=pack?.model,id=room(view)
 const chosen=active(view)?selected:null
 useLayoutEffect(()=>{
  if(model)for(const m of model.children){
   m.visible=visible(m.userData,id,chosen?.id)
   m.receiveShadow=true
   m.castShadow=!m.userData.detail.startsWith('plan-')
  }
  invalidate()
 },[model,id,chosen,invalidate])
 if(!model)return null
 return <>
  <primitive object={model} onClick={!active(view)?undefined:e=>{
   if(e.delta>5||!e.object.visible)return
   const code=e.object.userData.part
   e.stopPropagation()
   if(!id){go(code.startsWith('S1')?'store1':'store2');return}
   if(!chosen){pick(pack!.racks.find(r=>r.id===code)||null);return}
   const p=e.object.worldToLocal(e.point.clone())
   const col=Math.floor((p.x+.9)/.45)+1,level=Math.round((p.y-.234)/.409)+1
   if(col>0&&col<=4&&level>0&&level<=4)useStock.setState({slot:String(col*10+level)})
  }}/>
  {chosen&&slot&&<group position={[chosen.x,.561,chosen.z]} rotation={[0,chosen.yaw,0]}>
    <mesh position={[(Number(slot[0])-2.5)*.45,.43+(Number(slot[1])-1)*.409,0]}>
     <boxGeometry args={[.42,.31,.45]}/><meshBasicMaterial transparent opacity={.45} color="#fdd243" depthWrite={false}/>
    </mesh>
  </group>}
 </>
}
