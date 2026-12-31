// Exercise the viewer's tap handler, Zustand store and R3F frame callback.
const fs=require('fs'),assert=require('node:assert/strict'),T=require('three'),React=require('react')
const {createRoot,extend}=require('@react-three/fiber')
const {glazed,ceremonyDoors}=require('./model.cjs')
const {rollerView}=require('./shutter.cjs')
const src=require('esbuild').transformSync(fs.readFileSync('Gates.tsx','utf8'),{loader:'tsx',format:'cjs',jsx:'automatic'}).code
const mod={exports:{}}
new Function('require','module','exports',src)(require('module').createRequire(require.resolve('../Gates.tsx')),mod,mod.exports)
const {hitDoor,useGateMotion}=mod.exports
global.window={matchMedia:()=>({matches:true}),devicePixelRatio:1}
global.requestAnimationFrame=()=>0;global.cancelAnimationFrame=()=>{}
global.self=global;global.createImageBitmap=async()=>({width:1280,height:1280})
extend(T)
async function run(lite){
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 const b=lite?require('zlib').gunzipSync(fs.readFileSync('dist/ceremony-lite.bin')):fs.readFileSync('dist/ceremony.glb')
 const scene=new T.Group()
 const gates=require('../grounds/gates.cjs').build()
 scene.add(gates)
 scene.add(glazed(),ceremonyDoors((await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')).scene))
 function Test(){useGateMotion(scene);return React.createElement('primitive',{object:scene,onClick:hitDoor})}
 const dom={style:{},addEventListener(){},removeEventListener(){}}
 const root=createRoot(dom)
 const gl={domElement:dom,render(){},setSize(){},setPixelRatio(){}}
 await root.configure({gl,frameloop:'never',dpr:1,size:{width:390,height:650,top:0,left:0}})
 const store=root.render(React.createElement(Test))
 await new Promise(r=>setTimeout(r,80))
 let time=0
 const tick=()=>{store.getState().advance(time+=.02);scene.updateMatrixWorld(true)}
 tick()
 for(const name of Object.values(rollerView)){
  const door=scene.getObjectByName(name),leaf=door.children.find(m=>m.userData.motion)
  const hits=y=>new T.Raycaster(door.localToWorld(new T.Vector3(0,y,1)),new T.Vector3(0,0,-1).transformDirection(door.matrixWorld),0,1.24).intersectObject(scene).filter(h=>h.object.visible&&h.object.parent.visible)
  const tap=(y,delta=0)=>hitDoor({object:hits(y)[0]?.object,delta,stopPropagation(){}})
  assert(!tap(1,20));tick();assert.equal(leaf.position.y,0)
  assert(tap(1),name);tick()
  assert.equal(leaf.position.y,2)
  assert.equal(hits(1).length,0,'wall behind '+name)
  assert(tap(2.077),name);tick()
  assert.equal(leaf.position.y,0)
  console.log(lite?'lite':'hd',name,'tap up, clear opening, header down OK')
 }
 // Tap through grille gaps as well as the solid gate. Test the same
 // React controls, position store and transforms used by walk mode.
 const moving=[]
 gates.traverse(m=>{if(m.userData.motion)moving.push(m)})
 assert.equal(moving.length,9)
 for(const panel of moving){
  const {id,delta}=panel.userData.motion
  const local=panel.getObjectByName('pick')?.position.clone()??new T.Vector3(0,1,0)
  const center=()=>panel.localToWorld(local.clone())
  const hit=()=>{
   const dir=new T.Vector3(0,0,-1).transformDirection(panel.matrixWorld)
   const ray=new T.Raycaster(center().addScaledVector(dir,-.7),dir,0,1.1)
   return ray.intersectObject(gates).find(h=>{for(let m=h.object;m;m=m.parent)if(m===panel)return true})
  }
  const tap=()=>{const h=hit();assert(h,id);assert(hitDoor({object:h.object,delta:0,stopPropagation(){}}));tick()}
  const initiallyOpen=id.startsWith('shrineGate.')||id.startsWith('khruGate.')
  if(initiallyOpen){assert(Math.abs(panel.rotation.y)>1.56);tap()}
  const closed=center()
  tap()
  const open=center()
  if(delta)assert(open.z<closed.z-.32,id)
  else{
   assert(open.x>closed.x+10&&open.z<closed.z,id)
   const wall=gates.getObjectByName('walls')
   const attr=panel.geometry.attributes.position
   for(let j=0;j<attr.count;j++){
    const p=panel.localToWorld(new T.Vector3().fromBufferAttribute(attr,j))
    assert(p.z>-7.45-(p.x-39.35)*4.05/27.5&&p.z< -5.625,'park within rear yard')
   }
   assert(wall)
  }
  tap()
  assert(closed.distanceTo(center())<1e-5,id)
  if(initiallyOpen)tap()
 }
 console.log('All nine perimeter leaves open and close, rear panel parks inside boundary')
 root.unmount()
}
run(true).then(()=>run(false))
