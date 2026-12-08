import { useEffect } from 'react'

interface FlameCanvasProps { movement?: number; intensity?: number; reduced?: boolean }

// SVG vectorial con fondo transparente: no existe un bitmap rectangular que
// pueda aparecer como bloque en Safari/iOS.
export default function FlameCanvas({ movement = 0, intensity = 1, reduced = false }: FlameCanvasProps) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.day07-experience')
    if (!root) return
    root.style.setProperty('--flame-light', String(Math.min(1.15, Math.max(.55, intensity))))
    return () => {
      root.style.removeProperty('--flame-light')
    }
  }, [intensity])
  const lean = Math.max(-8, Math.min(8, movement * 3))
  return <svg className={`d7-flame-svg ${reduced ? 'is-reduced' : ''}`} viewBox="0 0 34 56" aria-hidden="true">
    <defs>
      <radialGradient id="d7-flame-aura"><stop stopColor="#ffbd62" stopOpacity=".42"/><stop offset=".42" stopColor="#f58b3b" stopOpacity=".17"/><stop offset="1" stopColor="#f58b3b" stopOpacity="0"/></radialGradient>
      <linearGradient id="d7-flame-outer" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff2c2"/><stop offset=".38" stopColor="#ffc15f"/><stop offset=".78" stopColor="#f18a35"/><stop offset="1" stopColor="#d85e27" stopOpacity=".12"/></linearGradient>
      <linearGradient id="d7-flame-core" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fffef0"/><stop offset=".62" stopColor="#fff0bd"/><stop offset="1" stopColor="#ffd16f" stopOpacity=".08"/></linearGradient>
      <filter id="d7-flame-soft"><feGaussianBlur stdDeviation="2.2"/></filter>
    </defs>
    <ellipse cx="17" cy="28" rx="15" ry="24" fill="url(#d7-flame-aura)" filter="url(#d7-flame-soft)"/>
    <g className="d7-flame-shape" style={{['--flame-lean' as string]: `${lean}deg`}}>
      <path d="M17 2 C20 9 29 18 25 33 C23 42 20 48 17 50 C12 48 8 42 8 34 C6 23 11 12 17 2Z" fill="url(#d7-flame-outer)"/>
      <path d="M17 13 C20 20 23 26 21 35 C20 41 18 44 17 45 C13 42 12 37 13 31 C13 24 15 18 17 13Z" fill="url(#d7-flame-core)"/>
      <path d="M17 27 C18.5 32 18.5 37 17 41 C15.5 37 15.5 32 17 27Z" fill="#fffdf0" opacity=".9"/>
    </g>
  </svg>
}
