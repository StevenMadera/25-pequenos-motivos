import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Heart, Sparkles, Star, X } from 'lucide-react'
import './day14.css'

type Wish = { title: string; body: string }
type Meteor = {
  x: number; y: number; vx: number; vy: number; age: number; duration: number
  length: number; size: number; wish: number; large: boolean
}
type FixedStar = { x: number; y: number; radius: number; alpha: number; phase: number; speed: number; cross: boolean }

const WISHES: Wish[] = [
  { title: 'Aquella primera noche', body: 'A veces pienso en aquel 2 de febrero: empezamos hablando por un chat y terminamos compartiendo tragos, una bolirana y un mirador. Qué bonito que una invitación tan sencilla nos haya traído hasta aquí.' },
  { title: 'Tus ojos, siempre', body: 'Podría mirarte un montón de veces y aun así encontrar algo nuevo. No me canso de decirte lo bonitos que son tus ojos; tienen esa forma tan tuya de hacer que me quede un ratito más.' },
  { title: 'Tu risa favorita', body: 'Ojalá nunca nos falten motivos para reírnos juntos. Me encanta cuando te dejas llevar por mis ideas locas, incluso cuando no tienen demasiado sentido. Contigo, hasta lo improvisado termina siendo un recuerdo.' },
  { title: 'Lo que me das', body: 'Hay detalles tuyos que quizá parecen pequeños, pero a mí me hacen sentir muy querido. Cada cosita que me das, cada gesto y cada pensamiento que tienes conmigo se me queda guardado.' },
  { title: 'Tu manera de hablar', body: 'Me gusta escucharte cuando hablas en serio, cuando me cuentas lo que piensas y cuando me dejas conocer un poquito más de ti. Tu voz también es uno de esos lugares en los que me gusta quedarme.' },
  { title: 'Un futuro contigo', body: 'No necesito que todo esté resuelto para ilusionarme. Me emociona imaginar planes que nos incluyan a los dos: lugares por conocer, comidas por probar y días normales que algún día vamos a recordar.' },
  { title: 'Mil por ciento', body: 'Si antes sentía que te quería al noventa y nueve por ciento, volver a encontrarnos hizo que ese número se quedara pequeño. Hay sentimientos que no caben en una cifra, y lo que me pasa contigo es uno de ellos.' },
  { title: 'Tu compañía', body: 'Me hace feliz verte, compartir contigo y saber que podemos hacer especial hasta un plan sencillo. A veces no importa tanto el lugar ni lo que hagamos; me basta con que estés ahí.' },
  { title: 'Tus ocurrencias', body: 'Me encanta esa parte de ti que se anima, que sigue el juego y que convierte una idea cualquiera en una aventura nuestra. Prometo seguir proponiendo locuras bonitas para que tengamos historias que contar.' },
  { title: 'Una Navidad más', body: 'Si esta noche pudiera pedir algo para las Navidades que vienen, pediría que sigamos encontrando formas de elegirnos, de cuidarnos y de construir recuerdos que se sientan como hogar.' },
  { title: 'Días tranquilos', body: 'También deseo para ti descanso, calma y días en los que no tengas que cargar con todo. Quiero verte feliz, pero también quiero que te sientas acompañada cuando el día no salga tan bonito.' },
  { title: 'Mi deseo final', body: 'Que no se nos acaben las ganas de descubrir cosas juntos. Que sigamos sumando primeras veces, fotografías espontáneas, conversaciones largas y abrazos de esos que hacen que el mundo espere un momento.' },
]

const CAUGHT_KEY = 'adviento_dia14_caught'
const SAVED_KEY = 'adviento_dia14_saved'

function readList(key: string): number[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(value) ? value.filter((n) => Number.isInteger(n) && n >= 0 && n < WISHES.length) : []
  } catch { return [] }
}

function drawMountain(ctx: CanvasRenderingContext2D, w: number, h: number, y: number, color: string, peaks: number[], snow = false) {
  ctx.beginPath()
  ctx.moveTo(0, h)
  ctx.lineTo(0, y + peaks[0])
  for (let i = 1; i < peaks.length; i += 1) {
    const x = (i / (peaks.length - 1)) * w
    ctx.lineTo(x, y + peaks[i])
  }
  ctx.lineTo(w, h)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
  if (snow) {
    ctx.beginPath()
    ctx.moveTo(0, y + peaks[0])
    for (let i = 1; i < peaks.length; i += 1) ctx.lineTo((i / (peaks.length - 1)) * w, y + peaks[i])
    ctx.strokeStyle = 'rgba(216,220,232,.34)'
    ctx.lineWidth = 1.2
    ctx.stroke()
    for (let i = 1; i < peaks.length - 1; i += 2) {
      const x = (i / (peaks.length - 1)) * w
      ctx.beginPath(); ctx.moveTo(x - 12, y + peaks[i] + 7); ctx.lineTo(x, y + peaks[i]); ctx.lineTo(x + 14, y + peaks[i] + 9)
      ctx.strokeStyle = 'rgba(244,235,216,.22)'; ctx.lineWidth = 2; ctx.stroke()
    }
  }
}

function drawPine(ctx: CanvasRenderingContext2D, x: number, base: number, scale: number) {
  ctx.save()
  ctx.translate(x, base)
  ctx.scale(scale, scale)
  ctx.fillStyle = '#08130f'
  ctx.fillRect(-3, -26, 6, 28)
  const layers = [
    { y: -188, width: 34, height: 70 },
    { y: -148, width: 48, height: 78 },
    { y: -104, width: 62, height: 86 },
    { y: -57, width: 77, height: 88 },
  ]
  layers.forEach((layer, index) => {
    ctx.beginPath()
    ctx.moveTo(0, layer.y - layer.height / 2)
    ctx.lineTo(-layer.width, layer.y + layer.height / 2)
    ctx.lineTo(-layer.width * .56, layer.y + layer.height * .32)
    ctx.lineTo(-layer.width * .72, layer.y + layer.height * .58)
    ctx.lineTo(0, layer.y + layer.height * .43)
    ctx.lineTo(layer.width * .72, layer.y + layer.height * .58)
    ctx.lineTo(layer.width * .56, layer.y + layer.height * .32)
    ctx.lineTo(layer.width, layer.y + layer.height / 2)
    ctx.closePath()
    ctx.fillStyle = index % 2 ? '#0a1712' : '#10251b'
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(-layer.width * .68, layer.y + layer.height * .39)
    ctx.lineTo(0, layer.y - layer.height * .48)
    ctx.lineTo(layer.width * .45, layer.y + layer.height * .26)
    ctx.strokeStyle = 'rgba(216,220,232,.23)'
    ctx.lineWidth = 2.2
    ctx.stroke()
  })
  ctx.restore()
}

export default function Day14({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 })
  const starsRef = useRef<FixedStar[]>([])
  const meteorsRef = useRef<Meteor[]>([])
  const lastSpawnRef = useRef(0)
  const guaranteedRef = useRef(false)
  const caughtRef = useRef<number[]>([])
  const [caught, setCaught] = useState<number[]>(() => readList(CAUGHT_KEY))
  const [saved, setSaved] = useState<number[]>(() => readList(SAVED_KEY))
  const [activeWish, setActiveWish] = useState<number | null>(null)
  const [showSaved, setShowSaved] = useState(false)
  const [guideVisible, setGuideVisible] = useState(true)
  const [celebrate, setCelebrate] = useState(false)
  const caughtCount = caught.length

  useEffect(() => { caughtRef.current = caught }, [caught])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previousTouch = document.body.style.touchAction
    document.body.style.overflow = 'hidden'
    document.body.style.touchAction = 'none'
    return () => {
      document.body.style.overflow = previousOverflow
      document.body.style.touchAction = previousTouch
    }
  }, [])

  const spawnMeteor = useCallback((large = false) => {
    const { w, h } = sizeRef.current
    if (!w || !h) return
    const available = WISHES.map((_, i) => i).filter((i) => !caughtRef.current.includes(i))
    if (!available.length) return
    const fromRight = Math.random() > .5
    const angle = (34 + Math.random() * 22) * Math.PI / 180
    const speed = large ? 300 + Math.random() * 60 : 390 + Math.random() * 130
    const direction = fromRight ? -1 : 1
    const wish = available[Math.floor(Math.random() * available.length)]
    meteorsRef.current.push({
      x: fromRight ? w * (.55 + Math.random() * .48) : -w * (.08 + Math.random() * .2),
      y: h * (.08 + Math.random() * .48),
      vx: Math.cos(angle) * speed * direction,
      vy: Math.sin(angle) * speed,
      age: 0,
      duration: large ? 1.65 + Math.random() * .2 : .95 + Math.random() * .48,
      length: large ? 190 + Math.random() * 30 : 90 + Math.random() * 85,
      size: large ? 3.5 : 2 + Math.random() * 1.2,
      wish,
      large,
    })
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: false })
    if (!canvas || !ctx) return
    let frame = 0
    let lastTime = 0
    let alive = true

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      sizeRef.current = { w: rect.width, h: rect.height, dpr }
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      starsRef.current = Array.from({ length: Math.round(Math.min(250, Math.max(150, rect.width * rect.height / 3300))) }, () => ({
        x: Math.random() * rect.width,
        y: Math.random() * rect.height * .76,
        radius: .55 + Math.random() * 1.45,
        alpha: .25 + Math.random() * .62,
        phase: Math.random() * Math.PI * 2,
        speed: .45 + Math.random() * 1.1,
        cross: Math.random() > .965,
      }))
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const draw = (time: number) => {
      if (!alive) return
      const { w, h } = sizeRef.current
      const dt = lastTime ? Math.min((time - lastTime) / 1000, .04) : .016
      lastTime = time

      const sky = ctx.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#060913'); sky.addColorStop(.35, '#0B1026')
      sky.addColorStop(.68, '#141B3D'); sky.addColorStop(1, '#1E2A5A')
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h)

      ctx.save()
      ctx.translate(w * .48, h * .34); ctx.rotate(-.48)
      const galaxy = ctx.createRadialGradient(0, 0, 8, 0, 0, w * .75)
      galaxy.addColorStop(0, 'rgba(91,67,128,.18)')
      galaxy.addColorStop(.48, 'rgba(72,52,105,.10)')
      galaxy.addColorStop(1, 'rgba(42,31,74,0)')
      ctx.fillStyle = galaxy; ctx.fillRect(-w, -h, w * 2, h * 2)
      ctx.restore()

      starsRef.current.forEach((star) => {
        const twinkle = .58 + Math.sin(time * .001 * star.speed + star.phase) * .34
        ctx.globalAlpha = star.alpha * twinkle
        ctx.fillStyle = '#D8DCE8'
        ctx.beginPath(); ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2); ctx.fill()
        if (star.cross && star.radius > 1.35) {
          ctx.strokeStyle = '#F4EBD8'; ctx.lineWidth = .7
          ctx.beginPath(); ctx.moveTo(star.x - 4, star.y); ctx.lineTo(star.x + 4, star.y); ctx.moveTo(star.x, star.y - 4); ctx.lineTo(star.x, star.y + 4); ctx.stroke()
        }
      })
      ctx.globalAlpha = 1

      const horizon = h * .76
      drawMountain(ctx, w, h, horizon - 18, '#11182c', [8,-48,-6,-78,-4,-58,2,-95,-18,-62,0,-42,12], true)
      drawMountain(ctx, w, h, horizon + 18, '#0b1121', [10,-28,5,-50,-4,-25,8,-60,0,-32,13,-48,18], false)
      const mist = ctx.createLinearGradient(0, horizon - 36, 0, horizon + 70)
      mist.addColorStop(0, 'rgba(190,198,220,0)')
      mist.addColorStop(.45, 'rgba(177,188,215,.12)')
      mist.addColorStop(1, 'rgba(8,13,25,0)')
      ctx.fillStyle = mist; ctx.fillRect(0, horizon - 36, w, 110)
      const warm = ctx.createRadialGradient(w * .86, h * .88, 0, w * .86, h * .88, w * .42)
      warm.addColorStop(0, 'rgba(245,215,122,.15)'); warm.addColorStop(1, 'rgba(245,215,122,0)')
      ctx.fillStyle = warm; ctx.fillRect(0, h * .55, w, h * .45)
      drawPine(ctx, w * .13, h * .99, Math.min(1.08, h / 780))
      drawPine(ctx, w * .94, h * 1.02, Math.min(.72, h / 1050))

      if (caughtRef.current.length === WISHES.length) {
        const points = Array.from({ length: 12 }, (_, i) => {
          const a = -Math.PI / 2 + (i / 12) * Math.PI * 2
          return { x: w * .5 + Math.cos(a) * Math.min(w * .24, 105), y: h * .43 + Math.sin(a) * Math.min(h * .16, 130) }
        })
        ctx.strokeStyle = 'rgba(245,215,122,.42)'; ctx.lineWidth = 1
        ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.stroke()
        points.forEach((p) => { ctx.fillStyle = '#FFE9A8'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill() })
      }

      if (time - lastSpawnRef.current > 2250 + Math.random() * 1450) {
        spawnMeteor(Math.random() < .2)
        lastSpawnRef.current = time
      }
      if (guaranteedRef.current) {
        spawnMeteor(true)
        guaranteedRef.current = false
      }

      meteorsRef.current = meteorsRef.current.filter((meteor) => {
        meteor.age += dt
        meteor.x += meteor.vx * dt
        meteor.y += meteor.vy * dt
        const progress = Math.min(1, meteor.age / meteor.duration)
        const fade = Math.sin(progress * Math.PI) * Math.min(1, (1 - progress) * 4)
        const norm = Math.hypot(meteor.vx, meteor.vy)
        const tailX = meteor.x - (meteor.vx / norm) * meteor.length
        const tailY = meteor.y - (meteor.vy / norm) * meteor.length
        const trail = ctx.createLinearGradient(tailX, tailY, meteor.x, meteor.y)
        trail.addColorStop(0, 'rgba(245,215,122,0)')
        trail.addColorStop(.72, 'rgba(245,215,122,.16)')
        trail.addColorStop(1, 'rgba(255,233,168,.95)')
        ctx.globalAlpha = fade
        ctx.strokeStyle = trail; ctx.lineWidth = meteor.size; ctx.lineCap = 'round'
        ctx.beginPath(); ctx.moveTo(tailX, tailY); ctx.lineTo(meteor.x, meteor.y); ctx.stroke()
        ctx.fillStyle = '#FFE9A8'; ctx.shadowColor = '#F5D77A'; ctx.shadowBlur = meteor.large ? 22 : 13
        ctx.beginPath(); ctx.arc(meteor.x, meteor.y, meteor.size * 1.45, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0; ctx.globalAlpha = 1
        return meteor.age < meteor.duration && meteor.x > -w * .3 && meteor.x < w * 1.3 && meteor.y < h * 1.2
      })

      const vignette = ctx.createRadialGradient(w * .5, h * .46, h * .12, w * .5, h * .48, h * .78)
      vignette.addColorStop(0, 'rgba(0,0,0,0)'); vignette.addColorStop(1, 'rgba(0,0,0,.48)')
      ctx.fillStyle = vignette; ctx.fillRect(0, 0, w, h)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => { alive = false; cancelAnimationFrame(frame); observer.disconnect() }
  }, [spawnMeteor])

  const catchMeteor = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    let nearest: Meteor | null = null
    let distance = 52
    meteorsRef.current.forEach((meteor) => {
      const d = Math.hypot(meteor.x - x, meteor.y - y)
      if (d < distance) { distance = d; nearest = meteor }
    })
    if (!nearest) return
    const meteor = nearest as Meteor
    meteorsRef.current = meteorsRef.current.filter((item) => item !== meteor)
    const next = Array.from(new Set([...caughtRef.current, meteor.wish]))
    caughtRef.current = next
    setCaught(next)
    try { localStorage.setItem(CAUGHT_KEY, JSON.stringify(next)) } catch { /* El juego sigue aunque el almacenamiento esté lleno. */ }
    setGuideVisible(false)
    setActiveWish(meteor.wish)
    if (next.length === WISHES.length) setCelebrate(true)
  }

  const requestWish = () => {
    if (caughtCount >= WISHES.length) {
      const replay = Math.floor(Math.random() * WISHES.length)
      setActiveWish(replay)
      return
    }
    guaranteedRef.current = true
  }

  const toggleSaved = (index: number) => {
    const next = saved.includes(index) ? saved.filter((item) => item !== index) : [...saved, index]
    setSaved(next)
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(next)) } catch { /* Favoritos disponibles durante esta visita. */ }
  }

  const openSavedWish = (index: number) => { setShowSaved(false); setActiveWish(index) }

  return (
    <main className="day14" role="dialog" aria-modal="true" aria-label="Lluvia de Gemínidas">
      <canvas ref={canvasRef} className="d14-sky" onPointerDown={catchMeteor} aria-label="Toca una estrella fugaz para atrapar un deseo" />
      <div className="d14-milky-way" />
      <div className="d14-grain" />
      <button className="d14-back" type="button" onClick={onClose} aria-label="Volver al calendario"><ArrowLeft size={17}/><span>Volver</span></button>

      <div className="d14-shell">
        <header className="d14-header">
          <p className="d14-day">DÍA 14 <span>·</span> DICIEMBRE 2026</p>
          <h1>Lluvia de <em>Gemínidas</em></h1>
          <p className="d14-subtitle">Atrapa una estrella. Guarda un deseo.</p>
          <div className="d14-rule"><i/><span>✦</span><i/></div>
        </header>

        <section className="d14-hud" aria-label="Progreso de estrellas">
          <div className="d14-counter"><Star size={15} fill="currentColor"/><span>Estrellas atrapadas</span><strong key={caughtCount}>{caughtCount}<small> / 12</small></strong></div>
          <button type="button" className="d14-saved-button" onClick={() => setShowSaved(true)}><Heart size={15} fill={saved.length ? 'currentColor' : 'none'}/><span>Mis deseos</span><b>{saved.length}</b></button>
        </section>

        <div className="d14-instruction" aria-live="polite">
          {caughtCount === WISHES.length ? 'Mira lo que formamos juntos…' : guideVisible ? 'Toca una estrella fugaz para atraparla' : 'Sigue mirando… todavía quedan deseos en el cielo'}
        </div>

        <div className="d14-bottom">
          {caughtCount === WISHES.length && <motion.p className="d14-complete" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>Has atrapado todas las estrellas <span>✧</span></motion.p>}
          <button type="button" className="d14-wish-button" onClick={requestWish}><Sparkles size={16}/> {caughtCount === WISHES.length ? 'Volver a leer un deseo' : 'Pedir un deseo'}</button>
          <p>Una noche, doce pequeños pedacitos de mí.</p>
        </div>
      </div>

      <AnimatePresence>
        {activeWish !== null && (
          <motion.div className="d14-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveWish(null)}>
            <motion.article className="d14-wish-card" role="dialog" aria-modal="true" aria-labelledby="d14-wish-title" initial={{ opacity: 0, scale: .9, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .95, y: 8 }} transition={{ duration: .3, ease: 'easeOut' }} onClick={(event) => event.stopPropagation()}>
              <button className="d14-modal-x" type="button" onClick={() => setActiveWish(null)} aria-label="Cerrar"><X size={18}/></button>
              <div className="d14-constellation" aria-hidden="true"><span/><span/><span/><span/><span/><i/><i/><i/><i/></div>
              <p className="d14-card-kicker">UN DESEO QUE CRUZÓ EL CIELO</p>
              <h2 id="d14-wish-title">{WISHES[activeWish].title}</h2>
              <p className="d14-wish-body">{WISHES[activeWish].body}</p>
              {celebrate && <p className="d14-final-note">Y si pudiera pedir uno más, sería seguir sumando noches bonitas contigo. ♡</p>}
              <div className="d14-card-footer">
                <button type="button" className={saved.includes(activeWish) ? 'd14-save is-saved' : 'd14-save'} onClick={() => toggleSaved(activeWish)}><Heart size={16} fill={saved.includes(activeWish) ? 'currentColor' : 'none'}/>{saved.includes(activeWish) ? 'Deseo guardado' : 'Guardar este deseo'}</button>
                <button type="button" className="d14-close-wish" onClick={() => setActiveWish(null)}>Cerrar</button>
              </div>
              <span className="d14-signature">Con cariño, Steven <b>✦</b></span>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSaved && (
          <motion.div className="d14-overlay d14-saved-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowSaved(false)}>
            <motion.section className="d14-saved-panel" role="dialog" aria-modal="true" aria-labelledby="d14-saved-title" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} onClick={(event) => event.stopPropagation()}>
              <button className="d14-modal-x" type="button" onClick={() => setShowSaved(false)} aria-label="Cerrar"><X size={18}/></button>
              <p className="d14-card-kicker">TU PEQUEÑA CONSTELACIÓN</p>
              <h2 id="d14-saved-title">Deseos guardados</h2>
              {saved.length ? <div className="d14-saved-list">{saved.map((index) => <button type="button" key={index} onClick={() => openSavedWish(index)}><Heart size={14} fill="currentColor"/><span>{WISHES[index].title}</span><b>↗</b></button>)}</div> : <p className="d14-empty-saved">Todavía no has guardado ninguno. Atrapa una estrella y conserva el deseo que quieras volver a leer.</p>}
              <button type="button" className="d14-close-wish d14-panel-close" onClick={() => setShowSaved(false)}>Volver al cielo</button>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="d14-bottom-vignette" />
    </main>
  )
}
