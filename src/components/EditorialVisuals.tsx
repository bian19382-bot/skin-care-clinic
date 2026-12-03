import React, { useEffect, useState } from 'react';
import { Camera, ShieldCheck } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';

interface ClinicPhotoFrameProps {
  mediaId?: string | null;
  label?: string;
  sublabel?: string;
  aspectClass?: string;
  className?: string;
  variant?: 'clinic' | 'doctor' | 'treatment' | 'journal';
  fit?: 'cover' | 'contain';
}

export function ClinicPhotoFrame({
  mediaId,
  label = 'Replace with clinic photo',
  sublabel,
  aspectClass = 'aspect-[4/3]',
  className = '',
  variant = 'clinic',
  fit = 'cover',
}: ClinicPhotoFrameProps) {
  const { publicData } = useClinic();
  const asset = mediaId ? publicData?.publicMedia.find((m) => m.id === mediaId) : null;
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [asset?.data_url]);

  if (asset?.data_url && !imgError) {
    if (fit === 'contain') {
      return (
        <div
          className={`relative overflow-hidden rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white shadow-[0_16px_44px_rgba(17,24,39,0.08)] ${className}`}
          style={{ borderRadius: 'var(--clinic-radius-card, 24px)' }}
        >
          <img
            src={asset.data_url}
            alt={asset.alt_text_en || label}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="block w-full h-auto max-h-[540px] object-contain mx-auto"
          />
        </div>
      );
    }

    return (
      <div
        className={`relative overflow-hidden rounded-[24px] border border-[#DCE5DF] bg-[#F7FAF8] ${aspectClass} ${className}`}
        style={{ borderRadius: 'var(--clinic-radius-card, 24px)' }}
      >
        <img
          src={asset.data_url}
          alt={asset.alt_text_en || label}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          style={{ objectPosition: asset.focal_point || '50% 50%' }}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] bg-gradient-to-br from-[#FFFFFF] via-[#F7FAF8] to-[#ECFDF5] dark:from-[#131F18] dark:via-[#0F1813] dark:to-[#18291F] flex flex-col items-center justify-center p-6 text-center ${aspectClass} ${className}`}
      style={{ borderRadius: 'var(--clinic-radius-card, 24px)' }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-[18px] border border-[#15803D]/20"
      />
      <svg
        aria-hidden="true"
        className="w-16 h-16 mb-3 transition-transform duration-700 group-hover:scale-105"
        viewBox="0 0 64 64"
        fill="none"
      >
        <circle cx="32" cy="32" r="28" stroke="#15803D" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 4" />
        <circle cx="32" cy="32" r="20" fill="#FFFFFF" stroke="#DCE5DF" strokeWidth="1" />
        <rect x="29.5" y="21" width="5" height="22" rx="1.2" fill="#C81E1E" fillOpacity="0.88" />
        <rect x="21" y="29.5" width="22" height="5" rx="1.2" fill="#C81E1E" fillOpacity="0.88" />
      </svg>

      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#15803D] dark:text-[#4ADE80]">
        <Camera className="w-3.5 h-3.5" strokeWidth={1.5} />
        <span>{label}</span>
      </div>
      {sublabel ? (
        <p className="mt-1.5 max-w-[240px] text-xs text-[#4B5563] dark:text-[#9FB3A6] leading-relaxed">{sublabel}</p>
      ) : (
        <p className="mt-1 text-[11px] text-[#4B5563] dark:text-[#9FB3A6]">
          {variant === 'doctor'
            ? 'Dr. Kaynat Imtiaz — verified clinic portrait slot'
            : 'Authentic clinic photography slot'}
        </p>
      )}
    </div>
  );
}

interface PageHeaderBannerProps {
  mediaId?: string | null;
  alt: string;
  caption?: string;
  className?: string;
}

export function PageHeaderBanner({ mediaId, alt, caption, className = '' }: PageHeaderBannerProps) {
  const { publicData } = useClinic();
  const asset = mediaId ? publicData?.publicMedia.find((m) => m.id === mediaId) : null;
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [asset?.data_url]);

  if (!asset?.data_url || imgError) {
    return null;
  }

  return (
    <div
      className={`relative overflow-hidden rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-[#F7FAF8] shadow-sm ${className}`}
      style={{ borderRadius: 'var(--clinic-radius-card, 24px)' }}
    >
      <img
        src={asset.data_url}
        alt={asset.alt_text_en || alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-44 sm:h-60 lg:h-72 object-cover"
        style={{ objectPosition: asset.focal_point || '50% 50%' }}
      />
      {caption && (
        <div className="bg-[#C81E1E] text-white px-5 py-2 text-xs font-medium tracking-wide flex items-center justify-between gap-3">
          <span>{caption}</span>
          <span className="text-[10px] uppercase tracking-[0.14em] text-white/90">Dr. Kaynat Clinic</span>
        </div>
      )}
    </div>
  );
}

export function PatientResultPlaceholder({
  sideLabel,
  aspectClass = 'aspect-[4/3]',
}: {
  sideLabel: string;
  aspectClass?: string;
}) {
  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center p-5 text-center bg-[#F7FAF8] dark:bg-[#0B120E] text-[#111827] dark:text-[#F1F5F2] ${aspectClass}`}
    >
      <ShieldCheck className="w-6 h-6 text-[#15803D] dark:text-[#4ADE80] mb-2" strokeWidth={1.5} />
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#15803D] dark:text-[#4ADE80]">
        {sideLabel}
      </span>
      <span className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6]">Approved patient image required</span>
    </div>
  );
}
