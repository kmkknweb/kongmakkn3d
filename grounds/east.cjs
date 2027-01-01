// A-05, 1:500. Register to the 29 m hall, X right and +Z toward the street.
// Footprints are traced from the plan. Warehouse elevations remain provisional.
const T=require('three')
const {mergeGeometries}=require('three/addons/utils/BufferGeometryUtils.js')
const title='ศาลเจ้าปู่ครูเย็น'
const centre=[44.25,23.8],warehouse=[55.15,3.05]
const {right,thai,join}=require('./frontage.cjs')
const outline=[[29,-4.9143],[39.35,-7.45],[66.85,-11.5],[73.75,-15.35],[74.3,-10.35],[77.45,5.25],[51.4,46],right,thai,join]
const sign='khru-yen-sign-599.webp'
const active=key=>['site','exterior','east-plan','khru-yen','east-store','rear-yard','street','door-annex'].includes(key)
function build(){
 const groups={},root=new T.Group()
 let layer='base'
 const add=(g,color)=>{
  const c=new T.Color(color),a=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<a.length;i+=3)c.toArray(a,i)
  g.deleteAttribute('uv')
  g.setAttribute('color',new T.BufferAttribute(a,3))
  ;(groups[layer]??=[]).push(g)
 }
 const box=(x,y,z,w,h,d,c,roll=0,yaw=0)=>add(new T.BoxGeometry(w,h,d).rotateZ(roll).rotateY(yaw).translate(x,y,z),c)
 const beam=(a,b,t,c)=>{
  const v=new T.Vector3(...a),end=new T.Vector3(...b),mid=v.clone().lerp(end,.5)
  const g=new T.BoxGeometry(t,v.distanceTo(end),t)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),end.sub(v).normalize()))
  add(g.translate(...mid.toArray()),c)
 }
 const face=(coords,c)=>{
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3))
  g.setIndex(coords.length===3?[0,1,2]:[0,1,2,0,2,3]);g.computeVertexNormals();add(g,c)
 }
 const stone=0xe1d5bd,edge=0xb39576,steel=0x56646b
 const floor=new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2)
 add(floor,stone)
 for(let i=0;i<outline.length-1;i++){
  const [x,z]=outline[i],[a,b]=outline[i+1]
  face([[x,0,z],[a,0,b],[a,-.12,b],[x,-.12,z]],edge)
  if(i<outline.length-3)beam([x,.005,z],[a,.005,b],.075,edge)
 }
 const [u,v]=warehouse
 root.add(require('./khru.cjs').shrine(centre))
 for(let i=0;i<3;i++){
  const w=31.7-i*.3,d=17.35-i*.3
  box(u,.035+.07*i,v,w,.07,d,[edge,0xb7b5ab,0xcdccc1][i])
 }
 for(let i=-3;i<=3;i++)for(const j of [-1,0,1]){
  box(u+4.88*i,2.39,v+7.32*j,.29,4.36,.29,steel)
 }
 layer='beams'
 for(const j of [-1,0,1])box(u,4.55,v+7.32*j,30,.29,.22,steel)
 for(let i=-3;i<=3;i++){
  const x=u+4.88*i
  box(x,4.53,v,.2,.25,15.8,steel)
  box(x,5.49,v,.16,2,.16,steel)
  for(const s of [-1,1])beam([x,4.61,v+s*8],[x,6.45,v],.18,steel)
 }
 layer='roof'
 for(const s of [-1,1]){
  const a=Math.atan2(1.83,8.09)
  const g=new T.BoxGeometry(30.8,.19,Math.hypot(8.09,1.83)).rotateX(s*a)
  add(g.translate(u,5.65,v+s*4.045),0x8496a0)
  box(u,4.7,v+s*8.09,30.92,.23,.14,steel)
 }
 box(u,6.59,v,30.92,.16,.24,steel)
 for(const [part,items] of Object.entries(groups)){
  const m=new T.Mesh(mergeGeometries(items),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83}))
  m.userData.part=part;m.receiveShadow=true;m.castShadow=true;root.add(m)
 }
 return root
}
function plaque(){
 const g=new T.PlaneGeometry(2.53,.544).translate(centre[0],4.965,centre[1]+4.271)
 return g
}
module.exports={sign,plaque,centre,warehouse,active,title,build,outline}
