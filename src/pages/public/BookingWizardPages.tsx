import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  MessageCircle,
  Search,
  UserCheck,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { useBooking } from '../../context/BookingContext';
import { publicApi } from '../../services/api';
import {
  buildWhatsAppHref,
  formatPktDateTime,
  formatPublicPrice,
  isValidPhoneInput,
  maskPhoneNumber,
  resolveSiteBannerMediaId,
} from '../../lib/clinic-rules';
import { ClinicPhotoFrame, PageHeaderBanner } from '../../components/EditorialVisuals';
import { StatusBadge } from '../../components/ClinicUI';
import { motionTokens } from '../../components/motion/motionTokens';
import type { TimeSlotOption } from '../../types/clinic';

function BookingShell({
  step,
  title,
  subtitle,
  children,
}: {
  step: 1 | 2 | 3 | 4 | 5;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const { publicData, locale, t } = useClinic();
  const isUr = locale === 'ur';
  const whatsappHref = buildWhatsAppHref(
    publicData?.clinicSettings.whatsapp || '03086283066',
    'Assalam-o-Alaikum, I need help booking a consultation at Dr. Kaynat Skin & Laser Clinic.',
  );

  const steps = [
    { num: 1, label: t.booking.stepTreatment },
    { num: 2, label: t.booking.stepSpecialist },
    { num: 3, label: t.booking.stepSchedule },
    { num: 4, label: t.booking.stepDetails },
  ];

  return (
    <div className="mx-auto max-w-[1040px] px-5 md:px-8 py-8 lg:py-14">
      <PageHeaderBanner
        mediaId={resolveSiteBannerMediaId(publicData?.clinicSettings, 'booking_banner_media_id')}
        alt="Consultation Booking Banner"
        className="mb-6"
      />
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b-2 border-[#C81E1E]/35">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C81E1E]">
            {t.booking.eyebrow}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-medium text-[#111827]">
            {title}
          </h1>
          {subtitle && <p className="mt-1 text-sm text-[#4B5563]">{subtitle}</p>}
        </div>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{isUr ? 'واٹس ایپ مدد' : 'WhatsApp Help'}</span>
        </a>
      </div>

      {step <= 4 && (
        <div className="mt-6 space-y-2">
          <div className="h-2 w-full rounded-full bg-[#FEE2E2] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#C81E1E] transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
          <nav aria-label="Booking progress" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {steps.map((s) => {
              const active = step === s.num;
              const done = step > s.num;
              return (
                <div
                  key={s.num}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold flex items-center gap-2 transition-colors ${
                    active
                      ? 'border-[#991B1B] bg-[#C81E1E] text-white'
                      : done
                        ? 'border-[#15803D]/35 bg-[#ECFDF5] text-[#15803D]'
                        : 'border-[#DCE5DF] bg-white text-[#4B5563]'
                  }`}
                >
                  <span className="tabular-nums">{s.num}.</span>
                  <span className="truncate">{s.label}</span>
                </div>
              );
            })}
          </nav>
        </div>
      )}

      <motion.div
        key={step}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.28, ease: motionTokens.easeLuxury }}
        className="mt-8"
      >
        {children}
      </motion.div>
    </div>
  );
}

// 13 — Booking Step 1: Select Treatment (/book/treatment)
export function BookingTreatmentStep() {
  const { publicData, t, locale } = useClinic();
  const isUr = locale === 'ur';
  const { treatmentId, setTreatmentId } = useBooking();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const treatments = publicData?.treatments || [];
  const categories = publicData?.serviceCategories || [];

  const filtered = useMemo(() => {
    if (!query.trim()) return treatments;
    const q = query.trim().toLowerCase();
    return treatments.filter((item) =>
      `${item.title} ${item.short_description || ''}`.toLowerCase().includes(q),
    );
  }, [treatments, query]);

  return (
    <BookingShell
      step={1}
      title={t.booking.treatmentTitle}
      subtitle={t.booking.treatmentSub}
    >
      <div className="mb-6 relative max-w-md">
        <Search className="w-4 h-4 text-[#4B5563] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.pages.searchTreatments}
          aria-label={isUr ? 'بکنگ کے لیے علاج تلاش کریں' : 'Search treatments for booking'}
          className="w-full h-11 rounded-[12px] border border-[#DCE5DF] bg-white pl-10 pr-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item) => {
          const cat = categories.find((c) => c.id === item.category_id);
          const price = formatPublicPrice(item);
          const selected = treatmentId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTreatmentId(item.id)}
              aria-pressed={selected}
              className={`rounded-[20px] border p-5 text-left rtl:text-right transition-all flex items-start justify-between gap-4 ${
                selected
                  ? 'border-[#15803D] bg-[#ECFDF5] ring-1 ring-[#15803D]'
                  : 'border-[#DCE5DF] bg-white hover:border-[#15803D]'
              }`}
            >
              <div>
                <div className="text-xs font-medium text-[#4B5563]">
                  {cat?.name || (isUr ? 'مشاورت' : 'Consultation')}
                  {item.duration_minutes ? ` · ${item.duration_minutes} ${isUr ? 'منٹ' : 'min'}` : ''}
                  {price ? ` · ${price}` : ''}
                </div>
                <div className="mt-1 font-display text-2xl font-medium text-[#111827]">
                  {item.title}
                </div>
                {item.short_description && (
                  <p className="mt-1.5 text-xs text-[#4B5563] line-clamp-2">
                    {item.short_description}
                  </p>
                )}
              </div>
              <div
                className={`mt-1 h-6 w-6 shrink-0 rounded-full border flex items-center justify-center ${
                  selected
                    ? 'border-[#15803D] bg-[#15803D] text-white'
                    : 'border-[#DCE5DF] bg-white'
                }`}
              >
                {selected && <Check className="w-3.5 h-3.5" />}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-8 pt-6 border-t border-[#DCE5DF] flex items-center justify-between gap-4">
        <Link
          to="/treatments"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4B5563] hover:text-[#111827]"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{isUr ? 'علاج پر واپس جائیں' : 'Back to treatments'}</span>
        </Link>
        <button
          type="button"
          disabled={!treatmentId}
          onClick={() => navigate('/book/specialist')}
          className="h-12 rounded-full bg-[#15803D] px-8 text-sm font-semibold text-white hover:bg-[#14532D] disabled:opacity-45"
        >
          {t.common.continue}
        </button>
      </div>
    </BookingShell>
  );
}

// 14 — Booking Step 2: Choose Specialist (/book/specialist)
export function BookingSpecialistStep() {
  const { publicData, t, locale } = useClinic();
  const isUr = locale === 'ur';
  const { treatmentId, staffMemberId, setStaffMemberId } = useBooking();
  const navigate = useNavigate();

  const bookableStaff = useMemo(
    () =>
      (publicData?.staffMembers || []).filter(
        (s) =>
          s.is_active &&
          s.is_bookable &&
          (!treatmentId ||
            s.assigned_treatment_ids.length === 0 ||
            s.assigned_treatment_ids.includes(treatmentId)),
      ),
    [publicData?.staffMembers, treatmentId],
  );

  // Auto-preselect sole active bookable clinician (Dr. Kaynat Imtiaz)
  useEffect(() => {
    if (!staffMemberId && bookableStaff.length === 1) {
      setStaffMemberId(bookableStaff[0].id);
    }
  }, [bookableStaff, staffMemberId, setStaffMemberId]);

  if (!treatmentId) {
    return <Navigate to="/book/treatment" replace />;
  }

  return (
    <BookingShell
      step={2}
      title={t.booking.specialistTitle}
      subtitle={
        bookableStaff.length === 1
          ? isUr
            ? `فی الحال ${bookableStaff[0].full_name} کے ساتھ بکنگ جاری ہے۔`
            : `Currently booking with ${bookableStaff[0].full_name}.`
          : t.booking.specialistSub
      }
    >
      <div className="grid gap-5 md:grid-cols-2">
        {bookableStaff.map((member) => {
          const selected = staffMemberId === member.id;
          return (
            <button
              key={member.id}
              type="button"
              onClick={() => setStaffMemberId(member.id)}
              aria-pressed={selected}
              className={`rounded-[24px] border p-5 text-left rtl:text-right transition-all flex gap-4 items-center ${
                selected
                  ? 'border-[#15803D] bg-[#ECFDF5] ring-1 ring-[#15803D]'
                  : 'border-[#DCE5DF] bg-white hover:border-[#15803D]'
              }`}
            >
              <div className="w-20 shrink-0">
                <ClinicPhotoFrame
                  mediaId={member.portrait_media_id}
                  label={isUr ? 'تصویر' : 'Photo'}
                  aspectClass="aspect-[4/5]"
                  variant="doctor"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-display text-2xl font-medium text-[#111827]">
                  {member.full_name}
                </div>
                {member.public_title && (
                  <div className="text-xs font-semibold text-[#15803D] mt-0.5">
                    {member.public_title}
                  </div>
                )}
                {member.experience_years != null && (
                  <div className="text-xs text-[#4B5563] mt-1">
                    {isUr ? `${member.experience_years} سال کا تجربہ` : `${member.experience_years} years' experience`}
                  </div>
                )}
              </div>
              <div
                className={`h-6 w-6 shrink-0 rounded-full border flex items-center justify-center ${
                  selected
                    ? 'border-[#15803D] bg-[#15803D] text-white'
                    : 'border-[#DCE5DF] bg-white'
                }`}
              >
                {selected && <Check className="w-3.5 h-3.5" />}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-8 pt-6 border-t border-[#DCE5DF] flex items-center justify-between gap-4">
        <Link
          to="/book/treatment"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4B5563] hover:text-[#111827]"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.common.back}</span>
        </Link>
        <button
          type="button"
          disabled={!staffMemberId}
          onClick={() => navigate('/book/schedule')}
          className="h-12 rounded-full bg-[#15803D] px-8 text-sm font-semibold text-white hover:bg-[#14532D] disabled:opacity-45"
        >
          {t.common.continue}
        </button>
      </div>
    </BookingShell>
  );
}

// 15 — Booking Step 3: Date & Time (/book/schedule)
export function BookingScheduleStep() {
  const { publicData, t, locale } = useClinic();
  const isUr = locale === 'ur';
  const { treatmentId, staffMemberId, selectedDate, selectedSlot, setSchedule } = useBooking();
  const navigate = useNavigate();

  // Compute upcoming 14 days in Asia/Karachi
  const upcomingDates = useMemo(() => {
    const out: Array<{ isoDate: string; label: string; weekday: string }> = [];
    const now = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(now.getTime() + i * 86400000);
      const isoDate = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Karachi',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(d);
      const label = new Intl.DateTimeFormat('en-PK', {
        timeZone: 'Asia/Karachi',
        month: 'short',
        day: 'numeric',
      }).format(d);
      const weekday = new Intl.DateTimeFormat('en-PK', {
        timeZone: 'Asia/Karachi',
        weekday: 'short',
      }).format(d);
      out.push({ isoDate, label, weekday });
    }
    return out;
  }, []);

  const [activeDate, setActiveDate] = useState<string>(selectedDate || upcomingDates[0].isoDate);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [slots, setSlots] = useState<TimeSlotOption[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!treatmentId || !staffMemberId || !activeDate) return;
    let cancelled = false;
    setLoadingSlots(true);
    setErrorMsg(null);
    publicApi
      .getAvailability(treatmentId, staffMemberId, activeDate)
      .then((res) => {
        if (cancelled) return;
        setConfigured(res.configured);
        setSlots(res.slots);
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : isUr
              ? 'دستیاب اوقات معلوم نہیں ہو سکے۔'
              : 'Unable to check availability.',
        );
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [treatmentId, staffMemberId, activeDate, isUr]);

  if (!treatmentId || !staffMemberId) {
    return <Navigate to="/book/treatment" replace />;
  }

  const whatsappHref = buildWhatsAppHref(
    publicData?.clinicSettings.whatsapp || '03086283066',
    'Assalam-o-Alaikum, I would like to request an appointment date and time.',
  );

  return (
    <BookingShell
      step={3}
      title={t.booking.scheduleTitle}
      subtitle={t.booking.scheduleSub}
    >
      {configured === false ? (
        <div className="rounded-[24px] border border-[#DCE5DF] bg-white p-8 text-center space-y-4">
          <Clock className="w-8 h-8 mx-auto text-[#C81E1E]" strokeWidth={1.5} />
          <h2 className="font-display text-2xl font-medium text-[#111827]">
            {isUr ? 'آن لائن وقت کی فہرست فی الحال دستیاب نہیں ہے۔' : 'Online time slots are not available yet.'}
          </h2>
          <p className="max-w-md mx-auto text-sm text-[#4B5563]">
            {isUr
              ? 'اپنی مشاورت کا وقت طے کرنے کے لیے براہِ کرم کلینک سے واٹس ایپ یا فون نمبر 03086283066 پر رابطہ کریں۔'
              : 'Online time slots are not available yet. Please contact the clinic on WhatsApp or call 03086283066 to arrange your consultation time.'}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-7 text-sm font-semibold text-white hover:bg-[#14532D]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.common.whatsappClinic}</span>
            </a>
            <Link
              to="/contact"
              className="h-12 inline-flex items-center rounded-full border border-[#15803D] bg-[#ECFDF5] px-6 text-sm font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors"
            >
              {isUr ? 'رابطہ فارم بھیجیں' : 'Send Contact Inquiry'}
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Date Selector Strip */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#4B5563] mb-3">
              {isUr ? 'تاریخ منتخب کریں' : 'Select Date'}
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-7 gap-2.5">
              {upcomingDates.map((d) => {
                const isSelected = activeDate === d.isoDate;
                return (
                  <button
                    key={d.isoDate}
                    type="button"
                    onClick={() => {
                      setActiveDate(d.isoDate);
                      setSchedule(d.isoDate, null);
                    }}
                    className={`min-h-[60px] rounded-[14px] border p-2.5 text-center transition-colors ${
                      isSelected
                        ? 'border-[#15803D] bg-[#15803D] text-white'
                        : 'border-[#DCE5DF] bg-white text-[#111827] hover:border-[#15803D]'
                    }`}
                  >
                    <div className="text-[11px] opacity-80">{d.weekday}</div>
                    <div className="text-xs font-semibold mt-0.5 tabular-nums">{d.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Slots */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#4B5563] mb-3">
              {isUr ? 'دستیاب اوقات (پاکستانی وقت)' : 'Available Time Slots (PKT)'}
            </h2>
            {loadingSlots ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-11 rounded-full bg-[#ECFDF5] animate-pulse" />
                ))}
              </div>
            ) : errorMsg ? (
              <div className="rounded-[16px] border border-[#C81E1E]/30 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
                {errorMsg}
              </div>
            ) : slots.length === 0 ? (
              <div className="rounded-[20px] border border-[#DCE5DF] bg-white p-6 text-sm text-[#4B5563]">
                {isUr
                  ? 'اس تاریخ کے لیے کوئی وقت دستیاب نہیں ہے۔ اوپر سے کوئی اور تاریخ منتخب کریں یا واٹس ایپ پر رابطہ کریں۔'
                  : 'No slots are available on this date. Try another date above or message the clinic on WhatsApp.'}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {slots.map((slot) => {
                  const isChosen = selectedSlot?.startsAt === slot.startsAt;
                  return (
                    <button
                      key={slot.startsAt}
                      type="button"
                      onClick={() => setSchedule(activeDate, slot)}
                      className={`h-11 rounded-full border text-sm font-semibold tabular-nums transition-colors ${
                        isChosen
                          ? 'border-[#15803D] bg-[#15803D] text-white'
                          : 'border-[#DCE5DF] bg-white text-[#111827] hover:border-[#15803D]'
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-8 pt-6 border-t border-[#DCE5DF] flex items-center justify-between gap-4">
        <Link
          to="/book/specialist"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4B5563] hover:text-[#111827]"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.common.back}</span>
        </Link>
        <button
          type="button"
          disabled={!selectedSlot}
          onClick={() => navigate('/book/details')}
          className="h-12 rounded-full bg-[#15803D] px-8 text-sm font-semibold text-white hover:bg-[#14532D] disabled:opacity-45"
        >
          {t.common.continue}
        </button>
      </div>
    </BookingShell>
  );
}

// 16 — Booking Step 4: Patient Details (/book/details)
export function BookingDetailsStep() {
  const { publicData, locale, t, pushToast } = useClinic();
  const isUr = locale === 'ur';
  const { treatmentId, staffMemberId, selectedSlot, setReceipt } = useBooking();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [preferredContact, setPreferredContact] = useState<'whatsapp' | 'phone' | 'email'>('whatsapp');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [idempotencyKey] = useState(
    () => `bk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  );

  if (!treatmentId || !staffMemberId || !selectedSlot) {
    return <Navigate to="/book/treatment" replace />;
  }

  const treatment = publicData?.treatments.find((item) => item.id === treatmentId);
  const staff = publicData?.staffMembers.find((s) => s.id === staffMemberId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (fullName.trim().length < 2) {
      setErrorMsg(isUr ? 'براہِ کرم اپنا پورا نام درج کریں۔' : 'Please enter your full name.');
      return;
    }
    if (!isValidPhoneInput(phone)) {
      setErrorMsg(
        isUr ? 'براہِ کرم درست فون یا واٹس ایپ نمبر درج کریں۔' : 'Please enter a valid phone or WhatsApp number.',
      );
      return;
    }
    if (preferredContact === 'email' && !email.trim().includes('@')) {
      setErrorMsg(
        isUr
          ? 'براہِ کرم درست ای میل درج کریں یا واٹس ایپ/فون منتخب کریں۔'
          : 'Please enter an email address or select WhatsApp/Phone.',
      );
      return;
    }
    if (!consent) {
      setErrorMsg(
        isUr
          ? 'براہِ کرم پرائیویسی اور رابطے کی رضامندی کا خانہ منتخب کریں۔'
          : 'Please confirm the privacy and contact consent checkbox.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await publicApi.submitBooking({
        treatmentId,
        staffMemberId,
        startsAt: selectedSlot.startsAt,
        endsAt: selectedSlot.endsAt,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        message: message.trim() || undefined,
        preferredContact,
        preferredLocale: locale,
        consentAccepted: true,
        idempotencyKey,
      });

      setReceipt({
        ...res,
        phoneMasked: maskPhoneNumber(phone.trim()),
      });
      navigate('/book/confirmation');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : isUr
            ? 'اپوائنٹمنٹ کی درخواست جمع نہیں ہو سکی۔'
            : 'Unable to submit appointment request.';
      setErrorMsg(msg);
      pushToast('error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BookingShell
      step={4}
      title={t.booking.detailsTitle}
      subtitle={t.booking.detailsSub}
    >
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 rounded-[24px] border border-[#DCE5DF] bg-white p-6 sm:p-8 space-y-5 shadow-[0_8px_28px_rgba(17,24,39,0.05)]"
        >
          {errorMsg && (
            <div className="rounded-[12px] border border-[#C81E1E]/35 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]">
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="bk-name" className="block text-[13px] font-semibold mb-2 text-[#111827]">
              {t.booking.fullNameLabel}
            </label>
            <input
              id="bk-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={isUr ? 'آپ کا پورا نام' : 'Your full name'}
              className="w-full h-[50px] rounded-[12px] border border-[#DCE5DF] px-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bk-phone" className="block text-[13px] font-semibold mb-2 text-[#111827]">
              {t.booking.phoneLabel}
            </label>
            <input
              id="bk-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03XX XXXXXXX"
              className="w-full h-[50px] rounded-[12px] border border-[#DCE5DF] px-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bk-email" className="block text-[13px] font-semibold mb-2 text-[#111827]">
              {t.booking.emailLabel}
            </label>
            <input
              id="bk-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-[50px] rounded-[12px] border border-[#DCE5DF] px-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-[13px] font-semibold mb-2 text-[#111827]">
              {t.booking.preferredContactLabel}
            </span>
            <div className="flex flex-wrap gap-2">
              {(['whatsapp', 'phone', 'email'] as const).map((method) => {
                const disabled = method === 'email' && !email.trim();
                return (
                  <button
                    key={method}
                    type="button"
                    disabled={disabled}
                    onClick={() => setPreferredContact(method)}
                    className={`h-10 rounded-full px-4 text-xs font-semibold border capitalize transition-colors disabled:opacity-40 ${
                      preferredContact === method
                        ? 'border-[#15803D] bg-[#15803D] text-white'
                        : 'border-[#15803D]/40 bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white'
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label htmlFor="bk-note" className="text-[13px] font-semibold text-[#111827]">
                {t.booking.messageLabel}
              </label>
              <span className="text-xs text-[#4B5563]">{message.length}/500</span>
            </div>
            <textarea
              id="bk-note"
              rows={3}
              maxLength={500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                isUr
                  ? 'مختصر وضاحت لکھیں کہ آپ کس مسئلے پر مشاورت چاہتے ہیں۔'
                  : 'Brief note about what you would like to discuss (avoid sensitive medical records here).'
              }
              className="w-full rounded-[12px] border border-[#DCE5DF] p-4 text-sm text-[#111827] focus:border-[#15803D] focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-3 text-xs text-[#4B5563] cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#DCE5DF] accent-[#15803D]"
            />
            <span>{t.booking.consentLabel}</span>
          </label>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/book/schedule"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4B5563] hover:text-[#111827]"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{t.common.back}</span>
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="h-12 rounded-full bg-[#15803D] px-8 text-sm font-semibold text-white hover:bg-[#14532D] disabled:opacity-60"
            >
              {submitting ? t.booking.submitting : t.booking.submitRequest}
            </button>
          </div>
        </form>

        {/* Summary Panel */}
        <aside className="lg:col-span-5 rounded-[24px] border border-[#DCE5DF] bg-white p-6 space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#111827]">
            {isUr ? 'درخواست کا خلاصہ' : 'Request Summary'}
          </h2>
          <div className="space-y-3 text-sm border-t border-[#DCE5DF] pt-4">
            <div>
              <div className="text-xs text-[#4B5563]">{t.booking.stepTreatment}</div>
              <div className="font-semibold text-[#111827]">{treatment?.title}</div>
            </div>
            <div>
              <div className="text-xs text-[#4B5563]">{t.booking.stepSpecialist}</div>
              <div className="font-semibold flex items-center gap-1.5 text-[#111827]">
                <UserCheck className="w-4 h-4 text-[#15803D]" />
                <span>{staff?.full_name}</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-[#4B5563]">
                {isUr ? 'مطلوبہ تاریخ اور وقت (پاکستانی وقت)' : 'Requested Date & Time (PKT)'}
              </div>
              <div className="font-semibold flex items-center gap-1.5 text-[#111827]">
                <Calendar className="w-4 h-4 text-[#15803D]" />
                <span>{formatPktDateTime(selectedSlot.startsAt)}</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-[#4B5563] border-t border-[#DCE5DF] pt-4">
            {t.common.pendingNote}
          </p>
        </aside>
      </div>
    </BookingShell>
  );
}

// 17 — Booking Request Received (/book/confirmation)
export function BookingRequestReceivedPage() {
  const { publicData, t, locale } = useClinic();
  const isUr = locale === 'ur';
  const { receipt, resetBooking } = useBooking();

  if (!receipt) {
    return <Navigate to="/book/treatment" replace />;
  }

  const whatsappHref = buildWhatsAppHref(
    publicData?.clinicSettings.whatsapp || '03086283066',
    `Assalam-o-Alaikum, I just submitted appointment request ${receipt.publicReference} for ${receipt.treatmentTitle}.`,
  );

  return (
    <BookingShell step={5} title={t.booking.receivedTitle}>
      <div className="mx-auto max-w-xl rounded-[28px] border border-[#DCE5DF] bg-white p-8 text-center shadow-[0_16px_48px_rgba(17,24,39,0.08)] space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF5] text-[#15803D]">
          <CheckCircle2 className="w-7 h-7" strokeWidth={1.5} />
        </div>

        <div className="flex justify-center">
          <StatusBadge status="pending" />
        </div>

        <h2 className="font-display text-3xl font-medium text-[#111827]">
          {t.booking.receivedTitle}
        </h2>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          {t.booking.statusPendingLabel} · {t.common.pendingNote}
        </p>

        <div className="rounded-[20px] bg-[#F7FAF8] border border-[#DCE5DF] p-5 text-left rtl:text-right text-sm space-y-2.5">
          <div className="flex justify-between gap-2">
            <span className="text-[#4B5563]">{t.booking.referenceLabel}</span>
            <span className="font-semibold tabular-nums text-[#111827]">{receipt.publicReference}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#4B5563]">{t.booking.stepTreatment}</span>
            <span className="font-semibold text-right text-[#111827]">{receipt.treatmentTitle}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#4B5563]">{t.booking.stepSpecialist}</span>
            <span className="font-semibold text-[#111827]">{receipt.staffName}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#4B5563]">{isUr ? 'مطلوبہ وقت' : 'Requested Time (PKT)'}</span>
            <span className="font-semibold text-[#111827]">{formatPktDateTime(receipt.startsAt)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#4B5563]">{isUr ? 'رابطہ نمبر' : 'Contact'}</span>
            <span className="font-semibold text-[#111827]">{receipt.phoneMasked}</span>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 inline-flex items-center justify-center gap-2 rounded-full bg-[#15803D] px-7 text-sm font-semibold text-white hover:bg-[#14532D]"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.common.whatsappClinic}</span>
          </a>
          <Link
            to="/"
            onClick={() => resetBooking()}
            className="h-12 inline-flex items-center justify-center rounded-full border border-[#15803D] bg-[#ECFDF5] px-7 text-sm font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors"
          >
            {t.common.backToHome}
          </Link>
        </div>
      </div>
    </BookingShell>
  );
}
