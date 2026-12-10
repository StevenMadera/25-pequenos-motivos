import { useState } from "react";
import { Download, Share2, Volume2 } from "lucide-react";
import { day10 } from "./day10.config";
import { exportLetter } from "./engine/exportImage";
export default function Delivered({ text, reply, onAgain, onRewrite, onComplete }: { text:string; reply:string; onAgain:()=>void; onRewrite:()=>void; onComplete:()=>void }) {
 const [busy,setBusy]=useState(false);
 const save=async()=>{setBusy(true);try{const blob=await exportLetter(text,reply);const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="carta-para-paula.png";a.click();URL.revokeObjectURL(url);}catch{try{await navigator.clipboard.writeText(text+(reply?"\n\nRespuesta: "+reply:""));}catch{}}finally{setBusy(false)}};
 const share=async()=>{try{const blob=await exportLetter(text,reply);const file=new File([blob],"carta-para-paula.png",{type:"image/png"});if(navigator.canShare?.({files:[file]})&&navigator.share)await navigator.share({title:"Una carta para ti",files:[file]});else await save();}catch(e){if(e instanceof Error&&e.name==="AbortError")return;await save();}};
 return <main className="d10-delivered"><div className="d10-envelope" onClick={onAgain}><div className="d10-envelope-flap"/><span>♡</span></div><p className="d10-stamp">{day10.final.sello}</p><small>{day10.final.lugar} · {day10.final.fecha}</small><h2>Hay cartas que merecen quedarse.</h2><div className="d10-actions"><button onClick={()=>void save()} disabled={busy}><Download size={16}/>{day10.final.guardar}</button><button onClick={()=>void share()}><Share2 size={16}/>{day10.final.compartir}</button><button onClick={onAgain}><Volume2 size={16}/>{day10.final.leerDeNuevo}</button><button onClick={onRewrite}>Volver a escribirla</button></div></main>
}
