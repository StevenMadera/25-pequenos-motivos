import { useEffect, useRef, useState } from 'react'
import { getFlameFrame } from './engine/flame'
import { TIMELINE } from './engine/timeline'

interface FlameCanvasProps { movement?: number; intensity?: number; reduced?: boolean }
export default function FlameCanvas({ movement = 0, intensity = 1, reduced = false }: FlameCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [canvasFailed, setCanvasFailed] = useState(false)
  const movementRef = useRef(movement)
  const intensityRef = useRef(intensity)
  useEffect(() => { movementRef.current = movement }, [movement])
  useEffect(() => { intensityRef.current = intensity }, [intensity])
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d', { alpha: true })
    if (!canvas || !ctx) { setCanvasFailed(true); return }
    setCanvasFailed(false)
    let raf = 0, width = 0, height = 0, last = 0, elapsed = 0
    let hidden = document.hidden
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const halo = document.createElement('canvas')
    halo.width = 256; halo.height = 256
    const hctx = halo.getContext('2d')
    if (hctx) {
      const gradient = hctx.createRadialGradient(128, 128, 2, 128, 128, 126)
      gradient.addColorStop(0, 'rgba(255,183,91,.30)')
      gradient.addColorStop(.28, 'rgba(255,155,68,.15)')
      gradient.addColorStop(1, 'rgba(255,150,60,0)')
      hctx.fillStyle = gradient; hctx.fillRect(0, 0, 256, 256)
    }
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width; height = rect.height
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const observer = new ResizeObserver(resize); observer.observe(canvas)
    const sparks = Array.from({ length: 5 }, (_, i) => ({ x: 0.45 + i * .025, y: .55, life: 0, phase: i * 2.3 }))
    let centerX = 0, centerY = 0, flameLean = 0, flameScale = 1, flameTime = 0
    const drawDrop = (w: number, h: number, color: string, offset: number, alpha = 1) => {
      ctx.save(); ctx.translate(centerX + flameLean * 28, centerY + offset); ctx.scale(flameScale, flameScale)
      ctx.globalAlpha = alpha
      ctx.beginPath()
      const sway = reduced ? 0 : Math.sin(flameTime * 2.2 + offset) * 3 + Math.sin(flameTime * 3.7) * 1.7
      ctx.moveTo(0, -h)
      ctx.bezierCurveTo(w * .78 + sway, -h * .45, w * .92, h * .35, 0, h)
      ctx.bezierCurveTo(-w * .88, h * .36, -w * .78 - sway, -h * .48, 0, -h)
      ctx.closePath()
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = color; ctx.fill()
      ctx.restore()
    }
    const draw = (now: number) => {
      if (hidden) return
      const dt = last ? Math.min((now - last) / 1000, TIMELINE.maxDelta) : 0
      last = now; elapsed += dt
      ctx.clearRect(0, 0, width, height)
      const frame = getFlameFrame(elapsed, movementRef.current)
      const power = (reduced ? 0.98 : frame.flicker) * intensityRef.current
      canvas.closest<HTMLElement>('.day07-experience')?.style.setProperty('--flame-light', String(power))
      const cx = width * .5, cy = height * .73
      const scale = reduced ? 1 : frame.scale * (intensityRef.current > 1 ? 1.3 : 1)
      ctx.save()
      ctx.globalAlpha = power
      ctx.drawImage(halo, cx - 112 * scale, cy - 176 * scale, 224 * scale, 224 * scale)
      ctx.restore()
      centerX = cx; centerY = cy; flameLean = frame.lean; flameScale = scale; flameTime = elapsed
      drawDrop(17, 39, 'rgba(255,170,60,.70)', -27, .85)
      drawDrop(11, 29, 'rgba(255,210,110,.88)', -25, .95)
      drawDrop(5, 17, 'rgba(255,244,214,.98)', -17, 1)
      drawDrop(3, 7, 'rgba(90,140,255,.35)', 1, .8)
      if (!reduced) {
        for (let i = 0; i < sparks.length; i++) {
          const spark = sparks[i]
          spark.life += dt
          if (spark.life > 1.1 + (i % 3) * .8) spark.life = 0
          const p = spark.life / (1.1 + (i % 3) * .8)
          const sx = cx + Math.sin(elapsed * .8 + spark.phase) * (8 + i * 2) + Math.sin(spark.phase) * 8
          const sy = cy - 45 - p * (35 + i * 5)
          ctx.globalAlpha = Math.sin(p * Math.PI) * .8
          ctx.fillStyle = '#f1d69c'; ctx.beginPath(); ctx.arc(sx, sy, 1 + (i % 2) * .45, 0, Math.PI * 2); ctx.fill()
        }
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    const visibility = () => { hidden = document.hidden; last = 0; if (!hidden) raf = requestAnimationFrame(draw); else cancelAnimationFrame(raf) }
    document.addEventListener('visibilitychange', visibility)
    if (!hidden) raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); observer.disconnect(); document.removeEventListener('visibilitychange', visibility) }
  }, [reduced])
  return <>
    <canvas ref={ref} className="d7-flame-canvas" aria-hidden="true" />
    {canvasFailed && <svg className="d7-flame-fallback" viewBox="0 0 60 100" aria-hidden="true">
      <defs><radialGradient id="d7-fallback-flame"><stop stopColor="#fff4d6"/><stop offset=".5" stopColor="#ffd27a"/><stop offset="1" stopColor="#d88a39" stopOpacity="0"/></radialGradient></defs>
      <path d="M30 2 C49 26 52 43 42 62 C37 73 22 78 14 63 C3 43 17 22 30 2Z" fill="url(#d7-fallback-flame)"/>
    </svg>}
  </>
}
