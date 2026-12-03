import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Save, ShieldCheck } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { MediaSlotPicker } from '../../components/admin/MediaSlotPicker';
import type {
  AppRole,
  BookingSettings,
  ClinicSettings,
  MediaAsset,
  UserProfile,
} from '../../types/clinic';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function ClinicSettingsAccessPage() {
  const { adminToken, adminUser, pushToast, refreshPublic } = useClinic();
  const [clinic, setClinic] = useState<ClinicSettings | null>(null);
  const [booking, setBooking] = useState<BookingSettings | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [saving, setSaving] = useState(false);

  // New user form (Owner Admin only)
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<AppRole>('receptionist');
  const [newPassword, setNewPassword] = useState('');

  // Inline password reset input state
  const [resetPwTarget, setResetPwTarget] = useState<Record<string, string>>({});

  const load = useCallback(() => {
    if (!adminToken) return;
    adminApi.getSettings(adminToken).then((res) => {
      setClinic(res.clinicSettings);
      setBooking(res.bookingSettings);
      setUsers(res.users || []);
    });
    adminApi
      .getMedia(adminToken)
      .then((res) => {
        setMediaAssets(res.media || []);
      })
      .catch(() => undefined);
  }, [adminToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !clinic || !booking) return;
    setSaving(true);
    try {
      await adminApi.saveSettings(adminToken, {
        clinicSettings: clinic,
        bookingSettings: booking,
      });
      pushToast('success', 'Clinic identity, opening hours, and booking rules saved.');
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      await adminApi.createAdminUser(adminToken, {
        full_name: newName.trim(),
        email: newEmail.trim(),
        role: newRole,
        password: newPassword,
      });
      pushToast('success', 'Team account created.');
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      load();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to create user.');
    }
  };

  const handleUpdateUser = async (
    userId: string,
    payload: { role?: AppRole; is_active?: boolean; password?: string },
  ) => {
    if (!adminToken) return;
    try {
      await adminApi.updateAdminUser(adminToken, userId, payload);
      pushToast('success', 'Admin account updated.');
      if (payload.password) {
        setResetPwTarget((prev) => ({ ...prev, [userId]: '' }));
      }
      load();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update user.');
    }
  };

  if (!clinic || !booking) {
    return <div className="h-64 rounded-[24px] bg-white dark:bg-[#131F18] animate-pulse" />;
  }

  const toggleOpeningHours = (enabled: boolean) => {
    const defaultHours: Record<string, { open: string; close: string; closed?: boolean }> = {};
    for (const day of DAYS) {
      defaultHours[day] = clinic.opening_hours?.[day] || {
        open: '10:00',
        close: '18:00',
        closed: day === 'Sunday',
      };
    }
    setClinic({
      ...clinic,
      opening_hours_configured: enabled,
      opening_hours: enabled ? defaultHours : clinic.opening_hours,
    });
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium">Clinic Settings &amp; Access Control</h1>
        <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
          Manage verified clinic contact details, logo &amp; portrait media, opening hours, appointment rules, and team RBAC accounts.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
          <h2 className="font-display text-2xl font-medium">Clinic Identity &amp; Contact</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Brand Name</label>
              <input
                type="text"
                value={clinic.brand_name}
                onChange={(e) => setClinic({ ...clinic, brand_name: e.target.value })}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Lead Doctor Name</label>
              <input
                type="text"
                value={clinic.doctor_display_name}
                onChange={(e) => setClinic({ ...clinic, doctor_display_name: e.target.value })}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Phone Number</label>
              <input
                type="text"
                value={clinic.phone}
                onChange={(e) => setClinic({ ...clinic, phone: e.target.value })}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">WhatsApp Number</label>
              <input
                type="text"
                value={clinic.whatsapp}
                onChange={(e) => setClinic({ ...clinic, whatsapp: e.target.value })}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Clinic Email</label>
              <input
                type="email"
                value={clinic.email}
                onChange={(e) => setClinic({ ...clinic, email: e.target.value })}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Clinic Address</label>
              <input
                type="text"
                value={clinic.address}
                onChange={(e) => setClinic({ ...clinic, address: e.target.value })}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3.5 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-[#DCE5DF] dark:border-[#24362B]">
            <MediaSlotPicker
              label="Clinic Logo Image (Header & Sidebar)"
              description="Shown in the top navigation bar, footer, and admin sidebar."
              recommendedCategory="Brand Assets"
              aspectHint="Square or horizontal transparent logo"
              value={clinic.logo_media_id}
              media={mediaAssets}
              onChange={(logo_media_id) => setClinic({ ...clinic, logo_media_id })}
              onMediaCreated={(asset) => setMediaAssets((prev) => [asset, ...prev])}
              defaultAltText={`${clinic.brand_name} logo`}
            />
            <MediaSlotPicker
              label="Lead Doctor Portrait (Hero & About)"
              description="Displayed beside clinical credentials on Home and About pages."
              recommendedCategory="Doctor & Staff"
              aspectHint="3:4 or 4:5 portrait"
              value={clinic.doctor_portrait_media_id}
              media={mediaAssets}
              onChange={(doctor_portrait_media_id) =>
                setClinic({ ...clinic, doctor_portrait_media_id })
              }
              onMediaCreated={(asset) => setMediaAssets((prev) => [asset, ...prev])}
              defaultAltText={clinic.doctor_display_name}
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Instagram URL</label>
              <input
                type="url"
                value={clinic.instagram_url || ''}
                onChange={(e) => setClinic({ ...clinic, instagram_url: e.target.value || null })}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Facebook URL</label>
              <input
                type="url"
                value={clinic.facebook_url || ''}
                onChange={(e) => setClinic({ ...clinic, facebook_url: e.target.value || null })}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">YouTube URL</label>
              <input
                type="url"
                value={clinic.youtube_url || ''}
                onChange={(e) => setClinic({ ...clinic, youtube_url: e.target.value || null })}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
              />
            </div>
          </div>
        </section>

        <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-medium">Public Opening Hours</h2>
              <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                When disabled, public pages honestly state &ldquo;Please contact the clinic directly to confirm today&apos;s hours&rdquo;.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={clinic.opening_hours_configured}
                onChange={(e) => toggleOpeningHours(e.target.checked)}
                className="h-4 w-4 rounded accent-[#15803D]"
              />
              <span>Publish clinic hours</span>
            </label>
          </div>

          {clinic.opening_hours_configured && clinic.opening_hours && (
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {DAYS.map((day) => {
                const entry = clinic.opening_hours?.[day] || {
                  open: '10:00',
                  close: '18:00',
                  closed: false,
                };
                return (
                  <div
                    key={day}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-3 text-xs"
                  >
                    <span className="font-semibold w-24">{day}</span>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={Boolean(entry.closed)}
                        onChange={(e) =>
                          setClinic({
                            ...clinic,
                            opening_hours: {
                              ...clinic.opening_hours,
                              [day]: { ...entry, closed: e.target.checked },
                            },
                          })
                        }
                        className="accent-[#15803D]"
                      />
                      <span>Closed</span>
                    </label>
                    {!entry.closed && (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="time"
                          value={entry.open}
                          onChange={(e) =>
                            setClinic({
                              ...clinic,
                              opening_hours: {
                                ...clinic.opening_hours,
                                [day]: { ...entry, open: e.target.value },
                              },
                            })
                          }
                          className="rounded border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-1.5 py-1"
                        />
                        <span>–</span>
                        <input
                          type="time"
                          value={entry.close}
                          onChange={(e) =>
                            setClinic({
                              ...clinic,
                              opening_hours: {
                                ...clinic.opening_hours,
                                [day]: { ...entry, close: e.target.value },
                              },
                            })
                          }
                          className="rounded border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-1.5 py-1"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4">
          <h2 className="font-display text-2xl font-medium">Booking Rules (Asia/Karachi)</h2>
          <div className="grid sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Default Slot (min)</label>
              <input
                type="number"
                min={10}
                max={120}
                value={booking.slot_duration_minutes ?? ''}
                placeholder="30"
                onChange={(e) =>
                  setBooking({
                    ...booking,
                    slot_duration_minutes: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Buffer (min)</label>
              <input
                type="number"
                min={0}
                max={60}
                value={booking.buffer_minutes}
                onChange={(e) => setBooking({ ...booking, buffer_minutes: Number(e.target.value) })}
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Min Lead Time (min)</label>
              <input
                type="number"
                min={0}
                value={booking.minimum_lead_minutes ?? 60}
                onChange={(e) =>
                  setBooking({ ...booking, minimum_lead_minutes: Number(e.target.value) })
                }
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Max Advance (days)</label>
              <input
                type="number"
                min={1}
                max={90}
                value={booking.maximum_advance_days ?? 30}
                onChange={(e) =>
                  setBooking({ ...booking, maximum_advance_days: Number(e.target.value) })
                }
                className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={booking.allow_public_requests}
              onChange={(e) =>
                setBooking({ ...booking, allow_public_requests: e.target.checked })
              }
              className="h-4 w-4 rounded accent-[#15803D]"
            />
            <span>Allow public online appointment requests</span>
          </label>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-7 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving…' : 'Save Clinic Settings'}</span>
          </button>
        </div>
      </form>

      {/* Admin Users & RBAC */}
      <section className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#C81E1E] dark:text-[#F87171]" />
          <h2 className="font-display text-2xl font-medium">Admin Accounts &amp; Roles</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#DCE5DF] dark:border-[#24362B] text-xs uppercase text-[#4B5563] dark:text-[#9FB3A6]">
              <tr>
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Status</th>
                {adminUser?.role === 'owner_admin' && <th className="py-2.5 px-3">Manage</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE5DF] dark:divide-[#24362B]">
              {users.map((u) => {
                const isSelf = u.id === adminUser?.id;
                const canManage = adminUser?.role === 'owner_admin';
                return (
                  <tr key={u.id}>
                    <td className="py-2.5 px-3 font-semibold">{u.full_name}</td>
                    <td className="py-2.5 px-3 text-xs font-mono">{u.email}</td>
                    <td className="py-2.5 px-3 text-xs">
                      {canManage && !isSelf ? (
                        <select
                          aria-label={`Role for ${u.full_name}`}
                          value={u.role}
                          onChange={(e) =>
                            handleUpdateUser(u.id, { role: e.target.value as AppRole })
                          }
                          className="h-8 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2 text-xs"
                        >
                          <option value="owner_admin">Owner Admin</option>
                          <option value="clinic_admin">Clinic Admin</option>
                          <option value="clinician">Clinician</option>
                          <option value="receptionist">Receptionist</option>
                          <option value="content_editor">Content Editor</option>
                        </select>
                      ) : (
                        <span className="capitalize">{u.role.replace('_', ' ')}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-xs">
                      {canManage && !isSelf ? (
                        <button
                          type="button"
                          onClick={() => handleUpdateUser(u.id, { is_active: !u.is_active })}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                            u.is_active
                              ? 'bg-[#15803D] text-white hover:bg-[#14532D]'
                              : 'border border-[#15803D] bg-[#ECFDF5] text-[#15803D] hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80]'
                          }`}
                        >
                          {u.is_active ? 'Active' : 'Inactive'}
                        </button>
                      ) : (
                        <span
                          className={
                            u.is_active
                              ? 'text-[#15803D] dark:text-[#4ADE80] font-semibold'
                              : 'text-[#C81E1E] font-semibold'
                          }
                        >
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      )}
                    </td>
                    {canManage && (
                      <td className="py-2.5 px-3">
                        {isSelf ? (
                          <span className="text-[11px] text-[#4B5563] dark:text-[#9FB3A6]">
                            Current account
                          </span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="password"
                              minLength={8}
                              placeholder="New password (8+)"
                              value={resetPwTarget[u.id] || ''}
                              onChange={(e) =>
                                setResetPwTarget((prev) => ({ ...prev, [u.id]: e.target.value }))
                              }
                              className="h-8 w-32 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-2 text-xs"
                            />
                            <button
                              type="button"
                              disabled={(resetPwTarget[u.id] || '').length < 8}
                              onClick={() =>
                                handleUpdateUser(u.id, { password: resetPwTarget[u.id] })
                              }
                              className="h-8 rounded-full border border-[#15803D] bg-[#ECFDF5] text-[#15803D] px-2.5 text-[11px] font-semibold disabled:opacity-40 hover:bg-[#15803D] hover:text-white dark:bg-[#15803D]/20 dark:text-[#4ADE80] transition-colors"
                            >
                              Reset
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {adminUser?.role === 'owner_admin' && (
          <form
            onSubmit={handleCreateUser}
            className="pt-4 border-t border-[#DCE5DF] dark:border-[#24362B] grid sm:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-semibold mb-1">Staff Name *</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Email *</label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as AppRole)}
                className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2.5 text-xs"
              >
                <option value="clinic_admin">Clinic Admin</option>
                <option value="clinician">Clinician</option>
                <option value="receptionist">Receptionist</option>
                <option value="content_editor">Content Editor</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Password (8+ chars) *</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-xs"
              />
            </div>
            <button
              type="submit"
              className="h-10 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add User</span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
