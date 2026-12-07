export interface FallingLeavesOptions {
  canvas: HTMLCanvasElement
  name: string
  reducedMotion?: boolean
  onNameFormed: () => void
}

interface FallingLeaf {
  x: number; y: number; vx: number; vy: number; rotation: number
  spin: number; phase: number; size: number; color: string
  delay: number; state: 'oculta' | 'desprendida' | 'caída' | 'desvanecida' | 'formando'
  age: number; landedAt?: number; targetX: number; targetY: number; targetAt: number
}

const COLORS = ['#f4a259', '#d1495b', '#edae49', '#f7c879', '#b85c55']
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const easeOut = (t: number) => 1 - (1 - clamp(t, 0, 1)) ** 3

export class FallingLeavesEngine {
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly name: string
  private readonly reducedMotion: boolean
  private readonly onNameFormed: () => void
  private readonly leaves: FallingLeaf[] = []
  private targets: { x: number; y: number }[] = []
  private width = 1
  private height = 1
  private dpr = 1
  private elapsed = 0
  private lastTime = 0
  private raf = 0
  private paused = false
  private completed = false
  private destroyed = false
  private randomSeed = 602612
  private readonly frame = (time: number) => this.tick(time)

  constructor(options: FallingLeavesOptions) {
    const ctx = options.canvas.getContext('2d')
    if (!ctx) throw new Error('No fue posible inicializar la lluvia de hojas.')
    this.canvas = options.canvas
    this.ctx = ctx
    this.name = options.name.trim() || '♡'
    this.reducedMotion = Boolean(options.reducedMotion)
    this.onNameFormed = options.onNameFormed
    this.resize()
    void this.prepareTargets()
    this.createLeaves()
    this.start()
  }

  private random() {
    this.randomSeed = (Math.imul(this.randomSeed, 1664525) + 1013904223) >>> 0
    return this.randomSeed / 4294967296
  }

  private createLeaves() {
    const total = this.reducedMotion ? 54 : 132
    for (let i = 0; i < total; i += 1) {
      const target = this.targets[i % Math.max(1, this.targets.length)]
      this.leaves.push({
        x: this.width * (0.3 + this.random() * 0.4),
        y: this.height * (0.48 + this.random() * 0.16),
        vx: (this.random() - 0.5) * 26,
        vy: 34 + this.random() * 68,
        rotation: this.random() * Math.PI * 2,
        spin: (this.random() - 0.5) * 2.4,
        phase: this.random() * Math.PI * 2,
        size: 5 + this.random() * 7,
        color: COLORS[Math.floor(this.random() * COLORS.length)],
        delay: this.random() * 4.6,
        state: 'oculta',
        age: 0,
        targetX: target?.x ?? this.width * 0.5,
        targetY: target?.y ?? this.height * 0.84,
        targetAt: 6.4 + this.random() * 1.8,
      })
    }
  }

  private async prepareTargets() {
    try {
      await document.fonts.ready
      if (this.destroyed) return
      const offscreen = document.createElement('canvas')
      const ctx = offscreen.getContext('2d', { willReadFrequently: true })
      if (!ctx) return
      const mobile = this.width < 520
      const maxWidth = this.width * (mobile ? 0.9 : 0.72)
      let fontSize = Math.min(mobile ? 54 : 82, this.width * (mobile ? 0.145 : 0.12))
      ctx.font = `${fontSize}px "Pinyon Script", cursive`
      while (ctx.measureText(this.name).width > maxWidth && fontSize > 20) {
        fontSize -= 2
        ctx.font = `${fontSize}px "Pinyon Script", cursive`
      }
      const textWidth = Math.ceil(Math.min(maxWidth, ctx.measureText(this.name).width + 32))
      const textHeight = Math.ceil(fontSize * 1.65)
      offscreen.width = textWidth
      offscreen.height = textHeight
      ctx.font = `${fontSize}px "Pinyon Script", cursive`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#fff'
      ctx.fillText(this.name, textWidth / 2, textHeight / 2, textWidth - 8)
      const pixels = ctx.getImageData(0, 0, textWidth, textHeight).data
      const step = this.reducedMotion ? 8 : 5
      const found: { x: number; y: number }[] = []
      for (let y = 0; y < textHeight; y += step) {
        for (let x = 0; x < textWidth; x += step) {
          if (pixels[(y * textWidth + x) * 4 + 3] > 100) {
            found.push({
              x: this.width * 0.5 - textWidth * 0.5 + x,
              y: this.height * 0.82 - textHeight * 0.5 + y,
            })
          }
        }
      }
      if (found.length) {
        const stride = Math.max(1, Math.ceil(found.length / this.leaves.length))
        this.targets = found.filter((_, index) => index % stride === 0)
        this.leaves.forEach((leaf, index) => {
          const target = this.targets[index % this.targets.length]
          leaf.targetX = target.x
          leaf.targetY = target.y
        })
      }
    } catch {
      // Si la fuente o el muestreo falla, la lluvia continúa y dibuja un corazón como cierre visual.
      this.targets = []
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect()
    this.width = Math.max(1, rect.width)
    this.height = Math.max(1, rect.height)
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    this.canvas.width = Math.round(this.width * this.dpr)
    this.canvas.height = Math.round(this.height * this.dpr)
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    if (this.elapsed < 6.4) void this.prepareTargets()
  }

  setPaused(value: boolean) {
    this.paused = value
    if (value) {
      cancelAnimationFrame(this.raf)
      this.raf = 0
      this.lastTime = 0
    } else this.start()
  }

  start() {
    if (this.raf || this.paused || this.destroyed) return
    this.lastTime = 0
    this.raf = requestAnimationFrame(this.frame)
  }

  destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.leaves.length = 0
    this.targets.length = 0
  }

  private tick(time: number) {
    this.raf = 0
    if (this.paused || this.destroyed) return
    const dt = this.lastTime ? Math.min((time - this.lastTime) / 1000, 0.033) : 0.016
    this.lastTime = time
    this.elapsed += dt
    const ctx = this.ctx
    ctx.clearRect(0, 0, this.width, this.height)

    for (let i = 0; i < this.leaves.length; i += 1) {
      const leaf = this.leaves[i]
      const local = this.elapsed - leaf.delay
      if (local < 0) continue
      leaf.age += dt
      if (leaf.state === 'oculta') leaf.state = 'desprendida'
      if (leaf.state === 'desprendida' && leaf.age >= 0.18) leaf.state = 'caída'
      if (this.elapsed >= leaf.targetAt && this.targets.length) leaf.state = 'formando'
      if (leaf.state === 'formando') {
        const t = easeOut(Math.min(1, dt * 1.8 + 0.018))
        leaf.x += (leaf.targetX - leaf.x) * t
        leaf.y += (leaf.targetY - leaf.y) * t
        leaf.rotation += (0 - leaf.rotation) * t
      } else {
        if (leaf.state !== 'desprendida') leaf.state = 'caída'
        const wind = this.reducedMotion ? 0 : Math.sin(this.elapsed * 1.25 + leaf.phase) * 22
        leaf.x += (leaf.vx + wind) * dt
        leaf.y += leaf.vy * dt
        leaf.rotation += leaf.spin * dt
        leaf.x += (this.reducedMotion ? 0 : Math.sin(this.elapsed * 2 + leaf.phase) * 5) * dt
        if (leaf.y > this.height * 0.83) {
          leaf.state = 'caída'
          leaf.landedAt ??= this.elapsed
          leaf.y = this.height * 0.83
          leaf.age = Math.max(leaf.age, 0)
        }
        if (leaf.landedAt !== undefined && this.elapsed - leaf.landedAt > 2.4) leaf.state = 'desvanecida'
      }

      let alpha = leaf.state === 'desvanecida' ? clamp(1 - ((this.elapsed - (leaf.landedAt ?? this.elapsed)) - 2.4) / 1.2, 0, 1) : 1
      if (leaf.state === 'formando') alpha = 0.96
      if (alpha <= 0) continue
      const flip = this.reducedMotion ? 0.9 : 0.12 + Math.sin(this.elapsed * 3.2 + leaf.phase) * 0.88
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(leaf.x, leaf.y)
      ctx.rotate(leaf.rotation)
      ctx.scale(flip, 1)
      ctx.shadowColor = leaf.color
      ctx.shadowBlur = leaf.state === 'formando' ? 10 : 3
      ctx.fillStyle = leaf.color
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(leaf.size * 0.8, -leaf.size * 1.1, leaf.size * 2.2, -leaf.size, leaf.size * 2.3, 0)
      ctx.bezierCurveTo(leaf.size * 1.8, leaf.size, leaf.size * 0.5, leaf.size, 0, 0)
      ctx.fill()
      ctx.restore()
    }

    if (this.elapsed >= 8.65 && !this.completed) {
      this.completed = true
      this.drawNameGlow(ctx)
      this.onNameFormed()
    } else if (this.elapsed >= 7.7 && this.targets.length) {
      this.drawNameGlow(ctx)
    }
    if (this.elapsed < 9.2) this.raf = requestAnimationFrame(this.frame)
  }

  private drawNameGlow(ctx: CanvasRenderingContext2D) {
    if (!this.targets.length) {
      const x = this.width * 0.5, y = this.height * 0.82
      ctx.save()
      ctx.globalAlpha = 0.85
      ctx.fillStyle = '#f4c77d'
      ctx.shadowColor = '#f4a259'
      ctx.shadowBlur = 18
      ctx.font = '42px Georgia'
      ctx.textAlign = 'center'
      ctx.fillText('♡', x, y)
      ctx.restore()
      return
    }
    ctx.save()
    ctx.globalAlpha = 0.16
    ctx.fillStyle = '#f4c77d'
    ctx.shadowColor = '#f4a259'
    ctx.shadowBlur = 24
    ctx.beginPath()
    for (const point of this.targets) ctx.rect(point.x - 2, point.y - 2, 4, 4)
    ctx.fill()
    ctx.restore()
  }
}
