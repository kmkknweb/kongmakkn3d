import React,{Suspense,useLayoutEffect,useMemo,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas,useThree} from '@react-three/fiber'
import {CameraControls,useGLTF} from '@react-three/drei'
import * as T from 'three'
import {create} from 'zustand'

const el=(id:string)=>document.getElementById(id)!
const layers=['roof','ceiling','beams'] as const
type Layer=typeof layers[number]
type Options=Record<Layer,boolean>
type Shot=[number,number,number,number,number,number,number,number]
// Keep the shared altar URLs working without showing the old detail menus.
const shots:Record<string,Shot>={
 exterior:[19,36,48,12.8,2.4,44.2,34.4,14.5],
 front:[0,.12,42,28,4.14,31,9.4,14.5],
 shrines:[0,.21,3.16,11.7,2.85,13.96,5.77,14.5],
 caishen:[-.18,.105,2.3,11.687,1.86,1.10,1.0,10.014],
 pueng:[.105,.085,2.3,11.687,1.81,1.33,.91,14.58],
 thapthim:[.11,.105,2.3,11.687,1.916,1.42,1.12,18.984],
}
function initial(){
 const id=location.hash.slice(1)
 const shot=Object.hasOwn(shots,id)?id:'exterior'
 const outside=shot==='exterior'||shot==='front'
 return {shot,roof:outside,ceiling:true,beams:true,revision:0}
}
const useView=create(()=>initial())
const allOn={roof:true,ceiling:true,beams:true}
function layerOf(data:T.Object3D['userData']):Layer|null{
 if(data.zone==='roof')return 'roof'
 if(data.ceiling)return 'ceiling'
 if(data.beams)return 'beams'
 return null
}
function previewKey({roof,ceiling,beams}:Options){
 return roof?7:(ceiling?2:0)+(beams?1:0)
}
let ready=false,failed=false
const still=el('still'),photo=el('photo') as HTMLImageElement
function update(){
 const state=useView.getState()
 for(const layer of layers){
  el(layer).setAttribute('aria-checked',String(state[layer]))
 }
 if(!ready||failed){
  const path='layer'+previewKey(state)+'-415.webp'
  if(photo.getAttribute('src')!==path)photo.src=path
  photo.alt='ศาลเจ้าปึงเถ่ากงม่าขอนแก่น '+layers.filter(l=>state[l]).map(l=>el(l).textContent?.trim()).join(' ')
 }
 el('hint').textContent=failed?'แสดงภาพนิ่งแทนโมเดล 3 มิติ':!ready?'กำลังเปิดโมเดล 3 มิติ…':
 state.roof&&(!state.ceiling||!state.beams)?'ซ่อนหลังคาเพื่อดูโครงสร้างด้านใน':
 !state.roof&&state.ceiling&&!state.beams?'ซ่อนเพดานเพื่อมองเข้าไปในโถง':'ลากเพื่อหมุน · ใช้สองนิ้วหรือเลื่อนล้อเมาส์เพื่อซูม'
}
function toggle(layer:Layer){
 useView.setState(s=>({[layer]:!s[layer]}))
}
function exterior(){
 if(location.hash)history.replaceState(null,'',location.pathname+location.search)
 useView.setState(s=>({...allOn,shot:'exterior',revision:s.revision+1}))
}
for(const layer of layers)el(layer).onclick=()=>toggle(layer)
el('exterior').onclick=exterior
window.addEventListener('hashchange',()=>useView.setState(initial()))
useView.subscribe(update)
update()

function fail(){
 failed=true;still.hidden=false;update()
}
function Model(){
 const {scene}=useGLTF('./shrine.glb?v=415a')
 const {roof,ceiling,beams}=useView()
 const invalidate=useThree(s=>s.invalidate)
 const model=useMemo(()=>{
  const copy=scene.clone(true)
  const edges=new T.LineBasicMaterial({color:0x385350,opacity:.26,transparent:true})
  const roofEdges=new T.LineBasicMaterial({color:0x405054,opacity:.15,transparent:true})
  copy.traverse((m:any)=>{
   if(!m.isMesh)return
   m.castShadow=m.receiveShadow=true
   const d=m.userData
   if(d.ritual||d.relief||d.finish||d.tileRuns||d.ornament)return
   const isRoof=d.zone==='roof'
   m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry,isRoof?52:36),isRoof?roofEdges:edges))
  })
  return copy
 },[scene])
 useLayoutEffect(()=>{
  const flags={roof,ceiling,beams}
  model.traverse(item=>{
   const layer=layerOf(item.userData)
   if(layer)item.visible=flags[layer]
  })
  invalidate()
 },[model,roof,ceiling,beams,invalidate])
 useLayoutEffect(()=>{
  const frame=requestAnimationFrame(()=>{if(!failed){ready=true;still.hidden=true;update()}})
  return ()=>cancelAnimationFrame(frame)
 },[model])
 return <primitive object={model}/>
}
function Rig(){
 const {shot,revision}=useView()
 const {size,camera,invalidate}=useThree()
 const ref=useRef<any>(null)
 useLayoutEffect(()=>{
  const control=ref.current
  if(!control)return
  const [i,j,k,z,h,w,d,x]=shots[shot]
  const zoom=Math.max(1.5,Math.min((size.width-12)/w,(size.height-12)/d))
  control.stop()
  control.setLookAt(x+i,h+j,z+k,x,h,z,false)
  control.zoomTo(zoom,false)
  control.update(.01)
  camera.updateProjectionMatrix()
  invalidate()
 },[shot,revision,camera,size.width,size.height,invalidate])
 return <CameraControls makeDefault ref={ref} maxPolarAngle={Math.PI/2} minPolarAngle={.00001} minZoom={1.5} maxZoom={1300} dollyToCursor smoothTime={.13}/>
}
class Catch extends React.Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){fail()}
 render(){return this.state.failed?null:this.props.children}
}
if(!document.createElement('canvas').getContext('webgl2'))fail()
else createRoot(el('world')).render(<Catch><Canvas orthographic shadows={{type:T.PCFShadowMap}} flat frameloop="demand" dpr={[1,1.6]} camera={{position:[35,50,60],near:.1,far:240,zoom:12}} gl={{antialias:true,alpha:true}} onCreated={({gl})=>gl.domElement.addEventListener('webglcontextlost',fail)}>
 <hemisphereLight intensity={1.58} color="#f5faff" groundColor="#b7c2bd"/>
 <directionalLight position={[-23,47,42]} castShadow intensity={2.14} color="#fff7ea" shadow-mapSize={[1536,1536]} shadow-bias={-.00018} shadow-normalBias={.018} shadow-camera-left={-45} shadow-camera-right={45} shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-far={135}/>
 <directionalLight position={[22,10,-14]} intensity={.48}/>
 <Suspense fallback={null}><Model/></Suspense>
 <mesh rotation={[-Math.PI/2,0,0]} receiveShadow position={[15,-.02,13]}><planeGeometry args={[360,360]}/><shadowMaterial opacity={.18} transparent/></mesh>
 <Rig/>
</Canvas></Catch>)
setTimeout(()=>{if(!ready&&!failed)el('hint').textContent='กำลังโหลดรายละเอียดอาคาร…'},16000)
