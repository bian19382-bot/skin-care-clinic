import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Calendar, Globe, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { ClinicPhotoFrame } from '../EditorialVisuals';
import { BeforeAfterSlider } from '../ClinicUI';
import { Reveal, RevealGroup, RevealItem } from '../motion/MotionPrimitives';
import { motionTokens } from '../motion/motionTokens';
import { buildWhatsAppHref, formatPublicPrice, resolveSiteBannerMediaId } from '../../lib/clinic-rules';
import type { ContentSection } from '../../types/clinic';

const CONCERN_TILES = [
  { key: 'Acne', ur: 'ایکنی', desc: 'Breakouts & oil balance', descUr: 'دانے اور تیل کا توازن' },
  { key: 'Acne Scars', ur: 'ایکنی کے نشانات', desc: 'Post-acne texture care', descUr: 'دانوں کے نشانات کی دیکھ بھال' },
  { key: 'Visible Pores', ur: 'کھلے مسام', desc: 'Pore & surface refinement', descUr: 'مسام اور جلد کی ہمواری' },
  { key: 'Dark Circles', ur: 'سیاہ حلقے', desc: 'Under-eye assessment', descUr: 'آنکھوں کے نیچے سیاہی کا معائنہ' },
  { key: 'Hair Loss', ur: 'بالوں کا گرنا', desc: 'Scalp & shedding support', descUr: 'بالوں اور سر کی جلد کا علاج' },
  { key: 'Pigmentation', ur: 'پیگمنٹیشن', desc: 'Even tone & sun care', descUr: 'داغ دھبے اور دھوپ سے تحفظ' },
];

function getVariantSurfaceClass(variant?: ContentSection['theme_variant']) {
  if (variant === 'soft-sage') return 'bg-[#ECFDF5]/80 border-y border-[#DCE5DF]';
  if (variant === 'soft-sand') return 'bg-[#F7FAF8] border-y border-[#DCE5DF]';
  if (variant === 'soft-red') return 'bg-[#FEF2F2]/75 border-y border-[#FECACA]';
  if (variant === 'dark-sage') return 'bg-[#14532D] text-white';
  return '';
}

export function HeroSectionTemplate({ section }: { section?: ContentSection }) {
  const { locale, t, publicData } = useClinic();
  const clinic = publicData?.clinicSettings;
  const heroCopy = section ? (locale === 'ur' ? section.content_ur : section.content_en) : null;
  const preset = section?.preset || section?.section_type || 'hero_split';

  const eyebrow = heroCopy?.eyebrow || t.hero.eyebrow;
  const headline = heroCopy?.headline || t.hero.headline;
  const subcopy = heroCopy?.subcopy || t.hero.subcopy;
  const primaryCta = heroCopy?.primaryCta || t.hero.bookCta;
  const secondaryCta = heroCopy?.secondaryCta || t.hero.exploreCta;
  const heroMediaId = resolveSiteBannerMediaId(clinic, 'hero_banner_media_id', clinic?.doctor_portrait_media_id);

  if (preset === 'hero_centered') {
    return (
      <section className={`mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 pt-10 pb-16 lg:pt-16 lg:pb-24 ${getVariantSurfaceClass(section?.theme_variant)}`}>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: motionTokens.easeLuxury }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center justify-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">{eyebrow}</p>
            <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
          </div>
          <h1 className="mt-4 font-display text-[42px] leading-[46px] sm:text-[56px] sm:leading-[60px] lg:text-[68px] lg:leading-[72px] font-medium tracking-[-0.03em] text-[#111827] text-balance">
            {headline}
          </h1>
          <p className="mt-5 mx-auto max-w-2xl text-base lg:text-lg text-[#4B5563] leading-relaxed">
            {subcopy}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3.5">
            <Link
              to="/book/treatment"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#15803D] px-7 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(21,128,61,0.18)] hover:bg-[#14532D] hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <Calendar className="w-4 h-4" strokeWidth={1.5} />
              <span>{primaryCta}</span>
            </Link>
            <Link
              to="/treatments"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#15803D] bg-[#ECFDF5] px-7 text-sm font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>{secondaryCta}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
            </Link>
          </div>
          <p className="mt-4 text-xs text-[#4B5563]">{t.common.pendingNote}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.1, ease: motionTokens.easeLuxury }}
          className="mt-10 mx-auto max-w-4xl"
        >
          <ClinicPhotoFrame
            mediaId={heroMediaId}
            label="Replace with clinic photo"
            sublabel="Editorial clinic interior or approved portrait of Dr. Kaynat Imtiaz"
            aspectClass="aspect-[16/9]"
            fit="contain"
          />
        </motion.div>
      </section>
    );
  }

  if (preset === 'hero_overlay') {
    const media = heroMediaId
      ? publicData?.publicMedia.find((m) => m.id === heroMediaId)
      : null;

    return (
      <section className="mx-auto max-w-[1360px] px-5 md:px-8 lg:px-12 pt-6 pb-14 lg:pt-8 lg:pb-20">
        <div className="relative overflow-hidden rounded-[28px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-[#14532D] text-white min-h-[480px] lg:min-h-[560px] flex items-end">
          {media?.data_url ? (
            <>
              <img
                src={media.data_url}
                alt={media.alt_text_en || 'Dr. Kaynat Skin & Laser Clinic'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B2E1A]/90 via-[#0F3D24]/50 to-[#0B2E1A]/20"
              />
            </>
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-[#0F3D24] via-[#15803D] to-[#14532D]"
            />
          )}

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: motionTokens.easeLuxury }}
            className="relative z-10 max-w-3xl p-8 sm:p-12 lg:p-16"
          >
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#EF4444]" />
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#BBF7D0]">
                {eyebrow}
              </p>
            </div>
            <h1 className="mt-4 font-display text-[40px] leading-[44px] sm:text-[54px] sm:leading-[58px] lg:text-[64px] lg:leading-[68px] font-medium tracking-[-0.025em] text-balance">
              {headline}
            </h1>
            <p className="mt-4 max-w-xl text-base lg:text-lg text-white/90 leading-relaxed">
              {subcopy}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
              <Link
                to="/book/treatment"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#15803D] px-7 text-sm font-semibold text-white hover:bg-[#14532D] hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-lg"
              >
                <Calendar className="w-4 h-4" strokeWidth={1.5} />
                <span>{primaryCta}</span>
              </Link>
              <Link
                to="/treatments"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#16A34A] border border-white/30 px-7 text-sm font-semibold text-white hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{secondaryCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
              </Link>
            </div>
            <p className="mt-4 text-xs text-white/80">{t.common.pendingNote}</p>
          </motion.div>
        </div>
      </section>
    );
  }

  // Default: hero_split (Medical White / Green / Red)
  return (
    <section className={`mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 pt-8 pb-14 lg:pt-12 lg:pb-20 ${getVariantSurfaceClass(section?.theme_variant)}`}>
      <div className="grid gap-8 lg:gap-10 lg:grid-cols-12 lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: motionTokens.easeLuxury }}
          className="lg:col-span-5 flex flex-col justify-center"
        >
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
              {eyebrow}
            </p>
          </div>
          <h1 className="mt-4 font-display text-[40px] leading-[44px] sm:text-[52px] sm:leading-[56px] lg:text-[60px] lg:leading-[64px] font-medium tracking-[-0.03em] text-[#111827] text-balance">
            {headline}
          </h1>
          <p className="mt-5 max-w-xl text-base lg:text-lg text-[#4B5563] leading-relaxed">
            {subcopy}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
            <Link
              to="/book/treatment"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#15803D] px-7 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(21,128,61,0.18)] hover:bg-[#14532D] hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <Calendar className="w-4 h-4" strokeWidth={1.5} />
              <span>{primaryCta}</span>
            </Link>
            <Link
              to="/treatments"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#15803D] bg-[#ECFDF5] px-7 text-sm font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>{secondaryCta}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
            </Link>
          </div>
          <p className="mt-4 text-xs text-[#4B5563]">{t.common.pendingNote}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, ease: motionTokens.easeLuxury }}
          className="lg:col-span-7 flex flex-col gap-3"
        >
          <ClinicPhotoFrame
            mediaId={heroMediaId}
            label="Replace with clinic photo"
            sublabel="Editorial clinic interior or approved portrait of Dr. Kaynat Imtiaz"
            aspectClass="aspect-[16/10]"
            fit="contain"
            className="w-full"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[#DCE5DF] border-t-[3px] border-t-[#C81E1E] bg-white px-5 py-3 shadow-[0_8px_24px_rgba(17,24,39,0.05)]">
            <div className="font-display text-xl sm:text-2xl font-medium text-[#111827]">
              {t.hero.experienceLabel}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#4B5563]">
              <MapPin className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.6} />
              <span>{t.hero.locationLabel}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function TrustStripTemplate() {
  const { t } = useClinic();
  return (
    <section className="border-y border-[#991B1B] bg-[#C81E1E] text-white">
      <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-4 flex flex-wrap items-center justify-between gap-4 text-sm font-medium text-white">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-white" strokeWidth={1.8} />
          <span>{t.trust.city}</span>
        </div>
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-white" strokeWidth={1.8} />
          <span>{t.trust.languages}</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-white" strokeWidth={1.8} />
          <span>{t.trust.requests}</span>
        </div>
      </div>
    </section>
  );
}

export function ConcernsPreviewTemplate({ section }: { section?: ContentSection }) {
  const { locale } = useClinic();
  const navigate = useNavigate();

  return (
    <Reveal className={`mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-16 lg:py-28 ${getVariantSurfaceClass(section?.theme_variant)}`}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
              {locale === 'ur' ? 'مسائل کی رہنمائی' : 'Concern Finder'}
            </p>
          </div>
          <h2 className="mt-2 font-display text-[34px] leading-[40px] lg:text-[48px] lg:leading-[54px] font-medium tracking-[-0.02em] text-balance">
            {locale === 'ur'
              ? section?.content_ur.title || 'اپنی جلد یا بالوں کی ضرورت سے آغاز کریں'
              : section?.content_en.title || 'Start with your skin or hair concern'}
          </h2>
          <p className="mt-2 max-w-2xl text-sm lg:text-base text-[#4B5563]">
            {locale === 'ur'
              ? section?.content_ur.subtitle || 'مربوط مشاورت اور تعلیمی رہنمائی دیکھنے کے لیے منتخب کریں۔'
              : section?.content_en.subtitle ||
                'Select a concern to view published clinic consultations and educational guidance.'}
          </p>
        </div>
        <Link
          to="/concerns"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:underline whitespace-nowrap shrink-0"
        >
          <span>{locale === 'ur' ? 'تمام مسائل دیکھیں' : 'Open Concern Finder'}</span>
          <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
        </Link>
      </div>

      <RevealGroup className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4" stagger={motionTokens.stagger.tight}>
        {CONCERN_TILES.map((tile, idx) => (
          <RevealItem key={tile.key}>
            <button
              type="button"
              onClick={() => navigate(`/concerns?concern=${encodeURIComponent(tile.key)}`)}
              className="w-full h-full group rounded-[20px] border border-[#15803D]/35 bg-[#F0FDF4]/60 p-5 text-left rtl:text-right hover:border-[#15803D] hover:bg-[#15803D] hover:text-white hover:-translate-y-1 transition-all shadow-[0_8px_24px_rgba(21,128,61,0.06)]"
            >
              <div className="text-[11px] font-bold tabular-nums text-[#C81E1E] group-hover:text-white/90 mb-2">
                {String(idx + 1).padStart(2, '0')}.
              </div>
              <div className="text-base font-semibold text-[#15803D] group-hover:text-white">
                {locale === 'ur' ? tile.ur : tile.key}
              </div>
              <div className="mt-1.5 text-xs text-[#4B5563] group-hover:text-white/90 leading-snug">
                {locale === 'ur' ? tile.descUr : tile.desc}
              </div>
            </button>
          </RevealItem>
        ))}
      </RevealGroup>
    </Reveal>
  );
}

export function TreatmentsSectionTemplate({ section }: { section?: ContentSection }) {
  const { locale, t, publicData, loadingPublic } = useClinic();
  const featuredTreatments = (publicData?.treatments || []).filter((tr) => tr.featured).slice(0, 4);
  const categories = publicData?.serviceCategories || [];
  const preset = section?.preset || section?.section_type || 'services_bento';
  const surfaceBg =
    section?.theme_variant && section.theme_variant !== 'soft-sand'
      ? getVariantSurfaceClass(section.theme_variant)
      : 'bg-[#F7FAF8] border-y border-[#DCE5DF]';

  return (
    <section className={`${surfaceBg} py-16 lg:py-28`}>
      <Reveal className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
                {locale === 'ur' ? 'دیکھ بھال کے شعبے' : 'Areas of Care'}
              </p>
            </div>
            <h2 className="mt-2 font-display text-[34px] leading-[40px] lg:text-[48px] lg:leading-[54px] font-medium tracking-[-0.02em] text-balance">
              {locale === 'ur'
                ? section?.content_ur.title || 'توجہ کے اہم شعبے'
                : section?.content_en.title || 'Focused Areas of Care'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm lg:text-base text-[#4B5563]">
              {t.common.consultationNote}
            </p>
          </div>
          <Link
            to="/treatments"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{locale === 'ur' ? 'تمام علاج دیکھیں' : 'All treatments'}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
          </Link>
        </div>

        {loadingPublic ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[1, 2].map((n) => (
              <div key={n} className="h-64 rounded-[24px] bg-white border border-[#DCE5DF] animate-pulse" />
            ))}
          </div>
        ) : preset === 'services_list' ? (
          <div className="mt-10 divide-y divide-[#DCE5DF] rounded-[24px] border border-[#DCE5DF] bg-white px-6 sm:px-8">
            {featuredTreatments.map((item, idx) => {
              const cat = categories.find((c) => c.id === item.category_id);
              const priceLabel = formatPublicPrice(item);
              return (
                <article key={item.id} className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-[#4B5563]">
                      <span className="font-bold text-[#C81E1E] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{locale === 'ur' && cat?.name_ur ? cat.name_ur : cat?.name || 'Care'}</span>
                      {item.duration_minutes ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.duration_minutes} min</span>
                        </>
                      ) : null}
                      {priceLabel ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#15803D] tabular-nums">{priceLabel}</span>
                        </>
                      ) : null}
                    </div>
                    <h3 className="font-display text-2xl font-medium text-[#111827]">
                      {locale === 'ur' && item.title_ur ? item.title_ur : item.title}
                    </h3>
                    <p className="text-sm text-[#4B5563] max-w-2xl">{item.short_description}</p>
                  </div>
                  <Link
                    to={`/treatments/${item.slug}`}
                    className="group inline-flex h-10 items-center gap-1.5 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
                  >
                    <span>{t.common.viewDetails}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </Link>
                </article>
              );
            })}
          </div>
        ) : (
          <RevealGroup className="mt-10 grid gap-6 lg:grid-cols-12">
            {featuredTreatments.map((item, idx) => {
              const cat = categories.find((c) => c.id === item.category_id);
              const priceLabel = formatPublicPrice(item);
              const isLead = idx === 0 && featuredTreatments.length >= 3;
              const colSpanClass = isLead
                ? 'lg:col-span-7'
                : featuredTreatments.length >= 3 && idx === 1
                  ? 'lg:col-span-5'
                  : 'lg:col-span-6';
              return (
                <RevealItem key={item.id} className={colSpanClass}>
                  <article
                    className="h-full group rounded-[24px] border border-[#DCE5DF] bg-white p-6 flex flex-col justify-between shadow-[0_8px_24px_rgba(17,24,39,0.04)] hover:-translate-y-1 hover:border-[#15803D] transition-all"
                    style={{ borderRadius: 'var(--clinic-radius-card, 24px)' }}
                  >
                    <div>
                      <ClinicPhotoFrame
                        mediaId={item.cover_media_id}
                        label="Replace with clinic photo"
                        sublabel={`${item.title} — consultation card`}
                        aspectClass={isLead ? 'aspect-[16/9]' : 'aspect-[4/3]'}
                        variant="treatment"
                      />
                      <div className="mt-5 flex items-center gap-2 text-xs font-medium text-[#4B5563]">
                        <span className="font-bold text-[#C81E1E] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{locale === 'ur' && cat?.name_ur ? cat.name_ur : cat?.name || 'Care'}</span>
                        {item.duration_minutes ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{item.duration_minutes} min</span>
                          </>
                        ) : null}
                        {priceLabel ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#15803D] font-semibold tabular-nums">{priceLabel}</span>
                          </>
                        ) : null}
                      </div>
                      <h3 className="mt-2 font-display text-2xl lg:text-[28px] font-medium text-[#111827]">
                        {locale === 'ur' && item.title_ur ? item.title_ur : item.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                        {item.short_description}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#DCE5DF]">
                      <Link
                        to={`/treatments/${item.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] group-hover:underline"
                      >
                        <span>{t.common.viewDetails}</span>
                        <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                      </Link>
                    </div>
                  </article>
                </RevealItem>
              );
            })}
          </RevealGroup>
        )}
      </Reveal>
    </section>
  );
}

export function DoctorSpotlightTemplate({ section }: { section?: ContentSection }) {
  const { locale, t, publicData } = useClinic();
  const clinic = publicData?.clinicSettings;

  return (
    <Reveal className={`mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-14 lg:py-24 ${getVariantSurfaceClass(section?.theme_variant)}`}>
      <div className="grid gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-5">
          <ClinicPhotoFrame
            mediaId={clinic?.doctor_portrait_media_id}
            label="Replace with clinic photo"
            sublabel="Dr. Kaynat Imtiaz — approved portrait"
            aspectClass="aspect-[4/5]"
            variant="doctor"
          />
        </div>
        <div className="lg:col-span-7">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
              {locale === 'ur' ? 'معالج کا تعارف' : 'Clinician Profile'}
            </p>
          </div>
          <h2 className="mt-2 font-display text-[34px] leading-[40px] lg:text-[48px] lg:leading-[54px] font-medium">
            {(locale === 'ur' ? section?.content_ur.title : section?.content_en.title) ||
              clinic?.doctor_display_name ||
              'Dr. Kaynat Imtiaz'}
          </h2>
          <p className="mt-2 text-base font-medium text-[#15803D]">
            {clinic?.professional_description || 'Dermatology, Aesthetic Physician'} ·{' '}
            {clinic?.experience_years ?? 5}{' '}
            {locale === 'ur' ? 'سال کا تجربہ' : "years' experience"}
          </p>
          <p className="mt-5 text-base text-[#4B5563] leading-relaxed max-w-2xl">
            {(locale === 'ur' ? section?.content_ur.subtitle : section?.content_en.subtitle) ||
              'Every visit at Dr. Kaynat Skin & Laser Clinic centers on listening carefully to your skin or hair concern, explaining realistic options in plain language, and recommending only care steps suited to you.'}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/about"
              className="inline-flex h-12 items-center justify-center rounded-full border border-[#15803D] bg-[#ECFDF5] px-6 text-sm font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors"
            >
              {t.common.meetDoctor}
            </Link>
            <Link
              to="/book/treatment"
              className="inline-flex h-12 items-center justify-center rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white hover:bg-[#14532D] transition-colors"
            >
              {t.hero.bookCta}
            </Link>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export function ResultsGalleryPreviewTemplate() {
  const { locale, publicData } = useClinic();
  const galleryCases = (publicData?.galleryCases || []).slice(0, 3);
  if (galleryCases.length === 0) return null;

  return (
    <section className="bg-[#F7FAF8] py-14 lg:py-24 border-t border-[#DCE5DF]">
      <Reveal className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
                {locale === 'ur' ? 'طبی نتائج' : 'Patient Stories'}
              </p>
            </div>
            <h2 className="mt-2 font-display text-[34px] lg:text-[44px] font-medium">
              {locale === 'ur' ? 'مریضوں کی اجازت سے نتائج' : 'Consented Clinical Results'}
            </h2>
          </div>
          <Link to="/results" className="text-sm font-semibold text-[#15803D] hover:underline">
            {locale === 'ur' ? 'گیلری دیکھیں' : 'View gallery'}
          </Link>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {galleryCases.map((c) => {
            const beforeUrl =
              publicData?.publicMedia.find((m) => m.id === c.before_media_id)?.data_url || null;
            const afterUrl =
              publicData?.publicMedia.find((m) => m.id === c.after_media_id)?.data_url || null;
            return (
              <BeforeAfterSlider
                key={c.id}
                title={c.title}
                beforeLabel={c.before_label}
                afterLabel={c.after_label}
                beforeImageUrl={beforeUrl}
                afterImageUrl={afterUrl}
                intervalLabel={c.interval_label}
                caption={c.caption}
              />
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}

export function JournalPreviewTemplate({ section }: { section?: ContentSection }) {
  const { locale, t, publicData } = useClinic();
  const articles = (publicData?.journalArticles || []).slice(0, 3);
  if (articles.length === 0) return null;

  return (
    <Reveal className={`mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-14 lg:py-20 border-t border-[#DCE5DF] ${getVariantSurfaceClass(section?.theme_variant)}`}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
              {locale === 'ur' ? 'طبی آگاہی' : 'Patient Education'}
            </p>
          </div>
          <h2 className="mt-2 font-display text-[34px] lg:text-[44px] font-medium">
            {locale === 'ur'
              ? section?.content_ur.title || 'جلد اور بالوں کا تعلیمی جرنل'
              : section?.content_en.title || 'Skin & Hair Journal'}
          </h2>
        </div>
        <Link
          to="/journal"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:underline"
        >
          <span>{locale === 'ur' ? 'تمام مضامین پڑھیں' : 'Read all guides'}</span>
          <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
        </Link>
      </div>

      <RevealGroup className="mt-8 grid gap-6 md:grid-cols-3">
        {articles.map((art) => (
          <RevealItem key={art.id}>
            <article className="h-full group rounded-[24px] border border-[#DCE5DF] bg-white p-5 flex flex-col justify-between shadow-[0_8px_24px_rgba(17,24,39,0.04)] hover:-translate-y-1 hover:border-[#15803D] transition-all">
              <div>
                <ClinicPhotoFrame
                  mediaId={art.cover_media_id}
                  label="Replace with clinic photo"
                  sublabel={art.article_type}
                  aspectClass="aspect-[4/3]"
                  variant="journal"
                />
                <div className="mt-4 flex items-center gap-2 text-xs text-[#4B5563]">
                  <span className="font-semibold text-[#C81E1E]">{art.article_type}</span>
                  {art.reading_time_minutes && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{art.reading_time_minutes} min read</span>
                    </>
                  )}
                </div>
                <h3 className="mt-2 font-display text-2xl font-medium text-[#111827]">
                  {art.title}
                </h3>
                <p className="mt-2 text-sm text-[#4B5563] line-clamp-3">{art.excerpt}</p>
              </div>
              <Link
                to={`/journal/${art.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:underline"
              >
                <span>{locale === 'ur' ? 'مضمون پڑھیں' : 'Read article'}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </article>
          </RevealItem>
        ))}
      </RevealGroup>
      <p className="mt-6 text-xs text-[#4B5563]">{t.common.educationalDisclaimer}</p>
    </Reveal>
  );
}

export function TestimonialsSectionTemplate({ section }: { section?: ContentSection }) {
  const { locale, publicData } = useClinic();
  const testimonials = (publicData?.testimonials || []).filter((r) => r.is_featured).slice(0, 3);
  if (testimonials.length === 0) return null;
  const preset = section?.preset || section?.section_type || 'testimonials_grid';

  if (preset === 'testimonials_feature') {
    const [lead, ...rest] = testimonials;
    return (
      <Reveal className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 pb-14">
        <h2 className="font-display text-3xl font-medium">
          {locale === 'ur' ? 'مریضوں کے تجربات' : 'Experiences Shared by Patients'}
        </h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <blockquote className="lg:col-span-7 rounded-[24px] border border-[#DCE5DF] bg-[#ECFDF5]/70 p-8 flex flex-col justify-between">
            <p className="font-display text-2xl leading-relaxed text-[#111827]">“{lead.review_text}”</p>
            <footer className="mt-6 text-xs font-semibold text-[#15803D]">
              — {lead.display_name || 'Clinic patient'}
            </footer>
          </blockquote>
          <div className="lg:col-span-5 grid gap-4">
            {rest.map((rev) => (
              <blockquote
                key={rev.id}
                className="rounded-[24px] border border-[#DCE5DF] bg-white p-6 text-sm text-[#111827] leading-relaxed"
              >
                <p>“{rev.review_text}”</p>
                <footer className="mt-4 text-xs font-semibold text-[#4B5563]">
                  — {rev.display_name || 'Clinic patient'}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </Reveal>
    );
  }

  return (
    <Reveal className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 pb-14">
      <h2 className="font-display text-3xl font-medium">
        {locale === 'ur' ? 'مریضوں کے تجربات' : 'Experiences Shared by Patients'}
      </h2>
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {testimonials.map((rev) => (
          <blockquote
            key={rev.id}
            className="rounded-[24px] border border-[#DCE5DF] bg-white p-6 text-sm text-[#111827] leading-relaxed"
          >
            <p>“{rev.review_text}”</p>
            <footer className="mt-4 text-xs font-semibold text-[#4B5563]">
              — {rev.display_name || 'Clinic patient'}
            </footer>
          </blockquote>
        ))}
      </div>
    </Reveal>
  );
}

export function FinalCtaSectionTemplate({ section }: { section?: ContentSection }) {
  const { locale, t, publicData } = useClinic();
  const clinic = publicData?.clinicSettings;
  const preset = section?.preset || section?.section_type || 'cta_sage';
  const whatsappHref = buildWhatsAppHref(
    clinic?.whatsapp || '03086283066',
    'Assalam-o-Alaikum, I would like to book a consultation at Dr. Kaynat Skin & Laser Clinic.',
  );

  const title =
    (locale === 'ur' ? section?.content_ur.title : section?.content_en.title) ||
    'Ready to discuss your skin or hair goals?';
  const subtitle =
    (locale === 'ur' ? section?.content_ur.subtitle : section?.content_en.subtitle) ||
    'Send an online appointment request or reach our clinic team directly on WhatsApp.';

  const ctaMediaId = resolveSiteBannerMediaId(clinic, 'cta_banner_media_id', clinic?.doctor_portrait_media_id);
  const hasExplicitCtaBanner = Boolean(clinic?.site_banners?.cta_banner_media_id);

  if (preset === 'cta_image_split') {
    return (
      <Reveal className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 pb-6">
        <div className="grid gap-8 lg:grid-cols-12 items-center rounded-[28px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white p-6 sm:p-10">
          <div className="lg:col-span-5">
            <ClinicPhotoFrame
              mediaId={ctaMediaId}
              label="Replace with clinic photo"
              sublabel="Consultation reception desk"
              aspectClass="aspect-[4/3]"
            />
          </div>
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111827] text-balance">
              {title}
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-[#4B5563]">{subtitle}</p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link
                to="/book/treatment"
                className="inline-flex h-12 items-center justify-center rounded-full bg-[#15803D] px-7 text-sm font-semibold text-white hover:bg-[#14532D] transition-colors whitespace-nowrap"
              >
                {t.hero.bookCta}
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#16A34A] px-6 text-sm font-semibold text-white hover:bg-[#15803D] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.common.whatsappClinic}</span>
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    );
  }

  return (
    <Reveal className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 pb-6">
      <div className="rounded-[28px] border border-[#991B1B] bg-[#C81E1E] px-6 py-10 sm:px-12 sm:py-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_16px_48px_rgba(200,30,30,0.2)]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          {hasExplicitCtaBanner && (
            <div className="w-full sm:w-44 shrink-0">
              <ClinicPhotoFrame
                mediaId={ctaMediaId}
                label="Clinic CTA banner"
                aspectClass="aspect-[4/3]"
              />
            </div>
          )}
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-balance text-white">{title}</h2>
            <p className="mt-2 max-w-xl text-sm sm:text-base text-white/90">{subtitle}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <Link
            to="/book/treatment"
            className="inline-flex h-12 items-center justify-center rounded-full bg-[#15803D] border border-white/25 px-7 text-sm font-semibold text-white hover:bg-[#14532D] hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap shadow-md"
          >
            {t.hero.bookCta}
          </Link>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#16A34A] border border-white/25 px-6 text-sm font-semibold text-white hover:bg-[#15803D] transition-colors whitespace-nowrap shadow-md"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.common.whatsappClinic}</span>
          </a>
        </div>
      </div>
    </Reveal>
  );
}
