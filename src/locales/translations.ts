import type { ContentLocale } from '../types/clinic';

export const translations: Record<
  ContentLocale,
  {
    nav: {
      home: string;
      treatments: string;
      about: string;
      results: string;
      journal: string;
      contact: string;
      book: string;
      concerns: string;
      library: string;
      faq: string;
    };
    hero: {
      eyebrow: string;
      headline: string;
      subcopy: string;
      bookCta: string;
      exploreCta: string;
      experienceLabel: string;
      locationLabel: string;
    };
    trust: {
      city: string;
      languages: string;
      requests: string;
    };
    common: {
      viewDetails: string;
      requestAppointment: string;
      meetDoctor: string;
      contactClinic: string;
      whatsappClinic: string;
      backToHome: string;
      back: string;
      continue: string;
      resetFilters: string;
      loading: string;
      consultationNote: string;
      educationalDisclaimer: string;
      pendingNote: string;
      hoursUnconfigured: string;
      noOnlinePayments: string;
    };
    pages: {
      treatmentsEyebrow: string;
      treatmentsTitle: string;
      treatmentsSub: string;
      searchTreatments: string;
      allCategories: string;
      packagesEyebrow: string;
      packagesTitle: string;
      packagesSub: string;
      concernsEyebrow: string;
      concernsTitle: string;
      concernsSub: string;
      aboutEyebrow: string;
      aboutTitle: string;
      resultsEyebrow: string;
      resultsTitle: string;
      resultsSub: string;
      reviewsEyebrow: string;
      reviewsTitle: string;
      reviewsSub: string;
      journalEyebrow: string;
      journalTitle: string;
      journalSub: string;
      libraryEyebrow: string;
      libraryTitle: string;
      librarySub: string;
      contactEyebrow: string;
      contactTitle: string;
      contactSub: string;
      faqEyebrow: string;
      faqTitle: string;
      faqSub: string;
    };
    booking: {
      stepTreatment: string;
      stepSpecialist: string;
      stepSchedule: string;
      stepDetails: string;
      stepConfirmation: string;
      eyebrow: string;
      treatmentTitle: string;
      treatmentSub: string;
      specialistTitle: string;
      specialistSub: string;
      scheduleTitle: string;
      scheduleSub: string;
      detailsTitle: string;
      detailsSub: string;
      fullNameLabel: string;
      phoneLabel: string;
      emailLabel: string;
      preferredContactLabel: string;
      messageLabel: string;
      consentLabel: string;
      submitRequest: string;
      submitting: string;
      receivedTitle: string;
      referenceLabel: string;
      statusPendingLabel: string;
    };
    footer: {
      statement: string;
      exploreTitle: string;
      careTitle: string;
      contactTitle: string;
      privacy: string;
      terms: string;
      bookingPolicy: string;
      copyright: string;
    };
  }
> = {
  en: {
    nav: {
      home: 'Home',
      treatments: 'Treatments',
      about: 'About',
      results: 'Results',
      journal: 'Journal',
      contact: 'Contact',
      book: 'Book Consultation',
      concerns: 'Skin Concerns',
      library: 'Product Education',
      faq: 'FAQ & Policies',
    },
    hero: {
      eyebrow: 'SKIN • LASER • AESTHETIC CARE',
      headline: 'Thoughtful care for healthier-looking skin.',
      subcopy:
        'Explore skin, laser, hair and aesthetic care at Dr. Kaynat Skin & Laser Clinic in Sadiqabad.',
      bookCta: 'Book a Consultation',
      exploreCta: 'Explore Treatments',
      experienceLabel: "5 years' experience",
      locationLabel: 'Sadiqabad, Pakistan',
    },
    trust: {
      city: 'Hospital Road, Sadiqabad',
      languages: 'English & Urdu Care',
      requests: 'Online Appointment Requests',
    },
    common: {
      viewDetails: 'View details',
      requestAppointment: 'Request an appointment',
      meetDoctor: 'Meet the doctor',
      contactClinic: 'Contact clinic',
      whatsappClinic: 'WhatsApp Clinic',
      backToHome: 'Back to Home',
      back: 'Back',
      continue: 'Continue',
      resetFilters: 'Reset filters',
      loading: 'Loading clinic information…',
      consultationNote: 'A consultation helps determine suitability.',
      educationalDisclaimer:
        'Educational content on this website does not replace an individual medical consultation.',
      pendingNote:
        'All online submissions are appointment requests and remain Pending until confirmed by the clinic.',
      hoursUnconfigured: 'Please contact the clinic directly to confirm today’s hours.',
      noOnlinePayments:
        'Online payment is not available; enquiries and scheduling are arranged directly with the clinic.',
    },
    pages: {
      treatmentsEyebrow: 'Clinic Treatments',
      treatmentsTitle: 'Treatments & Consultations',
      treatmentsSub:
        'Explore published care areas across skin, laser, hair, and aesthetic dermatology. Individual suitability is confirmed during your consultation.',
      searchTreatments: 'Search treatments or skin concerns…',
      allCategories: 'All Categories',
      packagesEyebrow: 'Care Packages',
      packagesTitle: 'Clinic Consultation Packages',
      packagesSub:
        'Optional multi-visit care bundles confirmed directly at the clinic without online payment.',
      concernsEyebrow: 'Concern Finder',
      concernsTitle: 'Start with Your Skin or Hair Concern',
      concernsSub:
        'Select a concern to review relevant consultations and educational guides.',
      aboutEyebrow: 'About the Clinic',
      aboutTitle: 'Dr. Kaynat Imtiaz',
      resultsEyebrow: 'Clinical Documentation',
      resultsTitle: 'Consented Clinical Results',
      resultsSub:
        'Published case photography appears only after explicit written patient consent and clinician approval.',
      reviewsEyebrow: 'Patient Experiences',
      reviewsTitle: 'Clinic-Approved Reviews',
      reviewsSub:
        'Published feedback reflects verified patient consent and clinic moderation.',
      journalEyebrow: 'Patient Education',
      journalTitle: 'Skin & Hair Journal',
      journalSub:
        'Clinician-reviewed articles on skin care, acne, sun protection, and realistic dermatology habits.',
      libraryEyebrow: 'Non-Commerce Reference',
      libraryTitle: 'Product & Ingredient Education Library',
      librarySub:
        'Informational guidance on skincare categories and ingredients — never sold online.',
      contactEyebrow: 'Sadiqabad Clinic',
      contactTitle: 'Contact & Clinic Location',
      contactSub:
        'Visit Dr. Kaynat Skin & Laser Clinic on Hospital Road, Sadiqabad, or message our team directly.',
      faqEyebrow: 'Clinic Guidance & Policies',
      faqTitle: 'Frequently Asked Questions & Policies',
      faqSub:
        'Clear, plain-language answers on online booking requests, privacy, and in-clinic visits.',
    },
    booking: {
      stepTreatment: 'Treatment',
      stepSpecialist: 'Specialist',
      stepSchedule: 'Schedule',
      stepDetails: 'Your Details',
      stepConfirmation: 'Confirmation',
      eyebrow: 'Online Appointment Request',
      treatmentTitle: 'Choose a consultation area',
      treatmentSub: 'Select the treatment or skin concern you would like to discuss with Dr. Kaynat.',
      specialistTitle: 'Select specialist',
      specialistSub: 'Choose an active clinician assigned to your selected consultation.',
      scheduleTitle: 'Choose preferred date & time',
      scheduleSub: 'All clinic consultation slots are displayed in Pakistan Standard Time (Asia/Karachi).',
      detailsTitle: 'Enter your contact details',
      detailsSub: 'Your phone or WhatsApp number helps our clinic confirm your appointment timing.',
      fullNameLabel: 'Full Name *',
      phoneLabel: 'Phone / WhatsApp Number *',
      emailLabel: 'Email (optional)',
      preferredContactLabel: 'Preferred Confirmation Channel',
      messageLabel: 'Brief Skin or Hair Concern Note (optional)',
      consentLabel:
        'I consent to Dr. Kaynat Skin & Laser Clinic contacting me regarding this appointment request.',
      submitRequest: 'Submit Appointment Request',
      submitting: 'Submitting request…',
      receivedTitle: 'Appointment Request Received',
      referenceLabel: 'Booking Reference',
      statusPendingLabel: 'Status: Pending Clinic Confirmation',
    },
    footer: {
      statement:
        'Calm, individualized dermatology, laser, hair, and aesthetic consultations led by Dr. Kaynat Imtiaz in Sadiqabad.',
      exploreTitle: 'Explore',
      careTitle: 'Areas of Care',
      contactTitle: 'Clinic Contact',
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions',
      bookingPolicy: 'Booking Policy',
      copyright: 'Dr. Kaynat Skin & Laser Clinic. All rights reserved.',
    },
  },
  ur: {
    nav: {
      home: 'ہوم',
      treatments: 'علاج',
      about: 'تعارف',
      results: 'نتائج',
      journal: 'جرنل',
      contact: 'رابطہ',
      book: 'مشاورت بک کریں',
      concerns: 'جلد کے مسائل',
      library: 'مصنوعات کی رہنمائی',
      faq: 'سوالات و پالیسی',
    },
    hero: {
      eyebrow: 'جلد • لیزر • جمالیاتی دیکھ بھال',
      headline: 'صحت مند اور نکھری ہوئی جلد کے لیے باوقار دیکھ بھال۔',
      subcopy:
        'صادق آباد میں ڈاکٹر کائنات سکن اینڈ لیزر کلینک میں جلد، لیزر، بالوں اور جمالیاتی دیکھ بھال کے بارے میں جانیں۔',
      bookCta: 'مشاورت بک کریں',
      exploreCta: 'علاج دیکھیں',
      experienceLabel: '5 سال کا تجربہ',
      locationLabel: 'صادق آباد، پاکستان',
    },
    trust: {
      city: 'ہسپتال روڈ، صادق آباد',
      languages: 'انگریزی اور اردو رہنمائی',
      requests: 'آن لائن اپوائنٹمنٹ کی درخواست',
    },
    common: {
      viewDetails: 'تفصیلات دیکھیں',
      requestAppointment: 'اپوائنٹمنٹ کی درخواست کریں',
      meetDoctor: 'ڈاکٹر سے ملیں',
      contactClinic: 'کلینک سے رابطہ',
      whatsappClinic: 'واٹس ایپ کلینک',
      backToHome: 'ہوم پر واپس جائیں',
      back: 'واپس',
      continue: 'جاری رکھیں',
      resetFilters: 'فلٹرز صاف کریں',
      loading: 'کلینک کی معلومات لوڈ ہو رہی ہیں…',
      consultationNote: 'موزونیت کا تعین ذاتی مشاورت کے بعد کیا جاتا ہے۔',
      educationalDisclaimer:
        'اس ویب سائٹ پر موجود تعلیمی معلومات انفرادی طبی مشاورت کا متبادل نہیں ہیں۔',
      pendingNote:
        'آن لائن بھیجی گئی تمام درخواستیں کلینک کی تصدیق تک زیر التواء (Pending) رہتی ہیں۔',
      hoursUnconfigured: 'آج کے اوقاتِ کار کی تصدیق کے لیے براہِ کرم کلینک سے براہِ راست رابطہ کریں۔',
      noOnlinePayments: 'آن لائن ادائیگی دستیاب نہیں؛ فیس اور شیڈول کلینک سے براہِ راست طے کیے جاتے ہیں۔',
    },
    pages: {
      treatmentsEyebrow: 'کلینک کے علاج',
      treatmentsTitle: 'علاج اور طبی مشاورت',
      treatmentsSub:
        'جلد، لیزر، بالوں اور جمالیاتی نگہداشت کے منظور شدہ شعبے دیکھیں۔ حتمی موزونیت معائنے کے بعد طے کی جاتی ہے۔',
      searchTreatments: 'علاج یا جلد کا مسئلہ تلاش کریں…',
      allCategories: 'تمام شعبے',
      packagesEyebrow: 'کیئر پیکجز',
      packagesTitle: 'کلینک مشاورتی پیکجز',
      packagesSub:
        'کلینک پر براہِ راست طے کیے جانے والے اختیاری پیکجز — آن لائن ادائیگی کے بغیر۔',
      concernsEyebrow: 'مسائل کی رہنمائی',
      concernsTitle: 'اپنی جلد یا بالوں کے مسئلے سے آغاز کریں',
      concernsSub: 'متعلقہ طبی مشاورت اور تعلیمی مضامین دیکھنے کے لیے اپنا مسئلہ منتخب کریں۔',
      aboutEyebrow: 'کلینک کا تعارف',
      aboutTitle: 'ڈاکٹر کائنات امتیاز',
      resultsEyebrow: 'طبی نتائج',
      resultsTitle: 'مریضوں کی اجازت سے شائع شدہ نتائج',
      resultsSub:
        'نتائج کی تصاویر صرف مریض کی تحریری اجازت اور ڈاکٹر کی منظوری کے بعد شائع کی جاتی ہیں۔',
      reviewsEyebrow: 'مریضوں کے تاثرات',
      reviewsTitle: 'کلینک سے منظور شدہ تاثرات',
      reviewsSub: 'شائع شدہ آراء مریضوں کی رضامندی اور کلینک کے جائزے پر مبنی ہیں۔',
      journalEyebrow: 'طبی آگاہی',
      journalTitle: 'جلد اور بالوں کا تعلیمی جرنل',
      journalSub:
        'جلد کی دیکھ بھال، ایکنی، دھوپ سے بچاؤ اور صحت مند عادات پر ڈاکٹر کے نظرثانی شدہ مضامین۔',
      libraryEyebrow: 'تعلیمی لائبریری',
      libraryTitle: 'اجزاء اور مصنوعات کی تعلیمی لائبریری',
      librarySub: 'اسکن کیئر اجزاء کے بارے میں معلوماتی رہنمائی — آن لائن فروخت کے لیے نہیں۔',
      contactEyebrow: 'صادق آباد کلینک',
      contactTitle: 'رابطہ اور کلینک کا پتہ',
      contactSub:
        'ہسپتال روڈ، صادق آباد میں ڈاکٹر کائنات سکن اینڈ لیزر کلینک تشریف لائیں یا واٹس ایپ پر رابطہ کریں۔',
      faqEyebrow: 'رہنمائی اور پالیسیاں',
      faqTitle: 'اکثر پوچھے گئے سوالات اور پالیسیاں',
      faqSub: 'آن لائن بکنگ، پرائیویسی اور کلینک کے اوقات سے متعلق واضح معلومات۔',
    },
    booking: {
      stepTreatment: 'علاج',
      stepSpecialist: 'معالج',
      stepSchedule: 'وقت',
      stepDetails: 'تفصیلات',
      stepConfirmation: 'تصدیق',
      eyebrow: 'آن لائن اپوائنٹمنٹ کی درخواست',
      treatmentTitle: 'مشاورت کا شعبہ منتخب کریں',
      treatmentSub: 'وہ علاج یا مسئلہ منتخب کریں جس کے بارے میں آپ ڈاکٹر کائنات سے مشورہ کرنا چاہتے ہیں۔',
      specialistTitle: 'معالج منتخب کریں',
      specialistSub: 'منتخب کردہ علاج کے لیے دستیاب معالج کا انتخاب کریں۔',
      scheduleTitle: 'تاریخ اور وقت منتخب کریں',
      scheduleSub: 'تمام اوقات پاکستان کے معیاری وقت (Asia/Karachi) کے مطابق دکھائے جا رہے ہیں۔',
      detailsTitle: 'اپنی رابطہ تفصیلات درج کریں',
      detailsSub: 'کلینک کی ٹیم تصدیق کے لیے آپ کے فون یا واٹس ایپ نمبر پر رابطہ کرے گی۔',
      fullNameLabel: 'پورا نام *',
      phoneLabel: 'فون / واٹس ایپ نمبر *',
      emailLabel: 'ای میل (اختیاری)',
      preferredContactLabel: 'رابطے کا ترجیحی ذریعہ',
      messageLabel: 'جلد یا بالوں کے مسئلے سے متعلق مختصر نوٹ (اختیاری)',
      consentLabel: 'میں اجازت دیتا/دیتی ہوں کہ کلینک اس درخواست کی تصدیق کے لیے مجھ سے رابطہ کرے۔',
      submitRequest: 'درخواست جمع کروائیں',
      submitting: 'درخواست جمع ہو رہی ہے…',
      receivedTitle: 'اپوائنٹمنٹ کی درخواست موصول ہو گئی',
      referenceLabel: 'بکنگ ریفرنس',
      statusPendingLabel: 'حیثیت: کلینک کی تصدیق کے انتظار میں',
    },
    footer: {
      statement:
        'صادق آباد میں ڈاکٹر کائنات امتیاز کی زیرِ نگرانی جلد، لیزر، بالوں اور جمالیاتی مسائل کی انفرادی مشاورت۔',
      exploreTitle: 'اہم صفحات',
      careTitle: 'دیکھ بھال کے شعبے',
      contactTitle: 'کلینک رابطہ',
      privacy: 'پرائیویسی پالیسی',
      terms: 'شرائط و ضوابط',
      bookingPolicy: 'بکنگ پالیسی',
      copyright: 'ڈاکٹر کائنات سکن اینڈ لیزر کلینک۔ جملہ حقوق محفوظ ہیں۔',
    },
  },
};
