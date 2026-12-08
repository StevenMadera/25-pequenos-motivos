import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react'
import Candle from './Candle'
import FlameCanvas from './FlameCanvas'
import DistantCandles from './DistantCandles'
import Letter from './Letter'
import WishButton from './WishButton'
import { useCandleDrag } from './useCandleDrag'
import { day07 } from './day07.config'
import { TIMELINE } from './engine/timeline'
import { THEME } from './engine/theme'
import './day07.css'

type Phase = 'ignite' | 'message' | 'transition' | 'explore' | 'finale' | 'wish'
interface Day07Props { onClose?: () => void; onComplete?: () => void; onTrack?: (event: string, day: number, metadata?: { interaction?: string; durationSeconds?: number }) => void }
export default function Day07({ onClose, onComplete, onTrack }: Day07Props) {
  const [phase, setPhase] = useState<Phase>('ignite')
  const [litCount, setLitCount] = useState(0)
  const [messageDone, setMessageDone] = useState(false)
  const [wordCount, setWordCount] = useState(0)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [radius] = useState(TIMELINE.lightRadius)
  const [remembered, setRemembered] = useState<boolean[]>(day07.carta.parrafos.map(() => false))
  const memoryTime = useRef(day07.carta.parrafos.map(() => 0))
  const lastActivity = useRef(Date.now())
  const lastProgressAt = useRef(Date.now())
  const lastProgressPercent = useRef(0)
  const [hint, setHint] = useState(false)
  const [lightAllVisible, setLightAllVisible] = useState(false)
  const [allLit, setAllLit] = useState(false)
  const [sound, setSound] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [wishDone, setWishDone] = useState(false)
  const progressMilestones = useRef(new Set<number>())
  const stage = useRef<HTMLElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const drag = useCandleDrag({ x: 210, y: 660 })
  const movement = useRef(0)
  const words = useMemo(() => day07.mensaje.map((line) => line.split(/\s+/)), [])
  const allWords = useMemo(() => words.flat(), [words])
  const onMemory = useCallback((index: number, dt: number, distance: number) => {
    if (distance < radius) memoryTime.current[index] += dt * (1 - distance / radius)
    if (memoryTime.current[index] >= TIMELINE.paragraphMemorySeconds) {
      setRemembered((current) => current[index] ? current : current.map((v, i) => i === index ? true : v))
    }
  }, [radius])
  const onProgress = useCallback((percent: number) => {
    if (percent > lastProgressPercent.current) { lastProgressPercent.current = percent; lastProgressAt.current = Date.now() }
    const milestone = percent >= 100 ? 100 : percent >= 75 ? 75 : percent >= 50 ? 50 : percent >= 25 ? 25 : 0
    if (milestone && !progressMilestones.current.has(milestone)) {
      progressMilestones.current.add(milestone)
      lastProgressAt.current = Date.now()
      onTrack?.('day7_letter_progress', 7, { interaction: String(milestone) })
    }
  }, [onTrack])
  useEffect(() => {
    onTrack?.('day7_open', 7)
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(query.matches)
    const listener = () => setReduced(query.matches)
    query.addEventListener?.('change', listener)
    let wake: { release: () => Promise<void> } | null = null
    const requestWake = async () => { try { wake = await (navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request('screen') ?? null } catch { wake = null } }
    void requestWake()
    return () => { query.removeEventListener?.('change', listener); if (wake) void wake.release().catch(() => undefined) }
  }, [onTrack])
  useEffect(() => {
    const timers = [window.setTimeout(() => setPhase('message'), TIMELINE.igniteMs)]
    return () => timers.forEach(clearTimeout)
  }, [])
  useEffect(() => {
    if (phase !== 'message') return
    let index = 0
    const timer = window.setInterval(() => {
      index += 1; setWordCount(index); setLitCount(Math.min(27, Math.floor(index / Math.max(1, allWords.length) * 27)))
      if (index >= allWords.length) {
        clearInterval(timer); setMessageDone(true); onTrack?.('day7_message_complete', 7)
        window.setTimeout(() => setPhase('transition'), TIMELINE.titleHoldMs)
      }
    }, TIMELINE.messageWordMs)
    return () => { clearInterval(timer) }
  }, [phase, allWords.length, onTrack])
  useEffect(() => {
    if (phase !== 'transition') return
    const timer = window.setTimeout(() => setPhase('explore'), TIMELINE.transitionMs)
    return () => clearTimeout(timer)
  }, [phase])
  useEffect(() => {
    if (phase !== 'explore') return
    lastActivity.current = Date.now()
    lastProgressAt.current = Date.now()
    const timer = window.setInterval(() => {
      const idle = Date.now() - lastActivity.current
      const noProgress = Date.now() - lastProgressAt.current
      if (idle > TIMELINE.hintAfterMs) setHint(true)
      if (noProgress > TIMELINE.illuminateAllAfterMs) setLightAllVisible(true)
    }, 800)
    return () => clearInterval(timer)
  }, [phase])
  useEffect(() => {
    if (!stage.current || phase !== 'explore') return
    const bounds = stage.current.getBoundingClientRect()
    drag.reset({ x: bounds.width * .5, y: bounds.height * .76 })
  }, [phase])
  useEffect(() => {
    if (phase !== 'explore') return
    let raf = 0, last = 0
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, TIMELINE.maxDelta) : 0
      last = now
      const next = drag.tick(dt)
      setPosition({ x: next.x, y: next.y })
      movement.current = next.speed
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase, drag.tick])
  const requiredIndices = day07.carta.parrafos.map((paragraph, index) => typeof paragraph === 'string' ? index : day07.media.tipo === 'ninguno' ? -1 : index).filter((index) => index >= 0)
  const complete = requiredIndices.every((index) => remembered[index])
  useEffect(() => {
    if (phase === 'explore' && (complete || allLit)) {
      setAllLit(true)
      setPhase('finale')
    }
  }, [phase, complete, allLit, onTrack])
  useEffect(() => {
    if (phase !== 'finale') return
    const timer = window.setTimeout(() => setPhase('wish'), TIMELINE.finaleMs + 3000)
    return () => clearTimeout(timer)
  }, [phase])
  const toggleSound = () => {
    const next = !sound
    setSound(next)
    if (audio.current) {
      audio.current.volume = 0.16
      if (next) void audio.current.play().catch(() => setSound(false))
      else audio.current.pause()
    }
  }
  const close = () => { onTrack?.('day7_complete', 7); onComplete?.(); onClose?.() }
  const revealAll = () => { setAllLit(true); setRemembered(day07.carta.parrafos.map(() => true)); setLightAllVisible(false); onTrack?.('day7_light_all', 7) }
  const mediaOpen = () => onTrack?.('day7_media_open', 7)
  const wish = () => { setWishDone(true); onTrack?.('day7_wish', 7) }
  const visibleWords = wordCount >= allWords.length ? allWords : allWords.slice(0, wordCount)
  const themeStyle = { '--d7-wine': THEME.wine, '--d7-rose': THEME.rose, '--d7-cream': THEME.cream, '--d7-gold': THEME.gold, '--d7-gold2': THEME.goldLight } as CSSProperties
  const candleStyle = phase === 'message' || phase === 'ignite'
    ? { left: '50%', top: '68%', transform: 'translate(-50%,-50%)' }
    : phase === 'transition' ? { left: '50%', top: '82%', transform: 'translate(-50%,-50%) scale(.58)' }
    : phase === 'finale' || phase === 'wish' ? { left: '50%', top: '84%', transform: 'translate(-50%,-50%) scale(.58)' } : { left: position.x || '50%', top: position.y || '76%', transform: 'translate(-50%,-50%) scale(.64)' }
  return <main ref={stage} className={`day07-experience d7-phase-${phase}`} aria-label="Una velita que encendí pensando en ti" role="dialog" aria-modal="true" style={themeStyle}
    onClick={() => {
      if (phase === 'message' && !messageDone) {
        setWordCount(allWords.length); setMessageDone(true); setLitCount(27)
        onTrack?.('day7_message_complete', 7); setPhase('transition')
      }
    }}
    onPointerMove={() => { lastActivity.current = Date.now(); setHint(false) }}>
    <div className="d7-vignette" /><div className="d7-grain" />
    <DistantCandles lit={litCount} highlight={phase === 'wish' || phase === 'finale'} reduced={reduced}/>
    <div className="d7-background-glow" />
    <button className="d7-close" type="button" onClick={close} aria-label="Cerrar experiencia"><ArrowLeft size={18}/></button>
    {day07.audio && <button className="d7-sound" type="button" onClick={toggleSound} aria-label={sound ? 'Desactivar sonido' : 'Activar sonido'}>{sound ? <Volume2 size={17}/> : <VolumeX size={17}/>}</button>}
    {day07.audio && <audio ref={audio} src={day07.audio.startsWith('/') ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${day07.audio}` : day07.audio} loop preload="none"/>}
    <AnimatePresence mode="wait">
      {phase === 'message' && <motion.section key="message" className="d7-message" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
        {words.map((line, lineIndex) => {
          const start = words.slice(0, lineIndex).reduce((sum, part) => sum + part.length, 0)
          const lineVisible = visibleWords.slice(start, start + line.length)
          return <p key={lineIndex}>{lineVisible.map((word, i) => <span key={i} className="d7-word">{word}{i < lineVisible.length - 1 ? ' ' : ''}</span>)}</p>
        })}
        {messageDone && <motion.h1 initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}>{day07.titulo}</motion.h1>}
        <small>TU LUZ TAMBIÉN ESTÁ AQUÍ</small>
      </motion.section>}
      {phase === 'transition' && <motion.p key="transition" className="d7-instruction" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>{day07.instrucciones.arrastrar}</motion.p>}
    </AnimatePresence>
    {(phase === 'ignite' || phase === 'message' || phase === 'transition' || phase === 'explore' || phase === 'finale' || phase === 'wish') &&
      <div className={`d7-candle-position ${phase === 'explore' ? 'is-draggable' : ''}`}
        style={phase === 'explore' ? { left: position.x || '50%', top: position.y || '76%' } : candleStyle}
        onPointerDown={phase === 'explore' ? drag.pointerDown : undefined}
        onPointerMove={phase === 'explore' ? drag.pointerMove : undefined}
        onPointerUp={phase === 'explore' ? drag.pointerUp : undefined}
        onPointerCancel={phase === 'explore' ? drag.pointerUp : undefined}>
        <FlameCanvas movement={movement.current} reduced={reduced} intensity={phase === 'wish' && wishDone ? 1.3 : 1}/>
        <Candle/>
      </div>}
    {(phase === 'explore' || phase === 'finale' || phase === 'wish') && <div className="d7-explore">
      <Letter x={position.x} y={position.y} radius={radius} remembered={remembered} allLit={allLit}
        onMemory={onMemory} onProgress={onProgress} onMediaOpen={mediaOpen}/>
      <p className="d7-instruction">{hint ? day07.instrucciones.pista : day07.instrucciones.arrastrar}</p>
      {lightAllVisible && <button type="button" className="d7-light-all" onClick={revealAll}>{day07.instrucciones.iluminarTodo}</button>}
    </div>}

    {(phase === 'finale' || phase === 'wish') && <motion.div className="d7-finale-greeting" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
      <p>{day07.carta.cierre}</p><strong>{day07.carta.firma}</strong>
    </motion.div>}
    {phase === 'wish' && <motion.section className="d7-wish-scene" initial={{opacity:0}} animate={{opacity:1}}>
      <WishButton label={day07.instrucciones.deseo} onComplete={wish}/>
      {wishDone && <motion.div className="d7-wish-result" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}}>
        <motion.span className="d7-wish-star" initial={{opacity:0,y:90,x:-10,scale:.4}} animate={{opacity:[0,1,1],y:[90,-80,-290],x:[-10,25,70],scale:[.4,1.35,1]}} transition={{duration:2.5,ease:[.2,.8,.2,1]}}>✦</motion.span><p>{day07.deseoFinal}</p>
        <button type="button" onClick={() => { setPhase('explore'); setAllLit(false); setWishDone(false); setRemembered(day07.carta.parrafos.map(() => false)); memoryTime.current = day07.carta.parrafos.map(() => 0) }}>Volver a leer</button>
        <button type="button" onClick={close}>Cerrar</button>
      </motion.div>}
    </motion.section>}
  </main>
}
