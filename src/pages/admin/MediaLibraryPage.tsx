import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ExternalLink,
  FileText,
  Grid,
  Image as ImageIcon,
  Link2,
  List,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { BeforeAfterSlider, ConfirmDialog, EmptyState, StatusBadge } from '../../components/ClinicUI';
import { MediaSlotPicker } from '../../components/admin/MediaSlotPicker';
import { SITE_BANNER_SLOTS } from '../../lib/site-banners';
import { validateImageSourceUrl } from '../../lib/clinic-rules';
import type {
  ClinicSettings,
  ConsentStatus,
  GalleryCase,
  MediaAsset,
  MediaVisibility,
  Treatment,
} from '../../types/clinic';

const CATEGORIES: Array<MediaAsset['category']> = [
  'Doctor & Staff',
  'Clinic',
  'Treatment',
  'Results',
  'Journal',
  'Brand Assets',
  'Documents',
];

const BANNER_GROUPS: Array<'Brand & Hero' | 'About Clinic Tour' | 'Page Header Banners' | 'Admin Portal'> = [
  'Brand & Hero',
  'About Clinic Tour',
  'Page Header Banners',
  'Admin Portal',
];

export function MediaLibraryPage() {
  const { adminToken, adminUser, pushToast, refreshPublic, publicData } = useClinic();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: 'media' | 'banners' | 'gallery' =
    tabParam === 'banners' ? 'banners' : tabParam === 'gallery' ? 'gallery' : 'media';

  const setActiveTab = (next: 'media' | 'banners' | 'gallery') => {
    setSearchParams(next === 'media' ? {} : { tab: next }, { replace: true });
  };

  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [galleryCases, setGalleryCases] = useState<GalleryCase[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [clinicSettings, setClinicSettings] = useState<ClinicSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<'All' | MediaAsset['category']>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [uploadCategory, setUploadCategory] = useState<MediaAsset['category']>('Clinic');
  const [altEn, setAltEn] = useState('');
  const [altUr, setAltUr] = useState('');
  const [visibility, setVisibility] = useState<MediaVisibility>('public');
  const [consentStatus, setConsentStatus] = useState<ConsentStatus>('not_requested');
  const [uploading, setUploading] = useState(false);

  // Pic URL Mode in Media Library
  const [urlPanelOpen, setUrlPanelOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [savingUrl, setSavingUrl] = useState(false);
  const [urlPreviewError, setUrlPreviewError] = useState(false);

  // Saving indicator for banner slot updates
  const [savingSlotKey, setSavingSlotKey] = useState<string | null>(null);

  // New Before/After Case form
  const [caseTitle, setCaseTitle] = useState('');
  const [caseTreatmentId, setCaseTreatmentId] = useState('');
  const [caseBeforeMediaId, setCaseBeforeMediaId] = useState('');
  const [caseAfterMediaId, setCaseAfterMediaId] = useState('');
  const [caseInterval, setCaseInterval] = useState('');
  const [caseCaption, setCaseCaption] = useState('');
  const [caseConsent, setCaseConsent] = useState<ConsentStatus>('pending');
  const [casePublishNow, setCasePublishNow] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [deleteCaseId, setDeleteCaseId] = useState<string | null>(null);

  const canManageSiteBanners =
    adminUser && ['owner_admin', 'clinic_admin'].includes(adminUser.role);

  const load = useCallback(() => {
    if (!adminToken) return;
    setLoading(true);
    Promise.all([
      adminApi.getMedia(adminToken),
      adminApi.getGalleryCases(adminToken),
      adminApi.getTreatments(adminToken),
      canManageSiteBanners
        ? adminApi.getSettings(adminToken).catch(() => null)
        : Promise.resolve(null),
    ])
      .then(([mediaRes, galleryRes, treatRes, settingsRes]) => {
        setMedia(mediaRes.media || []);
        setGalleryCases(galleryRes.galleryCases || []);
        setTreatments(treatRes.treatments || []);
        if (settingsRes?.clinicSettings) {
          setClinicSettings(settingsRes.clinicSettings);
        }
      })
      .finally(() => setLoading(false));
  }, [adminToken, canManageSiteBanners]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setUrlPreviewError(false);
  }, [urlInput]);

  const urlValidation = useMemo(
    () => (urlInput.trim() ? validateImageSourceUrl(urlInput) : null),
    [urlInput],
  );

  const effectiveSettings = clinicSettings || publicData?.clinicSettings || null;

  const assignedBannersCount = useMemo(() => {
    if (!effectiveSettings) return 0;
    return SITE_BANNER_SLOTS.filter((slot) => {
      if (slot.key === 'logo_media_id') return Boolean(effectiveSettings.logo_media_id);
      if (slot.key === 'doctor_portrait_media_id') {
        return Boolean(effectiveSettings.doctor_portrait_media_id);
      }
      return Boolean(effectiveSettings.site_banners?.[slot.key]);
    }).length;
  }, [effectiveSettings]);

  const filtered = useMemo(() => {
    if (categoryFilter === 'All') return media;
    return media.filter((m) => m.category === categoryFilter);
  }, [media, categoryFilter]);

  const resultImages = useMemo(
    () => media.filter((m) => m.category === 'Results' && m.mime_type.startsWith('image/')),
    [media],
  );

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !adminToken) return;
    const isImage = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'].includes(file.type);
    const isDoc = file.type === 'application/pdf';
    if (!isImage && !isDoc) {
      pushToast('error', 'Allowed media formats: JPG, PNG, WEBP, SVG, or PDF for Documents.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      pushToast('error', 'Please upload files smaller than 3 MB.');
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await adminApi.createMedia(adminToken, {
          file_name: file.name,
          category: uploadCategory,
          mime_type: file.type,
          size_bytes: file.size,
          alt_text_en: altEn.trim() || file.name,
          alt_text_ur: altUr.trim() || null,
          visibility: uploadCategory === 'Documents' ? 'private' : visibility,
          patient_consent_status: uploadCategory === 'Results' ? consentStatus : 'not_requested',
          data_url: typeof reader.result === 'string' ? reader.result : undefined,
        });
        pushToast('success', 'Picture uploaded to Media Library.');
        setAltEn('');
        setAltUr('');
        load();
        await refreshPublic();
      } catch (err) {
        pushToast('error', err instanceof Error ? err.message : 'Unable to upload asset.');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePicUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const validation = validateImageSourceUrl(urlInput);
    if (!validation.valid || !validation.normalized) {
      pushToast('error', validation.error || 'Please enter a valid image URL.');
      return;
    }
    setSavingUrl(true);
    try {
      await adminApi.createMedia(adminToken, {
        source_url: validation.normalized,
        file_name: validation.fileName || 'linked-image.jpg',
        category: uploadCategory === 'Documents' ? 'Clinic' : uploadCategory,
        mime_type: validation.mimeType || 'image/jpeg',
        alt_text_en: altEn.trim() || validation.fileName || 'Clinic photo',
        alt_text_ur: altUr.trim() || null,
        visibility: uploadCategory === 'Documents' ? 'public' : visibility,
        patient_consent_status: uploadCategory === 'Results' ? consentStatus : 'not_requested',
      });
      pushToast('success', 'Pic URL saved to Media Library.');
      setUrlInput('');
      setAltEn('');
      setAltUr('');
      setUrlPanelOpen(false);
      load();
      await refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save image URL.');
    } finally {
      setSavingUrl(false);
    }
  };

  const handleAssignBannerSlot = async (
    slotKey: string,
    storageType: 'top_level' | 'site_banners',
    mediaId: string | null,
    slotLabel: string,
  ) => {
    if (!adminToken || !canManageSiteBanners) return;
    setSavingSlotKey(slotKey);
    try {
      const payloadClinic: Partial<ClinicSettings> =
        storageType === 'top_level'
          ? slotKey === 'logo_media_id'
            ? { logo_media_id: mediaId }
            : { doctor_portrait_media_id: mediaId }
          : {
              site_banners: {
                ...(effectiveSettings?.site_banners || {}),
                [slotKey]: mediaId,
              },
            };

      const res = await adminApi.saveSettings(adminToken, {
        clinicSettings: payloadClinic,
      });
      if (res?.clinicSettings) {
        setClinicSettings(res.clinicSettings);
      }
      await refreshPublic();
      pushToast(
        'success',
        mediaId ? `${slotLabel} updated on public website.` : `${slotLabel} cleared back to default.`,
      );
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update website banner slot.');
    } finally {
      setSavingSlotKey(null);
    }
  };

  const handleToggleConsent = async (asset: MediaAsset) => {
    if (!adminToken) return;
    const nextConsent: ConsentStatus =
      asset.patient_consent_status === 'granted' ? 'pending' : 'granted';
    try {
      await adminApi.updateMedia(adminToken, asset.id, { patient_consent_status: nextConsent });
      pushToast('success', `Consent updated to ${nextConsent}.`);
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update asset.');
    }
  };

  const handleDelete = async () => {
    if (!adminToken || !deleteTarget) return;
    try {
      await adminApi.deleteMedia(adminToken, deleteTarget.id);
      pushToast('success', 'Media asset removed.');
      setDeleteTarget(null);
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleCreateGalleryCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !caseTitle.trim()) return;
    try {
      await adminApi.createGalleryCase(adminToken, {
        title: caseTitle.trim(),
        treatment_id: caseTreatmentId || null,
        before_media_id: caseBeforeMediaId || null,
        after_media_id: caseAfterMediaId || null,
        interval_label: caseInterval.trim() || null,
        caption: caseCaption.trim() || null,
        consent_status: caseConsent,
        is_published: casePublishNow,
        publication_status: casePublishNow ? 'published' : 'draft',
      });
      pushToast('success', casePublishNow ? 'Consented case published.' : 'Results case saved as draft.');
      setCaseTitle('');
      setCaseInterval('');
      setCaseCaption('');
      setCasePublishNow(false);
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save results case.');
    }
  };

  const canDelete = adminUser && ['owner_admin', 'clinic_admin'].includes(adminUser.role);
  const canPublishCase = adminUser && ['owner_admin', 'clinic_admin', 'clinician'].includes(adminUser.role);

  return (
    <div className="space-y-6">
      {/* Medical Red Top Status Strip */}
      <div className="rounded-2xl bg-[#C81E1E] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-semibold">
          Website Media, Banners &amp; Photo Studio — Upload Pic or paste Pic URL to display anywhere on the clinic website
        </div>
        <div className="text-xs font-mono font-semibold tabular-nums">
          {assignedBannersCount} / {SITE_BANNER_SLOTS.length} Banner Slots Live
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">Media, Website Banners &amp; Results</h1>
          <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
            Upload photos or link image URLs, assign every website banner &amp; clinic photo slot, and manage consented before/after cases.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex flex-wrap rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-1 text-xs font-semibold gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('media')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === 'media'
                  ? 'bg-[#15803D] text-white'
                  : 'text-[#15803D] dark:text-[#4ADE80] hover:bg-[#ECFDF5] dark:hover:bg-[#15803D]/20'
              }`}
            >
              Media Assets ({media.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('banners')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === 'banners'
                  ? 'bg-[#15803D] text-white'
                  : 'text-[#15803D] dark:text-[#4ADE80] hover:bg-[#ECFDF5] dark:hover:bg-[#15803D]/20'
              }`}
            >
              Website Banners &amp; Slots ({assignedBannersCount}/{SITE_BANNER_SLOTS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('gallery')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === 'gallery'
                  ? 'bg-[#15803D] text-white'
                  : 'text-[#15803D] dark:text-[#4ADE80] hover:bg-[#ECFDF5] dark:hover:bg-[#15803D]/20'
              }`}
            >
              Results Cases ({galleryCases.length})
            </button>
          </div>
          {activeTab === 'media' && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`h-9 w-9 inline-flex items-center justify-center rounded-xl border transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'border-[#15803D] bg-[#ECFDF5] dark:bg-[#15803D]/20 text-[#15803D] dark:text-[#4ADE80]'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`h-9 w-9 inline-flex items-center justify-center rounded-xl border transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'border-[#15803D] bg-[#ECFDF5] dark:bg-[#15803D]/20 text-[#15803D] dark:text-[#4ADE80]'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {activeTab === 'media' ? (
        <>
          {/* Upload Pic + Pic URL Bar */}
          <div className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-5 space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Category</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as MediaAsset['category'])}
                  className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2.5 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Alt Text (EN)</label>
                <input
                  type="text"
                  value={altEn}
                  onChange={(e) => setAltEn(e.target.value)}
                  placeholder="Describe image honestly"
                  className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Visibility</label>
                <select
                  disabled={uploadCategory === 'Documents'}
                  value={uploadCategory === 'Documents' ? 'private' : visibility}
                  onChange={(e) => setVisibility(e.target.value as MediaVisibility)}
                  className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2.5 text-xs disabled:opacity-60"
                >
                  <option value="public">Public Website</option>
                  <option value="private">Private Clinic Only</option>
                  <option value="restricted">Restricted</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Patient Consent (Results)</label>
                <select
                  disabled={uploadCategory !== 'Results'}
                  value={consentStatus}
                  onChange={(e) => setConsentStatus(e.target.value as ConsentStatus)}
                  className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2.5 text-xs disabled:opacity-60"
                >
                  <option value="not_requested">Not requested</option>
                  <option value="pending">Pending</option>
                  <option value="granted">Granted</option>
                </select>
              </div>
              <label className="h-10 inline-flex items-center justify-center gap-2 rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white cursor-pointer hover:bg-[#14532D] transition-colors">
                <Upload className="w-4 h-4" />
                <span>{uploading ? 'Uploading…' : 'Upload Pic'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml,application/pdf"
                  onChange={handleUpload}
                  className="sr-only"
                />
              </label>
              <button
                type="button"
                onClick={() => setUrlPanelOpen((prev) => !prev)}
                className={`h-10 inline-flex items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold text-white transition-colors ${
                  urlPanelOpen ? 'bg-[#14532D]' : 'bg-[#16A34A] hover:bg-[#15803D]'
                }`}
              >
                <Link2 className="w-4 h-4" />
                <span>Pic URL</span>
              </button>
            </div>

            {urlPanelOpen && (
              <form
                onSubmit={handleSavePicUrl}
                className="rounded-2xl border border-[#15803D]/35 bg-[#F7FAF8] dark:bg-[#0B120E] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#15803D] dark:text-[#4ADE80]">
                    Add Banner or Photo by Image URL
                  </span>
                  <button
                    type="button"
                    onClick={() => setUrlPanelOpen(false)}
                    aria-label="Close Pic URL form"
                    className="h-7 w-7 inline-flex items-center justify-center rounded-full bg-[#15803D] text-white hover:bg-[#14532D]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid sm:grid-cols-12 gap-3 items-center">
                  <input
                    type="text"
                    inputMode="url"
                    required
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/banner.jpg or /assets/photo.png"
                    aria-label="Image source URL"
                    className="sm:col-span-9 h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-xs focus:border-[#15803D] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={savingUrl || !urlValidation?.valid}
                    className="sm:col-span-3 h-10 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D] disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{savingUrl ? 'Saving…' : 'Save Pic URL'}</span>
                  </button>
                </div>

                {urlValidation && !urlValidation.valid && (
                  <p className="text-xs font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
                    {urlValidation.error}
                  </p>
                )}

                {urlValidation?.valid && urlValidation.normalized && (
                  <div className="flex items-center gap-3 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-2.5">
                    <div className="h-14 w-24 rounded-lg overflow-hidden bg-[#F7FAF8] dark:bg-[#0B120E] shrink-0 flex items-center justify-center border border-[#DCE5DF] dark:border-[#24362B]">
                      {!urlPreviewError ? (
                        <img
                          src={urlValidation.normalized}
                          alt="Live URL preview"
                          referrerPolicy="no-referrer"
                          onError={() => setUrlPreviewError(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] text-[#C81E1E] text-center px-1">Preview unavailable</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 text-xs">
                      <div className="font-semibold truncate">{urlValidation.fileName}</div>
                      <div className="text-[11px] text-[#4B5563] dark:text-[#9FB3A6] truncate">
                        {urlValidation.normalized}
                      </div>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {(['All', ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`h-9 rounded-full px-4 text-xs font-semibold transition-colors ${
                  categoryFilter === cat
                    ? 'bg-[#15803D] text-white'
                    : 'border border-[#15803D]/50 bg-[#ECFDF5] dark:bg-[#15803D]/20 text-[#15803D] dark:text-[#4ADE80] hover:bg-[#15803D] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="h-48 rounded-[24px] bg-white dark:bg-[#131F18] animate-pulse" />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={ImageIcon}
              title="No clinic media uploaded in this folder"
              description="Use Upload Pic or Pic URL above to add clinic photos, hero banners, or consented results."
            />
          ) : viewMode === 'grid' ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((asset) => (
                <div
                  key={asset.id}
                  className="rounded-[20px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] overflow-hidden flex flex-col justify-between"
                >
                  <div className="aspect-[16/10] bg-[#F6FAF7] dark:bg-[#0B120E] flex items-center justify-center overflow-hidden">
                    {asset.data_url && asset.mime_type.startsWith('image/') ? (
                      <img
                        src={asset.data_url}
                        alt={asset.alt_text_en || asset.file_name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FileText className="w-8 h-8 text-[#4B5563] dark:text-[#9FB3A6]" />
                    )}
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-[#15803D] dark:text-[#4ADE80]">
                          {asset.category}
                        </span>
                        <span className="rounded-full bg-[#ECFDF5] dark:bg-[#15803D]/25 px-2 py-0.5 text-[10px] font-semibold text-[#15803D] dark:text-[#4ADE80]">
                          {asset.source_type === 'url' ? 'Pic URL' : 'Upload'}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[#4B5563] dark:text-[#9FB3A6] capitalize">
                        {asset.visibility === 'private' && <Lock className="w-3 h-3" />}
                        {asset.visibility}
                      </span>
                    </div>
                    <div className="text-sm font-semibold truncate">{asset.file_name}</div>
                    {asset.category === 'Results' && (
                      <button
                        type="button"
                        onClick={() => handleToggleConsent(asset)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          asset.patient_consent_status === 'granted'
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#16A34A]/20 text-[#15803D] dark:text-[#4ADE80] border border-[#15803D]/40'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Consent: {asset.patient_consent_status}</span>
                      </button>
                    )}
                    <div className="flex items-center justify-between pt-2 border-t border-[#DCE5DF] dark:border-[#24362B] text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                      <span>
                        {asset.source_type === 'url'
                          ? 'External URL'
                          : `${Math.round(asset.size_bytes / 1024)} KB`}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(asset)}
                          className="text-[#C81E1E] dark:text-[#F87171] hover:underline inline-flex items-center gap-1 font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#DCE5DF] dark:border-[#24362B] text-xs uppercase text-[#4B5563] dark:text-[#9FB3A6]">
                  <tr>
                    <th className="py-3 px-5">File</th>
                    <th className="py-3 px-4">Source</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Visibility</th>
                    <th className="py-3 px-4">Consent</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE5DF] dark:divide-[#24362B]">
                  {filtered.map((asset) => (
                    <tr key={asset.id}>
                      <td className="py-3 px-5 font-medium">{asset.file_name}</td>
                      <td className="py-3 px-4 text-xs">
                        {asset.source_type === 'url' ? 'Pic URL' : 'Uploaded'}
                      </td>
                      <td className="py-3 px-4 text-xs">{asset.category}</td>
                      <td className="py-3 px-4 text-xs capitalize">{asset.visibility}</td>
                      <td className="py-3 px-4 text-xs capitalize">{asset.patient_consent_status}</td>
                      <td className="py-3 px-5 text-right">
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(asset)}
                            className="text-xs font-semibold text-[#C81E1E] dark:text-[#F87171]"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : activeTab === 'banners' ? (
        /* Website Banners & Photo Slots Manager */
        <div className="space-y-6">
          {!canManageSiteBanners && (
            <div className="rounded-2xl border border-[#C81E1E]/35 bg-[#FEF2F2] dark:bg-[#C81E1E]/15 p-4 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
              Note: Site-wide banner slot assignments require Owner Admin or Clinic Admin role. You can still upload images in Media Assets.
            </div>
          )}

          {BANNER_GROUPS.map((group) => {
            const groupSlots = SITE_BANNER_SLOTS.filter((s) => s.category === group);
            return (
              <section
                key={group}
                className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DCE5DF] dark:border-[#24362B]">
                  <div>
                    <h2 className="font-display text-2xl font-medium">{group}</h2>
                    <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                      Changes save immediately and appear live on the public website.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
                    {groupSlots.length} {groupSlots.length === 1 ? 'slot' : 'slots'}
                  </span>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  {groupSlots.map((slot) => {
                    const currentValue =
                      slot.key === 'logo_media_id'
                        ? effectiveSettings?.logo_media_id || null
                        : slot.key === 'doctor_portrait_media_id'
                          ? effectiveSettings?.doctor_portrait_media_id || null
                          : effectiveSettings?.site_banners?.[slot.key] || null;
                    return (
                      <div key={slot.key} className="space-y-2">
                        <MediaSlotPicker
                          label={slot.label}
                          description={slot.description}
                          recommendedCategory={slot.recommendedCategory}
                          aspectHint={slot.aspectHint}
                          value={currentValue}
                          media={media}
                          disabled={!canManageSiteBanners || savingSlotKey === slot.key}
                          onMediaCreated={(created) =>
                            setMedia((prev) =>
                              prev.some((m) => m.id === created.id) ? prev : [created, ...prev],
                            )
                          }
                          onChange={(nextMediaId) =>
                            handleAssignBannerSlot(slot.key, slot.storageType, nextMediaId, slot.label)
                          }
                        />
                        <div className="flex items-center justify-between px-1 text-[11px]">
                          <span className="text-[#4B5563] dark:text-[#9FB3A6] font-mono">
                            {savingSlotKey === slot.key ? 'Saving to live site…' : `Target: ${slot.routePath}`}
                          </span>
                          <Link
                            to={slot.routePath}
                            className="inline-flex items-center gap-1 rounded-full bg-[#15803D] px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-[#14532D] transition-colors"
                          >
                            <span>Preview Page</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* Consented Before/After Results Cases Tab */
        <div className="space-y-6">
          <form
            onSubmit={handleCreateGalleryCase}
            className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#15803D] dark:text-[#4ADE80]" />
              <h2 className="font-display text-2xl font-medium">Create Before &amp; After Case</h2>
            </div>
            <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
              Results only appear publicly when Patient Consent is Granted and both linked Results media assets also have Consent: Granted.
            </p>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Case Title *</label>
                <input
                  type="text"
                  required
                  value={caseTitle}
                  onChange={(e) => setCaseTitle(e.target.value)}
                  placeholder="e.g., Acne Follow-Up Documentation"
                  className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Linked Treatment</label>
                <select
                  value={caseTreatmentId}
                  onChange={(e) => setCaseTreatmentId(e.target.value)}
                  className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2.5 text-xs"
                >
                  <option value="">Optional treatment link</option>
                  {treatments.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Interval Label</label>
                <input
                  type="text"
                  value={caseInterval}
                  onChange={(e) => setCaseInterval(e.target.value)}
                  placeholder="e.g., 8 weeks post-care"
                  className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Before Photo (Results folder)</label>
                <select
                  value={caseBeforeMediaId}
                  onChange={(e) => setCaseBeforeMediaId(e.target.value)}
                  className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2.5 text-xs"
                >
                  <option value="">Select before image</option>
                  {resultImages.map((img) => (
                    <option key={img.id} value={img.id}>
                      {img.file_name} ({img.patient_consent_status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">After Photo (Results folder)</label>
                <select
                  value={caseAfterMediaId}
                  onChange={(e) => setCaseAfterMediaId(e.target.value)}
                  className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2.5 text-xs"
                >
                  <option value="">Select after image</option>
                  {resultImages.map((img) => (
                    <option key={img.id} value={img.id}>
                      {img.file_name} ({img.patient_consent_status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Patient Consent</label>
                <select
                  value={caseConsent}
                  onChange={(e) => setCaseConsent(e.target.value as ConsentStatus)}
                  className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2.5 text-xs"
                >
                  <option value="pending">Pending</option>
                  <option value="granted">Granted</option>
                  <option value="withdrawn">Withdrawn</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Clinical Caption (Optional)</label>
              <input
                type="text"
                value={caseCaption}
                onChange={(e) => setCaseCaption(e.target.value)}
                placeholder="Factual notes — avoid guaranteed outcome claims."
                className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  disabled={!canPublishCase}
                  checked={casePublishNow}
                  onChange={(e) => setCasePublishNow(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#15803D]"
                />
                <span>Publish publicly immediately (requires Granted consent &amp; Clinician/Admin role)</span>
              </label>
              <button
                type="submit"
                className="h-10 inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Save Results Case</span>
              </button>
            </div>
          </form>

          {galleryCases.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No before/after gallery cases created yet"
              description="Upload patient-consented images under Media Assets → Results first, then pair them above."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {galleryCases.map((gc) => {
                const beforeUrl = media.find((m) => m.id === gc.before_media_id)?.data_url || null;
                const afterUrl = media.find((m) => m.id === gc.after_media_id)?.data_url || null;
                return (
                  <div key={gc.id} className="space-y-3">
                    <BeforeAfterSlider
                      title={gc.title}
                      beforeLabel={gc.before_label}
                      afterLabel={gc.after_label}
                      beforeImageUrl={beforeUrl}
                      afterImageUrl={afterUrl}
                      intervalLabel={gc.interval_label}
                      caption={gc.caption}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={gc.is_published ? 'published' : 'draft'} />
                        <span className="text-[#4B5563] dark:text-[#9FB3A6]">
                          Consent: <strong className="capitalize">{gc.consent_status}</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {canPublishCase && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!adminToken) return;
                              try {
                                await adminApi.updateGalleryCase(adminToken, gc.id, {
                                  is_published: !gc.is_published,
                                });
                                pushToast(
                                  'success',
                                  gc.is_published ? 'Case unpublished.' : 'Case published to Results Gallery.',
                                );
                                load();
                                refreshPublic();
                              } catch (err) {
                                pushToast(
                                  'error',
                                  err instanceof Error ? err.message : 'Unable to update case.',
                                );
                              }
                            }}
                            className="h-8 rounded-full bg-[#15803D] px-3 text-xs font-semibold text-white hover:bg-[#14532D]"
                          >
                            {gc.is_published ? 'Unpublish' : 'Publish'}
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteCaseId(gc.id)}
                            className="text-[#C81E1E] dark:text-[#F87171] font-semibold px-2"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete media asset?"
        description="Removing this asset will clear it from any linked clinic slots."
        confirmLabel="Delete Asset"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteCaseId)}
        title="Delete results case?"
        description="This removes the before/after pairing from the clinic gallery."
        confirmLabel="Delete Case"
        danger
        onConfirm={async () => {
          if (!adminToken || !deleteCaseId) return;
          await adminApi.deleteGalleryCase(adminToken, deleteCaseId);
          setDeleteCaseId(null);
          load();
          refreshPublic();
          pushToast('success', 'Results case removed.');
        }}
        onCancel={() => setDeleteCaseId(null)}
      />
    </div>
  );
}
