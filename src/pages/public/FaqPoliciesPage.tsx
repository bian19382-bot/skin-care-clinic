import React, { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { AccordionPanel } from '../../components/motion/MotionPrimitives';

export function FaqPoliciesPage() {
  const { publicData, t, locale } = useClinic();
  const isUr = locale === 'ur';
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>('appt-1');

  const clinic = publicData?.clinicSettings;
  const phone = clinic?.phone || '03086283066';

  const hoursAnswer = useMemo(() => {
    if (clinic?.opening_hours_configured && clinic.opening_hours) {
      const summary = Object.entries(clinic.opening_hours)
        .map(([day, val]) => `${day}: ${val.closed ? (isUr ? 'بند' : 'Closed') : `${val.open}–${val.close}`}`)
        .join(' · ');
      return isUr ? `کلینک کے موجودہ اوقاتِ کار: ${summary}` : `Current clinic hours: ${summary}`;
    }
    return isUr
      ? `براہِ کرم موجودہ اوقاتِ کار کی تصدیق کے لیے کلینک سے ${phone} یا واٹس ایپ پر رابطہ کریں۔`
      : `Please contact the clinic directly on ${phone} or via WhatsApp to confirm current hours.`;
  }, [clinic, phone, isUr]);

  const faqGroups = useMemo(() => {
    if (isUr) {
      return [
        {
          group: 'اپوائنٹمنٹس',
          items: [
            {
              id: 'appt-1',
              q: 'کیا میری آن لائن بکنگ فوراً کنفرم ہو جاتی ہے؟',
              a: 'نہیں۔ ہر آن لائن درخواست ابتدائی طور پر "Pending confirmation" حیثیت میں موصول ہوتی ہے۔ کلینک کی ٹیم واٹس ایپ یا فون کے ذریعے آپ کے وقت کی تصدیق کرتی ہے۔',
            },
            {
              id: 'appt-2',
              q: 'کلینک کھلنے کے اوقات کیا ہیں؟',
              a: hoursAnswer,
            },
          ],
        },
        {
          group: 'علاج اور مشاورت',
          items: [
            {
              id: 'tr-1',
              q: 'مجھے کیسے معلوم ہوگا کہ میری جلد یا بالوں کے لیے کون سا علاج موزوں ہے؟',
              a: 'طبی مشاورت کے دوران جلد اور بالوں کا معائنہ کر کے موزونیت کا تعین کیا جاتا ہے۔ کسی بھی طریقۂ علاج سے قبل تمام تفصیلات بالمشافہ بتائی جاتی ہیں۔',
            },
          ],
        },
        {
          group: 'تیاری اور بعد از علاج نگہداشت',
          items: [
            {
              id: 'prep-1',
              q: 'کیا مشاورت کے وقت میں اپنی موجودہ اسکن کیئر مصنوعات ساتھ لاؤں؟',
              a: 'جی ہاں، اپنی موجودہ مصنوعات یا ان کی فہرست/تصاویر ساتھ لانے سے ڈاکٹر کائنات امتیاز کو آپ کی روٹین کا درست جائزہ لینے میں مدد ملتی ہے۔',
            },
          ],
        },
        {
          group: 'ادائیگیاں',
          items: [
            {
              id: 'pay-1',
              q: 'کیا میں اپوائنٹمنٹ کی درخواست کے وقت آن لائن فیس ادا کر سکتا ہوں؟',
              a: 'اس ویب سائٹ پر فی الحال آن لائن ادائیگی کی سہولت موجود نہیں ہے۔ مشاورت اور علاج کی فیس کے لیے کلینک سے رابطہ کریں۔',
            },
          ],
        },
        {
          group: 'پرائیویسی',
          items: [
            {
              id: 'priv-1',
              q: 'میری ذاتی رابطہ معلومات کیسے محفوظ رکھی جاتی ہیں؟',
              a: 'اپوائنٹمنٹ یا رابطہ فارم کے ذریعے دی گئی معلومات صرف آپ کی درخواست کا جواب دینے کے لیے استعمال ہوتی ہیں اور صرف مجاز کلینک عملے تک محدود رہتی ہیں۔',
            },
          ],
        },
      ];
    }

    return [
      {
        group: 'Appointments',
        items: [
          {
            id: 'appt-1',
            q: 'Is my online booking immediately confirmed?',
            a: 'No. Every online submission is an appointment request with status Pending confirmation. Our clinic team confirms your visit directly via WhatsApp or phone.',
          },
          {
            id: 'appt-2',
            q: 'What are the clinic opening hours?',
            a: hoursAnswer,
          },
        ],
      },
      {
        group: 'Treatments',
        items: [
          {
            id: 'tr-1',
            q: 'How do I know which treatment suits my skin or hair?',
            a: 'A consultation helps determine suitability. Individual needs vary, and care plans are discussed in person before any procedure.',
          },
        ],
      },
      {
        group: 'Preparation & Aftercare',
        items: [
          {
            id: 'prep-1',
            q: 'Should I bring my current skincare products to my consultation?',
            a: 'Yes, bringing a list or photos of products you currently use helps Dr. Kaynat Imtiaz review your routine accurately.',
          },
        ],
      },
      {
        group: 'Payments',
        items: [
          {
            id: 'pay-1',
            q: 'Can I pay online when requesting an appointment?',
            a: 'Online payment is not currently available on this website. Please contact the clinic for consultation and procedure fee details.',
          },
        ],
      },
      {
        group: 'Privacy',
        items: [
          {
            id: 'priv-1',
            q: 'How is my personal contact information handled?',
            a: 'Contact details submitted through appointment or inquiry forms are used strictly to respond to your clinic request and are accessible only to authorized clinic staff.',
          },
        ],
      },
    ];
  }, [isUr, hoursAnswer]);

  const filteredGroups = useMemo(() => {
    if (!query.trim()) return faqGroups;
    const q = query.trim().toLowerCase();
    return faqGroups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (it) => it.q.toLowerCase().includes(q) || it.a.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [query, faqGroups]);

  return (
    <div className="mx-auto max-w-[960px] px-5 md:px-8 py-10 lg:py-16 space-y-12">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C81E1E]">
          {t.pages.faqEyebrow}
        </p>
        <h1 className="mt-2 font-display text-[38px] leading-[44px] lg:text-[52px] lg:leading-[58px] font-medium tracking-[-0.02em] text-[#111827]">
          {t.pages.faqTitle}
        </h1>
        <p className="mt-3 text-base text-[#4B5563]">
          {t.pages.faqSub}
        </p>

        <div className="mt-6 relative max-w-md">
          <Search className="w-4 h-4 text-[#4B5563] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isUr ? 'سوالات تلاش کریں...' : 'Search questions...'}
            aria-label={isUr ? 'سوالات تلاش کریں' : 'Search FAQs'}
            className="w-full h-11 rounded-[12px] border border-[#DCE5DF] bg-white pl-10 pr-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
          />
        </div>
      </div>

      {/* Grouped Accordions */}
      <div className="space-y-8">
        {filteredGroups.map((group) => (
          <section key={group.group}>
            <h2 className="font-display text-2xl font-medium text-[#111827]">{group.group}</h2>
            <div className="mt-3 divide-y divide-[#DCE5DF] rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white px-6">
              {group.items.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id} className="py-4">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="w-full flex items-center justify-between gap-4 text-left rtl:text-right text-sm sm:text-base font-semibold text-[#111827]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#15803D] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AccordionPanel open={isOpen}>
                      <p className="mt-3 text-sm text-[#4B5563] leading-relaxed">{item.a}</p>
                    </AccordionPanel>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Policy Sections */}
      <section className="space-y-6 pt-8 border-t-2 border-[#C81E1E]/35">
        <div id="booking-policy" className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white p-6">
          <h2 className="font-display text-2xl font-medium text-[#111827]">
            {isUr ? 'اپوائنٹمنٹ کی درخواست اور تبدیلی کی پالیسی' : 'Appointment Request & Rescheduling Policy'}
          </h2>
          <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
            {t.common.pendingNote}{' '}
            {isUr
              ? `اپوائنٹمنٹ کا وقت تبدیل یا منسوخ کرنے کے لیے براہِ کرم ${phone} پر رابطہ کریں۔`
              : `For rescheduling or cancellation assistance, please contact the clinic on ${phone}.`}{' '}
            {t.common.noOnlinePayments}
          </p>
        </div>

        <div id="privacy" className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white p-6">
          <h2 className="font-display text-2xl font-medium text-[#111827]">
            {t.footer.privacy}
          </h2>
          <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
            {isUr
              ? 'ڈاکٹر کائنات سکن اینڈ لیزر کلینک صرف وہی رابطہ معلومات جمع کرتا ہے جو آپ اپنی رضامندی سے سوالات یا اپوائنٹمنٹ کی درخواست کے لیے فراہم کرتے ہیں۔ مریضوں کے طبی ریکارڈ صرف مجاز کلینک عملے تک محدود رہتے ہیں۔'
              : 'Dr. Kaynat Skin & Laser Clinic collects only the contact information you voluntarily provide to respond to inquiries and manage appointment requests. Patient clinical records and attachments are restricted strictly to authorized clinic staff.'}
          </p>
        </div>

        <div id="terms" className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white p-6">
          <h2 className="font-display text-2xl font-medium text-[#111827]">
            {isUr ? 'شرائط و ضوابط اور طبی انتباہ' : 'Terms & Educational Disclaimer'}
          </h2>
          <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
            {t.common.educationalDisclaimer}{' '}
            {isUr
              ? 'کسی مخصوص طبی یا جمالیاتی نتیجے کی ضمانت نہیں دی جاتی؛ موزونیت کا تعین بالمشافہ مشاورت کے دوران انفرادی طور پر کیا جاتا ہے۔'
              : 'No specific medical or aesthetic outcome is guaranteed; suitability is determined individually during an in-person consultation.'}
          </p>
        </div>
      </section>
    </div>
  );
}
