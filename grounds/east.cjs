// A-05, 1:500. Register to the 29 m hall, X right and +Z toward the street.
// Footprints are traced from the plan. Elevations are provisional massing.
const T=require('three')
const {mergeGeometries}=require('three/addons/utils/BufferGeometryUtils.js')
const title='ศาลเจ้าปู่ครูเย็น'
const centre=[44.25,23.8],warehouse=[55.15,3.05]
const outline=[[29,-4.9143],[39.35,-7.45],[66.85,-11.5],[73.75,-15.35],[74.3,-10.35],[77.45,5.25],[51.4,46],[42.7,70.65],[37.45,69],[36.55,72.3],[33.4,71],[32.95,66.15],[29,65.15],[29,62.82]]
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
 const stone=0xe1d5bd,edge=0xb39576,cream=0xffedcf,red=0x953028,gold=0xe0ac52,steel=0x56646b
 const floor=new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2)
 add(floor,stone)
 for(let i=0;i<outline.length-1;i++){
  const [x,z]=outline[i],[a,b]=outline[i+1]
  face([[x,0,z],[a,0,b],[a,-.12,b],[x,-.12,z]],edge)
  beam([x,.005,z],[a,.005,b],.075,edge)
 }
 const [x,z]=centre,[u,v]=warehouse
 // Paved square with three steps on four axes.
 for(let i=0;i<3;i++){
  const r=6.95-i*.24,h=.115+i*.17
  box(x,h,z,2*r,.17,2*r,[0xb88b75,0xe4c6a1,0xf5e2c1][i])
 }
 box(x,.015,z,13.9,.03,13.9,edge)
 box(x,.75,z,8.46,.46,8.46,0xb5785d)
 box(x,.98,z,8.58,.14,8.58,cream)
 const at=(a,l,y,d)=>[x+l*Math.cos(a)+d*Math.sin(a),y,z-l*Math.sin(a)+d*Math.cos(a)]
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2
  for(let j=0;j<3;j++)box(...at(a,0,.617+j*.165,4.94-j*.285),3.8,.18,.32,cream,0,a)
  for(const s of [-1,1]){
   const col=(h)=>at(a,s*1.84,h,4.51)
   box(...col(.81),.52,.55,.52,edge)
   box(...col(2.68),.3,3.26,.3,cream)
   box(...col(4.27),.51,.23,.51,gold)
  }
  box(...at(a,0,4.44,4.55),4.55,.28,.42,red,0,a)
 }
 for(const dx of [-3.73,3.73])for(const dz of [-3.73,3.73])box(x+dx,2.68,z+dz,.4,3.29,.4,cream)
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
 // Four Thai gables with a simple stepped roof and upturned eaves.
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2,P=(l,y,d)=>at(a,l,y,d)
  for(const s of [-1,1]){
   face([P(0,7.55,0),P(0,7.55,5.37),P(s*2.69,4.53,5.37),P(s*2.69,4.53,2.69)],0xbb4527)
   face([P(0,7.5,5.26),P(s*2.69,4.5,5.26),P(0,4.5,5.26)],red)
   face([P(s*2.69,4.53,2.69),P(s*4.77,4.26,4.77),P(s*2.69,4.53,4.77)],0xb33a22)
   face([P(0,7.89,0),P(0,7.89,4.97),P(s*1.94,5.71,4.97),P(s*1.94,5.71,1.94)],0xd45e31)
   beam(P(0,7.59,5.4),P(s*2.72,4.55,5.4),.16,gold)
   beam(P(s*2.72,4.55,5.4),P(s*2.91,4.98,5.4),.12,gold)
   beam(P(s*2.69,4.52,5.39),P(s*2.69,4.52,2.69),.15,red)
  }
  beam(P(-2.69,4.5,5.35),P(2.69,4.5,5.35),.13,gold)
  beam(P(0,7.94,0),P(0,7.94,5.02),.15,gold)
  beam(P(0,7.53,5.39),P(0,8.24,5.57),.12,gold)
 }
 add(new T.ConeGeometry(.32,1.33,8).translate(x,8.55,z),gold)
 for(const [part,items] of Object.entries(groups)){
  const m=new T.Mesh(mergeGeometries(items),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83}))
  m.userData.part=part;m.receiveShadow=true;m.castShadow=true;root.add(m)
 }
 return root
}
function plaque(){
 const g=new T.PlaneGeometry(3.64,.78).translate(centre[0],4.21,centre[1]+5.45)
 return g
}
module.exports={sign,plaque,centre,warehouse,active,title,build,outline}
