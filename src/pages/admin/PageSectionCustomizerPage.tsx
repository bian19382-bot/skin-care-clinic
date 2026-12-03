import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, Image as ImageIcon, LayoutTemplate, Lock, RotateCcw, Save } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { MediaSlotPicker } from '../../components/admin/MediaSlotPicker';
import {
  SECTION_THEME_VARIANTS,
  applySectionPreset,
  getPresetsForSection,
  type SectionPresetDefinition,
} from '../../lib/section-presets';
import type { ClinicSettings, ContentSection, MediaAsset, SectionPresetKey } from '../../types/clinic';

function PresetWireframe({ hint }: { hint: SectionPresetDefinition['layoutHint'] }) {
  if (hint === 'split') {
    return (
      <div className="grid grid-cols-12 gap-1.5 h-10 p-1.5 rounded-lg bg-[#FFFFFF] dark:bg-[#0B120E] border border-[#DCE5DF] dark:border-[#24362B]">
        <div className="col-span-6 flex flex-col justify-center gap-1">
          <div className="h-1.5 w-3/4 rounded bg-[#15803D]/55" />
          <div className="h-1 w-full rounded bg-[#C81E1E]/55" />
        </div>
        <div className="col-span-6 rounded bg-[#ECFDF5] dark:bg-[#15803D]/35" />
      </div>
    );
  }
  if (hint === 'overlay') {
    return (
      <div className="relative h-10 p-1.5 rounded-lg bg-[#15803D]/85 flex items-end border border-[#15803D]">
        <div className="space-y-1 w-2/3">
          <div className="h-1.5 w-full rounded bg-white/90" />
          <div className="h-1 w-1/2 rounded bg-[#FCA5A5]" />
        </div>
      </div>
    );
  }
  if (hint === 'centered') {
    return (
      <div className="h-10 p-1.5 rounded-lg bg-[#FFFFFF] dark:bg-[#0B120E] border border-[#DCE5DF] dark:border-[#24362B] flex flex-col items-center justify-center gap-1">
        <div className="h-1.5 w-1/2 rounded bg-[#15803D]/55" />
        <div className="h-1 w-1/3 rounded bg-[#C81E1E]/60" />
      </div>
    );
  }
  if (hint === 'list') {
    return (
      <div className="h-10 p-1.5 rounded-lg bg-[#FFFFFF] dark:bg-[#0B120E] border border-[#DCE5DF] dark:border-[#24362B] flex flex-col justify-between">
        <div className="h-1.5 w-full rounded bg-[#15803D]/40" />
        <div className="h-1.5 w-full rounded bg-[#15803D]/25" />
        <div className="h-1.5 w-3/4 rounded bg-[#C81E1E]/25" />
      </div>
    );
  }
  if (hint === 'banner') {
    return (
      <div className="h-10 p-2 rounded-lg bg-[#15803D] flex items-center justify-between gap-2">
        <div className="h-1.5 w-1/2 rounded bg-white/85" />
        <div className="h-3 w-8 rounded-full bg-white" />
      </div>
    );
  }
  return (
    <div className="grid grid-cols-12 gap-1 h-10 p-1.5 rounded-lg bg-[#FFFFFF] dark:bg-[#0B120E] border border-[#DCE5DF] dark:border-[#24362B]">
      <div className="col-span-7 rounded bg-[#15803D]/30" />
      <div className="col-span-5 rounded bg-[#C81E1E]/35" />
    </div>
  );
}

export function PageSectionCustomizerPage() {
  const { adminToken, pushToast, refreshPublic } = useClinic();
  const [sections, setSections] = useState<ContentSection[]>([]);
  const [savedSnapshot, setSavedSnapshot] = useState<string>('[]');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [clinicSettings, setClinicSettings] = useState<ClinicSettings | null>(null);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);

  useEffect(() => {
    if (!adminToken) return;
    adminApi.getPages(adminToken).then((res) => {
      const list = res.sections || [];
      setSections(list);
      setSavedSnapshot(JSON.stringify(list));
      if (list[0]) setEditingKey(list[0].section_key);
    });
    adminApi
      .getSettings(adminToken)
      .then((res) => setClinicSettings(res.clinicSettings || null))
      .catch(() => undefined);
    adminApi
      .getMedia(adminToken)
      .then((res) => setMediaAssets(res.media || []))
      .catch(() => undefined);
  }, [adminToken]);

  const handleSaveSectionBanner = async (
    slotKey: 'hero_banner_media_id' | 'cta_banner_media_id',
    mediaId: string | null,
  ) => {
    if (!adminToken || !clinicSettings) return;
    const updated: ClinicSettings = {
      ...clinicSettings,
      site_banners: {
        ...(clinicSettings.site_banners || {}),
        [slotKey]: mediaId,
      },
    };
    setClinicSettings(updated);
    try {
      await adminApi.saveSettings(adminToken, { clinicSettings: updated });
      await refreshPublic();
      pushToast('success', mediaId ? 'Section banner updated on website.' : 'Section banner cleared.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save section banner.');
    }
  };

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(sections) !== savedSnapshot,
    [sections, savedSnapshot],
  );

  const move = (index: number, delta: -1 | 1) => {
    const next = [...sections];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setSections(next.map((s, idx) => ({ ...s, sort_order: idx + 1 })));
  };

  const toggleVisibility = (index: number) => {
    const item = sections[index];
    if (item.is_protected && item.is_enabled) {
      pushToast('info', 'Core booking & legal sections remain enabled to protect patient pathways.');
      return;
    }
    const next = [...sections];
    next[index] = { ...item, is_enabled: !item.is_enabled };
    setSections(next);
  };

  const updateCopy = (
    sectionKey: string,
    lang: 'content_en' | 'content_ur',
    field: string,
    value: string,
  ) => {
    setSections((prev) =>
      prev.map((s) =>
        s.section_key === sectionKey
          ? { ...s, [lang]: { ...s[lang], [field]: value } }
          : s,
      ),
    );
  };

  const handleSelectPreset = (sectionKey: string, preset: SectionPresetKey) => {
    setSections((prev) => applySectionPreset(prev, sectionKey, preset));
  };

  const handleSelectVariant = (
    sectionKey: string,
    theme_variant: ContentSection['theme_variant'],
  ) => {
    setSections((prev) =>
      prev.map((s) => (s.section_key === sectionKey ? { ...s, theme_variant } : s)),
    );
  };

  const handleUndo = () => {
    try {
      setSections(JSON.parse(savedSnapshot));
      pushToast('info', 'Reverted unsaved section changes.');
    } catch {
      // ignore parse fallback
    }
  };

  const handlePublish = async () => {
    if (!adminToken) return;
    setSaving(true);
    try {
      const res = await adminApi.savePages(adminToken, sections);
      const updated = res.sections || sections;
      setSections(updated);
      setSavedSnapshot(JSON.stringify(updated));
      pushToast('success', 'Page sections and layout presets published.');
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save sections.');
    } finally {
      setSaving(false);
    }
  };

  const activeSection = sections.find((s) => s.section_key === editingKey);
  const availablePresets = activeSection ? getPresetsForSection(activeSection.section_key) : [];
  const activePreset = activeSection?.preset || activeSection?.section_type;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">Page &amp; Section Customizer</h1>
          <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6]">
            Reorder Home Page bands, choose layout presets without losing content, toggle visibility, and edit English &amp; Urdu copy.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/media?tab=banners"
            className="h-10 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] px-4 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>All 16 Website Banners</span>
          </Link>
          {hasUnsavedChanges && (
            <button
              type="button"
              onClick={handleUndo}
              className="h-10 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] px-4 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Undo Changes</span>
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handlePublish}
            className="h-10 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D] disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Publishing…' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      {hasUnsavedChanges && (
        <div className="rounded-2xl border border-[#B45309]/35 bg-[#B45309]/10 px-4 py-3 text-xs font-medium text-[#92400E] dark:text-[#FCD34D] flex items-center justify-between gap-3">
          <span>You have unpublished layout or copy edits. Click &ldquo;Publish Changes&rdquo; to apply live.</span>
          <span className="tabular-nums font-semibold">Unsaved draft</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-2.5">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              onClick={() => setEditingKey(sec.section_key)}
              className={`cursor-pointer rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                editingKey === sec.section_key
                  ? 'border-[#15803D] bg-[#ECFDF5]/60 dark:bg-[#15803D]/20'
                  : 'border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18]'
              }`}
            >
              <div>
                <div className="text-sm font-semibold flex items-center gap-2">
                  <span>{sec.label}</span>
                  {sec.is_protected && <Lock className="w-3.5 h-3.5 text-[#4B5563] dark:text-[#9FB3A6]" />}
                </div>
                <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                  {sec.is_enabled ? 'Visible on site' : 'Hidden'} · Preset:{' '}
                  {(sec.preset || sec.section_type).replace(/_/g, ' ')}
                </div>
              </div>
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  aria-label={`Move ${sec.label} up`}
                  className="p-1.5 rounded-lg text-[#15803D] hover:bg-[#ECFDF5] dark:text-[#4ADE80] dark:hover:bg-[#15803D]/20 transition-colors"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  aria-label={`Move ${sec.label} down`}
                  className="p-1.5 rounded-lg text-[#15803D] hover:bg-[#ECFDF5] dark:text-[#4ADE80] dark:hover:bg-[#15803D]/20 transition-colors"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleVisibility(idx)}
                  aria-label={`Toggle ${sec.label} visibility`}
                  className="p-1.5 rounded-lg text-[#15803D] hover:bg-[#ECFDF5] dark:text-[#4ADE80] dark:hover:bg-[#15803D]/20 transition-colors"
                >
                  {sec.is_enabled ? (
                    <Eye className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-[#4B5563] dark:text-[#9FB3A6]" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {activeSection && (
          <div className="lg:col-span-7 rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#DCE5DF] dark:border-[#24362B]">
              <div>
                <h2 className="font-display text-2xl font-medium">{activeSection.label}</h2>
                <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                  Order #{activeSection.sort_order} · {activeSection.is_enabled ? 'Visible' : 'Hidden'}
                </p>
              </div>
            </div>

            {/* Template Preset Picker */}
            {availablePresets.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] dark:text-[#4ADE80]">
                  <LayoutTemplate className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#F87171]" />
                  <span>Approved Layout Preset</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {availablePresets.map((p) => {
                    const selected = activePreset === p.preset;
                    return (
                      <button
                        key={p.preset}
                        type="button"
                        onClick={() => handleSelectPreset(activeSection.section_key, p.preset)}
                        className={`rounded-2xl border p-3.5 text-left transition-colors space-y-2 ${
                          selected
                            ? 'border-[#15803D] bg-[#ECFDF5]/65 dark:bg-[#15803D]/25'
                            : 'border-[#DCE5DF] dark:border-[#24362B] hover:border-[#15803D]'
                        }`}
                      >
                        <PresetWireframe hint={p.layoutHint} />
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{p.label}</span>
                          {selected && <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80]" />}
                        </div>
                        <p className="text-[11px] text-[#4B5563] dark:text-[#9FB3A6] leading-snug">
                          {p.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Surface Theme Variant */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] dark:text-[#4ADE80]">
                Section Surface Variant
              </label>
              <div className="flex flex-wrap gap-2">
                {SECTION_THEME_VARIANTS.map((v) => {
                  const selected = (activeSection.theme_variant || 'light') === v.value;
                  return (
                    <button
                      key={v.value}
                      type="button"
                      onClick={() => handleSelectVariant(activeSection.section_key, v.value)}
                      className={`h-8 rounded-full px-3.5 text-xs font-semibold border transition-colors ${
                        selected
                          ? 'bg-[#15803D] text-white border-[#15803D]'
                          : 'border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
                      }`}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {clinicSettings &&
              (activeSection.section_key === 'hero' || activeSection.section_key === 'final_cta') && (
                <div className="space-y-2 pt-2 border-t border-[#DCE5DF] dark:border-[#24362B]">
                  <MediaSlotPicker
                    label={
                      activeSection.section_key === 'hero'
                        ? 'Home Hero Main Banner'
                        : 'Home Final CTA Banner'
                    }
                    description="Updates immediately across the public home page."
                    recommendedCategory={
                      activeSection.section_key === 'hero' ? 'Brand Assets' : 'Clinic'
                    }
                    aspectHint="16:9 wide medical clinic banner"
                    value={
                      activeSection.section_key === 'hero'
                        ? clinicSettings.site_banners?.hero_banner_media_id || null
                        : clinicSettings.site_banners?.cta_banner_media_id || null
                    }
                    media={mediaAssets}
                    onChange={(mediaId) =>
                      handleSaveSectionBanner(
                        activeSection.section_key === 'hero'
                          ? 'hero_banner_media_id'
                          : 'cta_banner_media_id',
                        mediaId,
                      )
                    }
                    onMediaCreated={(asset) => setMediaAssets((prev) => [asset, ...prev])}
                  />
                </div>
              )}

            {/* Bilingual Copy Editors */}
            <div className="space-y-4 pt-4 border-t border-[#DCE5DF] dark:border-[#24362B]">
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] dark:text-[#4ADE80]">
                English Content (LTR)
              </div>
              {Object.entries(activeSection.content_en).map(([field, value]) => (
                <div key={field}>
                  <label className="block text-xs font-semibold capitalize mb-1">{field}</label>
                  <input
                    type="text"
                    value={value}
                    onChange={(e) =>
                      updateCopy(activeSection.section_key, 'content_en', field, e.target.value)
                    }
                    className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-4 border-t border-[#DCE5DF] dark:border-[#24362B]">
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] dark:text-[#4ADE80]">
                Urdu Content (RTL)
              </div>
              {Object.entries(activeSection.content_ur).map(([field, value]) => (
                <div key={field}>
                  <label className="block text-xs font-semibold capitalize mb-1">{field}</label>
                  <input
                    type="text"
                    dir="rtl"
                    value={value}
                    onChange={(e) =>
                      updateCopy(activeSection.section_key, 'content_ur', field, e.target.value)
                    }
                    className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
