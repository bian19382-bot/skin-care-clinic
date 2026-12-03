# 03_App_Flow.md

# App Flow — User and Admin Experience
## Dr. Kaynat Skin & Laser Clinic

**Version:** 1.0  
**Route contract:** Approved Stitch ZIP — 35 screens, 70 desktop/mobile views  
**Default timezone:** `Asia/Karachi`

---

## 1. Application Shells

### Public shell

- Sticky public header with temporary wordmark, primary navigation, EN/Urdu switch, and Book Consultation CTA.
- Mobile menu drawer with navigation, WhatsApp, language switch, and booking CTA.
- Public content region.
- Footer with address, phone, email, social links, privacy/terms/booking policy links.
- Floating booking CTA appears only when appropriate and is hidden during booking flow or open modal/drawer.

### Admin shell

- Separate protected layout with left sidebar, top bar, breadcrumb, search, notifications placeholder, light/dark toggle, and profile menu.
- Sidebar groups: Overview; Appointments; Clinic Content; Patients; Reviews; Reports; Settings.
- Mobile admin nav becomes off-canvas drawer and list/table content becomes stacked cards or carefully labelled horizontal scroll.
- All admin routes are session-protected and role-checked.

## 2. Public Route Inventory and Navigation

| Screen | Route | Entry points | Main actions / next routes |
|---|---|---|---|
| Home Page | `/` | Logo, public root | Concern Finder → `/concerns`; treatments → `/treatments`; doctor → `/about`; results → `/results`; booking → `/book/treatment` |
| Treatments Catalog | `/treatments` | Header, home feature cards, concern finder | Filter/search; View details → `/treatments/:slug`; Book → `/book/treatment` |
| Treatment Detail | `/treatments/:slug` | Catalog, concern finder, journal related link | Book this treatment → `/book/treatment` with treatment preselected; FAQ/contact links |
| Skin Concern Finder | `/concerns` | Home selector, header/footer | Select concern → filtered results or `/treatments`; choose published treatment detail |
| About & Clinic Tour | `/about` | Header, home doctor spotlight | Contact → `/contact`; booking → `/book/treatment` |
| Results Gallery | `/results` | Header, home results preview | Filter cases; comparison control; booking CTA |
| Reviews & Testimonials | `/reviews` | Footer, home reviews preview | Approved review reading; contact/booking CTA |
| Skin & Hair Journal | `/journal` | Header, home education preview | Article card → `/journal/:slug`; related topics |
| Journal Article Detail | `/journal/:slug` | Journal card, search/SEO landing | Related article/treatment → detail; booking CTA; back to journal |
| Skin Care Product Education Library | `/skin-care-library` | Journal, footer | Open educational entry; no add-to-cart or checkout |
| Contact & Location | `/contact` | Header, footer, WhatsApp | `tel:` call, WhatsApp click-to-chat, `mailto:`, social links, map directions |
| FAQ & Patient Policies | `/faq` | Header/footer/booking help | Expand accordions; booking/contact links |

### Public navigation rules

- Header active state follows current canonical route.
- All routes have breadcrumb behavior where shown in Stitch.
- On mobile, bottom booking CTA must not obscure form submit controls, footer, safe areas, or virtual keyboard.
- Public content only displays `published` records.
- Unconfigured opening hours display “Contact the clinic for current hours”; never infer Open/Closed.

## 3. Appointment Request Wizard

### 3.1 Step-by-step flow

```text
Home / Treatment / Contact CTA
              |
              v
13. /book/treatment
Select active published treatment
              |
              v
14. /book/specialist
Select active bookable clinician
(Dr. Kaynat only if sole active clinician)
              |
              v
15. /book/schedule
Select available date + slot
(server-calculated, Asia/Karachi)
              |
              v
16. /book/details
Name + phone + optional email + note
preferred language/contact + consent
              |
              v
       POST /api/bookings
  validate + recheck slot + persist
              |
       +------+------+
       |             |
       v             v
   Success        Error / stale slot
       |             |
       v             v
17. /book/confirmation    Return to Step 3 or retry
“Request received — pending confirmation”
```

### 3.2 Step behavior

**Step 1 — Select Treatment (`/book/treatment`)**
- Load active published treatments and categories.
- User may select one treatment; show its category and only configured duration/price if allowed.
- Continue disabled until a valid selection is made.
- Back link returns to prior public route if stored; otherwise `/treatments`.

**Step 2 — Choose Specialist (`/book/specialist`)**
- Load active bookable staff connected to the selected treatment (if assignment rules are configured).
- If exactly one eligible clinician exists, show and preselect that clinician.
- Never show invented staff names or credentials.
- If no clinician is bookable, explain that online slots are not configured and provide call/WhatsApp.

**Step 3 — Date & Time (`/book/schedule`)**
- Fetch `GET /api/availability` for selected clinician/treatment and requested date range.
- Show only slots that pass schedule, exception, duration, buffer, lead-time, and existing appointment checks.
- Use `Asia/Karachi` for interpretation and presentation.
- When schedule setup is missing, show a clear not-yet-configured state and contact CTA.
- If a slot becomes unavailable before final submit, show an inline message and refresh available slots.

**Step 4 — Patient Details (`/book/details`)**
- Required: patient name, normalized phone, acknowledgement/consent to be contacted about the request.
- Optional: email, note, preferred language, preferred contact channel.
- Do not request date of birth, diagnosis, medication history, photographs, or payment details in public booking.
- Validate client-side for UX and server-side before persistence.
- Submit button text: “Send Appointment Request”.

**Request Received (`/book/confirmation`)**
- Display a generated public reference and selected request summary only.
- Exact wording: request received and awaiting clinic confirmation; this is not a confirmed appointment.
- Show WhatsApp/call contact CTA and home link.
- Do not expose patient ID or internal database identifiers.

### 3.3 Booking state management

- Keep non-sensitive wizard selections in route state/session memory; do not store patient personal information in localStorage.
- Clear draft data after success or explicit cancellation.
- Server is authoritative for availability and pending status.
- Use an idempotency token to avoid duplicate appointment creation from double-click/retry.
- Do not auto-send email or WhatsApp. The clinic can initiate contact from the admin detail screen.

## 4. Contact and Enquiry Flow

```text
Contact page / WhatsApp CTA
          |
    +-----+----------------+
    |                      |
    v                      v
Phone / WhatsApp / Email   Contact form
(user-initiated)           |
                           v
                   POST /api/contact
                           |
                 +---------+---------+
                 |                   |
                 v                   v
              Saved               Validation error
                 |
                 v
       Success acknowledgement
```

WhatsApp link uses the supplied clinic number and opens a prefilled message. Email opens `mailto:klineliv78@gmail.com`. Automated outbound message delivery is not part of the initial scope.

## 5. Admin Authentication and Route Flow

```text
/admin/* request
       |
       v
Check Supabase session
       |
  +----+----+
  |         |
 No        Yes
  |         |
  v         v
/admin/login  Load trusted user_roles
              |
         +----+-----+
         |          |
       Allowed   Not allowed
         |          |
         v          v
      /admin      403 Access Denied
```

- No public sign-up route.
- Owner Admin creates/invites additional staff accounts only after verifying their identity and permission requirements.
- The default launch role is Owner Admin. Additional role templates remain disabled/unassigned until the clinic requests them.
- Admin route guard is not a substitute for RLS.

## 6. Admin Navigation Map

| Sidebar group | Screen | Route | Key actions |
|---|---|---|---|
| Overview | Admin Dashboard Overview | `/admin` | KPI, calendar preview, quick actions |
| Appointments | Appointment Calendar | `/admin/appointments` | Search, filter, calendar/list, drag/drop preview, open detail |
| Appointments | Appointment Detail & Actions | `/admin/appointments/:id` | Confirm, complete, cancel, reschedule, WhatsApp/email draft |
| Clinic Content | Treatments Manager | `/admin/treatments` | Search, filter, add, edit, publish, archive/delete |
| Clinic Content | Treatment Editor | `/admin/treatments/new` | Create/edit treatment, review state, SEO, media, price |
| Clinic Content | Packages Manager | `/admin/packages` | Create/update/publish packages; empty state initially |
| Clinic Content | Page & Section Customizer | `/admin/content/pages` | Edit page sections, visibility, order, preview, publish |
| Clinic Content | Theme & Brand Settings | `/admin/content/theme` | Colors, fonts, logo assets, preview, reset |
| Clinic Content | Media Library | `/admin/media` | Upload, categorize, alt text, consent, focal point |
| Clinic Content | Blog & Education Manager | `/admin/journal` | Draft, review, edit, preview, publish |
| Patients | Patient CRM Directory | `/admin/patients` | Search, filter, add, open record |
| Patients | Patient Digital Record | `/admin/patients/:id` | Overview, visit history, clinical notes, attachments |
| Reviews | Reviews Moderation | `/admin/reviews` | Approve, reject, feature/unfeature |
| Reports | Analytics Reports | `/admin/analytics` | Appointment reports, manually recorded revenue |
| Settings | Doctor & Staff Roster | `/admin/staff` | Add/edit/deactivate staff, bookable toggle |
| Settings | Staff Profile & Schedule Editor | `/admin/staff/:id` | Profile, weekly schedule, exceptions, assigned treatments |
| Settings | Clinic Settings & Access Control | `/admin/settings` | Clinic profile, hours, booking rules, notifications, roles |

## 7. Admin Workflows

### 7.1 Appointment management

1. Admin opens calendar/list.
2. Search/filter by date, status, treatment, or staff.
3. Open appointment detail.
4. Review request summary and patient contact details.
5. Choose Confirm, Complete, Cancel, or Reschedule based on current state and permission.
6. Show confirmation dialog; reschedule validates availability before saving.
7. Write an `appointment_events` record and update the appointment.
8. Optional click on WhatsApp/email opens a message draft; sending is user-initiated.

### 7.2 Treatment management

1. Open Treatments Manager.
2. Add or edit using Treatment Editor.
3. Complete basic content, category, concern tags, clinical detail, duration, price visibility, images, FAQs, SEO metadata.
4. Save Draft or Submit for Clinician Review.
5. Publish only when required clinical review is approved.
6. Public catalogue immediately reads only active published treatments.

### 7.3 Page and theme customizer

1. Select a page in the page tree.
2. Reorder/toggle/edit a section.
3. Preview desktop/mobile using the existing Stitch layout.
4. Save Draft.
5. Publish changes after validation.
6. Theme changes are constrained to approved tokens and contrast checks; no free-form CSS injection.

### 7.4 Staff and schedule management

1. Open staff roster.
2. Add/edit a staff profile only with supplied data.
3. Set active/bookable status, profile visibility, treatment assignments.
4. Configure weekly hours, breaks, date exceptions, slot duration, and buffer.
5. Reject overlapping schedule entries.
6. Public booking availability recalculates from these records.

### 7.5 Patient CRM and digital record

1. Authorized user searches patient directory.
2. Open patient record only if their role permits it.
3. View overview, visits, clinician notes, treatments, attachments, aftercare.
4. Create/update clinical notes only for a role explicitly permitted to do so.
5. Upload private files to `patient-records` and access them through short-lived signed URLs.
6. Record author/timestamp for notes and upload metadata.
7. Do not generate diagnoses or prescriptions.

### 7.6 Content publishing

- Review and testimonials flow through pending → approved/rejected; featured is a property of an approved item.
- Journal/service clinical text flow through Draft → Needs clinician review → Published.
- Gallery result cases require recorded consent plus approval before public exposure.
- Media Library separates public media from private patient attachments.

## 8. Role and Permission Matrix

Initial deployment assigns only `owner_admin`. The following are recommended defaults, to be adjusted by the Owner Admin before inviting staff.

| Capability | Owner Admin | Clinic Admin | Clinician | Receptionist | Content Editor |
|---|---:|---:|---:|---:|---:|
| Clinic settings / access control | Yes | Configurable | No | No | No |
| Appointments | Full | Full | Assigned | Manage operational fields | No |
| Patient contact directory | Full | Full | Assigned | Limited | No |
| Clinical notes / patient attachments | Full if authorized | Explicit grant | Assigned / explicit | No by default | No |
| Treatment content | Full | Full | Clinical review | No | Edit non-clinical fields |
| Publish clinical treatment content | Yes after approval | Explicit grant | Clinical approval | No | No |
| CMS pages / theme | Full | Full | No | No | Content-only |
| Reviews moderation | Full | Full | No | No | No |
| Analytics | Full | Full | Limited aggregate | Limited aggregate | No |
| Media public uploads | Full | Full | If allowed | No | Content media only |

Every permission must be enforced server-side/database-side. The matrix is not a substitute for row-level policies.

## 9. UI States and Feedback

### Public pages

- Loading skeleton for content lists/cards.
- Empty states for no treatments, no results, no reviews, no journal entries, and no available slots.
- Field-level validation with concise, accessible messages.
- Form submission pending state and anti-double-submit lock.
- Booking success state clearly says “Request received — pending confirmation”.
- Network/server error with retry/contact fallback.

### Admin pages

- Table and chart skeletons.
- Filter-empty state distinct from database-empty state.
- Toast for successful save/publish/status change.
- Confirmation modal for delete/cancel/reschedule/publish/reset.
- Dirty-form warning when navigating away from unsaved changes.
- Access denied and expired session states.
- Error states do not reveal SQL, stack trace, credentials, or sensitive patient content.

## 10. Language / Direction Behavior

- Default public locale: English (unless owner later selects another default).
- Urdu locale sets document language and `dir="rtl"` at page root.
- Navigation alignment, breadcrumbs, arrows, form layout, drawers, and icon directions mirror as appropriate.
- Keep contact numbers, URLs, and the official brand spelling readable in RTL.
- Admin interface may remain English in the first release unless a later explicit request adds Urdu admin translations.
