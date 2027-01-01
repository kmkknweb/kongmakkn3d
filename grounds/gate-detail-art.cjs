// Bake once, never at runtime. Input sheets: the six courtyard panels,
// six small bird/scholar paintings and three long ornamental bands.
const sharp=require('sharp')
const {tiles}=require('./gate-detail.cjs')
const {gateDetail}=require('./gates.cjs')
function plaque(){
 const characters=Array.from('安平境合',(c,i)=>
  '<text x="'+(375+i*433)+'" y="208">'+c+'</text>').join('')
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="280">'+
 '<defs><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#ffeba6"/><stop offset=".4" stop-color="#efc574"/><stop offset=".6" stop-color="#fff2ab"/><stop offset="1" stop-color="#dfa968"/></linearGradient></defs>'+
 '<rect width="2048" height="280" fill="#995b4e"/>'+
 '<path d="M64 15 H1984 L2032 63 V217 L1984 265 H64 L16 217 V63 Z" stroke="#efc79d" stroke-width="10" fill="none"/>'+
 '<path d="M64 15 H1984 L2032 63 V217 L1984 265 H64 L16 217 V63 Z" stroke="#693e34" stroke-width="3" fill="none"/>'+
 '<g font-family="Noto Serif CJK TC" font-size="193" font-weight="bold" text-anchor="middle">'+
 '<g fill="#63312b" stroke="#662916" stroke-width="3" transform="translate(5 8)">'+characters+'</g>'+
 '<g stroke="#f9d097" stroke-width="1" fill="url(#gold)">'+characters+'</g></g></svg>'
 return sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer().then(data=>{
  let seed=621
  for(let j=0;j<data.length;j+=3){
   seed=Math.imul(1664525,seed)+1013904223>>>0
   const d=(seed/4294967296-.5)*23
   for(let c=j;c<j+3;c++)data[c]=Math.max(0,Math.min(255,data[c]+d))
  }
  return sharp(data,{raw:{width:2048,height:280,channels:3}}).png().toBuffer()
 })
}
async function pack(court,birds,bands){
 const images=[]
 async function put(key,img){
  const [left,top,width,height]=tiles[key]
  const input=await img.resize(width,height,{fit:'fill'}).png().toBuffer()
  images.push({input,left,top})
 }
 for(const [name,file] of [['court',court],['bird',birds]]){
  const {width,height}=await sharp(file).metadata()
  for(let i=0;i<6;i++){
   const row=i>>1,top=Math.round(row*height/3)+4
   const box={left:i%2*width/2+4,top,width:width/2-8,height:Math.round((row+1)*height/3)-top-4}
   await put(name+i,sharp(file).extract(box))
  }
 }
 const {width,height}=await sharp(bands).metadata()
 for(const [i,key] of ['scroll','lotus','peony'].entries()){
  const edges=[0,.336,.655,1].map(t=>Math.round(t*height)),top=edges[i]+3
  await put(key,sharp(bands).extract({left:2,top,width:width-4,height:edges[i+1]-top-3}))
 }
 await put('peace',sharp(await plaque()))
 const sky='<svg xmlns="http://www.w3.org/2000/svg" width="768" height="512"><rect width="768" height="512" fill="#77acd9"/>'+
  Array.from({length:18},(_,i)=>'<g transform="translate('+((i*149+39)%795)+' '+((i*221+45)%510)+') scale('+(.45+i%6*.115)+')" fill="#fff3e6" opacity=".72">'+
   '<path d="M-94 15 Q-93 4 -61 2 Q-50 -18 -32 -11 Q-12 -52 20 -25 Q38 -26 43 -7 Q69 -4 69 9 L110 18 Q-12 31 -94 15"/></g>').join('')+'</svg>'
 await put('sky',sharp(Buffer.from(sky)).blur(8))
 await sharp({create:{width:2048,height:2048,channels:3,background:'#944638'}}).composite(images)
  .webp({quality:89,smartSubsample:true,effort:6}).toFile('dist/'+gateDetail)
}
pack(...process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1})
