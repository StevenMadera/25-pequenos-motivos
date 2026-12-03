import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  BookHeart,
  ChevronRight,
  Gift,
  Heart,
  LockKeyhole,
  Sparkles,
  X,
} from 'lucide-react'

import {
  DAY_FOUR_CATEGORIES,
  dayFourReasons,
  type DayFourCategoryId,
  type DayFourReason,
} from '../../../data/dayFourReasons'

import './DayFourExperience.css'

interface DayFourExperienceProps {
  reasons?: DayFourReason[]
}

type ReasonFilter = 'all' | 'favorites' | DayFourCategoryId

interface SavedProgress {
  discoveredIds: string[]
  favoriteIds: string[]
}

const STORAGE_KEY = '25-pequenos-motivos:day-04:reason-jar:v1'

const PAPER_POSITIONS = [
  { x: 8, y: 12, r: -13 }, { x: 27, y: 9, r: 9 }, { x: 48, y: 13, r: -7 },
  { x: 68, y: 10, r: 13 }, { x: 82, y: 15, r: -10 }, { x: 14, y: 27, r: 8 },
  { x: 36, y: 25, r: -12 }, { x: 57, y: 28, r: 11 }, { x: 77, y: 27, r: -5 },
  { x: 5, y: 43, r: 12 }, { x: 25, y: 42, r: -8 }, { x: 47, y: 44, r: 6 },
  { x: 68, y: 43, r: -13 }, { x: 86, y: 45, r: 8 }, { x: 13, y: 58, r: -7 },
  { x: 34, y: 57, r: 12 }, { x: 55, y: 59, r: -10 }, { x: 77, y: 58, r: 7 },
  { x: 4, y: 73, r: 9 }, { x: 24, y: 73, r: -12 }, { x: 45, y: 75, r: 8 },
  { x: 65, y: 73, r: -6 }, { x: 84, y: 75, r: 12 }, { x: 31, y: 87, r: -8 },
  { x: 58, y: 87, r: 10 },
]

const AMBIENT_PARTICLES = Array.from({ length: 18 }, (_, index) => ({
  left: `${(index * 37 + 9) % 100}%`,
  top: `${(index * 53 + 13) % 94}%`,
  delay: `${-((index % 7) * 1.4)}s`,
  duration: `${7 + (index % 5) * 1.7}s`,
  size: `${2 + (index % 3)}px`,
}))

function readProgress(validIds: Set<string>): SavedProgress {
  if (typeof window === 'undefined') {
    return { discoveredIds: [], favoriteIds: [] }
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { discoveredIds: [], favoriteIds: [] }

    const parsed = JSON.parse(raw) as Partial<SavedProgress>
    const discoveredIds = Array.isArray(parsed.discoveredIds)
      ? [...new Set(parsed.discoveredIds.filter(
          (id): id is string => typeof id === 'string' && validIds.has(id),
        ))]
      : []
    const discoveredSet = new Set(discoveredIds)
    const favoriteIds = Array.isArray(parsed.favoriteIds)
      ? [...new Set(parsed.favoriteIds.filter(
          (id): id is string =>
            typeof id === 'string' && validIds.has(id) && discoveredSet.has(id),
        ))]
      : []

    return { discoveredIds, favoriteIds }
  } catch {
    return { discoveredIds: [], favoriteIds: [] }
  }
}

function getCategory(categoryId: DayFourCategoryId) {
  return DAY_FOUR_CATEGORIES.find((category) => category.id === categoryId)
    ?? DAY_FOUR_CATEGORIES[0]
}

export default function DayFourExperience({
  reasons,
}: DayFourExperienceProps) {
  const reasonList = useMemo(
    () => reasons?.length === 25 ? reasons : dayFourReasons,
    [reasons],
  )
  const validReasonIds = useMemo(
    () => new Set(reasonList.map((reason) => reason.id)),
    [reasonList],
  )

  const [discoveredIds, setDiscoveredIds] = useState<string[]>(() =>
    readProgress(validReasonIds).discoveredIds,
  )
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readProgress(validReasonIds).favoriteIds,
  )
  const [selectedReason, setSelectedReason] = useState<DayFourReason | null>(null)
  const [activeView, setActiveView] = useState<'jar' | 'history'>('jar')
  const [filter, setFilter] = useState<ReasonFilter>('all')
  const [isShaking, setIsShaking] = useState(false)
  const [isLidOpen, setIsLidOpen] = useState(false)
  const [showChristmasLetter, setShowChristmasLetter] = useState(false)
  const holdTimer = useRef<number | null>(null)
  const animationTimer = useRef<number | null>(null)

  const discoveredSet = useMemo(() => new Set(discoveredIds), [discoveredIds])
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds])
  const remainingReasons = reasonList.filter((reason) => !discoveredSet.has(reason.id))
  const discoveredReasons = discoveredIds
    .map((id) => reasonList.find((reason) => reason.id === id))
    .filter((reason): reason is DayFourReason => Boolean(reason))

  const visibleHistory = discoveredReasons.filter((reason) => {
    if (filter === 'favorites') return favoriteSet.has(reason.id)
    if (filter === 'all') return true
    return reason.categoryId === filter
  })

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ discoveredIds, favoriteIds }),
    )
  }, [discoveredIds, favoriteIds])

  useEffect(() => () => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current)
    if (animationTimer.current !== null) window.clearTimeout(animationTimer.current)
  }, [])

  const drawReason = () => {
    if (remainingReasons.length === 0 || selectedReason) return

    const nextReason = remainingReasons[
      Math.floor(Math.random() * remainingReasons.length)
    ]

    setIsShaking(true)
    setIsLidOpen(true)
    setDiscoveredIds((current) => [...current, nextReason.id])
    setSelectedReason(nextReason)

    if (animationTimer.current !== null) {
      window.clearTimeout(animationTimer.current)
    }

    animationTimer.current = window.setTimeout(() => {
      setIsShaking(false)
      setIsLidOpen(false)
    }, 950)
  }

  const toggleFavorite = (reasonId: string) => {
    setFavoriteIds((current) =>
      current.includes(reasonId)
        ? current.filter((id) => id !== reasonId)
        : [...current, reasonId],
    )
  }

  const showCategoryHistory = (categoryId: DayFourCategoryId) => {
    setFilter(categoryId)
    setActiveView('history')
  }

  const resetProgress = () => {
    setDiscoveredIds([])
    setFavoriteIds([])
    setSelectedReason(null)
    setShowChristmasLetter(false)
    setActiveView('jar')
    setFilter('all')
    window.localStorage.removeItem(STORAGE_KEY)
  }

  const startTitleHold = () => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current)

    holdTimer.current = window.setTimeout(() => {
      const confirmed = window.confirm(
        '¿Quieres reiniciar el frasquito? Se borrarán las razones descubiertas y las favoritas de este dispositivo.',
      )
      if (confirmed) resetProgress()
      holdTimer.current = null
    }, 3000)
  }

  const cancelTitleHold = () => {
    if (holdTimer.current !== null) {
      window.clearTimeout(holdTimer.current)
      holdTimer.current = null
    }
  }

  const selectedCategory = selectedReason
    ? getCategory(selectedReason.categoryId)
    : null

  return (
    <main className="day-four-experience">
      <div className="day-four-ambient" aria-hidden="true">
        {AMBIENT_PARTICLES.map((particle, index) => (
          <span
            className="day-four-firefly"
            key={index}
            style={{
              left: particle.left,
              top: particle.top,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
              width: particle.size,
              height: particle.size,
            }}
          />
        ))}
      </div>

      <header className="day-four-header">
        <span className="day-four-eyebrow">
          <Sparkles size={13} />
          UN REGALITO HECHO CON CARIÑO
        </span>

        <h1
          id="gift-opening-title"
          onPointerDown={startTitleHold}
          onPointerUp={cancelTitleHold}
          onPointerLeave={cancelTitleHold}
          onPointerCancel={cancelTitleHold}
          onContextMenu={(event) => event.preventDefault()}
        >
          Un frasquito lleno
          <br />
          <em>de razones para quererte</em>
        </h1>

        <p>
          Hay cosas de ti que me encantan, otras que admiro y algunas que
          quizá ni siquiera notas. Guardé 25 de ellas para que las descubras
          poquito a poquito.
        </p>


      </header>

      <section className="day-four-jar-section day-four-hero-jar-section">
        <AnimatePresence mode="wait">
          {activeView === 'jar' ? (
            <motion.div
              key="jar-view"
              className="day-four-jar-view"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
            >
              <div className="day-four-jar-stage">
                <div className="day-four-jar-halo" aria-hidden="true" />

                <div className="day-four-jar-button-scale">
                <motion.button
                  type="button"
                  className={`day-four-jar-button ${isShaking ? 'is-shaking' : ''}`}
                  onClick={drawReason}
                  disabled={remainingReasons.length === 0}
                  aria-label="Agitar el frasco y sacar una razón"
                  animate={
                    isShaking
                      ? { rotate: [0, -2.5, 2.5, -1.5, 1, 0], y: [0, -3, 2, -1, 0] }
                      : { rotate: 0, y: 0 }
                  }
                  transition={{ duration: 0.78, ease: 'easeInOut' }}
                >
                  <motion.div
                    className="day-four-jar-lid"
                    animate={{
                      rotate: isLidOpen ? -18 : 0,
                      y: isLidOpen ? -13 : 0,
                    }}
                    transition={{ type: 'spring', stiffness: 170, damping: 13 }}
                  >
                    <span className="day-four-cork-grain" />
                    <span className="day-four-lid-ribbon" />
                  </motion.div>

                  <div className="day-four-jar-neck">
                    <span />
                    <span />
                  </div>

                  <div className="day-four-jar-glass">
                    <div className="day-four-jar-glass-shine" />
                    <div className="day-four-jar-interior">
                      <AnimatePresence>
                        {remainingReasons.map((reason) => {
                          const originalIndex = reasonList.findIndex(
                            (item) => item.id === reason.id,
                          )
                          const position = PAPER_POSITIONS[originalIndex]
                          const category = getCategory(reason.categoryId)

                          return (
                            <motion.span
                              key={reason.id}
                              className="day-four-paper-roll"
                              style={{
                                left: `${position.x}%`,
                                bottom: `${position.y}%`,
                                backgroundColor: category.color,
                                borderColor: `${category.ink}35`,
                              }}
                              initial={{ opacity: 0, scale: 0.7, rotate: position.r }}
                              animate={{ opacity: 1, scale: 1, rotate: position.r }}
                              exit={{
                                opacity: 0,
                                y: -95,
                                x: 10,
                                rotate: position.r - 16,
                                scale: 0.5,
                                transition: { duration: 0.45 },
                              }}
                              title={category.label}
                            >
                              <span />
                            </motion.span>
                          )
                        })}
                      </AnimatePresence>
                    </div>
                    <div className="day-four-jar-glass-base" />
                    <div className="day-four-jar-heart">♡</div>
                  </div>
                </motion.button>
                </div>

                <div className="day-four-jar-shadow" />
              </div>

              <p className="day-four-jar-caption">
                {remainingReasons.length === 25
                  ? 'Todos estos papelitos guardan algo que quiero decirte.'
                  : remainingReasons.length > 0
                    ? 'Todavía quedan muchas cositas bonitas por descubrir.'
                    : 'Ya encontraste las 25 razones que guardé para ti.'}
              </p>

              <motion.button
                type="button"
                className="day-four-draw-button"
                onClick={drawReason}
                disabled={remainingReasons.length === 0}
                whileHover={{ scale: remainingReasons.length ? 1.025 : 1 }}
                whileTap={{ scale: remainingReasons.length ? 0.97 : 1 }}
              >
                <Sparkles size={17} />
                {remainingReasons.length > 0 ? 'Sacar una razón' : 'Descubriste las 25 razones'}
                {remainingReasons.length > 0 && <ChevronRight size={17} />}
              </motion.button>

              <span className="day-four-small-hint">
                Puedes sacar los papelitos en el orden que quieras.
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="history-view"
              className="day-four-history"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
            >
              <div className="day-four-section-heading">
                <button
                  type="button"
                  className="day-four-text-back"
                  onClick={() => {
                    setActiveView('jar')
                    setFilter('all')
                  }}
                >
                  <ArrowLeft size={15} />
                  Volver al frasco
                </button>
                <span>LO QUE YA DESCUBRISTE</span>
                <h2>Razones para volver a leer</h2>
              </div>

              <div className="day-four-history-filters">
                <button
                  type="button"
                  className={filter === 'all' ? 'active' : ''}
                  onClick={() => setFilter('all')}
                >
                  Todas
                </button>
                <button
                  type="button"
                  className={filter === 'favorites' ? 'active' : ''}
                  onClick={() => setFilter('favorites')}
                >
                  <Heart size={13} /> Favoritas
                </button>
                {DAY_FOUR_CATEGORIES.map((category) => (
                  <button
                    type="button"
                    key={category.id}
                    className={filter === category.id ? 'active' : ''}
                    onClick={() => setFilter(category.id)}
                  >
                    <span style={{ backgroundColor: category.color }} />
                    {category.label}
                  </button>
                ))}
              </div>

              {visibleHistory.length > 0 ? (
                <div className="day-four-history-list">
                  {visibleHistory.map((reason) => {
                    const category = getCategory(reason.categoryId)

                    return (
                      <motion.button
                        type="button"
                        className="day-four-history-card"
                        key={reason.id}
                        style={{
                          backgroundColor: category.color,
                          color: category.ink,
                        }}
                        onClick={() => setSelectedReason(reason)}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <span className="day-four-history-card-category">
                          {category.label}
                        </span>
                        <strong>{reason.title}</strong>
                        <span className="day-four-history-card-bottom">
                          Volver a leer
                          <span>
                            {favoriteSet.has(reason.id) && <Heart size={13} fill="currentColor" />}
                            <ChevronRight size={15} />
                          </span>
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              ) : (
                <div className="day-four-empty-history">
                  <BookHeart size={28} />
                  <strong>
                    {filter === 'favorites'
                      ? 'Todavía no tienes favoritas'
                      : 'Todavía no hay papelitos aquí'}
                  </strong>
                  <p>
                    {filter === 'favorites'
                      ? 'Cuando una razón te guste especialmente, guárdala con el corazoncito.'
                      : 'Vuelve al frasco y descubre una razón de esta categoría.'}
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className="day-four-category-legend" aria-label="Categorías de razones">
        {DAY_FOUR_CATEGORIES.map((category) => {
          const count = discoveredReasons.filter(
            (reason) => reason.categoryId === category.id,
          ).length

          return (
            <button
              type="button"
              className="day-four-category-pill"
              key={category.id}
              style={{
                backgroundColor: category.color,
                color: category.ink,
              }}
              onClick={() => showCategoryHistory(category.id)}
              aria-label={`Ver ${category.label}, ${count} de 5 descubiertas`}
            >
              <span className="day-four-category-dot" />
              <span>{category.label}</span>
              <small>{count}/5</small>
            </button>
          )
        })}
      </section>

        <div className="day-four-progress">
          <div className="day-four-progress-copy">
            <span>Tu frasquito</span>
            <strong>{discoveredIds.length} de 25 razones descubiertas</strong>
          </div>
          <div
            className="day-four-progress-track"
            role="progressbar"
            aria-label="Razones descubiertas"
            aria-valuemin={0}
            aria-valuemax={25}
            aria-valuenow={discoveredIds.length}
          >
            <motion.span
              animate={{ width: `${(discoveredIds.length / 25) * 100}%` }}
              transition={{ type: 'spring', stiffness: 90, damping: 18 }}
            />
          </div>
        </div>

      <nav className="day-four-bottom-nav" aria-label="Navegación del frasquito">
        <button
          type="button"
          className={activeView === 'jar' ? 'active' : ''}
          onClick={() => setActiveView('jar')}
        >
          <Gift size={16} />
          Mi frasquito
        </button>
        <button
          type="button"
          className={activeView === 'history' ? 'active' : ''}
          onClick={() => setActiveView('history')}
        >
          <BookHeart size={16} />
          Razones descubiertas
          <span>{discoveredIds.length}</span>
        </button>
      </nav>

      <button
        type="button"
        className="day-four-christmas-teaser"
        onClick={() => setShowChristmasLetter(true)}
      >
        <span className="day-four-christmas-icon">
          <LockKeyhole size={19} />
        </span>
        <span className="day-four-christmas-copy">
          <small>UNA SORPRESA PARA EL 25 DE DICIEMBRE</small>
          <strong>Hay algo que todavía no puedes abrir...</strong>
          <span>Hay una versión de este regalo que te espera en persona.</span>
        </span>
        <Sparkles size={17} className="day-four-christmas-sparkle" />
      </button>

      <footer className="day-four-footer">
        Hecho pensando en ti, papelito por papelito. <span>♡</span>
      </footer>

      {createPortal((
        <AnimatePresence>
          {selectedReason && selectedCategory && (
          <motion.div
            className="day-four-note-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedReason(null)}
          >
            <motion.article
              className="day-four-open-note"
              style={{
                backgroundColor: selectedCategory.color,
                color: selectedCategory.ink,
              }}
              initial={{ opacity: 0, y: 45, rotate: -3, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, rotate: 2, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="day-four-note-title"
            >
              <div className="day-four-note-topline">
                <span>{selectedCategory.label}</span>
                <button
                  type="button"
                  onClick={() => setSelectedReason(null)}
                  aria-label="Cerrar papelito"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="day-four-note-decoration">✧</div>
              <span className="day-four-note-label">UNA RAZÓN PARA TI</span>
              <h2 id="day-four-note-title">{selectedReason.title}</h2>
              <div className="day-four-note-divider"><span />♡<span /></div>
              <p>{selectedReason.text}</p>

              <motion.button
                type="button"
                className={`day-four-favorite-button ${favoriteSet.has(selectedReason.id) ? 'is-favorite' : ''}`}
                onClick={() => toggleFavorite(selectedReason.id)}
                whileTap={{ scale: 0.88 }}
                aria-pressed={favoriteSet.has(selectedReason.id)}
              >
                <Heart
                  size={18}
                  fill={favoriteSet.has(selectedReason.id) ? 'currentColor' : 'none'}
                />
                {favoriteSet.has(selectedReason.id) ? 'Guardada en favoritas' : 'Guardar como favorita'}
                {favoriteSet.has(selectedReason.id) && <Sparkles size={15} />}
              </motion.button>

              <button
                type="button"
                className="day-four-note-close"
                onClick={() => setSelectedReason(null)}
              >
                Guardar y volver al frasco
                <span>♡</span>
              </button>
              <span className="day-four-note-footer">CON TODO MI CARIÑO</span>
            </motion.article>
          </motion.div>
          )}
        </AnimatePresence>
      ), document.body)}

      {createPortal((
        <AnimatePresence>
          {showChristmasLetter && (
          <motion.div
            className="day-four-note-backdrop day-four-letter-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowChristmasLetter(false)}
          >
            <motion.article
              className="day-four-christmas-letter"
              initial={{ opacity: 0, y: 35, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 190, damping: 22 }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="day-four-letter-title"
            >
              <button
                type="button"
                className="day-four-letter-close"
                onClick={() => setShowChristmasLetter(false)}
                aria-label="Cerrar carta"
              >
                <X size={18} />
              </button>
              <div className="day-four-letter-seal">♡</div>
              <span className="day-four-letter-eyebrow">UNA CARTITA PARA TI</span>
              <h2 id="day-four-letter-title">Hay algo que todavía no puedes abrir...</h2>
              <div className="day-four-letter-divider">✧</div>
              <p>
                Este frasquito tiene una versión que no puedes tocar desde una
                pantalla. Porque estas 25 razones no las quiero dejar solamente
                aquí. También las preparé para que puedas tenerlas contigo,
                sacar un papelito cuando quieras y leerlo cada vez que necesites
                recordar lo especial que eres para mí.
              </p>
              <p>
                El 25 de diciembre podrás reclamar tu frasquito en físico. Sí,
                ese mismo, con sus papelitos, sus colores y cada una de las
                razones que preparé para ti.
              </p>
              <p>
                Esta vez no tendrás que imaginarlo. Podrás tenerlo entre tus
                manos. <span className="day-four-letter-heart">♡</span>
              </p>
              <div className="day-four-letter-date">
                <Gift size={17} />
                25 DE DICIEMBRE · UN REGALO PARA CONSERVAR
              </div>
              <button
                type="button"
                className="day-four-letter-button"
                onClick={() => setShowChristmasLetter(false)}
              >
                Guardar esta sorpresa
                <Heart size={15} />
              </button>
            </motion.article>
          </motion.div>
          )}
        </AnimatePresence>
      ), document.body)}
    </main>
  )
}
