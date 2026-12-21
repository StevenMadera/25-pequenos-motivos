import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, Cookie, Heart, Volume2, VolumeX, X } from 'lucide-react'
import './day19.css'

interface Day19Props { onClose: () => void }
type Shape = 'person' | 'star' | 'tree' | 'heart' | 'cane' | 'snowflake'
type ToppingId = 'white' | 'red' | 'green' | 'sprinkles' | 'stars' | 'hearts' | 'candy'
type Decoration = { id: number; topping: ToppingId; x: number; y: number; rotation: number }
const COOKIES: { id: number; name: string; shape: Shape; phrase: string }[] = [
  { id: 1, name: 'Muñeco', shape: 'person', phrase: 'Advertencia: esta galleta puede provocar ganas de besar al repostero.' },
  { id: 2, name: 'Estrella', shape: 'star', phrase: 'Si esta galleta queda torcida, diremos que es una edición limitada.' },
  { id: 3, name: 'Árbol', shape: 'tree', phrase: 'Contigo hasta discutir por quién se comió la última tiene su encanto.' },
  { id: 4, name: 'Corazón', shape: 'heart', phrase: 'No sé de repostería, pero contigo sí quiero repetir la receta.' },
  { id: 5, name: 'Bastón', shape: 'cane', phrase: 'Esta viene con un ingrediente secreto: todas las ganas de seguir eligiéndote.' },
  { id: 6, name: 'Copo', shape: 'snowflake', phrase: 'La dieta empieza mañana. Hoy tenemos asuntos importantes que resolver: estas galletas.' },
]
const TOPPINGS: { id: ToppingId; name: string; symbol: string }[] = [
  { id: 'white', name: 'Glaseado blanco', symbol: '〰' }, { id: 'red', name: 'Glaseado rojo', symbol: '〰' },
  { id: 'green', name: 'Glaseado verde', symbol: '〰' }, { id: 'sprinkles', name: 'Chispitas', symbol: '✣' },
  { id: 'stars', name: 'Estrellas doradas', symbol: '✦' }, { id: 'hearts', name: 'Corazones', symbol: '♥' },
  { id: 'candy', name: 'Dulces', symbol: '●' },
]
const STORAGE_KEY = 'adviento_dia19_galletas_jengibre_v1'
type SavedState = { decorations: Record<number, Decoration[]>; baked: number[]; finaleSeen: boolean; memorySaved: boolean }
function readSaved(): SavedState {
  const empty: SavedState = { decorations: {}, baked: [], finaleSeen: false, memorySaved: false }
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') as Partial<SavedState> | null
    if (!parsed) return empty
    const decorations: Record<number, Decoration[]> = {}
    for (const cookie of COOKIES) {
      const values = parsed.decorations?.[cookie.id]
      decorations[cookie.id] = Array.isArray(values) ? values.filter(item => TOPPINGS.some(t => t.id === item.topping) && Number.isFinite(item.x) && Number.isFinite(item.y)) : []
    }
    return { decorations, baked: Array.isArray(parsed.baked) ? parsed.baked.filter(id => COOKIES.some(c => c.id === id)) : [], finaleSeen: Boolean(parsed.finaleSeen), memorySaved: Boolean(parsed.memorySaved) }
  } catch { return empty }
}
function CookieShape({ shape }: { shape: Shape }) {
  const common = { fill: 'url(#d19ginger)', stroke: '#8b572d', strokeWidth: 3.2, strokeLinejoin: 'round' as const }
  return <svg className="d19-cookie-shape" viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="d19ginger" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e0a15d"/><stop offset=".55" stopColor="#c98a4b"/><stop offset="1" stopColor="#a96d38"/></linearGradient></defs>
    {shape === 'person' && <><path {...common} d="M50 8c12 0 19 8 19 19 0 8-4 14-10 17l5 9 12-4 7 8-8 12-12-4-1 22H38l-1-22-12 4-8-12 7-8 12 4 5-9c-6-3-10-9-10-17C31 16 38 8 50 8Z"/><path d="M38 59l-10 8m34-8 10 8M42 28h1m14 0h1" stroke="#7a4829" strokeWidth="3" strokeLinecap="round" fill="none"/></>}
    {shape === 'star' && <path {...common} d="M50 5 61 34 92 35 68 55 76 86 50 68 24 86 32 55 8 35 39 34Z"/>}
    {shape === 'tree' && <path {...common} d="M50 7 31 34h11L22 56h18L25 77h50L60 56h18L58 34h11Z M45 77h10v15H45Z"/>}
    {shape === 'heart' && <path {...common} d="M50 88 13 51C-3 33 8 10 28 10c10 0 18 6 22 14 4-8 12-14 22-14 20 0 31 23 15 41Z"/>}
    {shape === 'cane' && <path {...common} d="M59 89V35c0-10-5-16-14-16-8 0-13 6-13 14 0 7 5 12 12 12h13V59H43C24 59 14 46 14 33 14 15 27 3 45 3 64 3 78 16 78 36v53Z"/>}
    {shape === 'snowflake' && <g fill="none" stroke="#8b572d" strokeWidth="8" strokeLinecap="round"><path d="M50 8v84M14 29l72 42M14 71l72-42"/><path d="m50 8-8 10m8-10 8 10M50 92l-8-10m8 10 8-10M14 29l13 1m-13-1 4 12m68 1-13-1m13 1-4-12M14 71l13-1m-13 1 4-12m68 12-13 1m13-1-4-12"/></g>}
  </svg>
}
function DecorationMark({ item }: { item: Decoration }) {
  const topping = TOPPINGS.find(t => t.id === item.topping)
  return <span className={`d19-mark d19-mark-${item.topping}`} style={{ left: `${item.x}%`, top: `${item.y}%`, transform: `translate(-50%,-50%) rotate(${item.rotation}deg)` }} aria-hidden="true">{['white','red','green'].includes(item.topping) ? <i/> : topping?.symbol}</span>
}
export default function Day19({ onClose }: Day19Props) {
  const initial = useMemo(readSaved, [])
  const [decorations, setDecorations] = useState<Record<number, Decoration[]>>(initial.decorations)
  const [baked, setBaked] = useState<number[]>(initial.baked)
  const [activeCookie, setActiveCookie] = useState(1)
  const [dragging, setDragging] = useState<ToppingId | null>(null)
  const [dragPoint, setDragPoint] = useState({ x: 0, y: 0 })
  const [showPhrase, setShowPhrase] = useState<number | null>(null)
  const [showFinale, setShowFinale] = useState(false)
  const [finaleSeen, setFinaleSeen] = useState(initial.finaleSeen)
  const [memorySaved, setMemorySaved] = useState(initial.memorySaved)
  const [sound, setSound] = useState(false)
  const [baking, setBaking] = useState<number | null>(null)
  const pointerStart = useRef({ x: 0, y: 0 })
  const suppressClick = useRef(false)
  const complete = baked.length === COOKIES.length
  const selected = COOKIES.find(cookie => cookie.id === activeCookie) ?? COOKIES[0]

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ decorations, baked, finaleSeen, memorySaved })) } catch { /* El juego sigue funcionando sin almacenamiento. */ } }, [decorations, baked, finaleSeen, memorySaved])
  useEffect(() => {
    if (!dragging) return
    const move = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - pointerStart.current.x, event.clientY - pointerStart.current.y) > 5) suppressClick.current = true
      setDragPoint({ x: event.clientX, y: event.clientY })
    }
    const up = (event: PointerEvent) => {
      const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-cookie-id]')
      if (suppressClick.current && hit) {
        const id = Number(hit.dataset.cookieId)
        if (id && !baked.includes(id)) applyTopping(id, dragging)
      }
      setDragging(null)
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  }, [dragging, baked])
  useEffect(() => {
    if (complete && !finaleSeen && showPhrase === null && baking === null) {
      const timer = window.setTimeout(() => setShowFinale(true), 850)
      return () => window.clearTimeout(timer)
    }
  }, [complete, finaleSeen, showPhrase, baking])

  function applyTopping(cookieId: number, topping: ToppingId) {
    if (baked.includes(cookieId)) return
    const index = decorations[cookieId]?.length ?? 0
    const positions = [[34,35],[64,36],[50,55],[30,66],[70,67],[50,23],[50,78],[22,48],[78,48],[42,48],[60,78],[65,20]]
    const [x,y] = positions[index % positions.length]
    setDecorations(current => ({ ...current, [cookieId]: [...(current[cookieId] ?? []), { id: Date.now() + index, topping, x, y, rotation: (index * 37) % 50 - 25 }] }))
    setActiveCookie(cookieId)
    if (sound) playTone(520,.055)
  }
  function startDrag(event: ReactPointerEvent<HTMLButtonElement>, topping: ToppingId) {
    if (event.button !== 0 || baked.includes(activeCookie)) return
    event.preventDefault(); pointerStart.current = { x:event.clientX, y:event.clientY }; suppressClick.current = false
    setDragPoint({x:event.clientX,y:event.clientY}); setDragging(topping)
  }
  function handleToppingClick(topping: ToppingId) {
    if (suppressClick.current) { suppressClick.current = false; return }
    applyTopping(activeCookie,topping)
  }
  function bakeCookie(id: number) {
    if (baked.includes(id) || baking !== null) return
    setBaking(id); if (sound) playTone(740,.22)
    window.setTimeout(() => { setBaked(current => current.includes(id) ? current : [...current,id]); setBaking(null); setShowPhrase(id) },1050)
  }
  function closeFinale() { setShowFinale(false); setFinaleSeen(true) }
  function saveMemory() { setMemorySaved(true); try { localStorage.setItem('adviento_dia19_recuerdo_guardado','true') } catch { /* Sin almacenamiento opcional. */ } }

  return <main className="day19" role="dialog" aria-modal="true" aria-label="Día 19: Galletas de Jengibre">
    <div className="d19-grain" aria-hidden="true"/><div className="d19-vignette" aria-hidden="true"/>
    <div className="d19-snowfall" aria-hidden="true">{Array.from({length:18},(_,i)=><i key={i} style={{left:`${(i*43+7)%100}%`,animationDelay:`${(i%8)*-.8}s`,animationDuration:`${7+i%5}s`}}/>)}</div>
    <header className="d19-header">
      <button className="d19-back" type="button" onClick={onClose}><ArrowLeft size={16}/><span>Volver</span></button>
      <p className="d19-day">DÍA 19 · 19 DE DICIEMBRE DE 2026</p><h1>Galletas <em>de</em> Jengibre</h1>
      <p className="d19-subtitle">Decora cada galleta. Cada una guarda una frase.</p><div className="d19-ornament"><i/>✦<i/></div>
    </header>
    <section className="d19-progress" aria-live="polite">
      <div className="d19-progress-label"><Cookie size={17}/><span>Galletas horneadas</span><strong key={baked.length}>{baked.length} <i>/ 6</i></strong></div>
      <div className="d19-progress-track"><span style={{width:`${baked.length/6*100}%`}}/></div>
      {complete && <motion.p initial={{opacity:0,y:5}} animate={{opacity:1,y:0}}>✦ ¡Todas las galletas listas! ✦</motion.p>}
    </section>
    <div className="d19-table">
      <section className="d19-tray-section" aria-label="Bandeja de galletas">
        <div className="d19-tray-heading"><span>RECIÉN CORTADAS</span><b>✧</b><span>DECÓRALAS A TU GUSTO</span></div>
        <div className="d19-tray"><div className="d19-parchment"><div className="d19-cookie-grid">
          {COOKIES.map(cookie => {
            const isBaked = baked.includes(cookie.id), isBaking = baking === cookie.id
            return <motion.button key={cookie.id} type="button" data-cookie-id={cookie.id} className={`d19-cookie ${activeCookie===cookie.id?'is-selected':''} ${isBaked?'is-baked':''} ${isBaking?'is-baking':''}`} onClick={()=>setActiveCookie(cookie.id)} aria-label={`Galleta ${cookie.id}: ${cookie.name}${isBaked?', horneada':', seleccionar para decorar'}`} whileTap={{scale:.94}}>
              <span className="d19-cookie-number">{String(cookie.id).padStart(2,'0')}</span>
              <span className="d19-cookie-art"><CookieShape shape={cookie.shape}/>{decorations[cookie.id]?.map(item=><DecorationMark key={item.id} item={item}/>)}{isBaked&&<span className="d19-baked-seal">✦</span>}</span>
              <span className="d19-cookie-name">{cookie.name}</span>{isBaked&&<span className="d19-baked-label"><Check size={10}/> Horneada</span>}
            </motion.button>
          })}
        </div></div></div>
        <p className="d19-instruction">Elige una galleta y arrastra tus toppings sobre ella. También puedes tocar un topping para aplicarlo.</p>
      </section>
      <section className="d19-decorating" aria-label="Estación de decoración">
        <div className="d19-selected-cookie"><span>DECORANDO AHORA</span><strong>{selected.name} Nº {String(activeCookie).padStart(2,'0')}</strong><small>{baked.includes(activeCookie)?'Esta ya salió del horno.':'Lista para recibir un poquito de creatividad.'}</small></div>
        <div className="d19-topping-title"><span>ELIGE TUS TOPPINGS</span><i>♡</i></div>
        <div className="d19-toppings">{TOPPINGS.map(topping=><button key={topping.id} type="button" className={`d19-topping d19-topping-${topping.id} ${dragging===topping.id?'is-dragging':''}`} onPointerDown={event=>startDrag(event,topping.id)} onClick={()=>handleToppingClick(topping.id)} disabled={baked.includes(activeCookie)} aria-label={`Aplicar ${topping.name} a la galleta seleccionada`}><span className="d19-topping-bowl"><i>{topping.symbol}</i></span><span>{topping.name}</span></button>)}</div>
        <div className="d19-decorating-footer"><span>✧</span> INGREDIENTES ILIMITADOS <span>✧</span></div>
        <button type="button" className="d19-bake-button" disabled={baked.includes(activeCookie)||baking!==null} onClick={()=>bakeCookie(activeCookie)}><span>♨</span>{baked.includes(activeCookie)?'Ya está horneada':baking===activeCookie?'Horneando…':'¡Hornear esta galleta!'}</button>
        <button type="button" className="d19-sound-button" onClick={()=>setSound(value=>!value)} aria-label={sound?'Silenciar sonidos':'Activar sonidos'}>{sound?<Volume2 size={14}/>:<VolumeX size={14}/>} {sound?'Sonido activado':'Sonido opcional'}</button>
      </section>
    </div>
    <footer className="d19-footer"><span>✦</span> HECHAS CON UN POQUITO DE CANELA Y MUCHA COMPLICIDAD <span>✦</span></footer>
    {dragging&&<div className={`d19-drag-ghost d19-topping-${dragging}`} style={{left:dragPoint.x,top:dragPoint.y}}>{TOPPINGS.find(item=>item.id===dragging)?.symbol}</div>}
    <AnimatePresence>
      {showPhrase!==null&&<motion.div className="d19-modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setShowPhrase(null)}>
        <motion.article className="d19-phrase-card" initial={{opacity:0,scale:.9,y:14}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:.95}} transition={{duration:.3,ease:'easeOut'}} onClick={event=>event.stopPropagation()}>
          <button type="button" className="d19-modal-close" onClick={()=>setShowPhrase(null)} aria-label="Cerrar"><X size={17}/></button>
          <div className="d19-card-ornament">✦　♡　✦</div><span className="d19-card-eyebrow">GALLETITA Nº {String(showPhrase).padStart(2,'0')} · RECIÉN HORNEADA</span><div className="d19-card-cookie">🍪</div>
          <p className="d19-phrase">{COOKIES.find(cookie=>cookie.id===showPhrase)?.phrase}</p><button type="button" className="d19-card-button" onClick={()=>setShowPhrase(null)}>Volver a la bandeja ♡</button>
        </motion.article>
      </motion.div>}
    </AnimatePresence>
    <AnimatePresence>
      {showFinale&&<motion.div className="d19-modal-backdrop d19-final-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
        <motion.article className="d19-final-card" initial={{opacity:0,scale:.88,y:20}} animate={{opacity:1,scale:1,y:0}} transition={{duration:.5,ease:'easeOut'}}>
          <button type="button" className="d19-modal-close" onClick={closeFinale} aria-label="Cerrar"><X size={17}/></button>
          <div className="d19-card-ornament">✧　♡　✧</div><span className="d19-card-eyebrow">UNA PROMESA PARA MUCHOS DICIEMBRES</span>
          <h2>Que nunca nos falten<br/><em>Navidades por compartir.</em></h2>
          <p className="d19-final-message">Prometo seguir buscando motivos para sentarnos juntos, preparar algo rico, reírnos de cualquier tontería y llenar de recuerdos los diciembres que todavía nos esperan. Ojalá esta sea solo una de muchísimas Navidades que nos toque compartir.</p>
          <div className="d19-final-signature">Con cariño, Steven ♡</div>
          <button type="button" className={memorySaved?'d19-save-button is-saved':'d19-save-button'} onClick={saveMemory}><Heart size={16} fill={memorySaved?'currentColor':'none'}/>{memorySaved?'Recuerdo guardado':'Guardar este recuerdo'}</button>
          <button type="button" className="d19-final-close" onClick={closeFinale}>Cerrar</button>
        </motion.article>
      </motion.div>}
    </AnimatePresence>
  </main>
}
function playTone(frequency:number,duration:number) {
  try {
    const AudioContextClass = window.AudioContext || (window as typeof window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass(), oscillator = context.createOscillator(), gain = context.createGain()
    oscillator.type='sine'; oscillator.frequency.value=frequency
    gain.gain.setValueAtTime(.0001,context.currentTime); gain.gain.exponentialRampToValueAtTime(.055,context.currentTime+.02); gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+duration)
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime+duration+.02); oscillator.onended=()=>void context.close()
  } catch { /* El sonido es opcional. */ }
}
