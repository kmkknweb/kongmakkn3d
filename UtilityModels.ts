// Only constructed in the embedded ISMS renderer. A single coloured mesh per
// shape is shared by all records. Unit bounds keep each mounting pivot fixed.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const cache=new Map<string,T.BufferGeometry>()
export function equipmentGeometry(shape:string){
 const found=cache.get(shape)
 if(found)return found
 const pieces:T.BufferGeometry[]=[]
 const steel=0x738793,dark=0x223641,white=0xe4eceb,blue=0x2874a3,red=0xb3382f,green=0x428468
 const part=(g:T.BufferGeometry,x:number,y:number,z:number,c:number,axis='y')=>{
  if(axis==='z')g.rotateX(Math.PI/2)
  if(axis==='x')g.rotateZ(Math.PI/2)
  const rgb=new T.Color(c).toArray()
  const a=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<a.length;i+=3)a.set(rgb,i)
  g.setAttribute('color',new T.BufferAttribute(a,3))
  pieces.push(g.translate(x,y,z))
 }
 const box=(w:number,h:number,d:number,x:number,y:number,z:number,c:number)=>part(new T.BoxGeometry(w,h,d),x,y,z,c)
 const tube=(r:number,h:number,x:number,y:number,z:number,c:number,axis='y',top=r)=>part(new T.CylinderGeometry(top,r,h,16),x,y,z,c,axis)
 switch(shape){
 case 'tank':case 'septic':
  tube(.55,1.05,0,0,0,shape==='tank'?0xbba37c:0x637d53)
  for(const y of [-.4,-.15,.15,.4])tube(.57,.045,0,y,0,shape==='tank'?0x957d5a:green)
  tube(.23,.09,0,.57,0,dark)
  if(shape==='septic')tube(.09,1.6,0,.24,0,steel,'x')
  break
 case 'grease':
  box(1,.58,.65,0,0,0,green);box(1.06,.06,.7,0,.31,0,dark)
  for(const x of [-.25,.25])box(.3,.06,.25,x,.37,0,steel)
  tube(.08,1.42,0,.12,0,steel,'x');break
 case 'manhole':
  tube(.46,.85,0,0,0,0x908b81);tube(.51,.1,0,.46,0,dark)
  for(let i=-2;i<=2;i++)box(.7,.02,.043,0,.512,i*.12,steel)
  break
 case 'pump':case 'aerator':
  box(.85,.12,.55,0,-.25,0,steel)
  tube(.23,.55,.12,0,0,blue,'x');tube(.28,.18,-.25,0,0,0x4e95b9,'x')
  if(shape==='pump')tube(.09,.35,-.25,.28,0,blue)
  else for(const z of [-.36,.36])tube(.115,1,0,-.18,z,0xf3ba30,'x')
  break
 case 'sewagePump':
  tube(.25,.72,0,0,0,green);tube(.34,.17,0,-.32,0,dark);tube(.12,.5,.24,-.25,0,steel,'x')
  box(.34,.1,.09,0,.4,0,dark);break
 case 'pole':tube(.07,2.5,0,0,0,steel,'y',.045);box(.55,.12,.22,.23,1.25,0,white);tube(.16,.12,0,-1.2,0,dark);break
 case 'lamp':tube(.31,.2,0,0,0,0xffe3a3,'z',.2);tube(.31,.05,0,0,-.12,steel,'z');break
 case 'pipe':case 'drain':case 'water':
  tube(.12,2,0,0,0,shape==='drain'?0x895a3a:blue,'x')
  for(const x of [-.91,.91])tube(.15,.18,x,0,0,steel,'x')
  break
 case 'valve':
  tube(.13,.65,0,0,0,steel,'x');tube(.2,.24,0,0,0,green);tube(.035,.2,0,.18,0,dark)
  tube(.23,.06,0,.28,0,red);break
 case 'filter':
  box(.9,.18,.3,0,.4,0,white)
  for(const x of [-.31,0,.31])tube(.128,.71,x,0,0,x===0?white:blue)
  break
 case 'fire':tube(.16,.65,0,0,0,red);tube(.16,.07,0,.34,0,red,'y',.055);box(.22,.08,.1,0,.42,0,dark);tube(.145,.16,0,0,0,white);break
 case 'fan':
  tube(.35,.12,0,0,0,steel,'z');tube(.09,.19,0,0,0,dark,'z')
  box(.08,.6,.06,0,0,.08,white);box(.6,.08,.06,0,0,.08,white);break
 case 'ac':box(1,.35,.3,0,0,0,white);box(.89,.064,.03,0,-.115,.15,dark);break
 case 'speaker':box(.5,.72,.31,0,0,0,dark);tube(.2,.08,0,-.1,.16,steel,'z');tube(.085,.08,0,.2,.16,white,'z');break
 case 'sensor':tube(.14,.07,0,0,0,white,'z');tube(.11,.07,0,0,.06,steel,'z',.055);break
 case 'meter':tube(.2,.17,0,0,0,dark,'z');tube(.17,.02,0,0,.09,white,'z');box(.02,.125,.01,0,.05,.105,red);break
 case 'breaker':box(.21,.32,.18,0,0,0,white);box(.14,.14,.05,0,0,.1,dark);box(.11,.05,.08,0,.04,.15,red);break
 case 'recorder':box(.8,.14,.57,0,0,0,dark);for(let i=0;i<5;i++)box(.042,.025,.02,.11+i*.052,0,.29,green);break
 case 'electric':case 'panel':box(.65,.85,.28,0,0,0,0xbfc7cb);box(.4,.18,.03,0,.19,.16,dark);box(.04,.18,.04,.24,-.1,.17,steel);break
 default:box(.45,.5,.35,0,0,0,steel);box(.25,.075,.02,0,.09,.18,white)
 }
 const g=mergeGeometries(pieces)!
 g.center();g.computeBoundingBox()
 const s=g.boundingBox!.getSize(new T.Vector3())
 g.scale(1/s.x,1/s.y,1/s.z);g.computeBoundingBox()
 cache.set(shape,g)
 return g
}
