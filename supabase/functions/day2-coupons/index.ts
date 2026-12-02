import { createClient } from 'npm:@supabase/supabase-js@2'
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2'

type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type Database = {
  public: {
    Tables: {
      admin_users: {
        Row: {
          user_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          created_at?: string
        }
        Update: {
          user_id?: string
          created_at?: string
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          id: string
          session_id: string | null
          event_name: string
          day_id: number | null
          metadata: Json
          occurred_at: string
          gift_key: string | null
        }
        Insert: {
          id?: string
          session_id?: string | null
          event_name: string
          day_id?: number | null
          metadata?: Json
          occurred_at?: string
          gift_key?: string | null
        }
        Update: {
          id?: string
          session_id?: string | null
          event_name?: string
          day_id?: number | null
          metadata?: Json
          occurred_at?: string
          gift_key?: string | null
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          id: boolean
          timezone: string
        }
        Insert: {
          id?: boolean
          timezone: string
        }
        Update: {
          id?: boolean
          timezone?: string
        }
        Relationships: []
      }
      advent_days: {
        Row: {
          id: number
          unlock_date: string
          is_published: boolean
        }
        Insert: {
          id?: number
          unlock_date: string
          is_published?: boolean
        }
        Update: {
          id?: number
          unlock_date?: string
          is_published?: boolean
        }
        Relationships: []
      }
      day2_coupon_claims: {
        Row: {
          coupon_id: string
          session_id: string | null
          status: string
          claimed_at: string
          redeemed_at: string | null
          updated_at: string
        }
        Insert: {
          coupon_id: string
          session_id?: string | null
          status?: string
          claimed_at?: string
          redeemed_at?: string | null
          updated_at?: string
        }
        Update: {
          coupon_id?: string
          session_id?: string | null
          status?: string
          claimed_at?: string
          redeemed_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      day2_coupon_access_attempts: {
        Row: {
          session_id: string
          failed_attempts: number
          locked_until: string | null
          updated_at: string
        }
        Insert: {
          session_id: string
          failed_attempts?: number
          locked_until?: string | null
          updated_at?: string
        }
        Update: {
          session_id?: string
          failed_attempts?: number
          locked_until?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      day2_coupon_access_guard: {
        Args: {
          p_session_id: string
          p_action: string
        }
        Returns: Json
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

type AppSupabaseClient = SupabaseClient<Database>

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const couponIds = ['plan', 'hot', 'romantic'] as const

type CouponId = typeof couponIds[number]
type JsonRecord = Record<string, unknown>

interface AccessGuardResult {
  allowed?: boolean
  retry_after?: number
  attempts?: number
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      Pragma: 'no-cache',
    },
  })
}

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
}

function isValidUUID(value: unknown): value is string {
  return typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      .test(value)
}

function isCouponId(value: unknown): value is CouponId {
  return typeof value === 'string' &&
    couponIds.includes(value as CouponId)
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

/**
 * Comparación de códigos sin salida temprana por diferencias
 * de contenido o longitud.
 */
function constantTimeEquals(a: string, b: string): boolean {
  const encoder = new TextEncoder()
  const left = encoder.encode(a)
  const right = encoder.encode(b)

  const maxLength = Math.max(left.length, right.length)
  let difference = left.length ^ right.length

  for (let i = 0; i < maxLength; i++) {
    difference |= (left[i] ?? 0) ^ (right[i] ?? 0)
  }

  return difference === 0
}

function getRetryAfter(result: unknown): number {
  if (!isRecord(result)) return 0

  const value = Number(result.retry_after ?? 0)

  if (!Number.isFinite(value) || value <= 0) return 0

  return Math.ceil(value)
}

/**
 * Comprueba el código privado y aplica el límite de intentos
 * mediante la función PostgreSQL.
 *
 * Devuelve null si el acceso es válido.
 * Devuelve una Response si debe rechazarse.
 */
async function verifyPublicAccess(
  supabase: AppSupabaseClient,
  sessionId: string,
  suppliedCode: string,
): Promise<Response | null> {
  const accessCode = Deno.env.get('DAY2_COUPON_ACCESS_CODE')

  if (!accessCode || accessCode.length < 20) {
    throw new Error('Access code configuration unavailable.')
  }

  // Primera comprobación: detectar un bloqueo vigente.
  const { data: initialGuard, error: initialError } = await supabase
    .rpc('day2_coupon_access_guard', {
      p_session_id: sessionId,
      p_action: 'check',
    })

  if (initialError || !isRecord(initialGuard)) {
    throw new Error('Access guard unavailable.')
  }

  const initialRetry = getRetryAfter(initialGuard)

  if (initialGuard.allowed === false && initialRetry > 0) {
    return jsonResponse(
      {
        error: 'Demasiados intentos. Intenta nuevamente más tarde.',
        retryAfter: initialRetry,
      },
      429,
    )
  }

  // Comparar el código sin registrar su contenido.
  const isCorrect = constantTimeEquals(
    suppliedCode,
    accessCode,
  )

  // Registrar el resultado en PostgreSQL.
  const { data: finalGuard, error: finalError } = await supabase
    .rpc('day2_coupon_access_guard', {
      p_session_id: sessionId,
      p_action: isCorrect ? 'success' : 'fail',
    })

  if (finalError || !isRecord(finalGuard)) {
    throw new Error('Access guard update failed.')
  }

  const retryAfter = getRetryAfter(finalGuard)

  if (retryAfter > 0) {
    return jsonResponse(
      {
        error: 'Demasiados intentos. Intenta nuevamente más tarde.',
        retryAfter,
      },
      429,
    )
  }

  if (!isCorrect) {
    return jsonResponse(
      { error: 'Código de acceso incorrecto.' },
      401,
    )
  }

  if (finalGuard.allowed !== true) {
    throw new Error('Access verification failed.')
  }

  return null
}

/**
 * Verifica el JWT contra Auth y después comprueba
 * la pertenencia a admin_users.
 */
async function verifyAdministrator(
  request: Request,
  supabaseUrl: string,
  serviceClient: AppSupabaseClient,
): Promise<Response | null> {
  const authorization = request.headers.get('Authorization') ?? ''
  const match = authorization.match(/^Bearer\s+(.+)$/i)
  const accessToken = match?.[1]?.trim()

  if (!accessToken) {
    return jsonResponse(
      { error: 'Autenticación requerida.' },
      401,
    )
  }

  const apiKey =
    Deno.env.get('SUPABASE_ANON_KEY') ??
    Deno.env.get('SUPABASE_PUBLISHABLE_KEY')

  if (!apiKey) {
    throw new Error('Authentication configuration unavailable.')
  }

  const authClient = createClient<Database>(supabaseUrl, apiKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })

  const { data: authData, error: authError } =
    await authClient.auth.getUser(accessToken)

  if (authError || !authData.user) {
    return jsonResponse(
      { error: 'Sesión administrativa inválida.' },
      401,
    )
  }

  const { data: administrator, error: administratorError } =
    await serviceClient
      .from('admin_users')
      .select('user_id')
      .eq('user_id', authData.user.id)
      .maybeSingle()

  if (administratorError) {
    throw new Error('Administrator verification failed.')
  }

  if (!administrator) {
    return jsonResponse(
      { error: 'No tienes permisos para esta operación.' },
      403,
    )
  }

  return null
}

async function checkPublicAvailability(
  supabase: AppSupabaseClient,
): Promise<Response | null> {
  const { data: settings, error: settingsError } = await supabase
    .from('app_settings')
    .select('timezone')
    .eq('id', true)
    .single()

  if (settingsError || !settings) {
    throw new Error('Calendar settings unavailable.')
  }

  const serverDate = getDateInTimezone(
    settings.timezone || 'America/Bogota',
  )

  const { data: day, error: dayError } = await supabase
    .from('advent_days')
    .select('unlock_date, is_published')
    .eq('id', 2)
    .maybeSingle()

  if (dayError) {
    throw new Error('Day availability unavailable.')
  }

  if (!day || day.unlock_date > serverDate || !day.is_published) {
    return jsonResponse(
      { error: 'Los cupones todavía no están disponibles.' },
      403,
    )
  }

  return null
}

async function registerAnalytics(
  supabase: AppSupabaseClient,
  eventName: 'day2_coupon_claim' | 'day2_coupon_redeem',
  couponId: CouponId,
  sessionId: string | null,
): Promise<void> {
  const { error } = await supabase
    .from('analytics_events')
    .insert({
      session_id: sessionId,
      event_name: eventName,
      day_id: 2,
      gift_key: 'day_02',
      metadata: {
        interaction: couponId,
        couponId,
      },
      occurred_at: new Date().toISOString(),
    })

  // La operación principal ya se completó.
  // No se devuelve un error de operación si falla analítica.
  if (error) {
    console.error('day2-coupons: analytics insert failed')
  }
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders,
    })
  }

  if (request.method !== 'POST') {
    return jsonResponse(
      { error: 'Método no permitido.' },
      405,
    )
  }

  try {
    const rawBody = await request.text()

    if (new TextEncoder().encode(rawBody).length > 4000) {
      return jsonResponse(
        { error: 'Solicitud demasiado grande.' },
        413,
      )
    }

    let parsedBody: unknown

    try {
      parsedBody = JSON.parse(rawBody)
    } catch {
      return jsonResponse(
        { error: 'Solicitud inválida.' },
        400,
      )
    }

    if (!isRecord(parsedBody)) {
      return jsonResponse(
        { error: 'Solicitud inválida.' },
        400,
      )
    }

    const body = parsedBody
    const action = body.action

    const publicAction =
      action === 'status' || action === 'claim'

    const adminAction =
      action === 'admin_status' || action === 'redeem'

    if (!publicAction && !adminAction) {
      return jsonResponse(
        { error: 'Acción no permitida.' },
        400,
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Server configuration unavailable.')
    }

    const supabase = createClient<Database>(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    )

    // --------------------------------------------------------
    // ACCIONES ADMINISTRATIVAS
    // No dependen de la fecha de desbloqueo público.
    // --------------------------------------------------------

    if (adminAction) {
      const adminError = await verifyAdministrator(
        request,
        supabaseUrl,
        supabase,
      )

      if (adminError) return adminError

      if (action === 'admin_status') {
        const { data: claims, error: claimsError } = await supabase
          .from('day2_coupon_claims')
          .select('coupon_id, status, claimed_at, redeemed_at')
          .order('claimed_at', { ascending: true })

        if (claimsError) {
          throw new Error('Could not retrieve coupon claims.')
        }

        return jsonResponse({
          success: true,
          claims: claims ?? [],
        })
      }

      // Acción redeem.
      const couponId = body.couponId

      if (!isCouponId(couponId)) {
        return jsonResponse(
          { error: 'Cupón no válido.' },
          400,
        )
      }

      const redeemedAt = new Date().toISOString()

      const { data: updatedClaim, error: updateError } =
        await supabase
          .from('day2_coupon_claims')
          .update({
            status: 'redeemed',
            redeemed_at: redeemedAt,
            updated_at: redeemedAt,
          })
          .eq('coupon_id', couponId)
          .eq('status', 'claimed')
          .select('coupon_id, status, claimed_at, redeemed_at, session_id')
          .maybeSingle()

      if (updateError) {
        throw new Error('Could not redeem coupon.')
      }

      if (updatedClaim) {
        await registerAnalytics(
          supabase,
          'day2_coupon_redeem',
          couponId,
          updatedClaim.session_id ?? null,
        )

        const { session_id: _sessionId, ...publicClaim } = updatedClaim

        return jsonResponse({
          success: true,
          alreadyRedeemed: false,
          claim: publicClaim,
        })
      }

      // Si no se actualizó, comprobamos si ya estaba canjeado.
      const { data: existing, error: existingError } =
        await supabase
          .from('day2_coupon_claims')
          .select('coupon_id, status, claimed_at, redeemed_at')
          .eq('coupon_id', couponId)
          .maybeSingle()

      if (existingError) {
        throw new Error('Could not retrieve coupon.')
      }

      if (!existing) {
        return jsonResponse(
          { error: 'Este cupón todavía no ha sido reclamado.' },
          404,
        )
      }

      return jsonResponse({
        success: true,
        alreadyRedeemed: true,
        claim: existing,
      })
    }

    // --------------------------------------------------------
    // ACCIONES PUBLICAS
    // --------------------------------------------------------

    const sessionId = body.sessionId
    const accessCode = body.accessCode

    if (!isValidUUID(sessionId)) {
      return jsonResponse(
        { error: 'Identificador de sesión inválido.' },
        400,
      )
    }

    if (
      typeof accessCode !== 'string' ||
      accessCode.length === 0 ||
      accessCode.length > 256
    ) {
      return jsonResponse(
        { error: 'Código de acceso requerido.' },
        400,
      )
    }

    // Primero se comprueba el desbloqueo público.
    const availabilityError = await checkPublicAvailability(supabase)

    if (availabilityError) return availabilityError

    // Después se valida el código privado.
    const accessError = await verifyPublicAccess(
      supabase,
      sessionId,
      accessCode.trim(),
    )

    if (accessError) return accessError

    // --------------------------------------------------------
    // STATUS: consultar reclamaciones públicas
    // --------------------------------------------------------

    if (action === 'status') {
      const { data: claims, error: claimsError } = await supabase
        .from('day2_coupon_claims')
        .select('coupon_id, status, claimed_at, redeemed_at')

      if (claimsError) {
        throw new Error('Could not retrieve public coupon status.')
      }

      return jsonResponse({
        success: true,
        claims: claims ?? [],
      })
    }

    // --------------------------------------------------------
    // CLAIM: reclamar un cupón
    // --------------------------------------------------------

    const couponId = body.couponId

    if (!isCouponId(couponId)) {
      return jsonResponse(
        { error: 'Cupón no válido.' },
        400,
      )
    }

    const { data: claim, error: claimError } = await supabase
      .from('day2_coupon_claims')
      .insert({
        coupon_id: couponId,
        session_id: sessionId,
        status: 'claimed',
      })
      .select('coupon_id, status, claimed_at, redeemed_at')
      .single()

    if (claimError) {
      // Un cupón solo puede reclamarse una vez globalmente.
      if (claimError.code === '23505') {
        const { data: existing, error: existingError } =
          await supabase
            .from('day2_coupon_claims')
            .select('coupon_id, status, claimed_at, redeemed_at')
            .eq('coupon_id', couponId)
            .single()

        if (existingError || !existing) {
          throw new Error('Could not retrieve existing claim.')
        }

        return jsonResponse({
          success: true,
          alreadyClaimed: true,
          claim: existing,
        })
      }

      throw new Error('Could not save coupon claim.')
    }

    await registerAnalytics(
      supabase,
      'day2_coupon_claim',
      couponId,
      sessionId,
    )

    return jsonResponse({
      success: true,
      alreadyClaimed: false,
      claim,
    })
  } catch {
    // No registrar el cuerpo, el código privado ni tokens.
    console.error('day2-coupons: unexpected server error')

    return jsonResponse(
      { error: 'No fue posible procesar la solicitud.' },
      500,
    )
  }
})