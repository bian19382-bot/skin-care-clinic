import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, Expand, MapPin, MessageCircle, X } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { ClinicPhotoFrame } from '../../components/EditorialVisuals';
import { Reveal } from '../../components/motion/MotionPrimitives';
import { motionTokens } from '../../components/motion/motionTokens';
import { buildWhatsAppHref, resolveSiteBannerMediaId } from '../../lib/clinic-rules';

const CLINIC_TOUR_SLOTS = [
  { id: 'reception', bannerKey: 'about_reception_media_id', title: 'Reception & Patient Waiting Area', titleUr: 'استقبالیہ اور ویٹنگ ایریا', sublabel: 'Reception & patient waiting area' },
  { id: 'consultation', bannerKey: 'about_consultation_media_id', title: 'Consultation Room', titleUr: 'مشاورتی کمرہ', sublabel: 'Consultation room' },
  { id: 'suite', bannerKey: 'about_suite_media_id', title: 'Treatment & Care Suite', titleUr: 'علاج اور دیکھ بھال کا کمرہ', sublabel: 'Treatment & care suite' },
];

export function AboutClinicPage() {
  const { locale, publicData, t } = useClinic();
  const [lightboxSlot, setLightboxSlot] = useState<(typeof CLINIC_TOUR_SLOTS)[number] | null>(null);
  const clinic = publicData?.clinicSettings;
  const staff = publicData?.staffMembers || [];
  const drKaynat = staff[0];

  const whatsappHref = buildWhatsAppHref(
    clinic?.whatsapp || '03086283066',
    'Assalam-o-Alaikum, I would like to learn more about Dr. Kaynat Skin & Laser Clinic.',
  );

  useEffect(() => {
    if (!lightboxSlot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxSlot(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxSlot]);

  return (
    <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-10 lg:py-16 space-y-16">
      {/* Clinician Spotlight */}
      <section className="grid gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-5">
          <ClinicPhotoFrame
            mediaId={drKaynat?.portrait_media_id || clinic?.doctor_portrait_media_id}
            label="Replace with clinic photo"
            sublabel="Dr. Kaynat Imtiaz — clinic portrait"
            aspectClass="aspect-[4/5]"
            variant="doctor"
          />
        </div>
        <div className="lg:col-span-7">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
              {t.pages.aboutEyebrow}
            </p>
          </div>
          <h1 className="mt-2 font-display text-[38px] leading-[44px] lg:text-[56px] lg:leading-[60px] font-medium tracking-[-0.02em] text-[#111827]">
            {clinic?.doctor_display_name || t.pages.aboutTitle}
          </h1>
          <p className="mt-2 text-base font-medium text-[#15803D]">
            {clinic?.professional_description || 'Dermatology, Aesthetic Physician'} ·{' '}
            {clinic?.experience_years ?? 5}{' '}
            {locale === 'ur' ? 'سال کا تجربہ' : "years' experience"}
          </p>

          <p className="mt-5 text-base text-[#4B5563] leading-relaxed max-w-2xl">
            {drKaynat?.bio ||
              'Providing calm, individualized consultations for skin, laser, hair, and aesthetic concerns at Dr. Kaynat Skin & Laser Clinic in Sadiqabad.'}
          </p>

          {drKaynat?.credentials && drKaynat.credentials.length > 0 && (
            <div className="mt-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#111827]">
                {locale === 'ur' ? 'تصدیق شدہ اسناد' : 'Verified Credentials'}
              </h2>
              <ul className="mt-2 list-disc list-inside text-sm text-[#4B5563] space-y-1">
                {drKaynat.credentials.map((cred) => (
                  <li key={cred}>{cred}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/book/treatment"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#15803D] px-7 text-sm font-semibold text-white hover:bg-[#14532D] transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>{t.hero.bookCta}</span>
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#16A34A] px-6 text-sm font-semibold text-white hover:bg-[#15803D] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.common.whatsappClinic}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Clinic Tour Photography Slots with Interactive Lightbox */}
      <Reveal className="border-t-2 border-[#C81E1E]/40 pt-12">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
              {locale === 'ur' ? 'کلینک کا ماحول' : 'Clinic Environment'}
            </p>
          </div>
          <h2 className="mt-2 font-display text-[34px] lg:text-[42px] font-medium text-[#111827]">
            {locale === 'ur' ? 'صادق آباد میں پُرسکون طبی ماحول' : 'A calm clinical setting in Sadiqabad'}
          </h2>
          <p className="mt-2 text-sm text-[#4B5563] flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#C81E1E] shrink-0" />
            <span>{clinic?.address || 'Hospital Road, near Bilal Dental Clinic, Sadiqabad, Pakistan'}</span>
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {CLINIC_TOUR_SLOTS.map((slot) => {
            const slotMediaId = resolveSiteBannerMediaId(clinic, slot.bannerKey);
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => setLightboxSlot(slot)}
                aria-label={`Inspect ${slot.title}`}
                className="group relative text-left rounded-[24px] focus-visible:outline-2 focus-visible:outline-[#15803D]"
              >
                <ClinicPhotoFrame
                  mediaId={slotMediaId}
                  label="Replace with clinic photo"
                  sublabel={locale === 'ur' ? slot.titleUr : slot.sublabel}
                  aspectClass="aspect-[4/3]"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#15803D] text-white shadow-sm opacity-95 group-hover:scale-105 transition-transform"
                >
                  <Expand className="w-4 h-4" />
                </span>
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* Clinic Tour Lightbox */}
      <AnimatePresence>
        {lightboxSlot && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxSlot.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/65 backdrop-blur-xs p-4"
            onClick={() => setLightboxSlot(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 6 }}
              transition={{ duration: 0.24, ease: motionTokens.easeLuxury }}
              className="w-full max-w-[720px] rounded-[28px] border border-[#DCE5DF] bg-white p-5 sm:p-7 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
                    Clinic Environment Slot
                  </p>
                  <h3 className="font-display text-2xl font-medium text-[#111827]">
                    {locale === 'ur' ? lightboxSlot.titleUr : lightboxSlot.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxSlot(null)}
                  aria-label="Close lightbox"
                  className="h-10 w-10 inline-flex items-center justify-center rounded-full bg-[#15803D] text-white hover:bg-[#14532D] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ClinicPhotoFrame
                mediaId={resolveSiteBannerMediaId(clinic, lightboxSlot.bannerKey)}
                label="Replace with clinic photo"
                sublabel={lightboxSlot.sublabel}
                aspectClass="aspect-[16/10]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
