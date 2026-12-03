import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, MessageSquareQuote, Plus, Star, Trash2, X } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { ConfirmDialog, EmptyState, StatusBadge } from '../../components/ClinicUI';
import type { Testimonial } from '../../types/clinic';

type FilterTab = 'all' | 'pending' | 'approved' | 'rejected' | 'featured';

export function ReviewsModerationPage() {
  const { adminToken, pushToast, refreshPublic } = useClinic();
  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<FilterTab>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState<string>('');
  const [consentGranted, setConsentGranted] = useState(true);
  const [approveImmediately, setApproveImmediately] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);

  const load = useCallback(() => {
    if (!adminToken) return;
    setLoading(true);
    adminApi
      .getReviews(adminToken)
      .then((res) => setReviews(res.reviews || []))
      .finally(() => setLoading(false));
  }, [adminToken]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (tab === 'all') return reviews;
    if (tab === 'featured') return reviews.filter((r) => r.is_featured);
    return reviews.filter((r) => r.moderation_status === tab);
  }, [reviews, tab]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      await adminApi.createReview(adminToken, {
        display_name: displayName.trim() || 'Clinic patient',
        review_text: reviewText.trim(),
        rating: rating ? Number(rating) : null,
        consent_status: consentGranted ? 'granted' : 'pending',
        moderation_status: approveImmediately && consentGranted ? 'approved' : 'pending',
        is_featured: false,
      });
      pushToast('success', 'Clinic-entered testimonial recorded.');
      setDisplayName('');
      setReviewText('');
      setRating('');
      setShowAdd(false);
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to add review.');
    }
  };

  const handlePatch = async (id: string, payload: Record<string, unknown>, message: string) => {
    if (!adminToken) return;
    try {
      await adminApi.updateReview(adminToken, id, payload);
      pushToast('success', message);
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async () => {
    if (!adminToken || !deleteTarget) return;
    try {
      await adminApi.deleteReview(adminToken, deleteTarget.id);
      pushToast('success', 'Review deleted.');
      setDeleteTarget(null);
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to delete review.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">Reviews &amp; Testimonials Moderation</h1>
          <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
            Only approved testimonials with granted consent are visible on the public website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Clinic-Entered Review</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-medium">Record Verified Clinic Feedback</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Display Name / Initials</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g., S. A. (Initials) or Patient Feedback"
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Star Rating (Optional)</label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-sm"
              >
                <option value="">No numeric rating</option>
                <option value="5">5 / 5</option>
                <option value="4">4 / 5</option>
                <option value="3">3 / 5</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Testimonial Text *</label>
            <textarea
              rows={3}
              required
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Verbatim verified patient feedback..."
              className="w-full rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent p-3.5 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-6 text-xs font-semibold">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={consentGranted}
                onChange={(e) => setConsentGranted(e.target.checked)}
                className="h-4 w-4 rounded accent-[#15803D]"
              />
              <span>Patient publication consent granted</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={approveImmediately}
                onChange={(e) => setApproveImmediately(e.target.checked)}
                className="h-4 w-4 rounded accent-[#15803D]"
              />
              <span>Publish immediately after consent check</span>
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="h-10 rounded-full border border-[#15803D] bg-[#ECFDF5] px-5 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-full bg-[#15803D] px-6 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              Save Review
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {(['all', 'pending', 'approved', 'rejected', 'featured'] as FilterTab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`h-9 rounded-full px-4 text-xs font-semibold capitalize transition-colors ${
              tab === t
                ? 'bg-[#15803D] text-white'
                : 'border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 rounded-[24px] bg-white dark:bg-[#131F18] animate-pulse" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquareQuote}
          title="No reviews in this queue"
          description="Verified patient reviews and clinic-entered testimonials appear here for consent and moderation review."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{r.display_name || 'Clinic patient'}</span>
                    <span className="rounded-full bg-[#F6FAF7] dark:bg-[#0B120E] px-2.5 py-0.5 text-[11px] font-medium text-[#4B5563] dark:text-[#9FB3A6]">
                      {r.source.replace('_', ' ')}
                    </span>
                  </div>
                  <StatusBadge status={r.moderation_status} />
                </div>

                {r.rating && (
                  <div className="mt-2 text-xs font-semibold text-[#C81E1E] dark:text-[#F87171]">
                    Rating: {r.rating} / 5
                  </div>
                )}

                <p className="mt-3 text-sm leading-relaxed">&ldquo;{r.review_text}&rdquo;</p>
                <div className="mt-3 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                  Consent status:{' '}
                  <span className="font-semibold capitalize">{r.consent_status.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#DCE5DF] dark:border-[#24362B]">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handlePatch(
                        r.id,
                        {
                          moderation_status: 'approved',
                          consent_status: 'granted',
                          approved_at: new Date().toISOString(),
                        },
                        'Review approved for public display.',
                      )
                    }
                    className="h-8 inline-flex items-center gap-1 rounded-full bg-[#15803D] px-3 text-xs font-semibold text-white hover:bg-[#14532D]"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handlePatch(
                        r.id,
                        { moderation_status: 'rejected', is_featured: false },
                        'Review marked rejected.',
                      )
                    }
                    className="h-8 inline-flex items-center gap-1 rounded-full border border-[#15803D] bg-[#ECFDF5] px-3 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handlePatch(
                        r.id,
                        { is_featured: !r.is_featured },
                        r.is_featured ? 'Removed from featured.' : 'Marked as featured.',
                      )
                    }
                    className={`h-8 inline-flex items-center gap-1 rounded-full border px-3 text-xs font-semibold transition-colors ${
                      r.is_featured
                        ? 'border-[#15803D] bg-[#15803D] text-white'
                        : 'border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5" />
                    <span>{r.is_featured ? 'Featured' : 'Feature'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(r)}
                  aria-label="Delete review"
                  className="h-8 w-8 inline-flex items-center justify-center rounded-full text-[#C81E1E] dark:text-[#F87171] hover:bg-[#C81E1E]/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete testimonial?"
        description="This permanently removes the feedback record from the clinic database."
        confirmLabel="Delete Review"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
