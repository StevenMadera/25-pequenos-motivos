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
  'Navidad es mejor contigo.',
  'Nuestro primer invierno juntos.',
  'Cada foto, un momento nuestro.',
  'Te elegiría en todas las Navidades.',
  'Un recuerdo para los dos.',
]

const slotLabels = ['Una sonrisa', 'Una mueca', 'Tu pose favorita', 'La última para recordar']

const AI_BACKGROUND_KEY = 'adviento_dia13_bg_ia'
const AI_BACKGROUND_APPLIED_KEY = 'adviento_dia13_bg_ia_applied'
const AI_LAST_GENERATION_KEY = 'adviento_dia13_bg_ia_last_generation'
const AI_THROTTLE_MS = 45000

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

function drawPineBranch(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, flipX = 1, flipY = 1) {
  ctx.save(); ctx.translate(x,y); ctx.scale(scale*flipX,scale*flipY); ctx.rotate(-.35)
  ctx.strokeStyle='#203c2d';ctx.lineWidth=13;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(145,90,330,12);ctx.stroke()
  for(let i=0;i<15;i++){
    const t=i/14, px=t*320, py=Math.sin(t*Math.PI)*66
    for(const side of [-1,1]){
      ctx.strokeStyle=i%4===0?'#49664a':'#294633';ctx.lineWidth=7
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-30,py+side*(35+(i%3)*8));ctx.stroke()
      ctx.beginPath();ctx.moveTo(px+8,py+3);ctx.lineTo(px+35,py+side*27);ctx.stroke()
    }
    if(i%4===1){ctx.fillStyle='#8d2634';ctx.beginPath();ctx.arc(px+4,py+13,9,0,Math.PI*2);ctx.arc(px+17,py+21,8,0,Math.PI*2);ctx.fill()}
  }
  ctx.restore()
}
function drawWallpaperScene(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Madera envejecida: base y tablones verticales con vetas suaves.
  const wood=ctx.createLinearGradient(0,0,width,height);wood.addColorStop(0,'#654332');wood.addColorStop(.5,'#3c2922');wood.addColorStop(1,'#211a17')
  ctx.fillStyle=wood;ctx.fillRect(0,0,width,height)
  for(let x=0;x<width;x+=170){
    ctx.fillStyle=x%340===0?'rgba(231,190,132,.10)':'rgba(12,8,7,.16)';ctx.fillRect(x,0,7,height)
    ctx.strokeStyle='rgba(231,190,132,.08)';ctx.lineWidth=2
    ctx.beginPath();ctx.moveTo(x+25,0);ctx.bezierCurveTo(x+5,500,x+45,900,x+18,1400);ctx.stroke()
  }
  // Papel tapiz botánico enmarcado sobre la pared.
  ctx.fillStyle='#e9dcc3';ctx.fillRect(38,45,width-76,2185)
  const tile=document.createElement('canvas');tile.width=180;tile.height=210
  const t=tile.getContext('2d')!
  t.fillStyle='#eadfc9';t.fillRect(0,0,180,210)
  t.strokeStyle='rgba(37,65,47,.55)';t.lineWidth=3
  for(const [cx,cy,rot] of [[35,45,-.5],[130,115,.6],[48,185,.2],[155,12,-.4]] as number[][]){
    t.save();t.translate(cx,cy);t.rotate(rot)
    t.beginPath();t.moveTo(0,35);t.bezierCurveTo(-12,8,12,-12,0,-28);t.stroke()
    for(let j=0;j<4;j++){const yy=-20+j*14;t.fillStyle=j%2?'#6c8064':'#49664e';t.beginPath();t.ellipse(-10,yy,7,14,-.65,0,Math.PI*2);t.ellipse(10,yy+7,7,14,.65,0,Math.PI*2);t.fill()}
    t.fillStyle='#9b3540';t.beginPath();t.arc(0,0,5,0,Math.PI*2);t.arc(8,6,5,0,Math.PI*2);t.arc(-8,6,5,0,Math.PI*2);t.fill()
    t.restore()
  }
  const pattern=ctx.createPattern(tile,'repeat');if(pattern){ctx.fillStyle=pattern;ctx.globalAlpha=.56;ctx.fillRect(55,60,width-110,2135);ctx.globalAlpha=1}
  ctx.strokeStyle='#b99a69';ctx.lineWidth=12;ctx.strokeRect(38,45,width-76,2185)
  ctx.strokeStyle='rgba(255,244,220,.65)';ctx.lineWidth=3;ctx.strokeRect(58,65,width-116,2145)
  // Ventana empañada y nieve al centro del fondo.
  const wx=245,wy=675,ww=800,wh=990
  ctx.save();ctx.shadowColor='rgba(12,8,8,.55)';ctx.shadowBlur=38;ctx.fillStyle='#4a3025';ctx.fillRect(wx-34,wy-34,ww+68,wh+68);ctx.restore()
  const glass=ctx.createLinearGradient(wx,wy,wx+ww,wy+wh);glass.addColorStop(0,'#9eaa9d');glass.addColorStop(.48,'#d5d4c5');glass.addColorStop(1,'#788b80')
  ctx.fillStyle=glass;ctx.fillRect(wx,wy,ww,wh)
  ctx.save();ctx.beginPath();ctx.rect(wx,wy,ww,wh);ctx.clip()
  for(let i=0;i<34;i++){const x=wx+(i*137)%ww,y=wy+(i*223)%wh;ctx.fillStyle='rgba(255,250,236,.18)';ctx.beginPath();ctx.arc(x,y,35+(i%4)*18,0,Math.PI*2);ctx.fill()}
  for(let i=0;i<38;i++){const x=wx+(i*83)%ww,y=wy+(i*127)%wh;ctx.fillStyle='rgba(255,255,255,.62)';ctx.beginPath();ctx.arc(x,y,2+(i%3),0,Math.PI*2);ctx.fill()}
  ctx.restore()
  ctx.strokeStyle='#6b4935';ctx.lineWidth=24;ctx.strokeRect(wx,wy,ww,wh)
  ctx.strokeStyle='#c7a775';ctx.lineWidth=7;ctx.strokeRect(wx+18,wy+18,ww-36,wh-36)
  ctx.beginPath();ctx.moveTo(wx+ww/2,wy);ctx.lineTo(wx+ww/2,wy+wh);ctx.moveTo(wx,wy+wh/2);ctx.lineTo(wx+ww,wy+wh/2);ctx.stroke()
  // Guirnalda luminosa suspendida.
  ctx.strokeStyle='#263d2d';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,230);ctx.bezierCurveTo(350,410,850,90,width,270);ctx.stroke()
  for(let i=0;i<19;i++){
    const x=35+i*(width-70)/18,y=245+Math.sin(i*.52)*75
    ctx.strokeStyle='#314a35';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y-25);ctx.lineTo(x,y);ctx.stroke()
    ctx.fillStyle='rgba(245,199,113,.15)';ctx.beginPath();ctx.arc(x,y+10,33,0,Math.PI*2);ctx.fill()
    ctx.fillStyle=i%3===0?'#f3d38d':'#e9b96e';ctx.beginPath();ctx.arc(x,y+8,10,0,Math.PI*2);ctx.fill()
  }
  drawPineBranch(ctx,0,90,1.45,1,1);drawPineBranch(ctx,width,85,1.45,-1,1)
  drawPineBranch(ctx,0,1980,1.05,1,-1);drawPineBranch(ctx,width,1985,1.05,-1,-1)
  // Suelo y alfombra antigua.
  const floor=ctx.createLinearGradient(0,2200,0,height);floor.addColorStop(0,'#34231d');floor.addColorStop(1,'#170f0d')
  ctx.fillStyle=floor;ctx.fillRect(0,2230,width,height-2230)
  for(let y=2280;y<height;y+=115){ctx.strokeStyle='rgba(210,168,116,.16)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width,y+12);ctx.stroke()}
  ctx.fillStyle='#6b2630';ctx.beginPath();ctx.moveTo(85,2310);ctx.lineTo(width-85,2310);ctx.lineTo(width-10,2700);ctx.lineTo(10,2700);ctx.closePath();ctx.fill()
  ctx.strokeStyle='#c09b63';ctx.lineWidth=9;ctx.strokeRect(75,2320,width-150,360)
  ctx.strokeStyle='rgba(231,201,151,.45)';ctx.lineWidth=3;ctx.strokeRect(98,2343,width-196,314)
  // Copos suspendidos, luz cálida y viñeta cinematográfica.
  for(let i=0;i<34;i++){const x=(i*197+73)%width,y=(i*311+390)%2200;ctx.fillStyle='rgba(255,250,238,.48)';ctx.beginPath();ctx.arc(x,y,2+(i%3),0,Math.PI*2);ctx.fill()}
  const glow=ctx.createRadialGradient(110,80,10,260,360,1250);glow.addColorStop(0,'rgba(255,221,155,.23)');glow.addColorStop(1,'rgba(255,221,155,0)')
  ctx.fillStyle=glow;ctx.fillRect(0,0,width,height)
  const vignette=ctx.createRadialGradient(width/2,height/2,height*.2,width/2,height/2,height*.72);vignette.addColorStop(0,'rgba(20,12,10,0)');vignette.addColorStop(1,'rgba(12,8,7,.53)')
  ctx.fillStyle=vignette;ctx.fillRect(0,0,width,height)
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
  drawWallpaperScene(w, wallpaper.width, wallpaper.height)
  w.textAlign='center';w.fillStyle='#f4e8d5';w.font='bold 35px Georgia';w.fillText('A LITTLE CHRISTMAS MEMORY',645,485)
  w.fillStyle='#fff1d7';w.font='italic 76px Georgia';w.fillText('tú haces bonito',645,590);w.fillText('cualquier diciembre',645,675)
  w.fillStyle='#e8c77a';w.font='23px Georgia';w.fillText('✦  CUATRO INSTANTES CONTIGO  ✦',645,735)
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

async function prepareAIReference(dataUrl: string): Promise<string> {
  const image = await loadImage(dataUrl)
  const canvas = document.createElement('canvas')
  canvas.width = 480
  canvas.height = 480
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No se pudieron preparar las fotografías.')
  drawCover(context, image, 0, 0, 480, 480)
  return canvas.toDataURL('image/jpeg', 0.82)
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
  const [previewMode, setPreviewMode] = useState<'wallpaper' | 'strip' | 'ai'>('wallpaper')
  const [aiBackground, setAiBackground] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiCooldown, setAiCooldown] = useState(0)
  const [aiApplied, setAiApplied] = useState(false)
  const [aiNotice, setAiNotice] = useState('')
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
    try {
      const savedUrl = localStorage.getItem(AI_BACKGROUND_KEY)
      const appliedUrl = localStorage.getItem(AI_BACKGROUND_APPLIED_KEY)
      if (savedUrl) {
        setAiBackground(savedUrl)
        if (appliedUrl === savedUrl) {
          const image = new Image()
          image.onload = () => {
            document.body.style.backgroundImage = `url("${savedUrl}")`
            document.body.style.backgroundSize = 'cover'
            document.body.style.backgroundPosition = 'center'
            document.body.style.backgroundAttachment = 'fixed'
            document.body.style.backgroundRepeat = 'no-repeat'
            setAiApplied(true)
          }
          image.onerror = () => {
            localStorage.removeItem(AI_BACKGROUND_APPLIED_KEY)
            document.body.style.backgroundImage = ''
          }
          image.src = savedUrl
        }
      }
      const last = Number(localStorage.getItem(AI_LAST_GENERATION_KEY) || 0)
      setAiCooldown(Math.max(0, Math.ceil((AI_THROTTLE_MS - (Date.now() - last)) / 1000)))
    } catch {
      // El fotomatón sigue funcionando aunque el navegador bloquee localStorage.
    }
  }, [])

  useEffect(() => {
    if (aiCooldown <= 0) return
    const timer = window.setInterval(() => setAiCooldown((current) => Math.max(0, current - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [aiCooldown])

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


  const generateAIBackground = async () => {
    if (aiLoading || aiCooldown > 0) return
    const referencePhotos = photos.filter((photo): photo is string => Boolean(photo))
    if (referencePhotos.length !== 4) {
      setAiError('Primero selecciona las cuatro fotografías del fotomatón para que la IA pueda usarlas como referencia.')
      return
    }
    const now = Date.now()
    setAiLoading(true)
    setAiError('')
    setAiNotice('')
    setAiCooldown(45)
    try { localStorage.setItem(AI_LAST_GENERATION_KEY, String(now)) } catch { /* storage optional */ }

    try {
      const referenceImages = await Promise.all(referencePhotos.map(prepareAIReference))
      const { data, error: invokeError } = await supabase.functions.invoke('day13-ai-wallpaper', {
        body: { sessionId: getOrCreateSessionId(), referenceImages },
      })

      if (invokeError) {
        let message = 'No pudimos generar el fondo. Inténtalo nuevamente.'
        const context = (invokeError as { context?: unknown }).context
        if (context instanceof Response) {
          try {
            const payload = await context.clone().json()
            if (typeof payload?.error === 'string') message = payload.error
          } catch { /* respuesta no JSON */ }
        }
        throw new Error(message)
      }

      const imageDataUrl = data?.dataUrl
      if (typeof imageDataUrl !== 'string' || !imageDataUrl.startsWith('data:image/jpeg;base64,')) {
        throw new Error(typeof data?.error === 'string' ? data.error : 'El servicio no devolvió una imagen válida.')
      }

      const image = await loadImage(imageDataUrl)
      if (!image.naturalWidth || !image.naturalHeight) throw new Error('La imagen recibida está vacía.')

      setAiBackground(imageDataUrl)
      try { localStorage.setItem(AI_BACKGROUND_KEY, imageDataUrl) } catch { /* imagen disponible durante esta visita */ }
      setAiNotice('¡Tu fondo de pantalla está listo!')
      track('day13_wallpaper_generate', 'cloudflare_workers_ai')
    } catch (error) {
      setAiError(error instanceof Error ? error.message : 'La cabina no pudo generar la imagen. Inténtalo de nuevo.')
    } finally {
      setAiLoading(false)
    }
  }

  const downloadAIBackground = async () => {
    if (!aiBackground) return
    try {
      const response = await fetch(aiBackground)
      if (!response.ok) throw new Error('download_failed')
      const sourceBlob = await response.blob()
      const bitmap = await createImageBitmap(sourceBlob)
      const canvas = document.createElement('canvas')
      // Exporta en dimensiones de pantalla iPhone; la fuente anónima se entrega a menor resolución.
      canvas.width = 1170
      canvas.height = 2532
      const context = canvas.getContext('2d')
      if (!context) throw new Error('canvas_failed')
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'
      const scale = Math.max(canvas.width / bitmap.width, canvas.height / bitmap.height)
      const sourceWidth = canvas.width / scale
      const sourceHeight = canvas.height / scale
      const sourceX = (bitmap.width - sourceWidth) / 2
      const sourceY = (bitmap.height - sourceHeight) / 2
      context.drawImage(bitmap, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height)
      bitmap.close()
      const png = await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('png_failed')), 'image/png'))
      const objectUrl = URL.createObjectURL(png)
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = 'fondo-navidad-dia13.png'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500)
      track('day13_download', 'cloudflare_workers_ai')
    } catch {
      setAiError('No pudimos descargar la imagen desde la cabina. Intenta abrirla de nuevo y reintentar.')
    }
  }

  const useAIBackground = () => {
    if (!aiBackground) return
    const image = new Image()
    image.onload = () => {
      document.body.style.backgroundImage = `url("${aiBackground}")`
      document.body.style.backgroundSize = 'cover'
      document.body.style.backgroundPosition = 'center'
      document.body.style.backgroundAttachment = 'fixed'
      document.body.style.backgroundRepeat = 'no-repeat'
      try { localStorage.setItem(AI_BACKGROUND_APPLIED_KEY, aiBackground) } catch { /* current page still receives the background */ }
      setAiApplied(true)
      setAiNotice('¡Fondo aplicado! Se conservará al volver a abrir el calendario en este dispositivo.')
    }
    image.onerror = () => setAiError('No pudimos aplicar este fondo. La escena original seguirá disponible.')
    image.src = aiBackground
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
            <h1>El <em>Fotomatón</em> de Papá Noel</h1>
            <p className="d13-intro-copy">Una cabina antigua, cuatro fotografías y un mensaje tuyo. Vamos a revelar un recuerdo para guardar juntos.</p>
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
                    {photo && <button className="d13-remove-photo" type="button" aria-label={`Eliminar fotografía ${index + 1}`} onClick={() => { const updated=[...photos]; updated[index]=null; setPhotos(updated) }}><X size={14}/></button>}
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
            <div className="d13-preview-tabs" role="tablist" aria-label="Tipo de recuerdo">
              <button type="button" role="tab" aria-selected={previewMode === 'strip'} className={previewMode === 'strip' ? 'active' : ''} onClick={() => setPreviewMode('strip')}>TIRA FOTOGRÁFICA</button>
              <button type="button" role="tab" aria-selected={previewMode === 'wallpaper'} className={previewMode === 'wallpaper' ? 'active' : ''} onClick={() => setPreviewMode('wallpaper')}>FONDO POLAROID</button>
              <button type="button" role="tab" aria-selected={previewMode === 'ai'} className={previewMode === 'ai' ? 'active' : ''} onClick={() => setPreviewMode('ai')}>FONDO CON IA</button>
            </div>
            {previewMode !== 'ai' ? (
              <div className="d13-artwork-preview">
                {previewMode === 'wallpaper'
                  ? <img className="d13-wallpaper-preview" src={wallpaper} alt="Fondo navideño Polaroid para iPhone"/>
                  : <img className="d13-strip-preview" src={strip} alt="Tira fotográfica vintage"/>}
              </div>
            ) : (
              <div className="d13-ai-panel">
                <div className={`d13-ai-frame ${aiLoading ? 'is-revealing' : ''} ${aiBackground ? 'has-image' : ''}`}>
                  {aiBackground
                    ? <img src={aiBackground} alt="Fondo de pantalla navideño generado con inteligencia artificial"/>
                    : <div className="d13-ai-placeholder" aria-label="Vista previa de la cabina navideña">
                        <div className="d13-ai-placeholder-lights">✦ · ✧ · ✦ · ✧ · ✦</div>
                        <div className="d13-ai-placeholder-window"><span>❄　✧　❄</span><span>✧　❄　✧</span><span>❄　✧　❄</span></div>
                        <div className="d13-ai-placeholder-pine">❧　❦　❧</div>
                        <strong>EL FOTOMATÓN</strong>
                        <small>LA CABINA DE NAVIDAD</small>
                        <p>La cabina está lista para revelar tu fondo de pantalla.</p>
                      </div>}
                  {aiLoading && <div className="d13-ai-reveal"><span className="d13-ai-reveal-light"/><p>Revelando tu recuerdo...</p></div>}
                </div>
                {aiError && <p className="d13-inline-error" role="alert">{aiError}</p>}
                {aiNotice && <p className="d13-ai-success" role="status"><Sparkles size={15}/>{aiNotice}</p>}
                <button className="d13-primary d13-ai-generate" type="button" disabled={aiLoading || aiCooldown > 0} onClick={() => void generateAIBackground()}>
                  {aiLoading ? <><LoaderCircle className="d13-spin" size={17}/> Revelando...</> : <><Sparkles size={17}/>{aiBackground ? 'Regenerar fondo con IA' : 'Generar fondo con IA'}</>}
                </button>
                {aiCooldown > 0 && <p className="d13-ai-cooldown">Para cuidar la cuota gratuita, podrás generar otra imagen en {aiCooldown}s.</p>}
                {aiBackground && (
                  <div className="d13-ai-actions">
                    <button className="d13-secondary" type="button" onClick={() => void downloadAIBackground()}><Download size={16}/> Descargar PNG</button>
                    <button className="d13-secondary" type="button" onClick={useAIBackground}><Check size={16}/>{aiApplied ? 'Fondo aplicado' : 'Usar como fondo'}</button>
                  </div>
                )}
                <p className="d13-ai-watermark">Generación con Cloudflare Workers AI. El servicio gratuito tiene una cuota diaria compartida y puede estar temporalmente ocupado.</p>
              </div>
            )}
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
