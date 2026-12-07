import { useEffect, useMemo, useRef } from 'react'
import MediaFrame from './MediaFrame'
import { day07 } from './day07.config'
interface LetterProps {
  x: number; y: number; radius: number; remembered: boolean[]; allLit: boolean
  onMediaOpen: () => void; onProgress: (percent: number) => void; onMemory: (index: number, dt: number, distance: number) => void
}
export default function Letter({ x, y, radius, remembered, allLit, onMediaOpen, onProgress, onMemory }: LetterProps) {
  const ref = useRef<HTMLDivElement>(null)
  const previous = useRef(0)
  const latest = useRef({ x, y, radius, remembered, allLit, onMemory, onProgress })
  latest.current = { x, y, radius, remembered, allLit, onMemory, onProgress }
  const items = useMemo(() => day07.carta.parrafos, [])
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const paragraphs = node.querySelectorAll<HTMLElement>('[data-letter-index]')
    const tick = (now: number) => {
      const dt = previous.current ? Math.min((now - previous.current) / 1000, .033) : 0
      previous.current = now
      const current = latest.current
      const stageBounds = node.parentElement?.getBoundingClientRect() ?? node.getBoundingClientRect()
      const px = stageBounds.left + current.x, py = stageBounds.top + current.y
      let litCount = 0
      for (let paragraphIndex = 0; paragraphIndex < paragraphs.length; paragraphIndex++) {
        const paragraph = paragraphs[paragraphIndex]
        const index = Number(paragraph.dataset.letterIndex)
        const rect = paragraph.getBoundingClientRect()
        const distance = Math.hypot(rect.left + rect.width / 2 - px, rect.top + rect.height / 2 - py)
        onMemory(index, dt, distance)
        const isRemembered = current.remembered[index] || current.allLit
        paragraph.style.opacity = isRemembered ? (distance < current.radius ? '1' : '.48') : distance < current.radius ? '1' : '.035'
        paragraph.style.filter = distance < current.radius ? 'blur(0)' : isRemembered ? 'blur(.35px)' : 'blur(3px)'
        if (isRemembered || distance < current.radius) litCount++
      }
      const percent = Math.round((litCount / Math.max(1, paragraphs.length)) * 100)
      onProgress(percent)
      if (!current.allLit && py > stageBounds.bottom - 100 && node.scrollTop < node.scrollHeight - node.clientHeight) node.scrollTop += Math.min(8, (py - (stageBounds.bottom - 100)) * .05)
      if (!current.allLit && py < stageBounds.top + 100 && node.scrollTop > 0) node.scrollTop -= Math.min(8, (stageBounds.top + 100 - py) * .05)
      raf = requestAnimationFrame(tick)
    }
    let raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  const paperRect = ref.current?.getBoundingClientRect()
  const localX = paperRect ? x - paperRect.left : x
  const localY = paperRect ? y - paperRect.top : y
  return <div className="d7-letter-stage">
    <div className="d7-letter-paper" ref={ref} style={{ ['--light-x' as string]: `${localX}px`, ['--light-y' as string]: `${localY}px`, ['--light-r' as string]: `${radius}px` }}>
      <div className={`d7-letter-darkness ${allLit ? 'is-open' : ''}`} />
      <article className="d7-letter-content">
        <span className="d7-letter-kicker">UNA CARTA PARA TI · 07.12</span>
        <h2>Para Paula</h2>
        {items.map((item, index) => item && typeof item === 'object' && 'media' in item ? (day07.media.tipo === 'ninguno' ? null :
          <div key={index} data-letter-index={index} className={`d7-letter-paragraph d7-letter-media ${remembered[index] || allLit ? 'is-remembered' : ''}`}><MediaFrame lit={remembered[index] || allLit} onOpen={onMediaOpen} /></div>) :
          <p key={index} data-letter-index={index} className={`d7-letter-paragraph ${remembered[index] || allLit ? 'is-remembered' : ''}`}>{item as string}</p>)}
        <div className="d7-letter-signoff"><span>{day07.carta.cierre}</span><strong>{day07.carta.firma}</strong></div>
      </article>
    </div>
    <div className="d7-light-mask" style={{ ['--x' as string]: `${x}px`, ['--y' as string]: `${y}px`, ['--r' as string]: `${radius}px` }} />
  </div>
}
