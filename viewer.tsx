import {Utilities,embedded} from './Utilities'
import {Detail} from './Detail'
import {maps,tag,density} from './detail.cjs'
import * as perimeter from './grounds/gates.cjs'
import * as east from './grounds/east.cjs'
import {placeOrbit} from './orbit.cjs'
import * as cabinets from './walk/cabinets.cjs'
import * as meeting from './doors/meeting.cjs'
import * as dining from './walk/dining.cjs'
import {Walk} from './walk/Walk'
import {places,nearby} from './walk/path.cjs'
import * as entrance from './entrance/model.cjs'
import * as court from './pavilion/court.cjs'
import * as censers from './pavilion/censers.cjs'
import * as storage from './storage/scene.cjs'
import {useStock,stockCamera,stockPhoto,stockReset,StockBar,Fittings} from './storage/Stock'
import {Reflector} from 'three/addons/objects/Reflector.js'
import * as wash from './washrooms/scene.cjs'
import * as gate09 from './gate09/scene.cjs'
import * as passage from './passage/scene.cjs'
import * as tiju from './tiju/scene.cjs'
import {placement,shared,visible,layerFor as ceremonyLayer} from './ceremony/scene.cjs'
import {groups,views} from './views.json'
import Photos from './Photos'
import {GateBar,DoorShortcuts,RoomDoors,useGateMotion,hitDoor} from './Gates'
import {rollerView} from './doors/shutter.cjs'
import {ceremonyDoors,fitAnnex,swing,trimEast,washMotion,goldMotion} from './doors/model.cjs'
import {useState} from 'react'

import React,{Suspense,useLayoutEffect,useMemo,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas,useThree,useLoader} from '@react-three/fiber'
import {hd,useBuilding,preload,progress} from './progressive'
import CameraControlsImpl from 'camera-controls'
import {CameraControls} from '@react-three/drei'
import * as T from 'three'
import {create} from 'zustand'

import {available} from './exterior-light.cjs'
import {bindNight} from './night-material.cjs'
const globalView=(key:string)=>key.startsWith('fence-')||key==='lights'||key==='plaza'||key==='outlook'
const inHall=(key:string)=>key==='sanctuary'||key==='altar'
const nightStills=new Set(['sanctuary','altar','outlook','interior','lights','plaza','exterior','street','ceremony','oct-west','fence-main','khru-yen'])
const siteIndex=views.findIndex(v=>v.key==='site')
const first=views.findIndex(v=>v.key==='pavilion')
const ceremonyIndex=views.findIndex(v=>v.key==='ceremony')
const tijuIndex=views.findIndex(v=>v.key==='tiju')
const isSide=(key:string)=>key==='small-store'||dining.focus(key)||key==='floor-steps'||censers.isStone(key)||key.startsWith('door-')||storage.active(key)||wash.active(key)||passage.isPassage(key)||key.startsWith('gate09')
function buildings(index:number){
 if(globalView(views[index].key))return buildings(0)
 if(inHall(views[index].key))return buildings(1)
 const key=views[index].key
 if(key==='small-store'||dining.focus(key)||entrance.focus(key)||censers.detail(key)||court.floorOnly(key))return {hall:false,courtyard:false,ceremony:false,earth:false,local:true}
 const local=key.startsWith('ceremony')||key.startsWith('tiju')
 return {
  hall:key==='floor-plan'||isSide(key)||index<first||['site','street','building','rear-yard','east-plan','khru-yen','east-store'].includes(key)||key.startsWith('west-'),
  courtyard:index===0||(index>=first&&key!=='building'&&!local&&!isSide(key)),
  ceremony:key.startsWith('ceremony')||shared(key),
  earth:key.startsWith('tiju')||shared(key),
  local
 }
}
const el=(id:string)=>document.getElementById(id)!
const layers=['roof','ceiling','beams'] as const
type Layer=typeof layers[number]
type Options=Record<Layer,boolean>
function preset(index:number){
 const mask=views[index].mask
 return {index,roof:!!(mask&4),ceiling:!!(mask&2),beams:!!(mask&1)}
}
function anchor(){
 return Math.max(0,views.findIndex(view=>view.key===location.hash.slice(1)))
}
function walkHash(){
 const key=location.hash.slice(1)
 if(key==='walk')return 'entry'
 return key.startsWith('walk-')&&Object.hasOwn(places,key.slice(5))?key.slice(5):''
}
let previous=preset(anchor())
const useView=create(()=>({...previous,revision:0,spot:walkHash(),night:new URLSearchParams(location.search).get('night')==='1'}))
const exteriorNight=(s:ReturnType<typeof useView.getState>)=>s.night&&available(views[s.index].key,s.spot)
function layerOf(data:T.Object3D['userData']):Layer|null{
 if(data.zone==='roof')return 'roof'
 if(data.ceiling)return 'ceiling'
 if(data.beams)return 'beams'
 return null
}
function previewKey({roof,ceiling,beams}:Options){
 return roof?7:(ceiling?2:0)+(beams?1:0)
}
let hallLoaded=false,courtLoaded=false,ceremonyLoaded=false,earthLoaded=false
let ready=false,failed=false,control:any=null
const still=el('still'),photo=el('photo') as HTMLImageElement
const panel=el('panel'),details=el('details')
function showPanel(show:boolean){
 panel.hidden=!show
 details.setAttribute('aria-expanded',String(show))
 if(show)el('dismiss').focus({preventScroll:true})
 else details.focus({preventScroll:true})
}
const poleDay=(key:string)=>key.replace(/-night$/,'')
const lampView=views.find(v=>v.key==='pole-lamp')!
const lampPosition:[number,number,number]=[lampView.cam[7],10.327,lampView.cam[3]]
const stockRoot=createRoot(el('stock'))
const quickRoot=createRoot(el('quickDoors'))
function goStore(key:string){choose(views.findIndex(v=>v.key===key))}
const retry=el('retry')
retry.onclick=()=>location.reload()
function changeQuality(){
 const url=new URL(location.href)
 if(hd)url.searchParams.delete('hd')
 else url.searchParams.set('hd','1')
 location.assign(url.href)
}
function update(){
 retry.hidden=!failed
 const state=useView.getState()
 for(const layer of layers)el(layer).setAttribute('aria-checked',String(state[layer]))
 const {index,spot}=state
 const walking=!!spot&&!failed
 document.body.classList.toggle('walking',walking)
 el('walk').hidden=walking||failed
 el('walkBar').hidden=!walking
 el('pad').hidden=!walking||!ready
 if(walking)(el('places') as HTMLSelectElement).value=spot
 el('world').setAttribute('aria-label',walking?'ลากเพื่อมองรอบตัว ใช้แป้นทิศทางหรือปุ่ม W A S D เพื่อเดิน':'ลากเพื่อหมุน ใช้สองนิ้วเพื่อเลื่อนและซูม')
 const key=views[index].key,night=key.endsWith('-night')
 const outdoor=available(key,spot),dark=exteriorNight(state)
 document.body.classList.toggle('afterDark',dark)
 el('daylight').hidden=!outdoor
 el('lightViews').hidden=walking
 lightViews.value=nightStills.has(key)?key:''
 el('sun').setAttribute('aria-pressed',String(!dark))
 el('moon').setAttribute('aria-pressed',String(dark))
 const {selected,slot}=useStock.getState()
 const stock=storage.active(key)
 el('world').parentElement!.classList.toggle('stock',stock)
 quickRoot.render(!walking&&!failed&&ready&&!selected?<DoorShortcuts view={key} go={goStore}/>:null)
 stockRoot.render(<StockBar view={key} go={goStore} fallback={failed}/>)
 el('poleLight').hidden=!['pole-top','pole-lamp','heaven-pole'].includes(poleDay(key))
 el('timeOfDay').setAttribute('aria-checked',String(night))
 el('lampZoom').textContent=poleDay(key)==='pole-lamp'?'ดูหัวมังกร':'ดูตะเกียง'
 el('world').parentElement!.classList.toggle('night',night||dark)
 el('sitePlan').setAttribute('aria-pressed',String(index===siteIndex))
 el('exterior').setAttribute('aria-pressed',String(index===0||globalView(key)||['building','east-plan','khru-yen','east-store','west-cover','west-eave','rear-yard'].includes(views[index].key)))
 el('pavilion').setAttribute('aria-pressed',String(index>=first&&!globalView(key)&&!inHall(key)&&!entrance.focus(key)&&!isSide(key)&&!key.startsWith('tiju')&&!key.startsWith('ceremony')&&!['building','site','east-plan','khru-yen','east-store','west-cover','west-eave','rear-yard'].includes(views[index].key)))
 el('tiju').setAttribute('aria-pressed',String(key.startsWith('tiju')))
 el('ceremony').setAttribute('aria-pressed',String(key.startsWith('ceremony')))
 el('interior').setAttribute('aria-pressed',String(index===1||inHall(key)||isSide(key)))
 if(!ready||failed){
  const stillKey=spot==='hall'?'sanctuary':spot==='outlook'?'outlook':spot==='front'?'lights':key
  const hasNight=dark&&nightStills.has(stillKey)
  photo.classList.toggle('waitingNight',dark&&!hasNight)
  const src=hasNight?stillKey+'-night-606.webp':spot==='small'?'small-store-595.webp':spot==='dining'?'dining-594.webp':spot==='sink'?'dining-sink-594.webp':stockPhoto(key)||(wash.active(key)&&state.roof?'wc-roof-578.webp':index===0&&!state.roof?'exterior-'+previewKey(state)+'-605.webp':index===1?'hall'+previewKey(state)+'-578.webp':views[index].photo)
  const path=/^(exterior-|site-605|door-meeting|dining-|fence-|east-plan-|entrance-|street-|plaza-|outlook-|lights-)/.test(src)?src+'?v=623':/^(heaven-pole-|pole-|court-577|pavilion-)/.test(src)?src+'?v=619':(src.endsWith('-591.webp')||entrance.shared(key)||key.startsWith('kiln'))?src+'?v=597':src
  if(photo.getAttribute('src')!==path)photo.src=path
  photo.alt='ศาลเจ้าปึงเถ่ากงม่าขอนแก่น '+views[index].name
 }
 el('hint').textContent=
 stock&&selected?selected.id+(slot?'-'+slot+' · ช่องที่ '+slot[0]+' ระดับที่ '+slot[1]:' · เลือกช่องเพื่อดูรหัส'):
 stock&&state.roof?'ปิดหลังคาเพื่อดูชั้นวาง':
 stock&&failed?'เลือกห้องและชั้นวางจากเมนูด้านบน':
 key==='stores'?'แตะห้องเพื่อดูชั้นวาง · ซ้าย S1 ขวา S2':
 stock?views[index].name+' · แตะชั้นวางเพื่อดูรหัส':
 failed?'เปิด 3 มิติไม่สำเร็จ กำลังแสดงภาพนิ่ง':!ready?'กำลังเปิดโมเดล 3 มิติ'+progress() :
 spot?.startsWith('roll')?'แตะบานเพื่อเปิด · แตะแถบสีเขียวด้านบนเพื่อปิด':
 walking?'ลากภาพเพื่อหันมอง · ใช้แป้นกลมหรือ WASD เดิน · แตะประตูเพื่อเปิด':
 key==='lights'||key==='plaza'||key==='outlook'||inHall(key)?'เลือกกลางวันหรือกลางคืนเพื่อเทียบแสงจากมุมเดิม':
 ['fence-pair','fence-west','fence-centre','fence-phoenix','fence-dragon'].includes(key)?'ซูมดูลายรั้ว · ใช้สองนิ้วเลื่อนตามแนวรั้ว':
 key.startsWith('fence-inner-')||key==='fence-eaves'?'ใช้สองนิ้วเลื่อนและซูมดูลายใต้ชายคา':
 key==='fence-rear'?'แตะบานสีน้ำตาลเพื่อเลื่อนไปทางขวาหรือปิดกลับ':
 key.startsWith('fence-')?'แตะบานใหญ่หรือบานข้างเพื่อเปิดและปิด':
 rollerView[key]?'แตะบานเพื่อเปิด · แตะแถบสีเขียวด้านบนเพื่อปิด':
 key==='door-utility'?'ห้องแม่บ้าน · ชั้นเหล็ก 4 ชั้นชิดผนังซ้าย':
 key.startsWith('door-')?views[index].name+' · แตะบานประตูเพื่อเปิดหรือปิด':
 key==='restrooms'&&!state.roof?'แตะห้องน้ำในผังเพื่อดูภายใน':
 wash.active(key)?views[index].name+' · เลือกห้องได้ในรายละเอียด':
 key==='khru-yen'?'ศาลเจ้าปู่ครูเย็น · ลากเพื่อชมภายนอกทั้งสี่ด้าน':
 key==='east-store'?views[index].name+' · รูปทรงเบื้องต้นตามผัง A-05':
 index===tijuIndex?'ศาลาตี่จู้เอี๊ยะ · เลือกมุมชมเพิ่มเติมในรายละเอียด':
 index===ceremonyIndex?'อาคารอเนกประสงค์ · เลือกมุมชมเพิ่มเติมในรายละเอียด':
 index===first?'ศาลาฟ้าดิน · เลือกมุมชมเพิ่มเติมในรายละเอียด':index>1?views[index].name:state.roof&&(!state.ceiling||!state.beams)?'ซ่อนหลังคาเพื่อดูโครงสร้างด้านใน':
 !state.roof&&state.ceiling&&!state.beams?'ซ่อนเพดานเพื่อมองเข้าไปในโถง':'ลากเพื่อหมุน · ใช้สองนิ้วเลื่อนและซูม'
}
function toggle(layer:Layer){
 if(layer==='roof'&&storage.active(views[useView.getState().index].key))stockReset()
 useView.setState(s=>({[layer]:!s[layer]}))
}
function choose(index:number,spot='',restore=false){
 if(index<0)return
 if(storage.active(views[useView.getState().index].key))stockReset()
 if(!failed&&ready){
  const {hall,courtyard,ceremony,earth}=buildings(index)
  if((entrance.parts(views[index].key).length&&!entranceMeshes.size)||(hall&&!storage.room(views[index].key)&&!wash.focus(views[index].key)&&!hallLoaded)||(courtyard&&!courtLoaded)||(ceremony&&!ceremonyLoaded)||(earth&&!earthLoaded)){ready=false;still.hidden=false}
 }
 const url=location.pathname+location.search+(spot?(spot==='entry'?'#walk':'#walk-'+spot):index?'#'+views[index].key:'')
 history.replaceState(null,'',url)
 useView.setState(s=>({...(restore?previous:preset(index)),spot,revision:s.revision+1}))
 if(!panel.hidden)showPanel(false)
}
const placesMenu=el('places') as HTMLSelectElement
for(const name of Object.keys(places))placesMenu.add(new Option(places[name][0],name))
function enterWalk(name:string){
 const {spot,index,roof,ceiling,beams}=useView.getState()
 if(!spot)previous={index,roof,ceiling,beams}
 choose(0,name)
}
function leaveWalk(){
 choose(previous.index,'',true)
 el('walk').focus({preventScroll:true})
}
el('walk').onclick=()=>enterWalk(nearby(views[useView.getState().index].key))
el('leaveWalk').onclick=leaveWalk
el('restartWalk').onclick=()=>enterWalk(useView.getState().spot)
placesMenu.onchange=()=>{enterWalk(placesMenu.value);placesMenu.blur()}
function action(id:string){
 if(id==='reset'){useView.setState(s=>({revision:s.revision+1}));return}
 if(!control)return
 const animate=!window.matchMedia('(prefers-reduced-motion: reduce)').matches
 if(id==='plus'||id==='minus'){
  control.zoomTo(control.camera.zoom*(id==='plus'?1.3:1/1.3),animate)
 }else{
  control.rotate((id==='turnLeft'?-1:1)*Math.PI/8,0,animate)
 }
}
if(embedded)document.body.classList.add('utilities')
function utilityCommand(cmd:string,p?:{x:number,z:number,height:number,normal?:number[]}){
 if(cmd==='home'||cmd==='orbit'){
  const state=useView.getState()
  choose(cmd==='home'?siteIndex:0)
  useView.setState({roof:state.roof,ceiling:state.ceiling})
 }else if(cmd==='roof'){
  const show=!useView.getState().roof
  useView.setState({roof:show,ceiling:show})
 }else if(cmd==='front'&&control&&p){
  const size=el('world').getBoundingClientRect()
  const angle=p.normal&&Math.hypot(p.normal[0],p.normal[2])>.6?Math.atan2(p.normal[0],p.normal[2]):0
  control.stop()
  control.setLookAt(p.x+16*Math.sin(angle),p.height+.7,p.z+16*Math.cos(angle),p.x,p.height,p.z,false)
  control.zoomTo(Math.min(size.width/12,size.height/9),false)
  control.update(.016);control.camera.updateProjectionMatrix();control.camera.updateMatrixWorld()
 }else if(cmd==='focus'&&p&&control){
  const {x,z,height:h}=p
  const size=el('world').getBoundingClientRect()
  const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches
  control.setLookAt(x+6,h+11,z+12,x,h,z,animate)
  control.zoomTo(Math.min(size.width,size.height)/13,animate)
  control.update(.016);control.camera.updateProjectionMatrix();control.camera.updateMatrixWorld()
 }else if(cmd==='plus'||cmd==='minus'){action(cmd);control?.update(.016)}
}
for(const layer of layers)el(layer).onclick=()=>toggle(layer)
for(const id of ['plus','minus','turnLeft','turnRight','reset'])el(id).onclick=()=>action(id)
for(const id of ['sun','moon']){
 el(id).onclick=()=>{
  const night=id==='moon'
  if(night===useView.getState().night)return
  const url=new URL(location.href)
  if(night)url.searchParams.set('night','1')
  else url.searchParams.delete('night')
  history.replaceState(null,'',url.href)
  useView.setState({night})
 }
}
const lightViews=el('lightViews') as HTMLSelectElement
lightViews.onchange=()=>{goStore(lightViews.value);lightViews.blur()}
for(const id of ['timeOfDay','lampZoom']){
 el(id).onclick=()=>{
  const key=views[useView.getState().index].key
  const day=poleDay(key),night=day!==key
  const target=id==='timeOfDay'?day+(night?'':'-night'):(day==='pole-lamp'?'pole-top':'pole-lamp')+(night?'-night':'')
  const n=views.findIndex(v=>v.key===target)
  if(n<0)return
  if(id==='lampZoom')choose(n)
  else{
   history.replaceState(null,'','#'+target)
   useView.setState({index:n})
  }
 }
}
el('sitePlan').onclick=()=>choose(siteIndex)
el('exterior').onclick=()=>choose(0)
el('interior').onclick=()=>useView.getState().night?goStore('sanctuary'):choose(1)
el('tiju').onclick=()=>choose(tijuIndex)
el('ceremony').onclick=()=>choose(ceremonyIndex)
el('pavilion').onclick=()=>choose(first)
details.onclick=()=>showPanel(panel.hidden)
el('dismiss').onclick=()=>showPanel(false)
window.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||document.querySelector('dialog[open]'))return
 if(!panel.hidden)showPanel(false)
 else if(useView.getState().spot&&e.target!==placesMenu)leaveWalk()
})
window.addEventListener('hashchange',()=>walkHash()?enterWalk(walkHash()):choose(anchor()))
el('world').addEventListener('pointerdown',()=>{if(!panel.hidden)showPanel(false)})
useView.subscribe(update)
useStock.subscribe(update)
update()
function fail(){
 still.hidden=false
 failed=true;still.hidden=false
 for(const b of document.querySelectorAll<HTMLButtonElement>('#tools button'))b.disabled=true
 update()
}
function Menu(){
 const {index}=useView()
 const [query,setQuery]=useState('')
 const term=query.trim().toLocaleLowerCase('th')
 const matches=Object.entries(groups).map(([name,ids])=>({
  name,ids:ids.filter(i=>(name+' '+views[i].name).toLocaleLowerCase('th').includes(term))
 })).filter(row=>row.ids.length)
 return <>
  <input type="search" aria-label="ค้นหามุมมอง" placeholder="ค้นหามุมมอง" value={query} onChange={e=>setQuery(e.target.value)}/>
  <div className="scroll" key={term}>
   {!term&&<button className="quality" onClick={changeQuality}>{hd?'กลับไปใช้ความคมชัดอัตโนมัติ':'เปิดความละเอียดสูงทั้งโมเดล (ใช้ข้อมูลมาก)'}</button>}
   {(!term||'เปิดและปิดประตู'.includes(term))&&<details><summary>เปิดและปิดประตู</summary>
    {failed?<p>การเปิดปิดประตูต้องใช้มุมมอง 3 มิติ</p>:<GateBar/>}
   </details>}
   {!matches.length&&!'เปิดและปิดประตู'.includes(term)&&<p>ไม่พบมุมมอง ลองใช้คำอื่น</p>}
   {matches.map(({name,ids})=><details key={name} open={!!term||ids.includes(index)}>
    <summary>{name}<span>{ids.length}</span></summary>
    <div className="items">{ids.map(i=><button type="button" key={i} aria-pressed={index===i} onClick={()=>{setQuery('');choose(i)}}>{views[i].name}</button>)}</div>
   </details>)}
   {!term&&<>
   <details><summary>ภาพอ้างอิงองค์เทพ</summary><Photos visible={true}/><a href="backs-416.webp" target="_blank" rel="noopener">ดูแบบจำลองด้านหลังทั้งห้าองค์ ↗</a></details></>}
  </div>
 </>
}
createRoot(el('menu')).render(<Menu/>)

function CourtSurface({stairs}:{stairs:boolean}){
 const detailed=useView(s=>court.overview(views[s.index].key))
 const texture=useLoader(T.TextureLoader,hd||detailed?court.tex:'court-lite-592.webp')
 const geometry=useMemo(()=>court.build(stairs),[stairs])
 useLayoutEffect(()=>{
  if(!hd&&!detailed)tag(texture,maps.court[0])
  texture.flipY=false
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  texture.needsUpdate=true
 },[texture,detailed])
 return <mesh geometry={geometry} receiveShadow>
  <meshStandardMaterial map={texture} roughness={.88}/>
 </mesh>
}
function Courtyard(){
 const dark=useView(exteriorNight)
 const {scene}=useBuilding('pavilion')
 const {index,roof,ceiling,beams}=useView()
 const invalidate=useThree(s=>s.invalidate)
 useLayoutEffect(()=>{
  courtLoaded=true
  const view=views[index].key
  scene.traverse((o:any)=>{
   if(!o.isMesh)return
   const part=o.userData.part
   if(part==='court'){o.visible=false;return}
   if(o.userData.lamp==='lampBulb'){
    o.material.emissive.set(dark||view.endsWith('-night')?'#ffda86':'#000000')
    o.material.emissiveIntensity=1.8
   }
   if(o.userData.lamp==='lampGlass')o.material.depthWrite=false
   o.receiveShadow=true
   o.castShadow=o.userData.lamp!=='lampGlass'&&part!=='court'&&part!=='base'
   o.visible=part==='roof'?roof:part==='ceiling'?ceiling:part==='beams'?beams:true
   if(['gable','gable-left','gable-right','shrine-side','crest','paint','altar-table','incense-table'].includes(view)&&part==='mast')o.visible=false
   if(view.startsWith('corner-')&&part==='mast')o.visible=false
   if(view==='paint'&&['mast','columns','offerings','base','court'].includes(part))o.visible=false
   if(view.startsWith('pole-')&&part!=='mast'&&part!=='court')o.visible=false
   if(poleDay(view)==='heaven-pole'&&part!=='mast'&&part!=='court')o.visible=false
  })
  invalidate()
 },[scene,index,roof,ceiling,beams,invalidate,dark])
 return <primitive object={scene} position={[14.5,0,46.096]}/>
}
function PassageDoors(){
 const {scene}=useBuilding('passage')
 // The small eaves belong to the wall openings, even in the roofless hall.
 const invalidate=useThree(s=>s.invalidate)
 useLayoutEffect(()=>{
  scene.traverse((m:any)=>{
   if(!m.isMesh)return
   const part=m.userData.part
   const side=part[0]==='L'?-1:1
   m.position.set(...passage.placement(side))
   m.rotation.y=passage.turn(side)
   m.castShadow=m.receiveShadow=true
  })
  invalidate()
 },[scene,invalidate])
 return <primitive object={scene}/>
}
function GoldGate(){
 const {scene:raw}=useBuilding('gate09')
 const scene=useMemo(()=>goldMotion(raw.clone(true)),[raw])
 useGateMotion(scene)
 const key=useView(s=>views[s.index].key)
 const invalidate=useThree(s=>s.invalidate)
 useLayoutEffect(()=>{
  scene.traverse((m:any)=>{
   if(!m.isMesh)return
   m.castShadow=m.receiveShadow=true
   m.visible=gate09.visible(key,m.userData.part)
  })
  invalidate()
 },[scene,key,invalidate])
 return <primitive object={scene} onClick={hitDoor}/>
}
function Grounds({courtyard}:{courtyard:boolean}){
 const {scene}=useBuilding('grounds')
 useLayoutEffect(()=>{
  scene.traverse((m:any)=>{
   if(!m.isMesh)return
   m.receiveShadow=true
   m.visible=courtyard||m.userData.part!=='court-extension'
  })
 },[scene,courtyard])
 return <primitive object={scene}/>
}
function WestCover(){
 const {scene}=useBuilding('west')
 const roof=useView(s=>s.roof)
 useLayoutEffect(()=>{
  scene.traverse((m:any)=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
 },[scene])
 return <primitive object={scene} visible={roof}/>
}
// Limit the extra reflection pass to the close-up views.
function WashroomLight({view}:{view:string}){
 const women=view==='wc-women-aisle',men=view==='wc-men-aisle'
 const mirror=useMemo(()=>{
  const plane=new T.PlaneGeometry(women?4.008:men?3.006:.748,(women||men) ? .95 : .9)
  const pane=new Reflector(plane,{textureWidth:640,textureHeight:480,multisample:0,color:0xbebfbf,clipBias:0})
  if(women)pane.position.set(28.838,2.105,2.158)
  else if(men)pane.position.set(21.397,2.105,2.992)
  else pane.position.set(22.51,2.036,5.224)
  pane.rotation.y=women?-Math.PI/2:men?Math.PI:0
  return pane
 },[women,men])
 useLayoutEffect(()=>()=>{mirror.geometry.dispose();mirror.dispose()},[mirror])
 return <>
  <primitive object={mirror}/>
  <ambientLight intensity={.64} color="#ffefdc"/>
  {(women||men?[.79,3.93,7.06]:[1.4]).map(t=><pointLight key={t} position={women?[27.73,2.58,t]:men?[16.8+t,2.58,2.235]:[21.45,2.63,5.12+t]} color="#fff2dc" intensity={.93} distance={3.4}/>)}
 </>
}
function Washrooms({view}:{view:string}){
 const {scene:raw}=useBuilding('washrooms')
 const scene=useMemo(()=>washMotion(raw.clone(true)),[raw])
 useGateMotion(scene)
 const invalidate=useThree(s=>s.invalidate)
 useLayoutEffect(()=>{
  scene.traverse((m:any)=>{
   if(!m.isMesh)return
   if(m.userData.detail?.endsWith('-ceiling')){
    m.castShadow=false
    m.receiveShadow=false
    m.visible=wash.visible(view,m.userData)
    return
   }
   m.visible=wash.visible(view,m.userData)
   if(view.endsWith('-aisle')&&m.userData.detail?.endsWith('-mirror-upper'))m.visible=false
   m.castShadow=m.receiveShadow=true
  })
  invalidate()
 },[scene,view,invalidate])
 return <>{view.endsWith('-aisle')&&<WashroomLight view={view}/>}
 <primitive object={scene} onClick={e=>{
  if(hitDoor(e)||view!=='restrooms')return
  if(e.delta>=6||!e.object.visible)return
  const room=e.object.userData.part
  if(!wash.focus(room))return
  e.stopPropagation()
  choose(views.findIndex(v=>v.key===room))
 }}/></>
}
function Hall(){
 const {scene,parser}=useBuilding('shrine')
 const {roof,ceiling,beams,index}=useView()
 const invalidate=useThree(s=>s.invalidate)
 const model=useMemo(()=>{
  const copy=scene.clone(true)
  // Find the original passage walls before adding outline children.
  scene.children.forEach((child,i)=>{
   const n=parser.associations.get(child)?.nodes
   if(wash.replaced(n))copy.children[i].userData.oldPassage=true
   fitAnnex(copy.children[i],n)
   const replacement=meeting.wall(n)
   if(replacement){
    const bay=copy.children[i] as T.Mesh
    bay.geometry=replacement
    bay.material=new T.MeshStandardMaterial({color:0xf2e4d2,roughness:.86})
   }
   if(n===354)trimEast(copy.children[i])
  })
  const edges=new T.LineBasicMaterial({color:0x385350,opacity:.26,transparent:true})
  const roofEdges=new T.LineBasicMaterial({color:0x405054,opacity:.15,transparent:true})
  copy.traverse((m:any)=>{
   if(!m.isMesh)return
   m.castShadow=m.receiveShadow=true
   const d=m.userData
   if(d.zone==='roof'){
    const p=m.geometry.attributes.position.array.slice()
    if(gate09.fitReturn(p)){
     m.geometry=m.geometry.clone()
     m.geometry.setAttribute('position',new T.BufferAttribute(p,3))
     m.geometry.computeVertexNormals()
     m.geometry.computeBoundingBox()
     m.geometry.computeBoundingSphere()
    }
   }
   if(d.gate){
    const [x,z]=d.pivot
    m.geometry=m.geometry.clone().translate(-x,0,-z)
    swing(m,'g'+d.gate+'.'+(d.swing===1?0:1),x,z,0,d.swing*Math.PI/2)
   }
   if(!hd||d.ritual||d.relief||d.finish||d.tileRuns||d.ornament)return
   const isRoof=d.zone==='roof'
   m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry,isRoof?52:36),isRoof?roofEdges:edges))
  })
  return copy
 },[scene,parser])
 useGateMotion(model)
 useLayoutEffect(()=>{
  hallLoaded=true
  const flags={roof,ceiling,beams}
  model.traverse(item=>{
   const data=item.userData
   if(data.oldPassage||data.closeOffset){item.visible=false;return}
   const layer=layerOf(data)
   if(layer)item.visible=flags[layer]
   else if((item as T.Mesh).isMesh)item.visible=true
   if(index===4&&(data.ritual||data.relief||data.finish||data.lintel||data.trim)&&!layer)item.visible=false
   if(index===18&&(data.lintel||data.trim))item.visible=false
   if(index>=37&&index<=39&&data.foreTable)item.visible=false
   if((index===35||index===36)&&!layer&&(item as T.Mesh).isMesh)item.visible=data.paintedPost===index+5

  })
  invalidate()
 },[model,roof,ceiling,beams,index,invalidate])
 return <primitive object={model} onClick={e=>{
  hitDoor(e)
 }}/>
}
function Annex({local,earth=false}:{local:boolean,earth?:boolean}){
 const {scene:source}=useBuilding(earth?'tiju':'ceremony')
 const scene=useMemo(()=>earth?source:ceremonyDoors(source),[source,earth])
 useGateMotion(scene)
 const {index,roof,ceiling,beams}=useView()
 const invalidate=useThree(s=>s.invalidate)
 useLayoutEffect(()=>{
  if(earth)earthLoaded=true
  else ceremonyLoaded=true
  const flags:Record<string,boolean>={roof,ceiling,beams}
  scene.traverse((item:any)=>{
   if(!item.isMesh)return
   const part=item.userData.part
   const layer=earth?tiju.layerFor(part):ceremonyLayer(part)
   item.visible=(flags[layer]??true)&&(earth?tiju.visible:visible)(views[index].key,part)
   item.receiveShadow=true
   item.castShadow=part!=='base'
  })
  invalidate()
 },[scene,index,roof,ceiling,beams,invalidate,earth,local])
 return <group position={local?[0,0,0]:earth?tiju.placement:placement} rotation={[0,local||earth?0:Math.PI/2,0]}>
  <primitive object={scene} onClick={earth?undefined:hitDoor}/>
 </group>
}
// Keep identical castings shared across camera changes, including on slow devices.
const castings=new Map<string,T.Group>()
function IncenseModels({view}:{view:string}){
 return <>{['lions','gold'].map(kind=>{
  if(!censers.show(view,kind))return null
  const fine=hd||censers.isGold(view)||censers.isStone(view)||view==='street'
  const id=kind+String(fine)
  if(!castings.has(id))castings.set(id,censers.build(kind,fine))
  return <primitive key={id} object={castings.get(id)!} dispose={null}/>
 })}</>
}
const entranceMeshes=new Map<string,T.Group>()
function Entrance({view}:{view:string}){
 const {roof,ceiling,beams}=useView()
 const texture=useLoader(T.TextureLoader,entrance.texture)
 const invalidate=useThree(s=>s.invalidate)
 const fine=hd||(entrance.focus(view)&&view!=='entrance')
 const models:T.Group[]=useMemo(()=>entrance.parts(view).map((id:string)=>{
  const key=id+fine
  if(!entranceMeshes.has(key))entranceMeshes.set(key,entrance.build(id,fine))
  return entranceMeshes.get(key)!
 }),[view,fine])
 useLayoutEffect(()=>{
  texture.flipY=false
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  texture.needsUpdate=true
 },[texture])
 useLayoutEffect(()=>{
  for(const group of models)for(const node of group.children){
   const mesh=node as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
   if(mesh.material.map!==texture){
    mesh.material.map=texture
    mesh.material.needsUpdate=true
   }
   const part=mesh.userData.part
   mesh.visible=entrance.visible(view,part,{roof,beams,ceiling})
  }
  invalidate()
 },[models,view,texture,roof,beams,ceiling,invalidate])
 return <>{models.map(o=><primitive key={o.name+String(fine)} object={o} dispose={null}/>)}</>
}
const diningCache=new Map<string,T.Group>()
function DiningRoom({view}:{view:string}){
 const key=dining.focus(view)?view:'room'
 if(!diningCache.has(key))diningCache.set(key,dining.build(key==='dining-sink'?'sink':key==='dining'))
 return <primitive object={diningCache.get(key)!} dispose={null}/>
}
function Cabinets({section}:{section:boolean}){
 const group=useMemo(()=>cabinets.build(section),[section])
 return <primitive object={group}/>
}
function EastYard(){
 const sign=useLoader(T.TextureLoader,east.sign)
 const model=useMemo(()=>east.build(),[])
 const plaque=useMemo(()=>east.plaque(),[])
 sign.colorSpace=T.SRGBColorSpace
 const {roof,beams}=useView()
 const invalidate=useThree(s=>s.invalidate)
 useLayoutEffect(()=>{
  model.children.forEach((m:T.Mesh)=>{
   m.visible=m.userData.part==='roof'?roof:m.userData.part==='beams'?beams:true
  })
  invalidate()
 },[model,roof,beams,invalidate])
 return <>
  <primitive object={model}/>
  <mesh geometry={plaque}><meshBasicMaterial map={sign}/></mesh>
 </>
}
function Perimeter(){
 const [map,murals,paint,khru]=useLoader(T.TextureLoader,[perimeter.art,perimeter.muralArt,perimeter.gateDetail,perimeter.khruArt])
 const model=useMemo(()=>{
  for(const texture of [map,murals,paint,khru]){
   texture.colorSpace=T.SRGBColorSpace
   texture.flipY=false;texture.anisotropy=8;texture.needsUpdate=true
  }
  const m=perimeter.build()
  m.traverse((o:any)=>{
   if(o.name==='masonry')o.material.map=map
   if(o.name==='gate-detail')o.material.map=paint
   if(o.name==='khru-detail')o.material.map=khru
   if(o.name==='street-paintings')o.material.map=murals
  })
  return m
 },[map,murals,paint,khru])
 useGateMotion(model)
 return <primitive object={model} onClick={hitDoor}/>
}
function Model(){
 const index=useView(s=>s.index)
 const {hall,courtyard,ceremony,earth,local}=buildings(index)
 const roof=useView(s=>s.roof)
 const view=globalView(views[index].key)?'exterior':views[index].key
 const selected=useStock(s=>s.selected)
 const storeSection=!!storage.room(view)&&(!roof||!!selected)
 const utility=view==='door-utility'&&!roof
 const section=wash.focus(view)&&!roof||storeSection||utility
 useLayoutEffect(()=>{
  const frame=requestAnimationFrame(()=>{if(!failed){ready=true;still.hidden=true;update()}})
  return ()=>cancelAnimationFrame(frame)
 },[courtyard,hall,ceremony,earth,section,index])
 return <>{courtyard&&<Courtyard/>}
  {perimeter.active(view)&&<Perimeter/>}
  {east.active(view)&&<EastYard/>}
  {court.drawn(view)&&(courtyard||court.overview(view)||censers.detail(view)||censers.show(view,'lions'))&&<CourtSurface stairs={hall}/>}
  <IncenseModels view={view}/>
  {(view==='small-store'||hall&&!section)&&<Cabinets section={view==='small-store'}/>}
  {(dining.focus(view)||hall&&!section)&&<DiningRoom view={view}/>}
  {!!entrance.parts(view).length&&<Entrance view={view}/>}
   {hall&&(!section||storeSection)&&<Fittings view={roof&&!selected?'building':view} go={goStore}/>}
  {utility&&<RoomDoors only="service"/>}
  {hall&&(!section||storeSection&&!selected)&&<RoomDoors only={storeSection?storage.room(view).toLowerCase():''}/>}
  {hall&&!storeSection&&!utility&&<Washrooms view={roof?'building':view}/>}
  {!section&&(hall||shared(view))&&<Grounds courtyard={courtyard}/>}
  {!section&&hall&&<><Hall/><PassageDoors/><GoldGate/><WestCover/></>}
  {ceremony&&<Annex local={local}/>}{earth&&<Annex local={local} earth/>}</>
}
function AdaptiveDetail(){
 const view=useView(s=>s.spot?'walk':views[s.index].key)
 return <Detail view={view}/>
}
function CameraMode(){
 const {spot,revision,index}=useView()
 if(spot)return <Walk spot={spot} revision={revision}/>
 const view=views[index]
 return ['fence-main','fence-inside','fence-inner-left','fence-inner-right','fence-eaves','fence-khru','lights','sanctuary','altar','outlook','wc-men-aisle','wc-women-aisle','wc-accessible-aisle'].includes(view.key)?<StreetRig revision={revision} cam={view.cam}/>:<Rig/>
}
// The eye-level gate view needs perspective so the paving stays below
// the threshold and the courtyard recedes through the open doors.
function StreetRig({revision,cam}:{revision:number,cam:number[]}){
 const {size,get,set,invalidate}=useThree()
 const camera=useMemo(()=>new T.PerspectiveCamera(50,1,.06,240),[])
 const ref=useRef<any>(null)
 useLayoutEffect(()=>{
  const old=get().camera
  set({camera})
  return ()=>{set({camera:old})}
 },[get,set,camera])
 useLayoutEffect(()=>{
  control=ref.current
  if(!control)return
  const [i,j,k,,,w,d]=cam
  const radius=Math.hypot(i,j,k)
  camera.aspect=size.width/size.height
  camera.fov=360/Math.PI*Math.atan(Math.max(w/camera.aspect,d)/(2*radius))
  camera.updateProjectionMatrix()
  control.stop()
  control.maxDistance=radius
  control.mouseButtons.wheel=CameraControlsImpl.ACTION.ZOOM
  control.touches.two=CameraControlsImpl.ACTION.TOUCH_ZOOM_TRUCK
  placeOrbit(control,cam,false)
  control.zoomTo(1,false)
  control.update(.01)
  invalidate()
 },[revision,cam,camera,size.width,size.height,invalidate])
 return <CameraControls makeDefault camera={camera} ref={ref} minPolarAngle={.00001} minZoom={.5} maxZoom={40} smoothTime={.13}/>
}
function Rig(){
 const {index,revision}=useView()
 const stock=useStock()
 const rigView=poleDay(views[index].key)
 const {size,camera,invalidate}=useThree()
 const ref=useRef<any>(null)
 useLayoutEffect(()=>{
  control=ref.current
  if(!control)return
  const cam=stockCamera(views[index],stock)
  const [,,,,,w,d]=cam
  const zoom=Math.max(1.5,Math.min((size.width-12)/w,(size.height-12)/d))
  control.stop()
  placeOrbit(control,cam,index>=first&&!isSide(rigView))
  control.zoomTo(zoom,false)
  control.update(.01)
  camera.updateProjectionMatrix()
  invalidate()
 },[rigView,revision,camera,size.width,size.height,invalidate,stock.mode,stock.selected])
 return <CameraControls makeDefault ref={ref} maxPolarAngle={Math.PI/2} minPolarAngle={.00001} minZoom={1.5} maxZoom={rigView==="pole-lamp"?9000:2600} dollyToCursor smoothTime={.13}/>
}
// Bind after the model commits, so newly loaded and reused materials share
// one site light field. Restore the original materials on leaving the exterior.
function ExteriorLighting(){
 const {scene,invalidate}=useThree()
 const key=useView(s=>exteriorNight(s)?views[s.index].key:'')
 const roof=useView(s=>s.roof)
 useLayoutEffect(()=>{
  if(!key)return
  const restore=bindNight(scene,key)
  invalidate()
  return ()=>{restore();invalidate()}
 },[key,roof,scene,invalidate])
 return null
}
function Lighting(){
 const dark=useView(exteriorNight)
 const night=useView(s=>views[s.index].key.endsWith('-night'))
 const glow=useMemo(()=>{
  const c=document.createElement('canvas')
  c.width=c.height=128
  const ctx=c.getContext('2d')!
  const fill=ctx.createRadialGradient(64,64,0,64,64,64)
  fill.addColorStop(0,'rgba(255,234,151,.98)')
  fill.addColorStop(.16,'rgba(255,185,60,.46)')
  fill.addColorStop(.44,'rgba(255,157,39,.15)')
  fill.addColorStop(1,'rgba(255,129,24,0)')
  ctx.fillStyle=fill
  ctx.fillRect(0,0,128,128)
  return new T.CanvasTexture(c)
 },[])
 React.useEffect(()=>()=>glow.dispose(),[glow])
 if(dark)return <>
  <hemisphereLight intensity={.148} color="#a9c8ff" groundColor="#6b6a87"/>
  <directionalLight position={[-26,42,18]} color="#afcaff" intensity={.18}/>
  <directionalLight position={[14,12,-19]} color="#bfceff" intensity={.09}/>
 </>
 if(night)return <>
  <hemisphereLight intensity={.46} color="#bfd4ff" groundColor="#91809c"/>
  <directionalLight position={[15,20,10]} color="#adcaff" intensity={.69}/>
  <pointLight position={lampPosition} color="#ffc064" intensity={.048} distance={1.26} decay={2}/>
  <sprite position={lampPosition} scale={[.39,.39,.39]} renderOrder={3}>
   <spriteMaterial map={glow} depthWrite={false} blending={T.AdditiveBlending} transparent/>
  </sprite>
 </>
 return <>
 <hemisphereLight intensity={1.58} color="#f5faff" groundColor="#b7c2bd"/>
 <directionalLight position={[-20,57,59]} castShadow intensity={2.14} color="#fff7ea" shadow-mapSize={hd?[1536,1536]:[1024,1024]} shadow-bias={-.00018} shadow-normalBias={.018} shadow-camera-left={-45} shadow-camera-right={59} shadow-camera-top={55} shadow-camera-bottom={-55} shadow-camera-far={135}/>
 <directionalLight position={[22,10,-14]} intensity={.48}/>

 </>
}
class Catch extends React.Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){fail()}
 render(){return this.state.failed?null:this.props.children}
}
function warmup(){
 const {index,roof}=useView.getState(),view=globalView(views[index].key)?'exterior':views[index].key
 const {hall,courtyard,ceremony,earth}=buildings(index)
 const store=!roof&&storage.room(view)
 const utility=view==='door-utility'&&!roof
 const section=!roof&&wash.focus(view)||store||utility
 const names=[]
 if(hall&&!section)names.push('shrine','passage','gate09','west')
 if(hall&&!store&&!utility)names.push('washrooms')
 if(hall&&(!section||store))names.push('storage')
 if(!section&&(hall||shared(view)))names.push('grounds')
 if(courtyard)names.push('pavilion')
 if(ceremony)names.push('ceremony')
 if(earth)names.push('tiju')
 preload(names)
}
if(!document.createElement('canvas').getContext('webgl2'))fail()
else {
 warmup()
 useView.subscribe((s,prev)=>{if(s.index!==prev.index||s.roof!==prev.roof)warmup()})
 createRoot(el('world')).render(<Catch><Canvas orthographic shadows={{type:T.PCFShadowMap}} flat frameloop="demand" dpr={[1,density(innerWidth,innerHeight,hd)]} camera={{position:[35,50,60],near:.1,far:240,zoom:12}} gl={{antialias:true,alpha:true}} onCreated={({gl})=>gl.domElement.addEventListener('webglcontextlost',fail)}>
 <Lighting/>
 <Suspense fallback={null}><Model/>{embedded&&<Utilities command={utilityCommand}/>}<ExteriorLighting/><CameraMode/>{!hd&&<AdaptiveDetail/>}</Suspense>
 <mesh rotation={[-Math.PI/2,0,0]} receiveShadow position={[15,-.02,13]}><planeGeometry args={[360,360]}/><shadowMaterial opacity={.18} transparent/></mesh>
</Canvas></Catch>)
}
let waitingSince=performance.now()
useView.subscribe(()=>{waitingSince=performance.now()})
setInterval(()=>{
 if(ready||failed)return
 const seconds=(performance.now()-waitingSince)/1000
 if(seconds>10)retry.hidden=false
 if(!storage.active(views[useView.getState().index].key))
  el('hint').textContent='กำลังเปิดโมเดล 3 มิติ'+progress()
},750)
