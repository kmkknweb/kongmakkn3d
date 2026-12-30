// Side entrance 09 seen from the west. The visitor's right is increasing Z.
const {layer,box,drum,path,rim,orb,surface,art,save}=require('../pavilion/studio.cjs')
const tau=2*Math.PI,green='124c36',gold='dfaa43',lit='ffda76',deep='9e611c',cream='f6deb4',blue='112952'
const circle=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i*tau/n))
const images=[]
// Coordinates on upright 480 x 640 and 600 x 450 survey previews.
function sample(k,id,w,h,quad){
 const f=id==='123257'?600:480
 images.push([k,'IMG20261230'+id,w,h,quad.map((q,i)=>q*(i%2?300/(f===600?450:640):400/f))])
}
sample('plaque','123257',879,318,[175,182,435,145,458,247,162,278])
sample('bamboo','123307',422,1360,[97,0,236,52,231,546,104,639])
sample('plum','123315',430,1360,[168,89,348,45,320,616,175,569])
sample('bird','123307',128,1140,[241,49,280,48,274,544,240,533])
sample('hawk','123315',128,1140,[137,92,166,94,169,563,137,582])
sample('compassion','123307',128,1140,[282,140,326,135,319,571,276,555])
sample('unity','123315',128,1140,[98,138,135,151,134,598,97,625])
function facing(z0,z1,y0,y1,x,key){
 surface((u,v)=>[x,y1+(y0-y1)*v,z0+(z1-z0)*u],key,1,1,undefined,true)
}
function alcove(){
 layer('frame09')
 box([.8568,3.113,9.25],[.16,.546,2.34],cream)
 box([.769,2.745,9.25],[.018,.172,2.33],cream)
 box([.774,3.085,9.257],[.034,.504,1.381],blue)
 facing(8.574,9.94,2.841,3.329,.756,'plaque')
 const y=.55
 for(const z of [8.628,9.886])box([.767,1.597,z],[.086,2.094,.036],green)
 box([.767,2.633,9.257],[.086,.036,1.291],green)
 for(const [a,b,key] of [[8.084,8.375,'bird'],[8.375,8.607,'compassion'],[9.907,10.143,'unity'],[10.143,10.415,'hawk']]){
  facing(a,b,.666,key==='bird'||key==='hawk'?3.35:2.652,.754,key)
  box([.764,.607,(a+b)/2],[.026,.117,b-a],'58382b')
 }
 for(const [z,s,key] of [[8.085,1,'bamboo'],[10.415,-1,'plum']]){
  box([.374,.607,z],[.786,.12,.02],'59392d')
  box([.374,1.995,z],[.786,2.66,.014],blue)
  surface((u,v)=>[.374+s*.383*(2*u-1),3.316-2.65*v,z+s*.009],key,1,1,undefined,s>0)
  box([.38,3.365,z+s*.08],[.80,.085,.17],cream)
 }
 // Raised sill and the two steps from ground level under the steel roof.
 for(let i=0;i<3;i++){
  const h=(i+1)*y/3,x=.061+i*.287
  box([x,h/2,9.257],[.288,h,1.49],'b09378')
  box([x,h-.018,9.257],[.291,.037,1.493],'dbc8a9')
 }
 // Galvanized chase running along the plum panel and its short hanger.
 box([.375,3.15,10.322],[.799,.111,.156],'858685')
 box([.256,3.149,10.322],[.024,.122,.17],'bdbab1')
 box([.256,3.036,10.384],[.024,.137,.024],'efe9d7')
}
function gate(){
 layer('goldLeaf')
 // One open grille, hinged on the bamboo side. The opposite jamb is free.
 const z=8.654,bar=(x,y,w,h,c,d=.026)=>box([x,y,z],[w,h,d],c)
 for(const x of [.109,.718]){
  bar(x,1.59,.035,2.04,gold,.041)
  bar(x-.014,1.59,.005,2.04,lit,.043)
 }
 for(const y of [.593,.78,1.511,1.676,2.428,2.588])bar(.414,y,.62,.024,gold,.036)
 for(let i=0;i<7;i++){
  const x=.17+i*.081
  drum([x,1.58,z],.009,.009,1.8,lit,[0,0,0],10)
  for(const y of [.81,1.46,1.72,2.385]){
   drum([x,y,z],.016,.016,.017,deep,[],10)
   orb([x,y+.018,z],[.018,.025,.018],gold,[0,0,0],8,5)
  }
 }
 for(const y of [.688,1.594,2.505])for(let i=0;i<5;i++){
  const x=.173+.12*i
  rim([x,y,z],.054,.005,gold,[0,0,0],24)
  for(let j=0;j<5;j++){
   const a=tau*j/5
   path(circle(10,t=>{
    const r=.025+.021*Math.cos(t),w=.011*Math.sin(t)
    return [x+r*Math.cos(a)-w*Math.sin(a),y+r*Math.sin(a)+w*Math.cos(a),z+.003]
   }),.004,lit,4,1)
  }
  orb([x,y,z],[.014,.014,.018],gold,[0,0,0],8,5)
  for(let s of [-1,1])orb([x+.055,y+.044*s,z],[.009,.022,.01],gold,[0,0,s*.42],7,5)
 }
 for(let y of [.876,2.286])drum([.731,y,8.642],.023,.023,.12,gold)
 bar(.138,1.579,.038,.137,deep,.053)
 path([[.142,1.55,z],[.142,1.55,z+.048],[.142,1.632,z+.048],[.142,1.632,z]],.007,lit)
 layer("frame09")
 path([[.745,1.552,9.89],[.691,1.552,9.89],[.691,1.636,9.89],[.745,1.636,9.89]],.006,'473f33')
}
async function build(){
 await art(images,{},1792,90)
 alcove();gate()
 save('dist/gate09.glb','M5.7.6')
}
build()
