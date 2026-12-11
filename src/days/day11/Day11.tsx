import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ChevronLeft, ChevronRight, Volume2, VolumeX, RotateCcw, Ticket, Sparkles } from 'lucide-react'
import './day11.css'

interface Day11Props {
  onClose: () => void
  onTrack?: (event: string, dayId?: number, metadata?: { interaction?: string }) => void
}

const scenes = [
  { title: 'El teatro de nuestra historia', kicker: 'UNA HISTORIA EN OCHO ESCENAS', copy: 'Una historia que comenzó un día cualquiera y que todavía tiene muchas escenas por estrenar.', action: 'Abrir el telón', kind: 'ticket' },
  { title: 'Solamente hablábamos por chat', kicker: 'ESCENA I · LOS PRIMEROS MENSAJES', copy: 'Al principio éramos dos personas al otro lado de una pantalla. Conversaciones que iban y venían, sin imaginar todo lo que podían llegar a significar.', action: 'Seguir la historia', kind: 'chat' },
  { title: 'La invitación inesperada', kicker: 'ESCENA II · UNA NOCHE DISTINTA', copy: 'Aquel 2 de febrero estabas en un bar con una amiga. Y entre tantas cosas que podían pasar, llegó esa invitación que cambió los planes de la noche.', action: 'Ver qué pasó', kind: 'invite' },
  { title: 'Y yo fui', kicker: 'ESCENA III · DECIDÍ IR', copy: 'Y sí, fui. Tal vez parecía un plan sencillo, pero para mí fue el comienzo de algo que todavía no sabía cómo iba a contar.', action: 'Continuar', kind: 'meet' },
  { title: 'Una noche de tragos', kicker: 'ESCENA IV · LA MESA PARA DOS', copy: 'Nos sentamos, compartimos unos tragos y empezamos a conocernos de otra manera. Entre conversaciones, risas y alguna que otra promesa de que cierto día sí ibas a dejar de tomar tanto…', action: 'La siguiente escena', kind: 'bar' },
  { title: 'La bolirana', kicker: 'ESCENA V · UN PEQUEÑO RETO', copy: 'También hubo bolirana. Esta vez te toca a ti: arrastra la bolita hacia atrás y suéltala para intentar tumbar los pinos.', action: 'Ir al mirador', kind: 'bolirana' },
  { title: 'El camino al mirador', kicker: 'ESCENA VI · LA CIUDAD DE FONDO', copy: 'Después vino el camino hacia el mirador. La noche, las luces de la ciudad y ese momento en el que una salida cualquiera ya se estaba convirtiendo en un recuerdo.', action: 'Llegar al final', kind: 'viewpoint' },
  { title: 'El primer capítulo', kicker: '2 DE FEBRERO DE 2026', copy: 'Ese día empezó nuestra historia. No sabíamos cuántas escenas vendrían después, pero hoy me gusta mirar atrás y pensar que todo comenzó con una conversación y una invitación.', action: 'Volver a ver la historia', kind: 'final' },
] as const

type SceneKind = typeof scenes[number]['kind']

function makeSound(context: AudioContext, frequency: number, duration = 0.16, type: OscillatorType = 'sine') {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, context.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.045, context.currentTime + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start()
  oscillator.stop(context.currentTime + duration + 0.02)
}

function useTheaterAudio(enabled: boolean) {
  const contextRef = useRef<AudioContext | null>(null)
  const play = useCallback((frequency: number, duration = 0.16, type: OscillatorType = 'sine') => {
    if (!enabled) return
    const AudioContextClass = window.AudioContext
    if (!AudioContextClass) return
    const context = contextRef.current ?? new AudioContextClass()
    contextRef.current = context
    if (context.state === 'suspended') void context.resume()
    makeSound(context, frequency, duration, type)
  }, [enabled])
  useEffect(() => () => { void contextRef.current?.close() }, [])
  useEffect(() => {
    if (!enabled) return
    const notes = [392, 440, 523, 440, 349, 392, 494, 392]
    let index = 0
    const timer = window.setInterval(() => {
      play(notes[index % notes.length], 0.52, 'sine')
      index += 1
    }, 1050)
    return () => window.clearInterval(timer)
  }, [enabled, play])
  return play
}

function StageArt({ kind, onPlay, pins, ballX, dragging }: {
  kind: SceneKind
  onPlay?: (event: ReactPointerEvent<HTMLDivElement>) => void
  pins: number
  ballX: number
  dragging: boolean
}) {
  return (
    <div className={`d11-art d11-art-${kind}`} aria-label="Escenografía ilustrada">
      <div className="d11-art-glow" />
      {kind === 'ticket' && <div className="d11-ticket"><Ticket size={25}/><span>UNA NOCHE</span><strong>02 · 02 · 26</strong><small>ADMIT ONE</small></div>}
      {kind === 'chat' && <div className="d11-phones"><div className="d11-phone"><i/><b/><span/><em/></div><div className="d11-chat-bubble left">Hola, ¿cómo va tu día?</div><div className="d11-chat-bubble right">Bien, ¿y el tuyo?</div><div className="d11-chat-bubble left short">Jajaja ✨</div></div>}
      {kind === 'invite' && <div className="d11-phone-notice"><span>UNA NOTIFICACIÓN</span><b>Una invitación inesperada</b><small>Esta noche puede ponerse interesante.</small><i>✦</i></div>}
      {kind === 'meet' && <div className="d11-meet"><div className="d11-door"/><div className="d11-person d11-person-him"/><div className="d11-person d11-person-her"><i/></div><span>Y entonces, nos vimos.</span></div>}
      {kind === 'bar' && <div className="d11-bar-table"><div className="d11-lamp"/><div className="d11-glass one"><i/></div><div className="d11-glass two"><i/></div><div className="d11-table-line"/><span>una mesa · dos historias</span></div>}
      {kind === 'bolirana' && <div className="d11-bolirana" onPointerDown={onPlay} onPointerMove={onPlay} onPointerUp={onPlay} onPointerCancel={onPlay} role="button" tabIndex={0} aria-label="Arrastra la bolita hacia atrás y suéltala para lanzar">
        <div className="d11-bolirana-board"><div className="d11-pins">{Array.from({length: 6}, (_, i) => <i key={i} className={i < 6 - pins ? 'down' : ''}/>)}</div><div className="d11-hole"/></div>
        <div className={`d11-ball ${dragging ? 'dragging' : ''}`} style={{ left: `${ballX}%` }} />
        <span className="d11-bolirana-help">{dragging ? 'Suelta para lanzar' : 'Arrastra la bolita hacia atrás'}</span>
        <span className="d11-score">{pins === 0 ? '¡Todos los pinos!' : `${6 - pins} / 6 pinos`}</span>
      </div>}
      {kind === 'viewpoint' && <div className="d11-city"><div className="d11-moon"/><div className="d11-skyline">{Array.from({length: 12}, (_, i) => <i key={i} style={{height: `${28 + (i * 19) % 60}%`}}/>)}</div><div className="d11-walkers"><i/><b/></div><div className="d11-railing"/></div>}
      {kind === 'final' && <div className="d11-date-card"><Sparkles/><span>EL COMIENZO DE TODO</span><strong>02</strong><b>FEBRERO · 2026</b><small>Y todavía quedan muchas escenas.</small></div>}
      <div className="d11-art-floor"/>
    </div>
  )
}

export default function Day11({ onClose, onTrack }: Day11Props) {
  const [scene, setScene] = useState(0)
  const [started, setStarted] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [pins, setPins] = useState(6)
  const [ballX, setBallX] = useState(12)
  const [dragging, setDragging] = useState(false)
  const [shots, setShots] = useState(0)
  const reduced = useReducedMotion()
  const dragStart = useRef<number | null>(null)
  const play = useTheaterAudio(soundOn)
  const current = scenes[scene]

  useEffect(() => {
    onTrack?.('day11_open', 11, { interaction: 'theater' })
    return () => { }
  }, [onTrack])

  const changeScene = (next: number) => {
    setScene(next)
    play(next > scene ? 392 : 330, 0.12)
    onTrack?.('day11_scene', 11, { interaction: `scene_${next + 1}` })
  }

  const start = () => {
    setStarted(true)
    play(523, 0.22)
    onTrack?.('day11_start', 11, { interaction: 'ticket_open' })
  }

  const handlePointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.type === 'pointerdown') {
      event.currentTarget.setPointerCapture(event.pointerId)
      dragStart.current = event.clientX
      setDragging(true)
      setBallX(24)
      return
    }
    if (event.type === 'pointermove' && dragging) {
      const rect = event.currentTarget.getBoundingClientRect()
      const relative = ((event.clientX - rect.left) / rect.width) * 100
      setBallX(Math.max(8, Math.min(42, relative)))
      return
    }
    if ((event.type === 'pointerup' || event.type === 'pointercancel') && dragging) {
      setDragging(false)
      dragStart.current = null
      setBallX(78)
      setShots(value => value + 1)
      setPins(value => Math.max(0, value - (Math.random() > 0.25 ? 2 : 1)))
      play(150, 0.22, 'triangle')
      window.setTimeout(() => setBallX(12), 480)
    }
  }

  const resetGame = () => { setPins(6); setShots(0); setBallX(12); play(440, 0.12) }
  const next = () => {
    if (scene === 5 && pins > 0) {
      setPins(0)
      play(660, 0.2)
    }
    if (scene < scenes.length - 1) changeScene(scene + 1)
    else { setScene(0); setStarted(false); setPins(6); setShots(0) }
  }

  return createPortal(
    <main className={`day11 ${started ? "is-open" : ""}`} role="dialog" aria-modal="true" aria-label="El teatro de nuestra historia">
      <div className="d11-backdrop"/>
      <div className="d11-curtain d11-curtain-left"/>
      <div className="d11-curtain d11-curtain-right"/>
      <div className="d11-proscenium"><span/><span/></div>
      <div className="d11-dust">{Array.from({length: 24}, (_, i) => <i key={i} style={{left: `${(i * 37) % 100}%`, top: `${(i * 23) % 100}%`, animationDelay: `${(i % 8) * -1.3}s`}}/>)}</div>
      <button type="button" className="d11-close" onClick={onClose} aria-label="Volver al calendario"><ArrowLeft size={18}/><span>Calendario</span></button>
      <button type="button" className="d11-sound" onClick={() => setSoundOn(value => !value)} aria-label={soundOn ? 'Desactivar sonido' : 'Activar sonido'}>{soundOn ? <Volume2 size={18}/> : <VolumeX size={18}/>}</button>
      <header className="d11-header"><span>EL TEATRO DE NUESTRA HISTORIA</span><b>DÍA 11</b></header>
      <section className="d11-stage">
        <div className="d11-stage-top"><i/><span>TEATRO · FUNCIÓN N.º 11</span><i/></div>
        <AnimatePresence mode="wait">
          {!started ? (
            <motion.div className="d11-premiere" key="premiere" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-16}} transition={{duration: reduced ? 0 : .55}}>
              <div className="d11-premiere-light"/>
              <span className="d11-eyebrow">UNA HISTORIA NUESTRA</span>
              <h1>El teatro de<br/><em>nuestra historia</em></h1>
              <p>Una historia que comenzó un día cualquiera y que todavía tiene muchas escenas por estrenar.</p>
              <div className="d11-premiere-ticket"><Ticket/><div><b>GRAN ESTRENO</b><span>02 FEBRERO 2026 · DOS PROTAGONISTAS</span></div><strong>11</strong></div>
              <button type="button" className="d11-primary" onClick={start}>Abrir el telón <ChevronRight size={17}/></button>
            </motion.div>
          ) : (
            <motion.div className="d11-performance" key={scene} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} transition={{duration: reduced ? 0 : .38}}>
              <div className="d11-scene-number">ESCENA {String(scene + 1).padStart(2,'0')} <span>·</span> {String(scene + 1).padStart(2,'0')} / 08</div>
              <StageArt kind={current.kind} onPlay={handlePointer} pins={pins} ballX={ballX} dragging={dragging}/>
              <div className="d11-copy">
                <span className="d11-eyebrow">{current.kicker}</span>
                <h2>{current.title}</h2>
                <p>{current.copy}</p>
                {current.kind === 'bolirana' && <div className="d11-game-controls"><span>{shots} {shots === 1 ? 'lanzamiento' : 'lanzamientos'}</span><button type="button" onClick={resetGame}><RotateCcw size={13}/> Reiniciar</button></div>}
              </div>
              <div className="d11-navigation">
                <button type="button" className="d11-prev" onClick={() => changeScene(Math.max(0, scene - 1))} disabled={scene === 0}><ChevronLeft size={17}/> Anterior</button>
                <div className="d11-dots">{scenes.map((item, index) => <button key={item.kind} type="button" aria-label={`Ir a escena ${index + 1}`} aria-current={index === scene ? 'step' : undefined} onClick={() => changeScene(index)} className={index === scene ? 'active' : ''}/>)}</div>
                <button type="button" className="d11-next" onClick={next}>{scene === 7 ? 'Repetir' : current.action}<ChevronRight size={16}/></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="d11-stage-bottom"><span>✦</span><small>UNA FUNCIÓN QUE SOLO TÚ PUEDES PROTAGONIZAR</small><span>✦</span></div>
      </section>
      <footer className="d11-footer"><span>HECHO CON CARIÑO</span><i>♡</i><span>PARA GUARDAR ESTE RECUERDO</span></footer>
    </main>,
    document.body,
  )
}
