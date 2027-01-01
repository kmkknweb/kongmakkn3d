// Rear dining room in site coordinates. Finished floor Y=.55, street at +Z.
const T=require('three')
const {RoundedBoxGeometry}=require('three/addons/geometries/RoundedBoxGeometry.js')
const {mergeGeometries}=require('three/addons/utils/BufferGeometryUtils.js')
// M6.0.11 layout. Along the right wall, local X runs from the back
// towards the entry (+Z), and the fixtures face into the room (-X).
const rows=[12.35,14.65],stations=[3.15,4.36,5.57]
const wall=16.68,sink=[.15,2.51],cooler=[2.72,3.40]
const floor=.55
const focus=k=>k==='dining'||k==='dining-sink'
function build(section=false){
 const root=new T.Group(),batches=new Map(),obstacles=[]
 let matrix=new T.Matrix4()
 const white=0xf8f8f4,steel=0xc2cdd2,frame=0x232729,coal=0x171a1c,blue=0x5dadd2
 const dark=0x353d41,trim=0x3688b1
 function add(g,col,mat='paint'){
  if(g.index)g=g.toNonIndexed()
  g.applyMatrix4(matrix)
  const rgb=new T.Color(col),colors=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)rgb.toArray(colors,i)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  g.deleteAttribute('uv')
  if(!batches.has(mat))batches.set(mat,[])
  batches.get(mat).push(g)
 }
 function box(x,y,z,w,h,d,col,r=0,m){
  const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
  add(g.translate(x,y,z),col,m)
 }
 function line(a,b,r,col,m,n=8){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A)
  const g=new T.CylinderGeometry(r,r,dir.length(),n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
  g.translate(...A.lerp(B,.5).toArray());add(g,col,m)
 }
 function pipe(pts,r,col=steel,m='metal'){
  add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),24,r,9,false),col,m)
 }
 function table(x,z){
  matrix.makeTranslation(x,0,z)
  box(0,.737,0,.61,.036,1.2,white,.012)
  box(0,.704,0,.599,.034,1.191,frame,.007)
  for(const side of [-1,1]){
   box(0,.675,side*.491,.51,.032,.035,frame)
   box(0,.22,side*.491,.498,.024,.023,frame)
   for(const end of [-1,1]){
    const a=end*.242,b=side*.491
    box(a,.35,b,.031,.684,.034,frame)
    box(a,.015,b,.038,.03,.041,coal)
    line([a,.494,b],[a,.694,b*.48],.011,dark)
    line([a-.02,.494,b],[a+.02,.494,b],.011,steel)
   }
  }
 }
 function chair(x,z,dir){
  // Moulded polypropylene chair facing local +Z, with a slotted curved back.
  matrix.makeRotationY(dir*Math.PI/2).setPosition(x,0,z)
  box(0,.437,0,.416,.042,.419,blue,.02)
  box(0,.407,0,.388,.043,.39,trim,.016)
  for(const s of [-1,1]){
   for(const t of [-1,1]){
    const g=new T.BoxGeometry(.036,.407,.043),p=g.attributes.position
    for(let j=0;j<p.count;j++){
     const a=p.getY(j)>0
     p.setXYZ(j,p.getX(j)*(a?1.55:1)+s*(a?.158:.188),p.getY(j)+.204,p.getZ(j)+t*(a?.156:.185))
    }
    g.computeVertexNormals();add(g,blue)
   }
   line([s*.166,.323,-.148],[s*.192,.807,-.239],.021,blue)
  }
  function back(l,r,b,t){
   const g=new T.BoxGeometry(r-l,t-b,.027,10,2,1),pos=g.attributes.position
   for(let j=0;j<pos.count;j++){
    const u=pos.getX(j)+(l+r)/2,v=pos.getY(j)+(t+b)/2
    pos.setXYZ(j,u,v-.024*(u/.2)**2,pos.getZ(j)-.22-.13*(v-.46)+.84*u*u)
   }
   g.computeVertexNormals();add(g,blue)
  }
  back(-.197,.197,.463,.538);back(-.197,.197,.739,.847)
  for(let j=-3;j<=3;j++)back(j*.059-.018,j*.059+.018,.525,.755)
 }
 function counter(){
  const [a,b]=sink,mid=(a+b)/2
  const concrete=0xe6dfcb
  for(const x of [a+.084,mid,b-.084]){
   box(x,.397,.457,.128,.794,.592,concrete)
   for(let i=1;i<=3;i++)box(x,i*.2,.754,.129,.004,.003,0xc7bfae)
  }
  // Split the granite top around the open inset bowls.
  box(mid,.824,.197,b-a,.068,.18,coal,.006,'stone')
  box(mid,.824,.747,b-a,.068,.1,coal,.006,'stone')
  box(mid,.925,.12,b-a,.157,.033,coal)
  for(const [x,w] of [[a+.14,.28],[mid,.48],[b-.14,.28]])box(x,.824,.492,w,.068,.412,coal,.005,'stone')
  for(const x of [a+.61,b-.61]){
   box(x,.653,.492,.659,.019,.41,0xa3afb7,0,'metal')
   for(const s of [-1,1]){
    box(x+s*.323,.758,.492,.016,.21,.411,steel,0,'metal')
    box(x,.758,.492+s*.201,.651,.21,.013,steel,0,'metal')
    box(x+s*.333,.863,.492,.036,.016,.454,steel,.006,'metal')
    box(x,.863,.492+s*.213,.681,.016,.03,steel,.006,'metal')
   }
   line([x,.662,.46],[x,.67,.46],.06,dark,'metal',24)
   line([x,.67,.46],[x,.673,.46],.043,steel,'metal',24)
   for(let i=0;i<8;i++){
    const dx=x+Math.sin(i*Math.PI/4)*.025,dz=.46+Math.cos(i*Math.PI/4)*.025
    line([dx,.671,dz],[dx,.677,dz],.006,coal)
   }
   line([x,.86,.212],[x,.988,.212],.03,steel,'metal')
   pipe([[x,.94,.212],[x,1.116,.224],[x,1.179,.32],[x,1.144,.435],[x,1.064,.455]],.015)
   line([x,.962,.214],[x+.116,.994,.22],.012,steel,'metal')
   line([x,.646,.46],[x,.538,.46],.054,dark,'metal')
   pipe([[x,.59,.46],[x,.267,.46],[x,.226,.382],[x,.378,.267],[x,.381,.084]],.031,0xe5e7e4,'paint')
   for(const y of [.51,.423,.326])line([x,y,.46],[x,y+.026,.46],.04,0xb1bec4)
   pipe([[x,.78,.21],[x+.12,.53,.184],[x+.14,.49,.1]],.011)
  }
 }
 function fridge(){
  matrix.makeRotationY(-Math.PI/2).setPosition(wall-.465,0,(cooler[0]+cooler[1])/2)
  for(const s of [-1,1])for(const t of [-1,1])line([.277*s,0,.27*t],[.277*s,.07,.27*t],.027,dark)
  box(0,.187,0,.68,.284,.687,white,.016)
  box(0,1.86,0,.68,.291,.687,white,.017)
  box(0,1.023,-.316,.671,1.41,.05,0xd9e5e7)
  for(const s of [-1,1]){
   box(s*.318,1.021,0,.044,1.399,.651,white)
   box(s*.306,1.022,.335,.04,1.406,.05,white,.006)
   box(0,1.022+.674*s,.34,.585,.044,.045,white)
   box(s*.284,1.022,.295,.011,1.325,.011,0xf0fffe)
  }
  box(0,1.86,.347,.613,.22,.012,0x1576b1)
  for(let i=-2;i<=2;i++){
   const g=new T.ConeGeometry(.116,.105+.06*(1-Math.abs(i)/2),4)
   g.scale(1,1,.032).translate(.09*i,1.816,.355);add(g,i%2?0xbde9ee:0xeaf7fe)
  }
  for(let i=0;i<6;i++)box(0,.11+.031*i,.346,.495,.011,.013,0x697882)
  box(0,1.022,.342,.571,1.306,.008,0xb4e3f1,0,'glass')
  box(-.29,1.02,.39,.026,.285,.043,dark,.009)
  for(let j=0;j<5;j++){
   const y=.364+j*.265
   box(0,y,0,.59,.014,.551,white)
   box(0,y+.01,.266,.572,.019,.017,steel)
   for(let i=0;i<7;i++){
    const a=(i-3)*.077,c=[0x1e9e79,0xfcbb38,0xe34c32,0x2869ac,0xd5bc83][(j+Math.floor(i/4))%5]
    const h=j>=3?.126:.171
    line([a,y+.008,.18],[a,y+h,.18],.032,c)
    line([a,y+.064,.18],[a,y+.093,.18],.033,white)
    if(j<3){
     add(new T.CylinderGeometry(.014,.032,.038,8).translate(a,y+h+.018,.18),c)
     line([a,y+h+.035,.18],[a,y+h+.06,.18],.014,white)
    }else line([a,y+h,.18],[a,y+h+.006,.18],.032,steel)
   }
  }
 }
 if(section){
  box(13.895,-.045,4,5.45,.09,7.84,0xdac6ae)
  box(13.895,1.36,.014,5.45,2.72,.132,0xf4e6cd)
  box(11.11,.18,4,.12,.36,7.84,0xe7d3b0)
  // Keep the right wall cut down for the seating plan. Show the full
  // backing behind the fixtures only in the dedicated detail view.
  const height=section==='sink'?2.72:.36
  box(wall,height/2,4,.12,height,7.84,0xe7d3b0)
 }
 if(section!=='sink')for(const x of rows)for(const z of stations){
  table(x,z)
  for(const sign of [-1,1])for(const offset of [-.29,.29])chair(x+sign*.558,z+offset,-sign)
  obstacles.push([x-.84,z-.6,x+.84,z+.6])
 }
 matrix.makeRotationY(-Math.PI/2).setPosition(wall,0,0)
 counter();fridge()
 obstacles.push([wall-.798,sink[0],wall-.08,sink[1]],[wall-.89,cooler[0],wall-.08,cooler[1]])
 for(const [kind,gs] of batches){
  const g=mergeGeometries(gs)
  const glass=kind==='glass'
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:kind==='metal'?.28:kind==='stone'?.22:.6,metalness:kind==='metal'?.48:.02,transparent:glass,opacity:glass?.18:1,depthWrite:!glass})
  const m=new T.Mesh(g,material)
  m.name='dining-'+kind;m.castShadow=!glass;m.receiveShadow=true
  root.add(m)
 }
 root.position.y=floor;root.userData.obstacles=obstacles
 return root
}
module.exports={build,focus,rows,stations,sink,cooler,floor}
