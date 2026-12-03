import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarClock, Mail, MessageCircle, User } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi, publicApi } from '../../services/api';
import { ConfirmDialog, StatusBadge } from '../../components/ClinicUI';
import { buildWhatsAppHref, formatPktDateTime } from '../../lib/clinic-rules';
import type { AppointmentStatus, TimeSlotOption } from '../../types/clinic';

export function AppointmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { adminToken, pushToast } = useClinic();
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionDialog, setActionDialog] = useState<{
    status: AppointmentStatus;
    title: string;
    desc: string;
  } | null>(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  // Reschedule state
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState(
    () => new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  );
  const [availableSlots, setAvailableSlots] = useState<TimeSlotOption[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [rescheduleReason, setRescheduleReason] = useState('');

  const load = useCallback(() => {
    if (!adminToken || !id) return;
    setLoading(true);
    adminApi
      .getAppointmentDetail(adminToken, id)
      .then(setDetail)
      .finally(() => setLoading(false));
  }, [adminToken, id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!rescheduleOpen || !detail?.appointment) return;
    const { treatment_id, staff_member_id } = detail.appointment;
    setLoadingSlots(true);
    setSelectedSlot(null);
    publicApi
      .getAvailability(treatment_id, staff_member_id, rescheduleDate)
      .then((res) => setAvailableSlots(res.slots || []))
      .catch(() => setAvailableSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [rescheduleOpen, rescheduleDate, detail]);

  const handleStatusConfirm = async () => {
    if (!adminToken || !id || !actionDialog) return;
    setSaving(true);
    try {
      await adminApi.updateAppointmentStatus(adminToken, id, {
        status: actionDialog.status,
        reason: reason.trim() || undefined,
      });
      pushToast('success', `Appointment marked as ${actionDialog.status}.`);
      setActionDialog(null);
      setReason('');
      load();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update status.');
    } finally {
      setSaving(false);
    }
  };

  const handleRescheduleConfirm = async () => {
    if (!adminToken || !id || !selectedSlot) return;
    setSaving(true);
    try {
      await adminApi.updateAppointmentStatus(adminToken, id, {
        startsAt: selectedSlot.startsAt,
        endsAt: selectedSlot.endsAt,
        reason: rescheduleReason.trim() || 'Rescheduled via clinic console',
      });
      pushToast('success', 'Appointment time rescheduled and timeline updated.');
      setRescheduleOpen(false);
      setRescheduleReason('');
      load();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to reschedule appointment.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-64 rounded-[24px] bg-white dark:bg-[#131F18] animate-pulse" />;
  }

  if (!detail?.appointment) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm">Appointment record not found.</p>
        <Link to="/admin/appointments" className="text-sm font-semibold text-[#15803D] dark:text-[#4ADE80] underline mt-2 inline-block">
          Back to Appointments
        </Link>
      </div>
    );
  }

  const { appointment, patient, treatment, staff, events } = detail;
  const whatsappDraft = patient?.phone
    ? buildWhatsAppHref(
        patient.phone,
        `Assalam-o-Alaikum ${patient.full_name}, regarding your appointment request ${appointment.public_reference} at Dr. Kaynat Skin & Laser Clinic for ${treatment?.title || 'Consultation'} on ${formatPktDateTime(appointment.starts_at)}.`,
      )
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/admin/appointments"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] dark:text-[#9FB3A6] hover:text-[#15803D]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Appointments</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-medium">
              {appointment.public_reference}
            </h1>
            <StatusBadge status={appointment.status} />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {appointment.status === 'pending' && (
            <button
              type="button"
              onClick={() =>
                setActionDialog({
                  status: 'confirmed',
                  title: 'Confirm Appointment Request',
                  desc: 'Confirming notifies clinic records that this time slot is approved. Remember to contact the patient via WhatsApp or phone.',
                })
              }
              className="h-10 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              Confirm
            </button>
          )}
          {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
            <>
              <button
                type="button"
                onClick={() => setRescheduleOpen(true)}
                className="h-10 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] px-4 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
              >
                <CalendarClock className="w-3.5 h-3.5" />
                <span>Reschedule</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setActionDialog({
                    status: 'completed',
                    title: 'Mark Completed',
                    desc: 'Mark this appointment as completed after the patient visit.',
                  })
                }
                className="h-10 rounded-full border border-[#15803D] bg-[#ECFDF5] px-5 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
              >
                Mark Completed
              </button>
            </>
          )}
          {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
            <button
              type="button"
              onClick={() =>
                setActionDialog({
                  status: 'cancelled',
                  title: 'Cancel Appointment',
                  desc: 'Cancelling releases this time slot in availability calculations.',
                })
              }
              className="h-10 rounded-full border border-[#C81E1E]/40 px-5 text-xs font-semibold text-[#C81E1E] dark:text-[#F87171]"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
            <h2 className="font-display text-2xl font-medium">Request Summary</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">Treatment</div>
                <div className="font-semibold">{treatment?.title}</div>
              </div>
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">Specialist</div>
                <div className="font-semibold">{staff?.full_name}</div>
              </div>
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">Date &amp; Time (PKT)</div>
                <div className="font-semibold">{formatPktDateTime(appointment.starts_at)}</div>
              </div>
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">Source</div>
                <div className="font-semibold capitalize">{appointment.source}</div>
              </div>
            </div>
            {appointment.patient_message && (
              <div className="pt-3 border-t border-[#DCE5DF] dark:border-[#24362B] text-sm">
                <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6] mb-1">Patient Note</div>
                <p>{appointment.patient_message}</p>
              </div>
            )}
          </section>

          <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6">
            <h2 className="font-display text-2xl font-medium">Status Timeline</h2>
            <div className="mt-4 space-y-3">
              {(events || []).map((ev: any) => (
                <div
                  key={ev.id}
                  className="flex items-start justify-between gap-4 border-b border-[#DCE5DF] dark:border-[#24362B] pb-3 last:border-0 text-sm"
                >
                  <div>
                    <div className="font-semibold capitalize">{ev.event_type.replace('_', ' ')}</div>
                    <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">{ev.summary}</div>
                  </div>
                  <div className="text-right text-xs text-[#4B5563] dark:text-[#9FB3A6] shrink-0">
                    <div>{ev.actor_label || 'System'}</div>
                    <div>{formatPktDateTime(ev.created_at)}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
            <h2 className="font-display text-2xl font-medium">Patient Contact</h2>
            {patient ? (
              <>
                <div className="space-y-2 text-sm">
                  <div className="font-semibold text-base">{patient.full_name}</div>
                  <div className="text-[#4B5563] dark:text-[#9FB3A6]">{patient.phone}</div>
                  {patient.email && (
                    <div className="text-[#4B5563] dark:text-[#9FB3A6]">{patient.email}</div>
                  )}
                  <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6] capitalize">
                    Preferred: {patient.preferred_contact} ({patient.preferred_locale.toUpperCase()})
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2.5">
                  {whatsappDraft && (
                    <a
                      href={whatsappDraft}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 rounded-full bg-[#15803D] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#14532D]"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Open WhatsApp Message Draft</span>
                    </a>
                  )}
                  {patient.email && (
                    <a
                      href={`mailto:${patient.email}?subject=${encodeURIComponent(`Dr. Kaynat Clinic — Request ${appointment.public_reference}`)}`}
                      className="h-10 rounded-full border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Open Email Draft</span>
                    </a>
                  )}
                  <Link
                    to={`/admin/patients/${patient.id}`}
                    className="h-10 rounded-full border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span>Open Patient Record</span>
                  </Link>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6]">Patient contact record unavailable.</p>
            )}
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(actionDialog)}
        title={actionDialog?.title || ''}
        description={actionDialog?.desc || ''}
        danger={actionDialog?.status === 'cancelled'}
        busy={saving}
        confirmLabel="Confirm Update"
        onConfirm={handleStatusConfirm}
        onCancel={() => setActionDialog(null)}
      >
        <label htmlFor="status-reason" className="block text-xs font-semibold mb-1.5">
          Optional internal reason / note
        </label>
        <input
          id="status-reason"
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Add a brief note for the timeline..."
          className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={rescheduleOpen}
        title="Reschedule Appointment (PKT)"
        description="Select a new date and open slot. Overlap conflicts are checked on the server."
        busy={saving}
        confirmLabel="Save New Time"
        onConfirm={handleRescheduleConfirm}
        onCancel={() => setRescheduleOpen(false)}
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="resched-date" className="block text-xs font-semibold mb-1.5">
              Target Date
            </label>
            <input
              id="resched-date"
              type="date"
              value={rescheduleDate}
              onChange={(e) => setRescheduleDate(e.target.value)}
              className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
            />
          </div>
          <div>
            <div className="text-xs font-semibold mb-1.5">Available Slots</div>
            {loadingSlots ? (
              <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">Checking availability…</p>
            ) : availableSlots.length === 0 ? (
              <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                No available slots on this date. Ensure clinician weekly hours are configured.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
                {availableSlots.map((slot) => (
                  <button
                    key={slot.startsAt}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`h-9 rounded-full border px-3 text-xs font-semibold transition-colors ${
                      selectedSlot?.startsAt === slot.startsAt
                        ? 'border-[#15803D] bg-[#15803D] text-white'
                        : 'border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
                    }`}
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <label htmlFor="resched-reason" className="block text-xs font-semibold mb-1.5">
              Reschedule Note
            </label>
            <input
              id="resched-reason"
              type="text"
              value={rescheduleReason}
              onChange={(e) => setRescheduleReason(e.target.value)}
              placeholder="Patient requested evening slot..."
              className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
            />
          </div>
        </div>
      </ConfirmDialog>
    </div>
  );
}
