// Same trilinear interpolation and linear-light gain as the WebGL shader.
const {field,dims:[w,h,d],origin,density,range,localFrame}=require('../exterior-light.cjs')
module.exports=key=>{
 const grid=field(),[dx,dy,dz,turn]=localFrame(key),light=[0,0,0,0]
 const offset=[4,4*w,4*w*h]
 return (u,y,v)=>{
  const x=Math.min(w-1.01,Math.max(0,((turn?v:u)+dx-origin[0])*density-.5))
  const z=Math.min(d-1.01,Math.max(0,((turn?-u:v)+dz-origin[2])*density-.5))
  y=Math.min(h-1.01,Math.max(0,(y+dy-origin[1])*density-.5))
  const px=x|0,py=y|0,pz=z|0,X=x-px,Y=y-py,Z=z-pz
  const n=4*(px+w*(py+pz*h))
  light.fill(0)
  for(let i=0;i<8;i++){
   const k=n+(i&1?offset[0]:0)+(i&2?offset[1]:0)+(i&4?offset[2]:0)
   const weight=(i&1?X:1-X)*(i&2?Y:1-Y)*(i&4?Z:1-Z)/255
   for(let c=0;c<4;c++)light[c]+=weight*grid[k+c]
  }
  for(let c=0;c<3;c++)light[c]=Math.sqrt([.036,.048,.088][c]+range*light[c])
  return light
 }
}
