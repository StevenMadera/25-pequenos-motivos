-- ============================================================
-- DIA 9: BOLA DE NIEVE INTERACTIVA
-- Conserva los eventos de las experiencias anteriores y agrega
-- los eventos de la bola de nieve.
-- ============================================================

ALTER TABLE public.analytics_events
    DROP CONSTRAINT IF EXISTS analytics_events_event_name_check;

ALTER TABLE public.analytics_events
    ADD CONSTRAINT analytics_events_event_name_check
    CHECK (
        event_name = ANY (
            ARRAY[
                'page_view',
                'page_exit',
                'heartbeat',
                'calendar_view',
                'gift_open',
                'gift_close',
                'trap_open',
                'trap_wait_click',
                'trap_escape_attempt',
                'trap_escape_hover',
                'trap_video_play',
                'trap_sound_enabled',
                'trap_sound_muted',
                'trap_close',
                'welcome_envelope_open',
                'welcome_read_start',
                'welcome_read_complete',
                'welcome_response_start',
                'welcome_response_submit',
                'welcome_continue',
                'welcome_exit',
                'day1_intro_start',
                'day1_sheet_open',
                'day1_sheet_complete',
                'day1_sheet_previous',
                'day1_read_complete',
                'day1_experience_close',
                'day2_intro_view',
                'day2_coupon_open',
                'day2_coupon_claim',
                'day2_coupon_redeem',
                'day3_intro_view',
                'day3_gift_open',
                'day3_animation_start',
                'day3_animation_complete',
                'day3_replay',
                'day3_experience_close',
                'day7_open',
                'day7_message_complete',
                'day7_letter_progress',
                'day7_media_open',
                'day7_light_all',
                'day7_wish',
                'day7_complete',
                'day9_open',
                'day9_shake',
                'day9_phrase_seen',
                'day9_final',
                'day9_music'
            ]::text[]
        )
    );

-- ============================================================
-- FIN DE MIGRACION
-- ============================================================
