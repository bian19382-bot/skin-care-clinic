import React, { useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { ClinicPhotoFrame, PageHeaderBanner } from '../../components/EditorialVisuals';
import { EmptyState } from '../../components/ClinicUI';
import { resolveSiteBannerMediaId } from '../../lib/clinic-rules';
import type { EducationProduct } from '../../types/clinic';

export function SkinCareLibraryPage() {
  const { publicData, t, locale } = useClinic();
  const isUr = locale === 'ur';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedGuide, setSelectedGuide] = useState<EducationProduct | null>(null);

  const products = publicData?.educationProducts || [];

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    products.forEach((p) => set.add(p.category));
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${p.name} ${p.description} ${p.key_ingredients.join(' ')} ${p.concern_tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, category, query]);

  return (
    <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-10 lg:py-16">
      <PageHeaderBanner
        mediaId={resolveSiteBannerMediaId(publicData?.clinicSettings, 'library_banner_media_id')}
        alt="Skin Care Library Banner"
        className="mb-8"
      />
      <div className="max-w-2xl">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C81E1E]">
            {t.pages.libraryEyebrow}
          </p>
        </div>
        <h1 className="mt-2 font-display text-[38px] leading-[44px] lg:text-[52px] lg:leading-[58px] font-medium tracking-[-0.02em] text-[#111827]">
          {t.pages.libraryTitle}
        </h1>
        <p className="mt-3 text-base text-[#4B5563]">
          {t.pages.librarySub}
        </p>
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-between border-y-2 border-[#C81E1E]/25 py-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`h-10 rounded-full px-4 text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-[#15803D] text-white'
                  : 'border border-[#15803D]/40 bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white'
              }`}
            >
              {cat === 'All' && isUr ? 'تمام' : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isUr ? 'اجزاء یا موضوع تلاش کریں...' : 'Search ingredients or topics...'}
            aria-label={isUr ? 'اسکن کیئر تعلیمی لائبریری تلاش کریں' : 'Search skin care education library'}
            className="w-full h-11 rounded-[12px] border border-[#DCE5DF] bg-white pl-10 pr-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-10">
        {filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={isUr ? 'کوئی تعلیمی رہنمائی نہیں ملی' : 'No educational guides match your filter'}
            description={
              isUr
                ? 'دوسرا زمرہ منتخب کریں یا تلاش صاف کریں۔'
                : 'Try selecting a different product category or clearing your search.'
            }
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
                className="h-11 rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white hover:bg-[#14532D]"
              >
                {t.common.resetFilters}
              </button>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="rounded-[24px] border border-[#DCE5DF] bg-white p-5 flex flex-col justify-between shadow-[0_8px_28px_rgba(17,24,39,0.05)]"
              >
                <div>
                  <ClinicPhotoFrame
                    mediaId={item.image_media_id}
                    label={isUr ? 'کلینک کی تصویر شامل کریں' : 'Replace with clinic photo'}
                    sublabel={item.category}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="mt-4 text-xs font-medium text-[#4B5563]">
                    {item.category} · {item.skin_types.slice(0, 2).join(', ')}
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-medium text-[#111827]">
                    {item.name}
                  </h2>
                  <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">{item.description}</p>
                  <p className="mt-3 text-xs text-[#15803D] font-medium">
                    {isUr ? 'اہم اجزاء: ' : 'Key ingredients: '}
                    {item.key_ingredients.join(', ')}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#DCE5DF]">
                  <button
                    type="button"
                    onClick={() => setSelectedGuide(item)}
                    className="inline-flex h-9 items-center rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors"
                  >
                    {isUr ? 'مکمل رہنمائی دیکھیں ←' : 'Read guide →'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Educational Guide Modal */}
      {selectedGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edu-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D24]/45 backdrop-blur-xs p-4"
          onClick={() => setSelectedGuide(null)}
        >
          <div
            className="w-full max-w-xl rounded-[28px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white p-6 sm:p-8 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C81E1E]">
                  {selectedGuide.category}
                </div>
                <h2 id="edu-guide-title" className="mt-1 font-display text-3xl font-medium text-[#111827]">
                  {selectedGuide.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGuide(null)}
                aria-label={isUr ? 'بند کریں' : 'Close educational guide'}
                className="p-2 rounded-full bg-[#15803D] text-white hover:bg-[#14532D] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#111827] leading-relaxed">{selectedGuide.description}</p>
            <div className="rounded-[16px] bg-[#F7FAF8] border border-[#DCE5DF] p-4 space-y-2 text-sm">
              <div>
                <span className="font-semibold text-[#111827]">
                  {isUr ? 'اہم اجزاء: ' : 'Key Ingredients: '}
                </span>
                <span className="text-[#4B5563]">{selectedGuide.key_ingredients.join(', ')}</span>
              </div>
              <div>
                <span className="font-semibold text-[#111827]">
                  {isUr ? 'موزوں مسائل: ' : 'Suited Concerns: '}
                </span>
                <span className="text-[#4B5563]">{selectedGuide.concern_tags.join(', ')}</span>
              </div>
              {selectedGuide.usage_guidance && (
                <div>
                  <span className="font-semibold text-[#111827]">
                    {isUr ? 'استعمال کی عمومی رہنمائی: ' : 'General Usage Guidance: '}
                  </span>
                  <span className="text-[#4B5563]">{selectedGuide.usage_guidance}</span>
                </div>
              )}
            </div>
            <p className="text-xs text-[#4B5563]">{t.common.educationalDisclaimer}</p>
          </div>
        </div>
      )}
    </div>
  );
}
