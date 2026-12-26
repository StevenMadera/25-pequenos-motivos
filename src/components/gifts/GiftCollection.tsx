import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarDays,
  Clock3,
  Heart,
  Sparkles,
  X,
} from 'lucide-react'

import GiftBox from './GiftBox'
import { giftDesigns } from '../../data/giftDesigns'
import type { PublicAdventDay } from '../../types/advent'

interface GiftCollectionProps {
  days: PublicAdventDay[]
  onSelect: (day: number) => void
  onTrapSelect?: () => void
  previewDayTwo?: boolean
  previewDayFour?: boolean
  previewDayFive?: boolean
  previewDaySix?: boolean
  previewDaySeven?: boolean
  previewDayEight?: boolean
  previewDayNine?: boolean
  previewDayTen?: boolean
  previewDayEleven?: boolean
  previewDayTwelve?: boolean
  previewDayThirteen?: boolean
  previewDayFourteen?: boolean
  previewDayFifteen?: boolean
  previewDaySixteen?: boolean
  previewDaySeventeen?: boolean
  previewDayEighteen?: boolean
  previewDayNineteen?: boolean
  previewDayTwenty?: boolean
  previewDayTwentyOne?: boolean
  previewDayTwentyThree?: boolean
  previewDayTwentyFour?: boolean
  previewDayTwentyFive?: boolean
}

const DAY_MS = 24 * 60 * 60 * 1000
const HOUR_MS = 60 * 60 * 1000
const MINUTE_MS = 60 * 1000

function getBogotaUnlockTimestamp(unlockDate: string): number {
  // Las fechas del calendario representan la medianoche de Bogotá.
  return new Date(`${unlockDate}T00:00:00-05:00`).getTime()
}

function formatUnlockDate(unlockDate: string): string {
  const date = new Date(`${unlockDate}T12:00:00-05:00`)

  return new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export default function GiftCollection({
  days,
  onSelect,
  onTrapSelect,
  previewDayTwo = false,
  previewDayFour = false,
  previewDayFive = false,
  previewDaySix = false,
  previewDaySeven = false,
  previewDayEight = false,
  previewDayNine = false,
  previewDayTen = false,
  previewDayEleven = false,
  previewDayTwelve = false,
  previewDayThirteen = false,
  previewDayFourteen = false,
  previewDayFifteen = false,
  previewDaySixteen = false,
  previewDaySeventeen = false,
  previewDayEighteen = false,
  previewDayNineteen = false,
  previewDayTwenty = false,
  previewDayTwentyOne = false,
  previewDayTwentyThree = false,
  previewDayTwentyFour = false,
  previewDayTwentyFive = false,
}: GiftCollectionProps) {
  const [lockedDay, setLockedDay] = useState<PublicAdventDay | null>(null)
  const [now, setNow] = useState(() => Date.now())

  // Actualiza el contador mientras la ventana esté abierta.
  useEffect(() => {
    if (!lockedDay || lockedDay.state !== 'locked') return

    const interval = window.setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => window.clearInterval(interval)
  }, [lockedDay])

  const daysById = new Map(days.map((day) => [day.id, day]))

  const remainingMs =
    lockedDay?.state === 'locked'
      ? getBogotaUnlockTimestamp(lockedDay.unlockDate) - now
      : null

  const countdown =
    remainingMs !== null && remainingMs > 0
      ? {
          days: Math.floor(remainingMs / DAY_MS),
          hours: Math.floor((remainingMs % DAY_MS) / HOUR_MS),
          minutes: Math.floor((remainingMs % HOUR_MS) / MINUTE_MS),
        }
      : null

  return (
    <>
      <div className="gift-collection">
        {giftDesigns.map((design, index) => {
          const day = daysById.get(design.id)
          // El regalo local del Día 21 se activa desde el calendario al llegar su fecha,
          // aunque Supabase conserve is_published=false.
          const localDayTwentyOneReady =
            design.id === 21 &&
            Boolean(day) &&
            getBogotaUnlockTimestamp(day!.unlockDate) <= Date.now()
          const localDayTwentyFiveReady =
            design.id === 25 &&
            Boolean(day) &&
            getBogotaUnlockTimestamp(day!.unlockDate) <= Date.now()

          const unlocked =
            day?.state === 'available' ||
            localDayTwentyOneReady ||
            localDayTwentyFiveReady ||
            (previewDayTwo && design.id === 2) ||
            (previewDayFour && design.id === 4) ||
            (previewDayFive && design.id === 5) ||
            (previewDaySix && design.id === 6) ||
            (previewDaySeven && design.id === 7) ||
            (previewDayEight && design.id === 8) ||
            (previewDayNine && design.id === 9) ||
            (previewDayTen && design.id === 10) ||
            (previewDayEleven && design.id === 11) ||
            (previewDayTwelve && design.id === 12) ||
            (previewDayThirteen && design.id === 13) ||
            (previewDayFourteen && design.id === 14) ||
            (previewDayFifteen && design.id === 15) ||
            (previewDaySixteen && design.id === 16) ||
            (previewDaySeventeen && design.id === 17) ||
            (previewDayEighteen && design.id === 18) ||
            (previewDayNineteen && design.id === 19) ||
            (previewDayTwenty && design.id === 20) ||
            (previewDayTwentyOne && design.id === 21) ||
            (previewDayTwentyThree && design.id === 23) ||
            (previewDayTwentyFour && design.id === 24) ||
            (previewDayTwentyFive && design.id === 25)

          // El día 1 conserva su experiencia especial de broma.
          const isTrapDay =
            design.id === 1 && day?.state === 'locked'

          const canShowLockedInfo =
            !localDayTwentyOneReady &&
            !localDayTwentyFiveReady &&
            (day?.state === 'locked' || day?.state === 'pending')

          return (
            <motion.div
              key={design.id}
              className={`
                gift-collection-item
                gift-size-${design.size}
                ${design.id === 25 ? 'gift-collection-final' : ''}
              `}
              data-day={design.id}
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.4,
                delay: index * 0.025,
                ease: 'easeOut',
              }}
            >
              <GiftBox
                day={design.id}
                design={design}
                unlocked={unlocked}
                allowLockedClick={Boolean(canShowLockedInfo)}
                onClick={() => {
                  if (isTrapDay) {
                    onTrapSelect?.()
                    return
                  }

                  if (unlocked) {
                    onSelect(design.id)
                    return
                  }

                  if (canShowLockedInfo && day) {
                    setNow(Date.now())
                    setLockedDay(day)
                  }
                }}
                compact
              />
            </motion.div>
          )
        })}
      </div>

      <AnimatePresence>
        {lockedDay && (
          <motion.div
            className="locked-gift-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="locked-gift-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLockedDay(null)}
          >
            <motion.div
              className="locked-gift-modal"
              initial={{ opacity: 0, y: 22, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="locked-gift-close"
                onClick={() => setLockedDay(null)}
                aria-label="Cerrar"
              >
                <X size={19} />
              </button>

              <div className="locked-gift-decoration">
                <span className="locked-gift-decoration-line" />
                <Heart size={23} fill="currentColor" />
                <span className="locked-gift-decoration-line" />
              </div>

              <span className="locked-gift-eyebrow">
                UN DETALLITO TE ESPERA
              </span>

              <div className="locked-gift-number">
                {String(lockedDay.id).padStart(2, '0')}
              </div>

              <h2 id="locked-gift-title">
                {lockedDay.state === 'pending'
                  ? 'Estoy preparando algo para ti'
                  : 'Esta sorpresa tiene su momento'}
              </h2>

              <p className="locked-gift-message">
                {lockedDay.state === 'pending'
                  ? 'La fecha de este regalito ya llegó, pero todavía estoy preparando los últimos detalles. Pronto podrás descubrirlo.'
                  : 'Este regalito todavía está guardando una sorpresa para ti. Un poquito más de paciencia, que lo bonito también merece su momento.'}
              </p>

              <div className="locked-gift-date">
                <CalendarDays size={15} />
                <span>
                  {formatUnlockDate(lockedDay.unlockDate)}
                </span>
              </div>

              {lockedDay.state === 'locked' && countdown && (
                <div className="locked-gift-countdown">
                  <div className="locked-gift-countdown-heading">
                    <Clock3 size={15} />
                    <span>Falta un poquito...</span>
                  </div>

                  <div className="locked-gift-time-units">
                    {countdown.days > 0 && (
                      <div className="locked-gift-time-unit">
                        <strong>{pad(countdown.days)}</strong>
                        <span>días</span>
                      </div>
                    )}

                    <div className="locked-gift-time-unit">
                      <strong>
                        {pad(countdown.hours)}
                      </strong>
                      <span>horas</span>
                    </div>

                    <span className="locked-gift-time-separator">:</span>

                    <div className="locked-gift-time-unit">
                      <strong>{pad(countdown.minutes)}</strong>
                      <span>minutos</span>
                    </div>
                  </div>

                  <span className="locked-gift-countdown-caption">
                    para descubrir tu sorpresa
                  </span>
                </div>
              )}

              {lockedDay.state === 'locked' && !countdown && (
                <div className="locked-gift-arrived">
                  <Sparkles size={18} />
                  <span>
                    ¡Ya llegó el día! Actualiza el calendario para comprobar
                    si tu regalo está disponible.
                  </span>
                </div>
              )}

              <p className="locked-gift-footer">
                Hecho con cariño, especialmente para ti.
                <Heart size={12} fill="currentColor" />
              </p>

              <button
                type="button"
                className="locked-gift-button"
                onClick={() => setLockedDay(null)}
              >
                Esperaré un poquito más <Heart size={15} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}