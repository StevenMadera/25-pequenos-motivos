import { useState } from "react";
import { Download, Share2, Volume2 } from "lucide-react";
import { day10 } from "./day10.config";
import { exportLetter } from "./engine/exportImage";
export default function Delivered({ text, reply, onAgain, onRewrite, onTrack }: { text:string; reply:string; onAgain:()=>void; onRewrite:()=>void; onTrack:(event:string)=>void }) {
 const [opened,setOpened]=useState(false);
 const [confirmRewrite,setConfirmRewrite]=useState(false);
 const [busy,setBusy]=useState(false);
 const save=async()=>{setBusy(true);try{const blob=await exportLetter(text,reply);const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="carta-para-paula.png";a.click();URL.revokeObjectURL(url);onTrack("day10_save_image");}catch{try{await navigator.clipboard.writeText(text+(reply?"\n\nRespuesta: "+reply:""));}catch{}}finally{setBusy(false)}};
 const share=async()=>{try{const blob=await exportLetter(text,reply);const file=new File([blob],"carta-para-paula.png",{type:"image/png"});if(navigator.canShare?.({files:[file]})&&navigator.share){await navigator.share({title:"Una carta para ti",files:[file]});onTrack("day10_share");}else await save();}catch(e){if(e instanceof Error&&e.name==="AbortError")return;await save();}};
 return <main className="d10-delivered"><div className="d10-envelope" onClick={()=>setOpened(true)}><div className="d10-envelope-flap"/><span>♡</span></div><p className="d10-stamp">{day10.final.sello}</p><small>{day10.final.lugar} · {day10.final.fecha}</small><h2>Hay cartas que merecen quedarse.</h2>
 {opened&&<article className="d10-archive-paper"><p>Bogotá, 10 de diciembre de 2026 · Para: Paula</p><div>{text}</div>{reply&&<aside><b>Tu respuesta</b><br/>{reply}</aside>}<strong>Steven</strong></article>}
 <div className="d10-actions"><button onClick={()=>void save()} disabled={busy}><Download size={16}/>{day10.final.guardar}</button><button onClick={()=>void share()}><Share2 size={16}/>{day10.final.compartir}</button><button onClick={()=>setOpened(v=>!v)}><Volume2 size={16}/>{opened?"Cerrar carta":day10.final.leerDeNuevo}</button><button onClick={()=>setConfirmRewrite(true)}>{day10.final.reescribir}</button></div>{confirmRewrite&&<div className="d10-confirm"><section><h3>¿Quieres empezar de nuevo?</h3><p>La carta volverá a estar en blanco y tu respuesta actual se borrará.</p><button onClick={()=>setConfirmRewrite(false)}>Seguir leyendo</button><button onClick={onRewrite}>Sí, reescribir</button></section></div>}</main>
}
