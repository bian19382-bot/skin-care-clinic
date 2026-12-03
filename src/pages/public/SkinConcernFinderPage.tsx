import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Info, Sparkles } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { PageHeaderBanner } from '../../components/EditorialVisuals';
import { EmptyState } from '../../components/ClinicUI';
import { resolveSiteBannerMediaId } from '../../lib/clinic-rules';

const ALL_CONCERNS = [
  { key: 'Acne', ur: 'ایکنی', desc: 'Active breakouts, oil balance & sensitivity', descUr: 'دانے، تیل کا توازن اور حساس جلد' },
  { key: 'Acne Scars', ur: 'ایکنی کے نشانات', desc: 'Post-acne texture and marks', descUr: 'دانوں کے بعد جلد کے نشانات اور گڑھے' },
  { key: 'Visible Pores', ur: 'کھلے مسام', desc: 'Enlarged pores & surface texture', descUr: 'کھلے مسام اور جلد کی ہمواری' },
  { key: 'Dark Circles', ur: 'سیاہ حلقے', desc: 'Under-eye pigmentation & shadowing', descUr: 'آنکھوں کے نیچے سیاہ حلقے' },
  { key: 'Hair Loss', ur: 'بالوں کا گرنا', desc: 'Hair shedding, thinning & scalp health', descUr: 'بالوں کا گرنا، پتلا ہونا اور سر کی جلد' },
  { key: 'Pigmentation', ur: 'پیگمنٹیشن', desc: 'Sun spots & uneven skin tone', descUr: 'دھوپ کے دھبے اور غیر یکساں رنگت' },
  { key: 'Hydration', ur: 'نمی کی کمی', desc: 'Dryness & skin-barrier support (educational filter)', descUr: 'خشکی اور جلد کی حفاظتی تہہ کی دیکھ بھال' },
  { key: 'Anti-aging concerns', ur: 'عمر کے اثرات', desc: 'Fine lines & skin resilience (educational filter)', descUr: 'باریک لکیریں اور جلد کی تازگی' },
];

export function SkinConcernFinderPage() {
  const { locale, publicData, t } = useClinic();
  const [searchParams] = useSearchParams();
  const initialConcern = searchParams.get('concern');

  const [selected, setSelected] = useState<string[]>(
    initialConcern ? [initialConcern] : [],
  );

  const toggleConcern = (key: string) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const treatments = publicData?.treatments || [];
  const categories = publicData?.serviceCategories || [];

  const matchingTreatments = useMemo(() => {
    if (selected.length === 0) return treatments;
    return treatments.filter((tr) =>
      selected.some((tag) => tr.concern_tags.includes(tag)),
    );
  }, [treatments, selected]);

  return (
    <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-10 lg:py-16">
      <PageHeaderBanner
        mediaId={resolveSiteBannerMediaId(publicData?.clinicSettings, 'concerns_banner_media_id')}
        alt="Skin & Hair Concerns Banner"
        className="mb-8"
      />
      <div className="max-w-2xl">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
            {t.pages.concernsEyebrow}
          </p>
        </div>
        <h1 className="mt-2 font-display text-[38px] leading-[44px] lg:text-[52px] lg:leading-[58px] font-medium tracking-[-0.02em] text-[#111827]">
          {t.pages.concernsTitle}
        </h1>
        <p className="mt-3 text-base text-[#4B5563]">
          {t.pages.concernsSub}
        </p>
      </div>

      {/* Concern Selection Grid: 2 columns mobile, 4 columns desktop */}
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {ALL_CONCERNS.map((concern) => {
          const isSelected = selected.includes(concern.key);
          return (
            <button
              key={concern.key}
              type="button"
              onClick={() => toggleConcern(concern.key)}
              aria-pressed={isSelected}
              className={`rounded-[20px] border p-5 text-left rtl:text-right transition-all flex flex-col justify-between ${
                isSelected
                  ? 'border-[#15803D] bg-[#15803D] text-white shadow-[0_8px_24px_rgba(21,128,61,0.18)]'
                  : 'border-[#15803D]/35 bg-[#F0FDF4]/60 text-[#15803D] hover:bg-[#15803D] hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-semibold">
                  {locale === 'ur' ? concern.ur : concern.key}
                </span>
                {isSelected && <Check className="w-4 h-4 shrink-0" />}
              </div>
              <p
                className={`mt-2 text-xs leading-relaxed ${
                  isSelected ? 'text-white/90' : 'text-[#4B5563] group-hover:text-white/90'
                }`}
              >
                {locale === 'ur' ? concern.descUr : concern.desc}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#991B1B] bg-[#C81E1E] px-5 py-3.5 text-xs text-white">
        <div className="flex items-center gap-2 font-medium">
          <Info className="w-4 h-4 text-white shrink-0" />
          <span>
            {selected.length > 0
              ? locale === 'ur'
                ? `منتخب کردہ مسائل کے مطابق دستیاب مشاورت: ${selected.join('، ')}`
                : `Showing published care options matching: ${selected.join(', ')}`
              : locale === 'ur'
                ? 'تمام منظور شدہ علاج دکھائے جا رہے ہیں۔ فلٹر کرنے کے لیے اوپر کسی مسئلے کا انتخاب کریں۔'
                : 'Showing all published care areas. Select any tile above to narrow results.'}
          </span>
        </div>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => setSelected([])}
            className="rounded-full bg-[#15803D] px-4 py-1.5 font-semibold text-white hover:bg-[#14532D] transition-colors"
          >
            {t.common.resetFilters}
          </button>
        )}
      </div>

      {/* Matching Published Treatments */}
      <div className="mt-10">
        {matchingTreatments.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title={
              locale === 'ur'
                ? 'مشاورت سے موزوں علاج طے کیا جا سکتا ہے'
                : 'A consultation can help clarify suitable options'
            }
            description={
              locale === 'ur'
                ? 'اس انتخاب کے لیے ابھی کوئی مخصوص صفحہ ٹیگ نہیں ہے۔ آپ پھر بھی ڈاکٹر کائنات امتیاز سے مشاورت کی درخواست کر سکتے ہیں۔'
                : 'No specific published service is tagged directly to that selection yet. You can still request a general skin or aesthetic consultation with Dr. Kaynat Imtiaz.'
            }
            action={
              <Link
                to="/book/treatment"
                className="h-11 inline-flex items-center rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white hover:bg-[#14532D]"
              >
                {t.common.requestAppointment}
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {matchingTreatments.map((item) => {
              const cat = categories.find((c) => c.id === item.category_id);
              return (
                <article
                  key={item.id}
                  className="rounded-[24px] border border-[#DCE5DF] bg-white p-6 flex flex-col justify-between shadow-[0_8px_24px_rgba(17,24,39,0.04)] hover:border-[#15803D] transition-colors"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#C81E1E]">
                      {locale === 'ur' && cat?.name_ur ? cat.name_ur : cat?.name || 'Clinic Care'}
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
    </div>
  );
}
