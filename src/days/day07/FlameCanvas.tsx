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
    halo.width = 180; halo.height = 180
    const hctx = halo.getContext('2d')
    if (hctx) {
      const gradient = hctx.createRadialGradient(90, 90, 1, 90, 90, 89)
      gradient.addColorStop(0, 'rgba(255,190,112,.24)')
      gradient.addColorStop(.24, 'rgba(255,157,79,.11)')
      gradient.addColorStop(1, 'rgba(255,150,60,0)')
      hctx.fillStyle = gradient
      hctx.fillRect(0, 0, 180, 180)
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width; height = rect.height
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    const sparks = Array.from({ length: 2 }, (_, i) => ({ phase: i * 2.7, life: i * .7 }))

    const drawFlame = (now: number) => {
      if (hidden) return
      const dt = last ? Math.min((now - last) / 1000, TIMELINE.maxDelta) : 0
      last = now; elapsed += dt
      ctx.clearRect(0, 0, width, height)

      const frame = getFlameFrame(elapsed, movementRef.current)
      const power = (reduced ? .96 : frame.flicker) * intensityRef.current
      canvas.closest<HTMLElement>('.day07-experience')?.style.setProperty('--flame-light', String(power))
      const cx = width * .5
      const cy = height * .67
      const scale = (reduced ? 1 : frame.scale) * (intensityRef.current > 1 ? 1.08 : 1)

      ctx.save()
      ctx.globalAlpha = power
      ctx.drawImage(halo, cx - 61 * scale, cy - 76 * scale, 122 * scale, 122 * scale)
      ctx.restore()

      // A narrow, teardrop-shaped flame: the warm outer envelope surrounds a
      // small golden body and a fine, almost white-hot centre at the wick.
      const sway = reduced ? 0 : Math.sin(elapsed * 2.1) * 1.25 + Math.sin(elapsed * 3.8) * .55
      ctx.save()
      ctx.translate(cx + frame.lean * 9, cy)
      ctx.scale(scale, scale)
      ctx.globalCompositeOperation = 'lighter'

      const outer = ctx.createLinearGradient(0, -25, 0, 17)
      outer.addColorStop(0, 'rgba(255,218,151,.82)')
      outer.addColorStop(.42, 'rgba(255,160,65,.86)')
      outer.addColorStop(1, 'rgba(213,91,31,.10)')
      ctx.beginPath()
      ctx.moveTo(0, -25)
      ctx.bezierCurveTo(8 + sway, -16, 9, -4, 4.5, 9)
      ctx.quadraticCurveTo(0, 17, -4.5, 9)
      ctx.bezierCurveTo(-9, -4, -7 - sway, -16, 0, -25)
      ctx.closePath()
      ctx.fillStyle = outer
      ctx.fill()

      const body = ctx.createLinearGradient(0, -19, 0, 12)
      body.addColorStop(0, 'rgba(255,244,203,.96)')
      body.addColorStop(.48, 'rgba(255,205,112,.95)')
      body.addColorStop(1, 'rgba(245,137,48,.12)')
      ctx.beginPath()
      ctx.moveTo(0, -19)
      ctx.bezierCurveTo(4.5 + sway * .45, -11, 5, -2, 2.5, 7)
      ctx.quadraticCurveTo(0, 12, -2.5, 7)
      ctx.bezierCurveTo(-5, -2, -4.5 - sway * .45, -11, 0, -19)
      ctx.fillStyle = body
      ctx.fill()

      ctx.beginPath()
      ctx.moveTo(0, -12)
      ctx.bezierCurveTo(2.2, -6, 2.1, 1, 0, 5)
      ctx.bezierCurveTo(-2.1, 1, -2.2, -6, 0, -12)
      ctx.fillStyle = 'rgba(255,252,229,.9)'
      ctx.fill()
      ctx.restore()

      if (!reduced) {
        for (let i = 0; i < sparks.length; i++) {
          const spark = sparks[i]
          spark.life += dt
          if (spark.life > 2.6 + i * .8) spark.life = 0
          const p = spark.life / (2.6 + i * .8)
          const sx = cx + Math.sin(elapsed * .7 + spark.phase) * 5
          const sy = cy - 20 - p * 25
          ctx.globalAlpha = Math.sin(p * Math.PI) * .36
          ctx.fillStyle = '#f5d7a0'
          ctx.beginPath(); ctx.arc(sx, sy, .65, 0, Math.PI * 2); ctx.fill()
        }
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(drawFlame)
    }

    const visibility = () => {
      hidden = document.hidden
      last = 0
      if (!hidden) raf = requestAnimationFrame(drawFlame)
      else cancelAnimationFrame(raf)
    }
    document.addEventListener('visibilitychange', visibility)
    if (!hidden) raf = requestAnimationFrame(drawFlame)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [reduced])

  return <>
    <canvas ref={ref} className="d7-flame-canvas" aria-hidden="true" />
    {canvasFailed && <svg className="d7-flame-fallback" viewBox="0 0 40 58" aria-hidden="true">
      <defs><radialGradient id="d7-fallback-flame"><stop stopColor="#fff9df"/><stop offset=".52" stopColor="#ffd27a"/><stop offset="1" stopColor="#d88a39" stopOpacity="0"/></radialGradient></defs>
      <path d="M20 2 C31 16 32 28 26 40 C22 49 13 49 9 39 C3 26 12 12 20 2Z" fill="url(#d7-fallback-flame)"/>
    </svg>}
  </>
}
