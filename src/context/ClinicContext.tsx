import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { translations } from '../locales/translations';
import { adminApi, publicApi, type PublicBootstrapResponse } from '../services/api';
import type { ContentLocale, UserProfile } from '../types/clinic';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error';
  message: string;
}

interface ClinicContextValue {
  locale: ContentLocale;
  setLocale: (loc: ContentLocale) => void;
  t: (typeof translations)['en'];
  publicData: PublicBootstrapResponse | null;
  loadingPublic: boolean;
  publicError: string | null;
  refreshPublic: () => Promise<void>;
  adminToken: string | null;
  adminUser: UserProfile | null;
  setAdminSession: (token: string | null, user: UserProfile | null) => void;
  adminDark: boolean;
  toggleAdminDark: () => void;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

export function ClinicProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<ContentLocale>('en');
  const [publicData, setPublicData] = useState<PublicBootstrapResponse | null>(null);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [publicError, setPublicError] = useState<string | null>(null);

  // Admin Bearer token lives strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<UserProfile | null>(null);
  const [adminDark, setAdminDark] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-1), { id, type, message }]);
    const timeout = type === 'error' ? 6000 : type === 'info' ? 4000 : 3500;
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, timeout);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const refreshPublic = useCallback(async () => {
    setLoadingPublic(true);
    setPublicError(null);
    try {
      const data = await publicApi.getBootstrap();
      setPublicData(data);
    } catch (err) {
      setPublicError(err instanceof Error ? err.message : 'Unable to load clinic content.');
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    refreshPublic();
  }, [refreshPublic]);

  useEffect(() => {
    const theme = publicData?.themeSettings;
    if (!theme || !theme.is_published) return;
    const root = document.documentElement;
    root.style.setProperty('--clinic-ivory', theme.tokens.clinicIvory || '#FFFFFF');
    root.style.setProperty('--clinic-sage', theme.tokens.clinicSage || '#15803D');
    root.style.setProperty('--clinic-champagne', theme.tokens.clinicChampagne || '#C81E1E');
    root.style.setProperty('--clinic-ink', theme.tokens.clinicInk || '#111827');
    root.style.setProperty('--clinic-muted', theme.tokens.clinicMuted || '#4B5563');
    root.style.setProperty('--clinic-border', theme.tokens.clinicBorder || '#DCE5DF');
    root.style.setProperty('--clinic-radius-card', `${theme.tokens.cardRadiusPx || 24}px`);
    if (theme.active_font_pair === 'playfair-dm-sans') {
      root.style.setProperty('--clinic-font-display', '"Playfair Display", Georgia, serif');
      root.style.setProperty('--clinic-font-sans', '"DM Sans", "Noto Sans Arabic", system-ui, sans-serif');
    } else {
      root.style.setProperty('--clinic-font-display', '"Cormorant Garamond", Georgia, serif');
      root.style.setProperty('--clinic-font-sans', '"Plus Jakarta Sans", "Noto Sans Arabic", system-ui, sans-serif');
    }
  }, [publicData?.themeSettings]);

  const setLocale = useCallback((loc: ContentLocale) => {
    setLocaleState(loc);
    document.documentElement.lang = loc;
    document.documentElement.dir = loc === 'ur' ? 'rtl' : 'ltr';
  }, []);

  const setAdminSession = useCallback((token: string | null, user: UserProfile | null) => {
    setAdminToken(token);
    setAdminUser(user);
  }, []);

  const toggleAdminDark = useCallback(() => {
    setAdminDark((prev) => !prev);
  }, []);

  // Verify admin token if set
  useEffect(() => {
    if (!adminToken || adminUser) return;
    adminApi
      .getMe(adminToken)
      .then((res) => setAdminUser(res.user))
      .catch(() => {
        setAdminToken(null);
        setAdminUser(null);
      });
  }, [adminToken, adminUser]);

  return (
    <ClinicContext.Provider
      value={{
        locale,
        setLocale,
        t: translations[locale],
        publicData,
        loadingPublic,
        publicError,
        refreshPublic,
        adminToken,
        adminUser,
        setAdminSession,
        adminDark,
        toggleAdminDark,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
}

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error('useClinic must be used within ClinicProvider');
  return ctx;
}
