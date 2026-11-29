import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Check,
  Heart,
  LockKeyhole,
  MailOpen,
  Send,
  Sparkles,
} from 'lucide-react'

import { welcomeLetter } from '../content/welcome-letter'
import { submitWelcomeResponse } from '../services/welcome'
import type {
  AnalyticsMetadata,
  TrackedEvent,
} from '../services/analytics'

interface WelcomePageProps {
  onStart: () => void
  onTrack: (
    eventName: TrackedEvent,
    dayId?: number,
    metadata?: AnalyticsMetadata,
  ) => void
}

type WelcomeStage = 'envelope' | 'letter' | 'response' | 'sent'

export default function WelcomePage({
  onStart,
  onTrack,
}: WelcomePageProps) {
  const [stage, setStage] = useState<WelcomeStage>('envelope')
  const [response, setResponse] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [responseSent, setResponseSent] = useState(false)

  const startedAt = useRef(Date.now())
  const responseStarted = useRef(false)
  const readCompleted = useRef(false)
  const continued = useRef(false)

  useEffect(() => {
    return () => {
      if (!continued.current) {
        onTrack('welcome_exit', undefined, {
          durationSeconds: Math.floor(
            (Date.now() - startedAt.current) / 1000,
          ),
        })
      }
    }
  }, [onTrack])

  const openEnvelope = () => {
    onTrack('welcome_envelope_open')
    onTrack('welcome_read_start')
    setStage('letter')
  }

  const finishReading = () => {
    if (!readCompleted.current) {
      readCompleted.current = true
      onTrack('welcome_read_complete')
    }

    setStage('response')
  }

  const handleResponseChange = (value: string) => {
    if (!responseStarted.current && value.length > 0) {
      responseStarted.current = true
      onTrack('welcome_response_start')
    }

    setResponse(value)
    setError('')
  }

  const handleSubmit = async () => {
    if (!response.trim() || sending || responseSent) return

    setSending(true)
    setError('')

    try {
      await submitWelcomeResponse(response)

      setResponseSent(true)
      onTrack('welcome_response_submit')
      setStage('sent')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible enviar tu mensaje.',
      )
    } finally {
      setSending(false)
    }
  }

  const continueToCalendar = () => {
    continued.current = true
    onTrack('welcome_continue')
    onStart()
  }

  return (
    <main className="welcome-page welcome-day-zero">
      <div className="welcome-background">
        <div className="background-glow glow-one" />
        <div className="background-glow glow-two" />

        {Array.from({ length: 18 }).map((_, index) => (
          <motion.div
            key={index}
            className="floating-particle"
            initial={{ opacity: 0, y: 20 }}
            animate={{
              opacity: [0.15, 0.7, 0.15],
              y: [-10, -70, -10],
              x: [0, index % 2 === 0 ? 15 : -15, 0],
            }}
            transition={{
              duration: 5 + (index % 4),
              repeat: Infinity,
              delay: index * 0.3,
              ease: 'easeInOut',
            }}
            style={{
              left: `${(index * 37 + 11) % 100}%`,
              top: `${(index * 23 + 9) % 100}%`,
            }}
          >
            {index % 3 === 0 ? '✧' : '·'}
          </motion.div>
        ))}
      </div>

      <section className="welcome-content welcome-day-zero-content">
        <motion.div
          className="welcome-eyebrow"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Sparkles size={14} />
          <span>UNA PEQUEÑA SORPRESA PARA TI</span>
          <Sparkles size={14} />
        </motion.div>

        <AnimatePresence mode="wait">
          {stage === 'envelope' && (
            <motion.div
              key="envelope"
              className="day-zero-panel"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
            >
              <div className="day-zero-kicker">UN DETALLE ANTES DE DICIEMBRE</div>

              <h1 className="day-zero-title">
                Antes de empezar,
                <br />
                <span>hay algo para ti.</span>
              </h1>

              <p className="day-zero-description">
                No quería que diciembre comenzara sin antes
                dejarte unas palabras. Preparé algo que
                me gustaría que leyeras con calma.
              </p>

              <motion.button
                type="button"
                className="day-zero-envelope-button"
                onClick={openEnvelope}
                whileHover={{ y: -7, scale: 1.025 }}
                whileTap={{ scale: 0.97 }}
                aria-label="Abrir la carta"
              >
                <div className="day-zero-envelope">
                  <div className="envelope-back" />
                  <div className="envelope-paper">
                    <MailOpen size={27} />
                    <span>Para Paula</span>
                  </div>
                  <div className="envelope-flap" />
                  <div className="envelope-front" />
                  <div className="envelope-seal">
                    <Heart size={22} fill="currentColor" />
                  </div>
                </div>
                <span className="envelope-hint">
                  Toca el sobre para descubrir tu carta
                </span>
              </motion.button>

              <div className="day-zero-private-note">
                <LockKeyhole size={13} />
                <span>Un pequeño espacio hecho solo para ti</span>
              </div>
            </motion.div>
          )}

          {stage === 'letter' && (
            <motion.div
              key="letter"
              className="day-zero-panel day-zero-letter-panel"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
            >
              <div className="day-zero-letter-top">
                <span>UNA CARTA PARA TI</span>
                <Heart size={17} />
              </div>

              <article className="day-zero-letter">

                {welcomeLetter.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}


              </article>

              <button
                type="button"
                className="day-zero-primary-button"
                onClick={finishReading}
              >
                Terminé de leer
                <ArrowRight size={17} />
              </button>
            </motion.div>
          )}

          {stage === 'response' && (
            <motion.div
              key="response"
              className="day-zero-panel day-zero-response-panel"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
            >
              <div className="day-zero-response-icon">
                <Heart size={25} />
              </div>

              <div className="day-zero-kicker">AHORA TE TOCA A TI</div>

              <h1 className="day-zero-title">
                Quiero leerte
                <br />
                <span>también a ti.</span>
              </h1>

              <p className="day-zero-description">
                No tienes que esperar hasta el 1 de diciembre para
                escribirme. Puedes hacerlo en cualquier momento,
                a cualquier hora, incluso si todavía no se ha
                desbloqueado ningún regalito. No importa si quieres
                contarme algo, decirme cómo estás o simplemente
                dejarme un «hola». No tiene que ser algo especial
                ni un mensaje largo; siempre me va a alegrar saber
                de ti. ❤️
              </p>

              <label className="day-zero-textarea-label" htmlFor="welcome-response">
                Tu mensaje
              </label>

              <textarea
                id="welcome-response"
                className="day-zero-textarea"
                value={response}
                onChange={(event) => handleResponseChange(event.target.value)}
                placeholder="Quiero decirte algo..."
                maxLength={5000}
                rows={7}
                disabled={sending || responseSent}
              />

              <div className="day-zero-character-count">
                {response.length}/5000
              </div>

              {error && (
                <p className="day-zero-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="button"
                className="day-zero-primary-button"
                onClick={() => void handleSubmit()}
                disabled={!response.trim() || sending || responseSent}
              >
                {sending ? (
                  'Enviando...'
                ) : (
                  <>
                    Enviar mi mensaje
                    <Send size={16} />
                  </>
                )}
              </button>

              <button
                type="button"
                className="day-zero-text-button"
                onClick={continueToCalendar}
                disabled={sending}
              >
                Prefiero continuar sin responder
              </button>
            </motion.div>
          )}

          {stage === 'sent' && (
            <motion.div
              key="sent"
              className="day-zero-panel day-zero-sent-panel"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="day-zero-success-icon">
                <Check size={30} />
              </div>

              <div className="day-zero-kicker">MENSAJE GUARDADO</div>

              <h1 className="day-zero-title">
                Gracias por
                <br />
                <span>compartirlo conmigo.</span>
              </h1>

              <p className="day-zero-description">
                Tu mensaje quedó guardado. Lo leeré con mucho cariño.
              </p>

              <button
                type="button"
                className="day-zero-primary-button"
                onClick={continueToCalendar}
              >
                Descubrir mi diciembre
                <ArrowRight size={17} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="welcome-footer day-zero-footer">
          <Heart size={11} fill="currentColor" />
          Hecho especialmente para ti
        </p>
      </section>
    </main>
  )
}
