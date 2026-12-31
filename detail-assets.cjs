// Only extract atlases that the full GLBs don't already serve as separate files.
const fs=require('node:fs'),sharp=require('sharp')
async function main(){
 const manifest={}
 for(const name of ['shrine','ceremony','pavilion','passage','gate09','tiju']){
  const b=fs.readFileSync('dist/'+name+'.glb'),end=20+b.readUInt32LE(12)
  const gltf=JSON.parse(b.toString('utf8',20,end))
  const maps=manifest[name]=[]
  for(const [i,im] of gltf.images.entries()){
   let url=im.uri
   if(name==='ceremony')url='ceremony-art-590.webp'
   if(!url){
    const v=gltf.bufferViews[im.bufferView],off=end+8+(v.byteOffset||0)
    url='detail-'+name+'-'+i+'-600.webp'
    await sharp(b.subarray(off,off+v.byteLength)).webp({quality:90,smartSubsample:true}).toFile('dist/'+url)
   }
   const {width,height}=await sharp('dist/'+url).metadata()
   maps.push({url,width,height})
  }
 }
 const url=require('./pavilion/court.cjs').tex,{width,height}=await sharp('dist/'+url).metadata()
 manifest.court=[{url,width,height}]
 fs.writeFileSync('detail-maps.json',JSON.stringify(manifest,null,1)+'\n')
}
main().catch(e=>{console.error(e);process.exitCode=1})
