// Render fallback stills for devices without WebGL.
const sharp=require('sharp'),T=require('three'),fs=require('fs'),{views}=require('../views.json')
const base='dist/',vec=(...p)=>new T.Vector3(...p)
const court=require('./court.cjs')
const censers=require('./censers.cjs')
const wash=require('../washrooms/scene.cjs')
const gate09=require('../gate09/scene.cjs')
const isGate=key=>key.startsWith('gate09')||key.startsWith('east')
const passage=require('../passage/scene.cjs')
const tiju=require('../tiju/scene.cjs')
const ceremony=require('../ceremony/scene.cjs')
async function read(name,combined=false,base="dist/"){
 const b=name==='storage'&&base==='dist/'?
  require('node:zlib').gunzipSync(fs.readFileSync(base+'storage-584.bin')):
  fs.readFileSync(base+name+'.glb')
 const l=b.readUInt32LE(12),g=JSON.parse(b.toString('utf8',20,20+l))
 const images=[]
 for(let im of g.images||[]){
  let src
  if(im.uri)src=base+im.uri
  else{let v=g.bufferViews[im.bufferView];src=b.subarray(28+l+v.byteOffset,28+l+v.byteOffset+v.byteLength)}
  images.push(await sharp(src).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true}))
 }
 const readAcc=i=>{
  if(i===undefined)return null
  let a=g.accessors[i],v=g.bufferViews[a.bufferView],C=[Int8Array,Uint8Array,Int16Array,Uint16Array,null,Uint32Array,Float32Array][a.componentType-5120]
  let n=({VEC2:2,VEC3:3,VEC4:4,SCALAR:1})[a.type],stride=v.byteStride/C.BYTES_PER_ELEMENT||n
  let data=new C(b.buffer,b.byteOffset+l+28+(v.byteOffset||0)+(a.byteOffset||0),(a.count-1)*stride+n)
  if(!a.normalized&&stride===n)return data
  let out=new Float32Array(a.count*n),div=a.normalized?({5120:127,5121:255,5122:32767,5123:65535})[a.componentType]:1
  for(let j=0;j<a.count;j++)for(let k=0;k<n;k++)out[j*n+k]=data[j*stride+k]/div
  return out
 }
 return g.nodes.flatMap((node,i)=>{
  if(name==='shrine'&&wash.replaced(i))return []
  if(node.mesh==null)return []
  // Use the same wall openings for room previews. The walk grid keeps
  // the original continuous obstacle along the fixed glazing.
  if(name==='shrine'&&!combined){
   const g=require('../doors/meeting.cjs').wall(i)
   if(g){
    const a=g.attributes.position,n=g.attributes.normal,colors=new Float32Array(a.array.length)
    const c=new T.Color(0xf2e4d2).toArray()
    for(let j=0;j<a.count;j++){
     const light=.86+.12*n.getY(j)+.035*n.getX(j)
     for(let k=0;k<3;k++)colors[3*j+k]=(c[k]*light)**.4545
    }
    return [{p:a.array,colors,idx:g.index?.array??Uint32Array.from({length:a.count},(_,k)=>k),d:node.extras||{}}]
   }
  }
  let tr=new T.Matrix4().compose(vec(...(node.translation||[0,0,0])),new T.Quaternion(...(node.rotation||[0,0,0,1])),vec(...(node.scale||[1,1,1])))
  if(node.matrix)tr.fromArray(node.matrix)
  if(name==='ceremony'&&combined)tr.premultiply(new T.Matrix4().makeRotationY(Math.PI/2).setPosition(...ceremony.placement))
  if(name==='passage'){
   const s=node.extras.part[0]==='L'?-1:1
   tr.makeRotationY(passage.turn(s)).setPosition(...passage.placement(s))
  }
  if(name==='tiju'&&combined)tr.setPosition(...tiju.placement)
  if(name==='pavilion')tr.setPosition(14.5,0,46.096)
  return g.meshes[node.mesh].primitives.map(m=>{
   let mat=g.materials[m.material].pbrMetallicRoughness,a=m.attributes
   let pos=readAcc(a.POSITION),norm=readAcc(a.NORMAL),col=readAcc(a.COLOR_0),uv=readAcc(a.TEXCOORD_0),idx=readAcc(m.indices)
   let tx=mat.baseColorTexture?images[g.textures[mat.baseColorTexture.index].source]:null
   let p=new Float32Array(pos.length),colors=new Float32Array(pos.length),v=vec(),rgb=mat.baseColorFactor||[1,1,1,1],nm=new T.Matrix3().getNormalMatrix(tr)
   for(let j=0;j<p.length;j+=3){
    v.fromArray(pos,j).applyMatrix4(tr).toArray(p,j)
    if(norm)v.fromArray(norm,j).applyMatrix3(nm).normalize()
    else v.set(0,1,0)
    let light=.53+.1*v.y+.54*Math.max(0,-.25*v.x+.702*v.y+.67*v.z)+.12*Math.max(0,.82*v.x+.47*v.y-.5*v.z)
    for(let k=0;k<3;k++)colors[j+k]=Math.pow(light*rgb[k]*(col?col[j/3*(col.length*3/p.length)+k]:1),.4545)
   }
   if(name==='shrine'&&node.extras?.zone==='roof')gate09.fitReturn(p)
   return {p,colors,uv,tx,idx,d:name==='shrine'&&i>=55&&i<=60?{oldWall:true}:name==='washrooms'?{...node.extras,washroom:true}:node.extras||{}}
  })
 })
}
function render(objects,view,out,base="dist/"){
 if(process.env.NIGHT_PROOF){
  view={...view,dusk:true}
  out=view.key+'-night-606.webp'
 }
 const near=(view.key.startsWith('door-')||isGate(view.key)||passage.isPassage(view.key))?Math.hypot(...view.cam.slice(0,3))-.1:Infinity
 const irradiance=view.dusk&&require('./night-proof.cjs')(view.key)
 const night=view.key.endsWith('-night')
 const lamp=views.find(v=>v.key==='pole-lamp').cam
 const center=vec(lamp[7],10.327,lamp[3])
 let [i,j,k,z,h,w,d,x]=view.cam
 const perspective=['fence-main','fence-inside','fence-inner-left','fence-inner-right','fence-eaves','fence-khru','lights','sanctuary','altar','outlook','wc-men-aisle','wc-women-aisle','wc-accessible-aisle'].includes(view.key)
 const radius=Math.hypot(i,j,k)
 let W=Math.round(2150*w/Math.max(w,d)),H=Math.round(2150*d/Math.max(w,d)),scale=W/w
 let ez=vec(i,j,k).normalize(),ex=vec().crossVectors(vec(0,1,0),ez).normalize(),ey=vec().crossVectors(ez,ex)
 let bitmap=Buffer.alloc(W*H*4),depth=new Float32Array(W*H).fill(-999)
 const delta=center.clone().sub(vec(x,h,z))
 const cp=[W/2+delta.dot(ex)*scale,H/2-delta.dot(ey)*scale]
 for(let {p,colors,uv,tx,idx,d:props} of objects){
  const glass=props.lamp==='lampGlass'||props.opacity<1,bulb=props.lamp==='lampBulb'
  if(night){
   const tint=new Float32Array(colors)
   for(let n=0;n<p.length;n+=3){
    let r2=(p[n]-center.x)**2+(p[n+1]-center.y)**2+(p[n+2]-center.z)**2
    const light=.008/(.002+r2)
    for(let c=0;c<3;c++)tint[n+c]=bulb?[1,.94,.68][c]:colors[n+c]*Math.sqrt([.13,.18,.32][c]+light*[1,.55,.19][c])
   }
   colors=tint
  }
  let part=props.part,key=view.key
  if(part==='court'&&!props.surface)continue
  if(props.washroom&&!wash.visible(key,props))continue
  if(part==='court-extension'&&!ceremony.shared(key)&&!['lights','plaza','outlook'].includes(key))continue
  if(!gate09.visible(key,part))continue
  if(key.startsWith('tiju')&&!tiju.visible(key,part))continue
  if(part==='lintel'&&!(view.mask&1))continue
  if(key.startsWith('ceremony')&&!ceremony.visible(key,part))continue
  if(ceremony.layerFor(part)==='roof'&&!(view.mask&4))continue
  if(ceremony.layerFor(part)==='beams'&&!(view.mask&1))continue
  if(((props.zone==='roof'||part==='roof')&&!(view.mask&4))||((props.ceiling||part==='ceiling')&&!(view.mask&2))||((props.beams||part==='beams')&&!(view.mask&1)))continue
  if(['gable','gable-left','gable-right','shrine-side','crest','paint','altar-table','incense-table'].includes(key)&&part==='mast')continue
  if(key.startsWith('corner-')&&part==='mast')continue
  if(key==='paint'&&['mast','base','court','columns','offerings'].includes(part))continue
  if(key.includes('pole')&&part!=='mast'&&part!=='court')continue
  // The courtyard surface is a single quad extending behind the new eye point.
  // Trim its far pair of vertices and UVs to a plane just ahead of the camera.
  if(key==='outlook'&&props.surface){
   p=p.slice();uv=uv.slice()
   for(const n of [0,3]){
    const a=n===0?1:2
    const cut=z+k+.25,ratio=(cut-p[3*a+2])/(p[3*n+2]-p[3*a+2])
    p[3*n+2]=cut
    uv[2*n+1]=uv[2*a+1]+ratio*(uv[2*n+1]-uv[2*a+1])
   }
  }
  if(key==='lights'&&props.surface){
   p=p.slice();uv=uv.slice()
   for(const n of [1,2]){
    const a=n===1?0:3
    const cut=z+k-.25,ratio=(cut-p[3*a+2])/(p[3*n+2]-p[3*a+2])
    p[3*n+2]=cut
    uv[2*n+1]=uv[2*a+1]+ratio*(uv[2*n+1]-uv[2*a+1])
   }
  }
  let a=new Float32Array(p.length)
  for(let n=0;n<p.length;n+=3){
   let u=p[n]-x,v=p[n+1]-h,t=p[n+2]-z
   const depthAlongView=u*ez.x+v*ez.y+t*ez.z
   const ratio=perspective?radius/(radius-depthAlongView):1
   a[n]=(u*ex.x+t*ex.z)*scale*ratio+W/2
   a[n+1]=H/2-(u*ey.x+v*ey.y+t*ey.z)*scale*ratio
   a[n+2]=perspective?ratio:depthAlongView
  }
  let tex=tx?.data,tw=tx?.info.width,th=tx?.info.height
  for(let n=0;n<idx.length;n+=3){
   let A=idx[n]*3,B=idx[n+1]*3,C=idx[n+2]*3
   if(perspective&&Math.min(a[A+2],a[B+2],a[C+2])<=0)continue
   let ax=a[A],ay=a[A+1],bx=a[B],by=a[B+1],cx=a[C],cy=a[C+1]
   let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.max(ax,bx,cx))
   if(x0>x1)continue
   let y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.max(ay,by,cy))
   let det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(y0>y1||Math.abs(det)<.00001)continue
   for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){
    let f=((by-cy)*(X-cx)+(cx-bx)*(Y-cy))/det
    if(f<-.00001)continue
    let g=((cy-ay)*(X-cx)+(ax-cx)*(Y-cy))/det,t=1-f-g
    if(g<-.00001||t<-.00001)continue
    let o=Y*W+X,z0=f*a[A+2]+g*a[B+2]+t*a[C+2]
    if(z0>near||z0<depth[o])continue
    if(perspective){f*=a[A+2]/z0;g*=a[B+2]/z0;t*=a[C+2]/z0}
    if(glass){
     const opacity=props.opacity??.12,alpha=bitmap[o*4+3]/255,next=alpha*(1-opacity)+opacity
     for(let q=0;q<3;q++)bitmap[o*4+q]=Math.min(255,(bitmap[o*4+q]*alpha*(1-opacity)+255*opacity*colors[A+q])/next)
     bitmap[o*4+3]=Math.round(next*255)
     continue
    }
    depth[o]=z0
    let ptr=0
    if(tex){
     let U=2*A/3,V=2*B/3,Q=2*C/3
     let xx=(f*uv[U]+g*uv[V]+t*uv[Q])*(tw-1),yy=(f*uv[U+1]+g*uv[V+1]+t*uv[Q+1])*(th-1)
     ptr=((yy|0)*tw+(xx|0))*3
    }
    if(irradiance){
     const light=irradiance(f*p[A]+g*p[B]+t*p[C],f*p[A+1]+g*p[B+1]+t*p[C+1],f*p[A+2]+g*p[B+2]+t*p[C+2])
     for(let q=0;q<3;q++){
      const base=(tex?tex[ptr+q]:255)*(f*colors[A+q]+g*colors[B+q]+t*colors[C+q])
      bitmap[o*4+q]=Math.min(255,Math.hypot(base*light[q],Math.sqrt(light[3])*[255,100,36][q]))
     }
    }else for(let q=0;q<3;q++)bitmap[o*4+q]=Math.min(255,(tex?tex[ptr+q]:255)*(f*colors[A+q]+g*colors[B+q]+t*colors[C+q]))
    bitmap[o*4+3]=255
   }
  }
 }
 if(night){
  const r=scale*.195
  for(let y=Math.max(0,Math.floor(cp[1]-r));y<Math.min(H,cp[1]+r);y++)
   for(let x=Math.max(0,Math.floor(cp[0]-r));x<Math.min(W,cp[0]+r);x++){
    const t=Math.hypot(x-cp[0],y-cp[1])/r
    if(t>=1)continue
    const o=4*(y*W+x),a=bitmap[o+3]/255,g=.85*(Math.exp(-4*t)-.018)
    for(let c=0;c<3;c++)bitmap[o+c]=Math.min(255,(bitmap[o+c]*a+g*[255,156,33][c])/Math.min(1,a+g))
    bitmap[o+3]=Math.min(255,255*(a+g))
   }
 }
 if(['sanctuary','altar','outlook','interior'].includes(view.key)&&(view.dusk||view.key!=='interior')){
  return sharp(bitmap,{raw:{width:W,height:H,channels:4}}).resize(Math.round(W*.46)).webp({quality:79}).toFile(base+out)
 }
 if(view.dusk||['lights','plaza'].includes(view.key)){
  return sharp(bitmap,{raw:{width:W,height:H,channels:4}}).resize(Math.round(W*.59)).webp({quality:84}).toFile(base+out)
 }
 if(view.photo?.endsWith('-593.webp')){
  return sharp(bitmap,{raw:{width:W,height:H,channels:4}}).resize(Math.round(W*(view.key==='entrance'?.66:.433))).webp({quality:81}).toFile(base+out)
 }
 if(view.photo?.endsWith('-591.webp')||court.overview(view.key)||['site','court','exterior'].includes(view.key)){
  const scale=court.overview(view.key)&&['floor-plan','floor-full'].includes(view.key)?.70:.5
  return sharp(bitmap,{raw:{width:W,height:H,channels:4}}).resize(Math.round(W*scale)).webp({quality:court.overview(view.key)?84:80}).toFile(base+out)
 }
 return sharp(bitmap,{raw:{width:W,height:H,channels:4}}).resize(Math.round(W*(near===Infinity ? .68 : .53))).webp({quality:near===Infinity?90:86}).toFile(base+out)
}
// Rasterize the same indexed, vertex-coloured meshes as the live viewer.
function vessels(kind){
 return censers.build(kind,true).children.map(m=>{
  const {position,normal,color}=m.geometry.attributes
  const p=position.array.slice(),colors=color.array.slice()
  for(let i=0;i<p.length;i+=3){
   p[i]+=m.position.x;p[i+1]+=m.position.y;p[i+2]+=m.position.z
   const x=normal.array[i],y=normal.array[i+1],z=normal.array[i+2]
   const light=.42+.15*y+.69*Math.max(0,-.44*x+.59*y+.67*z)+.24*Math.max(0,.87*x+.39*y-.3*z)
   const gloss=.35*Math.pow(Math.max(0,-.29*x+.47*y+.83*z),24)
   for(let j=i;j<i+3;j++)colors[j]=Math.pow(light*colors[j]+gloss,.4545)
  }
  return {p,colors,idx:m.geometry.index.array,d:{part:m.name}}
 })
}
async function surface(stairs){
 const g=court.build(stairs)
 const tx=await sharp(base+court.tex).removeAlpha().raw().toBuffer({resolveWithObject:true})
 return {p:g.attributes.position.array,uv:g.attributes.uv.array,colors:new Float32Array(g.attributes.position.array.length).fill(1),idx:g.index.array,tx,d:{part:'court',surface:true}}
}
async function main(){
 const castings={}
 let fencing
 let pavilion,hall,local,world,shrine06,marble
 for(let key of process.argv.slice(2)){
  let view=views.find(v=>v.key===key)
  if(key==='entrance'||view?.photo.endsWith('-593.webp')){
   await render(await require('../entrance/proofs.cjs').objects(key),view,view.photo)
   continue
  }
  const focusedGate=key.startsWith('fence-')||['plaza','lights','outlook'].includes(key)
  if(focusedGate)key='exterior'
  if(key==='rear-yard'||view?.photo.endsWith('-591.webp')||court.overview(key)||['site','court','exterior','east-plan','khru-yen','east-store'].includes(key)){
   const items=await require('../entrance/proofs.cjs').objects(key)
   const atHall=key==='rear-yard'||censers.isStone(key)&&!censers.detail(key)||['street','site','exterior','east-plan','khru-yen','east-store','floor-plan','floor-steps'].includes(key)
   marble??=await surface(true)
   items.push(atHall?marble:{...marble,idx:marble.idx.subarray(0,6)})
   for(const kind of ['lions','gold'])if(censers.show(key,kind))items.push(...(castings[kind]??=vessels(kind)))
   if(!court.floorOnly(key)&&!censers.detail(key)&&!censers.isStone(key)&&key!=='floor-steps'){
    pavilion??=await read('pavilion')
    items.push(...pavilion)
   }
   if(atHall){
    hall??=[...await read('shrine'),...await read('washrooms'),...await read('passage'),...await read('west'),...await read('gate09'),...await read('grounds')]
    items.push(...hall.filter(m=>!m.d.closeOffset&&!m.d.oldWall&&!m.d.oldPassage))
   }
   if(ceremony.shared(key)){
    world??=[...await read('ceremony',true),...await read('tiju',true)]
    items.push(...world)
    if(!atHall)items.push(...await read('grounds'))
   }
   if(require('../grounds/east.cjs').active(key))items.push(...await require('../grounds/east-proofs.cjs').objects())
   if(require('../grounds/gates.cjs').active(key))items.push(...(fencing??=await require('../grounds/gate-proofs.cjs').objects()))
   if(key==='exterior'&&!focusedGate&&!process.env.NIGHT_PROOF){
    for(const mask of [7,3,2,1,0])await render(items,{...view,mask},'exterior-'+mask+'-605.webp')
   }else await render(items,view,view.photo)
   console.log(key)
   continue
  }
  if(key==='wc-roof'){
   view={...views.find(v=>v.key==='restrooms'),mask:7,key:'building',photo:'wc-roof-578.webp'}
   key=view.key
  }
  if(wash.focus(key)){
   await render(await read('washrooms'),view,view.photo)
   console.log(key)
   continue
  }
  if(key==='restrooms'||key.startsWith('door-')){
   await require('../doors/proofs.cjs').renderRooms([view])
   continue
  }
  if(isGate(key)||key==='sanctuary'||key==='altar'||key==='interior'||key==='building'||key==='top'||key==='plan'||passage.isPassage(key)){
   hall??=[...await read('shrine'),...await read('washrooms'),...await read('passage'),...await read('west'),...await read('gate09'),...await read('grounds')]
   if(key==='interior'&&!process.env.NIGHT_PROOF){
    for(const mask of [7,3,2,1,0])await render(hall,{...view,mask},'hall'+mask+'-578.webp')
   }else await render(hall,view,view.photo)
   console.log(key)
   continue
  }
  if(key.startsWith('tiju')){
   shrine06??=await read('tiju')
   await render(shrine06,view,view.photo)
   console.log(key)
   continue
  }
  pavilion??=await read('pavilion')
  marble??=await surface(true)
  const scene=court.drawn(key)?[...pavilion,{...marble,idx:marble.idx.subarray(0,6)}]:pavilion
  if(key.startsWith('ceremony')){
   local??=await read('ceremony')
   await render(local,view,view.photo)
  }else if(ceremony.shared(key)){
   world??=[...await read('ceremony',true),...await read('tiju',true)]
   hall??=[...await read('shrine'),...await read('washrooms'),...await read('passage'),...await read('west'),...await read('gate09'),...await read('grounds')]
   await render([...hall,...scene,...world],view,view.photo)
  }else await render(scene,view,view.photo)
   console.log(key)
 }
}
if(require.main===module)main()
module.exports={read,render}
