import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Heart, MessageCircle, Send, Sparkles, Star } from 'lucide-react'
import { supabase } from '../../services/supabase'
import { getOrCreateSessionId } from '../../services/session'
import './Day11Feedback.css'

export default function Day11Feedback() {
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const content = message.trim()
    if (!content || submitting) return

    setSubmitting(true)
    setError('')

    try {
      const sessionId = getOrCreateSessionId()
      const { error: sessionError } = await supabase.functions.invoke(
        'track-advent-analytics',
        {
          body: {
            action: 'start',
            sessionId,
            deviceType: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
            browserFamily: 'Navegador',
          },
        },
      )
      if (sessionError) throw sessionError

      const { data, error: submitError } = await supabase.functions.invoke(
        'submit-welcome-response',
        {
          body: {
            sessionId,
            content,
            source: 'day_11',
          },
        },
      )

      if (submitError) throw submitError
      if (!data?.success) {
        throw new Error(data?.error || 'No pudimos guardar tu mensaje.')
      }

      setSubmitted(true)
    } catch (err) {
      console.error('No se pudo enviar la opinión del día 11:', err)
      setError('No se pudo enviar tu mensaje. Inténtalo de nuevo en un momento.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="day11-feedback">
      <motion.div
        className="day11-feedback-stamp"
        initial={{ rotate: -16, scale: 0.65, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 15 }}
      >
        <MessageCircle size={30} strokeWidth={1.7} />
        <Sparkles className="day11-feedback-stamp-sparkle" size={15} />
      </motion.div>

      <motion.span className="day11-feedback-eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
        COMUNICADO OFICIAL · DEPARTAMENTO DE DETALLES
      </motion.span>

      <motion.h2 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        Hoy no hay regalo. 😶
      </motion.h2>

      <motion.p className="day11-feedback-intro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        No es porque me haya quedado sin ideas, sino porque llevo días haciendo estas cositas y sigo sin saber si de verdad te gustan, si te sacan una sonrisa o si solo las ves y sigues como si nada JAJAJA.
      </motion.p>

      <motion.div className="day11-feedback-note" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="day11-feedback-note-icon"><Star size={17} fill="currentColor" /></div>
        <p>
          Aquí uno haciendo de productor, director, diseñador y escritor, y todavía no recibo ni una estrellita.
        </p>
      </motion.div>

      {!submitted ? (
        <motion.form
          className="day11-feedback-request"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <span>MENSAJE PARA EL PRODUCTOR</span>
          <label htmlFor="day11-feedback-message">
            Dime qué piensas de todo esto. ¿Te ha gustado? ¿Qué sientes cuando abres los detalles? ¿Hay algo que quisieras que hiciera diferente?
          </label>
          <textarea
            id="day11-feedback-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Puedes decirme lo que quieras… prometo leerlo todo 👀"
            maxLength={5000}
            rows={5}
            required
            disabled={submitting}
          />
          <div className="day11-feedback-form-footer">
            <small>{message.length}/5000</small>
            <button type="submit" disabled={submitting || !message.trim()}>
              <Send size={15} />
              {submitting ? 'Enviando...' : 'Enviar mi opinión'}
            </button>
          </div>
          {error && <p className="day11-feedback-error" role="alert">{error}</p>}
        </motion.form>
      ) : (
        <motion.div
          className="day11-feedback-success"
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          role="status"
          aria-live="polite"
        >
          <Sparkles size={22} />
          <div>
            <strong>¡Opinión recibida! ❤️</strong>
            <p>Tu mensaje llegó directo al departamento de producción. Ahora sí tengo algo que leer JAJAJA.</p>
          </div>
        </motion.div>
      )}

      <motion.p className="day11-feedback-signature" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
        Atentamente, el equipo de producción (una sola persona). <Heart size={13} fill="currentColor" />
      </motion.p>
    </section>
  )
}
