import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, BriefcaseBusiness, Coffee, Coins, Heart, Sparkles, Volume2, VolumeX } from 'lucide-react'
import './day16.css'

interface Day16Props {
  onClose: () => void
}

const PREDICTIONS = [
  {
    id: 'love',
    icon: Heart,
    title: 'Amor',
    label: 'Una combinación difícil de explicar',
    text: 'Acuario aporta ideas que nadie pidió; Escorpio tiene una forma muy particular de hacer que todo se sienta intensamente. El resultado: una relación que no sigue instrucciones, pero que ninguno cambiaría por otra.',
    extra: 'Los astros recomiendan seguir haciendo espacio para las conversaciones inesperadas y para esos ratitos en los que basta con estar cerca.',
  },
  {
    id: 'money',
    icon: Coins,
    title: 'Dinero',
    label: 'Inversiones de dudosa rentabilidad',
    text: 'Se recomienda desconfiar de cualquier presupuesto que incluya la frase «solo vamos a mirar». Hay altas probabilidades de terminar comprando algo, comiendo rico o planeando una próxima aventura.',
    extra: 'La economía doméstica aconseja reservar una pequeña partida para antojos. El departamento de finanzas se declara incapaz de fiscalizar los ojitos de quien pide algo bonito.',
  },
  {
    id: 'work',
    icon: BriefcaseBusiness,
    title: 'Trabajo y estudios',
    label: 'Una alianza inesperada',
    text: 'Uno tiene mil cosas en la cabeza y la otra también sabe lo que es terminar agotada. Los astros recomiendan paciencia, celebrar los pequeños avances y recordar que no todo tiene que resolverse hoy.',
    extra: 'Se pronostica que una palabra de ánimo, dicha en el momento preciso, tendrá más efecto que cualquier agenda perfectamente organizada.',
  },
  {
    id: 'health',
    icon: Coffee,
    title: 'Salud',
    label: 'Comunicado de los especialistas',
    text: 'Se detecta una tendencia a querer hacer demasiadas cosas en un solo día. La recomendación es descansar sin culpa. Y, por favor, no convertir cada discusión pequeña en una temporada completa de una serie.',
    extra: 'Tratamiento sugerido: dormir bien, hablar con calma y no olvidar que el humor también ayuda a bajar la tensión.',
  },
  {
    id: 'luck',
    icon: Sparkles,
    title: 'Suerte',
    label: 'Señales particulares',
    text: 'Número de la suerte: 23. Color: rojo cobrizo. Se pronostica que ese tono de cabello seguirá teniendo una ventaja injusta a la hora de llamar la atención de cierto Acuario.',
    extra: 'Los especialistas no descartan que el número 23 aparezca en el momento menos esperado. Si sucede, queda autorizado sonreír y pensar en esta edición.',
  },
]

const NEWS = [
  { section: 'SOCIEDAD', title: 'Una sonrisa interrumpe la jornada', body: 'Testigos aseguran que basta una expresión suya para que cierto ciudadano olvide qué estaba haciendo.' },
  { section: 'CIENCIA', title: 'Acuario insiste en que sus ocurrencias tienen sentido', body: 'Escorpio continúa recopilando pruebas. La investigación no tiene fecha de cierre.' },
  { section: 'CULTURA', title: 'Los mejores planes no siempre se anuncian', body: 'Expertos confirman que algunas de las mejores historias comienzan con una pregunta aparentemente inocente.' },
]

function playDing() {
  try {
    const AudioContextClass = window.AudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(740, context.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(1040, context.currentTime + 0.16)
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.055, context.currentTime + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.42)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.44)
    oscillator.onended = () => { void context.close() }
  } catch {
    // La experiencia funciona perfectamente sin audio.
  }
}

export default function Day16({ onClose }: Day16Props) {
  const compatibilityRef = useRef<HTMLElement | null>(null)
  const [compatibilityVisible, setCompatibilityVisible] = useState(false)
  const [expandedPrediction, setExpandedPrediction] = useState<string | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [sealStamped, setSealStamped] = useState(false)

  useEffect(() => {
    const element = compatibilityRef.current
    if (!element || typeof IntersectionObserver === 'undefined') {
      setCompatibilityVisible(true)
      setSealStamped(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setCompatibilityVisible(true)
        setSealStamped(true)
        observer.disconnect()
      }
    }, { threshold: 0.25 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const toggleSound = () => {
    const next = !soundEnabled
    setSoundEnabled(next)
    if (next) playDing()
  }

  return (
    <main className="day16" role="dialog" aria-modal="true" aria-label="Día 16: Horóscopo de Nosotros">
      <div className="d16-table" aria-hidden="true" />
      <div className="d16-dust d16-dust-one" aria-hidden="true" />
      <div className="d16-dust d16-dust-two" aria-hidden="true" />
      <button className="d16-back" type="button" onClick={onClose} aria-label="Volver al calendario">
        <ArrowLeft size={16} /><span>Volver</span>
      </button>
      <button className="d16-sound" type="button" onClick={toggleSound} aria-label={soundEnabled ? 'Desactivar sonido' : 'Activar sonido'}>
        {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        <span>{soundEnabled ? 'Sonido activado' : 'Sonido apagado'}</span>
      </button>

      <motion.article
        className="d16-paper"
        initial={{ opacity: 0, scale: 0.965, y: 22, rotateX: 2 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.65, ease: [0.2, 0.75, 0.25, 1] }}
      >
        <header className="d16-masthead">
          <div className="d16-top-rule"><span>✦</span><i /> <span>EDICIÓN ESPECIAL</span> <i /><span>✦</span></div>
          <p className="d16-kicker">PUBLICACIÓN INDEPENDIENTE · DOS PROTAGONISTAS · CERO OBJETIVIDAD</p>
          <h1>EL DIARIO <em>DE</em> NOSOTROS</h1>
          <div className="d16-meta">
            <span>MIÉRCOLES · 16 DE DICIEMBRE DE 2026</span>
            <span>EDICIÓN Nº 16</span>
            <span>PRECIO: UN BESO</span>
          </div>
          <div className="d16-masthead-bottom"><span>✧</span><span>NOTICIAS DE DOS, PUBLICADAS PARA SIEMPRE</span><span>✧</span></div>
        </header>

        <section className="d16-front-title">
          <p className="d16-red-label">✦ EXTRA · EXTRA · EXTRA ✦</p>
          <h2>DOS SIGNOS, UNA HISTORIA IMPREDECIBLE</h2>
          <p>Los astros intentaron entender esta relación. Se quedaron sin palabras y pidieron otra taza de café.</p>
        </section>

        <div className="d16-edition-line">
          <span>EL HORÓSCOPO DE HOY</span><span>ESCRITO POR ALGUIEN QUE TE CONOCE DEMASIADO BIEN</span>
        </div>

        <div className="d16-columns">
          <section className="d16-horoscope">
            <div className="d16-editorial">
              <span className="d16-dropcap">L</span>
              <p>os astros han revisado el expediente de esta pareja. Acuario y Escorpio no siempre leen el mundo de la misma manera, pero parece que encontraron una buena razón para seguir escribiendo la misma historia.</p>
            </div>

            <div className="d16-sign-strip">
              <div><span>♒</span><strong>ACUARIO</strong><small>31 ENERO 2005</small></div>
              <i>+</i>
              <div><span>♏</span><strong>ESCORPIO</strong><small>25 OCTUBRE 2005</small></div>
            </div>

            <div className="d16-predictions-heading"><span>✦</span><h3>LO QUE DICEN LOS ASTROS</h3><span>✦</span></div>
            <p className="d16-tap-hint">Toca cada columna para leer la nota completa.</p>

            <div className="d16-predictions">
              {PREDICTIONS.map((prediction, index) => {
                const Icon = prediction.icon
                const expanded = expandedPrediction === prediction.id
                return (
                  <motion.button
                    className={expanded ? 'd16-prediction is-expanded' : 'd16-prediction'}
                    type="button"
                    key={prediction.id}
                    aria-expanded={expanded}
                    onClick={() => setExpandedPrediction(expanded ? null : prediction.id)}
                    initial={{ opacity: 0, y: 9 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + index * 0.07, duration: 0.35 }}
                  >
                    <span className="d16-prediction-icon"><Icon size={17} strokeWidth={1.6} /></span>
                    <span className="d16-prediction-copy">
                      <span className="d16-prediction-title">{prediction.title.toUpperCase()}</span>
                      <strong>{prediction.label}</strong>
                      <span className="d16-prediction-text">{prediction.text}</span>
                      {expanded && <span className="d16-prediction-extra">{prediction.extra}</span>}
                    </span>
                    <span className="d16-prediction-mark">{expanded ? '−' : '+'}</span>
                  </motion.button>
                )
              })}
            </div>

            <blockquote className="d16-advice">
              <span>EL CONSEJO DEL DÍA</span>
              <p>Que nunca nos falten motivos para reírnos, incluso cuando no estemos de acuerdo. Al final, lo importante no es ganar la discusión, sino seguir estando en el mismo equipo.</p>
            </blockquote>
          </section>

          <aside className="d16-side-column">
            <section className="d16-compatibility" ref={compatibilityRef}>
              <p className="d16-side-kicker">INFORME ASTROLÓGICO</p>
              <h3>COMPATIBILIDAD</h3>
              <div className={compatibilityVisible ? 'd16-gauge is-running' : 'd16-gauge'} aria-label="Medidor de compatibilidad: mil por ciento">
                <svg viewBox="0 0 320 190" role="img" aria-hidden="true">
                  <path className="d16-gauge-track" d="M30 145 A130 130 0 0 1 290 145" />
                  <path className="d16-gauge-fill" d="M30 145 A130 130 0 0 1 290 145" />
                  <g className="d16-gauge-ticks">
                    <path d="M30 145 l13 -2 M67 55 l10 9 M160 15 v15 M253 55 l-10 9 M290 145 l-13 -2" />
                  </g>
                  <text x="22" y="166">0%</text><text x="143" y="13">50%</text><text x="270" y="166">100%</text>
                  <g className="d16-needle"><path d="M160 145 L160 39" /><circle cx="160" cy="145" r="8" /></g>
                  <g className="d16-crack"><path d="M278 35 l-7 10 8 2 -9 12" /><text x="247" y="26">¡CRAC!</text></g>
                </svg>
                <span className="d16-gauge-flash" />
              </div>
              <p className="d16-score">1000<span>%</span></p>
              <p className="d16-gauge-caption">¡EL MEDIDOR PRESENTÓ SU RENUNCIA!</p>
              <p className="d16-compat-copy">Acuario quería cuestionar el resultado. Escorpio quería saber quién se atrevía a ponerle un límite. La aguja salió disparada y el fabricante no se hace responsable.</p>
              <div className={sealStamped ? 'd16-seal is-stamped' : 'd16-seal'}>
                <span>✦</span><strong>APROBADO<br />POR EL DESTINO</strong><span>✦</span>
              </div>
              <p className="d16-verdict">«No somos compatibles al 100%. Somos ese error de cálculo que obliga a fabricar una escala nueva».</p>
            </section>

            <section className="d16-lucky">
              <h3>SEÑALES PARTICULARES</h3>
              <div className="d16-lucky-number"><span>NÚMERO DE LA SUERTE</span><strong>23</strong></div>
              <div className="d16-lucky-color"><span className="d16-color-swatch" /><span><b>ROJO COBRIZO</b><small>Un color con nombre propio.</small></span></div>
              <p>Los especialistas no descartan que el 23 aparezca en el momento menos esperado. Si sucede, queda autorizado sonreír y pensar en esta edición.</p>
            </section>
          </aside>
        </div>

        <section className="d16-news">
          <div className="d16-section-heading"><span>✦</span><h3>CRÓNICAS DE UNA PAREJA</h3><span>✦</span></div>
          <div className="d16-news-grid">
            {NEWS.map((item) => (
              <article className="d16-news-item" key={item.section}>
                <span>{item.section}</span><h4>{item.title}</h4><p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="d16-classified">
          <div className="d16-classified-stamp">SE<br />BUSCA</div>
          <div>
            <span>CLASIFICADOS DEL CORAZÓN</span>
            <h3>CÓMPLICE PERMANENTE PARA AVENTURAS</h3>
            <p>Requisitos: conversaciones sin horario, planes que empiezan con «¿y si…?» y disposición para reírse incluso cuando la idea no tenga mucho sentido. Se ofrece cariño de por vida.</p>
          </div>
        </section>

        <footer className="d16-footer">
          <div className="d16-footer-rule"><span>✦</span><i /><span>FIN DE LA EDICIÓN</span><i /><span>✦</span></div>
          <p>La próxima noticia importante será otra historia que escribamos juntos.</p>
          <small>IMPRESO CON TINTA, PACIENCIA Y UN POQUITO DE AMOR · Nº 16</small>
        </footer>
      </motion.article>
    </main>
  )
}
