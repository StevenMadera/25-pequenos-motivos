import { motion } from "framer-motion";
const rows=["qwertyuiop","asdfghjklñ","zxcvbnm"];
export default function Keyboard({ next, onKey, onHold, free = false, onSpace, onBackspace, guide = false }: { next:string|null; onKey:(key:string)=>void; onHold:(key:string)=>void; free?:boolean; onSpace?:()=>void; onBackspace?:()=>void; guide?:boolean }) {
 return <div className="d10-keyboard" aria-label="Teclado de máquina de escribir">
  {rows.map((row)=><div className="d10-key-row" key={row}>{[...row].map(key=><motion.button type="button" key={key} className={`d10-key ${next===key?"is-next":""}`} aria-label={`Letra ${key}`} onClick={()=>onKey(key)} onPointerDown={()=>{if((free||next===key)){const id=window.setTimeout(()=>onHold(key),520);(window as Window&{__d10hold?:number}).__d10hold=id}}} onPointerUp={()=>{const w=window as Window&{__d10hold?:number};if(w.__d10hold)window.clearTimeout(w.__d10hold)}} onPointerLeave={()=>{const w=window as Window&{__d10hold?:number};if(w.__d10hold)window.clearTimeout(w.__d10hold)}} whileTap={{scale:.88,y:3}}>{key}{guide&&next===key&&<span className='d10-guide-finger'>☝</span>}</motion.button>)}</div>)}
  {free&&<div className="d10-key-row d10-punctuation">{["¿","?","¡","!",".",",",":",";","-","…"].map(mark=><button type="button" className="d10-key d10-special" key={mark} onClick={()=>onKey(mark)}>{mark}</button>)}</div>}
  <div className="d10-key-row d10-bottom-row"><button className="d10-key d10-special" onClick={onBackspace} aria-label="Borrar">⌫</button><button className="d10-key d10-space" onClick={onSpace} aria-label="Espacio">ESPACIO</button><button className="d10-key d10-special" onClick={()=>onKey("ñ")} aria-label="Ñ">Ñ</button></div>
 </div>
}
