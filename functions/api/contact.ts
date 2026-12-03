import { isValidPhoneInput, normalizePakistanPhone } from '../../src/lib/clinic-rules';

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
    return jsonResponse({ error: 'Contact service is not configured.' }, 503, cors);
  }

  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > 16_384) {
    return jsonResponse({ error: 'Request payload too large.' }, 413, cors);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request.' }, 400, cors);
  }

  const { fullName, phone, email, message, preferredContact, consentAccepted, turnstileToken } = body;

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

  if (typeof fullName !== 'string' || fullName.trim().length < 2) {
    return jsonResponse({ error: 'Please enter your full name.' }, 400, cors);
  }
  if (typeof phone !== 'string' || !isValidPhoneInput(phone)) {
    return jsonResponse({ error: 'Please enter a valid phone or WhatsApp number.' }, 400, cors);
  }
  if (typeof message !== 'string' || message.trim().length < 5) {
    return jsonResponse({ error: 'Please include a short message.' }, 400, cors);
  }
  if (consentAccepted !== true) {
    return jsonResponse({ error: 'Please acknowledge the privacy consent checkbox.' }, 400, cors);
  }

  try {
    const res = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/contact_inquiries`, {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        full_name: fullName.trim(),
        phone: normalizePakistanPhone(phone),
        email: typeof email === 'string' && email.trim() ? email.trim() : null,
        message: message.trim().slice(0, 1200),
        preferred_contact:
          typeof preferredContact === 'string' && ['whatsapp', 'phone', 'email'].includes(preferredContact)
            ? preferredContact
            : 'whatsapp',
        status: 'new',
      }),
    });
    if (!res.ok) {
      throw new Error('Failed to store contact inquiry');
    }
    const created = (await res.json()) as Array<{ id: string }>;
    return jsonResponse({ ok: true, id: created[0]?.id || 'submitted' }, 201, cors);
  } catch {
    return jsonResponse({ error: 'Unable to send inquiry.' }, 500, cors);
  }
}
