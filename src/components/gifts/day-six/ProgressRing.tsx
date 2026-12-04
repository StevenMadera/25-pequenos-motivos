import { motion } from 'framer-motion'
import { Leaf } from 'lucide-react'

interface ProgressRingProps {
  read: number
  total: number
  progress: number
}

export default function ProgressRing({ read, total, progress }: ProgressRingProps) {
  const radius = 21
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - Math.max(0, Math.min(1, progress)))
  return (
    <div className="day-six-progress-ring" role="status" aria-label={`${read} de ${total} recuerdos abiertos. Progreso total ${Math.round(progress * 100)} por ciento.`}>
      <svg viewBox="0 0 52 52" aria-hidden="true">
        <circle className="day-six-progress-ring-track" cx="26" cy="26" r={radius} />
        <motion.circle
          className="day-six-progress-ring-value"
          cx="26" cy="26" r={radius}
          strokeDasharray={circumference}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        />
      </svg>
      <Leaf size={15} className="day-six-progress-ring-leaf" aria-hidden="true" />
      <span>{read}/{total}</span>
    </div>
  )
}
