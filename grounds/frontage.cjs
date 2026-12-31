// A-05 plan, metres, street toward +Z. The property line is the chord
// between the two front corners. Only the street side of the walk curves.
const {fence}=require('../west/roof.cjs')
const left=[fence(60.1),60.1],right=[42.7,70.65],seam=29
const mix=(a,b,t)=>a+(b-a)*t
const boundary=x=>mix(left[1],right[1],(x-left[0])/(right[0]-left[0]))
const join=[seam,boundary(seam)]
// Approximate curb traced at both ends and opposite the central gate.
// Follow the adjoining side boundaries out to the street.
const start=fence(66),end=right[0]-(82-right[1])*(51.4-right[0])/(right[1]-46)
function sidewalk(u,v){
 const x=mix(left[0],right[0],u)
 const z=mix(66,82,u)-7.4*u*(1-u)
 return [mix(x,mix(start,end,u),v),mix(boundary(x),z,v)]
}
// Split on an existing strip for the entrance-only view. Identical edge
// vertices on both sides prevent cracks in the site and walking views.
function pave(grid,layer){
 const split=(seam-left[0])/(right[0]-left[0])
 for(const [a,b,count,part] of [[0,split,16,'ground'],[split,1,6,'east-walk']]){
  layer(part)
  const point=(t,v,y)=>{
   const [x,z]=sidewalk(mix(a,b,t),v)
   return [x,y,z]
  }
  const strip=(v0,v1,h,c)=>grid(count*6,1,(u,v)=>point(u,mix(v0,v1,v),h),c,null,true)
  strip(0,1,0,0xc4c4bc)
  // Straight property edging, fine slab joints and a continuous rolled curb.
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
module.exports={left,right,join,boundary,sidewalk,pave}
