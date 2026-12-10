import { useCallback, useEffect, useRef, useState } from 'react'
import { THEME } from './engine/theme'
export function useShakeDetector(onShake:()=>void) {
 const callback=useRef(onShake);callback.current=onShake
 const last=useRef(0),motionBase=useRef(0),[motionAvailable,setMotionAvailable]=useState(false),[permissionNeeded,setPermissionNeeded]=useState(false)
 const accept=useCallback(()=>{const now=Date.now();if(now-last.current<THEME.shakeCooldownMs)return false;last.current=now;callback.current();return true},[])
 useEffect(()=>{const api=window.DeviceMotionEvent as typeof DeviceMotionEvent & {requestPermission?:()=>Promise<string>}
  setMotionAvailable(Boolean(api))
  setPermissionNeeded(Boolean(api&&typeof api.requestPermission==='function'))
  if(!api||typeof api.requestPermission==='function')return
  const handler=(e:DeviceMotionEvent)=>{const a=e.accelerationIncludingGravity;if(!a)return;const mag=Math.hypot(a.x||0,a.y||0,a.z||0);if(motionBase.current===0)motionBase.current=mag;const delta=Math.abs(mag-motionBase.current);motionBase.current=motionBase.current*.92+mag*.08;if(delta>THEME.motionThreshold)accept()}
  window.addEventListener('devicemotion',handler);return()=>window.removeEventListener('devicemotion',handler)
 },[accept])
 const requestMotion=useCallback(async()=>{const api=window.DeviceMotionEvent as typeof DeviceMotionEvent & {requestPermission?:()=>Promise<string>};if(!api)return;try{const result=api.requestPermission?await api.requestPermission():'granted';if(result==='granted'){setPermissionNeeded(false);setMotionAvailable(true);const handler=(e:DeviceMotionEvent)=>{const a=e.accelerationIncludingGravity;if(!a)return;const mag=Math.hypot(a.x||0,a.y||0,a.z||0);if(motionBase.current===0)motionBase.current=mag;const delta=Math.abs(mag-motionBase.current);motionBase.current=motionBase.current*.92+mag*.08;if(delta>THEME.motionThreshold)accept()};window.addEventListener('devicemotion',handler)}}catch{setMotionAvailable(false);setPermissionNeeded(false)}},[accept])
 return {accept,requestMotion,motionAvailable,permissionNeeded}
}
