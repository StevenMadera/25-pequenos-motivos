import { smoothNoise } from './noise'

export interface FlameFrame {
  time: number
  flicker: number
  lean: number
  scale: number
}
const frameState: FlameFrame = { time: 0, flicker: 1, lean: 0, scale: 1 }

export function getFlameFrame(time: number, movement = 0): FlameFrame {
  const noise = smoothNoise(time, 2)
  const movementBoost = Math.min(0.12, Math.abs(movement) * 0.00012)
  frameState.time = time
  frameState.flicker = 0.96 + noise * 0.12 + movementBoost
  frameState.lean = Math.max(-0.22, Math.min(0.22, movement * -0.00018 + smoothNoise(time * 0.55, 4) * 0.06))
  frameState.scale = 0.98 + noise * 0.08 + movementBoost
  return frameState
}
