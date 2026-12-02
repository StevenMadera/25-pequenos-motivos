import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Maximize2,
  Sparkles,
  X,
} from 'lucide-react'

import type {
  AnalyticsMetadata,
  GiftKey,
  TrackedEvent,
} from '../../services/analytics'

interface Props {
  onClose: () => void
  onTrack: (
    eventName: TrackedEvent,
    dayId?: number,
    metadata?: AnalyticsMetadata,
    explicitGiftKey?: GiftKey,
  ) => void
}

const sheets = [
  {
    color: 'rosa',
    name: 'Rosa',
    meaning: 'Ternura',
    image: 'hoja-01-ternura.jpg',
  },
  {
    color: 'rojo',
    name: 'Rojo',
    meaning: 'Amor',
    image: 'hoja-02-amor.jpg',
  },
  {
    color: 'naranja',
    name: 'Naranja',
    meaning: 'Alegría',
    image: 'hoja-03-alegria.jpg',
  },
  {
    color: 'amarillo',
    name: 'Amarillo',
    meaning: 'Luz',
    image: 'hoja-04-luz.jpg',
  },
  {
    color: 'azul',
    name: 'Azul',
    meaning: 'Sueños',
    image: 'hoja-05-suenos.jpg',
  },
  {
    color: 'verde',
    name: 'Verde',
    meaning: 'Esperanza',
    image: 'hoja-06-esperanza.jpg',
  },
] as const

const giftKey: GiftKey = 'day_01'

export default function DayOneExperience({ onClose, onTrack }: Props) {
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [current, setCurrent] = useState(0)
  const [expanded, setExpanded] = useState(false)

  const sheetStartedAt = useRef(0)
  const reduceMotion = useReducedMotion()

  const transition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.4, ease: 'easeOut' as const }

  const track = (event: TrackedEvent, metadata: AnalyticsMetadata = {}) => {
    onTrack(event, 1, metadata, giftKey)
  }

  const openSheet = (index: number) => {
    setCurrent(index)
    setExpanded(false)
    sheetStartedAt.current = performance.now()

    track('day1_sheet_open', {
      sheetNumber: index + 1,
    })
  }

  const begin = () => {
    track('day1_intro_start')
    setStarted(true)
    openSheet(0)
  }

  const next = () => {
    const durationSeconds = Math.max(
      0,
      Math.round((performance.now() - sheetStartedAt.current) / 1000),
    )

    track('day1_sheet_complete', {
      sheetNumber: current + 1,
      durationSeconds,
    })

    if (current === sheets.length - 1) {
      track('day1_read_complete', {
        sheetNumber: sheets.length,
        durationSeconds,
      })

      setFinished(true)
    } else {
      openSheet(current + 1)
    }
  }

  const previous = () => {
    if (current === 0) return

    const durationSeconds = Math.max(
      0,
      Math.round((performance.now() - sheetStartedAt.current) / 1000),
    )

    track('day1_sheet_previous', {
      sheetNumber: current + 1,
      durationSeconds,
    })

    openSheet(current - 1)
  }

  const sheet = sheets[current]
  const imageSrc =
    `${import.meta.env.BASE_URL}assets/gifts/day-one/${sheet.image}`

  return (
    <section className="day-one-experience" aria-live="polite">
      <AnimatePresence mode="wait">
        {!started && !finished && (
          <motion.div
            key="intro"
            className="day-one-intro"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={transition}
          >
            <motion.div
              className="day-one-main-heart"
              animate={reduceMotion ? undefined : { scale: [1, 1.07, 1] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            >
              <Heart size={34} fill="currentColor" />
            </motion.div>

            <span className="day-one-eyebrow">
              DÍA UNO · UN REGALO HECHO A MANO
            </span>

            <h2 id="gift-opening-title">
              Seis hojitas, un pedacito de mí
            </h2>

            <p>
              Hay sentimientos que no quería dejar solamente en una pantalla.
              Por eso hoy quise volver al papel: tomar un lápiz y unos
              marcadores, como me ha gustado hacerlo siempre para ti, y
              escribirte algo que puedas guardar.
            </p>

            <p className="day-one-instruction">
              Tu regalo está en seis hojitas de colores. Tenlas cerca y léelas
              despacito, sin afán. Cada una tiene algo que quiero compartir
              contigo.
            </p>

            <button className="day-one-primary-button" onClick={begin}>
              Abrir mis seis colores <Sparkles size={17} />
            </button>
          </motion.div>
        )}

        {started && !finished && (
          <motion.div
            key={`sheet-${current}`}
            className={`day-one-letter-stage day-one-letter-${sheet.color}`}
            initial={{ opacity: 0, x: 24, rotate: 0.6 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={{ opacity: 0, x: -24, rotate: -0.6 }}
            transition={transition}
          >
            <div className="day-one-letter-topline">
              <span>UNA CARTA PARA TI</span>
              <span>
                {String(current + 1).padStart(2, '0')} / 06
                <Heart size={13} fill="currentColor" />
              </span>
            </div>

            <div className="day-one-letter-heading">
              <span>{sheet.name}</span>
              <h2 id="gift-opening-title">{sheet.meaning}</h2>
            </div>

            <button
              type="button"
              className="day-one-letter-image-button"
              onClick={() => setExpanded(true)}
              aria-label={`Ampliar la carta ${sheet.meaning}`}
            >
              <span className="day-one-letter-paperclip" aria-hidden="true" />
              <img
                className="day-one-letter-image"
                src={imageSrc}
                alt={`Carta escrita a mano: ${sheet.name}, ${sheet.meaning}`}
              />
              <span className="day-one-letter-expand">
                <Maximize2 size={15} />
                Toca para leer más grande
              </span>
            </button>

            <div className="day-one-letter-progress">
              <div className="day-one-letter-progress-track">
                <motion.div
                  className="day-one-letter-progress-fill"
                  initial={false}
                  animate={{ width: `${((current + 1) / sheets.length) * 100}%` }}
                  transition={transition}
                />
              </div>
              <span>Hoja {current + 1} de 6</span>
            </div>

            <div className="day-one-navigation">
              <button
                className="day-one-secondary-button"
                onClick={previous}
                disabled={current === 0}
              >
                <ArrowLeft size={16} />
                Anterior
              </button>

              <button className="day-one-primary-button" onClick={next}>
                {current === sheets.length - 1
                  ? 'Terminé de leer'
                  : 'Siguiente'}
                <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>
        )}

        {finished && (
          <motion.div
            key="finished"
            className="day-one-finished"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transition}
          >
            <div className="day-one-main-heart">
              <Heart size={34} fill="currentColor" />
            </div>

            <span className="day-one-eyebrow">
              SEIS COLORES, UN SOLO CARIÑO
            </span>

            <h2 id="gift-opening-title">
              Eso era lo que quería regalarte hoy.
            </h2>

            <p>
              Ojalá puedas guardar tus hojitas y volver a ellas cuando quieras.
              Cada una fue escrita a mano y pensada para ti.
            </p>

            <p className="day-one-final-note">
              Hoy no tienes que hacer nada más que dejarte querer. ❤️
            </p>

            <button className="day-one-primary-button" onClick={onClose}>
              Volver a mis regalos <Heart size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {expanded && started && !finished && (
          <motion.div
            className="day-one-letter-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`Carta ${sheet.meaning} ampliada`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpanded(false)}
          >
            <motion.div
              className="day-one-letter-lightbox-content"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={transition}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="day-one-letter-lightbox-close"
                onClick={() => setExpanded(false)}
                aria-label="Cerrar carta ampliada"
              >
                <X size={22} />
              </button>

              <span className="day-one-letter-paperclip" aria-hidden="true" />

              <img
                src={imageSrc}
                alt={`Carta ${sheet.meaning} ampliada`}
              />
              <span>{sheet.name} · {sheet.meaning}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}