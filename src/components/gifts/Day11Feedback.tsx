import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, MessageCircle, Sparkles, Star } from 'lucide-react'
import type { TrackedEvent } from '../../services/analytics'
import './Day11Feedback.css'

interface Day11FeedbackProps {
  onTrack: (eventName: TrackedEvent, dayId?: number, metadata?: { interaction?: string }) => void
}

const reactions = [
  {
    id: 'me_encanto',
    label: 'Me encantó ❤️',
    response: '¡POR FIN UNA RESEÑA! El equipo creativo puede respirar tranquilo y continuar con la producción. 😂❤️',
  },
  {
    id: 'si_me_gusto',
    label: 'Sí me gustó, pero soy tímida 🙈',
    response: 'Aceptamos reseñas tímidas. Queda registrado que sí te gustan… aunque toque investigar cada vez. JAJAJA. 🕵️‍♂️',
  },
  {
    id: 'no_digo_nada',
    label: 'Yo sí veo todo, pero no digo nada 🤐',
    response: 'Caso resuelto: la clienta recibe los detalles, los mira, los disfruta en silencio y deja al productor con la intriga. 😂',
  },
] as const

export default function Day11Feedback({ onTrack }: Day11FeedbackProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const chosen = reactions.find((reaction) => reaction.id === selected)

  const chooseReaction = (id: string) => {
    setSelected(id)
    onTrack('day11_feedback', 11, { interaction: id })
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

      <motion.span
        className="day11-feedback-eyebrow"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
      >
        COMUNICADO OFICIAL · DEPARTAMENTO DE DETALLES
      </motion.span>

      <motion.h2
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        Hoy no hay regalo. 😶
      </motion.h2>

      <motion.p
        className="day11-feedback-intro"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        No es porque me haya quedado sin ideas, sino porque llevo días haciendo estas cositas y sigo sin saber si de verdad te gustan, si te sacan una sonrisa o si solo las ves y sigues como si nada JAJAJA.
      </motion.p>

      <motion.div
        className="day11-feedback-note"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="day11-feedback-note-icon"><Star size={17} fill="currentColor" /></div>
        <p>
          Aquí uno haciendo de productor, director, diseñador y escritor, y todavía no recibo ni una estrellita.
        </p>
      </motion.div>

      <motion.div
        className="day11-feedback-request"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <span>ENCUESTA DE SATISFACCIÓN</span>
        <strong>Necesito tu opinión urgente antes de soltar el siguiente.</strong>
        <div className="day11-feedback-options">
          {reactions.map((reaction) => (
            <button
              type="button"
              key={reaction.id}
              className={selected === reaction.id ? 'selected' : ''}
              onClick={() => chooseReaction(reaction.id)}
              aria-pressed={selected === reaction.id}
            >
              {reaction.label}
              {selected === reaction.id && <Heart size={15} fill="currentColor" />}
            </button>
          ))}
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {chosen && (
          <motion.div
            key={chosen.id}
            className="day11-feedback-response"
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            role="status"
            aria-live="polite"
          >
            <Sparkles size={18} />
            <p>{chosen.response}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.p
        className="day11-feedback-signature"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        Atentamente, el equipo de producción (una sola persona). <Heart size={13} fill="currentColor" />
      </motion.p>
    </section>
  )
}
