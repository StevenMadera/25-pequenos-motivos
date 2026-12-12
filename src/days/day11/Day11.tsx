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
  { title: 'El teatro de nuestra historia', kicker: 'UNA HISTORIA EN CATORCE ESCENAS', copy: 'Una historia que comenzó un día cualquiera y que todavía tiene muchas escenas por estrenar.', action: 'Abrir el telón', kind: 'ticket' },
  { title: 'Solamente hablábamos por chat', kicker: 'ESCENA I · LOS PRIMEROS MENSAJES', copy: 'Al principio éramos dos personas al otro lado de una pantalla. Conversaciones que iban y venían, sin imaginar todo lo que podían llegar a significar.', action: 'Seguir la historia', kind: 'chat' },
  { title: 'La invitación inesperada', kicker: 'ESCENA II · UNA NOCHE DISTINTA', copy: 'Aquel 2 de febrero estabas en un bar con una amiga. Y entre tantas cosas que podían pasar, llegó esa invitación que cambió los planes de la noche.', action: 'Ver qué pasó', kind: 'invite' },
  { title: 'Y yo fui', kicker: 'ESCENA III · DECIDÍ IR', copy: 'Y sí, fui. Tal vez parecía un plan sencillo, pero para mí fue el comienzo de algo que todavía no sabía cómo iba a contar.', action: 'Continuar', kind: 'meet' },
  { title: 'Una noche de tragos', kicker: 'ESCENA IV · LA MESA PARA DOS', copy: 'Nos sentamos, compartimos unos tragos y empezamos a conocernos de otra manera. Entre conversaciones, risas y momentos que hicieron que la noche se sintiera distinta…', action: 'La siguiente escena', kind: 'bar' },
  { title: 'La bolirana', kicker: 'ESCENA V · UN PEQUEÑO RETO', copy: 'También jugamos bolirana: había que apuntar bien y encestar las bolitas en los agujeros de la tabla. A ver qué puntería tienes.', action: 'Ir al mirador', kind: 'bolirana' },
  { title: 'El camino al mirador', kicker: 'ESCENA VI · LA CIUDAD DE FONDO', copy: 'Después vino el camino hacia el mirador. La noche, las luces de la ciudad y ese momento en el que una salida cualquiera ya se estaba convirtiendo en un recuerdo.', action: 'Llegar al final', kind: 'viewpoint' },
  { title: 'El primer capítulo', kicker: '2 DE FEBRERO DE 2026', copy: 'Ese día empezó nuestra historia. No sabíamos cuántas escenas vendrían después, pero hoy me gusta mirar atrás y pensar que todo comenzó con una conversación y una invitación.', action: 'Conocer a la protagonista', kind: 'final' },
  { title: 'La protagonista', kicker: 'PARTE II · LO QUE ME ENCANTA DE TI', copy: 'Y si esta historia tiene una protagonista, eres tú. No por un papel que tengas que interpretar, sino por esa forma tan tuya de hacer que cada escena valga la pena.', action: 'Descubrir sus ojos', kind: 'portrait' },
  { title: 'Esos ojos tuyos', kicker: 'UN DETALLE QUE SIEMPRE ME DETIENE', copy: 'Hay algo en tus ojos que siempre consigue llamar mi atención. A veces basta con mirarte para que todo lo demás pase a segundo plano.', action: 'Mirar de cerca', kind: 'eyes' },
  { title: 'Tu cabello', kicker: 'ESA FORMA TAN TUYA', copy: 'Tu cabello rojito, liso y de ese largo que ya reconozco tanto. Es uno de esos detalles que, sin hacer ruido, hacen que seas inconfundiblemente tú.', action: 'Seguir', kind: 'hair' },
  { title: 'Cuando hablas en serio', kicker: 'Y YO ME QUEDO ESCUCHÁNDOTE', copy: 'Me gusta cuando hablas seria, cuando explicas lo que piensas y te tomas tus palabras en serio. Hay algo en esa manera tuya de expresarte que admiro y disfruto.', action: 'Una última cosa', kind: 'serious' },
  { title: 'Mis idioteces y tú', kicker: 'NUESTRA ESCENA FAVORITA', copy: 'Yo salgo con alguna ocurrencia, un comentario sin sentido o una de mis idioteces… y tú, de alguna manera, terminas siguiéndome el juego. Me encanta que podamos ser así.', action: 'Ver el final', kind: 'silly' },
  { title: 'Mi protagonista favorita', kicker: 'FIN DE LA SEGUNDA PARTE', copy: 'La protagonista no necesita actuar. Así, siendo ella misma, ya es mi favorita.', action: 'Volver al comienzo', kind: 'favorite' },
] as const

type SceneKind = typeof scenes[number]['kind']

const sceneImages: Record<SceneKind, string> = {
  ticket: 'escena-01-teatro.jpeg',
  chat: 'escena-02-primer-chat.jpeg',
  invite: 'escena-03-la-invitacion.jpeg',
  meet: 'escena-04-primer-encuentro.jpeg',
  bar: 'escena-05-primeros-tragos.jpeg',
  bolirana: 'escena-06-bolirana.jpeg',
  viewpoint: 'escena-07-camino-mirador.jpeg',
  final: 'escena-08-mirador.jpeg',
  portrait: 'escena-09-su-belleza.jpeg',
  eyes: 'escena-10-sus-ojos.jpeg',
  hair: 'escena-11-su-cabello.jpeg',
  serious: 'escena-12-su-voz.jpeg',
  silly: 'escena-13-nuestras-locuras.jpeg',
  favorite: 'escena-14-nuestra-historia.jpeg',
}

const revealMessages: Partial<Record<SceneKind, string>> = {
  portrait: 'No hay que inventarte un personaje: me encanta la persona que eres.',
  eyes: 'Podría quedarme un buen rato mirándolos y aun así encontrar algo nuevo.',
  hair: 'Ese rojito y esa forma de llevarlo ya son parte de la imagen que tengo de ti.',
  serious: 'Me gusta escucharte cuando hablas con esa seguridad y esa seriedad tan tuyas.',
  silly: 'Gracias por seguirme el juego incluso cuando mis ocurrencias no tienen ni pies ni cabeza.',
  favorite: 'De todas las historias que podría ver, me quedo con la que puedo compartir contigo.',
}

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

function StageArt({ kind, imageSrc, onPlay, ballX, ballY, dragging, hitHole, score, shots, throwMessage, revealed, onReveal }: {
  kind: SceneKind
  imageSrc: string
  onPlay?: (event: ReactPointerEvent<HTMLDivElement>) => void
  ballX: number
  ballY: number
  dragging: boolean
  hitHole: number | null
  score: number
  shots: number
  throwMessage: string
  revealed: boolean
  onReveal: () => void
}) {
  return (
    <div className={`d11-art d11-art-${kind} d11-art-has-image`} aria-label="Ilustración de la escena">
      <img className="d11-scene-image" src={imageSrc} alt="" />
      {revealMessages[kind] && <button type="button" className="d11-image-reveal" onClick={onReveal} aria-label="Descubrir este detalle">✦</button>}
      {kind === 'ticket' && <div className="d11-ticket"><Ticket size={25}/><span>UNA NOCHE</span><strong>02 · 02 · 26</strong><small>ADMIT ONE</small></div>}
      {kind === 'chat' && <div className="d11-phones"><div className="d11-phone"><i/><b/><span/><em/></div><div className="d11-chat-bubble left">Hola, ¿cómo va tu día?</div><div className="d11-chat-bubble right">Bien, ¿y el tuyo?</div><div className="d11-chat-bubble left short">Jajaja ✨</div></div>}
      {kind === 'invite' && <div className="d11-phone-notice"><span>UNA NOTIFICACIÓN</span><b>Una invitación inesperada</b><small>Esta noche puede ponerse interesante.</small><i>✦</i></div>}
      {kind === 'meet' && <div className="d11-meet"><div className="d11-door"/><div className="d11-person d11-person-him"/><div className="d11-person d11-person-her"><i/></div><span>Y entonces, nos vimos.</span></div>}
      {kind === 'bar' && <div className="d11-bar-table"><div className="d11-lamp"/><div className="d11-glass one"><i/></div><div className="d11-glass two"><i/></div><div className="d11-table-line"/><span>una mesa · dos historias</span></div>}
      {kind === 'bolirana' && <div className="d11-bolirana" onPointerDown={onPlay} onPointerMove={onPlay} onPointerUp={onPlay} onPointerCancel={onPlay} role="button" tabIndex={0} aria-label="Arrastra la bolita y suéltala para intentar meterla en uno de los agujeros">
        <div className="d11-bolirana-board">
          <div className="d11-bolirana-title">BOLIRANA</div>
          <div className="d11-targets">{[0,1,2,3,4,5,6,7,8].map((n) => <div key={n} className={`d11-target ${hitHole === n ? 'scored' : ''}`}><i/><b>{[10,20,30,50,30,20,10,40,20][n]}</b></div>)}</div>
          <div className="d11-board-ledge"/>
        </div>
        <div className={`d11-ball ${dragging ? 'dragging' : ''} ${hitHole !== null ? 'thrown' : ''}`} style={{ left: `${ballX}%`, top: `${ballY}%` }} />
        <span className="d11-bolirana-help">{dragging ? '¡Suelta para lanzar!' : throwMessage}</span>
        <span className="d11-score">{score} puntos · {shots} {shots === 1 ? 'tiro' : 'tiros'}</span>
      </div>}
      {kind === 'viewpoint' && <div className="d11-city"><div className="d11-moon"/><div className="d11-skyline">{Array.from({length: 12}, (_, i) => <i key={i} style={{height: `${28 + (i * 19) % 60}%`}}/>)}</div><div className="d11-walkers"><i/><b/></div><div className="d11-railing"/></div>}
      {kind === 'final' && <div className="d11-date-card"><Sparkles/><span>EL COMIENZO DE TODO</span><strong>02</strong><b>FEBRERO · 2026</b><small>Y todavía quedan muchas escenas.</small></div>}
      {kind === 'portrait' && <div className="d11-portrait"><div className="d11-portrait-light"/><button className="d11-portrait-star" onClick={onReveal} aria-label="Descubrir a la protagonista"><Sparkles size={24}/></button><div className="d11-portrait-person"><i/><b/><span/></div><span className="d11-portrait-caption">LA PROTAGONISTA DE ESTA HISTORIA</span></div>}
      {kind === 'eyes' && <div className="d11-eyes-art"><div className="d11-eye eye-left"><i/></div><div className="d11-eye eye-right"><i/></div><button className="d11-art-hotspot eyes-hotspot" onClick={onReveal}>✦</button><span>HAY MIRADAS QUE SE QUEDAN</span></div>}
      {kind === 'hair' && <div className="d11-hair-art"><div className="d11-hair-glow"/><div className="d11-hair-person"><i/><b/><span/></div><button className="d11-art-hotspot hair-hotspot" onClick={onReveal}>✦</button><small>UN DETALLE INCONFUNDIBLE</small></div>}
      {kind === 'serious' && <div className="d11-serious-art"><div className="d11-serious-spot"/><div className="d11-serious-profile"><i/><b/></div><div className="d11-speech-lines"><i/><i/><i/></div><button className="d11-art-hotspot serious-hotspot" onClick={onReveal}>Escuchar</button></div>}
      {kind === 'silly' && <div className="d11-silly-art"><div className="d11-silly-bubble bubble-one">¿En serio? 😄</div><div className="d11-silly-bubble bubble-two">JAJAJA</div><div className="d11-silly-star">✦</div><div className="d11-silly-couple"><i/><b/></div><button className="d11-art-hotspot silly-hotspot" onClick={onReveal}>Toca aquí</button></div>}
      {kind === 'favorite' && <div className="d11-favorite-art"><div className="d11-favorite-curtain left"/><div className="d11-favorite-curtain right"/><div className="d11-favorite-spot"/><div className="d11-favorite-frame"><Sparkles/><span>MI PROTAGONISTA</span><strong>FAVORITA</strong><small>SIENDO TÚ, SIEMPRE</small></div><button className="d11-art-hotspot favorite-hotspot" onClick={onReveal}>✦</button></div>}
      {revealed && revealMessages[kind] && <div className="d11-revealed-note">✦ {revealMessages[kind]} ✦</div>}
      <div className="d11-art-floor"/>
    </div>
  )
}

export default function Day11({ onClose, onTrack }: Day11Props) {
  const [scene, setScene] = useState(0)
  const [started, setStarted] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [ballX, setBallX] = useState(50)
  const [ballY, setBallY] = useState(88)
  const [dragging, setDragging] = useState(false)
  const [shots, setShots] = useState(0)
  const [score, setScore] = useState(0)
  const [hitHole, setHitHole] = useState<number | null>(null)
  const [throwMessage, setThrowMessage] = useState('Arrastra la bolita hacia uno de los agujeros y suelta')
  const [revealed, setRevealed] = useState(false)
  const reduced = useReducedMotion()
  const play = useTheaterAudio(soundOn)
  const current = scenes[scene]

  useEffect(() => {
    onTrack?.('day12_open', 12, { interaction: 'theater' })
    return () => { }
  }, [onTrack])

  const changeScene = (next: number) => {
    setScene(next)
    setRevealed(false)
    play(next > scene ? 392 : 330, 0.12)
    onTrack?.('day12_scene', 12, { interaction: `scene_${next + 1}` })
  }

  const reveal = () => {
    setRevealed(true)
    play(740, 0.22, 'triangle')
    onTrack?.('day12_scene_reveal', 12, { interaction: `reveal_${scene + 1}` })
  }

  const start = () => {
    setStarted(true)
    play(523, 0.22)
    onTrack?.('day12_start', 12, { interaction: 'ticket_open' })
  }

  const handlePointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = Math.max(5, Math.min(95, ((event.clientX - rect.left) / rect.width) * 100))
    const y = Math.max(8, Math.min(92, ((event.clientY - rect.top) / rect.height) * 100))
    if (event.type === 'pointerdown') {
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragging(true)
      setHitHole(null)
      setBallX(x)
      setBallY(y)
      setThrowMessage('Calculando la puntería…')
      return
    }
    if (event.type === 'pointermove' && dragging) {
      setBallX(x)
      setBallY(y)
      return
    }
    if ((event.type === 'pointerup' || event.type === 'pointercancel') && dragging) {
      setDragging(false)
      setShots(value => value + 1)
      // The nine real targets are arranged in a 3 × 3 grid on the board.
      const targets = [
        {x:32,y:38},{x:50,y:38},{x:68,y:38},
        {x:32,y:53},{x:50,y:53},{x:68,y:53},
        {x:32,y:68},{x:50,y:68},{x:68,y:68},
      ]
      const nearest = targets.map((target,index) => ({...target,index,distance:Math.hypot(target.x-x,(target.y-y)*1.25)})).sort((a,b)=>a.distance-b.distance)[0]
      if (nearest.distance < 10) {
        const points = [10,20,30,50,30,20,10,40,20][nearest.index]
        setHitHole(nearest.index)
        setBallX(nearest.x)
        setBallY(nearest.y)
        setScore(value => value + points)
        setThrowMessage(`¡Bien! ${points} puntos`)
        play(660 + points * 3, 0.28, 'triangle')
      } else {
        setHitHole(null)
        setThrowMessage('¡Casi! Inténtalo otra vez')
        play(180, 0.18, 'triangle')
      }
      window.setTimeout(() => { setBallX(50); setBallY(88); setHitHole(null) }, 1050)
    }
  }

  const resetGame = () => {
    setShots(0); setScore(0); setBallX(50); setBallY(88); setHitHole(null)
    setThrowMessage('Arrastra la bolita hacia uno de los agujeros y suelta')
    play(440, 0.12)
  }

  const next = () => {
    if (scene < scenes.length - 1) {
      changeScene(scene + 1)
      return
    }
    setScene(0)
    setStarted(false)
    setRevealed(false)
    resetGame()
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
      <header className="d11-header"><span>EL TEATRO DE NUESTRA HISTORIA</span><b>DÍA 12</b></header>
      <section className="d11-stage">
        <div className="d11-stage-top"><i/><span>TEATRO · FUNCIÓN N.º 12</span><i/></div>
        <AnimatePresence mode="wait">
          {!started ? (
            <motion.div className="d11-premiere" key="premiere" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-16}} transition={{duration: reduced ? 0 : .55}}>
              <div className="d11-premiere-light"/>
              <span className="d11-eyebrow">UNA HISTORIA NUESTRA</span>
              <h1>El teatro de<br/><em>nuestra historia</em></h1>
              <p>Una historia que comenzó un día cualquiera y que todavía tiene muchas escenas por estrenar.</p>
              <div className="d11-premiere-ticket"><Ticket/><div><b>GRAN ESTRENO</b><span>02 FEBRERO 2026 · DOS PROTAGONISTAS</span></div><strong>12</strong></div>
              <button type="button" className="d11-primary" onClick={start}>Abrir el telón <ChevronRight size={17}/></button>
            </motion.div>
          ) : (
            <motion.div className="d11-performance" key={scene} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} transition={{duration: reduced ? 0 : .38}}>
              <div className="d11-scene-number">{scene < 8 ? 'PARTE I' : 'PARTE II'} <span>·</span> ESCENA {String(scene + 1).padStart(2,'0')} / 14</div>
              <StageArt kind={current.kind} imageSrc={`${import.meta.env.BASE_URL}images/day-12/${sceneImages[current.kind]}`} onPlay={handlePointer} ballX={ballX} ballY={ballY} dragging={dragging} hitHole={hitHole} score={score} shots={shots} throwMessage={throwMessage} revealed={revealed} onReveal={reveal}/>
              <div className="d11-copy">
                <span className="d11-eyebrow">{current.kicker}</span>
                <h2>{current.title}</h2>
                <p>{current.copy}</p>
                {current.kind === 'bolirana' && <div className="d11-game-controls"><span>{score} puntos acumulados</span><button type="button" onClick={resetGame}><RotateCcw size={13}/> Reiniciar</button></div>}
              </div>
              <div className="d11-navigation">
                <button type="button" className="d11-prev" onClick={() => changeScene(Math.max(0, scene - 1))} disabled={scene === 0}><ChevronLeft size={17}/> Anterior</button>
                <div className="d11-dots">{scenes.map((item, index) => <button key={item.kind} type="button" aria-label={`Ir a escena ${index + 1}`} aria-current={index === scene ? 'step' : undefined} onClick={() => changeScene(index)} className={index === scene ? 'active' : ''}/>)}</div>
                <button type="button" className="d11-next" onClick={next}>{scene === 13 ? 'Volver al comienzo' : current.action}<ChevronRight size={16}/></button>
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
