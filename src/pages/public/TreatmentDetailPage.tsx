import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronDown, MessageCircle, Stethoscope } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { useBooking } from '../../context/BookingContext';
import { ClinicPhotoFrame } from '../../components/EditorialVisuals';
import { EmptyState } from '../../components/ClinicUI';
import { AccordionPanel } from '../../components/motion/MotionPrimitives';
import { buildWhatsAppHref, formatPublicPrice } from '../../lib/clinic-rules';

export function TreatmentDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { locale, t, publicData, loadingPublic } = useClinic();
  const { setTreatmentId } = useBooking();
  const navigate = useNavigate();
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const treatments = publicData?.treatments || [];
  const treatment = treatments.find((tr) => tr.slug === slug);
  const category = publicData?.serviceCategories.find((c) => c.id === treatment?.category_id);

  if (loadingPublic) {
    return (
      <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-12">
        <div className="h-80 rounded-[24px] bg-white border border-[#DCE5DF] animate-pulse" />
      </div>
    );
  }

  if (!treatment) {
    return (
      <div className="mx-auto max-w-[900px] px-5 py-16">
        <EmptyState
          icon={Stethoscope}
          title={locale === 'ur' ? 'علاج کا صفحہ دستیاب نہیں' : 'Treatment page unavailable'}
          description={
            locale === 'ur'
              ? 'یہ سروس فی الحال دستیاب نہیں۔ تمام دستیاب علاج دیکھیں یا کلینک سے براہِ راست رابطہ کریں۔'
              : 'This service may be unpublished or moved. Explore all currently published care areas or contact the clinic directly.'
          }
          action={
            <Link
              to="/treatments"
              className="h-11 inline-flex items-center rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white hover:bg-[#14532D]"
            >
              {locale === 'ur' ? 'علاج پر واپس جائیں' : 'Back to Treatments'}
            </Link>
          }
        />
      </div>
    );
  }

  const priceLabel = formatPublicPrice(treatment);
  const related = treatments
    .filter((other) => other.id !== treatment.id && other.category_id === treatment.category_id)
    .slice(0, 2);

  const startBooking = () => {
    setTreatmentId(treatment.id);
    navigate('/book/specialist');
  };

  const whatsappHref = buildWhatsAppHref(
    publicData?.clinicSettings.whatsapp || '03086283066',
    `Assalam-o-Alaikum, I would like to enquire about ${treatment.title}.`,
  );

  const infoSections = [
    { title: locale === 'ur' ? 'جائزہ' : 'Overview', body: treatment.description },
    { title: locale === 'ur' ? 'کون موزوں ہے' : 'Who May Be Suitable', body: treatment.suitability },
    { title: locale === 'ur' ? 'تیاری' : 'Preparation', body: treatment.preparation },
    {
      title: locale === 'ur' ? 'احتیاطی تدابیر' : 'Considerations & Risks',
      body: treatment.risks_and_considerations,
    },
    { title: locale === 'ur' ? 'بعد از علاج رہنمائی' : 'Aftercare Guidance', body: treatment.aftercare },
  ].filter((sec) => Boolean(sec.body));

  return (
    <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-10 lg:py-16">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#4B5563] flex items-center gap-2">
        <Link to="/" className="hover:text-[#15803D]">{t.nav.home}</Link>
        <span aria-hidden="true">/</span>
        <Link to="/treatments" className="hover:text-[#15803D]">{t.nav.treatments}</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#111827] font-medium truncate">
          {locale === 'ur' && treatment.title_ur ? treatment.title_ur : treatment.title}
        </span>
      </nav>

      {/* Main Content + Sticky Desktop Booking Panel */}
      <div className="mt-8 grid gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-10">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
                {locale === 'ur' && category?.name_ur ? category.name_ur : category?.name || 'Clinic Care'}
              </p>
            </div>
            <h1 className="mt-2 font-display text-[38px] leading-[44px] lg:text-[52px] lg:leading-[58px] font-medium tracking-[-0.02em] text-[#111827]">
              {locale === 'ur' && treatment.title_ur ? treatment.title_ur : treatment.title}
            </h1>
            {treatment.short_description && (
              <p className="mt-4 text-base lg:text-lg text-[#4B5563] leading-relaxed">
                {treatment.short_description}
              </p>
            )}

            {(treatment.duration_minutes || priceLabel) && (
              <div className="mt-5 flex flex-wrap gap-6 border-y border-[#DCE5DF] py-3.5 text-sm">
                {treatment.duration_minutes && (
                  <div>
                    <span className="text-[#4B5563]">
                      {locale === 'ur' ? 'معمول کا دورانیہ: ' : 'Typical session: '}
                    </span>
                    <span className="font-semibold">{treatment.duration_minutes} minutes</span>
                  </div>
                )}
                {priceLabel && (
                  <div>
                    <span className="text-[#4B5563]">{locale === 'ur' ? 'فیس: ' : 'Fee: '}</span>
                    <span className="font-semibold text-[#15803D]">{priceLabel}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <ClinicPhotoFrame
            mediaId={treatment.cover_media_id}
            label="Replace with clinic photo"
            sublabel={`${treatment.title} — verified clinical imagery slot`}
            aspectClass="aspect-[16/9]"
            variant="treatment"
          />

          <div className="space-y-8">
            {infoSections.map((sec) => (
              <section key={sec.title} className="border-t-2 border-[#C81E1E]/30 pt-6">
                <h2 className="font-display text-3xl font-medium text-[#111827]">{sec.title}</h2>
                <p className="mt-3 text-base text-[#4B5563] leading-relaxed whitespace-pre-line">
                  {sec.body}
                </p>
              </section>
            ))}
          </div>

          {/* FAQs */}
          {treatment.faqs && treatment.faqs.filter((f) => f.is_published).length > 0 && (
            <section className="border-t border-[#DCE5DF] pt-8">
              <h2 className="font-display text-3xl font-medium text-[#111827]">
                {locale === 'ur' ? 'اکثر پوچھے گئے سوالات' : 'Frequently Asked Questions'}
              </h2>
              <div className="mt-4 divide-y divide-[#DCE5DF] rounded-[24px] border border-[#DCE5DF] bg-white px-6">
                {treatment.faqs
                  .filter((f) => f.is_published)
                  .map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                      <div key={faq.id} className="py-4">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                          className="w-full flex items-center justify-between gap-4 text-left rtl:text-right font-semibold text-sm sm:text-base text-[#111827]"
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={`w-4 h-4 shrink-0 text-[#15803D] transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        <AccordionPanel open={isOpen}>
                          <p className="mt-3 text-sm text-[#4B5563] leading-relaxed">{faq.answer}</p>
                        </AccordionPanel>
                      </div>
                    );
                  })}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Desktop Booking Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 rounded-[24px] border border-[#DCE5DF] border-t-[3px] border-t-[#C81E1E] bg-white p-6 shadow-[0_8px_28px_rgba(17,24,39,0.05)] space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D]">
              {locale === 'ur' ? 'مشاورت کی درخواست' : 'Consultation Request'}
            </p>
            <h2 className="mt-1 font-display text-2xl font-medium text-[#111827]">
              {locale === 'ur'
                ? treatment.title_ur || treatment.title
                : `Discuss ${treatment.title}`}
            </h2>
            <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
              {t.common.consultationNote}
            </p>
          </div>

          <button
            type="button"
            onClick={startBooking}
            className="w-full h-12 rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white hover:bg-[#14532D] transition-colors flex items-center justify-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            <span>{t.common.requestAppointment}</span>
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-12 rounded-full bg-[#16A34A] px-6 text-sm font-semibold text-white hover:bg-[#15803D] transition-colors flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.common.whatsappClinic}</span>
          </a>

          <p className="text-xs text-[#4B5563] border-t border-[#DCE5DF] pt-4">
            {t.common.pendingNote}
          </p>
        </aside>
      </div>

      {/* Related Treatments */}
      {related.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#DCE5DF]">
          <h2 className="font-display text-3xl font-medium">
            {locale === 'ur' ? 'متعلقہ علاج' : 'Related Care Options'}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/treatments/${item.slug}`}
                className="rounded-[24px] border border-[#DCE5DF] bg-white p-6 hover:border-[#15803D] transition-colors flex items-center justify-between gap-4"
              >
                <div>
                  <div className="font-display text-2xl font-medium">
                    {locale === 'ur' && item.title_ur ? item.title_ur : item.title}
                  </div>
                  <p className="mt-1 text-sm text-[#4B5563] line-clamp-2">
                    {item.short_description}
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 text-[#15803D] shrink-0 rtl:rotate-180" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
