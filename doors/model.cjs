// All dimensions in metres in the shrine coordinate frame. Local +Z faces the corridor.
const T=require('three')
const {mergeGeometries}=require('three/addons/utils/BufferGeometryUtils.js')
const meeting=require('./meeting.cjs')
const half=Math.PI/2
const {rollers,shutter,annex,finishes,lift,depth,setback,height}=require('./shutter.cjs')
const catalog=[
 ['ประตูรั้ว',[
  ['shrineGate','ศาลเจ้า · บานใหญ่',2,1],['shrineWicket','ศาลเจ้า · ช่องข้าง',2],
  ['khruGate','ปู่ครูเย็น · บานใหญ่',2,1],['khruWicket','ปู่ครูเย็น · ช่องข้าง',2],
  ['rearGate','หลังห้องเก็บของ · เลื่อนขวา',1]]],
 ['ประตูม้วนห้องเก็บของ',rollers],
 ['ห้องด้านหลัง',[
  ['s1','พัสดุ S1',1],['s2','พัสดุ S2',2],['meal','ห้องอาหาร',2],
  ['small','เก็บของเล็ก',1],['service','ห้องแม่บ้าน · เลื่อน',1]]],
 ['ห้องด้านข้าง', [['m14','ประชุม 14 · เลื่อนคู่',2],['m16','ประชุม 16 · เลื่อนคู่',2],['room17','ห้อง 17',1]]],
 ['หน้าศาลและประตูเหล็ก',[['g11','หน้าซ้าย',2],['g13','หน้ากลาง',2],['g12','หน้าขวา',2],['gold','เหล็กทอง 09',1,-1],['jade','เหล็กเขียว 10',1]]],
 ['ห้องน้ำ',[['access','ห้องน้ำพิเศษ · เลื่อน',1],
  ['M0','ชาย · อาบน้ำ',1,false],['W0','หญิง · อาบน้ำ',1,false]]]
]
const entries=catalog.flatMap(s=>s[1])
const keys=entry=>Array.from({length:entry[2]},(_,i)=>entry[0]+'.'+i)
const sliders=new Set(['rearGate','service','access','m14','m16',...rollers.map(([key])=>key)])
const isSlider=id=>sliders.has(id.split('.')[0])
const defaults=Object.fromEntries(entries.flatMap(e=>keys(e).map(k=>[k,Number(e[3]||0)])))
function swing(object,id,x,z,start,delta,dx=0,dz=0){
 object.userData.motion={id,x,z,start,delta,dx,dz}
 return object
}
function pose(object,t){
 const m=object.userData.motion
 if(m.roller)return lift(object,t)
 // Slide progress is unsigned. A hinge has two signed half-swings.
 if(!m.delta)t=Math.abs(t)
 object.rotation.y=m.start+t*m.delta
 object.position.x=m.x+m.dx*t
 object.position.z=m.z+m.dz*t
}
function materials(){
 const metal=(color,metalness=.24,roughness=.32)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const pane=(color,opacity)=>new T.MeshPhongMaterial({color,opacity,transparent:true,side:T.DoubleSide,depthWrite:false,specular:0xcfeeff,shininess:85})
 return {
  plaster:metal(0xefd6a2,0,.84),floor:metal(0xbca892,0,.78),
  white:metal(0xf5f7f4,.12),blue:metal(0x1453ab,.17),navy:metal(0x0a3472),
  bronze:metal(0x794128),lip:metal(0xaf7652),seal:metal(0x35271f,.12),
  grip:metal(0x83442a,.19),chrome:metal(0xe0e6ee,.32,.16),dark:metal(0x4b5153),
  glass:pane(0x89c2cf,.28),glint:pane(0xe6faff,.18),jade:metal(0x164c3e,.11)
 }
}
// Batch the profiles and hardware by material within each independently moving leaf.
function kit(palette){
 const parts={}
 const add=(type,geo,x,y,z,rz=0,rx=0)=>{
  if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i))
  geo.rotateX(rx).rotateZ(rz).translate(x,y,z)
  ;(parts[type]??=[]).push(geo)
 }
 const box=(type,x,y,z,w,h,d)=>add(type,new T.BoxGeometry(w,h,d),x,y,z)
 const rod=(type,x,y,z,r,h,rx=0)=>add(type,new T.CylinderGeometry(r,r,h,20),x,y,z,0,rx)
 function group(){
  const root=new T.Group()
  for(const [type,gs] of Object.entries(parts)){
   const mat=palette[type],m=new T.Mesh(mergeGeometries(gs),mat)
   m.name=type
   m.castShadow=m.receiveShadow=!mat.transparent
   if(mat.transparent)m.renderOrder=type==='glass'?1:2
   root.add(m)
  }
  return root
 }
 return {add,box,rod,group}
}
function leaf(palette,width,dir,track){
 const {box,rod,add,group}=kit(palette)
 const u=dir*width/2,h=2.055,w=width-.135
 for(const x of [dir*.032,dir*(width-.032)])box('bronze',x,h/2,0,.064,h,.043)
 for(const [y,th] of [[.061,.122],[h-.036,.072]])box('bronze',u,y,0,width-.128,th,.043)
 for(const s of [-1,1]){
  const x=u+s*w/2
  box('seal',x,1.052,0,.011,1.861,.016)
  box('lip',x+s*.01,1.052,0,.008,1.861,.046)
  for(const y of [.126,1.979])box('seal',u,y,0,w,.009,.015)
 }
 add('glass',new T.PlaneGeometry(w,1.854),u,1.052,0)
 // Soft diagonal highlights set into the glass, within the seal.
 for(const [f,k] of [[-.04,.115],[.067,.026]]){
  const plane=new T.PlaneGeometry(w*k,1.835),p=plane.attributes.position
  for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+p.getY(i)*w*.32)
  add('glint',plane,u+f*w,1.052,.001)
 }
 const free=dir*(width-.156),lock=dir*(width-.033)
 for(const s of [-1,1]){
  // The wall-facing pull on a sliding panel stays flush in its pocket.
  const reach=s*track<0 ? .026 : .087
  rod('grip',free,1.045,s*reach,.021,.41)
  for(const sign of [-1,1]){
   const y=1.045+sign*.234
   rod('chrome',free,y,s*reach,.022,.059)
   rod('chrome',free,y,s*reach/2,.015,reach,half)
   rod('chrome',free,y,s*.005,.026,.008,half)
  }
  rod('chrome',lock,.706,s*.023,.015,.006,half)
  box('dark',lock,.706,s*.027,.003,.012,.0015)
 }
 if(!track)for(const y of [.23,1.027,1.825])rod('chrome',0,y,0,.014,.107)
 return group()
}
// Utility room extends from z=3.234 to 4.96. Reserve an indoor return for the
// single sliding leaf opposite the rack, preserving both existing partitions.
const serviceCenter=4.516,serviceWidth=.82
function serviceEdge(z){
 if(Math.abs(z-3.66)<.0001)return serviceCenter-serviceWidth/2
 if(Math.abs(z-4.59)<.0001)return serviceCenter+serviceWidth/2
 return z
}
function serviceRack(palette){
 // On entry facing -X, the left wall is at +Z. Front of the rack faces -Z.
 const {box,rod,add,group}=kit(palette)
 for(const x of [-.925,.925]){
  for(const z of [-.259,.259]){
   box('white',x,.815,z,.048,1.63,.043)
   box('dark',x,.014,z,.067,.028,.063)
   for(let j=1;j<29;j++)box('dark',x,.055*j,z-.022,.009,.017,.002)
  }
  for(let n=0;n<4;n++){
   box('white',x,.22+.409*n,0,.033,.031,.512)
   if(n<3)add('white',new T.BoxGeometry(.023,.028,.636),x,.424+.409*n,0,0,n%2?.67:-.67)
  }
 }
 for(let n=0;n<4;n++){
  const y=.234+.409*n
  for(const sign of [-1,1]){
   box('blue',0,y,sign*.263,1.807,.073,.036)
   box('navy',0,y-.037,sign*.263,1.798,.009,.034)
   for(const x of [-.876,.876])rod('chrome',x,y,sign*.283,.008,.007,half)
  }
  for(let j=0;j<4;j++)box('blue',(j-1.5)*.45,y+.021,0,.447,.024,.484)
 }
 const rack=group()
 rack.name='utilityRack'
 rack.position.set(21.48,.561,4.626)
 return rack
}
function serviceShell(palette){
 // Cutaway only. The complete building uses the original walls and floor.
 const {box,group}=kit(palette)
 box('floor',21.552,.503,4.097,3.02,.116,1.88)
 box('plaster',21.552,1.736,5,3.02,2.35,.08)
 box('plaster',20.076,.904,4.097,.08,.686,1.726)
 box('plaster',21.552,.68,3.194,3.02,.238,.08)
 box('plaster',23.028,.796,3.67,.08,.47,.872)
 const shell=group()
 shell.name='utilityShell';shell.visible=false
 return shell
}
function roller(name,span){
 const palette=Object.fromEntries(Object.entries(finishes).map(([k,c])=>[k,new T.MeshStandardMaterial({color:'#'+c,metalness:k==='wall'?0:.24,roughness:.46})]))
 const frame=kit(palette),moving=kit(palette),control=kit(palette)
 shutter(span,frame.box,moving.box,control.box)
 if(name==='annex')frame.box('joint',0,2.05,-.105,span-2*setback,.1,.19)
 else for(const side of [-1,1]){
  frame.box('wall',side*(span-setback)/2,1,-.087,setback,2,.122)
 }
 const root=frame.group(),leaf=moving.group(),hood=control.group()
 root.name=name
 const id=name+'.0'
 hood.userData.control=id
 leaf.userData.motion={id,roller:true,delta:0}
 for(const mesh of leaf.children){
  const g=mesh.geometry,p=g.attributes.position
  mesh.userData.restY=Float32Array.from({length:p.count},(_,i)=>p.getY(i))
  p.setUsage(T.DynamicDrawUsage)
  g.computeBoundingBox()
  // A slat can end up at local y=0 when fully stowed.
  g.boundingBox.min.y=0
  g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 }
 root.add(leaf,hood)
 return root
}
// Raise the bottom of each side panel to form the lintel. The rear wall,
// its slope and the corrugated roof retain their original mesh and UVs.
function ceremonyDoors(source){
 const scene=source.clone(true),store=scene.getObjectByName('store')
 const g=store.geometry=store.geometry.clone(),p=g.attributes.position
 for(let i=0;i<g.index.count;i+=3){
  const tri=[0,1,2].map(j=>g.index.getX(i+j))
  const x=p.getX(tri[0])
  if(Math.abs(Math.abs(x)-7.48)>.001||!tri.every(j=>Math.abs(p.getX(j)-x)<.001))continue
  for(const j of tri)if(p.getY(j)<.001)p.setY(j,height)
 }
 const floor=new T.PlaneGeometry(14.96,1)
 const a=floor.attributes.position
 for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i),.003,-6.32-(.5+a.getY(i))*depth(a.getX(i)/14.96+.5))
 floor.computeVertexNormals()
 const slab=new T.Mesh(floor,new T.MeshStandardMaterial({color:0xb9a693,roughness:.86}))
 slab.userData.part='store'
 scene.add(slab)
 for(const side of [-1,1]){
  const name=side<0?'storeWide':'storeNarrow'
  scene.getObjectByName(name).removeFromParent()
  const span=depth((side+1)/2),door=roller(name,span)
  door.rotation.y=side*half
  door.position.set(side*7.506,0,-6.32-span/2)
  door.traverse(m=>{m.userData.part=name})
  scene.add(door)
 }
 return scene
}
// Replace the two wide returns left by the former glass doorway with
// 20 cm jambs. Only the edges at the opening move.
function fitAnnex(mesh,node){
 if(node<62||node>64||node==null)return
 const g=mesh.geometry=mesh.geometry.clone(),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const z=p.getZ(i)
  if(Math.abs(z+4.32)<.01)p.setZ(i,-annex.span+setback)
  if(Math.abs(z+.709)<.01)p.setZ(i,-setback)
 }
 g.computeBoundingBox();g.computeBoundingSphere()
}
function glazed(){
 const palette=materials(),root=new T.Group()
 // origin is centre of opening, hinge swings towards local -Z.
 function door(name,x,z,yaw,width,pair=false,slide=0){
  const track=slide ? -.149 : 0
  const conference=name==='m14'||name==='m16'
  const finish=conference?meeting.palette(palette):palette
  const frame=kit(finish)
  const group=new T.Group()
  group.name=name
  group.position.set(x,.567,z);group.rotation.y=yaw
  root.add(group)
  const jamb=slide ? .013 : .037,span=width-2*jamb
  for(const sign of [-1,1])frame.box('bronze',sign*(width/2-jamb/2),1.039,0,jamb,2.078,.082)
  frame.box('bronze',0,2.07,0,width,.028,.082)
  function rail(railWidth,railX,track){
   frame.box('seal',railX,2.064,track,railWidth,.028,.058)
   frame.box('bronze',railX,2.093,track,railWidth,.041,.074)
   for(const side of [-1,1])frame.box('chrome',railX+side*(railWidth/2-.009),2.08,track,.018,.067,.078)
  }
  if(name==='small'){
   // Close the returns of the old double opening with matching plaster.
   const fill=(2.109-width)/2
   for(const sign of [-1,1])frame.box('plaster',sign*(width+fill)/2,1.04,0,fill,2.10,.16)
  }
  if(slide&&!pair){
   rail(width+slide,slide/2,track)
   const panel=leaf(palette,width+.004,-1,track)
   swing(panel,name+'.0',width/2+.002,track,0,0,slide)
   pose(panel,0)
   group.add(frame.group(),panel)
   return
  }
  if(conference)meeting.facade(group,frame)
  if(slide)rail(width+2*slide,0,track)
  group.add(frame.group())
  const L=span/(pair?2:1)-.021
  for(let i=0;i<(pair?2:1);i++){
   const dir=pair?(i===0?1:-1):-1
   const part=leaf(finish,L,dir,track)
   const id=name+'.'+i
   swing(part,id,-dir*(span/2-.016),track,0,slide?0:dir*half,-dir*slide)
   pose(part,+defaults[id]);group.add(part)
  }
 }
 door('s1',3.9765,8,0,1.363)
 door('s2',9.403,8,0,2.11,true)
 door('meal',13.7315,8,0,2.109,true)
 door('small',18.3665,8,0,1.10)
 door('service',23.068,serviceCenter,half,serviceWidth,false,.84)
 root.add(serviceRack(palette),serviceShell(palette))
 const rear=roller('annex',annex.span)
 rear.name='annex';rear.rotation.y=half
 rear.position.set(annex.x+.024,annex.floor,-annex.span/2)
 root.add(rear)
 door('m14',5,20,half,2.5,true,1.245)
 door('m16',24,18,-half,2.5,true,1.245)
 door('room17',24,27.5,-half,1.188)
 // One continuous green grille, pivoting at the rear jamb.
 const bars=kit(palette)
 for(let k=0;k<=12;k++)bars.box('jade',0,1.6,.016+.1*k,.034,2.071,k===0||k===12?.03:.017)
 for(const y of [.58,1.5,2.613])bars.box('jade',0,y,.616,.044,.035,1.232)
 for(const side of [-1,1]){
  bars.rod('jade',side*.065,1.58,1.13,.012,.165)
  for(const y of [1.5,1.66])bars.box('jade',side*.04,y,1.13,.057,.019,.02)
 }
 const g=bars.group();g.name='jade'
 swing(g,'jade.0',28.026,8.633,0,-half)
 pose(g,0);root.add(g)
 return root
}
// Partition indexed triangles without disturbing UVs on the remaining art.
function separate(mesh,predicate){
 const g=mesh.geometry,p=g.attributes.position,ii=g.index.array,keep=[],take=[]
 for(let i=0;i<ii.length;i+=3){
  const a=ii[i],b=ii[i+1],c=ii[i+2]
  const mid=k=>(p[k](a)+p[k](b)+p[k](c))/3
  const target=predicate(mid('getX'),mid('getY'),mid('getZ'))?take:keep
  target.push(a,b,c)
 }
 if(!take.length)throw Error('Door geometry not found')
 mesh.geometry=g.clone().setIndex(keep)
 return g.clone().setIndex(take)
}
function trimEast(m){
 separate(m,(x,y,z)=>x>27.99&&x<28.052&&z>8.608&&z<9.906&&y<2.66)
}
function oldUtilityPanel(x,y,z){
 return x>23.025&&x<23.15&&y<2.1&&z>3.655&&z<4.595
}
function washMotion(scene){
 const count={},hinges={}
 for(const m of [...scene.children]){
  const {part,detail}=m.userData
  if(detail==='building'){
   separate(m,oldUtilityPanel)
  }
  if(detail==='building'||detail==='lintels'){
   if(detail==='lintels')m.geometry=m.geometry.clone()
   const p=m.geometry.attributes.position
   for(let i=0;i<p.count;i++)p.setZ(i,serviceEdge(p.getZ(i)))
   p.needsUpdate=true
   m.geometry.computeBoundingBox()
   m.geometry.computeBoundingSphere()
  }
  if(detail==='accessories'){
   const geom=separate(m,(x,y,z)=>x>22.865&&z>6.40&&y<2.085)
   const slider=new T.Mesh(geom,m.material)
   slider.userData={...m.userData};slider.position.copy(m.position)
   scene.add(swing(slider,'access.0',0,0,0,0,0,-1.243))
  }
  if(!detail?.startsWith('leaf'))continue
  const key=part+detail,i=count[key]||0
  count[key]=i+1
  if(i!==0)continue // WC leaves are built closed. Only showers still pivot.
  // Both laminate panels, fittings and the brass pictogram move as one.
  if(!hinges[part]){
   const men=part==='wc-men',group=new T.Group()
   group.userData={part,detail:'leaf'}
   const x=men?16.817+.5*1.02-.347:26.244
   const z=men?1.525:.116+.5*.91+.347
   hinges[part]=swing(group,(men?'M':'W')+'0.0',x,z,men?0:half,1.45)
   scene.add(group)
  }
  const hinge=hinges[part]
  hinge.add(m);m.position.set(.338,.557,0);m.rotation.set(0,0,0)
 }
 return scene
}
function goldMotion(scene){
 const first=scene.children.find(m=>m.userData.part==='goldLeaf')
 // The source depicts the open grille. Extend that one frame across the
 // opening and retain its decorated hinge side and its single free-edge pull.
 first.geometry=first.geometry.clone().translate(-.731,0,-8.654).scale(1.875,1,1)
 const hinge=new T.Group()
 hinge.userData={...first.userData}
 scene.add(swing(hinge,'gold.0',.731,8.654,half,half))
 hinge.add(first)
 return scene
}
module.exports={ceremonyDoors,fitAnnex,serviceEdge,isSlider,oldUtilityPanel,catalog,entries,keys,defaults,glazed,swing,pose,trimEast,washMotion,goldMotion}
