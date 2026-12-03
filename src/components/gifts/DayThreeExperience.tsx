import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Heart, RotateCcw, Sparkles } from 'lucide-react'

import type { AnalyticsMetadata, GiftKey, TrackedEvent } from '../../services/analytics'
import DayThreeCodePanel from './DayThreeCodePanel'
import './DayThreeExperience.css'

interface Props {
  onClose: () => void
  onTrack: (
    eventName: TrackedEvent,
    dayId?: number,
    metadata?: AnalyticsMetadata,
    explicitGiftKey?: GiftKey,
  ) => void
}

type Step = 'gift' | 'note' | 'animation' | 'complete'

const GIFT_KEY: GiftKey = 'day_03'
const ANIMATION_SECONDS = 30

function FlowerAnimation({ onComplete, startedAt }: { onComplete: () => void; startedAt: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const width = 800
    const height = 600
    const flowers = [
      { x: 265, y: 235, color: '#f3a4bc', size: 24 },
      { x: 345, y: 180, color: '#e56d91', size: 27 },
      { x: 430, y: 145, color: '#d84c68', size: 34 },
      { x: 510, y: 190, color: '#e9a0b4', size: 25 },
      { x: 570, y: 255, color: '#d98aab', size: 23 },
      { x: 365, y: 285, color: '#e8b875', size: 21 },
      { x: 475, y: 285, color: '#d77c9e', size: 22 },
    ]

    let start = 0
    let completed = false
    let raf = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let scale = 1
    let logicalHeight = height

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      scale = rect.width / width
      logicalHeight = rect.height / (scale || 1)
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      context.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0)
    }

    const offscreen = document.createElement('canvas')
    offscreen.width = width
    offscreen.height = height
    const targetContext = offscreen.getContext('2d')
    const targets: Array<{ x: number; y: number }> = []

    if (targetContext) {
      targetContext.fillStyle = '#fff'
      targetContext.textAlign = 'center'
      targetContext.textBaseline = 'middle'
      targetContext.font = 'bold 112px Georgia, serif'
      targetContext.fillText('PAULA', 400, 235)
      targetContext.font = 'bold 54px Georgia, serif'
      targetContext.fillText('TE AMO', 400, 335)
      const pixels = targetContext.getImageData(0, 0, width, height).data
      for (let y = 0; y < height; y += 7) {
        for (let x = 0; x < width; x += 7) {
          if (pixels[(y * width + x) * 4 + 3] > 100) targets.push({ x, y })
        }
      }
    }

    for (let i = 0; i < 210; i++) {
      const angle = (Math.PI * 2 * i) / 210
      const heartX = 400 + 78 * Math.pow(Math.sin(angle), 3)
      const heartY = 445 - (
        13 * Math.cos(angle) -
        5 * Math.cos(2 * angle) -
        2 * Math.cos(3 * angle) -
        Math.cos(4 * angle)
      ) * 5
      targets.push({ x: heartX, y: heartY })
    }

    let seed = 31
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280
      return seed / 233280
    }

    const particles = Array.from({ length: Math.max(500, targets.length) }, (_, index) => {
      const flower = flowers[index % flowers.length]
      const angle = random() * Math.PI * 2
      const radius = random() * flower.size * 1.8
      return {
        x: flower.x + Math.cos(angle) * radius,
        y: flower.y + Math.sin(angle) * radius,
        target: targets[index % Math.max(1, targets.length)] ?? { x: 400, y: 300 },
        color: flower.color,
        glyph: ['.', ':', '*', '+', 'o'][index % 5],
        drift: random() * Math.PI * 2,
      }
    })

    const drawText = (
      text: string,
      x: number,
      y: number,
      color: string,
      font: string,
      alpha = 1,
    ) => {
      context.save()
      context.globalAlpha = alpha
      context.textAlign = 'center'
      context.font = font
      context.fillStyle = color
      context.shadowColor = color
      context.shadowBlur = 15
      context.fillText(text, x, y)
      context.restore()
    }

    const draw = (timestamp: number) => {
      if (!start) start = timestamp
      const elapsed = reduceMotion ? ANIMATION_SECONDS : (timestamp - start) / 1000
      const t = Math.min(elapsed, ANIMATION_SECONDS)

      context.clearRect(0, 0, width, logicalHeight)
      const gradient = context.createLinearGradient(0, 0, width, height)
      gradient.addColorStop(0, '#111322')
      gradient.addColorStop(0.55, '#21172b')
      gradient.addColorStop(1, '#321b32')
      context.fillStyle = gradient
      context.fillRect(0, 0, width, logicalHeight)

      // Cielo nocturno y estrellas.
      for (let i = 0; i < 75; i++) {
        const x = (i * 137.5) % width
        const y = (i * 79.3) % 390
        const twinkle = 0.25 + (Math.sin(timestamp / 650 + i) + 1) * 0.3
        context.globalAlpha = twinkle
        context.fillStyle = i % 5 === 0 ? '#f4c9d7' : '#e8d9ee'
        context.fillText(i % 7 === 0 ? '+' : '.', x, y)
      }
      context.globalAlpha = 1

      // Semilla: el comienzo de algo pequeño.
      if (t < 4) {
        const pulse = 1 + Math.sin(timestamp / 250) * 0.15
        drawText('·', 400, 455, '#e9b8a5', `${24 * pulse}px monospace`)
        drawText('un detalle empieza aquí', 400, 515, '#bda5b8', '16px monospace', t / 4)
      }

      // Tallos que van creciendo.
      if (t >= 4 && t < 21) {
        const stemProgress = Math.min(1, (t - 4) / 5)
        context.save()
        context.strokeStyle = '#789b79'
        context.lineWidth = 3
        context.shadowColor = '#9bc58d'
        context.shadowBlur = 8
        flowers.forEach((flower, index) => {
          const baseX = 400 + (index - 3) * 8
          const baseY = 435
          const endY = flower.y + 14
          const currentY = baseY - (baseY - endY) * stemProgress
          context.beginPath()
          context.moveTo(baseX, baseY)
          context.quadraticCurveTo(baseX + (flower.x - baseX) * 0.45, 330, flower.x, currentY)
          context.stroke()
          if (stemProgress > 0.55) {
            context.fillStyle = '#8daf82'
            context.font = '20px monospace'
            context.fillText('>', baseX + (flower.x - baseX) * 0.42, 355 + index * 2)
          }
        })
        context.restore()
      }

      // Florero.
      if (t >= 10 && t < 21) {
        const vaseAlpha = Math.min(1, (t - 10) / 2)
        context.save()
        context.globalAlpha = vaseAlpha
        context.strokeStyle = '#d8b6c6'
        context.lineWidth = 3
        context.shadowColor = '#d89ab8'
        context.shadowBlur = 12
        context.beginPath()
        context.moveTo(345, 430)
        context.lineTo(365, 535)
        context.quadraticCurveTo(400, 555, 435, 535)
        context.lineTo(455, 430)
        context.stroke()
        context.beginPath()
        context.moveTo(345, 430)
        context.quadraticCurveTo(400, 445, 455, 430)
        context.stroke()
        drawText('♡', 400, 495, '#e5b8cb', '27px Georgia, serif', vaseAlpha)
        context.restore()
      }

      // Siete flores formadas con caracteres.
      if (t >= 8 && t < 21) {
        const bloom = Math.min(1, (t - 8) / 3)
        flowers.forEach((flower, index) => {
          const reveal = Math.max(0, Math.min(1, (t - 8 - index * 0.16) / 1.4))
          if (reveal <= 0) return
          context.save()
          context.globalAlpha = reveal * (t > 17 ? Math.max(0, 1 - (t - 17) / 4) : 1)
          context.textAlign = 'center'
          context.textBaseline = 'middle'
          context.font = 'bold 19px monospace'
          context.fillStyle = flower.color
          context.shadowColor = flower.color
          context.shadowBlur = 16
          for (let petal = 0; petal < 12; petal++) {
            const angle = (Math.PI * 2 * petal) / 12
            const px = flower.x + Math.cos(angle) * flower.size * bloom
            const py = flower.y + Math.sin(angle) * flower.size * bloom
            context.fillText(petal % 3 === 0 ? '*' : '+', px, py)
          }
          context.fillStyle = '#f5d69b'
          context.fillText('o', flower.x, flower.y)
          context.restore()
        })
      }

      // El ramo se convierte en partículas y dibuja su mensaje.
      if (t >= 17) {
        const morph = Math.min(1, (t - 17) / 4)
        const eased = morph * morph * (3 - 2 * morph)
        particles.forEach((particle) => {
          const wave = Math.sin(timestamp / 250 + particle.drift) * (1 - eased) * 13
          const x = particle.x + (particle.target.x - particle.x) * eased
          const y = particle.y + (particle.target.y - particle.y) * eased + wave
          context.globalAlpha = Math.min(1, 0.2 + morph * 0.8)
          context.fillStyle = particle.color
          context.font = '15px monospace'
          context.fillText(particle.glyph, x, y)
        })
        context.globalAlpha = 1
      }

      if (t >= 21) {
        const reveal = Math.min(1, (t - 21) / 2)
        drawText('PAULA', 400, 235, '#f7c7d7', 'italic bold 82px Georgia, serif', reveal)
        drawText('TE AMO', 400, 335, '#f4d5df', 'bold 43px Georgia, serif', reveal)
        drawText('♡', 400, 470, '#ed9eb9', '105px Georgia, serif', reveal)
        drawText('para ti, que iluminas todas mis noches', 400, 550, '#cdb4c8', '15px monospace', reveal)
      }

      if (t >= ANIMATION_SECONDS && !completed) {
        completed = true
        onComplete()
      }

      if (t < ANIMATION_SECONDS) {
        raf = window.requestAnimationFrame(draw)
      }
    }

    resize()
    window.addEventListener('resize', resize)
    raf = window.requestAnimationFrame(draw)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [onComplete, reduceMotion])

  return (
    <div className="day-three-canvas-wrap">
      <canvas
        ref={canvasRef}
        className="day-three-canvas"
        role="img"
        aria-label="Animación de un ramo de siete flores que se transforma en el mensaje PAULA, TE AMO"
      />
      <DayThreeCodePanel startedAt={startedAt} />
    </div>
  )
}

export default function DayThreeExperience({ onClose, onTrack }: Props) {
  const [step, setStep] = useState<Step>('gift')
  const [animationRun, setAnimationRun] = useState(0)
  const animationStartedAt = useRef(0)
  const finishedTracked = useRef(false)

  const track = useCallback(
    (event: TrackedEvent, metadata: AnalyticsMetadata = {}) => {
      onTrack(event, 3, metadata, GIFT_KEY)
    },
    [onTrack],
  )

  useEffect(() => {
    track('day3_intro_view')
  }, [track])

  const openGift = () => {
    track('day3_gift_open')
    setStep('note')
  }

  const beginAnimation = () => {
    animationStartedAt.current = performance.now()
    finishedTracked.current = false
    track('day3_animation_start')
    setStep('animation')
  }

  const finishAnimation = useCallback(() => {
    if (finishedTracked.current) return
    finishedTracked.current = true
    const durationSeconds = Math.round(
      (performance.now() - animationStartedAt.current) / 1000,
    )
    track('day3_animation_complete', { durationSeconds })
    setStep('complete')
  }, [track])

  const replay = () => {
    track('day3_replay')
    setAnimationRun((current) => current + 1)
    beginAnimation()
  }

  return (
    <section className="day-three-experience" aria-live="polite">
      <h2 id="gift-opening-title" className="day-three-sr-only">Un ramo de flores hecho para Paula</h2>
      <AnimatePresence mode="wait">
        {step === 'gift' && (
          <motion.div
            key="gift"
            className="day-three-intro"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
          >
            <span className="day-three-eyebrow">DÍA TRES · ALGO HECHO POR MÍ</span>
            <h2>Hay regalos que llevan un poquito más de tiempo</h2>
            <p>Este no viene de una tienda. Lo preparé desde cero, pensando en ti.</p>

            <div className="day-three-gift-stage" aria-hidden="true">
              <div className="day-three-gift-glow" />
              <div className="day-three-gift">
                <div className="day-three-gift-shadow" />
                <div className="day-three-gift-box">
                  <span className="day-three-gift-ribbon" />
                  <span className="day-three-gift-heart">♡</span>
                </div>
                <div className="day-three-gift-lid">
                  <span />
                </div>
                <div className="day-three-gift-bow">
                  <i />
                  <i />
                  <b />
                </div>
              </div>
              <Sparkles className="day-three-sparkle sparkle-a" size={22} />
              <Sparkles className="day-three-sparkle sparkle-b" size={17} />
            </div>

            <p className="day-three-small-note">Ábrelo cuando quieras descubrir qué preparé.</p>
            <motion.button
              type="button"
              className="day-three-button"
              onClick={openGift}
              whileTap={{ scale: 0.97 }}
            >
              Abrir mi regalo <Heart size={16} fill="currentColor" />
            </motion.button>
          </motion.div>
        )}

        {step === 'note' && (
          <motion.div
            key="note"
            className="day-three-note"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <div className="day-three-note-icon"><Heart size={25} fill="currentColor" /></div>
            <span className="day-three-eyebrow">ANTES DE VERLO</span>
            <h2>Quiero contarte algo</h2>
            <p>
              Este regalito es un poquito diferente. No fue algo que simplemente
              escogí y compré: tuve que imaginarlo, diseñarlo, escribir bastante
              código, probar, equivocarme, corregir y volver a empezar varias
              veces hasta conseguir que se pareciera a lo que tenía en la cabeza.
            </p>
            <p>
              Me tomó muchas horas y bastante paciencia hacerlo funcionar.
              Quería regalarte algo que no se pudiera comprar, algo que naciera
              de mis ideas y que pudiera construir pensando en ti. Ojalá, cuando
              lo veas, puedas notar un poquito de todo el tiempo y el cariño
              que hay detrás.
            </p>
            <motion.button
              type="button"
              className="day-three-button"
              onClick={beginAnimation}
              whileTap={{ scale: 0.97 }}
            >
              Ver lo que preparé <ArrowRight size={17} />
            </motion.button>
          </motion.div>
        )}

        {(step === 'animation' || step === 'complete') && (
          <motion.div
            key="animation"
            className="day-three-animation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <span className="day-three-eyebrow">UN RAMITO HECHO DE CÓDIGO Y CARIÑO</span>
            <FlowerAnimation
              key={animationRun}
              onComplete={finishAnimation}
              startedAt={animationStartedAt.current}
            />
            {step === 'animation' ? (
              <p className="day-three-animation-caption">Un detalle, carácter por carácter…</p>
            ) : (
              <motion.div
                className="day-three-finish"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <p>Para ti, Paula. ❤️</p>
                <div className="day-three-finish-actions">
                  <button type="button" className="day-three-secondary-button" onClick={replay}>
                    <RotateCcw size={15} /> Ver otra vez
                  </button>
                  <button type="button" className="day-three-button" onClick={onClose}>
                    Volver a mis regalos <Heart size={15} fill="currentColor" />
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
