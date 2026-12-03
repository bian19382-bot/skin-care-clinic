import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { ConfirmDialog, EmptyState, StatusBadge } from '../../components/ClinicUI';
import { MediaSlotPicker } from '../../components/admin/MediaSlotPicker';
import type { EducationProduct, JournalArticle, MediaAsset, PublicationStatus } from '../../types/clinic';

export function JournalManagerPage() {
  const { adminToken, adminUser, pushToast, refreshPublic } = useClinic();
  const [articles, setArticles] = useState<JournalArticle[]>([]);
  const [products, setProducts] = useState<EducationProduct[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'articles' | 'products'>('articles');

  // Article form state
  const [showArticleForm, setShowArticleForm] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [articleType, setArticleType] = useState<JournalArticle['article_type']>('Skin Care');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('');
  const [readingTime, setReadingTime] = useState(4);
  const [pubStatus, setPubStatus] = useState<PublicationStatus>('needs_clinician_review');
  const [coverMediaId, setCoverMediaId] = useState<string | null>(null);

  // Education Product form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('Cleansers');
  const [prodDescription, setProdDescription] = useState('');
  const [prodIngredients, setProdIngredients] = useState('');
  const [prodConcerns, setProdConcerns] = useState('');
  const [prodSkinTypes, setProdSkinTypes] = useState('All skin types');
  const [prodGuidance, setProdGuidance] = useState('');
  const [prodStatus, setProdStatus] = useState<PublicationStatus>('needs_clinician_review');
  const [prodImageMediaId, setProdImageMediaId] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<JournalArticle | null>(null);
  const [deleteProdTarget, setDeleteProdTarget] = useState<EducationProduct | null>(null);

  const load = useCallback(() => {
    if (!adminToken) return;
    setLoading(true);
    Promise.all([
      adminApi.getJournal(adminToken),
      adminApi.getMedia(adminToken).catch(() => ({ media: [] })),
    ])
      .then(([res, mediaRes]) => {
        setArticles(res.articles || []);
        setProducts(res.educationProducts || []);
        setMediaAssets(mediaRes.media || []);
      })
      .finally(() => setLoading(false));
  }, [adminToken]);

  useEffect(() => {
    load();
  }, [load]);

  const canPublish = adminUser && adminUser.role !== 'content_editor';

  const resetArticleForm = () => {
    setShowArticleForm(false);
    setEditingArticleId(null);
    setTitle('');
    setArticleType('Skin Care');
    setExcerpt('');
    setBody('');
    setReadingTime(4);
    setPubStatus('needs_clinician_review');
    setCoverMediaId(null);
  };

  const startEditArticle = (art: JournalArticle) => {
    setEditingArticleId(art.id);
    setTitle(art.title);
    setArticleType(art.article_type);
    setExcerpt(art.excerpt || '');
    setBody(art.body);
    setReadingTime(art.reading_time_minutes || 4);
    setPubStatus(art.publication_status);
    setCoverMediaId(art.cover_media_id || null);
    setShowArticleForm(true);
  };

  const resetProductForm = () => {
    setShowProductForm(false);
    setEditingProductId(null);
    setProdName('');
    setProdCategory('Cleansers');
    setProdDescription('');
    setProdIngredients('');
    setProdConcerns('');
    setProdSkinTypes('All skin types');
    setProdGuidance('');
    setProdStatus('needs_clinician_review');
    setProdImageMediaId(null);
  };

  const startEditProduct = (prod: EducationProduct) => {
    setEditingProductId(prod.id);
    setProdName(prod.name);
    setProdCategory(prod.category);
    setProdDescription(prod.description);
    setProdIngredients(prod.key_ingredients.join(', '));
    setProdConcerns(prod.concern_tags.join(', '));
    setProdSkinTypes(prod.skin_types.join(', '));
    setProdGuidance(prod.usage_guidance || '');
    setProdStatus(prod.publication_status);
    setProdImageMediaId(prod.image_media_id || null);
    setShowProductForm(true);
  };

  const handleArticleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const finalStatus = canPublish ? pubStatus : 'needs_clinician_review';
    const payload = {
      title: title.trim(),
      article_type: articleType,
      cover_media_id: coverMediaId,
      excerpt: excerpt.trim() || null,
      body: body.trim(),
      reading_time_minutes: Number(readingTime),
      author_label: 'Dr. Kaynat Skin & Laser Clinic',
      publication_status: finalStatus,
      clinical_review_status: finalStatus === 'published' ? 'published' : finalStatus,
    };
    try {
      if (editingArticleId) {
        await adminApi.updateJournalArticle(adminToken, editingArticleId, payload);
        pushToast('success', 'Journal article updated.');
      } else {
        await adminApi.createJournalArticle(adminToken, payload);
        pushToast('success', 'Journal article saved.');
      }
      resetArticleForm();
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save article.');
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !prodName.trim()) return;
    const finalStatus = canPublish ? prodStatus : 'needs_clinician_review';
    const splitCsv = (val: string) =>
      val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    const payload = {
      name: prodName.trim(),
      category: prodCategory.trim() || 'Skin Care',
      image_media_id: prodImageMediaId,
      description: prodDescription.trim(),
      key_ingredients: splitCsv(prodIngredients),
      concern_tags: splitCsv(prodConcerns),
      skin_types: splitCsv(prodSkinTypes),
      usage_guidance: prodGuidance.trim() || null,
      publication_status: finalStatus,
    };
    try {
      if (editingProductId) {
        await adminApi.updateEducationProduct(adminToken, editingProductId, payload);
        pushToast('success', 'Education guide updated.');
      } else {
        await adminApi.createEducationProduct(adminToken, payload);
        pushToast('success', 'Education guide added.');
      }
      resetProductForm();
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save education guide.');
    }
  };

  const handleStatusChange = async (article: JournalArticle, nextStatus: PublicationStatus) => {
    if (!adminToken) return;
    try {
      await adminApi.updateJournalArticle(adminToken, article.id, {
        publication_status: nextStatus,
        clinical_review_status: nextStatus === 'published' ? 'published' : nextStatus,
      });
      pushToast('success', `Article updated to ${nextStatus.replace(/_/g, ' ')}.`);
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update status.');
    }
  };

  const handleProductStatusChange = async (prod: EducationProduct, nextStatus: PublicationStatus) => {
    if (!adminToken) return;
    try {
      await adminApi.updateEducationProduct(adminToken, prod.id, {
        publication_status: nextStatus,
      });
      pushToast('success', `Education guide updated to ${nextStatus.replace(/_/g, ' ')}.`);
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update status.');
    }
  };

  const handleDelete = async () => {
    if (!adminToken || !deleteTarget) return;
    try {
      await adminApi.deleteJournalArticle(adminToken, deleteTarget.id);
      pushToast('success', 'Article deleted.');
      setDeleteTarget(null);
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleDeleteProduct = async () => {
    if (!adminToken || !deleteProdTarget) return;
    try {
      await adminApi.deleteEducationProduct(adminToken, deleteProdTarget.id);
      pushToast('success', 'Education guide deleted.');
      setDeleteProdTarget(null);
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">Blog &amp; Skincare Education</h1>
          <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
            Clinical-review-gated articles and non-commerce ingredient education guides.
          </p>
        </div>
        {tab === 'articles' ? (
          <button
            type="button"
            onClick={() => {
              if (showArticleForm && !editingArticleId) {
                resetArticleForm();
              } else {
                resetArticleForm();
                setShowArticleForm(true);
              }
            }}
            className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            <Plus className="w-4 h-4" />
            <span>New Journal Article</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (showProductForm && !editingProductId) {
                resetProductForm();
              } else {
                resetProductForm();
                setShowProductForm(true);
              }
            }}
            className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            <Plus className="w-4 h-4" />
            <span>New Ingredient Guide</span>
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('articles')}
          className={`h-9 rounded-full px-4 text-xs font-semibold transition-colors ${
            tab === 'articles'
              ? 'bg-[#15803D] text-white'
              : 'border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
          }`}
        >
          Journal Articles ({articles.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`h-9 rounded-full px-4 text-xs font-semibold transition-colors ${
            tab === 'products'
              ? 'bg-[#15803D] text-white'
              : 'border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
          }`}
        >
          Education Library ({products.length})
        </button>
      </div>

      {showArticleForm && tab === 'articles' && (
        <form
          onSubmit={handleArticleSubmit}
          className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-medium">
            {editingArticleId ? 'Edit Educational Article' : 'Compose Educational Article'}
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Article Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Category</label>
              <select
                value={articleType}
                onChange={(e) => setArticleType(e.target.value as JournalArticle['article_type'])}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-sm"
              >
                <option value="Skin Care">Skin Care</option>
                <option value="Acne & Scars">Acne &amp; Scars</option>
                <option value="Hair Care">Hair Care</option>
                <option value="Procedures">Procedures</option>
                <option value="Ingredients & Products">Ingredients &amp; Products</option>
                <option value="General Skin Health">General Skin Health</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Excerpt</label>
            <input
              type="text"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short clinical summary shown on journal cards..."
              className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Article Body *</label>
            <textarea
              rows={6}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write evidence-based dermatology guidance with a note to seek in-person consultation for personal skin care..."
              className="w-full rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent p-3.5 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Reading Time (minutes)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={readingTime}
                onChange={(e) => setReadingTime(Number(e.target.value))}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Workflow Status</label>
              <select
                value={canPublish ? pubStatus : 'needs_clinician_review'}
                onChange={(e) => setPubStatus(e.target.value as PublicationStatus)}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="needs_clinician_review">Needs Clinician Review</option>
                {canPublish && <option value="published">Published (Clinician Approved)</option>}
              </select>
            </div>
          </div>

          <MediaSlotPicker
            label="Article Cover Image"
            description="Optional editorial banner displayed on the Journal list and full article header."
            recommendedCategory="Journal"
            aspectHint="16:9 wide banner"
            value={coverMediaId}
            media={mediaAssets}
            onChange={setCoverMediaId}
            onMediaCreated={(asset) => setMediaAssets((prev) => [asset, ...prev])}
            defaultAltText={title || 'Dermatology article cover'}
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetArticleForm}
              className="h-10 rounded-full border border-[#15803D] bg-[#ECFDF5] px-5 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-full bg-[#15803D] px-6 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              {editingArticleId ? 'Update Article' : 'Save Article'}
            </button>
          </div>
        </form>
      )}

      {showProductForm && tab === 'products' && (
        <form
          onSubmit={handleProductSubmit}
          className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-medium">
            {editingProductId ? 'Edit Ingredient Education Guide' : 'Add Ingredient Education Guide'}
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Guide / Product Category Name *</label>
              <input
                type="text"
                required
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                placeholder="e.g., Gentle Low-pH Gel Cleansers"
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Category</label>
              <input
                type="text"
                value={prodCategory}
                onChange={(e) => setProdCategory(e.target.value)}
                placeholder="Cleansers, Sunscreens..."
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Educational Description *</label>
            <textarea
              rows={3}
              required
              value={prodDescription}
              onChange={(e) => setProdDescription(e.target.value)}
              placeholder="Explain the role of this skincare category in plain language (non-retail educational guidance)."
              className="w-full rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent p-3.5 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Key Ingredients (comma-separated)</label>
              <input
                type="text"
                value={prodIngredients}
                onChange={(e) => setProdIngredients(e.target.value)}
                placeholder="Niacinamide, Ceramides"
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Concerns (comma-separated)</label>
              <input
                type="text"
                value={prodConcerns}
                onChange={(e) => setProdConcerns(e.target.value)}
                placeholder="Acne, Pigmentation"
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Skin Types (comma-separated)</label>
              <input
                type="text"
                value={prodSkinTypes}
                onChange={(e) => setProdSkinTypes(e.target.value)}
                placeholder="Oily, Sensitive"
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold mb-1.5">General Usage Guidance</label>
              <input
                type="text"
                value={prodGuidance}
                onChange={(e) => setProdGuidance(e.target.value)}
                placeholder="e.g., Patch test first; seek consultation for active dermatitis."
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Publication Status</label>
              <select
                value={canPublish ? prodStatus : 'needs_clinician_review'}
                onChange={(e) => setProdStatus(e.target.value as PublicationStatus)}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="needs_clinician_review">Needs Clinician Review</option>
                {canPublish && <option value="published">Published (Public Library)</option>}
              </select>
            </div>
          </div>

          <MediaSlotPicker
            label="Guide / Product Reference Photo"
            description="Optional clinical ingredient illustration or product category photo."
            recommendedCategory="Journal"
            aspectHint="4:3 clean photo"
            value={prodImageMediaId}
            media={mediaAssets}
            onChange={setProdImageMediaId}
            onMediaCreated={(asset) => setMediaAssets((prev) => [asset, ...prev])}
            defaultAltText={prodName || 'Skincare ingredient guide'}
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetProductForm}
              className="h-10 rounded-full border border-[#15803D] bg-[#ECFDF5] px-5 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-full bg-[#15803D] px-6 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              {editingProductId ? 'Update Guide' : 'Save Guide'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="h-48 rounded-[24px] bg-white dark:bg-[#131F18] animate-pulse" />
      ) : tab === 'articles' ? (
        articles.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No journal articles yet"
            description="Create evidence-based skincare and dermatology guides for the public journal."
          />
        ) : (
          <div className="space-y-3">
            {articles.map((article) => (
              <div
                key={article.id}
                className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                    <span className="font-semibold text-[#15803D] dark:text-[#4ADE80]">
                      {article.article_type}
                    </span>
                    <span>•</span>
                    <span>{article.reading_time_minutes || 3} min read</span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-medium">{article.title}</h3>
                  {article.excerpt && (
                    <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                      {article.excerpt}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={article.publication_status} />
                  <button
                    type="button"
                    onClick={() => startEditArticle(article)}
                    aria-label={`Edit ${article.title}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-full text-[#15803D] dark:text-[#4ADE80] hover:bg-[#ECFDF5] dark:hover:bg-[#1B2B22]"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  {canPublish && article.publication_status !== 'published' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(article, 'published')}
                      className="h-9 rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D]"
                    >
                      Approve &amp; Publish
                    </button>
                  )}
                  {article.publication_status === 'published' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(article, 'draft')}
                      className="h-9 rounded-full border border-[#15803D] bg-[#ECFDF5] px-4 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
                    >
                      Unpublish
                    </button>
                  )}
                  {adminUser && ['owner_admin', 'clinic_admin'].includes(adminUser.role) && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(article)}
                      aria-label="Delete article"
                      className="h-9 w-9 inline-flex items-center justify-center rounded-full text-[#C81E1E] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#C81E1E]/15"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#DCE5DF] dark:border-[#24362B] border-l-4 border-l-[#C81E1E] bg-white dark:bg-[#131F18] p-4 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
            Educational Ingredient Library items appear publicly at{' '}
            <span className="font-mono">/skin-care-library</span> without prices, checkout, or cart buttons.
          </div>
          {products.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No ingredient education guides yet"
              description="Add non-commerce skincare category and ingredient guides for patients."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{prod.category}</span>
                      </span>
                      <StatusBadge status={prod.publication_status} />
                    </div>
                    <h3 className="font-display text-2xl font-medium">{prod.name}</h3>
                    <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6] leading-relaxed">
                      {prod.description}
                    </p>
                    {prod.key_ingredients.length > 0 && (
                      <p className="text-[11px] font-medium text-[#15803D] dark:text-[#4ADE80]">
                        Ingredients: {prod.key_ingredients.join(', ')}
                      </p>
                    )}
                    {prod.usage_guidance && (
                      <p className="pt-2 border-t border-[#DCE5DF] dark:border-[#24362B] text-xs">
                        {prod.usage_guidance}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#DCE5DF] dark:border-[#24362B] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditProduct(prod)}
                        aria-label={`Edit ${prod.name}`}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-full text-[#15803D] dark:text-[#4ADE80] hover:bg-[#ECFDF5] dark:hover:bg-[#1B2B22]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {canPublish && prod.publication_status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => handleProductStatusChange(prod, 'published')}
                          className="h-8 rounded-full bg-[#15803D] px-3 text-[11px] font-semibold text-white hover:bg-[#14532D]"
                        >
                          Publish
                        </button>
                      )}
                      {prod.publication_status === 'published' && (
                        <button
                          type="button"
                          onClick={() => handleProductStatusChange(prod, 'draft')}
                          className="h-8 rounded-full border border-[#15803D] bg-[#ECFDF5] px-3 text-[11px] font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
                        >
                          Unpublish
                        </button>
                      )}
                    </div>
                    {adminUser && ['owner_admin', 'clinic_admin'].includes(adminUser.role) && (
                      <button
                        type="button"
                        onClick={() => setDeleteProdTarget(prod)}
                        aria-label={`Delete ${prod.name}`}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-full text-[#C81E1E] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#C81E1E]/15"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete journal article?"
        description="This will remove the article from both the editorial library and public journal."
        confirmLabel="Delete Article"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteProdTarget)}
        title="Delete education guide?"
        description="This will permanently remove this skincare ingredient guide from the library."
        confirmLabel="Delete Guide"
        danger
        onConfirm={handleDeleteProduct}
        onCancel={() => setDeleteProdTarget(null)}
      />
    </div>
  );
}
