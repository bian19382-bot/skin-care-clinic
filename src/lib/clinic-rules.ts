import type {
  Appointment,
  BookingSettings,
  GalleryCase,
  JournalArticle,
  StaffScheduleException,
  StaffWeeklySchedule,
  Testimonial,
  TimeSlotOption,
  Treatment,
} from '../types/clinic';

export function normalizePakistanPhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, '');
  if (!digits) return '';
  if (digits.startsWith('+92')) return digits;
  if (digits.startsWith('92') && digits.length >= 11) return `+${digits}`;
  if (digits.startsWith('03') && digits.length === 11) return `+92${digits.slice(1)}`;
  if (digits.startsWith('3') && digits.length === 10) return `+92${digits}`;
  return digits;
}

export function isValidPhoneInput(raw: string): boolean {
  const cleaned = raw.replace(/[^\d+]/g, '');
  return cleaned.length >= 10 && cleaned.length <= 15;
}

export function buildWhatsAppHref(phone: string, message?: string): string {
  const normalized = normalizePakistanPhone(phone).replace(/\+/g, '');
  const digits = normalized || '923086283066';
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export const formatWhatsAppLink = buildWhatsAppHref;

export function isTreatmentPubliclyVisible(treatment: Treatment): boolean {
  return treatment.is_published && treatment.clinical_review_status === 'published';
}

export function isGalleryCasePubliclyVisible(item: GalleryCase): boolean {
  return (
    item.is_published &&
    item.publication_status === 'published' &&
    item.consent_status === 'granted'
  );
}

export function isTestimonialPubliclyVisible(item: Testimonial): boolean {
  return item.moderation_status === 'approved' && item.consent_status === 'granted';
}

export function isArticlePubliclyVisible(article: JournalArticle): boolean {
  return (
    article.publication_status === 'published' &&
    article.clinical_review_status === 'published'
  );
}

export function formatPublicPrice(treatment: Treatment): string | null {
  if (treatment.price_display_mode === 'hidden') return null;
  if (treatment.price_display_mode === 'enquiry_only') return 'Available upon consultation';
  if (treatment.price_amount == null || !treatment.currency) return null;
  const formatted = new Intl.NumberFormat('en-PK', {
    maximumFractionDigits: 0,
  }).format(treatment.price_amount);
  if (treatment.price_display_mode === 'starting_at') {
    return `From ${treatment.currency} ${formatted}`;
  }
  return `${treatment.currency} ${formatted}`;
}

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function minutesToHHMM(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function format12HourLabel(mins: number): string {
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Converts a local date YYYY-MM-DD and minutes-from-midnight in PKT (+05:00)
 * into an ISO UTC timestamp string.
 */
export function pktDateTimeToIso(dateStr: string, minutesFromMidnight: number): string {
  const hhmm = minutesToHHMM(minutesFromMidnight);
  return new Date(`${dateStr}T${hhmm}:00+05:00`).toISOString();
}

export function getPktWeekday(dateStr: string): number {
  return new Date(`${dateStr}T12:00:00+05:00`).getUTCDay();
}

export function hasScheduleOverlap(
  schedules: Array<Pick<StaffWeeklySchedule, 'id' | 'weekday' | 'start_time' | 'end_time' | 'is_available'>>,
): boolean {
  const byDay = new Map<number, Array<{ start: number; end: number }>>();
  for (const row of schedules) {
    if (!row.is_available) continue;
    const start = timeToMinutes(row.start_time);
    const end = timeToMinutes(row.end_time);
    if (end <= start) return true;
    const existing = byDay.get(row.weekday) ?? [];
    for (const block of existing) {
      if (start < block.end && end > block.start) {
        return true;
      }
    }
    existing.push({ start, end });
    byDay.set(row.weekday, existing);
  }
  return false;
}

export interface SlotCalculationParams {
  dateStr: string; // YYYY-MM-DD in Asia/Karachi
  now: Date;
  weeklySchedules: StaffWeeklySchedule[];
  exceptions: StaffScheduleException[];
  existingAppointments: Appointment[];
  bookingSettings: BookingSettings;
  treatmentDurationMinutes?: number | null;
}

export function calculateAvailableSlots({
  dateStr,
  now,
  weeklySchedules,
  exceptions,
  existingAppointments,
  bookingSettings,
  treatmentDurationMinutes,
}: SlotCalculationParams): {
  configured: boolean;
  slots: TimeSlotOption[];
} {
  if (!bookingSettings.allow_public_requests) {
    return { configured: false, slots: [] };
  }

  const slotDuration =
    treatmentDurationMinutes && treatmentDurationMinutes > 0
      ? treatmentDurationMinutes
      : bookingSettings.slot_duration_minutes;

  if (!slotDuration || slotDuration <= 0 || weeklySchedules.length === 0) {
    return { configured: false, slots: [] };
  }

  // Check maximum advance booking window
  if (bookingSettings.maximum_advance_days != null) {
    const todayPkt = new Date(now.getTime() + 5 * 3600 * 1000).toISOString().slice(0, 10);
    const diffDays = Math.floor(
      (new Date(`${dateStr}T00:00:00Z`).getTime() - new Date(`${todayPkt}T00:00:00Z`).getTime()) /
        86400000,
    );
    if (diffDays < 0 || diffDays > bookingSettings.maximum_advance_days) {
      return { configured: true, slots: [] };
    }
  }

  const exception = exceptions.find((ex) => ex.exception_date === dateStr);
  if (exception && exception.exception_type === 'unavailable') {
    return { configured: true, slots: [] };
  }

  let windows: Array<{ start: number; end: number; breakStart: number | null; breakEnd: number | null }> = [];
  if (exception && exception.exception_type === 'special_hours' && exception.start_time && exception.end_time) {
    windows = [
      {
        start: timeToMinutes(exception.start_time),
        end: timeToMinutes(exception.end_time),
        breakStart: null,
        breakEnd: null,
      },
    ];
  } else {
    const weekday = getPktWeekday(dateStr);
    windows = weeklySchedules
      .filter((w) => w.weekday === weekday && w.is_available)
      .map((w) => ({
        start: timeToMinutes(w.start_time),
        end: timeToMinutes(w.end_time),
        breakStart: w.break_start ? timeToMinutes(w.break_start) : null,
        breakEnd: w.break_end ? timeToMinutes(w.break_end) : null,
      }));
  }

  const buffer = Math.max(0, bookingSettings.buffer_minutes || 0);
  const leadMs = Math.max(0, bookingSettings.minimum_lead_minutes ?? 60) * 60 * 1000;
  const minAllowedStartMs = now.getTime() + leadMs;

  const activeBookings = existingAppointments
    .filter((appt) => appt.status === 'pending' || appt.status === 'confirmed')
    .map((appt) => ({
      startMs: new Date(appt.starts_at).getTime(),
      endMs: new Date(appt.ends_at).getTime() + buffer * 60 * 1000,
    }));

  const slots: TimeSlotOption[] = [];

  for (const win of windows) {
    let cursor = win.start;
    while (cursor + slotDuration <= win.end) {
      const slotEnd = cursor + slotDuration;

      // Skip break overlap
      const hitsBreak =
        win.breakStart != null &&
        win.breakEnd != null &&
        cursor < win.breakEnd &&
        slotEnd > win.breakStart;

      if (!hitsBreak) {
        const startsAt = pktDateTimeToIso(dateStr, cursor);
        const endsAt = pktDateTimeToIso(dateStr, slotEnd);
        const startMs = new Date(startsAt).getTime();
        const endMs = new Date(endsAt).getTime();

        const respectsLead = startMs >= minAllowedStartMs;
        const hasCollision = activeBookings.some(
          (b) => startMs < b.endMs && endMs + buffer * 60 * 1000 > b.startMs,
        );

        if (respectsLead && !hasCollision) {
          slots.push({
            startsAt,
            endsAt,
            label: format12HourLabel(cursor),
          });
        }
      }

      cursor += slotDuration + buffer;
    }
  }

  return { configured: true, slots };
}

export function formatPktDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export function maskPhoneNumber(phone: string): string {
  const clean = phone.trim();
  if (clean.length <= 6) return clean;
  return `${clean.slice(0, 4)} •••• ${clean.slice(-3)}`;
}

export function getDisplayInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .map((p) => p.replace(/[^A-Za-z0-9]/g, ''))
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return 'DK';
}

export function validateScheduleException(ex: {
  exception_date: string;
  exception_type: 'unavailable' | 'special_hours';
  start_time?: string | null;
  end_time?: string | null;
}): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ex.exception_date)) {
    return 'Exception date must use YYYY-MM-DD format.';
  }
  if (ex.exception_type === 'special_hours') {
    if (!ex.start_time || !ex.end_time) {
      return 'Special hours exceptions require both start and end times.';
    }
    if (timeToMinutes(ex.end_time) <= timeToMinutes(ex.start_time)) {
      return 'Special hours end time must be after start time.';
    }
  }
  return null;
}

export interface ImageUrlValidationResult {
  valid: boolean;
  normalized?: string;
  mimeType?: string;
  fileName?: string;
  error?: string;
}

export function validateImageSourceUrl(rawUrl: string): ImageUrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter an image URL.' };
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('data:text/html')) {
    return { valid: false, error: 'Unsafe image URL scheme is not allowed.' };
  }

  if (lower.startsWith('data:image/')) {
    const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif|svg\+xml))(?:;[^,]*)?,/i.exec(trimmed);
    if (!match) {
      return { valid: false, error: 'Only PNG, JPEG, WEBP, GIF, or SVG data image URLs are supported.' };
    }
    const mime = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
    const ext = mime === 'image/svg+xml' ? 'svg' : mime.split('/')[1] || 'png';
    return {
      valid: true,
      normalized: trimmed,
      mimeType: mime,
      fileName: `linked-image.${ext}`,
    };
  }

  // Allow root-relative local asset URLs like /assets/... (but reject protocol-relative //)
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) {
      return { valid: false, error: 'Please include https:// or http:// in external image URLs.' };
    }
    const cleanPath = trimmed.split('?')[0].split('#')[0];
    const baseName = cleanPath.split('/').pop() || 'clinic-image.jpg';
    const ext = baseName.split('.').pop()?.toLowerCase();
    const mimeType =
      ext === 'png'
        ? 'image/png'
        : ext === 'webp'
          ? 'image/webp'
          : ext === 'svg'
            ? 'image/svg+xml'
            : ext === 'gif'
              ? 'image/gif'
              : 'image/jpeg';
    return {
      valid: true,
      normalized: trimmed,
      mimeType,
      fileName: baseName,
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, error: 'Image URL must start with https://, http://, or /.' };
    }
    const pathName = parsed.pathname.split('/').pop() || 'external-image.jpg';
    const cleanName = pathName.includes('.') ? pathName : `${pathName}.jpg`;
    const ext = cleanName.split('.').pop()?.toLowerCase();
    const mimeType =
      ext === 'png'
        ? 'image/png'
        : ext === 'webp'
          ? 'image/webp'
          : ext === 'svg'
            ? 'image/svg+xml'
            : ext === 'gif'
              ? 'image/gif'
              : 'image/jpeg';
    return {
      valid: true,
      normalized: parsed.toString(),
      mimeType,
      fileName: decodeURIComponent(cleanName).slice(0, 80) || 'clinic-image.jpg',
    };
  } catch {
    return { valid: false, error: 'Please enter a valid image URL (e.g. https://example.com/photo.jpg).' };
  }
}

export function resolveSiteBannerMediaId(
  clinicSettings: {
    logo_media_id?: string | null;
    doctor_portrait_media_id?: string | null;
    site_banners?: Record<string, string | null> | null;
  } | null | undefined,
  slotKey: string,
  fallbackMediaId?: string | null,
): string | null {
  if (!clinicSettings) return fallbackMediaId ?? null;
  if (slotKey === 'logo_media_id') {
    return clinicSettings.logo_media_id ?? fallbackMediaId ?? null;
  }
  if (slotKey === 'doctor_portrait_media_id') {
    return clinicSettings.doctor_portrait_media_id ?? fallbackMediaId ?? null;
  }
  const assigned = clinicSettings.site_banners?.[slotKey];
  if (assigned) return assigned;
  return fallbackMediaId ?? null;
}


