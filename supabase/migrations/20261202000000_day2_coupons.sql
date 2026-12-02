-- ============================================================
-- DIA 2: CUPONES PRIVADOS
-- Migracion: 20261202000000_day2_coupons.sql
-- ============================================================

-- ------------------------------------------------------------
-- 1. Tabla de reclamaciones
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.day2_coupon_claims (
    coupon_id text PRIMARY KEY
        CHECK (coupon_id IN ('plan', 'hot', 'romantic')),

    session_id uuid,

    status text NOT NULL DEFAULT 'claimed'
        CHECK (status IN ('claimed', 'redeemed')),

    claimed_at timestamptz NOT NULL DEFAULT now(),
    redeemed_at timestamptz,
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT day2_coupon_redeemed_at_check
        CHECK (
            (status = 'claimed' AND redeemed_at IS NULL)
            OR
            (status = 'redeemed' AND redeemed_at IS NOT NULL)
        )
);

ALTER TABLE public.day2_coupon_claims
    ENABLE ROW LEVEL SECURITY;

-- Acceso exclusivo desde la Edge Function con service_role.
REVOKE ALL ON TABLE public.day2_coupon_claims
    FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.day2_coupon_claims
    TO service_role;


-- ------------------------------------------------------------
-- 2. Tabla de intentos de acceso
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.day2_coupon_access_attempts (
    session_id uuid PRIMARY KEY,

    failed_attempts integer NOT NULL DEFAULT 0
        CHECK (failed_attempts >= 0),

    locked_until timestamptz,
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.day2_coupon_access_attempts
    ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.day2_coupon_access_attempts
    FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.day2_coupon_access_attempts
    TO service_role;


-- ------------------------------------------------------------
-- 3. Funcion atomica de control de intentos
--
-- Acciones:
--   check   = consulta si la sesion esta bloqueada
--   fail    = registra un intento incorrecto
--   success = reinicia el contador tras un codigo correcto
--
-- Limite: 5 intentos, bloqueo de 15 minutos.
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.day2_coupon_access_guard(
    p_session_id uuid,
    p_action text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_attempts integer;
    v_locked_until timestamptz;
    v_now timestamptz := clock_timestamp();
BEGIN
    IF p_session_id IS NULL THEN
        RAISE EXCEPTION 'Session identifier required';
    END IF;

    IF p_action IS NULL OR p_action NOT IN ('check', 'fail', 'success') THEN
        RAISE EXCEPTION 'Invalid action';
    END IF;

    IF p_action = 'check' THEN
        SELECT
            failed_attempts,
            locked_until
        INTO
            v_attempts,
            v_locked_until
        FROM public.day2_coupon_access_attempts
        WHERE session_id = p_session_id;

        IF NOT FOUND THEN
            RETURN jsonb_build_object(
                'allowed', true,
                'retry_after', 0
            );
        END IF;

        IF v_locked_until IS NOT NULL
            AND v_locked_until > v_now THEN

            RETURN jsonb_build_object(
                'allowed', false,
                'retry_after',
                GREATEST(
                    1,
                    CEIL(EXTRACT(EPOCH FROM (v_locked_until - v_now)))::integer
                )
            );
        END IF;

        RETURN jsonb_build_object(
            'allowed', true,
            'retry_after', 0
        );
    END IF;

    IF p_action = 'success' THEN
        SELECT locked_until
        INTO v_locked_until
        FROM public.day2_coupon_access_attempts
        WHERE session_id = p_session_id
        FOR UPDATE;

        IF v_locked_until IS NOT NULL AND v_locked_until > v_now THEN
            RETURN jsonb_build_object(
                'allowed', false,
                'retry_after',
                GREATEST(
                    1,
                    CEIL(EXTRACT(EPOCH FROM (v_locked_until - v_now)))::integer
                )
            );
        END IF;

        UPDATE public.day2_coupon_access_attempts
        SET
            failed_attempts = 0,
            locked_until = NULL,
            updated_at = v_now
        WHERE session_id = p_session_id;

        RETURN jsonb_build_object(
            'allowed', true,
            'retry_after', 0
        );
    END IF;

    -- p_action = 'fail'
    INSERT INTO public.day2_coupon_access_attempts AS attempts (
        session_id,
        failed_attempts,
        locked_until,
        updated_at
    )
    VALUES (
        p_session_id,
        1,
        NULL,
        v_now
    )
    ON CONFLICT (session_id)
    DO UPDATE SET
        failed_attempts = CASE
            WHEN attempts.locked_until IS NOT NULL
                AND attempts.locked_until <= v_now
            THEN 1

            WHEN attempts.locked_until > v_now
            THEN attempts.failed_attempts

            ELSE attempts.failed_attempts + 1
        END,

        locked_until = CASE
            WHEN attempts.locked_until > v_now
            THEN attempts.locked_until

            WHEN (
                CASE
                    WHEN attempts.locked_until IS NOT NULL
                        AND attempts.locked_until <= v_now
                    THEN 1
                    ELSE attempts.failed_attempts + 1
                END
            ) >= 5
            THEN v_now + interval '15 minutes'

            ELSE NULL
        END,

        updated_at = v_now;

    SELECT
        failed_attempts,
        locked_until
    INTO
        v_attempts,
        v_locked_until
    FROM public.day2_coupon_access_attempts
    WHERE session_id = p_session_id;

    RETURN jsonb_build_object(
        'allowed', false,
        'attempts', v_attempts,
        'retry_after',
        CASE
            WHEN v_locked_until IS NOT NULL AND v_locked_until > v_now
            THEN GREATEST(
                1,
                CEIL(EXTRACT(EPOCH FROM (v_locked_until - v_now)))::integer
            )
            ELSE 0
        END
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.day2_coupon_access_guard(uuid, text)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.day2_coupon_access_guard(uuid, text)
    TO service_role;


-- ------------------------------------------------------------
-- 4. Restriccion de eventos analiticos
-- Conserva los eventos existentes y agrega los del Dia 2.
-- ------------------------------------------------------------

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
                'day2_coupon_redeem'
            ]::text[]
        )
    );

-- ============================================================
-- FIN DE MIGRACION
-- ============================================================