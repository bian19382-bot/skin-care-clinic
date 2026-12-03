import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { ClinicPhotoFrame, PageHeaderBanner } from '../../components/EditorialVisuals';
import { EmptyState } from '../../components/ClinicUI';
import { resolveSiteBannerMediaId } from '../../lib/clinic-rules';

const JOURNAL_CATEGORIES = [
  'All',
  'Skin Care',
  'Acne & Scars',
  'Hair Care',
  'Procedures',
  'Ingredients & Products',
  'General Skin Health',
];

const CATEGORY_LABELS_UR: Record<string, string> = {
  All: 'تمام موضوعات',
  'Skin Care': 'جلد کی دیکھ بھال',
  'Acne & Scars': 'ایکنی اور نشانات',
  'Hair Care': 'بالوں کی دیکھ بھال',
  Procedures: 'طریقۂ علاج',
  'Ingredients & Products': 'اجزاء اور مصنوعات',
  'General Skin Health': 'جلد کی عمومی صحت',
};

export function JournalIndexPage() {
  const { publicData, t, locale } = useClinic();
  const isUr = locale === 'ur';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const articles = publicData?.journalArticles || [];

  const filtered = useMemo(() => {
    return articles.filter((art) => {
      if (category !== 'All' && art.article_type !== category) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${art.title} ${art.excerpt || ''} ${art.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, category, query]);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-10 lg:py-16">
      <PageHeaderBanner
        mediaId={resolveSiteBannerMediaId(publicData?.clinicSettings, 'journal_banner_media_id')}
        alt="Skin & Hair Journal Banner"
        className="mb-8"
      />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C81E1E]">
              {t.pages.journalEyebrow}
            </p>
          </div>
          <h1 className="mt-2 font-display text-[38px] leading-[44px] lg:text-[52px] lg:leading-[58px] font-medium tracking-[-0.02em] text-[#111827]">
            {t.pages.journalTitle}
          </h1>
          <p className="mt-3 text-base text-[#4B5563]">
            {t.pages.journalSub}
          </p>
        </div>
        <Link
          to="/skin-care-library"
          className="inline-flex h-11 items-center rounded-full bg-[#15803D] px-5 text-sm font-semibold text-white hover:bg-[#14532D] transition-colors whitespace-nowrap shrink-0"
        >
          {t.nav.library}
        </Link>
      </div>

      {/* Search & Categories */}
      <div className="mt-8 space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#4B5563] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isUr ? 'مضامین تلاش کریں...' : 'Search articles...'}
            aria-label={isUr ? 'جرنل مضامین تلاش کریں' : 'Search journal articles'}
            className="w-full h-12 rounded-[12px] border border-[#DCE5DF] bg-white pl-11 pr-10 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={isUr ? 'تلاش صاف کریں' : 'Clear search'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#4B5563]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 border-y-2 border-[#C81E1E]/25 py-3">
          {JOURNAL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`h-9 rounded-full px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#15803D] text-white'
                  : 'border border-[#15803D]/40 bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white'
              }`}
            >
              {isUr ? CATEGORY_LABELS_UR[cat] || cat : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10">
        {filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={isUr ? 'جلد اور بالوں کے نئے مضامین تیار کیے جا رہے ہیں' : 'New skin and hair guides are being prepared'}
            description={
              isUr
                ? 'آپ کے فلٹر کے مطابق کوئی شائع شدہ مضمون نہیں ملا۔ فلٹرز صاف کریں یا جلد دوبارہ دیکھیں۔'
                : 'No published articles match your current filter. Try resetting filters or return soon.'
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
          <div className="space-y-10">
            {/* Featured Article Banner */}
            {featured && (
              <article className="group rounded-[28px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white p-6 lg:p-8 grid gap-8 lg:grid-cols-12 items-center shadow-[0_8px_28px_rgba(17,24,39,0.05)]">
                <div className="lg:col-span-6">
                  <ClinicPhotoFrame
                    mediaId={featured.cover_media_id}
                    label={isUr ? 'کلینک کی تصویر شامل کریں' : 'Replace with clinic photo'}
                    sublabel={isUr ? CATEGORY_LABELS_UR[featured.article_type] || featured.article_type : featured.article_type}
                    aspectClass="aspect-[16/10]"
                    variant="journal"
                  />
                </div>
                <div className="lg:col-span-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
                    <span className="font-semibold text-[#15803D]">
                      {isUr ? CATEGORY_LABELS_UR[featured.article_type] || featured.article_type : featured.article_type}
                    </span>
                    {featured.reading_time_minutes && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {isUr
                            ? `${featured.reading_time_minutes} منٹ مطالعہ`
                            : `${featured.reading_time_minutes} min read`}
                        </span>
                      </>
                    )}
                    {featured.author_label && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{featured.author_label}</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-3 font-display text-3xl lg:text-4xl font-medium text-[#111827]">
                    {featured.title}
                  </h2>
                  <p className="mt-3 text-base text-[#4B5563] leading-relaxed">
                    {featured.excerpt}
                  </p>
                  <Link
                    to={`/journal/${featured.slug}`}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] hover:text-[#C81E1E]"
                  >
                    <span>{isUr ? 'مکمل مضمون پڑھیں' : 'Read full guide'}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                </div>
              </article>
            )}

            {/* Remaining Grid */}
            {rest.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((art) => (
                  <article
                    key={art.id}
                    className="group rounded-[24px] border border-[#DCE5DF] bg-white p-5 flex flex-col justify-between shadow-[0_8px_28px_rgba(17,24,39,0.05)]"
                  >
                    <div>
                      <ClinicPhotoFrame
                        mediaId={art.cover_media_id}
                        label={isUr ? 'کلینک کی تصویر شامل کریں' : 'Replace with clinic photo'}
                        sublabel={isUr ? CATEGORY_LABELS_UR[art.article_type] || art.article_type : art.article_type}
                        aspectClass="aspect-[4/3]"
                        variant="journal"
                      />
                      <div className="mt-4 flex items-center gap-2 text-xs text-[#4B5563]">
                        <span className="font-semibold text-[#15803D]">
                          {isUr ? CATEGORY_LABELS_UR[art.article_type] || art.article_type : art.article_type}
                        </span>
                        {art.reading_time_minutes && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {isUr
                                ? `${art.reading_time_minutes} منٹ مطالعہ`
                                : `${art.reading_time_minutes} min read`}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-2xl font-medium text-[#111827]">{art.title}</h3>
                      <p className="mt-2 text-sm text-[#4B5563] line-clamp-3">{art.excerpt}</p>
                    </div>
                    <Link
                      to={`/journal/${art.slug}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#C81E1E]"
                    >
                      <span>{isUr ? 'مضمون پڑھیں' : 'Read article'}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <p className="mt-12 text-xs text-[#4B5563] border-t border-[#DCE5DF] pt-5">
        {t.common.educationalDisclaimer}
      </p>
    </div>
  );
}
