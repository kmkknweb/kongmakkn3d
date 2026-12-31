// Survey files in each folder sorted by filename, 31 December 2026.
// Warp the four painted corners into UV space. No site photos ship as whole images.
const sharp=require('sharp'),fs=require('fs'),path=require('path')
const dir=process.env.PICTURES
const files=['เตาเผา','ศาลาแปดเหลี่ยม 2','ศาลแปดเหลี่ยมข้างเตาเผา'].flatMap(d=>fs.existsSync(path.join(dir,d))?fs.readdirSync(path.join(dir,d)).filter(f=>/\.jpg$/i.test(f)).sort().map(f=>path.join(dir,d,f)):[])
const W=2048,data=Buffer.alloc(W*W*3,255),rects={}
const list=[
 ['sky',29,880,880,[62,45,361,45,361,202,62,202]],
 ['rail',75,818,350,[55,137,372,130,365,220,61,274]],
 ['pair',27,812,112,[117,65,289,66,286,80,118,80]],
 ['border',33,816,218,[115,8,388,20,388,110,114,103]],
 ['knot',33,152,152,[62,6,171,8,173,100,62,98]],
 ['marble',47,104,260,[231,137,243,137,244,193,232,193]],
 ['tiger',33,516,138,[111,156,396,162,397,211,108,205]],
 ['sage',34,524,138,[1,177,294,170,299,222,1,232]],
 ['water',35,520,136,[84,207,312,190,322,238,84,251]],
 ['traveller',27,516,138,[107,92,300,92,300,111,107,111]],
 ['rider',23,516,138,[73,57,271,65,270,85,71,84]],
 ['horse',54,512,136,[1,38,173,125,171,167,1,103]],
 ['pink',54,528,138,[200,152,376,166,379,198,199,189]],
 ['crane',52,512,134,[258,153,397,119,398,165,260,184]],
 ['stone',51,144,100,[193,149,244,153,226,166,188,158]],
 ['birds',6,340,160,[22,93,295,90,295,168,22,171]],
 ['bamboo',17,342,148,[238,107,389,105,389,143,228,146]],
 ['basket',17,326,142,[247,31,389,26,387,65,244,69]],
 ['plum',17,334,146,[226,188,393,190,393,238,219,232]],
 ['lotus',13,320,140,[99,211,207,220,204,245,89,236]],
 ['vase',11,336,144,[121,173,227,160,225,195,115,208]],
 ['fish',11,335,155,[257,161,374,167,382,202,259,194]],
 ['orchid',11,334,140,[260,238,390,244,394,276,258,269]],
 ['peonies',11,314,140,[105,244,227,239,228,277,100,281]],
 ['rabbit',9,312,148,[187,261,266,262,268,274,187,275]],
 ['deer',2,310,147,[185,248,252,244,255,261,185,267]],
 ['horseHill',2,302,146,[104,245,166,248,166,266,101,262]],
 ['willow',2,302,148,[186,205,243,202,246,220,187,222]],
 ['forest',2,312,145,[118,169,167,166,166,181,115,184]],
 ['bloom',5,300,140,[148,160,226,162,227,178,148,176]],
 ['ribbons',16,310,142,[64,124,178,122,179,139,65,145]],
 ['pines',5,308,144,[143,212,234,211,236,232,142,231]],
 ['blossom',16,316,143,[52,184,175,182,176,214,50,217]]
]
async function bake(){
 const skyline=new Uint16Array(W).fill(4)
 for(const [key,id,w,h,q] of list.sort((a,b)=>b[3]-a[3])){
  let x=0,y=W
  for(let i=4;i+w+5<W;i++){
   if(i>4&&skyline[i]===skyline[i-1])continue
   let m=0
   for(let j=i;j<i+w+8;j++)m=Math.max(m,skyline[j])
   if(m<y){x=i;y=m}
  }
  if(y+h+4>=W)throw Error('atlas overflow '+key)
  skyline.fill(y+h+8,x,x+w+8)
  rects[key]=[x,y,w,h]
  const img=await sharp(files[id]||path.join(dir,id+'.jpg')).rotate().resize(1840,1380,{fit:'fill'}).removeAlpha().toColourspace('srgb').raw().toBuffer()
  const [a,b,c,d,e,f,g,k]=q
  const den=(c-e)*(k-f)-(g-e)*(d-f)
  const p=((a-c+e-g)*(k-f)-(b-d+f-k)*(g-e))/den,t=((b-d+f-k)*(c-e)-(a-c+e-g)*(d-f))/den
  for(let j=-4;j<h+4;j++)for(let i=-4;i<w+4;i++){
   let u=Math.max(0,Math.min(1,i/(w-1))),v=Math.max(0,Math.min(1,j/(h-1)))
   if(key==='sky'){
    const X=2*u-1,Y=2*v-1
    u=.5+.5*(.934*X+.042*Y)/(1+.36*Y)
    v=.5+.5*(Y+.36)/(1+.36*Y)
   }
   const m=1+p*u+t*v,U=(a+(c*(1+p)-a)*u+(g*(1+t)-a)*v)/m,V=(b+(d*(1+p)-b)*u+(k*(1+t)-b)*v)/m
   const src=3*(Math.round(Math.max(0,Math.min(299.9,V))*4.6)*1840+Math.round(Math.max(0,Math.min(399.9,U))*4.6)),dst=3*((y+j)*W+x+i)
   for(let z=0;z<3;z++)data[dst+z]=img[src+z]
  }
 }
 fs.writeFileSync('entrance/atlas.json',JSON.stringify(rects)+'\n')
 await sharp(data,{raw:{width:W,height:W,channels:3}}).webp({quality:89}).toFile('dist/entrance-art-593.webp')
}
bake()
