import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, Heart, Play } from 'lucide-react'
import './day25.css'

// Cuando el video esté subido a Drive, reemplaza este valor por el ID del archivo.
// Ejemplo de enlace: https://drive.google.com/file/d/ID_DEL_ARCHIVO/view
const GOOGLE_DRIVE_FILE_ID = '1ylu09YLkWdofqhEmgRDhC8vIoSp696gN'
const STORAGE_KEY = 'adviento_dia25_video_visto_v1'
const hasDriveVideo = GOOGLE_DRIVE_FILE_ID !== 'REEMPLAZAR_CON_ID_DEL_VIDEO' && GOOGLE_DRIVE_FILE_ID.trim().length > 0
const DRIVE_PREVIEW_URL = hasDriveVideo
  ? `https://drive.google.com/file/d/${GOOGLE_DRIVE_FILE_ID}/preview`
  : ''

interface Day25Props {
  onClose: () => void
}

export default function Day25({ onClose }: Day25Props) {
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [markedSeen, setMarkedSeen] = useState(false)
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

  function markAsSeen() {
    try {
      localStorage.setItem(STORAGE_KEY, 'true')
      setStorageAvailable(true)
    } catch {
      setStorageAvailable(false)
    }
    setMarkedSeen(true)
  }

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

            <div className={`d25-frame ${started ? 'has-started' : ''}`}>
              <div className="d25-frame-inner">
                {started && hasDriveVideo ? (
                  <iframe
                    className="d25-drive-embed"
                    src={DRIVE_PREVIEW_URL}
                    title="Mi Mensaje de Navidad"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <div className="d25-drive-placeholder">
                    {!hasDriveVideo ? (
                      <>
                        <span className="d25-drive-symbol">♡</span>
                        <strong>Tu mensaje está casi listo</strong>
                        <small>Estamos preparando el video para que puedas verlo aquí.</small>
                      </>
                    ) : (
                      <button type="button" className="d25-play-overlay" onClick={() => setStarted(true)} aria-label="Reproducir mi mensaje">
                        <span className="d25-play-orbit"><Play size={31} fill="currentColor" /></span>
                        <span>Presiona para escucharme</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {started && hasDriveVideo && (
              <button type="button" className="d25-finished-watching" onClick={() => setFinished(true)}>
                Ya terminé de ver tu mensaje <Heart size={14} />
              </button>
            )}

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
