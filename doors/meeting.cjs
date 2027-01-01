// Local X runs left to right when facing the room from the covered passage.
// Positive Z points into that passage. Dimensions in metres.
const T=require('three')
const art='meeting-plaques-623.webp'
const offset=4.41,radius=.975,centre=1.49
const sides=[-1,1]
const rackX=1.91,rackWidth=1.08
const rackBounds=[]
for(const [x,z,f] of [[5,20,1],[24,18,-1]])for(const side of sides){
 const mid=z+side*rackX
 rackBounds.push([x+(f>0?.15:-.47),mid-rackWidth/2,x+(f>0?.47:-.15),mid+rackWidth/2])
}
const vec=(x,y)=>new T.Vector2(x,y)
function octagon(x,y,r){
 const k=r*Math.tan(Math.PI/8)
 return [[r,k],[k,r],[-k,r],[-r,k],[-r,-k],[-k,-r],[k,-r],[r,-k]].map(([u,v])=>vec(x+u,y+v))
}
const solid=(shape,d)=>new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:8}).translate(0,0,-d/2)
// Replace the six plain wall segments in both GLBs without modifying the
// source asset. Leave the centre free for the two existing moving leaves.
const spans={
 8:[5,20,10.5,18.75],9:[5,20,18.75,21.25],10:[5,20,21.25,29.5],
 14:[24,18,10.5,16.75],15:[24,18,16.75,19.25],16:[24,18,19.25,26.906]
}
function wall(node){
 if(!Object.hasOwn(spans,node))return
 const [x,z,a,b]=spans[node]
 const y=.567+2.56
 if(node===9||node===15)return new T.BoxGeometry(.16,4.1-y,b-a).translate(x,(4.1+y)/2,z)
 const left=b<z
 const edge=z+(left?-2.5:2.5)
 const outline=new T.Shape(left
  ?[vec(a,.55),vec(edge,.55),vec(edge,y),vec(b,y),vec(b,4.1),vec(a,4.1)]
  :[vec(a,y),vec(edge,y),vec(edge,.55),vec(b,.55),vec(b,4.1),vec(a,4.1)])
 outline.holes.push(new T.Path(octagon(z+(left?-offset:offset),.567+centre,radius)))
 return solid(outline,.16).rotateY(-Math.PI/2).translate(x,0,0)
}
function palette(base){
 const finish=(c,m=.05,r=.46)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r})
 return {...base,bronze:finish(0x713926),lip:finish(0xa56848),seal:finish(0x351e19),
  glass:new T.MeshPhongMaterial({color:0x37342a,opacity:.58,side:T.DoubleSide,transparent:true,depthWrite:false,specular:0xb4c6c5,shininess:60}),
  gold:finish(0xffcf40,.19,.35),lacquer:finish(0xc6091c,.08,.22),
  silver:finish(0xcad0cf,.52,.27),rack:finish(0x332d2b,.38,.38),mat:finish(0xad4746,0,.98)}
}
function boards(group,frame){
 const surface=new T.MeshStandardMaterial({metalness:.07,roughness:.27})
 function label(i,x,y,w,h,z){
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv,top=[0,552,752][i]
  for(let j=0;j<uv.count;j++){
   const u=uv.getX(j),v=uv.getY(j)
   uv.setXY(j,i?v:u,(top+(i?u*192:(1-v)*544))/960)
  }
  const m=new T.Mesh(g,surface)
  m.name='meeting-inscription'
  m.position.set(x,y,z);m.receiveShadow=true
  group.add(m)
 }
 frame.box('lacquer',0,3.012,.127,2.85,.768,.074)
 label(0,0,3.012,2.836,.751,.166)
 for(const s of sides){
  const x=s*2.936
  const board=new T.Shape()
  board.moveTo(-.145,.02);board.lineTo(-.145,2.31)
  board.quadraticCurveTo(-.145,2.35,-.095,2.35)
  board.bezierCurveTo(-.048,2.443,.048,2.443,.095,2.35)
  board.quadraticCurveTo(.145,2.35,.145,2.31)
  board.lineTo(.145,.02);board.quadraticCurveTo(.145,0,.125,0)
  board.lineTo(-.125,0);board.quadraticCurveTo(-.145,0,-.145,.02)
  frame.add('lacquer',solid(board,.045),x,.203,.118)
  label(s<0?1:2,x,1.395,.218,2.30,.143)
  frame.rod('grip',s*1.04,3.426,.111,.009,.073)
 }
}
function windowUnit(frame,x){
 const {add}=frame
 const rim=(r,t,d,z,material)=>{
  const ring=new T.Shape(octagon(0,0,r))
  ring.holes.push(new T.Path(octagon(0,0,r-t)))
  add(material,solid(ring,d),x,centre,z)
 }
 rim(radius+.026,.075,.194,0,'bronze')
 rim(radius-.042,.018,.126,0,'seal')
 rim(radius+.006,.009,.012,.099,'lip')
 add('glass',new T.ShapeGeometry(new T.Shape(octagon(0,0,radius-.05))),x,centre,0)
 // Two circular bands, eight short bars, a diamond and four interlocking
 // square knots. Fine strips are on the glass, not on the plaster.
 for(const [r,w] of [[.843,.036],[.682,.025]])add('gold',new T.RingGeometry(r-w,r,128),x,centre,.009)
 function line(a,b,w,angle){
  const u=(a[0]+b[0])/2,v=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1]
  const cx=u*Math.cos(angle)-v*Math.sin(angle),cy=u*Math.sin(angle)+v*Math.cos(angle)
  add('gold',new T.PlaneGeometry(Math.hypot(dx,dy)+.007,w),x+cx,centre+cy,.01,angle+Math.atan2(dy,dx))
 }
 for(let i=0;i<8;i++)line([0,.676],[0,.822],.036,i*Math.PI/4)
 for(let i=0;i<4;i++){
  const angle=i*Math.PI/2
  // The central lozenge shares its corners with a continuous fret on
  // each cardinal axis. The longer diagonals stop at the inner circle.
  // Each corner continues past the inner diamond and meets the rim.
  line([-.208,.633],[.633,-.208],.014,angle)
  line([.071,.661],[.661,.071],.013,angle)
  for(const s of sides){
   const path=[[.018,.407],[.1715,.5605],[.2575,.4745],[.104,.321]]
   for(let j=1;j<path.length;j++){
    const pt=([u,v])=>[u*s,v]
    line(pt(path[j-1]),pt(path[j]),.013,angle)
   }
  }
  const knot=[[0,.456],[.089,.545],[0,.634],[-.089,.545],[0,.456]]
  for(let j=1;j<knot.length;j++)line(knot[j-1],knot[j],.013,angle)
 }
}
function rack(frame,x,metal){
 const w=rackWidth
 for(const dx of sides){
  const X=x+dx*w/2
  // Rounded continuous tubular end, with five wire shelves.
  const edge=new T.CatmullRomCurve3([[0,.165],[.77,.165],[.847,.174],[.881,.217],[.881,.408],[.847,.451],[.77,.46],[0,.46]].map(([y,z])=>new T.Vector3(0,y,z)))
  frame.add(metal,new T.TubeGeometry(edge,28,.012,8),X,0,0)
 }
 for(let i=0;i<5;i++){
  const y=.08+i*.171
  for(let j=0;j<5;j++)frame.add(metal,new T.CylinderGeometry(.007,.007,w,8),x,y,.165+j*.074,Math.PI/2)
  for(const dx of sides)frame.rod(metal,x+dx*w/2,y,.3125,.008,.295,Math.PI/2)
 }
}
function facade(group,frame){
 const left=group.name==='m14'
 if(left){
  boards(group,frame)
  frame.box('mat',0,-.006,.53,.96,.014,.61)
 }
 for(const s of sides){
  windowUnit(frame,s*offset)
  frame.box('bronze',s*2.47,1.28,0,.085,2.56,.176)
  frame.box('bronze',s*1.224,1.036,0,.083,2.072,.17)
  for(const j of sides){
   frame.box('bronze',s*1.846+j*.55,1.032,0,.087,2.064,.106)
   frame.box('bronze',s*1.846,1.045+j*.94,0,1.116,.136,.108)
  }
  frame.add('glass',new T.PlaneGeometry(1.038,1.764),s*1.846,1.045,0)
  rack(frame,s*rackX,left?'silver':'rack')
  frame.box('bronze',s*4.04,.046,.084,3.08,.114,.021)
 }
 for(let i=-2;i<=2;i++)frame.box('bronze',1.23*i,2.337,0,.069,.44,.139)
 for(let i=0;i<4;i++)frame.add('glass',new T.PlaneGeometry(1.174,.402),(i-1.5)*1.23,2.329,0)
 frame.box('bronze',0,2.535,0,5.02,.073,.181)
 frame.box('bronze',0,2.097,0,4.97,.103,.186)
 frame.box('bronze',0,.023,0,4.98,.064,.192)
}
module.exports={art,wall,palette,facade,rackBounds}
