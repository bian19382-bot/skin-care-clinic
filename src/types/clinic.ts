export type AppRole =
  | 'owner_admin'
  | 'clinic_admin'
  | 'clinician'
  | 'receptionist'
  | 'content_editor';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type PublicationStatus =
  | 'draft'
  | 'needs_clinician_review'
  | 'published'
  | 'archived';

export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export type MediaVisibility = 'public' | 'private' | 'restricted';

export type ContactPreference = 'whatsapp' | 'phone' | 'email';

export type ReviewSource = 'patient_submitted' | 'clinic_entered' | 'external_reference';

export type ConsentStatus = 'not_requested' | 'pending' | 'granted' | 'withdrawn';

export type StaffScheduleExceptionType = 'unavailable' | 'special_hours';

export type ContentLocale = 'en' | 'ur';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  display_name: string | null;
  phone: string | null;
  preferred_locale: ContentLocale;
  is_active: boolean;
  role: AppRole;
  created_at: string;
  updated_at: string;
}

export interface ClinicSettings {
  id: string;
  brand_name: string;
  doctor_display_name: string;
  professional_description: string;
  experience_years: number;
  address: string;
  city: string;
  region: string;
  country: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagram_url: string | null;
  facebook_url: string | null;
  youtube_url: string | null;
  default_locale: ContentLocale;
  enabled_locales: ContentLocale[];
  logo_media_id: string | null;
  doctor_portrait_media_id: string | null;
  site_banners?: Record<string, string | null>;
  opening_hours_configured: boolean;
  opening_hours: Record<string, { open: string; close: string; closed?: boolean }> | null;
  created_at: string;
  updated_at: string;
}

export interface BookingSettings {
  id: string;
  timezone: string;
  slot_duration_minutes: number | null;
  buffer_minutes: number;
  minimum_lead_minutes: number | null;
  maximum_advance_days: number | null;
  allow_public_requests: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  name_ur?: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type PriceDisplayMode = 'hidden' | 'fixed' | 'starting_at' | 'enquiry_only';

export interface TreatmentFAQ {
  id: string;
  treatment_id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_published: boolean;
}

export interface Treatment {
  id: string;
  category_id: string;
  title: string;
  title_ur?: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  concern_tags: string[];
  duration_minutes: number | null;
  price_amount: number | null;
  currency: string | null;
  price_display_mode: PriceDisplayMode;
  preparation: string | null;
  suitability: string | null;
  risks_and_considerations: string | null;
  aftercare: string | null;
  clinical_review_status: PublicationStatus;
  is_published: boolean;
  featured: boolean;
  cover_media_id: string | null;
  seo_title: string | null;
  seo_description: string | null;
  faqs?: TreatmentFAQ[];
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PackageItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price_amount: number | null;
  currency: string | null;
  discount_percent: number | null;
  validity_days: number | null;
  publication_status: PublicationStatus;
  is_published: boolean;
  treatments: Array<{ treatment_id: string; quantity: number }>;
  created_at: string;
  updated_at: string;
}

export interface StaffMember {
  id: string;
  full_name: string;
  public_title: string | null;
  experience_years: number | null;
  credentials: string[];
  bio: string | null;
  portrait_media_id: string | null;
  is_active: boolean;
  is_bookable: boolean;
  is_public_profile: boolean;
  assigned_treatment_ids: string[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface StaffWeeklySchedule {
  id: string;
  staff_member_id: string;
  weekday: number; // 0 = Sun ... 6 = Sat
  start_time: string; // HH:mm
  end_time: string; // HH:mm
  break_start: string | null;
  break_end: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface StaffScheduleException {
  id: string;
  staff_member_id: string;
  exception_date: string; // YYYY-MM-DD
  exception_type: StaffScheduleExceptionType;
  start_time: string | null;
  end_time: string | null;
  reason: string | null;
  created_at: string;
}

export interface Patient {
  id: string;
  patient_code: string;
  full_name: string;
  phone: string;
  email: string | null;
  preferred_locale: ContentLocale;
  preferred_contact: ContactPreference;
  contact_consent_at: string | null;
  created_from: 'website_booking' | 'admin_manual';
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  public_reference: string;
  patient_id: string;
  treatment_id: string;
  staff_member_id: string;
  starts_at: string;
  ends_at: string;
  timezone: string;
  status: AppointmentStatus;
  patient_message: string | null;
  admin_note: string | null;
  source: string;
  idempotency_key: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppointmentEvent {
  id: string;
  appointment_id: string;
  event_type: 'created' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled' | 'note_updated';
  old_status: AppointmentStatus | null;
  new_status: AppointmentStatus | null;
  old_starts_at: string | null;
  new_starts_at: string | null;
  actor_user_id: string | null;
  actor_label?: string | null;
  summary: string | null;
  created_at: string;
}

export interface PatientVisit {
  id: string;
  patient_id: string;
  appointment_id: string | null;
  treatment_id: string | null;
  staff_member_id: string | null;
  visit_at: string;
  visit_summary: string | null;
  created_by: string;
  created_at: string;
}

export interface PatientClinicalNote {
  id: string;
  patient_id: string;
  visit_id: string | null;
  note_type: string;
  note_body: string;
  created_by: string;
  author_name?: string;
  created_at: string;
  updated_at: string;
}

export interface PatientAttachment {
  id: string;
  patient_id: string;
  visit_id: string | null;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  attachment_type: 'prescription' | 'aftercare' | 'other';
  data_url?: string;
  uploaded_by: string;
  uploader_name?: string;
  created_at: string;
}

export interface ContactInquiry {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  subject?: string | null;
  message: string;
  preferred_contact: ContactPreference | null;
  status: 'new' | 'in_progress' | 'closed' | 'spam';
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  source: ReviewSource;
  display_name: string | null;
  review_text: string;
  rating: number | null;
  consent_status: ConsentStatus;
  moderation_status: ModerationStatus;
  is_featured: boolean;
  submitted_at: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface GalleryCase {
  id: string;
  title: string;
  treatment_id: string | null;
  before_label: string;
  after_label: string;
  interval_label: string | null;
  before_media_id: string | null;
  after_media_id: string | null;
  caption: string | null;
  consent_status: ConsentStatus;
  publication_status: PublicationStatus;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface JournalArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  article_type:
    | 'Skin Care'
    | 'Acne & Scars'
    | 'Hair Care'
    | 'Procedures'
    | 'Ingredients & Products'
    | 'General Skin Health';
  tags: string[];
  cover_media_id: string | null;
  author_label: string | null;
  reading_time_minutes: number | null;
  clinical_review_status: PublicationStatus;
  publication_status: PublicationStatus;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EducationProduct {
  id: string;
  name: string;
  brand: string | null;
  category: string;
  concern_tags: string[];
  skin_types: string[];
  key_ingredients: string[];
  description: string;
  usage_guidance: string | null;
  image_media_id: string | null;
  publication_status: PublicationStatus;
  clinical_review_status: PublicationStatus;
  created_at: string;
  updated_at: string;
}

export type SectionPresetKey =
  | 'hero_split'
  | 'hero_overlay'
  | 'hero_centered'
  | 'services_bento'
  | 'services_list'
  | 'doctor_spotlight'
  | 'testimonials_grid'
  | 'testimonials_feature'
  | 'faq_two_column'
  | 'cta_sage'
  | 'cta_image_split'
  | 'blog_grid';

export interface ContentSection {
  id: string;
  page_key: string;
  section_key: string;
  section_type: string;
  preset?: SectionPresetKey;
  theme_variant?: 'light' | 'soft-sage' | 'soft-sand' | 'soft-red' | 'dark-sage';
  label: string;
  sort_order: number;
  is_enabled: boolean;
  is_protected?: boolean;
  content_en: Record<string, string>;
  content_ur: Record<string, string>;
  review_status: PublicationStatus;
}

export interface ThemeSettings {
  id: string;
  tokens: {
    clinicIvory: string;
    clinicSage: string;
    clinicChampagne: string;
    clinicInk: string;
    clinicMuted: string;
    clinicBorder: string;
    cardRadiusPx: number;
  };
  active_font_pair: 'cormorant-plus-jakarta' | 'playfair-dm-sans';
  is_published: boolean;
  updated_at: string;
}

export interface MediaAsset {
  id: string;
  file_name: string;
  category:
    | 'Doctor & Staff'
    | 'Clinic'
    | 'Treatment'
    | 'Results'
    | 'Journal'
    | 'Brand Assets'
    | 'Documents';
  mime_type: string;
  size_bytes: number;
  alt_text_en: string | null;
  alt_text_ur: string | null;
  visibility: MediaVisibility;
  patient_consent_status: ConsentStatus;
  data_url?: string | null;
  source_type?: 'upload' | 'url';
  focal_point?: string;
  created_at: string;
}

export interface RevenueEntry {
  id: string;
  entry_date: string;
  amount: number;
  currency: string;
  source_label: string | null;
  note: string | null;
  recorded_by: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_user_id: string | null;
  actor_label?: string;
  action: string;
  entity_table: string;
  entity_id: string | null;
  summary: string | null;
  created_at: string;
}

export interface TimeSlotOption {
  startsAt: string;
  endsAt: string;
  label: string;
}
