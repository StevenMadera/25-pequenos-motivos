import { useEffect, useRef } from "react";
const RED_PHRASE = "estamos del mismo lado";
export default function Paper({ text, complete = false }: { text: string; complete?: boolean }) {
 const ref = useRef<HTMLDivElement>(null);
 useEffect(()=>{ if(ref.current) ref.current.scrollTop=ref.current.scrollHeight; },[text]);
 const renderText=()=>{
  const parts=text.split(new RegExp(`(${RED_PHRASE})`,"gi"));
  return parts.map((part,i)=>part.toLowerCase()===RED_PHRASE?<span className="d10-red-ink" key={i}>{part}</span>:<span key={i}>{part}</span>);
 };
 return <div className={`d10-paper-scroll ${complete?"is-complete":""}`} ref={ref}><article className="d10-paper">
  <header><span>Bogotá, 10 de diciembre de 2026</span><span>Para: Paula</span></header>
  <div className="d10-printed">{renderText()}</div>
  {complete&&<div className="d10-signature">Steven</div>}
 </article></div>
}
