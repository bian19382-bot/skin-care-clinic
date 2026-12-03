import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  MessageCircle,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { EmptyState, StatusBadge } from '../../components/ClinicUI';
import { formatPktDateTime, formatWhatsAppLink } from '../../lib/clinic-rules';

function toPktDateKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' });
}

function toPktTimeLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-PK', {
    timeZone: 'Asia/Karachi',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

function getMondayOfWeek(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  dt.setUTCDate(dt.getUTCDate() + diff);
  return dt.toISOString().slice(0, 10);
}

export function AppointmentCalendarPage() {
  const { adminToken, pushToast } = useClinic();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [treatments, setTreatments] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'agenda' | 'week' | 'month'>('agenda');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const todayPkt = useMemo(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' }), []);
  const [weekAnchor, setWeekAnchor] = useState(() => getMondayOfWeek(todayPkt));
  const [monthCursor, setMonthCursor] = useState(() => todayPkt.slice(0, 7)); // YYYY-MM
  const [selectedDayFilter, setSelectedDayFilter] = useState<string | null>(null);

  // Walk-in / Phone Booking Creator Modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newTreatmentId, setNewTreatmentId] = useState('');
  const [newStaffId, setNewStaffId] = useState('');
  const [newDate, setNewDate] = useState(todayPkt);
  const [newTime, setNewTime] = useState('11:00');
  const [newStatus, setNewStatus] = useState<'confirmed' | 'pending'>('confirmed');
  const [newSource, setNewSource] = useState<'walk_in' | 'phone'>('walk_in');
  const [newNote, setNewNote] = useState('');
  const [creating, setCreating] = useState(false);

  const loadAppointments = useCallback(() => {
    if (!adminToken) return;
    setLoading(true);
    adminApi
      .getAppointments(adminToken)
      .then((res) => {
        setAppointments(res.appointments || []);
        setTreatments(res.treatments || []);
        setStaff(res.staff || []);
        if (!newTreatmentId && res.treatments?.[0]?.id) {
          setNewTreatmentId(res.treatments[0].id);
        }
        if (!newStaffId && res.staff?.[0]?.id) {
          setNewStaffId(res.staff[0].id);
        }
      })
      .finally(() => setLoading(false));
  }, [adminToken, newTreatmentId, newStaffId]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (view === 'month' && selectedDayFilter && toPktDateKey(a.starts_at) !== selectedDayFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${a.public_reference} ${a.patient?.full_name || ''} ${a.patient?.phone || ''} ${a.treatment?.title || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [appointments, statusFilter, search, view, selectedDayFilter]);

  const selected = filtered.find((a) => a.id === selectedId) || filtered[0] || null;

  const handleQuickStatus = async (id: string, status: 'confirmed' | 'completed' | 'cancelled') => {
    if (!adminToken) return;
    setBusyId(id);
    try {
      await adminApi.updateAppointmentStatus(adminToken, id, {
        status,
        reason: `Marked ${status} from scheduler.`,
      });
      pushToast('success', `Appointment marked ${status}.`);
      loadAppointments();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setCreating(true);
    try {
      const startsAtIso = new Date(`${newDate}T${newTime}:00+05:00`).toISOString();
      await adminApi.createAppointment(adminToken, {
        fullName: newName.trim(),
        phone: newPhone.trim(),
        treatmentId: newTreatmentId,
        staffMemberId: newStaffId,
        startsAt: startsAtIso,
        status: newStatus,
        source: newSource,
        adminNote: newNote.trim() || undefined,
      });
      pushToast('success', 'Clinic appointment added to schedule.');
      setShowNewModal(false);
      setNewName('');
      setNewPhone('');
      setNewNote('');
      loadAppointments();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to create appointment.');
    } finally {
      setCreating(false);
    }
  };

  const exportCsv = () => {
    const headers = ['Reference', 'Status', 'DateTime (PKT)', 'Patient Name', 'Phone', 'Treatment', 'Specialist', 'Source'];
    const rows = filtered.map((a) => [
      a.public_reference,
      a.status,
      formatPktDateTime(a.starts_at),
      a.patient?.full_name || '',
      a.patient?.phone || '',
      a.treatment?.title || '',
      a.staff?.full_name || '',
      a.source || 'website',
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dr-kaynat-appointments-${todayPkt}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', `Exported ${filtered.length} appointments to CSV.`);
  };

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekAnchor, i)),
    [weekAnchor],
  );

  const monthGrid = useMemo(() => {
    const [yr, mo] = monthCursor.split('-').map(Number);
    const first = new Date(Date.UTC(yr, mo - 1, 1));
    const daysInMonth = new Date(Date.UTC(yr, mo, 0)).getUTCDate();
    const startWeekday = (first.getUTCDay() + 6) % 7; // Mon=0
    const cells: Array<{ dateStr: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < startWeekday; i++) cells.push({ dateStr: null, dayNum: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${monthCursor}-${String(d).padStart(2, '0')}`;
      cells.push({ dateStr, dayNum: d });
    }
    while (cells.length % 7 !== 0) cells.push({ dateStr: null, dayNum: null });
    return cells;
  }, [monthCursor]);

  const shiftMonth = (delta: number) => {
    const [yr, mo] = monthCursor.split('-').map(Number);
    const d = new Date(Date.UTC(yr, mo - 1 + delta, 1));
    setMonthCursor(d.toISOString().slice(0, 7));
    setSelectedDayFilter(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & View Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">Appointments Calendar &amp; Queue</h1>
          <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6]">
            Manage incoming requests, walk-in bookings, weekly slots, and confirmation workflows (PKT).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-[#15803D]/40 bg-[#ECFDF5]/60 dark:bg-[#131F18] p-1 text-xs font-semibold gap-1">
            {(['agenda', 'week', 'month'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setView(v);
                  if (v !== 'month') setSelectedDayFilter(null);
                }}
                className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${
                  view === v
                    ? 'bg-[#15803D] text-white'
                    : 'text-[#15803D] hover:bg-[#15803D]/15 dark:text-[#4ADE80]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={exportCsv}
            className="h-10 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] px-4 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="h-10 inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Appointment</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#4B5563] dark:text-[#9FB3A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, patient name, phone, or treatment..."
            aria-label="Search appointments"
            className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] pl-10 pr-4 text-sm focus:border-[#15803D] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h-10 rounded-full px-3.5 text-xs font-semibold capitalize border transition-colors ${
                statusFilter === st
                  ? 'border-[#15803D] bg-[#15803D] text-white'
                  : 'border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Week View Grid */}
      {!loading && view === 'week' && (
        <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-medium">
              Week of {weekDays[0]} – {weekDays[6]}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWeekAnchor((w) => addDays(w, -7))}
                className="h-9 px-3 rounded-xl border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] text-xs font-semibold inline-flex items-center gap-1 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={() => setWeekAnchor(getMondayOfWeek(todayPkt))}
                className="h-9 px-3 rounded-xl border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] text-xs font-semibold transition-colors"
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => setWeekAnchor((w) => addDays(w, 7))}
                className="h-9 px-3 rounded-xl border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] text-xs font-semibold inline-flex items-center gap-1 transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {weekDays.map((dayStr) => {
              const dayAppts = filtered.filter((a) => toPktDateKey(a.starts_at) === dayStr);
              const isToday = dayStr === todayPkt;
              const label = new Date(`${dayStr}T12:00:00Z`).toLocaleDateString('en-US', {
                weekday: 'short',
                day: 'numeric',
                timeZone: 'UTC',
              });
              return (
                <div
                  key={dayStr}
                  className={`rounded-2xl border p-3 min-h-[180px] space-y-2 ${
                    isToday
                      ? 'border-[#15803D] bg-[#ECFDF5]/60 dark:bg-[#15803D]/15'
                      : 'border-[#DCE5DF] dark:border-[#24362B] bg-[#F6FAF7]/60 dark:bg-[#0B120E]/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold border-b border-[#DCE5DF] dark:border-[#24362B] pb-1.5">
                    <span>{label}</span>
                    <span className="tabular-nums text-[#4B5563] dark:text-[#9FB3A6]">
                      {dayAppts.length}
                    </span>
                  </div>
                  {dayAppts.length === 0 ? (
                    <div className="text-[11px] text-[#4B5563] dark:text-[#9FB3A6] pt-4 text-center">
                      Open
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {dayAppts.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setSelectedId(a.id)}
                          className={`w-full text-left rounded-xl border p-2 text-xs transition-colors ${
                            selected?.id === a.id
                              ? 'border-[#15803D] bg-white dark:bg-[#131F18]'
                              : 'border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18]'
                          }`}
                        >
                          <div className="font-mono text-[10px] text-[#15803D] dark:text-[#4ADE80] tabular-nums">
                            {toPktTimeLabel(a.starts_at)}
                          </div>
                          <div className="font-semibold truncate">{a.patient?.full_name || 'Patient'}</div>
                          <div className="text-[11px] text-[#4B5563] dark:text-[#9FB3A6] truncate">
                            {a.treatment?.title}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Month View Calendar */}
      {!loading && view === 'month' && (
        <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-2xl font-medium">
                {new Date(`${monthCursor}-01T12:00:00Z`).toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                  timeZone: 'UTC',
                })}
              </h2>
              {selectedDayFilter && (
                <button
                  type="button"
                  onClick={() => setSelectedDayFilter(null)}
                  className="text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:underline"
                >
                  Clear date ({selectedDayFilter})
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMonthCursor(todayPkt.slice(0, 7));
                  setSelectedDayFilter(null);
                }}
                className="h-9 px-3 rounded-xl border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] text-xs font-semibold transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold uppercase text-[#4B5563] dark:text-[#9FB3A6]">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {monthGrid.map((cell, idx) => {
              if (!cell.dateStr) {
                return <div key={`empty-${idx}`} className="h-16 sm:h-20 rounded-xl bg-[#F6FAF7]/60 dark:bg-[#0B120E]/30" />;
              }
              const dayCount = appointments.filter(
                (a) =>
                  (statusFilter === 'all' || a.status === statusFilter) &&
                  toPktDateKey(a.starts_at) === cell.dateStr,
              ).length;
              const isSelectedDay = selectedDayFilter === cell.dateStr;
              const isToday = cell.dateStr === todayPkt;
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() =>
                    setSelectedDayFilter((prev) => (prev === cell.dateStr ? null : cell.dateStr))
                  }
                  className={`h-16 sm:h-20 rounded-xl border p-2 text-left flex flex-col justify-between transition-colors ${
                    isSelectedDay
                      ? 'border-[#15803D] bg-[#15803D] text-white'
                      : isToday
                        ? 'border-[#C81E1E] bg-[#FEF2F2] dark:bg-[#C81E1E]/15'
                        : 'border-[#DCE5DF] dark:border-[#24362B] hover:border-[#15803D]'
                  }`}
                >
                  <span className="text-xs font-semibold tabular-nums">{cell.dayNum}</span>
                  {dayCount > 0 && (
                    <span
                      className={`text-[11px] font-mono font-semibold tabular-nums ${
                        isSelectedDay ? 'text-[#ECFDF5]' : 'text-[#15803D] dark:text-[#4ADE80]'
                      }`}
                    >
                      {dayCount} {dayCount === 1 ? 'visit' : 'visits'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main List + Sticky Detail Inspector */}
      {loading ? (
        <div className="h-56 rounded-[24px] bg-white dark:bg-[#131F18] border border-[#DCE5DF] dark:border-[#24362B] animate-pulse" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CalendarIcon}
          title={appointments.length === 0 ? 'No appointments yet' : 'No appointments match filters'}
          description={
            appointments.length === 0
              ? 'New requests from the public booking wizard or clinic walk-in entries created above will appear here.'
              : 'Try clearing the date filter, search query, or status tab.'
          }
          action={
            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className="h-10 inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Clinic Appointment</span>
            </button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-3">
            {filtered.map((appt) => (
              <div
                key={appt.id}
                onClick={() => setSelectedId(appt.id)}
                className={`cursor-pointer rounded-[20px] border p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  selected?.id === appt.id
                    ? 'border-[#15803D] bg-[#ECFDF5]/60 dark:bg-[#15803D]/20'
                    : 'border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] hover:border-[#15803D]/50'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                    <span className="font-mono font-semibold tabular-nums">{appt.public_reference}</span>
                    <span>·</span>
                    <span className="tabular-nums">{formatPktDateTime(appt.starts_at)}</span>
                    <span>·</span>
                    <span className="capitalize">{(appt.source || 'website').replace('_', ' ')}</span>
                  </div>
                  <div className="font-semibold text-base truncate">{appt.patient?.full_name || 'Patient'}</div>
                  <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6] truncate">
                    {appt.treatment?.title || 'Consultation'} · {appt.staff?.full_name || 'Dr. Kaynat Imtiaz'}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <StatusBadge status={appt.status} />
                  {appt.status === 'pending' && (
                    <button
                      type="button"
                      disabled={busyId === appt.id}
                      onClick={() => handleQuickStatus(appt.id, 'confirmed')}
                      className="h-9 inline-flex items-center gap-1 rounded-full bg-[#15803D] px-3 text-xs font-semibold text-white hover:bg-[#14532D]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Confirm</span>
                    </button>
                  )}
                  <Link
                    to={`/admin/appointments/${appt.id}`}
                    className="h-9 inline-flex items-center gap-1 rounded-full border border-[#15803D] bg-[#ECFDF5] px-3 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Open</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {selected && (
            <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#4B5563] dark:text-[#9FB3A6]">
                  {selected.public_reference}
                </span>
                <StatusBadge status={selected.status} />
              </div>
              <h2 className="font-display text-2xl font-medium">
                {selected.patient?.full_name || 'Patient'}
              </h2>
              <div className="space-y-2 text-sm border-t border-[#DCE5DF] dark:border-[#24362B] pt-4">
                <div>
                  <span className="text-[#4B5563] dark:text-[#9FB3A6]">Service: </span>
                  <span className="font-medium">{selected.treatment?.title}</span>
                </div>
                <div>
                  <span className="text-[#4B5563] dark:text-[#9FB3A6]">Time (PKT): </span>
                  <span className="font-medium tabular-nums">{formatPktDateTime(selected.starts_at)}</span>
                </div>
                <div>
                  <span className="text-[#4B5563] dark:text-[#9FB3A6]">Phone: </span>
                  <span className="font-medium tabular-nums">{selected.patient?.phone}</span>
                </div>
                {selected.patient_message && (
                  <div>
                    <span className="text-[#4B5563] dark:text-[#9FB3A6]">Patient Note: </span>
                    <span>{selected.patient_message}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                {selected.status === 'pending' && (
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => handleQuickStatus(selected.id, 'confirmed')}
                    className="h-10 rounded-full bg-[#15803D] text-xs font-semibold text-white hover:bg-[#14532D]"
                  >
                    Confirm Visit
                  </button>
                )}
                {selected.status === 'confirmed' && (
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => handleQuickStatus(selected.id, 'completed')}
                    className="h-10 rounded-full bg-[#15803D] text-xs font-semibold text-white hover:bg-[#14532D]"
                  >
                    Mark Completed
                  </button>
                )}
                {selected.patient?.phone && (
                  <a
                    href={formatWhatsAppLink(
                      selected.patient.phone,
                      `Assalam-o-Alaikum ${selected.patient.full_name}, your appointment (${selected.public_reference}) for ${selected.treatment?.title || 'Consultation'} is scheduled for ${formatPktDateTime(selected.starts_at)} at Dr. Kaynat Skin & Laser Clinic.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 rounded-full border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Patient</span>
                  </a>
                )}
              </div>

              <Link
                to={`/admin/appointments/${selected.id}`}
                className="w-full h-11 rounded-full bg-[#15803D] text-sm font-semibold text-white hover:bg-[#14532D] inline-flex items-center justify-center transition-colors"
              >
                Open Full Detail, Reschedule &amp; Audit Log
              </Link>
            </aside>
          )}
        </div>
      )}

      {/* Walk-In / Phone Booking Modal */}
      {showNewModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="New Clinic Appointment"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setShowNewModal(false)}
        >
          <div
            className="w-full max-w-[540px] rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] text-[#111827] dark:text-[#F1F5F2] p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-medium">Log Clinic Appointment</h2>
                <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                  Record a walk-in or phone booking directly on the clinic calendar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                aria-label="Close appointment form"
                className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-[#15803D] text-white hover:bg-[#14532D] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Patient Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., Ayesha Khan"
                    className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="03XX XXXXXXX"
                    className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Treatment *</label>
                  <select
                    required
                    value={newTreatmentId}
                    onChange={(e) => setNewTreatmentId(e.target.value)}
                    className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-sm"
                  >
                    {treatments.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Clinician *</label>
                  <select
                    required
                    value={newStaffId}
                    onChange={(e) => setNewStaffId(e.target.value)}
                    className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-sm"
                  >
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.full_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold mb-1">Date (PKT) *</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Time *</label>
                  <input
                    type="time"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Source</label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value as 'walk_in' | 'phone')}
                    className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2 text-xs"
                  >
                    <option value="walk_in">Walk-in</option>
                    <option value="phone">Phone / Desk</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Initial Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as 'confirmed' | 'pending')}
                    className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2 text-xs"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Reception Note (Optional)</label>
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Optional desk note..."
                  className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="h-10 rounded-full border border-[#15803D] bg-[#ECFDF5] px-5 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="h-10 rounded-full bg-[#15803D] px-6 text-xs font-semibold text-white hover:bg-[#14532D]"
                >
                  {creating ? 'Saving…' : 'Save Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
