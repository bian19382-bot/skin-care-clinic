import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Layers,
  MessageCircle,
  MessageSquareQuote,
  Package,
  Palette,
  Plus,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { StatusBadge } from '../../components/ClinicUI';
import { formatPktDateTime, formatWhatsAppLink } from '../../lib/clinic-rules';

type RangeKey = 'today' | '7d' | '30d' | 'all';

export function AdminDashboardPage() {
  const { adminToken, adminUser, pushToast, refreshPublic } = useClinic();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<RangeKey>('7d');
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOverview = useCallback(() => {
    if (!adminToken) return;
    setLoading(true);
    adminApi
      .getOverview(adminToken)
      .then(setData)
      .finally(() => setLoading(false));
  }, [adminToken]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleInquiryStatus = async (id: string, status: string) => {
    if (!adminToken) return;
    try {
      await adminApi.updateInquiryStatus(adminToken, id, status);
      pushToast('success', `Inquiry marked ${status.replace('_', ' ')}.`);
      loadOverview();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update inquiry.');
    }
  };

  const handleQuickConfirmAppt = async (id: string) => {
    if (!adminToken) return;
    setBusyId(id);
    try {
      await adminApi.updateAppointmentStatus(adminToken, id, {
        status: 'confirmed',
        reason: 'Confirmed from Dashboard Command Center.',
      });
      pushToast('success', 'Appointment confirmed.');
      loadOverview();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to confirm appointment.');
    } finally {
      setBusyId(null);
    }
  };

  const handleModerateReview = async (id: string, nextStatus: 'approved' | 'rejected') => {
    if (!adminToken) return;
    setBusyId(id);
    try {
      await adminApi.updateReview(adminToken, id, {
        moderation_status: nextStatus,
        ...(nextStatus === 'approved'
          ? { consent_status: 'granted', approved_at: new Date().toISOString() }
          : { is_featured: false }),
      });
      pushToast('success', nextStatus === 'approved' ? 'Review published.' : 'Review rejected.');
      loadOverview();
      refreshPublic();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to moderate review.');
    } finally {
      setBusyId(null);
    }
  };

  const kpis = data?.kpis || {
    totalRequests: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    newPatients: 0,
    inquiriesNew: 0,
    reviewsPending: 0,
    recordedRevenueTotal: null,
  };

  const counts = data?.moduleCounts || {};
  const clinicStatus = data?.clinicStatus || {};
  const bannerTotal = clinicStatus.bannerSlotsTotal ?? 16;
  const bannerAssigned = clinicStatus.bannersAssignedCount ?? 0;
  const bannerCoveragePct = bannerTotal > 0 ? Math.round((bannerAssigned / bannerTotal) * 100) : 0;

  // Live Date-Range Filter for Appointments Breakdown
  const rangedAppointments = useMemo(() => {
    const list: any[] = data?.allAppointments || [];
    if (range === 'all') return list;
    const now = Date.now();
    const pktToday = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' });
    return list.filter((a) => {
      const targetIso = a.starts_at || a.created_at;
      const ms = new Date(targetIso).getTime();
      if (Number.isNaN(ms)) return false;
      if (range === 'today') {
        const dayStr = new Date(ms).toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' });
        return dayStr === pktToday;
      }
      const days = range === '7d' ? 7 : 30;
      return Math.abs(now - ms) <= days * 86_400_000;
    });
  }, [data, range]);

  const rangedStats = useMemo(() => {
    return {
      total: rangedAppointments.length,
      pending: rangedAppointments.filter((a) => a.status === 'pending').length,
      confirmed: rangedAppointments.filter((a) => a.status === 'confirmed').length,
      completed: rangedAppointments.filter((a) => a.status === 'completed').length,
      cancelled: rangedAppointments.filter((a) => a.status === 'cancelled').length,
    };
  }, [rangedAppointments]);

  const statusBars = [
    { label: 'Pending Confirmation', count: rangedStats.pending, color: '#B45309' },
    { label: 'Confirmed', count: rangedStats.confirmed, color: '#16A34A' },
    { label: 'Completed', count: rangedStats.completed, color: '#15803D' },
    { label: 'Cancelled', count: rangedStats.cancelled, color: '#C81E1E' },
  ];
  const maxBar = Math.max(1, ...statusBars.map((b) => b.count));

  const pendingAppointments = useMemo(
    () => (data?.allAppointments || []).filter((a: any) => a.status === 'pending').slice(0, 6),
    [data],
  );

  const canSeeClinical =
    adminUser && ['owner_admin', 'clinic_admin', 'clinician', 'receptionist'].includes(adminUser.role);
  const canSeeAdminOnly = adminUser && ['owner_admin', 'clinic_admin'].includes(adminUser.role);

  const workspacePillars = [
    {
      pillar: 'Clinical Queue & Schedule',
      modules: [
        {
          title: 'Appointments Scheduler',
          desc: 'Agenda, 7-day week & monthly calendar + walk-in logging',
          stat: `${kpis.totalRequests} ${kpis.totalRequests === 1 ? 'request' : 'requests'} · ${kpis.pending} pending`,
          to: '/admin/appointments',
          icon: Calendar,
        },
        {
          title: 'Doctor & Staff Schedules',
          desc: 'Weekly consultation slots & leave exceptions (PKT)',
          stat: `${counts.bookableStaff ?? 0} of ${counts.staffTotal ?? 1} bookable`,
          to: '/admin/staff',
          icon: UserCheck,
        },
        {
          title: 'Analytics & Revenue',
          desc: 'Request funnel, channel insights & manual PKR ledger',
          stat:
            kpis.recordedRevenueTotal != null
              ? `PKR ${Number(kpis.recordedRevenueTotal).toLocaleString()}`
              : 'Live clinic reports',
          to: '/admin/analytics',
          icon: BarChart3,
        },
      ],
    },
    {
      pillar: 'Patients & Moderation',
      modules: [
        {
          title: 'Patient CRM & EMR',
          desc: 'Digital clinical notes, visit timeline & private attachments',
          stat:
            counts.patientsTotal != null
              ? `${counts.patientsTotal} ${counts.patientsTotal === 1 ? 'patient' : 'patients'}`
              : 'Restricted to clinical roles',
          to: '/admin/patients',
          icon: Users,
        },
        {
          title: 'Reviews Moderation',
          desc: 'Consent-gated approval & featured public reviews',
          stat: `${counts.reviewsApproved ?? 0} approved · ${counts.reviewsPending ?? 0} pending`,
          to: '/admin/reviews',
          icon: MessageSquareQuote,
        },
        {
          title: 'Contact Inquiries',
          desc: 'Public /contact messages & WhatsApp follow-up tracking',
          stat: `${counts.inquiriesTotal ?? 0} total · ${counts.inquiriesNew ?? 0} new`,
          to: '#inquiries-queue',
          icon: MessageCircle,
        },
      ],
    },
    {
      pillar: 'Content & Publishing Studio',
      modules: [
        {
          title: 'Treatments Catalog',
          desc: 'Bilingual EN/UR treatments, FAQs & clinician review gates',
          stat: `${counts.treatmentsPublished ?? 0} / ${counts.treatmentsTotal ?? 0} published`,
          to: '/admin/treatments',
          icon: Stethoscope,
        },
        {
          title: 'Care Packages',
          desc: 'Multi-visit clinical bundles & enquiry-only terms',
          stat: `${counts.packagesPublished ?? 0} / ${counts.packagesTotal ?? 0} published`,
          to: '/admin/packages',
          icon: Package,
        },
        {
          title: 'Journal & Skincare Library',
          desc: 'Clinician-reviewed articles & ingredient education',
          stat: `${counts.journalPublished ?? 0} / ${counts.journalTotal ?? 0} articles live`,
          to: '/admin/journal',
          icon: BookOpen,
        },
      ],
    },
    {
      pillar: 'Brand, Banners & Security',
      modules: [
        {
          title: 'Website Banners & Photo Slots',
          desc: 'Upload Pic or paste Pic URL for every page banner & tour slot',
          stat: `${bannerAssigned} / ${bannerTotal} slots live`,
          to: '/admin/media?tab=banners',
          icon: ImageIcon,
        },
        {
          title: 'Pages & Section Editor',
          desc: 'Toggle homepage sections & customize EN / UR headlines',
          stat: 'Live page builder',
          to: '/admin/content/pages',
          icon: Layers,
        },
        {
          title: 'Theme & Brand Studio',
          desc: 'Color tokens, corner radius, typography & Desktop/Mobile preview',
          stat: 'Medical Red & Green',
          to: '/admin/content/theme',
          icon: Palette,
        },
      ],
    },
  ];

  return (
    <div className="space-y-7">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C81E1E] dark:text-[#F87171]">
            <span aria-hidden="true" className="h-0.5 w-6 bg-[#C81E1E]" />
            <span>Clinic Command Center</span>
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-medium">
            Dr. Kaynat Clinic Workspace
          </h1>
          <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6] max-w-xl">
            Unified control center for appointments, website banners &amp; photos, EMR records, consent moderation, and CMS publishing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/admin/media?tab=banners"
            className="h-9 inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D] whitespace-nowrap shrink-0"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Banners &amp; Photos</span>
          </Link>
          <Link
            to="/admin/appointments"
            className="h-9 inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] px-3.5 text-xs font-semibold text-white hover:bg-[#15803D] whitespace-nowrap shrink-0"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Open Scheduler</span>
          </Link>
          <Link
            to="/admin/treatments/new"
            className="h-9 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] dark:bg-[#15803D]/20 px-3.5 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#15803D] hover:text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Treatment</span>
          </Link>
          <Link
            to="/admin/content/theme"
            className="h-9 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] dark:bg-[#15803D]/20 px-3.5 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#15803D] hover:text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Theme Studio</span>
          </Link>
          <Link
            to="/admin/settings"
            className="h-9 inline-flex items-center gap-1.5 rounded-full border border-[#15803D] bg-[#ECFDF5] dark:bg-[#15803D]/20 px-3.5 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#15803D] hover:text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Settings &amp; RBAC</span>
          </Link>
        </div>
      </div>

      {/* Executive KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {[
          { label: 'Total Requests', value: kpis.totalRequests, to: '/admin/appointments', Icon: Calendar },
          { label: 'Pending Action', value: kpis.pending, to: '/admin/appointments', Icon: Clock },
          { label: 'Confirmed Visits', value: kpis.confirmed, to: '/admin/appointments', Icon: CheckCircle2 },
          { label: 'Registered Patients', value: kpis.newPatients ?? '—', to: '/admin/patients', Icon: Users },
          { label: 'Website Banners', value: `${bannerAssigned}/${bannerTotal}`, to: '/admin/media?tab=banners', Icon: ImageIcon },
          {
            label: kpis.recordedRevenueTotal != null ? 'Recorded Revenue (PKR)' : 'Pending Reviews',
            value:
              kpis.recordedRevenueTotal != null
                ? Number(kpis.recordedRevenueTotal).toLocaleString()
                : kpis.reviewsPending ?? 0,
            to: kpis.recordedRevenueTotal != null ? '/admin/analytics' : '/admin/reviews',
            Icon: kpis.recordedRevenueTotal != null ? BarChart3 : MessageSquareQuote,
          },
        ].map((card) => {
          const Icon = card.Icon;
          const cardInner = (
            <div className="h-full rounded-[20px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-4 hover:border-[#15803D] transition-colors flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#4B5563] dark:text-[#9FB3A6]">
                <span className="truncate">{card.label}</span>
                <Icon className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80] shrink-0" />
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-semibold tabular-nums">
                {loading ? '—' : card.value}
              </div>
            </div>
          );
          return card.to.startsWith('#') ? (
            <a key={card.label} href={card.to}>
              {cardInner}
            </a>
          ) : (
            <Link key={card.label} to={card.to}>
              {cardInner}
            </Link>
          );
        })}
      </div>

      {/* Website Banners & Photos Status Card */}
      {!loading && (
        <section className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C81E1E] dark:text-[#F87171]">
              <ImageIcon className="w-4 h-4" />
              <span>Website Banners &amp; Photos Coverage</span>
            </div>
            <h2 className="font-display text-2xl font-medium">
              {bannerAssigned} of {bannerTotal} website banner &amp; photo slots assigned
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
              Upload clinic photos or paste any image URL for Home Hero, Dr. Kaynat Portrait, Logo, About Tour frames, and every public page header banner directly from the Banner Studio.
            </p>
            <div className="pt-1 max-w-md space-y-1">
              <div className="flex justify-between text-[11px] font-semibold">
                <span>Live Coverage</span>
                <span className="tabular-nums text-[#15803D] dark:text-[#4ADE80]">{bannerCoveragePct}%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#F6FAF7] dark:bg-[#0B120E] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#15803D] transition-all duration-500"
                  style={{ width: `${bannerCoveragePct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/admin/media?tab=banners"
              className="h-11 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-6 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Manage Website Banners &amp; Photos</span>
            </Link>
            <Link
              to="/admin/media"
              className="h-11 inline-flex items-center gap-2 rounded-full border border-[#15803D] bg-[#ECFDF5] dark:bg-[#15803D]/20 px-5 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#15803D] hover:text-white transition-colors"
            >
              <span>Media Library ({counts.mediaTotal ?? 0})</span>
            </Link>
          </div>
        </section>
      )}

      {/* All Workspace Capabilities Matrix */}
      <section className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE5DF] dark:border-[#24362B] pb-4">
          <div>
            <h2 className="font-display text-2xl font-medium">Complete Admin Suite — All Clinic Modules</h2>
            <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
              Every clinic capability organized by workflow with live database counts. Press <kbd className="font-mono px-1 rounded border border-[#DCE5DF] dark:border-[#24362B]">Ctrl+K</kbd> anytime to search or jump.
            </p>
          </div>
          <Link
            to="/admin/settings"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Role: {adminUser?.role.replace('_', ' ')}</span>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {workspacePillars.map((group) => (
            <div key={group.pillar} className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C81E1E] dark:text-[#F87171]">
                {group.pillar}
              </div>
              <div className="divide-y divide-[#DCE5DF] dark:divide-[#24362B] rounded-2xl border border-[#DCE5DF] dark:divide-[#24362B] overflow-hidden">
                {group.modules.map((mod) => {
                  const Icon = mod.icon;
                  const row = (
                    <div className="p-3.5 flex items-center justify-between gap-3 bg-[#F6FAF7]/60 dark:bg-[#0B120E]/40 hover:bg-[#ECFDF5] dark:hover:bg-[#15803D]/25 transition-colors">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-xl bg-white dark:bg-[#131F18] border border-[#DCE5DF] dark:border-[#24362B] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{mod.title}</div>
                          <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6] truncate">{mod.desc}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-right">
                        <span className="hidden sm:inline text-xs font-medium tabular-nums text-[#15803D] dark:text-[#4ADE80]">
                          {loading ? '…' : mod.stat}
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
                      </div>
                    </div>
                  );
                  return mod.to.startsWith('#') ? (
                    <a key={mod.title} href={mod.to} className="block">
                      {row}
                    </a>
                  ) : (
                    <Link key={mod.title} to={mod.to} className="block">
                      {row}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Clinic Operational Readiness Bar */}
      {!loading && (
        <div className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-2xl font-medium">Clinic Publishing &amp; Scheduling Readiness</h2>
            <span className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
              Live configuration status
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            <Link
              to="/admin/staff/staff-dr-kaynat"
              className="rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-4 hover:border-[#15803D]"
            >
              <div className="font-semibold flex items-center justify-between">
                <span>1. Weekly Schedule</span>
                <span className={`text-xs font-semibold ${clinicStatus.scheduleConfigured ? 'text-[#16A34A] dark:text-[#4ADE80]' : 'text-[#B45309] dark:text-[#FCD34D]'}`}>
                  {clinicStatus.scheduleConfigured ? 'Configured' : 'Setup Needed'}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                Consultation hours &amp; PKT slot length for Dr. Kaynat Imtiaz.
              </p>
            </Link>
            <Link
              to="/admin/settings"
              className="rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-4 hover:border-[#15803D]"
            >
              <div className="font-semibold flex items-center justify-between">
                <span>2. Opening Hours</span>
                <span className={`text-xs font-semibold ${clinicStatus.openingHoursConfigured ? 'text-[#16A34A] dark:text-[#4ADE80]' : 'text-[#4B5563] dark:text-[#9FB3A6]'}`}>
                  {clinicStatus.openingHoursConfigured ? 'Published' : 'Contact Clinic'}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                Public Contact page hours &amp; booking rules.
              </p>
            </Link>
            <Link
              to="/admin/treatments"
              className="rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-4 hover:border-[#15803D]"
            >
              <div className="font-semibold flex items-center justify-between">
                <span>3. Published Services</span>
                <span className="text-xs font-semibold tabular-nums text-[#15803D] dark:text-[#4ADE80]">
                  {counts.treatmentsPublished ?? 0} live
                </span>
              </div>
              <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                Clinician-reviewed treatments &amp; optional pricing.
              </p>
            </Link>
            <Link
              to="/admin/media?tab=banners"
              className="rounded-xl border border-[#DCE5DF] dark:border-[#24362B] p-4 hover:border-[#15803D]"
            >
              <div className="font-semibold flex items-center justify-between">
                <span>4. Clinic Banners &amp; Media</span>
                <span className="text-xs font-semibold tabular-nums text-[#15803D] dark:text-[#4ADE80]">
                  {bannerAssigned}/{bannerTotal} slots
                </span>
              </div>
              <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                {counts.mediaTotal ?? 0} assets · {clinicStatus.galleryCount ?? 0} results cases live.
              </p>
            </Link>
          </div>
        </div>
      )}

      {/* Interactive Status Breakdown + Pending Appointment Queue */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-medium">Appointment Status Breakdown</h2>
              <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                Live filtered count: <strong className="tabular-nums">{rangedStats.total}</strong> requests in window
              </p>
            </div>
            <div className="flex rounded-lg border border-[#DCE5DF] dark:border-[#24362B] p-0.5 text-xs gap-0.5">
              {(['today', '7d', '30d', 'all'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    range === r
                      ? 'bg-[#15803D] text-white'
                      : 'text-[#15803D] dark:text-[#4ADE80] hover:bg-[#ECFDF5] dark:hover:bg-[#15803D]/20'
                  }`}
                >
                  {r === 'today' ? 'Today' : r === '7d' ? '7 days' : r === '30d' ? '30 days' : 'All'}
                </button>
              ))}
            </div>
          </div>

          {rangedStats.total === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-center text-sm text-[#4B5563] dark:text-[#9FB3A6]">
              <p>No appointment requests recorded in this time window.</p>
              <Link
                to="/admin/appointments"
                className="mt-3 inline-flex h-8 items-center rounded-full bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#14532D]"
              >
                Open Appointment Scheduler →
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {statusBars.map((bar) => (
                <div key={bar.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{bar.label}</span>
                    <span className="tabular-nums">{bar.count}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F6FAF7] dark:bg-[#0B120E] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.round((bar.count / maxBar) * 100)}%`,
                        backgroundColor: bar.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Appointments Action Queue */}
        <div className="lg:col-span-6 rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-medium">Pending Requests Triage</h2>
              <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                Confirm requests or reach patients directly via WhatsApp.
              </p>
            </div>
            <Link
              to="/admin/appointments"
              className="inline-flex h-8 items-center rounded-full bg-[#15803D] px-3 text-xs font-semibold text-white hover:bg-[#14532D] whitespace-nowrap"
            >
              View full calendar
            </Link>
          </div>

          {!canSeeClinical ? (
            <p className="mt-8 text-sm text-[#4B5563] dark:text-[#9FB3A6] text-center">
              Appointment details are restricted to clinical and reception roles.
            </p>
          ) : pendingAppointments.length === 0 ? (
            <div className="mt-8 text-center text-sm text-[#4B5563] dark:text-[#9FB3A6] py-4">
              No pending requests waiting for confirmation right now.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#DCE5DF] dark:divide-[#24362B]">
              {pendingAppointments.map((appt: any) => (
                <div key={appt.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span className="truncate">{appt.patientName}</span>
                      <span className="font-mono text-[11px] text-[#4B5563] dark:text-[#9FB3A6]">
                        {appt.public_reference}
                      </span>
                    </div>
                    <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6] truncate">
                      {appt.treatmentTitle} · {formatPktDateTime(appt.starts_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === appt.id}
                      onClick={() => handleQuickConfirmAppt(appt.id)}
                      className="h-8 inline-flex items-center gap-1 rounded-full bg-[#15803D] px-3 text-xs font-semibold text-white hover:bg-[#14532D] disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Confirm</span>
                    </button>
                    {appt.patientPhone && (
                      <a
                        href={formatWhatsAppLink(
                          appt.patientPhone,
                          `Assalam-o-Alaikum ${appt.patientName}, regarding your request (${appt.public_reference}) at Dr. Kaynat Skin & Laser Clinic.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`WhatsApp ${appt.patientName}`}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-[#16A34A] text-white hover:bg-[#15803D]"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <Link
                      to={`/admin/appointments/${appt.id}`}
                      className="h-8 inline-flex items-center rounded-full border border-[#15803D] bg-[#ECFDF5] dark:bg-[#15803D]/20 px-3 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#15803D] hover:text-white transition-colors"
                    >
                      Open
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Contact Inquiries & Pending Reviews Moderation */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div
          id="inquiries-queue"
          className="lg:col-span-7 rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-medium">Recent Contact Inquiries</h2>
              <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                Messages submitted via /contact. Update status or reply on WhatsApp.
              </p>
            </div>
          </div>
          {!data?.recentInquiries || data.recentInquiries.length === 0 ? (
            <p className="mt-6 text-sm text-[#4B5563] dark:text-[#9FB3A6] text-center py-4">
              No contact inquiries submitted yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#DCE5DF] dark:divide-[#24362B]">
              {data.recentInquiries.map((inq: any) => (
                <div
                  key={inq.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <span>{inq.full_name}</span>
                      <span className="text-xs font-normal text-[#4B5563] dark:text-[#9FB3A6]">
                        {inq.phone}
                      </span>
                      {inq.subject && (
                        <span className="text-xs font-medium text-[#15803D] dark:text-[#4ADE80]">
                          · {inq.subject}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9FB3A6] line-clamp-2">
                      {inq.message}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {inq.phone && (
                      <a
                        href={formatWhatsAppLink(
                          inq.phone,
                          `Assalam-o-Alaikum ${inq.full_name}, thank you for contacting Dr. Kaynat Skin & Laser Clinic.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Reply on WhatsApp to ${inq.full_name}`}
                        className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-[#16A34A] text-white hover:bg-[#15803D]"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    )}
                    <select
                      aria-label={`Status for inquiry from ${inq.full_name}`}
                      value={inq.status}
                      onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                      className="h-9 rounded-lg border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] px-2.5 text-xs font-semibold capitalize"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In Progress</option>
                      <option value="closed">Closed</option>
                      <option value="spam">Spam</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Reviews Moderation Queue */}
        <div className="lg:col-span-5 rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-medium">Pending Reviews</h2>
              <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                Approve with consent before public display.
              </p>
            </div>
            <Link
              to="/admin/reviews"
              className="inline-flex h-8 items-center rounded-full bg-[#15803D] px-3 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              Moderation queue
            </Link>
          </div>
          {!canSeeAdminOnly ? (
            <p className="mt-6 text-sm text-[#4B5563] dark:text-[#9FB3A6] text-center py-4">
              Review moderation is restricted to Owner/Clinic Admin.
            </p>
          ) : !data?.pendingReviews || data.pendingReviews.length === 0 ? (
            <p className="mt-6 text-sm text-[#4B5563] dark:text-[#9FB3A6] text-center py-4">
              No pending patient reviews in moderation queue.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#DCE5DF] dark:divide-[#24362B]">
              {data.pendingReviews.map((rev: any) => (
                <div key={rev.id} className="py-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold">{rev.display_name || 'Patient'}</span>
                    <StatusBadge status={rev.moderation_status} />
                  </div>
                  <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6] line-clamp-2">
                    &ldquo;{rev.review_text}&rdquo;
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busyId === rev.id}
                      onClick={() => handleModerateReview(rev.id, 'approved')}
                      className="h-7 inline-flex items-center gap-1 rounded-full bg-[#15803D] px-3 text-[11px] font-semibold text-white hover:bg-[#14532D]"
                    >
                      <Check className="w-3 h-3" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === rev.id}
                      onClick={() => handleModerateReview(rev.id, 'rejected')}
                      className="h-7 inline-flex items-center gap-1 rounded-full border border-[#15803D] bg-[#ECFDF5] dark:bg-[#15803D]/20 text-[#15803D] dark:text-[#4ADE80] px-3 text-[11px] font-semibold hover:bg-[#15803D] hover:text-white transition-colors"
                    >
                      <X className="w-3 h-3" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Live Admin Audit Activity Feed (Owner/Clinic Admin) */}
      {canSeeAdminOnly && (
        <section className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#C81E1E] dark:text-[#F87171]" />
              <div>
                <h2 className="font-display text-2xl font-medium">Live Admin Audit Activity</h2>
                <p className="text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                  Real-time log of uploaded photos, URL links, banner slot assignments, bookings, and staff actions.
                </p>
              </div>
            </div>
            <Link
              to="/admin/settings"
              className="inline-flex h-8 items-center rounded-full bg-[#15803D] px-3.5 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              RBAC &amp; Access
            </Link>
          </div>
          {!data?.recentAuditLogs || data.recentAuditLogs.length === 0 ? (
            <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6] py-3">
              No administrative changes recorded yet. Actions like uploading banners or updating bookings appear here automatically.
            </p>
          ) : (
            <div className="divide-y divide-[#DCE5DF] dark:divide-[#24362B]">
              {data.recentAuditLogs.slice(0, 6).map((log: any) => (
                <div key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="min-w-0 flex items-center gap-2.5">
                    <span className="rounded-full bg-[#ECFDF5] dark:bg-[#15803D]/25 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#15803D] dark:text-[#4ADE80] shrink-0">
                      {log.action}
                    </span>
                    <span className="font-medium truncate">{log.summary || log.entity_table}</span>
                  </div>
                  <div className="text-[#4B5563] dark:text-[#9FB3A6] shrink-0 tabular-nums">
                    {log.actor_label || 'Staff'} · {formatPktDateTime(log.created_at)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Recent Activity Timeline */}
      {canSeeClinical && data?.recentAppointments?.length > 0 && (
        <div className="rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-6">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="font-display text-2xl font-medium">Latest Appointment Activity</h2>
            <Link
              to="/admin/appointments"
              className="inline-flex h-8 items-center rounded-full bg-[#15803D] px-3.5 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              Manage all
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {data.recentAppointments.slice(0, 4).map((appt: any) => (
              <Link
                key={appt.id}
                to={`/admin/appointments/${appt.id}`}
                className="rounded-2xl border border-[#DCE5DF] dark:border-[#24362B] p-4 hover:border-[#15803D] transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#4B5563] dark:text-[#9FB3A6]">
                    {appt.public_reference}
                  </span>
                  <StatusBadge status={appt.status} />
                </div>
                <div className="text-sm font-semibold truncate">{appt.patientName}</div>
                <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6] truncate">
                  {appt.treatmentTitle}
                </div>
                <div className="text-[11px] tabular-nums text-[#15803D] dark:text-[#4ADE80]">
                  {formatPktDateTime(appt.starts_at)}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
