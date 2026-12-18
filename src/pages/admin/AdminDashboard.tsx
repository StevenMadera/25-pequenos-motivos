import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  CalendarDays,
  Camera,
  Clock3,
  Eye,
  Gift,
  LogOut,
  MailOpen,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
  Users,
  Globe,
  FileEdit,
  Ticket,
} from 'lucide-react'

import { supabase } from '../../services/supabase'

interface DashboardStats {
  totalDays: number
  publishedDays: number
  totalSessions: number
  pageViews: number
  calendarViews: number
  giftOpens: number
  averageSeconds: number
  activeSessions: number
}

interface SessionRecord {
  session_id: string
  started_at: string
  last_seen_at: string
  ended_at: string | null
  active_seconds: number
  device_type: string | null
  browser_family: string | null
}

interface EventRecord {
  occurred_at: string
  event_name: string
  day_id: number | null
}

interface TrapEventRecord {
  id: string
  session_id: string
  occurred_at: string
  event_name: string
  metadata: {
    interaction?: string | null
    attemptNumber?: number | null
    durationSeconds?: number | null
  } | null
}

interface ExperienceEventRecord {
  id: string
  session_id: string
  occurred_at: string
  event_name: string
  day_id: number | null
  gift_key: string | null
  metadata: {
    interaction?: string | null
    durationSeconds?: number | null
    attemptNumber?: number | null
  } | null
}

interface WelcomeResponseRecord {
  id: string
  session_id: string
  content: string
  created_at: string
  source?: string
}

interface DailyActivity {
  date: string
  label: string
  visits: number
}

const TIMEZONE = 'America/Bogota'

function getLocalDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  )

  return `${values.year}-${values.month}-${values.day}`
}

function getLastSevenDays(): DailyActivity[] {
  const today = new Date()
  const days: DailyActivity[] = []

  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date(today)
    date.setDate(date.getDate() - offset)

    const dateKey = getLocalDate(date)

    const label = new Intl.DateTimeFormat('es-CO', {
      timeZone: TIMEZONE,
      weekday: 'short',
    })
      .format(date)
      .replace('.', '')

    days.push({
      date: dateKey,
      label: label.charAt(0).toUpperCase() + label.slice(1),
      visits: 0,
    })
  }

  return days
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '0 min'
  }

  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  if (minutes < 1) {
    return `${remainingSeconds} s`
  }

  if (minutes < 60) {
    return `${minutes} min`
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  return remainingMinutes > 0
    ? `${hours} h ${remainingMinutes} min`
    : `${hours} h`
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: TIMEZONE,
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function getDeviceLabel(device: string | null): string {
  switch ((device || '').toLowerCase()) {
    case 'mobile':
      return 'Móvil'
    case 'tablet':
      return 'Tableta'
    case 'desktop':
      return 'Computador'
    default:
      return 'No identificado'
  }
}

function getDeviceIcon(device: string | null) {
  switch ((device || '').toLowerCase()) {
    case 'mobile':
      return Smartphone
    case 'tablet':
      return Tablet
    default:
      return Monitor
  }
}

export default function AdminDashboard() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [stats, setStats] = useState<DashboardStats>({
    totalDays: 0,
    publishedDays: 0,
    totalSessions: 0,
    pageViews: 0,
    calendarViews: 0,
    giftOpens: 0,
    averageSeconds: 0,
    activeSessions: 0,
  })

  const [sessions, setSessions] = useState<SessionRecord[]>([])
  const [trapEvents, setTrapEvents] = useState<TrapEventRecord[]>([])
  const [experienceEvents, setExperienceEvents] = useState<ExperienceEventRecord[]>([])
  const [welcomeResponses, setWelcomeResponses] = useState<WelcomeResponseRecord[]>([])
  const [day11Responses, setDay11Responses] = useState<WelcomeResponseRecord[]>([])
  const [dailyActivity, setDailyActivity] = useState<DailyActivity[]>(
    getLastSevenDays(),
  )
  const [devices, setDevices] = useState<Record<string, number>>({})
  const [browsers, setBrowsers] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const loadDashboard = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError) throw userError

      setEmail(user?.email ?? '')

      const [
        daysResult,
        publishedResult,
        sessionsCountResult,
        pageViewsResult,
        calendarViewsResult,
        giftOpensResult,
        sessionsResult,
        eventsResult,
        trapEventsResult,
        experienceEventsResult,
        welcomeResponsesResult,
      ] = await Promise.all([
        supabase
          .from('advent_days')
          .select('id', { count: 'exact', head: true }),

        supabase
          .from('advent_days')
          .select('id', { count: 'exact', head: true })
          .eq('is_published', true),

        supabase
          .from('visitor_sessions')
          .select('session_id', { count: 'exact', head: true }),

        supabase
          .from('analytics_events')
          .select('id', { count: 'exact', head: true })
          .eq('event_name', 'page_view'),

        supabase
          .from('analytics_events')
          .select('id', { count: 'exact', head: true })
          .eq('event_name', 'calendar_view'),

        supabase
          .from('analytics_events')
          .select('id', { count: 'exact', head: true })
          .eq('event_name', 'gift_open'),

        supabase
          .from('visitor_sessions')
          .select(
            'session_id, started_at, last_seen_at, ended_at, active_seconds, device_type, browser_family',
          )
          .order('started_at', { ascending: false })
          .limit(500),

        supabase
          .from('analytics_events')
          .select('occurred_at, event_name, day_id')
          .eq('event_name', 'page_view')
          .order('occurred_at', { ascending: false })
          .limit(5000),

          supabase
  .from('analytics_events')
  .select('id, session_id, occurred_at, event_name, metadata')
  .in('event_name', [
    'trap_open',
    'trap_wait_click',
    'trap_escape_attempt',
    'trap_escape_hover',
    'trap_video_play',
    'trap_sound_enabled',
    'trap_sound_muted',
    'trap_close',
  ])
  .order('occurred_at', { ascending: false })
  .limit(5000),

        supabase
          .from('analytics_events')
          .select('id, session_id, occurred_at, event_name, day_id, gift_key, metadata')
          .not('gift_key', 'is', null)
          .order('occurred_at', { ascending: false })
          .limit(5000),

        supabase
          .from('welcome_responses')
          .select('id, session_id, content, created_at, source')
          .order('created_at', { ascending: false })
          .limit(1000),
      ])

      const results = [
        daysResult,
        publishedResult,
        sessionsCountResult,
        pageViewsResult,
        calendarViewsResult,
        giftOpensResult,
        sessionsResult,
        eventsResult,
        trapEventsResult,
        experienceEventsResult,
        welcomeResponsesResult,
      ]


      const failedResult = results.find((result) => result.error)

      if (failedResult?.error) {
        throw failedResult.error
      }

      const sessionRows = (sessionsResult.data ?? []) as SessionRecord[]
      const trapRows = (trapEventsResult.data ?? []) as TrapEventRecord[]

      setTrapEvents(trapRows)
      setExperienceEvents(
        (experienceEventsResult.data ?? []) as ExperienceEventRecord[],
      )
      const responseRows = (welcomeResponsesResult.data ?? []) as WelcomeResponseRecord[]
      setWelcomeResponses(responseRows.filter((response) => response.source !== 'day_11'))
      setDay11Responses(responseRows.filter((response) => response.source === 'day_11'))
      const eventRows = (eventsResult.data ?? []) as EventRecord[]

      const totalActiveSeconds = sessionRows.reduce(
        (total, session) => total + (session.active_seconds || 0),
        0,
      )

      const averageSeconds = sessionRows.length > 0
        ? Math.round(totalActiveSeconds / sessionRows.length)
        : 0

      const now = Date.now()

      const activeSessions = sessionRows.filter((session) => {
        if (session.ended_at) return false

        const lastSeen = new Date(session.last_seen_at).getTime()

        return now - lastSeen <= 2 * 60 * 1000
      }).length

      setStats({
        totalDays: daysResult.count ?? 0,
        publishedDays: publishedResult.count ?? 0,
        totalSessions: sessionsCountResult.count ?? 0,
        pageViews: pageViewsResult.count ?? 0,
        calendarViews: calendarViewsResult.count ?? 0,
        giftOpens: giftOpensResult.count ?? 0,
        averageSeconds,
        activeSessions,
      })

      setSessions(sessionRows)

      const activity = getLastSevenDays()

      for (const event of eventRows) {
        const eventDate = getLocalDate(new Date(event.occurred_at))
        const matchingDay = activity.find(
          (day) => day.date === eventDate,
        )

        if (matchingDay) {
          matchingDay.visits += 1
        }
      }

      setDailyActivity(activity)

      const deviceCounts: Record<string, number> = {}
      const browserCounts: Record<string, number> = {}

      for (const session of sessionRows) {
        const device = getDeviceLabel(session.device_type)
        const browser = session.browser_family || 'No identificado'

        deviceCounts[device] = (deviceCounts[device] || 0) + 1
        browserCounts[browser] = (browserCounts[browser] || 0) + 1
      }

      setDevices(deviceCounts)
      setBrowsers(browserCounts)
      setLastUpdated(new Date())
    } catch (err) {
      console.error('Error cargando dashboard:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible cargar los datos del panel.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/admin', { replace: true })
  }

  const maxVisits = Math.max(
    1,
    ...dailyActivity.map((day) => day.visits),
  )

  const deviceTotal = Object.values(devices).reduce(
    (total, value) => total + value,
    0,
  )
  // =========================================
// ANALÍTICA DE LA SORPRESA DEL DÍA 1
// =========================================

const getTrapCount = (eventName: string) =>
  trapEvents.filter(
    (event) => event.event_name === eventName,
  ).length

const trapOpens = getTrapCount('trap_open')
const trapCloses = getTrapCount('trap_close')
const trapWaits = getTrapCount('trap_wait_click')
const trapAttempts = getTrapCount('trap_escape_attempt')
const trapHovers = getTrapCount('trap_escape_hover')
const trapVideoPlays = getTrapCount('trap_video_play')
const trapSoundEnabled = getTrapCount('trap_sound_enabled')
const trapSoundMuted = getTrapCount('trap_sound_muted')

// Promedio de permanencia en la sorpresa.
const trapDurations = trapEvents
  .filter((event) => event.event_name === 'trap_close')
  .map((event) => event.metadata?.durationSeconds)
  .filter(
    (value): value is number =>
      typeof value === 'number' && Number.isFinite(value),
  )

const averageTrapSeconds = trapDurations.length > 0
  ? Math.round(
      trapDurations.reduce((total, value) => total + value, 0) /
        trapDurations.length,
    )
  : 0

// Promedio de intentos del botón por apertura.
const averageAttempts = trapOpens > 0
  ? (trapAttempts / trapOpens).toFixed(1)
  : '0'

// Relacionar los eventos con los dispositivos de las sesiones.
const sessionDevices = new Map(
  sessions.map((session) => [
    session.session_id,
    getDeviceLabel(session.device_type),
  ]),
)

const trapEventLabels: Record<string, string> = {
  trap_open: 'Abrió la sorpresa',
  trap_wait_click: 'Decidió esperar',
  trap_escape_attempt: 'Intentó atrapar el botón',
  trap_escape_hover: 'El botón escapó del cursor',
  trap_video_play: 'Reprodujo el video',
  trap_sound_enabled: 'Activó el sonido',
  trap_sound_muted: 'Silenció el video',
  trap_close: 'Cerró la sorpresa',
  day13_open: 'Entró al fotomatón',
  day13_capture_start: 'Comenzó a tomar las fotos',
  day13_capture: 'Tomó una foto con la cámara',
  day13_camera_permission: 'Respondió al permiso de cámara',
  day13_camera_error: 'No se pudo abrir la cámara',
  day13_gallery_select: 'Eligió una foto de la galería',
  day13_photo_replace: 'Cambió una fotografía',
  day13_photos_complete: 'Completó las cuatro fotografías',
  day13_message_suggestion: 'Eligió una frase sugerida',
  day13_message_edit: 'Editó su mensajito',
  day13_wallpaper_generate: 'Generó el fondo de pantalla',
  day13_preview_view: 'Revisó la vista previa',
  day13_preview_edit: 'Volvió a editar el recuerdo',
  day13_confirm: 'Confirmó el envío del recuerdo',
  day13_download: 'Descargó un archivo',
  day13_upload_success: 'Envió el recuerdo al proyecto',
  day13_upload_error: 'Ocurrió un error al enviar',
  day13_complete: 'Terminó el fotomatón',
}
const experienceDefinitions = [
  {
    key: 'day_00_welcome',
    title: 'Día 0 · Carta de bienvenida',
  },
  {
    key: 'trap_gift',
    title: 'Regalo trampa · Día 1',
  },
  ...Array.from({ length: 25 }, (_, index) => {
    const day = index + 1

    return {
      key: `day_${String(day).padStart(2, '0')}`,
      title: `Día ${day} · Regalo`,
    }
  }),
]

const experienceStats = experienceDefinitions.map((experience) => {
  const events = experienceEvents.filter(
    (event) => event.gift_key === experience.key,
  )

  const sessionIds = new Set(events.map((event) => event.session_id))

  const opens = events.filter((event) =>
    experience.key === 'day_00_welcome'
      ? event.event_name === 'welcome_envelope_open'
      : experience.key === 'trap_gift'
        ? event.event_name === 'trap_open'
        : event.event_name === 'gift_open',
  ).length

  const completions = events.filter((event) =>
    experience.key === 'day_00_welcome'
      ? event.event_name === 'welcome_read_complete'
      : experience.key === 'trap_gift'
        ? event.event_name === 'trap_close'
        : experience.key === 'day_13'
          ? event.event_name === 'day13_complete'
          : event.event_name === 'gift_close',
  ).length

  return {
    ...experience,
    totalEvents: events.length,
    opens,
    completions,
    sessions: sessionIds.size,
  }
})

const experienceEventLabels: Record<string, string> = {
  welcome_envelope_open: 'Abrió el sobre',
  welcome_read_start: 'Comenzó a leer la carta',
  welcome_read_complete: 'Terminó de leer la carta',
  welcome_response_start: 'Comenzó a escribir una respuesta',
  welcome_response_submit: 'Envió su respuesta',
  welcome_continue: 'Continuó al calendario',
  welcome_exit: 'Salió de la bienvenida',
  gift_open: 'Abrió el regalo',
  gift_close: 'Cerró el regalo',
  trap_open: 'Abrió la sorpresa trampa',
  trap_wait_click: 'Decidió esperar',
  trap_escape_attempt: 'Intentó atrapar el botón',
  trap_escape_hover: 'El botón escapó del cursor',
  trap_video_play: 'Reprodujo el video',
  trap_sound_enabled: 'Activó el sonido',
  trap_sound_muted: 'Silenció el video',
  trap_close: 'Cerró la sorpresa',
}

  return (
    <main className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <Gift size={21} />
          </div>

          <div>
            <strong>Pequeños motivos</strong>
            <span>Administración</span>
          </div>
        </div>

        <nav className="admin-navigation">
  <Link
    to="/admin/dashboard"
    className="admin-nav-item active"
  >
    <CalendarDays size={18} />
    <span>Resumen general</span>
  </Link>

  <Link
    to="/admin/calendar"
    className="admin-nav-item"
  >
    <FileEdit size={18} />
    <span>Gestionar calendario</span>
  </Link>

  <Link
    to="/admin/coupons"
    className="admin-nav-item"
  >
    <Ticket size={18} />
    <span>Cupones del día 2</span>
  </Link>

  <Link to="/admin/day-08" className="admin-nav-item">
    <Eye size={18} />
    <span>Recuerdo privado · Día 8</span>
  </Link>

  <Link to="/admin/day-13" className="admin-nav-item">
    <Camera size={18} />
    <span>Fotomatón privado · Día 13</span>
  </Link>
</nav>

        <button
          type="button"
          className="admin-logout-button"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          Cerrar sesión
        </button>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              PANEL DE CONTROL
            </span>
            <h1>Resumen general</h1>
          </div>

          <div className="admin-topbar-actions">
            <button
              type="button"
              className="admin-refresh-button"
              onClick={() => void loadDashboard(true)}
              disabled={loading || refreshing}
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'admin-spin' : ''}
              />
              Actualizar
            </button>

            <div className="admin-user">
              <ShieldCheck size={17} />
              <span>{email}</span>
            </div>
          </div>
        </header>

        <div className="admin-welcome">
          <div>
            <h2>Tu calendario está tomando forma.</h2>
            <p>
              Supervisa las visitas y la actividad de la experiencia digital.
            </p>
          </div>

          <CalendarDays size={34} />
        </div>

        {error && (
          <p className="admin-dashboard-error" role="alert">
            No fue posible cargar todos los datos: {error}
          </p>
        )}

        <section className="admin-stats">
          <article className="admin-stat-card">
            <div className="admin-stat-icon">
              <Eye size={20} />
            </div>
            <span>Visitas registradas</span>
            <strong>{loading ? '—' : stats.pageViews}</strong>
            <small>Vistas de página acumuladas</small>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon">
              <Users size={20} />
            </div>
            <span>Sesiones</span>
            <strong>{loading ? '—' : stats.totalSessions}</strong>
            <small>
              {stats.activeSessions} activas en los últimos 2 minutos
            </small>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon">
              <Clock3 size={20} />
            </div>
            <span>Permanencia promedio</span>
            <strong>
              {loading ? '—' : formatDuration(stats.averageSeconds)}
            </strong>
            <small>Calculada sobre las últimas 500 sesiones</small>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon">
              <Gift size={20} />
            </div>
            <span>Regalos abiertos</span>
            <strong>{loading ? '—' : stats.giftOpens}</strong>
            <small>Interacciones registradas</small>
          </article>
        </section>

        <section className="admin-analytics-grid">
          <article className="admin-panel-card admin-activity-card">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-section-eyebrow">
                  TRÁFICO
                </span>
                <h3>Actividad de los últimos 7 días</h3>
              </div>

              <Activity size={20} />
            </div>

            <div className="admin-chart">
              {dailyActivity.map((day) => (
                <div className="admin-chart-column" key={day.date}>
                  <strong>{day.visits}</strong>

                  <div className="admin-chart-track">
                    <div
                      className="admin-chart-bar"
                      style={{
                        height: `${Math.max(
                          day.visits > 0 ? 8 : 2,
                          (day.visits / maxVisits) * 100,
                        )}%`,
                      }}
                    />
                  </div>

                  <span>{day.label}</span>
                </div>
              ))}
            </div>

            <p className="admin-panel-footnote">
              Visitas registradas por día, según la hora de Bogotá.
            </p>
          </article>

          <article className="admin-panel-card">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-section-eyebrow">
                  DISPOSITIVOS
                </span>
                <h3>Desde dónde ingresan</h3>
              </div>

              <Monitor size={20} />
            </div>

            <div className="admin-breakdown">
              {Object.entries(devices).length === 0 ? (
                <p className="admin-empty-state">
                  Aún no hay datos de dispositivos.
                </p>
              ) : (
                Object.entries(devices)
                  .sort((a, b) => b[1] - a[1])
                  .map(([device, count]) => {
                    const percentage = deviceTotal > 0
                      ? Math.round((count / deviceTotal) * 100)
                      : 0

                    const DeviceIcon =
                      device === 'Móvil'
                        ? Smartphone
                        : device === 'Tableta'
                          ? Tablet
                          : Monitor

                    return (
                      <div className="admin-breakdown-item" key={device}>
                        <div className="admin-breakdown-label">
                          <span>
                            <DeviceIcon size={16} />
                            {device}
                          </span>
                          <strong>{percentage}%</strong>
                        </div>

                        <div className="admin-breakdown-track">
                          <div
                            className="admin-breakdown-fill"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <small>{count} sesiones recientes</small>
                      </div>
                    )
                  })
              )}
            </div>
          </article>
        </section>

        <section className="admin-analytics-grid admin-secondary-grid">
          <article className="admin-panel-card">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-section-eyebrow">
                  NAVEGADORES
                </span>
                <h3>Navegadores utilizados</h3>
              </div>

              <Globe size={20} />
            </div>

            <div className="admin-browser-list">
              {Object.entries(browsers).length === 0 ? (
                <p className="admin-empty-state">
                  Aún no hay datos de navegadores.
                </p>
              ) : (
                Object.entries(browsers)
                  .sort((a, b) => b[1] - a[1])
                  .map(([browser, count]) => (
                    <div className="admin-browser-row" key={browser}>
                      <span>{browser}</span>
                      <strong>{count}</strong>
                    </div>
                  ))
              )}
            </div>
          </article>

          <article className="admin-panel-card">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-section-eyebrow">
                  INTERACCIONES
                </span>
                <h3>Actividad dentro del calendario</h3>
              </div>

              <Activity size={20} />
            </div>

            <div className="admin-interaction-list">
              <div>
                <span>Vistas del calendario</span>
                <strong>{loading ? '—' : stats.calendarViews}</strong>
              </div>

              <div>
                <span>Aperturas de regalos</span>
                <strong>{loading ? '—' : stats.giftOpens}</strong>
              </div>

              <div>
                <span>Días registrados</span>
                <strong>{loading ? '—' : stats.totalDays}</strong>
              </div>

              <div>
                <span>Días publicados</span>
                <strong>{loading ? '—' : stats.publishedDays}</strong>
              </div>
            </div>
          </article>
        </section>


<section className="admin-panel-card admin-experiences-card">
  <div className="admin-panel-heading">
    <div>
      <span className="admin-section-eyebrow">ANALÍTICAS POR EXPERIENCIA</span>
      <h3>Seguimiento de las 27 experiencias</h3>
      <p>
        Día 0, regalo trampa y los 25 regalos normales.
        Cada experiencia conserva sus propias métricas.
      </p>
    </div>
    <Activity size={22} />
  </div>

  <div className="admin-experience-grid">
    {experienceStats.map((experience) => (
      <article className="admin-experience-item" key={experience.key}>
        <div className="admin-experience-item-heading">
          <strong>{experience.title}</strong>
          <span>{experience.key}</span>
        </div>

        <div className="admin-experience-metrics">
          <div>
            <small>Aperturas</small>
            <strong>{loading ? '—' : experience.opens}</strong>
          </div>
          <div>
            <small>Finalizaciones</small>
            <strong>{loading ? '—' : experience.completions}</strong>
          </div>
          <div>
            <small>Sesiones</small>
            <strong>{loading ? '—' : experience.sessions}</strong>
          </div>
          <div>
            <small>Eventos</small>
            <strong>{loading ? '—' : experience.totalEvents}</strong>
          </div>
        </div>
      </article>
    ))}
  </div>

  <div className="admin-experience-history">
    <div className="admin-trap-history-heading">
      <div>
        <span className="admin-section-eyebrow">ACTIVIDAD GENERAL</span>
        <h3>Últimos eventos de las experiencias</h3>
        <p>
          Últimos {Math.min(experienceEvents.length, 100)} eventos
          clasificados por experiencia.
        </p>
      </div>
      <Activity size={20} />
    </div>

    {loading ? (
      <p className="admin-empty-state">Cargando eventos...</p>
    ) : experienceEvents.length === 0 ? (
      <p className="admin-empty-state">
        Todavía no hay eventos de experiencias registrados.
      </p>
    ) : (
      <div className="admin-trap-event-list">
        {experienceEvents.slice(0, 100).map((event) => {
          const experience = experienceDefinitions.find(
            (item) => item.key === event.gift_key,
          )

          return (
            <div className="admin-trap-event" key={event.id}>
              <span className="admin-trap-event-indicator" />
              <div className="admin-trap-event-content">
                <strong>
                  {experienceEventLabels[event.event_name] || event.event_name}
                </strong>
                <span>
                  {experience?.title || event.gift_key} · {formatDate(event.occurred_at)}
                </span>
                <div className="admin-trap-event-details">
                  <small>
                    Dispositivo: {sessionDevices.get(event.session_id) || 'No identificado'}
                  </small>
                  <small>
                    Sesión: {event.session_id.slice(0, 8)}
                  </small>
                  {event.metadata?.interaction && (
                    <small>Interacción: {event.metadata.interaction}</small>
                  )}
                  {event.metadata?.durationSeconds != null && (
                    <small>
                      Duración: {formatDuration(event.metadata.durationSeconds)}
                    </small>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    )}
  </div>
</section>

<section className="admin-panel-card admin-responses-card">
  <div className="admin-panel-heading">
    <div>
      <span className="admin-section-eyebrow">MENSAJES PRIVADOS</span>
      <h3>Respuestas de la carta de bienvenida</h3>
      <p>
        Mensajes enviados desde el Día 0. Solo visibles desde esta
        administración autorizada.
      </p>
    </div>
    <MailOpen size={22} />
  </div>

  <div className="admin-responses-summary">
    <strong>{loading ? '—' : welcomeResponses.length}</strong>
    <span>mensajes recibidos</span>
  </div>

  {loading ? (
    <p className="admin-empty-state">Cargando mensajes...</p>
  ) : welcomeResponses.length === 0 ? (
    <p className="admin-empty-state">
      Todavía no se han recibido respuestas.
    </p>
  ) : (
    <div className="admin-response-list">
      {welcomeResponses.map((response) => (
        <article className="admin-response-item" key={response.id}>
          <div className="admin-response-meta">
            <strong>{formatDate(response.created_at)}</strong>
            <span>
              Sesión: {response.session_id.slice(0, 8)}
            </span>
            <span>
              {sessionDevices.get(response.session_id) || 'Dispositivo no identificado'}
            </span>
          </div>
          <p>{response.content}</p>
        </article>
      ))}
    </div>
  )}
</section>


<section className="admin-panel-card admin-responses-card">
  <div className="admin-panel-heading">
    <div>
      <span className="admin-section-eyebrow">MENSAJES DEL DÍA 11</span>
      <h3>Lo que piensa de los detalles</h3>
      <p>Opiniones que ella escribió desde el Día 11. Solo visibles desde esta administración autorizada.</p>
    </div>
    <MailOpen size={22} />
  </div>
  <div className="admin-responses-summary">
    <strong>{loading ? '—' : day11Responses.length}</strong>
    <span>opiniones recibidas</span>
  </div>
  {loading ? (
    <p className="admin-empty-state">Cargando opiniones...</p>
  ) : day11Responses.length === 0 ? (
    <p className="admin-empty-state">Todavía no ha enviado su opinión. Cuando la escriba aparecerá aquí. 👀</p>
  ) : (
    <div className="admin-response-list">
      {day11Responses.map((response) => (
        <article className="admin-response-item" key={response.id}>
          <div className="admin-response-meta">
            <strong>{formatDate(response.created_at)}</strong>
            <span>Sesión: {response.session_id.slice(0, 8)}</span>
            <span>{sessionDevices.get(response.session_id) || 'Dispositivo no identificado'}</span>
          </div>
          <p>{response.content}</p>
        </article>
      ))}
    </div>
  )}
</section>

<section className="admin-panel-card admin-trap-card">
  <div className="admin-panel-heading">
    <div>
      <span className="admin-section-eyebrow">
        EXPERIENCIA ESPECIAL
      </span>
      <h3>La sorpresa del día 1</h3>
      <p>
        Comportamiento e interacciones con el regalo trampa.
      </p>
    </div>

    <Gift size={22} />
  </div>

  <div className="admin-trap-stats">
    <article>
      <span>Aperturas de la sorpresa</span>
      <strong>{loading ? '—' : trapOpens}</strong>
      <small>Veces que ingresó al regalo trampa</small>
    </article>

    <article>
      <span>Intentos de atrapar el botón</span>
      <strong>{loading ? '—' : trapAttempts}</strong>
      <small>Intentos registrados en pantalla</small>
    </article>

    <article>
      <span>Veces que escapó del cursor</span>
      <strong>{loading ? '—' : trapHovers}</strong>
      <small>Movimientos detectados con ratón</small>
    </article>

    <article>
      <span>Decidió esperar</span>
      <strong>{loading ? '—' : trapWaits}</strong>
      <small>Veces que pulsó «Bueno, esperaré»</small>
    </article>

    <article>
      <span>Reproducciones del video</span>
      <strong>{loading ? '—' : trapVideoPlays}</strong>
      <small>Reproducciones iniciadas</small>
    </article>

    <article>
      <span>Activó el sonido</span>
      <strong>{loading ? '—' : trapSoundEnabled}</strong>
      <small>Activaciones del audio</small>
    </article>

    <article>
      <span>Silenció el video</span>
      <strong>{loading ? '—' : trapSoundMuted}</strong>
      <small>Veces que silenció el audio</small>
    </article>

    <article>
      <span>Tiempo promedio</span>
      <strong>
        {loading ? '—' : formatDuration(averageTrapSeconds)}
      </strong>
      <small>Duración de las visitas cerradas</small>
    </article>

    <article>
      <span>Promedio de intentos</span>
      <strong>{loading ? '—' : averageAttempts}</strong>
      <small>Intentos por apertura registrada</small>
    </article>

    <article>
      <span>Cierres registrados</span>
      <strong>{loading ? '—' : trapCloses}</strong>
      <small>Veces que cerró la sorpresa</small>
    </article>
  </div>

  <div className="admin-trap-history">
    <div className="admin-trap-history-heading">
      <div>
        <span className="admin-section-eyebrow">
          SEGUIMIENTO
        </span>
        <h3>Historial de interacciones</h3>
        <p>
          Últimos {Math.min(trapEvents.length, 50)} eventos registrados.
        </p>
      </div>

      <Activity size={20} />
    </div>

    {loading ? (
      <p className="admin-empty-state">
        Cargando interacciones...
      </p>
    ) : trapEvents.length === 0 ? (
      <p className="admin-empty-state">
        Todavía no hay interacciones con la sorpresa.
      </p>
    ) : (
      <div className="admin-trap-event-list">
        {trapEvents.slice(0, 50).map((event) => (
          <div className="admin-trap-event" key={event.id}>
            <span className="admin-trap-event-indicator" />

            <div className="admin-trap-event-content">
              <strong>
                {trapEventLabels[event.event_name] || event.event_name}
              </strong>

              <span>{formatDate(event.occurred_at)}</span>

              <div className="admin-trap-event-details">
                {event.metadata?.interaction && (
                  <small>
                    Interacción: {event.metadata.interaction}
                  </small>
                )}

                {event.metadata?.attemptNumber != null && (
                  <small>
                    Intento número: {event.metadata.attemptNumber}
                  </small>
                )}

                {event.metadata?.durationSeconds != null && (
                  <small>
                    Tiempo abierta: {formatDuration(
                      event.metadata.durationSeconds,
                    )}
                  </small>
                )}

                <small>
                  Dispositivo: {
                    sessionDevices.get(event.session_id) ||
                    'No identificado'
                  }
                </small>

                <small>
                  Sesión: {event.session_id.slice(0, 8)}
                </small>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
</section>


        <section className="admin-panel-card admin-sessions-card">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-section-eyebrow">
                AUDIENCIA
              </span>
              <h3>Últimas sesiones</h3>
              <p>Hasta 500 sesiones recientes.</p>
            </div>

            <Users size={20} />
          </div>

          {sessions.length === 0 ? (
            <p className="admin-empty-state">
              Todavía no hay sesiones registradas.
            </p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-sessions-table">
                <thead>
                  <tr>
                    <th>Dispositivo</th>
                    <th>Navegador</th>
                    <th>Inicio</th>
                    <th>Última actividad</th>
                    <th>Tiempo activo</th>
                    <th>Estado</th>
                  </tr>
                </thead>

                <tbody>
                  {sessions.map((session) => {
                    const DeviceIcon = getDeviceIcon(
                      session.device_type,
                    )

                    const isActive =
                      !session.ended_at &&
                      Date.now() -
                        new Date(session.last_seen_at).getTime() <=
                        2 * 60 * 1000

                    return (
                      <tr key={session.session_id}>
                        <td>
                          <span className="admin-table-device">
                            <DeviceIcon size={16} />
                            {getDeviceLabel(session.device_type)}
                          </span>
                        </td>

                        <td>{session.browser_family || 'No identificado'}</td>
                        <td>{formatDate(session.started_at)}</td>
                        <td>{formatDate(session.last_seen_at)}</td>
                        <td>{formatDuration(session.active_seconds)}</td>
                        <td>
                          <span
                            className={
                              isActive
                                ? 'admin-session-status active'
                                : 'admin-session-status'
                            }
                          >
                            {isActive ? 'Activa' : 'Finalizada / inactiva'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-panel-card admin-calendar-summary">
          <div>
            <span className="admin-section-eyebrow">
              CALENDARIO
            </span>
            <h3>Estado de los 25 días</h3>
            <p>
              {stats.publishedDays} de {stats.totalDays} días publicados.
            </p>
          </div>

          <div className="admin-calendar-progress">
            <div
              style={{
                width: `${
                  stats.totalDays > 0
                    ? (stats.publishedDays / stats.totalDays) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </section>

        <footer className="admin-dashboard-footer">
          <span>
            {lastUpdated
              ? `Última actualización: ${formatDate(lastUpdated.toISOString())}`
              : 'Esperando datos...'}
          </span>
          <span>Zona horaria: America/Bogota</span>
        </footer>
      </section>
    </main>
  )
}
