const lib=process.env.LIB||'./node_modules'
require(lib+'/esbuild').buildSync({entryPoints:['viewer.tsx'],nodePaths:[lib],bundle:true,minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},outfile:'dist/viewer.js'})
