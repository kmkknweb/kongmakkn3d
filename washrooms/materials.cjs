// Deterministic tile and laminate finishes, packed into one local texture.
const sharp=require('sharp')
const grid=Float32Array.from({length:65536},(_,i)=>Math.sin((i+21)*43.97)*13834.98%1)
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y)
 const s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j)
 const at=(a,b)=>grid[((j+b)&255)*256+((i+a)&255)]
 return (at(0,0)*(1-u)+at(1,0)*u)*(1-v)+(at(0,1)*(1-u)+at(1,1)*u)*v
}
async function finishes(art){
 const maps={},list=[]
 async function paint(name,width,height,rgb,pattern){
  const pixels=Buffer.alloc(width*height*3)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const tone=pattern(x/width,y/height)+2*noise(x,y)
   for(let i=0;i<3;i++)pixels[(y*width+x)*3+i]=Math.min(255,Math.max(0,rgb[i]+tone))
  }
  maps[name]=await sharp(pixels,{raw:{width,height,channels:3}}).png().toBuffer()
  list.push([name,null,width,height])
 }
 await paint('oak',286,496,[215,186,153],(x,y)=>{
  const u=x+.009*noise(4*x,y)+.001*noise(28*x,y*5)
  return 9*noise(13*u,y)+9*noise(55*u,3*y)+6*noise(204*u,10*y)
 })
 await paint('stone',308,308,[187,178,163],(x,y)=>7*noise(6*x,3*y)+6*noise(40*x,9*y)+3*noise(160*x,25*y))
 for(let i=0;i<3;i++)await paint('vein'+i,556,277,[242,239,232],(u,v)=>{
  const x=5*u+11*i,y=2.5*v
  const swirl=(a,b)=>noise(a,b)+.39*noise(3*a,3*b)+.18*noise(8*a,8*b)+.08*noise(21*a,21*b)+.035*noise(50*a,50*b)
  const t=swirl(x,y-(i===1?-.5:.55)*x),vein=Math.abs(t+.38)
  return 6*swirl(x*2,y*2)-30*Math.exp(-18*vein)-16*Math.exp(-3*vein)+6*t
 })
 await art(list,maps,1200,93)
}
module.exports=finishes
