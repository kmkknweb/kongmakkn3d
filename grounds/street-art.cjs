// Pack the four hand-painted reference sheets in this order:
// gate wings, left bays 1–4, left bays 5–7, between the two gates.
// The runtime and offline renderer share the packed WebP in dist/.
const sharp=require('sharp')
const {muralArt,muralTiles,layout}=require('./street.cjs')
const {width,height,cell,row}=layout
async function pack(files){
 if(files.length!==4)throw Error('Usage: node grounds/street-art.cjs wings.png west-a.png west-b.png middle.png')
 const images=[]
 for(const [index,file] of files.entries()){
  const {width:w,height:h}=await sharp(file).metadata()
  const columns=index===0?2:1,rows=[1,4,3,3][index]
  for(let n=0;n<columns*rows;n++){
   const x=n%columns,y=Math.floor(n/columns),left=Math.round(w*x/columns),top=Math.round(h*y/rows)
   const region={left,top,width:Math.round(w*(x+1)/columns)-left,height:Math.round(h*(y+1)/rows)-top}
   const i=images.length
   const input=await sharp(file).extract(region).resize(cell,index===0?cell:row,{fit:'fill'}).png().toBuffer()
   images.push({input,left:i%2*cell,top:i<2?0:cell+Math.floor((i-2)/2)*row})
  }
 }
 if(images.length!==muralTiles.length+2)throw Error('Missing panel')
 await sharp({create:{width,height,channels:3,background:'#fff9ed'}}).composite(images)
  .webp({quality:80,smartSubsample:true,effort:6}).toFile('dist/'+muralArt)
}
pack(process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1})
