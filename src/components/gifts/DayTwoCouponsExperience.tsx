import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarHeart,
  Check,
  Clock,
  Heart,
  LockKeyhole,
  Sparkles,
  Star,
  Ticket,
  Wine,
} from 'lucide-react'

import type {
  DayTwoCoupon,
  DayTwoCouponId,
  PublicAdventDay,
} from '../../types/advent'

import type {
  AnalyticsMetadata,
  GiftKey,
  TrackedEvent,
} from '../../services/analytics'

import {
  claimDayTwoCoupon,
  getDayTwoCouponClaims,
  type CouponClaim,
} from '../../services/day2Coupons'

import { getOrCreateSessionId } from '../../services/session'

import './DayTwoCouponsExperience.css'

interface Props {
  day: PublicAdventDay
  onTrack: (
    eventName: TrackedEvent,
    dayId?: number,
    metadata?: AnalyticsMetadata,
    explicitGiftKey?: GiftKey,
  ) => void
  previewMode?: boolean
}

const defaultCoupons: DayTwoCoupon[] = [
  {
    id: 'plan',
    title: 'Una cita sorpresa',
    subtitle: 'Tú eliges. Yo me encargo.',
    description:
      'Quiero sacarte de la rutina y regalarte un día que se sienta diferente. De esos en los que perdemos la noción del tiempo, nos reímos por cualquier cosa y terminamos pensando que deberíamos repetirlo. Esta vez quiero encargarme de todo para que tú solo tengas que disfrutar y dejarte sorprender.',
    details: [
      'Escogerás entre tres planes que prepararé pensando en ti.',
      'Yo organizaré cada detalle de nuestra salida.',
      'Habrá comida rica, momentos especiales y un recuerdo nuevo que sea solo nuestro.',
    ],
    buttonText: 'Quiero mi cita',
  },
  {
    id: 'hot',
    title: 'A solas contigo',
    subtitle: 'Que esta noche sea solo nuestra.',
    description:
      'Quiero tenerte cerca, sentir tus besos, perderme en tus abrazos y disfrutar de esa complicidad que aparece cuando estamos solos. Me gustaría preparar un ambiente especial para nosotros, dejar que la conexión haga lo suyo y que cada caricia, cada mirada y cada beso nos recuerden lo mucho que nos gustamos.',
    details: [
      'Un espacio íntimo, cuidado hasta en los pequeños detalles.',
      'Besos largos, caricias, abrazos y esa química que se siente cuando estamos juntos.',
      'Sin expectativas ni presiones: lo disfrutaremos a nuestro ritmo y con lo que ambos queramos.',
    ],
    buttonText: 'Quiero estar contigo',
  },
  {
    id: 'romantic',
    title: 'Un día de amor bonito',
    subtitle: 'Porque me encanta consentirte.',
    description:
      'Quiero que por un día no tengas ninguna duda de lo especial que eres para mí. Llenarte de esos detalles que quizá parecen pequeños, pero que llevan muchísimo cariño detrás. Quiero verte sonreír, abrazarte sin mirar la hora, escucharte, consentirte y recordarte que, incluso en los días más normales, sigues siendo alguien extraordinaria para mí.',
    details: [
      'Flores o un detalle elegido especialmente para ti.',
      'Una carta escrita a mano con cosas que a veces no consigo decirte mirándote a los ojos.',
      'Tiempo solo para nosotros: hablar, reír, abrazarnos y disfrutar de tenernos.',
    ],
    buttonText: 'Quiero mi día bonito',
  },
]

const couponStyles: Record<
  DayTwoCouponId,
  { className: string; label: string }
> = {
  plan: {
    className: 'coupon-plan',
    label: 'PARA UNA AVENTURA',
  },
  hot: {
    className: 'coupon-hot',
    label: 'SOLO PARA NOSOTROS',
  },
  romantic: {
    className: 'coupon-romantic',
    label: 'CON TODO MI CARIÑO',
  },
}

const couponIcons = {
  plan: CalendarHeart,
  hot: Wine,
  romantic: Heart,
}

export default function DayTwoCouponsExperience({
  day,
  onTrack,
  previewMode = false,
}: Props) {
  const coupons = previewMode
    ? defaultCoupons
    : day.content?.coupons?.length
      ? day.content.coupons
      : defaultCoupons

  const [claims, setClaims] = useState<CouponClaim[]>([])
  const [selectedCoupon, setSelectedCoupon] =
    useState<DayTwoCoupon | null>(null)

  const [accessCode, setAccessCode] = useState('')
  const [authorized, setAuthorized] = useState(previewMode)
  const [checkingAccess, setCheckingAccess] = useState(false)

  const [claiming, setClaiming] = useState(false)
  const [confirmClaim, setConfirmClaim] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!previewMode) {
      onTrack('day2_intro_view', 2, {}, 'day_02')
    }
  }, [onTrack, previewMode])

  const getClaim = (couponId: DayTwoCouponId) =>
    claims.find((claim) => claim.coupon_id === couponId)

  const handleAccess = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (checkingAccess) return

    const cleanCode = accessCode.trim()

    if (!/^\d{6}$/.test(cleanCode)) {
      setError('El código debe tener exactamente seis números.')
      return
    }

    setCheckingAccess(true)
    setError('')

    try {
      const sessionId = getOrCreateSessionId()

      const result = await getDayTwoCouponClaims(
        cleanCode,
        sessionId,
      )

      setClaims(result)
      setAuthorized(true)
      setError('')
    } catch (err) {
      setAuthorized(false)
      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible verificar el acceso.',
      )
    } finally {
      setCheckingAccess(false)
    }
  }

  const openCoupon = (coupon: DayTwoCoupon) => {
    setSelectedCoupon(coupon)
    setConfirmClaim(false)
    setError('')

    if (!previewMode) {
      onTrack(
        'day2_coupon_open',
        2,
        { interaction: coupon.id },
        'day_02',
      )
    }
  }

  const handleClaim = async () => {
    if (previewMode) return
    if (!selectedCoupon || claiming || !authorized) return
    if (getClaim(selectedCoupon.id)) return

    setClaiming(true)
    setError('')

    try {
      const sessionId = getOrCreateSessionId()

      const result = await claimDayTwoCoupon(
        selectedCoupon.id,
        sessionId,
        accessCode.trim(),
      )

      setClaims((current) => {
        const filtered = current.filter(
          (item) => item.coupon_id !== selectedCoupon.id,
        )

        return [...filtered, result.claim]
      })
      setConfirmClaim(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible reclamar este cupón.',
      )
    } finally {
      setClaiming(false)
    }
  }

  const closeDetail = () => {
    setSelectedCoupon(null)
    setConfirmClaim(false)
    setError('')
  }

  if (!authorized) {
    return (
      <section className="day-two-experience">
        <motion.div
          className="day-two-access-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="day-two-heading-icon">
            <LockKeyhole size={28} />
            <Sparkles size={15} />
          </div>

          <span className="day-two-eyebrow">
            UNA PEQUEÑA COLECCIÓN PARA TI
          </span>

          <h2>Tres pequeños deseos</h2>

          <div className="day-two-divider">
            <span />
            <Heart size={13} fill="currentColor" />
            <span />
          </div>

          <p className="day-two-access-message">
            Preparé tres cupones para ti. Cada uno es una excusa
            diferente para consentirte, hacerte sonreír y compartir
            algo bonito juntos.
          </p>

          <p className="day-two-access-secondary">
            Este pequeño espacio es solo para ti. Introduce el
            código que te compartí para descubrir tus regalos.
          </p>

          <form
            className="day-two-access-form"
            onSubmit={handleAccess}
          >
            <label htmlFor="day-two-access-code">
              TU CÓDIGO PRIVADO
            </label>

            <input
              id="day-two-access-code"
              type="password"
              inputMode="numeric"
              pattern="[0-9]{6}"
              autoComplete="off"
              value={accessCode}
              onChange={(event) => {
                setAccessCode(
                  event.target.value.replace(/\D/g, '').slice(0, 6)
                )
                setError('')
              }}
              placeholder="Ingresa los 6 números"
              maxLength={6}
              disabled={checkingAccess}
            />

            <button
              type="submit"
              className="day-two-access-button"
              disabled={checkingAccess || accessCode.length !== 6}
            >
              {checkingAccess ? (
                'Verificando...'
              ) : (
                <>
                  <LockKeyhole size={16} />
                  Descubrir mis cupones
                </>
              )}
            </button>
          </form>

          {error && (
            <p className="day-two-error" role="alert">
              {error}
            </p>
          )}

          <div className="day-two-validity">
            <Heart size={13} />
            <span>Preparado especialmente para ti.</span>
          </div>
        </motion.div>
      </section>
    )
  }

  return (
    <section className="day-two-experience">
      <AnimatePresence mode="wait">
        {!selectedCoupon ? (
          <motion.div
            key="coupon-collection"
            className="day-two-collection"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <div className="day-two-heading">
              <motion.div
                className="day-two-heading-icon"
                initial={{ rotate: -15, scale: 0.7 }}
                animate={{ rotate: 0, scale: 1 }}
              >
                <Ticket size={30} />
                <Sparkles size={15} />
              </motion.div>

              <span className="day-two-eyebrow">
                UNA PEQUEÑA COLECCIÓN PARA TI
              </span>

              <h2>Tres pequeños deseos</h2>

              <div className="day-two-divider">
                <span />
                <Heart size={13} fill="currentColor" />
                <span />
              </div>

              <p>
                Preparé tres cupones para ti. Cada uno es una
                excusa diferente para consentirte, hacerte sonreír
                y compartir algo bonito juntos.
              </p>

              <p className="day-two-intro-secondary">
                No tienes que utilizarlos todos hoy. Guárdalos,
                elige tu momento y reclámalos cuando quieras.
              </p>
            </div>

            <div className="day-two-single-use-notice" role="note">
              <AlertTriangle size={19} />
              <div>
                <strong>IMPORTANTE: CUPONES DE UN SOLO USO</strong>
                <p>
                  Cada cupón es una promesa que puedes guardar para el momento que quieras. Solo podrás reclamar cada uno una vez; cuando lo hagas, quedará reservado para ti. Después de disfrutarlo, pasará a ser un recuerdo nuestro y no podrá volver a utilizarse.
                </p>
              </div>
            </div>

            <div className="day-two-coupon-list">
              {coupons.map((coupon, index) => {
                const style = couponStyles[coupon.id]
                const Icon = couponIcons[coupon.id]
                const claim = getClaim(coupon.id)

                return (
                  <motion.button
                    key={coupon.id}
                    type="button"
                    className={`day-two-coupon ${style.className}`}
                    onClick={() => openCoupon(coupon)}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + index * 0.12 }}
                    whileHover={{
                      y: -5,
                      rotate: index === 1 ? 1 : -1,
                    }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="coupon-side-label">
                      {style.label}
                    </span>

                    <span className="coupon-icon">
                      <Icon size={25} />
                    </span>

                    <span className="coupon-main">
                      <span className="coupon-number">
                        CUPÓN Nº 0{index + 1}
                      </span>

                      <strong>{coupon.title}</strong>

                      <span className="coupon-subtitle">
                        {coupon.subtitle}
                      </span>
                    </span>

                    <span className="coupon-status">
                      {claim ? (
                        <>
                          <Check size={13} />
                          {claim.status === 'redeemed'
                            ? 'CANJEADO'
                            : 'RECLAMADO'}
                        </>
                      ) : (
                        <>
                          <Sparkles size={13} />
                          ABRIR
                        </>
                      )}
                    </span>

                    <span className="coupon-perforation" />
                  </motion.button>
                )
              })}
            </div>

            <div className="day-two-validity">
              <Star size={13} />
              <span>
                Válidos por tiempo indefinido · Canjeables por
                momentos juntos.
              </span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={selectedCoupon.id}
            className={`day-two-detail ${couponStyles[selectedCoupon.id].className}`}
            initial={{ opacity: 0, rotateY: -12, scale: 0.94 }}
            animate={{ opacity: 1, rotateY: 0, scale: 1 }}
            exit={{ opacity: 0, rotateY: 10, scale: 0.94 }}
            transition={{ duration: 0.4 }}
          >
            <button
              type="button"
              className="day-two-detail-back"
              onClick={closeDetail}
            >
              <ArrowLeft size={16} />
              Volver a los cupones
            </button>

            <div className="day-two-detail-card">
              <div className="day-two-detail-decoration">
                <Sparkles size={17} />
                <Heart size={22} fill="currentColor" />
                <Sparkles size={17} />
              </div>

              <span className="day-two-detail-eyebrow">
                {couponStyles[selectedCoupon.id].label}
              </span>

              <h2>{selectedCoupon.title}</h2>

              <p className="day-two-detail-subtitle">
                {selectedCoupon.subtitle}
              </p>

              <div className="day-two-detail-divider">
                <span />
                <Heart size={13} fill="currentColor" />
                <span />
              </div>

              <p className="day-two-detail-description">
                {selectedCoupon.description}
              </p>

              <ul className="day-two-detail-list">
                {selectedCoupon.details.map((detail, index) => (
                  <li key={`${selectedCoupon.id}-${index}`}>
                    <Heart size={13} fill="currentColor" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>

              <div className="day-two-single-use-notice day-two-single-use-detail" role="note">
                <AlertTriangle size={19} />
                <div>
                  <strong>UNA SOLA OPORTUNIDAD PARA HACERLO REALIDAD</strong>
                  <p>
                    Este cupón es de una sola oportunidad. Al reclamarlo quedará reservado para ti y, cuando lo hagamos realidad, figurará como utilizado. Elige el momento; yo me encargo de que valga la pena.
                  </p>
                </div>
              </div>

              <div className="day-two-detail-note">
                <Clock size={15} />
                <span>
                  Sin fecha de vencimiento. Lo reclamamos hoy
                  y elegimos juntos cuándo disfrutarlo.
                </span>
              </div>

              {(() => {
                const claim = getClaim(selectedCoupon.id)

                if (previewMode) {
                  return (
                    <div className="day-two-preview-notice" role="status">
                      <Sparkles size={20} />
                      <div>
                        <strong>VISTA PREVIA LOCAL</strong>
                        <p>
                          Puedes revisar este cupón, pero los reclamos
                          estarán disponibles cuando llegue su fecha de apertura.
                        </p>
                      </div>
                    </div>
                  )
                }

                if (claim) {
                  return (
                    <div className="day-two-claimed">
                      <Check size={20} />

                      <strong>
                        {claim.status === 'redeemed'
                          ? 'Este cupón ya fue disfrutado'
                          : '¡Cupón reclamado!'}
                      </strong>

                      <span>
                        {claim.status === 'redeemed'
                          ? 'Un recuerdo bonito más para nosotros.'
                          : 'Ahora solo falta elegir nuestro momento.'}
                      </span>
                    </div>
                  )
                }

                return confirmClaim ? (
                  <div className="day-two-claim-confirmation" role="alert">
                    <div className="day-two-claim-confirmation-text">
                      <AlertTriangle size={20} />
                      <div>
                        <strong>{'\u00bfEst\u00e1s segura de reclamarlo?'}</strong>
                        <p>
                          Este cupón solo se puede reclamar una vez.
                          No podrás solicitar otro igual después.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="day-two-claim-button"
                      onClick={handleClaim}
                      disabled={claiming}
                    >
                      {claiming ? (
                        <span>Reclamando...</span>
                      ) : (
                        <>
                          <Check size={17} />
                          S\u00ed, reclamar una sola vez
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="day-two-claim-cancel"
                      onClick={() => setConfirmClaim(false)}
                      disabled={claiming}
                    >
                      Ahora no, todav\u00eda quiero pensarlo
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="day-two-claim-button"
                    onClick={() => setConfirmClaim(true)}
                    disabled={claiming}
                  >
                    <Heart size={17} fill="currentColor" />
                    {selectedCoupon.buttonText}
                  </button>
                )
              })()}

              {error && (
                <p className="day-two-error" role="alert">
                  {error}
                </p>
              )}

              <p className="day-two-detail-footer">
                HECHO CON MUCHO CARIÑO PARA TI
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}