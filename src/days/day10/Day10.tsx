import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Volume2, VolumeX } from "lucide-react";
import { day10 } from "./day10.config";
import Scene from "./Scene";
import Typewriter from "./Typewriter";
import Paper from "./Paper";
import Keyboard from "./Keyboard";
import ReplyEditor from "./ReplyEditor";
import Delivered from "./Delivered";
import { tokenize, nextKey, advanceAutomatic, wordEnd } from "./engine/typing";
import { loadProgress, saveProgress, clearProgress, soundEnabled, saveSound } from "./engine/storage";
import { sound, setMuted } from "./engine/sound";
import { THEME } from "./engine/theme";
import "./day10.module.css";

type Phase = "intro" | "prelude" | "typing" | "closing" | "pd" | "delivered" | "archive";
interface Props { onClose?:()=>void; onComplete?:()=>void; onTrack?:(event:string,day:number,metadata?:{interaction?:string})=>void }
export default function Day10({onClose,onComplete,onTrack}:Props) {
 const saved=useMemo(()=>loadProgress(),[]);
 const tokens=useMemo(()=>tokenize(day10.carta),[]);
 const [phase,setPhase]=useState<Phase>(saved.completed?"archive":"intro");
 const [cursor,setCursor]=useState(saved.cursor);
 const cursorRef=useRef(saved.cursor);
 const [printed,setPrinted]=useState(saved.text);
 const printedRef=useRef(saved.text);
 const [reply,setReply]=useState(saved.reply);
 const [soundOn,setSoundOn]=useState(soundEnabled());
 const [strike,setStrike]=useState(0);
 const [auto,setAuto]=useState(false);
 const [showHoldHint,setShowHoldHint]=useState(false);
 const [showGuide,setShowGuide]=useState(false);
 const mistakes=useRef(0);
 const correctCount=useRef(0);
 const holdHintShown=useRef(false);
 const [introText,setIntroText]=useState(false);
 const autoTimer=useRef<number|undefined>(undefined);
 const completedRef=useRef(saved.completed);
 const progressMarks=useRef(new Set<number>());
 const reduced=typeof window!=="undefined"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const currentKey=nextKey(tokens,cursor);
 const progress=cursor/Math.max(tokens.length,1);
 const track=(event:string,metadata?:{interaction?:string})=>onTrack?.(event,10,metadata);
 const update=(nextCursor:number,nextText:string)=>{
   cursorRef.current=nextCursor;printedRef.current=nextText;setCursor(nextCursor);setPrinted(nextText);
   saveProgress({cursor:nextCursor,text:nextText,reply,completed:completedRef.current});
   const percent=nextCursor/tokens.length;
   for(const mark of [25,50,75])if(percent>=mark/100&&!progressMarks.current.has(mark)){progressMarks.current.add(mark);track("day10_progress",{interaction:String(mark)});}
 };
 const finish=useCallback(()=>{
   setAuto(false);completedRef.current=true;
   saveProgress({cursor:tokens.length,text:printedRef.current,reply,completed:true});
   if(day10.pd.habilitada){setPhase("closing");window.setTimeout(()=>setPhase("pd"),900);}
   else{setPhase("closing");window.setTimeout(()=>{setPhase("delivered");onComplete?.();},900);}
   track("day10_complete");
 },[tokens.length,reply,onComplete]);
 useEffect(()=>{
   track("day10_open");
   const t1=window.setTimeout(()=>setIntroText(true),450);
   const t2=window.setTimeout(()=>{setPhase(p=>p==="intro"?"prelude":p);},THEME.introMs+800);
   const t3=window.setTimeout(()=>{setPhase(p=>p==="prelude"?"typing":p);track("day10_start");},THEME.introMs+2600);
   return()=>{clearTimeout(t1);clearTimeout(t2);clearTimeout(t3)};
 },[]);
 useEffect(()=>{setMuted(!soundOn);saveSound(soundOn);},[soundOn]);
 useEffect(()=>{
   const onKey=(e:KeyboardEvent)=>{
    if(phase==="typing"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.length===1&&/[a-zñ]/i.test(e.key)){e.preventDefault();press(e.key.toLowerCase());}
    if(phase==="pd"){if(e.key==="Backspace"){e.preventDefault();setReply(v=>v.slice(0,-1));}else if(e.key===" "){e.preventDefault();setReply(v=>v.length<day10.pd.maxCaracteres?v+" ":v);}else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();setReply(v=>v.length<day10.pd.maxCaracteres?v+e.key:v);}}
   };
   window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey);
 },[phase,reply]);
 useEffect(()=>{const hide=()=>{if(document.hidden){setAuto(false);if(autoTimer.current)clearTimeout(autoTimer.current);}};document.addEventListener("visibilitychange",hide);return()=>document.removeEventListener("visibilitychange",hide)},[]);
 useEffect(()=>{if(phase!=="typing"||!auto)return;const tick=()=>{const c=cursorRef.current;if(c>=tokens.length){finish();return;}let i=c;let s=printedRef.current;const token=tokens[i];if(token.requiresKey){s+=token.char;i++;}const a=advanceAutomatic(tokens,i);s+=a.text;i=a.cursor;update(i,s);setStrike(v=>v+1);sound("type");autoTimer.current=window.setTimeout(tick,THEME.typeCharMs);};autoTimer.current=window.setTimeout(tick,THEME.typeCharMs);return()=>{if(autoTimer.current)clearTimeout(autoTimer.current)}},[phase,auto,tokens,finish]);
 const press=useCallback((key:string)=>{
   if(phase!=="typing"||auto)return;
   const expected=nextKey(tokens,cursorRef.current);
   if(!expected)return;
   if(key!==expected){sound("key");mistakes.current+=1;if(mistakes.current>=3)setShowGuide(true);return;}
   const token=tokens[cursorRef.current];let i=cursorRef.current+1;let s=printedRef.current+token.char;
   const a=advanceAutomatic(tokens,i);s+=a.text;i=a.cursor;
   update(i,s);mistakes.current=0;setShowGuide(false);correctCount.current+=1;if(correctCount.current>=30&&!holdHintShown.current){holdHintShown.current=true;setShowHoldHint(true);track("day10_hold_hint");}setStrike(v=>v+1);sound("type");try{navigator.vibrate?.(6)}catch{}
   if(i>=tokens.length){window.setTimeout(finish,700);return;}
   if(tokens[i-1]?.paragraph!==tokens[i]?.paragraph&&tokens[i-1]?.paragraph!==undefined){sound("bell");}
 },[phase,auto,tokens,finish]);
 const hold=(key:string)=>{
   if(key!==nextKey(tokens,cursorRef.current))return;
   if(cursorRef.current<30)return;
   track("day10_hold_hint");
   let i=cursorRef.current,s=printedRef.current;
   const end=wordEnd(tokens,i);
   const tick=()=>{if(i>=end){update(i,s);if(i>=tokens.length)finish();return;}if(tokens[i].requiresKey){s+=tokens[i].char;i++;const a=advanceAutomatic(tokens,i);s+=a.text;i=a.cursor;}update(i,s);setStrike(v=>v+1);sound("type");if(i>=tokens.length){finish();return;}if(i<end)window.setTimeout(tick,THEME.holdWordMs);};
   tick();
 };
 const autoWrite=()=>{if(phase!=="typing")return;track("day10_auto_write");setAuto(true);};
 const startAgain=()=>{clearProgress();cursorRef.current=0;printedRef.current="";setCursor(0);setPrinted("");setReply("");completedRef.current=false;setPhase("intro");setIntroText(false);progressMarks.current.clear();};
 const close=()=>{saveProgress({cursor:cursorRef.current,text:printedRef.current,reply,completed:completedRef.current});onClose?.();};
 const sendReply=()=>{track("day10_pd_written");setPhase("delivered");saveProgress({cursor:tokens.length,text:printedRef.current,reply,completed:true});onComplete?.();};
 return createPortal(<main className={`day10 ${reduced?"is-reduced":""}`} style={{position:"fixed",inset:0,zIndex:2147483000,width:"100vw",height:"100dvh",minHeight:0,overflow:"hidden",background:"#120d0b"}} role="dialog" aria-modal="true" aria-label="Una carta escrita a máquina">
  <Scene progress={progress}/>
  <button className="d10-close" onClick={close} aria-label="Volver al calendario"><ArrowLeft size={18}/></button>
  <button className="d10-sound" onClick={()=>setSoundOn(v=>!v)} aria-label={soundOn?"Desactivar sonido":"Activar sonido"}>{soundOn?<Volume2 size={18}/>:<VolumeX size={18}/>}</button>
  <header className="d10-heading"><span>DÍA 10 · UNA CARTA ESCRITA PARA TI</span><b>10</b></header>
  <AnimatePresence mode="wait">
   {phase==="intro"&&<motion.section className="d10-intro" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><h1>{day10.intro.titulo}</h1>{introText&&<motion.p initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>{day10.intro.texto}</motion.p>}<small>{day10.intro.instruccion}</small></motion.section>}
   {(phase==="prelude"||phase==="typing"||phase==="closing")&&<motion.section className="d10-workbench" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}>
    <Paper text={printed} complete={phase==="closing"} extras={day10.extras} />
    <Typewriter strike={strike}/>
    {phase==="typing"&&<><p className="d10-instruction">{showHoldHint?day10.intro.pistaMantener:day10.intro.instruccion}</p><Keyboard next={currentKey} onKey={press} onHold={hold} guide={showGuide}/><button className="d10-auto" onClick={autoWrite}>{auto?"Escribiendo…":day10.intro.autoEscribir}</button></>}
    {phase==="prelude"&&<p className="d10-instruction">La máquina está preparando la primera línea…</p>}
   </motion.section>}
   {phase==="pd"&&<motion.section className="d10-pd-stage" initial={{opacity:0}} animate={{opacity:1}}><Paper text={printed+"\n\n"+day10.pd.texto} extras={day10.extras}/><ReplyEditor value={reply} onChange={setReply} onSend={sendReply} onSkip={()=>{setPhase("delivered");saveProgress({cursor:tokens.length,text:printedRef.current,reply,completed:true});onComplete?.();}}/></motion.section>}
   {(phase==="delivered"||phase==="archive")&&<Delivered text={printed} reply={reply} onRewrite={startAgain} onTrack={(event)=>track(event)}/>}
  </AnimatePresence>
  <div className="d10-sr-only" aria-live="polite">{printed.slice(-180)}</div>
 </main>,document.body);
}
