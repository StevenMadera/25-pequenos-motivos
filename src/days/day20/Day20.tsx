import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Heart, RotateCcw, Volume2, VolumeX, Sparkles, Check, PenLine } from 'lucide-react'
import './day20.css'
import './day20-instructions.css'

interface Day20Props { onClose: () => void }
type Point = { x: number; y: number; color: string; time: number }
type HeartMark = { x: number; y: number; time: number }
const PHRASES = ['Noches en el mirador', 'Tus ojos bonitos', 'Nuestras locuras', 'Mi pelirroja favorita', 'Mil planes por vivir', 'Nuestro futuro hogar', 'Tú y yo, siempre']
const STORAGE_KEY = 'adviento_dia20_pista_recuerdos_v1'

export default function Day20({ onClose }: Day20Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const points = useRef<Point[]>([])
  const hearts = useRef<HeartMark[]>([])
  const frame = useRef(0)
  const strokeStartRef = useRef(0)
  const [active, setActive] = useState(false)
  const [showFinale, setShowFinale] = useState(false)
  const [sound, setSound] = useState(false)
  const [saved, setSaved] = useState(false)
  const [written, setWritten] = useState<string[]>([])
  const [selectedPhrase, setSelectedPhrase] = useState<string | null>(null)
  const [hasStroke, setHasStroke] = useState(false)
  const [heartCount, setHeartCount] = useState(0)
  const [toast, setToast] = useState('')

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }, [])

  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      if (Array.isArray(data.written)) setWritten(data.written.filter((v: unknown) => typeof v === 'string'))
      if (Number.isFinite(data.heartCount)) setHeartCount(data.heartCount)
      setSaved(Boolean(data.saved))
    } catch { /* La experiencia funciona sin almacenamiento. */ }
  }, [])

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ written, heartCount, saved })) } catch { /* Persistencia opcional. */ }
  }, [written, heartCount, saved])

  useEffect(() => {
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    return () => window.removeEventListener('resize', resizeCanvas)
  }, [resizeCanvas])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    ctx.clearRect(0, 0, width, height)
    const now = performance.now()
    // Conserva los trazos el tiempo suficiente para escribir una frase completa.
    points.current = points.current.filter(p => now - p.time < 120000)
    for (let i = 1; i < points.current.length; i++) {
      const a = points.current[i - 1], b = points.current[i]
      const alpha = Math.max(0, 1 - (now - b.time) / 120000)
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = b.color
      ctx.shadowColor = b.color
      ctx.shadowBlur = 13
      ctx.lineWidth = 3.4
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
      ctx.restore()
    }
    hearts.current = hearts.current.filter(mark => now - mark.time < 120000)
    for (const mark of hearts.current) {
      const alpha = Math.max(0, 1 - (now - mark.time) / 120000)
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(mark.x, mark.y)
      ctx.beginPath()
      ctx.moveTo(0, 10)
      ctx.bezierCurveTo(-30, -9, -19, -27, 0, -12)
      ctx.bezierCurveTo(19, -27, 30, -9, 0, 10)
      ctx.strokeStyle = '#f5d77a'
      ctx.lineWidth = 2.6
      ctx.shadowColor = '#f5d77a'
      ctx.shadowBlur = 15
      ctx.stroke()
      ctx.font = '600 10px DM Sans'
      ctx.textAlign = 'center'
      ctx.fillStyle = '#f5d77a'
      ctx.fillText('S + P', 0, -2)
      ctx.restore()
    }
    frame.current = requestAnimationFrame(draw)
  }, [])

  useEffect(() => {
    frame.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame.current)
  }, [draw])

  function addPoint(event: ReactPointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const color = points.current.length % 2 === 0 ? '#eaf7ff' : '#f5d77a'
    points.current.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, color, time: performance.now() })
  }
  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drawing.current = true
    strokeStartRef.current = points.current.length
    setActive(true)
    addPoint(event)
  }
  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return
    event.preventDefault()
    addPoint(event)
  }
  function handlePointerUp() {
    if (!drawing.current) return
    drawing.current = false
    setActive(false)
    const pointsAdded = points.current.length - strokeStartRef.current
    if (selectedPhrase && pointsAdded > 0) {
      setHasStroke(true)
      setToast('¡Trazo recibido! Ahora pulsa “Terminé de escribir”.')
      window.setTimeout(() => setToast(''), 2600)
    }
  }
  function clearIce() {
    points.current = []
    hearts.current = []
    setHasStroke(false)
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
  }
  function writePhrase(phrase: string) {
    if (written.includes(phrase)) return
    setSelectedPhrase(phrase)
    setHasStroke(false)
    setToast('Frase elegida. Ahora escríbela sobre el hielo.')
    window.setTimeout(() => setToast(''), 2200)
  }
  function confirmPhrase() {
    if (!selectedPhrase || !hasStroke) return
    setWritten(current => current.includes(selectedPhrase) ? current : [...current, selectedPhrase])
    setToast('¡Recuerdo escrito y guardado! ♡')
    window.setTimeout(() => setToast(''), 2000)
    setSelectedPhrase(null)
    setHasStroke(false)
  }
  function addHeart() {
    const canvas = canvasRef.current
    if (canvas) hearts.current.push({ x: canvas.clientWidth / 2, y: canvas.clientHeight * .66, time: performance.now() })
    setHeartCount(value => value + 1)
    setToast('S + P ♡')
    window.setTimeout(() => setToast(''), 1600)
    if (sound) playSkateTone()
  }

  return <main className="day20" role="dialog" aria-modal="true" aria-label="Día 20: Pista de Patinaje">
    <div className="d20-sky" aria-hidden="true" />
    <div className="d20-lights" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/></div>
    <div className="d20-snow" aria-hidden="true">{Array.from({length:34},(_,i)=><i key={i} style={{left:`${(i*37+5)%100}%`,animationDelay:`${(i%11)*-.9}s`,animationDuration:`${9+i%8}s`,opacity:.25+(i%5)*.12}}/>)}</div>
    <header className="d20-header">
      <button className="d20-back" onClick={onClose} type="button"><ArrowLeft size={16}/> Volver</button>
      <span className="d20-eyebrow">DÍA 20 · UNA NOCHE PARA NOSOTROS</span>
      <h1>Pista <em>de</em> Patinaje</h1>
      <p>Deja tus recuerdos dibujados sobre el hielo.</p>
      <span className="d20-star">✧　✦　✧</span>
    </header>

    <section className="d20-howto" aria-label="Instrucciones para usar la pista">
      <div className="d20-howto-title"><PenLine size={17}/> ¿CÓMO JUGAR?</div>
      <div className="d20-howto-steps">
        <div><b>1</b><span><strong>Elige un recuerdo</strong><small>Toca una de las siete frases de la lista.</small></span></div>
        <div><b>2</b><span><strong>Escríbelo en el hielo</strong><small>Desliza tu dedo sobre la pista dibujando las letras. Puedes hacer varios trazos.</small></span></div>
        <div><b>3</b><span><strong>Confirma que terminaste</strong><small>Cuando acabes, pulsa “Marcar frase como escrita”.</small></span></div>
      </div>
      <p className="d20-howto-note">No necesitas escribir perfecto. Es una pequeña huella tuya en nuestra pista. ♡</p>
    </section>

    <section className="d20-rink" aria-label="Pista de hielo para dibujar">
      <div className="d20-moon" aria-hidden="true"/>
      <div className="d20-trees" aria-hidden="true"><i/><i/><i/><i/><i/></div>
      <div className="d20-rink-glow" aria-hidden="true"/>
      <div className="d20-skater" aria-hidden="true">
        <svg viewBox="0 0 100 180" role="img" aria-label="Silueta de una patinadora pelirroja">
          <defs><linearGradient id="d20dress" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f8f4ed"/><stop offset="1" stopColor="#a9c6e7"/></linearGradient></defs>
          <path d="M48 36c-10-2-15-12-10-22 4-9 16-11 23-4 8 8 3 22-6 26" fill="#bd6847"/>
          <path d="M38 18c-7-9 1-19 13-16 12 2 17 13 10 23l-5-11-15 8Z" fill="#a94f35"/>
          <path d="M44 34 57 35 62 57 39 58Z" fill="#e8d8c8"/>
          <path d="M39 54Q50 60 63 54L76 101Q52 112 25 99Z" fill="url(#d20dress)" stroke="#dbe8f7" strokeWidth="2"/>
          <path d="M40 42 22 66 10 82M59 43 75 58 88 49" fill="none" stroke="#e8d8c8" strokeWidth="7" strokeLinecap="round"/>
          <path d="M43 101 34 145 21 164M59 102 69 139 83 157" fill="none" stroke="#e8d8c8" strokeWidth="8" strokeLinecap="round"/>
          <path d="M10 84 4 87M87 49 94 46" stroke="#bd6847" strokeWidth="3" strokeLinecap="round"/>
          <path d="M10 168h19M75 161h18" stroke="#eaf7ff" strokeWidth="4" strokeLinecap="round"/>
        </svg>
      </div>
      <canvas ref={canvasRef} className="d20-canvas" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} onLostPointerCapture={handlePointerUp} aria-label="Desliza el dedo para escribir sobre el hielo"/>
      <div className="d20-rink-caption" aria-hidden="true">Sigue el brillo. Deja aquí un pedacito de nosotros.</div>
      {!active && <div className="d20-draw-hint"><span>✧</span> {selectedPhrase ? 'Escribe aquí: ' + selectedPhrase : 'Elige una frase y luego escríbela aquí'} <span>✧</span></div>}
    </section>

    <section className="d20-controls">
      <div className="d20-section-heading"><span>PEQUEÑOS RECUERDOS</span><i/></div>
      <p className="d20-instruction">{selectedPhrase ? 'Tu frase elegida: “' + selectedPhrase + '”. Escríbela en la pista; puedes levantar y volver a apoyar el dedo para completar las letras.' : 'Toca una frase para seleccionarla. Después, escríbela con tu dedo sobre el hielo. También puedes dibujar libremente.'}</p>
      <div className="d20-phrase-list">
        {PHRASES.map((phrase,index)=><button type="button" key={phrase} onClick={()=>writePhrase(phrase)} disabled={written.includes(phrase)} className={written.includes(phrase)?'is-written':selectedPhrase===phrase?'is-selected':''}><span>{String(index+1).padStart(2,'0')}</span>{phrase}<b>{written.includes(phrase)?'✓':selectedPhrase===phrase?'…':'＋'}</b></button>)}
      </div>
      {selectedPhrase && <div className={`d20-confirm-phrase ${hasStroke ? 'has-stroke' : 'waiting-stroke'}`} role="status" aria-live="polite">
        <span><strong>{hasStroke ? '¡Tu recuerdo ya está dibujado!' : 'Ahora escribe sobre el hielo.'}</strong><small>{hasStroke ? 'Si ya terminaste, toca el botón para guardar este recuerdo.' : 'Desliza el dedo o el mouse sobre la pista. Al levantarlo, aparecerá aquí la opción para terminar.'}</small></span>
        <button type="button" onClick={confirmPhrase} disabled={!hasStroke}><Check size={15}/> Terminé de escribir</button>
      </div>}
      <div className="d20-actions">
        <button type="button" onClick={addHeart}><Heart size={16}/> Dibujar corazón S + P</button>
        <button type="button" onClick={clearIce}><RotateCcw size={15}/> Limpiar hielo</button>
        <button type="button" onClick={()=>setSound(value=>!value)}>{sound?<Volume2 size={15}/>:<VolumeX size={15}/>} Sonido {sound?'activado':'apagado'}</button>
      </div>
      <div className="d20-progress"><span>{written.length} de 7 recuerdos escritos</span><span>{heartCount} corazones S + P</span></div>
      <button type="button" className="d20-finale-trigger" onClick={()=>setShowFinale(true)}><Sparkles size={16}/> Leer nuestro último deseo</button>
    </section>
    <footer className="d20-footer">UNA PISTA IMAGINARIA, MUCHAS GANAS DE UNA REAL ♡</footer>
    <AnimatePresence>{toast&&<motion.div className="d20-toast" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}}>{toast}</motion.div>}</AnimatePresence>
    <AnimatePresence>{showFinale&&<motion.div className="d20-modal" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setShowFinale(false)}>
      <motion.article className="d20-final-card" initial={{opacity:0,y:20,scale:.96}} animate={{opacity:1,y:0,scale:1}} onClick={event=>event.stopPropagation()}>
        <button type="button" className="d20-close" onClick={()=>setShowFinale(false)} aria-label="Cerrar">×</button>
        <span className="d20-final-ornament">✧　♡　✧</span><span className="d20-eyebrow">UN DESEO PARA LOS DOS</span>
        <h2>Ojalá algún día...</h2>
        <p>Ojalá algún día podamos cambiar esta pista imaginaria por una de verdad, tomarnos de la mano y patinar juntos.</p>
        <div className="d20-signature">S + P <span>♡</span></div>
        <button type="button" className="d20-save" onClick={()=>setSaved(true)}><Heart size={16} fill={saved?'currentColor':'none'}/>{saved?'Este deseo ya es nuestro':'Guardar este deseo'}</button>
        <button type="button" className="d20-return" onClick={()=>setShowFinale(false)}>Volver a la pista</button>
      </motion.article>
    </motion.div>}</AnimatePresence>
  </main>
}
function playSkateTone() {
  try {
    const Audio = window.AudioContext || (window as typeof window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
    if (!Audio) return
    const context = new Audio(), oscillator = context.createOscillator(), gain = context.createGain()
    oscillator.type='sine'; oscillator.frequency.value=660
    gain.gain.setValueAtTime(.0001,context.currentTime); gain.gain.exponentialRampToValueAtTime(.035,context.currentTime+.025); gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+.22)
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime+.24); oscillator.onended=()=>void context.close()
  } catch { /* Audio opcional. */ }
}
