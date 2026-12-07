import { useCallback, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'

type Point = { x: number; y: number }
export function useCandleDrag(initial: Point) {
  const [position, setPosition] = useState(initial)
  const target = useRef(initial)
  const current = useRef(initial)
  const velocity = useRef({ x: 0, y: 0 })
  const dragging = useRef(false)
  const last = useRef(initial)

  const pointerDown = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    dragging.current = true
    last.current = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }, [])
  const pointerMove = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (!dragging.current) return
    const stage = (event.currentTarget as HTMLElement).getBoundingClientRect()
    target.current = {
      x: Math.max(38, Math.min(stage.width - 38, event.clientX - stage.left)),
      y: Math.max(120, Math.min(stage.height - 90, event.clientY - stage.top - 70)),
    }
    velocity.current = { x: event.clientX - last.current.x, y: event.clientY - last.current.y }
    last.current = { x: event.clientX, y: event.clientY }
  }, [])
  const pointerUp = useCallback(() => { dragging.current = false }, [])

  const tick = useCallback((dt: number) => {
    const stiffness = 120
    const damping = 14
    const ax = (target.current.x - current.current.x) * stiffness - velocity.current.x * damping
    const ay = (target.current.y - current.current.y) * stiffness - velocity.current.y * damping
    velocity.current.x += ax * dt
    velocity.current.y += ay * dt
    current.current.x += velocity.current.x * dt
    current.current.y += velocity.current.y * dt
    setPosition({ ...current.current })
    return { ...current.current, speed: Math.hypot(velocity.current.x, velocity.current.y) }
  }, [])
  const reset = useCallback((point: Point) => {
    target.current = point; current.current = point; velocity.current = { x: 0, y: 0 }
    setPosition(point)
  }, [])
  return { position, dragging, pointerDown, pointerMove, pointerUp, tick, reset }
}
