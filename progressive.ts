import {register} from './detail.cjs'
import {Loader} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {useLoader} from '@react-three/fiber'

export const hd=new URLSearchParams(location.search).get('hd')==='1'
const loaded=new Set<string>(),pending=new Set<string>()
export function progress(){
 const total=pending.size+loaded.size
 return total&&pending.size?' · '+loaded.size+'/'+total:''
}
class BuildingLoader extends Loader {
 load(url:string,done:any,_progress:any,error:any){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),hd?90000:35000)
  pending.add(url)
  const parse=async()=>{
   const r=await fetch(url,{signal:controller.signal})
   if(!r.ok)throw Error('Model '+r.status+' '+url)
   const buffer=await r.arrayBuffer()
   const bytes=url.includes('.glb?')?buffer:gunzipSync(new Uint8Array(buffer)).buffer
   const model=await new GLTFLoader().parseAsync(bytes,'./')
   const name=url.slice(2).split(/-lite|[.]/)[0]
   register(name,model,hd)
   return model
  }
  parse().then(model=>{loaded.add(url);done(model)},error).finally(()=>{
   clearTimeout(timer)
   pending.delete(url)
  })
 }
}
const path=(name:string)=>{
 if(name==='storage')return './storage-584.bin'
 const version=name==='pavilion'?619:name==='washrooms'?635:['grounds','ceremony'].includes(name)?590:583
 return './'+name+(hd?'.glb':'-lite.bin')+'?v='+version
}
export function useBuilding(name:string){
 return useLoader(BuildingLoader,path(name)) as any
}
export function preload(names:string[]){
 for(const name of names)useLoader.preload(BuildingLoader,path(name))
}
