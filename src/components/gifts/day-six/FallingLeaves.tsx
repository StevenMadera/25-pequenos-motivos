import { useEffect, useRef } from 'react'
import { FallingLeavesEngine } from './engine/falling'

interface FallingLeavesProps {
  name: string
  paused: boolean
  onNameFormed: () => void
}

export default function FallingLeaves({ name, paused, onNameFormed }: FallingLeavesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<FallingLeavesEngine | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const engine = new FallingLeavesEngine({
      canvas,
      name,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      onNameFormed,
    })
    engineRef.current = engine
    const observer = new ResizeObserver(() => engine.resize())
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      engine.destroy()
      engineRef.current = null
    }
  }, [name, onNameFormed])

  useEffect(() => {
    engineRef.current?.setPaused(paused)
  }, [paused])

  return <canvas ref={canvasRef} className="day-six-falling-canvas" aria-hidden="true" />
}
