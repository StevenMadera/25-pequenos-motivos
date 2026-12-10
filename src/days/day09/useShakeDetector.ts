import { useCallback, useEffect, useRef, useState } from 'react'
import { THEME } from './engine/theme'

type MotionConstructor = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<string>
}

export function useShakeDetector(onShake:()=>void) {
  const callback=useRef(onShake)
  callback.current=onShake
  const last=useRef(0)
  const motionBase=useRef(0)
  const listener=useRef<((event:DeviceMotionEvent)=>void)|null>(null)
  const [motionAvailable,setMotionAvailable]=useState(false)
  const [permissionNeeded,setPermissionNeeded]=useState(false)

  const accept=useCallback(()=>{
    const now=Date.now()
    if(now-last.current<THEME.shakeCooldownMs)return false
    last.current=now
    callback.current()
    return true
  },[])

  const attach=useCallback(()=>{
    if(listener.current)return
    const handler=(event:DeviceMotionEvent)=>{
      const acceleration=event.accelerationIncludingGravity
      if(!acceleration)return
      const magnitude=Math.hypot(acceleration.x||0,acceleration.y||0,acceleration.z||0)
      if(motionBase.current===0)motionBase.current=magnitude
      const delta=Math.abs(magnitude-motionBase.current)
      motionBase.current=motionBase.current*.92+magnitude*.08
      if(delta>THEME.motionThreshold)accept()
    }
    listener.current=handler
    window.addEventListener('devicemotion',handler)
  },[accept])

  useEffect(()=>{
    const api=window.DeviceMotionEvent as MotionConstructor|undefined
    setMotionAvailable(Boolean(api))
    setPermissionNeeded(Boolean(api&&typeof api.requestPermission==='function'))
    if(api&&typeof api.requestPermission!=='function')attach()
    return()=>{
      if(listener.current)window.removeEventListener('devicemotion',listener.current)
      listener.current=null
    }
  },[attach])

  const requestMotion=useCallback(async()=>{
    const api=window.DeviceMotionEvent as MotionConstructor|undefined
    if(!api)return
    try{
      const result=api.requestPermission?await api.requestPermission():'granted'
      if(result==='granted'){
        setPermissionNeeded(false)
        setMotionAvailable(true)
        attach()
      }else{
        setMotionAvailable(false)
        setPermissionNeeded(false)
      }
    }catch{
      setMotionAvailable(false)
      setPermissionNeeded(false)
    }
  },[attach])

  return {accept,requestMotion,motionAvailable,permissionNeeded}
}
