import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import Backdrop from './Backdrop'
import SnowGlobe from './SnowGlobe'
import Base from './Base'
import PhraseRibbon from './PhraseRibbon'
import { day09 } from './day09.config'
import { useShakeDetector } from './useShakeDetector'
import { THEME } from './engine/theme'
import './day09.css'
interface Props { onClose?:()=>void; onComplete?:()=>void; onTrack?:(event:string,day:number,metadata?:{interaction?:string;attemptNumber?:number})=>void }
export default function Day09({onClose,onComplete,onTrack}:Props) {
 const [impulse,setImpulse]=useState(0),[strength,setStrength]=useState(1),[phrase,setPhrase]=useState(''),[finale,setFinale]=useState(false),[lit,setLit]=useState(false),[entrance,setEntrance]=useState(false),[titleVisible,setTitleVisible]=useState(true),[waitingForSnow,setWaitingForSnow]=useState(false)
 const [shakeButton,setShakeButton]=useState(false)
 const finished=useRef(false),timer=useRef<number|undefined>(undefined),settleTimer=useRef<number|undefined>(undefined),shakeCounter=useRef(0),handledShake=useRef(0),pendingShake=useRef(false),calmRef=useRef<()=>void>(()=>undefined)
 const reduced=typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches
 const calm=useCallback(()=>{const count=shakeCounter.current;if(!pendingShake.current||count===0||finished.current||handledShake.current===count)return;pendingShake.current=false;setWaitingForSnow(false);handledShake.current=count;if(count<=day09.frases.length){const next=day09.frases[count-1];setPhrase(next);onTrack?.('day9_phrase_seen',9,{attemptNumber:count})}else{finished.current=true;setFinale(true);setLit(true);setPhrase(day09.final.frase);onTrack?.('day9_final',9);onComplete?.()}},[onTrack,onComplete])
 calmRef.current=calm
 const shake=useCallback((force=1)=>{if(finished.current||pendingShake.current)return;pendingShake.current=true;setWaitingForSnow(true);const next=shakeCounter.current+1;shakeCounter.current=next;onTrack?.('day9_shake',9,{attemptNumber:next,interaction:'shake'});setPhrase('');setStrength(Math.max(.35,Math.min(THEME.maxImpulse,force)));setImpulse(v=>v+1);setShakeButton(!reduced);window.setTimeout(()=>setShakeButton(false),reduced?0:THEME.shakeMs);if(settleTimer.current!==undefined)window.clearTimeout(settleTimer.current);settleTimer.current=window.setTimeout(()=>{if(shakeCounter.current===next)calmRef.current()},5000)},[onTrack,reduced])
 const detector=useShakeDetector(()=>shake(1))
 useEffect(()=>{onTrack?.('day9_open',9);const entranceTimer=window.setTimeout(()=>setEntrance(true),80);const titleTimer=window.setTimeout(()=>setTitleVisible(false),THEME.entranceMs+450);return()=>{window.clearTimeout(entranceTimer);window.clearTimeout(titleTimer);if(settleTimer.current!==undefined)window.clearTimeout(settleTimer.current)}},[onTrack])
 useEffect(()=>{if(!finale)return;timer.current=window.setTimeout(()=>setImpulse(v=>v+1),800);return()=>window.clearTimeout(timer.current)},[finale])
 const restart=()=>{if(settleTimer.current!==undefined)window.clearTimeout(settleTimer.current);finished.current=false;pendingShake.current=false;shakeCounter.current=0;handledShake.current=0;setWaitingForSnow(false);setPhrase('');setFinale(false);setImpulse(v=>v+1);setLit(true)}
 const buttonShake=()=>{if(finished.current||pendingShake.current)return;shake(1)}
 return createPortal(<main className="day09" role="dialog" aria-modal="true" aria-label="Una bola de nieve para ti">
  <Backdrop/>
  <button className="d9-close" onClick={onClose} aria-label="Volver al calendario"><ArrowLeft size={19}/></button>
  <header className="d9-heading"><AnimatePresence>{titleVisible&&<motion.span className="d9-title" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8,filter:'blur(5px)'}} transition={{duration:.7}}>{day09.titulo}</motion.span>}</AnimatePresence><small>{finale?'PARA GUARDAR ESTE INSTANTE':'UN PEQUEÑO INVIERNO PARA DOS'}</small></header>
  {!finale&&<motion.div className="d9-instruction-card" key={waitingForSnow?'wait':phrase?'next':'start'} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>
   <span className="d9-instruction-label">{waitingForSnow?'UN MOMENTO':phrase?'SIGAMOS CON EL CUENTO':'¿QUÉ DEBO HACER?'}</span>
   <p>{waitingForSnow?day09.instrucciones.espera:phrase?day09.instrucciones.siguiente:day09.instrucciones.inicio}</p>
  </motion.div>}
  <motion.section className="d9-object" initial={{y:-90,opacity:0,scale:.92}} animate={entrance?{y:0,opacity:1,scale:1}:{y:-90,opacity:0,scale:.92}} transition={{duration:THEME.entranceMs/1000,ease:[.2,.8,.2,1]}}>
   <div className={'d9-globe-holder '+(shakeButton?'is-shaking':'')}><SnowGlobe impulse={impulse} strength={strength} lit={lit} finale={finale} onCalm={calm} onShake={shake}/></div>
   <Base plaque={day09.placa.texto} audio={day09.audio} soundLabel={day09.instrucciones.sonidoOn} onMusic={v=>{onTrack?.('day9_music',9,{interaction:v?'on':'off'})}}/>
  </motion.section>
  <div className="d9-ribbon-slot" aria-live="polite">{phrase&&<PhraseRibbon phrase={phrase} signature={finale?day09.final.firma:undefined} final={finale} reduced={reduced}/>}</div>
  
  {!finale&&<button className="d9-shake-button" onClick={buttonShake} disabled={waitingForSnow}>{waitingForSnow?'Esperando la nieve…':day09.instrucciones.boton}</button>}
  {detector.permissionNeeded&&<button className="d9-motion-button" onClick={detector.requestMotion}>Activar movimiento</button>}
  {finale&&<div className="d9-final-actions">
   <button className="d9-restart" onClick={restart}>{day09.agitarOtraVez}</button>
   {onClose&&<button className="d9-calendar-button" onClick={onClose}>Volver al calendario</button>}
  </div>}
  <footer className="d9-footer">HECHO CON CARIÑO <span>✦</span></footer>
 </main>, document.body)
}
