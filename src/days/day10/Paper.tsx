import { useEffect, useRef } from "react";
import { day10 } from "./day10.config";
type Extra = typeof day10.extras[number];
const escapeRegExp = (value:string) => value.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\const RED_PHRASE = "estamos del mismo lado";");
export default function Paper({ text, complete = false, extras = day10.extras }: { text: string; complete?: boolean; extras?: Extra[] }) {
 const ref = useRef<HTMLDivElement>(null);
 useEffect(()=>{ if(ref.current) ref.current.scrollTop=ref.current.scrollHeight; },[text]);
 const paragraphs=text.split("\n\n");
 const renderParagraph=(value:string)=>{
  const parts=value.split(new RegExp(`(${RED_PHRASE})`,"gi"));
  return parts.map((part,i)=>part.toLowerCase()===RED_PHRASE?<span className="d10-red-ink" key={i}>{part}</span>:<span key={i}>{part}</span>);
 };
 return <div className={`d10-paper-scroll ${complete?"is-complete":""}`} ref={ref}><article className="d10-paper">
  <header><span>{day10.encabezado[0]}</span><span>{day10.encabezado[1]}</span></header>
  <div className="d10-printed">{paragraphs.map((paragraph,index)=><div className="d10-paper-paragraph" key={index}>{renderParagraph(paragraph)}
   {extras.filter(extra=>extra.despuesDeParrafo===index&&paragraph.length>=((day10.carta[index]||"").replaceAll("*","").length)).map((extra,i)=>extra.tipo==="nota"?<aside className="d10-margin-note" key={i}>{extra.texto}</aside>:<figure className="d10-polaroid" key={i}><img src={extra.src} alt={extra.pie||"Recuerdo compartido"} onError={event=>{event.currentTarget.style.display="none"}}/><figcaption>{extra.pie||"Un recuerdo para guardar"}</figcaption></figure>)}
  </div>)}</div>
  {complete&&<div className="d10-signature">{day10.firma}</div>}
 </article></div>
}
