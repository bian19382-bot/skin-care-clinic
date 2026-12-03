---
name: "Dr. Kaynat Skin & Laser Clinic"
description: "Luxury Clinical Minimalist design system for Dr. Kaynat Skin & Laser Clinic website and admin panel."
---

# Dr. Kaynat Skin & Laser Clinic — Design System

## Overview

The Dr. Kaynat Skin & Laser Clinic design system embodies **Luxury Clinical Minimalist**: a serene, refined, editorial dermatology practice meeting the quiet warmth of a private spa. Designed for patients in Sadiqabad, Pakistan (in both English LTR and Urdu RTL) and clinic staff managing appointments and patient records, the system balances spacious editorial storytelling on the public site with calm, uncluttered clarity in the admin panel.

- **Public Visual Direction:** Warm alabaster ivory grounds, deep botanical sage accents, restrained champagne highlights, and editorial serif headings paired with crisp geometric sans-serif UI copy.
- **Admin Visual Direction:** Calm SaaS-style workspace with light mode default and full dark mode support, preserving contrast and status clarity.
- **Do's and Don'ts:**
  - **Do** use one consistent outline SVG icon family (Lucide-style inline `<svg>` with 1.5px stroke); never use emoji as UI icons.
  - **Do** mark unverified doctor portraits or clinic photography as "Replace with clinic photo" and before/after areas as "Approved patient image required".
  - **Do** treat all public bookings as **Pending confirmation** appointment requests; never show online payment, checkout, cart, or patient login UI.
  - **Don't** invent prices, clinic hours, degrees, device claims, fake patient names, or fabricated review counts.
  - **Don't** use neon colors, bright pink beauty-salon styling, heavy dark shadows, or crowded multi-CTA cards.

## Colors

The public palette pairs warm alabaster ivory (`#FAF8F5`) and crisp white (`#FFFFFF`) surfaces with deep botanical sage (`#2C4C3B`) for primary actions, champagne (`#C8A97E`) for fine decorative rules, and charcoal ink (`#1E2421`) for high-contrast readability.

```yaml
colors:
  clinic-ivory: "#FAF8F5"
  on-clinic-ivory: "#1E2421"
  clinic-white: "#FFFFFF"
  on-clinic-white: "#1E2421"
  clinic-sage: "#2C4C3B"
  on-clinic-sage: "#FFFFFF"
  clinic-sage-hover: "#20392D"
  clinic-sage-soft: "#EAF0EA"
  on-clinic-sage-soft: "#1E2421"
  clinic-champagne: "#C8A97E"
  clinic-gold-highlight: "#D4AF37"
  clinic-ink: "#1E2421"
  clinic-muted: "#6B706E"
  clinic-border: "#E7E1D8"
  clinic-surface-warm: "#F2EEE8"
  on-clinic-surface-warm: "#1E2421"
  clinic-blush-soft: "#F3E9E5"
  clinic-success: "#397452"
  clinic-warning: "#A86F24"
  clinic-danger: "#B44C46"
  clinic-info: "#527889"
  admin-bg: "#F5F6F4"
  admin-surface: "#FFFFFF"
  admin-sidebar: "#20392D"
  admin-ink: "#202722"
  admin-muted: "#727B75"
  admin-border: "#E4E8E3"
  admin-primary: "#2C4C3B"
  admin-hover: "#EAF0EA"
  admin-dark-bg: "#151B18"
  admin-dark-surface: "#202923"
  admin-dark-sidebar: "#111714"
  admin-dark-ink: "#F4F5F2"
  admin-dark-muted: "#AAB3AC"
  admin-dark-border: "#344139"
  admin-dark-primary: "#9BB7A2"
```

## Typography

**Cormorant Garamond** (400, 500, 600) is reserved sparingly for editorial display headings (`H1`–`H3`), while **Plus Jakarta Sans** (400, 500, 600, 700) powers all subheadings, navigation, forms, buttons, labels, and admin data tables. Use inline Lucide-style outline `<svg>` icons across all screens; do not load icon fonts or use emojis.

```yaml
typography:
  display-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 68px
    fontWeight: 500
    lineHeight: 72px
    letterSpacing: -2.4px
  display-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -1px
  headline-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 52px
    fontWeight: 500
    lineHeight: 58px
    letterSpacing: -1.3px
  headline-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.8px
  headline-md:
    fontFamily: "Cormorant Garamond"
    fontSize: 40px
    fontWeight: 500
    lineHeight: 46px
    letterSpacing: -0.8px
  headline-md-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 30px
    fontWeight: 500
    lineHeight: 36px
    letterSpacing: -0.6px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.56px
  title-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.22px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.22px
  title-md-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.14px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.12px
  eyebrow:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 1.6px
```

## Layout & Spacing

Desktop content is constrained to a `1240px` max-width (with wide editorial bands up to `1360px`) on a 12-column grid with `24px` gutters and `48px`–`80px` side margins. Tablet uses an 8-column grid with `32px` margins, and mobile uses a 4-column grid with `20px` margins and `16px` gutters. An 8px base spacing rhythm governs all padding, gaps, and section cadence.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-mobile: 56px
  section-desktop: 112px
  page-margin-mobile: 20px
  page-margin-desktop: 48px
```

## Elevation & Depth

Hierarchy is established primarily through warm tonal layering (`clinic-ivory` → `clinic-surface-warm` → `clinic-white`), `1px` hairline borders (`#E7E1D8`), and soft ambient shadows (`0 8px 28px rgba(31,36,33,0.06)` on default cards, `0 16px 48px rgba(31,36,33,0.08)` on elevated cards). Frosted glass (`rgba(255,255,255,0.75)` with `16px` backdrop blur) is reserved strictly for the sticky navigation bar and the hero floating experience badge.

## Shapes

Generous, calm corner radii soften clinical precision without feeling playful or cartoonish: `8px` for small tags, `12px` for form inputs, `14px` for compact cards, `24px` for main cards and image containers, `28px` for large panels and modals, and `999px` pill geometry for buttons and filter chips.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 14px
  lg: 24px
  xl: 28px
  full: 999px
```

## Motion & Micro-interaction

Motion is restrained, smooth, and accessible. Page entrances glide gently upward (`18px`) with a `500ms` luxury ease-out curve; scroll reveals stagger sibling cards by `80ms`; hoverable cards lift `-4px` while clipped images scale softly to `1.05` over `700ms`. All motion honors `prefers-reduced-motion: reduce` by falling back to `100ms` opacity fades.

```yaml
motion:
  state-change:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
  surface-enter:
    duration: 500ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  image-hover:
    duration: 700ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  drawer-slide:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Reassuring, professional, plain-language, and medically responsible. Use phrases like *"Explore your options"*, *"Request an appointment"*, and *"A consultation helps determine suitability."*
- **Capitalisation:** Sentence case for editorial headlines and body copy; title case for navigation links, treatment names, and primary CTAs (`Book a Consultation`, `Explore Treatments`).
- **Medical & Content Rules:** Never promise guaranteed, permanent, or instant results. Never fabricate prices, hours, degrees, or patient testimonials. All appointment submissions are clearly labelled **Pending confirmation**.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
