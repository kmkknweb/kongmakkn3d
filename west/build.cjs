const T=require('three')
const {layer,surface,box,add,save}=require('../pavilion/studio.cjs')
const {fence,back,rear,front,wall,level}=require('./roof.cjs')
const steel='646c70',trim='959fa2',light='c3cbcb'
const mix=(a,b,t)=>a+(b-a)*t
layer('roof')
// Sheet ribs follow the fall, cutting each end against the actual outline.
// Split at the diagonal rear corner and at both jambs of the lower passage.
const start=back(wall),lo=8.1,hi=10.4
const edge=z=>z<rear?wall+(z-start)*(fence(rear)-wall)/(rear-start):fence(z)
const count=Math.ceil((front-start)/.19),pitch=(front-start)/count
const cuts=new Map([[start,0],[front,0]])
for(let j=0;j<count;j++){
 for(const [f,h] of [[0,0],[.09,.027],[.19,.027],[.28,0],[.6,0],[.64,.005],[.68,0]])cuts.set(start+(j+f)*pitch,h)
}
let zs=[...cuts.keys()].sort((a,b)=>a-b)
for(let z of [rear,lo,hi]){
 const i=zs.findIndex(v=>v>z)
 cuts.set(z,mix(cuts.get(zs[i-1]),cuts.get(zs[i]),(z-zs[i-1])/(zs[i]-zs[i-1])))
}
zs=[...cuts.keys()].sort((a,b)=>a-b)
for(let i=1;i<zs.length;i++){
 const a=zs[i-1],b=zs[i],inner=a>=lo&&b<=hi ? .55 : wall
 const tone=Math.floor(((a+b)*.5-start)/pitch/4)%2?'b8c2c5':'bec7c9'
 // Face up. The same double-sided steel is visible below the open frame.
 surface((u,v)=>{
  const z=mix(a,b,u),x=mix(edge(z),inner,v)
  return [x,level(x)+mix(cuts.get(a),cuts.get(b),u),z]
 },cuts.get(a)>cuts.get(b)?'a3b0b6':cuts.get(a)<cuts.get(b)?'d7dedf':tone)
}
function rail(a,b,w,h,c){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
 const r=Math.hypot(dx,dz)
 // Pitch in the vertical plane before turning to the fence azimuth.
 const bar=new T.BoxGeometry(Math.hypot(r,dy),h,w)
 bar.rotateZ(Math.atan2(dy,r)).rotateY(-Math.atan2(dz,dx))
 add(bar,c,a.map((v,i)=>(v+b[i])/2))
}
const point=(x,z,d=0)=>[x,level(x)-d,z]
function apron(x,z,X,Z){
 surface((u,v)=>point(mix(x,X,u),mix(z,Z,u),.105*v),trim)
 rail(point(x,z,.009),point(X,Z,.009),.023,.028,light)
}
apron(wall,start,fence(rear),rear)
apron(fence(rear),rear,fence(front),front)
apron(fence(front),front,wall,front)
apron(wall,lo,.55,lo)
apron(.55,lo,.55,hi)
apron(.55,hi,wall,hi)
// Seven bays. Only the outside edge needs posts. The wall ledger bridges
// the recessed side entrance so the path is clear.
const a=rear+.17,b=front-.17
for(let j=0;j<=7;j++){
 const z=mix(a,b,j/7),x=fence(z)+.15
 const top=level(x)-.204
 box([x,top/2,z],[.094,top,.094],steel)
 box([x,.062,z],[.19,.124,.19],'92938d')
 box([x,top-.014,z],[.16,.029,.17],trim)
 rail(point(x-.075,z,.141),point(wall-.038,z,.141),.069,.13,steel)
 rail(point(x,z,.82),point(x+.68,z,.183),.052,.052,steel)
}
for(let i=0;i<=6;i++){
 const x=z=>mix(fence(z)+.093,wall-.042,i/6)
 const from=rear+(start-rear)*(i/6)+.03
 rail(point(x(from),from,.041),point(x(front-.03),front-.03,.041),.062,.075,trim)
}
rail(point(wall-.049,start+.05,.142),point(wall-.049,front-.045,.142),.095,.15,steel)
rail(point(.49,lo,.039),point(.49,hi,.039),.06,.077,trim)
save('dist/west.glb','M5.7.5')
