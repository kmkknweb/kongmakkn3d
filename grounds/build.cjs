// Site axes in metres. Continue the front court's metre grid to the west
// boundary and to the skew back wall. Clip whole tiles, including the corners.
const T=require('three')
const {art,add,layer,save}=require('../pavilion/studio.cjs')
const {stones}=require('../pavilion/paint.cjs')
const {back,rear,fence}=require('../west/roof.cjs')
const street=46.096+8,join=street-24,east=29
const lerp=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t]
function clip(poly,dist){
 const out=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],p=dist(...a),q=dist(...b)
  if(p>=0)out.push(a)
  if(p*q<0)out.push(lerp(a,b,p/(p-q)))
 }
 return out
}
function face(points,paint,uv){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
 const ii=[]
 for(let i=2;i<points.length;i++)ii.push(0,i-1,i)
 g.setIndex(ii)
 add(g,paint)
}
const at=(p,h)=>p.map(([x,z])=>[x,h,z])
function slab(outline){
 face(at(outline,-.002),'b8a58f')
 face(at([...outline].reverse(),-.1205),'ad9783')
 for(let j=0;j<outline.length;j++){
  const a=outline[j],b=outline[(j+1)%outline.length]
  // No vertical face through the existing court at either shared edge.
  if((a[1]===join+2&&b[1]===join+2)||(a[0]===0&&b[0]===0)||(a[1]===join&&b[1]===join))continue
  face([...at([b,a],-.002),...at([a,b],-.1205)],'b8a58f')
 }
}
async function build(){
 layer('paving')
 await art([['stone',null,270,239]],{stone:stones('#dbccae')},288)
 const nw=[fence(rear),rear],sw=[fence(street),street]
 const bend=[fence(join),join]
 slab([nw,bend,[0,join],[0,back(0)]])
 layer('court-extension')
 const turn=join+2,corner=[fence(turn),turn]
 slab([bend,corner,[0,turn],[0,join]])
 slab([corner,sw,[0,street],[0,turn]])
 layer('paving')
 slab([[0,back(0)],[0,join],[east,join],[east,back(east)]])
 for(let x=Math.floor(sw[0]);x<east;x++){
  for(let z=street-60;z<(x<0?street:join)-.01;z++){
   // The raised hall already covers this strip, except the recessed doorways.
   if(x>=0 && z+1<28.6 && (z>10.5||z+1<8||x>0&&x<27))continue
   layer(z>=join-.01?'court-extension':'paving')
   const l=x+.002,r=x+.998,a=z+.002,b=z+.998
   let p=clip([[l,a],[l,b],[r,b],[r,a]],(u,v)=>u-fence(v))
   p=clip(p,(u,v)=>v-back(u))
   if(p.length>=3)face(at(p,0),'stone',p.map(([u,v])=>[(u-l)/.996,(v-a)/.996]))
  }
 }
 // Return the terracotta perimeter line along the angled fence.
 for(let [a,b] of [[.20,.36],[.415,.444]]){
  const z=street-a
  layer('paving')
  face(at([[fence(rear+1)+a,rear+1],[fence(join)+a,join],[fence(join)+b,join],[fence(rear+1)+b,rear+1]],.004),'9f5f4e')
  layer('court-extension')
  face(at([[fence(join)+a,join],[fence(turn)+a,turn],[fence(turn)+b,turn],[fence(join)+b,join]],.004),'9f5f4e')
  const band=[[fence(turn)+a,turn],[fence(z)+a,z],[0,z],[0,street-b],[fence(street-b)+b,street-b],[fence(turn)+b,turn]]
  for(const ids of [[0,1,4,5],[1,2,3,4]])face(at(ids.map(i=>band[i]),.004),'9f5f4e')
 }
 save('dist/grounds.glb','M5.7.7')
}
build()
