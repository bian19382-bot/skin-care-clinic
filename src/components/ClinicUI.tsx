import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileEdit,
  Info,
  MoveHorizontal,
  X,
  XCircle,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { clampSliderPercent, motionTokens } from './motion/motionTokens';

export function StatusBadge({
  status,
}: {
  status:
    | 'pending'
    | 'confirmed'
    | 'completed'
    | 'cancelled'
    | 'draft'
    | 'needs_clinician_review'
    | 'published'
    | 'archived'
    | 'approved'
    | 'rejected';
}) {
  const configs: Record<
    string,
    { label: string; classes: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }
  > = {
    pending: {
      label: 'Pending confirmation',
      classes: 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#78350F]/40 dark:text-[#FDE68A] border-[#F59E0B]/40',
      Icon: Clock,
    },
    confirmed: {
      label: 'Confirmed',
      classes: 'bg-[#ECFDF5] text-[#15803D] dark:bg-[#15803D]/30 dark:text-[#86EFAC] border-[#15803D]/30',
      Icon: CheckCircle2,
    },
    completed: {
      label: 'Completed',
      classes: 'bg-[#15803D] text-white border-[#15803D]',
      Icon: CheckCircle2,
    },
    cancelled: {
      label: 'Cancelled',
      classes: 'bg-[#FEF2F2] text-[#C81E1E] dark:bg-[#7F1D1D]/40 dark:text-[#FCA5A5] border-[#FECACA] dark:border-[#991B1B]',
      Icon: XCircle,
    },
    draft: {
      label: 'Draft',
      classes: 'bg-[#F7FAF8] text-[#4B5563] dark:bg-[#1B2B22] dark:text-[#9FB3A6] border-[#DCE5DF] dark:border-[#24362B]',
      Icon: FileEdit,
    },
    needs_clinician_review: {
      label: 'Needs clinician review',
      classes: 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#78350F]/40 dark:text-[#FDE68A] border-[#F59E0B]/40',
      Icon: AlertCircle,
    },
    published: {
      label: 'Published',
      classes: 'bg-[#ECFDF5] text-[#15803D] dark:bg-[#15803D]/30 dark:text-[#86EFAC] border-[#15803D]/30',
      Icon: CheckCircle2,
    },
    archived: {
      label: 'Archived',
      classes: 'bg-[#F7FAF8] text-[#4B5563] dark:bg-[#1B2B22] dark:text-[#9FB3A6] border-[#DCE5DF] dark:border-[#24362B]',
      Icon: Info,
    },
    approved: {
      label: 'Approved',
      classes: 'bg-[#ECFDF5] text-[#15803D] dark:bg-[#15803D]/30 dark:text-[#86EFAC] border-[#15803D]/30',
      Icon: CheckCircle2,
    },
    rejected: {
      label: 'Rejected',
      classes: 'bg-[#FEF2F2] text-[#C81E1E] dark:bg-[#7F1D1D]/40 dark:text-[#FCA5A5] border-[#FECACA] dark:border-[#991B1B]',
      Icon: XCircle,
    },
  };

  const cfg = configs[status] || configs.draft;
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap shrink-0 ${cfg.classes}`}
    >
      <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
      <span>{cfg.label}</span>
    </span>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-6 py-12 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] dark:bg-[#15803D]/25 text-[#15803D] dark:text-[#4ADE80]">
        <Icon className="w-5 h-5" strokeWidth={1.5} />
      </div>
      <h3 className="font-display text-2xl font-medium text-[#111827] dark:text-[#F1F5F2]">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#4B5563] dark:text-[#9FB3A6] leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export function CardSkeletonGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-5 animate-pulse"
        >
          <div className="aspect-[4/3] rounded-[16px] bg-[#F7FAF8] dark:bg-[#1B2B22]" />
          <div className="mt-4 h-3 w-24 rounded bg-[#F7FAF8] dark:bg-[#1B2B22]" />
          <div className="mt-2 h-6 w-3/4 rounded bg-[#F7FAF8] dark:bg-[#1B2B22]" />
          <div className="mt-3 h-4 w-full rounded bg-[#F7FAF8] dark:bg-[#1B2B22]" />
          <div className="mt-1.5 h-4 w-5/6 rounded bg-[#F7FAF8] dark:bg-[#1B2B22]" />
        </div>
      ))}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  busy = false,
  children,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  children?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 backdrop-blur-xs p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.22, ease: motionTokens.easeLuxury }}
            className="w-full max-w-[520px] rounded-[28px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6 sm:p-8 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="confirm-dialog-title"
                className="font-display text-2xl font-medium text-[#111827] dark:text-[#F1F5F2]"
              >
                {title}
              </h2>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Close dialog"
                className="rounded-full p-2 text-[#15803D] hover:bg-[#ECFDF5] dark:hover:bg-[#24362B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#4B5563] dark:text-[#9FB3A6] leading-relaxed">
              {description}
            </p>
            {children && <div className="mt-4">{children}</div>}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                ref={cancelRef}
                type="button"
                onClick={onCancel}
                className="h-11 rounded-full border border-[#15803D] bg-[#ECFDF5] dark:border-[#24362B] dark:bg-[#1B2B22] px-5 text-sm font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#15803D] hover:text-white transition-colors"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onConfirm}
                className={`h-11 rounded-full px-5 text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
                  danger
                    ? 'bg-[#C81E1E] hover:bg-[#991B1B]'
                    : 'bg-[#15803D] hover:bg-[#14532D]'
                }`}
              >
                {busy ? 'Processing…' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useClinic();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: motionTokens.easeLuxury }}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-[16px] border px-4 py-3 text-sm shadow-lg ${
              toast.type === 'error'
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                : toast.type === 'info'
                  ? 'bg-white border-[#DCE5DF] text-[#111827]'
                  : 'bg-[#ECFDF5] border-[#15803D]/30 text-[#14532D]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#C81E1E]" />
              ) : toast.type === 'info' ? (
                <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#15803D]" />
              ) : (
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#15803D]" />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function BeforeAfterSlider({
  title,
  beforeLabel = 'Before',
  afterLabel = 'After',
  beforeImageUrl,
  afterImageUrl,
  intervalLabel,
  caption,
}: {
  title: string;
  beforeLabel?: string;
  afterLabel?: string;
  beforeImageUrl?: string | null;
  afterImageUrl?: string | null;
  intervalLabel?: string | null;
  caption?: string | null;
}) {
  const [percent, setPercent] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragging = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPercent(clampSliderPercent(raw));
  };

  return (
    <div
      className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] overflow-hidden shadow-[0_8px_28px_rgba(17,24,39,0.05)]"
      style={{ borderRadius: 'var(--clinic-radius-card, 24px)' }}
    >
      <div
        ref={containerRef}
        className="relative aspect-[4/3] select-none overflow-hidden bg-[#F7FAF8] dark:bg-[#0B120E] touch-none"
        onPointerDown={(e) => {
          dragging.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging.current) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
      >
        {/* After layer */}
        {afterImageUrl ? (
          <img
            src={afterImageUrl}
            alt={`${title} — ${afterLabel}`}
            className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#ECFDF5] dark:bg-[#131F18]">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#15803D] dark:text-[#4ADE80]">
              {afterLabel}
            </span>
            <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
              Approved patient image required
            </p>
          </div>
        )}

        {/* Before layer clipped */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#F7FAF8] dark:bg-[#1B2B22]"
          style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
        >
          {beforeImageUrl ? (
            <img
              src={beforeImageUrl}
              alt={`${title} — ${beforeLabel}`}
              className="h-full w-full object-cover pointer-events-none"
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4B5563] dark:text-[#9FB3A6]">
                {beforeLabel}
              </span>
              <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                Approved patient image required
              </p>
            </div>
          )}
        </div>

        {/* Divider line & accessible keyboard slider handle */}
        <div
          className="absolute inset-y-0 w-0.5 bg-white shadow"
          style={{ left: `${percent}%` }}
        >
          <button
            type="button"
            role="slider"
            aria-label={`${title} before and after comparison slider`}
            aria-valuemin={5}
            aria-valuemax={95}
            aria-valuenow={percent}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') setPercent((p) => Math.max(5, p - 5));
              if (e.key === 'ArrowRight') setPercent((p) => Math.min(95, p + 5));
            }}
            className="absolute top-1/2 -left-5 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE5DF] bg-white text-[#15803D] shadow-md focus-visible:ring-2 focus-visible:ring-[#15803D]"
          >
            <MoveHorizontal className="w-4 h-4" />
          </button>
        </div>

        <span className="pointer-events-none absolute top-3 left-3 rounded-[8px] border border-[#DCE5DF] bg-white/90 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#111827]">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute top-3 right-3 rounded-[8px] border border-[#DCE5DF] bg-white/90 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#15803D]">
          {afterLabel}
        </span>
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
          <span className="font-medium text-[#111827] dark:text-[#F1F5F2]">{title}</span>
          {intervalLabel && <span className="text-[#C81E1E] font-medium">{intervalLabel}</span>}
        </div>
        {caption && (
          <p className="mt-2 text-sm text-[#4B5563] dark:text-[#9FB3A6] leading-relaxed">
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}
