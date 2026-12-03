import {
  calculateAvailableSlots,
  isTreatmentPubliclyVisible,
  isValidPhoneInput,
  normalizePakistanPhone,
} from '../../src/lib/clinic-rules';
import type {
  Appointment,
  BookingSettings,
  StaffMember,
  StaffScheduleException,
  StaffWeeklySchedule,
  Treatment,
} from '../../src/types/clinic';

export interface CloudflareEnv {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  ALLOWED_ORIGIN?: string;
  TURNSTILE_SECRET_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: CloudflareEnv;
}

function jsonResponse(body: unknown, status = 200, corsHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders,
    },
  });
}

function isOriginAllowed(request: Request, env: CloudflareEnv): { ok: boolean; headers: Record<string, string> } {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGIN || '').trim();
  const requestOrigin = new URL(request.url).origin;
  if (!origin) return { ok: true, headers: {} };
  if (origin === requestOrigin || (allowed && origin === allowed)) {
    return {
      ok: true,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        Vary: 'Origin',
      },
    };
  }
  return { ok: false, headers: {} };
}

async function supabaseRest<T>(
  env: CloudflareEnv,
  pathWithQuery: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers || {});
  headers.set('apikey', env.SUPABASE_SERVICE_ROLE_KEY!);
  headers.set('Authorization', `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY!}`);
  headers.set('Accept', 'application/json');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${env.SUPABASE_URL!.replace(/\/$/, '')}/rest/v1/${pathWithQuery}`, {
    ...init,
    headers,
  });
  if (!res.ok) {
    throw new Error(`Supabase REST error ${res.status}`);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

function randomCode(prefix: string): string {
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `${prefix}-${hex}`;
}

export async function onRequestOptions(context: PagesContext): Promise<Response> {
  const check = isOriginAllowed(context.request, context.env);
  return new Response(null, { status: check.ok ? 204 : 403, headers: check.headers });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const originCheck = isOriginAllowed(request, env);
  if (!originCheck.ok) {
    return jsonResponse({ error: 'Origin not permitted.' }, 403);
  }
  const cors = originCheck.headers;

  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonResponse({ error: 'Booking service is not configured.' }, 503, cors);
  }

  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > 32_768) {
    return jsonResponse({ error: 'Request payload too large.' }, 413, cors);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request.' }, 400, cors);
  }

  const {
    treatmentId,
    staffMemberId,
    startsAt,
    endsAt,
    fullName,
    phone,
    email,
    message,
    preferredContact,
    preferredLocale,
    consentAccepted,
    idempotencyKey,
    turnstileToken,
  } = body;

  if (env.TURNSTILE_SECRET_KEY) {
    if (typeof turnstileToken !== 'string' || !turnstileToken) {
      return jsonResponse({ error: 'Verification check is required.' }, 400, cors);
    }
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: env.TURNSTILE_SECRET_KEY,
        response: turnstileToken,
      }),
    });
    const verifyJson = (await verifyRes.json()) as { success?: boolean };
    if (!verifyJson.success) {
      return jsonResponse({ error: 'Verification check failed.' }, 400, cors);
    }
  }

  if (
    typeof treatmentId !== 'string' ||
    typeof staffMemberId !== 'string' ||
    typeof startsAt !== 'string' ||
    typeof endsAt !== 'string'
  ) {
    return jsonResponse({ error: 'Treatment, specialist, and schedule selection are required.' }, 400, cors);
  }
  if (typeof fullName !== 'string' || fullName.trim().length < 2 || fullName.trim().length > 120) {
    return jsonResponse({ error: 'Please provide your full name.' }, 400, cors);
  }
  if (typeof phone !== 'string' || !isValidPhoneInput(phone)) {
    return jsonResponse({ error: 'Please provide a valid phone or WhatsApp number.' }, 400, cors);
  }
  if (consentAccepted !== true) {
    return jsonResponse({ error: 'Privacy and contact consent is required.' }, 400, cors);
  }

  try {
    // Idempotency replay protection
    if (typeof idempotencyKey === 'string' && idempotencyKey.trim()) {
      const existing = await supabaseRest<Appointment[]>(
        env,
        `appointments?idempotency_key=eq.${encodeURIComponent(idempotencyKey.trim())}&select=public_reference,status,starts_at,ends_at,treatment_id,staff_member_id`,
      );
      if (existing[0]) {
        return jsonResponse(
          {
            publicReference: existing[0].public_reference,
            status: existing[0].status,
            startsAt: existing[0].starts_at,
            endsAt: existing[0].ends_at,
          },
          200,
          cors,
        );
      }
    }

    const pktDateStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Karachi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(startsAt));

    const [treatments, staffRows, settingsRows, weeklySchedules, exceptions, appointments] =
      await Promise.all([
        supabaseRest<Treatment[]>(
          env,
          `treatments?id=eq.${encodeURIComponent(treatmentId)}&select=id,title,duration_minutes,is_published,clinical_review_status`,
        ),
        supabaseRest<StaffMember[]>(
          env,
          `staff_members?id=eq.${encodeURIComponent(staffMemberId)}&select=id,full_name,is_active,is_bookable`,
        ),
        supabaseRest<BookingSettings[]>(env, `booking_settings?select=*&limit=1`),
        supabaseRest<StaffWeeklySchedule[]>(
          env,
          `staff_weekly_schedules?staff_member_id=eq.${encodeURIComponent(staffMemberId)}&select=*`,
        ),
        supabaseRest<StaffScheduleException[]>(
          env,
          `staff_schedule_exceptions?staff_member_id=eq.${encodeURIComponent(staffMemberId)}&exception_date=eq.${encodeURIComponent(pktDateStr)}&select=*`,
        ),
        supabaseRest<Appointment[]>(
          env,
          `appointments?staff_member_id=eq.${encodeURIComponent(staffMemberId)}&status=in.(pending,confirmed)&select=id,starts_at,ends_at,status`,
        ),
      ]);

    const treatment = treatments[0];
    const staff = staffRows[0];
    const bookingSettings = settingsRows[0];

    if (!treatment || !isTreatmentPubliclyVisible(treatment) || !staff || !staff.is_active || !staff.is_bookable || !bookingSettings) {
      return jsonResponse({ error: 'Selected treatment or specialist is currently unavailable.' }, 400, cors);
    }

    const availability = calculateAvailableSlots({
      dateStr: pktDateStr,
      now: new Date(),
      weeklySchedules,
      exceptions,
      existingAppointments: appointments,
      bookingSettings,
      treatmentDurationMinutes: treatment.duration_minutes,
    });

    const matchingSlot = availability.slots.find((s) => s.startsAt === startsAt && s.endsAt === endsAt);
    if (!matchingSlot) {
      return jsonResponse(
        { error: 'The selected time slot is no longer available. Please choose another available time.' },
        409,
        cors,
      );
    }

    const normalizedPhone = normalizePakistanPhone(phone);
    const existingPatients = await supabaseRest<Array<{ id: string }>>(
      env,
      `patients?phone=eq.${encodeURIComponent(normalizedPhone)}&select=id&limit=1`,
    );

    let patientId = existingPatients[0]?.id;
    if (!patientId) {
      const insertedPatients = await supabaseRest<Array<{ id: string }>>(env, 'patients', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          patient_code: randomCode('DK'),
          full_name: fullName.trim(),
          phone: normalizedPhone,
          email: typeof email === 'string' && email.trim() ? email.trim() : null,
          preferred_locale: preferredLocale === 'ur' ? 'ur' : 'en',
          preferred_contact:
            typeof preferredContact === 'string' && ['whatsapp', 'phone', 'email'].includes(preferredContact)
              ? preferredContact
              : 'whatsapp',
          contact_consent_at: new Date().toISOString(),
          created_from: 'website_booking',
        }),
      });
      patientId = insertedPatients[0].id;
    }

    const publicReference = randomCode('REQ');
    const createdAppts = await supabaseRest<Appointment[]>(env, 'appointments', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        public_reference: publicReference,
        patient_id: patientId,
        treatment_id: treatment.id,
        staff_member_id: staff.id,
        starts_at: matchingSlot.startsAt,
        ends_at: matchingSlot.endsAt,
        timezone: bookingSettings.timezone || 'Asia/Karachi',
        status: 'pending',
        patient_message:
          typeof message === 'string' && message.trim() ? message.trim().slice(0, 500) : null,
        source: 'website',
        idempotency_key:
          typeof idempotencyKey === 'string' && idempotencyKey.trim() ? idempotencyKey.trim() : null,
      }),
    });

    const createdAppt = createdAppts[0];
    await supabaseRest(env, 'appointment_events', {
      method: 'POST',
      body: JSON.stringify({
        appointment_id: createdAppt.id,
        event_type: 'created',
        old_status: null,
        new_status: 'pending',
        old_starts_at: null,
        new_starts_at: createdAppt.starts_at,
        actor_user_id: null,
        summary: 'Appointment request submitted online (Pending confirmation).',
      }),
    });

    return jsonResponse(
      {
        publicReference,
        status: 'pending',
        startsAt: createdAppt.starts_at,
        endsAt: createdAppt.ends_at,
        treatmentTitle: treatment.title,
        staffName: staff.full_name,
      },
      201,
      cors,
    );
  } catch {
    return jsonResponse({ error: 'Unable to submit appointment request.' }, 500, cors);
  }
}
