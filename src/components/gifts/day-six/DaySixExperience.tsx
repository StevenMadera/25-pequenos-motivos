import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { Maximize2, Minimize2, Pause, Play, X } from 'lucide-react'

import { config } from './config'
import { TreeCanvas } from './TreeCanvas'
import './DaySixExperience.css'

type Scene = 1 | 2 | 3

interface DaySixExperienceProps {
  onClose: () => void
}

export default function DaySixExperience({ onClose }: DaySixExperienceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<TreeCanvas | null>(null)
  const [scene, setScene] = useState<Scene>(1)
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [hint, setHint] = useState(false)
  const [interactionKey, setInteractionKey] = useState(0)
  const [holding, setHolding] = useState(false)
  const [phraseKey, setPhraseKey] = useState(0)

  const handleThreshold = useCallback((memoryId: string, index: number, threshold: number) => {
    console.info('[Árbol de recuerdos] Umbral de hoja-recuerdo alcanzado', {
      memoryId,
      index,
      progress: Number(threshold.toFixed(4)),
    })
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const engine = new TreeCanvas(canvas, {
      onScene: (nextScene, nextProgress) => {
        setScene(nextScene)
        setProgress(nextProgress)
        setPhraseKey((current) => current + 1)
        setHint(false)
      },
      onProgress: (nextProgress) => setProgress((current) =>
        Math.abs(nextProgress - current) >= 0.003 || nextProgress >= 0.7
          ? nextProgress
          : current,
      ),
      onThreshold: handleThreshold,
    })
    engineRef.current = engine

    const resizeObserver = new ResizeObserver(() => engine.resize())
    resizeObserver.observe(canvas)
    const onOrientation = () => engine.resize()
    window.addEventListener('orientationchange', onOrientation)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('orientationchange', onOrientation)
      engine.destroy()
      engineRef.current = null
    }
  }, [handleThreshold])

  useEffect(() => {
    engineRef.current?.togglePause(paused)
  }, [paused])

  useEffect(() => {
    if (scene < 2 || paused || holding) return
    const timer = window.setTimeout(() => setHint(true), 6000)
    return () => window.clearTimeout(timer)
  }, [scene, paused, interactionKey, holding])

  const handleClose = async () => {
    if (document.fullscreenElement && document.exitFullscreen) {
      try { await document.exitFullscreen() } catch { /* El cierre del regalo no depende del modo pantalla completa. */ }
    }
    onClose()
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    event.preventDefault()
    if (paused) return
    setHint(false)
    setInteractionKey((current) => current + 1)
    setHolding(true)
    event.currentTarget.setPointerCapture(event.pointerId)
    const rect = event.currentTarget.getBoundingClientRect()
    engineRef.current?.pointerDown(event.clientX - rect.left, event.clientY - rect.top)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    engineRef.current?.pointerMove(event.clientX - rect.left, event.clientY - rect.top)
  }

  const handlePointerEnd = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    setHolding(false)
    engineRef.current?.pointerUp()
  }

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      setFullscreen(Boolean(document.fullscreenElement))
    }
  }

  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  const phrase = scene === 1
    ? config.frases.intro
    : scene === 2
      ? config.frases.regar
      : progress >= 0.65
        ? config.frases.casi
        : config.frases.crecer

  const instruction = scene === 1
    ? config.instrucciones.sembrar
    : scene === 2
      ? config.instrucciones.regar
      : config.instrucciones.regar

  const progressPercent = Math.round((progress / 0.7) * 100)

  const experience = (
    <main className="day-six-experience" aria-label="Árbol de recuerdos">
      <canvas
        ref={canvasRef}
        className="day-six-canvas"
        aria-label="Paisaje interactivo. Toca la semilla y mantén presionado para hacer crecer el árbol."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={() => { setHolding(false); engineRef.current?.pointerUp() }}
      />

      <div className="day-six-top-controls">
        <button type="button" className="day-six-icon-button" onClick={toggleFullscreen} aria-label={fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}>
          {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
        <div className="day-six-controls-right">
          <button type="button" className="day-six-icon-button" onClick={() => { setHolding(false); engineRef.current?.pointerUp(); setPaused((value) => !value) }} aria-label={paused ? 'Reanudar animación' : 'Pausar animación'}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
          <button type="button" className="day-six-icon-button day-six-close" onClick={() => void handleClose()} aria-label="Volver al calendario">
            <X size={16} />
          </button>
        </div>
      </div>

      <span className="day-six-brand" aria-hidden="true">Árbol de recuerdos</span>

      <div className="day-six-heading" aria-live="polite">
        <p key={`${phraseKey}-${phrase}`}>{phrase}</p>
      </div>

      {scene === 3 && (
        <div className="day-six-progress" aria-label={`Árbol al ${progressPercent} por ciento`}>
          <span style={{ width: `${progressPercent}%` }} />
        </div>
      )}

      {hint && scene >= 2 && !paused && (
        <div className="day-six-hint" aria-hidden="true">✧ Mantén presionado para seguir ✧</div>
      )}

      <p className="day-six-instruction" key={scene}>{instruction}</p>
      {paused && <div className="day-six-paused">EN PAUSA</div>}
      <span className="day-six-scene-index" aria-hidden="true">DÍA 06 · {String(scene).padStart(2, '0')}/03</span>
    </main>
  )

  return createPortal(experience, document.body)
}
