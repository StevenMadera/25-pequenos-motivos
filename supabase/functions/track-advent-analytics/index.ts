import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const allowedEvents = [
  'page_view',
  'calendar_view',
  'gift_open',
  'gift_close',
  'heartbeat',
  'page_exit',
  'trap_open',
  'trap_wait_click',
  'trap_escape_attempt',
  'trap_escape_hover',
  'trap_video_play',
  'trap_sound_enabled',
  'trap_sound_muted',
  'trap_close',
  'welcome_envelope_open',
  'welcome_read_start',
  'welcome_read_complete',
  'welcome_response_start',
  'welcome_response_submit',
  'welcome_continue',
  'welcome_exit',
  'day1_intro_start',
  'day1_sheet_open',
  'day1_sheet_complete',
  'day1_sheet_previous',
  'day1_read_complete',
  'day1_experience_close',
  'day2_intro_view',
  'day2_coupon_open',
  'day3_intro_view',
  'day3_gift_open',
  'day3_animation_start',
  'day3_animation_complete',
  'day3_replay',
  'day3_experience_close',
  'day7_open',
  'day7_message_complete',
  'day7_letter_progress',
  'day7_media_open',
  'day7_light_all',
  'day7_wish',
  'day7_complete',
  'day9_open',
  'day9_shake',
  'day9_phrase_seen',
  'day9_final',
  'day9_music',
  'day13_open', 'day13_capture_start', 'day13_capture', 'day13_camera_permission',
  'day13_camera_error', 'day13_gallery_select', 'day13_photo_replace',
  'day13_photos_complete', 'day13_message_suggestion', 'day13_message_edit',
  'day13_wallpaper_generate', 'day13_preview_view', 'day13_preview_edit',
  'day13_confirm', 'day13_download', 'day13_upload_success',
  'day13_upload_error', 'day13_complete',
] as const

type AnalyticsEvent = typeof allowedEvents[number]

const trapEvents = [
  'trap_open',
  'trap_wait_click',
  'trap_escape_attempt',
  'trap_escape_hover',
  'trap_video_play',
  'trap_sound_enabled',
  'trap_sound_muted',
  'trap_close',
]

const welcomeEvents = [
  'welcome_envelope_open',
  'welcome_read_start',
  'welcome_read_complete',
  'welcome_response_start',
  'welcome_response_submit',
  'welcome_continue',
  'welcome_exit',
]
const dayOneEvents = [
  'day1_intro_start',
  'day1_sheet_open',
  'day1_sheet_complete',
  'day1_sheet_previous',
  'day1_read_complete',
  'day1_experience_close',
]

const dayTwoEvents = [
  'day2_intro_view',
  'day2_coupon_open',
]

const daySevenEvents = [
  'day7_open', 'day7_message_complete', 'day7_letter_progress',
  'day7_media_open', 'day7_light_all', 'day7_wish', 'day7_complete',
]
const dayNineEvents = [
  'day9_open', 'day9_shake', 'day9_phrase_seen', 'day9_final', 'day9_music',
]
const dayThirteenEvents = [
  'day13_open', 'day13_capture_start', 'day13_capture', 'day13_camera_permission',
  'day13_camera_error', 'day13_gallery_select', 'day13_photo_replace',
  'day13_photos_complete', 'day13_message_suggestion', 'day13_message_edit',
  'day13_wallpaper_generate', 'day13_preview_view', 'day13_preview_edit',
  'day13_confirm', 'day13_download', 'day13_upload_success',
  'day13_upload_error', 'day13_complete',
]
const dayThreeEvents = [
  'day3_intro_view',
  'day3_gift_open',
  'day3_animation_start',
  'day3_animation_complete',
  'day3_replay',
  'day3_experience_close',
]
function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  })
}

function getDateInTimezone(timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  )

  return `${values.year}-${values.month}-${values.day}`
}

function isValidUUID(value: unknown): value is string {
  return typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      .test(value)
}

function cleanText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null
  return value.trim().slice(0, maxLength) || null
}

function isValidGiftKey(value: unknown): value is string {
  if (value === 'day_00_welcome' || value === 'trap_gift') {
    return true
  }

  return typeof value === 'string' &&
    /^day_(0[1-9]|1[0-9]|2[0-5])$/.test(value)
}

function getDayGiftKey(dayId: number): string {
  return `day_${String(dayId).padStart(2, '0')}`
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Método no permitido.' }, 405)
  }

  try {
    const rawBody = await request.text()

    if (rawBody.length > 8000) {
      return jsonResponse({ error: 'Solicitud demasiado grande.' }, 413)
    }

    let body: Record<string, unknown>

    try {
      body = JSON.parse(rawBody)
    } catch {
      return jsonResponse({ error: 'Solicitud inválida.' }, 400)
    }

    const sessionId = body.sessionId
    const action = body.action

    if (!isValidUUID(sessionId)) {
      return jsonResponse(
        { error: 'Identificador de sesión inválido.' },
        400,
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Configuración del servidor incompleta.')
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    const now = new Date()
    const nowISO = now.toISOString()

    // -------------------------------------------------
    // INICIO DE SESIÓN
    // -------------------------------------------------

    if (action === 'start') {
      const deviceType = cleanText(body.deviceType, 30)
      const browserFamily = cleanText(body.browserFamily, 40)
      const referrer = cleanText(body.referrer, 500)

      const { error } = await supabase
        .from('visitor_sessions')
        .insert({
          session_id: sessionId,
          started_at: nowISO,
          last_seen_at: nowISO,
          device_type: deviceType,
          browser_family: browserFamily,
          referrer,
        })

      if (error) {
        if (error.code === '23505') {
          return jsonResponse({ success: true, existing: true })
        }

        throw error
      }

      const { error: pageViewError } = await supabase
        .from('analytics_events')
        .insert({
          session_id: sessionId,
          event_name: 'page_view',
          metadata: {},
          occurred_at: nowISO,
        })

      if (pageViewError) throw pageViewError

      return jsonResponse({ success: true })
    }

    // -------------------------------------------------
    // VALIDAR SESIÓN EXISTENTE
    // -------------------------------------------------

    const { data: session, error: sessionError } = await supabase
      .from('visitor_sessions')
      .select('last_seen_at, active_seconds, ended_at')
      .eq('session_id', sessionId)
      .maybeSingle()

    if (sessionError) throw sessionError

    if (!session) {
      return jsonResponse({ error: 'Sesión no encontrada.' }, 404)
    }

    // -------------------------------------------------
    // HEARTBEAT
    // -------------------------------------------------

    if (action === 'heartbeat') {
      if (session.ended_at) {
        return jsonResponse(
          { error: 'La sesión ya terminó.' },
          409,
        )
      }

      const elapsed = Math.floor(
        (now.getTime() - new Date(session.last_seen_at).getTime()) / 1000,
      )

      const addedSeconds = elapsed > 0 && elapsed <= 90
        ? Math.min(elapsed, 45)
        : 0

      const { error: updateError } = await supabase
        .from('visitor_sessions')
        .update({
          last_seen_at: nowISO,
          active_seconds: session.active_seconds + addedSeconds,
        })
        .eq('session_id', sessionId)

      if (updateError) throw updateError

      const { error: heartbeatError } = await supabase
        .from('analytics_events')
        .insert({
          session_id: sessionId,
          event_name: 'heartbeat',
          metadata: {},
          occurred_at: nowISO,
        })

      if (heartbeatError) throw heartbeatError

      return jsonResponse({ success: true, addedSeconds })
    }

    // -------------------------------------------------
    // SALIDA DE PÁGINA
    // -------------------------------------------------

    if (action === 'exit') {
      const { error: exitUpdateError } = await supabase
        .from('visitor_sessions')
        .update({
          ended_at: nowISO,
          last_seen_at: nowISO,
        })
        .eq('session_id', sessionId)
        .is('ended_at', null)

      if (exitUpdateError) throw exitUpdateError

      const { error: exitEventError } = await supabase
        .from('analytics_events')
        .insert({
          session_id: sessionId,
          event_name: 'page_exit',
          metadata: {},
          occurred_at: nowISO,
        })

      if (exitEventError) throw exitEventError

      return jsonResponse({ success: true })
    }

    // -------------------------------------------------
    // EVENTOS DE EXPERIENCIA
    // -------------------------------------------------

    if (action === 'event') {
      const eventName = body.eventName as AnalyticsEvent
      const rawDayId = body.dayId

      const dayId = typeof rawDayId === 'number' ? rawDayId : undefined

      const requestedGiftKey = body.giftKey

      if (
        !allowedEvents.includes(eventName) ||
        eventName === 'page_view' ||
        eventName === 'heartbeat' ||
        eventName === 'page_exit'
      ) {
        return jsonResponse({ error: 'Evento no permitido.' }, 400)
      }

      if (
        rawDayId !== undefined &&
        rawDayId !== null &&
        (
          typeof rawDayId !== 'number' ||
          !Number.isInteger(rawDayId) ||
          rawDayId < 1 ||
          rawDayId > 25
        )
      ) {
        return jsonResponse({ error: 'Día inválido.' }, 400)
      }

      if (
        requestedGiftKey !== undefined &&
        !isValidGiftKey(requestedGiftKey)
      ) {
        return jsonResponse(
          { error: 'Identificador de experiencia inválido.' },
          400,
        )
      }

      let giftKey: string | null = null

      // Los eventos de la sorpresa siempre pertenecen
      // a la experiencia trap_gift y al día 1.
      if (trapEvents.includes(eventName)) {
        if (dayId !== 1) {
          return jsonResponse(
            { error: 'Los eventos de la trampa deben pertenecer al día 1.' },
            400,
          )
        }

        if (
          requestedGiftKey !== undefined &&
          requestedGiftKey !== 'trap_gift'
        ) {
          return jsonResponse(
            { error: 'Experiencia incorrecta para la sorpresa.' },
            400,
          )
        }

        giftKey = 'trap_gift'
      }

      // Los regalos normales se identifican por su día.
      if (eventName === 'gift_open' || eventName === 'gift_close') {
        if (
          typeof dayId !== 'number' ||
          !Number.isInteger(dayId) ||
          dayId < 1 ||
          dayId > 25
        ) {
          return jsonResponse(
            { error: 'Falta un día válido para el regalo.' },
            400,
          )
        }

        const expectedGiftKey = getDayGiftKey(dayId)

        if (
          requestedGiftKey !== undefined &&
          requestedGiftKey !== expectedGiftKey
        ) {
          return jsonResponse(
            { error: 'El identificador no corresponde al día.' },
            400,
          )
        }

        giftKey = expectedGiftKey
      }

      // Los eventos de bienvenida nunca tienen day_id.
      if (welcomeEvents.includes(eventName)) {
        if (dayId !== undefined && dayId !== null) {
          return jsonResponse(
            { error: 'La bienvenida no tiene un día numérico.' },
            400,
          )
        }

        if (
          requestedGiftKey !== undefined &&
          requestedGiftKey !== 'day_00_welcome'
        ) {
          return jsonResponse(
            { error: 'Experiencia incorrecta para la bienvenida.' },
            400,
          )
        }

        giftKey = 'day_00_welcome'
      }

              // Los eventos de lectura pertenecen al regalo normal del día 1.
        if (dayOneEvents.includes(eventName)) {
          if (dayId !== 1) {
            return jsonResponse(
              { error: 'Los eventos de lectura deben pertenecer al día 1.' },
              400,
            )
          }

          if (
            requestedGiftKey !== undefined &&
            requestedGiftKey !== 'day_01'
          ) {
            return jsonResponse(
              { error: 'El identificador no corresponde al día 1.' },
              400,
            )
          }

          giftKey = 'day_01'
        }
      // Los eventos de cupones pertenecen al día 2.
      if (daySevenEvents.includes(eventName)) {
        if (dayId !== 7) {
          return jsonResponse({ error: 'Los eventos de esta experiencia deben pertenecer al día 7.' }, 400)
        }
        if (requestedGiftKey !== undefined && requestedGiftKey !== 'day_07') {
          return jsonResponse({ error: 'Experiencia incorrecta para el día 7.' }, 400)
        }
        giftKey = 'day_07'
      }

      // Los eventos de la bola de nieve pertenecen al día 9.
      if (dayNineEvents.includes(eventName)) {
        if (dayId !== 9) {
          return jsonResponse(
            { error: 'Los eventos de esta experiencia deben pertenecer al día 9.' },
            400,
          )
        }

        if (
          requestedGiftKey !== undefined &&
          requestedGiftKey !== 'day_09'
        ) {
          return jsonResponse(
            { error: 'Experiencia incorrecta para el día 9.' },
            400,
          )
        }

        giftKey = 'day_09'
      }

      if (dayThirteenEvents.includes(eventName)) {
        if (dayId !== 13) return jsonResponse({ error: 'Los eventos de esta experiencia deben pertenecer al día 13.' }, 400)
        if (requestedGiftKey !== undefined && requestedGiftKey !== 'day_13') return jsonResponse({ error: 'Experiencia incorrecta para el día 13.' }, 400)
        giftKey = 'day_13'
      }

      if (dayThreeEvents.includes(eventName)) {
        if (dayId !== 3) {
          return jsonResponse(
            { error: 'Los eventos de esta experiencia deben pertenecer al día 3.' },
            400,
          )
        }

        if (
          requestedGiftKey !== undefined &&
          requestedGiftKey !== 'day_03'
        ) {
          return jsonResponse(
            { error: 'Experiencia incorrecta para el día 3.' },
            400,
          )
        }

        giftKey = 'day_03'
      }

      if (dayTwoEvents.includes(eventName)) {
        if (dayId !== 2) {
          return jsonResponse(
            { error: 'Los eventos de cupones deben pertenecer al día 2.' },
            400,
          )
        }

        if (
          requestedGiftKey !== undefined &&
          requestedGiftKey !== 'day_02'
        ) {
          return jsonResponse(
            { error: 'Experiencia incorrecta para los cupones.' },
            400,
          )
        }

        giftKey = 'day_02'
      }
// No se permite asociar eventos generales a una
      // experiencia que no les corresponde.
      if (
        giftKey === null &&
        requestedGiftKey !== undefined
      ) {
        return jsonResponse(
          { error: 'Este evento no admite una experiencia asociada.' },
          400,
        )
      }

      // Validar que un regalo normal esté publicado
      // y que su fecha de apertura ya haya llegado.
      if (eventName === 'gift_open') {
        const { data: settings, error: settingsError } = await supabase
          .from('app_settings')
          .select('timezone')
          .eq('id', true)
          .single()

        if (settingsError || !settings) {
          throw settingsError ?? new Error('Configuración no encontrada.')
        }

        const serverDate = getDateInTimezone(
          settings.timezone || 'America/Bogota',
        )

        const { data: day, error: dayError } = await supabase
          .from('advent_days')
          .select('unlock_date, is_published')
          .eq('id', dayId)
          .maybeSingle()

        if (dayError) throw dayError

        if (
          !day ||
          day.unlock_date > serverDate ||
          !day.is_published
        ) {
          return jsonResponse(
            { error: 'Este regalo todavía no está disponible.' },
            403,
          )
        }
      }

      const rawMetadata = body.metadata && typeof body.metadata === 'object'
        ? body.metadata as Record<string, unknown>
        : {}

      const metadata = {
        interaction: cleanText(rawMetadata.interaction, 40),
        durationSeconds: Number.isInteger(rawMetadata.durationSeconds) &&
            Number(rawMetadata.durationSeconds) >= 0
          ? Math.min(Number(rawMetadata.durationSeconds), 86400)
          : null,
        attemptNumber: Number.isInteger(rawMetadata.attemptNumber) &&
            Number(rawMetadata.attemptNumber) >= 0
          ? Math.min(Number(rawMetadata.attemptNumber), 10000)
          : null,
        sheetNumber: Number.isInteger(rawMetadata.sheetNumber) &&
            Number(rawMetadata.sheetNumber) >= 1 &&
            Number(rawMetadata.sheetNumber) <= 6
          ? Number(rawMetadata.sheetNumber)
          : null,
      }

      const { error: eventError } = await supabase
        .from('analytics_events')
        .insert({
          session_id: sessionId,
          event_name: eventName,
          day_id: dayId ?? null,
          gift_key: giftKey,
          metadata,
          occurred_at: nowISO,
        })

      if (eventError) throw eventError

      return jsonResponse({ success: true })
    }

    return jsonResponse({ error: 'Acción desconocida.' }, 400)
  } catch (error) {
    console.error('track-advent-analytics:', error)

    return jsonResponse(
      { error: 'No fue posible registrar la actividad.' },
      500,
    )
  }
})
