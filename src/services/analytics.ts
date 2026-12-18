import { supabase } from './supabase'

export type TrackedEvent =
  | 'calendar_view'
  | 'gift_open'
  | 'gift_close'
  | 'trap_open'
  | 'trap_wait_click'
  | 'trap_escape_attempt'
  | 'trap_escape_hover'
  | 'trap_video_play'
  | 'trap_sound_enabled'
  | 'trap_sound_muted'
  | 'trap_close'
  | 'welcome_envelope_open'
  | 'welcome_read_start'
  | 'welcome_read_complete'
  | 'welcome_response_start'
  | 'welcome_response_submit'
  | 'welcome_continue'
  | 'welcome_exit'
  | 'day1_intro_start'
  | 'day1_sheet_open'
  | 'day1_sheet_complete'
  | 'day1_sheet_previous'
  | 'day1_read_complete'
  | 'day1_experience_close'
  | 'day2_intro_view'
  | 'day2_coupon_open'
  | 'day2_coupon_claim'
  | 'day2_coupon_redeem'
  | 'day3_intro_view'
  | 'day3_gift_open'
  | 'day3_animation_start'
  | 'day3_animation_complete'
  | 'day3_replay'
  | 'day3_experience_close'
  | 'day7_open'
  | 'day7_message_complete'
  | 'day7_letter_progress'
  | 'day7_media_open'
  | 'day7_light_all'
  | 'day7_wish'
  | 'day7_complete'
  | 'day9_open'
  | 'day9_shake'
  | 'day9_phrase_seen'
  | 'day9_final'
  | 'day9_music'
  | 'day10_open'
  | 'day10_start'
  | 'day10_progress'
  | 'day10_hold_hint'
  | 'day10_auto_write'
  | 'day10_complete'
  | 'day10_pd_written'
  | 'day10_save_image'
  | 'day10_share'
  | 'day11_open'
  | 'day11_start'
  | 'day11_scene'
  | 'day11_feedback'
  | 'day12_open'
  | 'day12_start'
  | 'day12_scene'
  | 'day13_open'
  | 'day13_capture_start'
  | 'day13_capture'
  | 'day13_camera_permission'
  | 'day13_camera_error'
  | 'day13_gallery_select'
  | 'day13_photo_replace'
  | 'day13_photos_complete'
  | 'day13_message_suggestion'
  | 'day13_message_edit'
  | 'day13_wallpaper_generate'
  | 'day13_preview_view'
  | 'day13_preview_edit'
  | 'day13_confirm'
  | 'day13_download'
  | 'day13_upload_success'
  | 'day13_upload_error'
  | 'day13_complete'

export type GiftKey =
  | 'day_00_welcome'
  | 'trap_gift'
  | `day_${string}`

export interface AnalyticsMetadata {
  interaction?: string
  durationSeconds?: number
  attemptNumber?: number
  sheetNumber?: number
}

interface AnalyticsPayload {
  action: 'start' | 'heartbeat' | 'event' | 'exit'
  sessionId: string
  deviceType?: string
  browserFamily?: string
  referrer?: string
  eventName?: TrackedEvent
  dayId?: number
  giftKey?: GiftKey
  metadata?: AnalyticsMetadata
}

export function isAnalyticsDisabled(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.location.origin === 'http://localhost:5173'
  )
}

export async function sendAnalytics(
  payload: AnalyticsPayload,
): Promise<boolean> {
  if (isAnalyticsDisabled()) return true

  try {
    const { error } = await supabase.functions.invoke(
      'track-advent-analytics',
      {
        body: payload,
      },
    )

    if (error) {
      console.error(
        'No se pudo registrar la analítica:',
        error.message,
      )
      return false
    }

    return true
  } catch (error) {
    console.error('Error inesperado enviando analítica:', error)
    return false
  }
}
