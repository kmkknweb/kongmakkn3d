const {build}=require('./dining.cjs')
const {render}=require('../pavilion/proofs.cjs')
const {views}=require('../views.json')
async function draw(){
 for(const key of process.argv.length>2?process.argv.slice(2):['dining','dining-sink','small-store']){
  const v=views.find(v=>v.key===key)
  const model=key==='small-store'?require('./cabinets.cjs').build(true):build(key==='dining'?true:'sink')
  const items=model.children.map(m=>{
   const {position,color,normal}=m.geometry.attributes
   const p=position.array.slice(),colors=color.array.slice()
   const idx=m.geometry.index?.array??Uint32Array.from({length:position.count},(_,i)=>i)
   for(let i=0;i<p.length;i+=3){
    p[i+1]+=model.position.y
    const [x,y,z]=normal.array.subarray(i,i+3)
    const light=.39+.53*Math.max(0,-.4*x+.79*y+.55*z)+.21*Math.max(0,.86*x+.37*y+.05*z)
    for(let k=i;k<i+3;k++)colors[k]=Math.pow(colors[k]*light,1/2.2)
   }
   return {p,colors,idx,d:{part:m.name,opacity:m.material.opacity}}
  })
  await render(items,v,v.photo)
 }
}
draw()
