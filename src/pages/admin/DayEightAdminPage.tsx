import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { supabase } from '../../services/supabase'

export default function DayEightAdminPage() {
  const [photo, setPhoto] = useState('')
  const [caption, setCaption] = useState('')
  const [updated, setUpdated] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    const { data, error: invokeError } = await supabase.functions.invoke('day8-photo', { method: 'GET' })
    if (invokeError || data?.error) setError(data?.error || invokeError?.message || 'No se pudo cargar la fotografía.')
    else { setPhoto(data?.photoUrl || ''); setCaption(data?.caption || ''); setUpdated(data?.updatedAt || '') }
    setLoading(false)
  }
  useEffect(() => { void load() }, [])
  return <main className="admin-page" style={{maxWidth:760,margin:'0 auto',padding:24}}>
    <Link to="/admin/dashboard" style={{display:'inline-flex',gap:8,alignItems:'center',marginBottom:24}}><ArrowLeft size={17}/> Volver al panel</Link>
    <h1>Recuerdo privado · Día 8</h1>
    <p>Esta fotografía se sirve mediante una URL firmada de corta duración. No es pública.</p>
    {loading ? <p>Cargando fotografía…</p> : error ? <p role="alert">{error}</p> : photo ? <section>
      <img src={photo} alt="Fotografía privada guardada en el Día 8" style={{display:'block',width:'min(100%,480px)',borderRadius:8,boxShadow:'0 12px 35px #0002'}}/>
      {caption && <p>{caption}</p>}
      {updated && <small>Última actualización: {new Date(updated).toLocaleString('es-CO',{timeZone:'America/Bogota'})}</small>}
    </section> : <p>Todavía no se ha guardado ninguna fotografía.</p>}
    <p><button type="button" onClick={() => void load()}><RefreshCw size={15}/> Actualizar</button></p>
  </main>
}
