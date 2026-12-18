import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, ChefHat, Heart, Plus, RotateCcw, X } from 'lucide-react'
import './day18.css'

interface Day18Props { onClose: () => void }

type Ingredient = {
  id: string
  amount: string
  title: string
  icon: string
  story: string
  note: string
}

const INGREDIENTS: Ingredient[] = [
  { id: 'conversations', amount: '2 tazas', title: 'de conversaciones interminables', icon: '☕', story: 'Una por cada uno, para esas conversaciones en las que se nos pasa el tiempo sin darnos cuenta.', note: 'Servir sin mirar el reloj.' },
  { id: 'looks', amount: '1 cucharada', title: 'de miradas que nunca cansan', icon: '♡', story: 'Porque hay algo en tus ojos que podría mirar mil veces y todavía me faltaría.', note: 'El ingrediente que siempre se queda corto.' },
  { id: 'rides', amount: 'Un chorrito', title: 'de aventuras sobre dos ruedas', icon: '🏍', story: 'Para esos recorridos en los que el destino importa menos que ir juntos.', note: 'Agitar con cuidado en cada curva.' },
  { id: 'madness', amount: '3 pizcas', title: 'de locuras compartidas', icon: '✦', story: 'Porque contigo hasta mis ideas más bobas terminan convirtiéndose en planes.', note: 'No intentar medirlas demasiado.' },
  { id: 'ginger', amount: 'Una gotita', title: 'de esencia pelirroja', icon: '🍁', story: 'Porque tienes una forma tan tuya de ser que hace que hasta los días más normales tengan algo especial.', note: 'El toque que no se consigue en ninguna tienda.' },
  { id: 'calm', amount: '1 ramita', title: 'de tranquilidad', icon: '🌿', story: 'Porque estar contigo tiene esa forma especial de hacerme sentir tranquilo, incluso cuando afuera todo va deprisa.', note: 'Dejar que su aroma lo llene todo.' },
  { id: 'future', amount: 'Una pizca', title: 'de mil planes por vivir', icon: '⭐', story: 'Porque me emociona imaginar todo lo que todavía nos falta conocer, hacer y compartir.', note: 'Añadir mirando hacia adelante.' },
]

const STORAGE_KEY = 'adviento_dia18_receta_nosotros_v1'

type SavedRecipe = { added: string[]; cooked: boolean; revealed: boolean; saved: boolean }

function readSaved(): SavedRecipe {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { added: [], cooked: false, revealed: false, saved: false }
    const value = JSON.parse(raw) as Partial<SavedRecipe>
    return {
      added: Array.isArray(value.added) ? value.added.filter(id => INGREDIENTS.some(item => item.id === id)) : [],
      cooked: Boolean(value.cooked),
      revealed: Boolean(value.revealed),
      saved: Boolean(value.saved),
    }
  } catch {
    return { added: [], cooked: false, revealed: false, saved: false }
  }
}

export default function Day18({ onClose }: Day18Props) {
  const initial = useMemo(readSaved, [])
  const [added, setAdded] = useState<string[]>(initial.added)
  const [cooked, setCooked] = useState(initial.cooked)
  const [revealed, setRevealed] = useState(initial.revealed)
  const [saved, setSaved] = useState(initial.saved)
  const [activeIngredient, setActiveIngredient] = useState<string | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [dragPoint, setDragPoint] = useState({ x: 0, y: 0 })
  const [cooking, setCooking] = useState(false)
  const [showFinale, setShowFinale] = useState(false)
  const dragMovedRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const [lastAdded, setLastAdded] = useState<string | null>(null)
  const potRef = useRef<HTMLDivElement | null>(null)
  const complete = added.length === INGREDIENTS.length
  const selected = INGREDIENTS.find(item => item.id === activeIngredient) ?? null

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ added, cooked, revealed, saved })) } catch { /* La receta sigue funcionando aunque el almacenamiento esté desactivado. */ }
  }, [added, cooked, revealed, saved])

  useEffect(() => {
    if (!dragging) return
    const move = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - dragStartRef.current.x, event.clientY - dragStartRef.current.y) > 8) dragMovedRef.current = true
      setDragPoint({ x: event.clientX, y: event.clientY })
    }
    const up = (event: PointerEvent) => {
      const bounds = potRef.current?.getBoundingClientRect()
      if (bounds && event.clientX >= bounds.left - 42 && event.clientX <= bounds.right + 42 && event.clientY >= bounds.top - 48 && event.clientY <= bounds.bottom + 48) {
        addIngredient(dragging)
      }
      setDragging(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [dragging, added, cooked])

  useEffect(() => {
    if (!cooking) return
    const timer = window.setTimeout(() => {
      setCooking(false)
      setCooked(true)
      setRevealed(true)
      setShowFinale(true)
    }, 2300)
    return () => window.clearTimeout(timer)
  }, [cooking])

  function addIngredient(id: string) {
    if (added.includes(id) || cooked) return
    setAdded(current => current.includes(id) ? current : [...current, id])
    setActiveIngredient(id)
    setLastAdded(id)
    window.setTimeout(() => setLastAdded(current => current === id ? null : current), 1200)
  }

  function resetRecipe() {
    setAdded([])
    setCooked(false)
    setRevealed(false)
    setSaved(false)
    setActiveIngredient(null)
  }

  return (
    <main className="day18" role="dialog" aria-modal="true" aria-label="Día 18: Receta de Nosotros">
      <div className="d18-grain" aria-hidden="true" />
      <div className="d18-vignette" aria-hidden="true" />
      <header className="d18-header">
        <button className="d18-back" type="button" onClick={onClose}><ArrowLeft size={16}/><span>Volver</span></button>
        <p className="d18-day">DÍA 18 · 18 DE DICIEMBRE DE 2026</p>
        <h1>Receta <em>de</em> Nosotros</h1>
        <p className="d18-subtitle">Cocina conmigo. Los ingredientes ya están listos.</p>
        <div className="d18-rule"><i/>♡<i/></div>
      </header>

      <div className="d18-workspace">
        <motion.section className="d18-recipe-paper" initial={{ opacity: 0, y: 18, rotate: -1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: .65 }}>
          <div className="d18-paper-corner d18-corner-one">✿</div>
          <div className="d18-paper-corner d18-corner-two">✧</div>
          <div className="d18-paper-topline"><span>RECETARIO DE LOS DOS</span><span>BOGOTÁ · 2026</span></div>
          <div className="d18-recipe-number">RECETA Nº 18</div>
          <p className="d18-for">Para: <span>Paula</span></p>
          <h2>Receta de<br/><em>Nosotros</em></h2>
          <p className="d18-paper-intro">Una preparación especial para compartir, sin medidas exactas y con mucho de los dos.</p>
          <div className="d18-ingredients-heading"><span>INGREDIENTES</span><i>✦</i><span>{added.length.toString().padStart(2, '0')} / 07</span></div>
          <p className="d18-drag-hint">Arrastra cada ingrediente hasta la olla · o tócalo para añadirlo</p>
          <div className="d18-ingredients">
            {INGREDIENTS.map((item, index) => {
              const isAdded = added.includes(item.id)
              return (
                <motion.button
                  type="button"
                  key={item.id}
                  className={`d18-ingredient ${isAdded ? 'is-added' : ''} ${dragging === item.id ? 'is-dragging' : ''} ${lastAdded === item.id ? 'just-added' : ''}`}
                  onPointerDown={event => {
                    if (isAdded || cooked || event.button !== 0) return
                    dragMovedRef.current = false
                    dragStartRef.current = { x: event.clientX, y: event.clientY }
                    setDragging(item.id)
                    setDragPoint({ x: event.clientX, y: event.clientY })
                  }}
                  onClick={() => {
                    if (!dragMovedRef.current) addIngredient(item.id)
                    dragMovedRef.current = false
                  }}
                  disabled={isAdded || cooked}
                  aria-label={`${isAdded ? 'Añadido' : 'Agregar'} ${item.amount} ${item.title}`}
                >
                  <span className="d18-ingredient-icon">{item.icon}</span>
                  <span className="d18-ingredient-copy"><strong>{item.amount}</strong><span>{item.title}</span></span>
                  <span className="d18-ingredient-check">{isAdded ? <Check size={15}/> : <Plus size={14}/>}</span>
                  {index === 4 && <span className="d18-margin-note">el toque especial</span>}
                </motion.button>
              )
            })}
          </div>
          <div className="d18-paper-footer"><span>Preparada con cariño por Steven</span><span>♡</span></div>
        </motion.section>

        <section className="d18-kitchen" aria-label="Cocina y olla">
          <div className="d18-window"><span className="d18-window-moon">☾</span><span className="d18-snow s1">✦</span><span className="d18-snow s2">·</span><span className="d18-snow s3">✧</span><span className="d18-snow s4">·</span><span className="d18-window-hill"/></div>
          <div className="d18-kitchen-lamp"><span/></div>
          <div className="d18-tile-wall"/>
          <div className="d18-counter">
            <div className="d18-shelf"><span>✿</span><span>♡</span><span>✦</span></div>
            <div className="d18-kitchen-label">UNA RECETA QUE SE HACE ENTRE DOS</div>
            <div className={`d18-pot-zone ${complete ? 'is-complete' : ''} ${cooking ? 'is-cooking' : ''}`} ref={potRef}>
              <div className={`d18-steam ${complete ? 'is-golden' : ''}`} aria-hidden="true">
                {Array.from({ length: 12 }, (_, index) => <i key={index} style={{ '--steam-index': index } as CSSProperties}/>)}
              </div>
              <div className="d18-pot-glow"/>
              <div className="d18-pot-handles"><i/><i/></div>
              <div className="d18-pot-lid"><span/></div>
              <div className="d18-pot">
                <div className="d18-pot-rim"/>
                <div className="d18-pot-inside"><span>♡</span><i/><i/><i/></div>
                <div className="d18-pot-front"><span>✦</span><b>18</b><span>✦</span></div>
                <div className="d18-pot-feet"><i/><i/></div>
              </div>
              <div className="d18-pot-dropzone" aria-hidden="true"/>
            </div>
            <div className="d18-counter-line"><span>INGREDIENTES AÑADIDOS</span><strong key={added.length}>{added.length} <i>/ {INGREDIENTS.length}</i></strong></div>
            <p className="d18-pot-prompt">{complete ? 'Todos los ingredientes están dentro.' : 'Acerca los ingredientes a la olla.'}</p>
            <AnimatePresence>
              {complete && !cooked && <motion.button className="d18-cook-button" type="button" onClick={() => setCooking(true)} initial={{ opacity: 0, y: 12, scale: .92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} whileTap={{ scale: .97 }}><ChefHat size={17}/> ¡Cocinar nuestro plato!</motion.button>}
            </AnimatePresence>
            {cooked && <div className="d18-cooked-actions"><button type="button" className="d18-reopen" onClick={() => setShowFinale(true)}>Ver nuestro plato ♡</button><button type="button" className="d18-restart" onClick={resetRecipe}><RotateCcw size={13}/> Preparar otra vez</button></div>}
            <div className="d18-fire"><i/><i/><i/></div>
          </div>
          <div className="d18-kitchen-bottom"><span>HECHO A FUEGO LENTO</span><span>✦</span><span>CON CARIÑO</span></div>
        </section>
      </div>

      <footer className="d18-footer"><span>✦</span> ALGUNAS COSAS NO SE MIDEN: SE COMPARTEN <span>✦</span></footer>

      {dragging && <div className="d18-drag-ghost" style={{ left: dragPoint.x, top: dragPoint.y }}>{INGREDIENTS.find(item => item.id === dragging)?.icon}</div>}

      <AnimatePresence>
        {selected && !revealed && <motion.div className="d18-story-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveIngredient(null)}>
          <motion.article className="d18-story-card" initial={{ opacity: 0, y: 18, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: .96 }} onClick={event => event.stopPropagation()}>
            <button type="button" className="d18-story-close" onClick={() => setActiveIngredient(null)} aria-label="Cerrar"><X size={17}/></button>
            <span className="d18-story-icon">{selected.icon}</span>
            <span className="d18-story-eyebrow">INGREDIENTE AÑADIDO · {String(INGREDIENTS.findIndex(item => item.id === selected.id) + 1).padStart(2, '0')}</span>
            <h3>{selected.amount} {selected.title}</h3>
            <p>{selected.story}</p>
            <small>Nota de cocina: {selected.note}</small>
            <button type="button" className="d18-story-button" onClick={() => setActiveIngredient(null)}>Seguir cocinando <span>♡</span></button>
          </motion.article>
        </motion.div>}
      </AnimatePresence>

      <AnimatePresence>
        {showFinale && <motion.div className="d18-reveal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.article className="d18-final-card" initial={{ opacity: 0, scale: .88, y: 22 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .4, ease: 'easeOut' }}>
            <button type="button" className="d18-final-close" onClick={() => setShowFinale(false)} aria-label="Cerrar"><X size={18}/></button>
            <div className="d18-final-ornament">✦　♡　✦</div>
            <span className="d18-final-eyebrow">RECETA Nº 18 · RECIÉN SALIDA DE LA OLLA</span>
            <h2>El Banquete<br/><em>de Dos Corazones</em></h2>
            <figure className="d18-photo-frame">
              <img
                className="d18-final-photo"
                src={`${import.meta.env.BASE_URL}images/banquete-nosotros.jpeg`}
                alt="El Banquete de Dos Corazones, nuestro plato preparado para compartir"
                loading="eager"
                decoding="async"
              />
              <figcaption>Un banquete para compartir, hecho con cariño ♡</figcaption>
            </figure>
            <p className="d18-final-description">Una receta que no se encuentra en ningún libro, preparada con conversaciones que se alargan, aventuras inesperadas, pequeñas complicidades y muchas ganas de seguir compartiendo la vida. No necesita ingredientes perfectos, solo que los dos estén dispuestos a prepararla. Su mejor sabor está en todo lo que todavía nos falta vivir.</p>
            <div className="d18-final-invite"><span>Y AHORA, LA PARTE MÁS BONITA...</span><h3>¿Y si esta vez la preparamos de verdad?</h3><p>Porque esta receta sabe mucho mejor cuando estamos juntos. Yo pongo las ganas, tú pones tu compañía y entre los dos ponemos el resto.</p></div>
            <div className="d18-final-signature">Preparada con cariño por Steven ♡</div>
            <button type="button" className={saved ? 'd18-save-button is-saved' : 'd18-save-button'} onClick={() => setSaved(value => !value)}><Heart size={16} fill={saved ? 'currentColor' : 'none'}/>{saved ? 'Receta guardada' : 'Guardar esta receta'}</button>
            <button type="button" className="d18-close-button" onClick={() => setShowFinale(false)}>Cerrar</button>
          </motion.article>
        </motion.div>}
      </AnimatePresence>

    </main>
  )
}
