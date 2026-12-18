import { createClient } from 'npm:@supabase/supabase-js@2'

const allowedOrigins = new Set([
  'https://stevenmadera.github.io',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])
const recentRequests = new Map<string, number>()
const MODEL = '@cf/black-forest-labs/flux-2-klein-4b'
const PROMPT = 'Create a beautiful vertical smartphone Christmas wallpaper inspired by all four reference photos. Preserve the recognizable people, faces, hairstyles, clothing colors, and meaningful visual details from the reference photos; keep their identities and relationships consistent. Arrange the people naturally together in one coherent, intimate vintage Christmas photo-booth scene, as if photographed together, not as separate panels and not as a collage. Elegant romantic atmosphere, deep wine red and pine green palette, warm golden fairy lights bokeh, aged cream paper texture, soft snowfall through a frosted window, pine branches with red berries and pinecones framing the outer edges, cinematic warm lighting, subtle analog film grain and vignette. Make the people the clear focal point and keep faces natural and faithful to the references. No text, no letters, no watermark, no extra people. Color palette #6B1F2A, #1F3A2E, #F4E8D5, #C9A961.'
const COOLDOWN_MS = 45_000

function corsHeaders(origin: string) {
  return {
    'Access-Control-Allow-Origin': allowedOrigins.has(origin) ? origin : 'null',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  }
}

function json(body: unknown, status = 200, origin = '') {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  })
}

function bogotaDate() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get('origin') || ''

  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders(origin) })
  }
  if (request.method !== 'POST') return json({ error: 'Método no permitido.' }, 405, origin)
  if (!allowedOrigins.has(origin)) return json({ error: 'Origen no autorizado.' }, 403, origin)

  try {
    const accountId = Deno.env.get('CLOUDFLARE_ACCOUNT_ID')
    const apiToken = Deno.env.get('CLOUDFLARE_API_TOKEN')
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!accountId || !apiToken) {
      return json({ error: 'El servicio de imágenes todavía no está configurado.' }, 503, origin)
    }
    if (!supabaseUrl || !serviceRoleKey) throw new Error('Configuración interna incompleta.')

    const body = await request.json().catch(() => null)
    const sessionId = body?.sessionId
    const referenceImages = body?.referenceImages
    if (typeof sessionId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId)) {
      return json({ error: 'No pudimos validar tu sesión. Recarga el calendario e inténtalo de nuevo.' }, 400, origin)
    }
    if (!Array.isArray(referenceImages) || referenceImages.length !== 4 || referenceImages.some((image) => typeof image !== 'string' || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > 1_500_000)) {
      return json({ error: 'Necesitamos las cuatro fotografías del fotomatón para crear un fondo personalizado.' }, 400, origin)
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const { data: visitor, error: visitorError } = await admin
      .from('visitor_sessions')
      .select('session_id')
      .eq('session_id', sessionId)
      .maybeSingle()
    if (visitorError) throw visitorError
    if (!visitor) return json({ error: 'No encontramos tu sesión del calendario. Recarga la página e inténtalo de nuevo.' }, 403, origin)

    const { data: day, error: dayError } = await admin
      .from('advent_days')
      .select('unlock_date, is_published')
      .eq('id', 13)
      .maybeSingle()
    if (dayError) throw dayError
    if (!day || !day.is_published || day.unlock_date > bogotaDate()) {
      return json({ error: 'Este recuerdo todavía no está disponible.' }, 403, origin)
    }

    const now = Date.now()
    const lastRequest = recentRequests.get(sessionId) || 0
    const remaining = COOLDOWN_MS - (now - lastRequest)
    if (remaining > 0) {
      return json({
        error: `Espera ${Math.ceil(remaining / 1000)} segundos antes de generar otra imagen.`,
        retryAfter: Math.ceil(remaining / 1000),
      }, 429, origin)
    }
    recentRequests.set(sessionId, now)

    if (recentRequests.size > 1000) {
      for (const [key, timestamp] of recentRequests) {
        if (now - timestamp > 10 * 60_000) recentRequests.delete(key)
      }
    }

    const form = new FormData()
    form.append('prompt', PROMPT)
    form.append('width', '768')
    form.append('height', '1280')
    for (let index = 0; index < referenceImages.length; index += 1) {
      const encoded = referenceImages[index].split(',')[1]
      const binary = atob(encoded)
      const bytes = new Uint8Array(binary.length)
      for (let offset = 0; offset < binary.length; offset += 1) {
        bytes[offset] = binary.charCodeAt(offset)
      }
      form.append(`input_image_${index}`, new Blob([bytes], { type: 'image/jpeg' }), `reference-${index + 1}.jpg`)
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 90_000)
    let cloudflareResponse: Response
    try {
      cloudflareResponse = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${MODEL}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiToken}`,
          },
          body: form,
          signal: controller.signal,
        },
      )
    } finally {
      clearTimeout(timeout)
    }

    const payload = await cloudflareResponse.json().catch(() => null)
    if (!cloudflareResponse.ok || payload?.success === false) {
      console.error('Cloudflare Workers AI error:', cloudflareResponse.status, payload?.errors?.[0]?.message || 'Unknown error')
      if (cloudflareResponse.status === 429) {
        return json({ error: 'La cuota gratuita de imágenes está ocupada o se agotó por hoy. Inténtalo más tarde.' }, 429, origin)
      }
      if (cloudflareResponse.status === 401 || cloudflareResponse.status === 403) {
        return json({ error: 'El servicio de imágenes no pudo autorizar la solicitud. Revisa la configuración de Cloudflare.' }, 503, origin)
      }
      return json({ error: 'Cloudflare no pudo generar la imagen en este momento. Inténtalo nuevamente.' }, 502, origin)
    }

    const imageBase64 = payload?.result?.image
    if (typeof imageBase64 !== 'string' || imageBase64.length < 1000 || imageBase64.length > 12_000_000) {
      throw new Error('Cloudflare devolvió una imagen vacía o demasiado grande.')
    }

    return json({
      success: true,
      dataUrl: `data:image/jpeg;base64,${imageBase64}`,
      model: MODEL,
    }, 200, origin)
  } catch (error) {
    console.error('day13-ai-wallpaper:', error instanceof Error ? error.message : 'Unknown error')
    if (error instanceof DOMException && error.name === 'AbortError') {
      return json({ error: 'La generación tardó demasiado. Inténtalo nuevamente.' }, 504, origin)
    }
    return json({ error: 'No pudimos generar el fondo navideño. Inténtalo nuevamente.' }, 500, origin)
  }
})
