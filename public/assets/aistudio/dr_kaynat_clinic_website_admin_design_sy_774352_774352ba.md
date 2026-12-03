# Dr. Kaynat Skin & Laser Clinic
# Website & Admin Panel Design System Blueprint

**Document:** Stitch-ready UI/UX and visual-system specification  
**Version:** 1.0  
**Prepared:** 29 November 2026  
**Status:** Design-generation brief — UI-first workflow  
**Primary output:** 35 named screens, each designed for desktop and mobile (70 design views)  
**Design direction:** Luxury Clinical Minimalist

---

## 0. Instructions for the UI Generator

Create a coherent, production-quality website and admin-panel design for **Dr. Kaynat Skin & Laser Clinic** using this document as the visual and interaction source of truth.

### Non-negotiable instructions

1. Follow the exact brand tokens, component rules, screen names, route names, and screen order in this document. Do not invent a different visual identity between batches.
2. Design every listed screen in **both desktop and mobile variants**. Desktop and mobile are two responsive versions of the same screen, not different products.
3. Use realistic clinic-specific copy. Do not use lorem ipsum, fake patient names, fake patient reviews, fake treatment outcomes, fabricated credentials, invented clinic hours, invented device names, or fabricated prices.
4. Use only the clinic details in Section 1. Where content is not yet supplied, use clearly labelled editable placeholders or empty states; do not present placeholder data as real clinic information.
5. The website is an appointment-request and educational website. **Do not design online payment, checkout, cart, subscription, or patient login flows.** A non-commerce skincare/product education library is in scope; a retail shop is not confirmed.
6. The appointment form submits a **pending appointment request**. A request-received screen must not say that the appointment is confirmed until an authorized clinic user confirms it.
7. Treatment pricing is managed by the admin. Hide prices from public pages when no price has been published. Do not invent prices or discounts.
8. Before/after imagery must be real, approved, and consented. Use neutral labelled placeholders in the design; do not fabricate clinical results or imply stock imagery represents a real patient.
9. Patient digital records are private, sensitive clinic information. Show them only inside authenticated admin screens. Include privacy, permission, and audit-conscious design cues. Never expose records in public website screens.
10. Do not invent medical advice or guaranteed results. Treatment descriptions, suitability, expected outcomes, risks, preparation, and aftercare are editable fields requiring clinician approval before publication.
11. No AI chatbot or AI diagnosis feature is requested. Do not add one. No AI Gateway UI is needed.
12. The website must be accessible, mobile-first, fast-feeling, calm, and easy to use. Animation must never block a form, delay navigation, or reduce readability.
13. Use one consistent outline icon family (SVG/Lucide-style during design generation). Do not use emoji as UI icons. Keep icons as replaceable named SVG assets for the later visual-assets stage.
14. Preserve the exact screen IDs and route names in Section 4. They will be used by the later app-flow and implementation documents.
15. Do not create extra unlisted pages or add functionality that changes the project scope. Modals, drawers, empty states, and responsive variants are part of their parent screens unless listed separately.

### Visual hierarchy

The experience should feel like a premium, trustworthy dermatology practice: editorial rather than flashy, clinical rather than cold, feminine and calm without clichés, and luxurious without looking like a jewellery or beauty e-commerce store.

---

## 1. Confirmed Clinic Profile and Content Rules

### Brand details

| Field | Confirmed value |
|---|---|
| Public brand name | **Dr. Kaynat Skin & Laser Clinic** |
| Doctor display name | **Dr. Kaynat Imtiaz** |
| Supplied professional description | Dermatology, Aesthetic Physician |
| Experience | 5 years |
| City | Sadiqabad, Punjab, Pakistan |
| Address | Hospital Road, near Bilal Dental Clinic, Sadiqabad, Pakistan |
| Phone | 03086283066 |
| WhatsApp | 03086283066 |
| Email | klineliv78@gmail.com |
| Languages | English and Urdu |
| Domain | Not purchased yet; keep the brand independent of a domain |
| Logo | Not supplied; create a temporary typographic wordmark treatment only |
| Booking | Online appointment request + WhatsApp contact |
| Payments | No online payments |
| Pricing | Admin-managed; show only when published |
| Reviews | Admin-managed testimonials |
| Website social links | Instagram, Facebook, YouTube |

### Social links

- Instagram: https://www.instagram.com/dr.kaynat_imtiaz/?hl=en
- Facebook: https://www.facebook.com/p/Dr-kaynat-Clinic-100084281839723/
- YouTube: https://www.youtube.com/@dr.kynt48

### Confirmed concern/service topics

Use these as the initial service and education taxonomy, not as proof that a specific device or procedure is offered:

- Skin Treatments
- Laser Treatments
- Hair Treatments
- Aesthetic Treatments
- Acne and acne-prone skin
- Acne scars
- Open pores / visible pores
- Dark circles
- Hair care and hair loss
- Skin care, beauty tips, skin care products, skin procedures, common skin concerns, and general skin-health education
- Pigmentation and skin-brightening education, written responsibly without guaranteed whitening claims or unrealistic promises

### Content that remains unconfirmed

The following must remain editable or hidden until the clinic supplies it:

- Exact qualifications, degrees, specialist registrations, licences, certifications, and memberships
- Clinic opening days and hours
- Individual procedures, devices, brands, treatment durations, suitability criteria, risks, and aftercare instructions
- Treatment prices, packages, discounts, and consultation fees
- Staff/specialist roster beyond Dr. Kaynat
- Real doctor portrait, clinic photos, videos, and patient before/after images
- Patient testimonials and review counts
- Clinic milestones, years of establishment, equipment claims, and technology claims

### Copywriting and medical-content rules

- Use a reassuring, professional, plain-language voice.
- Prefer phrases such as **“Explore your options,” “Request an appointment,” “Discuss your skin concern,”** and **“A consultation helps determine suitability.”**
- Do not promise permanent, guaranteed, instant, risk-free, or identical outcomes.
- Do not claim that a treatment is suitable for everyone.
- Use “skin-brightening and pigmentation care” for educational headings rather than making unsupported “fairness” promises.
- Mark clinical content in the CMS as **Draft / Needs clinician review / Published**.
- Add a visible note on the education area: educational content does not replace an individual consultation.

---

## 2. Global Visual Identity — Luxury Clinical Minimalist

### 2.1 Art direction

**Mood:** serene, refined, tactile, spacious, editorial, medically trustworthy.  
**Reference feeling:** contemporary dermatology practice meets a quiet luxury spa.  
**Avoid:** neon colours, bright pink beauty-salon styling, black-and-gold nightclub styling, excessive gradients, overuse of glass effects, crowded cards, oversized rounded cartoon buttons, fake medical imagery, and high-motion effects.

### 2.2 Core colour palette

Use these exact tokens. Do not silently substitute colours.

| Token | Hex / value | Use |
|---|---|---|
| `clinic-ivory` | `#FAF8F5` | Main public page background |
| `clinic-white` | `#FFFFFF` | Cards, forms, drawers, modal surfaces |
| `clinic-glass` | `rgba(255,255,255,0.75)` | Frosted navigation and selected overlay surfaces |
| `clinic-sage` | `#2C4C3B` | Primary brand accent, primary buttons, key links |
| `clinic-sage-hover` | `#20392D` | Hover/pressed state |
| `clinic-sage-soft` | `#EAF0EA` | Soft accent panels, selected filters |
| `clinic-champagne` | `#C8A97E` | Secondary accent, fine rules, tiny highlights |
| `clinic-gold-highlight` | `#D4AF37` | Rare highlight only; never use as body text |
| `clinic-ink` | `#1E2421` | Primary text and headings |
| `clinic-muted` | `#6B706E` | Secondary text, labels, descriptions |
| `clinic-border` | `#E7E1D8` | Borders, dividers, input outlines |
| `clinic-surface-warm` | `#F2EEE8` | Alternate section backgrounds |
| `clinic-blush-soft` | `#F3E9E5` | Rare warm informational background |
| `clinic-success` | `#397452` | Confirmed/completed/success |
| `clinic-warning` | `#A86F24` | Pending/needs attention |
| `clinic-danger` | `#B44C46` | Cancelled/error/destructive action |
| `clinic-info` | `#527889` | Informational states |

**Contrast rule:** use `clinic-sage` or `clinic-ink` for text on light backgrounds. Do not place small white text on champagne gold. Use champagne as a decorative accent, not as a text colour for small labels.

### 2.3 Tailwind naming map

Use semantic class names (or equivalent theme tokens) consistently:

- `bg-clinic-ivory`, `bg-clinic-white`, `bg-clinic-surface-warm`
- `text-clinic-ink`, `text-clinic-muted`, `text-clinic-sage`
- `bg-clinic-sage`, `hover:bg-clinic-sage-hover`, `bg-clinic-sage-soft`
- `border-clinic-border`, `ring-clinic-sage`
- `font-display`, `font-sans`
- `shadow-clinic-soft`, `shadow-clinic-card`, `shadow-clinic-floating`
- `rounded-clinic-card`, `rounded-clinic-panel`, `rounded-clinic-pill`
- `backdrop-blur-md`, `bg-white/75` for the approved frosted-glass surfaces

Suggested Tailwind theme mapping:

```ts
// Tailwind theme extension concept; adapt to the generated Tailwind version.
colors: {
  clinic: {
    ivory: '#FAF8F5', white: '#FFFFFF', sage: '#2C4C3B',
    sageHover: '#20392D', sageSoft: '#EAF0EA',
    champagne: '#C8A97E', gold: '#D4AF37',
    ink: '#1E2421', muted: '#6B706E', border: '#E7E1D8',
    warm: '#F2EEE8', blush: '#F3E9E5',
    success: '#397452', warning: '#A86F24',
    danger: '#B44C46', info: '#527889'
  }
}
```

### 2.4 Typography

**Display/headings:** Cormorant Garamond, weights 400 / 500 / 600.  
**Body/UI:** Plus Jakarta Sans, weights 400 / 500 / 600 / 700.  
**Fallbacks:** Georgia/serif for display; system sans-serif for body.

Use editorial serif headings sparingly. All forms, navigation, labels, prices, buttons, tables, and admin data must use Plus Jakarta Sans for clarity.

#### Desktop type scale

| Style | Font | Size / line height | Weight | Letter spacing |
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

#### Mobile type scale

| Style | Font | Size / line height | Weight | Letter spacing |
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

### 2.5 Layout grid and spacing

- Desktop content max-width: **1240 px**; wide editorial sections may extend to **1360 px**.
- Desktop side margins: minimum 48 px at 1280 px viewport; 64–80 px on wide desktop.
- Tablet side margins: 32 px.
- Mobile side margins: 20 px (16 px minimum on 360 px screens).
- Desktop grid: 12 columns, 24 px gutter.
- Tablet grid: 8 columns, 20 px gutter.
- Mobile grid: 4 columns, 12–16 px gutter.
- Section vertical spacing: 112–128 px desktop; 72–88 px tablet; 56–72 px mobile.
- Use an 8 px base spacing rhythm: 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128.
- Keep text line length around 55–75 characters for long-form content.

### 2.6 Corner radius and shadows

| Token | Value | Usage |
|---|---:|---|
| `radius-sm` | 8 px | Inputs, small tags |
| `radius-md` | 14 px | Buttons, compact cards |
| `radius-card` | 24 px | Main cards and image containers |
| `radius-panel` | 28 px | Large panels and modals |
| `radius-pill` | 999 px | Chips and pill buttons |
| `shadow-soft` | `0 8px 28px rgba(31,36,33,0.06)` | Cards |
| `shadow-card` | `0 16px 48px rgba(31,36,33,0.08)` | Elevated cards |
| `shadow-floating` | `0 20px 60px rgba(31,36,33,0.14)` | Dropdowns, floating CTA |

Borders are usually 1 px solid `#E7E1D8`. Avoid heavy outlines and dark shadows.

### 2.7 Image art direction

- Use warm natural daylight, soft shadows, clean clinical environments, real skin texture, neutral linens, botanical hints, and muted beige/ivory interiors.
- Use diverse, respectful, natural-looking adult models. Avoid over-retouched plastic skin or visibly unrealistic “perfect skin” imagery.
- Do not present AI-generated people as Dr. Kaynat, clinic staff, or actual patients.
- Doctor portrait and clinic photography should be marked **“Replace with clinic photo”** until supplied.
- Before/after areas must show neutral grey placeholders labelled **“Approved patient image required”** until genuine consented material is available.
- Use consistent image crops: hero 4:5 or 5:4; cards 4:3; editorial banners 16:9; profile portrait 4:5.
- Use `object-fit: cover`, intentional focal positioning, lazy loading below fold, and descriptive alt text.

### 2.8 Logo treatment

No official logo has been supplied. Use a temporary wordmark only:

- Primary: `Dr. Kaynat` in Cormorant Garamond, 32 px desktop / 27 px mobile, weight 500.
- Descriptor: `SKIN & LASER CLINIC` in Plus Jakarta Sans, 9–10 px, uppercase, letter spacing 0.16em.
- Optional temporary botanical line-art monogram may be used as a neutral placeholder; do not imply it is the final approved logo.
- Keep the logo area editable and easy to replace without changing header geometry.

---

## 3. Global Component and Interaction Library

### 3.1 Header / navigation

**Desktop:**
- Height 84 px; content max-width 1240 px.
- Left: wordmark.
- Center: Home, Treatments, About, Results, Journal, Contact.
- Right: locale switch `EN | اردو` and primary `Book Consultation` button.
- Initially transparent over a light hero; after scroll, becomes `rgba(255,255,255,0.75)` with `backdrop-filter: blur(16px)`, subtle border-bottom, and 0.25 s transition.
- Active link has a 2 px sage underline that animates from left to right.

**Mobile:**
- Height 68 px; logo left, menu icon right.
- Full-height drawer from the right, ivory surface, 24 px padding, 300 ms spring transition.
- Drawer includes nav links, language switch, WhatsApp contact, and full-width booking CTA.
- Prevent background scroll while open; close on Escape, backdrop tap, or route navigation.

### 3.2 Footer

Desktop: four-column grid on warm surface. Column 1 brand and short statement; column 2 Explore links; column 3 Services/concerns; column 4 contact details and social links. Bottom strip includes copyright, Privacy Policy, Terms, Booking Policy, and Urdu/English control.

Mobile: stacked accordion groups or compact stacked columns; contact/WhatsApp CTA appears before legal links. Include clinic city and address. Do not invent opening hours.

### 3.3 Buttons

- **Primary:** sage fill, white text, 48–52 px height, horizontal padding 24 px, radius 999 px, subtle shadow.
- **Secondary:** transparent/ivory fill, sage border, sage text.
- **Text link:** muted or sage text with animated 16 px arrow.
- **Danger:** red only for destructive admin actions; always confirm before delete.
- Hover (mouse only): scale 1.02–1.03, 180 ms, shadow increase. Pressed: scale 0.98. Do not apply magnetic cursor movement on touch devices.
- Focus: visible 2 px sage focus ring with 3 px offset.

### 3.4 Cards

- Default card: white surface, 1 px border, 24 px radius, soft shadow.
- Hoverable card: translateY(-4 px), border shifts toward champagne at low opacity, image scales to 1.05 inside clipped 24 px container over 700 ms.
- Glass card: `rgba(255,255,255,0.75)` + 16 px backdrop blur; reserve for hero overlay and navigation only.
- Card content should be concise with clear hierarchy; avoid placing several unrelated CTAs in one card.

### 3.5 Form controls

- Input height 52 px desktop, 50 px mobile; radius 12 px; 1 px border `clinic-border`; white surface.
- Label above field, 12 px gap; label 13 px / 600.
- Placeholder uses muted warm grey; never use placeholder as the only label.
- Focus border sage and 3 px soft sage halo.
- Error text 12 px in danger colour directly below the control; preserve entered data after validation failure.
- Required state uses a clear visual marker and screen-reader label.
- Date/time controls must be touch-friendly with 44 px minimum targets.

### 3.6 Chips, tabs, badges

- Filter chips: 36–40 px height; pill radius; 1 px border; selected state sage fill and white text.
- Tabs use animated 2 px underline or selected sage pill; keep consistent within each component group.
- Status badges: small pill with icon + label. Pending = warm amber; Confirmed = pale sage; Completed = sage; Cancelled = muted red; Draft = warm grey.
- Never communicate appointment status by colour alone; include text.

### 3.7 Modals, drawers, accordions

- Modal max width 560 px for confirmations; 760 px for media preview; 24–28 px radius.
- Backdrop: `rgba(25,31,27,0.42)` with optional 4 px blur.
- Modal enter: opacity 0→1 and scale 0.98→1 over 220 ms.
- Side drawer width: 480 px desktop; full width mobile. Slide from right over 280 ms.
- Accordion height animation: 240 ms ease-out; icon rotates 180 degrees.
- Always provide close control, Escape support, focus trapping, and clear heading.

### 3.8 Toasts, loaders and empty states

- Toast position: top-right desktop, top-center or bottom-safe-area mobile.
- Success 3.5 s; informational 4 s; error persists until dismissed or 6 s minimum.
- Skeletons match actual content geometry; shimmer should be subtle and disabled under reduced-motion preferences.
- Empty state: small line illustration/SVG, direct heading, concise explanation, one appropriate CTA.
- Never use fake data as a loading placeholder. Skeletons have no realistic names, values, appointments, or review copy.

---

## 4. Screen Inventory and Route Contract

**Total: 35 screens.** Each screen must have a desktop and mobile version. Use the screen name exactly as written. Routes below are the canonical route labels for later implementation planning.

| # | Screen name | Role | Route | Purpose | Batch |
|---:|---|---|---|---|---:|
| 01 | Home Page | Public | `/` | Brand introduction and conversion hub | 1 |
| 02 | Treatments Catalog | Public | `/treatments` | Search/filter clinic services | 1 |
| 03 | Treatment Detail | Public | `/treatments/:slug` | Treatment information and booking CTA | 1 |
| 04 | Skin Concern Finder | Public | `/concerns` | Choose a concern and explore published options | 1 |
| 05 | About & Clinic Tour | Public | `/about` | Doctor profile, clinic story, facilities | 1 |
| 06 | Results Gallery | Public | `/results` | Consented before/after content | 2 |
| 07 | Reviews & Testimonials | Public | `/reviews` | Admin-approved reviews | 2 |
| 08 | Skin & Hair Journal | Public | `/journal` | Education and articles listing | 2 |
| 09 | Journal Article Detail | Public | `/journal/:slug` | Article reading page | 2 |
| 10 | Skin Care Product Education Library | Public | `/skin-care-library` | Educational product information, not a shop | 2 |
| 11 | Contact & Location | Public | `/contact` | Contact channels, map, clinic hours when configured | 3 |
| 12 | FAQ & Patient Policies | Public | `/faq` | General questions and policy details | 3 |
| 13 | Booking Step 1 — Select Treatment | Public | `/book/treatment` | Select a published service | 3 |
| 14 | Booking Step 2 — Choose Specialist | Public | `/book/specialist` | Choose an active bookable clinician | 3 |
| 15 | Booking Step 3 — Date & Time | Public | `/book/schedule` | Choose an actually available slot | 3 |
| 16 | Booking Step 4 — Patient Details | Public | `/book/details` | Submit contact details and consent | 4 |
| 17 | Booking Request Received | Public | `/book/confirmation` | Display pending request receipt | 4 |
| 18 | Admin Sign-In | Admin | `/admin/login` | Secure admin authentication | 4 |
| 19 | Admin Dashboard Overview | Admin | `/admin` | Clinic activity and KPI overview | 4 |
| 20 | Appointment Calendar | Admin | `/admin/appointments` | Calendar/list appointment management | 4 |
| 21 | Appointment Detail & Actions | Admin | `/admin/appointments/:id` | Review and update one appointment | 5 |
| 22 | Treatments Manager | Admin | `/admin/treatments` | Manage treatment records | 5 |
| 23 | Treatment Editor | Admin | `/admin/treatments/new` | Add/edit treatment information | 5 |
| 24 | Packages Manager | Admin | `/admin/packages` | Optional packages and discount management | 5 |
| 25 | Page & Section Customizer | Admin | `/admin/content/pages` | Edit page sections and visibility | 5 |
| 26 | Theme & Brand Settings | Admin | `/admin/content/theme` | Manage published theme tokens and assets | 6 |
| 27 | Doctor & Staff Roster | Admin | `/admin/staff` | Manage clinicians, staff and availability | 6 |
| 28 | Staff Profile & Schedule Editor | Admin | `/admin/staff/:id` | Edit staff profile and calendar rules | 6 |
| 29 | Patient CRM Directory | Admin | `/admin/patients` | Search and manage patient index | 6 |
| 30 | Patient Digital Record | Admin | `/admin/patients/:id` | Private patient notes and attachments | 6 |
| 31 | Reviews Moderation | Admin | `/admin/reviews` | Approve and feature testimonials | 7 |
| 32 | Media Library | Admin | `/admin/media` | Manage photos, banners and attachments | 7 |
| 33 | Blog & Education Manager | Admin | `/admin/journal` | Create and manage articles and product education | 7 |
| 34 | Analytics Reports | Admin | `/admin/analytics` | Appointment and manually recorded revenue reporting | 7 |
| 35 | Clinic Settings & Access Control | Admin | `/admin/settings` | Contact, opening hours, social links and permissions | 7 |

### Route and scope notes

- The public language switch changes between English (LTR) and Urdu (RTL). Design both language states at component level; the 35 screen count refers to page templates, not doubled language routes.
- Only published services and active bookable staff appear in public booking.
- If Dr. Kaynat is the only active bookable specialist, Step 2 displays her as the sole option and preselects her; do not invent extra specialists.
- If no clinic hours have been configured, do not show a live “Open now” status. Display “Contact the clinic for current hours.”
- If no pricing is published, omit the price block instead of showing a fake amount.
- If no review/results/article entries exist, show designed empty states rather than fabricated content.
- Packages Manager may show a useful empty state until the clinic configures packages.
- Patient records are available only to authenticated and authorized admin users.

---

## 5. Global Animation System

Use Framer Motion for page and component transitions. Use CSS transitions for simple hover/focus states. GSAP is not required; avoid mixing animation libraries unless the generator has a strong reason.

### 5.1 Motion tokens

```ts
export const motionTokens = {
  easeLuxury: [0.22, 1, 0.36, 1],
  easeStandard: [0.4, 0, 0.2, 1],
  durationFast: 0.18,
  durationStandard: 0.28,
  durationPage: 0.5,
  durationImage: 0.7,
  staggerChildren: 0.08,
};
```

### 5.2 Page transitions

- Exit: opacity 1→0, y 0→-8 px, blur 0→4 px.
- Enter: opacity 0→1, y 18→0 px, blur 4→0 px.
- Duration: 0.5 s; easing `cubic-bezier(0.22, 1, 0.36, 1)`.
- Keep transitions subtle; the page content must not feel delayed.
- Avoid applying page transitions to admin table filters where immediate response is expected.

```tsx
const pageVariants = {
  initial: { opacity: 0, y: 18, filter: 'blur(4px)' },
  animate: {
    opacity: 1, y: 0, filter: 'blur(0px)',
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
  },
  exit: {
    opacity: 0, y: -8, filter: 'blur(4px)',
    transition: { duration: 0.22, ease: [0.4, 0, 1, 1] }
  }
};
```

### 5.3 Scroll reveal

- Initial: opacity 0, y 30 px.
- In view: opacity 1, y 0.
- Duration 0.65 s, easing `[0.22, 1, 0.36, 1]`.
- Stagger sibling cards by 0.08 s; maximum stagger window 0.4 s.
- Trigger once when 18% of element is visible; use a small viewport margin.
- Do not hide key form content or navigation behind scroll reveal.

```tsx
const reveal = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1, y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
  }
};
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } }
};
```

### 5.4 Hover and micro-interactions

- Primary button: scale 1.03 and shadow increase over 180 ms; pressed scale 0.98 over 100 ms.
- Card: y -4 px, border tint toward champagne, shadow transition 250 ms.
- Image: scale 1.05 over 700 ms within overflow-hidden container with 24 px radius.
- Nav underline: transform scaleX(0→1) from left over 220 ms.
- Arrow icon: x 0→4 px over 180 ms.
- Accordion chevron: rotate 180° over 240 ms.
- Filter chip: background/text/border 180 ms; do not animate layout width.
- Glass card: subtle top-edge light sweep on hover using a low-opacity pseudo-element; no bright gradient streak.

### 5.5 Floating booking CTA

- Desktop: optional small “Book Consultation” pill fixed at lower-right only after the hero has scrolled away; 250 ms fade/slide in.
- Mobile: compact fixed bottom CTA with safe-area padding; ensure it does not cover form submit buttons or footer controls.
- Hide while booking flow is active and while a modal/drawer is open.
- CTA must be keyboard accessible and must not cover the cookie notice or system keyboard.

### 5.6 Custom cursor

Optional on desktop only: a tiny sage dot may follow the pointer with a 100–140 ms lag. Disable on touch devices, coarse pointers, reduced-motion preference, and keyboard navigation. Do not replace the native cursor or alter text selection.

### 5.7 Reduced motion

When `prefers-reduced-motion: reduce` is active:
- Remove page blur and parallax.
- Replace movement transitions with simple 100 ms opacity changes.
- Disable floating/parallax/cursor effects and auto-marquee motion.
- Keep all content visible without waiting for scroll triggers.

---

## 6. Responsive and Accessibility Rules

### Breakpoints

| Label | Width | Design behavior |
|---|---:|---|
| Small mobile | 360–389 px | Single-column; compact spacing; no horizontal overflow |
| Mobile | 390–767 px | Single-column; full-width controls; sticky CTA where appropriate |
| Tablet | 768–1023 px | Two-column content where useful; tablet navigation may collapse |
| Desktop | 1024–1279 px | Full navigation; 12-column grid |
| Wide desktop | 1280 px+ | 1240–1360 px content max; add whitespace, not excessive stretching |

### Accessibility

- Meet WCAG AA colour contrast for body text and important controls.
- Minimum interactive target: 44 × 44 px; prefer 48 px.
- Use semantic headings in correct order and meaningful form labels.
- Visible focus state for all keyboard controls.
- Dialogs and drawers trap focus and return it to the opener.
- Use descriptive alt text; decorative imagery gets empty alt text.
- Never rely on colour alone for status or validation.
- Provide captions/transcript for any future video content.
- Urdu pages use correct RTL direction, mirrored directional icons where appropriate, and a font with Urdu glyph support. Keep brand name “Dr. Kaynat” unchanged unless the clinic supplies an Urdu brand spelling.

---

## 7. Public Website Templates — Screen Specifications

### 01 — Home Page (`/`)

**Purpose:** communicate trust, introduce the clinic, help visitors understand available areas of care, and convert to an appointment request.

**Desktop layout:**
1. Sticky glass header.
2. Hero split layout: left editorial heading and CTA, right full-height portrait/lifestyle image placeholder. A small floating glass card overlaps the image with “5 years of experience” (the only confirmed statistic) and a small “Sadiqabad, Pakistan” location line.
3. Trust strip: location, English/Urdu support, appointment-request availability. Avoid fake review/rating numbers.
4. Skin Concern Finder preview with selectable concern cards: Acne, Acne Scars, Visible Pores, Dark Circles, Hair Loss, Pigmentation. Selecting a card opens the Concern Finder screen with that concern preselected.
5. Featured treatments grid: 3–4 cards based only on published treatment data; each has category label, short editable description, optional price if published, and “Explore treatment”.
6. Doctor spotlight: Dr. Kaynat Imtiaz; supplied profile description; 5 years of experience; photo placeholder until real image is supplied. “Meet the doctor” CTA.
7. Results preview: 2–3 approved comparison placeholders; hide section when there are no approved results.
8. Education preview: latest 3 published articles.
9. Reviews preview: approved testimonials only; hide or show a clean invitation-to-contact state when none exist.
10. Final booking CTA and global footer.

**Hero headline suggestion:** “Thoughtful care for healthier-looking skin.”  
**Subcopy:** “Explore skin, laser, hair and aesthetic care at Dr. Kaynat Skin & Laser Clinic in Sadiqabad.”  
**Primary CTA:** “Book a Consultation”  
**Secondary CTA:** “Explore Treatments”

**ASCII wireframe — desktop:**

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Dr. Kaynat       Home  Treatments  About  Results  Journal  Contact   [Book] │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  [EYEBROW: SKIN • LASER • AESTHETIC CARE]     ┌───────────────────────────┐  │
│  Thoughtful care for                         │                           │  │
│  healthier-looking skin.                     │   EDITORIAL CLINIC /       │  │
│                                               │   DOCTOR PHOTO PLACEHOLDER │  │
│  Clinic intro copy...                         │                           │  │
│  [Book a Consultation] [Explore Treatments]  │     ┌─────────────────┐   │  │
│                                               │     │ 5 years'         │   │  │
│                                               │     │ experience      │   │  │
│                                               │     └─────────────────┘   │  │
│                                                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ Trust strip: Sadiqabad  •  English & Urdu  •  Appointment requests           │
├──────────────────────────────────────────────────────────────────────────────┤
│ Skin Concern Finder     [Acne] [Scars] [Pores] [Dark Circles] [Hair Loss]    │
├──────────────────────────────────────────────────────────────────────────────┤
│ Featured treatments / editorial bento grid                                   │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Mobile layout:** header → headline → image → floating stat card (not covering face) → stacked CTA buttons → trust strip → horizontal concern chips → one-column treatment cards → doctor spotlight → education → footer. Sticky booking pill appears after hero.

**Interactions/states:** hero text stagger reveal; image gentle 1.02 entry scale; concern cards filter/route; treatment cards hover on desktop; no results/testimonials sections when data is absent; all CTAs route to booking or detail screens.

### 02 — Treatments Catalog (`/treatments`)

- Page heading: “Explore Treatments & Care”. Intro explains that consultation helps determine suitability.
- Category tabs: Skin, Laser, Hair, Aesthetic. Add “All” state.
- Search field with clear button.
- Filter chips for published tags only (e.g. Acne, Acne Scars, Visible Pores, Dark Circles, Hair Loss).
- Responsive card grid: 3 columns desktop, 2 tablet, 1 mobile.
- Each card: image, category, title, short summary, duration only if configured, price only if published, CTA “View details”.
- Desktop filter rail can remain sticky within content; mobile filters open in bottom sheet.
- Empty state: “No treatments match these filters” + Reset filters.
- Loading state uses card skeletons.

### 03 — Treatment Detail (`/treatments/:slug`)

- Breadcrumbs: Home / Treatments / [Treatment].
- Hero with treatment title, category tag, short clinician-approved description, related image, and primary booking CTA.
- Optional info row: duration, price, number of sessions, and suitability only when published and approved.
- Content sections: Overview; Who may be suitable; What to expect; Preparation; Aftercare; FAQs; Related treatments.
- Add a clinician-review note for all medical information in admin preview, not as public copy.
- FAQ accordion uses 240 ms height transition.
- Sticky desktop booking panel on right; mobile bottom CTA that respects safe-area.
- If treatment is unpublished, unavailable, or deleted, render a friendly not-found/unavailable state and link back to catalog.

### 04 — Skin Concern Finder (`/concerns`)

- Intro: “Start with what you would like help with.”
- Selectable visual tiles: Acne, Acne Scars, Visible Pores, Dark Circles, Hair Loss, Pigmentation, Hydration, Anti-aging concerns.
- The last two are educational concern filters only; do not imply a clinic procedure exists unless a published treatment is mapped.
- Selecting one or more concerns updates the result list below without a page reload.
- Results show only active published treatments linked to selected concerns.
- If no matching treatment is published, show: “A consultation can help clarify suitable options” and CTA to request an appointment.
- Include reset filters and “How this works” helper.
- Mobile: selector becomes 2-column tile grid; results single column.

### 05 — About & Clinic Tour (`/about`)

- Editorial introduction to Dr. Kaynat Imtiaz.
- Profile area: portrait placeholder, name, supplied professional description (“Dermatology, Aesthetic Physician”), 5 years of experience.
- Do not add degrees or board certifications until verified details are supplied.
- Clinic story block: editable rich text; no fabricated founding date or milestones.
- Facilities/technology cards: appear only for real clinic photos and confirmed equipment details.
- Optional timeline component: empty/hidden until real milestones are entered.
- Optional video intro modal: show only when a real clinic video URL exists; otherwise omit CTA.
- Final CTA to Contact or Booking.

### 06 — Results Gallery (`/results`)

- Heading: “Treatment Results & Patient Stories”. Intro explains that outcomes vary by person.
- Filter tabs by published treatment category.
- Before/after comparison cards with draggable split handle, keyboard-operable slider and mobile touch drag.
- Labels: Before / After; include date interval only if verified and supplied.
- Use clearly labelled neutral placeholders in Stitch design. Never invent faces or imply placeholder images are real results.
- Show consent/education note: individual results vary; images published with patient permission.
- Hide gallery section if no approved items; the full page can show a designed empty state with booking CTA.

### 07 — Reviews & Testimonials (`/reviews`)

- Hero heading: “Experiences Shared by Patients”.
- Show only admin-approved, authentic testimonials.
- Review cards include first name/initial only if patient has consented to display it; otherwise “Clinic patient”.
- Do not invent star ratings, review totals, or platform verification.
- Optional external review buttons (Instagram/Facebook) only where a real destination URL is supplied.
- Empty state explains that patient feedback will appear here when published.
- Do not allow unauthenticated public submissions in the first release unless later approved; admin manages testimonials.

### 08 — Skin & Hair Journal (`/journal`)

- Editorial blog listing with categories: Skin Care, Acne & Scars, Hair Care, Procedures, Ingredients & Products, General Skin Health.
- Search and category filters.
- Featured article banner + 3-column desktop grid, 2-column tablet, 1-column mobile.
- Article cards: image, category, title, short excerpt, published date, reading time if configured.
- Display author as Dr. Kaynat only when she has approved the article.
- Educational disclaimer in page footer.
- Empty state: “New skin and hair guides are being prepared.”

### 09 — Journal Article Detail (`/journal/:slug`)

- Breadcrumbs, category, title, short intro, author, published date.
- Hero image 16:9.
- Readable article column max-width 760 px; optional table of contents on desktop.
- Rich-content blocks: headings, paragraphs, approved image, bullet list, quote/callout, FAQ.
- Related articles and consultation CTA.
- Medical content is not a personal diagnosis; include a calm educational note.
- Mobile: table of contents becomes collapsible; body line-height 1.75.

### 10 — Skin Care Product Education Library (`/skin-care-library`)

**This is an educational library, not an e-commerce shop.**

- Explain skin-care product categories and ingredients through admin-managed educational cards.
- Filters: product category, skin concern, skin type (only when editorially approved).
- Card: product/category image, generic title or verified brand/product name, purpose, key ingredient fields, usage guidance approved by clinician, and “Read guide”.
- No Add to Cart, prices, stock, checkout, shipping, or payment UI.
- Do not endorse a brand or claim clinical efficacy without approved content.
- Empty state if no entries are published.

### 11 — Contact & Location (`/contact`)

- Left: contact heading and form; right: contact information card and map panel.
- Display phone `03086283066`, email `klineliv78@gmail.com`, address `Hospital Road, near Bilal Dental Clinic, Sadiqabad, Pakistan`.
- WhatsApp CTA uses the normalized contact action for `+923086283066`.
- Social links: Instagram, Facebook, YouTube.
- Map panel may use a map embed/search placeholder based on the supplied address; do not invent coordinates.
- Opening-hours card is editable. If no hours configured, show “Contact the clinic for current hours”; do not show false Open/Closed status.
- Contact form: name, phone, email (optional), subject, message, privacy consent. Show success/error states.
- Mobile: contact buttons first, then form, then map and address.

### 12 — FAQ & Patient Policies (`/faq`)

- FAQ grouped by Appointments, Treatments, Preparation & Aftercare, Payments, Privacy.
- Answers are editable and must not invent clinic policy. For unconfirmed policies use “Please contact the clinic for details” until finalized.
- Patient policies: Appointment Request Policy, Cancellation/Rescheduling Policy, Privacy Policy, Terms & Conditions.
- No payment policy should state that online payment is not currently available; do not invent deposits or refund rules.
- Accessible accordion with keyboard controls; search FAQs optionally.

### 13 — Booking Step 1: Select Treatment (`/book/treatment`)

- Minimal booking shell: wordmark, stepper (1 of 4), “Choose a treatment”.
- List active published services by category; include search.
- Each option uses a selectable card with title, category, optional duration, optional published price.
- One selected item with clear check state; Continue remains disabled until selection.
- Back to treatments link.
- Mobile: one-column cards and fixed bottom Continue CTA.
- No online payment language.

### 14 — Booking Step 2: Choose Specialist (`/book/specialist`)

- Stepper (2 of 4).
- Show only active bookable staff profiles. With currently known information, show Dr. Kaynat Imtiaz as the only confirmed provider; do not add invented staff.
- Doctor card uses real-photo placeholder, supplied description, and 5 years of experience.
- If only one specialist is bookable, preselect automatically and explain “Currently booking with Dr. Kaynat Imtiaz.”
- Optional “No preference” only if multiple bookable providers exist.
- Continue and Back controls.

### 15 — Booking Step 3: Date & Time (`/book/schedule`)

- Stepper (3 of 4).
- Month calendar, date selection, available time slots as touch-friendly chips.
- Time slots must be sourced from real clinic availability configured in admin. Stitch may show visually neutral placeholder skeletons, not actual available appointments.
- If schedule is not configured, show “Online time slots are not available yet. Please contact the clinic on WhatsApp.” with WhatsApp CTA.
- Time zone display: Pakistan Standard Time (PKT), only when appointment dates/times are wired to actual availability.
- Prevent selecting past dates and disabled slots.

### 16 — Booking Step 4: Patient Details (`/book/details`)

- Stepper (4 of 4).
- Booking summary panel: selected service, clinician, date/time; editable Back link.
- Form: full name (required), phone (required), email (optional), message/concern note (optional, max length indicated), preferred contact method (WhatsApp/Phone; Email only if supplied).
- Consent checkbox: “I agree that the clinic may contact me about this appointment request and handle my information according to the Privacy Policy.”
- Do not collect national ID, payment card, or unnecessary sensitive medical history in this public form.
- Submit CTA: “Send Appointment Request”.
- Explain that the request is pending clinic confirmation.
- Include inline validation and submission loading state; prevent duplicate submission.

**ASCII wireframe — booking wizard:**

```text
┌──────────────────────────────────────────────────────────────┐
│ Dr. Kaynat                                      [WhatsApp]    │
├──────────────────────────────────────────────────────────────┤
│               1 Treatment — 2 Specialist — 3 Date — 4 Details│
│                                                              │
│  Send an appointment request                                 │
│  ┌──────────────────────────────────────┐ ┌───────────────┐  │
│  │ Full name                            │ │ Booking       │  │
│  │ [________________________________]   │ │ summary       │  │
│  │ Phone                                │ │               │  │
│  │ [________________________________]   │ │ Treatment     │  │
│  │ Email (optional)                     │ │ Specialist    │  │
│  │ [________________________________]   │ │ Date & time   │  │
│  │ Your concern (optional)              │ │               │  │
│  │ [________________________________]   │ │ Edit details  │  │
│  │ [ ] Consent / Privacy Policy         │ └───────────────┘  │
│  │ [Send Appointment Request]                               │
│  └──────────────────────────────────────┘                    │
│  Request remains pending until the clinic confirms it.       │
└──────────────────────────────────────────────────────────────┘
```

### 17 — Booking Request Received (`/book/confirmation`)

- Calm success state with check icon and headline “Your request has been received”.
- Show unique request reference only if generated by the real backend; otherwise use a clearly marked design placeholder.
- Status pill: **Pending confirmation**.
- Show the submitted service, provider, requested date/time (if chosen), and contact number in a summary.
- Provide WhatsApp contact CTA and “Back to Home”.
- Do not say “Appointment confirmed” until clinic admin changes the request status to Confirmed.

---

## 8. Admin Panel Design System

### 8.1 Admin visual direction

SaaS-style, professional, calm, data-dense but uncluttered. The admin area is a separate application shell from the public site. Provide light mode default and a dark-mode toggle.

### Admin light palette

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

### Admin dark palette

| Token | Hex |
|---|---|
| `admin-dark-bg` | `#151B18` |
| `admin-dark-surface` | `#202923` |
| `admin-dark-sidebar` | `#111714` |
| `admin-dark-ink` | `#F4F5F2` |
| `admin-dark-muted` | `#AAB3AC` |
| `admin-dark-border` | `#344139` |
| `admin-dark-primary` | `#9BB7A2` |

Dark mode must preserve contrast and status meaning. Do not simply invert colours.

### 8.2 Admin application shell

**Desktop:**
- Fixed left sidebar width 256 px; collapsed width 80 px.
- Header height 72 px with breadcrumb, global search, notifications, theme toggle, and admin avatar menu.
- Main content max width flexible; 28–32 px padding.
- Sidebar groups: Overview; Appointments; Clinic Content (Treatments, Packages, Pages, Theme, Media, Journal); Patients; Reviews; Reports; Settings.
- Active nav item uses sage-soft fill and a 3 px sage left marker.

**Mobile:**
- Sidebar becomes off-canvas drawer; top bar shows menu + page title + avatar.
- Tables become stacked cards or horizontally scrollable only when necessary; preserve labels.
- Calendar defaults to agenda/list on narrow screens; month grid remains available as an alternate view.

### 8.3 Dashboard UI components

- KPI card: label, animated count, optional period delta only when actual analytics exist, small line icon.
- Chart card: header/filter, legend, tooltip, loading skeleton, no-data state.
- Data table: search, filters, sortable headings, pagination, row actions, empty state.
- Side panel: appointment or patient preview without losing list context.
- Form page: grouped sections, sticky save bar, dirty-state warning.
- Toast notifications, confirmation dialogs, skeleton loaders, inline validation.
- Charts use clean axes, quiet gridlines, sage primary series, champagne comparison series; no 3D, no unnecessary gradients.

### 8.4 Admin animations

- Sidebar expand/collapse: width 240 ms ease-out; labels fade 120 ms.
- Tabs: underline/active surface transition 180 ms.
- KPI counters: count up once when first visible, 700 ms maximum; use actual values only.
- Chart entry: path draw/fade 500 ms; respect reduced motion.
- Table row hover: background tint 120 ms; no row bounce.
- Drawer: x 100%→0 over 280 ms.
- Skeleton shimmer: 1.5 s linear, subtle, disabled under reduced-motion.
- Toast: fade + y -8→0 over 180 ms.

### 8.5 Admin permissions and privacy cues

- Default initial role: `Owner Admin` with full access, subject to actual authentication setup.
- Staff/clinician accounts and permissions are configurable; do not assume that all staff should access patient records.
- Patient digital records require explicit authorized access. Show a lock indicator and patient privacy notice.
- Destructive actions (delete patient note, delete appointment, remove media, delete treatment) require confirmation and clearly describe the effect.
- Show “Last updated” only when real metadata exists.
- Do not expose patient records, phone numbers, or private notes in analytics charts or public screens.

---

## 9. Admin Screen Specifications

### 18 — Admin Sign-In (`/admin/login`)

- Centered login panel on ivory/white surface; brand wordmark top.
- Fields: email, password; show/hide password; remember-session only if supported by auth policy.
- CTA: “Sign in”. Forgot password link opens recovery flow if configured (recovery state can be a modal within this screen).
- Error state: generic safe message; do not reveal whether an email exists.
- Optional side panel on desktop with calm clinic photo placeholder; hidden on mobile.
- No public sign-up button.

### 19 — Admin Dashboard Overview (`/admin`)

- KPI cards: Total Appointment Requests, Pending, Confirmed, New Patients, Popular Treatments. Revenue card only if clinic manually records revenue; label “Recorded Revenue” and show no data when not configured. Do not invent numbers.
- Main chart: appointments by day/week/month; filters Today / 7 days / 30 days / Custom.
- Secondary area: appointment status distribution and popular treatment list.
- Right rail or lower section: upcoming appointments, pending requests needing action, recent inquiries.
- Quick actions: Add Treatment, Manage Appointments, Publish Article.
- Empty state for new installation: onboarding checklist, not fake activity.

**ASCII wireframe — admin dashboard:**

```text
┌───────────────┬─────────────────────────────────────────────────────────────┐
│ BRAND         │ Search...                  Notifications   Theme   Profile  │
│               ├─────────────────────────────────────────────────────────────┤
│ Overview      │ Dashboard Overview                                          │
│ Appointments  │                                                             │
│ Treatments    │ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────────┐   │
│ Packages      │ │ Requests │ │ Pending  │ │Confirmed │ │ New Patients │   │
│ Pages & Theme │ └──────────┘ └──────────┘ └──────────┘ └───────────────┘   │
│ Staff         │                                                             │
│ Patients      │ ┌──────────────────────────────────┐ ┌──────────────────┐ │
│ Reviews       │ │ Appointments over time           │ │ Status breakdown │ │
│ Media         │ │                                  │ │                  │ │
│ Journal       │ └──────────────────────────────────┘ └──────────────────┘ │
│ Analytics     │                                                             │
│ Settings      │ ┌──────────────────────────────────┐ ┌──────────────────┐ │
│               │ │ Upcoming appointments            │ │ Needs attention  │ │
│               │ └──────────────────────────────────┘ └──────────────────┘ │
└───────────────┴─────────────────────────────────────────────────────────────┘
```

### 20 — Appointment Calendar (`/admin/appointments`)

- Header title, date range, “New appointment” action (admin-created only if allowed).
- Views: Month, Week, Day, Agenda. Mobile defaults to Agenda.
- Filters: status, treatment, provider, date.
- Calendar event chips include time, patient initials/name (private admin only), treatment and status.
- Drag/drop rescheduling can be visually represented, but must require a confirmation dialog and validate availability when implemented.
- Right panel shows selected appointment preview with Open Details action.
- Status colours always paired with labels/icons.
- Empty state and no-results filter state.

### 21 — Appointment Detail & Actions (`/admin/appointments/:id`)

- Appointment header with reference ID, status badge, created time if known.
- Patient contact block, selected service, clinician, requested date/time, patient note.
- Status actions: Confirm, Mark Completed, Cancel, Reschedule. Each action opens a small confirmation/required-reason dialog where appropriate.
- One-click WhatsApp action opens a prefilled message draft; do not silently send messages. Email action opens configured email client or a preview.
- Timeline/activity area shows real status history only.
- Link to patient record only for authorized users.
- Do not show payment card or online payment controls.

### 22 — Treatments Manager (`/admin/treatments`)

- Table/list with name, category, publish status, price state, updated date.
- Search; filters by category and status; sort.
- Actions: Add Treatment, Edit, Preview, Publish/Unpublish, Delete (confirm).
- Show price as “Not set” when absent; never infer.
- Bulk actions only for safe operations (publish/unpublish); destructive bulk delete excluded by default.
- Mobile cards show primary fields and overflow action menu.

### 23 — Treatment Editor (`/admin/treatments/new`)

- Form sections: Basic Information; Category & Concern Tags; Public Description; Procedure Details (clinician-review status); Duration; Pricing; Media; FAQs; SEO; Publication.
- Fields: title, slug, category, short description, full content, linked concerns, image upload, optional duration, optional price/currency, optional package link, preparation, aftercare, suitability, risks/FAQs, SEO title/description.
- Rich text fields support headings, lists, links, and clinician-review marker.
- Publish status: Draft / Needs clinician review / Published.
- Sticky bottom save bar: Save Draft, Preview, Publish (Publish only when required approval state met).
- Unsaved changes warning.

### 24 — Packages Manager (`/admin/packages`)

- Empty state as default until clinic defines packages.
- Add/Edit package fields: name, included treatments, duration/visits, optional published price, optional discount, expiry/validity if applicable, active status, description.
- Display warning that package terms must be confirmed by clinic before publication.
- Public packages must not show unless explicitly published.
- No checkout or payment capture. CTA in public context remains appointment enquiry.

### 25 — Page & Section Customizer (`/admin/content/pages`)

- Left page tree: Home, About, Treatments, Results, Journal, Contact, FAQ.
- Main canvas/editor shows selected page sections in order.
- Each section card: section name, visible toggle, drag handle, Edit action, preview thumbnail.
- Hero editor: headline, subheading, CTA label/link, hero image selection.
- Featured section editor: title, selected items, display count.
- Show desktop/mobile preview tabs and “Preview changes” action.
- Unsaved state and Publish Changes button.
- Prevent toggling essential legal/privacy elements off; require warning for hiding core contact/booking pathways.
- Use representative editable placeholders, clearly not live data.

### 26 — Theme & Brand Settings (`/admin/content/theme`)

- Brand colour swatches connected to named design tokens; show HEX values and contrast preview.
- Typography selection limited to approved pairs: Cormorant Garamond + Plus Jakarta Sans (default); optionally Playfair Display + DM Sans as an alternate preview, not active by default.
- Logo upload slots: light/background, dark/background, favicon. Until real assets arrive, show temporary wordmark.
- Button/card radius and section background presets can be adjusted within a constrained design system.
- Live website preview with desktop/mobile toggle.
- Actions: Save Draft, Publish Theme, Reset to Brand Defaults.
- Add “Changes may affect accessibility; contrast checks required” warning.

### 27 — Doctor & Staff Roster (`/admin/staff`)

- Cards/table for active and inactive bookable team members.
- Dr. Kaynat Imtiaz seeded as the confirmed clinic profile; no invented profile/credential fields populated.
- Show role, public profile visibility, bookable toggle, working pattern summary.
- Actions: Add Staff, Edit Profile, Manage Schedule, Deactivate.
- Empty state for additional staff.
- Private staff contact details visible only to authorized admins.

### 28 — Staff Profile & Schedule Editor (`/admin/staff/:id`)

- Profile fields: name, public title, verified credentials, biography, portrait, active/bookable toggle.
- Schedule editor: weekly availability, start/end time, break periods, off-days, date-specific exceptions, appointment slot duration/buffer.
- Assigned treatments: multi-select from published treatments.
- Public profile preview.
- Do not prefill clinic hours or professional qualifications unless entered by the clinic.
- Save/publish changes with validation for overlapping schedule entries.

### 29 — Patient CRM Directory (`/admin/patients`)

- Private list with patient name, phone, last visit, visit count, and record status; do not expose sensitive notes in the table.
- Search by name/phone; filters by date and active status.
- Add patient manually, open record, export only if permission allows.
- Mask phone numbers in compact views when practical.
- Clear privacy label: “Confidential clinic data — authorized access only.”
- Empty state for new clinic deployment.

### 30 — Patient Digital Record (`/admin/patients/:id`)

- Header with patient name, contact details, privacy lock indicator, and last updated timestamp only if available.
- Tabs: Overview, Visit History, Skin/Hair Notes, Treatments, Attachments, Aftercare.
- Overview: contact details, consent flags, preferred contact channel.
- Notes: clinician-entered skin type/concern notes and history; show author and timestamp where recorded.
- Past treatments: structured list with date, treatment, clinician, notes.
- Attachments: upload/view prescription and aftercare files; allowed formats and size limits should be configured; show upload date and uploader.
- Do not generate or prescribe medical content. This module stores clinic-provided notes/documents; it is not an automated diagnosis tool.
- Upload and view controls must enforce role permissions. Show audit-conscious access notice.
- Mobile uses stacked tabs/dropdown and full-width attachment cards.

### 31 — Reviews Moderation (`/admin/reviews`)

- Tabs: Pending, Approved, Rejected, Featured.
- Review row/card: source, patient display label (consent-aware), text, rating only if supplied, submitted date.
- Actions: Approve, Reject, Feature/Unfeature, Edit display name where consent permits, Delete with confirmation.
- Homepage feature toggle.
- If clinic manually adds a testimonial, label source internally as “Clinic-entered”; do not label it platform-verified.
- Empty states for all tabs.

### 32 — Media Library (`/admin/media`)

- Grid/list toggle; categories: Doctor & Staff, Clinic, Treatment, Results, Journal, Brand Assets, Documents.
- Upload area with drag-and-drop, file picker, progress, cancel, retry.
- Asset detail panel: filename, category, alt text, usage, uploaded date.
- Image crop/focal-point preview for hero and cards.
- Mark patient result images as restricted/consent-required; prevent public selection until consent status is recorded.
- Documents/private patient attachments must not be mixed into public media.
- Empty state and upload failure state.

### 33 — Blog & Education Manager (`/admin/journal`)

- List articles with title, category, status, author, publication date.
- Create/edit article with rich text editor, cover image, slug, excerpt, author, tags, SEO metadata, related treatments.
- Article types: Skin Care, Acne & Scars, Hair Care, Procedures, Ingredients & Products, General Skin Health.
- Add clinician review status; draft content cannot appear publicly.
- Product education entries are informational only; no commerce controls.
- Preview desktop/mobile, Save Draft, Submit for Review, Publish.

### 34 — Analytics Reports (`/admin/analytics`)

- Filters: date range, weekly/monthly, treatment, provider.
- Reports: appointment volume, status conversion, new vs returning patients (only if data supports), popular treatments, contact inquiries.
- Revenue module is **manual-record-only** because online payments are not part of this project. Label as “Recorded clinic revenue”; if no revenue entries exist show “No revenue data recorded”. Do not infer revenue from bookings.
- Export report only for authorized admins; avoid exporting patient-level sensitive information by default.
- Empty state and chart skeletons.

### 35 — Clinic Settings & Access Control (`/admin/settings`)

- Sections: Clinic Profile, Contact Details, Opening Hours, Social Links, Languages, Booking Rules, Notifications, Admin Users & Permissions, Privacy/Retention, System Preferences.
- Editable clinic fields seeded with confirmed values from Section 1.
- Opening hours initially blank/unconfigured. Preview must not show an Open/Closed badge until hours are set.
- Booking controls: booking lead time, slot duration, buffer, max advance booking window; unset until clinic decides.
- Notification preferences: email/WhatsApp contact workflow controls; no auto-send without explicit integration/consent.
- Admin access: invite/deactivate users, assign permission templates. Default `Owner Admin`; restricted roles must be explicit.
- Privacy: role-based access to patient records and attachments; configurable retention and consent text. Do not create legal guarantees.
- Save settings with audit-friendly success message.

---

## 10. ASCII Layout Reference — Global Shells

### Public desktop shell

```text
┌────────────────────────────────────────────────────────────────────────────┐
│  Dr. Kaynat  | Home | Treatments | About | Results | Journal | Contact [Book]│
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│                     PAGE CONTENT — 1240px MAX                              │
│                                                                            │
├────────────────────────────────────────────────────────────────────────────┤
│ Brand statement     Explore links    Care topics     Contact & socials      │
│ Address / phone / email / Privacy / Terms / Booking Policy                 │
└────────────────────────────────────────────────────────────────────────────┘
```

### Public mobile shell

```text
┌──────────────────────────────┐
│ Dr. Kaynat               [≡] │
├──────────────────────────────┤
│                              │
│       PAGE CONTENT           │
│       single column          │
│                              │
├──────────────────────────────┤
│ [     Book Consultation    ] │  fixed only when useful; safe-area aware
└──────────────────────────────┘
```

### Admin mobile shell

```text
┌──────────────────────────────┐
│ [≡] Appointments       [User]│
├──────────────────────────────┤
│ Search / filters             │
│                              │
│ Appointment card             │
│ Appointment card             │
│ Appointment card             │
│                              │
└──────────────────────────────┘
```

---

## 11. Batch-wise Google Stitch Prompts

### Instructions for using the batches

1. Generate **Batch 1** first, then Batch 2, and continue in numerical order through Batch 7.
2. In each batch, create each screen in **Desktop and Mobile** variants. There are 5 screens × 2 viewport variants per batch.
3. Keep the same project/theme in Stitch where possible. Do not create a fresh design language between batches.
4. Reuse the same header, footer, buttons, type scale, card styles, form controls, admin shell and icon language.
5. Keep the screen names exact. Name the desktop and mobile frames clearly, for example `01_Home_Page_Desktop` and `01_Home_Page_Mobile`.
6. If Stitch has a device/frame selector, use a desktop web viewport around 1440 px and a mobile viewport around 390 px. Also verify a 360 px narrow mobile layout. If the current Stitch workflow uses a different method, keep the output frame dimensions explicit in the prompt.
7. Do not export a final ZIP until all 35 screens have desktop and mobile variants and the consistency review is complete.

### GLOBAL DESIGN BLOCK — include this block in every batch

```text
PROJECT: Dr. Kaynat Skin & Laser Clinic — Luxury Clinical Minimalist.
Create premium, calm, editorial dermatology-clinic UI. The visual language is high-end dermatology meets serene spa luxury: clean, breathable, trustworthy, modern, warm and understated.

EXACT BRAND TOKENS:
- Background: #FAF8F5 (warm alabaster / soft ivory)
- Main surface: #FFFFFF
- Frosted surface: rgba(255,255,255,0.75), backdrop blur 16px
- Primary accent: #2C4C3B (deep botanical sage)
- Primary hover: #20392D
- Soft sage: #EAF0EA
- Champagne: #C8A97E
- Rare gold highlight: #D4AF37
- Primary text: #1E2421
- Muted text: #6B706E
- Border: #E7E1D8
- Warm surface: #F2EEE8
- Success: #397452; Warning: #A86F24; Danger: #B44C46; Info: #527889

TYPOGRAPHY:
- Headings: Cormorant Garamond 400/500/600, editorial serif.
- Body/UI: Plus Jakarta Sans 400/500/600/700.
- Desktop H1 68/72, H2 52/58, H3 40/46; mobile H1 42/46, H2 36/42, H3 30/36.
- Body 16/26 desktop; 15/24 mobile. Labels 13/18 600. Buttons 14/20 600.
- Headings use slightly negative tracking; body text remains highly readable.

LAYOUT:
- Content max 1240px (wide max 1360px), 12-column desktop grid, 24px gutter.
- Tablet 32px side margins; mobile 20px side margins and 12–16px gutter.
- Desktop section spacing 112–128px; mobile 56–72px.
- Card radius 24px; panels 28px; inputs 12px; pill buttons 999px.
- Borders 1px #E7E1D8; shadows soft and low contrast.

COMPONENTS:
- Sticky glass header: 84px desktop / 68px mobile, rgba(255,255,255,.75), blur 16px, thin bottom border.
- Primary CTA: sage fill, white text, pill shape, 48–52px height.
- Secondary CTA: ivory/transparent fill, sage border and text.
- Cards: white, subtle border, 24px radius, restrained shadow.
- Forms: 52px desktop / 50px mobile controls, labels above inputs, visible focus ring.
- Use one consistent fine-line SVG icon family; no emoji icons.

MOTION:
- Page enter: opacity 0→1, y 18→0, blur 4px→0, 0.5s cubic-bezier(.22,1,.36,1).
- Scroll reveal: opacity 0→1, y 30→0, 0.65s, stagger 0.08s.
- Button hover scale 1.03 (mouse only); pressed 0.98.
- Image hover scale 1.05 over 0.7s inside 24px rounded crop.
- Accordion height 0.24s; modal fade/scale 0.22s; drawer slide 0.28s.
- Respect prefers-reduced-motion. No excessive parallax or forced cursor effects.

RESPONSIVE:
- Every screen needs a desktop version (~1440px viewport) and a mobile version (~390px; also remain usable at 360px).
- Desktop may use split layouts and side panels; mobile must become a deliberate single-column hierarchy, not a squeezed desktop canvas.
- Use 44px minimum touch targets, safe-area-aware fixed CTAs, accessible contrast and visible keyboard focus.

BRAND CONTENT:
- Dr. Kaynat Imtiaz; supplied description: Dermatology, Aesthetic Physician; 5 years of experience.
- Clinic: Hospital Road, near Bilal Dental Clinic, Sadiqabad, Pakistan.
- Phone/WhatsApp: 03086283066. Email: klineliv78@gmail.com.
- Languages: English and Urdu.
- No logo supplied: use an editable temporary text wordmark “Dr. Kaynat” with “SKIN & LASER CLINIC”; do not fabricate a final emblem.
- No doctor photo, clinic images, patient results, testimonials, operating hours, prices, degrees or device claims supplied: use clearly labelled placeholders or empty states; never present invented information as fact.
- Public appointment is a REQUEST and remains Pending until clinic confirmation. No online payment or e-commerce checkout.
- Skin-care product content is educational only, not a shop.

Keep the same visual language, type, spacing, button/card shapes and header/footer across all screens and batches. Do not use lorem ipsum. Use the screen-specific content below.
```

---

### BATCH 1 — Screens 01–05

**Screens:** Home Page, Treatments Catalog, Treatment Detail, Skin Concern Finder, About & Clinic Tour.

**Copy-paste prompt for Stitch:**

```text
Create these five screens for Dr. Kaynat Skin & Laser Clinic. Generate desktop (~1440px) and mobile (~390px) variants for EVERY screen. Use the GLOBAL DESIGN BLOCK exactly; do not change the palette or typography.

01 — HOME PAGE (`/`)
Desktop: sticky glass navigation; split editorial hero with left eyebrow “SKIN • LASER • AESTHETIC CARE”, headline “Thoughtful care for healthier-looking skin.”, concise Sadiqabad clinic intro, primary “Book a Consultation” and secondary “Explore Treatments” CTAs. Right side large warm, natural clinic/dermatology image placeholder labelled for later replacement, plus a small floating glass statistic card “5 years’ experience”. Add location trust strip. Add visual Skin Concern Finder tiles (Acne, Acne Scars, Visible Pores, Dark Circles, Hair Loss, Pigmentation), featured treatment bento grid, Dr. Kaynat spotlight, optional results/reviews preview states, latest journal cards, final CTA and multi-column footer. No fake review counts, prices or results. Mobile: stack hero text then image; full-width CTAs; concern tiles as 2-column grid/horizontal chips; one-column cards; compact footer; floating booking CTA only after hero.

02 — TREATMENTS CATALOG (`/treatments`)
Page heading “Explore Treatments & Care”, brief suitability note, search input, category tabs All / Skin / Laser / Hair / Aesthetic, concern filters, responsive treatment cards with image placeholder, title, category, editable summary, optional duration and optional published price (omit when not set), “View details” CTA. Desktop 3-column grid with filter rail; mobile one-column cards and filter bottom sheet. Include loading skeleton, no-results state and reset filters.

03 — TREATMENT DETAIL (`/treatments/:slug`)
Breadcrumb, treatment title, category label, short clinician-approved description placeholder, editorial image, booking CTA. Optional metadata row (duration, price, suitability) only when configured. Sections: Overview, Who may be suitable, What to expect, Preparation, Aftercare, FAQs, Related Treatments. Desktop sticky booking card; mobile bottom CTA. Smooth accessible FAQ accordion. Clearly avoid invented procedure/device/medical claims.

04 — SKIN CONCERN FINDER (`/concerns`)
Headline “Start with what you would like help with.” Visual selectable cards for Acne, Acne Scars, Visible Pores, Dark Circles, Hair Loss, Pigmentation, Hydration, Anti-aging concerns. Hydration and anti-aging are concern filters only; do not imply a matching clinic service unless published. Selected cards show a clear sage state; result list filters to published linked treatments. If none match, show “A consultation can help clarify suitable options” with booking CTA. Include reset filters and mobile 2-column card layout.

05 — ABOUT & CLINIC TOUR (`/about`)
Editorial profile for Dr. Kaynat Imtiaz with photo placeholder; show supplied description “Dermatology, Aesthetic Physician” and “5 years’ experience”. Do not add degree/certification claims. Include editable clinic story, clinic interior image gallery placeholders, optional facilities/technology cards only when real information exists, optional milestones hidden until provided, and booking/contact CTA. Video modal CTA only if a real video exists; otherwise omit.

Navigation: header links connect to the listed routes; treatment cards open Treatment Detail; concern cards open Concern Finder with selected concern; doctor CTA opens About; all booking CTAs open `/book/treatment`. Use consistent global footer.
```

### BATCH 2 — Screens 06–10

**Screens:** Results Gallery, Reviews & Testimonials, Skin & Hair Journal, Journal Article Detail, Skin Care Product Education Library.

**Copy-paste prompt for Stitch:**

```text
Create these five screens for Dr. Kaynat Skin & Laser Clinic. Generate desktop (~1440px) and mobile (~390px) variants for EVERY screen. Apply the exact GLOBAL DESIGN BLOCK: same ivory/sage/champagne palette, Cormorant Garamond + Plus Jakarta Sans, 24px cards, glass header and restrained motion. Match Batch 1; do not create a new design style.

06 — RESULTS GALLERY (`/results`)
Editorial hero “Treatment Results & Patient Stories”, short note that outcomes vary. Add category tabs and elegant before/after comparison cards with draggable split slider, Before/After labels and keyboard-friendly handle. Use neutral grey placeholders explicitly labelled “Approved patient image required”; do not invent patient transformations. Add patient permission/consent note. If no approved results, design a polished empty state with consultation CTA. Mobile: stack comparison cards; make drag handle touch-friendly.

07 — REVIEWS & TESTIMONIALS (`/reviews`)
Hero “Experiences Shared by Patients”. Use only admin-approved review entries. Design cards with consent-aware display name (or “Clinic patient”), quote and rating only if supplied. Do not invent stars, counts, badges or platform verification. Add optional social review links only as supplied. Create a refined no-reviews-yet state. No public review submission form in this first version.

08 — SKIN & HAIR JOURNAL (`/journal`)
Editorial journal landing page with featured article, search, category filters (Skin Care, Acne & Scars, Hair Care, Procedures, Ingredients & Products, General Skin Health), responsive article grid, image, category, title, excerpt, published date/reading time only when configured. No lorem ipsum. Add educational disclaimer in footer and useful empty state.

09 — JOURNAL ARTICLE DETAIL (`/journal/:slug`)
Readable article layout, breadcrumb, category, title, intro, author/date only if supplied, 16:9 hero image, 760px maximum reading column, heading hierarchy, optional table of contents, rich-content placeholders, related articles, consultation CTA. Mobile table of contents collapses. Add note that educational material is not an individual diagnosis.

10 — SKIN CARE PRODUCT EDUCATION LIBRARY (`/skin-care-library`)
This is an EDUCATIONAL LIBRARY, NOT an online shop. Create searchable/filterable learning cards for skin-care product types and ingredients, category/concern tags, product or ingredient image placeholder, verified name only when supplied, educational purpose and “Read guide” action. No cart, prices, stock, checkout, shipping or payment controls. Do not claim product efficacy without approved content. Add a calm empty state.

Interactions: filters update results; article cards navigate to detail; before/after slider supports drag and keyboard; all screens include the same global header/footer and mobile adaptations.
```

### BATCH 3 — Screens 11–15

**Screens:** Contact & Location, FAQ & Patient Policies, Booking Step 1, Booking Step 2, Booking Step 3.

**Copy-paste prompt for Stitch:**

```text
Create these five screens for Dr. Kaynat Skin & Laser Clinic. Generate desktop (~1440px) and mobile (~390px) variants. Use the same GLOBAL DESIGN BLOCK and preserve all shared components from Batches 1–2.

11 — CONTACT & LOCATION (`/contact`)
Page heading “Get in Touch”. Show phone 03086283066, email klineliv78@gmail.com, address Hospital Road, near Bilal Dental Clinic, Sadiqabad, Pakistan. WhatsApp CTA uses the clinic WhatsApp contact; show Instagram, Facebook and YouTube links. Add a map/embed placeholder based on the supplied address, not invented coordinates. Contact form fields: name, phone, optional email, subject, message, privacy consent. Opening-hours card must say “Contact the clinic for current hours” until actual hours are provided; do not show Open/Closed. Desktop split contact form and details/map; mobile contact CTA first, then form, map and address.

12 — FAQ & PATIENT POLICIES (`/faq`)
Grouped accessible accordion: Appointments, Treatments, Preparation & Aftercare, Payments, Privacy. Use safe placeholder copy for unconfirmed policies: “Please contact the clinic for details.” State no online payment is currently available; do not invent deposits, cancellations or refund rules. Include editable Appointment Request Policy, Cancellation/Rescheduling Policy, Privacy Policy, Terms & Conditions links/sections. Search FAQs if space allows.

13 — BOOKING STEP 1: SELECT TREATMENT (`/book/treatment`)
Minimal distraction-free booking shell with temporary wordmark, stepper 1/4, title “Choose a treatment”, active published service cards grouped by category, search, optional duration and published price only when configured. Selection has clear sage border/check; Continue disabled until selection. Back to treatments link. Mobile one-column cards and fixed safe-area-aware Continue button.

14 — BOOKING STEP 2: CHOOSE SPECIALIST (`/book/specialist`)
Stepper 2/4. Show only active bookable clinician profiles. Based on confirmed information, Dr. Kaynat Imtiaz is the only known provider; design one preselected profile card with temporary portrait placeholder, supplied professional description and 5 years’ experience. Do not invent other doctors/staff. If more active staff are later added, the card pattern can repeat. Continue and Back actions.

15 — BOOKING STEP 3: DATE & TIME (`/book/schedule`)
Stepper 3/4. Calendar month view with date selection and time-slot chips; disabled past days and unavailable slots. Important: visual design may use neutral placeholder/skeleton slots only. Do not indicate actual availability until connected to admin-configured working hours and bookings. If hours/slots are not configured, show “Online time slots are not available yet. Please contact the clinic on WhatsApp.” with WhatsApp CTA. Mobile calendar and slots must be touch-friendly.

Booking flow must feel calm, secure and linear. No checkout, no payment, no account creation. Header is simplified, and all step screens share the same width, progress indicator, summary language and button placement.
```

### BATCH 4 — Screens 16–20

**Screens:** Booking Step 4, Booking Request Received, Admin Sign-In, Admin Dashboard Overview, Appointment Calendar.

**Copy-paste prompt for Stitch:**

```text
Create these five screens for Dr. Kaynat Skin & Laser Clinic. Generate desktop (~1440px) and mobile (~390px) variants. Public booking and private admin are distinct shells. Use the GLOBAL DESIGN BLOCK for brand consistency; admin may use the admin-specific palettes below.

ADMIN LIGHT TOKENS: bg #F5F6F4, surface #FFFFFF, sidebar #20392D, ink #202722, muted #727B75, border #E4E8E3, primary #2C4C3B. ADMIN DARK TOKENS: bg #151B18, surface #202923, sidebar #111714, ink #F4F5F2, muted #AAB3AC, border #344139, primary #9BB7A2. Include light/dark toggle.

16 — BOOKING STEP 4: PATIENT DETAILS (`/book/details`)
Stepper 4/4, heading “Your details”. Show selected treatment, clinician and date/time summary. Form fields: full name (required), phone (required), email optional, concern/message optional, preferred contact method (WhatsApp or phone; email only if entered), consent checkbox for appointment contact and Privacy Policy. CTA “Send Appointment Request”. State clearly that this is a request pending clinic confirmation. Inline validation, loading state and duplicate-submit prevention. Never collect payment or national ID.

17 — BOOKING REQUEST RECEIVED (`/book/confirmation`)
Elegant success panel with check icon, title “Your request has been received”, status badge “Pending confirmation”, appointment summary and unique reference only when generated by backend (otherwise labelled placeholder). Add WhatsApp contact CTA and Back to Home. Do not say appointment confirmed.

18 — ADMIN SIGN-IN (`/admin/login`)
Separate secure admin experience. Centered card with wordmark, email, password, show/hide, Sign In, optional recovery modal/link. No public sign-up. Safe generic error state. Desktop can show calm clinic-photo placeholder alongside panel; mobile uses compact full-screen login card. Include light/dark-ready surfaces.

19 — ADMIN DASHBOARD OVERVIEW (`/admin`)
SaaS layout: 256px sidebar, 72px topbar, breadcrumb/search/notifications/theme/avatar. KPI cards: Total Appointment Requests, Pending, Confirmed, New Patients, Popular Treatments; Recorded Revenue only if manually entered and configured. Main appointments-over-time chart with Today/7 days/30 days/Custom; status distribution; popular treatments; upcoming appointments; requests needing attention. Quick actions Add Treatment, Manage Appointments, Publish Article. New-install empty state must not contain fake metrics or bookings. Mobile collapsible sidebar and stacked KPI/chart cards.

20 — APPOINTMENT CALENDAR (`/admin/appointments`)
Calendar workspace with Month/Week/Day/Agenda switch; mobile defaults to Agenda. Filters status/treatment/provider/date. Calendar events show patient label (admin only), time, treatment and text status. Selected event opens a right preview panel. Show drag/drop rescheduling affordance but include confirmation/availability validation states. Month calendar should not be squeezed on mobile; use agenda cards. Include no-appointments and no-filter-results states.

Admin interactions: sidebar collapse, theme switch, hover states, toast feedback, charts with restrained animation and skeleton loaders. Patient details stay private.
```

### BATCH 5 — Screens 21–25

**Screens:** Appointment Detail & Actions, Treatments Manager, Treatment Editor, Packages Manager, Page & Section Customizer.

**Copy-paste prompt for Stitch:**

```text
Create these five authenticated admin screens for Dr. Kaynat Skin & Laser Clinic. Generate desktop (~1440px) and mobile (~390px) versions. Reuse the exact admin sidebar/topbar, light/dark theme and design tokens from Batch 4. Keep a calm SaaS layout, clear forms and privacy-safe data presentation.

21 — APPOINTMENT DETAIL & ACTIONS (`/admin/appointments/:id`)
Header with reference ID and status badge. Sections for patient contact, selected treatment, assigned clinician, requested date/time, optional patient note, created date if available, status/activity timeline if real history exists. Actions Confirm, Mark Completed, Cancel, Reschedule; each uses a confirmation dialog and reason where appropriate. WhatsApp action opens a prefilled message draft but does not silently send. Email opens preview/client. Link to patient record only for authorized role. No payment controls.

22 — TREATMENTS MANAGER (`/admin/treatments`)
Searchable table with treatment name, category, publish status, price state, updated date if available. Category/status filters, sorting, pagination, mobile card layout. Actions Add Treatment, Edit, Preview, Publish/Unpublish, Delete with confirmation. Display “Not set” for missing price; never invent amounts. Include empty state and no-results state.

23 — TREATMENT EDITOR (`/admin/treatments/new`)
Structured editor sections: Basic Information; Category & Concern Tags; Public Description; Procedure Details; Duration; Pricing; Media; FAQs; Preparation & Aftercare; SEO; Publication. Fields for title, slug, category, short/full description, linked concerns, image, optional duration/price, suitability/risks/aftercare, FAQs, SEO title/description. Status Draft / Needs clinician review / Published. Sticky bottom Save Draft, Preview, Publish. Unsaved changes warning. Clearly show that clinical copy needs clinician approval.

24 — PACKAGES MANAGER (`/admin/packages`)
Packages list and a designed empty state for a clinic that has not configured packages. Add/edit package form fields: name, included treatments, duration/visits, optional price/discount, validity if applicable, description, active/published toggle. Show a note that package details and terms must be confirmed before publication. No checkout or payment UI.

25 — PAGE & SECTION CUSTOMIZER (`/admin/content/pages`)
Left page tree Home/About/Treatments/Results/Journal/Contact/FAQ. Center editable section list with drag handles, visibility toggles, preview thumbnail and Edit action. Hero editor controls headline, subheading, CTA label/link and banner image. Featured treatment section selects published items. Add desktop/mobile preview. Save Draft and Publish Changes. Protect key booking/contact/legal sections with warning before hiding. Do not make the admin interface look like a generic website-builder clone; keep it simple and premium.

All table/form screens need skeleton, no-data, validation-error, saved-success and confirmation-dialog states. Use realistic field labels but no fake patient names, appointment records or prices.
```

### BATCH 6 — Screens 26–30

**Screens:** Theme & Brand Settings, Doctor & Staff Roster, Staff Profile & Schedule Editor, Patient CRM Directory, Patient Digital Record.

**Copy-paste prompt for Stitch:**

```text
Create these five authenticated admin screens for Dr. Kaynat Skin & Laser Clinic. Generate desktop (~1440px) and mobile (~390px) variants. Continue the same admin shell from previous batches, support light/dark mode, preserve exact spacing and table/form styles.

26 — THEME & BRAND SETTINGS (`/admin/content/theme`)
Show named colour tokens and HEX values for ivory #FAF8F5, sage #2C4C3B, champagne #C8A97E, ink #1E2421, muted #6B706E, border #E7E1D8. Typography pairing default Cormorant Garamond + Plus Jakarta Sans; alternate preview Playfair Display + DM Sans only. Logo upload slots for light/dark/fav icon; until supplied, use editable temporary text wordmark. Provide constrained radius/section presets, desktop/mobile live preview, Save Draft, Publish Theme, Reset Defaults and accessible contrast warning.

27 — DOCTOR & STAFF ROSTER (`/admin/staff`)
Manage active/inactive team profiles and bookable status. Dr. Kaynat Imtiaz appears as the known profile with only confirmed professional description and experience. Do not fabricate degree, licences or additional staff. Cards/table show name, public role, profile visibility, bookable toggle, schedule summary. Actions Add Staff, Edit Profile, Manage Schedule, Deactivate. Empty state for additional clinicians.

28 — STAFF PROFILE & SCHEDULE EDITOR (`/admin/staff/:id`)
Form fields name, public title, verified credentials, bio, portrait, active/bookable state. Weekly schedule grid, breaks, off-days, date-specific exceptions, slot duration/buffer, assigned published treatments. Show public profile preview. Do not prefill opening hours or qualifications. Validate overlapping availability. Sticky save action.

29 — PATIENT CRM DIRECTORY (`/admin/patients`)
Confidential admin-only list with patient name, phone, last visit, visit count, record status. Search name/phone, filters, authorized Add Patient, Open Record and permission-gated export. Do not show medical notes in the table. Mask phone in compact mobile view where practical. Privacy label “Confidential clinic data — authorized access only.” New-clinic empty state.

30 — PATIENT DIGITAL RECORD (`/admin/patients/:id`)
Sensitive private record. Header has patient identity/contact, privacy lock and metadata only when available. Tabs Overview, Visit History, Skin/Hair Notes, Treatments, Attachments, Aftercare. Show clinician-entered notes with author/time, past-treatment list, and prescription/aftercare file upload/view. No diagnosis generation, no automatic prescribing. Show access/consent notice and role-permission boundary. Attachments are private; design upload progress, unsupported-file error, empty state and preview modal. On mobile use stacked tabs/dropdown and full-width file cards.

Important: never reuse patient-record visuals in public screens. Make privacy cues visually explicit, and never use realistic fake patient names or records as example data.
```

### BATCH 7 — Screens 31–35

**Screens:** Reviews Moderation, Media Library, Blog & Education Manager, Analytics Reports, Clinic Settings & Access Control.

**Copy-paste prompt for Stitch:**

```text
Create the final five authenticated admin screens for Dr. Kaynat Skin & Laser Clinic. Generate desktop (~1440px) and mobile (~390px) variants. Maintain the exact admin shell, sidebar groups, topbar, type, spacing and light/dark support from Batches 4–6.

31 — REVIEWS MODERATION (`/admin/reviews`)
Tabs Pending / Approved / Rejected / Featured. Each review card/row shows source, consent-aware display name, review text, rating only if supplied, date if available. Actions Approve, Reject, Feature/Unfeature, Edit display label where consent permits, Delete with confirmation. Internally distinguish “Clinic-entered” from externally verified; never fabricate verification. Empty states for every tab.

32 — MEDIA LIBRARY (`/admin/media`)
Grid/list view, category filters Doctor & Staff / Clinic / Treatment / Results / Journal / Brand Assets / Documents. Drag-drop upload area, progress/retry, thumbnails, filename/category/alt text/usage details, crop/focal-point preview. Patient-result media must be marked consent-required and cannot be selected for public use until permission is recorded. Private patient attachments must not be mixed with public media. Empty and upload-failure states.

33 — BLOG & EDUCATION MANAGER (`/admin/journal`)
Articles table with title/category/status/author/date. Editor includes rich text, cover media, slug, excerpt, author, tags, SEO metadata and related treatment links. Categories Skin Care, Acne & Scars, Hair Care, Procedures, Ingredients & Products, General Skin Health. Workflow Draft / Needs clinician review / Published. Preview desktop/mobile, Save Draft, Submit for Review, Publish. Product education is informational; no e-commerce controls.

34 — ANALYTICS REPORTS (`/admin/analytics`)
Date-range filters, weekly/monthly view, treatment/provider filters. Charts for appointment volume, status conversion, new/returning patients only when data supports, popular treatments and contact inquiries. Revenue is manual-record-only: label “Recorded clinic revenue”; show “No revenue data recorded” when empty. Do not infer revenue from bookings. Export only authorized aggregate reports by default; no patient-level sensitive data in chart exports. Include no-data and loading states.

35 — CLINIC SETTINGS & ACCESS CONTROL (`/admin/settings`)
Settings navigation: Clinic Profile, Contact Details, Opening Hours, Social Links, Languages, Booking Rules, Notifications, Admin Users & Permissions, Privacy/Retention, System Preferences. Seed only confirmed clinic details: Dr. Kaynat Skin & Laser Clinic; Hospital Road, near Bilal Dental Clinic, Sadiqabad, Pakistan; phone/WhatsApp 03086283066; email klineliv78@gmail.com; social URLs supplied by owner. Opening hours remain unconfigured until entered; no false Open/Closed status. Booking lead time, slot length, buffers and advance window start unset. Notifications are preference/configuration only; no message sends without consent/integration. Default role Owner Admin; staff access is explicitly permissioned, especially patient records. Privacy/retention controls are administrative settings, not legal promises. Save success/error states.

Complete the design system and provide a coherent desktop and mobile version for all five screens. Do not add fake metrics, testimonials, clinic hours, staff, patient records, prices or revenue.
```

---

## 12. Final Stitch Generation and Review Checklist

Before exporting the UI ZIP, verify every item below.

### Screen completeness

- [ ] All 35 screens are present.
- [ ] Each screen has a desktop and mobile variant (70 design views total).
- [ ] Screen names and routes match Section 4 exactly.
- [ ] Booking steps 1–4 and request-received state are all included.
- [ ] Admin screens include dashboard, calendar, appointment detail, treatments, editor, packages, CMS, theme, roster, schedule editor, CRM, patient record, reviews, media, journal, analytics and settings.

### Design consistency

- [ ] Palette uses exact HEX/RGBA values from Section 2.
- [ ] Cormorant Garamond + Plus Jakarta Sans are used consistently.
- [ ] Header/footer, buttons, chips, forms, cards, modals, drawers and status badges are consistent.
- [ ] Desktop content width and spacing feel consistent.
- [ ] Mobile layouts are intentionally redesigned, not squeezed desktop layouts.
- [ ] Admin light and dark modes both have legible contrast.
- [ ] English and Urdu/RTL states are considered for shared components.

### Content accuracy and privacy

- [ ] Doctor is displayed as Dr. Kaynat Imtiaz.
- [ ] Only supplied professional description and 5 years’ experience are shown.
- [ ] No invented degrees, credentials, staff, procedures, devices, clinic hours or prices.
- [ ] No fake patient reviews, ratings, before/after results or clinic milestones.
- [ ] Booking confirmation says “Pending confirmation”, not “Confirmed”.
- [ ] No online payment, cart or checkout is present.
- [ ] Skin-care product area is educational, not a shop.
- [ ] Patient records are admin-only and clearly private.
- [ ] No AI chatbot/diagnosis interface has been added.

### Interactions and states

- [ ] Navigation and CTAs lead to the correct screen/route.
- [ ] All filters, tabs, accordions, sliders and drawers have selected/active/closed states.
- [ ] Forms include validation, loading, success and error states.
- [ ] Empty and no-results states exist for dynamic lists.
- [ ] Appointment status badges include text, not just colour.
- [ ] Drag/drop calendar has a confirmation and mobile alternative.
- [ ] Reduced-motion behavior has been considered.
- [ ] Focus indicators and keyboard interaction are visible.

### Export

- [ ] Use clear frame names such as `01_Home_Page_Desktop` and `01_Home_Page_Mobile`.
- [ ] Export the UI/code ZIP only after all batches are consistent.
- [ ] Keep the approved ZIP unchanged as the UI source of truth for later AI Studio work.
- [ ] The next workflow stage is review of the exported ZIP against this document; do not create the six AI Studio project documents until the Stitch ZIP has been reviewed and approved.

---

## 13. Known Dependencies Before Production

These items do not block the visual design, but they must be collected before public launch or backend finalization:

1. Official logo and brand asset files.
2. Dr. Kaynat’s approved portrait and verified credentials.
3. Clinic interior/facility photographs.
4. Exact treatment/procedure catalogue and clinician-approved descriptions.
5. Clinic opening days and hours, provider schedules, appointment duration and booking rules.
6. Prices/packages and whether prices should be public or enquiry-only.
7. Approved before/after images and written patient consent.
8. Approved patient testimonials and consent to display names/initials.
9. Clinic-approved privacy, terms, cancellation/rescheduling and appointment policies.
10. Final decision on staff roles and which roles may access sensitive patient records.
11. Domain name after purchase.
12. Any real clinic introduction video or approved technology/equipment information.

**End of Blueprint.**

**Next workflow stage:** Use the seven batch prompts in Google Stitch. After all 70 desktop/mobile design views are generated and exported, upload the Stitch UI/code ZIP for a full screen-completeness, visual-consistency, navigation and code-structure review. The final six AI Studio planning documents are intentionally deferred until that ZIP is reviewed, in accordance with the UI-first workflow.
