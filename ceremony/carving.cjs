// Survey contours in the coordinate system of the two detail plates.
// The two sides share one outline. The depth controls are in metres.
const T=require('three')
const {add}=require('../pavilion/studio.cjs')

function outline(str){
 const tokens=str.replace(/Q/g,' Q ').trim().split(/\s+/),pts=[]
 let x,y
 function number(){const n=Number(tokens.shift());if(!Number.isFinite(n))throw Error('coordinate near '+tokens.slice(0,4));return n}
 while(tokens.length){
  if(tokens[0]==='Q'){
   tokens.shift()
   const a=number(),b=number(),c=number(),d=number()
   for(let j=1;j<=8;j++){
    let t=j/8,s=1-t
    pts.push([s*s*x+2*s*t*a+t*t*c,s*s*y+2*s*t*b+t*t*d])
   }
   x=c;y=d
  }else{ x=number();y=number();pts.push([x,y]) }
 }
 return pts
}

// A signed field gives the cut line and a rounded bevel on either side.
// Crossing vertices are shared so there are no cracks between triangles.
function carving({loops,width,height,project,paint,depth,hand=1,step=5,lip=.012,bevel=26,inset=0,uvInset=0}){
 const lines=[]
 for(const loop of loops){
  const pts=typeof loop==='string'?outline(loop):loop
  for(let j=0;j<pts.length;j++){
   const [x,y]=pts[j],[a,b]=pts[(j+1)%pts.length],dx=a-x,dy=b-y
   if(dx||dy)lines.push({x,y,dx,dy,k:1/(dx*dx+dy*dy),low:Math.min(y,b),high:Math.max(y,b)})
  }
 }
 const nx=Math.ceil(width/step)+1,ny=Math.ceil(height/step)+1
 const field=[]
 for(let j=0;j<ny;j++){
  const v=j*step,range=lines.filter(l=>l.low<=v+bevel+inset&&l.high>=v-bevel-inset)
  for(let i=0;i<nx;i++){
   const u=i*step
   let inside=false,d=(bevel+inset)**2
   for(const l of range){
    let a=u-l.x,b=v-l.y
    if(v>=l.low&&v<l.high&&a<b*l.dx/l.dy)inside=!inside
    const t=Math.max(0,Math.min(1,(a*l.dx+b*l.dy)*l.k))
    a-=t*l.dx;b-=t*l.dy
    d=Math.min(d,a*a+b*b)
   }
   field.push({u,v,d:(inside?1:-1)*Math.max(.01,Math.sqrt(d))-inset})
  }
 }
 const positions=[],uv=[],indices=[],edgePoints=new Map()
 function vertex(q){
  if(q.id!=null)return q.id
  const {u,v,d}=q
  q.id=positions.length/3
  const h=lip+Math.sqrt(1-(1-Math.min(1,d/bevel))**2)*depth(u,v)
  for(const s of [1,-1]){
   positions.push(...project(u,v,s*h))
   // Sample just inside the enamel, including the return around the edge.
   const margin=Math.max(0,uvInset-d)
   const i=Math.round(u/step)+nx*Math.round(v/step)
   const du=(field[i+1]?.d??0)-(field[i-1]?.d??0)
   const dv=(field[i+nx]?.d??0)-(field[i-nx]?.d??0)
   const m=margin/Math.max(1,Math.hypot(du,dv))
   uv.push((u+du*m)/width,(v+dv*m)/height)
  }
  return q.id
 }
 function cut(a,b){
  const key=Math.min(a,b)*field.length+Math.max(a,b)
  if(!edgePoints.has(key)){
   const A=field[a],B=field[b],t=A.d/(A.d-B.d)
   edgePoints.set(key,vertex({u:A.u+(B.u-A.u)*t,v:A.v+(B.v-A.v)*t,d:0}))
  }
  return edgePoints.get(key)
 }
 function polygon(tri){
  const out=[]
  let start,end
  for(let j=0;j<3;j++){
   const a=tri[j],b=tri[(j+1)%3],first=field[a].d>0
   if(first)out.push(vertex(field[a]))
   if(first!==(field[b].d>0)){
    let p=cut(a,b)
    if(first)end=p
    else start=p
    out.push(p)
   }
  }
  for(let j=2;j<out.length;j++){
   const a=out[0],b=out[j-1],c=out[j]
   indices.push(a,c,b,a+1,b+1,c+1)
  }
  if(start!=null)indices.push(end,start,start+1,end,start+1,end+1)
 }
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const a=j*nx+i,b=a+nx
  polygon([a,a+1,b+1]);polygon([a,b+1,b])
 }
 if(hand<0)indices.reverse()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices)
 add(g,paint)
}
module.exports={carving}
