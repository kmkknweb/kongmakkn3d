// The A-05 plan is in site coordinates. +Z is toward the street.
const T=require('three')
const datum=30.096, axis=14.5, cross=39.026, edge=2.57
const rounds=[{x:axis,z:cross,r:edge,design:'centre'}]
for(const side of [-1,1])for(const [row,z] of [33.696,43.976,51.246].entries())
 rounds.push({x:axis+8.8*side,z,r:1.95,design:row===2?'seal':'birds'})
const tex='court-stone-592.webp'
const overview=key=>key.startsWith('floor-')
const floorOnly=key=>overview(key)&&!['floor-plan','floor-steps'].includes(key)
const drawn=key=>!['paint','heaven-pole','heaven-pole-night'].includes(key)&&!key.startsWith('pole-')
const W=4002,H=3920,ppm=138
// Horizontal and vertical faces share the same survey material, including
// the green returns on the stair risers. Texel coordinates start at top left.
function build(withStairs=true){
 const p=[],uv=[],index=[]
 function quad(x0,x1,z0,z1,y0,y1,u,v,w,h){
  const n=p.length/3
  p.push(x0,y0,z0,x0,y1,z1,x1,y1,z1,x1,y0,z0)
  uv.push(u/W,v/H,u/W,(v+h)/H,(u+w)/W,(v+h)/H,(u+w)/W,v/H)
  index.push(n,n+1,n+2,n,n+2,n+3)
 }
 quad(0,29,datum,datum+24,0,0,0,0,W,24*ppm-.5)
 if(withStairs){
  const levels=[.55,.4125,.275,.1375,0],z=[27.735,28.654,29,29.5,datum]
  for(let j=0;j<4;j++){
   const y=levels[j],f=z[j+1]+.002,v=3340+(j?1:0)*320
   quad(13.64,15.36,z[j],f,y+.002,y+.002,4,v,600,j?150:300)
   quad(13.64,15.36,f,f,y+.002,levels[j+1],4,3820,600,58)
   for(const [left,right] of [[5,13.64],[15.36,24]]){
    quad(left,right,z[j],f,y+.002,y+.002,640,3340,1170,176)
    quad(left,right,f,f,y+.002,levels[j+1],640,3540,1170,60)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
module.exports={rounds,axis,cross,datum,tex,overview,floorOnly,drawn,build,W,H,ppm}
