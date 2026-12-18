import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Camera, Check, ChevronLeft, ChevronRight, Download, ImagePlus, LoaderCircle, RefreshCw, Send, Sparkles, X } from 'lucide-react'
import { supabase } from '../../services/supabase'
import type { TrackedEvent, AnalyticsMetadata } from '../../services/analytics'
import { getOrCreateSessionId } from '../../services/session'
import './day13.css'

interface Day13Props {
  onClose: () => void
  onTrack?: (event: TrackedEvent, dayId?: number, metadata?: AnalyticsMetadata) => void
}

type Step = 'welcome' | 'photos' | 'customize' | 'preview' | 'sending' | 'done'
type PhotoSlot = 0 | 1 | 2 | 3

const suggestions = [
  'Cuatro recuerdos, infinitas razones para sonreír.',
  'Mi lugar favorito siempre será donde estés tú.',
  'Diciembre se ve más bonito cuando lo compartimos.',
  'Un pedacito de nosotros para guardar cerquita.',
]

const slotLabels = ['Una sonrisa', 'Una mueca', 'Tu pose favorita', 'La última para recordar']

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number) {
  const scale = Math.max(width / image.width, height / image.height)
  const sw = width / scale
  const sh = height / scale
  const sx = (image.width - sw) / 2
  const sy = (image.height - sh) / 2
  ctx.drawImage(image, sx, sy, sw, sh, x, y, width, height)
}

function drawTexture(ctx: CanvasRenderingContext2D, width: number, height: number) {
  let seed = 17
  for (let i = 0; i < 1800; i += 1) {
    seed = (seed * 9301 + 49297) % 233280
    const x = (seed / 233280) * width
    seed = (seed * 9301 + 49297) % 233280
    const y = (seed / 233280) * height
    ctx.fillStyle = i % 2 ? 'rgba(80,45,25,.035)' : 'rgba(255,255,255,.12)'
    ctx.fillRect(x, y, 2, 2)
  }
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function drawDecor(ctx: CanvasRenderingContext2D, width: number, top: number) {
  ctx.fillStyle = '#9b2634'
  ctx.beginPath(); ctx.arc(105, top, 15, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(width - 105, top + 35, 12, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#315b43'
  ctx.beginPath(); ctx.arc(145, top + 42, 9, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(width - 145, top - 20, 9, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = '#315b43'; ctx.lineWidth = 5
  ctx.beginPath(); ctx.moveTo(105, top + 20); ctx.quadraticCurveTo(125, top + 55, 145, top + 42); ctx.stroke()
}

async function composeArtwork(photos: string[], message: string) {
  const images = await Promise.all(photos.map(loadImage))
  const strip = document.createElement('canvas')
  strip.width = 900; strip.height = 2500
  const s = strip.getContext('2d')
  if (!s) throw new Error('No se pudo preparar la tira.')
  s.fillStyle = '#f2e7d0'; s.fillRect(0, 0, strip.width, strip.height)
  s.fillStyle = '#8e2632'; s.fillRect(0, 0, strip.width, 20)
  s.fillStyle = '#31533f'; s.fillRect(0, strip.height - 20, strip.width, 20)
  drawDecor(s, strip.width, 115)
  s.textAlign = 'center'; s.fillStyle = '#6b292d'
  s.font = 'bold 42px Georgia'; s.fillText('UN RECUERDO DE NAVIDAD', 450, 235)
  s.font = 'italic 28px Georgia'; s.fillStyle = '#48604b'; s.fillText('nuestro pequeño fotomatón', 450, 285)
  images.forEach((img, index) => {
    const y = 345 + index * 485
    s.fillStyle = '#fffaf0'; s.fillRect(55, y - 12, 790, 450)
    s.fillStyle = '#9c2635'; s.fillRect(55, y - 12, 790, 7)
    drawCover(s, img, 78, y + 10, 744, 390)
    s.fillStyle = '#31533f'; s.font = 'italic 22px Georgia'; s.textAlign = 'left'
    s.fillText(String(index + 1).padStart(2, '0'), 80, y + 425)
  })
  s.fillStyle = '#6b292d'; s.textAlign = 'center'; s.font = 'italic 32px Georgia'
  const cleanMessage = message.trim() || 'Cuatro recuerdos, infinitas razones.'
  const words = cleanMessage.split(/\s+/)
  let line = ''; let lineY = 2310
  for (const word of words) {
    const test = line ? line + ' ' + word : word
    if (s.measureText(test).width > 760 && line) { s.fillText(line, 450, lineY); line = word; lineY += 42 } else line = test
  }
  if (line) s.fillText(line, 450, lineY)
  s.font = '20px Georgia'; s.fillStyle = '#64705a'; s.fillText('DICIEMBRE · 2026', 450, 2438)
  drawTexture(s, strip.width, strip.height)

  const wallpaper = document.createElement('canvas')
  wallpaper.width = 1290; wallpaper.height = 2796
  const w = wallpaper.getContext('2d')
  if (!w) throw new Error('No se pudo preparar el fondo.')
  w.fillStyle = '#eee2c9'; w.fillRect(0, 0, wallpaper.width, wallpaper.height)
  w.fillStyle = '#31533f'; w.fillRect(0, 0, wallpaper.width, 24)
  w.fillStyle = '#9c2635'; w.fillRect(0, wallpaper.height - 24, wallpaper.width, 24)
  drawDecor(w, wallpaper.width, 390)
  w.textAlign = 'center'; w.fillStyle = '#6b292d'; w.font = 'bold 54px Georgia'
  w.fillText('UN RECUERDO DE NAVIDAD', 645, 545)
  w.font = 'italic 34px Georgia'; w.fillStyle = '#48604b'
  w.fillText('cuatro instantes contigo', 645, 605)
  const cards = [
    { x: 70, y: 700 }, { x: 665, y: 700 },
    { x: 70, y: 1435 }, { x: 665, y: 1435 },
  ]
  images.forEach((img, index) => {
    const { x, y } = cards[index]
    w.fillStyle = '#fffaf0'; w.fillRect(x - 13, y - 13, 568, 690)
    w.fillStyle = '#9c2635'; w.fillRect(x - 13, y - 13, 568, 9)
    drawCover(w, img, x, y, 542, 664)
  })
  w.fillStyle = '#6b292d'; w.textAlign = 'center'; w.font = 'italic 38px Georgia'
  const words2 = (message.trim() || 'Cuatro recuerdos, infinitas razones.').split(/\s+/)
  let line2 = ''; let y2 = 2220
  for (const word of words2) {
    const test = line2 ? line2 + ' ' + word : word
    if (w.measureText(test).width > 1050 && line2) { w.fillText(line2, 645, y2); line2 = word; y2 += 52 } else line2 = test
  }
  if (line2) w.fillText(line2, 645, y2)
  w.font = '24px Georgia'; w.fillStyle = '#48604b'; w.fillText('DICIEMBRE · 2026', 645, 2385)
  w.font = 'italic 26px Georgia'; w.fillStyle = '#8e2632'; w.fillText('hecho con cariño ♡', 645, 2460)
  drawTexture(w, wallpaper.width, wallpaper.height)

  return { strip: strip.toDataURL('image/jpeg', 0.94), wallpaper: wallpaper.toDataURL('image/jpeg', 0.94) }
}

function normalizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      const maxSide = 2200
      const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      const context = canvas.getContext('2d')
      if (!context) { URL.revokeObjectURL(objectUrl); reject(new Error('No se pudo procesar la imagen.')); return }
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(objectUrl)
      resolve(canvas.toDataURL('image/jpeg', 0.9))
    }
    image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error('El formato de esta foto no es compatible. Prueba con otra imagen JPG o PNG.')) }
    image.src = objectUrl
  })
}

function dataUrlToFile(dataUrl: string, name: string): File {
  const [header, data] = dataUrl.split(',')
  const mime = header.match(/data:(.*?);base64/)?.[1] || 'image/jpeg'
  const binary = atob(data)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return new File([bytes], name, { type: mime })
}

export default function Day13({ onClose, onTrack }: Day13Props) {
  const [step, setStep] = useState<Step>('welcome')
  const [photos, setPhotos] = useState<(string | null)[]>([null, null, null, null])
  const [activeSlot, setActiveSlot] = useState<PhotoSlot>(0)
  const [message, setMessage] = useState('')
  const [strip, setStrip] = useState('')
  const [wallpaper, setWallpaper] = useState('')
  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [savedId, setSavedId] = useState('')
  const fileRefs = useRef<(HTMLInputElement | null)[]>([])
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const openedAt = useRef(Date.now())

  const track = useCallback((event: TrackedEvent, interaction?: string) => {
    onTrack?.(event, 13, interaction ? { interaction } : {})
  }, [onTrack])

  useEffect(() => {
    track('day13_open')
    return () => {
      streamRef.current?.getTracks().forEach((trackItem) => trackItem.stop())
    }
  }, [track])

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
      void videoRef.current.play().catch(() => undefined)
    }
  }, [cameraOpen])

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((trackItem) => trackItem.stop())
    streamRef.current = null
    setCameraOpen(false)
  }, [])

  const openCamera = async (slot: PhotoSlot) => {
    setActiveSlot(slot); setCameraError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Este navegador no permite abrir la cámara. Puedes elegir una foto de tu galería.')
      track('day13_camera_error', 'unsupported')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } },
      })
      streamRef.current = stream
      setCameraOpen(true)
      track('day13_camera_permission', 'granted')
    } catch {
      setCameraError('No pudimos acceder a la cámara. Revisa el permiso o elige una foto de tu galería.')
      track('day13_camera_permission', 'denied')
    }
  }

  const capturePhoto = () => {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth; canvas.height = video.videoHeight
    const context = canvas.getContext('2d')
    if (!context) return
    context.translate(canvas.width, 0); context.scale(-1, 1)
    context.drawImage(video, 0, 0)
    const next = [...photos]
    next[activeSlot] = canvas.toDataURL('image/jpeg', 0.9)
    setPhotos(next)
    track('day13_capture', 'camera')
    stopCamera()
  }

  const chooseFile = (slot: PhotoSlot, file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) { setError('Elige un archivo de imagen.'); return }
    void normalizeImage(file).then((normalized) => {
      const next = [...photos]
      next[slot] = normalized
      setPhotos(next)
      setError('')
      track(photos[slot] ? 'day13_photo_replace' : 'day13_gallery_select', 'gallery')
    }).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : 'No pudimos leer esa fotografía.')
    })
  }

  const readyCount = photos.filter(Boolean).length

  const makePreview = async () => {
    if (photos.some((photo) => !photo)) return
    setBusy(true); setError('')
    try {
      const artwork = await composeArtwork(photos as string[], message)
      setStrip(artwork.strip); setWallpaper(artwork.wallpaper)
      setStep('preview')
      track('day13_photos_complete')
      track('day13_wallpaper_generate')
      track('day13_preview_view')
    } catch {
      setError('No pudimos crear el recuerdo. Revisa las fotografías e inténtalo de nuevo.')
    } finally { setBusy(false) }
  }

  const editAgain = () => {
    setStep('photos')
    track('day13_preview_edit')
  }

  const downloadImage = (dataUrl: string, name: string) => {
    const link = document.createElement('a')
    link.href = dataUrl; link.download = name; link.click()
    track('day13_download', name === 'fondo-iphone-dia-13.jpg' ? 'wallpaper' : 'photostrip')
  }

  const confirmAndSend = async () => {
    if (!strip || !wallpaper || photos.some((photo) => !photo)) return
    track('day13_confirm')
    setStep('sending'); setBusy(true); setError('')
    try {
      const form = new FormData()
      form.append('sessionId', getOrCreateSessionId())
      form.append('message', message.trim())
      form.append('frameStyle', 'vintage')
      photos.forEach((photo, index) => form.append(`photo${index + 1}`, dataUrlToFile(photo as string, `foto-${index + 1}.jpg`)))
      form.append('strip', dataUrlToFile(strip, 'tira-fotomatón.jpg'))
      form.append('wallpaper', dataUrlToFile(wallpaper, 'fondo-iphone.jpg'))
      const { data, error: invokeError } = await supabase.functions.invoke('day13-photobooth', { body: form })
      if (invokeError || data?.error || !data?.success) throw new Error(data?.error || invokeError?.message || 'No se pudo enviar el recuerdo.')
      setSavedId(data.id || '')
      track('day13_upload_success')
      track('day13_complete')
      setStep('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar el recuerdo.')
      track('day13_upload_error')
      setStep('preview')
    } finally { setBusy(false) }
  }

  const startPhotos = () => { setStep('photos'); track('day13_capture_start') }

  return (
    <main className="day13" role="region" aria-label="Fotomatón navideño">
      <div className="d13-grain" aria-hidden="true" />
      <header className="d13-topbar">
        <button type="button" onClick={onClose} aria-label="Volver al calendario"><ArrowLeft size={18}/><span>Volver</span></button>
        <span>DÍA 13 · DICIEMBRE 2026</span>
        <span className="d13-top-heart">♡</span>
      </header>

      <AnimatePresence mode="wait">
        {step === 'welcome' && (
          <motion.section key="welcome" className="d13-screen d13-welcome" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}}>
            <div className="d13-booth">
              <div className="d13-booth-sign"><Sparkles size={14}/> THE CHRISTMAS PHOTO BOOTH <Sparkles size={14}/></div>
              <div className="d13-booth-curtain"><div className="d13-lens"><Camera size={48}/><span /></div></div>
              <div className="d13-booth-foot">♡ · EST. DECEMBER 2026 · ♡</div>
            </div>
            <p className="d13-eyebrow">UN RECUERDO PARA LLEVAR CONTIGO</p>
            <h1>Nuestro pequeño <em>fotomatón</em></h1>
            <p className="d13-intro-copy">Cuatro fotos, un mensajito tuyo y un recuerdo para guardar cerquita. ¿Lista para revelar algo bonito?</p>
            <button className="d13-primary" type="button" onClick={startPhotos}>Entrar al fotomatón <ChevronRight size={18}/></button>
            <p className="d13-privacy-note">Tus fotos solo se enviarán cuando confirmes el resultado.</p>
          </motion.section>
        )}

        {step === 'photos' && (
          <motion.section key="photos" className="d13-screen d13-photos-screen" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}}>
            <p className="d13-eyebrow">PRIMER PASO · LAS PROTAGONISTAS</p>
            <h1>Cuatro instantes <em>tuyos</em></h1>
            <p className="d13-subcopy">Toma una foto o elige una de tu galería para cada espacio. Puedes repetir cualquiera.</p>
            <div className="d13-photo-grid">
              {photos.map((photo, index) => (
                <article className={`d13-photo-slot ${photo ? 'has-photo' : ''}`} key={index}>
                  <div className="d13-photo-preview">
                    {photo ? <img src={photo} alt={`Fotografía ${index + 1}`}/> : <div className="d13-empty-photo"><Camera size={25}/><span>FOTO {index + 1}</span></div>}
                    <span className="d13-photo-index">{String(index + 1).padStart(2,'0')}</span>
                  </div>
                  <strong>{slotLabels[index]}</strong>
                  <div className="d13-photo-actions">
                    <button type="button" onClick={() => void openCamera(index as PhotoSlot)}><Camera size={14}/> Cámara</button>
                    <button type="button" onClick={() => { setActiveSlot(index as PhotoSlot); fileRefs.current[index]?.click() }}><ImagePlus size={14}/> Galería</button>
                  </div>
                  <input ref={(node) => { fileRefs.current[index] = node }} type="file" accept="image/*" className="d13-file-input" onChange={(event) => { chooseFile(index as PhotoSlot, event.target.files?.[0]); event.target.value = '' }}/>
                </article>
              ))}
            </div>
            <div className="d13-progress"><span>{readyCount} de 4 fotografías listas</span><div><i style={{width:`${readyCount * 25}%`}}/></div></div>
            {cameraError && <p className="d13-inline-error">{cameraError}</p>}
            {error && <p className="d13-inline-error">{error}</p>}
            <button className="d13-primary" type="button" disabled={readyCount !== 4} onClick={() => setStep('customize')}>Continuar <ChevronRight size={18}/></button>
            <button className="d13-text-button" type="button" onClick={() => setStep('welcome')}>Volver a la cabina</button>
          </motion.section>
        )}

        {step === 'customize' && (
          <motion.section key="customize" className="d13-screen d13-customize" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}}>
            <p className="d13-eyebrow">SEGUNDO PASO · UN TOQUE TUYO</p>
            <h1>Déjale unas <em>palabras</em></h1>
            <p className="d13-subcopy">Escribe el mensajito que quieras dejar en tu recuerdo. Puedes inspirarte en estas frases.</p>
            <div className="d13-message-suggestions">{suggestions.map((item) => <button type="button" key={item} onClick={() => {setMessage(item);track('day13_message_suggestion')}}>{item}</button>)}</div>
            <label className="d13-message-label" htmlFor="d13-message">TU MENSAJITO</label>
            <textarea id="d13-message" maxLength={120} value={message} onChange={(event) => setMessage(event.target.value)} onBlur={() => track('day13_message_edit')} placeholder="Escribe algo bonito..." rows={3}/>
            <div className="d13-message-count">{message.length}/120</div>
            <div className="d13-mini-strip">{photos.map((photo,index) => photo && <img key={index} src={photo} alt="Vista de fotografía"/>)}</div>
            {error && <p className="d13-inline-error">{error}</p>}
            <button className="d13-primary" type="button" disabled={busy} onClick={() => void makePreview()}>{busy ? <LoaderCircle className="d13-spin" size={17}/> : <Sparkles size={17}/>} Revelar mi recuerdo</button>
            <button className="d13-text-button" type="button" onClick={() => setStep('photos')}><ChevronLeft size={16}/> Cambiar fotografías</button>
          </motion.section>
        )}

        {(step === 'preview' || step === 'sending') && (
          <motion.section key="preview" className="d13-screen d13-preview-screen" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}}>
            <p className="d13-eyebrow">TERCER PASO · RECIÉN REVELADO</p>
            <h1>Así quedó tu <em>recuerdo</em></h1>
            <div className="d13-preview-tabs"><span>FONDO PARA IPHONE</span><span>TIRA FOTOMATÓN</span></div>
            <div className="d13-artwork-preview"><img className="d13-wallpaper-preview" src={wallpaper} alt="Vista previa del fondo de pantalla"/><img className="d13-strip-preview" src={strip} alt="Vista previa de la tira de fotos"/></div>
            <p className="d13-preview-message">{message || 'Cuatro recuerdos, infinitas razones para sonreír.'}</p>
            {error && <p className="d13-inline-error">{error}</p>}
            <div className="d13-preview-actions">
              <button className="d13-secondary" type="button" onClick={() => downloadImage(wallpaper,'fondo-iphone-dia-13.jpg')}><Download size={16}/> Guardar fondo</button>
              <button className="d13-secondary" type="button" onClick={() => downloadImage(strip,'tira-fotomatón-dia-13.jpg')}><Download size={16}/> Guardar tira</button>
            </div>
            <button className="d13-primary" type="button" disabled={busy} onClick={() => void confirmAndSend()}>{busy ? <><LoaderCircle className="d13-spin" size={17}/> Enviando recuerdo…</> : <><Send size={17}/> Confirmar y enviarte mi recuerdo</>}</button>
            <button className="d13-text-button" type="button" disabled={busy} onClick={editAgain}><ChevronLeft size={16}/> Quiero cambiar algo</button>
            <p className="d13-privacy-note">Al confirmar, las cuatro fotos, la tira y el fondo se guardarán en el proyecto privado.</p>
          </motion.section>
        )}

        {step === 'done' && (
          <motion.section key="done" className="d13-screen d13-done" initial={{opacity:0,scale:.97}} animate={{opacity:1,scale:1}}>
            <div className="d13-done-seal"><Check size={35}/></div>
            <p className="d13-eyebrow">RECUERDO GUARDADO</p>
            <h1>Ya quedó <em>entre nosotros</em></h1>
            <p className="d13-intro-copy">Tu fotomatón llegó al pequeño rincón donde guardamos nuestros recuerdos. Y también puedes conservarlo en tu celular.</p>
            <img className="d13-done-wallpaper" src={wallpaper} alt="Tu fondo de pantalla navideño"/>
            <button className="d13-primary" type="button" onClick={() => downloadImage(wallpaper,'fondo-iphone-dia-13.jpg')}><Download size={17}/> Guardar mi fondo</button>
            <button className="d13-secondary d13-done-secondary" type="button" onClick={() => downloadImage(strip,'tira-fotomatón-dia-13.jpg')}><Download size={16}/> Guardar tira de fotos</button>
            <p className="d13-privacy-note">Gracias por dejar este pedacito de diciembre aquí. ♡</p>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cameraOpen && (
          <motion.div className="d13-camera-modal" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <div className="d13-camera-card">
              <div className="d13-camera-heading"><span>FOTO {activeSlot + 1} · SONRÍE ♡</span><button type="button" onClick={stopCamera} aria-label="Cerrar cámara"><X size={20}/></button></div>
              <video ref={videoRef} autoPlay muted playsInline/>
              <div className="d13-camera-controls"><button type="button" onClick={stopCamera}>Cancelar</button><button type="button" className="d13-shutter" onClick={capturePhoto}><Camera size={22}/></button></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="d13-footer">UN RECUERDO HECHO A TU MANERA <span>♡</span></footer>
      {savedId && <span className="d13-saved-id" aria-hidden="true">{savedId.slice(0,8)}</span>}
      <span className="d13-duration" aria-hidden="true">{Math.round((Date.now() - openedAt.current) / 1000)}s</span>
    </main>
  )
}
