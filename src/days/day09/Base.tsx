import { useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
interface Props { plaque:string; audio:string|null; soundLabel:string; onMusic?:(enabled:boolean)=>void }
export default function Base({plaque,audio,soundLabel,onMusic}:Props) {
 const [enabled,setEnabled]=useState(false),[turn,setTurn]=useState(0),audioRef=useRef<HTMLAudioElement>(null)
 const toggle=()=>{if(!audio)return;const next=!enabled;setEnabled(next);onMusic?.(next);if(audioRef.current){audioRef.current.volume=.18;if(next)void audioRef.current.play().catch(()=>setEnabled(false));else{audioRef.current.pause();audioRef.current.currentTime=0}}}
 const spin=()=>setTurn(v=>v+1)
 return <div className="d9-base-wrap">
  <div className="d9-base-top"/><div className="d9-base-gold"/><div className="d9-base-wood"/>
  <div className="d9-plaque">{plaque}</div>
  <button className="d9-winder" type="button" aria-label="Girar la llave de la caja de música" onPointerDown={spin}><span style={{transform:`rotate(${turn*145}deg)`}}>✥</span></button>
  {audio&&<><audio ref={audioRef} src={audio.startsWith('/')?`${import.meta.env.BASE_URL.replace(/\/$/,'')}${audio}`:audio} loop preload="none"/><button className="d9-sound" onClick={toggle} aria-label={enabled?'Desactivar sonido':soundLabel}>{enabled?<Volume2 size={15}/>:<VolumeX size={15}/>}</button></>}
 </div>
}
