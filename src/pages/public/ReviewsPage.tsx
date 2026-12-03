import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, MessageSquareQuote, Star } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { PageHeaderBanner } from '../../components/EditorialVisuals';
import { EmptyState } from '../../components/ClinicUI';
import { resolveSiteBannerMediaId } from '../../lib/clinic-rules';

export function ReviewsPage() {
  const { locale, publicData, t } = useClinic();
  const clinic = publicData?.clinicSettings;
  const reviews = publicData?.testimonials || [];

  return (
    <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-10 lg:py-16">
      <PageHeaderBanner
        mediaId={resolveSiteBannerMediaId(clinic, 'reviews_banner_media_id')}
        alt="Patient Reviews Banner"
        className="mb-8"
      />
      <div className="max-w-2xl">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
            {t.pages.reviewsEyebrow}
          </p>
        </div>
        <h1 className="mt-2 font-display text-[38px] leading-[44px] lg:text-[52px] lg:leading-[58px] font-medium tracking-[-0.02em] text-[#111827]">
          {t.pages.reviewsTitle}
        </h1>
        <p className="mt-3 text-base text-[#4B5563]">
          {t.pages.reviewsSub}
        </p>
      </div>

      <div className="mt-10">
        {reviews.length === 0 ? (
          <EmptyState
            icon={MessageSquareQuote}
            title={
              locale === 'ur'
                ? 'منظور شدہ آراء جلد یہاں شائع کی جائیں گی'
                : 'Patient feedback will appear here once published'
            }
            description={
              locale === 'ur'
                ? 'ہم صرف مریضوں کی رضامندی سے موصول شدہ مستند آراء ہی دکھاتے ہیں۔'
                : 'We only display verified, consented patient stories approved by Dr. Kaynat Skin & Laser Clinic. You can also connect with the clinic on social channels or request an appointment.'
            }
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  to="/book/treatment"
                  className="h-11 inline-flex items-center rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white hover:bg-[#14532D]"
                >
                  {t.hero.bookCta}
                </Link>
                {clinic?.instagram_url && (
                  <a
                    href={clinic.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] px-5 text-sm font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors"
                  >
                    <span>Instagram</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {clinic?.facebook_url && (
                  <a
                    href={clinic.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] px-5 text-sm font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors"
                  >
                    <span>Facebook</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((rev) => (
              <blockquote
                key={rev.id}
                className="rounded-[24px] border border-[#DCE5DF] bg-white p-6 flex flex-col justify-between shadow-[0_8px_24px_rgba(17,24,39,0.04)]"
              >
                <div>
                  {rev.rating ? (
                    <div className="mb-3 flex items-center gap-1 text-[#C81E1E]" aria-label={`${rev.rating} out of 5`}>
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                  ) : null}
                  <p className="text-sm text-[#111827] leading-relaxed">“{rev.review_text}”</p>
                </div>
                <footer className="mt-5 pt-4 border-t border-[#DCE5DF] text-xs font-semibold text-[#15803D]">
                  {rev.display_name || 'Clinic patient'}
                </footer>
              </blockquote>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
