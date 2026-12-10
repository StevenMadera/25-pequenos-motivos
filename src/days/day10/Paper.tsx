import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { day10 } from "./day10.config";
type Extra = typeof day10.extras[number];
export default function Paper({ text, complete = false, extras = day10.extras }: { text: string; complete?: boolean; extras?: Extra[] }) {
 const ref = useRef<HTMLDivElement>(null);
 useEffect(()=>{ if(ref.current) ref.current.scrollTop=ref.current.scrollHeight; },[text]);
 const paragraphs=text.split("\n\n");
 const emphasized=day10.carta.flatMap(paragraph=>[...paragraph.matchAll(/\*(.*?)\*/g)].map(match=>match[1]));
 const renderParagraph=(value:string):ReactNode=>{
  if(!emphasized.length)return value;
  const nodes:ReactNode[]=[];let position=0;let key=0;
  while(position<value.length){
   const found=emphasized.map(phrase=>({phrase,index:value.toLocaleLowerCase().indexOf(phrase.toLocaleLowerCase(),position)})).filter(match=>match.index>=position).sort((a,b)=>a.index-b.index)[0];
   if(!found){nodes.push(value.slice(position));break;}
   if(found.index>position)nodes.push(value.slice(position,found.index));
   nodes.push(<span className="d10-red-ink" key={key++}>{value.slice(found.index,found.index+found.phrase.length)}</span>);
   position=found.index+found.phrase.length;
  }
  return nodes;
 };
 return <div className={`d10-paper-scroll ${complete?"is-complete":""}`} ref={ref}><article className="d10-paper">
  <header><span>{day10.encabezado[0]}</span><span>{day10.encabezado[1]}</span></header>
  <div className="d10-printed">{paragraphs.map((paragraph,index)=><div className="d10-paper-paragraph" key={index}>{renderParagraph(paragraph)}
   {extras.filter(extra=>extra.despuesDeParrafo===index&&paragraph.length>=((day10.carta[index]||"").replaceAll("*","").length)).map((extra,i)=>extra.tipo==="nota"?<aside className="d10-margin-note" key={i}>{extra.texto}</aside>:<figure className="d10-polaroid" key={i}><img src={extra.src} alt={extra.pie||"Recuerdo compartido"} onError={event=>{event.currentTarget.style.display="none"}}/><figcaption>{extra.pie||"Un recuerdo para guardar"}</figcaption></figure>)}
  </div>)}</div>
  {complete&&<div className="d10-signature">{day10.firma}</div>}
 </article></div>
}
