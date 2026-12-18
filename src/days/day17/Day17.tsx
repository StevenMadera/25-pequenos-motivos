import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Bike, BookHeart, Check, Clapperboard, House, Lightbulb, MapPin, MoonStar, Music2, Utensils, Volume2, VolumeX, X } from 'lucide-react'
import './day17.css'

interface Day17Props { onClose: () => void }

const PLACES = [
  { id: 'mirador', title: 'Mirador de la Circunvalar', area: 'CERCA DE MONSERRATE', icon: Bike, special: true, memory: 'Hemos vuelto varias veces a este mirador. Entre la ciudad encendida y el camino en moto, ahí hemos hablado de tantas cosas que cada visita guarda un pedacito distinto de nosotros.' },
  { id: 'casa', title: 'La casa de mi pelirroja', area: 'CARRERA 5 CON CALLE 42', icon: House, special: true, memory: 'Un lugar al que siempre voy: para recogerte, llevarte de vuelta o simplemente visitarte. Ahí también se nos han quedado muchas conversaciones, de esas que hacen que un lugar cotidiano se vuelva nuestro.' },
  { id: 'cine', title: 'El cine', area: 'EN CUALQUIER SALA, JUNTOS', icon: Clapperboard, special: false, memory: 'Hemos ido muchas veces al cine. No importa tanto cuál película estaba en pantalla; me gusta que tengamos ese plan que podemos repetir y que siempre termina siendo otra salida juntos.' },
  { id: 'comida', title: 'Nuestra ruta gastronómica', area: 'POR TODA LA CIUDAD', icon: Utensils, special: false, memory: 'Siempre estamos buscando restaurantes ricos y casi nunca repetimos. Solo volvemos cuando nos da pereza buscar otro y el hambre ya está ganando. Encontrar un sitio nuevo también se volvió parte de nuestros planes.' },
  { id: 'chapinero', title: 'Alumbrados navideños en Chapinero', area: 'SECTOR DE LA CALLE 63', icon: Music2, special: true, memory: 'Entre las luces de Navidad de Chapinero también hay un rincón que tiene un significado muy nuestro. De esos lugares que no necesitan demasiadas explicaciones para que los dos sepamos por qué importan.' },
] as const

const STORAGE_KEY = 'adviento_dia17_alumbrado_v1'

type SavedState = { lit: string[]; finaleSeen: boolean }

function readSaved(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { lit: [], finaleSeen: false }
    const parsed = JSON.parse(raw) as Partial<SavedState>
    return { lit: Array.isArray(parsed.lit) ? parsed.lit.filter((id): id is string => PLACES.some(p => p.id === id)) : [], finaleSeen: Boolean(parsed.finaleSeen) }
  } catch { return { lit: [], finaleSeen: false } }
}

export default function Day17({ onClose }: Day17Props) {
  const [lit, setLit] = useState<string[]>(() => readSaved().lit)
  const [active, setActive] = useState<string | null>(null)
  const [showMemories, setShowMemories] = useState(false)
  const [showFinale, setShowFinale] = useState(false)
  const [sound, setSound] = useState(false)
  const [finaleSeen, setFinaleSeen] = useState(() => readSaved().finaleSeen)
  const complete = lit.length === PLACES.length
  const selected = PLACES.find(place => place.id === active) ?? null
  const countLabel = useMemo(() => String(lit.length).padStart(2, '0'), [lit.length])

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ lit, finaleSeen })) } catch { /* El recorrido sigue funcionando sin almacenamiento. */ }
  }, [lit, finaleSeen])

  useEffect(() => {
    if (complete && !finaleSeen) {
      const timer = window.setTimeout(() => setShowFinale(true), 1100)
      return () => window.clearTimeout(timer)
    }
  }, [complete, finaleSeen])

  const lightPlace = (id: string) => {
    if (lit.includes(id)) { setActive(id); return }
    setLit(current => [...current, id])
    setActive(id)
    if (sound) playTone(640, 0.16)
  }

  const closeFinale = () => {
    setShowFinale(false)
    setFinaleSeen(true)
  }

  return (
    <main className="day17" role="dialog" aria-modal="true" aria-label="Día 17: Alumbrado de Nosotros">
      <div className="d17-grain" aria-hidden="true" />
      <header className="d17-header">
        <button className="d17-back" type="button" onClick={onClose} aria-label="Volver al calendario"><ArrowLeft size={17} /><span>Volver</span></button>
        <button className="d17-sound" type="button" onClick={() => setSound(value => !value)} aria-label={sound ? 'Silenciar' : 'Activar sonido'}>{sound ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
        <p className="d17-day">DÍA 17 · BOGOTÁ, DE NOCHE</p>
        <h1>Alumbrado <em>de</em> Nosotros</h1>
        <p className="d17-subtitle">Enciende los lugares que nos pertenecen.</p>
        <div className="d17-ornament"><span />✦<span /></div>
      </header>

      <section className="d17-hud" aria-label="Progreso de la ciudad">
        <div className="d17-counter"><Lightbulb size={17} /><span>Lugares encendidos</span><strong>{countLabel} <i>/ 05</i></strong></div>
        <button type="button" className="d17-memories-button" onClick={() => setShowMemories(true)}><BookHeart size={16} /> Mis recuerdos</button>
      </section>

      <section className={complete ? 'd17-city-scene is-complete' : 'd17-city-scene'} aria-label="Ilustración nocturna de Bogotá">
        <div className="d17-sky-stars" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 9) % 97}%`, top: `${(i * 23 + 5) % 48}%`, animationDelay: `${(i % 7) * .43}s` }} />)}</div>
        <div className="d17-moon" aria-hidden="true" />
        <svg className="d17-city-art" viewBox="0 0 420 590" role="img" aria-label="Bogotá ilustrada, con los cerros orientales, Monserrate, edificios y calles iluminadas">
          <defs>
            <linearGradient id="d17-hill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#343451"/><stop offset="1" stopColor="#17243a"/></linearGradient>
            <linearGradient id="d17-road" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#34405b"/><stop offset="1" stopColor="#111a30"/></linearGradient>
            <filter id="d17-glow"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <path d="M0 180 Q42 133 78 148 Q118 89 159 131 Q204 69 245 122 Q294 76 329 131 Q373 91 420 147 L420 310 L0 310Z" fill="url(#d17-hill)"/>
          <path d="M0 203 Q58 160 99 184 Q151 125 193 166 Q244 117 278 166 Q331 123 365 168 L420 149 L420 300 L0 300Z" fill="#1b2940" opacity=".85"/>
          <path d="M274 144 L298 99 L322 144Z" fill="#7c8194" opacity=".7"/><path d="M288 125 L298 99 L309 125Z" fill="#e6d6a5" opacity=".75"/>
          <path d="M0 282 L420 258 L420 590 L0 590Z" fill="#111a2c"/>
          <g fill="#1b2942" stroke="#46516a" strokeWidth="1">
            <path d="M8 278h48v105H8z M62 251h47v132H62z M118 291h43v92h-43z M169 237h54v146h-54z M231 270h45v113h-45z M286 245h52v138h-52z M346 279h65v104h-65z"/>
            <path d="M25 253h16v25H25z M75 225h18v26H75z M185 211h22v26h-22z M303 220h18v25h-18z" fill="#263650"/>
          </g>
          <g className="d17-window-bank" fill="#e9b95f">
            {Array.from({ length: 52 }, (_, i) => <rect key={i} x={15 + (i % 13) * 30} y={292 + Math.floor(i / 13) * 19} width="4" height="7" rx="1" />)}
          </g>
          <path d="M0 414 Q100 367 205 404 T420 397 L420 590 L0 590Z" fill="#18243a"/>
          <path d="M-20 482 Q102 418 220 474 T445 461" fill="none" stroke="url(#d17-road)" strokeWidth="48"/>
          <path d="M-20 482 Q102 418 220 474 T445 461" fill="none" stroke="#d0aa62" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="8 12"/>
          <g fill="#244432" stroke="#426047" strokeWidth="1">
            {Array.from({ length: 13 }, (_, i) => <g key={i} transform={`translate(${12 + i * 33} ${i % 2 ? 420 : 442})`}><path d="M0 13L10 -12L20 13Z M4 5L10 -8L16 5Z" /><path d="M10 12v8" stroke="#a78b62" /></g>)}
          </g>
          <g className="d17-city-lights" filter="url(#d17-glow)" fill="#f5d77a">
            {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={10 + (i * 47) % 400} cy={350 + (i * 19) % 130} r={i % 3 === 0 ? 2.4 : 1.5} />)}
          </g>
          <g fill="#d8dce8" fontSize="9" fontFamily="sans-serif" letterSpacing="1.2" opacity=".7"><text x="15" y="198">CERROS ORIENTALES</text><text x="315" y="240">MONSERRATE</text><text x="14" y="555">BOGOTÁ · COLOMBIA</text></g>
          <g className="d17-monserrate-lights" fill="#f5d77a"><circle cx="299" cy="100" r="2.5"/><circle cx="293" cy="111" r="1.7"/><circle cx="305" cy="114" r="1.8"/></g>
        </svg>

        <div className="d17-hotspots">
          {PLACES.map((place, index) => {
            const Icon = place.icon
            const positions = [{ left: '72%', top: '31%' }, { left: '25%', top: '54%' }, { left: '72%', top: '62%' }, { left: '44%', top: '77%' }, { left: '18%', top: '79%' }]
            const isLit = lit.includes(place.id)
            return <button key={place.id} type="button" className={isLit ? 'd17-hotspot is-lit' : 'd17-hotspot'} style={positions[index]} onClick={() => lightPlace(place.id)} aria-label={`${isLit ? 'Volver a ver' : 'Encender'} ${place.title}`}><span className="d17-hotspot-ring"><Icon size={15} /></span><span className="d17-hotspot-label">{place.title}</span></button>
          })}
        </div>

        {complete && <motion.div className="d17-sky-message" initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1 }}><span>MI LUGAR FAVORITO</span><strong>ERES TÚ.</strong></motion.div>}
        <div className="d17-landmark-caption"><span>✦</span> MONSERRATE · GUADALUPE · NUESTRA BOGOTÁ <span>✦</span></div>
      </section>

      <footer className="d17-bottom">
        <p className={lit.length ? 'is-hidden' : ''}>Toca los puntos dorados para encenderlos</p>
        <strong>{complete ? '¡Bogotá entera brilla por nosotros!' : `${5 - lit.length} luces más para iluminar nuestra ciudad`}</strong>
      </footer>

      <AnimatePresence>
        {selected && <motion.div className="d17-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActive(null)}>
          <motion.article className="d17-memory-card" role="dialog" aria-modal="true" aria-labelledby="d17-memory-title" initial={{ opacity: 0, scale: .9, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .95 }} transition={{ duration: .3 }} onClick={event => event.stopPropagation()}>
            <button className="d17-card-close" type="button" onClick={() => setActive(null)} aria-label="Cerrar"><X size={19}/></button>
            <div className="d17-card-icon"><selected.icon size={25}/></div>
            <span className="d17-card-eyebrow">{selected.special ? 'UN LUGAR ESPECIAL' : 'OTRO PEDACITO DE NOSOTROS'}</span>
            <h2 id="d17-memory-title">{selected.title}</h2>
            <span className="d17-card-area"><MapPin size={12}/>{selected.area}</span>
            <p>{selected.memory}</p>
            <div className="d17-card-rule">✦　✦　✦</div>
            <button className="d17-card-button" type="button" onClick={() => setActive(null)}>Volver a la ciudad <span>♡</span></button>
          </motion.article>
        </motion.div>}
      </AnimatePresence>

      <AnimatePresence>
        {showMemories && <motion.div className="d17-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowMemories(false)}>
          <motion.section className="d17-list-card" role="dialog" aria-modal="true" aria-labelledby="d17-list-title" initial={{ opacity: 0, y: 20, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} onClick={event => event.stopPropagation()}>
            <button className="d17-card-close" type="button" onClick={() => setShowMemories(false)} aria-label="Cerrar"><X size={19}/></button>
            <span className="d17-card-eyebrow">CINCO LUCES, CINCO RECUERDOS</span><h2 id="d17-list-title">Nuestra ciudad</h2>
            <p className="d17-list-count">{lit.length} de 5 lugares encendidos</p>
            <div className="d17-memory-list">{PLACES.map(place => { const Icon = place.icon; const isLit = lit.includes(place.id); return <button type="button" key={place.id} disabled={!isLit} onClick={() => { setShowMemories(false); setActive(place.id) }}><span className={isLit ? 'd17-list-icon is-lit' : 'd17-list-icon'}>{isLit ? <Icon size={17}/> : <span>·</span>}</span><span><strong>{place.title}</strong><small>{isLit ? place.memory : 'Esta luz todavía espera que la enciendas.'}</small></span><span className="d17-list-status">{isLit ? <Check size={15}/> : '○'}</span></button> })}</div>
            <button className="d17-card-button" type="button" onClick={() => setShowMemories(false)}>Seguir explorando <span>♡</span></button>
          </motion.section>
        </motion.div>}
      </AnimatePresence>

      <AnimatePresence>
        {showFinale && <motion.div className="d17-overlay d17-final-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.section className="d17-final-card" role="dialog" aria-modal="true" aria-labelledby="d17-final-title" initial={{ opacity: 0, scale: .82, y: 25 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .65, ease: [.2,.8,.2,1] }}>
            <div className="d17-final-sparkles" aria-hidden="true">✦　·　✧　·　✦</div><span className="d17-card-eyebrow">BOGOTÁ ENTERA BRILLA POR NOSOTROS</span>
            <h2 id="d17-final-title">MI LUGAR FAVORITO<br/><em>ERES TÚ.</em></h2>
            <p>Podría encender mil lugares de esta ciudad, pero ninguno tendría tanta luz como tú. Porque al final, mi lugar favorito nunca ha sido una dirección: eres tú, mi pelirroja.</p>
            <span className="d17-final-signature">Con amor, Steven ♡</span>
            <button className="d17-final-button" type="button" onClick={closeFinale}>Guardar este recuerdo <Check size={16}/></button>
            <button className="d17-final-close" type="button" onClick={closeFinale}>Cerrar</button>
          </motion.section>
        </motion.div>}
      </AnimatePresence>
    </main>
  )
}

function playTone(frequency: number, duration: number) {
  try {
    const context = new window.AudioContext()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'; oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(.045, context.currentTime + .025)
    gain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + duration)
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + duration)
    oscillator.onended = () => { void context.close() }
  } catch { /* Audio opcional. */ }
}
