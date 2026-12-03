import React, { useCallback, useEffect, useState } from 'react';
import { Package, Pencil, Plus, Trash2 } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { ConfirmDialog, EmptyState, StatusBadge } from '../../components/ClinicUI';

export function PackagesManagerPage() {
  const { adminToken, pushToast, refreshPublic } = useClinic();
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priceAmount, setPriceAmount] = useState('');
  const [validityDays, setValidityDays] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!adminToken) return;
    setLoading(true);
    adminApi
      .getPackages(adminToken)
      .then((res) => setPackages(res.packages || []))
      .finally(() => setLoading(false));
  }, [adminToken]);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setName('');
    setDescription('');
    setPriceAmount('');
    setValidityDays('');
    setIsPublished(false);
  };

  const startEdit = (pkg: any) => {
    setEditingId(pkg.id);
    setName(pkg.name || '');
    setDescription(pkg.description || '');
    setPriceAmount(pkg.price_amount != null ? String(pkg.price_amount) : '');
    setValidityDays(pkg.validity_days != null ? String(pkg.validity_days) : '');
    setIsPublished(Boolean(pkg.is_published));
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !name.trim()) return;
    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      price_amount: priceAmount !== '' ? Number(priceAmount) : null,
      currency: priceAmount !== '' ? 'PKR' : null,
      validity_days: validityDays !== '' ? Number(validityDays) : null,
      is_published: isPublished,
    };
    try {
      if (editingId) {
        await adminApi.updatePackage(adminToken, editingId, payload);
        pushToast('success', 'Package updated.');
      } else {
        await adminApi.createPackage(adminToken, payload);
        pushToast('success', 'Package created.');
      }
      resetForm();
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save package.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">Packages Manager</h1>
          <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6]">
            Optional care bundles. Package terms must be confirmed by the clinic before publication.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (showForm && !editingId) {
              resetForm();
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Package</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-medium">
            {editingId ? 'Edit Care Package' : 'Create Care Package'}
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Package Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Optional Price (PKR)</label>
              <input
                type="number"
                min={0}
                value={priceAmount}
                onChange={(e) => setPriceAmount(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Validity (days)</label>
              <input
                type="number"
                min={1}
                value={validityDays}
                onChange={(e) => setValidityDays(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Description &amp; Terms</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent p-3 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded accent-[#15803D]"
            />
            <span>Publish on website (enquiry only — no online checkout)</span>
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="h-10 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              {editingId ? 'Update Package' : 'Save Package'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="h-10 rounded-full border border-[#15803D] bg-[#ECFDF5] px-5 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="h-48 rounded-[24px] bg-white dark:bg-[#131F18] animate-pulse" />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No packages configured yet"
          description="Use Add Package above when the clinic is ready to define multi-visit or consultation packages. Public packages remain enquiry-only without online checkout."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-5 flex items-start justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-2xl font-medium">{pkg.name}</h2>
                  <StatusBadge status={pkg.is_published ? 'published' : 'draft'} />
                </div>
                {pkg.description && (
                  <p className="mt-2 text-sm text-[#4B5563] dark:text-[#9FB3A6]">
                    {pkg.description}
                  </p>
                )}
                <div className="mt-2 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
                  {pkg.price_amount != null ? `PKR ${pkg.price_amount.toLocaleString()}` : 'Price not set'}
                  {pkg.validity_days ? ` · Valid ${pkg.validity_days} days` : ''}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(pkg)}
                  aria-label={`Edit ${pkg.name}`}
                  className="p-2 rounded-lg text-[#15803D] dark:text-[#4ADE80] hover:bg-[#ECFDF5] dark:hover:bg-[#1B2B22]"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!adminToken) return;
                    try {
                      await adminApi.updatePackage(adminToken, pkg.id, {
                        is_published: !pkg.is_published,
                      });
                      pushToast('success', pkg.is_published ? 'Package moved to draft.' : 'Package published.');
                      load();
                      refreshPublic();
                    } catch (err) {
                      pushToast('error', err instanceof Error ? err.message : 'Unable to update package.');
                    }
                  }}
                  className={`h-9 rounded-full px-3 text-xs font-semibold transition-colors ${
                    pkg.is_published
                      ? 'border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
                      : 'bg-[#15803D] text-white hover:bg-[#14532D]'
                  }`}
                >
                  {pkg.is_published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(pkg.id)}
                  aria-label={`Delete ${pkg.name}`}
                  className="p-2 rounded-lg text-[#C81E1E] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#C81E1E]/15"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Package"
        description="Remove this package configuration?"
        danger
        confirmLabel="Delete"
        onConfirm={async () => {
          if (!adminToken || !deleteId) return;
          await adminApi.deletePackage(adminToken, deleteId);
          setDeleteId(null);
          load();
          refreshPublic();
          pushToast('success', 'Package removed.');
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
