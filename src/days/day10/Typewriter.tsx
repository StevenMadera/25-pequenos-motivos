import { motion } from "framer-motion";
export default function Typewriter({ strike = 0 }: { strike?: number }) {
 return <div className="d10-machine-wrap"><svg className="d10-machine" viewBox="0 0 520 250" role="img" aria-label="Máquina de escribir antigua verde oscuro y dorada">
  <defs><linearGradient id="body" x2="0" y2="1"><stop stopColor="#315047"/><stop offset=".48" stopColor="#142a27"/><stop offset="1" stopColor="#071512"/></linearGradient><linearGradient id="metal" x2="0" y2="1"><stop stopColor="#fff0c7"/><stop offset=".4" stopColor="#b18b55"/><stop offset="1" stopColor="#59452e"/></linearGradient><radialGradient id="key"><stop stopColor="#41413b"/><stop offset="1" stopColor="#090d0c"/></radialGradient></defs>
  <ellipse cx="260" cy="226" rx="230" ry="17" fill="#050607" opacity=".6"/>
  <rect x="65" y="92" width="390" height="130" rx="25" fill="url(#body)" stroke="#b8945d" strokeWidth="3"/>
  <path d="M90 111 Q260 85 430 111 L445 190 Q260 211 75 190Z" fill="#203c35" stroke="#7b694a"/>
  <rect x="112" y="48" width="296" height="44" rx="13" fill="#101817" stroke="url(#metal)" strokeWidth="5"/>
  <rect x="128" y="37" width="264" height="16" rx="7" fill="#e5d3b0" stroke="#786447" strokeWidth="3"/>
  <rect x="138" y="21" width="244" height="20" rx="6" fill="#e7d8c0" stroke="#92754b" strokeWidth="2"/>
  <path d="M138 21 L382 21" stroke="#fff6e3" strokeWidth="2"/>
  <circle cx="117" cy="69" r="19" fill="url(#metal)" stroke="#463b2c" strokeWidth="4"/><circle cx="403" cy="69" r="19" fill="url(#metal)" stroke="#463b2c" strokeWidth="4"/>
  <path d="M130 96 Q260 72 390 96" stroke="#b52d48" strokeWidth="7" fill="none"/><path d="M130 101 Q260 77 390 101" stroke="#171c19" strokeWidth="4" fill="none"/>
  <g transform={`rotate(${strike%2? -8:0} 260 112)`} stroke="#b9a47c" strokeWidth="3" fill="none">{Array.from({length:17},(_,i)=>{const x=160+i*12.5;return <path key={i} d={`M260 123 Q${x} 70 ${x} 46`}/>})}</g>
  <path d="M430 72 Q475 40 465 14" stroke="url(#metal)" strokeWidth="7" fill="none" strokeLinecap="round"/><circle cx="466" cy="14" r="7" fill="#d9c18d"/>
  <rect x="92" y="146" width="336" height="55" rx="13" fill="#0a1412" stroke="#8e754d" strokeWidth="3"/>
  {Array.from({length:10},(_,i)=>Array.from({length:3},(_,j)=><g key={i+"-"+j}><circle cx={125+i*30} cy={158+j*17} r="10" fill="url(#key)" stroke="#b99b69" strokeWidth="1.5"/><circle cx={125+i*30} cy={158+j*17} r="3" fill="#e7d7b8" opacity=".45"/></g>))}
  <rect x="205" y="213" width="110" height="5" rx="2" fill="url(#metal)"/>
  <text x="260" y="132" fill="#d9c18d" fontSize="9" textAnchor="middle" letterSpacing="3">REMINGTON · No. 10</text>
 </svg><motion.div className="d10-impact" key={strike} initial={{opacity:.8,scale:.4,y:0}} animate={{opacity:0,scale:1.8,y:-18}} transition={{duration:.35}}/></div>
}
