import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import Backdrop from './Backdrop'
import SnowGlobe from './SnowGlobe'
import Base from './Base'
import PhraseRibbon from './PhraseRibbon'
import { day09 } from './day09.config'
import { useShakeDetector } from './useShakeDetector'
import { THEME } from './engine/theme'
import './day09.module.css'
interface Props { onClose?:()=>void; onComplete?:()=>void; onTrack?:(event:string,day:number,metadata?:{interaction?:string;attemptNumber?:number})=>void }
export default function Day09({onClose,onComplete,onTrack}:Props) {
 const [shakeCount,setShakeCount]=useState(0),[impulse,setImpulse]=useState(0),[phrase,setPhrase]=useState(''),[finale,setFinale]=useState(false),[lit,setLit]=useState(false),[entrance,setEntrance]=useState(false)
 const [shakeButton,setShakeButton]=useState(false),[musicOn,setMusicOn]=useState(false)
 const finished=useRef(false),timer=useRef<number|undefined>(undefined)
 const reduced=typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches
 const shake=useCallback((force=1)=>{if(finished.current)return;setShakeCount(n=>{const next=n+1;onTrack?.('day9_shake',9,{attemptNumber:next,interaction:'shake'});setPhrase('');setImpulse(v=>v+1);setShakeButton(!reduced);window.setTimeout(()=>setShakeButton(false),reduced?0:THEME.shakeMs);return next})},[onTrack,reduced])
 const calm=useCallback(()=>{if(shakeCount===0||finished.current)return;if(shakeCount<=day09.frases.length){const next=day09.frases[shakeCount-1];setPhrase(next);onTrack?.('day9_phrase_seen',9,{attemptNumber:shakeCount})}else{finished.current=true;setFinale(true);setLit(true);setPhrase(day09.final.frase);onTrack?.('day9_final',9);onComplete?.()}},[shakeCount,onTrack,onComplete])
 const detector=useShakeDetector(()=>shake(1))
 useEffect(()=>{onTrack?.('day9_open',9);const t=window.setTimeout(()=>setEntrance(true),THEME.entranceMs);return()=>window.clearTimeout(t)},[onTrack])
 useEffect(()=>{if(!finale)return;timer.current=window.setTimeout(()=>setImpulse(v=>v+1),800);return()=>window.clearTimeout(timer.current)},[finale])
 const restart=()=>{finished.current=false;setShakeCount(0);setPhrase('');setFinale(false);setImpulse(v=>v+1);setLit(true)}
 const buttonShake=()=>{if(finished.current)return;shake(1)}
 return <main className="day09" role="dialog" aria-modal="true" aria-label="Una bola de nieve para ti">
  <Backdrop/>
  <button className="d9-close" onClick={onClose} aria-label="Volver al calendario"><ArrowLeft size={19}/></button>
  <header className="d9-heading"><span className="d9-title">{day09.titulo}</span><small>{finale?'PARA GUARDAR ESTE INSTANTE':'UN PEQUEÑO INVIERNO PARA DOS'}</small></header>
  <motion.section className="d9-object" initial={{y:-90,opacity:0,scale:.92}} animate={entrance?{y:0,opacity:1,scale:1}:{y:-90,opacity:0,scale:.92}} transition={{duration:1.1,ease:[.2,.8,.2,1]}}>
   <div className={`d9-globe-holder ${shakeButton?'is-shaking':''}`}><SnowGlobe impulse={impulse} lit={lit} finale={finale} onCalm={calm} onShake={shake}/></div>
   <Base plaque={day09.placa.texto} audio={day09.audio} onMusic={v=>{setMusicOn(v);onTrack?.('day9_music',9,{interaction:v?'on':'off'})}}/>
  </motion.section>
  <AnimatePresence mode="wait">{!phrase&&<motion.p key="instruction" className="d9-instruction" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>{shakeCount?day09.instrucciones.siguiente:day09.instrucciones.inicio}</motion.p>}</AnimatePresence>
  <div className="d9-ribbon-slot" aria-live="polite">{phrase&&<PhraseRibbon phrase={phrase} signature={finale?day09.final.firma:undefined} final={finale}/>}</div>
  {!finale&&<button className="d9-shake-button" onClick={buttonShake}>{day09.instrucciones.boton}</button>}
  {detector.permissionNeeded&&<button className="d9-motion-button" onClick={detector.requestMotion}>Activar movimiento</button>}
  {finale&&<button className="d9-restart" onClick={restart}>{day09.agitarOtraVez}</button>}
  <footer className="d9-footer">HECHO CON CARIÑO <span>✦</span></footer>
 </main>
}
