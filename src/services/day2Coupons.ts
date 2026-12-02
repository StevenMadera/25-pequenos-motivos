import { supabase } from './supabase'
import type { DayTwoCouponId } from '../types/advent'

export type CouponStatus = 'claimed' | 'redeemed'

export interface CouponClaim {
  coupon_id: DayTwoCouponId
  status: CouponStatus
  claimed_at: string
  redeemed_at: string | null
}

interface CouponStatusResponse {
  success: boolean
  claims: CouponClaim[]
  error?: string
}

interface CouponClaimResponse {
  success: boolean
  alreadyClaimed: boolean
  claim: CouponClaim
  error?: string
}

interface AdminStatusResponse {
  success: boolean
  claims: CouponClaim[]
  error?: string
}

interface RedeemResponse {
  success: boolean
  alreadyRedeemed: boolean
  claim: CouponClaim
  error?: string
}

function getErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message || fallback
  }

  return fallback
}

export async function getDayTwoCouponClaims(
  accessCode: string,
  sessionId: string,
): Promise<CouponClaim[]> {
  const { data, error } =
    await supabase.functions.invoke<CouponStatusResponse>(
      'day2-coupons',
      {
        body: {
          action: 'status',
          sessionId,
          accessCode,
        },
      },
    )

  if (error) {
    throw new Error(
      getErrorMessage(error, 'No se pudieron consultar los cupones.'),
    )
  }

  if (!data?.success || !Array.isArray(data.claims)) {
    throw new Error(
      data?.error || 'Respuesta inválida del servidor.',
    )
  }

  return data.claims
}

export async function claimDayTwoCoupon(
  couponId: DayTwoCouponId,
  sessionId: string,
  accessCode: string,
): Promise<CouponClaimResponse> {
  const { data, error } =
    await supabase.functions.invoke<CouponClaimResponse>(
      'day2-coupons',
      {
        body: {
          action: 'claim',
          couponId,
          sessionId,
          accessCode,
        },
      },
    )

  if (error) {
    throw new Error(
      getErrorMessage(error, 'No se pudo reclamar el cupón.'),
    )
  }

  if (!data?.success || !data.claim) {
    throw new Error(
      data?.error || 'No se pudo completar la reclamación.',
    )
  }

  return data
}

export async function getAdminDayTwoCouponClaims(): Promise<CouponClaim[]> {
  const { data, error } =
    await supabase.functions.invoke<AdminStatusResponse>(
      'day2-coupons',
      {
        body: { action: 'admin_status' },
      },
    )

  if (error) {
    throw new Error(
      getErrorMessage(error, 'No se pudieron cargar los reclamos.'),
    )
  }

  if (!data?.success || !Array.isArray(data.claims)) {
    throw new Error(
      data?.error || 'Respuesta inválida del servidor.',
    )
  }

  return data.claims
}

export async function redeemDayTwoCoupon(
  couponId: DayTwoCouponId,
): Promise<RedeemResponse> {
  const { data, error } =
    await supabase.functions.invoke<RedeemResponse>(
      'day2-coupons',
      {
        body: {
          action: 'redeem',
          couponId,
        },
      },
    )

  if (error) {
    throw new Error(
      getErrorMessage(error, 'No se pudo marcar el cupón como canjeado.'),
    )
  }

  if (!data?.success || !data.claim) {
    throw new Error(
      data?.error || 'No se pudo completar el canje.',
    )
  }

  return data
}