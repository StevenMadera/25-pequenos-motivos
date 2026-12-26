import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Printer, Volume2, VolumeX, Heart, BookmarkCheck } from 'lucide-react'
import './day21.css'

interface Day21Props { onClose: () => void }

type ReceiptLine = { label: string; amount: string; result: string; tone?: 'fun' | 'sweet' }
type ReceiptRow = { kind: string; content: string; detail?: string; result?: string; tone?: 'fun' | 'sweet' }

const STORAGE_PRINTED = 'adviento_dia21_recibo_impreso_v1'
const STORAGE_SAVED = 'adviento_dia21_recibo_guardado_v1'

const receiptLines: ReceiptLine[] = [
  { label: 'Paciencia recibida', amount: '999 dosis × $0', result: 'GRATIS', tone: 'sweet' },
  { label: 'Veces que tuve razón', amount: 'cantidad discutible × $0', result: 'NO REGISTRADAS', tone: 'fun' },
  { label: 'Caprichitos', amount: 'todos los solicitados × $0', result: 'APROBADOS', tone: 'fun' },
  { label: 'Dramitas del día', amount: 'varios × $0', result: 'INCLUIDOS', tone: 'fun' },
  { label: 'Tiempo pensando qué responderte', amount: 'incontable × $0', result: 'GRATIS', tone: 'sweet' },
  { label: 'Conversaciones que empezaron con un «mira»', amount: 'demasiadas × $0', result: 'GRATIS', tone: 'fun' },
  { label: 'Ganas de molestarte', amount: 'ilimitadas × $0', result: 'SIN RECARGO', tone: 'fun' },
  { label: 'Momentos de no hacer absolutamente nada', amount: 'incontables × $0', result: 'FAVORITOS', tone: 'sweet' },
  { label: 'Tranquilidad que me das', amount: '1 corazón × $0', result: 'SIN PRECIO', tone: 'sweet' },
  { label: 'Días que mejoraron al hablar contigo', amount: 'incontables × $0', result: 'GRATIS', tone: 'sweet' },
  { label: 'Besos pendientes', amount: 'todos los necesarios × $0', result: 'POR ENTREGAR', tone: 'sweet' },
  { label: 'Motivos para sonreír', amount: '365 oportunidades × $0', result: 'GRATIS', tone: 'sweet' },
  { label: 'Abrazos de emergencia', amount: 'disponibilidad 24/7 × $0', result: 'INCLUIDOS', tone: 'sweet' },
  { label: 'Recuerdos que quiero conservar', amount: 'colección completa × $0', result: 'NO CADUCAN', tone: 'sweet' },
  { label: 'Ganas de seguir eligiéndote', amount: 'renovación automática × $0', result: 'PARA SIEMPRE', tone: 'sweet' },
]

const TOTAL = 'Una fortuna en momentos, pagada con amor. SIN PRECIO.'

export default function Day21({ onClose }: Day21Props) {
  const totalLines = receiptLines.length + 15
  const [visibleLines, setVisibleLines] = useState(() => {
    try { return localStorage.getItem(STORAGE_PRINTED) === 'yes' ? totalLines : 0 } catch { return 0 }
  })
  const [printed, setPrinted] = useState(() => {
    try { return localStorage.getItem(STORAGE_PRINTED) === 'yes' } catch { return false }
  })
  const [saved, setSaved] = useState(() => {
    try { return localStorage.getItem(STORAGE_SAVED) === 'yes' } catch { return false }
  })
  const [soundOn, setSoundOn] = useState(false)
  const [showSavedStamp, setShowSavedStamp] = useState(false)
  const receiptRef = useRef<HTMLElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)

  const rows: ReceiptRow[] = [
    { kind: 'store', content: 'TIENDA DE NOSOTROS' },
    { kind: 'meta', content: 'RECIBO DE NUESTRO 2026' },
    { kind: 'meta', content: 'Cliente: Paula' },
    { kind: 'meta', content: 'Atendido por: Steven' },
    { kind: 'meta', content: 'Fecha: 21 de diciembre de 2026' },
    { kind: 'meta', content: 'Factura Nº 21' },
    { kind: 'rule', content: '--------------------------------' },
    ...receiptLines.map((line) => ({ kind: 'item', content: line.label, detail: line.amount, result: line.result, tone: line.tone })),
    { kind: 'rule', content: '--------------------------------' },
    { kind: 'total-label', content: 'TOTAL' },
    { kind: 'total', content: TOTAL },
    { kind: 'rule', content: '--------------------------------' },
    { kind: 'thanks', content: 'VUELVA PRONTO, AQUÍ SIEMPRE LA ESPERO' },
    { kind: 'small', content: 'Gracias por elegir esta pequeña tienda.' },
    { kind: 'barcode', content: '21 2026 001 000021' },
    { kind: 'small', content: 'PAGADO CON AMOR  ·  Nº 21-2026' },
  ]
  const completeCount = rows.length

  useEffect(() => {
    if (printed) return
    let timer = 0
    let index = 0
    const printNext = () => {
      index += 1
      setVisibleLines(index)
      if (index >= completeCount) {
        setPrinted(true)
        try { localStorage.setItem(STORAGE_PRINTED, 'yes') } catch { /* El recibo sigue disponible sin almacenamiento. */ }
        return
      }
      const printedRow = rows[index - 1]
      // Ritmo pausado: cada artículo tarda más en salir, como una impresora térmica real.
      const delay = printedRow?.kind === 'item'
        ? 1500
        : printedRow?.kind === 'meta'
          ? 1050
          : printedRow?.kind === 'rule'
            ? 700
            : 1150
      timer = window.setTimeout(printNext, delay)
    }
    // Pequeña pausa antes de que la impresora empiece a trabajar.
    timer = window.setTimeout(printNext, 1400)
    return () => window.clearTimeout(timer)
  }, [printed, completeCount])

  useEffect(() => {
    if (visibleLines > 0) lineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [visibleLines])

  function revealAll() {
    setVisibleLines(completeCount)
    setPrinted(true)
    try { localStorage.setItem(STORAGE_PRINTED, 'yes') } catch { /* Persistencia opcional. */ }
  }

  function toggleSound() {
    if (!soundOn) playPrintTick()
    setSoundOn(value => !value)
  }

  function saveReceipt() {
    setSaved(true)
    setShowSavedStamp(true)
    try { localStorage.setItem(STORAGE_SAVED, 'yes') } catch { /* Persistencia opcional. */ }
    window.setTimeout(() => setShowSavedStamp(false), 1800)
  }

  return (
    <main className="day21" role="dialog" aria-modal="true" aria-label="Día 21: Recibo de Nuestro 2026">
      <div className="d21-film-grain" aria-hidden="true" />
      <header className="d21-editorial">
        <button type="button" className="d21-back" onClick={onClose}><ArrowLeft size={15} /> Volver</button>
        <span className="d21-day-label">DÍA 21 · UN RECUERDO EN PAPEL</span>
        <h1>Recibo de <em>Nuestro</em> 2026</h1>
        <p>Una factura del año. Sin devoluciones.</p>
        <div className="d21-ornament"><span />♡<span /></div>
      </header>

      <section className="d21-scene" aria-label="Recibo imprimiéndose">
        <div className="d21-warm-lights" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <div className="d21-table-props" aria-hidden="true">
          <div className="d21-coffee"><span /></div>
          <div className="d21-holly"><i /><i /><i /><b /></div>
        </div>
        <div className="d21-printer" aria-hidden="true">
          <div className="d21-printer-top"><span /><span /><span /></div>
          <div className="d21-printer-slot"><i /></div>
        </div>

        <section className="d21-paper" ref={receiptRef}>
          <div className="d21-paper-edge" />
          <div className="d21-paper-content">
            {rows.slice(0, visibleLines).map((row, index) => {
              const isLast = index === visibleLines - 1
              return (
                <div key={index} ref={isLast ? lineRef : undefined} className={'d21-row d21-row-' + row.kind + (row.tone ? ' d21-tone-' + row.tone : '')}>
                  {row.kind === 'item' ? (
                    <>
                      <strong>{row.content}</strong>
                      <div className="d21-item-detail"><span>{row.detail}</span><b>{row.result}</b></div>
                    </>
                  ) : row.kind === 'barcode' ? (
                    <><div className="d21-barcode" /><span>{row.content}</span></>
                  ) : row.kind === 'thanks' ? (
                    <div className="d21-thanks-ribbon">{row.content}</div>
                  ) : row.kind === 'total' ? (
                    <strong>{row.content}</strong>
                  ) : <span>{row.content}</span>}
                </div>
              )
            })}
            {!printed && <div className="d21-cursor" aria-label="Imprimiendo" />}
          </div>
          <div className="d21-paper-tear" />
          {printed && <div className="d21-paper-stamp">♡</div>}
        </section>
        <div className="d21-scene-caption">{printed ? 'Un año entero convertido en un pequeño recuerdo.' : 'La impresora está preparando algo para ti…'}</div>
      </section>

      <section className="d21-controls" aria-label="Controles del recibo">
        <div className="d21-print-status">
          <div><Printer size={15} /><span>{printed ? 'Impresión terminada' : 'Imprimiendo recibo…'}</span></div>
          <strong>{Math.min(visibleLines, completeCount)} / {completeCount} líneas</strong>
        </div>
        <div className="d21-progress"><span style={{ width: ((visibleLines / completeCount) * 100) + '%' }} /></div>
        <div className="d21-buttons">
          {!printed && <button type="button" className="d21-secondary" onClick={revealAll}>Ver recibo completo</button>}
          <button type="button" className="d21-primary" onClick={saveReceipt}><Heart size={15} fill={saved ? 'currentColor' : 'none'} />{saved ? 'Recibo guardado' : 'Guardar este recibo'}</button>
          <button type="button" className="d21-sound" onClick={toggleSound} aria-label={soundOn ? 'Silenciar impresión' : 'Activar sonido de impresión'}>{soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}</button>
        </div>
        <p className="d21-local-note">{saved ? 'Este recuerdo quedó guardado en este dispositivo.' : 'Puedes guardar este recibo para volver a encontrarlo aquí.'}</p>
      </section>

      {showSavedStamp && <div className="d21-saved-toast"><BookmarkCheck size={17} /> Recuerdo guardado ♡</div>}
      <footer className="d21-footer">HECHO CON CARIÑO · SIN CAMBIOS NI DEVOLUCIONES</footer>
    </main>
  )
}

function playPrintTick() {
  try {
    const Audio = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Audio) return
    const context = new Audio()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.value = 760
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.012, context.currentTime + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.045)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.05)
    oscillator.onended = () => void context.close()
  } catch { /* El sonido es opcional. */ }
}
