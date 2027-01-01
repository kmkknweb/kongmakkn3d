const assert=require('node:assert/strict')
const fs=require('fs'),T=require('three')
const {available,field,localFrame,dims}=require('./exterior-light.cjs')
const {bindNight}=require('./night-material.cjs')
const {views}=require('./views.json')
const pick=require('./pavilion/night-proof.cjs')
const {nearby}=require('./walk/path.cjs')
const html=fs.readFileSync('dist/index.html','utf8')
// Only the lighting menu refers to night preview keys. Building filters
// and starting points for walking have their own independent option IDs.
const lightMenu=html.match(/<select id="lightViews"[^>]*>([\s\S]*?)<\/select>/)[1]
const options=[...lightMenu.matchAll(/<option value="([a-z-]+)">/g)].map(m=>m[1])
assert(options.includes('sanctuary')&&options.includes('lights'))
for(const key of options){
 const view=views.find(v=>v.key===key)
 assert(view&&available(key),key)
 for(const src of [view.photo,key+'-night-606.webp'])assert(fs.statSync('dist/'+src).size>10000,src)
}
for(const key of ['hall','outlook','outside','front','entry'])assert(available('exterior',key))
for(const key of ['stores','small','wc','dining','s2'])assert(!available('exterior',key))
assert.equal(nearby('sanctuary'),'hall')
assert.equal(nearby('lights'),'front')
assert.equal(field(),field())
assert.equal(field().length,4*dims[0]*dims[1]*dims[2])
const site=pick('exterior')
const power=(x,y,z)=>site(x,y,z)[0]
assert(power(14.5,0,39.026)>2*power(20,0,39.026))
assert(power(14.5,2.25,11.7)>power(9.95,2.25,11.7))
assert(power(14.5,6.3,65.11)>power(14.5,1,65.11))
for(const key of ['ceremony','tiju']){
 const [x,y,z]=localFrame(key)
 const v=key==='ceremony'?3.5:2.7
 assert.deepEqual([...pick(key)(0,v,0)],[...site(x,y+v,z)])
}
const m=new T.MeshStandardMaterial(),mesh=new T.Mesh(new T.BoxGeometry(),m),original=m.customProgramCacheKey()
const compile=()=>{const s={...T.ShaderLib.standard,uniforms:{}};m.onBeforeCompile(s);return s}
let previous
for(const key of ['ceremony','exterior','tiju','sanctuary','lights']){
 const reset=bindNight(mesh,key)
 assert.notEqual(m.customProgramCacheKey(),original)
 const q=compile()
 assert(q.fragmentShader.includes('texture(shrineIrradiance'))
 assert(q.uniforms.shrineIrradiance.value.isData3DTexture)
 if(previous)assert.equal(q.uniforms.shrineUVW,previous)
 previous=q.uniforms.shrineUVW
 reset()
 assert.equal(m.customProgramCacheKey(),original)
 assert.equal(compile().fragmentShader,T.ShaderLib.standard.fragmentShader)
}
console.log('Night lighting OK: '+options.length+' paired presets, hall and court, local transforms, repeated day/night shader switches')
