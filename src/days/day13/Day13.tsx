import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Camera, Check, ChevronLeft, ChevronRight, Download, ImagePlus, LoaderCircle, Send, Sparkles, X } from 'lucide-react'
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

function drawDecor(ctx: CanvasRenderingContext2D, width: number, top: number) {
  ctx.save()
  // Guirnalda de ramas y pequeñas luces
  ctx.strokeStyle = '#31533f'; ctx.lineWidth = 9; ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(35, top); ctx.bezierCurveTo(width*.28, top+105, width*.68, top-80, width-35, top+20); ctx.stroke()
  for (let i=0;i<17;i+=1) {
    const x=45+i*(width-90)/16
    const y=top+Math.sin(i*.72)*43+18
    ctx.fillStyle=i%3===0?'#a12e3c':i%3===1?'#c39a58':'#31533f'
    ctx.beginPath();ctx.ellipse(x,y,13,23,i*.4,0,Math.PI*2);ctx.fill()
    if(i%2===0){ctx.fillStyle='#f6d994';ctx.beginPath();ctx.arc(x+12,y-20,7,0,Math.PI*2);ctx.fill()}
  }
  ctx.restore()
}
function drawStar(ctx: CanvasRenderingContext2D,x:number,y:number,r:number,color:string) {
  ctx.save();ctx.translate(x,y);ctx.fillStyle=color;ctx.beginPath()
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5;const rr=i%2===0?r:r*.38;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}
  ctx.closePath();ctx.fill();ctx.restore()
}
function drawRoundRect(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number) {
  ctx.beginPath();ctx.roundRect(x,y,w,h,r)
}
function drawRibbon(ctx:CanvasRenderingContext2D,x:number,y:number,scale=1) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle='#9b2938'
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-80,-65,-95,20,-8,18);ctx.bezierCurveTo(-4,65,-50,80,-62,103);ctx.lineTo(-5,83);ctx.lineTo(12,110);ctx.bezierCurveTo(35,55,15,35,0,0);ctx.fill()
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(70,-70,100,12,8,18);ctx.fill();ctx.restore()
}
function drawPhotoCard(ctx:CanvasRenderingContext2D,img:HTMLImageElement,x:number,y:number,w:number,h:number,index:number,caption:string,angle=0) {
  ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(angle);ctx.translate(-w/2,-h/2)
  ctx.shadowColor='rgba(45,24,20,.24)';ctx.shadowBlur=24;ctx.shadowOffsetY=12
  ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,w,h);ctx.shadowColor='transparent'
  ctx.fillStyle='#d6c5a5';ctx.fillRect(0,0,w,9)
  drawCover(ctx,img,18,18,w-36,h-92)
  ctx.strokeStyle='#e5d8bf';ctx.lineWidth=2;ctx.strokeRect(18,18,w-36,h-92)
  ctx.fillStyle='#8d2634';ctx.textAlign='left';ctx.font='bold 21px Georgia';ctx.fillText(String(index+1).padStart(2,'0'),20,h-48)
  ctx.fillStyle='#4b5942';ctx.textAlign='center';ctx.font='italic 25px Georgia';ctx.fillText(caption,w/2+12,h-42)
  ctx.restore()
}
async function composeArtwork(photos: string[], message: string) {
  const images = await Promise.all(photos.map(loadImage))
  const captions=['la sonrisa','ese momento','tú, siempre tú','para recordar']
  const cleanMessage=message.trim()||'Cuatro recuerdos, infinitas razones para sonreír.'
  const strip=document.createElement('canvas');strip.width=1100;strip.height=3300
  const s=strip.getContext('2d');if(!s)throw new Error('No se pudo preparar la tira.')
  s.fillStyle='#eee2c9';s.fillRect(0,0,strip.width,strip.height)
  s.fillStyle='#31533f';s.fillRect(0,0,strip.width,22);s.fillStyle='#9b2938';s.fillRect(0,strip.height-22,strip.width,22)
  s.strokeStyle='#b99869';s.lineWidth=3;s.strokeRect(28,28,1044,3244)
  drawDecor(s,strip.width,115);drawRibbon(s,940,240,.8)
  s.textAlign='center';s.fillStyle='#8e2632';s.font='bold 31px Georgia';s.fillText('THE LITTLE CHRISTMAS PHOTO BOOTH',550,270)
  s.fillStyle='#3d5945';s.font='italic 58px Georgia';s.fillText('momentos contigo',550,345)
  s.fillStyle='#9a7a53';s.font='20px Georgia';s.fillText('✦  EDICIÓN ESPECIAL · DICIEMBRE 2026  ✦',550,395)
  images.forEach((img,index)=>drawPhotoCard(s,img,155,465+index*625,790,555,index,captions[index],index%2===0?-.012:.012))
  // Placa de mensaje y sello de recuerdo
  s.fillStyle='#31533f';drawRoundRect(s,95,3000,910,190,18);s.fill()
  s.strokeStyle='#d6bd8c';s.lineWidth=3;drawRoundRect(s,112,3017,876,156,12);s.stroke()
  s.fillStyle='#f7ead0';s.textAlign='center';s.font='italic 34px Georgia'
  const words=cleanMessage.split(/\s+/);let line='';let y=3080
  for(const word of words){const test=line?line+' '+word:word;if(s.measureText(test).width>820&&line){s.fillText(line,550,y);line=word;y+=43}else line=test}
  if(line)s.fillText(line,550,y)
  s.fillStyle='#e2c58d';s.font='18px Georgia';s.fillText('GUARDADO CON CARIÑO  ·  25 DÍAS, MIL RECUERDOS',550,3160)
  drawStar(s,82,2850,22,'#a12e3c');drawStar(s,1010,2850,22,'#c49b58')
  drawTexture(s,strip.width,strip.height)

  // Wallpaper composition: editorial title, four tilted instant-photo cards, decorative side details.
  const wallpaper=document.createElement('canvas');wallpaper.width=1290;wallpaper.height=2796
  const w=wallpaper.getContext('2d');if(!w)throw new Error('No se pudo preparar el fondo.')
  const grad=w.createLinearGradient(0,0,1290,2796);grad.addColorStop(0,'#f7edda');grad.addColorStop(.55,'#ead9bd');grad.addColorStop(1,'#f4e8d2')
  w.fillStyle=grad;w.fillRect(0,0,1290,2796)
  w.strokeStyle='#b99869';w.lineWidth=3;w.strokeRect(28,28,1234,2740)
  w.fillStyle='#31533f';w.fillRect(0,0,1290,24);w.fillStyle='#9b2938';w.fillRect(0,2772,1290,24)
  drawDecor(w,1290,210);drawRibbon(w,1120,425,1.05)
  w.textAlign='center';w.fillStyle='#8e2632';w.font='bold 35px Georgia';w.fillText('A LITTLE CHRISTMAS MEMORY',645,485)
  w.fillStyle='#3d5945';w.font='italic 76px Georgia';w.fillText('tú haces bonito',645,590);w.fillText('cualquier diciembre',645,675)
  w.fillStyle='#9a7a53';w.font='23px Georgia';w.fillText('✦  CUATRO INSTANTES CONTIGO  ✦',645,735)
  const positions=[{x:95,y:820,a:-.045},{x:665,y:820,a:.04},{x:95,y:1530,a:.04},{x:665,y:1530,a:-.045}]
  images.forEach((img,index)=>drawPhotoCard(w,img,positions[index].x,positions[index].y,530,625,index,captions[index],positions[index].a))
  drawStar(w,75,1460,24,'#a12e3c');drawStar(w,1200,1460,24,'#c49b58')
  w.fillStyle='#31533f';drawRoundRect(w,105,2255,1080,245,22);w.fill()
  w.strokeStyle='#d7bd8b';w.lineWidth=3;drawRoundRect(w,124,2274,1042,207,15);w.stroke()
  w.fillStyle='#f8ecd5';w.textAlign='center';w.font='italic 37px Georgia'
  const words2=cleanMessage.split(/\s+/);let line2='';let yy=2350
  for(const word of words2){const test=line2?line2+' '+word:word;if(w.measureText(test).width>950&&line2){w.fillText(line2,645,yy);line2=word;yy+=49}else line2=test}
  if(line2)w.fillText(line2,645,yy)
  w.fillStyle='#e3c995';w.font='20px Georgia';w.fillText('HECHO CON CARIÑO · DICIEMBRE 2026',645,2440)
  w.fillStyle='#8e2632';w.font='italic 29px Georgia';w.fillText('nuestro pequeño para siempre ♡',645,2590)
  drawTexture(w,wallpaper.width,wallpaper.height)
  return {strip:strip.toDataURL('image/jpeg',.95),wallpaper:wallpaper.toDataURL('image/jpeg',.95)}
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

  const track = useCallback((event: TrackedEvent, interaction?: string, durationSeconds?: number) => {
    const metadata: AnalyticsMetadata = {}
    if (interaction) metadata.interaction = interaction
    if (durationSeconds !== undefined) metadata.durationSeconds = durationSeconds
    onTrack?.(event, 13, metadata)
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
      track('day13_complete', undefined, Math.round((Date.now() - openedAt.current) / 1000))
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
    </main>
  )
}
