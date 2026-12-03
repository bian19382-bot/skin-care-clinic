import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarOff, Plus, Save, Trash2 } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { hasScheduleOverlap, validateScheduleException } from '../../lib/clinic-rules';
import { MediaSlotPicker } from '../../components/admin/MediaSlotPicker';
import type { MediaAsset, StaffScheduleExceptionType, Treatment } from '../../types/clinic';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function StaffProfileSchedulePage() {
  const { id } = useParams<{ id: string }>();
  const { adminToken, pushToast, refreshPublic } = useClinic();

  const [fullName, setFullName] = useState('');
  const [publicTitle, setPublicTitle] = useState('');
  const [bio, setBio] = useState('');
  const [portraitMediaId, setPortraitMediaId] = useState<string | null>(null);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [isBookable, setIsBookable] = useState(true);
  const [slotDuration, setSlotDuration] = useState(30);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [assignedTreatmentIds, setAssignedTreatmentIds] = useState<string[]>([]);
  const [weeklySchedules, setWeeklySchedules] = useState<
    Array<{
      id: string;
      weekday: number;
      start_time: string;
      end_time: string;
      break_start: string;
      break_end: string;
      is_available: boolean;
    }>
  >([]);
  const [exceptions, setExceptions] = useState<
    Array<{
      id: string;
      exception_date: string;
      exception_type: StaffScheduleExceptionType;
      start_time: string;
      end_time: string;
      reason: string;
    }>
  >([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!adminToken || !id) return;
    Promise.all([
      adminApi.getStaff(adminToken),
      adminApi.getTreatments(adminToken),
      adminApi.getMedia(adminToken).catch(() => ({ media: [] })),
    ]).then(([staffRes, treatRes, mediaRes]) => {
      setMediaAssets(mediaRes.media || []);
      const member = (staffRes.staff || []).find((s: any) => s.id === id);
      if (member) {
        setFullName(member.full_name);
        setPublicTitle(member.public_title || '');
        setBio(member.bio || '');
        setPortraitMediaId(member.portrait_media_id || null);
        setIsBookable(Boolean(member.is_bookable));
        setAssignedTreatmentIds(
          Array.isArray(member.assigned_treatment_ids) ? member.assigned_treatment_ids : [],
        );
      }
      if (staffRes.bookingSettings?.slot_duration_minutes) {
        setSlotDuration(staffRes.bookingSettings.slot_duration_minutes);
      }
      const existingRows = (staffRes.weeklySchedules || [])
        .filter((w: any) => w.staff_member_id === id)
        .map((w: any) => ({
          id: w.id,
          weekday: w.weekday,
          start_time: w.start_time,
          end_time: w.end_time,
          break_start: w.break_start || '',
          break_end: w.break_end || '',
          is_available: w.is_available,
        }));
      setWeeklySchedules(existingRows);

      const existingExceptions = (staffRes.exceptions || [])
        .filter((ex: any) => ex.staff_member_id === id)
        .map((ex: any) => ({
          id: ex.id,
          exception_date: ex.exception_date,
          exception_type: ex.exception_type || 'unavailable',
          start_time: ex.start_time || '10:00',
          end_time: ex.end_time || '14:00',
          reason: ex.reason || '',
        }));
      setExceptions(existingExceptions);

      setTreatments(treatRes.treatments || []);
    });
  }, [adminToken, id]);

  const addWindow = () => {
    setWeeklySchedules((prev) => [
      ...prev,
      {
        id: `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        weekday: 1,
        start_time: '10:00',
        end_time: '14:00',
        break_start: '',
        break_end: '',
        is_available: true,
      },
    ]);
  };

  const addException = () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    setExceptions((prev) => [
      ...prev,
      {
        id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        exception_date: tomorrow,
        exception_type: 'unavailable',
        start_time: '10:00',
        end_time: '14:00',
        reason: '',
      },
    ]);
  };

  const toggleAssignedTreatment = (treatmentId: string) => {
    setAssignedTreatmentIds((prev) =>
      prev.includes(treatmentId) ? prev.filter((t) => t !== treatmentId) : [...prev, treatmentId],
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !id) return;
    if (hasScheduleOverlap(weeklySchedules)) {
      pushToast('error', 'Schedule windows overlap or have an end time before start time.');
      return;
    }

    for (const ex of exceptions) {
      const err = validateScheduleException({
        exception_date: ex.exception_date,
        exception_type: ex.exception_type,
        start_time: ex.exception_type === 'special_hours' ? ex.start_time : null,
        end_time: ex.exception_type === 'special_hours' ? ex.end_time : null,
      });
      if (err) {
        pushToast('error', err);
        return;
      }
    }

    setSaving(true);
    try {
      await adminApi.updateStaff(adminToken, id, {
        full_name: fullName.trim(),
        public_title: publicTitle.trim() || null,
        bio: bio.trim() || null,
        portrait_media_id: portraitMediaId,
        is_bookable: isBookable,
        assigned_treatment_ids: assignedTreatmentIds,
        slot_duration_minutes: Number(slotDuration),
        weeklySchedules: weeklySchedules.map((w) => ({
          ...w,
          break_start: w.break_start || null,
          break_end: w.break_end || null,
        })),
        exceptions: exceptions.map((ex) => ({
          id: ex.id,
          exception_date: ex.exception_date,
          exception_type: ex.exception_type,
          start_time: ex.exception_type === 'special_hours' ? ex.start_time : null,
          end_time: ex.exception_type === 'special_hours' ? ex.end_time : null,
          reason: ex.reason.trim() || null,
        })),
      });
      pushToast('success', 'Clinician profile, assigned treatments, and schedule saved.');
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save schedule.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <div>
        <Link
          to="/admin/staff"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] dark:text-[#9FB3A6]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Staff Roster</span>
        </Link>
        <h1 className="mt-2 font-display text-3xl font-medium">Profile &amp; Schedule Editor</h1>
      </div>

      <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
        <h2 className="font-display text-2xl font-medium">Clinician Details</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Display Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Public Title</label>
            <input
              type="text"
              value={publicTitle}
              onChange={(e) => setPublicTitle(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Biography</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent p-3.5 text-sm"
          />
        </div>
        <MediaSlotPicker
          label="Clinician Portrait Photo"
          description="Shown on About Clinic, Staff Roster, and public specialist selection."
          recommendedCategory="Doctor & Staff"
          aspectHint="3:4 or 4:5 portrait"
          value={portraitMediaId}
          media={mediaAssets}
          onChange={setPortraitMediaId}
          onMediaCreated={(asset) => setMediaAssets((prev) => [asset, ...prev])}
          defaultAltText={fullName || 'Clinician portrait'}
        />
        <label className="flex items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={isBookable}
            onChange={(e) => setIsBookable(e.target.checked)}
            className="h-4 w-4 rounded accent-[#15803D]"
          />
          <span>Available for public online appointment requests</span>
        </label>
      </section>

      {/* Assigned Treatments (treatment_staff) */}
      <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-3">
        <div>
          <h2 className="font-display text-2xl font-medium">Assigned Consultations &amp; Treatments</h2>
          <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
            Leave all unchecked to allow any published treatment, or check specific services assigned to this clinician.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
          {treatments.map((tr) => {
            const checked = assignedTreatmentIds.includes(tr.id);
            return (
              <label
                key={tr.id}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs font-semibold cursor-pointer ${
                  checked
                    ? 'border-[#15803D] bg-[#ECFDF5]/60 dark:bg-[#15803D]/20'
                    : 'border-[#DCE5DF] dark:border-[#24362B]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleAssignedTreatment(tr.id)}
                  className="h-4 w-4 rounded accent-[#15803D]"
                />
                <span className="truncate">{tr.title}</span>
              </label>
            );
          })}
        </div>
      </section>

      {/* Weekly Consultation Hours */}
      <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-medium">Weekly Consultation Hours (PKT)</h2>
            <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
              Public booking slots on /book/schedule appear dynamically from these windows.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold flex items-center gap-2">
              <span>Slot (min):</span>
              <input
                type="number"
                min={10}
                max={120}
                value={slotDuration}
                onChange={(e) => setSlotDuration(Number(e.target.value))}
                className="w-20 h-9 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2.5 text-sm"
              />
            </label>
            <button
              type="button"
              onClick={addWindow}
              className="h-9 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] px-4 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Day Window</span>
            </button>
          </div>
        </div>

        {weeklySchedules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DCE5DF] dark:border-[#24362B] p-6 text-center text-sm text-[#4B5563] dark:text-[#9FB3A6]">
            No weekly hours configured yet. Click &ldquo;Add Day Window&rdquo; to enable online time slots.
          </div>
        ) : (
          <div className="space-y-3">
            {weeklySchedules.map((row, idx) => (
              <div
                key={row.id}
                className="grid grid-cols-2 sm:grid-cols-7 gap-2.5 items-end rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-3"
              >
                <div className="col-span-2">
                  <label className="block text-[11px] font-semibold mb-1">Weekday</label>
                  <select
                    value={row.weekday}
                    onChange={(e) => {
                      const next = [...weeklySchedules];
                      next[idx].weekday = Number(e.target.value);
                      setWeeklySchedules(next);
                    }}
                    className="w-full h-10 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2.5 text-xs"
                  >
                    {WEEKDAYS.map((d, wIdx) => (
                      <option key={d} value={wIdx}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Start</label>
                  <input
                    type="time"
                    value={row.start_time}
                    onChange={(e) => {
                      const next = [...weeklySchedules];
                      next[idx].start_time = e.target.value;
                      setWeeklySchedules(next);
                    }}
                    className="w-full h-10 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">End</label>
                  <input
                    type="time"
                    value={row.end_time}
                    onChange={(e) => {
                      const next = [...weeklySchedules];
                      next[idx].end_time = e.target.value;
                      setWeeklySchedules(next);
                    }}
                    className="w-full h-10 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Break Start</label>
                  <input
                    type="time"
                    value={row.break_start}
                    onChange={(e) => {
                      const next = [...weeklySchedules];
                      next[idx].break_start = e.target.value;
                      setWeeklySchedules(next);
                    }}
                    className="w-full h-10 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Break End</label>
                  <input
                    type="time"
                    value={row.break_end}
                    onChange={(e) => {
                      const next = [...weeklySchedules];
                      next[idx].break_end = e.target.value;
                      setWeeklySchedules(next);
                    }}
                    className="w-full h-10 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2 text-xs"
                  />
                </div>
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setWeeklySchedules((prev) => prev.filter((item) => item.id !== row.id))
                    }
                    aria-label="Remove schedule window"
                    className="h-10 px-3 rounded-lg text-[#C81E1E] dark:text-[#F87171] hover:bg-[#C81E1E]/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Schedule Exceptions (Off-Days & Special Hours) */}
      <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-medium">Schedule Exceptions &amp; Holidays</h2>
            <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
              Block specific dates (unavailable) or override a date with special consultation hours.
            </p>
          </div>
          <button
            type="button"
            onClick={addException}
            className="h-9 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] px-4 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
          >
            <CalendarOff className="w-3.5 h-3.5" />
            <span>Add Date Exception</span>
          </button>
        </div>

        {exceptions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DCE5DF] dark:border-[#24362B] p-5 text-center text-xs text-[#4B5563] dark:text-[#9FB3A6]">
            No date exceptions added. Weekly consultation windows apply normally.
          </div>
        ) : (
          <div className="space-y-3">
            {exceptions.map((ex, idx) => (
              <div
                key={ex.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-3"
              >
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    value={ex.exception_date}
                    onChange={(e) => {
                      const next = [...exceptions];
                      next[idx].exception_date = e.target.value;
                      setExceptions(next);
                    }}
                    className="w-full h-10 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold mb-1">Type</label>
                  <select
                    value={ex.exception_type}
                    onChange={(e) => {
                      const next = [...exceptions];
                      next[idx].exception_type = e.target.value as StaffScheduleExceptionType;
                      setExceptions(next);
                    }}
                    className="w-full h-10 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2.5 text-xs"
                  >
                    <option value="unavailable">Unavailable (Off)</option>
                    <option value="special_hours">Special Hours</option>
                  </select>
                </div>
                {ex.exception_type === 'special_hours' ? (
                  <>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold mb-1">Start</label>
                      <input
                        type="time"
                        value={ex.start_time}
                        onChange={(e) => {
                          const next = [...exceptions];
                          next[idx].start_time = e.target.value;
                          setExceptions(next);
                        }}
                        className="w-full h-10 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold mb-1">End</label>
                      <input
                        type="time"
                        value={ex.end_time}
                        onChange={(e) => {
                          const next = [...exceptions];
                          next[idx].end_time = e.target.value;
                          setExceptions(next);
                        }}
                        className="w-full h-10 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2 text-xs"
                      />
                    </div>
                  </>
                ) : (
                  <div className="sm:col-span-4 text-xs text-[#4B5563] dark:text-[#9FB3A6] pb-2.5">
                    Full day unavailable for online requests
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold mb-1">Internal Reason</label>
                  <input
                    type="text"
                    value={ex.reason}
                    placeholder="Optional note"
                    onChange={(e) => {
                      const next = [...exceptions];
                      next[idx].reason = e.target.value;
                      setExceptions(next);
                    }}
                    className="w-full h-10 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2.5 text-xs"
                  />
                </div>
                <div className="sm:col-span-1 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setExceptions((prev) => prev.filter((item) => item.id !== ex.id))}
                    aria-label="Remove schedule exception"
                    className="h-10 px-3 rounded-lg text-[#C81E1E] dark:text-[#F87171] hover:bg-[#C81E1E]/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-7 text-xs font-semibold text-white hover:bg-[#14532D]"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving…' : 'Save Profile & Schedule'}</span>
        </button>
      </div>
    </form>
  );
}
