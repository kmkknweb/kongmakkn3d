const assert=require('node:assert/strict'),fs=require('fs'),React=require('react'),T=require('three')
const {createRoot,extend}=require('@react-three/fiber')
const {start,advance,clear,places}=require('./path.cjs')
for(const key in places){
 const p=start(key)
 assert(clear(p.x,p.z,p.eye-1.6),key)
}
function go(k,sec){
 const p=start(k)
 for(let j=0;j<sec*60;j++)advance(p,0,1,1/60)
 return p
}
const khru=go('khru',9)
assert(khru.eye>2.6&&khru.z>26.75&&khru.z<27.3)
assert(!clear(44.25,23.8,1.05))
assert(go('eaststore',5).z<6)
assert(go('rollwide',1.55).z<47)
assert(go('rollnarrow',1.1).z>32.55)
assert(go('entry',7).z>51.4)
assert(go('front',6).eye>2.14)
assert(go('west',4).eye>2.2)
assert(go('dining',3).z<1.5)
const cabinet=require('./cabinets.cjs')
const cupboard=cabinet.build()
const bounds=new T.Box3().setFromObject(cupboard)
assert(Math.abs(bounds.max.y-bounds.min.y-2)<.001)
assert.equal(cupboard.getObjectByName('cabinet-glass').geometry.index.count/36,7)
assert.equal(cabinet.depth,.9)
assert(bounds.min.x>=16.80&&bounds.max.x<19.95&&bounds.max.z<7.92)
assert(go('small',2).z>4.32)
assert(clear(17.16,6.25,.55))
assert(!clear(19.34,6.25,.55))
assert(!clear(17.16,3.73,.55))
const food=require('./dining.cjs')
const obstacles=food.build().userData.obstacles
assert.equal(obstacles.length,8)
const [sink,cooler]=obstacles.slice(-2)
assert(sink[3]<cooler[1]&&sink[2]===cooler[2])
for(const [x,z,X,Z] of [sink,cooler]){
 assert(x>15.7&&X<=16.62)
 assert(!clear((x+X)/2,(z+Z)/2,.55))
 assert(obstacles.slice(0,6).every(([a,b,c,d])=>c<x||Z<b||d<z))
}
assert(clear(12.68,.55,.55)&&clear(15.2,.55,.55),'old rear wall clear')
assert(go('sink',2).x<15.9,'cannot walk into the sink')
const detail=food.build('sink')
for(const name of ['stone','glass']){
 const bounds=new T.Box3().setFromObject(detail.getObjectByName('dining-'+name))
 assert(bounds.min.x>15.7&&bounds.max.x<16.62,name+' along right wall')
}
const obj=class extends EventTarget{
 setPointerCapture(){}
 clientWidth=390;clientHeight=600;style={};hidden=true
 getBoundingClientRect(){return {left:0,top:0,width:120,height:120}}
 emit(type,opts){this.dispatchEvent(Object.assign(new Event(type),opts))}
}
const dom=new obj(),pad=new obj(),panel=new obj(),stick=new obj()
const source=require('esbuild').transformSync(fs.readFileSync('walk/Walk.tsx','utf8'),{loader:'tsx',format:'cjs',jsx:'automatic'}).code
const mod={exports:{}}
new Function('require','module','exports',source)(require,mod,mod.exports)
global.window=new obj()
global.document=Object.assign(new obj(),{getElementById:id=>({pad,panel,stick})[id]})
global.requestAnimationFrame=()=>0
global.cancelAnimationFrame=()=>{}
extend(T)
const wait=()=>new Promise(done=>setTimeout(done,65))
async function run(){
 const root=createRoot(dom)
 const gl={domElement:dom,render(){},setSize(){},setPixelRatio(){}}
 const old=new T.OrthographicCamera()
 await root.configure({gl,frameloop:'never',dpr:1,camera:old,size:{width:390,height:600,top:0,left:0}})
 const perimeter=require('../grounds/gates.cjs').build()
 const show=(spot,revision=1)=>root.render(spot?React.createElement(React.Fragment,null,
  React.createElement('primitive',{object:perimeter}),React.createElement(mod.exports.Walk,{spot,revision})):null)
 const store=show('entry')
 await wait()
 let time=0
 const tick=(n=1)=>{for(let i=0;i<n;i++)store.getState().advance(time+=1/60)}
 tick()
 const cam=store.getState().camera
 assert(cam.isPerspectiveCamera)
 assert.equal(cam.position.z,60)
 assert.equal(cam.position.y,1.6)
 window.emit('keydown',{code:'KeyW'});tick(60)
 assert(cam.position.z<58)
 window.emit('keyup',{code:'KeyW'})
 const z=cam.position.z
 pad.emit('pointerdown',{pointerId:1,button:0,clientX:60,clientY:10})
 dom.emit('pointerdown',{pointerId:2,button:0,clientX:120,clientY:150})
 dom.emit('pointermove',{pointerId:2,clientX:170,clientY:200})
 tick(30)
 assert(cam.position.z<z&&cam.position.x>14.5&&cam.rotation.y<0&&cam.rotation.x<0)
 pad.emit('pointercancel',{pointerId:1});dom.emit('pointerup',{pointerId:2})
 const stop=cam.position.clone()
 tick(30);assert(stop.equals(cam.position))
 show('dining',2);await wait();tick()
 assert.equal(cam.position.z,7.45)
 assert(Math.abs(cam.position.y-2.15)<1e-6)
 const {pose}=require('../doors/model.cjs')
 for(const [place,name,limit] of [['outside','shrineGate',64.1],['khruout','khruGate',69.1176],['rearout','rearGate',-5.65]]){
  const door=perimeter.getObjectByName(name)
  door.traverse(m=>{if(m.userData.motion)pose(m,0)})
  perimeter.updateMatrixWorld(true)
  show(place,2);await wait();tick()
  window.emit('keydown',{code:'KeyW'});tick(300)
  const z=cam.position.z
  assert(z>limit&&z<limit+.55,'closed leaf should block '+place+' at '+z)
  door.traverse(m=>{if(m.userData.motion)pose(m,1)})
  perimeter.updateMatrixWorld(true);tick(90)
  window.emit('keyup',{code:'KeyW'})
  assert(cam.position.z<z-(name==='rearGate'?.29:2),'open leaf should clear '+place)
 }
 show(null);await wait();assert.equal(store.getState().camera,old)
 console.log('Walk OK: '+Object.keys(places).length+' starts, terrain, keyboard, two pointers, stop, dining, restore orthographic')
 root.unmount()
}
run().catch(e=>{console.error(e);process.exitCode=1})
