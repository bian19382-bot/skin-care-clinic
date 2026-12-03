import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, Edit, Plus, UserCheck } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import type { StaffMember } from '../../types/clinic';

export function StaffRosterPage() {
  const { adminToken, pushToast, refreshPublic } = useClinic();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [fullName, setFullName] = useState('');
  const [publicTitle, setPublicTitle] = useState('');

  const load = useCallback(() => {
    if (!adminToken) return;
    adminApi.getStaff(adminToken).then((res) => {
      setStaff(res.staff || []);
      setSchedules(res.weeklySchedules || []);
    });
  }, [adminToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !fullName.trim()) return;
    try {
      await adminApi.createStaff(adminToken, {
        full_name: fullName.trim(),
        public_title: publicTitle.trim() || null,
        is_bookable: false,
      });
      pushToast('success', 'Staff profile added. Configure schedule before enabling booking.');
      setShowAdd(false);
      setFullName('');
      setPublicTitle('');
      load();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to add staff.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">Doctor &amp; Staff Roster</h1>
          <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6]">
            Manage active clinicians, verified public descriptions, and bookable schedules.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Staff Member</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 grid sm:grid-cols-3 gap-4 items-end"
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
            <label className="block text-xs font-semibold mb-1">Verified Role / Title</label>
            <input
              type="text"
              value={publicTitle}
              onChange={(e) => setPublicTitle(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            Save Staff Profile
          </button>
        </form>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {staff.map((member) => {
          const memberScheduleCount = schedules.filter(
            (w) => w.staff_member_id === member.id && w.is_available,
          ).length;
          return (
            <div
              key={member.id}
              className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] border-t-4 border-t-[#C81E1E] bg-white dark:bg-[#131F18] p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-[#ECFDF5] dark:bg-[#15803D]/30 text-[#15803D] dark:text-[#4ADE80] flex items-center justify-center">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-medium">{member.full_name}</h2>
                    <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                      {member.public_title || 'Clinic Staff'}
                      {member.experience_years != null ? ` · ${member.experience_years} years` : ''}
                    </div>
                  </div>
                </div>
                <span className="rounded-full border border-[#DCE5DF] dark:border-[#24362B] px-3 py-1 text-xs font-semibold">
                  {member.is_bookable ? 'Bookable' : 'Non-bookable'}
                </span>
              </div>

              <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6] flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
                <span>
                  {memberScheduleCount > 0
                    ? `${memberScheduleCount} weekly consultation windows configured`
                    : 'No weekly hours configured yet'}
                </span>
              </div>

              <div className="pt-2 border-t border-[#DCE5DF] dark:border-[#24362B] flex gap-3">
                <Link
                  to={`/admin/staff/${member.id}`}
                  className="h-10 inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit Profile &amp; Schedule</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
