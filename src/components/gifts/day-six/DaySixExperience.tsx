import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { Maximize2, Minimize2, Pause, Play, X } from 'lucide-react'

import { config, type TreeMemory } from './config'
import { TreeCanvas } from './TreeCanvas'
import { getGlobalProgress } from './timeline'
import ProgressRing from './ProgressRing'
import FallingLeaves from './FallingLeaves'
import FinalLetter from './FinalLetter'
import './DaySixExperience.css'
import './Finale.css'

type Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7

interface StoredTreeProgress {
  wateringProgress: number
  readMemoryIds: string[]
}

interface DaySixExperienceProps {
  onClose: () => void
}

const STORAGE_KEY = '25-pequenos-motivos:day-six:progress'

function resolvePublicAsset(path: string) {
  if (/^(https?:|data:|blob:)/i.test(path)) return path
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
}

function readStoredProgress(): StoredTreeProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { wateringProgress: 0, readMemoryIds: [] }
    const parsed = JSON.parse(raw) as Partial<StoredTreeProgress>
    return {
      wateringProgress: Math.max(0, Math.min(0.7, Number(parsed.wateringProgress) || 0)),
      readMemoryIds: Array.isArray(parsed.readMemoryIds)
        ? parsed.readMemoryIds.filter((id): id is string => typeof id === 'string' && config.recuerdos.some((memory) => memory.id === id))
        : [],
    }
  } catch {
    return { wateringProgress: 0, readMemoryIds: [] }
  }
}

export function resetProgress() {
  try { window.localStorage.removeItem(STORAGE_KEY) } catch { /* La experiencia sigue funcionando sin almacenamiento. */ }
  try { window.dispatchEvent(new Event('day-six:reset-progress')) } catch { /* El estado persistido ya quedó limpio. */ }
}

function splitMemoryText(value: string): string[] {
  const words = value.trim().split(/\s+/)
  const lines: string[] = []
  let line = ''
  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word
    if (next.length > 54 && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  })
  if (line) lines.push(line)
  return lines
}

export default function DaySixExperience({ onClose }: DaySixExperienceProps) {
  const storedRef = useRef<StoredTreeProgress>(readStoredProgress())
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<TreeCanvas | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const closeCardRef = useRef<HTMLButtonElement>(null)
  const memoryOpenTimerRef = useRef<number | null>(null)
  const memoryCloseTimerRef = useRef<number | null>(null)
  const [scene, setScene] = useState<Scene>(storedRef.current.wateringProgress >= 0.15 ? 3 : storedRef.current.wateringProgress >= 0.035 ? 2 : 1)
  const [progress, setProgress] = useState(storedRef.current.wateringProgress)
  const [readMemoryIds, setReadMemoryIds] = useState<string[]>(storedRef.current.readMemoryIds)
  const [paused, setPaused] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [hint, setHint] = useState(false)
  const [interactionKey, setInteractionKey] = useState(0)
  const [holding, setHolding] = useState(false)
  const [phraseKey, setPhraseKey] = useState(0)
  const [activeMemory, setActiveMemory] = useState<TreeMemory | null>(null)
  const [closingMemory, setClosingMemory] = useState(false)
  const [finaleActive, setFinaleActive] = useState(false)
  const [nameFormed, setNameFormed] = useState(false)
  const [showFinalLetter, setShowFinalLetter] = useState(false)
  const [replaying, setReplaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const musicStartedRef = useRef(false)

  useEffect(() => () => {
    if (memoryOpenTimerRef.current !== null) window.clearTimeout(memoryOpenTimerRef.current)
    if (memoryCloseTimerRef.current !== null) window.clearTimeout(memoryCloseTimerRef.current)
  }, [])

  const handleThreshold = useCallback((memoryId: string, index: number, threshold: number) => {
    console.info('[Árbol de recuerdos] Brota una hoja-recuerdo', {
      memoryId, index, progress: Number(threshold.toFixed(4)),
    })
  }, [])

  const handleMemorySelect = useCallback((memoryId: string) => {
    const memory = config.recuerdos.find((item) => item.id === memoryId)
    if (memory) {
      setHint(false)
      if (memoryOpenTimerRef.current !== null) window.clearTimeout(memoryOpenTimerRef.current)
      memoryOpenTimerRef.current = window.setTimeout(() => {
        memoryOpenTimerRef.current = null
        setActiveMemory(memory)
      }, 520)
    }
  }, [])

  const handleFinalReady = useCallback(() => {
    setScene(6)
    setPhraseKey((current) => current + 1)
    setFinaleActive(true)
    setHint(false)
  }, [])

  const handleNameFormed = useCallback(() => {
    setNameFormed(true)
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
      onMemorySelect: handleMemorySelect,
      onFinalReady: handleFinalReady,
      initialProgress: storedRef.current.wateringProgress,
      readMemoryIds: storedRef.current.readMemoryIds,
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
  }, [handleThreshold, handleMemorySelect, handleFinalReady])

  useEffect(() => {
    const reset = () => {
      if (memoryOpenTimerRef.current !== null) window.clearTimeout(memoryOpenTimerRef.current)
      if (memoryCloseTimerRef.current !== null) window.clearTimeout(memoryCloseTimerRef.current)
      memoryOpenTimerRef.current = null
      memoryCloseTimerRef.current = null
      engineRef.current?.resetProgress()
      setProgress(0)
      setReadMemoryIds([])
      setPaused(false)
      setHolding(false)
      setHint(false)
      setScene(1)
      setFinaleActive(false)
      setNameFormed(false)
      setShowFinalLetter(false)
      setActiveMemory(null)
      setClosingMemory(false)
      // El motor libera pendingMemoryId en markMemoryRead; el canvas recupera el foco.
    }
    window.addEventListener('day-six:reset-progress', reset)
    return () => window.removeEventListener('day-six:reset-progress', reset)
  }, [])

  useEffect(() => {
    engineRef.current?.togglePause(paused)
  }, [paused])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        wateringProgress: progress,
        readMemoryIds,
      }))
    } catch {
      // El guardado es opcional: nunca bloquea el árbol.
    }
  }, [progress, readMemoryIds])

  useEffect(() => {
    if (scene < 2 || paused || holding || activeMemory) return
    const timer = window.setTimeout(() => setHint(true), 6000)
    return () => window.clearTimeout(timer)
  }, [scene, paused, interactionKey, holding, activeMemory])

  const closeMemory = useCallback(() => {
    if (!activeMemory || closingMemory) return
    setClosingMemory(true)
    memoryCloseTimerRef.current = window.setTimeout(() => {
      engineRef.current?.markMemoryRead(activeMemory.id)
      setReadMemoryIds((current) => current.includes(activeMemory.id) ? current : [...current, activeMemory.id])
      setActiveMemory(null)
      setClosingMemory(false)
      memoryCloseTimerRef.current = null
      window.requestAnimationFrame(() => canvasRef.current?.focus())
    }, 650)
  }, [activeMemory, closingMemory])

  useEffect(() => {
    if (!activeMemory) return
    closeCardRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeMemory()
        return
      }
      if (event.key !== 'Tab' || !cardRef.current) return
      const focusable = Array.from(cardRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      ))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [activeMemory, closeMemory])

  useEffect(() => {
    if (!nameFormed || paused) return
    const timer = window.setTimeout(() => {
      setScene(7)
      setShowFinalLetter(true)
    }, 3000)
    return () => window.clearTimeout(timer)
  }, [nameFormed, paused])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = 0.22
    if (paused) audio.pause()
    else if (musicStartedRef.current) void audio.play().catch(() => undefined)
  }, [paused])

  useEffect(() => () => {
    const audio = audioRef.current
    if (audio) { audio.pause(); audio.currentTime = 0 }
  }, [])

  const handleReplay = useCallback(() => {
    setReplaying(true)
    const audio = audioRef.current
    if (audio) { audio.pause(); audio.currentTime = 0; audio.volume = 0.22 }
    musicStartedRef.current = Boolean(config.musica)
    if (audio && config.musica) void audio.play().catch(() => { musicStartedRef.current = false })
    resetProgress()
    window.setTimeout(() => setReplaying(false), 900)
  }, [])

  const handleClose = async () => {
    if (document.fullscreenElement && document.exitFullscreen) {
      try { await document.exitFullscreen() } catch { /* El cierre no depende del modo pantalla completa. */ }
    }
    onClose()
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    event.preventDefault()
    if (paused || activeMemory || closingMemory || finaleActive || showFinalLetter) return
    if (config.musica && audioRef.current && !musicStartedRef.current) {
      musicStartedRef.current = true
      audioRef.current.volume = 0.22
      void audioRef.current.play().catch(() => { musicStartedRef.current = false })
    }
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
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen()
      else await document.exitFullscreen()
    } catch {
      setFullscreen(Boolean(document.fullscreenElement))
    }
  }

  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  const phrase = scene >= 6
    ? config.frases.final
    : scene === 1
    ? config.frases.intro
    : scene === 2
      ? config.frases.regar
      : scene === 5
        ? config.frases.casi
        : readMemoryIds.length >= config.recuerdos.length - 1
          ? config.frases.casi
          : scene >= 4
            ? config.frases.hojas
            : progress >= 0.65
              ? config.frases.casi
              : config.frases.crecer

  const instruction = scene >= 6
    ? ''
    : scene === 1
      ? config.instrucciones.sembrar
      : scene >= 4
      ? config.instrucciones.hojas
      : config.instrucciones.regar

  const musicSource = config.musica ? resolvePublicAsset(config.musica) : undefined
  const globalProgress = getGlobalProgress(progress, readMemoryIds.length, config.recuerdos.length)
  const progressPercent = Math.round(globalProgress * 100)

  const experience = (
    <main className="day-six-experience" aria-label="Árbol de recuerdos">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        className="day-six-canvas"
        aria-label="Paisaje interactivo. Toca la semilla y mantén presionado hasta completar el árbol. Cuando termine de crecer, podrás tocar sus hojas para abrir los recuerdos."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={() => { setHolding(false); engineRef.current?.pointerUp() }}
      />

      <div className={`day-six-top-controls ${showFinalLetter ? "is-final" : ""}`}>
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

      {scene < 6 && <ProgressRing read={readMemoryIds.length} total={config.recuerdos.length} progress={globalProgress} />}

      {scene < 6 && <div className="day-six-progress-label" aria-live="polite">
        {progressPercent}% · {readMemoryIds.length} de {config.recuerdos.length} recuerdos
      </div>}

      {hint && scene >= 2 && !paused && !activeMemory && (
        <div className="day-six-hint" aria-hidden="true">✧ Termina de hacerlo crecer; después podrás abrir cada hoja ✧</div>
      )}

      <p className="day-six-instruction" key={scene}>{instruction}</p>
      {paused && <div className="day-six-paused">EN PAUSA</div>}
      <span className="day-six-scene-index" aria-hidden="true">DÍA 06 · {String(scene).padStart(2, '0')}/07</span>

      {finaleActive && !showFinalLetter && (
        <FallingLeaves name={config.nombre} paused={paused} onNameFormed={handleNameFormed} />
      )}
      {showFinalLetter && (
        <FinalLetter carta={config.cartaFinal} paused={paused} onReplay={handleReplay} />
      )}
      {replaying && <div className="day-six-replay-fade" aria-hidden="true" />}
      {musicSource && <audio ref={audioRef} src={musicSource} loop preload="none" /> }

      {activeMemory && (
        <div className={`day-six-memory-backdrop ${closingMemory ? "is-closing" : ""}`} onClick={closeMemory}>
          <div
            ref={cardRef}
            className={`day-six-memory-card ${closingMemory ? "is-closing" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={`Recuerdo: ${activeMemory.titulo}`}
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
          >
            <button ref={closeCardRef} type="button" className="day-six-memory-close" onClick={closeMemory} aria-label="Cerrar recuerdo">
              <X size={17} />
            </button>
            <div className="day-six-memory-paper">
              {activeMemory.foto && (
                <figure className="day-six-memory-photo">
                  <img src={resolvePublicAsset(activeMemory.foto)} alt={`Fotografía del recuerdo: ${activeMemory.titulo}`} onError={(event) => { event.currentTarget.style.display = "none" }} />
                </figure>
              )}
              <h2>{activeMemory.titulo}</h2>
              <time>{activeMemory.fecha}</time>
              <p className="day-six-memory-copy">{splitMemoryText(activeMemory.texto).map((line, index) => <span key={index} style={{ animationDelay: `${0.42 + index * 0.18}s` }}>{line}</span>)}</p>
              <span className="day-six-memory-ornament" aria-hidden="true">✧</span>
            </div>
          </div>
        </div>
      )}
    </main>
  )

  return createPortal(experience, document.body)
}
