import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  FileText,
  Lock,
  Paperclip,
  Plus,
  ShieldAlert,
  Stethoscope,
  Upload,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { EmptyState, StatusBadge } from '../../components/ClinicUI';
import { formatPktDateTime } from '../../lib/clinic-rules';

type TabKey = 'overview' | 'visits' | 'notes' | 'treatments' | 'attachments' | 'aftercare';

export function PatientDigitalRecordPage() {
  const { id } = useParams<{ id: string }>();
  const { adminToken, pushToast } = useClinic();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('overview');

  const [noteType, setNoteType] = useState('Clinical Observation');
  const [noteBody, setNoteBody] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  const [attType, setAttType] = useState<'prescription' | 'aftercare' | 'other'>('aftercare');
  const [uploading, setUploading] = useState(false);

  const load = useCallback(() => {
    if (!adminToken || !id) return;
    setLoading(true);
    adminApi
      .getPatientDetail(adminToken, id)
      .then((res) => setData(res))
      .catch((err) => {
        pushToast('error', err instanceof Error ? err.message : 'Unable to load patient record.');
      })
      .finally(() => setLoading(false));
  }, [adminToken, id, pushToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddNote = async (e: React.FormEvent, overrideType?: string) => {
    e.preventDefault();
    if (!adminToken || !id || !noteBody.trim()) return;
    setSubmittingNote(true);
    try {
      await adminApi.addPatientNote(adminToken, id, {
        note_type: overrideType || noteType,
        note_body: noteBody.trim(),
      });
      pushToast('success', 'Clinical record note saved.');
      setNoteBody('');
      load();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save clinical note.');
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken || !id) return;
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      pushToast('error', 'Unsupported file format. Please upload PDF, JPG, PNG, or WEBP.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      pushToast('error', 'Please keep uploaded patient documents under 3 MB.');
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await adminApi.addPatientAttachment(adminToken, id, {
          file_name: file.name,
          mime_type: file.type,
          size_bytes: file.size,
          attachment_type: attType,
          data_url: typeof reader.result === 'string' ? reader.result : undefined,
        });
        pushToast('success', 'Private patient attachment stored.');
        load();
      } catch (err) {
        pushToast('error', err instanceof Error ? err.message : 'Upload failed.');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  if (loading) {
    return <div className="h-64 rounded-[24px] bg-white dark:bg-[#131F18] animate-pulse" />;
  }

  if (!data?.patient) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Patient record not found"
        description="The requested patient profile could not be located."
        action={
          <Link
            to="/admin/patients"
            className="h-10 inline-flex items-center rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            Back to Directory
          </Link>
        }
      />
    );
  }

  const { patient, appointments = [], canAccessClinicalRecords, notes = [], attachments = [] } = data;
  const aftercareNotes = notes.filter((n: any) =>
    n.note_type?.toLowerCase().includes('aftercare'),
  );
  const aftercareAttachments = attachments.filter((a: any) => a.attachment_type === 'aftercare');

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'overview', label: 'Overview' },
    { key: 'visits', label: 'Visit History' },
    { key: 'notes', label: 'Skin/Hair Notes' },
    { key: 'treatments', label: 'Treatments' },
    { key: 'attachments', label: 'Attachments' },
    { key: 'aftercare', label: 'Aftercare' },
  ];

  const renderRestrictedNotice = () => (
    <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-8 text-center">
      <Lock className="w-7 h-7 mx-auto text-[#C81E1E] dark:text-[#F87171] mb-3" />
      <h3 className="font-display text-2xl font-medium">Clinician Access Required</h3>
      <p className="mt-2 text-sm text-[#4B5563] dark:text-[#9FB3A6] max-w-md mx-auto">
        Clinical observations, attachments, and aftercare records are restricted to Owner Admin,
        Clinic Admin, and authorized Clinician accounts.
      </p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/patients"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] dark:text-[#9FB3A6]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Patient Directory</span>
        </Link>

        <div className="mt-3 rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] dark:bg-[#15803D]/35 px-3 py-1 text-[11px] font-semibold text-[#15803D] dark:text-[#4ADE80]">
              <Lock className="w-3 h-3 text-[#C81E1E] dark:text-[#F87171]" />
              <span>Private Digital Record • {patient.patient_code}</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-medium">{patient.full_name}</h1>
            <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
              {patient.phone} {patient.email ? `• ${patient.email}` : ''} • Preferred contact:{' '}
              <span className="capitalize">{patient.preferred_contact}</span> (
              {patient.preferred_locale.toUpperCase()})
            </p>
          </div>
          <div className="text-right text-xs text-[#4B5563] dark:text-[#9FB3A6]">
            <div>Created via {patient.created_from.replace('_', ' ')}</div>
            <div className="mt-0.5">Recorded {formatPktDateTime(patient.created_at)}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#C81E1E]/25 pb-3">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`h-9 rounded-full px-4 text-xs font-semibold transition-colors ${
              tab === item.key
                ? 'bg-[#15803D] text-white'
                : 'border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-3">
            <h2 className="font-display text-2xl font-medium">Demographics &amp; Consent</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#4B5563] dark:text-[#9FB3A6]">Patient ID</dt>
                <dd className="font-mono text-xs">{patient.patient_code}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4B5563] dark:text-[#9FB3A6]">Phone / WhatsApp</dt>
                <dd>{patient.phone}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4B5563] dark:text-[#9FB3A6]">Contact Consent</dt>
                <dd className="text-xs">
                  {patient.contact_consent_at ? 'Recorded' : 'Pending'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4B5563] dark:text-[#9FB3A6]">Total Requests</dt>
                <dd className="tabular-nums font-semibold">{appointments.length}</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-2 rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6">
            <h2 className="font-display text-2xl font-medium mb-4">Recent Appointment Activity</h2>
            {appointments.length === 0 ? (
              <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6]">
                No appointment requests logged for this patient yet.
              </p>
            ) : (
              <div className="space-y-3">
                {appointments.slice(0, 5).map((appt: any) => (
                  <div
                    key={appt.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-3.5"
                  >
                    <div>
                      <div className="text-sm font-semibold">{appt.treatmentTitle}</div>
                      <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                        {formatPktDateTime(appt.starts_at)} • {appt.staffName}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={appt.status} />
                      <Link
                        to={`/admin/appointments/${appt.id}`}
                        className="text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:underline"
                      >
                        Manage
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'visits' && (
        <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6">
          <h2 className="font-display text-2xl font-medium mb-4">Consultation &amp; Visit Timeline</h2>
          {appointments.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No visit history yet"
              description="Appointment requests and clinic consultations for this patient will appear chronologically here."
            />
          ) : (
            <div className="space-y-3">
              {appointments.map((appt: any) => (
                <div
                  key={appt.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-4"
                >
                  <div>
                    <div className="text-xs font-mono text-[#4B5563] dark:text-[#9FB3A6]">
                      {appt.public_reference}
                    </div>
                    <div className="text-sm font-semibold mt-0.5">{appt.treatmentTitle}</div>
                    <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                      {formatPktDateTime(appt.starts_at)} • {appt.staffName}
                    </div>
                    {appt.patient_message && (
                      <p className="mt-1.5 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                        Patient note: {appt.patient_message}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={appt.status} />
                    <Link
                      to={`/admin/appointments/${appt.id}`}
                      className="h-9 inline-flex items-center rounded-full border border-[#15803D] bg-[#ECFDF5] px-4 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'notes' &&
        (!canAccessClinicalRecords ? (
          renderRestrictedNotice()
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <form
              onSubmit={(e) => handleAddNote(e)}
              className="lg:col-span-2 rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-2xl font-medium">Add Clinical Note</h2>
              <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                Authorized clinician record-keeping only. Observations do not publish externally.
              </p>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Note Category</label>
                <select
                  value={noteType}
                  onChange={(e) => setNoteType(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-sm"
                >
                  <option value="Clinical Observation">Clinical Observation</option>
                  <option value="Skin Assessment">Skin Assessment</option>
                  <option value="Hair Assessment">Hair Assessment</option>
                  <option value="Follow-up Note">Follow-up Note</option>
                  <option value="Aftercare Guidance">Aftercare Guidance</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Observation Details *</label>
                <textarea
                  rows={5}
                  required
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Document skin/hair findings, suitability notes, or follow-up timeline..."
                  className="w-full rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent p-3.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submittingNote}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-full bg-[#15803D] text-xs font-semibold text-white hover:bg-[#14532D]"
              >
                <Plus className="w-4 h-4" />
                <span>{submittingNote ? 'Saving…' : 'Save Clinical Note'}</span>
              </button>
            </form>

            <div className="lg:col-span-3 space-y-3">
              {notes.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No clinical notes recorded"
                  description="Use the clinical note form to document skin or hair observations."
                />
              ) : (
                notes.map((n: any) => (
                  <div
                    key={n.id}
                    className="rounded-[20px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-[#ECFDF5] dark:bg-[#15803D]/35 px-2.5 py-0.5 font-semibold text-[#15803D] dark:text-[#4ADE80]">
                        {n.note_type}
                      </span>
                      <span className="text-[#4B5563] dark:text-[#9FB3A6]">
                        {n.author_name || 'Clinician'} • {formatPktDateTime(n.created_at)}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed whitespace-pre-line">{n.note_body}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}

      {tab === 'treatments' && (
        <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6">
          <h2 className="font-display text-2xl font-medium mb-4">Requested &amp; Completed Procedures</h2>
          {appointments.length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title="No procedures logged"
              description="Consultations and treatments associated with this patient will appear here."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {appointments.map((appt: any) => (
                <div
                  key={appt.id}
                  className="rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold">{appt.treatmentTitle}</div>
                    <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                      {formatPktDateTime(appt.starts_at)}
                    </div>
                  </div>
                  <StatusBadge status={appt.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'attachments' &&
        (!canAccessClinicalRecords ? (
          renderRestrictedNotice()
        ) : (
          <div className="space-y-6">
            <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-medium">Private Patient Attachments</h2>
                <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                  Upload PDF, JPG, PNG, or WEBP files (prescriptions, aftercare sheets, clinic records).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={attType}
                  onChange={(e) => setAttType(e.target.value as any)}
                  className="h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-3 text-xs font-semibold"
                >
                  <option value="aftercare">Aftercare Sheet</option>
                  <option value="prescription">Clinician Document</option>
                  <option value="other">Other Record</option>
                </select>
                <label className="h-10 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white cursor-pointer hover:bg-[#14532D]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading…' : 'Upload File'}</span>
                  <input
                    type="file"
                    accept=".pdf,image/jpeg,image/png,image/webp"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {attachments.length === 0 ? (
              <EmptyState
                icon={Paperclip}
                title="No private attachments yet"
                description="Uploaded aftercare documents and clinical files appear here with restricted access."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {attachments.map((att: any) => (
                  <div
                    key={att.id}
                    className="rounded-[20px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded-full bg-[#F6FAF7] dark:bg-[#0B120E] px-2.5 py-0.5 font-semibold capitalize">
                        {att.attachment_type}
                      </span>
                      <span className="text-[#4B5563] dark:text-[#9FB3A6]">
                        {Math.round((att.size_bytes || 0) / 1024)} KB
                      </span>
                    </div>
                    <div className="text-sm font-semibold truncate">{att.file_name}</div>
                    <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                      {formatPktDateTime(att.created_at)}
                    </div>
                    {att.data_url && att.mime_type?.startsWith('image/') && (
                      <img
                        src={att.data_url}
                        alt={att.file_name}
                        className="mt-2 h-36 w-full rounded-xl object-cover border border-[#DCE5DF] dark:border-[#24362B]"
                      />
                    )}
                    {att.data_url && (
                      <a
                        href={att.data_url}
                        download={att.file_name}
                        className="inline-flex text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:underline pt-1"
                      >
                        Download file
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

      {tab === 'aftercare' &&
        (!canAccessClinicalRecords ? (
          renderRestrictedNotice()
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={(e) => handleAddNote(e, 'Aftercare Guidance')}
              className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-2xl font-medium">Record Post-Visit Aftercare</h2>
              <textarea
                rows={4}
                required
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Document post-procedure sun protection, cleanser instructions, and follow-up review date..."
                className="w-full rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent p-3.5 text-sm"
              />
              <button
                type="submit"
                disabled={submittingNote}
                className="h-10 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
              >
                Save Aftercare Note
              </button>
            </form>

            <div className="space-y-3">
              {aftercareNotes.length === 0 && aftercareAttachments.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No aftercare instructions logged"
                  description="Add post-procedure care guidance or upload an aftercare PDF in Attachments."
                />
              ) : (
                <>
                  {aftercareNotes.map((n: any) => (
                    <div
                      key={n.id}
                      className="rounded-[20px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-5"
                    >
                      <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                        {formatPktDateTime(n.created_at)}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed whitespace-pre-line">{n.note_body}</p>
                    </div>
                  ))}
                  {aftercareAttachments.map((att: any) => (
                    <div
                      key={att.id}
                      className="rounded-[20px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-4 flex items-center justify-between"
                    >
                      <span className="text-sm font-medium">{att.file_name}</span>
                      {att.data_url && (
                        <a
                          href={att.data_url}
                          download={att.file_name}
                          className="text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]"
                        >
                          Download
                        </a>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        ))}
    </div>
  );
}
