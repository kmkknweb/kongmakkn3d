// Site frame: +Z towards street, +X to the right looking in. All units in metres.
const T=require('three'),sharp=require('sharp'),fs=require('fs')
const {PI,sin,cos,sqrt,pow}=Math, tau=PI*2
const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),Z=V(0,0,1)
const parts=new Map(), swatches={}
let size=2048,part, atlas={},sheet,lanternPaper
function layer(name){
 part=name
}
function add(g,paint,at=[0,0,0],rot=[0,0,0]){
 let tex=atlas[paint],lamp=paint==='parents'||paint==='peace',key=part+(lamp?'_lantern':tex?'_art':'')
 if(!parts.has(key))parts.set(key,{p:[],n:[],c:[],u:[],i:[],part})
 let {p,n,c,u,i}=parts.get(key),start=p.length/3
 g.rotateX(rot[0]||0);g.rotateY(rot[1]||0);g.rotateZ(rot[2]||0)
 if(!g.attributes.normal)g.computeVertexNormals()
 let a=g.attributes,co=tex?[255,255,255]:(swatches[paint]??=new T.Color('#'+paint).toArray().map(v=>Math.round(255*v)))
 for(let j=0;j<a.position.count;j++){
  p.push(a.position.getX(j)+at[0],a.position.getY(j)+at[1],a.position.getZ(j)+at[2])
  for(let k=0;k<3;k++)n.push(Math.round(a.normal.array[3*j+k]*127))
  if(a.glaze){const k=a.glaze.getX(j);c.push(...co.map(channel=>Math.round(channel*k)))}
  else c.push(...co)
  if(tex){
   let [x,y,w,h]=tex
   u.push(Math.round((x+.6+(w-1.2)*a.uv.getX(j))*65535/size),Math.round((y+.6+(h-1.2)*a.uv.getY(j))*65535/(lamp?1024:size)))
  }
 }
 for(let j=0;j<(g.index?.count||a.position.count);j++)i.push(start+(g.index?g.index.getX(j):j))
}
function box(p,d,c,r){add(new T.BoxGeometry(...d),c,p,r)}
function orb(p,d,c,r,N=12,M=8){add(new T.SphereGeometry(1,N,M).scale(...d),c,p,r)}
function drum(p,rt,rb,h,c,r,N=32){add(new T.CylinderGeometry(rt,rb,h,N),c,p,r)}
function lathe(p,profile,c,N=40){add(new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),N),c,p)}
function rim(p,R,r,c,rot=[PI/2,0,0],N=36){add(new T.TorusGeometry(R,r,6,N),c,p,rot)}
function surface(fn,c,U=1,W=1,uv=(u,v)=>[u,v],reverse=false,shade){
 let points=[],coords=[],indices=[],tones=[]
 for(let j=0;j<=W;j++)for(let k=0;k<=U;k++){
  let u=k/U,v=j/W,a=points.length/3,b=a+U+1
  if(shade)tones.push(shade(u,v))
  points.push(...fn(u,v));coords.push(...uv(u,v))
  if(j<W&&k<U)indices.push(...(reverse?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,b,a+1,b+1]))
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 if(shade)g.setAttribute("glaze",new T.Float32BufferAttribute(tones,1))
 g.setIndex(indices);add(g,c)
}
function path(points,r,c,N=8,steps=3){
 let curve=new T.CatmullRomCurve3(points.map(a=>V(...a))),len=(points.length-1)*steps
 if(typeof r==='number')return add(new T.TubeGeometry(curve,len,r,N,false),c)
 let frames=curve.computeFrenetFrames(len,false)
 surface((u,v)=>{
  let j=Math.round(u*len),q=u*(r.length-1),k=Math.min(r.length-2,Math.floor(q)),rad=r[k]+(r[k+1]-r[k])*(q-k)
  return curve.getPointAt(u).addScaledVector(frames.normals[j],cos(v*tau)*rad).addScaledVector(frames.binormals[j],sin(v*tau)*rad).toArray()
 },c,len,N,undefined,true)
}
// Each mural is mapped by its four survey corners in a 400 by 300 reference frame.
// Pad islands for mobile mip maps. Source photos never ship with the viewer.
async function art(list,extra,dimension=2048,quality=94,cachedSheet=null,packed=false){
 size=dimension
 const heights=new Uint16Array(size).fill(6)
 let pixels=Buffer.alloc(size*size*3,100),shelves=[],bottom=6
 for(let [key,id,w,h,quad] of list.sort((a,b)=>b[3]-a[3])){
  // First fit keeps the other surveyed images at their original resolution.
  let shelf
  if(packed){
   // Keep long, shallow beam textures at full size in the gaps below the murals.
   let y=size,x=6
   for(let left=6;left+w+6<=size;left++){
    if(left>6&&heights[left]===heights[left-1]&&heights[left+w+11]===heights[left+w+10])continue
    let top=0
    for(let k=left;k<left+w+12;k++)top=Math.max(top,heights[k]||6)
    if(top<y){x=left;y=top}
   }
   heights.fill(y+h+12,x,x+w+12)
   shelf={x,y}
  }else shelf=shelves.find(row=>row.x+w+6<=size)
  if(!shelf){shelf={x:6,y:bottom};shelves.push(shelf);bottom+=h+12}
  const {x,y}=shelf
  if(y+h+6>size)throw Error('atlas overflow '+key)
  atlas[key]=[x,y,w,h]
  shelf.x+=w+12
  if(cachedSheet)continue
  let {data,info}=await (id==null?sharp(extra[key]):sharp(process.env.PICTURES+'/'+id+'.jpg')).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
  let [ax,ay,bx,by,cx,cy,dx,dy]=quad||[0,0,400,0,400,300,0,300]
  let a=bx-cx,b=dx-cx,l=ax-bx+cx-dx,d=by-cy,e=dy-cy,m=ay-by+cy-dy
  let g=(l*e-b*m)/(a*e-b*d),f=(a*m-l*d)/(a*e-b*d)
  for(let j=-5;j<h+5;j++)for(let i=-5;i<w+5;i++){
   let s=Math.max(0,Math.min(i,w-1))/(w-1),t=Math.max(0,Math.min(j,h-1))/(h-1),k=1+g*s+f*t
   let col=Math.round((ax+(bx*(1+g)-ax)*s+(dx*(1+f)-ax)*t)/k*(info.width-1)/400)
   let row=Math.round((ay+(by*(1+g)-ay)*s+(dy*(1+f)-ay)*t)/k*(info.height-1)/300)
   let dest=3*((y+j)*size+x+i),src=3*(row*info.width+col)
   for(let v=0;v<3;v++)pixels[dest+v]=data[src+v]
  }
 }
 sheet=cachedSheet||await sharp(pixels,{raw:{width:size,height:size,channels:3}}).jpeg({quality,chromaSubsampling:'4:4:4'}).toBuffer()
 if(size!==2048)return
 lanternPaper=await require('./lanterns.cjs')()
 atlas.parents=[0,0,1024,1024]
 atlas.peace=[1024,0,1024,1024]
 console.log('Paint atlas',bottom-6,sheet.length)
}
function save(target,version="M5.4.5",instances={}){
 let blocks=[],bytes=0
 let d={asset:{version:'2.0',generator:'Khomjiw '+version},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],buffers:[],bufferViews:[],accessors:[],images:[],textures:[{source:0}],materials:[0,1].map(i=>({doubleSided:true,pbrMetallicRoughness:{metallicFactor:.04,roughnessFactor:.73,...(i?{baseColorTexture:{index:0}}:{})}}))}
 function view(b){
  let id=d.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:b.length})-1
  let padding=(4-b.length%4)%4;blocks.push(b,Buffer.alloc(padding));bytes+=b.length+padding;return id
 }
 function data(arr,C,componentType,type,size,normalized=false,bounds=false){
  let a=new C(arr),acc={bufferView:view(Buffer.from(a.buffer)),componentType,count:arr.length/size,type,normalized}
  if(bounds){
   let lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
   a.forEach((v,j)=>{if(!Number.isFinite(v))throw Error('invalid vertex');let i=j%3;lo[i]=Math.min(lo[i],v);hi[i]=Math.max(hi[i],v)})
   acc.min=lo;acc.max=hi
  }
  return d.accessors.push(acc)-1
 }
 if(sheet)d.images.push({mimeType:'image/jpeg',bufferView:view(sheet)})
 else{
  delete d.images
  delete d.textures
  d.materials.length=1
  Object.assign(d.materials[0].pbrMetallicRoughness,{metallicFactor:.19,roughnessFactor:.54})
 }
 if(lanternPaper){
 d.images.push({mimeType:'image/jpeg',bufferView:view(lanternPaper)})
 d.textures.push({source:1})
 d.materials.push({doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.92,baseColorTexture:{index:1}}})
 d.materials.push({doubleSided:true,pbrMetallicRoughness:{metallicFactor:.03,roughnessFactor:.31}})
 }
 const lampMaterials={}
 for(const [key,metal,rough,opacity] of [['lampBrass',.34,.24,1],['lampBulb',0,.26,1],['lampGlass',.03,.09,.15]]){
  lampMaterials[key]=d.materials.push({name:key,doubleSided:true,alphaMode:opacity<1?'BLEND':'OPAQUE',
   pbrMetallicRoughness:{metallicFactor:metal,roughnessFactor:rough,baseColorFactor:[1,1,1,opacity]}})-1
 }
 for(let [name,{p,n,c,u,i,part}] of parts){
  // 4-byte aligned packed vertex records per glTF specification
  let colors=new Uint8Array(c.length/3*4),nn=[]
  for(let j=0;j<c.length;j+=3){colors.set([c[j],c[j+1],c[j+2],255],4*j/3);nn.push(n[j]/127,n[j+1]/127,n[j+2]/127)}
  let attributes={POSITION:data(p,Float32Array,5126,'VEC3',3,false,true),NORMAL:data(nn,Float32Array,5126,'VEC3',3),COLOR_0:data(colors,Uint8Array,5121,'VEC4',4,true)}
  if(u.length)attributes.TEXCOORD_0=data(u,Uint16Array,5123,'VEC2',2,true)
  let small=p.length/3<65536
  let mesh=d.meshes.push({name,primitives:[{attributes,indices:data(i,small?Uint16Array:Uint32Array,small?5123:5125,'SCALAR',1),material:lampMaterials[name]??(name==='roof_corner'?3:name.endsWith('_lantern')?2:u.length?1:0)}]})-1
  if(instances[part]){
   for(const {part:wall,scale,translation,rotation} of instances[part]){
    const node={mesh,name:wall+'_'+name,scale,translation,rotation,extras:{part:wall,detail:part}}
    d.scenes[0].nodes.push(d.nodes.push(node)-1)
   }
  }else if(name==='roof_corner'){
   // Share the geometry and its material, including on mobile.
   for(const s of [-1,1])for(const t of [-1,1]){
    const id='corner-'+(t>0?'gate':'hall')+'-'+(s>0?'right':'left')
    d.scenes[0].nodes.push(d.nodes.push({mesh,name:id,scale:[s,1,t],extras:{part:'roof',corner:id}})-1)
   }
  }else d.scenes[0].nodes.push(d.nodes.push({mesh,name,extras:lampMaterials[name]?{part:"mast",lamp:name}:{part}})-1)
  console.log(name, i.length/3)
 }
 d.buffers=[{byteLength:bytes}]
 let js=Buffer.from(JSON.stringify(d));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)])
 let ints=(...v)=>Buffer.from(Uint32Array.from(v).buffer)
 let file=Buffer.concat([ints(0x46546c67,2,28+js.length+bytes,js.length,0x4E4F534A),js,ints(bytes,0x004E4942),...blocks])
 fs.writeFileSync(target,file);console.log('bytes',file.length)
}
// IMG_1457: the short posts flank the shaft across the court. Turn the
// finished mast -90 degrees about Y, including reliefs, enamel and lamp.
function orientMast(x,z){
 for(const {p,n,part} of parts.values()){
  if(part!=='mast'&&!part.startsWith('lamp'))continue
  for(let j=0;j<p.length;j+=3){
   const dx=p[j]-x,dz=p[j+2]-z,nx=n[j]
   p[j]=x-dz
   p[j+2]=z+dx
   n[j]=-n[j+2]
   n[j+2]=nx
  }
 }
}
module.exports={orientMast,add,layer,box,orb,drum,lathe,rim,surface,path,art,save}
