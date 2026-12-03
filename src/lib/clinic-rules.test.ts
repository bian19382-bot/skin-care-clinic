import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppHref,
  calculateAvailableSlots,
  formatPublicPrice,
  hasScheduleOverlap,
  isGalleryCasePubliclyVisible,
  isTestimonialPubliclyVisible,
  isTreatmentPubliclyVisible,
  normalizePakistanPhone,
} from './clinic-rules';
import type {
  Appointment,
  BookingSettings,
  ContentSection,
  GalleryCase,
  StaffWeeklySchedule,
  Testimonial,
  Treatment,
} from '../types/clinic';

test('normalizePakistanPhone formats local 03xx numbers to E.164 +92', () => {
  assert.equal(normalizePakistanPhone('03086283066'), '+923086283066');
  assert.equal(normalizePakistanPhone('0308-628-3066'), '+923086283066');
  assert.equal(normalizePakistanPhone('+923086283066'), '+923086283066');
  assert.equal(
    buildWhatsAppHref('03086283066', 'Hello'),
    'https://wa.me/923086283066?text=Hello',
  );
});

test('publication and consent gates protect unreviewed and unconsented records', () => {
  const draftTreatment: Treatment = {
    id: 't1',
    category_id: 'c1',
    title: 'Skin Care',
    slug: 'skin-care',
    short_description: null,
    description: null,
    concern_tags: [],
    duration_minutes: null,
    price_amount: 5000,
    currency: 'PKR',
    price_display_mode: 'hidden',
    preparation: null,
    suitability: null,
    risks_and_considerations: null,
    aftercare: null,
    clinical_review_status: 'needs_clinician_review',
    is_published: true,
    featured: false,
    cover_media_id: null,
    seo_title: null,
    seo_description: null,
    published_at: null,
    created_at: '',
    updated_at: '',
  };
  assert.equal(isTreatmentPubliclyVisible(draftTreatment), false);
  assert.equal(formatPublicPrice(draftTreatment), null);

  const publishedTreatment: Treatment = {
    ...draftTreatment,
    clinical_review_status: 'published',
    price_display_mode: 'fixed',
  };
  assert.equal(isTreatmentPubliclyVisible(publishedTreatment), true);
  assert.equal(formatPublicPrice(publishedTreatment), 'PKR 5,000');

  const unconsentedCase: GalleryCase = {
    id: 'g1',
    title: 'Case',
    treatment_id: null,
    before_label: 'Before',
    after_label: 'After',
    interval_label: null,
    before_media_id: null,
    after_media_id: null,
    caption: null,
    consent_status: 'pending',
    publication_status: 'published',
    is_published: true,
    created_at: '',
    updated_at: '',
  };
  assert.equal(isGalleryCasePubliclyVisible(unconsentedCase), false);
  assert.equal(
    isGalleryCasePubliclyVisible({ ...unconsentedCase, consent_status: 'granted' }),
    true,
  );

  const pendingReview: Testimonial = {
    id: 'r1',
    source: 'clinic_entered',
    display_name: 'Patient',
    review_text: 'Helpful consultation.',
    rating: null,
    consent_status: 'granted',
    moderation_status: 'pending',
    is_featured: false,
    submitted_at: null,
    approved_at: null,
    created_at: '',
    updated_at: '',
  };
  assert.equal(isTestimonialPubliclyVisible(pendingReview), false);
});

test('hasScheduleOverlap detects overlapping and invalid weekday schedules', () => {
  const valid: StaffWeeklySchedule[] = [
    {
      id: 's1',
      staff_member_id: 'dr-1',
      weekday: 1,
      start_time: '10:00',
      end_time: '13:00',
      break_start: null,
      break_end: null,
      is_available: true,
      created_at: '',
      updated_at: '',
    },
    {
      id: 's2',
      staff_member_id: 'dr-1',
      weekday: 1,
      start_time: '14:00',
      end_time: '17:00',
      break_start: null,
      break_end: null,
      is_available: true,
      created_at: '',
      updated_at: '',
    },
  ];
  assert.equal(hasScheduleOverlap(valid), false);

  const overlapping: StaffWeeklySchedule[] = [
    ...valid,
    {
      ...valid[1],
      id: 's3',
      start_time: '12:30',
      end_time: '15:00',
    },
  ];
  assert.equal(hasScheduleOverlap(overlapping), true);
});

test('calculateAvailableSlots returns unconfigured when no weekly schedules exist, and filters breaks/bookings when configured', () => {
  const settings: BookingSettings = {
    id: 'bs-1',
    timezone: 'Asia/Karachi',
    slot_duration_minutes: 30,
    buffer_minutes: 0,
    minimum_lead_minutes: 30,
    maximum_advance_days: 30,
    allow_public_requests: true,
    created_at: '',
    updated_at: '',
  };

  const emptyResult = calculateAvailableSlots({
    dateStr: '2026-12-01',
    now: new Date('2026-11-30T08:00:00+05:00'),
    weeklySchedules: [],
    exceptions: [],
    existingAppointments: [],
    bookingSettings: settings,
  });
  assert.equal(emptyResult.configured, false);
  assert.equal(emptyResult.slots.length, 0);

  // 2026-12-01 is Tuesday (weekday = 2)
  const schedules: StaffWeeklySchedule[] = [
    {
      id: 's1',
      staff_member_id: 'dr-1',
      weekday: 2,
      start_time: '10:00',
      end_time: '12:00',
      break_start: '11:00',
      break_end: '11:30',
      is_available: true,
      created_at: '',
      updated_at: '',
    },
  ];

  const existing: Appointment[] = [
    {
      id: 'a1',
      public_reference: 'REF-1',
      patient_id: 'p1',
      treatment_id: 't1',
      staff_member_id: 'dr-1',
      starts_at: new Date('2026-12-01T10:00:00+05:00').toISOString(),
      ends_at: new Date('2026-12-01T10:30:00+05:00').toISOString(),
      timezone: 'Asia/Karachi',
      status: 'pending',
      patient_message: null,
      admin_note: null,
      source: 'website',
      idempotency_key: null,
      created_at: '',
      updated_at: '',
    },
  ];

  const configuredResult = calculateAvailableSlots({
    dateStr: '2026-12-01',
    now: new Date('2026-11-30T08:00:00+05:00'),
    weeklySchedules: schedules,
    exceptions: [],
    existingAppointments: existing,
    bookingSettings: settings,
  });

  assert.equal(configuredResult.configured, true);
  // 10:00 booked, 10:30 free, 11:00 break, 11:30 free -> 2 slots
  assert.deepEqual(
    configuredResult.slots.map((s) => s.label),
    ['10:30 AM', '11:30 AM'],
  );

  // Unavailable exception clears all slots for that date
  const offDay = calculateAvailableSlots({
    dateStr: '2026-12-01',
    now: new Date('2026-11-30T08:00:00+05:00'),
    weeklySchedules: schedules,
    exceptions: [
      {
        id: 'ex-off',
        staff_member_id: 'dr-1',
        exception_date: '2026-12-01',
        exception_type: 'unavailable',
        start_time: null,
        end_time: null,
        reason: 'Clinic closed',
        created_at: '',
      },
    ],
    existingAppointments: [],
    bookingSettings: settings,
  });
  assert.equal(offDay.slots.length, 0);

  // Special hours exception overrides weekly windows
  const specialDay = calculateAvailableSlots({
    dateStr: '2026-12-01',
    now: new Date('2026-11-30T08:00:00+05:00'),
    weeklySchedules: schedules,
    exceptions: [
      {
        id: 'ex-sp',
        staff_member_id: 'dr-1',
        exception_date: '2026-12-01',
        exception_type: 'special_hours',
        start_time: '15:00',
        end_time: '16:00',
        reason: 'Evening clinic',
        created_at: '',
      },
    ],
    existingAppointments: [],
    bookingSettings: settings,
  });
  assert.deepEqual(
    specialDay.slots.map((s) => s.label),
    ['3:00 PM', '3:30 PM'],
  );
});

test('getDisplayInitials and validateScheduleException behave cleanly', async () => {
  const { getDisplayInitials, validateScheduleException } = await import('./clinic-rules');
  assert.equal(getDisplayInitials('Dr. Kaynat Imtiaz'), 'DK');
  assert.equal(getDisplayInitials('Ayesha Khan'), 'AK');
  assert.equal(
    validateScheduleException({
      exception_date: '2026-12-05',
      exception_type: 'special_hours',
      start_time: '14:00',
      end_time: '12:00',
    }),
    'Special hours end time must be after start time.',
  );
  assert.equal(
    validateScheduleException({
      exception_date: '2026-12-05',
      exception_type: 'unavailable',
    }),
    null,
  );
});

test('applySectionPreset updates preset without wiping bilingual copy or other sections', async () => {
  const { applySectionPreset, sortEnabledSections } = await import('./section-presets');
  const { clampSliderPercent } = await import('../components/motion/motionTokens');

  const sections: ContentSection[] = [
    {
      id: 'sec-hero',
      page_key: 'home',
      section_key: 'hero',
      section_type: 'hero_split',
      label: 'Hero',
      sort_order: 2,
      is_enabled: true,
      content_en: { headline: 'Calm Dermatology Care' },
      content_ur: { headline: 'پُرسکون ڈرماٹولوجی نگہداشت' },
      review_status: 'published' as const,
    },
    {
      id: 'sec-treatments',
      page_key: 'home',
      section_key: 'featured_treatments',
      section_type: 'services_bento',
      label: 'Treatments',
      sort_order: 1,
      is_enabled: true,
      content_en: { title: 'Focused Care' },
      content_ur: { title: 'علاج' },
      review_status: 'published' as const,
    },
    {
      id: 'sec-hidden',
      page_key: 'home',
      section_key: 'journal_preview',
      section_type: 'blog_grid',
      label: 'Journal',
      sort_order: 3,
      is_enabled: false,
      content_en: { title: 'Journal' },
      content_ur: { title: 'جرنل' },
      review_status: 'published' as const,
    },
  ];

  const updated = applySectionPreset(sections, 'hero', 'hero_centered', 'soft-sand');
  const hero = updated.find((s) => s.section_key === 'hero');
  const treatments = updated.find((s) => s.section_key === 'featured_treatments');

  assert.equal(hero?.preset, 'hero_centered');
  assert.equal(hero?.theme_variant, 'soft-sand');
  assert.equal(hero?.content_en.headline, 'Calm Dermatology Care');
  assert.equal(hero?.content_ur.headline, 'پُرسکون ڈرماٹولوجی نگہداشت');
  assert.equal(treatments?.section_type, 'services_bento');

  const ordered = sortEnabledSections(updated);
  assert.deepEqual(
    ordered.map((s) => s.section_key),
    ['featured_treatments', 'hero'],
  );

  assert.equal(clampSliderPercent(-10), 5);
  assert.equal(clampSliderPercent(120), 95);
  assert.equal(clampSliderPercent(48.6), 49);
});

test('validateImageSourceUrl validates safe URLs and rejects unsafe schemes', async () => {
  const { validateImageSourceUrl, resolveSiteBannerMediaId } = await import('./clinic-rules');

  const httpsRes = validateImageSourceUrl('https://cdn.example.com/clinic/banner.webp?v=2');
  assert.equal(httpsRes.valid, true);
  assert.equal(httpsRes.mimeType, 'image/webp');
  assert.equal(httpsRes.fileName, 'banner.webp');

  const localRes = validateImageSourceUrl('/assets/clinic-hero.png');
  assert.equal(localRes.valid, true);
  assert.equal(localRes.mimeType, 'image/png');

  const svgData = validateImageSourceUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=');
  assert.equal(svgData.valid, true);
  assert.equal(svgData.mimeType, 'image/svg+xml');

  assert.equal(validateImageSourceUrl('javascript:alert(1)').valid, false);
  assert.equal(validateImageSourceUrl('data:text/html,<script>1</script>').valid, false);
  assert.equal(validateImageSourceUrl('not a url').valid, false);

  const settings = {
    logo_media_id: 'media-logo',
    doctor_portrait_media_id: 'media-doc',
    site_banners: {
      hero_banner_media_id: 'media-hero',
      treatments_banner_media_id: null,
    },
  };
  assert.equal(resolveSiteBannerMediaId(settings, 'logo_media_id'), 'media-logo');
  assert.equal(resolveSiteBannerMediaId(settings, 'hero_banner_media_id', 'media-doc'), 'media-hero');
  assert.equal(resolveSiteBannerMediaId(settings, 'cta_banner_media_id', 'media-doc'), 'media-doc');
  assert.equal(resolveSiteBannerMediaId(settings, 'treatments_banner_media_id'), null);
});



