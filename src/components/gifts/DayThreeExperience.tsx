import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Heart, RotateCcw } from 'lucide-react'

import type { AnalyticsMetadata, GiftKey, TrackedEvent } from '../../services/analytics'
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
const COLS = 76
const ROWS = 28
const FLOWERS = [
  { x: 15, y: 10 }, { x: 24, y: 7 }, { x: 33, y: 5 },
  { x: 42, y: 7 }, { x: 51, y: 10 }, { x: 28, y: 13 },
  { x: 46, y: 13 },
]
const LETTERS: Record<string, string[]> = {
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
}
const HEART = [
  '..##...##..',
  '.####.####.',
  '###########',
  '.#########.',
  '..#######..',
  '...#####...',
  '....###....',
  '.....#.....',
]

function makeTargetPoints() {
  const points: Array<{ x: number; y: number }> = []
  const addWord = (word: string, y: number) => {
    const width = word.length * 6 - 1
    let x = Math.floor((COLS - width) / 2)
    for (const char of word) {
      if (char === ' ') {
        x += 4
        continue
      }
      const pattern = LETTERS[char]
      if (!pattern) continue
      pattern.forEach((line, row) => {
        for (let col = 0; col < line.length; col += 1) {
          if (line[col] === '#') points.push({ x: x + col, y: y + row })
        }
      })
      x += 6
    }
  }
  addWord('PAULA', 6)
  addWord('TE AMO', 15)
  HEART.forEach((line, row) => {
    for (let col = 0; col < line.length; col += 1) {
      if (line[col] === '#') points.push({ x: Math.floor((COLS - line.length) / 2) + col, y: 22 + row })
    }
  })
  return points
}

const TARGET_POINTS = makeTargetPoints()

function renderAsciiFrame(time: number) {
  const grid = Array.from({ length: ROWS }, () => Array<string>(COLS).fill(' '))
  const put = (x: number, y: number, char: string) => {
    const px = Math.round(x)
    const py = Math.round(y)
    if (px >= 0 && px < COLS && py >= 0 && py < ROWS) grid[py][px] = char
  }
  const line = (x0: number, y0: number, x1: number, y1: number, char: string) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
    for (let i = 0; i <= steps; i += 1) {
      const p = i / steps
      put(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, char)
    }
  }
  const text = (value: string, y: number) => {
    const x = Math.floor((COLS - value.length) / 2)
    for (let i = 0; i < value.length; i += 1) put(x + i, y, value[i])
  }
  const clamp = (value: number) => Math.max(0, Math.min(1, value))
  const smooth = (a: number, b: number, value: number) => {
    const p = clamp((value - a) / (b - a))
    return p * p * (3 - 2 * p)
  }

  // Cielo: estrellas y lluvia hechas solo con caracteres ASCII.
  for (let i = 0; i < 38; i += 1) {
    const x = (i * 37 + (i % 5) * 11) % COLS
    const y = (i * 17 + (i % 7) * 3) % 17
    const blink = Math.sin(time * 1.4 + i * 2.3)
    put(x, y, blink > 0.45 ? '*' : blink < -0.55 ? '.' : '+')
  }
  const rain = 1 - smooth(3.1, 5.1, time)
  if (rain > 0.01) {
    for (let i = 0; i < 13; i += 1) {
      const x = (i * 19 + Math.floor(time * (5 + (i % 4)))) % COLS
      const y = (i * 7 + Math.floor(time * (8 + (i % 3)))) % 22
      put(x, y, '/')
    }
  }
  text('A LITTLE GARDEN, MADE FOR YOU', 1)

  const growth = smooth(4, 9, time)
  const flowerFade = 1 - smooth(17.3, 20.7, time)
  if (time < 21.1) {
    // Tallos y hojas.
    FLOWERS.forEach((flower, index) => {
      const baseX = 38 + (index - 3) * 2
      const baseY = 23
      const headY = flower.y + 2
      const currentY = baseY + (headY - baseY) * growth
      const currentX = baseX + (flower.x - baseX) * growth
      line(baseX, baseY, currentX, currentY, index % 2 ? '/' : '\\')
      if (growth > 0.35) {
        const leafY = Math.round(baseY - (baseY - headY) * 0.45)
        put(baseX + Math.round((flower.x - baseX) * 0.45) - 1, leafY, '<')
        put(baseX + Math.round((flower.x - baseX) * 0.62) + 1, leafY - 2, '>')
      }
    })

    // Siete flores construidas con puntos, asteriscos y signos ASCII.
    const reveal = smooth(7.8, 10.8, time) * flowerFade
    if (reveal > 0.01) {
      FLOWERS.forEach((flower, index) => {
        const pulse = Math.sin(time * 2 + index) > 0.55 ? '*' : '+'
        const x = flower.x
        const y = flower.y
        const petals = [
          [0, -2, '.'], [-2, -1, '*'], [2, -1, '*'],
          [-2, 1, '.'], [2, 1, '.'], [0, 2, '*'],
          [-1, -2, '+'], [1, -2, '+'],
        ]
        petals.forEach(([dx, dy, glyph]) => put(x + Number(dx), y + Number(dy), reveal > 0.8 ? String(glyph) : '.'))
        put(x, y, index === 2 ? '@' : pulse)
        put(x - 1, y, 'o')
        put(x + 1, y, 'o')
      })
    }

    // Florero ASCII.
    const vase = smooth(10, 12, time) * flowerFade
    if (vase > 0.01) {
      const rows = [
        '       .----------------.',
        '        \\              /',
        '         \\            /',
        '          |          |',
        '          |   <3     |',
        '           \\        /',
        '            \\______/',
      ]
      rows.forEach((row, index) => {
        for (let col = 0; col < row.length; col += 1) {
          const char = row[col]
          if (char !== ' ') put(27 + col, 17 + index, char === '<' || char === '3' ? '*' : char)
        }
      })
    }
    // Petalos sueltos.
    for (let i = 0; i < 9; i += 1) {
      const drift = (time * (2 + (i % 3)) + i * 9) % 30
      put((i * 13 + Math.floor(drift / 2)) % COLS, 20 - Math.floor(drift / 2), i % 2 ? '.' : '*')
    }
  }

  // Las flores se convierten en caracteres que forman el mensaje.
  const morph = smooth(17.4, 21.3, time)
  if (morph > 0 && time < 21.5) {
    TARGET_POINTS.forEach((target, index) => {
      const source = FLOWERS[index % FLOWERS.length]
      const offsetX = ((index * 7) % 9) - 4
      const offsetY = ((index * 5) % 7) - 3
      const startX = source.x + offsetX
      const startY = source.y + offsetY
      const x = startX + (target.x - startX) * morph
      const y = startY + (target.y - startY) * morph
      put(x, y, morph > 0.72 ? '*' : morph > 0.35 ? '+' : '.')
    })
  }

  if (time >= 21.3) {
    // El mensaje final permanece legible y completamente ASCII.
    const reveal = smooth(21.3, 23.2, time)
    if (reveal > 0) {
      text('PAULA', 9)
      text('TE AMO', 18)
      const heartRows = ['  **   **  ', '**** ****', '*********', ' ******* ', '  *****  ', '   ***   ', '    *    ']
      heartRows.forEach((row, index) => {
        const x = Math.floor((COLS - row.length) / 2)
        for (let col = 0; col < row.length; col += 1) {
          if (row[col] !== ' ') put(x + col, 20 + index, row[col])
        }
      })
    }
  }

  // Suelo y marco discreto.
  if (time < 21.3) {
    for (let x = 3; x < COLS - 3; x += 1) put(x, 25, '_')
    put(2, 25, '/')
    put(COLS - 3, 25, '\\')
  }
  text(time < 17.4 ? 'EVERY FLOWER STARTS SOMEWHERE' : 'MADE WITH TIME, CODE AND LOVE', 27)

  return grid.map((row) => row.join('')).join('\n')
}

function FlowerAnimation({
  onComplete,
  startedAt,
}: {
  onComplete: () => void
  startedAt: number
}) {
  const reduceMotion = useReducedMotion()
  const [frame, setFrame] = useState(() => renderAsciiFrame(0))
  const completed = useRef(false)

  useEffect(() => {
    let raf = 0
    let lastPaint = 0
    let activeSince = startedAt
    let elapsedBeforePause = 0
    let disposed = false

    const elapsedNow = () => elapsedBeforePause + (performance.now() - activeSince) / 1000
    const finish = () => {
      if (completed.current) return
      completed.current = true
      setFrame(renderAsciiFrame(ANIMATION_SECONDS))
      onComplete()
    }

    if (reduceMotion) {
      setFrame(renderAsciiFrame(ANIMATION_SECONDS))
      finish()
      return
    }

    const tick = (now: number) => {
      if (disposed || document.hidden) return
      if (now - lastPaint >= 100) {
        lastPaint = now
        const elapsed = elapsedNow()
        setFrame(renderAsciiFrame(elapsed))
        if (elapsed >= ANIMATION_SECONDS) {
          finish()
          return
        }
      }
      raf = window.requestAnimationFrame(tick)
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        elapsedBeforePause = elapsedNow()
        window.cancelAnimationFrame(raf)
      } else {
        activeSince = performance.now()
        lastPaint = 0
        raf = window.requestAnimationFrame(tick)
      }
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    raf = window.requestAnimationFrame(tick)
    return () => {
      disposed = true
      window.cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [onComplete, reduceMotion, startedAt])

  return (
    <div className="day-three-ascii-shell">
      <pre
        className="day-three-ascii-art"
        role="img"
        aria-label="Animacion ASCII de un ramo de siete flores que se transforma en el mensaje PAULA TE AMO"
      >
        {frame}
      </pre>
      <p className="day-three-animation-caption">UN DETALLE, CARACTER POR CARACTER...</p>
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
    const durationSeconds = Math.round((performance.now() - animationStartedAt.current) / 1000)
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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <span className="day-three-eyebrow">DIA TRES / ALGO HECHO POR MI</span>
            <h2>Hay regalos que llevan un poquito más de tiempo</h2>
            <p>Este no viene de una tienda. Lo preparé desde cero, pensando en ti.</p>
            <pre className="day-three-gift-ascii" aria-label="Una caja de regalo dibujada con caracteres ASCII">
{String.raw`              .----------------.
             /                /|
            /________________/ |
            |       **       | |
            |      ****      | |
            |       **       | |
            |                | /
            |________________|/
                   ||||
                  _||||_
                 /______\\`}
            </pre>
            <p className="day-three-small-note">Ábrelo cuando quieras descubrir qué preparé.</p>
            <motion.button type="button" className="day-three-button" onClick={openGift} whileTap={{ scale: 0.97 }}>
              Abrir mi regalo <Heart size={16} fill="currentColor" />
            </motion.button>
          </motion.div>
        )}

        {step === 'note' && (
          <motion.div
            key="note"
            className="day-three-note"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <div className="day-three-note-icon"><Heart size={25} fill="currentColor" /></div>
            <span className="day-three-eyebrow">ANTES DE VERLO</span>
            <h2>Quiero contarte algo</h2>
            <p>
              Esto no es un video que encontré o descargué. Es una animación
              hecha por mí, escrita línea por línea mediante código. Cada flor,
              cada movimiento y cada pequeño detalle fueron pensados y
              construidos desde cero para ti.
            </p>
            <p>
              Me tomó muchas horas imaginarla, programarla, probarla,
              equivocarme y corregirla hasta que se acercara a lo que quería
              regalarte. No te lo digo para que tengas que reaccionar de una
              manera determinada, sino porque me gustaría que al verla puedas
              valorar el trabajo, la paciencia y el cariño que puse en hacer
              algo que no se puede comprar y que existe porque quise crearlo
              para ti.
            </p>
            <motion.button type="button" className="day-three-button" onClick={beginAnimation} whileTap={{ scale: 0.97 }}>
              Ver lo que prepare <ArrowRight size={17} />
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
            <span className="day-three-eyebrow">UNA ANIMACION ESCRITA CARACTER POR CARACTER</span>
            <FlowerAnimation
              key={animationRun}
              onComplete={finishAnimation}
              startedAt={animationStartedAt.current}
            />
            {step === 'complete' && (
              <motion.div className="day-three-finish" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p>Para ti, Paula. &lt;3</p>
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
