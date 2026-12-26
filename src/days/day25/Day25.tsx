import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  Check,
  Heart,
  Maximize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react'
import './day25.css'

interface Day25Props {
  onClose: () => void
}

const VIDEO_SRC = `${import.meta.env.BASE_URL}assets/videos/dia25.mp4`
const STORAGE_KEY = 'adviento_dia25_video_visto_v1'

type VideoElementWithWebkitFullscreen = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void
}

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) return '0:00'
  const minutes = Math.floor(value / 60)
  const seconds = Math.floor(value % 60)
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export default function Day25({ onClose }: Day25Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [finished, setFinished] = useState(false)
  const [markedSeen, setMarkedSeen] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const [storageAvailable, setStorageAvailable] = useState(true)

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow
    const previousHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    try {
      setMarkedSeen(localStorage.getItem(STORAGE_KEY) === 'true')
    } catch {
      setStorageAvailable(false)
    }

    return () => {
      document.body.style.overflow = previousBodyOverflow
      document.documentElement.style.overflow = previousHtmlOverflow
    }
  }, [])

  useEffect(() => {
    return () => {
      videoRef.current?.pause()
    }
  }, [])

  async function startVideo() {
    const video = videoRef.current
    if (!video) return

    setVideoError(false)
    try {
      await video.play()
      setStarted(true)
      setPlaying(true)
    } catch {
      setPlaying(false)
      setVideoError(true)
    }
  }

  async function togglePlayback() {
    const video = videoRef.current
    if (!video) return

    if (video.paused) {
      try {
        await video.play()
        setPlaying(true)
      } catch {
        setPlaying(false)
      }
    } else {
      video.pause()
      setPlaying(false)
    }
  }

  function toggleMute() {
    const video = videoRef.current
    if (!video) return
    video.muted = !video.muted
    setMuted(video.muted)
  }

  function seek(value: number) {
    const video = videoRef.current
    if (!video || !Number.isFinite(value)) return
    video.currentTime = value
    setCurrentTime(value)
  }

  async function enterFullscreen() {
    const frame = frameRef.current
    const video = videoRef.current as VideoElementWithWebkitFullscreen | null
    if (!frame) return

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else if (frame.requestFullscreen) {
        await frame.requestFullscreen()
      } else {
        video?.webkitEnterFullscreen?.()
      }
    } catch {
      // Algunos navegadores móviles gestionan la pantalla completa desde el video.
      video?.webkitEnterFullscreen?.()
    }
  }

  function markAsSeen() {
    try {
      localStorage.setItem(STORAGE_KEY, 'true')
      setStorageAvailable(true)
    } catch {
      setStorageAvailable(false)
    }
    setMarkedSeen(true)
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return createPortal(
    <main className={`day25 ${started ? 'is-playing' : ''} ${finished ? 'is-finished' : ''}`} role="dialog" aria-modal="true" aria-label="Día 25: Mi Mensaje de Navidad">
      <div className="d25-grain" aria-hidden="true" />
      <div className="d25-glow d25-glow-one" aria-hidden="true" />
      <div className="d25-glow d25-glow-two" aria-hidden="true" />
      <div className="d25-stars" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => (
          <i key={index} style={{
            left: `${(index * 43 + 9) % 100}%`,
            top: `${(index * 31 + 7) % 100}%`,
            animationDelay: `${(index % 7) * -.7}s`,
            animationDuration: `${7 + (index % 5)}s`,
          }} />
        ))}
      </div>

      <header className="d25-header">
        <button type="button" className="d25-back" onClick={onClose} aria-label="Volver al calendario">
          <ArrowLeft size={16} />
          <span>Volver al calendario</span>
        </button>
        <span className="d25-date">DÍA 25 · NAVIDAD 2026</span>
        <h1>Mi Mensaje <em>de Navidad</em></h1>
        <div className="d25-names">STEVEN <Heart size={11} fill="currentColor" /> PAULA</div>
      </header>

      <AnimatePresence mode="wait">
        {!finished ? (
          <motion.section
            key="video"
            className="d25-main"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: .65 }}
          >
            {!started && (
              <motion.div className="d25-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .2, duration: .9 }}>
                <p>PARA MI PELIRROJA BONITA</p>
                <h2>Hay algo que quiero decirte...</h2>
                <div className="d25-rule"><span />♡<span /></div>
                <blockquote>
                  Llegaste hasta el último día. Esta vez no preparé un juego ni una sorpresa para descubrir. Esta vez quiero que simplemente me escuches.
                </blockquote>
              </motion.div>
            )}

            <div className={`d25-frame ${started ? 'has-started' : ''}`} ref={frameRef}>
              <div className="d25-frame-inner">
                <video
                  ref={videoRef}
                  className="d25-video"
                  src={VIDEO_SRC}
                  preload="metadata"
                  playsInline
                  disablePictureInPicture
                  controls={false}
                  onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
                  onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onEnded={() => {
                    setPlaying(false)
                    setFinished(true)
                  }}
                  onError={() => {
                    setPlaying(false)
                    setVideoError(true)
                  }}
                />

                {!started && !videoError && (
                  <button type="button" className="d25-play-overlay" onClick={() => void startVideo()} aria-label="Reproducir mi mensaje">
                    <span className="d25-play-orbit"><Play size={31} fill="currentColor" /></span>
                    <span>Presiona para escucharme</span>
                  </button>
                )}

                {videoError && !started && (
                  <div className="d25-video-error">
                    <span>No pudimos cargar el video todavía.</span>
                    <small>Comprueba que dia25.mp4 esté en public/assets/videos/ y vuelve a intentarlo.</small>
                    <button type="button" onClick={() => { setVideoError(false); void startVideo() }}>Intentar de nuevo</button>
                  </div>
                )}

                {started && (
                  <div className="d25-video-controls" aria-label="Controles del video">
                    <button type="button" onClick={() => void togglePlayback()} aria-label={playing ? 'Pausar video' : 'Reproducir video'}>
                      {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                    </button>
                    <span className="d25-time">{formatTime(currentTime)}</span>
                    <input
                      className="d25-progress"
                      type="range"
                      min="0"
                      max={duration || 0}
                      step="0.1"
                      value={Math.min(currentTime, duration || 0)}
                      onChange={(event) => seek(Number(event.target.value))}
                      aria-label="Progreso del video"
                      style={{ '--d25-progress': `${progress}%` } as CSSProperties}
                    />
                    <span className="d25-time">{formatTime(duration)}</span>
                    <button type="button" onClick={toggleMute} aria-label={muted ? 'Activar sonido' : 'Silenciar'}>
                      {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>
                    <button type="button" onClick={() => void enterFullscreen()} aria-label="Pantalla completa">
                      <Maximize size={17} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {!started && (
              <motion.p className="d25-signoff" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .8 }}>
                CON TODO MI AMOR, STEVEN
              </motion.p>
            )}
          </motion.section>
        ) : (
          <motion.section
            key="finale"
            className="d25-finale"
            initial={{ opacity: 0, scale: .985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
          >
            <div className="d25-finale-ornament">✦　♡　✦</div>
            <span className="d25-date">EL ÚLTIMO DE LOS 25 MOTIVOS</span>
            <h2>Y hasta aquí llegaron los 25 días de pequeños motivos.</h2>
            <p>Pero las razones para elegirte no se terminan hoy.</p>
            <div className="d25-finale-divider"><span />♡<span /></div>
            <p className="d25-finale-small">El calendario termina aquí. Lo que quiero vivir contigo, no.</p>
            <div className="d25-signature">Steven <Heart size={15} fill="currentColor" /> Paula</div>
            <div className="d25-final-actions">
              <button type="button" className={`d25-mark-button ${markedSeen ? 'is-marked' : ''}`} onClick={markAsSeen} disabled={markedSeen}>
                {markedSeen ? <Check size={17} /> : <Heart size={16} />}
                {markedSeen ? 'Visto' : 'Marcar como visto'}
              </button>
              <button type="button" className="d25-return-button" onClick={onClose}>
                <ArrowLeft size={16} /> Volver al calendario
              </button>
            </div>
            {!storageAvailable && <span className="d25-storage-note">Este navegador no permitió guardar el estado del recuerdo.</span>}
          </motion.section>
        )}
      </AnimatePresence>
      <footer className="d25-footer">UN ÚLTIMO DETALLE, DE LOS MUCHOS QUE AÚN QUIERO DARTE <Heart size={10} fill="currentColor" /></footer>
    </main>,
    document.documentElement,
  )
}
