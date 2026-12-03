import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Lock, MessageCircle, Plus, Search, Users } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { EmptyState } from '../../components/ClinicUI';
import { formatPktDateTime, formatWhatsAppLink, maskPhoneNumber } from '../../lib/clinic-rules';

type SortKey = 'recent' | 'visits' | 'name';

export function PatientDirectoryPage() {
  const { adminToken, pushToast } = useClinic();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('recent');
  const [showAdd, setShowAdd] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const load = useCallback(() => {
    if (!adminToken) return;
    setLoading(true);
    adminApi
      .getPatients(adminToken)
      .then((res) => setPatients(res.patients || []))
      .finally(() => setLoading(false));
  }, [adminToken]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matched = q
      ? patients.filter((p) =>
          `${p.full_name} ${p.phone} ${p.patient_code} ${p.email || ''}`.toLowerCase().includes(q),
        )
      : [...patients];

    matched.sort((a, b) => {
      if (sortBy === 'name') return String(a.full_name).localeCompare(String(b.full_name));
      if (sortBy === 'visits') return (b.visitCount || 0) - (a.visitCount || 0);
      const aTime = new Date(a.lastVisit || a.updated_at || a.created_at).getTime();
      const bTime = new Date(b.lastVisit || b.updated_at || b.created_at).getTime();
      return bTime - aTime;
    });
    return matched;
  }, [patients, search, sortBy]);

  const stats = useMemo(
    () => ({
      total: patients.length,
      repeat: patients.filter((p) => (p.visitCount || 0) >= 2).length,
      online: patients.filter((p) => p.created_from === 'website_booking').length,
    }),
    [patients],
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      await adminApi.createPatient(adminToken, {
        full_name: fullName,
        phone,
        email: email || undefined,
      });
      pushToast('success', 'Patient added to directory.');
      setShowAdd(false);
      setFullName('');
      setPhone('');
      setEmail('');
      load();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to add patient.');
    }
  };

  const exportCsv = () => {
    const headers = ['Patient Code', 'Full Name', 'Phone', 'Email', 'Visits', 'Source', 'Last Activity'];
    const rows = filtered.map((p) => [
      p.patient_code,
      p.full_name,
      p.phone,
      p.email || '',
      p.visitCount ?? 0,
      p.created_from || 'clinic',
      p.lastVisit ? formatPktDateTime(p.lastVisit) : 'No visits yet',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c: unknown) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dr-kaynat-patients-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', `Exported ${filtered.length} patient records.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
            <Lock className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#F87171]" />
            <span>Confidential clinic data — authorized access only</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-medium">Patient CRM &amp; EMR Directory</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {patients.length > 0 && (
            <button
              type="button"
              onClick={exportCsv}
              className="h-11 inline-flex items-center gap-2 rounded-full border border-[#15803D] bg-[#ECFDF5] px-5 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAdd((s) => !s)}
            className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Patient</span>
          </button>
        </div>
      </div>

      {/* CRM Summary Strip */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Registered Patients', value: stats.total },
          { label: 'Returning Visitors (2+)', value: stats.repeat },
          { label: 'Website Bookings', value: stats.online },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-[20px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-4"
          >
            <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">{s.label}</div>
            <div className="mt-1 font-display text-2xl sm:text-3xl font-medium tabular-nums">
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 grid sm:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone *</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03XX XXXXXXX"
              className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email (optional)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            Save Patient
          </button>
        </form>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#4B5563] dark:text-[#9FB3A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email, or patient code..."
            className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] pl-10 pr-4 text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#4B5563] dark:text-[#9FB3A6]">Sort:</span>
          <select
            aria-label="Sort patients"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-xs font-semibold"
          >
            <option value="recent">Recent Activity</option>
            <option value="visits">Most Visits</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="h-48 rounded-[24px] bg-white dark:bg-[#131F18] animate-pulse" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No patients registered yet"
          description="Patients appear here automatically when submitting an online appointment request or when added manually by clinic staff."
        />
      ) : (
        <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b-2 border-[#C81E1E]/25 bg-[#FEF2F2]/45 dark:bg-[#1C1213] text-xs uppercase text-[#991B1B] dark:text-[#FCA5A5]">
                <tr>
                  <th className="py-3.5 px-5">Code</th>
                  <th className="py-3.5 px-4">Patient Name</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Visits</th>
                  <th className="py-3.5 px-4">Last Activity</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5DF] dark:divide-[#24362B]">
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3.5 px-5 font-mono text-xs">{p.patient_code}</td>
                    <td className="py-3.5 px-4 font-semibold">{p.full_name}</td>
                    <td className="py-3.5 px-4 text-xs tabular-nums">
                      <span className="hidden sm:inline">{p.phone}</span>
                      <span className="sm:hidden">{maskPhoneNumber(p.phone)}</span>
                    </td>
                    <td className="py-3.5 px-4 tabular-nums">{p.visitCount}</td>
                    <td className="py-3.5 px-4 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                      {p.lastVisit ? formatPktDateTime(p.lastVisit) : 'No visits yet'}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {p.phone && (
                          <a
                            href={formatWhatsAppLink(
                              p.phone,
                              `Assalam-o-Alaikum ${p.full_name}, this is Dr. Kaynat Skin & Laser Clinic.`,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`WhatsApp ${p.full_name}`}
                            className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <Link
                          to={`/admin/patients/${p.id}`}
                          className="h-9 inline-flex items-center rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors"
                        >
                          Open EMR
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
