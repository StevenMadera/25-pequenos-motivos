import { useEffect, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { day07 } from './day07.config'
interface MediaFrameProps { lit: boolean; onOpen: () => void }
export default function MediaFrame({ lit, onOpen }: MediaFrameProps) {
  const [failed, setFailed] = useState(false)
  const reported = useRef(false)
  useEffect(() => { if (lit && !reported.current) { reported.current = true; onOpen() } }, [lit, onOpen])
  const [playing, setPlaying] = useState(false)
  const src = day07.media.src.startsWith('/') ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${day07.media.src}` : day07.media.src
  const poster = day07.media.poster.startsWith('/') ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${day07.media.poster}` : day07.media.poster
  if (day07.media.tipo === 'ninguno') return null
  return <figure className={`d7-media ${lit ? 'is-lit' : ''} ${failed ? 'is-failed' : ''}`}>
    {day07.media.tipo === 'foto' ? <img src={src} alt="Una fotografía para recordar esta noche" onError={() => setFailed(true)} /> :
      <div className="d7-video-shell">
        <video src={src} poster={poster} playsInline preload="metadata" muted={!playing}
          controls={playing} onError={() => setFailed(true)} onPlay={() => setPlaying(true)} />
        {lit && !playing && <button type="button" className="d7-video-play" onClick={(event) => {
          const video = event.currentTarget.parentElement?.querySelector('video')
          if (video) void video.play().catch(() => setFailed(true))
        }} aria-label="Reproducir video"><Play size={20} fill="currentColor" /></button>}
      </div>}
    <figcaption>{day07.media.pie}</figcaption>
  </figure>
}
