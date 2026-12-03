# 06_Implementation_Plan.md

# Implementation Plan — Google AI Studio One-Pass Build
## Dr. Kaynat Skin & Laser Clinic

**Version:** 1.0  
**Execution model:** One complete AI Studio build using all six project documents plus the approved Stitch UI ZIP  
**Frontend:** React + TypeScript + Vite  
**Backend target:** Supabase-ready; actual Supabase project/schema is created later  
**Hosting target:** Cloudflare Pages + Pages Functions/Workers

---

## 1. Master Instruction to the Builder

Build the complete Dr. Kaynat Skin & Laser Clinic website and admin application in one coherent implementation using these six documents and the approved Google Drive UI ZIP.

**The approved Stitch ZIP is the UI source of truth.** Inspect all 70 `code.html` designs (35 desktop + 35 mobile) and the two included design-system Markdown documents. Convert those exact designs into responsive React + TypeScript components. Do not create a new visual design. Preserve canonical screen names, routes, layout, content hierarchy, spacing, colors, fonts, imagery placeholders, and responsive behavior. Wire functionality and data without changing the UI intent.

Do not create the Supabase project, execute migrations, or invent secrets in this build. Deliver a Supabase-ready frontend/data-service layer using the exact schema names in `05_Backend_Schema.md` and the environment variable names in `02_TRD.md`.

No online payments, product checkout, patient login, AI chatbot, or AI diagnosis is in scope.

## 2. Source Documents and Priority

Read all six documents fully:

1. `01_PRD.md` — product scope and acceptance requirements.
2. `02_TRD.md` — architecture, tools, environment, deployment and security.
3. `03_App_Flow.md` — user/admin flows, permissions and UI states.
4. `04_UI_UX_Design_Brief.md` — exact Stitch visual source contract.
5. `05_Backend_Schema.md` — exact table/column naming and RLS plan.
6. `06_Implementation_Plan.md` — build sequence and verification.

Priority when interpreting requirements:

1. Approved Stitch ZIP for visual design and canonical 35-screen names/routes.
2. PRD for confirmed business rules and scope.
3. Backend Schema for database names and relationships.
4. App Flow for interactions/permissions.
5. TRD for architecture/deployment/security.
6. This Implementation Plan for execution order.

If two documents conflict, do not silently guess. Report the conflict and use the safest non-destructive interpretation until resolved.

## 3. Internal Build Order (No User-Facing Phase Prompts)

### Step A — Inspect and map the approved ZIP

- Enumerate all 70 HTML files and both design-system Markdown files.
- Verify the 35 desktop/mobile pairs.
- Map each folder to its route and React page component using `04_UI_UX_Design_Brief.md`.
- Identify repeated layout/components and shared design tokens.
- Note that standalone `components/` sticker sheets and real clinic image assets are not present; extract shared patterns from HTML files and keep labelled placeholders.

### Step B — Scaffold the production Vite application

- Create React + TypeScript + Vite application.
- Configure Tailwind locally (compiled CSS); do not use Tailwind CDN in production.
- Install only necessary compatible dependencies: React Router, Supabase JS, Framer Motion, form validation/form-state tools, chart/calendar utilities as required.
- Add TypeScript strictness, lint/typecheck/build scripts, `.gitignore`, `.env.example`, `.npmrc` as specified, `package-lock.json`.
- Keep a single npm lockfile; do not add `bun.lock`/`bun.lockb`.

### Step C — Implement design tokens and shared shells

- Implement exact public and admin color tokens, typography, spacing, radii, shadows, breakpoints, and motion rules.
- Build `PublicLayout` with header, mobile drawer, footer, locale switch, and floating booking CTA.
- Build `AdminLayout` with sidebar, topbar, breadcrumbs, theme toggle, mobile drawer, toasts, modals, and confirmation surfaces.
- Complete admin light/dark mode for all 18 admin screens and desktop/mobile responsive variants.
- Implement English and Urdu locale infrastructure with proper RTL direction.

### Step D — Build all 17 public screen routes

Build the 12 informational/content pages and five booking screens exactly from the Stitch ZIP:

- Home, treatments catalogue/detail, concern finder, about/clinic tour, results gallery, reviews, journal index/article, product education library, contact/location, FAQ/policies.
- Booking Step 1 through Step 4 and request-received page.
- Use typed data models and service adapters. Use empty/loading/error states when data is absent.
- Never replace content placeholders with invented claims, hours, prices, patients, or outcomes.

### Step E — Build booking experience and validation

- Build the four-step wizard with selected treatment/staff/date/time state.
- Fetch availability through the planned `/api/availability` endpoint; do not hardcode sample appointment slots as real.
- Validate all request fields on both client and server.
- Submit to `/api/bookings` and display a pending request receipt only after successful server response.
- Do not save patient name/phone/email in localStorage.
- Handle stale slots, duplicate submit, server errors, and no-schedule states.

### Step F — Build all 18 admin screen routes

- Admin sign-in and route guards.
- Dashboard overview and analytics components.
- Appointment calendar and detail/actions.
- Treatment and package manager/editor.
- Page/section customizer and theme settings.
- Staff roster and schedule editor.
- Patient CRM and restricted digital record.
- Review moderation, media library, journal manager, reports, clinic settings/access control.
- Implement realistic empty states with zero/factual values, not fake counts or example patients presented as real.

### Step G — Add Supabase-ready data/services

- Create one browser Supabase client using `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Create typed services for every table named in `05_Backend_Schema.md`.
- Use table/column names exactly as defined in the schema document.
- Use the published/active status filter in the query layer, with RLS as the actual security boundary.
- Build Cloudflare Pages Functions source for availability, booking, and contact server routes; use server-only environment bindings and never expose service-role key.
- If live Supabase keys are not yet available, keep a clear development adapter/mock repository behind the same typed interfaces. Mark mock mode clearly and never pass mock patient/revenue/review data as real.
- Do not create a second inconsistent data schema or invent extra table names.

### Step H — Connect CRUD and state transitions

- Connect treatment, category, FAQ, package, staff, schedules, page sections, theme, testimonials, gallery, journal, product education, clinic settings, and media CRUD.
- Connect appointment status changes with `appointment_events` records.
- Connect patient directory, visits, clinical notes, and attachments with role-restricted methods.
- Connect analytics to actual counts and `revenue_entries`; do not derive revenue from bookings.
- Every destructive action requires confirmation.

### Step I — Polish, accessibility and QA

- Compare every implemented route against its desktop and mobile Stitch `code.html` file.
- Verify before/after slider with pointer, touch, and keyboard semantics.
- Verify calendar drag/drop visual controls, confirmation dialog, stale-slot revalidation, and empty state.
- Verify all admin screens in light and dark mode.
- Verify booking wizard and contact form on mobile.
- Verify Urdu RTL on header/drawer/forms/cards/accordions/calendar/admin-critical labels if translated.
- Run keyboard, focus, screen-size, reduced-motion, and color-contrast checks.
- Add page metadata, canonical URL handling, Open Graph tags, sitemap/robots foundation.

### Step J — Cloudflare build readiness

- Ensure Vite outputs `/dist` using `npm run build`.
- Add SPA fallback `public/_redirects` with `/* /index.html 200` and verify `/api/*` Pages Functions routing.
- Confirm root `.npmrc` contains exactly `legacy-peer-deps=true`.
- Confirm `package-lock.json` exists; remove `bun.lock` and `bun.lockb`.
- Document exact environment variables and mark server-only secrets clearly.
- Do not add non-Cloudflare hosting config.

## 4. Required Route Completion Matrix

The implementation is not complete until all routes exist and are responsive:

### Public

- `/`
- `/treatments`
- `/treatments/:slug`
- `/concerns`
- `/about`
- `/results`
- `/reviews`
- `/journal`
- `/journal/:slug`
- `/skin-care-library`
- `/contact`
- `/faq`
- `/book/treatment`
- `/book/specialist`
- `/book/schedule`
- `/book/details`
- `/book/confirmation`

### Admin

- `/admin/login`
- `/admin`
- `/admin/appointments`
- `/admin/appointments/:id`
- `/admin/treatments`
- `/admin/treatments/new` (same component supports edit mode)
- `/admin/packages`
- `/admin/content/pages`
- `/admin/content/theme`
- `/admin/staff`
- `/admin/staff/:id`
- `/admin/patients`
- `/admin/patients/:id`
- `/admin/reviews`
- `/admin/media`
- `/admin/journal`
- `/admin/analytics`
- `/admin/settings`

## 5. Acceptance and Test Checkpoints

### UI fidelity

- All 35 screen components map to the exact Stitch design names.
- Every screen has a responsive desktop/mobile rendering matching the HTML pair.
- Color tokens, fonts, typography, radii, shadows, section order, and spacing are preserved.
- Admin theme toggle affects all admin screens consistently.
- No placeholder content is represented as real patient, doctor, treatment, or review data.

### Functional flows

- Public nav and all page CTAs route correctly.
- Search and category filters work.
- Concern Finder selects/filters only published treatments.
- Booking wizard retains non-sensitive selections across steps.
- Slot selection is server-validated and request is persisted as pending.
- Confirmation page never claims the appointment is confirmed.
- Admin login/logout, role guard, and permission states work.
- CRUD flows save/reload and display correct errors/success.
- Appointment updates write event history.
- Patient records/files are private and role-checked.
- Review/gallery publication requires consent and moderation states.
- Revenue is manual-entry-only.

### Quality/security

- No service-role key or server secret exists in browser bundle, source maps, Git history, or `.env.example`.
- Public anon access cannot read patient, appointment, notes, revenue, roles, or audit data.
- RLS is enabled on every exposed table in production schema; grants are least-privilege.
- Storage buckets and signed URLs follow private/public separation.
- All forms validate client and server side.
- Rate limiting/anti-spam controls exist for public write endpoints.
- Build, lint, typecheck, route refresh, and Cloudflare preview pass.

## 6. Build Commands and Required Project Files

```bash
npm ci
npm run lint
npm run typecheck
npm run build
```

Required files:

- `package.json` with build/lint/typecheck scripts.
- `package-lock.json`.
- `.npmrc` at project root containing exactly `legacy-peer-deps=true`.
- `.env.example` with variable names and blank/example-safe values only.
- `public/_redirects` for SPA fallback.
- `functions/api/availability.ts`, `functions/api/bookings.ts`, `functions/api/contact.ts` or equivalent Cloudflare Pages Functions endpoints.
- TypeScript `ImportMetaEnv` declarations for Vite variables.
- No `bun.lock` or `bun.lockb` when npm is the package manager.

## 7. Deployment Target

Cloudflare Pages:

- Production branch: `main`
- Build command: `npm run build`
- Output directory: `dist`
- Configure build-time `VITE_*` public values before deployment.
- Configure server-only `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and optional anti-bot/email secrets in Cloudflare environment bindings, not in Git.
- Test a Preview deployment before attaching a custom domain.
- Add the custom domain only after the clinic purchases it and DNS is ready.

## 8. Pass 2 Finalization Checklist

When the initial AI Studio generation is complete, re-provide the same six documents and the same approved UI ZIP. Compare the actual application against both sources and complete missing items. Specifically:

1. Check all 35 public/admin routes and 70 responsive design views.
2. Correct any visual drift from the Stitch ZIP.
3. Verify design tokens, all admin dark mode states, before/after slider, and calendar drag/drop.
4. Complete missing loading/empty/error/success states.
5. Check schema table/column names in every data service against `05_Backend_Schema.md`.
6. Ensure Supabase is only configured via environment variables; do not invent credentials or execute database setup.
7. Check Cloudflare Pages Functions and SPA fallback.
8. Confirm npm lockfile and build settings.
9. Produce a change report and test report showing completed, incomplete, and blocked items.

No user-facing phase-by-phase prompts are required. The Implementation Plan is an internal build order for the AI Studio agent.

## 9. Deliverables from AI Studio

- Complete Vite + React + TypeScript source tree.
- All 35 responsive pages using the Stitch UI source.
- Public and admin shells.
- Fully wired frontend interactions and typed Supabase service layer.
- Server-side Cloudflare Functions for public booking/availability/contact (without real secrets).
- `.env.example`, Cloudflare deployment files, npm lockfile.
- Build and QA report, including known blockers requiring real clinic input or Supabase credentials.
- Clear list of Supabase environment variables and server-only secrets required for later setup.

## 10. Known Blockers Not to Fabricate

- Live availability cannot be shown until clinic/provider schedules and slot rules are configured.
- Actual doctor portrait, clinic photos, logo, approved results, and testimonials are pending.
- Exact treatments/procedures, clinical details, and their clinician review remain pending.
- Prices and packages remain blank until entered by clinic.
- Legal text requires clinic review.
- Supabase project URL/keys, Cloudflare secrets, and custom domain will be supplied in later setup stages.
