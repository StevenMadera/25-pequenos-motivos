import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent, TouchEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import './DayFiveExperience.css'

type Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
type RopePoint = { x: number; y: number; oldX: number; oldY: number; restX: number; restY: number }

const RECIPIENT = 'mi amor'
const photos = [
  `${import.meta.env.BASE_URL}images/day-05/foto-01-nosotros.jpg`,
  `${import.meta.env.BASE_URL}images/day-05/foto-02-mi-pelirroja.jpg`,
  `${import.meta.env.BASE_URL}images/day-05/foto-03-un-recuerdo.jpg`,
]
const photoCaptions = ['nosotros', 'mi pelirroja', 'un recuerdo']
const paragraphs = [
  'Dicen que existe un hilo rojo que conecta a dos personas. Que puede estirarse, enredarse y llenarse de nudos, pero que nunca deja de unir aquello que está destinado a encontrarse.',
  'No sé si ese hilo existe de verdad, ni si estaba escrito que nuestros caminos se cruzaran. Pero, si tuviera que imaginar cómo se ve el mío, seguramente tendría tu color: ese rojizo tan tuyo que hace imposible confundirlo con cualquier otro.',
  'Quizás por eso me gusta tanto esta historia del hilo rojo. Porque no habla de que todo tenga que ser perfecto, ni de que nunca haya nudos. Habla de encontrar a alguien con quien valga la pena desenredarlos.',
  'Y mira qué curioso: entre tantos caminos, tantas personas y tantas casualidades, terminé encontrándome con mi pelirroja.',
  'No sé hasta dónde llegará este hilo, pero me gusta pensar que todavía tiene muchos lugares por recorrer, algunos nudos por descubrir y momentos por convertirse en recuerdos.',
  'Así que, si alguna vez encuentras un hilito rojo por ahí, no lo confundas con tu cabello. Ese ya tiene dueña.',
]
const sceneCopy: Record<Scene, [string, string]> = {
  1: ['Dicen que un hilo rojo une a dos personas.', 'ARRASTRA EL HILO EN TRES LUGARES DISTINTOS'],
  2: ['A veces se le hacen nudos…', ''],
  3: ['Nunca se rompe.', 'DESENREDA LOS TRES NUDOS'],
  4: ['Y entre tantos caminos…', ''],
  5: ['…el hilo siempre encuentra el corazón.', ''],
  6: ['Y nunca deja de llevarnos hasta una historia.', ''],
  7: ['', ''],
  8: ['', ''],
}
const ROPE_COUNT = 180
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const easeInOut = (value: number) => {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

interface DayFiveExperienceProps {
  onClose: () => void
}

export default function DayFiveExperience({ onClose }: DayFiveExperienceProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const raf = useRef(0)
  const rope = useRef<RopePoint[]>([])
  const drag = useRef({ active: false, moved: false, x: 0, y: 0, lastX: 0, lastY: 0, index: 90, zone: -1 })
  const dragZones = useRef(new Set<number>())
  const sceneElapsed = useRef(0)
  const transitionPending = useRef(false)
  const knotStartedAt = useRef([0, 0, 0])
  const lastKnotAt = useRef(0)
  const letterScroll = useRef<HTMLDivElement>(null)
  const touchStartX = useRef(0)
  const [scene, setScene] = useState<Scene>(1)
  const [dragCount, setDragCount] = useState(0)
  const [knots, setKnots] = useState([false, false, false])
  const [photo, setPhoto] = useState(0)
  const [revealed, setRevealed] = useState(0)
  const [showHint, setShowHint] = useState(true)
  const [scrollY, setScrollY] = useState(0)

  const go = useCallback((next: Scene) => {
    if (transitionPending.current) return
    transitionPending.current = true
    sceneElapsed.current = 0
    setScene(next)
  }, [])

  const restart = () => {
    drag.current.active = false
    drag.current.moved = false
    dragZones.current.clear()
    setDragCount(0)
    setKnots([false, false, false])
    knotStartedAt.current = [0, 0, 0]
    lastKnotAt.current = 0
    setPhoto(0)
    setRevealed(0)
    setScrollY(0)
    go(1)
  }

  useEffect(() => {
    sceneElapsed.current = 0
    transitionPending.current = false
  }, [scene])

  useEffect(() => {
    if (scene !== 8 || revealed >= paragraphs.length) return
    const id = window.setTimeout(() => setRevealed((value) => Math.min(value + 1, paragraphs.length)), revealed === 0 ? 650 : 650)
    return () => window.clearTimeout(id)
  }, [scene, revealed])

  useEffect(() => {
    if (scene !== 8) return
    const id = window.requestAnimationFrame(() => {
      const element = letterScroll.current
      if (element) setShowHint(element.scrollHeight - element.clientHeight > 20)
    })
    return () => window.cancelAnimationFrame(id)
  }, [scene, revealed])

  useEffect(() => {
    if (scene !== 8) return
    const id = window.setInterval(() => setPhoto((value) => (value + 1) % photos.length), 5200)
    return () => window.clearInterval(id)
  }, [scene])

  useEffect(() => {
    const element = canvas.current
    const ctx = element?.getContext('2d', { alpha: true })
    if (!element || !ctx) return
    let width = 0
    let height = 0
    let lastFrame = 0
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const resize = () => {
      const rect = element.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      element.width = Math.max(1, Math.round(width * dpr))
      element.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      rope.current = Array.from({ length: ROPE_COUNT }, (_, index) => {
        const u = index / (ROPE_COUNT - 1)
        const x = width * (0.035 + u * 0.93)
        const y = height * 0.54 + Math.sin(u * Math.PI) * height * 0.105
        return { x, y, oldX: x, oldY: y, restX: x, restY: y }
      })
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('orientationchange', resize)

    const strokeGlow = (draw: () => void, lineWidth = 3, glow = 17) => {
      ctx.save()
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#e0245e'
      ctx.lineWidth = lineWidth
      ctx.shadowColor = '#ff477b'
      ctx.shadowBlur = reduced ? 4 : glow
      draw()
      ctx.stroke()
      ctx.shadowBlur = 0
      ctx.strokeStyle = '#ff9bb8'
      ctx.lineWidth = Math.max(0.8, lineWidth * 0.32)
      draw()
      ctx.stroke()
      ctx.restore()
    }

    const strokeProgress = (path: () => void, progress: number, totalLength: number, lineWidth = 3) => {
      ctx.save()
      ctx.setLineDash([Math.max(0.01, totalLength * clamp(progress, 0, 1)), totalLength * 2])
      ctx.lineDashOffset = 0
      strokeGlow(path, lineWidth, 20)
      ctx.restore()
      ctx.setLineDash([])
    }

    const drawPearl = (x: number, y: number, time: number, radius = 8) => {
      ctx.save()
      const r = reduced ? radius : radius + Math.sin(time * 3.4) * 1.1
      ctx.beginPath()
      ctx.arc(x, y, r * 3, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,91,137,.09)'
      ctx.shadowColor = '#ff5b89'
      ctx.shadowBlur = 25
      ctx.fill()
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fillStyle = '#fff4ec'
      ctx.shadowColor = '#ff9bb6'
      ctx.shadowBlur = 17
      ctx.fill()
      ctx.restore()
    }

    const drawThreadDust = (time: number, cx: number, cy: number, radius: number, count = 18) => {
      if (reduced) return
      for (let i = 0; i < count; i++) {
        const angle = time * (0.22 + (i % 4) * 0.025) + i * Math.PI * 2 / count
        const r = radius + Math.sin(time * 1.4 + i) * 8
        ctx.beginPath()
        ctx.arc(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r * 0.62, 1 + (i % 3) * 0.35, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255,177,198,' + (0.25 + (i % 4) * 0.1) + ')'
        ctx.fill()
      }
    }

    const drawPaperRoll = (rollY: number, openHeight: number) => {
      if (openHeight > 0) {
        const top = rollY - openHeight
        const gradient = ctx.createLinearGradient(width * 0.08, 0, width * 0.92, 0)
        gradient.addColorStop(0, '#d9c09e')
        gradient.addColorStop(0.12, '#f8ecd8')
        gradient.addColorStop(0.5, '#f5e8d4')
        gradient.addColorStop(0.9, '#ead7bc')
        gradient.addColorStop(1, '#d3b995')
        ctx.save()
        ctx.shadowColor = 'rgba(0,0,0,.34)'
        ctx.shadowBlur = 22
        ctx.fillStyle = gradient
        ctx.fillRect(width * 0.075, top, width * 0.85, openHeight)
        ctx.shadowBlur = 0
        ctx.strokeStyle = 'rgba(130,91,60,.16)'
        ctx.strokeRect(width * 0.075 + 0.5, top + 0.5, width * 0.85 - 1, openHeight - 1)
        ctx.restore()
        for (let i = 0; i < 5; i++) {
          ctx.beginPath()
          ctx.moveTo(width * 0.12, top + 24 + i * 21)
          ctx.bezierCurveTo(width * 0.34, top + 17 + i * 21, width * 0.66, top + 31 + i * 21, width * 0.88, top + 22 + i * 21)
          ctx.strokeStyle = 'rgba(153,111,76,.07)'
          ctx.lineWidth = 1
          ctx.stroke()
        }
      }
      const rollGradient = ctx.createLinearGradient(0, rollY - 18, 0, rollY + 18)
      rollGradient.addColorStop(0, '#fff0d7')
      rollGradient.addColorStop(0.35, '#d9bd94')
      rollGradient.addColorStop(0.72, '#f2dfc1')
      rollGradient.addColorStop(1, '#b99368')
      ctx.save()
      ctx.shadowColor = 'rgba(0,0,0,.35)'
      ctx.shadowBlur = 16
      ctx.fillStyle = rollGradient
      ctx.beginPath()
      ctx.roundRect(width * 0.2, rollY - 17, width * 0.6, 34, 17)
      ctx.fill()
      ctx.restore()
      ctx.save()
      ctx.beginPath()
      ctx.ellipse(width * 0.2, rollY, 8, 17, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#b99368'
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(width * 0.8, rollY, 8, 17, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#fff0d7'
      ctx.fill()
      ctx.restore()
    }

    const drawLivingKnot = (cx: number, cy: number, progress: number, time: number, active: boolean) => {
      const p = easeInOut(progress)
      const loop = 1 - p
      const spread = 1 + p * 0.72
      const lift = 64 * loop
      const left = cx - 82
      const right = cx + 82
      const knotPath = () => {
        ctx.beginPath()
        ctx.moveTo(left - 76 * loop, cy)
        ctx.bezierCurveTo(left - 92 * loop, cy - lift, cx - 24 * loop, cy - lift, cx, cy)
        ctx.bezierCurveTo(cx + 24 * loop, cy + lift, right + 92 * loop, cy + lift, right + 76 * loop, cy)
        ctx.bezierCurveTo(right + 92 * loop, cy - lift, cx + 24 * loop, cy - lift, cx, cy)
        ctx.bezierCurveTo(cx - 24 * loop, cy + lift, left - 92 * loop, cy + lift, left - 76 * loop, cy)
      }
      const base = () => {
        ctx.beginPath()
        ctx.moveTo(width * 0.025, cy)
        ctx.lineTo(left - 76 * loop, cy)
        ctx.moveTo(right + 76 * loop, cy)
        ctx.lineTo(width * 0.975, cy)
      }
      strokeGlow(base, 2.8)
      strokeGlow(knotPath, 3.6, 24)
      if (active && progress < 1) {
        const t = (time * 0.65 + progress * 1.8) % 1
        const tipX = left - 76 * loop + (right - left + 152 * loop) * t
        const tipY = cy + Math.sin(t * Math.PI * 4 + time * 2) * lift * 0.55
        drawPearl(tipX, tipY, time, 4)
        ctx.save()
        ctx.beginPath()
        ctx.arc(cx, cy, 52 + Math.sin(time * 5) * 3, 0, Math.PI * 2)
        ctx.strokeStyle = 'rgba(255,139,170,.28)'
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.restore()
      }
      if (progress > 0 && progress < 1) {
        const slip = easeInOut(progress)
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(cx - 54 * spread, cy - lift * 0.72)
        ctx.bezierCurveTo(cx - 18, cy - lift * 1.25, cx + 36, cy + lift * 1.1, cx + 72 * spread, cy + 2)
        ctx.strokeStyle = 'rgba(255,205,218,' + (1 - progress * 0.55) + ')'
        ctx.lineWidth = 1.5
        ctx.setLineDash([5, 6])
        ctx.lineDashOffset = -time * 16
        ctx.stroke()
        ctx.restore()
        drawPearl(cx + (slip - 0.5) * 118, cy + Math.sin(time * 5) * 5, time, 3.4)
      }
    }

    const frame = (now: number) => {
      if (!lastFrame) lastFrame = now
      const dt = Math.min((now - lastFrame) / 1000, 0.033)
      lastFrame = now
      sceneElapsed.current += dt
      const time = now / 1000
      const elapsed = sceneElapsed.current
      const centerY = height * 0.55
      ctx.clearRect(0, 0, width, height)

      if (scene === 1) {
        const points = rope.current
        const segment = width * 0.93 / (ROPE_COUNT - 1)
        for (let i = 1; i < points.length - 1; i++) {
          const p = points[i]
          const vx = (p.x - p.oldX) * 0.986
          const vy = (p.y - p.oldY) * 0.986
          p.oldX = p.x
          p.oldY = p.y
          p.x += vx + (p.restX - p.x) * 0.009 + Math.sin(time * 1.3 + i * 0.075) * 0.055
          p.y += vy + (p.restY - p.y) * 0.009 + Math.sin(time * 1.65 + i * 0.075) * 0.13
        }
        points[0].x = points[0].restX
        points[0].y = points[0].restY
        points[points.length - 1].x = points[points.length - 1].restX
        points[points.length - 1].y = points[points.length - 1].restY
        for (let pass = 0; pass < 7; pass++) {
          for (let i = 0; i < points.length - 1; i++) {
            const a = points[i]
            const b = points[i + 1]
            const dx = b.x - a.x
            const dy = b.y - a.y
            const distance = Math.hypot(dx, dy) || 1
            const correction = (distance - segment) / distance * 0.5
            if (i !== 0) { a.x += dx * correction; a.y += dy * correction }
            if (i + 1 !== points.length - 1) { b.x -= dx * correction; b.y -= dy * correction }
          }
          points[0].x = points[0].restX
          points[0].y = points[0].restY
          points[points.length - 1].x = points[points.length - 1].restX
          points[points.length - 1].y = points[points.length - 1].restY
          if (drag.current.active) {
            const handle = points[drag.current.index]
            handle.x = drag.current.x
            handle.y = drag.current.y
          }
        }
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(points[0].x, points[0].y)
        for (let i = 1; i < points.length - 1; i++) {
          const p = points[i]
          const next = points[i + 1]
          ctx.quadraticCurveTo(p.x, p.y, (p.x + next.x) * 0.5, (p.y + next.y) * 0.5)
        }
        ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y)
        strokeGlow(() => {
          ctx.beginPath()
          ctx.moveTo(points[0].x, points[0].y)
          for (let i = 1; i < points.length - 1; i++) {
            const p = points[i]
            const next = points[i + 1]
            ctx.quadraticCurveTo(p.x, p.y, (p.x + next.x) * 0.5, (p.y + next.y) * 0.5)
          }
          ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y)
        }, 3.2, 20)
        ctx.restore()
        if (drag.current.active) {
          const point = points[drag.current.index]
          drawPearl(point.x, point.y, time, 9)
        } else {
          const nearest = points[Math.min(points.length - 2, Math.max(1, Math.floor((Math.sin(time * 0.7) * 0.18 + 0.5) * points.length)))]
          drawPearl(nearest.x, nearest.y, time, 5)
        }
        if (!reduced) drawThreadDust(time, width * 0.5, height * 0.54, Math.min(width * 0.3, 170), 12)
      } else if (scene === 2) {
        const cx = width * 0.5
        const cy = height * 0.55
        const rx = Math.min(width * 0.3, 165)
        const ry = Math.min(height * 0.17, 112)
        const path = () => {
          ctx.beginPath()
          ctx.moveTo(width * 0.02, cy)
          ctx.lineTo(cx - rx, cy)
          ctx.bezierCurveTo(cx - rx, cy - ry * 1.65, cx + rx, cy - ry * 1.65, cx + rx, cy)
          ctx.bezierCurveTo(cx + rx, cy + ry * 1.65, cx - rx, cy + ry * 1.65, cx - rx, cy)
          ctx.lineTo(width * 0.98, cy)
        }
        strokeGlow(path, 3.3, 24)
        const pearlAngle = time * 1.7
        drawPearl(cx + Math.cos(pearlAngle) * rx * 0.82, cy + Math.sin(pearlAngle * 2) * ry * 1.35, time, 4.5)
        drawThreadDust(time, cx, cy, 48, 22)
        if (elapsed > 4.2) go(3)
      } else if (scene === 3) {
        const nextKnot = knots.findIndex((value) => !value)
        for (let i = 0; i < 3; i++) {
          const started = knotStartedAt.current[i]
          const progress = knots[i] && started ? clamp((now - started) / 1900, 0, 1) : 0
          const cx = width * (0.25 + i * 0.25)
          drawLivingKnot(cx, centerY, progress, time, i === nextKnot || (knots[i] && progress < 1))
          if (knots[i] && progress >= 1) {
            ctx.save()
            ctx.beginPath()
            ctx.arc(cx, centerY, 20 + Math.sin(time * 2 + i) * 2, 0, Math.PI * 2)
            ctx.strokeStyle = 'rgba(255,180,198,.22)'
            ctx.lineWidth = 1
            ctx.stroke()
            ctx.restore()
          }
        }
        if (knots.every(Boolean) && lastKnotAt.current && now - lastKnotAt.current > 2050) go(4)
      } else if (scene === 4) {
        const travelProgress = easeInOut(elapsed / 1.75)
        const progress = easeInOut((elapsed - 1.55) / 4.35)
        const fontSize = Math.min(width * 0.19, 78)
        ctx.save()
        const snake = () => {
          ctx.beginPath()
          ctx.moveTo(width * 0.025, height * 0.62)
          for (let i = 1; i <= 48; i++) {
            const u = i / 48
            const x = width * (0.025 + u * 0.92)
            const wave = Math.sin(u * Math.PI * 5 + time * 2.8) * height * 0.075 * (1 - u * 0.35)
            ctx.lineTo(x, height * 0.58 + wave)
          }
        }
        ctx.globalAlpha = 1 - progress * 0.72
        strokeProgress(snake, travelProgress, width * 1.22, 2.8)
        ctx.globalAlpha = 1
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.font = fontSize + 'px "Pinyon Script", cursive'
        const textWidth = ctx.measureText(RECIPIENT).width
        const left = (width - textWidth) / 2
        const baseline = height * 0.52
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(left - 12, baseline + 42)
        for (let i = 0; i <= 40; i++) {
          const x = left - 12 + (textWidth + 24) * (i / 40)
          const wave = Math.sin(i * 0.47 + time * 5) * (1 - progress) * 8
          ctx.lineTo(x, baseline + 42 + wave)
        }
        ctx.lineTo(left + textWidth * progress + 14, baseline - 66)
        ctx.lineTo(left - 12, baseline - 66)
        ctx.closePath()
        ctx.clip()
        ctx.lineJoin = 'round'
        ctx.lineWidth = 2.2
        ctx.strokeStyle = '#ff9bb4'
        ctx.shadowColor = '#e0245e'
        ctx.shadowBlur = 24
        ctx.strokeText(RECIPIENT, width / 2, baseline)
        ctx.fillStyle = '#ff7196'
        ctx.shadowBlur = 16
        ctx.fillText(RECIPIENT, width / 2, baseline)
        ctx.restore()
        const tipX = left + textWidth * progress
        const tipY = baseline + Math.sin(time * 6) * 5
        const incoming = () => {
          ctx.beginPath()
          ctx.moveTo(width * 0.025, height * 0.62)
          ctx.bezierCurveTo(width * 0.2, height * (0.73 + Math.sin(time * 2.2) * 0.025), left - 55, height * (0.36 + Math.sin(time * 2.7) * 0.025), tipX, tipY)
        }
        strokeProgress(incoming, progress, 620, 2.8)
        drawPearl(tipX, tipY, time, 5)
        ctx.restore()
        if (elapsed > 6.8) go(5)
      } else if (scene === 5) {
        const progress = easeInOut(elapsed / 3.6)
        const pulse = reduced ? 1 : 1 + Math.sin(time * Math.PI * 2 / 1.08) * 0.045
        const heart = () => {
          ctx.beginPath()
          ctx.moveTo(width * 0.78, height * 0.52)
          ctx.bezierCurveTo(width * 0.88, height * 0.4, width * 0.82, height * 0.28, width * 0.69, height * 0.31)
          ctx.bezierCurveTo(width * 0.59, height * 0.32, width * 0.53, height * 0.42, width * 0.5, height * 0.47)
          ctx.bezierCurveTo(width * 0.46, height * 0.39, width * 0.39, height * 0.31, width * 0.29, height * 0.33)
          ctx.bezierCurveTo(width * 0.14, height * 0.36, width * 0.12, height * 0.54, width * 0.5, height * 0.79)
          ctx.bezierCurveTo(width * 0.61, height * 0.71, width * 0.7, height * 0.63, width * 0.78, height * 0.52)
        }
        ctx.save()
        ctx.translate(width * 0.5, height * 0.55)
        ctx.scale(pulse, pulse)
        ctx.translate(-width * 0.5, -height * 0.55)
        strokeProgress(heart, progress, 980, 3.5)
        ctx.restore()
        const tail = () => {
          ctx.beginPath()
          ctx.moveTo(width * 0.5, height * 0.79)
          ctx.bezierCurveTo(width * 0.64, height * 0.83, width * 0.76, height * 0.7, width * 0.92, height * 0.78)
        }
        if (progress > 0.68) strokeProgress(tail, (progress - 0.68) / 0.32, 310, 2.7)
        drawPearl(width * (0.78 - progress * 0.28), height * (0.52 + progress * 0.27), time, 4.5)
        drawThreadDust(time, width * 0.5, height * 0.54, Math.min(width * 0.28, 150), 24)
        if (elapsed > 5.1) go(6)
      } else if (scene === 6) {
        const progress = easeInOut(elapsed / 5.3)
        const rollY = height * 0.84
        drawPaperRoll(rollY, 0)
        const approach = () => {
          ctx.beginPath()
          ctx.moveTo(width * 0.92, height * 0.78)
          ctx.bezierCurveTo(width * 0.96, height * 0.91, width * 0.72, rollY - 54, width * 0.8, rollY)
          ctx.bezierCurveTo(width * 0.91, rollY - 38, width * 0.72, rollY - 40, width * 0.55, rollY)
          ctx.bezierCurveTo(width * 0.41, rollY + 38, width * 0.29, rollY - 38, width * 0.2, rollY)
        }
        strokeProgress(approach, progress, 880, 3)
        const tipX = width * (0.5 + 0.3 * Math.sin(progress * Math.PI * 2))
        drawPearl(tipX, rollY + Math.sin(time * 6) * 4, time, 4)
        if (elapsed > 6.2) go(7)
      } else if (scene === 7) {
        const progress = easeInOut(elapsed / 2.3)
        const rollY = height * 0.84
        const openHeight = progress * height * 0.77
        drawPaperRoll(rollY, openHeight)
        const pullingThread = () => {
          ctx.beginPath()
          ctx.moveTo(width * 0.2, rollY)
          ctx.bezierCurveTo(width * 0.06, rollY - 30, width * 0.11, rollY - openHeight * 0.78, width * 0.075, rollY - openHeight)
        }
        strokeProgress(pullingThread, progress, 380, 2.5)
        drawPearl(width * 0.075, rollY - openHeight, time, 4)
        if (elapsed > 2.8) go(8)
      }

      raf.current = requestAnimationFrame(frame)
    }
    raf.current = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('orientationchange', resize)
    }
  }, [scene, knots, go])

  const pointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (scene === 8) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    if (scene === 1) {
      let nearestIndex = -1
      let nearestDistance = Number.POSITIVE_INFINITY
      for (let i = 5; i < rope.current.length - 5; i++) {
        const point = rope.current[i]
        const distance = Math.hypot(point.x - x, point.y - y)
        if (distance < nearestDistance) {
          nearestDistance = distance
          nearestIndex = i
        }
      }
      if (nearestIndex < 0 || nearestDistance > 58) return
      const zone = Math.min(3, Math.floor((nearestIndex / (ROPE_COUNT - 1)) * 4))
      drag.current = { active: true, moved: false, x, y, lastX: x, lastY: y, index: nearestIndex, zone }
      event.currentTarget.setPointerCapture(event.pointerId)
    } else if (scene === 3) {
      const rectX = x / rect.width
      const index = Math.round((rectX - 0.25) / 0.25)
      const nextKnot = knots.findIndex((value) => !value)
      const knotX = 0.25 + index * 0.25
      if (index === nextKnot && index >= 0 && index <= 2 && Math.abs(rectX - knotX) < 0.13 && Math.abs(y - rect.height * 0.55) < 100) {
        knotStartedAt.current[index] = performance.now()
        const next = [...knots]
        next[index] = true
        setKnots(next)
        if (next.every(Boolean)) lastKnotAt.current = performance.now()
      }
    }
  }

  const pointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current.active || scene !== 1) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const dx = x - drag.current.lastX
    const dy = y - drag.current.lastY
    if (Math.hypot(dx, dy) > 3) drag.current.moved = true
    const pointIndex = drag.current.index
    const radius = 20
    for (let i = Math.max(1, pointIndex - radius); i <= Math.min(ROPE_COUNT - 2, pointIndex + radius); i++) {
      const distance = Math.abs(i - pointIndex) / radius
      const influence = Math.pow(1 - distance, 2)
      const point = rope.current[i]
      point.x += dx * influence
      point.y += dy * influence
      point.oldX += dx * influence * 0.88
      point.oldY += dy * influence * 0.88
    }
    drag.current.x = x
    drag.current.y = y
    drag.current.lastX = x
    drag.current.lastY = y
  }

  const pointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current.active) return
    if (scene === 1 && drag.current.moved) {
      dragZones.current.add(drag.current.zone)
      setDragCount(dragZones.current.size)
      if (dragZones.current.size >= 3) go(2)
    }
    drag.current.active = false
    try { event.currentTarget.releasePointerCapture(event.pointerId) } catch { /* pointer capture may already be released */ }
  }

  const touchStart = (event: TouchEvent<HTMLDivElement>) => { touchStartX.current = event.changedTouches[0]?.clientX ?? 0 }
  const touchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const end = event.changedTouches[0]?.clientX ?? touchStartX.current
    const delta = end - touchStartX.current
    if (Math.abs(delta) > 35) setPhoto((value) => (value + (delta < 0 ? 1 : photos.length - 1)) % photos.length)
  }

  return (
    <main className="day-five-experience">
      <div className="day-five-vignette" />
      {scene < 8 && <>
        <AnimatePresence mode="wait">
          {sceneCopy[scene][0] && <motion.h1 className="day-five-scene-title" key={sceneCopy[scene][0]} initial={{ opacity: 0, y: 12, filter: 'blur(5px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }} transition={{ duration: 0.85 }}>{sceneCopy[scene][0]}</motion.h1>}
        </AnimatePresence>
        <canvas ref={canvas} className={'day-five-canvas ' + ([1, 3].includes(scene) ? 'is-interactive' : '')} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} aria-label="Hilo rojo interactivo" />
        {scene === 1 && <div className="day-five-drag-progress" aria-live="polite">
          {[0, 1, 2].map((index) => <span key={index} className={dragCount > index ? 'complete' : ''} />)}
          <small>{dragCount} / 3</small>
        </div>}
        <AnimatePresence mode="wait">
          {sceneCopy[scene][1] && <motion.p className="day-five-instruction" key={sceneCopy[scene][1]} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.55 }}>{scene === 1 ? 'ARRASTRA EL HILO EN ' + (3 - dragCount) + (3 - dragCount === 1 ? ' LUGAR MÁS' : ' LUGARES MÁS') : sceneCopy[scene][1]}</motion.p>}
        </AnimatePresence>
      </>}
      {scene === 8 && <motion.section className="day-five-letter-wrap" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1 }}>
        <div ref={letterScroll} className="day-five-letter-scroll" onScroll={(event) => {
          const target = event.currentTarget
          setShowHint(target.scrollHeight - target.scrollTop - target.clientHeight > 20)
          setScrollY(target.scrollTop)
        }}>
          <article className="day-five-letter">
            <header className="day-five-letter-head">
              <h2>Para mi pelirroja</h2>
              <div className="day-five-letter-squiggle">〰 <span>♥</span> 〰</div>
            </header>
            <div className="day-five-polaroid-stack" onTouchStart={touchStart} onTouchEnd={touchEnd}>
              {photos.map((src, index) => <motion.button type="button" key={src} className="day-five-polaroid" style={{ zIndex: index === photo ? 5 : 3 - Math.abs(index - photo), pointerEvents: index === photo ? 'auto' : 'none' }} animate={{ x: index === photo ? 0 : (index - photo) * 7, y: (index === photo ? 0 : Math.abs(index - photo) * 3) + Math.min(scrollY * 0.035, 12), rotate: index === photo ? (index % 2 ? 1.8 : -1.6) : (index - photo) * 2.4, scale: index === photo ? 1 : 0.96, opacity: index === photo ? 1 : 0.65 }} transition={{ duration: 0.55 }} onClick={() => setPhoto((photo + 1) % photos.length)}><img src={src} alt={['Un recuerdo juntos', 'Mi pelirroja', 'Un momento especial'][index]} /><span>{photoCaptions[index]}</span></motion.button>)}
            </div>
            <div className="day-five-photo-dots">{photos.map((src, index) => <button key={src} type="button" className={index === photo ? 'active' : ''} onClick={() => setPhoto(index)} aria-label={'Ver foto ' + (index + 1)} />)}</div>
            <div className="day-five-letter-copy">{paragraphs.slice(0, revealed).map((paragraph, index) => <motion.p key={index} initial={{ opacity: 0, y: 12, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.8 }}>{paragraph}</motion.p>)}</div>
            {revealed === paragraphs.length && <motion.div className="day-five-letter-signature" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}><span>Con amor,</span><strong>Tu persona favorita <b>♥</b></strong><button type="button" onClick={restart}>Volver a sentir el hilo</button><button type="button" className="day-five-return-calendar" onClick={onClose}>Volver al calendario <span aria-hidden="true">♡</span></button></motion.div>}
          </article>
        </div>
        {showHint && <div className="day-five-scroll-chevron">⌄</div>}
      </motion.section>}
    </main>
  )
}
