import React, { useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ClinicProvider, useClinic } from './context/ClinicContext';
import { BookingProvider } from './context/BookingContext';
import { ToastContainer } from './components/ClinicUI';
import { PublicLayout } from './components/PublicLayout';
import { AdminLayout, AdminRoleGuard } from './components/AdminLayout';
import { ClinicMotionProvider } from './components/motion/MotionPrimitives';

// 17 Public Screens
import { HomePage } from './pages/public/HomePage';
import { TreatmentsCatalogPage } from './pages/public/TreatmentsCatalogPage';
import { TreatmentDetailPage } from './pages/public/TreatmentDetailPage';
import { SkinConcernFinderPage } from './pages/public/SkinConcernFinderPage';
import { AboutClinicPage } from './pages/public/AboutClinicPage';
import { ResultsGalleryPage } from './pages/public/ResultsGalleryPage';
import { ReviewsPage } from './pages/public/ReviewsPage';
import { JournalIndexPage } from './pages/public/JournalIndexPage';
import { JournalArticlePage } from './pages/public/JournalArticlePage';
import { SkinCareLibraryPage } from './pages/public/SkinCareLibraryPage';
import { ContactLocationPage } from './pages/public/ContactLocationPage';
import { FaqPoliciesPage } from './pages/public/FaqPoliciesPage';
import {
  BookingDetailsStep,
  BookingRequestReceivedPage,
  BookingScheduleStep,
  BookingSpecialistStep,
  BookingTreatmentStep,
} from './pages/public/BookingWizardPages';

// 18 Admin Screens
import { AdminSignInPage } from './pages/admin/AdminSignInPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AppointmentCalendarPage } from './pages/admin/AppointmentCalendarPage';
import { AppointmentDetailPage } from './pages/admin/AppointmentDetailPage';
import { TreatmentsManagerPage } from './pages/admin/TreatmentsManagerPage';
import { TreatmentEditorPage } from './pages/admin/TreatmentEditorPage';
import { PackagesManagerPage } from './pages/admin/PackagesManagerPage';
import { PageSectionCustomizerPage } from './pages/admin/PageSectionCustomizerPage';
import { ThemeBrandSettingsPage } from './pages/admin/ThemeBrandSettingsPage';
import { StaffRosterPage } from './pages/admin/StaffRosterPage';
import { StaffProfileSchedulePage } from './pages/admin/StaffProfileSchedulePage';
import { PatientDirectoryPage } from './pages/admin/PatientDirectoryPage';
import { PatientDigitalRecordPage } from './pages/admin/PatientDigitalRecordPage';
import { ReviewsModerationPage } from './pages/admin/ReviewsModerationPage';
import { MediaLibraryPage } from './pages/admin/MediaLibraryPage';
import { JournalManagerPage } from './pages/admin/JournalManagerPage';
import { AnalyticsReportsPage } from './pages/admin/AnalyticsReportsPage';
import { ClinicSettingsAccessPage } from './pages/admin/ClinicSettingsAccessPage';

const ROUTE_SEO: Array<{ match: (path: string) => boolean; title: string; description: string }> = [
  {
    match: (p) => p === '/',
    title: 'Dr. Kaynat Skin & Laser Clinic — Sadiqabad',
    description:
      'Explore skin, laser, hair, and aesthetic care with Dr. Kaynat Imtiaz in Sadiqabad, Pakistan. Request a consultation online or via WhatsApp.',
  },
  {
    match: (p) => p === '/treatments',
    title: 'Treatments & Consultations — Dr. Kaynat Skin & Laser Clinic',
    description:
      'Browse skin, laser, hair, and aesthetic care areas offered at Dr. Kaynat Skin & Laser Clinic in Sadiqabad.',
  },
  {
    match: (p) => p === '/concerns',
    title: 'Skin Concern Finder — Dr. Kaynat Skin & Laser Clinic',
    description:
      'Start with your skin or hair concern to discover relevant clinic consultations and educational guides.',
  },
  {
    match: (p) => p === '/about',
    title: 'About Dr. Kaynat Imtiaz & Clinic — Sadiqabad',
    description:
      'Meet Dr. Kaynat Imtiaz (Dermatology, Aesthetic Physician) and learn about our clinic on Hospital Road, Sadiqabad.',
  },
  {
    match: (p) => p === '/results',
    title: 'Consented Clinical Results — Dr. Kaynat Skin & Laser Clinic',
    description:
      'Patient-consented clinical before and after documentation from Dr. Kaynat Skin & Laser Clinic.',
  },
  {
    match: (p) => p === '/reviews',
    title: 'Patient Reviews — Dr. Kaynat Skin & Laser Clinic',
    description: 'Read clinic-approved and patient-consented feedback and experiences.',
  },
  {
    match: (p) => p === '/journal',
    title: 'Skin & Hair Journal — Dr. Kaynat Skin & Laser Clinic',
    description:
      'Clinician-reviewed skin care, acne, laser, and hair education written for patients in Sadiqabad.',
  },
  {
    match: (p) => p === '/skin-care-library',
    title: 'Product & Ingredient Education Library — Dr. Kaynat Clinic',
    description: 'Informational reference guide on skincare ingredients and routines.',
  },
  {
    match: (p) => p === '/contact',
    title: 'Contact & Location — Dr. Kaynat Skin & Laser Clinic, Sadiqabad',
    description:
      'Visit Dr. Kaynat Skin & Laser Clinic on Hospital Road, near Bilal Dental Clinic, Sadiqabad, or message on WhatsApp 03086283066.',
  },
  {
    match: (p) => p === '/faq',
    title: 'FAQ & Patient Policies — Dr. Kaynat Skin & Laser Clinic',
    description:
      'Answers on online appointment requests, privacy policy, and patient care guidelines.',
  },
  {
    match: (p) => p.startsWith('/book'),
    title: 'Book Consultation Request — Dr. Kaynat Skin & Laser Clinic',
    description:
      'Submit an online consultation request with Dr. Kaynat Imtiaz in Sadiqabad. All requests remain pending until confirmed by the clinic.',
  },
];

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function RouteSeoManager() {
  const { pathname } = useLocation();
  const { publicData } = useClinic();

  useEffect(() => {
    const isAdmin = pathname.startsWith('/admin');
    let title = 'Dr. Kaynat Skin & Laser Clinic — Sadiqabad';
    let description =
      'Explore skin, laser, hair, and aesthetic care at Dr. Kaynat Skin & Laser Clinic in Sadiqabad, Pakistan.';

    if (isAdmin) {
      title = 'Clinic Workspace — Dr. Kaynat Skin & Laser Clinic';
      description = 'Authorized clinic administration workspace.';
    } else if (pathname.startsWith('/treatments/')) {
      const slug = pathname.replace('/treatments/', '');
      const tr = publicData?.treatments.find((t) => t.slug === slug);
      if (tr) {
        title = tr.seo_title || `${tr.title} — Dr. Kaynat Skin & Laser Clinic`;
        description = tr.seo_description || tr.short_description || description;
      }
    } else if (pathname.startsWith('/journal/')) {
      const slug = pathname.replace('/journal/', '');
      const art = publicData?.journalArticles.find((a) => a.slug === slug);
      if (art) {
        title = art.seo_title || `${art.title} — Skin & Hair Journal`;
        description = art.seo_description || art.excerpt || description;
      }
    } else {
      const matched = ROUTE_SEO.find((r) => r.match(pathname));
      if (matched) {
        title = matched.title;
        description = matched.description;
      }
    }

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', isAdmin ? 'noindex, nofollow' : 'index, follow');
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);

    const baseSiteUrl = (import.meta.env.VITE_PUBLIC_SITE_URL || window.location.origin).replace(/\/$/, '');
    const canonicalHref = `${baseSiteUrl}${pathname}`;
    setMetaTag('property', 'og:url', canonicalHref);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!isAdmin) {
      if (!canonicalEl) {
        canonicalEl = document.createElement('link');
        canonicalEl.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalEl);
      }
      canonicalEl.setAttribute('href', canonicalHref);
    } else if (canonicalEl) {
      canonicalEl.remove();
    }
  }, [pathname, publicData]);

  return null;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-[680px] px-5 py-24 text-center">
      <div className="inline-flex items-center justify-center gap-2.5">
        <span aria-hidden="true" className="h-px w-6 bg-[#C81E1E]" />
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#15803D]">
          Dr. Kaynat Skin &amp; Laser Clinic
        </p>
        <span aria-hidden="true" className="h-px w-6 bg-[#C81E1E]" />
      </div>
      <h1 className="mt-3 font-display text-5xl font-medium text-[#111827]">
        Page not found
      </h1>
      <p className="mt-4 text-sm text-[#4B5563] leading-relaxed">
        The page you requested could not be found. Return to the clinic home page or browse our
        clinical treatments.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="h-11 inline-flex items-center rounded-full bg-[#15803D] px-6 text-xs font-semibold text-white hover:bg-[#14532D]"
        >
          Return Home
        </Link>
        <Link
          to="/treatments"
          className="h-11 inline-flex items-center rounded-full border border-[#DCE5DF] bg-white px-6 text-xs font-semibold text-[#111827] hover:border-[#15803D]"
        >
          Browse Treatments
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ClinicMotionProvider>
      <ClinicProvider>
        <BookingProvider>
          <BrowserRouter>
            <RouteSeoManager />
            <ScrollToTop />
            <ToastContainer />
            <Routes>
            {/* 17 Public Website & Booking Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/treatments" element={<TreatmentsCatalogPage />} />
              <Route path="/treatments/:slug" element={<TreatmentDetailPage />} />
              <Route path="/concerns" element={<SkinConcernFinderPage />} />
              <Route path="/about" element={<AboutClinicPage />} />
              <Route path="/results" element={<ResultsGalleryPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/journal" element={<JournalIndexPage />} />
              <Route path="/journal/:slug" element={<JournalArticlePage />} />
              <Route path="/skin-care-library" element={<SkinCareLibraryPage />} />
              <Route path="/contact" element={<ContactLocationPage />} />
              <Route path="/faq" element={<FaqPoliciesPage />} />

              {/* 5 Booking Wizard Screens */}
              <Route path="/book" element={<Navigate to="/book/treatment" replace />} />
              <Route path="/book/treatment" element={<BookingTreatmentStep />} />
              <Route path="/book/specialist" element={<BookingSpecialistStep />} />
              <Route path="/book/schedule" element={<BookingScheduleStep />} />
              <Route path="/book/details" element={<BookingDetailsStep />} />
              <Route path="/book/confirmation" element={<BookingRequestReceivedPage />} />

              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Admin Sign In */}
            <Route path="/admin/login" element={<AdminSignInPage />} />

            {/* 17 Authenticated Admin Workspace Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />

              <Route
                path="appointments"
                element={
                  <AdminRoleGuard
                    allowedRoles={['owner_admin', 'clinic_admin', 'clinician', 'receptionist']}
                  >
                    <AppointmentCalendarPage />
                  </AdminRoleGuard>
                }
              />
              <Route
                path="appointments/:id"
                element={
                  <AdminRoleGuard
                    allowedRoles={['owner_admin', 'clinic_admin', 'clinician', 'receptionist']}
                  >
                    <AppointmentDetailPage />
                  </AdminRoleGuard>
                }
              />

              <Route
                path="treatments"
                element={
                  <AdminRoleGuard
                    allowedRoles={['owner_admin', 'clinic_admin', 'clinician', 'content_editor']}
                  >
                    <TreatmentsManagerPage />
                  </AdminRoleGuard>
                }
              />
              <Route
                path="treatments/new"
                element={
                  <AdminRoleGuard
                    allowedRoles={['owner_admin', 'clinic_admin', 'clinician', 'content_editor']}
                  >
                    <TreatmentEditorPage />
                  </AdminRoleGuard>
                }
              />
              <Route
                path="treatments/:id/edit"
                element={
                  <AdminRoleGuard
                    allowedRoles={['owner_admin', 'clinic_admin', 'clinician', 'content_editor']}
                  >
                    <TreatmentEditorPage />
                  </AdminRoleGuard>
                }
              />

              <Route
                path="packages"
                element={
                  <AdminRoleGuard allowedRoles={['owner_admin', 'clinic_admin']}>
                    <PackagesManagerPage />
                  </AdminRoleGuard>
                }
              />

              <Route
                path="content/pages"
                element={
                  <AdminRoleGuard allowedRoles={['owner_admin', 'clinic_admin', 'content_editor']}>
                    <PageSectionCustomizerPage />
                  </AdminRoleGuard>
                }
              />
              <Route
                path="content/theme"
                element={
                  <AdminRoleGuard allowedRoles={['owner_admin', 'clinic_admin']}>
                    <ThemeBrandSettingsPage />
                  </AdminRoleGuard>
                }
              />

              <Route
                path="staff"
                element={
                  <AdminRoleGuard allowedRoles={['owner_admin', 'clinic_admin']}>
                    <StaffRosterPage />
                  </AdminRoleGuard>
                }
              />
              <Route
                path="staff/:id"
                element={
                  <AdminRoleGuard allowedRoles={['owner_admin', 'clinic_admin']}>
                    <StaffProfileSchedulePage />
                  </AdminRoleGuard>
                }
              />

              <Route
                path="patients"
                element={
                  <AdminRoleGuard
                    allowedRoles={['owner_admin', 'clinic_admin', 'clinician', 'receptionist']}
                  >
                    <PatientDirectoryPage />
                  </AdminRoleGuard>
                }
              />
              <Route
                path="patients/:id"
                element={
                  <AdminRoleGuard
                    allowedRoles={['owner_admin', 'clinic_admin', 'clinician', 'receptionist']}
                  >
                    <PatientDigitalRecordPage />
                  </AdminRoleGuard>
                }
              />

              <Route
                path="reviews"
                element={
                  <AdminRoleGuard allowedRoles={['owner_admin', 'clinic_admin']}>
                    <ReviewsModerationPage />
                  </AdminRoleGuard>
                }
              />
              <Route
                path="media"
                element={
                  <AdminRoleGuard allowedRoles={['owner_admin', 'clinic_admin', 'content_editor']}>
                    <MediaLibraryPage />
                  </AdminRoleGuard>
                }
              />
              <Route
                path="journal"
                element={
                  <AdminRoleGuard
                    allowedRoles={['owner_admin', 'clinic_admin', 'clinician', 'content_editor']}
                  >
                    <JournalManagerPage />
                  </AdminRoleGuard>
                }
              />
              <Route
                path="analytics"
                element={
                  <AdminRoleGuard
                    allowedRoles={['owner_admin', 'clinic_admin', 'clinician', 'receptionist']}
                  >
                    <AnalyticsReportsPage />
                  </AdminRoleGuard>
                }
              />
              <Route
                path="settings"
                element={
                  <AdminRoleGuard allowedRoles={['owner_admin', 'clinic_admin']}>
                    <ClinicSettingsAccessPage />
                  </AdminRoleGuard>
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </BookingProvider>
    </ClinicProvider>
    </ClinicMotionProvider>
  );
}
