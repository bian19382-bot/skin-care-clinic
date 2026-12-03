import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, Globe, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { buildWhatsAppHref } from '../lib/clinic-rules';
import { PageTransition, ScrollProgressBar } from './motion/MotionPrimitives';
import { motionTokens } from './motion/motionTokens';

function ClinicBrandMark({
  logoUrl,
  alt,
}: {
  logoUrl?: string | null;
  alt: string;
}) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={alt}
        className="h-9 w-9 rounded-xl border border-[#DCE5DF] object-cover shrink-0 bg-white"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#15803D]/25 bg-[#ECFDF5] shadow-xs"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
        <rect x="10" y="4" width="4" height="16" rx="1" fill="#C81E1E" />
        <rect x="4" y="10" width="16" height="4" rx="1" fill="#C81E1E" />
      </svg>
    </span>
  );
}

export function PublicLayout() {
  const { locale, setLocale, t, publicData } = useClinic();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeDrawerRef = useRef<HTMLButtonElement | null>(null);

  const clinic = publicData?.clinicSettings;
  const phone = clinic?.phone || '03086283066';
  const whatsappHref = buildWhatsAppHref(
    clinic?.whatsapp || phone,
    'Assalam-o-Alaikum, I would like to enquire about an appointment at Dr. Kaynat Skin & Laser Clinic.',
  );

  const logoAsset = clinic?.logo_media_id
    ? publicData?.publicMedia.find((m) => m.id === clinic.logo_media_id)
    : null;

  const isBookingRoute = location.pathname.startsWith('/book');

  const openingHoursSummary = React.useMemo(() => {
    if (!clinic?.opening_hours_configured || !clinic?.opening_hours) return null;
    const entries = Object.entries(clinic.opening_hours);
    if (entries.length === 0) return null;
    const openDays = entries.filter(([, v]) => !v.closed);
    if (openDays.length === 0) return null;
    return openDays.map(([day, v]) => `${day.slice(0, 3)}: ${v.open}–${v.close}`);
  }, [clinic?.opening_hours_configured, clinic?.opening_hours]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    closeDrawerRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        menuTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/treatments', label: t.nav.treatments },
    { to: '/about', label: t.nav.about },
    { to: '/results', label: t.nav.results },
    { to: '/journal', label: t.nav.journal },
    { to: '/contact', label: t.nav.contact },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#111827]">
      <ScrollProgressBar />
      {/* Top Medical Red Clinic Bar */}
      <div className="bg-[#C81E1E] text-white text-xs border-b border-[#991B1B]">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 md:px-8 lg:px-12 py-2">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-block h-2 w-2 rounded-full bg-white shrink-0" aria-hidden="true" />
            <span className="truncate font-medium">
              {clinic?.address || 'Hospital Road, near Bilal Dental Clinic, Sadiqabad'}
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0 font-semibold">
            <a href={`tel:${phone}`} className="inline-flex items-center gap-1.5 text-white hover:underline whitespace-nowrap">
              <Phone className="w-3.5 h-3.5" />
              <span>{phone}</span>
            </a>
            <span className="hidden sm:inline text-white/85 whitespace-nowrap">
              {locale === 'ur' ? 'انفرادی طبی مشاورت' : 'Personalized Dermatology & Laser Care'}
            </span>
          </div>
        </div>
      </div>

      {/* Sticky Glass Header: 82px desktop / 68px mobile */}
      <header
        className={`sticky top-0 z-40 transition-all duration-200 border-t-[3px] border-t-[#C81E1E] ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-b-2 border-[#C81E1E]/30 shadow-[0_6px_24px_rgba(17,24,39,0.06)]'
            : 'bg-white/95 backdrop-blur-xs border-b border-[#DCE5DF]/80'
        }`}
      >
        <div className="mx-auto flex h-[68px] lg:h-[82px] max-w-[1240px] items-center justify-between gap-8 px-5 md:px-8 lg:px-12">
          {/* Zone 1: Clinic Medical Mark + Wordmark */}
          <Link
            to="/"
            className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 group"
          >
            <ClinicBrandMark
              logoUrl={logoAsset?.data_url}
              alt={clinic?.brand_name || 'Dr. Kaynat Skin & Laser Clinic'}
            />
            <span className="flex flex-col leading-none">
              <span className="font-display text-[24px] lg:text-[29px] font-medium tracking-[-0.02em] text-[#111827] group-hover:text-[#15803D] transition-colors">
                Dr. Kaynat
              </span>
              <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#C81E1E]">
                SKIN &amp; LASER CLINIC
              </span>
            </span>
          </Link>

          {/* Zone 2: Primary navigation links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4B5563]"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#C81E1E] after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:bg-[#C81E1E] after:origin-left rtl:after:origin-right after:transition-transform after:duration-200 ${
                    isActive
                      ? 'text-[#C81E1E] font-semibold after:scale-x-100'
                      : 'after:scale-x-0 hover:after:scale-x-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Language toggle + Primary CTA (desktop) / Menu toggle (mobile) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setLocale(locale === 'en' ? 'ur' : 'en')}
              aria-label="Switch language between English and Urdu"
              className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              <Globe className="w-3.5 h-3.5 text-white" strokeWidth={1.6} />
              <span>{locale === 'en' ? 'EN | اردو' : 'اردو | EN'}</span>
            </button>

            <Link
              to="/book/treatment"
              className="hidden lg:inline-flex h-12 items-center justify-center rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(21,128,61,0.18)] hover:bg-[#14532D] transition-all whitespace-nowrap shrink-0"
            >
              {t.nav.book}
            </Link>

            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-full bg-[#15803D] text-white hover:bg-[#14532D] transition-colors"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 lg:hidden flex justify-end bg-[#111827]/45 backdrop-blur-xs"
            onClick={() => {
              setDrawerOpen(false);
              menuTriggerRef.current?.focus();
            }}
          >
            <motion.div
              initial={{ x: 24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 24, opacity: 0 }}
              transition={{ duration: 0.28, ease: motionTokens.easeLuxury }}
              className="h-full w-full max-w-sm bg-white p-6 flex flex-col justify-between shadow-2xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-[#DCE5DF]">
                  <div className="inline-flex items-center gap-2.5">
                    <ClinicBrandMark
                      logoUrl={logoAsset?.data_url}
                      alt={clinic?.brand_name || 'Dr. Kaynat Skin & Laser Clinic'}
                    />
                    <span className="font-display text-2xl font-medium text-[#111827]">
                      Dr. Kaynat
                    </span>
                  </div>
                    <button
                    ref={closeDrawerRef}
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      menuTriggerRef.current?.focus();
                    }}
                    aria-label="Close navigation menu"
                    className="h-11 w-11 inline-flex items-center justify-center rounded-full bg-[#15803D] text-white hover:bg-[#14532D] transition-colors"
                  >
                    <X className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-1">
                  {[
                    ...navItems,
                    { to: '/concerns', label: t.nav.concerns },
                    { to: '/skin-care-library', label: t.nav.library },
                    { to: '/faq', label: t.nav.faq },
                  ].map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        `min-h-[44px] flex items-center rounded-[12px] px-4 py-2.5 text-base font-medium transition-colors ${
                          isActive
                            ? 'bg-[#C81E1E] text-white font-semibold'
                            : 'text-[#111827] hover:bg-[#FEF2F2] hover:text-[#C81E1E]'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </nav>
              </div>

              <div className="pt-6 mt-6 border-t border-[#DCE5DF] space-y-3">
                <button
                  type="button"
                  onClick={() => setLocale(locale === 'en' ? 'ur' : 'en')}
                  className="w-full h-11 rounded-full bg-[#15803D] text-sm font-semibold text-white hover:bg-[#14532D] flex items-center justify-center gap-2 transition-colors"
                >
                  <Globe className="w-4 h-4 text-white" />
                  <span>{locale === 'en' ? 'Switch to اردو (RTL)' : 'Switch to English (LTR)'}</span>
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 rounded-full bg-[#16A34A] text-sm font-semibold text-white hover:bg-[#15803D] flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t.common.whatsappClinic}</span>
                </a>

                <Link
                  to="/book/treatment"
                  className="w-full h-12 rounded-full bg-[#15803D] text-sm font-semibold text-white hover:bg-[#14532D] flex items-center justify-center gap-2 transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{t.nav.book}</span>
                </Link>

                <Link
                  to="/admin"
                  className="w-full h-10 rounded-full border border-[#15803D] bg-[#ECFDF5] text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white flex items-center justify-center transition-colors"
                >
                  {locale === 'ur' ? 'ایڈمن پینل' : 'Admin Panel'}
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Page Content */}
      <main className="flex-1">
        <PageTransition routeKey={location.pathname} variant="public">
          <Outlet />
        </PageTransition>
      </main>

      {/* Floating Tablet/Mobile Consultation Pill */}
      {!isBookingRoute && scrolled && (
        <Link
          to="/book/treatment"
          className="inline-flex lg:hidden fixed bottom-5 end-5 z-30 h-11 items-center gap-2 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white shadow-[0_20px_60px_rgba(17,24,39,0.16)] hover:bg-[#14532D] transition-all"
        >
          <Calendar className="w-4 h-4" strokeWidth={1.5} />
          <span>{t.nav.book}</span>
        </Link>
      )}

      {/* Global Footer */}
      <footer className="bg-[#F7FAF8] border-t-4 border-t-[#C81E1E] border-b border-[#DCE5DF] text-[#111827] mt-16">
        <div className="bg-[#C81E1E] text-white text-xs">
          <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <span className="font-semibold tracking-wide">
              {clinic?.brand_name || 'Dr. Kaynat Skin & Laser Clinic'} · Sadiqabad
            </span>
            <span className="text-white/90">
              {locale === 'ur' ? 'احتیاط، رازداری اور مستند ڈرماٹولوجی' : 'Privacy-respecting clinical consultations'}
            </span>
          </div>
        </div>
        <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-14">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-3">
                <ClinicBrandMark
                  logoUrl={logoAsset?.data_url}
                  alt={clinic?.brand_name || 'Dr. Kaynat Skin & Laser Clinic'}
                />
                <div>
                  <div className="font-display text-3xl font-medium text-[#111827] leading-none">
                    Dr. Kaynat
                  </div>
                  <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C81E1E]">
                    SKIN &amp; LASER CLINIC
                  </div>
                </div>
              </div>
              <p className="mt-4 text-sm text-[#4B5563] leading-relaxed">{t.footer.statement}</p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#111827]">
                {t.footer.exploreTitle}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#4B5563]">
                <li><Link to="/treatments" className="hover:text-[#15803D]">{t.nav.treatments}</Link></li>
                <li><Link to="/concerns" className="hover:text-[#15803D]">{t.nav.concerns}</Link></li>
                <li><Link to="/about" className="hover:text-[#15803D]">{t.nav.about}</Link></li>
                <li><Link to="/results" className="hover:text-[#15803D]">{t.nav.results}</Link></li>
                <li><Link to="/reviews" className="hover:text-[#15803D]">{locale === 'ur' ? 'مریضوں کے تاثرات' : 'Patient Reviews'}</Link></li>
                <li><Link to="/journal" className="hover:text-[#15803D]">{t.nav.journal}</Link></li>
                <li><Link to="/skin-care-library" className="hover:text-[#15803D]">{t.nav.library}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#111827]">
                {t.footer.careTitle}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#4B5563]">
                <li><Link to="/treatments?category=skin-treatments" className="hover:text-[#15803D]">{locale === 'ur' ? 'جلد کا علاج' : 'Skin Treatments'}</Link></li>
                <li><Link to="/treatments?category=laser-treatments" className="hover:text-[#15803D]">{locale === 'ur' ? 'لیزر علاج' : 'Laser Treatments'}</Link></li>
                <li><Link to="/treatments?category=hair-treatments" className="hover:text-[#15803D]">{locale === 'ur' ? 'بالوں کا علاج' : 'Hair Treatments'}</Link></li>
                <li><Link to="/treatments?category=aesthetic-treatments" className="hover:text-[#15803D]">{locale === 'ur' ? 'جمالیاتی علاج' : 'Aesthetic Treatments'}</Link></li>
                <li><Link to="/faq" className="hover:text-[#15803D]">{t.nav.faq}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#111827]">
                {t.footer.contactTitle}
              </h3>
              <div className="mt-4 space-y-2.5 text-sm text-[#4B5563]">
                <p>{clinic?.address || 'Hospital Road, near Bilal Dental Clinic, Sadiqabad, Pakistan'}</p>
                <p>
                  <a href={`tel:${phone}`} className="inline-flex items-center gap-1.5 text-[#111827] font-medium hover:text-[#15803D]">
                    <Phone className="w-3.5 h-3.5 text-[#C81E1E]" />
                    <span>{phone}</span>
                  </a>
                </p>
                <p>
                  <a href={`mailto:${clinic?.email || 'klineliv78@gmail.com'}`} className="hover:text-[#15803D]">
                    {clinic?.email || 'klineliv78@gmail.com'}
                  </a>
                </p>
                {openingHoursSummary ? (
                  <div className="pt-1 text-xs text-[#4B5563] space-y-0.5">
                    <div className="font-semibold text-[#15803D]">
                      {locale === 'ur' ? 'کلینک کے اوقات:' : 'Clinic Hours:'}
                    </div>
                    <div className="leading-relaxed">{openingHoursSummary.slice(0, 4).join(' · ')}</div>
                  </div>
                ) : (
                  <p className="text-xs text-[#4B5563]">{t.common.hoursUnconfigured}</p>
                )}
                <div className="pt-2 flex flex-wrap gap-3 text-xs font-semibold text-[#15803D]">
                  {clinic?.instagram_url && (
                    <a href={clinic.instagram_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Instagram
                    </a>
                  )}
                  {clinic?.facebook_url && (
                    <a href={clinic.facebook_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Facebook
                    </a>
                  )}
                  {clinic?.youtube_url && (
                    <a href={clinic.youtube_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      YouTube
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#DCE5DF] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#4B5563]">
            <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
            <div className="flex flex-wrap items-center gap-5">
              <Link to="/faq#privacy" className="hover:text-[#111827]">{t.footer.privacy}</Link>
              <Link to="/faq#terms" className="hover:text-[#111827]">{t.footer.terms}</Link>
              <Link to="/faq#booking-policy" className="hover:text-[#111827]">{t.footer.bookingPolicy}</Link>
              <Link to="/admin" className="font-medium text-[#15803D] hover:underline">
                {locale === 'ur' ? 'ایڈمن پینل' : 'Admin Panel'}
              </Link>
              <button
                type="button"
                onClick={() => setLocale(locale === 'en' ? 'ur' : 'en')}
                className="rounded-full bg-[#15803D] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors"
              >
                {locale === 'en' ? 'اردو' : 'English'}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
