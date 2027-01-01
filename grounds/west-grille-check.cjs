const assert=require('node:assert/strict')
const T=require('three')
const {build}=require('./gates.cjs')
const {path}=require('./west-grille.cjs')
const {left}=require('./frontage.cjs')
const {placement}=require('../tiju/scene.cjs')
const {fence}=require('../west/roof.cjs')
const model=build()
const wall=model.getObjectByName('walls'),grille=model.getObjectByName('west-grille')
assert.equal(path[0][1],placement[2]+1.38)
assert.deepEqual(path.at(-1),left)
for(const [x,z] of path)assert.equal(x,fence(z))
for(const attr of Object.values(grille.geometry.attributes))assert(attr.array.every(Number.isFinite))
const ray=new T.Raycaster()
function hit(mesh,z,y){
 ray.set(new T.Vector3(fence(z)+.45,y,z),new T.Vector3(-1,0,0))
 ray.far=.9
 return ray.intersectObject(mesh,false).length>0
}
assert(hit(wall,26,1.3))
assert(!hit(grille,26,1.3))
let bays=0
for(let i=1;i<path.length;i++){
 const [x,z]=path[i-1],[X,Z]=path[i],n=Math.round(Math.hypot(X-x,Z-z)/2.54)
 for(let j=0;j<n;j++){
  const centre=z+(Z-z)*(j+.5)/n
  assert(!hit(wall,centre,1.3))
  assert(hit(grille,centre,1.301))
  assert(hit(grille,centre,.51))
  assert(!hit(grille,centre+.082,1.665))
  bays++
 }
}
assert.equal(bays,13)
console.log('West grille OK, 13 pierced bays from Tiju to sidewalk')
