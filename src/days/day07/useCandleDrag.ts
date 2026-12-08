import { useCallback, useRef } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'

type Point = { x: number; y: number }
type TimedPoint = Point & { time: number }

export function useCandleDrag(initial: Point) {
  const target = useRef(initial)
  const current = useRef(initial)
  const velocity = useRef({ x: 0, y: 0 })
  const pointerSpeed = useRef({ x: 0, y: 0 })
  const dragging = useRef(false)
  const last = useRef<TimedPoint>({ ...initial, time: 0 })

  const pointerDown = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    dragging.current = true
    last.current = { x: event.clientX, y: event.clientY, time: performance.now() }
    event.currentTarget.setPointerCapture(event.pointerId)
  }, [])

  const pointerMove = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (!dragging.current) return
    const stage = (event.currentTarget as HTMLElement).closest('.day07-experience')?.getBoundingClientRect()
      ?? event.currentTarget.getBoundingClientRect()
    const now = performance.now()
    const elapsed = Math.max(1, now - last.current.time) / 1000
    const dx = event.clientX - last.current.x
    const dy = event.clientY - last.current.y
    pointerSpeed.current = { x: dx / elapsed, y: dy / elapsed }
    target.current = {
      x: Math.max(38, Math.min(stage.width - 38, event.clientX - stage.left)),
      y: Math.max(120, Math.min(stage.height - 90, event.clientY - stage.top - 70)),
    }
    last.current = { x: event.clientX, y: event.clientY, time: now }
  }, [])

  const pointerUp = useCallback((event?: ReactPointerEvent<HTMLElement>) => {
    dragging.current = false
    pointerSpeed.current = { x: 0, y: 0 }
    if (event?.currentTarget.hasPointerCapture(event.pointerId)) {
      try { event.currentTarget.releasePointerCapture(event.pointerId) } catch { /* La captura pudo liberarse antes. */ }
    }
  }, [])

  const tick = useCallback((dt: number) => {
    const stiffness = 120
    const damping = 14
    const ax = (target.current.x - current.current.x) * stiffness - velocity.current.x * damping
    const ay = (target.current.y - current.current.y) * stiffness - velocity.current.y * damping
    velocity.current.x += ax * dt
    velocity.current.y += ay * dt
    current.current.x += velocity.current.x * dt
    current.current.y += velocity.current.y * dt
    const speed = Math.max(
      Math.hypot(velocity.current.x, velocity.current.y),
      Math.hypot(pointerSpeed.current.x, pointerSpeed.current.y) * (dragging.current ? 1 : 0),
    )
    return { x: current.current.x, y: current.current.y, speed }
  }, [])

  const reset = useCallback((point: Point) => {
    target.current = point
    current.current = point
    velocity.current = { x: 0, y: 0 }
    pointerSpeed.current = { x: 0, y: 0 }
  }, [])

  return { dragging, pointerDown, pointerMove, pointerUp, tick, reset }
}
