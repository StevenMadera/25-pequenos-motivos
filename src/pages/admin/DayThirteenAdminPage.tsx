import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { supabase } from '../../services/supabase'

interface Submission {
  id: string
  sessionId: string
  message: string
  createdAt: string
  photos: string[]
  stripUrl: string
  wallpaperUrl: string
}

export default function DayThirteenAdminPage() {
  const [items, setItems] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    const { data, error: invokeError } = await supabase.functions.invoke('day13-photobooth', { method: 'GET' })
    if (invokeError || data?.error) setError(data?.error || invokeError?.message || 'No se pudieron cargar los recuerdos.')
    else setItems(data?.submissions || [])
    setLoading(false)
  }
  useEffect(() => { void load() }, [])
  return <main className="admin-page" style={{maxWidth:1100,margin:'0 auto',padding:24}}>
    <Link to="/admin/dashboard" style={{display:'inline-flex',gap:8,alignItems:'center',marginBottom:24}}><ArrowLeft size={17}/> Volver al panel</Link>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}>
      <div><h1>Fotomatón privado · Día 13</h1><p>Recuerdos que ella confirmó y envió desde el fotomatón.</p></div>
      <button type="button" onClick={() => void load()}><RefreshCw size={15}/> Actualizar</button>
    </div>
    {loading ? <p>Cargando recuerdos…</p> : error ? <p role="alert">{error}</p> : items.length === 0 ? <p>Todavía no ha enviado ningún fotomatón.</p> : <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:20,marginTop:24}}>
      {items.map(item => <article key={item.id} style={{padding:16,border:'1px solid #d8c8b2',borderRadius:12,background:'#fffaf0'}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:10,marginBottom:12}}><strong>Recuerdo recibido</strong><small>{new Date(item.createdAt).toLocaleString('es-CO',{timeZone:'America/Bogota'})}</small></div>
        <img src={item.wallpaperUrl} alt="Fondo de pantalla enviado" style={{display:'block',width:'min(100%,230px)',maxHeight:430,objectFit:'contain',margin:'0 auto 12px',background:'#eee'}}/>
        <img src={item.stripUrl} alt="Tira del fotomatón" style={{display:'block',width:'min(100%,190px)',maxHeight:440,objectFit:'contain',margin:'0 auto 12px',background:'#eee'}}/>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:5,marginBottom:12}}>{item.photos.map((photo,index)=><img key={index} src={photo} alt={`Foto original ${index+1}`} style={{width:'100%',aspectRatio:'1',objectFit:'cover'}}/>)}</div>
        {item.message && <p style={{fontStyle:'italic',textAlign:'center'}}>{item.message}</p>}
        <small>Sesión: {item.sessionId.slice(0,8)}</small>
      </article>)}
    </div>}
  </main>
}
