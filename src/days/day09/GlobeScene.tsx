interface Props { lit:boolean }
export default function GlobeScene({lit}:Props) {
 return <svg className={`d9-scene ${lit?'is-lit':''}`} viewBox="0 0 360 360" aria-hidden="true">
  <defs>
   <linearGradient id="d9sky" x2="0" y2="1"><stop stopColor="#2d1a3d"/><stop offset="1" stopColor="#8b4a6b"/></linearGradient>
   <linearGradient id="d9hill" x2="0" y2="1"><stop stopColor="#fff5eb"/><stop offset="1" stopColor="#d8c3d0"/></linearGradient>
   <radialGradient id="d9moon"><stop stopColor="#fff8df"/><stop offset="1" stopColor="#e9d9dc"/></radialGradient>
   <filter id="d9glow"><feGaussianBlur stdDeviation="7"/></filter>
  </defs>
  <rect width="360" height="360" fill="url(#d9sky)"/>
  <g fill="#fff0d8"><circle cx="42" cy="65" r="1.3"/><circle cx="90" cy="42" r="1"/><circle cx="145" cy="77" r="1.2"/><circle cx="276" cy="48" r="1.1"/><circle cx="315" cy="105" r="1.4"/><circle cx="222" cy="92" r=".8"/></g>
  <circle cx="275" cy="83" r="36" fill="#f5d9df" opacity=".22" filter="url(#d9glow)"/>
  <circle cx="275" cy="83" r="23" fill="url(#d9moon)"/>
  <path d="M0 242 Q90 190 180 232 T360 218 V360 H0Z" fill="#49314e" opacity=".55"/>
  <g className="d9-aurora" fill="none" strokeLinecap="round"><path d="M20 135 Q110 70 210 132 T350 115" stroke="#e8b9c9" strokeWidth="18" opacity=".18"/><path d="M0 160 Q120 92 235 151 T360 138" stroke="#e8d2a6" strokeWidth="9" opacity=".16"/></g>
  <g className="d9-cabin">
   <path d="M85 225 L126 185 L171 225 V278 H85Z" fill="#593344"/>
   <path d="M75 225 L126 174 L181 225 L169 230 L126 193 L88 232Z" fill="#f5e9e5"/>
   <rect x="103" y="238" width="24" height="40" rx="2" fill="#3a202d"/>
   <rect x="140" y="235" width="21" height="22" rx="2" fill="#ffc879" className="d9-window"/>
   <path d="M147 178 V158 H159 V190" fill="#60404c"/>
   <path d="M153 157 C145 145 164 139 155 126" fill="none" stroke="#eadde0" strokeWidth="3" opacity={lit ? 0.55 : 0.12} className="d9-smoke"/>
  </g>
  <g className="d9-pines">
   <g transform="translate(42 202)"><path d="M0 0 L-24 44 H24Z M0 22 L-30 72 H30Z" fill="#263b3a"/><path d="M-14 38 Q0 50 13 39 M-18 58 Q0 70 19 58" fill="none" stroke="#d8bd8a" strokeWidth="2" className="d9-garland"/><circle cx="-10" cy="42" r="2" fill="#e9c990"/><circle cx="10" cy="62" r="2" fill="#e9b7c2"/></g>
   <g transform="translate(218 190) scale(1.2)"><path d="M0 0 L-24 44 H24Z M0 22 L-30 72 H30Z" fill="#263b3a"/><path d="M-14 38 Q0 50 13 39 M-18 58 Q0 70 19 58" fill="none" stroke="#d8bd8a" strokeWidth="2" className="d9-garland"/><circle cx="-10" cy="42" r="2" fill="#e9c990"/><circle cx="10" cy="62" r="2" fill="#e9b7c2"/></g>
   <g transform="translate(310 212) scale(.82)"><path d="M0 0 L-24 44 H24Z M0 22 L-30 72 H30Z" fill="#263b3a"/><path d="M-14 38 Q0 50 13 39 M-18 58 Q0 70 19 58" fill="none" stroke="#d8bd8a" strokeWidth="2" className="d9-garland"/><circle cx="-10" cy="42" r="2" fill="#e9c990"/><circle cx="10" cy="62" r="2" fill="#e9b7c2"/></g>
  </g>
  <path d="M0 286 Q80 250 170 284 Q255 245 360 280 V360 H0Z" fill="url(#d9hill)"/>
  <g fill="#482b3b"><circle cx="188" cy="264" r="5"/><path d="M183 270 L193 270 L197 292 L190 292 L188 279 L184 292 L177 292Z"/><circle cx="204" cy="264" r="5"/><path d="M199 270 L209 270 L213 292 L206 292 L204 279 L200 292 L193 292Z"/><path d="M192 273 Q197 268 201 273" fill="none" stroke="#482b3b" strokeWidth="2"/></g>
  <path d="M0 309 Q80 283 160 309 T360 304" fill="none" stroke="#fff" strokeWidth="3" opacity=".45"/>
 </svg>
}
