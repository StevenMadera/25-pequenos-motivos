import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent, TouchEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Maximize, Pause, Play } from 'lucide-react'
import './DayFiveExperience.css'

type Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
type RopePoint = { x: number; y: number; oldX: number; oldY: number; restX: number; restY: number }

const RECIPIENT = 'Mi pelirroja'
const photos = [
  '/images/day-05/foto-01-nosotros.jpg',
  '/images/day-05/foto-02-mi-pelirroja.jpg',
  '/images/day-05/foto-03-un-recuerdo.jpg',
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
  1: ['Dicen que un hilo rojo une a dos personas.', 'ARRASTRA EL HILO CON EL DEDO'],
  2: ['A veces se le hacen nudos…', ''],
  3: ['Nunca se rompe.', 'TOCA EL NUDO PARA DESATARLO'],
  4: ['El mío siempre llega hasta ti.', ''],
  5: ['Y late por ti.', ''],
  6: ['Jala el hilo', 'TIRA DEL HILO O TOCA EL PERGAMINO'],
  7: ['', ''],
  8: ['', ''],
}
const ROPE_COUNT = 160

interface DayFiveExperienceProps {
  onClose: () => void
}

export default function DayFiveExperience({ onClose }: DayFiveExperienceProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const raf = useRef(0)
  const rope = useRef<RopePoint[]>([])
  const drag = useRef({ active: false, moved: false, x: 0, y: 0, startX: 0, startY: 0, index: 80 })
  const sceneElapsed = useRef(0)
  const lastKnotAt = useRef(0)
  const knotStartedAt = useRef([0, 0, 0])
  const letterScroll = useRef<HTMLDivElement>(null)
  const touchStartX = useRef(0)
  const [scene, setScene] = useState<Scene>(1)
  const [sceneTwoLine, setSceneTwoLine] = useState(false)
  const [paused, setPaused] = useState(false)
  const [knots, setKnots] = useState([false, false, false])
  const [photo, setPhoto] = useState(0)
  const [revealed, setRevealed] = useState(0)
  const [showHint, setShowHint] = useState(true)
  const [scrollY, setScrollY] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)

  const go = useCallback((next: Scene) => {
    sceneElapsed.current = 0
    if (next === 2) setSceneTwoLine(false)
    setScene(next)
  }, [])

  const restart = () => {
    drag.current.active = false
    drag.current.moved = false
    setKnots([false, false, false])
    knotStartedAt.current = [0, 0, 0]
    lastKnotAt.current = 0
    setPhoto(0)
    setRevealed(0)
    setScrollY(0)
    setSceneTwoLine(false)
    setPaused(false)
    go(1)
  }

  useEffect(() => {
    sceneElapsed.current = 0
  }, [scene])

  useEffect(() => {
    if (scene !== 2 || paused) return
    const id = window.setTimeout(() => setSceneTwoLine(true), 1750)
    return () => window.clearTimeout(id)
  }, [scene, paused])

  useEffect(() => {
    if (scene !== 8 || paused || revealed >= paragraphs.length) return
    const id = window.setTimeout(() => setRevealed((value) => Math.min(value + 1, paragraphs.length)), revealed === 0 ? 450 : 400)
    return () => window.clearTimeout(id)
  }, [scene, paused, revealed])

  useEffect(() => {
    if (scene !== 8) return
    const id = window.requestAnimationFrame(() => {
      const element = letterScroll.current
      if (element) setShowHint(element.scrollHeight - element.clientHeight > 20)
    })
    return () => window.cancelAnimationFrame(id)
  }, [scene, revealed])

  useEffect(() => {
    if (scene !== 8 || paused) return
    const id = window.setInterval(() => setPhoto((value) => (value + 1) % photos.length), 4500)
    return () => window.clearInterval(id)
  }, [scene, paused])

  useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  useEffect(() => {
    const element = canvas.current
    const ctx = element?.getContext('2d', { alpha: true })
    if (!element || !ctx || paused) return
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
      if (!rope.current.length || rope.current.length !== ROPE_COUNT) {
        rope.current = Array.from({ length: ROPE_COUNT }, (_, index) => {
          const u = index / (ROPE_COUNT - 1)
          const x = width * (0.025 + u * 0.95)
          const y = height * 0.53 + Math.sin(u * Math.PI) * height * 0.1 + Math.sin(u * Math.PI * 2) * height * 0.06
          return { x, y, oldX: x, oldY: y, restX: x, restY: y }
        })
      } else {
        rope.current.forEach((point, index) => {
          const u = index / (ROPE_COUNT - 1)
          const x = width * (0.025 + u * 0.95)
          const y = height * 0.54 - Math.sin(u * Math.PI) * height * 0.08 + Math.sin(u * Math.PI * 2) * height * 0.055
          point.x = point.oldX = point.restX = x
          point.y = point.oldY = point.restY = y
        })
      }
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('orientationchange', resize)

    const strokeGlow = (draw: () => void, color = '#e0245e', lineWidth = 3) => {
      ctx.save()
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = color
      ctx.lineWidth = lineWidth
      ctx.shadowColor = '#e0245e'
      ctx.shadowBlur = reduced ? 5 : 16
      draw()
      ctx.stroke()
      ctx.shadowBlur = 0
      ctx.strokeStyle = '#ff8aa6'
      ctx.lineWidth = Math.max(0.8, lineWidth * 0.34)
      draw()
      ctx.stroke()
      ctx.restore()
    }
    const strokePoints = (points: RopePoint[], offsetY = 0, dark = false) => {
      const draw = () => {
        ctx.beginPath()
        ctx.moveTo(points[0].x, points[0].y + offsetY)
        for (let i = 1; i < points.length - 1; i++) {
          const p = points[i]
          const n = points[i + 1]
          ctx.quadraticCurveTo(p.x, p.y + offsetY, (p.x + n.x) * .5, (p.y + n.y) * .5 + offsetY)
        }
        const last = points[points.length - 1]
        ctx.lineTo(last.x, last.y + offsetY)
      }
      if (dark) {
        ctx.save()
        ctx.strokeStyle = 'rgba(0,0,0,.42)'
        ctx.lineWidth = 6
        ctx.shadowBlur = 0
        draw()
        ctx.stroke()
        ctx.restore()
      }
      strokeGlow(draw)
    }
    const strokeBezier = (path: () => void, lineWidth = 3) => strokeGlow(path, '#e0245e', lineWidth)
    const drawPearl = (x: number, y: number, time: number) => {
      const radius = reduced ? 8 : 9 + Math.sin(time * 3.2) * 1.2
      ctx.save()
      ctx.beginPath()
      ctx.arc(x, y, radius * 2.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,91,137,.09)'
      ctx.shadowColor = '#ff5b89'
      ctx.shadowBlur = 25
      ctx.fill()
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fillStyle = '#fff4ec'
      ctx.shadowColor = '#ff9bb6'
      ctx.shadowBlur = 17
      ctx.fill()
      ctx.restore()
    }
    const drawTrefoil = (x: number, y: number, time: number, active: boolean) => {
      ctx.save()
      ctx.translate(x, y)
      if (active) {
        ctx.beginPath()
        ctx.arc(0, 0, 30 + Math.sin(time * 4) * 2, 0, Math.PI * 2)
        ctx.strokeStyle = 'rgba(255,120,155,.48)'
        ctx.lineWidth = 1
        ctx.shadowColor = '#ff4778'
        ctx.shadowBlur = 18
        ctx.stroke()
        ctx.fillStyle = '#ffe0e7'
        ctx.font = '20px Georgia'
        ctx.fillText('✦', -5, -34)
      }
      const path = () => {
        ctx.beginPath()
        for (let i = 0; i <= 120; i++) {
          const a = i / 120 * Math.PI * 2
          const radius = 12 * (0.72 + 0.25 * Math.cos(3 * a))
          const px = Math.cos(a) * radius
          const py = Math.sin(a) * radius
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)
        }
        ctx.closePath()
      }
      strokeBezier(path, 3)
      ctx.restore()
    }
    const drawPaperRoll = (rollY: number, openHeight: number) => {
      if (openHeight > 0) {
        const top = rollY - openHeight
        ctx.save()
        ctx.shadowColor = 'rgba(0,0,0,.3)'
        ctx.shadowBlur = 20
        const gradient = ctx.createLinearGradient(width * .08, 0, width * .92, 0)
        gradient.addColorStop(0, '#ddc6a7')
        gradient.addColorStop(.12, '#f8ecd8')
        gradient.addColorStop(.5, '#f5e8d4')
        gradient.addColorStop(.9, '#ead7bc')
        gradient.addColorStop(1, '#d6bd9b')
        ctx.fillStyle = gradient
        ctx.fillRect(width * .08, top, width * .84, openHeight)
        ctx.shadowBlur = 0
        ctx.strokeStyle = 'rgba(130,91,60,.13)'
        ctx.lineWidth = 1
        ctx.strokeRect(width * .08 + .5, top + .5, width * .84 - 1, openHeight - 1)
        ctx.restore()
      }
      const rollGradient = ctx.createLinearGradient(0, rollY - 16, 0, rollY + 16)
      rollGradient.addColorStop(0, '#fff0d7')
      rollGradient.addColorStop(.35, '#d9bd94')
      rollGradient.addColorStop(.72, '#f2dfc1')
      rollGradient.addColorStop(1, '#b99368')
      ctx.save()
      ctx.shadowColor = 'rgba(0,0,0,.35)'
      ctx.shadowBlur = 15
      ctx.fillStyle = rollGradient
      ctx.beginPath()
      ctx.roundRect(width * .22, rollY - 15, width * .56, 30, 15)
      ctx.fill()
      ctx.restore()
    }

    const frame = (now: number) => {
      if (!lastFrame) lastFrame = now
      const dt = Math.min((now - lastFrame) / 1000, 0.033)
      lastFrame = now
      sceneElapsed.current += dt
      const time = now / 1000
      const elapsed = sceneElapsed.current
      const y = height * .55
      ctx.clearRect(0, 0, width, height)

      if (scene === 1) {
        const points = rope.current
        const segment = width * .95 / (ROPE_COUNT - 1)
        for (let i = 1; i < points.length - 1; i++) {
          const p = points[i]
          const vx = (p.x - p.oldX) * .985
          const vy = (p.y - p.oldY) * .985
          p.oldX = p.x
          p.oldY = p.y
          p.x += vx + (p.restX - p.x) * .014
          p.y += vy + (p.restY - p.y) * .014
        }
        points[0].x = points[0].restX
        points[0].y = points[0].restY
        points[points.length - 1].x = points[points.length - 1].restX
        points[points.length - 1].y = points[points.length - 1].restY
        for (let pass = 0; pass < 5; pass++) {
          for (let i = 0; i < points.length - 1; i++) {
            const a = points[i]
            const b = points[i + 1]
            const dx = b.x - a.x
            const dy = b.y - a.y
            const distance = Math.hypot(dx, dy) || 1
            const correction = (distance - segment) / distance * .5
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
        strokePoints(points)
        const pearl = points[drag.current.index]
        drawPearl(pearl.x, pearl.y, time)
        if (elapsed > 6 && !drag.current.active) go(2)
      } else if (scene === 2) {
        const cx = width * .5
        const cy = height * .56
        const rx = Math.min(width * .29, 155)
        const ry = Math.min(height * .14, 100)
        const path = () => {
          ctx.beginPath()
          ctx.moveTo(width * .02, cy)
          ctx.lineTo(cx - rx, cy)
          ctx.bezierCurveTo(cx - rx, cy - ry * 1.55, cx + rx, cy - ry * 1.55, cx + rx, cy)
          ctx.bezierCurveTo(cx + rx, cy + ry * 1.55, cx - rx, cy + ry * 1.55, cx - rx, cy)
          ctx.lineTo(width * .98, cy)
        }
        ctx.save()
        ctx.translate(0, 3)
        ctx.strokeStyle = 'rgba(0,0,0,.38)'
        ctx.lineWidth = 6
        path()
        ctx.stroke()
        ctx.restore()
        strokeBezier(path)
        if (!reduced) {
          for (let i = 0; i < 24; i++) {
            const angle = time * .9 + i * Math.PI * 2 / 24
            const radius = 27 + (i % 3) * 8
            ctx.beginPath()
            ctx.arc(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius, 1.1 + (i % 2) * .5, 0, Math.PI * 2)
            ctx.fillStyle = 'rgba(255,125,160,.78)'
            ctx.fill()
          }
        }
        if (elapsed > 4.8) go(3)
      } else if (scene === 3) {
        strokeBezier(() => {
          ctx.beginPath()
          ctx.moveTo(width * .025, y)
          ctx.bezierCurveTo(width * .3, y - 7, width * .7, y + 7, width * .975, y)
        })
        for (let i = 0; i < 3; i++) {
          const untieStart = knotStartedAt.current[i]
          const untieProgress = untieStart ? Math.min((now - untieStart) / 700, 1) : 0
          if (!knots[i] || untieProgress < 1) {
            ctx.save()
            const knotScale = 1 - untieProgress * .82
            ctx.translate(width * (.25 + i * .25), y)
            ctx.scale(knotScale, knotScale)
            ctx.translate(-width * (.25 + i * .25), -y)
            drawTrefoil(width * (.25 + i * .25), y, time, i === knots.findIndex((value) => !value))
            ctx.restore()
          }
          if (untieStart && untieProgress < 1 && !reduced) {
            for (let spark = 0; spark < 8; spark++) {
              const angle = spark * Math.PI / 4 + untieProgress * 2
              const radius = 12 + untieProgress * 25
              ctx.beginPath()
              ctx.arc(width * (.25 + i * .25) + Math.cos(angle) * radius, y + Math.sin(angle) * radius, 1.1, 0, Math.PI * 2)
              ctx.fillStyle = 'rgba(255,139,170,' + (1 - untieProgress) + ')'
              ctx.fill()
            }
          }
        }
        if (knots.every(Boolean)) {
          if (lastKnotAt.current && now - lastKnotAt.current > 1000) go(4)
        }
      } else if (scene === 4) {
        const text = RECIPIENT
        const progress = Math.min(elapsed / 4.6, 1)
        ctx.save()
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.font = '64px "Pinyon Script", cursive'
        const textWidth = ctx.measureText(text).width
        const left = (width - textWidth) / 2
        ctx.beginPath()
        ctx.rect(left - 4, height * .36, textWidth * progress + 8, height * .3)
        ctx.clip()
        ctx.lineJoin = 'round'
        ctx.lineWidth = 1.5
        ctx.strokeStyle = '#ff9bb4'
        ctx.shadowColor = '#e0245e'
        ctx.shadowBlur = 24
        ctx.strokeText(text, width / 2, height * .51)
        ctx.fillStyle = '#ff7196'
        ctx.shadowBlur = 14
        ctx.fillText(text, width / 2, height * .51)
        ctx.restore()
        const tail = () => {
          ctx.beginPath()
          ctx.moveTo(width * .69, height * .56)
          ctx.bezierCurveTo(width * .78, height * .46, width * .84, height * .66, width * .97, height * .53)
        }
        strokeBezier(tail, 2.5)
        if (!reduced) {
          for (let i = 0; i < 14; i++) {
            const p = (i / 14 + time * .07) % 1
            ctx.beginPath()
            ctx.arc(width * (.68 + p * .28), height * (.55 + Math.sin(p * 15 + time) * .035), 1, 0, Math.PI * 2)
            ctx.fillStyle = 'rgba(255,120,155,.6)'
            ctx.fill()
          }
        }
        if (elapsed > 5) go(5)
      } else if (scene === 5) {
        const pulse = reduced ? 1 : 1 + Math.sin(time * Math.PI * 2 / 1.2) * .04
        ctx.save()
        ctx.translate(width / 2, height * .52)
        ctx.scale(pulse, pulse)
        const heart = () => {
          ctx.beginPath()
          ctx.moveTo(-10, height * .19)
          ctx.lineTo(0, height * .12)
          ctx.bezierCurveTo(-width * .34, -height * .02, -width * .29, -height * .28, -width * .12, -height * .25)
          ctx.bezierCurveTo(-width * .045, -height * .24, -width * .015, -height * .17, 0, -height * .13)
          ctx.bezierCurveTo(width * .015, -height * .17, width * .045, -height * .24, width * .12, -height * .25)
          ctx.bezierCurveTo(width * .29, -height * .28, width * .34, -height * .02, 0, height * .12)
          ctx.lineTo(10, height * .19)
          ctx.moveTo(0, height * .12)
          ctx.lineTo(0, height * .19)
        }
        strokeBezier(heart, 3.2)
        ctx.restore()
        if (!reduced) {
          for (let i = 0; i < 22; i++) {
            const a = time * .22 + i * Math.PI * 2 / 22
            const radius = 120 + (i % 4) * 9
            ctx.beginPath()
            ctx.arc(width / 2 + Math.cos(a) * radius, height * .52 + Math.sin(a) * radius * .6, 1, 0, Math.PI * 2)
            ctx.fillStyle = 'rgba(255,175,192,.55)'
            ctx.fill()
          }
        }
        if (elapsed > 5.3) go(6)
      } else if (scene === 6) {
        const rollY = height * .62
        drawPaperRoll(rollY, 0)
        const bow = () => {
          ctx.beginPath()
          ctx.moveTo(width * .22, rollY)
          ctx.bezierCurveTo(width * .34, rollY - 5, width * .4, rollY - 18, width * .5, rollY - 18)
          ctx.bezierCurveTo(width * .37, rollY - 75, width * .29, rollY - 32, width * .5, rollY - 22)
          ctx.bezierCurveTo(width * .71, rollY - 32, width * .63, rollY - 75, width * .5, rollY - 18)
          ctx.bezierCurveTo(width * .6, rollY - 18, width * .66, rollY - 5, width * .78, rollY)
          ctx.moveTo(width * .5, rollY - 18)
          ctx.bezierCurveTo(width * .44, rollY + 3, width * .38, rollY + 10, width * .34, rollY + 18)
          ctx.moveTo(width * .5, rollY - 18)
          ctx.bezierCurveTo(width * .56, rollY + 3, width * .62, rollY + 10, width * .66, rollY + 18)
        }
        strokeBezier(bow, 3)
        if (elapsed > 8) go(7)
      } else if (scene === 7) {
        const openHeight = Math.min(height * .78, (1 - Math.pow(1 - Math.min(elapsed / 1.3, 1), 3)) * height * .78)
        drawPaperRoll(height * .84, openHeight)
        if (elapsed > 1.55) go(8)
      }
      raf.current = requestAnimationFrame(frame)
    }
    raf.current = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('orientationchange', resize)
    }
  }, [scene, paused, knots, go])

  const pointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (paused || scene === 8) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    if (scene === 1) {
      const handleIndex = 80
      const point = rope.current[handleIndex]
      if (!point || Math.hypot(point.x - x, point.y - y) > 70) return
      drag.current = { active: true, moved: false, x, y, startX: x, startY: y, index: handleIndex }
      event.currentTarget.setPointerCapture(event.pointerId)
    } else if (scene === 3) {
      const rectX = x / rect.width
      const index = Math.round((rectX - .25) / .25)
      const nextKnot = knots.findIndex((value) => !value)
      if (index === nextKnot && index >= 0 && index <= 2 && Math.abs(rectX - (.25 + index * .25)) < .13) {
        knotStartedAt.current[index] = performance.now()
        const next = [...knots]
        next[index] = true
        setKnots(next)
        if (next.every(Boolean)) lastKnotAt.current = performance.now()
      }
    } else if (scene === 6) {
      drag.current = { active: true, moved: false, x, y, startX: x, startY: y, index: 80 }
      event.currentTarget.setPointerCapture(event.pointerId)
    }
  }
  const pointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current.active) return
    const rect = event.currentTarget.getBoundingClientRect()
    drag.current.x = event.clientX - rect.left
    drag.current.y = event.clientY - rect.top
    const distance = Math.hypot(drag.current.x - drag.current.startX, drag.current.y - drag.current.startY)
    if (distance > 24) drag.current.moved = true
    if (scene === 1 && rope.current[drag.current.index]) {
      const point = rope.current[drag.current.index]
      point.x = drag.current.x
      point.y = drag.current.y
    }
  }
  const pointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current.active) return
    const moved = drag.current.moved
    drag.current.active = false
    if (scene === 1 && moved) go(2)
    if (scene === 6 && moved) go(7)
    try { event.currentTarget.releasePointerCapture(event.pointerId) } catch { /* pointer capture may already be released */ }
  }
  const touchStart = (event: TouchEvent<HTMLDivElement>) => { touchStartX.current = event.changedTouches[0]?.clientX ?? 0 }
  const touchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const end = event.changedTouches[0]?.clientX ?? touchStartX.current
    const delta = end - touchStartX.current
    if (Math.abs(delta) > 35) setPhoto((value) => (value + (delta < 0 ? 1 : photos.length - 1)) % photos.length)
  }
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen()
      else await document.exitFullscreen()
    } catch { setFullscreen(Boolean(document.fullscreenElement)) }
  }

  return (
    <main className="day-five-experience">
      <div className="day-five-vignette" />
      <div className="day-five-controls">
        <button type="button" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}><Maximize size={16} /></button>
        <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Reanudar' : 'Pausar'}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>
      </div>
      {scene < 8 && <>
        <AnimatePresence mode="wait">
          {sceneCopy[scene][0] && <motion.h1 className="day-five-scene-title" key={scene === 2 && sceneTwoLine ? 'never-breaks' : sceneCopy[scene][0]} initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .6 }}>{scene === 2 && sceneTwoLine ? 'Nunca se rompe.' : sceneCopy[scene][0]}</motion.h1>}
        </AnimatePresence>
        <canvas ref={canvas} className={'day-five-canvas ' + ([1, 3, 6].includes(scene) ? 'is-interactive' : '')} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onClick={() => { if (scene === 6 && !drag.current.moved) go(7) }} aria-label="Hilo rojo interactivo" />
        <AnimatePresence mode="wait">{sceneCopy[scene][1] && <motion.p className="day-five-instruction" key={sceneCopy[scene][1]} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: .45 }}>{sceneCopy[scene][1]}</motion.p>}</AnimatePresence>
      </>}
      {scene === 8 && <motion.section className="day-five-letter-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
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
              {photos.map((src, index) => <motion.button type="button" key={src} className="day-five-polaroid" style={{ zIndex: index === photo ? 5 : 3 - Math.abs(index - photo), pointerEvents: index === photo ? 'auto' : 'none' }} animate={{ x: index === photo ? 0 : (index - photo) * 7, y: (index === photo ? 0 : Math.abs(index - photo) * 3) + Math.min(scrollY * .035, 12), rotate: index === photo ? (index % 2 ? 1.8 : -1.6) : (index - photo) * 2.4, scale: index === photo ? 1 : .96, opacity: index === photo ? 1 : .65 }} transition={{ duration: .45 }} onClick={() => setPhoto((photo + 1) % photos.length)}><img src={src} alt={['Un recuerdo juntos', 'Mi pelirroja', 'Un momento especial'][index]} /><span>{photoCaptions[index]}</span></motion.button>)}
            </div>
            <div className="day-five-photo-dots">{photos.map((src, index) => <button key={src} type="button" className={index === photo ? 'active' : ''} onClick={() => setPhoto(index)} aria-label={'Ver foto ' + (index + 1)} />)}</div>
            <div className="day-five-letter-copy">{paragraphs.slice(0, revealed).map((paragraph, index) => <motion.p key={index} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}>{paragraph}</motion.p>)}</div>
            {revealed === paragraphs.length && <motion.div className="day-five-letter-signature" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><span>Con amor,</span><strong>Tu persona favorita <b>♥</b></strong><button type="button" onClick={restart}>Ver otra vez</button><button type="button" className="day-five-return-calendar" onClick={onClose}>Volver al calendario <span aria-hidden="true">♡</span></button></motion.div>}
          </article>
        </div>
        {showHint && <div className="day-five-scroll-chevron">⌄</div>}
      </motion.section>}
      {paused && <div className="day-five-paused-overlay"><span>PAUSADO</span><button type="button" onClick={() => setPaused(false)}><Play size={16} /> Continuar</button></div>}
    </main>
  )
}
