import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import GlobeScene from './GlobeScene'
import SnowCanvas from './SnowCanvas'
import { THEME } from './engine/theme'
interface Props { impulse:number; strength:number; lit:boolean; finale:boolean; onCalm:()=>void; onShake:(force:number)=>void; onUnavailable?:()=>void }
export default function SnowGlobe({impulse,strength,lit,finale,onCalm,onShake,onUnavailable}:Props) {
 const reduced=useReducedMotion()??false, last=useRef(0), [tilt,setTilt]=useState(0)
 const endDrag=(_:MouseEvent|TouchEvent|PointerEvent,info:{velocity:{x:number;y:number};offset:{x:number;y:number}})=>{
  const speed=Math.hypot(info.velocity.x,info.velocity.y)
  setTilt(Math.max(-6,Math.min(6,info.velocity.x/90)))
  if(speed>THEME.shakeThreshold||Math.hypot(info.offset.x,info.offset.y)>70){if(Date.now()-last.current>THEME.shakeCooldownMs){last.current=Date.now();onShake(Math.min(1.8,speed/650+.65))}}
  window.setTimeout(()=>setTilt(0),180)
 }
 return <motion.div className={`d9-globe ${lit?'is-lit':''}`} drag dragMomentum={false} dragSnapToOrigin dragElastic={.12}
  dragConstraints={{left:-24,right:24,top:-18,bottom:18}} onDragEnd={endDrag}
  animate={{rotate:tilt}} transition={{type:'spring',stiffness:THEME.spring.stiffness,damping:THEME.spring.damping}}
  whileTap={reduced?undefined:{scale:1.015}} aria-label="Bola de nieve interactiva. Arrastra para agitar">
  <div className="d9-globe-inner"><GlobeScene lit={lit}/><SnowCanvas impulse={impulse} strength={strength} reduced={reduced} finale={finale} onCalm={onCalm} onUnavailable={onUnavailable}/>
   <div className="d9-glass-shade"/><div className="d9-glass-reflection"/><div className="d9-glass-edge"/>
  </div>
 </motion.div>
}
