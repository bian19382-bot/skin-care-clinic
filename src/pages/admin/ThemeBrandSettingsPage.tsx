import React, { useEffect, useState } from 'react';
import { AlertTriangle, Monitor, RotateCcw, Save, Smartphone } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import type { ThemeSettings } from '../../types/clinic';

const DEFAULT_THEME: ThemeSettings = {
  id: 'theme-main',
  tokens: {
    clinicIvory: '#FFFFFF',
    clinicSage: '#15803D',
    clinicChampagne: '#C81E1E',
    clinicInk: '#111827',
    clinicMuted: '#4B5563',
    clinicBorder: '#DCE5DF',
    cardRadiusPx: 24,
  },
  active_font_pair: 'cormorant-plus-jakarta',
  is_published: true,
  updated_at: '',
};

const MEDICAL_THEME_PRESETS = [
  {
    id: 'medical-white-green-red',
    name: 'Medical White, Green & Red (Default)',
    desc: 'Crisp clinical white canvas, medical green actions, and medical red clinical accents.',
    tokens: { ...DEFAULT_THEME.tokens },
  },
  {
    id: 'clinical-emerald-white',
    name: 'Clinical Emerald & White',
    desc: 'Bright hospital white with rich emerald green headers and crimson urgency cues.',
    tokens: {
      clinicIvory: '#FFFFFF',
      clinicSage: '#047857',
      clinicChampagne: '#DC2626',
      clinicInk: '#0F172A',
      clinicMuted: '#475569',
      clinicBorder: '#D1FAE5',
      cardRadiusPx: 20,
    },
  },
  {
    id: 'deep-hospital-green-red',
    name: 'Deep Hospital Green & Red',
    desc: 'High-contrast deep surgical green anchored against sterile white and scarlet red.',
    tokens: {
      clinicIvory: '#F9FCFA',
      clinicSage: '#14532D',
      clinicChampagne: '#B91C1C',
      clinicInk: '#111827',
      clinicMuted: '#4B5563',
      clinicBorder: '#C6DDD0',
      cardRadiusPx: 24,
    },
  },
];

export function ThemeBrandSettingsPage() {
  const { adminToken, pushToast, refreshPublic } = useClinic();
  const [theme, setTheme] = useState<ThemeSettings>(DEFAULT_THEME);
  const [saving, setSaving] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    if (!adminToken) return;
    adminApi.getTheme(adminToken).then((res) => {
      if (res.theme) setTheme(res.theme);
    });
  }, [adminToken]);

  const handleSave = async () => {
    if (!adminToken) return;
    setSaving(true);
    try {
      await adminApi.saveTheme(adminToken, { ...theme, is_published: true });
      await refreshPublic();
      pushToast('success', 'Theme tokens published.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save theme.');
    } finally {
      setSaving(false);
    }
  };

  const swatches = [
    { key: 'clinicIvory', label: 'Clinical Canvas (White)', value: theme.tokens.clinicIvory },
    { key: 'clinicSage', label: 'Primary Medical Green', value: theme.tokens.clinicSage },
    { key: 'clinicChampagne', label: 'Clinical Red Accent', value: theme.tokens.clinicChampagne },
    { key: 'clinicInk', label: 'Clinical Ink (Text)', value: theme.tokens.clinicInk },
    { key: 'clinicMuted', label: 'Secondary Ink', value: theme.tokens.clinicMuted },
    { key: 'clinicBorder', label: 'Hairline Border', value: theme.tokens.clinicBorder },
  ] as const;

  const previewDisplayFont =
    theme.active_font_pair === 'playfair-dm-sans'
      ? '"Playfair Display", Georgia, serif'
      : '"Cormorant Garamond", Georgia, serif';
  const previewSansFont =
    theme.active_font_pair === 'playfair-dm-sans'
      ? '"DM Sans", sans-serif'
      : '"Plus Jakarta Sans", sans-serif';

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">Theme &amp; Brand Settings</h1>
          <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6]">
            Medical White, Green &amp; Red design tokens, typography pairing, and wordmark slots.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTheme(DEFAULT_THEME)}
            className="h-10 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] px-4 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="h-10 inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Publishing…' : 'Publish Theme'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#B45309]/30 bg-[#B45309]/10 p-4 text-xs text-[#92400E] dark:text-[#FCD34D] flex items-center gap-2.5">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          Changes may affect accessibility; WCAG AA contrast checks are required before publishing custom token values.
        </span>
      </div>

      {/* Quick Medical Presets */}
      <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
        <h2 className="font-display text-2xl font-medium">Quick Medical Theme Presets</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {MEDICAL_THEME_PRESETS.map((preset) => {
            const isSelected =
              theme.tokens.clinicIvory === preset.tokens.clinicIvory &&
              theme.tokens.clinicSage === preset.tokens.clinicSage &&
              theme.tokens.clinicChampagne === preset.tokens.clinicChampagne;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setTheme((prev) => ({ ...prev, tokens: { ...preset.tokens } }))}
                className={`rounded-2xl border p-4 text-left transition-colors ${
                  isSelected
                    ? 'border-[#15803D] bg-[#ECFDF5]/60 dark:bg-[#15803D]/20'
                    : 'border-[#DCE5DF] dark:border-[#24362B] hover:border-[#15803D]'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-2">
                  <span
                    className="h-4 w-4 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.tokens.clinicIvory }}
                  />
                  <span
                    className="h-4 w-4 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.tokens.clinicSage }}
                  />
                  <span
                    className="h-4 w-4 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.tokens.clinicChampagne }}
                  />
                </div>
                <div className="text-sm font-semibold">{preset.name}</div>
                <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6]">{preset.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-5">
        <h2 className="font-display text-2xl font-medium">Brand Color Palette</h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {swatches.map((s) => (
            <div
              key={s.key}
              className="rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div
                  className="h-10 w-10 rounded-lg border border-black/10 shrink-0"
                  style={{ backgroundColor: s.value }}
                />
                <div>
                  <div className="text-xs font-semibold">{s.label}</div>
                  <div className="text-xs font-mono uppercase text-[#4B5563] dark:text-[#9FB3A6]">
                    {s.value}
                  </div>
                </div>
              </div>
              <input
                type="color"
                aria-label={`Color picker for ${s.label}`}
                value={s.value}
                onChange={(e) =>
                  setTheme((prev) => ({
                    ...prev,
                    tokens: { ...prev.tokens, [s.key]: e.target.value },
                  }))
                }
                className="h-8 w-8 cursor-pointer rounded border-0 bg-transparent"
              />
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#DCE5DF] dark:border-[#24362B]">
          <div className="text-xs font-semibold mb-2">Card Corner Radius Preset</div>
          <div className="flex flex-wrap gap-2">
            {[
              { px: 16, label: 'Crisp Clinical (16px)' },
              { px: 24, label: 'Balanced Default (24px)' },
              { px: 28, label: 'Soft Editorial (28px)' },
            ].map((preset) => (
              <button
                key={preset.px}
                type="button"
                onClick={() =>
                  setTheme((prev) => ({
                    ...prev,
                    tokens: { ...prev.tokens, cardRadiusPx: preset.px },
                  }))
                }
                className={`h-9 rounded-full px-4 text-xs font-semibold border transition-colors ${
                  (theme.tokens.cardRadiusPx || 24) === preset.px
                    ? 'border-[#15803D] bg-[#15803D] text-white'
                    : 'border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
        <h2 className="font-display text-2xl font-medium">Typography Pairing &amp; Wordmark</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            {
              id: 'cormorant-plus-jakarta',
              name: 'Cormorant Garamond + Plus Jakarta Sans (Default)',
              desc: 'Editorial clinical serif display paired with clean geometric sans UI.',
            },
            {
              id: 'playfair-dm-sans',
              name: 'Playfair Display + DM Sans (Alternate Preview)',
              desc: 'High-contrast serif headlines with compact sans body text.',
            },
          ].map((pair) => (
            <button
              key={pair.id}
              type="button"
              onClick={() =>
                setTheme((prev) => ({
                  ...prev,
                  active_font_pair: pair.id as ThemeSettings['active_font_pair'],
                }))
              }
              className={`rounded-2xl border p-4 text-left ${
                theme.active_font_pair === pair.id
                  ? 'border-[#15803D] bg-[#ECFDF5]/60 dark:bg-[#15803D]/25'
                  : 'border-[#DCE5DF] dark:border-[#24362B]'
              }`}
            >
              <div className="text-sm font-semibold">{pair.name}</div>
              <div className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6]">{pair.desc}</div>
            </button>
          ))}
        </div>

        <div className="pt-4 border-t border-[#DCE5DF] dark:border-[#24362B] grid sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-dashed border-[#DCE5DF] bg-[#FFFFFF] text-[#111827] p-4">
            <div className="text-xs font-semibold text-[#111827]">Primary Wordmark Slot (White Ground)</div>
            <div className="mt-2 font-display text-2xl text-[#111827]">Dr. Kaynat</div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-[#C81E1E] font-semibold">
              SKIN &amp; LASER CLINIC · Select custom logo in Clinic Settings
            </div>
          </div>
          <div className="rounded-xl border border-dashed border-[#DCE5DF] dark:border-[#24362B] bg-[#0F3D24] text-white p-4">
            <div className="text-xs font-semibold text-white/80">Inverse Wordmark Slot (Medical Green Ground)</div>
            <div className="mt-2 font-display text-2xl">Dr. Kaynat</div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-[#FCA5A5]">
              SKIN &amp; LASER CLINIC
            </div>
          </div>
        </div>
      </section>

      {/* Live Website Token Preview */}
      <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-medium">Live Website Token Preview</h2>
            <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
              Inspect typography, radius, and color contrast before publishing to the public clinic site.
            </p>
          </div>
          <div className="flex rounded-xl border border-[#15803D]/40 bg-[#ECFDF5]/60 dark:bg-[#0B120E] p-1 text-xs gap-1">
            <button
              type="button"
              onClick={() => setPreviewViewport('desktop')}
              className={`h-8 px-3 rounded-lg inline-flex items-center gap-1.5 font-semibold transition-colors ${
                previewViewport === 'desktop'
                  ? 'bg-[#15803D] text-white'
                  : 'text-[#15803D] hover:bg-[#15803D]/15 dark:text-[#4ADE80]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewViewport('mobile')}
              className={`h-8 px-3 rounded-lg inline-flex items-center gap-1.5 font-semibold transition-colors ${
                previewViewport === 'mobile'
                  ? 'bg-[#15803D] text-white'
                  : 'text-[#15803D] hover:bg-[#15803D]/15 dark:text-[#4ADE80]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>

        <div className="flex justify-center rounded-2xl bg-[#F6FAF7] dark:bg-[#0B120E] p-4 sm:p-6">
          <div
            className={`w-full border overflow-hidden transition-all ${
              previewViewport === 'mobile' ? 'max-w-[360px]' : 'max-w-full'
            }`}
            style={{
              backgroundColor: theme.tokens.clinicIvory,
              color: theme.tokens.clinicInk,
              borderColor: theme.tokens.clinicBorder,
              borderRadius: `${theme.tokens.cardRadiusPx || 24}px`,
              fontFamily: previewSansFont,
            }}
          >
            <div
              className="px-5 py-3.5 border-b flex items-center justify-between"
              style={{ borderColor: theme.tokens.clinicBorder }}
            >
              <span className="text-xl font-medium" style={{ fontFamily: previewDisplayFont }}>
                Dr. Kaynat
              </span>
              <span
                className="rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white"
                style={{ backgroundColor: theme.tokens.clinicSage }}
              >
                Book Consultation
              </span>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-0.5 w-6"
                  style={{ backgroundColor: theme.tokens.clinicChampagne }}
                />
                <span
                  className="text-[10px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: theme.tokens.clinicChampagne }}
                >
                  SKIN • LASER • AESTHETIC CARE
                </span>
              </div>
              <div
                className="text-3xl leading-tight font-medium"
                style={{ fontFamily: previewDisplayFont }}
              >
                Thoughtful care for healthier-looking skin.
              </div>
              <p className="text-xs leading-relaxed" style={{ color: theme.tokens.clinicMuted }}>
                Explore skin, laser, hair and aesthetic care at Dr. Kaynat Skin &amp; Laser Clinic in Sadiqabad.
              </p>
              <div
                className="border bg-white p-4"
                style={{
                  borderColor: theme.tokens.clinicBorder,
                  borderRadius: `${Math.max(12, (theme.tokens.cardRadiusPx || 24) - 6)}px`,
                }}
              >
                <div className="text-[11px] font-semibold" style={{ color: theme.tokens.clinicSage }}>
                  Sample Consultation Card
                </div>
                <div className="mt-1 text-base font-medium" style={{ fontFamily: previewDisplayFont }}>
                  Acne &amp; Acne-Prone Skin Care
                </div>
                <div className="mt-1 text-[11px]" style={{ color: theme.tokens.clinicMuted }}>
                  Individualized consultation · Pending clinic confirmation
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
