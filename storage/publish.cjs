// Run after build.cjs and proofs.cjs with the same STORE_BUILD directory.
const fs=require('node:fs'),zlib=require('node:zlib'),sharp=require('sharp')
const source=process.env.STORE_BUILD
async function publish(){
 const model=fs.readFileSync(source+'/storage.glb')
 const file=zlib.gzipSync(model,{level:9})
 fs.writeFileSync('dist/storage-584.bin',file)
 for(const name of ['store1-plan','store2-plan','store1-angle','store2-angle','stores-plan']){
  await sharp(source+'/'+name+'.webp').resize(960,960,{fit:'inside'}).webp({quality:84}).toFile('dist/'+name+'-584.webp')
 }
}
publish()
