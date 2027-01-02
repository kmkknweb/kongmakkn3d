// Run with the same NODE_PATH as build.cjs. Test real Three meshes and ray hits.
const assert=require('node:assert/strict')
const T=require('three')
const esbuild=require('esbuild')
const path=require('node:path')
function load(file){
 const js=esbuild.buildSync({entryPoints:[file],platform:'node',bundle:true,external:['three'],format:'cjs',write:false,nodePaths:[process.env.LIB||path.resolve('node_modules')]}).outputFiles[0].text
 const lib={exports:{}}
 new Function('module','require',js)(lib,require)
 return lib.exports
}
const {groundAt,candidates,anchor,contact,armLength}=load('UtilityPlacement.ts')
const {equipmentGeometry}=load('UtilityModels.ts')
const scene=new T.Scene()
function add(g,x,y,z,part){
 const o=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide}))
 o.position.set(x,y,z);o.userData.part=part;scene.add(o);return o
}
const cube=(w,h,d)=>new T.BoxGeometry(w,h,d)
add(cube(20,.1,20),0,-.05,0,'paving')
add(cube(3,.45,2),4,.225,0,'base')
add(cube(3,1,2),4,.86,0,'roof')
add(cube(3,1,2),4,.9,0,'pin').userData.instrument=true
add(cube(4,4,.1),0,2,-3,'wall')
add(new T.CylinderGeometry(.35,.35,4,32),-3,2,0,'post')
add(cube(4,.1,4),0,4,0,'ceiling')
const objects=candidates(scene)
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,[a,b])
for(const [x,y] of [[0,0],[4,.45]]){
 const ground=groundAt(objects,x,0)
 near(ground,y)
 for(const sizeY of [.25,1,3.6]){
  const args={x,z:0,ground,sizeY,depth:.57}
  near(anchor({...args,mode:'floor'}).y-sizeY/2,y)
  near(anchor({...args,mode:'underground'}).y+sizeY/2,y-.57)
 }
}
assert.equal(groundAt(objects,70,70),undefined)
for(const [dir,expected] of [[[0,0,-1],[0,0,1]],[[-1,0,0],[1,0,0]],[[0,1,0],[0,-1,0]]]){
 const d=new T.Vector3(...dir)
 const hit=contact(new T.Raycaster(new T.Vector3(0,2,0),d),objects)
 assert(new T.Vector3(...hit.normal).dot(new T.Vector3(...expected))>.98)
 for(const length of [.55,2]){
  const p={...hit,mode:'surface',width:.33,sizeY:.31,length}
  for(const camera of [true,false]){
   const offset=anchor({...p,camera}).sub(new T.Vector3(hit.x,hit.height,hit.z))
   near(offset.dot(new T.Vector3(...hit.normal)),camera?armLength(p):length/2)
  }
 }
}
const types='tank septic grease manhole pump sewagePump aerator panel meter speaker lamp pole fire sensor recorder valve filter fan ac breaker pipe drain other'.split(' ')
for(const type of types){
 const g=equipmentGeometry(type)
 assert.equal(g,equipmentGeometry(type))
 assert(g.attributes.position.count<1500)
 for(const n of g.boundingBox.getSize(new T.Vector3()).toArray())near(n,1)
}
console.log('OK: floor levels, scaling, underground top clearance, wall/post/ceiling contacts, camera stand-off and 23 shared shapes')
// Production geometry, metres on A-05. Independent of preview lighting and camera.
const court=new T.Mesh(require('./pavilion/court.cjs').build(true),new T.MeshBasicMaterial({side:T.DoubleSide}))
for(const [z,y] of [[40,0],[29.7,.1395],[29.1,.277],[28.8,.4145],[28,.552]]){
 const ground=groundAt([court],14.5,z)
 near(ground,y)
 for(const sizeY of [.5,1.6,2.3])near(anchor({mode:'floor',ground,sizeY,x:14.5,z}).y-sizeY/2,y)
}
console.log('OK: real courtyard, stair treads and landing at five levels')
