// A-05 sheet 05. +Z points towards the street. The six-metre main
// opening and both wings run across the court axis. Only the fence
// between portals and the outer runs follow the angled street frontage.
const {fence}=require('../west/roof.cjs')
const left=[fence(60.1),60.1],right=[42.7,70.65],seam=29
const mix=(a,b,t)=>a+(b-a)*t
const chord=(right[1]-left[1])/(right[0]-left[0])
const gates=[
 {x:14.5,z:64.1,angle:0,w:6,side:1.94,pier:.60,wing:2.773,id:'shrineGate',small:'shrineWicket'},
 {x:34.9,z:left[1]+(34.9-left[0])*chord,angle:Math.atan(chord),w:4.89,side:1.80,pier:.79,wing:0,id:'khruGate',small:'khruWicket',thai:true}
]
function jamb(g,sign){
 const offset=sign*(g.w/2+2*g.pier+g.side+g.wing)
 return [g.x+offset*Math.cos(g.angle),g.z+offset*Math.sin(g.angle)]
}
const west=jamb(gates[0],-1),east=jamb(gates[0],1),thai=jamb(gates[1],-1)
const runs=[[left,west],[east,thai],[jamb(gates[1],1),right]]
function boundary(x){
 if(x<west[0])return mix(left[1],west[1],(x-left[0])/(west[0]-left[0]))
 if(x<=east[0])return gates[0].z
 if(x<thai[0])return mix(east[1],thai[1],(x-east[0])/(thai[0]-east[0]))
 return left[1]+(x-left[0])*chord
}
const join=[seam,boundary(seam)]
// Approximate curb traced at both ends and opposite the central gate.
// Follow the adjoining side boundaries out to the street.
const start=fence(66),end=right[0]-(82-right[1])*(51.4-right[0])/(right[1]-46)
const curbZ=x=>{
 const u=(x-start)/(end-start)
 return mix(66,82,u)-7.4*u*(1-u)
}
function sidewalk(u,v){
 const x=mix(left[0],right[0],u)
 const z=curbZ(mix(start,end,u))
 return [mix(x,mix(start,end,u),v),mix(boundary(x),z,v)]
}
// Split on an existing strip for the entrance-only view. Identical edge
// vertices on both sides prevent cracks in the site and walking views.
function pave(grid,layer){
 // Every change of direction is a shared vertex of the apron and walk.
 const corners=[left,west,east,join,thai,right]
 for(let i=1;i<corners.length;i++){
  const a=(corners[i-1][0]-left[0])/(right[0]-left[0])
  const b=(corners[i][0]-left[0])/(right[0]-left[0])
  const count=Math.max(1,Math.round(22*(b-a)))
  const part=corners[i][0]<=seam?'ground':'east-walk'
  layer(part)
  const point=(t,v,y)=>{
   const [x,z]=sidewalk(mix(a,b,t),v)
   return [x,y,z]
  }
  const strip=(v0,v1,h,c)=>grid(count*6,1,(u,v)=>point(u,mix(v0,v1,v),h),c,null,true)
  strip(0,1,0,0xc4c4bc)
  // Segmented property edging, fine slab joints and a continuous rolled curb.
  const edge=(lo,hi,y,c)=>grid(count*6,1,(u,v)=>{
   const [x,,z]=point(u,0,0),[X,,Z]=point(u,1,0)
   return point(u,mix(lo,hi,v)/Math.hypot(X-x,Z-z),y)
  },c,null,true)
  // Lap the trim 1 cm onto the apron to cover float rounding between batches.
  edge(-.01,.18,.009,0x886350)
  edge(.18,.28,.007,0xe7d5b5)
  for(const v of [.34,.66])strip(v,v+.003,.003,0xa5a59f)
  for(let i=1;i<=count;i++)grid(1,1,(u,v)=>point((i-.012+u*.012)/count,mix(.041,.957,v),.004),0xa5a59f,null,true)
  strip(.957,.965,.005,0x858581)
  strip(.965,1,.006,0xe1dfd5)
  grid(count*6,1,(u,v)=>point(u,1,mix(-.14,.006,v)),0x878781)
  for(const t of [0,1])if(t===0?a===0:b===1)
   grid(1,1,(u,v)=>point(t,u,mix(-.14,0,v)),0xa6a297)
 }
}
module.exports={left,right,join,west,east,thai,gates,runs,boundary,curbZ,sidewalk,pave}
