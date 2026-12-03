# 04_UI_UX_Design_Brief.md

# UI/UX Design Brief — Approved Stitch Source of Truth
## Dr. Kaynat Skin & Laser Clinic

**Version:** 1.0  
**Prepared:** 30 November 2026  
**Approved visual source:** `stitch_custom_website_design_system (1).zip`  
**Screen count:** 35 named screens × Desktop/Mobile = 70 views

---

# NON-NEGOTIABLE SOURCE-OF-TRUTH INSTRUCTION

**The approved Stitch ZIP is the visual source of truth. Use the exact screen code/design from the ZIP as the base. Do not invent a new UI, redesign the layouts, replace the visual language, or arbitrarily change the palette, typography, spacing, card geometry, images/crops, section order, page hierarchy, header, footer, and responsive behavior.**

Convert the existing static screen HTML into reusable React + TypeScript components while preserving visual fidelity. Only wire real navigation, forms, live data, authentication, database state, accessibility behavior, and responsive interactions. When a visual change is necessary for functionality or accessibility, make the smallest targeted change and preserve the existing design intent.

## 1. ZIP Inventory and Handoff Notes

The approved ZIP contains:

- 70 `code.html` screens: 35 desktop and 35 mobile.
- Two Markdown design documents: the full Stitch-ready Website & Admin Panel Design System Blueprint and the compact token/design-system specification.
- One folder per screen, with the canonical name and a `code.html` file.

**ZIP implementation caveats:**

1. The ZIP does not contain a standalone React/Vite project.
2. The compact design-system document references a `components/` sticker-sheet directory (`@components/...`), but that standalone folder is not present in the ZIP. Treat the 70 screen HTML files and design tokens as the actual source; extract reusable components from repeated screen markup.
3. Actual approved clinic photographs, logo files, patient results, and a standalone asset pack are not included. Keep labelled placeholders until the visual-assets stage.
4. The static HTML uses Tailwind CDN and Google Fonts references. Production must replace CDN Tailwind with a local compiled Tailwind setup; do not keep the Tailwind CDN dependency in production.
5. No React app is present. Build the Vite/React project around the approved HTML designs.

## 2. Art Direction

**Name:** Luxury Clinical Minimalist.  
**Mood:** serene, refined, tactile, spacious, editorial, medically trustworthy.  
**Reference feeling:** contemporary dermatology practice meets a quiet luxury spa.  
**Avoid:** neon colours, bright pink beauty-salon styling, black-and-gold nightclub styling, crowded cards, heavy gradients, excessive glass, cartoonish controls, fake clinical imagery, and high-motion effects.

Public pages should feel editorial and calm. Admin pages should feel like a dependable SaaS workspace with clear data hierarchy and restrained interaction design.

## 3. Exact Public Colour Tokens

| Token | Exact value | Intended use |
|---|---|---|
| `clinic-ivory` | `#FAF8F5` | Public page background |
| `clinic-white` | `#FFFFFF` | Cards, forms, drawers, modals |
| `clinic-glass` | `rgba(255,255,255,0.75)` | Header/limited overlay glass |
| `clinic-sage` | `#2C4C3B` | Primary actions, key links |
| `clinic-sage-hover` | `#20392D` | Hover/pressed |
| `clinic-sage-soft` | `#EAF0EA` | Selected panels and chips |
| `clinic-champagne` | `#C8A97E` | Fine dividers/decorative accent |
| `clinic-gold-highlight` | `#D4AF37` | Rare highlight only; never small body text |
| `clinic-ink` | `#1E2421` | Headings and primary text |
| `clinic-muted` | `#6B706E` | Secondary text |
| `clinic-border` | `#E7E1D8` | Borders/dividers |
| `clinic-surface-warm` | `#F2EEE8` | Alternate section surface |
| `clinic-blush-soft` | `#F3E9E5` | Rare informational surface |
| `clinic-success` | `#397452` | Success/completed |
| `clinic-warning` | `#A86F24` | Pending/attention |
| `clinic-danger` | `#B44C46` | Cancelled/error/destructive |
| `clinic-info` | `#527889` | Informational state |

Contrast rules:

- Text on light backgrounds uses `clinic-ink` or `clinic-sage`.
- Never use small white text on champagne/gold.
- Champagne and gold are decorative accents, not primary body text.
- Status is always conveyed by both text/icon and colour.

### Tailwind semantic class map

```text
bg-clinic-ivory       bg-clinic-white       bg-clinic-surface-warm
text-clinic-ink       text-clinic-muted     text-clinic-sage
bg-clinic-sage        hover:bg-clinic-sage-hover
bg-clinic-sage-soft   border-clinic-border  ring-clinic-sage
font-display          font-sans
shadow-clinic-soft    shadow-clinic-card    shadow-clinic-floating
rounded-clinic-card   rounded-clinic-panel rounded-clinic-pill
backdrop-blur-md      bg-white/75
```

## 4. Admin Colour Tokens

### Light mode

| Token | Hex |
|---|---|
| `admin-bg` | `#F5F6F4` |
| `admin-surface` | `#FFFFFF` |
| `admin-sidebar` | `#20392D` |
| `admin-ink` | `#202722` |
| `admin-muted` | `#727B75` |
| `admin-border` | `#E4E8E3` |
| `admin-primary` | `#2C4C3B` |
| `admin-hover` | `#EAF0EA` |

### Dark mode

| Token | Hex |
|---|---|
| `admin-dark-bg` | `#151B18` |
| `admin-dark-surface` | `#202923` |
| `admin-dark-sidebar` | `#111714` |
| `admin-dark-ink` | `#F4F5F2` |
| `admin-dark-muted` | `#AAB3AC` |
| `admin-dark-border` | `#344139` |
| `admin-dark-primary` | `#9BB7A2` |

Dark mode must be a complete theme across every admin screen, not a global inversion filter. Preserve status semantics and focus contrast. Persist the chosen theme for the admin session/user preference.

## 5. Typography

### Font families

- **Display / editorial:** Cormorant Garamond, weights 400 / 500 / 600.
- **Body / navigation / admin / forms / tables:** Plus Jakarta Sans, weights 400 / 500 / 600 / 700.
- **Fallbacks:** Georgia/serif for display; system sans-serif for UI text.
- Use an Urdu-capable font fallback in Urdu mode, preserving the English wordmark “Dr. Kaynat”.

### Desktop scale

| Style | Family | Size / line-height | Weight | Tracking |
|---|---|---:|---:|---:|
| Display H1 | Cormorant Garamond | 68 / 72 px | 500 | -0.035em |
| H2 | Cormorant Garamond | 52 / 58 px | 500 | -0.025em |
| H3 | Cormorant Garamond | 40 / 46 px | 500 | -0.02em |
| H4 | Plus Jakarta Sans | 28 / 36 px | 600 | -0.02em |
| H5 | Plus Jakarta Sans | 22 / 30 px | 600 | -0.01em |
| H6 | Plus Jakarta Sans | 18 / 26 px | 700 | 0 |
| Body large | Plus Jakarta Sans | 18 / 30 px | 400 | 0 |
| Body | Plus Jakarta Sans | 16 / 26 px | 400 | 0 |
| Body small | Plus Jakarta Sans | 14 / 22 px | 400 | 0 |
| Caption | Plus Jakarta Sans | 12 / 18 px | 500 | 0.01em |
| Eyebrow | Plus Jakarta Sans | 11 / 16 px | 700 | 0.14em uppercase |
| Button | Plus Jakarta Sans | 14 / 20 px | 600 | 0.01em |

### Mobile scale

| Style | Family | Size / line-height | Weight | Tracking |
|---|---|---:|---:|---:|
| Display H1 | Cormorant Garamond | 42 / 46 px | 500 | -0.03em |
| H2 | Cormorant Garamond | 36 / 42 px | 500 | -0.025em |
| H3 | Cormorant Garamond | 30 / 36 px | 500 | -0.02em |
| H4 | Plus Jakarta Sans | 22 / 30 px | 600 | -0.01em |
| H5 | Plus Jakarta Sans | 18 / 26 px | 600 | 0 |
| H6 | Plus Jakarta Sans | 16 / 24 px | 700 | 0 |
| Body large | Plus Jakarta Sans | 16 / 26 px | 400 | 0 |
| Body | Plus Jakarta Sans | 15 / 24 px | 400 | 0 |
| Body small | Plus Jakarta Sans | 13 / 20 px | 400 | 0 |
| Caption | Plus Jakarta Sans | 11 / 16 px | 500 | 0 |
| Button | Plus Jakarta Sans | 14 / 20 px | 600 | 0 |

## 6. Layout, Grid, Shape, Elevation

- Desktop content max width: 1240 px; wide editorial section up to 1360 px.
- Desktop side margins: at least 48 px at 1280 px viewport; 64–80 px on wide desktop.
- Tablet margins: 32 px. Mobile margins: 20 px (16 px minimum at 360 px).
- Grid: desktop 12 columns / 24 px gutter; tablet 8 columns / 20 px gutter; mobile 4 columns / 12–16 px gutter.
- Base spacing rhythm: 8 px; use 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128 px.
- Section spacing: 112–128 px desktop; 72–88 px tablet; 56–72 px mobile.
- Radius: 8 px small; 14 px compact; 24 px cards/images; 28 px large panels/modals; 999 px pills.
- Shadows: `0 8px 28px rgba(31,36,33,0.06)` soft; `0 16px 48px rgba(31,36,33,0.08)` elevated; `0 20px 60px rgba(31,36,33,0.14)` floating.
- Borders: 1 px `#E7E1D8`; avoid heavy black outlines.

## 7. Global Components

### Header

- Desktop: 84 px high, max content 1240 px; wordmark left, primary nav centered, locale switch and booking CTA right.
- On scroll: white glass `rgba(255,255,255,0.75)`, 16 px backdrop blur, subtle border, 250 ms transition.
- Active nav underline: 2 px sage, left-to-right scale reveal over 220 ms.
- Mobile: 68 px header; wordmark left; menu icon right; right-side full-height drawer, 300 ms spring; close on Escape/backdrop/route selection; lock background scroll.

### Footer

- Desktop four columns: brand; Explore; Services/concerns; Contact/social.
- Bottom legal strip includes Privacy Policy, Terms, Booking Policy, language switch.
- Mobile stacks columns or uses accordions; contact/WhatsApp CTA appears before legal links.

### Buttons

- Primary sage fill, white text, 48–52 px high, 24 px horizontal padding, pill radius.
- Secondary: transparent/ivory, sage border and text.
- Primary hover: scale 1.02–1.03 and shadow increase over 180 ms; pressed scale 0.98 over 100 ms.
- Focus: 2 px sage ring with 3 px offset.
- No magnetic movement on touch devices.

### Cards and forms

- Card: white surface, 1 px border, 24 px radius, soft shadow.
- Hover: translateY(-4 px), restrained champagne border tint, image scale 1.05 in clipped container over 700 ms.
- Glass: only approved header/hero overlay use, not every card.
- Inputs: 48–52 px control height, 12 px radius, clear label, helper/error text; visible keyboard focus.
- Chips: pill geometry; filter chip state transition 180 ms.
- Accordion: content height animation 240 ms, chevron rotate 180°.
- Dialogs/drawers: focus trap, Escape close, restore focus to opener.

## 8. Animation Tokens and Rules

Use Framer Motion for page/surface transitions; CSS for simple hover/focus. GSAP is not required.

| Motion | Rule |
|---|---|
| Page surface enter | 500 ms, `cubic-bezier(0.22,1,0.36,1)`, opacity 0→1, y 18 px→0 |
| Scroll reveal | opacity 0→1, y 30 px→0; stagger siblings 80 ms; trigger once in viewport |
| State change | 180 ms, `cubic-bezier(0.4,0,0.2,1)` |
| Image hover | scale 1→1.05, 700 ms, clipped container |
| Card hover | y 0→-4 px, border/shadow transition 250 ms |
| Drawer | 280–300 ms, ease-out/spring; overlay fade |
| Button hover | scale 1.03, 180 ms |
| Button press | scale 0.98, 100 ms |
| Nav underline | scaleX 0→1 from left, 220 ms |
| Accordion | height/opacity 240 ms; chevron 180–240 ms |
| Toast | opacity 0→1, y -8→0, 180 ms |
| Skeleton shimmer | subtle 1.5 s linear; disabled for reduced motion |

`prefers-reduced-motion: reduce`: remove blur/parallax/cursor/auto-marquee; replace movement with 100 ms opacity fades; all content remains visible without scroll triggers. Do not block navigation or form submission behind animation.

### Floating booking CTA

- Desktop: appears lower-right only after hero scroll; 250 ms fade/slide.
- Mobile: fixed bottom pill with safe-area padding; never covers forms, footer controls, or keyboard.
- Hide during booking flow and while any modal/drawer is open.

### Custom cursor

Optional desktop-only tiny sage dot; disable on touch, coarse pointer, reduced-motion, and keyboard navigation. Never replace native cursor or affect text selection.

## 9. Responsive Rules

| Viewport | Behavior |
|---|---|
| 360–389 px | Single column, compact spacing, no horizontal overflow |
| 390–767 px | Mobile layout, full-width controls, single column |
| 768–1023 px | Tablet grid, usually two-column where useful |
| 1024–1279 px | Full desktop navigation and 12-column grid |
| 1280 px+ | 1240–1360 px content max; add whitespace, not excessive stretch |

Touch target minimum 44×44 px; prefer 48 px. Keep text line length around 55–75 characters for long-form pages.

## 10. Screen-to-Route and Component Mapping

All names below must match the Stitch folder IDs in the ZIP.

| # | Stitch screen / folder prefix | Route | React page component |
|---:|---|---|---|
| 01 | `01_home_page` | `/` | `HomePage` |
| 02 | `02_treatments_catalog` | `/treatments` | `TreatmentsCatalogPage` |
| 03 | `03_treatment_detail` | `/treatments/:slug` | `TreatmentDetailPage` |
| 04 | `04_skin_concern_finder` | `/concerns` | `SkinConcernFinderPage` |
| 05 | `05_about_clinic_tour` | `/about` | `AboutClinicPage` |
| 06 | `06_results_gallery` | `/results` | `ResultsGalleryPage` |
| 07 | `07_reviews_testimonials` | `/reviews` | `ReviewsPage` |
| 08 | `08_skin_hair_journal` | `/journal` | `JournalIndexPage` |
| 09 | `09_journal_article_detail` | `/journal/:slug` | `JournalArticlePage` |
| 10 | `10_skin_care_library` | `/skin-care-library` | `SkinCareLibraryPage` |
| 11 | `11_contact_location` | `/contact` | `ContactLocationPage` |
| 12 | `12_faq_patient_policies` | `/faq` | `FaqPoliciesPage` |
| 13 | `13_booking_step1_treatment` | `/book/treatment` | `BookingTreatmentStep` |
| 14 | `14_booking_step2_specialist` | `/book/specialist` | `BookingSpecialistStep` |
| 15 | `15_booking_step3_schedule` | `/book/schedule` | `BookingScheduleStep` |
| 16 | `16_booking_step4_details` | `/book/details` | `BookingDetailsStep` |
| 17 | `17_booking_request_received` | `/book/confirmation` | `BookingRequestReceivedPage` |
| 18 | `18_admin_sign_in` | `/admin/login` | `AdminSignInPage` |
| 19 | `19_admin_dashboard_overview` | `/admin` | `AdminDashboardPage` |
| 20 | `20_appointment_calendar` | `/admin/appointments` | `AppointmentCalendarPage` |
| 21 | `21_appointment_detail_actions` | `/admin/appointments/:id` | `AppointmentDetailPage` |
| 22 | `22_treatments_manager` | `/admin/treatments` | `TreatmentsManagerPage` |
| 23 | `23_treatment_editor` | `/admin/treatments/new` | `TreatmentEditorPage` |
| 24 | `24_packages_manager` | `/admin/packages` | `PackagesManagerPage` |
| 25 | `25_page_section_customizer` | `/admin/content/pages` | `PageSectionCustomizerPage` |
| 26 | `26_theme_brand_settings` | `/admin/content/theme` | `ThemeBrandSettingsPage` |
| 27 | `27_doctor_staff_roster` | `/admin/staff` | `StaffRosterPage` |
| 28 | `28_staff_profile_schedule` | `/admin/staff/:id` | `StaffProfileSchedulePage` |
| 29 | `29_patient_crm_directory` | `/admin/patients` | `PatientDirectoryPage` |
| 30 | `30_patient_digital_record` | `/admin/patients/:id` | `PatientDigitalRecordPage` |
| 31 | `31_reviews_moderation` | `/admin/reviews` | `ReviewsModerationPage` |
| 32 | `32_media_library` | `/admin/media` | `MediaLibraryPage` |
| 33 | `33_blog_education_manager` | `/admin/journal` | `JournalManagerPage` |
| 34 | `34_analytics_reports` | `/admin/analytics` | `AnalyticsReportsPage` |
| 35 | `35_clinic_settings_access` | `/admin/settings` | `ClinicSettingsAccessPage` |

For each folder prefix there are `..._desktop/code.html` and `..._mobile/code.html`. These are responsive variants of one page component, not separate routes.

## 11. Page-Specific Layout Contracts

### Public screens

1. **Home Page:** sticky header; split editorial hero with floating “5 years of experience” card and Sadiqabad location; trust strip; concern cards; featured published treatments; doctor spotlight; consented results preview; latest education; approved reviews; booking CTA; footer. Hide/empty optional sections when no records exist. Mobile stacks hero text/image and uses horizontal concern chips.
2. **Treatments Catalog:** heading/intro; All/Skin/Laser/Hair/Aesthetic tabs; search; published concern filters; 3-column desktop / 2 tablet / 1 mobile cards; optional price/duration; mobile filters in bottom sheet; skeleton and no-match state.
3. **Treatment Detail:** breadcrumb; title/category; hero; approved description; configured duration/price only; suitability, preparation, risks, aftercare, FAQs; booking CTA. Clinical sections display only clinician-reviewed fields.
4. **Skin Concern Finder:** selectable concern cards (acne, scars, visible pores, dark circles, hair loss, pigmentation); results only from published treatments; informational disclaimer; no diagnosis/medical guarantee.
5. **About & Clinic Tour:** doctor/clinic story, editable verified qualifications, clinic gallery and facilities; no fabricated milestones or equipment claims.
6. **Results Gallery:** consented case cards and before/after slider; neutral placeholders until real approved images are supplied; show consent-safe captions only.
7. **Reviews & Testimonials:** approved review cards only; no fake stars/review counts; empty state if none.
8. **Skin & Hair Journal:** article cards and category filters; published content only.
9. **Journal Article Detail:** readable editorial article, author/date only if real, related content and booking CTA; educational disclaimer.
10. **Skin Care Product Education Library:** product/ingredient education cards; no price/cart/purchase UI.
11. **Contact & Location:** confirmed phone, WhatsApp, email, address, social links; configured hours only; map/search link without invented coordinates.
12. **FAQ & Patient Policies:** accessible accordion and approved policy content.
13–17. **Booking wizard:** treatment → specialist → actual date/time slots → patient details/consent → pending request received. No online payment. The receipt is not appointment confirmation.

### Admin screens

18. **Admin Sign-In:** secure login form; no public sign-up; error and loading states.
19. **Admin Dashboard Overview:** real appointment KPIs, actual charts, quick actions; no fabricated revenue/counts.
20. **Appointment Calendar:** calendar/list; filters; month/week/day/agenda; drag/drop visual affordance; empty/no-results; rescheduling requires confirmation + availability recheck.
21. **Appointment Detail & Actions:** reference/status, patient contact, selected treatment/staff/time, notes, event history; confirm/complete/cancel/reschedule dialogs; WhatsApp/email drafts.
22. **Treatments Manager:** table/cards, search/filter/sort, status, price state, add/edit/preview/publish/unpublish/delete.
23. **Treatment Editor:** basic data, category/tags, clinical details, duration, pricing, media, FAQs, SEO, review/publish status, sticky save bar.
24. **Packages Manager:** empty state initially; add/edit package and optional configured terms/prices; no checkout.
25. **Page & Section Customizer:** page tree, section reorder/visibility/edit, preview desktop/mobile, save/publish, safeguard contact/booking/legal sections.
26. **Theme & Brand Settings:** exact token swatches, typography pair, logo slots, preview, accessibility contrast notice, save/publish/reset.
27. **Doctor & Staff Roster:** Dr. Kaynat profile seeded with confirmed info only; additional staff empty state; active/bookable states.
28. **Staff Profile & Schedule Editor:** verified profile fields, weekly hours, breaks, off-days/exceptions, slot duration/buffer, assigned treatments, overlap validation.
29. **Patient CRM Directory:** private list, minimal contact data, search/filter, no sensitive notes in table, access notice.
30. **Patient Digital Record:** private tabs Overview/Visit History/Skin-Hair Notes/Treatments/Attachments/Aftercare; author/time; private signed files; no diagnostic automation.
31. **Reviews Moderation:** Pending/Approved/Rejected/Featured tabs; approve/reject/feature; consent-aware display label; Clinic-entered source is never labelled verified.
32. **Media Library:** grid/list; categories; upload/progress/retry; alt text/crop; consent-protected result images; private files separated.
33. **Blog & Education Manager:** list/editor; types for skin, acne/scars, hair, procedures, ingredients/products, general skin health; review status; preview/publish.
34. **Analytics Reports:** period filters; appointment volume/status conversion/popular treatments/inquiries; revenue only from manually recorded entries; no patient-level exports by default.
35. **Clinic Settings & Access Control:** confirmed profile/contact/social values; opening hours blank until configured; booking rules; notification preferences; roles and privacy settings.

## 12. Navigation and Component Reuse

- Build shared `PublicHeader`, `MobileNavDrawer`, `PublicFooter`, `FloatingBookingCTA`, `LanguageSwitcher`, `Button`, `Card`, `Badge`, `FormField`, `Modal`, `Drawer`, `Accordion`, `Toast`, `Skeleton`, and `EmptyState` components.
- Build shared admin `AdminSidebar`, `AdminTopbar`, `AdminLayout`, `DataTable`, `KpiCard`, `ChartCard`, `FilterBar`, `StatusBadge`, `ConfirmDialog`, `FormSection`, `StickySaveBar`, and `ThemeToggle`.
- Reuse treatment cards, review cards, article cards, staff cards, and appointment cards across relevant pages.
- Do not change the screen IDs to component names; screen folders are the authoritative source mapping.

## 13. Image and Icon Direction

- Doctor portrait and clinic images: real clinic-supplied assets only; use labelled placeholders until provided.
- Before/after images: real patient material only after written consent and clinic approval.
- Education/treatment images: accurate, non-misleading, respectful imagery; no AI image should impersonate Dr. Kaynat or actual patients.
- Use hero 4:5 or 5:4; cards 4:3; editorial banners 16:9; doctor portrait 4:5.
- `object-fit: cover`, deliberate focal point, lazy loading below fold, useful alt text, stable aspect ratios.
- Icons use one consistent outline SVG/Lucide-style family. Use named SVG assets or a consistent icon component and keep the style replaceable. No emoji icons.

## 14. Content, Medical Responsibility, and Privacy

- No fabricated degrees, clinic hours, procedures, devices, fees, discounts, patient stories, ratings, or outcomes.
- Educational pages state they do not replace consultation.
- Clinical copy includes clinician review state and is not public before approval.
- Before/after content is not public without recorded consent and approval.
- Private patient notes/files never appear in public media search or CMS public page queries.
- Public appointment requests display pending status, not confirmed status.

## 15. Accessibility and QA Checklist

- WCAG AA contrast for body text and controls.
- Keyboard focus on all interactive controls.
- Target size ≥44×44 px (prefer 48 px).
- Correct semantic heading sequence/landmarks.
- Accessible slider with keyboard control and labels.
- Modal/drawer focus trap and focus restore.
- `prefers-reduced-motion` support.
- Correct Urdu RTL layout and direction-sensitive icon mirroring.
- Verify 360, 390, 768, 1024, 1280, and 1440 px viewports.
- Compare every page against both desktop/mobile Stitch HTML views before accepting the build.
