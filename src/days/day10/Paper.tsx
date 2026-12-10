import { useEffect, useRef } from "react";
export default function Paper({ text, complete = false }: { text: string; complete?: boolean }) {
 const ref = useRef<HTMLDivElement>(null);
 useEffect(()=>{ if(ref.current) ref.current.scrollTop=ref.current.scrollHeight; },[text]);
 return <div className={`d10-paper-scroll ${complete?"is-complete":""}`} ref={ref}><article className="d10-paper">
  <header><span>Bogotá, 10 de diciembre de 2026</span><span>Para: Paula</span></header>
  <div className="d10-printed">{text.split("").map((char,i)=><span key={i} className={char==="\n"?"d10-newline":""}>{char==="\n"?"\n":char}</span>)}</div>
  {complete&&<div className="d10-signature">Steven</div>}
 </article></div>
}
