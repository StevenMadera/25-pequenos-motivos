import { useState } from "react";
import Keyboard from "./Keyboard";
import { day10 } from "./day10.config";
export default function ReplyEditor({ value, onChange, onSend, onSkip }: { value:string; onChange:(v:string)=>void; onSend:()=>void; onSkip:()=>void }) {
 const [upper,setUpper]=useState(false);
 const add=(v:string)=>{if(value.length<280)onChange(value+(upper?v.toLocaleUpperCase("es-CO"):v));};
 const accent=(key:string)=>{const map:Record<string,string>={a:"á",e:"é",i:"í",o:"ó",u:"ú",n:"ñ"};if(map[key])add(map[key]);};
 return <section className="d10-reply"><p className="d10-reply-prompt">TU RESPUESTA</p><div className="d10-reply-paper">{value||day10.pd.placeholder}</div><small>{value.length} / 280</small>
  <div className="d10-reply-actions"><button onClick={()=>setUpper(v=>!v)} aria-pressed={upper}>⇧ Mayús.</button><button onClick={onSend} disabled={!value.trim()}>Enviar</button><button onClick={onSkip}>{day10.pd.botonOmitir}</button></div>
  <Keyboard next={null} free onKey={add} onHold={accent} onSpace={()=>add(" ")} onBackspace={()=>onChange(value.slice(0,-1))}/>
 </section>
}
