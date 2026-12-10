import { useEffect, useRef } from 'react'
import { createFlakes, burstFlakes, stepFlakes } from './engine/snow'
import { THEME } from './engine/theme'
interface Props { impulse:number; reduced:boolean; finale:boolean; onCalm:()=>void }
export default function SnowCanvas({impulse,reduced,finale,onCalm}:Props) {
 const canvas=useRef<HTMLCanvasElement>(null), calm=useRef(0), notified=useRef(false)
 const onCalmRef=useRef(onCalm); onCalmRef.current=onCalm
 useEffect(()=>{
  const el=canvas.current, ctx=el?.getContext('2d')
  if(!el||!ctx) return
  let width=360,height=360,raf=0,last=0,time=0,energy=0
  let mound=new Float32Array(180), flakes=createFlakes(reduced?THEME.reducedParticleCount:THEME.particleCount,width,height)
  const resize=()=>{
   const rect=el.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,THEME.dprMax)
   width=Math.max(1,rect.width);height=Math.max(1,rect.height)
   el.width=Math.round(width*dpr);el.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)
   mound=new Float32Array(Math.ceil(width/2))
  }
  resize();const observer=new ResizeObserver(resize);observer.observe(el)
  const tick=(now:number)=>{
   if(document.hidden){last=0;raf=requestAnimationFrame(tick);return}
   const dt=last?Math.min((now-last)/1000,THEME.maxDelta):0;last=now;time+=dt
   ctx.clearRect(0,0,width,height)
   ctx.save();ctx.beginPath();ctx.arc(width/2,height/2,width*.485,0,Math.PI*2);ctx.clip()
   energy=stepFlakes(flakes,dt,width,height,time,mound)
   for(const f of flakes){ctx.beginPath();ctx.fillStyle=`rgba(255,244,231,${f.alpha})`;ctx.shadowBlur=f.r*3;ctx.shadowColor='rgba(255,231,213,.55)';ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill()}
   ctx.shadowBlur=0;ctx.beginPath();ctx.moveTo(0,height*.82-mound[0])
   for(let i=0;i<mound.length;i++)ctx.lineTo(i*2,height*.82-mound[i])
   ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.closePath();ctx.fillStyle='rgba(255,240,231,.28)';ctx.fill()
   ctx.restore()
   if(energy<THEME.calmEnergy){calm.current+=dt*1000;if(calm.current>THEME.calmDurationMs&&!notified.current){notified.current=true;onCalmRef.current()}}else calm.current=0
   raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
  return()=>{cancelAnimationFrame(raf);observer.disconnect()}
 },[reduced])
 useEffect(()=>{if(!impulse)return;notified.current=false;calm.current=0;burstFlakes((window as any).__d9Flakes??[],1,360,360)},[impulse])
 return <canvas ref={canvas} className="d9-snow" aria-hidden="true"/>
}
