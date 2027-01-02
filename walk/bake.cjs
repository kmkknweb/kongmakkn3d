// Bake floor heights and standing clearance once, in 5 cm cells.
// Dynamic doors are checked against their current transforms in Walk.tsx.
const {read}=require('../pavilion/proofs.cjs')
const {objects}=require('../entrance/proofs.cjs')
const {location}=require('../pavilion/censers.cjs')
const {serviceEdge,oldUtilityPanel}=require('../doors/model.cjs')
const fs=require('node:fs'),zlib=require('node:zlib')
const scale=20,w=1820,h=2000,x0=-12,z0=-17
const cells=Buffer.alloc(w*h)
function bake({p,idx,d={}}){
 if(d.oldWall||d.gate||d.closeOffset||d.part==='goldLeaf'||d.part==='court')return
 if(d.detail?.startsWith('plan-')||d.detail?.startsWith('shell-')||d.detail?.startsWith('door-')||d.detail?.endsWith('-section'))return
 for(let n=0;n<idx.length;n+=3){
  const a=3*idx[n],b=3*idx[n+1],c=3*idx[n+2]
  const l=Math.min(p[a+1],p[b+1],p[c+1]),u=Math.max(p[a+1],p[b+1],p[c+1])
  if(l>1.68||u<-.01)continue
  if(d.washroom){
   const x=p[a],z=p[a+2]
   // The first leaf in each bank is handled by live door collisions.
   if(d.detail?.startsWith('leaf')&&(d.part==='wc-men'?x<17.84:z<1.03))continue
   if(d.detail==='accessories'&&x>22.865&&z>6.4&&l<2.085)continue
   if(d.detail==='building'&&oldUtilityPanel(x,l,z))continue
  }
  const ax=(p[a]-x0)*scale,bx=(p[b]-x0)*scale,cx=(p[c]-x0)*scale
  const Z=j=>((d.detail==='building'?serviceEdge(p[j+2]):p[j+2])-z0)*scale
  const az=Z(a),bz=Z(b),cz=Z(c)
  // Cross sections catch thin walls, furniture, columns and guard rails.
  for(const y of (d.east?[1.25,1.58]:[.86,1.2,1.58])){
   if(l>y||u<=y)continue
   let X,Y
   function edge(A,B,x,z,r,s){
    if((p[A+1]>y)===(p[B+1]>y))return
    const t=(y-p[A+1])/(p[B+1]-p[A+1]),xx=x+(r-x)*t,zz=z+(s-z)*t
    if(X===undefined){X=xx;Y=zz;return}
    const steps=Math.ceil(Math.hypot(X-xx,Y-zz)*1.3)||1
    for(let i=0;i<=steps;i++)cells[Math.floor(X+(xx-X)*i/steps)+w*Math.floor(Y+(zz-Y)*i/steps)]=255
   }
   edge(a,b,ax,az,bx,bz);edge(b,c,bx,bz,cx,cz);edge(c,a,cx,cz,ax,az)
  }
  if(u-l>.003||u>(d.east?1.06:.7))continue
  const level=Math.max(1,Math.round(u*100)+1)
  const det=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz)
  if(Math.abs(det)<.00001)continue
  const right=Math.max(ax,bx,cx),bottom=Math.max(az,bz,cz)
  for(let z=Math.floor(Math.min(az,bz,cz));z<=bottom;z++)
   for(let x=Math.floor(Math.min(ax,bx,cx));x<=right;x++){
    const f=((bz-cz)*(x+.5-cx)+(cx-bx)*(z+.5-cz))/det,g=((cz-az)*(x+.5-cx)+(ax-cx)*(z+.5-cz))/det
    if(f>=-1e-6&&g>=-1e-6&&f+g<=1.000001)cells[x+z*w]=Math.max(cells[x+z*w],level)
   }
 }
}
;(async()=>{
 for(const name of ['grounds','shrine','passage','gate09','washrooms','pavilion','ceremony','tiju','storage']){
  for(const item of await read(name,true))bake(item)
 }
 for(const item of await objects('exterior'))bake(item)
 for(const item of await require('../grounds/gate-proofs.cjs').objects(true))bake(item)
 for(const m of require('../grounds/east.cjs').build().children){
  if(['base','khru'].includes(m.userData.part))bake({p:m.geometry.attributes.position.array,idx:m.geometry.index.array,d:{east:true}})
 }
 const floor=require('../pavilion/court.cjs').build()
 bake({p:floor.attributes.position.array,idx:floor.index.array})
 for(const [key,[x,,z]] of Object.entries(location)){
  const r=key.startsWith('lion')?.32:key==='middle'?.59:.48
  for(let i=0;i<cells.length;i++)if(Math.hypot(x0+(i%w+.5)/scale-x,z0+(Math.floor(i/w)+.5)/scale-z)<r)cells[i]=255
 }
 // Bridge sub-cell seams where the pavilion platforms meet their top treads.
 for(let i=0;i<cells.length;i++){
  if(cells[i]!==14)continue
  for(const d of [1,w])if(cells[i-d]>=64&&cells[i-d]<=66&&cells[i+d]>=64&&cells[i+d]<=66)cells[i]=65
 }
 for(const [left,back,right,front] of [...require('./dining.cjs').build().userData.obstacles,...require('./cabinets.cjs').obstacles,...require('../doors/meeting.cjs').rackBounds]){
  for(let z=Math.floor((back-z0)*scale);z<(front-z0)*scale;z++)
   for(let x=Math.floor((left-x0)*scale);x<(right-x0)*scale;x++)cells[x+w*z]=255
 }
 // The GLB used by static previews has closed shutters and end walls.
 // Only the clear spans are dynamic. Preserve the fixed jambs and fence.
 const {placement}=require('../ceremony/scene.cjs')
 const {depth,setback}=require('../doors/shutter.cjs')
 for(const side of [-1,1]){
  const length=depth((side+1)/2),z=placement[2]-side*7.48
  const x=placement[0]-6.32-length/2
  for(let j=0;j<h;j++){
   if(Math.abs(z0+(j+.5)/scale-z)>.14)continue
   for(let i=0;i<w;i++){
    if(Math.abs(x0+(i+.5)/scale-x)<length/2-setback-.05)cells[j*w+i]=1
   }
  }
 }
 // Fill the entire closed shrine footprint, including its roofed centre.
 const [cx,cz]=require('../grounds/east.cjs').centre
 const {core}=require('../grounds/khru.cjs')
 for(let j=Math.floor((cz-core-z0)*scale);j<(cz+core-z0)*scale;j++)
  for(let i=Math.floor((cx-core-x0)*scale);i<(cx+core-x0)*scale;i++)cells[j*w+i]=255
 const data=zlib.gzipSync(cells,{level:9}).toString('base64')
 fs.writeFileSync('walk/terrain.json',JSON.stringify({scale,w,h,x0,z0,data})+'\n')
 console.log(data.length)
})()
