const {read,render}=require('../pavilion/proofs.cjs')
const {views}=require('../views.json')
const {active,room,camera,visible}=require('./scene.cjs')
async function main(){
 const out=process.env.STORE_BUILD+'/'
 const list=await read('storage',false,out)
 for(const view of views.filter(v=>active(v.key))){
  const id=room(view.key)
  const objects=list.filter(m=>visible(m.d,id,'')&&(!m.d.detail.startsWith('shell')||id))
  if(!id)objects.push(...(await read('shrine')).filter(m=>!m.d.zone))
  objects.push(...require('../doors/proofs.cjs').bake(id?[id.toLowerCase()]:['s1','s2']))
  for(const mode of id?['plan','angle']:['plan']){
   const cam=camera(view.key,mode,null,view.cam)
   await render(objects,{...view,cam},view.key+'-'+mode+'.webp',out)
  }
 }
 const target={x:4.42,z:5.35,yaw:-Math.PI/2}
 await render(list.filter(m=>visible(m.d,'S1','S1-A1')),{key:'store1',cam:camera('store1','plan',target)},'test.webp',out)
}
main()
