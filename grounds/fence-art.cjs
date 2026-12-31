// A small UV sheet reusing paintings already in the shrine scene.
// Nameboards are rendered locally so their Thai lettering stays sharp.
const sharp=require('sharp')
const art=require('../entrance/atlas.json')
async function create(){
 const tiles=[]
 function sign(text,y,bg,ink){
  const svg='<svg width="1536" height="184" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="'+bg+'"/><rect x="9" y="9" width="1518" height="166" stroke="'+ink+'" stroke-width="5" fill="none"/><rect x="19" y="19" width="1498" height="146" stroke="'+ink+'" stroke-width="2" fill="none"/><text x="768" y="128" font-family="Noto Serif Thai" font-weight="bold" font-size="100" fill="'+ink+'" text-anchor="middle">'+text+'</text></svg>'
  tiles.push({input:Buffer.from(svg),left:0,top:y})
 }
 sign('ศาลเจ้าปึงเถ่ากงม่าขอนแก่น',0,'#882324','#ffdf85')
 sign('ศาลเจ้าปู่ครูเย็น',192,'#702a24','#ffe7a4')
 const g=sharp('dist/dragonwall-392.png'),{width:w,height:h}=await g.metadata()
 tiles.push({left:0,top:384,input:await g.extract({left:Math.round(w*.15),top:Math.round(h*.48),width:Math.floor(w*.70),height:Math.floor(h*.399)}).resize(760,470,{fit:'fill'}).png().toBuffer()})
 for(const [i,key] of ['birds','deer','bamboo','lotus','horseHill','crane','rail','border'].entries()){
  const [left,top,width,height]=art[key]
  tiles.push({left:768+(i%2)*384,top:384+Math.floor(i/2)*158,input:await sharp('dist/entrance-art-593.webp').extract({left,top,width,height}).resize(380,154,{fit:'fill'}).png().toBuffer()})
 }
 await sharp({create:{width:1536,height:1024,channels:3,background:'#fffcf0'}}).composite(tiles).webp({quality:93}).toFile('dist/fence-art-603.webp')
}
create()
