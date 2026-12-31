// Build small, self-contained GLBs for the interactive overview. Keep node
// order, pivots, material IDs and per-part extras identical to the detail files.
const fs=require('node:fs'),zlib=require('node:zlib'),sharp=require('sharp')
const {MeshoptSimplifier:opt}=require('meshoptimizer')
const types={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}
async function build(name){
 const raw=fs.readFileSync('dist/'+name+'.glb'),end=20+raw.readUInt32LE(12)
 const src=JSON.parse(raw.toString('utf8',20,end))
 const doc=structuredClone(src)
 doc.accessors=[];doc.bufferViews=[]
 const chunks=[]
 let bytes=0,faces=0
 function append(b,stride){
  const i=doc.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:b.length,byteStride:stride})-1
  chunks.push(b,Buffer.alloc((-b.length)&3))
  bytes+=(b.length+3)&~3
  return i
 }
 function read(i){
  const a=src.accessors[i],v=src.bufferViews[a.bufferView],C=types[a.componentType]
  const dim=a.type==='SCALAR'?1:Number(a.type.at(-1))
  const stride=v.byteStride?v.byteStride/C.BYTES_PER_ELEMENT:dim
  const data=new C(raw.buffer,raw.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),(a.count-1)*stride+dim)
  return {a,dim,stride,data}
 }
 function write(data,dim,componentType,normalized,bounds={}){
  const size=data.BYTES_PER_ELEMENT*dim,pad=dim===1?0:(-size)&3
  const buf=Buffer.from(data.buffer,data.byteOffset,data.byteLength)
  let dst=buf
  if(pad){
   dst=Buffer.alloc((size+pad)*data.length/dim)
   for(let j=0;j<data.length/dim;j++)buf.copy(dst,j*(size+pad),j*size,(j+1)*size)
  }
  return doc.accessors.push({bufferView:append(dst,pad?size+pad:undefined),type:dim===1?'SCALAR':'VEC'+dim,count:data.length/dim,componentType,normalized,...bounds})-1
 }
 for(const [i,mesh] of doc.meshes.entries())for(const p of mesh.primitives){
  let idx=Uint32Array.from(read(p.indices).data)
  const pos=read(p.attributes.POSITION)
  const hall=name==='ceremony'
  const keep=hall&&(/^(store|bouquet)/.test(mesh.name)||idx.length<25000)||name==='washrooms'||name==='grounds'||name==='west'||name==='shrine'&&i===src.nodes[354].mesh
  if(!keep&&idx.length>900){
   const limit=Math.max(450,Math.floor(idx.length*(hall ? .065 : .026))*3)
   const [reduced]=opt.simplify(idx,pos.data,pos.stride,limit,hall ? .005 : .026,['Permissive','Prune'])
   if(reduced.length)idx=reduced
  }
  faces+=idx.length/3
  const [map,count]=opt.compactMesh(idx)
  p.indices=write(count<65535?Uint16Array.from(idx):idx,1,count<65535?5123:5125)
  for(const [key,id] of Object.entries(p.attributes)){
   const {a,dim,stride,data}=read(id)
   const normal=key==='NORMAL'
   const out=new (normal?Int8Array:data.constructor)(count*dim)
   const scale=a.normalized?(a.componentType===5122?32767:127):1
   for(let j=0;j<map.length;j++)if(map[j]<count)for(let k=0;k<dim;k++){
    const val=data[j*stride+k]
    out[map[j]*dim+k]=normal?Math.round(127*val/scale):key==='POSITION'&&!keep?Math.round(val*2000)/2000:val
   }
   const bounds={}
   if(key==='POSITION'){
    bounds.min=[Infinity,Infinity,Infinity];bounds.max=[-Infinity,-Infinity,-Infinity]
    for(let j=0;j<out.length;j++){const k=j%3;bounds.min[k]=Math.min(out[j],bounds.min[k]);bounds.max[k]=Math.max(out[j],bounds.max[k])}
   }
   p.attributes[key]=write(out,dim,normal?5120:a.componentType,normal||a.normalized,bounds)
  }
 }
 for(const im of doc.images||[]){
  const v=src.bufferViews[im.bufferView]
  const data=im.uri?'dist/'+im.uri:raw.subarray(end+8+(v.byteOffset||0),end+8+(v.byteOffset||0)+v.byteLength)
  if(name==='ceremony')await sharp(data).webp({quality:85,smartSubsample:true}).toFile('dist/ceremony-art-590.webp')
  const size=name==='shrine'?480:name==='ceremony'?1280:768
  const img=sharp(data).resize(size,size,{fit:'inside',withoutEnlargement:true})
  const alpha=(await img.metadata()).hasAlpha
  const jpeg=await (alpha?img.png({palette:true}):img.jpeg({quality:75})).toBuffer()
  im.mimeType=alpha?'image/png':'image/jpeg';im.bufferView=append(jpeg);delete im.uri
 }
 for(const k of ['extensionsUsed','extensionsRequired'])doc[k]=[...new Set([...(doc[k]||[]),'KHR_mesh_quantization'])]
 doc.buffers=[{byteLength:bytes}]
 const json=Buffer.from(JSON.stringify(doc)),len=(json.length+3)&~3
 const result=Buffer.concat([Buffer.from(new Uint32Array([0x46546c67,2,28+len+bytes,len,0x4e4f534a]).buffer),json,Buffer.alloc(len-json.length,32),Buffer.from(new Uint32Array([bytes,0x004e4942]).buffer),...chunks])
 const packed=zlib.gzipSync(result,{level:9})
 console.log(name,faces,packed.length)
 fs.writeFileSync('dist/'+name+'-lite.bin',packed)
}
async function main(){
 await opt.ready
 const targets=process.argv.slice(2)
 for(const file of fs.readdirSync('dist').filter(s=>s.endsWith('.glb'))){
  const name=file.slice(0,-4)
  if(!targets.length||targets.includes(name))await build(name)
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
