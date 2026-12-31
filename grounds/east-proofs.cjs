const east=require('./east.cjs'),sharp=require('sharp')
async function objects(){
 const svg='<svg width="1024" height="220" xmlns="http://www.w3.org/2000/svg"><rect width="1024" height="220" fill="#68221b"/><rect x="11" y="11" width="1002" height="198" stroke="#eebb62" stroke-width="7" fill="none"/><text x="512" y="147" font-family="Noto Sans Thai" font-weight="bold" font-size="104" text-anchor="middle" fill="#ffdf8b">'+east.title+'</text></svg>'
 const tx=await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer({resolveWithObject:true})
 await sharp(Buffer.from(svg)).webp({lossless:true}).toFile('dist/'+east.sign)
 const g=east.plaque(),uv=g.attributes.uv.array.slice()
 for(let i=1;i<uv.length;i+=2)uv[i]=1-uv[i]
 return [{p:g.attributes.position.array,idx:g.index.array,tx,uv,colors:new Float32Array(12).fill(1),d:{part:'khru'}},...east.build().children.map(m=>{
  const {position,normal,color}=m.geometry.attributes,colors=color.array.slice()
  for(let i=0;i<colors.length;i+=3){
   const l=.54+.1*normal.array[i+1]+.51*Math.max(0,-.3*normal.array[i]+.76*normal.array[i+1]+.65*normal.array[i+2])
   for(let j=i;j<i+3;j++)colors[j]=Math.pow(colors[j]*l,.4545)
  }
  return {p:position.array,idx:m.geometry.index.array,colors,d:m.userData}
 })]
}
module.exports={objects}
