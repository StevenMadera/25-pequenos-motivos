import { useMemo } from 'react'
interface DistantCandlesProps { lit: number; highlight: boolean; reduced?: boolean }
export default function DistantCandles({ lit, highlight, reduced = false }: DistantCandlesProps) {
  const lights = useMemo(() => Array.from({ length: 27 }, (_, i) => ({
    id: i, left: 4 + ((i * 37 + 13) % 92), top: 30 + ((i * 29 + 17) % 65),
    size: 2 + (i % 4), delay: i * .23, duration: 2.8 + (i % 5) * .55,
  })), [])
  return <div className="d7-distant" aria-hidden="true">{lights.map((light) =>
    <span key={light.id} className={`d7-distant-light ${light.id < lit ? 'is-lit' : ''} ${highlight && light.id === 18 ? 'is-her-light' : ''}`}
      style={{ left: `${light.left}%`, top: `${light.top}%`, width: light.size, height: light.size,
        animationDelay: `${light.delay}s`, animationDuration: reduced ? '0s' : `${light.duration}s` }} />)}</div>
}
