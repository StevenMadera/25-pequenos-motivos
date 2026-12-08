import { motion } from 'framer-motion'
import type { CSSProperties } from 'react'

interface CandleProps { style?: CSSProperties; className?: string }
export default function Candle({ style, className = '' }: CandleProps) {
  return <motion.div className={`d7-candle-wrap ${className}`} style={style} aria-label="Una vela encendida">
    <svg className="d7-candle" viewBox="0 0 110 240" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="d7-wax" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#b99b79"/><stop offset=".18" stopColor="#f7ecd9"/><stop offset=".55" stopColor="#fff8e9"/><stop offset=".82" stopColor="#e8d4b8"/><stop offset="1" stopColor="#a98769"/></linearGradient>
        <linearGradient id="d7-warm-wax" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#fff1c9" stopOpacity=".85"/><stop offset="1" stopColor="#d99c52" stopOpacity="0"/></linearGradient>
        <linearGradient id="d7-plate" x1="0" x2="1"><stop stopColor="#80604d"/><stop offset=".5" stopColor="#f0d7a5"/><stop offset="1" stopColor="#6c4a3d"/></linearGradient>
      </defs>
      <ellipse cx="55" cy="224" rx="43" ry="8" fill="#e6b66c" opacity=".17"/>
      <path d="M13 211 Q55 228 97 211 L91 222 Q55 237 19 222Z" fill="url(#d7-plate)" stroke="#d9bd91" strokeOpacity=".6"/>
      <ellipse cx="55" cy="211" rx="42" ry="7" fill="#b99570" stroke="#f1dfb0" strokeOpacity=".5"/>
      <path d="M31 65 Q29 59 36 57 Q54 53 72 57 Q80 60 79 67 L78 204 Q55 214 32 204Z" fill="url(#d7-wax)" stroke="#fff4df" strokeOpacity=".34"/>
      <path d="M33 68 Q54 75 78 67 L78 102 Q56 112 33 101Z" fill="url(#d7-warm-wax)" opacity=".7"/>
      <path d="M31 65 Q41 72 54 67 Q67 73 79 65" fill="none" stroke="#fff8e8" strokeWidth="3" opacity=".8"/>
      <path d="M37 62 Q35 74 39 82 Q42 88 46 82" fill="none" stroke="#fff0d1" strokeWidth="2" opacity=".8"/>
      <path d="M72 63 Q76 74 71 81 Q68 86 65 80" fill="none" stroke="#d3aa7e" strokeWidth="2" opacity=".8"/>
      <path d="M53 59 Q50 49 54 40" stroke="#2b1b1b" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
      <path d="M55 42 Q52 36 56 30" stroke="#6d4534" strokeWidth="2" fill="none"/>
      <circle cx="55" cy="40" r="7" fill="#ffc66c" opacity=".17"/>
    </svg>
  </motion.div>
}
