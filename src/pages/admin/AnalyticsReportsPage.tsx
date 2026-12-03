import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Download, Globe2, MessageCircle, Plus, Trash2, Wallet } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { EmptyState } from '../../components/ClinicUI';
import { formatPktDateTime } from '../../lib/clinic-rules';

export function AnalyticsReportsPage() {
  const { adminToken, adminUser, pushToast } = useClinic();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [chartDays, setChartDays] = useState<7 | 14 | 30>(14);
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number } | null>(null);

  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState('');
  const [sourceLabel, setSourceLabel] = useState('In-Clinic Consultation');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    if (!adminToken) return;
    setLoading(true);
    adminApi
      .getAnalytics(adminToken)
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, [adminToken]);

  useEffect(() => {
    load();
  }, [load]);

  const statusCounts = useMemo(() => {
    const appts = data?.appointments || [];
    return {
      total: appts.length,
      pending: appts.filter((a: any) => a.status === 'pending').length,
      confirmed: appts.filter((a: any) => a.status === 'confirmed').length,
      completed: appts.filter((a: any) => a.status === 'completed').length,
      cancelled: appts.filter((a: any) => a.status === 'cancelled').length,
    };
  }, [data]);

  const treatmentBreakdown = useMemo(() => {
    const appts = data?.appointments || [];
    const treatments = data?.treatments || [];
    const counts = new Map<string, number>();
    for (const a of appts) {
      counts.set(a.treatment_id, (counts.get(a.treatment_id) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([id, count]) => ({
        id,
        title: treatments.find((t: any) => t.id === id)?.title || 'Consultation',
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [data]);

  const dailySeries = useMemo(() => {
    const appts = data?.appointments || [];
    const todayPkt = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' });
    const [y, m, d] = todayPkt.split('-').map(Number);
    const countsByDate = new Map<string, number>();
    for (const a of appts) {
      const key = new Date(a.starts_at || a.created_at).toLocaleDateString('en-CA', {
        timeZone: 'Asia/Karachi',
      });
      countsByDate.set(key, (countsByDate.get(key) || 0) + 1);
    }
    const list: Array<{ date: string; shortLabel: string; count: number }> = [];
    for (let i = chartDays - 1; i >= 0; i--) {
      const dt = new Date(Date.UTC(y, m - 1, d - i));
      const key = dt.toISOString().slice(0, 10);
      list.push({
        date: key,
        shortLabel: `${dt.getUTCMonth() + 1}/${dt.getUTCDate()}`,
        count: countsByDate.get(key) || 0,
      });
    }
    return list;
  }, [data, chartDays]);

  const maxDaily = Math.max(1, ...dailySeries.map((p) => p.count));

  const canManageRevenue =
    adminUser && ['owner_admin', 'clinic_admin'].includes(adminUser.role);

  const revenueEntries = data?.revenueEntries || [];
  const totalRevenue = revenueEntries.reduce((acc: number, e: any) => acc + Number(e.amount || 0), 0);

  const handleAddRevenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || amount === '') return;
    setSaving(true);
    try {
      await adminApi.addRevenueEntry(adminToken, {
        entry_date: entryDate,
        amount: Number(amount),
        currency: 'PKR',
        source_label: sourceLabel.trim() || null,
        note: note.trim() || null,
      });
      pushToast('success', 'Manual clinic revenue entry recorded.');
      setAmount('');
      setNote('');
      load();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRevenue = async (id: string) => {
    if (!adminToken) return;
    try {
      await adminApi.deleteRevenueEntry(adminToken, id);
      pushToast('success', 'Revenue entry removed.');
      load();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to delete entry.');
    }
  };

  const exportRevenueCsv = () => {
    const headers = ['Date', 'Source', 'Note', 'Currency', 'Amount'];
    const rows = revenueEntries.map((r: any) => [
      r.entry_date,
      r.source_label || 'Clinic',
      r.note || '',
      r.currency || 'PKR',
      r.amount,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c: unknown) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clinic-revenue-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', 'Revenue ledger exported.');
  };

  if (loading) {
    return <div className="h-64 rounded-[24px] bg-white dark:bg-[#131F18] animate-pulse" />;
  }

  const maxStatus = Math.max(1, statusCounts.total);
  const channel = data?.channelBreakdown || { whatsapp: 0, phone: 0, email: 0 };
  const locale = data?.localeBreakdown || { en: 0, ur: 0 };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium">Clinic Analytics &amp; Reports</h1>
        <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
          Live booking request volume, daily appointment activity chart, communication channels, and owner-recorded clinic revenue.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Requests', value: statusCounts.total },
          { label: 'Pending', value: statusCounts.pending },
          { label: 'Confirmed', value: statusCounts.confirmed },
          { label: 'Completed', value: statusCounts.completed },
          { label: 'Contact Inquiries', value: data?.inquiriesCount ?? 0 },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-[20px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-5"
          >
            <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">{kpi.label}</div>
            <div className="mt-1.5 font-display text-3xl font-medium tabular-nums">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Daily Activity SVG Chart */}
      <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-medium">Daily Appointment Volume (PKT)</h2>
            <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
              {hoveredDay
                ? `${hoveredDay.date}: ${hoveredDay.count} ${hoveredDay.count === 1 ? 'appointment' : 'appointments'}`
                : 'Hover any bar to inspect daily appointment totals.'}
            </p>
          </div>
          <div className="flex rounded-xl border border-[#15803D]/40 bg-[#ECFDF5]/60 dark:bg-[#0B120E] p-1 text-xs font-semibold gap-1">
            {([7, 14, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setChartDays(d)}
                className={`px-3 py-1 rounded-lg transition-colors ${
                  chartDays === d
                    ? 'bg-[#15803D] text-white'
                    : 'text-[#15803D] hover:bg-[#15803D]/15 dark:text-[#4ADE80]'
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          {(() => {
            const chartWidth = 980;
            const slotWidth = chartWidth / Math.max(1, dailySeries.length);
            const barWidth = Math.min(34, Math.max(14, slotWidth * 0.56));
            return (
              <svg
                viewBox={`0 0 ${chartWidth} 140`}
                className="w-full min-w-[540px] h-40"
                role="img"
                aria-label="Daily appointment volume chart"
              >
                {/* Horizontal hairline guide */}
                <line x1="0" y1="110" x2={chartWidth} y2="110" stroke="currentColor" strokeOpacity="0.15" />
                {dailySeries.map((pt, idx) => {
                  const barHeight = pt.count > 0 ? Math.max(12, Math.round((pt.count / maxDaily) * 86)) : 4;
                  const x = idx * slotWidth + (slotWidth - barWidth) / 2;
                  const y = 110 - barHeight;
                  return (
                    <g
                      key={pt.date}
                      onMouseEnter={() => setHoveredDay({ date: pt.date, count: pt.count })}
                      onMouseLeave={() => setHoveredDay(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        rx="4"
                        fill={pt.count > 0 ? '#15803D' : '#C81E1E'}
                        fillOpacity={pt.count > 0 ? 0.9 : 0.25}
                      />
                      {(chartDays <= 14 || idx % 3 === 0) && (
                        <text
                          x={x + barWidth / 2}
                          y="128"
                          textAnchor="middle"
                          fontSize="10"
                          fill="currentColor"
                          opacity="0.6"
                        >
                          {pt.shortLabel}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            );
          })()}
        </div>
      </section>

      {/* Funnel, Popular Treatments & Channels */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
          <h2 className="font-display text-2xl font-medium">Request Status Funnel</h2>
          {statusCounts.total === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No booking data yet"
              description="Status bars update automatically as patients submit online appointment requests."
            />
          ) : (
            <div className="space-y-3">
              {[
                { label: 'Pending confirmation', count: statusCounts.pending, color: '#B45309' },
                { label: 'Confirmed', count: statusCounts.confirmed, color: '#16A34A' },
                { label: 'Completed', count: statusCounts.completed, color: '#15803D' },
                { label: 'Cancelled', count: statusCounts.cancelled, color: '#C81E1E' },
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{row.label}</span>
                    <span className="tabular-nums">{row.count}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F6FAF7] dark:bg-[#0B120E] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.round((row.count / maxStatus) * 100)}%`,
                        backgroundColor: row.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
          <h2 className="font-display text-2xl font-medium">Requested Treatments</h2>
          {treatmentBreakdown.length === 0 ? (
            <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6]">
              No treatment demand data recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {treatmentBreakdown.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-[#DCE5DF] dark:border-[#24362B] px-4 py-3 text-sm"
                >
                  <span className="font-medium truncate pr-2">{item.title}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums shrink-0">
                    {item.count} {item.count === 1 ? 'request' : 'requests'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-5">
          <h2 className="font-display text-2xl font-medium">Patient Preferences</h2>
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] dark:text-[#9FB3A6]">
              <MessageCircle className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80]" />
              <span>Preferred Contact Channel</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { label: 'WhatsApp', val: channel.whatsapp },
                { label: 'Phone', val: channel.phone },
                { label: 'Email', val: channel.email },
              ].map((c) => (
                <div
                  key={c.label}
                  className="rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-3"
                >
                  <div className="text-lg font-semibold tabular-nums">{c.val}</div>
                  <div className="text-[11px] text-[#4B5563] dark:text-[#9FB3A6]">{c.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#DCE5DF] dark:border-[#24362B]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] dark:text-[#9FB3A6]">
              <Globe2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80]" />
              <span>Consultation Language</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-3">
                <div className="text-lg font-semibold tabular-nums">{locale.en}</div>
                <div className="text-[11px] text-[#4B5563] dark:text-[#9FB3A6]">English (LTR)</div>
              </div>
              <div className="rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-3">
                <div className="text-lg font-semibold tabular-nums">{locale.ur}</div>
                <div className="text-[11px] text-[#4B5563] dark:text-[#9FB3A6]">Urdu (RTL)</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Manual Recorded Revenue */}
      {canManageRevenue && (
        <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-medium">Manual Recorded Clinic Revenue</h2>
              <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                Strictly reflects manual clinic entries recorded by Owner/Clinic Admin (no simulated totals).
              </p>
            </div>
            <div className="flex items-center gap-3">
              {revenueEntries.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={exportRevenueCsv}
                    className="h-10 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] px-4 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                  <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#15803D]/35 px-4 py-2 text-right">
                    <div className="text-[11px] font-semibold text-[#15803D] dark:text-[#4ADE80]">
                      Recorded Total
                    </div>
                    <div className="font-display text-2xl font-medium tabular-nums">
                      PKR {totalRevenue.toLocaleString('en-PK')}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <form onSubmit={handleAddRevenue} className="grid sm:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-semibold mb-1">Date</label>
              <input
                type="date"
                required
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Amount (PKR) *</label>
              <input
                type="number"
                min={0}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 5000"
                className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Source</label>
              <input
                type="text"
                value={sourceLabel}
                onChange={(e) => setSourceLabel(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Note</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note"
                className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="h-10 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{saving ? 'Adding…' : 'Add Entry'}</span>
            </button>
          </form>

          {revenueEntries.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No revenue data recorded"
              description="No manual clinic revenue entries have been logged yet."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#DCE5DF] dark:border-[#24362B] text-xs uppercase text-[#4B5563] dark:text-[#9FB3A6]">
                  <tr>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Source</th>
                    <th className="py-2.5 px-3">Note</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE5DF] dark:divide-[#24362B]">
                  {revenueEntries.map((r: any) => (
                    <tr key={r.id}>
                      <td className="py-2.5 px-3 text-xs tabular-nums">{r.entry_date}</td>
                      <td className="py-2.5 px-3 text-xs font-semibold">{r.source_label || 'Clinic'}</td>
                      <td className="py-2.5 px-3 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                        {r.note || formatPktDateTime(r.created_at)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs font-semibold tabular-nums">
                        {r.currency} {Number(r.amount).toLocaleString('en-PK')}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteRevenue(r.id)}
                          aria-label="Delete revenue entry"
                          className="p-1.5 rounded-lg text-[#C81E1E] dark:text-[#F87171] hover:bg-[#C81E1E]/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
