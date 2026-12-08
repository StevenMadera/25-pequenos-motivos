import { useEffect, useRef, useState } from 'react'
import { Flame, Sparkles } from 'lucide-react'
import { TIMELINE } from './engine/timeline'
interface WishButtonProps { onComplete: () => void; label: string }
export default function WishButton({ onComplete, label }: WishButtonProps) {
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const start = useRef(0), raf = useRef(0)
  const completed = useRef(false)
  const down = () => { if (completed.current) return; start.current = performance.now(); const tick = (now: number) => {
    const value = Math.min(1, (now - start.current) / TIMELINE.wishHoldMs)
    setProgress(value)
    if (value >= 1) { completed.current = true; setDone(true); onComplete(); return }
    raf.current = requestAnimationFrame(tick)
  }; raf.current = requestAnimationFrame(tick) }
  const up = () => { cancelAnimationFrame(raf.current); if (!completed.current) setProgress(0) }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  return <button type="button" className={`d7-wish-button ${done ? 'is-done' : ''}`}
    onPointerDown={down} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}
    aria-label="Mantén presionado para pedir un deseo">
    <span className="d7-wish-ring" style={{ ['--wish-progress' as string]: progress }}><Flame size={22} /></span>
    <span>{done ? 'Deseo pedido' : label}</span><Sparkles size={15}/>
  </button>
}
