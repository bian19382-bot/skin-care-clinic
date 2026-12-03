import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Command,
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Moon,
  Package,
  Palette,
  Search,
  Settings,
  ShieldAlert,
  Stethoscope,
  Sun,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { adminApi } from '../services/api';
import { getDisplayInitials } from '../lib/clinic-rules';
import { PageTransition } from './motion/MotionPrimitives';
import { motionTokens } from './motion/motionTokens';
import type { AppRole } from '../types/clinic';

interface QuickJumpItem {
  id: string;
  group: string;
  label: string;
  sublabel?: string;
  to: string;
}

export function AdminLayout() {
  const { adminToken, adminUser, setAdminSession, adminDark, toggleAdminDark, publicData } =
    useClinic();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [queueCounts, setQueueCounts] = useState<{
    pendingAppointments: number;
    pendingReviews: number;
    newInquiries: number;
  }>({ pendingAppointments: 0, pendingReviews: 0, newInquiries: 0 });
  const [searchResults, setSearchResults] = useState<{
    appointments: any[];
    patients: any[];
    treatments: any[];
  }>({ appointments: [], patients: [], treatments: [] });

  const location = useLocation();
  const navigate = useNavigate();

  const logoAsset = publicData?.clinicSettings?.logo_media_id
    ? publicData?.publicMedia.find((m) => m.id === publicData.clinicSettings.logo_media_id)
    : null;

  // Fetch live sidebar queue counters when signed in or route changes
  useEffect(() => {
    if (!adminToken) return;
    let cancelled = false;
    adminApi
      .getOverview(adminToken)
      .then((res) => {
        if (cancelled) return;
        setQueueCounts({
          pendingAppointments: Number(res?.kpis?.pending || 0),
          pendingReviews: Number(res?.kpis?.reviewsPending || 0),
          newInquiries: Number(res?.kpis?.inquiriesNew || 0),
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [adminToken, location.pathname]);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Load workspace entities lazily when Command Palette opens
  useEffect(() => {
    if (!paletteOpen || !adminToken) return;
    let cancelled = false;
    const canSeeClinical =
      adminUser && ['owner_admin', 'clinic_admin', 'clinician', 'receptionist'].includes(adminUser.role);
    Promise.all([
      canSeeClinical ? adminApi.getAppointments(adminToken).catch(() => ({ appointments: [] })) : Promise.resolve({ appointments: [] }),
      canSeeClinical ? adminApi.getPatients(adminToken).catch(() => ({ patients: [] })) : Promise.resolve({ patients: [] }),
      adminApi.getTreatments(adminToken).catch(() => ({ treatments: [] })),
    ]).then(([apptsRes, patientsRes, treatRes]) => {
      if (cancelled) return;
      setSearchResults({
        appointments: apptsRes.appointments || [],
        patients: patientsRes.patients || [],
        treatments: treatRes.treatments || [],
      });
    });
    return () => {
      cancelled = true;
    };
  }, [paletteOpen, adminToken, adminUser]);

  const moduleCommands: QuickJumpItem[] = useMemo(
    () => [
      { id: 'mod-dash', group: 'Workspace Modules', label: 'Dashboard Command Center', sublabel: 'Live KPIs, pending triage & capabilities', to: '/admin' },
      { id: 'mod-appts', group: 'Workspace Modules', label: 'Appointments Calendar & Queue', sublabel: 'Agenda, Week, Month planner & walk-in log', to: '/admin/appointments' },
      { id: 'mod-patients', group: 'Workspace Modules', label: 'Patient CRM & EMR Directory', sublabel: 'Digital notes, visits & attachments', to: '/admin/patients' },
      { id: 'mod-treatments', group: 'Workspace Modules', label: 'Treatments & Services CMS', sublabel: 'Clinical review & pricing visibility', to: '/admin/treatments' },
      { id: 'mod-new-treat', group: 'Quick Actions', label: 'Add New Treatment', sublabel: 'Create treatment detail & FAQs', to: '/admin/treatments/new' },
      { id: 'mod-packages', group: 'Workspace Modules', label: 'Care Packages Manager', sublabel: 'Multi-visit bundles & terms', to: '/admin/packages' },
      { id: 'mod-pages', group: 'Workspace Modules', label: 'Pages & Section Customizer', sublabel: 'Bilingual EN / UR section toggles', to: '/admin/content/pages' },
      { id: 'mod-theme', group: 'Workspace Modules', label: 'Theme & Brand Studio', sublabel: 'Medical colors, radius, fonts & live preview', to: '/admin/content/theme' },
      { id: 'mod-media', group: 'Workspace Modules', label: 'Media Library & Before/After Gallery', sublabel: 'Consent-gated clinic photography', to: '/admin/media' },
      { id: 'mod-journal', group: 'Workspace Modules', label: 'Journal & Skincare Education', sublabel: 'Articles & ingredient library', to: '/admin/journal' },
      { id: 'mod-reviews', group: 'Workspace Modules', label: 'Reviews & Testimonials Moderation', sublabel: 'Consent & approval workflow', to: '/admin/reviews' },
      { id: 'mod-analytics', group: 'Workspace Modules', label: 'Analytics & Revenue Reports', sublabel: 'Trends, channels & manual PKR ledger', to: '/admin/analytics' },
      { id: 'mod-staff', group: 'Workspace Modules', label: 'Doctor & Staff Roster', sublabel: 'Weekly slots & schedule exceptions', to: '/admin/staff' },
      { id: 'mod-settings', group: 'Workspace Modules', label: 'Clinic Settings & RBAC Access', sublabel: 'Hours, booking rules & staff roles', to: '/admin/settings' },
    ],
    [],
  );

  const filteredPalette = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    const items: QuickJumpItem[] = [...moduleCommands];

    for (const p of searchResults.patients.slice(0, 40)) {
      items.push({
        id: `pt-${p.id}`,
        group: 'Patients',
        label: p.full_name,
        sublabel: `${p.patient_code} · ${p.phone}`,
        to: `/admin/patients/${p.id}`,
      });
    }
    for (const a of searchResults.appointments.slice(0, 40)) {
      items.push({
        id: `appt-${a.id}`,
        group: 'Appointments',
        label: `${a.public_reference} — ${a.patient?.full_name || 'Patient'}`,
        sublabel: `${a.treatment?.title || 'Consultation'} · ${a.status}`,
        to: `/admin/appointments/${a.id}`,
      });
    }
    for (const t of searchResults.treatments.slice(0, 30)) {
      items.push({
        id: `tr-${t.id}`,
        group: 'Treatments',
        label: t.title,
        sublabel: t.is_published ? 'Published' : t.clinical_review_status,
        to: `/admin/treatments/${t.id}/edit`,
      });
    }

    if (!q) return items.slice(0, 14);
    return items
      .filter((i) => `${i.label} ${i.sublabel || ''} ${i.group}`.toLowerCase().includes(q))
      .slice(0, 16);
  }, [paletteQuery, moduleCommands, searchResults]);

  if (!adminToken) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  const navGroups: Array<{
    label: string;
    items: Array<{
      to: string;
      label: string;
      icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
      end?: boolean;
      badge?: number;
    }>;
  }> = [
    {
      label: 'Overview',
      items: [
        {
          to: '/admin',
          label: 'Dashboard',
          icon: LayoutDashboard,
          end: true,
          badge: queueCounts.newInquiries > 0 ? queueCounts.newInquiries : undefined,
        },
      ],
    },
    {
      label: 'Appointments',
      items: [
        {
          to: '/admin/appointments',
          label: 'Calendar & Queue',
          icon: Calendar,
          badge: queueCounts.pendingAppointments > 0 ? queueCounts.pendingAppointments : undefined,
        },
      ],
    },
    {
      label: 'Clinic Content',
      items: [
        { to: '/admin/treatments', label: 'Treatments', icon: Stethoscope },
        { to: '/admin/packages', label: 'Packages', icon: Package },
        { to: '/admin/content/pages', label: 'Pages & Sections', icon: Layers },
        { to: '/admin/content/theme', label: 'Theme & Brand', icon: Palette },
        { to: '/admin/media', label: 'Media & Banners', icon: ImageIcon },
        { to: '/admin/journal', label: 'Blog & Education', icon: BookOpen },
      ],
    },
    {
      label: 'Patients & Reviews',
      items: [
        { to: '/admin/patients', label: 'Patient CRM', icon: Users },
        {
          to: '/admin/reviews',
          label: 'Reviews Moderation',
          icon: MessageSquareQuote,
          badge: queueCounts.pendingReviews > 0 ? queueCounts.pendingReviews : undefined,
        },
      ],
    },
    {
      label: 'Operations',
      items: [
        { to: '/admin/analytics', label: 'Analytics Reports', icon: BarChart3 },
        { to: '/admin/staff', label: 'Doctor & Staff', icon: UserCheck },
        { to: '/admin/settings', label: 'Clinic Settings', icon: Settings },
      ],
    },
  ];

  const handleLogout = () => {
    setAdminSession(null, null);
    navigate('/admin/login');
  };

  const renderNavContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-[#0F3D24] dark:bg-[#080E0B] text-white border-t-4 border-t-[#C81E1E]">
      <div>
        <div className="flex h-[68px] items-center justify-between px-4 border-b border-white/12">
          <Link to="/admin" className="flex items-center gap-2.5 overflow-hidden">
            {logoAsset?.data_url ? (
              <img
                src={logoAsset.data_url}
                alt="Clinic logo"
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded-xl object-cover bg-white"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-xs">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <rect x="10" y="4" width="4" height="16" rx="1" fill="#C81E1E" />
                  <rect x="4" y="10" width="16" height="4" rx="1" fill="#C81E1E" />
                </svg>
              </div>
            )}
            {(!collapsed || isMobile) && (
              <div className="truncate">
                <div className="font-display text-lg font-medium leading-none">Dr. Kaynat</div>
                <div className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-[#FCA5A5]">
                  Clinic Workspace
                </div>
              </div>
            )}
          </Link>
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close admin menu"
              className="rounded-lg p-2 bg-[#15803D] text-white hover:bg-[#16A34A]"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex rounded-lg p-1.5 bg-[#15803D] text-white hover:bg-[#16A34A]"
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          )}
        </div>

        <nav className="p-3 space-y-5 overflow-y-auto max-h-[calc(100vh-160px)]">
          {navGroups.map((group) => (
            <div key={group.label}>
              {(!collapsed || isMobile) && (
                <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/60">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => isMobile && setMobileOpen(false)}
                      className={({ isActive }) =>
                        `relative flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#C81E1E] text-white shadow-xs'
                            : 'text-white/85 hover:bg-[#15803D]/60 hover:text-white'
                        }`
                      }
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                        {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                      </span>
                      {(!collapsed || isMobile) && item.badge !== undefined && (
                        <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-mono font-semibold tabular-nums text-[#C81E1E]">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="p-3 border-t border-white/12 space-y-1.5">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl bg-[#15803D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#16A34A] transition-colors"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>View Public Site</span>}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 rounded-xl bg-[#15803D]/80 px-3 py-2 text-xs font-semibold text-white hover:bg-[#16A34A] transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className={adminDark ? 'dark' : ''}>
      <div className="min-h-screen flex bg-[#F6FAF7] dark:bg-[#0B120E] text-[#111827] dark:text-[#F1F5F2] transition-colors">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:block shrink-0 transition-all duration-200 ${
            collapsed ? 'w-[80px]' : 'w-[256px]'
          }`}
        >
          <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex bg-black/50"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-[272px] h-full" onClick={(e) => e.stopPropagation()}>
              {renderNavContent(true)}
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Medical Red Clinic Admin Ribbon Bar */}
          <div className="bg-[#C81E1E] text-white px-4 sm:px-7 py-1.5 text-[11px] font-semibold tracking-wide flex flex-wrap items-center justify-between gap-2">
            <span>Dr. Kaynat Skin &amp; Laser Clinic — Administrative Command &amp; Banner Studio</span>
            <Link
              to="/admin/media?tab=banners"
              className="inline-flex items-center gap-1 rounded-full bg-[#15803D] px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-[#14532D] transition-colors"
            >
              <ImageIcon className="w-3 h-3" />
              <span>Website Banners &amp; Photos</span>
            </Link>
          </div>

          <header className="sticky top-0 z-30 h-[68px] border-b-2 border-[#C81E1E]/35 bg-white/95 dark:bg-[#131F18]/95 backdrop-blur-md px-4 sm:px-7 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open admin navigation"
                className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-xl bg-[#15803D] text-white hover:bg-[#14532D]"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 text-xs text-[#4B5563] dark:text-[#9FB3A6] truncate">
                <FolderKanban className="w-4 h-4 text-[#C81E1E] dark:text-[#F87171] shrink-0" />
                <span className="font-semibold text-[#111827] dark:text-[#F1F5F2] truncate">
                  {location.pathname === '/admin'
                    ? 'Dashboard Overview'
                    : location.pathname.replace('/admin/', '').replace(/\//g, ' / ')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Open workspace command search"
                className="h-10 inline-flex items-center gap-2 rounded-xl border border-[#15803D] bg-[#ECFDF5] dark:bg-[#15803D]/25 px-3 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#15803D] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Jump to module, patient, or booking…</span>
                <span className="md:hidden">Search</span>
                <kbd className="hidden xl:inline-flex items-center gap-0.5 rounded border border-current/30 px-1.5 py-0.5 font-mono text-[10px]">
                  <Command className="w-2.5 h-2.5" />K
                </kbd>
              </button>

              <button
                type="button"
                onClick={toggleAdminDark}
                aria-label={adminDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="h-10 inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-3 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors shrink-0"
              >
                {adminDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span className="hidden sm:inline">{adminDark ? 'Light' : 'Dark'}</span>
              </button>

              {adminUser && (
                <div className="flex items-center gap-2.5 rounded-xl border border-[#DCE5DF] dark:border-[#24362B] px-3 py-1.5 shrink-0">
                  <div className="h-7 w-7 rounded-full bg-[#15803D] text-white text-xs font-semibold flex items-center justify-center">
                    {getDisplayInitials(adminUser.full_name)}
                  </div>
                  <div className="hidden sm:block leading-tight">
                    <div className="text-xs font-semibold">{adminUser.full_name}</div>
                    <div className="text-[11px] text-[#4B5563] dark:text-[#9FB3A6] capitalize">
                      {adminUser.role.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-7 max-w-[1400px] w-full mx-auto">
            <PageTransition routeKey={location.pathname} variant="admin">
              <Outlet />
            </PageTransition>
          </main>
        </div>

        {/* Workspace Quick-Jump Command Palette */}
        <AnimatePresence>
          {paletteOpen && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Workspace command search"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-xs pt-20 p-4"
              onClick={() => setPaletteOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.98, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 6 }}
                transition={{ duration: 0.2, ease: motionTokens.easeLuxury }}
                className="w-full max-w-[600px] rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] text-[#111827] dark:text-[#F1F5F2] shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-3 px-4 h-14 border-b border-[#DCE5DF] dark:border-[#24362B]">
                  <Search className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80] shrink-0" />
                  <input
                    type="text"
                    autoFocus
                    value={paletteQuery}
                    onChange={(e) => setPaletteQuery(e.target.value)}
                    placeholder="Search modules, patients, treatments, or booking references..."
                    aria-label="Search workspace"
                    className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-[#4B5563] dark:placeholder:text-[#9FB3A6]"
                  />
                  <button
                    type="button"
                    onClick={() => setPaletteOpen(false)}
                    aria-label="Close search"
                    className="p-1.5 rounded-lg bg-[#15803D] text-white hover:bg-[#14532D]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="max-h-[420px] overflow-y-auto divide-y divide-[#DCE5DF]/70 dark:divide-[#24362B]/70">
                  {filteredPalette.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[#4B5563] dark:text-[#9FB3A6]">
                      No matching modules, patients, or bookings found.
                    </div>
                  ) : (
                    filteredPalette.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setPaletteOpen(false);
                          setPaletteQuery('');
                          navigate(item.to);
                        }}
                        className="w-full px-5 py-3 text-left flex items-center justify-between gap-4 hover:bg-[#ECFDF5] dark:hover:bg-[#15803D]/25 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{item.label}</div>
                          {item.sublabel && (
                            <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6] truncate">
                              {item.sublabel}
                            </div>
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-[#15803D] dark:text-[#4ADE80] shrink-0">
                          {item.group}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function AdminRoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: AppRole[];
  children: React.ReactNode;
}) {
  const { adminUser } = useClinic();
  if (!adminUser) return null;
  if (!allowedRoles.includes(adminUser.role)) {
    return (
      <div className="rounded-[24px] border border-[#DCE5DF] dark:border-[#24362B] bg-white dark:bg-[#131F18] p-8 text-center max-w-lg mx-auto mt-8">
        <ShieldAlert className="w-8 h-8 mx-auto text-[#C81E1E] dark:text-[#F87171] mb-3" />
        <h2 className="font-display text-2xl font-medium">Access Restricted</h2>
        <p className="mt-2 text-sm text-[#4B5563] dark:text-[#9FB3A6]">
          Your current clinic role ({adminUser.role.replace('_', ' ')}) does not have permission to view this section.
        </p>
      </div>
    );
  }
  return <>{children}</>;
}
