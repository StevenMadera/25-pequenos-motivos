import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, Heart, Volume2, VolumeX, Sparkles, Wine } from 'lucide-react'
import './day24.css'

interface Day24Props { onClose: () => void }

const STORAGE_KEY = 'adviento_dia24_brindis_nochebuena_v1'

const toasts = [
  {
    id: 'mom',
    name: 'Mi mamá',
    icon: '🌷',
    glass: 'copa-flute',
    message: 'Por mi mamá, porque desde el primer momento compartió contigo sonrisas, conversaciones y ese cariño que hace que te sientas en casa.',
  },
  {
    id: 'brother',
    name: 'Mi hermano',
    icon: '🥃',
    glass: 'copa-old-fashioned',
    message: 'Por mi hermano, por los chistes, las risas y esas conversaciones que hicieron que entre ustedes hubiera tanta confianza.',
  },
  {
    id: 'friends',
    name: 'Mis amigos',
    icon: '🎉',
    glass: 'copa-wine',
    message: 'Por mis amigos, porque entre preguntas, bromas y risas lograron que te sintieras parte de nuestro parche.',
  },
] as const

const finalToast = 'Por nosotros, por todo lo bonito que vivimos este año, por lo que hemos construido y por todos los momentos que todavía nos esperan. Que nunca nos falten motivos para brindar juntos.'
const closing = 'Feliz Nochebuena, mi persona favorita. Gracias por este año. Te quiero.'

type ToastId = typeof toasts[number]['id'] | 'us'

function playChime(finale = false) {
  try {
    const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) return
    const context = new AudioCtor()
    const notes = finale ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 783.99]
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      const start = context.currentTime + index * .11
      gain.gain.setValueAtTime(.0001, start)
      gain.gain.exponentialRampToValueAtTime(finale ? .045 : .025, start + .025)
      gain.gain.exponentialRampToValueAtTime(.0001, start + .38)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + .4)
      if (index === notes.length - 1) oscillator.onended = () => void context.close()
    })
  } catch { /* El sonido es opcional. */ }
}

function Glass({ type, active, done, locked }: { type: string; active: boolean; done: boolean; locked?: boolean }) {
  return (
    <span className={`d24-glass-art ${type} ${active ? 'is-active' : ''} ${done ? 'is-done' : ''} ${locked ? 'is-locked' : ''}`} aria-hidden="true">
      <i className="d24-glass-bowl" />
      <i className="d24-glass-stem" />
      <i className="d24-glass-foot" />
      <i className="d24-glass-liquid" />
      <i className="d24-glass-shine" />
    </span>
  )
}

export default function Day24({ onClose }: Day24Props) {
  const [completed, setCompleted] = useState<ToastId[]>([])
  const [activeId, setActiveId] = useState<ToastId | null>(null)
  const [sound, setSound] = useState(true)
  const [finale, setFinale] = useState(false)
  const [storageReady, setStorageReady] = useState(false)

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow
    const previousHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousBodyOverflow
      document.documentElement.style.overflow = previousHtmlOverflow
    }
  }, [])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') as { completed?: ToastId[]; finale?: boolean } | null
      if (saved && Array.isArray(saved.completed)) {
        setCompleted(saved.completed.filter(id => [...toasts.map(item => item.id), 'us'].includes(id)))
        setFinale(Boolean(saved.finale))
      }
    } catch { /* La experiencia funciona también sin almacenamiento. */ }
    setStorageReady(true)
  }, [])

  useEffect(() => {
    if (!storageReady) return
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ completed, finale })) }
    catch { /* La persistencia es opcional. */ }
  }, [completed, finale, storageReady])

  const count = completed.filter(id => id !== 'us').length
  const activeToast = useMemo(() => activeId === 'us'
    ? { name: 'Paula y Steven', icon: '❤️', message: finalToast }
    : toasts.find(item => item.id === activeId), [activeId])

  function openToast(id: ToastId) {
    if (id === 'us' && count !== toasts.length) return
    setActiveId(id)
    if (sound) playChime(id === 'us')
  }

  function markComplete() {
    if (!activeId) return
    if (activeId === 'us') {
      setCompleted(current => current.includes('us') ? current : [...current, 'us'])
      setFinale(true)
    } else {
      setCompleted(current => current.includes(activeId) ? current : [...current, activeId])
    }
    setActiveId(null)
  }

  const isAllDone = completed.includes('us')

  return createPortal(
    <main
      className="day24"
      role="dialog"
      aria-modal="true"
      aria-label="Día 24: Brindis de Nochebuena"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2147483000,
        width: '100vw',
        height: '100vh',
        minHeight: '100dvh',
        maxHeight: '100dvh',
        overflowY: 'auto',
        overflowX: 'hidden',
        margin: 0,
        boxSizing: 'border-box',
      }}
    >
      <div className="d24-window" aria-hidden="true"><span /><i /><b /></div>
      <div className="d24-snow" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 7) % 100}%`, animationDelay: `${(i % 9) * -.8}s`, animationDuration: `${9 + (i % 6)}s` }} />)}</div>
      <header className="d24-header">
        <button type="button" className="d24-back" onClick={onClose}><ArrowLeft size={16} /> Volver</button>
        <span className="d24-eyebrow">24 DE DICIEMBRE · NOCHEBUENA</span>
        <h1>Un brindis por <em>lo nuestro</em></h1>
        <p>Esta noche quiero brindar por las personas que hicieron que este año se sintiera todavía más bonito.</p>
        <div className="d24-names">STEVEN <Heart size={12} fill="currentColor" /> PAULA</div>
      </header>

      <section className="d24-table-scene" aria-label="Mesa de Nochebuena con cuatro copas">
        <div className="d24-garland"><span>✦</span><i /><span>✧</span><i /><span>✦</span><i /><span>✧</span><i /><span>✦</span></div>
        <div className="d24-candles" aria-hidden="true"><span /><span /></div>
        <div className="d24-tabletop">
          <div className="d24-place-settings">
            {toasts.map((item, index) => {
              const done = completed.includes(item.id)
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  className={`d24-place d24-place-${index + 1} ${done ? 'is-done' : ''} ${activeId === item.id ? 'is-selected' : ''}`}
                  onClick={() => openToast(item.id)}
                  whileTap={{ scale: .94 }}
                  aria-label={`Brindar por ${item.name}${done ? ', brindis completado' : ''}`}
                >
                  <span className="d24-place-icon">{item.icon}</span>
                  <Glass type={item.glass} active={activeId === item.id} done={done} />
                  <span className="d24-place-name">{item.name}</span>
                  <span className="d24-place-status">{done ? <><Check size={11} /> Brindado</> : 'Toca para brindar'}</span>
                </motion.button>
              )
            })}
            <motion.button
              type="button"
              className={`d24-place d24-place-us d24-special-place ${count < 3 ? 'is-locked' : ''} ${completed.includes('us') ? 'is-done' : ''}`}
              onClick={() => openToast('us')}
              whileTap={count === 3 ? { scale: .94 } : undefined}
              disabled={count < 3}
              aria-label={count < 3 ? 'La copa de Paula y Steven se desbloquea al completar los otros brindis' : 'Brindar por Paula y Steven'}
            >
              <span className="d24-place-icon">❤️</span>
              <Glass type="copa-couple" active={activeId === 'us'} done={completed.includes('us')} locked={count < 3} />
              <span className="d24-place-name">Paula y Steven</span>
              <span className="d24-place-status">{completed.includes('us') ? <><Check size={11} /> Nuestro brindis</> : count < 3 ? 'Se desbloquea al final' : 'Nuestro momento'}</span>
            </motion.button>
          </div>
          <div className="d24-table-edge" />
        </div>
        <div className="d24-table-caption">UNA MESA, MUCHAS PERSONAS QUERIDAS</div>
      </section>

      <section className="d24-progress">
        <div className="d24-progress-copy"><span>BRINDIS COMPARTIDOS</span><strong>{count} / 3</strong></div>
        <div className="d24-progress-track"><span style={{ width: `${count / 3 * 100}%` }} /></div>
        <p>{count < 3 ? 'Puedes brindar por ellos en el orden que quieras. Nuestra copa espera al final.' : 'Ya brindamos por ellos. Ahora queda nuestro brindis especial.'}</p>
      </section>

      <div className="d24-controls">
        <button type="button" className="d24-sound" onClick={() => setSound(value => !value)}>{sound ? <Volume2 size={15} /> : <VolumeX size={15} />} Sonido {sound ? 'activado' : 'apagado'}</button>
        <span><Wine size={15} /> {isAllDone ? 'Nochebuena para recordar' : 'Toca una copa para comenzar'}</span>
      </div>

      <AnimatePresence>
        {activeToast && (
          <motion.div className="d24-toast-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveId(null)}>
            <motion.article className="d24-toast-card" role="dialog" aria-modal="true" aria-labelledby="d24-toast-title" initial={{ opacity: 0, y: 25, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 15, scale: .97 }} onClick={event => event.stopPropagation()}>
              <button type="button" className="d24-modal-close" onClick={() => setActiveId(null)} aria-label="Cerrar">×</button>
              <span className="d24-toast-icon">{activeToast.icon}</span>
              <span className="d24-toast-kicker">{activeId === 'us' ? 'EL BRINDIS MÁS ESPECIAL' : 'UN BRINDIS DE NOCHEBUENA'}</span>
              <h2 id="d24-toast-title">¡Un brindis especial!</h2>
              <p>{activeToast.message}</p>
              <div className="d24-toast-divider"><span />♡<span /></div>
              <button type="button" className="d24-toast-confirm" onClick={markComplete}>{activeId === 'us' ? 'Brindar por nosotros' : 'Chin chin'} <Sparkles size={16} /></button>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {finale && (
          <motion.div className="d24-finale" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="d24-confetti" aria-hidden="true">{Array.from({ length: 46 }, (_, i) => <i key={i} style={{ left: `${(i * 29 + 3) % 100}%`, animationDelay: `${(i % 12) * -.22}s`, animationDuration: `${2.4 + (i % 7) * .3}s` }}>{['✦', '♡', '●', '✧'][i % 4]}</i>)}</div>
            <article className="d24-finale-card">
              <span className="d24-finale-ornament">✦　♡　✦</span>
              <span className="d24-toast-kicker">NUESTRO BRINDIS</span>
              <h2>Por todos los momentos que vienen.</h2>
              <p>{finalToast}</p>
              <div className="d24-toast-divider"><span />♡<span /></div>
              <p className="d24-closing">{closing}</p>
              <div className="d24-signature">Paula <Heart size={15} fill="currentColor" /> Steven</div>
              <button type="button" className="d24-toast-confirm" onClick={onClose}>Guardar este momento <Heart size={15} /></button>
            </article>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="d24-footer">HECHO CON AMOR, PARA NUESTRA NOCHEBUENA <Heart size={11} fill="currentColor" /></footer>
    </main>,
    document.documentElement,
  )
}
