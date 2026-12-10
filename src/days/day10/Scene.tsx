import { motion } from "framer-motion";
export default function Scene({ progress = 0 }: { progress?: number }) {
 return <div className="d10-scene" aria-hidden="true">
  <div className="d10-window"><i/><i/><i/><i/><i/><div className="d10-snow">{Array.from({length:32},(_,i)=><b key={i} style={{left:`${(i*37)%100}%`,animationDelay:`${(i%9)*-.8}s`,animationDuration:`${8+i%7}s`}}/>)}</div></div>
  <div className="d10-city"><span/><span/><span/><span/></div>
  <div className="d10-lamp"><div className="d10-shade"/><div className="d10-lightcone"/><div className="d10-lamp-stem"/></div>
  <div className="d10-dust">{Array.from({length:18},(_,i)=><b key={i} style={{left:`${(i*29)%100}%`,animationDelay:`${i%7*-1}s`}}/>)}</div>
  <div className="d10-cup"><i/></div><div className="d10-calendar">10 <small>DIC</small></div>
  <div className="d10-frame"><span>✦</span></div>
  <div className="d10-progress"><i style={{transform:`scaleX(${progress})`}}/></div>
  <div className="d10-desk"/>
 </div>
}
