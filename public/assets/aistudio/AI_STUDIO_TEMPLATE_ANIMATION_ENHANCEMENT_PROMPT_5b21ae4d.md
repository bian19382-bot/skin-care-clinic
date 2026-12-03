# Dr. Kaynat Skin & Laser Clinic
# Website Templates, Motion & Micro-interaction Enhancement Brief

**Project:** Dr. Kaynat Skin & Laser Clinic  
**Purpose:** Enhance the existing website generated in Google AI Studio with reusable page/section templates, polished animations, and consistent interaction states.  
**Implementation target:** Existing React + TypeScript + Vite project, using the already-approved Stitch design as the visual source of truth.  
**Brand direction:** Luxury Clinical Minimalist — premium dermatology, calm spa-like refinement, medical trust, clarity, and accessibility.

---

## 0. Master instructions to the AI Studio builder

You are enhancing an existing website, not starting a new project.

1. **Inspect the complete existing codebase first.** Identify the current routes, components, styling approach, installed dependencies, assets, language handling, and admin structure before editing anything.
2. Preserve the approved Stitch UI as the source of truth. Do not redesign the site, replace the brand, change approved layouts, rename routes, remove pages, or rewrite working business logic.
3. Keep the current screen names, navigation, component naming conventions, and route definitions wherever they already exist. Use the six project documents and the approved Stitch ZIP if they are available in the project context. The existing code and approved Stitch UI take priority over assumptions in this prompt.
4. Add templates through reusable components and data-driven section configuration. Do not duplicate whole pages unnecessarily.
5. Apply motion carefully. Animation must communicate hierarchy, feedback, and continuity; it must never make a medical website feel playful, distracting, slow, or difficult to use.
6. Keep all existing Supabase-ready service interfaces and environment-variable usage. Do not hardcode Supabase credentials, service-role keys, API keys, or patient data.
7. Do not invent medical credentials, treatment claims, prices, testimonials, patient photos, clinic hours, or treatment results. Use existing approved content, or clearly labelled editable placeholders.
8. Do not add an online store, payment gateway, AI chatbot, or new business feature unless it already exists in the approved requirements.
9. Do not use a second animation library if the project already has a suitable one. Prefer one motion system throughout the application.
10. After changes, run the project's type checks, lint checks if configured, and production build. Fix all errors caused by your changes.

**Do not stop after producing a visual mockup.** Implement working components, interactions, responsive behavior, accessibility states, and the real page transitions in the existing app.

---

## 1. Brand and visual design tokens

### 1.1 Visual direction

- Style name: **Luxury Clinical Minimalist**.
- Mood: calm, premium, warm, confident, clean, modern, editorial, and medically trustworthy.
- Composition: generous negative space, carefully aligned grids, elegant serif headlines, restrained botanical accents, warm neutral surfaces, and authentic clinic imagery.
- Avoid: neon colors, excessive gradients, heavy glass effects, overly rounded toy-like cards, loud motion, generic dashboard templates, fake medical imagery presented as real, and cluttered layouts.

### 1.2 Exact color palette

Use these as CSS variables and matching Tailwind theme tokens. Preserve equivalent existing tokens if the Stitch ZIP already defines them.

| Token | Hex / Value | Usage | Suggested Tailwind token |
|---|---|---|---|
| `--color-alabaster` | `#FAF8F5` | Main public-page background | `bg-alabaster` |
| `--color-surface` | `#FFFFFF` | Cards and clean surfaces | `bg-white` |
| `--color-glass` | `rgba(255,255,255,0.75)` | Frosted header/popovers | `bg-white/75` |
| `--color-sage` | `#2C4C3B` | Primary buttons, links, strong accents | `bg-sage`, `text-sage` |
| `--color-sage-dark` | `#20392C` | Hover/active primary state | `bg-sage-dark` |
| `--color-champagne` | `#C8A97E` | Fine accents, separators, icon details | `text-champagne` |
| `--color-charcoal` | `#1E2421` | Main text | `text-charcoal` |
| `--color-taupe` | `#6B706E` | Supporting text | `text-taupe` |
| `--color-border` | `#E8E2DA` | Subtle borders and dividers | `border-clinic-border` |
| `--color-soft-sage` | `#EAF0EB` | Soft section/card background | `bg-soft-sage` |
| `--color-soft-sand` | `#F1EAE1` | Warm alternate section | `bg-soft-sand` |
| `--color-success` | `#3F7658` | Success state | `text-success` |
| `--color-warning` | `#A66A2C` | Warning/pending state | `text-warning` |
| `--color-danger` | `#B6534B` | Error/cancelled state | `text-danger` |

**Public surface treatment:** Use `rgba(255,255,255,0.75)` with `backdrop-filter: blur(12px)` only for floating or sticky UI where content is visibly behind it. Do not apply glass blur to every card.

### 1.3 Typography

- Display/headings: **Cormorant Garamond**, weights 400, 500, 600.
- Body/UI: **Plus Jakarta Sans**, weights 400, 500, 600, 700.
- Load fonts efficiently, preferably through the project's current font setup or optimized font provider. Always provide fallback stacks: `Georgia, serif` for display and `Arial, sans-serif` for body.

| Style | Desktop | Mobile | Font / Weight | Letter spacing |
|---|---:|---:|---|---:|
| H1 | 64px / 1.08 | 40px / 1.12 | Cormorant Garamond 500 | -0.025em |
| H2 | 48px / 1.12 | 32px / 1.18 | Cormorant Garamond 500 | -0.02em |
| H3 | 36px / 1.2 | 27px / 1.22 | Cormorant Garamond 500 | -0.015em |
| H4 | 28px / 1.25 | 23px / 1.3 | Cormorant Garamond 600 | -0.01em |
| H5 | 22px / 1.35 | 19px / 1.35 | Plus Jakarta Sans 600 | -0.01em |
| H6 | 17px / 1.4 | 16px / 1.4 | Plus Jakarta Sans 700 | 0 |
| Body large | 18px / 1.75 | 16px / 1.7 | Plus Jakarta Sans 400 | 0 |
| Body | 16px / 1.7 | 15px / 1.65 | Plus Jakarta Sans 400 | 0 |
| Small | 14px / 1.55 | 13px / 1.5 | Plus Jakarta Sans 400 | 0 |
| Caption | 12px / 1.5 | 12px / 1.5 | Plus Jakarta Sans 500 | 0.01em |
| Button | 14px / 1 | 14px / 1 | Plus Jakarta Sans 600 | 0.01em |

Use `clamp()` for fluid headline sizing where it improves the existing layout. Do not let mobile headings overflow or create awkward 1–2 word lines.

### 1.4 Layout and spacing tokens

- Main content max-width: `1240px`.
- Wide editorial max-width: `1360px` where the Stitch design uses wider imagery.
- Desktop page gutter: `64px`; tablet: `32px`; mobile: `20px` (never below `16px`).
- Grid: 12 columns desktop, 8 tablet, 4 mobile.
- Spacing scale: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120px`.
- Section vertical spacing: desktop `88–112px`; tablet `64–80px`; mobile `52–68px`.
- Card radius: `24px`; large image radius: `28px`; input radius: `12–14px`; pill radius: `999px`.
- Border: `1px solid #E8E2DA`.
- Soft card shadow: `0 12px 36px rgba(30,36,33,0.06)`.
- Floating popover shadow: `0 18px 55px rgba(30,36,33,0.12)`.
- Do not apply shadows to every section; use them only to establish surface hierarchy.

### 1.5 Responsive breakpoints

Use the existing Tailwind breakpoints if already configured. Otherwise use:

- Mobile: `<640px`
- Large mobile / small tablet: `640–767px`
- Tablet: `768–1023px`
- Desktop: `1024–1279px`
- Wide desktop: `>=1280px`

At mobile widths: stack split layouts, reduce section spacing, keep buttons touch-friendly, turn multi-column grids into one column or horizontal-scroll patterns only when appropriate, and prevent sticky CTAs from covering page content.

---

## 2. Motion system: global rules

### 2.1 Motion library

For this React + TypeScript + Vite app, prefer **Motion for React** (the current successor to Framer Motion) if no animation library is already installed:

```bash
npm install motion
```

Use imports from:

```ts
import { motion, AnimatePresence, useInView, useScroll, useTransform } from "motion/react";
```

Do not install both `motion` and `framer-motion`. If the project already uses `framer-motion` consistently and it builds correctly, keep the existing dependency rather than migrating for cosmetic reasons. Do not add GSAP unless a specific timeline cannot be implemented cleanly with Motion and there is an approved reason.

### 2.2 Global timing tokens

```ts
export const motionTokens = {
  easeLuxury: [0.22, 1, 0.36, 1] as const,
  easeStandard: [0.4, 0, 0.2, 1] as const,
  duration: {
    micro: 0.16,
    fast: 0.22,
    normal: 0.32,
    reveal: 0.62,
    page: 0.48,
    image: 0.72,
  },
  stagger: {
    tight: 0.045,
    normal: 0.075,
    relaxed: 0.11,
  },
};
```

Default easing for public brand motion: `cubic-bezier(0.22, 1, 0.36, 1)`.

### 2.3 Page transitions

- Animate route changes using the current router and `AnimatePresence` only if the routing setup supports it safely.
- Enter: opacity `0 → 1`, y `10px → 0`, filter `blur(3px) → blur(0px)`.
- Exit: opacity `1 → 0`, y `0 → -6px`, filter `blur(0px) → blur(2px)`.
- Duration: `0.48s`, ease `[0.22, 1, 0.36, 1]`.
- Never delay navigation waiting for a long exit animation. Keep page transitions under `500ms`.
- Avoid animating the entire page on every tiny query-string change or admin form update.

Example:

```tsx
const pageVariants = {
  initial: { opacity: 0, y: 10, filter: "blur(3px)" },
  enter: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -6, filter: "blur(2px)" },
};

<motion.main
  initial="initial"
  animate="enter"
  exit="exit"
  variants={pageVariants}
  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
>
  {children}
</motion.main>
```

If route-level exit animations cause blank screens, focus loss, scroll jumps, or router issues, keep route transitions to a simple fade and retain richer motion inside page sections.

### 2.4 Scroll reveal system

Create reusable components/variants such as `Reveal`, `RevealGroup`, and `RevealItem`.

- Initial: `{ opacity: 0, y: 24 }`.
- In view: `{ opacity: 1, y: 0 }`.
- Duration: `0.58–0.65s`.
- Stagger: `0.07–0.09s` between sibling cards.
- Trigger once when approximately 15–20% of the element enters view.
- Use once-only reveals for editorial sections and cards. Do not hide important content forever if JavaScript fails; content must remain readable without animation.
- Do not animate every paragraph, icon, and line separately. Animate meaningful groups.

Example:

```tsx
<motion.section
  initial={{ opacity: 0, y: 24 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.18 }}
  transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
>
  {children}
</motion.section>
```

### 2.5 Hover and press interactions

**Primary button**
- Hover: `scale: 1.025`, subtle shadow increase, background darkens slightly.
- Tap: `scale: 0.98`.
- Duration: `0.18–0.22s`.
- Do not use a strong neon glow. Use a soft sage-tinted shadow.

**Service / editorial card**
- Hover: y `-4px`, border color transitions toward champagne, subtle shadow increase.
- Duration: `0.28s`.
- Mobile: no hover-only information; all important details remain visible.

**Image frame**
- Parent: `overflow: hidden`, radius `24–28px`.
- Image hover: scale `1 → 1.045` over `0.7s`.
- Keep image composition stable; do not zoom so far that faces or treatment equipment are cropped awkwardly.

**Navigation link**
- Animated underline from width `0% → 100%` over `0.24s`.
- Active route gets a clear non-animated indicator as well.

**Glass panel light sweep**
- Optional 1-time subtle border/highlight sweep on hover using a pseudo-element.
- No continuous shimmer or endless glow.

### 2.6 Additional global motion

- Sticky header: subtle background opacity and shadow change after the page scrolls 16–24px. Avoid height jumps.
- Scroll progress: a 2px sage line at the very top, using `useScroll` only if the page structure supports it.
- Accordion: animate height and opacity with `AnimatePresence`; duration `0.25–0.32s`.
- Modal/drawer: opacity `0 → 1`, scale `0.98 → 1`, y `8 → 0`; exit under `0.22s`.
- Toast: slide 12px and fade in; auto-dismiss only for non-critical messages. Error and confirmation feedback must remain readable.
- Skeleton: soft static shimmer only while loading; respect reduced motion and avoid large animated gradients.
- KPI counter: animate once when visible; do not continuously count or imply fake real analytics.
- Testimonial marquee: slow, smooth movement only if real approved content exists; pause on hover/focus, stop when off-screen, and provide a reduced-motion static list alternative.
- Floating CTA: on desktop, a small fixed WhatsApp/booking action may appear only if it does not cover content. On mobile, use a bottom sticky booking bar with safe-area padding. Do not display multiple competing floating buttons.

---

## 3. Accessibility and reduced-motion requirements

1. Respect `prefers-reduced-motion: reduce` globally. Disable parallax, marquee movement, auto-scrolling, large transforms, and non-essential page transitions. Replace them with instant state changes or gentle opacity changes.
2. All controls must work with keyboard, touch, and mouse.
3. Every interactive button must have a visible focus state. Use a 2px focus ring with sufficient contrast.
4. Do not communicate appointment status by color alone; include text labels and accessible status names.
5. Modal/drawer: move focus inside when opened, trap focus while open, close with Escape, and restore focus to the trigger on close.
6. Use semantic buttons, links, labels, headings, and form elements. Never make a clickable `div` without keyboard semantics.
7. Provide `aria-label`, `aria-expanded`, `aria-controls`, and appropriate roles for toggles, tabs, accordions, sliders, and menus.
8. Maintain WCAG AA contrast for body copy and interactive controls.
9. Keep touch targets at least 44×44px where practical.
10. Ensure animation does not cause layout shift, text clipping, horizontal overflow, or scroll locking bugs.

CSS baseline:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

Do not rely on this CSS alone for Motion components. Also read the reduced-motion preference in the app and use Motion's reduced-motion support or render non-animated variants.

---

## 4. Reusable public website template library

Build the following as reusable, configurable components. Keep the existing Stitch screens and layouts intact; use these templates to standardize sections and support safe future content changes.

### 4.1 Global public shell

**Component names (or map to current equivalents):**
- `PublicLayout`
- `ClinicHeader`
- `DesktopNavigation`
- `MobileNavigationDrawer`
- `PageTransition`
- `SectionContainer`
- `Breadcrumbs`
- `FloatingContactActions`
- `MobileBookingBar`
- `ClinicFooter`

Header behavior:
- Desktop: logo left, navigation center/right, one prominent Book Appointment CTA.
- On scroll: glass surface `rgba(255,255,255,0.88)`, `backdrop-blur(12px)`, subtle border and shadow.
- Mobile: compact logo, menu button, optional WhatsApp shortcut. Full-screen or right-side drawer must follow the approved Stitch design.
- Drawer animation: slide from right `24px → 0`, opacity `0 → 1`, duration `0.28s`; backdrop fade `0 → 1`.
- Lock body scroll while the drawer is open; restore on close.

Footer:
- Clinic brand summary, page links, treatment links, verified contact details, location and social links.
- Use the known clinic information only:
  - Dr. Kaynat Skin & Laser Clinic
  - Hospital Road, near Bilal Dental Clinic, Sadiqabad, Punjab, Pakistan
  - Phone/WhatsApp: `03086283066`
  - Email: `klineliv78@gmail.com`
  - Instagram, Facebook, YouTube URLs already supplied in the project.
- Do not invent clinic timings.

### 4.2 Home page section templates

**A. `HeroSplitTemplate`**
- Left: eyebrow label, editorial H1, concise supporting text, primary Book Appointment CTA, secondary Explore Treatments link.
- Right: large authentic clinic/doctor image or approved placeholder clearly marked for replacement.
- Optional glass stats card with verified facts only. Do not invent patient counts, ratings, or success rates.
- Motion: text reveal with 0.08s stagger; image fade + subtle 1.02 scale; CTA enters last.

**B. `HeroEditorialTemplate`**
- Full-width image with controlled overlay, text aligned to the approved Stitch composition.
- Use for alternate landing-page layouts only when the page design already allows this variant.

**C. `SkinConcernFinder`**
- Concern pills/cards: Acne, Acne Scars, Open Pores, Dark Circles, Hair Loss, Pigmentation, and other approved concerns.
- Selecting a concern updates the visible related educational/treatment cards without page reload.
- Show a no-match state if there are no published related services.
- Do not diagnose the visitor or make an automated treatment recommendation. Label results as clinic information and invite consultation.
- Motion: selected pill background/outline animates; results crossfade/slide 8px.

**D. `FeaturedTreatmentsBento`**
- Use 2–4 column responsive bento grid based on existing screen layout.
- Each card: service title, concise description, image, category, View Details CTA.
- Prices are hidden unless an admin has published an approved price.
- Motion: stagger card reveal; image zoom on hover.

**E. `BeforeAfterComparison`**
- Use only real, consented patient images supplied by the clinic.
- Provide a draggable comparison handle, Before/After labels, pointer and touch support, keyboard arrow controls, and an accessible range input.
- If images are not supplied, display a neutral placeholder and do not simulate results.

**F. `DoctorSpotlight`**
- Doctor portrait, Dr. Kaynat Imtiaz name, approved description, experience text only as supplied, and consultation CTA.
- Qualifications and specialist credentials remain editable and unpublished until verified.
- Optional video modal only when the clinic provides a real video URL.

**G. `TestimonialsGrid` / `TestimonialsMarquee`**
- Display only admin-approved, authentic patient feedback with consent.
- Never fabricate names, star ratings, quotes, or verification badges.
- Prefer static cards; use marquee only when there are enough approved reviews.

**H. `ClinicTrustStrip`**
- Short factual trust points such as languages, clinic location, and consultation contact. No unsupported guarantees.

### 4.3 Treatments and treatment detail templates

**`TreatmentListingTemplate`**
- Title/intro, category filters, concern filters, responsive treatment cards, pagination or load-more if required.
- Categories are populated from published database data, not hardcoded duplicates.
- Empty state: “No treatments are currently listed in this category.”

**`TreatmentDetailTemplate`**
- Hero title, description, approved treatment image, what the treatment is, who may be suitable, consultation process, preparation/aftercare if supplied by the clinician, FAQs, related services, and booking CTA.
- Medical copy must be clinic-approved. Add a clear note that website information is educational and not a diagnosis.
- Do not promise results, exact recovery time, guaranteed outcomes, or suitability without verified clinical review.
- Sticky booking CTA on desktop; compact bottom action on mobile.

**`TreatmentCategoryFilter`**
- Animated underline/indicator for active tab.
- On mobile, use horizontally scrollable tabs with visible focus and scroll affordance.

### 4.4 About and clinic template

**`AboutDoctorTemplate`**
- Doctor introduction, approved profile image, biography, verified qualifications section, 5 years of experience as supplied, and clinic philosophy.

**`ClinicTourGallery`**
- Responsive image grid with lightbox.
- Use actual clinic photos when available. Do not generate fake clinic-room photos and label them as real.
- Lightbox: fade overlay, image scale `0.98 → 1`, close button and Escape support.

**`TechnologyFeatureGrid`**
- Only list devices, equipment, and technology that the clinic confirms it owns or uses.

### 4.5 Education, products, and blog templates

The clinic wants educational content about skincare, beauty tips, skin problems, hair care, products, and procedures. This is a content/education experience, not automatically an e-commerce shop.

**`EducationHubTemplate`**
- Featured article, topic categories, search, latest posts, and related treatment links.

**`BlogArticleTemplate`**
- Article title, author/clinician attribution only when approved, publish date, hero image, readable article column, table of contents for long posts, related posts, and medical disclaimer.

**`SkincareProductGuideTemplate`**
- Product image, product name, category, general purpose, usage information only if approved, ingredients only if supplied, and “consult the clinic” CTA.
- Do not add cart, checkout, or product sales unless separately requested.

### 4.6 Appointment booking templates

**`AppointmentWizard`** — keep the project's existing booking flow and field names if present.

Step 1: Select a published treatment or choose “General Consultation”.  
Step 2: Select a clinician only if staff/doctor availability is actually configured. Otherwise omit the step or show the clinic's single available provider without inventing staff.  
Step 3: Select a date and available time. Availability must come from configured clinic schedules; do not show made-up opening hours or slots.  
Step 4: Patient details and consent. Collect only necessary information.

Interaction details:
- Progress indicator animates from step to step.
- Step content crossfades and moves horizontally by 12px.
- Back/Next buttons keep entered data when moving between steps.
- Inline validation is immediate and specific.
- Submit state shows loading, then a clear pending-request success state only after the backend confirms save.
- The request must not be labelled Confirmed until authorized staff confirms it.
- WhatsApp action uses the clinic number, but does not falsely claim a message was sent automatically.
- Add retry and error states when Supabase/network is unavailable.

### 4.7 Contact template

**`ContactClinicTemplate`**
- Address, phone, email, WhatsApp, social links, contact form, and map link/embed if an approved location is available.
- Clinic hours are a CMS field and must remain hidden until verified.
- Do not display an Open/Closed live indicator without real, configured opening hours and a reliable current-time calculation.
- Form states: idle, validating, submitting, success, error.

---

## 5. Reusable Admin panel templates and motion

### 5.1 Admin shell

Components:
- `AdminLayout`
- `AdminSidebar`
- `AdminTopbar`
- `AdminBreadcrumbs`
- `AdminPageHeader`
- `AdminThemeToggle`
- `AdminContentPanel`
- `AdminToastProvider`
- `ConfirmActionDialog`

Design:
- Keep current admin Stitch layout and navigation.
- Support Light and Dark mode consistently across all admin routes.
- Sidebar collapse: width transition `260px → 84px`, duration `0.24s`; labels fade after width begins changing. Mobile uses a drawer.
- Topbar fixed/sticky only if the current layout already supports it without content jump.
- Respect focus order and keyboard navigation.

### 5.2 Admin animation rules

- Route/content panel: opacity `0 → 1`, y `8 → 0`, `0.24–0.3s`.
- KPI cards: reveal with 0.06s stagger; counters animate once when real data arrives.
- Charts: animate drawing/opacity on first load only; do not animate every polling update.
- Table row hover: background tint only; avoid bouncing rows.
- Side panel/drawer: slide 16px with fade.
- Confirm dialog: fade + scale `0.98 → 1`.
- Toast: slide 12px and fade; include icon plus text label.
- Loading: skeletons must match final dimensions to prevent layout shift.

### 5.3 Admin module templates

**A. `AnalyticsOverviewTemplate`**
- KPI cards for Total Bookings, Pending Bookings, New Patients, and Popular Treatments.
- Revenue KPI must be hidden unless the clinic tracks actual revenue data. Do not generate sample revenue values in production.
- Weekly/monthly chart period filters.
- Loading, no-data, and error states.

**B. `AppointmentCalendarTemplate`**
- Month, Week, Day, and Agenda views if already in requirements.
- Status labels: Pending, Confirmed, Completed, Cancelled.
- Drag-and-drop must only be enabled for authorized staff and only when a real appointment has a valid new slot.
- On drop, show a confirmation dialog before persisting the change.
- Prevent overlapping bookings and unavailable-slot assignments at the service/database level, not just visually.
- Show saving/success/failure feedback and restore the prior time if save fails.

**C. `PageSectionEditorTemplate`**
- Page/section list, section visibility toggle, content fields, image picker, CTA editor, and live preview.
- Use explicit saved/unsaved states.
- Do not implement arbitrary code editing or an unrestricted drag-and-drop page builder.

**D. `TemplatePresetManager`**
- Allow the admin to select from approved layout presets without changing the brand tokens.
- Suggested presets:
  1. `Hero — Split Editorial`
  2. `Hero — Full Image Overlay`
  3. `Hero — Centered Minimal`
  4. `Services — Bento Grid`
  5. `Services — Editorial List`
  6. `Testimonials — Card Grid`
  7. `Testimonials — Static Quote Feature`
  8. `CTA — Sage Panel`
  9. `CTA — Image Split`
  10. `FAQ — Two Column`
- Show a small preview thumbnail, preset name, and “Apply” action.
- Applying a preset changes only the selected section's layout configuration. It must not delete the section's content or overwrite other pages.
- Provide a preview-before-save flow and an undo/cancel action.

**E. `TreatmentManagerTemplate`**
- Add/edit/archive/publish treatment, categories, descriptions, approved pricing, duration, featured flag, and SEO fields.
- Use soft-delete/archive if existing records may be referenced by appointments.
- Price and duration remain optional until the clinic confirms values.

**F. `DoctorStaffManagerTemplate`**
- Manage profile content and clinic schedules only for real staff records.
- No fabricated staff names, credentials, schedules, or availability.

**G. `PatientCRMTemplate`**
- Restricted to authorized staff.
- Show only patient data necessary for the clinic's workflow.
- Use a permission-protected detail view; never include patient records in public page bundles, search metadata, public URLs, or analytics payloads.
- Patient treatment notes and uploaded medical files require strict access control and explicit operational policy.

**H. `ReviewModerationTemplate`**
- Pending, Approved, Rejected, Featured states.
- Public site shows only Approved/Featured items.
- Store consent/source metadata if supported by the current backend schema.

**I. `MediaLibraryTemplate`**
- Image preview, upload progress, alt text, file type/size validation, crop guidance, and replace/remove confirmation.
- Use approved Supabase Storage buckets and policies from the backend document. Do not make private patient files publicly accessible.

**J. `ClinicSettingsTemplate`**
- Clinic name, contact details, address, social links, language settings, logo, theme tokens, clinic hours, booking settings, and SEO defaults.
- Add save/validation state and audit-sensitive actions where appropriate.

---

## 6. Templates must be data-driven

Implement reusable section rendering only after inspecting the current app's existing data model.

A recommended shape (adapt to the actual existing schema; do not create a conflicting schema):

```ts
type SectionType =
  | "hero_split"
  | "hero_overlay"
  | "hero_centered"
  | "services_bento"
  | "services_list"
  | "doctor_spotlight"
  | "before_after"
  | "testimonials_grid"
  | "testimonials_feature"
  | "faq_two_column"
  | "cta_sage"
  | "cta_image_split"
  | "blog_grid";

type PageSectionConfig = {
  id: string;
  type: SectionType;
  visible: boolean;
  order: number;
  content: Record<string, unknown>;
  themeVariant?: "light" | "soft-sage" | "soft-sand" | "dark-sage";
};
```

Requirements:
- CMS data controls content, visibility, order, and approved section variant.
- The renderer maps a known section type to a safe, statically imported React component.
- Validate unknown section types and show a safe fallback in admin preview; never execute arbitrary code from database content.
- Keep a clear separation between public content and private admin/patient data.
- Use the actual table/column names in `05_Backend_Schema.md`; do not invent parallel table names.

---

## 7. Suggested component structure

Adapt this to the existing repository instead of forcing a rewrite:

```text
src/
  app/
    routes/
    providers/
  components/
    layout/
      PublicLayout.tsx
      ClinicHeader.tsx
      ClinicFooter.tsx
      AdminLayout.tsx
      AdminSidebar.tsx
    motion/
      PageTransition.tsx
      Reveal.tsx
      RevealGroup.tsx
      MotionConfig.tsx
      motionTokens.ts
    ui/
      Button.tsx
      Card.tsx
      Modal.tsx
      Drawer.tsx
      Accordion.tsx
      Tabs.tsx
      Skeleton.tsx
      Toast.tsx
    sections/
      HeroSplitTemplate.tsx
      HeroOverlayTemplate.tsx
      ServicesBentoTemplate.tsx
      DoctorSpotlight.tsx
      BeforeAfterComparison.tsx
      TestimonialsGrid.tsx
      FAQSection.tsx
      CTABanner.tsx
    admin/
      TemplatePresetManager.tsx
      PageSectionEditor.tsx
      AppointmentCalendar.tsx
      MediaLibrary.tsx
  pages/
  services/
  hooks/
  styles/
```

Do not create duplicate components if equivalent components already exist. Reuse and refactor incrementally.

---

## 8. Performance and mobile behavior

1. Animate primarily `transform` and `opacity`. Avoid repeatedly animating `height`, `width`, `top`, `left`, large `box-shadow`, or large-area `filter: blur()`.
2. Avoid scroll-jacking, scroll snapping that traps the user, and automatic full-screen carousels.
3. Use lazy loading for below-the-fold images and explicit width/height or aspect ratios to prevent layout shift.
4. Use `will-change` only for elements that are actively animating; remove it afterward where possible.
5. Pause marquees and videos when not visible or when the page is in the background.
6. Avoid autoplay audio. Any video must be muted by default, user-controllable, and respectful of reduced motion/data settings.
7. Keep mobile animation distances smaller: `8–16px` rather than `24–30px` where practical.
8. Mobile navigation, filters, booking steps, dialogs, and admin drawers must be touch-friendly.
9. Do not use custom cursor effects on touch devices. On desktop, an optional soft cursor accent must not replace the native cursor or interfere with links.
10. Avoid adding heavy animation libraries for simple CSS hover states.

---

## 9. Functionality and interaction states checklist

Every interactive component must implement all relevant states:

- Default
- Hover (desktop only)
- Focus-visible (keyboard)
- Active/pressed
- Disabled
- Loading
- Success
- Error
- Empty state
- Permission denied, where relevant

Specific requirements:
- Forms: field-level validation, server error display, disabled submit while saving, duplicate submission protection, clear success state.
- Booking: preserve entered values when navigating between steps; never show a success state before the server confirms persistence.
- CMS: unsaved changes warning, preview, save, cancel, and safe confirmation before destructive actions.
- Calendar: drag preview, invalid slot, save pending, saved, save failed, and rollback.
- Patient CRM: permission-checked loading and empty states; never expose private data in error messages or URLs.
- Media upload: upload progress, rejected file, retry, success, and deletion confirmation.

---

## 10. QA and acceptance criteria

The enhancement is complete only when all points below pass:

### Visual
- Existing Stitch layout, spacing, typography, colors, and component hierarchy remain recognizable and consistent.
- No public page or admin page is unintentionally redesigned.
- Desktop, tablet, and mobile layouts are checked.
- No horizontal overflow at 320px, 360px, 390px, 768px, 1024px, and 1440px viewport widths.
- Light and dark admin themes have readable text, borders, form controls, tables, dialogs, and charts.

### Motion
- Route transitions are smooth and do not cause blank screens or scroll jumps.
- Scroll reveal triggers once and does not hide content if scripts fail.
- Buttons/cards/images respond correctly to pointer and touch.
- Modals and drawers animate and remain keyboard accessible.
- Reduced-motion mode disables non-essential motion.
- No continuous animation runs unnecessarily in the background.

### Functionality
- Existing routes still load on direct URL entry and refresh.
- Existing links and navigation still work.
- Template preset preview/apply/save/undo work without content loss.
- Before/After slider supports mouse, touch, keyboard, and accessible labels.
- Appointment form and admin interactions retain their current backend behavior.
- No placeholder/demo records appear as real clinic data.

### Technical
- TypeScript type-check passes.
- Lint passes if configured.
- `npm run build` succeeds.
- No new console errors or missing asset requests caused by this work.
- No secrets or service-role keys are exposed in client code.
- Existing environment variable names and Supabase schema contracts remain unchanged.

### Required AI Studio completion report

At the end, provide:
1. Files/components inspected.
2. Files changed and new reusable templates added.
3. Animation components and interaction states implemented.
4. Existing functionality preserved.
5. Responsive and accessibility checks performed.
6. Build/type-check/lint results.
7. Any items not implemented and the exact reason.
8. Confirmation that no unverified clinic claims, hours, prices, reviews, or patient images were invented.

---

## 11. Copy/paste execution instruction

**Now inspect the existing Dr. Kaynat Skin & Laser Clinic application and implement this enhancement brief in the current codebase.**

Work incrementally. Preserve the approved Stitch UI, current routes, existing six project documents, database schema contract, and working functionality. Add the reusable page/section templates, CMS template presets, global motion system, page transitions, scroll reveals, micro-interactions, and responsive/reduced-motion behavior described above. Do not replace the app with a new generic template. Do not create fake medical content or demo patient data. Verify the complete app with type-checks and a production build, then return the required completion report.

---

## Official implementation references

- Motion for React installation: https://motion.dev/docs/react-installation
- Motion for React components: https://motion.dev/docs/react-motion-component
- Scroll-triggered animation: https://motion.dev/docs/react-scroll-animations
- `useInView`: https://motion.dev/docs/react-use-in-view
- `useScroll`: https://motion.dev/docs/react-use-scroll

These references describe the current Motion for React API. Follow the installed version and existing project's compatibility constraints.
