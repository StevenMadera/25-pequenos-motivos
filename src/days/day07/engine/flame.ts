import { smoothNoise } from './noise'

export interface FlameFrame {
  time: number
  flicker: number
  lean: number
  scale: number
}
export function getFlameFrame(time: number, movement = 0): FlameFrame {
  const noise = smoothNoise(time, 2)
  const movementBoost = Math.min(0.12, Math.abs(movement) * 0.035)
  return {
    time,
    flicker: 0.96 + noise * 0.045 + movementBoost,
    lean: Math.max(-0.22, Math.min(0.22, movement * -0.018 + smoothNoise(time * 0.55, 4) * 0.035)),
    scale: 0.98 + noise * 0.035 + movementBoost,
  }
}
