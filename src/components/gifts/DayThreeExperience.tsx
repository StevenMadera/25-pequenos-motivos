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

function FlowerAnimation({
  onComplete,
  startedAt,
}: {
  onComplete: () => void
  startedAt: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d', { alpha: false })
    if (!canvas || !context) return

    const W = 800
    const H = 600
    const flowers = [
      { x: 248, y: 250, size: 22, color: '#f5a6c1', light: '#ffd9e5', stem: '#739b83', phase: 0.1 },
      { x: 322, y: 183, size: 27, color: '#df7199', light: '#ffc4d8', stem: '#86a989', phase: 0.7 },
      { x: 405, y: 139, size: 34, color: '#c83f65', light: '#ffb2c9', stem: '#759b7e', phase: 1.1 },
      { x: 492, y: 178, size: 28, color: '#e88ca9', light: '#ffd0dd', stem: '#7b9f80', phase: 1.8 },
      { x: 565, y: 250, size: 23, color: '#d98aaf', light: '#ffd4e6', stem: '#88a887', phase: 2.4 },
      { x: 342, y: 281, size: 21, color: '#dba66e', light: '#ffe2ae', stem: '#759a7d', phase: 3.0 },
      { x: 468, y: 280, size: 23, color: '#d66f91', light: '#ffc3d5', stem: '#819f7d', phase: 3.7 },
    ]

    type Point = { x: number; y: number }
    type Particle = Point & {
      sx: number
      sy: number
      tx: number
      ty: number
      color: string
      glyph: string
      angle: number
      radius: number
      speed: number
    }

    let raf = 0
    let firstFrame = 0
    let completed = false
    let dpr = 1
    let scale = 1
    let viewHeight = H
    let particles: Particle[] = []
    let seed = 20261203

    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
    const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
    const ease = (v: number) => {
      const x = clamp(v)
      return x * x * (3 - 2 * x)
    }
    const smooth = (a: number, b: number, t: number) => ease((t - a) / (b - a))

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      scale = rect.width / W
      viewHeight = rect.height / (scale || 1)
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      context.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0)
    }

    const buildTargets = () => {
      const mask = document.createElement('canvas')
      mask.width = W
      mask.height = H
      const m = mask.getContext('2d')
      if (!m) return
      m.clearRect(0, 0, W, H)
      m.fillStyle = '#fff'
      m.textAlign = 'center'
      m.textBaseline = 'middle'
      m.font = 'italic 700 105px Georgia, serif'
      m.fillText('PAULA', 400, 235)
      m.font = '700 55px Georgia, serif'
      m.fillText('TE AMO', 400, 337)
      m.save()
      m.translate(400, 472)
      m.scale(1.28, 1.08)
      m.beginPath()
      m.moveTo(0, 34)
      m.bezierCurveTo(-18, 18, -66, -9, -66, -42)
      m.bezierCurveTo(-66, -77, -19, -83, 0, -48)
      m.bezierCurveTo(19, -83, 66, -77, 66, -42)
      m.bezierCurveTo(66, -9, 18, 18, 0, 34)
      m.closePath()
      m.fill()
      m.restore()

      const pixels = m.getImageData(0, 0, W, H).data
      const points: Point[] = []
      for (let y = 0; y < H; y += 5) {
        for (let x = 0; x < W; x += 5) {
          if (pixels[(y * W + x) * 4 + 3] > 100) {
            points.push({ x: x + (random() - 0.5) * 1.8, y: y + (random() - 0.5) * 1.8 })
          }
        }
      }
      particles = points.map((point, index) => {
        const flower = flowers[index % flowers.length]
        const angle = random() * Math.PI * 2
        const radius = flower.size * (0.35 + random() * 1.5)
        return {
          sx: flower.x + Math.cos(angle) * radius,
          sy: flower.y + Math.sin(angle) * radius,
          x: flower.x,
          y: flower.y,
          tx: point.x,
          ty: point.y,
          color: [flower.color, flower.light, '#f5d5a0', '#e7a2bc'][index % 4],
          glyph: ['·', ':', '*', '+', 'o', '°'][index % 6],
          angle: random() * Math.PI * 2,
          radius: 8 + random() * 32,
          speed: 0.7 + random() * 1.3,
        }
      })
    }

    const glowText = (
      text: string,
      x: number,
      y: number,
      font: string,
      color: string,
      alpha = 1,
      blur = 18,
    ) => {
      context.save()
      context.globalAlpha = alpha
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.font = font
      context.fillStyle = color
      context.shadowColor = color
      context.shadowBlur = blur
      context.fillText(text, x, y)
      context.restore()
    }

    const drawBackground = (time: number) => {
      const sky = context.createLinearGradient(0, 0, W * 0.8, H)
      sky.addColorStop(0, '#080d1d')
      sky.addColorStop(0.38, '#17142b')
      sky.addColorStop(0.72, '#2b1934')
      sky.addColorStop(1, '#120f23')
      context.fillStyle = sky
      context.fillRect(0, 0, W, viewHeight)

      const haze = context.createRadialGradient(410, 280, 10, 410, 280, 330)
      haze.addColorStop(0, 'rgba(116,54,91,.25)')
      haze.addColorStop(0.55, 'rgba(73,48,92,.11)')
      haze.addColorStop(1, 'rgba(20,15,36,0)')
      context.fillStyle = haze
      context.fillRect(0, 0, W, H)

      for (let i = 0; i < 155; i++) {
        const x = (i * 173.71 + (i % 9) * 19) % W
        const y = (i * 91.37 + (i % 7) * 13) % 440
        const twinkle = 0.18 + (0.5 + 0.5 * Math.sin(time * (0.7 + (i % 5) * 0.13) + i * 2.1)) * 0.62
        const radius = i % 17 === 0 ? 1.8 : i % 4 === 0 ? 1.15 : 0.65
        context.save()
        context.globalAlpha = twinkle
        context.fillStyle = i % 6 === 0 ? '#ffd8e7' : '#d8d8f1'
        context.shadowColor = context.fillStyle as string
        context.shadowBlur = i % 17 === 0 ? 9 : 3
        context.beginPath()
        context.arc(x, y, radius, 0, Math.PI * 2)
        context.fill()
        if (i % 17 === 0) {
          context.globalAlpha = twinkle * 0.42
          context.fillRect(x - 7, y - 0.45, 14, 0.9)
          context.fillRect(x - 0.45, y - 7, 0.9, 14)
        }
        context.restore()
      }

      context.save()
      const horizon = context.createLinearGradient(0, 390, 0, 560)
      horizon.addColorStop(0, 'rgba(17,20,35,0)')
      horizon.addColorStop(1, 'rgba(7,12,24,.9)')
      context.fillStyle = horizon
      context.beginPath()
      context.moveTo(0, 485)
      for (let x = 0; x <= W; x += 40) {
        context.lineTo(x, 455 + Math.sin(x * 0.017) * 12 + Math.sin(x * 0.041) * 8)
      }
      context.lineTo(W, H)
      context.lineTo(0, H)
      context.closePath()
      context.fill()
      context.restore()

      const rainAlpha = 1 - smooth(2.8, 4.8, time)
      if (rainAlpha > 0.01) {
        context.save()
        context.globalAlpha = rainAlpha * 0.28
        context.strokeStyle = '#9aabc9'
        context.lineWidth = 0.7
        for (let i = 0; i < 62; i++) {
          const x = (i * 53 + time * (34 + i % 5 * 8)) % (W + 30)
          const y = (i * 97 + time * (120 + i % 7 * 15)) % H
          context.beginPath()
          context.moveTo(x, y)
          context.lineTo(x - 4, y + 13 + (i % 3) * 3)
          context.stroke()
        }
        context.restore()
      }
    }

    const drawFireflies = (time: number, alpha: number) => {
      if (alpha <= 0) return
      for (let i = 0; i < 18; i++) {
        const x = 115 + (i * 97 + Math.sin(time * 0.48 + i) * 25) % 570
        const y = 265 + (i * 43 + Math.cos(time * 0.62 + i * 1.7) * 38) % 220
        const pulse = 0.2 + (0.5 + 0.5 * Math.sin(time * 2.3 + i * 2)) * 0.8
        context.save()
        context.globalAlpha = alpha * pulse
        context.fillStyle = i % 3 === 0 ? '#ffdba0' : '#b8e8bd'
        context.shadowColor = context.fillStyle as string
        context.shadowBlur = 14
        context.beginPath()
        context.arc(x, y, 1.3 + pulse * 1.2, 0, Math.PI * 2)
        context.fill()
        context.restore()
      }
    }

    const drawSeed = (time: number) => {
      const pulse = 1 + Math.sin(time * 3.2) * 0.12
      const y = 470
      const halo = context.createRadialGradient(400, y, 0, 400, y, 78 * pulse)
      halo.addColorStop(0, 'rgba(255,190,168,.23)')
      halo.addColorStop(1, 'rgba(255,190,168,0)')
      context.fillStyle = halo
      context.fillRect(315, 385, 170, 170)
      context.save()
      context.translate(400, y)
      context.rotate(-0.42)
      context.fillStyle = '#c98d78'
      context.shadowColor = '#ffc6a7'
      context.shadowBlur = 22
      context.beginPath()
      context.ellipse(0, 0, 6 * pulse, 11 * pulse, 0, 0, Math.PI * 2)
      context.fill()
      context.restore()
      for (let ring = 0; ring < 3; ring++) {
        const r = ((time * 28 + ring * 27) % 82)
        context.beginPath()
        context.strokeStyle = 'rgba(245,190,177,' + ((1 - r / 82) * 0.3) + ')'
        context.lineWidth = 1
        context.ellipse(400, y, r * 1.35, r * 0.36, 0, 0, Math.PI * 2)
        context.stroke()
      }
      glowText('todo lo bonito empieza pequeño', 400, 535, '13px Georgia, serif', '#d9b9c0', clamp(time / 3.5), 8)
    }

    const drawStemsAndLeaves = (time: number) => {
      const growth = smooth(4, 8.8, time)
      if (growth <= 0) return
      flowers.forEach((flower, index) => {
        const baseX = 400 + (index - 3) * 9
        const baseY = 476
        const endX = flower.x
        const endY = flower.y + flower.size * 0.55
        const progressY = baseY + (endY - baseY) * growth
        const bend = (endX - baseX) * 0.38
        context.save()
        context.globalAlpha = growth
        context.lineCap = 'round'
        context.lineWidth = 5
        context.strokeStyle = '#263e39'
        context.beginPath()
        context.moveTo(baseX + 2, baseY + 1)
        context.quadraticCurveTo(baseX + bend, 330, endX, progressY)
        context.stroke()
        const stemGradient = context.createLinearGradient(baseX, baseY, endX, endY)
        stemGradient.addColorStop(0, '#426b59')
        stemGradient.addColorStop(0.55, flower.stem)
        stemGradient.addColorStop(1, '#b3c79a')
        context.lineWidth = 2.3
        context.strokeStyle = stemGradient
        context.shadowColor = '#8bbf91'
        context.shadowBlur = 5
        context.beginPath()
        context.moveTo(baseX, baseY)
        context.quadraticCurveTo(baseX + bend, 330, endX, progressY)
        context.stroke()

        ;[0.34, 0.63].forEach((position, leafIndex) => {
          const lx = baseX + (endX - baseX) * position + bend * 0.12
          const ly = baseY + (endY - baseY) * position + (leafIndex === 0 ? 24 : -5)
          const side = (index + leafIndex) % 2 === 0 ? -1 : 1
          const reveal = clamp((growth - position * 0.72) * 3.5)
          context.save()
          context.globalAlpha *= reveal
          context.translate(lx, ly)
          context.rotate(side * -0.38 + (endX - baseX) * 0.001)
          context.scale(side, 1)
          context.beginPath()
          context.moveTo(0, 0)
          context.quadraticCurveTo(18, -22, 38, -10)
          context.quadraticCurveTo(27, 9, 0, 0)
          const leaf = context.createLinearGradient(0, -18, 35, 8)
          leaf.addColorStop(0, '#b0c99a')
          leaf.addColorStop(0.45, '#5d956e')
          leaf.addColorStop(1, '#294d43')
          context.fillStyle = leaf
          context.shadowColor = '#7cb38b'
          context.shadowBlur = 8
          context.fill()
          context.strokeStyle = 'rgba(205,224,174,.48)'
          context.lineWidth = 0.8
          context.beginPath()
          context.moveTo(1, 0)
          context.quadraticCurveTo(18, -7, 34, -10)
          context.stroke()
          context.restore()
        })
        context.restore()
      })
    }

    const drawFlower = (flower: typeof flowers[number], index: number, time: number) => {
      const reveal = smooth(8.2 + index * 0.2, 10.9 + index * 0.12, time)
      if (reveal <= 0) return
      const fade = 1 - smooth(17.2, 21.1, time)
      const bloom = 0.72 + smooth(9, 11.5, time) * 0.28
      const sway = Math.sin(time * 1.25 + flower.phase) * 2.1
      context.save()
      context.translate(flower.x + sway, flower.y)
      context.globalAlpha = reveal * fade
      context.scale(bloom, bloom)
      for (let petal = 0; petal < 12; petal++) {
        const angle = (Math.PI * 2 * petal) / 12 + flower.phase * 0.12
        context.save()
        context.rotate(angle)
        const petalGradient = context.createRadialGradient(0, -flower.size * 0.28, 1, 0, -flower.size * 0.58, flower.size * 0.9)
        petalGradient.addColorStop(0, flower.light)
        petalGradient.addColorStop(0.48, flower.color)
        petalGradient.addColorStop(1, '#8f3e67')
        context.fillStyle = petalGradient
        context.shadowColor = flower.color
        context.shadowBlur = 13
        context.beginPath()
        context.ellipse(0, -flower.size * 0.67, flower.size * 0.28, flower.size * 0.72, 0, 0, Math.PI * 2)
        context.fill()
        context.strokeStyle = 'rgba(255,226,235,.18)'
        context.lineWidth = 0.65
        context.stroke()
        context.restore()
      }

      const center = context.createRadialGradient(-3, -4, 1, 0, 0, flower.size * 0.4)
      center.addColorStop(0, '#fff0c7')
      center.addColorStop(0.45, '#e9bd7e')
      center.addColorStop(1, '#a96b55')
      context.fillStyle = center
      context.shadowColor = '#ffd58f'
      context.shadowBlur = 16
      context.beginPath()
      context.arc(0, 0, flower.size * 0.3, 0, Math.PI * 2)
      context.fill()
      for (let dot = 0; dot < 9; dot++) {
        const angle = dot * 2.399
        const radius = flower.size * (0.08 + (dot % 3) * 0.055)
        context.fillStyle = '#fff0c2'
        context.beginPath()
        context.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, 1.1, 0, Math.PI * 2)
        context.fill()
      }
      context.restore()
    }

    const drawVase = (time: number) => {
      const alpha = smooth(10, 12.2, time) * (1 - smooth(17.4, 20.6, time))
      if (alpha <= 0) return
      context.save()
      context.globalAlpha = alpha
      context.shadowColor = 'rgba(239,177,207,.42)'
      context.shadowBlur = 22
      const glass = context.createLinearGradient(320, 0, 485, 0)
      glass.addColorStop(0, 'rgba(176,129,166,.12)')
      glass.addColorStop(0.22, 'rgba(255,220,235,.36)')
      glass.addColorStop(0.48, 'rgba(130,91,139,.13)')
      glass.addColorStop(0.76, 'rgba(255,220,238,.25)')
      glass.addColorStop(1, 'rgba(158,112,155,.12)')
      context.fillStyle = glass
      context.strokeStyle = 'rgba(247,211,231,.75)'
      context.lineWidth = 2.4
      context.beginPath()
      context.moveTo(346, 432)
      context.bezierCurveTo(354, 461, 359, 516, 374, 538)
      context.quadraticCurveTo(400, 554, 426, 538)
      context.bezierCurveTo(441, 516, 446, 461, 454, 432)
      context.closePath()
      context.fill()
      context.stroke()
      context.beginPath()
      context.ellipse(400, 432, 54, 9, 0, 0, Math.PI * 2)
      context.fillStyle = 'rgba(250,220,237,.18)'
      context.fill()
      context.stroke()
      context.beginPath()
      context.moveTo(353, 456)
      context.quadraticCurveTo(400, 468, 447, 456)
      context.strokeStyle = 'rgba(250,222,235,.24)'
      context.lineWidth = 1
      context.stroke()
      context.beginPath()
      context.moveTo(373, 475)
      context.quadraticCurveTo(380, 511, 390, 526)
      context.strokeStyle = 'rgba(255,242,248,.45)'
      context.lineWidth = 3
      context.stroke()
      context.beginPath()
      context.moveTo(430, 469)
      context.quadraticCurveTo(424, 505, 414, 526)
      context.strokeStyle = 'rgba(255,224,240,.22)'
      context.lineWidth = 2
      context.stroke()
      glowText('♡', 400, 492, '25px Georgia, serif', '#f7d4e6', alpha, 8)
      context.restore()
    }

    const drawLoosePetals = (time: number, alpha: number) => {
      if (alpha <= 0) return
      for (let i = 0; i < 15; i++) {
        const travel = (time * (13 + i % 4 * 4) + i * 47) % 720
        const x = 75 + (i * 71 + Math.sin(time * 0.6 + i) * 28 + travel * 0.18) % 650
        const y = 520 - travel * 0.55 + Math.sin(time * 1.1 + i) * 18
        if (y < 90 || y > 565) continue
        context.save()
        context.globalAlpha = alpha * (0.22 + 0.2 * Math.sin(i + time))
        context.translate(x, y)
        context.rotate(time * (i % 2 ? 0.6 : -0.8) + i)
        context.fillStyle = i % 3 === 0 ? '#f4b0c8' : '#d77e9d'
        context.shadowColor = '#e99bb9'
        context.shadowBlur = 8
        context.beginPath()
        context.ellipse(0, 0, 3.2, 7, 0, 0, Math.PI * 2)
        context.fill()
        context.restore()
      }
    }

    const drawParticles = (time: number) => {
      const morph = smooth(17.5, 21, time)
      const fade = 1 - smooth(21, 21.7, time)
      if (morph <= 0 || fade <= 0) return
      const eased = ease(morph)
      context.save()
      context.globalCompositeOperation = 'lighter'
      particles.forEach((particle, index) => {
        const spiral = (1 - eased) * particle.radius
        const angle = particle.angle + time * particle.speed * (1 - eased) * 0.65
        const swirlX = Math.cos(angle) * spiral
        const swirlY = Math.sin(angle) * spiral * 0.72
        const x = particle.sx + (particle.tx - particle.sx) * eased + swirlX
        const y = particle.sy + (particle.ty - particle.sy) * eased + swirlY
        context.globalAlpha = clamp((0.22 + morph * 0.9) * fade)
        context.fillStyle = particle.color
        context.shadowColor = particle.color
        context.shadowBlur = 5 + morph * 5
        context.font = index % 7 === 0 ? 'bold 13px monospace' : '11px monospace'
        context.fillText(particle.glyph, x, y)
      })
      context.restore()
    }

    const drawFinal = (time: number) => {
      const reveal = smooth(21, 23.5, time)
      if (reveal <= 0) return
      const breathe = 1 + Math.sin(time * 2.4) * 0.018
      const halo = context.createRadialGradient(400, 330, 10, 400, 330, 300)
      halo.addColorStop(0, 'rgba(181,86,128,' + (0.14 * reveal) + ')')
      halo.addColorStop(1, 'rgba(181,86,128,0)')
      context.fillStyle = halo
      context.fillRect(90, 70, 620, 490)
      context.save()
      context.translate(400, 235)
      context.scale(breathe, breathe)
      glowText('PAULA', 0, 0, 'italic 700 104px Georgia, serif', '#ffd6e3', reveal, 25)
      context.restore()
      glowText('TE AMO', 400, 337, '700 49px Georgia, serif', '#f8dce7', reveal, 19)

      context.save()
      context.translate(400, 470)
      context.scale(breathe, breathe)
      context.beginPath()
      context.moveTo(0, 35)
      context.bezierCurveTo(-18, 18, -69, -10, -69, -43)
      context.bezierCurveTo(-69, -80, -19, -84, 0, -48)
      context.bezierCurveTo(19, -84, 69, -80, 69, -43)
      context.bezierCurveTo(69, -10, 18, 18, 0, 35)
      context.closePath()
      context.globalAlpha = reveal
      context.fillStyle = 'rgba(218,92,137,.13)'
      context.shadowColor = '#f58bad'
      context.shadowBlur = 28
      context.fill()
      context.strokeStyle = '#f4a4bd'
      context.lineWidth = 2
      context.stroke()
      context.restore()
      glowText('para ti, que iluminas todas mis noches', 400, 555, 'italic 17px Georgia, serif', '#d8bdcf', reveal, 8)
    }

    const drawVignette = () => {
      const vignette = context.createRadialGradient(400, 280, 180, 400, 300, 540)
      vignette.addColorStop(0, 'rgba(0,0,0,0)')
      vignette.addColorStop(0.72, 'rgba(3,5,15,.08)')
      vignette.addColorStop(1, 'rgba(2,4,13,.58)')
      context.fillStyle = vignette
      context.fillRect(0, 0, W, viewHeight)
    }

    const draw = (timestamp: number) => {
      if (!firstFrame) firstFrame = timestamp
      const elapsed = reduceMotion ? ANIMATION_SECONDS : (timestamp - firstFrame) / 1000
      const time = Math.min(elapsed, ANIMATION_SECONDS)
      context.clearRect(0, 0, W, viewHeight)
      context.save()
      const cameraZoom = 1 + Math.sin(time * 0.28) * 0.012
      context.translate(W / 2, H / 2)
      context.scale(cameraZoom, cameraZoom)
      context.translate(-W / 2, -H / 2)

      drawBackground(time)
      drawFireflies(time, 1 - smooth(17.3, 20.8, time))
      if (time < 4.8) drawSeed(time)
      drawStemsAndLeaves(time)
      flowers.forEach((flower, index) => drawFlower(flower, index, time))
      drawVase(time)
      drawLoosePetals(time, 1 - smooth(17.4, 20.5, time))
      drawParticles(time)
      drawFinal(time)
      drawVignette()
      context.restore()

      if (time >= ANIMATION_SECONDS && !completed) {
        completed = true
        onComplete()
      }
      if (time < ANIMATION_SECONDS) raf = window.requestAnimationFrame(draw)
    }

    buildTargets()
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
        aria-label="Una escena nocturna cinematográfica: una semilla hace crecer siete flores con tallos y hojas, que se reúnen en un florero y se transforman en partículas para formar PAULA, TE AMO y un corazón palpitante"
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
