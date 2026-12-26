import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Heart, Sparkles } from 'lucide-react'

import type { PublicAdventDay } from '../../types/advent'
import DayOneExperience from './DayOneExperience'
import DayTwoCouponsExperience from './DayTwoCouponsExperience'
import DayThreeExperience from './DayThreeExperience'
import DayFourExperience from './day-four/DayFourExperience'
import DayFiveExperience from './day-five/DayFiveExperience'
import DaySixExperience from './day-six/DaySixExperience'
import Day07 from '../../days/day07/Day07'
import DayEightExperience from './DayEightExperience'
import Day09 from '../../days/day09/Day09'
import Day10 from '../../days/day10/Day10'
import Day11 from '../../days/day11/Day11'
import Day13 from '../../days/day13/Day13'
import Day14 from '../../days/day14/Day14'
import Day15 from '../../days/day15/Day15'
import Day16 from '../../days/day16/Day16'
import Day17 from '../../days/day17/Day17'
import Day18 from '../../days/day18/Day18'
import Day19 from '../../days/day19/Day19'
import Day20 from '../../days/day20/Day20'
import Day21 from '../../days/day21/Day21'
import Day22 from '../../days/day22/Day22'
import Day23 from '../../days/day23/Day23'
import Day24 from '../../days/day24/Day24'
import Day25 from '../../days/day25/Day25'
import Day11Feedback from './Day11Feedback'
import type {
  AnalyticsMetadata,
  GiftKey,
  TrackedEvent,
} from '../../services/analytics'

interface GiftOpeningProps {
  day: PublicAdventDay | null
  onClose: () => void
  onTrack: (
    eventName: TrackedEvent,
    dayId?: number,
    metadata?: AnalyticsMetadata,
    explicitGiftKey?: GiftKey,
  ) => void
  previewMode?: boolean
}

export default function GiftOpening({
  day,
  onClose,
  onTrack,
  previewMode = false,
}: GiftOpeningProps) {
  const content = day?.content
  const closedRef = useRef(false)

  useEffect(() => {
    closedRef.current = false
  }, [day?.id])

  const handleClose = () => {
    if (closedRef.current) return
    closedRef.current = true

    if (day?.id === 1) onTrack('day1_experience_close', 1, {}, 'day_01')
    if (day?.id === 3) onTrack('day3_experience_close', 3, {}, 'day_03')
    onClose()
  }

  if (day?.id === 6) return <DaySixExperience onClose={handleClose} />
  if (day?.id === 7) return <Day07 onClose={handleClose} onTrack={(event, dayId, metadata) => onTrack(event as TrackedEvent, dayId, metadata, 'day_07')} />
  if (day?.id === 8) return <DayEightExperience onClose={handleClose} />
  if (day?.id === 9) return <Day09 onClose={handleClose} onTrack={(event, dayId, metadata) => onTrack(event as TrackedEvent, dayId, metadata, 'day_09')} />
  if (day?.id === 10) return <Day10 onClose={handleClose} onTrack={(event, dayId, metadata) => onTrack(event as TrackedEvent, dayId, metadata, 'day_10')} />
  if (day?.id === 14) return <Day14 onClose={handleClose} />
  if (day?.id === 15) return <Day15 onClose={handleClose} />
  if (day?.id === 16) return <Day16 onClose={handleClose} />
  if (day?.id === 17) return <Day17 onClose={handleClose} />
  if (day?.id === 18) return <Day18 onClose={handleClose} />
  if (day?.id === 19) return <Day19 onClose={handleClose} />
  if (day?.id === 20) return <Day20 onClose={handleClose} />
  if (day?.id === 21) return <Day21 onClose={handleClose} />
  if (day?.id === 22) return <Day22 onClose={handleClose} />
  if (day?.id === 23) return <Day23 onClose={handleClose} />
  if (day?.id === 24) return <Day24 onClose={handleClose} />
  if (day?.id === 25) return <Day25 onClose={handleClose} />
  if (day?.id === 13) return <Day13 onClose={handleClose} onTrack={(event, dayId, metadata) => onTrack(event as TrackedEvent, dayId, metadata, 'day_13')} />
  if (day?.id === 12) return <Day11 onClose={handleClose} onTrack={(event, dayId, metadata) => onTrack(event as TrackedEvent, dayId, metadata, 'day_12')} />

  return (
    <AnimatePresence>
      {day && (
        <motion.div
          className={day.id === 5 ? "gift-opening-backdrop gift-opening-backdrop-day-five" : "gift-opening-backdrop"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={day.id === 5 ? undefined : handleClose}
        >
          <motion.article
            className={day.id === 5 ? 'gift-opening gift-opening-day-five' : 'gift-opening'}
            role="dialog"
            aria-modal="true"
            aria-labelledby={day.id === 5 ? undefined : "gift-opening-title"}
            aria-label={day.id === 5 ? "Experiencia interactiva del hilo rojo" : undefined}
            initial={{ opacity: 0, y: 35, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            {day.id !== 5 && (
              <header className="gift-opening-header">
                <button type="button" className="gift-opening-back" onClick={handleClose} aria-label="Volver al calendario">
                  <ArrowLeft size={19} />
                  <span>Volver</span>
                </button>
                <span className="gift-opening-counter">DÍA {String(day.id).padStart(2, '0')} · 25</span>
              </header>
            )}

            <div className={day.id === 5 ? 'gift-opening-content gift-opening-content-day-five' : 'gift-opening-content'}>
              {day.id === 1 ? (
                <DayOneExperience onClose={handleClose} onTrack={onTrack} />
              ) : day.id === 2 ? (
                <DayTwoCouponsExperience day={day} onTrack={onTrack} previewMode={previewMode} />
              ) : day.id === 3 ? (
                <DayThreeExperience onClose={handleClose} onTrack={onTrack} />
              ) : day.id === 4 ? (
                <DayFourExperience reasons={day.content?.reasons} />
              ) : day.id === 5 ? (
                <DayFiveExperience onClose={handleClose} />
              ) : day.id === 11 ? (
                <Day11Feedback />
              ) : (
                <>
                  <motion.div className="gift-opening-icon" initial={{ rotate: -12, scale: 0.7 }} animate={{ rotate: 0, scale: 1 }} transition={{ delay: 0.15, duration: 0.6 }}>
                    <span className="gift-opening-icon-glow" />
                    <Heart size={34} fill="currentColor" />
                    <Sparkles className="gift-opening-sparkle" size={18} />
                  </motion.div>
                  <motion.p className="gift-opening-eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    UN PEQUEÑO DETALLE PARA TI
                  </motion.p>
                  <motion.h2 id="gift-opening-title" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    {content?.title || 'Un pequeño motivo para sonreír'}
                  </motion.h2>
                  <motion.div className="gift-opening-divider" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.4, duration: 0.5 }}>
                    <span /><Heart size={13} fill="currentColor" /><span />
                  </motion.div>
                  <motion.p className="gift-opening-message" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                    {content?.message || 'Este espacio está preparado para su contenido.'}
                  </motion.p>
                  {content?.detail && <motion.div className="gift-opening-detail" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}>{content.detail}</motion.div>}
                  {content?.closing && <motion.p className="gift-opening-closing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }}>{content.closing}</motion.p>}
                  <motion.button type="button" className="gift-opening-button" onClick={handleClose} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
                    Volver a mis regalos <span>♡</span>
                  </motion.button>
                </>
              )}
            </div>
            {day.id !== 5 && <footer className="gift-opening-footer">PREPARADO CON CARIÑO</footer>}
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
