import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Maximize, Pause, Play } from 'lucide-react'
import './DayFiveExperience.css'

type Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

const photos = [
  '/images/day-05/foto-01-nosotros.jpg',
  '/images/day-05/foto-02-mi-pelirroja.jpg',
  '/images/day-05/foto-03-un-recuerdo.jpg',
]
const paragraphs = [
  'Dicen que existe un hilo rojo que conecta a dos personas. Que puede estirarse, enredarse y llenarse de nudos, pero que nunca deja de unir aquello que está destinado a encontrarse.',
  'No sé si ese hilo existe de verdad, ni si estaba escrito que nuestros caminos se cruzaran. Pero, si tuviera que imaginar cómo se ve el mío, seguramente tendría tu color: ese rojizo tan tuyo que hace imposible confundirlo con cualquier otro.',
  'Quizás por eso me gusta tanto esta historia del hilo rojo. Porque no habla de que todo tenga que ser perfecto, ni de que nunca haya nudos. Habla de encontrar a alguien con quien valga la pena desenredarlos.',
  'Y mira qué curioso: entre tantos caminos, tantas personas y tantas casualidades, terminé encontrándome con mi pelirroja.',
  'No sé hasta dónde llegará este hilo, pero me gusta pensar que todavía tiene muchos lugares por recorrer, algunos nudos por descubrir y momentos por convertirse en recuerdos.',
  'Así que, si alguna vez encuentras un hilito rojo por ahí, no lo confundas con tu cabello. Ese ya tiene dueña.',
]
const copy: Record<Scene, [string, string]> = {
  1: ['Dicen que un hilo rojo une a dos personas.', 'ARRASTRA EL HILO CON EL DEDO'],
  2: ['A veces se le hacen nudos…', 'OBSERVA CÓMO EL HILO SE ENREDA'],
  3: ['Nunca se rompe.', 'TOCA EL NUDO PARA DESATARLO'],
  4: ['El mío siempre llega hasta ti.', ''],
  5: ['Y late por ti.', ''],
  6: ['Jala el hilo', 'TIRA DEL HILO O TOCA EL PERGAMINO'],
  7: ['', ''],
  8: ['', ''],
}

export default function DayFiveExperience() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const raf = useRef(0)
  const start = useRef(0)
  const [scene, setScene] = useState<Scene>(1)
  const [paused, setPaused] = useState(false)
  const [knots, setKnots] = useState<number[]>([])
  const [photo, setPhoto] = useState(0)
  const [revealed, setRevealed] = useState(0)
  const [showHint, setShowHint] = useState(true)
  const [dragging, setDragging] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const pointer = useRef({ down: false, x: 0, y: 0 })
  const lastTouch = useRef(0)

  const go = useCallback((next: Scene) => {
    start.current = performance.now()
    if (next === 6) lastTouch.current = performance.now()
    setScene(next)
  }, [])

  const restart = () => {
    setKnots([])
    setPhoto(0)
    setRevealed(0)
    setDragging(false)
    setPaused(false)
    go(1)
  }

  useEffect(() => {
    const element = canvas.current
    const ctx = element?.getContext('2d')
    if (!element || !ctx) return
    let w = 0
    let h = 0
    let last = 0
    let elapsed = 0
    const resize = () => {
      const rect = element.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = rect.width
      h = rect.height
      element.width = w * dpr
      element.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('orientationchange', resize)

    const stroke = (points: Array<[number, number]>) => {
      ctx.beginPath()
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#e0245e'
      ctx.lineWidth = 3
      ctx.shadowColor = '#e0245e'
      ctx.shadowBlur = 16
      ctx.stroke()
      ctx.shadowBlur = 0
      ctx.strokeStyle = '#ff8aa6'
      ctx.lineWidth = 1
      ctx.stroke()
    }
    const loop = (now: number) => {
      if (!last) last = now
      if (!paused) elapsed += Math.min((now - last) / 1000, 0.04)
      last = now
      const t = now / 1000
      ctx.clearRect(0, 0, w, h)
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const y = h * 0.53
      if (scene === 1 || scene === 2) {
        const pts: Array<[number, number]> = []
        for (let i = 0; i <= 150; i++) {
          const u = i / 150
          const x = w * (0.025 + u * 0.95)
          const loopY = scene === 2 ? Math.sin(u * Math.PI * 4) * h * 0.12 : -Math.sin(u * Math.PI) * h * 0.12
          const wave = Math.sin(u * 13 + t) * h * 0.018
          const px = pointer.current.down && i > 62 && i < 88 ? pointer.current.x : x
          const py = pointer.current.down && i > 62 && i < 88 ? pointer.current.y + (i - 75) * 0.7 : y + loopY + wave
          pts.push([px, py])
        }
        stroke(pts)
        const pearlX = pointer.current.down ? pointer.current.x : w * 0.5
        const pearlY = pointer.current.down ? pointer.current.y : y - h * 0.1
        ctx.beginPath()
        ctx.arc(pearlX, pearlY, reduced ? 9 : 10 + Math.sin(t * 3) * 1.2, 0, Math.PI * 2)
        ctx.fillStyle = '#fff4ec'
        ctx.shadowColor = '#ff5b89'
        ctx.shadowBlur = 24
        ctx.fill()
        ctx.shadowBlur = 0
        if (scene === 2) {
          for (let i = 0; i < 18; i++) {
            const a = t + i * Math.PI / 9
            ctx.beginPath()
            ctx.arc(w / 2 + Math.cos(a) * 34, y + Math.sin(a) * 28, 1.4, 0, Math.PI * 2)
            ctx.fillStyle = '#ff8aa6'
            ctx.fill()
          }
        }
      } else if (scene === 3) {
        stroke(Array.from({ length: 90 }, (_, i) => [w * (0.03 + i / 89 * 0.94), y + Math.sin(i / 89 * 12 + t) * 4] as [number, number]))
        ;[0.25, 0.5, 0.75].forEach((x, i) => {
          if (knots.includes(i)) return
          const kx = w * x
          ctx.save()
          ctx.translate(kx, y)
          if (knots.length === i) {
            ctx.beginPath()
            ctx.arc(0, 0, 29, 0, Math.PI * 2)
            ctx.strokeStyle = 'rgba(255,120,155,.45)'
            ctx.shadowColor = '#ff4778'
            ctx.shadowBlur = 18
            ctx.stroke()
            ctx.fillStyle = '#ffe0e7'
            ctx.font = '20px serif'
            ctx.fillText('✦', -5, -31)
          }
          ctx.beginPath()
          for (let j = 0; j <= 90; j++) {
            const a = j / 90 * Math.PI * 2
            const r = 13 * (0.68 + 0.28 * Math.cos(3 * a))
            j ? ctx.lineTo(r * Math.cos(a), r * Math.sin(a)) : ctx.moveTo(r * Math.cos(a), r * Math.sin(a))
          }
          ctx.closePath()
          ctx.strokeStyle = '#e0245e'
          ctx.lineWidth = 3
          ctx.shadowColor = '#e0245e'
          ctx.shadowBlur = 15
          ctx.stroke()
          ctx.restore()
        })
      } else if (scene === 4) {
        const progress = Math.min(elapsed / 4.5, 1)
        ctx.save()
        ctx.textAlign = 'center'
        ctx.font = 'italic ' + Math.min(w * 0.16, 78) + 'px cursive'
        ctx.fillStyle = '#ff7196'
        ctx.shadowColor = '#e0245e'
        ctx.shadowBlur = 22
        ctx.globalAlpha = progress
        ctx.fillText('Mi amor'.slice(0, Math.max(1, Math.ceil(progress * 7))), w / 2, h / 2)
        ctx.restore()
        stroke(Array.from({ length: 40 }, (_, i) => [w * (0.72 + i / 40 * 0.2), h * 0.56 + Math.sin(i * 0.25 + t * 2) * 8] as [number, number]))
      } else if (scene === 5) {
        const pulse = reduced ? 1 : 1 + Math.sin(t * 5.2) * 0.04
        ctx.save()
        ctx.translate(w / 2, h * 0.5)
        ctx.scale(pulse, pulse)
        ctx.beginPath()
        ctx.moveTo(0, h * 0.14)
        ctx.bezierCurveTo(-w * 0.31, -h * 0.02, -w * 0.27, -h * 0.27, 0, -h * 0.08)
        ctx.bezierCurveTo(w * 0.27, -h * 0.27, w * 0.31, -h * 0.02, 0, h * 0.14)
        ctx.strokeStyle = '#e0245e'
        ctx.lineWidth = 3
        ctx.lineCap = 'round'
        ctx.shadowColor = '#e0245e'
        ctx.shadowBlur = 22
        ctx.stroke()
        ctx.restore()
      } else if (scene === 6 || scene === 7) {
        const rollY = h * (scene === 6 ? 0.58 : 0.75)
        if (scene === 7) {
          ctx.fillStyle = '#f3e6d3'
          ctx.fillRect(w * 0.08, rollY - Math.min(h * 0.72, elapsed * h * 0.5), w * 0.84, Math.min(h * 0.72, elapsed * h * 0.5))
        }
        ctx.fillStyle = '#e7cda9'
        ctx.shadowColor = 'rgba(0,0,0,.35)'
        ctx.shadowBlur = 14
        ctx.beginPath()
        ctx.roundRect(w * 0.23, rollY - 13, w * 0.54, 26, 13)
        ctx.fill()
        ctx.shadowBlur = 0
        stroke([[w * .5, rollY - 14], [w * .5 - 18, rollY - 33], [w * .5, rollY - 48], [w * .5 + 18, rollY - 33], [w * .5, rollY - 14]])
      }
      if (!paused && scene === 1 && !dragging && now - start.current > 6000) go(2)
      if (!paused && scene === 2 && now - start.current > 5200) go(3)
      if (!paused && scene === 4 && elapsed > 4.8) go(5)
      if (!paused && scene === 5 && elapsed > 5.2) go(6)
      if (!paused && scene === 6 && now - lastTouch.current > 8000 && lastTouch.current > 0) go(7)
      if (!paused && scene === 7 && elapsed > 1.8) go(8)
      raf.current = requestAnimationFrame(loop)
    }
    start.current = performance.now()
    raf.current = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('orientationchange', resize)
    }
  }, [scene, paused, knots, dragging, go])

  useEffect(() => {
    if (scene !== 8 || paused) return
    const ids = paragraphs.map((_, i) => window.setTimeout(() => setRevealed(i + 1), 450 + i * 400))
    return () => ids.forEach(window.clearTimeout)
  }, [scene, paused])

  useEffect(() => {
    if (scene !== 8 || paused) return
    const id = window.setInterval(() => setPhoto((value) => (value + 1) % photos.length), 4000)
    return () => window.clearInterval(id)
  }, [scene, paused])

  const pointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (paused) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointer.current = { down: true, x: event.clientX - rect.left, y: event.clientY - rect.top }
    lastTouch.current = performance.now()
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const pointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!pointer.current.down) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointer.current.x = event.clientX - rect.left
    pointer.current.y = event.clientY - rect.top
  }
  const pointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!pointer.current.down) return
    pointer.current.down = false
    if (scene === 1) { setDragging(true); go(2) }
    if (scene === 6) go(7)
    try { event.currentTarget.releasePointerCapture(event.pointerId) } catch { /* noop */ }
  }
  const tapKnot = (event: PointerEvent<HTMLCanvasElement>) => {
    if (scene !== 3) return
    const rect = event.currentTarget.getBoundingClientRect()
    const normalized = (event.clientX - rect.left) / rect.width
    const index = Math.round((normalized - .25) / .25)
    if (index < 0 || index > 2 || knots.includes(index)) return
    const next = [...knots, index]
    setKnots(next)
    if (next.length === 3) window.setTimeout(() => go(4), 1000)
  }
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) { await document.documentElement.requestFullscreen(); setFullscreen(true) }
      else { await document.exitFullscreen(); setFullscreen(false) }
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
          {copy[scene][0] && <motion.h1 className="day-five-scene-title" key={copy[scene][0]} initial={{ opacity: 0, y: 9 }} animate={{ opacity: paused ? .5 : 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .6 }}>{copy[scene][0]}</motion.h1>}
        </AnimatePresence>
        <canvas ref={canvas} className={'day-five-canvas ' + ([1, 2, 3, 6].includes(scene) ? 'is-interactive' : '')} onPointerDown={scene === 1 || scene === 6 ? pointerDown : undefined} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onClick={tapKnot} aria-label="Hilo rojo interactivo" />
        {scene === 6 && <button type="button" className="day-five-scroll-prompt" onClick={() => go(7)}>Jalar el hilo ↓</button>}
        {copy[scene][1] && <p className="day-five-instruction">{copy[scene][1]}</p>}
      </>}
      {scene === 8 && <motion.section className="day-five-letter-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="day-five-letter-scroll" onScroll={(event) => setShowHint(event.currentTarget.scrollHeight - event.currentTarget.scrollTop - event.currentTarget.clientHeight > 20)}>
          <article className="day-five-letter">
            <h2>Para mi pelirroja</h2>
            <div className="day-five-letter-squiggle">〰 <span>♥</span> 〰</div>
            <div className="day-five-polaroid-stack">
              {photos.map((src, index) => <motion.button type="button" key={src} className="day-five-polaroid" style={{ zIndex: index === photo ? 5 : 3 - Math.abs(index - photo), pointerEvents: index === photo ? 'auto' : 'none' }} animate={{ x: index === photo ? 0 : (index - photo) * 7, y: index === photo ? 0 : Math.abs(index - photo) * 3, rotate: index === photo ? (index % 2 ? 1.8 : -1.6) : (index - photo) * 2.4, scale: index === photo ? 1 : .96, opacity: index === photo ? 1 : .65 }} transition={{ duration: .45 }} onClick={() => setPhoto((photo + 1) % photos.length)}><img src={src} alt={['Un recuerdo juntos', 'Mi pelirroja', 'Un momento especial'][index]} /><span>{['nosotros', 'mi pelirroja', 'un recuerdo'][index]}</span></motion.button>)}
            </div>
            <div className="day-five-photo-dots">{photos.map((src, index) => <button key={src} type="button" className={index === photo ? 'active' : ''} onClick={() => setPhoto(index)} aria-label={'Ver foto ' + (index + 1)} />)}</div>
            <div className="day-five-letter-copy">{paragraphs.slice(0, revealed).map((paragraph, index) => <motion.p key={index} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}>{paragraph}</motion.p>)}</div>
            {revealed === paragraphs.length && <motion.div className="day-five-letter-signature" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><span>Con amor,</span><strong>Tu persona favorita <b>♥</b></strong><button type="button" onClick={restart}>Ver otra vez</button></motion.div>}
          </article>
        </div>
        {showHint && <div className="day-five-scroll-chevron">⌄</div>}
      </motion.section>}
      {paused && <div className="day-five-paused-overlay"><span>PAUSADO</span><button type="button" onClick={() => setPaused(false)}><Play size={16} /> Continuar</button></div>}
    </main>
  )
}
