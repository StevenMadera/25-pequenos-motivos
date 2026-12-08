import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-session-id',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
})
const isUuid = (v: unknown): v is string => typeof v === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v)

function bogotaDate() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(p => [p.type, p.value]))
  return { date: `${values.year}-${values.month}-${values.day}`, hour: Number(new Intl.DateTimeFormat('en-US', {timeZone:'America/Bogota',hour:'2-digit',hourCycle:'h23'}).format(new Date())) }
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (!['GET', 'POST'].includes(request.method)) return json({ error: 'Método no permitido.' }, 405)
  try {
    const url = Deno.env.get('SUPABASE_URL')
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
    if (!url || !serviceKey || !anonKey) throw new Error('Configuración incompleta.')
    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })

    if (request.method === 'GET') {
      const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') || ''
      const { data: userData } = await admin.auth.getUser(token)
      if (userData.user) {
        const { data: allowed } = await admin.from('admin_users').select('user_id').eq('user_id', userData.user.id).maybeSingle()
        if (!allowed) return json({ error: 'Acceso no autorizado.' }, 403)
        const { data: row, error } = await admin.from('day8_photo').select('object_path, caption, updated_at').eq('id', true).maybeSingle()
        if (error) throw error
        if (!row) return json({ saved: false })
        const { data: signed, error: signedError } = await admin.storage.from('day8-private').createSignedUrl(row.object_path, 60 * 5)
        if (signedError) throw signedError
        return json({ saved: true, photoUrl: signed.signedUrl, caption: row.caption, updatedAt: row.updated_at })
      }
      const { data: row, error } = await admin.from('day8_photo').select('object_path, caption').eq('id', true).maybeSingle()
      if (error) throw error
      if (!row) return json({ saved: false })
      const { date } = bogotaDate()
      if (date >= '2026-12-25') {
        const { data: signed, error: signedError } = await admin.storage.from('day8-private').createSignedUrl(row.object_path, 60 * 5)
        if (signedError) throw signedError
        return json({ saved: true, revealed: true, photoUrl: signed.signedUrl, caption: row.caption })
      }
      return json({ saved: true, revealed: false })
    }

    const rawLength = Number(request.headers.get('content-length') || 0)
    if (rawLength > 9 * 1024 * 1024) return json({ error: 'La fotografía supera el tamaño permitido.' }, 413)
    const form = await request.formData()
    const file = form.get('photo')
    const sessionId = form.get('sessionId')
    const caption = typeof form.get('caption') === 'string' ? String(form.get('caption')).trim().slice(0, 24) : ''
    if (!(file instanceof File) || file.type !== 'image/jpeg' || file.size < 1 || file.size > 8 * 1024 * 1024) {
      return json({ error: 'La fotografía debe ser JPG y pesar máximo 8 MB.' }, 400)
    }
    if (!isUuid(sessionId)) return json({ error: 'Sesión inválida.' }, 400)
    const { date, hour } = bogotaDate()
    if (date > '2026-12-24' || (date === '2026-12-24' && hour >= 24)) {
      return json({ error: 'El plazo para guardar la fotografía terminó.' }, 410)
    }
    const { data: visitor, error: visitorError } = await admin.from('visitor_sessions').select('session_id').eq('session_id', sessionId).maybeSingle()
    if (visitorError) throw visitorError
    if (!visitor) return json({ error: 'No se encontró la sesión del calendario. Recarga la página e inténtalo de nuevo.' }, 403)

    const path = 'sealed/memory.jpg'
    const { error: uploadError } = await admin.storage.from('day8-private').upload(path, file, {
      contentType: 'image/jpeg', upsert: true, cacheControl: '0',
    })
    if (uploadError) throw uploadError
    const { error: rowError } = await admin.from('day8_photo').upsert({
      id: true, object_path: path, caption, updated_at: new Date().toISOString(),
    }, { onConflict: 'id' })
    if (rowError) throw rowError
    return json({ success: true })
  } catch (error) {
    console.error('day8-photo:', error instanceof Error ? error.message : 'Error')
    return json({ error: 'No fue posible guardar el recuerdo. Inténtalo de nuevo.' }, 500)
  }
})
