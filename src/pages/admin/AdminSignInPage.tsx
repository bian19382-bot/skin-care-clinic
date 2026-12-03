import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { adminApi } from '../../services/api';
import { ClinicPhotoFrame } from '../../components/EditorialVisuals';
import { resolveSiteBannerMediaId } from '../../lib/clinic-rules';

export function AdminSignInPage() {
  const { setAdminSession, pushToast, adminToken, adminDark, toggleAdminDark, publicData } = useClinic();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/admin';

  const authPhotoId = resolveSiteBannerMediaId(
    publicData?.clinicSettings,
    'auth_banner_media_id',
    publicData?.clinicSettings?.doctor_portrait_media_id,
  );

  const [setupRequired, setSetupRequired] = useState<boolean | null>(null);
  const [email, setEmail] = useState('klineliv78@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (adminToken) {
      navigate(redirectTo, { replace: true });
      return;
    }
    adminApi
      .getAuthStatus()
      .then((res) => {
        setSetupRequired(res.setupRequired);
        if (res.defaultAdminEmail) setEmail(res.defaultAdminEmail);
      })
      .catch(() => setSetupRequired(false));
  }, [adminToken, navigate, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Please enter your clinic email and password.');
      return;
    }

    if (setupRequired) {
      if (password.length < 8) {
        setErrorMsg('Choose an Owner Admin password of at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = setupRequired
        ? await adminApi.setupOwner(email.trim(), password)
        : await adminApi.login(email.trim(), password);

      setAdminSession(res.token, res.user);
      pushToast(
        'success',
        setupRequired ? 'Owner Admin credentials saved and signed in.' : 'Signed in to Clinic Workspace.',
      );
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={adminDark ? 'dark' : ''}>
      <div className="min-h-screen bg-[#F6FAF7] dark:bg-[#0B120E] text-[#111827] dark:text-[#F1F5F2] flex flex-col justify-between transition-colors">
        <div className="bg-[#C81E1E] text-white px-5 py-2 text-center text-xs font-semibold tracking-wide">
          Dr. Kaynat Skin &amp; Laser Clinic — Authorized Staff &amp; Banner Management Portal
        </div>

        <div className="flex-1 flex items-center justify-center p-5">
          <div className="w-full max-w-[960px] grid lg:grid-cols-12 rounded-[28px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] overflow-hidden shadow-[0_16px_48px_rgba(17,24,39,0.08)]">
            {/* Left Calm Clinic Panel (Desktop only) */}
            <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#F7FAF8] dark:bg-[#080E0B] p-8 border-r border-[#DCE5DF] dark:border-[#24362B]">
              <div>
                <Link to="/" className="font-display text-3xl font-medium text-[#111827] dark:text-[#F1F5F2]">
                  Dr. Kaynat
                </Link>
                <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C81E1E] dark:text-[#F87171]">
                  SKIN &amp; LASER CLINIC
                </div>
              </div>

              <ClinicPhotoFrame
                mediaId={authPhotoId}
                label="Clinic administration portal"
                sublabel="Manage website banners & clinic photos after sign-in"
                aspectClass="aspect-[4/3]"
              />

              <div className="space-y-2 border-y border-[#DCE5DF] dark:border-[#24362B] py-4 text-xs">
                <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#15803D] dark:text-[#4ADE80]">
                  Workspace Modules
                </div>
                <ul className="space-y-1 text-[#4B5563] dark:text-[#9FB3A6]">
                  <li>· Website Banner &amp; Photo Studio (Upload Pic &amp; Pic URL)</li>
                  <li>· Calendar Scheduler (Agenda / Week / Month) &amp; Walk-In Log</li>
                  <li>· Patient CRM, Clinical Notes &amp; Private Attachments</li>
                  <li>· Live Theme Studio, Analytics Charts &amp; Role Access (RBAC)</li>
                </ul>
              </div>

              <div className="text-xs text-[#4B5563] dark:text-[#9FB3A6] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80] shrink-0 mt-0.5" />
                <span>
                  Authorized clinic staff only. Patient records and clinical notes are protected by role-based access controls.
                </span>
              </div>
            </div>

            {/* Right Form */}
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="lg:hidden">
                  <Link to="/" className="font-display text-2xl font-medium">
                    Dr. Kaynat
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={toggleAdminDark}
                  aria-label={adminDark ? 'Switch to light surface' : 'Switch to dark surface'}
                  className="ml-auto h-9 inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-3 text-xs font-semibold text-white hover:bg-[#14532D] transition-colors"
                >
                  {adminDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{adminDark ? 'Light' : 'Dark'}</span>
                </button>
              </div>

              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#15803D] dark:text-[#4ADE80]">
                <Lock className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#F87171]" />
                <span>{setupRequired ? 'First-Run Owner Admin Setup' : 'Clinic Staff Sign-In'}</span>
              </div>

              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium">
                {setupRequired ? 'Claim Owner Admin Access' : 'Sign in to Clinic Workspace'}
              </h1>

              <p className="mt-2 text-sm text-[#4B5563] dark:text-[#9FB3A6]">
                {setupRequired
                  ? 'Set the initial Owner Admin password for this clinic installation. You can also configure ADMIN_PASSCODE in environment secrets.'
                  : 'Enter your authorized clinic credentials to manage appointments, banners, photos, and patient records.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                {errorMsg && (
                  <div className="rounded-[12px] border border-[#C81E1E]/35 bg-[#FEF2F2] dark:bg-[#C81E1E]/15 px-4 py-3 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label htmlFor="admin-email" className="block text-[13px] font-semibold mb-1.5">
                    Clinic Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-12 rounded-[12px] border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-4 text-sm focus:border-[#15803D] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="admin-password" className="block text-[13px] font-semibold">
                      {setupRequired ? 'Create Password (8+ characters)' : 'Password'}
                    </label>
                    {!setupRequired && (
                      <button
                        type="button"
                        onClick={() => setRecoveryOpen(true)}
                        className="text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-12 rounded-[12px] border border-[#DCE5DF] dark:border-[#24362B] bg-transparent pl-4 pr-11 text-sm focus:border-[#15803D] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#15803D] dark:text-[#4ADE80] hover:bg-[#ECFDF5] dark:hover:bg-[#15803D]/25"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {setupRequired && (
                  <div>
                    <label htmlFor="admin-confirm-password" className="block text-[13px] font-semibold mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      id="admin-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-12 rounded-[12px] border border-[#DCE5DF] dark:border-[#24362B] bg-transparent px-4 text-sm focus:border-[#15803D] focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || setupRequired === null}
                  className="w-full h-12 rounded-full bg-[#15803D] text-sm font-semibold text-white hover:bg-[#14532D] transition-colors disabled:opacity-60"
                >
                  {submitting
                    ? 'Authenticating…'
                    : setupRequired
                      ? 'Save Password & Enter Workspace'
                      : 'Sign in'}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#DCE5DF] dark:border-[#24362B] flex items-center justify-between text-xs text-[#4B5563] dark:text-[#9FB3A6]">
                <Link to="/" className="text-[#15803D] dark:text-[#4ADE80] hover:underline font-semibold">
                  ← Return to Public Website
                </Link>
                <span>No public registration</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Password / Access Recovery Modal */}
      {recoveryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="recovery-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080E0B]/45 backdrop-blur-xs p-4"
          onClick={() => setRecoveryOpen(false)}
        >
          <div
            className="w-full max-w-[460px] rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] dark:border-[#24362B] bg-white dark:bg-[#131F18] text-[#111827] dark:text-[#F1F5F2] p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="recovery-title" className="font-display text-2xl font-medium">
                Admin Access Recovery
              </h2>
              <button
                type="button"
                onClick={() => setRecoveryOpen(false)}
                aria-label="Close access recovery"
                className="p-1.5 rounded-full bg-[#15803D] text-white hover:bg-[#14532D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#4B5563] dark:text-[#9FB3A6] leading-relaxed">
              For clinic security, staff passwords are not reset automatically via unverified public forms.
            </p>
            <ul className="text-xs text-[#4B5563] dark:text-[#9FB3A6] space-y-2 list-disc list-inside">
              <li>Staff accounts can be updated by the Owner Admin under Clinic Settings &amp; Access Control.</li>
              <li>Owner Admin recovery can use the server environment secret <code className="font-mono">ADMIN_PASSCODE</code> or the clinic Supabase Auth dashboard.</li>
            </ul>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setRecoveryOpen(false)}
                className="h-10 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white hover:bg-[#14532D]"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
