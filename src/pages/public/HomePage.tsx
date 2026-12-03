import React from 'react';
import { useClinic } from '../../context/ClinicContext';
import { sortEnabledSections } from '../../lib/section-presets';
import {
  ConcernsPreviewTemplate,
  DoctorSpotlightTemplate,
  FinalCtaSectionTemplate,
  HeroSectionTemplate,
  JournalPreviewTemplate,
  ResultsGalleryPreviewTemplate,
  TestimonialsSectionTemplate,
  TreatmentsSectionTemplate,
  TrustStripTemplate,
} from '../../components/sections/HomeSectionTemplates';
import type { ContentSection } from '../../types/clinic';

export function HomePage() {
  const { publicData } = useClinic();
  const homeSections = (publicData?.contentSections || []).filter((s) => s.page_key === 'home');

  // If CMS sections are present, render them strictly in sort_order while preserving
  // trust strip after hero and results preview alongside doctor/journal rhythm.
  const orderedEnabled = sortEnabledSections(homeSections);

  const renderSectionByKey = (sec: ContentSection) => {
    switch (sec.section_key) {
      case 'hero':
        return (
          <React.Fragment key={sec.id}>
            <HeroSectionTemplate section={sec} />
            <TrustStripTemplate />
          </React.Fragment>
        );
      case 'concerns_preview':
        return <ConcernsPreviewTemplate key={sec.id} section={sec} />;
      case 'featured_treatments':
        return <TreatmentsSectionTemplate key={sec.id} section={sec} />;
      case 'doctor_spotlight':
        return (
          <React.Fragment key={sec.id}>
            <DoctorSpotlightTemplate section={sec} />
            <ResultsGalleryPreviewTemplate />
          </React.Fragment>
        );
      case 'journal_preview':
        return <JournalPreviewTemplate key={sec.id} section={sec} />;
      case 'testimonials':
        return <TestimonialsSectionTemplate key={sec.id} section={sec} />;
      case 'final_cta':
        return <FinalCtaSectionTemplate key={sec.id} section={sec} />;
      default:
        return null;
    }
  };

  if (homeSections.length === 0) {
    return (
      <div>
        <HeroSectionTemplate />
        <TrustStripTemplate />
        <ConcernsPreviewTemplate />
        <TreatmentsSectionTemplate />
        <DoctorSpotlightTemplate />
        <ResultsGalleryPreviewTemplate />
        <JournalPreviewTemplate />
        <TestimonialsSectionTemplate />
        <FinalCtaSectionTemplate />
      </div>
    );
  }

  const hasTestimonialsSection = homeSections.some((s) => s.section_key === 'testimonials');

  return (
    <div>
      {orderedEnabled.map(renderSectionByKey)}
      {!hasTestimonialsSection && <TestimonialsSectionTemplate />}
    </div>
  );
}
