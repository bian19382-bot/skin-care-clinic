export interface SiteBannerSlotDefinition {
  key: string;
  storageType: 'top_level' | 'site_banners';
  category: 'Brand & Hero' | 'About Clinic Tour' | 'Page Header Banners' | 'Admin Portal';
  label: string;
  description: string;
  recommendedCategory:
    | 'Doctor & Staff'
    | 'Clinic'
    | 'Treatment'
    | 'Results'
    | 'Journal'
    | 'Brand Assets';
  aspectHint: string;
  routePath: string;
}

export const SITE_BANNER_SLOTS: SiteBannerSlotDefinition[] = [
  {
    key: 'logo_media_id',
    storageType: 'top_level',
    category: 'Brand & Hero',
    label: 'Clinic Brand Logo',
    description: 'Header, mobile navigation drawer, footer, and admin sidebar brand mark.',
    recommendedCategory: 'Brand Assets',
    aspectHint: 'Square or wide transparent PNG / SVG (1:1 or 3:1)',
    routePath: '/',
  },
  {
    key: 'doctor_portrait_media_id',
    storageType: 'top_level',
    category: 'Brand & Hero',
    label: 'Dr. Kaynat Portrait',
    description: 'Doctor Spotlight section on Home, About page profile, and default hero fallback.',
    recommendedCategory: 'Doctor & Staff',
    aspectHint: 'Portrait 4:5 (e.g. 1000 × 1250 px)',
    routePath: '/about',
  },
  {
    key: 'hero_banner_media_id',
    storageType: 'site_banners',
    category: 'Brand & Hero',
    label: 'Home Hero Main Banner',
    description: 'Primary Hero visual across Split, Full-Width Overlay, and Centered Hero layouts.',
    recommendedCategory: 'Clinic',
    aspectHint: 'Landscape or Portrait (1600 × 1000 px)',
    routePath: '/',
  },
  {
    key: 'cta_banner_media_id',
    storageType: 'site_banners',
    category: 'Brand & Hero',
    label: 'Home Final Consultation Banner',
    description: 'Featured photo inside the Final Consultation CTA split or overlay banner.',
    recommendedCategory: 'Clinic',
    aspectHint: 'Landscape 4:3 or 16:9',
    routePath: '/',
  },
  {
    key: 'about_reception_media_id',
    storageType: 'site_banners',
    category: 'About Clinic Tour',
    label: 'About Tour #1 — Reception & Waiting Area',
    description: 'First photo frame inside the Inside the Clinic gallery on the About page.',
    recommendedCategory: 'Clinic',
    aspectHint: 'Landscape 4:3',
    routePath: '/about',
  },
  {
    key: 'about_consultation_media_id',
    storageType: 'site_banners',
    category: 'About Clinic Tour',
    label: 'About Tour #2 — Consultation Room',
    description: 'Second photo frame showing the private dermatology consultation room.',
    recommendedCategory: 'Clinic',
    aspectHint: 'Landscape 4:3',
    routePath: '/about',
  },
  {
    key: 'about_suite_media_id',
    storageType: 'site_banners',
    category: 'About Clinic Tour',
    label: 'About Tour #3 — Treatment & Care Suite',
    description: 'Third photo frame highlighting the clinical procedure & laser suite.',
    recommendedCategory: 'Clinic',
    aspectHint: 'Landscape 4:3',
    routePath: '/about',
  },
  {
    key: 'treatments_banner_media_id',
    storageType: 'site_banners',
    category: 'Page Header Banners',
    label: 'Treatments Catalog Page Banner',
    description: 'Wide clinical header banner displayed on /treatments.',
    recommendedCategory: 'Treatment',
    aspectHint: 'Wide Banner 21:6 (e.g. 1680 × 480 px)',
    routePath: '/treatments',
  },
  {
    key: 'concerns_banner_media_id',
    storageType: 'site_banners',
    category: 'Page Header Banners',
    label: 'Skin & Hair Concerns Page Banner',
    description: 'Wide clinical header banner displayed on /concerns.',
    recommendedCategory: 'Treatment',
    aspectHint: 'Wide Banner 21:6',
    routePath: '/concerns',
  },
  {
    key: 'results_banner_media_id',
    storageType: 'site_banners',
    category: 'Page Header Banners',
    label: 'Results Gallery Page Banner',
    description: 'Wide clinical header banner displayed on /results.',
    recommendedCategory: 'Results',
    aspectHint: 'Wide Banner 21:6',
    routePath: '/results',
  },
  {
    key: 'reviews_banner_media_id',
    storageType: 'site_banners',
    category: 'Page Header Banners',
    label: 'Patient Reviews Page Banner',
    description: 'Wide clinical header banner displayed on /reviews.',
    recommendedCategory: 'Clinic',
    aspectHint: 'Wide Banner 21:6',
    routePath: '/reviews',
  },
  {
    key: 'journal_banner_media_id',
    storageType: 'site_banners',
    category: 'Page Header Banners',
    label: 'Skin & Hair Journal Page Banner',
    description: 'Wide editorial header banner displayed on /journal.',
    recommendedCategory: 'Journal',
    aspectHint: 'Wide Banner 21:6',
    routePath: '/journal',
  },
  {
    key: 'library_banner_media_id',
    storageType: 'site_banners',
    category: 'Page Header Banners',
    label: 'Skin Care Library Page Banner',
    description: 'Wide clinical header banner displayed on /skin-care-library.',
    recommendedCategory: 'Journal',
    aspectHint: 'Wide Banner 21:6',
    routePath: '/skin-care-library',
  },
  {
    key: 'contact_banner_media_id',
    storageType: 'site_banners',
    category: 'Page Header Banners',
    label: 'Contact & Location Page Banner',
    description: 'Wide clinic exterior or reception banner displayed on /contact.',
    recommendedCategory: 'Clinic',
    aspectHint: 'Wide Banner 21:6',
    routePath: '/contact',
  },
  {
    key: 'booking_banner_media_id',
    storageType: 'site_banners',
    category: 'Page Header Banners',
    label: 'Appointment Booking Page Banner',
    description: 'Welcoming banner displayed above the /book consultation flow.',
    recommendedCategory: 'Clinic',
    aspectHint: 'Wide Banner 21:6',
    routePath: '/book',
  },
  {
    key: 'auth_banner_media_id',
    storageType: 'site_banners',
    category: 'Admin Portal',
    label: 'Admin Sign-In Portal Photo',
    description: 'Clinic photo displayed on the /admin/login welcome panel.',
    recommendedCategory: 'Clinic',
    aspectHint: 'Landscape 4:3',
    routePath: '/admin/login',
  },
];
