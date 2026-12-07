import { useEffect, useRef, useState } from 'react'
import type { TreeExperienceConfig } from './config'

interface FinalLetterProps {
  carta: TreeExperienceConfig['cartaFinal']
  paused: boolean
  onReplay: () => void
}

export default function FinalLetter({ carta, paused, onReplay }: FinalLetterProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const replayRef = useRef<HTMLButtonElement>(null)
  const [showChevron, setShowChevron] = useState(false)

  useEffect(() => { replayRef.current?.focus() }, [])

  useEffect(() => {
    const element = scrollRef.current
    if (!element) return
    const update = () => setShowChevron(element.scrollHeight - element.scrollTop - element.clientHeight > 18)
    update()
    element.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => {
      element.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [carta.parrafos.length])

  return (
    <div className={`day-six-letter-backdrop ${paused ? 'is-paused' : ''}`} role="presentation">
      <article className="day-six-final-letter" role="dialog" aria-modal="true" aria-labelledby="day-six-letter-title" tabIndex={-1}>
        <div className="day-six-letter-scroll" ref={scrollRef}>
          <h2 id="day-six-letter-title">{carta.titulo}</h2>
          <div className="day-six-letter-divider" aria-hidden="true"><span /><b>♥</b><span /></div>
          <div className="day-six-letter-paragraphs">
            {carta.parrafos.map((paragraph, index) => (
              <p key={index} style={{ animationDelay: `${0.35 + index * 0.4}s` }}>{paragraph}</p>
            ))}
          </div>
          <p className="day-six-letter-signature">{carta.firma}</p>
          <button ref={replayRef} type="button" className="day-six-letter-replay" onClick={onReplay}>{carta.verOtraVez}</button>
        </div>
        {showChevron && <span className="day-six-letter-chevron" aria-hidden="true">⌄</span>}
      </article>
    </div>
  )
}
