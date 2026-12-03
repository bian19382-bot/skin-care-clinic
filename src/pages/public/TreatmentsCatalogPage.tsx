import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Package, Search, SlidersHorizontal, Stethoscope, X } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { ClinicPhotoFrame, PageHeaderBanner } from '../../components/EditorialVisuals';
import { CardSkeletonGrid, EmptyState } from '../../components/ClinicUI';
import { formatPublicPrice, resolveSiteBannerMediaId } from '../../lib/clinic-rules';

export function TreatmentsCatalogPage() {
  const { locale, t, publicData, loadingPublic } = useClinic();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [selectedConcern, setSelectedConcern] = useState<string | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const activeCategorySlug = searchParams.get('category') || 'all';
  const categories = publicData?.serviceCategories || [];
  const treatments = publicData?.treatments || [];
  const packages = publicData?.packages || [];

  const availableConcerns = useMemo(() => {
    const set = new Set<string>();
    treatments.forEach((tr) => tr.concern_tags.forEach((tag) => set.add(tag)));
    return Array.from(set);
  }, [treatments]);

  const filtered = useMemo(() => {
    return treatments.filter((item) => {
      if (activeCategorySlug !== 'all') {
        const cat = categories.find((c) => c.id === item.category_id);
        if (cat?.slug !== activeCategorySlug) return false;
      }
      if (selectedConcern && !item.concern_tags.includes(selectedConcern)) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${item.title} ${item.title_ur || ''} ${item.short_description || ''} ${item.concern_tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [treatments, categories, activeCategorySlug, selectedConcern, query]);

  const resetAll = () => {
    setQuery('');
    setSelectedConcern(null);
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-10 lg:py-16">
      <PageHeaderBanner
        mediaId={resolveSiteBannerMediaId(publicData?.clinicSettings, 'treatments_banner_media_id')}
        alt="Treatments Catalog Banner"
        className="mb-8"
      />
      <div className="max-w-2xl">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
            {t.pages.treatmentsEyebrow}
          </p>
        </div>
        <h1 className="mt-2 font-display text-[38px] leading-[44px] lg:text-[52px] lg:leading-[58px] font-medium tracking-[-0.02em] text-[#111827]">
          {t.pages.treatmentsTitle}
        </h1>
        <p className="mt-3 text-base text-[#4B5563]">
          {t.pages.treatmentsSub}
        </p>
      </div>

      {/* Search & Category Tabs */}
      <div className="mt-8 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4B5563] absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.pages.searchTreatments}
              aria-label={t.pages.searchTreatments}
              className="w-full h-12 rounded-[12px] border border-[#DCE5DF] bg-white pl-11 pr-10 rtl:pl-10 rtl:pr-11 text-sm text-[#111827] placeholder:text-[#4B5563] focus:border-[#15803D] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 p-1 text-[#4B5563] hover:text-[#111827]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="sm:hidden h-12 inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#15803D] px-4 text-sm font-semibold text-white hover:bg-[#14532D]"
          >
            <SlidersHorizontal className="w-4 h-4 text-white" />
            <span>{locale === 'ur' ? 'فلٹر مسائل' : 'Filter Concerns'}</span>
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-y-2 border-[#C81E1E]/25 py-3">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className={`h-10 rounded-full px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeCategorySlug === 'all'
                ? 'bg-[#15803D] text-white shadow-xs'
                : 'border border-[#15803D]/40 bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white'
            }`}
          >
            {t.pages.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSearchParams({ category: cat.slug })}
              className={`h-10 rounded-full px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeCategorySlug === cat.slug
                  ? 'bg-[#15803D] text-white shadow-xs'
                  : 'border border-[#15803D]/40 bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white'
              }`}
            >
              {locale === 'ur' && cat.name_ur ? cat.name_ur : cat.name}
            </button>
          ))}
        </div>

        {/* Desktop Concern Filter Chips */}
        {availableConcerns.length > 0 && (
          <div className="hidden sm:flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-[#C81E1E] mr-1">
              {locale === 'ur' ? 'مسائل:' : 'Concerns:'}
            </span>
            {availableConcerns.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedConcern(selectedConcern === tag ? null : tag)}
                className={`h-9 rounded-full px-3.5 text-xs font-semibold border transition-colors whitespace-nowrap ${
                  selectedConcern === tag
                    ? 'border-[#15803D] bg-[#15803D] text-white'
                    : 'border-[#15803D]/35 bg-[#ECFDF5]/60 text-[#15803D] hover:bg-[#15803D] hover:text-white'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Mobile Bottom Sheet Filter */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter treatments by concern"
          className="fixed inset-0 z-50 sm:hidden flex items-end bg-black/40"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-full rounded-t-[28px] bg-white p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-medium">
                {locale === 'ur' ? 'مسئلے کے لحاظ سے فلٹر' : 'Filter by Concern'}
              </h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="p-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {availableConcerns.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSelectedConcern(selectedConcern === tag ? null : tag);
                    setMobileFilterOpen(false);
                  }}
                  className={`h-10 rounded-full px-4 text-xs font-semibold border ${
                    selectedConcern === tag
                      ? 'border-[#15803D] bg-[#15803D] text-white'
                      : 'border-[#DCE5DF] bg-white text-[#111827]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Results Grid */}
      <div className="mt-10">
        {loadingPublic ? (
          <CardSkeletonGrid count={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title={locale === 'ur' ? 'اس فلٹر کے مطابق کوئی علاج نہیں ملا' : 'No treatments match these filters'}
            description={
              locale === 'ur'
                ? 'تلاش صاف کریں یا کوئی دوسرا شعبہ منتخب کریں، یا کلینک سے براہِ راست رابطہ کریں۔'
                : 'Try clearing your search or selecting a different category, or contact our clinic directly to discuss your concern.'
            }
            action={
              <button
                type="button"
                onClick={resetAll}
                className="h-11 rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white hover:bg-[#14532D]"
              >
                {t.common.resetFilters}
              </button>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, idx) => {
              const cat = categories.find((c) => c.id === item.category_id);
              const priceLabel = formatPublicPrice(item);
              return (
                <article
                  key={item.id}
                  className="group rounded-[24px] border border-[#DCE5DF] bg-white p-5 flex flex-col justify-between shadow-[0_8px_24px_rgba(17,24,39,0.04)] hover:-translate-y-1 hover:border-[#15803D] transition-all"
                >
                  <div>
                    <ClinicPhotoFrame
                      mediaId={item.cover_media_id}
                      label="Replace with clinic photo"
                      sublabel={item.title}
                      aspectClass="aspect-[4/3]"
                      variant="treatment"
                    />
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
                      <span className="font-bold text-[#C81E1E] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{locale === 'ur' && cat?.name_ur ? cat.name_ur : cat?.name || 'Care'}</span>
                      {item.duration_minutes ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.duration_minutes} min</span>
                        </>
                      ) : null}
                      {priceLabel ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#15803D]">{priceLabel}</span>
                        </>
                      ) : null}
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-medium text-[#111827]">
                      {locale === 'ur' && item.title_ur ? item.title_ur : item.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                      {item.short_description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#DCE5DF] flex items-center justify-between">
                    <Link
                      to={`/treatments/${item.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:underline"
                    >
                      <span>{t.common.viewDetails}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Published Care Packages Section (hidden completely when clinic has not published packages) */}
      {packages.length > 0 && (
        <section className="mt-16 pt-12 border-t-2 border-[#C81E1E]/40">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
                {t.pages.packagesEyebrow}
              </p>
            </div>
            <h2 className="mt-2 font-display text-3xl lg:text-4xl font-medium text-[#111827]">
              {t.pages.packagesTitle}
            </h2>
            <p className="mt-2 text-sm text-[#4B5563]">{t.pages.packagesSub}</p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <article
                key={pkg.id}
                className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-[#F7FAF8] p-6 flex flex-col justify-between shadow-[0_8px_24px_rgba(17,24,39,0.04)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#C81E1E]">
                    <span className="inline-flex items-center gap-1.5">
                      <Package className="w-4 h-4" />
                      <span>{locale === 'ur' ? 'مشاورتی پیکج' : 'Care Bundle'}</span>
                    </span>
                    {pkg.validity_days ? (
                      <span className="text-[#4B5563]">
                        {locale === 'ur' ? `${pkg.validity_days} دن میعاد` : `${pkg.validity_days} days validity`}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-medium text-[#111827]">
                    {pkg.name}
                  </h3>
                  {pkg.description && (
                    <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">{pkg.description}</p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[#DCE5DF] flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-[#15803D] tabular-nums">
                    {pkg.price_amount != null
                      ? `${pkg.currency || 'PKR'} ${pkg.price_amount.toLocaleString()}`
                      : locale === 'ur'
                        ? 'کلینک سے رابطہ کریں'
                        : 'Enquire at clinic'}
                  </div>
                  <Link
                    to="/book/treatment"
                    className="inline-flex h-10 items-center rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors whitespace-nowrap"
                  >
                    {t.common.requestAppointment}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
