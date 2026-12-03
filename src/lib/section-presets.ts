import type { ContentSection, SectionPresetKey } from '../types/clinic';

export interface SectionPresetDefinition {
  preset: SectionPresetKey;
  label: string;
  description: string;
  supportedSections: string[];
  layoutHint: 'split' | 'overlay' | 'centered' | 'bento' | 'list' | 'cards' | 'banner';
}

export const SECTION_PRESET_CATALOG: SectionPresetDefinition[] = [
  {
    preset: 'hero_split',
    label: 'Hero — Split Editorial',
    description: 'Two-column headline and primary consultation portrait frame with trust badge.',
    supportedSections: ['hero'],
    layoutHint: 'split',
  },
  {
    preset: 'hero_overlay',
    label: 'Hero — Full Image Overlay',
    description: 'Wide clinical editorial backdrop with measured scrim and foreground consultation CTA.',
    supportedSections: ['hero'],
    layoutHint: 'overlay',
  },
  {
    preset: 'hero_centered',
    label: 'Hero — Centered Minimal',
    description: 'Centered serif headline, calm whitespace, and dual consultation actions.',
    supportedSections: ['hero'],
    layoutHint: 'centered',
  },
  {
    preset: 'services_bento',
    label: 'Services — Bento Grid',
    description: 'Asymmetric 7/5 editorial grid spotlighting primary clinic treatments.',
    supportedSections: ['featured_treatments'],
    layoutHint: 'bento',
  },
  {
    preset: 'services_list',
    label: 'Services — Editorial List',
    description: 'Structured numbered index rows with category metadata and direct treatment links.',
    supportedSections: ['featured_treatments'],
    layoutHint: 'list',
  },
  {
    preset: 'testimonials_grid',
    label: 'Testimonials — Card Grid',
    description: 'Balanced three-column grid displaying clinic-approved patient quotes.',
    supportedSections: ['testimonials'],
    layoutHint: 'cards',
  },
  {
    preset: 'testimonials_feature',
    label: 'Testimonials — Static Quote Feature',
    description: 'Highlighted lead patient story paired with supporting review cards.',
    supportedSections: ['testimonials'],
    layoutHint: 'split',
  },
  {
    preset: 'cta_sage',
    label: 'CTA — Medical Green Panel',
    description: 'Signature deep clinical green banner with medical red accents, booking, and WhatsApp actions.',
    supportedSections: ['final_cta'],
    layoutHint: 'banner',
  },
  {
    preset: 'cta_image_split',
    label: 'CTA — Image Split',
    description: 'Two-column visual card pairing clinic photography with direct consultation controls.',
    supportedSections: ['final_cta'],
    layoutHint: 'split',
  },
];

export const SECTION_THEME_VARIANTS: Array<{
  value: NonNullable<ContentSection['theme_variant']>;
  label: string;
}> = [
  { value: 'light', label: 'Clinical White' },
  { value: 'soft-sand', label: 'Mint-White Surface' },
  { value: 'soft-sage', label: 'Soft Medical Green' },
  { value: 'soft-red', label: 'Soft Medical Red' },
  { value: 'dark-sage', label: 'Deep Clinical Green' },
];

export function getPresetsForSection(sectionKey: string): SectionPresetDefinition[] {
  return SECTION_PRESET_CATALOG.filter((p) => p.supportedSections.includes(sectionKey));
}

export function sortEnabledSections(sections: ContentSection[]): ContentSection[] {
  return [...sections]
    .filter((sec) => sec.is_enabled)
    .sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * Pure helper: updates only the targeted section's layout preset while
 * preserving all bilingual EN/UR content, order, visibility, and other sections.
 */
export function applySectionPreset(
  sections: ContentSection[],
  sectionKey: string,
  preset: SectionPresetKey,
  themeVariant?: ContentSection['theme_variant'],
): ContentSection[] {
  return sections.map((sec) => {
    if (sec.section_key !== sectionKey) return sec;
    return {
      ...sec,
      preset,
      section_type: preset,
      ...(themeVariant ? { theme_variant: themeVariant } : {}),
    };
  });
}
