import { calculateAvailableSlots, isTreatmentPubliclyVisible } from '../../src/lib/clinic-rules';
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

function buildCorsHeaders(request: Request, env: CloudflareEnv): Record<string, string> {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGIN || '').trim();
  const requestOrigin = new URL(request.url).origin;
  const allowOrigin = allowed && origin === allowed ? allowed : origin === requestOrigin ? origin : '';
  if (!allowOrigin) return {};
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

async function supabaseRestGet<T>(env: CloudflareEnv, pathWithQuery: string): Promise<T[]> {
  const res = await fetch(`${env.SUPABASE_URL!.replace(/\/$/, '')}/rest/v1/${pathWithQuery}`, {
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY!,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY!}`,
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    throw new Error(`Supabase REST error ${res.status}`);
  }
  return (await res.json()) as T[];
}

export async function onRequestOptions(context: PagesContext): Promise<Response> {
  return new Response(null, { status: 204, headers: buildCorsHeaders(context.request, context.env) });
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const cors = buildCorsHeaders(request, env);

  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonResponse({ error: 'Availability service is not configured.' }, 503, cors);
  }

  const url = new URL(request.url);
  const treatmentId = (url.searchParams.get('treatmentId') || '').trim();
  const staffMemberId = (url.searchParams.get('staffMemberId') || '').trim();
  const dateStr = (url.searchParams.get('date') || '').trim();

  if (!treatmentId || !staffMemberId || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return jsonResponse(
      { error: 'treatmentId, staffMemberId, and date (YYYY-MM-DD) are required.' },
      400,
      cors,
    );
  }

  try {
    const [treatments, staffRows, settingsRows, weeklySchedules, exceptions, appointments] =
      await Promise.all([
        supabaseRestGet<Treatment>(
          env,
          `treatments?id=eq.${encodeURIComponent(treatmentId)}&select=id,duration_minutes,is_published,clinical_review_status`,
        ),
        supabaseRestGet<StaffMember>(
          env,
          `staff_members?id=eq.${encodeURIComponent(staffMemberId)}&select=id,is_active,is_bookable`,
        ),
        supabaseRestGet<BookingSettings>(env, `booking_settings?select=*&limit=1`),
        supabaseRestGet<StaffWeeklySchedule>(
          env,
          `staff_weekly_schedules?staff_member_id=eq.${encodeURIComponent(staffMemberId)}&select=*`,
        ),
        supabaseRestGet<StaffScheduleException>(
          env,
          `staff_schedule_exceptions?staff_member_id=eq.${encodeURIComponent(staffMemberId)}&exception_date=eq.${encodeURIComponent(dateStr)}&select=*`,
        ),
        supabaseRestGet<Appointment>(
          env,
          `appointments?staff_member_id=eq.${encodeURIComponent(staffMemberId)}&status=in.(pending,confirmed)&select=id,starts_at,ends_at,status`,
        ),
      ]);

    const treatment = treatments[0];
    const staff = staffRows[0];
    const bookingSettings = settingsRows[0];

    if (!treatment || !isTreatmentPubliclyVisible(treatment) || !staff || !staff.is_active || !staff.is_bookable) {
      return jsonResponse({ error: 'Selected treatment or clinician is not available.' }, 404, cors);
    }

    if (!bookingSettings) {
      return jsonResponse({ date: dateStr, timezone: 'Asia/Karachi', configured: false, slots: [] }, 200, cors);
    }

    const result = calculateAvailableSlots({
      dateStr,
      now: new Date(),
      weeklySchedules,
      exceptions,
      existingAppointments: appointments,
      bookingSettings,
      treatmentDurationMinutes: treatment.duration_minutes,
    });

    return jsonResponse(
      {
        date: dateStr,
        timezone: bookingSettings.timezone || 'Asia/Karachi',
        configured: result.configured,
        slots: result.slots,
      },
      200,
      cors,
    );
  } catch {
    return jsonResponse({ error: 'Unable to verify consultation availability.' }, 500, cors);
  }
}
