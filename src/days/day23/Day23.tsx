import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Heart, Sparkles, Stars } from 'lucide-react'
import './day23.css'

interface Day23Props {
  onClose: () => void
}

const STORAGE_KEY = 'adviento_dia23_casita_steven_paula_v1'

const promises = [
  {
    title: 'Seguir eligiéndote.',
    message: 'De todas las casualidades bonitas que me ha regalado la vida, tú eres mi favorita. Quiero seguir encontrándote en mis días y escogerte una y otra vez, incluso cuando la vida nos ponga a prueba.',
    scene: 'Dos caminos pequeños se encuentran y los personajes se toman de la mano.',
    symbol: '♡',
  },
  {
    title: 'Escucharte incluso cuando no pensemos igual.',
    message: 'Quiero conocer lo que pasa por tu cabeza, entender lo que sientes y darte siempre un espacio donde puedas hablar sin miedo. No tenemos que pensar igual para caminar hacia el mismo lado.',
    scene: 'Se sientan frente a frente y aparecen pequeñas burbujas de conversación.',
    symbol: '✉',
  },
  {
    title: 'Acompañarte en tus días difíciles.',
    message: 'No quiero estar solamente cuando todo sea fácil. También quiero ser ese abrazo al que puedas llegar cuando el día pese un poquito más, recordándote que no tienes que poder con todo tú solita.',
    scene: 'Una nubecita de lluvia pasa y los dos se refugian bajo un paraguas.',
    symbol: '☂',
  },
  {
    title: 'Nunca dejar de hacerte reír.',
    message: 'Prometo seguir inventando bobadas, proponerte planes inesperados y hacer el ridículo contigo si hace falta. Me encanta esa felicidad que aparece cuando nos gana la risa.',
    scene: 'Los dos dan una vuelta entre notas musicales y pequeñas estrellas.',
    symbol: '♫',
  },
  {
    title: 'Apoyar tus sueños.',
    message: 'Quiero verte cumplir cada cosa que te ilusiona. Celebrar tus logros como si fueran míos, darte ánimo cuando dudes y recordarte lo capaz y maravillosa que eres, incluso cuando tú lo olvides.',
    scene: 'Juntos alcanzan una estrella que parecía estar muy lejos.',
    symbol: '☆',
  },
  {
    title: 'Crear nuevas aventuras.',
    message: 'Nos esperan lugares que todavía no conocemos, caminos que aún no hemos recorrido y un montón de historias que todavía no existen. Quiero llenar contigo muchas páginas más de nuestra aventura.',
    scene: 'Con un pequeño mapa, los dos comienzan a explorar un sendero mágico.',
    symbol: '⌁',
  },
  {
    title: 'Cuidar los pequeños detalles.',
    message: 'Quiero seguir cuidando esas cositas que parecen pequeñas, pero que hacen sentir enorme el amor: una palabra bonita, un abrazo inesperado, una flor o simplemente preguntarte cómo estuvo tu día.',
    scene: 'Steven le entrega una flor a Paula y aparecen destellos alrededor.',
    symbol: '❀',
  },
  {
    title: 'Construir contigo.',
    message: 'No espero que tengamos todo resuelto desde el principio. Me ilusiona aprender contigo, poner cada ladrillito con paciencia y hacer de lo cotidiano un lugar al que siempre queramos volver.',
    scene: 'Los dos terminan juntos los últimos detalles de su pequeña casa.',
    symbol: '⌂',
  },
  {
    title: 'Seguir enamorándome de ti.',
    message: 'Quiero seguir descubriendo tus formas, tus ocurrencias, tus ojitos bonitos y hasta esas pequeñas cosas que quizá ni tú notas. Que pasen los meses y los años, y que todavía me encuentre mirándote con la misma ilusión, o con una más grande.',
    scene: 'La casita se ilumina y los dos personajes se abrazan bajo un cielo lleno de estrellas.',
    symbol: '♥',
  },
] as const

function Character({ paula = false, pose = 0 }: { paula?: boolean; pose?: number }) {
  return (
    <g className={paula ? 'd23-character d23-paula' : 'd23-character d23-steven'} transform={paula ? 'translate(0 0)' : 'translate(0 0)'}>
      <ellipse cx="0" cy="57" rx="20" ry="5" fill="#39264b" opacity=".14" />
      <path d="M-14 27 Q-20 42 -13 55 L13 55 Q20 42 14 27Z" fill={paula ? '#b85f70' : '#587b83'} />
      <path d="M-11 31 Q-20 44 -18 54 L-8 54 L-4 34Z M11 31 Q20 44 18 54 L8 54 L4 34Z" fill={paula ? '#994c62' : '#426a74'} opacity=".8" />
      <path d="M-9 54 L-9 61 M9 54 L9 61" stroke="#6a4a43" strokeWidth="5" strokeLinecap="round" />
      <path d="M-15 16 Q-17 -5 0 -8 Q17 -5 15 16 L13 31 Q0 42 -13 31Z" fill="#f2c5a8" />
      {paula ? (
        <>
          <path d="M-16 17 Q-25 -5 -6 -13 Q12 -19 19 -1 Q24 11 16 30 L13 13 Q5 7 -2 8 Q-10 7 -15 18Z" fill="#bd5d3e" />
          <path d="M-16 12 Q-24 31 -16 46 Q-10 52 -9 34 L-10 18 M15 11 Q24 27 17 45 Q12 49 11 32 L11 15" fill="none" stroke="#bd5d3e" strokeWidth="6" strokeLinecap="round" />
          <path d="M-12 3 Q0 -8 13 2" fill="none" stroke="#e28a5e" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M-16 15 Q-19 -5 -2 -12 Q15 -15 19 2 L15 12 Q5 2 -3 8 Q-11 5 -16 17Z" fill="#79513d" />
          <path d="M-13 3 Q-5 -8 8 -6 Q14 -4 17 3" fill="none" stroke="#a97857" strokeWidth="4" strokeLinecap="round" />
          <path d="M-15 9 Q-18 16 -14 20 M13 8 Q19 15 14 20" stroke="#79513d" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      <circle cx="-5" cy="20" r="1.6" fill="#49312f" />
      <circle cx="5" cy="20" r="1.6" fill="#49312f" />
      <path d="M-3 27 Q0 30 4 27" fill="none" stroke="#b56c69" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="-10" cy="25" r="3" fill="#e99a91" opacity=".55" />
      <circle cx="10" cy="25" r="3" fill="#e99a91" opacity=".55" />
      {pose === 2 && <path d="M-14 34 Q-27 23 -31 35 M14 34 Q27 23 31 35" fill="none" stroke="#f2c5a8" strokeWidth="5" strokeLinecap="round" />}
      {pose === 3 && <path d="M-15 33 Q-28 17 -31 27 M15 33 Q28 17 31 27" fill="none" stroke="#f2c5a8" strokeWidth="5" strokeLinecap="round" />}
    </g>
  )
}

function SceneIllustration({ scene }: { scene: number }) {
  return (
    <svg className={`d23-scene-art d23-scene-${scene + 1}`} viewBox="0 0 320 190" role="img" aria-label={promises[scene].scene}>
      <defs>
        <linearGradient id="d23-scene-sky" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#f8e9dc" />
          <stop offset="1" stopColor="#e8d9e8" />
        </linearGradient>
        <filter id="d23-scene-glow"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <rect x="4" y="4" width="312" height="182" rx="23" fill="url(#d23-scene-sky)" />
      <circle cx="160" cy="80" r="59" fill="#fff8e9" opacity=".58" />
      <path d="M4 143 Q62 119 111 143 T216 140 T316 143 V186 H4Z" fill="#b9c9a4" opacity=".8" />
      <path d="M4 159 Q70 142 130 160 T316 155 V186 H4Z" fill="#8da88d" opacity=".7" />
      {scene === 0 && <g className="d23-scene-symbol"><path d="M160 47 C137 23 110 47 160 88 C210 47 183 23 160 47Z" fill="#d77b91" /><path d="M63 62 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4Z M253 47 l4 8 8 4 -8 4 -4 8 -4 -8 -8 -4 8 -4Z" fill="#d9a84e" /></g>}
      {scene === 1 && <g className="d23-scene-symbol"><path d="M54 43 Q54 25 75 25 H115 Q136 25 136 43 V61 Q136 79 115 79 H87 L70 92 V79 Q54 76 54 61Z" fill="#fffdf7" stroke="#c89c9d" strokeWidth="2" /><path d="M190 34 Q190 17 210 17 H252 Q272 17 272 34 V52 Q272 69 252 69 H236 L220 81 V69 H210 Q190 69 190 52Z" fill="#fffdf7" stroke="#a9a0bd" strokeWidth="2" /><circle cx="79" cy="52" r="3" fill="#d58d9c"/><circle cx="95" cy="52" r="3" fill="#d58d9c"/><circle cx="111" cy="52" r="3" fill="#d58d9c"/><path d="M212 43h38" stroke="#b9a4b0" strokeWidth="3" strokeLinecap="round"/></g>}
      {scene === 2 && <g className="d23-scene-symbol"><path d="M55 47 Q59 25 81 31 Q91 11 113 27 Q136 23 139 47Z" fill="#a9a7b8"/><path d="M67 57l-5 13 M94 57l-5 13 M121 57l-5 13" stroke="#8c9db7" strokeWidth="3" strokeLinecap="round"/><path d="M173 67 Q210 10 264 67Z" fill="#bd7181" stroke="#99576e" strokeWidth="2"/><path d="M219 67V117" stroke="#80546b" strokeWidth="4" strokeLinecap="round"/></g>}
      {scene === 3 && <g className="d23-scene-symbol"><path d="M75 38v43q0 12-13 12q-12 0-12-10q0-11 17-12V34l42-9v43q0 12-13 12q-12 0-12-10q0-10 17-12V33Z" fill="#b17b9a"/><path d="M249 29v40q0 10-11 10q-10 0-10-9q0-9 14-10V25l31-7v39q0 10-11 10q-10 0-10-9q0-8 14-10V23Z" fill="#d0a35d"/></g>}
      {scene === 4 && <g className="d23-scene-symbol"><path d="M160 19l10 25 27 2-21 17 7 27-23-15-23 15 7-27-21-17 27-2Z" fill="#e3b75e" stroke="#c5943e" strokeWidth="2"/><circle cx="160" cy="57" r="9" fill="#fff3c9"/></g>}
      {scene === 5 && <g className="d23-scene-symbol"><path d="M46 66 Q95 20 145 66 T274 63" fill="none" stroke="#9a9874" strokeWidth="4" strokeDasharray="6 7"/><path d="M75 47l8-14 8 14Z M234 48l8-14 8 14Z" fill="#78916e"/><path d="M159 26l9 21 23 2-18 15 6 23-20-13-20 13 6-23-18-15 23-2Z" fill="#d8ad58"/></g>}
      {scene === 6 && <g className="d23-scene-symbol"><path d="M160 100V51" stroke="#658b65" strokeWidth="5" strokeLinecap="round"/><path d="M160 78Q123 75 125 47Q151 45 160 69Q169 45 195 47Q197 75 160 78Z" fill="#87a77a"/><g fill="#e28c9c"><ellipse cx="160" cy="39" rx="8" ry="18"/><ellipse cx="160" cy="39" rx="8" ry="18" transform="rotate(60 160 39)"/><ellipse cx="160" cy="39" rx="8" ry="18" transform="rotate(120 160 39)"/></g><circle cx="160" cy="39" r="7" fill="#e7c16c"/></g>}
      {scene === 7 && <g className="d23-scene-symbol"><path d="M112 112V68L160 29l48 39v44Z" fill="#d99d86" stroke="#9d6c67" strokeWidth="3"/><path d="M101 70l59-48 59 48" fill="none" stroke="#8d6177" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/><rect x="145" y="81" width="29" height="31" rx="3" fill="#805d70"/><rect x="122" y="76" width="17" height="18" rx="3" fill="#ffe8a8"/><rect x="181" y="76" width="17" height="18" rx="3" fill="#ffe8a8"/></g>}
      {scene === 8 && <g className="d23-scene-symbol"><path d="M58 28 Q160 2 262 28" fill="none" stroke="#b28a62" strokeWidth="2"/>{Array.from({length:7},(_,i)=><g key={i}><path d={`M${67+i*31} 22v13`} stroke="#b28a62" strokeWidth="2"/><circle cx={67+i*31} cy="40" r="7" fill="#f2c96f" className="d23-bulb"/><circle cx={67+i*31} cy="40" r="13" fill="#f2c96f" opacity=".25" filter="url(#d23-scene-glow)"/></g>)}</g>}
      <g className="d23-scene-couple" transform="translate(0 4)">
        <g transform="translate(126 91) scale(.78)"><Character pose={scene === 2 ? 2 : scene === 3 ? 3 : 0} /></g>
        <g transform="translate(194 91) scale(.78)"><Character paula pose={scene === 2 ? 2 : scene === 3 ? 3 : 0} /></g>
      </g>
      <path d="M34 150q8-13 16 0q8-13 16 0M256 150q8-13 16 0q8-13 16 0" fill="none" stroke="#fff8e8" strokeWidth="3" strokeLinecap="round" opacity=".9"/>
    </svg>
  )
}

function Cottage({ built }: { built: number }) {
  return (
    <svg className={`d23-cottage d23-built-${built}`} viewBox="0 0 360 270" role="img" aria-label={`Casita de cuento construida: ${built} de 9 promesas`}>
      <defs>
        <linearGradient id="d23-wall" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff0d7"/><stop offset="1" stopColor="#e9c9aa"/></linearGradient>
        <linearGradient id="d23-roof" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a65e77"/><stop offset="1" stopColor="#6d405f"/></linearGradient>
        <filter id="d23-house-glow"><feGaussianBlur stdDeviation="7"/></filter>
      </defs>
      <ellipse cx="180" cy="239" rx="140" ry="17" fill="#51445f" opacity=".17"/>
      <path d="M35 222 Q75 202 110 215 T185 214 T255 215 T325 219 L325 244 Q180 261 35 244Z" fill="#8ca47d"/>
      {built >= 1 && <path className="d23-house-piece d23-foundation" d="M88 214H272V230Q180 244 88 230Z" fill="#a77a66" stroke="#805c53" strokeWidth="3"/>}
      {built >= 2 && <path className="d23-house-piece" d="M108 124H252V216H108Z" fill="url(#d23-wall)" stroke="#b58d79" strokeWidth="3"/>}
      {built >= 3 && <path className="d23-house-piece d23-roof-piece" d="M83 130L180 47L277 130Z" fill="url(#d23-roof)" stroke="#71485e" strokeWidth="4" strokeLinejoin="round"/>}
      {built >= 3 && <path d="M108 127Q180 87 252 127" fill="none" stroke="#e9b4a9" strokeWidth="3" opacity=".6"/>}
      {built >= 4 && <g className="d23-house-piece d23-window"><rect x="126" y="151" width="35" height="39" rx="4" fill="#f9d88e" stroke="#9b6c64" strokeWidth="4"/><path d="M143.5 152v37M127 170h33" stroke="#9b6c64" strokeWidth="3"/></g>}
      {built >= 5 && <g className="d23-house-piece d23-door"><rect x="184" y="159" width="39" height="57" rx="18 18 3 3" fill="#8e5d58" stroke="#71484e" strokeWidth="3"/><circle cx="213" cy="188" r="2.5" fill="#f4d38a"/></g>}
      {built >= 6 && <g className="d23-house-piece"><path d="M231 84V49H253V105" fill="#d8b49a" stroke="#8f6b67" strokeWidth="4"/><path d="M231 49h22" stroke="#8f6b67" strokeWidth="5"/></g>}
      {built >= 7 && <g className="d23-house-piece"><path d="M66 220q-8-24 5-34q16 13 9 34M285 220q-8-24 5-34q16 13 9 34" fill="#78956f"/><circle cx="71" cy="184" r="6" fill="#e8a1a6"/><circle cx="290" cy="184" r="6" fill="#e8a1a6"/></g>}
      {built >= 8 && <g className="d23-house-piece"><path d="M180 230v17M180 239q-34 8-49 0M180 239q34 8 49 0" stroke="#e5d1a5" strokeWidth="7" strokeLinecap="round"/></g>}
      {built >= 9 && <g className="d23-lights"><path d="M93 133Q180 93 267 133" fill="none" stroke="#e5bd70" strokeWidth="2.5" strokeDasharray="3 5"/>{Array.from({length:9},(_,i)=><g key={i}><circle cx={100+i*20} cy={131-Math.sin(i/8*Math.PI)*18} r="4.5" fill="#ffe49b"/><circle cx={100+i*20} cy={131-Math.sin(i/8*Math.PI)*18} r="11" fill="#ffe49b" opacity=".3" filter="url(#d23-house-glow)"/></g>)}</g>}
      <g className={`d23-house-characters ${built >= 9 ? 'is-celebrating' : ''}`} transform="translate(0 1)">
        <g transform="translate(65 165) scale(.66)"><Character pose={built >= 9 ? 3 : 0}/></g>
        <g transform="translate(295 165) scale(.66)"><Character paula pose={built >= 9 ? 3 : 0}/></g>
      </g>
    </svg>
  )
}

export default function Day23({ onClose }: Day23Props) {
  const [step, setStep] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [storageReady, setStorageReady] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') as { step?: number; revealed?: boolean; started?: boolean; finished?: boolean } | null
      if (saved) {
        setStep(Math.max(0, Math.min(8, Number(saved.step) || 0)))
        setRevealed(Boolean(saved.revealed))
        setStarted(Boolean(saved.started))
        setFinished(Boolean(saved.finished))
      }
    } catch {
      // La experiencia sigue funcionando aunque el navegador no permita guardar.
    }
    setStorageReady(true)
  }, [])

  useEffect(() => {
    if (!storageReady) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, revealed, started, finished }))
    } catch {
      // La persistencia es una mejora, no un requisito para jugar.
    }
  }, [step, revealed, started, finished, storageReady])

  const promise = useMemo(() => promises[step], [step])
  const completed = started && finished

  function continueJourney() {
    if (step === promises.length - 1) {
      setStarted(false)
      setRevealed(false)
      setFinished(false)
      setStep(0)
      try { localStorage.removeItem(STORAGE_KEY) } catch { /* Sin almacenamiento, basta con cerrar. */ }
      onClose()
      return
    }
    setStep(current => current + 1)
    setRevealed(false)
  }

  return (
    <main className="day23" role="dialog" aria-modal="true" aria-label="Día 23: La casita de Steven y Paula">
      <div className="d23-sky" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 41 + 9) % 97}%`, top: `${(i * 29 + 7) % 90}%`, animationDelay: `${(i % 6) * -.7}s` }} />)}
      </div>
      <header className="d23-header">
        <button type="button" className="d23-back" onClick={onClose}><ArrowLeft size={16}/> Volver</button>
        <span className="d23-kicker">DÍA 23 · NUEVE MESES JUNTOS</span>
        <h1>La casita de <em>Steven y Paula</em></h1>
        <p>Nueve promesas para seguir construyendo lo nuestro.</p>
        <div className="d23-names">STEVEN <Heart size={12} fill="currentColor"/> PAULA</div>
      </header>

      <section className="d23-world">
        <div className="d23-moon" aria-hidden="true"/>
        <div className="d23-cloud d23-cloud-one" aria-hidden="true"/>
        <div className="d23-cloud d23-cloud-two" aria-hidden="true"/>
        <Cottage built={started ? step + 1 : 0}/>
        <div className="d23-ground-flower d23-flower-left" aria-hidden="true">✿</div>
        <div className="d23-ground-flower d23-flower-right" aria-hidden="true">✿</div>
      </section>

      {!started ? (
        <motion.section className="d23-intro-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          <span className="d23-card-ornament"><Stars size={18}/></span>
          <span className="d23-card-eyebrow">UN PEQUEÑO CUENTO PARA NOSOTROS</span>
          <h2>Hay hogares que se construyen con ladrillos… y otros con promesas.</h2>
          <p>Esta casita todavía está esperando por sus detalles. Cada vez que descubras una promesa, una parte de ella cobrará vida. Al final, tendrá un poquito de todo lo que quiero seguir construyendo contigo.</p>
          <button type="button" className="d23-primary" onClick={() => setStarted(true)}>Comenzar nuestro cuento <ArrowRight size={17}/></button>
        </motion.section>
      ) : completed ? (
        <motion.section className="d23-final-card" initial={{ opacity: 0, y: 22, scale: .97 }} animate={{ opacity: 1, y: 0 }}>
          <span className="d23-final-sparkles">✦　♡　✦</span>
          <span className="d23-card-eyebrow">NUESTRA CASITA ESTÁ COMPLETA</span>
          <h2>Nueve meses, nueve promesas y una misma elección: tú.</h2>
          <p>Y si algo tengo claro después de estos nueve meses, es que no cambiaría por nada todo lo bonito que hemos ido construyendo. Me encanta pensar que todavía nos quedan tantos momentos por vivir, lugares por conocer, sueños por cumplir y un montón de pequeñas locuras que seguramente terminaremos haciendo juntos.</p>
          <p>No sé exactamente qué nos espera ni cómo será nuestra historia de aquí en adelante, pero hay algo que sí sé: quiero que seas parte de ella. Quiero seguir eligiéndote en los días bonitos y también en los difíciles, seguir aprendiendo de ti, cuidarte, hacerte reír y encontrar mil razones nuevas para enamorarme de ti.</p>
          <p>Tal vez nuestra casita todavía sea un sueño, pero me hace mucha ilusión imaginar todo lo que podríamos construir dentro de ella: nuestras risas, nuestros abrazos, nuestras pequeñas costumbres y esos momentos sencillos que, estando contigo, terminan siendo mis favoritos.</p>
          <p>Si pudiera pedir algo para los meses y años que vienen, sería que nunca nos falten las ganas de tomarnos de la mano y seguir construyendo lo nuestro, pasito a pasito, a nuestra manera.</p>
          <p className="d23-final-thanks"><strong>Gracias por estos nueve meses, mi pelirroja bonita. Si volviera a empezar, volvería a elegirte a ti.</strong></p>
          <div className="d23-signature">Te amo muchísimo. <Heart size={17} fill="currentColor"/></div>
          <button type="button" className="d23-primary" onClick={continueJourney}>Volver al calendario <Heart size={16} fill="currentColor"/></button>
        </motion.section>
      ) : (
        <AnimatePresence mode="wait">
          <motion.section key={step} className="d23-promise-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <div className="d23-progress-head">
              <span>LA PROMESA {step + 1} DE 9</span>
              <span>{Math.round(((step + 1) / 9) * 100)}%</span>
            </div>
            <div className="d23-progress-track"><span style={{ width: `${((step + 1) / 9) * 100}%` }}/></div>
            <SceneIllustration scene={step}/>
            <span className="d23-card-eyebrow">UNA PROMESA PARA TI</span>
            <h2>{promise.title}</h2>
            <p className="d23-scene-caption">{promise.scene}</p>
            {revealed ? (
              <motion.div className="d23-promise-reveal" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <span className="d23-promise-symbol">{promise.symbol}</span>
                <p>{promise.message}</p>
              </motion.div>
            ) : (
              <p className="d23-hint">Toca el botón para descubrir lo que quiero prometerte.</p>
            )}
            {!revealed ? (
              <button type="button" className="d23-primary" onClick={() => setRevealed(true)}>Descubrir promesa <Sparkles size={17}/></button>
            ) : (
              <button type="button" className="d23-primary" onClick={step === 8 ? () => setFinished(true) : continueJourney}>{step === 8 ? 'Ver nuestra casita terminada' : 'Continuar construyendo'} <ArrowRight size={17}/></button>
            )}
          </motion.section>
        </AnimatePresence>
      )}

      <footer className="d23-footer">HECHO CON TODO MI CARIÑO <span>♡</span></footer>
    </main>
  )
}
