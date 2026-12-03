import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const CLINIC_TABLES = {
  userProfiles: 'user_profiles',
  userRoles: 'user_roles',
  clinicSettings: 'clinic_settings',
  bookingSettings: 'booking_settings',
  serviceCategories: 'service_categories',
  treatments: 'treatments',
  treatmentFaqs: 'treatment_faqs',
  packages: 'packages',
  packageTreatments: 'package_treatments',
  staffMembers: 'staff_members',
  treatmentStaff: 'treatment_staff',
  staffWeeklySchedules: 'staff_weekly_schedules',
  staffScheduleExceptions: 'staff_schedule_exceptions',
  patients: 'patients',
  appointments: 'appointments',
  appointmentEvents: 'appointment_events',
  patientVisits: 'patient_visits',
  patientClinicalNotes: 'patient_clinical_notes',
  patientAttachments: 'patient_attachments',
  contactInquiries: 'contact_inquiries',
  testimonials: 'testimonials',
  galleryCases: 'gallery_cases',
  journalArticles: 'journal_articles',
  educationProducts: 'education_products',
  contentPages: 'content_pages',
  contentSections: 'content_sections',
  themeSettings: 'theme_settings',
  mediaAssets: 'media_assets',
  revenueEntries: 'revenue_entries',
  auditLogs: 'audit_logs',
} as const;

export const CLINIC_BUCKETS = {
  publicMedia: 'clinic-public-media',
  patientRecords: 'patient-records',
} as const;

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabasePublishableKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabasePublishableKey &&
    (supabaseUrl.startsWith('https://') || supabaseUrl.startsWith('http://')),
);

/**
 * Browser Supabase client using only the public/publishable key.
 * Returns null when running in local Express preview mode without Supabase env vars.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export function getPublicMediaUrl(storagePath: string): string | null {
  if (!supabase || !storagePath) return null;
  const { data } = supabase.storage.from(CLINIC_BUCKETS.publicMedia).getPublicUrl(storagePath);
  return data?.publicUrl || null;
}
