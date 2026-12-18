import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
})
const isUuid = (value: unknown): value is string => typeof value === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)

function bogotaDate() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(p => [p.type, p.value]))
  return `${values.year}-${values.month}-${values.day}`
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (!['GET', 'POST'].includes(request.method)) return json({ error: 'Método no permitido.' }, 405)
  try {
    const url = Deno.env.get('SUPABASE_URL')
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!url || !serviceKey) throw new Error('Configuración incompleta.')
    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })

    if (request.method === 'GET') {
      const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') || ''
      const { data: authData } = await admin.auth.getUser(token)
      if (!authData.user) return json({ error: 'Acceso no autorizado.' }, 401)
      const { data: allowed, error: allowedError } = await admin.from('admin_users').select('user_id').eq('user_id', authData.user.id).maybeSingle()
      if (allowedError) throw allowedError
      if (!allowed) return json({ error: 'Acceso no autorizado.' }, 403)
      const { data: rows, error } = await admin.from('day13_photobooth_submissions')
        .select('id, session_id, photo_paths, strip_path, wallpaper_path, message, frame_style, created_at')
        .order('created_at', { ascending: false }).limit(50)
      if (error) throw error
      const submissions = await Promise.all((rows || []).map(async (row) => {
        const paths = [...row.photo_paths, row.strip_path, row.wallpaper_path]
        const signed = await Promise.all(paths.map(path => admin.storage.from('day13-private').createSignedUrl(path, 300)))
        if (signed.some(item => item.error)) throw new Error('No se pudieron preparar las fotografías privadas.')
        return {
          id: row.id, sessionId: row.session_id, message: row.message, createdAt: row.created_at,
          photos: signed.slice(0, 4).map(item => item.data.signedUrl),
          stripUrl: signed[4].data.signedUrl, wallpaperUrl: signed[5].data.signedUrl,
        }
      }))
      return json({ success: true, submissions })
    }

    const length = Number(request.headers.get('content-length') || 0)
    if (length > 35 * 1024 * 1024) return json({ error: 'El recuerdo supera el tamaño permitido.' }, 413)
    const form = await request.formData()
    const sessionId = form.get('sessionId')
    const message = typeof form.get('message') === 'string' ? String(form.get('message')).trim().slice(0, 120) : ''
    const frameStyle = form.get('frameStyle') === 'vintage' ? 'vintage' : 'vintage'
    if (!isUuid(sessionId)) return json({ error: 'Sesión inválida.' }, 400)
    const { data: visitor, error: visitorError } = await admin.from('visitor_sessions').select('session_id').eq('session_id', sessionId).maybeSingle()
    if (visitorError) throw visitorError
    if (!visitor) return json({ error: 'No se encontró la sesión del calendario. Recarga e inténtalo de nuevo.' }, 403)

    const today = bogotaDate()
    const { data: day, error: dayError } = await admin.from('advent_days').select('unlock_date, is_published').eq('id', 13).maybeSingle()
    if (dayError) throw dayError
    if (!day || !day.is_published || day.unlock_date > today) return json({ error: 'Este recuerdo todavía no está disponible.' }, 403)

    const { count, error: countError } = await admin.from('day13_photobooth_submissions').select('id', { count: 'exact', head: true }).eq('session_id', sessionId).gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
    if (countError) throw countError
    if ((count ?? 0) >= 3) return json({ error: 'Ya guardaste varios recuerdos. Inténtalo mañana si quieres crear otro.' }, 429)

    const names = ['photo1', 'photo2', 'photo3', 'photo4', 'strip', 'wallpaper']
    const limits = [7, 7, 7, 7, 5, 8].map(value => value * 1024 * 1024)
    const files = names.map(name => form.get(name))
    if (files.some((file, index) => !(file instanceof File) || file.type !== 'image/jpeg' || file.size < 1 || file.size > limits[index])) {
      return json({ error: 'Cada fotografía debe ser JPG y respetar el tamaño máximo permitido.' }, 400)
    }

    const id = crypto.randomUUID()
    const paths: string[] = []
    const upload = async (file: File, suffix: string) => {
      const path = `${sessionId}/${id}/${suffix}.jpg`
      const { error } = await admin.storage.from('day13-private').upload(path, file, { contentType: 'image/jpeg', cacheControl: '0', upsert: false })
      if (error) throw error
      paths.push(path)
      return path
    }

    try {
      const photoPaths = await Promise.all(files.slice(0, 4).map((file, index) => upload(file as File, `foto-${index + 1}`)))
      const stripPath = await upload(files[4] as File, 'tira')
      const wallpaperPath = await upload(files[5] as File, 'fondo-iphone')
      const { error: insertError } = await admin.from('day13_photobooth_submissions').insert({
        id, session_id: sessionId, photo_paths: photoPaths, strip_path: stripPath,
        wallpaper_path: wallpaperPath, message, frame_style: frameStyle,
      })
      if (insertError) throw insertError
      return json({ success: true, id })
    } catch (error) {
      if (paths.length) await admin.storage.from('day13-private').remove(paths)
      throw error
    }
  } catch (error) {
    console.error('day13-photobooth:', error instanceof Error ? error.message : 'Error')
    return json({ error: 'No fue posible guardar el fotomatón. Inténtalo de nuevo.' }, 500)
  }
})
