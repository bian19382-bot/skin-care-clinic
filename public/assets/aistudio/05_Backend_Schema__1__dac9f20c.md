# 05_Backend_Schema.md

# Backend Schema — Supabase PostgreSQL
## Dr. Kaynat Skin & Laser Clinic

**Version:** 1.0  
**Status:** Planning specification only — no database has been created by this document  
**Database:** Supabase PostgreSQL  
**Timezone:** `Asia/Karachi`

---

## 1. Schema Principles

1. Use `public` schema for application tables and enable RLS on every exposed table.
2. Use UUID primary keys (`gen_random_uuid()`) unless an externally readable reference is needed.
3. Use `timestamptz` for timestamps and appointment instants; display in `Asia/Karachi`.
4. Use `created_at` and `updated_at` on mutable entities; update `updated_at` with a shared trigger.
5. Store money as `numeric(12,2)` plus a three-letter ISO currency code; initial currency is `PKR` only if the clinic confirms/sets it in settings. Do not seed prices.
6. Do not store patient uploads in public media storage.
7. Do not expose patient or appointment tables to anonymous browser reads.
8. Avoid storing unnecessary health data. Patient notes are manually entered by authorized clinic staff; this is not a diagnostic or prescribing system.
9. Role assignments live in protected tables, not user-editable auth metadata.
10. Keep database table and column names exactly as written here and use these names in frontend services.

## 2. Enum / Controlled Values

Recommended Postgres enums (or validated text CHECK constraints if migration tooling prefers):

- `app_role`: `owner_admin`, `clinic_admin`, `clinician`, `receptionist`, `content_editor`
- `appointment_status`: `pending`, `confirmed`, `completed`, `cancelled`
- `publication_status`: `draft`, `needs_clinician_review`, `published`, `archived`
- `moderation_status`: `pending`, `approved`, `rejected`
- `media_visibility`: `public`, `private`, `restricted`
- `contact_preference`: `whatsapp`, `phone`, `email`
- `review_source`: `patient_submitted`, `clinic_entered`, `external_reference`
- `consent_status`: `not_requested`, `pending`, `granted`, `withdrawn`
- `staff_schedule_exception_type`: `unavailable`, `special_hours`
- `content_locale`: `en`, `ur`

Appointment state changes do not introduce a separate `rescheduled` status. A reschedule updates the appointment time and creates an `appointment_events` event with `event_type = 'rescheduled'`.

## 3. Entity Relationship Overview

```text
auth.users
    |
    +---- user_profiles ---- user_roles ---- (app_role)

clinic_settings        booking_settings

service_categories ---- treatments ---- treatment_faqs
                               |
                               +---- treatment_staff ---- staff_members
                               |
                               +---- package_treatments ---- packages

staff_members ---- staff_weekly_schedules
       |          staff_schedule_exceptions
       |
       +---- appointments ---- patients
                    |
                    +---- appointment_events
                    +---- patient_visits

patients ---- patient_clinical_notes
    |
    +---- patient_attachments (private Storage objects)

contact_inquiries
testimonials
gallery_cases ---- treatments (optional)
journal_articles
education_products
content_pages ---- content_sections
theme_settings
media_assets
revenue_entries
audit_logs
```

## 4. Tables and Columns

Types below use PostgreSQL names. Fields marked `NULL` are optional. Add FK/indexes where stated. Avoid adding sensitive columns without an explicit clinic need.

### 4.1 `user_profiles`

One application profile for each Supabase Auth user.

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK; FK → `auth.users.id` ON DELETE CASCADE |
| `full_name` | text | NOT NULL |
| `display_name` | text | NULL |
| `phone` | text | NULL; private |
| `avatar_path` | text | NULL; public or private path according to policy |
| `preferred_locale` | content_locale | NOT NULL DEFAULT `en` |
| `is_active` | boolean | NOT NULL DEFAULT true |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

### 4.2 `user_roles`

Trusted role assignment per authenticated user.

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid | NOT NULL FK → `user_profiles.id` ON DELETE CASCADE |
| `role` | app_role | NOT NULL |
| `assigned_by` | uuid | NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |

Unique constraint: `(user_id, role)`. Only Owner Admin can assign/revoke roles. Do not trust `user_metadata` for authorization.

### 4.3 `clinic_settings`

Singleton configuration record for the public clinic profile.

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK; one active row enforced by application or singleton key |
| `brand_name` | text | NOT NULL DEFAULT `Dr. Kaynat Skin & Laser Clinic` |
| `doctor_display_name` | text | NOT NULL DEFAULT `Dr. Kaynat Imtiaz` |
| `professional_description` | text | NOT NULL DEFAULT `Dermatology, Aesthetic Physician` |
| `experience_years` | integer | NOT NULL DEFAULT 5; non-negative |
| `address` | text | NOT NULL; seed confirmed address |
| `city` | text | NOT NULL DEFAULT `Sadiqabad` |
| `region` | text | NOT NULL DEFAULT `Punjab` |
| `country` | text | NOT NULL DEFAULT `Pakistan` |
| `phone` | text | NOT NULL; seed confirmed phone |
| `whatsapp` | text | NOT NULL; seed confirmed WhatsApp |
| `email` | text | NOT NULL; seed confirmed email |
| `instagram_url` | text | NULL; seed supplied link |
| `facebook_url` | text | NULL; seed supplied link |
| `youtube_url` | text | NULL; seed supplied link |
| `default_locale` | content_locale | NOT NULL DEFAULT `en` |
| `enabled_locales` | content_locale[] | NOT NULL DEFAULT `{en,ur}` |
| `logo_media_id` | uuid | NULL FK → `media_assets.id` |
| `doctor_portrait_media_id` | uuid | NULL FK → `media_assets.id` |
| `opening_hours_configured` | boolean | NOT NULL DEFAULT false |
| `opening_hours` | jsonb | NULL; empty until supplied |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

Seed only the confirmed clinic facts above. Do not seed hours or credentials not supplied.

### 4.4 `booking_settings`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK; singleton |
| `timezone` | text | NOT NULL DEFAULT `Asia/Karachi` |
| `slot_duration_minutes` | integer | NULL until configured; positive if set |
| `buffer_minutes` | integer | NOT NULL DEFAULT 0; clinic configurable |
| `minimum_lead_minutes` | integer | NULL until configured |
| `maximum_advance_days` | integer | NULL until configured |
| `allow_public_requests` | boolean | NOT NULL DEFAULT true |
| `updated_by` | uuid | NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

Do not expose raw booking settings unless safe; availability endpoint returns calculated public slots only.

### 4.5 `service_categories`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `name` | text | NOT NULL |
| `slug` | text | NOT NULL UNIQUE |
| `description` | text | NULL |
| `sort_order` | integer | NOT NULL DEFAULT 0 |
| `is_active` | boolean | NOT NULL DEFAULT true |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

Initial category labels may include Skin, Laser, Hair, and Aesthetic. Seed as categories, not as proof of a particular procedure.

### 4.6 `treatments`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `category_id` | uuid | NOT NULL FK → `service_categories.id` |
| `title` | text | NOT NULL |
| `slug` | text | NOT NULL UNIQUE |
| `short_description` | text | NULL |
| `description` | text | NULL; sanitized rich text/Markdown |
| `concern_tags` | text[] | NOT NULL DEFAULT `{}` |
| `duration_minutes` | integer | NULL; positive if set |
| `price_amount` | numeric(12,2) | NULL; do not seed a value |
| `currency` | char(3) | NULL; required when `price_amount` is set; do not assume currency before clinic confirms |
| `price_display_mode` | text | NOT NULL DEFAULT `hidden`; allowed `hidden`, `fixed`, `starting_at`, `enquiry_only` |
| `preparation` | text | NULL; clinician-reviewed |
| `suitability` | text | NULL; clinician-reviewed |
| `risks_and_considerations` | text | NULL; clinician-reviewed |
| `aftercare` | text | NULL; clinician-reviewed |
| `clinical_review_status` | publication_status | NOT NULL DEFAULT `draft` |
| `is_published` | boolean | NOT NULL DEFAULT false |
| `featured` | boolean | NOT NULL DEFAULT false |
| `cover_media_id` | uuid | NULL FK → `media_assets.id` |
| `seo_title` | text | NULL |
| `seo_description` | text | NULL |
| `created_by` | uuid | NULL FK → `user_profiles.id` |
| `updated_by` | uuid | NULL FK → `user_profiles.id` |
| `published_at` | timestamptz | NULL |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

Public visibility requires `is_published = true` and `clinical_review_status = 'published'`. If price is NULL or display mode is `hidden`, do not show it publicly.

### 4.7 `treatment_faqs`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `treatment_id` | uuid | NOT NULL FK → `treatments.id` ON DELETE CASCADE |
| `question` | text | NOT NULL |
| `answer` | text | NOT NULL; clinician-reviewed when clinical |
| `sort_order` | integer | NOT NULL DEFAULT 0 |
| `is_published` | boolean | NOT NULL DEFAULT false |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

### 4.8 `packages`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `name` | text | NOT NULL |
| `slug` | text | NOT NULL UNIQUE |
| `description` | text | NULL |
| `price_amount` | numeric(12,2) | NULL |
| `currency` | char(3) | NULL; required when `price_amount` is set; do not assume currency before clinic confirms |
| `discount_percent` | numeric(5,2) | NULL; 0–100 |
| `validity_days` | integer | NULL |
| `publication_status` | publication_status | NOT NULL DEFAULT `draft` |
| `is_published` | boolean | NOT NULL DEFAULT false |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

Packages do not create checkout/payment flows.

### 4.9 `package_treatments`

| Column | Type | Rules |
|---|---|---|
| `package_id` | uuid | NOT NULL FK → `packages.id` ON DELETE CASCADE |
| `treatment_id` | uuid | NOT NULL FK → `treatments.id` |
| `quantity` | integer | NOT NULL DEFAULT 1; positive |
| `sort_order` | integer | NOT NULL DEFAULT 0 |

Primary key: `(package_id, treatment_id)`.

### 4.10 `staff_members`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `auth_user_id` | uuid | NULL FK → `user_profiles.id`; optional linked login |
| `full_name` | text | NOT NULL |
| `public_title` | text | NULL; verified only |
| `experience_years` | smallint | NULL; non-negative; seed 5 only from supplied clinic facts |
| `credentials` | text[] | NOT NULL DEFAULT `{}`; only verified facts |
| `bio` | text | NULL |
| `portrait_media_id` | uuid | NULL FK → `media_assets.id` |
| `is_active` | boolean | NOT NULL DEFAULT true |
| `is_bookable` | boolean | NOT NULL DEFAULT false until schedule configured |
| `is_public_profile` | boolean | NOT NULL DEFAULT true |
| `sort_order` | integer | NOT NULL DEFAULT 0 |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

Seed one row for Dr. Kaynat with only confirmed name, supplied description, and 5 years of experience if experience is separately shown. Do not populate degree/certification values.

### 4.11 `treatment_staff`

| Column | Type | Rules |
|---|---|---|
| `treatment_id` | uuid | NOT NULL FK → `treatments.id` ON DELETE CASCADE |
| `staff_member_id` | uuid | NOT NULL FK → `staff_members.id` ON DELETE CASCADE |

Primary key: `(treatment_id, staff_member_id)`.

### 4.12 `staff_weekly_schedules`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `staff_member_id` | uuid | NOT NULL FK → `staff_members.id` ON DELETE CASCADE |
| `weekday` | smallint | NOT NULL CHECK 0–6 |
| `start_time` | time | NOT NULL |
| `end_time` | time | NOT NULL; later than start |
| `break_start` | time | NULL |
| `break_end` | time | NULL |
| `is_available` | boolean | NOT NULL DEFAULT true |
| `effective_from` | date | NULL |
| `effective_until` | date | NULL |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

No schedules are seeded until the clinic supplies working hours.

### 4.13 `staff_schedule_exceptions`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `staff_member_id` | uuid | NOT NULL FK → `staff_members.id` ON DELETE CASCADE |
| `exception_date` | date | NOT NULL |
| `exception_type` | staff_schedule_exception_type | NOT NULL |
| `start_time` | time | NULL |
| `end_time` | time | NULL |
| `reason` | text | NULL; private admin note |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |

Unique or overlap validation is required for a given clinician/date.

### 4.14 `patients`

Private patient contact directory. Do not add diagnosis/medical history fields here.

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `patient_code` | text | NOT NULL UNIQUE; non-guessable public-facing code not equal to UUID |
| `full_name` | text | NOT NULL |
| `phone` | text | NOT NULL; normalized E.164 where possible |
| `email` | text | NULL |
| `preferred_locale` | content_locale | NOT NULL DEFAULT `en` |
| `preferred_contact` | contact_preference | NOT NULL DEFAULT `whatsapp` |
| `contact_consent_at` | timestamptz | NULL |
| `created_from` | text | NOT NULL DEFAULT `website_booking`; controlled values |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

Do not expose patient lists to anonymous callers. Use normalized phone and careful matching; never disclose whether a phone number already belongs to a patient to a public visitor.

### 4.15 `appointments`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `public_reference` | text | NOT NULL UNIQUE; random, non-sequential reference |
| `patient_id` | uuid | NOT NULL FK → `patients.id` |
| `treatment_id` | uuid | NOT NULL FK → `treatments.id` |
| `staff_member_id` | uuid | NOT NULL FK → `staff_members.id` |
| `starts_at` | timestamptz | NOT NULL |
| `ends_at` | timestamptz | NOT NULL; later than starts_at |
| `timezone` | text | NOT NULL DEFAULT `Asia/Karachi` |
| `status` | appointment_status | NOT NULL DEFAULT `pending` |
| `patient_message` | text | NULL; do not encourage sensitive details |
| `admin_note` | text | NULL; private |
| `source` | text | NOT NULL DEFAULT `website` |
| `idempotency_key` | text | NULL; unique when not null |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

A public request always starts as `pending`. Do not store payment information. Enforce availability server-side at insert time. Add indexes on `(starts_at)`, `(status, starts_at)`, `(staff_member_id, starts_at)`, `patient_id`, and unique indexes for `public_reference` and non-null `idempotency_key`.

### 4.16 `appointment_events`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `appointment_id` | uuid | NOT NULL FK → `appointments.id` ON DELETE CASCADE |
| `event_type` | text | NOT NULL; e.g. `created`, `confirmed`, `completed`, `cancelled`, `rescheduled`, `note_updated` |
| `old_status` | appointment_status | NULL |
| `new_status` | appointment_status | NULL |
| `old_starts_at` | timestamptz | NULL |
| `new_starts_at` | timestamptz | NULL |
| `actor_user_id` | uuid | NULL FK → `user_profiles.id`; null for secure public submission function |
| `summary` | text | NULL; no sensitive clinical details |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |

### 4.17 `patient_visits`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `patient_id` | uuid | NOT NULL FK → `patients.id` ON DELETE CASCADE |
| `appointment_id` | uuid | NULL FK → `appointments.id` |
| `treatment_id` | uuid | NULL FK → `treatments.id` |
| `staff_member_id` | uuid | NULL FK → `staff_members.id` |
| `visit_at` | timestamptz | NOT NULL |
| `visit_summary` | text | NULL; staff-entered |
| `created_by` | uuid | NOT NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |

### 4.18 `patient_clinical_notes`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `patient_id` | uuid | NOT NULL FK → `patients.id` ON DELETE CASCADE |
| `visit_id` | uuid | NULL FK → `patient_visits.id` ON DELETE SET NULL |
| `note_type` | text | NOT NULL; clinic-configured values |
| `note_body` | text | NOT NULL; clinician-entered only |
| `created_by` | uuid | NOT NULL FK → `user_profiles.id` |
| `updated_by` | uuid | NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

This is a restricted private notes store, not an automated diagnosis engine. Receptionist/content-editor roles have no access by default.

### 4.19 `patient_attachments`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `patient_id` | uuid | NOT NULL FK → `patients.id` ON DELETE CASCADE |
| `visit_id` | uuid | NULL FK → `patient_visits.id` ON DELETE SET NULL |
| `file_name` | text | NOT NULL |
| `storage_path` | text | NOT NULL UNIQUE; path in private `patient-records` bucket |
| `mime_type` | text | NOT NULL; allowlist |
| `size_bytes` | bigint | NOT NULL CHECK > 0 |
| `attachment_type` | text | NOT NULL; e.g. `prescription`, `aftercare`, `other` |
| `uploaded_by` | uuid | NOT NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |

Private bucket only. Use short-lived signed URLs after explicit role authorization.

### 4.20 `contact_inquiries`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `full_name` | text | NOT NULL |
| `phone` | text | NOT NULL |
| `email` | text | NULL |
| `message` | text | NOT NULL |
| `preferred_contact` | contact_preference | NULL |
| `status` | text | NOT NULL DEFAULT `new`; allowed `new`, `in_progress`, `closed`, `spam` |
| `handled_by` | uuid | NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

### 4.21 `testimonials`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `source` | review_source | NOT NULL |
| `display_name` | text | NULL; only as consent allows |
| `review_text` | text | NOT NULL |
| `rating` | smallint | NULL CHECK 1–5; only if supplied |
| `consent_status` | consent_status | NOT NULL DEFAULT `pending` |
| `moderation_status` | moderation_status | NOT NULL DEFAULT `pending` |
| `is_featured` | boolean | NOT NULL DEFAULT false |
| `submitted_at` | timestamptz | NULL |
| `approved_by` | uuid | NULL FK → `user_profiles.id` |
| `approved_at` | timestamptz | NULL |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

Public read is restricted to approved, consented, published testimonials. Clinic-entered testimonials must not be labelled “verified”.

### 4.22 `gallery_cases`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `title` | text | NOT NULL |
| `treatment_id` | uuid | NULL FK → `treatments.id` |
| `before_media_id` | uuid | NOT NULL FK → `media_assets.id` |
| `after_media_id` | uuid | NOT NULL FK → `media_assets.id` |
| `caption` | text | NULL; approved only |
| `consent_status` | consent_status | NOT NULL DEFAULT `pending` |
| `consent_recorded_at` | timestamptz | NULL |
| `publication_status` | publication_status | NOT NULL DEFAULT `draft` |
| `is_published` | boolean | NOT NULL DEFAULT false |
| `approved_by` | uuid | NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

Public query requires both `consent_status = 'granted'` and `is_published = true` and `publication_status = 'published'`.

### 4.23 `journal_articles`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `title` | text | NOT NULL |
| `slug` | text | NOT NULL UNIQUE |
| `excerpt` | text | NULL |
| `body` | text | NOT NULL; sanitized rich text/Markdown |
| `article_type` | text | NOT NULL; controlled categories |
| `tags` | text[] | NOT NULL DEFAULT `{}` |
| `cover_media_id` | uuid | NULL FK → `media_assets.id` |
| `author_label` | text | NULL; real author only |
| `clinical_review_status` | publication_status | NOT NULL DEFAULT `draft` |
| `publication_status` | publication_status | NOT NULL DEFAULT `draft` |
| `seo_title` | text | NULL |
| `seo_description` | text | NULL |
| `published_at` | timestamptz | NULL |
| `created_by` | uuid | NULL FK → `user_profiles.id` |
| `updated_by` | uuid | NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

### 4.24 `education_products`

Informational-only product/ingredient reference library. It is not a commerce catalogue.

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `name` | text | NOT NULL |
| `brand` | text | NULL |
| `category` | text | NULL |
| `description` | text | NOT NULL |
| `image_media_id` | uuid | NULL FK → `media_assets.id` |
| `external_reference_url` | text | NULL; informational reference only |
| `publication_status` | publication_status | NOT NULL DEFAULT `draft` |
| `clinical_review_status` | publication_status | NOT NULL DEFAULT `draft` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

No stock, quantity, cart, order, checkout, or payment columns.

### 4.25 `content_pages`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `page_key` | text | NOT NULL UNIQUE; e.g. `home`, `about`, `treatments`, `results`, `journal`, `contact`, `faq` |
| `title` | text | NOT NULL |
| `is_published` | boolean | NOT NULL DEFAULT false |
| `updated_by` | uuid | NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

### 4.26 `content_sections`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `page_id` | uuid | NOT NULL FK → `content_pages.id` ON DELETE CASCADE |
| `section_key` | text | NOT NULL |
| `section_type` | text | NOT NULL; component type key |
| `sort_order` | integer | NOT NULL DEFAULT 0 |
| `is_enabled` | boolean | NOT NULL DEFAULT true |
| `content_en` | jsonb | NOT NULL DEFAULT `{}` |
| `content_ur` | jsonb | NOT NULL DEFAULT `{}` |
| `review_status` | publication_status | NOT NULL DEFAULT `draft` |
| `updated_by` | uuid | NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

Unique constraint: `(page_id, section_key)`. Use validated JSON schemas per `section_type`; never render arbitrary HTML/JS from the CMS.

### 4.27 `theme_settings`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK; singleton |
| `tokens` | jsonb | NOT NULL; validated set of allowed design tokens |
| `active_font_pair` | text | NOT NULL DEFAULT `cormorant-plus-jakarta` |
| `logo_light_media_id` | uuid | NULL FK → `media_assets.id` |
| `logo_dark_media_id` | uuid | NULL FK → `media_assets.id` |
| `favicon_media_id` | uuid | NULL FK → `media_assets.id` |
| `is_published` | boolean | NOT NULL DEFAULT false |
| `updated_by` | uuid | NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() |

Do not accept arbitrary CSS/JavaScript from this table. Theme tokens must be allowlisted and contrast-checked.

### 4.28 `media_assets`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `file_name` | text | NOT NULL |
| `bucket_name` | text | NOT NULL |
| `storage_path` | text | NOT NULL UNIQUE |
| `mime_type` | text | NOT NULL |
| `size_bytes` | bigint | NOT NULL CHECK > 0 |
| `width_px` | integer | NULL |
| `height_px` | integer | NULL |
| `category` | text | NOT NULL |
| `alt_text_en` | text | NULL |
| `alt_text_ur` | text | NULL |
| `visibility` | media_visibility | NOT NULL DEFAULT `private` |
| `patient_consent_status` | consent_status | NOT NULL DEFAULT `not_requested` |
| `uploaded_by` | uuid | NOT NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |

Only public bucket assets with `visibility = 'public'` can appear in public components. Patient attachments use the separate private table/bucket.

### 4.29 `revenue_entries`

Manual-record-only finance summary support; no payment gateway.

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `entry_date` | date | NOT NULL |
| `amount` | numeric(12,2) | NOT NULL CHECK >= 0 |
| `currency` | char(3) | NOT NULL |
| `source_label` | text | NULL |
| `note` | text | NULL; admin-only |
| `recorded_by` | uuid | NOT NULL FK → `user_profiles.id` |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |

Never calculate revenue by multiplying appointment count and treatment price. Only actual manual entries appear.

### 4.30 `audit_logs`

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | PK |
| `actor_user_id` | uuid | NULL FK → `user_profiles.id` |
| `action` | text | NOT NULL |
| `entity_table` | text | NOT NULL |
| `entity_id` | uuid | NULL |
| `summary` | text | NULL; no clinical note content or secrets |
| `ip_hash` | text | NULL; only if operationally justified |
| `created_at` | timestamptz | NOT NULL DEFAULT now() |

Use for important admin changes and permission changes. Do not store tokens, raw patient details, clinical note bodies, or private file URLs in the log.

## 5. Relationships and Cardinality

- One `service_categories` row has many `treatments`.
- One `treatments` row has many `treatment_faqs`.
- `treatments` and `staff_members` are many-to-many through `treatment_staff`.
- `packages` and `treatments` are many-to-many through `package_treatments`.
- One `staff_members` row has many schedules/exceptions and appointments.
- One `patients` row has many appointments, visits, notes, and attachments.
- One appointment has many `appointment_events` and may link to one visit.
- One `content_pages` row has many ordered `content_sections`.
- `media_assets` may be referenced by treatments, staff, clinic settings, themes, journal articles, and gallery cases.

## 6. Indexes and Constraints

Required indexes:

- `treatments(slug)` unique; `(is_published, clinical_review_status, category_id)`.
- `service_categories(slug)` unique; `(is_active, sort_order)`.
- `staff_members(is_active, is_bookable)`.
- `staff_weekly_schedules(staff_member_id, weekday)`.
- `staff_schedule_exceptions(staff_member_id, exception_date)`.
- `appointments(public_reference)` unique; `(starts_at)`; `(status, starts_at)`; `(staff_member_id, starts_at)`; `(patient_id, starts_at DESC)`.
- `appointments(idempotency_key)` unique where not null.
- `patients(phone)` index; do not make phone globally unique unless clinic-approved duplicate policy requires it.
- `testimonials(moderation_status, is_featured)`.
- `gallery_cases(is_published, publication_status, consent_status)`.
- `journal_articles(slug)` unique; `(publication_status, published_at DESC)`.
- `content_sections(page_id, sort_order)` and unique `(page_id, section_key)`.
- `media_assets(bucket_name, storage_path)` unique.
- `revenue_entries(entry_date)`.
- `audit_logs(created_at DESC)`.

Add CHECK constraints for positive time/duration values, valid rating range, positive media size, discount range, schedule end after start, and `(price_amount IS NULL OR currency IS NOT NULL)` on treatments/packages. Validate no overlapping appointment for the same clinician in the server transaction/function.

## 7. RLS and Grants Matrix

Enable RLS on **every table in the exposed `public` schema**, including tables that are intended to be service-only. Revoke broad default grants as needed; grants and policies both matter.

| Table group | anon | authenticated public/admin | Cloudflare server function |
|---|---|---|---|
| `service_categories` | SELECT active only | SELECT; admin CRUD by role | Service access as needed |
| `treatments`, `treatment_faqs` | SELECT published only | SELECT; treatment roles CRUD | Read for validation |
| `packages`, `package_treatments` | SELECT published only | Admin CRUD | Read as needed |
| `staff_members` | SELECT safe public fields only | Admin manage; clinician scoped | Availability calculation |
| `staff_weekly_schedules`, exceptions | No raw SELECT | Authorized admin manage | Read to calculate slots |
| `patients` | No access | Explicit role-based access | Create/match during validated booking only |
| `appointments`, `appointment_events` | No access | Role-based access | Create pending booking; limited server operations |
| `patient_visits`, `patient_clinical_notes`, `patient_attachments` | No access | Clinician/Owner/explicit roles only | No general use; private signed upload flow only if implemented |
| `contact_inquiries` | No direct access | Admin/receptionist access | Public insert after validation |
| `testimonials` | Approved/consented SELECT only | Admin moderation | Optional public submit endpoint if later enabled |
| `gallery_cases` | Consent + published SELECT only | Admin manage | No general public write |
| `journal_articles`, `education_products` | Published SELECT only | Content/editor/admin CRUD | Read if needed |
| `content_pages`, `content_sections` | Published enabled content only | Content/admin CRUD | Read public output as needed |
| `theme_settings`, `clinic_settings` | Public-safe published settings only | Owner/admin update | Read safe values only |
| `media_assets` | Public-only media metadata | Role-based media management | Upload policies if server-mediated |
| `revenue_entries`, `audit_logs`, `user_roles`, `user_profiles` | No access | Restricted by role / own profile | Server-only where required |

### Policy requirements

- Public data queries filter to publication/consent/active states in the database policy, not only in frontend code.
- Admin role checks use a trusted helper function reading `user_roles`.
- Use a fixed `search_path` on `SECURITY DEFINER` helpers and avoid policy recursion.
- Do not rely solely on route guards or hidden UI buttons.
- `service_role` bypasses RLS; it must be used only in Cloudflare server runtime and only for limited server endpoints.
- Do not grant `anon` broad INSERT/UPDATE/DELETE rights on application tables.
- Test policies using actual anon and authenticated roles, including a user with no assigned role.

## 8. Storage Buckets and Policies

### `clinic-public-media`

- Public read only for assets with approved `visibility = 'public'` metadata.
- Authenticated authorized media/admin roles may upload/update/delete.
- Patient result image files must not be publishable until `patient_consent_status = 'granted'` and the related gallery case is approved/published.
- Use safe file type/size allowlists and random storage object paths.

### `patient-records`

- Private bucket, no anonymous read.
- Upload/download allowed only for authenticated users with patient-record permission and matching RLS/storage policy.
- Use short-lived signed URLs after authorization.
- Do not reuse a public media object path for a patient attachment.

## 9. Database Functions and Triggers

Recommended functions:

- `set_updated_at()` trigger for mutable tables.
- `has_app_role(role_key)` or equivalent safe helper for role checks.
- `is_owner_admin()` helper.
- `get_public_available_slots(staff_id, treatment_id, date_range)` only if implemented securely; Cloudflare availability API can instead calculate with restricted server credentials.
- `create_public_booking_request(payload, idempotency_key)` transaction or Cloudflare server transaction sequence that validates treatment/staff/status/slot and inserts patient + appointment + event safely.
- `record_appointment_event()` trigger or server-side service function.
- Optional `prevent_appointment_overlap()` transaction-level check/constraint strategy; ensure concurrency is handled, not just a client query.

Do not create functions that expose private patient information to anonymous callers.

## 10. Public API Contract

### `GET /api/availability`

Input: `treatmentId`, `staffMemberId`, `fromDate`, `toDate`.  
Output: dates and available slot start/end values only, timezone and a short status.  
Never return private schedules, patient identifiers, or conflicting appointment details.

### `POST /api/bookings`

Input: treatment/staff IDs, selected starts/ends, name, phone, optional email/note, preferred locale/contact, consent boolean, idempotency key.  
Server actions: validate schema; verify published treatment and bookable staff; recheck schedule/exception/slot; enforce no-overlap; normalize phone; safely create/match patient; create `pending` appointment; create `appointment_events` row; return reference only.

### `POST /api/contact`

Input: name, phone, optional email, message, preferred contact.  
Server actions: validate, apply rate-limit/anti-spam, insert inquiry, return success acknowledgement.

## 11. Seed Data Rules

Allowed seed data:

- Confirmed clinic profile/contact/social details.
- Doctor row for Dr. Kaynat Imtiaz with supplied professional description and experience only.
- Service category labels: Skin, Laser, Hair, Aesthetic.
- Concern taxonomy labels from the confirmed brief.
- Initial Owner Admin role only after the account is verified and intentionally supplied.

Do not seed:

- Fake appointments/patients/reviews/revenue/analytics.
- Fake schedules or opening hours.
- Unverified degrees/certifications.
- Unconfirmed procedures, brands/devices, prices, packages, or outcomes.

## 12. Migration and Setup Order

1. Create Supabase project and configure Auth providers; disable public sign-up.
2. Create enums/types and safe helper functions.
3. Create `user_profiles` and `user_roles` with RLS/grants.
4. Create `media_assets` after `user_profiles` because later tables reference media IDs.
5. Create clinic settings, booking settings, categories, treatments, FAQs, packages, staff and schedules.
6. Create patient, appointment, appointment event, visit, notes, and attachments tables.
7. Create CMS, testimonials, gallery, journal, education products, revenue, and audit tables.
8. Add indexes, FK constraints, updated-at triggers, availability/no-overlap logic.
9. Create storage buckets and policies.
10. Apply RLS and grants to every table; test anon/authenticated/role scenarios.
11. Seed only confirmed clinic profile and taxonomy data.
12. Add the verified Owner Admin identity and test admin access.
13. Set Cloudflare environment variables; test API and frontend against staging before public launch.

This file defines the schema specification. It does not create the database by itself.
