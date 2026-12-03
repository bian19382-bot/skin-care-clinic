import fs from 'fs';
import path from 'path';
import type {
  Appointment,
  AppointmentEvent,
  AuditLog,
  BookingSettings,
  ClinicSettings,
  ContactInquiry,
  ContentSection,
  EducationProduct,
  GalleryCase,
  JournalArticle,
  MediaAsset,
  PackageItem,
  Patient,
  PatientAttachment,
  PatientClinicalNote,
  PatientVisit,
  RevenueEntry,
  ServiceCategory,
  StaffMember,
  StaffScheduleException,
  StaffWeeklySchedule,
  Testimonial,
  ThemeSettings,
  Treatment,
  UserProfile,
} from '../src/types/clinic';

export interface StoredAdminCredential {
  userId: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface ClinicDatabase {
  adminCredentials: StoredAdminCredential[];
  userProfiles: UserProfile[];
  clinicSettings: ClinicSettings;
  bookingSettings: BookingSettings;
  serviceCategories: ServiceCategory[];
  treatments: Treatment[];
  packages: PackageItem[];
  staffMembers: StaffMember[];
  staffWeeklySchedules: StaffWeeklySchedule[];
  staffScheduleExceptions: StaffScheduleException[];
  patients: Patient[];
  appointments: Appointment[];
  appointmentEvents: AppointmentEvent[];
  patientVisits: PatientVisit[];
  patientClinicalNotes: PatientClinicalNote[];
  patientAttachments: PatientAttachment[];
  contactInquiries: ContactInquiry[];
  testimonials: Testimonial[];
  galleryCases: GalleryCase[];
  journalArticles: JournalArticle[];
  educationProducts: EducationProduct[];
  contentSections: ContentSection[];
  themeSettings: ThemeSettings;
  mediaAssets: MediaAsset[];
  revenueEntries: RevenueEntry[];
  auditLogs: AuditLog[];
}

const NOW = '2026-11-29T10:00:00.000Z';

function createInitialDatabase(): ClinicDatabase {
  const categories: ServiceCategory[] = [
    {
      id: 'cat-skin',
      name: 'Skin Treatments',
      name_ur: 'جلد کے علاج',
      slug: 'skin-treatments',
      description: 'Individualized dermatology consultations for acne, visible pores, texture, and skin-barrier health.',
      sort_order: 1,
      is_active: true,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'cat-laser',
      name: 'Laser Treatments',
      name_ur: 'لیزر علاج',
      slug: 'laser-treatments',
      description: 'Clinician-guided consultations to evaluate suitability for laser-based dermatological care.',
      sort_order: 2,
      is_active: true,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'cat-hair',
      name: 'Hair Treatments',
      name_ur: 'بالوں کے علاج',
      slug: 'hair-treatments',
      description: 'Structured evaluation and care guidance for hair shedding, thinning, and scalp health.',
      sort_order: 3,
      is_active: true,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'cat-aesthetic',
      name: 'Aesthetic Treatments',
      name_ur: 'جمالیاتی علاج',
      slug: 'aesthetic-treatments',
      description: 'Measured aesthetic dermatology consultations tailored to skin tone, dark circles, and rejuvenation goals.',
      sort_order: 4,
      is_active: true,
      created_at: NOW,
      updated_at: NOW,
    },
  ];

  const treatments: Treatment[] = [
    {
      id: 'tr-acne-care',
      category_id: 'cat-skin',
      title: 'Acne & Acne-Prone Skin Care',
      title_ur: 'ایکنی اور حساس جلد کا علاج',
      slug: 'acne-and-acne-prone-skin-care',
      short_description:
        'A structured dermatology consultation to assess active breakouts, oil balance, and gentle daily skin-barrier support.',
      description:
        'Acne varies widely depending on skin sensitivity, hormonal patterns, and daily skincare habits. During your visit, Dr. Kaynat Imtiaz reviews your history and discusses a measured care plan suited to your skin.',
      concern_tags: ['Acne', 'Visible Pores'],
      duration_minutes: null,
      price_amount: null,
      currency: null,
      price_display_mode: 'hidden',
      preparation:
        'Arrive with clean skin where possible and bring a list or photos of products you currently apply.',
      suitability:
        'A consultation helps determine suitability based on breakout type, skin sensitivity, and medical history.',
      risks_and_considerations:
        'Individual responses vary. Some topical routines or clinical steps may cause temporary dryness or mild redness, which will be explained before starting.',
      aftercare:
        'Consistent gentle cleansing, non-comedogenic hydration, and daily sun protection are commonly emphasized after evaluation.',
      clinical_review_status: 'published',
      is_published: true,
      featured: true,
      cover_media_id: null,
      seo_title: 'Acne & Acne-Prone Skin Care | Dr. Kaynat Skin & Laser Clinic',
      seo_description: 'Request an acne consultation in Sadiqabad with Dr. Kaynat Imtiaz.',
      faqs: [
        {
          id: 'faq-acne-1',
          treatment_id: 'tr-acne-care',
          question: 'How long does it take to see changes in acne-prone skin?',
          answer: 'Skin renewal takes time and varies by individual. Your clinician will discuss realistic expectations during your consultation.',
          sort_order: 1,
          is_published: true,
        },
        {
          id: 'faq-acne-2',
          treatment_id: 'tr-acne-care',
          question: 'Should I stop using my current cleanser before my appointment?',
          answer: 'Please continue gentle cleansing and bring the names of your current products so the clinic can review them with you.',
          sort_order: 2,
          is_published: true,
        },
      ],
      published_at: NOW,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'tr-acne-scars',
      category_id: 'cat-skin',
      title: 'Acne Scars & Visible Pores Care',
      title_ur: 'ایکنی کے نشانات اور کھلے مسام کی دیکھ بھال',
      slug: 'acne-scars-and-visible-pores',
      short_description:
        'Assessment of post-acne marks, uneven texture, and enlarged pores to discuss suitable clinical options.',
      description:
        'Post-acne marks and textural scars respond differently depending on depth, skin tone, and healing history. A consultation helps clarify which staged approach is appropriate.',
      concern_tags: ['Acne Scars', 'Visible Pores'],
      duration_minutes: null,
      price_amount: null,
      currency: null,
      price_display_mode: 'hidden',
      preparation:
        'Avoid harsh scrubs or unprescribed exfoliating acids for several days before your consultation.',
      suitability:
        'A consultation helps determine suitability, especially when active breakouts must be calmed before texture-focused care.',
      risks_and_considerations:
        'Outcomes depend on scar type and skin phototype. Sun protection and staged sessions may be discussed.',
      aftercare:
        'Post-visit guidance focuses on barrier recovery and broad-spectrum sunscreen.',
      clinical_review_status: 'published',
      is_published: true,
      featured: true,
      cover_media_id: null,
      seo_title: 'Acne Scars & Visible Pores | Dr. Kaynat Skin & Laser Clinic',
      seo_description: 'Discuss acne scar and visible pore options in Sadiqabad.',
      faqs: [
        {
          id: 'faq-scars-1',
          treatment_id: 'tr-acne-scars',
          question: 'Can acne scars be addressed while active acne is still present?',
          answer: 'Typically, active breakouts are assessed first. Dr. Kaynat will advise on timing during your visit.',
          sort_order: 1,
          is_published: true,
        },
      ],
      published_at: NOW,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'tr-laser-care',
      category_id: 'cat-laser',
      title: 'Laser Treatments Consultation',
      title_ur: 'لیزر علاج کی مشاورت',
      slug: 'laser-treatments-consultation',
      short_description:
        'Personal evaluation to review skin tone, goals, and safety considerations before any laser-based care.',
      description:
        'Laser procedures require careful assessment of skin type, sun exposure, and target concerns. During this consultation, suitability and session planning are reviewed individually.',
      concern_tags: ['Acne Scars', 'Pigmentation', 'Visible Pores'],
      duration_minutes: null,
      price_amount: null,
      currency: null,
      price_display_mode: 'hidden',
      preparation:
        'Minimize direct sun exposure and inform the clinic of any recent skincare actives or medications.',
      suitability:
        'A consultation helps determine suitability and whether laser-based care is appropriate for your skin.',
      risks_and_considerations:
        'Temporary redness, warmth, or sensitivity can occur depending on the selected approach; specific precautions are discussed prior to consent.',
      aftercare:
        'Strict sun protection and gentle soothing care are provided after any confirmed procedure.',
      clinical_review_status: 'published',
      is_published: true,
      featured: true,
      cover_media_id: null,
      seo_title: 'Laser Treatments Consultation | Dr. Kaynat Skin & Laser Clinic',
      seo_description: 'Explore suitability for laser dermatology care in Sadiqabad.',
      faqs: [],
      published_at: NOW,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'tr-hair-loss',
      category_id: 'cat-hair',
      title: 'Hair Care & Hair Loss Evaluation',
      title_ur: 'بالوں کی دیکھ بھال اور بال گرنے کا علاج',
      slug: 'hair-care-and-hair-loss-evaluation',
      short_description:
        'Clinical assessment for hair shedding, thinning patterns, and scalp health with tailored care options.',
      description:
        'Hair thinning and shedding can stem from nutritional, stress, scalp, or hereditary factors. A thorough scalp and history review helps establish realistic care steps.',
      concern_tags: ['Hair Loss'],
      duration_minutes: null,
      price_amount: null,
      currency: null,
      price_display_mode: 'hidden',
      preparation:
        'Avoid heavy styling oils or hair fibers on the day of assessment so the scalp can be examined clearly.',
      suitability:
        'A consultation helps determine suitability and identifies whether supportive routines or clinical options are appropriate.',
      risks_and_considerations:
        'Hair growth cycles require patience; progress varies between individuals.',
      aftercare:
        'Follow-up scalp care and nutritional or routine guidance will be provided by your clinician.',
      clinical_review_status: 'published',
      is_published: true,
      featured: true,
      cover_media_id: null,
      seo_title: 'Hair Care & Hair Loss | Dr. Kaynat Skin & Laser Clinic',
      seo_description: 'Scalp and hair loss evaluation in Sadiqabad.',
      faqs: [],
      published_at: NOW,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'tr-dark-circles',
      category_id: 'cat-aesthetic',
      title: 'Dark Circles & Under-Eye Care',
      title_ur: 'آنکھوں کے گرد سیاہ حلقوں کی دیکھ بھال',
      slug: 'dark-circles-and-under-eye-care',
      short_description:
        'Gentle assessment of under-eye pigmentation, shadowing, and delicate skin hydration.',
      description:
        'Under-eye darkness may reflect pigment, thin skin, allergies, or facial structure. Evaluating the underlying cause helps determine gentle, realistic care.',
      concern_tags: ['Dark Circles', 'Pigmentation'],
      duration_minutes: null,
      price_amount: null,
      currency: null,
      price_display_mode: 'hidden',
      preparation:
        'Arrive without heavy under-eye concealer if possible so natural skin tone can be assessed.',
      suitability:
        'A consultation helps determine suitability because under-eye skin is uniquely delicate.',
      risks_and_considerations:
        'No single approach suits all under-eye concerns; conservative expectations are emphasized.',
      aftercare:
        'Gentle sun protection and barrier-friendly eye care are typically recommended.',
      clinical_review_status: 'published',
      is_published: true,
      featured: false,
      cover_media_id: null,
      seo_title: 'Dark Circles & Under-Eye Care | Dr. Kaynat Skin & Laser Clinic',
      seo_description: 'Under-eye and dark circle consultation in Sadiqabad.',
      faqs: [],
      published_at: NOW,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'tr-pigmentation-brightening',
      category_id: 'cat-aesthetic',
      title: 'Pigmentation & Skin-Brightening Care',
      title_ur: 'پیگمنٹیشن اور جلد کی رنگت میں نکھار کی دیکھ بھال',
      slug: 'pigmentation-and-skin-brightening-care',
      short_description:
        'Responsible evaluation for uneven tone, sun spots, and post-inflammatory pigmentation without unrealistic promises.',
      description:
        'Uneven skin tone and stubborn patches benefit from calm, medically guided care focused on sun protection, pigment regulation, and barrier preservation.',
      concern_tags: ['Pigmentation', 'Dark Circles'],
      duration_minutes: null,
      price_amount: null,
      currency: null,
      price_display_mode: 'hidden',
      preparation:
        'Note any recent sun exposure or brightening creams used previously so your clinician can review them safely.',
      suitability:
        'A consultation helps determine suitability and avoids harsh, unverified formulations.',
      risks_and_considerations:
        'Pigment care requires consistency and sun protection; guaranteed or instant whitening is never promised.',
      aftercare:
        'Daily broad-spectrum sunscreen and gentle maintenance guidance.',
      clinical_review_status: 'published',
      is_published: true,
      featured: false,
      cover_media_id: null,
      seo_title: 'Pigmentation & Skin-Brightening Care | Dr. Kaynat Skin & Laser Clinic',
      seo_description: 'Responsible pigmentation care consultation in Sadiqabad.',
      faqs: [],
      published_at: NOW,
      created_at: NOW,
      updated_at: NOW,
    },
  ];

  const journalArticles: JournalArticle[] = [
    {
      id: 'art-acne-barrier',
      title: 'Supporting Your Skin Barrier While Managing Acne',
      slug: 'supporting-skin-barrier-while-managing-acne',
      excerpt:
        'Why harsh scrubbing often worsens breakouts, and how gentle cleansing and balanced hydration help calm acne-prone skin.',
      body: `Acne-prone skin is often treated with overly drying washes or frequent scrubs in an effort to remove oil quickly. In practice, stripping the skin barrier can increase irritation, redness, and rebound oiliness.\n\n### Focus on Gentle Consistency\nA mild, non-stripping cleanser twice daily removes excess oil and sunscreen without compromising comfort. Pairing targeted care with a lightweight, non-comedogenic moisturizer supports barrier resilience.\n\n### Patience and Individual Evaluation\nSkin cells take several weeks to turn over. Because breakouts have varied causes, an in-person consultation helps determine what combination of skincare and clinical care is suitable for you.\n\n*Educational note: This article provides general skin-health education and does not replace an individual medical consultation.*`,
      article_type: 'Acne & Scars',
      tags: ['Acne', 'Skin Barrier', 'Daily Routine'],
      cover_media_id: null,
      author_label: 'Dr. Kaynat Imtiaz',
      reading_time_minutes: 4,
      clinical_review_status: 'published',
      publication_status: 'published',
      seo_title: 'Supporting Your Skin Barrier While Managing Acne',
      seo_description: 'Gentle habits for acne-prone skin from Dr. Kaynat Skin & Laser Clinic.',
      published_at: NOW,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'art-pigmentation-sunscreen',
      title: 'Pigmentation & Skin-Brightening Care: Why Sun Protection Comes First',
      slug: 'pigmentation-and-sun-protection-essentials',
      excerpt:
        'Understanding uneven tone, post-acne marks, and why daily broad-spectrum sun protection is foundational before any brightening step.',
      body: `Uneven tone, sun spots, and lingering marks after breakouts are common reasons patients visit the clinic. Many people look for quick brightening creams, yet unverified products can irritate skin and worsen discoloration.\n\n### Daily UV and Visible Light Habits\nEven brief daily sunlight in Sadiqabad can stimulate pigment cells and darken existing spots. Applying a broad-spectrum sunscreen every morning—and reapplying when outdoors—helps protect progress.\n\n### Safe, Measured Guidance\nResponsible pigmentation care focuses on evenness, health, and barrier stability rather than unrealistic promises. Discuss your routine during a consultation to choose gentle, appropriate options.\n\n*Educational note: General skin-health education does not replace an individual consultation.*`,
      article_type: 'Skin Care',
      tags: ['Pigmentation', 'Sunscreen', 'Skin Care'],
      cover_media_id: null,
      author_label: 'Dr. Kaynat Imtiaz',
      reading_time_minutes: 5,
      clinical_review_status: 'published',
      publication_status: 'published',
      seo_title: 'Pigmentation & Sun Protection Essentials',
      seo_description: 'Responsible guide to pigmentation and daily sun protection.',
      published_at: NOW,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'art-hair-shedding',
      title: 'Understanding Common Causes of Hair Shedding and Scalp Discomfort',
      slug: 'understanding-hair-shedding-and-scalp-health',
      excerpt:
        'Distinguishing everyday shedding from persistent thinning, and preparing for a helpful scalp consultation.',
      body: `Seeing extra hair in a brush or shower drain can feel concerning. Daily shedding is a normal part of the hair growth cycle, though persistent thinning or patchy loss deserves thoughtful evaluation.\n\n### Common Contributing Factors\nTemporary increases in shedding may follow illness, nutritional gaps, stress, or tight hairstyles, while pattern thinning develops more gradually.\n\n### Gentle Scalp Habits\nAvoid harsh chemical treatments or aggressive rubbing when washing. If shedding persists, a clinical scalp examination helps identify suitable care steps.\n\n*Educational note: Educational material is not an individual diagnosis.*`,
      article_type: 'Hair Care',
      tags: ['Hair Loss', 'Scalp Health'],
      cover_media_id: null,
      author_label: 'Dr. Kaynat Imtiaz',
      reading_time_minutes: 4,
      clinical_review_status: 'published',
      publication_status: 'published',
      seo_title: 'Understanding Hair Shedding and Scalp Health',
      seo_description: 'Educational overview of hair shedding and scalp care.',
      published_at: NOW,
      created_at: NOW,
      updated_at: NOW,
    },
  ];

  const educationProducts: EducationProduct[] = [
    {
      id: 'edu-cleanser',
      name: 'Gentle pH-Balanced Cleansers',
      brand: null,
      category: 'Cleansers',
      concern_tags: ['Acne', 'Visible Pores', 'Sensitive Skin'],
      skin_types: ['Oily / Acne-Prone', 'Combination', 'Sensitive'],
      key_ingredients: ['Glycerin', 'Ceramides', 'Mild Amphoteric Surfactants'],
      description:
        'Educational overview of non-stripping cleansers designed to remove excess sebum and debris while preserving the natural moisture barrier.',
      usage_guidance:
        'Use lukewarm water and gentle fingertips for 20–30 seconds; avoid abrasive physical scrubs on inflamed skin.',
      image_media_id: null,
      publication_status: 'published',
      clinical_review_status: 'published',
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'edu-sunscreen',
      name: 'Broad-Spectrum Daily Sunscreens (SPF 30–50+)',
      brand: null,
      category: 'Sun Protection',
      concern_tags: ['Pigmentation', 'Acne Scars', 'Dark Circles'],
      skin_types: ['All Skin Types', 'Oily / Acne-Prone'],
      key_ingredients: ['Zinc Oxide', 'Titanium Dioxide', 'Photostable UV Filters'],
      description:
        'Informational guide on choosing lightweight, non-comedogenic sun protection suited to warm, sunny climates.',
      usage_guidance:
        'Apply generously as the final morning skincare step 15 minutes before sun exposure and reapply when outdoors.',
      image_media_id: null,
      publication_status: 'published',
      clinical_review_status: 'published',
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 'edu-niacinamide',
      name: 'Niacinamide & Barrier-Support Serums',
      brand: null,
      category: 'Active Ingredients',
      concern_tags: ['Visible Pores', 'Pigmentation', 'Acne'],
      skin_types: ['Combination', 'Oily / Acne-Prone', 'Normal'],
      key_ingredients: ['Niacinamide (Vitamin B3)', 'Panthenol', 'Hyaluronic Acid'],
      description:
        'Educational summary on how balanced concentrations of niacinamide help support barrier lipids, oil balance, and calm tone.',
      usage_guidance:
        'Introduce one new product at a time and patch-test on the jawline or inner arm; seek consultation if irritation occurs.',
      image_media_id: null,
      publication_status: 'published',
      clinical_review_status: 'published',
      created_at: NOW,
      updated_at: NOW,
    },
  ];

  const contentSections: ContentSection[] = [
    {
      id: 'sec-home-hero',
      page_key: 'home',
      section_key: 'hero',
      section_type: 'hero_split',
      label: 'Hero Section',
      sort_order: 1,
      is_enabled: true,
      is_protected: false,
      content_en: {
        eyebrow: 'SKIN • LASER • AESTHETIC CARE',
        headline: 'Thoughtful care for healthier-looking skin.',
        subcopy:
          'Explore skin, laser, hair and aesthetic care at Dr. Kaynat Skin & Laser Clinic in Sadiqabad.',
        primaryCta: 'Book a Consultation',
        secondaryCta: 'Explore Treatments',
      },
      content_ur: {
        eyebrow: 'جلد • لیزر • جمالیاتی دیکھ بھال',
        headline: 'صحت مند اور نکھری ہوئی جلد کے لیے باوقار دیکھ بھال۔',
        subcopy:
          'صادق آباد میں ڈاکٹر کائنات سکن اینڈ لیزر کلینک میں جلد، لیزر، بالوں اور جمالیاتی علاج کے بارے میں جانیں۔',
        primaryCta: 'مشاورت بک کریں',
        secondaryCta: 'علاج دیکھیں',
      },
      review_status: 'published',
    },
    {
      id: 'sec-home-concerns',
      page_key: 'home',
      section_key: 'concerns_preview',
      section_type: 'concerns_grid',
      label: 'Skin Concern Finder Preview',
      sort_order: 2,
      is_enabled: true,
      content_en: {
        title: 'Start with your skin or hair concern',
        subtitle: 'Select a topic below to explore relevant clinic consultations and educational guidance.',
      },
      content_ur: {
        title: 'اپنی جلد یا بالوں کے مسئلے سے آغاز کریں',
        subtitle: 'متعلقہ کلینک مشاورت اور تعلیمی رہنمائی دیکھنے کے لیے نیچے دیے گئے موضوع کا انتخاب کریں۔',
      },
      review_status: 'published',
    },
    {
      id: 'sec-home-treatments',
      page_key: 'home',
      section_key: 'featured_treatments',
      section_type: 'treatments_bento',
      label: 'Featured Treatments Grid',
      sort_order: 3,
      is_enabled: true,
      content_en: {
        title: 'Focused Areas of Care',
        subtitle: 'Every treatment pathway begins with an individual assessment to determine suitability.',
      },
      content_ur: {
        title: 'دیکھ بھال کے اہم شعبے',
        subtitle: 'ہر علاج کا آغاز انفرادی معائنے سے ہوتا ہے تاکہ آپ کے لیے موزوں طریقہ طے کیا جا سکے۔',
      },
      review_status: 'published',
    },
    {
      id: 'sec-home-doctor',
      page_key: 'home',
      section_key: 'doctor_spotlight',
      section_type: 'doctor_profile',
      label: 'Doctor Spotlight',
      sort_order: 4,
      is_enabled: true,
      content_en: {
        title: 'Meet Dr. Kaynat Imtiaz',
        subtitle: 'Dermatology, Aesthetic Physician with 5 years of clinical experience serving patients in Sadiqabad.',
      },
      content_ur: {
        title: 'ڈاکٹر کائنات امتیاز سے ملیں',
        subtitle: 'ڈرماتولوجی، ایستھیٹک فزیشن — صادق آباد میں 5 سالہ کلینیکل تجربے کے ساتھ خدمات۔',
      },
      review_status: 'published',
    },
    {
      id: 'sec-home-journal',
      page_key: 'home',
      section_key: 'journal_preview',
      section_type: 'journal_cards',
      label: 'Journal & Education Preview',
      sort_order: 5,
      is_enabled: true,
      content_en: {
        title: 'Skin & Hair Journal',
        subtitle: 'Evidence-informed reading to support everyday skin health.',
      },
      content_ur: {
        title: 'جلد اور بالوں کا جرنل',
        subtitle: 'روزمرہ جلد کی صحت کے لیے مستند اور سادہ تعلیمی مضامین۔',
      },
      review_status: 'published',
    },
    {
      id: 'sec-home-cta',
      page_key: 'home',
      section_key: 'final_cta',
      section_type: 'booking_cta',
      label: 'Final Booking CTA (Protected)',
      sort_order: 6,
      is_enabled: true,
      is_protected: true,
      content_en: {
        title: 'Ready to discuss your skin or hair goals?',
        subtitle: 'Send an online appointment request or reach our clinic team directly on WhatsApp.',
      },
      content_ur: {
        title: 'کیا آپ اپنی جلد یا بالوں کے بارے میں مشاورت چاہتے ہیں؟',
        subtitle: 'آن لائن اپوائنٹمنٹ کی درخواست بھیجیں یا واٹس ایپ پر کلینک سے رابطہ کریں۔',
      },
      review_status: 'published',
    },
  ];

  return {
    adminCredentials: [],
    userProfiles: [
      {
        id: 'user-owner-1',
        email: 'klineliv78@gmail.com',
        full_name: 'Dr. Kaynat Imtiaz',
        display_name: 'Owner Admin',
        phone: '03086283066',
        preferred_locale: 'en',
        is_active: true,
        role: 'owner_admin',
        created_at: NOW,
        updated_at: NOW,
      },
    ],
    clinicSettings: {
      id: 'clinic-main',
      brand_name: 'Dr. Kaynat Skin & Laser Clinic',
      doctor_display_name: 'Dr. Kaynat Imtiaz',
      professional_description: 'Dermatology, Aesthetic Physician',
      experience_years: 5,
      address: 'Hospital Road, near Bilal Dental Clinic, Sadiqabad, Pakistan',
      city: 'Sadiqabad',
      region: 'Punjab',
      country: 'Pakistan',
      phone: '03086283066',
      whatsapp: '03086283066',
      email: 'klineliv78@gmail.com',
      instagram_url: 'https://www.instagram.com/dr.kaynat_imtiaz/?hl=en',
      facebook_url: 'https://www.facebook.com/p/Dr-kaynat-Clinic-100084281839723/',
      youtube_url: 'https://www.youtube.com/@dr.kynt48',
      default_locale: 'en',
      enabled_locales: ['en', 'ur'],
      logo_media_id: null,
      doctor_portrait_media_id: null,
      site_banners: {},
      opening_hours_configured: false,
      opening_hours: null,
      created_at: NOW,
      updated_at: NOW,
    },
    bookingSettings: {
      id: 'booking-main',
      timezone: 'Asia/Karachi',
      slot_duration_minutes: null,
      buffer_minutes: 0,
      minimum_lead_minutes: 60,
      maximum_advance_days: 30,
      allow_public_requests: true,
      created_at: NOW,
      updated_at: NOW,
    },
    serviceCategories: categories,
    treatments,
    packages: [],
    staffMembers: [
      {
        id: 'staff-dr-kaynat',
        full_name: 'Dr. Kaynat Imtiaz',
        public_title: 'Dermatology, Aesthetic Physician',
        experience_years: 5,
        credentials: [],
        bio: 'Providing calm, individualized consultations for skin, laser, hair, and aesthetic concerns at Dr. Kaynat Skin & Laser Clinic in Sadiqabad.',
        portrait_media_id: null,
        is_active: true,
        is_bookable: true,
        is_public_profile: true,
        assigned_treatment_ids: treatments.map((t) => t.id),
        sort_order: 1,
        created_at: NOW,
        updated_at: NOW,
      },
    ],
    staffWeeklySchedules: [],
    staffScheduleExceptions: [],
    patients: [],
    appointments: [],
    appointmentEvents: [],
    patientVisits: [],
    patientClinicalNotes: [],
    patientAttachments: [],
    contactInquiries: [],
    testimonials: [],
    galleryCases: [],
    journalArticles,
    educationProducts,
    contentSections,
    themeSettings: {
      id: 'theme-main',
      tokens: {
        clinicIvory: '#FFFFFF',
        clinicSage: '#15803D',
        clinicChampagne: '#C81E1E',
        clinicInk: '#111827',
        clinicMuted: '#4B5563',
        clinicBorder: '#DCE5DF',
        cardRadiusPx: 24,
      },
      active_font_pair: 'cormorant-plus-jakarta',
      is_published: true,
      updated_at: NOW,
    },
    mediaAssets: [],
    revenueEntries: [],
    auditLogs: [],
  };
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'clinic-db.json');

let memoryDb: ClinicDatabase | null = null;

export function getDb(): ClinicDatabase {
  if (memoryDb) return memoryDb;
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      memoryDb = JSON.parse(raw) as ClinicDatabase;
      if (memoryDb.clinicSettings && !memoryDb.clinicSettings.site_banners) {
        memoryDb.clinicSettings.site_banners = {};
      }
      return memoryDb;
    }
  } catch {
    // Fallback to initial seed in memory
  }
  memoryDb = createInitialDatabase();
  saveDb(memoryDb);
  return memoryDb;
}

export function saveDb(db: ClinicDatabase): void {
  memoryDb = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch {
    // Non-fatal if filesystem is read-only
  }
}
