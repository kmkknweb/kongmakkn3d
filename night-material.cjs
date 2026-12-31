const T=require('three')
const {field,dims,origin,density,range,localFrame}=require('./exterior-light.cjs')

const states=new WeakMap()
let texture
function irradiance(){
 if(!texture){
  texture=new T.Data3DTexture(field(),...dims)
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
 }
 return texture
}

// Lookup in site space, including the two pavilions shown in their own local
// coordinate systems. Doors moving through a pool of light sample it in place.
function bindNight(scene,key){
 const [x,y,z,yaw]=localFrame(key)
 const toSite=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)
 const uvw=new T.Matrix4().makeScale(...dims.map(n=>density/n))
  .multiply(new T.Matrix4().makeTranslation(...origin.map(n=>-n))).multiply(toSite)
 const tex=irradiance(),saved=new Map()
 function bind(m){
  if(!m?.visible||saved.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshBasicMaterial))return
  // Three caches programs by key but keeps the latest uniform table per
  // material. Keep the uniform references stable even on night → day → night.
  let state=states.get(m)
  if(state){
   state.uvw.value.copy(uvw)
   state.active=true
   saved.set(m,state)
   m.needsUpdate=true
   return
  }
  state={active:true,uvw:{value:uvw.clone()},light:{value:tex}}
  states.set(m,state)
  saved.set(m,state)
  const prior=m.onBeforeCompile,cache=m.customProgramCacheKey,id=cache.call(m)
  m.customProgramCacheKey=()=>state.active?id+'|shrine-outdoor-606':id
  m.onBeforeCompile=function(shader,renderer){
   prior.call(this,shader,renderer)
   shader.uniforms.shrineIrradiance=state.light
   shader.uniforms.shrineUVW=state.uvw
   if(!state.active)return
   shader.vertexShader='uniform mat4 shrineUVW; varying vec3 vShrineUVW;\n'+
    shader.vertexShader.replace('#include <project_vertex>',`
     vec4 siteVertex=vec4(transformed,1.);
     #ifdef USE_BATCHING
      siteVertex=batchingMatrix*siteVertex;
     #endif
     #ifdef USE_INSTANCING
      siteVertex=instanceMatrix*siteVertex;
     #endif
     vShrineUVW=(shrineUVW*modelMatrix*siteVertex).xyz;
     #include <project_vertex>`)
   shader.fragmentShader='uniform highp sampler3D shrineIrradiance; varying vec3 vShrineUVW;\n'+
    shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec4 pool=texture(shrineIrradiance,vShrineUVW);
     float facet=1.;
     #ifdef STANDARD
      vec3 worldN=transformDirectionByInverseViewMatrix(normal,viewMatrix);
      // Soft, view-dependent reflection of the illuminated shrines on polished
      // stone. Only the flat hall floor needs these two additional samples.
      const vec3 volumeSize=vec3(${dims.map(n=>(n/density).toFixed(1)).join(',')});
      vec3 siteP=vShrineUVW*volumeSize+vec3(${origin.map(n=>n.toFixed(1)).join(',')});
      if(!isOrthographic && abs(siteP.y-.56)<.045 && abs(siteP.x-14.5)<7. && abs(siteP.z-20.)<7.7 && worldN.y>.98){
       vec3 ray=reflect(normalize(siteP-cameraPosition),vec3(0.,1.,0.));
       vec3 stepUVW=ray/(volumeSize*max(.16,ray.y));
       vec3 sheen=texture(shrineIrradiance,vShrineUVW+stepUVW*1.85).rgb;
       sheen+=.4*texture(shrineIrradiance,vShrineUVW+stepUVW*3.74).rgb;
       outgoingLight+=sheen*.34*(1.-smoothstep(.23,.93,ray.y));
      }
      facet=.72+.32*max(0.,dot(worldN,normalize(vec3(-.33,.73,.6))));
     #endif
     ${m.isMeshBasicMaterial?'outgoingLight*=vec3(.03,.042,.082);':''}
     outgoingLight+=diffuseColor.rgb*pool.rgb*${range.toFixed(1)}*facet;
     outgoingLight+=vec3(1.,.135,.02)*pool.a;
     #include <opaque_fragment>`)
  }
  m.needsUpdate=true
 }
 scene.traverse(o=>{
  if(!o.isMesh)return
  if(Array.isArray(o.material))o.material.forEach(bind)
  else bind(o.material)
 })
 return ()=>saved.forEach((state,m)=>{state.active=false;m.needsUpdate=true})
}
module.exports={bindNight}
