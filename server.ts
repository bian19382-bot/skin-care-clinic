import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  calculateAvailableSlots,
  hasScheduleOverlap,
  isArticlePubliclyVisible,
  isGalleryCasePubliclyVisible,
  isTestimonialPubliclyVisible,
  isTreatmentPubliclyVisible,
  isValidPhoneInput,
  normalizePakistanPhone,
  validateImageSourceUrl,
  validateScheduleException,
} from './src/lib/clinic-rules';
import { SITE_BANNER_SLOTS } from './src/lib/site-banners';
import type {
  AppointmentStatus,
  ConsentStatus,
  ContentLocale,
  ContactPreference,
  GalleryCase,
  PublicationStatus,
  Treatment,
} from './src/types/clinic';
import {
  claimFirstOwnerPassword,
  createSessionToken,
  hashPassword,
  isBootstrapSetupNeeded,
  requireAdminAuth,
  requireRoles,
  verifyLoginAttempt,
  type AuthenticatedRequest,
} from './server/auth';
import { getDb, saveDb } from './server/store';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '5mb' }));

  // Simple in-memory rate limiting for public write endpoints
  const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
  function checkRateLimit(key: string, maxRequests = 20, windowMs = 60_000): boolean {
    const now = Date.now();
    const current = rateLimitMap.get(key);
    if (!current || current.resetAt < now) {
      rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (current.count >= maxRequests) {
      return false;
    }
    current.count += 1;
    return true;
  }

  // =========================================================================
  // PUBLIC API ROUTES (Strict RLS-equivalent filtering, zero patient/PII leak)
  // =========================================================================

  app.get('/api/public/bootstrap', (_req, res) => {
    const db = getDb();
    res.json({
      clinicSettings: db.clinicSettings,
      themeSettings: db.themeSettings.is_published ? db.themeSettings : null,
      serviceCategories: db.serviceCategories.filter((c) => c.is_active).sort((a, b) => a.sort_order - b.sort_order),
      treatments: db.treatments.filter(isTreatmentPubliclyVisible),
      packages: db.packages.filter((p) => p.is_published && p.publication_status === 'published'),
      staffMembers: db.staffMembers
        .filter((s) => s.is_active && s.is_public_profile)
        .map((s) => ({
          id: s.id,
          full_name: s.full_name,
          public_title: s.public_title,
          experience_years: s.experience_years,
          credentials: s.credentials,
          bio: s.bio,
          portrait_media_id: s.portrait_media_id,
          is_active: s.is_active,
          is_bookable: s.is_bookable,
          is_public_profile: s.is_public_profile,
          assigned_treatment_ids: s.assigned_treatment_ids,
          sort_order: s.sort_order,
          created_at: s.created_at,
          updated_at: s.updated_at,
        })),
      testimonials: db.testimonials.filter(isTestimonialPubliclyVisible),
      galleryCases: db.galleryCases.filter(isGalleryCasePubliclyVisible),
      journalArticles: db.journalArticles.filter(isArticlePubliclyVisible),
      educationProducts: db.educationProducts.filter(
        (p) => p.publication_status === 'published' && p.clinical_review_status === 'published',
      ),
      contentSections: db.contentSections
        .filter((s) => s.is_enabled)
        .sort((a, b) => a.sort_order - b.sort_order),
      publicMedia: db.mediaAssets.filter((m) => m.visibility === 'public'),
      bookingEnabled: db.bookingSettings.allow_public_requests,
      scheduleConfigured:
        db.staffWeeklySchedules.some((w) => w.is_available) &&
        (db.bookingSettings.slot_duration_minutes ?? 0) > 0,
    });
  });

  app.get('/api/availability', (req, res) => {
    const treatmentId = String(req.query.treatmentId || '');
    const staffMemberId = String(req.query.staffMemberId || '');
    const dateStr = String(req.query.date || '');

    if (!treatmentId || !staffMemberId || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      res.status(400).json({ error: 'treatmentId, staffMemberId, and date (YYYY-MM-DD) are required.' });
      return;
    }

    const db = getDb();
    const treatment = db.treatments.find((t) => t.id === treatmentId && isTreatmentPubliclyVisible(t));
    const staff = db.staffMembers.find((s) => s.id === staffMemberId && s.is_active && s.is_bookable);

    if (!treatment || !staff) {
      res.status(404).json({ error: 'Selected treatment or clinician is not available.' });
      return;
    }

    const result = calculateAvailableSlots({
      dateStr,
      now: new Date(),
      weeklySchedules: db.staffWeeklySchedules.filter((w) => w.staff_member_id === staffMemberId),
      exceptions: db.staffScheduleExceptions.filter((e) => e.staff_member_id === staffMemberId),
      existingAppointments: db.appointments.filter((a) => a.staff_member_id === staffMemberId),
      bookingSettings: db.bookingSettings,
      treatmentDurationMinutes: treatment.duration_minutes,
    });

    res.json({
      date: dateStr,
      timezone: db.bookingSettings.timezone,
      configured: result.configured,
      slots: result.slots,
    });
  });

  app.post('/api/bookings', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`booking:${clientIp}`, 15, 60_000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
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
    } = req.body ?? {};

    if (!treatmentId || !staffMemberId || !startsAt || !endsAt) {
      res.status(400).json({ error: 'Please complete treatment, specialist, and schedule selection.' });
      return;
    }
    if (typeof fullName !== 'string' || fullName.trim().length < 2 || fullName.trim().length > 120) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (typeof phone !== 'string' || !isValidPhoneInput(phone)) {
      res.status(400).json({ error: 'Please provide a valid phone or WhatsApp number.' });
      return;
    }
    if (consentAccepted !== true) {
      res.status(400).json({ error: 'Privacy and contact consent is required to submit a request.' });
      return;
    }

    const db = getDb();

    // Idempotency check
    if (typeof idempotencyKey === 'string' && idempotencyKey.trim()) {
      const existing = db.appointments.find((a) => a.idempotency_key === idempotencyKey.trim());
      if (existing) {
        const treatment = db.treatments.find((t) => t.id === existing.treatment_id);
        const staff = db.staffMembers.find((s) => s.id === existing.staff_member_id);
        res.status(200).json({
          publicReference: existing.public_reference,
          status: existing.status,
          startsAt: existing.starts_at,
          endsAt: existing.ends_at,
          treatmentTitle: treatment?.title ?? 'Consultation',
          staffName: staff?.full_name ?? db.clinicSettings.doctor_display_name,
        });
        return;
      }
    }

    const treatment = db.treatments.find((t) => t.id === treatmentId && isTreatmentPubliclyVisible(t));
    const staff = db.staffMembers.find((s) => s.id === staffMemberId && s.is_active && s.is_bookable);
    if (!treatment || !staff) {
      res.status(400).json({ error: 'Selected treatment or specialist is currently unavailable.' });
      return;
    }

    // Re-verify slot availability server-side in Asia/Karachi
    const pktDateStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Karachi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(startsAt));

    const availability = calculateAvailableSlots({
      dateStr: pktDateStr,
      now: new Date(),
      weeklySchedules: db.staffWeeklySchedules.filter((w) => w.staff_member_id === staffMemberId),
      exceptions: db.staffScheduleExceptions.filter((e) => e.staff_member_id === staffMemberId),
      existingAppointments: db.appointments.filter((a) => a.staff_member_id === staffMemberId),
      bookingSettings: db.bookingSettings,
      treatmentDurationMinutes: treatment.duration_minutes,
    });

    const matchingSlot = availability.slots.find(
      (s) => s.startsAt === startsAt && s.endsAt === endsAt,
    );
    if (!matchingSlot) {
      res.status(409).json({
        error: 'The selected time slot is no longer available. Please choose another available time.',
      });
      return;
    }

    const normalizedPhone = normalizePakistanPhone(phone);
    const nowIso = new Date().toISOString();

    let patient = db.patients.find((p) => p.phone === normalizedPhone);
    if (!patient) {
      patient = {
        id: crypto.randomUUID(),
        patient_code: `DK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        full_name: fullName.trim(),
        phone: normalizedPhone,
        email: typeof email === 'string' && email.trim() ? email.trim() : null,
        preferred_locale: (preferredLocale === 'ur' ? 'ur' : 'en') as ContentLocale,
        preferred_contact: (['whatsapp', 'phone', 'email'].includes(preferredContact)
          ? preferredContact
          : 'whatsapp') as ContactPreference,
        contact_consent_at: nowIso,
        created_from: 'website_booking',
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.patients.push(patient);
    } else {
      patient.updated_at = nowIso;
      if (typeof email === 'string' && email.trim() && !patient.email) {
        patient.email = email.trim();
      }
    }

    const publicRef = `REQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const appointmentId = crypto.randomUUID();
    const newAppt = {
      id: appointmentId,
      public_reference: publicRef,
      patient_id: patient.id,
      treatment_id: treatment.id,
      staff_member_id: staff.id,
      starts_at: matchingSlot.startsAt,
      ends_at: matchingSlot.endsAt,
      timezone: db.bookingSettings.timezone,
      status: 'pending' as const,
      patient_message:
        typeof message === 'string' && message.trim() ? message.trim().slice(0, 500) : null,
      admin_note: null,
      source: 'website',
      idempotency_key: typeof idempotencyKey === 'string' && idempotencyKey.trim() ? idempotencyKey.trim() : null,
      created_at: nowIso,
      updated_at: nowIso,
    };
    db.appointments.push(newAppt);
    db.appointmentEvents.push({
      id: crypto.randomUUID(),
      appointment_id: appointmentId,
      event_type: 'created',
      old_status: null,
      new_status: 'pending',
      old_starts_at: null,
      new_starts_at: newAppt.starts_at,
      actor_user_id: null,
      actor_label: 'Website Request',
      summary: 'Appointment request submitted online (Pending confirmation).',
      created_at: nowIso,
    });
    saveDb(db);

    res.status(201).json({
      publicReference: publicRef,
      status: 'pending',
      startsAt: newAppt.starts_at,
      endsAt: newAppt.ends_at,
      treatmentTitle: treatment.title,
      staffName: staff.full_name,
    });
  });

  app.post('/api/contact', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`contact:${clientIp}`, 12, 60_000)) {
      res.status(429).json({ error: 'Too many requests. Please wait before trying again.' });
      return;
    }

    const { fullName, phone, email, subject, message, preferredContact, consentAccepted } = req.body ?? {};
    if (typeof fullName !== 'string' || fullName.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (typeof phone !== 'string' || !isValidPhoneInput(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (typeof message !== 'string' || message.trim().length < 5) {
      res.status(400).json({ error: 'Please include a short message.' });
      return;
    }
    if (consentAccepted !== true) {
      res.status(400).json({ error: 'Please acknowledge the privacy consent checkbox.' });
      return;
    }

    const db = getDb();
    const nowIso = new Date().toISOString();
    const inquiry = {
      id: crypto.randomUUID(),
      full_name: fullName.trim(),
      phone: normalizePakistanPhone(phone),
      email: typeof email === 'string' && email.trim() ? email.trim() : null,
      subject: typeof subject === 'string' && subject.trim() ? subject.trim().slice(0, 140) : null,
      message: message.trim().slice(0, 1200),
      preferred_contact: (['whatsapp', 'phone', 'email'].includes(preferredContact)
        ? preferredContact
        : 'whatsapp') as ContactPreference,
      status: 'new' as const,
      created_at: nowIso,
      updated_at: nowIso,
    };
    db.contactInquiries.unshift(inquiry);
    saveDb(db);
    res.status(201).json({ ok: true, id: inquiry.id });
  });

  // =========================================================================
  // ADMIN AUTH ROUTES
  // =========================================================================

  app.get('/api/admin/auth/status', (_req, res) => {
    const db = getDb();
    res.json({
      setupRequired: isBootstrapSetupNeeded(),
      defaultAdminEmail: db.clinicSettings.email,
    });
  });

  app.post('/api/admin/auth/setup', (req, res) => {
    const { email, password } = req.body ?? {};
    const result = claimFirstOwnerPassword(String(email || ''), String(password || ''));
    if (!result.ok || !result.user) {
      res.status(400).json({ error: result.error || 'Setup failed.' });
      return;
    }
    const token = createSessionToken(result.user);
    res.status(201).json({ token, user: result.user });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const user = verifyLoginAttempt(String(email), String(password));
    if (!user) {
      res.status(401).json({ error: 'Invalid sign-in credentials.' });
      return;
    }
    const token = createSessionToken(user);
    res.json({ token, user });
  });

  app.get('/api/admin/auth/me', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.adminUser });
  });

  // =========================================================================
  // ADMIN WORKSPACE ROUTES (Protected by Bearer token + role checks)
  // =========================================================================

  app.get('/api/admin/overview', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const total = db.appointments.length;
    const pending = db.appointments.filter((a) => a.status === 'pending').length;
    const confirmed = db.appointments.filter((a) => a.status === 'confirmed').length;
    const completed = db.appointments.filter((a) => a.status === 'completed').length;
    const cancelled = db.appointments.filter((a) => a.status === 'cancelled').length;

    const canSeePatients = ['owner_admin', 'clinic_admin', 'clinician', 'receptionist'].includes(
      req.adminUser!.role,
    );

    const popularCounts = new Map<string, number>();
    for (const appt of db.appointments) {
      popularCounts.set(appt.treatment_id, (popularCounts.get(appt.treatment_id) || 0) + 1);
    }
    const popularTreatments = Array.from(popularCounts.entries())
      .map(([id, count]) => ({
        treatmentId: id,
        title: db.treatments.find((t) => t.id === id)?.title || 'Consultation',
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const recordedRevenueTotal = db.revenueEntries.reduce((acc, r) => acc + r.amount, 0);

    const canSeeModeration = ['owner_admin', 'clinic_admin'].includes(req.adminUser!.role);
    const reviewsPending = db.testimonials.filter((r) => r.moderation_status === 'pending');

    res.json({
      kpis: {
        totalRequests: total,
        pending,
        confirmed,
        completed,
        cancelled,
        newPatients: canSeePatients ? db.patients.length : null,
        inquiriesNew: canSeePatients
          ? db.contactInquiries.filter((i) => i.status === 'new' || i.status === 'in_progress').length
          : 0,
        reviewsPending: canSeeModeration ? reviewsPending.length : 0,
        recordedRevenueCount: db.revenueEntries.length,
        recordedRevenueTotal:
          ['owner_admin', 'clinic_admin'].includes(req.adminUser!.role) && db.revenueEntries.length > 0
            ? recordedRevenueTotal
            : null,
      },
      moduleCounts: {
        treatmentsTotal: db.treatments.length,
        treatmentsPublished: db.treatments.filter((t) => t.is_published).length,
        packagesTotal: db.packages.length,
        packagesPublished: db.packages.filter((p) => p.is_published).length,
        staffTotal: db.staffMembers.length,
        bookableStaff: db.staffMembers.filter((s) => s.is_bookable).length,
        journalTotal: db.journalArticles.length,
        journalPublished: db.journalArticles.filter((j) => j.publication_status === 'published').length,
        mediaTotal: db.mediaAssets.length,
        galleryTotal: db.galleryCases.length,
        galleryPublished: db.galleryCases.filter((g) => g.is_published).length,
        reviewsTotal: db.testimonials.length,
        reviewsPending: reviewsPending.length,
        reviewsApproved: db.testimonials.filter((r) => r.moderation_status === 'approved').length,
        inquiriesTotal: db.contactInquiries.length,
        inquiriesNew: db.contactInquiries.filter((i) => i.status === 'new').length,
        patientsTotal: canSeePatients ? db.patients.length : null,
      },
      clinicStatus: {
        scheduleConfigured:
          db.staffWeeklySchedules.some((w) => w.is_available) &&
          (db.bookingSettings.slot_duration_minutes ?? 0) > 0,
        openingHoursConfigured: db.clinicSettings.opening_hours_configured,
        publicBookingEnabled: db.bookingSettings.allow_public_requests,
        galleryCount: db.galleryCases.filter((g) => g.is_published).length,
        bannerSlotsTotal: SITE_BANNER_SLOTS.length,
        bannersAssignedCount: SITE_BANNER_SLOTS.filter((slot) => {
          if (slot.key === 'logo_media_id') return Boolean(db.clinicSettings.logo_media_id);
          if (slot.key === 'doctor_portrait_media_id') return Boolean(db.clinicSettings.doctor_portrait_media_id);
          return Boolean(db.clinicSettings.site_banners?.[slot.key]);
        }).length,
      },
      recentAuditLogs: canSeeModeration ? db.auditLogs.slice(0, 10) : [],
      popularTreatments,
      allAppointments: canSeePatients
        ? db.appointments.map((a) => {
            const patient = db.patients.find((p) => p.id === a.patient_id);
            const treatment = db.treatments.find((t) => t.id === a.treatment_id);
            return {
              id: a.id,
              public_reference: a.public_reference,
              status: a.status,
              starts_at: a.starts_at,
              created_at: a.created_at,
              treatment_id: a.treatment_id,
              treatmentTitle: treatment?.title || 'Consultation',
              patientName: patient?.full_name || 'Patient',
              patientPhone: patient?.phone || '',
            };
          })
        : [],
      recentAppointments: canSeePatients
        ? db.appointments.slice(0, 8).map((a) => {
            const patient = db.patients.find((p) => p.id === a.patient_id);
            return {
              ...a,
              patientName: patient?.full_name || 'Patient',
              patientPhone: patient?.phone || '',
              treatmentTitle: db.treatments.find((t) => t.id === a.treatment_id)?.title || 'Consultation',
            };
          })
        : [],
      recentInquiries: canSeePatients ? db.contactInquiries.slice(0, 6) : [],
      pendingReviews: canSeeModeration ? reviewsPending.slice(0, 5) : [],
      scheduleConfigured:
        db.staffWeeklySchedules.some((w) => w.is_available) &&
        (db.bookingSettings.slot_duration_minutes ?? 0) > 0,
    });
  });

  // Appointments
  app.get(
    '/api/admin/appointments',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'receptionist']),
    (_req, res) => {
      const db = getDb();
      const rows = db.appointments
        .map((a) => ({
          ...a,
          patient: db.patients.find((p) => p.id === a.patient_id) || null,
          treatment: db.treatments.find((t) => t.id === a.treatment_id) || null,
          staff: db.staffMembers.find((s) => s.id === a.staff_member_id) || null,
        }))
        .sort((a, b) => new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime());
      res.json({
        appointments: rows,
        treatments: db.treatments.map((t) => ({ id: t.id, title: t.title, duration_minutes: t.duration_minutes })),
        staff: db.staffMembers.map((s) => ({ id: s.id, full_name: s.full_name })),
      });
    },
  );

  app.post(
    '/api/admin/appointments',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'receptionist']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const {
        treatmentId,
        staffMemberId,
        startsAt,
        endsAt,
        fullName,
        phone,
        email,
        status,
        adminNote,
        source,
      } = req.body ?? {};

      if (!treatmentId || !staffMemberId || !startsAt || !fullName || !isValidPhoneInput(String(phone || ''))) {
        res.status(400).json({
          error: 'Treatment, specialist, start time, patient name, and valid phone are required.',
        });
        return;
      }

      const treatment = db.treatments.find((t) => t.id === treatmentId);
      const staff = db.staffMembers.find((s) => s.id === staffMemberId);
      if (!treatment || !staff) {
        res.status(404).json({ error: 'Selected treatment or specialist not found.' });
        return;
      }

      const startMs = new Date(startsAt).getTime();
      if (Number.isNaN(startMs)) {
        res.status(400).json({ error: 'Invalid appointment start date/time.' });
        return;
      }
      const durationMs = (treatment.duration_minutes || db.bookingSettings.slot_duration_minutes || 30) * 60_000;
      const computedEndIso = endsAt ? new Date(endsAt).toISOString() : new Date(startMs + durationMs).toISOString();
      const endMs = new Date(computedEndIso).getTime();

      const conflict = db.appointments.some(
        (other) =>
          other.staff_member_id === staff.id &&
          (other.status === 'pending' || other.status === 'confirmed') &&
          startMs < new Date(other.ends_at).getTime() &&
          endMs > new Date(other.starts_at).getTime(),
      );
      if (conflict) {
        res.status(409).json({ error: 'Time slot conflicts with an existing pending or confirmed appointment.' });
        return;
      }

      const normalizedPhone = normalizePakistanPhone(String(phone));
      const nowIso = new Date().toISOString();
      const existingPatient = db.patients.find((p) => p.phone === normalizedPhone);
      const patient = existingPatient ?? {
        id: crypto.randomUUID(),
        patient_code: `DK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        full_name: String(fullName).trim(),
        phone: normalizedPhone,
        email: typeof email === 'string' && email.trim() ? email.trim() : null,
        preferred_locale: 'en' as const,
        preferred_contact: 'phone' as const,
        contact_consent_at: nowIso,
        created_from: 'admin_manual' as const,
        created_at: nowIso,
        updated_at: nowIso,
      };
      if (!existingPatient) {
        db.patients.push(patient);
      } else {
        patient.updated_at = nowIso;
      }

      const initialStatus: AppointmentStatus = status === 'pending' ? 'pending' : 'confirmed';
      const appt = {
        id: crypto.randomUUID(),
        public_reference: `CLK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        patient_id: patient.id,
        treatment_id: treatment.id,
        staff_member_id: staff.id,
        starts_at: new Date(startMs).toISOString(),
        ends_at: computedEndIso,
        timezone: db.bookingSettings.timezone,
        status: initialStatus,
        patient_message: null,
        admin_note: typeof adminNote === 'string' && adminNote.trim() ? adminNote.trim().slice(0, 800) : null,
        source: typeof source === 'string' && ['walk_in', 'phone', 'admin'].includes(source) ? source : 'admin',
        idempotency_key: null,
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.appointments.unshift(appt);
      db.appointmentEvents.push({
        id: crypto.randomUUID(),
        appointment_id: appt.id,
        event_type: 'created',
        old_status: null,
        new_status: initialStatus,
        old_starts_at: null,
        new_starts_at: appt.starts_at,
        actor_user_id: req.adminUser!.id,
        actor_label: req.adminUser!.display_name || req.adminUser!.full_name,
        summary: `Clinic appointment logged (${appt.source.replace('_', ' ')}).`,
        created_at: nowIso,
      });
      saveDb(db);
      res.status(201).json({ appointment: appt, patient });
    },
  );

  app.get(
    '/api/admin/appointments/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'receptionist']),
    (req, res) => {
      const db = getDb();
      const appt = db.appointments.find((a) => a.id === req.params.id);
      if (!appt) {
        res.status(404).json({ error: 'Appointment not found.' });
        return;
      }
      const events = db.appointmentEvents
        .filter((e) => e.appointment_id === appt.id)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      res.json({
        appointment: appt,
        patient: db.patients.find((p) => p.id === appt.patient_id) || null,
        treatment: db.treatments.find((t) => t.id === appt.treatment_id) || null,
        staff: db.staffMembers.find((s) => s.id === appt.staff_member_id) || null,
        events,
      });
    },
  );

  app.patch(
    '/api/admin/appointments/:id/status',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'receptionist']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const appt = db.appointments.find((a) => a.id === req.params.id);
      if (!appt) {
        res.status(404).json({ error: 'Appointment not found.' });
        return;
      }
      const { status, startsAt, endsAt, adminNote, reason } = req.body ?? {};
      const nowIso = new Date().toISOString();
      const oldStatus = appt.status;
      const oldStartsAt = appt.starts_at;

      if (startsAt && endsAt && (startsAt !== appt.starts_at || endsAt !== appt.ends_at)) {
        // Re-check overlap
        const conflict = db.appointments.some(
          (other) =>
            other.id !== appt.id &&
            other.staff_member_id === appt.staff_member_id &&
            (other.status === 'pending' || other.status === 'confirmed') &&
            new Date(startsAt).getTime() < new Date(other.ends_at).getTime() &&
            new Date(endsAt).getTime() > new Date(other.starts_at).getTime(),
        );
        if (conflict) {
          res.status(409).json({ error: 'Target time overlaps an existing appointment.' });
          return;
        }
        appt.starts_at = startsAt;
        appt.ends_at = endsAt;
        db.appointmentEvents.push({
          id: crypto.randomUUID(),
          appointment_id: appt.id,
          event_type: 'rescheduled',
          old_status: oldStatus,
          new_status: appt.status,
          old_starts_at: oldStartsAt,
          new_starts_at: startsAt,
          actor_user_id: req.adminUser!.id,
          actor_label: req.adminUser!.display_name || req.adminUser!.full_name,
          summary: reason ? `Rescheduled: ${String(reason).slice(0, 200)}` : 'Appointment rescheduled by clinic.',
          created_at: nowIso,
        });
      }

      if (status && ['pending', 'confirmed', 'completed', 'cancelled'].includes(status) && status !== oldStatus) {
        appt.status = status as AppointmentStatus;
        const evType =
          status === 'confirmed'
            ? 'confirmed'
            : status === 'completed'
              ? 'completed'
              : status === 'cancelled'
                ? 'cancelled'
                : 'note_updated';
        db.appointmentEvents.push({
          id: crypto.randomUUID(),
          appointment_id: appt.id,
          event_type: evType,
          old_status: oldStatus,
          new_status: appt.status,
          old_starts_at: null,
          new_starts_at: null,
          actor_user_id: req.adminUser!.id,
          actor_label: req.adminUser!.display_name || req.adminUser!.full_name,
          summary: reason ? String(reason).slice(0, 240) : `Status updated to ${status}.`,
          created_at: nowIso,
        });
      }

      if (typeof adminNote === 'string') {
        appt.admin_note = adminNote.slice(0, 800);
      }

      appt.updated_at = nowIso;
      saveDb(db);
      res.json({ appointment: appt });
    },
  );

  // Treatments CRUD
  app.get('/api/admin/treatments', requireAdminAuth, (_req, res) => {
    const db = getDb();
    res.json({ treatments: db.treatments, categories: db.serviceCategories });
  });

  app.post(
    '/api/admin/treatments',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'content_editor']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const body = req.body ?? {};
      if (!body.title || !body.category_id) {
        res.status(400).json({ error: 'Title and category are required.' });
        return;
      }
      const reviewStatus: PublicationStatus = body.clinical_review_status || 'draft';
      const wantsPublish = Boolean(body.is_published);
      if (wantsPublish && reviewStatus !== 'published') {
        res.status(400).json({ error: 'Clinical content must have Clinician Review status set to Published before publishing.' });
        return;
      }
      if (wantsPublish && req.adminUser!.role === 'content_editor') {
        res.status(403).json({ error: 'Content editors cannot publish clinical treatment pages directly.' });
        return;
      }
      const nowIso = new Date().toISOString();
      const slug =
        (body.slug || body.title)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') +
        (db.treatments.some((t) => t.slug === body.slug) ? `-${Date.now().toString().slice(-4)}` : '');

      const item: Treatment = {
        id: crypto.randomUUID(),
        category_id: body.category_id,
        title: String(body.title).trim(),
        title_ur: body.title_ur || undefined,
        slug,
        short_description: body.short_description || null,
        description: body.description || null,
        concern_tags: Array.isArray(body.concern_tags) ? body.concern_tags : [],
        duration_minutes: body.duration_minutes ? Number(body.duration_minutes) : null,
        price_amount: body.price_amount != null && body.price_amount !== '' ? Number(body.price_amount) : null,
        currency: body.price_amount != null && body.price_amount !== '' ? body.currency || 'PKR' : null,
        price_display_mode: body.price_display_mode || 'hidden',
        preparation: body.preparation || null,
        suitability: body.suitability || null,
        risks_and_considerations: body.risks_and_considerations || null,
        aftercare: body.aftercare || null,
        clinical_review_status: reviewStatus,
        is_published: wantsPublish,
        featured: Boolean(body.featured),
        cover_media_id: body.cover_media_id || null,
        seo_title: body.seo_title || null,
        seo_description: body.seo_description || null,
        faqs: Array.isArray(body.faqs) ? body.faqs : [],
        published_at: wantsPublish ? nowIso : null,
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.treatments.push(item);
      saveDb(db);
      res.status(201).json({ treatment: item });
    },
  );

  app.put(
    '/api/admin/treatments/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'content_editor']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const idx = db.treatments.findIndex((t) => t.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Treatment not found.' });
        return;
      }
      const body = req.body ?? {};
      const current = db.treatments[idx];
      const nextReview: PublicationStatus = body.clinical_review_status ?? current.clinical_review_status;
      const wantsPublish = body.is_published !== undefined ? Boolean(body.is_published) : current.is_published;
      if (wantsPublish && nextReview !== 'published') {
        res.status(400).json({ error: 'Clinical review status must be Published before publishing publicly.' });
        return;
      }
      if (wantsPublish && req.adminUser!.role === 'content_editor') {
        res.status(403).json({ error: 'Content editors cannot publish clinical content directly.' });
        return;
      }

      const updated: Treatment = {
        ...current,
        ...body,
        id: current.id,
        clinical_review_status: nextReview,
        is_published: wantsPublish,
        published_at: wantsPublish ? current.published_at || new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      };
      db.treatments[idx] = updated;
      saveDb(db);
      res.json({ treatment: updated });
    },
  );

  app.delete(
    '/api/admin/treatments/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      db.treatments = db.treatments.filter((t) => t.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    },
  );

  // Packages
  app.get('/api/admin/packages', requireAdminAuth, (_req, res) => {
    res.json({ packages: getDb().packages });
  });

  app.post(
    '/api/admin/packages',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      const body = req.body ?? {};
      if (!body.name) {
        res.status(400).json({ error: 'Package name is required.' });
        return;
      }
      const nowIso = new Date().toISOString();
      const pkg = {
        id: crypto.randomUUID(),
        name: String(body.name).trim(),
        slug: String(body.name).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: body.description || null,
        price_amount: body.price_amount != null && body.price_amount !== '' ? Number(body.price_amount) : null,
        currency: body.price_amount != null && body.price_amount !== '' ? body.currency || 'PKR' : null,
        discount_percent: body.discount_percent != null ? Number(body.discount_percent) : null,
        validity_days: body.validity_days != null ? Number(body.validity_days) : null,
        publication_status: (body.is_published ? 'published' : 'draft') as PublicationStatus,
        is_published: Boolean(body.is_published),
        treatments: Array.isArray(body.treatments) ? body.treatments : [],
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.packages.push(pkg);
      saveDb(db);
      res.status(201).json({ package: pkg });
    },
  );

  app.patch(
    '/api/admin/packages/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      const idx = db.packages.findIndex((p) => p.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Package not found.' });
        return;
      }
      const body = req.body ?? {};
      const current = db.packages[idx];
      const nextPublished =
        body.is_published !== undefined ? Boolean(body.is_published) : current.is_published;
      db.packages[idx] = {
        ...current,
        ...body,
        id: current.id,
        is_published: nextPublished,
        publication_status: (nextPublished ? 'published' : 'draft') as PublicationStatus,
        updated_at: new Date().toISOString(),
      };
      saveDb(db);
      res.json({ package: db.packages[idx] });
    },
  );

  app.delete(
    '/api/admin/packages/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      db.packages = db.packages.filter((p) => p.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    },
  );

  // CMS Pages & Theme
  app.get('/api/admin/pages', requireAdminAuth, (_req, res) => {
    const db = getDb();
    res.json({ sections: db.contentSections.sort((a, b) => a.sort_order - b.sort_order) });
  });

  app.put(
    '/api/admin/pages',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'content_editor']),
    (req, res) => {
      const db = getDb();
      const { sections } = req.body ?? {};
      if (!Array.isArray(sections)) {
        res.status(400).json({ error: 'Invalid sections payload.' });
        return;
      }
      db.contentSections = sections;
      saveDb(db);
      res.json({ sections: db.contentSections });
    },
  );

  app.get('/api/admin/theme', requireAdminAuth, (_req, res) => {
    res.json({ theme: getDb().themeSettings });
  });

  app.put(
    '/api/admin/theme',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      const body = req.body ?? {};
      db.themeSettings = {
        ...db.themeSettings,
        tokens: body.tokens || db.themeSettings.tokens,
        active_font_pair: body.active_font_pair || db.themeSettings.active_font_pair,
        is_published: body.is_published !== undefined ? Boolean(body.is_published) : true,
        updated_at: new Date().toISOString(),
      };
      saveDb(db);
      res.json({ theme: db.themeSettings });
    },
  );

  // Staff & Schedules
  app.get('/api/admin/staff', requireAdminAuth, (_req, res) => {
    const db = getDb();
    res.json({
      staff: db.staffMembers,
      weeklySchedules: db.staffWeeklySchedules,
      exceptions: db.staffScheduleExceptions,
      bookingSettings: db.bookingSettings,
    });
  });

  app.post(
    '/api/admin/staff',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      const body = req.body ?? {};
      if (!body.full_name) {
        res.status(400).json({ error: 'Staff name is required.' });
        return;
      }
      const nowIso = new Date().toISOString();
      const member = {
        id: crypto.randomUUID(),
        full_name: String(body.full_name).trim(),
        public_title: body.public_title || null,
        experience_years: body.experience_years != null ? Number(body.experience_years) : null,
        credentials: Array.isArray(body.credentials) ? body.credentials : [],
        bio: body.bio || null,
        portrait_media_id: body.portrait_media_id || null,
        is_active: body.is_active !== false,
        is_bookable: Boolean(body.is_bookable),
        is_public_profile: body.is_public_profile !== false,
        assigned_treatment_ids: Array.isArray(body.assigned_treatment_ids)
          ? body.assigned_treatment_ids
          : [],
        sort_order: db.staffMembers.length + 1,
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.staffMembers.push(member);
      saveDb(db);
      res.status(201).json({ staffMember: member });
    },
  );

  app.put(
    '/api/admin/staff/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      const idx = db.staffMembers.findIndex((s) => s.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Staff member not found.' });
        return;
      }
      const body = req.body ?? {};
      if (Array.isArray(body.weeklySchedules)) {
        if (hasScheduleOverlap(body.weeklySchedules)) {
          res.status(400).json({ error: 'Schedule entries overlap or have an end time before start time.' });
          return;
        }
        db.staffWeeklySchedules = [
          ...db.staffWeeklySchedules.filter((w) => w.staff_member_id !== req.params.id),
          ...body.weeklySchedules.map((w: Record<string, unknown>) => ({
            id: (w.id as string) || crypto.randomUUID(),
            staff_member_id: req.params.id,
            weekday: Number(w.weekday),
            start_time: String(w.start_time),
            end_time: String(w.end_time),
            break_start: w.break_start ? String(w.break_start) : null,
            break_end: w.break_end ? String(w.break_end) : null,
            is_available: w.is_available !== false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })),
        ];
        // Also ensure slot duration is configured if schedules are added
        if (
          db.staffWeeklySchedules.some((w) => w.is_available) &&
          (!db.bookingSettings.slot_duration_minutes || db.bookingSettings.slot_duration_minutes <= 0)
        ) {
          db.bookingSettings.slot_duration_minutes = Number(body.slot_duration_minutes) || 30;
        }
      }
      if (body.slot_duration_minutes) {
        db.bookingSettings.slot_duration_minutes = Number(body.slot_duration_minutes);
      }
      if (Array.isArray(body.exceptions)) {
        for (const rawEx of body.exceptions) {
          const err = validateScheduleException({
            exception_date: String(rawEx.exception_date || ''),
            exception_type: rawEx.exception_type === 'special_hours' ? 'special_hours' : 'unavailable',
            start_time: rawEx.start_time ? String(rawEx.start_time) : null,
            end_time: rawEx.end_time ? String(rawEx.end_time) : null,
          });
          if (err) {
            res.status(400).json({ error: err });
            return;
          }
        }
        db.staffScheduleExceptions = [
          ...db.staffScheduleExceptions.filter((e) => e.staff_member_id !== req.params.id),
          ...body.exceptions.map((e: Record<string, unknown>) => ({
            id: (e.id as string) || crypto.randomUUID(),
            staff_member_id: req.params.id,
            exception_date: String(e.exception_date),
            exception_type: (e.exception_type === 'special_hours' ? 'special_hours' : 'unavailable') as
              | 'unavailable'
              | 'special_hours',
            start_time: e.start_time ? String(e.start_time) : null,
            end_time: e.end_time ? String(e.end_time) : null,
            reason: e.reason ? String(e.reason) : null,
            created_at: new Date().toISOString(),
          })),
        ];
      }
      const { weeklySchedules: _ws, exceptions: _ex, slot_duration_minutes: _sd, ...profileFields } = body;
      db.staffMembers[idx] = {
        ...db.staffMembers[idx],
        ...profileFields,
        id: db.staffMembers[idx].id,
        updated_at: new Date().toISOString(),
      };
      saveDb(db);
      res.json({
        staffMember: db.staffMembers[idx],
        weeklySchedules: db.staffWeeklySchedules.filter((w) => w.staff_member_id === req.params.id),
        exceptions: db.staffScheduleExceptions.filter((e) => e.staff_member_id === req.params.id),
      });
    },
  );

  // Patients CRM & Private Records (Strictly protected!)
  app.get(
    '/api/admin/patients',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'receptionist']),
    (_req, res) => {
      const db = getDb();
      const rows = db.patients.map((p) => {
        const appts = db.appointments.filter((a) => a.patient_id === p.id);
        const lastVisit = appts.length
          ? appts.sort((a, b) => new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime())[0]
              .starts_at
          : null;
        return {
          ...p,
          visitCount: appts.length,
          lastVisit,
        };
      });
      res.json({ patients: rows });
    },
  );

  app.post(
    '/api/admin/patients',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'receptionist']),
    (req, res) => {
      const db = getDb();
      const { full_name, phone, email, preferred_contact } = req.body ?? {};
      if (!full_name || !phone || !isValidPhoneInput(String(phone))) {
        res.status(400).json({ error: 'Valid patient name and phone number are required.' });
        return;
      }
      const nowIso = new Date().toISOString();
      const patient = {
        id: crypto.randomUUID(),
        patient_code: `DK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        full_name: String(full_name).trim(),
        phone: normalizePakistanPhone(String(phone)),
        email: email ? String(email).trim() : null,
        preferred_locale: 'en' as const,
        preferred_contact: (['whatsapp', 'phone', 'email'].includes(preferred_contact)
          ? preferred_contact
          : 'whatsapp') as ContactPreference,
        contact_consent_at: nowIso,
        created_from: 'admin_manual' as const,
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.patients.unshift(patient);
      saveDb(db);
      res.status(201).json({ patient });
    },
  );

  app.get(
    '/api/admin/patients/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'receptionist']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const patient = db.patients.find((p) => p.id === req.params.id);
      if (!patient) {
        res.status(404).json({ error: 'Patient record not found.' });
        return;
      }
      const canSeeClinical = ['owner_admin', 'clinic_admin', 'clinician'].includes(
        req.adminUser!.role,
      );
      const appointments = db.appointments
        .filter((a) => a.patient_id === patient.id)
        .map((a) => ({
          ...a,
          treatmentTitle: db.treatments.find((t) => t.id === a.treatment_id)?.title || 'Consultation',
          staffName: db.staffMembers.find((s) => s.id === a.staff_member_id)?.full_name || 'Clinician',
        }));

      res.json({
        patient,
        appointments,
        canAccessClinicalRecords: canSeeClinical,
        visits: canSeeClinical ? db.patientVisits.filter((v) => v.patient_id === patient.id) : [],
        notes: canSeeClinical
          ? db.patientClinicalNotes.filter((n) => n.patient_id === patient.id)
          : [],
        attachments: canSeeClinical
          ? db.patientAttachments.filter((att) => att.patient_id === patient.id)
          : [],
      });
    },
  );

  app.post(
    '/api/admin/patients/:id/notes',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const patient = db.patients.find((p) => p.id === req.params.id);
      if (!patient) {
        res.status(404).json({ error: 'Patient not found.' });
        return;
      }
      const { note_type, note_body } = req.body ?? {};
      if (!note_body || String(note_body).trim().length < 2) {
        res.status(400).json({ error: 'Note text is required.' });
        return;
      }
      const nowIso = new Date().toISOString();
      const note = {
        id: crypto.randomUUID(),
        patient_id: patient.id,
        visit_id: null,
        note_type: String(note_type || 'Clinical Observation'),
        note_body: String(note_body).trim().slice(0, 4000),
        created_by: req.adminUser!.id,
        author_name: req.adminUser!.full_name,
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.patientClinicalNotes.unshift(note);
      saveDb(db);
      res.status(201).json({ note });
    },
  );

  app.post(
    '/api/admin/patients/:id/attachments',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const patient = db.patients.find((p) => p.id === req.params.id);
      if (!patient) {
        res.status(404).json({ error: 'Patient not found.' });
        return;
      }
      const { file_name, mime_type, size_bytes, attachment_type, data_url } = req.body ?? {};
      const allowedMimes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
      if (!file_name || !allowedMimes.includes(String(mime_type))) {
        res.status(400).json({ error: 'Unsupported file type. Allowed: PDF, JPG, PNG, WEBP.' });
        return;
      }
      const att = {
        id: crypto.randomUUID(),
        patient_id: patient.id,
        visit_id: null,
        file_name: String(file_name).slice(0, 180),
        mime_type: String(mime_type),
        size_bytes: Number(size_bytes) || 1024,
        attachment_type: (['prescription', 'aftercare', 'other'].includes(attachment_type)
          ? attachment_type
          : 'other') as 'prescription' | 'aftercare' | 'other',
        data_url: typeof data_url === 'string' ? data_url : undefined,
        uploaded_by: req.adminUser!.id,
        uploader_name: req.adminUser!.full_name,
        created_at: new Date().toISOString(),
      };
      db.patientAttachments.unshift(att);
      saveDb(db);
      res.status(201).json({ attachment: att });
    },
  );

  // Reviews Moderation
  app.get(
    '/api/admin/reviews',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (_req, res) => {
      res.json({ reviews: getDb().testimonials });
    },
  );

  app.post(
    '/api/admin/reviews',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      const { display_name, review_text, rating, consent_status, moderation_status, is_featured } =
        req.body ?? {};
      if (!review_text || String(review_text).trim().length < 5) {
        res.status(400).json({ error: 'Testimonial text is required.' });
        return;
      }
      const nowIso = new Date().toISOString();
      const item = {
        id: crypto.randomUUID(),
        source: 'clinic_entered' as const,
        display_name: display_name ? String(display_name).trim() : 'Clinic patient',
        review_text: String(review_text).trim(),
        rating: rating ? Number(rating) : null,
        consent_status: (consent_status || 'pending') as 'not_requested' | 'pending' | 'granted' | 'withdrawn',
        moderation_status: (moderation_status || 'pending') as 'pending' | 'approved' | 'rejected',
        is_featured: Boolean(is_featured),
        submitted_at: nowIso,
        approved_at: moderation_status === 'approved' ? nowIso : null,
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.testimonials.unshift(item);
      saveDb(db);
      res.status(201).json({ review: item });
    },
  );

  app.patch(
    '/api/admin/reviews/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      const idx = db.testimonials.findIndex((r) => r.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Review not found.' });
        return;
      }
      db.testimonials[idx] = {
        ...db.testimonials[idx],
        ...req.body,
        updated_at: new Date().toISOString(),
      };
      saveDb(db);
      res.json({ review: db.testimonials[idx] });
    },
  );

  app.delete(
    '/api/admin/reviews/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      db.testimonials = db.testimonials.filter((r) => r.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    },
  );

  // Media Library
  app.get('/api/admin/media', requireAdminAuth, (_req, res) => {
    res.json({ media: getDb().mediaAssets });
  });

  app.post(
    '/api/admin/media',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'content_editor']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const body = req.body ?? {};
      const rawSourceUrl = typeof body.source_url === 'string' ? body.source_url.trim() : '';
      const rawDataUrl = typeof body.data_url === 'string' ? body.data_url.trim() : '';
      const isUrlMode = Boolean(rawSourceUrl) || (rawDataUrl && !rawDataUrl.startsWith('data:'));

      if (!body.category) {
        res.status(400).json({ error: 'Category is required.' });
        return;
      }

      let resolvedUrl = rawDataUrl || null;
      let resolvedFileName = typeof body.file_name === 'string' ? body.file_name.trim() : '';
      let resolvedMime = typeof body.mime_type === 'string' ? body.mime_type.trim() : '';
      let sourceType: 'upload' | 'url' = 'upload';

      if (isUrlMode) {
        const candidateUrl = rawSourceUrl || rawDataUrl;
        const validation = validateImageSourceUrl(candidateUrl);
        if (!validation.valid || !validation.normalized) {
          res.status(400).json({ error: validation.error || 'Invalid image URL.' });
          return;
        }
        resolvedUrl = validation.normalized;
        resolvedFileName = resolvedFileName || validation.fileName || 'linked-image.jpg';
        resolvedMime = resolvedMime || validation.mimeType || 'image/jpeg';
        sourceType = 'url';
      } else {
        if (!resolvedFileName) {
          res.status(400).json({ error: 'Filename or image URL is required.' });
          return;
        }
        if (resolvedUrl && resolvedUrl.toLowerCase().startsWith('data:text/html')) {
          res.status(400).json({ error: 'HTML data URLs are not permitted.' });
          return;
        }
        resolvedMime = resolvedMime || 'image/jpeg';
      }

      const nowIso = new Date().toISOString();
      const asset = {
        id: crypto.randomUUID(),
        file_name: resolvedFileName,
        category: body.category,
        mime_type: resolvedMime,
        size_bytes: Number(body.size_bytes) || 1024,
        alt_text_en: body.alt_text_en || null,
        alt_text_ur: body.alt_text_ur || null,
        visibility: body.category === 'Documents' ? 'private' : body.visibility || 'public',
        patient_consent_status: body.patient_consent_status || 'not_requested',
        data_url: resolvedUrl,
        source_type: sourceType,
        focal_point: body.focal_point || '50% 50%',
        created_at: nowIso,
      };
      db.mediaAssets.unshift(asset);
      db.auditLogs.unshift({
        id: crypto.randomUUID(),
        actor_user_id: req.adminUser!.id,
        actor_label: req.adminUser!.full_name,
        action: sourceType === 'url' ? 'media_url_linked' : 'media_uploaded',
        entity_table: 'media_assets',
        entity_id: asset.id,
        summary: `${sourceType === 'url' ? 'Linked image URL' : 'Uploaded'} "${asset.file_name}" in ${asset.category}.`,
        created_at: nowIso,
      });
      saveDb(db);
      res.status(201).json({ asset });
    },
  );

  app.patch(
    '/api/admin/media/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'content_editor']),
    (req, res) => {
      const db = getDb();
      const idx = db.mediaAssets.findIndex((m) => m.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Media asset not found.' });
        return;
      }
      const current = db.mediaAssets[idx];
      const body = req.body ?? {};
      const nextCategory = body.category || current.category;
      const nextVisibility =
        nextCategory === 'Documents' ? 'private' : body.visibility ?? current.visibility;
      db.mediaAssets[idx] = {
        ...current,
        ...body,
        id: current.id,
        category: nextCategory,
        visibility: nextVisibility,
      };
      saveDb(db);
      res.json({ asset: db.mediaAssets[idx] });
    },
  );

  app.delete(
    '/api/admin/media/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      db.mediaAssets = db.mediaAssets.filter((m) => m.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    },
  );

  // Consented Before/After Gallery Cases
  app.get('/api/admin/gallery', requireAdminAuth, (_req, res) => {
    res.json({ galleryCases: getDb().galleryCases });
  });

  app.post(
    '/api/admin/gallery',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'content_editor']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const body = req.body ?? {};
      if (!body.title || String(body.title).trim().length < 2) {
        res.status(400).json({ error: 'Case title is required.' });
        return;
      }
      const consentStatus: ConsentStatus = (body.consent_status || 'pending') as ConsentStatus;
      const wantsPublish = Boolean(body.is_published) || body.publication_status === 'published';

      if (wantsPublish && req.adminUser!.role === 'content_editor') {
        res.status(403).json({ error: 'Clinician or Owner Admin approval is required to publish results.' });
        return;
      }
      if (wantsPublish && consentStatus !== 'granted') {
        res.status(400).json({ error: 'Patient consent must be Granted before publishing a before/after case.' });
        return;
      }
      if (wantsPublish) {
        const beforeAsset = db.mediaAssets.find((m) => m.id === body.before_media_id);
        const afterAsset = db.mediaAssets.find((m) => m.id === body.after_media_id);
        if (
          !beforeAsset ||
          !afterAsset ||
          beforeAsset.patient_consent_status !== 'granted' ||
          afterAsset.patient_consent_status !== 'granted'
        ) {
          res.status(400).json({
            error: 'Both before and after media assets must be uploaded in Media Library with Consent: Granted before publishing.',
          });
          return;
        }
      }

      const nowIso = new Date().toISOString();
      const item: GalleryCase = {
        id: crypto.randomUUID(),
        title: String(body.title).trim(),
        treatment_id: body.treatment_id || null,
        before_label: body.before_label ? String(body.before_label).trim() : 'Before',
        after_label: body.after_label ? String(body.after_label).trim() : 'After',
        interval_label: body.interval_label ? String(body.interval_label).trim() : null,
        before_media_id: body.before_media_id || null,
        after_media_id: body.after_media_id || null,
        caption: body.caption ? String(body.caption).trim() : null,
        consent_status: consentStatus,
        publication_status: (wantsPublish ? 'published' : body.publication_status || 'draft') as PublicationStatus,
        is_published: wantsPublish,
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.galleryCases.unshift(item);
      db.auditLogs.unshift({
        id: crypto.randomUUID(),
        actor_user_id: req.adminUser!.id,
        actor_label: req.adminUser!.full_name,
        action: 'gallery_case_created',
        entity_table: 'gallery_cases',
        entity_id: item.id,
        summary: `Gallery case "${item.title}" created (${item.publication_status}).`,
        created_at: nowIso,
      });
      saveDb(db);
      res.status(201).json({ galleryCase: item });
    },
  );

  app.patch(
    '/api/admin/gallery/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const idx = db.galleryCases.findIndex((g) => g.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Gallery case not found.' });
        return;
      }
      const current = db.galleryCases[idx];
      const body = req.body ?? {};
      const nextConsent: ConsentStatus = (body.consent_status ?? current.consent_status) as ConsentStatus;
      const nextPublished =
        body.is_published !== undefined ? Boolean(body.is_published) : current.is_published;
      const beforeId = body.before_media_id !== undefined ? body.before_media_id : current.before_media_id;
      const afterId = body.after_media_id !== undefined ? body.after_media_id : current.after_media_id;

      if (nextPublished && nextConsent !== 'granted') {
        res.status(400).json({ error: 'Patient consent must be Granted before publishing.' });
        return;
      }
      if (nextPublished) {
        const beforeAsset = db.mediaAssets.find((m) => m.id === beforeId);
        const afterAsset = db.mediaAssets.find((m) => m.id === afterId);
        if (
          !beforeAsset ||
          !afterAsset ||
          beforeAsset.patient_consent_status !== 'granted' ||
          afterAsset.patient_consent_status !== 'granted'
        ) {
          res.status(400).json({
            error: 'Both before and after media assets must have patient consent granted before publishing.',
          });
          return;
        }
      }

      const nowIso = new Date().toISOString();
      db.galleryCases[idx] = {
        ...current,
        ...body,
        id: current.id,
        consent_status: nextConsent,
        is_published: nextPublished,
        publication_status: (nextPublished ? 'published' : 'draft') as PublicationStatus,
        updated_at: nowIso,
      };
      saveDb(db);
      res.json({ galleryCase: db.galleryCases[idx] });
    },
  );

  app.delete(
    '/api/admin/gallery/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      db.galleryCases = db.galleryCases.filter((g) => g.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    },
  );

  // Contact Inquiries Management
  app.get(
    '/api/admin/inquiries',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'receptionist']),
    (_req, res) => {
      res.json({ inquiries: getDb().contactInquiries });
    },
  );

  app.patch(
    '/api/admin/inquiries/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'receptionist']),
    (req, res) => {
      const db = getDb();
      const idx = db.contactInquiries.findIndex((i) => i.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Inquiry not found.' });
        return;
      }
      const nextStatus = req.body?.status;
      if (!['new', 'in_progress', 'closed', 'spam'].includes(nextStatus)) {
        res.status(400).json({ error: 'Invalid inquiry status.' });
        return;
      }
      db.contactInquiries[idx] = {
        ...db.contactInquiries[idx],
        status: nextStatus,
        updated_at: new Date().toISOString(),
      };
      saveDb(db);
      res.json({ inquiry: db.contactInquiries[idx] });
    },
  );

  // Journal & Product Education
  app.get('/api/admin/journal', requireAdminAuth, (_req, res) => {
    const db = getDb();
    res.json({ articles: db.journalArticles, educationProducts: db.educationProducts });
  });

  app.post(
    '/api/admin/journal',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'content_editor']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const body = req.body ?? {};
      if (!body.title || !body.body) {
        res.status(400).json({ error: 'Title and article body are required.' });
        return;
      }
      const wantsPublish = body.publication_status === 'published';
      if (wantsPublish && req.adminUser!.role === 'content_editor') {
        res.status(403).json({ error: 'Clinician or Owner Admin approval is required to publish.' });
        return;
      }
      const nowIso = new Date().toISOString();
      const article = {
        id: crypto.randomUUID(),
        title: String(body.title).trim(),
        slug: String(body.title)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
        excerpt: body.excerpt || null,
        body: String(body.body),
        article_type: body.article_type || 'Skin Care',
        tags: Array.isArray(body.tags) ? body.tags : [],
        cover_media_id: body.cover_media_id || null,
        author_label: body.author_label || null,
        reading_time_minutes: body.reading_time_minutes ? Number(body.reading_time_minutes) : null,
        clinical_review_status: wantsPublish ? 'published' : body.clinical_review_status || 'draft',
        publication_status: body.publication_status || 'draft',
        seo_title: body.seo_title || null,
        seo_description: body.seo_description || null,
        published_at: wantsPublish ? nowIso : null,
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.journalArticles.unshift(article);
      saveDb(db);
      res.status(201).json({ article });
    },
  );

  app.put(
    '/api/admin/journal/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'content_editor']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const idx = db.journalArticles.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Article not found.' });
        return;
      }
      const current = db.journalArticles[idx];
      const body = req.body ?? {};
      const nextStatus: PublicationStatus = body.publication_status ?? current.publication_status;
      if (nextStatus === 'published' && req.adminUser!.role === 'content_editor') {
        res.status(403).json({ error: 'Clinician or Owner Admin approval is required to publish.' });
        return;
      }
      const nowIso = new Date().toISOString();
      db.journalArticles[idx] = {
        ...current,
        ...body,
        id: current.id,
        publication_status: nextStatus,
        clinical_review_status:
          nextStatus === 'published'
            ? 'published'
            : body.clinical_review_status ?? current.clinical_review_status,
        published_at: nextStatus === 'published' ? current.published_at || nowIso : null,
        updated_at: nowIso,
      };
      saveDb(db);
      res.json({ article: db.journalArticles[idx] });
    },
  );

  app.delete(
    '/api/admin/journal/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      db.journalArticles = db.journalArticles.filter((a) => a.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    },
  );

  // Education Library Products CRUD
  app.post(
    '/api/admin/education-products',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'content_editor']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const body = req.body ?? {};
      if (!body.name || !body.description) {
        res.status(400).json({ error: 'Name and clinical overview description are required.' });
        return;
      }
      const wantsPublish = body.publication_status === 'published';
      if (wantsPublish && req.adminUser!.role === 'content_editor') {
        res.status(403).json({ error: 'Clinician or Owner Admin approval is required to publish.' });
        return;
      }
      const nowIso = new Date().toISOString();
      const product = {
        id: crypto.randomUUID(),
        name: String(body.name).trim(),
        brand: body.brand ? String(body.brand).trim() : null,
        category: String(body.category || 'Skin Barrier').trim(),
        concern_tags: Array.isArray(body.concern_tags) ? body.concern_tags : [],
        skin_types: Array.isArray(body.skin_types) ? body.skin_types : [],
        key_ingredients: Array.isArray(body.key_ingredients) ? body.key_ingredients : [],
        description: String(body.description).trim(),
        usage_guidance: body.usage_guidance ? String(body.usage_guidance).trim() : null,
        image_media_id: body.image_media_id || null,
        publication_status: (wantsPublish ? 'published' : body.publication_status || 'draft') as PublicationStatus,
        clinical_review_status: (wantsPublish
          ? 'published'
          : body.clinical_review_status || 'needs_clinician_review') as PublicationStatus,
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.educationProducts.unshift(product);
      db.auditLogs.unshift({
        id: crypto.randomUUID(),
        actor_user_id: req.adminUser!.id,
        actor_label: req.adminUser!.full_name,
        action: 'education_product_created',
        entity_table: 'education_products',
        entity_id: product.id,
        summary: `Education library entry "${product.name}" created (${product.publication_status}).`,
        created_at: nowIso,
      });
      saveDb(db);
      res.status(201).json({ product });
    },
  );

  app.put(
    '/api/admin/education-products/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'content_editor']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const idx = db.educationProducts.findIndex((p) => p.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Education entry not found.' });
        return;
      }
      const current = db.educationProducts[idx];
      const body = req.body ?? {};
      const nextStatus: PublicationStatus = (body.publication_status ??
        current.publication_status) as PublicationStatus;
      if (nextStatus === 'published' && req.adminUser!.role === 'content_editor') {
        res.status(403).json({ error: 'Clinician or Owner Admin approval is required to publish.' });
        return;
      }
      const nowIso = new Date().toISOString();
      db.educationProducts[idx] = {
        ...current,
        ...body,
        id: current.id,
        publication_status: nextStatus,
        clinical_review_status:
          nextStatus === 'published'
            ? 'published'
            : ((body.clinical_review_status ?? current.clinical_review_status) as PublicationStatus),
        updated_at: nowIso,
      };
      saveDb(db);
      res.json({ product: db.educationProducts[idx] });
    },
  );

  app.delete(
    '/api/admin/education-products/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      db.educationProducts = db.educationProducts.filter((p) => p.id !== req.params.id);
      db.auditLogs.unshift({
        id: crypto.randomUUID(),
        actor_user_id: req.adminUser!.id,
        actor_label: req.adminUser!.full_name,
        action: 'education_product_deleted',
        entity_table: 'education_products',
        entity_id: req.params.id,
        summary: 'Removed education library entry.',
        created_at: new Date().toISOString(),
      });
      saveDb(db);
      res.json({ ok: true });
    },
  );

  // Analytics & Manual Revenue
  app.get(
    '/api/admin/analytics',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin', 'clinician', 'receptionist']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const canSeeRevenue = ['owner_admin', 'clinic_admin'].includes(req.adminUser!.role);
      const channelCounts = { whatsapp: 0, phone: 0, email: 0 };
      const localeCounts = { en: 0, ur: 0 };
      for (const a of db.appointments) {
        const patient = db.patients.find((p) => p.id === a.patient_id);
        if (patient?.preferred_contact && patient.preferred_contact in channelCounts) {
          channelCounts[patient.preferred_contact as keyof typeof channelCounts] += 1;
        }
        if (patient?.preferred_locale === 'ur') localeCounts.ur += 1;
        else localeCounts.en += 1;
      }

      res.json({
        appointments: db.appointments.map((a) => ({
          id: a.id,
          status: a.status,
          starts_at: a.starts_at,
          created_at: a.created_at,
          treatment_id: a.treatment_id,
          staff_member_id: a.staff_member_id,
        })),
        treatments: db.treatments.map((t) => ({ id: t.id, title: t.title })),
        inquiriesCount: db.contactInquiries.length,
        channelBreakdown: channelCounts,
        localeBreakdown: localeCounts,
        revenueEntries: canSeeRevenue ? db.revenueEntries : [],
      });
    },
  );

  app.post(
    '/api/admin/revenue',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const { entry_date, amount, currency, source_label, note } = req.body ?? {};
      if (!entry_date || amount == null || Number(amount) < 0) {
        res.status(400).json({ error: 'Valid entry date and non-negative amount are required.' });
        return;
      }
      const entry = {
        id: crypto.randomUUID(),
        entry_date: String(entry_date),
        amount: Number(amount),
        currency: String(currency || 'PKR'),
        source_label: source_label ? String(source_label) : null,
        note: note ? String(note) : null,
        recorded_by: req.adminUser!.id,
        created_at: new Date().toISOString(),
      };
      db.revenueEntries.unshift(entry);
      saveDb(db);
      res.status(201).json({ entry });
    },
  );

  app.delete(
    '/api/admin/revenue/:id',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req, res) => {
      const db = getDb();
      db.revenueEntries = db.revenueEntries.filter((r) => r.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    },
  );

  // Clinic Settings & Access Control
  app.get(
    '/api/admin/settings',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (_req, res) => {
      const db = getDb();
      res.json({
        clinicSettings: db.clinicSettings,
        bookingSettings: db.bookingSettings,
        users: db.userProfiles,
      });
    },
  );

  app.put(
    '/api/admin/settings',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const { clinicSettings, bookingSettings } = req.body ?? {};
      if (clinicSettings) {
        const mergedBanners =
          clinicSettings.site_banners !== undefined
            ? {
                ...(db.clinicSettings.site_banners || {}),
                ...(clinicSettings.site_banners || {}),
              }
            : db.clinicSettings.site_banners || {};
        db.clinicSettings = {
          ...db.clinicSettings,
          ...clinicSettings,
          site_banners: mergedBanners,
          id: db.clinicSettings.id,
          updated_at: new Date().toISOString(),
        };
      }
      if (bookingSettings) {
        db.bookingSettings = {
          ...db.bookingSettings,
          ...bookingSettings,
          id: db.bookingSettings.id,
          updated_at: new Date().toISOString(),
        };
      }
      db.auditLogs.unshift({
        id: crypto.randomUUID(),
        actor_user_id: req.adminUser!.id,
        actor_label: req.adminUser!.full_name,
        action: 'settings_updated',
        entity_table: 'clinic_settings',
        entity_id: db.clinicSettings.id,
        summary: clinicSettings?.site_banners
          ? 'Website banner or photo assignment updated.'
          : 'Clinic or booking settings updated.',
        created_at: new Date().toISOString(),
      });
      saveDb(db);
      res.json({
        clinicSettings: db.clinicSettings,
        bookingSettings: db.bookingSettings,
      });
    },
  );

  app.get(
    '/api/admin/audit-logs',
    requireAdminAuth,
    requireRoles(['owner_admin', 'clinic_admin']),
    (_req, res) => {
      res.json({ logs: getDb().auditLogs.slice(0, 60) });
    },
  );

  app.post(
    '/api/admin/users',
    requireAdminAuth,
    requireRoles(['owner_admin']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const { email, full_name, role, password } = req.body ?? {};
      if (!email || !full_name || !role || !password || String(password).length < 8) {
        res.status(400).json({ error: 'Name, email, role, and 8+ character password are required.' });
        return;
      }
      if (db.userProfiles.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }
      const nowIso = new Date().toISOString();
      const userId = crypto.randomUUID();
      const user = {
        id: userId,
        email: String(email).trim().toLowerCase(),
        full_name: String(full_name).trim(),
        display_name: String(full_name).trim(),
        phone: null,
        preferred_locale: 'en' as const,
        is_active: true,
        role,
        created_at: nowIso,
        updated_at: nowIso,
      };
      const { hash, salt } = hashPassword(String(password));
      db.userProfiles.push(user);
      db.adminCredentials.push({
        userId,
        email: user.email,
        passwordHash: hash,
        salt,
        createdAt: nowIso,
      });
      db.auditLogs.unshift({
        id: crypto.randomUUID(),
        actor_user_id: req.adminUser!.id,
        actor_label: req.adminUser!.full_name,
        action: 'staff_user_created',
        entity_table: 'user_profiles',
        entity_id: userId,
        summary: `Added user with role ${role}.`,
        created_at: nowIso,
      });
      saveDb(db);
      res.status(201).json({ user });
    },
  );

  app.patch(
    '/api/admin/users/:id',
    requireAdminAuth,
    requireRoles(['owner_admin']),
    (req: AuthenticatedRequest, res) => {
      const db = getDb();
      const idx = db.userProfiles.findIndex((u) => u.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'User account not found.' });
        return;
      }
      const target = db.userProfiles[idx];
      const { role, is_active, password } = req.body ?? {};
      const validRoles = ['owner_admin', 'clinic_admin', 'clinician', 'receptionist', 'content_editor'];

      if (target.id === req.adminUser!.id) {
        if (is_active === false) {
          res.status(400).json({ error: 'You cannot deactivate your own active Owner Admin account.' });
          return;
        }
        if (role && role !== 'owner_admin') {
          res.status(400).json({ error: 'You cannot demote your own Owner Admin role.' });
          return;
        }
      }

      if (role !== undefined && !validRoles.includes(role)) {
        res.status(400).json({ error: 'Invalid role selected.' });
        return;
      }
      if (password !== undefined && String(password).length > 0 && String(password).length < 8) {
        res.status(400).json({ error: 'New password must be at least 8 characters.' });
        return;
      }

      const nowIso = new Date().toISOString();
      db.userProfiles[idx] = {
        ...target,
        ...(role !== undefined ? { role } : {}),
        ...(is_active !== undefined ? { is_active: Boolean(is_active) } : {}),
        updated_at: nowIso,
      };

      if (password && String(password).length >= 8) {
        const { hash, salt } = hashPassword(String(password));
        const credIdx = db.adminCredentials.findIndex((c) => c.userId === target.id);
        if (credIdx >= 0) {
          db.adminCredentials[credIdx] = {
            ...db.adminCredentials[credIdx],
            passwordHash: hash,
            salt,
          };
        } else {
          db.adminCredentials.push({
            userId: target.id,
            email: target.email,
            passwordHash: hash,
            salt,
            createdAt: nowIso,
          });
        }
      }

      db.auditLogs.unshift({
        id: crypto.randomUUID(),
        actor_user_id: req.adminUser!.id,
        actor_label: req.adminUser!.full_name,
        action: 'staff_user_updated',
        entity_table: 'user_profiles',
        entity_id: target.id,
        summary: `Updated account ${target.email} (role: ${db.userProfiles[idx].role}, active: ${db.userProfiles[idx].is_active}).`,
        created_at: nowIso,
      });
      saveDb(db);
      res.json({ user: db.userProfiles[idx] });
    },
  );

  // Vite or static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Clinic server listening on http://localhost:${PORT}`);
  });
}

startServer();
