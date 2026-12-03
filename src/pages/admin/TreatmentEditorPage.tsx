import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { MediaSlotPicker } from '../../components/admin/MediaSlotPicker';
import type {
  MediaAsset,
  PriceDisplayMode,
  PublicationStatus,
  ServiceCategory,
  TreatmentFAQ,
} from '../../types/clinic';

const CONCERN_OPTIONS = ['Acne', 'Acne Scars', 'Visible Pores', 'Dark Circles', 'Hair Loss', 'Pigmentation'];

export function TreatmentEditorPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const { adminToken, pushToast, refreshPublic } = useClinic();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [coverMediaId, setCoverMediaId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [description, setDescription] = useState('');
  const [concernTags, setConcernTags] = useState<string[]>([]);
  const [durationMinutes, setDurationMinutes] = useState('');
  const [priceAmount, setPriceAmount] = useState('');
  const [currency, setCurrency] = useState('PKR');
  const [priceMode, setPriceMode] = useState<PriceDisplayMode>('hidden');
  const [suitability, setSuitability] = useState('');
  const [preparation, setPreparation] = useState('');
  const [risks, setRisks] = useState('');
  const [aftercare, setAftercare] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [faqs, setFaqs] = useState<TreatmentFAQ[]>([]);
  const [reviewStatus, setReviewStatus] = useState<PublicationStatus>('draft');
  const [featured, setFeatured] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!adminToken) return;
    adminApi
      .getMedia(adminToken)
      .then((res) => setMediaAssets(res.media || []))
      .catch(() => undefined);
    adminApi.getTreatments(adminToken).then((res) => {
      const cats: ServiceCategory[] = res.categories || [];
      setCategories(cats);
      if (!isEdit && cats[0]) setCategoryId(cats[0].id);
      if (isEdit) {
        const found = (res.treatments || []).find((t: any) => t.id === id);
        if (found) {
          setTitle(found.title);
          setCategoryId(found.category_id);
          setCoverMediaId(found.cover_media_id || null);
          setShortDesc(found.short_description || '');
          setDescription(found.description || '');
          setConcernTags(found.concern_tags || []);
          setDurationMinutes(found.duration_minutes ? String(found.duration_minutes) : '');
          setPriceAmount(found.price_amount != null ? String(found.price_amount) : '');
          setCurrency(found.currency || 'PKR');
          setPriceMode(found.price_display_mode || 'hidden');
          setSuitability(found.suitability || '');
          setPreparation(found.preparation || '');
          setRisks(found.risks_and_considerations || '');
          setAftercare(found.aftercare || '');
          setSeoTitle(found.seo_title || '');
          setSeoDescription(found.seo_description || '');
          setFaqs(Array.isArray(found.faqs) ? found.faqs : []);
          setReviewStatus(found.clinical_review_status || 'draft');
          setFeatured(Boolean(found.featured));
        }
      }
    });
  }, [adminToken, id, isEdit]);

  const toggleTag = (tag: string) => {
    setConcernTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const addFaq = () => {
    setFaqs((prev) => [
      ...prev,
      {
        id: `faq-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        treatment_id: id || 'new',
        question: '',
        answer: '',
        sort_order: prev.length + 1,
        is_published: true,
      },
    ]);
  };

  const handleSave = async (publishNow: boolean) => {
    if (!adminToken) return;
    if (!title.trim() || !categoryId) {
      pushToast('error', 'Title and category are required.');
      return;
    }
    setSaving(true);
    try {
      const nextReview: PublicationStatus = publishNow ? 'published' : reviewStatus;
      const cleanedFaqs = faqs
        .filter((f) => f.question.trim() && f.answer.trim())
        .map((f, idx) => ({
          ...f,
          question: f.question.trim(),
          answer: f.answer.trim(),
          sort_order: idx + 1,
        }));

      const payload = {
        title: title.trim(),
        category_id: categoryId,
        cover_media_id: coverMediaId,
        short_description: shortDesc.trim() || null,
        description: description.trim() || null,
        concern_tags: concernTags,
        duration_minutes: durationMinutes ? Number(durationMinutes) : null,
        price_amount: priceAmount !== '' ? Number(priceAmount) : null,
        currency: priceAmount !== '' ? currency : null,
        price_display_mode: priceMode,
        suitability: suitability.trim() || null,
        preparation: preparation.trim() || null,
        risks_and_considerations: risks.trim() || null,
        aftercare: aftercare.trim() || null,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
        faqs: cleanedFaqs,
        clinical_review_status: nextReview,
        is_published: publishNow,
        featured,
      };
      if (isEdit && id) {
        await adminApi.updateTreatment(adminToken, id, payload);
      } else {
        await adminApi.createTreatment(adminToken, payload);
      }
      pushToast('success', publishNow ? 'Treatment saved and published.' : 'Treatment draft saved.');
      refreshPublic();
      navigate('/admin/treatments');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save treatment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6 pb-20">
      <div>
        <Link
          to="/admin/treatments"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] dark:text-[#9FB3A6]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Treatments</span>
        </Link>
        <h1 className="mt-2 font-display text-3xl font-medium">
          {isEdit ? 'Edit Treatment' : 'Add New Treatment'}
        </h1>
        <p className="text-xs text-[#B45309] dark:text-[#FCD34D] mt-1">
          Clinical descriptions, suitability, risks, and aftercare require clinician approval before publication.
        </p>
      </div>

      <div className="space-y-6">
        <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
          <h2 className="font-display text-2xl font-medium">Basic Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Short Public Summary</label>
            <input
              type="text"
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold mb-2">Concern Tags</span>
            <div className="flex flex-wrap gap-2">
              {CONCERN_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`h-9 rounded-full px-3.5 text-xs font-semibold border transition-colors ${
                    concernTags.includes(tag)
                      ? 'border-[#15803D] bg-[#15803D] text-white'
                      : 'border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#DCE5DF] dark:border-[#24362B]">
            <MediaSlotPicker
              label="Treatment Cover Photo"
              description="Upload a photo or paste a URL to display on public treatment cards, treatment detail page, and booking flow."
              recommendedCategory="Treatment"
              aspectHint="16:10 or 4:3 clinical treatment image"
              value={coverMediaId}
              media={mediaAssets}
              onChange={setCoverMediaId}
              onMediaCreated={(asset) => setMediaAssets((prev) => [asset, ...prev])}
              defaultAltText={title || 'Dermatology treatment photo'}
            />
          </div>
        </section>

        <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
          <h2 className="font-display text-2xl font-medium">Duration &amp; Optional Pricing</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Duration (minutes)</label>
              <input
                type="number"
                min={5}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                placeholder="Optional"
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Price Visibility</label>
              <select
                value={priceMode}
                onChange={(e) => setPriceMode(e.target.value as PriceDisplayMode)}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3.5 text-sm"
              >
                <option value="hidden">Hidden publicly</option>
                <option value="fixed">Fixed fee</option>
                <option value="starting_at">Starting at</option>
                <option value="enquiry_only">Available upon consultation</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Amount ({currency})</label>
              <input
                type="number"
                min={0}
                value={priceAmount}
                onChange={(e) => setPriceAmount(e.target.value)}
                placeholder="Not set"
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
          </div>
        </section>

        <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-medium">Clinician-Reviewed Details</h2>
            <select
              value={reviewStatus}
              onChange={(e) => setReviewStatus(e.target.value as PublicationStatus)}
              aria-label="Clinical review status"
              className="h-9 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-xs font-semibold"
            >
              <option value="draft">Draft</option>
              <option value="needs_clinician_review">Needs clinician review</option>
              <option value="published">Clinician Approved</option>
            </select>
          </div>
          {[
            { label: 'Overview', val: description, set: setDescription },
            { label: 'Who May Be Suitable', val: suitability, set: setSuitability },
            { label: 'Preparation', val: preparation, set: setPreparation },
            { label: 'Risks & Considerations', val: risks, set: setRisks },
            { label: 'Aftercare', val: aftercare, set: setAftercare },
          ].map((field) => (
            <div key={field.label}>
              <label className="block text-xs font-semibold mb-1.5">{field.label}</label>
              <textarea
                rows={3}
                value={field.val}
                onChange={(e) => field.set(e.target.value)}
                className="w-full rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent p-3.5 text-sm"
              />
            </div>
          ))}
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 rounded accent-[#15803D]"
            />
            <span>Feature on Home Page</span>
          </label>
        </section>

        {/* Treatment FAQs */}
        <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-medium">Treatment FAQs</h2>
              <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                Published FAQs appear directly on the treatment detail page.
              </p>
            </div>
            <button
              type="button"
              onClick={addFaq}
              className="h-9 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] px-4 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add FAQ</span>
            </button>
          </div>
          {faqs.length === 0 ? (
            <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
              No treatment-specific FAQs added yet.
            </p>
          ) : (
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div
                  key={faq.id}
                  className="rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#4B5563] dark:text-[#9FB3A6]">FAQ #{idx + 1}</span>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 text-xs font-semibold">
                        <input
                          type="checkbox"
                          checked={faq.is_published}
                          onChange={(e) => {
                            const next = [...faqs];
                            next[idx].is_published = e.target.checked;
                            setFaqs(next);
                          }}
                          className="h-3.5 w-3.5 rounded accent-[#15803D]"
                        />
                        <span>Published</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setFaqs((prev) => prev.filter((item) => item.id !== faq.id))}
                        aria-label="Remove FAQ"
                        className="text-[#C81E1E] dark:text-[#F87171] hover:opacity-80"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={faq.question}
                    placeholder="Question"
                    onChange={(e) => {
                      const next = [...faqs];
                      next[idx].question = e.target.value;
                      setFaqs(next);
                    }}
                    className="w-full h-10 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={faq.answer}
                    placeholder="Clinician-reviewed answer"
                    onChange={(e) => {
                      const next = [...faqs];
                      next[idx].answer = e.target.value;
                      setFaqs(next);
                    }}
                    className="w-full rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent p-2.5 text-xs"
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SEO Metadata */}
        <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
          <h2 className="font-display text-2xl font-medium">Search Metadata (SEO)</h2>
          <div>
            <label className="block text-xs font-semibold mb-1.5">SEO Page Title</label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="Optional custom title for search & social sharing"
              className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">SEO Meta Description</label>
            <textarea
              rows={2}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder="Optional 140–160 character summary for search results"
              className="w-full rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent p-3.5 text-sm"
            />
          </div>
        </section>
      </div>

      {/* Sticky Bottom Save Bar */}
      <div className="sticky bottom-4 rounded-2xl border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white/95 dark:bg-[#131F18]/95 backdrop-blur-md p-4 flex flex-wrap items-center justify-end gap-3 shadow-lg">
        <button
          type="button"
          disabled={saving}
          onClick={() => handleSave(false)}
          className="h-11 rounded-full border border-[#15803D] bg-[#ECFDF5] px-5 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
        >
          Save Draft
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => handleSave(true)}
          className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-6 text-xs font-semibold text-white hover:bg-[#14532D]"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving…' : 'Approve & Publish'}</span>
        </button>
      </div>
    </div>
  );
}
