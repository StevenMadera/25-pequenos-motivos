import { TREE_END_PROGRESS, TREE_START_PROGRESS, getCrossedMemoryThresholds } from './timeline'
import { config } from './config'

type Scene = 1 | 2 | 3 | 4 | 5
type SceneChange = (scene: Scene, progress: number) => void
type ProgressChange = (progress: number) => void
type ThresholdChange = (memoryId: string, index: number, progress: number) => void
type MemorySelect = (memoryId: string, index: number) => void
export type TreeEvent = 'FINAL_READY'
type FinalReady = (event: TreeEvent) => void
type MemoryLeafState = 'oculta' | 'brotando' | 'viva' | 'desprendida' | 'caída' | 'desvanecida'
interface MemoryLeaf { memoryId: string; index: number; branchIndex: number; state: MemoryLeafState; bornAt: number; phase: number; read: boolean; detachedAt?: number }

interface Branch {
  x0: number
  y0: number
  x1: number
  y1: number
  grosor: number
  profundidad: number
  progreso: number
  seed: number
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  kind: number
}

interface Firefly {
  x: number
  y: number
  phase: number
  speed: number
  radius: number
}

const LEAF_COLORS = ['#7bc67e', '#a8e063', '#ff9eb5', '#8fce9a']
const TAU = Math.PI * 2
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const easeOut = (t: number) => 1 - (1 - clamp(t, 0, 1)) ** 3

function mulberry32(seed: number) {
  return () => {
    let value = (seed += 0x6d2b79f5)
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function colorMix(a: string, b: string, amount: number) {
  const parse = (hex: string) => [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ]
  const ca = parse(a)
  const cb = parse(b)
  const t = clamp(amount, 0, 1)
  return `rgb(${Math.round(lerp(ca[0], cb[0], t))}, ${Math.round(lerp(ca[1], cb[1], t))}, ${Math.round(lerp(ca[2], cb[2], t))})`
}

export class TreeCanvas {
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly layer: HTMLCanvasElement
  private readonly layerCtx: CanvasRenderingContext2D
  private readonly onScene: SceneChange
  private readonly onProgress: ProgressChange
  private readonly onThreshold: ThresholdChange
  private readonly onMemorySelect: MemorySelect
  private readonly onFinalReady: FinalReady
  private finalReadySent = false
  private finaleStartedAt = 0
  private readonly reducedMotion: boolean
  private width = 0
  private height = 0
  private dpr = 1
  private scene: Scene = 1
  private progress = 0
  private growth = 0
  private held = false
  private pressPending = false
  private pressStartedAt = 0
  private pressX = 0
  private pressY = 0
  private readonly memoryLeaves: MemoryLeaf[] = []
  private pendingMemoryId: string | null = null
  private readonly readMemoryIds = new Set<string>()
  private growthBonus = 0
  private pointerX = 0.5
  private pointerY = 0.5
  private elapsed = 0
  private lastTime = 0
  private paused = false
  private raf = 0
  private dirtyLayer = true
  private readonly stars: { x: number; y: number; radius: number; phase: number; speed: number }[] = []
  private readonly fireflies: Firefly[] = []
  private readonly particles: Particle[] = []
  private readonly branches: Branch[] = []
  private readonly leaves: { x: number; y: number; angle: number; scale: number; color: number; phase: number; reveal: number; depth: number }[] = []
  private readonly grass: { x: number; height: number; phase: number }[] = []
  private readonly seedRandom = mulberry32(20261206)
  private seedGlow = 0
  private previousProgress = 0
  private readonly onFrame = (time: number) => this.tick(time)

  // Mantener la copa compacta y dejar espacio libre para que las hojas-recuerdo respiren.
  private get treeScale() { return clamp(Math.min(1, this.width / 620, this.height / 1000), 0.62, 0.72) }

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: { onScene: SceneChange; onProgress: ProgressChange; onThreshold: ThresholdChange; onMemorySelect: MemorySelect; onFinalReady: FinalReady; initialProgress?: number; readMemoryIds?: string[] },
  ) {
    const ctx = canvas.getContext('2d', { alpha: false })
    const layer = document.createElement('canvas')
    const layerCtx = layer.getContext('2d', { alpha: false })
    if (!ctx || !layerCtx) throw new Error('No fue posible inicializar Canvas 2D.')
    this.canvas = canvas
    this.ctx = ctx
    this.layer = layer
    this.layerCtx = layerCtx
    this.onScene = callbacks.onScene
    this.onProgress = callbacks.onProgress
    this.onThreshold = callbacks.onThreshold
    this.onMemorySelect = callbacks.onMemorySelect
    this.onFinalReady = callbacks.onFinalReady
    ;(callbacks.readMemoryIds ?? []).forEach((id) => this.readMemoryIds.add(id))
    if (callbacks.initialProgress && callbacks.initialProgress >= 0.035) {
      this.progress = Math.min(TREE_END_PROGRESS, callbacks.initialProgress)
      this.previousProgress = this.progress
      this.scene = this.progress >= TREE_START_PROGRESS ? 3 : 2
      this.growth = this.scene === 2
        ? clamp((this.progress - 0.035) / (TREE_START_PROGRESS - 0.035), 0, 1)
        : clamp((this.progress - TREE_START_PROGRESS) / (TREE_END_PROGRESS - TREE_START_PROGRESS), 0, 1)
    }
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    this.createAmbient()
    this.createTree()
    if (this.progress >= TREE_START_PROGRESS) {
      getCrossedMemoryThresholds(0, this.progress).forEach((threshold) => this.spawnMemoryLeaf(threshold.memoryId, threshold.index))
    }
    if (this.readMemoryIds.size >= config.recuerdos.length && this.progress >= TREE_END_PROGRESS) {
      this.finalReadySent = true
      this.finaleStartedAt = this.elapsed
      this.scene = 5
      this.onScene(5, this.progress)
      this.onFinalReady('FINAL_READY')
    }
    this.resize()
    this.start()
  }

  private createAmbient() {
    for (let i = 0; i < 80; i += 1) {
      this.stars.push({
        x: this.seedRandom(),
        y: this.seedRandom() * 0.72,
        radius: 0.5 + this.seedRandom() * 1.35,
        phase: this.seedRandom() * TAU,
        speed: 0.35 + this.seedRandom() * 0.75,
      })
    }
    for (let i = 0; i < 20; i += 1) {
      this.fireflies.push({
        x: this.seedRandom(),
        y: 0.45 + this.seedRandom() * 0.38,
        phase: this.seedRandom() * TAU,
        speed: 0.25 + this.seedRandom() * 0.5,
        radius: 1.2 + this.seedRandom() * 1.8,
      })
    }
    for (let i = 0; i < 150; i += 1) {
      this.grass.push({ x: this.seedRandom(), height: 5 + this.seedRandom() * 17, phase: this.seedRandom() * TAU })
    }
    for (let i = 0; i < 300; i += 1) {
      this.particles.push({
        x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 1, kind: 0,
      })
    }
  }

  private createTree() {
    const random = mulberry32(781206)
    const grow = (x: number, y: number, angle: number, length: number, width: number, depth: number) => {
      if (depth > 7 || length < 0.018) return
      const bend = (random() - 0.5) * 0.2
      const finalAngle = angle + bend
      const x1 = x + Math.sin(finalAngle) * length
      const y1 = y - Math.cos(finalAngle) * length
      this.branches.push({ x0: x, y0: y, x1, y1, grosor: width, profundidad: depth, progreso: 0, seed: random() * TAU })
      const spread = (15 + random() * 20) * Math.PI / 180
      const nextLength = length * (0.72 + random() * 0.08)
      const nextWidth = width * (0.65 + random() * 0.1)
      if (depth < 7) {
        grow(x1, y1, finalAngle - spread, nextLength, nextWidth, depth + 1)
        grow(x1, y1, finalAngle + spread, nextLength * (0.92 + random() * 0.12), nextWidth, depth + 1)
        if (depth < 3 && random() > 0.35) {
          grow(x1, y1, finalAngle + (random() - 0.5) * 0.35, nextLength * 0.86, nextWidth * 0.9, depth + 1)
        }
      } else {
        const count = 1 + Math.floor(random() * 2)
        for (let i = 0; i < count; i += 1) {
          this.leaves.push({
            x: x1 + (random() - 0.5) * 0.045,
            y: y1 + (random() - 0.5) * 0.035,
            angle: finalAngle + (random() - 0.5) * 1.8,
            scale: 0.55 + random() * 0.7,
            color: Math.floor(random() * LEAF_COLORS.length),
            phase: random() * TAU,
            reveal: 0.52 + random() * 0.45,
            depth,
          })
        }
      }
    }
    grow(0, 0.81, 0, 0.27, 18, 0)
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect()
    this.width = Math.max(1, rect.width)
    this.height = Math.max(1, rect.height)
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.canvas.width = Math.round(this.width * this.dpr)
    this.canvas.height = Math.round(this.height * this.dpr)
    this.layer.width = Math.round(this.width * this.dpr)
    this.layer.height = Math.round(this.height * this.dpr)
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    this.layerCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    this.dirtyLayer = true
    this.drawStaticLayer()
  }

  private drawStaticLayer() {
    const ctx = this.layerCtx
    const w = this.width
    const h = this.height
    const p = this.progress
    const nightTop = '#0b1026'
    const nightBottom = '#1a1b3a'
    const dawnTop = '#7b6fb0'
    const dawnMiddle = '#ff8fa3'
    const dawnBottom = '#ffb88c'
    const sky = ctx.createLinearGradient(0, 0, 0, h)
    const warmth = clamp((p - 0.12) / 0.58, 0, 1)
    sky.addColorStop(0, colorMix(nightTop, dawnTop, warmth))
    sky.addColorStop(0.55, colorMix(nightBottom, dawnMiddle, warmth))
    sky.addColorStop(1, colorMix('#24213d', dawnBottom, warmth * 0.82))
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)

    if (this.finalReadySent) {
      const sunX = w * 0.5, sunY = h * 0.59, sunR = Math.min(w, h) * 0.19
      const rays = ctx.createRadialGradient(sunX, sunY, sunR * 0.55, sunX, sunY, sunR * 1.65)
      rays.addColorStop(0, 'rgba(255,218,166,.34)')
      rays.addColorStop(1, 'rgba(255,218,166,0)')
      ctx.fillStyle = rays
      ctx.fillRect(sunX - sunR * 1.7, sunY - sunR * 1.7, sunR * 3.4, sunR * 3.4)
      ctx.fillStyle = 'rgba(255,222,176,.34)'
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, TAU); ctx.fill()
    }
    const hillTop = h * 0.77
    const hill = ctx.createLinearGradient(0, hillTop, 0, h)
    hill.addColorStop(0, '#332c36')
    hill.addColorStop(0.28, '#25232f')
    hill.addColorStop(1, '#111522')
    ctx.beginPath()
    ctx.moveTo(0, h * 0.82)
    ctx.bezierCurveTo(w * 0.24, h * 0.75, w * 0.31, h * 0.82, w * 0.5, h * 0.79)
    ctx.bezierCurveTo(w * 0.73, h * 0.75, w * 0.82, h * 0.77, w, h * 0.81)
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.closePath()
    ctx.fillStyle = hill
    ctx.fill()

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.81, 2, w * 0.5, h * 0.81, Math.max(w, h) * 0.42)
    glow.addColorStop(0, `rgba(255, 194, 130, ${0.15 + warmth * 0.13})`)
    glow.addColorStop(1, 'rgba(255, 194, 130, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, h * 0.4, w, h * 0.6)
    this.dirtyLayer = false
  }

  private emit(x: number, y: number, count: number, kind: number) {
    let emitted = 0
    for (let i = 0; i < this.particles.length && emitted < count; i += 1) {
      const particle = this.particles[i]
      if (particle.life > 0) continue
      const angle = this.seedRandom() * TAU
      const speed = 14 + this.seedRandom() * 48
      particle.x = x
      particle.y = y
      if (kind === 2 && this.scene === 2) {
        particle.vx = (this.width * 0.5 - x) * 0.72 + (this.seedRandom() - 0.5) * 16
        particle.vy = (this.height * 0.78 - y) * 0.72 - 10 + this.seedRandom() * 12
      } else {
        particle.vx = Math.cos(angle) * speed
        particle.vy = Math.sin(angle) * speed - (kind === 1 ? 24 : 0)
      }
      particle.life = particle.maxLife = 0.6 + this.seedRandom() * 1.15
      particle.size = 1 + this.seedRandom() * 3.1
      particle.kind = kind
      emitted += 1
    }
  }

  pointerDown(x: number, y: number) {
    this.pointerX = x / this.width
    this.pointerY = y / this.height
    if (this.scene === 1) {
      const dx = this.pointerX - 0.5
      const dy = this.pointerY - 0.805
      if (Math.sqrt(dx * dx + dy * dy) < 0.13) {
        this.emit(this.width * 0.5, this.height * 0.81, 34, 1)
        this.seedGlow = 1
        this.progress = 0.035
        this.scene = 2
        this.onScene(2, this.progress)
        this.onProgress(this.progress)
        this.dirtyLayer = true
      }
      return
    }
    if (this.pendingMemoryId) return
    // Las hojas-recuerdo solo se pueden tocar cuando el árbol llegó al 100%.
    if (this.growth < 1 || this.progress < TREE_END_PROGRESS) {
      this.pressPending = true
      this.pressStartedAt = this.elapsed
      this.pressX = x
      this.pressY = y
      return
    }
    const hit = this.findMemoryLeaf(x, y)
    if (hit) {
      this.pendingMemoryId = hit.memoryId
      hit.state = 'desprendida'
      hit.detachedAt = this.elapsed
      this.onMemorySelect(hit.memoryId, hit.index)
      return
    }
    this.pressPending = true
    this.pressStartedAt = this.elapsed
    this.pressX = x
    this.pressY = y
  }

  private findMemoryLeaf(x: number, y: number): MemoryLeaf | undefined {
    let winner: MemoryLeaf | undefined
    let nearest = Number.POSITIVE_INFINITY
    const centerX = this.width * 0.5
    const baseY = this.height * 0.81
    for (const leaf of this.memoryLeaves) {
      if (leaf.state === 'oculta' || leaf.state === 'desprendida' || leaf.state === 'caída' || leaf.state === 'desvanecida') continue
      const branch = this.branches[leaf.branchIndex]
      if (!branch) continue
      const sway = Math.sin(this.elapsed * 0.65 + branch.seed) * (branch.profundidad / 7) * this.width * 0.025
      const branchT = easeOut((clamp(this.growth + this.growthBonus, 0, 1) - branch.profundidad * 0.105 + 0.06) / 0.23)
      if (branchT <= 0) continue
      const branchX = lerp(branch.x0, branch.x1, branchT)
      const branchY = lerp(branch.y0, branch.y1, branchT)
      const lx = centerX + branchX * this.width * this.treeScale + sway
      const ly = baseY - (0.81 - branchY) * this.height * this.treeScale
      const distance = Math.hypot(x - lx, y - ly)
      if (distance <= 28 && distance < nearest) { winner = leaf; nearest = distance }
    }
    return winner
  }

  resetProgress() {
    this.progress = 0
    this.previousProgress = 0
    this.growth = 0
    this.growthBonus = 0
    this.scene = 1
    this.held = false
    this.pressPending = false
    this.pendingMemoryId = null
    this.finalReadySent = false
    this.finaleStartedAt = 0
    this.elapsed = 0
    this.lastTime = 0
    this.particles.forEach((particle) => { particle.life = 0 })
    this.branches.forEach((branch) => { branch.progreso = 0 })
    this.memoryLeaves.splice(0, this.memoryLeaves.length)
    this.branches.splice(0, this.branches.length)
    this.leaves.splice(0, this.leaves.length)
    this.createTree()
    this.seedGlow = 0
    this.readMemoryIds.clear()
    this.onScene(1, 0)
    this.onProgress(0)
    this.dirtyLayer = true
  }

  markMemoryRead(memoryId: string) {
    // Liberar siempre el bloqueo de selección permite seguir explorando y regando.
    if (this.pendingMemoryId === memoryId) this.pendingMemoryId = null
    this.readMemoryIds.add(memoryId)
    const leaf = this.memoryLeaves.find((item) => item.memoryId === memoryId)
    if (leaf) { leaf.read = true; leaf.state = 'viva' }
    this.growthBonus = Math.min(0.12, this.growthBonus + 0.018)
    this.leaves.forEach((item) => { item.reveal = Math.max(0.35, item.reveal - 0.025) })
    this.emit(this.width * 0.5, this.height * 0.42, 26, 1)
    this.dirtyLayer = true
    if (this.readMemoryIds.size >= config.recuerdos.length && this.progress >= TREE_END_PROGRESS && !this.finalReadySent) {
      this.finalReadySent = true
      this.finaleStartedAt = this.elapsed
      this.scene = 5
      this.onScene(5, this.progress)
      this.onFinalReady('FINAL_READY')
    }
  }

  private spawnMemoryLeaf(memoryId: string, index: number) {
    if (this.memoryLeaves.some((leaf) => leaf.memoryId === memoryId)) return
    if (this.growth < 1 || this.progress < TREE_END_PROGRESS) return
    const usedBranches = new Set(this.memoryLeaves.map((leaf) => leaf.branchIndex))
    // Repartir los recuerdos entre ramas exteriores de varios niveles.
    // Limitarse a las puntas del nivel 7 concentraba hojas y podía dejar recuerdos solapados.
    const terminals = this.branches.map((branch, branchIndex) => ({ branch, branchIndex }))
      .filter(({ branch, branchIndex }) =>
        branch.profundidad >= 5 && !usedBranches.has(branchIndex),
      )
      .sort((a, b) => a.branch.x1 - b.branch.x1)
    if (!terminals.length) return
    const slot = Math.round(
      (index / Math.max(1, config.recuerdos.length - 1)) * (terminals.length - 1),
    )
    const selected = terminals[clamp(slot, 0, terminals.length - 1)]
    this.memoryLeaves.push({ memoryId, index, branchIndex: selected.branchIndex, state: 'brotando', bornAt: this.elapsed, phase: this.seedRandom() * TAU, read: this.readMemoryIds.has(memoryId) })
    this.emit(this.width * 0.5 + selected.branch.x1 * this.width * this.treeScale, this.height * 0.81 - (0.81 - selected.branch.y1) * this.height * this.treeScale, 18, 1)
    if (this.scene < 4) {
      this.scene = 4
      this.onScene(4, this.progress)
    }
    this.dirtyLayer = true
  }

  pointerMove(x: number, y: number) {
    this.pointerX = x / this.width
    this.pointerY = y / this.height
  }

  pointerUp() {
    this.held = false
    this.pressPending = false
  }

  togglePause(paused: boolean) {
    this.paused = paused
    if (paused) {
      this.held = false
      this.pressPending = false
      cancelAnimationFrame(this.raf)
      this.raf = 0
      this.lastTime = 0
    } else {
      this.start()
    }
  }

  start() {
    if (this.raf || this.paused) return
    this.lastTime = 0
    this.raf = requestAnimationFrame(this.onFrame)
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.held = false
    this.pressPending = false
  }

  private tick(time: number) {
    this.raf = 0
    if (this.paused) return
    const dt = this.lastTime ? Math.min((time - this.lastTime) / 1000, 0.033) : 0.016
    this.lastTime = time
    this.elapsed += dt
    this.seedGlow = Math.max(0, this.seedGlow - dt * 0.4)
    if (this.pressPending && this.elapsed - this.pressStartedAt >= 0.25) {
      this.pressPending = false
      this.held = true
      this.pointerX = this.pressX / this.width
      this.pointerY = this.pressY / this.height
    }
    this.memoryLeaves.forEach((leaf) => {
      if (leaf.state === 'brotando' && this.elapsed - leaf.bornAt >= 0.62) leaf.state = 'viva'
    })

    if (this.held && this.scene >= 2) {
      const oldProgress = this.progress
      // Acelerar la segunda mitad para que el tramo final no se sienta interminable.
      const rate = this.scene === 2 ? 0.04 : 0.05
      this.progress = Math.min(this.scene === 2 ? TREE_START_PROGRESS : TREE_END_PROGRESS, this.progress + dt * rate)
      this.growth = this.scene === 2
        ? clamp((this.progress - 0.035) / (TREE_START_PROGRESS - 0.035), 0, 1)
        : clamp((this.progress - TREE_START_PROGRESS) / (TREE_END_PROGRESS - TREE_START_PROGRESS), 0, 1)
      this.emit(this.pointerX * this.width, this.pointerY * this.height, this.scene === 2 ? 2 : 1, 2)
      if (this.progress !== oldProgress) {
        this.onProgress(this.progress)
        const crossed = getCrossedMemoryThresholds(this.previousProgress, this.progress)
        crossed.forEach((threshold) => { this.spawnMemoryLeaf(threshold.memoryId, threshold.index); this.onThreshold(threshold.memoryId, threshold.index, threshold.progress) })
        this.previousProgress = this.progress
        this.dirtyLayer = true
      }
      if (this.readMemoryIds.size >= config.recuerdos.length && this.progress >= TREE_END_PROGRESS && !this.finalReadySent) {
        this.finalReadySent = true
        this.finaleStartedAt = this.elapsed
        this.scene = 5
        this.onScene(5, this.progress)
        this.onFinalReady('FINAL_READY')
      }
      if (this.scene === 2 && this.progress >= TREE_START_PROGRESS) {
        this.scene = 3
        this.held = false
        this.growth = 0
        this.onScene(3, this.progress)
      }
    }

    if (this.dirtyLayer) this.drawStaticLayer()
    this.draw(dt)
    this.raf = requestAnimationFrame(this.onFrame)
  }

  private draw(dt: number) {
    const ctx = this.ctx
    const w = this.width
    const h = this.height
    ctx.drawImage(this.layer, 0, 0, w, h)
    const starAlpha = 1 - clamp(this.progress / 0.38, 0, 1)
    for (let i = 0; i < this.stars.length; i += 1) {
      const star = this.stars[i]
      const twinkle = this.reducedMotion ? 0.7 : 0.45 + Math.sin(this.elapsed * star.speed + star.phase) * 0.3
      ctx.globalAlpha = starAlpha * twinkle
      ctx.fillStyle = '#f5e9e0'
      ctx.beginPath()
      ctx.arc(star.x * w, star.y * h, star.radius, 0, TAU)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    const fireflyCount = Math.min(this.fireflies.length, 5 + Math.floor(this.progress * 22))
    for (let i = 0; i < fireflyCount; i += 1) {
      const fly = this.fireflies[i]
      const lastMemory = this.readMemoryIds.size === config.recuerdos.length - 1
        ? this.memoryLeaves.find((leaf) => !leaf.read && leaf.state !== 'oculta')
        : undefined
      const targetBranch = lastMemory ? this.branches[lastMemory.branchIndex] : undefined
      const targetX = targetBranch ? 0.5 + targetBranch.x1 : fly.x
      const targetY = targetBranch ? 0.81 - (0.81 - targetBranch.y1) : fly.y
      const x = (lastMemory ? lerp(fly.x, targetX, 0.72) : fly.x + (this.reducedMotion ? 0 : Math.sin(this.elapsed * fly.speed + fly.phase) * 0.018)) * w
      const y = (lastMemory ? lerp(fly.y, targetY, 0.72) : fly.y + (this.reducedMotion ? 0 : Math.cos(this.elapsed * fly.speed * 0.8 + fly.phase) * 0.025)) * h
      const alpha = this.finalReadySent ? 0.38 + (Math.sin(this.elapsed * 2.2 + fly.phase) + 1) * 0.18 : lastMemory ? 0.62 + Math.sin(this.elapsed * 3 + fly.phase) * 0.24 : this.reducedMotion ? 0.55 : 0.35 + (Math.sin(this.elapsed * 2 + fly.phase) + 1) * 0.3
      ctx.globalAlpha = alpha
      ctx.shadowColor = '#ffd88a'
      ctx.shadowBlur = this.finalReadySent ? 7 : 13
      ctx.fillStyle = this.finalReadySent ? '#e9b85f' : '#ffe4a3'
      ctx.beginPath()
      ctx.arc(x, y, fly.radius, 0, TAU)
      ctx.fill()
    }
    ctx.shadowBlur = 0
    ctx.globalAlpha = 1

    this.drawGrass(ctx, w, h)
    if (this.seedGlow > 0) {
      const ringProgress = 1 - this.seedGlow
      ctx.globalAlpha = this.seedGlow * 0.8
      ctx.strokeStyle = '#ffe1a5'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(w * 0.5, h * 0.81, 10 + ringProgress * Math.min(w, h) * 0.16, 0, TAU)
      ctx.stroke()
      ctx.globalAlpha = 1
    }
    if (this.scene === 1) this.drawSeed(ctx, w, h)
    if (this.scene >= 2) this.drawTree(ctx, w, h, dt)
    this.drawMemoryLeaves(ctx, w, h)
    this.drawParticles(ctx, dt)
  }

  private drawGrass(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const baseY = h * 0.82
    ctx.lineCap = 'round'
    for (let i = 0; i < this.grass.length; i += 1) {
      const blade = this.grass[i]
      const x = blade.x * w
      const sway = this.reducedMotion ? 0 : Math.sin(this.elapsed * 1.1 + blade.phase) * (2 + blade.height * 0.12)
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(143,173,112,.48)' : 'rgba(108,145,103,.42)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, baseY + 3)
      ctx.quadraticCurveTo(x + sway * 0.35, baseY - blade.height * 0.5, x + sway, baseY - blade.height)
      ctx.stroke()
    }
  }

  private drawSeed(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const x = w * 0.5
    const y = h * 0.805
    const pulse = this.reducedMotion ? 1 : 1 + Math.sin(this.elapsed * 2.4) * 0.1
    const halo = ctx.createRadialGradient(x, y, 2, x, y, 45 * pulse)
    halo.addColorStop(0, 'rgba(255,215,139,.28)')
    halo.addColorStop(1, 'rgba(255,215,139,0)')
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(x, y, 45 * pulse, 0, TAU)
    ctx.fill()
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-0.35)
    const seed = ctx.createLinearGradient(-9, -12, 10, 14)
    seed.addColorStop(0, '#b9824d')
    seed.addColorStop(0.5, '#68442e')
    seed.addColorStop(1, '#39271f')
    ctx.fillStyle = seed
    ctx.beginPath()
    ctx.ellipse(0, 0, 9, 15, 0, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,224,163,.65)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(-1, -10)
    ctx.quadraticCurveTo(5, -2, 1, 9)
    ctx.stroke()
    ctx.restore()
    for (let i = 0; i < 5; i += 1) {
      const angle = (this.reducedMotion ? 0 : this.elapsed * 0.7) + (i / 5) * TAU
      ctx.globalAlpha = this.reducedMotion ? 0.65 : 0.55 + Math.sin(this.elapsed * 2 + i) * 0.25
      ctx.fillStyle = '#ffe2a4'
      ctx.beginPath()
      ctx.arc(x + Math.cos(angle) * 25, y + Math.sin(angle) * 15, 1.5, 0, TAU)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  private drawTree(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number) {
    const centerX = w * 0.5
    const baseY = h * 0.81
    if (this.scene === 2) {
      const stemHeight = 24 + this.growth * 58
      const sway = this.reducedMotion ? 0 : Math.sin(this.elapsed * 1.7) * 3
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#79a96d'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(centerX, baseY)
      ctx.quadraticCurveTo(centerX + sway, baseY - stemHeight * 0.55, centerX + sway * 0.4, baseY - stemHeight)
      ctx.stroke()
      ctx.fillStyle = '#a8d58b'
      for (let side = -1; side <= 1; side += 2) {
        ctx.save()
        ctx.translate(centerX + sway * 0.4, baseY - stemHeight * 0.72)
        ctx.rotate(side * -0.7 + sway * 0.006)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.bezierCurveTo(15, -22, 33, -15, 27, -2)
        ctx.bezierCurveTo(18, 8, 6, 7, 0, 0)
        ctx.fill()
        ctx.restore()
      }
        return
    }

    const treeProgress = clamp(this.growth + this.growthBonus, 0, 1)
    const wind = this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.65) * 0.025 + Math.sin(this.elapsed * 1.3 + 2) * 0.012
    ctx.lineCap = 'round'
    const bark = ctx.createLinearGradient(centerX, baseY, centerX, baseY - h * 0.72)
    bark.addColorStop(0, '#5a3a2a')
    bark.addColorStop(0.55, '#7a5238')
    bark.addColorStop(1, '#986b4b')
    for (let i = 0; i < this.branches.length; i += 1) {
      const branch = this.branches[i]
      const levelStart = branch.profundidad * 0.105
      const levelSpan = 0.23
      branch.progreso = easeOut((treeProgress - levelStart + 0.06) / levelSpan)
      if (branch.progreso <= 0) continue
      const endX = lerp(branch.x0, branch.x1, branch.progreso)
      const endY = lerp(branch.y0, branch.y1, branch.progreso)
      const sway = wind * (branch.profundidad / 7) * w
      const controlX = (branch.x0 + endX) * 0.5 * w + sway + (this.reducedMotion ? 0 : Math.sin(this.elapsed + branch.seed) * branch.profundidad * 0.35)
      const controlY = (branch.y0 + endY) * 0.5
      const x0 = centerX + branch.x0 * w * this.treeScale
      const y0 = baseY - (0.81 - branch.y0) * h * this.treeScale
      const x1 = centerX + endX * w * this.treeScale
      const y1 = baseY - (0.81 - endY) * h * this.treeScale
      const cx = centerX + controlX * this.treeScale
      const cy = baseY - (0.81 - controlY) * h * this.treeScale
      const width = Math.max(0.7, branch.grosor * (1 - branch.profundidad * 0.105))
      ctx.strokeStyle = bark
      ctx.lineWidth = width
      ctx.shadowColor = 'rgba(255,208,155,.26)'
      ctx.shadowBlur = branch.profundidad === 0 ? 5 : 0
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      ctx.quadraticCurveTo(cx, cy, x1, y1)
      ctx.stroke()
      ctx.shadowBlur = 0
      if (branch.profundidad < 2 && branch.progreso > 0.8) {
        ctx.strokeStyle = 'rgba(218,170,127,.22)'
        ctx.lineWidth = 0.65
        ctx.beginPath()
        ctx.moveTo(x0 + 2, y0)
        ctx.quadraticCurveTo(cx + 2, cy, x1 + 1.5, y1)
        ctx.stroke()
      }
    }

    for (let i = 0; i < this.leaves.length; i += 1) {
      const leaf = this.leaves[i]
      const reveal = clamp((treeProgress - leaf.reveal) / 0.09, 0, 1)
      if (reveal <= 0) continue
      const bounce = this.reducedMotion ? 1 : Math.min(1.15, reveal * 1.35) - Math.max(0, reveal - 0.78) * 0.68
      const x = centerX + leaf.x * w * this.treeScale + wind * leaf.depth * 9 * this.treeScale
      const y = baseY - (0.81 - leaf.y) * h * this.treeScale
      const scale = bounce * leaf.scale * Math.min(w, h) * 0.028
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(leaf.angle + (this.reducedMotion ? 0 : Math.sin(this.elapsed * 1.3 + leaf.phase) * 0.12))
      ctx.scale(scale / 10, scale / 10)
      ctx.shadowColor = 'rgba(255,229,176,.35)'
      ctx.shadowBlur = 3
      const finalPalette = config.estacionFinal === 'otoño' ? ['#f4a259', '#d1495b', '#edae49'] : ['#6fbf83', '#f18fae', '#a8d98d']
      const bloom = this.finalReadySent ? clamp((this.elapsed - this.finaleStartedAt - (leaf.depth / 7) * 0.95) / 1.3, 0, 1) : 0
      ctx.fillStyle = bloom > 0 ? colorMix(LEAF_COLORS[leaf.color], finalPalette[leaf.color % finalPalette.length], bloom) : LEAF_COLORS[leaf.color]
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(12, -13, 25, -11, 25, 0)
      ctx.bezierCurveTo(22, 10, 9, 12, 0, 0)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.strokeStyle = 'rgba(255,255,255,.38)'
      ctx.lineWidth = 0.8
      ctx.beginPath()
      ctx.moveTo(1, 0)
      ctx.quadraticCurveTo(12, -1, 23, -1)
      ctx.stroke()
      ctx.restore()
    }
    void dt
  }

  private drawMemoryLeaves(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const centerX = w * 0.5
    const baseY = h * 0.81
    if (this.growth < 1 || this.progress < TREE_END_PROGRESS) return
    this.memoryLeaves.forEach((leaf) => {
      if (leaf.state === 'oculta' || leaf.state === 'caída' || leaf.state === 'desvanecida') return
      const branch = this.branches[leaf.branchIndex]
      if (!branch) return
      const sway = Math.sin(this.elapsed * 0.65 + branch.seed) * (branch.profundidad / 7) * w * 0.025
      const own = this.reducedMotion ? 0 : Math.sin(this.elapsed * 1.6 + leaf.phase) * 2.5
      const branchT = easeOut((clamp(this.growth + this.growthBonus, 0, 1) - branch.profundidad * 0.105 + 0.06) / 0.23)
      if (branchT <= 0) return
      const branchX = lerp(branch.x0, branch.x1, branchT)
      const branchY = lerp(branch.y0, branch.y1, branchT)
      let x = centerX + branchX * w * this.treeScale + sway + own
      let y = baseY - (0.81 - branchY) * h * this.treeScale + Math.cos(this.elapsed * 1.2 + leaf.phase) * 2
      let detachedAlpha = 1
      if (leaf.state === 'desprendida') {
        const travel = clamp((this.elapsed - (leaf.detachedAt ?? this.elapsed)) / 0.7, 0, 1)
        const startX = x
        const startY = y
        const controlX = lerp(startX, centerX, 0.52) + (startX - centerX) * 0.08
        const controlY = lerp(startY, h * 0.49, 0.5) - 34
        const inverse = 1 - travel
        x = inverse * inverse * startX + 2 * inverse * travel * controlX + travel * travel * centerX
        y = inverse * inverse * startY + 2 * inverse * travel * controlY + travel * travel * h * 0.49
        detachedAlpha = 1 - travel
      }
      const born = clamp((this.elapsed - leaf.bornAt) / 0.62, 0, 1)
      const pop = this.reducedMotion ? 1 : Math.sin(Math.min(1, born) * Math.PI * 0.5) * (1 + Math.sin(Math.min(1, born) * Math.PI * 3) * 0.13)
      const isLast = this.readMemoryIds.size === config.recuerdos.length - 1 && !leaf.read
      const pulse = this.reducedMotion ? 1 : (isLast ? 1.7 : 0.82) + (Math.sin(this.elapsed * TAU / 1.8 + leaf.phase) + 1) * (isLast ? 0.35 : 0.17)
      const scale = (10 + Math.min(w, h) * 0.012) * Math.max(0.1, pop)
      ctx.save()
      ctx.globalAlpha = detachedAlpha
      ctx.translate(x, y)
      ctx.rotate(Math.sin(this.elapsed * 0.7 + leaf.phase) * 0.16)
      if (!leaf.read) {
        ctx.shadowColor = '#ffd77d'
        ctx.shadowBlur = (isLast ? 24 : 13) * pulse
        ctx.globalAlpha = detachedAlpha * (0.45 + pulse * 0.35)
        ctx.fillStyle = '#ffdf91'
        ctx.beginPath()
        ctx.arc(0, 0, scale * 1.45, 0, TAU)
        ctx.fill()
      }
      ctx.globalAlpha = detachedAlpha
      ctx.shadowColor = leaf.read ? 'rgba(255,177,112,.28)' : '#ffd77d'
      ctx.shadowBlur = leaf.read ? 3 : 8 * pulse
      const memoryPalette = config.estacionFinal === 'otoño' ? ['#f4a259', '#d1495b', '#edae49'] : ['#6fbf83', '#f18fae', '#a8d98d']
      const memoryBloom = this.finalReadySent ? clamp((this.elapsed - this.finaleStartedAt - (branch.profundidad / 7) * 0.95) / 1.3, 0, 1) : 0
      ctx.fillStyle = memoryBloom > 0 ? colorMix(leaf.read ? '#d89a62' : '#f5c96e', memoryPalette[leaf.index % memoryPalette.length], memoryBloom) : leaf.read ? '#d89a62' : '#f5c96e'
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(scale * 0.8, -scale * 1.2, scale * 2.1, -scale * 0.9, scale * 2.15, 0)
      ctx.bezierCurveTo(scale * 1.8, scale * 1.1, scale * 0.6, scale * 1.1, 0, 0)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.strokeStyle = 'rgba(255,250,220,.8)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(1, 0)
      ctx.quadraticCurveTo(scale, -1, scale * 1.9, 0)
      ctx.stroke()
      if (!leaf.read && Math.sin(this.elapsed * 4 + leaf.phase) > 0.35) {
        ctx.fillStyle = '#fff4c8'
        ctx.font = 'bold 12px Georgia'
        ctx.fillText('✦', scale * 1.3, -scale * 0.8)
      }
      ctx.restore()
    })
  }

  private drawParticles(ctx: CanvasRenderingContext2D, dt: number) {
    for (let i = 0; i < this.particles.length; i += 1) {
      const particle = this.particles[i]
      if (particle.life <= 0) continue
      particle.life -= dt
      particle.x += particle.vx * dt
      particle.y += particle.vy * dt
      particle.vy += 28 * dt
      const alpha = clamp(particle.life / particle.maxLife, 0, 1)
      ctx.globalAlpha = alpha
      ctx.fillStyle = particle.kind === 1 ? '#ffdca0' : '#e9d7b4'
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size * alpha, 0, TAU)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
}
