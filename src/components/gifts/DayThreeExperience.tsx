import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { AnalyticsMetadata, GiftKey, TrackedEvent } from '../../services/analytics'
import './DayThreeExperience.css'

interface Props {
  onClose: () => void
  onTrack: (eventName: TrackedEvent, dayId?: number, metadata?: AnalyticsMetadata, explicitGiftKey?: GiftKey) => void
}
type Step = 'gift' | 'note' | 'animation' | 'complete'
const GIFT_KEY: GiftKey = 'day_03'
const ANIMATION_SECONDS = 48
const FRAME_INTERVAL_MS = 50
const COLS = 120
const ROWS = 44

const FLOWERS = [
  { x: 13, y: 15, size: 0.82, start: 37, kind: 'daisy' },
  { x: 29, y: 11, size: 0.94, start: 38.5, kind: 'daisy' },
  { x: 45, y: 8, size: 1.02, start: 40, kind: 'rose' },
  { x: 60, y: 12, size: 1.14, start: 36, kind: 'rose' },
  { x: 76, y: 9, size: 1.02, start: 41, kind: 'daisy' },
  { x: 92, y: 13, size: 0.94, start: 39.5, kind: 'daisy' },
  { x: 107, y: 17, size: 0.78, start: 42, kind: 'daisy' },
] as const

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
const HEART = ['..##...##..', '.####.####.', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....']

function makeTargetPoints() {
  const points: Array<{ x: number; y: number }> = []
  const addWord = (word: string, y: number) => {
    const width = word.length * 12 - 2
    let x = Math.floor((COLS - width) / 2)
    for (const char of word) {
      if (char === ' ') { x += 8; continue }
      const pattern = LETTERS[char]
      if (!pattern) continue
      pattern.forEach((row, rowIndex) => {
        for (let col = 0; col < row.length; col += 1) {
          if (row[col] === '#') {
            points.push({ x: x + col * 2, y: y + rowIndex })
            points.push({ x: x + col * 2 + 1, y: y + rowIndex })
          }
        }
      })
      x += 12
    }
  }
  addWord('PAULA', 10)
  addWord('TE AMO', 22)
  HEART.forEach((row, rowIndex) => {
    for (let col = 0; col < row.length; col += 1) {
      if (row[col] === '#') {
        const x = Math.floor((COLS - row.length * 2) / 2) + col * 2
        points.push({ x, y: 33 + rowIndex }, { x: x + 1, y: 33 + rowIndex })
      }
    }
  })
  return points
}
const TARGET_POINTS = makeTargetPoints()
const clamp = (value: number) => Math.max(0, Math.min(1, value))
function smooth(start: number, end: number, value: number) {
  const p = clamp((value - start) / (end - start))
  return p * p * (3 - 2 * p)
}

function renderAsciiFrame(time: number) {
  // Se conserva la coreografía original, pero se reproduce en menos tiempo.
  time *= 82 / ANIMATION_SECONDS
  const cells = new Array<string>(COLS * ROWS).fill(' ')
  const colors = new Array<string>(COLS * ROWS).fill('default')
  let ink = 'default'
  const put = (x: number, y: number, glyph: string) => {
    const px = Math.round(x), py = Math.round(y)
    if (px >= 0 && px < COLS && py >= 0 && py < ROWS) {
      const index = py * COLS + px
      cells[index] = glyph
      colors[index] = ink
    }
  }
  const write = (value: string, x: number, y: number) => {
    for (let i = 0; i < value.length; i += 1) put(x + i, y, value[i])
  }
  const centered = (value: string, y: number) => write(value, Math.floor((COLS - value.length) / 2), y)
  const line = (x0: number, y0: number, x1: number, y1: number, glyph = '/') => {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5))
    for (let i = 0; i <= steps; i += 1) {
      const p = i / steps
      put(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, glyph)
    }
  }
  const ellipse = (cx: number, cy: number, rx: number, ry: number, glyph: string, phase = 0) => {
    const steps = Math.max(12, Math.ceil((rx + ry) * 5))
    for (let i = 0; i < steps; i += 1) {
      const angle = (i / steps) * Math.PI * 2 + phase
      put(cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry, glyph)
    }
  }
  const drawLeaf = (x: number, y: number, angle: number, length: number, opened: number) => {
    if (opened <= 0.01) return
    const dx = Math.cos(angle) * length * opened
    const dy = Math.sin(angle) * length * opened * 0.52
    const width = Math.max(1, length * 0.22 * opened)
    const tipX = x + dx, tipY = y + dy
    line(x, y, tipX, tipY, '.')
    line(x + Math.sin(angle) * width, y - Math.cos(angle) * width * 0.5, tipX, tipY, '/')
    line(x - Math.sin(angle) * width, y + Math.cos(angle) * width * 0.5, tipX, tipY, String.fromCharCode(92))
    for (let i = 1; i <= 3; i += 1) {
      const p = i / 4, vx = x + dx * p, vy = y + dy * p
      line(vx, vy, vx + Math.sin(angle) * width * (1 - p), vy - Math.cos(angle) * width * 0.5 * (1 - p), ':')
    }
  }
  const drawPetal = (cx: number, cy: number, angle: number, length: number, width: number, reveal: number, inner: boolean) => {
    if (reveal <= 0.01) return
    const extent = length * reveal, spread = width * reveal
    const cosine = Math.cos(angle), sine = Math.sin(angle)
    for (let step = 0; step <= 12; step += 1) {
      const t = step / 12, along = 0.8 + t * extent
      const petalWidth = Math.sin(t * Math.PI) * spread
      for (const side of [-1, 1]) {
        const localX = along * cosine - side * petalWidth * sine
        const localY = (along * sine + side * petalWidth * cosine) * 0.52
        const glyph = inner ? (step % 3 === 0 ? ':' : '.') : (step === 12 ? '*' : step % 4 === 0 ? '+' : '.')
        put(cx + localX, cy + localY, glyph)
      }
      if (step > 1 && step < 11 && step % 2 === 0) put(cx + along * cosine, cy + along * sine * 0.52, inner ? ':' : '.')
    }
  }
  const drawFlower = (flower: typeof FLOWERS[number], index: number) => {
    ink = flower.kind === 'rose' ? 'rose' : index % 2 === 0 ? 'daisy' : 'pink'
    const bloom = smooth(flower.start, flower.start + 4.2, time)
    if (bloom <= 0.01) return
    const pulse = 1 + Math.sin(time * 1.7 + index * 1.3) * 0.045
    const size = flower.size * pulse, cx = flower.x, cy = flower.y
    for (let petal = 0; petal < 12; petal += 1) {
      drawPetal(cx, cy, (Math.PI * 2 * petal) / 12 - Math.PI / 2, 4.9 * size, 1.45 * size, bloom, false)
    }
    for (let petal = 0; petal < 8; petal += 1) {
      drawPetal(cx, cy, (Math.PI * 2 * petal) / 8 - Math.PI / 2 + 0.18, 3 * size, 0.92 * size, bloom, true)
    }
    ink = 'gold'
    ellipse(cx, cy, 1.65 * size, 1.15 * size, 'o', time * 0.035)
    ellipse(cx, cy, 0.8 * size, 0.55 * size, '.', -time * 0.04)
    put(cx, cy, flower.kind === 'rose' ? '@' : '*')
    put(cx - 1, cy, '+'); put(cx + 1, cy, '+')
    put(cx, cy - 1, '.'); put(cx, cy + 1, '.')
    for (let seed = 0; seed < 8; seed += 1) {
      const angle = seed * Math.PI / 4 + time * 0.025
      put(cx + Math.cos(angle) * 2.2 * size, cy + Math.sin(angle) * 1.35 * size, seed % 2 ? ':' : '.')
    }
  }

  // Cielo, marco y constelaciones.
  ink = 'sky'
  put(1, 1, '+'); put(COLS - 2, 1, '+'); put(1, ROWS - 2, '+'); put(COLS - 2, ROWS - 2, '+')
  for (let x = 2; x < COLS - 2; x += 2) { put(x, 1, '-'); put(x, ROWS - 2, '-') }
  for (let y = 2; y < ROWS - 2; y += 1) { put(1, y, '|'); put(COLS - 2, y, '|') }
  for (let star = 0; star < 116; star += 1) {
    const x = 4 + ((star * 47 + (star % 9) * 13) % (COLS - 8))
    const y = 3 + ((star * 29 + (star % 11) * 5) % 25)
    const blink = Math.sin(time * (0.45 + (star % 5) * 0.12) + star * 1.71)
    put(x, y, blink > 0.72 ? '*' : blink < -0.72 ? '.' : '+')
    if (star % 17 === 0 && blink > 0.55) {
      put(x - 1, y, '.'); put(x + 1, y, '.'); put(x, y - 1, '.'); put(x, y + 1, '.')
    }
  }
  ink = 'constellation'
  const moon = [
    '       .-""""-.',
    '     .' + '  ' + '      .',
    '    /   .  .    |',
    '   |      .     |',
    '    ' + String.fromCharCode(92) + '          /',
    '     .      .',
    '       .----.',
  ]
  ink = 'moon'
  moon.forEach((row, index) => { for (let col = 0; col < row.length; col += 1) if (row[col] !== ' ') put(91 + col, 3 + index, row[col]) })
  ink = 'constellation'
  const constellation = [[14, 7], [20, 5], [25, 9], [31, 6], [36, 11], [42, 8]]
  for (let i = 0; i < constellation.length - 1; i += 1) {
    const [x1, y1] = constellation[i], [x2, y2] = constellation[i + 1]
    line(x1, y1, x2, y2, '.')
  }
  constellation.forEach(([x, y]) => { put(x, y, '*'); put(x - 1, y, '.'); put(x + 1, y, '.') })

  // Nubes, colinas, tierra, hierba, piedras y flores silvestres.
  ink = 'cloud'
  const cloudShift = Math.floor(time * 0.18) % 18
  const clouds = ['       .-~~~~-.', '  .-~~          ~~-.', ' /                  ' + String.fromCharCode(92)]
  clouds.forEach((row, index) => {
    const x = 4 + cloudShift + index * 2
    for (let col = 0; col < row.length; col += 1) if (row[col] !== ' ' && time < 34) put((x + col) % (COLS - 4) + 2, 17 + index, row[col])
  })
  ink = 'ground'
  line(2, 31, 23, 27, '.'); line(23, 27, 42, 31, '.')
  line(75, 31, 95, 26, '.'); line(95, 26, 117, 31, '.')
  for (let x = 3; x < COLS - 3; x += 1) {
    put(x, 38, x % 7 === 0 ? ':' : '_')
    if (x % 2 === 0) put(x, 39, '.')
    if (x % 5 === 0) put(x, 40, ':')
    if (x % 3 === 0) put(x, 41, '.')
  }
  for (let blade = 0; blade < 54; blade += 1) {
    const x = 3 + ((blade * 19) % (COLS - 6)), height = 1 + (blade % 4)
    const sway = Math.sin(time * 0.8 + blade) * 0.7
    line(x, 38, x + sway, 38 - height, blade % 3 === 0 ? '/' : '.')
    if (blade % 4 === 0) put(x + 1, 38 - height, "'")
  }
  for (let rock = 0; rock < 12; rock += 1) {
    const x = 5 + rock * 10
    put(x, 37, rock % 2 ? ':' : '.'); put(x + 1, 37, rock % 3 ? '.' : ':')
    if (rock % 3 === 0) { put(x + 2, 35, '*'); put(x + 1, 36, '|') }
  }

  // Lluvia y semilla que despierta.
  ink = 'rain'
  if (time < 16) for (let drop = 0; drop < 34; drop += 1) {
    const speed = 5 + (drop % 5) * 1.7
    const x = 4 + ((drop * 31 + Math.floor(time * speed)) % (COLS - 8))
    const y = 3 + ((drop * 13 + Math.floor(time * speed * 1.8)) % 33)
    put(x, y, drop % 4 === 0 ? '|' : drop % 3 === 0 ? '/' : '.')
  }
  ink = 'gold'
  if (time < 19) {
    const pulse = 1 + Math.sin(time * 2.1) * 0.35
    put(60, 36, time < 8 ? '.' : '@')
    put(59, 36, time < 8 ? '.' : '('); put(61, 36, time < 8 ? '.' : ')')
    ellipse(60, 37, 2.5 * pulse, 0.8, '.', time * 0.1)
    ellipse(60, 37, 5.5 * pulse, 1.1, ':', -time * 0.08)
  }
  ink = 'leaf'
  const sprout = smooth(13, 25, time)
  if (sprout > 0.01 && time < 29) {
    const top = 36 - sprout * 13
    line(60, 37, 60, top, '|')
    line(60, top + 3, 55, top + 1, '/'); line(60, top + 3, 65, top + 1, String.fromCharCode(92))
    drawLeaf(60, top + 4, -2.7, 7, sprout); drawLeaf(60, top + 6, -0.4, 8, sprout)
    put(60, top, '*'); put(59, top + 1, '.'); put(61, top + 1, '.')
  }

  // Siete tallos independientes con hojas, nervaduras y ramificaciones.
  ink = 'stem'
  const growth = smooth(19, 37, time)
  if (growth > 0.01 && time < 70) FLOWERS.forEach((flower, index) => {
    const baseX = 60 + (index - 3) * 1.3, baseY = 38
    const headX = baseX + (flower.x - baseX) * growth
    const headY = baseY + (flower.y - baseY) * growth
    line(baseX, baseY, headX, headY, index % 2 ? '/' : String.fromCharCode(92))
    const branch = smooth(25 + index * 0.4, 34 + index * 0.4, time)
    const midX = baseX + (headX - baseX) * 0.53, midY = baseY + (headY - baseY) * 0.53
    drawLeaf(midX, midY, index % 2 ? -2.55 : -0.55, 7.5, branch)
    drawLeaf(midX + 1, midY + 3, index % 2 ? -0.35 : -2.8, 6.2, branch)
    if (branch > 0.5) { put(midX, midY + 1, '|'); put(midX + 1, midY + 2, ':') }
  })

  // Capullos y apertura secuencial de las siete flores.
  ink = 'pink'
  FLOWERS.forEach((flower, index) => {
    const bud = smooth(29 + index * 0.45, 36 + index * 0.45, time)
    if (bud > 0.01 && time < flower.start) {
      const x = flower.x, y = flower.y + 1
      put(x, y, '@'); put(x - 1, y, '('); put(x + 1, y, ')')
      line(x, y + 1, x - 2, y - 1, '<'); line(x, y + 1, x + 2, y - 1, '>')
      if (bud > 0.55) { put(x - 2, y - 2, '.'); put(x + 2, y - 2, '.') }
    }
  })
  if (time < 70) FLOWERS.forEach((flower, index) => drawFlower(flower, index))

  // Florero de cristal con borde doble, agua y reflejos.
  if (time >= 48) {
    ink = 'glass'
    const vase = [
      '                 .================================.',
      '                 | .----------------------------. |',
      '                  ' + String.fromCharCode(92) + '                              /',
      '                   ' + String.fromCharCode(92) + '                            /',
      '                    |                          |',
      '                    |  . . . . . . . . . . .  |',
      '                    |  ~~~~~~~~~~~~~~~~~~~~~~  |',
      '                    |  .  .  .  .  .  .  .   |',
      '                     ' + String.fromCharCode(92) + '                        /',
      '                      ' + String.fromCharCode(92) + '                      /',
      '                       ' + String.fromCharCode(92) + '____________________/',
      '                         | . . . . . . . . |',
      '                         .==================.',
    ]
    vase.forEach((row, rowIndex) => {
      for (let col = 0; col < row.length; col += 1) if (row[col] !== ' ') put(27 + col, 29 + rowIndex, row[col])
    })
    for (let i = 0; i < 5; i += 1) {
      put(32, 32 + i, i % 2 ? ':' : '.'); put(63, 32 + i, i % 2 ? '.' : ':')
    }
    put(42, 35, '*'); put(53, 37, '+')
  }

  // Petalos suspendidos y luciernagas.
  if (time >= 47 && time <= 73) {
    ink = 'pink'
    for (let petal = 0; petal < 28; petal += 1) {
      const drift = time * (0.45 + (petal % 4) * 0.13) + petal * 4.7
      const x = 4 + ((petal * 17 + Math.floor(drift * 2)) % (COLS - 8))
      const y = 8 + ((petal * 11 + Math.floor(drift)) % 27)
      const wobble = Math.sin(drift * 1.4)
      put(x + wobble, y, petal % 3 === 0 ? '*' : petal % 2 ? '.' : '+')
      if (petal % 7 === 0) put(x + wobble + 1, y, ':')
    }
    ink = 'firefly'
    for (let fly = 0; fly < 18; fly += 1) {
      const x = 5 + ((fly * 23 + Math.sin(time * 0.8 + fly) * 4 + COLS) % (COLS - 10))
      const y = 8 + ((fly * 7 + Math.cos(time * 0.7 + fly * 2) * 3 + 28) % 25)
      const glow = Math.sin(time * 2.3 + fly * 1.7)
      put(x, y, glow > 0.35 ? '*' : glow < -0.4 ? '.' : '+')
      if (glow > 0.7) { put(x - 1, y, '.'); put(x + 1, y, '.') }
    }
  }

  // Las particulas abandonan el ramo y construyen letras de alta resolucion.
  const morph = smooth(65, 73, time)
  ink = 'text'
  if (morph > 0.001) TARGET_POINTS.forEach((target, index) => {
    const flower = FLOWERS[index % FLOWERS.length]
    const startX = flower.x + ((index * 17) % 15) - 7
    const startY = flower.y + ((index * 11) % 9) - 4
    const x = startX + (target.x - startX) * morph
    const y = startY + (target.y - startY) * morph
    const shimmer = (index + Math.floor(time * 5)) % 7
    put(x, y, morph > 0.82 ? (shimmer === 0 ? '+' : '*') : morph > 0.42 ? (shimmer === 0 ? ':' : '.') : '.')
  })

  ink = 'moon'
  centered('A SMALL GARDEN, MADE FOR YOU', 2)
  if (time < 73) {
    centered(time < 18 ? 'A SEED, A LITTLE RAIN, A NEW BEGINNING' : time < 37 ? 'GROWING SLOWLY, LEAF BY LEAF' : time < 53 ? 'SEVEN FLOWERS, OPENING ONE BY ONE' : 'EVERY LITTLE DETAIL HAS ITS PLACE', 43)
  } else {
    ink = 'text'
    centered('P A U L A', 7)
    centered('T E   A M O', 20)
    const heartRows = [
      '   ***       ***   ', '  *****     *****  ',
      ' ***************** ', '  ***************  ',
      '   *************   ', '    ***********    ',
      '      *******      ', '        ***        ',
      '         *         ',
    ]
    heartRows.forEach((row, index) => centered(row, 30 + index))
    centered('MADE ONE CHARACTER AT A TIME', 42)
  }

  return Array.from({ length: ROWS }, (_, row) => {
    const segments: Array<{ text: string; color: string }> = []
    const start = row * COLS
    let text = ''
    let color = colors[start]
    for (let col = 0; col < COLS; col += 1) {
      const index = start + col
      if (colors[index] !== color) {
        if (text) segments.push({ text, color })
        text = ''
        color = colors[index]
      }
      text += cells[index]
    }
    if (text.trimEnd()) segments.push({ text: text.trimEnd(), color })
    return segments
  })
}

function FlowerAnimation({ onComplete, startedAt }: { onComplete: () => void; startedAt: number }) {
  const [frame, setFrame] = useState(() => renderAsciiFrame(0))
  const completed = useRef(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    let raf = 0, lastPaint = 0, activeSince = startedAt, elapsedBeforePause = 0, disposed = false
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
      if (now - lastPaint >= FRAME_INTERVAL_MS) {
        lastPaint = now
        const elapsed = elapsedNow()
        setFrame(renderAsciiFrame(elapsed))
        if (elapsed >= ANIMATION_SECONDS) { finish(); return }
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
      <pre className="day-three-ascii-art" role="img" aria-label="Jardin nocturno ASCII a color con siete flores, un florero y el mensaje PAULA TE AMO">
        {frame.map((segments, row) => (
          <span className="day-three-ascii-row" key={row}>
            {segments.map((segment, index) => (
              <span className={`day-three-ink-${segment.color}`} key={index}>{segment.text}</span>
            ))}
            {'\\n'}
          </span>
        ))}
      </pre>
      <p className="day-three-animation-caption">A LITTLE GARDEN, CHARACTER BY CHARACTER</p>
    </div>
  )
}

export default function DayThreeExperience({ onClose, onTrack }: Props) {
  const [step, setStep] = useState<Step>('gift')
  const [animationRun, setAnimationRun] = useState(0)
  const animationStartedAt = useRef(0)
  const finishedTracked = useRef(false)
  const track = useCallback((event: TrackedEvent, metadata: AnalyticsMetadata = {}) => {
    onTrack(event, 3, metadata, GIFT_KEY)
  }, [onTrack])

  useEffect(() => { track('day3_intro_view') }, [track])
  const openGift = () => { track('day3_gift_open'); setStep('note') }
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
  const replay = () => { track('day3_replay'); setAnimationRun((current) => current + 1); beginAnimation() }

  return (
    <section className="day-three-experience" aria-live="polite">
      <h2 id="gift-opening-title" className="day-three-sr-only">Un ramo de flores hecho para Paula</h2>
      <AnimatePresence mode="wait">
        {step === 'gift' && (
          <motion.div key="gift" className="day-three-intro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <span className="day-three-eyebrow">DIA TRES / ALGO HECHO POR MI</span>
            <h2>Hay regalos que llevan un poquito más de tiempo</h2>
            <p>Este no viene de una tienda. Lo preparé desde cero, pensando en ti.</p>
            <pre className="day-three-gift-ascii" aria-label="Una caja de regalo dibujada con caracteres ASCII">
{[
'              .----------------.',
'             /                /|',
'            /________________/ |',
'            |       **       | |',
'            |      ****      | |',
'            |       **       | |',
'            |                | /',
'            |________________|/',
'                   ||||',
'                  _||||_',
'                 /______' + String.fromCharCode(92),
].join('\n')}
            </pre>
            <p className="day-three-small-note">Ábrelo cuando quieras descubrir qué preparé.</p>
            <motion.button type="button" className="day-three-button" onClick={openGift} whileTap={{ scale: 0.97 }}>
              Abrir mi regalo <span aria-hidden="true">&lt;3</span>
            </motion.button>
          </motion.div>
        )}
        {step === 'note' && (
          <motion.div key="note" className="day-three-note" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="day-three-note-icon" aria-hidden="true">&lt;3</div>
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
              Ver lo que preparé <span aria-hidden="true">-&gt;</span>
            </motion.button>
          </motion.div>
        )}
        {(step === 'animation' || step === 'complete') && (
          <motion.div key="animation" className="day-three-animation" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <span className="day-three-eyebrow">UNA ANIMACION ESCRITA CARACTER POR CARACTER</span>
            <FlowerAnimation key={animationRun} onComplete={finishAnimation} startedAt={animationStartedAt.current} />
            {step === 'complete' && (
              <motion.div className="day-three-finish" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p>Para ti, Paula. &lt;3</p>
                <div className="day-three-finish-actions">
                  <button type="button" className="day-three-secondary-button" onClick={replay}>REPETIR</button>
                  <button type="button" className="day-three-button" onClick={onClose}>
                    Volver a mis regalos <span aria-hidden="true">&lt;3</span>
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
