import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ShieldCheck } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { PageHeaderBanner } from '../../components/EditorialVisuals';
import { BeforeAfterSlider, EmptyState } from '../../components/ClinicUI';
import { resolveSiteBannerMediaId } from '../../lib/clinic-rules';

export function ResultsGalleryPage() {
  const { locale, publicData, t } = useClinic();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = publicData?.serviceCategories || [];
  const treatments = publicData?.treatments || [];
  const cases = publicData?.galleryCases || [];

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return cases;
    return cases.filter((c) => {
      const tr = treatments.find((tItem) => tItem.id === c.treatment_id);
      return tr?.category_id === selectedCategory;
    });
  }, [cases, treatments, selectedCategory]);

  return (
    <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-10 lg:py-16">
      <PageHeaderBanner
        mediaId={resolveSiteBannerMediaId(publicData?.clinicSettings, 'results_banner_media_id')}
        alt="Clinical Results Banner"
        className="mb-8"
      />
      <div className="max-w-2xl">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
            {t.pages.resultsEyebrow}
          </p>
        </div>
        <h1 className="mt-2 font-display text-[38px] leading-[44px] lg:text-[52px] lg:leading-[58px] font-medium tracking-[-0.02em] text-[#111827]">
          {t.pages.resultsTitle}
        </h1>
        <p className="mt-3 text-base text-[#4B5563]">
          {t.pages.resultsSub}
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-y-2 border-[#C81E1E]/25 py-3">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`h-10 rounded-full px-4 text-xs font-semibold transition-colors ${
            selectedCategory === 'all'
              ? 'bg-[#15803D] text-white'
              : 'border border-[#15803D]/40 bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white'
          }`}
        >
          {t.pages.allCategories}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`h-10 rounded-full px-4 text-xs font-semibold transition-colors ${
              selectedCategory === cat.id
                ? 'bg-[#15803D] text-white'
                : 'border border-[#15803D]/40 bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white'
            }`}
          >
            {locale === 'ur' && cat.name_ur ? cat.name_ur : cat.name}
          </button>
        ))}
      </div>

      <div className="mt-10">
        {filtered.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title={
              locale === 'ur'
                ? 'منظور شدہ مریضوں کے نتائج جلد شامل کیے جائیں گے'
                : 'Approved patient results are being curated'
            }
            description={
              locale === 'ur'
                ? 'قبل اور بعد کی تصاویر صرف طبی جائزے اور مریض کی واضح تحریری اجازت کے بعد شائع کی جاتی ہیں۔'
                : 'Before and after documentation is published only after clinical review and explicit patient consent. Request a consultation to discuss realistic expectations for your skin.'
            }
            action={
              <Link
                to="/book/treatment"
                className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white hover:bg-[#14532D]"
              >
                <Calendar className="w-4 h-4" />
                <span>{t.hero.bookCta}</span>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const beforeUrl =
                publicData?.publicMedia.find((m) => m.id === item.before_media_id)?.data_url || null;
              const afterUrl =
                publicData?.publicMedia.find((m) => m.id === item.after_media_id)?.data_url || null;
              return (
                <BeforeAfterSlider
                  key={item.id}
                  title={item.title}
                  beforeLabel={item.before_label}
                  afterLabel={item.after_label}
                  beforeImageUrl={beforeUrl}
                  afterImageUrl={afterUrl}
                  intervalLabel={item.interval_label}
                  caption={item.caption}
                />
              );
            })}
          </div>
        )}
      </div>

      <p className="mt-10 text-xs text-[#4B5563] border-t border-[#DCE5DF] pt-5">
        {t.common.educationalDisclaimer}
      </p>
    </div>
  );
}
