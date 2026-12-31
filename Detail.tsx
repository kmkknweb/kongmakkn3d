import {Vector3} from 'three'
import {useLayoutEffect,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {streaming,targets} from './detail.cjs'

// In a demand-rendered scene the last frame arrives before the user has
// stopped for long enough. The timer runs after that frame, without polling.
export function Detail({view}:{view:string}){
 const {get,invalidate}=useThree()
 const ref=useRef<ReturnType<typeof streaming>|null>(null)
 const timer=useRef<number>(0)
 useLayoutEffect(()=>{
  const manager=streaming(invalidate)
  ref.current=manager
  return ()=>{window.clearTimeout(timer.current);manager.dispose();ref.current=null}
 },[invalidate])
 useFrame(()=>{
  window.clearTimeout(timer.current)
  timer.current=window.setTimeout(()=>{
   const {scene,camera,size,gl,controls}=get()
   const focus=(controls as any)?.getTarget?.(new Vector3())
   ref.current?.update(targets(scene,camera,size,focus,gl.capabilities.maxTextureSize,view))
  },190)
 })
 return null
}
