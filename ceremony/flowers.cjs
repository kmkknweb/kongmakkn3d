// Ceramic openwork at the ends of the middle ridge, after survey 1 and 4.
// Gilded tendrils, folded jade leaves and two flower heads per end.
const {path,surface,orb}=require('../pavilion/studio.cjs')
const {sin,cos,PI}=Math
module.exports=function spray(s,mid){
 const pos=(x,y,z=0)=>[s*x,y,mid+z]
 function scroll(points,r){
  const curve=points.map(([x,y])=>pos(x,y))
  path(curve,r,'15675c',9,3)
  for(const t of [-1,1])path(curve.map(([x,y,z])=>[x,y,z+t*.026]),r.map(x=>x*.48),'facc63',6,3)
 }
 scroll([[2.13,5.66],[2.35,5.75],[2.52,5.93],[2.66,6.17],[2.57,6.32],[2.45,6.26],[2.49,6.17],[2.54,6.19]],[.063,.052,.046,.035,.018])
 scroll([[2.32,5.75],[2.27,5.94],[2.14,5.99],[2.10,5.91],[2.17,5.89]],[.045,.033,.013])
 scroll([[2.47,5.87],[2.65,5.96],[2.76,6.12],[2.73,6.26],[2.66,6.32]],[.045,.035,.017])
 function petal(x,y,z,a,length,w,t,c){
  const p=(u,v)=>{
   const d=(v*2-1)*w*Math.sin(u*PI)**.64
   const l=length*u
   return pos(x+l*sin(a)+d*cos(a),y+l*cos(a)-d*sin(a),t*(z+.046*sin(PI*u)+.028*u*u-.02*(2*v-1)**2))
  }
  surface(p,c,8,4,undefined,s*t<0)
  path([p(0,.5),p(.42,.5),p(.8,.5),p(1,.5)],[.008,.006,.002],'ffe590',5,2)
 }
 for(const t of [-1,1]){
  for(const [x,y,a] of [[2.34,5.76,-.51],[2.45,5.87,.96],[2.56,6.06,-.65],[2.55,6.12,.7]])
   petal(x,y,.046,a,.178,.045,t,'149c68')
  for(const [x,y,k] of [[2.65,6.33,1],[2.31,5.93,.72]]){
   for(let j=0;j<7;j++)petal(x,y,.054,j*2*PI/7,.137*k,.042*k,t,j%2?'e39439':'f1bf50')
   for(let j=0;j<5;j++)petal(x,y,.104,j*2*PI/5+.35,.072*k,.031*k,t,'dc5650')
   orb(pos(x,y,t*.151),[.042*k,.042*k,.028],'ffde76',[],10,6)
  }
 }
}
