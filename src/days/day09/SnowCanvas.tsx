import { useEffect, useRef } from 'react'
import { createFlakes, burstFlakes, stepFlakes, type Flake } from './engine/snow'
import { THEME } from './engine/theme'
interface Props { impulse:number; strength:number; reduced:boolean; finale:boolean; onCalm:()=>void; onUnavailable?:()=>void }
export default function SnowCanvas({impulse,strength,reduced,finale,onCalm,onUnavailable}:Props) {
 const canvas=useRef<HTMLCanvasElement>(null), flakesRef=useRef<Flake[]>([])
 const size=useRef({w:360,h:360}), moundRef=useRef<Float32Array>(new Float32Array(180))
 const calm=useRef(0), notified=useRef(true), storm=useRef(0), onCalmRef=useRef(onCalm)
 onCalmRef.current=onCalm
 useEffect(()=>{
  const el=canvas.current,ctx=el?.getContext('2d')
  if(!el||!ctx){onUnavailable?.();return}
  let raf=0,last=0,time=0
  const resize=()=>{
   const rect=el.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,THEME.dprMax)
   const w=Math.max(1,rect.width),h=Math.max(1,rect.height)
   size.current={w,h};el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)
   moundRef.current=new Float32Array(Math.ceil(w/2))
   flakesRef.current=createFlakes(reduced?THEME.reducedParticleCount:THEME.particleCount,w,h)
  }
  resize();const observer=new ResizeObserver(resize);observer.observe(el)
  const tick=(now:number)=>{
   if(document.hidden){last=0;raf=0;return}
   const dt=last?Math.min((now-last)/1000,THEME.maxDelta):0;last=now;time+=dt
   const {w,h}=size.current;ctx.clearRect(0,0,w,h)
   ctx.save();ctx.beginPath();ctx.arc(w/2,h/2,w*.485,0,Math.PI*2);ctx.clip()
   storm.current=Math.max(0,storm.current-dt*.78)
   const energy=stepFlakes(flakesRef.current,dt,w,h,time,moundRef.current,storm.current)
   for(const f of flakesRef.current){ctx.beginPath();ctx.fillStyle=`rgba(255,244,231,${f.alpha})`;ctx.shadowBlur=f.r*3;ctx.shadowColor='rgba(255,231,213,.55)';ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill()}
   ctx.shadowBlur=0;ctx.beginPath();ctx.moveTo(0,h*.82-moundRef.current[0])
   for(let i=0;i<moundRef.current.length;i++)ctx.lineTo(i*2,h*.82-moundRef.current[i])
   ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fillStyle='rgba(255,240,231,.28)';ctx.fill()
   ctx.restore()
   if(energy<THEME.calmEnergy){calm.current+=dt*1000;if(calm.current>THEME.calmDurationMs&&!notified.current){notified.current=true;onCalmRef.current()}}else calm.current=0
   raf=requestAnimationFrame(tick)
  }
  const start=()=>{if(!document.hidden&&!raf)raf=requestAnimationFrame(tick)}
  const visibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0}else start()}
  document.addEventListener('visibilitychange',visibility)
  start()
  return()=>{cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener('visibilitychange',visibility)}
 },[reduced])
 useEffect(()=>{
  if(!impulse)return
  notified.current=false;calm.current=0;storm.current=1
  const {w,h}=size.current
  burstFlakes(flakesRef.current,strength,w,h)
  const mound=moundRef.current
  for(let i=0;i<mound.length;i++)mound[i]*=.48
 },[impulse])
 useEffect(()=>{if(finale){storm.current=.2;for(const f of flakesRef.current){f.vx*=.25;f.vy*=.25}}},[finale])
 return <canvas ref={canvas} className="d9-snow" aria-hidden="true"/>
}
