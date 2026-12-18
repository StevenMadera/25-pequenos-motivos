import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  BookOpen,
  Check,
  Heart,
  Image as ImageIcon,
  KeyRound,
  LockKeyhole,
  Sparkles,
  X,
} from 'lucide-react'
import './day15.css'

type PuzzleId = 'date' | 'photo' | 'letter' | 'memories'
type MemoryId = 'painting' | 'ferris' | 'strawberries'

const STORAGE_KEY = 'adviento_dia15_escape_room_v1'
const LOVE_MESSAGE =
  'Recuerda que te quiero, te amo y te adoro; que eres el amor de mi vida y que, entre todas las cosas bonitas que me han pasado, tú eres mi favorita. Nunca olvides lo especial que eres para mí.'
const LETTER_TILES = ['Q', 'R', 'T', 'O', 'E', 'U', 'I', 'E']

const PUZZLES: Array<{ id: PuzzleId; title: string; subtitle: string }> = [
  { id: 'date', title: 'El comienzo escondido', subtitle: 'Dos números, una historia' },
  { id: 'photo', title: 'La fotografía perdida', subtitle: 'Veinte piezas, un recuerdo' },
  { id: 'letter', title: 'La carta bajo llave', subtitle: 'Un mensaje que espera ser leído' },
  { id: 'memories', title: 'Nuestro pequeño recorrido', subtitle: 'Tres recuerdos en su lugar' },
]

const MEMORIES: Array<{ id: MemoryId; title: string; detail: string; symbol: string }> = [
  { id: 'strawberries', title: 'Fresas con crema', detail: 'Nuestra salida a Sibaté para comer algo rico juntos.', symbol: '♡' },
  { id: 'painting', title: 'El cuadro', detail: 'El detalle que te di cuando te pregunté si querías ser mi novia.', symbol: '▧' },
  { id: 'ferris', title: 'La rueda de la fortuna', detail: 'Aquel día que compartimos en el parque de diversiones.', symbol: '◎' },
]

function readCompleted(): PuzzleId[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter((item): item is PuzzleId =>
      PUZZLES.some((puzzle) => puzzle.id === item),
    )
  } catch {
    return []
  }
}

function shufflePieces(): number[] {
  const pieces = Array.from({ length: 20 }, (_, index) => index)
  for (let index = pieces.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[pieces[index], pieces[swap]] = [pieces[swap], pieces[index]]
  }
  if (pieces.every((piece, index) => piece === index)) {
    ;[pieces[0], pieces[1]] = [pieces[1], pieces[0]]
  }
  return pieces
}
 

export default function Day15({ onClose }: { onClose: () => void }) {
  const [completed, setCompleted] = useState<PuzzleId[]>(readCompleted)
  const [activePuzzle, setActivePuzzle] = useState<PuzzleId | null>(null)
  const [showChest, setShowChest] = useState(false)
  const [chestOpened, setChestOpened] = useState(false)
  const [lockCode, setLockCode] = useState('')
  const [lockError, setLockError] = useState('')
  const [dateHintLevel, setDateHintLevel] = useState(0)
  const [pieces, setPieces] = useState<number[]>(shufflePieces)
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null)
  const [selectedLetters, setSelectedLetters] = useState<number[]>([])
  const [cipherError, setCipherError] = useState('')
  const [memoryOrder, setMemoryOrder] = useState<MemoryId[]>([])
  const [memoryError, setMemoryError] = useState('')
  const photoUrl = `${import.meta.env.BASE_URL}images/dia15-rompecabezas.jpeg`

  const allSolved = completed.length === PUZZLES.length
  const selectedWord = selectedLetters.map((index) => LETTER_TILES[index]).join('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed))
    } catch {
      // La experiencia sigue funcionando aunque el navegador no permita guardar.
    }
  }, [completed])

  const markSolved = (id: PuzzleId) => {
    setCompleted((previous) =>
      previous.includes(id) ? previous : [...previous, id],
    )
  }

  const closePuzzle = () => {
    setActivePuzzle(null)
    setLockError('')
    setCipherError('')
    setMemoryError('')
    setDateHintLevel(0)
  }

  const solveDate = () => {
    if (lockCode === '2812') {
      markSolved('date')
      setLockError('')
      return
    }
    setLockError('Esa combinación no abre el candado. Mira las pistas con calma e inténtalo otra vez.')
  }

  const swapPiece = (index: number) => {
    if (completed.includes('photo')) return
    if (selectedPiece === null) {
      setSelectedPiece(index)
      return
    }
    if (selectedPiece === index) {
      setSelectedPiece(null)
      return
    }
    const next = [...pieces]
    ;[next[selectedPiece], next[index]] = [next[index], next[selectedPiece]]
    setPieces(next)
    setSelectedPiece(null)
    if (next.every((piece, position) => piece === position)) {
      markSolved('photo')
    }
  }

  const chooseLetter = (index: number) => {
    if (!selectedLetters.includes(index)) setSelectedLetters((previous) => [...previous, index])
  }

  const solveLetter = () => {
    if (selectedWord === 'TEQUIERO') {
      markSolved('letter')
      setCipherError('')
      return
    }
    setCipherError('Todavía no forma las dos palabras. Puedes borrar la última letra e intentarlo de nuevo.')
  }

  const chooseMemory = (id: MemoryId) => {
    if (memoryOrder.includes(id) || completed.includes('memories')) return
    const expected: MemoryId[] = ['painting', 'ferris', 'strawberries']
    const next = [...memoryOrder, id]
    if (id !== expected[next.length - 1]) {
      setMemoryOrder([])
      setMemoryError('Ese recuerdo va en otro lugar. Inténtalo de nuevo desde el principio.')
      return
    }
    setMemoryOrder(next)
    setMemoryError('')
    if (next.length === expected.length) markSolved('memories')
  }

  const resetProgress = () => {
    setCompleted([])
    setPieces(shufflePieces())
    setSelectedPiece(null)
    setLockCode('')
    setSelectedLetters([])
    setDateHintLevel(0)
    setMemoryOrder([])
    setChestOpened(false)
    setShowChest(false)
    try { localStorage.removeItem(STORAGE_KEY) } catch { /* Sin almacenamiento, se reinicia en pantalla. */ }
  }

  return (
    <main className="day15" role="dialog" aria-modal="true" aria-label="El cofre de los recuerdos">
      <div className="d15-snow d15-snow-one" />
      <div className="d15-snow d15-snow-two" />
      <div className="d15-window-glow" />
      <button className="d15-back" type="button" onClick={onClose}>
        <ArrowLeft size={17} /> <span>Volver al calendario</span>
      </button>

      <div className="d15-room">
        <header className="d15-heading">
          <p className="d15-eyebrow"><Sparkles size={13} /> UNA HABITACIÓN LLENA DE RECUERDOS</p>
          <h1>El cofre de <em>los recuerdos</em></h1>
          <p className="d15-intro">Cuatro pequeños secretos guardan la llave de algo especial. Puedes descubrirlos en el orden que quieras.</p>
          <div className="d15-rule"><span /><i>✦</i><span /></div>
        </header>

        <section className="d15-progress" aria-label="Progreso de acertijos">
          <div><span>Secretos descubiertos</span><strong>{completed.length} <small>/ 4</small></strong></div>
          <div className="d15-progress-track"><span style={{ width: `${completed.length * 25}%` }} /></div>
        </section>

        <section className="d15-chest-scene">
          <div className={allSolved ? 'd15-chest-halo is-ready' : 'd15-chest-halo'} />
          <button
            type="button"
            className={chestOpened ? 'd15-chest is-open' : 'd15-chest'}
            onClick={() => { if (allSolved) { setChestOpened(true); setShowChest(true) } }}
            disabled={!allSolved}
            aria-label={allSolved ? 'Abrir el cofre de los recuerdos' : 'Cofre todavía cerrado'}
          >
            <span className="d15-chest-lid"><i /></span>
            <span className="d15-chest-body"><i /><b>✦</b><i /></span>
            <span className="d15-chest-lock"><LockKeyhole size={20} /></span>
            <span className="d15-chest-shadow" />
          </button>
          <p className="d15-chest-caption">{allSolved ? 'La última llave está en tus manos' : 'El cofre espera a que encuentres sus cuatro llaves'}</p>
        </section>

        <section className="d15-puzzle-list" aria-label="Acertijos">
          {PUZZLES.map((puzzle, index) => {
            const solved = completed.includes(puzzle.id)
            const Icon = puzzle.id === 'date' ? KeyRound : puzzle.id === 'photo' ? ImageIcon : puzzle.id === 'letter' ? BookOpen : Heart
            return (
              <motion.button
                key={puzzle.id}
                type="button"
                className={solved ? 'd15-puzzle-card is-solved' : 'd15-puzzle-card'}
                onClick={() => setActivePuzzle(puzzle.id)}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
              >
                <span className="d15-puzzle-number">{String(index + 1).padStart(2, '0')}</span>
                <span className="d15-puzzle-icon"><Icon size={21} /></span>
                <span className="d15-puzzle-copy"><strong>{puzzle.title}</strong><small>{puzzle.subtitle}</small></span>
                <span className="d15-puzzle-status">{solved ? <Check size={18} /> : <span>♡</span>}</span>
              </motion.button>
            )
          })}
        </section>

        <footer className="d15-footer"><span>Hecho con cariño, para ti</span><Heart size={12} fill="currentColor" /></footer>
      </div>

      <AnimatePresence>
        {activePuzzle && (
          <motion.div className="d15-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closePuzzle}>
            <motion.section className="d15-modal" role="dialog" aria-modal="true" aria-labelledby="d15-modal-title" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.97 }} onClick={(event) => event.stopPropagation()}>
              <button className="d15-modal-close" type="button" onClick={closePuzzle} aria-label="Cerrar"><X size={19} /></button>
              <p className="d15-modal-kicker">UN SECRETO DEL ÁTICO</p>
              <h2 id="d15-modal-title">{PUZZLES.find((puzzle) => puzzle.id === activePuzzle)?.title}</h2>
              {completed.includes(activePuzzle) ? (
                activePuzzle === 'photo' ? (
                  <motion.div className="d15-photo-reveal" initial={{ opacity: 0, scale: 0.82, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 150, damping: 13 }}>
                    <div className="d15-photo-celebration" aria-hidden="true">✦　✧　♡　✧　✦</div>
                    <strong>¡El recuerdo volvió a estar completo!</strong>
                    <p>Así se ve cuando cada pedacito encuentra su lugar.</p>
                    <img src={photoUrl} alt="Fotografía completa del recuerdo" />
                    <div className="d15-photo-celebration" aria-hidden="true">♡　✦　♡</div>
                  </motion.div>
                ) : (
                  <div className="d15-already-solved"><span>✦</span><strong>{activePuzzle === 'letter' ? 'La carta por fin puede leerse.' : 'Este recuerdo ya encontró su lugar.'}</strong>{activePuzzle === 'letter' ? <p className="d15-decoded-message">{LOVE_MESSAGE}</p> : <p>Puedes volver a recorrerlo cuando quieras.</p>}</div>
                )
              ) : (
                <>
                  {activePuzzle === 'date' && (
                    <div className="d15-puzzle-content">
                      <p className="d15-instruction">No fue una mirada ni una salida, pero sí un comienzo. Algo pequeño, a la distancia, abrió la puerta a todo lo que vino después. Encuentra los dos números que guardan ese inicio y júntalos en el orden habitual de una fecha.</p>
                      <div className="d15-date-riddle"><span>✦</span><p>Hay comienzos que no hacen ruido, pero cambian toda la historia.</p></div>
                      {dateHintLevel > 0 && <p className="d15-hint">{dateHintLevel === 1 ? 'Pista 1: piensa en lo que ocurrió antes de nuestros primeros planes y encuentros.' : 'Pista 2: uno de los números pertenece al mes que despide el calendario.'}</p>}
                      <button className="d15-secondary" type="button" onClick={() => setDateHintLevel((level) => Math.min(2, level + 1))} disabled={dateHintLevel >= 2}>{dateHintLevel === 0 ? 'Necesito una pista' : dateHintLevel === 1 ? 'Dame otra pista' : 'Pistas reveladas'}</button>
                      <label className="d15-field-label" htmlFor="d15-lock-code">Escribe la combinación de cuatro números</label>
                      <input id="d15-lock-code" className="d15-text-input d15-code-input" inputMode="numeric" autoComplete="off" maxLength={4} placeholder="••••" value={lockCode} onChange={(event) => setLockCode(event.target.value.replace(/\D/g, '').slice(0, 4))} />
                      {lockError && <p className="d15-error">{lockError}</p>}
                      <button className="d15-action" type="button" onClick={solveDate}>Probar la combinación</button>
                    </div>
                  )}

                  {activePuzzle === 'photo' && (
                    <div className="d15-puzzle-content">
                      <p className="d15-instruction">Esta imagen se desordenó con el tiempo. Toca una pieza y luego otra para intercambiarlas. Cuando todas estén en su sitio, el recuerdo aparecerá completo.</p>
                      <div className="d15-jigsaw" aria-label="Rompecabezas de veinte piezas">
                        {pieces.map((piece, index) => {
                          const sourceColumn = piece % 4
                          const sourceRow = Math.floor(piece / 4)
                          return (
                            <button
                              key={index}
                              type="button"
                              className={selectedPiece === index ? 'd15-jigsaw-piece is-selected' : 'd15-jigsaw-piece'}
                              style={{
                                backgroundImage: `url("${photoUrl}")`,
                                backgroundPosition: `${sourceColumn * (100 / 3)}% ${sourceRow * 25}%`,
                              }}
                              onClick={() => swapPiece(index)}
                              aria-label={`Pieza ${index + 1}`}
                            />
                          )
                        })}
                      </div>
                      <div className="d15-jigsaw-meta"><span>20 PIEZAS</span><span>{pieces.filter((piece, index) => piece === index).length} en su lugar</span></div>
                      <button className="d15-secondary" type="button" onClick={() => { setPieces(shufflePieces()); setSelectedPiece(null) }}>Mezclar de nuevo</button>
                    </div>
                  )}

                  {activePuzzle === 'letter' && (
                    <div className="d15-puzzle-content">
                      <p className="d15-instruction">Las letras se mezclaron y esconden dos palabras que suelo decirte. Toca las letras una por una para formar la frase. No necesitas descifrar nada: solo encontrar el orden correcto.</p>
                      <div className="d15-word-builder"><span>ASÍ VA QUEDANDO</span><strong>{selectedWord.length > 2 ? `${selectedWord.slice(0, 2)} ${selectedWord.slice(2)}` : selectedWord || '· · · · · · · ·'}</strong><small>{selectedWord.length} de 8 letras</small></div>
                      <div className="d15-letter-tiles">{LETTER_TILES.map((letter, index) => <button key={index} type="button" className={selectedLetters.includes(index) ? 'd15-letter-tile is-used' : 'd15-letter-tile'} disabled={selectedLetters.includes(index)} onClick={() => chooseLetter(index)}>{letter}</button>)}</div>
                      <button className="d15-secondary" type="button" onClick={() => { setSelectedLetters((previous) => previous.slice(0, -1)); setCipherError('') }} disabled={selectedLetters.length === 0}>Borrar última letra</button>
                      {cipherError && <p className="d15-error">{cipherError}</p>}
                      <button className="d15-action" type="button" onClick={solveLetter} disabled={selectedLetters.length !== 8}>Comprobar la frase</button>
                    </div>
                  )}

                  {activePuzzle === 'memories' && (
                    <div className="d15-puzzle-content">
                      <p className="d15-instruction">Hay tres recuerdos esperando su lugar. Ordénalos tal como fueron llegando a nuestra historia, tocando primero el que ocurrió antes.</p>
                      <div className="d15-memory-list">
                        {MEMORIES.map((memory) => {
                          const position = memoryOrder.indexOf(memory.id)
                          return (
                            <button key={memory.id} type="button" className={position >= 0 ? 'd15-memory-option is-picked' : 'd15-memory-option'} onClick={() => chooseMemory(memory.id)} disabled={position >= 0}>
                              <span className="d15-memory-symbol">{memory.symbol}</span>
                              <span><strong>{memory.title}</strong><small>{memory.detail}</small></span>
                              <b>{position >= 0 ? position + 1 : '· · ·'}</b>
                            </button>
                          )
                        })}
                      </div>
                      {memoryError && <p className="d15-error">{memoryError}</p>}
                      <p className="d15-memory-progress">{memoryOrder.length} de 3 recuerdos en su lugar</p>
                    </div>
                  )}
                </>
              )}
              {completed.includes(activePuzzle) && <button className="d15-action" type="button" onClick={closePuzzle}>Volver al ático</button>}
              <p className="d15-modal-signature">Con amor, Steven <span>✦</span></p>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showChest && (
          <motion.div className="d15-overlay d15-chest-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowChest(false)}>
            <motion.section className="d15-modal d15-final-modal" role="dialog" aria-modal="true" aria-labelledby="d15-final-title" initial={{ opacity: 0, y: 22, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16 }} onClick={(event) => event.stopPropagation()}>
              <button className="d15-modal-close" type="button" onClick={() => setShowChest(false)} aria-label="Cerrar"><X size={19} /></button>
              <div className="d15-final-emblem"><Heart size={28} fill="currentColor" /><Sparkles size={15} /></div>
              <p className="d15-modal-kicker">EL SECRETO QUE GUARDABA EL COFRE</p>
              <h2 id="d15-final-title">Y esto todavía no termina, mi amor…</h2>
              <p className="d15-final-message">Este detallito te lo voy a entregar el <strong>25 de diciembre</strong>, junto con los demás regalos que tengo preparados para ti. Por ahora, quería regalarte este pequeño recorrido por algunos de nuestros recuerdos y recordarte cuánto te amo.</p>
              <div className="d15-final-clue"><span>UNA ÚLTIMA PISTA</span><p>Tres letras pueden esconder una selva entera. No busques en los árboles ni entre las hojas; la respuesta no está en su origen, sino en lo que representa. El 25 tendrás la respuesta entre tus manos.</p></div>
              <p className="d15-final-signature">Con todo mi amor, Steven <Heart size={13} fill="currentColor" /></p>
              <button className="d15-action" type="button" onClick={() => setShowChest(false)}>Guardar este secreto</button>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="d15-reset-wrap"><button type="button" onClick={resetProgress}>Reiniciar los acertijos</button></div>
    </main>
  )
}
