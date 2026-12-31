// All dimensions in metres in the shrine coordinate frame. Local +Z faces the corridor.
const T=require('three')
const {mergeGeometries}=require('three/addons/utils/BufferGeometryUtils.js')
const half=Math.PI/2
const catalog=[
 ['ห้องด้านหลัง',[
  ['s1','พัสดุ S1',1],['s2','พัสดุ S2',2],['meal','ห้องอาหาร',2],
  ['small','เก็บของเล็ก',2],['service','ห้องแม่บ้าน · เลื่อนซ้อน',1],['annex','เก็บของหลังสุด',2]]],
 ['ห้องด้านข้าง', [['m14','ประชุม 14 · เลื่อนคู่',2],['m16','ประชุม 16 · เลื่อนคู่',2],['room17','ห้อง 17',1]]],
 ['หน้าศาลและประตูเหล็ก',[['g11','หน้าซ้าย',2],['g13','หน้ากลาง',2],['g12','หน้าขวา',2],['gold','เหล็กทอง 09',2,-1],['jade','เหล็กเขียว 10',2]]],
 ['ห้องน้ำ',[['access','ห้องน้ำพิเศษ · เลื่อน',1,true],
  ...['M','W'].flatMap((key,i)=>Array.from({length:6+i},(_,j)=>[key+j,(i?'หญิง':'ชาย')+' · '+(j?'คูหา '+j:'อาบน้ำ'),1,true]))]]
]
const entries=catalog.flatMap(s=>s[1])
const keys=entry=>Array.from({length:entry[2]},(_,i)=>entry[0]+'.'+i)
const sliders=new Set(['service','access','m14','m16'])
const isSlider=id=>sliders.has(id.split('.')[0])
const defaults=Object.fromEntries(entries.flatMap(e=>keys(e).map(k=>[k,Number(e[3]||0)])))
function swing(object,id,x,z,start,delta,dx=0,dz=0){
 object.userData.motion={id,x,z,start,delta,dx,dz}
 return object
}
function pose(object,t){
 const m=object.userData.motion
 // Slide progress is unsigned. A hinge has two signed half-swings.
 if(!m.delta)t=Math.abs(t)
 object.rotation.y=m.start+t*m.delta
 if(m.pitch)for(let i=0;i<object.children.length;i++)object.children[i].position.x=-i*m.pitch*(1-t)
 object.position.x=m.x+m.dx*t
 object.position.z=m.z+m.dz*t
}
function materials(){
 const metal=(color,metalness=.24,roughness=.32)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const pane=(color,opacity)=>new T.MeshPhongMaterial({color,opacity,transparent:true,side:T.DoubleSide,depthWrite:false,specular:0xcfeeff,shininess:85})
 return {
  bronze:metal(0x794128),lip:metal(0xaf7652),seal:metal(0x35271f,.12),
  grip:metal(0x83442a,.19),chrome:metal(0xe0e6ee,.32,.16),dark:metal(0x4b5153),
  glass:pane(0x89c2cf,.28),glint:pane(0xe6faff,.18),jade:metal(0x164c3e,.11)
 }
}
// Batch the profiles and hardware by material within each independently moving leaf.
function kit(palette){
 const parts={}
 const add=(type,geo,x,y,z,rz=0,rx=0)=>{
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
function leaf(palette,width,dir,track,handle=true){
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
 if(!handle)return group()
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
function glazed(){
 const palette=materials(),root=new T.Group()
 // origin is centre of opening, hinge swings towards local -Z.
 function door(name,x,z,yaw,width,pair=false,slide=0){
  const track=slide ? -.149 : 0
  const frame=kit(palette)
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
  if(slide&&!pair){
   // The service room has only 370 mm of return before the bathroom wall.
   // Three nested panes share a single control. The leading pane carries both pulls.
   const nested=new T.Group(),spacing=.084,pitch=.298,glassWidth=.324
   const x=width/2-.005-glassWidth
   for(let i=0;i<3;i++){
    const offset=(2-i)*spacing
    rail(1.28,-.175,track-offset)
    const panel=leaf(palette,glassWidth,1,track-offset,i===0)
    panel.position.z=-offset
    nested.add(panel)
   }
   swing(nested,name+'.0',x,track,0,0,-slide)
   nested.userData.motion.pitch=pitch
   pose(nested,0)
   group.add(frame.group(),nested)
   return
  }
  if(slide)rail(width+2*slide,0,track)
  group.add(frame.group())
  const L=span/(pair?2:1)-.021
  for(let i=0;i<(pair?2:1);i++){
   const dir=pair?(i===0?1:-1):-1
   const part=leaf(palette,L,dir,track)
   const id=name+'.'+i
   swing(part,id,-dir*(span/2-.016),track,0,slide?0:dir*half,-dir*slide)
   pose(part,+defaults[id]);group.add(part)
  }
 }
 door('s1',3.9765,8,0,1.363)
 door('s2',9.403,8,0,2.11,true)
 door('meal',13.7315,8,0,2.109,true)
 door('small',18.3665,8,0,2.109,true)
 door('service',23.068,4.125,half,.93,false,.94)
 door('annex',29,-2.5145,half,3.611,true)
 door('m14',5,20,half,2.5,true,1.245)
 door('m16',24,18,-half,2.5,true,1.245)
 door('room17',24,27.5,-half,1.188)
 // Two leaves replace only the fixed rails in the east mural mesh.
 for(let i=0;i<2;i++){
  const kit10=kit(palette),s=i?-1:1
  for(let k=0;k<=6;k++)kit10.box('jade',0,1.6,s*(.016+.097*k),.034,2.071,k===0||k===6?.03:.017)
  for(const y of [.58,1.5,2.613])kit10.box('jade',0,y,s*.306,.044,.035,.611)
  const g=kit10.group();g.name='jade'
  swing(g,'jade.'+(1-i),28.026,i?9.882:8.633,0,-s*half)
  pose(g,0);root.add(g)
 }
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
 const count={}
 for(const m of [...scene.children]){
  const {part,detail}=m.userData
  if(detail==='building'){
   separate(m,oldUtilityPanel)
  }
  if(detail==='accessories'){
   const geom=separate(m,(x,y,z)=>x>22.865&&z>5.19&&y<2.085)
   const slider=new T.Mesh(geom,m.material)
   slider.userData={...m.userData};slider.position.copy(m.position)
   scene.add(swing(slider,'access.0',0,1.243,0,0,0,-1.243))
  }
  if(detail!=='leaf'&&detail!=='leaf-upper')continue
  const key=part+detail,i=count[key]||0
  count[key]=i+1
  const men=part==='wc-men',hinge=new T.Group()
  hinge.userData={...m.userData}
  const x=men?16.817+(i+.5)*1.02-.347:26.244
  const z=men?1.525:.116+(i+.5)*.91+.347
  scene.add(swing(hinge,(men?'M':'W')+i+'.0',x,z,men?0:half,1.45))
  hinge.add(m);m.position.set(.338,.557,0);m.rotation.set(0,0,0)
 }
 return scene
}
function goldMotion(scene){
 const first=scene.children.find(m=>m.userData.part==='goldLeaf')
 const second=first.clone()
 scene.add(second)
 for(const [i,m] of [first,second].entries()){
  m.geometry=m.geometry.clone().translate(-.731,0,-8.654).scale(.928,1,1)
  const g=new T.Group()
  g.userData={...m.userData}
  scene.add(swing(g,'gold.'+i,.731,i?9.862:8.654,i?-half:half,i?-half:half))
  g.add(m)
 }
 return scene
}
module.exports={isSlider,oldUtilityPanel,catalog,entries,keys,defaults,glazed,swing,pose,trimEast,washMotion,goldMotion}
