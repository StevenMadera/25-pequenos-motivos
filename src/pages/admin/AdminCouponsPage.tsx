import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  Gift,
  RefreshCw,
  ShieldCheck,
  Ticket,
} from 'lucide-react'

import { supabase } from '../../services/supabase'
import {
  getAdminDayTwoCouponClaims,
  redeemDayTwoCoupon,
  type CouponClaim,
} from '../../services/day2Coupons'
import type { DayTwoCouponId } from '../../types/advent'

const couponNames: Record<DayTwoCouponId, string> = {
  plan: 'Una cita sorpresa',
  hot: 'Una noche sin prisas',
  romantic: 'Un día de amor bonito',
}

function formatDate(value: string | null): string {
  if (!value) return 'Pendiente'

  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Bogota',
  }).format(new Date(value))
}

export default function AdminCouponsPage() {
  const [email, setEmail] = useState('')
  const [claims, setClaims] = useState<CouponClaim[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [redeeming, setRedeeming] = useState<DayTwoCouponId | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadClaims = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true)
    else setLoading(true)

    setError('')
    setSuccess('')

    try {
      const [userResult, result] = await Promise.all([
        supabase.auth.getUser(),
        getAdminDayTwoCouponClaims(),
      ])

      if (userResult.error) throw userResult.error

      setEmail(userResult.data.user?.email ?? '')
      setClaims(result)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible consultar los cupones.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadClaims()
  }, [loadClaims])

  const handleRedeem = async (couponId: DayTwoCouponId) => {
    if (redeeming) return

    const confirmed = window.confirm(
      `¿Confirmas que el cupón "${couponNames[couponId]}" ya fue canjeado?`,
    )

    if (!confirmed) return

    setRedeeming(couponId)
    setError('')
    setSuccess('')

    try {
      await redeemDayTwoCoupon(couponId)
      setSuccess(`"${couponNames[couponId]}" quedó marcado como canjeado.`)
      await loadClaims(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible registrar el canje.',
      )
    } finally {
      setRedeeming(null)
    }
  }

  const claimedCount = claims.length
  const redeemedCount = claims.filter(
    (claim) => claim.status === 'redeemed',
  ).length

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
          <Link to="/admin/dashboard" className="admin-nav-item">
            <CalendarDays size={18} />
            <span>Resumen general</span>
          </Link>

          <Link to="/admin/calendar" className="admin-nav-item">
            <Ticket size={18} />
            <span>Gestionar calendario</span>
          </Link>

          <div className="admin-nav-item active">
            <Check size={18} />
            <span>Cupones del día 2</span>
          </div>
        </nav>

        <Link to="/admin/dashboard" className="admin-logout-button">
          <ArrowLeft size={17} />
          Volver al resumen
        </Link>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              ADMINISTRACIÓN
            </span>
            <h1>Cupones del día 2</h1>
          </div>

          <div className="admin-user">
            <ShieldCheck size={17} />
            <span>{email}</span>
          </div>
        </header>

        <section className="admin-welcome admin-coupons-welcome">
          <div>
            <span className="admin-topbar-label">
              CONTROL DE RECLAMOS
            </span>
            <h2>Seguimiento de los tres cupones</h2>
            <p>
              Consulta cuáles fueron reclamados y registra cuándo
              se hayan disfrutado.
            </p>
          </div>
        </section>

        <div className="admin-coupon-summary">
          <article>
            <span>Reclamados</span>
            <strong>{claimedCount}</strong>
          </article>
          <article>
            <span>Canjeados</span>
            <strong>{redeemedCount}</strong>
          </article>
          <article>
            <span>Pendientes de canje</span>
            <strong>{claimedCount - redeemedCount}</strong>
          </article>
        </div>

        <div className="admin-coupons-toolbar">
          <p>
            <Ticket size={16} />
            Los cupones no tienen fecha de vencimiento.
          </p>

          <button
            type="button"
            className="admin-refresh-button"
            onClick={() => void loadClaims(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={15}
              className={refreshing ? 'admin-spin' : ''}
            />
            Actualizar
          </button>
        </div>

        {error && (
          <div className="admin-coupon-message error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="admin-coupon-message success" role="status">
            {success}
          </div>
        )}

        {loading ? (
          <div className="admin-loading">
            <div className="admin-loading-spinner" />
            <span>Cargando reclamos...</span>
          </div>
        ) : (
          <section className="admin-coupon-list">
            {(['plan', 'hot', 'romantic'] as const).map((couponId) => {
              const claim = claims.find(
                (item) => item.coupon_id === couponId,
              )

              return (
                <article
                  className="admin-coupon-card"
                  key={couponId}
                >
                  <div className="admin-coupon-card-heading">
                    <div>
                      <span className="admin-topbar-label">
                        CUPÓN {couponId.toUpperCase()}
                      </span>
                      <h3>{couponNames[couponId]}</h3>
                    </div>

                    <span
                      className={`admin-coupon-status ${
                        !claim
                          ? 'not-claimed'
                          : claim.status === 'redeemed'
                            ? 'redeemed'
                            : 'claimed'
                      }`}
                    >
                      {!claim
                        ? 'No reclamado'
                        : claim.status === 'redeemed'
                          ? 'Canjeado'
                          : 'Reclamado'}
                    </span>
                  </div>

                  {claim ? (
                    <>
                      <div className="admin-coupon-dates">
                        <p>
                          <Clock size={15} />
                          <span>
                            Reclamado: {formatDate(claim.claimed_at)}
                          </span>
                        </p>

                        <p>
                          <Check size={15} />
                          <span>
                            Canjeado: {formatDate(claim.redeemed_at)}
                          </span>
                        </p>
                      </div>

                      {claim.status === 'claimed' && (
                        <button
                          type="button"
                          className="admin-coupon-redeem"
                          onClick={() => void handleRedeem(couponId)}
                          disabled={redeeming !== null}
                        >
                          {redeeming === couponId
                            ? 'Registrando...'
                            : 'Marcar como canjeado'}
                        </button>
                      )}
                    </>
                  ) : (
                    <p className="admin-coupon-empty">
                      Todavía no se ha reclamado este cupón.
                    </p>
                  )}
                </article>
              )
            })}
          </section>
        )}
      </section>
    </main>
  )
}