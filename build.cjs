const path=require('node:path')
const lib=path.resolve(process.env.LIB||'./node_modules')
// Node-based geometry tests use require('three'). In the browser, all consumers
// must share the ESM entry, including the CommonJS door helpers.
require(lib+'/esbuild').build({
 entryPoints:['viewer.tsx'],nodePaths:[lib],bundle:true,minify:true,jsx:'automatic',
 define:{'process.env.NODE_ENV':'"production"'},outfile:'dist/viewer.js',
 plugins:[{name:'three-browser',setup(build){
  build.onResolve({filter:/^three$/},()=>({path:path.join(lib,'three/build/three.module.js')}))
  build.onEnd(result=>{
   if(!result.errors.length&&require('fs').readFileSync('dist/viewer.js','utf8').includes('process.emitWarning('))
    throw Error('Node-only dependencies in browser bundle')
  })
 }}]
}).catch(()=>{process.exitCode=1})
