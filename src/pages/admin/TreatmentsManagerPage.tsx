import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, ExternalLink, Plus, Search, Stethoscope, Trash2 } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { ConfirmDialog, EmptyState, StatusBadge } from '../../components/ClinicUI';
import { formatPublicPrice } from '../../lib/clinic-rules';
import type { ServiceCategory, Treatment } from '../../types/clinic';

export function TreatmentsManagerPage() {
  const { adminToken, pushToast, refreshPublic } = useClinic();
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Treatment | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    if (!adminToken) return;
    setLoading(true);
    adminApi
      .getTreatments(adminToken)
      .then((res) => {
        setTreatments(res.treatments || []);
        setCategories(res.categories || []);
      })
      .finally(() => setLoading(false));
  }, [adminToken]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!search.trim()) return treatments;
    const q = search.trim().toLowerCase();
    return treatments.filter((t) => t.title.toLowerCase().includes(q));
  }, [treatments, search]);

  const handleTogglePublish = async (item: Treatment) => {
    if (!adminToken) return;
    try {
      await adminApi.updateTreatment(adminToken, item.id, {
        is_published: !item.is_published,
      });
      pushToast('success', item.is_published ? 'Treatment unpublished.' : 'Treatment published.');
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update status.');
    }
  };

  const handleDelete = async () => {
    if (!adminToken || !deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteTreatment(adminToken, deleteTarget.id);
      pushToast('success', 'Treatment removed.');
      setDeleteTarget(null);
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to delete treatment.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">Treatments Manager</h1>
          <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6]">
            Manage clinic services, clinician-review status, and optional pricing visibility.
          </p>
        </div>
        <Link
          to="/admin/treatments/new"
          className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Treatment</span>
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#4B5563] dark:text-[#9FB3A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search treatments..."
          className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] pl-10 pr-4 text-sm"
        />
      </div>

      {loading ? (
        <div className="h-56 rounded-[24px] bg-white dark:bg-[#131F18] animate-pulse" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No treatments found"
          description="Add a treatment or clear your search filter."
        />
      ) : (
        <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b-2 border-[#C81E1E]/25 bg-[#FEF2F2]/45 dark:bg-[#1C1213] text-xs uppercase text-[#991B1B] dark:text-[#FCA5A5]">
                <tr>
                  <th className="py-3.5 px-5">Treatment</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Review &amp; Status</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5DF] dark:divide-[#24362B]">
                {filtered.map((item) => {
                  const cat = categories.find((c) => c.id === item.category_id);
                  const priceText = formatPublicPrice(item) || 'Not set';
                  return (
                    <tr key={item.id} className="hover:bg-[#F6FAF7] dark:hover:bg-[#0B120E]/40">
                      <td className="py-3.5 px-5 font-semibold">{item.title}</td>
                      <td className="py-3.5 px-4 text-[#4B5563] dark:text-[#9FB3A6]">
                        {cat?.name || '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge
                          status={item.is_published ? 'published' : item.clinical_review_status}
                        />
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-xs">{priceText}</td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(item)}
                            className={`h-8 rounded-full px-3 text-xs font-semibold transition-colors ${
                              item.is_published
                                ? 'border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
                                : 'bg-[#15803D] text-white hover:bg-[#14532D]'
                            }`}
                          >
                            {item.is_published ? 'Unpublish' : 'Publish'}
                          </button>
                          <Link
                            to={`/admin/treatments/${item.id}/edit`}
                            aria-label={`Edit ${item.title}`}
                            className="p-2 rounded-lg text-[#15803D] hover:bg-[#ECFDF5] dark:text-[#4ADE80] dark:hover:bg-[#15803D]/30"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <Link
                            to={`/treatments/${item.slug}`}
                            aria-label={`Preview ${item.title}`}
                            className="p-2 rounded-lg text-[#15803D] hover:bg-[#ECFDF5] dark:text-[#4ADE80] dark:hover:bg-[#15803D]/30"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.title}`}
                            className="p-2 rounded-lg text-[#C81E1E] dark:text-[#F87171] hover:bg-[#C81E1E]/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Treatment"
        description={`Are you sure you want to permanently remove "${deleteTarget?.title}"?`}
        danger
        busy={deleting}
        confirmLabel="Delete Treatment"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
