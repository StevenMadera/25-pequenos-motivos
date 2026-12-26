import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Check, Download, Heart, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import './day22.css'

interface Day22Props { onClose: () => void }

const STORAGE_KEY = 'adviento_dia22_arbol_kuromi_v1'

const ornaments = [
  { id: 1, name: 'Calaverita tierna', icon: '💀', title: 'Nuestro comienzo', memory: 'Aquel día del picnic en el que nos hicimos novios. Un día que siempre voy a guardar con muchísimo cariño.', x: 50, y: 22 },
  { id: 2, name: 'Moño morado', icon: '🎀', title: 'Tu forma de ser', memory: 'Esa forma tan única que tienes de ser conmigo. Es una de las tantas cosas que me hacen enamorarme de ti.', x: 34, y: 38 },
  { id: 3, name: 'Corazón rosa', icon: '💗', title: 'Un regalo especial', memory: 'Cuando me diste aquel ramo de Hot Wheels. Un detalle que me hizo sentir muy querido y que nunca voy a olvidar.', x: 66, y: 38 },
  { id: 4, name: 'Estrella oscura', icon: '⭐', title: 'Volver a encontrarnos', memory: 'Volver a encontrarnos después de un tiempo y sentir esa tranquilidad de estar juntos otra vez.', x: 25, y: 55 },
  { id: 5, name: 'Orejitas de Kuromi', icon: '🖤', title: 'Nuestras locuras', memory: 'Me encanta que te sigas mis ideas locas, incluso cuando ni yo sé qué estoy inventando.', x: 50, y: 55 },
  { id: 6, name: 'Calavera con moño', icon: '💀🎀', title: 'Nuestra historia', memory: 'Lo nuestro pasó de ser una casualidad a convertirse en una de mis cosas favoritas.', x: 75, y: 55 },
  { id: 7, name: 'Nube morada', icon: '☁️', title: 'Todo lo que nos espera', memory: 'Todavía tenemos tantos lugares por conocer y tantas historias que nos faltan por vivir.', x: 36, y: 72 },
  { id: 8, name: 'Lazo rosa', icon: '🎀', title: 'Mi pelirroja favorita', memory: 'Quiero que recuerdes que eres mi pelirroja favorita y que me hace feliz imaginar todos los planes que todavía nos esperan.', x: 64, y: 72 },
] as const

export default function Day22({ onClose }: Day22Props) {
  const [opened, setOpened] = useState<number[]>([])
  const [storageReady, setStorageReady] = useState(false)
  const [activeId, setActiveId] = useState<number | null>(null)
  const [showFinale, setShowFinale] = useState(false)
  const [sound, setSound] = useState(true)
  const [toast, setToast] = useState('')

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      if (Array.isArray(saved)) setOpened([...new Set(saved.filter((id): id is number => Number.isInteger(id) && id >= 1 && id <= 8))])
    } catch { /* La experiencia sigue disponible sin almacenamiento. */ }
    setStorageReady(true)
  }, [])

  useEffect(() => {
    if (!storageReady) return
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(opened)) } catch { /* Persistencia opcional. */ }
  }, [opened, storageReady])

  const active = useMemo(() => ornaments.find(item => item.id === activeId) ?? null, [activeId])
  const allOpened = opened.length === ornaments.length

  function reveal(id: number) {
    setActiveId(id)
    setOpened(current => current.includes(id) ? current : [...current, id])
    if (sound) playChime()
  }

  function downloadPoster() {
    const canvas = document.createElement('canvas')
    canvas.width = 1170
    canvas.height = 2532
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      setToast('Tu navegador no pudo preparar la imagen.')
      window.setTimeout(() => setToast(''), 2600)
      return
    }

    const bg = ctx.createLinearGradient(0, 0, 1170, 2532)
    bg.addColorStop(0, '#160b20')
    bg.addColorStop(.52, '#090711')
    bg.addColorStop(1, '#1b0b1b')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 1170, 2532)

    const glow = ctx.createRadialGradient(585, 980, 40, 585, 980, 900)
    glow.addColorStop(0, '#54205d88')
    glow.addColorStop(1, '#12081700')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 1170, 2532)

    ctx.textAlign = 'center'
    ctx.fillStyle = '#e9c9ff'
    ctx.font = '600 34px Georgia'
    ctx.fillText('DÍA 22  ·  UN RECUERDO PARA SIEMPRE', 585, 180)
    ctx.fillStyle = '#fff1ff'
    ctx.font = 'italic 92px Georgia'
    ctx.fillText('El Árbol de Kuromi', 585, 315)
    ctx.fillStyle = '#c99ae8'
    ctx.font = '36px Georgia'
    ctx.fillText('PAULA  ✦  STEVEN', 585, 390)

    const drawStar = (x: number, y: number, r: number) => {
      ctx.save(); ctx.translate(x, y); ctx.beginPath()
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5
        const radius = i % 2 ? r * .42 : r
        ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius)
      }
      ctx.closePath(); ctx.fillStyle = '#f2d5ff'; ctx.shadowColor = '#d89cff'; ctx.shadowBlur = 24; ctx.fill(); ctx.restore()
    }
    for (let i = 0; i < 42; i++) drawStar((i * 173 + 71) % 1100 + 35, (i * 239 + 520) % 1600 + 450, 8 + (i % 4) * 4)

    const cx = 585
    ctx.fillStyle = '#4b2b58'
    ctx.fillRect(cx - 55, 1790, 110, 160)
    const layers = [
      [585, 590, 300, 390], [585, 850, 390, 420], [585, 1140, 480, 450], [585, 1460, 570, 480],
    ]
    layers.forEach(([x, y, w, h], i) => {
      ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x - w / 2, y + h / 2); ctx.lineTo(x + w / 2, y + h / 2); ctx.closePath()
      ctx.fillStyle = ['#30183d', '#392047', '#452451', '#512b5c'][i]; ctx.shadowColor = '#b16dd5'; ctx.shadowBlur = 18; ctx.fill(); ctx.shadowBlur = 0
      ctx.strokeStyle = '#9b68b2'; ctx.globalAlpha = .45; ctx.lineWidth = 5; ctx.stroke(); ctx.globalAlpha = 1
    })
    // Orejitas y moño inspirado en Kuromi.
    ctx.fillStyle = '#24132f'
    ctx.beginPath(); ctx.moveTo(390, 540); ctx.lineTo(425, 300); ctx.lineTo(535, 510); ctx.closePath(); ctx.fill()
    ctx.beginPath(); ctx.moveTo(780, 540); ctx.lineTo(745, 300); ctx.lineTo(635, 510); ctx.closePath(); ctx.fill()
    ctx.fillStyle = '#edb4dc'
    ctx.beginPath(); ctx.ellipse(585, 500, 48, 25, 0, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.ellipse(530, 490, 45, 32, -.45, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.ellipse(640, 490, 45, 32, .45, 0, Math.PI * 2); ctx.fill()

    const positions = [[585, 690], [455, 850], [715, 850], [390, 1080], [780, 1080], [480, 1320], [690, 1320], [585, 1550]]
    ornaments.forEach((item, index) => {
      const [x, y] = positions[index]
      ctx.beginPath(); ctx.arc(x, y, 47, 0, Math.PI * 2)
      ctx.fillStyle = ['#c8a1e8', '#9a72c7', '#f09acb', '#d9c0ff', '#30233d', '#c48bdc', '#9e78cb', '#f3a6d5'][index]
      ctx.shadowColor = '#e8b9ff'; ctx.shadowBlur = 20; ctx.fill(); ctx.shadowBlur = 0
      ctx.font = '46px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(item.icon, x, y + 16)
    })

    ctx.fillStyle = '#f4dfff'
    ctx.font = 'italic 62px Georgia'
    ctx.fillText('Nuestro árbol, nuestro año', 585, 2070)
    ctx.fillStyle = '#d6b9e9'
    ctx.font = '34px Georgia'
    ctx.fillText('Ocho pequeños recuerdos. Una historia nuestra.', 585, 2150)
    ctx.fillStyle = '#f2d4ff'
    ctx.font = '38px Georgia'
    ctx.fillText('PAULA  ♡  STEVEN', 585, 2320)
    ctx.fillStyle = '#b98bd0'
    ctx.font = '26px Georgia'
    ctx.fillText('22 · 12 · 2026', 585, 2390)

    canvas.toBlob(blob => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'el-arbol-de-kuromi-paula-y-steven.png'
      link.click()
      URL.revokeObjectURL(url)
      setToast('Tu árbol quedó guardado en imágenes. ♡')
      window.setTimeout(() => setToast(''), 2600)
    }, 'image/png')
  }

  return (
    <main className="day22" role="dialog" aria-modal="true" aria-label="Día 22: El Árbol de Kuromi">
      <div className="d22-starscape" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ left: ((i * 37 + 7) % 97) + '%', top: ((i * 53 + 4) % 94) + '%', animationDelay: (i % 7) * -.6 + 's' }} />)}</div>
      <header className="d22-header">
        <button type="button" className="d22-back" onClick={onClose}><ArrowLeft size={16} /> Volver</button>
        <span className="d22-eyebrow">DÍA 22 · NUESTROS PEQUEÑOS RECUERDOS</span>
        <h1>El Árbol de <em>Kuromi</em></h1>
        <p>Ocho adornos guardan pedacitos de nuestra historia.</p>
        <div className="d22-names">PAULA <span>✦</span> STEVEN</div>
      </header>

      <section className="d22-tree-section" aria-label="Árbol interactivo de recuerdos">
        <div className="d22-tree-glow" />
        <div className="d22-tree">
          <svg className="d22-tree-art" viewBox="0 0 360 500" role="img" aria-label="Pino frondoso de varios niveles, inspirado en Kuromi, con orejitas, moño y luces">
            <defs>
              <linearGradient id="d22-pine" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#80519a"/><stop offset=".42" stopColor="#452657"/><stop offset="1" stopColor="#160d23"/></linearGradient>
              <linearGradient id="d22-bough" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#714181"/><stop offset=".55" stopColor="#482655"/><stop offset="1" stopColor="#24142f"/></linearGradient>
              <linearGradient id="d22-ear" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#493052"/><stop offset="1" stopColor="#120b1b"/></linearGradient>
              <filter id="d22-soft-glow"><feGaussianBlur stdDeviation="4"/></filter>
            </defs>
            <path d="M128 105 105 12 176 91 184 91 255 12 232 105" fill="url(#d22-ear)" stroke="#b58acb" strokeWidth="3" strokeLinejoin="round"/>
            <path d="M144 83 128 39 164 84M216 83 232 39 196 84" fill="#e9b5dc" opacity=".8"/>
            <path d="M180 52c-15-25-48-27-55-7-5 17 19 31 55 22 36 9 60-5 55-22-7-20-40-18-55 7Z" fill="#d88ac8" stroke="#f2c5e8" strokeWidth="3"/>
            <path d="M180 57c-8-8-13-8-20-8M180 57c8-8 13-8 20-8" stroke="#fbe8f6" strokeWidth="3" strokeLinecap="round"/>
            <path d="M180 91 150 474h60Z" fill="#67436a" opacity=".9"/>
            <path d="M180 91C160 126 139 151 111 184c28-10 49-5 69 17 20-22 41-27 69-17-28-33-49-58-69-93Z" fill="url(#d22-bough)" stroke="#a77ac0" strokeWidth="3" strokeLinejoin="round"/>
            <path d="M180 151C150 194 115 229 77 274c39-13 72-7 103 20 31-27 64-33 103-20-38-45-73-80-103-123Z" fill="url(#d22-pine)" stroke="#a77ac0" strokeWidth="3" strokeLinejoin="round"/>
            <path d="M180 225C139 279 94 329 43 390c57-18 102-9 137 25 35-34 80-43 137-25-51-61-96-111-137-165Z" fill="url(#d22-bough)" stroke="#b184c8" strokeWidth="3" strokeLinejoin="round"/>
            <path d="M180 116c-10 17-19 30-31 43M180 176c-20 25-42 47-65 70M180 251c-28 34-57 64-87 98M180 116c10 17 19 30 31 43M180 176c20 25 42 47 65 70M180 251c28 34 57 64 87 98" fill="none" stroke="#c79bd6" strokeWidth="3" strokeLinecap="round" opacity=".35"/>
            <path d="M91 325c54-34 124-35 178 0M111 235c42-25 96-25 138 0M137 157c26-14 60-14 86 0" fill="none" stroke="#e8b5dc" strokeWidth="3" strokeLinecap="round" opacity=".65"/>
            <path d="M180 455v34" stroke="#a77b60" strokeWidth="27" strokeLinecap="round"/>
            <path d="M55 455h250" stroke="#d49de5" strokeWidth="4" strokeLinecap="round" opacity=".5"/>
            <g fill="#ffe4a8" stroke="#fff0ce" strokeWidth="1.5" filter="url(#d22-soft-glow)">
              <circle cx="145" cy="180" r="4"/><circle cx="214" cy="198" r="4"/><circle cx="104" cy="287" r="4"/><circle cx="252" cy="300" r="4"/><circle cx="145" cy="373" r="4"/><circle cx="224" cy="388" r="4"/>
            </g>
            <g fill="#fff0bd"><circle cx="145" cy="180" r="2.5"/><circle cx="214" cy="198" r="2.5"/><circle cx="104" cy="287" r="2.5"/><circle cx="252" cy="300" r="2.5"/><circle cx="145" cy="373" r="2.5"/><circle cx="224" cy="388" r="2.5"/></g>
          </svg>
          {ornaments.map(item => {
            const isOpened = opened.includes(item.id)
            return (
              <button
                key={item.id}
                type="button"
                className={'d22-bauble' + (isOpened ? ' is-opened' : '')}
                style={{ left: item.x + '%', top: item.y + '%' }}
                onClick={() => reveal(item.id)}
                aria-label={'Descubrir ' + item.name + (isOpened ? ', recuerdo descubierto' : '')}
              >
                <span>{item.icon}</span>
                {isOpened && <i><Check size={10} /></i>}
              </button>
            )
          })}
          <div className="d22-tree-base">S + P <span>♡</span></div>
        </div>
        <div className="d22-instruction">Toca los adornos para descubrir cada recuerdo.</div>
      </section>

      <section className="d22-progress-panel">
        <div className="d22-progress-copy"><span>LOS RECUERDOS DESCUBIERTOS</span><strong>{opened.length} / 8</strong></div>
        <div className="d22-progress-track"><span style={{ width: (opened.length / 8 * 100) + '%' }} /></div>
        <div className="d22-progress-note">{allOpened ? 'Todos nuestros recuerdos ya brillan en el árbol.' : 'Puedes descubrirlos en el orden que quieras.'}</div>
      </section>

      <div className="d22-toolbar">
        <button type="button" className="d22-sound" onClick={() => setSound(value => !value)}>{sound ? <Volume2 size={16} /> : <VolumeX size={16} />} Sonido {sound ? 'activado' : 'apagado'}</button>
        <button type="button" className="d22-finale-button" disabled={!allOpened} onClick={() => { setShowFinale(true); if (sound) playChime(true) }}><Sparkles size={16} /> Ver nuestro mensaje</button>
      </div>

      {active && (
        <div className="d22-modal" role="presentation" onClick={() => setActiveId(null)}>
          <article className="d22-memory-card" role="dialog" aria-modal="true" aria-labelledby="d22-memory-title" onClick={event => event.stopPropagation()}>
            <button type="button" className="d22-modal-close" onClick={() => setActiveId(null)} aria-label="Cerrar recuerdo"><X size={18} /></button>
            <span className="d22-memory-icon">{active.icon}</span>
            <span className="d22-memory-label">UN PEDACITO DE NOSOTROS · {String(active.id).padStart(2, '0')}</span>
            <h2 id="d22-memory-title">{active.title}</h2>
            <p>{active.memory}</p>
            <div className="d22-memory-footer"><Heart size={14} fill="currentColor" /> {opened.length} de 8 recuerdos descubiertos</div>
            <button type="button" className="d22-memory-done" onClick={() => setActiveId(null)}>Guardar este recuerdo <Check size={15} /></button>
          </article>
        </div>
      )}

      {showFinale && (
        <div className="d22-modal d22-finale-modal" role="presentation" onClick={() => setShowFinale(false)}>
          <article className="d22-final-card" role="dialog" aria-modal="true" aria-labelledby="d22-final-title" onClick={event => event.stopPropagation()}>
            <button type="button" className="d22-modal-close" onClick={() => setShowFinale(false)} aria-label="Cerrar mensaje"><X size={18} /></button>
            <div className="d22-final-stars">✦　✧　✦</div>
            <span className="d22-memory-label">PAULA & STEVEN · 22</span>
            <h2 id="d22-final-title">Nuestro árbol,<br /><em>nuestro año.</em></h2>
            <p>Ocho pequeños recuerdos, un montón de momentos y muchísimas historias que todavía nos esperan.</p>
            <div className="d22-final-signature">Paula <Heart size={15} fill="currentColor" /> Steven</div>
            <button type="button" className="d22-download" onClick={downloadPoster}><Download size={17} /> Guardar imagen vertical</button>
            <button type="button" className="d22-return" onClick={() => setShowFinale(false)}>Volver a nuestro árbol</button>
          </article>
        </div>
      )}

      {toast && <div className="d22-toast" role="status">{toast}</div>}
      <footer className="d22-footer">HECHO CON AMOR, PARA NUESTRA HISTORIA <span>♡</span></footer>
    </main>
  )
}

function playChime(finale = false) {
  try {
    const Audio = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Audio) return
    const context = new Audio()
    const notes = finale ? [523.25, 659.25, 783.99] : [659.25, 783.99]
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      const start = context.currentTime + index * .12
      gain.gain.setValueAtTime(.0001, start)
      gain.gain.exponentialRampToValueAtTime(finale ? .035 : .022, start + .025)
      gain.gain.exponentialRampToValueAtTime(.0001, start + .32)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + .34)
      oscillator.onended = () => { if (index === notes.length - 1) void context.close() }
    })
  } catch { /* El sonido es opcional. */ }
}
