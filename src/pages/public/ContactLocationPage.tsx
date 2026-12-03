import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { publicApi } from '../../services/api';
import { PageHeaderBanner } from '../../components/EditorialVisuals';
import { buildWhatsAppHref, isValidPhoneInput, resolveSiteBannerMediaId } from '../../lib/clinic-rules';

export function ContactLocationPage() {
  const { publicData, t, locale, pushToast } = useClinic();
  const isUr = locale === 'ur';
  const clinic = publicData?.clinicSettings;

  const phone = clinic?.phone || '03086283066';
  const email = clinic?.email || 'klineliv78@gmail.com';
  const address =
    clinic?.address || 'Hospital Road, near Bilal Dental Clinic, Sadiqabad, Pakistan';
  const whatsappHref = buildWhatsAppHref(
    clinic?.whatsapp || phone,
    'Assalam-o-Alaikum, I would like to contact Dr. Kaynat Skin & Laser Clinic.',
  );

  const [fullName, setFullName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (fullName.trim().length < 2) {
      setErrorMsg(isUr ? 'براہِ کرم اپنا پورا نام درج کریں۔' : 'Please enter your full name.');
      return;
    }
    if (!isValidPhoneInput(phoneInput)) {
      setErrorMsg(
        isUr
          ? 'براہِ کرم 10 سے 15 ہندسوں کا درست فون یا واٹس ایپ نمبر درج کریں۔'
          : 'Please enter a valid 10–15 digit phone or WhatsApp number.',
      );
      return;
    }
    if (message.trim().length < 5) {
      setErrorMsg(
        isUr
          ? 'براہِ کرم مختصر پیغام لکھیں تاکہ ہماری ٹیم آپ کی مدد کر سکے۔'
          : 'Please include a brief message so our clinic team can assist you.',
      );
      return;
    }
    if (!consent) {
      setErrorMsg(
        isUr
          ? 'براہِ کرم بھیجنے سے پہلے پرائیویسی رضامندی کا خانہ منتخب کریں۔'
          : 'Please accept the privacy consent checkbox before sending.',
      );
      return;
    }

    setSubmitting(true);
    try {
      await publicApi.submitContact({
        fullName: fullName.trim(),
        phone: phoneInput.trim(),
        email: emailInput.trim() || undefined,
        subject: subject.trim() || undefined,
        message: message.trim(),
        preferredContact: 'whatsapp',
        consentAccepted: true,
      });
      setSubmitted(true);
      setFullName('');
      setPhoneInput('');
      setEmailInput('');
      setSubject('');
      setMessage('');
      setConsent(false);
      pushToast(
        'success',
        isUr ? 'آپ کا پیغام کلینک کو موصول ہو گیا ہے۔' : 'Your inquiry has been sent to the clinic.',
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isUr
            ? 'پیغام بھیجنے میں دشواری ہوئی۔'
            : 'Unable to send inquiry.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-10 lg:py-16">
      <PageHeaderBanner
        mediaId={resolveSiteBannerMediaId(clinic, 'contact_banner_media_id')}
        alt="Contact & Location Banner"
        className="mb-8"
      />
      <div className="max-w-2xl">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-[#C81E1E]" />
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C81E1E]">
            {t.pages.contactEyebrow}
          </p>
        </div>
        <h1 className="mt-2 font-display text-[38px] leading-[44px] lg:text-[52px] lg:leading-[58px] font-medium tracking-[-0.02em] text-[#111827]">
          {t.pages.contactTitle}
        </h1>
        <p className="mt-3 text-base text-[#4B5563]">
          {t.pages.contactSub}
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 items-start">
        {/* Right column first on mobile for quick call/WhatsApp */}
        <div className="lg:col-span-5 lg:order-2 space-y-6">
          <div className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white p-6 space-y-5 shadow-[0_8px_28px_rgba(17,24,39,0.05)]">
            <h2 className="font-display text-2xl font-medium text-[#111827]">
              {isUr ? 'کلینک کی رابطہ تفصیلات' : 'Clinic Contact Details'}
            </h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#15803D] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#111827]">{isUr ? 'پتہ' : 'Address'}</div>
                  <div className="text-[#4B5563]">{address}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#15803D] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#111827]">{isUr ? 'فون اور واٹس ایپ' : 'Phone & WhatsApp'}</div>
                  <a href={`tel:${phone}`} className="text-[#15803D] font-medium hover:underline">
                    {phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#15803D] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#111827]">{isUr ? 'ای میل' : 'Email'}</div>
                  <a href={`mailto:${email}`} className="text-[#15803D] font-medium hover:underline">
                    {email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#C81E1E] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#111827]">{isUr ? 'کلینک کے اوقات' : 'Clinic Hours'}</div>
                  {clinic?.opening_hours_configured && clinic.opening_hours ? (
                    <div className="text-[#4B5563] space-y-1 mt-1">
                      {Object.entries(clinic.opening_hours).map(([day, val]) => (
                        <div key={day} className="flex justify-between gap-4 text-xs">
                          <span className="capitalize">{day}</span>
                          <span>{val.closed ? (isUr ? 'بند' : 'Closed') : `${val.open} – ${val.close}`}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[#4B5563]">{t.common.hoursUnconfigured}</div>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 h-11 rounded-full bg-[#15803D] px-5 text-sm font-semibold text-white hover:bg-[#14532D] inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`tel:${phone}`}
                className="flex-1 h-11 rounded-full bg-[#16A34A] px-5 text-sm font-semibold text-white hover:bg-[#15803D] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>{isUr ? 'کال کریں' : 'Call Clinic'}</span>
              </a>
            </div>
          </div>

          {/* Map Placeholder (address-based, no fabricated coordinates) */}
          <div className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-[#F7FAF8] p-6">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#C81E1E]">
              {isUr ? 'راستہ اور نقشہ' : 'Directions'}
            </div>
            <p className="mt-2 text-sm text-[#111827]">{address}</p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-10 items-center rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors"
            >
              {isUr ? 'گوگل میپس میں پتہ کھولیں ←' : 'Open address in Google Maps →'}
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 lg:order-1 rounded-[28px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white p-6 sm:p-8 shadow-[0_8px_28px_rgba(17,24,39,0.05)]">
          <h2 className="font-display text-3xl font-medium text-[#111827]">
            {isUr ? 'پیغام بھیجیں' : 'Send an Inquiry'}
          </h2>
          <p className="mt-1 text-sm text-[#4B5563]">
            {isUr
              ? 'اپنی رابطہ تفصیلات چھوڑیں، ہماری کلینک ٹیم جلد آپ سے رابطہ کرے گی۔'
              : 'Prefer to message us directly? Leave your contact details and our team will respond.'}
          </p>

          {submitted ? (
            <div className="mt-6 rounded-[20px] bg-[#ECFDF5] border border-[#15803D]/25 p-6">
              <div className="flex items-center gap-2 text-[#15803D] font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>{isUr ? 'پیغام موصول ہو گیا' : 'Inquiry received'}</span>
              </div>
              <p className="mt-2 text-sm text-[#111827]">
                {isUr
                  ? 'ڈاکٹر کائنات سکن اینڈ لیزر کلینک سے رابطہ کرنے کا شکریہ۔ ہمارا عملہ آپ کی دی گئی تفصیلات پر جواب دے گا۔'
                  : 'Thank you for contacting Dr. Kaynat Skin & Laser Clinic. Our staff will follow up using your contact details.'}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-4 h-10 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
              >
                {isUr ? 'ایک اور پیغام بھیجیں' : 'Send another message'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              {errorMsg && (
                <div className="rounded-[12px] border border-[#C81E1E]/35 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]">
                  {errorMsg}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-[13px] font-semibold mb-2 text-[#111827]">
                    {isUr ? 'پورا نام' : 'Full Name'} <span className="text-[#C81E1E]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isUr ? 'آپ کا پورا نام' : 'Your full name'}
                    className="w-full h-[50px] rounded-[12px] border border-[#DCE5DF] bg-white px-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-phone" className="block text-[13px] font-semibold mb-2 text-[#111827]">
                    {isUr ? 'فون / واٹس ایپ' : 'Phone / WhatsApp'} <span className="text-[#C81E1E]">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="03XX XXXXXXX"
                    className="w-full h-[50px] rounded-[12px] border border-[#DCE5DF] bg-white px-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-email" className="block text-[13px] font-semibold mb-2 text-[#111827]">
                    {t.booking.emailLabel}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-[50px] rounded-[12px] border border-[#DCE5DF] bg-white px-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="block text-[13px] font-semibold mb-2 text-[#111827]">
                    {isUr ? 'موضوع (اختیاری)' : 'Subject (optional)'}
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={isUr ? 'مشاورت سے متعلق سوال' : 'Consultation question'}
                    className="w-full h-[50px] rounded-[12px] border border-[#DCE5DF] bg-white px-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-[13px] font-semibold mb-2 text-[#111827]">
                  {isUr ? 'پیغام' : 'Message'} <span className="text-[#C81E1E]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={isUr ? 'ہمارا کلینک آپ کی کیا مدد کر سکتا ہے؟' : 'How can our clinic assist you?'}
                  className="w-full rounded-[12px] border border-[#DCE5DF] bg-white p-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-3 text-xs text-[#4B5563] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#DCE5DF] accent-[#15803D]"
                />
                <span>
                  {isUr
                    ? 'میں اجازت دیتا/دیتی ہوں کہ کلینک اس سوال کے جواب کے لیے مجھ سے پرائیویسی پالیسی کے مطابق رابطہ کرے۔'
                    : 'I agree that the clinic may contact me regarding this inquiry in accordance with the clinic Privacy Policy.'}
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="h-12 rounded-full bg-[#15803D] px-8 text-sm font-semibold text-white hover:bg-[#14532D] transition-colors disabled:opacity-60"
              >
                {submitting
                  ? isUr ? 'بھیجا جا رہا ہے…' : 'Sending…'
                  : isUr ? 'پیغام بھیجیں' : 'Send Inquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
