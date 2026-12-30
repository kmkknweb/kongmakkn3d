// This short return originally dipped to 2.68 m across the plaque. Retain
// its high seam, raise only the low edge below the new steel cover.
function fitReturn(p){
 if(!p.length||p[0]>2||p[0]<.4||p[2]<8||p[2]>10.55)return false
 let x=Infinity
 for(let j=0;j<p.length;j+=3){
  if(p[j]<.42||p[j]>1.971||p[j+1]<2.67||p[j+2]<8.019||p[j+2]>10.541)return false
  x=Math.min(x,p[j])
 }
 if(x>.45)return false
 for(let j=0;j<p.length;j+=3)p[j+1]+=.75*Math.min(1,Math.max(0,(1.97-p[j])/1.53))
 return true
}
function visible(key,part){return part!=='goldLeaf'||key!=='gate09-bamboo'}
module.exports={fitReturn,visible}
