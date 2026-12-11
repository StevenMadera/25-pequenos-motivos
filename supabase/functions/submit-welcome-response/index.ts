import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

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

function isValidUUID(value: unknown): value is string {
  return typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      .test(value)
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

    if (rawBody.length > 12000) {
      return jsonResponse({ error: 'Solicitud demasiado grande.' }, 413)
    }

    let body: Record<string, unknown>

    try {
      body = JSON.parse(rawBody)
    } catch {
      return jsonResponse({ error: 'Solicitud inválida.' }, 400)
    }

    const sessionId = body.sessionId
    const content = typeof body.content === 'string' ? body.content.trim() : ''
    const source = body.source === 'day_11' ? 'day_11' : 'welcome'

    if (!isValidUUID(sessionId)) {
      return jsonResponse({ error: 'Sesión inválida.' }, 400)
    }

    if (content.length < 1 || content.length > 5000) {
      return jsonResponse(
        { error: 'El mensaje debe tener entre 1 y 5000 caracteres.' },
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

    // La sesión debe existir, pero no exigimos que siga abierta.
    const { data: session, error: sessionError } = await supabase
      .from('visitor_sessions')
      .select('session_id')
      .eq('session_id', sessionId)
      .maybeSingle()

    if (sessionError) throw sessionError

    if (!session) {
      return jsonResponse({ error: 'Sesión no encontrada.' }, 404)
    }

    // Máximo 5 respuestas por sesión en una ventana de 10 minutos.
    const windowStart = new Date(
      Date.now() - 10 * 60 * 1000,
    ).toISOString()

    const { count, error: countError } = await supabase
      .from('welcome_responses')
      .select('id', { count: 'exact', head: true })
      .eq('session_id', sessionId)
      .gte('created_at', windowStart)
      .eq('source', source)

    if (countError) throw countError

    if ((count ?? 0) >= 5) {
      return jsonResponse(
        {
          error:
            'Has enviado varios mensajes recientemente. Inténtalo de nuevo en unos minutos.',
        },
        429,
      )
    }

    const { data: response, error: insertError } = await supabase
      .from('welcome_responses')
      .insert({
        session_id: sessionId,
        content,
        source,
      })
      .select('id, created_at')
      .single()

    if (insertError) throw insertError

    // No registrar el contenido del mensaje en logs.
    return jsonResponse({
      success: true,
      response: {
        id: response.id,
        createdAt: response.created_at,
      },
    })
  } catch (error) {
    console.error(
      'submit-welcome-response:',
      error instanceof Error ? error.message : 'Error desconocido',
    )

    return jsonResponse(
      { error: 'No fue posible guardar tu mensaje. Inténtalo de nuevo.' },
      500,
    )
  }
})
