import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Camera, Check, ImagePlus, LockKeyhole, RotateCcw, Sparkles } from 'lucide-react'
import { supabase } from '../../services/supabase'
import { getOrCreateSessionId } from '../../services/session'
import './day-eight.css'

type Phase = 'intro' | 'editing' | 'sealing' | 'sealed'

function canChange() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  return parts <= '2026-12-24'
}

async function cropPhoto(source: Blob, zoom: number, offset: { x: number; y: number }): Promise<Blob> {
  const bitmap = await createImageBitmap(source)
  const ratio = 4 / 5
  let width = bitmap.width, height = bitmap.height
  if (width / height > ratio) width = height * ratio
  else height = width / ratio
  width /= zoom
  height /= zoom
  const shiftX = Math.max(-1, Math.min(1, offset.x / 150)) * (bitmap.width - width) / 2
  const shiftY = Math.max(-1, Math.min(1, offset.y / 150)) * (bitmap.height - height) / 2
  const sx = Math.max(0, Math.min(bitmap.width - width, (bitmap.width - width) / 2 - shiftX))
  const sy = Math.max(0, Math.min(bitmap.height - height, (bitmap.height - height) / 2 - shiftY))
  const canvas = document.createElement('canvas')
  canvas.width = 1000; canvas.height = 1250
  const ctx = canvas.getContext('2d')
  if (!ctx) { bitmap.close(); throw new Error('No fue posible recortar la fotografía.') }
  ctx.drawImage(bitmap, sx, sy, width, height, 0, 0, 1000, 1250)
  bitmap.close()
  return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('No fue posible guardar el recorte.')), 'image/jpeg', .86))
}

async function prepareImage(file: File): Promise<Blob> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Elige una foto JPG, PNG o WebP. Las fotos HEIC deben convertirse primero.')
  }
  if (file.size > 15 * 1024 * 1024) throw new Error('La foto debe pesar menos de 15 MB.')
  const bitmap = await createImageBitmap(file)
  if (Math.min(bitmap.width, bitmap.height) < 600) {
    bitmap.close()
    throw new Error('Elige una foto con al menos 600 píxeles en cada lado.')
  }
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No fue posible preparar la fotografía.')
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return await new Promise((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error('No fue posible procesar la foto.')),
    'image/jpeg', .86,
  ))
}

export default function DayEightExperience({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [preview, setPreview] = useState('')
  const [file, setFile] = useState<Blob | null>(null)
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [revealedPhoto, setRevealedPhoto] = useState('')
  const [revealedCaption, setRevealedCaption] = useState('')
  const [editable, setEditable] = useState(canChange())
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const sessionId = useRef(getOrCreateSessionId())

  useEffect(() => {
    let alive = true
    const check = async () => {
      const { data, error: invokeError } = await supabase.functions.invoke('day8-photo', {
        method: 'GET',
        headers: { 'x-session-id': sessionId.current },
      })
      if (!alive) return
      if (!invokeError && data?.revealed && data?.photoUrl) {
        setRevealedPhoto(data.photoUrl)
        setRevealedCaption(data.caption || '')
        setPhase('sealed')
      } else if (!invokeError && data?.saved) {
        setPhase('sealed')
      }
    }
    void check()
    const interval = window.setInterval(() => setEditable(canChange()), 60000)
    return () => { alive = false; window.clearInterval(interval) }
  }, [])

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const chooseFile = async (selected?: File) => {
    if (!selected) return
    setError('')
    try {
      const optimized = await prepareImage(selected)
      if (preview) URL.revokeObjectURL(preview)
      setFile(optimized)
      setPreview(URL.createObjectURL(optimized))
      setZoom(1)
      setOffset({ x: 0, y: 0 })
      setPhase('editing')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No fue posible abrir la foto.')
    }
  }

  const save = async () => {
    if (!file || busy || !editable) return
    setBusy(true)
    setError('')
    try {
      // Garantizar que exista una sesión en Supabase,
      // incluso cuando la analítica esté desactivada en localhost.
      const { error: sessionError } = await supabase.functions.invoke(
        'track-advent-analytics',
        {
          body: {
            action: 'start',
            sessionId: sessionId.current,
            deviceType: /Mobi|Android|iPhone|iPod/i.test(navigator.userAgent)
              ? 'mobile'
              : 'desktop',
            browserFamily: /Edg\\//i.test(navigator.userAgent)
              ? 'Edge'
              : /Chrome\\//i.test(navigator.userAgent)
                ? 'Chrome'
                : /Firefox\\//i.test(navigator.userAgent)
                  ? 'Firefox'
                  : /Safari\\//i.test(navigator.userAgent)
                    ? 'Safari'
                    : 'Other',
            referrer: document.referrer,
          },
        },
      )

      if (sessionError) {
        throw new Error(
          `No fue posible registrar la sesión: ${sessionError.message}`,
        )
      }

      const form = new FormData()
      const cropped = await cropPhoto(file, zoom, offset)
      form.append('photo', cropped, 'memory.jpg')
      form.append('sessionId', sessionId.current)
      form.append('caption', caption.trim().slice(0, 24))
      form.append('zoom', String(zoom))
      form.append('offsetX', String(offset.x))
      form.append('offsetY', String(offset.y))
      const { data, error: uploadError } = await supabase.functions.invoke('day8-photo', { body: form })
      if (uploadError || !data?.success) throw new Error(data?.error || uploadError?.message || 'No se pudo guardar la foto.')
      setPhase('sealing')
      window.setTimeout(() => setPhase('sealed'), 7000)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No fue posible guardar la foto.')
    } finally { setBusy(false) }
  }

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({ x: event.clientX - offset.x, y: event.clientY - offset.y })
  }
  const moveDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag) setOffset({ x: event.clientX - drag.x, y: event.clientY - drag.y })
  }
  const endDrag = () => setDrag(null)

  return <main className="day08" role="dialog" aria-modal="true" aria-label="Un pequeño recuerdo">
    <div className="d8-grain" />
    <button className="d8-back" onClick={onClose} type="button" aria-label="Volver al calendario"><ArrowLeft size={18}/><span>Volver</span></button>
    <div className="d8-topline">UN PEQUEÑO RECUERDO · 08</div>
    <AnimatePresence mode="wait">
      {phase === 'intro' && <motion.section key="intro" className="d8-content" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}}>
        <div className="d8-sparkle"><Sparkles size={20}/></div>
        <p className="d8-kicker">PARA GUARDAR ALGO BONITO</p>
        <h1>Hay momentos<br/><em>que merecen quedarse.</em></h1>
        <p className="d8-copy">Escoge una fotografía de los dos. No tiene que ser la más perfecta; solo una que te guste volver a mirar.</p>
        <div className="d8-polaroid d8-empty-polaroid"><div className="d8-photo-placeholder"><ImagePlus size={34}/><span>NUESTRO MOMENTO</span></div><span className="d8-polaroid-caption">un recuerdo nuestro</span></div>
        <p className="d8-secret">El 25 sabrás para qué era.</p>
        <button className="d8-primary" type="button" onClick={() => input.current?.click()}><Camera size={17}/> Elegir fotografía</button>
        <input ref={input} className="d8-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => void chooseFile(e.target.files?.[0])}/>
        {error && <p className="d8-error" role="alert">{error}</p>}
      </motion.section>}

      {phase === 'editing' && preview && <motion.section key="editing" className="d8-content d8-editor" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
        <p className="d8-kicker">UN INSTANTE PARA ELEGIR</p>
        <h2>Encuadra nuestro<br/><em>pequeño momento.</em></h2>
        <div className="d8-polaroid d8-edit-polaroid">
          <div className="d8-crop" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
            <img src={preview} alt="Vista previa de la fotografía elegida" draggable={false} style={{ transform: `translate(${offset.x}px,${offset.y}px) scale(${zoom})` }}/>
            <span className="d8-crop-guide"/>
          </div>
          <input className="d8-caption" value={caption} maxLength={24} onChange={e => setCaption(e.target.value)} placeholder="Una pequeña frase (opcional)" aria-label="Frase opcional de la fotografía"/>
        </div>
        <label className="d8-zoom">Ajustar encuadre <input type="range" min="1" max="2.5" step=".05" value={zoom} onChange={e => setZoom(Number(e.target.value))}/></label>
        <p className="d8-hint">Puedes arrastrar la foto para acomodarla.</p>
        {error && <p className="d8-error" role="alert">{error}</p>}
        <div className="d8-actions"><button type="button" className="d8-secondary" onClick={() => input.current?.click()}><RotateCcw size={15}/> Cambiar foto</button><button type="button" className="d8-primary" onClick={() => void save()} disabled={busy}>{busy ? 'Guardando…' : <><LockKeyhole size={16}/> Sellar fotografía</>}</button></div>
        <input ref={input} className="d8-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => void chooseFile(e.target.files?.[0])}/>
      </motion.section>}

      {phase === 'sealing' && <motion.section key="sealing" className="d8-content d8-sealing" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
        <div className="d8-envelope"><motion.div className="d8-envelope-photo" initial={{y:70,opacity:0,rotate:-5}} animate={{y:0,opacity:1,rotate:0}} transition={{duration:1.3,ease:[.2,.8,.2,1]}}/><motion.div className="d8-envelope-flap" initial={{rotateX:0}} animate={{rotateX:180}} transition={{delay:1.1,duration:1.1}}/><motion.div className="d8-wax" initial={{scale:0,rotate:-40}} animate={{scale:1,rotate:0}} transition={{delay:3.4,type:'spring',stiffness:180}}><span>P · S</span></motion.div></div>
        <p className="d8-kicker">GUARDANDO ESTE INSTANTE</p><h2>Un recuerdo<br/><em>queda a salvo.</em></h2><p className="d8-copy">Solo un poquito de paciencia…</p>
        <motion.div className="d8-progress"><motion.span initial={{scaleX:0}} animate={{scaleX:1}} transition={{duration:6.5,ease:'linear'}}/></motion.div>
      </motion.section>}

      {phase === 'sealed' && <motion.section key="sealed" className="d8-content d8-sealed" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}}>
        <div className="d8-envelope d8-envelope-closed"><div className="d8-envelope-flap"/><div className="d8-wax"><span>P · S</span></div><span className="d8-envelope-mark">PARA ABRIR EL 25</span></div>
        <p className="d8-kicker">{revealedPhoto ? 'UN RECUERDO PARA VOLVER A MIRAR' : 'QUEDÓ GUARDADO'}</p>{revealedPhoto ? <><h2>Este instante<br/><em>ya es nuestro.</em></h2><div className="d8-revealed-photo"><img src={revealedPhoto} alt="La fotografía que guardaste" />{revealedCaption && <p>{revealedCaption}</p>}</div></> : <><h2>Hay cosas bonitas<br/><em>que saben esperar.</em></h2><p className="d8-secret">El 25 sabrás para qué era.</p></>}
        {editable && !revealedPhoto && <button className="d8-secondary d8-change" type="button" onClick={() => { setPhase('intro'); setFile(null) }}>Cambiar fotografía</button>}
        {!editable && <p className="d8-hint">Este sobre ya está cerrado. Nos vemos el 25. ♡</p>}
        <button className="d8-primary" type="button" onClick={onClose}><Check size={17}/> Volver al calendario</button>
      </motion.section>}
    </AnimatePresence>
    <footer className="d8-footer">CON CARIÑO, STEVEN <span>✦</span></footer>
  </main>
}
