
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
} from 'react'

import { motion } from 'framer-motion'

import { Sparkles, RefreshCw } from 'lucide-react'

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import useAnalytics from './hooks/useAnalytics'

import GiftCollection from './components/gifts/GiftCollection'
import GiftOpening from './components/gifts/GiftOpening'
import TrapGiftModal from './components/gifts/TrapGiftModal'

import { getAdventCalendar } from './services/advent'
import type { PublicAdventDay } from './types/advent'

const AdminLoginPage = lazy(
  () => import('./pages/admin/AdminLoginPage'),
)

const AdminDashboard = lazy(
  () => import('./pages/admin/AdminDashboard'),
)

const AdminGuard = lazy(
  () => import('./components/common/AdminGuard'),
)

const AdminCalendarPage = lazy(
  () => import('./pages/admin/AdminCalendarPage'),
)

const DayThirteenAdminPage = lazy(() => import('./pages/admin/DayThirteenAdminPage'))

const DayEightAdminPage = lazy(() => import('./pages/admin/DayEightAdminPage'))

const AdminCouponsPage = lazy(
  () => import('./pages/admin/AdminCouponsPage'),
)

function PublicApp() {
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [showTrap, setShowTrap] = useState(false)

  const [days, setDays] = useState<PublicAdventDay[]>([])
  const [serverDate, setServerDate] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { track } = useAnalytics()

  const loadCalendar = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await getAdventCalendar()

      // Los días 21 y 25 son experiencias locales; no dependen de publicarse en Supabase.
      // El Día 21 conserva su habilitación local; el Día 25 se abre al llegar su fecha en Bogotá.
      setDays(response.days.map((day) =>
        day.id === 21 && day.state === 'pending'
          ? { ...day, state: 'available' as const }
          : day.id === 25 && day.state === 'pending' && new Date(`${day.unlockDate}T00:00:00-05:00`).getTime() <= Date.now()
            ? { ...day, state: 'available' as const }
            : day,
      ))
      setServerDate(response.serverDate)
    } catch (err) {
      console.error('Error cargando calendario:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible cargar el calendario.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadCalendar()
  }, [loadCalendar])

  const selectedGift =
    days.find((day) => day.id === selectedDay) ?? null

  const firstDay = days.find((day) => day.id === 1) ?? null

  const availableCount = days.filter(
    (day) => day.state === 'available',
  ).length

  const handleSelectDay = (dayId: number) => {
    const selected = days.find((day) => day.id === dayId)

    const isLocalPreview = import.meta.env.DEV && [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25].includes(dayId)

    if (selected?.state !== 'available' && !isLocalPreview) {
      return
    }

    setSelectedDay(dayId)
  }

  // La trampa solo puede activarse mientras el día 1 esté bloqueado.
const handleTrapSelect = () => {
  if (firstDay?.state !== 'locked' || showTrap) {
    return
  }

  track('trap_open', 1)
  setShowTrap(true)
}

  useEffect(() => {
    track('calendar_view')
  }, [track])

  useEffect(() => {
    if (
      selectedGift &&
      !(import.meta.env.DEV && [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].includes(selectedGift.id))
    ) {
      track('gift_open', selectedGift.id)
    }
  }, [selectedGift, track])

  return (
    <>
      <motion.main
            key="calendar"
            className="calendar-page"
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -25 }}
            transition={{ duration: 0.45 }}
          >
            <header className="calendar-header">

              <span className="calendar-header-label">
                DICIEMBRE · 2026
              </span>
            </header>

            <section className="calendar-intro">
              <span className="calendar-small-label">
                <Sparkles size={13} />
                UNA SORPRESA CADA DÍA
              </span>

              <h1>
                25 pequeños motivos
                <br />
                <span>para sonreír</span>
              </h1>

              <p>
                Cada día guarda un pequeño detalle.
                Algunos recuerdos, algunas palabras y
                muchas razones para sonreír.
              </p>
            </section>

            <section className="calendar-progress">
              <div>
                <span>Tu colección de diciembre</span>
                <strong>{availableCount} de 25 regalos</strong>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${(availableCount / 25) * 100}%`,
                  }}
                />
              </div>

              <small>
                {serverDate
                  ? 'Calendario sincronizado.'
                  : 'Conectando con el calendario...'}
              </small>
            </section>

            <section className="calendar-gifts-section">
              {loading ? (
                <div className="calendar-loading">
                  <div className="admin-loading-spinner" />
                  <p>Preparando tus pequeños motivos...</p>
                </div>
              ) : error ? (
                <div className="calendar-error">
                  <p>No pudimos cargar el calendario.</p>
                  <small>{error}</small>

                  <button
                    type="button"
                    onClick={() => void loadCalendar()}
                  >
                    <RefreshCw size={15} />
                    Intentar nuevamente
                  </button>
                </div>
              ) : (
                <GiftCollection
                  days={days}
                  onSelect={handleSelectDay}
                  onTrapSelect={handleTrapSelect}
                  previewDayTwo={import.meta.env.DEV}
                  previewDayFour={import.meta.env.DEV}
                  previewDayFive={import.meta.env.DEV}
                  previewDaySix={import.meta.env.DEV}
                  previewDaySeven={import.meta.env.DEV}
                  previewDayEight={import.meta.env.DEV}
                  previewDayNine={import.meta.env.DEV}
                  previewDayTen={import.meta.env.DEV}
                  previewDayEleven={import.meta.env.DEV}
                  previewDayTwelve={import.meta.env.DEV}
                  previewDayThirteen={import.meta.env.DEV}
                  previewDayFourteen={import.meta.env.DEV}
                  previewDayFifteen={import.meta.env.DEV}
                  previewDaySixteen={import.meta.env.DEV}
                  previewDaySeventeen={import.meta.env.DEV}
                  previewDayEighteen={import.meta.env.DEV}
                  previewDayNineteen={import.meta.env.DEV}
                  previewDayTwenty={import.meta.env.DEV}
                  previewDayTwentyOne={import.meta.env.DEV}
                  previewDayTwentyThree={import.meta.env.DEV}
                  previewDayTwentyFour={import.meta.env.DEV}
                  previewDayTwentyFive={import.meta.env.DEV}
                />
              )}
            </section>

            <footer className="calendar-footer">
              <div className="calendar-footer-heart">
                <span>♡</span>
              </div>

              <p>
                Un detalle preparado especialmente para ti.
              </p>
            </footer>
      </motion.main>

      <GiftOpening
        day={selectedGift}
        onTrack={track}
        previewMode={import.meta.env.DEV && [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25].includes(selectedGift?.id ?? -1)}
        onClose={() => {
          if (selectedGift) {
            track('gift_close', selectedGift.id)
          }

          setSelectedDay(null)
        }}
      />

      {showTrap && firstDay?.state === 'locked' && (
        <TrapGiftModal
          unlockDate={firstDay.unlockDate}
          onTrack={track}
          onClose={() => setShowTrap(false)}
        />
      )}
    </>
  )
}

export default function App() {
  useEffect(() => {
    try {
      const savedUrl = localStorage.getItem('adviento_dia13_bg_ia')
      if (!savedUrl) return
      const image = new Image()
      image.onload = () => {
        document.body.style.backgroundImage = `url("${savedUrl}")`
        document.body.style.backgroundSize = 'cover'
        document.body.style.backgroundPosition = 'center'
        document.body.style.backgroundAttachment = 'fixed'
        document.body.style.backgroundRepeat = 'no-repeat'
        localStorage.setItem('adviento_dia13_bg_ia_applied', savedUrl)
      }
      image.onerror = () => {
        localStorage.removeItem('adviento_dia13_bg_ia')
        localStorage.removeItem('adviento_dia13_bg_ia_applied')
        document.body.style.backgroundImage = ''
      }
      image.src = savedUrl
    } catch {
      // El calendario conserva su fondo original si el almacenamiento no está disponible.
    }
  }, [])

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<PublicApp />} />

        <Route
          path="/admin"
          element={
            <Suspense
              fallback={
                <div className="admin-loading">
                  <div className="admin-loading-spinner" />
                  <span>Cargando administración...</span>
                </div>
              }
            >
              <AdminLoginPage />
            </Suspense>
          }
        />

        <Route
          element={
            <Suspense
              fallback={
                <div className="admin-loading">
                  <div className="admin-loading-spinner" />
                  <span>Verificando acceso...</span>
                </div>
              }
            >
              <AdminGuard />
            </Suspense>
          }
        >
          <Route
            path="/admin/dashboard"
            element={
              <Suspense
                fallback={
                  <div className="admin-loading">
                    <div className="admin-loading-spinner" />
                    <span>Cargando dashboard...</span>
                  </div>
                }
              >
                <AdminDashboard />
              </Suspense>
            }
          />

          <Route
            path="/admin/calendar"
            element={
              <Suspense
                fallback={
                  <div className="admin-loading">
                    <div className="admin-loading-spinner" />
                    <span>Cargando calendario...</span>
                  </div>
                }
              >
                <AdminCalendarPage />
              </Suspense>
            }
          />
          <Route path="/admin/day-13" element={<Suspense fallback={<div className="admin-loading"><div className="admin-loading-spinner" /><span>Cargando fotomatón...</span></div>}><DayThirteenAdminPage /></Suspense>} />
          <Route path="/admin/day-08" element={<Suspense fallback={<div className="admin-loading"><div className="admin-loading-spinner" /><span>Cargando recuerdo...</span></div>}><DayEightAdminPage /></Suspense>} />
          <Route
            path="/admin/coupons"
            element={
              <Suspense
                fallback={
                  <div className="admin-loading">
                    <div className="admin-loading-spinner" />
                    <span>Cargando cupones...</span>
                  </div>
                }
              >
                <AdminCouponsPage />
              </Suspense>
            }
          />
        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}
