import type { DayFourReason } from '../data/dayFourReasons'

export type AdventDayState =
  | 'locked'
  | 'pending'
  | 'available'

export type DayTwoCouponId = 'plan' | 'hot' | 'romantic'

export interface DayTwoCoupon {
  id: DayTwoCouponId
  title: string
  subtitle: string
  description: string
  details: string[]
  buttonText: string
}

export interface AdventDayContent {
  title?: string
  message?: string
  detail?: string
  closing?: string
  coupons?: DayTwoCoupon[]
  reasons?: DayFourReason[]
}

export interface PublicAdventDay {
  id: number
  unlockDate: string
  state: AdventDayState
  content?: AdventDayContent
}

export interface AdventCalendarResponse {
  serverDate: string
  timezone: string
  calendarStart: string
  calendarEnd: string
  days: PublicAdventDay[]
}
