import React, { useEffect, useMemo, useState } from 'react';
import { Check, Image as ImageIcon, Link2, Trash2, Upload, X } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { validateImageSourceUrl } from '../../lib/clinic-rules';
import type { MediaAsset } from '../../types/clinic';

export interface MediaSlotPickerProps {
  label: string;
  description?: string;
  recommendedCategory?: MediaAsset['category'];
  aspectHint?: string;
  value: string | null;
  media: MediaAsset[];
  onChange: (mediaId: string | null) => void;
  onMediaCreated?: (asset: MediaAsset) => void;
  disabled?: boolean;
  defaultAltText?: string;
}

export function MediaSlotPicker({
  label,
  description,
  recommendedCategory = 'Clinic',
  aspectHint,
  value,
  media,
  onChange,
  onMediaCreated,
  disabled = false,
  defaultAltText,
}: MediaSlotPickerProps) {
  const { adminToken, pushToast, refreshPublic } = useClinic();
  const [urlOpen, setUrlOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [altInput, setAltInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [savingUrl, setSavingUrl] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [urlPreviewError, setUrlPreviewError] = useState(false);

  const imageAssets = useMemo(
    () =>
      media.filter(
        (m) =>
          m.mime_type.startsWith('image/') &&
          m.visibility !== 'private' &&
          m.visibility !== 'restricted',
      ),
    [media],
  );

  const selectedAsset = useMemo(
    () => (value ? media.find((m) => m.id === value) || null : null),
    [media, value],
  );

  useEffect(() => {
    setPreviewError(false);
  }, [selectedAsset?.data_url]);

  useEffect(() => {
    setUrlPreviewError(false);
  }, [urlInput]);

  const urlValidation = useMemo(
    () => (urlInput.trim() ? validateImageSourceUrl(urlInput) : null),
    [urlInput],
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !adminToken || disabled) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!allowed.includes(file.type)) {
      pushToast('error', 'Please select a JPG, PNG, WEBP, or SVG image.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      pushToast('error', 'Please upload images smaller than 3 MB.');
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await adminApi.createMedia(adminToken, {
          file_name: file.name,
          category: recommendedCategory,
          mime_type: file.type,
          size_bytes: file.size,
          alt_text_en: defaultAltText || label || file.name,
          visibility: 'public',
          patient_consent_status: recommendedCategory === 'Results' ? 'granted' : 'not_requested',
          data_url: typeof reader.result === 'string' ? reader.result : undefined,
        });
        const created: MediaAsset | undefined = res?.asset;
        if (created) {
          onMediaCreated?.(created);
          onChange(created.id);
        }
        await refreshPublic();
        pushToast('success', `Uploaded "${file.name}" and assigned to ${label}.`);
      } catch (err) {
        pushToast('error', err instanceof Error ? err.message : 'Unable to upload image.');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyUrl = async () => {
    if (!adminToken || disabled) return;
    const validation = validateImageSourceUrl(urlInput);
    if (!validation.valid || !validation.normalized) {
      pushToast('error', validation.error || 'Please enter a valid image URL.');
      return;
    }

    setSavingUrl(true);
    try {
      const res = await adminApi.createMedia(adminToken, {
        source_url: validation.normalized,
        file_name: validation.fileName || 'linked-banner.jpg',
        category: recommendedCategory,
        mime_type: validation.mimeType || 'image/jpeg',
        alt_text_en: altInput.trim() || defaultAltText || label,
        visibility: 'public',
        patient_consent_status: recommendedCategory === 'Results' ? 'granted' : 'not_requested',
      });
      const created: MediaAsset | undefined = res?.asset;
      if (created) {
        onMediaCreated?.(created);
        onChange(created.id);
      }
      await refreshPublic();
      setUrlInput('');
      setAltInput('');
      setUrlOpen(false);
      pushToast('success', `Image URL applied to ${label}.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to apply image URL.');
    } finally {
      setSavingUrl(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#DCE5DF] dark:border-[#24362B] bg-[#F7FAF8]/70 dark:bg-[#0B120E]/60 p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F2]">{label}</span>
            {selectedAsset ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] dark:bg-[#15803D]/30 px-2 py-0.5 text-[10px] font-semibold text-[#15803D] dark:text-[#4ADE80]">
                {selectedAsset.source_type === 'url' ? 'Pic URL' : 'Uploaded Pic'}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-[#FEF2F2] dark:bg-[#C81E1E]/20 px-2 py-0.5 text-[10px] font-semibold text-[#C81E1E] dark:text-[#FCA5A5]">
                Not Assigned
              </span>
            )}
          </div>
          {description && (
            <p className="mt-0.5 text-[11px] text-[#4B5563] dark:text-[#9FB3A6]">{description}</p>
          )}
          {aspectHint && (
            <p className="mt-0.5 text-[10px] font-medium text-[#15803D] dark:text-[#4ADE80]">
              Recommended: {aspectHint}
            </p>
          )}
        </div>

        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="h-7 inline-flex items-center gap-1 rounded-full bg-[#15803D] px-2.5 text-[11px] font-semibold text-white hover:bg-[#14532D] transition-colors shrink-0"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Live Preview + Controls */}
      <div className="grid sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-4 aspect-[16/10] rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] overflow-hidden flex items-center justify-center">
          {selectedAsset?.data_url && !previewError ? (
            <img
              src={selectedAsset.data_url}
              alt={selectedAsset.alt_text_en || label}
              referrerPolicy="no-referrer"
              onError={() => setPreviewError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-2 text-center text-[#4B5563] dark:text-[#9FB3A6]">
              <ImageIcon className="w-5 h-5 text-[#15803D] dark:text-[#4ADE80] mb-1" />
              <span className="text-[10px] font-medium">
                {previewError ? 'Image failed to load' : 'No picture selected'}
              </span>
            </div>
          )}
        </div>

        <div className="sm:col-span-8 space-y-2.5">
          <select
            aria-label={`Select image for ${label}`}
            disabled={disabled}
            value={value || ''}
            onChange={(e) => onChange(e.target.value || null)}
            className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-xs font-medium disabled:opacity-60"
          >
            <option value="">Default clinical placeholder (none selected)</option>
            {imageAssets.map((m) => (
              <option key={m.id} value={m.id}>
                {m.file_name} ({m.category}
                {m.source_type === 'url' ? ' · URL' : ''})
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-2">
            <label
              className={`h-9 inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-3.5 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors ${
                disabled || uploading ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Uploading…' : 'Upload Pic'}</span>
              <input
                type="file"
                disabled={disabled || uploading}
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              disabled={disabled}
              onClick={() => setUrlOpen((prev) => !prev)}
              className={`h-9 inline-flex items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                urlOpen
                  ? 'bg-[#14532D] text-white'
                  : 'bg-[#16A34A] text-white hover:bg-[#15803D]'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Pic URL</span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline Pic URL Editor */}
      {urlOpen && !disabled && (
        <div className="rounded-xl border border-[#15803D]/35 bg-white dark:bg-[#131F18] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#15803D] dark:text-[#4ADE80]">
              Paste Image URL (https:// or /assets/...)
            </span>
            <button
              type="button"
              onClick={() => setUrlOpen(false)}
              aria-label="Close URL input"
              className="h-6 w-6 inline-flex items-center justify-center rounded-full bg-[#15803D] text-white hover:bg-[#14532D]"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          <div className="grid sm:grid-cols-12 gap-2">
            <input
              type="text"
              inputMode="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com/clinic-banner.jpg"
              aria-label={`Image URL for ${label}`}
              className="sm:col-span-8 h-9 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs focus:border-[#15803D] focus:outline-none"
            />
            <input
              type="text"
              value={altInput}
              onChange={(e) => setAltInput(e.target.value)}
              placeholder="Alt text (optional)"
              aria-label={`Alt text for ${label}`}
              className="sm:col-span-4 h-9 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs focus:border-[#15803D] focus:outline-none"
            />
          </div>

          {urlValidation && !urlValidation.valid && (
            <p className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
              {urlValidation.error}
            </p>
          )}

          {urlValidation?.valid && urlValidation.normalized && (
            <div className="flex items-center gap-3 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] p-2 bg-[#F7FAF8] dark:bg-[#0B120E]">
              <div className="h-12 w-20 rounded overflow-hidden bg-white dark:bg-[#131F18] shrink-0 flex items-center justify-center border border-[#DCE5DF] dark:border-[#24362B]">
                {!urlPreviewError ? (
                  <img
                    src={urlValidation.normalized}
                    alt="URL preview"
                    referrerPolicy="no-referrer"
                    onError={() => setUrlPreviewError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-[9px] text-[#C81E1E] text-center px-1">Preview blocked</span>
                )}
              </div>
              <div className="min-w-0 flex-1 text-[11px] text-[#4B5563] dark:text-[#9FB3A6]">
                <div className="font-semibold text-[#111827] dark:text-[#F1F5F2] truncate">
                  {urlValidation.fileName}
                </div>
                <div className="truncate">{urlValidation.normalized}</div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={savingUrl || !urlValidation?.valid}
              onClick={handleApplyUrl}
              className="h-8 inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D] disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{savingUrl ? 'Applying…' : 'Apply URL'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
